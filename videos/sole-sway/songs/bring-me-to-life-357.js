// Bring Me to Life, the other 3:57 master (3:57.20). Same 95 BPM and same steps as the
// 3:56 release, but the music starts 0.181 s later: measured on the official excerpt of a
// 3:57.20 release. Full-track beat data of CD copies (3:57.17) also points to a later start
// (about 0.25 s, but that data is only good to a few hundredths). The 3:57.29 release is
// only 0.03 s later than the 3:56 one and fits the normal file.
import song from './bring-me-to-life.js';
export default { ...song, offset: song.offset + 0.181 };
