// Timing data only (beat clock, section lengths, step chart). No audio, melody or lyrics of the song are stored here.
// Beat clock of the studio version (3:47, 'Sempiternal'): exactly 128 BPM, one click from start to end, first beat at 0:00.52. (The 3:48 single starts 1.0 s later.)
// 0:45 to 1:23 measured on the recording; 0:00 to 0:45 from full-band charts whose drums match the measured part within 6 ms.
// Steps follow the main instrument of each part, never the drums: the lead riff where nobody sings, the syllables of the voice elsewhere (`sung`).
// Lead riff, measured: long note on 1, re-hit on 2, jump up on slot 11, slide back on slot 14.
export default {
  id: 'can-you-feel-my-heart',
  bpm: 128, offset: 0.5215,
  duration: 83.5,
  hd: true, dark: true,
  unitsPerBeat: 5,
  countBeat: 4,
  mascot: 'telly', wide: [[32, 64], [96, 128], [161, 176]],
  shoes: [['#241250', '#ff2fb4'], ['#0c2c4c', '#18f0ff']],
  ui: { sole: ['#ff2fb4', '#4a0c6a'], sway: ['#18f0ff', '#14308a'], foot: ['#ff7ad0', '#7af4ff'], count: ['#e8ff3a', '#3a1c9a'], full: ['#e8ff3a', '#ff7ad0'] },
  sections: [
    { bar: 0,  theme: 'static', name: 'DEAD AIR' },
    { bar: 8,  theme: 'laser',  name: 'LASER HALL' },
    { bar: 12, theme: 'xray',   name: 'X-RAY' },
    { bar: 16, theme: 'quiet',  name: 'LIGHTS OUT' },
    { bar: 20, theme: 'seams',  name: 'GOLD SEAMS' },
    { bar: 24, theme: 'engine', name: 'HEART ENGINE' },
    { bar: 32, theme: 'glass',  name: 'NEON CHAPEL' },
    { bar: 36, theme: 'train',  name: 'LAST TRAIN' },
    { bar: 40, theme: 'flare',  name: 'RED FLARES' },
  ],
  endBeat: 172.7,
  // steps on the syllables of the voice: second, foot, length of a held note
  sung: [
    [30.60, 'R'], [30.92, 'L'], [31.55, 'R'], [32.27, 'L', 0.35], [34.28, 'R'], [34.58, 'L'], [35.28, 'R'], [35.67, 'L', 0.90],
    [38.05, 'R'], [38.41, 'L'], [38.74, 'R'], [39.42, 'L', 0.35], [40.02, 'R'], [41.72, 'L'], [42.12, 'R'], [42.90, 'L', 2.05],
    [60.60, 'L'], [60.92, 'R'], [61.55, 'L'], [62.27, 'R', 0.35], [63.72, 'L'], [64.28, 'R'], [64.58, 'L'], [65.67, 'R', 1.10],
    [68.06, 'L'], [68.41, 'R'], [68.75, 'L'], [69.19, 'R', 0.45], [69.93, 'L'], [70.62, 'R', 0.35], [71.60, 'L'], [72.07, 'R'], [72.48, 'L'], [72.87, 'R', 1.90],
    [75.09, 'L'], [75.50, 'R'], [75.89, 'L', 0.45], [76.97, 'R', 0.60], [77.77, 'L'], [78.56, 'R'], [79.05, 'L'],
    [79.68, 'R', 0.42], [80.41, 'L'], [80.89, 'R'], [81.47, 'L'], [81.47, 'R'],
  ],
  chart: [   // 16 slots per bar
    // DEAD AIR - lead riff
    '................', '................',
    'l=========.R..L.', 'R...L...R...L...',
    'r=========.L..R.', 'l=========.R..L.',
    'r=========.L..R.', 'L...R...L...R...',
    // LASER HALL - lead riff over the full band
    'B...r=====.L..R.', 'l=========.R..L.',
    'r=========.L..R.', 'L...R...L...R...',
    // X-RAY
    'l=========.R..L.', 'r=========.L..R.',
    'l=========.R..L.', 'R...L...R...L...',
    // LIGHTS OUT - voice (see sung)
    '................', '................',
    '................', '................',
    // GOLD SEAMS
    '................', '................',
    '................', '................',
    // HEART ENGINE - lead riff with the re-hit on beat 2
    'B...l=====.R..L.', 'R...l=====.R..L.',
    'R...l=====.R..L.', 'R...L...R...L...',
    'R...l=====.R..L.', 'R...l=====.R..L.',
    'R...l=====.R..L.', 'R...L...R.......',
    // NEON CHAPEL - voice
    '................', '................',
    '................', '................',
    // LAST TRAIN
    '................', '................',
    '................', '................',
    // RED FLARES
    '................', '................',
    '................', '................',
    '................',
  ],
};
