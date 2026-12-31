// Timing data only (beat clock, section lengths, step chart). No audio, melody or lyrics of the song are stored here.
// Beat clock of the studio version (3:47, 'Sempiternal'): exactly 128 BPM, one click from start to end, first beat at 0:00.52. (The 3:48 single starts 1.0 s later.)
// 0:45 to 1:23 measured on the recording; 0:00 to 0:45 from full-band charts whose drums match the measured part within 6 ms.
// Steps follow the drums and synth, and the syllables of the voice in the verses (`sung`).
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
    [30.60, 'R'], [30.92, 'L'], [31.55, 'R'], [32.27, 'L'], [34.28, 'R'], [34.58, 'L'], [34.97, 'R'], [35.28, 'L'], [35.67, 'R', 0.90],
    [38.05, 'R'], [38.41, 'L'], [38.74, 'R'], [39.06, 'L'], [39.42, 'R'], [40.02, 'L'], [41.70, 'L'], [42.18, 'R'], [42.65, 'L'],
    [60.60, 'L'], [60.92, 'R'], [61.55, 'L'], [62.27, 'R'], [63.72, 'L'], [64.28, 'R'], [64.58, 'L'], [65.28, 'R'], [65.67, 'L', 1.10],
    [68.06, 'R'], [68.41, 'L'], [68.75, 'R'], [69.19, 'L', 0.45], [69.93, 'R'], [70.31, 'L'], [70.62, 'R', 0.35], [71.60, 'L'], [72.07, 'R'], [72.48, 'L'], [72.87, 'R', 1.45],
    [75.09, 'L'], [75.50, 'R'], [75.89, 'L', 0.42], [76.72, 'R'], [76.97, 'L', 0.60], [77.77, 'R'], [78.56, 'R'], [78.80, 'L'], [79.05, 'R'],
    [79.32, 'L'], [79.68, 'R', 0.42], [80.41, 'L'], [80.89, 'R'], [81.47, 'L'], [81.47, 'R'],
  ],
  chart: [   // 16 slots per bar
    // DEAD AIR - kick, kick, snare, then the synth
    '................', '................',
    'L..R..L....R..L.', 'R..L..R...L..R..',
    'L..R..L....R..L.', 'R..L..R.L..R..L.',
    'R..L..R.L..R..L.', 'R.L.R.L.R...L...',
    // LASER HALL - full band: kick, guitar, snare, kick, synth
    'B...L...R..L..R.', 'L...R...L..R..L.',
    'R...L...R..L..R.', 'L...R.L.R..L....',
    // X-RAY
    'R...L...R..L..R.', 'L...R.L.R..L..R.',
    'L...R...L..R..L.', 'R.L.R.L.R...L...',
    // LIGHTS OUT - voice (see sung), drums only between the lines
    '................', '...R..L.........',
    '................', '......L...R..L..',
    // GOLD SEAMS
    '................', '......R.........',
    '............R...', 'L..R..L...R.....',
    // HEART ENGINE - full band
    'B...R...L..R..L.', 'R...L.R.L..R..L.',
    'R...L...R..L..R.', 'L...R.L.R..L....',
    'R...L...R..L..R.', 'L...R.L.R..L..R.',
    'L...R...L..R..L.', 'R.....L.R..L..R.',
    // NEON CHAPEL - voice, drums between the lines
    '................', '...L..R.........',
    '................', '..........R..L..',
    // LAST TRAIN
    '................', '................',
    '................', 'L.........R.....',
    // RED FLARES
    '................', '......L.........',
    '................', '................',
    '................',
  ],
};
