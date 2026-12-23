// Installed before main.js: loadoutSync reads its initial values at module
// evaluation. Only these keys cross a session boundary; never share a socket,
// match ID, stat history, draft or any other Web Storage entry.
const shared = new Map([
  ['sp.pref.loadout','loadout'],
  ['sp.pref.diy.act3autochess-v3_1_1','squad'],
  ['sp.pref.diy','legacy'],
]);
const nameOf = key => 'dsh-stronghold-protocol:player/v1/'+key;
const parse = text=>{try { return JSON.parse(text); } catch { return null; }};
const get = (s,k)=>{try { return s?.getItem(k) ?? null; } catch { return null; }};
const put = (s,k,v)=>{try { if (!s) return false; s.setItem(k,v); return true; } catch { return false; }};

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// Merge deltas, not stale whole rosters. With no baseline (first launch
// offline) only explicitly supplied fields can overwrite another device.
export function rebase(before,after,newest) {
  if (!newest) return after;
  if (after.v!==newest.v) return newest.v===2 ? newest : after;
  if (before?.v!==after.v) before={};
  const merged={...newest};
  for (const field of ['byChar','ops','entries','picks']) {
    if (!after[field] && !before[field]) continue;
    const old=before[field]||{}, next=after[field]||{}, result={...newest[field]};
    for (const id of new Set([...Object.keys(old),...Object.keys(next)])) {
      if (['constructor','prototype','__proto__'].includes(id)) continue;
      if (same(old[id],next[id])) continue;
      if (field==='picks') {
        if (next[id]) result[id]=next[id]; else delete result[id];
        continue;
      }
      const choice={...result[id]};
      for (const k of field==='ops'?['potential','cultivate']:['skill','module']) {
        if (old[id]?.[k]===next[id]?.[k]) continue;
        if (next[id]?.[k]===undefined) delete choice[k]; else choice[k]=next[id][k];
      }
      if (Object.keys(choice).length) result[id]=choice; else delete result[id];
    }
    merged[field]=result;
  }
  return merged;
}

export async function playerPrefs(storage,prefix,read,save,notify) {
  const entries=new Map();
  let disk;
  try { disk=await read(); } catch { notify(storage?'local':'unsaved'); }
  function mirror(state) {
    const {rev,dirty,value,base,flight}=state;
    state.local=put(storage,nameOf(state.key),JSON.stringify({rev,dirty,value,
      base:dirty?base:undefined,flight:dirty&&flight!==value?flight:undefined}));
  }
  async function flush(state) {
    if (state.sending) return;
    state.sending=true;
    let conflicts=0;
    try {
      while (state.dirty) {
        const value=state.flight=state.value, previousRev=state.rev;
        const result=await save(state.key,{rev:state.rev,value});
        state.flight=undefined;
        const local=parse(get(storage,nameOf(state.key)));
        const ours=!local || local.rev<=previousRev && same(local.value,state.value);
        if (result.conflict) {
          if (++conflicts>2 || !result.value) throw Error('Concurrent roster change');
          state.value=rebase(state.base,state.value,result.value);
          state.base=result.value;
          state.dirty=!same(state.value,state.base);
        } else {
          state.base=value;
          state.dirty=state.value!==value;
        }
        state.rev=result.rev;
        // Do not overwrite a different tab's unsent update.
        if (ours) mirror(state);
      }
      if (![...entries.values()].some(e=>e.dirty)) notify('saved');
    } catch { notify(state.local?'local':'unsaved'); }
    finally { state.flight=undefined; state.sending=false; }
  }
  for (const [pref,key] of shared) {
    const remote=disk?.[key];
    const local=parse(get(storage,nameOf(key)));
    // Upgrade the currently opened pre-1.2 session in place. Do not enumerate
    // other sessions; old copies are never removed or reapplied over a reset.
    const legacy=parse(get(storage,prefix+pref));
    const pending=local?.dirty && local.value;
    let value=pending || remote?.value || local?.value || legacy;
    if (value && key==='loadout' && value.v==null) value={v:1,entries:value.entries||value};
    if (pending && remote && remote.rev!==local.rev) {
      // An older in-flight request can finish just as the frame disappears.
      // In that case the last local edit (including a reset) still wins.
      const base=same(local.flight,remote.value)?local.flight:local.base;
      value=rebase(base,pending,remote.value);
    }
    const state={key,value,base:remote?.value ?? (pending?local.base:local?.value),
      rev:remote?.rev ?? (disk?0:local?.rev??0), dirty:!!value && (remote?!same(value,remote.value):!!disk||!!pending)};
    entries.set(pref,state);
    if (value) mirror(state);
    if (state.dirty) void flush(state);
  }
  return {
    keys:()=>[...entries].filter(([,s])=>s.value!=null).map(([k])=>k),
    has:key=>entries.has(key),
    get:key=>{const v=entries.get(key).value; return v==null ? null : JSON.stringify(v);},
    set(key,text) {
      const state=entries.get(key);
      const value=text===null ? (state.key==='loadout'?{v:2,byChar:{},ops:{}}:{v:1,picks:{}}) : parse(text);
      if (!value || JSON.stringify(value)===JSON.stringify(state.value)) return;
      state.value=value; state.dirty=true;
      mirror(state); // synchronous, including when the tab is about to close
      void flush(state);
    },
  };
}

export function storageView(storage,prefix,prefs) {
  const fallback=new Map();
  const keys=()=>{
    const names=new Set(fallback.keys());
    if (storage) try {
      for (let i=0;i<storage.length;i++) {
        const k=storage.key(i);
        if (k?.startsWith(prefix) && !prefs?.has(k.slice(prefix.length))) names.add(k.slice(prefix.length));
      }
    } catch {}
    for (const k of prefs?.keys()||[]) names.add(k);
    return [...names];
  };
  return {
    get length() { return keys().length; },
    key(i) { return keys()[i] ?? null; },
    getItem(k) { return prefs?.has(k) ? prefs.get(k) : fallback.get(k) ?? get(storage,prefix+k); },
    setItem(k,v) {
      if (prefs?.has(k)) { prefs.set(k,String(v)); return; }
      if (put(storage,prefix+k,String(v))) fallback.delete(k); else fallback.set(k,String(v));
    },
    removeItem(k) {
      if (prefs?.has(k)) { prefs.set(k,null); return; }
      fallback.delete(k); try { storage?.removeItem(prefix+k); } catch {}
    },
    clear() { for (const k of keys()) if (!prefs?.has(k)) this.removeItem(k); },
  };
}
