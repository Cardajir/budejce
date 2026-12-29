// Vybavení obchodů: přístřešky a řady vozíků, sloupky u vchodu, palety se zbožím, květiny, vlajky a návěsy u ramp.
// Obchod, jeho jméno a parkoviště jsou z mapy; kde co stojí a kolik toho je, je odhad. Nic nestojí v pruhu, na stání s autem ani v domě.
import * as T from 'three';
import {tiled, box, cyl} from './street.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Rows} from './mem.js';

export const FOOD = /^(albert|lidl|billa|penny|kaufland|tesco|globus|coop|norma|jip cash)/i, DIY = /^(bauhaus|baumax|uni hobby|obi|hornbach|mountfield|dek)/i;
const M4 = (z, h = 0) => (M, [x, y, a]) => M.makeRotationY(a).setPosition(x, z(x, y) + h, -y);
// řada zasunutých vozíků dlouhá 2,3 m, držadla na straně -x
const carts = () => {
  const C = 0x9aa0a3, D = 0x2b2e30, G = [], rail = (y, w, x0, x1) => { for (const e of [-1, 1]) G.push(box(x1 - x0, .014, .014, (x0 + x1) / 2, y, e * w, C)); };
  for (const [y, w] of [[.98, .27], [.86, .262], [.74, .255], [.62, .245], [.5, .235]]) rail(y, w, -.95, 1.12); rail(.16, .24, -.9, 1.1);
  for (let k = 0; k < 6; k++) { const x = -1.08 + k * .28; G.push(box(.035, .035, .54, x - .06, 1.06, 0, k % 2 ? 0x8f2a26 : 0x3a4045), box(.02, .1, .02, x, 1.01, -.26, C), box(.02, .1, .02, x, 1.01, .26, C), box(.014, .5, .014, x + .1, .74, -.258, C), box(.014, .5, .014, x + .1, .74, .258, C), box(.012, .3, .5, x + .13, .78, 0, k ? 0x7d8385 : 0x8a9092), box(.03, .42, .03, x + .04, .3, -.24, C), box(.03, .42, .03, x + .04, .3, .24, C)); for (const e of [-.23, .23]) G.push(box(.1, .1, .03, x + .04, .05, e, D)); }
  G.push(box(.014, .5, .46, 1.12, .74, 0, 0x8a9092)); for (const e of [-.23, .23]) G.push(box(.1, .1, .03, 1.05, .05, e, D)); return mergeGeometries(G);
};
// paleta s pytli (posypová sůl, pelety, substrát) pod fólií
const pallet = (a, b) => { const G = [box(1.2, .03, .8, 0, .13, 0, 0x9a7c55), ...[-.35, 0, .35].map(z => box(1.2, .1, .1, 0, .06, z, 0x84683f))]; for (let k = 0; k < 7; k++) for (const x of [-.29, .29]) for (const z of [-.2, .2]) G.push(box(.55 - (k % 2) * .03, .115, .37, x + (k % 3 - 1) * .008, .21 + k * .125, z, k == 3 && x > 0 ? b : a)); return mergeGeometries(G); };
// klec s plynovými lahvemi
const gas = () => { const F = 0x7d8488, G = [box(2, .05, .8, 0, .08, 0, F), box(2, .04, .8, 0, 1.75, 0, F)]; for (const x of [-1, 0, 1]) for (const z of [-.38, .38]) G.push(box(.04, 1.7, .04, x * .98, .9, z, F)); for (const y of [.55, 1.05, 1.5]) for (const z of [-.38, .38]) G.push(box(2, .02, .02, 0, y, z, F)); for (let k = 0; k < 6; k++) for (const z of [-.17, .17]) G.push(cyl(.145, .55, -.82 + k * .33, .4, z, k % 4 == 1 ? 0x8a3a2c : 0x9ba1a3, 8), cyl(.07, .1, -.82 + k * .33, .73, z, 0x55595c, 6)); return mergeGeometries(G); };
// stojan s květinami, jen v teplé části roku
const ball = (r, x, y, z, c, h = 1) => { const g = new T.IcosahedronGeometry(r).scale(1, h, 1).rotateY(x * 9 + y * 5).translate(x, y, z), k = new T.Color(c), n = g.attributes.position.count; g.deleteAttribute('uv'); g.setAttribute('color', new T.Float32BufferAttribute(Array.from({length: n * 3}, (_, i) => k.toArray()[i % 3]), 3)); return g; };
const flowers = () => { const G = [], P = [0x9c4a62, 0xc2a044, 0xd2cec2, 0x7a5a8a, 0xa84f38], R = s => { const v = Math.sin(s * 91.7) * 4375.85; return v - Math.floor(v); }; let s = 0; for (const [y, z] of [[.25, .32], [.6, .08], [.95, -.16]]) { G.push(box(1.8, .04, .34, 0, y, z, 0x8b8f90)); for (let k = 0; k < 8; k++) { s++; const x = -.78 + k * .22 + R(s) * .04, q = z + R(s + 40) * .06 - .03, h = .19 + R(s + 9) * .08, c = P[Math.floor(k / 3 + y * 4) % 5]; G.push(cyl(.065, .11, x, y + .075, q, 0x5e4636, 6), ball(.115, x, y + h, q, k % 2 ? 0x42603a : 0x37532f, .8)); if (R(s + 5) < .8) for (let e = 0; e < 4; e++) { const a = e * 1.6 + s; G.push(ball(.035, x + Math.cos(a) * .065, y + h + .07 + R(s + e) * .03, q + Math.sin(a) * .065, c, .7)); } } } for (const x of [-.88, .88]) G.push(box(.04, 1, .04, x, .5, -.3, 0x8b8f90), box(.04, .5, .04, x, .25, .42, 0x8b8f90)); return mergeGeometries(G); };
const bin = () => mergeGeometries([cyl(.2, .85, 0, .43, 0, 0x6f7578, 10), cyl(.215, .1, 0, .9, 0, 0x33373a, 10)]);

// místa pro vybavení; stání, na kterých stojí přístřešek, se z parkoviště vyřadí
export function retail({halls, PK, tr, gs, solid, zat, cells, mobile}) {
  const {C} = halls, W = [], P = [[], [], []], F = [], B = [], E = [], rnd = s => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); }, all = halls.list.filter(h => h.R && (h.kd < 2 || h.kd == 3 || h.kd == 7));
  const lane = (x, y, r) => { for (const e of tr.near(x, y)) if (tr.proj(e, x, y)[0] < e.hw + r) return true; return false; }, spots = function* (x, y, r) { for (let i = Math.floor((x - r) / 200); i <= Math.floor((x + r) / 200) + 1; i++) for (let j = Math.floor((y - r) / 200); j <= Math.floor((y + r) / 200) + 1; j++) for (const q of PK.get(i * 4096 + j) || []) if (Math.abs(q[0] - x) < r && Math.abs(q[1] - y) < r) yield q; };
  const free = (x, y, r) => { if (lane(x, y, r + .3) || solid(x, y, r)) return false; for (const q of spots(x, y, r + 3)) { const c = Math.cos(q[2]), s = Math.sin(q[2]), a = q[0] - x, b = q[1] - y; if (Math.abs(a * c + b * s) < 2.5 + r && Math.abs(b * c - a * s) < 1.1 + r) return false; } return gs.nearest(x, y, q => q[1] < 10)[0] > r + .9; };
  const put = (q, x, y, touch) => { const c = halls.cellAt(x, y); (c.x ||= []).push(q); c.re = 1; }, hard = (...q) => halls.solid.push(q);
  for (const h of all) {
    const r = h.R.find(r => r.f == 1), g = h.R.find(r => r.f == 2), names = [h.nm, ...h.sn].filter(Boolean), food = names.find(n => FOOD.test(n)), diy = names.find(n => DIY.test(n)), sd = h.s % 1e4 + h.i, at = (r, u, d) => [r.x + r.ux * u + r.uy * d, r.y + r.uy * u - r.ux * d];
    if (r && (h.kd < 2 || h.kd == 7)) {
      const a = Math.atan2(r.uy, r.ux), L = r.L, ew = h.kd == 7 ? 1.1 : Math.min(4.2, Math.max(1.8, L * .09)), z = h.kd == 7 ? L * .5 - .6 : Math.min(L * .5 - 1.5, ew + Math.max(7, L * .27)), flat = q => Math.abs(zat(...q) - h.base - r.g) < .35, wall = (l, u, d, w) => { const q = at(r, u, d); if (u < w || u > L - w || !flat(q) || !free(...q, Math.min(.5, d - .06))) return false; l.push([...q, a]); hard(...q, a, w, .5); return true; };
      if (h.kd < 2 && L > 7) {
        for (const e of [-1, 1]) wall(B, L / 2 + e * (ew + 1.4), .45, .3);
        if (L > 20) for (let k = Math.floor(ew / 1.7), u = -k; u <= k; u++) { const q = at(r, L / 2 + u * 1.7, 4.3); if (flat(q) && free(...q, .15)) { put([0, ...q, a], ...q); hard(...q, a, .1, .1); } }
        // zboží u plné stěny vedle výloh
        const s0 = L / 2 - z; if ((food || diy) && s0 > 2.2) for (let u = s0 - 1, n = 0; u > .8 && n < (diy ? 9 : 3); u -= 1.4, n++) wall(P[Math.floor(rnd(sd + n) * 3)], u, .7, .65);
        if (food || diy) { wall(E, L / 2 + z + 1.4, .65, 1); for (let k = 0; k < (h.nm == 'DEK' ? 0 : diy ? 4 : 2); k++) wall(F, L / 2 - ew - 3 - k * 2.1, .62, .9); }
        if (h.kd == 0 && L > 34) for (let k = 0; k < 3; k++) { const q = at(r, L / 2 + ew + 3.2 + k * 1.75, 1.45); W.push([...q, a + Math.PI / 2]); if (!k) for (const o of [1.75]) hard(...at(r, L / 2 + ew + 3.2 + o, 1.45), a, 2.6, 1.2); }
      } else if (h.kd == 7 && L > 8) wall(E, 1.4, .65, 1);
      // přístřešky na vozíky zaberou vždy dvě sousední stání
      if (h.kd < 2 && (food || diy)) {
        const m = at(r, L / 2, 0), S = []; for (const q of spots(...m, 95)) { const x = q[0] - m[0], y = q[1] - m[1], d = x * r.uy - y * r.ux, u = x * r.ux + y * r.uy; if (q[7] == 1 && d > 9 && Math.hypot(u, d) < 90) S.push([Math.abs(Math.hypot(u, d) - 32) + rnd(q[0] + q[1]) * 4, q]); } S.sort((a, b) => a[0] - b[0]);
        const N = Math.min(5, Math.max(1, Math.round(S.length / 45))), put2 = []; for (const [, q] of S) {
          if (put2.length >= N || S.length < 12) break; if (put2.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < 30)) continue; const c = Math.cos(q[2]), s = Math.sin(q[2]); let o = null, w = 0; for (const [, p] of S) { const x = p[0] - q[0], y = p[1] - q[1], v = Math.abs(y * c - x * s); if (p !== q && Math.abs(x * c + y * s) < .5 && v > 2.1 && v < 3) { o = p; w = v; } } if (!o) continue;
          const x = (q[0] + o[0]) / 2, y = (q[1] + o[1]) / 2; let b = Math.atan2(o[1] - q[1], o[0] - q[0]); if ((x - m[0]) * Math.sin(b) - (y - m[1]) * Math.cos(b) > 0) b += Math.PI;   // otevřená strana k obchodu
          if (solid(x, y, 2) || lane(x, y, 2.6)) continue; put2.push([x, y]); const n = food || diy, kc = Math.cos(b), ks = Math.sin(b); put([1, x, y, b, w * 2 - .25, n], x, y);
          for (const p of [q, o]) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const k = (Math.floor(p[0] / 200) + i) * 4096 + Math.floor(p[1] / 200) + j, l = PK.get(k); if (!l) continue; const t = [...l].filter(z => Math.abs(z[0] - p[0]) > .01 || Math.abs(z[1] - p[1]) > .01); if (t.length < l.length) { const R = new Rows([0, 0, 0, 0, 0, 0, 0, 0]); for (const z of t) R.push(z); PK.set(k, R); } }
          for (const u of [-w * .72, -w * .24, w * .24, w * .72]) for (const [d, p] of [[-1.05, .8], [1.3, .35]]) if (rnd(x + u + d) < p) W.push([x + kc * u + ks * d, y + ks * u - kc * d, b + Math.PI / 2]);
          for (const u of [-1, 0, 1]) hard(x + kc * u * (w - .2), y + ks * u * (w - .2), b, u ? .15 : w * .8, u ? 2.3 : 2);
        }
      }
    }
    // návěs přistavený k rampě, jen kde má za sebou rovný příjezd
    if (g && (h.kd == 0 || h.kd == 3) && g.L > 9) {
      const a = Math.atan2(g.uy, g.ux), n = h.kd ? Math.max(1, Math.floor((g.L - 2) / 4.6)) : Math.min(2, Math.floor((Math.min(g.L * .6, 20) - 1) / 5)), cw = h.kd ? (g.L - 2) / n : 5; let c = 0;
      for (let k = 0; k < n && c < 5; k++) { if (h.kd && k % 9 == 8 || rnd(sd + k * 3.7) > (h.kd ? .4 : .75)) continue; const u = 1 + (k + .5) * cw, z0 = h.base + g.g; let ok = true; for (let d = 1.6; d < 15.6 && ok; d += 2) { const p = at(g, u, d); ok = Math.abs(zat(...p) - z0) < .45 && free(...p, 1.15); } if (!ok || gs.nearest(...at(g, u, 15), q => q[1] < 10)[0] > 22) continue;
        const p = at(g, u, 7.5); put([2, ...at(g, u, .75), a, z0, rnd(sd + k)], ...p); c++; for (let d = 2.8; d < 14; d += 3.6) hard(...at(g, u, d + .4), a, 1.3, 1.9); }
    }
  }
  // vlajky vedle velkých stožárů s cedulí
  for (const [x, y, a, ni, hh] of halls.D.mast) { const n = halls.D.names[ni]; if (hh < 9 && !FOOD.test(n) || !FOOD.test(n) && !DIY.test(n)) continue; for (const e of [1, -1]) { const L = [3.2, 5.2, 7.2].map(k => [x + Math.cos(a) * k * e, y + Math.sin(a) * k * e]); if (!L.every(q => free(...q, .5))) continue; for (const q of L) { put([3, ...q, a, n], ...q); hard(...q, a, .1, .1); } break; } }
  const G = new T.Group(), k = mobile ? .6 : 1, up = M4(zat, .02), add = (l, geo, d) => { if (!l.length) return null; const t = tiled(l, geo, halls.im, cells, d * k + 60, up, !mobile, 160); G.add(t); return t; };
  add(W, carts(), 130); add(P[0], pallet(0xc9c8c2, 0x2f5f8a), 170); add(P[1], pallet(0x8d8f8c, 0x6b7a3a), 170); add(P[2], pallet(0xb9a98c, 0x8a4a35), 170); add(E, gas(), 150); add(B, bin(), 130); const f = add(F, flowers(), 150);
  G.set = m => { if (f) f.visible = m > 3 && m < 11; }; G.n = {carts: W.length, pallets: P.map(l => l.length), gas: E.length, flowers: F.length, bins: B.length}; return G;
}

// díly, které nesou barvu firmy, se kreslí se zdmi buňky; frame je stavebnice z halls.js, počátek je posunutý, aby kvádry měly i zadní stěnu
export function extra([t, x, y, a, p, q], frame, zat, cols) {
  const c = Math.cos(a), s = Math.sin(a), z = t == 2 ? p : zat(x, y), F = frame(x - s * 20, y + c * 20, c, s, z), b = (u0, u1, d0, d1, ...r) => F.bx(u0, u1, d0 + 20, d1 + 20, ...r), ST = [.5, .52, .53], GR = [.3, .31, .32], DK = [.045, .047, .05], dim = l => l.map(v => v * .7);
  if (t == 0) { b(-.055, .055, -.055, .055, -.1, .95, ST, .8); b(-.06, .06, -.06, .06, .78, .84, [.55, .53, .45], .8); }
  else if (t == 1) {   // přístřešek: šířka p, hloubka 4,7 m
    const w = p / 2, B = cols(q) || [[.3, .32, .34], [.85, .85, .82]], D = 2.35; for (const u of [-w, 0, w]) for (const d of [-D, D]) b(u - .04, u + .04, d - .04, d + .04, -.1, u ? 2.1 : 2.42, ST, .8);
    for (const e of [-w, w]) { for (const h of [.3, .62, .94]) b(e - .02, e + .02, -D, D, h, h + .04, ST, .8); b(e - .012, e + .012, -D + .1, D - .1, 1.05, 2, [.34, .4, .41], .6); } for (const h of [.3, .62, .94]) b(-w, w, -D - .02, -D + .02, h, h + .04, ST, .8);
    const n = 6; for (let k = 0; k < n; k++) { const f = i => 2.12 + .34 * Math.sin(Math.PI * i / n), u0 = -w - .1 + (p + .2) * k / n, u1 = u0 + (p + .2) / n, h0 = f(k), h1 = f(k + 1), P = (u, d, h) => F.w(u, d + 20, h), l = Math.hypot(u1 - u0, h1 - h0), N = F.n(-(h1 - h0) / l, 0, (u1 - u0) / l), M = N.map(v => -v); F.quad(P(u0, D + .15, h0), P(u1, D + .15, h1), P(u1, -D - .15, h1), P(u0, -D - .15, h0), N, [.27, .32, .33], .8); F.quad(P(u0, -D - .15, h0 - .02), P(u1, -D - .15, h1 - .02), P(u1, D + .15, h1 - .02), P(u0, D + .15, h0 - .02), M, [.36, .41, .42], .6); }
    b(-w - .1, w + .1, D + .1, D + .18, 1.98, 2.36, dim(B[0]), .8); F.sign(q, 0, D + 20.2, 2.03, .29, p * .6, null, B[1]);
  } else if (t == 2) {   // návěs bez tahače: zadní dveře u rampy, opěrné nohy vpředu
    const W = q < .5 ? [.5, .51, .505] : q < .7 ? [.5, .53, .55] : q < .85 ? [.16, .22, .34] : [.42, .13, .1]; b(-1.25, 1.25, 0, 13.4, 1.15, 3.95, W, .8); for (const e of [-1, 1]) { for (let d = .6; d < 13.3; d += 1.28) b(e * 1.262 - .012, e * 1.262 + .012, d, d + .05, 1.2, 3.9, W.map(v => v * .72), .8); for (let d = .3; d < 13; d += .8) b(e * 1.27 - .012, e * 1.27 + .012, d, d + .4, 1.22, 1.29, [.6, .5, .08], .8); } b(-1.27, 1.27, 0, .08, 1.1, 4, GR, .8); b(-1.27, 1.27, 13.36, 13.46, 1.1, 4, GR, .8); b(-1.27, 1.27, -.01, 13.4, 1.08, 1.2, DK, .8); for (const e of [-.5, .42]) b(e, e + .08, .3, 13, .82, 1.1, DK, .8);
    if (q < .5) b(-.95, .95, 13.46, 13.95, 2.3, 3.8, [.55, .56, .56], .8);   // chladicí jednotka
    for (const d of [2.4, 3.7, 5]) for (const e of [-1, 1]) { const u = e * 1.05; b(u - .19, u + .19, d - .5, d + .5, .27, .76, DK, .8); b(u - .185, u + .185, d - .38, d + .38, .1, .94, DK, .8); b(u - .18, u + .18, d - .2, d + .2, 0, 1.02, DK, .8); b(e > 0 ? u + .19 : u - .2, e > 0 ? u + .2 : u - .19, d - .22, d + .22, .3, .74, [.4, .41, .42], .8); }
    for (const e of [-1, 1]) { b(e * .85 - .07, e * .85 + .07, 10.9, 11.05, .05, 1.1, GR, .8); b(e * .85 - .16, e * .85 + .16, 10.8, 11.15, 0, .06, GR, .8); b(e * 1.2 - .03, e * 1.2 + .03, 6.2, 10.4, .5, .95, [.45, .46, .46], .8); } b(-1.2, 1.2, .1, .2, .5, .62, [.5, .12, .08], .8);
  } else if (t == 3) {   // žerď s vlajkou jen v barvách, bez znaku
    const B = cols(p) || [[.3, .32, .34], [.8, .8, .78]]; b(-.045, .045, -.045, .045, -.1, 7.6, [.58, .59, .59], .8); b(-.2, .2, -.2, .2, -.2, .06, GR); const n = 5, f = i => .09 * Math.sin(i * 1.3 + x) * i / n; for (let k = 0; k < n; k++) for (const [h0, h1, C] of [[4.5, 5.2, B[1]], [5.2, 7.4, B[0]]]) { const u0 = .06 + k * .22, u1 = u0 + .22, P = (u, d, h) => F.w(u, d + 20, h), A = f(k), E = f(k + 1), v = k * .02, N = F.n(-(E - A) / .22, 1, 0), M = N.map(v => -v), K = dim(C); F.quad(P(u0, A, h0 - v), P(u1, E, h0 - v - .02), P(u1, E, h1 - v - .02), P(u0, A, h1 - v), N, K, .8); F.quad(P(u1, E, h0 - v - .02), P(u0, A, h0 - v), P(u0, A, h1 - v), P(u1, E, h1 - v - .02), M, K, .8); }
  }
}
