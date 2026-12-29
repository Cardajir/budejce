// Husova třída podle fotografií: nárožní dům čp. 26 s osmibokou věžičkou u Dlouhého mostu a dům čp. 622 (Divadlo U Kapličky)
import {M, hex, mix, arch, rect, face, trim, bands, slope, site, along} from '../kit.js';

// ---------- nárožní dům
const H26 = {A: [-480.55, 351.44], u: [.9958, .0913], box: [2, 20, -18, -4], at: [1, 12, 23], solid: []};
function corner(K, z) {
  const F = site(K, H26, z), L = 24.7, N = 24.5, E = 14.6, R = 18.3;
  const c = hex(0xc0ab8b), g = hex(0xaa9a82), t = hex(0xc8b89c), so = hex(0xc3bbb2), ti = hex(0x8f5642), dm = hex(0x5a544f), wd = hex(0x9c6a3c), dk = hex(0x1b1a19), zn = hex(0x9aa0a2), rd = hex(0xa3242a);
  const G = (a, o, b, q) => F(-o, a - N, -q, b - N);   // západní průčelí, a od severu k nároží
  // dřevěné okno: rám, příčka, poutec a drobné tabulky nahoře
  const wood = (q, d = -.2) => { const a = q.w / 2, y = q.y + q.h, p = q.y + q.h * .68, B = (x0, x1, y0, y1) => K.box(q.u + x0, q.u + x1, d - .02, d + .05, y0, y1, wd, M.WOOD, false); B(-a, -a + .09, q.y, y); B(a - .09, a, q.y, y); B(-a, a, y - .09, y); B(-a, a, q.y, q.y + .1); B(-a, a, p - .06, p + .06); B(-.05, .05, q.y, p); for (const e of [-.18, .18]) B(e * q.w - .02, e * q.w + .02, p, y); B(-a, a, (p + y) / 2 - .02, (p + y) / 2 + .02); };
  const hood = (u, h, b) => { K.box(u - b, u + b, 0, .16, h, h + .1, t); K.box(u - b - .08, u + b + .08, 0, .28, h + .1, h + .2, dm); for (const e of [-1, 1]) K.box(u + e * (b - .14) - .09, u + e * (b - .14) + .09, 0, .15, h - .26, h, t, 0, false); };
  const ped = (u, h, b, s = .62) => { const p = [[u - b, h], [u + b, h], [u, h + b * s]], q = [[u - b * .62, h + .1], [u + b * .62, h + .1], [u, h + .1 + b * s * .62]]; K.prism(p, [q], 0, .22, t); for (const e of [-1, 1]) K.prism([[u + e * (b + .06), h], [u + e * (b + .06), h + .07], [u, h + b * s + .12], [u, h + b * s + .02]], [], 0, .28, dm); K.box(u - b - .05, u + b + .05, 0, .26, h - .1, h, t); };
  const G0 = u => ({u, y: 2.3, w: 1.15, h: 2.2, m: 1}), up = (u, w = 1.15) => [{u, y: 6.6, w, h: 2.45, m: 1}, {u, y: 10.7, w, h: 2.3, m: 1}];
  const all = {c, k: 0, rev: t};
  // část průčelí mezi x0 a x1: osy, okna v patrech (dvojitá osa je v pairs), W rám, o vysazení
  function part(W, x0, x1, us, o, {pairs = [], gable = 0, door = 0} = {}) {
    const l = W(x0, o, x1, o), ax = us.map(u => u - x0), dbl = u => pairs.includes(u), top = gable ? 15.7 : E;
    const lo = ax.map(u => u + x0 == door ? {u, y: 0, w: 1.5, h: 3.5, r: .75, t: 2} : G0(u)), hi = us.flatMap((u, i) => dbl(u) ? [...up(ax[i] - .58, .86), ...up(ax[i] + .58, .86)] : up(ax[i]));
    K.prism([[0, -1.5], [l, -1.5], [l, 5.45], [0, 5.45]], lo.map(q => q.r ? arch(q.u, q.y, q.w, q.h - q.r, q.r, 10) : rect(q.u, q.y, q.w, q.h)), -.32, 0, g, 0, t);
    K.prism([[0, 5.45], [l, 5.45], [l, top], [0, top]], hi.map(q => rect(q.u, q.y, q.w, q.h)), -.32, 0, c, 0, t);
    [...lo, ...hi].forEach((q, i) => { K.glass(q.u, q.y - .04, q.w + .08, q.h + .08, -.22, q.t ?? 5, (i * .377 + x0 * .13) % 1, 1); if (!q.t) wood(q); });
    // přízemí: světlé pásy přerušené okny, klenáky a parapety
    let a = 0; const gaps = [...lo.map(q => [q.u, q.w / 2 + (q.t ? .75 : .16)]), [l + .5, .5]]; for (const [u, b] of gaps) { if (u - b > a + .05) { for (const h of [1.72, 2.55, 3.3, 4.05, 4.8]) K.box(a, u - b, 0, .045, h, h + .1, t, 0, false); K.box(a, u - b, 0, .09, -1.5, 1.05, so); } a = u + b; }
    for (const q of lo) if (!q.t) { K.box(q.u - .74, q.u + .74, 0, .09, -1.5, 1.05, so); K.box(q.u - .75, q.u + .75, 0, .16, 2.16, 2.3, t); for (const e of [-1, 1]) K.box(q.u + e * .65 - .08, q.u + e * .65 + .08, 0, .06, 2.3, 4.5, t, 0, false); K.box(q.u - .73, q.u + .73, 0, .06, 4.5, 4.68, t); K.box(q.u - .3, q.u + .3, 0, .13, 4.5, 4.92, t); K.box(q.u - .3, q.u + .3, .1, .12, .3, .8, dk); }
    // patra
    us.forEach((u0, i) => { const u = ax[i], b = dbl(u0) ? 1.02 : .58; for (const [y, h] of [[6.6, 2.45], [10.7, 2.3]]) { for (const e of [-1, 1]) K.box(u + e * (b + .1) - .1, u + e * (b + .1) + .1, 0, .07, y, y + h, t, 0, false); K.box(u - b - .2, u + b + .2, 0, .07, y + h, y + h + .2, t); if (dbl(u0)) K.box(u - .15, u + .15, 0, .06, y, y + h, t, 0, false); }
      K.box(u - b - .3, u + b + .3, 0, .2, 10.55, 10.7, t); K.box(u - b - .16, u + b + .16, 0, .08, 10.2, 10.55, t); if (gable) { ped(u, 9.55, .92); ped(u, 13.35, .8); } else { hood(u, 9.62, b + .24); hood(u, 13.35, b + .24); } });
    // mezipásy a kovové kotvy
    a = 0; for (const [i, q] of [...us.entries(), [-1, 0]]) { const u = i < 0 ? l + 1 : ax[i], b = i < 0 ? 1 : dbl(q) ? 1.24 : .8; if (u - b > a + .1) for (const h of [7.95, 12.1]) K.box(a, u - b, 0, .035, h, h + .12, t, 0, false); if (i > 0) { const m = (ax[i - 1] + u) / 2; K.box(m - .04, m + .04, 0, .07, 9.3, 10.2, dk, M.SHEET, false); K.box(m - .16, m + .16, 0, .07, 9.72, 9.8, dk, M.SHEET); } a = u + b; }
    const e0 = gable || x0 > 0 ? 0 : .02; bands(K, e0, l - .02, [[5.45, 5.62, .1], [5.62, 5.82, .22], [6.42, 6.54, .12]], t); bands(K, e0, l - .02, [[5.82, 5.9, .27]], dm);
    if (!gable) { bands(K, .01, l - .01, [[13.85, 13.97, .08]], t); K.box(0, l, -.2, .18, 14.1, 14.32, t); K.box(0, l, -.2, .38, 14.32, 14.5, t); K.box(0, l, .1, .56, 14.5, 14.66, dm, M.SHEET); for (let x = .2; x < l - .1; x += .42) K.box(x - .06, x + .06, 0, .08, 14, 14.1, t, 0, false); }
    if (door) { const u = door - x0; K.prism(arch(u, 0, 2.05, 2.75, 1.02, 12), [arch(u, .01, 1.5, 2.74, .75, 10)], 0, .14, t); for (const e of [-1.18, 1.18]) { K.box(u + e - .24, u + e + .24, 0, .34, -1, 1, t, M.STONE); K.box(u + e - .17, u + e + .17, 0, .24, 1, 4.1, t); K.box(u + e - .24, u + e + .24, 0, .32, 4.1, 4.35, t); } K.box(u - .16, u + .16, .1, .26, 3.35, 4.1, t); K.box(u - 1.45, u + 1.45, 0, .24, 4.35, 4.6, t); K.box(u - 1.3, u + 1.3, 0, .1, 4.6, 5.45, t); ped(u, 5.9, 1.45, .6); K.ball(u, .1, 6.18, .2, t, 0, 1, 6);
      for (const [p, q] of [[-.75, -.55], [-.08, .08], [.55, .75]]) K.box(u + p, u + q, -.2, -.1, 0, 2.7, wd, M.WOOD, false); K.box(u - .75, u + .75, -.2, -.1, 0, 1.1, wd, M.WOOD); K.box(u - .75, u + .75, -.2, -.08, 2.62, 2.78, wd, M.WOOD); K.box(u - .85, u + .85, 0, .3, -1, .04, so, M.STONE); }
    if (gable) crown(l);
    return l;
  }
  // volutový štít nad středním rizalitem
  function crown(l) {
    const m = l / 2, b = m, e = 1.05; for (const x of [.22, l - .22]) { K.box(x - .22, x + .22, 0, .12, 13.2, 15.4, t); K.box(x - .26, x + .26, 0, .24, 13, 13.2, t); K.ball(x, .14, 12.85, .17, t, 0, 1, 6); }
    for (let i = 0; i < 3; i++) { const u = m + (i - 1) * 1.25; K.prism(arch(u, 14.3, 1.22, .1, .42, 8), [arch(u, 14.31, .96, .09, .3, 8)], 0, .08, t); } for (const x of [-.62, .62]) K.lathe(m + x, .04, 13.98, [[.03, 0], [.16, .2], [.2, .36], [0, .36]], 6, t, 0);
    K.box(-.1, l + .1, -.32, .2, 15.5, 15.66, t); K.box(-.18, l + .18, -.36, .32, 15.66, 15.82, dm);
    const vol = s => { const q = []; for (let i = 0; i <= 9; i++) { const f = i / 9 * Math.PI / 2; q.push([m + s * (b - .1 - (b - .1 - e) * Math.sin(f)), 17.5 - 1.68 * Math.cos(f)]); } return q; }, r = vol(1), w = vol(-1);
    K.prism([...r, [m + e, 18], [m - e, 18], ...w.reverse()], [rect(m - .32, 16.15, .4, 1.25), rect(m + .32, 16.15, .4, 1.25)], -.35, 0, c, 0, t, true); for (const x of [-.32, .32]) { const q = {u: m + x, y: 16.15, w: .4, h: 1.25, m: 1}; K.glass(q.u, q.y, .46, 1.3, -.22, 5, .3, 1); K.box(q.u - .2, q.u + .2, -.2, -.14, 17, 17.08, wd, M.WOOD); }
    for (const s of [r, w]) for (let i = 1; i < s.length; i++) { const [p, q] = [s[i - 1], s[i]], o = s == r ? 1 : -1, j = .1 * o; K.prism([[p[0], p[1]], [q[0], q[1]], [q[0] + j, q[1] + .08], [p[0] + j, p[1] + .08]], [], -.4, .1, dm); }
    for (const x of [-1, 1]) { K.box(m + x * .8 - .12, m + x * .8 + .12, 0, .1, 15.85, 17.85, t); }
    K.box(m - e - .12, m + e + .12, -.4, .2, 17.95, 18.08, t); K.box(m - e - .2, m + e + .2, -.42, .3, 18.08, 18.18, dm); K.prism(arch(m, 18.18, 1.6, 0, .85, 12), [], -.35, .02, c, 0, null, true); K.prism(arch(m, 18.18, 1.75, 0, .95, 12), [arch(m, 18.2, 1.35, .01, .7, 12)], -.4, .12, dm); K.prism(arch(m, 18.18, 1.25, 0, .62, 10), [arch(m, 18.2, .95, .01, .46, 10)], 0, .1, t);
    K.box(m - .24, m + .24, -.4, .1, 19.05, 19.3, t); K.lathe(m, -.15, 19.3, [[.24, 0], [.16, .75], [.08, .92], [0, .95]], 4, t, 0, Math.PI / 4, true);
  }
  const S0 = 10.75, S1 = 15.25, W0 = N - 20.35, W1 = N - 15.85;
  part(F, 0, S0, [4, 7, 10 - .15], 0); part(F, S0, S1, [13], .18, {gable: 1, door: 13}); part(F, S1, L, [16.4, 19.4, 22.7], 0);
  part(G, 0, W0, [N - 22.4], 0, {pairs: [N - 22.4]}); part(G, W0, W1, [N - 18.1], .18, {gable: 1}); part(G, W1, N, [N - 14.4, N - 11.4, N - 8.3, N - 4.9], 0);
  // boky rizalitů
  for (const [W, a, b] of [[F, S0, S1], [G, W0, W1]]) { W(a, 0, b, 0); const l = b - a; for (const x of [0, l]) K.quad(K.w(x, -.1, -1.5), K.w(x, .18, -1.5), K.w(x, .18, 15.7), K.w(x, -.1, 15.7), K.n(x ? 1 : -1, 0, 0), c, 0); }
  // dvorní a štítové zdi
  const back = [[L, 0], [L, -15.1], [18.2, -15.1], [18.2, -10.4], [16.4, -10.4], [16.4, -14.2], [12.7, -14.2], [12.7, -N], [0, -N]];
  along(F, back, (l, i) => { const ws = []; if (i > 0 && i < 7 && l > 3) { const n = Math.max(1, Math.round(l / 3)); for (let j = 0; j < n; j++) for (const y of [2, 6.5, 10.6]) ws.push({u: (j + .5) * l / n, y, w: 1.1, h: 1.9}); } face(K, l, 14.1, ws, {c: mix(c, dm, .06), k: 0, rev: t, dp: -.25}); });
  F(L, 0, L, -15.1); K.prism([[0, 14.1], [15.1, 14.1], [15.1, 17.35], [6.6, 17.6], [5.9, R], [0, E]], [], -.3, .02, c, 0, null, true);
  F(12.7, -N, 0, -N); K.prism([[0, 14.1], [12.7, 14.1], [12.7, E], [7.8, R + .1]], [], -.3, -.02, c, 0, null, true);

  // ---------- střecha: hřebeny obou křídel, příčné střechy za štíty a dvorní křídla
  F(0, 0, L, 0); const T = M.TILE, V = 4.9, D = 5.9, X = .45;
  slope(K, [[-X, X, E - .1], [L, X, E - .1], [L, -D, R], [V, -D, R]], ti, T); slope(K, [[-X, X, E - .1], [V, -D, R], [V, -N, R + .1], [-X, -N, E - .1]], ti, T);
  slope(K, [[V, -D, R], [12.7, -D, 14.05], [12.7, -N, 14.05], [V, -N, R + .1]], ti, T); slope(K, [[V, -D, R], [L, -D, R], [L, -10.8, 14.6], [V, -10.8, 14.6]], ti, T);
  { const a = 12.5, h = 17.6; slope(K, [[8.6, -D, 14.05], [a, -D, h], [a, -14.4, h], [8.6, -14.4, 14.05]], ti, T); slope(K, [[a, -D, h], [16.6, -D, 14.05], [16.6, -14.4, 14.05], [a, -14.4, h]], ti, T); F(16.4, -14.2, 8.7, -14.2); K.prism([[0, 14], [7.7, 14], [3.9, 17.5]], [], -.3, 0, c, 0, null, true); F(0, 0, L, 0); }
  slope(K, [[18, -D, 14.1], [L, -D, 17.4], [L, -15.3, 17.4], [18, -15.3, 14.1]], ti, T); F(L, -15.1, 18.2, -15.1); K.prism([[0, 14.05], [6.5, 14.05], [0, 17.3]], [], -.3, 0, c, 0, null, true);
  for (const [W, a, b] of [[F, S0, S1], [G, W0, W1]]) { W(a, 0, b, 0); const l = b - a, m = l / 2; slope(K, [[.05, -.1, 15.55], [m, -.1, R - .1], [m, -6, R - .1], [.05, -6, 15.55]], ti, T); slope(K, [[l - .05, -.1, 15.55], [m, -.1, R - .1], [m, -6, R - .1], [l - .05, -6, 15.55]], ti, T); for (const [x, s] of [[.08, -1], [l - .08, 1]]) K.quad(K.w(x, .1, 14.4), K.w(x, -2, 14.4), K.w(x, -2, 15.6), K.w(x, .1, 15.6), K.n(s, 0, 0), c, 0); }
  // plechové vikýře s obloukovým okénkem
  const dormer = (W, x) => { W(x - .65, -.9, x + .65, -.9); const o = arch(.65, 15, 1.3, .85, .5, 8); K.prism(o, [arch(.65, 15.3, .6, .5, .3, 8)], -2.6, 0, dm, M.SHEET); K.glass(.65, 15.28, .64, .86, -.1, 5, .4, 1); K.box(.62, .68, -.09, -.04, 15.3, 16.1, wd, M.WOOD, false); K.prism([[-.15, 15.8], [.15, 16.35], [.65, 16.56], [1.15, 16.35], [1.45, 15.8], [1.45, 15.7], [1.15, 16.25], [.65, 16.46], [.15, 16.25], [-.15, 15.7]], [], -2.8, .18, dm, M.SHEET); };
  for (const x of [7.2, 18.6]) dormer(F, x); for (const v of [8.2, 12.6]) dormer(G, N - v);
  F(0, 0, L, 0); for (const [u, d, w] of [[5.6, -9.5, .9], [5.6, -14.5, 1.3], [20.5, -6.6, 1.1], [9, -6.6, .9]]) { K.box(u - w / 2, u + w / 2, d - .35, d + .35, 16.6, 19.4, hex(0x99553f), M.BRICK); K.box(u - w / 2 - .08, u + w / 2 + .08, d - .43, d + .43, 19.4, 19.55, so); }
  // svody
  for (const [W, x] of [[F, 3.05], [F, L - .15], [G, N - 7], [G, W0 - .15]]) { W(x, 0, x + 1, 0); K.lathe(0, .16, -.2, [[.06, 0], [.06, 14.1]], 6, mix(wd, so, .45), M.SHEET); K.box(-.17, .17, .02, .36, 13.95, 14.4, hex(0x6b4436), M.SHEET); }

  // ---------- nárožní arkýř a věžička, osmiboký půdorys
  const C = 1.15, rr = 2.2, pt = (j, r = rr) => { const a = (247.5 - 45 * j) * Math.PI / 180; return [C + Math.cos(a) * r, -C + Math.sin(a) * r]; }, side = (j, f, r = rr) => { const l = F(...pt(j, r), ...pt(j + 1, r)); f(l, l / 2); };
  const ring = (h, r, col, k = 0) => { F(0, 0, L, 0); K.lathe(C, -C, h, r.map(q => [q[0], q[1]]), 8, col, k, Math.PI / 8, true); };
  // konzola pod arkýřem se zubořezem a obloučky
  ring(3.95, [[.6, 0], [1.72, .5], [1.78, .62], [1.86, .66], [1.86, 1.05], [2.0, 1.12], [2.0, 1.32], [2.22, 1.4], [2.3, 1.62], [2.42, 1.7]], t); ring(5.65, [[2.42, 0], [2.5, .06], [2.5, .14], [rr, .2]], dm);
  for (let j = 0; j < 5; j++) { side(j, (l, m) => { for (let x = .08; x < l; x += .17) K.box(x - .045, x + .045, -.05, .09, 5.12, 5.26, t, 0, false); }, 2.0); side(j, (l, m) => { for (let i = 0; i < 4; i++) { const x = l * (i + .5) / 4; K.prism(arch(x, 4.63, .33, .14, .15, 6), [arch(x, 4.66, .19, .11, .09, 6)], 0, .07, t); } }, 1.86); }
  for (let j = 0; j < 5; j++) side(j, (l, m) => {
    const on = j > 0 && j < 4, w = [{u: m, y: 6.75, w: .98, h: 2.55, m: 1}, {u: m, y: 10.85, w: .98, h: 2.3, m: 1}]; face(K, l, 15.4, on ? w : [], {...all, h0: 5.6}); K.box(0, l, 0, .1, 6.52, 6.64, dm); K.box(0, l, 0, .06, 5.86, 6, t);
    if (on) { for (const q of w) { wood(q); trim(K, q, t, {f: .12}); for (const x of [.13, l - .13]) K.box(x - .1, x + .1, 0, .05, q.y, q.y + q.h, t, 0, false); } K.box(.02, l - .02, 0, .14, 9.55, 9.7, t); ped(m, 9.86, .76, .75); hood(m, 13.45, .66); }
    K.box(0, l, 0, .2, 9.7, 9.8, dm); K.box(.1, l - .1, 0, .04, 13.95, 14.4, t); for (let x = .08; x < l; x += .17) K.box(x - .045, x + .045, 0, .09, 14.52, 14.64, t, 0, false); });
  ring(14.64, [[2.24, 0], [2.32, .12], [2.44, .18]], t); ring(14.82, [[2.44, 0], [2.62, .06], [2.62, .2], [2.16, .38]], dm, M.SHEET);
  const r3 = 2.12; for (let j = 0; j < 8; j++) side(j, (l, m) => { const q = {u: m, y: 16.2, w: .84, h: 1.05, r: .26, m: 2}; face(K, l, 18.2, [q], {...all, h0: 14.6, dp: -.26}); trim(K, q, t, {f: .13, sill: 0}); K.box(0, l, 0, .14, 16.02, 16.14, dm); K.box(m - .03, m + .03, -.15, -.09, 16.2, 17.2, wd, M.WOOD, false); K.box(m - .42, m + .42, -.15, -.09, 16.7, 16.76, wd, M.WOOD); K.box(.05, l - .05, 0, .05, 17.72, 17.8, t); }, r3);
  ring(17.95, [[2.14, 0], [2.24, .06], [2.24, .16], [2.34, .24]], t); ring(18.19, [[2.34, 0], [2.48, .04], [2.48, .16], [2.2, .22]], dm, M.SHEET);
  // zvonová báň s taškami, zelená nároží, okénka a chrliče
  const dome = [[2.24, 0], [2.02, .42], [1.72, .85], [1.32, 1.25], [.92, 1.6], [.76, 1.9]], sl = hex(0x514038), gn = hex(0x4e6f4c); ring(18.36, dome, sl, T);
  F(0, 0, L, 0); for (let j = 0; j < 8; j++) { const a = (22.5 + 45 * j) * Math.PI / 180, x = Math.cos(a), y = Math.sin(a), P = (r, h) => [C + x * r, -C + y * r, h]; for (let i = 1; i < dome.length; i++) K.limb(P(dome[i - 1][0], 18.38 + dome[i - 1][1]), P(dome[i][0], 18.38 + dome[i][1]), .06, .06, gn, 0, 5);
    const ir = hex(0x6b4438); for (const [r, h] of [[2.45, 18.2], [2.1, 17.1]]) { K.limb(P(r - .05, h), P(r + .5, h + .02), .035, .03, ir, M.SHEET, 5); K.limb(P(r + .5, h + .02), P(r + .66, h + .2), .05, .015, ir, M.SHEET, 5); K.limb(P(2.08, h - .55), P(r + .36, h), .02, .02, ir, M.SHEET, 4); } }
  for (let j = 0; j < 8; j++) side(j, (l, m) => { K.prism(arch(m, 18.72, .62, .22, .3, 8), [arch(m, 18.8, .36, .14, .18, 8)], -.9, -.1, zn, M.SHEET); K.glass(m, 18.8, .4, .36, -.2, 3, .2, 1); });
  ring(20.2, [[.86, 0], [.86, .1], [.7, .22], [.7, .34], [0, .34]], zn, M.SHEET); for (let j = 0; j < 8; j++) { const a = (22.5 + 45 * j) * Math.PI / 180; F(0, 0, L, 0); K.lathe(C + Math.cos(a) * .58, -C + Math.sin(a) * .58, 20.5, [[.09, 0], [.06, .12], [.06, .8], [.1, .95]], 5, zn, M.SHEET); } ring(20.5, [[.2, 0], [.2, .95]], dk);
  for (let j = 0; j < 8; j++) side(j, (l, m) => K.prism([[0, 21.1], [l, 21.1], [l, 21.45], [0, 21.45]], [], -.1, 0, zn, M.SHEET), .64);
  ring(21.42, [[.64, 0], [.86, .06], [.86, .14], [.7, .22], [.74, .4], [.62, .58], [.34, .72], [.14, .92], [.08, 1.15], [.13, 1.2], [.05, 1.28], [.04, 1.75], [.13, 1.85], [.13, 1.93], [.03, 2.05], [.015, 2.75], [0, 2.76]], zn, M.SHEET);
  // červené uliční tabulky
  F(0, 0, L, 0); K.box(.3, 1, 0, .03, 3.3, 3.6, rd); G(N - 1, 0, N, 0); K.box(0, .7, 0, .03, 3.3, 3.6, rd);
}

// ---------- dům s divadlem, ve dvoře zůstává jednoduchá hala
const H622 = {A: [-1212.6, 464.4], u: [-.4051, .9142], box: [2, 19, -34, -14], at: [1, 9, 17], solid: []};
function theatre(K, z) {
  const F = site(K, H622, z), L = 18.27, D = 13.6, E = 7.75, R = 12.2, w = hex(0xcac9c3), gr = hex(0x85868a), an = hex(0x35373a), al = hex(0x9ea2a4), ti = hex(0x865140), rd = hex(0x7d1f30), wh = hex(0xc9c8c4), dk = hex(0x18191a), O = {c: w, k: 0, rev: w, dp: -.26};
  const W = (u, y, x = 1.12, h = 1.72) => ({u, y, w: x, h, m: 2}), us = [1.95, 4.3, 6.6, 9.35, 12.05, 14.2, 16.35];
  // tmavý rám okna v tloušťce, dvojkřídlé
  const frame = q => { const a = q.w / 2; for (const x of [-a + .05, 0, a - .05]) K.box(q.u + x - .055, q.u + x + .055, -.18, -.1, q.y, q.y + q.h, an, 0, false); for (const y of [q.y, q.y + q.h - .1]) K.box(q.u - a, q.u + a, -.18, -.1, y, y + .1, an); K.box(q.u - a - .03, q.u + a + .03, -.1, .05, q.y - .05, q.y, an, M.SHEET); };
  F(0, 0, L, 0); { const up = us.map(u => W(u, 4.95)), lo = [1.95, 4.3, 6.6, 12.05].map(u => W(u, 1.28)), dr = {u: 9.35, y: .02, w: 2.05, h: 2.72, t: 2, m: 2}, sh = [{u: 14.33, y: 1.2, w: .96, h: 1.75, m: 1}, {u: 16.33, y: 1.2, w: .96, h: 1.75, m: 1}, {u: 15.33, y: .1, w: 1.04, h: 2.85, t: 2, m: 1}];
    const hole = [[13.85, 1.2], [14.81, 1.2], [14.81, .1], [15.85, .1], [15.85, 1.2], [16.81, 1.2], [16.81, 2.95], [13.85, 2.95]];
    K.prism([[0, -1.5], [L, -1.5], [L, E], [0, E]], [...[...up, ...lo, dr].map(q => rect(q.u, q.y, q.w, q.h)), hole], -.26, 0, w); [...up, ...lo, dr, ...sh].forEach((q, i) => K.glass(q.u, q.y - .02, q.w + .02, q.h + .04, -.18, q.t ?? 5, i * .377 % 1, q.t ? q.m : 2)); [...up, ...lo].forEach(frame);
    for (const q of sh) { const a = q.w / 2; for (const e of [-1, 1]) K.box(q.u + e * (a - .05) - .05, q.u + e * (a - .05) + .05, -.18, -.08, q.y, q.y + q.h, an, 0, false); for (const y of [q.y, q.y + q.h - .1]) K.box(q.u - a, q.u + a, -.18, -.08, y, y + .1, an); if (q.t) { K.box(q.u - a, q.u + a, -.18, -.08, 2.1, 2.22, an); K.box(q.u - a, q.u + a, -.18, -.08, .8, .9, an); } else K.box(q.u - a, q.u + a, -.05, .06, q.y - .06, q.y, an, M.SHEET); }
    // hliníkové dveře s bočními světlíky a nadsvětlíkem
    for (const x of [-.99, -.76, -.03, .03, .76, .99]) K.box(9.35 + x - .035, 9.35 + x + .035, -.18, -.08, 0, x > -.8 && x < .8 ? 2.1 : 2.74, al, M.SHEET, false); for (const y of [.02, 2.08]) K.box(8.35, 10.35, -.18, -.08, y, y + .11, al, M.SHEET); for (const x of [-.13, .13]) K.lathe(9.35 + x, -.02, .8, [[.02, 0], [.02, .6]], 5, al, M.SHEET); for (let i = 0; i < 5; i++) K.box(8.76, 9.1, -.17, -.155, 1 + i * .19, 1.14 + i * .19, wh);
    K.box(8.45, 10.25, 0, .5, -.6, .03, gr, M.STONE);
    // sokl mezi otvory
    for (const [a, b] of [[0, 8.3], [10.4, 14.8], [15.88, L]]) K.box(a, b, 0, .04, -1.5, .66, gr, M.STONE);
    // červená tabule s maskami, vitríny, skříňky přípojek a číslo domu
    K.box(7.42, 11.3, 0, .16, 3.26, 3.76, dk); K.box(7.47, 11.25, .16, .18, 3.31, 3.71, rd); for (let x = 7.55; x < 11.2; x += .22) K.box(x - .03, x + .03, .18, .19, 3.31, 3.71, mix(rd, dk, .4), 0, false); for (const [x, y] of [[7.62, 3.47], [7.8, 3.56], [10.92, 3.56], [11.1, 3.47]]) K.ball(x, .17, y, .09, wh, 0, 1.25, 6);
    for (const x of [7.75, 11]) { K.box(x - .4, x + .4, 0, .1, 1.12, 2.1, al, M.SHEET); K.box(x - .34, x + .34, .1, .11, 1.18, 2.04, hex(0x6c7376)); for (const [a, b, h, q] of [[-.28, -.04, 1.55, rd], [.02, .28, 1.5, wh], [-.26, .1, 1.24, wh]]) K.box(x + a, x + b, .11, .12, h, h + .24, q); }
    K.box(7.77, 8, 0, .02, 2.72, 2.87, rd); K.box(7.77, 8, 0, .02, 2.52, 2.68, wh); K.box(.7, 1.24, 0, .06, .68, 1.2, hex(0x9a6450)); K.box(5.05, 5.86, 0, .06, .6, 1.08, hex(0x6d2c24)); K.box(.2, .45, 0, .05, 1.35, 1.72, wh);
    // hladká římsa, žlab a svod
    K.box(0, L, -.2, .28, 7.4, 7.75, w); K.box(-.05, L + .05, .24, .46, 7.72, 7.88, gr, M.SHEET); K.lathe(L - .12, .15, -.3, [[.06, 0], [.06, 7.75]], 7, al, M.SHEET); }
  along(F, [[L, 0], [L, -D], [0, -D], [0, 0]], (l, i) => { const ws = []; if (i == 1) for (const y of [1.3, 4.95]) for (let j = 0; j < 5; j++) ws.push(W(2 + j * 3.56, y)); face(K, l, E, ws, O); if (i == 1) ws.forEach(frame); else K.prism([[0, E], [l, E], [l / 2, R - .08]], [], -.3, 0, w); });
  F(0, 0, L, 0); slope(K, [[-.08, .42, 7.8], [L + .12, .42, 7.8], [L + .12, -D / 2, R], [-.08, -D / 2, R]], ti, M.TILE); slope(K, [[-.08, -D / 2, R], [L + .12, -D / 2, R], [L + .12, -D - .42, 7.8], [-.08, -D - .42, 7.8]], ti, M.TILE); K.limb([-.08, -D / 2, R], [L + .12, -D / 2, R], .1, .1, ti, M.TILE, 6);
  // antény a bleskosvody na hřebeni
  for (const [u, h] of [[1.6, 1.4], [9, 1.4], [15.6, 1.4], [6.2, 2], [16.4, 3.6]]) K.lathe(u, -D / 2 + .3, R - .3, [[.02, 0], [.02, h], [0, h + .05]], 5, al, M.SHEET); for (const [u, h] of [[6.25, 13.1], [16.3, 13]]) K.lathe(u, -D / 2 + .45, h, [[.05, 0], [.28, .06], [.28, .08], [0, .1]], 8, wh, M.SHEET);

  // dvorní hala: jen hmota podle výškopisu, bez podrobností
  const Q = (x, y) => { const a = x - H622.A[0], b = y - H622.A[1], [ux, uy] = H622.u; return [a * ux + b * uy, a * uy - b * ux]; }, P = [[-1236.5, 475.8, 5.6], [-1245, 474.6, 8.4], [-1258.5, 470.8, 8.3], [-1267.4, 468.6, 5.2], [-1264.6, 454.8, 5], [-1257.2, 456.2, 5.4], [-1255, 449.4, 4.2], [-1233.6, 457, 4.2]].map(([x, y, h]) => [...Q(x, y), h]), wl = hex(0xa7a59d), sh = hex(0x8b9193);
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = F(a[0], a[1], b[0], b[1]); K.prism([[0, -1], [l, -1], [l, b[2]], [0, a[2]]], [], -.2, 0, wl); }
  F(0, 0, L, 0); for (const q of [[1, 2, 5], [1, 5, 6], [1, 6, 7], [1, 7, 0], [2, 3, 4], [2, 4, 5]]) slope(K, q.map(i => P[i]), sh, M.SEAM);
}
export default [[H26, corner], [H622, theatre]];
