// Fr. Ondříčka na sídlišti Vltava: kulturní dům Vltava, obchodní pavilon na jižní straně, plachta s přístřeškem na upraveném náměstí a pětisekční panelák
import {M, hex, mix, face, bands, site} from '../kit.js';

const rnd = (i, j) => Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;
const deck = (K, u0, u1, d0, d1, h, c, k = 0, s = 1) => K.quad(K.w(u0, d0, h), K.w(u0, d1, h), K.w(u1, d1, h), K.w(u1, d0, h), K.n(0, 0, s), c, k);

// ---------- kulturní dům: u běží po západním průčelí od severu k jihu, d > 0 je do náměstí
const KD = {A: [-1386.2, 1779.3], u: [-.01065, -.99994], box: [20, 60, -40, -4], at: [4, 40, 80], solid: []};
function house(K, z) {
  const F = site(K, KD, z), W = 84.6, B = -15.2, E = -60, N0 = 21.9, S0 = 53.4, G = 3.4, U = 3.78, R = 7.9, T = 8.62, D = 3.2, C0 = 34.5, C1 = 52.7;
  const con = hex(0xaaa69c), lt = hex(0xbab6ac), wal = hex(0x918d85), rf = hex(0x55565a), dk = hex(0x3b3d40), red = hex(0x5e2426), trav = hex(0xa0937f), stl = hex(0x8f9292);
  const O = {c: wal, k: 0, rev: con, dp: -.2};
  // boky a dvorní strany
  const side = (a, b, c, d, up = 1) => { const L = F(a, b, c, d), n = Math.floor((L - 1) / 3.1), q = [], o = (L - n * 3.1) / 2; for (let i = 0; i < n; i++) { const u = o + (i + .5) * 3.1; q.push({u, y: 1, w: 2.2, h: 1.5, m: 2, t: 0}); if (up) q.push({u, y: 4.9, w: 2.4, h: 1.9, m: 2, t: 0}); } face(K, L, R, q, {...O, c: con}); K.box(-.6, L + .6, -.4, .6, R, T, lt); K.box(0, L, 0, .06, G, U, lt, 0, false); };
  side(W, 0, W, B); side(W, B, S0, B); side(S0, B, S0, E, 0); side(S0, E, N0, E); side(N0, E, N0, B); side(N0, B, 0, B); side(0, B, 0, 0);

  F(0, 0, W, 0);
  deck(K, -.5, W + .5, B - .5, D, T - .08, rf); deck(K, N0 - .5, S0 + .5, E - .5, B - .5, T - .08, rf);
  // střešní deska a deska nad přízemím, uprostřed vysunutá
  K.box(-.6, W + .6, -.3, D, R, T, lt); K.box(-.7, W + .7, D, D + .12, R + .34, T + .05, lt); K.box(C0 - .3, C1 + .6, D + .12, 3.8, R + .1, T - .1, lt); K.box(-.5, W + .5, -.3, D, G, U, con); K.box(-.5, W + .5, D, D + .1, G + .14, U + .04, lt);
  // přízemí: šedá zeď s okny, uprostřed prosklený vstup s tmavě červenými rámy
  const bay = [], add = (a, n, w) => { for (let i = 0; i < n; i++) bay.push(a + (i + .5) * w); }; add(0, 11, 3.05); add(53.6, 10, 3.1);
  face(K, C0, G, bay.filter(u => u < C0).map(u => ({u, y: 1, w: 2.7, h: 2.1, t: 5, m: 1})), O);
  { F(C1, 0, W, 0); face(K, W - C1, G, bay.filter(u => u > C0).map(u => ({u: u - C1, y: 1, w: 2.7, h: 2.1, t: 5, m: 1})), O); F(0, 0, W, 0); }
  { const n = 7, w = (C1 - C0) / n; K.box(C0, C1, -.3, 0, -1.5, .05, wal); K.box(C0, C1, -.3, .05, 2.75, G, red); for (let i = 0; i < n; i++) { const u = C0 + (i + .5) * w, door = i > 3 && i < 6; K.glass(u, .05, w - .1, 2.7, -.1, 1, i * .31 % 1, 1); K.box(u - w / 2 - .07, u - w / 2 + .07, -.2, .08, 0, 2.8, red, 8, false); if (door) { K.box(u - w / 2, u + w / 2, -.1, .06, 2.1, 2.22, stl, 8, false); for (const e of [-.7, 0, .7]) K.box(u + e - .04, u + e + .04, -.1, .06, .05, 2.1, stl, 8, false); } } }
  // sloupy v podloubí, u středu zdvojené
  for (const u of [.3, 8.9, 15, 21.1, 27.2, 33.5, 34.6, 53.6, 59.8, 66, 72.2, 78.4, 84.3]) K.box(u - .22, u + .22, 2.35, 2.8, -1.2, G, lt); for (const u of [40.6, 46.7]) K.box(u - .2, u + .2, 2.35, 2.75, -1.2, G, lt);
  // patro: hluboká svislá žebra a zasazené prosklení
  for (const [a, n, w] of [[0, 11, 3.05], [53.6, 10, 3.1]]) {
    F(a, 1.3, a + n * w, 1.3); const q = []; for (let i = 0; i < n; i++) { const u = (i + .5) * w; q.push({u, y: 3.95, w: 2.5, h: 1, t: 3, m: 1}, {u, y: 5.1, w: 2.5, h: 2.6, t: i % 3 ? 3 : 5, m: 2}); } K.prism([[0, U], [n * w, U], [n * w, R], [0, R]], q.map(o => [[o.u - o.w / 2, o.y], [o.u + o.w / 2, o.y], [o.u + o.w / 2, o.y + o.h], [o.u - o.w / 2, o.y + o.h]]), -.2, 0, lt, 0); q.forEach((o, i) => K.glass(o.u, o.y - .04, o.w + .08, o.h + .08, -.1, o.t, i * .377 % 1, o.m));
    for (let i = 0; i <= n; i++) K.box(i * w - .14, i * w + .14, i == 0 || i == n ? -1.3 : 0, 1.72, U, R, lt);
  }
  F(0, 0, W, 0);
  // foyer: prosklená stěna přes celé patro, zábradlí s plakáty
  { const n = 14, w = (C1 - C0) / n; K.box(C0, C1, -.3, .3, R - .5, R, dk); for (let i = 0; i < n; i++) { const u = C0 + (i + .5) * w; K.glass(u, U, w - .06, 1.7, .2, 5, i * .29 % 1, 1); K.glass(u, U + 1.75, w - .06, R - .5 - U - 1.75, .2, i % 4 ? 3 : 5, i * .47 % 1, 1); K.box(u - w / 2 - .05, u - w / 2 + .05, .1, .34, U, R - .5, i % 2 ? dk : stl, 8, false); } K.box(C0, C1, .1, .32, U + 1.66, U + 1.8, stl, 8);
    K.box(C0 + .2, C1 + .8, 2.85, 2.95, U + .1, U + 1.25, dk, 8); for (const u of [40.6, 46.7]) K.box(u - .14, u + .14, 2.4, 2.7, U, R, lt); K.box(43.3, 45.4, 2.95, 2.99, U + .25, U + 1.15, hex(0x7fa0ae), 6, false); K.box(47.4, 50.2, 2.95, 2.99, U + .15, U + 1.2, hex(0x8c3a52), 6, false); K.box(48.3, 50, 2.99, 3.01, U + .45, U + .8, hex(0xb56a3c), 6, false); }

  // sál: pás oken a nad ním předsazený travertinový obklad
  const a = 34.8, b = 53.35, c = -5.2, e = -54, H = 14.85, Q = 12.1;
  const clad = (L, s) => { K.box(-.3, L + .3, -.4, .3, Q, H, hex(0x6f6657)); const n = Math.round((L + .6) / .62), w = (L + .6) / n, r = (H - Q - .12) / 3; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const x = -.3 + i * w, y = Q + j * r, t = mix(trav, rnd(i + s, j) > .5 ? hex(0xb8ac98) : hex(0x82766a), .5 * rnd(i, j + s)); K.quad(K.w(x + .015, .315, y + .015), K.w(x + w - .015, .315, y + .015), K.w(x + w - .015, .315, y + r - .015), K.w(x + .015, .315, y + r - .015), K.n(0, 1, 0), t, M.STONE); } K.box(-.36, L + .36, -.4, .36, H - .1, H + .05, dk, 8); };
  { const L = F(a, c, b, c), q = []; for (let g = 0; g < 3; g++) for (let i = 0; i < 4; i++) q.push({u: .75 + g * 5.95 + (i + .5) * 1.29, y: 10, w: 1.24, h: 1.65, t: 5, m: 1}); face(K, L, Q, q, {c: con, k: 0, rev: dk, dp: -.2, h0: T - .3}); clad(L, 1); }
  { const L = F(b, c, b, e); K.box(0, L, -.4, 0, T - .3, Q, con); clad(L, 7); } { const L = F(b, e, a, e); K.box(0, L, -.4, 0, T - .3, Q, con); clad(L, 13); } { const L = F(a, e, a, c); K.box(0, L, -.4, 0, T - .3, Q, con); clad(L, 19); }
  F(0, 0, W, 0); deck(K, a, b, e, c, H, hex(0x9c9d9b), M.SHEET); K.box(a, b, -40.3, -39.9, H, H + .12, stl, 8); for (const u of [41, 42.2]) K.lathe(u, -14, H, [[.06, 0], [.04, 2.4], [0, 2.45]], 5, stl, 8);
}

// ---------- pavilon: u běží po severním průčelí od východu k západu, d > 0 je do náměstí
const PV = {A: [-1382.7, 1684.75], u: [-.9999, .0121], box: [10, 40, -28, -4], at: [3, 25, 46], solid: []};
function shops(K, z) {
  const F = site(K, PV, z), W = 49.5, V = -30, G = 2.9, H = 8.05, wt = hex(0xb9bab8), br = hex(0x8f654b), bd = hex(0x4f372c), gr = hex(0x9a9b98), dr = hex(0x8c2a22), or = hex(0x9a5232), rf = hex(0x5f6668);
  F(0, 0, W, 0);
  // terakotová atika, pás oken v bílém poli a tmavá deska nad přízemím
  K.box(0, W + .12, -.4, .28, 6.75, H, br); K.box(0, W + .16, -.4, .34, H, H + .1, bd, 8); K.box(0, W + .1, -3, .24, G, 3.38, bd, 0);
  { const n = 32, w = 1.45, q = []; for (let i = 0; i < n; i++) q.push({u: .5 + (i + .5) * w, y: 5, w: 1.18, h: 1.45, t: 0, m: 1}); K.box(47, W, -.4, .12, 3.38, 6.75, br);
    K.prism([[0, 3.38], [47, 3.38], [47, 6.75], [0, 6.75]], q.map(o => [[o.u - .59, 5], [o.u + .59, 5], [o.u + .59, 6.45], [o.u - .59, 6.45]]), -.12, .1, wt, 0); q.forEach((o, i) => K.glass(o.u, 4.97, 1.24, 1.51, -.04, 0, i * .377 % 1, 1)); for (let i = 0; i <= n; i += 2) K.box(.47 + i * w, .53 + i * w, .1, .125, 3.4, 4.95, hex(0x9d9e9c), 0, false); K.box(0, 47, .1, .18, 4.88, 4.96, wt, 0, false); }
  // přízemí ustoupené pod patro: východní polovina oranžové pilíře a červené dveře obchodů, západní konec plná šedá zeď
  { const e = 45, n = 14, w = e / n; K.box(0, e, -3, -2.5, -2, .1, gr); for (let i = 0; i < n; i++) { const u = (i + .5) * w, sh = i < 7, door = sh && i % 2; K.glass(u, .1, w - .3, 2.45, -2.6, door ? 2 : 1, i * .31 % 1, 1); K.box(u - w / 2 - .2, u - w / 2 + .2, -2.9, -2.4, -.5, G, sh ? or : gr); if (door) { K.box(u - .75, u + .75, -2.6, -2.5, .1, .5, dr, 8, false); for (const s of [-1, 1]) K.box(u + s * .68 - .08, u + s * .68 + .08, -2.6, -2.5, .1, 2.4, dr, 8, false); K.box(u - .75, u + .75, -2.6, -2.5, 2.2, 2.45, dr, 8, false); } } K.box(0, e, -3, -2.45, 2.5, G, dr, 8);
    K.box(e, W, -3.4, 0, -2, G, gr); for (let i = 0; i < 6; i++) K.box(.1 + i * 9 - .0, .5 + i * 9, -.5, -.1, -1.2, G, gr); K.box(46, 48, 0, .03, 2.2, 2.7, bd, 8, false); }
  // západní bok, jižní dvůr, dělicí zeď k vedlejšímu pavilonu
  { const L = F(W, 0, W, V), q = []; for (let i = 0; i < 12; i++) q.push({u: 5 + i * 1.95, y: 5, w: 1.4, h: 1.45, t: 0, m: 1}); K.prism([[0, G], [L, G], [L, 6.75], [0, 6.75]], q.map(o => [[o.u - .7, 5], [o.u + .7, 5], [o.u + .7, 6.45], [o.u - .7, 6.45]]), -.2, 0, br); q.forEach((o, i) => K.glass(o.u, 4.97, 1.46, 1.51, -.1, 0, i * .53 % 1, 1)); K.box(0, L, -.4, 0, -2.5, G, gr); K.box(0, L, -.4, .12, 6.75, H, br); K.box(0, L, -.4, .16, H, H + .1, bd, 8); }
  { const L = F(W, V, 0, V), q = []; for (let i = 0; i < 22; i++) q.push({u: 1.7 + i * 2.2, y: 5, w: 1.6, h: 1.45, t: 0, m: 1}); for (const u of [6, 14, 22, 30, 38]) q.push({u, y: -.9, w: 2.6, h: 2.9, t: 2, m: 1}); face(K, L, H, q, {c: gr, k: 0, h0: -2.5, dp: -.2}); K.box(0, L, -.4, .1, H, H + .1, bd, 8); }
  F(0, V, 0, 0); K.box(0, 30, -.4, 0, -2.5, H, gr); F(0, 0, W, 0);
  deck(K, 0, W, V, 0, H - .1, rf); K.box(20, 26, -25, -18.5, H - .1, H + 2, gr); for (const [u, d] of [[8, -16], [12, -24], [38, -20], [34, -10], [42, -13]]) K.box(u - .5, u + .5, d - .5, d + .5, H - .1, H + .4, wt, 8);
}

// ---------- plachta na stožárech u vodního prvku; u na východ, d na jih
const PL = {A: [-1421.2, 1758.3], u: [1, 0], box: [8, 18, 20, 28], at: [0, 8], solid: [[-.15, .15, -.15, .15], [.05, .35, 4.65, 4.95], [7.15, 7.45, 8.85, 9.15], [8.55, 8.85, -4.35, -4.05]]};
function sail(K, z) {
  const F = site(K, PL, z), st = hex(0x9b9ea0), cl = hex(0xb7b0a0), wt = hex(0xb9b9b4); F(0, 0, 1, 0);
  const P = [[0, 0, 4.6], [8.7, -4.2, 2.9], [7.7, 2.5, 3.1], [7.3, 9, 2.95], [.2, 4.8, 2.75]], C = [4, 2.6, 3.05], n = 6;
  // napnutá látka: okraje prohnuté dovnitř, z obou stran
  const pt = (i, s, r) => { const a = P[i], b = P[(i + 1) % 5], k = 4 * s * (1 - s) * .13, e = a.map((v, j) => v + (b[j] - v) * s), o = e.map((v, j) => v + (C[j] - v) * k); return o.map((v, j) => C[j] + (v - C[j]) * r - (j == 2 ? Math.sin(r * Math.PI) * .12 : 0)); };
  for (let i = 0; i < 5; i++) for (let j = 0; j < n; j++) for (const [r0, r1] of [[0, .5], [.5, 1]]) { const q = [pt(i, j / n, r0), pt(i, j / n, r1), pt(i, (j + 1) / n, r1), pt(i, (j + 1) / n, r0)], w = q.map(p => K.w(...p)), v = q.map(p => K.w(p[0], p[1], p[2] - .03)); if (r0) { K.quad(...w, K.n(0, .1, .99), cl, 8); K.quad(...v, K.n(0, -.1, -.99), cl, 8); } else { K.tri(w[0], w[1], w[2], K.n(0, .1, .99), cl, 8); K.tri(v[0], v[1], v[2], K.n(0, -.1, -.99), cl, 8); } }
  for (const [i, h] of [[0, 4.95], [1, 3], [3, 3.05], [4, 2.85]]) { K.lathe(P[i][0], P[i][1], -.8, [[.1, 0], [.1, h + .8], [0, h + .82]], 10, st, M.SHEET); K.lathe(P[i][0], P[i][1], -.8, [[.2, 0], [.2, .85], [0, .86]], 8, st, M.SHEET); }
  for (const [a, b] of [[0, 1], [0, 4], [4, 3]]) K.limb([P[a][0], P[a][1], P[a][2] + .2], [P[b][0], P[b][1], P[b][2] + .08], .06, .06, st, M.SHEET);
}

// ---------- pětisekční panelák podél parkoviště: u běží po jižním průčelí od západu k východu, d > 0 je do ulice
const PB = {A: [-1728.3, 2612.4], u: [.99996, -.0088], box: [2, 125, -9, -2], at: [5, 60, 120], solid: []};
const LOOK = [ // stěna, pilíř a zapuštěná část, rizalit, bok rizalitu, balkony
  [0xc49873, 0x92a7b1, 0xa8a2ac, 0x978b8c, 0x8794ab], [0x908d9b, 0x9c7838, 0x9693a0, 0x9c7838, 0xb05a35], [0xc9a377, 0x9a7a42, 0xa9a4ae, 0x9b9893, 0xb09a86],
  [0xbd8058, 0xa65c36, 0xb3a493, 0xa39382, 0x7c2f33], [0xbd8058, 0x8f4a37, 0xb3a493, 0xa39382, 0xa09789]].map(q => q.map(c => { const v = hex(c), g = v[0] * .3 + v[1] * .5 + v[2] * .2; return mix(v, [g, g, g], .3); }));
function block(K, z) {
  const F = site(K, PB, z), S = 25.44, W = S * 5, P = 2.4, FH = 2.8, H = 25.7, pl = hex(0x70463a), wt = hex(0xb9b8b4), gb = hex(0x9d9190), rf = hex(0x86847f), tq = hex(0x6da698), con = hex(0x9c9a95), dk = hex(0x4b4e52);
  const fl = [0, 1, 2, 3, 4, 5, 6, 7], win = (u, w = 1.7) => fl.map(i => ({u, y: P + FH * i + .95, w, h: 1.5, t: 0, m: 1})), door = u => fl.map(i => ({u, y: P + FH * i + .12, w: 1.5, h: 2.33, t: 0, m: 1}));
  // úsek zdi: sokl, omítka (od výšky Y nahoru jiná barva), závětrná lišta atiky
  const seg = (a, b, c, d, col, q = [], top = H, low = null, Y = 0) => { const L = F(a, b, c, d), put = (h0, h1, cc) => face(K, L, h1, q.filter(o => o.y > h0 && o.y < h1), {c: cc, k: 0, rev: cc, h0, dp: -.16}); if (low) { put(P, Y, low); put(Y, top, col); } else put(P, top, col); K.box(0, L, -.3, -.04, -1.6, P, pl, 0, false); K.box(-.03, L + .03, -.25, .05, top, top + .08, dk, 8); for (const o of q) if (o.h < 2) K.box(o.u - o.w / 2, o.u + o.w / 2, 0, .06, o.y - .06, o.y, wt, 8, false); return L; };
  // balkon: deska, plné zábradlí a madlo
  const balcony = (u, w, c) => { for (const i of fl) { const h = P + FH * i, a = u - w / 2, b = u + w / 2; K.box(a, b, 0, 1.15, h - .12, h + .03, con); K.box(a, b, 1.08, 1.15, h + .03, h + 1.02, c, 8, false); K.quad(K.w(a, 1.08, h + .03), K.w(b, 1.08, h + .03), K.w(b, 1.08, h + 1.02), K.w(a, 1.08, h + 1.02), K.n(0, -1, 0), c, 8); for (const x of [a, b - .06]) { K.box(x, x + .06, 0, 1.08, h + .03, h + 1.02, c, 8, false); } } };
  for (let s = 0; s < 5; s++) {
    const o = s * S, [m, p, r, e, bc] = LOOK[s], a = o + 3.4, b = o + 17.8, c = o + 21.9, g = o + S, Y = P + FH * 4 + .4;
    seg(o, -1.2, a, -1.2, p, door(1.75)); balcony(1.75, 2.8, bc);
    seg(a, -1.2, a, 0, p); seg(a, 0, b, 0, m, [...door(1.85), ...win(5.6), ...win(9.1), ...win(12.5)], H, s == 2 ? hex(0xb9a3a3) : null, Y); balcony(1.85, 2.7, bc);
    if (s == 1) for (const i of fl) for (const [x, y] of [[2.62, 4.73], [6.47, 8.23], [9.97, 11.63]]) K.box(x, y, 0, .04, P + FH * i + .95, P + FH * i + 2.45, wt, 0, false);
    seg(b, 0, b, 1.25, e, [], H + .3, s == 2 ? tq : null, Y); seg(b, 1.25, c, 1.25, r, win(2.05), H + .3, s == 2 ? tq : null, Y); seg(c, 1.25, c, -1.2, e, [], H + .3, s == 2 ? tq : null, Y);
    // vchod pod rizalitem
    F(b, 1.25, c, 1.25); K.glass(2.05, 0, 1.9, 2.15, .02, 2, .3 + s * .13, 1); K.box(.6, 3.5, 0, 1.3, 2.25, 2.38, con);
    seg(c, -1.2, g, -1.2, p, win(1.75, 1.5));
    // severní strana: stejné členění, tlumenější barvy (odhad)
    const mn = mix(m, con, .45), pn = mix(p, con, .45);
    seg(g, -11.1, c, -11.1, pn, win(1.75, 1.5)); seg(c, -11.1, c, -12.3, pn); seg(c, -12.3, a, -12.3, mn, [2.2, 5.3, 9.25, 13.2, 16.3].flatMap(u => win(u, u == 9.25 ? 1.2 : 1.7))); seg(a, -12.3, a, -11.1, pn); seg(a, -11.1, o, -11.1, pn, win(1.65, 1.5));
    F(0, 0, 1, 0); deck(K, a, c, -12.3, 0, H - .05, rf); deck(K, b, c, 0, 1.25, H + .05, rf); deck(K, o, a, -11.1, -1.2, H - .05, rf); deck(K, c, g, -11.1, -1.2, H - .05, rf);
    // strojovna výtahu, větráky a anténa
    K.box(o + 10.8, o + 14.6, -12, -6.6, H - .05, H + 2.35, gb); K.box(o + 10.65, o + 14.75, -12.1, -6.5, H + 2.35, H + 2.47, dk, 8); for (const [x, y] of [[7, -5.5], [18, -5]]) K.box(o + x - .45, o + x + .45, y - .45, y + .45, H - .05, H + .6, con); K.lathe(o + 12, -8, H + 2.4, [[.05, 0], [.03, 3.4], [0, 3.45]], 5, con, 8); for (const [h, w] of [[2.4, .8], [2.9, .6], [3.3, .4]]) K.box(o + 12 - w, o + 12 + w, -8.02, -7.98, H + 2.4 + h, H + 2.43 + h, con, 8);
  }
  seg(0, -11.1, 0, -1.2, gb); seg(W, -1.2, W, -11.1, gb);
}

export default [[KD, house], [PV, shops], [PL, sail], [PB, block]];
