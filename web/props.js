// Drobnosti v ulicích: dopravní značky podle mapy (přednost, přechody, jednosměrky), zahrádky, stojany s nabídkou a zeleň u skutečných podniků,
// kola ve skutečných stojanech. Skutečné je místo, podoba a počet věcí jsou odhad.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {freeTex} from './mem.js';
import {tiled, box, cyl} from './street.js';

const rnd = (x, y, k = 0) => { const s = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return s - Math.floor(s); };

// čtyři značky v jednom obrázku: dej přednost, přechod, jednosměrka, zákaz vjezdu
function signs() {
  const S = 128, cv = document.createElement('canvas'); cv.width = S * 4; cv.height = S; const c = cv.getContext('2d'), poly = (p, f) => { c.fillStyle = f; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
  const rr = (x, f, m) => { c.fillStyle = f; c.beginPath(); c.roundRect(x + m, m, S - 2 * m, S - 2 * m, 10); c.fill(); };
  c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = c.fillStyle = '#c4161c'; c.beginPath(); c.moveTo(8, 14); c.lineTo(120, 14); c.lineTo(64, 112); c.closePath(); c.fill(); c.stroke(); poly([[30, 26], [98, 26], [64, 86]], '#fff');
  rr(S, '#fff', 3); rr(S, '#1450a0', 7); poly([[S + 64, 18], [S + 112, 104], [S + 16, 104]], '#fff'); c.strokeStyle = '#111'; c.lineCap = 'round'; c.lineWidth = 7; for (const l of [[[66, 52], [62, 72], [72, 84], [74, 98]], [[62, 72], [54, 84], [48, 98]], [[65, 56], [54, 66]], [[65, 56], [76, 66]]]) { c.beginPath(); l.forEach(([x, y], i) => i ? c.lineTo(S + x, y) : c.moveTo(S + x, y)); c.stroke(); } c.fillStyle = '#111'; c.beginPath(); c.arc(S + 67, 42, 6, 0, 7); c.fill();
  rr(S * 2, '#fff', 3); rr(S * 2, '#1450a0', 7); poly([[64, 16], [94, 52], [75, 52], [75, 110], [53, 110], [53, 52], [34, 52]].map(([x, y]) => [S * 2 + x, y]), '#fff');
  c.fillStyle = '#c4161c'; c.beginPath(); c.arc(S * 3 + 64, 64, 60, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(S * 3 + 20, 52, 88, 24);
  const t = freeTex(new T.CanvasTexture(cv)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

const tube = (a, b, r, c, s = 5) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), l = d.length(), g = cyl(r, l, 0, 0, 0, c, s); return g.applyMatrix4(new T.Matrix4().compose(A.add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1))); };
const paint = (g, c) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, k = new T.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
// kolo podél osy z; bílá barva = lak, přebarví ho shader
export const bikeCrank = () => { const G = 0x9a9ea1, K = 0x18191b, c = [paint(new T.CylinderGeometry(.09, .09, .008, 14).rotateZ(Math.PI / 2).translate(-.03, 0, 0), G)]; for (const s of [1, -1]) c.push(tube([-.05 * s, 0, 0], [-.09 * s, .17 * s, 0], .009, G), box(.09, .02, .06, -.13 * s, .17 * s, 0, K)); return mergeGeometries(c); };
export const bikeFrame = () => bike(false);
function bike(crank = true) {
  const W = 0xffffff, K = 0x18191b, G = 0x9a9ea1, wheel = z => [paint(new T.TorusGeometry(.335, .02, 5, 20).rotateY(Math.PI / 2).translate(0, .355, z), K), paint(new T.TorusGeometry(.315, .009, 4, 20).rotateY(Math.PI / 2).translate(0, .355, z), G), ...[0, 1, 2, 3].map(i => tube([0, .355 + .31 * Math.sin(i * .785), z + .31 * Math.cos(i * .785)], [0, .355 - .31 * Math.sin(i * .785), z - .31 * Math.cos(i * .785)], .003, G, 3))];
  return mergeGeometries([...wheel(-.53), ...wheel(.53), tube([0, .3, -.06], [0, .86, -.2], .017, W), tube([0, .3, -.06], [0, .78, .34], .02, W), tube([0, .8, -.18], [0, .84, .33], .017, W), tube([0, .3, -.06], [0, .355, -.53], .011, W), tube([0, .8, -.18], [0, .355, -.53], .01, W), tube([0, .93, .31], [0, .7, .38], .02, W), tube([.035, .7, .38], [.035, .355, .53], .012, W), tube([-.035, .7, .38], [-.035, .355, .53], .012, W),
    tube([0, .86, -.2], [0, .96, -.225], .013, G), box(.14, .05, .26, 0, .98, -.23, K), tube([0, .93, .31], [0, 1.02, .29], .013, G), tube([-.29, 1.03, .24], [.29, 1.03, .24], .012, K), ...(crank ? [paint(new T.CylinderGeometry(.09, .09, .008, 12).rotateZ(Math.PI / 2).translate(.03, .3, -.06), G), tube([.05, .3, -.06], [.09, .17, 0], .009, G), box(.09, .02, .06, .12, .165, 0, K)] : [])]);
}

export class Props {
  constructor() { this.group = new T.Group(); this.season = new T.Group(); }
  // staví se po částech až po spuštění, aby nezdržovala načtení; rest() pustí mezi nimi ke slovu kreslení
  async build({D, net, zat, patch, std, cells, tr, gs, half, solid, places, parked, mobile, rest}) {
    const G = this.group, k = mobile ? .6 : 1, // výška povrchu nad terénem: chodník s obrubníkem (stejné pravidlo jako v ground.js), pěší cesta, jinak zem
      walkway = r => r[1] > 1 && r[1] < 8 && (r[7] || (r[1] == 6 || r[1] < 5) && !r[9]), lift = (x, y) => { const [d, s] = gs.nearest(x, y, walkway); if (s) { const h = half(s.r[1]); if (d > h - .1 && d < h + 2.1 && Math.hypot(x, y) < 2300 && !(Math.abs(x - 16) < 70 && Math.abs(y + 22) < 70)) return .25; } return gs.nearest(x, y, r => r[1] == 9)[0] < 2.5 ? .1 : .05; },
      up = (M, [x, y, a]) => M.makeRotationY(a).setPosition(x, zat(x, y) + lift(x, y), -y);
    const vm = patch(std({vertexColors: true}), {k: 'pr', c: 'xE=diffuseColor.rgb*lampL(.8)*1.2;xR=.6;'});
    // ---------- značky: o = natočení líce proti přijíždějícímu
    const sg = [[], [], [], []], free = (x, y) => { for (const e of tr.near(x, y)) if (tr.proj(e, x, y)[0] < half(e.c) + .25) return false; return !solid(x, y, .2)[2]; };
    const add = (n, e, s, flip) => { let p = null; const i = Math.max(1, e.s.findIndex(v => v >= s)), A = e.p[i - 1] || e.p[0], d = e.d[i - 1] || e.d[0], t = s - e.s[i - 1], X = A[0] + d[0] * t, Y = A[1] + d[1] * t; for (const o of [half(e.c) + .55, half(e.c) + 1.1]) { const x = X + d[1] * o * (flip ? -1 : 1), y = Y - d[0] * o * (flip ? -1 : 1); if (free(x, y)) { p = [x, y, d[2] + (flip ? Math.PI : 0)]; break; } } if (!p || sg[n].some(v => Math.abs(v[0] - p[0]) + Math.abs(v[1] - p[1]) < 5)) return; sg[n].push(p); };
    for (const [x, y] of net.giveway) for (const e of tr.near(x, y)) { const [d, s] = tr.proj(e, x, y); if (d < 1.2 && s > e.L * .5 && e.L - s < 30 && e.stop == null) add(0, e, s); }
    for (const [x, y] of net.crossings) for (const e of tr.near(x, y)) { if (e.c > 7) continue; const [d, s] = tr.proj(e, x, y); if (d < 1 && s > 1 && s < e.L - 1 && e.stop == null) add(1, e, s - 2.6); }
    for (const e of tr.E) if (e.one && e.c > 3 && e.c < 8 && e.L > 25) { const on = f => f.one && f.name == e.name; if (!tr.into[e.from].some(on)) add(2, e, 5); if (!tr.out[e.to].some(on)) add(3, e, e.L - 5, true); }
    const map = signs(), face = [0, 1, 2, 3].map(i => { const g = new T.PlaneGeometry(i == 0 ? .82 : .66, i == 0 ? .82 : .66).rotateY(-Math.PI / 2).translate(-.045, 2.45, 0), u = g.attributes.uv; for (let j = 0; j < 4; j++) u.setX(j, (u.getX(j) + i) / 4); return g; });
    const fm = patch(std({map, side: T.DoubleSide, alphaTest: .5}), {k: 'zn', c: 'if(!gl_FrontFacing)diffuseColor.rgb=vec3(.36,.37,.38);xR=.45;xE=diffuseColor.rgb*(lampL(2.4)*1.3+night*.03);'});
    this.signs = sg.map(l => l.length); const pole = cyl(.032, 2.85, 0, 1.42, 0, 0x8d9396, 7), all = sg.flat(); G.add(tiled(all, pole, vm, cells, 220 * k, up, true, 320)); sg.forEach((l, i) => l.length && G.add(tiled(l, face[i], fm, cells, 260 * k, up, false, 320)));
    await rest();
    // ---------- kanálové vpusti u krajů vozovky (rozmístění odhadem po asi 30 m)
    const gr = []; for (const e of tr.E) if (e.c > 1 && e.c < 8 && e.L > 14 && Math.hypot(e.mx, e.my) < 2600) for (let s = 8 + rnd(e.mx, e.my) * 12; s < e.L - 5; s += 27 + rnd(s, e.mx) * 10) { let i = 1; while (i < e.s.length - 1 && e.s[i] < s) i++; const d = e.d[i - 1], a = e.p[i - 1], t = s - e.s[i - 1], o = half(e.c) - .3, x = a[0] + d[0] * t + d[1] * o, y = a[1] + d[1] * t - d[0] * o; let ok = true; for (const f of tr.near(x, y)) if (f != e && f != e.rev && tr.proj(f, x, y)[0] < half(f.c) + .4) ok = false; if (ok) gr.push([x, y, d[2]]); }
    G.add(tiled(gr, new T.PlaneGeometry(.52, .4).rotateX(-Math.PI / 2), patch(std({polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12}), {k: 'vp', vd: 'varying vec2 vQ;', v: 'vQ=position.xz;', fd: 'varying vec2 vQ;', c: 'float e=max(abs(vQ.x)/.26,abs(vQ.y)/.2),f=step(.84,e),b=step(.5,fract(vQ.x*17.));diffuseColor.rgb=mix(vec3(.012),vec3(.11,.1,.095),max(f,b));xR=.55;xE=diffuseColor.rgb*lampL(0.);'}), cells, 70 * k, (M, [x, y, a]) => M.makeRotationY(a).setPosition(x, zat(x, y) + .26, -y), false, 160));
    await rest();
    // ---------- kola ve stojanech
    const B = []; for (const [x, y, dir] of D.furn.bicycle_parking || []) { let a; if (dir >= 0) a = Math.PI - dir * Math.PI / 180; else { let m = 1e9; a = 0; for (const e of tr.near(x, y)) { const q = tr.proj(e, x, y); if (q[0] < m) { m = q[0]; const p = tr.pos(e, q[1], 0); a = Math.atan2(p[0] - x, -(p[1] - y)); } } } for (const o of [-.8, 0, .8]) for (const s of [.1, -.1]) if (rnd(x + o, y, s) < .27) { const u = o + s; B.push([x + Math.cos(a) * u, y + Math.sin(a) * u, a + (rnd(x, y, o + 3) < .5 ? Math.PI : 0) + (rnd(x, y, o + s) - .5) * .12]); } }
    const bm = patch(std({vertexColors: true, metalness: .1}), {k: 'bk2', vd: 'flat varying float vS;', v: 'vS=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*437.5);', fd: 'flat varying float vS;', c: 'xR=.4;if(diffuseColor.g>.9){vec3 c=vS<.28?vec3(.02):vS<.42?vec3(.35,.02,.02):vS<.56?vec3(.03,.09,.3):vS<.68?vec3(.5,.5,.49):vS<.8?vec3(.03,.16,.1):vS<.9?vec3(.02,.25,.3):vec3(.55,.27,.02);diffuseColor.rgb=c;xR=.25;}xE=diffuseColor.rgb*lampL(.5)*1.2;'});
    this.bikes = B.length; G.add(tiled(B, bike(), bm, cells, 85 * k, up, true, 160));
    await rest();
    // ---------- u podniků: stojan s nabídkou, zeleň a v sezóně zahrádka
    const boards = [], pots = [], tab = [], sun = [], road = (x, y, r) => { for (const e of tr.near(x, y)) if (tr.proj(e, x, y)[0] < half(e.c) + r) return true; return false; }, ped = (x, y) => gs.nearest(x, y, r => r[1] == 9)[0];
    let count = 0; for (const s of places.list) {
      if (++count % 200 == 0) await rest(); const tx = -s.ny, ty = s.nx, h = Math.atan2(s.nx, -s.ny), at = (u, d) => [s.x + tx * u + s.nx * (d - .8), s.y + ty * u + s.ny * (d - .8)], r = rnd(s.x, s.y); if (solid(...at(0, 1.2), .3)[2]) continue;
      if (s.k < 3 && r < (s.k ? .62 : .2)) { const p = at(1.5, .62); if (!road(...p, .5) && !solid(...p, .3)[2]) boards.push([...p, h + (rnd(s.y, s.x) - .5) * .5]); }
      if (r > .45 && r < .8 && s.k != 3) for (const u of [-1.15, 1.15]) { const p = at(u + (s.k ? -.35 : 0), .36); if (!road(...p, .5) && !solid(...p, .25)[2]) pots.push([...p, r * 9]); }
      if (s.k == 1 || s.k == 2) { let n = 0; for (let row = 0; row < 2; row++) for (let i = -2; i < 3 && n < 8; i++) { const p = at(i * 2.1 + (s.k == 1 ? .4 : 0), 2 + row * 2.1); if (road(...p, 3.1) || solid(...p, 1)[2] || ped(...p) < 4.9 || parked(...p) || tab.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.9)) continue; n++; tab.push([...p, h + (rnd(...p) - .5) * .3]); if ((i + 2) % 2 == 0) sun.push([...p, h]); } }
    }
    const chair = (x, z, a) => { const g = mergeGeometries([box(.42, .035, .42, 0, .46, 0, 0x6b4a2c), box(.42, .34, .03, 0, .74, -.2, 0x6b4a2c), ...[[-.18, -.2, .9], [.18, -.2, .9], [-.18, .18, .45], [.18, .18, .45]].map(([x, z, h]) => box(.03, h, .03, x, h / 2, z, 0x2a2b2c))]); return g.rotateY(a).translate(x, 0, z); };
    G.add(this.season); this.season.add(tiled(tab, mergeGeometries([cyl(.36, .03, 0, .74, 0, 0x7a5532, 14), cyl(.03, .72, 0, .37, 0, 0x2a2b2c), cyl(.21, .03, 0, .015, 0, 0x2a2b2c, 10), chair(.62, 0, -Math.PI / 2), chair(-.62, 0, Math.PI / 2), chair(0, -.62, 0), cyl(.035, .1, .08, .8, .05, 0xd8dcdc, 8)]), vm, cells, 150 * k, up, true, 160));
    const cone = new T.ConeGeometry(1.62, .5, 8, 1, true).rotateY(Math.PI / 8).toNonIndexed(); cone.computeVertexNormals(); const um = patch(std({vertexColors: true, side: T.DoubleSide}), {k: 'su', vd: 'flat varying float vS;', v: 'vS=fract(sin(dot(floor(instanceMatrix[3].xz*.12),vec2(12.9,78.2)))*437.5);', fd: 'flat varying float vS;', c: 'if(diffuseColor.r>.9)diffuseColor.rgb=vS<.5?vec3(.55,.5,.4):vS<.75?vec3(.13,.022,.024):vec3(.03,.085,.055);xE=diffuseColor.rgb*(lampL(2.)*1.2);'});
    this.season.add(tiled(sun, mergeGeometries([paint(cone.translate(0, 2.55, 0), 0xffffff), paint(new T.CylinderGeometry(1.62, 1.62, .16, 8, 1, true).rotateY(Math.PI / 8).translate(0, 2.22, 0), 0xffffff), cyl(.025, 2.7, 0, 1.35, 0, 0x7a5532)]), um, cells, 240 * k, up, true, 160));
    const board = mergeGeometries([1, -1].flatMap(s => [box(.6, 1, .03, 0, .5, 0, 0x4a3018).rotateX(s * -.17).translate(0, 0, s * .17), box(.5, .84, .012, 0, .53, s * .017, 0x16201b).rotateX(s * -.17).translate(0, 0, s * .17), ...[.86, .74, .66, .58, .5, .42, .34, .26].map((y, i) => box(i ? .22 + .16 * rnd(i, s) : .26, i ? .014 : .045, .004, i ? -.04 : 0, y, s * .025, i ? 0x9ba39c : 0xe8e4d4).rotateX(s * -.17).translate(0, 0, s * .17))]));
    G.add(tiled(boards, board, vm, cells, 110 * k, up, true, 160));
    const leaf = (r, h, y) => { const g = new T.ConeGeometry(r, h, 9, 5).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], q = .82 + .36 * rnd(v[0].toFixed(3) * 9, v[1].toFixed(3) * 7, v[2].toFixed(3) * 5); p.setXYZ(i, v[0] * q, v[1], v[2] * q); } g.computeVertexNormals(); const n = p.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const s = .6 + .6 * rnd(i / 3 | 0, 2); a.set([.045 * s, .1 * s, .035 * s], i * 3); } g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.translate(0, y, 0); };
    G.add(tiled(pots, mergeGeometries([paint(new T.CylinderGeometry(.22, .16, .42, 12).translate(0, .21, 0), 0x4b4a47), cyl(.19, .02, 0, .41, 0, 0x2a2019, 10), leaf(.25, .95, .87)]), patch(std({vertexColors: true}), {k: 'po', c: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.88),snow*.45*step(.5,ns(vW.xz*14.+vW.y*9.)));xE=diffuseColor.rgb*lampL(.6)*1.2;'}), cells, 120 * k, up, true, 160));
    this.at = {gr, sg, B, boards, pots, tab}; this.n = {drains: gr.length, signs: this.signs, bikes: B.length, boards: boards.length, pots: pots.length, tables: tab.length};
  }
  // zahrádky jen od dubna do října, za tepla, přes den a večer (odhad, ne skutečný stav)
  set(month, temp, hour, rain) { this.season.visible = month > 3 && month < 11 && temp > 11 && hour > 8 && hour < 23 && !rain; }
}
