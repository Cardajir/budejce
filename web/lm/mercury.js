// Autobusové nádraží na střeše Mercury centra: nástupiště, stání a jízdní pruhy z OSM, výšky desky a přístřešků z DMP, podoba podle leteckého snímku.
// Stojící autobusy jsou odhad (kolik jich tam zrovna je, se neví), podoba sloupků a zábradlí také.
import * as T from 'three';
import {M, hex, mix, arch, slope, xy, site} from '../kit.js';

// osa u podél nástupišť, d k jihu; box prázdný, stěny centra zůstávají z halls.js, jen se sníží na výšku desky
const S = {A: [925.3, -216.3], u: [.958, .2865], box: [0, 0, 0, 0], at: [0, 40, 80], solid: [], flat: [[965, -214.2, 10.9, 1], [953.1, -198.5, 19.85, 1]]}, H = 10.75;
const loc = ([x, y]) => { const a = x - S.A[0], b = y - S.A[1]; return [a * S.u[0] + b * S.u[1], a * S.u[1] - b * S.u[0]]; };
const DECK = [[-21.5, 45], [-21.5, -36], [-20, -43], [-15, -46], [93, -46], [99, -43.6], [102, -39], [102, 48], [-17, 50]];
const P1 = [[991.7, -172.8], [990.2, -166.9], [987.1, -165.2], [985.5, -168.5], [982, -166.7], [979.9, -170.2], [976.8, -168.2], [974.5, -171.9], [970.7, -170.1], [968.5, -173.5], [965.4, -171.6], [963.7, -175.1], [959.9, -173.2], [957.8, -176.8], [954.1, -174.9], [952.1, -178.4], [948.9, -176.5], [947, -180], [943.3, -178.2], [940.5, -181.8], [937.4, -179.9], [934.4, -183.6], [931.9, -181.6], [929.7, -185], [926.6, -183.2], [923.7, -182.1], [927.2, -191.9]];
const P2 = [[925.3, -216.3], [925.6, -222.6], [928.8, -224.3], [930.4, -221], [933.8, -222.8], [935.9, -219.2], [939, -221.3], [941.4, -217.6], [945.2, -219.4], [947.4, -216], [950.4, -217.8], [952.2, -214.4], [955.9, -216.2], [958, -212.7], [961.7, -214.6], [963.8, -211.1], [967, -212.9], [968.9, -209.5], [972.5, -211.3], [975.3, -207.6], [978.5, -209.5], [980.8, -206.3], [983.9, -207.9], [986.2, -204.4], [989.3, -206.3], [991.2, -203.4], [993.9, -205], [996, -201.9], [994.2, -195.9]];
const P3 = [[980.7, -234.2], [987, -229.8], [986, -227.8], [982.9, -228.4], [923.2, -246.5], [922.1, -248.4], [922.9, -250.6], [925.3, -251.2]], P4 = [[972.1, -247.5], [977.8, -243.3], [977.3, -241.8], [975.4, -241.9], [926.2, -256.2], [925.3, -257.9], [926.2, -259.9], [928, -260.4]];
// označení stání: [číslo, u, d]
const N1 = [75.8, 70.8, 65.2, 59.4, 53.2, 48.1, 42.1, 36, 30.7, 24.2, 17.6, 12.7], N2 = [2.8, 8.3, 14.2, 19.2, 24.4, 30, 36.3, 42.4, 48.4, 55.1, 59.6, 65, 69.7], N3 = [[26, -4.6, 32.9], [27, 14.9, 32.8], [28, 33.3, 32.5], [29, -5, 42], [30, 15.6, 42.5]];
const SG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'], BX = {a: [0, 1, 1.8, 2], b: [.8, 1, 1, 2], c: [.8, 1, 0, 1], d: [0, 1, 0, .2], e: [0, .2, 0, 1], f: [0, .2, 1, 2], g: [0, 1, .9, 1.1]};

// vodorovná deska z obrysu [u, d]
function plate(K, q, h0, h1, col, k, under) {
  const V = q.map(p => new T.Vector2(...p)), c = V.reduce((a, p) => a.add(p), new T.Vector2()).divideScalar(q.length);
  for (const [i, j, l] of T.ShapeUtils.triangulateShape(V, [])) for (const [h, n] of under ? [[h1, 1], [h0, -1]] : [[h1, 1]]) K.tri(K.w(...q[i], h), K.w(...q[j], h), K.w(...q[l], h), K.n(0, 0, n), col, k);
  const s = T.ShapeUtils.area(V) > 0 ? 1 : -1; q.forEach((p, i) => { const r = q[(i + 1) % q.length], L = Math.hypot(r[0] - p[0], r[1] - p[1]); if (L > .05) K.quad(K.w(...p, h0), K.w(...r, h0), K.w(...r, h1), K.w(...p, h1), K.n((r[1] - p[1]) / L * s, -(r[0] - p[0]) / L * s, 0), col, k); });
}
// skládaný plachtový přístřešek: hřbety a úžlabí se na protilehlých okrajích střídají, sloupky ve středu
function canopy(K, u0, u1, d0, d1, h, c, st, n) {
  const w = (u1 - u0) / n, y = i => h + (i % 2 ? .55 : -.45), dm = (d0 + d1) / 2, dn = c.map(v => v * .78);
  for (let i = 0; i < n; i++) { const a = u0 + i * w, b = a + w, A = [a, d0, y(i)], B = [b, d0, y(i + 1)], C = [b, d1, y(i)], D = [a, d1, y(i + 1)];
    for (const t of i % 2 ? [[A, B, D], [B, C, D]] : [[A, B, C], [A, C, D]]) { slope(K, t, c, M.SHEET); const [p, q, r] = t.map(([u, d, v]) => K.w(u, d, v - .06)); K.tri(p, q, r, K.n(0, 0, -1), dn, M.SHEET); }
    if (i % 2 == 0) K.box(a - .7, a + .7, dm - .1, dm + .1, h - .36, h - .28, hex(0xe8e4d8), M.LAMP);
    if (i % 3 == 1) { K.lathe(a, dm, H, [[.13, 0], [.11, h - H]], 6, st, M.SHEET); for (const e of [d0 + .5, d1 - .5]) K.limb([a, dm, h - 1.3], [a, e, h - .15], .06, .05, st, M.SHEET, 4); } }
  K.box(u0, u1, dm - .08, dm + .08, h - .28, h - .1, st, M.SHEET);
}
// dálkový autobus: předek v místě [u, d], směr [a, b]
function coach(K, u, d, a, b, z, c) {
  const L = 12, W = 1.27, p = xy(S, u - a * L - b * W, d - b * L + a * W), q = xy(S, u - b * W, d + a * W); K.frame(...p, ...q, z + H + .02);
  const bk = hex(0x14181b), gy = hex(0x3a3d40), body = [[0, .5], [.1, .35], [L - .25, .35], [L, .6], [L - .06, 1.5], [L - .5, 3.15], [L - .8, 3.25], [.2, 3.25], [0, 3]];
  K.prism(body, [], -W * 2, 0, c, M.SHEET, null, true); K.prism([[.25, 1.5], [L - .02, 1.5], [L - .42, 2.75], [.25, 2.75]], [], -W * 2 - .02, .02, bk, M.SHEET, null, true); K.box(1.2, 4.2, -W * 1.6, -W * .4, 3.2, 3.42, gy, M.SHEET);
  for (const x of [2.6, L - 2.7]) { const o = Array.from({length: 14}, (_, i) => [x + Math.cos(i / 7 * Math.PI) * .5, .5 + Math.sin(i / 7 * Math.PI) * .5]); K.prism(o, [], -W * 2 - .03, .03, hex(0x17181a), M.SHEET, null, true); K.prism(o.map(([m, n]) => [x + (m - x) * .5, .5 + (n - .5) * .5]), [], -W * 2 - .045, .045, hex(0x8d9194), M.SHEET, null, true); }
  K.prism([[L - .3, 1.55], [L + .02, 1.5], [L - .42, 2.95], [L - .62, 2.95]], [], -W * 2 + .12, -.12, bk, M.SHEET); for (const e of [-.35, -W * 2 + .05]) K.box(L - .12, L + .02, e, e + .3, .75, .95, hex(0xd9dcdd), M.SHEET);
}

function mercury(K, z) {
  const F = site(K, S, z), as = hex(0x8b8a88), cu = hex(0x9b9a95), wh = hex(0xb6b5b0), st = hex(0x9ea3a6), mt = hex(0x9aa1a8), wl = hex(0xb9bab7), rd = hex(0x7a3f37), bl = hex(0x1d4f8f), ln = hex(0xc4c4c0), dk = hex(0x2a3036);
  F(0, 0, 100, 0);
  plate(K, DECK, H - .7, H - .02, wl, M.PLA, true); plate(K, DECK, H - .03, H, as, M.PLA);
  for (const p of [P1, P2, P3, P4]) plate(K, p.map(loc), H - .02, H + .17, cu, M.PLA);
  // atika a zábradlí po obvodu, směrem k ulicím s vodorovnými lamelami
  DECK.forEach((p, i) => { if (i == DECK.length - 2) return; const r = DECK[(i + 1) % DECK.length], L = F(...p, ...r); K.box(0, L, -.3, 0, H - .75, H + .45, wl, M.SHEET); for (const y of [.75, 1.05, 1.35]) K.box(0, L, -.17, -.11, H + y, H + y + .07, st, M.SHEET); for (let u = .1; u < L; u += 2.4) K.box(u, u + .07, -.2, -.1, H + .45, H + 1.42, st, M.SHEET); });
  F(0, 0, 100, 0);
  // dělicí čáry stání, šikmo k nástupišti
  const line = (u, d, a, b, L, w = .07) => K.quad(K.w(u - b * w, d + a * w, H + .02), K.w(u + b * w, d - a * w, H + .02), K.w(u + b * w + a * L, d - a * w + b * L, H + .02), K.w(u - b * w + a * L, d + a * w + b * L, H + .02), K.n(0, 0, 1), ln, 0);
  for (const u of N1) line(u - 1.6, -32.3, -.75, -.66, 9.5); for (const u of N2) line(u + 1.4, 8.6, .69, .73, 10);
  for (const [a, b, d] of [[-10, 50, 26.5], [-10, 60, 36.6], [-8, 38, 45.6]]) for (let u = a; u < b; u += 6) line(u, d, 1, 0, 3);
  // přístřešky
  canopy(K, -15, 95.4, -26.6, -18.6, 15.7, wh, st, 26); canopy(K, -14, 96, .9, 10.6, 15.7, wh, st, 26); canopy(K, -6, 59, 26.6, 35.6, 16.6, wh, st, 16); canopy(K, -6, 47, 35.8, 44.6, 16.6, wh, st, 13);
  // odbavovací hala: plechová křídla po stranách, okružní pruh vede pod jejich střechou
  for (const [a, b, p, q, l] of [[-22, 0, -12.5, 0, -21], [59.8, 101.4, 64, 88, 100]]) { K.box(p, q, -17, .4, H, 21, wl, M.SEAM); K.box(a, b, -17.8, 1.2, 21, 21.35, mt, M.SHEET); for (let u = p + 1.6; u < q - 1; u += 3) { K.glass(u, H + .3, 2.8, 2.9, .43, 1, u * .07 % 1, 3); K.glass(u, H + 5.2, 2.8, 2.6, .43, 0, u * .11 % 1, 3); } for (const d of [-16.6, -8, 0]) K.lathe(l, d, H, [[.22, 0], [.22, 21 - H]], 8, st, M.SHEET); }
  // skládaný červený světlík nad halou
  for (let i = 0; i < 7; i++) { const w = 41 / 7, a = 21.4 + i * w, m = a + w / 2; slope(K, [[a, -17.4, 19.95], [m, -17.4, 21.5], [m, -7.8, 21.5], [a, -7.8, 19.95]], rd, M.SHEET); slope(K, [[m, -17.4, 21.5], [a + w, -17.4, 19.95], [a + w, -7.8, 19.95], [m, -7.8, 21.5]], rd, M.SHEET); K.prism([[a, 19.9], [a + w, 19.9], [m, 21.5]], [], -7.9, -7.8, rd, M.SHEET); }
  for (const [a, b, c, d, h] of [[2, 9, -14, -9, 21.4], [3, 11, -7, -3, 21.2], [44, 51, -6, -2, 21.6], [22, 27, -5.5, -2, 20.6], [29, 37, -6, -3.4, 20.5]]) K.box(a, b, c, d, 19.85, h, mt, M.SHEET);
  // zastřešený vjezd podél jižní strany, stoupá k východu
  for (let i = 0; i < 12; i++) { const a = -14 + i * 8, b = a + 7.4, h = u => 11.2 + Math.min(1, Math.max(0, (u - 10) / 48)) * 4.8; slope(K, [[a, 50.4, h(a)], [b, 50.4, h(b)], [b, 61, h(b)], [a, 61, h(a)]], wh, M.SHEET); F(a, 61, b, 61); K.prism([[0, 10.5], [7.4, 10.5], [7.4, h(b)], [0, h(a)]], [], -.15, 0, wl, M.SEAM); F(b, 50.4, a, 50.4); K.prism([[0, Math.max(H, h(b) - .9)], [7.4, Math.max(H, h(a) - .9)], [7.4, h(a)], [0, h(b)]], [], -.12, 0, wl, M.SEAM); F(0, 0, 100, 0); }
  K.box(82.5, 101.8, 29, 50, 17.7, 18.3, wh, M.SHEET); for (const [u, d] of [[83, 30], [101, 30], [83, 42], [101, 42]]) K.lathe(u, d, H, [[.2, 0], [.2, 7]], 8, st, M.SHEET);
  // domek dispečinku
  K.box(70, 77.8, 33.5, 45.5, H, 14.9, wl, M.PLA); K.box(69.4, 78.4, 32.9, 46.1, 14.9, 15.3, mt, M.SHEET); for (const u of [71.7, 73.9, 76.1]) K.glass(u, H + 1, 1.7, 1.6, 45.53, 0, u % 1, 2);
  // označníky a lavičky
  const post = (n, u, d) => { K.box(u - .05, u + .05, d - .05, d + .05, H + .15, H + 2.1, st, M.SHEET); K.box(u - .34, u + .34, d - .06, d + .06, H + 2.1, H + 2.75, bl, M.SHEET); const s = String(n), e = .2; for (const f of [0, 1]) { const [x, y] = f ? [u + .5, u - .5] : [u - .5, u + .5]; F(x, d, y, d); let v = .5 - (s.length * 1.4 - .4) * e / 2; for (const c of s) { for (const g of SG[+c]) { const [a, b, i, j] = BX[g]; K.box(v + a * e, v + b * e, .06, .072, H + 2.22 + i * e, H + 2.22 + j * e, wh, 0, false); } v += 1.4 * e; } } F(0, 0, 100, 0); };
  N1.forEach((u, i) => { post(i + 1, u, -28.2); if (i % 2) K.box(u - 3.9, u - 1.9, -23.9, -23.4, H + .5, H + .62, rd, M.WOOD); }); N2.forEach((u, i) => { post(i + 13, u, 4.4); if (i % 2) K.box(u - 3.9, u - 1.9, 2.4, 2.9, H + .5, H + .62, rd, M.WOOD); }); for (const q of N3) post(...q);
  // stojící autobusy (odhad)
  const w = hex(0xc4c6c6), g = hex(0x2f7a45), b = hex(0x2f5f9a); for (const [i, c] of [[1, g], [4, w], [6, w], [7, w], [9, w]]) coach(K, N1[i] - 1.9, -31.4, .75, .66, z, c); for (const [i, c] of [[12, w], [5, b], [1, w]]) coach(K, N2[i] + 1.3, 9, -.69, -.73, z, c); coach(K, 24, 24.2, 1, 0, z, w);
  F(0, 0, 100, 0);
}
export default [[S, mercury]];
