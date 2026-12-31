// Timing data only (beat clock, section lengths, step chart). No audio, melody or lyrics of the song are stored here.
// Beat clock measured from official 30 s excerpts of the 3:00.5 release: exactly 202 BPM (2 x 101), first beat at 0.2105 s.
// The 2:58.6 release is the same recording starting 0.247 s later.
// Grid: 8 slots per bar = 0.1485 s each. The song hits slots 0 and 4 (main beats) plus pickups on the slot before or after them;
// steps sit only on those hits.
export default {
  id: 'bailan-rochas-y-chetas',
  bpm: 202,
  offset: 0.2105,
  duration: 83.2,
  hd: true,
  unitsPerBeat: 4.2,
  countBeat: 4, countStep: 2, // count-in on the main beats of bar 2, first step when the drums enter
  mascot: 'fiesta',
  shoes: [['#ff2f8e', '#b8ff1a'], ['#1a9cff', '#ffc81a']],   // street left, golden right
  sections: [
    { bar: 0,  theme: 'barrio',   name: 'STREET BLOCK' },
    { bar: 8,  theme: 'velvet',   name: 'GOLD CLUB' },
    { bar: 20, theme: 'split',    name: 'TWO WORLDS' },
    { bar: 30, theme: 'drums',    name: 'DRUM FEVER' },
    { bar: 36, theme: 'sound',    name: 'BIG SPEAKER' },
    { bar: 46, theme: 'carnival', name: 'CARNIVAL' },
    { bar: 60, theme: 'sunrise',  name: 'SUNRISE' },
  ],
  stops: [{ beat: 170, len: 8.5, text: 'FREEZE!' }],   // the band drops out from 0:50.7 to 0:53.7
  endBeat: 268,
  chart: [
    // STREET BLOCK - quiet opening, drums enter at 0:05
    '........', '........',
    '........', '........',
    'L...R...', 'L...R...',
    'L.R.L...', 'R.L.R...',
    // GOLD CLUB
    'L.R.L.R.', 'L.R.L...',
    'R.L.R.L.', 'R..LR...',
    'L...R...', 'L..RL...',
    'R..LR...', 'L...R...',
    'L..RL...', 'R..LR...',
    'L..RL...', 'R..LR...',
    // TWO WORLDS
    'L..RL...', 'R..LR...',
    'L..RL...', 'RL.RL...',
    'R...L...', 'R..LR...',
    'L..RL...', 'RL.RL..R',
    'L..RL...', 'RL.RL...',
    // DRUM FEVER - double stomps
    'B...B...', 'R..LR..L',
    'R..LR...', 'LR.LR...',
    'B...B...', 'L..RL..R',
    // BIG SPEAKER - the band stops at 0:50, freeze until it returns at 0:53.7
    'L...R...', 'LR.LR...',
    'L..RL...', 'RL.RL...',
    'R..LR..L', 'R..LR...',
    'B.......', '........',
    '........', 'B..LR..L',
    // CARNIVAL
    'R..LR...', 'L..RL..R',
    'L..RL...', 'RL.RL...',
    'RL.RL...', 'R..LR...',
    'L...R...', 'L...R..L',
    'R..LR...', 'L..RL...',
    'R..LR...', 'L..RL...',
    'R..LR...', 'L..RL...',
    // SUNRISE
    'R..LR..L', 'R...L...',
    'RL.RL...', 'R..LR...',
    'LR.LR..L', 'R...L...',
    'R...L...', 'B.......',
    '........', '........',
  ],
};
