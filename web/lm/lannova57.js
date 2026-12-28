// žlutý secesní nárožní dům Lannova 57 na rohu Chelčického, bosáž, arkýře, štíty a nárožní věžička, podle fotografií
import {Kit, M, hex, mix, arch, text, face, trim, bands, slope, site, along} from '../kit.js';

const L57 = {A: [891.9, 19.3], u: [.97074, .24014], box: [2, 18, -18, -3], at: [3, 10, 17], solid: []};
function corner(K, z) {
  const F = site(K, L57, z), L = 20, E = 15.4, H = 19.6;
  const c = hex(0xcdbd8c), t = hex(0xcfcabb), p = hex(0xbfb491), rd = hex(0xb4665c), gr = hex(0x8b8d8c), ti = hex(0xa4553a), dm = hex(0x44494a), br = hex(0x5b3d2b), dk = hex(0x1c1d1e), O = {c, rev: t};
  // souřadnice bočního průčelí do Chelčického: v od nároží k severu, d ven
  const LS = 21.58, eu = -.97 / LS, ed = -21.56 / LS, G = (v0, d0, v1, d1) => F(20 + eu * v0 - ed * d0, ed * v0 + eu * d0, 20 + eu * v1 - ed * d1, ed * v1 + eu * d1);
  const oval = (u, h, a, b, n = 16) => Array.from({length: n}, (_, i) => [u + Math.cos(i / n * 2 * Math.PI) * a, h + Math.sin(i / n * 2 * Math.PI) * b]);
  // příčle před sklem: svislé v us, vodorovná ve výšce y
  const bars = (u, w, y0, y1, us, y, col = p) => { for (const e of us) K.box(u + e - .06, u + e + .06, -.22, -.16, y0, y1, col, M.WOOD, false); if (y) K.box(u - w / 2, u + w / 2, -.22, -.15, y - .07, y + .07, col, M.WOOD); };
  const relief = (u, h, a, b) => { K.prism(oval(u, h, a, b, 12), [], 0, .05, p); for (let i = -2; i <= 2; i++) K.ball(u + i * a * .45, .04, h + (i % 2 ? b * .35 : -b * .15), b * .42, p, 0, 1, 5); };
  const red = (u, w, y0 = 14.05, y1 = 14.65) => { K.box(u - w / 2, u + w / 2, 0, .06, y0, y1, rd); for (let x = u - w / 2 + .2; x < u + w / 2 - .1; x += .3) K.ball(x, .04, (y0 + y1) / 2 + Math.sin(x * 9) * .08, .12, mix(rd, t, .2), 0, 1, 5); };
  // úzká osa: okno s bílou šambránou v prvním patře, obloukové ve druhém
  const narrow = u => [{u, y: 6.6, w: 1.25, h: 2.55, m: 2}, {u, y: 11.1, w: 1.3, h: 2.45, r: .65, m: 2}];
  const wide = u => [{u, y: 6.7, w: 2.4, h: 2.8, m: 1}, {u, y: 11.2, w: 2.4, h: 2.75, r: .95, m: 1}];
  function narrowDeco([a, b]) { const u = a.u; trim(K, a, t, {f: .2}); K.box(u - .85, u + .85, 0, .2, 9.75, 9.88, t); red(u, 1.4, 9.36, 9.72); trim(K, b, t, {f: .24}); K.box(u - .9, u + .9, 0, .06, 13.55, 13.85, t); relief(u, 10.45, .75, .42); red(u, 1.9);
    bars(u, a.w, a.y, a.y + a.h, [0], a.y + 1.75, br); bars(u, b.w, b.y, b.y + 2.2, [0], b.y + 1.55, br); }
  function wideDeco([a, b]) { const u = a.u; trim(K, a, p, {f: .14}); trim(K, b, p, {f: .2}); bars(u, a.w, a.y, a.y + a.h, [-.45, .45], a.y + 1.9); bars(u, b.w, b.y, b.y + 2.5, [-.45, .45], b.y + 1.75);
    K.box(u - 1.35, u + 1.35, 0, .07, 9.66, 9.8, p); K.box(u - 1.35, u + 1.35, 0, .12, 10.92, 11.04, p); for (let i = 0; i < 4; i++) K.prism(arch(u - .9 + i * .6, 9.95, .52, .5, .26, 6), [arch(u - .9 + i * .6, 9.95, .32, .48, .16, 6)], 0, .05, p); relief(u, 14.12, .5, .3); }
  const cellar = u => { K.box(u - .5, u + .5, .05, .09, .25, .75, t); K.box(u - .38, u + .38, .09, .1, .32, .68, dk); };
  // šedý sokl mezi otvory
  const plinth = (len, gaps) => { let a = 0; for (const [u, w] of [...gaps, [len + .05, 0]]) { if (u - w / 2 > a + .05) K.box(a, u - w / 2 - .05, 0, .08, -1.5, 1.05, gr, M.STONE); a = u + w / 2 + .05; } };
  const main = len => { bands(K, 0, len, [[5.45, 5.6, .1], [5.6, 5.85, .22]], t); bands(K, 0, len, [[14.75, 14.95, .12], [14.95, 15.15, .28], [15.15, E, .46]], t); K.box(0, len, .46, .52, 15.3, 15.42, gr, M.SHEET); };
  // lizény přes obě patra
  const lesene = u => { K.box(u - .24, u + .24, 0, .09, 5.85, 14.75, t); K.box(u - .32, u + .32, 0, .14, 5.85, 6.35, p); relief(u, 14.35, .34, .34); };

  // arkýř v prvním patře na konzolách se stříškou
  function oriel(W, m) { const a = m - 1.4, b = m + 1.4, D = .6, w = {u: 1.4, y: 6.75, w: 2.1, h: 2.65, m: 1};
    const l = W(a, D, b, D); face(K, l, 10, [w], {c: t, k: 0, rev: t, h0: 5.45, dp: -.22}); trim(K, w, t, {f: .1, sill: 0}); for (const e of [-.36, .36]) K.box(1.4 + e - .08, 1.4 + e + .08, -.12, .03, w.y, w.y + w.h, t); K.box(.35, 2.45, -.12, -.06, 8.5, 8.62, t);
    for (const e of [.14, 2.66]) K.box(e - .12, e + .12, 0, .07, 6.75, 9.45, t); red(1.4, 2, 5.95, 6.5); red(1.4, 2.5, 9.52, 9.76); bands(K, 0, l, [[5.45, 5.62, .12], [6.6, 6.75, .1], [9.8, 10, .2]], t);
    for (const [u0, d0, u1, d1] of [[a, 0, a, D], [b, D, b, 0]]) { const s = W(u0, d0, u1, d1); face(K, s, 10, [], {c: t, k: 0, h0: 5.45, dp: -.15}); }
    W(a, 0, b, 0); K.box(0, 2.8, 0, D - .02, 5.45, 5.56, t);
    for (const u of [.25, 1.4, 2.55]) { K.box(u - .2, u + .2, 0, .5, 5.15, 5.45, t); K.box(u - .17, u + .17, 0, .3, 4.85, 5.15, t); K.ball(u, .2, 4.8, .2, t, 0, 1.2, 7); }
    for (const u of [.82, 1.98]) K.prism([[u - .38, 4.95], ...arch(u, 4.95, .76, 0, .34, 8).slice(2).reverse(), [u + .38, 4.95], [u + .38, 5.45], [u - .38, 5.45]], [], 0, .42, t);
    const q = [[-.2, D + .22, 10], [3, D + .22, 10], [2.6, 0, 10.85], [.2, 0, 10.85]]; slope(K, q, dm, M.SHEET); slope(K, [[-.2, 0, 10], q[0], q[3]], dm, M.SHEET); slope(K, [q[1], [3, 0, 10], q[2]], dm, M.SHEET); }

  // ---------- průčelí do Lannovy
  F(0, 0, L, 0);
  { const nA = narrow(2.15), wA = wide(5.9), nB = narrow(9.6), wB = wide(13.3), tw = {u: 17.6, y: 11.35, w: 1.45, h: 2.55, r: .72, m: 2};
    const g = [{u: 1.35, y: 1.3, w: 1.25, h: 2.6, r: .55}, {u: 5.6, y: 0, w: 2.4, h: 3.3, t: 1, m: 2}, {u: 9.55, y: 0, w: 1.5, h: 3.05, t: 2}, {u: 9.55, y: 3.2, w: 1.6, h: 1.35, r: .55}, {u: 13.3, y: 0, w: 2.6, h: 4.15, r: .55, t: 1, m: 1}, {u: 17.6, y: 1.9, w: 1.7, h: 2.65, r: .4, m: 2}];
    face(K, L, E, [...g, ...nA, ...wA, ...nB, ...wB, tw], O); narrowDeco(nA); narrowDeco(nB); wideDeco(wA); wideDeco(wB);
    for (const q of [g[0], g[5]]) { trim(K, q, p, {f: .14}); bars(q.u, q.w, q.y, q.y + 2.1, [0], q.y + 1.65, br); } trim(K, g[4], p, {f: .5, sill: 0}); K.box(12, 14.6, -.22, -.14, 2.95, 3.07, br, M.WOOD); K.box(13.85, 13.97, -.22, -.14, 0, 3, br, M.WOOD);
    bars(9.55, 1.6, 3.2, 4.3, [-.27, .27], 0, t);
    // dřevěné domovní dveře se dvěma prosklenými poli
    for (const [a, b, y0, y1] of [[-.75, .75, 0, 1.3], [-.75, .75, 2.75, 3.05], [-.75, -.52, 1.3, 2.75], [-.14, .14, 1.3, 2.75], [.52, .75, 1.3, 2.75]]) K.box(9.55 + a, 9.55 + b, -.22, -.14, y0, y1, hex(0x7a4a34), M.WOOD, false);
    plinth(L, [[5.6, 2.4], [9.55, 3], [13.3, 2.6]]); for (const u of [1.35, 17.6]) cellar(u);
    for (const u of [4.05, 7.75, 11.45, 15.2]) lesene(u);
    // horní okno nárožní osy
    trim(K, tw, t, {f: .28}); K.box(16.6, 18.6, 0, .12, 10.95, 11.25, t); K.box(16.7, 18.6, 0, .07, 13.6, 14, t); bars(17.6, 1.45, 11.35, 13.2, [-.22, .22], 12.9, br); red(17.6, 1.7, 14.15, 14.75); red(16.05, .85); red(19.15, .85); relief(19.75, 14.35, .24, .34);
    main(L);
    // vývěsní štít cestovní kanceláře
    K.box(3.7, 7.55, 0, .3, 3.45, 4.35, hex(0xc9c7c0)); K.box(6.3, 7.5, .3, .32, 3.52, 4.28, hex(0xd1a12e)); text(K, 5.0, 3.75, .34, 'NECKERMANN', .3, dk, 0);
    // portál se sloupy a obloukovým nadpražím
    for (const u of [8.35, 10.75]) { K.box(u - .32, u + .32, 0, .55, -1, .55, gr, M.STONE); K.lathe(u, .26, .55, [[.27, 0], [.25, .2], [.2, 3.6], [.3, 3.75], [.3, 3.9], [0, 3.9]], 10, t, 0); K.box(u - .36, u + .36, 0, .58, 4.45, 4.75, t); relief(u, 6.2, .32, .32); }
    K.prism([[8, 4.75], [11.1, 4.75], ...arch(9.55, 4.75, 3.1, 0, 1.4, 14).slice(2)], [], 0, .42, t); K.prism(arch(9.55, 4.75, 3.5, 0, 1.62, 14), [arch(9.55, 4.74, 3.05, .01, 1.38, 14)], 0, .55, t); for (let i = -4; i <= 4; i++) K.ball(9.55 + i * .24, .4, 5.3 + Math.cos(i * .35) * .35 - .12 * (i % 2), .17, p, 0, 1, 6); }
  oriel(F, 17.5);

  // ---------- průčelí do Chelčického
  G(0, 0, LS, 0);
  { const tw = {u: 2.5, y: 11.35, w: 1.45, h: 2.55, r: .72, m: 2}, ns = [6.5, 13.4, 19.9].map(narrow), ws = [9.95, 16.7].map(wide), g = [2.5, 6.5, 9.95, 13.4, 16.7, 19.9].map(u => ({u, y: 1.9, w: u == 9.95 || u == 16.7 ? 1.8 : 1.3, h: 2.65, r: .4, m: 2}));
    face(K, LS, E, [...g, tw, ...ns.flat(), ...ws.flat()], O); ns.forEach(narrowDeco); ws.forEach(wideDeco);
    for (const q of g) { trim(K, q, p, {f: .14}); bars(q.u, q.w, q.y, q.y + 2.15, [0], q.y + 1.65, br); cellar(q.u); }
    plinth(LS, []); for (const u of [4.55, 8.2, 11.7, 15.05, 18.4]) lesene(u);
    trim(K, tw, t, {f: .28}); K.box(1.5, 3.5, 0, .12, 10.95, 11.25, t); bars(2.5, 1.45, 11.35, 13.2, [-.22, .22], 12.9, br); red(2.5, 1.7, 14.15, 14.75); red(.9, .85); red(4, .65); main(LS); }
  oriel(G, 2.5);

  // ---------- zadní a dvorní stěny
  F(0, 0, L, 0); { const P = [[19.03, -21.56], [6.52, -20.95], [6.65, -18.13], [8.83, -17.39], [8.86, -16.25], [7.55, -15.13], [2.97, -14.92], [3.07, -12.84], [-.88, -12.68], [0, 0]];
    along(F, P, (l, i) => { const n = i == 8 ? 0 : Math.floor(l / 3.1), ws = []; for (let j = 0; j < n; j++) for (const y of [1.5, 6.6, 11.2]) ws.push({u: (j + .5) * l / n, y, w: 1.1, h: 1.9}); face(K, l, E, ws, {c: mix(c, t, .35), k: 0}); K.box(-.05, l + .05, -.2, .15, E - .25, E, t); });
    F(0, 0, L, 0); }
  // štítové trojúhelníky na koncích křídel
  { const tri = (a, b, d) => { const q = [K.w(...a), K.w(...b), K.w(...d)], x = q[1].map((v, i) => v - q[0][i]), y = q[2].map((v, i) => v - q[0][i]), n = [x[1] * y[2] - x[2] * y[1], 0, x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...n); K.tri(...q, n.map(v => v / l), c, 0); };
    tri([-.88, -12.68, E], [0, 0, E], [-.45, -6.5, H]); tri([19.03, -21.56, E], [6.52, -20.95, E], [13.4, -21.3, H]); }

  // ---------- střecha
  slope(K, [[0, .45, E], [20.45, .45, E], [13.9, -6.5, H], [-.45, -6.5, H]], ti, M.TILE);
  slope(K, [[-.45, -6.5, H], [13.9, -6.5, H], [7.6, -12.8, E], [-.88, -12.7, E]], ti, M.TILE);
  slope(K, [[20.45, .45, E], [19.45, -21.6, E], [13.4, -21.3, H], [13.9, -6.5, H]], ti, M.TILE);
  slope(K, [[13.9, -6.5, H], [13.4, -21.3, H], [6.52, -20.95, E], [7.6, -12.8, E]], ti, M.TILE);
  slope(K, [[3.07, -12.75, E], [7.6, -12.8, E], [7.2, -15.13, E], [2.97, -14.92, E]], dm, M.SHEET);
  slope(K, [[7.2, -15.13, E], [8.86, -16.25, E], [8.83, -17.39, E], [6.65, -18.13, E], [6.9, -17, E]], dm, M.SHEET);
  for (const [u, d] of [[4.9, -5.6], [12.3, -6.9], [14.6, -13], [13.2, -18.5]]) { K.box(u - .45, u + .45, d - .35, d + .35, 17.5, 20.7, hex(0xbdb49c)); K.box(u - .55, u + .55, d - .45, d + .45, 20.7, 20.9, gr); }

  // ---------- štíty nad průčelími
  const roofed = (m, w, h) => { for (const e of [-1, 1]) slope(K, [[m + e * w, -.4, h - .6], [m, -.4, h + .3], [m, -5.5, h + .3], [m + e * w, -3, h - .6]], ti, M.TILE); };
  // vyšší štít se třemi okénky a volutami
  function gableA(W, m) { W(0, 0, L, 0); K.prism([[m - 1.75, E], [m + 1.75, E], [m + 1.75, E + .5], [m + 1.35, E + .8], [m + 1.1, E + 1.6], [m + 1.05, E + 2.7], [m - 1.05, E + 2.7], [m - 1.1, E + 1.6], [m - 1.35, E + .8], [m - 1.75, E + .5]], [], -.45, .08, c);
    for (const e of [-1, 1]) { K.prism([[m + e * 1.75, E], [m + e * 1.75, E + .5], [m + e * 1.35, E + .8], [m + e * 1.1, E + 1.6], [m + e * 1.05, E + 2.7], [m + e * .85, E + 2.7], [m + e * .9, E + 1.5], [m + e * 1.2, E + .65], [m + e * 1.5, E]], [], .08, .18, t); K.ball(m + e * 1.6, .05, E + .72, .22, t, 0, 1, 8); }
    for (const [u, h] of [[-.42, .8], [0, 1.15], [.42, .8]]) { K.box(m + u - .2, m + u + .2, .08, .11, E + .8, E + 1.05 + h, t); K.box(m + u - .12, m + u + .12, .11, .13, E + .9, E + .95 + h, dk); }
    K.box(m - 1.3, m + 1.3, -.55, .28, E + 2.7, E + 2.95, t); K.prism([[m - .9, E + 2.95], [m + .9, E + 2.95], [m + .65, E + 3.4], [m + .7, E + 3.9], [m - .7, E + 3.9], [m - .65, E + 3.4]], [], -.4, .08, c); relief(m, E + 3.4, .45, .32); K.box(m - .82, m + .82, -.48, .18, E + 3.9, E + 4.05, t); K.prism(arch(m, E + 4.05, 1.25, 0, .65, 10), [], -.38, .1, t); K.ball(m, -.14, E + 4.85, .17, t, 0, 1.3, 8); roofed(m, 1.5, E + 2.3); }
  // nižší štít s jedním oknem a mušlemi po stranách
  function gableB(W, m) { W(0, 0, L, 0); K.prism([[m - .85, E], [m + .85, E], [m + .85, E + 2.7], [m - .85, E + 2.7]], [], -.45, .1, c);
    for (const e of [-1, 1]) { const q = [[m + e * .85, E], [m + e * 1.75, E]]; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; q.push([m + e * (.85 + .9 * Math.cos(a)), E + .75 + 1.15 * Math.sin(a)]); } K.prism(q, [], -.4, .02, c); K.prism([...q.slice(2), ...q.slice(2).reverse().map(([u, h]) => [u - e * .14, h - .14])], [], .02, .14, t); for (let i = 1; i < 5; i++) { const a = i / 5 * Math.PI / 2; K.limb([m + e * .95, .04, E + .8], [m + e * (.85 + .72 * Math.cos(a)), .04, E + .75 + .92 * Math.sin(a)], .03, .06, t, 0, 4); } }
    K.box(m - .42, m + .42, .1, .13, E + .8, E + 2.15, t); K.box(m - .28, m + .28, .13, .15, E + .92, E + 2.02, dk); K.box(m - 1.1, m + 1.1, -.55, .28, E + 2.7, E + 2.95, t); K.prism(arch(m, E + 2.95, 1.6, .05, .85, 12), [], -.38, .1, t); K.prism(arch(m, E + 3.02, 1.15, 0, .58, 10), [], .1, .14, p); K.ball(m, -.14, E + 4, .16, t, 0, 1.3, 8); roofed(m, 1.3, E + 1.9); }
  gableA(F, 2.45); gableB(F, 9.6); gableB(G, 9.95); gableB(G, 19.6);

  // ---------- nárožní věž: atika, báň s okny, lucerna a hrot
  F(0, 0, L, 0); K.box(15.35, 19.97, -4.7, .0, E, 16.55, c); K.box(15.2, 20.12, -4.85, .15, 16.55, 16.75, t); K.box(15.28, 20.04, -4.77, .07, 16.75, 16.85, dk, M.SHEET);
  const cu = 17.66, cd = -2.35;
  K.lathe(cu, cd, 16.84, [[3.35, 0], [3.42, .3], [3.25, .95], [2.8, 1.6], [2.1, 2.1], [1.6, 2.55], [1.38, 3.05], [1.32, 3.35]], 4, dm, M.SHEET, Math.PI / 4, true);
  K.lathe(cu, cd, 20.15, [[1.35, 0], [1.4, .15], [1.05, .25], [0, .25]], 8, dm, M.SHEET, Math.PI / 8, true);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8, u = cu + Math.cos(a) * .86, d = cd + Math.sin(a) * .86; K.lathe(u, d, 20.4, [[.13, 0], [.11, .1], [.09, 1.25], [.17, 1.45], [.17, 1.6]], 6, dm, M.SHEET); }
  K.lathe(cu, cd, 21.9, [[0, 0], [1.05, 0], [1.3, .18], [1.32, .3], [1.05, .36], [1.12, .7], [.85, 1.05], [.42, 1.35], [.2, 1.85], [.12, 2.6], [.06, 4.1], [0, 4.15]], 8, dm, M.SHEET, Math.PI / 8, true);
  K.ball(cu, cd, 26, .2, gr, M.SHEET); K.lathe(cu, cd, 26.1, [[.05, 0], [0, .8]], 5, dm, M.SHEET);
  for (const [W, m] of [[F, 17.6], [G, 2.45]]) { W(0, 0, L, 0); K.prism([[m - 1.05, E], [m + 1.05, E], [m + 1.05, 16], [m + .72, 16.4], [m + .62, 17.2], [m + .45, 17.55], [m - .45, 17.55], [m - .62, 17.2], [m - .72, 16.4], [m - 1.05, 16]], [], -1.3, .14, t);
    K.prism(oval(m, 16.35, .62, .62), [oval(m, 16.35, .46, .46)], .14, .24, t); K.prism(oval(m, 16.35, .46, .46), [], .14, .16, dk); K.box(m - .04, m + .04, .16, .18, 15.9, 16.8, br); relief(m, 17.2, .35, .22); K.box(m - .62, m + .62, -1.1, .26, 17.55, 17.75, t); K.ball(m, -.1, 17.98, .2, t, 0, 1.2, 8); }
}

export default [[L57, corner]];
