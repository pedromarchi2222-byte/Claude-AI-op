// Timing data only (tempo + section lengths). No audio, melody or lyrics of the song are stored here.
// 202 BPM double-time grid. Charted one character per fast beat, q() widens it to the 8-slot bars the engine reads.
const q = s => [...s].map(c => c + ('lr='.includes(c) ? '=' : '.')).join('');
export default {
  id: 'bailan-rochas-y-chetas',
  bpm: 202,
  offset: 0,
  duration: 280 * 60 / 202,   // 70 bars = 1:23.2
  hd: true,
  unitsPerBeat: 4.2,
  countBeat: 2, countStep: 2, // count-in every second beat, first step on beat 12
  mascot: 'fiesta',
  shoes: [['#ff2f8e', '#b8ff1a'], ['#1a9cff', '#ffc81a']],   // street left, golden right
  sections: [
    { bar: 0,  theme: 'barrio',   name: 'STREET BLOCK' },
    { bar: 8,  theme: 'velvet',   name: 'GOLD CLUB' },
    { bar: 19, theme: 'split',    name: 'TWO WORLDS' },
    { bar: 28, theme: 'drums',    name: 'DRUM FEVER' },
    { bar: 36, theme: 'sound',    name: 'BIG SPEAKER' },
    { bar: 52, theme: 'carnival', name: 'CARNIVAL' },
    { bar: 61, theme: 'sunrise',  name: 'SUNRISE' },
  ],
  endBeat: 268,
  chart: [
    // STREET BLOCK
    '....', '....', '....', 'LRL.', 'RLR.', 'LRLR', 'LRLR', 'L.R.',
    // GOLD CLUB
    'LRLR', 'LRL.', 'RLRL', 'RLR.', 'LRLR', 'LRL.', 'RLRL', 'RL..', 'r===', 'l===', 'RLR.',
    // TWO WORLDS
    'B.LR', 'LRLR', 'LRL.', 'RLRL', 'RLRL', 'RLR.', 'LRLR', 'LRLR', 'L.R.',
    // DRUM FEVER - double stomps
    'B.B.', 'LRLR', 'L.B.', 'RLRL', 'R.B.', 'LRLR', 'L.B.', 'B.B.',
    // BIG SPEAKER - full speed
    'B.LR', 'LRLR', 'LRLR', 'LRL.', 'RLRL', 'RLRL', 'RLRL', 'R.B.',
    'B.RL', 'RLRL', 'RLRL', 'RLR.', 'LRLR', 'LRLR', 'LRLR', 'L.R.',
    // CARNIVAL - 3+3+2
    'LR.L', 'R.LR', 'LR.L', 'R.LR', 'LRLR', 'LRL.', 'RL.R', 'L.RL', 'R.L.',
    // SUNRISE
    'B.LR', 'LRLR', 'LRLR', 'LRL.', 'RLRL', 'R.B.', 'B...', '....', '....',
  ].map(q),
};
