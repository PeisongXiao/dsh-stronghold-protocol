import {BroadcastChannel} from 'node:worker_threads';
import {Match as GameMatch} from './game/server/match/Match.js';
import {LOBBY_DEFAULT_VERSION,versionOfData} from './game/shared/versions.js';
import {bindSeat,MAX_SECONDS} from './seat.js';
import {attachJournal} from './journal.js';

// Loaded by the game's official-version host after its data hash checks.
// Keep transport credentials out of engine options, replays and game frames.
export class Match extends GameMatch {
  constructor({channel,budget,party,...opts}) {
    const practice = party === 'practice';
    const seat = practice ? 0 : 1;
    const cpu = party !== 'solo';
    if (opts.version !== LOBBY_DEFAULT_VERSION || versionOfData(opts.data) !== opts.version ||
        opts.mode !== 'coop' || opts.modeId !== 'mode_multi_abyss' || opts.difficulty !== 'ABYSS' ||
        !['solo','coop','practice'].includes(party) || opts.seats.length !== (party === 'coop' ? 2 : 1) ||
        opts.seats.some((s,i)=>s.seat !== i || s.isBot !== (cpu && i===seat))) {
      throw Error('Invalid Regulation alliance or seats');
    }
    super(cpu ? {...opts, botStrategySeats:{[seat]:'external'}, externalAI:{
      mode:'direct', seats:[seat], timeoutMs:MAX_SECONDS * 1000, maxIntents:256,
      // Only a validated placeholder: bindSeat replaces the HTTP transport.
      transport:'http', url:'http://127.0.0.1:0/sp-ai',
    }} : opts);
    // All-bot practice is a real one-seat alliance. Remove only the multiplayer
    // decision timers, not the battle clock, difficulty or player scaling.
    this.practice = practice;
    if (this.loneHuman === practice || !this.soloUntimed || this.isSolo) throw Error('Unexpected game mode');
    const bridge = this.bridge = new BroadcastChannel(channel);
    const send = msg => bridge.postMessage(msg);
    // The solo seat has no model adapter, but uses the same local journal.
    attachJournal(this,party,send);
    if (!cpu) return;
    const pending = new Map();
    bridge.onmessage = ({data:msg}) => {
      if (msg.type !== 'reply') return;
      const reply = pending.get(msg.key);
      const error = reply ? reply(msg) : 'expired';
      if (error) send({type:'rejected', key:msg.key, error});
    };
    bindSeat(this.externalAI, () => Atomics.load(budget,0), send, pending, seat);
    send({type:'match',live:true});
  }
  get soloUntimed() { return this.practice === true || super.soloUntimed; }
  publicView() {
    const view = super.publicView();
    if (this.practice) {
      const ps = this.order[0];
      view.lineup = [...ps.board.values()].filter(p=>p.kind==='chess').map(p=>({
        id:p.id,name:this.gd.chess(p.id)?.name || p.id,golden:this.gd.isGolden(p.id),
      }));
    }
    return view;
  }
  dispose() {
    if (this.disposed) return;
    super.dispose();
    this.bridge?.postMessage({type:'match',live:false});
    this.bridge?.close();
  }
}
