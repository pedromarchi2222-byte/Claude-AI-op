// Timing data only (tempo + section lengths). No audio, melody or lyrics of the song are stored here.
export default {
  id: 'bailan-rochas-y-chetas',
  bpm: 101.2,
  offset: 0,
  duration: 83,               // 140 beats = 1:23
  hd: true,
  unitsPerBeat: 6.4,
  countBeat: 2,               // shorter count-in, first step on beat 6
  mascot: 'fiesta',
  shoes: [['#ff2f8e', '#b8ff1a'], ['#1a9cff', '#ffc81a']],   // street left, golden right
  sections: [
    { bar: 0,    theme: 'barrio',   name: 'STREET BLOCK' },
    { bar: 4,    theme: 'velvet',   name: 'GOLD CLUB' },
    { bar: 9.5,  theme: 'split',    name: 'TWO WORLDS' },
    { bar: 14,   theme: 'drums',    name: 'DRUM FEVER' },
    { bar: 18,   theme: 'sound',    name: 'BIG SPEAKER' },
    { bar: 26,   theme: 'carnival', name: 'CARNIVAL' },
    { bar: 30.5, theme: 'sunrise',  name: 'SUNRISE' },
  ],
  endBeat: 134,
  chart: [
    // STREET BLOCK
    '........', '....L...', 'R...L.R.', 'L.R.B...',
    // GOLD CLUB
    'L.R.L.R.', 'L.RLR...', 'L.R.L.R.', 'L.RLR...', 'l===r===', 'L.R.B...',
    // TWO WORLDS - long-short-short cumbia gallop
    'L.RLR.LR', 'L.RLR.L.', 'R.LRL.RL', 'R.L.B...',
    // DRUM FEVER - double stomps
    'L.L.R.R.', 'L.RLR.L.', 'R.R.L.L.', 'R.L.B.B.',
    // BIG SPEAKER - full speed
    'B.LRL.R.', 'L.RLR.LR', 'L.RLRLRL', 'R.L.R...', 'B.RLR.L.', 'R.LRL.RL', 'R.LRLRLR', 'L.R.B...',
    // CARNIVAL - 3+3+2
    'L..R..L.', 'R..L..R.', 'L..R..LR', 'L.RLR.L.', 'R.L.B...',
    // SUNRISE
    'L.RLR.LR', 'L.RLR.L.', 'R.L.B...', '........',
  ],
};
