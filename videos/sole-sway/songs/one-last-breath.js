// Timing data only (beat times, section lengths, step chart). No audio, melody or lyrics of the song are stored here.
// The band speeds up and slows down (about 117 to 128 BPM), so `beats` holds the time of every beat:
//  - 0:45 to 1:18: measured from the drums and guitar in official 30 s excerpts
//  - the rest: median of 12 independent whole-track beat trackings from AcousticBrainz, corrected by their measured 15 ms offset
// The two current releases (3:58 and 3:59) are 53 ms apart; the clock sits halfway between them.
const beats = [
  -0.034, 0.489, 1.011, 1.530, 2.043, 2.550, 3.050, 3.545, 4.035, 4.523, 5.010, 5.495,
  5.979, 6.462, 6.944, 7.425, 7.907, 8.390, 8.874, 9.358, 9.844, 10.329, 10.814, 11.298,
  11.782, 12.265, 12.748, 13.230, 13.712, 14.195, 14.678, 15.162, 15.646, 16.130, 16.613, 17.097,
  17.580, 18.064, 18.548, 19.032, 19.517, 20.001, 20.486, 20.970, 21.454, 21.939, 22.424, 22.910,
  23.397, 23.885, 24.375, 24.864, 25.352, 25.838, 26.322, 26.803, 27.283, 27.762, 28.241, 28.721,
  29.201, 29.682, 30.163, 30.646, 31.130, 31.616, 32.102, 32.589, 33.074, 33.557, 34.038, 34.518,
  34.997, 35.476, 35.958, 36.441, 36.927, 37.415, 37.904, 38.394, 38.882, 39.369, 39.855, 40.339,
  40.822, 41.305, 41.787, 42.270, 42.752, 43.234, 43.715, 44.197, 44.678, 45.161, 45.645, 46.130,
  46.642, 47.123, 47.580, 48.071, 48.560, 49.056, 49.559, 50.065, 50.567, 51.063, 51.552, 52.031,
  52.501, 52.967, 53.432, 53.903, 54.383, 54.870, 55.364, 55.895, 56.376, 56.870, 57.358, 57.837,
  58.309, 58.778, 59.244, 59.712, 60.183, 60.658, 61.135, 61.613, 62.091, 62.568, 63.043, 63.517,
  63.989, 64.461, 64.933, 65.404, 65.876, 66.349, 66.822, 67.295, 67.768, 68.241, 68.715, 69.188,
  69.659, 70.131, 70.603, 71.076, 71.548, 72.021, 72.493, 72.966, 73.438, 73.911, 74.384, 74.857,
  75.330, 75.803, 76.275, 76.747, 77.219, 77.691, 78.163, 78.634, 79.106, 79.577, 80.049, 80.521,
  80.994, 81.467, 81.940, 82.414, 82.887, 83.361, 83.833, 84.306, 84.778,
];
export default {
  id: 'one-last-breath',
  bpm: 125.6, offset: 0, beats,
  duration: 83,
  hd: true, dark: true,
  unitsPerBeat: 5.0,
  countBeat: 8,               // count-in once the tempo has settled, first step at 0:06
  mascot: 'rocker', wide: [[96, 122], [128, 160]],   // arms wide open in the chorus and the heavy part
  shoes: [['#8a2420', '#d8b070'], ['#2c4a70', '#c8d4e4']],
  ui: { sole: ['#e8622a', '#6a1c14'], sway: ['#8ab8d8', '#1c3a5a'], foot: ['#f0885a', '#8ac8e8'], count: ['#ffc060', '#8a3414'], full: ['#ffc870', '#9ac0e0'] },
  sections: [
    { bar: 0,  theme: 'road',    name: 'LONG ROAD' },
    { bar: 8,  theme: 'thunder', name: 'THUNDER' },
    { bar: 16, theme: 'chapel',  name: 'OLD CHAPEL' },
    { bar: 24, theme: 'cliff',   name: 'CLIFFSIDE' },
    { bar: 32, theme: 'ember',   name: 'WALL OF FIRE' },
    { bar: 36, theme: 'wings',   name: 'STONE WINGS' },
    { bar: 40, theme: 'light',   name: 'FIRST LIGHT' },
  ],
  endBeat: 164,
  chart: [
    // LONG ROAD - quiet guitar
    '........',
    '........',
    '........',
    'L...R...',
    'L...R.L.',
    'R...L...',
    'R.L.R...',
    'L.R.L.R.',
    // THUNDER - verse
    'L.R.L.R.',
    'L.R.L...',
    'R.L.R.L.',
    'R.L.B...',
    'L.R.L.R.',
    'l===R.L.',
    'R.L.R.L.',
    'R.LRL.R.',
    // OLD CHAPEL
    'L.R.L.R.',
    'L.R.L...',
    'R.L.R.L.',
    'R.LRL.R.',
    'L.R.LRL.',
    'R.L.B...',
    'L.R.LRL.',
    'R.L.R...',
    // CLIFFSIDE - chorus, long holds
    'l===r===',
    'L.R...L.',
    'r===l===',
    'R.L...R.',
    'l===r===',
    'L...R.L.',
    'r===..L.',
    '...RLRL.',
    // WALL OF SOUND - the band crashes in
    'B.L.R.L.',
    'RLR.LRL.',
    'B.R.LRL.',
    'RLR.L.R.',
    // STONE WINGS
    'B.L.R.L.',
    'R.L.RLR.',
    'B.LRL.R.',
    'LRL.RLR.',
    // FIRST LIGHT
    'B.L.R.L.',
    'B.......',
    '........',
  ],
};
