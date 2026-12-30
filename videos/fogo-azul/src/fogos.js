// Base: cores, ruido, camada de luz e fogos de particulas. Tudo e funcao do tempo: o mesmo quadro sai sempre igual.
const W = 1080, H = 1920, PI = Math.PI, TAU = PI * 2; let COR = {};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => clamp((t - a) / (b - a)), sm = u => u * u * (3 - 2 * u);
const eOut = u => 1 - Math.pow(1 - u, 3), eIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, eBack = u => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
function h1(n, s = 0) { let x = Math.imul((n | 0) ^ Math.imul(s + 11, 0x9E3779B9), 0x85EBCA6B); x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE35); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
function n1(x, s = 0) { const i = Math.floor(x), f = sm(x - i); return lerp(h1(i, s), h1(i + 1, s), f) * 2 - 1; }
function n2(x, y, s = 0) { const i = Math.floor(x), j = Math.floor(y), f = sm(x - i), g = sm(y - j), k = (a, b) => h1(a + b * 5801, s); return lerp(lerp(k(i, j), k(i + 1, j), f), lerp(k(i, j + 1), k(i + 1, j + 1), f), g); }
const rgb = c => Array.isArray(c) ? c : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), css = (c, a = 1) => { const k = rgb(c); return `rgba(${k[0] | 0},${k[1] | 0},${k[2] | 0},${a})`; }, mix = (a, b, u) => { const p = rgb(a), q = rgb(b); return p.map((v, i) => lerp(v, q[i], u)); };
const lz = c => rgb(c).map(v => 255 * Math.pow(v / 255, 1.4)); // cor para luz somada: mais funda, para nao virar ciano nem rosa ao acumular
const BRANCO = [255, 255, 255], TELAS = {};
function tela(nome, w, h) { let k = TELAS[nome]; if (!k) { k = TELAS[nome] = document.createElement('canvas'); k.width = w; k.height = h; k.g = k.getContext('2d', { willReadFrequently: true }); } return k; }
function limpa(k) { const g = k.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, k.width, k.height); return g; }

// ponto de luz tingido (miolo claro, halo na cor)
const BRILHOS = new Map();
function brilho(cor, miolo = .6) {
  const c = rgb(cor).map(v => Math.round(v / 6) * 6), id = c.join() + miolo; let k = BRILHOS.get(id);
  if (!k) { k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, css(mix(c, BRANCO, miolo), 1)); r.addColorStop(.13, css(mix(c, BRANCO, miolo * .7), .95)); r.addColorStop(.26, css(c, .5)); r.addColorStop(.55, css(c, .12)); r.addColorStop(1, css(c, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); if (BRILHOS.size > 600) BRILHOS.clear(); BRILHOS.set(id, k); }
  return k;
}
function ponto(g, x, y, r, cor, a = 1, miolo = .6) { if (a <= .004 || r <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(brilho(cor, miolo), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }

// ---------- um estouro ----------
// tipo: 'crisantemo' (rastros longos), 'peonia' (bolas de luz), 'salgueiro' (cai devagar), 'anel'
function criar(o) {
  const e = { n: 260, R: 300, k: 2.2, queda: 46, vida: 3.4, cauda: .42, tipo: 'crisantemo', semente: 1, larg: 3.2, ...o }, S = []; const s = e.semente * 97;
  for (let i = 0; i < e.n; i++) {
    let z = 1 - 2 * (i + .5) / e.n, a = i * 2.399963 + h1(i, s) * .35; const r = Math.sqrt(1 - z * z); let x = Math.cos(a) * r, y = Math.sin(a) * r; if (e.tipo === 'anel') { x = Math.cos(i / e.n * TAU); y = Math.sin(i / e.n * TAU) * .42; z = Math.sin(i / e.n * TAU); }
    const v = (e.tipo === 'anel' ? 1 : .86 + .14 * h1(i, s + 1)) * (e.miolo && i % 5 === 0 ? .42 : 1);
    S.push({ x: x * v * (1 + z * .1), y: y * v * (1 + z * .1), z, vida: e.vida * (.72 + .28 * h1(i, s + 2)), f: h1(i, s + 3) * TAU, q: .8 + .4 * h1(i, s + 4), balde: i % 3, dentro: e.miolo && i % 5 === 0 });
  }
  e.cor = lz(e.cor); e.S = S; return e;
}
const alcance = (e, a) => a <= 0 ? 0 : 1 - Math.exp(-e.k * a), cai = (e, a) => a <= 0 ? 0 : e.queda * (a - (1 - Math.exp(-e.k * a)) / e.k) * 1.6;
function lugar(e, s, a) { return [e.x + s.x * e.R * alcance(e, a), e.y + s.y * e.R * alcance(e, a) + cai(e, a) * s.q]; }
// g: camada de luz; a: idade em segundos; op: forca; lava: 0..1 desbota para cinza-claro
function estourar(g, e, a, op = 1, lava = 0) {
  op *= e.forca || 1; if (a <= 0 || op <= .01) return; const cor = lava ? mix(e.cor, [196, 204, 222], lava) : rgb(e.cor), M = 9, cauda = Math.min(e.cauda, a); g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt';
  const nasce = seg(a, 0, .22) * (.10 + .90 * Math.pow(alcance(e, a), 1.7)), vis = s => { const u = a / s.vida; return u >= 1 ? 0 : Math.pow(1 - u, .75) * nasce; };
  if (cauda > .01) for (let b = 0; b < 3; b++) { const L = e.S.filter(s => s.balde === b && !s.dentro).map(s => [s, vis(s)]).filter(q => q[1] > .02); if (!L.length) continue; const ALT = L.reduce((p, q) => p + q[1], 0) / L.length;
    let ant = L.map(q => lugar(e, q[0], a)); for (let j = 1; j <= M; j++) { const pr = L.map(q => lugar(e, q[0], a - cauda * j / M)), u = (j - .5) / M; g.beginPath(); for (let i = 0; i < L.length; i++) { g.moveTo(ant[i][0], ant[i][1]); g.lineTo(pr[i][0], pr[i][1]); } g.strokeStyle = css(mix(cor, BRANCO, .22 * (1 - u) * (1 - lava)), Math.min(1, Math.pow(1 - u, 1.35) * 1.05 * op * ALT)); g.lineWidth = e.larg * (1 - u * .72); g.stroke(); ant = pr; } }
  for (const s of e.S) { const v = vis(s); if (v <= .02) continue; const p = lugar(e, s, a), pisca = 1 - .16 * (1 + Math.sin(s.f + a * 9)) * seg(a, .6, 1.4); ponto(g, p[0], p[1], (e.tipo === 'peonia' ? 21 : 15.5) * (1 + s.z * .22) * (.62 + .38 * v), s.dentro ? mix(cor, BRANCO, .35) : cor, v * pisca * op, .5 * (1 - seg(a, .1, 2.4) * .55)); }
  const c0 = Math.exp(-a * 3.2) * seg(a, 0, .16) * op; if (c0 > .02) ponto(g, e.x, e.y, e.R * .34, cor, c0 * .62, .5);
}
// foguete subindo antes do estouro
function subir(g, x, y0, y1, u, cor) { if (u <= 0 || u >= 1) return; g.globalCompositeOperation = 'lighter'; const f = k => [x + Math.sin(k * 5) * 7 * (1 - k), lerp(y0, y1, eOut(k))]; g.lineCap = 'round'; for (let j = 0; j < 12; j++) { const a = f(Math.max(0, u - j * .022)), b = f(Math.max(0, u - (j + 1) * .022)); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.strokeStyle = css(mix(cor, BRANCO, .45), (1 - j / 12) * .75 * (1 - u * .4)); g.lineWidth = 5 * (1 - j / 14); g.stroke(); } const p = f(u); ponto(g, p[0], p[1], 20, cor, 1, .8); }
// fumaca iluminada
let NUVEM; function nuvem() { if (NUVEM) return NUVEM; NUVEM = document.createElement('canvas'); NUVEM.width = NUVEM.height = 128; const g = NUVEM.getContext('2d'), I = g.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const d = Math.hypot(x - 64, y - 64) / 64, v = clamp((n2(x / 22, y / 22, 5) * .6 + n2(x / 10, y / 10, 6) * .3 + n2(x / 5, y / 5, 7) * .1) * 1.5 - .25) * Math.pow(clamp(1 - d), 1.3); const i = (y * 128 + x) * 4; I.data[i] = I.data[i + 1] = I.data[i + 2] = 255; I.data[i + 3] = 255 * v; } g.putImageData(I, 0, 0); return NUVEM; }
function fumaca(c, e, a, op = 1) { if (a <= .1 || op <= 0) return; const T = tela('fum', 270, 480), g = limpa(T), al = seg(a, .1, .9) * (1 - seg(a, 1.8, 4.6)) * op; if (al <= .01) return; g.scale(.25, .25); for (let i = 0; i < 12; i++) { const an = i * 2.4 + e.semente, r = e.R * (.25 + .5 * h1(i, e.semente + 40)) * alcance(e, a * .7), s = e.R * (.75 + .5 * h1(i, e.semente + 41)) * (.7 + .3 * alcance(e, a)); g.save(); g.translate(e.x + Math.cos(an) * r + a * 16, e.y + Math.sin(an) * r * .8 - a * 6); g.rotate(an + a * .05); g.globalAlpha = .5; g.drawImage(nuvem(), -s / 2, -s / 2, s, s); g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = css(mix(e.cor, [120, 130, 160], .45)); g.fillRect(0, 0, 270, 480); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .20 * al; c.imageSmoothingQuality = 'high'; c.drawImage(T, 0, 0, W, H); c.restore(); }
// halo: a camada de luz borrada e somada
function halo(c, L, f1 = .75, f2 = .5) { const A = tela('b1', 270, 480), a = limpa(A); a.imageSmoothingQuality = 'high'; a.filter = 'blur(5px)'; a.drawImage(L, 0, 0, 270, 480); const B = tela('b2', 135, 240), b = limpa(B); b.imageSmoothingQuality = 'high'; b.filter = 'blur(11px)'; b.drawImage(A, 0, 0, 135, 240); c.save(); c.globalCompositeOperation = 'lighter'; c.imageSmoothingQuality = 'high'; c.globalAlpha = 1; c.drawImage(L, 0, 0); c.globalAlpha = f1; c.drawImage(A, 0, 0, W, H); c.globalAlpha = f2; c.drawImage(B, 0, 0, W, H); c.drawImage(B, 0, 0, W, H); c.restore(); return A; }
