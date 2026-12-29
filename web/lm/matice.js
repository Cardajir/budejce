// Škola v ulici Matice školské na rohu Komenského: novorenesanční nároží se štíty; u běží po jižním průčelí od rohu na východ, d do ulice (na jih)
import {Kit, M, hex, arch, rect, trim, bands, slope, site, face} from '../kit.js';

const S = {A: [-67.5, -982.4], u: [.9968, .0797], box: [-6, 49, -42.6, 1], at: [0, 12, 24, 36, 47], solid: []};
const E = 15.1, P = 16.4;   // horní hrana římsy a atiky
const TAU = Math.PI * 2, disc = (u, y, r, n = 10, s = 1) => Array.from({length: n}, (_, i) => [u + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r * s]);

function school(K, z) {
  const F = site(K, S, z), c = hex(0xa1ad8d), t = hex(0xc6c5bc), so = hex(0xa5a69f), pa = hex(0xc2b9a9), sg = hex(0x93705f), sm = hex(0xa89283), ro = hex(0x98553c), dk = hex(0x35322f), br = hex(0x4c4039), sh = hex(0x5b6064), go = hex(0xa08349), O = {c, rev: t};
  const row = (a, n, p) => Array.from({length: n}, (_, i) => a + i * p), W = 1.1;
  // sgrafitový pás: rozvilina z listů na světlém poli
  const leaf = (u, w, y, h) => { K.box(u - w / 2, u + w / 2, 0, .03, y, y + h, pa, 0, false); const n = Math.max(2, Math.round(w / .55)); for (let i = 0; i < n; i++) { const x = u - w / 2 + (i + .5) * w / n, e = i % 2 ? 1 : -1; for (const [a, b] of [[-.1, .12], [.12, -.1]]) K.prism(disc(x + a, y + h / 2 + b * e, .17, 6, .6), [], .03, .04, sg); } K.box(u - w / 2 + .1, u + w / 2 - .1, .03, .037, y + h / 2 - .02, y + h / 2 + .02, sg, 0, false); };
  // okna: přízemí se segmentem, 1. patro s římsou na konzolách, 2. patro s rovnou římsou
  const lower = (u, i) => ({u, y: 2.15, w: W, h: 2.15, r: .24, t: 0, m: 2}), mid = u => ({u, y: 6.35, w: W, h: 2.4, t: 0, m: 2}), high = u => ({u, y: 10.8, w: W, h: 2.5, t: 0, m: 2});
  const wall = (l, us, doors = []) => { const g = us.map((u, i) => doors.includes(i) ? {u, y: .12, w: 1.45, h: 4.1, t: 2, m: 2} : lower(u)), a = us.map(mid), b = us.map(high); face(K, l, E - .6, [...g, ...a, ...b], O);
    for (const q of g) { if (q.t == 2) portal(q.u); else { K.box(q.u - .68, q.u + .68, 0, .1, 2.05, 2.15, t, 0, false); K.box(q.u - .1, q.u + .1, 0, .07, 4.33, 4.7, c, 0, false); } }
    for (const q of a) { trim(K, q, t, {sill: 0, f: .17}); K.box(q.u - .72, q.u + .72, 0, .06, 5.45, 6.05, t, 0, false); K.box(q.u - .74, q.u + .74, 0, .07, 8.92, 9.25, t, 0, false); for (const e of [-1, 1]) { K.box(q.u + e * .86 - .1, q.u + e * .86 + .1, 0, .2, 8.8, 9.25, t); K.box(q.u + e * .86 - .07, q.u + e * .86 + .07, 0, .1, 8.45, 8.8, t); } K.box(q.u - 1.05, q.u + 1.05, 0, .3, 9.25, 9.4, t); }
    for (const q of b) { trim(K, q, t, {f: .2}); K.box(q.u - .72, q.u + .72, 0, .07, 13.5, 13.75, t, 0, false); K.box(q.u - .92, q.u + .92, 0, .24, 13.75, 13.88, t); K.prism([[q.u - .5, 10.64], [q.u + .5, 10.64], [q.u + .12, 10.42], [q.u, 10.25], [q.u - .12, 10.42]], [], 0, .08, t); } dress(l, doors.map(i => us[i])); };
  // sokl, kordony a hlavní římsa
  const dress = (l, d = []) => { let u = 0; for (const x of [...d, null]) { const e = x == null ? l : x - 1.15; K.box(u, e, -.2, .1, -1.5, .75, so, M.STONE); u = x == null ? l : x + 1.15; } bands(K, 0, l, [[5.05, 5.22, .1], [5.22, 5.45, .24], [6.05, 6.2, .14], [14.25, 14.38, .1], [14.38, 14.65, .24], [14.65, 14.82, .4], [14.82, E, .58]], t); };
  const portal = u => { for (const e of [-1, 1]) { K.box(u + e * .98 - .2, u + e * .98 + .2, 0, .24, -.2, 4.35, t); K.box(u + e * .98 - .25, u + e * .98 + .25, 0, .3, -.4, .75, t); K.box(u + e * .98 - .25, u + e * .98 + .25, 0, .32, 4.35, 4.5, t); } K.box(u - 1.18, u + 1.18, 0, .22, 4.5, 5.05, t); K.prism([[u - 1.6, 5.05], [u + 1.6, 5.05], [u + 1.6, 5.2], [u, 6.3], [u - 1.6, 5.2]], [[[u - .95, 5.25], [u + .95, 5.25], [u, 5.95]]], 0, .42, t); K.prism([[u - 1.1, 5.2], [u + 1.1, 5.2], [u, 6.05]], [], 0, .12, t); K.box(u - .8, u + .8, 0, .35, -.4, .1, so, M.STONE); };
  // hladká zeď bez oken (nároží, štítové zdi)
  const blank = (l, H, h0 = -1.5) => K.box(0, l, -.3, 0, h0, H, c, M.BOSS);
  // malované postavy ve výklencích mezi pilastry; i mění postoj
  const niche = (us, w = 1.78) => { const a = us[0] - w / 2, b = us.at(-1) + w / 2;
    us.forEach((u, i) => { K.prism(arch(u, 10.95, 1.4, 1.75, .7, 10), [], 0, .04, pa); K.prism(arch(u, 10.95, 1.62, 1.75, .81, 10), [arch(u, 10.96, 1.4, 1.74, .7, 10)], 0, .11, t); const e = i % 2 ? -1 : 1, y = 11.15; K.prism([[u - .56, y], [u + .54, y], [u + .5, y + .75], [u + .5, y + 1.15], [u + .34, y + 1.38], [u - .34, y + 1.38], [u - .52, y + 1.1], [u - .5, y + .7]], [], .04, .055, sm);
      // vlasy, tvář, vous, záhyby roucha, rukávy a kniha
      const x = u + e * .03, line = (p, q, w = .022, col = sg) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), a = -(q[1] - p[1]) / l * w, b = (q[0] - p[0]) / l * w; K.prism([[p[0] - a, p[1] - b], [q[0] - a, q[1] - b], [q[0] + a, q[1] + b], [p[0] + a, p[1] + b]], [], .05, .062, col); };
      K.prism(disc(x, y + 1.66, .2, 9, 1.2), [], .04, .06, sg); K.prism(disc(x + e * .02, y + 1.68, .125, 8, 1.25), [], .055, .066, sm); K.prism([[x - .1, y + 1.58], [x + .13, y + 1.58], [x + .02, y + 1.22]], [], .055, .07, sg);
      for (const [a, b] of [[-.46, -.36], [-.3, -.24], [-.12, -.1], [.08, .06], [.27, .2], [.44, .36]]) line([u + a, y + .04], [u + b, y + .55 + (a * 7 % .2)]);
      for (const k of [-1, 1]) { line([u + k * .42, y + 1.2], [u + k * .44, y + .75], .05); line([u + k * .44, y + .76], [u + k * .08, y + .68 + k * .05], .05); line([u + k * .2, y + 1.3], [u + k * .07, y + .85]); } K.prism(rect(u + e * .06, y + .62, .3, .22), [], .06, .074, pa); });
    for (let i = 0; i <= us.length; i++) { const u = a + i * w; K.box(u - .2, u + .2, 0, .16, 10.85, 13.45, t); K.box(u - .27, u + .27, 0, .22, 13.3, 13.45, t); K.box(u - .22, u + .22, 0, .28, 10.35, 10.7, t); K.box(u - .17, u + .17, 0, .18, 10.12, 10.35, t); } K.box(a - .32, b + .32, 0, .26, 13.45, 13.75, t); K.box(a - .32, b + .32, 0, .3, 10.7, 10.88, t); };
  // nápisová deska s medailonem a festony
  const plaque = u => { K.box(u - 1.05, u + 1.05, 0, .12, 7.75, 8.35, t); for (const e of [-1, 1]) { K.box(u + e * 1.2 - .15, u + e * 1.2 + .15, 0, .09, 7.88, 8.22, t); K.prism(disc(u + e * .62, 8.48, .36, 8, .5), [], 0, .1, t); K.prism(disc(u + e * .4, 7.7, .3, 8, .55), [], 0, .08, t); } K.box(u - 1.2, u + 1.2, 0, .18, 8.35, 8.44, t); K.prism(disc(u, 8.72, .32, 12), [], 0, .16, t); K.box(u - .1, u + .1, 0, .1, 7.2, 7.75, t); };
  // atika: plné pole, ležaté otvory (o) nebo prolamované skupiny (g)
  const attic = (l, {o = [], g = []} = {}) => { K.prism([[0, E], [l, E], [l, P], [0, P]], o.map(u => arch(u, E + .22, 1.75, .18, .5, 8)), -.4, 0, t, 0, null, true); if (o.length) K.box(.3, l - .3, -.62, -.42, E, P - .1, dk, 0, false); for (const [a, b] of g) for (let u = a + .2; u < b; u += .5) K.prism([[u - .17, E + .85], [u + .17, E + .85], [u, E + .42]], [], 0, .012, dk); K.box(0, l, -.46, .1, P - .14, P, t); K.box(0, l, 0, .08, E, E + .22, t, 0, false); };
  const pier = (u, H = .75) => { K.box(u - .42, u + .42, -.5, .12, E + .22, P + H, t); K.box(u - .52, u + .52, -.58, .2, P + H, P + H + .12, sh, M.SHEET); K.box(u - .16, u + .16, -.35, -.03, P + H + .12, P + H + .3, go); K.ball(u, -.19, P + H + .5, .23, go, 0); };
  // obrys štítu: zrcadlená pravá polovina [vzdálenost od osy, výška]
  const sil = (u, r) => [...r.map(([x, y]) => [u + x, y]), ...r.slice().reverse().map(([x, y]) => [u - x, y])];
  const vane = (u, y, H = 1.5) => { K.lathe(u, -.22, y, [[.2, 0], [.1, .2], [.04, .35], [.025, H], [0, H]], 6, dk, M.SHEET); K.box(u - .08, u + .42, -.23, -.21, y + H - .32, y + H - .1, dk, M.SHEET); };
  // nárožní štít s volutami; w okna: 1 obloukové, 2 dvojice úzkých
  const gable = (u, n = 1) => { const y = P, H = 2.55, T = y + H;
    const v = [[2.65, y], [2.6, y + .35], [2.35, y + .8], [1.95, y + 1.15], [1.62, y + 1.6], [1.45, y + 2.1], [1.42, T]], win = n == 1 ? [arch(u, y + .1, .72, 1.05, .36, 8)] : [rect(u - .42, y + .25, .42, 1.45), rect(u + .42, y + .25, .42, 1.45)];
    K.prism(sil(u, v), win, -.45, 0, t, 0, null, true); for (const q of n == 1 ? [[u, y + .1, .78, 1.45]] : [[u - .42, y + .25, .46, 1.5], [u + .42, y + .25, .46, 1.5]]) K.glass(q[0], q[1], q[2], q[3], -.2, 0, .4, 1);
    if (n == 1) { K.prism(rect(u, y + .02, 1.62, 1.9), [arch(u, y + .03, 1.02, 1.15, .51, 8)], 0, .03, c); K.box(u - .1, u + .1, 0, .14, y + 1.5, y + 1.8, t); }
    for (const e of [-1, 1]) { K.box(u + e * 1.08 - .2, u + e * 1.08 + .2, 0, .14, y, y + 1.75, t); K.box(u + e * 1.08 - .27, u + e * 1.08 + .27, 0, .2, y + 1.75, y + 1.95, t); K.prism([[u + e * 1.42, y + .12], [u + e * 2.4, y + .12], [u + e * 2.1, y + .75], [u + e * 1.5, y + 1.3]], [], 0, .03, pa); K.prism(disc(u + e * 1.72, y + .42, .22, 7, .7), [], .03, .04, sg); K.prism(disc(u + e * 1.58, y + .85, .13, 6, 1.4), [], .03, .04, sg); K.prism(disc(u + e * 2.08, y + .35, .14, 6), [], .03, .04, sg); }
    K.box(u - 1.5, u + 1.5, -.5, .16, T - .28, T - .1, t); K.box(u - 1.75, u + 1.75, -.55, .34, T - .1, T + .06, t); K.box(u - 1.8, u + 1.8, -.58, .38, T + .06, T + .13, ro);
    K.prism(sil(u, [[1.35, T + .13], [1.3, T + .33], [.9, T + .42], [.68, T + .7], [.62, T + .9]]), [], -.42, .06, t, 0, null, true); K.box(u - .75, u + .75, -.5, .14, T + .9, T + 1, t); K.prism(sil(u, [[.6, T + 1], [.52, T + 1.25], [.2, T + 1.45], [.12, T + 1.75]]), [], -.36, 0, t, 0, null, true); vane(u, T + 1.75, 1.7);
    leaf(u, 1.5, E + .4, .66); for (const e of [-1, 1]) leaf(u + e * 1.95, 1.5, E + .4, .66);
    // sedlová stříška za štítem
    slope(K, [[u - 1.9, -.4, P + .6], [u - 1.9, -3.4, P + .6], [u, -5, T - .15], [u, -.4, T - .15]], ro, M.TILE); slope(K, [[u + 1.9, -.4, P + .6], [u, -.4, T - .15], [u, -5, T - .15], [u + 1.9, -3.4, P + .6]], ro, M.TILE); };
  // malý štítek uprostřed atiky
  const small = u => { K.prism(sil(u, [[1.25, P], [1.15, P + .3], [.75, P + .75], [.5, P + 1.3], [.48, P + 1.7]]), [], -.4, 0, t, 0, null, true); K.prism(sil(u, [[.85, P + .12], [.5, P + .7], [.32, P + 1.3]]), [], 0, .03, pa); K.prism(disc(u, P + .5, .3, 8, .8), [], .03, .04, sg); K.prism(disc(u, P + 1, .16, 7, 1.3), [], .03, .04, sg); K.box(u - .68, u + .68, -.5, .16, P + 1.7, P + 1.84, t); K.box(u - .72, u + .72, -.52, .2, P + 1.84, P + 1.9, ro); K.prism(sil(u, [[.4, P + 1.9], [.3, P + 2.2], [.14, P + 2.5]]), [], -.36, 0, t, 0, null, true); vane(u, P + 2.5); leaf(u, 1.9, E + .35, .7); for (const e of [-1, 1]) K.ball(u + e * 1.4, -.2, P + .24, .22, go, 0); };
  const pipe = u => { K.box(u - .055, u + .055, .02, .13, .1, 13.9, br, M.SHEET); K.box(u - .17, u + .17, .02, .3, 13.8, 14.2, br, M.SHEET); };

  // --- západní strana do Komenského ulice: severní křídlo, ustoupený střed se vchodem, nároží
  F(-3.3, -42.2, -3.3, -27.2); wall(15, row(2.3, 5, 2.6)); attic(15); { const u = 7.5, y = P, y1 = 18.9, y2 = 20.7;
    K.prism(sil(u, [[6.2, y], [6.1, y + .4], [5.5, y + .95], [4.8, y + 1.35], [4.4, y + 1.9], [4.25, y1]]), [arch(u - 1.9, y + .15, .85, 1.3, .42, 8), arch(u + 1.9, y + .15, .85, 1.3, .42, 8)], -.45, 0, t, 0, null, true); for (const e of [-1, 1]) { K.glass(u + e * 1.9, y + .1, .92, 1.85, -.2, 0, .3, 1); for (const x of [.95, 2.9]) { K.box(u + e * x - .2, u + e * x + .2, 0, .12, y, y1 - .4, t); } K.prism([[u + e * 3.3, y + .1], [u + e * 5.4, y + .1], [u + e * 4.4, y + 1.1], [u + e * 3.9, y + 1.9], [u + e * 3.3, y + 2]], [], 0, .03, pa); for (const [a, b, r] of [[3.75, .45, .3], [4.4, .4, .24], [3.65, 1.1, .22], [4, .85, .16], [3.55, 1.6, .14], [4.9, .3, .14]]) K.prism(disc(u + e * a, y + b, r, 7, .75), [], .03, .04, sg); pier(u + e * 6.9); K.box(u + e * 3.9 - .3, u + e * 3.9 + .3, -.45, .05, y1 + .1, y1 + .75, t); K.ball(u + e * 3.9, -.2, y1 + 1, .24, go, 0); leaf(u + e * 2, 1.7, E + .4, .66); leaf(u + e * 4.6, 2.2, E + .4, .66); }
    K.prism(rect(u, y + 1.15, 1.2, 1.9), [], 0, .03, pa); K.prism(disc(u, y + 1.2, .4, 10, 1.4), [], .03, .04, sg); leaf(u, 1.5, E + .4, .66);
    K.box(u - 4.5, u + 4.5, -.5, .28, y1 - .1, y1 + .06, t); K.box(u - 4.35, u + 4.35, -.48, .14, y1 - .4, y1 - .1, t); K.prism(sil(u, [[3.4, y1 + .06], [3.2, y1 + .4], [2.5, y1 + .75], [2.15, y1 + 1.2], [2, y2]]), [], -.45, 0, t, 0, null, true); K.prism(sil(u, [[2.7, y1 + .2], [1.9, y1 + .75], [1.65, y2 - .2]]), [], 0, .03, pa); for (const [a, b, r] of [[0, .85, .36], [-.8, .7, .26], [.8, .7, .26], [-1.6, .45, .22], [1.6, .45, .22]]) K.prism(disc(u + a, y1 + b, r, 8, .8), [], .03, .04, sg);
    K.box(u - 2.2, u + 2.2, -.5, .26, y2, y2 + .15, t); K.prism(sil(u, [[1.3, y2 + .15], [1.1, y2 + .5], [.6, y2 + .75], [.45, y2 + 1.1]]), [], -.4, 0, t, 0, null, true); K.box(u - .6, u + .6, -.45, .1, y2 + 1.1, y2 + 1.22, t); vane(u, y2 + 1.22, 1.8); }
  F(-3.3, -27.2, .2, -27.2); blank(3.5, E - .6); dress(3.5); niche([1.75], 1.8); attic(3.5, {o: [1.75]});
  F(.2, -27.2, .2, -7.6); { const us = row(1.4, 8, 2.4); wall(19.6, us, [3]); attic(19.6, {o: us.filter((_, i) => i != 3)}); small(us[3]); pipe(.25); pipe(19.35); const u = us[3]; K.prism(disc(u, 9.65, .42, 10), [], 0, .16, t); for (const e of [-1, 1]) K.ball(u + e * .8, .12, 9.6, .16, t, 0); }
  F(.2, -7.6, 0, -7.6); K.box(0, .2, -.3, 0, -1.5, P, c);
  F(0, -7.6, 0, 0); blank(7.6, E - .6); dress(7.6); niche([2.12, 3.9, 5.68]); plaque(3.9); attic(7.6); gable(3.8); pier(.45); pier(7.1); pipe(6.95);
  // --- jižní strana do ulice Matice školské: dvakrát trojice oken pod štítem a pětice pod prolamovanou atikou
  F(0, 0, 47.6, 0); { const us = [...row(1.9, 3, 2.75), ...row(10.4, 5, 2.85), ...row(25.4, 3, 2.75), ...row(33.9, 5, 2.85)]; wall(47.6, us, [9]); for (const u of [us[1], us[9]]) { gable(u, 2); for (const e of [-1, 1]) { pier(u + e * (u < 5 ? 4.05 : 3.5)); } K.prism(sil(u, [[.9, 9.4], [.6, 9.75], [.2, 10.05]]), [], 0, .14, t); for (const e of [-1, 1]) { K.prism(sil(u + e * 2.75, [[.7, 9.4], [.35, 9.75], [.1, 9.95]]), [], 0, .1, t); } }
    attic(47.6, {g: [[9.7, 12.1], [12.5, 15.1], [17.4, 20], [20.4, 23], [32.6, 34.8], [35.2, 37.8], [41.4, 44], [44.4, 47]]}); for (const u of [us[5], us[13]]) { K.prism(sil(u, [[.95, P], [.85, P + .3], [.5, P + .7], [.42, P + 1.2]]), [], -.4, 0, t, 0, null, true); K.box(u - .6, u + .6, -.5, .14, P + 1.2, P + 1.32, ro); K.box(u - .3, u + .3, -.42, 0, P + 1.32, P + 1.75, t); K.box(u - .4, u + .4, -.5, .08, P + 1.75, P + 1.85, ro); vane(u, P + 1.85, 1.1); leaf(u, 1.7, E + .35, .7); }
    pipe(23.6); pipe(47.3); }
  // --- dvorní strany (střídmé, bez předlohy)
  const back = (l, H, n) => { const p = l / Math.max(1, n), us = row(p / 2, n, p), q = us.flatMap(u => [{u, y: 2.1, w: 1.15, h: 2.1, t: 0}, {u, y: 6.35, w: 1.15, h: 2.3, t: 0}, {u, y: 10.8, w: 1.15, h: 2.3, t: 0}]); face(K, l, H, q, {...O, k: M.PLA}); for (const a of q) K.box(a.u - .7, a.u + .7, 0, .1, a.y - .1, a.y, t, 0, false); K.box(0, l, -.2, .3, H - .2, H, t); };
  F(47.6, 0, 47.6, -14.2); K.prism([[0, -1.5], [14.2, -1.5], [14.2, 16.2], [8, 19.6], [.4, 15.4], [0, 15.4]], [], -.3, 0, c, M.PLA);
  F(47.6, -14.2, 38, -14.2); back(9.6, 16.2, 3); F(38, -14.2, 18, -14.2); back(20, 14.8, 7); F(38, -14.2, 38, 0); K.prism([[0, 14.6], [13.8, 14.6], [13.8, 15.4], [6.2, 19.6], [0, 16.2]], [], -.3, 0, c, M.PLA);
  F(18, -14.2, 18, -11); K.box(0, 3.2, -.3, 0, -1.5, 14.8, c, M.PLA); F(18, -11, 11.2, -11); back(6.8, 15.4, 2); F(11.2, -11, 11.2, -27.2); back(16.2, 17, 5); F(11.2, -27.2, 12.8, -27.2); K.box(0, 1.6, -.3, 0, -1.5, 15.5, c, M.PLA); F(12.8, -27.2, 12.8, -42.2); back(15, 15.5, 5); F(12.8, -42.2, -3.3, -42.2); K.box(0, 16.1, -.3, 0, -1.5, 15.5, c, M.PLA);
  // --- střechy
  F(0, 0, 47.6, 0); const T = M.TILE, r = p => slope(K, p, ro, T);
  r([[.9, -33, 15.5], [.9, -.4, 15.5], [5.2, -5.2, 19.1], [5.2, -33, 19.1]]); r([[5.2, -33, 19.1], [5.2, -5.2, 19.1], [11.5, -11, 17], [11.5, -33, 17]]);   // křídlo podél Komenského
  r([[.4, -.4, 15.4], [38, -.4, 15.4], [38, -5.2, 19.1], [5.2, -5.2, 19.1]]); r([[5.2, -5.2, 19.1], [38, -5.2, 19.1], [38, -11.1, 15.4], [5.2, -11.1, 15.4]]);   // křídlo podél Matice školské
  r([[38, -.4, 15.4], [47.6, -.4, 15.4], [47.6, -8, 19.6], [38, -8, 19.6]]); r([[38, -8, 19.6], [47.6, -8, 19.6], [47.6, -14.5, 16.1], [38, -14.5, 16.1]]);
  slope(K, [[18, -11, 15.4], [38, -11, 15.4], [38, -14.5, 14.8], [18, -14.5, 14.8]], sh, M.SEAM);
  r([[-3, -27.6, 15.5], [12.9, -27, 15.5], [7, -34.7, 20.3], [-3, -34.7, 20.3]]); r([[-3, -42.3, 15.5], [-3, -34.7, 20.3], [7, -34.7, 20.3], [12.9, -42.3, 15.5]]); r([[12.9, -27, 15.5], [12.9, -42.3, 15.5], [7, -34.7, 20.3]]);   // severní křídlo
  for (const [a, b, d, h] of [[5.4, 38, -5.2, 19.1], [38, 47.6, -8, 19.6], [-3, 7, -34.7, 20.3]]) K.box(a, b, d - .12, d + .12, h - .08, h + .1, ro); K.box(5.08, 5.32, -31, -5.2, 19, 19.2, ro);
  // střešní okna do ulic, komíny, vikýř nad schodištěm do dvora
  for (const d of [-22.5, -17.2, -14.8, -12.4, -10]) slope(K, [[2.2, d - .4, 16.99], [2.2, d + .4, 16.99], [3.3, d + .4, 17.8], [3.3, d - .4, 17.8]], dk, M.SHEET);
  for (const u of [11.8, 20.5, 33.5, 36]) slope(K, [[u - .4, -2.4, 17.05], [u + .4, -2.4, 17.05], [u + .4, -3.5, 17.9], [u - .4, -3.5, 17.9]], dk, M.SHEET);
  for (const [u, d] of [[6.3, -13], [6.3, -24], [22, -6.2], [36.5, -6.4], [2, -35.6]]) { K.box(u - .4, u + .4, d - .55, d + .55, 17.5, 20.7, t); K.box(u - .5, u + .5, d - .65, d + .65, 20.7, 20.85, so); }
  K.box(7.4, 13.6, -21.5, -16.5, 11, 18, c, M.PLA); K.box(7.2, 13.8, -21.7, -16.3, 18, 18.15, sh, M.SEAM); K.box(11.3, 13.6, -21.5, -16.5, -1.5, 11, c, M.PLA);
}

// tělocvična ve dvoře se spojovacím krčkem: tvar podle výškopisu a leteckého snímku, zdi odhad
function gym(K, z) {
  const F = site(K, S, z), c = hex(0xb9b7ab), sh = hex(0x5b6064), t = hex(0xaaa9a0), a = 24, b = 34.2, m = 29.1, d0 = -41.1, d1 = -16.4, L = d1 - d0;
  const side = l => { face(K, l, 9.6, row(l), {c, k: M.PLA, rev: t}); K.box(0, l, 0, .22, 9.45, 9.6, sh, M.SHEET); }, row = l => Array.from({length: 6}, (_, i) => ({u: (i + .5) * l / 6, y: 4.2, w: 2.7, h: 3.4, t: 0, m: 3}));
  F(a, d0, a, d1); side(L); F(b, d1, b, d0); side(L); for (const f of [[a, d1, b, d1], [b, d0, a, d0]]) { F(...f); K.prism([[0, -1.5], [10.2, -1.5], [10.2, 9.6], [5.1, 10.6], [0, 9.6]], [], -.3, 0, c, M.PLA); }
  F(0, 0, 47.6, 0); slope(K, [[a - .3, d0 - .2, 9.6], [a - .3, d1 + .2, 9.6], [m, d1 + .2, 10.65], [m, d0 - .2, 10.65]], sh, M.SEAM); slope(K, [[b + .3, d0 - .2, 9.6], [m, d0 - .2, 10.65], [m, d1 + .2, 10.65], [b + .3, d1 + .2, 9.6]], sh, M.SEAM);
  K.box(12.8, a, -37.6, -33.4, -1.5, 3.3, c, M.PLA); K.box(12.8, a, -37.8, -33.2, 3.3, 3.5, sh, M.SEAM); K.box(25.5, 33, d1, -14.1, -1.5, 9.8, c, M.PLA); K.box(25.4, 33.1, d1 - .1, -14.1, 9.8, 10, sh, M.SEAM);
}
export default [[S, (K, z) => { school(K, z); gym(K, z); }]];
