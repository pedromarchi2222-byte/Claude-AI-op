// SOLE SWAY - original two-foot rhythm game. Every frame is a pure function of time t.
import * as THREE from 'three';
import { text } from './font.js';
import { beatAt } from './beat.js';
export { beatAt };
import { THEMES2, ROUND2, SKY2, makeProps2 } from './stages2.js';
import { THEMES3, ROUND3, SKY3, makeProps3, tile3, ground3 } from './stages3.js';
import { THEMES4, ROUND4, SKY4, makeProps4, tile4, ground4 } from './stages4.js';
import { THEMES5, ROUND5, SKY5, makeProps5, tile5, ground5 } from './stages5.js';
import { THEMES6, ROUND6, SKY6, makeProps6, tile6, ground6 } from './stages6.js';
import { THEMES7, ROUND7, SKY7, makeProps7, tile7, ground7 } from './stages7.js';
import { THEMES11, ROUND11, SKY11, makeProps11, tile11, ground11, cupGuy } from './stages11.js';
import { THEMES10, ROUND10, SKY10, makeProps10, tile10, ground10, silkShoe, lionHead } from './stages10.js';
import { THEMES9, ROUND9, SKY9, makeProps9, tile9, ground9 } from './stages9.js';
import { THEMES8, ROUND8, SKY8, makeProps8, tile8, ground8 } from './stages8.js';

THREE.ColorManagement.enabled = false;
export const W = 216, H = 384;             // low-res frame, upscaled x5 to 1080x1920
const LX = 1.08; let UPB = 4.4, AHEAD = 11;  // lane x, world units per beat, beats visible ahead
const TAU = Math.PI * 2, PI2 = Math.PI / 2;
const HD = !!globalThis.SOLE_HD;             // full-resolution mode, set by index.html from the song config
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => 1 - Math.pow(1 - clamp(k), 3);
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hsl = (h, s, l) => new THREE.Color().setHSL(((h % 1) + 1) % 1, s, l);
const C = c => (c instanceof THREE.Color ? c : new THREE.Color(c));

// ---------------------------------------------------------------- themes
export const THEMES = {
  club:   { sky: 0, fog: '#7a0fc4', L: '#ff2f9e', R: '#12d8ff', rail: ['#ff2fd0', '#00f0ff'], floor: ['#2a0a66', '#43129a'], ground: ['#3a0a80', '#5a12b8'], sway: .45 },
  beach:  { sky: 1, fog: '#ff6a5a', L: '#ff3d5e', R: '#00f0c8', rail: ['#ffe21a', '#ff4fa0'], floor: ['#8a1c9c', '#b02ab4'], ground: ['#00b4d0', '#12d6dc'], sway: .7 },
  pump:   { sky: 2, fog: '#0a86ff', L: '#ff5a1a', R: '#a8ff1a', rail: ['#b8ff1a', '#ffffff'], floor: ['#0a1f86', '#1236b8'], ground: ['#0a5ae0', '#0a78ff'], sway: .5 },
  tunnel: { sky: 3, fog: '#d0128a', L: '#ff3ddc', R: '#3dff7a', rail: ['#fff01a', '#ff2fd0'], floor: ['#4a0a5c', '#7a0f80'], ground: ['#6a0a78', '#9a1290'], sway: .6 },
  disco:  { sky: 4, fog: '#ff2f9a', L: '#ff2f6e', R: '#19e3ff', rail: ['#ffee1a', '#19e3ff'], floor: ['#2c0a78', '#5a14c0'], ground: ['#ff2fb0', '#7a1aff'], sway: 1.25 },
  candy:  { sky: 5, fog: '#ff5ac8', L: '#ff6a2a', R: '#22ff9a', rail: ['#ffffff', '#ff2f9e'], floor: ['#5a12a8', '#8a1ad0'], ground: ['#12c8ff', '#ff4fc0'], sway: 1.45 },
  city:   { sky: 6, fog: '#4a22e0', L: '#ff4fe0', R: '#38ffc4', rail: ['#38ffc4', '#ff4fe0'], floor: ['#140a5a', '#281490'], ground: ['#1c0f78', '#3018a8'], sway: .6 },
  ...THEMES2, ...THEMES3, ...THEMES4, ...THEMES5, ...THEMES6, ...THEMES7, ...THEMES8, ...THEMES9, ...THEMES10, ...THEMES11,
};
const ROUND = new Set(['pump', 'city', ...ROUND2, ...ROUND3, ...ROUND4, ...ROUND5, ...ROUND6, ...ROUND7, ...ROUND8, ...ROUND9, ...ROUND10, ...ROUND11]);

// ---------------------------------------------------------------- chart
export function buildNotes(song) {
  const notes = [];
  song.chart.forEach((bar, bi) => [...bar].forEach((ch, i) => {
    const beat = song.groove ? bi * 4 + (i >> 2) * 2 + song.groove[i % 4] : bi * 4 + i * 4 / bar.length; let len = 0;   // groove: swung slot positions
    if (ch === 'l' || ch === 'r') { let k = i + 1; while (bar[k] === '=') k++; len = (k - i) * 4 / bar.length - .5; }
    if ('LlB'.includes(ch)) notes.push({ beat, lane: -1, len, both: ch === 'B' });
    if ('RrB'.includes(ch)) notes.push({ beat, lane: 1, len, both: ch === 'B' });
  }));
  for (const [t, foot, hold] of song.sung || []) { const beat = beatAt(song, t); notes.push({ beat, lane: foot === 'L' ? -1 : 1, len: hold ? beatAt(song, t + hold) - beat : 0, both: false }); }   // steps on sung syllables, in seconds
  return notes.sort((a, b) => a.beat - b.beat).map((n, i) => ({ ...n, i }));
}

// ---------------------------------------------------------------- materials (retro shading: vertex light, fog, 64x64 textures)
const G = { uSway: { value: 0 }, uCurve: { value: .0042 }, uFog: { value: new THREE.Color() }, uFogN: { value: 16 }, uFogF: { value: 46 }, uHD: { value: 0 } };
const VS = `attribute vec3 color; varying vec3 vC; varying vec2 vUv; varying float vD; uniform float uSway,uCurve,uLit,uHD;
void main(){ vec4 w=modelMatrix*vec4(position,1.); float d=max(0.,-w.z); w.x+=uSway*d*d*.0040; w.y-=uCurve*d*d;
 vec3 n=normalize(mat3(modelMatrix)*normal); float l=.60+.52*max(0.,dot(n,normalize(vec3(.35,.85,.55))))+.10*max(0.,dot(n,vec3(-.8,.1,.3)));
 vC=color*mix(1.,l,uLit); if(uHD>.5){ vec3 e=normalize(cameraPosition-w.xyz),hv=normalize(e+normalize(vec3(.35,.85,.55))); vC=vC*(1.+.10*uLit)+uLit*(.55*pow(max(0.,dot(n,hv)),22.)+vec3(.30,.22,.42)*pow(1.-max(0.,dot(n,e)),3.)); } vUv=uv; vD=d; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS = `varying vec3 vC; varying vec2 vUv; varying float vD; uniform vec3 uFog,uTint; uniform float uFogN,uFogF,uUseMap,uAlpha,uAdd,uGlow; uniform sampler2D map;
void main(){ vec4 t=mix(vec4(1.),texture2D(map,vUv),uUseMap); if(t.a<.5) discard; vec3 c=t.rgb*vC*uTint+uGlow*vec3(1.);
 float f=smoothstep(uFogN,uFogF,vD); if(uAdd>.5){ gl_FragColor=vec4(c*uAlpha*(1.-f),1.);} else { gl_FragColor=vec4(mix(c,uFog,f*.92),uAlpha);} }`;
const blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.needsUpdate = true;
function mat({ map = null, tint = '#fff', lit = 1, add = false, alpha = 1, glow = 0, side = THREE.FrontSide } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader: FS, side, transparent: add || alpha < 1, depthWrite: !(add || alpha < 1),
    blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { ...G, map: { value: map || blank }, uUseMap: { value: map ? 1 : 0 }, uTint: { value: C(tint).clone() }, uLit: { value: lit }, uAlpha: { value: alpha }, uAdd: { value: add ? 1 : 0 }, uGlow: { value: glow } },
  });
}
const VC = mat(), GLOWM = mat({ lit: 0 });   // shared: vertex colour lit / unlit

// ---------------------------------------------------------------- geometry kit
class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  add(g, color, m, { grad = .22, facet = null } = {}) {
    g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(m); g.computeVertexNormals(); g.computeBoundingBox();
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, bb = g.boundingBox, hy = Math.max(.001, bb.max.y - bb.min.y);
    let col = C(color);
    for (let i = 0; i < P.count; i++) {
      if (facet && i % 3 === 0) col = C(facet[Math.floor(rnd(i + 3) * facet.length)]);
      const k = 1 - grad + grad * 1.4 * ((P.getY(i) - bb.min.y) / hy);
      this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i));
      this.c.push(col.r * k, col.g * k, col.b * k); this.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
    }
    return this;
  }
  static m(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  }
  box(w, h, d, x, y, z, c, r = [0, 0, 0], o) { return this.add(new THREE.BoxGeometry(w, h, d), c, Kit.m(x, y, z, ...r), o); }
  cyl(r1, r2, h, s, x, y, z, c, r = [0, 0, 0], o) { if (HD && s > 6) s *= 2; return this.add(new THREE.CylinderGeometry(r1, r2, h, s), c, Kit.m(x, y, z, ...r), o); }
  ball(r, d, x, y, z, c, s = [1, 1, 1], o) { return this.add(new THREE.IcosahedronGeometry(r, d), c, Kit.m(x, y, z, 0, 0, 0, ...s), o); }
  torus(R, r, a, b, x, y, z, c, rot = [0, 0, 0], o) { return this.add(new THREE.TorusGeometry(R, r, a, b), c, Kit.m(x, y, z, ...rot), o); }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); return g;
  }
}
function white(g) { const n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(n * 3).fill(1), 3)); return g; }
const plane = (w, h, sx = 1, sy = 1) => white(new THREE.PlaneGeometry(w, h, sx, sy));
const flat = (w, d, sz = 6) => white(new THREE.PlaneGeometry(w, d, 1, sz).rotateX(-Math.PI / 2));
const mesh = (g, m = VC) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o; };
function group(...parts) { const g = new THREE.Group(); g.add(...parts); return g; }

// ---------------------------------------------------------------- 64x64 textures
function tex(draw, { wrap = false, crisp = false } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); draw(x);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = HD ? THREE.LinearMipmapLinearFilter : crisp ? THREE.NearestFilter : THREE.NearestMipmapLinearFilter; if (HD) t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace;
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function solePrint(x, lane, ink, edge) {
  const f = lane < 0 ? 1 : -1; // big toe towards the centre
  const e = (cx, cy, rx, ry) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + .5)) ** 2)); x.fillRect(Math.round(cx - w), Math.round(cy + j), w * 2, 1); } };
  const print = g => { e(32 - f, 24, 15 + g, 13 + g); e(32 + f * 4, 14, 11 + g, 9 + g); if (g) x.fillRect(32 - f * 2 - 12, 28, 24, 18); e(32 - f * 3, 50, 10 + g, 8 + g); };
  x.fillStyle = edge; print(4); x.fillStyle = ink; print(0);
  x.fillStyle = edge; for (const y of [14, 21, 28]) x.fillRect(20, y, 24, 3); x.fillRect(27 - f * 3, 49, 10, 3);
}
function pawPrint(x, lane, ink, edge) { // kitten paw, tilted towards its own side
  const el = (cx, cy, rx, ry, g) => { x.beginPath(); x.ellipse(cx, cy, rx + g, ry + g, 0, 0, TAU); x.fill(); }, f = lane < 0 ? 1 : -1;
  for (const [g, c] of [[4, edge], [0, ink]]) { x.fillStyle = c; el(32, 42, 13, 11, g); el(24, 48, 7, 6, g); el(40, 48, 7, 6, g); el(14, 30 + f, 5.5, 7, g); el(25, 18 + f, 5.5, 8, g); el(39, 18 - f, 5.5, 8, g); el(50, 30 - f, 5.5, 7, g); }
  x.fillStyle = edge; el(32, 43, 6, 5, 0);
}
function heartPx(x, cx, cy, k) { ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'].forEach((r, j) => [...r].forEach((c, i) => c === 'X' && x.fillRect(cx + (i - 3.5) * k * 2, cy + (j - 3) * k * 2, k * 2, k * 2))); }
const mix = (a, b, k) => '#' + C(a).clone().lerp(C(b), k).getHexString();
function tileTex(theme, lane) {
  const T = THEMES[theme], c = lane < 0 ? T.L : T.R, d = mix(c, '#1a0040', .45), l = mix(c, '#ffffff', .55);
  return tex(x => {
    x.fillStyle = c; x.fillRect(0, 0, 64, 64);
    if (theme === 'club') { x.fillStyle = d; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) x.fillRect(i * 8, j * 8, 8, 8); }
    if (theme === 'beach') { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? c : (lane < 0 ? '#ffd21a' : '#ffffff'); x.fillRect(i * 8, 0, 8, 64); } }
    if (theme === 'pump') { x.fillStyle = d; x.beginPath(); x.arc(32, 32, 26, 0, TAU); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(32, 32, 21, 0, TAU); x.fill(); }
    if (theme === 'tunnel') { x.fillStyle = d; for (let y = -16; y < 80; y += 16) for (let k = 0; k < 32; k++) { x.fillRect(k, y + 32 - k, 1, 8); x.fillRect(63 - k, y + 32 - k, 1, 8); } }
    if (theme === 'disco') { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const r = rnd(i * 9 + j * 31 + lane); x.fillStyle = r > .75 ? '#ffffff' : r > .45 ? l : r > .2 ? c : d; x.fillRect(i * 8, j * 8, 7, 7); } }
    if (theme === 'candy') { for (let i = -64; i < 64; i += 16) { x.fillStyle = (i / 16) % 2 ? '#ffffff' : l; for (let y = 0; y < 64; y++) x.fillRect(i + y, y, 8, 1); } }
    if (theme === 'city') { x.fillStyle = d; for (let a = 0; a < 16; a += 2) { x.beginPath(); x.moveTo(32, 32); x.arc(32, 32, 32, a * TAU / 16, (a + 1) * TAU / 16); x.fill(); } }
    tile3(x, theme, { c, d, l, lane, rnd, TAU }); tile4(x, theme, { c, d, l, lane, rnd, TAU }); tile5(x, theme, { c, d, l, lane, rnd, TAU }); tile6(x, theme, { c, d, l, lane, rnd, TAU }); tile7(x, theme, { c, d, l, lane, rnd, TAU }); tile8(x, theme, { c, d, l, lane, rnd, TAU }); tile9(x, theme, { c, d, l, lane, rnd, TAU }); tile10(x, theme, { c, d, l, lane, rnd, TAU }); tile11(x, theme, { c, d, l, lane, rnd, TAU });
    if (theme === 'kitty') { x.fillStyle = l; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(i * 16 + (j % 2) * 8, j * 16, 4.5, 0, TAU); x.fill(); } }
    if (theme === 'silver') { for (let y = 0; y < 64; y++) { x.fillStyle = mix(c, '#ffffff', .5 + .5 * Math.sin(y / 64 * TAU * 2.2)); x.fillRect(0, y, 64, 1); } }
    if (theme === 'mic') { for (let q = 30; q > 3; q -= 3) { x.fillStyle = q % 2 ? c : d; x.beginPath(); x.arc(32, 32, q, 0, TAU); x.fill(); } }
    if (theme === 'sugar') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 64); x.fillStyle = c; x.beginPath(); for (let q = 0; q <= 40; q++) { const a = q * TAU / 40, r = 27 + 2.4 * Math.sin(a * 9); q ? x.lineTo(32 + r * Math.cos(a), 32 + r * Math.sin(a)) : x.moveTo(32 + r, 32); } x.fill(); for (let q = 0; q < 26; q++) { x.fillStyle = ['#ffffff', '#ffee1a', '#7a3aff', '#19c8ff'][q % 4]; const a = q * 2.4, r = 19 + 6 * rnd(q); x.fillRect(31 + r * Math.cos(a), 31 + r * Math.sin(a), q % 2 ? 4 : 2, q % 2 ? 2 : 4); } }
    if (theme === 'keys') { x.fillStyle = l; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 4; i++) { x.fillStyle = '#ffffff'; x.fillRect(i * 16 + 1, 0, 14, 64); } x.fillStyle = c; x.fillRect(0, 40, 64, 24); x.fillStyle = '#1a0a40'; for (const i of [1, 2, 3]) x.fillRect(i * 16 - 5, 0, 10, 30); }
    if (theme === 'mega') { x.fillStyle = l; for (const [a, b] of [[10, 10], [54, 12], [9, 40], [55, 42], [32, 58]]) heartPx(x, a, b, 1); }
    if (theme === 'encore') { x.fillStyle = l; for (let q = 0; q < 24; q += 2) { x.beginPath(); x.moveTo(32, 32); x.arc(32, 32, 46, q * TAU / 24, (q + 1) * TAU / 24); x.fill(); } }
    if (!ROUND.has(theme)) { x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 4); x.fillRect(0, 60, 64, 4); x.fillRect(0, 0, 4, 64); x.fillRect(60, 0, 4, 64); }
    else { x.lineWidth = 4; x.strokeStyle = '#fff'; x.beginPath(); x.arc(32, 32, 29, 0, TAU); x.stroke(); }
    (theme === 'kitty' ? pawPrint : solePrint)(x, lane, '#ffffff', mix(c, '#14002e', .72));
  }, { crisp: true });
}
function floorTex(theme, odd) {
  const T = THEMES[theme], [a, b] = T.floor;
  return tex(x => {
    x.fillStyle = odd ? a : b; x.fillRect(0, 0, 64, 64); x.fillStyle = odd ? b : a;
    if (['club', 'disco', 'candy', 'kitty', 'mega', 'silver', 'velvet', 'split', 'sound'].includes(theme)) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(i * 16, j * 16, 16, 16); }
    else if (theme === 'tunnel' || theme === 'pump') { for (const o of [0, 32]) for (let k = 0; k < 16; k++) { x.fillRect(o + k, 32 - k * 2, 1, 14); x.fillRect(o + 31 - k, 32 - k * 2, 1, 14); } }
    else { for (let y = 0; y < 64; y += 16) x.fillRect(0, y, 64, 8); }
    x.fillStyle = mix(b, '#ffffff', .55); x.fillRect(0, 61, 64, 3);          // beat line
    x.fillStyle = mix(T.rail[0], '#ffffff', .3); x.fillRect(31, 0, 2, 64);     // lane divider
  });
}
function groundTex(theme) {
  const T = THEMES[theme], [a, b] = T.ground;
  return tex(x => {
    x.fillStyle = a; x.fillRect(0, 0, 64, 64); x.fillStyle = b;
    if (ground3(x, theme, { a, b, rnd }) || ground4(x, theme, { a, b, rnd }) || ground5(x, theme, { a, b, rnd }) || ground6(x, theme, { a, b, rnd }) || ground7(x, theme, { a, b, rnd }) || ground8(x, theme, { a, b, rnd }) || ground9(x, theme, { a, b, rnd }) || ground10(x, theme, { a, b, rnd }) || ground11(x, theme, { a, b, rnd })) return;
    if (theme === 'beach') { for (let y = 0; y < 64; y++) for (let i = 0; i < 64; i++) if ((y + Math.round(3 * Math.sin(i / 64 * TAU * 2))) % 16 < 3) { x.fillStyle = '#d8ffff'; x.fillRect(i, y, 1, 1); } else if ((y + Math.round(3 * Math.sin(i / 64 * TAU * 2 + 1))) % 16 < 8) { x.fillStyle = b; x.fillRect(i, y, 1, 1); } }
    else if (theme === 'disco') { const p = ['#ff2fb0', '#7a1aff', '#19c8ff', '#ffdf1a', '#ff5a2a', '#2aff9a']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = p[Math.floor(rnd(i * 7 + j * 13) * 6)]; x.fillRect(i * 16, j * 16, 15, 15); } }
    else if (theme === 'candy') { for (let y = 0; y < 64; y++) for (let i = 0; i < 64; i++) if ((i + y) % 32 < 16) x.fillRect(i, y, 1, 1); }
    else if (theme === 'kitty') { x.fillStyle = '#ffffff'; for (const [a, b2] of [[16, 18], [48, 50]]) for (const [u, v, q] of [[0, 4, 6], [-8, -3, 3], [-3, -8, 3], [4, -8, 3], [9, -3, 3]]) { x.beginPath(); x.arc(a + u, b2 + v, q, 0, TAU); x.fill(); } }
    else if (theme === 'sugar') { for (let y = 0; y < 64; y++) for (let i = 0; i < 64; i++) { const q = (y + Math.round(4 * Math.sin(i / 64 * TAU * 2))) & 31; if (q < 10) { x.fillStyle = b; x.fillRect(i, y, 1, 1); } else if (q < 20) { x.fillStyle = '#ff8ac0'; x.fillRect(i, y, 1, 1); } } }
    else if (theme === 'keys') { x.fillStyle = b; x.fillRect(0, 0, 64, 2); x.fillRect(0, 32, 64, 2); x.fillRect(0, 26, 42, 13); x.fillRect(0, 0, 42, 7); x.fillRect(0, 58, 42, 6); }
    else if (theme === 'mega') { x.fillStyle = b; heartPx(x, 16, 16, 2); x.fillStyle = '#ffd21a'; heartPx(x, 48, 48, 2); }
    else if (theme === 'pump') { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) x.fillRect(i * 32, j * 32, 32, 32); }
    else { x.fillRect(0, 0, 64, 3); x.fillRect(0, 32, 64, 3); x.fillRect(0, 0, 3, 64); x.fillRect(32, 0, 3, 64); }
  }, { wrap: true });
}
const windowTex = tex(x => { x.fillStyle = '#2a1080'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const r = rnd(i * 17 + j * 5 + 2); x.fillStyle = r > .7 ? '#ffee5a' : r > .45 ? '#38ffc4' : r > .25 ? '#ff4fe0' : '#160850'; x.fillRect(3 + i * 10, 2 + j * 8, 7, 5); } });
const boltTex = tex(x => { x.fillStyle = '#2a0a66'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#00f0ff'; x.lineWidth = 4; x.strokeRect(4, 4, 56, 56); x.fillStyle = '#ffee1a'; x.beginPath(); [[38, 8], [16, 36], [30, 36], [24, 56], [48, 26], [34, 26]].forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.fill(); });

// ---------------------------------------------------------------- models
function sneakerGeo(c, c2 = '#ffffff', lane = 1) {
  const k = new Kit(), f = lane, dk = mix(c, '#200040', .4), lt = mix(c, '#ffffff', .35);
  // outline: heel at +z, toes at -z, big-toe side towards the centre line
  const pts = [[-.36, .98], [.36, .98], [.47, .72], [.42, .1], [.52 , -.45], [.44, -.86], [.16, -1.12], [-.18, -1.14], [-.42, -.9], [-.5, -.4], [-.36, .1], [-.46, .72]].map(([x, z]) => [x * -f, z]);
  if (HD) { const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal').getPoints(44); c.pop(); pts.splice(0, pts.length, ...c.map(v => [v.x, v.z])); }
  const slab = (sc, h, y, col, z0 = -9, o = {}) => { const s = new THREE.Shape(); pts.forEach(([x, z], i) => { const X = x * sc, Z = Math.max(z * sc, z0); i ? s.lineTo(X, -Z) : s.moveTo(X, -Z); }); k.add(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }), col, Kit.m(0, y, 0, -Math.PI / 2, 0, 0), o); };
  slab(1.12, .16, 0, '#ffffff', -9, { grad: .05 }); slab(1.14, .06, .1, c2, -9, { grad: 0 }); slab(1.02, .24, .17, c); slab(.8, .1, .4, '#ffffff', -9, { grad: .05 }); slab(1.0, .22, .4, c, -.5); slab(.96, .24, .6, dk, .22);
  if (HD) {
    slab(.97, .05, .60, lt, -.5, { grad: 0 }); slab(.93, .06, .82, c2, .24, { grad: 0 }); slab(.72, .09, .47, lt, -9, { grad: 0 });
    k.box(.5, .1, 1.05, 0, .72, -.16, '#ffffff', [.3, 0, 0], { grad: 0 }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.cyl(.045, .045, .62, 8, 0, .90 - i * .062, .16 - i * .2, i % 2 ? c2 : '#ffffff', [.3, 0, PI2 + s * .22], { grad: 0 });
    for (const s of [-1, 1]) { k.box(.05, .13, .95, s * .49, .42, .2, '#ffffff', [.42, 0, 0], { grad: 0 }).box(.05, .08, .7, s * .495, .27, .34, c2, [.42, 0, 0], { grad: 0 }); for (let i = 0; i < 4; i++) k.ball(.05, 1, s * .36, .86 - i * .07, .1 - i * .22, c2); }
    k.box(.16, .46, .07, 0, .58, .97, c2, [0, 0, 0], { grad: 0 });
    k.cyl(.33, .36, .34, 12, 0, .96, .56, '#ffffff', [.08, 0, 0], { grad: .1 }).torus(.31, .06, 8, 24, 0, 1.13, .575, '#ffffff', [PI2 + .08, 0, 0], { grad: 0 }).torus(.345, .035, 8, 24, 0, .98, .56, c, [PI2 + .08, 0, 0], { grad: 0 }).cyl(.27, .27, .02, 12, 0, 1.135, .575, '#1c0636', [.08, 0, 0], { grad: 0 });
    return k.geo();
  }
  k.box(.6, .1, 1.0, 0, .67, -.12, lt, [.26, 0, 0], { grad: 0 });                          // tongue
  for (let i = 0; i < 4; i++) k.box(.74, .09, .12, 0, .84 - i * .065, .2 - i * .24, i % 2 ? c2 : '#ffffff', [.26, 0, 0], { grad: 0 }); // laces
  for (const s of [-1, 1]) k.box(.05, .1, .9, s * .49, .44, .2, '#ffffff', [.45, 0, 0], { grad: 0 }).box(.05, .1, .6, s * .49, .3, .36, c2, [.45, 0, 0], { grad: 0 });
  k.box(.14, .5, .07, 0, .56, .97, c2, [0, 0, 0], { grad: 0 });                            // heel strip
  k.cyl(.27, .3, .42, 8, 0, .98, .6, '#ffffff', [.12, 0, 0], { grad: .12 }).cyl(.285, .29, .12, 8, 0, 1.04, .605, c2, [.12, 0, 0], { grad: 0 }).cyl(.19, .19, .03, 8, 0, 1.2, .63, dk, [.12, 0, 0], { grad: 0 }); // ankle sock
  return k.geo();
}
function bikeParts(c, c2) {
  const f = new Kit().box(.22, .2, 2.3, 0, .1, 0, '#ffffff').box(1.1, .16, .24, 0, .08, 1.05, c2).box(1.1, .16, .24, 0, .08, -1.05, c2)
    .box(.2, 1.7, .22, 0, 1.0, .55, c, [.25, 0, 0]).box(.5, .18, .8, 0, 1.95, .8, '#1a0040').box(.2, 1.6, .2, 0, 1.2, -.75, c, [-.22, 0, 0]).box(1.2, .12, .14, 0, 2.05, -.95, c2)
    .box(.12, .12, .6, -.54, 2.12, -1.15, '#ffffff').box(.12, .12, .6, .54, 2.12, -1.15, '#ffffff').box(.16, .16, 1.3, 0, 1.0, -.1, c, [-.3, 0, 0]);
  const w = new Kit().cyl(.92, .92, .2, 12, 0, 0, 0, c2, [0, 0, Math.PI / 2]).cyl(.7, .7, .24, 12, 0, 0, 0, '#1a0040', [0, 0, Math.PI / 2]).box(.28, 1.4, .18, 0, 0, 0, '#ffffff').box(.28, .18, 1.4, 0, 0, 0, '#ffffff');
  return [f.geo(), w.geo()];
}
const geoCache = {}; const once = (k, f) => geoCache[k] || (geoCache[k] = f());
const heartGeo = () => { const k = new Kit(), px = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...']; px.forEach((r, j) => [...r].forEach((c, i) => c === 'X' && k.box(.34, .34, .34, (i - 3) * .34, (2.5 - j) * .34, 0, j < 2 ? '#ff6ab8' : '#ff1f7a', [0, 0, 0], { grad: 0 }))); k.box(.3, .3, .36, -.68, .55, .02, '#ffffff'); return k.geo(); };
const starGeo = () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .5 : 1.1, a = i * TAU / 10 + Math.PI / 2; i ? s.lineTo(r * Math.cos(a), r * Math.sin(a)) : s.moveTo(r * Math.cos(a), r * Math.sin(a)); } return new Kit().add(new THREE.ExtrudeGeometry(s, { depth: .4, bevelEnabled: false }), '#ffe81a', Kit.m(0, 0, -.2)).geo(); };

// each prop returns {obj, anim(beat)}; side = -1 | 1, i = index along the road
const PROPS = {
  club(side, i) {
    if (i % 3 === 2) { const w = mesh(once('panel', () => white(new THREE.BoxGeometry(.5, 4.6, 3.4))), once('panelM', () => mat({ map: boltTex, lit: .3 }))); w.position.set(side * 5.6, 1.4, 0); return { obj: group(w), anim: b => { w.scale.y = 1 + .06 * pulse(b); } }; }
    const alt = i % 2, [f, w] = once('bike' + alt, () => bikeParts(alt ? '#ff2fb0' : '#7a3dff', alt ? '#00f0ff' : '#ffee1a')), wm = mesh(w); wm.position.set(0, 1.0, -.9);
    const b = group(mesh(f), wm); b.scale.setScalar(1.45); b.position.set(side * 5.0, -1.1, 0); b.rotation.y = side * 1.0;
    return { obj: group(b), anim: t => { wm.rotation.x = -t * Math.PI; b.rotation.z = .13 * Math.sin(t * Math.PI / 2); } };
  },
  beach(side, i) {
    if (i % 3 === 1) { const g = once('umb', () => { const k = new Kit().cyl(.09, .09, 3.4, 6, 0, 1.7, 0, '#ffffff'); const g = new THREE.ConeGeometry(1.9, 1, 8); k.add(g, '#ff3d5e', Kit.m(0, 3.5, 0), { facet: ['#ff3d5e', '#ffffff', '#ffd21a'] }); k.box(3.2, .3, 2.6, 0, -.05, 0, '#ffe08a'); return k.geo(); }); const m = mesh(g); m.position.set(side * 4.9, -1.1, 0); return { obj: group(m), anim: t => { m.rotation.z = .1 * Math.sin(t * Math.PI / 2); m.rotation.y = t * .3; } }; }
    const trunk = once('palmT', () => { const k = new Kit(); for (let j = 0; j < 6; j++) k.cyl(.2 - j * .012, .26 - j * .012, .85, 6, Math.sin(j * .3) * .3, .4 + j * .8, 0, j % 2 ? '#c8641e' : '#e8862e'); k.ball(1.2, 0, 0, -.3, 0, '#ffe08a', [1.3, .4, 1.3]); return k.geo(); });
    const top = once('palmL', () => { const k = new Kit(); for (let j = 0; j < 7; j++) { const a = j * TAU / 7; k.box(.62, .1, 1.7, Math.sin(a) * .9, .1, Math.cos(a) * .9, j % 2 ? '#12e07a' : '#a8ff3a', [.15, a, 0]); k.box(.44, .1, 1.3, Math.sin(a) * 2.1, -.45, Math.cos(a) * 2.1, j % 2 ? '#0ac06a' : '#7ae82a', [.75, a, 0]); } k.ball(.26, 0, .25, -.2, .2, '#ff7a1a').ball(.26, 0, -.25, -.22, .1, '#ff7a1a'); return k.geo(); });
    const l = mesh(top); l.position.set(.3, 4.9, 0); const p = group(mesh(trunk), l); p.position.set(side * (4.5 + (i % 2) * 1.2), -1.1, 0); p.scale.setScalar(1.1 + (i % 2) * .25);
    return { obj: group(p), anim: t => { p.rotation.z = .2 * Math.sin(t * Math.PI / 2); l.rotation.z = .14 * Math.sin(t * Math.PI / 2 - .5); } };
  },
  pump(side, i) {
    if (i % 2) { const g = once('kettle', () => new Kit().ball(1.05, 1, 0, 1, 0, '#ff5a1a', [1, .95, 1]).torus(.55, .17, 5, 8, 0, 2.05, 0, '#ffffff').cyl(.7, .8, .2, 8, 0, .1, 0, '#a8ff1a').box(.9, .5, .1, 0, 1, 1.0, '#ffffff').geo()); const m = mesh(g); m.position.set(side * 4.7, -1.1, 0); m.scale.setScalar(1.2); return { obj: group(m), anim: t => { const s = stomp(t + (side > 0 ? 1 : 0), 2); m.position.y = -1.1 + s * 1.3; m.rotation.z = side * s * .25; } }; }
    const col = ['#ff2f7a', '#a8ff1a', '#ffe21a', '#19e3ff'][(i / 2) % 4 | 0];
    const g = once('db' + col, () => { const k = new Kit().cyl(.17, .17, 3.4, 6, 0, 0, 0, '#ffffff', [0, 0, Math.PI / 2]); for (const s of [-1, 1]) k.cyl(.95, .95, .42, 8, s * 1.15, 0, 0, col, [0, 0, Math.PI / 2]).cyl(.7, .7, .36, 8, s * 1.52, 0, 0, '#ffffff', [0, 0, Math.PI / 2]); return k.geo(); });
    const m = mesh(g); m.position.set(side * 5.4, 1, 0); return { obj: group(m), anim: t => { m.position.y = 1.4 + 1.5 * Math.sin(t * Math.PI / 2 + (side > 0 ? Math.PI : 0)); m.rotation.z = .35 * Math.sin(t * Math.PI / 2); m.rotation.y = side * .4; } };
  },
  tunnel(side, i) {
    if (side < 0) return null;
    const mt = mat({ lit: .25, tint: '#fff' }), g = once('ring', () => { const g = new Kit().torus(6.2, .34, 4, 8, 0, 0, 0, '#ffffff', [0, 0, Math.PI / 8], { grad: 0 }).geo(); return g; });
    const m = mesh(g, mt); m.position.y = 2.6; const dots = mesh(once('rdots', () => { const k = new Kit(); for (let j = 0; j < 8; j++) k.ball(.5, 0, 6.2 * Math.cos(j * TAU / 8 + Math.PI / 8), 6.2 * Math.sin(j * TAU / 8 + Math.PI / 8), 0, j % 2 ? '#fff01a' : '#19e3ff'); return k.geo(); })); dots.position.y = 2.6;
    return { obj: group(m, dots), dense: true, anim: t => { m.rotation.z = dots.rotation.z = (i % 2 ? 1 : -1) * t * .22; mt.uniforms.uTint.value.setHSL(((i * .13 + t * .06) % 1), 1, .58); m.scale.setScalar(1 + .05 * pulse(t)); dots.scale.copy(m.scale); } };
  },
  disco(side, i) {
    if (i % 2) { // speaker tower
      const g = once('spk', () => { const k = new Kit().box(2.2, 5, 1.8, 0, 2.5, 0, '#5a14e0').box(2.3, .25, 1.9, 0, 5.05, 0, '#ffee1a').box(2.3, .25, 1.9, 0, .1, 0, '#ffee1a'); return k.geo(); }), c = once('cone', () => new Kit().cyl(.85, .85, .16, 10, 0, 0, 0, '#ffffff', [Math.PI / 2, 0, 0]).cyl(.68, .68, .2, 10, 0, 0, .02, '#ff2fb0', [Math.PI / 2, 0, 0]).cyl(.3, .3, .26, 8, 0, 0, .05, '#ffee1a', [Math.PI / 2, 0, 0]).geo());
      const a = mesh(c), b = mesh(c); a.position.set(0, 1.4, .95); b.position.set(0, 3.6, .95); const s = group(mesh(g), a, b); s.position.set(side * 5.2, -1.1, 0); s.rotation.y = side * -.3;
      return { obj: group(s), anim: t => { const k = 1 + .22 * pulse(t); a.scale.set(k, k, 1); b.scale.set(k, k, 1); s.rotation.z = .1 * Math.sin(t * Math.PI / 2); } };
    }
    const g = once('ball', () => new Kit().ball(1.35, 2, 0, 0, 0, '#fff', [1, 1, 1], { grad: 0, facet: ['#ffffff', '#ff7ad8', '#7ae8ff', '#c89aff', '#ffffff', '#ffe86a'] }).geo()), m = mesh(g), rope = mesh(once('rope', () => new Kit().box(.1, 8, .1, 0, 5, 0, '#ffffff').geo()));
    const beam = mesh(once('beam', () => white(new THREE.CylinderGeometry(.15, 1.7, 9, 6, 1, true))), mat({ tint: ['#ff2fb0', '#19e3ff', '#ffe81a'][(i / 2 | 0) % 3], add: true, lit: 0, alpha: .32, side: THREE.DoubleSide })); beam.position.y = -4.6; const piv = group(beam);
    const p = group(m, rope, piv); p.position.set(side * 4.4, 5.0, 0);
    return { obj: group(p), anim: t => { m.rotation.y = t * .8; p.rotation.z = .18 * Math.sin(t * Math.PI / 2); piv.rotation.z = side * -.25 + .3 * Math.sin(t * Math.PI / 2 + i); } };
  },
  candy(side, i) {
    if (i % 3 === 1) { const m = mesh(once('heart', heartGeo)); m.scale.setScalar(1.35); m.position.set(side * 4.6, 2.4, 0); return { obj: group(m), anim: t => { m.position.y = 2.6 + .7 * Math.sin(t * Math.PI / 2 + i); m.rotation.y = .6 * Math.sin(t * Math.PI / 2); m.scale.setScalar(1.35 + .25 * pulse(t)); } }; }
    if (i % 3 === 2) { const m = mesh(once('star', starGeo)); m.scale.setScalar(1.5); m.position.set(side * 5, 3.4, 0); return { obj: group(m), anim: t => { m.rotation.z = side * t * .4; m.rotation.y = .7 * Math.sin(t * Math.PI / 2); } }; }
    const cols = [['#ff2f9e', '#ffee1a'], ['#19c8ff', '#ff2f9e'], ['#a8ff1a', '#7a1aff'], ['#ff7a1a', '#19e3ff']][(i / 3 | 0) % 4]; const m = mesh(once('snk' + cols + side, () => sneakerGeo(cols[0], cols[1], side))); m.scale.setScalar(2.0); m.position.set(side * 4.8, -1.1, 0); m.rotation.y = Math.PI + side * .5;
    return { obj: group(m), anim: t => { const s = stomp(t + (side > 0 ? 1 : 0), 2); m.position.y = -1.1 + 2.0 * s; m.rotation.x = -.35 * s; } };
  },
  city(side, i) {
    if (i % 4 === 3) { const r = PROPS.club(side, 0); return r; }
    const h = 4 + rnd(i * 3 + side) * 5, m = mesh(once('bld', () => { const g = white(new THREE.BoxGeometry(2.8, 1, 3)); g.translate(0, .5, 0); return g; }), once('bldM' + i % 3, () => mat({ map: windowTex, lit: .5, tint: ['#ffffff', '#c8b0ff', '#a8ffe8'][i % 3] }))), cap = mesh(once('cap', () => new Kit().box(3, .25, 3.2, 0, 0, 0, '#ff4fe0').box(.12, 1.4, .12, .6, .7, 0, '#38ffc4').geo()), GLOWM);
    const x = side * (5.4 + rnd(i) * 1.2); m.position.set(x, -1.1, 0); cap.position.set(x, 0, 0);
    return { obj: group(m, cap), anim: t => { const k = h * (.82 + .24 * Math.abs(Math.sin(t * Math.PI / 2 + i * 1.7)) + .1 * pulse(t)); m.scale.y = k; cap.position.y = k - 1.1; } };
  },
};
let K2 = null; const props = k => PROPS[k] || (K2 ||= (T => ({ ...makeProps2(T), ...makeProps3(T), ...makeProps4(T), ...makeProps5(T), ...makeProps6(T), ...makeProps7(T), ...makeProps8(T), ...makeProps9(T), ...makeProps10(T), ...makeProps11(T) }))({ THREE, Kit, mesh, group, once, mat, tex, white, pulse, stomp, rnd, sneakerGeo, heartGeo, starGeo, disco: PROPS.disco, TAU }))[k];
const kick = b => Math.pow(1 - (((b % 1) + 1) % 1), 3);                             // every beat: moves things, never brightens large areas
const pulse = b => Math.pow(1 - (((b % 2) + 2) % 2) / 2, 3);                     // half-time pulse (1.3 Hz)
const stomp = (b, p) => { const k = (((b / p) % 1) + 1) % 1; return 4 * k * (1 - k); }; // hop arc

// ---------------------------------------------------------------- sky
const SKY_FS = `uniform float uB,uA,uM,uMix,uSx,uP,uPx; uniform vec2 uR;
#define TAU 6.2831853
vec3 hue(float h){ return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); }
vec3 vivid(float h){ vec3 c=hue(h); return mix(vec3(dot(c,vec3(.33))),c,1.)*.92+.08*c.gbr; }
vec3 band(float v,vec3 a,vec3 b,vec3 c,vec3 d){ v=fract(v)*4.; return v<1.?a:v<2.?b:v<3.?c:d; }
float h21(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
${SKY2}${SKY3}${SKY4}${SKY5}${SKY6}${SKY7}${SKY8}${SKY9}${SKY10}${SKY11}vec3 sky(float m,vec2 uv){
  vec2 p=(uv-vec2(.5+uSx*.10,.63))*vec2(uR.x/uR.y,1.); float r=length(p),a=atan(p.y,p.x)/TAU; vec3 c; if(m>85.5) return sky11(m,uv,p,r,a); if(m>76.5) return sky10(m,uv,p,r,a); if(m>65.5) return sky9(m,uv,p,r,a); if(m>54.5) return sky8(m,uv,p,r,a); if(m>44.5) return sky7(m,uv,p,r,a); if(m>35.5) return sky6(m,uv,p,r,a); if(m>27.5) return sky5(m,uv,p,r,a); if(m>20.5) return sky4(m,uv,p,r,a); if(m>13.5) return sky3(m,uv,p,r,a); if(m>6.5) return sky2(m,uv,p,r,a);
  if(m<.5){ c=band(log(r+.03)*1.1-uB*.125+a*2.,vec3(.20,.0,.52),vec3(1.,.10,.66),vec3(.48,.06,1.),vec3(.0,.86,1.)); c=mix(c,vec3(.48,.06,.77),smoothstep(.12,.0,r)); }
  else if(m<1.5){ float y=uv.y; c=mix(vec3(1.,.42,.30),mix(vec3(1.,.16,.55),vec3(.40,.05,.85),smoothstep(.78,1.02,y)),smoothstep(.6,.80,y)); c=floor(c*7.+.5)/7.;
    float s=fract(a*7.+uB*.02); if(s<.5) c=mix(c,vec3(1.,.62,.15),.38*smoothstep(.75,.2,r));
    float R=.185+.012*uP; float rr=length(p-vec2(0.,.05)); if(rr<R){ float k=(p.y-.05+R)/(2.*R); c=mix(vec3(1.,.15,.55),vec3(1.,.95,.12),floor(k*6.)/5.); if(k<.55 && fract(k*9.-uB*.25)<.36*(1.-k)) c=vec3(1.,.36,.42); } }
  else if(m<2.5){ float z=abs(fract(uv.x*4.+.25*sin(uB*1.5708))-.5)*.16; c=band((uv.y+z)*5.-uB*.125,vec3(.0,.28,1.),vec3(.0,.80,1.),vec3(.66,1.,.10),vec3(.05,.42,.95)); }
  else if(m<3.5){ float k=floor(fract(a*12.+uB*.06+log(r+.02)*.35)*2.),j=floor(fract(log(r+.02)*2.4-uB*.25)*2.); c=abs(k-j)<.5?vec3(1.,.10,.62):vec3(1.,.90,.10); if(k<.5&&j<.5) c=vec3(.42,.05,.95); c=mix(c,vec3(.82,.07,.54),smoothstep(.10,.0,r)); }
  else if(m<4.5){ float k=fract(a*9.+uB*.0625+.05*sin(uB*1.5708)); c=band(k,vec3(1.,.12,.62),vec3(1.,.90,.10),vec3(.10,.86,1.),vec3(.50,.08,1.)); float d=length(fract(uv*vec2(5.,9.)+vec2(0.,uB*.06))-.5); if(d<.16+.08*uP) c=mix(c,vec3(1.),.75); }
  else if(m<5.5){ c=vivid(floor((log(r+.05)*.55+a*1.-uB*.07+.05*sin(p.x*18.+uB*1.57))*12.)/12.); c=mix(c,vec3(1.),.10); }
  else { float y=uv.y; float w=.035*sin(uv.x*9.+uB*.4)+.02*sin(uv.x*17.-uB*.7); c=mix(vec3(.30,.14,.90),vec3(.10,.03,.42),smoothstep(.62,1.,y)); float l=(y+w-.72)/.05; if(l>0.&&l<5.) c=mix(c,band(floor(l)/4.+uB*.0625,vec3(1.,.30,.88),vec3(.20,1.,.76),vec3(.40,.30,1.),vec3(.10,.80,1.)),.85-.12*l); vec2 g=floor(uv*uR/uPx/3.); if(h21(g)>.985) c=mix(c,vec3(1.),.4+.6*step(.5,fract(h21(g+3.)+uB*.125))); }
  return c; }
float bayer(vec2 p){ p=floor(mod(p,4.)); float v=0.; vec2 q=mod(p,2.); v+=4.*(q.x*2.+q.y*3.-4.*q.x*q.y); q=floor(p/2.); v+=q.x*2.+q.y*3.-4.*q.x*q.y; return (v+.5)/16.; }
void main(){ vec2 uv=gl_FragCoord.xy/uR; vec3 c=bayer(floor(gl_FragCoord.xy/uPx/3.))<uMix?sky(uM,uv):sky(uA,uv); gl_FragColor=vec4(c,1.); }`;

const POST_FS = `uniform sampler2D t; uniform vec2 uR; uniform float uFlash,uP; varying vec2 v;
float bayer(vec2 p){ p=floor(mod(p,4.)); vec2 q=mod(p,2.); float r=4.*(q.x*2.+q.y*3.-4.*q.x*q.y); q=floor(p/2.); r+=q.x*2.+q.y*3.-4.*q.x*q.y; return (r+.5)/16.; }
void main(){ vec3 c=texture2D(t,v).rgb; float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,1.16); c=mix(c,vec3(1.),uFlash); c=clamp(c,0.,1.);
 c=floor(c*20.+.5)/20.; gl_FragColor=vec4(c,1.); }`;

// ---------------------------------------------------------------- game
export class Game {
  constructor(song, canvas) {
    this.song = song; this.notes = buildNotes(song); this.spb = 60 / song.bpm;
    if (song.unitsPerBeat) { UPB = song.unitsPerBeat; AHEAD = 48.4 / UPB; }
    const hd = this.hd = HD, k = hd ? 5 : 1, RW = this.RW = W * k, RH = this.RH = H * k; G.uHD.value = hd ? 1 : 0; this.bars = song.chart.length;
    const r = this.r = new THREE.WebGLRenderer({ canvas: hd ? canvas : undefined, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(RW, RH, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; this.out = canvas;
    const hc = hd ? document.createElement('canvas') : canvas; hc.width = W; hc.height = H; this.ctx = hc.getContext('2d', { willReadFrequently: true }); this.ctx.imageSmoothingEnabled = false;
    const F = hd ? THREE.LinearFilter : THREE.NearestFilter, RT = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { minFilter: F, magFilter: F, ...o }); this.rt = RT(RW, RH, hd ? { samples: 4 } : {});
    if (hd) { this.skyRT = RT(RW / 2, RH / 2, { depthBuffer: false }); this.b1 = RT(RW / 4, RH / 4, { depthBuffer: false }); this.b2 = RT(RW / 4, RH / 4, { depthBuffer: false }); this.hudT = new THREE.CanvasTexture(hc); this.hudT.magFilter = this.hudT.minFilter = THREE.NearestFilter; this.hudT.generateMipmaps = false; this.hudT.premultiplyAlpha = true; }
    this.cam = new THREE.PerspectiveCamera(62, W / H, .1, 200);
    const quad = new THREE.PlaneGeometry(2, 2), vs = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,.9999,1.); }';
    this.sky = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: SKY_FS, depthTest: false, depthWrite: false, uniforms: { uB: { value: 0 }, uA: { value: 0 }, uM: { value: 0 }, uMix: { value: 0 }, uSx: { value: 0 }, uP: { value: 0 }, uPx: { value: hd ? 2.5 : 1 }, uR: { value: hd ? new THREE.Vector2(RW / 2, RH / 2) : new THREE.Vector2(W, H) } } });
    this.post = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: POST_FS, depthTest: false, depthWrite: false, uniforms: { t: { value: this.rt.texture }, uR: { value: new THREE.Vector2(W, H) }, uFlash: { value: 0 }, uP: { value: 0 } } });
    const mk = m => { const s = new THREE.Scene(), q = new THREE.Mesh(quad, m); q.frustumCulled = false; s.add(q); return s; };
    if (hd) {
      const sh = (fs, un) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, depthTest: false, depthWrite: false, uniforms: un });
      this.copyS = mk(sh('uniform sampler2D t; varying vec2 v; void main(){ gl_FragColor=vec4(texture2D(t,v).rgb,1.); }', { t: { value: this.skyRT.texture } }));
      this.brightM = sh('uniform sampler2D t; uniform vec2 d; varying vec2 v; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(float(i-(i/2)*2)-.5,float(i/2)-.5)*2.; c+=texture2D(t,v+o*d).rgb; } c*=.25; float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.72,1.05,m*.75+n*.35),1.); }', { t: { value: this.rt.texture }, d: { value: new THREE.Vector2(1 / RW, 1 / RH) } });
      this.blurM = sh('uniform sampler2D t; uniform vec2 d; varying vec2 v; void main(){ vec3 c=texture2D(t,v).rgb*.2; for(int i=1;i<6;i++){ float f=float(i),w=.2*exp(-f*f*.09); c+=(texture2D(t,v+d*f*1.4).rgb+texture2D(t,v-d*f*1.4).rgb)*w*.72; } gl_FragColor=vec4(c,1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
      this.brightS = mk(this.brightM); this.blurS = mk(this.blurM);
      this.post = sh(`uniform sampler2D t,b,h; uniform float uFlash,uP,uDark,uRain,uB,uHush,uHard,uKick,uGl; varying vec2 v; float h1(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); } void main(){ vec3 c=texture2D(t,v).rgb; vec2 vg=vec2(0.); if(uHard>.5){ float sl=floor(v.y*26.),st=floor(uB*8.); vg.x=uGl*step(.50,h1(vec2(sl,st)))*(h1(vec2(sl,st+7.))-.5)*.22; vec2 w=.5+(v-.5)*(1.-.020*uKick)+vg,ds=(v-.5)*(.0016+.0085*uKick+.030*uGl); c=vec3(texture2D(t,w+ds).r,texture2D(t,w).g,texture2D(t,w-ds).b); c=mix(c,c*c*(3.-2.*c),.30); c*=.955+.045*step(.5,fract(v.y*320.)); } float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,1.14); vec3 bl=texture2D(b,v).rgb; c=1.-(1.-clamp(c,0.,1.))*(1.-bl*(.34+.10*uP)); vec2 q=(v-.5)*vec2(.9,1.); c*=1.-.22*smoothstep(.34,.74,length(q)); if(uDark>.5){ c*=1.-.50*smoothstep(.26,.70,length(q)); c=mix(c*vec3(.94,.95,1.04),c*vec3(1.05,1.,.94),smoothstep(.1,.7,dot(c,vec3(.3,.59,.11))));
 for(int i=0;i<2;i++){ float f=float(i); vec2 w=vec2(v.x*(46.+26.*f)+v.y*(7.+3.*f),v.y*(5.+2.*f)+uB*(5.5+2.*f)),g=floor(w); float k=h1(vec2(g.x,floor(w.y+h1(vec2(g.x,f))*9.)+f*31.)); w=vec2(fract(w.x)-.5,fract(w.y+h1(vec2(g.x,f))*9.)); if(k>.72&&abs(w.x)<.045+.02*f&&w.y<.42) c+=uRain*(.17-.05*f)*vec3(.70,.82,1.)*smoothstep(0.,.2,w.y); } c*=1.-.66*uHush*smoothstep(-.12,.42,length(q)+.15); } c=mix(c,vec3(1.),uFlash); vec4 u=texture2D(h,v+vg*.6); c=c*(1.-u.a)+u.rgb; gl_FragColor=vec4(clamp(c,0.,1.),1.); }`, { t: { value: this.rt.texture }, b: { value: this.b1.texture }, h: { value: this.hudT }, uFlash: { value: 0 }, uP: { value: 0 }, uDark: { value: 0 }, uRain: { value: 0 }, uB: { value: 0 }, uHush: { value: 0 }, uHard: { value: 0 }, uKick: { value: 0 }, uGl: { value: 0 } });
    }
    this.skyS = mk(this.sky); this.postS = mk(this.post); this.scene = new THREE.Scene();
    this.buildWorld(); this.buildActors(); this.scoreTable(); if (hd) this.hdExtras();
  }
  sec(beat) { const S = this.song.sections; let i = 0; while (i + 1 < S.length && S[i + 1].bar * 4 <= beat) i++; return i; }
  theme(beat) { return this.song.sections[this.sec(beat)].theme; }

  buildWorld() {
    const w = this.world = new THREE.Group(); this.scene.add(w); this.items = [];
    const last = Math.ceil(this.song.duration / this.spb) + AHEAD + 4;
    const put = (obj, beat, anim, ext = 1) => { obj.position.z = -beat * UPB; obj.visible = false; w.add(obj); this.items.push({ obj, beat, anim, ext }); };
    const fg = flat(4.5, UPB, 4), gg = flat(70, UPB * 2, 4), rg = new Kit().box(.26, .3, UPB / 2, 0, 0, 0, '#fff', [0, 0, 0], { grad: .1 }).geo(), bar = flat(4.5, .22, 1);
    { const uv = gg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 14, uv.getY(i) * 2); }
    const barM = mat({ lit: 0, tint: '#ffffff' }), under = new Kit().box(4.7, .9, UPB, 0, -.5, 0, '#fff', [0, 0, 0], { grad: .5 }).geo();
    const M = {}; for (const k in THEMES) { const T = THEMES[k]; M[k] = { f: [0, 1].map(o => mat({ map: floorTex(k, o), lit: 0 })), g: mat({ map: groundTex(k), lit: 0 }), r: T.rail.map(c => mat({ tint: c, lit: .35 })), u: mat({ tint: T.floor[1] }) }; }
    this.railM = M;
    for (let b = -3; b < last; b++) {
      const k = this.theme(Math.max(0, b)), m = M[k], g = new THREE.Group();
      const f = mesh(fg, m.f[((b % 2) + 2) % 2]); f.position.z = -UPB / 2; const u = mesh(under, m.u); u.position.z = -UPB / 2; g.add(u, f);
      if (b % 4 === 0) { const q = mesh(bar, barM); q.position.y = .015; g.add(q); }
      for (const s of [-1, 1]) for (const h of [0, 1]) { const q = mesh(rg, m.r[(((b + h) % 2) + 2) % 2]); q.position.set(s * 2.36, .1, -UPB / 4 - h * UPB / 2); g.add(q); }
      if (((b % 2) + 2) % 2 === 0) { const q = mesh(gg, m.g); q.position.set(0, -1.15, -UPB); g.add(q); }
      put(g, b, null, 2);
    }
    // roadside props; the section boundary itself scrolls towards the player
    let i = 0; for (let b = 1; b < last; b += 1, i++) {
      const k = this.theme(b), dense = k === 'tunnel'; if (!dense && b % 2) { i--; continue; }
      for (const s of [-1, 1]) { const p = props(k)(s, i); if (p) put(p.obj, b, p.anim); }
    }
    // section gates
    this.song.sections.forEach((s, n) => { if (!n) return; const T = THEMES[s.theme], k = new Kit(); for (let j = 0; j < 9; j++) { const a = Math.PI * j / 8, c = [T.L, '#ffffff', T.R][j % 3]; k.box(2.7, .8, .8, -5.6 * Math.cos(a), 9.6 * Math.sin(a) - .9, 0, c, [0, 0, Math.atan2(9.6 * Math.cos(a), 5.6 * Math.sin(a))], { grad: 0 }); } put(group(mesh(k.geo(), mat({ lit: .3 }))), s.bar * 4, null); });
    // tiles
    const tileBox = white(new THREE.BoxGeometry(1.86, .3, 1.86)), tileCyl = white(new THREE.CylinderGeometry(.96, .96, .3, HD ? 36 : 12).rotateY(-Math.PI / 2)), top = flat(1.86, 1.86, 1), disc = white(new THREE.CircleGeometry(.96, HD ? 36 : 12).rotateX(-Math.PI / 2));
    this.tm = {}; for (const k in THEMES) for (const l of [-1, 1]) { const c = l < 0 ? THEMES[k].L : THEMES[k].R; this.tm[k + l] = { top: mat({ map: tileTex(k, l), lit: 0 }), side: mat({ tint: mix(c, '#200050', .25) }), hold: mat({ tint: mix(c, '#ffffff', .15), lit: .4 }), hot: mat({ tint: '#ffffff', lit: 0 }) }; }
    this.tiles = this.notes.map(n => {
      const k = this.theme(n.beat), m = this.tm[k + n.lane], rd = ROUND.has(k), g = new THREE.Group();
      const s = mesh(rd ? tileCyl : tileBox, m.side), t = mesh(rd ? disc : top, m.top); s.position.y = .17; t.position.y = .33; g.add(s, t); g.position.x = n.lane * LX;
      let trail = null; if (n.len) { trail = group(mesh(new Kit().box(1.0, .16, 1, 0, .1, -.5, '#fff', [0, 0, 0], { grad: 0 }).geo(), m.hold), mesh(new Kit().box(.4, .18, 1, 0, .11, -.5, '#fff', [0, 0, 0], { grad: 0 }).geo(), m.hot)); trail.position.x = n.lane * LX; w.add(trail); trail.visible = false; }
      if (n.len && this.song.wavy && n.beat >= (this.song.wavy.from ?? -99) && n.beat < (this.song.wavy.to ?? 1e9)) { w.remove(trail); trail = group(...[[.86, .12, m.hold], [.34, .15, m.hot]].map(([W2, y, mt]) => { const o = mesh(white(new THREE.PlaneGeometry(W2, 1, 1, 48).rotateX(-Math.PI / 2)), mt); o.position.y = y; o.userData.w = W2; return o; })); trail.position.x = n.lane * LX; trail.userData.wavy = true; w.add(trail); trail.visible = false; }
      g.visible = false; w.add(g); return { n, g, trail };
    });
  }

  buildActors() {
    const s = this.scene, shoe = l => (this.song.shoes || [['#ff2f9e', '#ffee1a'], ['#12c8ff', '#a8ff1a']])[l < 0 ? 0 : 1]; this.feet = {}; this.recept = {}; this.flashes = {};
    const ringT = tex(x => { x.clearRect(0, 0, 64, 64); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 6); x.fillRect(0, 58, 64, 6); x.fillRect(0, 0, 6, 64); x.fillRect(58, 0, 6, 64); });
    const shoeGeo = this.song.shoeStyle === 'silk' ? (c, c2, l) => silkShoe({ THREE, Kit, TAU, mix }, c, c2, l) : sneakerGeo;   // shoe model for the player and the guide character
    const ringG = flat(2.12, 2.12, 1), fade = tex(x => { for (let y = 0; y < 16; y++) { const v = Math.round(255 * Math.pow(y / 15, 1.7)); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, y * 4, 64, 4); } }, { crisp: true });
    for (const l of [-1, 1]) {
      const f = mesh(shoeGeo(...shoe(l), l)); f.scale.setScalar(.92); s.add(f); this.feet[l] = f;
      const m = mat({ map: ringT, lit: 0 }); const q = mesh(ringG, m); q.position.set(l * LX, .03, 0); s.add(q); this.recept[l] = { q, m };
      const fm = mat({ map: fade, add: true, lit: 0, alpha: .5 }), fl = mesh(flat(2.1, 9, 3), fm); fl.position.set(l * LX, .04, -4.2); const pm = mat({ map: fade, add: true, lit: 0, alpha: .5, side: THREE.DoubleSide }), pl = mesh(white(new THREE.CylinderGeometry(1.0, .95, 3.0, HD ? 32 : 12, 1, true)), pm); pl.position.set(l * LX, 1.5, 0); s.add(fl, pl); this.flashes[l] = { fl, fm, pl, pm };
    }
    this.cubes = []; const cg = white(new THREE.BoxGeometry(.2, .2, .2)); for (let i = 0; i < 84; i++) { const m = mat({ lit: .4 }), c = mesh(cg, m); c.visible = false; s.add(c); this.cubes.push({ c, m }); }
    this.rings = []; const rg = white(new THREE.RingGeometry(.86, 1, HD ? 48 : 20).rotateX(-Math.PI / 2)); for (let i = 0; i < 6; i++) { const m = mat({ add: true, lit: 0 }), c = mesh(rg, m); c.visible = false; s.add(c); this.rings.push({ c, m }); }
    // mascot: a gym-ready boombox leading the way, mirrored so its feet match the player's lanes
    const B = this.boom = new THREE.Group(), body = this.boomBody = new THREE.Group(), k = new Kit();
    const rk = this.song.mascot === 'rocker', rv = this.song.mascot === 'raven', tv = this.song.mascot === 'telly', dv = this.song.mascot === 'diver', ch = this.song.mascot === 'champ', tp = this.song.mascot === 'tape', li = this.song.mascot === 'lion', cu = this.song.mascot === 'cup', by = (a, b, c) => rk ? a : rv ? b : c; if (!rk && !rv && !tv && !dv && !ch && !tp && !li && !cu) k.box(3.5, 2.1, 1, 0, 0, 0, '#ffd21a').box(3.6, .16, 1.06, 0, -.98, 0, '#ff7a1a').box(3.62, .34, 1.12, 0, .86, 0, '#ff2f9e').box(3.64, .1, 1.14, 0, .86, 0, '#ffffff')
      .box(.16, .6, .2, -1.2, 1.35, 0, '#ffffff').box(.16, .6, .2, 1.2, 1.35, 0, '#ffffff').box(2.56, .18, .22, 0, 1.68, 0, '#ffffff').box(.06, 1.3, .06, 1.62, 1.7, -.2, '#e0e0ff', [0, 0, -.35]).ball(.16, 0, 1.86, 2.3, -.2, '#ff2f9e')
      .box(1.5, .62, .1, 0, -.5, .52, '#2a0a66').box(.2, .2, .14, -.6, -.34, .55, '#ffffff').box(.24, .2, .14, -.38, -.52, .55, '#38ffc4').box(.56, .2, .14, 0, -.64, .55, '#ffee1a').box(.24, .2, .14, .38, -.52, .55, '#ff4fe0').box(.2, .2, .14, .6, -.34, .55, '#ffffff');
    if (dv) { // brass diving helmet with portholes, a teal fin crest and a shell horn for the lead
      k.ball(1.75, 4, 0, .1, -.55, '#d98c22', [1.18, .98, .6], { grad: .5 }).cyl(1.45, 1.75, .42, 18, 0, -1.42, -.35, '#ffc83a').cyl(1.8, 1.8, .16, 18, 0, -1.66, -.35, '#8a4a10');
      for (const x of [-1, 1]) { k.torus(.82, .15, 8, 28, x * .98, .12, .47, '#ffd86a'); for (let j = 0; j < 8; j++) k.ball(.08, 1, x * .98 + .84 * Math.cos(j * TAU / 8 + .3), .12 + .84 * Math.sin(j * TAU / 8 + .3), .62, '#8a4a10', [1, 1, 1], { grad: 0 }); k.cyl(.42, .5, .35, 14, x * 2.05, .1, -.5, '#ffc83a', [0, 0, Math.PI / 2]); }
      for (let j = 0; j < 7; j++) { const a = (j - 3) * .27; k.add(new THREE.ConeGeometry(.24, 1.5 - .14 * Math.abs(j - 3), 4), j % 2 ? '#00ffd0' : '#00b8c8', Kit.m(1.55 * Math.sin(a), .25 + 1.95 * Math.cos(a), -.5, 0, 0, -a, 1, 1, .4)); } for (let j = 0; j < 7; j++) k.ball(.1, 1, -1.35 + j * .45, -1.42, 1.12 - .07 * (j - 3) ** 2, '#8a4a10', [1, 1, 1], { grad: 0 });
      const D = [.62, -.42, .66]; for (let j = 0; j < 7; j++) k.ball(.13 + j * .062, 2, .06 + D[0] * j * .2, -.72 + D[1] * j * .2, .62 + D[2] * j * .2, j % 2 ? '#ff9a7a' : '#ffd8c0'); k.cyl(.62, .40, .30, 18, .06 + D[0] * 1.42, -.72 + D[1] * 1.42, .62 + D[2] * 1.42, '#ffe8d8', [.75, 0, -.72]).cyl(.48, .48, .31, 18, .06 + D[0] * 1.44, -.72 + D[1] * 1.44, .62 + D[2] * 1.44, '#d83a5a', [.75, 0, -.72], { grad: 0 });
      this.hornRings = [0, 1, 2, 3].map(j => { const m = mat({ tint: j % 2 ? '#00ffd0' : '#ffd24a', lit: 0, add: true, alpha: .9 }), q = mesh(white(new THREE.TorusGeometry(.5, .07, 6, 30)), m); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...D).normalize()); q.visible = false; body.add(q); return { q, m, D }; });
    }
    if (ch) { // trophy cup with big handles, a star and a winged heart that floats out of reach
      const pts = [[0, -1.7], [1.0, -1.7], [1.05, -1.4], [.62, -1.2], [1.35, -.85], [1.85, -.1], [2.02, .8], [2.06, 1.3], [1.86, 1.3], [1.7, .7], [0, .3]].map(([a, b]) => new THREE.Vector2(a, b));
      k.add(new THREE.LatheGeometry(pts, 30), '#ff3aa6', Kit.m(0, 0, -.5, 0, 0, 0, 1, 1, .52), { grad: .45 }).add(new THREE.TorusGeometry(2.0, .13, 8, 34), '#ffe27a', Kit.m(0, 1.3, -.5, Math.PI / 2, 0, 0, 1, .52, 1)).add(new THREE.TorusGeometry(1.3, .1, 6, 30), '#ffe27a', Kit.m(0, -.95, -.5, Math.PI / 2, 0, 0, 1, .52, 1)).cyl(1.15, 1.3, .3, 20, 0, -1.72, -.4, '#ffc83a');
      for (const x of [-1, 1]) k.torus(.82, .17, 8, 24, x * 2.25, .35, -.5, '#ffd24a').torus(.80, .12, 8, 28, x * .98, .12, .42, '#fff0b0').box(.16, 1.3, .1, x * .12, .1, .5, '#ff7ac8', [0, 0, 0], { grad: 0 });
      k.add(starGeo(), '#ffe81a', Kit.m(0, 1.0, .5, 0, 0, 0, .36, .36, .4), { grad: 0 }); for (const x of [-.55, 0, .55]) k.box(.2, .2, .1, x, -.62, .42, '#fff0b0', [0, 0, Math.PI / 4], { grad: 0 });
      const w = new Kit().add(heartGeo(), '#ff1f7a', Kit.m(0, 0, 0, 0, 0, 0, .62, .62, .7), { grad: 0 }); for (const x of [-1, 1]) for (let j = 0; j < 3; j++) w.box(.85 - j * .2, .2, .12, x * (1.15 + .1 * j), .32 - j * .24, -.05, '#ffffff', [0, 0, x * (.5 - j * .22)], { grad: 0 }); this.crush = mesh(w.geo()); body.add(this.crush);
    }
    if (cu) cupGuy(k, { THREE, Kit, TAU });   // party cup with a gold chain
    if (li) lionHead(k, { THREE, Kit, TAU });   // lion-dance head
    if (tp) { // cassette tape: the two reels are its eyes, a loose ribbon waves behind
      k.box(4.1, 2.6, .8, 0, .1, -.15, '#ff6a3a', [0, 0, 0], { grad: .4 }).box(4.2, .14, .86, 0, 1.38, -.15, '#ffe04a').box(4.2, .14, .86, 0, -1.18, -.15, '#ffe04a').box(3.6, 1.75, .08, 0, .28, .27, '#fff4dc', [0, 0, 0], { grad: 0 });
      ['#ff2f7a', '#ffb01a', '#1ae0d0'].forEach((c, i) => k.box(3.6, .11, .1, 0, -.18 - i * .13, .275, c, [0, 0, 0], { grad: 0 })); k.box(2.9, .1, .1, 0, 1.0, .28, '#2a1038', [0, 0, 0], { grad: 0 });
      k.box(2.7, .5, .3, 0, -.93, .2, '#c83a2a').box(.22, .22, .06, -.9, -.93, .37, '#2a1038', [0, 0, 0], { grad: 0 }).box(.22, .22, .06, .9, -.93, .37, '#2a1038', [0, 0, 0], { grad: 0 }).box(.8, .16, .06, 0, -.93, .37, '#ffe04a', [0, 0, 0], { grad: 0 });
      for (const x of [-1, 1]) { k.torus(.84, .13, 8, 28, x * .98, .12, .36, '#2a1038'); for (const y of [-.98, 1.18]) k.cyl(.1, .1, .1, 8, x * 1.88, y, .27, '#ffffff', [Math.PI / 2, 0, 0], { grad: 0 }); }
      this.ribbon = Array.from({ length: 16 }, (_, j) => { const q = mesh(once('rib' + j % 2, () => new Kit().box(.34, .2, .05, 0, 0, 0, j % 2 ? '#7a3a5a' : '#4a1a4a', [0, 0, 0], { grad: 0 }).geo())); body.add(q); return q; });
    }
    if (tv) { // old television: test-pattern stripes, rabbit ears, dials and a small heart lamp
      k.box(3.9, 2.7, 1.1, 0, .1, -.05, '#3b2a8c').box(3.98, .16, 1.16, 0, -1.2, -.05, '#ff2fb4').box(3.98, .16, 1.16, 0, 1.42, -.05, '#18f0ff').box(3.0, 1.9, .7, 0, .1, -.75, '#241a5c').box(3.5, 2.2, .1, 0, .1, .48, '#0b0820', [0, 0, 0], { grad: 0 });
      ['#ffffff', '#ffe22e', '#19ebff', '#2eff80', '#ff2ab8', '#ff333d', '#3d4dff'].forEach((c, i) => k.box(.46, .34, .06, -1.38 + i * .46, -.78, .54, c, [0, 0, 0], { grad: 0 }));
      for (const x of [-1, 1]) k.cyl(.045, .045, 1.9, 6, x * .62, 2.2, -.1, '#e4e0ff', [0, 0, -x * .5]).ball(.17, 1, x * 1.08, 3.03, -.1, x < 0 ? '#ff2fb4' : '#18f0ff').cyl(.13, .13, .16, 10, x * 1.62, .98, .54, '#ffe22e', [Math.PI / 2, 0, 0], { grad: 0 });
      k.ball(.3, 1, 0, 1.5, -.1, '#241a5c', [1.6, .8, 1]).add(heartGeo ? heartGeo() : new THREE.BoxGeometry(.3, .3, .1), '#ff2a5a', Kit.m(0, 1.02, .56, 0, 0, 0, .2, .2, .2), { grad: 0 });
    }
    if (rk) {
      k.box(3.5, 2.1, 1, 0, 0, 0, '#241c22').box(3.6, .14, 1.06, 0, -.98, 0, '#c8964a').box(3.6, .14, 1.06, 0, .98, 0, '#c8964a').box(3.1, .5, .1, 0, -.62, .5, '#4a3c40', [0, 0, 0], { grad: 0 }); for (let i = 0; i < 9; i++) k.box(.05, .5, .12, -1.4 + i * .35, -.62, .51, '#1a1216', [0, 0, 0], { grad: 0 });
      k.box(1.3, .1, .14, 0, -.42, .56, '#e8dcc8', [0, 0, 0], { grad: 0 }).box(.5, .22, .14, 0, -.5, .55, '#8a1c20', [0, 0, 0], { grad: 0 });
      const H = ['#3a2418', '#4c301e', '#2c1a12']; k.box(3.9, .5, 1.3, 0, 1.25, -.05, H[0]).box(3.2, .36, 1.2, 0, 1.6, -.1, H[1]).box(2.0, .24, 1.0, 0, 1.86, -.1, H[0]); // long hair with a centre parting
      for (const x of [-1, 1]) { for (let i = 0; i < 6; i++) k.box(.34, 2.5 + .5 * rnd(i + 3), .3, x * (1.92 + .05 * (i % 2)), -.05 - .2 * rnd(i), .5 - i * .24, H[i % 3], [0, 0, x * (.05 + .03 * i)]); for (let i = 0; i < 4; i++) k.box(.36, .62 - i * .1, .22, x * (.35 + i * .4), 1.12 - i * .05, .58, H[(i + 1) % 3], [0, 0, x * .5]); }
      for (let i = 0; i < 13; i++) { const q = Math.PI * (i / 12), X = -1.3 * Math.cos(q); k.ball(.08, 0, X, -.95 - .5 * Math.sin(q), .62, '#c8a868', [1, 1, 1], { grad: 0 }); } k.add(new THREE.ConeGeometry(.2, .7, 5), '#e8dcc8', Kit.m(0, -1.75, .62, Math.PI, 0, 0, 1, 1, .4));
    }
    if (rv) {
      k.box(3.5, 2.1, 1, 0, 0, 0, '#2a2046').box(3.6, .12, 1.06, 0, -.98, 0, '#c4bcec').box(3.62, .1, 1.08, 0, .98, 0, '#c4bcec').box(1.5, .62, .08, 0, -.66, .5, '#140c26', [0, 0, 0], { grad: 0 });
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.box(.42, .06, .06, 0, -.45 - i * .15, .57, '#ff2a54', [0, 0, s * .38], { grad: 0 }); for (const x of [-1, 1]) for (let i = 0; i < 4; i++) k.ball(.05, 0, x * .24, -.42 - i * .15, .58, '#e8e0ff', [1, 1, 1], { grad: 0 });
      k.box(.44, .13, .12, 0, -.24, .54, '#c8143a', [0, 0, 0], { grad: 0 }); for (const x of [-1, 1]) for (let i = 0; i < 3; i++) k.box(.07, .26, .05, x * (.62 + i * .34 + .1), .88 + .05 * i, .62, '#0c0818', [0, 0, -x * (.1 + i * .28)], { grad: 0 });
      const H = ['#15101f', '#1e1730', '#0e0a16'], b5 = '#3a8cff'; k.box(3.95, .5, 1.35, 0, 1.25, -.05, H[0]).box(3.3, .34, 1.2, 0, 1.6, -.1, H[1]).box(2.1, .2, 1.0, 0, 1.84, -.1, H[0]);
      for (const x of [-1, 1]) { for (let i = 0; i < 6; i++) k.box(.36, 3.3 + .4 * rnd(i + 7), .3, x * (1.94 + .05 * (i % 2)), -.42 - .15 * rnd(i), .52 - i * .24, i === 1 ? b5 : H[i % 3], [0, 0, x * (.03 + .015 * i)]); for (let i = 0; i < 4; i++) k.box(.38, .52 - i * .07, .2, x * (.28 + i * .42), 1.2 - i * .03, .6, H[(i + 1) % 3], [0, 0, x * .42]); }
      for (const x of [-1, 1]) { const w = new THREE.Shape(); [[0, 0], [.7, 1.1], [1.9, 1.5], [1.75, .75], [2.0, .15], [1.35, .3], [1.15, -.4], [.7, -.05], [.3, -.55]].forEach(([X, Y], i) => i ? w.lineTo(x * X, Y) : w.moveTo(0, 0)); k.add(new THREE.ExtrudeGeometry(w, { depth: .1, bevelEnabled: false }), '#4a2a6e', Kit.m(x * 1.7, .55, -.75, 0, x * .2, 0), { grad: .3 }).box(1.4, .1, .14, x * 2.3, 1.5, -.7, '#8a5cc0', [0, 0, x * .85]); }
      k.box(1.9, .16, .2, 0, -1.12, .5, '#0c0818'); for (const x of [-.09, .09]) k.ball(.14, 1, x, -1.3, .62, '#ff1c46', [1, 1, .7], { grad: 0 }); k.add(new THREE.ConeGeometry(.21, .3, 4), '#ff1c46', Kit.m(0, -1.5, .62, Math.PI, 0, 0, 1, 1, .5), { grad: 0 });
    }
    if (this.song.mascot === 'cat') { // cat-ear headband, whiskers and a striped tail
      for (const x of [-1, 1]) { k.add(new THREE.ConeGeometry(.62, 1.15, 4), '#ffd21a', Kit.m(x * 1.32, 1.55, .05, 0, Math.PI / 4, x * -.12)).add(new THREE.ConeGeometry(.38, .75, 4), '#ff6ab4', Kit.m(x * 1.32, 1.48, .32, 0, Math.PI / 4, x * -.12)); for (const y of [-.12, .1]) k.box(.75, .05, .05, x * 1.15, -.55 + y, .62, '#ffffff', [0, 0, x * y * 1.6], { grad: 0 }); }
      for (let i = 0; i < 7; i++) k.cyl(.17, .19, .45, 8, 1.9 + Math.sin(i * .55) * .5, -.7 + i * .36, -.55, i % 2 ? '#ff7a1a' : '#ffd21a', [0, 0, -.45 + i * .16]);
    }
    if (this.song.mascot === 'fiesta') { // street cap tilted to one side, gold chain with a star
      const g = new THREE.SphereGeometry(1.15, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); k.add(g, '#1ad0ff', Kit.m(-.35, 1.62, .1, 0, 0, .16, 1.25, .85, 1)).box(1.9, .14, 1.0, -.5, 1.66, 1.1, '#ff2f8e', [.1, .25, .16]).ball(.16, 1, -.52, 2.6, .1, '#ffe21a').box(.7, .4, .1, -.45, 2.05, 1.16, '#ffffff', [-.45, 0, .16]);
      for (let i = 0; i < 17; i++) { const a = Math.PI * (i / 16), X = -1.75 * Math.cos(a); k.ball(.13, 1, X, -.42 - .62 * Math.sin(a), .66, i % 2 ? '#fff0a0' : '#ffc000', [1, 1, 1], { grad: 0 }); }
      const st = new THREE.Shape(); for (let q = 0; q < 10; q++) { const r = q % 2 ? .17 : .38, a = q * TAU / 10 + Math.PI / 2; q ? st.lineTo(r * Math.cos(a), r * Math.sin(a)) : st.moveTo(r * Math.cos(a), r * Math.sin(a)); } k.add(new THREE.ExtrudeGeometry(st, { depth: .14, bevelEnabled: false }), '#ffd21a', Kit.m(0, -1.3, .66), { grad: 0 });
    }
    body.add(mesh(k.geo())); this.eyes = [];
    const eye = new Kit().cyl(.72, .72, .14, 12, 0, 0, 0, '#ffffff', [Math.PI / 2, 0, 0]).cyl(.55, .55, .18, 12, 0, 0, .02, by('#d87a1a', '#2a9cff', '#7a1aff'), [Math.PI / 2, 0, 0]).cyl(.3, .3, .22, 8, 0, 0, .04, by('#120808', '#060818', '#1a0040'), [Math.PI / 2, 0, 0]).box(.16, .16, .05, -.12, .14, .17, '#ffffff').geo();
    for (const x of [-1, 1]) { const e = mesh(eye); e.position.set(x * .98, .12, .55); body.add(e); this.eyes.push(e); }
    this.arms = [-1, 1].map(x => { const a = mesh(new Kit().cyl(.16, .16, 1.3, 6, x * .6, 0, 0, by('#2a2026', '#241a3e', '#ff7a1a'), [0, 0, Math.PI / 2]).cyl(.22, .22, .24, 6, x * 1.02, 0, 0, '#ffffff', [0, 0, Math.PI / 2]).ball(.32, 0, x * 1.38, 0, 0, '#ffffff').geo()); a.position.set(x * 1.7, .05, 0); body.add(a); return a; });
    this.legs = [-1, 1].map(x => { const leg = mesh(new Kit().cyl(.17, .17, 1.2, 6, 0, -.55, 0, by('#2c3a58', '#241a3e', '#ff7a1a')).geo()), sh = mesh(shoeGeo(...shoe(x), -x)); sh.rotation.y = Math.PI; sh.position.set(0, -1.75, .25); sh.scale.setScalar(.78); const g = group(leg, sh); g.position.set(x * .85, -1, 0); B.add(g); return g; });
    B.add(body); s.add(B);
    this.disc = mesh(new Kit().cyl(2.6, 2.0, .4, 10, 0, 0, 0, '#ffffff', [0, 0, 0], { facet: cu ? ['#f0142e', '#7a2cff', '#ffd04a', '#ffffff', '#a80a2a'] : li ? ['#e0141e', '#ffd04a', '#1ab89a', '#fff4d8', '#a80c18'] : tp ? ['#ff5a3a', '#2a1038', '#1ae0d0', '#ffe04a', '#ffffff'] : ch ? ['#ff3aa6', '#2a0a26', '#2ae0ff', '#ffc83a', '#ffffff'] : dv ? ['#ffc83a', '#0a6a78', '#00ffd0', '#12384a', '#ffe8a0'] : rk ? ['#4a4048', '#5c5058', '#3a3038', '#6a5c60'] : rv ? ['#2a2050', '#3a2c6a', '#1e1640', '#4a3a80'] : ['#ff2f9e', '#19e3ff', '#ffee1a', '#7a1aff', '#ffffff'] }).geo()); s.add(this.disc);
  }

  hdExtras() {
    const soft = (tint, add) => new THREE.ShaderMaterial({ vertexShader: VS, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { ...G, uLit: { value: 0 }, uTint: { value: C(tint).clone() }, uAlpha: { value: 1 } }, fragmentShader: `varying vec3 vC; varying vec2 vUv; varying float vD; uniform vec3 uTint; uniform float uAlpha; void main(){ float k=pow(clamp(1.-length(vUv-.5)*2.,0.,1.),1.5)*uAlpha*(1.-smoothstep(18.,44.,vD)); gl_FragColor=${add ? 'vec4(uTint*k,1.)' : 'vec4(uTint,k)'}; }` });
    this.soft = soft; this.shadow = {}; const q = flat(1, 1, 1);
    for (const l of [-1, 1]) { const m = soft('#08001c', false), o = mesh(q, m); o.position.set(l * LX, .045, .1); this.scene.add(o); this.shadow[l] = { o, m }; }
    const gm = {}; for (const t of this.tiles) { const key = this.theme(t.n.beat) + t.n.lane, T = THEMES[this.theme(t.n.beat)]; const o = mesh(q, gm[key] ||= soft(mix(t.n.lane < 0 ? T.L : T.R, '#ffffff', .15), true)); o.scale.set(4.4, 1, 4.4); o.position.y = .03; o.renderOrder = 1; t.g.add(o); }
    const last = this.song.duration / this.spb + AHEAD, cg = white(new THREE.OctahedronGeometry(.13)), cm = {};
    for (let b = 0; b < last; b += .5) { const T = THEMES[this.theme(b)], g = new THREE.Group(); for (let j = 0; j < 3; j++) { const col = [T.L, T.R, '#ffffff'][j], o = mesh(cg, cm[col] ||= mat({ tint: mix(col, '#ffffff', .35), lit: 0 })), s = b * 6 + j; o.position.set((rnd(s) - .5) * 13, 1 + rnd(s + .3) * 7, (rnd(s + .6) - .5) * 2); if (Math.abs(o.position.x) < 2.6) o.position.y += 3; o.userData = [o.position.y, rnd(s + .9) * 6]; g.add(o); } g.position.z = -b * UPB; g.visible = false; this.world.add(g); this.items.push({ obj: g, beat: b, ext: 1, anim: t => g.children.forEach(o => { o.position.y = o.userData[0] + .5 * Math.sin(t * Math.PI / 2 + o.userData[1]); o.rotation.y = t + o.userData[1]; o.scale.setScalar(.7 + .6 * Math.abs(Math.sin(t * .8 + o.userData[1]))); }) }); }
  }
  scoreTable() {
    let combo = 0, score = 0, prev = -1; this.states = this.notes.map(n => { combo++; const m = combo >= 100 ? 8 : combo >= 50 ? 4 : combo >= 25 ? 3 : combo >= 10 ? 2 : 1; score += 100 * m * (n.len ? 3 : 1); prev = n.beat; return { beat: n.beat, combo, mult: m, score }; });
  }
  footY(l, beat) { // foot height from the chart: lifts before a step, slams exactly on the beat
    let prev = null, next = null; for (const n of this.notes) { if (n.lane !== l) continue; if (n.beat <= beat) prev = n; else { next = n; break; } }
    const s = this.spb, rest = .62 + .1 * Math.sin(beat * Math.PI / 2 + (l > 0 ? Math.PI : 0)), sincePrev = prev ? (beat - prev.beat - prev.len) * s : 9, toNext = next ? (next.beat - beat) * s : 9;
    let y = rest; if (sincePrev < .3) y = lerp(.3, rest, ease((sincePrev - .07) / .2)); if (toNext < .22) { const up = 1.15, k = toNext / .22; const lift = k > .4 ? lerp(up, y, (k - .4) / .6) : lerp(.3, up, Math.pow(k / .4, .6)); y = sincePrev < .07 ? y : lift; }
    return { y, squash: prev && beat - prev.beat - prev.len < .4 ? Math.exp(-Math.max(0, beat - prev.beat - prev.len) * 9) : 0, holding: prev && prev.len && beat < prev.beat + prev.len };
  }

  render(t) {
    const S = this.song, beat = beatAt(S, t), si = this.sec(Math.max(0, beat)), th = S.sections[si].theme, T = THEMES[th], next = S.sections[si + 1], p = pulse(beat);
    const toNext = next ? next.bar * 4 - beat : 99, NT = next ? THEMES[next.theme] : T, blend = clamp((1 - toNext) / 1);
    const swayAmt = lerp(T.sway, NT.sway, blend), sw = Math.sin(beat * Math.PI / 4) * swayAmt;      // left..right once every 8 beats
    G.uSway.value = sw; G.uFog.value.copy(C(T.fog)).lerp(C(NT.fog), blend);
    // sky
    const u = this.sky.uniforms; u.uB.value = beat; u.uA.value = T.sky; u.uM.value = NT.sky; u.uMix.value = blend; u.uSx.value = sw; u.uP.value = p;
    if (S.dark && this.hd) { const q = this.post.uniforms; q.uDark.value = 1; q.uB.value = beat; q.uRain.value = lerp(T.rain || 0, NT.rain || 0, blend); q.uHush.value = (S.stops || []).reduce((m, z) => Math.max(m, clamp((beat - z.beat) / .4) * clamp((z.beat + z.len - beat) / .12)), 0); }
    // camera: rolls side to side on the half-time beat, tiny punch on the pulse
    const roll = Math.sin(beat * Math.PI / 2) * .022 * (0.5 + swayAmt); this.cam.position.set(Math.sin(beat * Math.PI / 4) * .12 * swayAmt, 5.35 - .05 * p, 6.1 - .12 * p); this.cam.up.set(Math.sin(roll), Math.cos(roll), 0); this.cam.lookAt(0, .55, -5.0);
    if (S.hard) { // hard techno: punch, shake and tilt on every kick, glitch on each new stage
      const kk = (S.hard.on || [[S.hard.from, S.hard.to]]).some(([a, b]) => beat >= a && beat < b) ? kick(beat) * (S.hard.amp ?? 1) : 0, n = Math.floor(beat), q = this.post.uniforms; let gl = 0; S.sections.forEach((s, i) => { const d = beat - s.bar * 4; if (i && d > -.25 && d < .75) gl = Math.max(gl, (d < 0 ? .5 : 1 - d / .75) * (s.bar * 4 === S.hard.from ? 1.6 : 1) * (S.hard.glitch ?? 1)); });
      this.cam.position.x += (rnd(n) - .5) * .20 * kk; this.cam.position.y -= .16 * kk; this.cam.position.z -= .40 * kk; const r2 = roll + (n % 2 ? 1 : -1) * .016 * kk; this.cam.up.set(Math.sin(r2), Math.cos(r2), 0); this.cam.lookAt(0, .55, -5.0); q.uHard.value = 1; q.uKick.value = kk; q.uGl.value = gl;
    }
    // world scroll
    this.world.position.z = beat * UPB; for (const o of this.items) { const d = o.beat - beat; o.obj.visible = d > -2.2 - o.ext && d < AHEAD; if (o.obj.visible && o.anim) o.anim(beat); }
    for (const k in this.railM) this.railM[k].r.forEach((m, i) => m.uniforms.uGlow.value = .22 * ((Math.floor(beat) + i) % 2 ? 0 : 1 - (((beat % 1) + 1) % 1)));
    for (const { n, g, trail } of this.tiles) {
      const d = n.beat - beat; g.visible = d > (n.len ? -n.len : 0) && d < AHEAD; const held = n.len && d <= 0;
      if (g.visible) { g.position.z = -(held ? beat : n.beat) * UPB; const bob = .07 * pulse(beat); g.position.y = held ? -.12 : bob * clamp(d); const intro = clamp((AHEAD - d) / 1.2); g.scale.set(intro, 1, intro); }
      if (trail) { const a = Math.max(n.beat, beat), e = n.beat + n.len; trail.visible = beat < e && d < AHEAD - n.len; if (trail.visible && trail.userData.wavy) for (const o of trail.children) { const P = o.geometry.attributes.position, N = P.count / 2, W2 = o.userData.w / 2; for (let j = 0; j < N; j++) { const zb = e - (e - a) * j / (N - 1), x = S.wavy.amp * clamp((zb - n.beat) / .35) * Math.sin((zb - n.beat) * TAU * S.wavy.perBeat); P.setXYZ(j * 2, x - W2, 0, -zb * UPB); P.setXYZ(j * 2 + 1, x + W2, 0, -zb * UPB); } P.needsUpdate = true; } else if (trail.visible) { trail.position.z = -a * UPB; trail.scale.z = Math.max(.01, (e - a) * UPB); } }
    }
    this.actors(beat, t, T, swayAmt);
    // section change flash (6 times in the whole video, never strobing)
    let fl = 0; S.sections.forEach((s, i) => { const d = beat - s.bar * 4; if (i && d >= 0 && d < 1.2) fl = (s.flash ?? (S.dark ? .30 : .55)) * (1 - d / 1.2) ** 2; }); this.post.uniforms.uFlash.value = fl;
    const r = this.r, pass = (sc, to) => { r.setRenderTarget(to); r.render(sc, this.cam); };
    if (this.hd) {
      this.post.uniforms.uP.value = p; pass(this.skyS, this.skyRT); r.setRenderTarget(this.rt); r.clear(); r.render(this.copyS, this.cam); r.clearDepth(); r.render(this.scene, this.cam);
      pass(this.brightS, this.b1); for (const w of [1, 2.3]) { this.blurM.uniforms.t.value = this.b1.texture; this.blurM.uniforms.d.value.set(w * 4 / this.RW, 0); pass(this.blurS, this.b2); this.blurM.uniforms.t.value = this.b2.texture; this.blurM.uniforms.d.value.set(0, w * 4 / this.RH); pass(this.blurS, this.b1); }
      this.ctx.clearRect(0, 0, W, H); this.hud(this.ctx, beat, t, si, T); this.hudT.needsUpdate = true; pass(this.postS, null); return;
    }
    r.setRenderTarget(this.rt); r.clear(); r.render(this.skyS, this.cam); r.clearDepth(); r.render(this.scene, this.cam); r.setRenderTarget(null); r.clear(); r.render(this.postS, this.cam);
    this.ctx.drawImage(r.domElement, 0, 0); this.hud(this.ctx, beat, t, si, T);
  }
  pixels() { // raw RGBA; HD frames come bottom-up (the encoder flips them)
    if (!this.hd) return this.ctx.getImageData(0, 0, W, H).data;
    const g = this.r.getContext(), a = new Uint8Array(this.RW * this.RH * 4); g.readPixels(0, 0, this.RW, this.RH, g.RGBA, g.UNSIGNED_BYTE, a); return a;
  }

  actors(beat, t, T, swayAmt) {
    for (const l of [-1, 1]) {
      const { y, squash, holding } = this.footY(l, beat), f = this.feet[l], col = C(l < 0 ? T.L : T.R); f.position.set(l * LX, y + .02, .12); f.scale.set(.92 + .14 * squash, .92 * (1 - .28 * squash), 1.08 + .08 * squash); f.rotation.set(clamp((y - .3) * .75, 0, .5), l * -.12, Math.sin(beat * Math.PI / 2) * .05);
      if (this.hd) { const Z = this.shadow[l], h = clamp((y - .2) / 1.1); Z.o.scale.set(2.0 + .9 * h, 1, 3.1 + .9 * h); Z.m.uniforms.uAlpha.value = .95 - .45 * h; }
      const last = this.notes.filter(n => n.lane === l && n.beat <= beat).pop(), age = last ? (beat - last.beat) * this.spb : 9, k = Math.max(clamp(1 - age / .28), holding ? .7 + .2 * Math.sin(t * 24) : 0);
      const R = this.recept[l]; R.m.uniforms.uTint.value.copy(col).lerp(C('#ffffff'), .25 + .75 * k); R.q.scale.setScalar(1 + .05 * pulse(beat) + .16 * k);
      const F = this.flashes[l]; F.fl.visible = F.pl.visible = k > .01; F.fm.uniforms.uTint.value.copy(col); F.pm.uniforms.uTint.value.copy(col); F.fm.uniforms.uAlpha.value = .6 * k; F.pm.uniforms.uAlpha.value = .7 * k; F.pl.scale.set(1, .5 + .7 * (1 - k), 1); F.pl.position.y = 1.5 * F.pl.scale.y;
    }
    // hit debris + shock rings
    let ci = 0, ri = 0; const recent = this.notes.filter(n => n.beat <= beat && (beat - n.beat) * this.spb < .62).slice(-6), held = this.notes.filter(n => n.len && n.beat <= beat && beat < n.beat + n.len);
    for (const n of recent) {
      const a = (beat - n.beat) * this.spb, col = C(n.lane < 0 ? T.L : T.R);
      for (let j = 0; j < 14 && ci < this.cubes.length; j++, ci++) { const { c, m } = this.cubes[ci], s = n.i * 31 + j, an = rnd(s) * TAU, v = 2.2 + 3.2 * rnd(s + 1), vy = 4.5 + 5 * rnd(s + 2); c.visible = true; c.position.set(n.lane * LX + Math.cos(an) * v * a, .4 + vy * a - 13 * a * a, Math.sin(an) * v * a * .8); c.rotation.set(a * 9 * rnd(s + 3), a * 11, 0); c.scale.setScalar((1.5 - .7 * rnd(s + 4)) * clamp(1 - a / .62)); m.uniforms.uTint.value.copy(j % 3 ? col : C(j % 2 ? '#ffffff' : '#ffee1a')); }
      if (a < .36 && ri < this.rings.length) { const { c, m } = this.rings[ri++]; c.visible = true; c.position.set(n.lane * LX, .1, 0); c.scale.setScalar(.9 + 1.0 * ease(a / .36)); m.uniforms.uTint.value.copy(col); m.uniforms.uAlpha.value = 1 - a / .36; }
    }
    for (const n of held) { const col = C(n.lane < 0 ? T.L : T.R); for (let j = 0; j < 8 && ci < this.cubes.length; j++, ci++) { const { c, m } = this.cubes[ci], k = (t * 2.6 + j / 8) % 1, s = j * 7 + Math.floor(t * 2.6 + j / 8) * 13; c.visible = true; c.position.set(n.lane * LX + (rnd(s) - .5) * 2.4 * k, .3 + 2.4 * k, (rnd(s + 1) - .5) * 2 * k); c.rotation.set(k * 6, k * 5, 0); c.scale.setScalar(1.2 * (1 - k)); m.uniforms.uTint.value.copy(j % 2 ? col : C('#ffffff')); } }
    for (; ci < this.cubes.length; ci++) this.cubes[ci].c.visible = false; for (; ri < this.rings.length; ri++) this.rings[ri].c.visible = false;
    // mascot
    const S0 = this.song, B = this.boom, z = -25, s2 = Math.sin(beat * Math.PI / 2), big = 1 + .16 * clamp(swayAmt - .7), win = clamp((beat - this.song.endBeat - .6) / (1.8 * (this.song.countStep ?? 1))), wz = ease(win) * 18.7, wy = ease(win) * 3.05 - 5 * win * (1 - win);
    const hop = Math.abs(Math.cos(beat * Math.PI / 2)) * .35 + win * Math.abs(Math.sin(beat * Math.PI / 2)) * .5; B.position.set(s2 * (.5 + swayAmt * .9), 4.55 + hop - wy, z + wz); B.scale.setScalar(.98 * big * (1 - .4 * ease(win))); B.rotation.z = -s2 * .13; this.disc.position.set(s2 * (.5 + swayAmt * .9), 1.75, z); this.disc.rotation.y = beat * .6; this.disc.scale.setScalar(big);
    this.boomBody.rotation.z = -s2 * .1; const pp = pulse(beat); this.boomBody.scale.set(1 + .05 * pp, 1 - .06 * pp, 1); this.eyes.forEach(e => e.scale.set(1 + .2 * pp, 1 + .2 * pp, 1));
    this.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (.35 + .75 * Math.sin(beat * Math.PI / 2 + (i ? 0 : Math.PI)) + win * .8); });
    if (S0.wide) { const op = S0.wide.reduce((m, [a, b]) => Math.max(m, clamp((beat - a) / 2) * clamp((b - beat) / 2)), 0); this.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * lerp(-.55 + .22 * s2 * (i ? 1 : -1), .42 + .10 * pp, Math.max(op, ease(win))); }); }
    if (this.ribbon) this.ribbon.forEach((q, j) => { const f = u => [2.0 + u * .27, -1.0 + u * .02 + .11 * u ** .8 * Math.sin(u * .62 - beat * Math.PI / 2)], [x0, y0] = f(j), [x1, y1] = f(j + 1); q.position.set((x0 + x1) / 2, (y0 + y1) / 2, -.2); q.rotation.z = Math.atan2(y1 - y0, x1 - x0); });
    if (this.crush) { const k = Math.abs(Math.sin(beat * Math.PI / 2)); this.crush.position.set(3.75 + .25 * Math.sin(beat * Math.PI / 4), .75 + .55 * k, .2); this.crush.rotation.set(0, .35 * Math.sin(beat * Math.PI / 4), .12 * s2); this.crush.scale.setScalar(1 + .12 * pp); }
    if (this.hornRings) { const n = held[0], op = n ? clamp((beat - n.beat) / .15) * clamp((n.beat + n.len - beat) / .2) : 0; this.hornRings.forEach(({ q, m, D }, j) => { const k = ((beat / 1.2 + j / 4) % 1 + 1) % 1; q.visible = op > .02; q.position.set(.95 + D[0] * 3.2 * k, -1.3 + D[1] * 3.2 * k, 1.6 + D[2] * 3.2 * k); q.scale.setScalar(.7 + 2.4 * k); m.uniforms.uAlpha.value = .9 * op * (1 - k); }); this.boomBody.rotation.z += op * .05 * Math.sin(beat * TAU * 2); }
    this.legs.forEach((g, i) => { const { y } = this.footY(i ? 1 : -1, beat); g.position.y = -1 + (y - .3) * .75; g.rotation.x = -(y - .3) * .5; });
  }

  hud(x, beat, t, si, T) {
    const S = this.song, sec = S.sections[si]; let st = null; for (const s of this.states) { if (s.beat <= beat) st = s; else break; } st = st || { combo: 0, mult: 1, score: 0, beat: -9 };
    const U = { sole: ['#ff4fb8', '#ff1f8a'], sway: ['#22e0ff', '#0a8aff'], foot: ['#ff7ac8', '#5ae8ff'], count: ['#ffee1a', '#ff7a1a'], full: ['#38ffc4', '#ff6ac8'], ...S.ui }, age = (beat - st.beat) * this.spb, end = S.endBeat, dark = S.dark ? '#0b0610' : '#1a0038', end1 = beat > end + 1; // score leaves as the results card drops in
    // score bar
    const CB = S.countBeat ?? 4, CS = S.countStep ?? 1, cb = beat / CS, lead = cb < CB + 3.6;
    if (!lead && !end1) {
      const prevScore = (this.states[st.combo - 2] || { score: 0 }).score, sc = Math.round(lerp(prevScore, st.score, clamp(age / .15)));
      x.fillStyle = dark; x.fillRect(12, 46, 104, 17); x.fillStyle = T.L; x.fillRect(12, 46, 104, 1); x.fillRect(12, 62, 104, 1); text(x, String(sc).padStart(6, '0'), 14, 55, 2, { align: 'left', top: '#ffffff', bottom: '#ffee5a', outline: null });
      text(x, 'x' + st.mult, 104, 55, 2, { top: '#ffffff', bottom: T.R, align: 'center', zoom: 1 });
      // song progress, one block per stage
      const pr = t / S.duration; for (let i = 0; i < S.sections.length; i++) { const a = S.sections[i].bar / this.bars, b = (S.sections[i + 1]?.bar ?? this.bars) / this.bars, X0 = 12 + Math.round(a * 176), X1 = 12 + Math.round(b * 176) - 1, TT = THEMES[S.sections[i].theme]; x.fillStyle = dark; x.fillRect(X0, 66, X1 - X0, 5); x.fillStyle = TT.L; x.fillRect(X0 + 1, 67, Math.max(0, Math.round((X1 - X0 - 2) * clamp((pr - a) / (b - a)))), 3); }
      // combo + judgement
      if (st.combo > 0) { const k = 1 + .35 * clamp(1 - age / .12); text(x, String(st.combo), 166, 53, 2, { top: '#ffee1a', bottom: '#ff7a1a', outline: dark, zoom: k, bold: true }); }
      if (age < .42) { const w = st.combo % 25 === 0 && st.combo ? (st.combo + ' COMBO!') : 'PERFECT!', a = age / .42; const k = st.combo % 25 === 0; text(x, w, 108, 140 - 4 * ease(a), k ? 2 : 1, { top: '#ffffff', bottom: k ? '#ffee1a' : T.R, outline: dark, bold: true, zoom: 1 + .3 * clamp(1 - age / .1), alpha: a > .75 ? .5 : 1 }); }
    }
    // stage banner slides side to side
    const into = (beat - sec.bar * 4) / CS; if (si > 0 && into < 5 && sec.name) { const k = into < .7 ? 1 - ease(into / .7) : into > 4.2 ? -Math.pow((into - 4.2) / .8, 2) : 0, dir = si % 2 ? 1 : -1, X = 104 + dir * k * 240; const bh = Math.round(17 * clamp(1.6 * (1 - Math.abs(k)))); x.fillStyle = dark; x.fillRect(0, 114 - bh, W, bh * 2); x.fillStyle = T.L; x.fillRect(0, 113 - bh, W, 2); x.fillStyle = T.R; x.fillRect(0, 113 + bh, W, 2); if (bh > 15) text(x, 'STAGE ' + (si + 1), 208 - X, 105, 1, { top: '#ffffff', outline: null, bold: true }); if (bh > 15) text(x, sec.name, X, 119, 2, { top: '#ffffff', bottom: T.R, outline: null }); }
    // intro: title, lane labels, count-in
    if (cb < CB + 5) {
      const out = clamp((cb - CB - 2.6) / 1), sx = Math.sin(beat * Math.PI / 2) * 5, Y = 70 - out * 160;
      text(x, 'SOLE', 108 + sx, Y, 7, { top: '#ffffff', bottom: U.sole[0], outline: dark, shadow: U.sole[1] }); text(x, 'SWAY', 108 - sx, Y + 54, 7, { top: '#ffffff', bottom: U.sway[0], outline: dark, shadow: U.sway[1] });
      if (cb < CB + 4) for (const l of [-1, 1]) { const on = Math.floor(((cb % 2) + 2) % 2) === (l < 0 ? 0 : 1), X = 108 + l * 50, by = 192 + (on ? 3 : 0); text(x, l < 0 ? 'LEFT' : 'RIGHT', X, by, 2, { top: '#ffffff', bottom: on ? '#ffee1a' : U.foot[l < 0 ? 0 : 1], outline: dark, bold: true }); text(x, 'FOOT', X, by + 17, 2, { top: '#ffffff', bottom: on ? '#ffee1a' : U.foot[l < 0 ? 0 : 1], outline: dark, bold: true }); }
      if (S.countIn !== false && cb >= CB && cb < CB + 4.8) { const n = Math.floor(cb) - CB, f = cb - Math.floor(cb), w = ['3', '2', '1', 'GO!', 'GO!'][n]; if (w) text(x, w, 108, 172, 5, { top: '#ffffff', bottom: U.count[0], outline: dark, shadow: U.count[1], bold: true, zoom: 1 + .5 * (1 - ease(f / .35)) * (n < 4 ? 1 : 0) }); }
    }
    // hints and call-outs
    for (const z of S.tips || []) { const d = beat - z.beat; if (d >= 0 && d < z.len) text(x, z.text, z.x ?? 108, z.y ?? 172, z.size ?? 2, { top: '#ffffff', bottom: z.color || U.count[0], outline: dark, shadow: z.size > 3 ? U.count[1] : undefined, bold: true, zoom: 1 + .6 * (1 - ease(d / .5)), alpha: z.len - d < .4 ? .5 : 1 }); }
    // results
    for (const z of S.stops || []) { const d = beat - z.beat; if (d >= 0 && d < z.len) text(x, z.text, 108, 150, 3, { top: '#ffffff', bottom: U.sway[0], outline: dark, shadow: U.sway[1], bold: true, zoom: 1 + .5 * (1 - ease(d / .8)) }); }
    if (beat > end + 1) { const k = ease((beat - end - 1) / CS), Y = lerp(-90, 77, k), n = this.states.length; text(x, 'STAGE CLEAR!', 104, Y - 24, 2, { top: '#ffffff', bottom: U.count[0], outline: dark, shadow: U.sole[1] }); text(x, 'S', 60, Y + 14, 6, { top: '#ffffff', bottom: '#ffd21a', outline: dark, shadow: '#ff7a1a', bold: true }); text(x, 'FULL COMBO', 134, Y + 2, 1, { top: '#ffffff', bottom: U.full[0], outline: dark, bold: true }); text(x, n + '/' + n, 134, Y + 16, 2, { top: '#ffffff', bottom: U.full[1], outline: dark }); text(x, String(st.score), 134, Y + 32, 1, { top: '#ffee5a', outline: dark, bold: true });
      if (beat > end + 3.2 * CS) text(x, 'AGAIN?', 106, 124 + 2 * Math.sin(cb * Math.PI), 2, { top: '#ffffff', bottom: U.sway[0], outline: dark, shadow: U.sway[1], bold: true }); }
  }
}
