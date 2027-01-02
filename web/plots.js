// Zahrady rodinných domů podle data/plots.json (tools/build_plots.py): ploty, živé ploty, vjezdy, branky a sloupky. Hranice, druh plotu i vjezdy jsou odhad.
import {pause} from './pace.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {tiled, box} from './street.js';
import {furniture} from './ground.js';
import {PLOTY, stoji} from './lm/u437.js';
import {KOLM} from './okraj444.js';
const dec = l => { let x = 0, y = 0; const o = []; for (let i = 0; i < l.length; i += 2) o.push((x += l[i]) / 10, (y += l[i + 1]) / 10); return o; };
// ploty a živé ploty zahrádkářské kolonie u Litvínovické a U Lučního jezu podél ulic a cest z mapy: vedení i druh jsou odhad
const KOL = [[0,14,60,[-9073,-8400,34,-131]],[2,15,0,[-8994,-8657,43,-69,36,-41]],[0,14,60,[-9180,-8400,61,-238]],[0,14,60,[-9061,-8745,26,-43,48,-54]],[0,14,60,[-7705,-10931,-148,-589]],[0,14,60,[-8147,-8748,295,-682,169,-454]],[0,14,60,[-8903,-8735,29,33,237,302]],[2,15,0,[-8612,-8537,107,137]],[0,14,60,[-10077,-11622,170,-146]],[2,15,0,[-9866,-11803,1276,-1097]],[2,15,0,[-10249,-11559,1617,-1388]],[0,14,60,[-9638,-10475,838,-723]],[2,15,0,[-8758,-11235,187,-161]],[0,14,60,[-9680,-10523,459,-396]],[2,15,0,[-9129,-10999,459,-396]],[2,15,0,[-9071,-9844,-537,-618]],[2,15,0,[-9689,-10555,-700,-806]],[2,15,0,[-9369,-9912,-1169,-1346,-262,-308]],[0,14,60,[-10539,-9913,449,144]],[0,14,60,[-10006,-9742,235,75,84,47]],[2,15,0,[-8162,-8789,-709,-823]],[2,15,0,[-8903,-9649,-148,-172]],[0,14,60,[-9629,-9432,613,578]],[0,14,60,[-9603,-9551,709,670]],[0,14,60,[-8421,-10083,-461,400,-6,6]],[0,14,60,[-8392,-10024,-447,388,-7,8]]];

// ploty do ulice: podezdívka, zděné sloupky a nátěr podle domu, všechno odhad; v datech jdou za sebou branky domu a pak jeho plot, ploty mezi sousedy jsou až na konci
const rnd = n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
export function front(l) {
  const O = [], P = [], nb = ([k, h, s]) => k == 2 && h == 15 || !k && (h == 14 && s == 60 || h == 15 && s == 25); let i = l.length, n = 0, id = '', r = 0, q = 0; while (i && nb(l[i - 1])) i--; O.push(...l.slice(i));
  while (i--) {
    const [k, h, s, p] = l[i], L = p.length == 4 ? Math.hypot(p[2], p[3]) : 99, gate = !k && (Math.abs(L - 12) < 1.2 || Math.abs(L - 31) < 1.2), key = k + '/' + h + '/' + s;
    if (!gate && key != id) { id = key; r = rnd(++n); q = rnd(n + .5) * 4 | 0; } O.push([k, h, !k && s == 90 ? (gate ? 96 : 92) + q : s, p]); if (k || gate || r > .62 || h < 10) continue;
    O.push([1, 3.5, 0, p]); if (r > .36) continue;
    for (let j = 2, x = p[0], y = p[1]; j < p.length; j += 2) { const a = p[j], b = p[j + 1], d = Math.hypot(a, b), m = Math.max(1, Math.round(d / 29)), w = Math.atan2(b, a); if (d > 6) for (let e = j > 2 ? 1 : 0; e <= m; e++) P.push([x + a * e / m, y + b * e / m, w * 100, h + 1.2, r < .14 ? 2 : 1]); x += a; y += b; }
  }
  return [O, P];
}
// schránka a zvonek na sloupku branky, na druhé straně klika; +x je branka, +z ulice
const mailbox = (z, c) => mergeGeometries([box(.27, .33, .11, -.02, 1.02, z + .055, c), box(.3, .025, .14, -.02, 1.195, z + .06, c), box(.2, .022, .006, -.02, 1.12, z + .112, 0x17191a), box(.12, .05, .006, -.02, .99, z + .112, 0xb9b8b0), box(.075, .12, .03, -.02, 1.3, z + .015, 0x9a9da0), box(.022, .022, .01, -.02, 1.28, z + .034, 0x17191a), box(.04, .2, .05, 1.19, .95, .01, 0x3a3d3f), box(.12, .018, .02, 1.13, .99, .055, 0x8f9496)]);

// Rožnov: živé ploty podél ulic tam, kde je vidí letecký snímek i výškopis (poloha a výška), druh je odhad
KOL.push([2,20,0,[-4115,-32190,70,-150,45,-85]],[2,20,0,[-3545,-33385,35,-55,35,-40]],[2,17,0,[-4285,-32830,-155,6,-155,4]],[2,22,0,[-3470,-28465,330,11]],[2,18,0,[-5475,-28553,145,-5,130,-4]],[2,19,0,[-3110,-33856,80,-54]],[2,17,0,[-3130,-29270,125,2]],[2,16,0,[-5655,-26554,185,11]]);

export async function plots(D, F, {zat, patch, std, cells, mobile}) {
  const [fl, fp] = front(D.l), G = await furniture({...F, furn: {}
, barriers: fl.filter(stoji).concat(KOL, PLOTY, KOLM).map(([k, h, s, l]) => [k, h / 10, dec(l), undefined, s / 100])}
, zat, patch, std, cells, mobile);
  const slim = box(.07, 1, .07, 0, .5, 0, 0x4d5250), post = mergeGeometries([box(.3, 1, .3, 0, .5, 0, 0x8d897f), box(.38, .05, .38, 0, 1.02, 0, 0x77736b)]), brick = mergeGeometries([box(.32, 1, .32, 0, .5, 0, 0x7c4a3a), box(.4, .05, .4, 0, 1.02, 0, 0x77736b)]), m = patch(std({vertexColors: true}), {k: 'pp', c: 'float n=ns(vW.xz*3.+vW.y*5.);if(diffuseColor.r>diffuseColor.b*2.5){float w=fwidth(vW.y)*13.,y=fract(vW.y*13.);diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.4*h1(vec2(floor(vW.y*13.),floor((vW.x+vW.z)*4.)))),vec3(.33,.31,.28),step(y,.16)*smoothstep(.5,.15,w));}diffuseColor.rgb*=.75+.4*n;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.88),snow*.7*step(.5,normalize(vNormal).y));xE=diffuseColor.rgb*lampL(1.);'});

  // sloupek plotu, který vyšel vedle sloupku branky nebo souseda, ho nahradí
  const C = new Map(), ky = (x, y) => Math.round(x / 8) * 65536 + Math.round(y / 8), put = q => (C.get(ky(q[0], q[1])) || C.set(ky(q[0], q[1]), []).get(ky(q[0], q[1]))).push(q); D.p.forEach(put);
  const fq = fp.filter(q => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of C.get(ky(q[0] + i * 8, q[1] + j * 8)) || []) if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 7) { p[4] = q[4]; p[3] = Math.max(p[3], q[3]); return false; } put(q); return true; });
  const l = D.p.filter(q => stoji([, , , q])).concat(fq).map(([x, y, a, h, t]) => [x / 10, y / 10, a / 100, h / 10, t]).filter(([x, y]) => !F.road(x, y));
  C.clear(); await pause(); for (const t of [0, 1, 2]) G.add(tiled(l.filter(q => q[4] == t), [slim, post, brick][t], m, cells, mobile ? 90 : 170, (M, [x, y, a, h]) => { M.makeRotationY(a); for (let i = 4; i < 7; i++) M.elements[i] *= h; M.setPosition(x, zat(x, y) - .05, -y); }, !mobile, 160));
  const B = [[], [], []]; for (let i = 0; i + 1 < D.p.length; i += 2) {
    const a = D.p[i], b = D.p[i + 1], d = D.d[i >> 1]?.[1]; if (!d || Math.hypot(a[0] - b[0], a[1] - b[1]) > 20) continue; const o = Math.atan2(d[3], d[2]) - Math.PI / 2, c = Math.cos(o), s = Math.sin(o), q = (a[0] - b[0]) * c + (a[1] - b[1]) * s < 0 ? a : b;   // d vede od branky k domu
    if (!F.road(q[0] / 10, q[1] / 10)) B[i % 3].push([q[0] / 10, q[1] / 10, o, q[4] ? 1 : 0, Math.min(0, q[3] / 10 - 1.42)]);
  }
  for (const i of [0, 1, 2]) for (const t of [0, 1]) G.add(tiled(B[i].filter(q => q[3] == t), mailbox(t ? .155 : .04, [0x8f9496, 0x2b2f33, 0x2f4a36][i]), m, cells, mobile ? 40 : 75, (M, [x, y, a, , dh]) => M.makeRotationY(a).setPosition(x, zat(x, y) - .03 + dh, -y), false, 160));
  return G;
}