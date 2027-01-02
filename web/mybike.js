// Vlastní kolo při jízdě: rám, kola s dráty, řetěz, blatníky, světla a odrazky. Hýbe se podle ujeté dráhy a natočení řídítek; osa kola míří do +z, x je vlevo.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const K = 0x18191b, G = 0x8d9297, W = 0xffffff, OR = 0xff6a00, FRONT = 0x0000ff, REAR = 0xff0000, TAU = Math.PI * 2, UP = new T.Vector3(0, 1, 0), COL = new T.Color();
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), v3 = p => new T.Vector3(...p), ease = (k, dt) => 1 - Math.exp(-dt * k);
const GLOW = {blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor};   // stejné jako v main.js
// bílá = lak, čistě modrá a červená = světla; barvy po bajtech, sítě zůstávají indexované
const tint = (g, c) => { COL.set(c); const n = g.attributes.position.count, a = new Uint8Array(n * 4); for (let i = 0; i < n; i++) a.set([COL.r * 255, COL.g * 255, COL.b * 255, 255], i * 4); g.setAttribute('color', new T.BufferAttribute(a, 4, true)); g.deleteAttribute('uv'); return g; };
const rod = (a, b, r, c, s = 8, r1 = r, open = false) => { const A = v3(a), d = v3(b).sub(A), l = d.length(); return tint(new T.CylinderGeometry(r1, r, l, s, 1, open).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(...a), c); };
const box = (a, b, c, x, y, z, k, rx = 0) => tint(new T.BoxGeometry(a, b, c).rotateX(rx).translate(x, y, z), k), ball = (s, p, c, n = 10) => tint(new T.SphereGeometry(1, n, n * .7 | 0).scale(...s).translate(...p), c);
const wire = (pts, r, c, n = 12) => tint(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v3)), n, r, 4), c), disc = (r, h, x, y, z, c, n = 20) => tint(new T.CylinderGeometry(r, r, h, n).rotateZ(Math.PI / 2).translate(x, y, z), c);
const hoop = (R, r, c, a = 6, b = 40, from = 0, arc = TAU, wide = 1) => tint(new T.TorusGeometry(R, r, a, b, arc).scale(1, 1, wide).rotateZ(from).rotateY(Math.PI / 2), c);
const RW = .355, AX = [0, .355, -.53], PV = [0, .735, .37], HEAD_AXIS = new T.Vector3(0, .9567, -.291), BB = [0, .3, -.06], GL = 0x232427;
export const WRIST = s => [s * .264, 1.098, .158];   // zápěstí nad gripem


function wheel() {
  const o = [hoop(.336, .019, K, 7, 44), hoop(.313, .0085, G, 5, 44, 0, TAU, 1.5), disc(.019, .085, 0, 0, 0, G, 12)];
  // dráty vedou od příruby náboje střídavě zleva a zprava tečně k ráfku
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, h = a + (i % 4 < 2 ? 1 : -1) * 1.25, s = i % 2 ? .028 : -.028; o.push(rod([s, Math.sin(h) * .018, Math.cos(h) * .018], [s * .1, Math.sin(a) * .309, Math.cos(a) * .309], .0012, G, 3, .0012, true)); }
  for (const a of [.11, .11 + Math.PI]) o.push(tint(new T.BoxGeometry(.012, .034, .085).translate(0, .215, 0).rotateX(a), OR)); o.push(rod([0, .312, 0], [0, .275, 0], .003, K, 4));   // oranžové odrazky a ventilek
  return mergeGeometries(o);
}
function frame() {
  const [, by, bz] = BB, o = [rod([0, by, bz], [0, .87, -.203], .0165, W), rod([0, by, bz], [0, .785, .35], .021, W, 10), rod([0, .81, -.186], [0, .875, .325], .0165, W), rod([0, .745, .366], [0, .93, .31], .0215, W, 12), rod([0, .74, .368], [0, .75, .365], .025, K, 12), rod([0, .925, .3115], [0, .938, .3075], .025, K, 12), disc(.026, .075, 0, by, bz, G, 12),
    rod([0, .86, -.2], [0, .965, -.228], .0135, G, 10), rod([0, .862, -.2005], [0, .88, -.2055], .021, K, 10), rod([-.0, .965, -.3], [0, .968, -.15], .006, G, 5), ball([.078, .026, .085], [0, .982, -.285], K, 14), ball([.03, .021, .14], [0, .985, -.19], K, 12)];
  for (const s of [1, -1]) o.push(rod([s * .03, by, bz - .01], [s * .058, .355, -.53], .0105, W, 7), rod([s * .02, .81, -.187], [s * .058, .355, -.53], .0085, W, 7), disc(.011, .02, s * .062, .355, -.53, G, 8),
    rod([s * .062, .36, -.535], [s * .055, .765, -.62], .0045, K, 5), rod([s * .055, .765, -.3], [s * .055, .765, -.7], .005, K, 5), rod([s * .012, .79, -.19], [s * .055, .765, -.31], .004, K, 5), rod([s * .03, .55, -.845], [s * .06, .36, -.54], .0022, G, 4));
  for (let i = 0; i < 6; i++) o.push(box(.11, .005, .008, 0, .766, -.33 - i * .066, K)); o.push(box(.03, .006, .38, 0, .768, -.49, K));
  // blatník, zadní světlo s odrazkou, zámek, láhev, stojánek
  o.push(hoop(.372, .0055, K, 5, 26, -.42, 2.75, 4.6).translate(...AX), box(.085, .042, .03, 0, .752, -.715, K), box(.072, .03, .006, 0, .752, -.732, REAR), rod([.05, .345, -.44], [.075, .335, -.73], .007, K, 6));
  { const a = v3([0, .44, .07]), d = v3([0, .785, .35]).sub(v3(BB)).normalize(), n = new T.Vector3(0, d.z, -d.y).multiplyScalar(.055).add(a); o.push(rod(n.toArray(), n.clone().addScaledVector(d, .17).toArray(), .034, 0x2f6f8f, 12), rod(n.clone().addScaledVector(d, .17).toArray(), n.clone().addScaledVector(d, .2).toArray(), .02, K, 10), rod(a.toArray(), n.toArray(), .006, K, 5)); }
  // pastorek a řetěz po článcích vpravo
  o.push(disc(.036, .012, -.046, .355, -.53, G, 16)); for (const s of [1, -1]) { const A = v3([-.046, by + s * .083, bz]), B = v3([-.046, .355 + s * .036, -.53]), n = 30, d = B.clone().sub(A), L = d.length(), a = -Math.atan2(d.y, d.z); for (let i = 0; i < n; i++) { const q = A.clone().addScaledVector(d, (i + .5) / n); o.push(box(i % 2 ? .006 : .009, .0075, L / n * .96, q.x, q.y, q.z, i % 2 ? 0x55585a : 0x34363a, a)); } }
  return mergeGeometries(o);
}
const at = (g, p = PV) => g.translate(-p[0], -p[1], -p[2]);
function fork() {
  const o = [ball([.062, .017, .02], [0, .728, .374], W), rod([0, .93, .31], [0, 1.005, .287], .0135, G, 10), rod([0, .985, .293], [0, 1.03, .245], .015, K, 10), rod([-.3, 1.03, .24], [.3, 1.03, .24], .0118, G, 10), hoop(.372, .0055, K, 5, 26, -.72, 2.55, 4.6).translate(0, .355, .53)];
  for (const s of [1, -1]) o.push(rod([s * .05, .732, .373], [s * .052, .53, .438], .013, W, 8, .0115), rod([s * .052, .53, .438], [s * .054, .355, .53], .0115, W, 8, .008), disc(.011, .018, s * .058, .355, .53, G, 8), rod([s * .03, .13, .24], [s * .058, .355, .53], .0022, G, 4), box(.014, .05, .02, s * .027, .668, .44, K));
  o.push(rod([0, .735, .4], [0, .8, .43], .004, K, 5), rod([0, .8, .405], [0, .8, .462], .026, K, 14, .03), rod([0, .8, .461], [0, .8, .465], .026, FRONT, 14), disc(.012, .004, 0, .765, .415, G, 8));
  return at(mergeGeometries(o));
}
// gripy, páky, zvonek a lanka: přes řídítka je kreslí cockpit.js
function bars() {
  const o = [box(.085, .016, .06, 0, 1.064, .245, K, .6), ball([.022, .017, .022], [.112, 1.052, .24], 0xa9782a)];
  for (const s of [1, -1]) o.push(rod([s * .212, 1.03, .24], [s * .325, 1.03, .24], .0165, K, 10), box(.03, .03, .032, s * .188, 1.027, .25, K), rod([s * .19, 1.026, .27], [s * .3, 1.02, .298], .005, G, 6), wire([[s * .18, 1.025, .27], [s * .11, 1.02, .33], [s * .035, .95, .36], [s * .015, .82, .36]], .0026, K));
  // ruce v rukavicích: čtyři prsty kolem gripu, palec zespodu, hřbet a manžeta; zápěstí postavy končí uvnitř (jezdec.js)
  for (const s of [1, -1]) { for (let i = 0; i < 4; i++) o.push(hoop(.0275 - (i == 3) * .002, .0108 - (i == 3) * .0015, GL, 6, 12, .9, 3.5).translate(s * (.229 + i * .0205), 1.03, .24)); o.push(hoop(.027, .0105, GL, 6, 8, -1.9, 2.3).translate(s * .2075, 1.03, .24), ball([.043, .0165, .036], [s * .258, 1.056, .212], GL, 12), rod([s * .26, 1.056, .2], WRIST(s), .026, GL, 10, .032), ball([.033, .033, .033], WRIST(s), GL)); }
  return at(mergeGeometries(o));
}
function crank() {
  const o = [hoop(.083, .0042, G, 5, 32, 0, TAU, 1.2).translate(-.046, 0, 0), disc(.022, .016, -.045, 0, 0, G, 12)]; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; o.push(rod([-.046, 0, 0], [-.046, Math.sin(a) * .082, Math.cos(a) * .082], .0055, G, 5)); }
  for (const s of [1, -1]) o.push(rod([-.062 * s, -.01 * s, 0], [-.07 * s, .175 * s, 0], .0105, G, 7, .0085), rod([-.068 * s, .17 * s, 0], [-.17 * s, .17 * s, 0], .0045, G, 6)); return mergeGeometries(o);
}
const pedal = () => mergeGeometries([box(.088, .02, .012, 0, 0, .036, K), box(.088, .02, .012, 0, 0, -.036, K), box(.012, .02, .07, .038, 0, 0, K), box(.012, .02, .07, -.038, 0, 0, K), box(.05, .012, .003, 0, 0, .044, OR), box(.05, .012, .003, 0, 0, -.044, OR)]);

export class MyBike {
  constructor(w, g) {
    const m = this.mat = w.patch(w.std({vertexColors: true, metalness: .1}), {k: 'mybk', c: 'vec3 q=diffuseColor.rgb;float l=dot(q,vec3(.333));xR=l>.2?.32:.72;if(q.b>.95&&q.g<.1){diffuseColor.rgb=vec3(.55);xR=.15;xE=vec3(1.,.95,.85)*night*6.;}else if(q.r>.95&&q.g<.05){diffuseColor.rgb=vec3(.5,.02,.02);xR=.2;xE=vec3(1.,.03,.02)*(.25+night*2.6);}else{if(q.g>.9){diffuseColor.rgb=vec3(.42,.018,.014);xR=.28;}else if(q.r>.9)xR=.25;xE=diffuseColor.rgb*lampL(.6)*1.2;}'});
    const mesh = (q, to, p = [0, 0, 0]) => { const o = new T.Mesh(q, m); o.castShadow = o.receiveShadow = true; o.position.set(...p); to.add(o); return o; }, wg = wheel(), pg = pedal();
    this.fk = new T.Group(); this.fk.position.set(...PV); g.add(this.fk); mesh(frame(), g); this.rw = mesh(wg, g, AX); mesh(fork(), this.fk); this.fw = mesh(wg, this.fk, [0, RW - PV[1], .53 - PV[2]]); this.bar = mesh(bars(), this.fk); this.ck = mesh(crank(), g, BB); this.pd = [1, -1].map(s => mesh(pg, this.ck, [-.125 * s, .17 * s, 0]));
    // v noci záře zadního světla; světlo vpředu počítá glints.js
    const night = w.U.night, V = 'varying vec2 u;void main(){';
    this.halo = new T.Mesh(new T.PlaneGeometry(.34, .34).rotateY(Math.PI).translate(0, .752, -.74), new T.ShaderMaterial({transparent: true, depthWrite: false, ...GLOW, uniforms: {night}, vertexShader: V + 'u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float night;varying vec2 u;void main(){float a=max(0.,1.-length(u)*2.);gl_FragColor=vec4(vec3(1.,.05,.03)*a*a*a*.55*night,1.);}'})); this.halo.renderOrder = 4; g.add(this.halo); this.night = night;
    this.r = {m: g.matrixWorld}; this.reset();
  }
  reset() { this.ro = this.ro || 0; this.d = this.u = this.uv = this.hl = this.sp = this.br = this.cd = 0; this.air = false; }
  // b: stav jízdy z bike.js, go: -1 až 1, fast: šlape naplno, e: 0 zezadu, 1 přes řídítka
  update(dt, b, rate, go, fast, slope, e) {
    const v = b.v, av = Math.abs(v), f = (k, t, q) => this[k] += (t - this[k]) * ease(q, dt), air = b.hp > 0 || b.hv > 0;
    f('d', clamp(Math.atan(rate * 1.06 / Math.max(1.2, av)) * (v < -.3 ? -1 : 1), -.6, .6) * (1 - e) + b.st * .1 * e, 10);
    const still = av < .35 && go <= 0 && !air; f('hl', still ? 1 : 0, still ? 5 : 9); f('sp', go > 0 && !air && (fast && v > 1.5 && v < 7.5 || slope > .06) ? 1 : 0, 4); f('br', go < 0 && v > .5 ? 1 : 0, 6);
    // ve vzduchu se zvedne ze sedla, dopad ztlumí nohama
    const to = air ? .15 : Math.max(this.sp * .1, b.wh * .12), n = Math.ceil(dt / .02) || 1; if (this.air && !air) this.uv -= .9; this.air = air; for (let i = 0; i < n; i++) { const h = Math.min(dt, .1) / n; this.uv += ((to - this.u) * (air ? 260 : 130) - this.uv * (air ? 20 : 17)) * h; this.u += this.uv * h; if (this.u < 0) this.u = this.uv = 0; }
    // pedály: šlape rovnoměrně, při dojezdu je srovná vodorovně
    this.cd += ((go > 0 && !air ? .35 + 1.3 * (1 - Math.exp(-av / 4.2)) : 0) - this.cd) * ease(go > 0 ? 6 : 9, dt); b.ph += this.cd * dt; if (go <= 0 || air) { const t = still ? Math.round(b.ph - .25) + .25 : Math.round(b.ph * 2 - .5) / 2 + .25; b.ph += (t - b.ph) * ease(3.5, dt); }
    const a = b.ph * TAU; this.rw.rotation.x = this.fw.rotation.x = b.dist / RW % TAU; this.ck.rotation.x = a; for (const p of this.pd) p.rotation.x = -a + .12; this.fk.quaternion.setFromAxisAngle(HEAD_AXIS, -this.d); this.bar.visible = e < .5;
    const nt = this.night.value > .02; this.halo.visible = nt && e < .5;
    const r = this.r; r.ph = b.ph; r.d = this.d; r.u = this.u; r.hl = this.hl; r.sp = this.sp; r.br = this.br; r.wh = b.wh; r.jar = b.jar || 0; r.st = b.st; r.t = b.w.t; r.cd = this.cd; return r;
  }
  // náklon kola: stojí opřené o levou nohu, ve stoje se pod jezdcem kývá ze strany na stranu
  tilt(b, e) { return (Math.sin(b.ph * TAU) * .05 * this.sp * (b.w.calm ? 0 : 1) - this.hl * .09) * (1 - e); }
}
export {HEAD_AXIS, PV};
