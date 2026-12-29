// Stromy: koruny z karet s nakreslenými větvemi a listím. Vše se kreslí za běhu do jednoho atlasu,
// R = holé větve, G = listí nebo jehličí, B = jas listu.
// Druh, šířka koruny a co na snímku není: data/trees2.bin (tools/build_trees.py). Druhy: 0 dub a javor, 1 lípa, 2 kaštan,
// 3 bříza, 4 topol, 5 vrba, 6 smrk, 7 borovice. Druh veze poloha x (setiny metru), aby nepotřeboval další pole.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {nor4, freeGeo, freeTex} from './mem.js';
import {streetHalf} from './lanes.js';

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
  const out = new Uint8Array(S * S * 24);
  const put = (cx, cy, bare, leaf) => {
    const b = bare.getImageData(0, 0, S, S).data, l = leaf.getImageData(0, 0, S, S).data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4, o = ((cy * S + S - 1 - y) * S * 3 + cx * S + x) * 4;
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
  // štíhlý listnáč: kmen až nahoru, tenké větve strmě vzhůru (bříza, topol)
  b = sheet(); l = sheet(); tips = [];
  for (let i = 0; i < 26; i++) { const y = 440 - i * 15.5, s = i & 1 ? 1 : -1, k = Math.sin(Math.min(1, (i + 5) / 20) * 1.57) * (1 - Math.max(0, i - 12) / 17); b.lineWidth = 9 - i * .28; grow(b, 256 + Math.sin(i * .7) * 3, y, -1.57 + s * (.5 + rnd() * .3), 66 * k + 8, 3.6, 4, tips); }
  b.beginPath(); b.moveTo(248, S); b.lineTo(253, 120); b.lineTo(256, 24); b.lineTo(259, 120); b.lineTo(264, S); b.fillStyle = '#fff'; b.fill();
  leaves(l, tips.filter(t => t[2] < 3), 15, 230, 260);
  put(2, 0, b, l);
  // borovice: holý kmen a ploché chomáče jehličí nahoře
  b = sheet(); l = sheet(); l.strokeStyle = l.fillStyle = 'rgb(105,0,0)'; l.beginPath(); l.moveTo(247, S); l.lineTo(254, 60); l.lineTo(259, 60); l.lineTo(265, S); l.fill();
  for (let i = 0; i < 30; i++) {
    const t = i / 29, y = 300 - t * 262, w = (60 + 150 * Math.sin(Math.min(1, t * 1.5 + .25) * 2.6)) * (.45 + rnd() * .65) * (i & 1 ? 1 : -1), x = 256 + w * (t > .93 ? .3 : 1);
    l.strokeStyle = 'rgb(95,0,0)'; l.lineWidth = 4; l.beginPath(); l.moveTo(256, y + 40); l.quadraticCurveTo((256 + x) / 2, y + 26, x, y); l.stroke();
    for (let k = 0; k < 9; k++) needles(l, x + (rnd() - .5) * 90, y + (rnd() - .5) * 28, -1.57 + (rnd() - .5) * 1.8, 34 + rnd() * 22);
  }
  put(2, 1, b, l);
  const t = new T.DataTexture(out, S * 3, S * 2);
  t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4;
  t.needsUpdate = true;
  return freeTex(t);
}

// Obdélník s výřezem atlasu; normály míří od středu koruny, aby se světlo lilo přes celý strom.
function card(w, h, cell, m, kd) {
  const g = new T.PlaneGeometry(w, h).toNonIndexed().applyMatrix4(m), n = g.attributes.position.count;
  const p = g.attributes.position, uv = g.attributes.uv, nr = g.attributes.normal, v = new T.Vector3();
  const tu = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    tu[i * 2] = (cell[0] + .004 + uv.getX(i) * .992) / 3; tu[i * 2 + 1] = (cell[1] + .004 + uv.getY(i) * .992) / 2;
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
    const a = i * 2.4, y = .36 + .0255 * i, r = .36 * Math.sqrt(Math.max(.05, 1 - ((y - .62) / .34) ** 2)), s = .3 + rnd() * .12;
    return card(s, s, [1, 0], mat(Math.cos(a) * r, y, Math.sin(a) * r, -.35 - rnd() * 1.1, a, rnd() * 6), 1);
  });
  const limbs = [...Array(6)].map((_, i) => wood(new T.CylinderGeometry(.005, .016, .3, 4, 1, true).translate(0, .15, 0).rotateZ(.4 + .1 * (i % 3)).rotateY(i * 2.4).translate(0, .27, 0)));
  return {
    dec: [
      mergeGeometries([wood(new T.CylinderGeometry(.014, .026, .4, 6, 1, true).translate(0, .2, 0)), ...limbs, ...side(3, 1.14, [0, 0], 1), ...puffs]),
      mergeGeometries([...side(2, 1.14, [0, 0], 1), flat(.52, .98, [1, 0], 1), flat(.74, .74, [1, 0], 1, 1)])],
    con: [
      mergeGeometries([wood(new T.CylinderGeometry(.008, .02, .9, 5, 1, true).translate(0, .45, 0)), ...side(4, 1.06, [0, 1], 2), ...[.2, .36, .52, .68].map((y, i) => flat(y, .86 - i * .17, [1, 1], 2, i))]),
      mergeGeometries([...side(2, 1.06, [0, 1], 2), flat(.24, .8, [1, 1], 2), flat(.5, .48, [1, 1], 2, 1)])]
  };
}

// kolik má strom listí a jakou barvu: každý druh i strom má vlastní dobu rašení, barvení a opadu (odhad podle měsíce)
const LEAF = `uniform float mo;flat varying float vP,vF,vS;
const float LS[6]=float[6](3.6,3.45,3.25,3.15,3.35,3.05),LT[6]=float[6](9.05,8.8,8.3,8.7,8.95,9.4),LE[6]=float[6](10.1,9.75,9.45,9.7,9.7,10.25);
void leafAt(){vP=floor(fract(instanceMatrix[3][0]*10.)*10.);vS=fract(instanceMatrix[3][0]*.137+instanceMatrix[3][2]*.0713);vF=1.;if(vP>5.5)return;int i=int(vP);
 vF=smoothstep(LS[i]+vS*.2,LS[i]+vS*.2+.8,mo)*(1.-smoothstep(LE[i]+vS*.3,LE[i]+vS*.3+.75,mo));
 // některé duby a habry drží suché listí přes zimu, ovocné stromky kvetou před listím
 if(i==0&&vS>.93)vF=max(vF,.34*step(mo,3.4)+.34*step(9.,mo));if(i==0&&length(instanceMatrix[1].xyz)<5.5&&vS>.55)vF=max(vF,.75*smoothstep(3.3,3.5,mo)*step(mo,3.95));}`;
const LCOL = `vec3 leafC(){int i=int(vP);if(i>5)return vec3(0.);
 vec3 S[6]=vec3[6](vec3(.105,.165,.045),vec3(.118,.182,.05),vec3(.088,.148,.04),vec3(.15,.205,.068),vec3(.12,.17,.062),vec3(.15,.19,.088));
 vec3 A[6]=vec3[6](mix(vec3(.5,.27,.05),vec3(.36,.13,.05),fract(vS*7.)),vec3(.5,.39,.06),vec3(.34,.19,.06),vec3(.56,.43,.06),vec3(.47,.39,.07),vec3(.3,.29,.08));
 vec3 c=mix(S[i],vec3(.2,.255,.06),(1.-smoothstep(4.1,5.3,mo))*.7);float t=smoothstep(LT[i]+vS*.45,LT[i]+vS*.45+.9,mo);
 c=mix(mix(c,A[i],smoothstep(0.,.65,t)*(.5+.5*t)),vec3(.2,.115,.055),.6*smoothstep(10.,10.8,mo)*t);if(mo<3.4||mo>11.)c=vec3(.15,.1,.062);
 if(i==0&&length(instanceMatrix[1].xyz)<5.5&&vS>.55)c=mix(c,vec3(.72,.62,.6),step(3.2,mo)*(1.-smoothstep(3.75,4.,mo)));return c;}`;
const ALPHA = `
float treeA(vec2 uv,float kd,float lf,out float ls){vec4 a=texture2D(tTree,uv);vec2 d=max(abs(dFdx(uv)),abs(dFdy(uv)))*vec2(textureSize(tTree,0));
 float lod=max(0.,log2(max(max(d.x,d.y),1.))),w=1.+lod*.22;ls=1.;if(kd>1.5)return clamp(a.g*w,0.,1.);
 // listí přibývá a ubývá po listech, z dálky celkovou hustotou
 float t=1.1-lf*1.2,g=a.g*mix(smoothstep(t-.1,t+.05,a.b),lf,min(1.,lod*.4))*w,r=a.r*w;ls=g/(g+r*(1.-min(g,1.))+.001);return clamp(max(g,r),0.,1.);}`;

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
  return freeTex(t);
}

// sběrač trojúhelníků: větve jako zužující se trubky, větvičky jako karty
class Build {
  constructor() { this.P = []; this.N = []; this.K = []; this.T = []; }
  v(p, n, k, u, w) { this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.K.push(k); this.T.push(u, w); }
  tube(pts, rad, sides, lv = 0) {
    const R = [], up = new T.Vector3(.31, .2, .93).normalize();
    pts.forEach((p, i) => { const d = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize(), a = d.clone().cross(up).normalize(), b = d.clone().cross(a); R.push([...Array(sides + 1)].map((_, s) => { const t = s / sides * 6.28318, n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)); return [p.clone().addScaledVector(n, rad[i]), n, s / sides]; })); });
    for (let i = 1; i < R.length; i++) for (let s = 0; s < sides; s++) for (const [r, q] of [[i - 1, s], [i, s + 1], [i, s], [i - 1, s], [i - 1, s + 1], [i, s + 1]]) this.v(R[r][q][0], R[r][q][1], 0, R[r][q][2], lv / 4);
  }
  // karta začíná v bodě p a míří směrem d; c je střed koruny pro normály
  card(p, d, l, w, roll, cell, k, c, droop = 0) {
    const s = d.clone().cross(new T.Vector3(.2, .9, .37)).normalize().applyAxisAngle(d, roll), e = p.clone().addScaledVector(d, l); e.y -= droop;
    const m = p.clone().lerp(e, .5); m.y += droop * .35; const C = [[p, 0], [m, .5], [e, 1]], q = (i, z) => { const [o, t] = C[i], x = o.clone().addScaledVector(s, z * w / 2), n = x.clone().sub(c); n.y = n.y * .7 + .12; this.v(x, n.normalize(), k, (cell + .5 + z * .49) / 2, .004 + t * .99); };
    for (let i = 0; i < 2; i++) { q(i, -1); q(i, 1); q(i + 1, 1); q(i, -1); q(i + 1, 1); q(i + 1, -1); }
  }
  // koruna široká 1 a vysoká 1, body po 20 bajtech
  done() {
    const n = this.K.length, P = this.P, hi = P.reduce((m, v, i) => i % 3 == 1 && v > m ? v : m, 0), rs = []; for (let i = 0; i < n; i += 3) rs.push(Math.hypot(P[i * 3], P[i * 3 + 2])); rs.sort((a, b) => a - b); const kx = .5 / rs[rs.length * .985 | 0], A = new Int16Array(n * 4), U = new Uint16Array(n * 2), K = new Uint8Array(n * 4), g = new T.BufferGeometry();
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) A[i * 4 + k] = Math.round(Math.max(-1, Math.min(1, P[i * 3 + k] * (k == 1 ? 1 / hi : kx))) * 32767); U[i * 2] = this.T[i * 2] * 65535; U[i * 2 + 1] = this.T[i * 2 + 1] * 65535; K[i * 4] = this.K[i]; }
    g.setAttribute('position', new T.BufferAttribute(A, 4, true)); g.setAttribute('normal', nor4(this.N)); g.setAttribute('kd', new T.BufferAttribute(K, 4)); g.setAttribute('tuv', new T.BufferAttribute(U, 2, true)); g.boundingSphere = new T.Sphere(new T.Vector3(0, .5, 0), 1); return freeGeo(g);
  }
}

// podoba druhů: n větví z kmene, y0 až y1 kde rostou, len délka, up stoupání dole a nahoře, bend zvedání konců, env obálka koruny
// (střed, poloměr, výška), droop převislé větvičky, tw délka větvičky, lead kam sahá kmen, r tloušťka kmene
const FORM = [
  {n: 9, y0: .24, y1: .62, len: .27, up: [.35, 1.35], bend: .08, env: [.6, .46, .4], droop: 0, tw: 1, lead: .72, r: 1},
  {n: 13, y0: .2, y1: .8, len: .215, up: [.3, 1.5], bend: .09, env: [.57, .34, .43], droop: .012, tw: .95, lead: .84, r: .95},
  {n: 10, y0: .2, y1: .68, len: .25, up: [.25, 1.2], bend: .16, env: [.58, .4, .41], droop: 0, tw: .92, lead: .74, r: 1.1, few: 1},
  {n: 17, y0: .24, y1: .92, len: .16, up: [.8, 1.5], bend: .02, env: [.6, .24, .42], droop: .05, tw: 1.15, lead: .96, r: .62, thin: .62},
  {n: 20, y0: .12, y1: .93, len: .17, up: [1.7, 2.2], bend: .2, env: [.54, .17, .47], droop: 0, tw: .95, lead: .96, r: .8, thin: .7},
  {n: 9, y0: .2, y1: .5, len: .28, up: [.6, 1.4], bend: .02, env: [.6, .5, .4], droop: .12, tw: 1.7, lead: .6, r: 1.15}];
function leafTree(sd, light, F) {
  seed = sd; const B = new Build(), c = new T.Vector3(0, F.env[0], 0), V = (x, y, z) => new T.Vector3(x, y, z), R = a => (rnd() - .5) * 2 * a;
  const limb = (p, d, len, r, lv) => {
    const n = lv < 2 ? 4 : lv < 3 ? 3 : 2, pts = [p.clone()], rad = [r]; let q = p.clone(), e = d.clone();
    for (let i = 1; i <= n; i++) { e.add(V(R(.17), R(.1) + (lv ? F.bend : 0), R(.17))).normalize(); q = q.clone().addScaledVector(e, len / n); pts.push(q); rad.push(r * (1 - .44 * i / n)); }
    B.tube(pts, rad, [7, 6, 4, 3, 3][lv], lv);
    if (lv >= 2) for (let i = lv > 2 ? 1 : 2; i <= n; i++) for (let k = 0; k < (light ? 1 : F.few && lv < 3 ? 2 : 3); k++) { const a = e.clone().add(V(R(.85), R(.5) + (F.droop > .03 ? -.35 - F.droop * 6 : .15), R(.85))).normalize(), l = (.08 + rnd() * .05) * F.tw * (light ? 1.4 : 1); B.card(pts[i], a, l, l * (F.droop > .1 ? .5 : .92), rnd() * 6.3, 0, 1, c, F.droop * (.6 + rnd() * .8)); }
    if (lv == 3) return;
    for (let k = 0; k < (lv ? 3 : 0); k++) {
      const at = k ? pts[n - (k == 2 && n > 2 ? 1 : 0)] : pts[n], s = k ? .75 : .28, a = e.clone().add(V(R(1) * s * 1.2, R(.45) * s + .06, R(1) * s * 1.2)).normalize(), o = at.clone().addScaledVector(a, len * .7).sub(c), z = Math.hypot(o.x / F.env[1], o.y / F.env[2], o.z / F.env[1]);
      if (z > 1) a.addScaledVector(o.normalize(), -.6 * Math.min(1.5, z)).normalize(); limb(at, a, len * (.64 + rnd() * .18), rad[n] * (k ? .72 : .92), lv + 1);
    }
  };
  // kmen s kořenovými náběhy a mírným ohnutím
  const ys = [-.02, .025, .1, .24, .4, .55, .7, .85, 1].map(y => y > .1 ? .1 + (y - .1) / .9 * (F.lead - .1) : y), wob = [R(3), R(3), F.lead > .9 ? .006 : .02], mid = y => V(Math.sin(y * 7 + wob[0]) * wob[2] * y * 2, y, Math.cos(y * 6 + wob[1]) * wob[2] * y * 2), tr = y => F.r * .019 * Math.pow(1 - y / F.lead * .93, .7) + .0012;
  B.tube(ys.map(mid), ys.map((y, i) => i ? i < 2 ? tr(y) * 1.12 : tr(y) : F.r * .034), 9, 0);
  for (let i = 0; i < F.n; i++) { const t = i / (F.n - 1), a = i * 2.4 + rnd() * .6, y = F.y0 + t * (F.y1 - F.y0) + R(.012), u = F.up[0] + (F.up[1] - F.up[0]) * t; limb(mid(y), V(Math.cos(a), u + R(.12), Math.sin(a)).normalize(), F.len * (.85 + rnd() * .3) * (1 - t * .42), Math.min(tr(y) * .72, .0125 * (F.thin || 1) * (1 - t * .4)), 1); }
  return B.done();
}
// borovice: vysoký holý kmen, krátké křivé větve a jehličí jen na jejich koncích
function pine(sd) {
  seed = sd; const B = new Build(), c = new T.Vector3(0, .72, 0), V = (x, y, z) => new T.Vector3(x, y, z), R = a => (rnd() - .5) * 2 * a; B.tube([-.02, .03, .3, .6, .95].map((y, i) => V(R(.008) * i, y, R(.008) * i)), [.026, .018, .015, .011, .003], 7, 0);
  for (let i = 0; i < 20; i++) {
    const t = i / 19, y = .42 + t * .5, a = i * 2.4 + R(.3), L = .24 * Math.sin(Math.min(1, t * 1.1 + .35) * 2.75) + .05, d = V(Math.cos(a), .15 + t * .7, Math.sin(a)).normalize(), p0 = V(0, y, 0), p1 = p0.clone().addScaledVector(d, L * .55), p2 = p1.clone().addScaledVector(d.clone().add(V(R(.3), .25, R(.3))).normalize(), L * .45); B.tube([p0, p1, p2], [.006, .004, .002], 4, 2);
    for (let k = 0; k < 13; k++) { const e = d.clone().multiplyScalar(.6).add(V(R(1), .15 + rnd() * .8, R(1))).normalize(), l = .06 + rnd() * .035; B.card(k % 3 ? p2 : p1.clone().lerp(p2, rnd()), e, l, l * 1.05, rnd() * 6.3, 1, 2, c); }
  }
  return B.done();
}
function spruce(sd) {
  seed = sd; const B = new Build(), c = new T.Vector3(0, .35, 0); B.tube([0, .03, .5, .97].map(y => new T.Vector3(0, y - .01, 0)), [.026, .019, .011, .002], 7);
  for (let i = 0; i < 34; i++) { const y = .07 + .89 * (i / 33) ** .92, r = .33 * (1 - y) ** .82 + .025, n = y > .85 ? 5 : 7; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + i * 1.1 + rnd() * .4, l = r * (.85 + rnd() * .3), d = new T.Vector3(Math.cos(a), .12 + y * .5, Math.sin(a)).normalize(), p = new T.Vector3(0, y, 0); B.card(p, d, l, l * .78 + .02, (rnd() - .5) * .5, 1, 2, c, l * .32); } }
  B.card(new T.Vector3(0, .9, 0), new T.Vector3(0, 1, 0), .11, .05, 0, 1, 2, c); B.card(new T.Vector3(0, .9, 0), new T.Vector3(0, 1, 0), .11, .05, 1.57, 1, 2, c);
  return B.done();
}

// Stromy nejblíž kameře se vymění za podrobné; v původní skupině se zatím schovají.
export class NearTrees {
  constructor(world, cells, mats, mobile) {
    this.cells = cells; this.max = mobile ? 14 : 48; this.R = mobile ? 34 : 62; this.kinds = [...FORM.map((F, i) => leafTree([41, 977, 5501, 311, 1723, 87][i], mobile, F)), spruce(77), pine(19)];
    this.m = this.kinds.map(g => { const m = new T.InstancedMesh(g, mats[0], this.max); m.customDepthMaterial = mats[1]; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; world.add(m); return m; }); this.hid = [];
  }
  update(x, z, h) {
    const far = h > 70; if (far && !this.hid.length || Math.hypot(x - (this.x ?? 1e9), z - (this.z ?? 1e9)) < 5 && far == this.far) return false;
    this.x = x; this.z = z; this.far = far; const touch = new Set(); for (const [m, i, a] of this.hid) { m.instanceMatrix.array.set(a, i * 16); touch.add(m); } this.hid = [];
    const l = []; if (!far) for (const c of this.cells) { const [x0, z0, x1, z1] = c.box; if (x < x0 - this.R || x > x1 + this.R || z < z0 - this.R || z > z1 + this.R) continue; const a = c.hi.instanceMatrix.array; for (let i = 0; i < c.hi.count; i++) { const d = Math.hypot(a[i * 16 + 12] - x, a[i * 16 + 14] - z); if (d < this.R) l.push([d, c, i]); } }
    l.sort((a, b) => a[0] - b[0]); const n = this.m.map(() => 0), M = new T.Matrix4(), O = new Float32Array(16);
    for (const [, c, i] of l.slice(0, this.max)) { const a = c.hi.instanceMatrix.array, s = a.slice(i * 16, i * 16 + 16), k = kindAt(s[12]); this.m[k].setMatrixAt(n[k]++, M.fromArray(s)); this.hid.push([c.hi, i, s]); O[12] = s[12]; O[13] = -999; O[14] = s[14]; O[15] = 1; a.set(O, i * 16); touch.add(c.hi); }
    for (const m of touch) m.instanceMatrix.needsUpdate = true; this.m.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; }); return true;
  }
  // listnaté koruny ve čtverci kolem místa (pro spadané listí)
  crowns(x, y, R, f) {
    const see = (a, i) => { const w = Math.hypot(a[i], a[i + 2]) / 2; if (w && kindAt(a[i + 12]) < 6 && Math.abs(a[i + 12] - x) < R + w && Math.abs(-a[i + 14] - y) < R + w) f(a[i + 12], -a[i + 14], w); };
    for (const c of this.cells) { const [x0, z0, x1, z1] = c.box; if (c.con || x < x0 - R - 9 || x > x1 + R + 9 || -y < z0 - R - 9 || -y > z1 + R + 9) continue; const a = c.hi.instanceMatrix.array; for (let i = 0; i < c.hi.count; i++) see(a, i * 16); }
    for (const h of this.hid) see(h[2], 0);
  }
}
const kindAt = x => { const q = x * 10; return Math.min(7, Math.floor((q - Math.floor(q)) * 10)); };

// Rozmístění po čtvercích 420 m; Na telefonu jen blízké z přidaných stromů.
export function plantTrees({world, cells, patch, std, U, zat, decks, t, extra, X0, X1, Y0, mobile, net}) {
  const {dec, con} = treeGeometries(), [mat, dep] = treeMaterials(patch, std, U), TS = 420, W = Math.ceil((X1 - X0) / TS), m = new Map(), tc = [], [n, k] = new Uint32Array(extra, 0, 2), at = 8 + k * 8, P = new Int32Array(extra, 8, k * 2), D = new Uint8Array(extra, at);
  // výškopis zná vrchol koruny, ne kmen: strom, který by stál ve vozovce, se posune za obrubník; když tam je další ulice, vynechá se
  const G = new Map(), gk = (x, y) => Math.floor(x / 24) * 4096 + Math.floor(y / 24); for (const e of net.roads) { if (e[1] == 9) continue; const p = e[0], h = streetHalf(e); for (let i = 2; i < p.length; i += 2) { const s = [p[i - 2], p[i - 1], p[i], p[i + 1], h]; for (let a = Math.floor((Math.min(s[0], s[2]) - h) / 24); a <= (Math.max(s[0], s[2]) + h) / 24; a++) for (let b = Math.floor((Math.min(s[1], s[3]) - h) / 24); b <= (Math.max(s[1], s[3]) + h) / 24; b++) { const k = a * 4096 + b; (G.get(k) || G.set(k, []).get(k)).push(s); } } }
  const inRoad = (x, y) => { let m = 0, o = null; for (const [a, b, c, d, h] of G.get(gk(x, y)) || []) { const u = c - a, v = d - b, L = Math.hypot(u, v) || 1, t = Math.min(1, Math.max(0, ((x - a) * u + (y - b) * v) / (L * L))), X = x - a - u * t, Y = y - b - v * t, D = Math.hypot(X, Y), e = h + .15 - D; if (e > m) { m = e; const w = (h + .8) / (D || 1); o = D > .05 ? [x - X + X * w, y - Y + Y * w] : [x - v / L * (h + .8), y + u / L * (h + .8)]; } } return o; };
  const put = (px, py, s, sp, h, r) => { let x = px / 10, y = py / 10; if (sp > 7 || decks.on(x, y, 1)) return; { const o = inRoad(x, y); if (o) { if (inRoad(...o)) return; [x, y] = o.map(v => Math.round(v * 10) / 10); } } const q = ((x - X0) / TS | 0) + W * ((y - Y0) / TS | 0); (m.get(q) || m.set(q, [[], []]).get(q))[sp > 5 ? 1 : 0].push([x + (sp + .5) / 100, y, s, h, r]); };
  for (let i = 0; i < n; i++) put(t.p[i * 2], t.p[i * 2 + 1], t.s[i], D[i], t.h[i] / 6, D[n + i] / 10);
  for (let i = 0; i < k; i++) if (!mobile || Math.hypot(P[i * 2], P[i * 2 + 1]) < 15000) put(P[i * 2], P[i * 2 + 1], (P[i * 2] * 7 + P[i * 2 + 1] * 13) & 255, D[n * 2 + k + i], D[n * 2 + i] / 6, D[n * 2 + k * 2 + i] / 10);
  // Senovážné náměstí: koruny, které jsou na snímku i ve výškopisu, ale v datech chybí [x, y, výška, druh, poloměr], druh je odhad
  for (const [x, y, h, sp, r] of [[249.5, -173.8, 7.2, 0, 4], [251, -185, 5.9, 0, 3], [268, -192, 5.1, 0, 2.4], [219, -241, 14, 6, 3.2], [224, -248, 10.8, 6, 3], [229, -259, 10.2, 0, 4], [311.5, -191, 7.5, 0, 4.4], [332.5, -207, 5.2, 0, 3.5], [313.5, -240.5, 9.3, 7, 1.5]]) put(x * 10, y * 10, (x * 7 + y * 13) & 255, sp, h, r);
  const M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), side = verge(t.net);
  for (const sets of m.values()) sets.forEach((s, c) => {
    if (!s.length) return; const g = c ? con : dec, hi = new T.InstancedMesh(g[0], mat, s.length), lo = new T.InstancedMesh(g[1], mat, 0); let cx = 0, cy = 0, b = [1e9, 1e9, -1e9, -1e9];
    s.forEach(([x, y, r, h, w], i) => { cx += x; cy += y; b = [Math.min(b[0], x), Math.min(b[1], -y), Math.max(b[2], x), Math.max(b[3], -y)]; h = Math.max(h, 3); w = Math.max(w * 2, h * .22); if (c) w = Math.min(w, Math.max(h * .14, side(x, y) * 2 + .6)); const e = 1 + (r % 8 - 3.5) * .03; hi.setMatrixAt(i, M.compose(new T.Vector3(x, zat(x, y) - .1, -y), q.setFromAxisAngle(up, r * 2.7), new T.Vector3(w * e, h, w / e))); });
    // obě podrobnosti mají stejné místo v paměti
    lo.instanceMatrix = hi.instanceMatrix; lo.count = s.length; hi.castShadow = true; hi.customDepthMaterial = dep; hi.receiveShadow = lo.receiveShadow = true; hi.computeBoundingSphere(); lo.boundingSphere = hi.boundingSphere; hi.visible = false; world.add(hi, lo);
    const o = {hi, lo, x: cx / s.length, z: -cy / s.length, d: 620, con: c, box: b}; cells.push(o); tc.push(o);
  });
  return new NearTrees(world, tc, treeMaterials(patch, std, U, true), mobile);
}

// volné místo mezi kmenem a krajem vozovky (do 6 m): jehličnan má větve až u země, do jízdního pruhu nesmějí
import {streetHalf as roadHalf} from './lanes.js';
function verge(net) {
  const G = new Map(), S = 24, k = (x, y) => Math.floor(x / S) * 4096 + Math.floor(y / S); for (const e of net?.roads || []) { if (e[1] == 9) continue; const p = e[0], h = roadHalf(e), R = h + 6; for (let i = 2; i < p.length; i += 2) { const [a, b, c, d] = p.slice(i - 2, i + 2), s = [a, b, c, d, h]; for (let u = Math.floor((Math.min(a, c) - R) / S); u <= (Math.max(a, c) + R) / S; u++) for (let v = Math.floor((Math.min(b, d) - R) / S); v <= (Math.max(b, d) + R) / S; v++) { const q = u * 4096 + v; (G.get(q) || G.set(q, []).get(q)).push(s); } } }
  return (x, y) => { let m = 6; for (const [a, b, c, d, h] of G.get(k(x, y)) || []) { const u = c - a, v = d - b, t = Math.min(1, Math.max(0, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); m = Math.min(m, Math.hypot(x - a - u * t, y - b - v * t) - h); } return m; };
}

// z dálky: bříza a topol mají v atlasu štíhlou kresbu, borovice vlastní a jehličí jen nahoře
const SLIM = `if(tuv.x<.3334&&kd>.5&&(vP==3.||vP==4.||vP==7.))vT.x+=.66667;if(vP==7.&&kd>1.5&&tuv.x>.3334)transformed.y=.58+transformed.y*.45;`;
const SWAY = `{float ph=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.17,y=position.y;float g=gust*(.6+.4*sin(time*.37+ph));transformed.xz+=g*.011*y*y*vec2(sin(time*1.15+ph)+.4*sin(time*2.7+ph*2.),cos(time*.93+ph)+.4*sin(time*2.3+ph));
 if(kd>.5)transformed+=g*.0035*vec3(sin(time*5.3+position.x*61.+ph),sin(time*6.1+position.z*57.),cos(time*4.7+position.y*63.));}`;

export function treeMaterials(patch, std, U, near) {
  const tex = {value: near ? twigs() : atlas()};
  const m = patch(std({side: T.DoubleSide, alphaToCoverage: true}), {
    k: near ? 'tn' : 'tr', u2: {tTree: tex, mo: U.mo}, b: near ? 1 : 0,
    vd: 'uniform float time,gust;attribute float kd;attribute vec2 tuv;varying float vK;varying vec2 vT;varying vec3 vL;flat varying vec3 vC;' + LEAF + LCOL,
    v: 'vK=kd;vT=tuv;vL=position;leafAt();vC=leafC();' + (near ? '' : SLIM) + SWAY,
    fd: `varying float vK;varying vec2 vT;varying vec3 vL;flat varying float vP,vF,vS;flat varying vec3 vC;uniform sampler2D tTree;${ALPHA}`,
    c: `float a=1.,ls=0.,fy=smoothstep(.3,.95,vL.y);
     // kůra a větvičky podle druhu: vrba žlutavá, bříza dohněda, topol šedý, borovice nahoře rezavá
     vec3 tw=vP==5.?vec3(.175,.148,.078):vP==3.?vec3(.112,.092,.08):vP==4.?vec3(.142,.13,.106):vP==1.?vec3(.122,.102,.082):vec3(.132,.115,.09);vec3 c=vP==3.?vec3(.5,.48,.44):vP==7.?mix(vec3(.13,.095,.07),vec3(.235,.145,.085),smoothstep(.3,.6,vL.y)):vec3(.135,.11,.086);
     ${near ? `if(vK<.5){float an=vT.x*22.,f=ns(vec2(an+ns(vec2(an*.5,vW.y*2.))*2.,vW.y*1.7))*.25+ns(vec2(an*2.1+5.,vW.y*3.2))*.45+ns(vec2(an*4.7,vW.y*11.))*.3,nr=1.-smoothstep(9.,26.,distance(vW,cameraPosition));
       // kůra: brázdy, bříza bílá s černými pruhy, u paty mech, tenké větve mají barvu větviček
       if(vP==3.&&vT.y<.4){float s=max(smoothstep(.64,.74,ns(vec2(vT.x*5.,vW.y*7.))),smoothstep(.16,.02,vL.y)*smoothstep(.3,.6,f));c=mix(vec3(.58,.56,.52)*(.8+.3*f),vec3(.06),s);xB=.004*s*nr;}
       else{c=mix(c*.58,c*1.22,smoothstep(.3,.66,f))*(.85+.3*ns(vW.xz*3.+vW.y*.7));xB=f*.03*nr*(1.-vT.y);if(vP!=7.)c=mix(c,tw*(.7+.5*f),smoothstep(.3,.8,vT.y));}
       c=mix(c,vec3(.07,.1,.03),smoothstep(.1,.0,vL.y)*smoothstep(.4,.7,ns(vW.xz*6.))*.7);c*=mix(1.,.75,smoothstep(.35,.7,vL.y)*vF);}` : ''}
     // hloubka koruny: uvnitř tma, na povrchu světlejší a tmavší chomáče; šum běží po ploše karty, podle polohy by na svislých kartách dělal šmouhy
     float ao=1.,rg=0.;if(vK>.5){vec2 lq=vL.xz+vL.y*vec2(.71,-.63)+vS*3.;float n1=ns(lq*7.+vS*40.),n2=ns(vT*vec2(${near ? '11.,6.' : '42.,28.'})+lq*${near ? '9.' : '2.'}),n3=ns(vT*vec2(${near ? '34.,18.' : '138.,92.'})+vS*50.);rg=n2*.6+n3*.4;
      ao=mix(.6,1.,smoothstep(.1,.38,length((vL-vec3(0.,.6,0.))*vec3(.8,.85,.8))))*(.6+.8*n1)*(.5+1.*n2)*(.55+.9*n3);
      a=treeA(vT,vK,vF,ls)*smoothstep(${near ? '.8,2.2' : '3.,8.'},distance(vW,cameraPosition));a=clamp(a*(1.+.25*ls)-smoothstep(.42,.72,rg)*.95*ls*ls,0.,1.);${near ? '' : 'a=mix(clamp(a*1.45-.14,0.,1.),a,ls);'}if(a<.2)discard;float b=texture2D(tTree,vT).b*1.7;
      if(vK<1.5)c=mix(tw*(.8+.4*vS)*mix(.72,1.08,smoothstep(.08,.42,length(vL.xz)+abs(vL.y-.6)*.5)),vC*mix(vec3(.84,.92,.84),vec3(1.26,1.1,1.08),fract(vS*5.+n1*.35))*b*mix(.62,1.12,fy)*ao,ls);
      else c=(vP==7.?mix(vec3(.06,.074,.036),vec3(.078,.09,.044),vS):mix(vec3(.044,.05,.022),vec3(.062,.068,.028),vS))*b*mix(.7,1.2,vL.y)*mix(1.,.45+.9*n2,.6);}
     c=mix(c,vec3(.85),snow*(vK>1.5?.5:.3)*smoothstep(.35,.7,ns(vL.xz*30.+vL.y*22.)));
     diffuseColor.rgb=c;diffuseColor.a=a;xR=.95;xE=c*lampL(vL.y*9.)*1.3;
     // slunce prosvítající listím
     if(vK>.5&&vK<1.5)xE+=vC*vec3(1.7,1.75,.7)*sunC*pow(max(dot(normalize(vW-cameraPosition),sunD),0.),4.)*texture2D(tTree,vT).b*smoothstep(.25,.9,vL.y)*ao*.3*ls;`,
    n: 'normal=normalize(vNormal);'
  });
  const dep = new T.MeshDepthMaterial({side: T.DoubleSide});
  dep.onBeforeCompile = s => {
    Object.assign(s.uniforms, {tTree: tex, mo: U.mo, time: U.time, gust: U.gust});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time,gust;attribute float kd;attribute vec2 tuv;varying float vK;varying vec2 vT;' + LEAF).replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=kd;vT=tuv;leafAt();' + (near ? '' : SLIM) + SWAY);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vK;varying vec2 vT;flat varying float vF;uniform sampler2D tTree;${ALPHA}`).replace('#include <map_fragment>', 'if(vK>.5){float ls;if(treeA(vT,vK,vF,ls)<.4)discard;}');
  };
  dep.customProgramCacheKey = () => near ? 'tdn' : 'td';
  return [m, dep];
}
