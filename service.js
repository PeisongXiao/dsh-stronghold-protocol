import {BroadcastChannel, parentPort, workerData} from 'node:worker_threads';
import {fileURLToPath} from 'node:url';
import {randomUUID,randomInt} from 'node:crypto';
import {startServer} from './game/server/index.js';
import {LOBBY_DEFAULT_VERSION as version} from './game/shared/versions.js';
import {MAX_SECONDS, validSeconds} from './seat.js';

const send = msg => parentPort.postMessage(msg);
const party = workerData.party;
const difficulty = 'ABYSS';
const modeId = 'mode_multi_abyss';
// The upstream version host verifies the content and installs V3_1_1 before
// loading Match. Keep those guarantees and give it a private per-session port.
const channel = randomUUID();
const bridge = new BroadcastChannel(channel);
// The version host's onEnd and its BroadcastChannel have independent queues.
// Flush the last journal message first, even for a one-seat practice worker.
let journalEnded = false, pendingResult, fallback;
function deliverResult() {
  if (!pendingResult) return;
  clearTimeout(fallback);
  send(pendingResult);
  pendingResult = null;
}
bridge.onmessage = ({data}) => {
  send(data);
  if (data.type === 'journal' && data.end) { journalEnded = true; deliverResult(); }
};
const budget = new Int32Array(new SharedArrayBuffer(4));
Atomics.store(budget,0,validSeconds(workerData.seconds) ? workerData.seconds : MAX_SECONDS);
const service = await startServer({
  host:'127.0.0.1', port:0, dshSecret:workerData.secret, quiet:true, studio:false, assetIndex:false,
  versions:{enabled:[version],default:version},
  matchHost:{transport:'worker',matchModule:fileURLToPath(new URL('./match.js',import.meta.url)),matchOptions:{channel,budget,party}},
  maxRooms:1, maxMatchesPerAddr:1, maxOnline:1,
  // DSH owns the session lifetime. A tab change is a reconnect, not a forfeit.
  reconnectWindowMs:Number.MAX_SAFE_INTEGER, lobbyGraceMs:86_400_000,
});
const {lobby} = service;
if (service.versions.defaultId !== version || !service.versions.available(version)) throw Error('Regulation data unavailable');
const denied = {error:'BAD_MSG', detail:'Private co-op session'};
const handle = lobby.handleMessage.bind(lobby);
const blocked = new Set(['room.join','room.addBot','room.removeBot','room.kick','room.spectate','room.removeSpectator',
  'room.aiRequest','room.aiVote','room.setAiTakeover','room.proposeVersion','room.versionVote','room.cancelVersionVote',
  'room.setMode','room.setDifficulty','room.setPlugins','plugins.preview','room.setSoloUnlimited','p2p.signal','p2p.ready','g.autoplay']);
lobby.handleMessage = (session, msg, ctx) => {
  if (party === 'practice') return denied;
  if (msg.t === 'room.create') {
    if (msg.mode !== 'coop' || msg.difficulty !== difficulty || (msg.version && msg.version !== version)) return denied;
    const result = lobby.create(session, {mode:'coop', version, difficulty});
    if (result.ok && party === 'coop') {
      const added = lobby.addBot(session);
      if (!added.ok) return added;
      const room = lobby.roomOf(session);
      room.seats[1].name = 'DSH';
      lobby.broadcastState(room);
    }
    return result;
  }
  if (msg.t === 'room.start') {
    const room = lobby.roomOf(session);
    if (!room || room.version !== version || room.difficulty !== difficulty || !!room.seats[1]?.isBot !== (party === 'coop')) return denied;
  }
  if (msg.t === 'p2p.enable') return handle(session, {...msg, enabled:false}, ctx);
  if (blocked.has(msg.t) || msg.t.startsWith('test.')) return denied;
  return handle(session,msg,ctx);
};
// Headless practice uses the same verified version host as the lobby. No WS
// client, human placeholder, auto-clicker, spectator or timer to start a rematch.
let practice;
if (party === 'practice') {
  const {cs,vs} = service.versions.content(version);
  practice = service.versionHosts.create(cs, {
    roomCode:'DSH1', version, cs, vs, requireCs:true, seed:randomInt(2**32), matchNo:1,
    mode:'coop', modeId, difficulty, spectators:[],
    seats:[{seat:0,playerId:'dsh',name:'DSH',isBot:true,connected:true}],
    send:()=>false,
    broadcast(m) {
      if (m.t !== 'm.public') return;
      const {phase,round,lastRound,version,modeId,difficulty,lineup,bossId} = m;
      const {lp,shopLevel,boardCount,ready,bandId} = m.players[0];
      send({type:'progress',view:{phase,round,lastRound,version,modeId,difficulty,lineup,bossId,
        lp,shopLevel,boardCount,ready,bandId,seats:m.players.length,humans:m.players.filter(p=>!p.isBot).length}});
    },
    onEnd({reason,victory,roundsPassed,players,durationMs}) {
      pendingResult = {type:'result',result:{reason,victory,roundsPassed,durationMs,stats:players?.[0]?.stats}};
      if (journalEnded) deliverResult();
      else fallback = setTimeout(deliverResult,1000);
      practice.dispose();
    },
  });
  practice.start();
}
parentPort.on('message', async msg => {
  if (msg.type === 'config' && validSeconds(msg.seconds)) Atomics.store(budget,0,msg.seconds);
  if (msg.type === 'reply') bridge.postMessage(msg);
  if (msg.type === 'stop') {
    clearTimeout(fallback);
    practice?.dispose();
    bridge.close();
    await service.close();
    parentPort.close();
  }
});
send({type:'listening', port:service.port});
