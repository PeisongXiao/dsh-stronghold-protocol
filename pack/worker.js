// A File is structured-cloned into this dedicated worker, never POSTed. The
// only network input is the read-only manifest shipped with the plugin.
import {inspect, trusted, install, clearPack} from './cache.js';
import {openPack} from './zip.js';

let task;
self.onmessage = async ({data})=>{
  if (data.action==='cancel') { task?.abort(); return; }
  if (task) return;
  const {signal} = task = new AbortController();
  try {
    let result;
    if (data.action==='status') result=await inspect();
    else if (data.action==='clear') { await clearPack(); result=null; }
    else if (data.action==='import') {
      const pack = await openPack(data.file,await trusted());
      signal.throwIfAborted();
      let last=0;
      result = await install(pack,(done,total)=>{
        if (performance.now()-last<150 && done!==total) return;
        last=performance.now();
        self.postMessage({progress:{done,total}});
      },signal);
    } else throw Error('Invalid action');
    self.postMessage({result});
  } catch(e) {
    const code = signal.aborted?'cancelled':e?.name==='QuotaExceededError'?'quota':
      typeof e?.code==='string'?e.code:'storage';
    // Existing tabs still understand the original codes. New clients can also
    // distinguish an unsupported archive from a missing browser decoder.
    const unsupportedZip = code==='unsupported' && e.step==='directory';
    const archive = code==='corrupt' || code==='zip';
    self.postMessage({error:unsupportedZip?'zip':code,
      step:unsupportedZip?'archive':archive?e.step:undefined, entry:archive?e.entry:undefined});
  } finally { task=null; }
};
