// Justiční palác (krajský soud a věznice), Zátkovo nábřeží 10; prstenec křídel kolem dvora, podle fotografií
import {Kit, M, hex, mix, arch, rect, face, trim, slope, obelisk, finial, frustum, hip} from '../kit.js';

// u běží na východ, d na jih
const JP = {A: [0, -412], u: [1, 0], box: [-110, 22, -100, 6], at: [-65, -45, -25, -10], solid: []};
function justice(K, z) {
  const W = () => K.frame(0, 0, 1, 0, z), F = (a, b) => K.frame(a[0], a[1], b[0], b[1], z);   // W: bod [x, -y, výška]
  const cr = hex(0xcbbb9c), pk = hex(0xb89482), tr = hex(0xc9b7a6), so = hex(0x8f857c), ti = hex(0xa4553b), sl = hex(0x454d4c), dk = hex(0x34302e), rose = hex(0xa97470),
    te = hex(0xa96a50), oc = hex(0xc7ae7e), sa = hex(0xbd8070), wh = hex(0xc4c2bc), wd = hex(0x5a3626), ir = hex(0x2a2a2c), st = hex(0x8f8d88);
  const E = 16.2, R = 21, D = 12;
  // vnější obrys proti směru hodin a jeho odsazení dovnitř
  const P = [[13, -349], [-59, -322], [-83.5, -339.5], [-94.5, -361], [-76, -400], [-20, -410], [-5, -408.5], [15.5, -386], [17.6, -373]], N = P.length;
  const nin = i => { const a = P[i % N], b = P[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const off = e => P.map((p, i) => { const a = nin(i + N - 1), b = nin(i), k = e / (1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k]; });
  const I = off(D), Q = off(-.6), M2 = off(D / 2), Q2 = off(D + .5);
  const strip = (l, d, h0, h1, c, k = 0, u0 = 0) => K.box(u0, l, -.05, d, h0, h1, c, k);
  const cornice = (a, b, c) => { const l = b - a; K.box(a, b, -.05, .12, 7, 7.25, c); K.box(a, b, -.05, .26, 7.25, 7.4, c); K.box(a, b, -.05, .2, E - .85, E - .35, c); K.box(a, b, -.05, .55, E - .35, E - .1, c); K.box(a, b, -.05, .72, E - .1, E + .12, mix(c, dk, .25)); };
  const quoin = (u, c, h0, h1, w = .9, d = .1) => { for (let h = h0; h < h1 - .3; h += .62) K.box(u - w / 2, u + w / 2, 0, d, h, Math.min(h1, h + .52), c, 0, false); };
  const axes = (a, b, n) => Array.from({length: n}, (_, i) => a + (i + .5) * (b - a) / n);
  // soudní křídlo: sklep, přízemí s oblouky, dvě patra
  const court = (l, us) => {
    const g = us.flatMap(u => [{u, y: .45, w: 1.15, h: .8, t: 3}, {u, y: 2.55, w: 1.45, h: 2.9, r: .72}]), a = us.map(u => ({u, y: 8.3, w: 1.35, h: 2.6})), b = us.map(u => ({u, y: 12.45, w: 1.3, h: 2.25}));
    face(K, l, 7.1, g.map(q => q.t == 3 ? q : {...q, r: 0, h: q.h - .25}), {c: pk, k: M.BOSS, rev: tr}); for (const u of us) K.prism(arch(u, 5.19, 1.45, .01, .72, 6), [], 0, .03, dk); face(K, l, E, [...a, ...b], {c: cr, k: 0, rev: tr, h0: 7.1}); strip(l, .14, -1.5, 1.6, so, M.STONE);
    for (const u of us) { K.box(u - .17, u + .17, 0, .16, 5.35, 6, tr, 0, false); K.box(u - .9, u + .9, 0, .14, 2.38, 2.55, tr); }
    a.forEach((q, i) => hood(q, tr, i % 3 == 1)); b.forEach(q => hood(q, tr));
    cornice(0, l, tr);
  };
  // lehčí šambrána: nadpraží, parapet a u prvního patra římsa nebo trojúhelník
  const hood = (q, t, tri) => { const a = q.w / 2, y = q.y + q.h; K.box(q.u - a - .15, q.u + a + .15, 0, .09, y, y + .18, t); K.box(q.u - a - .2, q.u + a + .2, 0, .18, q.y - .16, q.y, t); if (q.h > 2.4) { if (tri) K.prism([[q.u - a - .4, y + .42], [q.u + a + .4, y + .42], [q.u, y + .95]], [], 0, .2, t); else K.box(q.u - a - .4, q.u + a + .4, 0, .24, y + .36, y + .5, t); } };
  // vězeňské křídlo: cihlové přízemí, žlutá patra s růžovými šambránami a mřížemi
  const jail = (l, us, plain = false) => {
    const g = us.map(u => ({u, y: 3.1, w: 1.3, h: 2, t: 0})), a = us.flatMap(u => [{u, y: 8.5, w: 1.25, h: 1.95, t: 0}, {u, y: 12.2, w: 1.25, h: 1.85, t: 0}]);
    face(K, l, 7.1, g, {c: plain ? sa : te, k: M.BOSS}); face(K, l, E, a, {c: oc, k: 0, rev: sa, h0: 7.1}); strip(l, .12, -1.5, 1, te, M.STONE);
    for (const q of [...g, ...a]) { const y = q.y + q.h, w = q.w / 2; K.box(q.u - w - .1, q.u + w + .1, 0, .16, q.y - .16, q.y, sa); if (q.y < 7) K.box(q.u - .25, q.u + .25, 0, .14, y, y + .75, te, 0, false); else { K.box(q.u - w - .22, q.u + w + .22, 0, .1, y, y + .24, sa); if (!plain) { K.box(q.u - .18, q.u + .18, 0, .13, y + .24, y + .52, sa, 0, false); for (const e of [-1, 1]) K.box(q.u + e * (w + .17) - .17, q.u + e * (w + .17) + .17, 0, .07, y - .5, y - .08, sa, 0, false); } }
      if (q.y < 7) for (const e of [-.3, .3]) K.box(q.u + e - .02, q.u + e + .02, -.04, .01, q.y, y, wh, M.SHEET, false); if (q.y < 7) K.box(q.u - w, q.u + w, -.05, .015, q.y + q.h * .45, q.y + q.h * .45 + .04, wh, M.SHEET, false); }
    cornice(0, l, sa);
  };
  let l;
  // sever: dvě křídla a střední rizalit
  l = F(P[0], P[1]); { const us = [...axes(5, 29, 7), ...axes(49.6, l - 4.5, 6)]; court(l, us); for (const u of [29.2, 49.4]) quoin(u, pk, 7.4, E - .9); }
  F(K_(P[0], P[1], 30, 1), K_(P[0], P[1], 48.6, 1)); { const L = 18.6, us = [2, 5.6, 9.3, 13, 16.6]; court(L, us); for (const u of [.45, 3.8, 14.8, L - .45]) quoin(u, pk, 7.4, E - .9, .85, .18); K.box(0, L, -1.1, -.34, -1.5, E, cr);
    K.box(5.6, 13, -.5, .15, E, 18.4, cr); for (const u of [7.6, 11]) { K.box(u - .75, u + .75, .15, .2, E + .5, E + 1.8, dk); trim(K, {u, y: E + .5, w: 1.5, h: 1.3}, tr, {sill: 1}); } K.prism([[5.6, 18.4], [13, 18.4], [9.3, 21]], [], -.5, .15, cr); for (const e of [-1, 1]) K.prism([[9.3 + e * 4, 18.4], [9.3, 21.25], [9.3, 21], [9.3 + e * 3.7, 18.4]], [], -.5, .35, tr);
    for (const u of [.6, 5.2, 13.4, L - .6]) obelisk(K, u, -.2, E + .1, 1.5, sl); hip(K, [.3, L - .3, -10, -.3], E + .1, 23.6, ti, M.TILE); }
  // severozápad a jihozápad: věznice
  l = F(P[1], P[2]); jail(l, axes(4, l - 1, 7)); for (const u of [1, l - .7]) quoin(u, te, 7.4, E - .9);
  l = F(P[3], P[4]); jail(l, axes(1, l - 4.5, 10)); for (const u of [.7, l * .5, l - 4.3]) quoin(u, te, 7.4, E - .9);
  // jih: hladké křídlo u ulice
  l = F(P[4], P[5]); jail(l, axes(3, l - 1, 15), true);
  // východ: soud
  l = F(P[5], P[6]); court(l, axes(.5, l - 3, 3));
  l = F(P[6], P[7]); court(l, axes(3.6, l - .9, 7)); quoin(l - .5, pk, 7.4, E - .9);
  l = F(P[8], P[0]); court(l, axes(.9, l - 3.6, 6)); quoin(.5, pk, 7.4, E - .9);
  // západní křídlo s kaplí
  l = F(P[2], P[3]); jail(2.6, [1.3]); F(K_(P[2], P[3], l - 2.6, 0), P[3]); jail(2.6, [1.3]); F(P[2], P[3]);
  F(K_(P[2], P[3], 2.6, .8), K_(P[2], P[3], l - 2.6, .8)); { const L = l - 5.2, c = L / 2, H = 17;
    const g = [{u: c, y: 0, w: 2.5, h: 5.6, r: 1.25, t: 2}, ...[-7.3, -3.2, 3.2, 7.3].map(e => ({u: c + e, y: 2.7, w: 1.35, h: 2.6, t: 0}))], a = [-6.8, -3.1, 3.1, 6.8].map(e => ({u: c + e, y: 8.5, w: 1.3, h: 3, t: 0})), big = {u: c, y: 8.4, w: 2.5, h: 5.4, r: 1.25, t: 3, m: 3};
    face(K, L, 7.1, g, {c: te, k: M.BOSS}); face(K, L, H, [...a, big], {c: oc, k: 0, rev: sa, h0: 7.1}); K.box(0, L, -.85, -.35, -1.5, H, oc); for (const e of [0, L]) K.box(Math.max(0, e - .1), Math.min(L, e + .1), -.8, -.05, -1.5, H, oc);
    K.box(c - 1.2, c + 1.2, -.3, -.22, 0, 3.6, wd, M.WOOD); K.prism(arch(c, 4.35, 2.9, 0, 1.45, 10), [arch(c, 4.34, 2.5, .01, 1.25, 10)], 0, .16, te);
    for (const q of [...g.slice(1), ...a]) { K.box(q.u - .8, q.u + .8, 0, .18, q.y - .18, q.y, sa); for (const e of [-.35, 0, .35]) K.box(q.u + e - .02, q.u + e + .02, -.04, .02, q.y, q.y + q.h, wh, M.SHEET, false); for (let h = .5; h < q.h; h += .55) K.box(q.u - .67, q.u + .67, -.05, .015, q.y + h, q.y + h + .035, wh, M.SHEET, false); }
    for (const q of a) trim(K, q, sa, {sill: 0, f: .24, ped: 1}); for (const u of [c - 3.2, c + 3.2, c - 7.3, c + 7.3]) K.box(u - .28, u + .28, 0, .18, 5.3, 6.4, te, 0, false);
    for (const e of [-9.1, -4.8, 4.8, 9.1]) { const u = Math.max(.55, Math.min(L - .55, c + e)); quoin(u, te, .2, 7, 1.05, .22); quoin(u, te, 7.5, H - .9, 1.05, .22); }
    for (const e of [-1.75, 1.75]) { K.box(c + e - .42, c + e + .42, 0, .55, 7.9, 8.4, sa); K.lathe(c + e, .28, 8.4, [[.34, 0], [.3, .2], [.25, 3.9], [.36, 4.15], [0, 4.2]], 10, st, M.STONE); K.box(c + e - .5, c + e + .5, 0, .6, 12.6, 12.95, sa); }
    K.prism(arch(c, 12.9, 3.6, 0, 1.8, 12), [arch(c, 12.89, 2.7, .01, 1.35, 12)], 0, .3, sa); K.box(c - 3.9, c + 3.9, 0, .06, 13, 15.6, sa);
    // reliéf dvou andělů
    for (const e of [-1, 1]) { K.prism([[c + e * 3.7, 13.2], [c + e * 3.7, 15.4], [c + e * .5, 15.4], [c + e * 1.6, 14.7], [c + e * 2.1, 13.2]], [], 0, .09, wh); K.limb([c + e * 2.9, .14, 13.45], [c + e * 2, .14, 14.55], .32, .2, wh, M.STONE, 6); K.ball(c + e * 1.85, .18, 14.9, .2, wh, M.STONE); K.limb([c + e * 2.2, .14, 14.4], [c + e * 3.5, .12, 15.1], .18, .06, wh, M.STONE, 5); K.limb([c + e * 1.9, .2, 14.4], [c + e * 1, .2, 15.05], .09, .07, wh, M.STONE, 5);
      K.prism(Array.from({length: 12}, (_, i) => [c + e * 6.8 + Math.cos(i / 6 * Math.PI) * .82, 14.3 + Math.sin(i / 6 * Math.PI) * .82]), [], 0, .12, sa); K.prism(Array.from({length: 12}, (_, i) => [c + e * 6.8 + Math.cos(i / 6 * Math.PI) * .48, 14.3 + Math.sin(i / 6 * Math.PI) * .48]), [], .12, .14, dk); K.box(c + e * 6.8 - .03, c + e * 6.8 + .03, .14, .16, 13.82, 14.78, wh); K.box(c + e * 6.8 - .48, c + e * 6.8 + .48, .14, .165, 14.27, 14.33, wh); }
    K.box(0, L, -.05, .2, 6.3, 6.7, sa); K.box(0, L, -.05, .4, 6.7, 7.1, sa); K.box(c - 4.4, c + 4.4, 0, .5, 7.5, 7.9, oc);
    K.box(0, L, -.05, .3, H - .8, H - .35, sa); K.box(0, L, -.05, .65, H - .35, H, sa); K.box(-.1, L + .1, -.05, .8, H, H + .18, mix(te, dk, .4));
    // atika s obelisky, oblouky a štítek s křížem
    K.box(0, L, -.6, .1, H + .18, H + 1, sa); for (const e of [-8.4, -4.6, 4.6, 8.4]) { K.box(c + e - .5, c + e + .5, -.65, .2, H + 1, H + 1.35, sa); obelisk(K, c + e, -.2, H + 1.35, 1.15, sl); }
    for (const e of [-6.5, 6.5]) K.prism(arch(c + e, H + 1, 2.2, .3, 1.1, 10), [arch(c + e, H + 1, 1.3, .3, .65, 10)], -.5, .05, sa, 0, null, true);
    K.box(c - 1.8, c + 1.8, -.8, .2, H + 1, H + 3.9, oc); K.prism(arch(c, H + 1.3, 1.3, 1.3, .65, 8), [], .2, .23, dk); K.prism(arch(c, H + 1.3, 1.9, 1.3, .95, 8), [arch(c, H + 1.3, 1.3, 1.3, .65, 8)], .2, .34, sa); for (const e of [-1.55, 1.55]) K.box(c + e - .25, c + e + .25, .2, .32, H + 1, H + 3.9, sa);
    K.box(c - 2.1, c + 2.1, -.85, .45, H + 3.9, H + 4.25, sa); K.prism(arch(c, H + 4.25, 2.6, 0, 1.15, 10), [], -.6, .2, sa, 0, null, true); K.prism(arch(c, H + 4.3, 1.6, 0, .7, 8), [], .2, .24, oc); K.box(c - .05, c + .05, -.25, -.15, H + 5.4, H + 6.5, ir); K.box(c - .35, c + .35, -.25, -.15, H + 6, H + 6.1, ir);
    hip(K, [.3, L - .3, -11, -.6], H + .2, 21.8, ti, M.TILE); }
  // východní rizalit s hlavním vchodem
  F(K_(P[7], P[8], -.6, .9), K_(P[7], P[8], 13.8, .9)); { const L = 14.4, c = L / 2, side = [c - 4.6, c + 4.6];
    const g = [{u: c, y: .5, w: 2.4, h: 5, r: 1.2, t: 2}, ...side.map(u => ({u, y: 2.55, w: 1.45, h: 2.9, r: .72}))], a = side.map(u => ({u, y: 8.3, w: 1.35, h: 2.6})), b = side.map(u => ({u, y: 12.45, w: 1.3, h: 2.25})), big = {u: c, y: 9, w: 2.3, h: 5, r: 1.15, m: 3};
    face(K, L, 7.1, g, {c: pk, k: M.BOSS, rev: tr}); face(K, L, E + .6, [...a, ...b, big], {c: cr, k: 0, rev: tr, h0: 7.1}); K.box(0, L, -1.4, -.35, -1.5, E + .6, cr);
    K.box(0, L, -.05, .14, -1.5, 1.6, so, M.STONE); K.box(c - 1.2, c + 1.2, -.3, -.22, .5, 4.3, wd, M.WOOD);
    for (const e of [-1, 1]) { K.box(c + e * 1.65 - .35, c + e * 1.65 + .35, 0, .45, .3, 5.6, rose, M.STONE); K.box(c + e * 1.65 - .45, c + e * 1.65 + .45, 0, .55, 5.6, 5.95, rose); }
    K.prism(arch(c, 4.3, 2.9, 0, 1.45, 10), [arch(c, 4.29, 2.4, .01, 1.2, 10)], 0, .25, rose); K.box(c - 2.3, c + 2.3, 0, .65, 5.95, 6.4, rose); for (const e of [-1, 1]) K.prism([[c + e * 2.3, 6.4], [c + e * .6, 7.55], [c + e * .6, 7.2], [c + e * 1.7, 6.4]], [], 0, .6, rose);
    K.prism(Array.from({length: 12}, (_, i) => [c + Math.cos(i / 6 * Math.PI) * .65, 7.35 + Math.sin(i / 6 * Math.PI) * .65]), [], 0, .5, rose); K.prism(Array.from({length: 12}, (_, i) => [c + Math.cos(i / 6 * Math.PI) * .42, 7.35 + Math.sin(i / 6 * Math.PI) * .42]), [], .5, .53, dk);
    K.prism(arch(c, 12.85, 3, 0, 1.45, 12), [arch(c, 12.84, 2.3, .01, 1.15, 12)], 0, .22, tr); K.box(c - 1.6, c + 1.6, 0, .5, 8.55, 9, tr); for (let i = -4; i <= 4; i++) K.box(c + i * .32 - .03, c + i * .32 + .03, .42, .48, 9, 9.9, ir, 8, false); K.box(c - 1.45, c + 1.45, .4, .5, 9.9, 10, ir, 8);
    K.ball(c, .05, 15.1, .55, tr, M.STONE); for (const e of [-1, 1]) K.limb([c + e * .4, .1, 15.3], [c + e * 1.3, .08, 14.9], .28, .1, tr, M.STONE, 6);
    for (const u of side) { K.box(u - .9, u + .9, 0, .14, 2.38, 2.55, tr); K.box(u - .17, u + .17, 0, .16, 5.35, 6, tr); } a.forEach(q => trim(K, q, tr, {ped: 2})); b.forEach(q => trim(K, q, tr));
    for (const u of [.5, c - 2.6, c + 2.6, L - .5]) { quoin(u, pk, 7.5, E - .9, .9, .22); K.box(u - .5, u + .5, 0, .3, E - .9, E - .35, tr); } cornice(0, L, tr); K.box(0, L, -.05, .5, E + .12, E + .6, tr);
    // štít s oknem a volutami
    K.box(0, L, -.7, .15, E + .6, E + 1.4, cr); K.box(c - 2.7, c + 2.7, -.8, .2, E + 1.4, 20.2, cr); K.prism(arch(c, 18, 1.3, 1.2, .65, 8), [], .2, .23, dk); K.prism(arch(c, 18, 1.9, 1.2, .95, 8), [arch(c, 18, 1.3, 1.2, .65, 8)], .2, .36, tr); for (const e of [-1, 1]) { K.box(c + e * 2.2 - .3, c + e * 2.2 + .3, .2, .34, E + 1.4, 20.2, tr); K.prism([[c + e * 2.7, E + 1.4], [c + e * 4.3, E + 1.4], [c + e * 3.8, E + 2.1], [c + e * 2.9, E + 2.7], [c + e * 2.7, 20]], [], -.5, .05, tr, 0, null, true); }
    K.box(c - 3, c + 3, -.85, .4, 20.2, 20.6, tr); K.prism(arch(c, 20.6, 3.6, 0, 1.6, 10), [], -.6, .15, cr, 0, null, true); K.prism(arch(c, 20.6, 4, 0, 1.8, 10), [arch(c, 20.59, 3.5, .01, 1.5, 10)], -.6, .3, tr); K.ball(c, .18, 21.3, .5, tr, M.STONE); finial(K, c, -.2, 22.4, 1, sl);
    for (const u of [.5, L - .5]) obelisk(K, u, -.2, E + 1.4, 1.9, sl);
    hip(K, [.2, L - .2, -12, -.8], E + .7, 25, ti, M.TILE); }
  // dvorní zdi
  for (let i = 0; i < N; i++) { const a = I[(i + 1) % N], b = I[i]; l = F(a, b); const n = Math.floor((l - 2) / 3.6); face(K, l, E, [], {c: hex(0xbfb4a0), k: 0}); if (n > 0) for (const u of axes(1, l - 1, n)) for (const y of [2.8, 8.3, 12.3]) K.glass(u, y, 1.2, 2, .03, 0, (u * .377 + y) % 1, 2); K.box(0, l, -.1, .25, E - .15, E + .1, tr); }
  // sedlová střecha nad prstencem
  W(); { const v = (p, h) => [p[0], -p[1], h]; for (let i = 0; i < N; i++) { const j = (i + 1) % N, c = i == 4 ? hex(0x5d4038) : ti, k = i == 4 ? M.SEAM : M.TILE; slope(K, [v(Q[i], E), v(Q[j], E), v(M2[j], R), v(M2[i], R)], c, k); slope(K, [v(M2[i], R), v(M2[j], R), v(Q2[j], E), v(Q2[i], E)], c, k); } }
  // vikýře s jehlancovou stříškou a komíny
  for (const [i, ts] of [[0, [.14, .25, .34, .72, .83]], [1, [.35, .68]], [3, [.3, .55]], [6, [.4, .7]], [8, [.3, .65]]]) { l = F(P[i], P[(i + 1) % N]); for (const t of ts) { const u = l * t; K.box(u - .55, u + .55, -2.6, -1.3, 17, 18.6, tr); K.box(u - .3, u + .3, -1.3, -1.27, 17.6, 18.4, dk); K.lathe(u, -1.95, 18.6, [[1, 0], [.45, .5], [.1, 1.3], [.06, 1.7], [0, 1.75]], 4, sl, M.SHEET, Math.PI / 4, true); } for (const t of [.2, .5, .76]) { const u = l * t; K.box(u - .5, u + .5, -7.6, -6.8, 19.4, 22.2, hex(0x9a7a6a), M.BRICK); K.box(u - .6, u + .6, -7.7, -6.7, 22.2, 22.4, so); } }
  // nárožní věže s jehlany
  for (const [x, y, ox, oy, court_] of [[11, -350.5, .7, .7, 1], [-59.5, -324, -.45, .9, 1], [-5.5, -406, .35, -.94, 1], [-76, -397, -.8, -.6, 0]]) {
    const r = 3.9, n = 12, T = E + 2.3, c0 = court_ ? pk : te, c1 = court_ ? cr : oc, t = court_ ? tr : sa, pt = i => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
    for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2, out = Math.cos(a) * ox + Math.sin(a) * oy > -.15, L = F(pt(i), pt(i + 1)), u = L / 2;
      const g = out ? [{u, y: 2.55, w: 1, h: 2.6, r: .5}] : [], a1 = out ? [{u, y: 8.3, w: .95, h: 2.4}, {u, y: 12.45, w: .95, h: 2.1}] : [];
      face(K, L + .01, 7.1, g, {c: c0, k: M.BOSS, rev: t}); face(K, L + .01, T, a1, {c: c1, k: 0, rev: t, h0: 7.1}); for (const q of a1) hood(q, t);
      K.box(0, L, -.05, .22, 7, 7.4, t); K.box(0, L, -.05, .2, -1.5, 1.6, so, M.STONE); K.box(0, L, -.05, .3, E - .35, E + .1, t); K.box(0, L, -.05, .45, T - .2, T + .15, t); }
    W(); K.lathe(x, -y, T + .15, [[r + .35, 0], [r - .5, .9], [1.5, 5.4], [.5, 7.8], [.12, 9]], 14, sl, M.SLATE); finial(K, x, -y, T + 9, 1.1, sl); }
  // vnitřní křídla ve dvoře a nízký přístavek u západní brány
  const block = (q, H, ws, c) => { for (let i = 0; i < q.length; i++) { l = F(q[i], q[(i + 1) % q.length]); const n = Math.floor((l - 2) / 4); face(K, l, H, [], {c, k: 0}); if (n > 0) for (const u of axes(1, l - 1, n)) for (const y of ws) K.glass(u, y, 1.3, 1.9, .03, 0, (u * .377 + y) % 1, 2); K.box(0, l, -.2, .2, H, H + .15, dk, M.SHEET); } };
  const flat = (q, h, c, k) => { W(); slope(K, q.map(p => [p[0], -p[1], h]), c, k); };
  const mid = [[-69, -366.5], [-30, -377], [-26.5, -362.5], [-64, -352.5]]; block(mid, 18.8, [3, 8, 13], hex(0xbdb6a6)); flat(mid, 18.9, hex(0x6c6663), M.SEAM);
  const hall = [[-25, -385], [-4, -391], [4, -369], [-17, -360]]; block(hall, 14, [3, 8], hex(0xc4beb0)); { W(); const v = (p, h) => [p[0], -p[1], h], a = v([-18.5, -377], 17), b = v([-2, -377], 17); slope(K, [v(hall[0], 14.1), v(hall[1], 14.1), b, a], hex(0x8e3b38), M.SEAM); slope(K, [v(hall[1], 14.1), v(hall[2], 14.1), b], hex(0x8e3b38), M.SEAM); slope(K, [v(hall[2], 14.1), v(hall[3], 14.1), a, b], hex(0x8e3b38), M.SEAM); slope(K, [v(hall[3], 14.1), v(hall[0], 14.1), a], hex(0x8e3b38), M.SEAM); }
  const low = [[-105, -394.5], [-97.5, -398], [-91.5, -370], [-98, -363]]; block(low, 3.3, [], sa); flat(low, 3.4, hex(0x4e3a36), M.SEAM);
}
// bod na úsečce a→b ve vzdálenosti u, vysunutý ven o d
function K_(a, b, u, d) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l; return [a[0] + x * u + y * d, a[1] + y * u - x * d]; }

export default [[JP, justice]];
