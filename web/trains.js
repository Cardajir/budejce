// Vlaky podle ročního jízdního řádu Správy železnic (CIS JŘ), po skutečných kolejích. Který typ vozidla jede, je odhad.
import * as T from 'three';
import {mergeGeometries, mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {part} from './mem.js';
import {Station} from './station.js';
import {Railside} from './railside.js';
export {ROOFS} from './station.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// Druhy vozů, vždy s čelem k +z (čelo vzadu = vůz otočený o 180°). g skupina pro shader: 0 elektrická jednotka, 1 rychlíkový vůz, 2 lokomotiva, 3 Pendolino, 4 motorový vůz.
// L délka přes nárazníky, w půlšířka, y0 spodek skříně, ys konec svislé stěny, H střecha; n nos: [zaoblení do stran, od jaké výšky se sklání, sklon, mocnina, převis dole];
// f 1 stanoviště vpředu, 2 na obou koncích; win [rozteč, půlšířka, střed, půlvýška] oken v rozsahu Z; D dveře [osa, osa, půlšířka]; ws čelní sklo [zdola, nahoru, půlšířka]; hl světla [od osy, výška, poloměr, horní světlo]; bg osy podvozků
const KIND = [
  {g: 0, L: 26.4, w: 1.41, y0: .55, ys: 3.05, H: 3.95, f: 1, n: [.55, 1.25, .62, 1.05, .1], win: [1.7, .74, 2.45, .5], Z: [-12.6, 9.9], D: [5.4, -5.4, .68], ws: [1.95, 3.35, 1.2], hl: [.98, 1.5, .1, 3.5], bg: [8.6, -9.6]},
  {g: 0, L: 26.4, w: 1.41, y0: .55, ys: 3.05, H: 3.95, f: 0, win: [1.7, .74, 2.45, .5], Z: [-12.6, 12.6], D: [5.4, -5.4, .68], bg: [9.5, -9.5]},
  {g: 1, L: 26.4, w: 1.41, y0: .95, ys: 3.05, H: 4.05, f: 0, win: [1.9, .62, 2.5, .45], Z: [-10.9, 10.9], D: [12.1, -12.1, .42], bg: [9.5, -9.5]},
  {g: 2, L: 19, w: 1.47, y0: .75, ys: 3, H: 3.95, f: 2, n: [.4, 1.9, .5, 1, .05], ws: [2.2, 3.25, 1.25], hl: [.95, 1.55, .13, 3.5], D: [7, -7, .32], bg: [4.9, -4.9], m: 1},
  {g: 2, L: 16.8, w: 1.47, y0: .8, ys: 3.05, H: 3.9, f: 2, n: [.16, 2.2, .26, 1, .02], ws: [2.3, 3.2, 1.2], hl: [.98, 1.6, .12, 3.5], D: [6, -6, .32], bg: [4.1, -4.1], m: 0},
  {g: 2, L: 16.5, w: 1.45, y0: .85, ys: 3, H: 3.95, f: 2, n: [.3, 2.2, .3, 1, .0], ws: [2.35, 3.2, 1.2], hl: [.92, 1.6, .13, 3.45], D: [5.9, -5.9, .32], bg: [4.3, -4.3], m: 2},
  {g: 3, L: 27.6, w: 1.41, y0: .75, ys: 2.9, H: 3.75, f: 1, n: [1.7, 1, 1.75, 1.12, .3], win: [1.85, .68, 2.35, .38], Z: [-11.2, 6.5], D: [7.9, -12.3, .42], ws: [1.95, 3.1, 1.05], hl: [.7, 1.35, .12, 9], bg: [7.4, -10]},
  {g: 3, L: 25.9, w: 1.41, y0: .75, ys: 2.9, H: 3.75, f: 0, win: [1.85, .68, 2.35, .38], Z: [-10.9, 10.9], D: [11.9, -11.9, .42], bg: [9.2, -9.2]},
  {g: 4, L: 21.9, w: 1.41, y0: .6, ys: 3, H: 3.9, f: 1, n: [.6, 1.3, .5, 1.1, .15], win: [1.75, .75, 2.4, .5], Z: [-10.6, 7.9], D: [2.6, 2.6, .7], ws: [1.9, 3.35, 1.2], hl: [.95, 1.45, .1, 3.5], bg: [7.2, -9.6]},
  {g: 4, L: 25.2, w: 1.42, y0: .85, ys: 3, H: 3.95, f: 2, n: [.3, 2, .16, 1, .02], win: [1.85, .66, 2.5, .44], Z: [-7.9, 7.9], D: [9.1, -9.1, .5], ws: [2.2, 3.15, 1.15], hl: [.95, 1.5, .1, 3.45], bg: [8.6, -8.6]},
  {g: 4, L: 15, w: 1.42, y0: .75, ys: 2.85, H: 3.6, f: 1, n: [.3, 1.7, .34, 1, .04], win: [1.75, .74, 2.3, .46], Z: [-6.9, 4.8], D: [-1.75, -1.75, .7], ws: [1.8, 3.05, 1.2], hl: [.95, 1.3, .1, 3.25], bg: [4.1, -4.1], ax: 1}
];
const PA = 0, PB = 1, CO = 2, VE = 3, ES = 4, BR = 5, TA = 6, TB = 7, SH = 8, M2 = 9, RG = 10;
// souprava: [druh, otočený]; nátěr: 0 modrobílý ČD, 1 zelenožlutý, 2 tyrkysový, 3 žlutozelený. Přiřazení typu k vlaku je odhad podle trati a dopravce
const rep = (k, n) => Array.from({length: n}, () => [k, 0]);
const PISEK = /Písek/, SHORT = /Dívčice|Zliv|Číčenice|Protivín|Borovany/, DIES = /Kájov|Kubova|Krumlov/;
function consist(t) {
  const c = t[1], ab = t[3] + t[4];
  if (t[2] == 'Pendolino') return [[[TA, 0], ...rep(TB, 5), [TA, 1]], 0];
  if (t[5].startsWith('GW')) return [[[SH, 0], [SH, 1]], 1];
  if (!t[5]) return [[[SH, 0], [SH, 1]], 2];
  if (c == 'R' || c == 'Ex' || c == 'IC' || c == 'EC') return [[[DIES.test(ab) ? BR : c == 'R' ? ES : VE, 0], ...rep(CO, c == 'R' ? 4 : c == 'Ex' ? 3 : 6)], 0];
  if (c == 'Sp') return PISEK.test(ab) ? [[[M2, 0], [M2, 0]], 0] : /Summerau/.test(ab) ? [[[ES, 0], ...rep(CO, 3)], 0] : [[[PA, 0], [PA, 1]], 0];
  if (PISEK.test(ab)) return [[[SH, 0], [SH, 1]], 0];
  if (SHORT.test(ab)) return [[[RG, 0], [RG, 1]], 3];
  return [/Strakonice|Tábor/.test(ab) ? [[PA, 0], [PB, 0], [PA, 1]] : [[PA, 0], [PA, 1]], 0];
}

// ---------- tvary
// em: 0 skříň, 1 podvozek a spodek, 2 zařízení na střeše, 3 čelo, 4 zadní čelo, 5 pryž a měchy, 6 izolátor, 7 kov
const tag = (g, e) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.setAttribute('em', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(e), 1)); return g; };
const bx = (w, h, d, x, y, z, e) => tag(new T.BoxGeometry(w, h, d).translate(x, y, z), e), cy = (r, h, x, y, z, e, s = 10, ax = 'y') => { const g = new T.CylinderGeometry(r, r, h, s); if (ax == 'x') g.rotateZ(Math.PI / 2); if (ax == 'z') g.rotateX(Math.PI / 2); return tag(g.translate(x, y, z), e); };
const rod = (a, b, r, e, s = 5) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), L = d.length(); return tag(new T.CylinderGeometry(r, r, L, s).translate(0, L / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(...a), e); };
const close = G => { const g = mergeVertices(mergeGeometries(G), 1e-3), n = g.attributes.normal, a = new Int8Array(n.count * 4); for (let i = 0; i < n.count; i++) a.set([n.getX(i) * 127, n.getY(i) * 127, n.getZ(i) * 127, 0], i * 4); g.setAttribute('normal', new T.BufferAttribute(a, 4, true)); g.setAttribute('em', new T.BufferAttribute(Uint8Array.from({length: n.count * 4}, (_, i) => i % 4 ? 0 : g.attributes.em.getX(i >> 2)), 4)); return g; };
const ends = K => { const e = K.L / 2; return [e - (K.g == 2 || K == KIND[M2] ? .55 : K.f ? .25 : .3), -(e - (K.f == 2 ? .55 : .3))]; };

function shell(K) {
  const {w, y0, ys, H, n} = K, [e1, e0] = ends(K), YS = [y0, y0 + .12, y0 + .4, 1.5, 1.9, 2.3, 2.7, ys]; for (let i = 1; i <= 6; i++) YS.push(ys + (H - ys) * Math.sin(i / 6 * Math.PI / 2));
  const hw = y => y > ys ? w * Math.pow(Math.max(0, 1 - ((y - ys) / (H - ys)) ** 2.3), 1 / 2.3) : w * (y < y0 + .4 ? .93 + .07 * (y - y0) / .4 : 1);
  const off = (x, y) => n[0] * Math.pow(Math.abs(x) / w, 2.6) + n[2] * Math.pow(Math.max(0, y - n[1]), n[3]) + n[4] * Math.max(0, n[1] - y) + (y > ys ? .5 * Math.pow((y - ys) / (H - ys), 3) : 0);
  const ring = [...YS.map(y => [hw(y), y]), ...[...YS].reverse().slice(1).map(y => [-hw(y), y])], N = ring.length, G = [];
  const face = (cab, z0, s) => (x, y) => z0 - s * (cab ? off(x, y) : 0), F = face(K.f, e1, 1), B = face(K.f == 2, e0, -1), dp = K.f ? K.g == 3 ? [0, .3, .8, 1.6, 2.6, 4, 5.8] : [0, .12, .3, .6, 1, 1.6, 2.4] : [0];
  const zs = [...dp.map(d => (x, y) => Math.min(e1 - d, F(x, y))), ...(K.f == 2 ? [...dp].reverse() : [0]).map(d => (x, y) => Math.max(e0 + d, B(x, y)))], P = [], I = [];
  for (const z of zs) for (const [x, y] of ring) P.push(x, y, z(x, y)); for (let s = 0; s + 1 < zs.length; s++) for (let i = 0; i < N; i++) { const a = s * N + i, c = s * N + (i + 1) % N; I.push(a, a + N, c, c, a + N, c + N); }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); G.push(tag(g, 0));
  for (const [Z, s, em] of [[F, 1, 3], [B, -1, 4]]) { const p = [], q = [], C = 10; YS.forEach(y => { for (let i = 0; i <= C; i++) { const x = hw(y) * Math.sin((i / C - .5) * Math.PI); p.push(x, y, Z(x, y)); } }); for (let j = 0; j + 1 < YS.length; j++) for (let i = 0; i < C; i++) { const a = j * (C + 1) + i, b = a + C + 1; s > 0 ? q.push(a, a + 1, b, b, a + 1, b + 1) : q.push(a, b, a + 1, b, b + 1, a + 1); } g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(q); g.computeVertexNormals(); G.push(tag(g, em)); }
  G.push(bx(2.2, .35, (e1 - e0) * .5, 0, y0 - .08, 0, 1)); return close(G);
}
// zvednutý nebo složený sběrač
const panto = (z, y, up) => { const G = [], hy = 5.37, k = up ? [z - 1.15, (y + hy) / 2 + .05] : [z - 1.2, y + .42]; for (const x of [-.55, .55]) G.push(cy(.07, .28, x, y + .14, z, 6), cy(.07, .28, x, y + .14, z - .9, 6)); G.push(bx(1.3, .07, 1.1, 0, y + .3, z - .45, 7));
  if (up) G.push(rod([0, y + .34, z - .1], [0, k[1], k[0]], .045, 7), rod([-.05, k[1], k[0]], [-.42, hy - .06, z + .1], .025, 7), rod([.05, k[1], k[0]], [.42, hy - .06, z + .1], .025, 7), bx(1.1, .04, .32, 0, hy - .06, z + .1, 7)); else G.push(rod([0, y + .36, z], [0, y + .42, k[0]], .045, 7), rod([-.4, y + .5, z], [0, y + .42, k[0]], .025, 7), rod([.4, y + .5, z], [0, y + .42, k[0]], .025, 7));
  const h = up ? hy : y + .55, zz = up ? z + .1 : z; for (const d of [-.14, .14]) G.push(bx(1.05, .035, .05, 0, h, zz + d, 1)); for (const s of [-1, 1]) for (const d of [-.14, .14]) G.push(rod([s * .52, h, zz + d], [s * .82, h - .2, zz + d], .015, 7)); return G; };
// podrobnosti pro pohled zblízka: zařízení pod skříní a na střeše, spřáhla, měchy, schůdky, zrcátka, stěrače
function detail(K, j) {
  const G = [], [e1, e0] = ends(K), {H, y0, w} = K, sgn = [1, -1], Lb = e1 - e0;
  const buffers = (z, s) => { for (const x of [-.875, .875]) G.push(cy(.1, .38, x, 1.06, z + s * .19, 1, 8, 'z'), cy(.23, .05, x, 1.06, z + s * .4, 1, 14, 'z')); G.push(bx(.16, .22, .36, 0, 1.02, z + s * .16, 1), rod([-.35, .95, z + s * .06], [-.42, .55, z + s * .16], .025, 5), rod([.35, .95, z + s * .06], [.42, .55, z + s * .16], .025, 5), bx(2.3, .18, .12, 0, .52, z - s * .1, 1)); };
  const bellow = (z, s) => { for (let i = 0; i < 3; i++) G.push(bx(1.42 - .1 * (i % 2), 2.35 - .1 * (i % 2), .11, 0, 2.3, z + s * (.05 + i * .1), 5)); G.push(bx(.25, .2, .4, 0, .95, z + s * .1, 1)); };
  if (K.g == 1) { for (const s of sgn) { buffers(s > 0 ? e1 : e0, s); bellow(s > 0 ? e1 : e0, s); } }
  else if (K.g == 2 || j == M2) { buffers(e1, 1); buffers(e0, -1); }
  else { if (K.f) G.push(bx(.34, .3, .55, 0, .95, e1 + .02, 7), bx(.2, .2, .2, 0, .95, e1 + .32, 1), bx(2, .3, .1, 0, .38, e1 - .55, 1)); else bellow(e1, 1); if (j != M2) bellow(e0, -1); }
  // stupátka u dveří a skříňky pod podlahou, u každého druhu jinak rozmístěné
  if (K.D) for (const z of new Set(K.D.slice(0, 2))) for (const x of sgn) G.push(bx(.16, .05, K.D[2] * 2, x * (w - .02), K.g == 1 ? .72 : y0 - .02, z, 7)); let r = j * 7 + 3; const rn = () => (r = r * 16807 % 2147483647) / 2147483647;
  if (K.g != 2) for (const x of sgn) { let z = K.bg[1] + 2.4; while (z < K.bg[0] - 2.6) { const l = .8 + rn() * 1.7, h = .3 + rn() * .3; G.push(rn() < .3 ? cy(.2, l, x * .95, y0 - .22, z + l / 2, 1, 10, 'z') : bx(.55, h, l, x * .98, y0 - h / 2 + .02, z + l / 2, rn() < .3 ? 7 : 1)); z += l + .25 + rn() * .5; } }
  else G.push(bx(2.2, .55, K.L * .2, 0, .5, 0, 1), ...sgn.flatMap(x => [bx(.5, .35, 1.4, x * 1.05, .75, 0, 7), rod([x * 1.42, .7, e1 - 1.3], [x * 1.42, 2.6, e1 - 1.3], .018, 7), rod([x * 1.42, .7, e0 + 1.3], [x * 1.42, 2.6, e0 + 1.3], .018, 7)]));
  const vent = (z, l, h = .22, W = 1.5) => { G.push(bx(W, h, l, 0, H + h / 2 - .1, z, 2), bx(W * .7, .02, l * .8, 0, H + h - .08, z, 1)); };
  if (j == PA) { vent(6.3, 3.4); G.push(...panto(-1.2, H - .06, 1)); vent(-7.2, 4.2); for (const z of [1.3, 2.3]) G.push(cy(.06, .3, .35, H + .1, z, 6)); }
  if (j == PB) { vent(8, 3.4); vent(1, 2.4); vent(-8, 3.4); }
  if (j == CO) { for (const z of [-11, -4, 3.5, 11]) G.push(cy(.2, .14, .35, H + .02, z, 2, 10)); vent(-8.3, 2.6, .14, 1.3); vent(8.3, 2.6, .14, 1.3); }
  if (K.g == 2) { const el = j != BR; if (el) { G.push(...panto(-K.L * .29, H - .05, 1), ...panto(K.L * .36, H - .05, 0)); for (const z of [-1.6, 0, 1.6]) G.push(cy(.06, .32, .5, H + .1, z, 6)); G.push(rod([.5, H + .27, -K.L * .3], [.5, H + .27, K.L * .3], .025, 7), bx(.5, .35, .7, -.4, H + .1, .4, 7)); vent(0, 2.2, .16, .9); } else { vent(2.6, 2.4, .2, 1.7); G.push(cy(.55, .1, 0, H + .02, -2.6, 1, 16), cy(.55, .1, 0, H + .02, -4, 1, 16), cy(.13, .35, .4, H + .12, .2, 1), cy(.13, .35, -.4, H + .12, .2, 1)); } G.push(cy(.06, .3, -.55, H + .03, K.L * .4, 7, 8, 'z')); }
  if (K.g == 3) { if (!K.f) vent(0, 8, .16); if (j == TB) vent(-8, 3, .16); }
  if (K.g == 4) { vent(K.L * .2, 2.6, .24, 1.6); vent(-K.L * .24, 2.6, .24, 1.6); G.push(cy(.09, .4, .7, H + .02, -.6, 1), cy(.09, .4, -.7, H + .02, -.6, 1)); }
  if (K.f && K.g != 3) for (const s of K.f == 2 ? sgn : [1]) { const e = s > 0 ? e1 : e0, z = y => e - s * (K.n[2] * Math.max(0, y - K.n[1]) + .02 - .05), y1 = K.ws[0] + .03, y2 = y1 + .75; for (const x of [-.55, .55]) G.push(rod([x, y1, z(y1)], [x * .55, y2, z(y2)], .014, 1, 4)); for (const x of sgn) G.push(bx(.16, .42, .1, x * (w + .16), 2.75, e - s * (K.n[0] + 1.05), 1), rod([x * w, 2.9, e - s * (K.n[0] + 1.15)], [x * (w + .16), 2.9, e - s * (K.n[0] + 1.05)], .02, 1, 4)); }
  return close(G);
}
// podvozek: dvojkolí, rám, ložiska, pružiny a brzdy; výška 0 je temeno kolejnice
function bogie(loco) {
  const r = loco ? .6 : .45, a = loco ? 1.4 : 1.25, G = [];
  for (const z of [-a, a]) { G.push(cy(.08, 1.9, 0, r, z, 1, 8, 'x')); for (const x of [-.75, .75]) G.push(cy(r, .12, x, r, z, 1, 18, 'x'), cy(r + .03, .03, x * .92, r, z, 7, 18, 'x'), cy(.16, .16, x * 1.12, r, z, 1, 12, 'x')); for (const x of [-1, 1]) G.push(bx(.24, .3, .36, x * 1.02, r + .02, z, 1), bx(.1, .3, .2, x * .98, r, z + (z > 0 ? -1 : 1) * (r + .1), 1), ...[-.22, .22].map(d => cy(.075, .24, x * 1.02, r + .26, z + d, 1, 8))); }
  for (const x of [-1, 1]) G.push(bx(.16, .2, a * 2 + 1, x * 1.02, r + .4, 0, 1), cy(.17, .34, x * .98, r + .58, .3, 1, 12), cy(.17, .34, x * .98, r + .58, -.3, 1, 12), cy(.06, .6, x * 1.12, r + .3, .75, 7, 8)); G.push(bx(1.9, .22, .6, 0, r + .4, 0, 1)); return close(G);
}

const VARY = 'varying vec3 vP;varying vec3 vN;flat varying float vE;flat varying vec4 vS;flat varying vec3 vC;';
const FN = `${VARY}uniform vec4 tK,tW,tD,tF,tL;uniform vec2 tZ;
 float rb(vec2 p,vec2 h,float r){vec2 d=abs(p)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
 float zw(float z){return (floor(z/tW.x)+.5)*tW.x;}
 // střed okna nejblíž z; 99, když tam okno není
 float wz(float z){float c=zw(z),a=tW.y+tD.z+.1;return c-tW.y<tZ.x||c+tW.y>tZ.y||abs(c-tD.x)<a||abs(c-tD.y)<a?99.:z-c;}
 // vnitřek za sklem: sedadla u obou stěn, protější okna, strop se světly; e je vlastní svit
 vec3 room(vec3 V,out float e){float d=max(abs(V.x),.07);e=0.;vec3 p=vP+V*2.6/d;vec3 c=vec3(.2,.2,.19);float o=step(abs(p.y-tW.z),tW.w)*step(abs(wz(p.z)),tW.y);e=o*(1.-night)*.42;c=mix(c,vec3(.02),o);
  if(p.y>3.15){vec3 q=vP+V*max((3.15-vP.y)/max(V.y,.01),0.);c=vec3(.42,.42,.4);e=step(abs(abs(q.x)-.35),.1)*(.12+night*1.5);}if(p.y<1.2){c=vec3(.05,.05,.055);e=0.;}
  for(int i=0;i<2;i++){vec3 q=vP+V*(i<1?1.95:.32)/d;float s=fract(q.z/.84+(i<1?.3:0.)),k=h1(vec2(floor(q.z/.84+(i<1?.3:0.)),float(i)+3.)),top=2.34-.3*pow(abs(s-.42)/.22,5.);if(s>.2&&s<.64&&q.y<top&&q.y>1.2){c=mix(tK.x<1.5?vec3(.03,.075,.2):vec3(.05,.09,.16),vec3(.16,.17,.18),step(top-.17,q.y))*(i<1?.6:1.)*(.85+.3*k);e=0.;}}
  return c;}`;
const COL = `float y=vP.y,z=vP.z,ax=abs(vP.x),G=tK.x,E=tK.y,LV=vS.z,w=length(fwidth(vP))*.6+.003,nr=smoothstep(.05,.012,w),gl=0.,li=0.,e=0.;vec3 c,lc=vec3(1.),K=vec3(.012,.013,.016),W=vec3(.66,.68,.69),B=vec3(.012,.045,.19),C=vec3(.035,.27,.56);xR=.3;
 if(LV>.5&&LV<1.5){B=vec3(.05,.2,.06);C=vec3(.1,.36,.1);W=vec3(.72,.62,.12);}else if(LV>1.5&&LV<2.5){B=vec3(.0,.2,.26);C=vec3(.0,.42,.5);W=vec3(.68,.67,.6);}else if(LV>2.5){B=vec3(.2,.22,.23);C=vec3(.46,.56,.05);W=vec3(.66,.67,.64);}
 float ns1=ns(vec2(z*1.3,y*4.)+vS.w*7.);
 if(vE>6.5){c=vec3(.27,.265,.26);xR=.38;}else if(vE>5.5){c=vec3(.075,.032,.022);xR=.3;}else if(vE>4.5){c=vec3(.022);xR=.8;}
 else if(vE>1.5&&vE<2.5){c=vec3(.3,.31,.32)*(.8+.3*ns(vP.xz*2.));xR=.6;}
 else if(vE>.5&&vE<1.5){c=mix(vec3(.03,.029,.028),vec3(.075,.055,.04),.5*ns(vP.zy*3.));xR=.8;}
 else{
  bool face=vE>2.5,sd=!face&&abs(vN.x)>.45;float fr=vE<3.5?1.:-1.,cab=fr>0.?tK.z:step(1.5,tK.z);
  // nátěr
  c=G<.5||G>3.5?mix(B,mix(C,W,smoothstep(1.92-w,1.92+w,y)),smoothstep(1.02-w,1.02+w,y)):G<1.5?mix(B,W,smoothstep(1.66-w,1.66+w,y)):G<2.5?mix(B,C,smoothstep(1.42-w,1.42+w,y)):mix(W,B,smoothstep(1.5+w,1.5-w,y)*.0);
  if(G>.5&&G<1.5)c=mix(c,C,smoothstep(.13+w,.13-w,abs(y-1.66)));if(G>1.5&&G<2.5)c=mix(c,W,smoothstep(.05+w,.05-w,abs(y-1.42)));if(G>2.5&&G<3.5){c=mix(c,C,smoothstep(.2+w,.2-w,abs(y-1.42)));c=mix(c,B,smoothstep(.07+w,.07-w,abs(y-1.12)));}
  if(!face&&!sd&&y>2.9){c=vec3(.31,.32,.325)*(.82+.25*ns(vP.xz*vec2(3.,.6)));c*=1.-.18*smoothstep(.46,.49,abs(fract(z/1.2)-.5))*nr;xR=.6;}
  if(sd){
   vec3 V=normalize(vP-vC);float u=99.;
   if(tW.x>0.){u=wz(z);float ins=step(tZ.x,z)*step(z,tZ.y);if(G<.5||G>2.5&&G<3.5||G>3.5&&E<12.&&LV<2.5)c=mix(c,K,smoothstep(tW.w+.09+w,tW.w+.09-w,abs(y-tW.z))*ins);
    float s=rb(vec2(u,y-tW.z),tW.yw,.09);if(u<90.){c=mix(c,K,smoothstep(.045+w,.045-w,s));gl=smoothstep(w,-w,s);if(G>.5&&G<1.5||E>12.&&G>3.5)gl*=1.-smoothstep(.022+w,.022-w,abs(y-tW.z-tW.w*.45));}}
   // dveře: spáry, okno, madlo
   float dz=min(abs(z-tD.x),abs(z-tD.y)),dy0=tF.w+.06,dh=(3.02-dy0)*.5,ds=rb(vec2(dz,y-dy0-dh),vec2(tD.z,dh),.05);bool in2=ds<0.;
   if(ds<.03){if(G<1.5||G>2.5)c=mix(c,G<.5||G>3.5?mix(C,W,.55):G<1.5?C:mix(W,B,.12),smoothstep(w,-w,ds));bool dbl=tD.z>.55;float dc=dbl?abs(dz-tD.z*.5):dz,wh=dbl?tD.z*.5-.12:tD.z-.15,yt=G>1.5&&G<2.5?2.7:2.35,yh=G>1.5&&G<2.5?.32:.62;float q=rb(vec2(dc,y-yt),vec2(wh,yh),.07);c=mix(c,K,smoothstep(.035+w,.035-w,q));gl=max(gl,smoothstep(w,-w,q));c*=1.-.75*smoothstep(.014+w,.004,abs(ds))*(1.-gl);if(dbl)c*=1.-.8*smoothstep(.012+w,.004,dz)*nr;c=mix(c,vec3(.6,.5,.05),step(abs(dc-wh-.05),.012)*step(abs(y-1.65),.22)*nr);}
   // boční okno stanoviště
   if(tK.z>.5){float q=(tK.z>1.5?E-abs(z):E-z)-(G>2.5&&G<3.5?4.6:G>1.5&&G<2.5?1.35:1.85),s=rb(vec2(q,y-2.6),vec2(G>1.5&&G<2.5?.3:.42,.36),.08);c=mix(c,K,smoothstep(.04+w,.04-w,s));gl=max(gl,smoothstep(w,-w,s));if(G<.5||G>3.5){float z2=tK.z>1.5?abs(z):z;c=mix(c,mix(B,C,step(1.02,y)),smoothstep(-.05,.05,z2-tZ.y-.35+(y-2.)*.45)*(1.-gl)*step(.04,s));}}
   if(G>1.5&&G<2.5){ // strojovna: žaluzie a prolisy
    float az=abs(z),mz=tD.x-.7;if(az<mz){float q=mod(z+.7,1.4)-.7,s=rb(vec2(q,y-(tK.w>1.5?2.35:2.62)),vec2(.56,tK.w>1.5?.55:.27),.04);float on=tK.w>.5&&tK.w<1.5?step(mz-2.9,az):1.;c=mix(c,mix(vec3(.05),vec3(.13),step(.45,fract(y*17.))*nr+.4*(1.-nr)),smoothstep(w,-w,s)*on);c*=1.-.6*smoothstep(.02+w,.004,abs(s))*on;if(tK.w<.5)c*=1.-.28*smoothstep(.3,.5,abs(fract((y-.9)/.19)-.5))*step(y,1.95)*step(.95,y)*nr;}}
   // spáry plechů a prach od kol
   c*=1.-.22*smoothstep(.492,.499,abs(fract(z/3.4+.25)-.5))*nr*(1.-gl);
   c=mix(c,vec3(.16,.13,.1),(1.-smoothstep(tF.w,1.5,y))*(.18+.35*ns1)*(1.-gl));
   if(gl>0.&&tW.x>0.){vec3 r=room(V,e);c=mix(c,r*.75,gl);e*=gl*step(-1.,vS.w);xE=r*night*gl*step(-1.,vS.w)*vec3(1.,.93,.8)*.85;}else c=mix(c,vec3(.02,.022,.026),gl);
  }else if(face){
   if(cab>.5){vec2 p=vec2(vP.x,y);float ym=(tF.x+tF.y)*.5,hh=(tF.y-tF.x)*.5,s=rb(vec2(p.x,y-ym),vec2(tF.z,hh),.14);
    if(G<.5||G>3.5&&E<12.){c=mix(B,C,smoothstep(1.15-w,1.15+w,y));c=mix(c,W,smoothstep(tF.y+.1-w,tF.y+.1+w,y));c=mix(c,K,smoothstep(.16+w,.16-w,rb(vec2(p.x,y-ym-.06),vec2(tF.z,hh+.05),.18)));}
    else if(G>3.5){c=mix(B,C,smoothstep(1.3-w,1.3+w,y));c=mix(c,W,smoothstep(1.95-w,1.95+w,y));}else if(G<2.5)c=mix(c,W,smoothstep(.09+w,.09-w,abs(y-1.95)));else c=mix(W,C,smoothstep(.22+w,.22-w,abs(y-1.3)));
    c=mix(c,K,smoothstep(.05+w,.05-w,s));gl=smoothstep(w,-w,s);if(G>1.5&&G<2.5&&tK.w!=1.||E>12.&&G>3.5)gl*=smoothstep(.05-w,.05+w,ax);
    // reflektory bílé vpředu, koncová světla červená vzadu
    float L=fr>0.?vS.x:vS.y,a=length(vec2(ax-tL.x,y-tL.y)),b=length(vec2(ax-tL.x+tL.z*2.5,y-tL.y)),t=length(vec2(ax,y-tL.w));c=mix(c,K,max(smoothstep(tL.z+.05+w,tL.z+.05-w,a),smoothstep(tL.z+.02+w,tL.z+.02-w,b)));
    float m=smoothstep(tL.z+w,tL.z-w,a),n=smoothstep(tL.z*.72+w,tL.z*.72-w,b),q=smoothstep(.09+w,.09-w,t);c=mix(c,vec3(.45),max(m,q));c=mix(c,vec3(.2,.012,.01),n);li=L>.5?max(m,q):L<-.5?n:0.;lc=L>0.?vec3(1.,.97,.88):vec3(1.,.035,.02);
    c=mix(c,vec3(.02,.023,.027),gl);if(gl>.5){float se=step(abs(ax-.0),1.);c+=vec3(.03)*smoothstep(.3,.0,y-tF.x)*se;}
   }else if(G>.5&&G<1.5){c=mix(c,vec3(.05),step(ax,.75)*step(y,3.4));float L=fr>0.?vS.x:vS.y,b=length(vec2(ax-1.12,y-1.35));c=mix(c,vec3(.2,.012,.01),smoothstep(.075+w,.075-w,b));li=L<-.5?smoothstep(.075+w,.075-w,b):0.;lc=vec3(1.,.035,.02);}else c=mix(vec3(.06),c,step(.8,ax));
   c=mix(c,vec3(.16,.13,.1),(1.-smoothstep(tF.w,1.4,y))*.4*(1.-gl));
  }
  xR=mix(xR,.05,gl);xS=.16*gl;c*=1.+.0*ns1;
 }
 xE+=c*(1.-gl)*lampL(y)*1.2+e*vec3(.9,.95,1.)*mix(1.,1.2,night)+li*lc*(1.1+night*3.2);diffuseColor.rgb=mix(c,vec3(.86,.89,.93),snow*.6*step(.6,vN.y)*step(vE,2.5));`;

const Q = new T.Quaternion(), EU = new T.Euler(), M = new T.Matrix4(), V = new T.Vector3(), ONE = new T.Vector3(1, 1, 1);
export class Trains {
  constructor(D, zat, patch, std, cells, o = {}) {
    this.D = D; this.zat = zat; this.t0 = Date.parse(D.start); this.live = []; this.group = new T.Group(); this.sta = null; this.near = 480 * (o.half || 1);
    this.P = D.paths.map(a => { const p = [], s = [0]; for (let i = 0; i < a.length; i += 2) p.push([a[i], a[i + 1]]); for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return {p, s, L: s[s.length - 1]}; });
    const add = (g, mat, cap) => { const m = new T.InstancedMesh(g, mat, cap); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; this.group.add(m); return m; }, v4 = a => ({value: new T.Vector4(...a)});
    const mat = K => patch(std({side: T.DoubleSide}), {k: 'tr', u2: {tK: v4([K.g, ends(K)[0], K.f, K.m ?? 0]), tW: v4(K.win || [0, 0, 0, 0]), tD: v4([...K.D, 0]), tF: v4([...(K.ws || [9, 9.5, 1]), K.y0]), tL: v4(K.hl || [9, 9, .1, 9]), tZ: {value: new T.Vector2(...(K.Z || [0, 0]))}}, vd: 'attribute float em;attribute vec4 st;' + VARY, v: 'vP=position;vN=normal;vE=em;\n#ifdef USE_INSTANCING\nvS=st;vC=(cameraPosition-instanceMatrix[3].xyz)*mat3(instanceMatrix);\n#endif\n', fd: FN, c: COL});
    this.m = KIND.map((K, j) => { const cap = j == CO ? 90 : 40, g = shell(K), a = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4), t = mat(K); g.setAttribute('st', a); return {m: add(g, t, cap), d: null, t, K, a, L: K.L, cap}; });
    this.mk = j => { const k = this.m[j]; k.d ??= add(detail(k.K, j), k.t, k.cap); return k.d; }; this.bg = [0, 1].map(l => { const m = add(bogie(l), this.m[l ? ES : CO].t, 160); return m; });
    // odstavené jednotky a stroje (odhad), stojí mimo koleje, po kterých jezdí vlaky z řádu
    this.park = (o.side?.u || []).map(([p, k]) => { const l = Math.hypot(p[4] - p[0], p[5] - p[1]), e = [(p[4] - p[0]) / l, (p[5] - p[1]) / l], a = [p[0] - e[0] * 20, p[1] - e[1] * 20], q = {p: [a, [p[0], p[1]], [p[2], p[3]], [p[4], p[5]], [p[4] + e[0] * 20, p[5] + e[1] * 20]], s: [0, 20]}; for (let i = 2; i < 5; i++) q.s.push(q.s[i - 1] + Math.hypot(q.p[i][0] - q.p[i - 1][0], q.p[i][1] - q.p[i - 1][1])); q.L = q.s[4]; const C = k ? [[BR, 0]] : [[PA, 0], [PA, 1]]; return {C, lv: 0, q, d: q.L / 2, len: C.reduce((s, [j]) => s + KIND[j].L, 0), fix: 1}; });
    // nástupiště, vedení a návěstidla se stáhnou a postaví až potom
    if (o.tracks) fetch('data/station.json').then(r => r.json()).then(S => { this.sta = new Station(S, {zat, patch, std, cells, ...o}); this.group.add(this.sta.group); if (o.side) { this.side = new Railside(o.side, {zat, patch, std, cells, P: this.P, mat: this.sta.mat, tr: o.tr, zup: o.zup, half: o.half}); this.group.add(this.side.group); } }).catch(e => console.warn('nádraží', e.message));
  }
  track(x, y) { return !!this.sta?.track(x, y); }
  // zavřené přejezdy jako překážky pro auta
  block() { return this.side?.block() || []; }
  // výška, na které stojí chodec na nástupišti; null mimo
  plat(x, y) { const h = this.sta?.top(x, y); return h == null ? null : h - .12; }
  runs(t, i) { return i >= 0 && i < 364 && parseInt(this.D.cal[t[7]][i >> 2], 16) >> (i & 3) & 1; }
  index(p, add) { return Math.round((Date.UTC(p.y, p.m - 1, p.d) - this.t0) / 864e5) + add; }
  at(q, d) { const s = q.s; let a = 0, b = s.length - 1; while (b - a > 1) { const m = a + b >> 1; s[m] <= d ? a = m : b = m; } const t = (d - s[a]) / ((s[b] - s[a]) || 1), u = q.p[a], v = q.p[b]; return [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; }
  // poloha středu soupravy na trase v čase e (sekundy dne), null mimo mapu
  where(t, e) {
    const A = t[9], q = this.P[t[8]], ib = t[10], B = A[ib]; let d, v = 0, stand = 0; const F = A[0], Z = A[A.length - 1];
    if (!t[11] && e < B[2]) { if (e < B[2] - 540) return null; return {d: B[0], v: 0, stand: 1}; } if (!t[12] && e > B[1]) { if (e > B[1] + 240) return null; return {d: B[0], v: 0, stand: 1}; }
    const sp = (a, b) => (b[0] - a[0]) / Math.max(20, b[1] - a[2]); if (e < F[1]) { const w = Math.max(14, sp(F, A[1]) * 1.05); if (F[3]) { const a = .45, tb = w / a, x = F[1] - e; d = F[0] - (x < tb ? a * x * x / 2 : w * tb / 2 + w * (x - tb)); } else d = F[0] - w * (F[1] - e); v = w; if (d < -120) return null; }
    else if (e > Z[2]) { const w = Math.max(14, sp(A[A.length - 2], Z) * 1.05), x = e - Z[2]; if (Z[3]) { const a = .45, tb = w / a; d = Z[0] + (x < tb ? a * x * x / 2 : w * tb / 2 + w * (x - tb)); } else d = Z[0] + w * x; v = w; if (d > q.L + 120) return null; }
    else for (let i = 0; i < A.length; i++) { if (e <= A[i][2]) { if (e >= A[i][1]) { d = A[i][0]; if (A[i][3]) stand = 1; else v = 10; break; } const a = A[i - 1], b = A[i], Tt = b[1] - a[2], x = (e - a[2]) / Tt, D = b[0] - a[0], r0 = a[3] ? Math.min(.42, 45 / Tt) : 0, r1 = b[3] ? Math.min(.42, 45 / Tt) : 0, V = 1 / (1 - r0 / 2 - r1 / 2), g = x < r0 ? V * x * x / (2 * r0) : x > 1 - r1 ? 1 - V * (1 - x) ** 2 / (2 * r1) : V * (x - r0 / 2); d = a[0] + D * g; v = D / Tt; break; } }
    return {d, v, stand};
  }
  update(p, cx, cz) {
    const o = []; for (const [add, ds] of [[0, 0], [-1, 86400]]) { const i = this.index(p, add); for (const t of this.D.trains) { const e = p.s + ds, A = t[9]; if (e < A[0][1] - 900 || e > A[A.length - 1][2] + 900 || !this.runs(t, i)) continue; const w = this.where(t, e); if (w && w.d != null) o.push({id: 'v' + t[0] + t[11] + t[12] + add, t, e, ...w, train: 1}); } }
    this.live = o; for (const k of this.m) { k.m.count = 0; if (k.d) k.d.count = 0; } for (const b of this.bg) b.count = 0;
    const car = (x, y, z, a, sl) => M.compose(V.set(x, z, -y), Q.setFromEuler(EU.set(sl, a + Math.PI / 2, 0, 'YXZ')), ONE);
    for (const b of o) { const q = this.P[b.t[8]], [C, lv] = consist(b.t), len = C.reduce((a, [k]) => a + this.m[k].L, 0); b.len = len; [b.x, b.y] = this.at(q, clamp(b.d, 0, q.L)); const hh = this.at(q, clamp(b.d + 5, 0, q.L)); b.h = Math.atan2(hh[1] - b.y, hh[0] - b.x); b.C = C; b.lv = lv; }
    // když na stejné koleji ještě stojí přijíždějící souprava a už se chystá další vlak, kreslí se jen jedna (v řádu je to obvykle tatáž)
    const pr = b => b.stand ? b.t[11] && !b.t[12] ? 1 : 0 : 2, off = b => b.stand && o.some(c => c != b && c.t[6] == b.t[6] && Math.hypot(c.x - b.x, c.y - b.y) < (b.len + c.len) / 2 && (pr(c) > pr(b) || pr(c) == pr(b) && c.id < b.id));
    for (const b of o.concat(this.park)) { if (!b.fix && off(b)) continue; const {C, lv} = b, q = b.q || this.P[b.t[8]]; let f = b.d + b.len / 2;
      C.forEach(([k, fl], i) => { const T1 = this.m[k], K = T1.K, c = f - K.L / 2, s = fl ? -1 : 1; f -= K.L; if (c < 8 || c > q.L - 8) return; const on = d => this.at(q, clamp(d, 0, q.L)), A = on(c + K.bg[0] * s), B = on(c + K.bg[1] * s), t = K.bg[0] / (K.bg[0] - K.bg[1]), x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t, D = Math.hypot(x - cx, y + cz); if (D > 4200 || this.occ?.gone(x, -y, 16, this.zat(x, y), 5.5) || T1.m.count >= T1.cap) return;
        const a = Math.atan2(A[1] - B[1], A[0] - B[0]), za = this.zat(...A.slice(0, 2), a), zb = this.zat(...B.slice(0, 2), a), sl = -Math.atan((za - zb) / (Math.hypot(A[0] - B[0], A[1] - B[1]) || 1)), head = !i && !b.fix ? 1 : 0, tail = i == C.length - 1 && !b.fix ? -1 : 0;
        T1.a.setXYZW(T1.m.count, fl ? tail : head, fl ? head : tail, lv, b.fix ? -9 : i); T1.m.setMatrixAt(T1.m.count++, car(x, y, za + (zb - za) * t + .33, a, sl)); if (D > this.near) return; const d = this.mk(k); d.setMatrixAt(d.count++, M);
        if (D > this.near * .65) return; const g = this.bg[K.g == 2 ? 1 : 0]; [[A, za, K.bg[0]], [B, zb, K.bg[1]]].forEach(([P, h, z]) => { if (g.count >= 160) return; const u = on(c + z * s + 1.2), v = on(c + z * s - 1.2); g.setMatrixAt(g.count++, car(P[0], P[1], h + .33, Math.atan2(u[1] - v[1], u[0] - v[0]), sl * s)); }); }); }
    const up = m => { if (m) m.visible = m.count > 0; if (m && m.count) { part(m.instanceMatrix, m.count); } }; for (const k of this.m) { up(k.m); up(k.d); if (k.m.count) part(k.a, k.m.count); } this.bg.forEach(up);
    this.side?.update(p, cx, cz, o, (t, e) => this.where(t, e)); this.sta?.board(p, (q, n) => this.next(q, n), cx, cz); return o;
  }
  // odjezdy z hlavního nádraží
  next(p, n = 8) { const o = [], m = p.s; for (const [a, ds] of [[-1, -86400], [0, 0], [1, 86400]]) { const i = this.index(p, a); for (const t of this.D.trains) if (t[12] && this.runs(t, i)) { const z = t[9][t[10]][2] + ds; if (z >= m - 20 && z < m + 36000) o.push([z / 60, t]); } } return o.sort((a, b) => a[0] - b[0]).slice(0, n); }
}
