// Timing data only (beat clock, section lengths, steps). No audio, melody or words of the song are stored here.
// Measured on the clip the player supplied (0:00 = 0:20 of the track): exactly 155 BPM, no drift, first kick at 0:05.416 (bar 4).
// Kick only in bars 4-10 and 12-19. The steps follow the voice; in its long notes the free foot takes the kick, in the quiet part the claps.
const BPM = 155, P = 60 / BPM, OFF = 5.416 - 16 * P;
// [beat, held beats?, 'both' | 'tap' (the free foot while the other holds)]
const V = [];
const add = (from, list) => { for (const [b, len = 0, how] of list) V.push([from + b, len, how]); };
const LINE = [[0], [1], [2], [3], [4]];                                             // the verse line: one syllable per beat, then a long note
const HOOK = [[0], [1.5], [2.5], [3, .8]];                                          // the title line, one bar long
add(8, [[1.5], [2.5], [3.5], [5.5], [6.5]]);                                        // voice alone, off the beat
add(16, [[0, 0, 'both'], [1.5]]);                                                   // first kick
for (const [b, len] of [[18, 1.9], [26, 1.9], [34, 1.9]]) { add(b, LINE); add(b + 5, [[0, len], [1, 0, 'tap'], [2, 0, 'tap']]); }
add(42, [[0], [1], [2], [3.5], [4.5], [5, .8]]);                                    // the kick stops
for (let i = 0; i < 8; i++) add(48 + i * 4, i % 4 ? HOOK : [[0, 0, 'both'], ...HOOK.slice(1)]);
V[V.length - 1][1] = 1.4;
for (const b of [82, 90]) { add(b, LINE); add(b + 5, [[0, 2.2]]); }                 // no kick
add(98, LINE); add(103, [[0, 1.6]]); add(105, [[0], [1], [2], [3], [4.5], [5.5], [6, .8]]);
add(112, [[0, 0, 'both']]); for (let i = 0; i < 4; i++) add(112 + i * 8, [[1, .85], [2, 1.75], [4, .85], [5, .85], [6, .85], [7, 1.35]]);   // wordless high notes
add(144, [[1.5], [2], [2.75], [3.5], [4.5], [5.5], [6.5, 4.2], [9, 0, 'tap'], [11], [13], [15]]);   // quiet part: voice off the beat, then claps
add(160, [[1.5], [2], [2.5], [3.5], [4.5], [5.5, 1.3], [7], [9.5], [10.5], [11.5], [13.5], [14.5], [15.5]]);
add(176, [[1.5], [2], [2.5], [3.5], [4.5], [5.5, 3.1], [9.25, 2.6], [13], [15]]);
add(192, [[2], [2.5], [3.5], [4.5], [5.5], [7], [8, 1.1], [9.5], [10.5], [11.5], [12.5], [13.5], [14.5]]);
add(208, [[0, 0, 'both']]);                                                         // the kick returns
// Where no kick plays, each step sits on the sung note itself: measured distance from the beat, in ms.
const SUNG = { 9.5: -11, 10.5: 18, 11.5: -31, 14.5: -55, 82: -24, 83: -55, 84: -54, 85: 49, 86: -35, 90: -46, 91: -32, 92: -36, 93: -42, 94: -53, 95: -23, 98: -46, 99: -32, 100: -22, 102: -43, 103: 18, 106: 19, 107: -44, 108: -31, 110.5: -33, 145.5: -24, 146: 17, 147.5: 26, 148.5: -32, 149.5: -43, 161.5: -14, 162: -55, 164.5: -55, 170.5: 23, 171.5: -25, 174.5: 41, 175.5: -14, 178: -22, 178.5: 18, 179.5: -32, 180.5: 43, 181.5: -35, 194: -55, 194.5: 41, 195.5: -19, 197.5: 51, 200: -52, 201.5: 15, 202.5: 27, 203.5: 21, 204.5: 19, 205.5: 12, 206.5: -27 };
V.sort((a, b) => a[0] - b[0]); V.forEach((v, i) => { if (V[i + 1]?.[2] === 'both' && V[i + 1][0] - v[0] < 1.5) v[1] = 0; });   // no hold right before a jump
const sung = []; let foot = 1; const put = (b, f, len) => sung.push([OFF + b * P + (SUNG[b] || 0) / 1000, f < 0 ? 'L' : 'R', len * P]);
for (const [b, len, how] of V) { if (how === 'both') { put(b, -1, 0); put(b, 1, 0); } else if (how === 'tap') put(b, -foot, 0); else { foot = -foot; put(b, foot, len); } }
export default {
  id: 'out-of-my-league',
  bpm: BPM, offset: OFF,
  duration: 80.55,
  hd: true, dark: true,
  hard: { on: [[16, 44.5], [48, 80], [208, 215]], amp: .6, glitch: .55 },   // camera punch only where the kick plays
  wavy: { amp: .22, perBeat: 1, from: 112, to: 144 },                       // the high notes slide, so their trails wave
  unitsPerBeat: 4.7,
  countBeat: 4,
  mascot: 'champ', wide: [[16, 24], [48, 80], [112, 144], [204, 214]],
  shoes: [['#1c0a1a', '#ff2a9a'], ['#1c0a1a', '#2ae0ff']],
  ui: { sole: ['#ff4ab0', '#7a0a4a'], sway: ['#2ae0ff', '#0a3a7a'], foot: ['#ff8acc', '#8af0ff'], count: ['#ffd83a', '#a0106a'], full: ['#ffd83a', '#ff6ac8'] },
  sections: [
    { bar: 0,  theme: 'runout',     name: 'PLAYERS TUNNEL' },
    { bar: 4,  theme: 'stadium',    name: 'NEON STADIUM', flash: .5 },
    { bar: 8,  theme: 'slugger',    name: 'HOME RUN' },
    { bar: 12, theme: 'strike',     name: 'STRIKE ZONE' },
    { bar: 16, theme: 'court',      name: 'CENTER COURT' },
    { bar: 20, theme: 'trophies',   name: 'TROPHY HALL' },
    { bar: 24, theme: 'skybox',     name: 'VIP ONLY' },
    { bar: 28, theme: 'moonshot',   name: 'MOONSHOT' },
    { bar: 32, theme: 'starstruck', name: 'STARSTRUCK' },
    { bar: 36, theme: 'benched',    name: 'BENCHED' },
    { bar: 44, theme: 'overtime',   name: 'OVERTIME' },
    { bar: 52, theme: 'stadium',    flash: .5 },
  ],
  endBeat: 206.4,                           // the results card lands on the last kick
  sung,
  chart: Array(54).fill('................'),
};
