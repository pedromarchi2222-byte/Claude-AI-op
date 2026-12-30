// Os dois unicos sinais nushu do video, desenhados com a Noto Sans Nushu.
// "tracos" = linha central de cada pincelada (unidades da fonte), usada so para revelar o sinal como se fosse escrito.
const SINAIS = {
  mulher: { x0: 110, x1: 539, tracos: [
    [[120, 836], [230, 745], [330, 645], [410, 530], [455, 400], [450, 290], [400, 170], [330, 85], [240, -30], [130, -145]],
    [[460, 950], [420, 840], [360, 690], [290, 570], [160, 385]],
    [[160, 385], [270, 230], [335, 110], [400, -20], [512, -205]] ] },
  escrita: { x0: 60, x1: 782, tracos: [
    [[552, 930], [440, 830], [310, 735], [62, 572]],
    [[322, 725], [380, 600], [440, 430], [500, 225]],
    [[660, 710], [520, 600], [370, 502], [130, 368]],
    [[762, 358], [620, 268], [450, 165], [245, 45]],
    [[690, 270], [738, 200], [746, 135], [700, 50], [580, -45], [330, -185]],
    [[588, 462], [640, 462]], [[266, 266], [318, 266]] ] },
};
const SY0 = -203, SY1 = 939, MARG = 60, CY = (SY0 + SY1) / 2;

function prepararSinal(nome, cp) {
  const s = SINAIS[nome], w = s.x1 - s.x0 + MARG * 2, h = SY1 - SY0 + MARG * 2;
  s.w = w; s.h = h; s.ch = String.fromCodePoint(cp);
  const b = tela(w, h), g = b.getContext('2d', { willReadFrequently: true });
  g.font = '1000px Nushu'; g.textBaseline = 'alphabetic'; g.fillStyle = '#000'; g.filter = 'blur(5px)';
  g.fillText(s.ch, MARG - s.x0, MARG + SY1); g.filter = 'none';
  const im = g.getImageData(0, 0, w, h), D = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4 + 3, v = D[i] / 255; if (v === 0) continue;
    const r = n2(x / 9, y / 9, 3) * .5 + n2(x / 3.2, y / 3.2, 4) * .5; // borda irregular da tinta
    let a = sm(clamp((v + r * .17 - .42) / .16));
    const u = x * .6 + y * .8, t = x * .8 - y * .6;                    // cerdas: riscos claros ao longo do traco
    const cer = clamp(n2(t / 4.5, u / 120, 8) * 1.6 - .55) * clamp(n2(x / 90, y / 90, 9) * 2 + .3);
    a *= 1 - .42 * cer; a *= .95 + .05 * n2(x / 30, y / 30, 6);
    D[i] = Math.round(255 * clamp(a));
  }
  g.putImageData(im, 0, 0); s.mask = b; s.cor = {};
  for (const k of ['tinta', 'destaque']) { const t = tela(w, h), q = t.getContext('2d'); q.drawImage(b, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = COR[k]; q.fillRect(0, 0, w, h); s.cor[k] = t; }
  // versao pequena: reduz sem serrilhar
  s.mini = {}; for (const k of ['tinta', 'destaque']) { const t = tela(Math.round(w / 5), Math.round(h / 5)), q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(s.cor[k], 0, 0, t.width, t.height); s.mini[k] = t; }
  // pontos dentro do sinal (cinzas da cena 8)
  s.pontos = []; const md = g.getImageData(0, 0, w, h).data;
  for (let k = 0, n = 0; n < 1100 && k < 60000; k++) { const x = hash(k * 2 + 11) * w | 0, y = hash(k * 2 + 12) * h | 0; if (md[(y * w + x) * 4 + 3] > 200) { s.pontos.push([(x - w / 2) / 1000, (y - h / 2) / 1000]); n++; } }
  s.comp = s.tracos.map(t => { let l = 0; for (let i = 1; i < t.length; i++) l += Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); return l + 90; });
}
let _tmp;
// Desenha um sinal centrado em (x,y). F = corpo em px; rev = 0..1 escrito; verm = 0..1 aceso em vermelho
function sinal(c, nome, x, y, F, o = {}) {
  const s = SINAIS[nome], k = F / 1000, rev = o.rev ?? 1, verm = o.verm ?? 0; if (rev <= 0) return;
  const src = F < 260 ? s.mini : s.cor;
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.globalAlpha *= o.a ?? 1; c.imageSmoothingQuality = 'high';
  const w = s.w * k, h = s.h * k;
  if (rev >= 1) { if (verm < 1) c.drawImage(src.tinta, -w / 2, -h / 2, w, h); if (verm > 0) { c.globalAlpha *= verm; c.drawImage(src.destaque, -w / 2, -h / 2, w, h); } }
  else {
    const W2 = Math.ceil(w) + 2, H2 = Math.ceil(h) + 2; if (!_tmp || _tmp.width < W2 || _tmp.height < H2) _tmp = tela(Math.max(W2, 400), Math.max(H2, 500));
    const g = _tmp.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, _tmp.width, _tmp.height);
    g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.lineWidth = 104 * k;
    const tot = s.comp.reduce((a, b) => a + b, 0); let resta = tot * rev;
    s.tracos.forEach((t, i) => { if (resta <= 0) return; const q = curva(t.map(p => [(p[0] - s.x0 + MARG) * k, (SY1 - p[1] + MARG) * k]), false, 8); let l = Math.min(1, resta / s.comp[i]); resta -= s.comp[i];
      const n = Math.max(2, Math.ceil(q.length * l)); g.beginPath(); q.slice(0, n).forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); });
    g.globalCompositeOperation = 'source-in'; g.drawImage(verm > .5 ? src.destaque : src.tinta, 0, 0, w, h);
    c.drawImage(_tmp, 0, 0, W2, H2, -w / 2, -h / 2, W2, H2);
  }
  c.restore();
}
// Posicao dos dois sinais lado a lado, centrados em cx, com o espacamento natural da fonte
function par(cx, F) { return [cx + (324.5 - 775.5) * F / 1000, cx + (1080 - 775.5) * F / 1000]; }
// Escrita "borrada", ilegivel de proposito
function borrao(c, x, y, h, w, seed, a = .35) {
  c.save(); c.filter = `blur(${w * .075}px)`;
  for (let i = 0, yy = y; yy < y + h - w; i++) { const p = []; for (let j = 0; j < 4; j++) p.push([x + (h2(seed + i, j) - .5) * w, yy + (h2(seed + i, j + 9)) * w * 1.1]); traco(c, p, { w: w * .22, a, seed: seed + i, boil: 0, ini: .2, fim: .5 }); yy += w * 1.35; }
  c.restore();
}
