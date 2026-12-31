// Timing data only (beat clock, section lengths, step chart). No audio, melody or lyrics of the song are stored here.
// Beat clock measured on the version Instagram plays (3:57.29), from 0:00 to 1:23: exactly 95 BPM, chorus at 0:52.3.
// Steps sit on the hits of the recording: piano accents, then kick, snare and guitar. Many of those fall between the eighth notes,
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
  chart: [   // 16 slots per bar
    // MOONLIT PIANO - on the piano accents
    '................', '................',
    'L...R...L...R...', 'L...R.....L...R.',
    'L...R...l=======',
    // FROZEN LAKE
    'R...L.....R...L.', 'R...L...R...L...',
    'R...L.....R...L.', 'R...L...R...L.R.',
    // IRON GATES
    'L...R.....L...R.', 'L...R...L...R...',
    'L...R.....L...R.', 'L...R...L.R.L.R.',
    // NIGHT RAIN - on the kick, snare and guitar hits (two-bar groove)
    '.L..R...L.R.L..R', '..L..R..L..R..L.',
    '.R..L...R.L.R..L', '..R..L..R..L..R.',
    // CLOCK TOWER - same groove, then the full stop
    '.L..R...L.R.L..R', '..L..R..L..R..L.',
    '.R..L...R.L.R..L', '..R.L.R.........',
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
