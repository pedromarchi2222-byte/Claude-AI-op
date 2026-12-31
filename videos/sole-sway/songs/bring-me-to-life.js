// Timing data only (beat clock, section lengths, step chart). No audio, melody or lyrics of the song are stored here.
// Beat clock measured from official excerpts of the album version (3:55.9): exactly 95 BPM, chorus at 0:52.28.
//  - 0:38 to 1:29 measured from the drums and guitars in four excerpts (hits within a few ms of the clock)
//  - 0:00 to 0:38: whole-track beat data from AcousticBrainz follows the same clock
// The 2023 remaster runs 0.125 % slower and starts 53 ms later: see bring-me-to-life-2023.js.
export default {
  id: 'bring-me-to-life',
  bpm: 95, offset: -0.769,    // bar 0 begins before the file does, so that bar lines match the song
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
  chart: [
    // MOONLIT PIANO - quiet piano
    '........', '........', 'L...R...', 'L...R.L.', 'R.L.R.L.',
    // FROZEN LAKE
    'R.L.R...', 'L.R.LRL.', 'R.L.R.L.', 'r===L.R.',
    // IRON GATES
    'L.R.L.R.', 'L.RLR.L.', 'R.L.R.L.', 'R.L.R.B.',
    // NIGHT RAIN - guitars
    'L.RL.RL.', 'R.LR.LR.', 'L.R.LRLR', 'LR..LRLR',
    // CLOCK TOWER - guitar riff, then the full stop
    '.LR.LRL.', 'RL..RLRL', '.RL.RLR.', 'LRLR....',
    // HEARTBEAT - chorus
    'B.LRLRL.', 'R.L.RLR.', 'L.RLRLR.', 'L.RL.RL.',
    // WIDE AWAKE
    'B.L.RLRL', '.RL..RLR', 'L.RLRLR.', 'L.R.LRLR',
    // DARK ROSES - one quiet bar, then the band returns
    'l===..R.', 'B.LR.LRL', 'R.L.RLR.', '..B.....',
    '........',
  ],
};
