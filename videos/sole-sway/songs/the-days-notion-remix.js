// Timing data only (beat clock, section lengths, steps). No audio, melody or words of the song are stored here.
// Measured on the clip the player supplied: exactly 138 BPM, no drift, first kick of the drop at 0:10.699 (bar 6).
// Kick in bars 6-17 (it stops for two beats at 17.2) and 18-31; single hits at bars 2, 34 and 58. The steps follow the voice.
const BPM = 138, P = 60 / BPM, OFF = 10.6993 - 24 * P;
// [beat, held beats?, 'both' | 'tap' (the free foot while the other holds)]
const V = [];
const bar = (k, ...list) => { for (const [b, len = 0, how] of list) V.push([k * 4 + b, len, how]); };
const PICK = [[0], [.5, 1.1], [2.5], [3]], MUCH = [[0], [.5, 1.1], [2], [3, .7]], REST = [[0], [1], [2.5], [3]];               // the three one-bar shapes of the hook
const SOFT = [[0], [.6, 1.3], [2.5], [3.5]], SOFT2 = [[0], [1.55], [2.1], [3.1, .5]], SOFT3 = [[0, 1.8], [2.5], [3.5]];       // the same without the kick
const J = [[0, 0, 'both'], [1, .7], [2.5], [3]];                                                                                            // jump on the drop
bar(2, [0, 0, 'both'], [2], [3]); bar(3, [0], [.5], [1], [2], [3]); bar(4, [0], [1], [2], [3, 1.1]); bar(5, [.6], [1.1], [2.25, .8]);      // voice alone
bar(6, [0, 0, 'both'], [1], [3], [3.5]); bar(7, [0], [.5], [1], [2, 1.7], [3, 0, 'tap']);                                                  // the drop
bar(8, [0], [1], [3], [3.5]); bar(9, [0], [.5], [1], [2, 1.7], [3, 0, 'tap']);
bar(10, [0], [1], [2], [3, .7]); bar(11, [0], [1], [2], [3]); bar(12, [0], [1], [2, .7], [3]); bar(13, [0], [1], [2], [3]);               // verse on the kick
bar(14, [0], [1], [2], [3.5]); bar(15, [0], [1], [2, 1.7], [3, 0, 'tap']); bar(16, [1], [2], [2.5], [3], [3.75, 2.0]); bar(17, [1, 0, 'tap'], [2, 1.5]);
[J, PICK, PICK, MUCH, REST, PICK, PICK, MUCH, REST, MUCH, REST, MUCH, REST, MUCH, REST].forEach((l, i) => bar(18 + i, ...l));       // hook
bar(33, [0], [1], [2, 1.5]);
bar(34, [0, 0, 'both'], [2], [3]); bar(35, [0], [1], [2], [3]); bar(36, [0], [.8], [2.1], [3.1]); bar(37, [0], [1.4], [2.1], [3, 1.6]);   // breakdown: the same verse, no kick
bar(38, [2, 1.1], [3.55]); bar(39, [0], [1], [2, 2.6]); bar(40, [2], [2.6], [3.75, 1.9]); bar(41, [2, 1.6]);
[SOFT, SOFT, SOFT, SOFT2, SOFT3, SOFT, SOFT, SOFT2, SOFT3, SOFT2, SOFT3, SOFT2].forEach((l, i) => bar(42 + i, ...l));
bar(54, [0], [1], [2], [3]); bar(55, [0], [1], [2], [3]); bar(56, [0], [1], [2, 1.6]);                                                     // the fade
bar(58, [0, 0, 'both'], [2], [3]); bar(59, [0], [.5], [1], [2], [3]); bar(60, [0], [1], [2], [3, 1.1]); bar(61, [.6], [1.1]);             // first line again
// Where no kick plays, each step sits on the sung note itself: measured distance from the beat, in ms.
const SUNG = { 12: -11, 12.5: -10, 13: -11, 16: 15, 18: 20, 19: 21, 138: 34, 141: 29, 142: 13, 143: 19, 144: 26, 149.4: -14, 151: 27, 156: 33, 157: 34, 158: 15, 162: -24, 162.6: -10, 172: 23, 179.5: 12, 180: 10, 184: 19, 192.55: 10, 195.5: 10, 199.1: -10, 200: 29, 203.5: 11, 207.1: -16, 208: 28, 212: 10, 215.1: -12, 216: 26, 217: 36, 218: 28, 219: 27, 220: 30, 221: 34, 222: 32, 223: 35, 224: 27, 225: 22, 226: 19, 234: 23, 235: 17, 236: 10, 236.5: 12, 238: 26, 239: 29, 240: 35, 241: 26, 242: 41, 243: 42, 244.6: 20, 245.1: 24 };
V.sort((a, b) => a[0] - b[0]); V.forEach((v, i) => { if (V[i + 1]?.[2] === 'both' && V[i + 1][0] - v[0] < 1.5) v[1] = 0; });   // no hold right before a jump
const sung = []; let foot = 1; const put = (b, f, len) => sung.push([OFF + b * P + (SUNG[+b.toFixed(2)] || 0) / 1000, f < 0 ? 'L' : 'R', len * P]);
for (const [b, len, how] of V) { if (how === 'both') { put(b, -1, 0); put(b, 1, 0); } else if (how === 'tap') put(b, -foot, 0); else { foot = -foot; put(b, foot, len); } }
export default {
  id: 'the-days-notion-remix',
  bpm: BPM, offset: OFF,
  duration: 108.05,
  hd: true, dark: true,
  hard: { on: [[24, 70], [72, 128]], amp: .5, glitch: .3 },                 // camera punch only where the kick plays
  unitsPerBeat: 5.0,
  countBeat: 4,
  mascot: 'tape', wide: [[24, 40], [72, 88], [136, 152], [168, 184], [232, 244]],
  shoes: [['#2a1038', '#ff5a3a'], ['#2a1038', '#1ae0d0']],
  ui: { sole: ['#ff8a3a', '#a01a5a'], sway: ['#3affe0', '#1a3aa0'], foot: ['#ffb08a', '#9afff0'], count: ['#ffe04a', '#d0305a'], full: ['#ffe04a', '#ff8ab0'] },
  sections: [
    { bar: 0,  theme: 'polaroid',   name: 'GOOD OLD DAYS' },
    { bar: 6,  theme: 'houseparty', name: 'HOUSE PARTY', flash: .5 },
    { bar: 10, theme: 'sofa',       name: 'SOFA CLUB' },
    { bar: 14, theme: 'rerun',      name: 'RERUN' },
    { bar: 18, theme: 'tunein',     name: 'TUNE IN', flash: .5 },
    { bar: 22, theme: 'vinyl',      name: 'B-SIDE' },
    { bar: 26, theme: 'nightdrive', name: 'NIGHT DRIVE' },
    { bar: 30, theme: 'overthink',  name: 'OVERTHINKING' },
    { bar: 34, theme: 'lavalamp',   name: 'AFTERGLOW' },
    { bar: 42, theme: 'rooftop',    name: 'ROOFTOP' },
    { bar: 50, theme: 'daybreak',   name: 'DAYBREAK' },
    { bar: 58, theme: 'polaroid' },
  ],
  endBeat: 245.5,                           // the clip stops at beat 248, so the results card comes on the last sung line
  sung,
  chart: Array(62).fill('................'),
};
