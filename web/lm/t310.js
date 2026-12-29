// Kněžská ulice podle fotografií: Kneisslův dům se sgrafity na nároží, dům č. 20 s podloubím a trojúhelným štítem, modrý dům č. 25 s krokodýlem a štítový dům č. 31.
// Podle fotografií jsou průčelí a barvy; boky, dvory a zadní stěny jsou odhad, výšky z výškopisu.
import * as T from 'three';
import {Kit, M, hex, mix, arch, rect, text, face, bands, slope, site, along, hip} from '../kit.js';

// ---------- kresba na omítce: čáry a plošky těsně před zdí
const line = (K, p, w, c, d = .025) => { for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [e, f] = p[i], l = Math.hypot(e - a, f - b) || 1, x = -(f - b) / l * w / 2, y = (e - a) / l * w / 2; K.quad(K.w(a + x, d, b + y), K.w(e + x, d, f + y), K.w(e - x, d, f - y), K.w(a - x, d, b - y), K.n(0, 1, 0), c); } };
const flat = (K, p, c, d = .02) => { for (const [i, j, l] of T.ShapeUtils.triangulateShape(p.map(q => new T.Vector2(...q)), [])) K.tri(K.w(p[i][0], d, p[i][1]), K.w(p[j][0], d, p[j][1]), K.w(p[l][0], d, p[l][1]), K.n(0, 1, 0), c, 0); };
const pane = (K, u0, u1, h0, h1, c, d = .02) => K.quad(K.w(u0, d, h0), K.w(u1, d, h0), K.w(u1, d, h1), K.w(u0, d, h1), K.n(0, 1, 0), c);
// nápis bez bočních stěn písmen
const label = (K, u, h, s, str, d, c) => text({prism: (p, q, a, b) => flat(K, p, c, b)}, u, h, s, str, d, c, 0);
const frame = (K, u0, u1, h0, h1, w, c, d) => line(K, [[u0, h0], [u1, h0], [u1, h1], [u0, h1], [u0, h0]], w, c, d);
const oval = (u, h, a, b, n = 12, s = 0, e = Math.PI * 2) => Array.from({length: n + 1}, (_, i) => { const t = s + (e - s) * i / n; return [u + Math.cos(t) * a, h + Math.sin(t) * b]; });
// list: protáhlý kosočtverec ve směru a
const leaf = (K, u, h, a, l, w, c, d = .035) => { const x = Math.cos(a), y = Math.sin(a); flat(K, [[u - x * l, h - y * l], [u + y * w, h - x * w], [u + x * l, h + y * l], [u - y * w, h + x * w]], c, d); };
// stěna s oblouky až k zemi: q = [[střed, šířka, pata oblouku, vzepětí], …]; col = mezi oblouky je jen sloup
const arcade = (K, L, H, q, dp, c, rev = c, col = false) => { const p = [[0, -1.5]]; q.forEach(([u, w, s, r], i) => { if (!col || !i) p.push([u - w / 2, -1.5]); p.push(...oval(u, s, -w / 2, r, 14, 0, Math.PI)); if (!col || i == q.length - 1) p.push([u + w / 2, -1.5]); }); K.prism([...p, [L, -1.5], [L, H], [0, H]], [], dp, 0, c, 0, rev); };
// plocha uvnitř podloubí
const inside = (K, L, d, H, c, fl) => { K.quad(K.w(0, d, H), K.w(L, d, H), K.w(L, 0, H), K.w(0, 0, H), K.n(0, 0, -1), mix(c, [0, 0, 0], .15), 0); K.box(0, L, d, -.02, -1.5, .06, fl, M.STONE); };

// ---------- Kneisslův dům, nároží Kněžské
const KN = {A: [188.6, 34], u: [-.1755, -.9845], box: [1, 9.5, -22, -8], at: [1, 5, 9], solid: []};
function kneissl(K, z) {
  const F = site(K, KN, z), L = 10.26, D = 29.2, E = 10.75, c = hex(0xb3a588), br = hex(0x64402f), lt = hex(0xc3b597), wt = hex(0xc6c3ba), st = hex(0x8b8273), dk = hex(0x33302c), roof = hex(0xa4553c), O = {c, k: 0, rev: c, dp: -.3};
  const bay = [[2.62, 4.2, 1.95, 2.05], [7.4, 4, 1.95, 2.05]], H1 = 4.75, dp = -3.3;
  // vlys oblouku: hnědý pás, dva obrysy, světlé listy
  const ring = ([u, w, s, r]) => { const a = w / 2, q = (e, n = 15) => oval(u, s, -a - e, r + e, n, 0, Math.PI), i = q(.07), o = q(.36); for (let j = 1; j < i.length; j++) K.quad(K.w(i[j - 1][0], .02, i[j - 1][1]), K.w(o[j - 1][0], .02, o[j - 1][1]), K.w(o[j][0], .02, o[j][1]), K.w(i[j][0], .02, i[j][1]), K.n(0, 1, 0), br); line(K, q(.41), .025, br);
    const at = (t, e) => [u - Math.cos(t) * (a + e), s + Math.sin(t) * (r + e)]; line(K, Array.from({length: 36}, (_, j) => at(j / 35 * Math.PI, .215 + Math.sin(j / 35 * Math.PI * 14) * .085)), .03, lt, .03);
    for (let j = 0; j < 14; j++) { const t = (j + .5) / 14 * Math.PI, m = j % 2 ? 1 : -1, v = Math.PI / 2 - t; for (const [f, e, g, l, w] of [[0, -.05, 1.1, .1, .034], [.05, -.075, .35, .085, .03], [-.05, -.075, 2, .075, .028]]) leaf(K, ...at(t + f, .215 - m * e), v + m * g, l, w, lt); } };
  // kvádry na nároží: m = 1 hrana vpravo, -1 vlevo
  const quoin = (e, m, y0, y1) => { for (let y = y0, i = 0; y < y1; y += .31, i++) { const w = i % 2 ? .24 : .62; if (w > .5) frame(K, ...(m > 0 ? [e - w, e - .01] : [e + .01, e + w]), y, y + .29, .018, br); pane(K, ...(m > 0 ? [e - w + .1, e - (i % 2 ? .03 : .12)] : [e + (i % 2 ? .03 : .12), e + w - .1]), y + .08, y + .22, br); if (w > .5) line(K, [[e - m * w, y], [e - m * (w + .1), y - .06], [e - m * (w + .1), y + .2], [e - m * w, y + .29]], .018, br); } };
  // okno prvního patra: pilastry, vlys, štít (střední obloukový se znakem), konzoly a feston
  const big = (u, mid) => { const y = 5.35, h = 2.05, t = y + h, b = .68;
    for (const e of [-1, 1]) { const v = u + e * (b + .26); frame(K, v - .15, v + .15, y + .06, t - .24, .022, br); line(K, [[v, y + .15], [v, t - .32]], .02, br); K.prism([[v - .2, t - .2], [v + .2, t - .2], [v + .17, t], [v - .17, t]], [], 0, .03, lt); for (const o of [-.08, .08]) line(K, oval(v + o, t - .1, .06, .06, 5), .02, br, .04); pane(K, v - .22, v + .22, y - .08, y, br); line(K, [[v - .18, y - .1], [v - .13, y - .42], [v + .13, y - .42], [v + .18, y - .1]], .022, br); for (const o of [-.06, .06]) line(K, [[v + o, y - .1], [v + o * .8, y - .4]], .018, br); }
    line(K, oval(u, y - .12, .62, .3, 8, Math.PI * 1.08, Math.PI * 1.92), .025, br); if (mid) for (let i = -2; i <= 2; i++) leaf(K, u + i * .08, y - .42 - .04 * (2 - Math.abs(i)), -Math.PI / 2 + i * .5, .13, .035, br); else for (const e of [-1, 1]) line(K, oval(u + e * .15, y - .28, .13, .06, 6, e > 0 ? Math.PI : 0, e > 0 ? Math.PI * 2 : Math.PI), .025, br);
    for (const [q, w] of [[t + .06, .03], [t + .15, .05]]) line(K, [[u - 1.12, q], [u + 1.12, q]], w, br);
    pane(K, u - .62, u + .62, t + .22, t + .62, br); for (let i = -3; i <= 3; i++) if (!mid || Math.abs(i) > 1) { line(K, oval(u + i * .16, t + .42, .08, i % 2 ? .1 : -.1, 5, 0, Math.PI), .022, lt, .035); leaf(K, u + i * .16, t + .42 + (i % 2 ? -.06 : .06), i % 2 ? .5 : -.5, .07, .03, lt, .04); }
    if (mid) { pane(K, u - .22, u + .22, t + .28, t + .42, lt, .035); for (const o of [-.16, 0, .16]) pane(K, u + o - .05, u + o + .05, t + .42, t + (o ? .53 : .58), lt, .035); pane(K, u - .05, u + .05, t + .28, t + .36, br, .05); }
    for (const e of [-1, 1]) { frame(K, u + e * .76 - .09, u + e * .76 + .09, t + .22, t + .62, .02, br); line(K, [[u + e * .88, t + .6], [u + e * .96, t + .5], [u + e * .9, t + .38], [u + e * 1.02, t + .3], [u + e * 1.12, t + .36], [u + e * 1.1, t + .22], [u + e * .9, t + .2]], .028, br); }
    line(K, [[u - .98, t + .68], [u + .98, t + .68]], .035, br); const p = mid ? oval(u, t + .72, .66, .46, 10, 0, Math.PI) : [[u + .92, t + .74], [u, t + 1.12], [u - .92, t + .74]];
    line(K, p, .035, br); flat(K, mid ? oval(u, t + .74, .54, .36, 10, 0, Math.PI) : [[u + .66, t + .76], [u, t + 1.02], [u - .66, t + .76]], br); flat(K, oval(u, t + .87, .1, .1, 7).slice(1), lt, .035); if (mid) for (const e of [-1, 1]) { leaf(K, u + e * .28, t + .84, e * -.5, .17, .045, lt); leaf(K, u + e * .66, t + .88, Math.PI / 2, .1, .06, br); }
    leaf(K, u, t + 1.24, Math.PI / 2, .13, .055, br); };
  const small = u => { const y = 9.2, a = .62; line(K, [[u - a, y + 1.16], [u - a, y - .14], [u + a, y - .14], [u + a, y + 1.16]], .03, br); line(K, [[u - a - .12, y + 1.18], [u + a + .12, y + 1.18]], .035, br); line(K, [[u - a - .16, y + 1.24], [u, y + 1.4], [u + a + .16, y + 1.24]], .03, br); flat(K, oval(u, y + 1.28, .035, .035, 5).slice(1), br); };
  // průčelí do Kněžské
  const us = [1.95, 5.6, 8.35], ua = [2.2, 5.45, 8.25];
  F(0, 0, L, 0); arcade(K, L, H1, bay, -.75, c, wt); face(K, L, E, [...us.map(u => ({u, y: 5.35, w: 1.36, h: 2.05, t: 0, m: 2})), ...ua.map(u => ({u, y: 9.2, w: .9, h: .98, r: .2, t: 0, m: 2}))], {...O, h0: H1});
  bay.forEach(ring); us.forEach((u, i) => { big(u, i == 1); for (const e of [-.68, .66]) K.box(u + e, u + e + .05, -.2, .03, 5.35, 7.4, wt, 0, false); K.box(u - .76, u + .76, 0, .1, 5.3, 5.36, dk, M.SHEET, false); }); ua.forEach(u => { small(u); K.box(u - .5, u + .5, 0, .08, 9.15, 9.2, dk, M.SHEET, false); });
  quoin(L, 1, 1.98, 10.3); quoin(0, -1, 3.7, 8.4); frame(K, 3.42, 4.12, 9.62, 9.86, .02, br); label(K, 3.76, 9.68, .11, 'MDLVII', -.02, br);
  // kamenné pilíře a hlavice
  for (const [a, b] of [[-.02, .52], [4.72, 5.4], [9.4, L + .06]]) { K.box(a - .02, b + .02, -.78, .05, 1.7, 1.95, st, M.STONE); K.box(a + .04, b - .02, -.72, .035, -1.5, 1.7, st, M.STONE); }
  K.box(9.3, L + .16, -.85, .16, -1.5, .3, st, M.STONE);
  { const [u, h] = [9.1, 4.62]; K.box(u - .42, u + .42, .02, .05, h, h + .34, hex(0x9c2226), 0, false); K.box(u - .3, u + .3, .05, .055, h + .17, h + .24, wt, 0, false); K.box(u - .2, u + .2, .05, .055, h + .08, h + .11, wt, 0, false); }
  // podloubí: zadní stěna, dveře, výloha
  inside(K, L, dp, 4.3, wt, st); F(0, dp, L, dp); face(K, L, 4.3, [{u: 2.75, y: .06, w: 2.7, h: 3.3, r: 1.1, t: 1, m: 3}, {u: 7.2, y: .85, w: 2.7, h: 2.45, r: .9, t: 1, m: 1}], {c: wt, k: 0, dp: -.25, h0: 0}); K.box(1.4, 4.1, -.13, -.05, 2.3, 2.38, dk); for (const u of [2.1, 2.75, 3.4]) K.box(u - .035, u + .035, -.13, -.05, 0, 2.3, dk); K.box(4.3, 4.95, 0, .08, 1, 2.3, dk);
  F(0, dp, 0, -.7); K.quad(K.w(0, -.05, 0), K.w(2.6, -.05, 0), K.w(2.6, -.05, 4.3), K.w(0, -.05, 4.3), K.n(0, -1, 0), wt);
  // bok do vedlejší ulice: otevřený oblouk podloubí, dál okna (odhad)
  F(L, 0, L, -D); { const side = [2.05, 2.3, 1.95, 1.35]; arcade(K, 3.9, H1, [side], -.75, c, wt); ring(side); const W = [5.6, 9, 12.4, 15.8, 19.2, 22.6, 26]; face(K, D, E, [{u: 2.1, y: 5.35, w: 1.3, h: 2, t: 0}, ...W.map(u => ({u, y: 5.35, w: 1.2, h: 1.9, t: 0})), ...[2.1, ...W].map(u => ({u, y: 9.2, w: .8, h: .8, t: 0}))], {...O, h0: H1}); quoin(0, -1, 1.98, 10.3); big(2.1, false);
    K.prism([[3.9, -1.5], [D, -1.5], [D, H1], [3.9, H1]], W.map((u, i) => i == 2 ? rect(u, 0, 1.4, 2.7) : rect(u, 1.2, 1.2, 1.7)), -.32, 0, c, 0); W.forEach((u, i) => i == 2 ? K.glass(u, 0, 1.44, 2.74, -.2, 2, .3, 2) : K.glass(u, 1.16, 1.26, 1.78, -.2, 0, u / 30, 2)); for (const u of W) frame(K, u - .75, u + .75, 5.21, 7.41, .025, br); K.box(3.9, D, 0, .05, -1.5, .6, st, M.STONE); }
  F(L, -D, 0, -D); face(K, L, E, [], O); F(0, -D, 0, 0); face(K, D, E, [], O);
  // střecha: polovalba nízko u okapu, vikýřek, žlab
  F(0, 0, L, 0); K.box(-.05, L + .5, -D - .1, .55, E - .1, E + .06, hex(0x3a2c24), M.WOOD); K.box(-.05, L + .62, .5, .66, E - .02, E + .12, dk, M.SHEET); K.box(L + .5, L + .64, -D, .6, E - .02, E + .12, dk, M.SHEET); hip(K, [-.05, L + .55, -D - .1, .6], E + .06, 14.2, roof, M.TILE, 3.5);
  K.box(4.65, 5.75, -2.6, -.75, E + .8, E + 1.75, hex(0x5a4636), M.WOOD); K.glass(5.2, E + 1.2, .8, .42, -.73, 3, .4, 1); slope(K, [[4.45, -.45, E + 1.7], [5.95, -.45, E + 1.7], [5.95, -2.95, E + 2.25], [4.45, -2.95, E + 2.25]], roof, M.TILE);
  K.box(-.35, .35, .1, .55, E - .45, E + .15, dk, M.SHEET); K.limb([0, .32, E - .4], [-.1, .14, 8.9], .07, .07, dk, 8, 6); K.box(-.16, 0, .08, .22, 0, 8.9, dk, M.SHEET, false); K.box(6.2, 7, -16, -15.2, 13, 15, hex(0x8a5a48), M.BRICK, false);
}

// ---------- dům č. 20: dva oblouky, bosované pásy, trojúhelný štít s kruhem
const D20 = {A: [196.9, 74.8], u: [-.2228, -.9749], box: [.5, 6.7, -18, -7], at: [1, 3.5, 6], solid: []};
function house20(K, z) {
  const F = site(K, D20, z), L = 7.18, D = 23.8, E = 10.55, P = 11.95, c = hex(0xbb8f7c), t = hex(0xc6c2b8), gv = hex(0x8d867d), wt = hex(0xbdbbb4), st = hex(0x8f7d66), dk = hex(0x37302b), gd = hex(0x9a8748), O = {c, k: 0, rev: t, dp: -.28}, dp = -2.9;
  const bay = [[1.85, 2.8, 1.95, 1.72], [5.3, 2.8, 1.95, 1.72]], us = [1.55, 3.55, 5.6];
  F(0, 0, L, 0); arcade(K, L, 4.05, bay, -.7, c, wt, true);
  face(K, L, E, [...us.map(u => ({u, y: 4.8, w: 1, h: 1.7, m: 3})), ...us.map(u => ({u, y: 7.4, w: .82, h: 1, m: 3})), ...[2.55, 4.55].map(u => ({u, y: 9.42, w: .3, h: .32, t: 3, m: 0}))], {...O, h0: 4.05});
  // bílé pásy kolem oken a na krajích, vodorovné spáry
  for (const u of us) { const a = .7; K.prism(rect(u, 4.42, a * 2, 5.4), [rect(u, 4.8, 1, 1.7), rect(u, 7.4, .82, 1), [[-.3, 0], [.3, 0], [.3, .14], [.42, .2], [.42, .5], [.3, .56], [.3, .7], [-.3, .7], [-.3, .56], [-.42, .5], [-.42, .2], [-.3, .14]].map(([x, y]) => [u + x, y + 8.95])], 0, .035, t);
    for (let y = 4.75; y < 9.7; y += .31) { const w = y > 4.8 && y < 6.5 ? .5 : y > 7.4 && y < 8.4 ? .41 : y > 8.9 && y < 9.7 ? .46 : 0; if (w) for (const e of [-1, 1]) line(K, [[u + e * w, y], [u + e * a, y]].sort((p, q) => p[0] - q[0]), .03, gv, .042); else line(K, [[u - a, y], [u + a, y]], .03, gv, .042); }
    for (const [y, w] of [[4.8, .56], [7.4, .47]]) K.box(u - w, u + w, 0, .09, y - .06, y, dk, M.SHEET, false); }
  for (const [a, b] of [[0, .36], [L - .36, L]]) { K.box(a, b, 0, .035, 4.42, 9.82, t, 0, false); for (let y = 4.75; y < 9.8; y += .31) line(K, [[a, y], [b, y]], .03, gv, .042); }
  K.box(0, L, 0, .035, 9.82, E - .2, t, 0, false); bands(K, 0, L, [[4.05, 4.28, .06], [4.28, 4.4, .14]], t); K.box(-.05, L + .05, 0, .18, 4.4, 4.44, hex(0x6d4a3e), M.SHEET);
  for (const [u, w, s, r] of bay) { const a = w / 2, i = oval(u, s, -a, r, 16, 0, Math.PI), o = oval(u, s, -a - .17, r + .17, 16, 0, Math.PI); K.prism([...o, ...i.reverse()], [], 0, .05, t); }
  // štít: římsa, trojúhelník s kruhem, kamenné koule
  bands(K, 0, L, [[E - .2, E - .06, .14], [E - .06, E + .04, .24]], t); K.box(-.26, L + .26, -.2, .27, E + .04, E + .075, dk, M.SHEET); const m = L / 2;
  K.prism([[0, E], [L, E], [m, P]], [], -.35, 0, c, 0, null, true); K.prism([[-.24, E + .08], [.25, E + .08], [m, P - .1], [L - .25, E + .08], [L + .24, E + .08], [m, P + .16]], [], -.35, .22, t); for (const [a, b] of [[-.3, m], [L + .3, m]]) K.prism([[a, E + .1], [b, P + .18], [b, P + .23], [a, E + .15]], [], -.4, .28, dk, M.SHEET);
  K.prism(oval(m, E + .68, .52, .52, 14).slice(1), [oval(m, E + .68, .36, .36, 14).slice(1)], 0, .07, t); for (const [u, y] of [[.35, E + .22], [m, P + .2], [L - .35, E + .22]]) { K.box(u - .12, u + .12, -.2, .1, y - .1, y + .08, dk, M.STONE); K.lathe(u, -.05, y + .06, [[.07, 0], [.14, .13], [.1, .26], [0, .34]], 6, dk, M.STONE); }
  // pilíře, podloubí, dveře v kamenném oblouku a výloha
  for (const [a, b] of [[-.01, .47], [L - .47, L + .01]]) { K.box(a, b, -.73, .03, -1.5, 1.9, st, M.STONE); K.box(a - .02, b + .02, -.76, .06, 1.87, 1.96, t); } K.lathe(3.575, -.35, -.2, [[.3, 0], [.3, 1.85], [.42, 2.02], [.42, 2.16]], 8, st, M.STONE, Math.PI / 8, true);
  inside(K, L, dp, 3.95, wt, hex(0x85837e)); F(0, dp, L, dp); face(K, L, 3.95, [{u: 1.95, y: .06, w: 2, h: 2.85, r: 1, t: 1, m: 1}, {u: 5.2, y: .95, w: 2, h: 1.95, r: .85, t: 1, m: 1}], {c: wt, k: 0, dp: -.25, h0: 0});
  { const o = [[2.95 + .26, .06], ...arch(1.95, .06, 2.52, 1.85, 1.25, 12).slice(2), [1.95 - 1.26, .06]], i = [[.95, .06], ...arch(1.95, .06, 2, 1.85, 1, 12).slice(2).reverse(), [2.95, .06]]; K.prism([...o, ...i], [], 0, .05, st, M.STONE); const g = [[1.38, .06], [1.38, 1.7], [1.95, 2.25], [2.52, 1.7], [2.52, .06]]; line(K, g, .07, gd, -.12); line(K, [[1.95, 2.25], [1.95, 2.9]], .06, gd, -.12); line(K, [[.97, .1], [2.93, .1]], .07, gd, -.12); line(K, [...arch(5.2, .97, 1.96, 1.1, .83, 12), [4.22, .97]], .06, gd, -.12); }
  for (const [a, b] of [[0, .1], [L - .1, L]]) K.box(a, b, dp, -.7, 0, 3.95, wt);
  // boky nad sousedy, zadní stěna, nízká plechová střecha
  F(L, 0, L, -D); face(K, D, E, [], O); F(L, -D, 0, -D); face(K, L, E, [1.5, 3.6, 5.7].flatMap(u => [1.2, 4.6, 7.6].map(y => ({u, y, w: 1, h: 1.5}))), O); K.prism([[0, E], [L, E], [m, P]], [], -.2, 0, c); F(0, -D, 0, 0); face(K, D, E, [], O);
  F(0, 0, L, 0); const rf = hex(0x6a6d6e); slope(K, [[-.15, -.3, E], [m, -.3, P + .1], [m, -D - .2, P + .1], [-.15, -D - .2, E]], rf, M.SEAM); slope(K, [[L + .15, -.3, E], [m, -.3, P + .1], [m, -D - .2, P + .1], [L + .15, -D - .2, E]], rf, M.SEAM);
  K.box(L + .02, L + .16, .08, .22, 0, 9.6, hex(0x8b9092), M.SHEET, false); K.lathe(L + .06, .2, 9.6, [[.08, 0], [.2, .15], [.2, .6], [0, .6]], 8, hex(0x8b9092), M.SHEET);
}

// ---------- dům č. 25: modrá omítka, bílé šambrány, krokodýl v oválu, tři vikýře
const D25 = {A: [202.2, 123.4], u: [.0898, .996], box: [1, 11.5, -18, -3], at: [1, 6, 11], solid: []};
function house25(K, z) {
  const F = site(K, D25, z), L = 12.25, B = 8.7, E = 7.45, R = 10.15, m = -4.5, c = hex(0x9aa8d0), t = hex(0xcbc9c2), wd = hex(0x7d4a2a), rf = hex(0xa0553c), dk = hex(0x3a322c), wt = hex(0xc4c0b6), st = hex(0x8c8a86), O = {c, k: 0, rev: t, dp: -.24};
  const up = [2.4, 5.2, 7.75, 10.35].map(u => ({u, y: 4.98, w: .92, h: 1.55, m: 2})), lo = [{u: 2.15, y: .12, w: 2.3, h: 3.1, t: 1, m: 1}, {u: 5.2, y: .3, w: 1.35, h: 2.75, t: 3, m: 0}, {u: 7.95, y: .36, w: 1, h: 2.7, t: 2, m: 1}, {u: 10.6, y: 1.35, w: 2, h: 1.95, t: 1, m: 1}];
  F(0, 0, L, 0); face(K, L, E, [...up, ...lo], O);
  for (const q of [...up, ...lo]) { const a = q.w / 2, f = q.y > 4 ? .2 : .24, y1 = q.y + q.h, y0 = q.y > 4 ? 4.86 : q.y > 1 ? q.y - .26 : 0; for (const [g, d] of [[f, .06]]) for (const e of [-1, 1]) { const v = u => q.u + e * u, p = [v(a + f - g), v(a + f)].sort((x, y) => x - y); K.box(...p, 0, d, y0, y1 + f - (g < f ? .02 : 0), t, 0, false); } K.box(q.u - a, q.u + a, 0, .06, y1, y1 + f, t); K.box(q.u - a - f - .02, q.u + a + f + .02, 0, .11, y1 + f - .06, y1 + f + .02, t);
    // hnědé rámy
    for (const e of [-1, 1]) pane(K, q.u + e * (a - .05) - .05, q.u + e * (a - .05) + .05, q.y, y1, wd, -.08); pane(K, q.u - a, q.u + a, y1 - .1, y1, wd, -.075); K.box(q.u - a, q.u + a, -.18, q.y > 1 ? .07 : -.08, q.y, q.y + .08, wd, M.WOOD);
    if (q.y > 4) { pane(K, q.u - a, q.u + a, y1 - .56, y1 - .5, wd, -.09); pane(K, q.u - .03, q.u + .03, q.y, y1 - .5, wd, -.09); } }
  K.box(10.6 - 1.24, 10.6 + 1.24, 0, .06, 1.1, 1.35, t);
  { const [s, d, e, w] = lo; K.box(1, 3.3, -.16, -.07, 2.62, 3.12, hex(0x2c1c18)); K.box(1, 3.3, -.17, -.06, 2.54, 2.62, wd, M.WOOD); for (const u of [1.55, 2.85]) K.box(u - .05, u + .05, -.17, -.07, .12, 2.55, wd, M.WOOD); K.box(d.u - .6, d.u + .6, -.17, -.1, .3, 2.55, hex(0x96562c), M.WOOD); K.box(d.u - .02, d.u + .02, -.1, -.08, .3, 2.55, dk); K.box(d.u - .6, d.u + .6, -.17, -.07, 2.55, 2.62, wd, M.WOOD); for (const o of [-.31, .31]) frame(K, d.u + o - .2, d.u + o + .2, .5, 2.4, .02, wd, -.09); K.box(d.u - .02, d.u + .08, -.1, -.04, 1.25, 1.42, dk, 8); K.box(e.u - .5, e.u + .5, -.17, -.07, 2.5, 2.58, wd, M.WOOD); K.box(w.u - 1, w.u + 1, -.17, -.07, 2.62, 2.7, wd, M.WOOD);
    K.box(d.u - .85, d.u + .85, 0, .3, -1.5, .16, st, M.STONE); K.box(e.u - .9, e.u + 1, 0, .34, -1.5, .18, st, M.STONE); K.box(s.u - 1.3, s.u + 1.3, 0, .2, -1.5, .1, st, M.STONE); }
  for (const [a, b] of [[0, .78], [3.65, 4.3], [6.1, 7.15], [8.75, L]]) K.box(a, b, 0, .05, -1.5, .5, st, M.STONE);
  for (const [u, w] of [[6.68, .8], [9.05, .5]]) { K.box(u - w / 2, u + w / 2, 0, .05, 1.5, 2.8, wd, M.WOOD); K.box(u - w / 2 + .05, u + w / 2 - .05, .05, .06, 1.55, 2.75, hex(0x26262a), 0, false); }
  // římsy
  bands(K, 0, L, [[3.86, 3.98, .07], [3.98, 4.1, .14], [4.74, 4.86, .1], [6.98, 7.12, .08], [7.12, 7.28, .18], [7.28, E, .3]], t); K.box(-.02, L + .02, 0, .16, 4.1, 4.13, dk, M.SHEET); K.box(-.02, L + .02, 0, .12, 4.86, 4.88, dk, M.SHEET); K.box(0, L, .3, .44, E - .02, E + .11, dk, M.SHEET);
  // krokodýl v oválu
  { const u = 6.65, y = 4.43, b = hex(0xa28c76), g = hex(0x8c8468); K.prism(oval(u, y, .5, .26, 20).slice(1), [oval(u, y, .43, .2, 20).slice(1)], 0, .09, b); flat(K, oval(u, y, .44, .21, 16).slice(1), hex(0xb09c82), .03); K.limb([u - .1, .05, y + .02], [u + .2, .05, y + .03], .07, .06, g, 0, 5); K.limb([u - .12, .05, y + .01], [u - .36, .05, y], .055, .022, g, 0, 4); K.limb([u + .2, .05, y + .03], [u + .34, .05, y - .02], .05, .035, g, 0, 4); K.limb([u + .34, .05, y - .02], [u + .23, .05, y - .12], .032, .012, g, 0, 3); for (const x of [-.1, .1]) { K.limb([u + x, .07, y], [u + x + .02, .07, y - .07], .022, .018, g, 0, 3); K.limb([u + x + .02, .07, y - .07], [u + x - .06, .07, y - .1], .016, .012, g, 0, 3); } line(K, [[u - .12, y + .085], [u + .2, y + .09]], .03, mix(g, [0, 0, 0], .2), .1); }
  // svítidla
  for (const u of [4.05, 9]) K.lathe(u, .12, 3.45, [[0, 0], [.07, 0], [.07, .22], [0, .22]], 7, st, 8);
  // boky, štíty, zadní stěna a dvorní křídlo
  F(L, 0, L, -B); face(K, B, E, [], {...O, c: wt}); K.prism([[0, E], [B, E], [-m, R]], [], -.2, 0, wt); F(0, -B, 0, 0); face(K, B, E, [], {...O, c: wt}); K.prism([[0, E], [B, E], [B + m, R]], [], -.2, 0, wt); F(L, -B, 0, -B); face(K, L, E, [6.6, 9.6].flatMap(u => [1.2, 4.9].map(y => ({u, y, w: 1, h: 1.5}))), {...O, c: wt});
  along(F, [[L, -B + .1], [L, -19.4], [7, -17.6], [7, -B + .1]], (l, i) => face(K, l, 7, i == 2 ? [2, 4.6, 7.2].flatMap(u => [1.2, 4.4].map(y => ({u, y, w: 1, h: 1.4}))) : [], {...O, c: wt})); F(0, 0, L, 0); K.prism([[7, 6.9], [L, 6.9], [L, 8.5]], [], -B, -B + .02, wt); slope(K, [[6.8, -B + .1, 6.95], [L, -B + .1, 8.6], [L, -19.5, 8.6], [6.8, -17.8, 6.95]], rf, M.TILE); F(L, -19.4, 7, -17.6); K.prism([[0, 7], [5.55, 7], [0, 8.58]], [], -.2, 0, wt); F(L, -B, L, -19.4); K.prism(rect(5.35, 6.9, 10.7, 1.66), [], -.2, 0, wt);
  // sedlová střecha a vikýře s bílými boky
  F(0, 0, L, 0); slope(K, [[0, .34, E + .05], [L, .34, E + .05], [L, m, R], [0, m, R]], rf, M.TILE); slope(K, [[0, -B - .3, E - .1], [L, -B - .3, E - .1], [L, m, R], [0, m, R]], rf, M.TILE); K.box(0, L, m - .1, m + .1, R - .06, R + .06, mix(rf, [0, 0, 0], .12), M.TILE);
  for (const u of [2.15, 6.15, 9.95]) { K.box(u - .6, u + .6, -3.4, -.65, 7.8, 9.32, wt); K.box(u - .72, u + .72, -3.6, -.45, 9.32, 9.42, dk, M.SHEET); K.box(u - .62, u + .62, -.65, -.6, 7.95, 8.18, st, M.SHEET); K.glass(u, 8.3, .78, .82, -.63, 5, u / 13, 2); for (const e of [-1, 1]) K.box(u + e * .39 - .05, u + e * .39 + .05, -.65, -.58, 8.22, 9.17, wd, M.WOOD); for (const y of [8.22, 9.1]) pane(K, u - .44, u + .44, y, y + .08, wd, -.575); K.box(u + .5, u + .58, -.6, -.5, 8, 9.32, dk, M.SHEET, false); }
  K.box(.02, .13, .1, .21, 0, E, dk, M.SHEET, false);
}

// ---------- dům č. 31: štít s plechovou polovalbou, dřevěné tabule
const D31 = {A: [204, 147.7], u: [.1532, .9882], box: [1, 8, -16, -3], at: [1, 3.5, 6], solid: []};
function house31(K, z) {
  const F = site(K, D31, z), L = 7.18, E = 6.95, R = 10.1, m = 3.6, a = 2.35, G = 9.05, c = hex(0xb7a895), wd = hex(0x7f4e28), wl = hex(0x9b6838), dk = hex(0x3b2a22), mt = hex(0x9aa3a6), bk = hex(0x25201c), O = {c, k: 0, rev: c, dp: -.2}, Q = [[L, 0], [9.38, -16.5], [-.49, -17.5], [0, 0]];
  const ws = [...[1.72, 3.45, 5.12].map(u => ({u, y: 4.62, w: .9, h: 1.42, m: 3})), {u: 1.65, y: 1.1, w: .9, h: 1.42, m: 3}, {u: 6.12, y: 1.1, w: .85, h: 1.42, m: 3}, {u: 2.2, y: 7.72, w: .55, h: .5, m: 1}, {u: 4.98, y: 7.72, w: .55, h: .5, m: 1}], door = {u: 4.33, y: .1, w: 1.24, h: 2.32};
  // průčelí i se štítem z jednoho kusu
  F(0, 0, L, 0); K.prism([[0, -1.5], [L, -1.5], [L, E], [L - a, G], [a, G], [0, E]], [...ws, door].map(q => rect(q.u, q.y, q.w, q.h)), -.2, 0, c);
  ws.forEach((q, i) => { const b = q.w / 2, y1 = q.y + q.h; K.glass(q.u, q.y, q.w, q.h, -.13, 5, i * .37 % 1, q.m); for (const e of [-1, 1]) pane(K, q.u + e * (b - .04) - .04, q.u + e * (b - .04) + .04, q.y, y1, wd, -.05); for (const y of [y1 - .08, q.y]) pane(K, q.u - b, q.u + b, y, y + .08, wd, -.045); if (q.w > .8) pane(K, q.u - .05, q.u + .05, q.y, y1, wd, -.06); K.box(q.u - b - .05, q.u + b + .05, 0, .08, q.y - .04, q.y, dk, M.SHEET); });
  // dveře s paprsky, železné závěsy
  { const {u} = door; K.box(u - .62, u + .62, -.19, -.12, .1, 2.42, wl, M.WOOD); for (const e of [-1, 1]) K.box(u + e * .57 - .05, u + e * .57 + .05, -.13, .02, .1, 2.42, wd, M.WOOD, false); K.box(u - .62, u + .62, -.13, .02, 2.34, 2.42, wd, M.WOOD); const y = 1.2; for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2, x = Math.cos(t), s = Math.sin(t), l = Math.min(.5 / Math.max(.001, Math.abs(x)), 1.08 / Math.max(.001, Math.abs(s))); line(K, [[u + x * .2, y + s * .2], [u + x * l, y + s * l]], .022, dk, -.11); } line(K, oval(u, y, .19, .19, 14), .035, wd, -.105); for (const [e, h] of [[-1, 2.25], [1, 2.25], [-1, .2], [1, .2], [-1, 1.5]]) line(K, [[u + e * .5, h], [u + e * .22, h]], .045, bk, -.1); K.box(u - .7, u + .7, 0, .3, -1.5, .1, hex(0x85807a), M.STONE); }
  // skříňky na jídelní lístek a schránky
  for (const [u, w, y0, y1] of [[3.17, .78, .45, 1.95], [5.36, .6, .5, 2]]) { K.box(u - w / 2, u + w / 2, 0, .16, y0, y1, wd, M.WOOD); K.box(u - w / 2 - .06, u + w / 2 + .06, 0, .28, y1, y1 + .08, dk, M.SHEET); pane(K, u - w / 2 + .08, u + w / 2 - .08, y1 - (w > .7 ? 1.2 : .75), y1 - .12, w > .7 ? hex(0x5b4a40) : hex(0xb9a870), .17); if (w > .7) for (const [p, h] of [[-.16, 1.4], [.16, 1.15], [-.16, .85]]) pane(K, u + p - .12, u + p + .12, h, h + .36, hex(0xc4c0b6), .18); else for (const [p, k] of [[-.12, hex(0xc6c6c4)], [.12, hex(0xa02428)]]) pane(K, u + p - .1, u + p + .1, y1 - .1, y1 + .02 - .01, k, .175); }
  // tabule: rám, prkna, svítidla
  for (const [u0, u1, y0, y1] of [[1.15, 5.6, 3.5, 4.36], [.52, 3.22, 2.6, 3.26], [3.26, 7.1, 2.6, 3.34]]) { K.box(u0, u1, 0, .14, y0, y1, wl, M.WOOD); K.box(u0 - .02, u1 + .02, 0, .3, y1, y1 + .05, wd, M.WOOD); K.box(u0 - .02, u1 + .02, 0, .22, y0 - .04, y0, wd, M.WOOD); for (const u of [u0, u1]) K.box(u - .025, u + .025, 0, .24, y0, y1, wd, M.WOOD, false); const n = u1 - u0 > 3 ? 3 : 1; for (let i = 0; i < n; i++) { const u = u0 + (u1 - u0) * (i + .5) / n; K.box(u - .1, u + .1, .2, .42, y1 + .05, y1 + .12, bk, 8); } }
  label(K, 1.3, 2.85, .15, 'RESTAURACE', .11, bk); label(K, 2.65, 2.85, .15, 'PENSION', .11, bk);
  // římsa pod štítem a lemy
  bands(K, .1, L - .1, [[6.56, 6.7, .07], [6.7, 6.8, .13]], mix(c, [1, 1, 1], .08)); K.box(0, L, 0, .16, 6.8, 6.84, dk, M.SHEET);
  for (const [p, q] of [[[-.14, E - .12], [a, G + .02]], [[L + .14, E - .12], [L - a, G + .02]]]) K.prism([p, q, [q[0], q[1] + .17], [p[0], p[1] + .17]], [], -.3, .3, dk, M.WOOD); K.box(a - .1, L - a + .1, -.2, .34, G - .04, G + .08, dk, M.WOOD);
  // ostatní stěny a střecha: hřeben kolmo k ulici
  along(F, Q, (l, i) => { face(K, l, E, i == 1 ? [2.5, 5, 7.5].flatMap(u => [1.2, 4.6].map(y => ({u, y, w: 1, h: 1.4}))) : [], O); if (i == 1) K.prism([[0, E], [l, E], [l / 2, R]], [], -.2, 0, c); });
  F(0, 0, L, 0); const e = .3, f = [-.25, .3], T0 = [m, f[0], R + .08], T1 = [4.45, -17.1, R + .08]; slope(K, [[-.12, e, E], [a, e, G + .12], T0, T1, [-.6, -17.7, E]], mt, M.SEAM); slope(K, [[L + .12, e, E], [L - a, e, G + .12], T0, T1, [9.5, -16.7, E]], mt, M.SEAM); slope(K, [[a - .06, e + .06, G + .1], [L - a + .06, e + .06, G + .1], T0], mt, M.SEAM);
  K.box(L - .06, L + .06, .06, .18, 0, 6.6, hex(0x8b9092), M.SHEET, false); K.lathe(L, .16, 6.55, [[.07, 0], [.17, .14], [.17, .5], [0, .5]], 8, hex(0x8b9092), M.SHEET); K.box(-.05, .06, .06, .17, 0, 6.9, dk, M.SHEET, false);
}

export default [[KN, kneissl], [D20, house20], [D25, house25], [D31, house31]];
