// Browser-only. No service worker, no origin-wide cache rules. Keep small files
// together in immutable, disk-backed Blobs instead of 20k IndexedDB requests.
export const ROOT = '/dsh-stronghold-protocol';
export const HASH = '28655d78e8d4';
const DB = 'dsh-stronghold-protocol:media';
const CHUNK = 8 * 1024 * 1024;
const error = code => Object.assign(Error(code), {code});
export const summary = rec => rec && rec.hash === HASH ? {count:rec.count, bytes:rec.bytes, saved:rec.saved} : null;

export async function trusted() {
  // The server catalogue is independent of the local ZIP and browser quota.
  try {
    const response = await fetch(ROOT+'/pack/catalog.json',{credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(15000)});
    if (response.ok) {
      const doc = await response.json();
      if (doc?.hash === HASH && doc.version === 1) return doc;
    }
  } catch { /* Network, timeout or invalid JSON: retry the server catalogue. */ }
  throw error('catalog');
}

async function usingDB(fn) {
  if (!globalThis.indexedDB) throw error('storage');
  const db = await new Promise((resolve,reject)=>{
    const req = indexedDB.open(DB,1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore('state');
      req.result.createObjectStore('blocks');
    };
    req.onerror = () => reject(req.error);
    req.onblocked = () => { req.onsuccess = () => req.result.close(); reject(error('busy')); };
    req.onsuccess = () => resolve(req.result);
  });
  db.onversionchange = () => db.close();
  try { return await fn(db); } finally { db.close(); }
}

// Resolve writes at transaction completion, never on the request's success:
// a quota error can still roll back an apparently successful put().
function transact(db, stores, mode, queue) {
  return new Promise((resolve,reject)=>{
    const tx = db.transaction(stores,mode);
    tx.onabort = () => reject(tx.error || error('storage'));
    try {
      const output = queue(...stores.map(name => tx.objectStore(name)));
      tx.oncomplete = () => resolve(output?.());
    } catch (e) { tx.abort(); reject(e); }
  });
}
const stores = ['state','blocks'];
const range = generation => IDBKeyRange.bound([generation,0],[generation,Number.MAX_SAFE_INTEGER]);
const record = (db,key) => transact(db,['state'],'readonly',s=>{ const r = s.get(key); return () => r.result; });

export function inspect() { return usingDB(async db=> summary(await record(db,'current'))); }
export function snapshot() {
  // Collect references, NOT ArrayBuffers. A running game keeps a consistent
  // snapshot when another tab subsequently clears or replaces the pack.
  return usingDB(db => transact(db,stores,'readonly',(s,b)=>{
    const meta = s.get('current');
    let index, chunks;
    meta.onsuccess = () => {
      if (!summary(meta.result)) return;
      index = s.get('index');
      chunks = b.getAll(range(meta.result.generation));
    };
    return () => !index ? null : {...meta.result, ...index.result, chunks:chunks.result};
  }));
}

async function exclusive(fn) {
  if (!globalThis.navigator?.locks) throw error('unsupported');
  return navigator.locks.request(DB,{ifAvailable:true},lock=>{
    if (!lock) throw error('busy');
    return usingDB(fn);
  });
}
export function clearPack() {
  return exclusive(db=>transact(db,stores,'readwrite',(s,b)=>{ s.clear(); b.clear(); }));
}
async function discardStage(db) {
  const staging = await record(db,'staging');
  if (staging) await transact(db,stores,'readwrite',(s,b)=>{ b.delete(range(staging)); s.delete('staging'); });
}

export async function stage(pack, write, progress, signal) {
  let total = 0, offset = 0, part = 0, buffers = [];
  const paths = new Map();
  const flush = async () => {
    if (!offset) return;
    await write(part++,new Blob(buffers));
    offset = 0;
    buffers = [];
  };
  // Bounded batches amortize Blob.slice and decompression on small clips.
  // A large scene has its own batch so it never fans out with other scenes.
  for (let i=0; i<pack.files.length;) {
    signal.throwIfAborted();
    const batch = [pack.files[i++]];
    let n = batch[0].size;
    while (i<pack.files.length && batch.length<12 && n+pack.files[i].size<=CHUNK) {
      n+=pack.files[i].size;
      batch.push(pack.files[i++]);
    }
    const data = await Promise.all(batch.map(f=>f.read()));
    for (let j=0; j<batch.length; j++) {
      signal.throwIfAborted();
      const {path,size} = batch[j];
      if (data[j].byteLength!==size || paths.has(path)) throw error('corrupt');
      if (offset+size>CHUNK) await flush();
      paths.set(path,[part,offset,size]);
      buffers.push(data[j]);
      offset+=size;
      total+=size;
      if (offset>=CHUNK) await flush();
    }
    progress(total,pack.bytes);
  }
  await flush();
  signal.throwIfAborted();
  if (total!==pack.bytes || !total || !paths.size) throw error('corrupt');
  return {paths,local:pack.local,fx:pack.fx};
}

export function install(pack, progress, signal) {
  return exclusive(async db=>{
    // A lock disappears on tab close. Remove the previous incomplete write
    // before checking available space; the active generation is never staged.
    await discardStage(db);
    const usage = await navigator.storage?.estimate?.().catch(()=>null);
    if (usage?.quota && usage.quota-usage.usage < pack.bytes) throw error('quota');
    const prev = await record(db,'current');
    const generation = crypto.randomUUID();
    const write = (i,blob) => transact(db,['blocks'],'readwrite',b=>{ b.add(blob,[generation,i]); });
    try {
      await transact(db,['state'],'readwrite',s=>{ s.put(generation,'staging'); });
      const index = await stage(pack,write,progress,signal);
      const meta = {generation, hash:HASH, bytes:pack.bytes, count:index.paths.size, saved:Date.now()};
      signal.throwIfAborted();
      await transact(db,stores,'readwrite',(s,b)=>{
        s.put(index,'index'); s.put(meta,'current'); s.delete('staging');
        if (prev) b.delete(range(prev.generation));
      });
      return summary(meta);
    } catch(e) { await discardStage(db).catch(()=>{}); throw e; }
  });
}
