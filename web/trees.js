// Stromy: koruny z karet s nakreslenými větvemi a listím. Vše se kreslí za běhu do jednoho atlasu,
// R = holé větve, G = listí nebo jehličí, B = jas listu.
// Druh, šířka koruny a co na snímku není: data/trees2.bin (tools/build_trees.py). Druhy: 0 dub a javor, 1 lípa, 2 kaštan,
// 3 bříza, 4 topol, 5 vrba, 6 smrk, 7 borovice. Druh veze poloha x (setiny metru), aby nepotřeboval další pole.
import {pause} from './pace.js';
import * as T from 'three';
import {ahead} from './lean.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {nor4, freeGeo, freeTex} from './mem.js';import {boxOf} from './occ.js';
import {streetHalf} from './lanes.js';import {recall, keep} from './stash.js';
import {drawSpruce, drawTop, drawPine, drawThuja, drawTwig, drawSpray, spruceTree, pineTree, thujaTree, skirt, CONK, CONL, CONA, CONC, conV} from './conifer.js';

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

// koruna z chomáčů ve vejčitém obrysu (střed cx, cy, půlšířka rx, výška nahoru a dolů): zadní tmavší, přední světlejší a svrchu osvětlené, mezi nimi průhledy
function leaves(g, cx, cy, rx, up, dn, n, r) {
  const L = [];
  for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd() * .5, d = Math.sqrt((i + .5) / n) * (.9 + rnd() * .14), y = -Math.sin(a) * d, q = r * (1.18 - d * .5) * (.8 + rnd() * .45); L.push([cx + Math.cos(a) * d * (rx - r * .6), cy + y * ((y < 0 ? up : dn) - r * .55), q, .5 + rnd() * .62 - y * .16]); }
  for (const [x, y, q, k] of L.sort((a, b) => a[3] - b[3])) for (let i = q * q * .085 + 20; i > 0; i--) {
    const a = rnd() * 6.3, d = Math.sqrt(rnd()) * q * (.72 + rnd() * .5), px = x + Math.cos(a) * d * 1.12, py = y + Math.sin(a) * d * .86, top = (y - py) / q;
    g.fillStyle = `rgb(${Math.max(24, Math.min(250, (116 + top * 58 + rnd() * 56) * k)) | 0},0,0)`;
    g.beginPath(); g.ellipse(px, py, 2.4 + rnd() * 2.8, 1.6 + rnd() * 1.8, rnd() * 3, 0, 7); g.fill();
  }
}

async function atlas() {
  const old = await recall('koruny'), out = old?.byteLength == S * S * 24 + 4 ? new Uint8Array(old, 0, S * S * 24) : new Uint8Array(S * S * 24); if (out.buffer == old) seed = new Uint32Array(old, S * S * 24)[0]; else await crowns(out), keep('koruny', (q => () => [out, q])(new Uint32Array([seed])));
  const t = new T.DataTexture(out, S * 3, S * 2);
  t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4;
  t.needsUpdate = true;
  return freeTex(t);
}
async function crowns(out) {
  const O = new Uint32Array(out.buffer), px = g => new Uint32Array(g.getImageData(0, 0, S, S).data.buffer), put = (cx, cy, bare, leaf, enc) => {
    const b = px(bare), l = px(leaf);
    for (let y = 0; y < S; y++) for (let i = y * S, e = i + S, o = (cy * S + S - 1 - y) * S * 3 + cx * S; i < e; i++, o++) {
      const v = b[i], w = l[i], a = w >>> 24; O[o] = (enc ? (v & 255) * (v >>> 24) / 255 | 0 : v >>> 24) | a << 8 | (a ? w & 255 : 150) << 16 | 0xff000000;
    }
  };
  // celý listnáč z boku
  let b = sheet(), l = sheet(), tips = [];
  // průběžný kmen, větve od třetiny výšky, dole nejdelší a skoro vodorovné, nahoře strmé
  for (let i = 0; i < 17; i++) { const t = i / 16, y = 372 - t * 205, k = i & 1 ? 1 : -1; grow(b, 256 + k * 2, y, -1.57 + k * (1.22 - t * .85 + rnd() * .2), 66 * Math.sqrt(1 - (t * .8 - .1) ** 2) * (.85 + rnd() * .25), 5.5 - t * 2.5, 5, tips); }
  b.beginPath(); b.moveTo(247, S); b.lineTo(251, 300); b.lineTo(254, 110); b.lineTo(258, 110); b.lineTo(261, 300); b.lineTo(265, S); b.fillStyle = '#fff'; b.fill();
  leaves(l, 256, 222, 226, 214, 166, 62, 44);
  l.fillStyle = 'rgb(60,0,0)'; l.fillRect(250, 360, 12, 152);
  put(0, 0, b, l);
  await pause();
  // chomáč větví, z něj je objem koruny i pohled shora
  b = sheet(); l = sheet(); tips = [];
  for (let i = 0; i < 9; i++) grow(b, 256, 256, i * .698 + rnd() * .3, 62, 3.4, 5, tips);
  leaves(l, 256, 256, 236, 236, 236, 34, 58);
  put(1, 0, b, l);
  await pause();
  // jehličnan z boku a shora; R = holý modřín
  b = sheet(); l = sheet(); drawSpruce(l); drawSpruce(b, 1); put(0, 1, b, l);
  b = sheet(); l = sheet(); drawTop(l); drawTop(b, 1); put(1, 1, b, l);
  await pause();
  // štíhlý listnáč: kmen až nahoru, tenké větve strmě vzhůru (bříza, topol)
  b = sheet(); l = sheet(); tips = [];
  for (let i = 0; i < 26; i++) { const y = 440 - i * 15.5, s = i & 1 ? 1 : -1, k = Math.sin(Math.min(1, (i + 5) / 20) * 1.57) * (1 - Math.max(0, i - 12) / 17); b.lineWidth = 9 - i * .28; grow(b, 256 + Math.sin(i * .7) * 3, y, -1.57 + s * (.5 + rnd() * .3), 66 * k + 8, 3.6, 4, tips); }
  b.beginPath(); b.moveTo(248, S); b.lineTo(253, 120); b.lineTo(256, 24); b.lineTo(259, 120); b.lineTo(264, S); b.fillStyle = '#fff'; b.fill();
  leaves(l, 256, 236, 150, 222, 200, 52, 34);
  put(2, 0, b, l);
  await pause();
  // borovice, v R túje
  b = sheet(); l = sheet(); drawPine(l); drawThuja(b);
  put(2, 1, b, l, 1);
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
  // chomáče leží po povrchu vejčité koruny a dívají se ven, každý třetí napříč, aby nebyly vidět z hrany
  const puffs = [...Array(34)].map((_, i) => {
    const a = i * 2.4, y = .32 + .0178 * i, e = (y - .54) / (y > .54 ? .43 : .3), r = .37 * Math.sqrt(Math.max(.06, 1 - e * e)), s = .3 + rnd() * .14;
    return card(s, s, [1, 0], new T.Matrix4().makeTranslation(0, y, 0).scale(new T.Vector3(1, .68, 1)).multiply(mat(Math.cos(a) * r, 0, Math.sin(a) * r, i % 3 ? -.25 - Math.max(0, e) * .95 + (rnd() - .5) * .5 : -.5 * rnd(), (i % 3 ? 1.57 : .3) - a + (rnd() - .5) * .6, rnd() * 6)), 1);
  });
  const limbs = [...Array(6)].map((_, i) => wood(new T.CylinderGeometry(.003, .009, .28, 4, 1, true).translate(0, .14, 0).rotateZ(.6 + .1 * (i % 3)).rotateY(i * 2.4).translate(0, .27 + i * .035, 0)));
  return {
    dec: [
      mergeGeometries([wood(new T.CylinderGeometry(.008, .024, .6, 6, 1, true).translate(0, .3, 0)), ...limbs, ...side(3, 1.14, [0, 0], 1), ...puffs]),
      mergeGeometries([...side(2, 1.14, [0, 0], 1), flat(.52, .98, [1, 0], 1), flat(.74, .74, [1, 0], 1, 1)])],
    con: [
      mergeGeometries([wood(new T.CylinderGeometry(.008, .02, .9, 5, 1, true).translate(0, .45, 0)), ...side(4, 1.06, [0, 1], 2), ...[[.3, .47, .2], [.47, .38, .19], [.64, .28, .18], [.8, .18, .15], [.93, .09, .11]].map(a => { const [g, tu] = skirt(...a); return finish(g, tu, 2); })]),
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
const ALPHA = CONA + `
float treeA(vec2 uv,float kd,float lf,out float ls){vec4 a=texture2D(tTree,uv);vec2 d=max(abs(dFdx(uv)),abs(dFdy(uv)))*vec2(textureSize(tTree,0));
 float lod=max(0.,log2(max(max(d.x,d.y),1.))),w=1.+lod*.22;ls=1.;if(kd>1.5)return conA(a,kd,w,lf,ls);
 // listí přibývá a ubývá po listech, z dálky celkovou hustotou
 float t=1.1-lf*1.2,g=a.g*mix(smoothstep(t-.1,t+.05,a.b),lf,min(1.,lod*.4))*w,r=a.r*w*(1.-.6*lf);ls=g/(g+r*(1.-min(g,1.))+.001);return clamp(max(g,r),0.,1.);}`;

// ---------- stromy zblízka: skutečné větve, na koncích větvičky s listy nebo jehličím
// textura: vlevo větvička listnáče, vpravo smrková větev
function twigs() {
  const out = new Uint8Array(S * S * 8);
  const put = (cx, bare, leaf, enc) => {
    const b = bare.getImageData(0, 0, S, S).data, l = leaf.getImageData(0, 0, S, S).data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, o = ((S - 1 - y) * S * 2 + cx * S + x) * 4; out[o] = enc ? b[i] * b[i + 3] / 255 : b[i + 3]; out[o + 1] = l[i + 3]; out[o + 2] = l[i + 3] ? l[i] : 150; out[o + 3] = 255; }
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
  b = sheet(); l = sheet(); drawTwig(l); drawSpray(b);
  put(1, b, l, 1);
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

// podoba druhů: n větví z kmene, y0 až y1 kde rostou, up stoupání dole a nahoře, bend zvedání konců, env vejčitá obálka koruny
// (střed, poloměr, výška nad a pod středem), droop převislé větvičky, tw délka větvičky, lead kam sahá kmen, r tloušťka kmene
const FORM = [
  {n: 14, y0: .24, y1: .8, up: [.2, 1.9], bend: .07, env: [.55, .42, .45, .31], droop: 0, tw: 1, lead: .84, r: 1},
  {n: 16, y0: .21, y1: .86, up: [.1, 1.9], bend: .07, env: [.5, .35, .5, .3], droop: .012, tw: .95, lead: .9, r: .95},
  {n: 13, y0: .23, y1: .8, up: [.15, 1.7], bend: .12, env: [.54, .4, .46, .32], droop: .01, tw: 1.08, lead: .84, r: 1.1},
  {n: 17, y0: .22, y1: .92, up: [.7, 1.8], bend: .02, env: [.52, .25, .48, .32], droop: .05, tw: 1.05, lead: .96, r: .62, thin: .7},
  {n: 19, y0: .1, y1: .92, up: [1.6, 2.4], bend: .2, env: [.48, .16, .52, .4], droop: 0, tw: .85, lead: .96, r: .8, thin: .75},
  {n: 12, y0: .22, y1: .7, up: [.5, 1.7], bend: .02, env: [.56, .47, .44, .38], droop: .12, tw: 1.6, lead: .76, r: 1.15}];
function leafTree(sd, light, F, fine) {
  seed = sd; const B = new Build(), c = new T.Vector3(0, F.env[0], 0), V = (x, y, z) => new T.Vector3(x, y, z), R = a => (rnd() - .5) * 2 * a, [E, W, U, D] = F.env, f1 = R(3), f2 = R(3);
  // kolik zbývá z bodu p směrem d k povrchu koruny; povrch je zvlněný do chomáčů
  const reach = (p, d) => { let s = .02; for (; s < .7; s += .02) { const x = p.x + d.x * s, y = p.y + d.y * s, z = p.z + d.z * s, a = Math.atan2(z, x); if (Math.hypot(x / W, z / W, (y - E) / (y > E ? U : D)) > .94 + .1 * Math.sin(a * 3 + y * 11 + f1) + .06 * Math.sin(a * 5 - y * 19 + f2)) break; } return s; };
  const limb = (p, d, r, lv, m = 3) => {
    const n = lv < 2 ? 4 : lv < 3 ? 3 : 2, len = Math.max(.035, reach(p, d) * [0, .74, .72, .9][lv] * (.85 + rnd() * .25)), pts = [p.clone()], rad = [r]; let q = p.clone(), e = d.clone();
    for (let i = 1; i <= n; i++) { e.add(V(R(.17), R(.1) + F.bend, R(.17))).normalize(); q = q.clone().addScaledVector(e, len / n); pts.push(q); rad.push(r * (1 - .55 * i / n)); }
    B.tube(pts, rad, [7, 5, 3, 3][lv], lv);
    // normály napůl podle chomáče, napůl podle celé koruny
    if (lv > 1) { const o = c.clone().lerp(p, .5); for (let i = lv > 2 ? 1 : 2; i <= n; i++) for (let k = 0; k < (light ? 1 : (lv > 2 ? 2 : 1) + (fine ? 1 : 0)); k++) { const a = e.clone().add(V(R(.85), R(.55) + (F.droop > .03 ? -.35 - F.droop * 6 : .12), R(.85))).normalize(), l = (.085 + rnd() * .05) * F.tw * (light ? 1.35 : fine ? .84 : 1); B.card(pts[i], a, l, l * (F.droop > .1 ? .5 : .95), rnd() * 6.3, 0, 1, o, F.droop * (.6 + rnd() * .8)); } }
    if (lv == 3) return;
    // poslední větev pokračuje, ostatní střídavě do stran od čtvrtiny délky
    const s = e.clone().cross(V(0, 1, 0)).normalize();
    for (let k = 0; k < m; k++) { const t = k == m - 1 ? 1 : .3 + .62 * k / (m - 1), j = Math.min(n - 1, Math.floor(t * n)), at = pts[j].clone().lerp(pts[j + 1], t * n - j), a = e.clone().multiplyScalar(.8); if (t < 1) a.addScaledVector(s, (k & 1 ? 1 : -1) * (.65 + rnd() * .4)).add(V(0, R(.6) + .08, 0)); limb(at, a.normalize(), r * (1 - .55 * t) * (t < 1 ? .55 : .9), lv + 1); }
  };
  // kmen s kořenovými náběhy a mírným ohnutím
  const ys = [-.02, .025, .1, .24, .4, .55, .7, .85, 1].map(y => y > .1 ? .1 + (y - .1) / .9 * (F.lead - .1) : y), wob = [R(3), R(3), F.lead > .9 ? .006 : .02], mid = y => V(Math.sin(y * 7 + wob[0]) * wob[2] * y * 2, y, Math.cos(y * 6 + wob[1]) * wob[2] * y * 2), tr = y => F.r * .019 * Math.pow(1 - y / F.lead * .93, .7) + .0012;
  B.tube(ys.map(mid), ys.map((y, i) => i ? i < 2 ? tr(y) * 1.12 : tr(y) : F.r * .034), 9, 0);
  for (let i = 0; i < F.n; i++) { const t = i / (F.n - 1), a = i * 2.4 + rnd() * .6, y = F.y0 + t ** 1.3 * (F.y1 - F.y0) + R(.012), u = F.up[0] + (F.up[1] - F.up[0]) * t; limb(mid(y), V(Math.cos(a), u + R(.12), Math.sin(a)).normalize(), Math.min(tr(y) * .6, .0068 * (F.thin || 1) * (1 - t * .4)), 1, t < .6 ? 5 : 3); }
  return B.done();
}
// Stromy nejblíž kameře se vymění za podrobné; v původní skupině se zatím schovají.
export class NearTrees {
  constructor(world, cells, mats, mobile, film) {
    this.cells = cells; this.max = mobile ? 14 : film ? 96 : 48; this.R = mobile ? 34 : film ? 92 : 62; this.kinds = [...FORM.map((F, i) => leafTree([41, 977, 5501, 311, 1723, 87][i], mobile, F, film)), spruceTree(new Build(), mobile), pineTree(new Build(), mobile), thujaTree(new Build(), mobile), spruceTree(new Build(), mobile, 1)];
    this.m = this.kinds.map(g => { const m = new T.InstancedMesh(g, mats[0], this.max); m.customDepthMaterial = mats[1]; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.all = m.see = 0; m.onBeforeRender = () => { m.count = m.see; }; m.onBeforeShadow = m.onAfterRender = () => { m.count = m.all; }; world.add(m); return m; }); this.hid = [];
  }
  update(x, z, h) {
    const far = h > 70; if (far && !this.hid.length || Math.hypot(x - (this.x ?? 1e9), z - (this.z ?? 1e9)) < 5 && far == this.far) return false;
    this.x = x; this.z = z; this.far = far; const touch = new Set(); for (const [m, i, a] of this.hid) { m.instanceMatrix.array.set(a, i * 16); touch.add(m); } this.hid = [];
    const l = []; if (!far) for (const c of this.cells) { const [x0, z0, x1, z1] = c.box; if (x < x0 - this.R || x > x1 + this.R || z < z0 - this.R || z > z1 + this.R) continue; const a = c.hi.instanceMatrix.array; for (let i = 0; i < c.hi.count; i++) { const d = Math.hypot(a[i * 16 + 12] - x, a[i * 16 + 14] - z); if (d < this.R) l.push([d, c, i]); } }
    l.sort((a, b) => a[0] - b[0]); const n = this.m.map(() => 0), M = new T.Matrix4(), O = new Float32Array(16);
    for (const [, c, i] of l.slice(0, this.max)) { const a = c.hi.instanceMatrix.array, s = a.slice(i * 16, i * 16 + 16), k = kindAt(s[12]); this.m[k].setMatrixAt(n[k]++, M.fromArray(s)); this.hid.push([c.hi, i, s]); O[12] = s[12]; O[13] = -999; O[14] = s[14]; O[15] = 1; a.set(O, i * 16); touch.add(c.hi); }
    for (const m of touch) m.instanceMatrix.needsUpdate = true; this.m.forEach((m, k) => { m.count = m.all = m.see = n[k]; m.visible = n[k] > 0; m.instanceMatrix.needsUpdate = true; }); this.pits?.update(this.hid); return true;
  }
  // stromy v záběru dopředu, ostatní se kreslí jen do stínu
  front() { for (const m of this.m) if (m.all) m.see = ahead(m, m.all); }
  // listnaté koruny ve čtverci kolem místa (pro spadané listí)
  crowns(x, y, R, f) {
    const see = (a, i) => { const w = Math.hypot(a[i], a[i + 2]) / 2; if (w && kindAt(a[i + 12]) < 6 && Math.abs(a[i + 12] - x) < R + w && Math.abs(-a[i + 14] - y) < R + w) f(a[i + 12], -a[i + 14], w); };
    for (const c of this.cells) { const [x0, z0, x1, z1] = c.box; if (c.con || x < x0 - R - 9 || x > x1 + R + 9 || -y < z0 - R - 9 || -y > z1 + R + 9) continue; const a = c.hi.instanceMatrix.array; for (let i = 0; i < c.hi.count; i++) see(a, i * 16); }
    for (const h of this.hid) see(h[2], 0);
  }
}
const kindAt = x => { const q = x * 10; return Math.min(9, Math.floor((q - Math.floor(q)) * 10)); };

// Rozmístění po čtvercích 420 m; Na telefonu jen blízké z přidaných stromů.
export async function plantTrees({world, cells, patch, std, U, zat, decks, t, extra, X0, X1, Y0, mobile, net, ways, film}) {
  const {dec, con} = treeGeometries(), [mat, dep] = await treeMaterials(patch, std, U), TS = 420, W = Math.ceil((X1 - X0) / TS), m = new Map(), tc = [], [n, k] = new Uint32Array(extra, 0, 2), at = 8 + k * 8, P = new Int32Array(extra, 8, k * 2), D = new Uint8Array(extra, at);
  // výškopis zná vrchol koruny, ne kmen: strom, který by stál ve vozovce, se posune za obrubník; když tam je další ulice, vynechá se
  const G = new Map(), gk = (x, y) => Math.floor(x / 24) * 4096 + Math.floor(y / 24); for (const e of net.roads) { if (e[1] == 9) continue; const p = e[0], h = streetHalf(e); for (let i = 2; i < p.length; i += 2) { const s = [p[i - 2], p[i - 1], p[i], p[i + 1], h]; for (let a = Math.floor((Math.min(s[0], s[2]) - h) / 24); a <= (Math.max(s[0], s[2]) + h) / 24; a++) for (let b = Math.floor((Math.min(s[1], s[3]) - h) / 24); b <= (Math.max(s[1], s[3]) + h) / 24; b++) { const k = a * 4096 + b; (G.get(k) || G.set(k, []).get(k)).push(s); } } }
  await pause(); const inRoad = (x, y) => { let m = 0, o = null; for (const [a, b, c, d, h] of G.get(gk(x, y)) || []) { const u = c - a, v = d - b, L = Math.hypot(u, v) || 1, t = Math.min(1, Math.max(0, ((x - a) * u + (y - b) * v) / (L * L))), X = x - a - u * t, Y = y - b - v * t, D = Math.hypot(X, Y), e = h + .15 - D; if (e > m) { m = e; const w = (h + .8) / (D || 1); o = D > .05 ? [x - X + X * w, y - Y + Y * w] : [x - v / L * (h + .8), y + u / L * (h + .8)]; } } return o; };
  const put = (px, py, s, sp, h, r, wood) => { let x = px / 10, y = py / 10; if (sp > 7 || decks.on(x, y, 1) || px == 2275 && py == 2495 /* balvan ve fontáně v Sadech */) return; if (sp > 5 && Math.abs(x + 5) < 72 && y < -226 && y > -300) sp = 0; /* nábřeží u Malše: jen listnáče */ { const o = inRoad(x, y); if (o) { if (inRoad(...o)) return; [x, y] = o.map(v => Math.round(v * 10) / 10); } } if (sp == 6) { const u = Math.abs(px * 13 + py * 7 + s * 3) % 100; sp = h < 8 && !wood && u < 60 ? 8 : h > 13 && u > 92 ? 9 : 6; } const q = ((x - X0) / TS | 0) + W * ((y - Y0) / TS | 0); (m.get(q) || m.set(q, [[], []]).get(q))[sp > 5 ? 1 : 0].push([x + (sp + .5) / 100, y, s, h, r]); };
  // nemocnice: strojovny na střechách, které výškopis vydával za stromy
  for (const i of [17560, 17939, 18021, 18031, 18042, 18113, 18347, 18379, 18666]) D[i] = 255;
  // Lannova třída: stromořadí podle leteckého snímku a výškopisu [x, y, výška], druh je odhad; kmeny se přidají i chodcům do překážek
  const LAN = [[358.5, -24.8, 5], [366.4, -25.2, 5.4], [375.7, -26.6, 5], [388, -27.3, 4.6], [397.7, -27.7, 5.6], [407, -28.7, 5], [417, -29.2, 4.6], [357.8, -33.9, 4.6], [375, -35, 5], [387, -35.3, 5.8], [396.5, -37.6, 5.2], [405.4, -38.2, 4.8], [443.6, -31.7, 4.6], [455.3, -33.2, 6.6], [467.3, -34.3, 5.2], [479.4, -36.1, 5.8], [491, -37.3, 6.6], [502, -38.2, 5.6], [514, -39, 6], [527, -39.4, 7], [539, -40.3, 6.2], [554.5, -32.3, 5.4], [608.5, -34.8, 4.2], [627.5, -31.2, 4.2], [645, -28.8, 4.4], [668.5, -26.5, 4.4], [686, -24, 4.8], [702, -23, 4.4], [719.5, -23.3, 4.4], [735.5, -22.5, 4.6], [751, -20.2, 5], [789.5, -10, 4.8], [800.7, -10, 4.8], [824, -3.8, 5.6], [830.4, -14.9, 7.4], [850, 2.6, 5], [864, 6.8, 5.2], [878, 11.2, 5.6], [891, 15, 5.6], [854, -18.5, 5.2], [886.3, 0.2, 6], [897.5, -6, 5.6]];
  // tytéž stromy z dat by stály vedle nich podruhé
  const dup = (x, y) => x > 3500 && x < 9050 && y > -450 && y < 200 && LAN.some(q => Math.hypot(q[0] - x / 10, q[1] - y / 10) < 3); for (let i = 0; i < n; i++) if (dup(t.p[i * 2], t.p[i * 2 + 1])) D[i] = 255; for (let i = 0; i < k; i++) if (dup(P[i * 2], P[i * 2 + 1])) D[n * 2 + k + i] = 255;
  for (let i = 0; i < n; i++) put(t.p[i * 2], t.p[i * 2 + 1], t.s[i], D[i], t.h[i] / 6, D[n + i] / 10, t.k?.[i] == 1);
  await pause(); for (let i = 0; i < k; i++) if (!mobile || Math.hypot(P[i * 2], P[i * 2 + 1]) < 15000) put(P[i * 2], P[i * 2 + 1], (P[i * 2] * 7 + P[i * 2 + 1] * 13) & 255, D[n * 2 + k + i], D[n * 2 + i] / 6, D[n * 2 + k * 2 + i] / 10);
  await pause(); thicket(t, D, n, put, mobile);
  // Senovážné náměstí a Zátkovo nábřeží: koruny, které jsou na snímku i ve výškopisu, ale v datech chybí [x, y, výška, druh, poloměr], druh je odhad
  for (const [x, y, h, sp, r] of [[249.5, -173.8, 7.2, 0, 4], [251, -185, 5.9, 0, 3], [268, -192, 5.1, 0, 2.4], [219, -241, 14, 6, 3.2], [224, -248, 10.8, 6, 3], [229, -259, 10.2, 0, 4], [311.5, -191, 7.5, 0, 4.4], [332.5, -207, 5.2, 0, 3.5], [313.5, -240.5, 9.3, 7, 1.5],
    [-64.5, -231.5, 5.5, 0, 2.5], [-38, -248, 5.8, 0, 2.6], [-12.5, -260.5, 5.6, 0, 2.6], [9, -271, 6, 0, 2.7]]) put(x * 10, y * 10, (x * 7 + y * 13) & 255, sp, h, r);

  for (const [x, y, h] of LAN) put(x * 10, y * 10, (x * 7 + y * 13) & 255, 0, h * 1.3, h * .36); { const p = new Int32Array(t.p.length + LAN.length * 2); p.set(t.p); LAN.forEach((q, i) => p.set([Math.round(q[0] * 10), Math.round(q[1] * 10)], t.p.length + i * 2)); t.p = p; }
  await pause(); const M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), side = verge(net), path = verge({roads: []}, ways);
  for (const sets of m.values()) { await pause(); sets.forEach((s, c) => {
    if (!s.length) return; const g = c ? con : dec, hi = new T.InstancedMesh(g[0], mat, s.length), lo = new T.InstancedMesh(g[1], mat, 0); let cx = 0, cy = 0, b = [1e9, 1e9, -1e9, -1e9];
    s.forEach(([x, y, r, h, w], i) => { cx += x; cy += y; b = [Math.min(b[0], x), Math.min(b[1], -y), Math.max(b[2], x), Math.max(b[3], -y)]; h = Math.max(h, 3); w = Math.max(w * 2, h * .22); if (!c && w > h * .75) w = h * .75 + (w - h * .75) * .35; /* splývající koruny ve snímku jsou širší než jeden strom */ let cut = 0; if (c) { const k = kindAt(x); w = Math.max(w, h * (k == 8 ? .3 : .42)); const lim = side(x, y) * 2 + .6; if (k == 8) w = Math.min(w, h * .46, Math.max(h * .22, lim)); else if (lim < w) { w = Math.max(lim, Math.min(w, h * (h < 6 ? .26 : .38))); cut = k != 7 && w > lim ? .05 : 0; }
      const pl = path(x, y) * 2 + .6; if (pl < w) { if (k == 8) w = Math.min(w, Math.max(h * .22, pl)); else if (k != 7) cut = .05; } /* nad parkovou cestou jsou spodní větve odřezané */ } const e = 1 + (r % 8 - 3.5) * .03; hi.setMatrixAt(i, M.compose(new T.Vector3(x, zat(x, y) - .1, -y - cut), q.setFromAxisAngle(up, r * 2.7), new T.Vector3(w * e, h, w / e))); });
    // obě podrobnosti mají stejné místo v paměti
    lo.instanceMatrix = hi.instanceMatrix; lo.count = s.length; hi.castShadow = true; hi.customDepthMaterial = dep; hi.receiveShadow = lo.receiveShadow = true; hi.computeBoundingSphere(); lo.boundingSphere = hi.boundingSphere; hi.updateMatrixWorld(); hi.oBox = lo.oBox = boxOf(hi); hi.visible = false; world.add(hi, lo);
    const o = {hi, lo, x: cx / s.length, z: -cy / s.length, d: 620, con: c, box: b}; cells.push(o); tc.push(o);
  }); }
  await pause(); const mats = await treeMaterials(patch, std, U, true); await pause(); return new NearTrees(world, tc, mats, mobile, film);
}

// Les u Zavadilky: data mají jen zlomek stromů, ze snímku je porost souvislý. Obrys lesa, paseky [x, y, poloměr] a cesty jsou podle snímku a mapy,
// jednotlivé stromy mezi změřenými jsou odhad, druh a výšku berou od nejbližších změřených.
const WOOD = [-3900, 1114, -3829, 1136, -3750, 1164, -3664, 1193, -3621, 1229, -3536, 1321, -3450, 1414, -3407, 1450, -3371, 1498, -3335, 1508, -3300, 1490, -3250, 1457, -3200, 1447, -3193, 1329, -3207, 1221, -3157, 1136, -3164, 993, -3229, 886, -3245, 850, -3900, 850], GLADE = [[-3340, 1458, 27], [-3275, 1390, 30], [-3500, 1000, 13], [-3479, 950, 13], [-3843, 850, 45]],
  TRACK = [[-3565, 830, -3299, 1432], [-3807, 1116, -3627, 1037, -3592, 1022, -3224, 866], [-3356, 1508, -3394, 1462, -3494, 1356, -3575, 1264, -3659, 1175, -3678, 1166, -3718, 1077, -3807, 850], [-3593, 1244, -3252, 1087, -3209, 1070, -3177, 1077], [-3160, 1000, -3166, 1053, -3217, 1214, -3232, 1347, -3251, 1376, -3298, 1432, -3351, 1503], [-3459, 1235, -3450, 1272, -3439, 1305], [-3549, 1222, -3524, 1232, -3500, 1260, -3488, 1269, -3371, 1275, -3306, 1272], [-3340, 1342, -3357, 1381, -3356, 1394, -3330, 1426], [-3491, 1000, -3362, 946, -3293, 925, -3240, 887], [-3807, 1116, -3678, 1166]];
function thicket(t, D, n, put, mobile) {
  const S = mobile ? 14 : 10.5, L = [], hs = i => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); }, seg = (x, y, p) => { let m = 1e9; for (let i = 2; i < p.length; i += 2) { const u = p[i] - p[i - 2], v = p[i + 1] - p[i - 1], q = Math.min(1, Math.max(0, ((x - p[i - 2]) * u + (y - p[i - 1]) * v) / (u * u + v * v))); m = Math.min(m, Math.hypot(x - p[i - 2] - u * q, y - p[i - 1] - v * q)); } return m; };
  for (let i = 0; i < n; i++) { const x = t.p[i * 2] / 10, y = t.p[i * 2 + 1] / 10; if (t.k?.[i] == 1 && D[i] < 8 && x > -3930 && x < -3130 && y > 820 && y < 1540) L.push([x, y, i]); } if (!L.length) return;
  for (let a = 0, k = 1; a * S < 750; a++) for (let c = 0; c * S < 660; c++, k++) {
    const x = -3900 + (a + (c & 1) / 2 + (hs(k) - .5) * .75) * S, y = 850 + (c + (hs(k + .3) - .5) * .75) * S; let q = false; for (let i = 0, j = WOOD.length - 2; i < WOOD.length; j = i, i += 2) if (WOOD[i + 1] > y != WOOD[j + 1] > y && x < (WOOD[j] - WOOD[i]) * (y - WOOD[i + 1]) / (WOOD[j + 1] - WOOD[i + 1]) + WOOD[i]) q = !q;
    if (!q || GLADE.some(g => Math.hypot(x - g[0], y - g[1]) < g[2] * (.85 + .3 * hs(k + .6))) || TRACK.some(p => seg(x, y, p) < 2.6)) continue;
    let d = 1e9, b = 0; const w = 1 + hs(k + .9) * .8; for (const [u, v, i] of L) { const e = Math.hypot(u - x, v - y), f = t.s[i] & 1 ? e * w : e; if (e < 4) { d = 0; break; } if (f < d) { d = f; b = i; } } if (!d) continue;
    put(Math.round(x * 10), Math.round(y * 10), k * 37 & 255, D[b], Math.max(9, t.h[b] / 6 * (.72 + .3 * hs(k + .1))), Math.max(2.4, D[n + b] / 10 * .85));
  }
}

// volné místo mezi kmenem a krajem vozovky (do 6 m): jehličnan má větve až u země, do jízdního pruhu nesmějí
import {streetHalf as roadHalf} from './lanes.js';
// cesta z paths.json: body jako rozdíly v decimetrech
const walkway = e => { const p = []; let x = 0, y = 0; for (let i = 2; i < e.length; i += 2) p.push((x += e[i]) / 10, (y += e[i + 1]) / 10); return p; };
function verge(net, ways = []) {
  const G = new Map(), S = 24, k = (x, y) => Math.floor(x / S) * 4096 + Math.floor(y / S); for (const e of [...net?.roads || [], ...ways]) { if (e[1] == 9 && e[0].length) continue; const w = !e[0].length, p = w ? walkway(e) : e[0], h = w ? e[1] / 20 : roadHalf(e), R = h + 6; for (let i = 2; i < p.length; i += 2) { const [a, b, c, d] = p.slice(i - 2, i + 2), s = [a, b, c, d, h]; for (let u = Math.floor((Math.min(a, c) - R) / S); u <= (Math.max(a, c) + R) / S; u++) for (let v = Math.floor((Math.min(b, d) - R) / S); v <= (Math.max(b, d) + R) / S; v++) { const q = u * 4096 + v; (G.get(q) || G.set(q, []).get(q)).push(s); } } }
  return (x, y) => { let m = 6; for (const [a, b, c, d, h] of G.get(k(x, y)) || []) { const u = c - a, v = d - b, t = Math.min(1, Math.max(0, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); m = Math.min(m, Math.hypot(x - a - u * t, y - b - v * t) - h); } return m; };
}

// z dálky: bříza a topol mají v atlasu štíhlou kresbu, borovice vlastní a jehličí jen nahoře
const SLIM = `if(tuv.x<.3334&&kd>.5&&(vP==3.||vP==4.||vP==7.))vT.x+=.66667;if(vP==7.&&kd>1.5&&tuv.x>.3334)transformed.y=.58+transformed.y*.45;`;
const SWAY = `{float ph=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.17,y=position.y;float g=gust*(.6+.4*sin(time*.37+ph));transformed.xz+=g*.011*y*y*vec2(sin(time*1.15+ph)+.4*sin(time*2.7+ph*2.),cos(time*.93+ph)+.4*sin(time*2.3+ph));
 if(kd>.5)transformed+=g*.0035*vec3(sin(time*5.3+position.x*61.+ph),sin(time*6.1+position.z*57.),cos(time*4.7+position.y*63.));}`;

export async function treeMaterials(patch, std, U, near) {
  const tex = {value: near ? twigs() : await atlas()};
  const m = patch(std({side: T.DoubleSide, alphaToCoverage: true}), {
    k: near ? 'tn' : 'tr', u2: {tTree: tex, mo: U.mo}, b: near ? 1 : 0,
    vd: 'uniform float time,gust;attribute float kd;attribute vec2 tuv;varying float vK;varying vec2 vT;varying vec3 vL;flat varying vec3 vC;' + LEAF + LCOL,
    v: 'vK=kd;vT=tuv;vL=position;leafAt();vC=leafC();' + CONK + CONL + (near ? '' : SLIM) + conV(near) + SWAY,
    fd: `varying float vK;varying vec2 vT;varying vec3 vL;flat varying float vP,vF,vS;flat varying vec3 vC;uniform sampler2D tTree;${ALPHA}${CONC}`,
    c: `float a=1.,ls=0.,fy=smoothstep(.3,.95,vL.y);
     // kůra a větvičky podle druhu: vrba žlutavá, bříza dohněda, topol šedý, borovice nahoře rezavá
     vec3 gn=normalize(cross(dFdx(vW),dFdy(vW)));float eg=vK>.5&&vK<1.5?smoothstep(.06,.3,abs(dot(gn,normalize(vW-cameraPosition)))):1.; // karta viděná z hrany by dělala šmouhy
     vec3 tw=vP==5.?vec3(.175,.148,.078):vP==3.?vec3(.112,.092,.08):vP==4.?vec3(.142,.13,.106):vP==1.?vec3(.122,.102,.082):vec3(.132,.115,.09);vec3 c=vP==3.?vec3(.5,.48,.44):vP==7.?mix(vec3(.13,.095,.07),vec3(.235,.145,.085),smoothstep(.3,.6,vL.y)):vec3(.128,.113,.093);
     ${near ? `if(vK<.5){float an=vT.x*22.,px=max(fwidth(an)*2.,fwidth(vW.y)*5.),wr=ns(vec2(an*.7,vW.y*2.3))*2.2+ns(vec2(an*5.,vW.y*13.))*.9,n1=ns(vec2(an*2.9+wr,vW.y*3.3)),n2=ns(vec2(an*5.3-wr*1.4,vW.y*7.)),f=mix(.5,smoothstep(.0,.26,abs(n1-.5))*.36+smoothstep(.0,.3,abs(n2-.5))*.24+ns(vec2(an*2.1+5.,vW.y*3.2))*.22+ns(vec2(an*11.,vW.y*31.))*.18,1.-smoothstep(.4,1.2,px)),nr=1.-smoothstep(.12,.4,px);
       // kůra: brázdy, bříza bílá s černými pruhy, u paty mech, tenké větve mají barvu větviček
       if(vP==3.&&vT.y<.4){float s=max(smoothstep(.64,.74,ns(vec2(vT.x*5.,vW.y*7.))),smoothstep(.16,.02,vL.y)*smoothstep(.3,.6,f));c=mix(vec3(.58,.56,.52)*(.8+.3*f),vec3(.06),s);xB=.004*s*nr;}
       else{c=mix(c*.52,c*1.18,smoothstep(.2,.8,f))*(.85+.3*ns(vW.xz*3.+vW.y*.7));xB=f*.016*nr*(1.-vT.y);if(vP!=7.)c=mix(c,tw*(.7+.5*f),smoothstep(.3,.8,vT.y));}
       c=mix(c,vec3(.07,.1,.03),smoothstep(.1,.0,vL.y)*smoothstep(.4,.7,ns(vW.xz*6.))*.7);c*=mix(1.,.75,smoothstep(.35,.7,vL.y)*vF);}` : ''}
     // hloubka koruny: uvnitř tma, na povrchu světlejší a tmavší chomáče; šum běží po ploše karty, podle polohy by na svislých kartách dělal šmouhy
     float ao=1.,rg=0.;if(vK>.5){vec2 lq=vL.xz+vL.y*vec2(.71,-.63)+vS*3.;float n1=ns(lq*7.+vS*40.),n2=ns(vT*vec2(${near ? '11.,6.' : '42.,28.'})+lq*${near ? '9.' : '2.'}),n3=ns(vT*vec2(${near ? '34.,18.' : '138.,92.'})+vS*50.);rg=n2*.6+n3*.4;
      ao=mix(.6,1.,smoothstep(.1,.38,length((vL-vec3(0.,.6,0.))*vec3(.8,.85,.8))))*(.6+.8*n1)*(.5+1.*n2)*(.55+.9*n3);
      a=treeA(vT,vK,vF,ls)*smoothstep(${near ? '.8,2.2' : '3.,8.'},distance(vW,cameraPosition))*eg;a=clamp(a*(1.+.25*ls)-smoothstep(.42,.72,rg)*.95*ls*ls,0.,1.);${near ? '' : 'a=mix(clamp(a*1.45-.14,0.,1.),a,ls);if(vT.x>.3334&&vT.x<.6666&&vT.y<.5)a*=mix(.5,1.,max(ls,vF));/* holé chomáče řidší, jinak dělají kruhy */if(vK<1.5)a*=mix(1.,.38+.6*ns(lq*9.+vS*17.),smoothstep(90.,320.,distance(vW,cameraPosition))*(1.-max(ls,vF)));/* holá koruna je i z dálky průhledná */'}if(a<.2)discard;float b=texture2D(tTree,vT).b*1.7;
      if(vK<1.5)c=mix(tw*(.8+.4*vS)*mix(.72,1.08,smoothstep(.08,.42,length(vL.xz)+abs(vL.y-.6)*.5)),vC*mix(vec3(.84,.92,.84),vec3(1.26,1.1,1.08),fract(vS*5.+n1*.35))*b*mix(.62,1.12,fy)*ao,ls);
      else c=conC(texture2D(tTree,vT),vL,n2,ls);}
     // čerstvý sníh leží na větvích, mrazem drží, po oteplení a ve větru spadne; shora je ho vidět víc
     if(snow>.01){float n=ns(vL.xz*30.+vL.y*22.),f=min(1.,uSl*1.5),dn=clamp((cameraPosition.y-vW.y)/distance(vW,cameraPosition)*1.6+.35,.35,1.);c=mix(c,vec3(.84,.87,.9),snow*(vK<.5?smoothstep(.25,.7,gn.y+(n-.5)*.4)*mix(.45,.95,f):vK>1.5?mix(.5,.9,f)*smoothstep(.62-.25*f,.75-.15*f,n*.7+.3*dn):mix(.22,.8,f)*dn*smoothstep(.55-.35*f,.8-.25*f,n)));}
     diffuseColor.rgb=c;diffuseColor.a=a;xR=.95;xE=c*lampL(vL.y*9.)*1.3;
     // slunce prosvítající listím
     if(vK>.5&&vK<1.5)xE+=vC*vec3(1.5,1.8,.4)*sunC*pow(max(dot(normalize(vW-cameraPosition),sunD),0.),4.)*texture2D(tTree,vT).b*smoothstep(.25,.9,vL.y)*ao*.3*ls;
     // zespodu svítí listy, na které shora dopadá slunce, po chomáčích
     if(vK>.5&&vK<1.5)xE+=vC*vec3(1.35,1.5,.45)*sunC*smoothstep(.05,.55,normalize(vW-cameraPosition).y)*smoothstep(.05,.5,sunD.y)*smoothstep(.42,.72,ns(vL.xz*9.+vL.y*7.+vS*40.))*texture2D(tTree,vT).b*.17*ls;`,
    n: 'normal=normalize(vNormal);',
    l: 'if(vK>.5&&vK<1.5)reflectedLight.directSpecular*=.12;' // listí proti slunci by lesklo do běla
  });
  const dep = new T.MeshDepthMaterial({side: T.DoubleSide});
  dep.onBeforeCompile = s => {
    Object.assign(s.uniforms, {tTree: tex, mo: U.mo, time: U.time, gust: U.gust});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time,gust;attribute float kd;attribute vec2 tuv;varying float vK;varying vec2 vT;' + LEAF).replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=kd;vT=tuv;leafAt();' + CONK + (near ? '' : SLIM) + conV(near) + SWAY);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vK;varying vec2 vT;flat varying float vF;uniform sampler2D tTree;${ALPHA}`).replace('#include <map_fragment>', 'if(vK>.5){float ls,t=.4;if(vK<1.5)t+=(1.-vF)*.5*fract(52.98*fract(dot(floor(vT*vec2(384.,256.)),vec2(.0671,.0583))));if(treeA(vT,vK,vF,ls)<t)discard;}');
  };
  dep.customProgramCacheKey = () => near ? 'tdn' : 'td';
  return [m, dep];
}
