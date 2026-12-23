// One durable record per match. Only the small index is needed for the picker;
// repeated shops compress well and are inflated only for a selected match.
import {deflateRawSync,inflateRawSync} from 'node:zlib';

const validId = id => typeof id==='string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id);
const spec = {
  name:'stronghold_protocol_v1',version:1,layout:'per-record',invalidRecords:'backup-and-skip',
  tables:{matches:{valueSchema:{parse(record) {
    const s=record?.summary;
    if (!validId(s?.id) || !Number.isFinite(s.started) || !Number.isFinite(s.updated) ||
        !['solo','coop','practice'].includes(s.party) || !['won','lost','interrupted','live'].includes(s.status) ||
        typeof record.session!=='string' || typeof record.payload!=='string') throw Error('Invalid Stronghold log');
    return record;
  }}}},
};
const summary = ({id,party,started,updated,status,stage,seed,bands,round,partial}) =>
  ({id,party,started,updated,status,stage,seed,bands,round,partial});
const interrupted = m => m.status!=='live' ? m : {...m,status:'interrupted',reason:'restart'};

export async function openArchive(ctx) {
  const current=new Map();
  const log = e => ctx.logger?.warn?.(`Stronghold log: ${e.message}`);
  let domain,table;
  try {
    domain=await ctx.storageDomain.open(spec);
    table=domain.table('matches');
  } catch (e) { log(e); } // The game, live log and JSON download still work.

  // Keep mutable worker deltas separate from immutable domain values. Only
  // one write per match at a time; coalesce a burst of drag/refresh actions.
  function flush(entry) {
    clearTimeout(entry.timer);
    entry.timer=null;
    if (!table) return;
    if (entry.writing) return entry.writing;
    const {match,session}=entry;
    entry.writing=Promise.resolve().then(async()=>{
      do {
        entry.dirty=false;
        const payload=deflateRawSync(JSON.stringify(match),{level:2}).toString('base64');
        await table.put(match.id,{session,summary:summary(match),payload});
        entry.failed=false;
      } while (entry.dirty);
      if (match.status!=='live') current.delete(match.id);
    }).catch(e=>{if (!entry.failed) log(e); entry.failed=true;}).finally(()=>{
      entry.writing=null;
      if (entry.dirty) flush(entry);
    });
    return entry.writing;
  }
  function accept(g,msg) {
    if (!validId(msg.id)) return;
    let entry=current.get(msg.id);
    if (!entry) {
      if (!msg.header || msg.header.party!==g.party || table?.get(msg.id)) return;
      const match={id:msg.id,status:'live',round:0,rounds:[],updated:0};
      entry={session:g.id,match};
      current.set(match.id,entry);
      g.logIds ??=new Set();
      g.logIds.add(match.id);
    }
    const m=entry.match;
    if (entry.session!==g.id || !g.logIds?.has(m.id) || m.status!=='live') return;
    if (msg.header) Object.assign(m,msg.header);
    if (msg.partial) m.partial=true;
    m.updated=Math.max(m.updated+1,msg.updated);
    if (msg.row) {
      const idx=m.rounds.findIndex(r=>r.n===msg.row.n);
      if (idx===-1) m.rounds.push(msg.row);
      else m.rounds[idx]=msg.row;
      m.round=msg.row.n;
    } else if (msg.action) {
      const row=m.rounds.find(r=>r.n===msg.n);
      if (row) row.actions.push(msg.action); else m.partial=true;
    }
    if (msg.end) { Object.assign(m,msg.end); g.logIds.delete(m.id); }
    entry.dirty=true;
    if (msg.end || msg.row?.players?.some(p=>p.result)) flush(entry);
    else if (!entry.timer && !entry.writing) {
      entry.timer=setTimeout(()=>flush(entry),350);
      entry.timer.unref();
    }
  }
  function interrupt(g) {
    for (const id of g.logIds || []) accept(g,{id,updated:Date.now(),end:{status:'interrupted',reason:'closed'}});
  }
  function read(session,id) {
    let warning=!table;
    if (id!=null) {
      if (!validId(id)) return {};
      const e=current.get(id);
      if (e) return e.session===session ? {match:e.match,warning:warning || !!e.failed} : {};
      const saved=table?.get(id);
      if (saved?.session!==session || saved.summary.id!==id) return {};
      const m=JSON.parse(inflateRawSync(Buffer.from(saved.payload,'base64')).toString());
      if (m.id!==id || !Array.isArray(m.rounds)) throw Error('Invalid match data');
      return {match:interrupted(m),warning};
    }
    const matches=[];
    for (const [key,saved] of table?.entries() || []) {
      if (saved.session===session && saved.summary.id===key && !current.has(key)) matches.push(interrupted(saved.summary));
    }
    for (const e of current.values()) if (e.session===session) {
      matches.push(summary(e.match));
      if (e.failed) warning=true;
    }
    return {matches:matches.sort((a,b)=>b.started-a.started || b.updated-a.updated),warning};
  }
  async function close() {
    const entries=[...current.values()];
    await Promise.all(entries.map(flush));
    await domain?.close();
  }
  return {accept,interrupt,read,close};
}

// The model reads only on demand. Do not append a match to chat or feed
// unbounded histories to a turn. Index, round outline and action pages share
// the exact same record and session boundary as the owner-facing UI.
export function journalTool(archive) {
  return {
    name:'stronghold_logs',host:'independent',
    description:'只读本会话在 DSH 内的卫戍协议对局日志，含真人单席、合作双方和练习。应用户要求复盘时使用，不开局。无参数列出最近对局；给 id 看逐回合概要；再给 round 看该回合战前战后、出怪、商店及操作。offset 从 0 开始翻页，next 为下一页。seat=0 或 1 只看一席。',
    parameters:{type:'object',additionalProperties:false,properties:{id:{type:'string'},round:{type:'integer',minimum:1,maximum:15},seat:{type:'integer',enum:[0,1]},offset:{type:'integer',minimum:0}}},
    output:{schema:{type:'string'},render:(_args,value)=>[{type:'text',text:value}]},
    async execute({id,round,seat,offset=0},{agent,signal}) {
      const session=agent?.session?.id;
      if (!session || signal.aborted || !Number.isSafeInteger(offset) || offset<0) return 'Unavailable';
      try {
        const {matches,match,warning}=archive.read(session,id);
        const page=(key,items,size)=>({[key]:items.slice(offset,offset+size),total:items.length,next:offset+size<items.length?offset+size:null});
        if (matches) return JSON.stringify({...page('matches',matches,20),warning});
        if (!match) return '未找到本会话的这局记录。';
        const focus=p=>seat==null || p.seat===seat;
        if (round==null) {
          const {rounds,...meta}=match;
          return JSON.stringify({...meta,warning,rounds:rounds.map(r=>({n:r.n,boss:r.boss,steps:r.actions.filter(focus).length,
            players:r.players.filter(focus).map(({seat,open,ready,pre,post,result})=>({seat,level:pre?.level,lp:[open?.lp,post?.lp],
              layers:[ready?.layers,pre?.layers,post?.layers],leaks:result?.leaks?.filter(l=>l && l.counted!==false).length,
              allLeaks:result?.leaks?.length,damage:result?.damage}))}))});
        }
        const r=match.rounds.find(r=>r.n===round);
        if (!r) return '未记录到该回合。';
        const detail=offset===0 ? {...r,players:r.players.filter(focus),fields:r.fields.filter(f=>seat==null || f.seats.includes(seat))} : {n:r.n};
        return JSON.stringify({id,warning,...detail,...page('actions',r.actions.filter(focus),10)});
      } catch {return '对局日志暂时不可读。';}
    },
  };
}
