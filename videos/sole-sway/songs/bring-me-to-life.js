// Timing data only (beat clock, section lengths, step chart). No audio, melody or lyrics of the song are stored here.
// Beat clock measured on the version Instagram plays (3:57.29), from 0:00 to 1:23: exactly 95 BPM, chorus at 0:52.3.
// Steps follow the voice before the chorus (`sung`), then the kick and snare. Many of those hits fall between the eighth notes,
// so the chart uses 16 slots per bar. (The 3:55.9 release starts 0.028 s earlier; the 2023 remaster runs slower: bring-me-to-life-2023.js.)
export default {
  id: 'bring-me-to-life',
  bpm: 95, offset: -0.745,    // bar 0 begins before the file does, so that bar lines match the song
  duration: 83.5,
  hd: true, dark: true,
  unitsPerBeat: 6.2,
  countBeat: 4,
  mascot: 'raven', wide: [[84, 116], [120, 129]],
  shoes: [['#3a1230', '#ff3a5e'], ['#16244e', '#7ad0ff']],
  ui: { sole: ['#ff4a6e', '#5a0c2c'], sway: ['#7ac4ff', '#1a2c78'], foot: ['#ff7a94', '#8accff'], count: ['#b8d8ff', '#3a2c9a'], full: ['#a8d8ff', '#ff8aa4'] },
  sections: [
    { bar: 0,  theme: 'piano', name: 'MOONLIT PIANO' },
    { bar: 5,  theme: 'frost', name: 'FROZEN LAKE' },
    { bar: 9,  theme: 'gates', name: 'IRON GATES' },
    { bar: 13, theme: 'rain',  name: 'NIGHT RAIN' },
    { bar: 17, theme: 'clock', name: 'CLOCK TOWER' },
    { bar: 21, theme: 'beat', name: 'HEARTBEAT' },
    { bar: 25, theme: 'eye',   name: 'WIDE AWAKE' },
    { bar: 29, theme: 'roses', name: 'DARK ROSES' },
  ],
  stops: [{ beat: 82, len: 2, text: 'HUSH...' }],   // the band drops out from 0:51.0 until the chorus hits at 0:52.3
  endBeat: 129,
  // steps on the syllables of the voice before the chorus: second, foot, length of a held note. Measured from the voice alone; it sits a little behind the beat
  sung: [
    [10.67, 'L', 0.88], [11.94, 'R'], [12.22, 'L'], [12.905, 'R'], [13.54, 'L'], [14.155, 'R'], [14.76, 'L'], [15.09, 'R', 0.80],
    [16.6, 'L'], [16.945, 'R'], [17.3, 'L'], [17.915, 'R', 1.10], [20.69, 'L', 0.80], [21.73, 'R'], [22.3, 'L'], [22.95, 'R'], [23.92, 'L'], [24.25, 'R'], [24.83, 'L'], [25.48, 'R', 0.55],
    [26.73, 'L'], [27.15, 'R'], [27.42, 'L'], [28.045, 'R'], [28.685, 'L'], [29.285, 'R', 1.05], [31.775, 'L'], [32.12, 'R'], [32.45, 'L'], [33.08, 'R', 1.20],
    [36.68, 'R'], [37.175, 'L'], [37.5, 'R'], [38.13, 'L'], [38.74, 'R'], [39.39, 'L'], [40.02, 'R'], [40.97, 'L'],
    [41.88, 'R'], [42.225, 'L'], [42.57, 'R'], [43.17, 'L'], [44.1, 'R'], [44.415, 'L'], [45.14, 'R'], [45.59, 'L'], [46.15, 'R'], [47.3, 'L'], [48.37, 'R', 1.05],
  ],
  chart: [   // 16 slots per bar
    // MOONLIT PIANO - on the piano until the voice enters
    '................', '................',
    'L...R...L...R...', 'L...R.....L...R.',
    'L...R...........',
    // FROZEN LAKE - voice (see sung); piano or guitar steps only between the lines
    '................', '................',
    '................', 'L...R...........',
    // IRON GATES
    '................', '................',
    '................', '........L...R...',
    // NIGHT RAIN
    '................', '..L..R..L.......',
    '................', '................',
    // CLOCK TOWER - voice, then the full stop
    '................', '................',
    '................', '..L.R.L.........',
    // HEARTBEAT - chorus: kick, snare, kick, kick, snare
    'B...L..R..L.R...', 'L...R..L..R.L...',
    'R...L..R..L.R...', 'L..RL..R..L.R...',
    // WIDE AWAKE
    'B...L..R..L.R...', 'L...R..L..R.L...',
    'R...L..R..L.R...', 'L..RL..R..L.R...',
    // DARK ROSES - quiet bar, then the band returns
    'L..R..L..R..L...', 'B...R..L..R.L...',
    '.R..L..R..L.R...', '....B...........',
    '................',
  ],
};
