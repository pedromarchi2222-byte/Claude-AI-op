// Timing data only (beat clock, section lengths, steps). No audio or melody of the song is stored here.
// Measured on the clip the player supplied (0:00 = 2:05 of the track): exactly 165 BPM, no drift, bar 1 at 0:00.457, kick drop at 0:23.73 (bar 16).
// The lead plays one long gliding note per bar. One foot holds that note, the other steps on the beat; the feet swap with each new note.
const BPM = 165, OFF = .4566, H = 1, O = -1;
// [beat in bar, holding foot or other foot, held beats]
const LONG  = [[0, H, 2.25], [1, O], [2, O], [3, O], [3.5, H]];                    // note to beat 2.5, pickup on 3.5; feet swap in the next bar
const EASY  = [[0, H, 2.25], [2, O], [3, O], [3.5, H]];                            // the same before the kick comes in
const NOTE3 = [[0, H, 2.55], [1, O], [2, O], [3, O]];                              // note held through beat 3
const TWO   = [[0, H, 1.55], [1, O], [2, O, 1.45], [3, H]];                        // two notes in the bar: the feet swap halfway
const TWO0  = [[0, H, 1.6], [2, O, 1.6]], TWOJ = [[0, H, 1.55], [1, O], [2, O, 1.0], [3, H]];   // before the kick | before a jump
const JUMPY = [[0, H], [.5, O], [1, H], [2, O], [2.5, H], [3, O]];                 // the lead jumps up and down in eighths
const JUMP  = [[0, O], ...LONG];                                                   // both feet land on the first beat
const A = [LONG, LONG, LONG, TWO, JUMPY, LONG, LONG, LONG, LONG, NOTE3, LONG, TWO, LONG, NOTE3, LONG, TWOJ];
const bars = [[], [], EASY, TWO0, JUMPY, EASY, EASY, EASY, ...A.slice(8), JUMP, ...A.slice(1), JUMP, ...A.slice(1, 15), NOTE3];
const steps = []; let hold = -1;                                                   // -1 = left foot holds first
bars.forEach((b, i) => { for (const [q, who, len] of b) steps.push([i * 4 + q, who * hold, len || 0]); if ([LONG, EASY, NOTE3, JUMP].includes(b)) hold = -hold; });
steps.push([192, -1, 0], [192, 1, 0]);
export default {
  id: 'atlantis',
  bpm: BPM, offset: OFF,
  duration: 72.45,
  hd: true, dark: true,
  hard: { from: 64, to: 199 },              // camera punch and glitch while the kick plays
  wavy: { amp: .2, perBeat: 2 },            // held notes wave at the speed of the lead's vibrato
  unitsPerBeat: 5,
  countBeat: 4,
  mascot: 'diver', wide: [[8, 20], [64, 80], [128, 144], [176, 192]],
  shoes: [['#0c1a24', '#ffb400'], ['#0c1a24', '#00ffd0']],
  ui: { sole: ['#ffb400', '#7a2a00'], sway: ['#00ffd0', '#00485a'], foot: ['#ffc85a', '#7affea'], count: ['#b6ff00', '#0a3a4a'], full: ['#b6ff00', '#ffb400'] },
  sections: [
    { bar: 0,  theme: 'descent',   name: 'DESCENT' },
    { bar: 8,  theme: 'portal',    name: 'SUNKEN GATE' },
    { bar: 16, theme: 'core',      name: 'TEMPLE CORE', flash: .5 },
    { bar: 20, theme: 'leviathan', name: 'LEVIATHAN' },
    { bar: 24, theme: 'trench',    name: 'TRENCH RAVE' },
    { bar: 28, theme: 'trident',   name: 'TRIDENT STORM' },
    { bar: 32, theme: 'kraken',    name: 'KRAKEN PIT' },
    { bar: 36, theme: 'foundry',   name: 'DEEP FOUNDRY' },
    { bar: 40, theme: 'maelstrom', name: 'MAELSTROM' },
    { bar: 44, theme: 'risen',     name: 'ATLANTIS RISES' },
  ],
  tips: [
    { beat: 8.6, len: 3.2, text: 'HOLD', x: 58, y: 196, color: '#ffb400' }, { beat: 9.8, len: 2, text: 'STEP', x: 158, y: 196, color: '#00ffd0' },
    { beat: 61, len: 1, text: '3', size: 5 }, { beat: 62, len: 1, text: '2', size: 5 }, { beat: 63, len: 1, text: '1', size: 5 }, { beat: 64.9, len: 2.6, text: 'DROP!', size: 5, y: 172 },
  ],
  endBeat: 192,
  sung: steps.map(([b, foot, len]) => [OFF + b * 60 / BPM, foot < 0 ? 'L' : 'R', len * 60 / BPM]),
  chart: Array(50).fill('................'),
};
