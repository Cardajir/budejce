// Zdravotně sociální fakulta (J. Boreckého) s přístřeškem na kola a náměstí sídliště Vltava: dům s poštou, obchodní dům s ochozem, kašna a plachta
import {M, hex, mix, face, slope, site, along} from '../kit.js';

const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };   // stálá náhoda podle čísla okna
const flat = (K, u0, u1, d0, d1, h, c, k = M.SHEET) => K.quad(K.w(u0, d0, h), K.w(u1, d0, h), K.w(u1, d1, h), K.w(u0, d1, h), K.n(0, 0, 1), c, k);
const row = (a, b, s, w) => { const n = Math.max(1, Math.round((b - a) / s)), t = (b - a) / n; return Array.from({length: n}, (_, i) => [a + (i + .5) * t, w]); };
// zábradlí ze dvou trubek a sloupků podél lomené čáry [u, d, h]
const rail = (K, p, c, H = .95, r = .025) => { for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6)); for (const e of [H * .5, H]) K.limb([a[0], a[1], a[2] + e], [b[0], b[1], b[2] + e], r, r, c, 8, 5); for (let j = 0; j <= n; j++) { const q = a.map((v, k) => v + (b[k] - v) * j / n); K.box(q[0] - r, q[0] + r, q[1] - r, q[1] + r, q[2], q[2] + H, c, 8, false); } } };

// ---------- fakulta: A je kout u jižního křídla, u běží na východ, d na jih
const ZS = {A: [-1236, 1407.8], u: [1, 0], box: [15, 40, -30, -5], at: [2, 20, 32, 45, 52], solid: [[41.3, 41.9, 5.5, 6.1], [48.2, 48.8, 5.5, 6.1]], flat: [[-1192, 1475, 33.2]]};
function zsf(K, z) {
  const F = site(K, ZS, z), wh = hex(0xbabab4), be = hex(0xa89d86), bl = hex(0x356f99), nv = hex(0x2c3a50), bd = hex(0x9fa2a4), bg = hex(0x6d7276), cp = hex(0x3a3d42), pl = hex(0x8c8878), gr = hex(0x55585b), st = hex(0x8f8d86), al = hex(0x9da1a3), pv = hex(0x1b2230);
  // okno: modrý kryt žaluzie nahoře a různě stažená žaluzie
  const win = (q, s, dd = 0) => { const a = q.w / 2, t = q.y + q.h, f = [.98, .55, .2, .72, .98, 0, .4][Math.floor(rnd(s) * 7)]; K.box(q.u - a, q.u + a, dd - .22, dd - .06, t - .24, t, bl, 8); K.box(q.u - a - .03, q.u + a + .03, dd - .1, dd + .04, q.y - .05, q.y, nv, 8, false); if (f) K.box(q.u - a + .05, q.u + a - .05, dd - .2, dd - .14, t - .24 - (q.h - .26) * f, t - .24, f > .9 ? bd : bg, 8, false); };
  // zeď se dvěma řadami oken [střed, šířka]; o = sokl, H = výška
  const wall = (l, H, us, c, s, {lo = us, base = [], ys = [2.65, 6.55], hs = [2.5, 2.75]} = {}) => { const q = [...lo.map(([u, w]) => ({u, y: ys[0], w, h: hs[0], t: 5, m: 1})), ...us.map(([u, w]) => ({u, y: ys[1], w, h: hs[1], t: 5, m: 1})), ...base.map(u => ({u, y: .2, w: 1.1, h: .6, t: 3, m: 0}))]; face(K, l, H, q, {c, k: 0, dp: -.3}); q.forEach((a, i) => { if (a.y > 1) win(a, s + i); }); };
  // ustoupený modrý pás oken nejvyššího podlaží a bílá atika nad ním
  const top = (l, us, s, e0 = 0, e1 = 0) => { K.box(-e0, l + e1, -.5, .06, 11.12, 11.22, nv, 8); K.quad(K.w(0, -.24, 11.2), K.w(l, -.24, 11.2), K.w(l, -.24, 13.75), K.w(0, -.24, 13.75), K.n(0, 1, 0), nv, 8); us.forEach(([u, w], i) => { K.glass(u, 11.26, w, 2.4, -.21, 5, rnd(s + i), 1); for (const x of [-1, 1]) K.box(u + x * w / 2 - .04, u + x * w / 2 + .04, -.24, -.12, 11.2, 13.7, bl, 8, false); const f = [.99, .7, .45, .99, .75][Math.floor(rnd(s + i + .5) * 5)]; K.box(u - w / 2 + .05, u + w / 2 - .05, -.2, -.14, 13.68 - 2.4 * f, 13.68, bd, 8, false); }); K.box(-e0, l + e1, -.5, .1, 13.7, 15.3, wh); K.box(-e0 - .04, l + e1 + .04, -.55, .15, 15.3, 15.38, cp, 8); };
  const cope = (l, h) => K.box(-.05, l + .05, -.35, .06, h, h + .08, cp, 8);

  // jižní křídlo: okna podle fotografie po dvojicích a pěticích
  { const P = [[0, 0], [0, 12.9], [18.4, 12.9], [18.4, 0]], up = [1.35, 2.7, 6.2, 7.65, 9.1, 10.5, 12.05].map(u => [u, .95]), lo = [.95, 2.3, 4.5, 5.85, 7.2, 8.65, 10.1, 11.65, 14.1, 15.8].map(u => [u, .95]);
    along(F, P, (l, i) => { wall(l, 11.2, i == 1 ? up : i ? [[3.6, .95], [5.6, .95], [7.6, .95], [9.6, .95]] : row(.6, l - .6, 1.75, .95), be, i * 31 + 3, i == 1 ? {lo, base: [2, 5, 8, 11, 14, 17]} : {}); cope(l, 11.2); }); F(0, 0, 18.4, 0); flat(K, .1, 18.3, 0, 12.8, 10.95, gr);
    for (let i = 0; i < 5; i++) for (const u of [8.5, 12.8]) K.box(u, u + 4, 1.6 + i * 2, 3.1 + i * 2, 11.05, 11.2, pv, 8, false); K.box(2, 5, 2, 4.5, 10.95, 12, al, 8); K.box(3, 4.6, 7, 9, 10.95, 12.1, al, 8); }

  // hlavní průčelí: levá bílá část, béžový rizalit se vchodem, pravá část se znakem
  F(18.4, 0, 40.8, 0); { const us = [[1.1, 1.3], ...[3.4, 6.65, 9.9, 13.15, 16.4, 19.3].map((u, i) => [u, i < 5 ? 2.55 : 2.35]), [21.45, 1.15]]; wall(22.4, 11.2, us, wh, 100); top(22.4, us, 140); }
  F(40.8, .35, 48.5, .35); { const L = 7.7, q = [2.45, 5.25].flatMap(u => [{u, y: 6.75, w: 2, h: 2.6, m: 1}, {u, y: 11.3, w: 2, h: 2.7, m: 1}]), dr = {u: 3.9, y: 1.2, w: 4.7, h: 3.55}; face(K, L, 16, [...q, {...dr, t: 3, m: 0}], {c: be, k: 0, dp: -.35}); q.forEach((a, i) => win(a, 200 + i * 3)); K.box(-.06, L + .06, -.5, .08, 16, 16.1, cp, 8); for (const e of [0, L]) K.box(e ? L - .3 : 0, e ? L : .3, -1.2, -.02, 11, 16, be);
    // prosklený vchod: modré rámy, dveře uprostřed
    for (const u of [1.6, 2.75, 3.9, 5.05, 6.2]) K.box(u - .05, u + .05, -.24, -.12, 1.2, 4.75, bl, 8, false); for (const y of [1.2, 3.55, 4.15, 4.68]) K.box(1.55, 6.25, -.24, -.13, y, y + .09, bl, 8); K.glass(3.33, 1.25, 1.05, 2.3, -.2, 3, .4, 0); for (const u of [2.75, 3.9]) K.box(u + .1, u + .16, -.12, -.06, 1.7, 2.9, al, 8); K.box(.45, 1.25, 0, .04, 2.6, 3.5, hex(0xb9bcbc)); }
  // přístřešek na dvou sloupech, podesta a schody
  F(40.8, 0, 48.5, 0); { K.box(.4, 8.1, .36, 6.2, 4.75, 5.85, wh); K.box(.34, 8.16, .3, 6.26, 5.85, 5.94, cp, 8); for (const u of [.8, 7.7]) K.box(u - .28, u + .28, 5.5, 6.06, -.8, 4.75, wh); K.box(.5, 7.9, .36, 3.2, -.8, 1.15, st, M.STONE); for (let i = 0; i < 6; i++) K.box(1.55, 6.35, 3.2, 3.2 + (6 - i) * .32, i * .19 - .35, i * .19 + .01, st, M.STONE); for (const u of [1.45, 6.45]) { K.limb([u, 3.1, 2.1], [u, 5.1, .95], .025, .025, al, 8, 5); for (const [d, h] of [[3.1, 1.1], [5.1, -.1]]) K.box(u - .025, u + .025, d - .025, d + .025, h, h + 1.03, al, 8, false); } rail(K, [[6.5, 3.05, 1.15], [7.85, 3.05, 1.15], [7.85, .5, 1.15]], al); }
  // rampa podél průčelí
  F(18.4, 0, 40.8, 0); { const a = 8, b = 22.9, d0 = 1.1, d1 = 2.6; K.quad(K.w(a, d0, 0), K.w(b, d0, 1.12), K.w(b, d1, 1.12), K.w(a, d1, 0), K.n(-.07, 0, 1), st, M.STONE); for (const [d, s] of [[d1, 1], [d0, -1]]) K.quad(K.w(a, d, -.8), K.w(b, d, -.8), K.w(b, d, 1.12), K.w(a, d, 0), K.n(0, s, 0), st, M.STONE); rail(K, [[a, d1 - .05, 0], [b, d1 - .05, 1.12]], al); rail(K, [[a, d0 + .05, 0], [b, d0 + .05, 1.12]], al); }
  F(48.5, 0, 54.5, 0); { const us = [[1.95, 2.4], [4.5, 1.15]]; face(K, 6, 11.2, [.95, 2.4, 4.1].map(u => ({u, y: .1, w: 1, h: .5, t: 3, m: 0})), {c: wh, k: 0}); K.box(0, 6.02, 0, .02, -.8, .02, pl); top(6, us, 160, 0, .1);
    // znak: pět srdčitých lístků
    const c = hex(0x5b8fae), C = [2.95, 8.3]; for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * Math.PI * .4, x = Math.cos(a), y = Math.sin(a), p = [[.1, 0], [.36, .2], [.58, .3], [.76, .25], [.82, .1], [.75, 0], [.82, -.1], [.76, -.25], [.58, -.3], [.36, -.2]]; K.prism(p.map(([r, t]) => [C[0] + (x * r - y * t) * .93, C[1] + (y * r + x * t) * .93]), [], .03, .1, c, 8); } }

  // ostatní strany: podle půdorysu a výšek, okna jsou odhad
  along(F, [[54.5, 0], [54.5, -32], [19.4, -32.4]], (l, i) => { const us = i ? row(18.5, l - .4, 3.3, 2.4) : row(.4, l - .4, 3.3, 2.4); wall(l, 11.2, us, wh, 220 + i * 60); top(l, us, 260 + i * 60, .1, .1); });
  F(16, -32.4, 0, -32.4); face(K, 16, 15.3, [], {c: wh, k: 0, h0: 13}); F(19.4, -32.2, 15.6, -32.2); face(K, 3.8, 15.3, [], {c: wh, k: 0, h0: 5}); cope(3.8, 15.3);
  along(F, [[19.4, -32.4], [19.4, -42.1], [15.7, -42.1]], l => { face(K, l, 7.6, [], {c: be, k: 0}); cope(l, 7.6); }); F(0, 0, 1, 0); flat(K, 15.7, 19.3, -42, -32.4, 7.5, gr);
  along(F, [[15.7, -32.4], [15.7, -60.3], [.4, -60.3], [.4, -31.5]], (l, i) => { wall(l, 13.7, row(i ? .5 : 10.5, l - .5, 3.2, 2.1), be, 340 + i * 40); const q = row(i ? .5 : 10.5, l - .5, 3.2, 2.1); q.forEach(([u, w], j) => K.glass(u, 10.2, w, 2.2, .02, 5, rnd(j + 7), 1)); cope(l, 13.7); });
  F(0, 0, 1, 0); flat(K, .5, 15.6, -60.2, -32.4, 13.45, gr);
  along(F, [[0, -31.6], [-1.2, -31.6], [-1.2, -13.2], [0, -13.2], [0, -7.6], [-1.4, -7.6], [-1.4, 0], [0, 0]], (l, i) => { if (l > 5) { const us = row(.3, l - .3, 3.1, 2.3); wall(l, 11.2, us, wh, 420 + i * 30); top(l, us, 460 + i * 30, .06, .06); } else { face(K, l, 15.3, [], {c: wh, k: 0}); cope(l, 15.3); } });
  // jižní stěna hlavní budovy nad nižším křídlem
  F(-1.4, 0, 6, 0); face(K, 7.4, 15.3, [], {c: wh, k: 0, h0: 10.8}); cope(7.4, 15.3); F(6, 0, 18.4, 0); face(K, 12.4, 11.2, [], {c: wh, k: 0, h0: 10.8}); top(12.4, row(.2, 12.3, 3.1, 2.4), 180);
  F(0, 0, 1, 0); flat(K, -1.3, 54.4, -32.3, -.2, 14.95, gr);
  // střecha: světlík, zvýšené části, panely, vzduchotechnika
  { const sk = hex(0xb4b9b6); for (const e of [0, 1]) { slope(K, [[e ? 39.3 : 26.5, -32, 15.3], [e ? 39.3 : 26.5, -7, 15.3], [32.9, -7, 16.6], [32.9, -32, 16.6]], gr, M.SEAM); slope(K, [[e ? 39.35 : 26.45, -22, 15.34], [e ? 39.35 : 26.45, -11, 15.34], [32.9, -11, 16.65], [32.9, -22, 16.65]], sk, M.SEAM); } K.prism([[26.5, 14.9], [39.3, 14.9], [39.3, 15.3], [32.9, 16.6], [26.5, 15.3]], [], -32, -7, al, 8, null, true);
    K.box(46.5, 54, -21.8, -10.6, 14.9, 16.4, al, 8); for (let i = 0; i < 14; i++) { if (i != 6) K.box(9, 24.8, -3.4 - i * 2.1, -1.9 - i * 2.1, 15.1, 15.28, pv, 8, false); if (i < 4 || i > 9) K.box(41, 52.5, -3.4 - i * 2.1, -1.9 - i * 2.1, 15.1, 15.28, pv, 8, false); } for (let i = 0; i < 9; i++) K.box(3.2, 5, -4 - i * 3.1, -2.6 - i * 3.1, 14.95, 15.75, al, 8, false); K.box(20, 22.5, -18.5, -16.9, 14.95, 16.3, al, 8); }

  // výšková budova za fakultou: obložené jižní čelo a nástavba, zbytek nechává původní dům
  F(35.25, -31.6, 52.05, -31.6); { const W = 16.8, wt = hex(0xb9b8b1), ln = hex(0x8f8f8b), q = [1.25, 4, 6.75].map(y => ({u: 8.85, y: 33 - y - 1.55, w: 1.15, h: 1.55, m: 0})); face(K, W, 33.4, q, {c: wt, k: 0, h0: 14.9, dp: -.25}); K.box(0, W, -.4, -.3, 14.9, 33.4, wt); K.box(-.06, W + .06, -.45, .06, 33.4, 33.5, cp, 8); for (let y = 15.6; y < 33.3; y += .63) { const x = q.some(a => y > a.y && y < a.y + a.h); for (const [a, b] of x ? [[0, 8.2], [9.5, W]] : [[0, W]]) K.box(a, b, 0, .012, y, y + .035, ln, 0, false); } for (let i = 1; i < 9; i++) if (i != 5) K.box(i * 1.84, i * 1.84 + .03, 0, .012, 15.4, 33.4, ln, 0, false);
    for (const a of q) for (const e of [-1, 1]) K.box(a.u + e * .575 - .05, a.u + e * .575 + .05, -.2, .05, a.y, a.y + a.h, nv, 8); K.box(2.3, 13.6, -14, -4, 33, 37, wt); K.box(2.2, 13.7, -14.1, -3.9, 37, 37.12, cp, 8); for (const u of [5.4, 6.7, 8.5]) K.box(u - .35, u + .35, -4, -3.97, 35.9, 36.4, nv, 8); }
}

// ---------- přístřešek na kola před fakultou: modré sloupky, nízká sedlová střecha z vlnitých desek
const KO = {A: [-1204.4, 1378.6], u: [1, 0], box: [2, 9, -9, -1], at: [1, 10], solid: [], gone: [[-1199, 1384]]};
function kola(K, z) {
  site(K, KO, z)(0, 0, 1, 0); const W = 11, D = -10.4, R = -5.2, bl = hex(0x5c7489), rf = hex(0xa9ada9), sh = hex(0x757a7c), n = hex(0x3f5268), co = hex(0x9a958a), bi = hex(0x23439a), s = hex(0x94989b), y0 = 2.45, y1 = 3.45;
  for (const u of [.6, 5.5, 10.4]) { for (const d of [-1.3, D + 1.3]) { K.box(u - .08, u + .08, d - .08, d + .08, -.6, 2.5, bl, 8, false); } K.box(u - .06, u + .06, D + 1.3, -1.3, 2.4, 2.52, bl, 8); K.box(u - .04, u + .04, R - .04, R + .04, 2.68, 3.38, bl, 8, false); for (const e of [-1, 1]) K.limb([u, R + e * 4.9, 2.38], [u, R, 3.3], .05, .05, bl, 8, 4); }
  for (const d of [-1.3, R, D + 1.3]) K.box(0, W, d - .05, d + .05, d == R ? 3.2 : 2.48, d == R ? 3.36 : 2.6, bl, 8);
  for (const e of [0, 1]) { const a = e ? D : 0; slope(K, [[-.15, a, y0], [W + .15, a, y0], [W + .15, R, y1], [-.15, R, y1]], rf, M.SEAM); const g = e ? -1 : 1; K.quad(K.w(-.15, a, y0 - .05), K.w(W + .15, a, y0 - .05), K.w(W + .15, R, y1 - .05), K.w(-.15, R, y1 - .05), K.n(0, -g * .18, -1), sh, 8); K.box(-.15, W + .15, a - .04, a + .04, y0 - .12, y0 + .02, n, 8); for (const u of [-.15, W + .15]) K.quad(K.w(u, a, y0 - .12), K.w(u, a, y0 + .02), K.w(u, R, y1 + .02), K.w(u, R, y1 - .12), K.n(u < 0 ? -1 : 1, 0, 0), n, 8); }
  for (const [u, d] of [[4.2, -.6], [10.8, -5.8]]) K.lathe(u, d, -.1, [[.27, 0], [.27, .85], [.2, .85], [.2, .6], [0, .6]], 12, co, M.STONE); for (const [u, d] of [[6.2, -1.4], [10.2, -8.6]]) K.box(u - .18, u + .18, d - .16, d + .16, .35, .95, bi, 8);
  // stojany na kola
  for (let i = 0; i < 9; i++) { const u = 1.2 + i * .5; for (const d of [-8.6, -7.9]) K.limb([u, d, -.1], [u, d, .55], .015, .015, s, 8, 4); K.limb([u, -8.6, .55], [u, -7.9, .55], .015, .015, s, 8, 4); }
}

// ---------- obchodní dům s ochozem na severní straně náměstí
const OD = {A: [-1434.5, 1779.4], u: [1, 0], box: [5, 40, -39, -.5], at: [2, 15, 30, 43], solid: []};
function ochoz(K, z) {
  const F = site(K, OD, z), L = 44.8, D = -40.8, H = 9.3, wh = hex(0xbcbab4), an = hex(0x3b3d42), dk = hex(0x1e2125), co = hex(0x8f8d88), be = hex(0xa8a398), gr = hex(0x4c4e4f), al = hex(0x8b8f92), rd = hex(0x7c3f3c), bl = hex(0x1687b5), n = 7, b = L / n, R = -5;
  F(0, 0, L, 0); K.box(-.1, L + .1, -.5, .9, 7.75, H, wh, M.STONE); K.box(-.15, L + .15, -.55, .95, H, H + .09, rd, 8); K.box(0, L, R, .7, 3.85, 4.6, wh, M.STONE); K.box(0, L, R, .3, 7.72, 7.8, co);
  // přízemí: tmavý obklad a výlohy
  { const q = [[2.1, 3.4], [8.2, 4.6], [14.4, 4.6], [20.8, 2.6], [39.6, 3.4], [43, 2.4]].map(([u, w], i) => ({u, y: i == 3 ? 0 : .55, w, h: i == 3 ? 2.9 : 2.5, t: 1, m: 1})); face(K, L, 3.86, q, {c: an, k: 0, rev: dk, dp: -.25}); for (const [u, w] of [[2.1, 3.4], [43, 2.4]]) K.box(u - w / 2, u + w / 2, 0, .1, 3.1, 3.7, bl); for (const a of q) K.box(a.u - a.w / 2, a.u + a.w / 2, -.13, -.06, a.y + a.h * .75, a.y + a.h * .75 + .07, dk, 8, false); }
  // ochoz: sloupy, zasklení vzadu, zábradlí
  for (let i = 0; i < n; i++) { const u = i * b, m = u + b / 2; K.box(u + .02, u + b - .02, R - .1, R, 4.6, 7.75, i == 5 || i == 6 ? be : dk); if (i < 5) for (const e of [-1, 0, 1]) K.glass(m + e * 1.95, 4.75, 1.85, 2.75, R + .04, 1, rnd(i * 3 + e), 1); if (i) K.box(u - .22, u + .22, -.45, .1, 4.6, 7.75, co, M.STONE); }
  for (const u of [.25, L - .25]) K.box(u - .25, u + .25, R, .1, 4.6, 7.75, co, M.STONE); for (const h of [5.05, 5.6]) K.box(0, L, .45, .5, h, h + .06, al, 8); for (let i = 0; i <= 28; i++) { const u = .1 + (L - .2) * i / 28; K.box(u - .025, u + .025, .45, .5, 4.6, 5.62, al, 8, false); }
  // černá tabule a světlý panel na atice, stožár
  K.box(17.6, 23.4, .7, .8, 4.3, 5.35, hex(0x17181a)); K.box(21, 23.5, .9, .95, 7.9, 9.15, hex(0xc9c9c6)); K.box(23.6, 25.9, .9, .95, 8.1, 9, hex(0x2a2a26)); K.limb([21.3, -2, H], [21.3, -2, H + 4], .04, .03, al, 8, 5); for (const h of [1.2, 2]) { K.lathe(21, -1.8, H + h, [[0, 0], [.35, .12], [.42, .25]], 10, hex(0xb8babb), 8); K.lathe(21, -1.8, H + h + .1, [[.42, .15], [0, 0]], 10, hex(0xb8babb), 8); }
  // ocelové schodiště na ochoz
  { const a = 24.6, c = 31, st = hex(0x33363b), d0 = .72, d1 = 1.9; for (const d of [d0, d1]) K.prism([[a, -.1], [a + .35, -.1], [c, 4.35], [c, 4.6], [c - .2, 4.6], [a, .15]], [], d - .04, d + .04, st, 8, null, true); for (let i = 0; i < 24; i++) { const t = (i + .5) / 24, u = a + .15 + (c - a - .3) * t; K.box(u - .14, u + .14, d0, d1, t * 4.5 - .03, t * 4.5 + .01, st, 8); } for (const h of [.55, 1]) K.limb([a, d1, .1 + h], [c, d1, 4.6 + h], .025, .025, st, 8, 5); for (let i = 0; i <= 6; i++) { const u = a + (c - a) * i / 6, y = .1 + 4.5 * i / 6; K.box(u - .02, u + .02, d1 - .02, d1 + .02, y, y + 1, st, 8, false); } K.box(c, c + 1.3, .7, 1.95, 4.42, 4.6, st, 8); for (const u of [c + 1.2]) K.box(u - .06, u + .06, 1.8, 1.92, -.5, 4.42, st, 8); }
  // boky a zadní stěna (odhad), střecha
  F(L, R, L, D); face(K, -D + R, H, [], {c: wh, k: 0}); K.box(0, -D + R, -.3, .08, 3.85, 4.4, co); K.box(-.05, -D + R + .1, -.5, .12, H, H + .09, rd, 8); F(0, D, 0, R); face(K, -D + R, H, [], {c: wh, k: 0}); K.box(0, -D + R, -.3, .08, 3.85, 4.4, co); K.box(-.1, -D + R, -.5, .12, H, H + .09, rd, 8);
  for (const u of [0, L]) { if (u) F(L, 0, L, R); else F(0, R, 0, 0); face(K, -R, 3.9, [], {c: an, k: 0}); K.box(0, -R, -.4, 0, 7.75, H, wh, M.STONE); K.box(0, -R, -.45, .1, H, H + .09, rd, 8); for (const h of [5.05, 5.6]) K.box(0, -R, -.1, -.05, h, h + .06, al, 8); }
  F(L, D, 0, D); face(K, L, H, [5, 16, 28, 39].map(u => ({u, y: 0, w: 2.8, h: 2.9, t: 3, m: 1})), {c: wh, k: 0}); K.box(-.1, L + .1, -.5, .12, H, H + .09, rd, 8);
  F(0, 0, L, 0); flat(K, .1, L - .1, D + .1, .5, H - .15, gr); K.box(11.5, 24.6, -36.5, -33, H - .2, H + 2.6, al, 8); for (const [u, d] of [[4.5, -26.5], [16, -26.5], [40, -19.8]]) K.box(u - .2, u + 3, d, d + 1.4, H - .2, H + .75, rd, 8);
  // zastřešený přechod k domu s poštou
  K.box(L + .05, L + 7.4, -5.6, -.1, 3.6, 4.5, wh, M.STONE);
}

// ---------- kašna s potůčkem uprostřed náměstí
const KS = {A: [-1419.4, 1730], u: [1, 0], box: [4, 18, -12, 2], at: [2, 10, 18], gone: [[-1408, 1734]], solid: [[14.6, 19.6, -11.8, 0]]};
function kasna(K, z) {
  site(K, KS, z)(0, 0, 1, 0); const co = hex(0xb9b7b0), wa = hex(0x57adbb), pv = hex(0x8d8175), al = hex(0x8f9497), sa = hex(0xcfcfcc), rk = hex(0x6d5a4c);
  K.box(-.05, 14.55, -12, 0, -.5, .06, pv, M.STONE); for (const [a, b, c, d] of [[14.5, 19.6, -12, -11.7], [14.5, 19.6, -.3, 0], [19.3, 19.6, -11.7, -.3], [14.5, 14.8, -11.7, -.3]]) K.box(a, b, c, d, -.5, .55, co, M.STONE); K.box(14.8, 19.3, -11.7, -.3, -.4, .42, wa, M.GOLD);
  // potůček mezi vlnitými zídkami
  const f = u => -5.6 + Math.sin(u * .62) * .9; for (let i = 0; i < 24; i++) { const a = .4 + i * 14.1 / 24, b = a + 14.1 / 24, p = f(a), q = f(b), h = .3 + .25 * Math.sin(i * .5) ** 2; K.quad(K.w(a, p - .35, .12), K.w(b, q - .35, .12), K.w(b, q + .35, .12), K.w(a, p + .35, .12), K.n(0, 0, 1), wa, M.GOLD); for (const e of [-1, 1]) { const o = e * .35, w = e * .6, A = [K.w(a, p + o, h), K.w(b, q + o, h), K.w(b, q + w, h), K.w(a, p + w, h)]; K.quad(...A, K.n(0, 0, 1), co, M.STONE); K.quad(K.w(a, p + w, -.2), K.w(b, q + w, -.2), A[2], A[3], K.n(0, e, 0), co, M.STONE); K.quad(K.w(a, p + o, .1), K.w(b, q + o, .1), A[1], A[0], K.n(0, -e, 0), co, M.STONE); } }
  for (const [u, d, r] of [[10.6, -8.4, .45], [11.4, -8, .35], [10.9, -7.5, .3], [5.2, -2.4, .35]]) K.ball(u, d, .15, r, rk, M.STONE, .7, 7); K.box(16.4, 17.6, -8, -4, .4, .5, co, M.STONE); for (let i = 0; i < 5; i++) K.lathe(17, -7.6 + i * .8, .5, [[.05, 0], [.05, .18], [0, .18]], 6, al, 8);
}
export default [[ZS, zsf], [KO, kola], [OD, ochoz], [KS, kasna]];
