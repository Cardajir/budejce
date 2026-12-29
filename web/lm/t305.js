// Pražské předměstí podle fotografií: bývalý kostel sv. Václava, červený dům č. 8 ve třídě 28. října a světlá škola v ulici K. Weise.
import {M, hex, mix, arch, rect, slope, site} from '../kit.js';

const DK = hex(0x2c2826), WH = [1, 2, 9, 12, 15, 18, 25, 27, 28, 33].map(v => (v + .3) / 255);
// plochý obdélník na zdi, šambrána z plochých proužků a sklo v líci zdi
const line = (K, u0, u1, h0, h1, d, c, k = 0) => K.quad(K.w(u0, d, h0), K.w(u1, d, h0), K.w(u1, d, h1), K.w(u0, d, h1), K.n(0, 1, 0), c, k);
const frame = (K, q, t, f = .15, d = .05) => { const a = q.w / 2, y = q.y + q.h; line(K, q.u - a - f, q.u - a, q.y, y + f, d, t); line(K, q.u + a, q.u + a + f, q.y, y + f, d, t); line(K, q.u - a, q.u + a, y, y + f, d, t); };
const pane = (K, u, y, w, h, i, d = .03, m = 2) => K.glass(u, y, w, h, d, 0, WH[i % 10], m);
// šambrána pod sklem v líci zdi: jediný obdélník
const mat = (K, q, t, f = .15) => line(K, q.u - q.w / 2 - f, q.u + q.w / 2 + f, q.y, q.y + q.h + f, .014, t);
// lišta bez boků: jen líc a spodek, víc z ulice není vidět
const lip = (K, u0, u1, d0, d, y, y1, t) => { line(K, u0, u1, y, y1, d, t); K.quad(K.w(u0, d0, y), K.w(u1, d0, y), K.w(u1, d, y), K.w(u0, d, y), K.n(0, 0, -1), mix(t, [0, 0, 0], .25)); }, ledge = (K, u, y, b, h, d, t) => lip(K, u - b, u + b, 0, d, y, y + h, t);
// gotické okno: obrys s lomeným obloukem
const og = (u, y, w, h) => { const a = w / 2, s = h - w * .95, q = [[u - a, y], [u + a, y]]; for (const [x, t] of [[1, 0], [.86, .42], [.52, .78], [0, 1], [-.52, .78], [-.86, .42], [-1, 0]]) q.push([u + x * a, y + s + t * w * .95]); return q; };
const ring = (K, u, y, w, h, t, f = .16, d = .05) => { const a = og(u, y, w, h).slice(1), b = og(u, y, w + 2 * f, h + f).slice(1), g = p => K.w(p[0], d, p[1]); a.push([u - w / 2, y]); b.push([u - w / 2 - f, y]); for (let i = 1; i < a.length; i++) K.quad(g(a[i - 1]), g(b[i - 1]), g(b[i]), g(a[i]), K.n(0, 1, 0), t); };
const poly = (u, h, r, n, s = 1) => Array.from({length: n}, (_, i) => { const a = (i + .5) / n * Math.PI * 2; return [u + Math.cos(a) * r * s, h + Math.sin(a) * r]; });

// ---------- kostel: loď podél ulice, presbytář k severu; u běží od jihu k severu, d ven na východ
const VA = {A: [-53.8, 720.5], u: [.1249, .9922], box: [5, 26, -16, -3], at: [2, 14, 24], solid: []};
function vaclav(K, z) {
  const F = site(K, VA, z), L = 25, W = 18.75, m = -9.4, E = 11.6, R = 18.5, c = hex(0xc9ad9b), t = hex(0xd0b8a8), sh = hex(0xb99c8a), cu = hex(0x5f6b62), bk = hex(0x3a3836), br = hex(0x5c3527), pl = hex(0xaba298);
  const PN = [[.67, 2.37], [3.1, 5.55], [6.25, 8.65], [9.4, 15.2], [16, 18.45], [19.25, 21.75], [22.6, 24.3]], WN = [4.33, 7.45, 17.23, 20.5];
  // lomené okno s kamenným prutem a kružbou
  const lancet = (u, y, w, h, d) => { K.glass(u, y - .04, w + .1, h + .1, d - .2, 3, .3, 2); const a = d - .14, s = y + h - w * .95; line(K, u - .04, u + .04, y, y + h - .1, a, br); for (const e of [-1, 1]) { const g = (p, q, r, v) => K.quad(K.w(u + e * p, a, q), K.w(u + e * r, a, v), K.w(u + e * r, a, v + .1), K.w(u + e * p, a, q + .1), K.n(0, 1, 0), br); g(w * .5, s - .1, w * .25, s + w * .3); g(w * .25, s + w * .3, 0, s - .1); } ring(K, u, y, w, h, t, .16, d + .05); };
  // vlys z obloučků s konzolkami pod horní hranou pole
  const frieze = (a, b, y, d) => { const n = Math.max(2, Math.round((b - a) / .95)), s = (b - a) / n, q = [[b, y], [a, y], [a, y - .75]]; for (let i = 0; i < n; i++) { const x = a + i * s; q.push([x + s * .22, y - .4], [x + s * .5, y - .22], [x + s * .78, y - .4]); if (i < n - 1) q.push([x + s, y - 1]); } q.push([b, y - .75]); line(K, a, b, y - 1.05, y, d - .085, sh); K.prism(q, [], d - .1, d, t); };
  for (const w of [0, 1]) {   // 0 ulice, 1 dvůr
    F(...w ? [L, -W, 0, -W] : [0, 0, L, 0]); const G = -.18, X = u => w ? u : L - u, y = w ? 2.3 : 1.7, pn = PN.map(([a, b]) => w ? [a, b] : [L - b, L - a]).sort((p, q) => p[0] - q[0]);
    const o = poly(12.3, 7.1, 1.05, 12, w ? 1 : .82).map(p => [X(p[0]), p[1]]), dr = w ? [] : [og(X(12.3), .1, 2, 4.9)];
    K.prism([[0, -1.5], [L, -1.5], [L, E], [0, E]], [...WN.map(u => og(X(u), y, 1.4, 7.85 - y)), o, ...dr], G - .3, G, c, 0, sh);
    for (const u of WN) lancet(X(u), y, 1.4, 7.85 - y, G);
    K.glass(X(12.3), 6, 2.2, 2.2, G - .2, 3, .3, 2); for (const e of [-1, 1]) K.quad(K.w(X(12.3) - .75, G - .14, 7.05 + e * .72), K.w(X(12.3) + .75, G - .14, 7.05 - e * .72), K.w(X(12.3) + .75, G - .14, 7.15 - e * .72), K.w(X(12.3) - .75, G - .14, 7.15 + e * .72), K.n(0, 1, 0), br);
    K.prism(poly(12.3, 7.1, 1.25, 12, w ? 1 : .86).map(p => [X(p[0]), p[1]]), [poly(12.3, 7.1, 1.05, 12, w ? 1 : .82).map(p => [X(p[0]), p[1]])], G, G + .07, t);
    if (!w) { const u = X(12.3); line(K, u - 1, u + 1, .1, 5, G - .24, hex(0x45302a), M.WOOD); line(K, u - .03, u + .03, .1, 5, G - .22, DK, M.WOOD); line(K, u - 1, u + 1, 3.05, 3.2, G - .22, DK, M.WOOD); ring(K, u, .1, 2, 4.9, t, .2, G + .05); K.box(u - 1.4, u + 1.4, -.1, .5, -.6, .1, pl, M.STONE); }
    // lizény mezi poli, pás nad nimi, sokl a římsa
    let a = 0; for (const [p, q] of [...pn, [L, L]]) { K.box(a, p, G, 0, .9, 10.15, c, 0, false); a = q; } K.box(0, L, G, 0, 10.15, 10.85, c); if (w) K.box(0, L, G, .06, -1.5, .9, pl, M.STONE); else for (const [p, q] of [[0, 11.55], [13.85, L]]) K.box(p, q, G, .06, -1.5, .9, pl, M.STONE);
    for (const [p, q] of pn) frieze(p, q, 10.15, G + .1);
    K.box(-.05, L + .1, 0, .14, 10.85, 11.1, t); K.box(-.05, L + .2, 0, .3, 11.1, E - .02, t); K.box(-.1, L + .35, .28, .44, E - .1, E + .04, cu, M.SHEET);
  }
  // jižní štít s oválným oknem, severní stěna s polem vedle presbytáře
  F(0, -W, 0, 0); K.prism([[0, -1.5], [W, -1.5], [W, E], [W / 2, R + .15], [0, E]], [poly(W / 2, 15.4, .85, 10, .7)], -.3, 0, c, 0, sh); K.glass(W / 2, 14.5, 1.3, 1.8, -.2, 3, .3, 2); K.prism(poly(W / 2, 15.4, 1, 10, .72), [poly(W / 2, 15.4, .85, 10, .7)], 0, .06, br);
  F(L, 0, L, -W); line(K, 0, W, -1.5, E, 0, c); for (const u of [0, 14]) { K.box(u, u + 4.7, 0, .16, 10.85, E - .02, t); K.box(u, u + .8, 0, .12, 0, 10.85, c, 0, false); K.box(u + 3.9, u + 4.7, 0, .12, 0, 10.85, c, 0, false); K.box(u + .8, u + 3.9, 0, .12, 10.15, 10.85, c); frieze(u + .8, u + 3.9, 10.15, .1); }
  // presbytář: pět stran osmiúhelníku s opěráky
  const P = [[L, -4.9], [27.3, -4.9], [30.4, -7.6], [30.4, -11.4], [27.3, -14.1], [L, -14.1]];
  for (let i = 0; i < 5; i++) { const l = F(...P[i], ...P[i + 1]), w = i == 2 ? 0 : i % 2 ? 1.5 : .85, u = l / 2; K.prism([[0, -1.5], [l, -1.5], [l, E + .1], [0, E + .1]], w ? [og(u, 1.8, w, 5.9)] : [], -.3, 0, c, 0, sh); if (w) lancet(u, 1.8, w, 5.9, 0);
    K.box(-.05, l + .05, 0, .1, -1.5, .9, pl, M.STONE); K.box(-.06, l + .06, 0, .16, 10.95, 11.2, t); K.box(-.12, l + .12, 0, .32, 11.2, E + .08, t); if (i % 4) frieze(.6, l - .6, 10.2, .1); }
  for (const [i, x, y] of [[1, .5, .87], [2, .87, .5], [3, .87, -.5], [4, .5, -.87]]) { const [u, d] = P[i]; F(u - y * .4, d + x * .4, u + y * .4, d - x * .4); const l = .8; K.box(0, l, -.2, 1, -1.5, 5.6, c); K.box(0, l, -.2, .62, 5.6, 7.6, c); K.box(-.08, l + .08, -.1, 1.1, 5.6, 5.76, bk, M.SHEET); K.box(-.08, l + .08, -.1, .74, 7.6, 7.76, bk, M.SHEET); }
  F(0, 0, 1, 0); K.box(L, 30.2, -W + .2, -14.2, -1.5, 3.4, c, 0, false); slope(K, [[L, -W - .1, 3.4], [30.5, -W - .1, 3.4], [30.5, -14, 3.4], [L, -13, 5]], cu, M.SEAM); slope(K, [[L, -W - .1, 3.4], [L, -13, 5], [L, -W, 5]], cu, M.SEAM);
  // střecha lodi a presbytáře ze zelených plechových šablon
  const o = .44, r = 12.6, n = L + .35; slope(K, [[-.1, o, E], [n, o, E], [r, m, R], [-.1, m, R]], cu, M.SEAM); slope(K, [[-.1, -W - o, E], [n, -W - o, E], [r, m, R], [-.1, m, R]], cu, M.SEAM); slope(K, [[n, o, E], [n, -W - o, E], [r, m, R]], cu, M.SEAM);
  const T = [22, m, 15.4], Q = P.map(([u, d], i) => [i % 5 ? u + (u > 28 ? .4 : .2) : L - 1, m + (d - m) * 1.08, E + .1]); for (let i = 1; i < 6; i++) slope(K, [Q[i - 1], Q[i], T], cu, M.SEAM); for (const i of [0, 5]) slope(K, [Q[i], T, [17.8, m, 15.4]], cu, M.SEAM);
  // věžička s jehlanem a štítky; open = lucerna s volnými otvory
  const tower = (u, h, r, n, y, open) => {
    const [a, b, e, s, x] = y, A = i => (i + .5) / n * Math.PI * 2, p = (i, q, w) => [u + Math.cos(A(i)) * q, m + Math.sin(A(i)) * q, w]; K.lathe(u, m, 0, [[r * 1.02, h], [r * 1.02, a], [r * 1.1, a + .08], [open ? 0 : r * .94, a + .16]], n, bk, M.SHEET, A(0), true);
    if (open) for (let i = 0; i < n; i++) { const q = p(i, r * .88, 0); K.lathe(q[0], q[1], 0, [[r * .15, a + .1], [r * .15, b]], 4, bk, M.SHEET, A(i), true); } else K.lathe(u, m, 0, [[r * .94, a + .1], [r * .94, b]], n, bk, M.SHEET, A(0), true);
    K.lathe(u, m, 0, [[r * .8, b - r * .2], [r, b], [r * 1.25, e], [r * .62, e + (s - e) * .22], [r * .1, s], [r * .1, s + r * .2], [r * .26, s + r * .38], [r * .22, s + r * .6], [0, s + r * .8]], n, cu, M.SHEET, A(0), true);
    for (let i = 0; i < n; i++) { const l = 2 * r * Math.sin(Math.PI / n); K.frame(...((q, v) => [...q, ...v])(...[i + 1, i].map(j => { const f = p(j % n, r * .94, 0); return [VA.A[0] + VA.u[0] * f[0] + VA.u[1] * f[1], VA.A[1] + VA.u[1] * f[0] - VA.u[0] * f[1]]; })), z); const k = l * .94 / 2; if (!open) { const w = l * .31, y1 = b - .95; line(K, k - w, k + w, a + .35, y1, .04, br, M.WOOD); K.tri(K.w(k - w, .04, y1), K.w(k + w, .04, y1), K.w(k, .04, b - .3), K.n(0, 1, 0), br, M.WOOD); for (let j = 1; j < 5; j++) line(K, k - w * .85, k + w * .85, a + .2 + j * .42, a + .32 + j * .42, .07, bk); }
      K.tri(K.w(k - l * .52, r * .26, e), K.w(k + l * .52, r * .26, e), K.w(k, r * .2, e + l * .95), K.n(0, 1, 0), cu, M.SHEET); for (const q of [-1, 1]) K.tri(K.w(k + q * l * .52, r * .26, e), K.w(k, r * .2, e + l * .95), K.w(k, -r * .45, e + l * .8), K.n(q * .8, 0, .6), cu, M.SHEET); F(0, 0, 1, 0); }
    K.box(u - .035, u + .035, m - .035, m + .035, s + r * .7, x, bk, M.SHEET); K.box(u - .03, u + .03, m - (x - s) * .16, m + (x - s) * .16, x - (x - s) * .3, x - (x - s) * .3 + .07, bk, M.SHEET);
  };
  tower(4.4, 16.5, 1.7, 8, [19.7, 22.9, 23.3, 30.4, 32.9], 0); tower(21.4, 13.6, .82, 6, [15.4, 17, 17.3, 20.4, 22], 1);
  F(0, 0, 1, 0); for (const u of [2.8, 13.5]) for (const s of [0, 1]) { const f = q => s ? -W - q : q, h = q => E + (o - q) * (R - E) / (o - m); slope(K, [[u, f(-.7), h(-.7) + .08], [u + .8, f(-.7), h(-.7) + .08], [u + .8, f(-1.6), h(-1.6) + .08], [u, f(-1.6), h(-1.6) + .08]], DK, M.SHEET); }
  F(0, 0, L, 0); K.box(.05, .17, 0, .13, 0, 11, br, M.SHEET); F(L, -W, 0, -W); K.box(L - .2, L - .08, 0, .13, 0, 11, br, M.SHEET);
}

// ---------- třída 28. října 8: červený nárožní dům s obloukovým štítem; u běží od severu k jihu, d ven na západ
const R8 = {A: [26.9, 626.1], u: [-.1219, -.9925], box: [3, 14, -9, -2], at: [2, 9, 16], solid: []};
function red8(K, z) {
  const F = site(K, R8, z), L = 17.2, D = 11.4, B = 12.1, E = 11.7, R = 15.5, H = 13.3, m = -5.2, c = hex(0xa5432f), c2 = hex(0x7d3427), t = hex(0xb9b6b0), g = hex(0x8b8f92), ti = hex(0xa3583c), zn = hex(0x9da2a4), O = 9.4, r = 2.65;
  const ax = [1, 3.25, 5.5, 7.95, 10.4, 13.2, 15.4]; F(0, 0, L, 0);
  // průčelí: oblouk vystupuje nad okap, pravé pole je o kus vyšší
  const top = arch(O, 11, r * 2, .35, r, 12).slice(2), ws = ax.flatMap(u => [...u == 7.95 ? [{u, y: .15, w: 1.2, h: 2.7, t: 2}] : [{u, y: .9, w: 1, h: 2}], {u, y: 4.9, w: 1, h: 1.7}, {u, y: 8.1, w: 1, h: 1.7}]), up = {u: 15.4, y: 11, w: 1.1, h: 1.35};
  K.prism([[0, -1.5], [L, -1.5], [L, H], [B, H], [B, E], ...top.filter(p => p[0] < B), [O - r, E], [0, E]], [...ws, up].map(q => rect(q.u, q.y, q.w, q.h)).concat([arch(O, 11, 2.5, .3, 1.35, 8)]), -.28, 0, c, 0, c);
  [...ws, up].forEach((q, i) => { K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, -.18, q.t ?? 0, WH[i * 3 % 10], 2); frame(K, q, t, .1, .03); if (!q.t) ledge(K, q.u, q.y - .1, .66, .1, .14, t); }); K.glass(O, 10.96, 2.6, 1.8, -.18, 0, WH[2], 2);
  K.prism(arch(O, 11, 5.3, .35, 2.65, 12), [arch(O, 11.02, 4.7, .33, 2.35, 12)], 0, .14, t); K.prism(arch(O, 11, 2.8, .3, 1.5, 8), [arch(O, 11.02, 2.5, .28, 1.35, 8)], 0, .06, t);
  for (const [y, h, d] of [[6.95, .16, .16], [7.11, .14, .28]]) K.box(0, L, 0, d, y, y + h, t); K.box(0, L, 0, .07, -1.5, .7, c2); K.box(0, L, 0, .1, 3.95, 4.1, c2); for (const u of ax) line(K, u - .55, u + .55, 3.2, 3.75, .02, g);
  K.box(0, O - r, -.1, .4, E - .22, E, t); K.box(B, L + .15, -.2, .3, H - .2, H + .02, t); K.box(B + .05, B + .17, 0, .13, 0, H - .2, g, M.SHEET); K.box(7.2, 10.2, .02, .16, 4.2, 4.62, t); K.box(B + 1, L - .6, .02, .12, 4.2, 4.5, DK);
  // valená střecha za obloukem, taška a rovné nároží
  const n = 8, q = i => [O - Math.cos(i / n * Math.PI) * r, 11.35 + Math.sin(i / n * Math.PI) * r]; for (let i = 0; i < n; i++) slope(K, [[q(i)[0], -.02, q(i)[1]], [q(i + 1)[0], -.02, q(i + 1)[1]], [q(i + 1)[0], -5, q(i + 1)[1]], [q(i)[0], -5, q(i)[1]]], zn, M.SEAM);
  slope(K, [[0, .4, E], [O - r, .4, E], [O - r, m, R], [0, m, R]], ti, M.TILE); slope(K, [[O - r, -2.2, E + 1.75], [B, -2.2, E + 1.75], [B, m, R], [O - r, m, R]], ti, M.TILE); slope(K, [[0, -D - .3, E - .6], [B, -D - .3, E - .6], [B, m, R], [0, m, R]], ti, M.TILE); K.box(B, L, -D, -.28, H - .1, H + .02, g, 0, false);
  // severní štít s číslem domu, jižní a dvorní strana
  F(0, -D, 0, 0); K.prism([[0, -1.5], [D, -1.5], [D, E], [D + m, R], [0, E - .6]], [], -.3, 0, c); for (const [a, b, h0, h1] of [[D + .4, D + m, E, R], [D + m, -.3, R, E - .6]]) K.prism([[a, h0 - .06], [b, h1 - .06], [b, h1 + .12], [a, h0 + .12]], [], -.05, .16, g, M.SHEET);
  K.prism([[-.32, .1], [-.32, -.6], [-.2, -.85], [.2, -.85], [.32, -.6], [.32, .1], [.22, .2], [.3, .32], [.3, .68], [.18, .88], [-.18, .88], [-.3, .68], [-.3, .32], [-.22, .2]].map(([a, b]) => [D - 1 + a * 1.45, 10 + b]), [rect(D - 1, 9.4, .4, .68), rect(D - 1, 10.4, .38, .3)], 0, .03, t);
  F(L, 0, L, -D); K.prism([[0, -1.5], [D, -1.5], [D, H], [0, H]], [], -.3, 0, c); K.box(0, D, 0, .16, 6.95, 7.2, t); K.box(0, D, -.2, .3, H - .2, H + .02, t); for (let j = 0; j < 4; j++) for (const [y, h] of [[.9, 2], [4.9, 1.7], [8.1, 1.7], [11, 1.35]]) { const o = {u: 1.6 + j * 2.7, y, w: 1, h}; pane(K, o.u, y, 1, h, j + (y | 0)); mat(K, o, t, .1); }
  F(L, -D, 0, -D); line(K, 0, L - B, -1.5, H, 0, c); line(K, L - B, L, -1.5, E - .6, 0, c); for (let j = 0; j < 5; j++) for (const y of [1.2, 4.9, 8.1]) pane(K, 2 + j * 3.2, y, 1.1, 1.6, j * 3 + (y | 0)); F(B, -D, B, 0); K.prism([[0, E - .7], [D, E - .3], [D, H], [0, H]], [], -.1, 0, c);
  F(0, 0, 1, 0); K.box(.6, 1.2, -4, -3.4, 13.6, 16, c, M.BRICK); K.box(4.6, 5.4, m - .3, m + .3, 15, 16.6, ti, M.BRICK);
}

// ---------- škola v ulici K. Weise: u východního průčelí běží od nároží k severu; body jsou v souřadnicích mapy
const WE = {A: [87.3, 833.6], u: [.1254, .9921], box: [-15, 53, -50, -2], at: [2, 25, 50], solid: []};
const E0 = [87.3, 833.6], E1 = [94.3, 889], W0 = [35.6, 843.7], I0 = [77, 847.8], I1 = [82.4, 890.5], J0 = [37.9, 855.9];
function weise(K, z) {
  const F = (a, b) => K.frame(...a, ...b, z), md = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = hex(0xabbab4), lo = hex(0xbac2bd), t = hex(0xcacdca), gy = hex(0x86878f), gn = hex(0xa9b6ad), ro = hex(0x55575a), wd = hex(0x6b4129), sl = hex(0x3c3c40), E = 19;
  const roof = q => { K.frame(0, 0, 1, 0, z); slope(K, q.map(([p, h]) => [p[0], -p[1], h]), ro, M.SLATE); };
  // průčelí: hrubý sokl s kvádry, bosované přízemí, dvě patra a římsa se zuby; rec = okna zapuštěná do zdi
  const front = (L, n, ent, rec) => {
    const s = (L - 4.1) / (n - 1), X = i => L - 2.05 - s * i, w = [], d = rec ? -.2 : .02, en = ent.map(i => X(i)), skip = i => ent.length && i > 6 && i < 11;
    for (let i = 0; i < n; i++) { if (!skip(i)) w.push({u: X(i), y: 3, w: 1.3, h: 2.3, f: 0, i}); w.push({u: X(i), y: 7.6, w: 1.2, h: 2.5, f: 1, i}, {u: X(i), y: 13.7, w: 1.2, h: 2.45, f: 2, i}); }
    const wall = (h0, h1, f, k, col) => { const q = w.filter(q => f ? q.f : !q.f), dr = f ? [] : en.map(u => rect(u, .1, 2.2, 5)); if (rec) K.prism([[0, h0], [L, h0], [L, h1], [0, h1]], [...q.map(q => rect(q.u, q.y, q.w, q.h)), ...dr], -.3, 0, col, k, t); else line(K, 0, L, h0, h1, 0, col, k); };
    wall(-1.5, 6.6, 0, M.BOSS, lo); wall(6.6, E - .1, 1, 0, c); w.forEach((q, i) => { pane(K, q.u, q.y, q.w, q.h, i * 7, d); if (q.f) (rec ? frame : mat)(K, q, t); if (rec || q.f == 1) ledge(K, q.u, q.y + q.h + (q.f ? .15 : .06), .86, .14, q.f ? .2 : .1, t); });
    // sokl po obou stranách vchodů
    let a = 0; for (const b of [...en.sort((p, q) => p - q), L + 1.1]) { const e = b - 1.1; K.box(a, e, 0, .16, -1.5, 1.3, gy); K.box(a, e, 0, .1, 1.3, 2.72, gn, M.STONE); K.box(a, e, 0, .22, 2.72, 2.9, t); line(K, a, e, 1.98, 2.03, .11, gy); const m = Math.max(1, Math.round((e - a) / 1.9)); for (let i = 1; i < m; i++) { const u = a + (e - a) * i / m; line(K, u - .025, u + .025, 1.3, 1.98, .11, gy); line(K, u + .62, u + .67, 2.03, 2.72, .11, gy); } a = b + 1.1; }
    for (const q of w) if (!q.f && rec) line(K, q.u - .5, q.u + .5, .35, .95, .17, sl);
    for (const u of en) { const g = u == en[1]; K.box(u - 1.1, u + 1.1, -1, -.9, -.1, 5.1, g ? wd : gy, g ? M.WOOD : 0); for (const e of [-1.1, 1.1]) K.quad(K.w(u + e, -1, 0), K.w(u + e, -.28, 0), K.w(u + e, -.28, 5.1), K.w(u + e, -1, 5.1), K.n(-e / 1.1, 0, 0), t); K.quad(K.w(u - 1.1, -1, 5.1), K.w(u + 1.1, -1, 5.1), K.w(u + 1.1, -.28, 5.1), K.w(u - 1.1, -.28, 5.1), K.n(0, 0, -1), t); K.box(u - 1.1, u + 1.1, -1, .1, -.6, .1, gy, M.STONE); line(K, u - .03, u + .03, .1, 3.4, -.88, sl); K.box(u - 1.1, u + 1.1, -.9, -.8, 3.4, 3.55, g ? wd : gy, M.WOOD); K.glass(u, 3.6, 2, 1.4, -.86, 0, WH[3], 2); }
    if (en.length) { const p = en[0] - 1.7, q = en[1] + 1.7; K.box(p, q, 0, .3, 6.05, 6.35, t); K.box(p - .1, q + .1, 0, .55, 6.35, 6.62, t); for (const u of [p + .2, en[0] + 1.5, en[1] - 1.5, q - .2]) K.box(u - .17, u + .17, 0, .42, 5.35, 6.05, t); }
    // patrové římsy
    for (const [y, h, e] of [[6.6, .2, .14], [6.8, .16, .3], [7.42, .1, .14], [13.2, .14, .14], [13.34, .14, .24], [17.5, .12, .1], [18.42, .26, .42], [18.68, .32, .62]]) K.box(-.02, L + e * .9, 0, e, y, y + h, t); const N = Math.round(L / (rec ? 1.15 : 1.7)); for (let i = 0; i < N; i++) lip(K, (i + .3) * L / N, (i + .7) * L / N, 0, .36, 18.08, 18.42, t);
    // obloukové nástavce nad dvojicemi oken prvního patra, nad vchody rozeklaný trojúhelník
    for (let i = rec ? 0 : 1; i < n - 1; i += rec && i == 4 ? 3 : 2) { const u = (X(i) + X(i + 1)) / 2, b = s * .3; if (rec && i == 7) { for (const e of [-1, 1]) K.prism([[u + e * 2.2, 10.42], [u + e * .35, 10.42], [u + e * .35, 11.35], [u + e * .6, 11.4]], [], 0, .32, t); K.box(u - .28, u + .28, 0, .2, 10.4, 11.5, t); } else { const g = arch(u, 10.5, b * 2, .02, .66, 5).slice(2); K.prism(g, [], 0, .3, t); line(K, u - .15, u + .15, 10.5, 11.12, .33, t); lip(K, u - b - .1, u + b + .1, 0, .34, 10.38, 10.52, t); } }
  };
  let L = F(E0, E1); front(L, 19, [7.45, 9.65], true); K.box(L - 21.7, L - 21.57, .3, .44, 0, 18.4, sl, M.SHEET); L = F(W0, E0); front(L, 18, [], false);
  // střechy s hřebenem uprostřed křídel, štíty a dvorní zdi
  const r0 = md(E0, I0), r1 = md(E1, I1), rw = md(W0, J0), H = 23, out = (p, x, y) => [p[0] + x, p[1] + y], e0 = out(E0, .5, -.7), e1 = out(E1, .6, 0), w0 = out(W0, 0, -.6);
  roof([[e0, E], [e1, E], [r1, H], [r0, H]]); roof([[w0, E], [e0, E], [r0, H], [rw, H]]); roof([[I0, E], [I1, E], [r1, H], [r0, H]]); roof([[J0, E], [I0, E], [r0, H], [rw, H]]);
  for (const [a, b] of [[E1, I1], [J0, W0]]) { L = F(a, b); K.prism([[0, -1.5], [L, -1.5], [L, E], [L / 2, H], [0, E]], [], -.2, 0, lo); }
  for (const [a, b, n] of [[I1, I0, 9], [I0, J0, 8]]) { L = F(a, b); line(K, 0, L, -1.5, E, 0, lo); for (let i = 0; i < n; i++) for (const y of [3, 7.8, 13.6]) pane(K, (i + .5) * L / n, y, 1.4, 2.3, i * 3 + (y | 0), .03); }
  // oblé plechové vikýře v pravidelném kroku podle leteckého snímku
  for (const [a, b, n, o] of [[E0, E1, 9, 3.2], [W0, E0, 8, 5]]) { L = F(a, b); for (let i = 0; i < n; i++) { const u = o + i * 5.95, y = 20, d = -1.35, p = [[u - .85, 19.6], ...Array.from({length: 5}, (_, j) => [u - Math.cos(j / 4 * Math.PI) * .85, y + .5 + Math.sin(j / 4 * Math.PI) * .75]), [u + .85, 19.6]], w = (q, e) => K.w(q[0], e, q[1]); pane(K, u, y, 1, .85, i, d + .03, 1);
    for (let j = 1; j < 7; j++) { const l = Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]); K.tri(K.w(u, d, 19.6), w(p[j - 1], d), w(p[j], d), K.n(0, 1, 0), gy, M.SHEET); K.quad(w(p[j - 1], d), w(p[j], d), w(p[j], d - 3), w(p[j - 1], d - 3), K.n((p[j - 1][1] - p[j][1]) / l, 0, (p[j][0] - p[j - 1][0]) / l), gy, M.SHEET); } } }
  // novější dvorní části: vyšší blok s rovnou střechou, nízké prosklené křídlo a dům se sedlovou střechou
  const body = (p, H, q, col) => { p.forEach((a, i) => { const l = F(a, p[(i + 1) % p.length]); line(K, 0, l, -1.5, H, 0, col); if (l > 4) for (let y = 1; y + 2.4 < H; y += 3.5) { const n = Math.max(1, Math.round(l / 6)); for (let j = 0; j < n; j++) pane(K, (j + .5) * l / n, y, 3.4, 1.9, i * 3 + j, .03, 3); } }); K.frame(0, 0, 1, 0, z); for (const s of q) slope(K, s.map(([x, y]) => [x, -y, H]), hex(0xaaa89f), 0); };
  body([[59, 852], [61, 843.2], [79.5, 841], [79, 857.6], [63.5, 858]], 25.2, [[[59, 852], [61, 843.2], [79.5, 841], [79, 857.6], [63.5, 858]]], t);
  body([[53.3, 852.9], [64, 857], [65.7, 869.1], [59.3, 877.7], [40.5, 880.1], [39.4, 870.2], [53.7, 868.2], [55.2, 866.3]], 7.1, [[[40.5, 880.1], [39.4, 870.2], [53.7, 868.2], [59.3, 877.7]], [[53.7, 868.2], [55.2, 866.3], [65.7, 869.1], [59.3, 877.7]], [[55.2, 866.3], [53.3, 852.9], [64, 857], [65.7, 869.1]]], lo);
  { const a = [26.6, 871.9], b = [39.6, 870.2], d = [42.6, 895.6], e = [30, 897.2], g = md(a, b), h = md(e, d); body([a, b, d, e], 8.8, [], lo); roof([[a, 8.8], [e, 8.8], [h, 11.4], [g, 11.4]]); roof([[b, 8.8], [d, 8.8], [h, 11.4], [g, 11.4]]); for (const [p, q] of [[a, b], [d, e]]) { L = F(p, q); K.prism([[0, 8.7], [L, 8.7], [L / 2, 11.4]], [], -.1, 0, lo); } }
}
export default [[VA, vaclav], [R8, red8], [WE, weise]];
