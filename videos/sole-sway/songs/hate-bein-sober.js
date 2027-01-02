// Timing data only (beat clock, section lengths, steps). No audio, melody or words of the song are stored here.
// Measured on the clip the player supplied (0:27-2:12 of the song): 132.0 BPM, hi-hats within 1.5 ms of the grid from start to end.
// The clip opens one beat into a bar, so beat 0 lies just before it. Claps on beat 3 of each bar; the drums rest in bar 41.
// Steps follow the voice: most lines end in a long note that starts on the "and" of 4 and is held over the bar line, then a release on beat 2.
const BPM = 132, P = 60 / BPM, OFF = -.44;   // 10 ms ahead of the drums: the voice leans about 20 ms forward
// [beat in bar, held beats?, 'both']
const H = [3.5, 1.25], h = [3.5, .8], V = [], bar = (k, ...l) => { for (const x of l) { const [b, len = 0, how] = Array.isArray(x) ? x : [x]; V.push([k * 4 + b, len, how]); } };
const hook = k => [[1, 2.5, 3, H], [1, 2, 3, h], [.5, 1, 2.5, H], [1, 2, 2.5, 3, H], [1, 2.5, 3, H], [1, 2.5, 3, H], [1, 2, 3, h], [.5, 1, 2.5, 3, H],
  [1, 2.5, 3, H], [1, 2.5, 3, H], [1, 2.5, 3, H], [1, 2, 2.5, 3, H], [1, 3, H], [1, 2.5, 3, H], [1, 2.5, 3, H]].forEach((l, i) => bar(k + i, ...l));
bar(0, [2, 0, 'both'], 3.5); bar(1, 1, 1.5, 2.5, H);
hook(2); bar(17, 1, 2, 2.5, 3, H);
[[1, 2.5, 3, H], [1, 2.5, 3, H], [1, 2.5, 3, h], [.5, 1, [2, 1], H], [1, 2, 3, h], [.5, 2, 3], [0, 1, 2, 3, H], [1, 2.5, 3, h], [1, 2, 3, H], [2, 3], [[0, .7], 1, [2, .9], H], [2, 3, H],
  [1, 2, 2.5, h], [1, 2, [2.5, .9]], [0, 1, 2, 3, [3.5, 1]], [1, 1.5, [2.5, .6], H], [1, 2, [2.5, .6], h], [1, 2, 3], [0, 1, [1.5, 1.1], H], [1, 2, 3, H], [1, 2, [2.5, .6], h], [1, 2, 3], [0, 1, [1.5, 1.1], H], [1, [1.5, .7], 2.5, H]].forEach((l, i) => bar(18 + i, ...l));
hook(42); bar(57, [1, 0, 'both']);
V.sort((a, b) => a[0] - b[0]); V.forEach((v, i) => { if (V[i + 1]?.[2] === 'both' && V[i + 1][0] - v[0] < 2) v[1] = 0; });   // no hold right before a jump
const sung = []; let foot = 1; const put = (b, f, len) => sung.push([OFF + b * P, f < 0 ? 'L' : 'R', len * P]);
for (const [b, len, how] of V) { if (how === 'both') { put(b, -1, 0); put(b, 1, 0); } else { foot = -foot; put(b, foot, len); } }
export default {
  id: 'hate-bein-sober',
  bpm: BPM, offset: OFF,
  duration: 104.77,
  hd: true,
  unitsPerBeat: 5.0,
  countBeat: 1, countIn: false,
  wavy: { amp: .22, perBeat: .8, from: 168, to: 200 },     // the room spins: held notes sway
  mascot: 'cup', wide: [[8, 24], [72, 96], [168, 200]],
  shoes: [['#f0142e', '#ffd04a'], ['#7a2cff', '#ffd04a']],
  ui: { sole: ['#ff4a5a', '#a80a2a'], sway: ['#b06aff', '#4a12b8'], foot: ['#ff8a94', '#c89aff'], count: ['#ffe86a', '#a80a2a'], full: ['#ffe86a', '#c89aff'] },
  sections: [
    { bar: 0,  theme: 'chicity',    name: 'WINDY CITY' },
    { bar: 6,  theme: 'eltrain',    name: 'THE L TRAIN', flash: .3 },
    { bar: 10, theme: 'purphaze',   name: 'PURPLE SKY', flash: .3 },
    { bar: 14, theme: 'blockprty',  name: 'BLOCK PARTY', flash: .3 },
    { bar: 18, theme: 'drillbooth', name: 'THE BOOTH', flash: .3 },
    { bar: 24, theme: 'icebox',     name: 'ICED OUT', flash: .3 },
    { bar: 28, theme: 'fastlane11', name: 'FAST LANE', flash: .3 },
    { bar: 32, theme: 'dunebuggy',  name: 'DESERT RUN', flash: .3 },
    { bar: 36, theme: 'moneyrain',  name: 'MONEY RAIN', flash: .3 },
    { bar: 42, theme: 'roomspin',   name: 'ROOM SPINS', flash: .3 },
    { bar: 50, theme: 'afterhrs',   name: 'AFTER HOURS', flash: .3 },
  ],
  endBeat: 229,                             // results card on the last syllable before the clip cuts off
  sung,
  chart: Array(59).fill('................'),
};
