// Husova třída u Výstaviště: dlouhý obchodní dům, pětipodlažní blok u křižovatky, starší dvůr u zastávky a vjezdová brána areálu.
// Půdorysy z mapy, výšky z výškopisu, sklon a barva střech z leteckého snímku; členění průčelí a podoba brány jsou odhad
import {ShapeUtils, Vector2} from 'three';
import {M, hex, face, slope, site, trim, bands, hip} from '../kit.js';

const cr = hex(0xc4bba6), gy = hex(0x8f918f), dk = hex(0x45494c), rf = hex(0x5d5f60), tin = hex(0xa9adae), so = hex(0x8b8780), rd = hex(0x7b4a41), bl = hex(0x5f7280), or = hex(0xc6aa86), wh = hex(0xb9b7af);
const row = (l, p, y, w, h, m = 1, t = 5) => { const n = Math.max(1, Math.floor((l - .8) / p)); return Array.from({length: n}, (_, i) => ({u: l / 2 + (i - (n - 1) / 2) * p, y, w, h, t, m})); };
const flat = (K, p, z, h) => { K.frame(0, 0, 1, 0, z); for (const t of ShapeUtils.triangulateShape(p.map(q => new Vector2(...q)), [])) K.tri(...t.map(i => K.w(p[i][0], -p[i][1], h)), K.n(0, 0, 1), rf, M.ASH); };
const sill = (K, q) => { for (const a of q) if (a.y > .5) K.box(a.u - a.w / 2 - .08, a.u + a.w / 2 + .08, 0, .12, a.y - .08, a.y, tin, M.SHEET, false); };
const sock = (K, l, q, h = .45) => { let a = 0; for (const b of [...q.filter(w => w.y < h).sort((a, b) => a.u - b.u), {u: l, w: 0}]) { if (b.u - b.w / 2 - a > .1) K.box(a, b.u - b.w / 2, 0, .05, -1.5, h, so, M.STONE); a = b.u + b.w / 2; } };

// ---------- obchodní dům: tři vysoká podlaží pod nízkou červenou plechovou střechou, k jihu křídlo s plochou střechou
const OB = {A: [-979.58, 342.68], u: [1, 0], box: [-1, 1, -1, 1], at: [-28, 0, 36], solid: [[2.2, 11.6, -14.6, -12.6]]};
function shops(K, z) {
  const NE = [-939.1, 357], NW = [-1008.8, 351.3], SW = [-1006.9, 338.5], W1 = [-1003.3, 314.4], W2 = [-993, 316], W3 = [-993.4, 319], W4 = [-991.2, 319.4], IN = [-994.1, 339.3], SE = [-938.3, 343.9], E = 13, R = 14.15, V = 12.5;
  const wall = (a, b, H, o = {}) => { const l = K.frame(...a, ...b, z), up = o.up ? [5.3, 9.3].flatMap(y => row(l, o.up, y, 2.1, 1.9)) : [], g = o.g ? o.g(l) : [], q = [...g, ...up].filter(w => !o.skip || w.u + w.w / 2 < o.skip[0] - .1 || w.u - w.w / 2 > o.skip[1] + .1);
    face(K, l, H, q, {c: cr, k: M.PLA, rev: gy}); sill(K, q); sock(K, l, q); K.box(0, l, 0, .07, H - .35, H, tin, M.SHEET); return l; };
  const vit = l => row(l, 3.5, .5, 2.9, 2.7, 1, 1).map((w, i) => i % 5 == 2 ? {...w, y: .05, w: 1.9, h: 2.9, t: 2, m: 2} : w), yard = l => row(l, 3.5, 1.1, 2.1, 1.7).map((w, i) => i % 6 == 3 ? {...w, y: .05, w: 1.3, h: 2.3, t: 2, m: 0} : w);
  // severní průčelí k ulici: výlohy, pruh nad nimi a prosklené schodiště
  const a = 29.6, b = 38.6, l = wall(NE, NW, E, {up: 3.5, g: vit, skip: [a, b]}); for (const [p, q] of [[.3, a - .05], [b + .05, l - .3]]) { K.box(p, q, 0, .16, 3.5, 4.25, bl, M.SHEET); K.box(p, q, 0, .9, 3.36, 3.48, dk, M.SHEET); }
  K.box(a, b, 0, .9, -1.5, .15, so, M.STONE); K.box(a, b, 0, .9, 13, 13.6, tin, M.SHEET); for (const e of [a, b - .3]) K.box(e, e + .3, 0, .9, .15, 13, tin, M.SHEET);
  for (let i = 0; i < 3; i++) { const w = (b - a - .6) / 3, u = a + .3 + w * (i + .5); K.glass(u, .15, w - .08, 3, .8, i == 1 ? 2 : 1, .3 + i * .2, 2); for (let j = 0; j < 3; j++) K.glass(u, 3.5 + j * 3.15, w - .08, 3.05, .8, 5, (i * .31 + j * .23) % 1, 2); if (i) K.box(u - w / 2 - .06, u - w / 2 + .06, .7, .88, .15, 13, gy, M.SHEET); } for (let j = 0; j < 4; j++) K.box(a + .3, b - .3, .7, .86, 3.16 + j * 3.15, 3.5 + j * 3.15, gy, M.SHEET);
  wall(NW, SW, E, {up: 4, g: yard}); wall(SW, W1, V, {up: 4, g: yard}); wall(W1, W2, V, {up: 4}); wall(W2, W3, V); wall(W3, W4, V); wall(W4, IN, V, {up: 4, g: yard}); wall(IN, SE, E, {up: 3.5, g: yard}); wall(SE, NE, E, {up: 4.1, g: yard});
  flat(K, [SW, W1, W2, W3, W4, IN], z, V - .1);
  // střecha: hřeben uprostřed, štíty dozděné, lemy krytiny
  const L = K.frame(...NE, ...NW, z), D = 13.13, p = (u, d, h) => [u, d, h]; slope(K, [p(-.3, .4, E - .03), p(L + .3, .4, E - .03), p(L - .15, -D / 2, R), p(-.1, -D / 2, R)], rd, M.SHEET); slope(K, [p(0, -D - .4, E - .03), p(L - .6, -D - .4, E - .03), p(L - .15, -D / 2, R), p(-.1, -D / 2, R)], rd, M.SHEET); K.box(-.3, L + .3, .34, .46, E - .16, E, tin, M.SHEET);
  K.box(0, L - .9, -D + .02, -.02, E - .2, E - .08, gy);
  for (const [s, t] of [[SE, NE], [NW, SW]]) { const w = K.frame(...s, ...t, z); K.tri(K.w(0, 0, E), K.w(w, 0, E), K.w(w / 2, 0, R), K.n(0, 1, 0), cr, M.PLA); }
  K.frame(...NE, ...NW, z); for (const [u, d] of [[18, -5], [37, -8], [44, -5]]) K.box(u - .4, u + .4, d - .4, d + .4, E, R + .7, gy, M.SHEET);
}

// ---------- blok u křižovatky: pět řad oken, na západě světle okrová štítová zeď, na střeše strojovna a klimatizace
const BK = {A: [-851.71, 288.44], u: [1, 0], box: [-1, 1, -1, 1], at: [-22, 0, 22], solid: []};
function block(K, z) {
  const p = [[-825.3, 285.8], [-830.6, 304.5], [-878.1, 291.1], [-872.8, 272.4]], H = 16.1, T = H + .45;
  p.forEach((a, i) => { const l = K.frame(...a, ...p[(i + 1) % 4], z), w = i == 2, q = w ? [1, 2, 3, 4].map(k => ({u: l / 2, y: 1.1 + k * 3.15, w: 1.2, h: 1.5, m: 1})) : [0, 1, 2, 3, 4].flatMap(k => row(l, 3.45, 1.1 + k * 3.15, 2.3, 1.65)); if (!w) for (const k of i == 1 ? [3, 10] : [i == 3 ? 9 : 2]) Object.assign(q[k], {y: .05, h: 2.7, w: 1.9, t: 2, m: 2});
    face(K, l, T, q, {c: w ? or : cr, k: M.PLA, rev: gy}); sill(K, q); sock(K, l, q); if (!w) for (let k = 1; k < 5; k++) K.box(.25, l - .25, 0, .04, k * 3.15 - .05, k * 3.15 + .42, wh, 0); if (i == 1) for (const k of [3, 10]) K.box(q[k].u - 1.7, q[k].u + 1.7, 0, 1.3, 2.9, 3.06, dk, M.SHEET);
    K.box(-.05, l + .05, -.35, .07, T, T + .12, tin, M.SHEET); K.quad(K.w(0, -.34, H), K.w(l, -.34, H), K.w(l, -.34, T), K.w(0, -.34, T), K.n(0, -1, 0), gy); });
  flat(K, p, z, H); K.frame(-855, 287, -854.04, 287.27, z); const u = (a, d, w, e, h, c) => K.box(a - w / 2, a + w / 2, d - e / 2, d + e / 2, H, H + h, c, M.SHEET, false);
  u(0, 0, 3.6, 3.4, 3.3, tin); u(7.5, -.6, 7, 1.3, 1.1, gy); u(14.5, -1.4, 2.4, 2, 2, tin); u(18, -1.4, 2, 2, 1.7, gy); u(-12.5, 1, 1.8, 1.6, 1.3, tin);
}

// ---------- starší uzavřený dvůr u zastávky (v mapě jediný dům s plochou střechou): patrová křídla pod taškou, k východu dům s valbou
const DV = {A: [-1012.1, 361.8], u: [-.981, .193], box: [24.35, 25.35, -15.4, -14.4], at: [4, 24, 40], solid: []};
function court(K, z) {
  const c = hex(0xc3b89c), t = hex(0xb9b4a6), ti = hex(0x935740), F = site(K, DV, z), W = E => ({c, k: M.PLA, rev: t, ...E});
  const wall = (a, b, H, o = {}) => { const l = F(...a, ...b), q = [...(o.y || [1.15, 4.85]).flatMap(y => o.p ? row(l, o.p, y, 1.05, 1.6, 2, 0) : [])]; for (const i of o.door || []) Object.assign(q[i], {y: .05, h: 2.7, w: 1.25, t: 2, m: 1}); face(K, l, H, q, W()); sock(K, l, q, .6); if (o.trim) for (const w of q) trim(K, w, t, {sill: w.y > .5, f: .13}); bands(K, 0, l, [[H - .3, H - .12, .1], [H - .12, H + .04, .22]], t); };
  const H = 7.9;
  wall([20.3, 0], [42.1, 0], H, {p: 2.7, door: [3], trim: 1}); wall([42.1, 0], [42.1, -3.85], H); wall([46.2, -12.8], [30.1, -12.8], H, {p: 3.2}); wall([30.1, -12.8], [30.1, -29.8], H, {p: 3.3, door: [2]}); wall([20.3, -34.9], [20.3, 0], H, {p: 3.6}); wall([29.8, -36.6], [20.3, -34.9], H);
  // vjezd do dvora vedle nárožního domu
  F(42.1, -3.85, 46.2, -3.85); { const q = [{u: 2.05, y: .05, w: 2.9, h: 3.1, r: .5, t: 2, m: 2}, {u: 2.05, y: 4.85, w: 1.05, h: 1.6, t: 0}]; face(K, 4.1, H + .5, q, W()); trim(K, q[0], t, {sill: 0, f: .2}); } F(0, 0, 1, 0); K.box(42.1, 46.2, -12.8, -3.9, H + .4, H + .5, rf, M.ASH);
  // střechy: hřeben severního křídla podél ulice, na východě valba; dvorní křídlo kolmo k němu
  const R = 11.8, e = .45, h = H - .05; slope(K, [[20.3 - e, e, h], [42.2, e, h], [42.2, -6.4, R], [25.2, -6.4, R]], ti, M.TILE); slope(K, [[25.2, -6.4, R], [42.2, -6.4, R], [42.2, -12.8 - e, h], [30.1 + e, -12.8 - e, h]], ti, M.TILE);
  slope(K, [[20.3 - e, e, h], [25.2, -6.4, R], [25.2, -30.5, R], [20.3 - e, -34.9 - e, h]], ti, M.TILE); slope(K, [[30.1 + e, -12.8 - e, h], [25.2, -6.4, R], [25.2, -30.5, R], [30.1 + e, -36.6 - e, h]], ti, M.TILE); slope(K, [[20.3 - e, -34.9 - e, h], [30.1 + e, -36.6 - e, h], [25.2, -30.5, R]], ti, M.TILE);
  F(42.1, 0, 42.1, -12.8); K.tri(K.w(0, 0, H), K.w(12.8, 0, H), K.w(6.4, 0, R), K.n(0, 1, 0), c, M.PLA);
  F(0, 0, 1, 0); for (const u of [23.9, 28.7, 33.5, 38.3]) { const d = -.9, a = .75, y = 8.6, w = 10; K.box(u - a, u + a, d - 2.6, d, y - .5, w, t, M.PLA); K.glass(u, y + .2, 1.05, 1.1, d + .02, 0, u * .37 % 1, 2); K.prism([[u - a, w], [u + a, w], [u, w + .55]], [], d - .2, d, t); for (const s of [-1, 1]) slope(K, [[u + s * (a + .15), d + .15, w - .06], [u, d + .15, w + .62], [u, d - 3.5, w + .62], [u + s * (a + .15), d - 3, w - .06]], ti, M.TILE); }
  for (const [u, d] of [[27, -7.3], [36, -7.2], [24.4, -20], [26, -28]]) { K.box(u - .35, u + .35, d - .35, d + .35, R - 1, R + 1.1, hex(0x8a5a48), M.BRICK); K.box(u - .43, u + .43, d - .43, d + .43, R + 1.1, R + 1.22, so, M.STONE); }
  // nižší přístavek mezi dvorním křídlem a východním domem, jižní křídlo s pultovou střechou
  wall([16.4, -26.2], [16.4, -12.5], 6, {p: 3.6, y: [1.15]}); wall([20.3, -26.2], [16.4, -26.2], 6); wall([16.4, 0], [20.3, 0], 6, {p: 2.4, y: [1.15, 3.9]}); K.tri(K.w(0, 0, 6), K.w(3.9, 0, 6), K.w(3.9, 0, 7.35), K.n(0, 1, 0), c, M.PLA); slope(K, [[0, .2, 6.05], [3.9, .2, 7.4], [3.9, -26.3, 7.4], [0, -26.3, 6.05]], ti, M.TILE);
  wall([30.1, -29.8], [46.4, -32.4], 5.2, {p: 3, y: [1.1]}); wall([46.4, -32.4], [46.6, -39.5], 5.2); K.tri(K.w(0, 0, 5.2), K.w(7.1, 0, 5.2), K.w(7.1, 0, 7.9), K.n(0, 1, 0), c, M.PLA); wall([46.6, -39.5], [29.8, -36.6], 7.9); F(0, 0, 1, 0); slope(K, [[30.1, -29.5, 5.15], [46.5, -32.1, 5.15], [46.6, -39.6, 8], [29.8, -36.7, 8]], ti, M.TILE);
  // východní dům
  wall([0, 0], [16.3, 0], 5.6, {p: 2.6, door: [2], y: [1.15], trim: 1}); wall([16.3, -12.5], [0, -12.5], 5.6, {p: 3, y: [1.15]}); wall([0, -12.5], [0, 0], 5.6, {p: 2.9, y: [1.15], trim: 1}); wall([16.3, 0], [16.3, -12.5], 5.6); F(0, 0, 1, 0); hip(K, [-e, 16.3 + e, -12.5 - e, e], 5.55, 9.3, ti, M.TILE, 6.2);
}

// ---------- vjezdová brána výstaviště: sloupky po stranách průjezdu a odsunutá křídla za plotem
const G0 = 10.75, G1 = 16.6;
const GT = {A: [-954, 470], u: [.8575, .5145], box: [0, .01, 0, .01], at: [6, 15, 24], solid: [[G0, G0 + .5, -.25, .25], [G1 - .5, G1, -.25, .25]]};
function gate(K, z) {
  const [x, y] = GT.A, [a, b] = GT.u; K.frame(x, y, x + a, y + b, z);
  for (const u of [G0, G1 - .5]) { K.box(u, u + .5, -.25, .25, -1, 2.25, wh, M.PLA); K.box(u - .06, u + .56, -.31, .31, 2.25, 2.35, so, M.STONE); K.box(u - .03, u + .53, -.28, .28, -1, .35, so, M.STONE); }
  for (const [p, q] of [[G0 - 5, G0 - .1], [G1 + .1, G1 + 5]]) { for (const h of [.2, 1.65]) K.box(p, q, -.48, -.42, h, h + .07, dk, M.SHEET); for (let i = 0; i <= 24; i++) { const u = p + .03 + (q - p - .06) * i / 24; K.box(u - .018, u + .018, -.468, -.432, .27, 1.65, dk, M.SHEET, false); } K.box(p, p + .07, -.49, -.41, .05, 1.72, dk, M.SHEET); K.box(q - .07, q, -.49, -.41, .05, 1.72, dk, M.SHEET); }
  for (const u of [G0 + .25, G1 - .25]) K.lathe(u, 0, 2.35, [[.07, 0], [.12, .08], [.12, .28], [0, .36]], 8, wh, M.LAMP);
}

export default [[OB, shops], [BK, block], [DV, court], [GT, gate]];
