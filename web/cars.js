// Osobní auta: 30 nejprodávanějších modelů v ČR ve skutečných rozměrech. Karoserie je vlastní, bez log výrobců.
import {pause} from './pace.js';
import {freeGeo, part, nor4, half} from './mem.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// délka, šířka, výška, rozvor, karoserie, přední světla, maska, zadní světla, prodeje 2025 (Cebia)
const C = (name, L, W, H, wb, body, fl, gr, rl, n, o) => ({name, L, W, H, wb, body, fl, gr, rl, n, ...o});
export const CARS = [
  C('Škoda Octavia Combi', 4.69, 1.83, 1.47, 2.69, 'wagon', 0, 0, 0, 18330), C('Škoda Kamiq', 4.24, 1.79, 1.53, 2.65, 'suv', 1, 0, 0, 11550),
  C('Škoda Karoq', 4.39, 1.84, 1.6, 2.64, 'suv', 0, 0, 0, 11454), C('Škoda Kodiaq', 4.76, 1.86, 1.66, 2.79, 'suv', 1, 0, 0, 10854, {r1: .075, db: .085, dt: .12, rr: .965}),
  C('Škoda Fabia', 4.11, 1.78, 1.46, 2.55, 'hatch', 0, 0, 0, 10117), C('Škoda Scala', 4.36, 1.79, 1.47, 2.65, 'hatchL', 0, 0, 0, 9536),
  C('Hyundai i30', 4.34, 1.8, 1.46, 2.65, 'wagon', 0, 1, 2, 8031), C('Škoda Superb Combi', 4.9, 1.85, 1.48, 2.84, 'wagon', 0, 0, 0, 6620),
  C('Toyota Corolla TS', 4.65, 1.79, 1.44, 2.7, 'wagon', 0, 3, 1, 6465), C('Hyundai Tucson', 4.51, 1.87, 1.65, 2.68, 'suv', 2, 3, 1, 5964),
  C('Kia Ceed', 4.31, 1.8, 1.45, 2.65, 'hatch', 0, 1, 2, 5564), C('Dacia Duster', 4.34, 1.81, 1.66, 2.66, 'box', 3, 1, 2, 4282),
  C('MG ZS', 4.43, 1.82, 1.64, 2.61, 'suv', 0, 3, 2, 3188), C('Volkswagen Golf', 4.28, 1.79, 1.49, 2.62, 'hatch', 0, 2, 2, 3082, {db: .2, dt: .23}),
  C('Škoda Elroq', 4.49, 1.88, 1.63, 2.77, 'suv', 1, 2, 1, 2872, {t1: .76, r0: .6}), C('Toyota RAV4', 4.6, 1.86, 1.69, 2.69, 'box', 0, 3, 2, 2863),
  C('Dacia Jogger', 4.55, 1.78, 1.63, 2.9, 'mpv', 3, 1, 2, 2580), C('Volkswagen Tiguan', 4.54, 1.84, 1.64, 2.68, 'suv', 0, 2, 1, 2432),
  C('Škoda Enyaq', 4.65, 1.88, 1.62, 2.77, 'suv', 0, 0, 0, 2386, {t1: .765, r0: .6, rr: .92}), C('Hyundai i20', 4.04, 1.78, 1.45, 2.58, 'hatch', 0, 3, 1, 2367),
  C('Dacia Sandero', 4.09, 1.85, 1.5, 2.6, 'hatch', 3, 1, 2, 2346), C('Kia Sportage', 4.52, 1.87, 1.65, 2.68, 'suv', 2, 3, 1, 2345),
  C('Dacia Bigster', 4.57, 1.81, 1.71, 2.7, 'box', 3, 1, 2, 2233), C('Renault Captur', 4.23, 1.8, 1.58, 2.64, 'suv', 2, 1, 0, 2055),
  C('Renault Clio', 4.05, 1.8, 1.44, 2.58, 'hatch', 2, 1, 0, 1977), C('Toyota C-HR', 4.36, 1.83, 1.56, 2.64, 'coupe', 2, 2, 1, 1922),
  C('Ford Kuga', 4.61, 1.88, 1.67, 2.71, 'suv', 0, 3, 2, 1864), C('Peugeot 2008', 4.3, 1.77, 1.55, 2.61, 'suv', 2, 3, 1, 1801),
  C('Toyota Yaris Cross', 4.18, 1.77, 1.6, 2.56, 'suv', 0, 3, 1, 1735), C('Ford Tourneo Custom', 5.05, 2.03, 1.98, 3.1, 'van', 0, 3, 4, 1578),
  // starší vozy a dodávky: podíl mezi auty na ulici je odhad
  C('Škoda Octavia II', 4.57, 1.77, 1.46, 2.58, 'sedan', 4, 0, 3, 13000), C('Škoda Fabia I', 3.96, 1.65, 1.45, 2.46, 'hatch', 4, 0, 3, 9000, {nose: .54, zo: .02}),
  C('Ford Transit Custom', 5.05, 2.0, 1.98, 3.1, 'van', 4, 3, 4, 3600, {panel: 1}), C('Citroën Berlingo Van', 4.4, 1.85, 1.82, 2.78, 'van', 4, 1, 4, 3200, {panel: 1, t1: .8, r0: .61, nose: .52}),
  C('Fiat Ducato', 5.41, 2.05, 2.52, 3.45, 'van', 4, 1, 4, 3000, {panel: 1, belt: .54, cowl: .57, nose: .44, zo: .03}),
  // skříňová dodávka: kabina, nízký rám a za ní skříň
  C('Renault Master skříň', 6.2, 2.03, 2.28, 3.9, 'van', 4, 1, 4, 1300, {panel: 2, belt: .57, cowl: .6, nose: .47, zo: .2, r1: .54, t0: .53, r0: .7, t1: .868, deck: .4})
];
// od zádi podle délky: patka zadního skla, konec a začátek střechy, patka čelního skla; podle výšky vozu: boky, kapota u skla, příď, záď, konec střechy;
// konec bočních oken dole a nahoře, šířka střechy k šířce vozu, posun náprav dopředu (m)
const BK = ['t0', 'r1', 'r0', 't1', 'belt', 'cowl', 'nose', 'deck', 'rr', 'db', 'dt', 'rw', 'zo'], BODY = {
  hatch: [.03, .11, .555, .728, .625, .665, .515, .665, .935, .165, .205, .66, -.03], hatchL: [.025, .12, .56, .73, .625, .665, .51, .66, .92, .14, .19, .66, .05],
  wagon: [.02, .085, .565, .73, .62, .665, .515, .66, .95, .08, .115, .66, .1], sedan: [.105, .33, .585, .732, .625, .665, .52, .69, .93, .235, .29, .66, .07],
  suv: [.02, .1, .57, .728, .625, .665, .555, .65, .95, .125, .165, .69, .04], box: [.015, .065, .585, .73, .63, .675, .585, .64, .97, .09, .115, .74, 0],
  coupe: [.03, .2, .57, .74, .65, .67, .535, .69, .9, .2, .25, .66, .04], mpv: [.015, .055, .585, .745, .605, .65, .52, .62, .97, .07, .09, .72, 0], van: [.01, .035, .68, .85, .57, .605, .47, .56, .99, .05, .06, .82, .05]
};
for (const c of CARS) BODY[c.body].forEach((v, i) => c[BK[i]] ??= v);
const PAINT = [[0xd2d3d1, 21], [0x62676b, 19], [0x15171a, 16], [0xa9adb0, 17], [0x233f68, 10], [0x86181c, 7], [0x36424c, 4], [0x24402f, 3], [0xa89f8c, 1.5], [0xb04a18, .7], [0x1c5fa8, 1.6]];
const pick = (list, w, r) => { let s = 0; for (const x of list) s += w(x); r *= s; for (let i = 0; i < list.length; i++) if ((r -= w(list[i])) <= 0) return i; return 0; };
export const carModel = r => pick(CARS, c => c.n, r), carPaint = r => PAINT[pick(PAINT, p => p[1], r)][0];


const {lerp, clamp, smoothstep} = T.MathUtils, sst = (a, b, x) => smoothstep(x, a, b);
const wheelR = c => c.H > 1.75 || c.body == 'suv' || c.body == 'box' ? .35 : .32;

// Karoserie je síť příčných řezů. Atribut q nese polohu před zaoblením přídě a zádi a výšku v řezu (0 práh, 1 bok, 2 hrana střechy, 3 osa vozu),
// podle něj shader kreslí skla, světla a spáry. lod: 0 zblízka, 1 střední, 2 daleko
function carGeo(c, lod) {
  const Z = k => (k - .5) * c.L, HW = c.W / 2, gc = c.body == 'suv' || c.body == 'box' ? .25 : .19, E = c.L / 2, wr = wheelR(c), Ra = wr + .06, wz = c.wb / 2, zo = c.zo;
  const zt = Z(c.t0), zr1 = Z(c.r1), zr0 = Z(c.r0), zc = Z(c.t1), belt = c.H * c.belt, cowl = c.H * c.cowl, nose = c.H * c.nose, deck = c.H * c.deck, zp = lerp(zr0, zr1, .28);
  const top = z => {
    if (z <= zt) return lerp(deck * .97, deck, sst(-E, zt, z));
    if (z < zr1) return lerp(deck, c.H * c.rr, Math.pow((z - zt) / (zr1 - zt), .86));
    if (z <= zr0) return z > zp ? c.H * (1 - .03 * ((z - zp) / (zr0 - zp)) ** 2) : c.H * (1 - (1 - c.rr) * ((z - zp) / (zr1 - zp)) ** 2);
    if (z < zc) return lerp(c.H * .97, cowl, Math.pow((z - zr0) / (zc - zr0), 1.1));
    return lerp(cowl, nose, Math.pow((z - zc) / (E - zc), 2.1));
  };
  const arch = z => { const d = Math.min(Math.abs(z - zo - wz), Math.abs(z - zo + wz)); return lod < 2 && d < Ra ? wr + Math.sqrt(Ra * Ra - d * d) : 0; };
  let zs = [-E, -E + .06, -E + .18, zt, (zt + zr1) / 2, zr1, (zr1 + zr0) / 2, zr0, zr0 + (zc - zr0) * .33, zr0 + (zc - zr0) * .67, zc, zc + .1, (zc + E) / 2, E - .4, E - .2, E - .07, E];
  if (lod < 2) for (const w of [-wz, wz]) for (const a of lod ? [0, 45, 80] : [0, 22, 42, 60, 76, 86]) for (const s of [-1, 1]) zs.push(zo + w + s * Ra * Math.cos(a * Math.PI / 180) * .9999, ...(a ? [] : [zo + w + s * (Ra + .004)]));
  if (!lod) zs.push(zr1 - .06, zr1 + .1, zr1 + .35, zr0 - .3, zr0 - .08, zr0 + .05, zc - .06, E - .3, E - .13, -E + .35);
  if (lod > 1) zs = [-E, -E + .15, zt, zr1, zr0, zc, E - .25, E]; zs = [...new Set(zs.map(v => +v.toFixed(4)))].sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > .0035);
  const S = lod == 0 ? [0, .08, .3, .55, .68, .76, .8, .92, 1, 1.06, 1.3, 1.6, 1.88, 2, 2.15, 2.5, 3] : lod == 1 ? [0, .08, .5, .72, 1, 1.06, 1.5, 1.88, 2.1, 3] : [0, .5, 1, 1.06, 1.94, 3];
  const half = z => {
    const w = HW * (1 - .035 * (z / E) ** 2), h = top(z), b = Math.min(belt + (c.body == 'van' ? 0 : .055 * sst(E * .5, -E, z)), h - .045), gh = h - b, a = arch(z), y0 = Math.max(gc + .05 * sst(E - .5, E, Math.abs(z)), a), fl = a ? .016 : 0, rw = w * lerp(.9, c.rw + .04, sst(0, .46, gh) * .4 + clamp(gh / .5, 0, 1) * .6), ry = b + Math.max(.35 * gh, gh - .05), L = k => lerp(y0, b, k);
    const at = s => { switch (s) { case 0: return [w * .9 + fl * 3, y0]; case .08: return [w * .97 + fl, y0 + .035]; case .3: return [w * .975 + fl, L(.3)]; case .5: return [w * .985 + fl * .5, L(.5)]; case .55: return [w * .984 + fl * .4, L(.55)]; case .68: return [w * .996, L(.7)]; case .72: return [w * .998, L(.76)]; case .76: return [w, L(.785)]; case .8: return [w * .984, L(.81)]; case .92: return [w * .966, L(.93)]; case 1: return [w * .938, b]; case 1.06: return [w * .905, b + .012]; case 2: return [rw, ry]; case 2.1: return [rw * .93, lerp(ry, h, .6)]; case 2.15: return [rw * .94, lerp(ry, h, .62)]; case 2.5: return [rw * .6, lerp(ry, h, .93)]; case 3: return [0, h]; } const t = (s - 1.06) / .94; return [lerp(w * .905, rw, t) + .022 * Math.sin(Math.PI * t) * Math.min(1, gh * 2), lerp(b + .012, ry, t)]; };
    return S.map(s => [...at(s), s]);
  };
  const hf = top(E), P = [], Q = [], I = [];
  // zaoblení: příď a záď se stáčejí dozadu k bokům, čelní sklo se vypíná
  const bend = (x, y, z) => {
    const u = Math.min(1, Math.abs(x) / HW), f = clamp((z - E + .8) / .8, 0, 1) ** 2, r = clamp((-z - E + .55) / .55, 0, 1) ** 2, v = clamp((y - .2) / (hf - .2), 0, 1), gb = sst(zr0 - .35, zr0 + .1, z) * (1 - sst(zc + .05, zc + .6, z)), rb = sst(zr1 + .3, zr1, z) * (1 - f); let Zz = z, X = x;
    Zz -= f * (.24 * u ** 2.4 + .12 * u ** 9 + .13 * Math.max(0, (v - .5) / .5) ** 2 + .05 * Math.max(0, .3 - v) / .3); Zz -= .13 * u * u * gb; Zz += r * (.1 * u ** 2.4 + .1 * u ** 9 + .055 * sst(deck - .36, deck - .29, y) + .06 * sst(.42, .25, y)); return [X * (1 - .05 * f - .025 * r), Zz];
  }, push = (x, y, z, s) => {
    const [X, Zz] = bend(x, y, z); P.push(X, y, Zz); Q.push(x, y, z, s); return P.length / 3 - 1;
  };
  const rows = zs.map(z => { const h = half(z); return [...h.map(([x, y, s]) => push(-x, y, z, s)), ...h.slice(0, -1).reverse().map(([x, y, s]) => push(x, y, z, s))]; }), n = rows[0].length;
  for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i + 1 < n; i++) { const a = rows[k][i], b = rows[k][i + 1], d = rows[k + 1][i], e = rows[k + 1][i + 1]; I.push(a, d, b, b, d, e); }
  const nx = [12, 6, 2][lod]; for (const z of [-E, E]) { const h = half(z).slice(0, -1); let prev = null; if (lod < 2) { const m = []; h.forEach((p, i) => { m.push(p); if (i && i < h.length - 1 && h[i + 1][1] - p[1] > .11) m.push([(p[0] + h[i + 1][0]) / 2, (p[1] + h[i + 1][1]) / 2, .5, 1]); }); h.splice(0, h.length, ...m); } let p2 = null, mid = 0; for (const [x, y, , md] of h) { const row = []; for (let i = 0; i <= nx; i++) row.push(push(lerp(-x, x, i / nx), y, z, .5)); if (prev) for (let i = 0; i < nx; i++) z > 0 ? I.push(prev[i], prev[i + 1], row[i], row[i], prev[i + 1], row[i + 1]) : I.push(prev[i], row[i], prev[i + 1], prev[i + 1], row[i], row[i + 1]);
      if (mid) for (const i of [0, nx]) for (let k = 0; k < 3; k++) P[prev[i] * 3 + k] = (P[p2[i] * 3 + k] + P[row[i] * 3 + k]) / 2;   // vložený bod leží na hraně boku, jinak je v rohu nárazníku díra
      mid = md; p2 = prev; prev = row; }
    // vršek čela až ke hřebeni a kousek pod něj, ať mezi čelem a kapotou není škvíra
    const [x, y] = h[h.length - 1], yt = half(z).pop()[1]; for (const e of [0, .08]) { const row = []; for (let i = 0; i <= nx; i++) row.push(push(lerp(-x, x, i / nx), lerp(yt, y, Math.abs(i / nx * 2 - 1)) - e * .06, z - Math.sign(z) * e, .5)); for (let i = 0; i < nx; i++) z > 0 ? I.push(prev[i], prev[i + 1], row[i], row[i], prev[i + 1], row[i + 1]) : I.push(prev[i], row[i], prev[i + 1], prev[i + 1], row[i], row[i + 1]); prev = row; } }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('q', new T.Float32BufferAttribute(Q, 4)); g.setIndex(I); g.computeVertexNormals();
  // společné hrany boků a čel: stejná normála, aby roh nebyl zlomený
  { const N = g.attributes.normal, M = new Map(), K = i => P.slice(i * 3, i * 3 + 3).map(v => Math.round(v * 500)).join(); for (let i = 0; i < N.count; i++) { if (Math.abs(Q[i * 4 + 2]) < E - 1e-3) continue; const k = K(i); (M.get(k) || M.set(k, []).get(k)).push(i); } const v = new T.Vector3(); for (const l of M.values()) if (l.length > 1) { v.set(0, 0, 0); for (const i of l) v.add(new T.Vector3().fromBufferAttribute(N, i)); v.normalize(); for (const i of l) N.setXYZ(i, v.x, v.y, v.z); } }
  const tag = (g, e, cx = 0, cz = 0) => { g.deleteAttribute('uv'); const n = g.attributes.position.count; if (!g.index) g.setIndex(Array.from({length: n}, (_, i) => i)); if (!g.attributes.q) { const q = new Float32Array(n * 4); for (let i = 0; i < n; i++) q.set([cx, wr, cz, 0], i * 4); g.setAttribute('q', new T.BufferAttribute(q, 4)); } g.setAttribute('em', new T.BufferAttribute(new Float32Array(n).fill(e), 1)); return g; };
  const G = [tag(g, 0)], sg = [26, 14, 8][lod], turn = g => g.rotateZ(Math.PI / 2);
  // em: 1 pneumatika, 2 ráfek, 3 díl v barvě vozu, 4 černý plast, 5 tmavý prostor, 6 kotouč
  for (const z of [zo - wz, zo + wz]) for (const s of [-1, 1]) {
    const X = s * (HW - .15), ad = (g, e) => G.push(tag(g.translate(X, wr, z), e, X, z));
    if (lod == 2) { ad(turn(new T.CylinderGeometry(wr, wr, .2, sg)), 1); continue; }
    ad(turn(new T.LatheGeometry([[.7, -.1], [.75, -.106], [.94, -.1], [1, -.07], [1, .07], [.94, .1], [.75, .106], [.7, .1]].map(p => new T.Vector2(p[0] * wr, p[1])), sg)), 1);
    const o = s * .094; if (lod) { ad(turn(new T.CylinderGeometry(wr * .74, wr * .74, .01, 12)).translate(o, 0, 0), 2); }
    else {
      ad(turn(new T.CylinderGeometry(wr * .73, wr * .73, .01, 20)).translate(s * .015, 0, 0), 5); ad(turn(new T.CylinderGeometry(wr * .46, wr * .46, .02, 16)).translate(s * .03, 0, 0), 6); ad(turn(new T.TorusGeometry(wr * .735, .011, 5, 26).rotateX(Math.PI / 2)).translate(o, 0, 0), 2); ad(turn(new T.CylinderGeometry(.045, .062, .035, 10)).translate(s * .075, 0, 0).applyMatrix4(new T.Matrix4()), 2);
      { const b = new T.CylinderGeometry(wr * .715, wr * .69, .085, 22, 1, true); b.index.array.reverse(); if (s < 0) b.rotateX(Math.PI); ad(turn(b).rotateY(Math.PI).translate(s * .05, 0, 0), 2); }
      const dbl = c.gr % 2 ? [0] : [-.14, .14], five = dbl.length > 1 ? 5 : c.L > 4.5 ? 10 : 7; if (c.fl == 4) ad(turn(new T.CylinderGeometry(wr * .72, wr * .72, .008, 24)).translate(s * .082, 0, 0), 2); else for (let k = 0; k < five; k++) for (const d of dbl) { const b = new T.BoxGeometry(.03, wr * .7, .001, 1, 3, 1), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / (wr * .7) + .5, e = p.getZ(i) > 0 ? 1 : -1; p.setXYZ(i, p.getX(i) + s * (.012 - .034 * (1 - t) * (1 - t)), p.getY(i), e * (dbl.length > 1 ? .017 + .008 * t : five > 7 ? .013 + .005 * t : .02 - .004 * Math.sin(t * Math.PI) + .01 * t)); } b.computeVertexNormals(); b.translate(0, wr * .38, 0).rotateX(k / five * 6.2832 + d).translate(s * .076, 0, 0); ad(b, 2); }
    }
    // vnitřek blatníku
{ const P = [], N = [], I = [], n = lod ? 8 : 14, xi = s * (HW - .41); for (let i = 0; i <= n; i++) { const a = -.45 + (Math.PI + .9) * i / n, c = Math.cos(a), h = Math.sin(a); const zz = z + c * Ra, [X, Z] = bend(HW * (1 - .035 * (zz / E) ** 2) * .9 + .044, wr + h * Ra, zz); for (const [x, k] of [[s * X, 0], [xi, 0], [xi, 1]]) { P.push(x, wr + h * Ra, k ? zz : Z); N.push(k ? s : 0, k ? 0 : -h, k ? 0 : -c); } }
      P.push(xi, wr, z); N.push(s, 0, 0); const m = 3 * n + 3, t = (a, b, c) => s < 0 ? I.push(a, b, c) : I.push(a, c, b); for (let i = 0; i < n; i++) { const a = i * 3; t(a, a + 3, a + 1); t(a + 1, a + 3, a + 4); t(a + 2, a + 5, m); } const w = new T.BufferGeometry(); w.setAttribute('position', new T.Float32BufferAttribute(P, 3)); w.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); w.setIndex(I); G.push(tag(w, 5)); }
  }
  if (lod < 2) {
    G.push(tag(new T.BoxGeometry(c.W * .74, .06, c.L * .84).translate(0, gc + .05, 0), 5)); const my = belt + .07, mz = zc - .36;
    for (const s of [-1, 1]) { const mg = new T.SphereGeometry(1, lod ? 6 : 14, lod ? 4 : 10), mp = mg.attributes.position; for (let i = 0; i < mp.count; i++) { const f = v => Math.sign(v) * Math.pow(Math.abs(v), .55), z = f(mp.getZ(i)); mp.setXYZ(i, f(mp.getX(i)) * (.105 - .012 * z), f(mp.getY(i)) * (.066 - .012 * z), z < 0 ? z * .035 : z * .075); } mg.computeVertexNormals();
      G.push(tag(mg.translate(s * (HW + .085), my + .01, mz), 3)); G.push(tag(new T.BoxGeometry(.13, .03, .06).translate(s * (HW - .02), my - .05, mz + .01), 4)); if (!lod) G.push(tag(new T.PlaneGeometry(.165, .095).rotateY(Math.PI).translate(s * (HW + .085), my + .01, mz - .0365), 7)); }
    if (!lod) { for (const s of [-1, 1]) { const bp = zo + wz - Math.min(1.65, .58 * c.wb); for (const z of c.panel ? [bp + .16] : [bp + .16, zo - wz + .56]) G.push(tag(new T.CapsuleGeometry(.012, .15, 2, 6).rotateX(Math.PI / 2).translate(s * (HW * .985), belt * .86, z), 3)); if (c.body == 'wagon' || c.body == 'suv' || c.body == 'box') G.push(tag(new T.CapsuleGeometry(.014, zr0 - zr1 - .5, 2, 6).rotateX(Math.PI / 2).translate(s * HW * c.rw * .84, c.H * .985 - .012, (zr0 + zr1) / 2), 4)); G.push(tag(new T.BoxGeometry(.56, .014, .018).rotateZ(s * .03).rotateY(s * .1).translate(s * .3, top(zc - .06) + .03, zc - .1 ), 4)); }
      G.push(tag(new T.ConeGeometry(.03, .07, 5).scale(.7, 1, 2).translate(0, c.H + .02, zr1 + .2), 3)); if (!c.panel) G.push(tag(new T.BoxGeometry(HW * 1.24, .024, .13).translate(0, top(zr1) - .03, zr1 - .03), 3)); }
  }
  // skříň: laminátové desky v hliníkovém rámu, vzadu zábrana proti podjetí
  if (c.panel > 1) { const bx = (w, h, l, x, y, z, k) => { const g = new T.BoxGeometry(w, h, l).translate(x, y, z), p = g.attributes.position, q = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) q.set([p.getX(i), p.getY(i), p.getZ(i), k], i * 4); g.setAttribute('q', new T.BufferAttribute(q, 4)); G.push(tag(g, 8)); }, z0 = -E - .02, z1 = zr1 - .1, l = z1 - z0, zm = (z0 + z1) / 2, W = c.W + .04, y0 = .97, y1 = 3.02;
    bx(W, y1 - y0, l, 0, (y0 + y1) / 2, zm, 8); if (lod < 2) for (const s of [-1, 1]) { for (const y of [y0, y1]) { bx(.05, .07, l + .03, s * W / 2, y, zm, 9); bx(W, .07, .05, 0, y, s > 0 ? z1 : z0, 9); } for (const z of [z0, z1]) bx(.05, y1 - y0, .05, s * W / 2, (y0 + y1) / 2, z, 9); } G.push(tag(new T.BoxGeometry(c.W * .9, .1, .05).translate(0, .44, -E - .05), 4)); }
  const o = mergeGeometries(G); o.setAttribute('normal', nor4(o.attributes.normal.array)); return o;
}

const GLSL = `varying vec4 vQ;varying vec3 vN,vL;flat varying float vE;flat varying float vB,vS;varying vec3 vV;uniform vec4 cA,cB,cS,cT,cU,cV;float xA=1.,xG=0.;
 float bx(vec2 p,vec2 c,vec2 h,float w){vec2 d=smoothstep(h+w,h-w,abs(p-c));return d.x*d.y;}
 float rb(vec2 p,vec2 c,vec2 h,float r,float w){vec2 d=abs(p-c)-h+r;return smoothstep(w,-w,length(max(d,0.))+min(max(d.x,d.y),0.)-r);}
 // registrační značka: písmena z mřížky 5 × 7, písmeno Q se v Česku nepoužívá, takže žádná neodpovídá skutečnému vozu
 const int GA[12]=int[12](575022,135310,69919,67118,621634,34350,1001006,139528,476718,492620,541230,579149),GB[12]=int[12](14897,4484,14881,31812,2250,32286,6416,31778,14897,14897,14896,14897);
 float gly(int g,vec2 p){if(p.x<0.||p.y<0.||p.x>4.5||p.y>6.5)return 0.;int x=4-int(p.x),y=int(p.y);return float(((y<4?GA[g]>>(y*5+x):GB[g]>>((y-4)*5+x))&1));}
 vec3 plate(vec2 p,float s,float far){vec3 c=vec3(.74,.75,.74);float x=p.x+.2;if(x>.165)x-=.037;float i=floor(x/.054);if(i>=0.&&i<7.&&x>=0.&&(p.x+.2<.165||p.x+.2>.2)){int g=i==1.?10:i==2.?11:int(h1(vec2(i+2.,floor(s*977.)))*9.99);if(i==0.)g=1+int(s*7.9);
   vec2 q=vec2((x-i*.054)/.042*5.,(p.y+.038)/.076*7.)-.5,f=fract(q),b=floor(q);float v=mix(mix(gly(g,b),gly(g,b+vec2(1.,0.)),f.x),mix(gly(g,b+vec2(0.,1.)),gly(g,b+1.),f.x),f.y);c=mix(c,vec3(.02),mix(smoothstep(.38,.62,v),.5,far));}
  c=mix(c,vec3(.01,.06,.42),step(p.x,-.222));c=mix(c,vec3(.75,.6,.05),step(abs(length(p-vec2(-.241,.018))-.011),.003));return c*(1.-.5*smoothstep(.05,.054,abs(p.y)));}
 // pruh mezi dvěma šikmými čarami (dole lo, nahoře hi) od a do b
 float qd(vec2 p,float a,float b,float lo,float hi,float w){return smoothstep(a-w,a+w,p.x)*smoothstep(b+w,b-w,p.x)*smoothstep(lo-w,lo+w,p.y)*smoothstep(hi+w,hi-w,p.y);}
 float el(vec3 o,vec3 d,vec3 r,inout vec3 n){o/=r;d/=r;float b=dot(o,d),a=dot(d,d),h=b*b-a*(dot(o,o)-1.);if(h<0.)return 99.;float t=(-b-sqrt(h))/a;n=normalize((o+d*t)/r);return t<0.?99.:t;}
 float sb(vec3 o,vec3 d,vec3 r,inout vec3 n){vec3 m=1./d,k=abs(m)*r,a=-m*o-k,b=-m*o+k;float t=max(a.x,max(a.y,a.z));if(t<0.||t>min(b.x,min(b.y,b.z)))return 99.;n=-sign(d)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);return t;}
 // pohled skrz sklo: strop, palubní deska, sedadla, řidič a protější okna, kterými je vidět ven
 vec3 cabin(vec3 p,vec3 v,float bp,float dR){float B=cB.x,H=cB.y,W=cB.w,re=cV.y>.5?bp-.25:cA.x+.15,tx=max(((v.x>0.?1.:-1.)*W*.8-p.x)/v.x,0.),ty=max(((v.y<0.?B-.5:H-.06)-p.y)/v.y,0.),tz=max(((v.z>0.?cA.w-.2:re)-p.z)/v.z,0.),t=min(tx,min(ty,tz));vec3 e=p+v*t,c=vec3(.022),n=vec3(0.,1.,0.),m=n;
  if(t==ty)c=v.y<0.?vec3(.018):vec3(.12,.118,.112);else if(e.y>B+.03&&e.y<H-.13&&(t==tx||(cV.y<.5||v.z>0.))){c=mix(vec3(.2,.2,.195),vec3(.46,.5,.54),smoothstep(-.12,.16,v.y));if(t==tx)c*=step(.05,abs(e.z-bp))*step(.05,abs(e.z-dR))*step(e.z,cA.w-.25)*step(cU.z,e.z);}
  if(v.y<0.){float d=(B-.01-p.y)/v.y;vec3 q=p+v*d;if(d>0.&&d<t&&q.z>cA.w-.62&&q.z<cA.w+.3){t=d;c=vec3(.03)*(.8+.4*smoothstep(.0,.3,q.z-cA.w+.62));}}
  float dr=step(-.5,vB);for(int i=0;i<4;i++){float x=i%2==0?W*.41:-W*.41,z=i<2?bp+.06:dR-.02;if(i>1&&cV.y>.5)break;float k=el(p-vec3(x,B-.12,z),v,vec3(.25,.33,.09),m);if(k<t){t=k;c=mix(vec3(.05,.05,.052),vec3(.085,.08,.072),step(.8,fract(vS*7.)))*(.55+.6*max(m.y,0.));}k=sb(p-vec3(x,min(H-.37,B+.29),z-.03),v,vec3(.11,.065,.04),m);if(k<t){t=k;c=vec3(.05)*(.6+.6*max(m.y,0.));}}
  if(dr>0.){float x=W*.41,z=bp+.2;float k=el(p-vec3(x,H-.27,z),v,vec3(.085,.12,.1),m);if(k<t){t=k;c=mix(vec3(.3,.215,.17),vec3(.05,.035,.025)*(1.+2.*fract(vS*13.)),smoothstep(.0,.35,m.y-m.z*.7))*(.6+.4*m.y);}
   k=el(p-vec3(x,B-.13,z-.02),v,vec3(.23,.33,.14),m);if(k<t){t=k;c=mix(vec3(.05,.07,.12),vec3(.26,.25,.24),fract(vS*29.))*(.6+.6*max(m.y,0.));}
   k=el(p-vec3(x-.02,B-.08,z+.27),v,vec3(.24,.06,.24),m);if(k<t){t=k;c=vec3(.2,.17,.15)*(.6+.5*m.y);}}
  {float d=(bp+.62-p.z)/v.z;vec2 q=(p+v*d).xy-vec2(W*.41,B-.02);if(abs(v.z)>.2&&d>0.&&d<t+.05&&abs(length(q)-.18)<.018)c=vec3(.025);}
  return c;}`;
const PAINTC = `vec3 c=diffuseColor.rgb;float y=vQ.y,z=vQ.z,s=vQ.w,ax=abs(vQ.x),w=length(fwidth(vQ.xyz))*.6+.0025,far=smoothstep(.01,.05,w),gl=0.,li=0.;vec3 lc=vec3(0.);bool old=cS.x>3.5;
 // lak: ostrý odraz, metalíza navíc odráží vlastní barvou
 {float hi=max(c.r,max(c.g,c.b)),me=smoothstep(.62,.4,hi)*smoothstep(.02,.05,hi);xR=old?.2:.13;xS=.05+.05*me;c*=1.-.12*me*pow(1.-abs(dot(normalize(vV),normalize(vN))),3.);}
 if(vE>.5){float r=length(vL.yz-vec2(vQ.y,0.)),q=r/vQ.y;xS=0.;xA=.6;if(vE<1.5){c=vec3(.024)*(q>.96?.75+.4*step(.5,fract(atan(vL.y-vQ.y,vL.z)*9.)):1.+.5*smoothstep(.02,.0,abs(q-.84)));xR=.9;c=mix(c,vec3(.1,.095,.085),.25*vS);c=mix(c,vec3(.24,.235,.225),.5*zima.z*(.3+.7*vS)*ns(vL.yz*vec2(23.)+vS*7.));
   if(cV.z>1.5&&abs(vN.x)>.8){float a=atan(vL.y-vQ.y,vL.z);c=mix(c,vec3(.24)*(.6+.4*sin(a*5.)),smoothstep(.72,.66,q));}}
  else if(vE<2.5){float k=smoothstep(.55,.95,abs(vN.x)),a=atan(vL.y-vQ.y,vL.z);vec3 ri=vS>.7&&cS.x<3.5?vec3(.05,.051,.054):vS>.35?vec3(.36,.367,.38):vec3(.24,.245,.255);c=mix(ri*.3,ri*.86,k)*mix(.62,1.,smoothstep(.18,.6,q));c=mix(c,vec3(.17,.155,.14),(.1+.38*vS+.25*zima.z)*(.3+.7*ns(vL.yz*vec2(34.)+vS*9.)));xR=.24+.3*vS;xA=.9;if(cS.x>3.5){float h=abs(fract(a*1.432)-.5);c*=1.-.9*smoothstep(.34,.28,h)*smoothstep(.5,.53,q)*smoothstep(.655,.625,q);c*=1.-.35*smoothstep(.02,.0,abs(q-.24));}else if(cV.z>.5)c*=mix(1.,.12,smoothstep(.1,.3,abs(fract(a*.7958)-.5))*smoothstep(.2,.32,q)*smoothstep(.72,.66,q));}
  else if(vE>7.5){if(vQ.w>8.5){c=vec3(.36,.365,.37);xR=.42;}else{c=vec3(.6,.605,.6);xR=.4;float ln=vN.z<-.5?smoothstep(w+.006,0.,min(abs(vQ.x),abs(abs(vQ.x)-.92))):.35*smoothstep(w+.004,0.,abs(fract(vQ.z/1.08)-.5)*1.08);c*=1.-.6*ln*(1.-.6*far);c=mix(c,vec3(.27,.26,.245),smoothstep(1.9,.95,y)*(.08+.4*vS)*(.4+.6*ns(vQ.zy*vec2(4.,1.3)+vQ.x)));}xA=mix(.6,1.,smoothstep(.9,1.5,y));}
  else if(vE>6.5){c=vec3(.03,.035,.04);xR=.02;xS=.4;}else if(vE<3.5){xA=1.;}else if(vE<4.5){c=vec3(.025);xR=.8;}else if(vE<5.5){c=vec3(.006);xR=1.;xA=.25;}else{c=vec3(.2)*(.8+.2*sin(r*300.));xR=.4;}
  if(vE<2.5&&vB<-.5)c*=mix(1.,.42,smoothstep(vQ.y*1.1,vQ.y*1.9,vL.y));}
 else{float B=cB.x,H=cB.y,E=cB.z,W=cB.w,cap=E-abs(z),u=ax+cap,wb=cS.w,gc=cT.w,hn=cU.y;bool side=s<1.&&cap>.001,front=z>0.;
  float ln=0.,fA=cU.x+wb,bp=fA-min(1.65,1.16*wb),dF=fA-.5,dR=cU.x-wb+.4,sl=dR-.16,pan=cV.y;
  xA=mix(.4,1.,smoothstep(gc,gc+.45,y))*mix(.55,1.,smoothstep(-.7,.1,vN.y));
  // skla: boční s černými sloupky, čelní a zadní s černým okrajem; linka oken se u zádi zvedá
  if(s>1.&&s<2.08){float en=mix(cU.z,cU.w,clamp(s-1.,0.,1.)),up=1.075+.07*smoothstep(en+.3,en,z)*(1.-cV.w),fr=cA.w-.13,g=smoothstep(up,up+.03,s)*smoothstep(1.88,1.85,s)*smoothstep(en,en+.03,z)*smoothstep(fr,fr-.05,z);if(pan>.5)g*=step(bp,z)*(H>2.4?smoothstep(2.07,2.05,y):1.);
    float cp=cV.w>.5?smoothstep(.03-w,.03+w,abs(z-sl)):1.;gl=g*smoothstep(.05-w,.05+w,abs(z-bp))*cp;gl*=smoothstep(.02-w*.5,.02+w*.5,abs(z-dF+.16));c=mix(c,vec3(.014),g*(1.-gl));xR=mix(xR,.12,g);
    float tr=(smoothstep(1.02,1.03,s)*smoothstep(up+.012,up,s)+smoothstep(1.86,1.875,s)*smoothstep(1.93,1.915,s))*smoothstep(cA.w-.04,cA.w-.1,z)*smoothstep(en-.05,en,z);if(pan>.5)tr*=step(bp,z);c=mix(c,cS.y<.5&&fract(vS*17.)>.45?vec3(.5,.51,.53):vec3(.015),tr);xR=mix(xR,.15,tr);
    }
  if(s>1.95&&cap>.03){if(z>cA.z-.03&&z<cA.w+.05){float k=smoothstep(2.05,2.09,s)*smoothstep(cA.z-.02,cA.z+.01,z);if(H>2.4)k*=smoothstep(2.13,2.11,y);gl=k*smoothstep(2.1,2.13,s)*smoothstep(cA.z+.03,cA.z+.07,z)*smoothstep(cA.w-.02,cA.w-.07,z)*(H>2.4?smoothstep(2.09,2.07,y):1.);gl*=1.-rb(vec2(ax,z),vec2(0.,cA.z+.05),vec2(.07,.08),.03,w);c=mix(c,vec3(.012),k);xR=mix(xR,.1,k);}
   else if(z<cA.y+.02&&pan<.5){float q=(z-cA.x)/(cA.y-cA.x),k=smoothstep(2.05,2.09,s)*smoothstep(1.,.93,q)*smoothstep(.1,.16,q);gl=k*smoothstep(2.1,2.14,s)*smoothstep(.9,.85,q)*smoothstep(.17,.23,q);c=mix(c,vec3(.012),k);xR=mix(xR,.1,k);
     float wi=smoothstep(.012+w,.012,abs(q-.27-.05*abs(vQ.x-.1)))*step(abs(vQ.x-.17),.2);gl*=1.-wi;li=bx(vec2(vQ.x,q),vec2(0.,.93),vec2(.14,.02),w)*step(.05,vB);lc=vec3(1.,.03,.01);}
   if(z<cA.z-.25&&z>cA.y+.5&&vS<.22&&!old&&pan<.5){float pr=rb(vec2(ax,z),vec2(0.,(cA.z-.3+cA.y+.55)*.5),vec2(W*.5,(cA.z-cA.y-.85)*.5),.08,w);c=mix(c,vec3(.01),pr);xR=mix(xR,.04,pr);}
   if(pan>.5&&pan<1.5&&z<cA.y)ln=smoothstep(w+.005,0.,abs(vQ.x));
   if(z<=cA.z&&z>=cA.y)ln=.7*smoothstep(w+.006,.002,abs(s-2.13));
   if(z>cA.w+.05){float k=(z-cA.w)/(E-cA.w);ln=smoothstep(w+.005,0.,abs(ax-W*(.87-.08*k)));c=mix(c,vec3(.012),smoothstep(cA.w+.09,cA.w+.07,z));}}
  if(side){
   float yb=gc+.09,rd=y<cT.x+.42?max(dR-.4+sqrt(max(0.,.2-(y-cT.x)*(y-cT.x)*.9))*.9,dR-.4):dR,dl=min(abs(z-bp),abs(z-dF+.03*smoothstep(B*.6,B*.3,y)));if(pan<.5)dl=min(dl,abs(z-rd));
   ln=max(ln,smoothstep(w+.005,0.,dl)*step(yb,y));ln=max(ln,smoothstep(w+.005,0.,abs(y-yb))*step(pan>.5?bp:dR-.2,z)*step(z,dF));
   if(cB.y>1.75)ln=max(ln,.8*smoothstep(w+.008,0.,abs(y-B*.86))*step(z,bp)*step(cU.x-wb,z));
   ln=max(ln,.8*smoothstep(w+.004,0.,abs(z-(front?E-.44:-E+.42)))*step(y,front?hn-.1:B*.8)*step(cT.x+.2,y));float fu=rb(vec2(z-cU.x+wb+.1,y-B*.84),vec2(0.),vec2(.085),.03,w)-rb(vec2(z-cU.x+wb+.1,y-B*.84),vec2(0.),vec2(.077),.025,w);
   ln=max(ln,step(vQ.x,0.)*max(fu,0.));
   {float hx=bp+.16,hz=dR+.16;vec2 q=vec2(min(abs(z-hx),pan>.5?9.:abs(z-hz)),y-B*.86+.004);c*=1.-.55*rb(q,vec2(0.),vec2(.075,.024),.022,w+.006)*(1.-far);}
   for(int i=0;i<2;i++){float q=length(vec2(z-(i==0?cU.x+wb:cU.x-wb),y-cT.x));c=mix(c,vec3(.022),smoothstep(cT.y+cT.z+w,cT.y+cT.z-w,q));if(cT.y<.01)c=mix(c,vec3(.012),smoothstep(cT.x+.05+w,cT.x+.05-w,q));xA*=mix(.6,1.,smoothstep(cT.x+.05,cT.x+.2,q));}
   float sk=smoothstep(gc+.085+cT.z+w,gc+.085+cT.z-w,y)*step(z,cU.x+wb+cT.y);c=mix(c,vec3(.025),sk*step(.02,cT.z));xR=mix(xR,.6,sk*step(.02,cT.z));xS*=1.-sk;
   if(old)c=mix(c,vec3(.02),bx(vec2(z,y),vec2(bp-.1,B*.56),vec2(wb*.62,.035),w)*.9);
   if(old)c=mix(c,vec3(.5,.16,.02),bx(vec2(z,y),vec2(dF+.1,B*.74),vec2(.035,.016),w));}
  if(pan>1.5&&z<cA.y+.02){c=vec3(.028);xR=.7;xS=0.;}
  c*=1.-.86*ln*(1.-.5*far);
  if(front&&u<W*1.45&&s<1.02){float hl=hn-.085,tp=clamp((u-W*.5)/(W*.7),0.,1.);vec2 q=vec2(u,y);int F=int(cS.x+.5);
   float lm=F==0?qd(q,W*(.5+.3*(hl-y)),W*1.22,hl-.055+.045*tp,hl+.035+.045*tp,w):F==1?max(qd(q,W*.52,W*1.24,hl+.03*tp,hl+.04+.035*tp,w),rb(q,vec2(W*.8,hl-.115),vec2(W*.17,.055),.03,w)):F==2?qd(q,W*(.62+.5*(hl-y)),W*1.2,hl-.045+.05*tp,hl+.03+.05*tp,w):F==3?qd(q,W*.55,W*1.12,hl-.06,hl+.055,w):qd(q,W*(.55+.35*(hl-y)),W*1.13,hl-.1+.05*tp,hl+.045+.045*tp,w);
   float iy=max(.3,hl-.43),gy=0.,gr=0.,fm=0.;int G=int(cS.y+.5);
   if(G==0){float hw=W*(old?.4:.47)-.35*(hl+.04-y),dn=old?.1:clamp(hl-.55,.11,.17);gr=qd(q,-1.,hw,hl-dn,hl+.045,w);fm=qd(q,-1.,hw+.016,hl-dn-.014,hl+.055,w)-gr;}
   else if(G==1){gr=qd(q,-1.,W*.53,hl-.045,hl+.04,w);fm=bx(q,vec2(0.,hl),vec2(W*.5,.006),w)*.8;}else if(G==2){gr=qd(q,-1.,W*.52,hl-.028,hl+.018,w);fm=bx(q,vec2(0.,hl-.03),vec2(W*.52,.004),w);}
   else{gr=max(qd(q,-1.,W*.52,hl,hl+.035,w),qd(q,-1.,W*.66-.55*abs(y-hl+.2),hl-.33,hl-.05,w));}
   float lo=G==3?qd(q,-1.,W*.5,iy-.09,iy-.05,w):qd(q,-1.,W*.6+.5*(iy+.07-y),iy-.065,iy+.065,w),fo=qd(q,W*.74,W*(.98)+.3*(y-iy),iy-.05,iy+.09-.1*(u-W*.74),w);
   float cell=G==0?.6*smoothstep(.22,.4,abs(fract(vQ.x*13.)-.5)):G==3?smoothstep(.2,.42,abs(fract(vQ.x*16.+floor(y*26.)*.5)-.5))*smoothstep(.2,.42,abs(fract(y*26.)-.5)):smoothstep(.25,.45,abs(fract(y*24.)-.5));
   ln=max(smoothstep(w+.005,0.,abs(y-hl-.052-.05*tp))*step(W*.54,u)*step(u,W*1.1),.8*smoothstep(w+.005,0.,abs(y-iy-.1))*step(W*.66,u)*step(u,W*1.3));c*=1.-.65*ln*(1.-.5*far);
   c=mix(c,vec3(.02),smoothstep(gc+.05+cT.z+w,gc+.05+cT.z-w,y));c=mix(c,vS>.5||G>1?vec3(.55,.56,.58):vec3(.02),max(fm,0.));xR=mix(xR,.12,max(fm,0.));float al=max(max(gr,lo),fo);c=mix(c,vec3(.006)+.05*cell*(1.-far)*mix(1.,.5*step(.7,fract(y*30.)),fo)+.014*far,al);xR=mix(xR,.4,al);xS*=1.-al;xA=mix(xA,.6,al);
   {float r=length(q-vec2(W*.84,iy+.01));c=mix(c,vec3(.45,.46,.47)*smoothstep(.045,.0,abs(r-.018)),old?smoothstep(.045+w,.045-w,r):0.);}
   {float my=G==0?hn-.012:hl+.005,r=length(q-vec2(0.,my));c=mix(c,mix(vec3(.02,.024,.028),vec3(.6,.61,.63),smoothstep(.034,.039,r)),smoothstep(.045+w,.045-w,r));xR=mix(xR,.12,step(r,.045));}
   // světlomet: pod sklem hloubka, reflektor nebo čočka, denní svícení po obvodu
   if(lm>0.){vec2 e=q+vec2(vV.x*sign(vQ.x),vV.y)/max(.3,abs(vV.z))*.04;float pj=0.,ri=0.;for(int i=0;i<2;i++){vec2 o=F==1?vec2(W*(.73+.14*float(i)),hl-.115):vec2(W*(old?.7+.22*float(i):.7+.2*float(i)),hl+(old?-.03:-.008)+.03*float(i));float r=length(e-o),R=old?.055:.034;pj=max(pj,smoothstep(R*.75,R*.2,r));ri=max(ri,smoothstep(.007,.002,abs(r-R)));pj=max(pj,.22*smoothstep(R,R*.8,r));}
    float dl=old?0.:F==1?step(hl-.02,y)*smoothstep(.02,.006,abs(y-hl-.02-.032*tp)):F==2?max(smoothstep(.012,.005,abs(y-hl+.032-.05*tp)),smoothstep(.014,.006,abs(u-W*1.1))):F==3?max(smoothstep(.012,.006,abs(y-hl))*step(W*.64,u),smoothstep(.01,.004,abs(abs(y-hl)-(W*.64-u)*.9))*step(u,W*.645))*.6:max(smoothstep(.011,.005,abs(y-hl+.042-.045*tp)),smoothstep(.011,.005,abs(u-W*(.56+.3*(hl-y)))));
    vec3 k=(old?vec3(.2,.205,.21)*(.7+.5*ns(e*vec2(90.,14.))):vec3(.022,.024,.027)+.03*step(.5,fract(e.y*55.)))+.42*ri+.5*pj+.5*dl;if(old)k=mix(k,vec3(.5,.2,.04),smoothstep(W*1.0,W*1.02,u)*.7);k=mix(k,vec3(.16,.165,.17)+.2*dl,far);c=mix(c,k,lm);xR=mix(xR,.03,lm);xS=mix(xS,.09,lm);li=lm*max(pj*(old?1.:.8),dl*.8);lc=vec3(1.,.97,.9);}
   if(F==2&&!old){float dl=smoothstep(.014+w,.014-w,abs(u-W*(.98-.25*(hl-y))))*step(hl-.27,y)*step(y,hl-.06);c=mix(c,vec3(.6),dl);li=max(li,dl*.8);lc=vec3(1.,.97,.93);}
   vec2 pq=vec2(vQ.x,y-(G==3?hl-.17:max(iy+.115,hl-(G==0?.245:.2))));float pl=rb(pq,vec2(0.),vec2(.26,.056),.01,w);if(pl>0.){c=mix(c,plate(pq,vS,far),pl);xR=mix(xR,.4,pl);xS=mix(xS,0.,pl);}}
  if(!front&&u<W*1.4&&s<1.08){float hr=cV.x-.11,tp=clamp((u-W*.45)/(W*.75),0.,1.);vec2 q=vec2(u,y);int R=int(cS.z+.5);
   float lm=R==0?max(qd(q,W*.5,W*1.24,hr-.005-.035*tp,hr+.055+.012*tp,w),qd(q,W*(.74+.5*(hr-y)),W*1.12,hr-.09,hr,w)):R==1?max(qd(q,-1.,W*1.2,hr+.012,hr+.045,w),qd(q,W*.74,W*1.2-.4*(hr-y),hr-.065,hr+.045,w)):R==2?qd(q,W*(.62+.35*(hr+.05-y)),W*1.2,hr-.09+.02*tp,hr+.06,w):R==3?qd(q,W*(.7+.25*(hr+.05-y)),W*1.12,hr-.15,hr+.07,w):qd(q,W*.86,W*1.07,hr-.3,hr+.05,w);
   float ty=gc+.33,hatch=max(smoothstep(w+.005,0.,abs(y-ty))*step(u,W*.86),smoothstep(w+.005,0.,abs(u-W*(.85+.05*smoothstep(ty,hr,y))))*step(ty,y));if(cB.y>1.75)hatch=max(hatch,smoothstep(w+.005,0.,abs(u))*step(ty,y));
   ln=max(hatch,.6*smoothstep(w+.005,0.,abs(y-ty+.05))*step(W*.8,u));c*=1.-.72*ln*(1.-.5*far);c*=1.-.25*bx(q,vec2(0.,hr-.17),vec2(.34,.085),.03);
   float bl=smoothstep(gc+.12+cT.z+w,gc+.12+cT.z-w,y);c=mix(c,vec3(.022),bl);xR=mix(xR,.6,bl);xS*=1.-bl;c=mix(c,vec3(.45,.46,.47),(old||cT.z>.02?0.:1.)*max(0.,rb(q,vec2(W*.66,gc+.07),vec2(W*.13,.03),.02,w)-rb(q,vec2(W*.66,gc+.07),vec2(W*.13-.01,.02),.015,w)));float rx=bx(q,vec2(W*.86,gc+.17+cT.z*.6),vec2(W*.13,.016),w);c=mix(c,vec3(.32,.014,.014),rx);
   {float r=length(q-vec2(0.,hr+.03));c=mix(c,mix(vec3(.02,.024,.028),vec3(.6,.61,.63),smoothstep(.03,.035,r)),smoothstep(.041+w,.041-w,r)*step(cB.y,1.9));}
   if(lm>0.){vec2 e=q+vec2(vV.x*sign(vQ.x),vV.y)/max(.3,abs(vV.z))*.03;float a=R==0?max(smoothstep(.01,.004,abs(e.y-hr-.03)),smoothstep(.01,.004,abs(e.x-W*.86-.4*(hr-e.y)))*step(e.y,hr+.03)):R==1?smoothstep(.011,.004,abs(e.y-hr-.028)):R==2?max(smoothstep(.01,.004,abs(e.y-hr-.03)),max(smoothstep(.01,.004,abs(e.x-W*.76)),smoothstep(.01,.004,abs(e.y-hr+.06)))):0.,rf=smoothstep(.45,.2,max(abs(fract(e.x*38.)-.5),abs(fract(e.y*38.)-.5)));
    float rv=R==3?bx(e,vec2(W*.92,hr-.05),vec2(W*.1,.022),w):R==4?bx(q,vec2(W*.96,hr-.2),vec2(W*.12,.035),w):R==0?bx(e,vec2(W*.66,hr+.012),vec2(.07,.008),w):bx(e,vec2(W*.9,hr-.045),vec2(.05,.012),w),am=R>2?bx(q,vec2(W*.92,hr-(R==3?0.:.1)),vec2(W*.13,.024),w):0.;
    vec3 k=mix(vec3(.12,.004,.006)+vec3(.13,.008,.008)*rf,vec3(.5,.025,.025),a);k=mix(k,vec3(.42,.42,.41)*(.7+.3*rf),rv);k=mix(k,vec3(.5,.17,.02),am);k=mix(k,vec3(.2,.01,.012),far);c=mix(c,k,lm);xR=mix(xR,.04,lm);xS=mix(xS,.08,lm);li=lm*(1.-rv)*(1.-am)*mix(.2+a+(R>2?.4*rf:0.),.7,far);lc=vec3(1.,.03,.015)*(.35+1.5*max(vB,0.));}
   vec2 pq=vec2(-vQ.x,y-(cB.y>1.9?hr-.4:hr-.17));float pl=rb(pq,vec2(0.),vec2(.26,.056),.01,w);if(pl>0.){c=mix(c,plate(pq,vS,far),pl);xR=mix(xR,.4,pl);xS=mix(xS,0.,pl);xE+=vec3(.2)*pl*night*step(0.,vB);}}
  // prach a šmouhy od kol, dole nejvíc; v mokru víc
  {float d=(1.-gl)*(1.-li)*smoothstep(gc+.5,gc,y)*(.06+.22*vS+.25*wet+.2*snow)*(.45+.55*ns(vQ.zy*vec2(3.,9.)));if(side)d+=.25*vS*smoothstep(.62,.3,length(vec2(z-(z>cU.x?cU.x+wb-.25:cU.x-wb-.25),y-.35)))*ns(vQ.zy*vec2(5.,14.));vec2 dq=side?vQ.zy:vQ.xy;float gr=mix(.58+.3*ns(dq*vec2(140.,120.)+vS*31.)+.42*smoothstep(.2,.8,ns(dq*vec2(3.5,2.2)+vS*17.))*ns(dq*vec2(31.,9.)+vS*5.),.82,far);d*=mix(1.,gr,.6);c=mix(c,vec3(.15,.145,.137),d);float sa=(.3*zima.x+.7*zima.z)*(1.-gl)*(1.-li)*smoothstep(gc+.75,gc+.05,y+.25*ns(vQ.zy*vec2(2.,5.)))*(.24+.55*vS)*(side||!front?1.:.6)*gr;c=mix(c,vec3(.3,.295,.285),sa);d=max(d,sa);xR=mix(xR,.7,d);xS*=1.-d;}
  if(gl>0.){vec3 v=normalize(vV),k=vec3(.03,.034,.038);if(far<.95)k=mix(cabin(vec3(vQ.x*.97,y,z),v,bp,dR),k,far);if(cV.w>.5&&fract(vS*5.)>.6&&z<bp)k*=.3;float fm=(.05+.13*vS)*(.35+.4*zima.x+1.3*zima.z)*(.5+.8*ns(vQ.xz*vec2(17.,11.)+vQ.y*13.));
   if(s>1.95&&z>cA.z){vec2 e=vec2(vQ.x,(cA.w-z)/(cA.w-cA.z)*length(vec2(cA.w-cA.z,H-B)));float a=length(e-vec2(.58*W,-.06)),b=length(e-vec2(-.12*W,-.06));fm*=2.2*(1.-.93*max(smoothstep(.1,.13,a)*smoothstep(.66,.64,a),smoothstep(.1,.13,b)*smoothstep(.6,.58,b)));}
   k=mix(k,vec3(.25,.246,.238),min(fm,.45));c=mix(c,k,gl);xR=mix(xR,.02+.3*fm,gl);xS=mix(xS,.13,gl);xA=mix(xA,1.,gl);xG=gl;}}
 float sw=snow*mix(smoothstep(.55,.9,vN.y)*.4,smoothstep(.43,.63,vN.y+(ns(vQ.xz*3.+vS*9.)-.5)*.22),step(vB,-.5)*step(vS,.82))*(step(vE,.5)+step(7.5,vE));xG*=1.-sw; /* stojící auto má zapadaná i skla */c=mix(c,vec3(.86,.89,.93),sw);xR=mix(xR,.9,sw);xS*=1.-sw;diffuseColor.rgb=c;xE+=c*lampL(1.)*(vE>4.5?.3:.95*xA)*(1.-.5*xG)+li*lc*(vB<0.?0.:(night*2.8+.16+max(vB,0.)*.6));`;
// odraz okolí: obloha v mapě odrazů končí obzorem, pod ním je zem a nad ním nízký pás domů; zespodu světla ubývá
const SHINE = `{vec3 rw=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);float az=atan(rw.x,rw.z)*5.+vW.x*.05,hh=.1+.13*h1(vec2(floor(az),2.))*smoothstep(.5,.2,abs(fract(az)-.5));reflectedLight.indirectSpecular*=mix(1.,mix(.34+.3*xG,.42,smoothstep(-.02,-.5,rw.y)),smoothstep(hh+.04+xR*.5,hh-.04-xR*.5,rw.y))*mix(.5,1.,xA);reflectedLight.indirectDiffuse*=xA*mix(.72,1.18,smoothstep(-.6,1.,inverseTransformDirection(normal,viewMatrix).y));}`;

// prolisy: ostrá hrana ve výši klik a vydutá spodní část dveří, jen sklonem normály
const CREASE = `if(vE<.5&&vQ.w<1.&&cV.z<1.5){float y=vQ.y,B=cB.x,g=cT.w,ez=smoothstep(cB.z-.25,cB.z-.6,abs(vQ.z)),fw=smoothstep(.03,.008,fwidth(y)),l=y-B*(.735+.02*vQ.z/cB.z),da=min(length(vec2(vQ.z-cU.x-cS.w,y-cT.x)),length(vec2(vQ.z-cU.x+cS.w,y-cT.x))),k=smoothstep(cT.x+.07,cT.x+.2,da);
 float t=(l>0.?.17*exp(-l*14.):-.15*exp(l*11.))*fw*mix(.5,1.,k);t+=k*(.3*smoothstep(.13,.0,abs(y-g-.2))-.14*smoothstep(.07,.0,abs(y-g-.37)));normal=normalize(normal+(viewMatrix*vec4(0.,t*ez,0.,0.)).xyz);}`;

export class CarFleet {
  constructor(patch, std, near = 46, far = 400, reach = 110) {
    this.group = new T.Group(); this.r1 = reach * reach; this.r0 = reach > 100 ? 1100 : 450; const few = reach < 100;
    // stín na vlastní karoserii se čte kus nad ní, jinak dělá pruhy
    const lift = m => { const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.vertexShader = s.vertexShader.replace('#include <shadowmap_vertex>', T.ShaderChunk.shadowmap_vertex.replace(/directionalLightShadows\[ i \]\.shadowNormalBias/g, '(directionalLightShadows[i].shadowNormalBias+.3)')); }; return m; };
    this.models = []; this.fin = []; this.todo = CARS.map(c => () => {
      const Z = k => (k - .5) * c.L, wr = wheelR(c), clad = c.body == 'suv' || c.body == 'box';
      const mats = [0, 1, 2].map(l => lift(patch(std({roughness: .3, envMapIntensity: 1.2}), {
        k: 'car', u2: {cA: {value: new T.Vector4(Z(c.t0), Z(c.r1), Z(c.r0), Z(c.t1))}, cB: {value: new T.Vector4(c.H * c.belt, c.H, c.L / 2, c.W / 2)}, cS: {value: new T.Vector4(c.fl, c.gr, c.rl, c.wb / 2)}, cT: {value: new T.Vector4(wr, l > 1 ? 0 : wr + .06, clad ? .055 : .008, clad ? .25 : .19)}, cU: {value: new T.Vector4(c.zo, c.H * c.nose, Z(c.db), Z(c.dt))}, cV: {value: new T.Vector4(c.H * c.deck, c.panel || 0, l, clad || c.body == 'wagon' || c.body == 'mpv' || c.body == 'van' && !c.panel ? 1 : 0)}},
        vd: 'attribute vec4 q;attribute float em;attribute vec3 brk;varying vec4 vQ;varying vec3 vN,vL;flat varying float vE;flat varying float vB,vS;varying vec3 vV;',
        v: `vQ=q;vN=normal;vE=em;vB=brk.x;vS=brk.z;vL=vec3(position.x,position.y,position.z-q.z);if(em>.5&&em<2.5||em>5.5&&em<6.5){float a=brk.y/q.y,ca=cos(a),sa=sin(a);vec2 d=vec2(position.y-q.y,position.z-q.z);d=vec2(d.x*ca-d.y*sa,d.x*sa+d.y*ca);transformed.y=q.y+d.x;transformed.z=q.z+d.y;vec3 nn=vec3(normal.x,normal.y*ca-normal.z*sa,normal.y*sa+normal.z*ca);transformedNormal=normalMatrix*(mat3(instanceMatrix)*nn);vNormal=normalize(transformedNormal);}{vec3 wd=(instanceMatrix*vec4(transformed,1.)).xyz-cameraPosition;vV=wd*mat3(instanceMatrix);}`,
        fd: GLSL, n: CREASE, c: PAINTC, l: SHINE
      })));
      const mk = (lod, cap) => { const m = new T.InstancedMesh(carGeo(c, lod), mats[lod], cap), a = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3); a.setUsage(T.DynamicDrawUsage); m.geometry.setAttribute('brk', a); m.setColorAt(0, new T.Color(1, 1, 1)); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor.setUsage(T.DynamicDrawUsage); m.geometry.computeBoundingSphere(); freeGeo(half(m.geometry, ['position', 'q'])); m.frustumCulled = false; m.castShadow = lod < 2; m.receiveShadow = true; m.count = 0; this.group.add(m); return {m, a, cap}; };
      const o = [null, null, mk(2, far)]; this.fin.push(() => { o[1] = mk(1, near); }, () => { o[0] = mk(0, few ? 6 : 14); }); return o;
    });
    // stín pod autem: jen ztmaví zem, značku v alfě nechá být
    const sm = new T.ShaderMaterial({transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
      vertexShader: 'attribute vec3 sz;varying vec2 p;varying vec3 z;void main(){z=sz;p=position.xz*(sz.xy+.9);vec4 w=instanceMatrix*vec4(p.x,.025,p.y,1.);z.z*=smoothstep(95.,60.,distance(w.xyz,cameraPosition));gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: 'varying vec2 p;varying vec3 z;void main(){vec2 h=z.xy*.5-.22,d=abs(p)-h+.2;float r=length(max(d,0.))+min(max(d.x,d.y),0.)-.2;gl_FragColor=vec4(0.,0.,0.,z.z*(.66*smoothstep(.2,-.2,r)+.26*smoothstep(.62,0.,r)));}'});
    this.sh = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), sm, few ? 120 : 260); this.sz = new T.InstancedBufferAttribute(new Float32Array(this.sh.instanceMatrix.count * 3), 3); this.sz.setUsage(T.DynamicDrawUsage); this.sh.geometry.setAttribute('sz', this.sz); this.sh.instanceMatrix.setUsage(T.DynamicDrawUsage); this.sh.frustumCulled = false; this.sh.count = 0; this.sh.renderOrder = 4; this.group.add(this.sh);
    this.col = new T.Color();
  }
  async build() { for (const f of this.todo) { this.models.push(f()); await pause(); } this.todo = null; }   // modely po jednom, viz pace.js
  async fine() { for (const f of this.fin.splice(0)) { f(); await pause(); } }   // podrobné tvary, z výšky prvního záběru nejsou vidět
  begin(cx, cz) { this.cx = cx; this.cz = cz; this.sh.count = 0; for (const p of this.models) for (const q of p) if (q) q.m.count = 0; }
  // brake: 0 jede, 1 brzdí, -1 zaparkované (nesvítí); way ujetá dráha pro otáčení kol
  put(model, paint, M, brake, way = 0) {
    if (CARS[model].panel && ![0xa9adb0, 0x233f68, 0x86181c, 0x1c5fa8].includes(paint)) paint = 0xd2d3d1;   // firemní dodávky jsou většinou bílé
    const e = M.elements, d = (e[12] - this.cx) ** 2 + (e[14] - this.cz) ** 2, p = this.models[model]; let l = d < this.r0 ? 0 : d < this.r1 ? 1 : 2; while (l < 2 && !(p[l] && p[l].m.count < p[l].cap)) l++; const q = p[l]; if (q.m.count >= q.cap || this.occ?.gone(e[12], e[14], 3, e[13], 3)) return;
    const i = q.m.count++, s = Math.abs(Math.sin(paint * .013 + model * 7.7 + (brake < 0 ? Math.round(e[12] * 2) * .37 + Math.round(e[14] * 2) * 1.93 : 0))) * 97;
    if (d < 9000 && this.sh.count < this.sz.count) { const j = this.sh.count++; this.sh.setMatrixAt(j, M); this.sz.setXYZ(j, CARS[model].W, CARS[model].L, 1); } q.m.setMatrixAt(i, M); q.m.setColorAt(i, this.col.setHex(paint)); q.a.setXYZ(i, brake, way % 1e3, s % 1);
  }
  end() { const k = this.sh.count; if (this.sh.visible = k > 0) { part(this.sh.instanceMatrix, k); part(this.sz, k); }
    for (const p of this.models) for (const q of p) if (q) { const n = q.m.count; if (q.m.visible = n > 0) { part(q.m.instanceMatrix, n); part(q.m.instanceColor, n); part(q.a, n); } } }
}
