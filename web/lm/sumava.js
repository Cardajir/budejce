// Sídliště Šumava: obchodní středisko s podloubím, zdravotní středisko a žlutý panelový dům s oblými balkony
import {M, hex, rect, text, bands, site} from '../kit.js';

const O = {k: 0, dp: -.16};
// semínka oken s bílým rámem: stejný výpočet jako ve shaderu skla
const fc = v => v - Math.floor(v), SEED = Array.from({length: 254}, (_, i) => i + 1).filter(v => { let x = fc(v * 123.34), y = fc(7.7 * 456.21); const d = x * (x + 45.32) + y * (y + 45.32); return fc((x + d) * (y + d)) < .7; });
const sd = n => (SEED[Math.floor(Math.abs(n)) * 37 % SEED.length] + .5) / 255;
const face = (K, L, H, ws, {c, k = 0, rev = c, h0 = -1.5, dp = -.16, s = 0}) => { K.prism([[0, h0], [L, h0], [L, H], [0, H]], ws.map(q => rect(q.u, q.y, q.w, q.h)), dp, 0, c, k, rev); ws.forEach((q, i) => K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, dp + .08, q.t, sd(s + i + L * 3), q.m)); };
const deck = (K, F, u0, u1, d0, d1, h, c) => { F(0, 0, 1, 0); K.quad(K.w(u0, d0, h), K.w(u0, d1, h), K.w(u1, d1, h), K.w(u1, d0, h), K.n(0, 0, 1), c, 0); };
const pl = hex(0xaeb0ab), dk = hex(0x1d2023), md = hex(0x8d8f8e), rf = hex(0x7b8080), fr = hex(0x33363a);

// ---------- obchodní středisko: u běží po západním průčelí od severu k jihu
const OB = {A: [-2042.3, 833.5], u: [.193, -.9812], box: [2, 60, -30, -2], at: [3, 30, 58], solid: Array.from({length: 9}, (_, i) => [9.5 + i * 5.95, 10.9 + i * 5.95, 6.2, 7.6])};
function shop(K, z) {
  const F = site(K, OB, z), W = 61.7, D = 31.6, G = 4.1, S = 4.5, B = 10.3, E = 11.35, n = 24, w = W / n, R = -3;
  const bl = hex(0x8b979c), sl = hex(0xb9b8b1), wh = hex(0xc4c6c5);
  // horní patra: tmavá skla a bílé svislé lišty, v každém poli dvojice oken nad sebou
  F(0, 0, W, 0); K.box(0, W, -.35, -.1, S, B, dk);
  for (let i = 0; i < n; i++) { const u = i * w;
    for (const [j, a] of [[0, u + .98], [1, u + 2.02]]) for (const [y, h] of [[4.68, 1.8], [7.98, 1.9]]) K.glass(a, y, 1, h, -.07, 0, sd(i * 4 + j * 2 + (y > 6)), 0);
    for (const e of [0, .46, 1.5, 2.54]) K.box(u + e - .035, u + e + .035, -.1, .08, S, B, wh, M.SHEET, false); }
  K.box(W - .035, W, -.1, .08, S, B, wh, M.SHEET, false); for (const h of [6.52, 7.24, 7.92, 9.94]) K.box(0, W, -.1, .01, h, h + .05, md, M.SHEET);
  // podloubí: deska, dvě řady sloupů, výklady s nadsvětlíky a tmavý sokl
  K.box(-.3, W + .3, R - .3, 1.15, G, S, sl); K.box(0, W, R - .45, R - .3, -1.5, G, fr);
  for (let i = 0; i <= 10; i++) { const u = .85 + i * 6; K.box(u - .2, u + .2, .45, .85, -1, G, wh); K.box(u - .19, u + .19, R + .05, R + .4, -1, G, md); }
  for (let i = 0; i < 30; i++) { const a = W / 30, u = (i + .5) * a, door = i % 7 == 4; K.glass(u, door ? 0 : .3, a - .1, door ? 2.9 : 2.6, R - .1, door ? 2 : 1, (i * .377) % 1, door ? 2 : 0); K.glass(u, 3.02, a - .1, 1, R - .1, 3, i / 30, 0); K.box(u - a / 2 - .04, u - a / 2 + .04, R - .3, R, -1, G, fr, M.SHEET, false); if (!door) K.box(u - a / 2, u + a / 2, R - .3, R - .06, -1, .28, md, M.STONE); }
  // plechový pás pod střechou
  const wall = (a, b, y0, L = F(...a, ...b)) => { K.box(0, L, -.4, .02, y0, B, bl, M.SHEET); const q = Math.round(L / 3); for (let i = 0; i <= q; i++) K.box(i * L / q - .03, i * L / q + .03, .02, .05, y0, B, md, M.SHEET, false); return L; };
  for (const [a, b] of [[[0, 0], [W, 0]], [[W, 0], [W, -D]], [[W, -D], [0, -D]], [[0, -D], [0, 0]]]) { const L = F(...a, ...b); K.box(-.02, L + .02, -.45, .12, B, E, bl, M.SHEET); K.box(-.05, L + .05, -.5, .17, E, E + .08, wh, M.SHEET); }
  // boky a zásobovací strana
  wall([0, -D], [0, 0], S); wall([W, 0], [W, -D], S);
  for (const [a, b] of [[[0, -D], [0, R]], [[W, R], [W, -D]]]) { const L = F(...a, ...b); K.box(0, L, -.4, 0, -1.5, S, pl); }
  { const L = F(W, -D, 0, -D); K.box(0, L, -.4, 0, -1.5, B, pl); for (const y of [5.2, 8.1]) for (let i = 0; i < 20; i++) K.glass(1.6 + i * 3.08, y, 2.3, 1.4, .02, 0, sd(i * 2 + (y > 6) + 40), 1); for (let i = 0; i < 7; i++) K.box(4 + i * 8.6, 7 + i * 8.6, 0, .04, 0, 2.9, md, M.SHEET); K.box(0, L, 0, 2.6, 3.3, 3.55, sl); }
  // střecha: vyvýšená střední část, strojovna, odvětrání a antény
  deck(K, F, 0, W, -D, 0, E, rf); K.box(19.2, 43.1, -19.8, -6.2, E, 13.1, rf, M.SHEET); K.box(19, 43.3, -20, -6, 13.1, 13.2, md, M.SHEET); K.box(31, 36.4, -28.8, -23.8, E, 14.4, md);
  for (const [u, d] of [[6, -6], [12.5, -5.5], [8, -20], [22, -23.5], [23, -26], [49, -5.5], [49, -9], [55.5, -5], [48.5, -24], [54.5, -21], [54, -24]]) K.lathe(u, d, E, [[.3, 0], [.3, .55], [.45, .6], [0, .8]], 6, pl, M.SHEET);
  for (const [u, d] of [[44.5, -3.5], [47.5, -4], [50, -3.5], [52.5, -4]]) { K.lathe(u, d, E, [[.05, 0], [.05, 3]], 5, md, M.SHEET); for (let i = 0; i < 3; i++) { const a = i * 2.1; K.box(u + Math.cos(a) * .35 - .09, u + Math.cos(a) * .35 + .09, d + Math.sin(a) * .35 - .06, d + Math.sin(a) * .35 + .06, E + 1.6, E + 3.1, pl, M.SHEET); } }
  // reklamní pás na jižním konci průčelí
  F(0, 0, W, 0); K.box(54.2, 61.2, .12, .2, B + .02, E - .04, wh, M.SHEET); text(K, 57.2, B + .28, .62, 'IZOGARANT', .23, dk, M.SHEET);
  // betonové květináče na dlažbě před podloubím
  for (let i = 0; i < 9; i++) { const u = 10.2 + i * 5.95; K.lathe(u, 6.9, -.4, [[.75, 0], [.75, .85], [.6, .85], [.55, .72], [0, .72]], 8, pl, M.STONE); K.lathe(u, 6.9, .3, [[.5, 0], [.42, .3], [0, .45]], 6, hex(0x4c5f35)); }
}

// ---------- zdravotní středisko: u po jižním průčelí od západu k východu
const ZS = {A: [-2087.5, 865.5], u: [.9796, .2012], box: [1, 37.5, -19, 6], at: [2, 19, 36], solid: []};
function health(K, z) {
  const F = site(K, ZS, z), W = 37.8, D = 19.6, G = 3.9, E = 7.85, w = 2.7;
  const tn = hex(0xbcae92), or = hex(0xb9794c), br = hex(0x94795a), wh = hex(0xc6c8c6), blu = hex(0x2272ad);
  // patro: okna v pásu, mezi nimi oranžová pole
  const upper = (a, b, y0 = G) => { const L = F(...a, ...b), n = Math.round(L / w), e = L / n; face(K, L, E, Array.from({length: n}, (_, i) => ({u: (i + .5) * e, y: 5.05, w: 2.1, h: 1.4, t: 0, m: 1})), {...O, c: tn, rev: wh, h0: y0}); for (let i = 1; i < n; i++) K.box(i * e - .27, i * e + .27, 0, .03, 5.5, 6.05, or, 0, false); bands(K, 0, L, [[6.72, 6.8, .04], [E - .02, E + .1, .08]], wh, M.SHEET); return L; };
  upper([0, 0], [W, 0]);
  // přízemí: vlevo hladká hnědá stěna, dál prosklené
  K.box(0, 5.4, -.4, 0, -1.5, G, br); K.box(5.4, W, -.6, -.42, -1.5, G, fr);
  for (let i = 0; i < 16; i++) { const a = (W - 5.4) / 16, u = 5.4 + (i + .5) * a, door = i == 1 || i == 8; K.glass(u, door ? 0 : .35, a - .1, door ? 2.6 : 2.2, -.3, door ? 2 : 0, sd(i + 9), door ? 2 : 1); K.glass(u, 2.7, a - .1, 1, -.3, 5, i / 16, 0); K.box(u - a / 2 - .04, u - a / 2 + .04, -.42, -.2, -1, G, wh, M.SHEET, false); if (!door) K.box(u - a / 2, u + a / 2, -.42, -.24, -1, .32, tn); }
  K.box(5.4, W, -.42, -.18, 2.58, 2.68, wh, M.SHEET);
  // stříška na sloupcích s modrým nápisem podél hrany
  K.box(-.2, 36.4, 0, 6.1, G, G + .28, hex(0xb4b2aa)); K.box(-.24, 36.44, 6.1, 6.16, G - .04, G + .34, md, M.SHEET);
  for (let i = 0; i < 6; i++) K.box(.7 + i * 6.3, .95 + i * 6.3, 5.4, 5.65, -1, G, wh, M.SHEET);
  { const s = .62, y = G + .5; K.box(1.7, 14.6, 5.96, 6.02, y - .1, y - .03, md, M.SHEET); for (const u of [2, 5, 8, 11, 14.3]) K.box(u - .03, u + .03, 5.94, 6, G + .28, y, md, M.SHEET); letters(K, 7.9, y, s, blu); }
  // ostatní strany a střecha
  for (const [a, b] of [[[W, 0], [W, -D]], [[W, -D], [0, -D]], [[0, -D], [0, 0]]]) { const L = upper(a, b); face(K, L, G, Array.from({length: Math.floor(L / 5.4)}, (_, i) => ({u: 2.7 + i * 5.4, y: 1, w: 2.1, h: 1.5, t: 0, m: 1})), {...O, c: tn, rev: wh}); }
  deck(K, F, 0, W, -D, 0, E - .15, rf); for (const [a, b] of [[[0, 0], [W, 0]], [[W, 0], [W, -D]], [[W, -D], [0, -D]], [[0, -D], [0, 0]]]) { const L = F(...a, ...b); K.box(0, L, -.4, -.02, E - .3, E + .08, wh); }
  F(0, 0, 1, 0); K.box(19.3, 22.8, -10.8, -7.6, E - .2, 10.2, tn);
}
// nápis s háčky a čárkou nad písmeny
function letters(K, m, y, s, c) {
  const q = K.su, p = s * .92, w = s * .62, u = m / .72; K.su = .72; text(K, u, y, s, 'ZDRAVOTNICKE ZARÍZENÍ SUMAVA', 6.04, c, M.SHEET);
  const x = i => u - (28 * p - (p - w)) / 2 + i * p, bar = (i, a, b, e, f) => { const A = x(i) + a * w, B = x(i) + e * w; K.prism([[A - .05, y + b * s], [A + .05, y + b * s], [B + .05, y + f * s], [B - .05, y + f * s]], [], 6.04, 6.09, c, M.SHEET); };
  bar(11, .4, 1.12, .75, 1.35); for (const i of [15, 22]) { bar(i, .5, 1.12, .15, 1.35); bar(i, .5, 1.12, .85, 1.35); } K.su = q;
}

// ---------- panelový dům: žluté zateplení, krémové pásy a oblé balkony se stříškami
const PD = {A: [-2048.3, 862.1], u: [.9792, .2029], box: [20, 32, -9, -3], at: [2, 25, 48], solid: []};
function panel(K, z) {
  const F = site(K, PD, z), W = 50.7, D = 12.65, H = 20.36, n = 14, w = W / n, P = 2.8, bal = [1, 3, 5, 8, 10, 12];
  const ye = hex(0xc4ab74), cr = hex(0xc5c1b1), oc = hex(0xbf9d5e), gr = hex(0x9b9c98), bz = hex(0x8d7a62);
  // pás zdi mezi výškami a, b s oknem nebo bez
  const cell = (f, i, a, b, c, q) => { f(i * w, (i + 1) * w); face(K, w, b, q ? [q] : [], {...O, c, rev: cr, h0: a, s: i * 7 + a}); };
  for (const south of [1, 0]) { const f = south ? (a, b) => F(a, 0, b, 0) : (a, b) => F(W - a, -D, W - b, -D);
    for (let i = 0; i < n; i++) for (let k = 0; k < 7; k++) {
      const pale = i == 4 || i == 9, band = i == 0 && south && (k == 3 || k == 5), y = P * k + .7, b = south && bal.includes(i), q = {u: w / 2, y: y + .1, w: b ? 1.95 : 2.05, h: 1.45, t: 0, m: 1}, c = pale || k < 2 ? cr : ye;
      cell(f, i, k ? y : -1.5, y + 1.65, band ? cr : c, q); cell(f, i, y + 1.65, k == 6 ? H : y + P, pale || k < 1 ? cr : ye); }
    f(0, W); for (let i = 0; i < n; i++) for (let k = 0; k < 7; k++) K.box((i + .5) * w - 1.1, (i + .5) * w + 1.1, 0, .1, P * k + .74, P * k + .8, gr, M.SHEET, false);
    if (!south) for (const u of [9, 23.5, 41]) { K.glass(u, 0, 1.7, 2.3, .03, 2, u / 50, 2); K.box(u - 1.4, u + 1.4, 0, 1.3, 2.45, 2.6, gr); } }
  // štíty se dvěma světlými pruhy
  for (const [a, b] of [[[0, -D], [0, 0]], [[W, 0], [W, -D]]]) { const L = F(...a, ...b); for (const [y, t, c] of [[-1.5, 5.15, cr], [5.15, 9.1, ye], [9.1, 10.75, cr], [10.75, 14.7, ye], [14.7, 16.35, cr], [16.35, H, ye]]) face(K, L, t, [], {...O, c, h0: y}); }
  // balkony: půlkruhová deska a plné zábradlí, nahoře vypouklá stříška na vzpěrách
  F(0, 0, W, 0); const N = 8, arc = (r, e) => Array.from({length: N + 1}, (_, j) => { const a = Math.PI * j / N; return [-Math.cos(a) * r, Math.sin(a) ** .8 * e]; });
  for (const i of bal) { const u = (i + .5) * w, p = arc(1.32, 1.15), g = arc(1.25, 1.08);
    for (let k = 1; k < 7; k++) { const y = P * k - .05;
      for (let j = 0; j < N; j++) { const [a, b] = p[j], [c, d] = p[j + 1], [e, f] = g[j], [q, r] = g[j + 1], l = Math.hypot(c - a, d - b), nn = K.n(-(d - b) / l, (c - a) / l, 0), wq = (x, v, h) => K.w(u + x, v, h);
        K.quad(wq(a, b, y + .16), wq(c, d, y + .16), wq(c, d, y + 1.12), wq(a, b, y + 1.12), nn, oc); K.quad(wq(e, f, y), wq(q, r, y), wq(q, r, y + 1.12), wq(e, f, y + 1.12), nn.map(v => -v), cr); K.quad(wq(a, b, y), wq(c, d, y), wq(c, d, y + .16), wq(a, b, y + .16), nn, gr);
        K.quad(wq(a, b, y + 1.12), wq(c, d, y + 1.12), wq(q, r, y + 1.12), wq(e, f, y + 1.12), K.n(0, 0, 1), gr, M.SHEET); K.tri(wq(0, 0, y), wq(a, b, y), wq(c, d, y), K.n(0, 0, -1), gr); K.tri(wq(0, 0, y + .14), wq(a, b, y + .14), wq(c, d, y + .14), K.n(0, 0, 1), gr); } }
    const t = [-1.6, -.8, 0, .8, 1.6].map(x => [x, H - .55 + .32 * (1 - (x / 1.6) ** 2)]); K.prism([...t.map(q => [u + q[0], q[1]]), ...t.map(q => [u + q[0], q[1] + .08]).reverse()], [], .02, 1.3, bz, M.SHEET);
    for (const e of [-1.35, 1.35]) K.limb([u + e, .04, H - 1.3], [u + e, 1.1, H - .5], .03, .03, bz, M.SHEET, 4); }
  // střecha s nízkou atikou, strojovny a antény
  deck(K, F, 0, W, -D, 0, H - .12, hex(0xa3a19a)); for (const [a, b] of [[[0, 0], [W, 0]], [[W, 0], [W, -D]], [[W, -D], [0, -D]], [[0, -D], [0, 0]]]) { const L = F(...a, ...b); K.box(0, L, -.4, .06, H - .02, H + .1, gr, M.SHEET); }
  F(0, 0, 1, 0); for (const u of [7.8, 22.3, 40]) { K.box(u, u + 3.2, -11.6, -5.8, H - .2, H + 2.1, cr); K.box(u - .1, u + 3.3, -11.7, -5.7, H + 2.1, H + 2.2, fr, M.SHEET); K.lathe(u - 1, -5, H - .2, [[.25, 0], [.25, .7], [0, .85]], 6, gr, M.SHEET); K.lathe(u + 4.2, -6.5, H - .2, [[.03, 0], [.03, 4.2]], 4, fr, M.SHEET); for (const h of [3, 3.5, 3.9]) K.box(u + 3.8, u + 4.6, -6.52, -6.48, H + h - .3, H + h - .27, fr, M.SHEET, false); }
}

export default [[OB, shop], [ZS, health], [PD, panel]];
