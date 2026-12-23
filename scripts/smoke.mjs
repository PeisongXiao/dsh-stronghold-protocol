// Exercise an unpacked bundle without opening a DSH profile or starting a match.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { runInNewContext } from 'node:vm';

const read = file => readFile(new URL('../' + file, import.meta.url), 'utf8');
const manifest = JSON.parse(await read('package.json'));
const patch = JSON.parse(await read(manifest.dsh.bundle.patch));
const name = manifest.name;
assert.deepEqual(patch, [{ insert: [{ name, id: name + ':coop' }] }]);
const host = await import(patch[0].insert[0].name);
const client = { window: { __ModuleLoader__: { load(mod) { client.mod = mod; } } } };
runInNewContext(await read(manifest.exports['./client']), client);
assert.equal(client.mod.id, name);
let view, route, socket;
const tools = [], cleanups = [], domains = new Set();
const effect = fn => { const dispose = fn(); if (typeof dispose === 'function') cleanups.push(dispose); };
const context = {
  effect, on() {}, logger: console,
  slots: { inject(slot, fn) { fn(); }, register(meta) { view = meta; } },
  locale: { register(ns) { assert.equal(ns, name); }, bind() { return key => key; } },
  webServer: { register(r) { route = r; }, registerUpgrade(r) { socket = r; } },
  sessionController: { async resolveAgent(id) { return { agent: { session: { id } } }; } },
  storageDomain: { async open(spec) {
    domains.add(spec.name);
    return { table: () => new Map(), close() {} };
  } },
  tools: { register(tool) { tools.push(tool.name); } }, userQuestions: {},
};
client.mod.factory(dep => { assert.equal(dep, 'react'); return { memo: f => f }; }).apply(context);
assert.equal(view.name, 'conversation.view');
assert.equal(view.locale, name);
await host.apply(context);
assert.equal(domains.size, 2);
assert.deepEqual(tools.sort(), ['stronghold_logs', 'stronghold_practice']);
assert.equal(route.auth, 'required');
assert.equal(socket.auth, 'required');
assert.equal(route.path, '/' + name);
assert.equal(socket.path, route.path + '/ws');

// Synthetic DSH owner on loopback. Forward only requests carrying a fresh test key.
const token = crypto.randomUUID();
const server = createServer((req, res) => {
  if (req.headers.authorization !== token) return res.writeHead(401).end();
  const kind = req.headers['x-test-kind'] || 'owner';
  route.handler(req, res, { principal: { kind } }).catch(err => res.destroy(err));
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  async function call(path, options = {}, expected = 200) {
    const url = `http://127.0.0.1:${server.address().port}${route.path}/${path}`;
    const res = await fetch(url, { method: path.includes('/') ? 'GET' : 'POST',
      headers: { authorization: token, 'x-sp-session': 'smoke', ...options },
      signal: AbortSignal.timeout(35000) });
    assert.equal(res.status, expected, `${path}: ${res.status} (expected ${expected})`);
    return res.text();
  }
  await call('current', { 'x-test-kind': 'guest' }, 403);
  await call('open', { 'x-sp-mode': 'practice' }, 400);
  await call('open', { 'x-sp-mode': 'solo', 'x-sp-seconds': '601' }, 400);
  assert.equal(JSON.parse(await call('current')).status, 'closed');
  const session = JSON.parse(await call('open', { 'x-sp-mode': 'solo' }));
  assert.equal(session.status, 'human');
  assert.equal(session.seconds, 600);
  assert.ok(session.key);
  const key = { 'x-sp-key': session.key };
  assert.equal(JSON.parse(await call('current', { 'x-sp-session': 'other' })).status, 'closed');
  await call('open', { 'x-sp-mode': 'coop' }, 409);
  await call('game/healthz', key);
  assert.ok((await call('game/js/main.js')).length > 100);
  assert.match(await call('pack/zip.js'), /openPack/);
  assert.match(await call('pack/sample-0.svg'), /<svg/);
  await call('roster', {}, 403);
  assert.deepEqual(JSON.parse(await call('roster', key)), {});
  await call('stop', key);
  assert.equal(JSON.parse(await call('current')).status, 'closed');
  console.log(`OK ${name} ${manifest.version}: client, host, owner, isolation, resources, solo lobby, shutdown`);
} finally {
  server.close();
  server.closeAllConnections();
  for (const cleanup of cleanups.reverse()) await cleanup();
}
