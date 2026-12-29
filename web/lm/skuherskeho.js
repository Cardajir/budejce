// Skuherského ulice: činžovní domy č. 5, 6, 7, 8 a 10 podle fotografií; u běží zleva doprava při pohledu z ulice
import {Kit, M, hex, mix, arch, rect, slope, site} from '../kit.js';

const DK = hex(0x2b2624), ST = hex(0x8f897c), BK = [0, 0, 0];
const seq = (n, a, b) => Array.from({length: n}, (_, i) => a + i * b);
const ar = q => q.w > 1.2 ? 10 : 6;
// semínka skel, u kterých shader kreslí bílý rám
const WH = [1, 2, 6, 8, 9, 10, 12, 15, 16, 18, 21, 24, 25, 27, 28, 30, 31, 33, 35, 38, 47, 48, 52, 60].map(v => (v + .3) / 255);
// ---------- díly
// úsek zdi u0..u1 s okny {u, y, w, h, r, t, m}
function wall(K, u0, u1, h0, H, ws, c, rev = c, dp = -.3) {
  K.prism([[u0, h0], [u1, h0], [u1, H], [u0, H]], ws.map(q => q.r ? arch(q.u, q.y, q.w, q.h - q.r, q.r, ar(q)) : rect(q.u, q.y, q.w, q.h)), dp, 0, c, 0, rev);
  ws.forEach((q, i) => q.t < 0 || K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, dp + .1, q.t ?? 0, q.t ? (i * .377 + q.u * .13) % 1 : WH[(i * 7 + (q.u * 3 | 0)) % 24], q.m ?? 2));
}
// ploché vodorovné pásy bosáže mezi otvory cut = [[u0, u1, h0, h1], …]
function strips(K, u0, u1, y0, y1, st, cut, c, d = .06, g = .05) {
  for (let y = y0; y + st <= y1 + .01; y += st) { let a = u0; for (const [p, q] of [...cut.filter(q => q[3] > y + .02 && q[2] < y + st - .02).sort((s, t) => s[0] - t[0]), [u1, u1]]) { if (p - a > .08) K.box(a, p, 0, d, y + g / 2, y + st - g / 2, c, 0, false); a = Math.max(a, q); } }
}
const holes = (ws, f = .14) => ws.map(q => [q.u - q.w / 2 - f, q.u + q.w / 2 + f, q.y - .1, q.y + q.h + f]);
// šambrána kolem okna
function trim(K, q, t, f = .15, d = .08) {
  const a = q.w / 2, y = q.y + q.h; if (q.r) { K.prism(arch(q.u, q.y, q.w + 2 * f, q.h - q.r, q.r + f, ar(q)), [arch(q.u, q.y + .001, q.w, q.h - q.r - .001, q.r, ar(q))], 0, d, t); return; }
  for (const e of [-1, 1]) K.box(q.u + e * (a + f / 2) - f / 2, q.u + e * (a + f / 2) + f / 2, 0, d, q.y, y + f, t, 0, false); K.box(q.u - a, q.u + a, 0, d, y, y + f, t);
}
const ledge = (K, u, y, b, h, d, t) => K.box(u - b, u + b, 0, d, y, y + h, t);
// segmentový a trojúhelníkový nástavec nad oknem, pole uvnitř zůstává volné pro reliéf
const lun = (u, y, a, r) => seq(7, 0, 1).map(i => [u + Math.cos(i / 6 * Math.PI) * a, y + Math.sin(i / 6 * Math.PI) * r]);
const seg = (K, u, y, a, r, d, t, f = .13) => { ledge(K, u, y, a, .1, d, t); K.prism(lun(u, y + .1, a, r), [lun(u, y + .13, a - f * 1.5, r - f)], 0, d, t); };
const tri = (K, u, y, a, r, d, t, f = .13) => { ledge(K, u, y, a, .1, d, t); K.prism([[u - a, y + .1], [u + a, y + .1], [u, y + .1 + r]], [[[u - a + f * 2.6, y + .14], [u + a - f * 2.6, y + .14], [u, y + .1 + r - f * 1.2]]], 0, d, t); };
// plochý proužek na zdi (spára, prut mříže)
const line = (K, u0, u1, h0, h1, d, c, k = 0) => K.quad(K.w(u0, d, h0), K.w(u1, d, h0), K.w(u1, d, h1), K.w(u0, d, h1), K.n(0, 1, 0), c, k);
// drobná kulička a šikmý článek na zdi z několika plošek
const bub = (K, u, d, y, r, c, k = 0, s = 1) => K.lathe(u, d, y, [[0, -r * s], [r * .86, -r * s * .5], [r * .86, r * s * .5], [0, r * s]], 5, c, 0);
function lim(K, [u0, d0, h0], [u1, d1, h1], r0, r1, c) { const l = Math.hypot(u1 - u0, h1 - h0), x = (h1 - h0) / l, y = -(u1 - u0) / l; K.prism([[u0 + x * r0, h0 + y * r0], [u1 + x * r1, h1 + y * r1], [u1 - x * r1, h1 - y * r1], [u0 - x * r0, h0 - y * r0]], [], 0, Math.max(d0 + r0, d1 + r1) * .85, c); }
// štukový reliéf: laločnatá kartuše s listy do stran
const LEAF = [[1, -.1], [.72, .22], [.5, .12], [.34, .42], [.16, .36], [0, .56], [-.16, .36], [-.34, .42], [-.5, .12], [-.72, .22], [-1, -.1], [-.7, -.3], [-.42, -.16], [-.2, -.46], [0, -.52], [.2, -.46], [.42, -.16], [.7, -.3]];
function relief(K, u, y, w, h, c, d = .05) { K.prism(LEAF.map(([a, b]) => [u + a * w / 2, y + b * h]), [], Math.max(0, d - .06), d + .03, c); K.prism(seq(6, 0, 1).map(i => [u + Math.sin(i * 1.047) * h * .24, y + Math.cos(i * 1.047) * h * .34]), [], d + .02, d + .08, c); }
// parapetní kuželky
function bal(K, u0, u1, y, H, t, st = .25, d = .06) { K.box(u0, u1, 0, d + .1, y, y + .09, t); K.box(u0, u1, 0, d + .12, y + H - .1, y + H, t); const n = Math.max(2, Math.round((u1 - u0) / st)), h = H - .19; for (let i = 0; i < n; i++) K.lathe(u0 + (i + .5) * (u1 - u0) / n, d, y + .09, [[.045, 0], [.09, h * .32], [.04, h]], 4, t, 0, .785); }
// krakorce pod hlavní římsou
const mods = (K, u0, u1, n, y, h, d, t, w = .1) => { for (let i = 0; i < n; i++) { const u = u0 + (i + .5) * (u1 - u0) / n; K.box(u - w, u + w, 0, d, y + h * .45, y + h, t, 0); K.box(u - w * .8, u + w * .8, 0, d * .55, y, y + h * .45, t, 0, false); } };
const quoin = (K, u0, u1, y0, y1, c, d = .1) => { const s = u1 > u0 ? 1 : -1; for (let i = 0, y = y0; y + .4 < y1; y += .45, i++) { const b = u0 + s * Math.abs(u1 - u0) * (i % 2 ? 1 : .72); K.box(Math.min(u0, b), Math.max(u0, b), 0, d, y + .03, y + .42, c, 0, false); } };
// dvoukřídlé dveře s kazetami a nadsvětlíkem
function door(K, u, w, h, c, d = -.15) { const a = w / 2; K.box(u - a, u + a, d - .04, d + .04, 0, h, c, M.WOOD); K.box(u - a, u + a, d, d + .1, h - .12, h, c, M.WOOD); K.box(u - .025, u + .025, d, d + .08, 0, h, mix(c, BK, .3), M.WOOD); for (const e of [-1, 1]) for (const [p, q] of [[.12, .3], [.36, .66], [.7, .92]]) K.prism(rect(u + e * a / 2, h * p, a * .7, h * (q - p)), [rect(u + e * a / 2, h * p + .07, a * .7 - .14, h * (q - p) - .14)], d, d + .07, mix(c, [1, 1, 1], .06), M.WOOD); K.box(u - a - .1, u + a + .1, 0, .3, -.6, .1, ST, M.STONE); }
const grille = (K, q, t, f = .13) => { trim(K, q, t, f, .07); for (const i of [1, 2, 3, 4]) line(K, q.u - q.w / 2 + i * q.w / 5 - .012, q.u - q.w / 2 + i * q.w / 5 + .012, q.y, q.y + q.h, -.05, DK, M.SHEET); };
// boky, štíty, dvorní strana a sedlová střecha
function body(K, F, L, D, E, R, c, ti, pipe, o = .55) {
  const m = -D / 2, f = d => E + (R - E) * (d > m ? (o - d) / (o - m) : (d + D + .3) / (m + D + .3));
  F(L, 0, L, -D); wall(K, 0, D, -1.5, E, [], c); K.prism([[0, E], [D, E], [D / 2, R - .1]], [], -.3, 0, c); F(0, -D, 0, 0); wall(K, 0, D, -1.5, E, [], c); K.prism([[0, E], [D, E], [D / 2, R - .1]], [], -.3, 0, c);
  F(L, -D, 0, -D); wall(K, 0, L, -1.5, E, seq(6, L / 12, L / 6).flatMap(u => [1.6, 5.8, 10].map(y => ({u, y, w: 1.1, h: 1.9}))), c); K.box(0, L, 0, .28, E - .25, E, c);
  F(0, 0, L, 0); slope(K, [[0, o, E], [L, o, E], [L, m, R], [0, m, R]], ti, M.TILE); slope(K, [[0, -D - .3, E], [L, -D - .3, E], [L, m, R], [0, m, R]], ti, M.TILE); K.box(0, L, m - .12, m + .12, R - .08, R + .07, mix(ti, BK, .2), M.TILE);
  K.box(0, L, o - .02, o + .12, E - .14, E + .02, pipe, M.SHEET); return f;
}
const chimney = (K, u, d, h0, h1, w = .9) => { K.box(u - w / 2, u + w / 2, d - .35, d + .35, h0, h1, hex(0x8c6a58), M.BRICK); K.box(u - w / 2 - .07, u + w / 2 + .07, d - .42, d + .42, h1, h1 + .14, ST, M.STONE); };
const sky = (K, f, u, d, c = hex(0x3a4148)) => slope(K, [[u - .4, d, f(d) + .07], [u + .4, d, f(d) + .07], [u + .4, d - 1.1, f(d - 1.1) + .07], [u - .4, d - 1.1, f(d - 1.1) + .07]], c, M.SHEET);
const down = (K, u, d, E, c) => { K.box(u - .055, u + .055, d, d + .11, 0, E - .5, c, M.SHEET); K.limb([u, d + .06, E - .5], [u, .5, E - .08], .055, .055, c, M.SHEET, 5); };

// ---------- č. 6: oranžové přízemí, žlutá patra, bílý štuk, oblá okna v prvním patře
const S6 = {A: [-62.1, 678.1], u: [-.9918, .1282], box: [4, 14, -12, -5], at: [1, 9, 17], solid: []};
function no6(K, z) {
  const F = site(K, S6, z), L = 17.95, D = 16.6, E = 14.5, R = 19.2, c = hex(0xc9a56c), g = hex(0xae7646), p = hex(0xc87c40), dg = hex(0x9c5628), t = hex(0xc9c3b8), br = hex(0x47302a), G = -.16;
  const f = body(K, F, L, D, E, R, c, hex(0x5c3b33), br), ax = [1.5, 3.75, 6.55, 8.97, 11.4, 14.2, 16.45], C = [5.1, 12.85];
  const part = (u0, u1, d, us) => {
    F(0, d, L, d); const dr = us.includes(ax[3]), gr = us.filter(u => u != ax[3]).map(u => ({u, y: 2.2, w: 1.1, h: 2.2})), cel = gr.map(q => ({u: q.u, y: .5, w: .8, h: .62, t: 3, m: 1})), w1 = us.map(u => ({u, y: 6.3, w: 1.05, h: 2.05, r: .52})), w2 = us.map(u => ({u, y: 10.1, w: 1.05, h: 1.9})), dw = {u: ax[3], y: .05, w: 1.4, h: 4.1, t: 3, m: 1};
    wall(K, u0, u1, -1.5, 5.55, [...gr, ...cel, ...dr ? [dw] : []], g, dg); wall(K, u0, u1, 5.55, E - .2, [...w1, ...w2], c, t);
    const cut = [...holes(gr, .17), ...dr ? [[ax[3] - .95, ax[3] + .95, -1, 5.3]] : []]; strips(K, u0, u1, 1.95, 5.3, .37, cut, g, .06, .07);
    for (const [a, b] of dr ? [[u0, ax[3] - .92], [ax[3] + .92, u1]] : [[u0, u1]]) { let x = a; for (const q of [...cel.filter(q => q.u > a && q.u < b), {u: b + .5}]) { const e = Math.min(b, q.u - .5); if (e > x) K.box(x, e, 0, .035, .22, 1.3, p); x = q.u + .5; } K.box(a, b, 0, .035, 1.3, 1.72, p); K.box(a, b, 0, .035, .2, .42, p); K.box(a, b, 0, .06, -1.5, .22, hex(0x8a5a4c)); K.box(a, b, 0, .12, 1.72, 1.84, p); K.box(a, b, 0, .2, 5.3, 5.55, dg); }
    for (const q of cel) { F(0, d + .035, L, d + .035); grille(K, q, t, .12); K.box(q.u - .1, q.u + .1, 0, .13, q.y + q.h + .02, q.y + q.h + .3, t); } F(0, d, L, d);
    for (const q of gr) { trim(K, q, t, .15, .1); ledge(K, q.u, 2.06, .82, .14, .22, t); for (const e of [-1, 1]) K.box(q.u + e * .66 - .08, q.u + e * .66 + .08, 0, .13, 1.86, 2.06, t, 0, false); ledge(K, q.u, 4.55, .74, .08, .16, t); relief(K, q.u, 4.85, 1.2, .36, t, .08); }
    if (dr) { const u = ax[3]; trim(K, dw, g, .2, .12); for (const e of [-1, 1]) K.box(u + e * .94 - .03, u + e * .94 + .03, 0, .15, 0, 4.6, t); K.prism([[u - 1.05, 5.3], [u + 1.05, 5.3], [u + 1.05, 5.62], [u + .5, 5.72], [u, 6.05], [u - .5, 5.72], [u - 1.05, 5.62]], [], 0, .3, dg); relief(K, u, 4.85, 1.5, .62, t, .16); door(K, u, 1.4, 3, hex(0x4a2618)); }
    // zavěšené spáry a šambrány pater
    for (let y = 6.55; y < 13; y += .46) { const q = holes([...w1, ...w2], .2); let a = u0; for (const [i, j] of [...q.filter(s => s[3] > y && s[2] < y).sort((s, r) => s[0] - r[0]), [u1, u1]]) { if (i > a) line(K, a, i, y, y + .05, .012, mix(c, BK, .35)); a = Math.max(a, j); } }
    K.box(u0, u1, 0, .1, 6.1, 6.25, t); K.box(u0, u1, 0, .1, 9.88, 10.02, t);
    w1.forEach((q, i) => { const {u} = q; trim(K, q, t, .16, .1); for (const e of [-1, 1]) { K.box(u + e * .62 - .1, u + e * .62 + .1, 0, .13, 6.25, 6.45, t, 0, false); K.box(u + e * .62 - .12, u + e * .62 + .12, 0, .15, 7.78, 7.9, t); K.box(u + e * .64 - .09, u + e * .64 + .09, 0, .07, 7.9, 8.75, t, 0, false); K.box(u + e * .78 - .1, u + e * .78 + .1, 0, .16, 5.56, 6.1, t); } ledge(K, u, 6.22, .88, .1, .2, t); if (u != ax[3]) bal(K, u - .68, u + .68, 5.58, .56, t, .23);
      if (dr && i != 1) tri(K, u, 8.75, .92, .4, .26, t); else seg(K, u, 8.75, .92, .42, .26, t); relief(K, u, 8.72, .9, .42, t, .12); });
    for (const q of w2) { trim(K, q, t, .15, .1); ledge(K, q.u, 9.98, .8, .12, .2, t); for (const e of [-1, 1]) K.box(q.u + e * .66 - .08, q.u + e * .66 + .08, 0, .13, 9.68, 9.98, t, 0, false); K.box(q.u - .56, q.u + .56, 0, .05, 12.15, 12.6, t, 0, false); relief(K, q.u, 12.38, .9, .26, t, .06); ledge(K, q.u, 12.62, .85, .14, .24, t); }
    // vlys s volutami a hlavní římsa
    K.box(u0, u1, 0, .09, 12.98, 13.08, t); K.box(u0, u1, 0, .14, 13.6, 13.72, t); K.box(u0, u1, 0, .25, 13.9, 14.08, t); K.box(u0, u1, 0, .5, 14.08, E - .02, t);
    const e = [u0 + .25, ...us.slice(1).map((u, i) => (u + us[i]) / 2), u1 - .25]; for (const u of e) { K.box(u - .13, u + .13, 0, .24, 13, 13.95, t); bub(K, u, .24, 13.7, .13, t, 0, 1, 5); } for (const u of us) relief(K, u, 13.32, 1.3, .24, t, .03); const n = Math.round((u1 - u0) / .26); for (let i = 0; i < n; i++) { const u = u0 + (i + .5) * (u1 - u0) / n; K.box(u - .07, u + .07, .1, .19, 13.74, 13.87, t, 0, false); }
  };
  part(0, C[0], 0, ax.slice(0, 2)); part(C[0], C[1], G, ax.slice(2, 5)); part(C[1], L, 0, ax.slice(5));
  F(0, 0, L, 0); K.box(9.95, 10.35, G, G + .1, 2.65, 2.85, hex(0x8c2420), M.SHEET); down(K, L - .1, .02, E, br); down(K, .1, .02, E, br);
  // obytný vikýř ve dvou stupních
  for (const [a, b, d, H] of [[3.2, 8.6, -2, 16.9], [8.6, 14, -1.7, 17.3]]) { F(0, d, L, d); const w = [a + 1.4, b - 1.4].map(u => ({u, y: 15.75, w: 1.3, h: .75, m: 1})); wall(K, a, b, 14.4, H, w, c); for (const q of w) trim(K, q, t, .12, .06); for (const u of [a + .2, (a + b) / 2, b - .2]) K.box(u - .13, u + .13, 0, .05, 15.5, H - .1, t); for (const [u, s] of [[a, 1], [b, -1]]) K.box(Math.min(u, u + s * .1), Math.max(u, u + s * .1), -4.6, -.02, 14.4, H, c); slope(K, [[a - .25, .35, H], [b + .25, .35, H], [b + .25, -5, H + .9], [a - .25, -5, H + .9]], hex(0x5c3b33), M.TILE); K.box(a - .25, b + .25, -.1, .36, H - .1, H - .01, br, M.SHEET); }
  F(0, 0, L, 0); chimney(K, 2.2, -7.4, 18, 20.4); chimney(K, 15.6, -9.6, 17.4, 20.2);
}

// ---------- č. 10: žlutý dům s maskarony, portál se sochami, hrubý sokl s vjezdem
const S10 = {A: [-20.8, 671], u: [-.9923, .1238], box: [5, 16, -12, -5], at: [1, 10, 19.5], solid: []};
function no10(K, z) {
  const F = site(K, S10, z), L = 20.5, D = 15.3, E = 16.8, R = 21.2, c = hex(0xc3ab76), t = hex(0xc8b283), sh = hex(0xb39a64), dk = hex(0x3a2a22), pi = hex(0x23262a), f = body(K, F, L, D, E, R, hex(0xa07a62), hex(0x6d4538), pi);
  const ax = seq(9, 1.2, 2.262), o = ax.filter((_, i) => i != 4), m = ax[4], g = o.map(u => ({u, y: 3.95, w: 1.08, h: 2.05})), a1 = ax.map(u => ({u, y: 8.1, w: 1.08, h: 2})), a2 = ax.map(u => ({u, y: 11.9, w: 1.08, h: 1.95})), dw = {u: m, y: .05, w: 1.5, h: 4, r: .75, t: 3, m: 1};
  const low = o.map((u, i) => i == 6 ? {u, y: .02, w: 2, h: 2.05, t: -1} : i == 4 || i == 7 ? {u, y: .05, w: 1.08, h: 2.4, t: 3, m: 1} : {u, y: .55, w: .98, h: 1.9, t: 5, m: 1});
  const vent = ax.map(u => ({u, y: 15.35, w: .95, h: .2, t: 3, m: 1}));
  F(0, 0, L, 0); wall(K, 0, L, -1.5, 7.3, [...low, ...g, dw], c, t); wall(K, 0, L, 7.3, E - .15, [...a1, ...a2, ...vent], c, t);
  // hrubé kvádry soklu, vrata a dveře
  const P = [m - 1.12, m + 1.12, -1, 7], cut = [...holes(low, .04), P]; for (let i = 0; i < 6; i++) { const y = .5 + i * .42; let a = .02; for (const [p, q] of [...cut.filter(s => s[3] > y + .02 && s[2] < y + .38).sort((s, r) => s[0] - r[0]), [L - .02, L]]) { if (p - a > .1) { const n = Math.max(1, Math.round((p - a) / .62)), w = (p - a) / n; for (let j = 0; j < n; j++) K.box(a + j * w + .015, a + (j + 1) * w - .015, 0, .06 + ((i * 7 + j * 5 + (a * 3 | 0)) % 5) * .022, y, y + .4, c, M.STONE, false); } a = Math.max(a, q); } }
  { let a = 0; for (const [p, q] of [...holes(low.filter(q => q.y < .5), .02), [m - .8, m + .8], [L, L]].sort((s, r) => s[0] - r[0])) { if (p - a > .05) { K.box(a, p, 0, .16, -1.5, .4, hex(0xb58358)); K.box(a, p, 0, .2, .4, .48, t); } a = q; } }
  { const q = low[6]; K.box(q.u - 1, q.u + 1, -.25, -.2, 0, 2.1, dk, M.WOOD); for (let i = 1; i < 9; i++) line(K, q.u - 1 + i * .222 - .008, q.u - 1 + i * .222 + .008, 0, 2.05, -.19, BK); K.box(low[7].u - .54, low[7].u + .54, -.25, -.17, 0, 2.1, dk, M.WOOD); K.box(low[4].u - .54, low[4].u + .54, -.25, -.17, 0, .9, dk, M.WOOD); }
  for (const q of low) K.prism([[q.u - .15, q.y + q.h], [q.u + .15, q.y + q.h], [q.u + .2, 2.98], [q.u - .2, 2.98]], [], 0, .18, t);
  for (const [a, b] of [[0, P[0]], [P[1], L]]) { K.box(a, b, 0, .2, 2.98, 3.14, t); K.box(a, b, 0, .12, 6.4, 6.5, t); }
  // zvýšené přízemí: střídavě hladké a rustikované kvádry
  for (let i = 0; i < 7; i++) { let y = 3.85 + i * .365, a = .02; for (const [p, q] of [...[...holes(g, .02), P].filter(s => s[3] > y + .05 && s[2] < y + .3).sort((s, r) => s[0] - r[0]), [L - .02, L]]) { if (p - a > .1) K.box(a, p, 0, i % 2 ? .07 : .1, y + .02, y + .345, i % 2 ? c : sh, i % 2 ? 0 : M.STONE, false); a = Math.max(a, q); } }
  for (const q of g) { bal(K, q.u - .66, q.u + .66, 3.2, .62, t, .19, .1); ledge(K, q.u, 3.82, .78, .1, .24, t); K.box(q.u - .12, q.u + .12, 0, .16, 6.35, 6.95, t); bub(K, q.u, .17, 6.68, .15, t, 0, 1.4, 6); }
  strips(K, 0, L, 6.56, 7.02, .46, [P], c, .06); K.box(0, L, 0, .14, 7.1, 7.22, t); K.box(0, L, 0, .32, 7.22, 7.4, t); K.box(0, L, 0, .08, 7.4, 7.6, t);
  // patra: zuby po stranách oken, konzoly, štíty s hlavami
  for (const [ws, k] of [[a1, 0], [a2, 1]]) for (const q of ws) { const {u, y, h} = q; for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { const w = i % 2 ? .16 : .26; K.box(Math.min(u + e * .54, u + e * (.54 + w)), Math.max(u + e * .54, u + e * (.54 + w)), 0, .06, y + i * h / 6, y + (i + 1) * h / 6 - .04, t, 0, false); }
    ledge(K, u, y - .13, .86, .13, .22, t); K.box(u - .7, u + .7, 0, .05, y - .48, y - .13, t, 0, false); relief(K, u, y - .3, .9, .17, sh, .04); const b = y + h, H = b + (k ? .75 : .95);
    K.box(u - .7, u + .7, 0, .06, b, b + .2, t); for (const e of [-1, 1]) { K.box(u + e * .8 - .09, u + e * .8 + .09, 0, .22, H - .42, H, t); lim(K, [u + e * .8, .1, H - .4], [u + e * .8, .04, b - .3], .1, .05, t, 0, 5); }
    if (k) { seg(K, u, H, 1.02, .5, .34, t); relief(K, u, H - .12, 1.1, .42, t, .08); bub(K, u, .2, H + .28, .17, t, 0, 1.2, 6); } else { tri(K, u, H, 1.02, .5, .34, t); relief(K, u, H - .38, 1.15, .4, sh, .05); bub(K, u, .12, H - .42, .21, t, 0, 1.35, 7); bub(K, u, .12, H + .2, .1, t, 0, 1, 5); } }
  // hlavní římsa s konzolami mezi větracími štěrbinami
  K.box(0, L, 0, .08, 15.12, 15.22, t); for (let i = 0; i <= 9; i++) for (const e of i ? i < 9 ? [-.33, .33] : [-.2] : [.2]) { const u = Math.max(0, Math.min(L, ax[0] - 1.13 + i * 2.262)) + e; K.box(u - .13, u + .13, 0, .1, 15.22, 15.85, t, 0, false); K.box(u - .11, u + .11, 0, .4, 16.02, 16.42, t); K.box(u - .09, u + .09, 0, .24, 15.8, 16.02, t); }
  K.box(0, L, 0, .16, 15.9, 16, t); for (let u = .12; u < L; u += .5) K.box(u - .13, u + .13, 0, .24, 16.12, 16.26, t, 0, false); K.box(0, L, 0, .5, 16.42, E - .02, t);
  // portál: oblouk, polosloupy, rozeklaný štít se dvěma postavami
  K.prism([[P[0], 0], [P[1], 0], [P[1], 4.75], [P[0], 4.75]], [arch(m, .05, 1.5, 3.25, .75, 10)], 0, .28, c); trim(K, dw, t, .16, .34); door(K, m, 1.5, 2.75, hex(0x4c1f1b));
  for (const e of [-1, 1]) { const u = m + e * .98; K.box(u - .17, u + .17, .28, .42, 2.95, 4.3, t); K.box(u - .22, u + .22, 0, .5, 4.3, 4.45, t); K.box(Math.min(m + e * .42, m + e * 1.3), Math.max(m + e * .42, m + e * 1.3), 0, .55, 4.72, 4.9, t); lim(K, [m + e * 1.28, .3, 4.98], [m + e * .5, .3, 5.28], .13, .12, t, 0, 6);
    const q = (x, y, d = .38) => [m + e * x, d, y]; K.limb(q(.55, 5.5), q(.66, 6.02), .15, .13, t, 0, 7); bub(K, m + e * .62, .42, 6.3, .13, t, 0, 1.2, 7); K.limb(q(.6, 5.5, .45), q(1.02, 5.36, .5), .11, .08, t, 0, 6); K.limb(q(1.02, 5.36, .5), q(1.3, 5.05, .5), .08, .05, t, 0, 6); K.limb(q(.7, 5.95), q(.35, 5.65, .5), .06, .05, t, 0, 5); K.limb(q(.72, 5.95), q(1.02, 5.68), .06, .05, t, 0, 5); }
  relief(K, m, 4.5, 1.1, .75, t, .34); K.box(m - .26, m + .26, 0, .12, 5.35, 6.3, mix(sh, BK, .35)); K.box(m + 1.25, m + 1.6, .11, .13, 2.55, 2.75, hex(0x8c2420), M.SHEET);
  down(K, L - .12, .1, E, pi); down(K, .12, .1, E, pi); for (const u of [5, 10, 15]) sky(K, f, u, -4.5); chimney(K, 3.2, -7.9, 20.4, 22.4); chimney(K, 13.4, -8.4, 20.2, 22.4);
}

// ---------- č. 8: neopravený dům s pilastry, červená okna, balustrádové parapety
const S8 = {A: [-41.1, 673.6], u: [-.9871, .1598], box: [5, 16, -12, -5], at: [1, 10, 20], solid: []};
function no8(K, z) {
  const F = site(K, S8, z), L = 21.27, D = 15.3, E = 14.4, R = 19, c = hex(0xb09670), w = hex(0xb3aea6), t = hex(0x877c6f), dt = hex(0x6a6057), bl = hex(0x5b6266), rd = hex(0x74282a), pi = hex(0x2a2423), f = body(K, F, L, D, E, R, hex(0x9d8a72), hex(0x4c3e3b), pi, .3);
  const m = L / 2, ax = seq(9, m - 4 * 2.28, 2.28), o = ax.filter((_, i) => i != 4), g = o.map(u => ({u, y: 2.35, w: 1.06, h: 1.95, r: .53})), cel = o.map(u => ({u, y: .3, w: .7, h: .7, t: 3, m: 1})), a1 = ax.map(u => ({u, y: 6.35, w: 1.1, h: 1.85, r: .5})), a2 = ax.map(u => ({u, y: 10.15, w: 1.1, h: 1.8, r: .16})), dw = {u: m, y: .05, w: 1.35, h: 3.85, r: .67, t: 3, m: 1};
  F(0, 0, L, 0); wall(K, 0, L, -1.5, 5.3, [...g, ...cel, dw], c, t); wall(K, 0, L, 5.3, E - .1, [...a1, ...a2], c, t);
  // červené rámy s příčlí
  for (const q of [...g, ...a1, ...a2]) { const s = e => arch(q.u, q.y + e, q.w - 2 * e, q.h - q.r - e, q.r - Math.min(e, q.r * .5), 6); K.prism(s(.004), [s(.075)], -.21, -.14, rd, M.WOOD); K.box(q.u - q.w / 2, q.u + q.w / 2, -.2, -.12, q.y + q.h * .62, q.y + q.h * .62 + .08, rd, M.WOOD); }
  const P = [m - 1.1, m + 1.1, -1, 5.2]; strips(K, 0, L, 2.2, 5.05, .355, [...holes(g, .2), P], c, .07, .08);
  // sokl s diamanty
  for (const [a, b] of [[0, P[0]], [P[1], L]]) { K.box(a, b, 0, .16, 1.15, 1.3, bl); K.box(a, b, 0, .09, -1.5, .16, bl); K.box(a, b, 0, .2, 5.12, 5.24, t); K.box(a, b, 0, .3, 5.24, 5.42, t); K.box(a, b, 0, .1, 2.08, 2.18, t); K.box(a, b, 0, .1, 1.3, 1.38, c); }
  { let a = 0; for (const [p, q] of [...holes(cel, .14), P, [L, L]].sort((s, r) => s[0] - r[0])) { if (p - a > .2) { K.box(a, p, 0, .04, .16, 1.15, bl); const n = p - a > 1 ? 2 : 1, v = (p - a) / n; for (let i = 0; i < n; i++) { const x = a + (i + .5) * v, b = v / 2 - .04, k = [[x - b, .22], [x + b, .22], [x + b, 1.1], [x - b, 1.1]], tp = K.w(x, .17, .66); k.forEach((s, j) => { const r = k[(j + 1) % 4], N = [[0, .9, -.45], [.35, .9, 0], [0, .9, .45], [-.35, .9, 0]][j]; K.tri(K.w(s[0], .041, s[1]), K.w(r[0], .041, r[1]), tp, K.n(...N), bl, 0); }); } } a = Math.max(a, q); } }
  for (const q of cel) grille(K, q, hex(0x9a8b74), .12);
  for (const q of g) { trim(K, q, t, .18, .1); bal(K, q.u - .7, q.u + .7, 1.4, .75, t, .2); for (const e of [-1, 1]) K.box(q.u + e * .72 - .1, q.u + e * .72 + .1, 0, .2, 1.4, 2.2, t); ledge(K, q.u, 2.18, .86, .12, .24, t); relief(K, q.u, 4.72, 1.35, .46, dt, .1); }
  // pilastry přes dvě patra s hlavicemi
  const ps = [.28, ...seq(8, ax[0] + 1.14, 2.28), L - .28]; for (const u of ps) { const a = .23; K.box(u - a - .08, u + a + .08, 0, .22, 5.42, 6.2, c); K.box(u - a - .12, u + a + .12, 0, .26, 6.2, 6.34, w); K.box(u - a, u + a, 0, .16, 6.34, 12.1, w); K.box(u - a - .03, u + a + .03, 0, .2, 12.1, 12.2, t); K.box(u - a, u + a, 0, .19, 12.2, 12.55, t); for (const e of [-1, 1]) { bub(K, u + e * .2, .2, 12.5, .1, dt, 0, 1, 5); K.box(u + e * .1 - .05, u + e * .1 + .05, .19, .25, 12.22, 12.42, dt, 0, false); } K.box(u - a - .1, u + a + .1, 0, .3, 12.6, 12.7, t); }
  for (const q of a1) { const u = q.u; bal(K, u - .72, u + .72, 5.46, .74, t, .2); ledge(K, u, 6.2, .8, .12, .22, t); trim(K, q, t, .13, .08); for (const e of [-1, 1]) { K.box(u + e * .76 - .09, u + e * .76 + .09, 0, .1, 6.32, 8.35, t, 0, false); K.box(u + e * .76 - .12, u + e * .76 + .12, 0, .2, 8.35, 8.5, dt); K.box(u + e * .76 - .09, u + e * .76 + .09, 0, .16, 8.5, 9.4, t); K.box(u + e * .76 - .11, u + e * .76 + .11, 0, .3, 9.25, 9.4, dt); }
    K.box(u - .67, u + .67, 0, .05, 8.42, 9.4, c, 0, false); relief(K, u, 8.95, 1.05, .56, t, .09); for (const e of [-1, 1]) { lim(K, [u + e * .33, .12, 8.7], [u + e * .4, .12, 9.02], .1, .08, t, 0, 5); bub(K, u + e * .4, .14, 9.2, .08, t, 0, 1, 5); } seg(K, u, 9.4, .92, .4, .34, dt); K.box(u - .9, u + .9, 0, .28, 9.96, 10.08, dt); }
  for (const q of a2) { const u = q.u; trim(K, q, w, .12, .08); for (const e of [-1, 1]) { K.box(u + e * .76 - .08, u + e * .76 + .08, 0, .1, 10.1, 11.75, w, 0, false); K.box(u + e * .76 - .1, u + e * .76 + .1, 0, .2, 11.75, 12.45, t); } K.box(u - .19, u + .19, 0, .15, 12.02, 12.5, t); bub(K, u, .15, 12.27, .12, dt, 0, 1.2, 5); }
  // kladí, krakorce a nízká atika
  K.box(0, L, 0, .2, 12.7, 12.86, t); K.box(0, L, 0, .28, 12.95, 13.03, w); for (let u = .1; u < L; u += .6) K.box(u - .17, u + .17, 0, .25, 12.86, 12.95, w, 0, false); K.box(0, L, 0, .1, 13.03, 13.9, hex(0x8b8078)); mods(K, 0, L, 38, 13.22, .62, .46, dt, .1); K.box(0, L, 0, .6, 13.84, 14.02, t); K.box(0, L, 0, .72, 14.02, 14.2, dt);
  K.box(0, L, .1, .42, 14.2, 14.62, w); K.box(0, L, .06, .46, 14.62, 14.7, t); for (const u of ps) K.box(u - .3, u + .3, .04, .5, 14.2, 14.82, w);
  K.box(P[0], P[1], .02, .8, 13.86, 14.16, t); K.box(P[0], P[1], 0, .2, 5.12, 5.42, t);
  // portál
  K.prism([[P[0], 0], [P[1], 0], [P[1], 5.12], [P[0], 5.12]], [arch(m, .05, 1.35, 3.18, .67, 10)], 0, .22, mix(w, c, .45)); trim(K, dw, t, .15, .3); door(K, m, 1.35, 2.7, hex(0x3a1715)); for (const e of [-1, 1]) { K.box(m + e * .97 - .13, m + e * .97 + .13, .22, .3, 1.3, 3.2, w); K.box(m + e * .97 - .16, m + e * .97 + .16, .22, .4, 3.2, 3.36, dt); lim(K, [m + e * .95, .3, 3.6], [m + e * .55, .3, 4.4], .12, .1, dt, 0, 6); bub(K, m + e * .5, .32, 4.62, .11, dt, 0, 1, 6); K.box(m + e * .97 - .15, m + e * .97 + .15, .22, .3, 0, 1.25, bl); }
  relief(K, m, 4.6, 1.5, .5, dt, .28); K.box(P[0] - .36, P[0] - .05, .08, .1, 2.85, 3.05, hex(0x8c2420), M.SHEET);
  down(K, L - .1, .2, E - .1, pi); down(K, .1, .2, E - .1, pi); for (const u of [3, 7.5, 13, 18]) sky(K, f, u, -3.5); chimney(K, .9, -6, 17, 20.6, 1.5); chimney(K, 12, -8.4, 18, 20);
}

// ---------- č. 7: zelený dům s karyatidami v prvním patře
const S7 = {A: [-22.4, 684.1], u: [.9929, -.119], box: [5, 17, -12, -5], at: [1, 11, 21], solid: []};
function no7(K, z) {
  const F = site(K, S7, z), L = 21.85, D = 16.1, E = 15, R = 19.4, c = hex(0xa3aa98), t = hex(0xadb4a3), w = hex(0xc4c9be), dg = hex(0x515a53), wd = hex(0x3b2019), sh = hex(0x4a4f4b), pi = hex(0x3a2d29), f = body(K, F, L, D, E, R, hex(0xb9aea8), hex(0x6a4036), pi);
  const m = L / 2, s = seq(5, m - 5.1, 2.55), pr = [2.35, L - 2.35], all = [...pr.flatMap(u => [u - .8, u + .8]), ...s], o = all.filter(u => Math.abs(u - m) > .1);
  const g = o.map(u => ({u, y: 2.35, w: 1.1, h: 2.05, t: 5})), cel = o.map(u => ({u, y: .32, w: .85, h: .55, t: 3, m: 1})), a1 = all.map(u => ({u, y: 6.65, w: 1.06, h: 2.05, t: 5})), a2 = all.map(u => ({u, y: 10.75, w: 1.06, h: 1.85, t: 5})), dw = {u: m, y: .05, w: 1.7, h: 4.05, r: .85, t: 3, m: 1};
  F(0, 0, L, 0); wall(K, 0, L, -1.5, 5.6, [...g, ...cel, dw], c, c); wall(K, 0, L, 5.6, E - .1, [...a1, ...a2], c, c);
  const P = [m - 1.45, m + 1.45, -1, 5.5]; strips(K, 0, L, 1.35, 5.05, .37, [...holes(g, .1), P], c, .09, .1);
  for (const [a, b] of [[0, P[0]], [P[1], L]]) { K.box(a, b, 0, .05, -1.5, .18, dg); K.box(a, b, 0, .05, 1.02, 1.16, dg); K.box(a, b, 0, .14, 1.16, 1.3, t); let x = a; for (const q of [...cel.filter(q => q.u > a && q.u < b).sort((i, j) => i.u - j.u), {u: b + .6}]) { const e = Math.min(b, q.u - .55); if (e > x) K.box(x, e, 0, .05, .18, 1.02, dg); x = q.u + .55; } }
  for (const q of cel) grille(K, q, hex(0xb3a49a), .12); for (const q of g) { ledge(K, q.u, 2.26, .64, .07, .18, wd); K.prism([[q.u - .12, 4.4], [q.u + .12, 4.4], [q.u + .17, 4.92], [q.u - .17, 4.92]], [], 0, .17, w); }
  K.box(0, L, 0, .14, 5.1, 5.22, t); K.box(0, L, 0, .3, 5.42, 5.6, t); K.box(0, L, 0, .33, 5.6, 5.63, sh, M.SHEET); K.box(0, L, 0, .24, 6.36, 6.5, t); K.box(0, L, 0, .28, 6.5, 6.53, sh, M.SHEET); K.box(0, L, 0, .07, 5.63, 6.36, c);
  for (const u of all) if (o.includes(u)) { if (s.includes(u)) { K.box(u - .5, u + .5, .07, .1, 5.76, 6.24, w); relief(K, u, 6, .85, .22, t, .1); for (const e of [-1, 1]) K.box(u + e * .85 - .18, u + e * .85 + .18, .07, .14, 5.63, 6.36, t, 0, false); } else { line(K, u - .62, u + .62, 5.72, 6.3, .08, mix(c, BK, .4)); bal(K, u - .62, u + .62, 5.68, .66, t, .21, .13); } }
  // karyatida na zúženém pilířku
  const cary = u => { K.box(u - .13, u + .13, 0, .12, 6.53, 6.75, t); K.prism([[u - .07, 6.75], [u + .07, 6.75], [u + .12, 7.55], [u - .12, 7.55]], [], 0, .12, w); K.lathe(u, .13, 7.5, [[.05, 0], [.13, .12], [.1, .3], [.13, .55], [.05, .68], [.05, .74]], 6, w, 0); bub(K, u, .17, 8.34, .1, w, 0, 1.25, 6); K.lathe(u, .14, 8.42, [[.09, 0], [.14, .14], [0, .14]], 6, w, 0); K.box(u - .19, u + .19, 0, .24, 8.56, 8.66, t); for (const e of [-1, 1]) bub(K, u + e * .15, .18, 8.55, .06, w, 0, 1, 5); bub(K, u, .24, 7.9, .07, w, 0, 1, 5); };
  const knob = (u, y) => { bub(K, u, .17, y + .16, .13, w, 0, 1, 7); };
  for (const u of s) { for (const e of [-1, 1]) { cary(u + e * .74); knob(u + e * .8, 8.98); } K.box(u - .95, u + .95, 0, .16, 8.68, 8.84, t); K.box(u - 1, u + 1, 0, .3, 8.84, 8.97, t); K.box(u - .52, u + .52, 0, .1, 8.97, 9.5, t); K.box(u - .36, u + .36, .1, .13, 9.06, 9.4, w, 0, false); relief(K, u, 9.62, .95, .27, w, .08); bub(K, u, .1, 9.8, .13, w, 0, 1, 6); }
  for (const u of pr) { for (const e of [-1.55, 0, 1.55]) cary(u + e); K.box(u - 1.75, u + 1.75, 0, .16, 8.68, 8.84, t); K.box(u - 1.85, u + 1.85, 0, .34, 8.84, 8.98, t); for (const e of [-1, 1]) { K.prism([[u + e * 1.8, 8.98], [u + e * .75, 9.55], [u + e * .75, 9.72], [u + e * 1.85, 9.12]], [], 0, .34, t); knob(u + e * 1.62, 9.2); } relief(K, u, 9.4, 1.3, .55, w, .1); bub(K, u, .1, 9.78, .18, w, 0, .9, 6); K.box(u - .5, u + .5, 0, .09, 8.98, 9.2, w); }
  for (const u of [...s.slice(1).map(u => u - 1.275), .35, L - .35, s[0] - 1.35, s[4] + 1.35]) for (const y of [9.95, 10.12]) K.box(u - .2, u + .2, 0, .12, y, y + .1, t);
  K.box(0, L, 0, .22, 10.36, 10.5, t); K.box(0, L, 0, .26, 10.5, 10.53, sh, M.SHEET);
  // horní patro
  for (const q of a2) for (const e of [-1, 1]) K.box(q.u + e * .62 - .09, q.u + e * .62 + .09, 0, .07, 10.53, 12.7, t, 0, false);
  for (const u of s) { K.box(u - .53, u + .53, 0, .07, 12.6, 12.7, t); K.box(u - .85, u + .85, 0, .2, 12.72, 12.86, t); relief(K, u, 13.02, 1, .22, w, .07); bub(K, u, .1, 13.18, .14, w, 0, 1.3, 6); lim(K, [u, .12, 12.9], [u, .1, 12.35], .1, .04, w, 0, 5); }
  for (const u of s.slice(1).map(u => u - 1.275)) { K.box(u - .42, u + .42, 0, .05, 10.95, 12.95, t); K.box(u - .3, u + .3, 0, .09, 13.08, 13.16, t); }
  for (const u of pr) { K.box(u - 1.55, u + 1.55, 0, .09, 12.6, 12.72, t); K.box(u - 1.7, u + 1.7, 0, .22, 12.72, 12.82, t); seg(K, u, 12.74, 1.45, .66, .24, t, .15); for (const e of [-1.5, 1.5]) knob(u + e, 12.84); relief(K, u, 13.02, 1.5, .36, w, .06); for (const e of [-1, 1]) lim(K, [u + e * .3, .07, 13.12], [u + e * .8, .07, 12.98], .06, .05, w, 0, 5); lim(K, [u, .1, 12.7], [u, .08, 12.1], .11, .04, w, 0, 5); }
  // půdní průduchy, krakorce a římsa
  const oc = (u, r) => seq(10, 0, 1).map(i => [u + Math.cos(i / 5 * Math.PI) * r, 13.95 + Math.sin(i / 5 * Math.PI) * r]); for (const u of [s[0], m, s[4]]) { K.prism(oc(u, .27), [oc(u, .19)], 0, .05, t); K.prism(oc(u, .19), [], 0, .015, DK); }
  K.box(0, L, 0, .1, 13.5, 13.6, t); mods(K, 0, L, 17, 13.95, .68, .5, w, .13); K.box(0, L, 0, .18, 14.62, 14.7, t); K.box(0, L, 0, .56, 14.7, E - .02, t);
  // portál s pilastry a trojúhelníkovým štítem
  K.prism([[P[0], 0], [P[1], 0], [P[1], 5.15], [P[0], 5.15]], [arch(m, .05, 1.7, 3.2, .85, 10)], 0, .2, c); trim(K, dw, t, .17, .27); door(K, m, 1.7, 2.8, hex(0x86393a)); K.box(m - .85, m + .85, -.26, -.04, 2.8, 2.95, t);
  for (const e of [-1, 1]) { const u = m + e * 1.24; K.box(u - .2, u + .2, .2, .42, 0, 1.25, t); K.box(u - .15, u + .15, .2, .32, 1.25, 4.5, w); for (let y = 1.6; y < 4.3; y += .45) bub(K, u, .32, y, .08, t, 0, 1.6, 5); K.box(u - .2, u + .2, .2, .42, 4.5, 4.85, w); for (const i of [-1, 1]) bub(K, u + i * .16, .42, 4.75, .07, w, 0, 1, 5); lim(K, [m + e * .95, .24, 4.15], [m + e * .35, .24, 4.7], .11, .07, w, 0, 5); }
  K.prism([[m - .12, 4.12], [m + .12, 4.12], [m + .18, 4.8], [m - .18, 4.8]], [], .2, .4, w); K.box(P[0] - .1, P[1] + .1, 0, .46, 4.88, 5.12, t); tri(K, m, 5.12, 1.65, .85, .62, t, .16); relief(K, m, 5.42, 1.4, .24, w, .08); for (const e of [-1, 1]) K.limb([m + e * 1.68, .33, 5.28], [m, .33, 6.14], .035, .035, sh, M.SHEET, 4);
  K.box(P[0] - .4, P[0] - .08, .1, .12, 3.05, 3.25, hex(0x8c2420), M.SHEET); down(K, .1, .1, E, hex(0x8a9294)); down(K, L - .1, .1, E, pi); for (const u of [4, 5.2, 8, 9.2, 14, 15.2]) sky(K, f, u, u % 1 ? -3 : -3.3, hex(0xa9adb0)); chimney(K, 3, -9, 17.6, 20.4, 1.6); chimney(K, 16.5, -9, 17.6, 20.4, 1.6);
}

// ---------- č. 5: nárožní dům s válcovým rohem, bosované rizality, hnědá štuková okna a hranaté vikýře
const S5 = {A: [-44.5, 687.2], u: [.9921, -.1252], box: [5, 17, -11, -4], at: [1, 11, 21], solid: []};
function no5(K, z) {
  const F = site(K, S5, z), L = 22.38, D = 13.9, E = 15.3, R = 19.3, c = hex(0xcabb9a), q0 = hex(0xc6b591), t = hex(0x8c6a52), lt = hex(0xb39a78), or = hex(0xa87255), ti = hex(0x5d3d35), dk = hex(0x35211c), pi = hex(0x2f211e), x0 = -.4, rc = .8;
  const G = -.12, bk = {t: 5}, cor = [[1.55, 1.75, .06, c], [2.22, 2.36, .16, t], [5.42, 5.6, .16, t], [5.6, 5.82, .32, t], [6.3, 6.44, .18, t], [10.28, 10.42, .2, t], [13.28, 13.4, .1, t], [14.2, 14.34, .24, lt], [14.86, 15.04, .55, lt], [15.04, E - .02, .68, lt]];
  // úsek průčelí: jednotlivá okna us, dvojice ps, u dveří dr
  const part = (fr, u0, u1, d, us, ps, dr, ris, blind) => {
    fr(d); const all = [...us, ...ps.flatMap(u => [u - .8, u + .8])], go = all.filter(u => u != dr), W = ris ? 1.02 : 1.08, gr = go.map(u => ({u, y: 2.55, w: W, h: 2.1, ...bk})), cel = go.map(u => ({u, y: .45, w: .75, h: .75, t: 3, m: 1})), a1 = all.map(u => ({u, y: 6.5, w: W, h: 2.1, ...bk})), a2 = blind ? [] : all.map(u => ({u, y: 10.5, w: W, h: 2.05, ...bk})), dw = {u: dr, y: .05, w: 1.5, h: 4.2, r: .75, t: 3, m: 1};
    wall(K, u0, u1, -1.5, 5.5, [...gr, ...cel, ...dr ? [dw] : []], c, t); wall(K, u0, u1, 5.5, E - .1, [...a1, ...a2], c, t);
    const P = dr ? [dr - 1.25, dr + 1.25, -1, 5.35] : null, sp = dr ? [[u0, P[0]], [P[1], u1]] : [[u0, u1]];
    strips(K, u0, u1, 2.5, 5.3, .465, [...holes(gr, .12), ...P ? [P] : []], c, ris ? .1 : .07, .07);
    cor.forEach(([a, b, e, col], i) => { for (const [p, q] of i < 3 ? sp : [[u0, u1]]) K.box(p, q, 0, e, a, b, col); });
    // drsný oranžový sokl kolem sklepních oken, nad ním svislé kanelování
    for (const [p, q] of sp) { let a = p; for (const i of [...cel.filter(i => i.u > p && i.u < q).sort((i, j) => i.u - j.u), {u: q + .6}]) { const e = Math.min(q, i.u - .48); if (e > a) K.box(a, e, 0, .045, .3, 1.55, or, M.STONE); a = i.u + .48; } K.box(p, q, 0, .045, -1.5, .33, or, M.STONE); K.box(p, q, 0, .045, 1.32, 1.55, or, M.STONE); for (let u = p + .15; u < q; u += .42) K.box(u - .15, u + .15, 0, .06, 1.79, 2.18, c, 0, false); }
    for (const q of cel) grille(K, q, c, .13);
    for (const q of gr) { trim(K, q, t, .12, .1); K.prism([[q.u - .13, 4.78], [q.u + .13, 4.78], [q.u + .17, 5.42], [q.u - .17, 5.42]], [], 0, .15, t); }
    const hd = (u, a, k) => { for (const e of a > 1.2 ? [-1, 0, 1] : [-1, 1]) { K.box(u + e * (a - .17) - .09, u + e * (a - .17) + .09, 0, .26, 8.95, 9.2, t); lim(K, [u + e * (a - .17), .12, 9], [u + e * (a - .17), .05, 8.4], .1, .05, t, 0, 5); } K.box(u - a + .3, u + a - .3, 0, .07, 8.78, 9.12, t); for (const e of a > 1.2 ? [-.8, .8] : [0]) relief(K, u + e, 8.94, .8, .2, lt, .07); (k ? tri : seg)(K, u, 9.2, a + .04, a > 1.2 ? .58 : .4, .36, t); };
    us.forEach((u, i) => { hd(u, .82, ris || i % 2); K.box(u - .5, u + .5, 0, .05, 5.88, 6.24, t); relief(K, u, 6.06, .8, .18, lt, .05); }); for (const u of ps) hd(u, 1.62, 1);
    for (const q of a1) trim(K, q, t, .12, .08); if (ris) for (const u of [...us, ...ps.flatMap(u => [u - .8, u + .8])]) { line(K, u - .55, u + .55, 5.86, 6.28, .012, mix(t, BK, .3)); bal(K, u - .55, u + .55, 5.82, .5, t, .2, .07); }
    for (const q of a2) trim(K, q, t, .12, .08); const h2 = (u, a) => { K.box(u - a, u + a, 0, .06, 12.72, 12.98, lt); K.box(u - a - .06, u + a + .06, 0, .28, 13, 13.14, t); for (const e of [-1, 1]) { K.box(u + e * (a - .08) - .08, u + e * (a - .08) + .08, 0, .2, 12.5, 13, t); K.box(u + e * (a - .1) - .08, u + e * (a - .1) + .08, 0, .15, 9.98, 10.28, t, 0, false); } }; for (const u of us) h2(u, .8); for (const u of ps) h2(u, 1.6);
    if (blind) for (const u of ps) for (const e of [-.8, .8]) { const q = {u: u + e, y: 10.55, w: W, h: 1.95}; trim(K, q, lt, .1, .07); K.box(q.u - W / 2, q.u + W / 2, 0, .02, q.y, q.y + q.h, mix(c, [1, 1, 1], .05)); }
    // spáry omítky v patrech
    if (!ris) for (let y = 6.9; y < 13; y += 1.04) { let a = u0; for (const [p, q] of [...holes([...a1, ...a2], .26).filter(s => s[3] > y && s[2] < y + .1).sort((s, r) => s[0] - r[0]), [u1, u1]]) { if (p > a) line(K, a, p, y, y + .04, .012, mix(c, BK, .25)); a = Math.max(a, q); } }
    // vlys s rostlinným štukem, zubořez, krakorce
    const n = Math.max(2, Math.round((u1 - u0) / 1.35)), v = (u1 - u0) / n; for (let i = 0; i < n; i++) { const u = u0 + (i + .5) * v; if (i % 2) K.box(u - .5, u + .5, 0, .04, 13.52, 14.08, or, M.STONE); else relief(K, u, 13.8, 1.25, .38, t, .04); } const dn = Math.round((u1 - u0) / .7); for (let i = 0; i < dn; i++) { const u = u0 + (i + .5) * (u1 - u0) / dn; K.box(u - .14, u + .14, 0, .2, 14.06, 14.2, t, 0, false); } mods(K, u0, u1, Math.round((u1 - u0) / .72), 14.36, .5, .46, lt, .1);
    if (ris) for (const [a, s] of [[u0, 1], [u1, -1]]) { quoin(K, a, a + s * .78, 6.5, 10.2, q0); quoin(K, a, a + s * .78, 10.5, 13.2, q0); }
    if (dr) { const m = dr; K.prism([[P[0], 0], [P[1], 0], [P[1], 4.98], [P[0], 4.98]], [arch(m, .05, 1.5, 3.4, .75, 10)], 0, .22, q0); trim(K, dw, t, .14, .28); door(K, m, 1.5, 3.05, hex(0x2c1f1b)); for (const e of [-1, 1]) { const u = m + e * 1.06; K.box(u - .16, u + .16, .22, .36, 0, 3.6, c); K.box(u - .2, u + .2, .22, .42, 3.6, 3.75, t); lim(K, [u, .4, 4.75], [u, .28, 3.9], .16, .08, t, 0, 6); lim(K, [m + e * .85, .26, 4.3], [m + e * .3, .26, 4.72], .1, .07, t, 0, 5); } K.box(P[0] - .1, P[1] + .1, 0, .55, 4.98, 5.2, t); K.box(P[0], P[1], 0, .4, 5.2, 5.42, c); relief(K, m, 4.7, .9, .36, lt, .28); }
  };
  const fs = d => F(0, d, L, d), fw = d => F(x0 - d, -D, x0 - d, -rc), LW = D - rc;
  part(fs, .4, 5.4, 0, [], [3.05], 0, true, true); part(fs, 5.4, 17.45, G, seq(5, 6.65, 2.4), [], 6.65 + 4.8, false); part(fs, 17.45, L, 0, [], [19.95], 0, true);
  part(fw, 0, 9.1, G, [1.55, 4.4, 7.25], [], 0, false); part(fw, 9.1, LW, 0, [11.1], [], 0, true);
  // válcový roh s obručemi říms
  F(0, 0, L, 0); const ro = (r, a, b, col, k = 0) => K.lathe(.4, -rc, a, [[0, 0], [r, 0], [r, b - a], [0, b - a]], 16, col, k); K.lathe(.4, -rc, -1.5, [[rc, 0], [rc, E - .1]], 16, c, 0); ro(rc + .045, -1.5, 1.55, or, M.STONE); for (const [a, b, e, col] of cor) ro(rc + e, a, b, col); for (let i = 0; i < 6; i++) ro(rc + .08, 2.54 + i * .465, 2.93 + i * .465, c); for (const y of [8.9]) ro(rc + .03, y, y + .07, q0);
  // cedule ulic
  K.box(.75, 1.75, .1, .13, 3.35, 3.75, hex(0x8f1f22), M.SHEET); fw(0); K.box(LW - 1.4, LW - .4, .1, .13, 3.35, 3.75, hex(0x8f1f22), M.SHEET);
  // ostatní stěny: ke č. 7, k sousedovi v Kostelní a do dvora
  F(L, 0, L, -D); wall(K, 0, D, -1.5, E, [], c); K.prism([[0, E], [D, E], [D / 2, R - .1]], [], -.3, 0, c); F(L, -D, x0, -D); wall(K, 0, L - x0, -1.5, E, [1.6, 4.6, 7.4].flatMap(u => [1.6, 6.4, 10.6].map(y => ({u, y, w: 1.1, h: 1.9, ...bk}))), c); const gx = L - 13.6; K.prism([[gx, E], [L - x0, E], [L - 6.6, R - .1]], [], -.3, 0, c);
  // střecha do L: hřeben podél Skuherského a podél Kostelní, zaoblený roh okapu nahrazuje zkosení
  F(0, 0, L, 0); const o = .7, X = x0 - o, m = -D / 2, H = 6.6, sl = (...p) => slope(K, p, ti, M.TILE); sl([.5, o, E], [L, o, E], [L, m, R], [H, m, R]); sl([X, -D, E], [X, -.9, E], [H, m, R], [H, -D, R]); sl([X, -.9, E], [-.65, .25, E], [H, m, R]); sl([-.65, .25, E], [.5, o, E], [H, m, R]); sl([H, m, R], [H, -D, R], [13.6, -D, E]); sl([H, m, R], [L, m, R], [L, -D, E], [13.6, -D, E]);
  K.box(H, L, m - .12, m + .12, R - .08, R + .07, mix(ti, BK, .2), M.TILE); K.box(H - .12, H + .12, -D, m, R - .08, R + .07, mix(ti, BK, .2), M.TILE); K.box(.5, L, o - .02, o + .1, E - .12, E + .03, pi, M.SHEET); fw(0); K.box(0, LW, o - .02, o + .1, E - .12, E + .03, pi, M.SHEET); K.limb([LW - .1, o + .02, E - .05], [LW + .5, o - .5, E - .05], .07, .07, pi, M.SHEET, 5);
  // hranaté vikýře s přesahující stříškou
  const dorm = (u, w) => { const h0 = E + .55, h1 = E + 2.1; K.box(u - w / 2, u + w / 2, -4, -.9, h0 - .4, h1, dk, M.SHEET); K.glass(u, h0 + .2, w - .4, 1.05, -.88, 5, u * .17 % 1, w > 2.5 ? 4 : 2); K.box(u - w / 2 - .3, u + w / 2 + .3, -4.6, -.4, h1, h1 + .22, dk, M.SHEET); K.box(u - w / 2 - .15, u + w / 2 + .15, -4.4, -.6, h1 - .14, h1, mix(dk, [1, 1, 1], .08), M.SHEET); };
  fs(0); for (const u of [6.3, 10.2, 14.1, 18]) dorm(u, 1.9); fw(0); dorm(6.4, 4); for (const u of [.1, 9.2]) down(K, u, u > 1 ? 0 : .02, E, pi); fs(0); for (const u of [5.3, 17.55]) down(K, u, 0, E, pi); chimney(K, 8.5, -9.2, 17.6, 20.2); chimney(K, 19.4, -8.6, 18, 20.4);
}

export default [[S6, no6], [S8, no8], [S10, no10], [S7, no7], [S5, no5]];
