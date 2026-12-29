// Hroznová ulice podle fotografií: nárožní dům č. 1 s věžičkou (1898) a domy č. 2, 12, 14 a 22. Dvorní strany, boky a část střech jsou odhad.
import {M, hex, mix, arch, rect, face, trim, slope, site, hip} from '../kit.js';

const BK = [0, 0, 0], RED = hex(0x64262a), LT = hex(0xc9c2b2), TILE = hex(0x9c5138), GU = hex(0x4a4543), WD = hex(0x6b3a20), DK = hex(0x25272a);
// plochá výplň a mnohoúhelník těsně před zdí
const pl = (K, a, b, h0, h1, c, d = .015, k = 0) => K.quad(K.w(a, d, h0), K.w(b, d, h0), K.w(b, d, h1), K.w(a, d, h1), K.n(0, 1, 0), c, k);
const poly = (K, p, d, c, k = 0) => { const n = K.n(0, 1, 0), q = p.map(a => K.w(a[0], d, a[1])); for (let i = 2; i < q.length; i++) K.tri(q[0], q[i - 1], q[i], n, c, k); };
const oval = (u, h, a, b, n = 14) => Array.from({length: n}, (_, i) => [u + Math.cos(i / n * 6.2832) * a, h + Math.sin(i / n * 6.2832) * b]);
const dia = (K, u, h, a, b, c, d = .03) => poly(K, [[u - a, h], [u, h - b], [u + a, h], [u, h + b]], d, c);
// tenká kreslená čára a rostlinná úponka se dvěma závity
const line = (K, p, c, w = .03, d = .02) => { for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [x, y] = p[i], l = Math.hypot(x - a, y - b), s = -(y - b) / l * w / 2, t = (x - a) / l * w / 2; K.quad(K.w(a - s, d, b - t), K.w(x - s, d, y - t), K.w(x + s, d, y + t), K.w(a + s, d, b + t), K.n(0, 1, 0), c, 0); } };
const curl = (K, u, h, r, s, v, c, w) => { const p = []; for (let i = 0; i <= 6; i++) { const a = i * 1.05, q = r * (1 - i * .12); p.push([u + s * (r * .9 - Math.cos(a) * q), h + v * Math.sin(a) * q]); } line(K, p, c, w); };
// plochý rám okna a zeď s oblouky o méně hranách (šetří paměť)
const rim = (K, q, f, d, c, n = 4) => { const m = K.n(0, 1, 0), r = q.r || 0, a = r ? arch(q.u, q.y, q.w, q.h - r, r, n) : rect(q.u, q.y, q.w, q.h), b = r ? arch(q.u, q.y, q.w + f * 2, q.h - r, r + f, n) : rect(q.u, q.y, q.w + f * 2, q.h + f); for (let i = 1; i < a.length; i++) { const j = (i + 1) % a.length; K.quad(K.w(a[i][0], d, a[i][1]), K.w(b[i][0], d, b[i][1]), K.w(b[j][0], d, b[j][1]), K.w(a[j][0], d, a[j][1]), m, c); } };
const zed = (K, L, H, ws, {c, h0 = -1.5, dp = -.2, rev = c}) => { K.prism([[0, h0], [L, h0], [L, H], [0, H]], ws.map(q => q.r ? arch(q.u, q.y, q.w, q.h - q.r, q.r, q.w > 1.8 ? 10 : 4) : rect(q.u, q.y, q.w, q.h)), dp, 0, c, 0, rev); ws.forEach((q, i) => K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, dp + .06, q.t ?? 5, (i * .377 + L * .13) % 1, q.m ?? 2)); };
// římsa mezi u0 a u1; e0, e1 = o jakou část vysazení přesáhne konec (nároží .41)
const cor = (K, u0, u1, l, c, e0 = 0, e1 = 0) => { for (const [a, b, d] of l) K.box(u0 - d * e0, u1 + d * e1, -.2, d, a, b, c); };

// svislý prvek na zdi bez horní a spodní plochy
const lis = (K, a, b, d0, d1, h0, h1, c, k = 0) => { K.quad(K.w(a, d1, h0), K.w(b, d1, h0), K.w(b, d1, h1), K.w(a, d1, h1), K.n(0, 1, 0), c, k); for (const [u, n] of [[a, -1], [b, 1]]) K.quad(K.w(u, d0, h0), K.w(u, d1, h0), K.w(u, d1, h1), K.w(u, d0, h1), K.n(n, 0, 0), c, k); };

// ---------- č. 1: nároží U Černé věže, osa u běží od jihu k severu
const CS = {A: [102.9, 97.1], u: [.1828, .9832], box: [0, 15.9, -21.6, 0], at: [1, 8, 15], solid: []}, CL = 15.87, CW = 21.65, CC = 2.4;
const BE = hex(0xc9b08d), CR = hex(0xc4b498), SG = hex(0x68403a);
// sgrafito: tmavá výplň se světlou úponkou
const sgr = (K, a, b, h0, h1) => { pl(K, a, b, h0, h1, SG); const m = (a + b) / 2, w = b - a, h = h1 - h0; if (h < w * 1.4) { line(K, oval(m, h0 + h / 2, w * .3, h * .3, 5).concat([[m + w * .3, h0 + h / 2]]), LT, .06); return; }
  line(K, [[m, h0 + .1], [m, h1 - .1]], LT, .05); for (let y = h0 + .3, i = 0; y < h1 - .2; y += .62, i++) for (const e of [-1, 1]) line(K, [[m, y - .16], [m + e * w * .36, y - .03], [m + e * w * .26, y + .22]], LT, .05); };
const okno = (K, q, f = .13) => { rim(K, q, f, .04, LT); lis(K, q.u - q.w / 2 - .18, q.u + q.w / 2 + .18, 0, .12, q.y - .12, q.y, LT); };
function wing(K, L, pv, si, {e0 = 0, e1 = 0, door = -1, mural = null}) {
  const G = [...pv.map(u => ({u, y: 1.1, w: 1.7, h: 2.6, t: 1, m: 1})), ...si.map((u, i) => i == door ? {u, y: .1, w: 1.25, h: 3.3, r: .6, t: 2} : {u, y: 1.1, w: 1.1, h: 2.6, t: 1, m: 1})];
  const P1 = pv.flatMap(u => [-.55, .55].map(e => ({u: u + e, y: 5.6, w: .8, h: 2.3, r: .4, m: 1}))), P2 = P1.map(q => ({...q, y: 10})), S1 = si.map(u => ({u, y: 5.6, w: 1, h: 2.35})), S2 = si.map(u => ({u, y: 10, w: .85, h: 2.1, r: .42, m: 1}));
  zed(K, L, 4.6, G, {c: BE, rev: DK, dp: -.2}); zed(K, L, 13.8, [...P1, ...P2, ...S1, ...S2], {c: CR, h0: 4.6, rev: RED, dp: -.18});
  K.box(0, L, -.1, .1, -1.5, .75, hex(0x8f897e), M.STONE); for (const h of [4.1]) pl(K, 0, L, h, h + .04, mix(BE, BK, .3));
  cor(K, 0, L, [[4.5, 4.75, .22], [4.75, 4.9, .4], [9.3, 9.5, .16]], LT, e0, e1); cor(K, 0, L, [[5.3, 5.42, .08], [12.55, 12.68, .1], [13.5, 13.75, .2]], LT, e0, e1); cor(K, 0, L, [[13.75, 14.1, .42], [14.1, 14.4, .62]], LT, e0, e1); K.box(-e0 * .7, L + e1 * .7, .5, .72, 14.4, 14.5, GU, M.SHEET);
  // vlys pod hlavní římsou
  pl(K, 0, L, 12.7, 13.48, SG); { const n = Math.round(L / 1.05), w = L / n; for (let i = 0; i < n; i++) { const u = (i + .5) * w, s = i % 2 ? -1 : 1; line(K, [[u - w * .5, 13.1], [u - w * .25, 13.1 + s * .25], [u, 13.1], [u + w * .25, 13.1 - s * .25], [u + w * .5, 13.1]], LT, .07); dia(K, u - w * .25, 13.1 - s * .1, .09, .13, LT); } }
  for (const q of [...P1, ...P2, ...S2]) okno(K, q, .11); for (const q of S1) { rim(K, q, .16, .05, LT); K.box(q.u - .9, q.u + .9, 0, .26, 8.2, 8.34, LT); poly(K, oval(q.u, 8.85, .32, .38, 8), .1, LT); dia(K, q.u, 8.62, .7, .14, LT); }
  for (const u of pv) {   // rizalit: pilastry, oblouková nadokenní římsa, štítek ve střeše
    for (const e of [-1, 1]) { lis(K, u + e * 1.8 - .17, u + e * 1.8 + .17, 0, .1, 4.9, 12.6, LT, 0); sgr(K, u + e * 1.33 - .24, u + e * 1.33 + .24, 9.95, 11.5); sgr(K, u + e * 1.33 - .24, u + e * 1.33 + .24, 11.62, 12.3); lis(K, u + e * 1.8 - .2, u + e * 1.8 + .2, 0, .26, 12.6, 13.6, LT, 0); }
    K.box(u - 1.35, u + 1.35, 0, .3, 8.25, 8.4, LT); K.prism(arch(u, 8.4, 2.3, 0, .72, 8).slice(2), [arch(u, 8.45, 1.8, 0, .48, 8).slice(2)], 0, .28, LT); poly(K, arch(u, 8.45, 1.8, 0, .48, 8).slice(2), .05, SG); dia(K, u, 8.65, .35, .14, LT, .07);
    const w = [-.42, .42].map(e => arch(u + e, 15.1, .5, .75, .25, 6)); K.prism([[u - 1.75, 14.4], [u + 1.75, 14.4], [u + 1.7, 14.72], [u + 1.3, 14.91], [u + 1.05, 15.3], [u + 1, 16.38], [u + .7, 16.51], [u + .55, 17.15], [u, 17.54], [u - .55, 17.15], [u - .7, 16.51], [u - 1, 16.38], [u - 1.05, 15.3], [u - 1.3, 14.91], [u - 1.7, 14.72]], w, -.3, .05, LT, 0, SG, true);
    for (const e of [-.42, .42]) K.glass(u + e, 15.04, .6, 1.1, -.15, 5, .3, 1); K.box(u - 1.15, u + 1.15, -.1, .2, 16.35, 16.55, LT); K.box(u - .95, u + .95, -4.2, -.3, 14.4, 16.32, hex(0x5d5552), M.SHEET); K.lathe(u, -.12, 17.47, [[.14, 0], [.04, .2], [.15, .42], [0, 1.25]], 4, DK, M.SHEET);
  }
  // sgrafita mezi okny druhého patra
  const A = [...si].sort((a, b) => a - b); for (let i = 1; i < A.length; i++) { const m = (A[i] + A[i - 1]) / 2, w = Math.min(.42, (A[i] - A[i - 1]) / 2 - .62); if (w > .15 && m != mural) sgr(K, m - w, m + w, 9.95, 12.35); } 
  if (mural) for (const [h, a, b] of [[5.6, 0x8c3f34, 0x41526a], [9.7, 0xb59a6a, 0x6a4a36]]) { pl(K, mural - .52, mural + .52, h, h + 2.6, hex(0xa98448), .03); poly(K, [[mural - .38, h + .15], [mural + .38, h + .15], [mural + .26, h + 1.4], [mural + .15, h + 1.8], [mural - .15, h + 1.8], [mural - .26, h + 1.4]], .04, hex(a)); poly(K, [[mural - .1, h + .15], [mural + .3, h + .15], [mural + .2, h + 1.3]], .05, hex(b)); poly(K, oval(mural, h + 2, .16, .2, 8), .05, hex(0xc9a183)); }
}
function csob(K, z) {
  const F = site(K, CS, z), rf = hex(0x5b4b47), h = 14.45, R = 17.5, e = .45, wl = hex(0xaaa292);
  // východní průčelí s balkonem
  F(0, 0, CL - CC, 0); wing(K, CL - CC, [11.45], [1.15, 2.85, 6.35, 8.1], {e1: .41, mural: 4.6}); for (const [a, b] of [[1.15, 2.85], [6.35, 8.1]]) sgr(K, (a + b) / 2 - .2, (a + b) / 2 + .2, 9.95, 12.35);
  K.box(.5, 7.2, 0, 1.1, 9.3, 9.52, LT); K.box(.5, 7.2, .88, 1.08, 10.2, 10.34, LT); for (const u of [.65, 3.85, 7.05]) K.box(u - .16, u + .16, .84, 1.12, 9.52, 10.4, LT, 0, false); for (let u = 1; u < 6.9; u += .38) if (Math.abs(u - 3.85) > .2) lis(K, u - .055, u + .055, .92, 1.03, 9.52, 10.2, LT, 0);
  for (const u of [.8, 2, 3.75, 5.45, 7]) { K.box(u - .15, u + .15, 0, .9, 8.85, 9.3, LT); K.box(u - .14, u + .14, 0, .45, 8.2, 8.85, LT); }
  // severní průčelí do Hroznové
  F(CL, -CC, CL, -CW); wing(K, CW - CC, [2.05, 17.1], [5.4, 8.1, 10.8, 13.5], {e0: .41, door: 2}); { K.box(9.9, 11.7, 0, .35, 3.75, 3.95, LT); }
  // prapory banky
  for (const [f, u] of [[[0, 0, CL - CC, 0], 9.35], [[CL, -CC, CL, -CW], 4.1]]) { F(...f); K.box(u - .025, u + .025, .35, 1.05, 6.9, 9, hex(0x1f86bd), M.SHEET); K.box(u - .025, u + .025, .35, 1.05, 6.1, 6.9, LT, M.SHEET); K.box(u - .03, u + .03, 0, 1.1, 9, 9.06, DK, M.SHEET); K.box(u - .03, u + .03, 0, 1.1, 6.04, 6.1, DK, M.SHEET); }
  // okosené nároží: vchod pod arkýřem, dvě oblouková okna nad sebou
  const w = F(CL - CC, 0, CL, -CC), m = w / 2, D = .4; face(K, w, 4.6, [{u: m, y: .05, w: 1.9, h: 3.75, r: .95, t: 2}], {c: BE, k: 0, rev: LT, dp: -.45}); rim(K, {u: m, y: .05, w: 1.9, h: 3.75, r: .95}, .2, .04, LT, 10);
  for (const s of [-1, 1]) { const u = m + s * 1.38; K.box(u - .2, u + .2, 0, .5, 3.95, 4.5, LT); K.box(u - .17, u + .17, 0, .36, 3.3, 3.95, LT); K.box(u - .14, u + .14, 0, .2, 2.75, 3.3, LT); K.box(m + s * 1.38 - .2, m + s * 1.38 + .2, 0, .05, 1.5, 2.5, hex(0x1f86bd), M.SHEET); }
  { const a = {u: m, y: 5.7, w: 1.5, h: 2.75, r: .55}, b = {u: m, y: 10.3, w: 1.45, h: 2.55, r: .72}, u0 = .02, u1 = w - .02;
    K.prism([[u0, 4.6], [u1, 4.6], [u1, 14.4], [u0, 14.4]], [a, b].map(q => arch(q.u, q.y, q.w, q.h - q.r, q.r, 7)), -.2, D, CR, 0, RED); for (const q of [a, b]) { K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, D - .16, 5, .4, 2); rim(K, q, .18, D + .05, LT, 7); }
    const X = (l, c = LT) => { for (const [p, q, d] of l) K.box(-.41 * (d - .3) + .02, w + .41 * (d - .3) - .02, -.2, d, p, q, c); };
    X([[4.5, 4.75, D + .15], [4.75, 4.92, D + .35], [5.42, 5.58, D + .12], [8.95, 9.1, D + .12], [9.1, 9.3, D + .32], [10.05, 10.2, D + .14], [13.4, 13.55, D + .1], [14.05, 14.2, D + .2], [14.2, 14.42, D + .42]]);
    for (const s of [-1, 1]) { for (const [p, q] of [[5.58, 8.95], [10.2, 13.4]]) { lis(K, m + s * 1.44 - .19, m + s * 1.44 + .19, D, D + .1, p, q, LT, 0); K.box(m + s * 1.44 - .24, m + s * 1.44 + .24, D, D + .18, q - .45, q, LT); poly(K, oval(m + s * .98, q - .38, .1, .12, 6), D + .02, SG); } }
    // znak nad oknem prvního patra, letopočetní páska
    K.prism(arch(m, 9.3, 1.5, 0, .75, 8).slice(2), [], D, D + .3, LT); K.prism([[m - .28, 9.85], [m, 9.35], [m + .28, 9.85], [m + .28, 9.98], [m - .28, 9.98]], [], D + .3, D + .42, mix(LT, BK, .15)); dia(K, m, 5.18, .32, .16, LT, D + .02);
    pl(K, .25, w - .25, 13.6, 14, SG, D + .02); for (let i = 0; i < 11; i++) pl(K, .5 + i * .225, .57 + i * .225 + (i % 3 ? 0 : .05), 13.68, 13.92, LT, D + .035);
    for (const h of [10.24]) { K.box(m - .8, m + .8, D + .1, D + .16, h + .3, h + .34, DK, M.SHEET); for (let i = 0; i < 6; i++) lis(K, m - .77 + i * .3, m - .74 + i * .3, D + .11, D + .15, h, h + .32, DK, M.SHEET); }
  }
  // věžička: čtyři stěny se sgrafity, rozšířená podstřešní část, strmá střecha s mříží
  { const c = m, q = -w / 2 + .3, a = w / 2 - .12; const P = (o, y) => [[c - o, q + o, y], [c + o, q + o, y], [c + o, q - o, y], [c - o, q - o, y]], ring = (o, y, o1, y1, col, k) => { const A = P(o, y), B = P(o1, y1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n = [[0, 1], [1, 0], [0, -1], [-1, 0]][i], l = Math.hypot(y1 - y, o1 - o), t = (y1 - y) / l, s = -(o1 - o) / l; K.quad(K.w(...A[i]), K.w(...A[j]), K.w(...B[j]), K.w(...B[i]), K.n(n[0] * t, n[1] * t, s), col, k); } };
    ring(a, 14.4, a, 15.8, LT, 0); ring(a, 15.8, a + .6, 16.75, SG, 0); ring(a + .72, 16.75, a + .85, 17, DK, M.SHEET); ring(a + .6, 16.76, a + .72, 16.75, DK, M.SHEET); ring(a + .85, 17, a + .2, 17.45, rf, M.SLATE); ring(a + .2, 17.45, .42, 22.1, rf, M.SLATE); K.box(c - .5, c + .5, q - .5, q + .5, 22.05, 22.18, DK, M.SHEET);
    const o = [CL - CC / 2, -CC / 2], r = .7071, f0 = {...K.f};
    for (let i = 0; i < 4; i++) { const g = K.f, C = K.w(c, q, 0), nx = [g.nx, g.ux, -g.nx, -g.ux][i], ny = [g.ny, g.uy, -g.ny, -g.uy][i], ux = -ny, uy = nx; K.f = {ax: C[0] + nx * a - ux * a, ay: -C[2] + ny * a - uy * a, ux, uy, nx, ny, z: f0.z};
      const W = a * 2; for (let j = 0; j < 3 && i != 2; j++) { const u = W * (j + .5) / 3; pl(K, u - .38, u + .38, 14.75, 15.6, SG, .02); poly(K, [[u - .12, 14.85], [u + .12, 14.85], [u + .06, 15], [u + .22, 15.2], [u - .22, 15.2], [u - .06, 15]], .035, LT); for (const s of [-1, 0, 1]) line(K, [[u, 15.2], [u + s * .22, 15.5]], LT, .06, .035); }
      for (let j = 0; j < 4; j++) { const u = Math.max(.08, Math.min(W - .08, W * j / 3)); lis(K, u - .08, u + .08, 0, .12, 14.7, 15.8, LT, 0); }
      for (let j = 0; j < 4 && i != 2; j++) { const u = W * j / 3; { const x = u + (u - W / 2) * .3; K.quad(K.w(u - .1, .05, 15.8), K.w(u + .1, .05, 15.8), K.w(x + .18, .64, 16.72), K.w(x - .18, .64, 16.72), K.n(0, .84, -.54), LT); } if (j < 3) { const v = u + W / 6; for (const s of [-1, 1]) { const y = [.24, 16.15], n = K.n(0, .84, -.54); K.quad(K.w(v + s * .1, .16, 16), K.w(v + s * .4, .5, 16.55), K.w(v + s * .28, .5, 16.55), K.w(v, .16, 16), n, LT, 0); } } }
      { const u = a; K.box(u - .36, u + .36, -.62, .1, 17.5, 17.95, rf, M.SHEET); K.prism(arch(u, 17.95, .72, 0, .32, 6).slice(2), [], -.8, .1, rf, M.SHEET); pl(K, u - .24, u + .24, 17.6, 17.95, DK, .12); }
      // chrliče na rozích okapu
      { const A = K.w(-.6, .8, 17), B = K.w(-.8, .6, 17), C = K.w(-1.2, 1.4, 17.3), E = K.w(-1.4, 1.2, 17.3), G = K.w(-1.25, 1.25, 16.85); K.quad(A, B, E, C, K.n(0, 0, 1), DK, M.SHEET); K.tri(A, G, C, K.n(.6, .6, -.5), DK, M.SHEET); K.tri(B, G, E, K.n(-.6, -.6, -.5), DK, M.SHEET); K.tri(A, B, G, K.n(0, 0, -1), DK, M.SHEET); K.tri(C, E, G, K.n(-.7, .7, 0), DK, M.SHEET); }
      K.f = g; }
    for (const s of [-1, 1]) for (const t of [-1, 1]) K.lathe(c + s * .42, q + t * .42, 22.18, [[.04, 0], [.03, .55], [.14, .76], [.03, 1], [0, 1.5]], 4, DK, M.SHEET); for (const y of [.42]) { for (const s of [-1, 1]) { K.box(c - .42, c + .42, q + s * .42 - .02, q + s * .42 + .02, 22.18 + y, 22.22 + y, DK, M.SHEET); K.box(c + s * .42 - .02, c + s * .42 + .02, q - .42, q + .42, 22.18 + y, 22.22 + y, DK, M.SHEET); } }
  }
  // střecha do L kolem dvorku, zadní zdi
  F(0, 0, CL, 0); { const v = h + (R - h) * (CC / 2 + e) / (7 + e), u = CL - 7; for (const p of [[[0, e, h], [CL - CC, e, h], [CL - CC / 2, -CC / 2, v], [u, -7, R], [0, -7, R]], [[CL + e, -CC, h], [CL + e, -CW, h], [u, -CW, R], [u, -7, R], [CL - CC / 2, -CC / 2, v]], [[0, -7, R], [u, -7, R], [3.3, -14.2, 14.2], [0, -14.2, 14.2]], [[u, -7, R], [u, -CW, R], [3.3, -CW, 14.2], [3.3, -14.2, 14.2]]]) slope(K, p, rf, M.SLATE); slope(K, [[0, -14.2, 7], [3.3, -14.2, 7], [3.3, -CW, 7], [0, -CW, 7]], GU, M.SHEET); K.box(2.2, 3.4, -8.4, -7.6, 16, 18.6, hex(0x9a8f80)); K.box(8, 8.8, -17.4, -16, 16, 18.7, hex(0x9a8f80)); }
  F(CL, -CW, 0, -CW); K.prism([[0, -1.5], [CL, -1.5], [CL, 7], [CL - 3.3, 7], [CL - 3.3, 14.2], [7, R], [0, h]], [], -.2, 0, wl); F(0, -CW, 0, 0); K.prism([[0, -1.5], [CW, -1.5], [CW, h], [CW - 7, R], [CW - 14.2, 14.2], [CW - 14.2, 7], [0, 7]], [], -.2, 0, wl);
  let l = F(3.3, -CW, 3.3, -14.2); zadni(K, l, 14.2, [[1.8, 8], [5.2, 8], [1.8, 11.2], [5.2, 11.2]], wl, 6.9); l = F(3.3, -14.2, 0, -14.2); zadni(K, l, 14.2, [[1.65, 8], [1.65, 11.2]], wl, 6.9);
}

// zeď do dvora: okna leží v líci, bez ostění
const zadni = (K, L, H, ws, c, h0 = -1.5) => { K.prism([[0, h0], [L, h0], [L, H], [0, H]], [], -.05, 0, c); ws.forEach(([u, y], i) => K.glass(u, y, 1, 1.5, .02, 5, i * .377 % 1, 2)); };
// zadní a boční zdi řadového domu: šířka W, hloubka D, okap H
const back = (K, F, W, D, H, c, n = 2, fl = [4.3]) => { F(W, 0, W, -D); K.prism([[0, -1.5], [D, -1.5], [D, H], [0, H]], [], -.15, 0, c); F(0, -D, 0, 0); K.prism([[0, -1.5], [D, -1.5], [D, H], [0, H]], [], -.15, 0, c); F(W, -D, 0, -D); zadni(K, W, H, fl.flatMap(y => Array.from({length: n}, (_, i) => [W * (i + .5) / n, y])), c); };
const pipe = (K, u, H, c = GU) => { K.box(u - .05, u + .05, .06, .16, 0, H, c, M.SHEET, false); K.box(u - .14, u + .14, .02, .26, H - .1, H + .2, c, M.SHEET); };

// ---------- č. 14: růžový dům s oválným obrazem Panny Marie, dole dřevěný výkladec
const H14 = {A: [136.25, 117.85], u: [.9973, -.0733], box: [0, 6.8, -13.1, 0], at: [1, 3.4, 6], solid: []};
function dum14(K, z) {
  const F = site(K, H14, z), W = 6.8, D = 13.1, c = hex(0xc9a79a), t = hex(0xc5bda9), gr = hex(0x55575e), H = 9.1, w = [{u: 1.05, y: 4, w: .92, h: 1.55}, {u: 4, y: 4, w: .92, h: 1.55}, {u: 5.55, y: 4, w: .92, h: 1.55}, {u: 3.45, y: 7.2, w: .78, h: .95, t: 0}];
  F(0, 0, W, 0); face(K, W, H, w.map(q => ({t: 0, ...q})), {c, k: 0, h0: 3.35, dp: -.2}); for (const q of w) { trim(K, q, t, {f: .15, sill: q.y < 5}); }
  // obraz: světlý rám, vínové pozadí, modrý šat, vlasy, tvář a koruna
  { const u = 3.47, h = 6.38; K.prism(oval(u, h, .54, .7, 14), [oval(u, h, .42, .57, 14)], 0, .09, t); poly(K, oval(u, h, .43, .58, 14), .02, hex(0x3a1a20)); poly(K, [[u - .19, h - .46], [u + .19, h - .46], [u + .11, h], [u + .12, h + .2], [u - .12, h + .2], [u - .11, h]], .035, hex(0x4a80a8)); poly(K, oval(u, h + .27, .1, .15, 8), .03, hex(0x8a5230)); poly(K, oval(u, h + .28, .06, .08, 8), .045, hex(0xc9a48c)); poly(K, [[u - .08, h + .37], [u + .08, h + .37], [u + .12, h + .46], [u - .12, h + .46]], .045, hex(0xa88a4a)); pl(K, u - .02, u + .02, h - .4, h + .05, hex(0x8a7a40), .045); poly(K, oval(u, h + .06, .035, .07, 6), .05, hex(0xc9a48c)); poly(K, oval(u, h - .48, .22, .06, 8), .04, hex(0xa9a4a0)); for (const s of [-1, 1]) poly(K, [[u + s * .13, h + .38], [u + s * .27, h + .34], [u + s * .24, h + .44]], .04, hex(0xc0b8b0)); for (const [a, b] of [[-.28, .1], [-.3, -.12], [.28, .08], [.3, -.14]]) dia(K, u + a, h + b, .018, .018, hex(0xa88a4a), .035); }
  cor(K, 0, W, [[3.35, 3.47, .16], [8.85, 8.97, .1], [8.97, 9.12, .22]], t); K.box(0, W, .2, .34, 9.12, 9.24, GU, M.SHEET); pipe(K, W - .1, 7.2);
  // výkladec
  K.prism([[0, -1.5], [W, -1.5], [W, 3.35], [0, 3.35]], [rect(.78, .15, .9, 2.4), rect(3.9, .4, 1.4, 2.15), rect(5.08, .15, .75, 2.4), rect(6.12, .4, 1.05, 2.15)], -.12, 0, WD, M.WOOD); K.glass(.78, .1, 1, 2.5, -.1, 2, .2, 1); K.glass(3.9, .35, 1.5, 2.25, -.1, 1, .5, 1, 0); K.glass(5.08, .1, .85, 2.5, -.1, 2, .7, 1); K.glass(6.12, .35, 1.15, 2.25, -.1, 1, .6, 1, 0);
  K.box(1.3, 3.12, 0, .04, .15, 2.55, hex(0x8f9095)); K.box(0, W, 0, .06, 2.62, 3.33, gr, M.SHEET); K.box(1.3, W, 0, .05, -.5, .25, hex(0xa09d98), M.STONE); { const a = [.45, .08, 2.85], b = [W - .25, .08, 2.85], n = K.n(0, .5, .86); K.quad(K.w(...a), K.w(...b), K.w(b[0], .5, 2.62), K.w(a[0], .5, 2.62), n, hex(0x5a5f6a), M.SHEET); K.box(.45, W - .25, .47, .5, 2.42, 2.62, hex(0x5a5f6a), M.SHEET); }
  for (const u of [.78, 5.08]) K.box(u - .4, u + .4, -.08, .03, 1.15, 1.25, WD, M.WOOD);
  back(K, F, W, D, H, mix(c, BK, .1)); F(0, 0, W, 0); hip(K, [0, W, -D, .3], 9.15, 10.3, TILE, M.TILE);
}

// ---------- č. 12: šedomodrý dům se dvěma oblouky
const H12 = {A: [143.03, 117.35], u: [.9962, -.0866], box: [0, 8.3, -20.5, 0], at: [1, 4, 8], solid: []};
function dum12(K, z) {
  const F = site(K, H12, z), W = 8.25, D = 20.4, c = hex(0xa2a7b3), t = hex(0x8d929f), us = [1.55, 4.15, 6.75], a = us.map(u => ({u, y: 4.6, w: .95, h: 1.5})), b = us.map(u => ({u, y: 7, w: .92, h: 1.1})), o = [{u: 2.05, y: .05, w: 2.3, h: 2.75, r: 1, t: 2}, {u: 5.95, y: .35, w: 2.9, h: 2.5, r: 1.05, t: 1, m: 1}];
  F(0, 0, W, 0); zed(K, W, 8.6, [...o, ...a, ...b], {c, dp: -.25}); for (const q of o) rim(K, q, .16, .04, t, 10);
  for (const q of [...a, ...b]) { rim(K, q, .15, .04, t); lis(K, q.u - .62, q.u + .62, 0, .06, q.y - .13, q.y, t); } for (const u of us) { K.box(u - .85, u + .85, 0, .24, 6.4, 6.53, t); pl(K, u - .6, u + .6, 3.9, 4.35, t); for (const e of [-.4, -.13, .13, .4]) poly(K, oval(u + e, 4.12, .1, .16, 6), .03, c); }
  for (const h of [.6, 1.2, 1.8, 2.4]) for (const [p, q] of [[0, .7], [3.4, 4.3], [7.6, W]]) pl(K, p, q, h, h + .03, mix(c, BK, .35)); cor(K, 0, W, [[3.55, 3.75, .14], [8.45, 8.65, .12], [8.65, 8.85, .28], [8.85, 9, .42]], t); K.box(0, W, .4, .54, 9, 9.12, GU, M.SHEET); pipe(K, W - .08, 8.2);
  K.ball(4.35, .3, 3.35, .3, DK, M.SHEET, 1, 5);
  back(K, F, W, D, 9, mix(c, BK, .1)); F(0, 0, W, 0); hip(K, [0, W, -D, .5], 9.03, 12.5, hex(0x7d4a3a), M.TILE);
}

// ---------- č. 22: renesanční dům se štítem a sgrafity
const H22 = {A: [72.6, 129.5], u: [.9921, -.1258], box: [0, 7.16, -18.9, 0], at: [1, 3.5, 6], solid: []};
function dum22(K, z) {
  const F = site(K, H22, z), W = 7.14, D = 18.8, c = hex(0xc2c0b9), t = hex(0xb9b6ae), g = hex(0x72716d), H = 7.3, o = [1.62, 3.55, 5.46], wd = hex(0x8a4c25), C = 3.62, L = (...a) => line(K, a, g, .025);
  const w = o.map(u => ({u, y: 4.8, w: .92, h: 1.22}));
  F(0, 0, W, 0); face(K, W, H, [{u: 1.55, y: 1.02, w: .96, h: 1.5}, {u: 4.85, y: .05, w: 1.88, h: 2.65, r: .62, t: 2, m: 2}, ...w], {c, k: 0, dp: -.22, rev: wd}); for (const q of [...w, {u: 1.55, y: 1.02, w: .96}]) K.box(q.u - .52, q.u + .52, -.1, .08, q.y - .08, q.y, hex(0x6a4030), M.SHEET);
  K.box(0, W, -.1, .05, -1.5, .95, t); cor(K, 0, W, [[3.5, 3.66, .12], [7.12, 7.3, .1], [7.3, 7.48, .24], [7.48, 7.6, .36]], t);
  // kreslené orámování: nárožní pásy, vlysy, nadokenní štítky
  for (const h of [3.72, 4.18, 4.66]) L([.05, h], [W - .05, h]); L([.1, 3], [W - .1, 3]); L([2.7, 1], [2.7, 3]); L([3.15, 1], [3.15, 3]); L([.72, 1], [.72, 3]); L([6.4, 1], [6.4, 3]);
  for (const s of [.08, .42, W - .42, W - .08]) L([s, .97], [s, 7.1]);
  { const f = mix(c, g, .3); pl(K, .08, W - .08, 3.72, 4.66, f, .012); pl(K, .72, W - .74, 3, 3.48, f, .012); for (const u of [.08, W - .42]) pl(K, u, u + .34, .97, 7.1, f, .011); for (const u of o) for (const s of [-1, 1]) pl(K, u + s * .64 - .14, u + s * .64 + .14, 4.7, 6.2, f, .012); for (const s of [-1, 1]) { poly(K, [[C + s * 2.87, 7.65], [C + s * 1.5, 7.65], [C + s * 1.5, 9.38], [C + s * 1.68, 9.38]], .012, f); poly(K, [[C + s * 1.15, 7.65], [C + s * .55, 7.65], [C + s * .55, 9], [C + s * 1.15, 9]], .012, f); } pl(K, C - 1.5, C + 1.5, 9, 9.38, f, .012); }
  for (let i = 0; i < 9; i++) { const u = .75 + i * .7; curl(K, u - .22, 4.42, .24, 1, i % 2 ? 1 : -1, g, .025); if (i < 8) curl(K, u, 3.95, .24, 1, i % 2 ? -1 : 1, g, .025); if (i != 2) curl(K, u - .2, 3.24, .24, 1, i % 2 ? 1 : -1, g, .03); }
  for (const u of [.25, W - .25]) for (let i = 0; i < 6; i++) curl(K, u - .12, 1.35 + i * 1.06, .19, 1, i % 2 ? 1 : -1, g, .025);
  for (const u of o) { L([u - .85, 6.22], [u + .85, 6.22]); L([u - .8, 6.32], [u + .8, 6.32]); for (const s of [-1, 1]) { curl(K, u + s * .12, 6.55, .24, s, 1, g, .03); curl(K, u + s * .5, 6.48, .18, s, 1, g, .025); L([u + s * .78, 4.7], [u + s * .78, 6.2]); curl(K, u + s * .52, 5.45, .16, s, 1, g, .025); } dia(K, u, 6.8, .06, .13, g, .02); }
  // štít s křivkou a obloukovou korunní římsou
  { const h = 7.6, S = [[.28, h], [.28, 8.75], [.95, 8.85], [1.45, 9.15], [1.8, 9.6], [1.95, 10.2]], R = S.map(([u, y]) => [2 * C - u, y]).reverse(); K.prism([...S, [2.7, 10.35], [C, 10.55], [2 * C - 2.7, 10.35], ...R], [arch(3.62, 7.7, .95, .85, .3, 8), rect(2.3, 8.15, .24, .34), rect(4.95, 8.15, .24, .34)], -.4, 0, c, 0, t, true);
    K.box(3.1, 4.14, -.2, -.1, 7.65, 8.9, hex(0xa87a2c), M.WOOD); for (let i = 0; i < 6; i++) K.box(3.24, 4, -.1, -.05, 7.78 + i * .14, 7.85 + i * .14, DK, M.WOOD, false); K.box(2.1, 5.2, -.35, -.3, 8.1, 8.55, DK, 0, false);
    const Z = [[1.66, 10.2], [2.35, 10.2], [2.8, 10.4], [3.62, 10.56], [4.44, 10.4], [4.89, 10.2], [5.58, 10.2]]; for (const [a, b, d, col, k] of [[0, .14, .12, t, 0], [.14, .32, .26, t, 0], [.32, .42, .4, TILE, M.TILE]]) K.prism([...Z.map(([u, y]) => [u, y + a]), ...[...Z].reverse().map(([u, y]) => [u, y + b])], [], -.45, d, col, k, null, true);
    for (const s of [-1, 1]) { K.box(C + s * 2.9 - .5, C + s * 2.9 + .5, -.45, .06, 8.78, 8.84, GU, M.SHEET); L([C + s * 3.1, 7.7], [C + s * 1.75, 9.25]); L([C + s * 2.55, 7.7], [C + s * 1.55, 8.85]); for (let i = 0; i < 4; i++) curl(K, C + s * (2.62 - i * .4), 7.85 + i * .42, .24, s, i % 2 ? 1 : -1, g, .028); curl(K, C + s * .3, 9.15, .2, s, 1, g, .028); curl(K, C + s * .8, 9.12, .18, s, -1, g, .028); curl(K, C + s * .75, 8, .14, s, 1, g, .025); } L([1.87, 9.4], [5.37, 9.4]); }
  // tašky na spodní římse
  slope(K, [[0, .42, 7.58], [W, .42, 7.58], [W, 0, 7.74], [0, 0, 7.74]], TILE, M.TILE); for (let i = 0; i < 16; i++) { const u = (i + .5) * W / 16; lis(K, u - .08, u + .08, .3, .45, 7.54, 7.65, TILE); }
  pipe(K, W - .06, 7.6);
  // vrata: ocelové pásy
  for (const h of [.75, 1.35, 1.75]) K.box(3.95, 5.75, -.1, -.07, h, h + .025, DK, M.SHEET); K.box(4.8, 4.9, -.12, -.05, .05, 2.65, wd, M.WOOD);
  const E = 8.3; back(K, F, W, D, E, t); F(W, -D, 0, -D); poly(K, [[0, E], [W, E], [C, 10.9]], 0, t); F(0, 0, W, 0); slope(K, [[-.1, -.3, E], [-.1, -D - .2, E], [C, -D - .2, 10.35], [C, -.3, 10.35]], hex(0x8a4a38), M.TILE); slope(K, [[W + .1, -.3, E], [W + .1, -D - .2, E], [C, -D - .2, 10.35], [C, -.3, 10.35]], hex(0x8a4a38), M.TILE);
}

// ---------- č. 2: dům s keramickými pásy a nízkým trojúhelníkovým štítem
const H2 = {A: [182.35, 112.5], u: [.9905, -.1373], box: [0, 10.1, -13.4, 0], at: [1, 5, 9], solid: []};
function dum2(K, z) {
  const F = site(K, H2, z), W = 10.15, D = 13.2, c = hex(0xb6b3ab), pk = hex(0xb08a86), br = hex(0x9c5535), gl = hex(0x9c8a72), H = 10.8, X = [2.72, 4.36, 6, 7.64], rd = hex(0x6a2a26);
  F(0, 0, W, 0); face(K, W, 4.5, [{u: 2.5, y: .7, w: 2.6, h: 2.5, t: 1, m: 1}, {u: 5.1, y: .7, w: 1.7, h: 2.5, t: 1, m: 1}, {u: 7.4, y: .7, w: 1.9, h: 2.5, t: 1, m: 1}, {u: 9.1, y: .05, w: 1, h: 2.75, t: 2}], {c: pk, k: 0, rev: rd, dp: -.25});
  face(K, W, H, [...X.map(u => ({u, y: 4.85, w: 1.36, h: 1.7})), ...X.map(u => ({u, y: 8.3, w: .88, h: 1.45}))], {c, k: 0, h0: 4.5, rev: rd, dp: -.22}); cor(K, 0, W, [[3.7, 3.85, .1], [3.85, 4.05, .24]], pk);
  // keramika: krajní pásy ve spáře, úzké pruhy mezi okny
  for (const [a, b] of [[.34, 1.58], [8.78, 9.86]]) { pl(K, a, b, 4.05, 10.4, br); for (let i = 1; i < 5; i++) pl(K, a + (b - a) * i / 5 - .012, a + (b - a) * i / 5 + .012, 4.05, 10.4, gl, .025); for (let h = 4.3; h < 10.3; h += .25) pl(K, a, b, h, h + .022, gl, .025); for (let i = 0; i < 13; i++) { const x = i * 7 % 5, y = i * 11 % 25; pl(K, a + (b - a) * x / 5 + .02, a + (b - a) * (x + 1) / 5 - .02, 4.08 + y * .25, 4.28 + y * .25, hex(i % 2 ? 0xb07a48 : 0x8a4029), .02); } }
  for (const u of [3.54, 5.18, 6.82]) { pl(K, u - .13, u + .13, 8.2, 10.2, br, .02); K.box(u - .14, u + .14, 0, .1, 4.8, 6.6, c, 0, false); }
  for (const u of [.17, 1.7, 8.66, W - .15]) { K.box(u - .11, u + .11, 0, .16, 4.55, H, c, 0, false); K.box(u - .115, u + .115, 0, .165, 4.05, 4.55, pk, 0, false); } K.box(1.8, 8.56, 0, .14, 4.65, 4.8, c); K.box(1.8, 8.56, 0, .06, 4.05, 4.65, pk); K.box(1.8, 8.56, 0, .14, 8.05, 8.2, c); K.box(1.8, 8.56, 0, .15, 8.2, 8.24, GU, M.SHEET);
  cor(K, 0, W, [[10.4, 10.55, .2], [10.55, 10.8, .42]], c); K.box(0, W, .1, .46, 10.8, 10.84, GU, M.SHEET); K.box(0, W, -.45, .02, 10.8, 11.45, c); K.box(0, W, -.5, .08, 11.45, 11.5, GU, M.SHEET);
  { const m = W / 2; K.prism([[1.55, 10.84], [W - 1.55, 10.84], [W - 1.55, 11.55], [m, 12.75], [1.55, 11.55]], [], -.45, .22, c, 0, null, true); for (const s of [-1, 1]) K.prism([[m + s * 3.6, 11.5], [m, 12.72], [m, 12.88], [m + s * 3.6, 11.66]], [], -.5, .38, GU, M.SHEET, null, true); const l = mix(c, BK, .22); poly(K, [[m - 1.5, 11.75], [m, 11.35], [m, 11.75]], .26, l); poly(K, [[m, 11.35], [m + 1.5, 11.75], [m, 11.75]], .26, mix(c, BK, .4)); poly(K, [[m - 1.5, 11.75], [m + 1.5, 11.75], [m, 12.2]], .26, c); }
  for (const s of [.08, W - .08]) { K.box(s - .22, s + .22, 0, .5, 10.6, 11.2, c); K.lathe(s, .25, 11.2, [[.31, 0], [0, .2]], 4, c, 0, Math.PI / 4, true); } pipe(K, .06, 10.4, hex(0x77757a)); pipe(K, W - .06, 10.4, hex(0x77757a));
  back(K, F, W, D, 10.8, mix(c, BK, .08), 3, [4.6, 7.9]); F(0, 0, W, 0); { const tl = hex(0xae5e3c), a = [.3, W - .3, -D + .1, -.5]; const q = (e, h) => [[a[0] + e, a[3] - e, h], [a[1] - e, a[3] - e, h], [a[1] - e, a[2] + e, h], [a[0] + e, a[2] + e, h]], P = q(0, 10.9), Q = q(1.1, 13); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; slope(K, [P[i], P[j], Q[j], Q[i]], tl, M.TILE); } hip(K, [a[0] + .85, a[1] - .85, a[2] + .85, a[3] - .85], 13.05, 15, tl, M.TILE); K.box(2.6, 3.3, -6.6, -5.6, 13, 15.6, hex(0x9a6a55), M.BRICK); }
}
export default [[CS, csob], [H14, dum14], [H12, dum12], [H22, dum22], [H2, dum2]];
