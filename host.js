import {randomBytes} from 'node:crypto';
import {get} from 'node:http';
import {connect} from 'node:net';
import {Worker} from 'node:worker_threads';
import {Teammate} from './adapter.js';
import {openArchive,journalTool} from './archive.js';
import {openProfile} from './pack/profile.js';
import {isPackPath,servePack} from './pack/routes.js';
import {MAX_SECONDS, validSeconds} from './seat.js';

const base = '/dsh-stronghold-protocol';
const capability = () => randomBytes(24).toString('hex');
const allowed = /^\/(?:js\/|css\/|vendor\/|sim\/|shared\/|icons\/|i18n\/|data\/|data\.js$|cs\/[0-9a-f]{16}\/(?:index|bounds\/official)\.json$|packs\/|healthz$|CHANGELOG\.md$)/;
const owner = peer => peer?.principal.kind === 'owner';
const respond = (res, code, data) => {
  if (res.destroyed || res.writableEnded) return;
  if (res.headersSent) { res.destroy(); return; }
  res.writeHead(code,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});
  res.end(JSON.stringify(data));
};

// Forward only bundled game resources. Never pass Host, cookies, authorization,
// redirect targets, or arbitrary caller headers to a game worker.
function resource(g, req, res, url) {
  // The upstream sim is shared by the browser and Node; its imports use
  // ../../shared relative to /sim and must continue to work in module workers.
  const path = url.pathname.slice((url.pathname.startsWith(base+'/shared/') ? base : base+'/game').length);
  if (!g || !allowed.test(path) || /(?:\\|%2f|%5c|%2e|%00)/i.test(path)) return respond(res,404,{});
  const upstream = get({host:'127.0.0.1',port:g.port,path:path+url.search,headers:{
    'x-sp-service':g.secret,'accept-encoding':req.headers['accept-encoding'] ?? 'identity',
  }}, incoming => {
    const headers = {'cache-control':path === '/healthz' ? 'no-store' : path.startsWith('/js/') ? 'private, no-cache' : 'private, max-age=300','x-content-type-options':'nosniff'};
    for (const key of ['content-type','content-encoding','content-length','vary']) {
      if (incoming.headers[key]) headers[key] = incoming.headers[key];
    }
    if (res.destroyed) { incoming.destroy(); return; }
    res.writeHead(incoming.statusCode,headers);
    incoming.on('error',()=>res.destroy()).pipe(res);
  });
  res.once('close',()=>upstream.destroy());
  upstream.on('error',()=>respond(res,502,{}));
  upstream.setTimeout(20_000,()=>upstream.destroy());
}

// Tunnel the original WS handshake and subsequent frames, including head and
// negotiated deflate. The loopback capability is never returned to the browser.
function tunnel(g,req,socket,head) {
  const key = req.headers['sec-websocket-key'];
  if (req.method !== 'GET' || req.headers.upgrade?.toLowerCase() !== 'websocket' || !/^[\w+/]{22}==$/.test(key)) return socket.destroy();
  const other = connect(g.port,'127.0.0.1');
  g.sockets.add(socket);
  const clean = () => { g.sockets.delete(socket); other.destroy(); socket.destroy(); };
  for (const stream of [other,socket]) {
    stream.on('error',clean);
    stream.once('close',clean);
  }
  other.once('connect',()=>{
    const extensions = req.headers['sec-websocket-extensions'];
    const headers = ['GET /ws HTTP/1.1',`Host: 127.0.0.1:${g.port}`,'Connection: Upgrade','Upgrade: websocket',
      'Sec-WebSocket-Version: 13',`Sec-WebSocket-Key: ${key}`,`X-SP-Service: ${g.secret}`];
    if (extensions && /^[\w;,= -]{1,500}$/.test(extensions)) headers.push(`Sec-WebSocket-Extensions: ${extensions}`);
    other.write(headers.join('\r\n')+'\r\n\r\n');
    if (head.length) other.write(head);
    socket.pipe(other).pipe(socket);
  });
}

export const inject = ['webServer','sessionController','tools','userQuestions','storageDomain'];
export async function apply(ctx) {
  const games = new Map();
  const archive = await openArchive(ctx);
  const profile = await openProfile(ctx);
  let disposed = false;
  ctx.effect(()=>()=>archive.close());
  ctx.effect(()=>()=>profile.close());
  ctx.effect(()=>ctx.tools.register(journalTool(archive)));
  function release(g) {
    archive.interrupt(g);
    for (const socket of g.sockets) socket.destroy();
    g.teammate?.close();
    if (g.worker) {
      const worker = g.worker;
      g.port = null;
      g.worker = null;
      worker.postMessage({type:'stop'});
      const timeout = setTimeout(()=>void worker.terminate(),1500);
      timeout.unref();
      worker.once('exit',()=>clearTimeout(timeout));
    }
  }
  function close(g) {
    if (!g || g.closed) return;
    g.closed = true;
    if (games.get(g.id) === g) games.delete(g.id);
    clearTimeout(g.deadline);
    g.reject?.(Error('Service stopped'));
    release(g);
  }
  async function boot(g) {
    const {agent} = await ctx.sessionController.resolveAgent(g.id);
    if (disposed || g.closed || !agent || agent.session.id !== g.id || (g.caller && g.caller !== agent)) throw Error('Session unavailable');
    if (g.party !== 'solo') {
      g.teammate = new Teammate(agent, msg => g.worker.postMessage(msg), g.party === 'practice');
      await g.teammate.attach();
    }
    if (disposed || g.closed) throw Error('Disposed');
    await new Promise((resolve,reject)=>{
      g.reject = reject;
      g.deadline = setTimeout(()=>reject(Error('Game start timeout')),30_000);
      const worker = g.worker = new Worker(new URL('./service.js',import.meta.url),{
        env:{},execArgv:[],workerData:{seconds:g.seconds,secret:g.secret,party:g.party},
      });
      worker.on('message',msg=>{
        if (g.closed || g.result) return;
        if (msg.type === 'journal') {
          try { archive.accept(g,msg); }
          catch (e) { ctx.logger?.warn?.(`Stronghold log: ${e.message}`); }
        } else if (msg.type === 'listening') {
          g.port = msg.port;
          clearTimeout(g.deadline);
          delete g.reject;
          resolve();
        } else if (msg.type === 'progress') g.view = msg.view;
        else if (msg.type === 'result') {
          g.result = msg.result;
          release(g);
        } else g.teammate?.receive(msg);
      });
      worker.once('error',e=>{
        ctx.logger?.warn?.(`Stronghold: ${e.message}`);
        if (!g.result) close(g);
      });
      worker.once('exit',()=>{ if (!g.result) close(g); });
    });
  }
  const open = (id,seconds,party,caller) => {
    let g = games.get(id);
    if (!g) {
      g = {id,seconds,party,caller,key:capability(),secret:capability(),sockets:new Set()};
      games.set(id,g);
      g.start = boot(g).catch(e=>{ close(g); throw e; });
    }
    return g;
  };
  function snapshot(g) {
    if (!g || g.closed) return {status:'closed'};
    const {status,round,until} = g.teammate?.clock ?? {status:'human'};
    return {party:g.party,seconds:g.seconds,status:g.result ? 'ended' : status,
      round:g.view?.round ?? round,left:until && !g.result ? Math.max(0,until-Date.now()) : undefined,
      view:g.view,result:g.result};
  }
  // Asking here binds permission to the live root session and this one call.
  // A model-supplied boolean, quoted command or automatic game wake is never
  // sufficient to start/renew a practice match. No session history is scanned.
  const asking = new Set();
  const lifetime = new AbortController();
  ctx.effect(()=>ctx.tools.register({
    name:'stronghold_practice',host:'independent',
    description:'本会话的卫戍协议 · 规程同盟终极模拟。status 查询 DSH 单席练习局面与结果。复盘真人或练习局用 stronghold_logs，不要启动新局。仅当用户当场明确要求练一局或结束练习时用 start 或 stop；会请求用户确认，练习消耗当前模型额度。不可自行续局，不影响真人对局或真人干员配置。',
    parameters:{type:'object',additionalProperties:false,required:['action'],properties:{action:{type:'string',enum:['status','start','stop']}}},
    output:{schema:{type:'string'},render:(_args,value)=>[{type:'text',text:value}]},
    async execute({action},{agent,signal}) {
      const id = agent?.session?.id;
      if (!id || signal.aborted || disposed || !['status','start','stop'].includes(action)) return 'Unavailable';
      const prev = games.get(id);
      if (prev && prev.party !== 'practice') return '本会话已开启真人游戏，不能覆盖或结束。';
      if (action === 'status' || (action === 'stop' && !prev) || (action === 'start' && prev && !prev.result)) return JSON.stringify(snapshot(prev));
      if (asking.has(id)) return '本会话正在等待确认。';
      asking.add(id);
      try {
        const start = action === 'start';
        const approve = start ? '确认练一局' : '确认结束';
        const answer = await ctx.userQuestions.ask({agent,signal:AbortSignal.any([signal,lifetime.signal]),questions:[{
          id:'stronghold',header:'卫戍协议 · 终极模拟',multiSelect:false,
          intent:{kind:'approval',approve,reject:'取消'},
          question:start ? '让 DSH 独自练一局同盟终极模拟？每回合最多决策 600 秒，会持续使用当前会话的模型额度，关掉页面也会运行，本局结束即停。' : '结束本会话的单席练习？已记录的对局日志会保留。',
          options:[{label:'取消'},{label:approve}],
        }]});
        const a = answer?.answers?.find(a=>a.id === 'stronghold');
        if (signal.aborted || disposed || a?.selected?.length !== 1 || a.selected[0] !== approve || a.custom || games.get(id) !== prev) return '已取消或局面已变化，未执行。';
        close(prev);
        if (!start) return '已结束本次练习。';
        const g = open(id,MAX_SECONDS,'practice',agent);
        const cancel = ()=>close(g);
        signal.addEventListener('abort',cancel,{once:true});
        try { await g.start; return JSON.stringify(snapshot(g)); }
        finally { signal.removeEventListener('abort',cancel); }
      } finally { asking.delete(id); }
    },
  }));
  const route = async (req,res,peer) => {
    if (disposed || !owner(peer) || req.headers['sec-fetch-site'] === 'cross-site') return respond(res,403,{});
    const url = new URL(req.url,'http://local');
    if (req.method === 'GET' && isPackPath(url.pathname)) return servePack(req,res,url.pathname,(code,data)=>respond(res,code,data));
    if (req.method === 'GET' && (url.pathname.startsWith(base+'/game/') || url.pathname.startsWith(base+'/shared/'))) {
      // Static code/data are identical in all workers. State-specific health
      // requests include the worker key to avoid mixing up session counters.
      const requested = req.headers['x-sp-key'];
      const g = [...games.values()].find(g=>g.port && g.party !== 'practice' && (requested ? g.key === requested : !url.pathname.endsWith('/healthz')));
      return resource(g,req,res,url);
    }
    const id = req.headers['x-sp-session'];
    if (req.method !== 'POST' || typeof id !== 'string' || !/^[a-zA-Z0-9_.:-]{1,160}$/.test(id)) return respond(res,400,{});
    if (url.pathname === base+'/roster') {
      const game=games.get(id);
      if (!game?.port || game.party==='practice' || game.key!==req.headers['x-sp-key']) return respond(res,403,{});
      return profile.handle(req,(code,data)=>respond(res,code,data));
    }
    const logs = base+'/logs';
    if (url.pathname === logs || url.pathname.startsWith(logs+'/')) {
      const key = url.pathname === logs ? undefined : url.pathname.slice(logs.length+1);
      try {
        const view = archive.read(id,key);
        return respond(res,view.match || view.matches ? 200 : 404,view);
      } catch { return respond(res,503,{error:'journal-unavailable'}); }
    }
    const seconds = Number(req.headers['x-sp-seconds'] ?? MAX_SECONDS);
    if (!validSeconds(seconds)) return respond(res,400,{});
    let g = games.get(id);
    if (url.pathname === base+'/open' || url.pathname === base+'/current') {
      if (url.pathname === base+'/open') {
        const party = req.headers['x-sp-mode'] ?? 'coop';
        if (!['solo','coop','practice'].includes(party) || (party === 'practice' && req.headers['x-sp-consent'] !== 'one-match')) return respond(res,400,{});
        if (g && g.party !== party) return respond(res,409,{error:'occupied'});
        g = open(id,seconds,party);
      }
      if (!g) return respond(res,200,{status:'closed'});
      try { await g.start; } catch { return respond(res,503,{error:'unavailable'}); }
    } else if (!g || req.headers['x-sp-key'] !== g.key) return respond(res,404,{});
    else if (url.pathname === base+'/stop') {
      close(g);
      return respond(res,200,{status:'closed'});
    } else if (url.pathname === base+'/budget') {
      if (g.party === 'solo' || g.result) return respond(res,409,{});
      g.seconds = seconds;
      g.worker.postMessage({type:'config',seconds});
    } else if (url.pathname !== base+'/state') return respond(res,404,{});
    if (g.closed) return respond(res,410,{});
    respond(res,200,{key:g.key,...snapshot(g)});
  };
  ctx.effect(()=>ctx.webServer.register({kind:'prefix',path:base,auth:'required',handler:route}));
  ctx.effect(()=>ctx.webServer.registerUpgrade({path:base+'/ws',auth:'required',handler(req,socket,head,peer) {
    const key = new URL(req.url,'http://local').searchParams.get('key');
    const g = [...games.values()].find(g=>g.key === key && g.port && g.party !== 'practice');
    if (!g || disposed || !owner(peer) || req.headers['sec-fetch-site'] === 'cross-site') return socket.destroy();
    tunnel(g,req,socket,head);
  }}));
  ctx.on('session/disposed', session=>close(games.get(session.id)), {global:true});
  ctx.on('agent/disposed', ({agent})=>{
    const g = games.get(agent.session.id);
    if (g?.teammate?.agent === agent) close(g);
  }, {global:true});
  ctx.effect(()=>()=>{
    disposed = true;
    lifetime.abort();
    for (const g of games.values()) close(g);
  });
}
