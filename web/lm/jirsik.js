// Začátek Lannovy třídy, jižní strana: Jirsíkův národní dům a sousedé; průčelí na sever, u běží od východu k západu
import * as T from 'three';
import {Kit, M, hex, mix, arch, rect, statue, text, face, trim, bands, slope, urn, obelisk, xy, site, balustrade, crest, finial, cols, along, frustum, hip} from '../kit.js';

const JD = {A: [413.8, -45], u: [-.99529, .09694], box: [0, 17.5, -27, -8], at: [2, 8, 14], solid: []};
function jirsik(K, z) {
  const F = site(K, JD, z), L = 15.47, D = 17, E = 16.6, bl = hex(0xb0babf), t = hex(0xcccecd), mt = hex(0x4c4640), sl = hex(0x39423f), gr = hex(0x85868a), ir = hex(0x26282a), dk = hex(0x55595c), or = hex(0xb97a52), O = {c: bl, k: 0, rev: t}, s = 4.1, W = L - s;
  // levá část se vchodem
  F(0, 0, s, 0); { const m = 2.05, q = [{u: m, y: 4.45, w: 1.4, h: 2.5}, {u: m, y: 8.25, w: 1.4, h: 2.45}, {u: m, y: 13.35, w: 1.35, h: 1.95}]; face(K, s, E, [{u: m, y: 0, w: 1.75, h: 3.25, t: 2}, ...q], O); for (const e of [-1, 1]) { K.box(m + e * 1.35 - .35, m + e * 1.35 + .35, 0, .1, 0, 11.1, t); K.box(m + e * 1.2 - .28, m + e * 1.2 + .28, 0, .09, 12.3, E - .4, t); } K.box(0, s, 0, .16, 11.1, 12.3, t); K.box(m - 1, m + 1, 0, .09, 15.45, E - .4, t); for (const a of q) K.box(m - .95, m + .95, 0, .14, a.y - .16, a.y, t); K.prism(Array.from({length: 16}, (_, i) => [m + Math.cos(i / 8 * Math.PI) * .34, 12.82 + Math.sin(i / 8 * Math.PI) * .44]), [], 0, .06, gr, M.STONE); for (const e of [-1, 1]) K.box(m + e * 1.45 - .5, m + e * 1.45 + .5, 0, .14, -1, .9, gr, M.STONE); text(K, m, 3.55, .42, 'OREL', .1, dk, 0); }
  // pravá část se třemi osami, nápisem a štítkem
  F(s, .3, L, .3); { const us = [2.5, 5.7, 8.9], q = us.flatMap(u => [{u, y: 1.35, w: 1.5, h: 2.5}, {u, y: 4.75, w: 1.4, h: 2.35}, {u, y: 8.3, w: 1.4, h: 2.35}, {u, y: 13.3, w: 1.15, h: 2}]); face(K, W, E, q, O); K.box(0, W, 0, .08, -1.5, 1.05, gr, M.STONE);
    for (const u of [.75, 4.1, 7.3, 10.65]) { K.box(u - .42, u + .42, 0, .2, 0, 10.6, t); K.box(u - .5, u + .5, 0, .28, 10.35, 10.62, t); K.box(u - .5, u + .5, 0, .34, 3.95, 4.3, t); }
    for (const u of us) { K.box(u - 1.05, u + 1.05, 0, .3, 4.05, 4.18, t); K.box(u - 1.05, u + 1.05, .16, .3, 4.85, 4.97, t); for (let i = -4; i <= 4; i++) K.box(u + i * .235 - .055, u + i * .235 + .055, .18, .28, 4.18, 4.85, t); K.box(u - 1, u + 1, 0, .14, 8.14, 8.3, t); K.box(u - .85, u + .85, 0, .05, 7.35, 7.9, t); K.box(u - .7, u + .7, .05, .06, 7.45, 7.8, bl); K.box(u - .82, u + .82, 0, .14, 13.14, 13.3, t); K.box(u - .75, u + .75, 0, .06, 15.35, 15.5, t); for (const e of [-1, 1]) { K.box(u + e * 1.02 - .16, u + e * 1.02 + .16, 0, .1, 12.25, 15.9, t); K.box(u + e * .66 - .08, u + e * .66 + .08, 0, .05, 13.3, 15.4, t); } }
    K.box(-.02, W + .02, 0, .32, 10.62, 12.25, t); K.box(-.08, W + .08, 0, .4, 12.2, 12.33, t); text(K, W / 2 + .1, 11.15, .62, 'JIRSÍKŮV NÁRODNÍ DŮM', .32, dk, 0); K.box(0, W, 0, .08, 15.9, E, t);
    // vlajky restaurace a lezecké stěny
    for (const [u, c, w] of [[.7, hex(0x7f9440), hex(0x22261c)], [10.5, hex(0x9c2426), hex(0xd8d8d8)]]) { K.box(u - .03, u + .03, .3, 2, 8.35, 8.41, ir, 8); K.box(u - .02, u + .02, .75, 1.9, 4.5, 8.3, c); for (const e of [-1, 1]) K.box(u + e * .025 - .006, u + e * .025 + .006, 1.18, 1.48, 4.9, 7, w); K.box(u - .03, u + .03, .95, 1.7, 7.3, 8, w); } }
  F(s, 0, s, .3); face(K, .3, E, [], O);
  // zaoblený arkýř na nároží s terasou
  const P = [[L, .05], [16, .02], [17.35, -.4], [18.1, -.95], [19.15, -2.5], [19.45, -3.3], [19.4, -4.9], [19.05, -5.75], [18.35, -6.8], [17.75, -7.5], [17.45, -8.3], [17.4, -11], [L, -11]], T0 = 11.75;
  along(F, P, (l, i) => { const w = [0, 1.15, 0, 1.65, 0, 1.2][i], m = l / 2, q = w ? [{u: m, y: 4.5, w, h: 2.6}, {u: m, y: 8.2, w, h: 2.45}] : []; if (w) q.push({u: m, y: 1.3, w, h: 2.4}); face(K, l + .02, T0, q, {c: w || i > 7 ? bl : t, k: 0, rev: t}); K.box(-.02, l + .04, 0, .08, -1.5, 1.05, gr, M.STONE); for (const a of q) K.box(m - w / 2 - .1, m + w / 2 + .1, 0, .15, a.y - .15, a.y, t); bands(K, 0, l, [[7.55, 7.68, .12], [3.95, 4.1, .1], [10.95, 11.2, .06], [T0 - .25, T0 - .05, .3], [T0 - .05, T0 + .05, .42]], t);
    const n = Math.max(1, Math.round(l / .46)), H = i > 9 ? .8 : 1.15; K.prism([[0, T0], [l, T0], [l, T0 + H], [0, T0 + H]], [], -.2, .02, t, 0, null, true); for (let j = 0; j < n; j++) { const u = (j + .5) * l / n; K.box(u - .13, u + .13, .02, .03, T0 + .28, T0 + H - .28, mix(bl, [0, 0, 0], .1), 0, false); } bands(K, 0, l, [[T0 + H - .1, T0 + H + .03, .06]], t); });
  F(0, 0, L, 0); for (let i = 1; i < P.length - 1; i++) K.tri(K.w(L, -11, T0), K.w(...P[i], T0), K.w(...P[i + 1], T0), K.n(0, 0, 1), dk, M.SHEET);
  // západní štítová stěna nad terasou, zadní a východní stěna
  F(L, 0, L, -D); { const q = [{u: 8.2, y: 12.9, w: 2, h: 1.5, m: 2}, {u: 12.6, y: 13, w: 1.05, h: 1.5}, {u: 15.4, y: 12.4, w: 1, h: 2.4}, {u: 15.4, y: 8.4, w: .85, h: 1.8}, {u: 15.4, y: 4.9, w: .85, h: 1.8}]; face(K, D, E, q, O); for (const a of q) trim(K, a, t, {f: .13}); K.box(12, D, 0, .06, 11.4, 11.9, t); K.box(0, .7, 0, .08, 12, E, t); K.box(D - .45, D + .05, 0, .08, 0, E, t); for (const u of [6.4, 10]) K.box(u - .25, u + .25, 0, .08, 12, 16, t); K.box(0, D, 0, .1, 16.05, E, t); }
  F(L, -D, 0, -D); face(K, L, E, [1.8, 5, 8.2, 11.4, 13.8].map(u => ({u, y: 14, w: 1.1, h: 1.5})), O); F(0, -D, 0, 0); face(K, D, E, [], O);
  // střecha: plechová mansarda, nad ní nízká valba
  F(0, 0, L, 0); const R = [0, L, -D, .3]; K.box(-.1, L + .62, -D - .62, .92, E - .06, E + .06, mix(t, [0, 0, 0], .25), 0); frustum(K, R, E + .06, .15, E + .95, mt, M.SHEET, -.68); frustum(K, R, E + .95, .95, 20.7, mt, M.SHEET, .15); ribs(K, R, E + .06, -.68, E + .95, .15, mt); ribs(K, R, E + .95, .15, 20.7, .95, mt); { const q = [.8, L - .8, -D + .8, -.5]; K.box(q[0], q[1], q[2], q[3], 20.6, 20.75, ir, M.SHEET); hip(K, q, 20.74, 23.1, sl, M.SLATE); }
  // žlab a svody
  for (const u of [s, L]) { K.box(u - .06, u + .06, .32, .44, 0, 15.6, ir, 8); K.limb([u, .4, 15.6], [u, .95, 16.45], .07, .07, ir, 8, 6); }
  // štítek mezi dvěma oblými vikýři
  F(s, 0, L, 0); { const m = W / 2 - .3; K.box(m - 2.7, m + 2.7, -1.2, .28, E + .75, E + 1.25, t); K.prism([[m - 2.25, E + 1.25], [m + 2.25, E + 1.25], [m + 2.25, E + 1.95], ...arch(m, E + 1.95, 4.1, 0, 1.05, 14).slice(2), [m - 2.25, E + 1.95]], [], -1.3, .1, bl); K.prism(arch(m, E + 1.95, 4.5, 0, 1.25, 14), [arch(m, E + 1.94, 3.9, 0, .95, 14)], -1.3, .24, t); K.prism(arch(m, E + 1.95, 3.3, 0, .75, 14), [arch(m, E + 1.95, 3.05, .01, .62, 14)], .1, .15, t); for (const e of [-1, 1]) { K.box(m + e * 2.4 - .28, m + e * 2.4 + .28, -.6, .26, E + 1.25, E + 2, t); K.ball(m + e * 2.4, -.12, E + 2.32, .34, t, 0, 1, 10); const u = m + e * 4.05; K.prism([...arch(u, E + 1.1, 1.5, 1.5, .7, 10)], [arch(u, E + 1.35, 1.1, 1.15, .55, 10)], -2, .12, t); K.glass(u, E + 1.3, 1.15, 1.75, -.25, 5, .3, 2); K.prism(arch(u, E + 1, 1.62, 1.62, .78, 10), [arch(u, E + 1, 1.5, 1.6, .7, 10)], -2.2, .2, mt, M.SHEET); } }
  F(L, 0, L, -D); for (const u of [5.9, 8.3, 10.6, 12.6, 15.1]) { K.box(u - .62, u + .62, -1.6, -.2, E + 1.35, E + 3.35, mt, M.SHEET); K.glass(u, E + 1.5, .95, 1.65, -.18, 5, u / 20, 1); K.box(u - .7, u + .7, -1.7, -.05, E + 3.35, E + 3.45, mt, M.SHEET); }
  F(0, 0, L, 0); K.box(3.4, 4.6, -7.2, -6.2, 21.5, 24.1, hex(0x8a5a48), M.BRICK); for (const u of [11, 11.5, 12]) K.box(u - .06, u + .06, -8.6, -8.4, 22.8, 24.6, t, 8);
  // sál za domem a nízký přístavek
  { const q = [2, L - .1, -30.4, -D]; along(F, [[q[1], q[3]], [q[1], q[2]], [q[0], q[2]], [q[0], q[3]]], (l, i) => face(K, l, 13.2, i == 1 ? [] : [2.5, 5.5, 8.5, 11].map(u => ({u, y: 9.6, w: 1.1, h: 1.7})), {c: or, k: 0})); F(0, 0, L, 0); K.box(q[0] - .2, q[1] + .2, q[2] - .2, q[3], 13.2, 13.4, dk, M.SHEET); hip(K, [q[0] - .2, q[1] + .2, q[2] - .2, q[3]], 13.4, 14.1, sl, M.SEAM, 5); }
  { const q = [-6.3, 2, -30.2, -18.2]; along(F, [[q[1], q[3]], [q[1], q[2]], [q[0], q[2]], [q[0], q[3]], [q[1], q[3]]], (l, i) => face(K, l, 8.4, i ? [1.8, 5].filter(u => u < l - 1).flatMap(u => [{u, y: 1.2, w: 1.2, h: 1.6}, {u, y: 5, w: 1.2, h: 1.6}]) : [], {c: hex(0xb9b6ac), k: 0})); F(0, 0, L, 0); K.box(q[0] - .15, q[1], q[2] - .15, q[3] + .15, 8.35, 8.5, dk, M.SHEET); }
}

// svislé falce na plechové mansardě: úzké pásky těsně nad plochou
function ribs(K, [a, b, c, d], h0, e0, h1, e1, col) {
  const l = mix(col, [1, 1, 1], .07), m = Math.max(e0, e1) + .15, w = .022, z = .025;
  for (let u = a + m; u < b - m; u += .6) for (const [p, s] of [[d, -1], [c, 1]]) slope(K, [[u - w, p + s * (e0 - z), h0], [u + w, p + s * (e0 - z), h0], [u + w, p + s * (e1 - z), h1], [u - w, p + s * (e1 - z), h1]], l, M.SHEET);
  for (let v = c + m; v < d - m; v += .6) for (const [p, s] of [[a, 1], [b, -1]]) slope(K, [[p + s * (e0 - z), v - w, h0], [p + s * (e0 - z), v + w, h0], [p + s * (e1 - z), v + w, h1], [p + s * (e1 - z), v - w, h1]], l, M.SHEET);
}

// nízký obchod s klenotnictvím vedle: přízemí s plochou střechou a plechovou stěnou s reklamou, podle fotografií
const KL = {A: [392.3, -43.3], u: [-.9959, .0901], box: [2, 16, -10, -2], at: [1, 8, 15], solid: []};
function jeweller(K, z) {
  const F = site(K, KL, z), H = 3.6, c = hex(0xbd9c5c), rd = hex(0x642426), gr = hex(0x9a9d9c), dk = hex(0x232122), O = {c, k: 0, rev: c};
  // výlohy a dveře s tmavě červenými rámy
  const q = [{u: 1.7, y: .8, w: 2.2, h: 2}, {u: 5.3, y: .8, w: 3.2, h: 2}, {u: 8.9, y: 0, w: 1.4, h: 2.8, t: 2}, {u: 11.6, y: .8, w: 3.2, h: 2}, {u: 15, y: .9, w: 2, h: 1.9}].map(a => ({t: 1, m: 1, ...a}));
  F(0, 0, 16.75, 0); face(K, 16.75, H, q, O);
  for (const a of q) { const u0 = a.u - a.w / 2, u1 = a.u + a.w / 2, y1 = a.y + a.h, n = Math.round(a.w / .8); for (let i = 0; i <= n; i++) { const u = u0 + a.w * i / n; K.box(u - .06, u + .06, -.22, -.12, a.y, y1, rd, M.WOOD); } for (const y of [a.y, y1 - .5, y1 - .06]) K.box(u0, u1, -.21, -.13, y, y + .09, rd, M.WOOD); }
  K.box(7.2, 13.3, 0, .14, 2.9, 3.55, dk, 0); K.box(9, 12.6, .14, .16, 2.98, 3.24, hex(0x5c2a68)); K.box(0, 16.75, 0, .06, -1, .3, hex(0x77726a), M.STONE);
  // boky a zadní stěna po obrysu z mapy
  along(F, [[16.75, 0], [16.75, -3.5], [18, -1.3], [19.9, -1.1], [19.9, -7.3], [18, -13.6], [2.2, -12.95], [2.2, -10.7], [-4.1, -10.7], [-3.65, -7], [-2.2, -4], [-2.3, -1.8], [0, 0]], (l, i) => face(K, l, H, i == 10 || i == 11 ? [{u: l / 2, y: .8, w: l - .7, h: 2, t: 1, m: 2}] : [], O));
  // plochá střecha
  F(0, 0, 16.75, 0); const R = [[0, 0], [16.75, 0], [16.75, -3.5], [18, -1.3], [19.9, -1.1], [19.9, -7.3], [18, -13.6], [2.2, -12.95], [2.2, -10.7], [-4.1, -10.7], [-3.65, -7], [-2.2, -4], [-2.3, -1.8]];
  for (const f of T.ShapeUtils.triangulateShape(R.map(p => new T.Vector2(...p)), [])) K.tri(...f.map(i => K.w(...R[i], H - .2)), K.n(0, 0, 1), hex(0x8c8d8a), M.SHEET);
  K.box(0, 16.75, -.2, .1, H - .06, H + .06, gr, M.SHEET);
  // žebrovaná plechová stěna nad výlohami a reklamy na ní
  K.box(.3, 15.5, -.55, -.4, H, 5.9, gr, M.SHEET); for (let u = .5; u < 15.4; u += .3) K.box(u - .04, u + .04, -.4, -.36, H + .05, 5.85, mix(gr, [1, 1, 1], .12), M.SHEET, false);
  K.box(2.2, 6.4, -.36, -.26, 3.85, 5.75, hex(0xc9c9c6)); K.box(4.6, 6.3, -.26, -.24, 3.95, 5.65, dk); text(K, 3.4, 4.9, .42, 'ROCK', -.24, dk, 0); text(K, 3.4, 4.25, .42, 'RADIO', -.24, dk, 0);
  K.box(12.6, 15.3, -.36, -.3, 4.9, 6, hex(0x9a5c3c));
  for (const u of [2.6, 6, 13]) { K.limb([u, -.4, 5.8], [u, .5, 6.15], .03, .03, dk, M.SHEET, 4); K.box(u - .12, u + .12, .42, .66, 6.05, 6.2, dk, M.SHEET); }
}

// žlutý nárožní dům s polygonálním arkýřem; východní průčelí (u od jihu k severu) podle fotografie, ostatní strany odhad
const ZL = {A: [377.6, -77.5], u: [-.2004, .9797], box: [1, 35, -15, 3], at: [4, 18, 33], solid: []};
function yellow(K, z) {
  const F = site(K, ZL, z), L = 36.95, D = 16.05, E = 15.8, o = hex(0xbe9549), c = hex(0xc9bd98), t = hex(0xc4a35f), sl = hex(0x93979a), rf = [1.0, 5.0, 8.3, 11.4], O = {c, k: 0, rev: t};
  const win = (u, y) => ({u, y, w: 1.15, h: y < 2 ? 2.5 : 2.2, t: 0});
  // strana: okna po osách, šambrány a římsičky, pilastry, patrové a hlavní římsa s konzolami
  const wall = (l, us, pil, low = true) => { const q = us.flatMap(u => rf.slice(low ? 0 : 1).map(y => win(u, y))); face(K, l, E, q, O); for (const a of q) trim(K, a, t, {ped: a.y > 10 ? 1 : 0, f: .15});
    for (const u of pil) { K.box(u - .45, u + .45, 0, .14, 4.2, E - .7, o); K.box(u - .55, u + .55, 0, .2, E - 1.05, E - .7, t); }
    K.box(0, l, 0, .07, -1, 4.2, o, M.BOSS); bands(K, 0, l, [[4.2, 4.5, .18], [10.75, 10.95, .1], [E - .7, E - .5, .12], [E - .2, E + .05, .42]], t); K.box(0, l, 0, .05, E - .5, E - .2, o); for (let u = .3; u < l; u += .6) K.box(u - .09, u + .09, 0, .32, E - .5, E - .2, t, 0, false); };
  // východní strana: okna do výšky obchodu jsou zakrytá, proto je tam nízko neřeší
  F(0, 0, 29.3, 0); wall(29.3, [2.4, 6, 9.6, 13.2, 16.8, 20.4, 24, 27.4], [.45, 11.4, 29], true);
  F(29.3, 0, L, 0); { const m = 3.3, q = [win(m - .75, 11.4), win(m + .75, 11.4)]; face(K, L - 29.3, E, q, O); for (const a of q) trim(K, a, t, {f: .2}); K.box(m - 1.65, m + 1.65, 0, .12, 11.05, 11.25, t); K.box(m - 1.65, m + 1.65, 0, .24, 13.95, 14.2, t); K.box(m - .09, m + .09, 0, .12, 11.4, 13.7, t);
    for (const [u, w] of [[.3, .3], [L - 29.3 - .6, .6]]) { K.box(u - w, u + w, 0, .14, 10.9, E - .7, o); K.box(u - w - .1, u + w + .1, 0, .2, E - 1.05, E - .7, t); }
    const l = L - 29.3; bands(K, 0, l, [[E - .7, E - .5, .12], [E - .2, E + .05, .42]], t); K.box(0, l, 0, .05, E - .5, E - .2, o); for (let u = .3; u < l; u += .6) K.box(u - .09, u + .09, 0, .32, E - .5, E - .2, t, 0, false); }
  // polygonální arkýř přes tři patra
  const P = [[29.3, 0], [30.3, 2.6], [31.7, 3.9], [33.7, 3.9], [35.1, 2.6], [35.9, 0]], T0 = 10.7;
  along(F, P, (l, i) => { const w = Math.min(1.1, l - .7), q = rf.slice(0, 3).map(y => ({...win(l / 2, y), w})); face(K, l + .02, T0, q, {c: o, k: 0, rev: t}); for (const a of q) trim(K, a, t, {f: .13}); K.box(0, l, 0, .05, 7.5, 8.05, c); K.box(.12, l - .12, .05, .09, 10.62 - .02, 10.66, c);
    for (const u of [.12, l - .12]) K.box(u - .12, u + .12, 0, .09, 4.5, 10.5, t); bands(K, 0, l, [[4.2, 4.45, .16], [7.3, 7.45, .1], [T0 - .25, T0, .18], [T0, T0 + .18, .32]], t); });
  F(0, 0, L, 0); for (let i = 1; i < P.length - 1; i++) K.tri(K.w(...P[0], T0 + .2), K.w(...P[i], T0 + .2), K.w(...P[i + 1], T0 + .2), K.n(0, 0, 1), sl, M.SHEET);
  // sever, západ a jih (odhad)
  F(L, 0, L, -D); wall(D, [2.2, 5.4, 8, 10.6, 13.8], [.45, D - .45]);
  F(L, -D, 0, -D); wall(L, Array.from({length: 10}, (_, i) => 2.3 + i * 3.6), [.45, 11.3, 25.7, L - .45]);
  F(0, -D, 0, 0); face(K, D, E, [], O); bands(K, 0, D, [[E - .2, E + .05, .42]], t);
  // valbová střecha, komíny a sněhové zábrany
  F(0, 0, L, 0); hip(K, [-.3, L + .5, -D - .5, .5], E + .05, 19.5, sl, M.SLATE); for (const u of [10, 20, 27]) K.box(u - .4, u + .4, -D / 2 - 1.6, -D / 2 - .9, 17.5, 20.2, c); for (let u = 1; u < L; u += 2) K.box(u - .2, u + .2, -.2, -.1, E + .3, E + .42, hex(0x7a3a30), 0, false);
}

// růžový dům se dvěma oblými arkýři a balkony, Lannova 4, podle fotografií
const LR = {A: [429, -46.3], u: [-.99637, .08521], box: [2, 13, -14, -2], at: [2, 8, 13], solid: []};
function pinkBays(K, z) {
  const F = site(K, LR, z), L = 15.25, D = 15, E = 17, c = hex(0xbfa6a4), t = hex(0xc9b8b5), rd = hex(0x7e1f1c), ir = hex(0x2a2728), ti = hex(0x55332c), O = {c, k: 0, rev: t};
  F(0, 0, L, 0); const sh = [{u: 2.3, y: .75, w: 2.9, h: 2.5, t: 1}, {u: 5.6, y: 0, w: 1.6, h: 3.25, t: 2}, {u: 9, y: .75, w: 2.9, h: 2.5, t: 1}, {u: 12.9, y: .75, w: 2.9, h: 2.5, t: 1}], hi = [{u: .85, y: 13.2, w: .6, h: 2.2, m: 1}, {u: 3.4, y: 12.7, w: 1.4, h: 2.7}, {u: L / 2, y: 13.2, w: 1.5, h: 2.2}, {u: L - 3.4, y: 12.7, w: 1.4, h: 2.7}, {u: L - .85, y: 13.2, w: .6, h: 2.2, m: 1}], mid = [5.1, 8.7].flatMap(y => [{u: .75, y, w: .55, h: 2.2, m: 1}, {u: L / 2, y: y - .5, w: 1.6, h: 2.7}, {u: L - .75, y, w: .55, h: 2.2, m: 1}]);
  face(K, L, E, [...sh, ...hi, ...mid], O); for (const q of [...hi, ...mid]) if (q.w != 1.4 && q.w != 1.6) K.box(q.u - q.w / 2 - .1, q.u + q.w / 2 + .1, 0, .13, q.y - .13, q.y, t);
  // výkladce cukrárny
  K.box(0, L, 0, .06, -1, .75, hex(0x5a3f3a), M.BRICK); for (const q of sh) for (const e of [-1, 1]) K.box(q.u + e * (q.w / 2 + .12) - .12, q.u + e * (q.w / 2 + .12) + .12, 0, .12, 0, 3.3, rd, M.WOOD); K.box(.2, L - .2, 0, .22, 3.3, 4.15, rd, M.WOOD); K.box(.2, L - .2, .22, .24, 3.36, 3.42, hex(0xb8902f)); K.box(.2, L - .2, .22, .24, 4.03, 4.09, hex(0xb8902f)); text(K, 9.6, 3.52, .4, 'CUKRÁRNA', .22, hex(0xc9a13c), 0);
  bands(K, 0, L, [[4.2, 4.4, .12], [E - .45, E - .3, .12], [E - .3, E - .05, .3]], t);
  // arkýře ve dvou patrech, nahoře zděný balkon
  for (const m of [3.4, L - 3.4]) { const r = 1.75, dp = 1.15, n = 7, p = i => { const a = Math.PI * (1 - i / n); return [m + Math.cos(a) * r, Math.max(0, Math.sin(a)) ** .75 * dp]; }; for (let i = 0; i < n; i++) { const l = F(...p(i), ...p(i + 1)), q = i % 2 && i ? [{u: l / 2, y: 5.1, w: l - .16, h: 2.2, m: 1}, {u: l / 2, y: 8.7, w: l - .16, h: 2.2, m: 1}] : []; face(K, l + .01, 12.4, q, {c, k: 0, rev: t, h0: 4.3, dp: -.15}); bands(K, 0, l, [[12.15, 12.4, .12], [4.3, 4.5, .1]], t); K.prism([[0, 12.4], [l, 12.4], [l, 13.4], [0, 13.4]], [], -.14, .03, c, 0, null, true); K.box(0, l, -.18, .07, 13.36, 13.46, t); K.box(.12, l - .12, .03, .05, 12.65, 13.15, t, 0, false); }
    F(0, 0, L, 0); K.lathe(m, 0, 3.75, [[.2, 0], [.9, .15], [1.3, .55]], 14, t, 0); K.box(m - 1.3, m + 1.3, -.1, .9, 12.35, 12.42, t); }
  // kované balkony mezi arkýři, ve druhém patře s truhlíky
  for (const y of [4.45, 8]) { const a = 4.9, b = L - 4.9; K.box(a, b, 0, 1.15, y - .16, y, t); for (const h of [.12, .95]) K.box(a, b, 1.08, 1.12, y + h, y + h + .04, ir, 8); for (let u = a; u <= b; u += .13) K.box(u - .012, u + .012, 1.09, 1.11, y, y + .95, ir, 8, false); if (y < 5) for (let u = a + .2; u < b; u += .26) K.ball(u, 1.2, y + .75 + Math.sin(u * 7) * .06, .2 + Math.sin(u * 13) * .04, hex(0x35502a), 0, 1.3, 6); }
  F(L, 0, L, -D); face(K, D, E, [], O); K.prism([[0, E], [D, E], [D / 2, 22.8]], [], -.3, 0, c); F(0, -D, 0, 0); face(K, D, E, [], O); K.prism([[0, E], [D, E], [D / 2, 22.8]], [], -.3, 0, c); F(L, -D, 0, -D); face(K, L, E, [2, 5.6, 9.6, 13].flatMap(u => [1.5, 5.1, 8.7, 13].map(y => ({u, y, w: 1.2, h: 1.9}))), O);
  F(0, 0, L, 0); for (const [d, e] of [[.65, 1], [-D - .5, -1]]) slope(K, [[0, d, E - .05], [L, d, E - .05], [L, -D / 2, 22.9], [0, -D / 2, 22.9]], ti, M.TILE);
  // trojúhelníkové vikýře
  for (let i = 0; i < 6; i++) { const u = 1.6 + i * 2.42, h = 18.3; K.prism([[u - .75, h], [u + .75, h], [u, h + 1.7]], [[[u - .5, h + .12], [u + .5, h + .12], [u, h + 1.2]]], -2, -.75, ti, M.WOOD); K.prism([[u - .5, h + .12], [u + .5, h + .12], [u, h + 1.2]], [], -1.1, -.95, hex(0x8a9298)); for (const e of [-1, 1]) slope(K, [[u + e * .9, -.6, h - .1], [u, -.6, h + 1.85], [u, -3.1, h + 1.85], [u + e * .9, -1.2, h - .1]], ti, M.TILE); }
  K.box(6.6, 8, -8, -7, 22, 24.2, hex(0x8a5a48), M.BRICK);
}

// lososový dům s lodžiemi vedle, vyšší o půl patra
const LL = {A: [442.9, -47.5], u: [-.9963, .086], box: [2, 13, -14, -2], at: [2, 7, 12], solid: []};
function salmon(K, z) {
  const F = site(K, LL, z), L = 13.95, D = 16, E = 18, c = hex(0xc9b4a4), p = hex(0xb98672), t = hex(0xcbbfb2), ti = hex(0x6d3a2b), O = {c, k: 0, rev: t}, fy = [4.9, 8.1, 11.3, 14.5];
  F(0, 0, L, 0); const sh = [{u: 2.4, y: .6, w: 2.8, h: 2.7, t: 1}, {u: 7, y: 0, w: 1.7, h: 3.1, t: 2}, {u: 11.3, y: .6, w: 2.8, h: 2.7, t: 1}], w = fy.flatMap(y => [{u: 1.75, y, w: 1.3, h: 1.95}, {u: L - 1.75, y, w: 1.3, h: 1.95}, {u: 5.1, y: y - .75, w: 1.9, h: 2.65, t: 3, m: 1}, {u: L - 5.1, y, w: 1.3, h: 1.95}]); face(K, L, E, [...sh, ...w], O);
  for (const u of [1.75, L - 1.75]) for (let i = 0; i < 4; i++) { K.box(u - 1.05, u + 1.05, 0, .05, i ? fy[i - 1] + 1.97 : 4.2, fy[i] - .14, p); K.box(u - .85, u + .85, 0, .16, fy[i] - .14, fy[i], t); for (const e of [-1, 1]) K.box(u + e * .85 - .2, u + e * .85 + .2, 0, .05, fy[i] - .14, fy[i] + 1.97, p); }
  for (const y of fy) { K.box(4, 6.2, 0, .85, y - .95, y + .15, p); K.box(3.95, 6.25, 0, .9, y + .15, y + .25, t); } K.box(0, L, 0, .15, 3.3, 4.05, hex(0x5a2c26), M.WOOD); bands(K, 0, L, [[4.05, 4.2, .12], [E - .3, E - .05, .35]], t); K.box(0, L, 0, .05, -1, .6, hex(0x6d6660), M.STONE);
  K.prism([[5.1, E], [8.9, E], [8.9, E + 1.1], ...arch(7, E + 1.1, 3.2, 0, 1.1, 12).slice(2), [5.1, E + 1.1]], [], -.6, .1, p); K.prism(arch(7, E + 1.1, 3.5, 0, 1.28, 12), [arch(7, E + 1.1, 3, .01, .95, 12)], -.65, .22, t);
  F(L, 0, L, -D); face(K, D, E, [], O); K.prism([[0, E], [D, E], [D / 2, 23.2]], [], -.3, 0, c); F(0, -D, 0, 0); face(K, D, E, [4, 8, 12].flatMap(u => fy.map(y => ({u, y, w: 1.1, h: 1.7}))), O); K.prism([[0, E], [D, E], [D / 2, 23.2]], [], -.3, 0, c); F(L, -D, 0, -D); face(K, L, E, [2.5, 7, 11.5].flatMap(u => [1.5, ...fy].map(y => ({u, y, w: 1.2, h: 1.8}))), O);
  F(0, 0, L, 0); for (const d of [.6, -D - .5]) slope(K, [[-.2, d, E - .05], [L, d, E - .05], [L, -D / 2, 23.3], [-.2, -D / 2, 23.3]], ti, M.TILE); K.box(10.5, 11.7, -7, -6, 22, 24.4, hex(0x8a5a48), M.BRICK);
}

export default [[JD, jirsik], [KL, jeweller], [ZL, yellow], [LR, pinkBays], [LL, salmon]];
