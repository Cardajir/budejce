// Advent: strom na náměstí, světla v ulicích a stánky. Podoba je odhad podle fotografií z let 2018 a 2020, letošní výzdoba není známá.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), PI = Math.PI;
const WHITE = [.8, .88, 1], WARM = [1, .4, .09], ROT = -.16, SQ = [16, -22];
// strom: místo mezi kašnou a radnicí, výška a obrys
const TREE = [-30, -52], HT = 11.6, env = t => 3.55 * (1 - t) ** .74 + .1;
// převěsy: konce na průčelích domů, x1, y1, x2, y2 (spočítané z obrysů domů)
const SPANS = {
  tree: [8, [-40.4, 71.3, -28.4, 69.9], [-35.6, 100.9, -28.3, 100.1], [-36.3, 125.8, -26.1, 126.7], [-31.9, 161, -20.2, 159.4], [-25.4, 190.4, -16.2, 189.1], [-21.6, 225.3, -6.6, 220], [-18.3, 250, -9.1, 248.7], [-15.9, 279.9, -2.8, 278.2]],   // Krajinská
  flake: [8.6, [-57.4, -88.8, -67.1, -87.2], [-59.8, -102.6, -68.8, -101.1], [-62.3, -116.4, -71.1, -114.9], [-65, -130.2, -73.5, -128.7], [-67.9, -143.9, -75.9, -142.5]],   // Biskupská
  star: [7.4, [80.8, -92.7, 78.3, -105.3], [92.7, -94.8, 90.1, -107.6], [104.4, -97.2, 101.8, -110.3], [123.4, -101, 122.3, -112.1], [135.4, -105.6, 133.8, -113.8], [149.1, -108.3, 147.4, -116.9]]};   // Karla IV.
// stánky: velké přístřešky a kulaté stánky [x, y, natočení], boudy [úhel od kašny]
const TENTS = [[-21.5, -35.5, PI / 2 + ROT], [36.5, -31, .75]], ROUND = [[-17, -10], [23, -49.5]], HUTS = [105, 116, 149, 180, 216, 254, 266, -58, -45, -5];

// ---------- světelné hadice: úsečky a→b, c = barva a poloměr (záporný = padající kapka světla v rampouchu)
class Ropes {
  constructor() { this.a = []; this.b = []; this.c = []; }
  seg(a, b, c, r) { this.a.push(...a); this.b.push(...b); this.c.push(...c, r); }
  // lomená čára v rovině: o střed, u vodorovný směr, body [vodorovně, svisle]
  line(o, u, p, c, r, close) { const f = q => [o[0] + u[0] * q[0], o[1] + q[1], o[2] + u[1] * q[0]]; for (let i = close ? 0 : 1; i < p.length; i++) this.seg(f(p[(i || p.length) - 1]), f(p[i]), c, r); }
  star(o, u, n, R, r, c, w, t = PI / 2) { this.line(o, u, [...Array(n * 2).keys()].map(i => { const a = t + i * PI / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; }), c, w, true); }
  mesh(mat) {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('a', new T.InstancedBufferAttribute(new Float32Array(this.a), 3)); g.setAttribute('b', new T.InstancedBufferAttribute(new Float32Array(this.b), 3)); g.setAttribute('c', new T.InstancedBufferAttribute(new Float32Array(this.c), 4)); g.instanceCount = this.a.length / 3;
    const B = new T.Box3(), v = new T.Vector3(); for (const l of [this.a, this.b]) for (let i = 0; i < l.length; i += 3) B.expandByPoint(v.fromArray(l, i)); g.boundingSphere = B.getBoundingSphere(new T.Sphere()); g.boundingBox = B; const m = new T.Mesh(g, mat); m.renderOrder = 3; return m;
  }
}
// zdálky se hadice kreslí aspoň přes pixel a slábne; ve dne je vidět jen šedá trubka
const ropeMat = (U, GLOW, px) => new T.ShaderMaterial({side: T.DoubleSide, transparent: true, depthWrite: false, ...GLOW, blendDst: T.OneMinusSrcAlphaFactor, uniforms: {night: U.night, time: U.time, px},
  vertexShader: `uniform float px;attribute vec3 a,b;attribute vec4 c;varying vec2 u;flat varying vec3 k;flat varying vec4 q;void main(){vec4 A=modelViewMatrix*vec4(a,1.),B=modelViewMatrix*vec4(b,1.),P=mix(A,B,position.y);if(max(A.z,B.z)>-.1){gl_Position=vec4(2.,2.,2.,1.);return;}
    float r=abs(c.w)*3.2,w=max(r,-P.z/px*1.6);P.xyz+=normalize(cross(B.xyz-A.xyz,P.xyz))*w*position.x;u=vec2(position.x,position.y*length(b-a));k=c.rgb;q=vec4(length(b-a),step(c.w,0.),fract(a.x*7.3+a.z*3.1),min(1.,r/w));gl_Position=projectionMatrix*P;}`,
  fragmentShader: `uniform float night,time;varying vec2 u;flat varying vec3 k;flat varying vec4 q;void main(){float v=abs(u.x),c=smoothstep(.46,.26,v),h=(1.-v)*(1.-v)*.22,w=fwidth(u.y),s=1.+.45*cos(u.y*78.)*smoothstep(.03,.008,w);
    if(q.y>.5){float d=fract(time*.45+q.z)*1.9-.3-u.y/q.x;s*=.3+1.2*smoothstep(-.12,0.,d)*smoothstep(.7,0.,d);}
    float n=min(1.,night*2.5);gl_FragColor=vec4(mix(k,vec3(1.),c*.35*k.b)*(c*1.5*s+h)*n*q.w+vec3(.3,.31,.32)*c*q.w*(1.-n)*.7,c*q.w*(1.-n)*.7);}`});
// žárovky: l polohy, s [náhoda, velikost]
const bulbMat = (U, GLOW, px) => new T.ShaderMaterial({transparent: true, depthWrite: false, ...GLOW, uniforms: {night: U.night, time: U.time, px},
  vertexShader: 'uniform float px,time;attribute vec2 s;varying float f;varying vec3 c;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float z=px*s.y/-m.z;f=min(1.,z*z/9.+.05);f*=s.x>.9?.5+.5*sin(time*2.+s.x*400.):1.;c=mix(vec3(1.,.72,.4),vec3(1.,.9,.74),s.x);gl_PointSize=clamp(z,3.,40.);}',
  fragmentShader: 'uniform float night;varying float f;varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.,a=smoothstep(.34,.12,d)*2.4+pow(max(0.,1.-d),2.5)*.45;gl_FragColor=vec4(mix(c,vec3(1.),.35*step(d,.2))*a*f*(min(1.,night*2.5)+.03),1.);}'});
class Bulbs {
  constructor() { this.l = []; this.s = []; }
  add(x, y, z, w = .3) { this.s.push(rnd(this.s.length), w); this.l.push(x, y, z); }
  // prověšený řetěz mezi dvěma body
  chain(a, b, step, sag, w) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(L / step)); for (let i = 0; i < n; i++) { const t = (i + .5) / n; this.add(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t, w); } }
  mesh(mat) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.l, 3)); g.setAttribute('s', new T.Float32BufferAttribute(this.s, 2)); const m = new T.Points(g, mat); m.renderOrder = 3; return m; }
}

// ---------- strom
// větvička smrku: osa, postranní větvičky a jehličí
function twig() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c = cv.getContext('2d'); let s = 1; const R = () => rnd(s++), nd = (x, y, a, l) => { c.strokeStyle = `hsl(${128 + R() * 26},${26 + R() * 18}%,${13 + R() * 17}%)`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); };
  const br = (x, y, a, L, w) => { for (let i = 0; i < L * 1.5; i++) { const d = i / 1.5, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, l = 10 * (1 - .4 * d / L); for (const e of [-1, 1]) nd(X, Y, a + e * (.75 + R() * .5), l * (.7 + .5 * R())); } c.strokeStyle = '#33261a'; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke(); };
  for (let i = 0; i < 15; i++) { const u = i / 15, x = 8 + u * 205; for (const e of [-1, 1]) br(x, 64, e * (.8 - .2 * u), (58 * Math.sin(PI * Math.min(1, u * .75 + .3)) + 6) * (.8 + .3 * R()), 1.5); } br(2, 64, 0, 236, 3);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
// větve v nepravidelných patrech až k zemi, drobná světla po větvích, větší žárovky, rampouchy, hvězdičky a hvězda z hadic
function spruce({patch, std, mobile, rope, bulb}) {
  const G = new T.Group(), P = [], N = [], T2 = [], I = [], tips = [], yy = t => .35 + (HT - .7) * t ** .95;
  for (let i = 0, id = 0; i < 30; i++) {
    const t = i / 30, n = Math.round(13 - 7 * t);
    for (let j = 0; j < n; j++, id++) {
      const a = j / n * 6.283 + i * 2.4 + rnd(id) * .45, y = yy(t) + (rnd(id + .7) - .5) * .4 * (1 - t), q = rnd(id + .4), L = env(t) * (.8 + .2 * q + .24 * q ** 6), w = L * .3 + .24, dr = (.3 - .55 * t) * Math.min(1, y / 1.6), ca = Math.cos(a), sa = Math.sin(a), h1 = u => Math.max(.12, y + .3 - L * dr * u + L * .18 * u * u);
      tips.push([a, L, h1, t]);
      for (const roll of [.5, -.6]) { const cr = Math.cos(roll), sr = Math.sin(roll), b = P.length / 3; for (let k = 0; k < 3; k++) { const u = k / 2, r = L * u, h = h1(u); for (const e of [-1, 1]) { P.push(ca * r - sa * w * e * cr, Math.max(.04, h + w * e * sr), sa * r + ca * w * e * cr); N.push(ca * .75 + sa * sr * .4, .65, sa * .75 - ca * sr * .4); T2.push(u, e * .5 + .5); } if (k) I.push(b + k * 2 - 2, b + k * 2, b + k * 2 - 1, b + k * 2, b + k * 2 + 1, b + k * 2 - 1); } }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(T2, 2)); g.setIndex(I);
  // čím blíž ke kmeni, tím tmavší; světla osvětlují jehličí jen těsně kolem sebe
  const nm = patch(std({map: twig(), alphaTest: .32, side: T.DoubleSide}), {k: 'smrk', vd: 'varying vec3 vT;', v: 'vT=position;', fd: 'varying vec3 vT;', c: `float t=clamp((vT.y-.35)/${(HT - .7).toFixed(1)},0.,1.),r=length(vT.xz)/(3.55*pow(1.-t,.74)+.3),o=mix(.22,1.,smoothstep(.3,1.05,r));vec3 c=diffuseColor.rgb*o*vec3(1.2,1.12,1.2);c=mix(c,vec3(.85,.89,.93),snow*.7*smoothstep(.35,.7,r)*step(.35,ns(vT.xz*9.)));diffuseColor.rgb=c;xE=c*(lampL(vT.y)*.8+vec3(1.,.78,.5)*night*(.1+.9*smoothstep(.45,1.,r)*smoothstep(.35,.9,ns(vT.xz*5.+vT.y*6.)))*.8);`});
  const m = new T.Mesh(g, nm); m.castShadow = m.receiveShadow = true; G.add(m);
  const core = new T.Mesh(new T.CylinderGeometry(.1, 2.1, HT - 1.6, 9).translate(0, (HT - 1.6) / 2 + .1, 0), std({color: 0x0a120d, roughness: 1})); core.castShadow = true; G.add(core, new T.Mesh(new T.CylinderGeometry(.035, .05, 1.5, 6).translate(0, HT + .15, 0), std({color: 0x9a9c9e, metalness: .5, roughness: .4})));
  const B = new Bulbs, R = new Ropes, at = (q, u, dy = 0) => [Math.cos(q[0]) * q[1] * u, q[2](u) + dy, Math.sin(q[0]) * q[1] * u];
  // drobná světla jsou shluklá po větvích, na dolních je jich víc
  const n = mobile ? 800 : 1500; let W = 0; for (const q of tips) W += q[1]; tips.forEach((q, i) => { const k = q[1] / W * n; for (let j = 0; j < Math.floor(k + rnd(i + .2)); j++) { const s = i * 31 + j, u = 1.02 - .5 * rnd(s) ** 1.6, p = at(q, u), v = (rnd(s + .3) - .5) * q[1] * .5 * (1.25 - u); B.add(p[0] - Math.sin(q[0]) * v, p[1] + .1 + rnd(s + .6) * .16, p[2] + Math.cos(q[0]) * v, .17 + .08 * rnd(s + .9)); } if (i % 3 != 1) B.add(...at(q, 1, .12), .36); });
  G.add(B.mesh(bulb));
  const pick = (n, o) => [...Array(n).keys()].map(i => { const t = .05 + .87 * (1 - Math.sqrt((i + .5) / n)), a = (i * 2.4 + o) % 6.283; let b = tips[0], d = 1e9; for (const q of tips) { const e = Math.abs(q[3] - t) * 9 + Math.abs(Math.atan2(Math.sin(q[0] - a), Math.cos(q[0] - a))); if (e < d) { d = e; b = q; } } return b; });
  pick(30, .6).forEach((q, i) => { const p = at(q, 1.02), l = .75 + .3 * rnd(i), k = i % 3 ? [.6, .5, 1] : [.82, .88, 1]; R.seg([p[0], Math.max(l + .15, p[1]), p[2]], [p[0], Math.max(.15, p[1] - l), p[2]], k, -.028); });
  pick(17, 2).forEach((q, i) => R.star(at(q, 1.05, .1), [-Math.sin(q[0]), Math.cos(q[0])], 5, .25, .11, i % 3 ? WHITE : WARM, .017));
  // hvězda na špici: osm cípů ve dvou rovinách, svislý je nejdelší
  for (const a of [.75, .75 + PI / 2]) R.line([0, HT + 1.35, 0], [Math.cos(a), Math.sin(a)], [...Array(16).keys()].map(i => { const b = PI / 2 + i * PI / 8, r = i % 2 ? .2 : i ? i == 8 ? .45 : .62 : .92; return [Math.cos(b) * r, Math.sin(b) * r]; }), [.86, .92, 1], .022, true);
  G.add(R.mesh(rope));
  // skleněné ozdoby a červené balíčky
  const M = new T.Matrix4(), bm = patch(std({metalness: .35}), {k: 'bank', c: 'xR=.22;xS=.3;xE=diffuseColor.rgb*(lampL(4.)+vec3(1.,.8,.55)*night*.2);'}), K = [0x85888c, 0x85888c, 0x8f6a34].map(c => new T.Color(c)), put = (geo, l, f) => { const h = new T.InstancedMesh(geo, bm, l.length); l.forEach((q, i) => { const p = at(q, .97); f(i); M.setPosition(p[0], Math.max(.3, p[1] - .16), p[2]); h.setMatrixAt(i, M); h.setColorAt(i, geo.type == 'BoxGeometry' ? new T.Color(0x7d1216) : K[i % 3]); }); G.add(h); };
  put(new T.SphereGeometry(.1, 12, 9), pick(mobile ? 34 : 54, 4), i => M.makeScale(1, i % 3 ? 1 : 2, 1)); put(new T.BoxGeometry(.26, .24, .26), pick(16, 5), i => M.makeRotationY(i)); return G;
}

// ---------- ulice
// sloupy na kraji náměstí nesou vějíř šesti hvězd, nad ulicemi visí girlandy s ozdobou uprostřed
const FAN = [[.29, 1.89, 0, .14, 1.22], [.14, 1.22, 0, 0, 0], [.74, 1.51, 1, .32, .73], [.32, .73, 1, 0, 0], [.84, .87, 0, 0, 0], [.66, .34, 1, 0, 0]];
function streets({P, zat, std, patch, mobile, rope, bulb}) {
  const G = new T.Group(), R = new Ropes, B = new Bulbs, geo = [], c = Math.cos(ROT), s = Math.sin(ROT), paint = (g, r, gg, b) => { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.set([r, gg, b], i * 3); q.deleteAttribute('uv'); q.setAttribute('color', new T.BufferAttribute(C, 3)); geo.push(q); };
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i] - SQ[0], y = -P[i + 2] - SQ[1], u = x * c + y * s, v = -x * s + y * c, d = Math.hypot(u, v); if (d > 86 || Math.max(Math.abs(u), Math.abs(v)) < 50 || Math.abs(d - 48) < .6) continue;
    const e = Math.abs(u) > Math.abs(v) ? [Math.sign(u) * c, Math.sign(u) * s] : [-Math.sign(v) * s, Math.sign(v) * c], D = [e[0], -e[1]], o = [P[i] + D[0] * .16, P[i + 1] - 3.35, P[i + 2] + D[1] * .16];
    for (const [a, h, k, a0, h0] of FAN) { const C = k ? WARM : WHITE, l = Math.hypot(a - a0, h - h0), t = 1 - .12 / l, n = a0 || h0 ? .22 / l : 0; R.line(o, D, [[a0 + (a - a0) * n, h0 + (h - h0) * n], [a0 + (a - a0) * t, h0 + (h - h0) * t]], C, .017); R.star([o[0] + D[0] * a, o[1] + h, o[2] + D[1] * a], D, 6, .21, .11, C, .016); }
    R.line(o, D, [[-.1, 1.42], [.5, 1.42], [.5, .55], [-.1, .55]], [.02, .02, .02], .012);
  }
  for (const [k, [h, ...L]] of Object.entries(SPANS)) L.forEach(([x1, y1, x2, y2], j) => {
    const W = Math.hypot(x2 - x1, y2 - y1), D = [(x2 - x1) / W, -(y2 - y1) / W], o = [(x1 + x2) / 2, zat((x1 + x2) / 2, (y1 + y2) / 2) + h, -(y1 + y2) / 2], at = (u, v) => new T.Vector3(o[0] + D[0] * u, o[1] + v, o[2] + D[1] * u), C = j % 2 ? WARM : WHITE;
    paint(new T.TubeGeometry(new T.LineCurve3(at(-W / 2, .25), at(W / 2, .25)), 1, .012, 3), .06, .06, .065);
    if (k == 'star') {   // světelný závěs s hvězdou
      const st = mobile ? .5 : .27, n = Math.floor((W - 1) / st); for (let i = 0; i <= n; i++) { const u = -W / 2 + .5 + i * st, l = .9 + 1.1 * rnd(i + j * 40) * (.5 + .5 * Math.abs(Math.sin(i * .9))); for (let v = 0; v < l; v += .17) if (Math.abs(u) > .5 || v > 1.4) B.add(...at(u, .2 - v - rnd(i + v) * .06).toArray(), .24); }
      R.star(at(0, -.45).toArray(), D, 8, .55, .24, C, .024); R.star(at(0, -.45).toArray(), D, 8, .27, .12, C, .018); return;
    }
    const g = k == 'tree' ? .75 : .95, w = Math.min(W / 2 - .8, 4.4), F = u => { const q = (Math.abs(u) - g) / (w - g); return -.55 * Math.sin(PI * ((q * 2.5) % 1)) ** .8 * (1 - .25 * q); };
    for (const e of [-1, 1]) { const p = [...Array(25).keys()].map(i => { const u = e * (g + (w - g) * i / 24); return at(u, F(u) + .2); }), cu = new T.CatmullRomCurve3(p); paint(new T.TubeGeometry(cu, mobile ? 24 : 36, .075, 5), .035, .06, .035); const n = Math.round((w - g) * 6); for (let i = 0; i < n; i++) { const q = cu.getPoint((i + .5) / n), a = rnd(i + j * 9) * 6.28; B.add(q.x + (rnd(i) - .5) * .14, q.y + Math.sin(a) * .09, q.z + Math.cos(a) * .09, .32); } }
    if (k == 'tree') { const p = [[0, .75], [.36, .22], [.17, .24], [.56, -.3], [.24, -.28], [.78, -.86], [.12, -.8], [.12, -1.05]], q = p.slice(1).reverse().map(([a, b]) => [-a, b]); R.line(o, D, [...p, ...q], C, .024, true); }
    else { for (let i = 0; i < 6; i++) { const a = PI / 2 + i * PI / 3, b = [-Math.sin(a) * .045, Math.cos(a) * .045]; for (const e of [-1, 1]) R.line(o, D, [[Math.cos(a) * .13 + b[0] * e, Math.sin(a) * .13 + b[1] * e], [Math.cos(a) * 1.12 + b[0] * e, Math.sin(a) * 1.12 + b[1] * e]], C, .022); } R.star(o, D, 6, .13, .13, C, .02); }
  });
  G.add(new T.Mesh(mergeGeometries(geo), patch(std({vertexColors: true}), {k: 'girl', c: 'diffuseColor.rgb*=.5+1.1*ns(vW.xz*37.+vW.y*41.);xE=diffuseColor.rgb*(lampL(vW.y)+vec3(1.,.8,.5)*night*.5);'})), R.mesh(rope), B.mesh(bulb)); return G;
}
// světelné hvězdy na lampách v Lannově třídě, jedna síť; svítí po celou noc jako lampy
function stars(P, sel, U, GLOW) {
  const l = []; for (let i = 0; i < P.length / 3; i++) if (sel(P[i * 3], -P[i * 3 + 2])) l.push(i); const M = new T.Matrix4(), m = new T.InstancedMesh(new T.PlaneGeometry(1.1, 1.1).translate(.68, -1.2, 0), new T.ShaderMaterial({side: T.DoubleSide, transparent: true, depthWrite: false, ...GLOW, uniforms: {night: U.night, time: U.time}, vertexShader: 'varying vec2 u;flat varying float s;void main(){u=(uv-.5)*1.1;s=fract(instanceMatrix[3].x*.37);gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float night,time;varying vec2 u;flat varying float s;void main(){vec2 p=u;float r=length(p),a=atan(p.y,p.x)+1.5708,w=fwidth(p.x)+fwidth(p.y),k=6.2832/6.,b=a-floor(a/k+.5)*k,L=.47;vec2 q=vec2(cos(b),sin(b))*r;
      float e=max(.013,w*.6),ln=smoothstep(e*1.6,e*.5,abs(q.y))*step(q.x,L)*step(.05,q.x)*min(1.,.03/e),dt=smoothstep(.022,.008,length(vec2(mod(q.x,.075)-.0375,q.y)))*step(q.x,L);
      float rg=smoothstep(e*1.6,e*.5,abs(r-.19))*min(1.,.03/e),tw=smoothstep(e*1.6,e*.5,abs(abs(q.y)-(q.x-.25)*.8)*.78)*step(.25,q.x)*step(q.x,.38)*min(1.,.03/e);rg+=tw;float v=mix(dt*2.2+rg*.35,(ln+rg*.7)*.9,smoothstep(.012,.035,w))+.05*exp(-r*r*9.);gl_FragColor=vec4(mix(vec3(1.,.8,.52),vec3(.8,.9,1.),step(.72,s))*v*min(1.,night*2.5)*1.1,1.);}`}), l.length);
  l.forEach((i, k) => { M.makeRotationY(i * 1.7).setPosition(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); m.setMatrixAt(k, M); }); m.computeBoundingSphere(); m.renderOrder = 3; return m;
}

// ---------- stánky: q = druh plochy (0 prkna, 1 střecha, 2 osvětlený vnitřek, 3 zboží)
const WOOD = [.145, .108, .078], DARK = [.13, .1, .078], GOODS = [[.42, .07, .06], [.5, .33, .1], [.09, .2, .11], [.5, .46, .38], [.24, .12, .07], [.12, .16, .3]];
class Part {
  constructor() { this.g = []; }
  add(g, c, q) { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, C = new Float32Array(n * 3), Q = new Float32Array(n).fill(q); for (let i = 0; i < n; i++) C.set(c, i * 3); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('q', new T.BufferAttribute(Q, 1)); this.g.push(g); }
  box(x0, x1, y0, y1, z0, z1, c = WOOD, q = 0) { this.add(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), c, q); }
  // sedlová střecha: polovina délky, polovina hloubky s přesahem, okap a hřeben
  roof(l, d, y0, y1) { const a = Math.atan2(y1 - y0, d), s = Math.hypot(d, y1 - y0) + .06; for (const e of [-1, 1]) this.add(new T.BoxGeometry(l * 2, .07, s).rotateX(e * a).translate(0, (y0 + y1) / 2, e * d / 2), DARK, 1); }
  gable(l, d, y0, y1) { for (const e of [-1, 1]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([e * l, y0, -d, e * l, y0, d, e * l, y1, 0], 3)); g.setIndex(e > 0 ? [0, 2, 1] : [0, 1, 2]); g.computeVertexNormals(); this.add(g, WOOD, 0); } }
  mesh(mat, l) { const m = new T.InstancedMesh(mergeGeometries(this.g), mat, l.length); l.forEach((q, i) => m.setMatrixAt(i, q)); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m; }
}
function market({patch, std, zat, opn, rope, bulb}) {
  const full = new T.Group(), huts = new T.Group(), UP = new T.Vector3(0, 1, 0), mx = (x, y, a) => new T.Matrix4().makeRotationY(a).setPosition(x, zat(x, y) + .1, -y);
  const mat = patch(std({vertexColors: true, side: T.DoubleSide}), {k: 'trh', u2: {opn}, vd: 'attribute float q;varying float vQ;varying vec3 vT;', v: 'vQ=q;vT=position;', fd: 'uniform float opn;varying float vQ;varying vec3 vT;', c: `float q=floor(vQ+.5);vec3 c=diffuseColor.rgb;float fw=max(fwidth(vT.y),fwidth(vT.x)),k=1.-smoothstep(.02,.09,fw);
    if(q<.5){float b=vT.y/.17,j=abs(fract(b)-.5);c*=mix(1.,(.75+.5*h1(vec2(floor(b),3.)))*(1.-.6*smoothstep(.42,.49,j)),k)*(.75+.5*ns(vec2((vT.x+vT.z)*2.5,vT.y*28.)));}
    else if(q<1.5){float b=(vT.x+vT.z*.02)/.21,j=abs(fract(b)-.5);c*=mix(1.,(.7+.6*h1(vec2(floor(b),7.)))*(1.-.6*smoothstep(.4,.49,j)),k)*(.7+.6*ns(vT.xz*vec2(9.,1.7)));if(snow>.01)c=mix(c,vec3(.86,.89,.93),snow*.9*step(0.,vT.y));}
    if(q>1.5)c*=.6;diffuseColor.rgb=c;xR=.85;xE=c*lampL(vW.y);if(q>1.5)xE+=c*vec3(1.,.7,.38)*opn*(.1+2.3*night)*(q>2.5?1.25:1.)*(.25+.9/(1.+dot(vT-vec3(0.,2.2,-.3),vT-vec3(0.,2.2,-.3))*.9));else xE+=c*vec3(1.,.72,.42)*opn*night*.35*smoothstep(3.6,1.8,vT.y);`});
  // bouda: pult dopředu (+z)
  { const p = new Part; p.box(-1.5, 1.5, 0, 2.3, -1.15, -1.1); p.box(-1.46, 1.46, .1, 2.3, -1.09, -1.07, [.36, .27, .18], 2); for (const e of [-1, 1]) { p.box(e * 1.5 - .04, e * 1.5 + .04, 0, 2.35, -1.15, 1.1); p.box(e * 1.45 - .01, e * 1.45 + .01, .1, 2.3, -1.05, 1, [.34, .25, .17], 2); } p.box(-1.5, 1.5, 0, 1, 1.04, 1.1); p.box(-1.6, 1.6, 1, 1.05, .6, 1.4, [.3, .22, .15], 2); p.box(-1.5, 1.5, 2.12, 2.36, 1.04, 1.1); p.gable(1.5, 1.2, 2.3, 3.05); p.roof(1.75, 1.65, 2.12, 3.15);
    for (const y of [1.35, 1.8]) { p.box(-1.4, 1.4, y, y + .03, -1.05, -.75, [.3, .22, .15], 2); for (let i = 0; i < 9; i++) { const x = -1.25 + i * .31, s = rnd(i + y) * .1; p.box(x - .08 - s / 2, x + .08, y + .03, y + .16 + s * 1.6, -1, -.82, GOODS[Math.floor(rnd(i * 3 + y) * 6)], 3); } } for (let i = 0; i < 10; i++) { const x = -1.35 + i * .3, s = rnd(i + 5); p.box(x - .1, x + .08, 1.05, 1.11 + s * .14, .72, .95 + s * .2, GOODS[Math.floor(rnd(i + 9) * 6)], 3); }
    huts.add(p.mesh(mat, HUTS.map(d => { const a = d * PI / 180, r = [Math.cos(a), Math.sin(a)]; return mx(SQ[0] + r[0] * 33, SQ[1] + r[1] * 33, a - PI / 2); }))); }
  // velký přístřešek: sloupy, sedlová střecha, výčep, stolky a prkenná ohrada
  { const p = new Part; p.roof(4.8, 3.4, 2.35, 4.2); p.gable(4.5, 3, 2.55, 4.15); for (const x of [-4.4, -1.5, 1.5, 4.4]) for (const z of [-2.9, 2.9]) p.box(x - .08, x + .08, 0, 2.6, z - .08, z + .08, DARK); for (const e of [-1, 1]) { p.box(-4.5, 4.5, 2.45, 2.62, e * 2.9 - .06, e * 2.9 + .06, DARK); for (const y of [.42, .85]) { p.box(e * 4.4 - .03, e * 4.4 + .03, y, y + .2, -2.9, 2.9); p.box(-4.4, e > 0 ? -1.5 : 4.4, y, y + .2, e * 2.9 - .03, e * 2.9 + .03); if (e > 0) p.box(1.5, 4.4, y, y + .2, 2.87, 2.93); } }
    p.box(-2, 2, 0, 1.08, -1.9, -1.8); p.box(-2.1, 2.1, 1.08, 1.13, -2, -1.4, [.32, .24, .16], 2); p.box(-2, 2, .1, 2.3, -2.8, -2.74, [.34, .25, .17], 2); for (let i = 0; i < 12; i++) p.box(-1.9 + i * .32, -1.74 + i * .32, 1.13, 1.28 + rnd(i) * .16, -1.8, -1.6, GOODS[Math.floor(rnd(i + 4) * 6)], 3); for (const [x, z] of [[-3, 1], [0, .9], [3, 1.1], [3.2, -1.4], [-3.3, -1.3]]) { p.box(x - .05, x + .05, 0, 1.05, z - .05, z + .05, DARK); p.box(x - .38, x + .38, 1.05, 1.1, z - .38, z + .38, [.3, .22, .15], 2); }
    full.add(p.mesh(mat, TENTS.map(t => mx(...t)))); }
  // kulatý stánek s kuželovou střechou
  { const p = new Part; p.add(new T.ConeGeometry(3.25, 1.9, 8, 1, true).translate(0, 3.35, 0), DARK, 1); p.add(new T.CylinderGeometry(3.2, 3.2, .24, 8, 1, true).translate(0, 2.32, 0), WOOD, 0); p.add(new T.CylinderGeometry(1.7, 1.7, 1.05, 8, 1, true).translate(0, .55, 0), WOOD, 0); p.add(new T.CylinderGeometry(1.95, 1.95, .05, 8).translate(0, 1.1, 0), [.32, .24, .16], 2); p.add(new T.CylinderGeometry(.55, .55, 2.6, 8).translate(0, 1.3, 0), [.34, .25, .17], 2); p.add(new T.CylinderGeometry(.03, .03, .6, 5).translate(0, 4.5, 0), DARK, 0); for (let i = 0; i < 8; i++) { const a = i * PI / 4; p.box(Math.sin(a) * 2.9 - .06, Math.sin(a) * 2.9 + .06, 0, 2.5, Math.cos(a) * 2.9 - .06, Math.cos(a) * 2.9 + .06, DARK); const b = a + .4; p.box(Math.sin(b) * 1.6 - .1, Math.sin(b) * 1.6 + .1, 1.12, 1.3 + rnd(i) * .1, Math.cos(b) * 1.6 - .1, Math.cos(b) * 1.6 + .1, GOODS[i % 6], 3); }
    full.add(p.mesh(mat, ROUND.map(r => mx(r[0], r[1], 0)))); }
  const V = (m, x, y, z) => new T.Vector3(x, y, z).applyMatrix4(m).toArray();
  { const B = new Bulbs, R = new Ropes; for (const t of TENTS) { const m = mx(...t); for (const e of [-1, 1]) { for (let i = 0; i < 4; i++) B.chain(V(m, -4.8 + i * 2.4, 2.38, e * 3.45), V(m, -2.4 + i * 2.4, 2.38, e * 3.45), .24, .22, .26); for (const s of [-1, 1]) B.chain(V(m, s * 4.85, 2.4, e * 3.4), V(m, s * 4.85, 4.25, 0), .24, .06, .26); } B.chain(V(m, -4.8, 4.27, 0), V(m, 4.8, 4.27, 0), .3, 0, .26); }
    for (const r of ROUND) { const m = mx(r[0], r[1], 0); for (let i = 0; i < 8; i++) { const a = i * PI / 4, b = a + PI / 4, q = (a, r, y) => V(m, Math.sin(a) * r, y, Math.cos(a) * r); B.chain(q(a, 3.28, 2.42), q(b, 3.28, 2.42), .22, .16, .26); B.chain(q(a, 3.2, 2.5), q(a, .1, 4.36), .26, .03, .26); } for (const a of [0, PI / 2]) R.star(V(m, 0, 4.95, 0), [Math.cos(a), Math.sin(a)], 6, .3, .14, WHITE, .018); }
    full.add(B.mesh(bulb), R.mesh(rope)); }
  { const B = new Bulbs, m = new T.Matrix4(), h = huts.children[0]; for (let i = 0; i < HUTS.length; i++) { h.getMatrixAt(i, m); B.chain(V(m, -1.72, 2.16, 1.7), V(m, 0, 2.16, 1.7), .22, .1, .24); B.chain(V(m, 0, 2.16, 1.7), V(m, 1.72, 2.16, 1.7), .22, .1, .24); } huts.add(B.mesh(bulb)); }
  return [full, huts];
}

export class Xmas {
  constructor(o) { this.o = o; this.group = new T.Group(); this.group.visible = false; this.visible = false; this.opn = {value: 0}; this.box = []; }
  build() {
    const {P, U, GLOW, px, zat, cells, night} = this.o, o = {...this.o, opn: this.opn, rope: ropeMat(U, GLOW, px), bulb: bulbMat(U, GLOW, px)}, G = this.group, [x, y] = TREE, t = spruce(o); t.position.set(x, zat(x, y) + .1, -y);
    const S = new T.Group(); S.add(streets(o), stars(P, (x, y) => x > 330 && x < 930 && Math.abs(y) < 60, U, GLOW)); [this.full, this.huts] = market(o); G.add(t, S, this.full, this.huts); cells.push({hi: t, x, z: -y, d: 1400});
    const lit = (x, y, s) => { const q = {v: [x, y, zat(x, y) + 1.5, s]}; night.extra.push(q); return q; }; this.lt = lit(x, y, .75); this.lf = [...TENTS, ...ROUND].map(q => lit(q[0], q[1], .5));
    this.hb = HUTS.map(d => { const a = d * PI / 180; return [SQ[0] + Math.cos(a) * 33, SQ[1] + Math.sin(a) * 33, a - PI / 2, 1.6, 1.25]; }); this.lh = this.hb.map(q => lit(q[0] + (SQ[0] - q[0]) * .07, q[1] + (SQ[1] - q[1]) * .07, .22)); this.fb = [...TENTS.map(q => [...q, 4.5, 3]), ...ROUND.map(q => [...q, 0, 3])];
    this.built = true;
  }
  // co stojí v daný den a hodinu; a = listopadový den první adventní neděle. Vrací, jestli se něco změnilo
  set(p, a) {
    const s = p.m == 12 || p.m == 11 && p.d >= a, on = s || p.m == 1 && p.d <= 6, full = s || p.m == 1 && p.d == 1, huts = s && !(p.m == 12 && p.d > 23), h = p.s / 3600, op = full && h >= 10 && h < 20, k = '' + on + full + huts + op; if (k == this.k) return false; this.k = k; if (on && !this.built) this.build();
    this.visible = this.group.visible = on; this.opn.value = +op; if (this.built) { this.full.visible = full; this.huts.visible = huts; this.lt.on = on; for (const q of this.lf) q.on = op; for (const q of this.lh) q.on = op && huts; this.o.night.key = ''; this.box = on ? [...full ? this.fb : [], ...huts ? this.hb : []] : []; } return true;
  }
  // překážky pro chodce: odstrčí z kruhu stromu a kulatých stánků a z obdélníků boud
  solid(x, y, r = .38) {
    if (!this.visible || Math.abs(x - SQ[0]) + Math.abs(y - SQ[1]) > 90) return null; let hit = false; const out = (a, b, R) => { const dx = x - a, dy = y - b, d = Math.hypot(dx, dy) || .1; if (d < R) { x = a + dx / d * R; y = b + dy / d * R; hit = true; } }; out(...TREE, 3.2 + r);
    for (const [a, b, h, l, w] of this.box) { if (!l) { out(a, b, w + r); continue; } const c = Math.cos(h), s = Math.sin(h), dx = x - a, dy = y - b, u = dx * c + dy * s, v = -dx * s + dy * c, U = l + r - Math.abs(u), V = w + r - Math.abs(v); if (U <= 0 || V <= 0) continue; hit = true; if (V < U) { const t = Math.sign(v || 1) * V; x -= s * t; y += c * t; } else { const t = Math.sign(u || 1) * U; x += c * t; y += s * t; } }
    return hit ? [x, y] : null;
  }
  // totéž jako kruhy, kterým se chodci vyhýbají předem
  obs() { return this.visible ? [[...TREE, 3.5], ...this.box.flatMap(([a, b, h, l, w]) => l > 3 ? [-1.8, 1.8].map(t => [a + Math.cos(h) * t, b + Math.sin(h) * t, 3.4]) : [[a, b, l ? 1.9 : 3.2]])] : []; }
}
