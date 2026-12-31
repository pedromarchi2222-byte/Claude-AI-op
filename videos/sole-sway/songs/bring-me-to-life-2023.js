// The 2023 remaster of the same recording: runs 0.125 % slower (94.88 BPM) and starts 53 ms later, so it drifts to 157 ms late by 1:23.
import song from './bring-me-to-life.js';
export default { ...song, bpm: 95 / 1.00125, offset: -0.769 * 1.00125 + 0.0535 };
