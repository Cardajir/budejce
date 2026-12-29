// Panská 11, 19 a 21, Zadní mlýn a dům se štítem v Mlýnské 2, hotel Klika u slepého ramene Malše.
// Uliční průčelí jsou podle fotografií, půdorys a výšky podle mapy a výškopisu; zadní strany, dvory, boky a okna Mlýnské 2 od třetí osy dál jsou odhad
import {M, hex, mix, arch, rect, face, slope, site, bands} from '../kit.js';

// ---------- společné: nátěr v ploše zdi, rám kolem otvoru, křídla oken v barvě domu
const flat = (K, a, b, d, h0, h1, c, k = 0) => K.quad(K.w(a, d, h0), K.w(b, d, h0), K.w(b, d, h1), K.w(a, d, h1), K.n(0, 1, 0), c, k);
const poly = (K, p, d, c, k = 0) => { for (let i = 2; i < p.length; i++) K.tri(K.w(p[0][0], d, p[0][1]), K.w(p[i - 1][0], d, p[i - 1][1]), K.w(p[i][0], d, p[i][1]), K.n(0, 1, 0), c, k); };
// otvor s nízkým obloukem
const seg = (u, y, w, h, r) => [[u - w / 2, y], [u + w / 2, y], ...[1, .55, 0, -.55, -1].map(t => [u + t * w / 2, y + h + r * (1 - t * t)])];
function ring(K, q, f, d, c, f0 = 0) {
  const o = e => q.r ? seg(q.u, q.y - e, q.w + e * 2, q.h - q.r + e * .75, q.r + e * .25) : rect(q.u, q.y - e, q.w + e * 2, q.h + e * 2), a = o(f0), b = o(f);
  a.forEach((p, i) => { const j = (i + 1) % a.length, w = x => K.w(x[0], d, x[1]); K.quad(w(a[i]), w(a[j]), w(b[j]), w(b[i]), K.n(0, 1, 0), c, 0); });
}
function sash(K, q, c, d = -.19, bars = 2) {
  const a = q.w / 2, b = q.h, s = (u0, u1, h0, h1) => flat(K, q.u + u0, q.u + u1, d, q.y + h0, q.y + h1, c, M.WOOD); s(-a, -a + .08, 0, b); s(a - .08, a, 0, b); s(-.05, .05, 0, b); s(-a, a, 0, .08); s(-a, a, b - .08, b);
  for (let i = 1; i <= bars; i++) s(-a, a, b * i / (bars + 1) - .02, b * i / (bars + 1) + .02);
}
const door = (K, q, c, d = -.3) => { flat(K, q.u - q.w / 2, q.u + q.w / 2, d, q.y - .1, q.y + q.h, c, M.WOOD); const dk = mix(c, [0, 0, 0], .35); for (const e of [-1, 1]) for (const [a, b] of [[.12, .4], [.47, .92]]) flat(K, q.u + e * q.w * .25 - q.w * .17, q.u + e * q.w * .25 + q.w * .17, d + .015, q.h * a, q.h * b, dk, M.WOOD); flat(K, q.u - .012, q.u + .012, d + .02, 0, q.h, dk); };
const plates = (K, u, h) => { flat(K, u - .33, u - .03, .03, h, h + .22, hex(0x9a2a2c), 8); flat(K, u + .03, u + .33, .03, h, h + .22, hex(0xc4c6c8), 8); };
const pipe = (K, u, d, h, c) => K.box(u - .05, u + .05, d - .05, d + .05, 0, h, c, M.SHEET, false);
// zadní zeď: okna jen přiložená k líci, zblízka na ně z ulice není vidět
const back = (K, l, H, q, c, h0 = -1.5, p = [[0, h0], [l, h0], [l, H], [0, H]]) => { K.prism(p, [], -.3, 0, c); q.forEach(([u, y], i) => K.glass(u, y, 1.05, 1.45, .012, 0, i * .377 % 1, 2)); };
// žlab, hřebenáč: tyč podél průčelí
const bar = (K, u0, u1, d, h, r, c, k) => K.box(u0, u1, d - r, d + r, h - r, h + r, c, k);
const keyst = (K, u, h, s, c, d = .09) => d < .07 ? poly(K, [[u - s * .36, h], [u + s * .36, h], [u + s * .55, h + s], [u - s * .55, h + s]], d, c) : K.prism([[u - s * .36, h], [u + s * .36, h], [u + s * .55, h + s], [u - s * .55, h + s]], [], 0, d, c);

const TI = hex(0x96553c), TD = hex(0x6d4a3a), IR = hex(0x2a2826), WD = hex(0x57402e), GL = hex(0x7d8084);

// ---------- Panská 11: přízemní dům s polovalbou a červeně malovanými rámy
const P11 = {A: [-168.4, 269.6], u: [.1358, -.9907], box: [0, 12.6, -11.7, .3], at: [0, 6, 12], solid: []};
function p11(K, z) {
  const F = site(K, P11, z), L = 12.52, D = 11.6, c = hex(0xc8bb9d), r = hex(0x8c4238), wh = hex(0xc6c6c0), O = {c, k: 0, dp: -.24};
  const q = [[1.25, .85, .85, 1.12], [3.4, .85, 1.05, 1.15], [5.75, 1.25, .42, .52], [9.5, .85, 1, 1.18], [11.55, .85, 1, 1.18], [5.05, 3.5, .9, 1.02], [7.3, 3.5, .9, 1.02], [9.65, 3.65, .36, .5]].map(([u, y, w, h]) => ({u, y, w, h, t: 5, m: 0})), dv = {u: 7.4, y: 0, w: 1, h: 2};
  F(0, 0, L, 0); K.prism([[0, -1.5], [L, -1.5], [L, 3.05], [L - 3, 4.82], [2.6, 4.85], [0, 3.1]], [...q, dv].map(a => rect(a.u, a.y, a.w, a.h)), -.35, 0, c, 0, c);
  q.forEach((a, i) => { K.glass(a.u, a.y - .02, a.w + .04, a.h + .04, -.16, 5, (i * .37 + .1) % 1, 0); if (a.w > .6) sash(K, a, wh, -.1); else ring(K, {...a, u: a.u}, 0, -.1, wh, -.07);
    // malovaný rám: pás, nahoře závity, dole prohnutá konzolka se střapcem
    const s = a.w > .6 ? 1 : .62, b = a.w / 2 + .17 * s, t = a.y + a.h, m = p => p.map(([x, y]) => [a.u + x, y]); ring(K, a, .17 * s, .012, r); if (a.w > .6) ring(K, a, .05, .02, wh);
    const y0 = a.y - .17 * s; poly(K, m([[0, y0], [-b, y0], [-b * .9, y0 - .12 * s], [-b * .5, y0 - .19 * s], [-.12 * s, y0 - .1 * s], [0, y0 - .2 * s]]), .012, r); poly(K, m([[0, y0], [b, y0], [b * .9, y0 - .12 * s], [b * .5, y0 - .19 * s], [.12 * s, y0 - .1 * s], [0, y0 - .2 * s]]), .012, r); poly(K, m([[0, y0 - .2 * s], [-.06 * s, y0 - .3 * s], [0, y0 - .42 * s], [.06 * s, y0 - .3 * s]]), .012, r);
    if (i == 5 || i == 6) return; const y1 = t + .17 * s; if (i == 7) { flat(K, a.u - .11, a.u + .11, .012, y1, y1 + .16, r); return; }
    for (const e of [-1, 1]) poly(K, m([[e * b * .22, y1], [e * b, y1], [e * b * .88, y1 + .05 * s], [e * b * .62, y1 + .2 * s], [e * b * .4, y1 + .25 * s], [e * b * .22, y1 + .12 * s]]), .012, r); for (const e of [-1, 1]) poly(K, m([[e * b * .4 - .05 * s, y1 + .1 * s], [e * b * .4 + .05 * s, y1 + .1 * s], [e * b * .4 + .05 * s, y1 + .19 * s], [e * b * .4 - .05 * s, y1 + .19 * s]]), .016, c); });
  for (const [a, b] of [[0, 6.72], [8.08, L]]) K.box(a, b, 0, .03, -1.2, .42, r, 0, false); flat(K, 0, L, .012, 2.76, 3.04, r); K.box(6.75, 6.9, 0, .05, 0, 2.2, c, 0, false); K.box(7.9, 8.05, 0, .05, 0, 2.2, c, 0, false); K.box(6.75, 8.05, 0, .05, 2, 2.2, c, 0, false);
  K.glass(7.4, 0, 1.04, 2.04, -.3, 3, .5, 0); door(K, dv, hex(0x6e4a30), -.27); plates(K, 7.35, 2.42); K.box(6.05, 6.45, 0, .08, .5, 1.05, GL, 8);
  for (const u of [2.9, 6.45]) { K.box(u - .02, u + .02, 0, .55, 3.6, 3.64, IR, 8); }
  F(L, 0, L, -D); face(K, D, 3.05, [], O); F(0, -D, 0, 0); face(K, D, 3.1, [], O); F(L, -D, 0, -D); back(K, L, 0, [2.5, 6, 9.5].map(u => [u, .9]), c, 0, [[0, -1.5], [L, -1.5], [L, 3.1], [L - 5.8, 7], [0, 3.05]]);
  F(0, 0, L, 0); const l = u => 3.15 + .672 * u, g = u => 3.1 + .587 * (L - u);
  slope(K, [[-.12, .12, l(-.12)], [2.43, .12, l(2.43)], [2.02, .42, 4.48], [5.8, -2.2, 7.05], [5.8, -D - .2, 7.05], [-.12, -D - .2, l(-.12)]], TI, M.TILE); slope(K, [[L + .12, .12, g(L + .12)], [L + .12, -D - .2, g(L + .12)], [5.8, -D - .2, 7.05], [5.8, -2.2, 7.05], [10.2, .42, 4.48], [9.72, .12, g(9.72)]], TI, M.TILE); slope(K, [[2.02, .42, 4.48], [10.2, .42, 4.48], [5.8, -2.2, 7.05]], TI, M.TILE);
  K.box(2.05, 10.17, 0, .42, 4.4, 4.46, WD, M.WOOD); bar(K, 1.95, 10.3, .5, 4.44, .07, GL, M.SHEET); for (const [a, b] of [[[2.02, .42, 4.5], [5.8, -2.2, 7.08]], [[10.2, .42, 4.5], [5.8, -2.2, 7.08]], [[5.8, -2.2, 7.08], [5.8, -D, 7.08]]]) K.limb(a, b, .09, .09, TI, M.TILE, 4); pipe(K, L - .1, .1, 2.9, GL); K.box(L - .3, L + .02, 0, .26, 2.55, 2.95, GL, M.SHEET);
  for (const u of [2.9, 9]) K.box(u - .35, u + .35, -6.3, -5.6, 4.4, 7.6, c); K.box(5.79, 5.81, -4, -3.98, 7, 9, IR, 8, false);
}

// ---------- Panská 19: žlutý dům s rovnou atikou a třemi vázami, vrata vpravo
const P19 = {A: [-164, 231.5], u: [.0905, -.9959], box: [0, 8.9, -12, .3], at: [0, 4, 8], solid: []};
function p19(K, z) {
  const F = site(K, P19, z), L = 8.84, D = 11.9, H = 9.6, c = hex(0xcac193), w = hex(0xc9cac3), br = hex(0x4d2f25), sh = hex(0x5e3a2d), us = [1.15, 3.2, 5.4, 7.6];
  const q = [...us.slice(0, 3).map(u => ({u, y: .95, w: 1.05, h: 1.45})), ...us.map(u => ({u, y: 4, w: 1.05, h: 1.42})), ...us.slice(1, 3).map(u => ({u, y: 7.05, w: .9, h: .95, t: 3}))].map(a => ({t: 5, m: 0, ...a})), v = {u: 7.45, y: 0, w: 1.95, h: 2.7, r: .55, t: 3, m: 0};
  F(0, 0, L, 0); face(K, L, H, [...q, v], {c, k: 0, dp: -.3});
  for (const [a, b] of [[0, .32], [L - .32, L]]) K.box(a, b, 0, .035, .5, H, w, 0, false); for (const [a, b] of [[3.12, 3.45], [6.1, 6.5], [9, H]]) K.box(.32, L - .32, 0, .03, a, b, w, 0, false);
  q.forEach((a, i) => { ring(K, a, .2, .02, w, .13); keyst(K, a.u, a.y + a.h + .1, .16, w, .05); if (a.t == 5) sash(K, a, br); else for (const e of [-1, 1]) if (i != 7 || e < 0) { flat(K, a.u + (e < 0 ? -.45 : .02), a.u + (e < 0 ? -.02 : .45), -.12, a.y, a.y + a.h, sh, M.WOOD); for (let j = 1; j < 7; j++) flat(K, a.u + (e < 0 ? -.4 : .07), a.u + (e < 0 ? -.07 : .4), -.11, a.y + j * .135, a.y + j * .135 + .03, br, M.WOOD); } });
  for (const u of [us[0], us[3]]) { ring(K, {u, y: 7.05, w: .9, h: .95}, .2, .02, w, .13); keyst(K, u, 8.1, .16, w, .05); }
  ring(K, {...v, y: -.6, h: 3.3}, .16, .02, w, .08); keyst(K, v.u, 2.8, .2, w, .06); K.prism(arch(v.u, -.1, v.w, v.h - v.r + .1, v.r, 10), [], -.3, -.18, hex(0x3b2822), M.WOOD); for (const e of [-1, 1]) for (const [a, b] of [[.25, .95], [1.1, 2.05]]) flat(K, v.u + e * .48 - .34, v.u + e * .48 + .34, -.165, a, b, hex(0x2e1f1b), M.WOOD);
  K.box(0, v.u - v.w / 2 - .02, 0, .04, -1.2, .5, hex(0x74362f), 0, false); K.box(v.u + v.w / 2 + .02, L, 0, .04, -1.2, .5, hex(0x74362f), 0, false); plates(K, 7.2, 3.1 - .26); K.box(6.05, 6.35, 0, .05, .75, 1.1, GL, 8, false);
  K.box(-.02, L + .02, -.45, .16, H, H + .09, TD, M.TILE); K.box(0, L, -.5, -.31, 7.4, H, c); for (const u of [.3, L / 2, L - .3]) { K.box(u - .24, u + .24, -.36, .1, H + .06, H + .36, w, M.STONE); K.lathe(u, -.13, H + .36, [[.2, 0], [.09, .12], [.13, .22], [.28, .55], [.29, .8], [0, .84]], 7, hex(0x9ba596), M.STONE); }
  F(L, 0, L, -D); face(K, D, 7.6, [], {c: w, k: 0}); F(0, -D, 0, 0); face(K, D, 7.6, [], {c: w, k: 0}); F(L, -D, 0, -D); back(K, L, 0, us.map(u => [u, 4]), w, 0, [[0, -1.5], [L, -1.5], [L, 7.6], [L / 2, 9.7], [0, 7.6]]);
  F(0, 0, L, 0); const s = hex(0x5b5c60); for (const e of [-1, 1]) slope(K, [[L / 2 - e * 4.5, -.4, 7.55], [L / 2 - e * 4.5, -D - .25, 7.55], [L / 2, -D - .25, 9.75], [L / 2, -.4, 9.75]], s, M.SLATE); K.box(2.1, 2.8, -7, -6.3, 8, 10.3, w);
}

// ---------- Panská 21: modrošedá zeď, žluté šambrány a nárožní pásy, vysoká atika
const P21 = {A: [-163.2, 222.7], u: [.0798, -.9968], box: [0, 7.7, -12.8, .3], at: [0, 4, 7], solid: []};
function p21(K, z) {
  const F = site(K, P21, z), L = 7.52, D = 12.6, H = 8.95, c = hex(0xa4b0ba), y = hex(0xc4ae74), br = hex(0x5c2c2b), gr = hex(0x8b8578), us = [1.7, 3.65, 5.75];
  const q = [...us.slice(0, 2).map(u => ({u, y: 1.1, w: .95, h: 1.35})), ...us.map(u => ({u, y: 3.95, w: 1.02, h: 1.5})), ...us.map(u => ({u, y: 6.95, w: .85, h: .98}))].map(a => ({t: 5, m: 0, ...a})), v = {u: 5.75, y: 0, w: 1.3, h: 2.4, t: 3, m: 0};
  F(0, 0, L, 0); face(K, L, H, [...q, v], {c, k: 0, dp: -.3, rev: y}); for (const [a, b] of [[0, .72], [L - .72, L]]) { K.box(a, b, 0, .05, .75, 6.1, y, 0, false); K.box(a, b, 0, .05, 6.4, 8.15, y, 0, false); K.box(a, b, 0, .05, 8.2, 8.5, y, 0, false); }
  K.box(.72, L - .72, 0, .045, 3.02, 3.4, y, 0, false); K.box(.72, L - .72, 0, .09, 3.4, 3.46, gr); bands(K, 0, L, [[6.08, 6.22, .08], [6.22, 6.34, .16], [6.34, 6.38, .2]], y);
  q.forEach((a, i) => { sash(K, a, br); const f = i < 2 ? .15 : .2; ring(K, a, f, .05, y); K.box(a.u - a.w / 2 - .26, a.u + a.w / 2 + .26, 0, .13, a.y - f - .06, a.y - f + .05, y); const t = a.y + a.h + f;
    if (i < 2) K.box(a.u - .68, a.u + .68, 0, .14, t, t + .08, gr); else if (i < 5) { K.box(a.u - .7, a.u + .7, 0, .1, t, t + .14, y); K.box(a.u - .82, a.u + .82, 0, .24, t + .14, t + .22, y); slope(K, [[a.u - .82, .24, t + .22], [a.u + .82, .24, t + .22], [a.u + .6, .01, t + .42], [a.u - .6, .01, t + .42]], gr, M.STONE); }
    else { for (const e of [-1, 1]) { K.box(a.u + e * .36 - .28, a.u + e * .36 + .28, 0, .04, 8.3, 8.5, y, 0, false); K.box(a.u + e * .42 - .24, a.u + e * .42 + .24, 0, .04, 6.45, 6.64, y, 0, false); } ring(K, {u: a.u, y: 6.49, w: .1, h: .11}, .05, .04, y); } });
  bands(K, 0, L, [[8.58, 8.68, .06], [8.68, 8.8, .13], [8.8, H, .22]], y); K.box(-.26, L + .26, -.45, .32, H, H + .09, TD, M.TILE); K.box(0, L, -.5, -.31, 7, H, y);
  ring(K, {...v, y: -.6, h: 3}, .22, .05, y); K.box(v.u - .98, v.u + .98, 0, .16, 2.62, 2.72, gr); door(K, v, hex(0x452a24), -.17); K.box(0, v.u - .66, 0, .05, -1.2, .75, gr, M.STONE, false); K.box(v.u + .66, L, 0, .05, -1.2, .75, gr, M.STONE, false);
  plates(K, 5.65, 2.76); K.box(2.95, 4.55, .05, .11, 2.72, 3.22, hex(0x8f8168), M.WOOD); K.box(4.42, 4.86, 0, .08, .85, 1.65, IR, 8); flat(K, 4.46, 4.82, .09, .9, 1.6, hex(0x7d2a5a), 8);
  // kovaný vývěsní štít
  K.box(5.58, 5.62, 0, .05, 3.15, 4.05, IR, 8, false); K.box(5.58, 5.62, .05, 1.1, 3.72, 3.75, IR, 8); for (const [a, b] of [[[.05, 3.2], [.95, 3.72]], [[.05, 3.95], [.95, 3.75]], [[.5, 3.45], [.5, 4.05]], [[.3, 3.3], [.8, 4]], [[.8, 3.3], [.3, 4]]]) K.limb([5.6, ...a], [5.6, ...b], .01, .01, IR, 8, 4);
  for (const [u, e] of [[.05, 1], [L - .12, -1]]) { K.lathe(u, .2, 6.45, [[.06, 0], [.17, .18], [.17, .55], [0, .55]], 7, GL, M.SHEET); if (e < 0) pipe(K, u, .2, 6.5, hex(0x4b4644)); }
  F(L, 0, L, -D); face(K, D, 7, [], {c: y, k: 0}); F(0, -D, 0, 0); face(K, D, 7, [], {c: y, k: 0}); F(L, -D, 0, -D); back(K, L, 0, us.map(u => [u, 4]), c, 0, [[0, -1.5], [L, -1.5], [L, 7], [L / 2, 8.9], [0, 7]]);
  F(0, 0, L, 0); const s = hex(0x5b5c60); for (const e of [-1, 1]) slope(K, [[L / 2 - e * 3.85, -.4, 6.95], [L / 2 - e * 3.85, -D - .25, 6.95], [L / 2, -D - .25, 8.92], [L / 2, -.4, 8.92]], s, M.SLATE); K.box(5.2, 5.9, -6, -5.3, 7.4, 9.7, y);
}

// ---------- Mlýnská 2: Zadní mlýn s dlouhým průčelím do ulice, na severním konci dům se štítem 1803
const ML = {A: [-192.4, 273.2], u: [.5101, .8601], box: [-10, 40.2, -8.6, 1], at: [-8, 0, 8, 16, 24, 32, 38], solid: [[-19.6, -9.5, .75, 1.6], [39.7, 40.1, -11, -9]]};
function mill(K, z) {
  const F = site(K, ML, z), g = hex(0xa0ab95), dg = hex(0x60796a), pl = hex(0x857a70), br = hex(0x4e2424), y = hex(0xb49a68), cr = hex(0xc8bfa3), W = {c: g, k: 0, dp: -.38}, E = 7.35, R = 12.1;
  const eave = (l, c = dg) => { K.box(0, l, 0, .12, E - .62, E - .45, c); K.box(0, l, 0, .24, E - .45, E - .25, c); K.box(0, l, 0, .38, E - .25, E - .05, c); bar(K, 0, l, .46, E, .075, GL, M.SHEET); };
  // jižní díl s vchodem
  { const l = F(-9.1, .9, 0, 0), q = [...[2.55, 4.8, 7.05].map(u => ({u, y: 4.65, w: 1, h: 1.5})), {u: 4.4, y: 1.45, w: .95, h: 1.4}].map(a => ({t: 5, m: 0, ...a})), v = {u: 6.8, y: .1, w: 1.45, h: 2.4, t: 3, m: 0};
    face(K, l, E, [...q, v], W); for (const a of q) { ring(K, a, .2, .015, dg); sash(K, a, br, -.26); } ring(K, {...v, y: -.6, h: 3.1}, .2, .015, dg); door(K, v, hex(0x4a2020), -.27); flat(K, 0, l - .5, .015, 3.45, 3.78, dg); for (const [a, b] of [[0, .22], [l - .5, l]]) flat(K, a, b, .018, .72, E - .6, dg);
    K.box(0, 5.98, 0, .06, -1.4, .7, pl, M.STONE, false); K.box(7.62, l, 0, .06, -1.4, .7, pl, M.STONE, false); K.box(.45, 1.35, 0, .04, .95, 2.2, GL, 8, false); K.box(8, 8.4, 0, .05, .75, 1.4, GL, 8, false); plates(K, 6.7, 2.78); eave(l); pipe(K, l - .05, .12, E - .5, GL); K.box(.02, .08, .1, .75, 2.6, 3.5, hex(0xb6a238), 8); }
  // dlouhé průčelí: dole zamřížovaná okna, nad nimi slepá pole
  { const l = F(0, 0, 31, 0), us = Array.from({length: 9}, (_, i) => 2.4 + i * 3.4), lo = us.map(u => ({u, y: .95, w: 1.15, h: 1.55, r: .18, t: 5, m: 2})), up = us.map(u => ({u, y: 4.95, w: 1.15, h: 1.5, r: .18, t: 5, m: 2})); K.prism([[0, -1.5], [l, -1.5], [l, E], [0, E]], [...lo, ...up].map(a => seg(a.u, a.y, a.w, a.h - a.r, a.r)), W.dp, 0, g, 0, g); [...lo, ...up].forEach((a, i) => K.glass(a.u, a.y - .02, a.w + .04, a.h + .04, -.28, 5, (i * .377 + .2) % 1, 2));
    for (const a of [...lo, ...up]) ring(K, a, .2, .015, dg); for (const a of lo) { for (const i of [-1.4, 0, 1.4]) flat(K, a.u + i * .24 - .012, a.u + i * .24 + .012, -.06, a.y, a.y + 1.4 + (i ? 0 : .13), IR, 8); for (const h of [.35, 1.05]) flat(K, a.u - .6, a.u + .6, -.055, a.y + h, a.y + h + .03, IR, 8); } for (const u of us) ring(K, {u, y: 3.98, w: 1.15, h: .6, r: .18}, .17, .015, dg);
    flat(K, 0, l, .013, 3.36, 3.66, dg); flat(K, 0, .3, .016, .7, E - .6, dg); K.box(0, l, 0, .06, -1.4, .7, pl, M.STONE, false); eave(l); }
  F(-9.5, -12.5, -9.1, .9); back(K, 13.4, E, [3, 6.7, 10.4].flatMap(u => [[u, 1], [u, 4.7]]), g); F(21.4, -12.5, -9.5, -12.5); { const l = 30.9; back(K, l, E, Array.from({length: 8}, (_, i) => [2.6 + i * 3.7, 4.7]), g, -3); K.box(0, l, 0, .3, E - .3, E, dg); } F(21.4, 0, 21.4, -12.5); K.prism([[0, 4], [12.5, 4], [12.5, E], [6, R], [0, E]], [], -.3, 0, g); K.quad(K.w(9, 0, -3), K.w(12.5, 0, -3), K.w(12.5, 0, 4), K.w(9, 0, 4), K.n(0, 1, 0), g); F(40, -9, 21.4, -9); back(K, 18.6, E + .2, [[2.5, 4.9], [6.5, 4.9]], mix(g, y, .5), -3);
  // střechy: vyšší jižní díl s valbou, nižší severní díl
  F(0, 0, 40, 0); const e = E, p = [-3.6, -6, R];
  slope(K, [[-9.6, 1.35, e], [0, .42, e], p], TD, M.TILE); slope(K, [[0, .42, e], [21.55, .42, e], [21.55, -6, R], p], TD, M.TILE); slope(K, [[-9.6, 1.35, e], p, [-10, -12.9, e]], TI, M.TILE); slope(K, [[-10, -12.9, e], [21.55, -12.9, e], [21.55, -6, R], p], TI, M.TILE);
  slope(K, [[21.4, .42, e], [39.75, .42, e], [39.75, -4.5, 11.1], [21.4, -4.5, 11.1]], TD, M.TILE); slope(K, [[21.4, -9.4, e], [39.75, -9.4, e], [39.75, -4.5, 11.1], [21.4, -4.5, 11.1]], TI, M.TILE); bar(K, -3.6, 21.5, -6, R, .1, TD, M.TILE); bar(K, 21.5, 39.7, -4.5, 11.1, .1, TD, M.TILE);
  for (const u of [-.6, 5.6, 17]) { K.box(u - 1.5, u + 1.5, -4.6, -1.1, 8, 9.85, g); for (const f of [-.7, .7]) K.glass(u + f, 8.75, 1, .85, -1.08, 5, .4 + f * .3, 1); slope(K, [[u - 1.75, -.7, 9.8], [u + 1.75, -.7, 9.8], [u + 1.75, -5.5, 11.75], [u - 1.75, -5.5, 11.75]], TD, M.TILE); }
  for (const u of [25.4, 32.4, 36.6]) { K.box(u - .75, u + .75, -3, -1, 8, 9.5, TD, M.WOOD); K.glass(u, 8.7, .95, .75, -.98, 5, u * .1 % 1, 1); K.prism([[u - .75, 9.5], [u + .75, 9.5], [u, 10.3]], [], -1.2, -1, TD, M.WOOD); for (const f of [-1, 1]) slope(K, [[u + f * .95, -.8, 9.32], [u, -.8, 10.38], [u, -3.7, 10.38], [u + f * .95, -2.3, 9.32]], TD, M.TILE); }
  // --- okrový dům: strana do ulice
  const G = .45, Y = {c: y, k: 0, dp: -.3, rev: cr}, sill = hex(0x59352e), J = G + 7.35, side = (l, us, n) => {
    const up = us.map(u => ({u, y: G + 4.3, w: 1.15, h: 1.75, t: 5, m: 0})), lo = us.filter((_, i) => !n || i != 1).map(u => ({u, y: G + .9, w: 1.15, h: 1.6, t: 5, m: 0})), v = {u: us[1], y: G - .05, w: 1.3, h: 2.25, t: 3, m: 0}; face(K, l, J, [...up, ...lo, ...(n ? [v] : [])], Y);
    for (const [a, b] of [[0, .72], [l - .72, l]]) { K.box(a, b, 0, .05, G + 3.6, G + 6.75, cr, 0, false); for (let i = 0; i < 7; i++) n ? K.box(a, b, 0, .07, G + .62 + i * .37, G + .95 + i * .37, cr, 0, false) : flat(K, a, b, .07, G + .62 + i * .37, G + .95 + i * .37, cr); }
    K.box(0, l, 0, .1, G + 3.24, G + 3.55, cr); K.box(0, l, 0, .1, G + 6.78, G + 6.95, cr); K.box(-.12, l + .12, 0, .22, G + 6.95, G + 7.12, cr); K.box(-.25, l + .25, 0, .36, G + 7.12, J, cr); slope(K, [[-.32, .46, J], [l + .32, .46, J], [l + .32, 0, J + .2], [-.32, 0, J + .2]], TI, M.TILE);
    for (const a of up) { sash(K, a, br); ring(K, a, .22, .05, cr); K.box(a.u - .86, a.u + .86, 0, .1, a.y + 2.05, a.y + 2.35, cr); K.box(a.u - .92, a.u + .92, 0, .2, a.y + 2.35, a.y + 2.45, cr); K.box(a.u - .92, a.u + .92, 0, .2, a.y - .3, a.y - .2, sill, 8); for (const f of [-1, 1]) K.box(a.u + f * .5 - .32, a.u + f * .5 + .32, 0, .05, a.y - .8, a.y - .42, cr, 0, false); ring(K, {u: a.u, y: a.y - .69, w: .15, h: .17}, .06, .05, cr); }
    for (const a of lo) { sash(K, a, br); ring(K, a, .22, .05, cr); keyst(K, a.u, a.y + 1.62, .42, cr, .13); K.box(a.u - .85, a.u + .85, 0, .14, a.y - .3, a.y - .2, sill, 8); for (let i = -2; i <= 2; i++) flat(K, a.u + i * .22 - .01, a.u + i * .22 + .01, -.05, a.y, a.y + a.h, IR, 8); for (const h of [.4, 1.2]) flat(K, a.u - .57, a.u + .57, -.045, a.y + h, a.y + h + .025, IR, 8); }
    if (!n) return; const w = hex(0x71432a); ring(K, {...v, y: v.y - .6, h: v.h + .6}, .14, .05, cr); keyst(K, v.u, v.y + v.h + .02, .45, cr, .13); door(K, v, hex(0x4a2e22), -.17); K.box(v.u - .65, v.u + .65, -.1, .02, v.y + v.h - .5, v.y + v.h, hex(0x4c2422), M.WOOD); for (const f of [-1, 1]) { K.box(v.u + f * 1.05 - .33, v.u + f * 1.05 + .33, .05, .11, v.y + .1, v.y + v.h, w, M.WOOD); flat(K, v.u + f * 1.05 - .2, v.u + f * 1.05 + .2, .12, v.y + 1.25, v.y + 2, n && f < 0 ? cr : IR, 8); } };
  F(31, 0, 40, 0); side(9, [2, 4.6, 7.1], 0); K.box(0, 9, 0, .07, -1.4, G + .6, pl, M.STONE, false);
  // štít: atika, voluty a trojúhelník s letopočtem
  F(40, 0, 40, -9); side(9, [2, 4.5, 7], 1); for (const [a, b] of [[0, 3.8], [5.2, 9]]) K.box(a, b, 0, .07, -1.4, G + .6, pl, M.STONE, false);
  { const m = 4.5, h = [[3.72, 8.3], [3.76, 8.75], [3.58, 9.08], [3.28, 9.2], [2.95, 9.14], [2.5, 9.02], [2.1, 9.04], [1.75, 9.22], [1.5, 9.62], [1.62, 9.72]], P = [[m - 4.1, G + 7.3], [m + 4.1, G + 7.3], [m + 4.1, G + 8.3], ...h.map(([a, b]) => [m + a, G + b]), [m, G + 11.3], ...h.map(([a, b]) => [m - a, G + b]).reverse(), [m - 4.1, G + 8.3]], wn = {u: m, y: G + 8.32, w: .78, h: .95, t: 5, m: 0};
    K.prism(P, [rect(m, wn.y, wn.w, wn.h)], -.34, -.02, y, 0, cr, true); K.glass(m, wn.y - .02, .82, 1, -.25, 5, .3, 0); sash(K, wn, br, -.2); ring(K, wn, .2, .04, cr); keyst(K, m, wn.y + .97, .32, cr, .1);
    for (const a of [.4, m - .82, m + .42, 8.2]) K.box(a, a + .4, -.02, .04, G + 7.45, G + 8.1, cr, 0, false); K.box(m - 4.2, m + 4.2, -.4, .1, G + 8.1, G + 8.3, cr);
    // lem volut, spirála a trojúhelníková pole
    for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) { const [a, b] = h[i], [c, d] = h[i + 1]; K.quad(K.w(m + s * a, .02, G + b), K.w(m + s * c, .02, G + d), K.w(m + s * (c - (i < 4 ? .12 : .02)), .02, G + d - .17), K.w(m + s * (a - (i < 4 ? .12 : .02)), .02, G + b - (i ? .17 : 0)), K.n(0, 1, 0), cr); const n = Math.hypot(c - a, d - b); if (n > .2) K.quad(K.w(m + s * a, -.38, G + b + .01), K.w(m + s * c, -.38, G + d + .01), K.w(m + s * c, .03, G + d + .01), K.w(m + s * a, .03, G + b + .01), K.n(s * (b < d ? .5 : .1), 0, .85), cr); }
      const o = Array.from({length: 10}, (_, i) => [m + s * 3.28 + Math.cos(i / 5 * Math.PI) * .2, G + 8.76 + Math.sin(i / 5 * Math.PI) * .2]); K.prism(o, [], 0, .06, cr); poly(K, [[m + s * 2.7, G + 8.45], [m + s * .85, G + 8.45], [m + s * .85, G + 9.3], [m + s * 1.6, G + 8.75]], .01, cr);
      K.prism([[m + s * 1.75, G + 9.62], [m + s * 1.75, G + 9.8], [m, G + 11.48], [m, G + 11.3]], [], -.42, .14, TI, M.TILE); }
    K.box(m - 1.62, m + 1.62, -.02, .09, G + 9.62, G + 9.76, cr); poly(K, [[m - 1.15, G + 9.92], [m + 1.15, G + 9.92], [m, G + 11]], .01, cr);
    const S = [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0, 1, 0], [0, 1, 1, 1], [0, .5, 1, .5]], n = [[.5, 0, .5, 1]], dk = mix(cr, [0, 0, 0], .4), dg3 = [S[1], S[2], S[3], S[4]]; [n, S, S.slice(0, 4), dg3].forEach((q, i) => { const x = m - .36 + i * .2; for (const [a, b, c, d] of q) flat(K, x + a * .11 - .012, x + c * .11 + .012, .02, G + 10.05 + b * .24 - .012, G + 10.05 + d * .24 + .012, dk); }); }
  // zídka s brankou u potoka a zeď se stříškou na jižním konci
  K.box(9, 10.9, -.3, -.02, -2.5, G + 2.35, cr); K.box(9, 11, -.5, .15, G + 2.35, G + 2.5, TI, M.TILE); flat(K, 9.3, 10.2, .01, G, G + 2, hex(0x71432a), M.WOOD);
  { const l = F(-19.6, 1.95, -9.15, 1.2); K.box(0, l, -.4, 0, -1.4, 2.6, g); K.box(0, l, 0, .05, -1.4, .55, pl, M.STONE, false); for (const s of [0, 1]) slope(K, [[-.1, s ? -.6 : .2, 2.55], [l, s ? -.6 : .2, 2.55], [l, -.2, 2.85], [-.1, -.2, 2.85]], TI, M.TILE); flat(K, l - 2.4, l - 2.1, .015, .55, 2.5, dg); ring(K, {u: l - 1.1, y: 0, w: 1.05, h: 2.15, r: .3}, .1, .06, dg); K.prism(seg(l - 1.1, 0, 1.05, 1.85, .3), [], 0, .058, hex(0x5e3527), M.WOOD); for (const u of [l - 3.9, l - 5.4]) ring(K, {u, y: .95, w: .5, h: 1}, .13, .015, dg); }
}

// ---------- hotel Klika: bílá zeď se dvěma osami oken k rameni Malše, vlevo přízemí s terasou
const KL = {A: [-198.1, 145.4], u: [-.1825, -.9832], box: [-9.5, 9, -5.4, 3.8], at: [0, 5, 9], solid: []};
function klika(K, z) {
  const F = site(K, KL, z), L = 9.86, D = 6.5, E = 6.35, w = hex(0xcbcccb), r2 = hex(0x4b4238), br = hex(0x54352c), O = {c: w, k: 0, dp: -.32};
  F(0, 0, L, 0); { const q = [{u: 4.7, y: 4.4, w: 1.05, h: 1.45}, {u: 7.85, y: 4.4, w: .95, h: 1.4}, {u: 4.6, y: 1.1, w: 1.15, h: 1.4}, {u: 7.95, y: 1.1, w: 1.05, h: 1.35}].map(a => ({t: 5, m: 0, ...a})); face(K, L, E, q, O);
    q.forEach((a, i) => { sash(K, a, i < 2 ? br : hex(0x4a3224), -.2, i < 2 ? 2 : 1); if (i < 2) return; // kosočtverečná mříž v ocelovém rámu
      ring(K, a, .05, .02, IR, -.02); const n = 5, X = a.w / n, Yh = a.h / n; for (let j = -n + 1; j < n; j++) for (const s of [-1, 1]) { const i0 = Math.max(0, j), i1 = Math.min(n, n + j), x = t => a.u + s * (t * X - a.w / 2), h = t => a.y + (t - j) * Yh; K.quad(K.w(x(i0), -.03, h(i0) - .012), K.w(x(i1), -.03, h(i1) - .012), K.w(x(i1), -.03, h(i1) + .012), K.w(x(i0), -.03, h(i0) + .012), K.n(0, 1, 0), IR, 8); } K.box(a.u - .62, a.u + .62, 0, .07, a.y - .08, a.y - .03, IR, 8, false); });
    K.box(0, L, 0, .03, -1.4, .42, hex(0xbcbfc1), 0, false); for (const u of [.65, 1.35]) ring(K, {u, y: .5, w: .46, h: .75}, .02, .012, GL); flat(K, 6.05, 6.45, .012, 2.1, 2.5, GL, 8); for (let i = 0; i < 5; i++) K.box(6.07, 6.43, .012, .05, 2.14 + i * .07, 2.17 + i * .07, w, 0, false);
    K.box(0, L, 0, .1, E - .42, E - .28, w); K.box(0, L, 0, .22, E - .28, E - .12, w); K.box(-.05, L, 0, .34, E - .12, E, w); bar(K, -.15, L, .45, E + .02, .08, IR, M.SHEET); pipe(K, .1, .14, E - .1, hex(0x5a4a42)); }
  const T = 11.9; F(L, 0, L, -D); K.prism([[0, -1.5], [D, -1.5], [D, 11], [5.6, T], [0, E]], [], -.3, 0, w); F(0, -D, 0, 0); K.prism([[0, -1.5], [D, -1.5], [D, E], [.9, T], [0, 11]], [rect(3, 6.6, .7, .9)], -.3, 0, w); K.glass(3, 6.58, .74, .94, -.2, 5, .3, 2); F(L, -D, 0, -D); face(K, L, 11, [], O);
  F(0, 0, L, 0); const s = (T + .05 - E) / 5.95; slope(K, [[-.15, .4, E - .02], [L + .05, .4, E - .02], [L + .05, -5.6, T + .05], [-.15, -5.6, T + .05]], r2, M.TILE); slope(K, [[-.15, -5.6, T + .05], [L + .05, -5.6, T + .05], [L + .05, -D - .1, 11], [-.15, -D - .1, 11]], r2, M.TILE); bar(K, -.15, L, -5.6, T + .06, .09, r2, M.TILE);
  // střešní okna
  for (const u of [4.7, 6.4]) { const p = (x, d, e) => [u + x, d, E - .02 + (.4 - d) * (T + .07 - E) / 6 + e], c = [[-.42, -1.5], [.42, -1.5], [.42, -2.5], [-.42, -2.5]]; slope(K, c.map(([x, d]) => p(x, d, .08)), GL, 8); slope(K, c.map(([x, d]) => p(x * .8, d < -2 ? d + .1 : d - .1, .1)), hex(0x2f3a44), 8); }
  // přízemí s terasou, za ním vyšší křídlo
  F(-9.75, 3.9, 0, 3.9); face(K, 9.75, 3.1, [1.6, 4, 6.4].map(u => ({u, y: .9, w: 1.1, h: 1.4, t: 5})).concat({u: 8.6, y: 0, w: 1.1, h: 2.1, t: 2}), O); K.box(-.05, 9.8, -.3, .1, 3.1, 3.25, w); F(0, 3.9, 0, 0); face(K, 3.9, 3.1, [], O); F(-9.75, -6, -9.75, 3.9); face(K, 9.9, 3.1, [], O); F(0, 0, L, 0); K.box(-9.7, -.02, -6, 3.62, 2.8, 2.95, hex(0xa9a49a));
  F(-9.75, .3, -6.6, .3); face(K, 3.15, 6.7, [{u: 1.55, y: 4, w: 1, h: 1.4, t: 5}], O); F(-6.6, .3, -6.6, -7); K.prism([[0, 2.9], [7.3, 2.9], [7.3, 8.6], [5.3, 10.5], [0, 6.7]], [], -.3, 0, w); F(-9.75, -7, -9.75, .3); K.prism([[0, 2.9], [7.3, 2.9], [7.3, 6.7], [2, 10.5], [0, 8.6]], [], -.3, 0, w); F(0, 0, L, 0); slope(K, [[-9.8, .6, 6.5], [-6.45, .6, 6.5], [-6.45, -5, 10.55], [-9.8, -5, 10.55]], TI, M.TILE); slope(K, [[-9.8, -5, 10.55], [-6.45, -5, 10.55], [-6.45, -7.1, 8.55], [-9.8, -7.1, 8.55]], TI, M.TILE); K.box(-6.6, 0, -6.8, -4.7, 2.9, 7.4, w);
}
export default [[P11, p11], [P19, p19], [P21, p21], [ML, mill], [KL, klika]];
