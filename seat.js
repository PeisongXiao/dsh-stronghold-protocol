import { randomUUID } from 'node:crypto';

export const MAX_SECONDS = 600;
export const validSeconds = n => Number.isInteger(n) && n >= 1 && n <= MAX_SECONDS;

// A round can contain several windows (draft, cards, prep) and many sp-ai/1
// exchanges. Charge the union of decision intervals, not the human's turns.
export class RoundClock {
  constructor(seconds, now = () => performance.now()) {
    this.seconds = seconds;
    this.now = now;
    this.active = new Set();
  }
  enter(round) {
    if (round === this.round) return;
    this.round = round;
    this.active.clear();
    this.left = this.seconds() * 1000;
    this.fallback = false;
  }
  remaining() {
    return Math.max(0, this.left - (this.active.size ? this.now() - this.since : 0));
  }
  start(job) {
    const budget = this.remaining();
    if (!this.active.size) this.since = this.now();
    this.active.add(job);
    return budget;
  }
  end(job) {
    if (!this.active.has(job)) return;
    if (this.active.size === 1) this.left = this.remaining();
    this.active.delete(job);
  }
}

// Keep the official digest and its legal shortcuts, but group adjacent four-
// direction placement IDs. No session text, RNG, raw server state or teammate
// private view is sent to the MCP adapter.
export function compact(obs) {
  const { digest: d, context: c } = obs;
  const actions = {}, place = {};
  const dirs = ['RIGHT','UP','DOWN','LEFT'];
  for (let i=0; i<d.actions.length; i++) {
    const {id, text, intent} = d.actions[i];
    // An existing unit can deny individual rotations if its equipment would
    // overflow the bench. Never infer missing IDs from a sparse group.
    if (intent.t === 'g.move' && intent.to.area === 'board' && dirs.every((dir,offset)=>{
      const a = d.actions[i+offset];
      const m = a?.intent;
      return m?.t === 'g.move' && m.uid === intent.uid && m.to.area === 'board' && m.dir === dir &&
        m.to.row === intent.to.row && m.to.col === intent.to.col && a.id === `a${i+offset+1}`;
    })) {
      const {uid, to} = intent;
      const unit = place[uid] ??= {};
      unit[`${to.row},${to.col}`] = id;
      i += 3;
    } else actions[id] = text;
  }
  const piece = ({uid, id, nameZh, tier, stars, bonds, class:profession, caps, slot, row, col, dir, items, level, price, sold, frozen, kind}) =>
    ({uid, id, nameZh, tier, stars, bonds, profession, caps, slot, row, col, dir, items, level, price, sold, frozen, kind});
  const units = xs => xs?.map(x => x && piece(x));
  return {
    round: c.round, kind: c.kind, phase: c.phase, remainingActions: c.remaining,
    lp: d.lp, band: d.band, economy: d.economy, deployCap: d.deployCap, boss:d.boss, finalAssault:d.fa,
    routes:d.geometry?.routes, equipment:units(d.equipment), lastBattle:d.lastBattle,
    shop: units(d.shop), bench: units(d.bench), board: units(d.board), overflow: units(d.overflow),
    rewards: units(d.rewards), bonds: d.bonds?.map(({nameZh, count, nextThreshold}) => [nameZh, count, nextThreshold]),
    upcoming: d.upcoming?.map(({nameZh, count, gate, enemy}) => enemy ? [nameZh,count,gate,enemy] : [nameZh,count,gate]),
    team: d.opponents?.map(({lp, board, bandId}) => ({lp, board, bandId})),
    choices: c.kind === 'card' ? d.choices?.cards : d.personalChoice?.cards,
    results: obs.results?.slice(-16), actions,
    ...(Object.keys(place).length ? {place, directions: 'place[uid][row,col] 是朝右的动作 ID；数字 +1 朝上，+2 朝下，+3 朝左。'} : {}),
  };
}

export function bindSeat(ai, seconds, send, pending, seat = 1) {
  if (!ai || ai.config.mode !== 'direct') throw Error('sp-ai/1 direct unavailable');
  const clock = new RoundClock(seconds, ai.m.sched.virtual ? () => ai.m.sched.now() : undefined);
  const { start, arm, drop, fail } = ai;
  ai.start = function(ps, decision) {
    if (ps.seat !== seat || !ps.isBot || this.m.ended || this.m.disposed) return false;
    this.prune();
    clock.enter(this.m.round);
    if (clock.fallback || clock.remaining() < 1) return false;
    return start.call(this, ps, decision);
  };
  ai.arm = function(job) {
    job.window = randomUUID();
    // The worker requests MAX_SECONDS from sp-ai. Keep the engine's shorter
    // reserve for genuinely timed phases; lone-human prep has no phase cap.
    job.budget = Math.min(job.budget, Math.max(1, Math.floor(clock.start(job))));
    job.deadline = this.m.sched.now() + job.budget;
    job.until = Date.now() + job.budget;
    arm.call(this, job);
  };
  // Never trip the original consecutive-error circuit breaker across rounds.
  ai.countFailure = () => {};
  ai.fail = function(job, reason, options) {
    if (this.jobs.get(job.id) === job && this.active(job) && clock.round === job.round) {
      clock.fallback = true;
      job.fallbackNow = true;
    }
    return fail.call(this, job, reason, options);
  };
  ai.drop = function(job) {
    clock.end(job);
    const window = job.window;
    const key = job.keyForReply;
    const status = job.fallbackNow ? 'fallback' : job.ps.ready ? 'ready' : 'waiting';
    drop.call(this, job);
    if (window) send({type:'end', window, key, round:job.round, status});
    job.window = null;
  };
  // Replace the transport only. The original receive() checks the id, expiry,
  // phase, seat, allowed intents and state before applying any actions.
  ai.exchange = function(obs, signal) {
    const job = this.jobs.get(obs.id);
    const key = randomUUID();
    job.keyForReply = key;
    const ids = new Set(obs.digest.actions.map(a => a.id));
    return new Promise((resolve, reject) => {
      const abort = () => { pending.delete(key); reject(new Error('expired')); };
      signal.addEventListener('abort', abort, {once:true});
      pending.set(key, ({actions, finish}) => {
        if (signal.aborted || this.jobs.get(obs.id) !== job || job.keyForReply !== key ||
            this.m.round !== job.round || Date.now() >= job.until || this.m.sched.now() >= job.deadline || !this.active(job)) {
          return 'expired';
        }
        if (!Array.isArray(actions) || actions.some(id => !ids.has(id))) return 'invalid';
        const intents = [...actions];
        if (finish && job.kind === 'prep' && !actions.some(id => job.actions.get(id)?.t === 'g.ready')) {
          intents.push({t:'g.ready', ready:true});
        }
        // `done` on an incomplete choice would hand it to the built-in bot.
        // Keep the window until a successful pick/ready or the actual timeout.
        if (!intents.length || intents.length > obs.context.remaining) return 'invalid';
        pending.delete(key);
        signal.removeEventListener('abort', abort);
        resolve({v:'sp-ai/1', id:obs.id, intents, done:false});
        return null;
      });
      send({type:'decision', key, window:job.window, until:job.until, data:compact(obs)});
    });
  };
  return clock;
}
