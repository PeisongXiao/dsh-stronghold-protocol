// Original, local sound bank for the bundled game, which ships without media.
// No files, voice impersonation or separate playback clock. The normal audio
// manager owns the buffers, mixer, one-shot limits, fades and loop lifetimes.
export const SYNTH_PREFIX = 'sp-synth:';
const RATE = 16000; // mono; all pitched components are below 4 kHz

// [start, seconds, Hz, peak gain, end Hz, attack seconds, filtered noise mix]
function bells(hz, step = 0.075, length = 0.24, gain = 0.13) {
  return hz.flatMap((f, i) => [
    [i * step, length, f, gain],
    [i * step, length * 0.45, f * 2.01, gain * 0.21],
  ]);
}

const ui = {
  click: [[0, 0.05, 870, 0.14, 510, 0.002, 0.13]],
  tab: bells([523, 784], 0.034, 0.1),
  confirm: bells([440, 659]),
  back: bells([494, 370], 0.048, 0.14),
  error: [[0, 0.17, 245, 0.15, 140], [0.08, 0.12, 184, 0.09, 130]],
  buy: bells([880, 1319], 0.056, 0.22, 0.11),
  sell: bells([988, 659, 494], 0.045, 0.16, 0.11),
  refresh: [[0, 0.18, 320, 0.1, 970, 0.035, 0.52], ...bells([659, 880], 0.085, 0.16, 0.08)],
  freeze: bells([988, 1319, 1480], 0.055, 0.34, 0.085),
  levelup: bells([330, 494, 659, 988], 0.09, 0.35),
  drop: [[0, 0.1, 330, 0.17, 129, 0.003, 0.18]],
  equip: bells([392, 587, 784], 0.035, 0.16),
  artPlace: bells([523, 659, 988]),
  pick: bells([659, 988], 0.055, 0.18),
  merge: bells([370, 554, 740, 880], 0.065, 0.3),
  ready: bells([392, 587, 784]),
  timer: [[0, 0.068, 740, 0.1, 665]],
  emote: bells([587, 740, 659], 0.055, 0.14, 0.09),
  broadcast: bells([494, 659], 0.11, 0.27),
  yourTurn: bells([659, 784, 988], 0.13),
  bondUp: bells([440, 554, 659, 880], 0.055, 0.3, 0.09),
  roundStart: bells([294, 440, 659], 0.115, 0.42),
  rest: bells([659, 494, 440], 0.14, 0.46, 0.1),
  battleStart: [[0, 0.38, 195, 0.18, 55, 0.006, 0.13], ...bells([220, 330, 440], 0.095, 0.34)],
  defenceUnite: bells([220, 330, 294, 440], 0.1, 0.33),
  bossRoundSingle: bells([247, 220, 165, 110], 0.15, 0.47, 0.16),
  bossRoundTeam: bells([294, 247, 185, 123], 0.15, 0.47, 0.16),
  bossRoundSecret: bells([330, 311, 220, 156], 0.15, 0.47, 0.16),
  draft: bells([494, 659, 740, 988]),
  battleOverNormal: bells([330, 494, 659], 0.13, 0.42),
  battleOverNoReduce: bells([392, 494, 587, 784], 0.1, 0.39),
  battleOverReduce: bells([392, 330, 247], 0.14, 0.46),
  settlementSucceed: bells([294, 440, 587, 740, 880], 0.145, 0.59),
  settlementFail: bells([440, 392, 330, 247, 220], 0.18, 0.64),
  settlementBossSign: bells([880, 1175], 0.075, 0.45, 0.095),
  settlementTeam: bells([330, 392, 494, 659], 0.135, 0.47),
};

const battle = {
  deploy: [[0, 0.16, 240, 0.15, 84, 0.004, 0.24], [0.04, 0.12, 494, 0.08, 395]],
  tokenDeploy: [[0, 0.12, 480, 0.11, 235, 0.003, 0.21]],
  enemyHit: [[0, 0.09, 295, 0.115, 113, 0.003, 0.49]],
  hit: [[0, 0.078, 470, 0.11, 172, 0.002, 0.43]],
  skill: [[0, 0.27, 250, 0.115, 985, 0.032, 0.22], [0.09, 0.24, 740, 0.068, 880]],
  heal: bells([659, 880], 0.07, 0.26, 0.085),
  killCoin: bells([988, 1319], 0.038, 0.14, 0.075),
  leak: [[0, 0.32, 440, 0.14, 330], [0.32, 0.42, 440, 0.14, 294]],
  charDie: bells([294, 220, 147], 0.093, 0.28),
  tokenDie: [[0, 0.12, 370, 0.09, 145, 0.004, 0.23]],
  enemyDie: [[0, 0.155, 220, 0.12, 72, 0.003, 0.42]],
  enemyDieHeavy: [[0, 0.48, 163, 0.17, 50, 0.01, 0.31], [0.15, 0.33, 95, 0.12, 63]],
};

// Eight bars of slow swells. The shop adds plucked upper tones, combat a
// shorter, lower pulse. Notes wrap into the beginning, including their tails.
const score = [
  [38, 57, 64], [41, 57, 60], [36, 55, 64], [43, 55, 62],
  [38, 53, 60], [45, 57, 64], [36, 55, 62], [43, 52, 57],
];
const bars = { lobby: 4, prep: 3.5, combat: 2.8, unite: 2.6, boss: 2.4 };
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
const bank = obj => Object.fromEntries(Object.keys(obj).map(k => [k, SYNTH_PREFIX + k]));
export const SYNTH_MANIFEST = { audio: {
  sfx: { ui: bank(ui), battle: bank(battle) },
  bgm: Object.fromEntries(Object.keys(bars).map(k => [k, { loop: SYNTH_PREFIX + k }])),
} };

// Leave normal levels untouched. Round off coincident SFX peaks before the
// volume control, with room for music; never process a player's own track.
export function synthBus(ctx, output) {
  if (!ctx.createWaveShaper) return output;
  const node = ctx.createWaveShaper();
  node.curve = Float32Array.from({ length: 1025 }, (_, i) => {
    const x = i / 512 - 1;
    return Math.abs(x) <= 0.5 ? x : Math.sign(x) * (0.5 + 0.2 * Math.tanh((Math.abs(x) - 0.5) * 5));
  });
  node.connect(output);
  return node;
}

function paint(out, [start, duration, from, gain, to = from, attack = 0.005, mix = 0]) {
  const count = Math.round(RATE * duration), rise = Math.round(RATE * attack);
  let cursor = Math.round(RATE * start), phase = 0, seed = 37, noise = 0;
  for (let i = 0; i < count; i++) {
    if (cursor === out.length) cursor = 0;
    const env = i < rise ? i / rise : (count - 1 - i) / (count - 1 - rise);
    if (mix) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      noise += 0.45 * (seed / 2147483648 - 1 - noise);
    }
    out[cursor++] += gain * env * env * ((1 - mix) * Math.sin(phase) + mix * noise);
    phase += (2 * Math.PI / RATE) * (from + (to - from) * i / count);
  }
}

export async function renderSynth(ctx, url) {
  const name = url.slice(SYNTH_PREFIX.length);
  const notes = ui[name] ?? battle[name];
  if (Array.isArray(notes)) {
    const end = Math.max(...notes.map(([start, duration]) => start + duration));
    const buf = ctx.createBuffer(1, Math.ceil(end * RATE) + 1, RATE);
    const out = buf.getChannelData(0);
    for (const note of notes) paint(out, note);
    return buf;
  }
  if (!Object.hasOwn(bars, name)) return null;
  const bar = bars[name], combat = bar < 3;
  const buf = ctx.createBuffer(1, Math.round(bar * score.length * RATE), RATE);
  const out = buf.getChannelData(0);
  for (const [i, chord] of score.entries()) {
    // Yield between bars on the first render; subsequent plays reuse the cache.
    await new Promise(resolve => setTimeout(resolve, 0));
    const t = bar * i;
    for (const [j, midi] of chord.entries()) {
      const f = hz(midi - (name === 'boss' ? 5 : 0));
      paint(out, [t + j * 0.11, bar * 1.6, f, j ? 0.056 : 0.092, f, bar * 0.52]);
      if (combat || name === 'prep' || (i + j) % 3 === 0) {
        paint(out, [t + bar * [0, 0.375, 0.75][j], bar * 0.53, f * 2, combat ? 0.058 : 0.042, f * 2, 0.018]);
      }
    }
    if (combat) for (const beat of [0, 0.5]) paint(out, [t + bar * beat, 0.32, 121, 0.103, 54, 0.007, 0.08]);
  }
  return buf;
}
