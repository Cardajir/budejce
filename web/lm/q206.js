// Dukelská 9 (Pedagogická fakulta): nárožní škola s věží. Půdorys, výšky a střechy podle mapy a výškopisu, členění průčelí, barvy a podoba věže jsou odhad
import {M, hex, arch, face, trim, bands, slope, site, along, finial, xy} from '../kit.js';

const S = {A: [238.1, -393.7], u: [.4489, -.8934], box: [18, 27, -11, -5], at: [1, 20, 38], solid: []};
const P = [[0, 0], [11.95, 0], [11.98, 1.54], [35.1, 1.55], [40.3, 1.24], [40.65, -2.98], [43.5, -17.6], [36.3, -18.7], [35.9, -15.45], [19.4, -15.5], [19.4, -10.2], [7.8, -10.2], [0, -10.7], [0, 0]];
const c = hex(0xc3b48c), g = hex(0xb0a383), t = hex(0xcac5b6), sk = hex(0x8d8b84), ti = hex(0x9c5033), cu = hex(0x7fa597), ln = hex(0x8f948f), dk = hex(0x33373a), E = 18.2;
function school(K, z) {
  const F = site(K, S, z), wall = (l, H, n, front) => {
    const st = l / n, us = Array.from({length: n}, (_, i) => (i + .5) * st), q = us.flatMap(u => [{u, y: 1.35, w: 1.25, h: 2.2, r: front ? .3 : 0, t: 0}, {u, y: 5.75, w: 1.25, h: 2.45, t: 0}, {u, y: 10, w: 1.25, h: 2.35, t: 0}, ...(H > 17 ? [{u, y: 14.1, w: 1.2, h: 2.1, r: front ? .6 : 0, t: 0}] : [])]);
    face(K, l, 4.75, q.filter(a => a.y < 4), {c: front ? g : c, k: front ? M.BOSS : 0, rev: t}); face(K, l, H, q.filter(a => a.y > 4), {c, k: 0, rev: t, h0: 4.75});
    if (!front) { bands(K, 0, l, [[H - .3, H, .25]], t); return; }
    q.forEach(a => trim(K, a, t, {f: .15, ped: a.y > 5 && a.y < 6 ? 1 : 0})); K.box(0, l, 0, .09, -1.5, .8, sk, M.STONE); bands(K, 0, l, [[4.65, 4.85, .14], [4.85, 5, .24], [13.05, 13.2, .1], [H - 1, H - .85, .1], [H - .35, H - .15, .35], [H - .15, H, .55]], t);
    for (let i = 0; i <= n; i++) { const u = Math.max(.32, Math.min(l - .32, i * st)); K.box(u - .28, u + .28, 0, .1, 5, 13.05, t); K.box(u - .36, u + .36, 0, .16, 12.7, 13.05, t); if (i < n) for (let j = 0; j < 7; j++) K.box(i * st + (j + .5) * st / 7 - .1, i * st + (j + .5) * st / 7 + .1, 0, .28, H - .62, H - .38, t); }
  };
  along(F, P, (l, i) => {
    if (i == 1 || i == 12) return face(K, l, E, [], {c, k: 0}); if (i == 7 || i == 9) return wall(l, E, 1); const low = i == 3 || i == 4;
    if (low) { wall(l, 15.4, i == 3 ? 2 : 1, 1); K.box(0, l, -.3, 0, 15.4, 16.3, t); K.box(-.05, l + .05, -.38, .08, 16.3, 16.42, ln, M.STONE); } else wall(l, E, [4, 0, 7, 0, 0, 5, 1, 1, 5, 1, 4, 2][i], i < 6);
  });
  // hlavní vchod v ulici: portál s obloukem a nápis nad ním
  F(11.98, 1.54, 35.1, 1.55); { const u = 11.56; K.box(u - 1.6, u - 1, 0, .4, -.5, 3.9, t, M.STONE); K.box(u + 1, u + 1.6, 0, .4, -.5, 3.9, t, M.STONE); K.box(u - 1.85, u + 1.85, 0, .6, 3.9, 4.25, t, M.STONE); K.prism(arch(u, -.2, 2, 2.5, 1, 12), [], 0, .06, hex(0x4a3323), M.WOOD); K.box(u - .03, u + .03, .06, .1, -.2, 3.2, dk, 0, false); for (const y of [.02, 2.1]) K.box(u - .95, u + .95, .06, .09, y, y + .08, dk, 0, false); K.box(u - 1.5, u + 1.5, 0, .9, -.8, .02, sk, M.STONE); }
  F(0, 0, 1, 0);
  // střechy: do ulice tašky, za hřebenem krátká zadní plocha a plochá část
  const H = E + 2.45, m = -4.2, f = .5, h = E;
  slope(K, [[0, f, h], [11.98, f, h], [11.98, m, H], [0, m, H]], ti, M.TILE); slope(K, [[11.98, 1.55 + f, h], [35.4, 1.55 + f, h], [33, m, H], [11.98, m, H]], ti, M.TILE); K.tri(K.w(11.98, f, h), K.w(11.98, 1.55 + f, h), K.w(11.98, m, H), K.n(-1, 0, 0), t, 0);
  slope(K, [[0, m, H], [33, m, H], [33, -6.8, h + .15], [0, -6.8, h + .15]], ti, M.TILE); for (const [a, b, d0] of [[0, 19.4, -10.4], [19.4, 36, -15.5]]) K.box(a, b, d0, -6.7, h - .3, h + .16, ln, M.STONE);
  slope(K, [[35.4, 1.55 + f, h], [35.4, -3.4, h], [33, m, H]], ti, M.TILE); slope(K, [[35.4, -3.4, h], [41.5, -3, h], [44, -17.6, h], [38.6, -16.4, H - 1], [38, -6, H - 1], [33, m, H]], ti, M.TILE); slope(K, [[33, m, H], [38, -6, H - 1], [38.6, -16.4, H - 1], [35.7, -15.6, h], [33, -6.8, h]], ti, M.TILE);
  // stěny nad nižším nárožím a jeho terasa
  F(35.1, 1.55, 35.1, -3); face(K, 4.55, E, [], {c, k: 0, h0: 14}); F(35.1, -3, 40.65, -3); face(K, 5.55, E, [{u: 2.7, y: 15.6, w: 1.1, h: 2, t: 2}], {c, k: 0, h0: 14}); F(0, 0, 1, 0);
  slope(K, [[35.1, 1.5, 15.42], [40.25, 1.2, 15.42], [40.6, -3, 15.42], [35.1, -3, 15.42]], ln, M.STONE);
  for (const [u, d] of [[4, -6.2], [9.5, -4.6], [17, -4.6], [23.5, -6.2], [37.5, -11]]) { K.box(u - .45, u + .45, d - .3, d + .3, h, H + 1.1, hex(0x8a5a48), M.BRICK); K.box(u - .52, u + .52, d - .37, d + .37, H + 1.1, H + 1.22, sk, M.STONE); }
  // věž: ciferníky na všech stranách a měděná střecha
  const [u, d, r, T] = [29.1, -9.3, 3.05, 27.2], k = [[u - r, d + r], [u + r, d + r], [u + r, d - r], [u - r, d - r], [u - r, d + r]];
  along(F, k, l => {
    const o = l / 2; face(K, l, T, [-1.2, 0, 1.2].map(e => ({u: o + e, y: 20.3, w: .75, h: 1.75, r: .37, t: 5, m: 1})), {c, k: 0, rev: t, h0: 17.5}); for (const e of [.3, l - .3]) K.box(e - .3, e + .3, 0, .1, 19.6, T - .7, t);
    bands(K, 0, l, [[19.4, 19.6, .15], [22.6, 22.8, .15], [T - .7, T - .5, .15], [T - .25, T, .5]], t);
    const ring = R => Array.from({length: 28}, (_, i) => [o + Math.cos(i * Math.PI / 14) * R, 24.65 + Math.sin(i * Math.PI / 14) * R]);
    K.prism(ring(1.32), [ring(1.12)], 0, .16, t);
  });
  F(0, 0, 1, 0); const q = (e, h) => [[u - e, d + e, h], [u + e, d + e, h], [u + e, d - e, h], [u - e, d - e, h]]; for (const [a, b, e, h1] of [[r + .5, T, 2.3, T + 1.7], [2.3, T + 1.7, .25, T + 5.4]]) { const p = q(a, b), s = q(e, h1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; slope(K, [p[i], p[j], s[j], s[i]], cu, M.COPPER); } } finial(K, u, d, T + 5.3, .8, cu);
}
// středy ciferníků [x, y, výška nad patou, natočení]; čas na nich kreslí main.js stejně jako na radnici
export const dials = z => { const h = Math.min(...S.at.map(u => z(...xy(S, u, 5)))) + 24.77; return [[S.u[1], -S.u[0]], S.u, [-S.u[1], S.u[0]], S.u.map(v => -v)].map(([a, b]) => { const [x, y] = xy(S, 29.1, -9.3); return [x + a * 3.12, y + b * 3.12, h, Math.atan2(a, -b)]; }); };
export default [[S, school]];
