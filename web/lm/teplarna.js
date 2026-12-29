// Teplárna: hlavní závod u Novohradské ulice (komín 120 m) a výtopna Vráto (komín 160 m) podle fotografií,
// rozměry a výšky z výškopisu a leteckého snímku. Souřadnice: u k východu, d k jihu, h nad zemí.
import {M, hex, mix, site, xy} from '../kit.js';

const U = [.9985, .0549], V = [.9914, .1303];
const TA = {A: [790, -740], u: U, box: [-9, 112, 0, 134], at: [0, 40, 90], solid: [[40, 60, 57, 77], [35, 55, 100, 118], [66, 83, 99, 112], [92, 111, 103, 111]]};
const TC = {A: [790, -740], u: U, box: [-59, -10, 80, 100], at: [-50, -30], solid: [[-53.4, -52, 98, 150], [-26, -24.6, 98, 150], [-58, -48, 89, 98]]};
const VA = {A: [2160, 1240], u: V, box: [-75, 20, -57, 20], at: [-60, -20, 10], solid: [[-50, -31, -29, -21]]};
const VT = {A: [2160, 1240], u: V, box: [-160, -130, -52, -10], at: [-140], solid: [[-140, -132.5, -20, -12]]};
const VS = {A: [2171.7, 1150.8], u: V, box: [-110, 12, -4, 14], at: [-4, 8], solid: []};
const wh = hex(0xc2c4c2), pan = hex(0xb3b6b5), bg = hex(0xaaa598), rf = hex(0x5b5e60), rl = hex(0xb9bbb8), con = hex(0x9c9a92), st = hex(0x7d8385), dk = hex(0x2e3337), rd = hex(0x823427), rs = hex(0x693027), bl = hex(0x536674), ru = hex(0x7a4a34), or = hex(0xa8764f), sw = hex(0xc9c8c2), sr = hex(0xb02c2c), al = hex(0xaab0b2);
const S = M.SEAM, H = M.SHEET, base = (K, s, z) => K.frame(...s.A, ...xy(s, 1, 0), z);

// kvádr se všemi stěnami
function bx(K, a, b, c, d, h0, h1, col, k = 0, bot = false) { K.box(a, b, c, d, h0, h1, col, k, bot); if (c > -.4) K.quad(K.w(a, c, h0), K.w(b, c, h0), K.w(b, c, h1), K.w(a, c, h1), K.n(0, -1, 0), col, k); }
// budova s rovnou střechou a lemem atiky
function blk(K, a, b, c, d, h, col, {k = 0, t = al, r = rf, h0 = -1.5} = {}) { bx(K, a, b, c, d, h0, h - .5, col, k); bx(K, a - .1, b + .1, c - .1, d + .1, h - .5, h, t, H, h0 > 0); K.quad(K.w(a + .3, c + .3, h + .02), K.w(b - .3, c + .3, h + .02), K.w(b - .3, d - .3, h + .02), K.w(a + .3, d - .3, h + .02), K.n(0, 0, 1), r, M.ASH); }
// plocha z bodů [u, d, h] s lícem od středu o
function pl(K, p, o, col, k) { const q = p.map(a => K.w(...a)), c = K.w(...o), a = q[1].map((v, i) => v - q[0][i]), b = q[2].map((v, i) => v - q[0][i]); let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const l = Math.hypot(...n), s = n.reduce((t, v, i) => t + v * (q[0][i] - c[i]), 0) < 0 ? -1 : 1; n = n.map(v => v / l * s); q.length > 3 ? K.quad(...q, n, col, k) : K.tri(...q, n, col, k); }
// násypka nebo komolý jehlan mezi dvěma obdélníky
function hop(K, [a, b, c, d], h0, [e, f, g, i], h1, col, k = S) { const p = [[a, c, h0], [b, c, h0], [b, d, h0], [a, d, h0]], q = [[e, g, h1], [f, g, h1], [f, i, h1], [e, i, h1]], o = [(a + b) / 2, (c + d) / 2, (h0 + h1) / 2]; for (let j = 0; j < 4; j++) { const n = (j + 1) % 4; pl(K, [p[j], p[n], q[n], q[j]], o, col, k); } }
// příhradová podpěra: dvě nohy, příčky a zavětrování napříč dopravníkem (x, y = směr napříč)
function leg(K, u, d, h, w, x, y, col) { const p = (s, t) => [u + x * s, d + y * s, t]; for (const s of [-w, w]) K.limb(p(s * 1.25, -1), p(s, h), .17, .17, col, H, 4); for (let t = h; t > 2.5; t -= 5) { K.limb(p(-w, t - .3), p(w, t - .3), .1, .1, col, H, 3); if (t > 6) K.limb(p(-w, t - .4), p(w * 1.05, t - 5), .07, .07, col, H, 3); } }
// krytý dopravník mezi body [u, d, výška střechy]; zz = body podpěr v poměru délky
function belt(K, a, b, w, t, col, roof, zz = [], lc = col, win = true) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / L * w / 2, y = (b[0] - a[0]) / L * w / 2, P = (q, s, h, e = 1) => [q[0] + x * s * e, q[1] + y * s * e, q[2] + h], o = a.map((v, i) => (v + b[i]) / 2 - (i == 2 ? t / 2 : 0)), at = f => a.map((v, i) => v + (b[i] - v) * f);
  for (const s of [-1, 1]) { pl(K, [P(a, s, -t), P(b, s, -t), P(b, s, 0), P(a, s, 0)], o, col, S); pl(K, [P(a, s, -.05, 1.12), P(b, s, -.05, 1.12), P(b, 0, .45), P(a, 0, .45)], [o[0], o[1], o[2] - 9], roof, S); if (win) pl(K, [P(a, s, -t * .42, 1.03), P(b, s, -t * .42, 1.03), P(b, s, -t * .22, 1.03), P(a, s, -t * .22, 1.03)], o, dk, H); }
  pl(K, [P(a, -1, -t), P(a, 1, -t), P(b, 1, -t), P(b, -1, -t)], o, mix(col, [0, 0, 0], .35), H); for (const q of [a, b]) pl(K, [P(q, -1, -t), P(q, 1, -t), P(q, 1, 0), P(q, -1, 0)], o, col, S);
  for (const f of zz) { const q = at(f); leg(K, q[0], q[1], q[2] - t, w * .42, x / w * 2, y / w * 2, lc); }
}
// ochoz se zábradlím kolem válce
function ring(K, u, d, h, r, w, col, n = 16) { const R = r + w; K.lathe(u, d, h, [[r - .1, -.5], [R, 0], [R, .16], [r - .1, .16]], n, col, H); for (const y of [.6, 1.1]) K.lathe(u, d, h + y, [[R - .06, 0], [R, 0], [R, .06], [R - .06, .06], [R - .06, 0]], n, col, H); for (let i = 0; i < n; i += 2) { const a = i / n * Math.PI * 2, x = u + Math.cos(a) * (R - .05), y = d + Math.sin(a) * (R - .05); K.box(x - .04, x + .04, y - .04, y + .04, h + .1, h + 1.1, col, H, false); } }
// zásobník: válec s kuželovou střechou, prstenci a zábradlím; h0 > 0 stojí na nohách s výsypkou
function silo(K, u, d, r, h, col, {h0 = 0, n = 18, k = H, rail = true} = {}) {
  if (h0) { K.lathe(u, d, h0, [[.3, -h0 * .55], [r, 0]], n, col, k); for (const e of [-1, 1]) for (const f of [-1, 1]) K.box(u + e * r * .7 - .17, u + e * r * .7 + .17, d + f * r * .7 - .17, d + f * r * .7 + .17, -1, h0 + .3, st, H, false); }
  K.lathe(u, d, 0, [[r, h0 || -1], [r, h], [r * .2, h + r * .28], [0, h + r * .28]], n, col, k); for (let y = h0 + 3; y < h - 1; y += 4) K.lathe(u, d, y, [[r, 0], [r + .08, .03], [r + .08, .2], [r, .23]], n, mix(col, [.3, .3, .3], .25), k); if (rail) ring(K, u, d, h, r, .25, st, 12);
}
// komín: prof = [[výška, poloměr]…], bands = [odkud, dokud, barva] shora, zbytek beton; gal = výšky ochozů
function stack(K, u, d, prof, bands, gal, top, a0) {
  const R = h => { for (let i = 1; i < prof.length; i++) if (h <= prof[i][0]) { const [a, r] = prof[i - 1], [b, s] = prof[i]; return r + (s - r) * (h - a) / (b - a); } return prof[prof.length - 1][1]; }, n = 28;
  const cut = [prof[0][0], ...prof.slice(1).map(p => p[0]), ...bands.flatMap(b => b.slice(0, 2))]; for (let h = 9; h < bands[bands.length - 1][0]; h += 9) cut.push(h); cut.sort((a, b) => a - b);
  for (let i = 1; i < cut.length; i++) { const a = cut[i - 1], b = cut[i]; if (b - a < .01) continue; const q = bands.find(e => (a + b) / 2 > e[0] && (a + b) / 2 < e[1]); K.lathe(u, d, 0, [[R(a), a], [R(b), b]], n, q ? q[2] : mix(con, [.5, .49, .46], (i * 7 % 5) * .05), 0); }
  // ústí s ocelovou vložkou
  const r = R(top); K.lathe(u, d, top, [[r, 0], [r + .12, .02], [r + .12, .3], [r - .45, .3]], n, con, 0); K.lathe(u, d, top + .3, [[r - .5, 0], [r - .5, 1.9], [r - .65, 1.9], [r - .65, -.2]], n, hex(0x6d6a66), H); K.lathe(u, d, top + 1.2, [[r - .66, 0], [0, 0]], n, hex(0x15130f), 0);
  for (const h of gal) ring(K, u, d, h, R(h), 1, st);
  // žebřík s ochranným košem
  const c = Math.cos(a0), s = Math.sin(a0), P = (h, o, t) => [u + c * (R(h) + o) - s * t, d + s * (R(h) + o) + c * t, h]; for (let h = 2; h < top - 1; h += 14) { const e = Math.min(top, h + 14); for (const t of [-.3, .3]) K.limb(P(h, .15, t), P(e, .15, t), .05, .05, st, H, 3); K.limb(P(h, .85, 0), P(e, .85, 0), .04, .04, st, H, 3); }
  for (let h = 3; h < top - 1; h += 1.6) { const [x, y] = P(h, .45, 0); K.box(x - .38, x + .38, y - .38, y + .38, h, h + .07, st, H, false); }
  return R;
}
// pás oken na stěně dlouhé l
const strip = (K, a, b, y, h, w = 3, t = 5, m = 2) => { const n = Math.max(1, Math.round((b - a) / w)), p = (b - a) / n; for (let i = 0; i < n; i++) K.glass(a + (i + .5) * p, y, p - .12, h, .05, t, (i * .377 + a * .13 + y * .21) % 1, m); };
// stěny obdélníku jako rámy: 0 jih, 1 východ, 2 sever, 3 západ
const wall = (F, [a, b, c, d], i) => F(...[[a, d, b, d], [b, d, b, c], [b, c, a, c], [a, c, a, d]][i]);
const pipe = (K, p, r, col) => { for (let i = 1; i < p.length; i++) K.limb(p[i - 1], p[i], r, r, col, H, 8); };

function mainPlant(K, z) {
  const F = site(K, TA, z), B = () => base(K, TA, z); B();
  // strojovna, stupňovité kotelny a čelní bunkrová věž
  blk(K, 2, 98, 10.5, 28.2, 19.4, wh); blk(K, 36, 98, 23, 28.2, 20.8, wh, {h0: 18, r: rl}); blk(K, 2, 36, 28.2, 33.6, 27, wh, {r: rl}); blk(K, 36, 98, 28.2, 33.6, 25.8, wh, {r: rl}); blk(K, 1, 36.2, 33.6, 47.6, 27.8, pan, {r: st}); blk(K, 36.2, 86.4, 33.6, 50, 29.8, wh, {r: rl}); blk(K, 86.4, 104, 33.6, 51, 25.4, pan, {r: st}); blk(K, 97.4, 102, 21, 33.6, 28.6, pan);
  blk(K, -8.8, 1.4, 23.8, 33.6, 29.1, wh, {k: 0, r: rl}); blk(K, -5.8, 2, 11, 23.8, 20.9, wh, {k: 0}); blk(K, 69, 84.5, 50, 56, 26.6, st, {h0: 9}); blk(K, 57, 63, 34.5, 39, 32, rs, {h0: 29}); blk(K, 71.5, 75, 38, 46, 31.4, st, {h0: 29});
  // severní přístavky a transformátory v kójích
  blk(K, 18, 67, 4.5, 10.5, 8.2, bg, {k: 0}); blk(K, 26, 37, 5, 10.5, 11.6, pan); blk(K, 40, 50, 5.5, 10.5, 10.4, pan); for (const u of [6, 11.6, 71, 78, 85, 92]) { bx(K, u, u + .35, 4.2, 10.5, -1, 6, con); if (u != 92) { bx(K, u + 1.3, u + 4.4, 5.5, 8.2, .2, 3.1, st, H); for (let i = 0; i < 3; i++) K.lathe(u + 1.9 + i * .95, 6.8, 3.1, [[.16, 0], [.1, .5], [.14, .9], [0, .95]], 6, rs, H); } }
  wall(F, [2, 98, 10.5, 28], 2); strip(K, 1, 95, 15.6, 1.9, 3.1); strip(K, 1, 29, 9.2, 1.6, 3.1); K.box(0, 96, 0, .1, 13.6, 14.1, bl, H);
  wall(F, [2, 98, 28.2, 33.6], 2); strip(K, 1, 61, 22.3, 2.3, 3); strip(K, 63, 95, 21, 3.6, 3);
  wall(F, [-5.8, 2, 11, 23.8], 2); for (const y of [2.2, 5.6, 9, 12.4, 15.8]) strip(K, .7, 7.1, y, 1.7, 2.1, 0); wall(F, [-5.8, 2, 11, 23.8], 3); for (const y of [2.2, 5.6, 9, 12.4, 15.8]) strip(K, 1, 11.8, y, 1.7, 2.7, 0);
  wall(F, [-8.8, 1.4, 23.8, 33.6], 3); K.box(3.1, 6.7, 0, .12, 1, 27.6, dk, H); for (let y = 1.2; y < 26; y += 2.6) strip(K, 3.2, 6.6, y, 2.4, 1.7, 3); wall(F, [-8.8, 1.4, 23.8, 33.6], 2); strip(K, 1.6, 3.2, 23.4, 1.9, 1.6);
  wall(F, [1, 36.2, 33.6, 47.6], 0); strip(K, 1.5, 34, 20.5, 2.2, 3.2); strip(K, 1.5, 34, 6.5, 2.2, 3.2); for (const u of [6, 23]) K.box(u, u + 4, 0, .08, 0, 4.6, st, S); K.box(0, 35.2, 0, .1, 17.6, 18.1, bl, H);
  wall(F, [36.2, 86.4, 33.6, 50], 0); strip(K, 1.5, 31, 23.8, 2, 3.2); strip(K, 1.5, 48, 5.8, 2.2, 3.2); K.box(0, 50, 0, .1, 27, 27.5, bl, H);
  wall(F, [86.4, 104, 33.6, 51], 1); strip(K, 1, 16.4, 18.8, 2.2, 3); strip(K, 1, 16.4, 9.8, 2.2, 3); K.box(6, 11, 0, .08, 0, 5.2, st, S);
  B(); for (const u of [16, 28, 40, 52, 64]) K.box(u - 3, u + 3, 17.7, 19.4, 19.4, 20.4, al, H, false); for (const u of [72, 80, 84]) K.box(u - .7, u + .7, 13, 17.5, 19.4, 20.5, al, H, false); for (const [u, d] of [[45, 37], [47, 44], [50, 46], [70, 36], [80, 37], [82, 46]]) K.lathe(u, d, 29.8, [[.45, 0], [.45, 1.3], [.7, 1.4], [.7, 1.9], [0, 2]], 8, st, H); for (const [u, d] of [[12, 36], [29, 36], [9, 45], [26, 45]]) K.lathe(u, d, 27.8, [[.5, 0], [.5, 1.2], [.7, 1.3], [0, 1.8]], 8, st, H);
  // dva ocelové výfuky se šroubovicí proti větru
  for (const u of [10.4, 28]) { bx(K, u - 5, u + 5, 50, 54, 0, 4.5, pan, S); K.lathe(u, 51.5, 0, [[1.2, 4], [1.2, 38], [1.05, 38], [1.05, 36.5], [0, 36.4]], 14, al, H); for (let i = 0; i < 48; i++) { const f = j => { const a = j / 12 * Math.PI * 2; return [u + Math.cos(a) * 1.25, 51.5 + Math.sin(a) * 1.25, 27.5 + j * .21]; }; K.limb(f(i), f(i + 1), .09, .09, st, H, 3); } pipe(K, [[u, 47.5, 7], [u, 51.5, 7]], .9, al); }
  // komín s vysílači
  const cu = 37.8, cd = 89.3, R = stack(K, cu, cd, [[-1, 4.1], [30, 3.65], [70, 3], [118, 2.5]], [[113.4, 118, sr], [109.4, 113.4, sw], [105.3, 109.4, sr], [101.3, 105.3, sw], [97.2, 101.3, sr]], [116, 77, 69.5, 46, 21], 118, 2.4);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = R(48) + 1.15, u = cu + Math.cos(a) * r, d = cd + Math.sin(a) * r; K.box(u - .05, u + .05, d - .05, d + .05, 45, i % 2 ? 53.5 : 50, st, H, false); if (i % 2) K.box(u - .17, u + .17, d - .1, d + .1, 50.6, 53.3, sw, H); if (i % 3 == 0) K.lathe(cu + Math.cos(a) * (R(78) + 1.2), cd + Math.sin(a) * (R(78) + 1.2), 78, [[0, 0], [.45, .15], [.5, .7], [0, .95]], 8, sw, H); }
  // odsíření: vysoký válec s kuželem, spaliny vede oblouk do komína
  K.lathe(19.8, 90.2, 0, [[5.9, -1], [5.9, 25], [5.2, 26.5], [2.4, 31], [2.4, 31.8], [0, 31.8]], 24, al, H); for (const h of [6, 12, 18]) K.lathe(19.8, 90.2, h, [[5.9, 0], [6.1, .05], [6.1, .35], [5.9, .4]], 24, st, H); ring(K, 19.8, 90.2, 25, 5.9, 1.1, st, 18); pipe(K, [[20, 90, 30], [24.5, 85.6, 30.2], [28, 86.6, 27.5], [cu - 2, cd - .6, 23.5]], 1.9, al); silo(K, 10.6, 90.5, 2.7, 12, wh, {n: 14}); K.box(12.5, 14.5, 88, 93, -1, 9, st, S, false); for (const [u, d] of [[27, 94], [27, 84], [31, 95]]) K.box(u - .2, u + .2, d - .2, d + .2, -1, 24, st, H, false); for (const h of [8, 16, 23]) { K.box(26.8, 31.2, 94, 94.3, h, h + .3, st, H); K.box(26.8, 27.1, 84, 94, h, h + .3, st, H); }
  // bílý oblouk potrubí nad provozní budovou
  blk(K, 13.2, 28.4, 65.8, 77, 9.9, pan, {k: 0}); wall(F, [13.2, 28.4, 65.8, 77], 2); strip(K, 1, 14, 5.6, 1.7, 2.6, 0); strip(K, 1, 14, 2, 1.7, 2.6, 0); wall(F, [13.2, 28.4, 65.8, 77], 1); strip(K, 1, 10, 5.6, 1.7, 2.5, 0); strip(K, 1, 10, 2, 1.7, 2.5, 0); B();
  pipe(K, [[8.6, 85, 5], [8.4, 80.6, 11], [22, 80.6, 11.4], [32, 79.6, 11.4], [40, 78.4, 10.4], [46, 82.5, 9], [57, 86, 9]], 1.5, wh); for (const u of [11, 20, 29, 38]) leg(K, u, 80, 9.6, 1.2, 0, 1, st);
  blk(K, 33, 40.6, 57, 74, 6.6, con, {k: 0}); blk(K, 21.2, 32.8, 103, 120, 6.9, pan); blk(K, 5, 18, 101, 116.8, 4.4, con, {r: con}); blk(K, 5, 13.4, 116.8, 128.6, 3.8, wh, {r: rl}); wall(F, [21.2, 32.8, 103, 120], 1); strip(K, 1, 16, 3.6, 1.6, 2.6); wall(F, [5, 18, 101, 116.8], 0); strip(K, 9, 12.6, .2, 3, 3.6, 3); B();
  // elektrofiltr na nohách: béžové sekce, mezi nimi rezavé lávky
  for (let i = 0; i < 4; i++) { const d = 57.4 + i * 5; bx(K, 41.6, 58.6, d, d + 4.1, 9, 18.6, bg, S); bx(K, 42.2, 58, d + .5, d + 3.6, 18.6, 20, bg, S); if (i < 3) bx(K, 42, 58.2, d + 4.1, d + 5, 9.6, 18.4, ru, H, true); for (let j = 0; j < 3; j++) { const u = 41.8 + j * 5.6; hop(K, [u + 2, u + 3.4, d + 1.3, d + 2.8], 4.2, [u, u + 5.4, d, d + 4.1], 9, st); bx(K, u + 1.4, u + 4, d + 1, d + 3, 20, 20.7, ru, H); } for (const u of [41.6, 47.2, 52.8, 58.2]) K.box(u, u + .35, d + 1.9, d + 2.2, -1, 9, st, H, false); for (const e of [41.1, 58.7]) bx(K, e, e + .4, d + .3, d + 3.8, 12, 16.5, ru, H, true); }
  hop(K, [46, 55, 53, 53.2], 10, [42.5, 58, 57.2, 57.4], 18, bg); pipe(K, [[50, 50, 13], [50, 54, 13.5]], 2.2, bg); for (const h of [9.2, 18.7]) { for (const d of [56.9, 77.3]) K.box(41, 59.2, d - .05, d + .05, h + 1, h + 1.08, st, H); }
  // tkaninový filtr nového kotle a potrubí k němu
  blk(K, 68.4, 79.6, 68.8, 80, 20.2, wh, {h0: 7.5, r: rl}); for (const u of [68.6, 73.8, 79]) for (const d of [69, 74, 79.4]) K.box(u, u + .4, d, d + .4, -1, 7.6, st, H, false); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) hop(K, [70.6 + i * 5.4, 71.8 + i * 5.4, 71 + j * 5.4, 72.2 + j * 5.4], 3.4, [68.6 + i * 5.4, 73.8 + i * 5.4, 69 + j * 5.4, 74.2 + j * 5.4], 7.5, st); pipe(K, [[73.5, 55, 13], [73.5, 69.5, 13]], 1.9, al); for (const u of [77, 79.4, 81.8, 84.2]) pipe(K, [[u, 50, 22], [u, 56.6, 21], [u, 58.4, 17], [74.5, 59, 14]], .75, al);
  pipe(K, [[69.6, 80, 9], [69.6, 87.6, 7.4], [77, 87.6, 7.4], [77, 80, 9]], .8, al); silo(K, 62.5, 85.5, 2.3, 19.4, wh, {h0: 6, n: 14}); silo(K, 79, 87.5, 1.9, 21, wh, {h0: 5, n: 14}); blk(K, 55, 60.4, 94.4, 99.8, 17.3, wh, {h0: 9, r: rl}); for (const u of [55.2, 60]) for (const d of [94.6, 99.4]) K.box(u - .15, u + .2, d - .15, d + .2, -1, 9, st, H, false); belt(K, [57.8, 95, 13], [58.4, 77.6, 13.4], 1.8, 2, al, al, [.5], st, false); belt(K, [47, 97.5, 13.2], [57, 113, 4.5], 1.6, 1.6, al, al, [.4], st, false);
  // zásobníky popílku, vápna a biomasy
  silo(K, 44.6, 104, 3.8, 11.8, hex(0xa58c62), {h0: 4}); silo(K, 38.8, 113.6, 3.8, 12.4, al, {h0: 4}); silo(K, 50.2, 113.6, 4, 13, wh, {h0: 4}); for (const u of [69.8, 77.8]) silo(K, u, 103.5, 3.9, 26.4, wh, {h0: 6}); pipe(K, [[69.8, 103.5, 28.3], [77.8, 103.5, 28.3]], .25, st); bx(K, 72.3, 75.3, 99.4, 101, -1, 27, st, H); silo(K, 74, 109.6, 1.8, 17, or, {h0: 5, n: 12}); blk(K, 63, 68, 107.6, 112, 6, con, {k: 0}); blk(K, 92.4, 98.4, 104.4, 110, 13, hex(0x46536a), {h0: 4}); for (const u of [92.6, 98]) for (const d of [104.6, 109.6]) K.box(u - .15, u + .2, d - .15, d + .2, -1, 4, st, H, false); belt(K, [98.4, 107, 12], [105, 107, 12], 2, 2.2, al, al, [.5], st, false); silo(K, 107.2, 107.2, 3, 27, or, {h0: 6, n: 16});
  // uhelný dopravník ke kotelně, přesýpací věž
  belt(K, [-3.2, 34, 23], [-2, 81, 10.6], 4.2, 3, pan, rl, [.3, .55, .8], con); blk(K, -11.6, -4.6, 86, 97, 11, con, {k: 0}); blk(K, -4.6, 2, 80, 97, 14.2, pan, {k: 0}); blk(K, -4.4, .6, 80, 84.6, 16, wh, {k: 0, h0: 13}); belt(K, [-2, 97, 6.4], [-1.8, 123.5, 4.2], 3.6, 2.6, pan, rl, [.3, .7], con); blk(K, -4.2, .8, 123.2, 134, 4.1, con, {k: 0}); wall(F, [-11.6, 2, 80, 97], 0); strip(K, 1, 6, 6.8, 2, 2.5); strip(K, 8, 13, 3, 6, 2.5, 3); B();
  for (const y of [5.6, 6.6]) for (const d of [78.2, 79.2]) pipe(K, [[-1, d, y], [6, d, y + 1], [14, d, y + 1]], .3, al);
}
function coal(K, z) {
  const F = site(K, TC, z); base(K, TC, z);
  // skládka uhlí: sedlová hala bez jižního čela, na jihu přetažené boční stěny
  for (const [a, b] of [[-53.4, -52.8], [-25.4, -24.8]]) { bx(K, a, b, 98, 141, -1, 20.4, wh, H); bx(K, a, b, 141, 150, -1, 14, wh, H); } for (const s of [-1, 1]) { const e = -39.1 + s * 14.6; pl(K, [[e, 97.6, 20.3], [e, 141.4, 20.3], [-39.1, 141.4, 22], [-39.1, 97.6, 22]], [-39.1, 120, 0], rl, S); pl(K, [[e, 98, 20.1], [e, 141, 20.1], [-39.1, 141, 21.8], [-39.1, 98, 21.8]], [-39.1, 120, 99], st, S); K.box(e - .12, e + .12, 97.6, 141.4, 20, 20.35, al, H); }
  K.prism([[-53.4, -1], [-24.8, -1], [-24.8, 20.3], [-39.1, 21.9], [-53.4, 20.3]], [], 98, 98.3, wh, H, null, true); K.prism([[-53.4, 14], [-24.8, 14], [-24.8, 20.3], [-39.1, 21.9], [-53.4, 20.3]], [], 140.7, 141, wh, H, null, true);
  for (let d = 105; d < 141; d += 7) for (const u of [-52.7, -25.9]) bx(K, u, u + .4, d, d + .4, -1, 20, st, H); K.lathe(-39, 124, -.6, [[13, 0], [9, 3.4], [3, 6.4], [0, 6.8]], 14, hex(0x1b1b1c), M.ASH);
  // příčný dopravník s přesypem a dlouhý dopravník nad venkovní skládkou
  blk(K, -58.4, -48.4, 88.6, 97, 13.9, con, {k: 0}); wall(F, [-58.4, -48.4, 88.6, 97], 3); strip(K, 1, 7.4, 9.6, 2, 2.4); base(K, TC, z); belt(K, [-48.4, 92.6, 12], [-11.6, 91.6, 11.4], 4.4, 3.2, pan, rl, [.2, .5, .8], con); belt(K, [-55.6, 97, 11.2], [-55.8, 193, 10.6], 4.2, 3.2, pan, rl, [.12, .28, .44, .6, .76, .92], con); bx(K, -58, -53.6, 189, 194, 6, 11.6, con, 0, true);
  blk(K, -60.5, -50.5, 78, 88.6, 7, con, {k: 0}); blk(K, -30.6, -22.8, 78.6, 84.6, 11.8, wh, {k: 0, r: rl}); belt(K, [-22.8, 81.6, 9], [-4.4, 82, 10], 2.4, 2, al, al, [.5], st, false);
  // potrubní most
  for (const [d, h, r] of [[78.6, 6.6, .32], [79.5, 6.6, .22], [79, 7.4, .28]]) pipe(K, [[-50, d, h], [-1, d, h]], r, al); for (let u = -46; u < 0; u += 9) leg(K, u, 79, 6.3, .8, 0, 1, st);
}
function vrato(K, z) {
  const F = site(K, VA, z), B = () => base(K, VA, z); B();
  // kotelna: vysoký blok do L, nižší západní blok, východní a jižní přístavek
  blk(K, -9.4, .6, -52.6, -34.6, 31.7, rd, {k: S, t: rs, h0: -1.5}); blk(K, -14.8, .6, -34.6, -12, 31.7, rd, {k: S, t: rs, r: hex(0x8f9090)}); blk(K, -23.6, -14.8, -34.8, -12, 25.5, rd, {k: S, t: rs}); blk(K, .6, 10.3, -52.4, -15.4, 15.2, rs, {k: S, t: rs}); blk(K, 10.3, 14.8, -33, -17, 5, con, {k: 0}); blk(K, -27.8, 21.4, -12, 1.5, 8.9, pan, {k: 0, t: rs});
  for (const [a, b, c, d, h] of [[-9.42, -9.42, -52.6, -34.6, 31.2], [-14.8, -9.4, -34.62, -34.62, 31.2], [-23.6, -14.8, -34.82, -34.82, 25]]) { const l = a == b ? F(a, c, b, d) : F(b, c, a, d); K.box(0, l, 0, .06, -1.5, h, bl, S, false); }
  F(-14.8, -34.82, -23.6, -34.82); strip(K, .8, 8, 13.4, 2.2, 1.8); F(-9.42, -52.6, -9.42, -34.6); strip(K, 1, 17, 7.6, 1.8, 2.7);
  wall(F, [-14.8, .6, -52.6, -12], 1); strip(K, 1, 39.5, 20.2, 2.4, 3.2, 3); wall(F, [.6, 10.3, -52.4, -15.4], 1); strip(K, 1, 36, 9.4, 2.6, 3.2, 3); wall(F, [.6, 10.3, -52.4, -15.4], 2); K.box(2.6, 7, 0, .08, 0, 5, st, S);
  wall(F, [-27.8, 21.4, -12, 1.5], 0); strip(K, 1, 48, 5.6, 1.7, 3); strip(K, 1, 20, 2, 1.7, 3); strip(K, 30, 48, 2, 1.7, 3); for (const u of [23, 26]) K.glass(u, .1, 2.2, 3.4, .06, 2, .3, 2); wall(F, [-27.8, 21.4, -12, 1.5], 3); strip(K, 1, 12.6, 5.6, 1.7, 2.9); strip(K, 1, 12.6, 2, 1.7, 2.9); wall(F, [-27.8, 21.4, -12, 1.5], 1); strip(K, 1, 12.6, 5.6, 1.7, 2.9);
  B(); for (const [u, d] of [[-19.5, -20], [-18, -21.5], [-20, -22.6]]) K.lathe(u, d, 25.5, [[.5, 0], [.5, 1.6], [.75, 1.7], [0, 2.3]], 8, st, H); for (let d = -30; d < -14; d += 4) K.box(-11, -3, d, d + 1.4, 31.7, 32.3, al, H, false);
  // elektrofiltr: krémová skříň se zkosenými rameny, rezavé sekce a plošina
  for (let i = 0; i < 4; i++) { const u = -49.6 + i * 4.7; K.box(u, u + 4.3, -29, -21.6, 13, 25.6, sw, S, true); hop(K, [u, u + 4.3, -29, -21.6], 25.6, [u, u + 4.3, -27.4, -23.2], 28.6, sw); bx(K, u + .2, u + 4.1, -27.3, -23.3, 28.6, 29.2, ru, H); bx(K, u + 1, u + 2.8, -26.4, -24.2, 29.2, 30.8, i % 2 ? st : ru, H); if (i < 3) bx(K, u + 4.3, u + 4.7, -28.6, -22, 13.5, 26, ru, H, true); for (const d of [-28.8, -25.2]) hop(K, [u + 1.6, u + 2.7, d + 1.2, d + 2.2], 7.6, [u, u + 4.3, d - .1, d + 3.5], 13, ru); for (const d of [-28.8, -25.4, -22]) K.box(u + .1, u + .45, d, d + .35, -1, 13, st, H, false); bx(K, u + .3, u + 4, -21.6, -21.3, 14.6, 17.4, rd, S); }
  for (const h of [13, 28.7]) for (const e of [.5, 1.05]) for (const d of [-29.8, -20.8]) K.box(-50.4, -30.6, d - .04, d + .04, h + e, h + e + .07, st, H, false); for (const d of [-29.8, -21.6]) K.box(-50.4, -30.6, d, d + .8, 12.9, 13.05, st, H); for (let u = -50; u < -30; u += 2.4) for (const d of [-29.8, -20.8]) K.box(u, u + .07, d - .04, d + .04, 13, 14.1, st, H, false);
  hop(K, [-31.3, -31, -28.6, -22], 14, [-23.8, -23.6, -28.6, -22], 14, sw); K.box(-31, -23.6, -28, -22.6, 15, 23.4, rd, S, true); bx(K, -31, -26, -27, -23, 3, 15, st, S, true); pipe(K, [[-49.4, -25.4, 20], [-53, -25.4, 18.5], [-56.6, -26.6, 8], [-60, -36, 6.4], [-61.4, -49, 7]], 1.5, al); pipe(K, [[-49.6, -23.4, 15], [-53, -23, 10], [-54, -22.6, 3]], .8, al);
  blk(K, -62, -50, -30.4, -22.6, 5.6, rs, {k: 0}); blk(K, -54.4, -38.2, -19.4, -12.2, 4.8, con, {k: 0, r: con}); F(-54.4, -12.2, -38.2, -12.2); strip(K, 1, 8, 1.8, 1.6, 2.3); K.box(10, 13.6, 0, .08, 0, 3.6, st, S); B();
  // komín 160 m
  stack(K, -62, -53.3, [[-1, 5.25], [20, 4.75], [66, 3.75], [110, 3.05], [158, 2.7]], [[155.4, 158, hex(0x8e2a27)], [152, 155.4, sw], [147.8, 152, sr], [143.6, 147.8, sw], [139.2, 143.6, sr], [119.2, 123.6, sr], [115, 119.2, sw], [110.8, 115, sr], [106.8, 110.8, sw], [102.4, 106.8, sr]], [155, 110.6, 66.4, 17], 158, .3);
  // dopravníky: šikmý z přesypu na jihu, dlouhý od západní věže
  belt(K, [-4.4, -12, 29], [-2.4, 62, 9.8], 4.8, 3.3, rd, rl, [.3, .5, .68, .85], rs); belt(K, [-2.4, 62, 9.8], [-2, 91, 6.6], 4.8, 3.3, rd, rl, [.45], rs); belt(K, [-132.6, -16, 19.6], [-54.4, -16.4, 5.2], 3.4, 2.8, rs, rl, [.12, .28, .45, .62], rs);
  // zásobník vody a potrubí na nízkých podpěrách
  silo(K, 9.9, 17.6, 3.9, 8.8, al); pipe(K, [[-62, -22, 2.4], [-104, -21.4, 2.4], [-104.6, -33, 2.4], [-142, -35.6, 2.6]], .45, al); for (let u = -68; u > -104; u -= 7) K.box(u - .12, u + .12, -22.1, -21.2, -1, 2, con, 0, false); for (let u = -110; u > -140; u -= 7) K.box(u - .12, u + .12, -33.8 + (u + 110) * .07 - .4, -33.8 + (u + 110) * .07 + .4, -1, 2, con, 0, false);
}
function tower(K, z) {
  const F = site(K, VT, z); base(K, VT, z); blk(K, -140, -132.5, -19.6, -12.2, 24.4, rd, {k: S, t: rs}); for (const h of [8, 13, 18]) { K.box(-141.4, -140, -19.4, -12.4, h, h + .12, st, H); for (const y of [.55, 1.1]) K.box(-141.4, -141.34, -19.4, -12.4, h + y, h + y + .06, st, H); } for (const d of [-19.3, -12.6]) K.box(-141.4, -141.2, d, d + .2, -1, 19, st, H, false); for (let i = 0; i < 3; i++) K.limb([-140.8, i % 2 ? -12.8 : -19, 3 + i * 5], [-140.8, i % 2 ? -19 : -12.8, 8 + i * 5], .14, .14, st, H, 4);
  wall(F, [-140, -132.5, -19.6, -12.2], 2); strip(K, 2.4, 5.2, 18.6, 2, 2.8, 3); wall(F, [-140, -132.5, -19.6, -12.2], 0); strip(K, 2.4, 5.2, 18.6, 2, 2.8, 3); K.box(2, 5.6, 0, .08, 0, 4, st, S);
  // dvě nádrže a bílá budova u nich
  base(K, VT, z); for (const u of [-156.5, -144.4]) silo(K, u, -49.8, 4, 9, al); blk(K, -162, -142.6, -44.2, -33.2, 7.2, wh, {r: rl}); wall(F, [-162, -142.6, -44.2, -33.2], 0); strip(K, 1, 12, 4.2, 1.5, 2.7); K.box(13.6, 17.6, 0, .08, 0, 4.4, st, S);
}
function south(K, z) {
  const F = site(K, VS, z), B = () => base(K, VS, z); B();
  // přesyp, rozmrazovací hala a zauhlovací most na příhradových podpěrách
  blk(K, -7.6, 2.4, 0, 11.4, 7.8, rd, {k: S, t: rs, r: rl}); blk(K, -6.6, 16.5, 20.8, 32.4, 10.4, rd, {k: S, t: rs, r: rl}); belt(K, [-2.2, 11.4, 6.6], [-2.2, 20.8, 6.6], 4.4, 3, rd, rl); wall(F, [-6.6, 16.5, 20.8, 32.4], 0); strip(K, 1, 22, 6.8, 1.8, 3); for (const e of [3, 1]) { wall(F, [-6.6, 16.5, 20.8, 32.4], e); K.box(3.2, 8.4, 0, .08, 0, 5.6, dk, S); } wall(F, [-7.6, 2.4, 0, 11.4], 1); strip(K, 1, 10, 4.4, 1.7, 3);
  B(); belt(K, [-7.6, 5.6, 7.4], [-58, 7.8, 15.6], 4, 3.2, rd, rl, [.25, .5, .75, .98], rs); belt(K, [-58, 7.8, 15.6], [-111, 8.6, 16.4], 4, 3.2, rd, rl, [.25, .5, .75], rs); blk(K, -120, -111, 5.2, 12, 17.4, rd, {k: S, t: rs, r: rl, h0: 11}); for (const u of [-119.5, -111.9]) for (const d of [5.4, 11.4]) K.box(u, u + .4, d, d + .4, -1, 11, rs, H, false); for (const [a, b] of [[5.6, 11.6], [11.6, 5.6]]) K.limb([-115.6, a, 0], [-115.6, b, 11], .1, .1, rs, H, 3);
}
export default [[TA, mainPlant], [TC, coal], [VA, vrato], [VT, tower], [VS, south]];
