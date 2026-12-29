// Česká 24 (malovaná dvojice s podloubím), Česká 2 (barokní štít), Plachého 29 a 6 podle fotografií
import * as T from 'three';
import {M, hex, mix, arch, rect, text, face, trim, bands, slope, site, hip, along} from '../kit.js';

const dk = hex(0x2b2a2c), tile = hex(0x9a5238), wood = hex(0x64301f), zn = hex(0x7f8587);
// tenká vrstva na zdi: jen líc, bez boků, stejně tak rámy v ostění; silnější díl je kvádr, vysoko i se spodkem
const at = (K, u0, u1, d0, d1, h0, h1, c, k = 0) => d1 <= 0 || d0 >= 0 && d1 - d0 < .052 ? K.quad(K.w(u0, d1, h0), K.w(u1, d1, h0), K.w(u1, d1, h1), K.w(u0, d1, h1), K.n(0, 1, 0), c, k) : K.box(u0, u1, d0, d1, h0, h1, c, k, h0 > 2.5 && d1 > .12);
function flat(K, c, holes, d, col, k = 0) { const V = q => q.map(p => new T.Vector2(...p)); if (T.ShapeUtils.area(V(c)) < 0) c = [...c].reverse(); holes = holes.map(q => T.ShapeUtils.area(V(q)) > 0 ? [...q].reverse() : q); const A = [c, ...holes].flat().map(p => K.w(p[0], d, p[1])), n = K.n(0, 1, 0); for (const t of T.ShapeUtils.triangulateShape(V(c), holes.map(V))) K.tri(...t.map(i => A[i]), n, col, k); }
// nízký reliéf na zdi: vějíř od vyvýšeného středu k obrysu, několik trojúhelníků na ozdobu
function rel(K, p, m, d, h, c) {
  const w = K.f, a = K.w(m[0], d + h, m[1]), q = p.map(b => K.w(b[0], d, b[1]));
  q.forEach((b, i) => { const e = q[(i + 1) % q.length], x = b.map((v, j) => v - a[j]), y = e.map((v, j) => v - a[j]); let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = Math.hypot(...n) * (n[0] * w.nx - n[2] * w.ny < 0 ? -1 : 1); K.tri(a, b, e, n.map(v => v / l), c, 0); });
}
const ngon = (u, h, rx, ry = rx, n = 8, o = 0) => Array.from({length: n}, (_, i) => [u + Math.cos(o + i / n * Math.PI * 2) * rx, h + Math.sin(o + i / n * Math.PI * 2) * ry]);
const leaf = (K, u, h, a, l, w, c, d = .03) => { const x = Math.cos(a), y = Math.sin(a), P = (s, t) => [u + x * s - y * t, h + y * s + x * t]; rel(K, [P(0, 0), P(l * .4, w / 2), P(l, 0), P(l * .4, -w / 2)], P(l * .45, 0), d, .05, c); };
const bloom = (K, u, h, r, c, d = .03) => rel(K, ngon(u, h, r, r, 5), [u, h], d, .08, c);
const stem = (K, p, c, w = .03) => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * w, y = (b[0] - a[0]) / l * w; K.quad(K.w(a[0] + x, .04, a[1] + y), K.w(b[0] + x, .04, b[1] + y), K.w(b[0] - x, .04, b[1] - y), K.w(a[0] - x, .04, a[1] - y), K.n(0, 1, 0), c); } };
// sedlo s hřebenem kolmo k ulici; v = výška okapu polovalby vpředu, 0 bez ní
function saddle(K, a, b, d0, d1, h, H, c, v = 0) {
  const m = (a + b) / 2, t = v ? (H - v) / (H - h) * (b - a) / 2 : 0, r = v ? d1 - (H - v) * 1.1 : d1;
  for (const [e, x] of [[a, m - t], [b, m + t]]) slope(K, v ? [[e, d0, h], [e, d1, h], [x, d1, v], [m, r, H], [m, d0, H]] : [[e, d0, h], [e, d1, h], [m, d1, H], [m, d0, H]], c, M.TILE);
  if (v) slope(K, [[m - t, d1, v], [m + t, d1, v], [m, r, H]], c, M.TILE);
  at(K, m - .11, m + .11, d0, r, H - .05, H + .08, mix(c, [0, 0, 0], .12));
}
const pipe = (K, u, d, h0, h1, c) => K.lathe(u, d, h0, [[.055, 0], [.055, h1 - h0]], 6, c, M.SHEET);

// ---------- Česká 24: dva štíty s polovalbou, malované šambrány, opěráky a podloubí
const C24 = {A: [-100.1, 216.1], u: [-.00725, .99997], box: [2, 12, -16, -5], at: [1, 7, 12.5], solid: [[2, 2.9, 0, .8], [6.85, 7.75, 0, .8], [12.45, 13.2, 0, .8]]};
function ceska24(K, z) {
  const F = site(K, C24, z), S = 7.9, L = 13.2, N = L - S, w = hex(0xcabba4), y = hex(0xb98f35), g = hex(0x909c92), ln = hex(0x75592a), br = hex(0x93583a), B = 4.02, D = 3.7;
  F(0, 0, L, 0);
  // podloubí: silná zeď s oblouky, za ní chodba
  const A = [[1.15, .78, 1.5, 1.35], [4.75, 1.85, 1.5, 1.7], [S + 2.25, 2.1, 1.5, 1.7]], over = ([u, r, h, v], e = 0, n = 14) => Array.from({length: n + 1}, (_, i) => { const a = Math.PI * (1 - i / n); return [u + Math.cos(a) * (r + e), h + Math.sin(a) * (v + e)]; });
  K.prism([[0, -1], ...A.flatMap(a => [[a[0] - a[1], -1], ...over(a), [a[0] + a[1], -1]]), [L, -1], [L, B], [0, B]], [], -.8, 0, w, 0, w);
  for (const a of A) { flat(K, [...over(a, .32), ...over(a).reverse()], [], .025, g); at(K, a[0] - .17, a[0] + .17, 0, .06, 3.13, 3.68, g); }
  K.quad(K.w(0, -D, 3.45), K.w(L, -D, 3.45), K.w(L, -.8, 3.45), K.w(0, -.8, 3.45), K.n(0, 0, -1), w, M.IN); K.quad(K.w(0, -.8, 3.1), K.w(L, -.8, 3.1), K.w(L, -.8, 3.45), K.w(0, -.8, 3.45), K.n(0, -1, 0), w, M.IN);
  K.quad(K.w(0, -D, .02), K.w(L, -D, .02), K.w(L, 0, .02), K.w(0, 0, .02), K.n(0, 0, 1), hex(0x8a8780), M.STONE);
  F(0, -D, L, -D); face(K, L, 3.45, [{u: 1.3, y: .9, w: .9, h: 1.4}, {u: 3.6, y: 0, w: 1.1, h: 2.2, t: 2}, {u: 5.7, y: .9, w: .95, h: 1.4}, {u: S + 1.7, y: .85, w: .95, h: 1.5}, {u: S + 3.9, y: 0, w: 1.2, h: 2.3, t: 2}], {c: w, k: M.IN, dp: -.15});
  F(0, -D, 0, -.8); K.quad(K.w(0, 0, -1), K.w(D - .8, 0, -1), K.w(D - .8, 0, 3.45), K.w(0, 0, 3.45), K.n(0, -1, 0), w, M.IN); F(L, -D, L, -.8); K.quad(K.w(0, 0, -1), K.w(D - .8, 0, -1), K.w(D - .8, 0, 3.45), K.w(0, 0, 3.45), K.n(0, 1, 0), w, M.IN); K.quad(K.w(0, 0, -1), K.w(D - .8, 0, -1), K.w(D - .8, 0, 3.45), K.w(0, 0, 3.45), K.n(0, -1, 0), w, M.IN);
  // štíty
  for (const [o, W, H, v, ws, up] of [[0, S, 10.7, 8.85, [1.45, 3.5, 5.7], [[4.1, .8, 7.7, .8]]], [S, N, 9.6, 8.45, [1.4, 3.6], [[1.92, .64, 7.1, .9], [3.32, .64, 7.1, .9]]]]) {
    const E = 7, m = W / 2, t = (H - v) / (H - E) * m, q = [...ws.map(u => ({u, y: 4.7, w: 1.02, h: 1.4})), ...up.map(([u, a, y, h]) => ({u, y, w: a, h}))]; F(o, 0, o + W, 0);
    K.prism([[0, B], [W, B], [W, E], [m + t, v], [m - t, v], [0, E]], q.map(a => rect(a.u, a.y, a.w, a.h)), -.14, 0, w, 0, dk);
    q.forEach((a, i) => { K.glass(a.u, a.y - .02, a.w + .04, a.h + .04, -.09, 5, (i * .37 + o * .1) % 1, 2); K.prism(rect(a.u, a.y - .05, a.w + .1, a.h + .1), [rect(a.u, a.y + .02, a.w - .04, a.h - .04)], -.09, .035, dk, M.WOOD); });
    // malba: pás, lem štítu, nárožní kvádry a rámy oken s cípy a střapci
    at(K, 0, W, 0, .025, 3.7, 3.95, y); at(K, 0, W, 0, .02, 3.67, 3.98, ln);
    const lem = [[0, E - .02], [m - t, v - .02], [m + t, v - .02], [W, E - .02]], inn = [[W, E - .34], [m + t - .13, v - .24], [m - t + .13, v - .24], [0, E - .34]]; flat(K, [...lem, ...inn], [], .02, y);
    for (let i = 0; i < 5; i++) for (const e of o ? [1] : [0, 1]) { const a = i % 2 ? .48 : .68, h = 4.08 + i * .52; at(K, e ? W - a : 0, e ? W : a, 0, .025, h, h + .44, y); }
    for (const u of ws) { const a = .78, f = e => [[u - a - e, 4.52 - e], [u - .5, 4.4 - e], [u - .34, 4.22 - e], [u - .16, 4.12 - e], [u + .16, 4.12 - e], [u + .34, 4.22 - e], [u + .5, 4.4 - e], [u + a + e, 4.52 - e], [u + a + e, 6.34 + e], [u + .42, 6.4 + e], [u + .2, 6.52 + e], [u + .14, 6.76 + e], [u - .14, 6.76 + e], [u - .2, 6.52 + e], [u - .42, 6.4 + e], [u - a - e, 6.34 + e]], hole = rect(u, 4.65, 1.12, 1.5); flat(K, f(.028), [hole], .018, ln); flat(K, f(0), [hole], .03, y);
      for (const h of [4.32, 6.6]) flat(K, ngon(u, h, .085), [], .038, w); for (const e of [-1, 1]) { flat(K, [[u + e * .66 - .06, 4.16], [u + e * .66 + .06, 4.16], [u + e * .66, 4.38]], [], .02, y); flat(K, ngon(u + e * .66, 4.09, .035, .035, 5), [], .02, ln); } }
    if (!o) flat(K, [[3.55, 7.52], [4.65, 7.52], [4.72, 8.05], [4.6, 8.62], [3.6, 8.62], [3.48, 8.05]], [rect(4.1, 7.65, .9, .9)], .024, y);
    // střecha s okapem na polovalbě a lemováním šikmin
    const d1 = .28, dd = o ? -27 : -15; saddle(K, 0, W, dd, d1, E + .02, H, tile, v); at(K, m - t - .1, m + t + .1, .2, .36, v - .1, v + .02, dk, M.SHEET);
    for (const [a, b] of [[[0, E], [m - t, v]], [[W, E], [m + t, v]]]) K.prism([a, b, [b[0], b[1] + .09], [a[0], a[1] + .09]], [], .02, d1 + .02, dk, M.SHEET);
    F(o + W, dd, o, dd); K.prism([[0, -1], [W, -1], [W, E], [m, H], [0, E]], [], -.3, 0, w); F(o, 0, o, dd); face(K, -dd, E, [], {c: w, k: 0}); F(o + W, dd, o + W, 0); face(K, -dd, E, [], {c: w, k: 0});
  }
  F(0, 0, L, 0);
  // opěráky: dole vystupují do chodníku, nahoře splývají se zdí
  for (const [u, a, b] of [[2.45, .32, .46], [7.3, .32, .46], [12.82, .3, .4]]) { const p = (x, d, h) => K.w(u + x, d, h), o = .85, h = 3.9, r = [p(-b, o, -.3), p(b, o, -.3), p(a, .03, h), p(-a, .03, h)]; K.quad(...r, K.n(0, .97, .22), g); K.quad(p(-b, 0, -.3), r[0], r[3], p(-a, 0, h), K.n(-1, 0, 0), g); K.quad(p(b, 0, -.3), r[1], r[2], p(a, 0, h), K.n(1, 0, 0), g); }
  // svody: měděný mezi domy, vpravo dole měděný, nahoře tmavý
  pipe(K, S + .02, .12, 0, 6.75, br); at(K, S - .16, S + .2, .02, .36, 6.72, 7.1, dk, M.SHEET); pipe(K, L - .28, .12, 3.9, 6.75, dk); at(K, L - .44, L - .1, .02, .36, 6.72, 7.1, dk, M.SHEET); K.limb([L - .28, .12, 3.95], [L - .85, .14, 3.55], .055, .055, dk, M.SHEET, 6); pipe(K, L - .85, .12, 0, 3.55, br);
}

// ---------- Česká 2: hladké lemování, hrubá omítka, obloukový štít s obrazem
const C2 = {A: [-110.3, 314.1], u: [-.2562, .9666], box: [2, 6.5, -10, -5], at: [1, 4, 8], solid: []};
function ceska2(K, z) {
  const F = site(K, C2, z), L = 8.55, D = 14.6, c = hex(0xb4a88f), t = hex(0xbdb3a8), g = hex(0xbfbe97), E = 7.05, O = {c, k: 0, rev: t, dp: -.24};
  const top = [[0, E], [.9, E], [.94, E + .3], [1.12, E + .5], [1.5, E + .6], [2.04, E + .86], [2.45, E + 1.15], [2.78, E + 1.46], [3.05, E + 1.84], [3.28, E + 1.84], [3.42, E + 2.2], [3.68, E + 2.55], [4, E + 2.78], [4.4, E + 2.88], [4.85, E + 2.8], [5.22, E + 2.58], [5.5, E + 2.22], [5.65, E + 1.8], [5.95, E + 1.76], [6.25, E + 1.35], [6.7, E + .95], [7.2, E + .66], [7.66, E + .5], [7.86, E + .32], [7.9, E], [L, E]];
  F(0, 0, L, 0);
  const lo = [{u: 1.5, y: 0, w: 1.3, h: 2.6, t: 3, m: 1}, {u: 3.2, y: .65, w: 1.15, h: 1.9, t: 1, m: 1}, {u: 4.83, y: .65, w: 1.08, h: 1.9, t: 1, m: 1}, {u: 7.28, y: 0, w: 1.95, h: 2.7, t: 3}], hi = [{u: 1.45, y: 4.25, w: 1, h: 1.3}, {u: 4.7, y: 4.25, w: .88, h: 1.3}, {u: 6.95, y: 4.25, w: .82, h: 1.3}, {u: 3.52, y: 7.12, w: .74, h: 1.05, m: 1}, {u: 5.72, y: 7.12, w: .68, h: 1.05, m: 1}];
  face(K, L, 3.2, lo, {...O, dp: -.36, c: g, rev: g});
  K.prism([[0, 3.2], [L, 3.2], ...top.slice().reverse()], hi.map(a => rect(a.u, a.y, a.w, a.h)), -.24, 0, c, 0, t); hi.forEach((a, i) => K.glass(a.u, a.y, a.w, a.h, -.16, 5, i * .23, a.m ?? 2));
  // hladké pásy: patra, nároží, okraj štítu, okna a slepé pole
  at(K, 0, L, 0, .045, 3.18, 3.56, t); at(K, .36, L - .36, 0, .04, 6.05, 6.36, t); for (const e of [[0, .36], [L - .36, L]]) at(K, ...e, 0, .045, 3.56, E, t);
  const n = top.length, off = top.map((p, i) => { const a = top[Math.max(0, i - 1)], b = top[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] + (b[1] - a[1]) / l * .2, p[1] - (b[0] - a[0]) / l * .2]; });
  for (let i = 1; i < n; i++) flat(K, [top[i - 1], top[i], off[i], off[i - 1]], [], .05, t);
  // plechové oplechování obrysu, z ulice jen tenká hrana, zezadu rub štítu
  for (let i = 1; i < n; i++) { const [a, b] = [top[i - 1], top[i]]; slope(K, [[a[0], .1, a[1] + .03], [b[0], .1, b[1] + .03], [b[0], -.4, b[1] + .03], [a[0], -.4, a[1] + .03]], zn, M.SHEET); K.quad(K.w(a[0], .1, a[1] - .02), K.w(b[0], .1, b[1] - .02), K.w(b[0], .1, b[1] + .03), K.w(a[0], .1, a[1] + .03), K.n(0, 1, 0), zn, M.SHEET); }
  for (const a of hi) { const f = .19; K.prism(rect(a.u, a.y - f, a.w + f * 2, a.h + f * 2), [rect(a.u, a.y, a.w, a.h)], 0, .05, t); flat(K, rect(a.u, a.y, a.w, a.h), [rect(a.u, a.y + .08, a.w - .16, a.h - .16)], -.1, wood, M.WOOD); if (a.w > .8) at(K, a.u - .05, a.u + .05, -.2, -.09, a.y, a.y + a.h, wood, M.WOOD); at(K, a.u - a.w / 2, a.u + a.w / 2, -.1, .1, a.y - .03, a.y + .02, wood); }
  at(K, 2.45, 3.8, 0, .04, 4.05, 5.72, t);
  // přízemí: vpadlá pole kolem otvorů, dveře, vrata, výlohy a cedule kavárny
  for (const [a, b] of [[.62, 2.32], [2.42, 5.6], [6.05, 8.4]]) { at(K, a, b, 0, .05, 2.82, 2.9, g); for (const u of [a, b - .07]) at(K, u, u + .07, 0, .05, a == 2.42 ? .35 : 0, 2.82, g); } at(K, 2.42, 5.6, 0, .05, .3, .37, g);
  for (const a of lo) { const o = a.u - a.w / 2, e = a.u + a.w / 2, H = a.y + a.h; if (a.t == 1) { flat(K, rect(a.u, a.y, a.w, a.h), [rect(a.u, a.y + .07, a.w - .14, a.h - .14)], -.1, wood, M.WOOD); at(K, o - .05, e + .05, -.1, .12, a.y - .06, a.y + .02, hex(0x777470), M.STONE); continue; }
    at(K, o, e, -.26, -.2, 0, H, hex(0x24201f)); const m = a.w > 1.5 ? [[o, a.u], [a.u, e]] : [[o, e]], big = m.length > 1; for (const [p, q] of m) { const s = (q - p) / (big ? 2 : 3); at(K, p + .015, q - .015, -.24, -.15, 0, 1.45, wood, M.WOOD); at(K, p + .015, q - .015, -.24, -.15, H - .6, H - (big ? .42 : 0), wood, M.WOOD); if (big) at(K, p + .015, q - .015, -.24, -.15, H - .1, H, wood, M.WOOD); for (let i = 0; i <= (big ? 2 : 3); i++) at(K, Math.max(p, p + i * s - .06), Math.min(q, p + i * s + .06), -.24, -.14, 1.4, H, wood, M.WOOD); for (let i = 0; i < (big ? 2 : 3); i++) for (const [y0, y1] of [[.15, .85], [.98, 1.36]]) at(K, p + i * s + .09, p + (i + 1) * s - .09, -.15, -.12, y0, y1, mix(wood, [1, 1, 1], .05), M.WOOD); } }
  at(K, 2.35, 4.4, .02, .09, 2.93, 3.28, hex(0xa87445), M.WOOD); const P = Object.create(K); P.prism = (c, o, a, d, e) => flat(K, c, o, d, e); text(P, 3.38, 3.02, .17, 'KAVÁRNA TAM', .09, dk, 0);
  at(K, 5.55, 5.95, 0, .12, .5, 1.15, zn, M.SHEET); at(K, 5.78, 6, 0, .03, 2.7, 2.87, hex(0x9c2a26)); at(K, 5.78, 6, 0, .03, 2.52, 2.68, hex(0xc4c4c0));
  // oválný obraz modlící se postavy
  { const u = 4.62, h = 7.68; K.prism(ngon(u, h, .41, .58, 14), [ngon(u, h, .35, .51, 14)], 0, .07, t); flat(K, ngon(u, h, .36, .52, 14), [], .02, hex(0xa8875a)); const s = hex(0x2f4a48), k = hex(0xb58d70); flat(K, [[u - .15, h - .4], [u + .15, h - .4], [u + .09, h + .1], [u + .11, h + .18], [u + .05, h + .24], [u - .05, h + .24], [u - .11, h + .18], [u - .09, h + .1]], [], .035, s); flat(K, ngon(u, h + .3, .075, .095, 8), [], .03, hex(0x33241c)); flat(K, ngon(u, h + .3, .045, .06, 8), [], .04, k); flat(K, ngon(u, h + .08, .035, .06, 6), [], .045, k); flat(K, [[u - .22, h - .4], [u + .22, h - .4], [u + .14, h - .47], [u - .14, h - .47]], [], .035, hex(0x54422c)); }
  // boky, zadní štít, střecha a svod
  F(L, 0, L, -D); face(K, D, 6.4, [], O); F(0, -D, 0, 0); face(K, D, 6.4, [], O); F(L, -D, 0, -D); K.prism([[0, -1.5], [L, -1.5], [L, 6.4], [L / 2, 9.3], [0, 6.4]], [2, 4.3, 6.6].map(u => rect(u, 4.2, .9, 1.3)), -.24, 0, c, 0, t); for (const u of [2, 4.3, 6.6]) K.glass(u, 4.18, .94, 1.34, -.14, 5, u / 9, 2);
  F(L, -.3, 0, -.3); K.prism([[0, 6.2], [L, 6.2], ...top.map(p => [L - p[0], p[1]])], [], -.06, 0, c); F(0, 0, L, 0); saddle(K, 0, L, -D - .2, -.25, 6.42, 9.3, tile);
  for (const u of [-.02, L + .02]) { pipe(K, u, .16, 0, 6.3, zn); at(K, u - .16, u + .16, .03, .32, 6.2, 6.65, zn, M.SHEET); } K.box(2.9, 3.5, -8, -7.4, 8, 10.1, hex(0x8f6552), M.BRICK);
}

// ---------- Plachého 29: úzký vysoký dům se zchátralou secesní štukou
const P29 = {A: [67.9, 246.8], u: [.2655, .9641], box: [1.5, 6, -17, -11], at: [1, 3.5, 6.5], solid: []};
function plach29(K, z) {
  const F = site(K, P29, z), L = 7.15, E = 14.45, H = 19.3, D = 14.6, c = hex(0xbd9a6a), g = hex(0x9c8570), t = hex(0xb3a27c), r = hex(0x9a8464), sd = hex(0xada18d), bk = hex(0x8a4f3c), us = [1.45, 3.65, 5.88], O = {c, k: 0, rev: r, dp: -.28}; F(0, 0, L, 0);
  // přízemí s bosáží, vysoký vchod se světlíkem, dvě okna a sklepní otvory
  const lo = [{u: 1.33, y: 0, w: 1.42, h: 5.15, t: 3, m: 1}, {u: 3.62, y: 2.85, w: 1.18, h: 2.3}, {u: 5.95, y: 2.85, w: 1.18, h: 2.3}, {u: 3.65, y: .55, w: .85, h: .85, t: 3}, {u: 6, y: .55, w: .8, h: .85, t: 3}], hi = us.flatMap(u => [{u, y: 7, w: 1.06, h: 1.95}, {u, y: 10.8, w: 1.02, h: 1.7}, {u, y: 13.4, w: .62, h: .32, t: 3}]);
  face(K, L, 6.1, lo, {...O, c: g, dp: -.42}); K.prism([[0, 6.1], [L, 6.1], [L, E], [0, E]], hi.map(a => rect(a.u, a.y, a.w, a.h)), -.28, 0, c, 0, r); hi.forEach((a, i) => K.glass(a.u, a.y - .03, a.w + .06, a.h + .06, -.2, a.t ?? 5, i * .19 % 1, 2));
  for (let h = 2.05; h < 5.2; h += .44) for (const [a, b] of [[0, .6], [2.08, 3], [4.24, 5.32], [6.58, L]]) at(K, a, b, 0, .035, h, h + .4, mix(g, t, h > 3.6 ? .25 : .1)); at(K, 0, .56, 0, .06, 0, 1.75, g); at(K, 2.1, L, 0, .1, 1.62, 1.78, r); at(K, 2.1, L, 0, .05, 1.4, 1.6, bk, M.BRICK);
  for (const u of [3.62, 5.95]) { at(K, u - .82, u + .82, 0, .2, 2.68, 2.84, r); at(K, u - .55, u + .55, 0, .07, 2.05, 2.55, r); } for (const u of [.75, 1.9, 3.05, 4.2, 5.38, 6.55]) at(K, u - .13, u + .13, 0, .05, 5.45, 5.68, t);
  // odpadlá omítka vpravo: obnažené cihly
  flat(K, [[6.62, 2.9], [L, 2.7], [L, 5.4], [6.95, 5.3], [6.75, 4.6], [6.85, 4.1], [6.6, 3.7]], [], .045, bk, M.BRICK); flat(K, [[L - .22, 6.4], [L, 6.3], [L, 9.2], [L - .12, 8.4], [L - .28, 7.4]], [], .012, bk, M.BRICK); flat(K, [[0, 7.2], [.16, 7.5], [.12, 9.8], [.22, 11.4], [.1, 13.4], [0, 13.6]], [], .012, bk, M.BRICK);
  for (const [u, h, a, b] of [[2.55, 8.1, .3, .7], [4.75, 7.3, .35, .45], [4.8, 12.1, .22, .6], [2.6, 11.2, .2, .4], [4.72, 9.4, .28, .5], [2.5, 13.6, .4, .2]]) flat(K, ngon(u, h, a, b, 7, h).map(([x, y], i) => [u + (x - u) * (.7 + i * 37 % 10 * .04), y]), [], .012, mix(c, r, .6));
  // dvoukřídlé dveře
  { const u = 1.33, w = hex(0x5e2c1c); at(K, u - .71, u + .71, -.3, -.2, 3.2, 5.15, hex(0x343a38)); at(K, u - .71, u + .71, -.3, -.17, 0, 2.95, w, M.WOOD); at(K, u - .71, u + .71, -.3, -.1, 2.95, 3.2, w, M.WOOD); at(K, u - .04, u + .04, -.18, -.12, 0, 2.95, w, M.WOOD); at(K, u - .03, u + .03, -.3, -.14, 3.2, 5.15, w, M.WOOD); flat(K, rect(u, 3.2, 1.42, 1.95), [rect(u, 3.27, 1.26, 1.8)], -.15, w, M.WOOD); for (const e of [-.36, .36]) for (const [a, b] of [[.25, .95], [1.1, 2.3], [2.4, 2.8]]) at(K, u + e - .24, u + e + .24, -.17, -.13, a, b, mix(w, [1, 1, 1], .06), M.WOOD); }
  // římsy
  bands(K, 0, L, [[6.1, 6.22, .1], [6.22, 6.34, .2], [E - .5, E - .32, .1], [E - .32, E - .1, .25], [E - .1, E + .05, .42]], t); at(K, -.05, L + .05, .3, .52, E + .02, E + .14, zn, M.SHEET);
  for (const u of us) {
    // první patro: rozšířená šambrána s volutami, pole s úponky pod i nad oknem, římsa
    trim(K, {u, y: 7, w: 1.06, h: 1.95}, t, {f: .19, sill: 0}); at(K, u - .95, u + .95, 0, .24, 6.84, 6.98, r); at(K, u - .72, u + .72, 0, .04, 6.38, 6.8, r); at(K, u - .66, u + .66, 0, .05, 9.24, 9.6, r); for (const e of [-1, 1]) { rel(K, ngon(u + e * .82, 7.14, .14, .14, 8), [u + e * .82, 7.14], 0, .12, t); rel(K, [[u + e * .72, 7.2], [u + e * .95, 7.2], [u + e * .8, 7.7], [u + e * .72, 7.7]], [u + e * .8, 7.35], 0, .08, t); }
    for (const h of [6.59, 9.42]) for (const e of [-1, 1]) { leaf(K, u, h, e > 0 ? .3 : Math.PI - .3, .34, .15, t, .05); leaf(K, u + e * .3, h + .06, e > 0 ? -.4 : Math.PI + .4, .3, .14, t, .05); bloom(K, u + e * .5, h + .04, .08, t, .05); }
    at(K, u - .82, u + .82, 0, .26, 9.62, 9.74, r); at(K, u - .72, u + .72, 0, .16, 9.52, 9.62, t);
    // medailon v poli pod oknem druhého patra
    at(K, u - .5, u + .5, 0, .05, 9.76, 10.5, r); K.prism(ngon(u, 10.18, .24, .24, 12), [ngon(u, 10.18, .16, .16, 12)], .05, .13, t); rel(K, ngon(u, 10.18, .15), [u, 10.18], .05, .08, t); for (const e of [-1, 1]) { leaf(K, u + e * .2, 10.3, e > 0 ? .5 : Math.PI - .5, .3, .16, t, .05); leaf(K, u + e * .22, 10.1, e > 0 ? -.7 : Math.PI + .7, .28, .15, t, .05); at(K, u + e * .7 - .13, u + e * .7 + .13, 0, .09, 10.2, 10.5, t); at(K, u + e * .7 - .09, u + e * .7 + .09, 0, .05, 10.04, 10.2, t); } leaf(K, u, 9.98, -Math.PI / 2, .2, .2, t, .05);
    // druhé patro: pilastry s perlami, nadokenní pole s rýhami a listím
    at(K, u - .92, u + .92, 0, .24, 10.62, 10.76, r);
    for (const e of [-1, 1]) { const x = u + e * .66; at(K, x - .12, x + .12, 0, .07, 10.76, 12.62, t); for (let i = 0; i < 8; i++) at(K, x - .05, x + .05, .07, .11, 10.9 + i * .2 + (i > 3 ? .12 : 0), 11.01 + i * .2 + (i > 3 ? .12 : 0), r); at(K, x - .16, x + .16, 0, .12, 11.62, 11.76, t); at(K, x - .16, x + .16, 0, .14, 12.62, 12.76, t); leaf(K, x - e * .02, 12.78, e > 0 ? 2 : 1.1, .34, .2, r, .02); leaf(K, x - e * .1, 12.9, e > 0 ? 2.8 : .3, .28, .18, r, .04); }
    at(K, u - .55, u + .55, 0, .06, 12.5, 12.66, t); at(K, u - .38, u + .38, 0, .1, 12.72, 13.1, t); for (let i = -3; i <= 3; i++) at(K, u + i * .095 - .025, u + i * .095 + .025, .1, .13, 12.78, 13.02, r); at(K, u - .44, u + .44, 0, .15, 13.1, 13.17, t);
    K.prism(rect(u, 13.28, .86, .56), [rect(u, 13.4, .62, .32)], 0, .06, t);
  }
  for (const a of [...lo.slice(1, 3), ...hi.filter(a => a.t != 3)]) { const f = hex(a.y < 5 ? 0x3a332d : 0x9b9485), q = a.y + a.h * .68; flat(K, rect(a.u, a.y, a.w, a.h), [rect(a.u, a.y + .06, a.w - .12, a.h - .12)], -.16, f, M.WOOD); at(K, a.u - a.w / 2, a.u + a.w / 2, -.26, -.14, q - .04, q + .05, f, M.WOOD); at(K, a.u - .04, a.u + .04, -.26, -.14, a.y, q, f, M.WOOD); }
  at(K, .2, .5, 0, .04, 3.05, 3.2, hex(0x9c2a26)); at(K, .2, .5, 0, .04, 2.83, 3, hex(0xc4c4c0)); pipe(K, L + .02, .16, 0, E - .3, zn);
  // holé štítové zdi s cihelným komínem, sedlová střecha podél ulice, dvorní křídlo
  for (const [a, b, m] of [[[L, 0], [L, -D], 1], [[0, -D], [0, 0], 0]]) { F(...a, ...b); K.prism([[0, -1.5], [D, -1.5], [D, E], [D / 2, H], [0, E]], [], -.3, 0, sd, 0); K.box(D / 2 - .1 - .35, D / 2 - .1 + .35, -.35, .14, 6, H + .9, bk, M.BRICK); }
  F(L, -D, 0, -D); face(K, L, E, [], {c: sd, k: 0}); F(0, 0, L, 0); const ro = hex(0x4f4a47);
  slope(K, [[-.05, .45, E], [L + .05, .45, E], [L + .05, -D / 2, H + .12], [-.05, -D / 2, H + .12]], ro, M.SLATE); slope(K, [[-.05, -D - .4, E], [L + .05, -D - .4, E], [L + .05, -D / 2, H + .12], [-.05, -D / 2, H + .12]], ro, M.SLATE);
  const Q = [[L, -D], [L, -28], [0, -28], [0, -D]]; along(F, Q, (l, i) => face(K, l, 14.4, i == 1 ? [2, 5].flatMap(u => [5, 11.6].map(y => ({u, y, w: 1, h: 1.6}))) : [], {c: sd, k: 0})); F(0, 0, L, 0); hip(K, [-.2, L + .2, -28.3, -D], 14.4, 16.8, ro, M.SLATE, .6);
  K.limb([4.6, -7.2, H], [4.6, -7.2, H + 3], .03, .02, dk, 8, 4); for (const [h, w] of [[1.6, .9], [2.2, .7], [2.8, .8]]) K.box(4.6 - w, 4.6 + w, -7.22, -7.18, H + h, H + h + .03, dk, 8);
}

// ---------- Plachého 6: okrový dům se slunečnicovým vlysem; dolní dvě podlaží jsou odhad
const P6 = {A: [50.2, 104.4], u: [-.1718, -.9851], box: [6, 14, -6, -2], at: [2, 10, 18], solid: []};
function plach6(K, z) {
  const F = site(K, P6, z), L = 19.75, E = 14.35, D = 7, c = hex(0xc6953c), t = hex(0xc8b897), r = hex(0xad8a6c), O = {c, k: 0, rev: t, dp: -.3}, n = 7, p = L / n, us = Array.from({length: n}, (_, i) => (i + .5) * p); F(0, 0, L, 0);
  const q = us.flatMap((u, i) => [i == 3 ? {u, y: 0, w: 1.7, h: 2.9, t: 2} : {u, y: 1, w: 1.15, h: 1.8}, {u, y: 4.15, w: 1.12, h: 1.75}, {u, y: 7.05, w: 1.15, h: 1.95}, {u, y: 10.35, w: 1.12, h: 2.02, r: .52}]); face(K, L, E, q, O);
  at(K, 0, us[3] - 1, 0, .07, -1, .7, hex(0x8d8578), M.STONE); at(K, us[3] + 1, L, 0, .07, -1, .7, hex(0x8d8578), M.STONE); bands(K, 0, L, [[3.4, 3.55, .08], [3.55, 3.68, .16]], t);
  // velká vyžlabená korunní římsa s okapem
  bands(K, 0, L, [[13.42, 13.52, .08], [13.52, 13.72, .16], [13.72, 13.95, .26], [13.95, 14.18, .42], [14.18, E + .02, .56]], t); at(K, -.05, L + .05, .5, .72, E - .06, E + .1, hex(0x5a5350), M.SHEET);
  us.forEach((u, i) => {
    for (const a of q.slice(i * 4, i * 4 + 2)) { const e = a.w / 2, f = .18; flat(K, [[a.u - e - f, a.y], [a.u - e, a.y], [a.u - e, a.y + a.h], [a.u + e, a.y + a.h], [a.u + e, a.y], [a.u + e + f, a.y], [a.u + e + f, a.y + a.h + f], [a.u - e - f, a.y + a.h + f]], [], .05, t); if (a.y > .5) at(K, a.u - e - .22, a.u + e + .22, 0, .18, a.y - .15, a.y, t); } const a = q[i * 4 + 2], b = q[i * 4 + 3], y = a.y + a.h, s = i % 2;
    trim(K, a, t, {f: .3, sill: 1});
    if (s) { // reliéf s košem květin: stupňovitý obrys, mušle, stonky a listy
      K.prism([[u - .98, y + .22], [u + .98, y + .22], [u + .98, y + .5], [u + .72, y + .54], [u + .62, y + .86], [u + .3, y + .98], [u - .3, y + .98], [u - .62, y + .86], [u - .72, y + .54], [u - .98, y + .5]], [], 0, .12, r); rel(K, Array.from({length: 9}, (_, j) => [u - Math.cos(j / 8 * Math.PI) * .3, y + .5 - Math.sin(j / 8 * Math.PI) * .22]), [u, y + .42], .12, .14, t);
      for (const e of [-1, 1]) { for (const [x, h, g, l] of [[.12, .52, 1.2, .36], [.22, .5, .6, .4], [.4, .36, .15, .45]]) leaf(K, u + e * x, y + h, e > 0 ? g : Math.PI - g, l, .15, mix(r, t, .35), .12); for (const [x, h, R] of [[.2, .84, .11], [.52, .7, .12]]) bloom(K, u + e * x, y + h, R, mix(r, t, .2), .12); }
    } else { // rovné pole se štítkem a věnci pod plechovanou římsou
      at(K, u - .87, u + .87, 0, .1, y + .3, y + .86, r); rel(K, [[u - .2, y + .74], [u + .2, y + .74], [u + .18, y + .48], [u, y + .38], [u - .18, y + .48]], [u, y + .6], .1, .1, t); for (const e of [-1, 1]) { K.prism(ngon(u + e * .52, y + .58, .19, .16, 10), [ngon(u + e * .52, y + .58, .12, .1, 10)], .1, .17, mix(r, t, .3)); leaf(K, u + e * .7, y + .52, e > 0 ? 1 : Math.PI - 1, .24, .12, t, .1); bloom(K, u + e * .3, y + .68, .07, t, .1); }
      for (const [h0, h1, d] of [[.86, .94, .14], [.94, 1.06, .26], [1.06, 1.12, .38]]) at(K, u - .87 - d, u + .87 + d, 0, d, y + h0, y + h1, d > .3 ? hex(0x665b54) : t);
    }
    // obloukové okno: profilovaná šambrána, podokenní římsa s girlandou, klenák se štítem
    { const g = (e, n = 9) => [[u - .56 - e, b.y], ...Array.from({length: n}, (_, j) => { const a = Math.PI * (1 - j / (n - 1)); return [u + Math.cos(a) * (.56 + e), b.y + 1.5 + Math.sin(a) * (.52 + e)]; }), [u + .56 + e, b.y]]; K.prism([...g(.17), ...g(0).reverse()], [], 0, .12, t); flat(K, [...g(.29), ...g(.17).reverse()], [], .06, t); }
    for (const [h0, h1, d] of [[-.34, -.24, .1], [-.24, -.06, .22], [-.06, 0, .34]]) at(K, u - .82 - d, u + .82 + d, 0, d, b.y + h0, b.y + h1, d > .3 ? hex(0x665b54) : t); for (let j = -2; j <= 2; j++) rel(K, [[u + j * .32 - .18, b.y - .34], [u + j * .32 + .18, b.y - .34], [u + j * .32, b.y - .5 - (j ? .02 : .1)]], [u + j * .32, b.y - .4], .02, .1, r);
    const h = b.y + b.h; K.prism([[u - .15, h - .1], [u + .15, h - .1], [u + .27, h + .55], [u - .27, h + .55]], [], 0, .27, t); at(K, u - .32, u + .32, 0, .33, h + .55, h + .64, t); rel(K, ngon(u, h + .25, .15, .22, 6, Math.PI / 6), [u, h + .25], .27, .08, r); for (const e of [-1, 0, 1]) leaf(K, u + e * .15, h + .64, Math.PI / 2 - e * .4, .24, .18, t, .22);
    // slunečnice ve cviklech mezi okny
    if (i < n - 1) { const m = u + p / 2, y0 = 11.92, S = mix(r, t, .15); at(K, u + .86, u + p - .86, 0, .09, 11.62, 11.72, t);
      for (const e of [-1, 1]) { const P = (x, h) => [m + e * x, y0 + h]; stem(K, [P(.08, -.12), P(.2, .3), P(.42, .62), P(.74, .84), P(1.05, 1.2)], S); stem(K, [P(.2, .3), P(.12, .75), P(.2, 1.22)], S); stem(K, [P(.42, .62), P(.5, .95), P(.62, 1.24)], S); for (const [x, h, R] of [[.2, 1.24, .11], [.62, 1.26, .11], [1.02, 1.22, .1], [.36, .92, .1]]) bloom(K, ...P(x, h), R, S); for (const [x, h, g, l] of [[.12, 0, -.5, .36], [.18, .25, .1, .4], [.18, .3, 2.6, .28], [.42, .62, -.6, .36], [.5, .9, .2, .3], [.74, .84, -.5, .3]]) leaf(K, ...P(x, h), e > 0 ? g : Math.PI - g, l * 1.25, .26, S); } }
  });
  // boky, dvorní strana a střecha podél ulice
  F(L, 0, L, -D); face(K, D, E, [], O); F(0, -D, 0, 0); face(K, D, E, [], O); F(L, -D, 0, -D); face(K, L, E, [us[1], us[5]].flatMap(u => [1.2, 4.3, 7.4, 10.5].map(y => ({u, y, w: 1.05, h: 1.6}))), O); F(0, 0, L, 0); const H = 17;
  slope(K, [[0, .6, E], [L, .6, E], [L, -D / 2, H], [0, -D / 2, H]], tile, M.TILE); slope(K, [[0, -D - .4, E], [L, -D - .4, E], [L, -D / 2, H], [0, -D / 2, H]], tile, M.TILE); at(K, 0, L, -D / 2 - .11, -D / 2 + .11, H - .06, H + .08, mix(tile, [0, 0, 0], .12)); for (const u of [0, L]) K.tri(K.w(u, 0, E), K.w(u, -D, E), K.w(u, -D / 2, H - .04), K.n(u ? 1 : -1, 0, 0), c, 0);
  K.box(5, 5.7, -4.6, -4, 15.5, 18, hex(0x8a5a48), M.BRICK); K.box(14, 14.7, -4.6, -4, 15.5, 18, hex(0x8a5a48), M.BRICK); pipe(K, .15, .14, 0, 13.5, zn); pipe(K, L - .15, .14, 0, 13.5, zn);
}

export default [[C24, ceska24], [C2, ceska2], [P29, plach29], [P6, plach6]];
