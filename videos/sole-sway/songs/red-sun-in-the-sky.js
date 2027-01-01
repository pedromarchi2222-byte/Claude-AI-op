// Timing data only (beat clock, section lengths, steps). No audio, melody or words of the song are stored here.
// Measured on the clip the player supplied: exactly 138.675 BPM, no drift, first kick at 0:01.896 (beat 4 here). The clip's silent first 1.78 s are cut, so the video opens on the first beat.
// Kicks within 4 ms of the grid everywhere. Bars 1-4 and 17-20 follow the lead melody, the rest the voice.
const BPM = 138.675, P = 60 / BPM, CUT = 1.78, OFF = 1.8955 - CUT - 4 * P;
// [beat, held beats?, 'both' | 'tap' (the free foot while the other holds)]
const V = [];
const bar = (k, ...list) => { for (const [b, len = 0, how] of list) V.push([(k + 1) * 4 + b, len, how]); };
const J = [0, 0, 'both'], FILL = [[0], [1], [2, 1.6], [3, 0, 'tap']];
const A1 = [J, [1], [2], [3]], A2 = [[0], [1], [1.5], [2, .9]], A3 = [[0], [.5, .8], [1.5], [2, .9]], A4 = [[0, .6], [1], [2, .9]];   // first two sung lines
const B1 = [[0], [1.5], [2], [3]], B2 = [[0, .6], [1], [2, .9]], B3 = [[0], [1], [2, .7], [3]], B4 = [[0, 1.1], [1.5], [2, 1.0]];      // last two
bar(0, J, [1.5], [2], [3]); bar(1, [0], [1.5], [2, .8], [3]); bar(2, [0], [1], [1.5], [2], [3]); bar(3, ...FILL);                                // lead melody
[A1, A2, A3, A4, B1, B2, B3, B4].forEach((l, i) => bar(4 + i, ...l));
bar(12, J, [1.5], [2, 1.2], [3.5]); bar(13, [0], [1], [1.5], [2, 1.1], [3.5]); bar(14, [0], [1], [1.5], [2, .7], [3]); bar(15, [0, 1.1], [1.5], [2, 1.0], [3.5]);   // kicks on 1, 2+, 3, 4+
bar(16, [0], [1.5], [2.5], [3]); bar(17, [0], [1.5], [2, .7], [3]); bar(18, [0], [1], [1.5], [2], [3]); bar(19, ...FILL);                         // lead melody again
[A1, A2, A3, A4, B1, B2, [[0], [1], [2, .7], [3]]].forEach((l, i) => bar(20 + i, ...l));
bar(27, J);
V.sort((a, b) => a[0] - b[0]); V.forEach((v, i) => { if (V[i + 1]?.[2] === 'both' && V[i + 1][0] - v[0] < 1.5) v[1] = 0; });   // no hold right before a jump
const sung = []; let foot = 1; const put = (b, f, len) => sung.push([OFF + b * P, f < 0 ? 'L' : 'R', len * P]);
for (const [b, len, how] of V) { if (how === 'both') { put(b, -1, 0); put(b, 1, 0); } else if (how === 'tap') put(b, -foot, 0); else { foot = -foot; put(b, foot, len); } }
export default {
  id: 'red-sun-in-the-sky',
  bpm: BPM, offset: OFF,
  duration: 48.087,
  hd: true,
  hard: { on: [[4, 112.9]], amp: .45, glitch: 0 },
  unitsPerBeat: 5.0,
  countBeat: 4, countIn: false,
  mascot: 'lion', wide: [[20, 28], [52, 68], [84, 92], [104, 114]],
  shoeStyle: 'silk', shoes: [['#e01a2c', '#ffd04a'], ['#00a896', '#ffd04a']],
  ui: { sole: ['#ffd84a', '#d01a1a'], sway: ['#ff5a3a', '#8a0a1a'], foot: ['#ffd84a', '#5affd8'], count: ['#ffe86a', '#d01a1a'], full: ['#ffe86a', '#ff7a5a'] },
  sections: [
    { bar: 0,  theme: 'lanternst',  name: 'LANTERN STREET', flash: .32 },
    { bar: 5,  theme: 'shanshui',   name: 'RED SUN', flash: .32 },
    { bar: 9,  theme: 'longwall',   name: 'GREAT WALL', flash: .32 },
    { bar: 11, theme: 'moongate',   name: 'MOON GATE', flash: .32 },
    { bar: 13, theme: 'liondance',  name: 'LION DANCE', flash: .32 },
    { bar: 17, theme: 'dragonsky',  name: 'DRAGON SKY', flash: .32 },
    { bar: 21, theme: 'bamboo',     name: 'BAMBOO FOREST', flash: .32 },
    { bar: 23, theme: 'porcelain',  name: 'TEA HOUSE', flash: .32 },
    { bar: 25, theme: 'newyear',    name: 'NEW YEAR', flash: .32 },
  ],
  endBeat: 112,                             // results card on the last kick before the clip cuts off
  sung,
  chart: Array(29).fill('................'),
};
