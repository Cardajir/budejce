// Stromy: koruny z karet s nakreslenými větvemi a listím. Vše se kreslí za běhu do jednoho atlasu,
// R = holé větve, G = listí nebo jehličí, B = jas listu.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const S = 512;
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const sheet = () => {
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d', {willReadFrequently: true});
  g.lineCap = 'round';
  return g;
};

// Rekurzivní větvení; konce větví si pamatuje pro listí.
function grow(g, x, y, a, len, w, depth, tips) {
  const bend = (rnd() - .5) * .35, mx = x + Math.cos(a) * len * .5, my = y + Math.sin(a) * len * .5;
  const ex = mx + Math.cos(a + bend) * len * .5, ey = my + Math.sin(a + bend) * len * .5;
  g.lineWidth = Math.max(w, .9);
  g.strokeStyle = '#fff';
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
  if (depth < 4) tips.push([ex, ey, depth]);
  if (!depth) return;
  const n = rnd() < .55 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const s = (i - (n - 1) / 2) * (.62 + rnd() * .3) + (rnd() - .5) * .25;
    grow(g, ex, ey, a + s, len * (.68 + rnd() * .16), w * .62, depth - 1, tips);
  }
}

// chomáče listí: každý má vlastní světlo, dole tmavší listy, nahoře světlejší, mezi nimi díry
function leaves(g, tips, r, cy, max = 240) {
  const T = tips.sort(() => rnd() - .5).slice(0, max).map(([x, y]) => [x, y, .62 + rnd() * .62 + (cy - y) * .0011]).sort((a, b) => a[2] - b[2]);
  for (const [x, y, k] of T) for (let i = 0; i < 26; i++) {
    const a = rnd() * 6.3, d = Math.sqrt(rnd()) * r * (.7 + rnd() * .6), px = x + Math.cos(a) * d * 1.15, py = y + Math.sin(a) * d * .8, top = (y - py) / r;
    g.fillStyle = `rgb(${Math.max(24, Math.min(250, (112 + top * 62 + rnd() * 56) * k)) | 0},0,0)`;
    g.beginPath(); g.ellipse(px, py, 2.4 + rnd() * 2.8, 1.5 + rnd() * 1.6, rnd() * 3, 0, 7); g.fill();
  }
}

function needles(g, x, y, a, len) {
  for (let t = .05; t < 1; t += .035) for (const s of [-1, 1]) {
    const l = (1 - t * .75) * len * .24 + 3, px = x + Math.cos(a) * len * t, py = y + Math.sin(a) * len * t;
    g.strokeStyle = `rgb(${110 + rnd() * 110 | 0},0,0)`;
    g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a + s * .9) * l, py + Math.sin(a + s * .9) * l); g.stroke();
  }
}

function atlas() {
  const out = new Uint8Array(S * S * 16);
  const put = (cx, cy, bare, leaf) => {
    const b = bare.getImageData(0, 0, S, S).data, l = leaf.getImageData(0, 0, S, S).data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4, o = ((cy * S + S - 1 - y) * S * 2 + cx * S + x) * 4;
      out[o] = b[i + 3]; out[o + 1] = l[i + 3]; out[o + 2] = l[i + 3] ? l[i] : 150; out[o + 3] = 255;
    }
  };
  // celý listnáč z boku
  let b = sheet(), l = sheet(), tips = [];
  for (const [a, k] of [[-1.57, 1], [-2.15, .82], [-1, .82], [-1.85, .95], [-1.28, .95]]) grow(b, 256, 385 - k * 20, a, 92 * k, 8, 6, tips);
  b.lineWidth = 15; b.beginPath(); b.moveTo(256, S); b.lineTo(256, 360); b.stroke();
  leaves(l, tips.filter(t => t[2] < 3), 19, 230);
  l.fillStyle = 'rgb(60,0,0)'; l.fillRect(250, 330, 12, 182);
  put(0, 0, b, l);
  // chomáč větví, z něj je objem koruny i pohled shora
  b = sheet(); l = sheet(); tips = [];
  for (let i = 0; i < 9; i++) grow(b, 256, 256, i * .698 + rnd() * .3, 62, 5, 5, tips);
  leaves(l, tips.filter(t => t[2] < 3 && Math.hypot(t[0] - 256, t[1] - 256) < 226), 22, 256, 190);
  put(1, 0, b, l);
  // jehličnan z boku
  b = sheet(); l = sheet();
  l.fillStyle = 'rgb(70,0,0)'; l.fillRect(251, 20, 10, 492);
  for (let y = 24; y < 470; y += 11) {
    const w = 14 + (y - 20) * .46 * (.8 + rnd() * .35);
    for (const s of [-1, 1]) needles(l, 256, y, s > 0 ? .3 + rnd() * .15 : Math.PI - .3 - rnd() * .15, w);
  }
  put(0, 1, b, l);
  // jehličnan shora
  b = sheet(); l = sheet();
  for (let i = 0; i < 22; i++) needles(l, 256, 256, i * .2856 + rnd() * .1, 190 + rnd() * 55);
  put(1, 1, b, l);
  const t = new T.DataTexture(out, S * 2, S * 2);
  t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

// Obdélník s výřezem atlasu; normály míří od středu koruny, aby se světlo lilo přes celý strom.
function card(w, h, cell, m, kd) {
  const g = new T.PlaneGeometry(w, h).toNonIndexed().applyMatrix4(m), n = g.attributes.position.count;
  const p = g.attributes.position, uv = g.attributes.uv, nr = g.attributes.normal, v = new T.Vector3();
  const tu = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    tu[i * 2] = (cell[0] + .004 + uv.getX(i) * .992) / 2; tu[i * 2 + 1] = (cell[1] + .004 + uv.getY(i) * .992) / 2;
    v.set(p.getX(i), (p.getY(i) - .5) * .8 + .16, p.getZ(i)).normalize();
    nr.setXYZ(i, v.x, v.y, v.z);
  }
  return finish(g, tu, kd);
}
function finish(g, tu, kd) {
  const n = g.attributes.position.count;
  g.deleteAttribute('uv');
  g.setAttribute('tuv', new T.BufferAttribute(tu || new Float32Array(n * 2), 2));
  g.setAttribute('kd', new T.BufferAttribute(new Float32Array(n).fill(kd), 1));
  return g;
}
const wood = g => finish(g.toNonIndexed(), null, 0);
const mat = (x, y, z, rx, ry, rz) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(1, 1, 1));

export function treeGeometries() {
  const side = (n, w, cell, kd) => [...Array(n)].map((_, i) => card(w, 1, cell, mat(0, .5, 0, 0, i * Math.PI / n, 0), kd));
  const flat = (y, s, cell, kd, r = 0) => card(s, s, cell, mat(0, y, 0, -Math.PI / 2, r, 0), kd);
  const puffs = [...Array(22)].map((_, i) => {
    const a = i * 2.4, y = .36 + .0255 * i, r = .27 * Math.sqrt(Math.max(.05, 1 - ((y - .62) / .34) ** 2)), s = .24 + rnd() * .1;
    return card(s, s, [1, 0], mat(Math.cos(a) * r, y, Math.sin(a) * r, -.35 - rnd() * 1.1, a, rnd() * 6), 1);
  });
  const limbs = [...Array(6)].map((_, i) => wood(new T.CylinderGeometry(.005, .016, .3, 4, 1, true).translate(0, .15, 0).rotateZ(.4 + .1 * (i % 3)).rotateY(i * 2.4).translate(0, .27, 0)));
  return {
    dec: [
      mergeGeometries([wood(new T.CylinderGeometry(.014, .026, .4, 6, 1, true).translate(0, .2, 0)), ...limbs, ...side(3, .86, [0, 0], 1), ...puffs]),
      mergeGeometries([...side(2, .86, [0, 0], 1), flat(.52, .74, [1, 0], 1), flat(.74, .56, [1, 0], 1, 1)])],
    con: [
      mergeGeometries([wood(new T.CylinderGeometry(.008, .02, .9, 5, 1, true).translate(0, .45, 0)), ...side(4, .62, [0, 1], 2), ...[.2, .36, .52, .68].map((y, i) => flat(y, .5 - i * .1, [1, 1], 2, i))]),
      mergeGeometries([...side(2, .62, [0, 1], 2), flat(.24, .46, [1, 1], 2), flat(.5, .28, [1, 1], 2, 1)])]
  };
}

const ALPHA = `
float treeA(vec2 uv,float kd,float leaf){vec4 a=texture2D(tTree,uv);vec2 d=max(abs(dFdx(uv)),abs(dFdy(uv)))*1024.;
 float lod=max(0.,log2(max(max(d.x,d.y),1.)));float k=kd>1.5?a.g*(1.+lod*.22):mix(a.r*(1.+lod*.2),a.g*(1.+lod*.22),leaf);return clamp(k,0.,1.);}`;

// ---------- stromy zblízka: skutečné větve, na koncích větvičky s listy nebo jehličím
// textura: vlevo větvička listnáče, vpravo smrková větev
function twigs() {
  const out = new Uint8Array(S * S * 8);
  const put = (cx, bare, leaf) => {
    const b = bare.getImageData(0, 0, S, S).data, l = leaf.getImageData(0, 0, S, S).data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, o = ((S - 1 - y) * S * 2 + cx * S + x) * 4; out[o] = b[i + 3]; out[o + 1] = l[i + 3]; out[o + 2] = l[i + 3] ? l[i] : 150; out[o + 3] = 255; }
  };
  let b = sheet(), l = sheet(), tips = [];
  grow(b, 256, 508, -1.57, 128, 7, 5, tips);
  for (const [a, y] of [[-2.4, 440], [-.75, 410], [-2.2, 350], [-.95, 330]]) grow(b, 256, y, a, 84, 4, 4, tips);
  for (const [x, y] of tips.sort(() => rnd() - .5)) for (let i = 0; i < 2; i++) {
    const a = rnd() * 6.283, r = 13 + rnd() * 11, px = x + Math.cos(a) * r * .8, py = y + Math.sin(a) * r * .8, v = 45 + rnd() * 190 | 0;
    if (px < 14 || px > 498 || py < 14) continue;
    l.save(); l.translate(px, py); l.rotate(a); l.fillStyle = `rgb(${v},0,0)`;
    l.beginPath(); l.moveTo(-r, 0); l.quadraticCurveTo(-r * .2, -r * .75, r, 0); l.quadraticCurveTo(-r * .2, r * .75, -r, 0); l.fill();
    l.strokeStyle = `rgb(${v * .72 | 0},0,0)`; l.lineWidth = 1.6; l.beginPath(); l.moveTo(-r, 0); l.lineTo(r * .8, 0); l.stroke(); l.restore();
  }
  put(0, b, l);
  b = sheet(); l = sheet(); l.strokeStyle = 'rgb(60,0,0)'; l.lineWidth = 7; l.beginPath(); l.moveTo(256, 512); l.lineTo(256, 20); l.stroke();
  for (let y = 500; y > 30; y -= 26) for (const s of [-1, 1]) needles(l, 256, y, -1.57 + s * (.85 + rnd() * .15), 40 + (512 - y < 90 ? 60 : 1) * .4 + y * .36);
  needles(l, 256, 120, -1.57, 110);
  put(1, b, l);
  const t = new T.DataTexture(out, S * 2, S);
  t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

// sběrač trojúhelníků: větve jako zužující se trubky, větvičky jako karty
class Build {
  constructor() { this.P = []; this.N = []; this.K = []; this.T = []; }
  v(p, n, k, u, w) { this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.K.push(k); this.T.push(u, w); }
  tube(pts, rad, sides) {
    const R = [], up = new T.Vector3(.31, .2, .93).normalize();
    pts.forEach((p, i) => { const d = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize(), a = d.clone().cross(up).normalize(), b = d.clone().cross(a); R.push([...Array(sides + 1)].map((_, s) => { const t = s / sides * 6.28318, n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)); return [p.clone().addScaledVector(n, rad[i]), n, s / sides]; })); });
    for (let i = 1; i < R.length; i++) for (let s = 0; s < sides; s++) for (const [r, q] of [[i - 1, s], [i, s + 1], [i, s], [i - 1, s], [i - 1, s + 1], [i, s + 1]]) this.v(R[r][q][0], R[r][q][1], 0, R[r][q][2], 0);
  }
  // karta začíná v bodě p a míří směrem d; c je střed koruny pro normály
  card(p, d, l, w, roll, cell, k, c, droop = 0) {
    const s = d.clone().cross(new T.Vector3(.2, .9, .37)).normalize().applyAxisAngle(d, roll), e = p.clone().addScaledVector(d, l); e.y -= droop;
    const m = p.clone().lerp(e, .5); m.y += droop * .35; const C = [[p, 0], [m, .5], [e, 1]], q = (i, z) => { const [o, t] = C[i], x = o.clone().addScaledVector(s, z * w / 2), n = x.clone().sub(c); n.y = n.y * .7 + .12; this.v(x, n.normalize(), k, (cell + .5 + z * .49) / 2, .004 + t * .99); };
    for (let i = 0; i < 2; i++) { q(i, -1); q(i, 1); q(i + 1, 1); q(i, -1); q(i + 1, 1); q(i + 1, -1); }
  }
  done() { const g = new T.BufferGeometry(); for (const [n, a, s] of [['position', this.P, 3], ['normal', this.N, 3], ['kd', this.K, 1], ['tuv', this.T, 2]]) g.setAttribute(n, new T.Float32BufferAttribute(a, s)); return g; }
}

function leafTree(sd, light) {
  seed = sd; const B = new Build(), c = new T.Vector3(0, .6, 0), V = (x, y, z) => new T.Vector3(x, y, z), R = a => (rnd() - .5) * 2 * a;
  const limb = (p, d, len, r, lv) => {
    const n = lv < 2 ? 4 : lv < 3 ? 3 : 2, pts = [p.clone()], rad = [r]; let q = p.clone(), e = d.clone();
    for (let i = 1; i <= n; i++) { e.add(V(R(.16), R(.1) + (lv ? .1 : 0), R(.16))).normalize(); q = q.clone().addScaledVector(e, len / n); pts.push(q); rad.push(r * (1 - .42 * i / n)); }
    B.tube(pts, rad, [7, 6, 4, 3, 3][lv]);
    if (lv >= 2) for (let i = lv > 2 ? 1 : 2; i <= n; i++) for (let k = 0; k < (light ? 1 : 3); k++) { const a = e.clone().add(V(R(.9), R(.55) + .15, R(.9))).normalize(), l = (.085 + rnd() * .05) * (light ? 1.4 : 1); B.card(pts[i], a, l, l * .95, rnd() * 6.3, 0, 1, c); }
    if (lv == 3) return;
    const kids = lv ? 3 : 0; for (let k = 0; k < kids; k++) { const at = k ? pts[n - (k == 2 && n > 2 ? 1 : 0)] : pts[n], s = k == 0 ? .28 : .75, a = e.clone().add(V(R(1) * s * 1.2, R(.45) * s + .06, R(1) * s * 1.2)).normalize(); const o = at.clone().addScaledVector(a, len * .7).sub(c); if (o.length() > .47) a.addScaledVector(o.normalize(), -.55).normalize(); limb(at, a, len * (.66 + rnd() * .16), rad[n] * (k ? .72 : .92), lv + 1); }
  };
  const top = .24 + rnd() * .06, pts = [V(0, -.02, 0), V(0, .025, 0), V(R(.006), top * .5, R(.006)), V(R(.012), top, R(.012)), V(R(.03), .5, R(.03)), V(R(.045), .72, R(.045))];
  B.tube(pts, [.034, .021, .0175, .0155, .011, .006], 9);
  for (let i = 0; i < 9; i++) { const t = i / 8, a = i * 2.4 + rnd() * .5, y = top * .92 + t * .42, k = (y - top) / (.5 - top), p = y < .5 ? pts[3].clone().lerp(pts[4], Math.max(0, k)) : pts[4].clone().lerp(pts[5], (y - .5) / .22), up = .45 + t * .9; limb(p, V(Math.cos(a), up, Math.sin(a)).normalize(), .235 * (1 - t * .32), .0125 * (1 - t * .5), 1); }
  return B.done();
}
function spruce(sd) {
  seed = sd; const B = new Build(), c = new T.Vector3(0, .35, 0); B.tube([0, .03, .5, .97].map(y => new T.Vector3(0, y - .01, 0)), [.026, .019, .011, .002], 7);
  for (let i = 0; i < 24; i++) { const y = .1 + .86 * (i / 23) ** .92, r = .33 * (1 - y) ** .82 + .025, n = y > .85 ? 5 : 7; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + i * 1.1 + rnd() * .4, l = r * (.85 + rnd() * .3), d = new T.Vector3(Math.cos(a), .12 + y * .5, Math.sin(a)).normalize(), p = new T.Vector3(0, y, 0); B.card(p, d, l, l * .78 + .02, (rnd() - .5) * .5, 1, 2, c, l * .32); } }
  B.card(new T.Vector3(0, .9, 0), new T.Vector3(0, 1, 0), .11, .05, 0, 1, 2, c); B.card(new T.Vector3(0, .9, 0), new T.Vector3(0, 1, 0), .11, .05, 1.57, 1, 2, c);
  return B.done();
}

// Stromy nejblíž kameře se vymění za podrobné; v původní skupině se zatím schovají.
export class NearTrees {
  constructor(world, cells, mats, mobile) {
    this.cells = cells; this.max = mobile ? 14 : 44; this.R = mobile ? 34 : 62; this.kinds = [leafTree(41, mobile), leafTree(977, mobile), leafTree(5501, mobile), spruce(77)];
    this.m = this.kinds.map(g => { const m = new T.InstancedMesh(g, mats[0], this.max); m.customDepthMaterial = mats[1]; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; world.add(m); return m; }); this.hid = [];
  }
  update(x, z, h) {
    const far = h > 70; if (far && !this.hid.length || Math.hypot(x - (this.x ?? 1e9), z - (this.z ?? 1e9)) < 5 && far == this.far) return false;
    this.x = x; this.z = z; this.far = far; const touch = new Set(); for (const [m, i, a] of this.hid) { m.instanceMatrix.array.set(a, i * 16); touch.add(m); } this.hid = [];
    const l = []; if (!far) for (const c of this.cells) { const [x0, z0, x1, z1] = c.box; if (x < x0 - this.R || x > x1 + this.R || z < z0 - this.R || z > z1 + this.R) continue; const a = c.hi.instanceMatrix.array; for (let i = 0; i < c.hi.count; i++) { const d = Math.hypot(a[i * 16 + 12] - x, a[i * 16 + 14] - z); if (d < this.R) l.push([d, c, i]); } }
    l.sort((a, b) => a[0] - b[0]); const n = [0, 0, 0, 0], M = new T.Matrix4(), O = new Float32Array(16);
    for (const [, c, i] of l.slice(0, this.max)) { const a = c.hi.instanceMatrix.array, s = a.slice(i * 16, i * 16 + 16), k = c.con ? 3 : Math.abs(Math.round(s[12] * 7 + s[14] * 3)) % 3; this.m[k].setMatrixAt(n[k]++, M.fromArray(s)); this.hid.push([c.hi, i, s]); O[12] = s[12]; O[13] = -999; O[14] = s[14]; O[15] = 1; a.set(O, i * 16); touch.add(c.hi); }
    for (const m of touch) m.instanceMatrix.needsUpdate = true; this.m.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; }); return true;
  }
}

const SWAY = `{float ph=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.17,y=position.y;float g=gust*(.6+.4*sin(time*.37+ph));transformed.xz+=g*.011*y*y*vec2(sin(time*1.15+ph)+.4*sin(time*2.7+ph*2.),cos(time*.93+ph)+.4*sin(time*2.3+ph));
 if(kd>.5)transformed+=g*.0035*vec3(sin(time*5.3+position.x*61.+ph),sin(time*6.1+position.z*57.),cos(time*4.7+position.y*63.));}`;

export function treeMaterials(patch, std, U, near) {
  const tex = {value: near ? twigs() : atlas()};
  const m = patch(std({side: T.DoubleSide, alphaToCoverage: true}), {
    k: near ? 'tn' : 'tr', u2: {tTree: tex}, b: near ? 1 : 0,
    vd: 'uniform float time,gust;attribute float kd;attribute vec2 tuv;varying float vK;varying vec2 vT;varying vec3 vL;flat varying float vS;',
    v: 'vK=kd;vT=tuv;vL=position;vS=fract(instanceMatrix[3][0]*.137+instanceMatrix[3][2]*.0713);' + SWAY,
    fd: `varying float vK;varying vec2 vT;varying vec3 vL;flat varying float vS;uniform sampler2D tTree;${ALPHA}`,
    c: `vec3 c=vec3(.17,.135,.105);float a=1.;
     ${near ? `if(vK<.5){float an=vT.x*22.,f=ns(vec2(an,vW.y*1.6))*.6+ns(vec2(an*2.3+5.,vW.y*4.5))*.4,nr=1.-smoothstep(9.,26.,distance(vW,cameraPosition));
       // kůra: brázdy, u některých bříza s černými skvrnami, u paty mech
       if(vS>.93){float s=smoothstep(.62,.72,ns(vec2(vT.x*7.,vW.y*5.)));c=mix(vec3(.62,.6,.55),vec3(.07),s);xB=.004*s*nr;}else{c=mix(vec3(.06,.048,.038),mix(vec3(.2,.165,.13),vec3(.17,.165,.15),vS),smoothstep(.25,.7,f));xB=f*.03*nr;}
       c=mix(c,vec3(.07,.1,.03),smoothstep(.1,.0,vL.y)*smoothstep(.4,.7,ns(vW.xz*6.))*.7);c*=mix(1.,.6,smoothstep(.35,.7,vL.y));}` : ''}
     // hloubka koruny: uvnitř tma, na povrchu světlejší a tmavší chomáče
     float ao=1.,rg=0.;if(vK>.5){vec2 lq=vL.xz+vL.y*vec2(.71,-.63)+vS*3.;float n1=ns(lq*7.+vS*40.),n2=ns(lq*27.),n3=ns(vL.xz*88.+vL.y*vec2(-61.,77.));rg=n2*.6+n3*.4;
      ao=mix(.6,1.,smoothstep(.1,.38,length((vL-vec3(0.,.6,0.))*vec3(1.,.85,1.))))*(.6+.8*n1)*(.5+1.*n2)*(.55+.9*n3);}
     if(vK>.5){a=treeA(vT,vK,leaf)*smoothstep(${near ? '.8,2.2' : '3.,8.'},distance(vW,cameraPosition));a=clamp(a*1.25-smoothstep(.42,.72,rg)*.95,0.,1.);if(a<.2)discard;float b=texture2D(tTree,vT).b*1.7;
      if(vK<1.5)c=mix(vec3(.128,.113,.098)*(.85+.4*vS),leafCol*mix(vec3(.8,.9,.8),vec3(1.35,1.12,1.1),vS)*b*mix(.62,1.12,smoothstep(.3,.95,vL.y))*ao,leaf);
      else c=mix(vec3(.04,.075,.04),vec3(.06,.1,.045),vS)*b*mix(.7,1.2,vL.y);}
     c=mix(c,vec3(.85),snow*(vK>1.5?.5:.3)*smoothstep(.35,.7,ns(vL.xz*30.+vL.y*22.)));
     diffuseColor.rgb=c;diffuseColor.a=a;xR=.95;xE=c*lampL(vL.y*9.)*1.3;
     // slunce prosvítající listím
     if(vK>.5&&vK<1.5&&leaf>0.)xE+=leafCol*vec3(1.7,1.75,.7)*sunC*pow(max(dot(normalize(vW-cameraPosition),sunD),0.),4.)*texture2D(tTree,vT).b*smoothstep(.25,.9,vL.y)*ao*.3*leaf;`,
    n: 'normal=normalize(vNormal);'
  });
  const dep = new T.MeshDepthMaterial({side: T.DoubleSide});
  dep.onBeforeCompile = s => {
    Object.assign(s.uniforms, {tTree: tex, leaf: U.leaf, time: U.time, gust: U.gust});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time,gust;attribute float kd;attribute vec2 tuv;varying float vK;varying vec2 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=kd;vT=tuv;' + SWAY);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vK;varying vec2 vT;uniform float leaf;uniform sampler2D tTree;${ALPHA}`).replace('#include <map_fragment>', 'if(vK>.5&&treeA(vT,vK,leaf)<.4)discard;');
  };
  dep.customProgramCacheKey = () => near ? 'tdn' : 'td';
  return [m, dep];
}
