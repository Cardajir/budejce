// Kostel Českobratrské církve evangelické, třída 28. října 28: žluté průčelí se štítem a věžičkou podle fotografie, střechy podle DMP,
// zadní strana a boky jsou odhad. u běží od severu k jihu, d ven na západ do ulice.
import {M, hex, mix, arch, rect, slope, site} from '../kit.js';
const EV = {A: [44.3, 773], u: [-.121, -.9927], box: [.5, 20.2, -19, -.5], at: [1, 10, 19], solid: [], tone: [[49.1, 743, 0xd6bd84]]};
const L = 20.65, C = 10.22, U0 = 7.15, U1 = 13.3;
function church(K, z) {
  const F = site(K, EV, z), c = hex(0xd9bd82), t = hex(0xdfc793), so = hex(0xa8743f), gr = hex(0x8d8a84), sl = hex(0x59605f), ca = hex(0x4f5657), dk = hex(0x2c2522), rd = hex(0x7b3b36), S = M.SLATE;
  const CL = [44, 90, 140, 23, 190, 94, 240, 85].map(v => (v + .3) / 255), cl = i => CL[Math.round(i) % 8], sd = i => (i * .377 + .11) % 1, front = () => F(0, 0, 1, 0), circ = (u, h, r, n = 14) => Array.from({length: n}, (_, i) => [u + Math.cos(i / n * Math.PI * 2) * r, h + Math.sin(i / n * Math.PI * 2) * r]);
  front();
  // přízemí: okna s půlkruhem, portál, sokl s břidlicovou hranou a sklepní okénka
  const P = 2.71, lo = [5.67, 9.3, 11.1, 14.8, 17.9], low = u => arch(u, 2.2, .98, 1.56, .5, 10);
  K.prism([[0, -1.5], [L, -1.5], [L, 6.1], [0, 6.1]], [arch(P, .12, 2.3, 3.03, 1.3, 14), ...lo.map(low)], -.5, 0, c, 0, t);
  lo.forEach((u, i) => { K.glass(u, 2.16, 1.06, 2.16, -.3, 5, sd(i), 1); K.box(u - .5, u + .5, -.3, -.24, 3.66, 3.74, dk, M.WOOD, false); K.prism(arch(u, 2.3, 1.34, 1.46, .68, 10), [arch(u, 2.3, 1.06, 1.46, .54, 10)], 0, .06, t); slope(K, [[u - .52, .13, 1.86], [u + .52, .13, 1.86], [u + .47, .01, 2.22], [u - .47, .01, 2.22]], ca, M.SHEET); K.box(u - .52, u + .52, 0, .13, 1.8, 1.86, ca, M.SHEET); });
  for (const [a, b] of [[0, P - 1.5], [P + 1.5, L]]) { K.box(a, b, 0, .08, -1.5, .42, gr, M.STONE); K.box(a, b, 0, .06, .42, 1.45, so); slope(K, [[a, .13, 1.45], [b, .13, 1.45], [b, 0, 1.66], [a, 0, 1.66]], ca, M.SHEET); K.box(a, b, 0, .13, 1.39, 1.45, ca, M.SHEET); }
  for (const u of [9.3, 11.1, 14.8, 17.9]) K.box(u - .4, u + .4, .05, .075, .5, 1.2, dk, M.SHEET);
  // portál: odstupněný oblouk, sloupky a tmavá vrata s nadsvětlíkem
  K.prism(arch(P, 0, 3, 3.15, 1.72, 16), [arch(P, 0, 2.3, 3.15, 1.3, 16)], 0, .13, t); K.prism(arch(P, .1, 2.34, 3.05, 1.32, 16), [arch(P, .1, 1.9, 3.05, 1.02, 16)], -.45, -.2, t);
  for (const e of [-1, 1]) { K.lathe(P + e * 1.03, -.08, .12, [[.13, 0], [.13, .18], [.085, .26], [.08, 2.62], [.14, 2.84], [0, 2.84]], 8, t, 0); K.box(P + e * 1.25 - .28, P + e * 1.25 + .28, -.22, .17, 2.96, 3.15, t); }
  for (let i = 0; i < 11; i++) { const a = (i + .5) / 11 * Math.PI, b = a + .2, q = x => [P + Math.cos(x) * 1.07, -.08, 3.15 + Math.sin(x) * 1.2]; K.limb(q(a - .12), q(b - .06), .075, .075, t, 0, 5); }
  K.box(P - .97, P + .97, -.44, -.4, .1, 3.12, dk, M.WOOD); for (const e of [-1, 1]) for (const [a, b] of [[.3, 1.3], [1.5, 2.9]]) K.box(P + e * .48 - .34, P + e * .48 + .34, -.4, -.375, a, b, mix(dk, [0, 0, 0], .25), M.WOOD); K.box(P - .97, P + .97, -.42, -.34, 3.08, 3.2, dk, M.WOOD); K.glass(P, 3.18, 2, 1.1, -.42, 5, .9, 3); K.box(P - 1.15, P + 1.15, -.45, .32, -.5, .12, gr, M.STONE);
  // římsa mezi patry se šikmým plechem a reflektory pod ní
  for (const [a, b, o] of [[-.02, U0, 0], [U0, U1, .1], [U1, L + .02, 0]]) { K.box(a, b, -.1, .1 + o, 5.68, 5.86, t); K.box(a, b, -.1, .24 + o, 5.86, 6.04, t); slope(K, [[a, .27 + o, 6.04], [b, .27 + o, 6.04], [b, -.18, 6.4], [a, -.18, 6.4]], ca, M.SHEET); for (const x of [a, b]) K.prism([[x - .01, 6.04], [x + .01, 6.04], [x + .01, 6.2], [x - .01, 6.2]], [], -.1, .12 + o, ca, M.SHEET); }
  for (const u of [2.4, 5.6, 9.5, 11, 14.8]) K.box(u - .13, u + .13, 0, .2, 5.3, 5.62, dk, M.SHEET);
  // patro: okno v mělkém výklenku, lizény a obloučkový vlys
  const hi = (u, d, i) => { K.prism(arch(u, 6.2, 1.66, 3.9, .84, 14), [arch(u, 6.5, 1.06, 3.38, .54, 12)], d - .42, d - .2, c, 0, t); K.glass(u, 6.46, 1.14, 4.02, d - .36, 5, cl(i), 3); };
  const wing = (a, b, f0, f1, us, n) => { K.prism([[a, 6], [b, 6], [b, 12.95], [a, 12.95]], us.map(u => arch(u, 6.2, 1.66, 3.9, .84, 14)), -.2, 0, c, 0, t); us.forEach((u, i) => hi(u, 0, i + n));
    const w = (f1 - f0) / 11, q = [[f0, 6.2], [f1, 6.2]]; for (let i = 10; i >= 0; i--) for (let j = 0; j <= 4; j++) { const g = j / 4 * Math.PI; q.push([f0 + (i + .5) * w + Math.cos(g) * w * .5, 11.86 + Math.sin(g) * .24 + (j % 4 ? .06 : 0)]); } K.prism([[a, 6], [b, 6], [b, 12.4], [a, 12.4]], [q], 0, .1, t, 0);
    for (const [y, h, d] of [[12.36, 12.5, .18], [12.5, 12.68, .3], [12.68, 12.84, .44]]) K.box(a, b, -.2, d, y, h, t); K.box(a, b, .3, .56, 12.8, 12.93, ca, M.SHEET); };
  wing(0, U0, .7, U0 - .06, [2.58, 5.69], 1); wing(U1, L, U1 + .06, L - .75, [14.85, 17.87], 3);
  // střední štít: dvojité okno pod společným obloukem, růžice, kruhové okénko a stupňovitý vlys
  const ga = [[U0, 6], [U1, 6], [U1, 12.62], [C, 16.25], [U0, 12.62]], big = arch(C, 6.2, 3.1, 4.25, 1.62, 18); K.prism(ga, [big, circ(C, 13.42, .25)], -.3, .08, c, 0, t); K.glass(C, 13.14, .56, .56, -.05, 5, .7, 0); K.prism(circ(C, 13.42, .38), [circ(C, 13.42, .25)], .08, .13, t);
  { const q = [[C - 2.8, 6.2], [C + 2.8, 6.2]], w = 5.6 / 9; for (let i = 4; i >= -4; i--) { const h = 14.86 - Math.abs(i) * .57; for (let j = 0; j <= 4; j++) { const g = j / 4 * Math.PI; q.push([C + i * w + Math.cos(g) * w * .5, h + Math.sin(g) * .2]); } } K.prism(ga, [q], .08, .17, t); }
  K.prism(big, [-.72, .72].map(e => arch(C + e, 6.5, 1.1, 3.4, .55, 12)), -.42, -.14, c, 0, t); for (const e of [-.72, .72]) K.glass(C + e, 6.46, 1.18, 4.05, -.34, 5, cl(6 + e), 3); K.prism(arch(C, 6.3, 3.5, 4.15, 1.82, 18), [arch(C, 6.3, 3.1, 4.15, 1.62, 18)], .08, .14, t);
  K.lathe(C, -.06, 6.4, [[.14, 0], [.14, .15], [.08, .25], [.075, 3.3], [.16, 3.52], [.16, 3.6], [0, 3.6]], 8, t, 0);
  K.prism(circ(C, 11.17, .52, 18), [circ(C, 11.17, .43, 18)], -.14, -.06, t); for (let i = 0; i < 6; i++) { const g = i / 6 * Math.PI * 2; K.prism(circ(C + Math.cos(g) * .26, 11.17 + Math.sin(g) * .26, .13, 8), [circ(C + Math.cos(g) * .26, 11.17 + Math.sin(g) * .26, .07, 8)], -.14, -.09, t); } K.prism(circ(C, 11.17, .11, 8), [], -.14, -.07, t);
  for (const e of [-1, 1]) { const g = (h0, h1, d0, d1, k, m = 0, o = 3.5) => K.prism([[C, 16.25 + h0], [C + e * o, 16.25 + h0 - o * 1.165], [C + e * o, 16.25 + h1 - o * 1.165], [C, 16.25 + h1]], [], d0, d1, k, m); g(-.3, -.08, .05, .24, t); g(-.08, .22, -.3, .42, t); g(.22, .3, -.3, .5, ca, M.SHEET, 3.56);
    for (let i = 1; i < 15; i++) { const x = i * .215; K.box(C + e * x - .055, C + e * x + .055, .17, .25, 15.72 - x * 1.165, 15.9 - x * 1.165, t, 0, false); } }
  // svody u sousedů
  for (const u of [.1, L - .1]) K.lathe(u, .22, .3, [[.055, 0], [.055, 12.4]], 6, ca, M.SHEET);
  // hlavní střecha: hřeben rovnoběžný s ulicí, do něj vbíhá stříška štítu
  const R = d => d > -5.6 ? 13.2 - .857 * d : 18 - (-5.6 - d) * .783, sw = .857;
  for (const [a, b, d] of [[-.08, U0, .5], [U1, L + .08, .5], [U0, U1, -.25]]) slope(K, [[a, d, 13.2 - sw * d], [b, d, 13.2 - sw * d], [b, -5.6, 18], [a, -5.6, 18]], sl, S);
  for (const e of [-1, 1]) slope(K, [[C + e * 3.56, .5, 12.41], [C, .5, 16.56], [C, -3.9, 16.56], [C + e * 3.1, .5, 12.95]], sl, S);
  slope(K, [[-.08, -5.6, 18], [L + .08, -5.6, 18], [L + .08, -12.1, R(-12.1)], [-.08, -12.1, R(-12.1)]], sl, S); slope(K, [[-.08, -12.1, R(-12.1)], [7.8, -12.1, R(-12.1)], [4.3, -15.2, R(-15.2)], [-.08, -15.2, R(-15.2)]], sl, S); slope(K, [[15.4, -12.1, R(-12.1)], [L + .08, -12.1, R(-12.1)], [L + .08, -13.8, R(-13.8)], [15.4, -13.8, R(-13.8)]], sl, S);
  K.box(0, L, -5.72, -5.48, 17.93, 18.06, ca, M.SHEET);
  // dvorní křídlo se závěrem podle obrysu v mapě
  { const q = [[11.45, -11.8], [11.45, -18.1], [9, -18.1], [7.5, -19.75], [5.6, -19.75], [4.15, -18.1], [4.15, -13.4]], e = [7.8, -16.4, 14], g = [7.8, -10.6, 14], h = 11.6; slope(K, [[...q[0], h], [...q[1], h], e, g], sl, S); slope(K, [[...q[6], h], [...q[5], h], e, g], sl, S); for (let i = 1; i < 5; i++) slope(K, [[...q[i], h], [...q[i + 1], h], e], sl, S); }
  // boky, zadní stěny a jejich okna
  F(0, -15, 0, 0); K.prism([[0, -1.5], [15, -1.5], [15, 13.1], [9.4, 17.95], [0, R(-15) - .05]], [], -.3, 0, c); F(L, 0, L, -13.58); K.prism([[0, -1.5], [13.58, -1.5], [13.58, R(-13.58) - .05], [5.6, 17.95], [0, 13.1]], [], -.3, 0, c);
  const B = [[L, -13.58], [15.5, -13.58], [15.5, -11.86], [11.35, -11.86], [11.3, -18], [9, -18], [7.5, -19.6], [5.6, -19.6], [4.3, -18], [4.3, -15], [0, -15]];
  for (let i = 0; i + 1 < B.length; i++) { const l = F(...B[i], ...B[i + 1]), d = Math.min(B[i][1], B[i + 1][1]), H = i == 2 || i < 1 || i == 9 ? R(d) - .06 : i == 1 ? R(-13.58) - .06 : 11.58, n = l > 2 && i != 1 ? Math.max(1, Math.floor(l / 2.6)) : 0, q = []; for (let j = 0; j < n; j++) q.push(l * (j + .5) / n);
    K.prism([[0, -1.5], [l, -1.5], [l, H], [0, H]], q.map(u => arch(u, 6.4, 1, 3.2, .5, 8)), -.3, 0, c, 0, t); q.forEach((u, j) => { K.glass(u, 6.36, 1.08, 3.8, -.2, 5, cl(i * 3 + j), 3); K.glass(u, 2, 1, 1.7, .03, 0, sd(i + j * 5), 2); K.box(u - .6, u + .6, 0, .12, 1.88, 2, t); }); }
  F(11.35, -11.86, 4.3, -11.86); K.prism([[0, 11], [7.05, 11], [7.05, 13.04], [0, 13.04]], [], -.3, 0, c); front();
  // vikýřky
  for (const u of [4.05, 16.2]) { K.prism([[u - .42, 13.1], [u + .42, 13.1], [u + .42, 13.45], [u, 14.25], [u - .42, 13.45]], [circ(u, 13.6, .17, 8)], -.75, -.32, rd, M.WOOD); K.box(u - .3, u + .3, -.6, -.55, 13.3, 13.85, dk, M.WOOD); for (const e of [-1, 1]) slope(K, [[u + e * .52, -.25, 13.36], [u, -.25, 14.36], [u, -1.4, 14.36], [u + e * .52, -.6, 13.36]], sl, M.SHEET); }
  // věžička: hranolový dřík, nad okapem osmiboký se štítky, břidlicová jehla, báň a kříž
  const D = -1.3, a = 1.23, k = .42, oct = o => { const x = a + o, y = x - k; return [[y, x], [x, y], [x, -y], [y, -x], [-y, -x], [-x, -y], [-x, y], [-y, x]].map(([p, q]) => [C + p, D + q]); }, side = (o, f) => { const q = oct(o); q.forEach((p, i) => f(F(...p, ...q[(i + 1) % 8]), i)); };
  for (const [p, q] of [[[C + a, D + a], [C - a, D + a]], [[C + a, D - a], [C + a, D + a]], [[C - a, D - a], [C + a, D - a]], [[C - a, D + a], [C - a, D - a]]]) { const l = F(...q, ...p); K.prism([[0, 12.5], [l, 12.5], [l, 18.2], [0, 18.2]], [circ(l / 2, 17.4, .38, 14)], -.25, 0, c, 0, t); K.box(l / 2 - .45, l / 2 + .45, -.25, -.2, 16.95, 17.85, dk, M.WOOD); }
  front(); for (const e of [-1, 1]) for (const g of [-1, 1]) { const x = C + e * a, y = D + g * a; slope(K, [[x + e * .07, y + g * .07, 18.2], [x - e * (k + .05), y + g * .07, 18.2], [x - e * k * .5, y - g * k * .5, 18.5], [x + e * .07, y - g * (k + .05), 18.2]], ca, M.SHEET); }
  side(0, (l, i) => { const f = i == 7 || i == 3, s = i == 1 || i == 5, T = s ? [[l, 20.2], [0, 20.2]] : f ? [[l, 20.8], [l / 2, 21.75], [0, 20.8]] : i == 0 || i == 4 ? [[l, 20.2], [0, 20.8]] : [[l, 20.8], [0, 20.2]]; K.prism([[0, 18.2], [l, 18.2], ...T], f || s ? [arch(l / 2, 19.45, .56, .7, .28, 8)] : [], -.3, 0, c, 0, t);
    if (f || s) { K.box(l / 2 - .36, l / 2 + .36, -.3, -.24, 19.4, 20.5, dk, M.WOOD); for (let j = 0; j < 5; j++) K.box(l / 2 - .28, l / 2 + .28, -.24, -.08, 19.5 + j * .17, 19.55 + j * .17, rd, M.WOOD, false); } });
  front(); { const q = oct(.14), r = oct(-.02); q.forEach((p, i) => { const j = (i + 1) % 8; slope(K, [[...p, 18.72], [...q[j], 18.72], [...r[j], 19.22], [...r[i], 19.22]], sl, M.SHEET); }); side(.14, l => K.box(0, l, -.16, 0, 18.64, 18.72, ca, M.SHEET)); front(); }
  { const x = a + .1, y = x - k, A = [C, D, 24.5], m = [[0, x, 21.9], [y, x, 20.85], [x, y, 20.17], [x, -y, 20.17], [y, -x, 20.85], [0, -x, 21.9], [-y, -x, 20.85], [-x, -y, 20.17], [-x, y, 20.17], [-y, x, 20.85]].map(([p, q, h]) => [C + p, D + q, h]);
    m.forEach((p, i) => { const q = m[(i + 1) % 10]; front(); slope(K, [p, q, A], sl, S); const l = F(p[0], p[1], q[0], q[1]); K.prism([[0, p[2] - .12], [l, q[2] - .12], [l, q[2]], [0, p[2]]], [], -.14, 0, ca, M.SHEET); }); front(); }
  K.lathe(C, D, 24, [[.2, 0], [.13, .35], [.19, .45], [.1, .6], [.16, .75], [.27, 1.05], [.27, 1.25], [.17, 1.5], [.05, 1.75], [.035, 2.9], [0, 2.92]], 10, ca, M.SHEET);
  K.box(C - .42, C + .42, D - .03, D + .03, 26.5, 26.57, ca, M.SHEET); for (const [p, h] of [[-.45, 26.53], [.45, 26.53], [0, 26.98], [0, 26.53]]) K.ball(C + p, D, h, .09, ca, M.SHEET, 1, 6);
}
export default [[EV, church]];
