// Stage pack 2: kittens, chrome, microphones, sweets, piano, hearts, encore. All models are original.
export const THEMES2 = {
  kitty:  { sky: 7,  fog: '#ff5ab4', L: '#ff2f8e', R: '#1ad8ff', rail: ['#ffffff', '#ff2f9e'], floor: ['#5a1290', '#7a1cb4'], ground: ['#ff7ac4', '#ff9ad6'], sway: .5 },
  silver: { sky: 8,  fog: '#5a78ff', L: '#ff3aa8', R: '#2ae0ff', rail: ['#e8eeff', '#7a8cff'], floor: ['#141a5e', '#232c8a'], ground: ['#3a4ad0', '#c4d0ff'], sway: 1.05 },
  mic:    { sky: 9,  fog: '#b01ad0', L: '#ff4a3a', R: '#ffe21a', rail: ['#ffe21a', '#ff2f6e'], floor: ['#3a0650', '#5c0c78'], ground: ['#5a0a8a', '#7a14b0'], sway: .9 },
  sugar:  { sky: 10, fog: '#ff8ad0', L: '#ff4f9a', R: '#2af0b0', rail: ['#ffffff', '#ff5a7a'], floor: ['#6a1a9c', '#8c28bc'], ground: ['#7af0e0', '#ffffff'], sway: .7 },
  keys:   { sky: 11, fog: '#5a1ae0', L: '#ff2fc0', R: '#3affea', rail: ['#ffffff', '#ffd21a'], floor: ['#240a6e', '#3a14a0'], ground: ['#ffffff', '#1a0a40'], sway: .8 },
  mega:   { sky: 12, fog: '#ff2f7a', L: '#ff2f5e', R: '#2ad4ff', rail: ['#ffee1a', '#ffffff'], floor: ['#4a0a7c', '#7414b4'], ground: ['#ff3a8a', '#ff7ab8'], sway: 1.4 },
  encore: { sky: 13, fog: '#3a2ae8', L: '#ff5ae0', R: '#5affd8', rail: ['#e8eeff', '#ff5ae0'], floor: ['#120c5a', '#241a92'], ground: ['#1c1a90', '#3a3ad8'], sway: .8 },
};
export const ROUND2 = ['mic', 'sugar'];

// ---- sky functions, called with uv, p (centred), r, a, uB, uP
export const SKY2 = `
float heart(vec2 q){ q.x=abs(q.x); q.y-=.62*sqrt(q.x)*sqrt(max(length(q),.001)); return length(q*vec2(1.,1.06)); }
float star5(vec2 q){ float t=atan(q.x,q.y)/TAU*5.; t=abs(fract(t+.5)-.5)*2.; return length(q)*(.72+.55*(1.-t)); }
vec3 sky2(float m,vec2 uv,vec2 p,float r,float a){ vec3 c=vec3(0.);
  if(m<7.5){ float d=r+.016*abs(sin(a*TAU*7.+uB*.1)); c=band(d*5.2-uB*.125,vec3(1.,.22,.62),vec3(1.,.56,.82),vec3(.62,.30,1.),vec3(1.,.80,.30)); vec2 g=fract(uv*vec2(6.,10.7)+vec2(0.,-uB*.05))-.5; float e=length(g); if(e<.13) c=mix(c,vec3(1.),.85); }
  else if(m<8.5){ float v=uv.y*4.2+.35*sin(uv.x*5.+uB*.3)+.22*sin(uv.x*11.-uB*.22+uv.y*6.)-uB*.125; float k=fract(v); c=mix(vec3(.16,.20,.80),vec3(.93,.96,1.),smoothstep(.0,.42,k)); c=mix(c,vec3(.45,.55,1.),smoothstep(.42,.60,k)); c=mix(c,vec3(1.,.30,.74),smoothstep(.62,.80,k)); c=mix(c,vec3(.16,.20,.80),smoothstep(.84,1.,k)); }
  else if(m<9.5){ c=mix(vec3(.72,.08,.66),vec3(.20,.02,.42),smoothstep(.60,1.,uv.y)); float w=fract(r*6.-uB*.5); c=mix(c,vec3(1.,.30,.50),.65*step(w,.16)); for(int i=0;i<5;i++){ float f=float(i),x=.1+.2*f,t=.30*sin(uB*1.5708+f*1.3); vec2 q=uv-vec2(x,1.08); float s=abs(q.x*.5625-t*-q.y)/( .012+.10*-q.y); vec3 l=f<.5?vec3(1.,.90,.15):f<1.5?vec3(.15,.90,1.):f<2.5?vec3(1.,.25,.65):f<3.5?vec3(.40,1.,.45):vec3(1.,.55,.10); c+=l*.62*smoothstep(1.,.55,s)*smoothstep(-.75,-.05,q.y); } }
  else if(m<10.5){ c=band(a*3.+r*2.6-uB*.0625,vec3(1.),vec3(1.,.32,.62),vec3(.35,.95,.80),vec3(1.,.82,.28)); c=mix(c,vec3(1.,.70,.90),smoothstep(.10,.0,r)); }
  else if(m<11.5){ c=mix(vec3(.42,.12,.95),vec3(.10,.03,.36),smoothstep(.58,1.,uv.y)); float n=12.,i=floor(uv.x*n),h=.62+.05+.15*(.5+.5*sin(uB*1.5708+i*1.7))+.10*(.5+.5*sin(uB*3.1416+i*2.9)); float row=floor((uv.y-.62)*34.); vec2 g=vec2(fract(uv.x*n),fract((uv.y-.62)*34.)); if(uv.y>.6&&uv.y<h&&g.x>.12&&g.y>.16) c=vivid(.92-row*.055); }
  else if(m<12.5){ float d=heart((p-vec2(0.,-.02))*1.); c=band(d*4.2-uB*.125,vec3(1.,.10,.45),vec3(1.,.86,.16),vec3(1.,.42,.76),vec3(.52,.10,1.)); }
  else { float d=star5(p*mat2(cos(uB*.08),-sin(uB*.08),sin(uB*.08),cos(uB*.08))); c=band(d*4.6-uB*.125,vec3(.14,.10,.62),vec3(.32,.26,1.),vec3(.82,.88,1.),vec3(1.,.36,.88)); vec2 g=floor(uv*vec2(72.,128.)); if(fract(sin(dot(g,vec2(12.98,78.23)))*43758.5)>.985) c=vec3(1.); }
  return c; }
`;

// ---- props. K = toolbox from game.js
export function makeProps2(K) {
  const { THREE, Kit, mesh, group, once, mat, tex, white, pulse, stomp, rnd, sneakerGeo, heartGeo, starGeo, disco, TAU } = K, S = Math.sin, PI = Math.PI;
  const CHROME = ['#ffffff', '#c8d4ff', '#8c9cf0', '#e8eeff', '#5a6cf0', '#ff9ae0', '#a8f0ff'];
  const cone = (k, r, h, s, x, y, z, c, rot = [0, 0, 0], o) => k.add(new THREE.ConeGeometry(r, h, s), c, Kit.m(x, y, z, ...rot), o);
  function kittenGeo(c, c2, ph) {
    const k = new Kit(), B = (r, x, y, z, col, s, d = 2) => k.ball(r, d, x, y, z, col, s);
    B(.88, 0, .82, 0, c, [1, 1, .85]); B(.6, 0, .74, .36, '#ffffff', [.95, 1, .7]); B(1, 0, 2.15, .1, c, [1.18, .95, .98]); B(.42, 0, 1.9, .82, '#ffffff', [1.25, .75, .7]);
    for (const s of [-1, 1]) {
      cone(k, .46, .85, 4, s * .68, 3.02, 0, c, [0, PI / 4, s * -.25]); cone(k, .27, .55, 4, s * .68, 2.98, .2, '#ff8ac8', [0, PI / 4, s * -.25]);
      B(.25, s * .46, 2.2, .92, '#1a0038', [1, 1.25, .5]); k.box(.13, .13, .06, s * .46 - .07, 2.33, 1.08, '#ffffff', [0, 0, 0], { grad: 0 }); k.box(.22, .1, .05, s * .78, 1.92, .9, '#ff7ab8', [0, s * .4, 0], { grad: 0 });
      B(.3, s * .42, .16, .62, '#ffffff', [1, .75, 1.2], 1); k.cyl(.42, .42, .3, 10, s * 1.2, 2.15, .1, ph, [0, 0, PI / 2]).cyl(.27, .27, .34, 10, s * 1.23, 2.15, .1, '#ffffff', [0, 0, PI / 2]);
      for (const q of [-.09, .09]) k.box(.55, .035, .035, s * 1.0, 1.88 + q, .95, '#ffffff', [0, 0, s * q * 2], { grad: 0 });
      k.box(.5, .13, .3, s * .45, 2.98, -.2, c2, [0, 0, s * -.5]);
    }
    k.add(new THREE.TorusGeometry(1.2, .1, 6, 14, PI), ph, Kit.m(0, 2.15, .1)); k.box(.16, .11, .1, 0, 2.02, 1.12, '#ff3a8a', [0, 0, 0], { grad: 0 }).box(.2, .05, .06, -.09, 1.88, 1.12, '#1a0038', [0, 0, -.5], { grad: 0 }).box(.2, .05, .06, .09, 1.88, 1.12, '#1a0038', [0, 0, .5], { grad: 0 });
    for (let i = 0; i < 6; i++) k.cyl(.16, .17, .36, 7, .85 + S(i * .5) * .35, .45 + i * .32, -.4, i % 2 ? c2 : c, [0, 0, -.35 + i * .14]);
    return k.geo();
  }
  const COATS = [['#ff9a2a', '#ffd21a', '#19c8ff'], ['#ffffff', '#ff7ac4', '#ff2f9e'], ['#9a5aff', '#5a1ae0', '#ffee1a'], ['#3ae0c0', '#12a8a0', '#ff4fa0']];
  const kitten = (side, i, sc) => { const c = COATS[(i + (side > 0 ? 1 : 0)) % 4], m = mesh(once('kit' + c[0], () => kittenGeo(...c))); m.scale.setScalar(sc); m.position.set(side * 4.7, -1.1, 0); return { obj: group(m), anim: t => { const h = stomp(t + (side > 0 ? 1 : 0), 2); m.position.y = -1.1 + h * .9; m.rotation.z = .16 * S(t * PI / 2); m.rotation.y = side * -.3; m.scale.set(sc * (1 + .05 * pulse(t)), sc * (1 - .06 * pulse(t)), sc); } }; };
  const spiralTex = tex(x => { const P = ['#ffffff', '#ff3a8a', '#ffffff', '#2ae0c0']; for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { const u = i - 31.5, v = j - 31.5, r = Math.hypot(u, v) / 32, a = Math.atan2(v, u) / TAU; x.fillStyle = P[Math.floor((((a * 2 + r * 1.6) % 1) + 1) % 1 * 4)]; x.fillRect(i, j, 1, 1); } });
  const noteGeo = c => new Kit().ball(.62, 2, -.35, 0, 0, c, [1.15, .85, .6]).ball(.62, 2, 1.35, .25, 0, c, [1.15, .85, .6]).box(.17, 2.5, .2, .25, 1.25, 0, c).box(.17, 2.5, .2, 1.95, 1.5, 0, c).box(1.9, .42, .22, 1.1, 2.6, 0, '#ffffff', [0, 0, .145]).geo();
  const star = (side, i, facet) => { const m = mesh(once('st' + !!facet, () => { if (!facet) return starGeo(); const s = new THREE.Shape(); for (let q = 0; q < 10; q++) { const r = q % 2 ? .5 : 1.15, a = q * TAU / 10 + PI / 2; q ? s.lineTo(r * Math.cos(a), r * S(a)) : s.moveTo(r * Math.cos(a), r * S(a)); } return new Kit().add(new THREE.ExtrudeGeometry(s, { depth: .4, bevelEnabled: true, bevelSize: .1, bevelThickness: .12, bevelSegments: 1 }), '#fff', Kit.m(0, 0, -.2), { grad: 0, facet: CHROME }).geo(); })); m.scale.setScalar(1.55); m.position.set(side * 5, 3.2, 0); return { obj: group(m), anim: t => { m.rotation.y = side * t * .8; m.position.y = 3.2 + .6 * S(t * PI / 2 + i); } }; };
  const heart = (side, i) => { const m = mesh(once('heart', heartGeo)); m.position.set(side * 4.7, 2.7, 0); return { obj: group(m), anim: t => { m.position.y = 2.7 + .7 * S(t * PI / 2 + i); m.rotation.y = .6 * S(t * PI / 2); m.scale.setScalar(1.3 + .25 * pulse(t)); } }; };
  return {
    kitty(side, i) {
      if (i % 3 === 2) { // ball of yarn rolling side to side
        const m = mesh(once('yarn', () => { const k = new Kit().ball(1.1, 2, 0, 0, 0, '#ff2f9e'); for (let j = 0; j < 7; j++) k.torus(1.12, .07, 4, 16, 0, 0, 0, j % 2 ? '#ffee1a' : '#ff8ad0', [j * .9, j * .7, j * .4], { grad: 0 }); return k.geo(); })); return { obj: group(m), anim: t => { const s = S(t * PI / 2); m.position.set(side * 4.8 + s * .7, 0, 0); m.rotation.z = -s * .9; } };
      } return kitten(side, i, 1.3);
    },
    silver(side, i) {
      if (i % 2) { const g = once('gem', () => new Kit().add(new THREE.OctahedronGeometry(1.15, 1), '#fff', Kit.m(0, 0, 0, 0, 0, 0, 1, 1.35, 1), { grad: 0, facet: CHROME }).geo()), m = mesh(g), q = mesh(once('cring', () => new Kit().add(new THREE.TorusGeometry(1.95, .2, 6, 20), '#fff', Kit.m(), { grad: 0, facet: CHROME }).geo())); const p = group(m, q); p.position.set(side * 4.9, 2, 0); return { obj: group(p), anim: t => { m.rotation.y = t * .7; q.rotation.set(PI / 2 + .5 * S(t * PI / 2), t * .3, 0); p.position.y = 2 + .5 * S(t * PI / 2 + i); } }; }
      const g = once('tower', () => { const k = new Kit(); for (let j = 0; j < 6; j++) k.add(new THREE.CylinderGeometry(.95 - j * .1, 1.05 - j * .1, .95, 8), '#fff', Kit.m(0, .5 + j, 0, 0, j * .4, 0), { grad: 0, facet: CHROME }); k.ball(.75, 1, 0, 6.6, 0, '#ff3aa8'); return k.geo(); }), m = mesh(g); m.position.set(side * 5.3, -1.1, 0); return { obj: group(m), anim: t => { m.rotation.y = side * t * .35; m.scale.y = 1 + .10 * pulse(t); } };
    },
    mic(side, i) {
      if (i % 2) return disco(side, 1);
      const g = once('mic', () => { const k = new Kit().cyl(.09, .09, 3.6, 8, 0, 1.6, 0, '#e8eeff').cyl(1.0, 1.15, .22, 12, 0, .1, 0, '#ff2f6e'); k.cyl(.5, .3, 2.2, 10, 0, 4.1, .35, '#2a0a66', [.4, 0, 0]).cyl(.62, .6, .3, 12, 0, 5.15, .8, '#ffe21a', [.4, 0, 0]).add(new THREE.IcosahedronGeometry(.95, 2), '#fff', Kit.m(0, 5.95, 1.12), { grad: 0, facet: CHROME }); k.torus(.96, .1, 5, 18, 0, 5.95, 1.12, '#ffe21a', [.4 + PI / 2, 0, 0]); return k.geo(); }), m = mesh(g); m.position.set(side * 4.8, -1.1, 0); return { obj: group(m), anim: t => { m.rotation.z = .2 * S(t * PI / 2); m.rotation.y = side * -.45; m.position.y = -1.1 + .5 * stomp(t, 2); } };
    },
    sugar(side, i) {
      const w = i % 3;
      if (w === 0) { const d = mesh(once('lolly', () => white(new THREE.CylinderGeometry(1.7, 1.7, .5, 20).rotateX(PI / 2))), once('lollyM', () => mat({ map: spiralTex, lit: .5 }))), st = mesh(once('stick', () => new Kit().cyl(.13, .13, 3.6, 8, 0, 0, 0, '#ffffff').box(.9, .4, .12, 0, 1.5, .1, '#ffee1a').geo())); d.position.y = 3.9; st.position.y = 1.1; const p = group(d, st); p.position.set(side * 4.9, -1.1, 0); return { obj: group(p), anim: t => { d.rotation.z = -t * .5; p.rotation.z = .2 * S(t * PI / 2); } }; }
      if (w === 1) { const m = mesh(once('ice', () => { const k = new Kit(); cone(k, .95, 2.4, 9, 0, 1.2, 0, '#ffb04a', [PI, 0, 0]); for (let j = 0; j < 4; j++) k.torus(.24 + j * .2, .05, 4, 9, 0, .55 + j * .52, 0, '#e07a1a', [PI / 2, 0, 0]); k.ball(1.02, 2, 0, 2.7, 0, '#ff6ab4').ball(.88, 2, 0, 3.75, 0, '#5af0d0').ball(.7, 2, 0, 4.65, 0, '#ffffff').ball(.27, 1, 0, 5.4, 0, '#ff1f4a').box(.06, .5, .06, .08, 5.7, 0, '#2ac05a', [0, 0, -.4]); for (let j = 0; j < 14; j++) k.box(.09, .28, .09, S(j * 2.4) * .8, 2.9 + (j % 5) * .42, .72 - (j % 5) * .1, ['#ffee1a', '#ffffff', '#7a3aff', '#19c8ff'][j % 4], [0, 0, j], { grad: 0 }); return k.geo(); })); m.position.set(side * 4.9, -.9, 0); return { obj: group(m), anim: t => { m.rotation.z = -.18 * S(t * PI / 2); m.scale.set(1.1 + .06 * pulse(t), 1.1 - .07 * pulse(t), 1.1); } }; }
      const m = mesh(once('donut', () => { const k = new Kit().torus(1.15, .55, 9, 18, 0, 0, 0, '#e8903a').torus(1.15, .52, 9, 18, 0, 0, .16, '#ff5aa8'); for (let j = 0; j < 22; j++) { const a = j * TAU / 22, r = 1.15 + S(j * 5) * .25; k.box(.1, .3, .1, r * Math.cos(a), r * S(a), .64, ['#ffffff', '#ffee1a', '#5af0d0', '#7a3aff'][j % 4], [0, 0, j * 1.3], { grad: 0 }); } return k.geo(); })); m.scale.setScalar(1.25); return { obj: group(m), anim: t => { m.position.set(side * 4.9, 1.6 + .7 * S(t * PI / 2 + i), 0); m.rotation.set(0, side * -.35, side * t * .5); } };
    },
    keys(side, i) {
      if (i % 2) { const c = ['#ff2fc0', '#3affea', '#ffee1a', '#ff7a1a'][(i >> 1) % 4], m = mesh(once('note' + c, () => noteGeo(c))); m.scale.setScalar(1.05); return { obj: group(m), anim: t => { m.position.set(side * 5 - .8, 2 + 1.0 * Math.abs(S(t * PI / 2 + i)), 0); m.rotation.z = .25 * S(t * PI / 2); m.rotation.y = side * -.25; } }; }
      const ks = [-1, 0, 1].map(j => { const g = mesh(once('pk' + (j === 0), () => j === 0 ? new Kit().box(.95, 4.6, 1.2, 0, 2.3, 0, '#1a0a40').box(.7, .1, .9, 0, 4.62, 0, '#8a5aff').geo() : new Kit().box(1.15, 3.6, 1.6, 0, 1.8, 0, '#ffffff').box(1.17, .3, 1.62, 0, 3.3, 0, '#ffd21a').geo())); g.position.x = side * 5.3 + j * 1.2; return g; }); return { obj: group(...ks), anim: t => ks.forEach((k, j) => { k.position.y = -1.6 + 1.3 * Math.pow(Math.abs(S(t * PI / 2 + j * 1.05)), 2); }) };
    },
    mega(side, i) { const w = i % 3; return w === 0 ? kitten(side, i / 3 | 0, 1.65) : w === 1 ? heart(side, i) : star(side, i); },
    encore(side, i) {
      if (i % 2) return star(side, i, true);
      const cs = [...Array(12)].map((_, j) => { const c = mesh(once('spk' + j % 4, () => new Kit().box(.34, .34, .34, 0, 0, 0, ['#ffffff', '#ff5ae0', '#5affd8', '#ffee1a'][j % 4], [0, 0, 0], { grad: 0 }).geo())); return c; }); const base = mesh(once('fount', () => new Kit().add(new THREE.CylinderGeometry(.6, 1.1, 1.6, 8), '#fff', Kit.m(0, -.4, 0), { grad: 0, facet: CHROME }).geo())); base.position.x = side * 4.9;
      return { obj: group(base, ...cs), anim: t => cs.forEach((c, j) => { const k = (((t / 2 + j / 12) % 1) + 1) % 1, a = j * 2.4; c.position.set(side * 4.9 + S(a) * 2.2 * k, .4 + 13 * k * (1.05 - k), Math.cos(a) * 1.8 * k); c.rotation.set(k * 9, k * 7, 0); c.scale.setScalar(1.3 * (1 - k * .8)); }) };
    },
  };
}
