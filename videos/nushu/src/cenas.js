// As nove cenas. Cada funcao recebe o tempo LOCAL ja convertido para a duracao original do roteiro,
// entao mudar inicio/fim na configuracao estica ou encolhe a animacao inteira.
const FB = 520, YB = 655;                      // tamanho e altura dos sinais no primeiro e no ultimo quadro
let PAG, PAG_BORR, RUIDO, RW = 220, RH = 170;   // arte das paginas do livro
const PX = 110, PY = 436, PW = 860, PH = 560;   // livro aberto (dentro da area segura)

function prepararCenas() {
  PAG = tela(PW, PH); const c = PAG.getContext('2d');
  c.fillStyle = claro(); c.fillRect(0, 0, PW, PH);
  const g = c.createLinearGradient(PW / 2 - 70, 0, PW / 2 + 70, 0); g.addColorStop(0, tinta(0)); g.addColorStop(.5, tinta(.22)); g.addColorStop(1, tinta(0)); c.fillStyle = g; c.fillRect(PW / 2 - 70, 0, 140, PH);
  for (let i = 0; i < 500; i++) { const x = hash(i + 900) * PW, y = hash(i + 1900) * PH; c.fillStyle = 'rgba(140,100,50,.05)'; c.fillRect(x, y, 2 + hash(i) * 12, 1); }
  for (const lado of [0, 1]) { const x0 = lado * PW / 2 + 34; traco(c, [[x0, 36], [x0 + 362, 36], [x0 + 362, PH - 32], [x0, PH - 32]], { w: 4, cor: vermelho(.85), reta: 1, fecha: true, boil: 0 });
    for (let k = 0; k < 4; k++) { const x = x0 + 47 + k * 89; if (k) traco(c, [[x - 44, 42], [x - 44, PH - 38]], { w: 1.8, cor: vermelho(.45), reta: 1, boil: 0 });
      if ((k + lado) % 4 === 3) borrao(c, x, 58, 445, 44, 300 + k * 50 + lado * 700, .5);
      else for (let l = 0; l < 5; l++) sinal(c, (l + k + lado) % 2 ? 'escrita' : 'mulher', x, 88 + l * 96.5, 77); } }
  PAG_BORR = tela(PW, PH); const b = PAG_BORR.getContext('2d'); b.fillStyle = claro(); b.fillRect(0, 0, PW, PH); b.filter = 'blur(9px)'; b.drawImage(PAG, 0, 0); b.filter = 'blur(4px)'; b.globalAlpha = .55; b.drawImage(PAG, 0, 7); b.filter = 'none';
  RUIDO = new Float32Array(RW * RH); for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) RUIDO[y * RW + x] = campo(x / RW * PW, y / RH * PH);
}
// ordem em que cada ponto da pagina queima: comeca na borda direita de baixo
const campo = (x, y) => { const u = (PW - x) / PW, v = (PH - y) / PH; return .62 * Math.hypot(u * .95, v * .9) / .93 + .30 * Math.min(u, v) + fbm(x / 95, y / 95, 61) * .17 + fbm(x / 22, y / 22, 65) * .035 + .06; };
const fogo = u => lerp(-.06, 1.46, Math.pow(seg(u, .2, 4.85), .95));

// ---------- 1 gancho ----------
function cena1(c, t, k) { // k = camera
  const [a, b] = par(540, FB); sinal(c, 'mulher', a, YB, FB); sinal(c, 'escrita', b, YB, FB);
}
const zoom1 = t => 1 + .235 * eExpo(seg(t, .03, .62)) + .022 * seg(t, .62, 3);
function respingos(c, t) { // tinta respinga quando o pincel risca
  for (let i = 0; i < 26; i++) { const n = .12 + h2(i, 70) * .35, u = seg(t, n, n + .28); if (!u) continue; const a = h2(i, 71) * TAU, d = eOut(u) * (60 + h2(i, 72) * 230), x = 540 + (h2(i, 73) - .5) * 640 + Math.cos(a) * d * .5, y = 985 + Math.sin(a) * d * .5 - 60 * eOut(u), r = (2 + h2(i, 74) * 7) * (1 - .3 * u); if (x > 104 && x < 976 && y < 1246) mancha(c, elipse(x, y, r, r * (.7 + .3 * h2(i, 75)), a, 8), vermelho(.9 * (1 - seg(t, 2.6, 3)))); }
}
// ---------- 2 promessa ----------
function cena2(c, t) {
  const e = eIO(seg(t, 0, .55)), F = lerp(FB * zoom1(3), 330, e), y = lerp(YB, 575, e) - 70 * eIn(seg(t, 2.72, 3)), al = 1 - seg(t, 2.78, 3);
  const [a, b] = par(lerp(540, 460, e), F); c.save(); c.globalAlpha = al; sinal(c, 'mulher', a, y, F); sinal(c, 'escrita', b, y, F); c.restore();
  const r = seg(t, 1.35, 1.95); if (r) { const p = []; for (let i = 0; i <= 26; i++) { const q = -2.2 + i / 26 * (TAU + .45), s = 1 + i * .0022; p.push([460 + Math.cos(q) * 318 * s, y + Math.sin(q) * 232 * s]); } c.save(); c.globalAlpha = al; traco(c, p, { w: 13, cor: vermelho(), rev: eIO(r), ini: .05, fim: .25, boil: .8, seed: 5 }); c.restore(); }
}
// ---------- 3 lugar ----------
function mapa(c, t) {
  const z = eIO(seg(t, .95, 2.05)), K0 = .94, k = K0 * Math.pow(5.3 / K0, z), J = MAPA.jiangyong, jx = lerp(540 + (J[0] + 33) * K0, 540, z), jy = lerp(705 + (J[1] + 114) * K0, 829, z), P = p => [jx + (p[0] - J[0]) * k, jy + (p[1] - J[1]) * k];
  c.save();
  // contorno do pais: some nas bordas da area segura durante o zoom
  const cam = tela_('mapa', W, 1000), q = cam.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, 1000); q.translate(0, -160);
  MAPA.china.forEach((r, i) => { const pts = r.map(P); mancha(q, pts, tinta(.09 * (1 - z)), 1); traco(q, pts, { w: 5.5, a: 1 - seg(z, .1, .75), reta: 1, rev: eIO(seg(t, .02 + i * .4, .72 + i * .1)), fecha: false, ini: .01, fim: .02, seed: 8, boil: .7 }); });
  const hu = MAPA.hunan.map(P), ap = seg(t, .6, .9); if (ap) { mancha(q, hu, vermelho(.88 * ap), 1); traco(q, hu, { w: lerp(2.5, 7, z), reta: 1, fecha: true, seed: 3, boil: .6 }); }
  if (z > 0) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'destination-in'; const g = q.createLinearGradient(60, 0, 1020, 0); const o = lerp(1, 0, z); g.addColorStop(0, `rgba(0,0,0,${o})`); g.addColorStop(.12, '#000'); g.addColorStop(.88, '#000'); g.addColorStop(1, `rgba(0,0,0,${o})`); q.fillStyle = g; q.fillRect(0, 0, W, 1000); const v = q.createLinearGradient(0, 100, 0, 875); v.addColorStop(0, `rgba(0,0,0,${o})`); v.addColorStop(.1, '#000'); v.addColorStop(.92, '#000'); v.addColorStop(1, `rgba(0,0,0,${o})`); q.fillStyle = v; q.fillRect(0, 0, W, 1000); }
  c.drawImage(cam, 0, 160); c.restore();
  const j = P(J), u = seg(t, 1.75, 2.05); if (u) { mancha(c, elipse(j[0], j[1], 13 * eBack(u)), papel()); for (const d of [0, .45]) { const v = ((t - 1.75 + d) % .9) / .9; traco(c, elipse(j[0], j[1], 16 + v * 46), { w: 5 * (1 - v), cor: papel(1 - v), fecha: true }); } }
  return j;
}
const _telas = {}; function tela_(n, w, h) { return _telas[n] || (_telas[n] = tela(w, h)); }
const FECHA = 3.62; // instante (cena 3) em que a porta bate
function escola(c, t) { // t na escala da cena 3
  const u = seg(t, 3.0, FECHA), f = u * u * u, bate = t > FECHA ? Math.exp(-(t - FECHA) * 7) * Math.sin((t - FECHA) * 60) * 7 : 0;
  em(c, 540 + bate, 962, 1, 0, g => { em(g, -20, 0, 1, 0, h => portao(h, f, { t })); });
  if (t > FECHA) for (let i = 0; i < 16; i++) { const v = seg(t, FECHA, FECHA + .75), s = i % 2 ? 1 : -1, d = eOut(v) * (60 + h2(i, 80) * 210); if (v < 1) mancha(c, elipse(520 + s * d, 955 - eOut(v) * h2(i, 81) * 46, 12 + 24 * v, 8 + 15 * v), mix('fundo', 'tinta', .35, .5 * (1 - v))); }
}
function cena3(c, t) {
  if (t < 2.45) mapa(c, t);
  if (t >= 2.0) { // o vermelho de Hunan abre como uma porta para a escola
    const u = eIO(seg(t, 2.0, 2.45)); c.save(); if (u < 1) { const j = [580, 830]; c.beginPath(); curva(elipse(j[0], j[1], u * 900, u * 900, 0, 22).map((p, i) => [p[0] + n1(i * 1.7, 4) * 40 * u, p[1] + n1(i * 1.7, 6) * 40 * u]), true).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = vermelho(); c.fill(); c.clip(); }
    c.save(); if (u < 1) { c.beginPath(); c.arc(580, 830, Math.max(0, u * 900 - 60), 0, TAU); c.clip(); }
    fundo(c, T_ATUAL); escola(c, t);
    const anda = seg(t, 2.3, 3.0), sus = t > FECHA ? Math.exp(-(t - FECHA) * 5) * Math.abs(Math.sin((t - FECHA) * 11)) * 26 : 0;
    em(c, lerp(500, 520, anda), lerp(1046, 1004, eOut(anda)) - sus - Math.abs(Math.sin(anda * 9)) * 5, .92, 0, g => meninaCostas(g, { cabelo: 'menina', be: 18 + sus * 1.4, bd: 18 + sus * 1.4 }));
    c.restore(); c.restore(); }
}
// ---------- 4 virada ----------
function cena4(c, t) {
  const z = eIn(seg(t, .72, 1.12)), al = 1 - seg(t, 1.0, 1.12);
  if (al > 0) { c.save(); c.globalAlpha = al; c.translate(520, 760); c.scale(1 + z * .16, 1 + z * .16); c.translate(-520, -760); escola(c, 9); // porta fechada
    const g_ = seg(t, .12, .62), sx = Math.cos(g_ * PI); em(c, 520, 1004 - Math.sin(g_ * PI) * 14, [.92 * Math.max(.12, Math.abs(sx)), .92], 0, g => sx > 0 ? meninaCostas(g, { cabelo: 'menina' }) : meninaFrente(g, { bd: 14 + 60 * seg(t, .6, .9) })); c.restore(); }
  if (t > 1.0) {
    const e = eOut(seg(t, 1.0, 1.4)), bal = Math.sin((t - 1) * 1.9) * .018, pis = t > 3.35 && t < 3.5 ? .12 : 1, sai = eIn(seg(t, 4.72, 5));
    c.save(); c.globalAlpha = seg(t, 1.0, 1.1) * (1 - seg(t, 4.8, 5));
    em(c, 540, lerp(560, 520, e) + sai * 60, lerp(.62, 1.13, e), 0, g => rostoGrande(g, { pisca: pis, olhar: Math.sin(seg(t, 2.1, 4.4) * TAU) * .8, sob: -7 * seg(t, 3.5, 3.8) }));
    const ab = eBack(seg(t, 1.3, 1.8)); em(c, 540, 1006 + sai * 40, 1, bal + (1 - Math.min(1, ab)) * -.5, g => leque(g, 432, clamp(ab, 0, 1.02) * (1 - sai * .5), seg(t, 1.85, 4.2)));
    c.restore(); }
}
// ---------- 5 historia ----------
function estrada(c) { mancha(c, [[330, 1010], [560, 900], [700, 800], [760, 730], [800, 700], [838, 700], [830, 745], [790, 830], [700, 930], [610, 1020]], tinta(.07)); traco(c, [[300, 1010], [540, 902], [690, 800], [756, 728], [806, 698]], { w: 4, a: .5, seed: 2 }); traco(c, [[620, 1020], [716, 924], [800, 822], [836, 742], [842, 700]], { w: 4, a: .5, seed: 5 }); }
function morro(c, opaco) { const p = [[120, 720], [230, 640], [330, 560], [420, 628], [540, 660], [640, 540], [720, 470], [800, 560], [900, 640], [965, 700]]; const g = c.createLinearGradient(0, 470, 0, 740); g.addColorStop(0, tinta(.20)); g.addColorStop(1, tinta(0)); const yb = opaco ? 830 : 740; c.beginPath(); c.moveTo(120, yb); curva(p).forEach(q => c.lineTo(q[0], q[1])); c.lineTo(965, yb); c.closePath(); let G = g; if (opaco) { G = c.createLinearGradient(0, 470, 0, 830); G.addColorStop(0, opaco(1)); G.addColorStop(.80, opaco(1)); G.addColorStop(1, opaco(0)); } c.fillStyle = G; c.fill(); traco(c, p, { w: 4, a: .5, seed: 4 }); }
function cena5a(c, t) {
  c.save(); c.translate(540, 760); c.scale(1.02, 1.02); c.translate(-540, -650); morro(c); estrada(c); const u = seg(t, 0, 2.9), e = 1 - Math.pow(1 - u, 1.35), k = lerp(.80, .36, e), x = lerp(572, 800, Math.pow(e, 1.1)), y = lerp(905, 716, e);
  em(c, x, y, k, -.10 * e, g => cortejo(g, t * 9));
  for (let i = 0; i < 26; i++) { const v = (t * .32 + h2(i, 90)) % 1; const px = 130 + h2(i, 91) * 820 + Math.sin(v * 8 + i) * 26, py = 300 + v * 680; mancha(c, elipse(px, py, 7, 4, v * 9 + i, 7), vermelho(.8 * Math.sin(v * PI))); } // petalas
  const ac = Math.sin(t * 8.5); // amigas, de costas, acenando
  em(c, 172, 1010, .80, 0, g => meninaCostas(g, { pano: mix('fundo', 'tinta', .24), be: 12, bd: 12, balanco: ac * 3 }));
  em(c, 270, 1020, .90, 0, g => meninaCostas(g, { cabelo: 'coque', bd: 142 + ac * 15, be: 12, ld: ac * .6 }));
  em(c, 374, 1012, .76, 0, g => meninaCostas(g, { cabelo: 'menina', pano: mix('fundo', 'destaque', .28), be: 12, bd: 128 - ac * 13 }));
  c.restore();
}
function casa(c) { // casa do marido, ao pe do morro, com a noiva na janela
  mancha(c, [[330, 985], [330, 850], [610, 850], [610, 985]], mix('fundo', 'tinta', .16), 1); traco(c, [[330, 850], [330, 985]], { w: 5, reta: 1 }); traco(c, [[610, 850], [610, 985]], { w: 5, reta: 1 });
  c.beginPath(); c.moveTo(282, 852); c.quadraticCurveTo(340, 842, 366, 770); c.lineTo(574, 770); c.quadraticCurveTo(600, 842, 658, 852); c.closePath(); c.fillStyle = mix('fundo', 'tinta', .72); c.fill(); traco(c, [[276, 846], [340, 858], [470, 860], [600, 858], [664, 846]], { w: 9, ini: .1, fim: .1 }); traco(c, [[356, 772], [470, 764], [584, 772]], { w: 11, ini: .1, fim: .1 }); for (let i = 0; i < 9; i++) traco(c, [[378 + i * 23, 776], [348 + i * 31, 850]], { w: 3, cor: papel(.3), reta: 1, seed: i });
  mancha(c, elipse(470, 918, 47, 47), mix('fundo', 'destaque', .16)); em(c, 470, 940, .62, 0, g => { mancha(g, [[-42, 34], [-34, -4], [0, -14], [34, -4], [42, 34]], vermelho()); mancha(g, elipse(0, -36, 22, 25), pele()); mancha(g, [[-25, -34], [-24, -58], [0, -68], [24, -58], [25, -34], [14, -50], [-14, -50]], tinta()); mancha(g, elipse(-8, -36, 2.8, 3.6), tinta()); mancha(g, elipse(8, -36, 2.8, 3.6), tinta()); mancha(g, elipse(-15, -62, 7, 6), vermelho()); }); traco(c, elipse(470, 918, 49, 49), { w: 8, fecha: true });
  for (const x of [312, 628]) em(c, x, 868, .95, 0, g => lanterna(g));
  traco(c, [[140, 988], [470, 992], [940, 986]], { w: 6, ini: .2, fim: .2, seed: 4 });
}
function cena5b(c, t) { // t: 0..2.7  tres luas
  const D = .84, n = Math.min(2, Math.floor(t / D)), noite = .5 - .5 * Math.cos(clamp(t / D - n, 0, 1) * TAU);
  const g = c.createRadialGradient(540, 640, 60, 540, 640, 900); g.addColorStop(0, tinta(.20 + .20 * noite)); g.addColorStop(1, tinta(.10 + .12 * noite)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 34; i++) { const x = 115 + h2(i, 95) * 850, y = 292 + h2(i, 96) * 330, r = 1.6 + h2(i, 97) * 2.6; mancha(c, elipse(x, y, r, r, 0, 6), papel(.25 + .65 * noite * h2(i, 98))); }
  for (let k = 0; k < 3; k++) { const u = (t - k * D) / D; if (u <= 0 || u >= 1) continue; const a = PI * (1 - u), x = 540 + Math.cos(a) * 235, y = 715 - Math.sin(a) * 305, al = clamp(Math.sin(u * PI) * 5), R = 84;
    const h = c.createRadialGradient(x, y, R * .9, x, y, R * 2.1); h.addColorStop(0, papel(.55 * al)); h.addColorStop(1, papel(0)); c.fillStyle = h; c.beginPath(); c.arc(x, y, R * 2.1, 0, TAU); c.fill(); c.save(); c.globalAlpha = al; mancha(c, elipse(x, y, R, R), claro()); mancha(c, elipse(x - 22, y - 16, 20, 15), tinta(.07)); mancha(c, elipse(x + 24, y + 22, 26, 18), tinta(.06)); traco(c, elipse(x, y, R, R), { w: 5, fecha: true, seed: k }); c.restore(); }
  morro(c, a => mix('fundo', 'tinta', .34 + .06 * noite, a)); casa(c);
}
const POUSO = 5.62; // instante (cena 5) em que o livrinho cai nas maos
function cena5c(c, t) { // t na escala da cena 5
  const e = eOut(seg(t, 4.75, 5.15)), sai = seg(t, 6.6, 7), imp = t > POUSO ? Math.exp(-(t - POUSO) * 6) * Math.sin((t - POUSO) * 18) * 24 : 0, q = seg(t, 4.95, POUSO), qq = q * q, y = lerp(512, 668, qq) + imp, rot = (1 - qq) * .38;
  const k = 1 + .0 * sai;
  const some = (parte, y) => { const B = tela_('maos', W, H), b = B.getContext('2d'); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, W, H); em(b, 540, y, 1, 0, g => maos(g, parte)); const g = b.createLinearGradient(0, 925, 0, 1030); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); b.globalCompositeOperation = 'destination-in'; b.fillStyle = g; b.fillRect(0, 0, W, H); c.save(); c.globalAlpha = 1 - sai; c.drawImage(B, 0, 0); c.restore(); }; // mangas somem antes do texto
  some('tras', 780 + (1 - e) * 300 + imp + sai * 200);
  if (t > 4.95) { const s = eIO(sai); em(c, lerp(540, 755, s), lerp(y, PY + PH / 2, s), 1, rot + imp * .0016, g => { g.globalAlpha = seg(t, 4.95, 5.08); livro(g, lerp(292, PW / 2, s), lerp(372, PH, s)); }); }
  if (t > POUSO) { some('frente', 780 + imp + sai * 200);
    for (let i = 0; i < 12; i++) { const v = seg(t, POUSO, POUSO + .4), a = -PI * (.08 + .84 * i / 11), r1 = 250 + 60 * eOut(v), r2 = r1 + 46 * (1 - v); if (v < 1) traco(c, [[540 + Math.cos(a) * r1 * .86, 640 + Math.sin(a) * r1 * .95], [540 + Math.cos(a) * r2 * .86, 640 + Math.sin(a) * r2 * .95]], { w: 7 * (1 - v), cor: vermelho(), reta: 1 }); } }
}
// ---------- 6 emocao ----------
const GOTA = 2.62, GX = 628, GY = 690; // a gota encosta no papel
function paginas(c, art = PAG) { c.fillStyle = tinta(.16); c.fillRect(PX + 12, PY + 14, PW, PH); mancha(c, [[PX - 10, PY - 8], [PX + PW + 10, PY - 8], [PX + PW + 10, PY + PH + 10], [PX - 10, PY + PH + 10]], mix('tinta', 'fundo', .07), 1); c.drawImage(art, PX, PY); }
function cena6(c, t, soPagina) {
  const ab = eIO(seg(t, .12, .85)); // capa abre da direita para a esquerda
  if (ab < 1) {
    const X = PX + PW / 2, HP = PW / 2; c.fillStyle = tinta(.16); c.fillRect(X + 12, PY + 14, HP, PH); mancha(c, [[X, PY - 8], [PX + PW + 10, PY - 8], [PX + PW + 10, PY + PH + 10], [X, PY + PH + 10]], mix('tinta', 'fundo', .07), 1); c.drawImage(PAG, HP, 0, HP, PH, X, PY, HP, PH);
    const s = Math.cos(ab * PI), inc = Math.sin(ab * PI) * 34; c.save(); c.transform(1, 0, 0, 1, X, PY);
    if (s > 0) { c.transform(s, -inc / HP, 0, 1, 0, 0); c.translate(HP / 2, PH / 2); livro(c, HP, PH); }
    else { c.transform(-s, inc / HP * 1, 0, 1, s * HP, -inc); c.fillStyle = mix('tinta', 'fundo', .07); c.fillRect(-10, -8, HP + 10, PH + 18); c.drawImage(PAG, 0, 0, HP, PH, 0, 0, HP, PH); }
    c.restore();
  } else {
    paginas(c); const u = t - GOTA;
    if (u > 0) { const M = tela_('mancha', PW, PH), m = M.getContext('2d'), gx = GX - PX, gy = GY - PY, R = 40 + 165 * (1 - Math.exp(-u * 1.5)); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, PW, PH);
      const contorno = r => { const p = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, k = 1 + .34 * n2(Math.cos(a) * 1.9 + 5, Math.sin(a) * 1.9 + 5, 31) + .15 * n2(Math.cos(a) * 5 + 9, Math.sin(a) * 5 + 9, 32); p.push([gx + Math.cos(a) * r * k, gy + Math.sin(a) * r * k * 1.05]); } return p; };
      m.save(); m.filter = 'blur(4px)'; mancha(m, contorno(R), '#000'); m.restore(); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.drawImage(PAG_BORR, 0, 0); m.globalCompositeOperation = 'source-atop'; const g = m.createRadialGradient(gx, gy, R * .1, gx, gy, R * 1.12); g.addColorStop(0, tinta(.06)); g.addColorStop(.72, tinta(.13)); g.addColorStop(.95, tinta(.34)); g.addColorStop(1, tinta(.10)); m.fillStyle = g; m.fillRect(0, 0, PW, PH);
      m.globalCompositeOperation = 'source-over'; traco(m, contorno(R - 2), { w: 5, a: .30, reta: 1, fecha: true, boil: 0, seed: 12 });
      c.save(); c.globalAlpha = seg(u, 0, .12); c.drawImage(M, PX, PY); c.restore();
      for (const [dx, v0, l, w] of [[-46, .5, 150, 9], [18, .3, 215, 12], [78, .85, 120, 8]]) { const v = eOut(seg(u, v0, v0 + 1.6)); if (v) { const x = GX + dx, y = GY + R * .72; traco(c, [[x, y - 40], [x + 3, y + l * .4 * v], [x - 2, y + Math.min(l, PY + PH - 30 - y) * v]], { w: w, a: .30, ini: .45, fim: .06, boil: 0, seed: dx }); } } // tinta escorre
      for (let i = 0; i < 3; i++) { const v = seg(u, i * .07, i * .07 + .5); if (v > 0 && v < 1) traco(c, elipse(GX, GY, 22 + v * 120, (22 + v * 120) * .8), { w: 5 * (1 - v), a: .5 * (1 - v), fecha: true, seed: i }); }
    } else if (t > GOTA - .75) { const v = seg(t, GOTA - .75, GOTA), y = v < .35 ? 330 + v * 40 : lerp(344, GY - 18, Math.pow((v - .35) / .65, 2)), s = Math.min(1, v / .3), es = v < .35 ? 1 : 1.25; em(c, GX, y, [s * 1.5 / Math.sqrt(es), s * 1.5 * es], 0, g => { const p = [[0, -32], [9, -10], [15, 6], [10, 18], [0, 22], [-10, 18], [-15, 6], [-9, -10]]; mancha(g, p, mix('fundo', 'tinta', .3)); traco(g, p, { w: 4.5, fecha: true }); mancha(g, elipse(-5, 6, 3.4, 6), '#fff'); }); }
  }
}
// ---------- 7 choque ----------
function pagMolhada() { if (_telas.final6) return _telas.final6; const f = tela(W, H), g = f.getContext('2d'); const tr = TREMOR; TREMOR = 0; cena6(g, 5); TREMOR = tr; const o = tela_('final6', PW, PH); o.getContext('2d').drawImage(f, PX, PY, PW, PH, 0, 0, PW, PH); return o; }
function cena7(c, t) {
  const p = fogo(t), M = tela_('masc', RW, RH), m = M.getContext('2d'), I = m.createImageData(RW, RH), K = tela_('carv', RW, RH), k = K.getContext('2d'), J = k.createImageData(RW, RH), r = rgb(COR.destaque), n = rgb(COR.tinta);
  for (let i = 0; i < RW * RH; i++) { const d = RUIDO[i] - p; I.data[i * 4 + 3] = clamp(d / .010) * 255; // carvao e brasa junto da borda
    const q = clamp(1 - d / .075), b = clamp(1 - Math.abs(d - .008) / .014); J.data[i * 4] = lerp(n[0], r[0] * 1.15, b); J.data[i * 4 + 1] = lerp(n[1], r[1] * 1.5, b); J.data[i * 4 + 2] = lerp(n[2], r[2], b); J.data[i * 4 + 3] = d < 0 ? 0 : 255 * Math.max(Math.pow(q, 1.5) * .93, b); }
  m.putImageData(I, 0, 0); k.putImageData(J, 0, 0);
  const A = tela_('arde', PW + 20, PH + 20), a = A.getContext('2d'); a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, PW + 20, PH + 20); a.fillStyle = mix('tinta', 'fundo', .07); a.fillRect(0, 0, PW + 20, PH + 18); a.drawImage(pagMolhada(), 10, 8); a.imageSmoothingQuality = 'high'; a.drawImage(K, 0, 0, PW + 20, PH + 20); a.globalCompositeOperation = 'destination-in'; a.drawImage(M, 0, 0, PW + 20, PH + 20); c.drawImage(A, PX - 10, PY - 8);
  // labaredas ao longo da frente de fogo
  const L = []; for (let y = 8; y < PH; y += 21) for (let x = 6; x < PW; x += 23) { const jx = x + (h2(x, y) - .5) * 20, jy = y + (h2(y, x) - .5) * 18, d = campo(jx, jy) - p; if (d > -.055 && d < .012) L.push([jx, jy, 1 - Math.abs(d + .015) / .045, x * 31 + y]); }
  L.sort((a, b) => a[1] - b[1]); const fo = 1 - seg(t, 4.55, 4.95);
  for (const capa of [0, 1, 2]) for (const [x, y, f, s] of L) { const v = .55 + .45 * Math.sin(t * (11 + h2(s, 1) * 9) + s), al = (50 + 88 * h2(s, 2)) * v * clamp(f + .25) * fo * [1.12, .84, .5][capa], w = (15 + 13 * h2(s, 3)) * [1.1, .78, .44][capa], sw = Math.sin(t * 7 + s) * 13, X = clamp(PX + x, 134, 946), Y = PY + y + 8; if (al < 6) continue; const top = Math.max(284, Y - al);
    mancha(c, [[X - w, Y - 2], [X - w * .8, lerp(Y, top, .35)], [X + sw * .5 - w * .25, lerp(Y, top, .72)], [X + sw, top], [X + sw * .5 + w * .35, lerp(Y, top, .66)], [X + w * .85, lerp(Y, top, .3)], [X + w, Y - 2], [X, Y + w * .45]], capa === 0 ? tinta(.85) : capa === 1 ? vermelho() : mix('destaque', 'fundo', .55)); }
  cinzas(c, t);
}
// Cinzas: cada floco nasce onde a pagina queima e depois encontra o seu lugar num dos sinais
let FLOCOS;
function flocos() { if (FLOCOS) return FLOCOS; FLOCOS = []; for (let i = 0; i < 1700; i++) { const x = hash(i * 7 + 1) * PW, y = hash(i * 7 + 2) * PH, f = campo(x, y); let a = 0, b = 5; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; fogo(m) < f ? a = m : b = m; } FLOCOS.push({ x: PX + x, y: PY + y, n: a, s: i }); } return FLOCOS; }
function posCinza(q, t) { const u = Math.max(0, t - q.n), s = q.s, sobe = (q.y - 300) * (.35 + .62 * h2(s, 41)); let x = q.x - 60 * (1 - Math.exp(-u)) * ((q.x - 540) / 430) + n1(u * .9 + s, 42) * 90 * Math.min(1, u) + n1(u * 2.6 + s, 43) * 26 * Math.min(1, u); if (x > 965) x = 1930 - x; if (x < 115) x = 230 - x; return [x, q.y - sobe * (1 - Math.exp(-u * (.7 + .8 * h2(s, 44))))]; }
function floco(c, x, y, r, s, t, alfa, brasa) { const a = t * (2 + h2(s, 45) * 4) + s, k = .45 + .55 * Math.abs(Math.cos(t * 3 + s)); mancha(c, [[x + Math.cos(a) * r, y + Math.sin(a) * r * k], [x + Math.cos(a + 1.9) * r * .8, y + Math.sin(a + 1.9) * r * k], [x + Math.cos(a + 3.3) * r, y + Math.sin(a + 3.3) * r * k], [x + Math.cos(a + 4.8) * r * .7, y + Math.sin(a + 4.8) * r * k]], brasa > .02 ? mix('tinta', 'destaque', brasa, alfa) : tinta(alfa), 1); }
function cinzas(c, t) { for (const q of flocos()) { const u = t - q.n; if (u <= 0) continue; const [x, y] = posCinza(q, t); floco(c, x, y, (2.6 + h2(q.s, 46) * 6.5), q.s, t, .9 * Math.min(1, u * 5), clamp(1 - u / .8)); } }
// ---------- 8 resposta ----------
const F8 = 455, Y8 = 690, X8 = [300, 735], JUNTA = 1.75;
function cena8(c, t, acende) { // acende = [0..1, 0..1] vindos dos tempos da configuracao
  const nomes = ['mulher', 'escrita'], solido = seg(t, 1.45, JUNTA + .1);
  acende.forEach((u, i) => { if (u <= 0) return; const e = eOut(clamp(u / .5)), X = X8[i], g = c.createRadialGradient(X, Y8, 30, X, Y8, 300); const a = (u < .5 ? 1.0 : lerp(1, .5, seg(u, .5, 1.3))); g.addColorStop(0, vermelho(.26 * a * e)); g.addColorStop(1, vermelho(0)); c.fillStyle = g; c.fillRect(X - 300, Y8 - 300, 600, 600);
    for (let k = 0; k < 18; k++) { const v = seg(u, 0, .55), q = k / 18 * TAU + i, r1 = 215 + 45 * eOut(v), r2 = r1 + 60 * (1 - v); const x2 = X + Math.cos(q) * r2 * .86; if (v < 1 && x2 > 104 && x2 < 976) traco(c, [[X + Math.cos(q) * r1 * .86, Y8 + Math.sin(q) * r1 * 1.2], [x2, Y8 + Math.sin(q) * r2 * 1.2]], { w: 8 * (1 - v), cor: vermelho(), reta: 1 }); } });
  if (solido > 0) nomes.forEach((n, i) => { const u = acende[i], u2 = i === 0 ? acende[1] - .7 : -1, pul = 1 + (u > 0 ? .09 * Math.exp(-u * 6) * Math.cos(u * 14) : 0) + (u2 > 0 ? .06 * Math.exp(-u2 * 6) * Math.sin(u2 * 14) : 0); c.save(); c.globalAlpha = solido; sinal(c, n, X8[i], Y8, F8 * pul, { verm: clamp(u / .16) }); c.restore(); });
  if (t < JUNTA + .45) { const some = 1 - seg(t, JUNTA, JUNTA + .4); flocos().forEach((q, i) => { const k = i % 2, S = SINAIS[nomes[k]], alvo = S.pontos[(i * 13) % S.pontos.length], [x0, y0] = posCinza(q, 5 + t), at = .15 + h2(i, 47) * .55, u = eIO(seg(t, at, at + .95)), X = X8[k] + alvo[0] * F8, Y = Y8 + alvo[1] * F8, g = Math.sin(u * PI) * 80; const x = clamp(lerp(x0, X, u) + Math.cos(u * 5 + i) * g * (h2(i, 48) - .2), 110, 970), y = lerp(y0, Y, u) + Math.sin(u * 5 + i) * g * .6; floco(c, x, y, lerp(2.6 + h2(q.s, 46) * 6.5, 7.5, u), q.s, 5 + t * (1 - u * .8), .9 * some, 0); }); }
}
// ---------- 9 final ----------
function cena9(c, t, d) { // volta exata a posicao do primeiro quadro
  const e = eIO(seg(t, .05, .85)), F = lerp(F8, FB, e), [a, b] = par(540, FB), v = 1 - sm(seg(t, 1.2, d - .55));
  sinal(c, 'mulher', lerp(X8[0], a, e), lerp(Y8, YB, e), F, { verm: v }); sinal(c, 'escrita', lerp(X8[1], b, e), lerp(Y8, YB, e), F, { verm: v });
  const u = seg(t, 1.35, 3.0); if (u > 0 && u < 1) { const P = v => { const w = v; return [lerp(170, 900, w), 975 - Math.sin(w * PI) * 90 - 560 * Math.pow(w, 2.4)]; }, p = P(u), q = P(Math.min(1, u + .02)), al = Math.min(1, u * 9) * (1 - seg(u, .88, 1));
    const n = 26; for (let i = 0; i < n; i++) { const v0 = u - i * .022; if (v0 <= 0 || i % 2) continue; const k = P(v0), k2 = P(Math.max(0, v0 - .013)); traco(c, [k, k2], { w: 6 * (1 - i / n), cor: vermelho(.8 * (1 - i / n) * al), reta: 1, ini: .1, fim: .1, boil: 0 }); }
    c.save(); c.globalAlpha = al; em(c, p[0], p[1], .95, Math.atan2(q[1] - p[1], q[0] - p[0]) + .42, aviao); c.restore(); }
}
