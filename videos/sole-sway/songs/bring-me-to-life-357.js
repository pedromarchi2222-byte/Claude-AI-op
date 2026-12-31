// Bring Me to Life, original CD master of "Fallen" (3:57.17), listed as 3:57.
// Same 95 BPM and same steps as the 3:56 release, but the music starts later:
// 0.18 s (preview of a 3:57.20 digital release) to 0.29 s (full-track beat data
// of lossless CD copies). 0.22 s is used. The other 3:57 release (3:57.29) is only
// 0.03 s later than the 3:56 one and fits the normal file.
import song from './bring-me-to-life.js';
export default { ...song, offset: song.offset + 0.22 };
