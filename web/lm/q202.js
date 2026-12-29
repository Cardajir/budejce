// Hotelový blok mezi náměstím a Širokou: v mapě jedna plná stavba, ve skutečnosti zadní trakty kolem vyvýšeného dvora na střeše garáží.
// Obrys z OSM, výšky z DMP, dvůr podle leteckého snímku; barvy a rozvržení oken jsou odhad.
import * as T from 'three';
import {M, hex, mix, face, bands, slope, site} from '../kit.js';

// u podél Široké k východu, d do ulice; druhá osa je rovnoběžná s jižní stranou náměstí a d míří do dvora
const S = {A: [-45, -159.5], u: [.9927, -.1208], box: [23.4, 24.8, -32.8, -31.4], at: [6, 20, 36], solid: [], gone: [[-17.2, -130.5]]}, B = {A: [-20.9, -87.5], u: [.9875, -.1572]};
const YARD = [[1, -14], [6.2, -30.5], [14.7, -49], [14.9, -56], [39.3, -56], [37.6, -33.5], [36.2, -25.4], [44.4, -25.4], [42.2, -8]], P = 8.4;

function court(K, z) {
  const F = site(K, S, z), G = site(K, B, z), wh = hex(0xb9b4a8), wn = hex(0xb8b7b1), gr = hex(0x5e6163), pv = hex(0xa8a398);
  // zeď s řadami oken; ys jsou výšky parapetů, sh výklady v přízemí
  const wall = (f, a, b, c, H, ys, {h0 = -1.5, step = 2.75, w = 1.05, h = 1.65, tr = wn, gate} = {}) => { const L = f(...a, ...b), n = Math.max(1, Math.floor((L - 1) / step)), ws = []; for (const y of ys) for (let i = 0; i < n; i++) { const u = (i + .5) * L / n; if (gate == null || y > 3.2 || Math.abs(u - gate) > 2.8) ws.push({u, y, w: y < 1 ? 1.5 : w, h: y < 1 ? 2.3 : h, t: 5, m: 2}); } face(K, L, H, ws, {c, k: 0, rev: tr, h0});
    for (const q of ws) { K.box(q.u - q.w / 2 - .14, q.u + q.w / 2 + .14, 0, .1, q.y - .1, q.y, tr); K.box(q.u - q.w / 2 - .12, q.u + q.w / 2 + .12, 0, .06, q.y + q.h, q.y + q.h + .14, tr); } return L; };
  // pilíř dvora a jeho dlažba
  { const V = YARD.map(p => new T.Vector2(...p)); F(0, 0, 1, 0); for (const t of T.ShapeUtils.triangulateShape(V, [])) K.tri(...t.map(i => K.w(...YARD[i], P)), K.n(0, 0, 1), pv, M.PLA); for (let i = 1; i < YARD.length; i++) { const L = F(...YARD[i - 1], ...YARD[i]); face(K, L, P + 1, [], {c: wh, k: 0, h0: P - .1}); F(...YARD[i], ...YARD[i - 1]); face(K, L, P + 1, [], {c: wh, k: 0}); } }
  // dva domy do Široké: sedlová střecha, vikýře
  for (const [a, b, c, H, R, dp, n0, n1] of [[0, 21.2, hex(0xbfa983), 13.4, 17.7, -16.6, 4, 3], [21.2, 42.2, hex(0xaeb0a6), 13.7, 17.1, -15, 6, 6]]) {
    const m = dp / 2, tl = hex(b < 22 ? 0x7a5145 : 0x845a4a), L = b - a; wall(F, [a, 0], [b, 0], c, H, [.45, 4.6, 7.7, 10.8], {gate: b < 22 ? L - 3 : null}); bands(K, 0, L, [[3.7, 3.95, .1], [H - .35, H - .15, .14], [H - .15, H, .28]], wn);
    if (b < 22) { K.box(L - 4.9, L - 1.1, 0, .1, 0, 3.3, wn); K.glass(L - 3, 0, 3.2, 3, .12, 2, .3, 2); } else K.glass(L / 2, 0, 1.4, 2.7, .03, 2, .6, 2);
    wall(F, [b, dp], [a, dp], c, H, [P + 1, P + 3.2].filter(y => y + 1.5 < H), {h0: P - .2, h: 1.4});
    for (const [p, q] of [[[a, dp], [a, 0]], [[b, 0], [b, dp]]]) { const l = F(...p, ...q); K.prism([[0, -1.5], [l, -1.5], [l, H], [l / 2, R - .05], [0, H]], [], -.3, 0, c, 0, null, true); }
    F(0, 0, 1, 0); slope(K, [[a, .35, H - .1], [b, .35, H - .1], [b, m, R], [a, m, R]], tl, M.TILE); slope(K, [[b, dp - .3, H - .1], [a, dp - .3, H - .1], [a, m, R], [b, m, R]], tl, M.TILE); K.box(a, b, m - .13, m + .13, R - .08, R + .08, mix(tl, [0, 0, 0], .2), M.TILE); K.box(a, b, .3, .42, H - .16, H - .04, gr, M.SHEET);
    const k = (R - H) / -m, dorm = (u, s) => { const f = s > 0 ? -1.6 : dp + 1.6, g = s > 0 ? -5 : dp + 5, h = H + 1.6 * k; K.box(u - .75, u + .75, Math.min(f, g), Math.max(f, g), h - .1, h + 1.75, gr, M.SHEET); if (s > 0) K.glass(u, h + .3, 1, 1.2, f + .03, 5, .4, 2); };
    for (let i = 0; i < n0; i++) dorm(a + (i + .5) * L / n0, 1); for (let i = 0; i < n1; i++) dorm(a + (i + .5) * L / n1, -1);
    for (const u of [a + L * .3, a + L * .78]) { K.box(u - .3, u + .3, m - 1.2, m - .5, R - .8, R + 1.1, hex(0x7d4a3a), M.BRICK); K.box(u - .36, u + .36, m - 1.26, m - .44, R + 1.1, R + 1.2, wn); }
  }
  // zadní trakty domů z náměstí: hlavní hmota a dvě křídla do dvora
  for (const [a, b, d0, d1, H, R, c] of [[0, 24.8, 0, 15.6, 20, 22.5, hex(0xc0b18f)], [0, 4.6, 15.6, 24.6, 17.6, 18.7, hex(0xb9b3a4)], [17, 24.8, 15.6, 24, 19.4, 21.6, hex(0xc0b18f)]]) {
    const tl = hex(0x7e5548), w = b - a > 12, o = {h0: d0 ? P - .2 : -1.5, h: 1.5, step: 2.9}, ys = [P + 1, P + 4, P + 7].filter(y => y + 1.6 < H);
    wall(G, [a, d1], [b, d1], c, H, ys, o); wall(G, [b, d1], [b, d0], c, H, d0 && b > 20 ? [] : ys, o); wall(G, [a, d0], [a, d1], c, H, d0 && a < 1 ? [] : ys, o); if (!d0) { const l = G(b, 0, a, 0); face(K, l, H, [], {c, k: 0}); }
    G(0, 0, 1, 0); const q = .3, e = [a, b, d0, d1], mu = (a + b) / 2, md = (d0 + d1) / 2;
    if (w) { slope(K, [[a, d1 + q, H], [b, d1 + q, H], [b, md, R], [a, md, R]], tl, M.TILE); slope(K, [[b, d0, H], [a, d0, H], [a, md, R], [b, md, R]], tl, M.TILE); for (const u of [a, b]) { K.tri(K.w(u, d0, H), K.w(u, d1, H), K.w(u, md, R), K.n(u ? 1 : -1, 0, 0), c, 0); } }
    else { slope(K, [[b + q, d1 + q, H], [b + q, md - 4.6, H], [mu, md - 6, R], [mu, d1 - 2.5, R]], tl, M.TILE); slope(K, [[a - q, md - 4.6, H], [a - q, d1 + q, H], [mu, d1 - 2.5, R], [mu, md - 6, R]], tl, M.TILE); slope(K, [[a - q, d1 + q, H], [b + q, d1 + q, H], [mu, d1 - 2.5, R]], tl, M.TILE); }
  }
  // skleněný přístřešek uprostřed dvora a řada slunečníků u západní zdi
  F(0, 0, 1, 0); const gl = hex(0x9fb0b4); for (const [u0, u1, d0, d1] of [[19.4, 29.4, -42.5, -29]]) { K.box(u0, u1, d0, d1, P, P + .5, wn); const m = (u0 + u1) / 2; for (const s of [0, 1]) slope(K, s ? [[u0, d0, P + .5], [u0, d1, P + .5], [m, d1, P + 1.9], [m, d0, P + 1.9]] : [[u1, d1, P + .5], [u1, d0, P + .5], [m, d0, P + 1.9], [m, d1, P + 1.9]], gl, M.SHEET); for (const d of [d0, d1]) K.tri(K.w(u0, d, P + .5), K.w(u1, d, P + .5), K.w(m, d, P + 1.9), K.n(0, d == d1 ? 1 : -1, 0), gl, M.SHEET); for (let d = d0; d <= d1 + .01; d += 1.35) for (const s of [-1, 1]) K.limb([m, d, P + 1.94], [m + s * 5, d, P + .54], .05, .05, wn, M.SHEET, 4); }
}
export default [[S, court]];
