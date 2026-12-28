// Jihočeské divadlo, Dr. Stejskala 19, podle fotografií; průčelí k řece na jih (u od západu k východu), boční se vchody na západ
import {Kit, M, hex, mix, arch, rect, face, trim, bands, slope, site, hip} from '../kit.js';

const S = {A: [39, -267.5], u: [.9692, -.2464], box: [10, 40, -25, -6], at: [2, 25, 48], solid: []};
function theatre(K, z) {
  const F = site(K, S, z), L = 50.65, D = 31.6, E = 13, a = 10, b = 39, R = .4;
  const c = hex(0xcecbc3), t = hex(0xd3d0c8), gl = hex(0xb4b1aa), gr = hex(0x77736e), mt = hex(0x3c3d3e), blk = hex(0x1c1c1e), ti = hex(0x9d5038), cu = hex(0x7b8880), br = hex(0x664a37), O = {c, k: 0, rev: t};
  const win = (u, y, w, h, m = 2) => ({u, y, w, h, m, t: 0});
  // sokl, rýhy v přízemí mimo otvory a římsy
  const base = (u0, u1, holes) => { const run = (h0, h1, d, col, k, m) => { let u = u0; for (const [x, w] of [...holes.filter(q => q[2] > h0).sort((p, q) => p[0] - q[0]), [u1 + 9, 0]]) { const e = Math.min(u1, x - w / 2 - m); if (e - u > .05) K.box(u, e, 0, d, h0, h1, col, k, false); u = Math.max(u, x + w / 2 + m); } };
    run(-1.2, .55, .08, gr, M.STONE, 0); for (const h of [.95, 1.35, 1.75, 2.15, 2.55, 2.95, 3.35, 3.75]) run(h, h + .045, .012, gl, 0, .14); };
  const cornice = (u0, u1) => { bands(K, u0, u1, [[4.15, 4.3, .08], [4.3, 4.45, .18]], t); bands(K, u0, u1, [[12.05, 12.2, .08], [12.55, 12.75, .22], [12.75, 13, .42]], t); K.box(u0 - .45, u1 + .45, -.2, .47, E, E + .12, mt, M.SHEET); };
  // tři osy bočních křídel: přízemní okna a dvě patra
  const rows = (us, door, wg = 1.25) => us.flatMap(u => [u === door ? {u, y: 0, w: 1.4, h: 2.8, t: 2, m: 2} : win(u, 1.05, wg, 1.4), win(u, 4.95, 1.35, 2.3), win(u, 8.6, 1.35, 2.3)]);
  const dress = ws => { for (const q of ws) if (q.y > 0) { trim(K, q, t, {f: .13, sill: q.y < 8, ped: 0}); if (q.y > 8) { K.box(q.u - .95, q.u + .95, 0, .3, q.y - .3, q.y - .12, t); K.box(q.u - .97, q.u + .97, 0, .33, q.y - .12, q.y - .07, mt, M.SHEET); } } };
  // stříška nad vchodem
  const hood = u => { const p = [[u - 1.2, 0, 3], [u - .65, .85, 3], [u + .65, .85, 3], [u + 1.2, 0, 3]]; for (let i = 0; i < 3; i++) slope(K, [p[i], p[i + 1], [u, 0, 3.85]], mt, M.SHEET); K.box(u - .7, u + .7, 0, .8, 2.9, 3, mt, M.SHEET); };

  // západní průčelí: vlevo část se štítem a třemi oblouky, vpravo nárožní křídlo
  F(0, -D, 0, 0); { const P = 19.6, us = [0, 1, 2, 3, 4].map(i => P * (i + .5) / 5), doors = [0, 2, 4].map(i => ({u: us[i], y: 0, w: 2.1, h: 3.7, r: 1.05, t: 2, m: 2})), hi = us.flatMap((u, i) => [...(i === 2 ? [] : [win(u, 4.95, 1.25, 2.3)]), win(u, 8.7, 1.25, 2.1)]), pv = [21.9, 25.4, 28.9], w = rows(pv);
    face(K, D, E, [...doors, ...hi, ...w], O); dress(w); for (const q of hi) { trim(K, q, t, {f: .14, ped: q.y < 8 ? 1 : 0}); }
    base(0, D, [...doors.map(q => [q.u, q.w, 9]), ...pv.map(u => [u, 1.25, 1])]); cornice(0, D);
    for (const q of doors) { K.prism(arch(q.u, 2.68, 2.04, .03, 1.01, 12), [], -.2, -.08, blk); for (const e of [-.22, .22]) K.prism(arch(q.u + e, 3.08, .48, .03, .24, 10), [arch(q.u + e, 3.09, .3, .02, .15, 10)], -.09, -.05, t); K.prism(arch(q.u, 2.65, 2.4, .05, 1.2, 14), [arch(q.u, 2.66, 2.1, .03, 1.05, 14)], 0, .09, t); }
    // výklenek s bustou uprostřed prvního patra
    { const m = us[2]; K.prism(arch(m, 5.2, 1.1, 1.1, .55, 12), [], 0, .03, mt); K.prism(arch(m, 5.05, 1.45, 1.25, .72, 12), [arch(m, 5.2, 1.1, 1.1, .55, 12)], 0, .14, t); K.box(m - .5, m + .5, 0, .35, 5.05, 5.25, t); K.lathe(m, .18, 5.25, [[.12, 0], [.14, .25], [.34, .45], [.3, .62], [.09, .72], [0, .73]], 8, gr, M.STONE); K.ball(m, .18, 6.17, .2, gr, M.STONE, 1.2); }
    for (const u of [.25, us[1] - 1.96, us[3] + 1.96, P - .25]) K.box(u - .22, u + .22, 0, .07, 4.45, 12.05, t);
    // štít nad třemi prostředními osami
    { const x0 = us[1] - 1.7, x1 = us[3] + 1.7, m = us[2], h = E + .12, H = E + 3.2; K.prism([[x0, h], [x1, h], [m, H]], [], -.6, .1, c); K.prism([[x0 - .4, h], [x1 + .4, h], [m, H + .3]], [[[x0 + .7, h + .25], [x1 - .7, h + .25], [m, H - .35]]], -.6, .42, t); for (const [p, q] of [[x0 - .5, m], [x1 + .5, m]]) slope(K, [[p, .5, h + .05], [q, .5, H + .4], [q, -7, H + .4], [p, -2.5, h + .05]], ti, M.TILE); }
    for (const u of [us[0] + 1.6, us[2] - 1.5]) { K.limb([u, .05, 4.6], [u + .2, 1.1, 5.6], .035, .03, mt, M.SHEET, 5); }
    for (const [u, k0, k1] of [[us[0] + 1.8, hex(0xc9c9c9), hex(0x9c2426)], [us[2] - 1.3, hex(0x2c559c), hex(0xc7a62e)]]) { K.box(u - .02, u + .02, .5, 1.1, 4.75, 5.25, k0); K.box(u - .02, u + .02, .5, 1.1, 4.25, 4.75, k1); }
    for (const u of [P + .05, .1]) K.box(u - .06, u + .06, .08, .2, 0, 12.6, mt, 8);
    // svislý poutač na nároží
    { const u = D - .55; K.box(u - .09, u + .09, .4, 1.35, 6, 11.9, blk, M.SHEET); for (const h of [6.4, 11.5]) K.box(u - .04, u + .04, 0, .45, h, h + .08, mt, M.SHEET); K.box(u - .4, u + .4, .15, 1.6, 11.9, 12.3, mt, M.SHEET); for (let i = 0; i < 7; i++) for (const e of [-1, 1]) K.box(u + e * .1 - .008, u + e * .1 + .008, .7 + (i % 3) * .08, 1.05 + (i % 2) * .1, 6.6 + i * .7, 7 + i * .7, gr, 0, false); } }

  // jižní průčelí: nároží, zapuštěný střed se sedmi arkýři, východní křídlo
  F(0, 0, L, 0); { const w = [...rows([2.6]), ...rows([7.2], 7.2)]; face(K, a, E, w, O); dress(w); base(0, a, [[2.6, 1.25, 1], [7.2, 1.4, 9]]); cornice(0, a); hood(7.2); }
  F(b, 0, L, 0); { const l = L - b, us = [2.3, 5.85, 9.4], w = rows(us, 5.85); face(K, l, E, w, O); dress(w); base(0, l, us.map(u => [u, 1.35, u === 5.85 ? 9 : 1])); cornice(0, l); hood(5.85); }
  const n = 7, W = (b - a) / n;
  F(a, -R, b, -R); { const ws = Array.from({length: n}, (_, i) => win((i + .5) * W, 1.1, 1.3, 1.5)); face(K, b - a, E, ws, O); for (const q of ws) trim(K, q, t, {f: .11}); K.box(0, b - a, 0, .08, -1.2, .55, gr, M.STONE); bands(K, 0, b - a, [[12.35, 12.6, .15], [12.6, 13, .35]], t); K.box(0, b - a, -.2, .4, E, E + .12, mt, M.SHEET); }
  F(a, 0, a, -R); face(K, R + .02, E, [], O); F(b, -R, b, 0); face(K, R + .02, E, [], O);
  // prosklené arkýře v hnědých rámech
  for (let i = 0; i < n; i++) { const m = a + (i + .5) * W, p = [[m - 1.45, -R], [m - .8, .75], [m + .8, .75], [m + 1.45, -R]], y0 = 3.9, y1 = 11.2;
    for (let j = 0; j < 3; j++) { const l = F(...p[j], ...p[j + 1]); K.box(0, l, -.14, -.05, y0, y1, br, M.SHEET, false); K.glass(l / 2, y0 + .2, l - .16, y1 - y0 - .4, -.02, 3, (i * .31 + j * .17) % 1, j === 1 ? 2 : 1); for (let y = y0; y < y1 + .1; y += (y1 - y0) / 6) K.box(0, l, -.05, .06, y - .11, y + .11, br, M.SHEET); K.box(l / 2 - .05, l / 2 + .05, -.02, .04, y0, y1, br, M.SHEET, false); for (const u of [.07, l - .07]) K.box(u - .09, u + .09, -.05, .08, y0, y1, br, M.SHEET); }
    F(0, 0, L, 0); const q = p.map(v => [v[0], v[1] + .06]); for (let j = 0; j < 3; j++) { slope(K, [[...q[j], y1], [...q[j + 1], y1], [m, -R, y1 + 1.15]], mt, M.SHEET); K.tri(K.w(...q[j], y0), K.w(...q[j + 1], y0), K.w(m, -R, y0 - .65), K.n(0, .5, -1), br, M.SHEET); } }

  // východní a zadní strana
  F(L, 0, L, -D); { const us = Array.from({length: 8}, (_, i) => (i + .5) * D / 8), w = rows(us, us[5], 1.2); face(K, D, E, w, O); dress(w); base(0, D, us.map(u => [u, 1.4, u === us[5] ? 9 : 1])); cornice(0, D); }
  F(L, -D, 0, -D); { const l = L - b; face(K, l, E, rows([2.3, 5.8, 9.3]), O); cornice(0, l); }
  F(a, -D, 0, -D); face(K, a, E, rows([2.5, 7]), O); F(0, 0, L, 0); cornice(0, 0.01);
  F(b, -D, a, -D); face(K, b - a, 10.5, Array.from({length: 7}, (_, i) => [win(2 + i * 4.15, 1.2, 1.3, 1.6), win(2 + i * 4.15, 5.2, 1.3, 2)]).flat(), O);
  F(a, -D, a, -22); face(K, D - 22, E, [], O); F(b, -22, b, -D); face(K, D - 22, E, [], O);

  // střechy: boční křídla valbami, uprostřed vysoký sklon k řece, provaziště s měděným jehlanem
  F(0, 0, L, 0);
  hip(K, [-.4, 12.4, -D - .4, .45], E + .1, 19.4, ti, M.TILE, 6.4); hip(K, [38, L + .4, -D - .4, .45], E + .1, 19.2, ti, M.TILE, 6.3);
  slope(K, [[a - .3, .1, E + .1], [b + .3, .1, E + .1], [b - 1, -9, 21.2], [a + 2.5, -9, 21.2]], ti, M.TILE);
  slope(K, [[a - .3, .1, E + .1], [a + 2.5, -9, 21.2], [a + 2.5, -22, 19.5], [a - .3, -22, E]], ti, M.TILE); slope(K, [[b + .3, .1, E + .1], [b - 1, -9, 21.2], [b - 1, -22, 19.5], [b + .3, -22, E]], ti, M.TILE);
  K.box(a + 2.5, b - 1, -22, -9.05, E, 19.5, c);
  hip(K, [a + 4, b - 3, -22.5, -8.5], 20.2, 23, cu, M.SEAM, 8); K.box(a + 4, b - 3, -22.4, -8.6, 19.4, 20.2, mt, M.SHEET);
  for (let u = a + 5; u < b - 4; u += 1.5) K.box(u - .45, u + .45, -8.62, -8.55, 19.65, 20.05, hex(0x8c9aa0), 0, false);
  K.box(a + 4.5, b - 4, -9.4, -8.9, 21, 21.55, mt, M.SHEET);
  K.box(a, b, -D - .2, -22, 10.5, 10.75, hex(0x6b6c6a), M.SHEET);
  // oblé vikýře ve dvou řadách
  const dorm = (u, d, h, s) => { K.prism(arch(u, h, 1.5 * s, .45 * s, .65 * s, 10), [], d - 1.4 * s, d, mt, M.SHEET); K.prism(arch(u, h + .14, 1.05 * s, .3 * s, .46 * s, 10), [], d, d + .03, hex(0x788890)); K.box(u - .025, u + .025, d + .03, d + .05, h + .14, h + .85 * s, mt, 8, false); };
  for (let i = 0; i < n; i++) dorm(a + (i + .5) * W, -1.2, 14, 1);
  for (let i = 0; i < 5; i++) dorm(a + 6 + i * 4.3, -4.9, 17.55, .72);
  for (const u of [2.8, 7.2, 41.5, 44.8, 48.2]) dorm(u, -1.7, 14.5, .55);
}

export default [[S, theatre]];
