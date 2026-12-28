// Masné krámy, Krajinská 13: nízké boční lodě, vyvýšená střední loď a štít do Krajinské; u běží po průčelí od jihu k severu
import {Kit, M, hex, mix, arch, rect, face, slope, site} from '../kit.js';

const S = {A: [-36.4, 128.4], u: [.155, .988], box: [0, 12.25, -41, 0], at: [0, 6, 12], solid: []};
// tahy písmen pro nápis, v jednotkovém poli
const E = [[0, 0, 0, 1], [0, 1, .9, 1], [0, .5, .7, .5], [0, 0, .9, 0]], A = [[0, 0, .5, 1], [.5, 1, 1, 0], [.22, .38, .78, .38]], acc = [.45, 1.14, .8, 1.34];
const G = {M: [[0, 0, 0, 1], [0, 1, .5, .4], [.5, .4, 1, 1], [1, 1, 1, 0]], A, Á: [...A, acc], S: [[1, .85, .75, 1], [.75, 1, .2, 1], [.2, 1, 0, .75], [0, .75, 1, .28], [1, .28, .8, 0], [.8, 0, .15, 0], [.15, 0, 0, .15]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], É: [...E, acc], K: [[0, 0, 0, 1], [0, .4, .95, 1], [.3, .6, 1, 0]], R: [[0, 0, 0, 1], [0, 1, .8, 1], [.8, 1, 1, .78], [1, .78, .8, .52], [.8, .52, 0, .5], [.4, .5, 1, 0]], Y: [[0, 1, .5, .5], [1, 1, .5, .5], [.5, .5, .5, 0]]};
function line(K, a, b, e, d0, d1, c, k = 0) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * e, (b[0] - a[0]) / l * e]; K.prism([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], [], d0, d1, c, k); }
function word(K, m, h, s, str, d, c) { const w = s * .42, p = s * .6; let x = m - ((str.length - 1) * p + w) / 2; for (const ch of str) { (G[ch] ?? []).forEach(([a, b, e, f], i) => line(K, [x + a * w, h + b * s], [x + e * w, h + f * s], s * (i ? .055 : .085), d, d + .04 + i * .002, c)); x += p; } }

function build(K, z) {
  const F = site(K, S, z), L = 12.25, D = 40.9, a = 3.23, b = 9.08, m = (a + b) / 2;
  const c = hex(0xd3c28a), t = hex(0xd6c999), t2 = mix(c, [0, 0, 0], .16), red = hex(0x7d3b2c), rf = hex(0x55413a), ir = hex(0x222120), wd = hex(0x3a281d), st = hex(0x6e6456), wh = hex(0xbdb9a8), O = {c, k: 0, rev: t};
  F(0, 0, L, 0);
  // čela bočních lodí s okny, římsou a nízkou atikou
  for (const [u0, u1, w] of [[0, a, 1.76], [b, L, 10.55]]) {
    F(u0, 0, u1, 0); face(K, u1 - u0, 4.5, [{u: w - u0, y: .85, w: .94, h: 1.42, t: 5, m: 2}], O); F(0, 0, L, 0); const s = u0 ? 1 : -1, out = u0 ? u1 : u0, x = [Math.min(u0, u1), Math.max(u0, u1)];
    K.box(x[0], x[1], -.6, -.33, -1.5, 4.5, c); K.box(w - .56, w + .56, 0, .09, .72, .85, t);
    for (const u of [x[0] + .08, x[1] - .72]) K.box(u, u + .64, 0, .05, -1, 3.72, c);
    K.box(x[0] + .72, x[1] - .72, 0, .04, 2.95, 3.06, t); K.box(x[0] + .9, x[1] - .9, 0, .03, 3.16, 3.66, t);
    const e = (p, q) => u0 ? [x[0], x[1] + p] : [x[0] - p, x[1]];
    for (const [h0, h1, p, col] of [[3.72, 3.86, .1, t], [4.05, 4.2, .15, t], [4.2, 4.36, .34, t], [4.36, 4.44, .46, red]]) K.box(...e(p), -.7, p, h0, h1, col, col === red ? M.TILE : 0);
    K.box(x[0], x[1], -.55, -.02, 4.44, 5.25, c); K.box(...e(.1), -.65, .1, 5.25, 5.36, red, M.TILE); K.box(out + s * .42, out + s * .44, -.5, .1, 4.44, 4.45, red);
    // vývěsní skříňky a lampy
    const v = u0 ? 9.72 : 2.95; K.box(v - .27, v + .27, 0, .08, 1.18, 1.74, ir, M.WOOD); K.box(v - .19, v + .19, .08, .09, 1.26, 1.66, wh);
    const l = u0 ? L - .42 : .48; K.lathe(l, .16, 2.85, [[0, 0], [.1, 0], [.1, .34], [0, .34]], 8, ir, M.SHEET);
  }
  // střední pole: vchod se dvěma polokruhovými světlíky a tři vysoká okna
  F(a, 0, b, 0); { const o = m - a, fan = [-.9, .9].map(e => ({u: o + e, y: 2.58, w: 1.36, h: .7, r: .68, t: 5, m: 1})), top = [{u: o - 1.19, y: 5.2, w: .6, h: 2.08, t: 5, m: 1}, {u: o, y: 5.2, w: 1.16, h: 2.7, r: .58, t: 5, m: 2}, {u: o + 1.19, y: 5.2, w: .6, h: 2.08, t: 5, m: 1}], door = [-.9, .9].map(e => ({u: o + e, y: 0, w: 1.45, h: 2.4, t: 3, m: 1}));
    face(K, b - a, 9, [...door, ...fan, ...top], O);
    for (const q of fan) { for (let i = 1; i < 8; i++) { const g = i / 8 * Math.PI; line(K, [q.u + Math.cos(g) * .14, q.y + Math.sin(g) * .14], [q.u + Math.cos(g) * .6, q.y + Math.sin(g) * .6], .022, -.21, -.18, wh); } K.prism(arch(q.u, q.y, 1.54, 0, .77, 12), [arch(q.u, q.y + .01, 1.36, 0, .67, 12)], 0, .06, ir); }
    for (let i = 1; i < 6; i++) { const g = i / 6 * Math.PI; line(K, [o, 7.32], [o + Math.cos(g) * .55, 7.32 + Math.sin(g) * .55], .018, -.21, -.18, ir); }
    for (const h of [5.9, 6.6, 7.3]) K.box(o - .58, o + .58, -.21, -.19, h, h + .04, ir);
    for (const q of top) if (!q.r) for (const h of [5.9, 6.6]) K.box(q.u - .3, q.u + .3, -.21, -.19, h, h + .04, ir);
    for (const q of door) { for (const e of [-1, 1]) { const u = q.u + e * .36; K.box(u - .35, u + .35, -.21, -.16, 0, 2.38, wd, M.WOOD); for (const [h0, h1] of [[.2, .95], [1.1, 1.5], [1.65, 2.2]]) K.box(u - .23, u + .23, -.16, -.13, h0, h1, mix(wd, [0, 0, 0], .2), M.WOOD); } K.box(q.u + .12, q.u + .5, -.13, -.12, 1.05, 1.55, q.u < o ? hex(0x8e2a24) : wh); }
    // kamenné ostění, konzoly a římsa nad vchodem
    for (const u of [o - 1.78, o, o + 1.78]) K.box(u - .13, u + .13, 0, .1, -1, 2.4, st, M.STONE); K.box(o - 1.91, o + 1.91, 0, .12, 2.4, 2.56, st, M.STONE);
    for (const u of [o - 1.76, o, o + 1.76]) { K.box(u - .11, u + .11, 0, .08, 2.6, 3.75, t); K.box(u - .13, u + .13, 0, .18, 3.45, 3.75, t); }
    K.box(o - 2.05, o + 2.05, 0, .26, 3.75, 3.92, t); K.box(o - 2.1, o + 2.1, 0, .32, 3.92, 3.99, red, M.TILE);
    word(K, o, 4.27, .52, 'MASNÉ KRÁMY', .02, ir);
    K.prism([[o - .2, 7.98], [o + .2, 7.98], [o + .38, 8.75], [o - .38, 8.75]], [], 0, .07, t); }
  F(0, 0, L, 0); K.box(a + .01, b - .01, -.6, -.33, 4, 9.2, c);
  // bosované pilíře, lampy a popelníky
  for (const u of [a, b - 1]) { for (let h = 0; h < 8.7; h += .48) K.box(u, u + 1, -.02, .11, h, Math.min(8.75, h + .44), c); K.box(u + .02, u + .98, 0, .07, -1.5, 8.75, t2); }
  for (const u of [3.73, 8.6]) { K.lathe(u, .26, 4.36, [[0, 0], [.13, 0], [.13, .48], [0, .48]], 10, ir, M.SHEET); K.lathe(u, .3, 0, [[0, 0], [.14, 0], [.14, .82], [0, .82]], 8, ir, M.SHEET); }
  // cedulky a vývěsní štít Budvaru
  K.box(9.3, 9.56, .11, .12, 2.25, 2.72, red); K.box(11.3, 11.95, .05, .07, 2.48, 2.8, red);
  K.box(L - .16, L - .12, 0, 1, 3.95, 3.99, ir, M.SHEET); K.box(L - .16, L - .12, 0, .06, 3.3, 3.99, ir, M.SHEET); F(L - .1, .5, L - .1, 0); for (const [r, d, col] of [[.36, .03, wh], [.31, .045, hex(0x9c1f22)]]) K.prism(Array.from({length: 16}, (_, i) => [.0 + Math.cos(i / 8 * Math.PI) * r * 1.1, 3.5 + Math.sin(i / 8 * Math.PI) * r]), [], -d, d, col, 0, null, true);
  // štít: římsa, trojúhelník a tašky na šikmých římsách
  F(0, 0, L, 0); K.box(a - .14, b + .14, -.68, .18, 8.75, 8.95, t); K.box(a - .34, b + .34, -.75, .34, 9.12, 9.34, t); K.box(a - .2, b + .2, -.7, .24, 8.95, 9.12, t);
  { const x0 = a - .34, x1 = b + .34; K.prism([[x0 + .25, 9.34], [x1 - .25, 9.34], [m, 10.8]], [], -.55, .0, c, 0, null, true);
    for (const [p, q] of [[[x0, 9.34], [m, 10.84]], [[m, 10.84], [x1, 9.34]]]) { K.prism([p, q, [q[0], q[1] + .2], [p[0], p[1] + .2]], [], -.7, .28, t, 0, null, true); K.prism([[p[0], p[1] + .2], [q[0], q[1] + .2], [q[0], q[1] + .29], [p[0], p[1] + .29]], [], -.76, .34, red, M.TILE, null, true); }
    K.prism([[x0 + .6, 9.5], [x1 - .6, 9.5], [m, 10.55]], [[[x0 + .95, 9.6], [m, 10.43], [x1 - .95, 9.6]]], 0, .06, t); }
  // vrátka do dvorku vlevo
  { K.box(-1.35, 0, -.42, -.1, -1.5, 2.55, c); for (let u = -1.33; u < -.15; u += .28) K.box(u, u + .16, -.42, -.1, 2.55, 2.72, c); K.prism(arch(-.68, -.2, 1.16, 1.9, .42, 8), [], -.1, -.05, wd, M.WOOD); }

  // boční stěny s hlubokými výklenky, nad nimi pultové střechy
  for (const north of [1, 0]) {
    const l = north ? F(L, -.6, L, -D) : F(0, -D, 0, -.6), n = 12, q = Array.from({length: n}, (_, i) => (i + .5) * (l - 2) / n + 1);
    K.prism([[0, -1.5], [l, -1.5], [l, 3.45], [0, 3.45]], q.map(u => rect(u, .95, .72, 1.5)), -.3, 0, c, 0, t);
    q.forEach((u, i) => { K.box(u - .38, u + .38, -.32, -.26, .92, 2.48, t2); if (i % 3 != 1) K.glass(u, 1.35, .5, .9, -.24, 5, i / n, 1); K.box(u - .4, u + .4, -.2, .04, .88, .96, t); });
    K.box(0, l, 0, .05, -1.5, .35, mix(c, [0, 0, 0], .22)); K.box(0, l, -.05, .26, 3.34, 3.46, red, M.SHEET);
    for (const u of north ? [.35, l - 9] : [9, l - .35]) K.box(u - .06, u + .06, .06, .18, 0, 3.34, red, M.SHEET);
  }
  // vyvýšená střední loď s řadou obloukových oken
  for (const north of [1, 0]) {
    const u = north ? b : a, l = north ? F(u, -.6, u, -D) : F(u, -D, u, -.6), n = 16, q = Array.from({length: n}, (_, i) => ({u: (i + .5) * l / n, y: 4.95, w: .66, h: .82, r: .33, t: 5, m: 1}));
    face(K, l, 6.2, q, {c, k: 0, rev: t, h0: 4.4, dp: -.24});
    for (const w of q) K.prism(arch(w.u, 5.44, .94, 0, .47, 8), [arch(w.u, 5.43, .72, .01, .36, 8)], 0, .06, t);
    K.box(0, l, -.05, .14, 5.98, 6.16, t); K.box(0, l, 0, .07, 4.68, 4.8, t);
  }
  F(0, 0, L, 0);
  for (const [e, w] of [[L + .25, b], [-.25, a]]) slope(K, [[e, -.6, 3.45], [e, -D + .45, 3.45], [w, -D + .45, 4.72], [w, -.6, 4.72]], rf, M.TILE);
  for (const e of [b + .28, a - .28]) slope(K, [[e, -.55, 6.14], [e, -D + .3, 6.14], [m, -D + .3, 9.32], [m, -.55, 9.32]], rf, M.TILE);
  K.box(m - .14, m + .14, -D + .3, -.55, 9.24, 9.4, red, M.TILE);
  // střešní okénka na severním svahu
  for (const d of [-7, -12.5]) slope(K, [[8.35, d, 7.21], [8.35, d - .7, 7.21], [7.75, d - .7, 7.86], [7.75, d, 7.86]], hex(0x6a7074), M.SHEET);
  // západní konec: cimbuří na bočních lodích a vlnitý štít střední lodi
  F(L, -D, 0, -D);
  { const n0 = L - b, n1 = L - a;
    K.prism([[0, -1.5], [n0, -1.5], [n0, 4.25], [0, 4.25]], [rect(2.3, 1.7, .8, .8)], -.3, 0, c, 0, t); K.glass(2.3, 1.68, .84, .84, -.2, 3, .3, 2);
    for (let i = 1; i < 4; i++) K.box(2.3 - .4 + i * .2 - .012, 2.3 - .4 + i * .2 + .012, -.1, -.07, 1.7, 2.5, ir);
    K.prism([[n0, -1.5], [n1, -1.5], [n1, 6.2], [n0, 6.2]], [], -.3, 0, c);
    K.prism([[n1, -1.5], [L, -1.5], [L, 4.25], [n1, 4.25]], [], -.3, 0, c);
    for (const [p, q] of [[0, n0], [n1, L]]) { const w = (q - p) / 5; K.box(p, q, -.45, -.3, 3.6, 4.25, c); for (const i of [0, 2, 4]) { const u = p + i * w; K.box(u, u + w, -.45, 0, 4.25, 5, c); K.box(u - .03, u + w + .03, -.48, .04, 5, 5.12, red, M.TILE); K.box(u + w / 2 - .035, u + w / 2 + .035, 0, .01, 4.45, 4.85, ir); K.ball(u + w / 2, 0, 4.45, .09, ir, 0, 1, 6); } for (const i of [1, 3]) K.box(p + i * w, p + (i + 1) * w, -.45, .02, 4.25, 4.32, red, M.TILE); }
    const g = (n0 + n1) / 2, half = [[3.12, 6.2], [3.12, 7], [2.5, 7.1], [2.25, 7.9], [1.55, 8.25], [1.4, 9.05], [.85, 9.2], [.7, 9.75], [.35, 10.05], [0, 10.15]];
    K.prism([...half.map(([u, h]) => [g + u, h]), ...half.slice(0, -1).reverse().map(([u, h]) => [g - u, h])], [], -.45, .03, c, 0, null, true);
    for (const e of [-1, 1]) for (const [u, h] of [[2.75, 7.05], [1.65, 8.2], [.85, 9.17]]) K.box(g + e * u - .36, g + e * u + .36, -.5, .1, h, h + .11, red, M.TILE);
    K.box(0, L, 0, .04, -1.5, .35, mix(c, [0, 0, 0], .22));
    // znak a nápis
    K.prism([[1.02, 3.9], [2.1, 3.9], [2.08, 3.35], [1.56, 2.78], [1.04, 3.35]], [], 0, .05, ir);
    for (const e of [-1, 1]) line(K, [1.56 - e * .36, 3.75], [1.56 + e * .22, 3.1], .04, .05, .07 + e * .004, c);
    word(K, 1.57, 2.34, .28, 'MASNÉ', .01, ir); word(K, 1.57, 1.92, .28, 'KRÁMY', .01, ir);
    K.box(.75, 1.75, 0, .04, .2, 1.45, t); K.box(1.95, 3, 0, .04, .2, .72, t); }
}

export default [[S, build]];
