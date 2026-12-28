// Stavebnice známých domů: zeď s okny, šambrány, římsy, střechy, zábradlí. Používá ji landmarks.js a soubory ve složce lm.
import {Kit as Base, M, hex, mix, arch, rect, statue, text} from './square.js';

// volně stojící kvádry (komíny, atiky) jsou vidět i zezadu, ozdoby na zdi zadní stranu nepotřebují
export class Kit extends Base {
  su = 1; sv = 1;   // poměr, kterým se průčelí vykreslené z fotografie dorovná na skutečnou šířku a výšku
  w(u, d, h) { return super.w(u * this.su, d, h * this.sv); }
  box(u0, u1, d0, d1, h0, h1, col, k = 0, bot = true) { super.box(u0, u1, d0, d1, h0, h1, col, k, bot); if (d0 <= -.4) this.quad(this.w(u0, d0, h0), this.w(u1, d0, h0), this.w(u1, d0, h1), this.w(u0, d0, h1), this.n(0, -1, 0), col, k); }
}
// ---------- společné díly
// svislá stěna délky L a výšky H s okny; okno = {u, y, w, h, r vzepětí oblouku, t druh skla, m členění}
export function face(K, L, H, ws, {c, k = M.BOSS, rev = c, h0 = -1.5, dp = -.32}) {
  K.prism([[0, h0], [L, h0], [L, H], [0, H]], ws.map(q => q.r ? arch(q.u, q.y, q.w, q.h - q.r, q.r, 10) : rect(q.u, q.y, q.w, q.h)), dp, 0, c, k, rev);
  ws.forEach((q, i) => K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, dp + .1, q.t ?? 5, (i * .377 + L * .13) % 1, q.m ?? 2));
}
// šambrána, parapet a nadokenní římsa nebo trojúhelník
export function trim(K, q, t, {ped = 0, sill = 1, f = .16} = {}) {
  const a = q.w / 2, y = q.y + q.h; if (q.r) K.prism(arch(q.u, q.y, q.w + f * 2, q.h - q.r, q.r + f, 10), [arch(q.u, q.y, q.w, q.h - q.r, q.r, 10)], 0, .09, t); else { for (const e of [-1, 1]) K.box(q.u + e * (a + f / 2) - f / 2, q.u + e * (a + f / 2) + f / 2, 0, .08, q.y, y + f, t, 0, false); K.box(q.u - a, q.u + a, 0, .08, y, y + f, t); }
  if (sill) K.box(q.u - a - .22, q.u + a + .22, 0, .2, q.y - .16, q.y, t);
  if (ped) { const h = y + f + .18, b = a + .42; K.box(q.u - b, q.u + b, 0, .28, h, h + .13, t); if (ped == 2) K.prism([[q.u - b, h + .13], [q.u + b, h + .13], [q.u, h + .13 + b * .42]], [[[q.u - b * .6, h + .2], [q.u + b * .6, h + .2], [q.u, h + .13 + b * .28]]], 0, .26, t); }
}
// průběžná římsa: pásy [spodek, vršek, vysazení] od u0 do u1
export const bands = (K, u0, u1, l, t, k = 0) => { for (const [a, b, d] of l) K.box(u0 - d, u1 + d, -.2, d, a, b, t, k); };
// šikmá plocha střechy z bodů [u, d, h], normála míří vzhůru
export function slope(K, p, c, k) {
  const q = p.map(a => K.w(...a)), a = q[1].map((v, i) => v - q[0][i]), b = q[q.length - 1].map((v, i) => v - q[0][i]); let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const l = Math.hypot(...n) * (n[1] < 0 ? -1 : 1); n = n.map(v => v / l);
  for (let i = 2; i < q.length; i++) K.tri(q[0], q[i - 1], q[i], n, c, k);
}
export const urn = (K, u, d, h, s, c) => K.lathe(u, d, h, [[.42, 0], [.42, .18], [.2, .3], [.24, .42], [.5, .85], [.56, 1.15], [.44, 1.25], [.5, 1.38], [.25, 1.5], [0, 1.52]].map(q => [q[0] * s, q[1] * s]), 10, c, M.STONE);
export const obelisk = (K, u, d, h, s, c) => { K.box(u - .42 * s, u + .42 * s, d - .42 * s, d + .42 * s, h, h + .3 * s, c); K.lathe(u, d, h + .3 * s, [[.5, 0], [.5, .12], [.36, .2], [.17, 1.75], [.24, 1.8], [.24, 1.9], [0, 1.92]].map(q => [q[0] * s, q[1] * s]), 4, c, 0, Math.PI / 4, true); K.ball(u, d, h + 2.34 * s, .2 * s, c, 0); };

// místní souřadnice domu: F(u0, d0, u1, d1) nastaví rám zdi mezi dvěma body půdorysu (ven je vpravo od směru)
export const xy = ({A, u: [ux, uy]}, u, d) => [A[0] + ux * u + uy * d, A[1] + uy * u - ux * d];
export const site = (K, S, z) => (u0, d0, u1, d1) => K.frame(...xy(S, u0, d0), ...xy(S, u1, d1), z);
// zábradlí s kuželkami mezi u0 a u1
export function balustrade(K, u0, u1, d, h, t, H = .95, step = .32, post = 3.2) {
  K.box(u0, u1, d - .16, d + .16, h, h + .14, t); K.box(u0, u1, d - .18, d + .18, h + H - .14, h + H, t); const n = Math.max(1, Math.round((u1 - u0) / post)), w = (u1 - u0) / n; for (let i = 0; i <= n; i++) { const u = Math.max(u0 + .2, Math.min(u1 - .2, u0 + i * w)); K.box(u - .22, u + .22, d - .2, d + .2, h, h + H + .04, t); }
  for (let i = 0; i < n; i++) for (let u = u0 + i * w + .42; u < u0 + (i + 1) * w - .35; u += step) K.lathe(u, d, h + .14, [[.05, 0], [.1, .22], [.04, .5], [.07, H - .28]], 5, t, 0);
}
// kovaná mříž na hřebeni střechy
export const crest = (K, u0, u1, d, h, c, H = .9) => { for (const e of [.12, H * .7]) K.box(u0, u1, d - .02, d + .02, h + e, h + e + .05, c, M.SHEET); const n = Math.round((u1 - u0) / .42); for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n; K.box(u - .02, u + .02, d - .02, d + .02, h, h + H * (i % 2 ? .75 : 1), c, M.SHEET); if (i % 2 == 0) K.box(u - .09, u + .09, d - .02, d + .02, h + H * .84, h + H * .9, c, M.SHEET); } for (const u of [u0, u1]) { K.lathe(u, d, h, [[.1, 0], [.05, .3], [.04, H * 2], [.13, H * 2.1], [.03, H * 2.25], [0, H * 2.7]], 6, c, M.SHEET); K.box(u - .28, u + .28, d - .02, d + .02, h + H * 2.32, h + H * 2.4, c, M.SHEET); } };
export const finial = (K, u, d, h, s, c) => K.lathe(u, d, h, [[.3, 0], [.3, .15], [.12, .3], [.34, .6], [.36, .8], [.12, 1.05], [.2, 1.2], [.05, 1.4], [.04, 2.1], [0, 2.15]].map(q => [q[0] * s, q[1] * s]), 8, c, M.SHEET);
export const cols = (K, us, d, h, H, r, t) => { for (const u of us) { K.box(u - r * 1.45, u + r * 1.45, d - r * 1.45, d + r * 1.45, h, h + .22, t); K.lathe(u, d, h + .22, [[r * 1.3, 0], [r * 1.25, .12], [r, .2], [r * .84, H - .62], [r * 1.05, H - .56], [r * .9, H - .5], [r * 1.35, H - .34], [0, H - .34]], 12, t, 0); K.box(u - r * 1.45, u + r * 1.45, d - r * 1.45, d + r * 1.45, h + H - .16, h + H, t); } };

// obrys v půdorysu po úsecích: body [u, d], strana i dostane rám zdi a zavolá f(délka, i)
export const along = (F, p, f) => { for (let i = 0; i + 1 < p.length; i++) f(F(...p[i], ...p[i + 1]), i); };
// valba nebo mansarda nad obdélníkem [u0, u1, d0, d1]: spodní obdélník ve výšce h0, horní zmenšený o e ve výšce h1
export const frustum = (K, [a, b, c, d], h0, e, h1, col, k, e0 = 0) => { const q = (o, h) => [[a + o, d - o, h], [b - o, d - o, h], [b - o, c + o, h], [a + o, c + o, h]], p = q(e0, h0), r = q(e, h1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; slope(K, [p[i], p[j], r[j], r[i]], col, k); } };
// valbová střecha s hřebenem podél delší strany
export const hip = (K, [a, b, c, d], h, H, col, k, i = Math.min(b - a, d - c) / 2) => { const u = b - a > d - c, m = u ? (c + d) / 2 : (a + b) / 2, p = u ? [a + i, m, H] : [m, d - i, H], q = u ? [b - i, m, H] : [m, c + i, H]; const A = [a, d, h], B = [b, d, h], C = [b, c, h], D = [a, c, h]; if (u) { slope(K, [A, B, q, p], col, k); slope(K, [B, C, q], col, k); slope(K, [C, D, p, q], col, k); slope(K, [D, A, p], col, k); } else { slope(K, [A, B, p], col, k); slope(K, [B, C, q, p], col, k); slope(K, [C, D, q], col, k); slope(K, [D, A, p, q], col, k); } };
export {M, hex, mix, arch, rect, statue, text};
