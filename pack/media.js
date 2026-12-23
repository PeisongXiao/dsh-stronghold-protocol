// One immutable browser snapshot per game frame. Only images used as markup
// get blob URLs up front. Spine needs filenames, relative atlas lookups and
// extensions. Voices (the majority of entries) are sliced only on demand.
import {ROOT} from './cache.js';
const mime = {png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',mp3:'audio/mpeg',ogg:'audio/ogg',json:'application/json',atlas:'text/plain',obj:'text/plain'};
const picture = /\.(png|webp|jpe?g)$/i;
const missing = ()=>new Response(null,{status:404});
export function mediaLibrary(pack,catalog) {
  const {paths,chunks}=pack;
  if (!paths?.size || paths.size!==pack.count || !chunks?.length) throw Error('Missing media');
  for (const [i,offset,size] of paths.values()) {
    if (!chunks[i] || offset<0 || size<1 || offset+size>chunks[i].size) throw Error('Invalid media index');
  }
  const urls=new Map(), blobs=new Map();
  function file(path) {
    const at=paths.get(path);
    if (!at) return null;
    const [i,offset,size]=at;
    return chunks[i].slice(offset,offset+size,mime[path.split('.').pop().toLowerCase()] || 'application/octet-stream');
  }
  function inline(path) {
    if (typeof path!=='string' || !path.startsWith('/assets/') || !/\.(png|webp|jpe?g|mp3|ogg)$/i.test(path)) return path;
    if (urls.has(path)) return urls.get(path);
    const data=file(path);
    if (!data) return path;
    const url=URL.createObjectURL(data);
    urls.set(path,url); blobs.set(url,data);
    return url;
  }
  function release() {
    for (const url of blobs.keys()) URL.revokeObjectURL(url);
    urls.clear(); blobs.clear();
  }
  try {
    const ui=Object.fromEntries(Object.entries(catalog.ui||{}).filter(([,v])=>typeof v!=='string' || !v.startsWith('/assets/') || paths.has(v)));
    const local=structuredClone(pack.local||{});
    const groups=local.groups??={};
    groups.module={...Object.fromEntries(Object.entries(catalog.modules||{}).map(([id,path])=>[id,{path}])),...groups.module};
    for (const [group,records] of Object.entries(groups)) {
      if (/^(spine|themes|map|scene|mesh)(\/|$)/.test(group)) continue;
      for (const entry of Object.values(records)) if (picture.test(entry.path)) entry.path=inline(entry.path);
    }
    const docs=new Map([
      ['/data/assets.json',JSON.stringify({...catalog,ui,fonts:undefined},(_,v)=>
        typeof v==='string' && v.startsWith('/assets/') && !v.startsWith('/assets/spine/') && picture.test(v) ? inline(v) : v)],
      ['/data/local-assets.json',JSON.stringify(local)],
      ['/data/local-fx.json',JSON.stringify(pack.fx?.groups?pack.fx:{groups:{}})],
    ]);
    return {inline,release,hasBlob:url=>blobs.has(url),lookup(url) {
      if (url.protocol==='blob:') return blobs.has(url.href) ? new Response(blobs.get(url.href)) : null;
      const path=url.pathname.startsWith(ROOT+'/game/') ? url.pathname.slice(ROOT.length+5) : url.pathname;
      if (docs.has(path)) return new Response(docs.get(path),{headers:{'content-type':'application/json'}});
      if (!/^\/(assets|media)\//.test(path)) return null;
      let name;
      try { name=decodeURIComponent(path); } catch { return missing(); }
      if (name.startsWith('/media/')) name='/assets/audio/'+name.slice(7)+'.mp3';
      const data=file(name);
      return data ? new Response(data) : missing();
    }};
  } catch(error) { release(); throw error; }
}

export function gameFetch(base,original,token,media) {
  return async (input,init)=>{
    const url=new URL(input.url ?? input,base);
    const signal=init?.signal ?? input.signal;
    signal?.throwIfAborted();
    if (url.protocol==='blob:') return media?.lookup(url) ?? original(input,init);
    if (url.protocol==='data:') return original(input,init);
    if (url.origin!==base.origin) throw Error('Game assets must be local');
    const local=media?.lookup(url);
    if (local) return local;
    if (!url.pathname.startsWith(base.pathname) && !url.pathname.startsWith(ROOT+'/art/')) url.pathname=base.pathname+url.pathname.slice(1);
    const headers=new Headers(init?.headers ?? input.headers);
    if (url.pathname===base.pathname+'healthz') headers.set('x-sp-key',token);
    return original(url,{...init,headers,credentials:'same-origin',redirect:'error'});
  };
}
