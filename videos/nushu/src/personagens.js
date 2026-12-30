// Personagens em traco de pincel. Origem no chao, y para cima negativo, ~300 unidades de altura.
function perna(c, x, abre, tom) { mancha(c, [[x - 17, -100], [x - 15 + abre, -14], [x + 13 + abre, -14], [x + 17, -100]], tom, 1); traco(c, [[x - 17, -98], [x - 16 + abre * .6, -50], [x - 15 + abre, -14]], { w: 3.4, seed: x }); traco(c, [[x + 17, -98], [x + 14 + abre * .6, -50], [x + 13 + abre, -14]], { w: 3.4, seed: x + 1 }); mancha(c, elipse(x + abre, -7, 17, 8), tinta(.95)); }
function braco(c, ox, oy, ang, lado, pano, barra, o = {}) { // ang: 0 = pendente, 90 = horizontal, 170 = erguido
  em(c, ox, oy, [lado, 1], 0, g => { g.rotate(ang * PI / 180); const L = o.l ?? 92;
    mancha(g, elipse(0, L + 9, 9, 11), pele()); traco(g, elipse(0, L + 9, 9, 11), { w: 2.4, fecha: true });
    const p = [[-13, -4], [-19, L * .55], [-24, L], [24, L], [18, L * .5], [13, -4]];
    mancha(g, p, pano, 1); mancha(g, [[-23, L - 13], [-24, L], [24, L], [22, L - 13]], barra, 1);
    traco(g, [[-13, -2], [-19, L * .55], [-24, L]], { w: 4, seed: 3 }); traco(g, [[13, 4], [18, L * .5], [24, L]], { w: 4, seed: 4 }); traco(g, [[-24, L], [0, L + 2], [24, L]], { w: 3.4, seed: 5 });
    if (o.lenco) { const v = o.lenco; forma(g, [[2, L + 10], [22 + v * 14, L + 34], [40 + v * 22, L + 60], [8 + v * 18, L + 66], [-8 + v * 8, L + 44]], vermelho(.92), { w: 2.6 }); } });
}
function corpo(c, pano, barra, tom) { perna(c, -19, -2, tom); perna(c, 19, 2, tom); const p = [[-34, -206], [-42, -150], [-58, -84], [58, -84], [42, -150], [34, -206], [0, -212]]; mancha(c, p, pano, 1); mancha(c, [[-55, -97], [-58, -84], [58, -84], [55, -97]], barra, 1); traco(c, [[-30, -208], [-42, -150], [-58, -84]], { w: 5, seed: 1 }); traco(c, [[30, -208], [42, -150], [58, -84]], { w: 5, seed: 2 }); traco(c, [[-59, -84], [0, -80], [59, -84]], { w: 4.4, seed: 6 }); }
function meninaCostas(c, o = {}) {
  const pano = o.pano ?? claro(), barra = o.barra ?? vermelho(), tom = o.tom ?? mix('fundo', 'tinta', .38);
  if (!o.bracosFrente) { braco(c, -34, -198, o.be ?? 14, 1, pano, barra, { lenco: o.le }); braco(c, 34, -198, o.bd ?? 14, -1, pano, barra, { lenco: o.ld }); }
  corpo(c, pano, barra, tom);
  traco(c, [[0, -206], [2, -150], [0, -100]], { w: 2.2, a: .5, seed: 9 });
  mancha(c, [[-11, -218], [11, -218], [13, -200], [-13, -200]], pele(), 1);
  const cb = elipse(0, -248, 37, 39); mancha(c, elipse(-36, -243, 6, 9), pele()); mancha(c, elipse(36, -243, 6, 9), pele()); mancha(c, cb, tinta()); traco(c, cb, { w: 4, fecha: true });
  for (let i = 0; i < 4; i++) traco(c, [[-20 + i * 13, -280], [-15 + i * 10, -250], [-4 + i * 3, -218]], { w: 1.8, cor: papel(.28), seed: i });
  if (o.cabelo === 'menina') { for (const s of [-1, 1]) { mancha(c, elipse(s * 35, -279, 17, 16), tinta()); traco(c, elipse(s * 35, -279, 9, 8), { w: 1.8, cor: papel(.3), fecha: true }); traco(c, [[s * 20, -272], [s * 32, -263], [s * 44, -265]], { w: 5, cor: vermelho() }); traco(c, [[s * 38, -264], [s * 45, -250], [s * 42, -238]], { w: 4, cor: vermelho() }); } }
  else if (o.cabelo === 'coque') { mancha(c, elipse(0, -276, 23, 18), tinta()); traco(c, [[-34, -282], [34, -272]], { w: 5, cor: vermelho(), reta: 1 }); }
  else { const b = o.balanco ?? 0; traco(c, [[0, -222], [3 + b * .4, -185], [b, -132]], { w: 19, seed: 11, ini: .05, fim: .15 }); for (let i = 0; i < 4; i++) traco(c, [[-8 + b * i * .2, -203 + i * 17], [8 + b * i * .2, -195 + i * 17]], { w: 2, cor: papel(.35), reta: 1 }); mancha(c, elipse(b, -133, 9, 6), vermelho()); traco(c, [[b, -130], [b - 7, -108]], { w: 5, cor: vermelho() }); traco(c, [[b, -130], [b + 8, -110]], { w: 5, cor: vermelho() }); }
}
function meninaFrente(c, o = {}) {
  const pano = o.pano ?? claro(), barra = vermelho(), tom = mix('fundo', 'tinta', .38);
  braco(c, -34, -198, o.be ?? 14, 1, pano, barra); braco(c, 34, -198, o.bd ?? 14, -1, pano, barra);
  corpo(c, pano, barra, tom); traco(c, [[2, -204], [30, -176], [36, -120], [40, -92]], { w: 5, cor: vermelho() });
  mancha(c, [[-11, -218], [11, -218], [13, -202], [-13, -202]], pele(), 1);
  const f = elipse(0, -244, 33, 36); mancha(c, f, pele()); traco(c, f, { w: 3.4, fecha: true });
  mancha(c, [[-37, -240], [-39, -270], [-20, -289], [0, -292], [20, -289], [39, -270], [37, -240], [30, -262], [6, -274], [-6, -274], [-30, -262]], tinta());
  for (const s of [-1, 1]) { mancha(c, elipse(s * 35, -281, 17, 16), tinta()); traco(c, elipse(s * 35, -281, 9, 8), { w: 1.8, cor: papel(.3), fecha: true }); traco(c, [[s * 22, -273], [s * 33, -265], [s * 45, -268]], { w: 5, cor: vermelho() }); traco(c, [[s * 39, -266], [s * 46, -251], [s * 43, -238]], { w: 4, cor: vermelho() }); mancha(c, elipse(s * 13, -243, 3.6, 5), tinta()); traco(c, [[s * 7, -254], [s * 19, -255]], { w: 3, reta: 1 }); mancha(c, elipse(s * 20, -231, 7, 5), vermelho(.22)); }
  traco(c, [[-6, -222], [0, -220 + (o.boca ?? 0)], [6, -222]], { w: 3, cor: vermelho() });
}
// Rosto grande, para o close do leque. Origem no centro do rosto; largura ~260
function rostoGrande(c, o = {}) {
  const p = o.pisca ?? 1, ol = o.olhar ?? 0;
  { const g = c.createLinearGradient(0, 200, 0, 330), k = rgb(COR.fundo).map(v => Math.round(lerp(v, 255, .55))).join(); g.addColorStop(0, `rgba(${k},1)`); g.addColorStop(1, `rgba(${k},0)`); c.beginPath(); c.moveTo(-160, 330); c.quadraticCurveTo(-150, 180, -54, 146); c.lineTo(54, 146); c.quadraticCurveTo(150, 180, 160, 330); c.closePath(); c.fillStyle = g; c.fill(); traco(c, [[-50, 146], [-120, 186], [-156, 300]], { w: 7, ini: .1, fim: .6 }); traco(c, [[50, 146], [120, 186], [156, 300]], { w: 7, ini: .1, fim: .6 }); traco(c, [[-10, 168], [50, 196], [84, 290]], { w: 11, cor: vermelho(), ini: .1, fim: .5 }); }
  mancha(c, [[-40, 110], [40, 110], [46, 170], [-46, 170]], pele(), 1);
  for (const s of [-1, 1]) { mancha(c, elipse(s * 128, 8, 16, 28, s * .15), pele()); traco(c, elipse(s * 128, 8, 16, 28, s * .15), { w: 5, fecha: true, seed: s + 5 }); }
  const f = [[-124, -40], [-127, 34], [-98, 92], [-40, 128], [0, 134], [40, 128], [98, 92], [127, 34], [124, -40], [80, -130], [-80, -130]]; mancha(c, f, pele()); traco(c, [[-124, -30], [-127, 34], [-98, 92], [-40, 128], [0, 134], [40, 128], [98, 92], [127, 34], [124, -30]], { w: 7, ini: .1, fim: .1 });
  mancha(c, [[-134, 20], [-150, -70], [-112, -152], [-40, -186], [40, -186], [112, -152], [150, -70], [134, 20], [122, -40], [92, -92], [10, -118], [0, -128], [-10, -118], [-92, -92], [-122, -40]], tinta());
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) traco(c, [[s * 6, -168 + i * 5], [s * (50 + i * 7), -160 + i * 9], [s * (110 + i * 3), -96 + i * 11]], { w: 2.2, cor: papel(.2), seed: i + s * 9 });
  traco(c, [[0, -186], [0, -124]], { w: 3, cor: papel(.5) });
  for (const s of [-1, 1]) { mancha(c, elipse(s * 148, -112, 46, 42), tinta()); for (let i = 0; i < 3; i++) traco(c, elipse(s * 148, -112, 32 - i * 9, 29 - i * 8), { w: 2, cor: papel(.22), fecha: true, seed: i }); traco(c, [[s * 112, -82], [s * 140, -72], [s * 176, -86]], { w: 10, cor: vermelho(), seed: s + 2 }); traco(c, [[s * 150, -76], [s * 166, -46], [s * 160, -22]], { w: 8, cor: vermelho(), seed: s + 3 }); }
  for (const s of [-1, 1]) em(c, s * 58, 14, [s, 1], 0, g => {
    const h = 20 * p; mancha(g, [[-34, 4], [-12, -h], [16, -h * .95], [36, -4], [14, h * .7], [-14, h * .7]], '#fffaf0');
    if (p > .25) { g.save(); g.beginPath(); curva([[-34, 4], [-12, -h], [16, -h * .95], [36, -4], [14, h * .7], [-14, h * .7]], true).forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.clip(); mancha(g, elipse(2 + ol * s * 9, -2, 16.5, 17.5), tinta()); mancha(g, elipse(7 + ol * s * 9, -9, 4.4, 4.4), '#fffaf0'); g.restore(); }
    traco(g, [[-36, 6], [-13, -h - 1], [17, -h - 1], [42, -9]], { w: 8, ini: .3, fim: .25, seed: 4 }); traco(g, [[-20, h * .7 + 1], [6, h * .75 + 2], [30, 3]], { w: 2.6, a: .7 });
    traco(g, [[-22, -45 + (o.sob ?? 0)], [6, -52 + (o.sob ?? 0)], [34, -46 + (o.sob ?? 0)]], { w: 6.5, ini: .3, fim: .5, seed: 6 });
  });
  for (const s of [-1, 1]) mancha(c, elipse(s * 86, 58, 27, 18), vermelho(.17));
  traco(c, [[-5, 46], [-7, 55], [4, 58]], { w: 4, a: .7 }); traco(c, [[-22, 82], [-6, 78], [0, 81], [6, 78], [22, 82], [0, 92], [-22, 82]], { w: 7, cor: vermelho(), ini: .1, fim: .1 });
}
// Leque dobravel. Origem no pivo; ab = 0..1 aberto; escrever = 0..1
function leque(c, R, ab, escrever, o = {}) {
  const meia = lerp(.02, 1.31, ab), N = 14, r0 = R * .36, ang = i => -PI / 2 - meia + 2 * meia * i / N, P = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  for (let i = 0; i <= N; i++) { const a = ang(i); traco(c, [P(0, a), P(r0 * 1.06, a)], { w: i % N ? 9 : 15, reta: 1, cor: i % N ? mix('fundo', 'tinta', .62) : vermelho(), ini: .01, fim: .01, seed: i, boil: .3 }); }
  for (let i = 0; i < N; i++) { const a = ang(i), b = ang(i + 1), k = i % 2; const g = [P(r0, a), P(R, a), P(R * (k ? 1.004 : .992), (a + b) / 2), P(R, b), P(r0, b)]; c.beginPath(); g.forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = k ? claro() : mix('fundo', 'tinta', .05); c.fill(); c.strokeStyle = k ? claro() : mix('fundo', 'tinta', .05); c.lineWidth = 1; c.stroke(); }
  for (let i = 1; i < N; i++) { const a = ang(i); traco(c, [P(r0, a), P(R, a)], { w: 2, a: .28, reta: 1, boil: .3, seed: i, ini: .02, fim: .02 }); }
  const arco = r => { const p = []; for (let i = 0; i <= 24; i++) p.push(P(r, -PI / 2 - meia + 2 * meia * i / 24)); return p; };
  if (ab > .15) { traco(c, arco(R), { w: 7, ini: .02, fim: .02, seed: 2 }); traco(c, arco(R - 15), { w: 3.4, cor: vermelho(), ini: .02, fim: .02, seed: 4 }); traco(c, arco(r0), { w: 5, ini: .02, fim: .02, seed: 3 }); traco(c, arco(r0 + 10), { w: 2.6, cor: vermelho(), ini: .02, fim: .02, seed: 5 }); }
  for (const i of [0, N]) { const a = ang(i); traco(c, [P(0, a), P(R + 3, a)], { w: 13, reta: 1, cor: vermelho(), ini: .02, fim: .03, seed: i + 40, boil: .3 }); }
  mancha(c, elipse(0, 0, 13, 13), tinta()); mancha(c, elipse(0, 0, 5, 5), vermelho());
  // colunas de sinais, da direita para a esquerda, como na escrita chinesa tradicional
  if (escrever > 0 && ab > .9) { const F = R * .158, cols = 7, lin = 3; for (let k = 0; k < cols * lin; k++) { const col = cols - 1 - Math.floor(k / lin), l = k % lin, a = ang(1 + col * 2), r = R * (.855 - l * .19), rev = clamp(escrever * (cols * lin + 3) / 1 - k, 0, 3) / 3; const q = P(r, a); sinal(c, (k + Math.floor(k / lin)) % 2 ? 'escrita' : 'mulher', q[0], q[1], F, { rot: a + PI / 2, rev }); } }
}
// Portao da escola. Origem no centro da soleira; largura ~ 640; f = 0 aberto, 1 fechado
function portao(c, f, o = {}) {
  const LW = 210, HP = 372;
  mancha(c, [[-LW, 0], [-LW, -HP], [LW, -HP], [LW, 0]], mix('fundo', 'destaque', .10), 1);           // sala iluminada
  if (f < .98) { c.save(); c.beginPath(); c.rect(-LW, -HP, LW * 2, HP); c.clip(); interior(c, o.t ?? 0); c.restore(); }
  const ab = lerp(.17, 1, f);
  for (const s of [-1, 1]) em(c, s * LW, 0, [s, 1], 0, g => { const w = LW * ab, d = 30 * (1 - ab); // folhas da porta
    const p = [[0, 0], [0, -HP], [-w, -HP + d], [-w, -d * .4]]; mancha(g, p, mix('fundo', 'tinta', f > .5 ? .74 : .66), 1); g.save(); g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.clip();
    for (let i = 1; i < 6; i++) traco(g, [[-w * i / 6, -HP], [-w * i / 6, 0]], { w: 2.6, a: .55, reta: 1, seed: i }); for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) mancha(g, elipse(-w * (.16 + q * .21), -HP + 60 + r * 84, 7 * ab + 1, 7), papel(.7)); g.restore();
    traco(g, [...p], { w: 5, reta: 1, fecha: true, seed: s + 5 }); if (ab > .4) { mancha(g, elipse(-w + 24, -170, 13, 15), vermelho()); traco(g, elipse(-w + 24, -150, 13, 17), { w: 4.6, fecha: true, cor: vermelho() }); } });
  for (const s of [-1, 1]) { mancha(c, [[s * (LW + 2), 6], [s * (LW + 2), -HP - 26], [s * (LW + 42), -HP - 26], [s * (LW + 42), 6]], vermelho(.93), 1); traco(c, [[s * (LW + 2), 6], [s * (LW + 2), -HP - 26]], { w: 5, reta: 1 }); traco(c, [[s * (LW + 42), 6], [s * (LW + 42), -HP - 26]], { w: 5, reta: 1, seed: 7 });
    traco(c, [[s * (LW + 42), -250], [s * 330, -246]], { w: 4, reta: 1 }); mancha(c, [[s * (LW + 42), -244], [s * 335, -240], [s * 335, 2], [s * (LW + 42), 2]], mix('fundo', 'tinta', .10), 1); traco(c, [[s * 262, 2], [s * 336, 2]], { w: 4, reta: 1 }); }
  mancha(c, [[-LW - 46, -HP - 48], [LW + 46, -HP - 48], [LW + 46, -HP], [-LW - 46, -HP]], mix('fundo', 'tinta', .8), 1); for (let i = -4; i <= 4; i++) mancha(c, elipse(i * 48, -HP - 24, 8, 8), vermelho());
  // telhado com beirais erguidos
  const T = -HP - 48; const tel = [[-332, T - 46], [-290, T - 6], [-150, T + 4], [150, T + 4], [290, T - 6], [332, T - 46], [250, T - 40], [190, T - 100], [-190, T - 100], [-250, T - 40]];
  c.beginPath(); c.moveTo(-336, T - 50); c.quadraticCurveTo(-280, T + 6, -150, T + 6); c.lineTo(150, T + 6); c.quadraticCurveTo(280, T + 6, 336, T - 50); c.quadraticCurveTo(250, T - 44, 196, T - 104); c.lineTo(-196, T - 104); c.quadraticCurveTo(-250, T - 44, -336, T - 50); c.fillStyle = mix('fundo', 'tinta', .5); c.fill();
  for (let i = -8; i <= 8; i++) traco(c, [[i * 23, T - 100], [i * 28, T - 50], [i * 33, T - 2]], { w: 5, seed: i + 20, a: .85, ini: .05, fim: .1 });
  traco(c, [[-338, T - 54], [-272, T - 6], [-150, T + 6], [150, T + 6], [272, T - 6], [338, T - 54]], { w: 10, ini: .12, fim: .12 }); traco(c, [[-214, T - 100], [0, T - 108], [214, T - 100]], { w: 14, ini: .1, fim: .1 });
  traco(c, [[-370, 6], [0, 9], [370, 5]], { w: 8, ini: .2, fim: .2, seed: 3 }); traco(c, [[-250, 26], [0, 29], [250, 26]], { w: 4, a: .6, ini: .3, fim: .3 });
}
function interior(c, t) { // meninos estudando, em silhueta
  for (let i = 0; i < 5; i++) traco(c, [[-190 + i * 95, -330], [-190 + i * 95, -215]], { w: 2.6, a: .22, reta: 1 }); mancha(c, [[-60, -335], [60, -335], [60, -235], [-60, -235]], papel(.8), 1); traco(c, [[-60, -335], [60, -335], [60, -235], [-60, -235]], { w: 3.4, a: .7, reta: 1, fecha: true }); for (let i = 0; i < 3; i++) borrao(c, -32 + i * 32, -326, 84, 15, i * 40 + 3, .6);
  for (const [x, s, k] of [[-112, .9, 0], [0, .9, 1], [112, .9, 2]]) em(c, x, -20, s, 0, g => { const n = Math.sin(t * 5 + k * 2) * 2.5;
    mancha(g, [[-36, -40], [-32, -104], [0, -118], [32, -104], [36, -40]], mix('fundo', 'tinta', .55 + k * .05)); mancha(g, elipse(0, -140 + n, 23, 26), pele()); mancha(g, [[-25, -142 + n], [-20, -166 + n], [0, -172 + n], [20, -166 + n], [25, -142 + n], [12, -156 + n], [-12, -156 + n]], tinta()); mancha(g, elipse(-8, -138 + n, 2.6, 3.4), tinta()); mancha(g, elipse(8, -138 + n, 2.6, 3.4), tinta()); traco(g, elipse(0, -140 + n, 23, 26), { w: 2.8, fecha: true });
    mancha(g, [[-30, -66], [0, -58], [30, -66], [30, -88], [0, -80], [-30, -88]], claro(), 1); traco(g, [[-30, -88], [0, -80], [30, -88], [30, -66], [0, -58], [-30, -66]], { w: 3, reta: 1, fecha: true }); mancha(g, [[-52, -46], [52, -46], [52, -30], [-52, -30]], tinta(.85), 1); mancha(g, [[-44, -30], [-36, -30], [-36, 16], [-44, 16]], tinta(.8), 1); mancha(g, [[36, -30], [44, -30], [44, 16], [36, 16]], tinta(.8), 1); });
}
// Cortejo (vista lateral, andando para a direita)
function andarilho(c, f, o = {}) {
  for (const s of [0, PI]) { const a = Math.sin(f + s) * 26; traco(c, [[0, -78], [a * .55 + 3, -42], [a, -4]], { w: 13, ini: .02, fim: .1, seed: s, a: s ? 1 : .75 }); traco(c, [[a - 4, -3], [a + 13, -3]], { w: 8, reta: 1, ini: .1 }); }
  const p = [[-17, -140], [-24, -66], [22, -66], [16, -140]]; mancha(c, p, o.pano ?? mix('fundo', 'tinta', .45), 1); traco(c, p, { w: 4, reta: 1, fecha: true }); mancha(c, [[-22, -98], [20, -98], [20, -88], [-22, -88]], vermelho(), 1);
  mancha(c, elipse(3, -158, 16, 18), pele()); traco(c, elipse(3, -158, 16, 18), { w: 3, fecha: true }); mancha(c, elipse(10, -159, 2, 2.6), tinta()); mancha(c, [[-26, -164], [2, -188], [32, -164]], tinta(), 1);
  if (o.lanterna) { traco(c, [[8, -118], [24, -200], [34, -238]], { w: 4.5 }); traco(c, [[34, -238], [52, -232]], { w: 3 }); em(c, 52, -230, 1, Math.sin(f * .5) * .14, g => lanterna(g)); traco(c, [[-6, -128], [6, -108], [14, -118]], { w: 8 }); }
  else traco(c, [[0, -130], [14, -112], [8, -136]], { w: 9 });
}
function lanterna(g, s = 1) { mancha(g, elipse(0, 26 * s, 21 * s, 24 * s), vermelho()); for (const k of [-.5, 0, .5]) traco(g, [[k * 12 * s, 3 * s], [k * 34 * s, 26 * s], [k * 12 * s, 49 * s]], { w: 1.8, cor: papel(.5) }); mancha(g, [[-10 * s, 0], [10 * s, 0], [10 * s, 5 * s], [-10 * s, 5 * s]], tinta(), 1); mancha(g, [[-10 * s, 47 * s], [10 * s, 47 * s], [10 * s, 52 * s], [-10 * s, 52 * s]], tinta(), 1); traco(g, [[0, 52 * s], [2, 74 * s]], { w: 4, cor: vermelho() }); }
function liteira(c, f) {
  const b = Math.sin(f * 2) * 3; traco(c, [[-205, -122 + b], [205, -122 + b]], { w: 10, reta: 1, ini: .02, fim: .02 }); em(c, 0, b, 1, Math.sin(f) * .012, g => {
    const p = [[-62, -44], [-62, -190], [62, -190], [62, -44]]; mancha(g, p, vermelho(), 1); traco(g, p, { w: 6, reta: 1, fecha: true });
    mancha(g, [[-38, -172], [38, -172], [38, -94], [-38, -94]], tinta(.92), 1); // janela com a noiva olhando para tras
    mancha(g, elipse(-4, -130, 21, 24), pele()); mancha(g, [[-28, -128], [-26, -156], [0, -164], [24, -154], [26, -118], [18, -140], [-8, -148]], tinta()); mancha(g, [[-26, -156], [0, -167], [24, -154], [0, -151]], vermelho()); mancha(g, elipse(-14, -130, 2.6, 3.6), tinta()); mancha(g, elipse(0, -130, 2.6, 3.6), tinta()); traco(g, [[-12, -117], [-7, -119], [-2, -117]], { w: 2.6, cor: vermelho() }); mancha(g, [[-24, -108], [-6, -110], [16, -108], [22, -94], [-28, -94]], vermelho(), 1);
    mancha(g, [[-38, -172], [-20, -172], [-30, -130], [-38, -110]], papel(.9), 1); mancha(g, [[38, -172], [20, -172], [30, -130], [38, -110]], papel(.9), 1); traco(g, [[-38, -172], [38, -172], [38, -94], [-38, -94]], { w: 4, reta: 1, fecha: true, cor: papel(.95) });
    for (let i = -2; i <= 2; i++) mancha(g, elipse(i * 23, -68, 6, 6), papel(.85));
    g.beginPath(); g.moveTo(-88, -196); g.quadraticCurveTo(-46, -200, -26, -238); g.lineTo(26, -238); g.quadraticCurveTo(46, -200, 88, -196); g.quadraticCurveTo(0, -178, -88, -196); g.fillStyle = tinta(.95); g.fill(); traco(g, [[-92, -204], [-60, -190], [0, -184], [60, -190], [92, -204]], { w: 8, ini: .15, fim: .15 }); mancha(g, elipse(0, -248, 11, 12), vermelho()); for (const s of [-1, 1]) { traco(g, [[s * 86, -194], [s * 86, -166]], { w: 5, cor: vermelho() }); }
  });
}
function cortejo(c, f) { em(c, -178, 0, 1, 0, g => andarilho(g, f)); em(c, 178, 0, 1, 0, g => andarilho(g, f + 1.2)); liteira(c, f); em(c, 292, 0, 1, 0, g => andarilho(g, f + 2.1, { lanterna: 1, pano: vermelho() })); em(c, 398, 0, 1, 0, g => andarilho(g, f + 3.3, { lanterna: 1, pano: vermelho() })); }
// Livrinho de pano fechado. Origem no centro. w x h
function livro(c, w, h, o = {}) {
  mancha(c, [[-w / 2 + 9, -h / 2 + 10], [w / 2 + 10, -h / 2 + 10], [w / 2 + 10, h / 2 + 10], [-w / 2 + 9, h / 2 + 10]], tinta(.18), 1);
  mancha(c, [[-w / 2, -h / 2 + 5], [w / 2 + 6, -h / 2 + 5], [w / 2 + 6, h / 2 + 5], [-w / 2, h / 2 + 5]], claro(), 1);
  const p = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; mancha(c, p, mix('tinta', 'fundo', .07), 1); c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip();
  c.strokeStyle = papel(.07); c.lineWidth = 1.4; const e = Math.max(5, w / 44); c.beginPath(); for (let x = -w / 2; x < w / 2; x += e) { c.moveTo(x, -h / 2); c.lineTo(x, h / 2); } for (let y = -h / 2; y < h / 2; y += e) { c.moveTo(-w / 2, y); c.lineTo(w / 2, y); } c.stroke(); c.restore();
  traco(c, p, { w: Math.max(3, w / 60), reta: 1, fecha: true, boil: .5 });
  const x = -w / 2 + w * .1; traco(c, [[x, -h / 2 + 4], [x, h / 2 - 4]], { w: w / 70 + 1.5, cor: papel(.85), reta: 1, ini: .01, fim: .01, boil: .4 }); for (let i = 0; i < 5; i++) { const y = -h / 2 + h * (.1 + i * .2); traco(c, [[-w / 2, y], [x, y]], { w: w / 70 + 1.5, cor: papel(.85), reta: 1, ini: .01, fim: .01, boil: .4 }); }
  mancha(c, [[w * .2, -h * .4], [w * .4, -h * .4], [w * .4, h * .12], [w * .2, h * .12]], vermelho(), 1); traco(c, [[w * .22, -h * .385], [w * .38, -h * .385], [w * .38, h * .105], [w * .22, h * .105]], { w: w / 130 + 1, cor: papel(.8), reta: 1, fecha: true, boil: .4 });
  const F = h * .19; sinal(c, 'mulher', w * .3, -h * .255, F, {}); sinal(c, 'escrita', w * .3, -h * .03, F, {});
}
// Maos abertas, vistas por quem recebe. fase 'tras' = palmas e dedos; 'frente' = polegares sobre o livro
function dedo(g, q, w) { for (const [l, k] of [[w, tinta()], [w - 8, pele()]]) { g.beginPath(); curva(q).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = l; g.strokeStyle = k; g.stroke(); } }
function maos(c, parte, o = {}) {
  for (const s of [-1, 1]) em(c, s * 150, 0, [s, 1], 0, g => {
    if (parte === 'tras') {
      const dedos = [[-128, -118, -.42], [-108, -152, -.26], [-72, -168, -.1], [-36, -158, .06]];
      dedos.forEach(([x, y, a], i) => { const q = [[-66 + i * 21, -34], [lerp(-66 + i * 21, x, .55), lerp(-34, y, .55)], [x, y]]; dedo(g, q, 37); traco(g, [[x - 5, y + 24], [x + 6, y + 21]], { w: 2.2, a: .45 }); });
      forma(g, [[-74, -46], [-10, -62], [40, -20], [46, 40], [20, 84], [-50, 76], [-84, 20]], pele(), { w: 5 }); traco(g, [[-52, -20], [-14, 0], [2, 44]], { w: 3, a: .5 });
      const m = [[-64, 66], [44, 50], [176, 236], [-46, 262]]; mancha(g, m, vermelho(), 1); mancha(g, [[-64, 66], [44, 50], [58, 72], [-62, 90]], papel(), 1); traco(g, [[-64, 66], [-58, 160], [-46, 262]], { w: 7 }); traco(g, [[44, 50], [110, 140], [176, 236]], { w: 7, seed: 2 }); traco(g, [[-65, 66], [-10, 62], [45, 50]], { w: 6 }); traco(g, [[-62, 90], [0, 86], [58, 72]], { w: 4 }); traco(g, [[-10, 110], [10, 170], [20, 244]], { w: 4, a: .6 }); traco(g, [[34, 104], [70, 160], [96, 226]], { w: 4, a: .6 });
    } else { const q = [[34, 10], [26, -40], [-8, -78], [-34, -92]]; dedo(g, q, 42); traco(g, [[-40, -84], [-30, -76], [-20, -80]], { w: 2.6, a: .5 }); }
  });
}
// Aviaozinho de papel
function aviao(c) { mancha(c, [[70, -34], [-66, -10], [-20, 8]], claro(), 1); mancha(c, [[70, -34], [-20, 8], [-6, 44]], vermelho(), 1); mancha(c, [[70, -34], [-6, 44], [10, 20]], mix('destaque', 'tinta', .35), 1); mancha(c, [[70, -34], [10, 20], [52, 34]], claro(), 1); traco(c, [[70, -34], [-66, -10], [-20, 8], [70, -34], [-6, 44], [-20, 8]], { w: 5, reta: 1, ini: .02, fim: .02 }); traco(c, [[70, -34], [10, 20], [52, 34], [70, -34]], { w: 5, reta: 1, ini: .02, fim: .02 }); }
