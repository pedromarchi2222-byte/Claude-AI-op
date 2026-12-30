// Monta o quadro n do video a partir da configuracao.
let CFG, FPS, N_QUADROS, T_ATUAL = 0, TEXTOS = [];
const ORIG = [3, 3, 5, 5, 7, 5, 5, 5, 4]; // duracoes do roteiro, base das animacoes
async function iniciar(cfg) {
  CFG = cfg; COR = cfg.cores; FPS = cfg.video.fps; const C = cfg.cena; N_QUADROS = Math.round(C[C.length - 1].fim * FPS);
  const cp = s => parseInt(s.replace(/^U\+/i, ''), 16), a = cp(cfg.sinais.mulher), b = cp(cfg.sinais.escrita);
  await document.fonts.load('100px Nushu', String.fromCodePoint(a, b)); await document.fonts.load('100px Titulo', 'AÇÃO');
  if (!document.fonts.check('100px Nushu', String.fromCodePoint(a, b)) || ![...document.fonts].every(f => f.status === 'loaded')) throw new Error('A fonte Noto Sans Nushu nao carregou');
  prepararSinal('mulher', a); prepararSinal('escrita', b); prepararFundo(); prepararCenas();
  const cv = document.getElementById('c'); cv.width = W; cv.height = H; window.CTX = cv.getContext('2d');
  C.forEach((k, i) => (k.texto || []).forEach(t => TEXTOS.push(prepararTexto(t, i, CTX))));
}
// ---------- textos ----------
const fTit = s => `${s}px Titulo`;
function prepararTexto(t, i, c) {
  let max = i === 1 ? 128 : 116; const L = t.linhas, larg = t.sinal ? 400 : 872; c.font = fTit(100); if (t.sinal) max = 112;
  const m = Math.max(...L.map(l => c.measureText(l).width + 5 * (l.split(' ').length - 1))); const s = Math.min(max, 100 * larg / m); c.font = fTit(s); const desce = Math.max(...L.map((l, j) => c.measureText(l).actualBoundingBoxDescent - (L.length - 1 - j) * s * .98));
  return { ...t, cena: i, corpo: s, larg: m * s / 100, base: Math.min(1238 - s * .05, 1244 - desce) };
}
function escreverTexto(c, t, x) {
  if (t < x.entra || t >= x.sai) return; const s = x.corpo, L = x.linhas, alt = s * .98; const cx = x.sinal ? X8[x.sinal === 'mulher' ? 0 : 1] : 540;
  const base = x.sinal ? 1120 : (x.cena === 1 ? 1172 : x.base); let ord = 0; const quente = x.entra <= 0; // no quadro 0 o texto ja esta inteiro
  c.save(); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; const sai = seg(t, x.sai - .16, x.sai); c.globalAlpha = 1 - sai;
  L.forEach((l, i) => { c.font = fTit(s); const ps = l.split(' '), esp = c.measureText(' ').width + s * .05, tot = c.measureText(l).width + s * .05 * (ps.length - 1); let px = cx - tot / 2; const y = base - (L.length - 1 - i) * alt; let primeiro = null, fimV = 0, tv = 0;
    ps.forEach((p, j) => { const w = c.measureText(p).width, ini = (i === 1 && x.segunda_linha ? x.segunda_linha + j * .07 : x.entra + ord * .06); ord++; const u = quente ? 1 : seg(t, ini, ini + .15); const ver = x.sinal || (x.vermelho || []).includes(p);
      if (u > 0) { const bat = ver && !x.sinal ? t - (quente ? .12 : ini + .42) : -1, k = 1 + .28 * Math.pow(1 - u, 2.2) + (bat > 0 ? .075 * Math.exp(-bat * 7) * Math.sin(Math.min(bat * 16, PI * 3)) : 0); /* a palavra em vermelho da um pulo */ c.save(); c.globalAlpha *= Math.min(1, u * 2.2); const mw = w * k / 2 + s * .05, lim = x.sinal ? [cx - 200, cx + 235] : [100, 980], yy = Math.min(y - s * .33, 1246 - (x.cena === 1 ? 0 : (s * .33 + 1244 - x.base) * k)); c.translate(clamp(px + w / 2, Math.max(100, lim[0]) + mw, Math.min(980, lim[1]) - mw), k > 1.001 ? yy : y - s * .33); /* a palavra nunca sai da area segura */ c.rotate((1 - u) * -.035); c.scale(k, k); c.font = fTit(s); c.lineJoin = 'round'; c.strokeStyle = papel(.92); c.lineWidth = s * .13; c.strokeText(p, -w / 2, s * .33); c.fillStyle = ver ? vermelho() : tinta(); c.fillText(p, -w / 2, s * .33); c.restore(); }
      if (ver && !x.sinal) { if (primeiro === null) { primeiro = px; tv = ini; } fimV = px + w; } px += w + esp; });
    if (primeiro !== null) { const r0 = quente ? .12 : tv + .22, r = seg(t, r0, r0 + .3); if (r) traco(c, [[primeiro - 6, y + s * .085], [lerp(primeiro, fimV, .5), y + s * .04], [Math.min(fimV + 10, 970), y + s * .07]], { w: 13, cor: vermelho(), rev: eOut(r), ini: .04, fim: .3 }); } });
  c.restore();
}
// ---------- contador ----------
function contador(c, t) {
  const K = CFG.contador; if (t < K.comeca || t > CFG.cena[8].inicio + .3) return; const v = clamp((K.zera - t) / (K.zera - K.comeca)), n = Math.ceil(v * K.de - 1e-6), en = eBack(seg(t, K.comeca, K.comeca + .3)), sai = seg(t, CFG.cena[8].inicio, CFG.cena[8].inicio + .3), z = t > K.zera ? Math.exp(-(t - K.zera) * 5) : 0;
  em(c, 902, 350, (en + z * .13) * (1 - sai), 0, g => { mancha(g, elipse(0, 0, 60, 60), papel(.94)); traco(g, elipse(0, 0, 60, 60, 0, 20), { w: 3, a: .28, fecha: true, boil: .5 });
    if (v > 0) { const p = [], m = Math.max(3, Math.ceil(40 * v)); for (let i = 0; i <= m; i++) { const a = -PI / 2 + TAU * (1 - v) + i / m * TAU * v; p.push([Math.cos(a) * 60, Math.sin(a) * 60]); } traco(g, p, { w: 11, cor: vermelho(), ini: .02, fim: .05, boil: .5 }); } else traco(g, elipse(0, 0, 60, 60, 0, 20), { w: 9, cor: vermelho(), fecha: true });
    g.font = fTit(66); g.textAlign = 'center'; g.fillStyle = n > 0 ? tinta() : vermelho(); g.fillText(String(n), -3, 22); });
}
// ---------- transicao: a cena nova entra como aguada ----------
let CAMPO_T;
function aguada(c, u, desenha) {
  if (u >= 1) return desenha(c); const B = tela_('trans', W, H), b = B.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(0, 0, W, H); desenha(b);
  const w = 270, h = 480, M = tela_('tmask', w, h), m = M.getContext('2d'), I = m.createImageData(w, h); if (!CAMPO_T) { CAMPO_T = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) CAMPO_T[y * w + x] = x / w * .6 + (1 - y / h) * .25 + fbm(x / 60, y / 60, 77) * .24 + fbm(x / 9, y / 9, 79) * .05 + .12; } for (let i = 0; i < w * h; i++) I.data[i * 4 + 3] = 255 * clamp((u * 1.35 - CAMPO_T[i]) / .05); m.putImageData(I, 0, 0);
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'destination-in'; b.imageSmoothingQuality = 'high'; b.drawImage(M, 0, 0, W, H); c.drawImage(B, 0, 0);
}
function quadro(n) {
  const ult = n === N_QUADROS - 1, t = n / FPS, c = CTX, C = CFG.cena; T_ATUAL = t; TREMOR = Math.floor(t * 8);
  let i = C.findIndex(k => t < k.fim - 1e-9); if (i < 0) i = C.length - 1; const k = C[i], dur = k.fim - k.inicio, u = (t - k.inicio) * ORIG[i] / dur;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const F = g => fundo(g, T_ATUAL);
  if (i === 0 || i === 1) { const z = i === 0 ? zoom1(u) : lerp(zoom1(3), 1, eIO(seg(u, 0, .55))); c.save(); c.translate(540, YB); c.scale(z, z); c.translate(-540, -YB); F(c); if (i === 0) cena1(c, u); c.restore(); if (i === 0) respingos(c, u); else cena2(c, u); }
  else if (i === 2) { F(c); cena3(c, u); }
  else if (i === 3) { F(c); cena4(c, u); }
  else if (i === 4) { F(c); if (u < 2.75) aguada(c, seg(u, 0, .35), g => { F(g); cena5a(g, u); }); if (u >= 2.3 && u < 5.05) aguada(c, seg(u, 2.3, 2.65), g => { F(g); cena5b(g, u - 2.4); }); if (u >= 4.7) aguada(c, seg(u, 4.7, 5.05), g => { F(g); cena5c(g, u); }); }
  else if (i === 5) { F(c); cena6(c, u); }
  else if (i === 6) { F(c); cena7(c, u); }
  else if (i === 7) { F(c); const ac = (k.texto || []).filter(x => x.sinal); cena8(c, u, ['mulher', 'escrita'].map(s => { const x = ac.find(q => q.sinal === s); return x ? Math.max(0, t - x.entra) : 0; })); }
  else { F(c); if (ult) cena1(c, 0); else cena9(c, u, ORIG[8]); }
  for (const x of TEXTOS) if (!(ult)) escreverTexto(c, t, x);
  contador(c, t); c.drawImage(GRAO, 0, 0);
}
function capa(n = 0) {
  const c = CTX; c.setTransform(1, 0, 0, 1, 0, 0); T_ATUAL = 0; TREMOR = 0; fundo(c, 0); const F = 410, [a, b] = par(540, F), y = 715;
  const g = c.createRadialGradient(540, y, 60, 540, y, 470); g.addColorStop(0, vermelho(.13)); g.addColorStop(1, vermelho(0)); c.fillStyle = g; c.fillRect(0, y - 480, W, 960);
  sinal(c, 'mulher', a, y, F, { verm: 1 }); sinal(c, 'escrita', b, y, F, { verm: 1 });
  const L = CFG.capa.texto; c.font = fTit(100); const s = Math.min(118, 100 * 860 / Math.max(...L.map(l => c.measureText(l).width))); c.font = fTit(s); c.textAlign = 'center'; c.fillStyle = tinta(); L.forEach((l, i) => c.fillText(l, 540, 1232 - (L.length - 1 - i) * s * .98 - s * .2)); c.textAlign = 'left'; c.drawImage(GRAO, 0, 0);
}
const jpeg = () => new Promise(r => document.getElementById('c').toBlob(b => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }, 'image/jpeg', .97));
const png = () => document.getElementById('c').toDataURL('image/png').split(',')[1];
