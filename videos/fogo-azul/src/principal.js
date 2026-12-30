// Monta o quadro n do video a partir da configuracao.
let CFG, FPS, N_QUADROS, TEXTOS = [], GRAO;
async function iniciar(cfg) {
  CFG = cfg; COR = cfg.cores; FPS = cfg.video.fps; const C = cfg.cena; N_QUADROS = Math.round(C[7].fim * FPS); CICLO = (N_QUADROS - 1) / FPS;
  await document.fonts.load('100px Titulo', 'AÇÃO'); await document.fonts.load('100px Rotulo', 'ação'); if (![...document.fonts].every(f => f.status === 'loaded')) throw new Error('A fonte nao carregou');
  prepararPraia(); prepararCenas(cfg); const cv = document.getElementById('c'); cv.width = W; cv.height = H; window.CTX = cv.getContext('2d', { alpha: false });
  GRAO = document.createElement('canvas'); GRAO.width = GRAO.height = 256; const g = GRAO.getContext('2d'), I = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = h1(i, 99) > .5 ? 255 : 0; I.data[i * 4] = I.data[i * 4 + 1] = I.data[i * 4 + 2] = v; I.data[i * 4 + 3] = 3.6 * h1(i, 98); } g.putImageData(I, 0, 0);
  C.forEach((k, i) => (k.texto || []).forEach(x => TEXTOS.push(prepararTexto(x, i, CTX))));
}
const fTit = s => `${s}px Titulo`, fRot = s => `${s}px Rotulo`;
function prepararTexto(x, i, c) { c.font = fTit(100); const m = Math.max(...x.linhas.map(l => c.measureText(l).width)), alto = x.lugar === 'alto', s = Math.min(alto ? 168 : 156, 872 / m * 100); return { ...x, cena: i, corpo: s, base: alto ? 302 + s * .74 : x.risco ? 1222 : 1238 }; }
function palavra(c, p, x, y, w, s, u, fonte) { // entra com um pulo curto; contorno escuro garante leitura sobre os fogos
  const k = 1 + .13 * Math.pow(1 - u, 2.2); c.save(); c.globalAlpha *= Math.min(1, u * 2); const mw = w * k / 2 + 2; c.translate(clamp(x + w / 2, 104 + mw, 976 - mw), y - s * .35); c.scale(k, k); c.font = fonte(s); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = css(COR.ceu, .86); c.lineWidth = s * .15; c.strokeText(p, 0, s * .35); c.fillStyle = COR.texto; c.fillText(p, 0, s * .35); c.restore(); }
function escrever(c, t, x) {
  if (t < x.entra || t >= x.sai) return; const s = x.corpo, alt = s * .90; c.save(); c.globalAlpha = 1 - seg(t, x.sai - .18, x.sai); c.font = fTit(s); let ord = 0;
  x.linhas.forEach((l, i) => { c.font = fTit(s); const ps = l.split(' '), esp = c.measureText(' ').width * 1.05, L = ps.map(p => c.measureText(p).width), tot = L.reduce((a, b) => a + b, 0) + esp * (ps.length - 1), y = x.base - (x.lugar === 'alto' ? 0 : (x.linhas.length - 1 - i) * alt); let px = CX - tot / 2;
    ps.forEach((p, j) => { const ini = (i > 0 && x.segunda_linha ? x.segunda_linha + j * .07 : x.entra + ord * .07), u = x.entra <= 0 ? 1 : seg(t, ini, ini + .16); ord++; if (u > 0) { palavra(c, p, px, y, L[j], s, u, fTit); if ((x.risco || []).includes(p)) { const r = eOut(seg(t, (x.entra <= 0 ? .1 : ini + .2), (x.entra <= 0 ? .1 : ini + .2) + .35)); if (r > 0) { c.save(); c.strokeStyle = COR.azul; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(px + 8, 1243); c.lineTo(px + 8 + (L[j] - 16) * r, 1243); c.stroke(); c.restore(); } } } px += L[j] + esp; }); });
  c.restore();
}
function rotulos(c, t) { const K = CFG.cena[6], sai = 1 - seg(t, CFG.cena[7].inicio - .2, CFG.cena[7].inicio); if (sai <= 0) return; c.save(); c.globalAlpha = sai; for (const b of BOLAS) { const u = seg(t, b.para, b.para + .18), v = seg(t, b.para + .12, b.para + .30); c.font = fTit(54); if (u > 0) palavra(c, b.nome, b.x - c.measureText(b.nome).width / 2, 922, c.measureText(b.nome).width, 54, u, fTit); if (v > 0) b.sentido.split(' ').forEach((p, j) => { c.font = fRot(60); const w = c.measureText(p).width; palavra(c, p, b.x - w / 2, 990 + j * 56, w, 60, v, fRot); }); }
  const a = K.aviso, u = seg(t, a.entra, a.entra + .2); if (u > 0) { c.font = fRot(46); const w = c.measureText(a.texto).width; palavra(c, a.texto, 976 - w, 1222, w, 46, u, fRot); } c.restore(); }
function camera(c, z, x = CX, y = CY) { c.translate(x, y); c.scale(z, z); c.translate(-x, -y); }
function quadro(n) { const ult = n === N_QUADROS - 1; desenhar(ult ? 0 : n / FPS, ult ? 0 : n, !ult); }
function desenhar(t, n, comTexto) {
  const c = CTX, C = C_, T = tela('luz', W, H), g = limpa(T), em = (i, folga = 0) => t >= C[i].inicio - 1e-9 && t < C[i].fim + folga; let depois = [], fundo = 1;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.fillStyle = COR.ceu; c.fillRect(0, 0, W, H);
  const a3 = C[2].inicio, zu = seg(t, a3, a3 + 1.25), Z = Math.exp(Math.log(26) * Math.pow(zu, 1.7)), some = 1 - sm(seg(zu, .55, .92)), SAI3 = C[2].fim - .55, volta = seg(t, SAI3, C[2].fim); // cena 3: a camera entra numa faisca
  const noPalco = !(t >= a3 && zu >= .92) || t >= SAI3; c.save();
  if (t >= a3 && t < SAI3) { camera(c, Z); camera(g, Z); c.globalAlpha = some; g.globalAlpha = some; } else if (t < C[0].fim + 3) camera(c, 1);
  if (noPalco) c.drawImage(CEU, 0, 0); if (t >= SAI3 && t < C[2].fim + .1) c.globalAlpha = 1;
  const luzes = fum => { if (t < C[2].inicio + .1 || t > C[7].inicio) ceuAzul(c, g, t, fum); if (t > C[1].inicio - .6 && t < C[2].inicio + 1.2) variados(c, g, t, fum); if (t > C[3].inicio - .7 && t < C[3].fim + .1) metais(c, g, t, fum); if (t > C[5].inicio - .1 && t < C[5].fim + .75) inteiro(c, g, t, fum); };
  if (noPalco) luzes(true); luzes(false); if (some < 1 && t < SAI3 && t >= a3) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.fillStyle = `rgba(0,0,0,${some})`; g.globalAlpha = 1; g.fillRect(0, 0, W, H); } g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  if (t >= a3 - .45 && t < a3 + 1.25) ponto(g, CX, CY, lerp(0, 22, seg(t, a3 - .45, a3)) * Math.min(Z, 15), lz(COR.azul), Math.min(1, 1.25 - zu * 1.1), .75);
  if (em(2, .1)) { passa(g, t, seg(t, a3 + .25, a3 + 1.7)); if (zu > .35) { c.restore(); c.save(); const s = Math.exp(Math.log(26) * (Math.pow(zu, 1.7) - 1)) * Math.exp(-3 * Math.pow(volta, 1.5)); c.save(); c.globalAlpha = 1; if (volta < 1) depois.push([dentro(c, g, t, s), 1]); c.restore(); } }
  if (em(3)) { const f = saleiro(c, g, t); if (f) depois.push([f, 1]); }
  if (em(4)) { fundo = lerp(1, .5, sm(seg(t, C[4].inicio, C[4].inicio + .5))) + .5 * sm(seg(t, C[4].fim - .5, C[4].fim)); depois.push([termometro(c, g, t), 1]); }
  if (t >= C[6].inicio && t < C[7].inicio + 1.3) roleta(g, t);
  g.globalAlpha = 1; const zoom = c.getTransform(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; const A = halo(c, T); c.setTransform(zoom);
  if (noPalco) { const M = tela('med', 6, 6), m = limpa(M); m.imageSmoothingQuality = 'high'; m.drawImage(A, 0, 60, 270, 260, 0, 0, 6, 6); const D = m.getImageData(0, 0, 6, 6).data, s = [0, 0, 0]; for (let i = 0; i < 144; i += 4) for (let k = 0; k < 3; k++) s[k] += D[i + k] * D[i + 3] / 255 / 36; const mx = Math.max(...s, 1), luz = s.map(v => v / mx * 255), forca = clamp(Math.sqrt(mx / 255) * 1.35);
    c.globalAlpha = t >= a3 && t < SAI3 ? some : 1; if (t >= SAI3 && t < C[2].fim) c.globalAlpha = volta; if (c.globalAlpha > .02) { if (c.globalAlpha < 1) { const P = tela('palco', W, H), p = limpa(P); mar(p, t, A); publico(p, t, luz, forca * fundo); const al = c.globalAlpha; c.globalAlpha = al; c.drawImage(P, 0, 0); } else { mar(c, t, A); publico(c, t, luz, forca * fundo); } } }
  c.restore(); for (const [f, al] of depois) if (f) { c.save(); if (al < 1) c.globalAlpha = al; f(); c.restore(); }
  if (t >= C[6].inicio && t < C[7].inicio) rotulos(c, t); if (comTexto) for (const x of TEXTOS) escrever(c, t, x);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; const ox = Math.floor(h1(n, 97) * 256), oy = Math.floor(h1(n, 96) * 256); for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) c.drawImage(GRAO, x, y);
}
function capa() { const K = CFG.capa, c = CTX; const t = K.quadro ?? .6; desenhar(t, 0, false); c.save(); const x = prepararTexto({ linhas: K.texto, entra: 0, sai: 99, risco: K.risco || [] }, 0, c); x.corpo = Math.min(210, x.corpo * 1.34); c.font = fTit(100); const m = Math.max(...K.texto.map(l => c.measureText(l).width)); x.corpo = Math.min(x.corpo, 872 / m * 100); x.base = 1236; escrever(c, 50, x); c.restore(); }
const dado = (tipo, q) => new Promise(r => document.getElementById('c').toBlob(b => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }, tipo, q));
const jpeg = () => dado('image/jpeg', .96), png = () => dado('image/png');
