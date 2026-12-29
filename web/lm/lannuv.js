// Lannův rodný dům s barokním štítem a Lannova loděnice s oblouky, levý břeh Vltavy; u běží od jihu k severu podél východního průčelí
import {M, hex, mix, arch, rect, trim, bands, slope, site} from '../kit.js';

const WH = hex(0xc6c5bf), TR = hex(0xcfcec9), TI = hex(0xa65f43), DK = hex(0x33261f), BR = hex(0x5e3528), SH = hex(0x8c4238), CAP = hex(0x84604f);
// vikýř na střeše, která od okapu (d = 0, výška E) stoupá sklonem s: šířka w, čelo ve hloubce d0
function dormer(K, u, d0, E, s, w, hh, {rr = w * .42, o = .28, wall = WH, roof = TI, k = M.TILE, gw = w - .5, gh = hh - .4, m = 2, tr = BR} = {}) {
  const at = h => (E - h) / s, y = E - d0 * s, t = y + hh, r = t + rr, a = w / 2, b = a + o, e = t - .06, f = d0 - b * .75, q = (x, d, h) => K.w(x, d, h);
  K.quad(q(u - a, d0, y - .1), q(u + a, d0, y - .1), q(u + a, d0, t), q(u - a, d0, t), K.n(0, 1, 0), wall, M.PLA);
  for (const z of [-1, 1]) { K.tri(q(u + z * a, d0, y - .1), q(u + z * a, d0, t), q(u + z * a, at(t), t), K.n(z, 0, 0), wall, M.PLA); slope(K, [[u + z * b, d0 + o, e], [u + z * b, at(e), e], [u, at(r), r], [u, f, r]], roof, k); K.box(u + z * b - .04, u + z * b + .04, at(e) + .1, d0 + o, e - .1, e - .01, tr, M.WOOD); }
  slope(K, [[u - b, d0 + o, e], [u + b, d0 + o, e], [u, f, r]], roof, k); K.box(u - b, u + b, d0 + .02, d0 + o - .02, e - .12, e - .01, tr, M.WOOD);
  K.glass(u, y + .16, gw, gh, d0 + .04, 5, (u * .37 + 9) % 1, m); K.box(u - gw / 2 - .08, u + gw / 2 + .08, d0, d0 + .1, y + .06, y + .15, tr, M.WOOD);
}
// lem štítu podle obrysu
const coping = (K, p, d0, d1, c, t = .13) => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[1] - a[1]) / l * t, y = (a[0] - b[0]) / l * t, e = (b[0] - a[0]) / l * .03, g = (b[1] - a[1]) / l * .03; K.prism([[a[0] - e, a[1] - g], [b[0] + e, b[1] + g], [b[0] + e + x, b[1] + g + y], [a[0] - e + x, a[1] - g + y]], [], d0, d1, c, M.TILE, null, true); } };
const win = (K, q) => { K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, -.16, q.t ?? 5, (q.u * .377 + q.y * .13) % 1, q.m ?? 2); };

// ---------- rodný dům
const S = {A: [-663.77, 426.27], u: [-.4213, .9069], box: [0, 31, -11.6, .5], at: [2, 9, 16, 26], solid: [[10.2, 10.6, 0, 1.6], [12.1, 12.5, 0, 1.6]]};
function house(K, z) {
  const F = site(K, S, z), L = 17.5, D = 11, E = 3.9, s = 1.036, R = E + D / 2 * s;
  // východní průčelí
  F(0, 0, L, 0);
  const w = [{u: 3.3, y: 1, w: 1.3, h: 1.9}, {u: 6.9, y: 1, w: 1.3, h: 1.9}, {u: 14.5, y: 1.05, w: 1.1, h: 1.75}], dr = {u: 11.35, y: .55, w: 1.2, h: 2.05};
  K.prism([[0, -1.5], [L, -1.5], [L, E], [0, E]], [...w, dr].map(q => rect(q.u, q.y, q.w, q.h)), -.3, 0, WH, M.PLA);
  for (const q of w) { win(K, q); trim(K, q, TR, {sill: 0, f: .15}); K.box(q.u - q.w / 2, q.u + q.w / 2, -.12, .06, q.y - .1, q.y, TR); for (let i = 1; i < 6; i++) { const x = q.u - q.w / 2 + i * q.w / 6; K.box(x - .012, x + .012, -.1, -.075, q.y, q.y + q.h, DK, M.SHEET, false); } for (const h of [.25, .5, .75]) K.box(q.u - q.w / 2, q.u + q.w / 2, -.1, -.08, q.y + q.h * h - .012, q.y + q.h * h + .012, DK, M.SHEET, false); }
  trim(K, dr, TR, {sill: 0, f: .18}); K.box(dr.u - .6, dr.u + .6, -.28, -.2, dr.y, dr.y + dr.h, hex(0x63402b), M.WOOD); for (const x of [-.4, -.2, 0, .2, .4]) K.box(dr.u + x - .012, dr.u + x + .012, -.2, -.185, dr.y, dr.y + dr.h, DK, M.WOOD, false);
  for (let i = 0; i < 3; i++) K.box(dr.u - .75, dr.u + .75, 0, .5 + i * .33, -.6, .55 - i * .18, hex(0x8b867c), M.STONE);
  for (const e of [-1, 1]) { K.box(dr.u + e * .95 - .2, dr.u + e * .95 + .2, 0, 1.55, -.8, .82, WH); K.box(dr.u + e * .95 - .25, dr.u + e * .95 + .25, 0, 1.6, .82, .9, TR, M.STONE); }
  K.box(dr.u - .16, dr.u + .16, 0, .03, 3.05, 3.27, hex(0x8c2f28)); K.box(0, L, 0, .05, 3.42, 3.5, TR, 0, false);
  // žlab a svod
  K.box(-.1, L + .1, .3, .44, 3.5, 3.62, BR, M.SHEET); K.lathe(12.95, .1, 0, [[.055, 0], [.055, 3.3]], 6, BR, M.SHEET); K.limb([12.95, .1, 3.25], [12.95, .36, 3.52], .055, .055, BR, M.SHEET, 5);
  // střecha, vikýře, komíny
  for (const e of [1, -1]) { const c = -D / 2, d = e > 0 ? .35 : -D - .35; slope(K, [[.1, d, E - .35 * s], [L - .1, d, E - .35 * s], [L - .1, c, R], [.1, c, R]], TI, M.TILE); }
  K.box(.1, L - .1, -.3, .33, E - .42 * s, E - .36 * s, BR, M.WOOD); K.box(.1, L - .1, -D / 2 - .12, -D / 2 + .12, R - .08, R + .08, mix(TI, [0, 0, 0], .1), M.TILE);
  for (const u of [3.8, 8.4, 13.3]) dormer(K, u, -1.25, E, s, 2.1, 1.2, {gw: 1.55, gh: .8, m: 3, rr: .95, o: .36});
  K.box(9.9, 11, -5.9, -5.1, R - .9, 11.3, WH); K.box(9.84, 11.06, -5.96, -5.04, 11.3, 11.4, BR, M.SHEET); K.box(9.86, 11.04, -5.94, -5.06, R - .5, R + .15, SH, M.SHEET);
  K.box(17.72, 18.62, -3.1, -2.4, 5, 9, WH); K.box(17.66, 18.68, -3.16, -2.34, 9, 9.08, CAP, M.TILE); for (const u of [17.94, 18.4]) K.prism(arch(u, 9.08, .5, .14, .25, 8), [arch(u, 9.09, .28, .13, .14, 8)], -3.1, -2.4, hex(0x9a5040), M.BRICK, null, true);
  // jižní barokní štít
  F(0, -D, 0, 0);
  const half = [[5.5, 4.6], [5.2, 4.66], [5.15, 5.05], [4.8, 5.5], [4.3, 5.95], [3.95, 6.35], [3.85, 6.6], [3.3, 6.68], [3.05, 7], [2.5, 7.35], [2.1, 7.75], [1.85, 8.2], [1.75, 8.65], [1.45, 8.75], [1.3, 9.25], [.95, 9.7], [.5, 9.98]], m = D / 2, top = [...half.map(q => [m + q[0], q[1]]), [m, 10.08], ...[...half].reverse().map(q => [m - q[0], q[1]])];
  const g = [2.2, 5.5, 8.8].map(u => ({u, y: 1, w: 1.05, h: 1.85})), a = [3.9, 7.1].map(u => ({u, y: 4.9, w: .85, h: 1.35}));
  K.prism([[0, -1.5], [D, -1.5], ...top], [...g, ...a].map(q => rect(q.u, q.y, q.w, q.h)), -.4, 0, WH, M.PLA, null, true); coping(K, top, -.46, .07, CAP);
  for (const q of [...g, ...a]) { win(K, q); trim(K, q, TR, {sill: 0, f: .13}); }
  K.box(0, D, 0, .05, 3.55, 3.68, TR, 0, false); K.box(m - 3.2, m + 3.2, 0, .05, 6.72, 6.82, TR, 0, false); K.prism(rect(m, 7.15, .75, 1.5), [rect(m, 7.25, .55, 1.3)], 0, .04, TR);
  { const ring = r => Array.from({length: 14}, (_, i) => [m + Math.cos(i / 7 * Math.PI) * r, 5.7 + Math.sin(i / 7 * Math.PI) * r]); K.prism(ring(.55), [ring(.45)], 0, .04, TR); }
  // severní štít nad nižším křídlem
  const N = [[0, E + .2], [.6, E + .55], [m - .3, R + .3], [m + .3, R + .3], [D - .6, E + .55], [D, E + .2]].reverse();
  F(L, 0, L, -D); K.prism([[0, -1.5], [D, -1.5], ...N], [], -.35, 0, WH, M.PLA, null, true); coping(K, N, -.4, .06, CAP, .1);
  // zadní stěna k hřišti
  F(L, -D, 0, -D); K.prism([[0, -1.5], [L, -1.5], [L, E], [0, E]], [], -.3, 0, WH, M.PLA);

  // nižší severní křídlo
  const L2 = 13.5, D2 = 9.8, E2 = 2.85, R2 = 8.1, s2 = (R2 - E2) / (D2 / 2), n = [{u: 2.6, y: 1, w: .8, h: .95}, {u: 7.2, y: 1, w: .8, h: .95}, {u: 10.8, y: 1, w: .8, h: .95}], d2 = {u: 4.9, y: 0, w: 1, h: 2.05};
  F(L, -.6, L + L2, -.6); K.prism([[0, -1.5], [L2, -1.5], [L2, E2], [0, E2]], [...n, d2].map(q => rect(q.u, q.y, q.w, q.h)), -.3, 0, WH, M.PLA);
  for (const q of n) { win(K, q); trim(K, q, TR, {sill: 0, f: .1}); } K.box(d2.u - .5, d2.u + .5, -.26, -.18, -.1, 2.05, hex(0x63402b), M.WOOD);
  for (const e of [1, -1]) slope(K, [[.02, e > 0 ? .5 : -D2 - .5, E2 - .5 * s2], [L2 + .3, e > 0 ? .5 : -D2 - .5, E2 - .5 * s2], [L2 + .3, -D2 / 2, R2], [.02, -D2 / 2, R2]], TI, M.TILE);
  K.box(.02, L2 + .3, -D2 / 2 - .12, -D2 / 2 + .12, R2 - .08, R2 + .08, mix(TI, [0, 0, 0], .1), M.TILE); K.box(.02, L2 + .25, -.25, .46, E2 - .57 * s2, E2 - .51 * s2, BR, M.WOOD);
  for (const u of [7.8, 11.4]) dormer(K, u, -1.2, E2, s2, 1.2, .9, {gw: .75, gh: .55, m: 2});
  F(L + L2, -.6, L + L2, -.6 - D2); K.prism([[0, -1.5], [D2, -1.5], [D2, E2 - .05], [D2 / 2, R2 - .05], [0, E2 - .05]], [rect(D2 / 2, 4.3, .8, 1.1)], -.3, 0, WH, M.PLA); win(K, {u: D2 / 2, y: 4.3, w: .8, h: 1.1});
  F(L + L2, -.6 - D2, L, -.6 - D2); K.prism([[0, -1.5], [L2, -1.5], [L2, E2], [0, E2]], [], -.3, 0, WH, M.PLA);
  // dřevěná pumpa s korytem před domem
  F(0, 0, L, 0); const y = hex(0xa5793c); K.lathe(7.6, 2, -.3, [[.75, 0], [.75, .36], [0, .37]], 12, hex(0x8f8570), M.STONE); K.lathe(7.6, 2, .05, [[.15, 0], [.14, 1.85], [.09, 1.95], [.07, 2.15], [0, 2.17]], 8, y, M.WOOD); K.box(7.05, 7.4, 1.75, 2.25, .06, .32, y, M.WOOD); K.limb([7.72, 2, 1.7], [8.05, 2.05, .85], .02, .025, DK, M.SHEET, 4); K.limb([7.5, 2, .75], [7.28, 2, .7], .035, .03, DK, M.SHEET, 5);
}

// ---------- loděnice: šest vrat s oblouky k řece, dvoje na jih
const B = {A: [-678.45, 468.0], u: [-.4409, .8975], box: [2, 55, -14.8, .5], at: [3, 16, 29, 42, 54], solid: []};
function boats(K, z) {
  const F = site(K, B, z), L = 57.4, D = 15, E = 5.1, s = .97, R = E + D / 2 * s, s2 = (R - E) / 8.4, o = .5, SL = hex(0xa98d63), PL = hex(0x6b463c);
  const side = (l, us, w, open = []) => {
    const top = 4.3, r = 1.6, sp = top - r, q = us.map(u => arch(u, -.3, w, sp + .3, r, 16));
    K.prism([[0, -1.5], [l, -1.5], [l, E], [0, E]], q, -.7, 0, WH, M.PLA);
    let a = 0; for (const u of [...us, null]) { const b = u == null ? l : u - w / 2; K.box(a, b, 0, .05, -1, .32, PL, M.STONE); if (u != null) a = u + w / 2; }
    us.forEach((u, i) => { const x0 = u - w / 2 - .05, x1 = u + w / 2 + .05; K.box(x0, x1, -.72, -.6, -.6, top + .05, DK, M.WOOD); K.box(x0, x1, -.6, -.42, sp - .1, sp + .16, mix(DK, [0, 0, 0], .2), M.WOOD);
      // světlé latě v oblouku, prkna a spára vrat
      const n = Math.round(w / .42); for (let j = 1; j < n; j++) { const x = -w / 2 + j * w / n, h = r * Math.sqrt(1 - (2 * x / w) ** 2) - .5; if (h > .2) K.box(u + x - .14, u + x + .14, -.6, -.56, sp + .22, sp + .22 + Math.min(h, .85), SL, M.WOOD, false); }
      if (open.includes(i)) { K.glass(u, 0, w * .5, sp - .15, -.57, 1, .3 + i * .1, 4); for (const e of [-1, 1]) K.box(u + e * w * .25 - .06, u + e * w * .25 + .06, -.6, -.5, -.3, sp - .1, DK, M.WOOD, false); }
      else for (let j = 1; j < n; j++) { const x = u - w / 2 + j * w / n; K.box(x - .015, x + .015, -.6, -.585, -.3, sp - .1, mix(DK, [0, 0, 0], .5), M.WOOD, false); } });
    K.box(-.12, l + .12, -.2, .12, E - .66, E - .5, TR); K.box(-.25, l + .25, -.2, .25, E - .5, E - .32, TR); };
  F(0, 0, L, 0); side(L, [7, 15.7, 24.3, 33, 41.7, 50.4], 6.3, [2, 3, 4]);
  for (const u of [0.35, L - .35]) K.lathe(u, .12, 0, [[.06, 0], [.06, 4.5]], 6, DK, M.SHEET);
  K.box(10.05, 10.12, -.66, -.52, -.3, 2.2, WH, 0, false);
  const small = {rr: .6, wall: DK, roof: SH, k: M.SHEET, gw: .75, gh: .75, m: 1, o: .22, tr: DK};
  [8.2, 13.6, 19, 25, 30.2, 35.4, 41.2, 46.7, 52].forEach((u, i) => i == 3 || i == 5 ? dormer(K, u, -1.05, E, s, 1.9, 1.95, {gw: .95, gh: 1.6, m: 2, rr: .7}) : dormer(K, Math.max(8.4, Math.min(L - 8.4, u)), -1.6, E, s, 1.2, 1, small));
  F(L, 0, L, -D); side(D, [], 5); for (const u of [5, 10]) dormer(K, u, -1.7, E, s2, 1.2, 1, small);
  F(L, -D, 0, -D); side(L, [], 5); for (let i = 0; i < 10; i++) dormer(K, 7.4 + i * 4.74, -1.6, E, s, 1.2, 1, small);
  F(0, -D, 0, 0); side(D, [4.4, 10.6], 5); for (const u of [5, 10]) dormer(K, u, -1.7, E, s2, 1.2, 1, small);
  F(0, 0, L, 0); const e = E - o * s, a = [-o, o, e], b = [L + o, o, e], c = [L + o, -D - o, e], d = [-o, -D - o, e], p = [8.4, -D / 2, R], q = [L - 8.4, -D / 2, R], t = hex(0xa1583f), k = M.TILE;
  slope(K, [a, b, q, p], t, k); slope(K, [b, c, q], t, k); slope(K, [c, d, p, q], t, k); slope(K, [d, a, p], t, k);
  const rib = mix(t, [0, 0, 0], .12); K.limb(p, q, .12, .12, rib, k, 5); for (const [x, y] of [[a, p], [d, p], [b, q], [c, q]]) K.limb(x, y, .1, .1, rib, k, 5);
  // žlab a hromosvody
  K.box(-o, L + o, o - .02, o + .1, e - .06, e + .06, DK, M.SHEET); for (const u of [9, 28.7]) K.lathe(u, -D / 2, R, [[.025, 0], [.015, 2.2], [0, 2.21]], 4, DK, M.SHEET);
}

export default [[S, house], [B, boats]];
