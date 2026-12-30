// Ceu, mar, areia e publico: tudo generico e em silhueta. As ondas e o balanco fecham o ciclo com a duracao do video.
const HOR = 1392; let CICLO = 36; // horizonte; segundos do ciclo
const onda = (tau, k, f = 0) => Math.sin(TAU * k * tau / CICLO + f); // k inteiro = volta igual no fim
let CEU, MORROS;
function prepararPraia() {
  CEU = document.createElement('canvas'); CEU.width = W; CEU.height = H; let g = CEU.getContext('2d'); g.fillStyle = COR.ceu; g.fillRect(0, 0, W, H);
  const r = g.createLinearGradient(0, 900, 0, HOR); r.addColorStop(0, css(mix(COR.ceu, COR.azul, .11), 0)); r.addColorStop(1, css(mix(COR.ceu, COR.azul, .11), 1)); g.fillStyle = r; g.fillRect(0, 900, W, HOR - 900);
  for (let i = 0; i < 150; i++) { const x = h1(i, 1) * W, y = Math.pow(h1(i, 2), 1.3) * 1250, s = .7 + 1.1 * Math.pow(h1(i, 3), 3); g.fillStyle = `rgba(200,215,255,${.12 + .4 * Math.pow(h1(i, 4), 2)})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  MORROS = document.createElement('canvas'); MORROS.width = W; MORROS.height = 260; g = MORROS.getContext('2d'); const morro = (cor, base, alt, s, esc) => { g.fillStyle = cor; g.beginPath(); g.moveTo(0, 260); for (let x = 0; x <= W; x += 6) g.lineTo(x, 260 - base - alt * Math.pow(clamp(.5 + .5 * n1(x / esc + s, s)), 1.4) - 3 * n1(x / 16, s + 3)); g.lineTo(W, 260); g.fill(); };
  morro(css(mix(COR.ceu, COR.azul, .075)), 14, 130, 8, 300); morro(css(mix(COR.ceu, [0, 0, 0], .35)), 4, 74, 21, 210);
  for (let i = 0; i < 46; i++) { const x = h1(i, 60) * W, y = 254 - h1(i, 61) * 13; g.fillStyle = `rgba(255,220,160,${.25 + .4 * h1(i, 62)})`; g.fillRect(x, y, 2, 2); }
}
// pessoa de costas; (x, y) = base do pescoco
function pessoa(c, x, y, s, p, tau) {
  const bal = onda(tau, 5 + p.i % 4, p.f) * 5 + onda(tau, 11 + p.i % 3, p.f * 2) * 2; c.save(); c.translate(x + bal * s, y + Math.abs(onda(tau, 9 + p.i % 5, p.f)) * -4 * s); c.scale(s * (p.flip ? -1 : 1), s); c.rotate(bal * .003); const o = p.omb; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.ellipse(p.inc * 4, -52, 27, 34, p.inc * .1, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-13, -30); c.lineTo(13, -30); c.quadraticCurveTo(14, 2, o * .62, 8); c.quadraticCurveTo(o, 14, o + 5, 52); c.lineTo(o - 8 + p.quad, 200); c.lineTo(o + p.quad, 700); c.lineTo(-o - p.quad, 700); c.lineTo(-o + 8 - p.quad, 200); c.lineTo(-o - 5, 52); c.quadraticCurveTo(-o, 14, -o * .62, 8); c.quadraticCurveTo(-14, 2, -13, -30); c.fill();
  if (p.cab === 1) { c.beginPath(); c.ellipse(0, -46, 32, 40, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-31, -50); c.quadraticCurveTo(-40, 20, -30, 74); c.quadraticCurveTo(0, 88, 30, 74); c.quadraticCurveTo(40, 20, 31, -50); c.fill(); }
  if (p.cab === 2) { c.beginPath(); c.arc(4, -94, 16, 0, TAU); c.fill(); }
  if (p.cab === 3) { for (let k = 0; k < 13; k++) { const a = PI * .86 + k / 12 * PI * 1.28; c.beginPath(); c.arc(Math.cos(a) * 34, -58 + Math.sin(a) * 34, 15, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, -58, 36, 0, TAU); c.fill(); }
  if (p.cab === 4) { c.beginPath(); c.ellipse(0, -66, 46, 9, -.05, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, -76, 27, 20, 0, 0, TAU); c.fill(); }
  const braco = (l, cot, mao, larg = 25) => { c.lineWidth = larg; c.beginPath(); c.moveTo(l * (o - 8), 26); c.quadraticCurveTo(...cot, ...mao); c.stroke(); c.beginPath(); c.arc(...mao, larg * .56, 0, TAU); c.fill(); };
  if (p.braco === 1) { braco(1, [o + 34, 0], [o * .55 + 8, -112]); c.fillRect(o * .55 - 10, -168, 36, 58); }
  if (p.braco === 2) { const e = onda(tau, 13, p.f) * 7; braco(1, [o + 26, -30], [o + 30 + e, -140]); braco(-1, [-o - 26, -30], [-o - 30 + e, -140]); }
  if (p.braco === 3) braco(1, [o + 32, -26], [o + 12 + onda(tau, 10, p.f) * 6, -150]);
  if (p.braco === 4) { c.beginPath(); c.ellipse(0, -118, 21, 25, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-26, -88); c.quadraticCurveTo(0, -100, 26, -88); c.lineTo(34, -20); c.lineTo(-34, -20); c.fill(); c.lineWidth = 15; for (const l of [-1, 1]) { c.beginPath(); c.moveTo(l * 22, -80); c.quadraticCurveTo(l * 46, -100, l * (44 + onda(tau, 12, p.f) * 4), -150); c.stroke(); c.beginPath(); c.moveTo(l * 24, -26); c.quadraticCurveTo(l * 36, 10, l * 26, 52); c.stroke(); } }
  if (p.braco === 5) { c.lineWidth = 25; c.beginPath(); c.moveTo(o - 8, 26); c.quadraticCurveTo(o + 40, 50, o + 84, 34); c.stroke(); }
  c.restore();
}
const TIPOS = [[1, 0, 62], [0, 1, 74], [3, 0, 64], [0, 3, 76], [2, 5, 60], [0, 0, 74], [1, 2, 60], [4, 0, 72], [0, 4, 76], [3, 1, 62], [0, 2, 74], [1, 5, 62], [0, 0, 76], [2, 3, 60]];
const GENTE = [[.56, 1652, 12, 40, 91], [.90, 1790, 8, 40, 143]].map(([s, y, n, x0, dx], f) => [...Array(n)].map((_, i) => { const q = TIPOS[(i * 3 + f * 5) % TIPOS.length], id = f * 20 + i; return { i: id, x: x0 + i * dx + (h1(id, 70) - .5) * 34, y: y + (h1(id, 71) - .5) * 46, s: s * (.92 + .16 * h1(id, 72)), cab: q[0], braco: q[1], omb: q[2], quad: q[0] === 1 || q[0] === 2 ? 6 : 0, f: h1(id, 73) * TAU, inc: h1(id, 74) - .5, flip: h1(id, 75) > .5 }; }));
function publico(c, tau, luz, forca) { // contorno aceso pela luz dos fogos, corpo escuro por cima
  GENTE.forEach((L, f) => { const esc = css(mix(COR.ceu, [0, 0, 0], .30 + f * .35)); for (const p of L) { const pinta = (cor, dx, dy) => { c.fillStyle = c.strokeStyle = cor; pessoa(c, p.x + dx, p.y + dy, p.s, p, tau); }; pinta(css(mix(COR.ceu, luz, .16 + .78 * forca)), 0, -3.2); pinta(esc, 0, 1.2);
    if (p.braco === 1) { const bal = onda(tau, 5 + p.i % 4, p.f) * 5 + onda(tau, 11 + p.i % 3, p.f * 2) * 2, y = p.y - Math.abs(onda(tau, 9 + p.i % 5, p.f)) * 4 * p.s, m = p.flip ? -1 : 1; c.fillStyle = css(mix([26, 34, 62], luz, .25 + .4 * forca)); c.fillRect(p.x + bal * p.s + m * (p.omb * .55 + 8) * p.s - 14 * p.s, y - 163 * p.s, 28 * p.s, 47 * p.s); } } });
}
// A = camada de luz reduzida (270x480), refletida na agua
function mar(c, tau, A) {
  c.fillStyle = css(mix(COR.ceu, [0, 0, 0], .28)); c.fillRect(0, HOR, W, H - HOR); c.drawImage(MORROS, 0, HOR - 254);
  c.save(); c.globalCompositeOperation = 'lighter'; c.beginPath(); c.rect(0, HOR + 2, W, 210); c.clip(); for (let d = 2; d < 205; d += 4) { const p = d / 205, sy = (HOR - 40 - d * 5.2) / 4, dx = Math.sin(d * .55 / (1 + p) + TAU * 14 * tau / CICLO) * (5 + 26 * p) + Math.sin(d * .21 - TAU * 9 * tau / CICLO) * (3 + 14 * p), cr = .55 + .45 * Math.sin(d * .9 / (1 + p * 1.6) - TAU * 22 * tau / CICLO); c.globalAlpha = (1 - .45 * p) * (.35 + .65 * cr); for (let r = 0; r < 2; r++) c.drawImage(A, 0, Math.max(0, sy), 270, 3, dx - 30, HOR + d, W + 60, 4.4); } c.restore();
  c.strokeStyle = 'rgba(190,210,255,.10)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = -10; x <= W + 10; x += 18) c.lineTo(x, 1560 + k * 19 + 7 * n1(x / 130 + k * 9, 30 + k) + 5 * onda(tau, 6, k * 2 + x / 260)); c.stroke(); }
}
