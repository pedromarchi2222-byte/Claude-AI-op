// Utilidades, ruido e o "pincel": todo traco do video passa por traco().
const W = 1080, H = 1920, SEG = { x0: 100, x1: 980, y0: 270, y1: 1250 };
const PI = Math.PI, TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eOut = t => 1 - Math.pow(1 - t, 3), eIn = t => t * t * t;
const eIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eExpo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
const eBack = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const sm = t => t * t * (3 - 2 * t);
function hash(n) { let x = Math.imul((n | 0) ^ 0x9E3779B9, 0x85EBCA6B); x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE35); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
const h2 = (a, b) => hash(Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663));
function n1(x, s = 0) { const i = Math.floor(x), f = sm(x - i); return lerp(h2(i, s), h2(i + 1, s), f) * 2 - 1; }
function n2(x, y, s = 0) {
  const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j), k = Math.imul(j, 7919) + s * 104729;
  return lerp(lerp(h2(i, k), h2(i + 1, k), u), lerp(h2(i, k + 7919), h2(i + 1, k + 7919), u), v) * 2 - 1;
}
const fbm = (x, y, s = 0) => n2(x, y, s) * .55 + n2(x * 2.1, y * 2.1, s + 1) * .28 + n2(x * 4.3, y * 4.3, s + 2) * .17;

let COR = {}; // preenchido pela configuracao
function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
function cor(nome, a = 1) { const c = rgb(COR[nome]); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }
function mix(n1_, n2_, t, a = 1) { const p = rgb(COR[n1_]), q = rgb(COR[n2_]); return `rgba(${p.map((v, i) => Math.round(lerp(v, q[i], t))).join()},${a})`; }

function tela(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

let TREMOR = 0; // quadro do desenho (8 por segundo): o traco "respira"

// Catmull-Rom com amostragem densa
function curva(p, fecha = false, passo = 7) {
  const n = p.length, out = [];
  if (n < 2) return p.slice();
  const P = i => fecha ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  for (let i = 0; i < (fecha ? n : n - 1); i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    const k = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / passo));
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)));
    }
  }
  if (!fecha) out.push(p[n - 1].slice()); else out.push(out[0].slice());
  return out;
}
// Linha de pincel: largura variavel, pontas afinadas, leve tremor.
// o: {w, cor, a, rev (0..1 ja escrito), ini, fim (pontas), seed, reta, fecha, boil}
function traco(c, pts, o = {}) {
  const w = o.w ?? 5, rev = o.rev ?? 1; if (rev <= 0) return;
  let q = o.reta ? densa(pts, o.fecha) : curva(pts, o.fecha);
  const s = (o.seed ?? 1) * 131 + (o.boil === 0 ? 0 : (TREMOR % 4) * 17), amp = o.boil ?? 1;
  const L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const tot = L[L.length - 1] || 1, lim = tot * rev, ini = o.ini ?? .12, fim = o.fim ?? .3;
  const e = [], d = []; let ux = 0, uy = 0;
  for (let i = 0; i < q.length; i++) {
    let x = q[i][0], y = q[i][1], l = L[i], corta = false;
    if (l > lim) { if (i === 0) break; const f = (lim - L[i - 1]) / (L[i] - L[i - 1] || 1); x = lerp(q[i - 1][0], x, f); y = lerp(q[i - 1][1], y, f); l = lim; corta = true; }
    const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (m > 1e-6) { ux = (b[0] - a[0]) / m; uy = (b[1] - a[1]) / m; }
    const t = l / lim;
    let k = Math.min(1, Math.pow(t / ini + .08, .6)) * Math.min(1, Math.pow((1 - t) / fim + .05, .75));
    if (o.fecha) k = .75 + .25 * Math.sin(t * TAU * 2 + s);
    const r = w * .5 * k * (1 + .28 * n1(l / 34, s)), dx = n1(l / 45, s + 5) * amp * 1.1, dy = n1(l / 45, s + 9) * amp * 1.1;
    e.push([x + dx - uy * r, y + dy + ux * r]); d.push([x + dx + uy * r, y + dy - ux * r]);
    if (corta) break;
  }
  if (e.length < 2) return;
  c.beginPath(); c.moveTo(e[0][0], e[0][1]);
  for (let i = 1; i < e.length; i++) c.lineTo(e[i][0], e[i][1]);
  for (let i = d.length - 1; i >= 0; i--) c.lineTo(d[i][0], d[i][1]);
  c.closePath(); c.fillStyle = typeof o.cor === 'string' ? o.cor : cor('tinta', o.a ?? 1); c.fill();
}
function densa(p, fecha, passo = 9) {
  const out = [], n = p.length;
  for (let i = 0; i < (fecha ? n : n - 1); i++) { const a = p[i], b = p[(i + 1) % n], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / passo)); for (let j = 0; j < k; j++) out.push([lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)]); }
  out.push((fecha ? p[0] : p[n - 1]).slice()); return out;
}
function mancha(c, pts, fill, reta) { // area preenchida
  const q = reta ? pts : curva(pts, true); c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill();
}
function forma(c, pts, fill, o = {}) { if (fill) mancha(c, pts, fill, o.reta); if (o.w !== 0) traco(c, pts, { w: 4, fecha: true, ...o }); }
function elipse(x, y, rx, ry = rx, rot = 0, n = 14) { const p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; const X = Math.cos(a) * rx, Y = Math.sin(a) * ry; p.push([x + X * Math.cos(rot) - Y * Math.sin(rot), y + X * Math.sin(rot) + Y * Math.cos(rot)]); } return p; }
const vermelho = (a = 1) => cor('destaque', a), tinta = (a = 1) => cor('tinta', a), papel = (a = 1) => cor('fundo', a);
const claro = () => { const c = rgb(COR.fundo); return `rgb(${c.map(v => Math.round(lerp(v, 255, .55))).join()})`; };
const pele = () => mix('fundo', 'destaque', .1);
function em(c, x, y, s, r, f) { c.save(); c.translate(x, y); if (r) c.rotate(r); if (Array.isArray(s)) c.scale(s[0], s[1]); else if (s !== 1) c.scale(s, s); f(c); c.restore(); }
