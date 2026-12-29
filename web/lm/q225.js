// Pivovar Budvar (sklep s ležáckými tanky, varna, kulové zásobníky, most přes ulici, dvůr s přepravkami), panely na hale
// v Kněžských Dvorech a vedení 110 kV. Půdorysy a výšky z výškopisu a leteckého snímku, místa stožárů z mapy; okna, barvy, nohy, potrubí a nápis jsou odhad.
import {M, hex, mix, site, text, xy} from '../kit.js';

const H = M.SHEET, S = M.SEAM, U = [.8875, -.461], C0 = [144, 2359.4], none = [0, .01, 0, .01];
const cr = hex(0xc9c6bc), wh = hex(0xbfc2c1), pan = hex(0xadb1b1), con = hex(0x9b9992), rf = hex(0x77797a), rl = hex(0xa9a89f), st = hex(0x7d8385), al = hex(0xa9afb1), ss = hex(0xb4babc), dk = hex(0x2c3135), rd = hex(0x9c2a26), cell = hex(0x1b2230), zinc = hex(0x80868a), wire = hex(0x54575a), glas = hex(0x5d4a3a);
// h ve všech částech pivovaru = výška nad hladinou −5 m, země je na západě 2, na východě 7
const SK = {A: C0, u: U, box: [76, 132, -46, 92], at: [0], solid: [[62, 76, -98, -70], [99, 109, 16, 34], [19, 50, 26, 38], [26, 55, 39.5, 49.5]], flat: [[197.83, 2195.26, 16.3], [162.69, 2324.73, 2.4]]};
const VA = {A: C0, u: U, box: none, at: [0], solid: []}, DV = {A: C0, u: U, box: none, at: [0], solid: []};
const KU = {A: [121.5, 2190], u: [1, 0], box: none, at: [0], solid: [[-3, 6, -17, -7], [-6, 4, 8, 18]]};
const MO = {A: [36, 2257.9], u: [.9167, -.3996], box: [58, 68, -3, 3], at: [0], solid: [22, 58, 84, 112].map(u => [u - .5, u + .5, -2.4, 2.4]), gone: [[94.06, 2232.91]]};
const NA = {A: [137.7, 2174.4], u: [.895, -.446], box: none, at: [0], solid: []};
const PV = {A: [858.7, 2374.5], u: [.676, -.737], box: none, at: [0], solid: []};
const base = (K, s, z) => K.frame(...s.A, ...xy(s, 1, 0), z), dark = [0, 0, 0];

function bx(K, a, b, c, d, h0, h1, col, k = 0, bot = false) { K.box(a, b, c, d, h0, h1, col, k, bot); if (c > -.4) K.quad(K.w(a, c, h0), K.w(b, c, h0), K.w(b, c, h1), K.w(a, c, h1), K.n(0, -1, 0), col, k); }
// hala s rovnou střechou a lemem atiky
function blk(K, a, b, c, d, h, col, {k = S, t = al, r = rf, h0 = 0} = {}) { bx(K, a, b, c, d, h0, h - .5, col, k); bx(K, a - .1, b + .1, c - .1, d + .1, h - .5, h, t, H, h0 > 0); K.quad(K.w(a + .3, c + .3, h + .02), K.w(b - .3, c + .3, h + .02), K.w(b - .3, d - .3, h + .02), K.w(a + .3, d - .3, h + .02), K.n(0, 0, 1), r, M.ASH); }
const wall = (F, [a, b, c, d], i) => F(...[[a, d, b, d], [b, d, b, c], [b, c, a, c], [a, c, a, d]][i]);   // 0 jih, 1 východ, 2 sever, 3 západ
const strip = (K, a, b, y, h, w = 3, t = 5, m = 2) => { const n = Math.max(1, Math.round((b - a) / w)), p = (b - a) / n; for (let i = 0; i < n; i++) K.glass(a + (i + .5) * p, y, p - .5, h, .05, t, (i * .377 + a * .13 + y * .21) % 1, m); };
// nerezový ležácký tank: plášť a vypuklé dno nahoře; uvnitř pole je vidět jen vršek, proto o je krajní tank
const tank = (K, u, d, r, h0, h1, i, o) => { const c = mix(ss, [.5, .52, .53], (i * 7 % 5) * .07); if (o) { K.lathe(u, d, 0, [[r, h0], [r, h1 - r * .5], [r * .62, h1 - r * .12], [0, h1]], 10, c, H); K.box(u - .3, u + .3, d - .3, d + .3, h1 - .15, h1 + .35, st, H, false); } else K.lathe(u, d, 0, [[r, h1 - 7], [r, h1 - r * .5], [0, h1]], 8, c, H); };
const pipe = (K, p, r, col) => { for (let i = 1; i < p.length; i++) K.limb(p[i - 1], p[i], r, r, col, H, 6); };

function cellar(K) {
  const z = -5, F = site(K, SK, z), B = () => base(K, SK, z); B();
  // vysoký chladicí blok a tankové pole před ním: osm sloupců, sedm řad
  blk(K, 0, 58, -70, -43, 36, cr, {t: wh, r: rl}); blk(K, 0, 50.6, -42.9, -.4, 6.4, con, {k: 0, r: con});
  for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) if (i < 7 || j < 5) tank(K, 3.6 + i * 6.05, -38.6 + j * 5.95, 2.72, 6.4, j < 5 ? 23.4 : 21.4, i * 3 + j, !i || j > 5);
  for (const d of [-41.7, -35.6, -29.7, -23.7, -17.8, -11.8]) bx(K, 1, 50, d - .35, d + .35, 20.6, 20.75, st, H, true);
  for (let u = .2; u < 42; u += 5.95) K.box(u - .12, u + .12, -.7, -.46, 6.4, 20.6, st, H, false); for (const h of [12, 20.6]) K.box(0, 42, -.7, -.5, h, h + .2, st, H);
  blk(K, 51, 58, -43, -9, 26.4, pan); blk(K, 41.6, 47.6, -12, -5, 24, pan); blk(K, 42, 106, -8, 0, 21.6, pan, {t: st});
  // provozy za tanky, světlíky a potrubní lávka na střeše
  blk(K, 58, 142, -43, -9, 21, wh, {r: rl}); blk(K, 62, 138.6, -98, -43, 19.6, pan); blk(K, 102, 142, -23, -9.8, 26.2, pan); blk(K, 142, 155, -44, -9.8, 22.2, wh); blk(K, 79, 94, -67, -59, 24.4, pan, {h0: 19}); blk(K, 138.6, 149, -84, -66.4, 20.4, pan);
  for (const u of [89.6, 94.6]) bx(K, u, u + .3, -42, -9, 21.8, 22.4, st, H, true); for (let d = -41; d < -9; d += 3.2) bx(K, 89.4, 95.1, d, d + .5, 22, 22.7, al, H, true); for (const [i, h] of [[90.8, 22.9], [92.2, 22.9], [93.5, 22.8]]) pipe(K, [[i, -42, h], [i, -9, h]], .24, ss);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) tank(K, 129.4 + i * 4.9, -63.6 + j * 5.2, 2.2, 15, j < 2 ? 31 : 31.4, i + j * 3, i == 3 || !j); for (const d of [-61, -55.8, -50.6]) bx(K, 127.4, 146, d - .3, d + .3, 29.4, 29.55, st, H, true); blk(K, 126.6, 147.4, -66.4, -44, 17.4, con, {k: 0});
  // přední řada tanků nad dvorem k varně
  blk(K, 112, 154, -9.8, 2, 11, con, {k: 0, r: con}); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) tank(K, 115 + i * 5.2, -6.6 + j * 5.4, 2.3, 11, 24.2, i * 2 + j, j); bx(K, 113, 153.6, -4.2, -3.6, 22, 22.15, st, H, true);
  blk(K, 76, 86, -.2, 8, 14.6, wh, {k: 0});
  // potrubní most k varně
  for (const d of [4, 12]) for (const u of [104.6, 107.4]) K.box(u - .15, u + .15, d - .15, d + .15, 5, 18.4, st, H, false); for (const h of [18.3, 20.2]) for (const u of [104.5, 107.3]) K.box(u, u + .2, -.4, 17, h, h + .2, st, H); for (const u of [105.1, 105.9, 106.8]) pipe(K, [[u, -1, 19], [u, 17, 19]], .26, ss);
  wall(F, [0, 58, -70, -43], 3); K.box(9, 13, 0, .08, 1, 5.6, st, S); wall(F, [42, 106, -8, 0], 0); strip(K, 1.5, 33, 17.2, 1.6, 3.2); strip(K, 3, 33, 11.4, 1.6, 3.2); for (const u of [5, 13, 46, 53]) K.box(u, u + 3.6, 0, .08, 2, 8.6, st, S); strip(K, 44, 60, 17.2, 1.6, 3.2);
  wall(F, [142, 155, -44, -9.8], 1); strip(K, 2, 32, 17.4, 1.6, 3.2); strip(K, 2, 32, 12, 1.6, 3.2);
}
function brew(K) {
  const z = -5, F = site(K, VA, z), B = () => base(K, VA, z); B();
  // varna: hlavní blok s vyšší nástavbou, nižší provozy k tankům a ke dvoru
  blk(K, 99.4, 119.4, 34, 65.6, 28, cr, {r: rl}); blk(K, 119.4, 127.4, 34, 50, 30.4, cr); blk(K, 119.4, 141, 50, 65, 36, cr, {t: wh, r: rl}); blk(K, 109, 155, 13.4, 36, 16.8, wh, {r: rl}); blk(K, 127.4, 155, 36, 61, 20.6, wh); blk(K, 143, 155, 61, 70, 33, pan); blk(K, 141, 155, 70, 93.4, 27.2, pan);
  // stupňovitá střecha mezi varnou a jižním křídlem
  blk(K, 99.4, 143, 65.6, 70, 22.6, wh); blk(K, 99.4, 143, 70, 77, 25.2, wh); blk(K, 103.5, 143, 77, 82, 22.2, wh); blk(K, 98, 143, 82, 97, 28.2, cr, {r: rl});
  for (let i = 0; i < 5; i++) for (const d of [55.4, 60.6]) K.lathe(125.6 + i * 3.3, d, 36, [[.62, 0], [.62, 2.2], [.95, 2.4], [.95, 2.9], [0, 3.5]], 8, ss, H); K.lathe(121.4, 61.4, 36, [[.7, 0], [.62, 6.2], [.5, 6.2], [0, 6]], 10, ss, H);
  for (const [u, d] of [[105, 42], [113, 42], [105, 51], [113, 53], [108, 60]]) K.lathe(u, d, 28, [[.5, 0], [.5, 1.1], [.8, 1.2], [0, 1.8]], 8, st, H); for (let u = 106; u < 140; u += 8) K.box(u, u + 2.4, 88, 90, 28, 29, al, H, false);
  for (const [a, b, c, d, h] of [[112, 124, 16, 20, 18.6], [127, 134, 23, 29, 18], [138, 143, 15.4, 20, 18.8]]) bx(K, a, b, c, d, 16.8, h, al, H); for (let i = 0; i < 4; i++) { const d = 17 + i * 5; pipe(K, [[144.5, d, 19.4], [152.5, d, 19.4]], 1.05, i % 2 ? al : ss); for (const u of [146, 151]) K.box(u - .2, u + .2, d - .9, d + .9, 16.8, 18.6, st, H, false); }
  // stojaté zásobníky v rohu dvora
  for (const [u, d, r, h] of [[102.4, 21, 2.7, 22.4], [103.4, 27.8, 2.3, 21.4]]) { K.lathe(u, d, 0, [[r, 5], [r, h - r * .5], [r * .6, h - r * .12], [0, h]], 16, wh, H); for (const y of [10, 15]) K.lathe(u, d, y, [[r, 0], [r + .07, .04], [r + .07, .2], [r, .24]], 16, st, H); } blk(K, 99.8, 107.6, 30.6, 34, 30, pan);
  wall(F, [98, 143, 82, 97], 3); for (const y of [9.6, 13.4, 17.2, 21, 24.6]) strip(K, 1, 14, y, 1.7, 2.6); wall(F, [98, 143, 82, 97], 0); for (const y of [20.4, 24.4]) strip(K, 1.5, 43.5, y, 1.7, 3);
  wall(F, [99.4, 119.4, 34, 65.6], 3); for (const y of [15, 23]) strip(K, 1.5, 30, y, 2.2, 3.4); for (const u of [4, 11, 18]) K.box(u, u + 4, 0, .1, 7, 11.6, st, S); K.box(2.6, 23.6, 0, 2, 12, 12.25, st, H);
  wall(F, [119.4, 141, 50, 65], 2); strip(K, 2, 13, 31.6, 2, 3); wall(F, [119.4, 141, 50, 65], 1); strip(K, 1.5, 13.5, 31.6, 2, 3); wall(F, [127.4, 155, 36, 61], 1); strip(K, 1.5, 23.5, 15.6, 1.8, 3.2); wall(F, [109, 155, 13.4, 36], 1); strip(K, 1.5, 21, 12.6, 1.8, 3.2);
}
// dvůr: řady přepravek po paletách
function yard(K) {
  base(K, DV, -5); const row = (u0, d, n, c, i) => { for (let j = 0; j < n; j++) { const u = u0 + j * 7.4 + (i % 2) * .5, h = 6.9 - (i * 5 + j * 3) % 4 * .55; bx(K, u, u + 7, d, d + 2.3, 1.2, h, mix(c, dark, (i + j) % 3 * .09), S); if (i % 3 == 0) for (let y = 2.9; y < h; y += 2) K.box(u - .02, u + 7.02, d - .02, d + 2.32, y, y + .1, dk, 0, false); } };
  for (let i = 0; i < 4; i++) row(19.4, 26.4 + i * 2.9, 4, i == 3 ? rd : hex(0x33393f), i); for (let i = 0; i < 4; i++) row(26 + i * .8, 39.4 + i * 2.5, i < 3 ? 4 : 3, rd, i + 1);
}
// dva kulové tlakové zásobníky na nohách s obvodovou lávkou a schodištěm
function balls(K) {
  base(K, KU, -5); const R = 8, Y = 10.4; for (const [u, d] of [[1.5, -12], [-.5, 12.5]]) {
    const q = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI; q.push([i % 10 ? Math.cos(a) * R : 0, Y + Math.sin(a) * R]); } K.lathe(u, d, 0, q, 22, hex(0xc6c8c6), H);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), b = a + Math.PI / 5; K.limb([u + x * 7.9, d + y * 7.9, 0], [u + x * 7.9, d + y * 7.9, Y + .6], .3, .3, wh, H, 5); K.box(u + x * 7.9 - .5, u + x * 7.9 + .5, d + y * 7.9 - .5, d + y * 7.9 + .5, .4, 2.3, con); rod(K, [u + x * 7.9, d + y * 7.9, 2.6], [u + Math.cos(b) * 7.6, d + Math.sin(b) * 7.6, 6], .07, st); }
    K.lathe(u, d, Y + .8, [[R - .1, 0], [R + 1, 0], [R + 1, .12], [R - .1, .12]], 22, st, H); for (const h of [.6, 1.15]) for (let i = 0; i < 22; i++) rail(K, u, d, i / 22, (i + 1) / 22, R + .93, Y + .9 + h); for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2, x = u + Math.cos(a) * (R + .93), y = d + Math.sin(a) * (R + .93); rod(K, [x, y, Y + .9], [x, y, Y + 2.05], .035, st); }
    K.lathe(u, d, Y + R - .1, [[1.5, -.2], [1.5, .05], [0, .05]], 12, st, H); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; rod(K, [u + Math.cos(a) * 1.4, d + Math.sin(a) * 1.4, Y + R], [u + Math.cos(a) * 1.4, d + Math.sin(a) * 1.4, Y + R + 1.1], .03, st); } for (let i = 0; i < 8; i++) rail(K, u, d, i / 8, (i + 1) / 8, 1.4, Y + R + 1.08);
    // schodiště kolem koule z lávky dolů
    const P = (i, r, h) => { const a = 2.6 + i * .075; return [u + Math.cos(a) * r, d + Math.sin(a) * r, Y + .8 - i * .37 + h]; };
    for (let i = 0; i < 26; i++) { const p = P(i, R + 1.5, 0); K.box(p[0] - .36, p[0] + .36, p[1] - .36, p[1] + .36, p[2], p[2] + .05, st, H, false); if (i % 5 == 2) rod(K, [p[0], p[1], .3], p, .08, st); }
    for (const r of [R + 1.12, R + 1.95]) for (let i = 0; i < 25; i += 5) { rod(K, P(i, r, 0), P(i + 5, r, 0), .09, st); rod(K, P(i, r, 1.05), P(i + 5, r, 1.05), .035, st); rod(K, P(i, r, 0), P(i, r, 1.05), .035, st); }
  } pipe(K, [[1, -12, 2.6], [.4, 12, 2.6], [30, 14, 2.6]], .22, st);
}
// krytý dopravníkový most z pivovaru do skladu, pod ním vede ulice
function bridge(K) {
  const L = 127, F = site(K, MO, -5); base(K, MO, -5); K.box(0, L, -3, 3, 12.9, 16.5, wh, S, true); K.box(-.1, L + .1, -3.12, 3.12, 16.5, 16.75, al, H, false); K.box(0, L, -3.08, 3.08, 12.6, 12.9, st, H, true); K.quad(K.w(0, -3, 16.77), K.w(L, -3, 16.77), K.w(L, 3, 16.77), K.w(0, 3, 16.77), K.n(0, 0, 1), rl, M.ASH);
  for (const u of [22, 58, 84, 112]) { for (const d of [-2, 2]) K.box(u - .35, u + .35, d - .35, d + .35, -1, 12.6, con, 0, false); K.box(u - .4, u + .4, -3, 3, 11.8, 12.6, con, 0, true); }
  F(0, 3, L, 3); strip(K, 2, L - 2, 14.4, 1, 4.1, 3, 1); F(L, -3, 0, -3); strip(K, 2, L - 2, 14.4, 1, 4.1, 3, 1);
}
function sign(K) { base(K, NA, -5); const c = hex(0xa81f22), x = 31.48, y = 11.6; text(K, 38, y, 2.5, ' UDVAR', .06, c, 0);
  for (const [a, b, e, f] of [[-.2, .2, -.2, 2.7], [.2, 1.45, -.2, .2], [.2, 1.45, 1.05, 1.45], [.2, 1.45, 2.3, 2.7], [1.35, 1.75, .1, 1.15], [1.3, 1.7, 1.35, 2.4]]) K.box(x + a, x + b, .04, .11, y + e, y + f, c); }
// řady panelů na ploché střeše
function solar(K) { base(K, PV, 0); for (const [a, b, c, d] of [[2, 10, -48, -37], [2, 12, -36, -26], [2, 12, -23, -14], [16, 47, -36, -26], [41, 47, -42, -36], [48, 66, -48, -39], [16, 54, -25, -16], [36, 54, -12.5, -3.5], [4, 25, -8, -3.5], [27, 35, -8, -3.5], [15, 20, -12.5, -8]]) for (let y = c; y < d - 1.2; y += 1.9) K.quad(K.w(a, y, 14.62), K.w(b, y, 14.62), K.w(b, y + 1.7, 14.9), K.w(a, y + 1.7, 14.9), K.n(0, -.16, .98), cell, H); }

// ---------- vedení 110 kV: [východ, sever, výška země, kotevní]; od pátého stožáru jen tři vodiče
const bar = (K, a, b, r, c, W = v => [v[0], v[2], -v[1]], V = q => [q[0], q[2], -q[1]]) => {
  const t = b.map((v, i) => v - a[i]), l = Math.hypot(...t) || 1, [x, y, z] = t.map(v => v / l), e = Math.abs(z) > .9 ? [1, 0, 0] : [0, 0, 1], X = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], N = p => { const m = Math.hypot(...p); return p.map(v => v / m); }, i = N(X([x, y, z], e)), j = X([x, y, z], i);
  const R = [0, 1, 2].map(n => { const s = n * 2.0944; return i.map((v, m) => v * Math.cos(s) + j[m] * Math.sin(s)); }), P = (p, q) => W([p[0] + q[0] * r, p[1] + q[1] * r, p[2] + q[2] * r]), n = R.map(V); for (let m = 0; m < 3; m++) { const o = (m + 1) % 3; K.quad(P(a, R[m]), P(a, R[o]), P(b, R[o]), P(b, R[m]), [n[m], n[o], n[o], n[m]], c, H); }
};
const rod = (K, a, b, r, c) => bar(K, a, b, r, c, v => K.w(...v), v => K.n(...v));
const rail = (K, u, d, a, b, r, h) => rod(K, [u + Math.cos(a * 6.2832) * r, d + Math.sin(a * 6.2832) * r, h], [u + Math.cos(b * 6.2832) * r, d + Math.sin(b * 6.2832) * r, h], .035, st);
const TW = [[433, 2523, 1.8, 1], [518, 2477, 1.6], [650, 2406, 2.3], [753, 2358, 4, 1], [913, 2443, 8.9, 1], [1032, 2324, 10.7, 1], [1022, 2237, 10.5], [1013, 2141, 8.3], [1207, 2151, 11.8, 1], [1429, 2180, 11.6, 1]], ARMS = [[16.4, 3], [20, 4.1], [23.6, 3]], TOP = 27.4, CUT = [[0, 1], [4.5, .82], [8.4, .67], [11.9, .53], [14.4, .46], [16.4, .41], [20, .37], [23.6, .33], [TOP, .05]];
const dir = i => { const a = TW[Math.max(0, i - 1)], b = TW[Math.min(TW.length - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }, arms = i => ARMS.flatMap(([v, l], j) => i < 4 ? [[v, l], [v, -l]] : [[v, j == 1 ? -l : l]]);
const tower = i => K => {
  const [x, y, z, w] = TW[i], h = dir(i), g = w ? 2.1 : 1.35, s = Math.sin(h), o = Math.cos(h), at = (q, v, f = 0) => [x + s * q + o * f, y - o * q + s * f, z + v], p = (j, e) => { const [v, q] = CUT[j]; return at((e < 2 ? -1 : 1) * q * g, v, (e == 0 || e == 3 ? -1 : 1) * q * g); }; K.frame(x, y, x + o, y + s, z);
  for (let j = 1; j < CUT.length; j++) for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; bar(K, p(j - 1, e), p(j, e), .08, zinc); bar(K, p(j - 1, e), p(j, f), .045, zinc); bar(K, p(j - 1, f), p(j, e), .045, zinc); }
  for (const e of [-1, 1]) for (const f of [-1, 1]) K.box(e * g - .3, e * g + .3, f * g - .3, f * g + .3, -.8, .22, con, M.STONE);
  for (const [v, l] of arms(i)) { const e = Math.sign(l); for (const f of [-.45, .45]) { bar(K, at(e * .4, v, f), at(l, v), .055, zinc); bar(K, at(e * .35, v + 1.5, f), at(l, v), .045, zinc); } if (w) for (const f of [-1, 1]) { bar(K, at(l, v), at(l, v - .25, f * 1.5), .075, glas); bar(K, at(l, v - .25, f * 1.5), at(l, v - 1.3), .02, wire); } else bar(K, at(l, v), at(l, v - 1.35), .075, glas); }
};
const span = i => K => {
  const A = TW[i], B = TW[i + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = 7, sag = l * l / 11000, end = (t, h, v, q, f) => { const e = q && t[3] ? 1.5 * f : 0; return [t[0] + Math.sin(h) * q + Math.cos(h) * e, t[1] - Math.cos(h) * q + Math.sin(h) * e, t[2] + v - (q ? t[3] ? .25 : 1.35 : 0)]; };
  for (const [v, q] of [...arms(i < 4 ? 0 : 5), [TOP, 0]]) { const a = end(A, dir(i), v, q, 1), b = end(B, dir(i + 1), v, q, -1); let u = a; for (let j = 1; j <= n; j++) { const t = j / n, p = a.map((c, k) => c + (b[k] - c) * t); p[2] -= 4 * t * (1 - t) * sag * (q ? 1 : .8); bar(K, u, p, q ? .02 : .014, wire); u = p; } }
};
const line = TW.flatMap(([x, y, , w], i) => { const g = w ? 2.1 : 1.35, s = {A: [x, y], u: [1, 0], box: none, at: [0], solid: [-1, 1].flatMap(e => [-1, 1].map(f => [e * g - .3, e * g + .3, f * g - .3, f * g + .3]))}; return [[s, tower(i)], ...(i < TW.length - 1 ? [[{...s, solid: []}, span(i)]] : [])]; });

export default [[SK, cellar], [VA, brew], [DV, yard], [KU, balls], [MO, bridge], [NA, sign], [PV, solar], ...line];
