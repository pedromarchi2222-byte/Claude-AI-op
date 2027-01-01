// Timing data only (tempo + section lengths). No audio, melody or lyrics of the song are stored here.
export default {
  id: 'mi-mi-mi',
  bpm: 126,
  offset: 0,
  duration: 44 * 240 / 126,   // 44 bars = 1:23.8
  unitsPerBeat: 5.3,          // slower song, longer beats: same scroll speed feel
  hd: true,                   // full 1080x1920 render with anti-aliasing, glow and soft shadows
  mascot: 'cat',
  sections: [
    { bar: 0,  theme: 'kitty',  name: 'KITTY POP' },
    { bar: 8,  theme: 'silver', name: 'SILVER RUSH' },
    { bar: 12, theme: 'mic',    name: 'MIC CHECK' },
    { bar: 17, theme: 'sugar',  name: 'SUGAR MELT' },
    { bar: 25, theme: 'keys',   name: 'NOTE E' },
    { bar: 33, theme: 'mega',   name: 'HEART RUSH' },
    { bar: 41, theme: 'encore', name: 'ENCORE' },
  ],
  endBeat: 168,
  chart: [
    // KITTY POP
    '........', '........', 'L...R...', 'L.R.L...', 'R...L...', 'R.L.R...', 'L.R.L.R.', 'L.R.B...',
    // SILVER RUSH - first drop, quick triples
    'B...L.R.', 'L.RLR...', 'L.R.L.R.', 'L.RLR.L.',
    // MIC CHECK - syncopation + break
    'B...R.L.', 'R.LRL.R.', 'L..R..L.', 'R..L..R.', 'B...B...',
    // SUGAR MELT - holds
    'l===r===', 'L.R.L.R.', 'l===r===', 'L.RLR...', 'l===r===', 'L.R.L.R.', 'L.RLR.L.', 'R.L.B...',
    // NOTE E - scale runs and double stomps
    'L.R.LRL.', 'R.L.RLR.', 'L..R..L.', 'R..L..R.', 'L.L.R.R.', 'L.L.R.R.', 'L.R.LRLR', '..B...B.',
    // HEART RUSH - everything
    'B.L.R.L.', 'R.LRL.R.', 'L..R..L.', 'R.LRL...', 'B.R.L.R.', 'L.RLR.L.', 'R.L.RLRL', '..B.B...',
    // ENCORE
    'L.RLR.L.', 'B.......', '........',
  ],
};
