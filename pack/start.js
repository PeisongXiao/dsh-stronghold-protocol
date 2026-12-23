import {ROOT,snapshot,trusted} from './cache.js';
import {mediaLibrary,gameFetch} from './media.js';
import {playerPrefs,storageView} from './prefs.js';

// This runs only in the existing embedded game, before its first store import.
async function start() {
  const base=new URL(document.baseURI);
  const {id,token}=window.__spBinding;
  delete window.__spBinding;
  const prefix=window.__spNamespace;
  const original=window.fetch.bind(window);
  const notify=status=>parent.postMessage({type:'spProtocol:state',status},base.origin);
  async function roster(key,update) {
    const headers={'x-sp-session':id,'x-sp-key':token};
    const body=key ? JSON.stringify(update) : undefined;
    if (key) { headers['x-sp-pref']=key; headers['content-type']='application/json'; }
    const r=await original(ROOT+'/roster',{method:'POST',headers,body,keepalive:!!key && body.length<32000,
      credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(key?10000:4000)});
    if (!r.ok && r.status!==409) throw Error('Roster backup unavailable');
    return r.status===409 ? {...await r.json(),conflict:true} : r.json();
  }
  function store(name) { try { return window[name]; } catch { return null; } }
  const disk=store('localStorage');
  const loading=playerPrefs(disk,prefix,()=>roster(),roster,notify);
  let media;
  try {
    let timer;
    const timeout=new Promise((_,reject)=>{ timer=setTimeout(()=>reject(Error('Asset storage busy')),6000); });
    const pack=await Promise.race([snapshot(),timeout]).finally(()=>clearTimeout(timer));
    if (pack) media=mediaLibrary(pack,await trusted());
    notify(media?'pack':'builtin');
  } catch { notify('builtinFallback'); }
  if (media) {
    window.__spMediaUrl=media.inline;
    window.__spMediaBlob=media.hasBlob;
    window.addEventListener('pagehide',event=>{ if (!event.persisted) media.release(); });
  }
  window.fetch=gameFetch(base,original,token,media);
  Object.defineProperty(window,'localStorage',{value:storageView(disk,prefix,await loading)});
  Object.defineProperty(window,'sessionStorage',{value:storageView(store('sessionStorage'),prefix)});
  await import('../game/js/main.js');
}
start().catch(()=>window.__spBootFail('load'));
