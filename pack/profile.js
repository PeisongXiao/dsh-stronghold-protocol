// Owner's three human roster settings only. Not a match save, and not part of
// the archive, the asset database or the automated seat's configuration.
import {isLoadoutEntries,isLoadoutOps,isDiyPicks} from '../game/shared/protocol.js';

const fields = (o,keys) => o && typeof o==='object' && !Array.isArray(o) && Object.keys(o).every(k=>keys.includes(k));
const rows = (o,keys) => Object.entries(o).every(([id,v])=>!['constructor','prototype','__proto__'].includes(id) && fields(v,keys));
export function validValue(key,v) {
  if (key==='squad' || key==='legacy') return fields(v,['v','picks']) && v.v===1 && isDiyPicks(v.picks) && rows(v.picks,['charId','skillIndex','uniEquipId']);
  if (key!=='loadout' || !fields(v,['v','byChar','ops','entries']) || ![1,2].includes(v.v)) return false;
  const choices = o=>isLoadoutEntries(o) && rows(o,['skill','module']);
  return (v.v===2 ? choices(v.byChar) && (v.entries===undefined || choices(v.entries)) : !v.byChar && choices(v.entries)) &&
    (v.ops===undefined || (isLoadoutOps(v.ops) && rows(v.ops,['potential','cultivate'])));
}
const spec = {
  name:'stronghold_roster_v1',version:1,layout:'per-record',invalidRecords:'backup-and-skip',
  tables:{profiles:{valueSchema:{parse(row){
    if (!Number.isSafeInteger(row?.rev) || row.rev<1 || !validValue(row.key,row.value)) throw Error('Invalid roster');
    return row;
  }}}},
};
export async function openProfile(ctx) {
  let domain, table;
  try { domain=await ctx.storageDomain.open(spec); table=domain.table('profiles'); }
  catch { ctx.logger?.warn?.('Stronghold: roster backup unavailable'); }
  let queue=Promise.resolve();
  return {
    async close() { await queue; await domain?.close(); },
    async handle(req,respond) {
      if (!table) return respond(503,{});
      const key=req.headers['x-sp-pref'];
      if (key===undefined) {
        await queue;
        return respond(200,Object.fromEntries(['loadout','squad','legacy'].map(k=>[k,table.get(k)])));
      }
      if (!['loadout','squad','legacy'].includes(key) || req.headers['content-type']!=='application/json') return respond(400,{});
      let update;
      try {
        const chunks=[];
        let bytes=0;
        for await (const chunk of req) {
          if ((bytes+=chunk.length)>98304) return respond(413,{});
          chunks.push(chunk);
        }
        update=JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (!Number.isSafeInteger(update?.rev) || !validValue(key,update.value)) return respond(400,{});
      } catch { return respond(400,{}); }
      // A reconnect finishing late must not replace a newer selection.
      queue=queue.then(async()=>{
        const current=table.get(key), rev=current?.rev ?? 0;
        if (rev!==update.rev) return respond(409,current ?? {});
        await table.put(key,{key,rev:rev+1,value:update.value});
        respond(200,{rev:rev+1});
      }).catch(()=>respond(503,{}));
      return queue;
    },
  };
}
