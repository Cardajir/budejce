// Poliklinika Sever v ulici Na Sadech a budova Českého rozhlasu v ulici U Tří lvů: průčelí podle fotografií, výšky a střechy podle DMP, zadní stěny jsou odhad
import {M, hex, mix, arch, rect, text, face as wall, bands, slope, site, along} from '../kit.js';

// náhodné číslo skla volené tak, aby shader dal bílý rám (WH) nebo sklo bez záclon (NC)
const fr = x => x - Math.floor(x), h1 = (x, y) => { x = fr(x * 123.34); y = fr(y * 456.21); const q = x * (x + 45.32) + y * (y + 45.32); return fr((x + q) * (y + q)); };
const pick = (a, b, n) => { const o = []; for (let i = 1; i < 255 && o.length < n; i++) { const r = h1(i, 7.7); if (r > a && r < b) o.push((i + .5) / 255); } return o; }, WH = pick(.05, .7, 60), NC = pick(.48, .72, 40);
// zeď s okny jako face, jen s vlastním výběrem skel
const face = (K, L, H, ws, o) => { wall({prism: (...a) => K.prism(...a), glass: (u, y, w, h, d, t, s, m) => K.glass(u, y, w, h, d, t, t == 2 ? s : (t == 3 ? NC : WH)[(u * 7.3 + y * 3.1 + L | 0) % (t == 3 ? NC : WH).length], t == 2 ? m : 0)}, L, H, ws, o);
  // bílý rám a příčel ve spodní třetině okna
  const c = hex(0xc6c6c2), d = (o.dp ?? -.32) + .1; for (const {u, y, w, h, t} of ws) if (t == 0) { for (const e of [-1, 1]) K.box(u + e * (w / 2 - .035) - .035, u + e * (w / 2 - .035) + .035, d, d + .05, y, y + h, c, M.SHEET, false); for (const v of [y, y + h * .27, y + h - .07]) K.box(u - w / 2 + .07, u + w / 2 - .07, d, d + .05, v, v + .07, c, M.SHEET); } };

// ---------- poliklinika: u běží po průčelí od západu k východu (0 až 59), d < 0 je do dvora
const PS = {A: [223.9, 308.8], u: [.9812, .1929], box: [8, 52, -14, -3], at: [2, 20, 40, 57], solid: []};
const AX = [20.6, 24.4, 28.2, 32.6, 36.4], GR = [13.9, 43.2], ST = [[4.95, 1.95], [8.85, 1.95], [12.75, 1.85]];   // osy béžové části, středy zelených částí, [parapet, výška okna]
function poly(K, z) {
  const F = site(K, PS, z), W = 59.1, B = 4.15, E = 16.1, R = 21;
  const pk = hex(0xc2a08e), pl = hex(0xb98c6c), be = hex(0xc9b089), pa = hex(0xc6bfb1), lt = hex(0xbdc6bb), gn = hex(0x9fb08a), g2 = hex(0x8a9f78), st = hex(0xb0a28c), sl = hex(0x8e7452), wh = hex(0xc4c4be), rf = hex(0x6b5148), dk = hex(0x33302e), si = hex(0xb4b7ba), mt = hex(0x6e6a66);
  const win = (u, w = 1.15) => ST.map(([y, h]) => ({u, y, w, h, m: 1, t: 0})), sill = (u, y, w, c) => K.box(u - w / 2, u + w / 2, 0, .16, y - .13, y, c);
  const cornice = L => { bands(K, 0, L, [[14.95, 15.2, .1], [15.2, 15.6, .28], [15.6, 15.82, .5], [15.82, E, .62]], gn); };
  F(0, 0, W, 0);
  // přízemí: okna v osách, vchody ve třetí ose západní a prostřední ose východní zelené části
  const D = [GR[0] + 2.9, GR[1]], ax = [2.4, 6, ...AX, 51.6, 55.4, ...GR.flatMap(c => [c - 2.9, c, c + 2.9])];
  face(K, W, B, ax.map(u => D.includes(u) ? {u, y: 0, w: 1.5, h: 3, t: 2, m: 2} : {u, y: .95, w: 1.2, h: 2, t: 0, m: 1}), {c: pk, k: 0});
  { let a = 0; for (const u of [...D, W + .8]) { K.box(a, u - .8, -.1, .05, -1.4, .78, pl); K.box(a, u - .8, -.1, .08, .78, .84, sl); a = u + .8; } }
  for (const u of ax) if (!D.includes(u) && u > 38) K.box(u - .3, u + .3, .05, .07, .15, .5, dk, 0, false);
  bands(K, 0, W, [[3.85, 3.98, .08], [3.98, 4.22, .2]], pa);
  // obloukové stříšky nad vchody
  for (const c of D) { const n = 8, P = i => { const x = -1 + 2 * i / n; return [c + x * 1.75, 3.15 + .55 * (1 - x * x)]; }; for (let i = 0; i < n; i++) { const [a, p] = P(i), [b, q] = P(i + 1); K.prism([[a, p], [b, q], [b, q + .07], [a, p + .07]], [], .02, 1.35, mt, M.SHEET); } for (const e of [-1, 1]) K.limb([c + e * 1.7, .04, 2.3], [c + e * 1.7, 1.25, 3.15], .035, .035, dk, M.SHEET, 5); }
  // zelený kříž lékárny a pamětní deska
  K.box(AX[0] - .45, AX[0] + .45, .32, .5, 2.75, 3.05, hex(0x1d6b3c), M.SHEET); K.box(AX[0] - .15, AX[0] + .15, .33, .49, 2.45, 3.35, hex(0x1d6b3c), M.SHEET); K.box(AX[0] - .05, AX[0] + .05, 0, .32, 2.85, 2.95, dk, M.SHEET);
  K.box(14.75, 15.75, 0, .06, 1.1, 2.7, hex(0x6b4030), M.SHEET);
  // béžové části: pásová okna se světlými poli mezi nimi
  const beige = (a, b, us, u0, u1) => {
    F(a, 0, b, 0); const q = us.map(u => u - a); face(K, b - a, 14.95, q.flatMap(u => win(u)), {c: be, k: 0, rev: pa, h0: B});
    ST.forEach(([y, h], r) => { q.forEach((u, i) => { if (i + 1 < q.length) { const l = u + .6, m = q[i + 1] - .6; if (m - l > 2.6) { const c = (l + m) / 2; K.box(l + .06, c - .02, 0, .035, y, y + h, pa); K.box(c + .02, m - .06, 0, .035, y, y + h, pa); } else K.box(l + .06, m - .06, 0, .035, y, y + h, pa); } });
      K.box(u0 - a, u1 - a, 0, .16, y - .16, y - .02, sl); K.box(u0 - a, u1 - a, 0, .05, y - .4, y - .16, be);
      if (r < 2) { K.box(u0 - a, u1 - a, 0, .07, y + h + .02, y + h + .22, st); K.box(u0 - a - .06, u1 - a + .06, 0, .2, y + h + .22, y + h + .32, st); } });
  };
  beige(0, 8.5, [2.4, 6], 1.5, 6.9); beige(19.3, 37.8, AX, 19.7, 37.3); beige(48.6, W, [51.6, 55.4], 50.7, 56.3);
  // nápis z jednotlivých písmen mezi prvním a druhým patrem
  F(0, 0, W, 0); { const s = 'POLIKLINIKA SEVER'; [...s].forEach((c, i) => { if (c != ' ') [[0, 0], [.07, .012], [.035, .05], [.05, -.03]].forEach(([e, f], j) => text(K, 20.92 + i * .955 + e, 7.55 + f, .72, c, .05 + j * .008, si, M.SHEET)); }); }
  // zelené části: svislé pásy oken s výplněmi, kuželky pod prvním patrem, štít s oválným oknem a koulemi
  for (const c of GR) {
    F(c - 5.4, 0, c + 5.4, 0); const L = 10.8, q = [2.5, 5.4, 8.3];
    face(K, L, 14.95, q.flatMap(u => win(u, 1.2)), {c: lt, k: 0, rev: g2, h0: B});
    K.box(0, L, 0, .22, 4.72, 4.84, st); K.box(0, L, 0, .08, 4.22, 4.72, lt);
    const e = [0, ...q.flatMap(u => [u - .92, u + .92]), L]; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) K.box(e[i * 2] + .02, e[i * 2 + 1] - .02, 0, .05, 4.88 + j * .62, 5.46 + j * .62, gn);
    for (const u of q) {
      for (const s of [-1, 1]) K.box(u + s * .76 - .15, u + s * .76 + .15, 0, .06, 4.84, 14.95, gn);
      for (let i = 0; i < 6; i++) K.box(u - .5 + i * .2 - .045, u - .5 + i * .2 + .045, .08, .13, 4.26, 4.68, g2, 0, false);
      K.prism(rect(u, 6.93, 1.2, 1.08), [arch(u, 6.98, 1.02, .02, .5, 10)], 0, .045, gn); K.ball(u, .06, 7.75, .15, g2, 0, 1, 6);
      for (const y of [8.85, 12.75]) { K.box(u - .85, u + .85, 0, .2, y - .14, y, wh); K.box(u - .75, u + .75, 0, .12, y - .28, y - .14, wh); }
      K.prism(rect(u, 10.85, 1.2, 1.6), [rect(u, 11, 1, 1.3)], 0, .045, gn); K.ball(u, .02, 11.72, .2, g2, 0, 1.6, 6);
    }
    for (let u = .15; u < L; u += .3) K.box(u, u + .14, .02, .14, 14.78, 14.93, gn, 0, false);
    const m = L / 2, o = {c: lt, k: 0};
    // atika a trojúhelníkový štít nad římsou
    K.prism([[.2, E], [L - .2, E], [L - .2, 17.1], [m + 3.75, 17.1], [m, 19.7], [m - 3.75, 17.1], [.2, 17.1]], [arch(m, 16.75, .8, .85, .4, 10)], -.35, 0, lt, 0, gn, true);
    K.glass(m, 16.7, .86, 1.35, -.22, 0, .4, 1); K.prism(arch(m, 16.6, 1.15, 1, .58, 10), [arch(m, 16.75, .8, .85, .4, 10)], 0, .06, gn);
    for (const s of [-1, 1]) { const x = v => m + s * v; K.box(Math.min(x(3.7), x(5.3)), Math.max(x(3.7), x(5.3)), -.45, .16, 17.1, 17.28, gn); K.lathe(x(4.75), -.15, 17.28, [[.3, 0], [.3, .12], [.14, .2]], 8, st, M.STONE); K.ball(x(4.75), -.15, 17.8, .4, hex(0x6d6a5e), M.STONE);
      K.prism([[x(3.8), 17.05], [x(3.8), 17.28], [m, 19.95], [m, 19.68]], [], -.45, .2, gn, 0, null, true);
      // stříška za štítem vbíhá do hlavní střechy
      slope(K, [[x(3.8), -.3, 17.28], [m, -.3, 19.93], [m, -6.6, 19.93], [x(3.8), -1.9, 17.28]], rf, M.SHEET); }
  }
  // zadní a boční stěny (odhad), římsa kolem celého domu
  F(0, 0, W, 0); cornice(W);
  const back = L => { const n = Math.max(1, Math.round(L / 3.6)), w = L / n, q = []; if (L > 5) for (let i = 0; i < n; i++) for (const y of [1, 4.95, 8.85, 12.75]) q.push({u: (i + .5) * w, y, w: 1.2, h: 1.8, m: 1, t: 0}); face(K, L, E, q, {c: be, k: 0}); for (const a of q) sill(a.u, a.y, 1.4, sl); bands(K, 0, L, [[15.5, 15.8, .2], [15.8, E, .4]], gn); };
  along(F, [[W, 0], [W, -15.7], [4.5, -15.7], [-1.7, -2.7], [0, 0]], back);
  // střecha: hřeben ve dvou třetinách délky rovný, na západě valba, na východě štítová zeď
  const y = -7.85, a = 8.5, Q = {p: [-.1, .62, E], q: [-2.3, -2.6, E], r: [4.2, -16.2, E], s: [W, -16.2, E], t: [W, .62, E], m: [a, y, R], n: [W, y, R]};
  F(0, 0, 1, 0); for (const f of ['ptnm', 'srmn', 'qpm', 'rqm']) slope(K, [...f].map(c => Q[c]), rf, M.SHEET);
  F(W, 0, W, -15.7); K.prism([[0, E], [15.7, E], [7.85, R - .06]], [], -.3, 0, be);
  // schodišťové přístavky do dvora a komíny
  for (const [u0, u1, d0, h] of [[11.6, 20.2, -20.2, 8.4], [16.1, 19.7, -18, 21.6], [39.6, 44, -19.2, 18.6]]) { const g = h > 9 ? [0, 1, 2, 3] : []; along(F, [[u1, -14.5], [u1, d0], [u0, d0], [u0, -14.5]], (L, i) => { face(K, L, h, i == 1 ? g.map(j => ({u: L / 2, y: 2.6 + j * 3.9, w: 1.3, h: 1.7, m: 1, t: 0})) : [], {c: be, k: 0}); }); F(0, 0, 1, 0); K.box(u0 - .15, u1 + .15, d0 - .15, -14.4 + (h > 20 ? 1 : 0), h, h + .18, rf, M.SHEET); }
  F(0, 0, 1, 0); for (const u of [7.6, 24, 34, 53]) { K.box(u - .5, u + .5, y - 1.7, y - .9, 19, R + 1.1, hex(0x8a5a48), M.BRICK); K.box(u - .58, u + .58, y - 1.78, y - .82, R + 1.1, R + 1.25, st); }
}

// ---------- rozhlas: u běží po jižním průčelí do ulice, u = 0 je spára mezi skleněným schodištěm a zděným domem
const CR = {A: [285.5, -418.1], u: [.8954, .4452], box: [-9.5, 12, -20, -4], at: [-12, 0, 10, 19], solid: []};
// tahy písmen nápisu na nároží (x, y v jednotkové výšce)
const SG = {Č: [[1, 0, 0, 0], [0, 0, 0, 1], [0, 1, 1, 1], [.2, 1.45, .5, 1.2], [.5, 1.2, .8, 1.45]], E: [[0, 0, 0, 1], [0, 0, 1, 0], [0, .5, .9, .5], [0, 1, 1, 1]], S: [[0, 0, 1, 0], [1, 0, 1, .5], [0, .5, 1, .5], [0, .5, 0, 1], [0, 1, 1, 1]], K: [[0, 0, 0, 1], [0, .45, 1, 1], [.3, .6, 1, 0]], Ý: [[.5, 0, .5, .5], [.5, .5, 0, 1], [.5, .5, 1, 1], [.4, 1.2, .75, 1.45]], R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, .5], [0, .5, 1, .5], [.45, .5, 1, 0]], O: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0, 1, 0], [0, 1, 1, 1]], Z: [[0, 1, 1, 1], [1, 1, 0, 0], [0, 0, 1, 0]], H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, .5, 1, .5]], L: [[0, 0, 0, 1], [0, 0, 1, 0]], A: [[0, 0, .5, 1], [.5, 1, 1, 0], [.2, .4, .8, .4]]};
function radio(K, z) {
  const F = site(K, CR, z), W = 20.2, H = 14.2, T = 17.4, N = -20.5, LO = 9.4;
  const gr = hex(0x9d9992), g2 = hex(0x8d8a85), lt = hex(0xb6b1a9), wh = hex(0xc9c9c6), wd = hex(0x8a5a30), bl = hex(0x2c5470), b2 = hex(0x213f56), al = hex(0xc0c6ca), br = hex(0x6b4438), dk = hex(0x35383b), rf = hex(0x85898c), md = hex(0x6f6d69);
  const O = {c: gr, k: 0, rev: g2, dp: -.3};
  // dřevěná okna: rám, příčle a parapet
  const wood = (q, n) => { for (const a of q) { const {u, y, w, h} = a, d = -.18; for (const e of [-1, 1]) K.box(u + e * (w / 2 - .05) - .05, u + e * (w / 2 - .05) + .05, d, d + .1, y, y + h, wd, M.WOOD, false); for (const v of [y, y + h - .1]) K.box(u - w / 2 + .1, u + w / 2 - .1, d, d + .1, v, v + .1, wd, M.WOOD); for (let i = 1; i < n; i++) { const x = u - w / 2 + w * i / n; K.box(x - .06, x + .06, d, d + .09, y + .1, y + h - .1, wd, M.WOOD, false); } K.box(u - w / 2 - .06, u + w / 2 + .06, -.1, .08, y - .08, y, wd, M.WOOD); } };
  // prosklená stěna: tři vodorovné pruhy na podlaží, svislé spáry a bílé lišty
  const glaz = (L, h0, h1, rows, seed) => {
    const n = Math.max(1, Math.round(L / 1.55)), w = L / n, b = (h1 - h0) / rows; K.box(0, L, -.25, 0, h0, h1, b2, M.SHEET);
    for (let j = 0; j < rows; j++) { const y = h0 + j * b; if (j % 3 == 1) K.glass(L / 2, y - .02, L, b + .04, .03, 3, NC[(j * 5 + seed * 10 | 0) % NC.length], 0); for (let i = 0; i < n; i++) { const u = i * w; if (j % 3 == 1) K.box(u - .025, u + .025, .03, .06, y, y + b, b2, M.SHEET, false); else K.quad(K.w(u + .03, .02, y + .05), K.w(u + w - .03, .02, y + .05), K.w(u + w - .03, .02, y + b - .05), K.w(u + .03, .02, y + b - .05), K.n(0, 1, 0), mix(bl, b2, (i * 3 + j * 5) % 4 * .2), M.SHEET); }
      const t = j % 3 ? .035 : .08; K.box(0, L, 0, .09, y - t, y + t, al, M.SHEET); }
    K.box(-.05, L + .05, -.25, .1, h1 - .08, h1 + .06, al, M.SHEET);
  };
  const deck = (u0, u1, d0, d1, h, c = rf) => { F(0, 0, 1, 0); K.quad(K.w(u0, d0, h), K.w(u0, d1, h), K.w(u1, d1, h), K.w(u1, d0, h), K.n(0, 0, 1), c, M.SHEET); };
  // jižní průčelí: tři řady po pěti oknech, bílý sokl se sklepními okny
  F(0, 0, W, 0); { const us = [2.3, 5.2, 8.2, 11.2, 14.1], q = [2.05, 5.92, 9.75].flatMap(y => us.map(u => ({u, y, w: 1.45, h: 1.85, t: 3, m: 1}))), s = us.map(u => ({u, y: .1, w: 1.4, h: .5, t: 3, m: 1}));
    face(K, W, H, [...q, ...s], O); wood(q, 3); wood(s, 1); for (const y of [2.05, 5.92, 9.75]) for (let i = 0; i < 4; i++) K.box(us[i] + .74, us[i + 1] - .74, 0, .025, y - .02, y + 1.85, lt);
    K.prism([[.5, -.3], [15.2, -.3], [15.2, 1.15], [.5, 1.15]], s.map(a => rect(a.u, a.y, a.w, a.h)), 0, .03, wh); K.box(0, W, 0, .05, -1.4, -.3, br, M.BRICK); K.box(-.02, W + .04, -.3, .06, H, H + .1, dk, M.SHEET); }
  // východní průčelí: trojdílná okna, mělký předstupující blok, vstupní stříška a svislý nápis
  F(W, 0, W, N); { const us = [4.4, 8.4, 12.4, 16.4], q = [...us.map(u => ({u, y: 9.8, w: 2.4, h: 1.8, t: 3, m: 1})), {u: 4.4, y: 5.95, w: 2.4, h: 1.8, t: 3, m: 1}]; face(K, 20.5, H, q, {...O, c: g2, rev: md}); wood(q, 2); K.box(0, 6.2, 0, .03, -.2, 2.45, wh); K.box(0, 20.5, 0, .05, -1.4, -.2, br, M.BRICK);
    K.box(6.2, 20.5, .05, .4, -1.4, 9.4, gr); K.box(6.15, 20.5, .05, .46, 9.4, 9.52, br, M.SHEET); K.box(6.16, 6.24, .05, .43, 0, 9.4, lt);
    for (const u of [10.2, 15.4]) { K.glass(u, 2.85, 2.6, .8, .43, 3, .3, 2); K.box(u - 1.5, u + 1.5, .4, .85, 3.7, 3.82, br, M.SHEET); K.glass(u, 0, 1.5, 2.5, .43, 2, .4, 2); }
    // písmena leží, čtou se zdola nahoru: osa x písmene míří vzhůru, y doleva
    const s = .62, p = .52, x0 = 2.35; [...'ČESKÝ ROZHLAS'].forEach((c, i) => { for (const [a, b, e, f] of SG[c] ?? []) { const A = [x0 - b * s, 3.7 + i * p + a * .38], B = [x0 - f * s, 3.7 + i * p + e * .38], l = Math.hypot(B[0] - A[0], B[1] - A[1]), t = [(B[0] - A[0]) / l * .05, (B[1] - A[1]) / l * .05], n = [-t[1], t[0]]; K.prism([[A[0] - t[0] + n[0], A[1] - t[1] + n[1]], [A[0] - t[0] - n[0], A[1] - t[1] - n[1]], [B[0] + t[0] - n[0], B[1] + t[1] - n[1]], [B[0] + t[0] + n[0], B[1] + t[1] + n[1]]], [], .04, .14, dk, M.SHEET); } });
    K.box(0, 20.5, -.3, .06, H, H + .1, lt); }
  // nízká zadní část (odhad oken)
  along(F, [[W, N], [W, -34.9], [.1, -34.9], [0, N]], (L, i) => { const n = Math.round(L / 3.4), q = []; if (i != 1) for (let j = 0; j < n; j++) for (const y of [1.8, 5.7]) q.push({u: (j + .5) * L / n, y, w: 1.45, h: 1.8, t: 3, m: 2}); face(K, L, LO, q, O); wood(q, 2); K.box(0, L, -.3, .05, LO, LO + .12, dk, M.SHEET); });
  deck(0, W, -34.8, N, LO - .02, md);
  // severní a západní stěna zděné části
  F(W, N, 0, N); face(K, W, H, [3, 7, 11, 15].map(u => ({u, y: 10, w: 1.45, h: 1.8, t: 3, m: 2})), {...O, h0: LO - .3}); F(0, N, 0, -12); { const q = [2.2, 6.2].flatMap(u => [1.8, 5.9, 9.8].map(y => ({u, y, w: 1.45, h: 1.8, t: 3, m: 2}))); face(K, 8.5, H, q, O); wood(q, 2); }
  // ustoupené skleněné patro nad celým domem
  along(F, [[-12.4, -3.3], [0, -2.5], [W - .9, -2.5], [W - .9, N + .3], [.2, N + .3], [.2, -11.8], [-12.4, -11.8]], (L, i) => { if (i < 3) glaz(L, H, T, 3, i * .3); else face(K, L, T, [], {...O, c: lt, h0: H - .3}); });
  deck(0, W, N, 0, H, md); deck(-16.2, 0, -12, -.9, H, md); deck(.2, W - .9, N + .3, -2.5, T); deck(-12.4, .2, -11.8, -2.7, T - .01);
  F(0, 0, 1, 0); K.box(7, 13, -14.5, -8, T, T + 1.2, lt); K.box(7.3, 12.7, -14.2, -8.3, T + 1.2, T + 1.3, dk, M.SHEET); K.lathe(-10.5, -9, T, [[.05, 0], [.03, 4.2]], 5, al, M.SHEET); for (const h of [2.6, 3.3, 3.9]) K.box(-11.3, -9.7, -9.02, -8.98, T + h, T + h + .04, al, M.SHEET);
  // skleněné schodiště nad ustoupeným vchodem a světlá štítová zeď u školy
  F(-16.2, -.9, -12.4, -.9); face(K, 3.8, H + .3, [], {...O, c: lt}); F(-12.4, -.9, 0, -.9); glaz(12.4, 2.35, H, 11, .1); K.box(0, 12.4, -1.8, -.25, 2.2, 2.4, dk);
  K.box(0, 1.6, -1.8, 0, -1.4, 2.27, g2, M.STONE); F(-12.4, -2.7, 0, -2.7); face(K, 12.4, 2.3, [{u: 4.4, y: 0, w: 2.2, h: 2.15, t: 5, m: 2}, {u: 9.4, y: .7, w: 1.1, h: 1.3, t: 3, m: 1}], {...O, c: g2, k: M.STONE});
  along(F, [[0, -12], [-16.2, -12], [-16.2, -.9]], L => face(K, L, H, [], {...O, c: lt}));
}
export default [[PS, poly], [CR, radio]];
