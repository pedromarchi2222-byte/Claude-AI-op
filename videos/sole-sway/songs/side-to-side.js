// Timing data only (tempo + section lengths). No audio, melody or lyrics of the song are stored here.
// Chart grid: one string per bar, 8 slots = eighth notes.
//   L / R = left / right foot, B = both feet, l / r = start of a hold (length = following '=')
export default {
  id: 'side-to-side',
  bpm: 159,
  offset: 0,          // seconds from the start of the video to beat 0
  duration: 83,       // 1:23
  sections: [
    { bar: 0,  theme: 'club',   name: 'NEON SPIN' },
    { bar: 8,  theme: 'beach',  name: 'COAST RIDE' },
    { bar: 16, theme: 'pump',   name: 'HEAVY LEGS' },
    { bar: 24, theme: 'tunnel', name: 'BUILD UP' },
    { bar: 32, theme: 'disco',  name: 'FULL SWAY' },
    { bar: 40, theme: 'candy',  name: 'DOUBLE SWAY' },
    { bar: 48, theme: 'city',   name: 'NIGHT RIDE' },
  ],
  endBeat: 212,
  chart: [
    // NEON SPIN - learn the sway
    '........', '........', 'L...R...', 'L...R...', 'L...R.L.', 'R...L...', 'L.R.L...', 'R.L.B...',
    // COAST RIDE - holds
    'L...R...', 'L.R.L...', 'R...L...', 'R.L.R...', 'l===r===', 'L.R.L.R.', 'l===r===', 'L.R.B...',
    // HEAVY LEGS - double stomps
    'L.L.R.R.', 'L.R.B...', 'R.R.L.L.', 'R.L.B...', 'L.L.R.R.', 'L.R.L.R.', 'L.L.R.R.', 'L.R.B...',
    // BUILD UP - 3+3+2 syncopation
    'L..R..L.', 'R..L..R.', 'L..R..L.', 'R...L...', 'R..L..R.', 'L..R..L.', 'R.L.R.L.', 'B...B...',
    // FULL SWAY - running quarters + gallops
    'B...L.R.', 'L.R.L.R.', 'L.R.LRL.', 'R.L.R...', 'B...R.L.', 'R.L.R.L.', 'R.L.RLR.', 'L.R.B...',
    // DOUBLE SWAY - everything mixed
    'B.L.R.L.', 'R.L.RLR.', 'L..R..L.', 'R.L.R.L.', 'B.R.L.R.', 'L.R.LRL.', 'R..L..R.', 'L.R.B...',
    // NIGHT RIDE - cool down, last sprint, final jump
    'l===r===', 'L.R.L...', 'r===l===', 'R.L.R.L.', 'R.L.RLR.', 'B.......', '........',
  ],
};
