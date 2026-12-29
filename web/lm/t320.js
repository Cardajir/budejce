// Kendeho vila, nárožní dům s Cuba Barem v Nové ulici a oprýskaný nárožní dům Otakarova a Riegrova
import {M, hex, mix, arch, face, trim, slope} from '../kit.js';

// plochy střech v souřadnicích města: body [x, y, výška]; under = i podhled přesahu
const world = (K, z) => K.frame(0, 0, 1, 0, z), P = q => q.map(([x, y, h]) => [x, -y, h]);
const roof = (K, q, c, k = M.TILE) => slope(K, P(q), c, k);
const under = (K, q, c) => { const p = P(q).map(([u, d, h]) => K.w(u, d, h - .1)); K.quad(p[0], p[1], p[2], p[3], K.n(0, 0, -1), c); };
// svislé prkno pod hranou střechy z a do b, n = kam se dívá
const fascia = (K, a, b, n, c, h = .2) => { const [p, q] = P([a, b]); K.quad(K.w(p[0], p[1], p[2] - h), K.w(q[0], q[1], q[2] - h), K.w(...q), K.w(...p), K.n(n[0], -n[1], 0), c); };
// ozdoba na zdi bez zadní a spodní strany, mělká a vysoko položená i bez horní (z ulice není vidět)
const bx = (K, u0, u1, d, h0, h1, c, k = 0, d0 = 0) => { if (h1 < 2.2 || d - d0 > .12) return K.box(u0, u1, d0, d, h0, h1, c, k, false); const w = (u, e, h) => K.w(u, e, h); K.quad(w(u0, d, h0), w(u1, d, h0), w(u1, d, h1), w(u0, d, h1), K.n(0, 1, 0), c, k); if (d - d0 > .035) for (const [u, e] of [[u0, -1], [u1, 1]]) K.quad(w(u, d0, h0), w(u, d, h0), w(u, d, h1), w(u, d0, h1), K.n(e, 0, 0), c, k); };
// zeď s okny, bílé rámy: náhoda skla se posune na nejbližší hodnotu, která ve shaderu dá bílou
const h1 = (x, y) => { x = (x * 123.34) % 1; y = (y * 456.21) % 1; const d = x * (x + 45.32) + y * (y + 45.32); return ((x + d) * (y + d)) % 1; };
const white = s => { let i = s * 255 | 0; while (h1(i, 7.7) > .47 || h1(i, 7.7) < .03) i = (i + 7) % 255; return (i + .5) / 255; };
const pale = (K, l, H, ws, o) => face({prism: (...a) => K.prism(...a), glass: (u, y, w, h, d, t, s, m) => K.glass(u, y, w, h, d, t, white(s), m)}, l, H, ws, o);
// klenák: dole užší
const key = (K, u, h0, h1, w, c, d = .1) => K.prism([[u - w * .36, h0], [u + w * .36, h0], [u + w * .5, h1], [u - w * .5, h1]], [], 0, d, c);

const KV = {A: [394.8, 213.3], u: [1, 0], box: [5, 14, 3, 12], at: [1, 8, 15], solid: []};
function kende(K, z) {
  const c = hex(0x9a8a6e), w = hex(0xb7a686), t = hex(0x86775c), br = hex(0x86604e), so = hex(0xaaa497), rf = hex(0x6a4838), wd = hex(0x4a3c33), dk = hex(0x3a3531), gu = hex(0x8d9092), O = {c, k: 0, rev: t}, p = 1.95, E = 6.1, R = 11.15, F = (a, b, e, f) => K.frame(a, b, e, f, z);
  const base = (l, col, k = 0, u0 = 0) => bx(K, u0, l, .05, -1.5, p, col, k);
  // severní zeď, tři velké tabule vedle sebe
  F(403.8, 213.3, 394.8, 213.3); { const q = [1.8, 6.6].map(u => ({u, y: 2.85, w: 1.55, h: 2.1, t: 0, m: 2})), s = q.map(a => ({u: a.u, y: .6, w: .7, h: .8, t: 3, m: 1})); pale(K, 9, E, q, {...O, h0: p}); pale(K, 9, p, s, {c: br, k: M.BRICK, dp: -.2});
    for (const a of q) { bx(K, a.u - 1, a.u + 1, .16, a.y - .14, a.y, t); bx(K, a.u - .8, a.u + .8, .04, a.y - .5, a.y - .24, t); for (const e of [-1, 1]) bx(K, a.u + e * .92 - .13, a.u + e * .92 + .13, .035, a.y, a.y + 2.35, t); bx(K, a.u - 1.05, a.u + 1.05, .035, a.y + 2.1, a.y + 2.35, t); for (let i = -2; i <= 2; i++) bx(K, a.u + i * .24 - .07, a.u + i * .24 + .07, .05, a.y + 2.42, a.y + 2.62, t); } bx(K, 0, 9, .07, p - .06, p + .06, t); }
  // západní štít bez oken, červený svod
  const G = [[0, -1.5], [13.4, -1.5], [13.4, E], [6.7, R], [0, E]];
  F(394.8, 213.3, 394.8, 199.9); K.prism(G, [], -.3, 0, w); base(13.4, so); bx(K, 0, .45, .04, p, E, c); K.box(.17, .27, .05, .15, 1.6, 4.9, hex(0x5a2a25), M.SHEET); K.limb([.22, .11, 4.9], [-.45, .11, 5.6], .06, .06, gu, M.SHEET, 5);
  F(413, 199.9, 413, 213.3); pale(K, 13.4, E, [2.5, 5.2].map(u => ({u, y: 2.85, w: 1.3, h: 2, t: 0})), O); K.prism([[0, E], [13.4, E], [6.7, R]], [], -.3, 0, c); base(7.2, so);
  // jižní strana s vyšším příčným křídlem a arkýřem (odhad podle střechy a obrysu)
  F(394.8, 199.9, 413, 199.9); { pale(K, 18.2, E, [1.3, 4, 13, 15.8].map(u => ({u, y: 2.85, w: 1.3, h: 2, t: 0})), O); K.prism([[2.1, E], [12.7, E], [12.7, 8.5], [7.4, 12.7], [2.1, 8.5]], [], -.3, 0, c); for (const u of [5.4, 9.4]) { K.glass(u, 7, 1.1, 1.7, .03, 0, white(u / 12), 2); trim(K, {u, y: 7, w: 1.1, h: 1.7}, t, {f: .14}); } base(18.2, so); }
  for (const [x, s] of [[396.9, 1], [407.5, 0]]) { s ? F(x, 203.2, x, 199.9) : F(x, 199.9, x, 203.2); const a = s ? 3.3 : 0; K.prism([[a, E - .1], [a, 8.5], [3.3 - a, 8.5]], [], -.2, 0, c); }
  for (const q of [[401.1, 199.9, 401.1, 195.1], [401.1, 195.1, 404.65, 195.1], [404.65, 195.1, 404.65, 199.9]]) { const l = F(...q); pale(K, l, 5, l < 4 ? [{u: l / 2, y: 2.6, w: 2, h: 1.8, t: 0, m: 2}] : [], O); base(l, so); }
  // nízký přístavek na východě
  F(416.1, 214.5, 411.6, 214.5); K.prism([[0, -1.5], [4.5, -1.5], [4.5, 7], [0, 5.6]], [], -.3, 0, w); F(411.6, 214.5, 411.6, 213.3); pale(K, 1.2, 7, [], O); F(413, 207.1, 416.1, 207.1); K.prism([[0, -1.5], [3.1, -1.5], [3.1, 5.6], [0, 6.6]], [], -.3, 0, c); F(416.1, 207.1, 416.1, 214.5); pale(K, 7.4, 5.6, [2, 5.4].map(u => ({u, y: 2.6, w: 1, h: 1.6, t: 0})), O);
  // schodišťová věž: štít na sever, nižší pás na západě, pod ním otevřený průchod
  F(408.7, 216.4, 403.8, 216.4); { const u = 2.45, a = {u, y: 2.8, w: .8, h: 1.75, t: 0, m: 2}, b = {u, y: 5.7, w: .75, h: 1.45, r: .25, t: 0, m: 2};
    const q = [a, b, {u: 4.35, y: 6.1, w: .24, h: 1.1, t: 3, m: 0}, {u, y: .5, w: .85, h: .95, t: 3, m: 1}]; K.prism([[0, -1.5], [4.9, -1.5], [4.9, 7.6], [3.8, 8.2], [3.8, 8.6], [2.2, 9.5], [0, 8.25]], q.map(s => s.r ? arch(s.u, s.y, s.w, s.h - s.r, s.r, 8) : [[s.u - s.w / 2, s.y], [s.u + s.w / 2, s.y], [s.u + s.w / 2, s.y + s.h], [s.u - s.w / 2, s.y + s.h]]), -.32, 0, c, 0, t);
    q.forEach((s, i) => K.glass(s.u, s.y - .04, s.w + .08, s.h + .08, -.22, s.t, white(i * .23 + .1), s.m)); trim(K, a, mix(t, w, .5), {f: .16}); trim(K, b, t, {f: .12}); for (const x of [0, 4.62]) bx(K, x, x + .28, .05, p, 7.5, t); bx(K, 0, 4.9, .07, p - .08, p + .06, t); K.prism([[u - .4, 4.75], [u + .4, 4.75], [u + .25, 5.05], [u - .25, 5.05]], [], 0, .06, w); }
  F(403.8, 216.4, 403.8, 213.3); K.prism([[0, -1.5], [.75, -1.5], [.75, 1.85], [3.1, 1.85], [3.1, 7.6], [0, 7.6]], [], -.35, 0, w); K.box(0, .75, 0, .05, -1.5, p, so, 0, false); F(408.7, 213.3, 403.8, 213.3); K.box(0, 4.9, -.2, 0, -1.5, p, br, M.BRICK); F(405.6, 216.4, 405.6, 213.3); K.box(0, 3.1, -.1, 0, -1.5, p, dk);
  F(408.7, 213.3, 408.7, 216.4); pale(K, 3.1, 8.3, [], O);
  // střechy
  world(K, z); for (const [y, a] of [[213.85, 213.3], [199.35, 199.9]]) { const s = y > 206 ? 1 : -1, q = [[394.72, y, 5.69], [413.35, y, 5.69], [413.35, 206.6, R], [394.72, 206.6, R]]; roof(K, q, rf); under(K, [q[0], q[1], [413.35, a, E], [394.72, a, E]], wd); fascia(K, q[0], q[1], [0, s], gu, .13); for (const [i, j, e] of [[0, 3, -1], [1, 2, 1]]) fascia(K, q[i], q[j], [e, 0], rf, .2); }
  { const a = [402.2, 199.35, 12.8], b = [402.2, 204.3, 12.8]; for (const e of [-1, 1]) { const x = 402.2 + e * 5.75; roof(K, [a, b, [402.2 + e * 5.3, 208.3, 8.5], [x, 204.4, 8.14], [x, 199.35, 8.14]], rf); fascia(K, a, [x, 199.35, 8.14], [0, -1], wd); } roof(K, [b, [396.9, 208.3, 8.5], [407.5, 208.3, 8.5]], rf); }
  roof(K, [[411.4, 214.85, 7.15], [416.5, 214.85, 5.45], [416.5, 206.9, 5.45], [411.4, 206.9, 7.15]], rf); fascia(K, [411.4, 214.85, 7.15], [416.5, 214.85, 5.45], [0, 1], wd);
  { const m = [402.88, 197.4, 6.7], n = [402.88, 199.9, 6.7], a = [400.7, 194.7, 4.95], b = [405.05, 194.7, 4.95]; roof(K, [a, b, m], rf); roof(K, [a, m, n, [400.7, 199.9, 4.95]], rf); roof(K, [b, m, n, [405.05, 199.9, 4.95]], rf); }
  { const Y = 217.05, y = 208.8, r = [406.5, Y, 9.66], s = [406.5, y, 9.66], e0 = [409.35, Y, 8.03], w0 = [404.75, Y, 8.66]; roof(K, [r, s, [409.35, y, 8.03], e0], rf); roof(K, [r, s, [404.75, y, 8.66], w0], rf); under(K, [r, [406.5, 216.4, 9.66], [409.35, 216.4, 8.03], e0], wd); under(K, [r, [406.5, 216.4, 9.66], [404.75, 216.4, 8.66], w0], wd); fascia(K, r, e0, [0, 1], rf); fascia(K, r, w0, [0, 1], rf); fascia(K, e0, [409.35, y, 8.03], [1, 0], gu, .13);
    const i = [404.95, Y - .55, 8.32], j = [404.95, 209.8, 8.32], k = [403.2, 209.8, 7.32], l = [403.2, Y - .1, 7.32], n = [404.95, Y - .1, 7.32]; roof(K, [i, j, k, l], rf); roof(K, [i, l, n], rf); fascia(K, l, k, [-1, 0], gu, .14); fascia(K, l, n, [0, 1], gu, .14); under(K, [l, k, [403.8, 209.8, 7.34], [403.8, Y - .1, 7.34]], wd); under(K, [l, n, [404.95, 216.4, 7.34], [403.2, 216.4, 7.34]], wd); fascia(K, [404.74, Y - .4, 8.62], [404.74, y, 8.62], [-1, 0], hex(0xc0c0bd), .4); }
  // cihlový komín, střešní okna, antény
  K.box(399.5, 400.5, -208.4, -207.4, 9, 12.7, hex(0xa3795a), M.BRICK); K.box(399.42, 400.58, -208.48, -207.32, 12.7, 12.85, so); K.lathe(400, -207.9, 12.85, [[.13, 0], [.13, .35], [0, .36]], 6, gu, M.SHEET); K.box(405.5, 405.62, -211.2, -211.08, 9, 9.9, gu, M.SHEET);
  for (const [x, y] of [[397.4, 210.3], [402.4, 211.2]]) { const h = v => R - (v - 206.6) * .753 + .07; roof(K, [[x - .4, y + .5, h(y + .5)], [x + .4, y + .5, h(y + .5)], [x + .4, y - .5, h(y - .5)], [x - .4, y - .5, h(y - .5)]], hex(0x9aa4ad), M.SHEET); }
  for (const [x, h] of [[401.2, 14.6], [404.9, 13]]) K.box(x - .02, x + .02, -207, -206.96, 10.8, h, dk, M.SHEET);
}

// tahy písmen na svislém praporu: [x0, y0, x1, y1] v jednotkovém poli
const L = {B: [[0, 0, 0, 1], [0, 0, .8, 0], [0, .52, .8, .52], [0, 1, .75, 1], [.9, .1, .9, .42], [.85, .62, .85, .9]], A: [[0, 0, .5, 1], [.5, 1, 1, 0], [.22, .35, .78, .35]], R: [[0, 0, 0, 1], [0, 1, .8, 1], [0, .48, .8, .48], [.9, .58, .9, .9], [.4, .48, 1, 0]], '&': [[.9, 0, .2, .75], [.2, .75, .45, 1], [.45, 1, .7, .75], [.7, .75, .05, .3], [.05, .3, .4, 0], [.4, 0, .95, .45]], H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, .5, 1, .5]], O: [[0, .1, 0, .9], [1, .1, 1, .9], [.1, 0, .9, 0], [.1, 1, .9, 1]], S: [[0, 0, .9, 0], [1, .05, 1, .45], [.1, .5, .9, .5], [0, .55, 0, .95], [.1, 1, 1, 1]], T: [[.5, 0, .5, 1], [0, 1, 1, 1]], E: [[0, 0, 0, 1], [0, 0, .9, 0], [0, .5, .8, .5], [0, 1, .9, 1]], L: [[0, 0, 0, 1], [0, 0, .9, 0]]};
function upText(K, str, u, h, s, step, d, c) { const w = step * .68, e = s * .085; [...str].forEach((ch, i) => { for (const [a, b, x, y] of L[ch] ?? []) { const p = [u - b * s, h + i * step + a * w], q = [u - y * s, h + i * step + x * w], l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = (q[0] - p[0]) / l * e, n = (q[1] - p[1]) / l * e; K.quad(K.w(p[0] - m - n, d, p[1] - n + m), K.w(q[0] + m - n, d, q[1] + n + m), K.w(q[0] + m + n, d, q[1] + n - m), K.w(p[0] - m + n, d, p[1] - n - m), K.n(0, 1, 0), c); } }); }

const CB = {A: [432.7, 307.3], u: [-.9996, .0282], box: [3, 11, -11, -3], at: [2, 7, 12], solid: []};
function cuba(K, z) {
  const c = hex(0xd0a546), t = hex(0xc6c4bd), g = hex(0x7a7370), br = hex(0x3c2219), dk = hex(0x46403c), rf = hex(0x91523c), E = 13.7, O = {c, rev: t}, F = (a, b, e, f) => K.frame(a, b, e, f, z);
  // jeden úsek průčelí délky l: osy u, přízemí go = otvor v ose
  const part = (l, us, go, {br: bk = [], e0 = 0, e1 = 0, w = 1.15, odh = 0} = {}) => {
    const a = us.map(u => ({u, y: 5.3, w, h: 2.1, t: 0, m: 2})), b = us.map(u => ({u, y: 9.2, w, h: 2.1, t: 0, m: 2})), s = us.map(u => ({u, y: 12.55, w: .75, h: .6, t: 3, m: 1})); pale(K, l, E, [...go, ...a, ...b, ...s], O);
    // sokl a pásy bosáže, přerušené v otvorech
    const cut = (y0, y1, o = 0) => { const h = go.filter(q => q.y < y1 && q.y + q.h > y0).sort((p, q) => p.u - q.u), r = []; let x = 0; for (const q of h) { r.push([x, q.u - q.w / 2 - o]); x = q.u + q.w / 2 + o; } r.push([x, l]); return r.filter(q => q[1] - q[0] > .08); };
    for (const [x, y] of cut(-1, .85)) bx(K, x, y, .1, -1.5, .88, g, M.STONE); for (const [x, y] of cut(.88, 1)) bx(K, x, y, .14, .88, 1.02, t); for (let i = 0; i < 4; i++) for (const [x, y] of cut(1.2 + i * .74, 1.55 + i * .74, .24)) bx(K, x - (x ? 0 : e0), y + (y == l ? e1 : 0), .07, 1.14 + i * .74, 1.52 + i * .74, c);
    for (const q of go) { const y = q.y + q.h; for (const e of [-1, 1]) bx(K, q.u + e * (q.w / 2 + .1) - .1, q.u + e * (q.w / 2 + .1) + .1, .05, Math.max(q.y, .9), y + .1, t); key(K, q.u, y, 4.35, .55, t, .1); if (q.y > 1) { bx(K, q.u - .9, q.u + .9, .2, q.y - .14, q.y, dk); for (const e of [-.62, .62]) bx(K, q.u + e - .09, q.u + e + .09, .1, 1.02, q.y - .14, t); } }
    // okna: nárožní kvádry v šambránách, trojúhelníky v prvním a klenáky ve druhém patře
    a.forEach((q, i) => [q, b[i]].forEach((q, n) => { const y = q.y + q.h, h = w / 2; for (const e of [-1, 1]) { bx(K, q.u + e * (h + .1) - .1, q.u + e * (h + .1) + .1, .07, q.y, y + (n ? .5 : .55), t); for (const v of odh ? [.12, 1.72] : [.12, .92, 1.72]) bx(K, q.u + e * (h + .17) - .17, q.u + e * (h + .17) + .17, .1, q.y + v, q.y + v + .4, t); }
      bx(K, q.u - h, q.u + h, .06, y, y + .1, t); if (n) { for (const v of [-.36, 0, .36]) key(K, q.u + v, y + .1, y + .52, .24, t, .1); K.box(q.u - h - .45, q.u + h + .45, 0, .26, y + .52, y + .68, t); K.box(q.u - h - .4, q.u + h + .4, 0, .22, q.y - .17, q.y - .02, t); }
      else { key(K, q.u, y + .06, y + .56, .32, t, .13); K.box(q.u - h - .42, q.u + h + .42, 0, .3, y + .55, y + .68, t); K.prism([[q.u - h - .42, y + .68], [q.u + h + .42, y + .68], [q.u, y + 1.36]], [[[q.u - h * .75, y + .78], [q.u + h * .75, y + .78], [q.u, y + 1.16]]], .02, .32, t); bx(K, q.u - h * .75, q.u + h * .75, .1, y + .7, y + 1.15, t); } }));
    if (!odh) for (const q of s) trim(K, q, t, {f: .12, sill: 0});
    K.box(-e0, l + e1, 0, .16, 4.35, 4.6, t); K.box(-e0, l + e1, 0, .14, 5.05, 5.2, t); K.box(-e0, l + e1, 0, .12, 12.22, 12.36, t);
    for (const u of bk) { K.box(u - .12, u + .12, 0, .46, 12.95, 13.4, t); bx(K, u - .1, u + .1, .2, 12.3, 12.95, t); }
    const n = odh ? 0 : Math.round(l / .5); for (let i = 0; i < n; i++) bx(K, (i + .28) * l / n, (i + .72) * l / n, .1, 13.24, 13.36, t);
    K.box(-e0, l + e1, -.1, .3, 13.4, 13.6, t); K.box(-e0, l + e1, -.3, .55, 13.6, 13.86, t); K.box(-e0, l + e1, -.3, .66, 13.86, 13.98, t);
  };
  // Nová ulice: vlevo osa u nároží, uprostřed rizalit, vpravo vchod
  const x0 = 432.7, N = (u, d = 0) => [x0 - .9996 * u + .0282 * d, 307.3 + .0282 * u + .9996 * d], R = .28, H = (a, b, d) => F(...N(a, d), ...N(b, d));
  H(1.4, 4.5, 0); part(3.1, [1.65], [{u: 1.65, y: .3, w: 1.25, h: 3.4, t: 5, m: 2}], {br: [.95, 2.35]}); bx(K, 1.05, 2.25, -.12, 2.75, 3.66, br, 0, -.2);
  H(4.5, 9.65, R); part(5.15, [2.5], [{u: 2.5, y: 1.6, w: 1.25, h: 2.1, t: 5, m: 2}], {br: [.2, 1.7, 3.3, 4.95]}); bx(K, 1.9, 3.1, -.12, 2.95, 3.66, br, 0, -.2); for (const v of [2.15, 2.85]) bx(K, v - .14, v + .14, -.1, 3.2, 3.55, t, 0, -.12); K.box(2.15, 2.85, .1, .12, .15, .65, br, M.WOOD);
  for (const [u, s] of [[4.5, 1], [9.65, 0]]) { s ? F(...N(u, 0), ...N(u, R)) : F(...N(u, R), ...N(u, 0)); K.prism([[0, -1.5], [R, -1.5], [R, E], [0, E]], [], -.05, 0, c); K.box(0, R, 0, .1, -1.5, .88, g, M.STONE); }
  H(9.65, 14.2, 0); part(4.55, [2.5], [{u: 2.5, y: -.05, w: 1.5, h: 3.75, t: 2, m: 1}]); K.box(4.4, 4.49, .08, .17, 0, 13.4, g, M.SHEET);
  // zkosené nároží a strana do Otakarovy (odhad podle průčelí v Nové)
  F(432.67, 305.9, 431.3, 307.34); part(1.99, [.995], [{u: .995, y: .1, w: 1.15, h: 3.55, t: 5, m: 2}], {w: .95, odh: 1});
  F(432.4, 293.9, 432.67, 305.9); part(12, [1.7, 4.55, 7.4, 10.25], [1.7, 4.55, 7.4, 10.25].map(u => ({u, y: 1.6, w: 1.2, h: 2.1, t: 0, m: 2})), {odh: 1});
  // prapor kolmo ke zdi: nápis čitelný z obou stran
  { const X = 423.65, y0 = 307.95, y1 = 308.85, r = hex(0xa8323a), wh = hex(0xd2d2d0), bk = hex(0x1b1b1d); for (const s of [1, 0]) { s ? F(X, y1, X, y0) : F(X, y0, X, y1); const o = s ? .05 : .15; { K.box(o, o + .7, -.015, .015, 3.25, 6.75, bk); K.box(o, o + .7, -.015, .015, 6.75, 7.15, r); for (const h of [3.2, 7.15]) K.box(0, .9, -.02, .02, h, h + .04, g, M.SHEET); } upText(K, 'BAR & HOSTEL', o + .54, 3.36, .38, .282, .025, wh); } }
  // střecha do dvou ulic, dvorní strany padají do úžlabí
  world(K, z); const e = 13.98, h = 17.4, m = [425.6, 300.4, h], a = [418.45, 308.4, e], b = [431.6, 308.05, e], d = [433.35, 306.2, e], f = [433.1, 293.9, e]; roof(K, [m, [418.45, 300.4, h], a, b], rf); roof(K, [m, b, d], rf); roof(K, [m, d, f, [425.6, 293.9, h]], rf); roof(K, [m, [418.45, 300.4, h], [418.45, 293.9, 14.2], [419, 293.9, 14.2]], rf); roof(K, [m, [419, 293.9, 14.2], [425.6, 293.9, h]], rf);
  roof(K, [[423.05, 308.35, e], [428.2, 308.2, e], [428.2, 306, e + .9], [423.05, 306, e + .9]], rf); K.box(421.4, 422.3, -300.9, -300, 16.5, 18.6, hex(0x96705c), M.BRICK); K.box(427.3, 428.2, -298.6, -297.8, 15.5, 18.4, hex(0x96705c), M.BRICK);
}

const OT = {A: [446.35, 393.37], u: [.9997, -.0254], box: [2, 14, -12, -3], at: [1, 9, 17], solid: []};
function riegrova(K, z) {
  const pk = hex(0xb08a80), up = hex(0x9c8f79), rd = hex(0x8a5a4e), t = hex(0x857a68), cn = hex(0x6b6153), bk = hex(0x87604f), g = hex(0x8d8880), dk = hex(0x33302e), sh = hex(0x8c4c40), pp = hex(0x5c5f62), wh = hex(0xc4c4bf), rf = hex(0x9a5f4a), lg = hex(0xa9a392), E = 9.75, F = (a, b, e, f) => K.frame(a, b, e, f, z);
  const wall = (l, up2, go) => { face(K, l, 4.75, go, {c: pk, k: M.BOSS, rev: t, h0: -1.5}); const a = up2.map(u => ({u, y: 5.78, w: 1.08, h: 2.15, t: 5, m: 2})); K.prism([[0, 4.75], [l, 4.75], [l, E], [0, E]], a.map(q => [[q.u - .54, q.y], [q.u + .54, q.y], [q.u + .54, q.y + q.h], [q.u - .54, q.y + q.h]]), -.3, 0, up, M.BOSS, t); a.forEach((q, i) => K.glass(q.u, q.y - .04, 1.16, 2.23, -.2, 5, (i * .377 + l * .13) % 1, 2)); return a; };
  const deco = (l, a) => { bx(K, 0, l, .02, 8.5, 8.86, rd); K.box(0, l, 0, .13, 4.55, 4.72, t); bx(K, 0, l, .05, 4.72, 5.2, g); K.box(0, l, 0, .1, 5.2, 5.28, t); K.box(0, l, 0, .13, 5.66, 5.76, t); K.box(0, l, 0, .1, 8.86, 8.95, cn); const n = Math.max(1, Math.round(l / .98)), x = l < 1 ? .13 : 0; for (let i = 0; i < n; i++) { const u = (i + .5) * l / n; K.box(u - .15, u + .15, 0, .42, 9.14, 9.38, cn); if (l > 1) bx(K, u - .12, u + .12, .12, 8.98, 9.14, cn); } K.box(-x, l + x, -.1, .5, 9.38, 9.54, cn); K.box(-x, l + x, -.1, .62, 9.54, 9.72, cn); K.box(-x, l + x, .58, .74, 9.68, 9.8, dk, M.SHEET);
    for (const q of a) { for (const e of [-1, 1]) { bx(K, q.u + e * .66 - .12, q.u + e * .66 + .12, .09, 5.76, 8.2, t); bx(K, q.u + e * .86 - .1, q.u + e * .86 + .1, .12, 7.75, 8.3, t); bx(K, q.u + e * .74 - .16, q.u + e * .74 + .16, .1, 5.28, 5.66, lg); } bx(K, q.u - .54, q.u + .54, .07, 7.93, 8.3, cn); K.box(q.u - 1.06, q.u + 1.06, 0, .34, 8.3, 8.46, t); bx(K, q.u - .5, q.u + .5, .06, 5.33, 5.6, cn); } };
  const gwin = u => ({u, y: 2.15, w: 1, h: 1.75, t: 5, m: 2}), shop = u => ({u, y: 1.1, w: 1.25, h: 2.5, t: 0, m: 3}), peel = (q, c, k = 0, d = .012) => K.prism(q, [], 0, d, c, k);
  const low = (l, go, x0 = 0) => { let x = x0; for (const q of [...go.filter(q => q.y < .9).sort((a, b) => a.u - b.u), {u: l + 1, w: 2}]) { const r = q.u - q.w / 2; if (r - x > .1) bx(K, x, r, .07, -1.5, 1, g, M.STONE); x = q.u + q.w / 2; } for (const q of go) if (q.y > 2) { bx(K, q.u - .7, q.u + .7, .14, 2.02, 2.13, t); bx(K, q.u - .6, q.u + .6, .03, 1.25, 1.85, rd, M.BRICK); for (const e of [-1, 1]) bx(K, q.u + e * .58 - .08, q.u + e * .58 + .08, .07, 2.13, 4, t); bx(K, q.u - .66, q.u + .66, .07, 3.9, 4.06, t); K.box(q.u - .35, q.u + .35, .07, .085, .2, .7, dk); } };
  const shut = (u, w, h0, h1, d = -.12) => { for (let i = 0, n = 4; i < n; i++) bx(K, u - w / 2, u + w / 2, d + (i % 2) * .025, h0 + (h1 - h0) * i / n, h0 + (h1 - h0) * (i + 1) / n, sh, M.SHEET, d - .05); };
  // Otakarova: dole krám se dveřmi a bílou tabulí, dál okna (vzdálenější osy odhadem)
  { const l = F(442.95, 411.1, 445.11, 394.49), v = [1.55, 4.15, 6.75, 9.35, 11.95, 14.55].map(q => l - q), go = [{u: v[0], y: .15, w: 1.3, h: 3.45, t: 2, m: 1}, shop(v[1]), ...v.slice(2).map(gwin)], a = wall(l, v, go); deco(l, a); low(l, go); shut(v[0], 1.3, 2.95, 3.6); shut(v[1], 1.25, 2.85, 3.6);
    K.prism([[v[1] - 1, 3.62], [v[0] + .95, 3.62], [v[0] + .95, 4.2], [v[1] - 1, 4.2]], [], 0, .32, wh); K.box(v[1] - 1.1, v[0] + 1.02, 0, .42, 4.2, 4.32, t); for (const u of [v[0], v[1]]) for (const e of [-1, 1]) bx(K, u + e * .7 - .05, u + e * .7 + .05, .06, u == v[1] ? 1.1 : .2, 3.62, wh); K.box(v[0] - .75, v[0] + .75, -.2, .3, -.3, .13, g, M.STONE); K.box(l - .95, l - .25, .02, .05, 3.2, 3.52, hex(0xa02a30)); K.box(v[0] + 1.15, v[0] + 1.23, .1, .18, 0, 8.8, pp, M.SHEET); K.box(v[0] - 1.31, v[0] - 1.23, .1, .18, 0, 8.8, pp, M.SHEET);
    // opadaná omítka: světlé podklady a holé cihly
    const m = v[0]; peel([[m - 1.75, 5.8], [m - 1.02, 5.8], [m - .98, 7.2], [m - 1.2, 7.75], [m - 1.6, 7.7], [m - 1.45, 6.9]], bk, M.BRICK, .03); peel([[v[1] + .95, 5.8], [m - 1.85, 5.8], [m - 1.95, 6.9], [v[1] + 1.05, 7.1]], bk, M.BRICK, .03); peel([[m - 1.9, 7.2], [m - 1.3, 7.85], [m - 1, 8.4], [m - 1.6, 8.45]], lg); peel([[m + .85, 5.8], [m + 1.45, 5.8], [m + 1.45, 6.15], [m + .9, 6.1]], bk, M.BRICK, .03); peel([[m + .9, 7.5], [m + 1.45, 7.55], [m + 1.45, 8.45], [m + 1.2, 8.3]], lg); peel([[v[2] + .95, 6], [v[1] - .98, 6], [v[1] - 1, 8.1], [v[2] + 1.25, 8.2], [v[2] + .9, 7.4]], lg); peel([[m + .85, 1.05], [m + 1.45, 1.05], [m + 1.4, 2], [m + 1.05, 2.15]], g, 0, .025); peel([[v[1] + .85, 1.05], [m - .85, 1.05], [m - .85, 1.9], [v[1] + 1.2, 2.2]], g, 0, .025); }
  // zaoblené nároží
  { const a = [445.11, 394.49], c = [445.25, 393.4], b = [446.35, 393.37], q = [0, .25, .5, .75, 1].map(s => a.map((v, i) => v * (1 - s) ** 2 + 2 * s * (1 - s) * c[i] + s * s * b[i])); for (let i = 0; i < 4; i++) { const l = F(...q[i], ...q[i + 1]); deco(l, wall(l, [], [])); bx(K, 0, l, .07, -1.5, 1, g, M.STONE); if (i > 0 && i < 3) { bx(K, 0, l, .015, 6.9, 8.3, lg, M.BOSS); bx(K, 0, l, .03, 5.76, 6.9, i == 1 ? bk : lg, i == 1 ? M.BRICK : M.BOSS); } } }
  // Riegrova: osm os, dveře ve čtvrté
  { const l = F(446.35, 393.37, 465.15, 392.89), v = [1.5, 4.1, 6.35, 8.6, 10.9, 13.15, 15.4, 17.65], go = v.map((u, i) => i == 0 ? shop(u) : i == 3 ? {u, y: .1, w: 1.35, h: 3.9, t: 2, m: 1} : gwin(u)), a = wall(l, v, go); deco(l, a); low(l, go); shut(v[0], 1.25, 2.7, 3.6); K.box(v[0] - .85, v[0] + .85, 0, .4, 3.65, 3.95, cn); K.box(.02, .62, .02, .05, 3.2, 3.5, hex(0xa02a30)); for (const u of [2.75, 12]) K.box(u, u + .08, .1, .18, 0, 8.8, pp, M.SHEET);
    for (let i = 0; i < 7; i++) i % 3 == 1 ? peel([[v[i] + .85, 5.8], [v[i + 1] - .85, 5.8], [v[i + 1] - .9, 7], [v[i] + 1, 6.6]], bk, M.BRICK, .03) : peel([[v[i] + .85, 6.1], [v[i + 1] - .85, 6], [v[i + 1] - .85, 7.6], [v[i] + .95, 7.4]], lg); }
  // dvorní strany (odhad)
  F(465.1, 405.8, 450.2, 405.8); face(K, 14.9, 9.1, [3, 9].flatMap(u => [{u, y: 1.9, w: 1.05, h: 1.7}, {u, y: 5.7, w: 1.05, h: 1.9}]), {c: up, k: 0}); F(450.2, 405.8, 449.1, 411.1); face(K, 5.4, 8, [{u: 2.7, y: 5, w: 1.05, h: 1.8}], {c: up, k: 0});
  F(465.15, 392.9, 465.15, 405.8); K.prism([[0, 8.8], [12.9, 8.8], [6.3, 13.4]], [], -.2, 0, g);
  // střecha: valba nad nárožím, nižší křídlo do Otakarovy
  world(K, z); const e = 9.8, h = 13.4, a = [442.28, 411.1, e], b = [444.4, 394.3, e], b1 = [444.85, 393.1, e], b2 = [446.2, 392.68, e], c = [465.2, 392.2, e], m = [450.2, 399.2, h], n = [465.2, 399.2, h], r = [446.1, 411.1, 11.8], s = [447.1, 403, 12];
  roof(K, [m, b2, c, n], rf); roof(K, [m, b, b1, b2], rf); roof(K, [s, r, a, b, m], rf); roof(K, [m, n, [465.2, 406.2, 9], [450.3, 406.2, 9]], rf); roof(K, [s, m, [450.4, 406.2, 9], [450.4, 411.1, 7.9], r], rf);
  // komín, anténa a talíř
  K.box(447.5, 448.4, -400.9, -400.1, 11, 14.5, hex(0x8f8a82), M.STONE); K.box(447.4, 448.5, -401, -400, 14.5, 14.62, g, M.STONE); K.box(449.48, 449.52, -399.5, -399.46, 13, 17, dk, M.SHEET); for (const [y, w] of [[15.6, 1.2], [16.6, .5]]) K.box(449.5 - w, 449.5 + w, -399.5, -399.46, y, y + .04, dk, M.SHEET); K.limb([448.6, -400, 15.1], [448.72, -399.88, 15.06], .36, .36, wh, 0, 8);
}

export default [[KV, kende], [CB, cuba], [OT, riegrova]];
