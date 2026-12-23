// A per-Match, read-only tap. No player ids, chat, credentials, random draws,
// previews/rehearsals or speculative AI choices enter a journal.
import {randomUUID} from 'node:crypto';
import {previewOf} from './game/server/match/waves.js';
import {bondList} from './game/server/match/bondsMeta.js';
import {observeSpawns} from './game/public/js/battle/spawnLog.js';

const present = list => (list || []).filter(Boolean);
const arrows = {UP:'↑',RIGHT:'→',DOWN:'↓',LEFT:'←'};
const num = n => Number.isFinite(n) ? Math.round(n) : undefined;
const moveTo = t => t?.area==='board' ? `(${t.row},${t.col})` : `${t?.area==='temp'?'暂存':'备战'} ${t.idx+1}`;
const clean = s => String(s ?? '').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim().slice(0,240);
function name(gd,id) {
  return clean(gd.chess(id)?.name || gd.item(id)?.name || gd.token(id)?.name || gd.enemy(id)?.name || gd.effect(id)?.name || id);
}
const label = (p,id) => (p.gd.chess(id)?.isGolden ? '★' : '') + name(p.gd,id);
const card = (p,c) => ({name:clean(c?.name || name(p.gd,c?.id)),coin:num(c?.coin)});
const cardLabel = c => c.name + (c.coin ? ` · ${c.coin} 金` : '');
function economy(p) {
  const s = p.shop;
  return {gold:p.funds,level:s.level,free:s.freeRefreshes,frozen:!!s.frozen,upgrade:s.upgradePrice,
    shop:s.slots.map(v=>v ? {name:label(p,v.id),price:p.priceOf(v),sold:!!v.sold,frozen:!!v.frozen} : null),
    reward:p.offers[0]?.slots.map(c=>label(p,c.id))};
}
function pieces(p) {
  const convert = (v,at) => {
    const op = v.kind==='chess' && p.gd.chess(v.id);
    const pick = op && p.fieldRecord(op);
    const skill = op ? p.loadoutFor(op)?.skillIndex : null;
    const [row,col] = at ? at.split(',').map(Number) : [];
    return {uid:v.uid,id:v.id,kind:v.kind,name:clean(pick?.name || name(p.gd,v.id)),elite:!!op?.isGolden,
      row,col,dir:at ? (v.dir || 'RIGHT') : undefined,skill:Number.isInteger(skill) ? skill+1 : undefined,
      items:present(v.items).map(i=>name(p.gd,i.id))};
  };
  return {board:Array.from(p.board,([at,u])=>convert(u,at)),hand:present(p.hand).map(u=>convert(u)),temp:present(p.temp).map(u=>convert(u))};
}
function snapshot(p) {
  return {...economy(p),...pieces(p),lp:p.lp,layers:p.activatedLayers(),
    bonds:bondList(p.gd,p.bonds).filter(b=>b.active).map(b=>{
      const bond=p.gd.bond(b.bondId);
      return {name:bond?.name || b.bondId,count:b.count,layers:bond?.noStack ? null : b.layers};
    })};
}
function inventory(p) {
  const out = new Map();
  for (const u of [...p.board.values(),...p.hand,...p.temp]) if (u) {
    out.set(u.uid,label(p,u.id));
    for (const i of present(u.items)) out.set(i.uid,label(p,i.id));
  }
  return out;
}
const diff = (a,b) => Array.from(a).filter(([id,v])=>b.get(id)!==v).map(([,v])=>v);
const methods = {buy:'buy',sell:'sell',levelUp:'levelUp',refresh:'refresh',freeze:'freeze',move:'move',
  equip:'equip',unequip:'unequip',destroy:'destroy',useArt:'art',pickReward:'reward',useCommand:'command',
  pickCommand:'commandChoice',setReady:'ready'};
function beforeAction(p,type,[a,b,c,d]) {
  const before = economy(p), inv = inventory(p);
  const uid = k => `${inv.get(k) || '—'} #${k}`;
  let detail='', options, args;
  switch (type) {
    case 'buy': args={slot:a+1}; detail=`${before.shop[a]?.name} · ${a+1} 号位`; break;
    case 'refresh': args={free:before.free>0,index:p.round.refreshes+1}; detail=`${args.free?'免费':'付费'} · 第 ${args.index} 次`; break;
    case 'levelUp': detail=`${before.level} → ${before.level+1}`; break;
    case 'freeze': detail=before.frozen?'解锁':'锁定'; break;
    case 'ready': args={ready:!!a}; detail=a?'就绪':'取消就绪'; break;
    case 'move':
      if (b?.area==='temp'||b?.area==='hand') args={unit:uid(a),area:b.area,slot:b.idx+1};
      if (b) detail=`${uid(a)} → ${moveTo(b)}${b.area==='board' ? (arrows[c||b.dir] || '→') : ''}`;
      break;
    case 'equip': detail=`${uid(a)} → ${uid(b)}${c!=null?' / '+uid(c):''}`; break;
    case 'art': detail=`${uid(a)} → (${b},${c})${arrows[d]||''}`; break;
    case 'command': detail=clean(p.gd.effect(a)?.name || p.gd.band(p.bandId)?.name || a);
      if (b && Number.isInteger(b.uid)) detail+=' → '+uid(b.uid); break;
    case 'commandChoice': args={slot:b+1}; detail=`${b+1} 号位`; break;
    case 'reward': options=before.reward; args={slot:a+1}; detail=options?.[a] || `${a+1} 号位`; break;
    default: detail=uid(a);
  }
  return {type,detail,options,args,before,inv};
}
function stats(gd,r) {
  if (!r) return {};
  return {killed:r.killed,damage:num(r.damageDealt),
    leaks:present(r.leaked).map(x=>({name:name(gd,x.enemyKey),counted:x.counted!==false})),
    stats:present(r.unitStats).map(u=>({uid:u.uid,name:clean(u.name || name(gd,u.defId)),damage:num(u.dmg),
      taken:num(u.taken),heal:num(u.heal),kills:num(u.kills)})).sort((a,b)=>b.damage-a.damage)};
}

// Hook only these concrete objects, never a prototype: a rehearsal clone or
// another room must not be attached. A failed observer cannot fail an action.
export function attachJournal(m,party,send) {
  const id=randomUUID(), started=Date.now(), tracked=new WeakMap(), reported=new WeakMap();
  const fields=new Map(), opening=new Map();
  let row, ended=false, partial=false;
  function guard(fn) {
    try { return fn(); } catch (e) {
      if (!partial) m.log?.warn?.(`Stronghold journal: ${e.message}`);
      partial=true;
    }
  }
  function tap(obj,key,before,after) {
    const orig=obj[key];
    if (typeof orig!=='function') return;
    Object.defineProperty(obj,key,{configurable:true,writable:true,value:function(...args) {
      if (this!==obj || ended) return orig.apply(this,args);
      const state=before && guard(()=>before(...args));
      const value=orig.apply(this,args);
      if (after) guard(()=>after(value,state,...args));
      return value;
    }});
  }
  const seat = pid=>m.players.get(pid)?.seat;
  const participant = p=>row?.players.find(q=>q.seat===p.seat);
  function header() {
    const gd=m.gd;
    const players=m.order.map(p=>({seat:p.seat,bot:!!p.isBot,band:gd.band(p.bandId)?.name || p.bandId || undefined}));
    return {party,version:m.version,started,seed:m.seed,stage:m.stage?.name || m.stageId,stageId:m.stageId,
      boss:gd.boss(m.bossId)?.name || m.bossId,players,bands:players.map(p=>p.band).filter(Boolean),
      disabled:[...new Set([...m.disabledBonds,...m.staticInactiveBonds])].map(b=>gd.bond(b)?.name||b),
      drawn:m.disabledBonds.map(b=>gd.bond(b)?.name||b),banned:m.bannedChess.map(c=>name(gd,c))};
  }
  function emit(patch) {
    if (!ended) send({type:'journal',id,updated:Date.now(),partial,...patch});
  }
  function save() { if (row) emit({row}); }
  function action(p,a) {
    if (!row || !a || !participant(p)) return;
    const {inv,...info}=a;
    const now=inventory(p);
    const step={...info,at:Date.now(),seat:p.seat,after:economy(p),gained:diff(now,inv),removed:diff(inv,now)};
    row.actions.push(step);
    emit({n:row.n,action:step});
  }
  tap(m,'start',null,()=>emit({header:header()}));
  for (const k of ['enterBandDraft','_applyBand','applyBondGroup','enterInfoCheck']) tap(m,k,null,()=>emit({header:header()}));
  tap(m,'_startRoundAfterOffers',null,()=>{
    fields.clear(); opening.clear();
    row={n:m.round,players:[],actions:[],fields:[]};
    for (const p of m.alivePlayers()) row.players.push({seat:p.seat,open:snapshot(p)});
    emit({header:header(),row});
  });
  const snapAll = key=>{
    for (const p of m.order) if (participant(p) && p.alive) participant(p)[key]=snapshot(p);
    save();
  };
  tap(m,'enterPrep',null,()=>snapAll('prep'));
  tap(m,'endPrep',()=>snapAll('ready'));
  for (const p of m.order) {
    let nested=false;
    for (const [method,type] of Object.entries(methods)) {
      const fn=p[method];
      if (typeof fn!=='function') continue;
      Object.defineProperty(p,method,{writable:true,configurable:true,value:function(...args) {
        if (this!==p || nested || ended || !row || m.phase!=='PREP') return fn.apply(this,args);
        nested=true;
        try {
          const a=guard(()=>beforeAction(p,type,args));
          const result=fn.apply(p,args);
          if (result?.ok) guard(()=>action(p,a));
          return result;
        } finally { nested=false; }
      }});
    }
  }
  function choice(p,cards,i) {
    const choices=cards.map(c=>card(p,c)),options=choices.map(cardLabel);
    return {type:'choice',detail:options[i],options,args:{slot:i+1,choices},before:economy(p),inv:inventory(p)};
  }
  tap(m,'_applyCard',(p,i)=>m.sp && ({draft:m.sp,a:choice(p,m.sp.cards,i),prior:m.sp.picks[p.playerId]}),
    (_,s,p,i)=>{if (s && s.prior==null && s.draft.picks[p.playerId]===i) action(p,s.a);});
  tap(m,'pickPersonalChoice',(p,i)=>p.personalChoice && choice(p,p.personalChoice.cards,i),
    (ok,a,p)=>{if (ok?.ok) action(p,a);});
  function begin(opts) {
    if (!row || !['normal','boss','hidden','unite'].includes(opts?.kind)) return;
    const field={kind:opts.kind,seats:opts.players.map(x=>x.seat ?? seat(x.playerId)),
      preview:previewOf(opts.spawns).map(({enemyKey,count,gate,tag,fly,t})=>({name:name(m.gd,enemyKey),count,gate,tag,fly,t}))};
    fields.set(opts.fieldId,field); row.fields.push(field);
    if (opts.kind!=='unite') for (const who of opts.players) {
      const p=m.players.get(who.playerId), q=participant(p);
      if (!q) continue;
      q.pre=snapshot(p);
      opening.set(p,{loss:p.stats.lpLost,funds:p.pendingFunds});
    }
    if (opts.kind==='boss'||opts.kind==='hidden') row.boss={teamBefore:m.teamLp,maxHp:m.bossPool.maxHp,
      name:m.gd.boss(opts.bossId)?.name || opts.bossId,locked:opts.kind==='boss'?m.hiddenLayerSum:undefined};
    save();
  }
  tap(m,'_ccField',({opts})=>begin(opts));
  tap(m,'newBattle',null,(battle,_,opts,flags)=>{
    if (!flags?.preview) { begin(opts); tracked.set(battle,observeSpawns(battle)); }
  });
  tap(m,'_specBattle',null,battle=>tracked.set(battle,observeSpawns(battle)));
  tap(m,'_onResult',(p,msg)=>{
    const f=m._fieldByBattle(msg.battleId), counts=msg.spCounts;
    if (!f || f.done || f.heldResult || f.verifyJob || f.mode!=='client' || f.authority!==p.playerId) return;
    reported.delete(f);
    if (Array.isArray(counts) && counts.length<=96 && counts.every(c=>Array.isArray(c) && c.length===2 &&
      typeof c[0]==='string' && m.gd.enemy(c[0]) && Number.isInteger(c[1]) && c[1]>0 && c[1]<=100000)) reported.set(f,counts);
  });
  tap(m,'_collectSimErrors',(f,result)=>{
    const field=fields.get(f.fieldId);
    if (!field || !result) return;
    const client=(f.resultSource||f.mode)==='client';
    const counts=client?reported.get(f):tracked.get(f.battle);
    field.source=client?'client':'server';
    field.seconds=result.time;
    if (result.synthetic) field.synthetic=true;
    else if (counts) field.actual=Array.from(counts,([k,count])=>({name:name(m.gd,k),count}));
    save();
  });
  // Preserve the final formation and layers before elimination empties the board.
  tap(m,'eliminateBroken',()=>{if (m.phase==='SETTLE') snapAll('post');});
  function settled(boss,unite) {
    if (!row) return;
    for (const [p,base] of opening) {
      const q=participant(p);
      q.post ??=snapshot(p);
      q.post.lp=p.lp;
      const r=m.lastResults.get(p.playerId);
      q.result={...stats(m.gd,r),coins:p.pendingFunds-base.funds};
      if (boss) q.result.bossDamage=num(m.bossPool.byPlayer.get(p.playerId)||0);
      else q.result.debit=p.stats.lpLost-base.loss;
      const help=unite?.perPlayer?.[p.playerId];
      if (help) q.result.unite=stats(m.gd,help);
    }
    if (m.uniteResultView) row.unite={through:m.uniteResultView.through};
    if (boss && row.boss) Object.assign(row.boss,{hp:m.bossPool.hp,teamAfter:m.teamLp,overtime:m.overtimeApplied});
    save();
  }
  tap(m,'settle',null,(_r,_s,_plan,unite)=>settled(false,unite));
  tap(m,'_finishFinal',null,()=>settled(true));
  // onEndFn hands a result to another thread which may immediately dispose the
  // match. Queue the final patch on the same channel as all preceding steps.
  tap(m,'onEndFn',res=>{
    const {reason,victory,roundsPassed,hiddenReached,hiddenCleared}=res;
    const status=reason==='error'||reason==='aborted'?'interrupted':victory?'won':'lost';
    emit({header:header(),row,end:{status,reason,roundsPassed,hiddenReached,hiddenCleared}});
    ended=true;
  });
  tap(m,'dispose',()=>{ emit({row,end:{status:'interrupted',reason:'disposed'}}); ended=true; });
}
