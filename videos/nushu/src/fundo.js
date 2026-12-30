// Papel antigo + paisagem de aguada (decoracao fora da area segura)
let PAPEL, GRAO, SERRAS = [], BAMBU;
function prepararFundo() {
  const e = 4, w = W / e, h = H / e, p = tela(w, h), g = p.getContext('2d'), im = g.createImageData(w, h), c = rgb(COR.fundo);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = fbm(x / 60, y / 60, 21), m = fbm(x / 14, y / 14, 25), bx = Math.min(x, w - x) / w, by = Math.min(y, h - y) / h;
    const borda = clamp(1 - Math.min(bx * 7, by * 9)) * (.6 + .5 * n), k = 1 + n * .012 + m * .010, i = (y * w + x) * 4;
    im.data[i] = c[0] * k - borda * 9; im.data[i + 1] = c[1] * k - borda * 15; im.data[i + 2] = c[2] * k - borda * 26; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); PAPEL = tela(W, H); const q = PAPEL.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(p, 0, 0, W, H);
  for (let i = 0; i < 2600; i++) { // fibras
    const x = hash(i * 5) * W, y = hash(i * 5 + 1) * H, a = hash(i * 5 + 2) * PI, l = 5 + hash(i * 5 + 3) * 22; q.strokeStyle = hash(i * 5 + 4) > .5 ? 'rgba(120,85,45,.055)' : 'rgba(255,255,255,.16)'; q.lineWidth = 1;
    q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(a) * l * .5 + 3, y + Math.sin(a) * l * .5 - 3, x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke();
  }
  GRAO = tela(W, H); const r = GRAO.getContext('2d'), gi = r.createImageData(W, H); // graos claros por cima da tinta
  for (let i = 0; i < W * H; i++) { const v = hash(i * 3 + 7); gi.data[i * 4] = c[0]; gi.data[i * 4 + 1] = c[1]; gi.data[i * 4 + 2] = c[2]; gi.data[i * 4 + 3] = v > .93 ? 34 : v > .6 ? 9 : 0; }
  r.putImageData(gi, 0, 0);
  const defs = [[1395, 210, .15, 41, 150], [1480, 250, .20, 57, 190], [1600, 230, .30, 73, 240]];
  defs.forEach(([base, alt, a, sd, larg], k) => {
    const S = tela(1500, 760), s = S.getContext('2d'), y0 = 330, pts = []; const pk = [];
    for (let i = 0; i < 13; i++) pk.push([i * 122 + h2(sd, i) * 70 - 40, larg * (.45 + .5 * h2(sd + 1, i)), alt * (.25 + .75 * h2(sd + 2, i))]);
    for (let x = 0; x <= 1500; x += 5) { let v = 0; for (const [cx, l, A] of pk) { const d = Math.abs(x - cx) / (l * .62); if (d < 1) v = Math.max(v, A * Math.pow(1 - Math.pow(d, 2.4), .8)); } pts.push([x, y0 - v - n1(x / 22, sd) * 6 - n1(x / 7, sd + 3) * 2.2]); }
    const gr = s.createLinearGradient(0, y0 - alt, 0, y0 + 90); gr.addColorStop(0, tinta(a)); gr.addColorStop(.55, tinta(a * .45)); gr.addColorStop(1, tinta(0));
    s.beginPath(); s.moveTo(0, y0 + 90); pts.forEach(p => s.lineTo(p[0], p[1])); s.lineTo(1500, y0 + 90); s.closePath(); s.fillStyle = gr; s.fill();
    traco(s, pts.filter((_, i) => i % 4 === 0), { w: 2.6 + k * .8, a: a * 1.5, seed: sd, boil: 0 });
    for (let i = 0; i < 60; i++) { const j = 20 + h2(sd + 4, i) * 260 | 0, p = pts[j], d = 14 + h2(sd + 5, i) * 90; if (p[1] + d < y0) traco(s, [[p[0], p[1] + d * .35], [p[0] - 5, p[1] + d * .6], [p[0] - 12, p[1] + d]], { w: 2.4, a: a * .55, seed: i, boil: 0 }); }
    SERRAS.push({ S, y: base - y0, amp: 14 + k * 16 });
  });
}
const fase = t => t / ((N_QUADROS - 1) / FPS) * TAU; // o ultimo quadro cai na mesma fase do primeiro
function fundo(c, t, o = {}) {
  c.drawImage(PAPEL, 0, 0);
  const f = fase(t);
  SERRAS.forEach((s, k) => c.drawImage(s.S, -210 + Math.sin(f + k * .7) * s.amp, s.y));
  for (let i = 0; i < 26; i++) { // agua
    const y = 1665 + i * 9.6 + h2(i, 5) * 8, x = 540 + (h2(i, 6) - .5) * 980 + Math.sin(f * 2 + i) * 16, l = 40 + h2(i, 7) * 190;
    traco(c, [[x - l, y], [x, y - 2 + 3 * Math.sin(f * 3 + i * 2)], [x + l, y]], { w: 2.4, a: .16, seed: i, ini: .4, fim: .5, boil: 0 });
  }
  // barquinho ao longe
  em(c, 300 + Math.sin(f) * 26, 1740 + Math.sin(f * 5) * 2, 1, Math.sin(f * 4) * .02, g => { mancha(g, [[-70, -6], [-30, 6], [30, 6], [72, -8], [34, 14], [-34, 14]], tinta(.38)); traco(g, [[-20, 2], [-14, -26], [14, -26], [20, 2]], { w: 5, a: .34, boil: 0 }); traco(g, [[40, 0], [58, -46], [70, 30]], { w: 2.5, a: .3, boil: 0, reta: 1 }); });
  // galhos de bambu no alto, fora da area segura
  const v = Math.sin(f * 4) * .02 + Math.sin(f * 7) * .012;
  for (const [x, y, r, e] of [[-30, 40, .35, 1], [1110, -10, 2.55, 1.05]]) em(c, x, y, e, r + v, g => {
    traco(g, [[0, 0], [150, 12], [330, 48]], { w: 7, a: .2, boil: 0, ini: .02 });
    for (let i = 0; i < 13; i++) { const u = 60 + i * 21, a = (i % 2 ? .9 : -.55) + h2(i, 30) * .5 + v * 3, l = 66 + h2(i, 31) * 46, bx = u, by = 6 + u * u / 2600; const dx = Math.cos(a), dy = Math.sin(a); mancha(g, [[bx, by], [bx + dx * l * .35 - dy * 8, by + dy * l * .35 + dx * 8], [bx + dx * l, by + dy * l], [bx + dx * l * .35 + dy * 7, by + dy * l * .35 - dx * 7]], tinta(.15 + .08 * h2(i, 32))); }
  });
}
