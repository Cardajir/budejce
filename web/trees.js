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

function leaves(g, tips, r, cy) {
  for (const [x, y] of tips.sort(() => rnd() - .5)) for (let i = 0; i < 5; i++) {
    const a = rnd() * 6.3, d = rnd() * r, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    const light = 120 + rnd() * 90 + (cy - py) * .16;
    g.fillStyle = `rgb(${light | 0},0,0)`;
    g.beginPath(); g.ellipse(px, py, 3 + rnd() * 4, 2 + rnd() * 2.5, rnd() * 3, 0, 7); g.fill();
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
  leaves(l, tips.filter((_, i) => i % 2 == 0), 15, 230);
  l.fillStyle = 'rgb(60,0,0)'; l.fillRect(250, 330, 12, 182);
  put(0, 0, b, l);
  // chomáč větví, z něj je objem koruny i pohled shora
  b = sheet(); l = sheet(); tips = [];
  for (let i = 0; i < 9; i++) grow(b, 256, 256, i * .698 + rnd() * .3, 62, 5, 5, tips);
  leaves(l, tips.filter((_, i) => i % 3 == 0 && Math.hypot(_[0] - 256, _[1] - 256) < 235), 16, 256);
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
  const puffs = [...Array(11)].map((_, i) => {
    const a = i * 2.4, y = .42 + .046 * i, r = .19 * Math.sqrt(Math.max(.05, 1 - ((y - .62) / .36) ** 2));
    return card(.4, .4, [1, 0], mat(Math.cos(a) * r, y, Math.sin(a) * r, -.5 - rnd() * .9, a, rnd() * 3), 1);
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

export function treeMaterials(patch, std, U) {
  U.tTree = {value: atlas()};
  const m = patch(std({side: T.DoubleSide, alphaToCoverage: true}), {
    k: 'tr',
    vd: 'attribute float kd;attribute vec2 tuv;varying float vK;varying vec2 vT;varying vec3 vL;flat varying float vS;',
    v: 'vK=kd;vT=tuv;vL=position;vS=fract(instanceMatrix[3][0]*.137+instanceMatrix[3][2]*.0713);',
    fd: `varying float vK;varying vec2 vT;varying vec3 vL;flat varying float vS;uniform sampler2D tTree;${ALPHA}`,
    c: `vec3 c=vec3(.17,.135,.105);float a=1.;
     if(vK>.5){a=treeA(vT,vK,leaf)*smoothstep(3.,8.,distance(vW,cameraPosition));if(a<.12)discard;float b=texture2D(tTree,vT).b*1.7;
      if(vK<1.5)c=mix(vec3(.15,.12,.095)*(.85+.4*vS),leafCol*mix(vec3(.8,.9,.8),vec3(1.35,1.12,1.1),vS)*b*mix(.55,1.15,smoothstep(.3,.95,vL.y)),leaf);
      else c=mix(vec3(.04,.075,.04),vec3(.06,.1,.045),vS)*b*mix(.7,1.2,vL.y);}
     c=mix(c,vec3(.85),snow*(vK>1.5?.5:.3)*smoothstep(.35,.7,ns(vL.xz*30.+vL.y*22.)));
     diffuseColor.rgb=c;diffuseColor.a=a;xR=.95;xE=c*lampL(vL.y*9.)*1.3;
     // slunce prosvítající listím
     if(vK>.5&&vK<1.5&&leaf>0.)xE+=leafCol*vec3(1.7,1.75,.7)*sunC*pow(max(dot(normalize(vW-cameraPosition),sunD),0.),4.)*texture2D(tTree,vT).b*smoothstep(.25,.9,vL.y)*.3*leaf;`,
    n: 'normal=normalize(vNormal);'
  });
  const dep = new T.MeshDepthMaterial({side: T.DoubleSide});
  dep.onBeforeCompile = s => {
    Object.assign(s.uniforms, {tTree: U.tTree, leaf: U.leaf});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kd;attribute vec2 tuv;varying float vK;varying vec2 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=kd;vT=tuv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vK;varying vec2 vT;uniform float leaf;uniform sampler2D tTree;${ALPHA}`).replace('#include <map_fragment>', 'if(vK>.5&&treeA(vT,vK,leaf)<.4)discard;');
  };
  return [m, dep];
}
