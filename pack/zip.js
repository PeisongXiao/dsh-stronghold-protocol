// Read a user-selected full release in place. No extraction to disk, URL resolution,
// code loading or imports from the archive. The build hash is NOT a file signature.
const MiB = 1024 * 1024;
const MAX_ARCHIVE = 3072 * MiB, MAX_TOTAL = 4096 * MiB, MAX_MEDIA = 2048 * MiB;
const MAX_ENTRIES = 100000, MAX_DIRECTORY = 32 * MiB, MAX_JSON = 16 * MiB;
const U32 = 0xffffffff, U16 = 0xffff;
const ROOT = 'Stronghold-Protocol/';
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

function fail(code) {
  throw Object.assign(new Error(`Asset ZIP: ${code}`), { code });
}

function check(ok, code = 'corrupt') {
  if (!ok) fail(code);
}

function normalizeError(error, step, path) {
  const code = ['version', 'lite', 'zip', 'unsupported'].includes(error?.code) ? error.code : 'corrupt';
  // Only return a bounded archive basename, never a local filename or exception text.
  const entry = path?.split('/').pop().slice(-96);
  throw Object.assign(new Error(`Asset ZIP: ${code}`), { code, step, entry });
}

const view = bytes => new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
const u16 = (v, p) => v.getUint16(p, true);
const u32 = (v, p) => v.getUint32(p, true);
function u64(v, p) {
  const n = u32(v, p) + 4294967296 * u32(v, p + 4);
  check(Number.isSafeInteger(n), 'zip');
  return n;
}

async function slice(file, start, n) {
  check(start >= 0 && n >= 0 && start + n <= file.size, 'zip');
  const raw = new Uint8Array(await file.slice(start, start + n).arrayBuffer());
  check(raw.length === n);
  return raw;
}

// Only one disk, one central directory, and one unambiguous end record.
async function directoryInfo(file) {
  check(Number.isSafeInteger(file?.size) && file.size >= 22 && file.size <= MAX_ARCHIVE, 'zip');
  const start = Math.max(0, file.size - U16 - 22 - 20);
  const v = view(await slice(file, start, file.size - start));
  let p = v.byteLength - 22;
  while (p >= 0 && (u32(v, p) !== 0x06054b50 || p + 22 + u16(v, p + 20) !== v.byteLength)) p--;
  check(p >= 0, 'zip');
  check(u16(v, p + 4) === 0 && u16(v, p + 6) === 0, 'unsupported');
  let count = u16(v, p + 10), length = u32(v, p + 12), offset = u32(v, p + 16), end = start + p;
  check(u16(v, p + 8) === count, 'unsupported');
  if (p >= 20 && u32(v, p - 20) === 0x07064b50) {
    check(u32(v, p - 16) === 0 && u32(v, p - 4) === 1, 'unsupported');
    end = u64(v, p - 12);
    const z = view(await slice(file, end, 56));
    check(u32(z, 0) === 0x06064b50 && u64(z, 4) >= 44 && end + 12 + u64(z, 4) === start + p - 20, 'zip');
    check(u32(z, 16) === 0 && u32(z, 20) === 0 && u64(z, 24) === u64(z, 32), 'unsupported');
    check((count === U16 || count === u64(z, 32)) && (length === U32 || length === u64(z, 40)) &&
      (offset === U32 || offset === u64(z, 48)), 'zip');
    count = u64(z, 32);
    length = u64(z, 40);
    offset = u64(z, 48);
  }
  check(count > 0 && count <= MAX_ENTRIES && length >= count * 46 && length <= MAX_DIRECTORY && offset + length === end, 'zip');
  return { count, offset, length };
}

// ZIP64 fields appear in this order, but ONLY for saturated legacy fields.
function sizes(v, p, length, size, packed, offset = 0, disk = 0) {
  const end = p + length;
  let seen = false;
  while (p < end) {
    check(p + 4 <= end, 'zip');
    const id = u16(v, p), next = p + 4 + u16(v, p + 2);
    check(next <= end, 'zip');
    if (id === 1) {
      check(!seen, 'zip');
      seen = true;
      p += 4;
      if (size === U32) { size = u64(v, p); p += 8; }
      if (packed === U32) { packed = u64(v, p); p += 8; }
      if (offset === U32) { offset = u64(v, p); p += 8; }
      if (disk === U16) { disk = u32(v, p); p += 4; }
      check(p <= next, 'zip');
    }
    p = next;
  }
  check(disk === 0, 'unsupported');
  check(size !== U32 && packed !== U32 && offset !== U32, 'zip');
  return { size, packed, offset };
}

function safeName(name) {
  return name.length > 0 && !/[\\:\x00-\x1f\x7f\ufeff]|%[a-f\d]{2}/i.test(name) &&
    name.split('/').every(s => s && s !== '.' && s !== '..');
}

async function directory(file) {
  const info = await directoryInfo(file);
  const bytes = await slice(file, info.offset, info.length), v = view(bytes);
  const entries = [], names = new Set(), index = new Map();
  let p = 0, total = 0;
  for (let i = 0; i < info.count; i++) {
    check(p + 46 <= bytes.length && u32(v, p) === 0x02014b50, 'zip');
    const flags = u16(v, p + 8), method = u16(v, p + 10), crc = u32(v, p + 16);
    const n = u16(v, p + 28), extra = u16(v, p + 30), next = p + 46 + n + extra + u16(v, p + 32);
    check(n > 0 && n <= 1024 && next <= bytes.length, 'zip');
    check(!(flags & ~0x080e) && (method === 0 || method === 8), 'unsupported');
    const { size, packed, offset } = sizes(v, p + 46 + n, extra, u32(v, p + 24), u32(v, p + 20), u32(v, p + 42), u16(v, p + 34));
    const name = utf8.decode(bytes.subarray(p + 46, p + 46 + n));
    const dir = name.endsWith('/'), key = dir ? name.slice(0, -1) : name;
    const folded = key.toLowerCase();
    check(safeName(key) && !names.has(folded) && (!dir || size === 0), 'zip');
    names.add(folded);
    total += size;
    // Callers bound concurrent work by expanded size. A tiny entry must not
    // trick them into reading hundreds of MiB of padded compressed input.
    check(total <= MAX_TOTAL && size <= 256 * MiB && packed <= 257 * MiB && packed <= size * 1.05 + 8192 &&
      (method !== 0 || packed === size) && (size <= MiB || size <= packed * 512), 'zip');
    const entry = { name, n, flags, method, crc, size, packed, offset, mode: u16(v, p + 40) & 0xf000 };
    entries.push(entry);
    if (!dir && name.startsWith(ROOT)) index.set(name.slice(ROOT.length), entry);
    p = next;
  }
  check(p === bytes.length, 'zip');
  // Bound each lazy reader by the next header, not just the end of the archive.
  entries.sort((a, b) => a.offset - b.offset);
  for (const [i, e] of entries.entries()) {
    e.end = entries[i + 1]?.offset ?? info.offset;
    check(e.offset + 30 + e.n + e.packed + (e.flags & 8 ? 12 : 0) <= e.end, 'zip');
  }
  return index;
}

const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let i = 0; i < 8; i++) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  return value;
});

function crc32(bytes) {
  let crc = U32;
  for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 255];
  return (crc ^ U32) >>> 0;
}

async function inflate(packed, size) {
  let decoder;
  try { decoder = new DecompressionStream('deflate-raw'); } catch { fail('unsupported'); }
  // Bound both the input fed to native inflate per pull and the accumulated output.
  // Response(...).arrayBuffer() would let a lying size field inflate without a limit.
  let input = 0, used = 0;
  const stream = new ReadableStream({
    pull(controller) {
      if (input === packed.length) return controller.close();
      const chunk = packed.subarray(input, input + 8192);
      input += chunk.length;
      controller.enqueue(chunk);
    },
  });
  const result = new Uint8Array(size), reader = stream.pipeThrough(decoder).getReader();
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      check(used + value.length <= size);
      result.set(value, used);
      used += value.length;
    }
    check(used === size);
    return result;
  } catch (error) {
    await reader.cancel().catch(() => {});
    normalizeError(error);
  } finally { reader.releaseLock(); }
}

function selectable(e, limit) {
  check(e.size > 0 && e.size <= limit && e.packed <= limit + MiB && e.packed > 0, 'zip');
  check(e.mode === 0 || e.mode === 0x8000, 'unsupported');
}

async function readEntry(file, e) {
  // A single file read for the common case; do not read an arbitrarily large gap.
  const raw = await slice(file, e.offset, Math.min(e.end - e.offset, 30 + e.n + U16 + e.packed + 24));
  const v = view(raw), n = u16(v, 26), extra = u16(v, 28), begin = 30 + n + extra, end = begin + e.packed;
  check(u32(v, 0) === 0x04034b50 && u16(v, 6) === e.flags && u16(v, 8) === e.method && n === e.n &&
    end <= raw.length && utf8.decode(raw.subarray(30, 30 + n)) === e.name);
  const { size, packed } = sizes(v, 30 + n, extra, u32(v, 22), u32(v, 18));
  const descriptor = e.flags & 8;
  check((size === e.size || (descriptor && !size)) && (packed === e.packed || (descriptor && !packed)) &&
    (u32(v, 14) === e.crc || (descriptor && !u32(v, 14))));
  if (descriptor) {
    const at = end + (u32(v, end) === 0x08074b50 ? 4 : 0);
    check(u32(v, at) === e.crc && ((u32(v, at + 4) === e.packed && u32(v, at + 8) === e.size) ||
      (u64(v, at + 4) === e.packed && u64(v, at + 12) === e.size)));
  }
  const data = e.method === 0 ? raw.slice(begin, end) : await inflate(raw.subarray(begin, end), e.size);
  check(data.length === e.size && crc32(data) === e.crc);
  return data;
}

const isMap = v => !!v && typeof v === 'object' && !Array.isArray(v);
const dangerousKey = key => key === '__proto__' || key === 'prototype' || key === 'constructor';
const text = bytes => utf8.decode(bytes).replace(/^\uFEFF/, '');
const imageName = /^[\w\[\]. -]+\.(?:png|webp|jpe?g)$/i;
const mediaPath = /^\/assets\/[\w\[\]. /-]+\.(?:png|webp|jpe?g|mp3|atlas|skel)$/i;
const tiles = '/assets/local/map/autochess/tiles.json';

// Limit object allocation and nesting before JSON.parse, not just on traversal.
function parseDocument(bytes) {
  let quoted = false, depth = 0, containers = 0, separators = 0;
  for (let i = 0; i < bytes.length; i++) {
    const c = bytes[i];
    if (c === 34) quoted = !quoted;
    else if (quoted) { if (c === 92) i++; }
    else if (c === 91 || c === 123) check(++depth <= 64 && ++containers <= 250000);
    else if (c === 93 || c === 125) depth--;
    else if (c === 44) check(++separators <= 2000000);
  }
  return JSON.parse(text(bytes));
}

function trustedPaths(trusted) {
  const paths = new Set();
  function visit(value) {
    if (typeof value === 'string' && mediaPath.test(value) && safeName(value.slice(1))) paths.add(value);
    else if (value && typeof value === 'object') Object.values(value).forEach(visit);
  }
  visit(trusted);
  check(paths.size > 0 && typeof trusted?.hash === 'string' && !!trusted.hash, 'version');
  return paths;
}

function permittedLocal(group, path, isFx) {
  if (typeof path !== 'string' || path.length > 512 || !path.startsWith(`/assets/local/${group}/`) ||
      !/^\/assets\/local\/[\w\[\]. /-]+$/.test(path) || !safeName(path.slice(1))) return false;
  const file = path.slice(`/assets/local/${group}/`.length);
  if (isFx) {
    if (group === 'fx') return file === 'index.json' || file === 'textures.json';
    if (group === 'fx/tex') return /^(?:half\/)?[\w.-]+\.(?:webp|png)$/.test(file);
    return (group === 'fx/mesh' || group === 'fx/prefabs') && /^[\w.-]+\.json$/.test(file);
  }
  if (!/^(?:ui|emoticon|map|mesh|spine|scene|guide|item|module|projectiles|themes)(?:\/[\w.-]+)*$/.test(group)) return false;
  if (mediaPath.test(path)) return true;
  if (/^themes\/[\w.-]+$/.test(group) && /^voice\/(?:[\w-]+\/)?[\w.-]+\.ogg$/.test(file)) return true;
  if (group === 'ui/season/act3autochess/entry') return file === 'prefabs.json';
  if (/^(?:map|mesh)\//.test(group)) return /^(?:[\w\[\]. -]+\.obj|materials\.json|prefab\.json)$/.test(file) || path === tiles;
  if (/^scene\/[\w-]+$/.test(group)) return /^(?:scene\.json|scene\d*\.bin)$/.test(file);
  return group.startsWith('themes/') && /^(?:(?:theme|layout|prefabs|card|shop)|(?:spine|trap|particles)\/[\w./-]+)\.json$/.test(file);
}

const numericKeys = ['w', 'h', 'version', 'count', 'bytes', 'verts', 'prefabs', 'chunks', 'frameWidth', 'frameHeight', 'frames',
  'referenceWidth', 'defaultScale', 'pressMs', 'releaseMs', 'extractVersion'];

function cleanManifest(doc, isFx, select) {
  if (!doc) return {};
  check(isMap(doc) && isMap(doc.groups) && doc.version === 1 && (!isFx || !doc.format || doc.format === 'fx-manifest'));
  const groups = Object.create(null);
  let count = 0;
  for (const [group, records] of Object.entries(doc.groups)) {
    if (!isMap(records) || group.length > 180 || group.split('/').some(dangerousKey)) continue;
    for (const key of Object.keys(records)) {
      const rec = records[key];
      if (!key || key.length > 512 || key.split('/').some(dangerousKey) || !safeName(key) || /[<>]/.test(key) ||
          !isMap(rec) || !permittedLocal(group, rec.path, isFx)) continue;
      if (rec.path.endsWith('.bin') && (rec.kind !== 'SceneData' || !/^bin(?:[1-9]\d*)?$/.test(key) ||
          !rec.path.endsWith(`/scene${key.slice(3)}.bin`) || !Number.isSafeInteger(rec.bytes))) continue;
      if (!select(rec.path, rec.path.endsWith('.bin') ? rec.bytes : undefined)) continue;
      const entry = { path: rec.path };
      if (group === 'fx/tex' && permittedLocal(group, rec.half, true) && select(rec.half)) entry.half = rec.half;
      for (const k of ['kind', 'encoding', 'set']) {
        if (typeof rec[k] === 'string' && /^[\w.-]{1,64}$/.test(rec[k])) entry[k] = rec[k];
      }
      for (const k of numericKeys) if (Number.isFinite(rec[k]) && rec[k] >= 0 && rec[k] <= 256 * MiB) entry[k] = rec[k];
      if (Array.isArray(rec.hotspot) && rec.hotspot.length === 2 && rec.hotspot.every(n => Number.isFinite(n) && n >= 0 && n < 16384)) {
        entry.hotspot = [...rec.hotspot];
      }
      (groups[group] ??= Object.create(null))[key] = entry;
      check(++count <= 50000, 'zip');
    }
  }
  const result = { version: 1, count, groups };
  if (doc.source === 'local-client') result.source = doc.source;
  if (isFx) result.format = 'fx-manifest';
  return result;
}

function inert(value) {
  const s = value.replace(/[\x00-\x1f]/g, '').replace(/\\/g, '/');
  return !/\b(?:https?|wss?|javascript|vbscript|file|blob|data|ftp)\s*:|(?:^|[\s:])\/\/|(?:^|\/)\.\.(?:\/|$)|%[0-9a-f]{2}|<\s*(?:script|style|svg|iframe|html|object|img|embed)\b|\burl\s*\(|@import/i.test(s);
}

// Documents are data for the board and effect renderers. Never admit a manifest
// as code, a user-provided stylesheet, an SVG, or any source of arbitrary URLs.
function validateDocument(bytes, path) {
  const doc = parseDocument(bytes);
  check(isMap(doc) || (path.endsWith('/prefab.json') && Array.isArray(doc)));
  if (path === '/assets/local/ui/season/act3autochess/entry/prefabs.json') {
    check(doc.spPrefabs === 1 && doc.id === 'act3autochess' && isMap(doc.prefabs));
  }
  if (path.startsWith('/assets/local/fx/')) {
    const expected = path.endsWith('/fx/index.json') ? 'fx-index' : path.endsWith('/fx/textures.json') ? 'fx-textures'
      : path.startsWith('/assets/local/fx/mesh/') ? 'fx-mesh' : 'fx-prefab';
    check(doc.format === expected);
  }
  let nodes = 0;
  function validate(value, depth) {
    check(depth <= 64 && ++nodes <= 2000000);
    if (typeof value === 'string') check(inert(value));
    else if (typeof value === 'number') check(Number.isFinite(value));
    else if (value && typeof value === 'object') {
      for (const key in value) {
        check(!dangerousKey(key) && inert(key));
        validate(value[key], depth + 1);
      }
    }
  }
  validate(doc, 0);
  return doc;
}

function dimensions(w, h) {
  check(w > 0 && h > 0 && w <= 16384 && h <= 16384 && w * h <= 64 * MiB);
}

function validateImage(bytes, type) {
  const v = view(bytes), end = bytes.length;
  const tag = p => String.fromCharCode(...bytes.subarray(p, p + 4));
  if (type === 'png') {
    check(v.getUint32(0) === 0x89504e47 && v.getUint32(4) === 0x0d0a1a0a && v.getUint32(8) === 13 && tag(12) === 'IHDR');
    dimensions(v.getUint32(16), v.getUint32(20));
    let data = false;
    for (let p = 33; p + 12 <= end;) {
      const length = v.getUint32(p), name = tag(p + 4);
      p += length + 12;
      if (name === 'IDAT' && length) data = true;
      if (name === 'IEND') { check(data && length === 0 && p === end); return; }
    }
    fail('corrupt');
  }
  if (type === 'webp') {
    check(tag(0) === 'RIFF' && u32(v, 4) + 8 === end && tag(8) === 'WEBP');
    // The extractor writes still images. VP8X is a canvas header, not a frame.
    let p = 12, frame = false;
    while (p + 8 <= end) {
      const name = tag(p), length = u32(v, p + 4), at = p + 8;
      p = at + length + (length & 1);
      check(p <= end && name !== 'ANIM' && name !== 'ANMF');
      if (name === 'VP8X') {
        check(at === 20 && length === 10 && !(bytes[at] & 2));
        dimensions(1 + u16(v, at + 4) + 65536 * bytes[at + 6], 1 + u16(v, at + 7) + 65536 * bytes[at + 9]);
      } else if (name === 'VP8L') {
        check(!frame && length > 5 && bytes[at] === 0x2f);
        dimensions((u32(v, at + 1) & 16383) + 1, ((u32(v, at + 1) >>> 14) & 16383) + 1);
        frame = true;
      } else if (name === 'VP8 ') {
        check(!frame && length > 10 && (u32(v, at + 2) >>> 8) === 0x2a019d);
        dimensions(u16(v, at + 6) & 16383, u16(v, at + 8) & 16383);
        frame = true;
      }
    }
    check(frame && p === end);
    return;
  }
  check(v.getUint16(0) === 0xffd8 && v.getUint16(end - 2) === 0xffd9);
  for (let p = 2; p < end - 8;) {
    check(bytes[p++] === 255);
    while (bytes[p] === 255) p++;
    const kind = bytes[p++], length = v.getUint16(p);
    check(length >= 2 && p + length <= end);
    if (kind >= 0xc0 && kind <= 0xc3) return dimensions(v.getUint16(p + 5), v.getUint16(p + 3));
    p += length;
  }
  fail('corrupt');
}

function validateMedia(bytes, path) {
  const type = path.slice(path.lastIndexOf('.') + 1).toLowerCase();
  switch (type) {
    case 'png': case 'jpg': case 'jpeg': case 'webp': return validateImage(bytes, type);
    case 'json': return validateDocument(bytes, path);
    case 'ogg': {
      // Only an audio identification header on the first Ogg page.
      const end = 27 + bytes[26];
      check(bytes.length >= end + 19 && view(bytes).getUint32(0) === 0x4f676753 && bytes[4] === 0 &&
        bytes[5] === 2 && bytes[26] > 0 && bytes[27] >= 19);
      check(bytes.length >= end + bytes.subarray(27, end).reduce((sum,n)=>sum+n,0));
      check(String.fromCharCode(...bytes.subarray(end,end+8)) === 'OpusHead' ||
        (bytes[end] === 1 && String.fromCharCode(...bytes.subarray(end+1,end+7)) === 'vorbis'));
      return;
    }
    case 'mp3': {
      let p = 0;
      if (bytes[0] === 73 && bytes[1] === 68 && bytes[2] === 51) {
        check(bytes[3] >= 2 && bytes[3] <= 4);
        for (let i = 6; i < 10; i++) { check(bytes[i] < 128); p = p * 128 + bytes[i]; }
        p += 10;
      }
      check(bytes.length >= 128 && p + 4 < bytes.length && bytes[p] === 255 && (bytes[p + 1] & 0xe6) === 0xe2);
      return;
    }
    case 'atlas': {
      const s = text(bytes);
      check(!/[\0<>]|(?:^|\s)(?:https?|javascript|data)\s*:|\/\//i.test(s));
      let page = true, found = false;
      for (const line of s.split(/\r\n?|\n/)) {
        const name = line.trim();
        if (!name) page = true;
        else if (page) { check(imageName.test(name)); page = false; found = true; }
      }
      check(found);
      return;
    }
    case 'skel': {
      // Spine 3.x: a varint-prefixed hash, then version. 4.x uses an 8-byte hash.
      check(bytes.length >= 32);
      const n = Math.max(1, bytes[0]);
      if ([n, 8].some(p => bytes[p] >= 4 && bytes[p] < 64 && (bytes[p + 1] === 51 || bytes[p + 1] === 52) && bytes[p + 2] === 46)) return;
      // 0.4.2 also packages a Spine JSON TextAsset with a .skel suffix in the
      // battle UI. Enforce the same bounds and inert-data checks as .json.
      check(path.startsWith('/assets/local/ui/battle/') && bytes.length <= MAX_JSON);
      const doc = validateDocument(bytes, path);
      check(isMap(doc.skeleton) && typeof doc.skeleton.spine === 'string' && /^[34]\.\d+\.\d+$/.test(doc.skeleton.spine));
      check(Array.isArray(doc.bones) && doc.bones.length > 0 && doc.bones.every(b => isMap(b) && typeof b.name === 'string' && b.name));
      check(Array.isArray(doc.slots) && Array.isArray(doc.skins) && isMap(doc.animations));
      return;
    }
    case 'obj': {
      const s = text(bytes);
      check(!/[\0<>]|(?:https?|javascript|data):|(?:^|[\s\\/])\.\.[\\/]/i.test(s) && /^v\s+[-+.\d]/m.test(s));
      return;
    }
    // Split mesh chunks may use any positive byte boundary, not just multiples of four.
    case 'bin': check(bytes.length < 16 || bytes.subarray(0, 512).some(x => x < 9 || x > 126)); return;
    default: fail('unsupported');
  }
}

/** Validate the release and build a lazy, allowlisted plan. Consumers MUST await
 * every read() (CRC, decoded size and media checks) before committing a new pack. */
export async function openPack(file, trustedManifest) {
  let step = 'directory';
  try {
    const index = await directory(file);
    step = 'manifest';
    async function manifest(name) {
      const e = index.get(`data/${name}.json`);
      if (!e) return null;
      selectable(e, MAX_JSON);
      return parseDocument(await readEntry(file, e));
    }
    const required = trustedPaths(trustedManifest);
    const marker = await manifest('assets');
    // No path, file size or other authority is taken from the package's assets.json.
    check(marker && marker.hash === trustedManifest.hash && marker.version === trustedManifest.version, 'version');
    check(!index.has('UPDATE.json'), 'lite');
    const selected = new Map();
    let bytes = 0;
    function select(path, expectedSize) {
      if (selected.has(path)) return true;
      const e = index.get(`public${path}`);
      if (!e) return false;
      check(expectedSize === undefined || e.size === expectedSize);
      const limit = path.endsWith('.json') ? MAX_JSON : path.endsWith('.bin') ? 256 * MiB : path.endsWith('.atlas') ? 4 * MiB : 96 * MiB;
      selectable(e, limit);
      bytes += e.size;
      check(bytes <= MAX_MEDIA, 'zip');
      selected.set(path, { path, size: e.size, async read() {
        let data;
        try { data = await readEntry(file, e); }
        catch (error) { normalizeError(error, 'unpack', path); }
        try {
          validateMedia(data, path);
          return data;
        } catch (error) { normalizeError(error, 'format', path); }
      } });
      return true;
    }
    for (const path of required) check(select(path), 'lite');
    const combined = await manifest('local-assets');
    const local = cleanManifest(combined, false, select);
    const separate = await manifest('local-fx');
    // Earlier extractors included FX in local-assets. Apply exactly the
    // same FX-only allowlist, not the broader ordinary image checks.
    const fx = cleanManifest(separate ?? (combined && {version:1,groups:combined.groups}), true, select);
    // crop-board-atlas writes this one unlisted document next to the board texture.
    if (/^\/assets\/local\/map\/autochess\/[^/]+\.(?:png|webp|jpe?g)$/.test(local.groups?.['map/autochess']?.TX_autochessi_D?.path)) select(tiles);
    return { files: [...selected.values()], bytes, local, fx };
  } catch (error) { normalizeError(error, step); }
}
