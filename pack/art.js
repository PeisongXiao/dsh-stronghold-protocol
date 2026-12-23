// Station marks. All geometry below is drawn here; nothing is read from an asset URL.
// IDs select components, never SVG attributes. The only URL references inside a
// drawing are paint servers in that drawing. Images can be cached by content.
import { createHash } from 'node:crypto';

const digest = text => createHash('sha256').update(text).digest('hex').slice(0, 20);
function seed(text) {
  let n = 2166136261;
  for (let i = 0; i < text.length; i++) n = Math.imul(n ^ text.charCodeAt(i), 16777619);
  // Diffuse sequential suffixes too (skill numbers, enemy variants).
  n = Math.imul(n ^ n >>> 16, 0x7feb352d);
  n = Math.imul(n ^ n >>> 15, 0x846ca68b);
  return (n ^ n >>> 16) >>> 0;
}

// Compact profession index from the bundled chess + backup metadata (both seasons).
// Only numeric IDs & branch keys, not the multi-MB simulation tables. Historical
// entries not in either roster get an unclassified instrument, not a guessed role.
const roles = {
  medic: '003 1016 1020 1037 1052 108 128 147 171 179 181 4041 4042 4056 4114 4139 4163 4179 4196 4222 4224 494 605 613 incantationmedic physician wandermedic chainhealer ringhealer healer watchman',
  warrior: '010 017 1014 1019 1026 1032 1043 1050 1051 127 140 143 172 185 188 193 194 2024 263 264 274 293 294 308 333 337 347 350 4009 4010 4011 4037 4058 4064 4066 4082 4088 4098 4116 4121 4145 4166 4231 4245 4247 485 491 601 609 617 centurion musha reaper lord instructor fearless crusher artsfghter fighter librator hammer sword primguard',
  support: '1012 1031 1042 1047 174 183 195 2023 206 245 248 254 258 291 358 4072 4079 4122 4134 4162 4195 4202 4212 4244 484 492 606 614 616 slower ritualist underminer craftsman bard summoner blessing supportiveranger',
  sniper: '1013 1021 1027 1035 103 113 126 129 145 197 2012 218 219 279 300 332 340 346 367 391 4055 4100 4117 4138 4177 4193 4203 4211 430 440 498 603 611 4078 fastshot closerange loopshooter reaperrange hunter longrange bombarder aoesniper siegesniper',
  special: '1015 1023 1028 1033 1039 1041 1502 173 2027 225 237 250 322 355 400 4016 4036 4048 4132 4151 4165 4191 4232 4246 437 474 607 615 alchemist hookmaster dollkeeper executor skywalker merchant pusher stalker geek traper',
  pioneer: '102 1036 1045 112 222 249 290 362 4026 4087 4147 420 4228 427 479 488 496 600 608 charger pioneer tactician agent counsellor bearer',
  tank: '1034 1044 107 136 150 196 199 2014 2025 2026 202 311 325 381 4039 4047 4065 4137 4148 416 4194 4207 422 4230 4235 423 431 602 610 618 4169 protector shotprotector guardian unyield fortress primprotector duelist artsprotector',
  caster: '1038 1040 1046 134 135 180 2013 2015 213 253 306 328 341 344 373 377 388 4013 4027 4031 4040 4046 4051 4054 4080 4133 4146 4198 4204 4226 4229 426 446 450 469 472 499 604 612 4152 chain splashcaster mystic funnel blastcaster phalanx corecaster primcaster soulcaster',
};
const roleOf = new Map(Object.entries(roles).flatMap(([role, ids]) => ids.split(' ').map(id => [id, role])));
const moduleRole = new Map(Object.entries({
  caster: 'cha spc msc fun bla plx pri ccr', medic: 'inc phy wdm xah rin wah',
  pioneer: 'chg sol tac age csr', sniper: 'mar arc lps rpr hun dea bom art',
  special: 'alc hok pum exe mer pus amb gee', support: 'dec rit umd cra bar bls',
  tank: 'pro spt gua uny for prp ast hes so', warrior: 'cen sbl rea lor ins dre cru aft fgt lib ham swo',
}).flatMap(([role, codes]) => codes.split(' ').map(code => [code, role])));
const bosses = new Set('1001 1050 1500 1501 1502 1504 1509 1511 1512 1513 1516 1517 1521 1525 1535 1539 2003 2004 2005 2008 2016 2048 2050 2052 2123 2124 9013 9017 9021 9029 9032 9033 9035 9037'.split(' '));
const airborne = new Set('10028 10029 10030 10040 1005 10083 10084 10085 10146 10147 1017 1040 1041 1042 1112 1269 1321 1355 1407 1430 1435 9009 9012 9014 9015 9016 9027'.split(' '));

const ink = '#091321', steel = '#34465c', white = '#f4fbff';
const coat = 'url(#coat)', edge = 'url(#edge)';
const path = (d, fill = white, opacity = 1) => `<path fill="${fill}"${opacity === 1 ? '' : ` opacity="${opacity}"`} d="${d}"/>`;
const line = (d, color = white, width = 2, opacity = 1) => `<path fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" opacity="${opacity}" d="${d}"/>`;
const dot = (x, y, r, fill, opacity = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${opacity}"/>`;
const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
const pair = art => art + group('translate(100 0) scale(-1 1)', art);
const paint = (id, a, b) => `<linearGradient id="${id}" x2="0.35" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const image = (art, size = 128, box = '0 0 100 100', height = size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${height}" viewBox="${box}">${art}</svg>`;

// Distinct high-contrast negatives stay visible after CSS tinting at 12–18 px.
const signs = {
  pioneer: 'M9 44 50 5 91 44V64L50 26 9 64ZM23 72 50 47 77 72V92L50 68 23 92Z',
  warrior: 'M10 15 28 19 82 73 72 83 17 29ZM64 87 88 63 95 70 71 94ZM9 70 32 47 42 57 19 80ZM60 40 84 16 94 8 89 28 70 49Z',
  tank: 'M8 11H92V48L82 71 50 94 18 71 8 48ZM23 26V46L31 62 50 76 69 62 77 46V26ZM44 31H56V62L50 67 44 62Z',
  sniper: 'M44 3H56V14A37 37 0 0 1 86 44H97V56H86A37 37 0 0 1 56 86V97H44V86A37 37 0 0 1 14 56H3V44H14A37 37 0 0 1 44 14ZM50 26A24 24 0 1 0 50 74 24 24 0 1 0 50 26ZM50 38 62 50 50 62 38 50Z',
  caster: 'M50 2 63 35 89 21 70 49 94 66 61 63 50 98 39 63 6 66 30 49 11 21 37 35ZM50 32 39 50 50 68 61 50Z',
  medic: 'M36 9H64V36H91V64H64V91H36V64H9V36H36Z',
  support: 'M50 4 96 32 50 60 4 32ZM50 21 32 32 50 43 68 32ZM5 59 17 51 50 72 83 51 95 59 50 89Z',
  special: 'M55 4 91 26 61 34 55 54ZM96 55 74 91 66 61 46 55ZM45 96 9 74 39 66 45 46ZM4 45 26 9 34 39 54 45Z',
  token: 'M9 26 50 4 91 26V74L50 96 9 74ZM23 34V66L50 81 77 66V34L50 19ZM34 42 50 33 66 42V58L50 67 34 58Z',
};
function mark(role, color = white) {
  const d = Object.hasOwn(signs, role) ? signs[role] : signs.token;
  return `<path fill-rule="evenodd" fill="${color}" d="${d}"/>`;
}

// Lens, enamel and deep edge. The colour is also shared with the unit's skills.
const pigments = [
  ['#72ffd2', '#2fbea2', '#116069'], ['#ffb076', '#ee7344', '#92384a'],
  ['#70e2ff', '#279bc7', '#244885'], ['#ffe58a', '#db9d3c', '#93472e'],
  ['#d6abff', '#a67aea', '#573993'], ['#dcfa82', '#96bd4d', '#42704c'],
  ['#ffa6d8', '#dc639b', '#8a385f'], ['#b0caff', '#708df4', '#414186'],
  ['#96f8ff', '#3ac8d4', '#286086'], ['#ff9984', '#e55049', '#812f46'],
];
const schemes = { medic: [0, 8, 5], warrior: [1, 9, 7], sniper: [2, 5, 3], tank: [3, 2, 1],
  caster: [4, 7, 6], support: [8, 4, 0], pioneer: [5, 3, 0], special: [6, 9, 4], token: [7, 8, 3] };
function identity(id) {
  const n = seed(id), role = roleOf.get(id.split('_')[1]) || 'token';
  const [light, color, shade] = pigments[schemes[role][n % 3]];
  return { n, role, light, color, shade };
}

// The head is shared by the two crops. Place the optics on (50,50): the
// battlefield takes only the central diamond, cutting the corners off an avatar.
// Each shell is a full silhouette, a brow plate and the bevel catching light.
const shells = [
  ['M14 36 26 17 57 11 78 21 87 45 79 65 60 81 38 81 18 63Z', 'M17 37 28 20 57 14 76 24 83 42 56 36 30 41Z', 'M17 37 28 20 57 14 43 24 33 35Z'],
  ['M13 53V29L25 14H75L87 29V53L72 74 50 84 28 74Z', 'M16 42V30L27 17H73L84 30V42L70 37H30Z', 'M16 32 27 17H58L47 25H29L22 37Z'],
  ['M17 51Q13 13 50 10Q87 13 83 51L77 66 57 82H43L23 66Z', 'M20 45Q17 15 50 13Q81 15 80 45Q55 27 20 45Z', 'M22 37Q24 16 54 15Q39 20 32 34Z'],
  ['M15 47 24 25 50 6 76 25 85 47 76 67 50 85 24 67Z', 'M19 43 27 26 50 10 73 26 81 43 64 35 50 40 36 35Z', 'M19 43 27 26 50 10 42 27Z'],
  ['M9 31 36 19 63 11 83 23 91 42 78 53 72 74 44 82 27 67 20 48Z', 'M13 32 37 22 63 14 81 25 87 40 65 33 25 43Z', 'M13 32 37 22 63 14 43 29 21 38Z'],
  ['M19 20 40 11 74 18 81 33 89 38 81 70 62 81H38L19 70 11 38 19 33Z', 'M15 39 22 34 22 22 41 14 72 21 79 35 85 39 75 42 56 36H29Z', 'M22 34V22L41 14 60 19 36 23Z'],
  ['M10 41 22 35 28 21 46 14 77 14 75 28 88 41 79 66 57 80 33 76 19 63Z', 'M14 41 25 36 31 23 48 17H73L69 29 84 41 64 35 31 40Z', 'M25 36 31 23 48 17H73L57 23H43Z'],
  ['M12 37 23 22 39 17 50 9 61 17 77 22 88 37 83 60 64 80H36L17 60Z', 'M16 38 25 24 40 20 50 12 60 20 75 24 84 38 65 36 50 41 35 36Z', 'M16 38 25 24 40 20 50 12 43 25Z'],
];

function helmet({ n, light, color, shade }, trim) {
  const [shell, brow, bevel] = shells[n >>> 3 & 7];
  const blade = [
    'M39 29 45 4 57 1 60 20 50 34Z', 'M16 40 14 5 28 26 26 42Z',
    'M16 45 3 25 32 38Z', 'M63 23 83 2 79 29 71 35Z',
    'M37 30 31 7 44 11 53 26 54 34Z', 'M22 52 4 38 4 29 30 40Z',
    'M47 31 53 6 73 6 61 18 55 31Z', 'M34 23 50 4 66 23 59 23 50 14 41 23Z',
  ][n >>> 6 & 7];
  const fin = path(blade, edge) + line(blade, ink, 1.7);
  const crest = (n & 64) && !(n & 256) ? pair(fin) : fin;
  const optics = [
    path('M23 44 49 48 77 42 71 52 52 56 32 54Z', light) + path('M29 46 49 48 67 45 48 51Z'),
    pair(path('M23 43 47 48 43 56 30 53Z', light) + path('M27 45 45 49 40 51Z')),
    dot(50, 49, 13, shade) + dot(50, 49, 10, light) + dot(50, 49, 5, ink) + dot(46, 45, 3, white),
    path('M27 43H73L69 50H55L50 64 45 50H31Z', light) + path('M33 44H66L60 46H35Z'),
    dot(38, 49, 10, color) + dot(38, 49, 6, white) + path('M53 43 75 41 71 48 53 51ZM53 54 68 51 65 55 53 58Z', light),
    path('M22 44 29 42 48 51 71 41 78 43 49 60Z', light) + path('M45 42 50 37 55 42 50 47Z', trim),
    pair(dot(31, 49, 5, light)) + path('M39 49 50 38 61 49 50 60Z', color) + dot(50, 49, 5, white),
    path('M24 47 44 41 38 52 21 54ZM48 40 57 39 48 57 39 58ZM60 43 78 43 75 50 54 56Z', light),
  ][n >>> 9 & 7];
  const vents = [
    path('M34 69 42 59H58L66 69 57 80H43Z', coat) + line('M42 65H58M44 70H56M46 75H54', ink, 3),
    pair(path('M23 54 45 64 49 81 33 75Z', coat) + path('M30 60 40 65 42 70 34 66Z', shade)),
    path('M28 59 50 65 72 59 64 74 50 82 36 74Z', coat) + path('M50 65 72 59 64 74 50 82Z', ink, .44),
    pair(dot(32, 65, 9, coat) + dot(32, 65, 5, ink) + dot(32, 65, 2.5, trim)) + path('M43 65H57L53 77H47Z', edge),
  ][n >>> 12 & 3];
  const ears = [
    dot(17, 48, 10, ink) + dot(17, 48, 7, coat) + dot(17, 48, 4, shade),
    path('M8 40 19 35 24 60 19 69 10 57Z', ink) + path('M10 42 17 39 20 59 14 55Z', edge),
    path('M9 53 22 44 23 61 29 69 13 64Z', coat) + path('M11 55 19 50 18 58Z', shade),
    path('M13 23H17V49H13Z', ink) + dot(15, 23, 3, trim) + path('M11 41H20L23 60H11Z', edge),
  ][n >>> 14 & 3];
  const stripes = ['M42 20 56 17 50 31H42Z', 'M32 25 38 23 34 33H28ZM41 22 46 21 42 31H37Z',
    'M50 16 58 24 50 32 42 24Z', 'M60 22 72 26 76 33 60 30Z'][n >>> 16 & 3];
  const head = line(shell, ink, 5) + path(shell, coat) + path('M18 40 49 29 81 38 77 57 58 75H42L24 59Z', ink)
    + path('M22 40 60 33 35 55 25 53Z', steel, .52) + pair(ears)
    + path(brow, coat) + path(bevel, white, .61) + line(brow, ink, 1.6) + path(stripes, shade)
    + crest + optics + vents;
  return n & 4 ? group('translate(100 0) scale(-1 1)', head) : head;
}

function armour({ n, role, shade }, trim) {
  const pauldron = [
    'M-20 95 -9 71 20 67 36 99 24 126 -16 132Z', 'M-15 92 6 63 27 82 26 114 -14 129Z',
    'M-20 120V86Q2 55 32 79L24 123Z', 'M-15 100 -12 63 14 69 30 99 14 128 -12 127Z',
  ][n >>> 19 & 3];
  const rig = [
    'M-14 75 1 26 12 21 6 78Z', 'M-8 79 -3 49 7 42 7 24 12 24 13 68Z',
    'M-13 84 2 56 16 53 26 85Z', 'M-15 70 4 32 21 61 13 81Z',
  ][n >>> 21 & 3];
  const arm = line(pauldron, ink, 5) + path(pauldron, coat) + path('M-13 97 20 87 24 95 -13 109Z', shade)
    + path('M-10 111 22 99 18 104 -10 117Z', trim) + path('M-8 135 14 125 20 154 -13 177Z', steel)
    + line('M-6 142 13 135M-5 149 14 142', ink, 4);
  const chest = ['M3 110 39 126 44 155 13 142Z', 'M1 115 25 116 44 144 34 160 16 146Z',
    'M8 108 20 123 41 126 42 161 13 136Z', 'M11 116 42 124 35 149 21 162Z'][n >>> 23 & 3];
  return pair(line(rig, ink, 4) + path(rig, edge))
    + path('M-14 232V99L28 65H72L114 99V232Z', ink) + pair(arm)
    + pair(path('M-3 153 45 168 49 209 11 215Z', steel) + line('M5 165 37 178M7 177 39 189M10 189 39 200', ink, 6)
      + path(chest, coat) + path('M13 124 43 140 41 149 20 136Z', ink, .4)
      + path('M11 83 17 62 47 86 50 115 20 103Z', edge) + path('M17 62 48 84 49 96 22 77Z', trim)
      + line('M17 88 32 104 47 111', ink, 3))
    + path('M30 118 50 106 70 118V140L50 154 30 140Z', ink) + line('M32 121 50 110 68 121', trim, 3)
    + group('translate(37 117) scale(.26)', mark(role)) + path('M44 157H56L53 177H47Z', trim)
    + path('M-12 210 12 201 36 215H64L89 201 112 210V232H-12Z', steel);
}

function portraits(id) {
  const identityData = identity(id);
  const { n, light, color, shade } = identityData;
  const [top, bottom] = [[white, '#7c93a5'], ['#8099b3', '#354663'], [light, shade], ['#e4ebee', color]][n >>> 25 & 3];
  const defs = `<defs>${paint('coat', top, bottom)}${paint('edge', light, shade)}${paint('sky', shade, ink)}</defs>`;
  const plate = path('M0 0H100V100H0Z', 'url(#sky)') + path('M-5 55 54 0H95L-5 91Z', light, .14);
  const reticle = dot(50, 49, 48, shade, .38) + line('M5 44A45 45 0 0 1 92 33M95 49A45 45 0 0 1 81 82', light, 1.3, .58);
  const result = {};
  for (const elite of [false, true]) {
    const trim = elite ? '#ffdf82' : light;
    const laurels = elite ? pair(path('M2 48 6 15 18 1 13 28 28 12 25 42Z', trim) + path('M9 44 16 28 20 26 15 43Z', shade)) : '';
    const head = helmet(identityData, trim);
    const background = reticle + laurels;
    const collar = path('M-4 102 2 81 24 65H76L98 81 104 102Z', ink)
      + pair(path('M-8 105 4 80 16 72 42 97 39 106Z', coat) + path('M-3 95 4 83 26 99Z', shade)
        + path('M16 69 46 85 48 97 21 83Z', trim));
    result[elite ? 'avatarE2' : 'avatar'] = image(defs + plate + background + collar + head, 160);
    // Narrow cards fade from 46% down. Leave the upper corners transparent so
    // that the tier colour and price behind the subject remain legible.
    const banner = path('M5 116 6 35 48 -7 103 48 96 190 54 228Z', 'url(#sky)', .56)
      + line('M-6 68V42L37 -1M63 -1 106 42V68', trim, 1.5, .65);
    result[elite ? 'portraitE2' : 'portrait'] = image(defs + banner + background + armour(identityData, trim) + head, 180, '-10 -12 120 240', 360);
  }
  return result;
}

// Hostiles have hollow centres, broken bilateral shells and inward-pointing
// hooks. Airborne contacts get long vanes; commanders get a separate gold crown.
function contact(id) {
  if (id === 'enemy_9036_acweb') {
    const web = 'M50 5V95M5 50H95M17 17 83 83M17 83 83 17M50 13 76 24 87 50 76 76 50 87 24 76 13 50 24 24ZM50 26 67 33 74 50 67 67 50 74 33 67 26 50 33 33Z';
    return image(path('M0 0H100V100H0Z', '#3e142a') + line(web, '#fe8f79', 4) + path('M50 14Q84 52 50 86 16 52 50 14Z', '#ffe2af') + dot(50, 50, 9, '#a6354c'), 160);
  }
  const n = seed(id), code = id.split('_')[1];
  const boss = bosses.has(code), fly = airborne.has(code);
  const [hot, mid, dark] = boss ? ['#ffe391', '#ff8746', '#912147'] : [
    ['#ffcf99', '#f46739', '#9f2136'], ['#ffd0cc', '#ff576f', '#852550'],
    ['#ffea96', '#ff963f', '#8d2c25'], ['#ffc5fa', '#ed5388', '#672456'],
  ][n & 3];
  const claw = fly ? 'M5 49 1 12 36 35 20 37 33 51 22 61Z' : [
    'M32 18 8 7 15 40 38 47 22 28Z', 'M9 6 41 26 32 44 11 35 22 31Z',
    'M3 35 22 17 38 24 24 27 10 47Z', 'M2 72 9 30 36 42 11 44 18 56Z',
    'M11 13 25 20 21 37 34 52 4 43 14 29Z', 'M2 29 32 34 47 54 21 53Z',
    'M4 54 21 12 35 8 18 45 27 60Z', 'M5 46 29 18 22 37 38 45 15 57Z',
  ][n >>> 2 & 7];
  const fang = [
    'M2 56 37 60 30 93 24 68Z', 'M12 47 35 65 18 86 18 65Z',
    'M6 49 44 68 40 94 32 73 10 67Z', 'M7 92 22 57 42 60 29 66Z',
    'M12 54 30 72 31 89 14 74Z', 'M7 51 28 59 18 64 31 86 13 75Z',
    'M10 81 20 51 41 65 30 71 24 62Z', 'M6 57 33 53 29 67 11 76 18 63Z',
  ][n >>> 5 & 7];
  const husk = [
    'M50 11 80 45 63 76 50 94 37 76 20 45Z', 'M50 23 81 32 76 60 50 84 24 60 19 32Z',
    'M50 18 70 29 88 50 64 69 50 81 36 69 12 50 30 29Z', 'M50 15 70 21 77 56 68 73 50 83 32 73 23 56 30 21Z',
  ][n >>> 8 & 3];
  const sight = [
    path('M28 43 50 49 72 43 62 59 38 59Z', hot) + path('M45 49 55 49 50 60Z', ink),
    dot(50, 49, 14, hot) + path('M50 32 56 48 50 66 44 48Z', ink),
    pair(path('M27 47 46 41 43 56Z', hot)) + dot(50, 59, 4, hot),
    path('M50 31 65 50 50 66 35 50Z', hot) + path('M50 42 58 50 50 57 42 50Z', ink),
    pair(dot(37, 47, 5, hot)) + dot(50, 50, 7, hot) + path('M42 59H58L50 66Z', mid),
    path('M31 47 50 41 69 47 50 58Z', mid) + path('M50 34 56 50 50 67 44 50Z', hot),
    pair(path('M28 44 36 37 49 56 41 57Z', hot)) + path('M45 36H55L50 45Z', hot),
    dot(50, 53, 8, hot) + line('M30 52 50 37 70 52', hot, 4),
  ][n >>> 10 & 7];
  const spines = [
    'M42 34 46 5 59 20 50 16Z', 'M39 28 50 8 61 28 50 21Z',
    'M34 26 41 6 50 28 59 6 66 26 50 37Z', 'M35 31 22 9 50 23 78 9 65 31 50 20Z',
  ][n >>> 13 & 3];
  const crown = boss ? path('M21 11 42 23 50 1 58 23 79 11 70 33 50 26 30 33Z', hot)
    + line('M15 30 50 9 85 30', hot, 2.5) + pair(dot(15, 30, 4, white)) : path(spines, edge);
  const cracks = ['M5 45 24 49 15 41Z', 'M8 52 30 44 14 45Z', 'M8 66 27 60 18 71Z', 'M4 50 20 56 9 62Z'][n >>> 15 & 3];
  return image(`<defs>${paint('edge', hot, mid)}${paint('coat', mid, dark)}${paint('sky', dark, '#180d1d')}</defs>`
    + path('M0 0H100V100H0Z', 'url(#sky)') + path('M0 40 50 0 100 40 100 64 50 24 0 64Z', hot, .13)
    + pair(path(claw, edge) + path(fang, coat) + path(cracks, hot))
    + line(husk, '#290e1a', 4) + path(husk, coat) + pair(path('M21 39 43 29 29 51 40 69 24 57Z', hot, .75))
    + path('M25 46 50 27 75 46 68 63 50 74 32 63Z', '#200f20') + crown + sight
    + pair(path('M29 59 46 70 43 80Z', edge)), 160);
}

// Summons read as flying instruments rather than miniature helmets. Keep their
// owner's enamel where the manifest supplies an owner.
function drone(id, owner) {
  const n = seed(id), { light, color, shade } = identity(owner || id);
  const pod = [
    'M4 44 25 12 36 24 24 44 32 60 13 70Z', 'M7 22 29 35 34 54 16 78 5 60 14 42Z',
    'M2 48 14 30 41 46 18 68Z', 'M6 32 25 25 24 63 7 80Z',
  ][n & 3];
  const body = ['M50 8 79 51 50 91 21 51Z', 'M50 16 81 32 81 68 50 84 19 68 19 32Z',
    'M16 31H84L70 69 50 88 30 69Z', 'M50 6 64 29 81 41 62 83H38L19 41 36 29Z'][n >>> 2 & 3];
  const optics = id.endsWith('_icetgt') ? line('M50 4V96M10 28 90 72M10 72 90 28', white, 13) : [mark('medic', light), mark('pioneer', light), mark('token', light), mark('support', light),
    dot(50, 50, 38, light) + dot(61, 46, 22, ink), path('M47 6H78L56 41H81L32 94 44 57H19Z', light),
    mark('sniper', light), mark('special', light)][n >>> 4 & 7];
  return image(`<defs>${paint('coat', white, color)}${paint('edge', light, shade)}</defs>`
    + path('M0 0H100V100H0Z', ink) + dot(50, 50, 44, shade, .52)
    + pair(path(pod, coat) + dot(16, 49, 6, ink) + dot(16, 49, 3, light))
    + line(body, ink, 5) + path(body, edge) + line(body, light, 2)
    + dot(50, 50, 22, ink) + group('translate(30 30) scale(.4)', optics), 160);
}

// Gear is physical kit with a machined edge. The silhouette follows the item
// family, including upgrades, even if an alternate season reorders the shop.
const gear = [
  ['041 042 043 044 045 140 155', 'M41 37H59V90H41ZM10 18 24 11H69L89 19V42L74 49 62 42H25L10 36Z', 'M24 11H36V42H24ZM64 14H73V46H64ZM40 65H60V78H40Z'],
  ['040 046 111 117 133 144 152 154', 'M49 3 67 24 56 64 72 59V71H57V92H42V71H26V59L41 64 34 29Z', 'M49 4 67 24 56 61 49 65ZM31 64H67V70H31Z'],
  ['047 060 061 068 145 146 147 148', 'M8 22 50 6 92 22 84 65 50 95 16 65Z', 'M50 7 90 23 82 64 50 92ZM20 28 43 19V32L23 41Z'],
  ['049 118 138', 'M11 50Q11 10 50 10T89 50V79L69 88 61 68H39L31 88 11 79Z', 'M14 45 50 52 86 45 76 62 50 66 24 62ZM45 9H55V38H45Z'],
  ['050 058 059 125 126 131 143 158', 'M34 8H66V31L79 43V84L72 91H28L21 84V43L34 31Z', 'M24 58 77 43V81L69 87H31L24 80ZM34 20H66V29H34Z'],
  ['070 074 110 115 120 124 128 129 130 141 142', 'M18 10H70L83 24V90H18Z', 'M59 10 82 32H59ZM29 36H52V46H29ZM29 55H72V63H29ZM29 71H62V79H29Z'],
  ['053 056 057 076 150 151', 'M6 23H94V45H67L58 54H47V78L33 91 23 77 30 48H8Z', 'M18 30H75V40H18ZM37 51H49V68H37ZM82 22H93V46H82Z'],
  ['052 054 067 075 109 114 132 149', 'M14 26H63L74 9H81L77 26H86V88H14Z', 'M23 35H77V56H23ZM23 63H42V80H23ZM52 64H77V70H52ZM52 75H77V81H52Z'],
  ['051 064 113 116 123 134 136 139 157', 'M12 27 50 10 88 27V76L50 93 12 76Z', 'M13 28 50 42 87 28V43L57 56V89L44 89V56L13 43Z'],
  ['055 108 119 121 127', 'M34 7 50 24 66 7 92 22 87 47 74 41 83 88 50 80 17 88 26 41 13 47 8 22Z', 'M34 8 50 24 66 8 59 42H41ZM43 49H57V82H43Z'],
  ['062 065 069 072 073 078 079 102 153', 'M7 46 21 22 42 29 52 8 83 18 94 46 50 93Z', 'M9 46 33 50 50 93ZM50 93 65 51 92 46ZM40 33 52 8 63 40 50 50Z'],
  ['048 063 066 071 077 103 122 137 156', 'M50 6 81 19 95 50 81 81 50 94 19 81 5 50 19 19Z', 'M50 19 72 28 81 50 72 72 50 81 28 72 19 50 28 28Z'],
];
const gearIndex = new Map(gear.flatMap(([ids], i) => ids.split(' ').map(id => [id, i])));
function equipment(id) {
  const n = seed(id), slot = id.split('_')[1]?.slice(-3);
  const index = gearIndex.get(slot) ?? n % gear.length;
  const [, shape, detail] = gear[index];
  const serial = Number.isInteger(Number(slot)) ? Number(slot) : n;
  const [light, color, shade] = pigments[serial % pigments.length];
  const rotate = [0, 1, 4, 5, 6, 7].includes(index) ? (n & 1 ? 26 : -26) : 0;
  const jewel = [path('M50 34 65 50 50 66 35 50Z', light), dot(50, 50, 13, light) + dot(50, 50, 6, ink),
    path('M35 61 45 40 47 61 58 40 65 61Z', light), path('M44 33H56V44H67V56H56V67H44V56H33V44H44Z', light)][n >>> 9 & 3];
  const lens = [2, 8, 11].includes(index) ? dot(50, 50, 18, ink) + jewel : '';
  const tool = line(shape, ink, 7) + path(shape, coat) + line(shape, light, 2.5) + path(detail, edge) + lens;
  return image(`<defs>${paint('coat', white, '#67839f')}${paint('edge', color, shade)}</defs>`
    + dot(50, 50, 46, shade, .43) + group(`rotate(${Math.floor(serial / 10) % 18 * 10} 50 50)`,
      line('M4 50A46 46 0 0 1 50 4M96 50A46 46 0 0 1 50 96', light, 3, .85) + dot(50, 4, 3, white))
    + group(`rotate(${rotate} 50 50)`, tool), 160);
}

const smallMark = (role, color) => group('translate(18 18) scale(.64)', mark(role, color));
const pips = (count, color, y) => Array.from({ length: count }, (_, i) =>
  dot(50 + (i - (count - 1) / 2) * 11, y, 3.7, color)).join('');

// Skills are backlit square cells. A skill family shares its owner's spectrum;
// one to three status lamps correspond to the slot/level, not random decoration.
const common = { powerstrike: 'warrior', quickattack: 'sniper', charge: 'pioneer', heal: 'medic',
  magic: 'caster', atk: 'warrior', def: 'tank', assist: 'support', born: 'special' };
function ability(id, actors) {
  const n = seed(id), [, key] = id.split('_');
  const { light, color, shade, role } = identity(actors.get(key) || id);
  const category = Object.hasOwn(common, key) ? common[key] : role;
  const slot = Number(id.match(/([1-3])\]?$/)?.[1] || 1);
  const field = [
    'M0 25 63 0H96L0 62ZM0 76 100 24V48L0 96Z', 'M0 0H23L100 68V100H93ZM47 0H63L100 34V49Z',
    'M0 15 50 70 100 15V42L50 96 0 42Z', 'M0 60 50 6 100 60V81L50 36 0 81Z',
    'M15 0H49L18 100H0V50ZM66 0H79L51 100H38Z', 'M0 29 50 0 100 29 94 45 50 22 6 45Z',
  ][n % 6];
  const orbit = [
    'M7 57A44 44 0 0 1 68 8M86 21 95 42 83 38Z', 'M6 50 32 13 60 9M82 21 95 49 81 73',
    'M10 33 25 12H75L90 33M10 56 22 79M90 56 78 79', 'M7 14H36M13 24H28M64 14H93M72 24H87',
  ][n >>> 5 & 3];
  return image(`<defs>${paint('coat', shade, ink)}</defs>`
    + path('M0 0H100V100H0Z', coat) + path(field, color, .4) + dot(50, 47, 34, ink, .6)
    + line(orbit, light, 4) + group(`rotate(${(n >>> 8) % 360} 50 47)`, path('M45 4 50 15 55 4Z', white))
    + group(`rotate(${(n >>> 19) % 360} 50 47)`, line('M23 25A35 35 0 0 1 55 12', light, 3))
    + group('translate(0 -3)', smallMark(category, white)) + pips(slot, light, 89));
}

// Insignia are one-colour silhouettes on alpha: some views use them as CSS masks.
const bondMarks = {
  yan: 'warrior', sargon: 'caster', victoria: 'tank', kjerag: 'pioneer', laterano: 'sniper',
  egir: 'support', siracusa: 'special', kazimierz: 'token', preci: 'sniper', swift: 'pioneer', skillful: 'special',
  arcane: 'caster', stead: 'tank', deput: 'medic', visi: 'sniper', mira: 'caster', invest: 'token', raid: 'warrior',
  indom: 'tank', mani: 'support', empty: 'token', solo: 'pioneer', sunt: 'special', ursus: 'warrior', iberia: 'support',
  lethania: 'caster', doc: 'medic',
};
const sigils = Object.keys(signs);
const frames = [
  'M7 39V15H32M68 15H93V39M93 61V85H68M32 85H7V61',
  'M8 35 50 8 92 35M8 65 50 92 92 65',
  'M23 15 7 42 16 69 33 85M77 15 93 42 84 69 67 85',
  'M15 24V10H85V24M15 76V90H85V76',
  'M8 49A42 42 0 0 1 50 7M92 51A42 42 0 0 1 50 93',
];
function insignia(name, band = false) {
  const n = seed(name), stem = name.replace(/Ship$/, '').replace(/^band_/, '');
  const role = Object.hasOwn(bondMarks, stem) ? bondMarks[stem] : sigils[n % sigils.length];
  // Repeat motifs use separate borders, including in monochrome lists.
  const border = band ? (n >>> 4) % frames.length : Object.keys(bondMarks).filter(k => bondMarks[k] === role).indexOf(stem);
  const [light, , shade] = pigments[(n >>> 7) % pigments.length];
  const ground = band ? `<defs>${paint('coat', shade, ink)}</defs>` + path('M10 4H90L98 20 91 72 50 99 9 72 2 20Z', coat)
    + group(`rotate(${(n >>> 12) % 180} 50 50)`, line('M13 53H87', light, 17, .34)) : '';
  const sign = smallMark(role);
  return image(ground + line(frames[border] || frames[0], band ? light : white, 7) + sign);
}

function circuit(id) {
  const [type, slot] = id.toLowerCase().split('-');
  const n = seed(type);
  const [light, color, shade] = pigments[(n >>> 6) % pigments.length];
  const tracks = pair(line('M5 33H22M5 50H22M5 67H22', light, 8));
  const plate = 'M19 19H69L81 31V81H19Z';
  return image(`<defs>${paint('coat', shade, ink)}</defs>` + tracks + group('rotate(90 50 50)', tracks)
    + path(plate, coat) + line(plate, color, 5)
    + dot(25, 26 + n % 41, 3.5, light) + dot(75, 34 + (n >>> 5) % 34, 3.5, light)
    + group('translate(28 26) scale(.44)', mark(moduleRole.get(type) || 'token'))
    + pips(slot === 'x' || slot === 'a' ? 1 : slot === 'y' || slot === 'b' ? 2 : 3, light, 73));
}

function profession(kind, name) {
  if (kind !== 'sub') return image(mark(name, kind === 'large' ? '#000000' : white));
  const role = roleOf.get(name) || 'token';
  const branch = (roles[role] || '').split(' ').filter(k => !/^\d/.test(k)).indexOf(name);
  const border = frames[branch % frames.length] || frames[0];
  const field = branch >= 10 ? 'M7 48H20M80 48H93' : branch >= 5 ? 'M43 8H57M43 92H57' : '';
  return image(smallMark(role) + line(border, white, 7) + (field ? line(field, white, 8) : ''));
}

// Only supply individual glyphs. Layout-specific panels, text, fonts, frame
// sprites, animation and sound are deliberately left to the native fallbacks.
const glyphs = {
  garrisonTypeIcon: { battle: 'warrior', bond: 'support', gold: 'token', support: 'medic' },
  modeIcon: { abyss: 'special', funny: 'caster', hard: 'warrior', normal: 'tank', training: 'sniper' },
  buffIcon: { boss: 'caster', enemy: 'warrior', player: 'pioneer', stage: 'token', team: 'support' },
  enemyTypeIcon: { element: 'caster', special: 'special', reflection: 'tank' },
};
function uiIcon(id) {
  const [kind, label] = id.split('/');
  const key = label?.replace(/^(?:s_)?(?:icon_|mode_)/, '').split('_')[0];
  if (kind === 'enemyTypeIcon') {
    if (key === 'fly') return image(pair(path('M6 12 43 44V84L24 66H35L15 45H28Z')));
    if (key === 'times') return image(pair(path('M16 4H48V18H30L47 43V57L30 82H48V96H16V80L36 50 16 20Z')));
    if (key === 'dot') return image(path('M50 3Q79 39 79 62A29 29 0 1 1 21 62Q21 39 50 3Z'));
    if (key === 'invisible') return image(line('M9 49Q50 2 91 49 50 96 9 49ZM11 90 89 10', white, 9) + dot(50, 49, 14, white));
  }
  if (kind === 'skillIcon') return image(line('M12 12H88V88H12ZM34 50H66', white, 6, .55));
  if (kind === 'medalIcon' || kind === 'titleIcon') {
    const count = Number(label.match(/[1-6]/)?.[0] || 1);
    return image(group('translate(0 -6)', smallMark(kind === 'medalIcon' ? 'caster' : 'support')) + pips(count, white, 87));
  }
  if (Object.hasOwn(glyphs, kind) && Object.hasOwn(glyphs[kind], key)) return image(mark(glyphs[kind][key]));
  return null;
}

/** Build the in-memory, same-origin, image-only substitute once per plugin load. */
export function makeArt(trustedManifest) {
  const src = trustedManifest;
  const svg = new Map();
  const register = art => {
    const url = `/dsh-stronghold-protocol/art/${digest(art)}.svg`;
    svg.set(url, art);
    return url;
  };
  const map = (table, draw) => Object.fromEntries(Object.keys(table || {}).map(id => [id, draw(id, table[id])]));
  const actors = new Map(Object.keys(src.chars || {}).map(id => [id.split('_')[2], id]));
  const manifest = {
    version: 1,
    chars: map(src.chars, id => map(portraits(id), (_, art) => register(art))),
    enemies: map(src.enemies, id => ({ icon: register(contact(id)) })),
    tokens: map(src.tokens, (id, token) => {
      const owner = Object.hasOwn(src.chars || {}, token.owner) ? token.owner : null;
      const avatar = register(drone(id, owner));
      return owner ? { avatar, owner } : { avatar };
    }),
    bonds: map(src.bonds, id => register(insignia(id))),
    bands: map(src.bands, id => register(insignia(id, true))),
    items: map(src.items, id => register(equipment(id))),
    modules: map(src.modules, id => register(circuit(id))),
    skills: map(src.skills, id => register(ability(id, actors))),
    // This table is one level of indirection, NOT a URL map.
    skillsById: { ...src.skillsById },
    prof: map(src.prof, (kind, group) => map(group, key => register(profession(kind, key)))),
    ui: {},
  };
  for (const id of Object.keys(src.ui || {})) {
    const glyph = uiIcon(id);
    if (glyph) manifest.ui[id] = register(glyph);
  }
  // The cocoon appears in the wave metadata but not the archive's art index.
  if (manifest.enemies.enemy_9035_acspider && !manifest.enemies.enemy_9036_acweb) {
    manifest.enemies.enemy_9036_acweb = { icon: register(contact('enemy_9036_acweb')) };
  }
  return { manifest, svg };
}
