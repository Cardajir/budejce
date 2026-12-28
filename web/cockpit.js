// Pohled přes řídítka: gripy, brzdy, zvonek, ruce a tachometr s rychlostí jízdy. Osa kola míří do +z, stejně jako v props.js.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const v3 = p => new T.Vector3(...p), COL = new T.Color();
const paint = (g, hex) => { if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); COL.set(hex); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([COL.r, COL.g, COL.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
const pipe = (pts, r, hex, n = 12, s = 8) => paint(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v3)), n, r, s), hex);
const rod = (a, b, r0, r1, hex, s = 12) => { const A = v3(a), d = v3(b).sub(A), l = d.length(); return paint(new T.CylinderGeometry(r1, r0, l, s).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(...a), hex); };
const ball = (c, s, hex, rot = [0, 0, 0]) => paint(new T.SphereGeometry(1, 14, 10).scale(...s).rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]).translate(...c), hex);
const capsule = (a, b, r, hex) => [rod(a, b, r, r * .94, hex, 8), ball(a, [r, r, r], hex), ball(b, [r * .94, r * .94, r * .94], hex)];
const Y = 1.03, Z = .24, STEEL = 0xb9bdc1, RUB = 0x161719, GLOVE = 0x2b2420, SEAM = 0x3a302a, COAT = 0x33261f;

function hand(s) {
  // dlaň leží shora na gripu, prsty ho obepínají zepředu, dva jsou natažené k brzdové páce
  const x = i => s * (.225 + i * .021), o = [ball([s * .258, Y + .021, Z - .018], [.044, .017, .034], GLOVE, [.25, 0, 0]), ball([s * .258, Y + .014, Z - .046], [.036, .018, .026], GLOVE)];
  for (let i = 0; i < 4; i++) { const r = .0102 - (i == 3 ? .0016 : 0), k = [x(i), Y + .026, Z + .012], m = [x(i), Y + .012, Z + .034]; o.push(...capsule([x(i), Y + .022, Z - .018], k, r, GLOVE), ...capsule(k, m, r * .96, GLOVE), ...(i < 2 ? capsule(m, [x(i) - s * .004, Y - .004, Z + .056], r * .88, SEAM) : capsule(m, [x(i), Y - .016, Z + .022], r * .9, SEAM))); }
  o.push(...capsule([s * .222, Y + .012, Z - .03], [s * .2, Y - .002, Z - .012], .0115, GLOVE), ...capsule([s * .2, Y - .002, Z - .012], [s * .196, Y - .014, Z + .01], .0102, SEAM));
  o.push(rod([s * .262, Y + .02, Z - .055], [s * .272, Y + .034, Z - .1], .029, .031, SEAM), rod([s * .271, Y + .033, Z - .095], [s * .35, Y + .13, Z - .46], .037, .052, COAT, 14));
  return o;
}
function bars() {
  const o = [rod([-.3, Y, Z], [.3, Y, Z], .0135, .0135, STEEL), rod([0, .9, .32], [0, Y - .01, Z + .012], .019, .017, STEEL), ball([0, Y, Z], [.034, .023, .027], RUB), rod([-.034, Y, Z], [.034, Y, Z], .019, .019, RUB, 16)];
  for (const s of [1, -1]) {
    o.push(rod([s * .215, Y, Z], [s * .33, Y, Z], .0185, .0185, RUB), rod([s * .328, Y, Z], [s * .336, Y, Z], .021, .021, RUB), rod([s * .178, Y, Z], [s * .2, Y, Z], .02, .02, RUB), rod([s * .15, Y, Z], [s * .163, Y, Z], .0175, .0175, 0x2a2c2f));
    o.push(rod([s * .186, Y, Z], [s * .19, Y - .004, Z + .034], .009, .008, RUB), pipe([[s * .19, Y - .004, Z + .034], [s * .22, Y - .006, Z + .058], [s * .27, Y - .008, Z + .062], [s * .318, Y - .01, Z + .058]], .0052, STEEL, 14, 6));
    o.push(pipe([[s * .182, Y - .002, Z + .03], [s * .13, Y + .004, Z + .085], [s * .045, Y - .03, Z + .11], [s * .012, Y - .2, Z + .12]], .0034, RUB, 18, 5));
  }
  // zvonek a pouzdro tachometru
  o.push(rod([.118, Y, Z], [.106, Y, Z], .0165, .0165, RUB), paint(new T.SphereGeometry(.023, 20, 10, 0, 6.2832, 0, 1.62).translate(.112, Y + .02, Z), 0xc08a2e), rod([.112, Y + .012, Z], [.112, Y + .021, Z], .0245, .0245, 0xa87724, 20), ball([.112, Y + .0435, Z], [.004, .003, .004], 0xd9b25c));
  return o;
}
export class Cockpit {
  constructor(w) {
    const mat = w.patch(w.std({vertexColors: true}), {k: 'bkc', c: 'float l=dot(diffuseColor.rgb,vec3(.333));xR=.78;if(l>.3){xR=.3;xS=.32;}if(diffuseColor.r>diffuseColor.b*4.){xR=.2;xS=.3;}xE=diffuseColor.rgb*lampL(.8)*1.2;'});
    this.g = new T.Group(); this.k = new T.Group(); this.k.position.set(0, 0, 0); const m = new T.Mesh(mergeGeometries([...bars(), ...hand(1), ...hand(-1)]), mat); m.receiveShadow = true; m.frustumCulled = false;
    const cv = this.cv = document.createElement('canvas'); cv.width = 256; cv.height = 176; this.t = new T.CanvasTexture(cv); this.t.colorSpace = T.SRGBColorSpace; this.t.anisotropy = 4;
    const d = new T.Group(); d.position.set(0, Y + .037, Z + .004); d.rotation.x = -.62; const box = new T.Mesh(paint(new T.BoxGeometry(.092, .018, .066), RUB), mat), scr = new T.Mesh(new T.PlaneGeometry(.08, .055).rotateX(-Math.PI / 2).rotateY(Math.PI), new T.MeshBasicMaterial({map: this.t})); scr.position.y = .0096; d.add(box, scr);
    this.k.add(m, d); this.g.add(this.k); this.n = -1; this.m = 0;
  }
  update(on, v, st, t) {
    this.g.visible = on; if (!on) return; this.k.position.y = Math.sin(t * 31) * .0011 * Math.min(1, Math.abs(v) / 5); this.k.rotation.y = -st * .1;
    const n = Math.round(Math.abs(v) * 3.6); if (n == this.n) return; this.n = n; const c = this.cv.getContext('2d'); c.fillStyle = '#0a0d10'; c.fillRect(0, 0, 256, 176); c.fillStyle = '#eef3f4'; c.textBaseline = 'alphabetic'; c.textAlign = 'right'; c.font = '600 112px "Inter",system-ui,sans-serif'; c.fillText(n, 146, 116); c.textAlign = 'left'; c.font = '600 42px "Inter",system-ui,sans-serif'; c.fillText('km/h', 156, 114);
    for (let i = 0; i < 12; i++) { c.fillStyle = i < n / 2.8 ? '#7fd6a4' : '#273036'; c.fillRect(16 + i * 19, 140, 15, 14); } this.t.needsUpdate = true;
  }
}
