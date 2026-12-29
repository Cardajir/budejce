// Neplachova ulice u Pražského sídliště: dva okrové cihlové domy s valbou; průčelí na západ, u běží od severu k jihu
import {M, hex, rect, face, site, hip} from '../kit.js';

const PIPE = hex(0x5e4438), WHITE = hex(0xc9c7c0), DARK = hex(0x34373a), VENT = hex(0xbdb7ab), CHIM = hex(0xa89a8a);
// barevný pás kolem okna v líci omítky a plechový parapet
const ring = (K, q, c, f = .2) => { K.prism(rect(q.u, q.y - f, q.w + f * 2, q.h + f * 2), [rect(q.u, q.y, q.w, q.h)], 0, .025, c); K.box(q.u - q.w / 2 - .05, q.u + q.w / 2 + .05, 0, .09, q.y - .06, q.y, WHITE, M.SHEET); };
const W = q => q.map(a => ({t: 0, ...a}));   // bílé plastové rámy
const pipe = (K, u, H) => K.box(u - .06, u + .06, .03, .15, .2, H, PIPE, M.SHEET, false);
// střecha s přesahem o, podhledem a žlabem, komíny [u, d]
function roof(K, F, L, D, H, top, c, chim, o = .55) {
  F(0, 0, L, 0); hip(K, [-o, L + o, -D - o, o], H, top, c, M.TILE); K.box(-o + .04, L + o - .04, -D - o + .04, o - .04, H - .16, H, WHITE);
  for (const [a, b, l] of [[[-o, o], [L + o, o], L], [[L + o, -D - o], [-o, -D - o], L], [[L + o, o], [L + o, -D - o], D], [[-o, -D - o], [-o, o], D]]) { F(...a, ...b); K.box(0, l + o * 2, 0, .13, H - .1, H + .03, WHITE, M.SHEET); }
  F(0, 0, L, 0); for (const [u, d] of chim) { K.box(u - .32, u + .32, d - .5, d + .5, top - 2, top + .75, CHIM); K.box(u - .4, u + .4, d - .58, d + .58, top + .75, top + .87, DARK); }
}

// severní dům: čtyři vchody po 16 m, tři podlaží, okna na podestách schodiště o půl patra výš
const NA = {A: [-443.2, 1283.9], u: [-.04212, -.99911], box: [28, 36, -9, -1], at: [6, 32, 58], solid: []};
function north(K, z) {
  const F = site(K, NA, z), L = 64.16, D = 9.75, H = 10.3, S = L / 4, w = hex(0xab8668), r = hex(0x8c6451), pl = hex(0x74503f), O = {c: w, k: 0, rev: r}, base = l => K.box(0, l, 0, .05, -1.5, .75, pl);
  F(0, 0, L, 0);
  { const big = [], small = [], stair = [], doors = [], cel = []; for (let i = 0; i < 4; i++) { const m = (i + .5) * S; doors.push({u: m, y: .1, w: 1.25, h: 2.25, t: 2, m: 1}); for (const y of [3.7, 6.6]) stair.push({u: m, y, w: 1.1, h: 1.25}); for (const e of [-1, 1]) { cel.push({u: m + e * 6.2, y: .22, w: .8, h: .4, t: 3, m: 1}); for (const y of [2.3, 5.2, 8.1]) { big.push({u: m + e * 6.2, y, w: 1.25, h: 1.3}); for (const o of [2.4, 3.7]) small.push({u: m + e * o, y: y + .65, w: .55, h: .65, m: 1}); } } }
    const all = [...big, ...small, ...stair]; face(K, L, H, W([...all, ...doors, ...cel]), O); for (const q of all) ring(K, q, r, q.w < 1 ? .14 : .2);
    let a = 0; for (const q of doors) { K.box(a, q.u - .8, 0, .05, -1.5, .75, pl); a = q.u + .8; K.box(q.u - .95, q.u + .95, 0, .9, -.6, .1, hex(0x8f8d88), M.STONE);
      // stříška nad vchodem
      const h = 2.62, t = 3.5, b = 1.45, e = 1.25, c = DARK, P = (x, d, y) => K.w(q.u + x, d, y), n = (x, d) => { const l = Math.hypot(x, d, 1); return K.n(x / l, d / l, 1 / l); }; K.quad(P(-b, e, h), P(b, e, h), P(.5, .05, t), P(-.5, .05, t), n(0, .74), c, M.SHEET); K.tri(P(b, e, h), P(b, 0, h), P(.5, .05, t), n(.93, 0), c, M.SHEET); K.tri(P(-b, e, h), P(-b, 0, h), P(-.5, .05, t), n(-.93, 0), c, M.SHEET); K.box(q.u - b, q.u + b, 0, e, h - .12, h, PIPE); for (const s of [-1, 1]) K.box(q.u + s * 1.2 - .05, q.u + s * 1.2 + .05, 0, 1.05, h - .24, h - .12, PIPE); }
    K.box(a, L, 0, .05, -1.5, .75, pl);
    for (let i = 1; i < 4; i++) { pipe(K, i * S, H); for (const e of [-1, 1]) for (const y of [1.55, 4.1, 5.35, 7.1]) K.box(i * S + e * .45 - .11, i * S + e * .45 + .11, 0, .04, y, y + .22, VENT, 0, false); } for (const u of [.25, L - .25]) pipe(K, u, H); }
  F(L, -D, 0, -D); { const q = []; for (let i = 0; i < 4; i++) for (const o of [2.3, 5.9, 10.1, 13.7]) for (const y of [2.3, 5.2, 8.1]) q.push({u: i * S + o, y, w: o == 2.3 || o == 13.7 ? 1.25 : 1.75, h: 1.3}); face(K, L, H, W(q), O); for (const a of q) ring(K, a, r); base(L); for (let i = 1; i < 4; i++) pipe(K, i * S, H); }
  for (const s of [0, 1]) { s ? F(L, 0, L, -D) : F(0, -D, 0, 0); face(K, D, H, [], O); base(D); }
  roof(K, F, L, D, H, 13.25, hex(0x7a4438), [5.3, 14.3, 20.5, 30.3, 36.3, 45.7, 52.3, 58.2].map(u => [u, -3.2]));
}

// jižní dům: tři vchody po 20 m, vysoký sokl a dvě řady oken
const SA = {A: [-451.8, 1192.8], u: [-.02964, -.99956], box: [2, 58, -9, -1], at: [5, 30, 55], solid: []};
function south(K, z) {
  const F = site(K, SA, z), L = 60.73, D = 9.6, H = 8.95, S = L / 3, w = hex(0xb29068), r = hex(0x87594a), pl = hex(0x754f42), O = {c: w, k: 0, rev: r};
  F(0, 0, L, 0);
  { const q = [], doors = [], cel = []; for (let i = 0; i < 3; i++) { const m = (i + .5) * S; doors.push({u: m, y: .75, w: 1.2, h: 2.2, t: 2, m: 1}); q.push({u: m, y: 4.9, w: 1, h: 1.7}); for (const e of [-1, 1]) for (const o of [2.7, 5.4, 8.1]) { cel.push({u: m + e * o, y: .4, w: .85, h: .6, t: 3, m: 1}); for (const y of [2.95, 6.1]) q.push({u: m + e * o, y, w: 1.25, h: 1.75}); } }
    face(K, L, H, W([...q, ...doors, ...cel]), O); for (const a of q) ring(K, a, r);
    let a = 0; for (const d of doors) { K.box(a, d.u - .8, 0, .04, 1, 1.5, pl); K.box(a, d.u - .8, 0, .04, -1.5, .4, pl); a = d.u + .8;
      // zápraží se schody a dřevěnou stříškou
      K.box(d.u - 1.1, d.u + 1.1, 0, .85, -.6, .75, pl); for (let i = 0; i < 3; i++) K.box(d.u - .8, d.u + .8, 0.85, 1.07 + i * .22, -.6, .57 - i * .19, hex(0x8f8d88), M.STONE); K.box(d.u - 1.35, d.u + 1.35, 0, 1.05, 3.25, 3.4, PIPE, M.WOOD); for (const e of [-1, 1]) { K.box(d.u + e * 1.02 - .06, d.u + e * 1.02 + .06, .71, .83, .75, 3.25, PIPE, M.WOOD); for (const h of [1.2, 1.65]) K.box(d.u + e * 1.02 - .03, d.u + e * 1.02 + .03, .04, .72, h, h + .06, PIPE, M.WOOD); } }
    { let x = 0; for (const c of [...cel, ...doors.map(d => ({u: d.u, w: 1.6})), {u: L, w: 0}].sort((a, b) => a.u - b.u)) { K.box(x, c.u - c.w / 2, 0, .04, .4, 1, pl); x = c.u + c.w / 2; } } K.box(a, L, 0, .04, 1, 1.5, pl); K.box(a, L, 0, .04, -1.5, .4, pl); for (const i of [1, 2]) pipe(K, i * S, H); for (const u of [.25, L - .25]) pipe(K, u, H); }
  F(L, -D, 0, -D); { const q = []; for (let i = 0; i < 3; i++) for (const o of [2.6, 6.4, 10.12, 13.8, 17.6]) for (const y of [2.95, 6.1]) q.push({u: i * S + o, y, w: 1.5, h: 1.6}); face(K, L, H, W(q), O); for (const a of q) ring(K, a, r); K.box(0, L, 0, .04, -1.5, 1.5, pl); for (const i of [1, 2]) pipe(K, i * S, H); }
  for (const s of [0, 1]) { s ? F(L, 0, L, -D) : F(0, -D, 0, 0); face(K, D, H, [], O); K.box(0, D, 0, .04, -1.5, 1.5, pl); }
  roof(K, F, L, D, H, 11.35, hex(0x4c4b4c), [5.3, 17, 25.3, 37, 45.6, 55.4].map(u => [u, -5.6]));
}
export default [[NA, north], [SA, south]];
