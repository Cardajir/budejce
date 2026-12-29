// Nové Vráto: hromady kovového odpadu a kontejnery ve sběrně u vlečky, hromady štěrku a haly u Okružní, které v mapě chybí.
// Tvar a výšky hromad jsou z výškopisu (DMP) po 3 m, místo podle leteckého snímku; barvy a drobnosti jsou odhad.
import {M, hex, mix, slope, site} from '../kit.js';

const rnd = (i, j) => Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1, NO = [0, 0, 0, 0];
// hromada z mřížky výšek: řádky od severu, krok 3 m, znak = čtvrtmetry v soustavě 36
function heap(K, rows, pal, rough, junk, k) {
  const H = (i, j) => (parseInt(rows[j]?.[i] || 0, 36) / 4) || -.9, P = (i, j) => { const a = i >> 1, b = j >> 1, h = (H(a, b) + H(a + (i & 1), b) + H(a, b + (j & 1)) + H(a + (i & 1), b + (j & 1))) / 4, r = h > .2 ? rough : 0; return [i * 1.5 + (rnd(i, j) - .5) * 1.1, j * 1.5 + (rnd(j + 7, i) - .5) * 1.1, h + (rnd(i + 3, j + 5) - .4) * r]; };
  // povrch hromady je tlumený, pestrost dávají drobné kusy (zdálky se nekreslí)
  const m = pal.reduce((a, c) => a.map((v, i) => v + c[i] / pal.length), [0, 0, 0]), col = (i, j) => mix(mix(m, pal[Math.floor(rnd(i >> 3, (j >> 3) + 11) * pal.length)], .3), [0, 0, 0], (junk ? .12 : 0) + rnd(j, i + 9) * .22);
  for (let j = 0; j < rows.length * 2 - 2; j++) for (let i = 0; i < rows[0].length * 2 - 2; i++) {
    const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); if (Math.max(a[2], b[2], c[2], d[2]) < .1) continue;
    slope(K, [a, b, c], col(i, j), k); slope(K, [a, c, d], col(i + 90, j), k); if (!junk || K.done == null || a[2] + c[2] < .7) continue;
    for (let n = 0; n < junk; n++) { const r = q => rnd(i * 7 + n * 31 + q, j * 5 + q * 17 + n), f = r(1), g = r(2), at = f > g ? v => a[v] * (1 - f) + b[v] * (f - g) + c[v] * g : v => a[v] * (1 - g) + d[v] * (g - f) + c[v] * f, q = r(3) * 6.28, l = .4 + r(4) ** 2 * 1.3, w = .14 + r(5) ** 2 * .8, x = Math.cos(q), y = Math.sin(q), t = (r(6) - .3) * l * .9, e = (r(7) - .4) * w, u = at(0), v = at(1), h = at(2) + .05 + r(8) * .14; slope(K, [[u, v, h], [u + x * l, v + y * l, h + t], [u + x * l - y * w, v + y * l + x * w, h + t + e], [u - y * w, v + x * w, h + e]], mix(pal[Math.floor(r(9) * pal.length)], [0, 0, 0], r(10) * .4), 0); }
  }
}
const SCRAP = [0x74767a, 0x8d9094, 0xa3a6a8, 0x5d5a58, 0x64493b, 0x705648, 0x5a626a, 0x8f8d88, 0x4a4643].map(hex), CONT = [0x7a4030, 0x35506e, 0x6b4a3a, 0x4c5a50, 0x83492f, 0x2f4560].map(hex);
// otevřený kontejner na odpad, delší stranou podél osy u
function skip(K, u, d, l, w, h, i) {
  const c = CONT[i % 6], q0 = mix(c, [0, 0, 0], .2); K.box(u, u + l, d, d + w, .12, h, c, M.SHEET); K.quad(K.w(u + .1, d + .1, h + .02), K.w(u + .1, d + w - .1, h + .02), K.w(u + l - .1, d + w - .1, h + .02), K.w(u + l - .1, d + .1, h + .02), K.n(0, 0, 1), mix(SCRAP[i * 5 % 9], [0, 0, 0], .35), M.SHEET);
  for (let q = u + .5; q < u + l; q += 1.1) for (const e of [-.05, w]) K.box(q, q + .08, d + e, d + e + .05, .2, h, q0, M.SHEET, false);
}

const W = {A: [2664, 1343], u: [1, 0], box: NO, at: [2, 14, 30, 38], solid: [[12, 24, 11, 25], [12, 39, 32, 44], [12, 39, 46, 58], [12, 39, 66, 74], [15, 22, 85, 98], [-7, -6.4, 113, 192]]};
const WR = ['00007000367a50', '00000000045600', '00000000000000', '00000000000000', '00003550000220', '0006adb3000200', '0008dhf7004640', '0008fgb4054640', '0926bb50053500', '49204200000000', '55000000352000', '00000025bcea20', '000006cbceff00', '000039dbbeee40', '00002579300000', '00000002320000', '000000278a9500', '0000007cglid40', '0000009fhklh70', '0000006bcca830', '00000000020000', '00000000000000', '00000243535740', '000008klolca50', '000006gekc8500', '00004545007960', '00000000009f90', '00000000000330', '00000000000000', '00006742000000', '000088a8003000', '00008887003300', '00004852000440', '00003340000330', '00004342500350', '00003533630030', '00005766650000'];
function west(K, z) {
  const F = site(K, W, z); F(0, 0, 1, 0); heap(K, WR, SCRAP, .7, 2, 0);
  // bílý přístřešek mezi hromadami, zídky boxů, zeď k ulici
  const co = hex(0x8f8d86); K.box(24.6, 33.6, 31.8, 38, -1, 3.7, hex(0xb9bab7), M.SHEET); K.box(6, 39, 76.4, 76.8, -1, 2.2, co); K.box(5.6, 6, 76.4, 110, -1, 1.4, co); K.box(6, 34, 110, 110.4, -1, 1.4, co);
  K.box(-6.9, -6.6, 113, 192, -1, 2.6, co); for (let d = 113; d <= 192; d += 3.95) K.box(-7.05, -6.45, d - .14, d + .14, -1, 2.7, mix(co, [0, 0, 0], .15));
  // kontejnery podél zdi
  for (let i = 0; i < 9; i++) if (i != 3) skip(K, -5.8, 118 + i * 6.4 + rnd(i, 1), 5.4, 2.3, 1.2 + rnd(i, 4) * .9, i + 2);
}
// velká hromada u hlavní koleje; „dům“ z mapy na vlečce ve skutečnosti nestojí
const H = {A: [2666, 1399], u: [1, 0], box: [44, 54, 4, 15], at: [8, 26, 36], solid: [[8, 36, 20, 38], [24, 40, 10, 24]], gone: [[2714.2, 1390.2]]};
const HR = ['0000000000000000', '0000000000000000', '0000000000002300', '0000000000047900', '00000000005adb00', '0000000006ahhb00', '000000006bhlh900', '00000039eilnh700', '000004aglnoke000', '00004agmspnh0000', '0005cilpppkd0000', '008cijlmjc500000', '05addeheb3000000', '0336533200000000', '0004400000000000'];
function north(K, z) { const F = site(K, H, z); F(0, 0, 1, 0); heap(K, HR, SCRAP, .7, 2, 0); }
const E = {A: [2718, 1343], u: [1, 0], box: NO, at: [2, 14, 26], solid: [[2, 22, 0, 26], [5, 23, 33, 66], [2, 20, 66, 76], [11, 20, 88, 103], [-3.2, -2.8, 125, 162], [1.3, 7.5, 128, 180]]};
const ER = ['0034800000', '026bd90000', '0dgffi5000', '0lpg978000', '0ntnde9400', '0jmifd8300', '099b744300', '0435000300', '0000000300', '0000000000', '0000000000', '0000433200', '0397ac9400', '0fdchmh900', '0bcclqmb00', '0dccjsnb00', '0edcktq800', '0sgcltr700', '0ggclrm800', '0ecbhlg400', '08a9b98300', '08d9553000', '08gg920000', '08jlha0000', '08ghd70000', '0593200000', '0030000000', '0000000000', '0000700000', '0200a02000', '0400005400', '0202405500', '0774a45600', '0a73a34900', '0b83300000', '0540020000', '0000033300'];
function east(K, z) {
  const F = site(K, E, z); F(0, 0, 1, 0); heap(K, ER, SCRAP, .7, 2, 0);
  // vysoká dělicí stěna a za ní řada kontejnerů
  const pl = hex(0x7d7f7c); K.box(-3.1, -2.85, 125, 162, -1, 4, pl); for (let d = 125; d <= 162; d += 4.1) K.box(-3.3, -2.7, d - .15, d + .15, -1, 4.1, mix(pl, [0, 0, 0], .25));
  for (let i = 0; i < 14; i++) if (i != 5) skip(K, 1.4 + rnd(i, 2) * .4, 128 + i * 3.6, 6, 2.4, 1.3 + rnd(i, 8) * 1.1, i); for (let i = 0; i < 3; i++) skip(K, 36, 134.6 + i * 3, 6, 2.4, 1.6, i * 2 + 1);
}

// ---------- štěrk a řezivo u Okružní; „dům“ z mapy je tu ve skutečnosti hromada štěrku
const G = {A: [2370, 1263], u: [1, 0], box: [4, 17, 8, 24], at: [8, 14, 26], solid: [[9, 17, 18, 38], [17, 29, 2, 16]], gone: [[2380.6, 1247]]};
const GR = ['0000000020000', '0000000097000', '00000546b7000', '00005bba82000', '00009db520000', '0004bca400000', '0006cb9000000', '0002895000000', '00006a4000000', '0000aa3000000', '0005860000000', '000a700000000', '0007800000000', '0002500000000', '0000000000000'];
function gravel(K, z) { const F = site(K, G, z); F(0, 0, 1, 0); heap(K, GR, [0x8b8a85, 0x96948d, 0x83827f].map(hex), .25, 0, 0); }
// hala se sedlovou střechou nad obdélníkem od 0 do L a do hloubky B, vrata ve štítech
function shed(K, [ax, ay, bx, by], z, B, e, r, c, rf, gate) {
  const L = K.frame(ax, ay, bx, by, z), g = Math.min(e, 4); K.box(0, L, -B, 0, -1.2, e, c, M.SHEET); for (const s of [0, 1]) slope(K, [[-.2, s ? .25 : -B - .25, e], [L + .2, s ? .25 : -B - .25, e], [L + .2, -B / 2, r], [-.2, -B / 2, r]], rf, M.SHEET); K.box(-.2, L + .2, -.02, .3, e - .16, e, rf, M.SHEET);
  const ux = (bx - ax) / L, uy = (by - ay) / L, p = (u, d) => [ax + ux * u + uy * d, ay + uy * u - ux * d];
  for (const [a, b] of [[p(L, 0), p(L, -B)], [p(0, -B), p(0, 0)]]) { K.frame(...a, ...b, z); K.prism([[0, e], [B, e], [B / 2, r]], [], -.2, 0, c, M.SHEET); K.box(B / 2 - gate / 2, B / 2 + gate / 2, 0, .08, -.3, g, mix(c, [.12, .13, .14], .55), M.SHEET); for (let y = .7; y < g; y += .75) K.box(B / 2 - gate / 2, B / 2 + gate / 2, .08, .1, y, y + .05, mix(c, [0, 0, 0], .6), M.SHEET, false); }
}
const T = {A: [2354, 1195], u: [.641, -.767], box: NO, at: [-8, 6, 14], solid: [[-11, 11, 0, 11.6]]};
function timber(K, z) {
  shed(K, [2361.3, 1186.4, 2347, 1203.5], z, 11.6, 4, 6.5, hex(0xb6b8b5), hex(0xbdbfbc), 4.2);
  // štosy řeziva proložené mezerami
  const wd = [0xa08562, 0x8f7655, 0xab916d].map(hex); for (const [x, y, n, m] of [[2370.5, 1182.5, 4, 3], [2366, 1198.5, 3, 4], [2391, 1176.5, 3, 3]]) { K.frame(x, y, x - .641, y + .767, z); for (let i = 0; i < n; i++) for (let j = 0; j < m - (i & 1); j++) K.box(-2, 2.2 + rnd(i, j) * .3, i * 1.5 - 2, i * 1.5 - .75, j * .85 + .1, j * .85 + .82, wd[(i + j) % 3], M.WOOD); }
}
const N = {A: [2412, 1148], u: [-.744, .668], box: NO, at: [-10, 0, 6], solid: [[-9.4, 9, -7.5, 9.2]]};
function halls(K, z) { shed(K, [2425.4, 1147.5, 2411.7, 1159.8], z, 16.7, 3.5, 5, hex(0xb0b3b3), hex(0xb9bbba), 5); shed(K, [2423, 1153.7, 2436, 1167.4], z, 9, 4, 5.7, hex(0xb0b3b3), hex(0xb9bbba), 4); }
export default [[W, west], [E, east], [H, north], [G, gravel], [T, timber], [N, halls]];
