// Only these browser modules and the built-in catalogue are public to the
// authenticated owner. No route accepts ZIP contents or an arbitrary path.
import {readFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {makeArt} from './art.js';

const scripts = new Set(['worker.js','cache.js','zip.js','start.js','prefs.js','media.js']);
const prefix = '/dsh-stronghold-protocol';
const json = 'application/json; charset=utf-8';
const js = 'text/javascript; charset=utf-8';
const image = 'image/svg+xml';
const encode = data=>({raw:data, gzip:gzipSync(data,{level:4})});
let library;

async function createLibrary() {
  const bytes = await readFile(new URL('../game/data/assets.json',import.meta.url));
  const {manifest,svg} = makeArt(JSON.parse(bytes));
  const module = Object.fromEntries(Object.entries(manifest.modules).map(([id,path])=>[id,{path}]));
  const samples=Object.values(manifest.chars).slice(0,3).map(v=>svg.get(v.avatar));
  return {svg,samples, json:new Map([
    ['/pack/catalog.json',encode(bytes)],
    ['/game/data/assets.json',encode(JSON.stringify(manifest))],
    ['/game/data/local-assets.json',encode(JSON.stringify({version:1,groups:{module}}))],
    ['/game/data/local-fx.json',encode('{"groups":{}}')],
  ])};
}

export function isPackPath(path) {
  return path.startsWith(prefix+'/pack/') || path.startsWith(prefix+'/art/') ||
    /^\/game\/data\/(?:assets|local-assets|local-fx)\.json$/.test(path.slice(prefix.length));
}

export async function servePack(req,res,path,respond) {
  const key=path.slice(prefix.length);
  const headers={'x-content-type-options':'nosniff','cross-origin-resource-policy':'same-origin','cache-control':'private, no-cache'};
  let body;
  try {
    if (key.startsWith('/pack/') && scripts.has(key.slice(6))) {
      body=await readFile(new URL(key.slice(6),import.meta.url));
      headers['content-type']=js;
    } else {
      const parts=await (library ??=createLibrary().catch(e=>{ library=undefined; throw e; }));
      const sample=/^\/pack\/sample-([012])\.svg$/.exec(key);
      if (parts.svg.has(path) || sample) {
        body=sample?parts.samples[Number(sample[1])]:parts.svg.get(path);
        headers['content-type']=image;
        headers['content-security-policy']="default-src 'none'; style-src 'none'; sandbox";
        if (!sample) headers['cache-control']='private, max-age=31536000, immutable';
      } else if (parts.json.has(key)) {
        const entry=parts.json.get(key);
        headers['content-type']=json;
        headers.vary='Accept-Encoding';
        if (/(?:^|,)\s*gzip\s*(?:,|$)/i.test(req.headers['accept-encoding']||'')) {
          headers['content-encoding']='gzip'; body=entry.gzip;
        } else body=entry.raw;
      } else return respond(404,{});
    }
  } catch { return respond(503,{}); }
  if (res.destroyed || res.writableEnded) return;
  headers['content-length']=Buffer.byteLength(body);
  res.writeHead(200,headers);
  res.end(body);
}
