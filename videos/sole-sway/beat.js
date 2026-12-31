// tempo map: song.beats holds the measured time of every beat (for songs that speed up and slow down)
export function beatAt(song, t) {
  const B = song.beats; if (!B) return (t - song.offset) / (60 / song.bpm); const n = B.length - 1;
  if (t <= B[0]) return (t - B[0]) / (B[1] - B[0]); if (t >= B[n]) return n + (t - B[n]) / (B[n] - B[n - 1]);
  let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (B[m] <= t) a = m; else b = m; } return a + (t - B[a]) / (B[b] - B[a]);
}
