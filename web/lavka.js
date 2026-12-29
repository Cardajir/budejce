// Lávka pro pěší přes kolejiště u nádraží a souběžný potrubní most. Poloha je z OSM a leteckého snímku, výšky z DMP ČÚZK
// (mostovka asi 6,5 m nad kolejemi, data mostů ji mají nízko). Členění příhrady, sloupy, zábradlí a co vede po druhém mostě je odhad.
// Tady jsou i zpevněné plochy kolem nádraží, které v mapě chybí a na snímku je zakrývá stín domů.
const N = [.2972, -.9548], AX = [1285.7, -344.9], DIR = [-.9548, -.2972], TOP = 890, MET = 4, STEEL = [106, 118, 112], PIPE = [168, 174, 174];
// dlažba [povrch, obrys v decimetrech jako rozdíly], tvar jako area v paths.json: chodník před domy, u Mercury centra, před nádražím
export const PAVED = [
  [1, [9621, 8, 21, 6, -10, 42, 9, 34, 104, 20, 3, -1, 15, -157, 16, -106, 58, -291, 163, -582, 24, -111, -3, -17, -18, -49, -10, -13, -11, -1, -3, 2, -34, 116, -59, 220, -86, 300, -80, 270, -100, 311]],
  [1, [10168, -1700, -31, 186, 2, 4, 3, -2, 77, -166, 56, -135, 60, -155, 101, -308, 4, -24, -2, -20, -8, -21, -17, -33, -7, -35, -8, -24, -7, -11, -4, 2]],
  [3, [9907, 261, -15, -5, -3, 3, 2, 8, 4, 5, 35, 21, 68, 19, 8, 7, 4, 12, -12, 54, -4, 2, -2, 10, 1, 2, 112, 0, 52, -213, -7, -95, -164, -51, 184, -620, 140, -490, 9, -37, -2, -4, -82, -16, -41, 125, -102, 358, -78, 293, -46, 239, -57, 361]],
  [0, [13066, -3618, 22, -64, 45, -10, -28, 68]],
  [3, [9875, 346, -5, 51, 2, 2, 80, 0, 5, -22, -2, -3, 2, -11, -3, -11, -8, -8, -33, -10, -28, -15, -3, 2]]];
// nájezdy na obou koncích: x, y, výška v cm
const RAMPS = [[[1188.6, -374.6, 890], [1187, -378.6, 860], [1187.6, -384.5, 760], [1188.7, -390.5, 680], [1189.6, -396.5, 600]],
  [[1286.4, -345.7, 890], [1291, -345, 885], [1296.2, -346.2, 820], [1301, -349.3, 740], [1305, -353.6, 640], [1307.6, -358.6, 530], [1308.6, -363.6, 470]]];
// opraví záznam lávky a přidá nájezdy
export function lavka(L) {
  const o = [...L], i = o.findIndex(d => d.w == 'wood' && Math.hypot(d.p[0] - AX[0], d.p[1] - AX[1]) < 1); if (i < 0) return L; const d = o[i], n = d.p.length / 2;
  o[i] = {...d, p: d.p.map((_, k) => AX[k & 1] + DIR[k & 1] * 101.5 * (k >> 1) / (n - 1) + N[k & 1] * 1.15), h: d.h.map(() => TOP), e: [0, 101.5, 0, 101.5], s: [12, 29.2, 44.4, 59, 73, 87.3], q: 6.2, cage: 3.1};
  for (const r of RAMPS) o.push({n: '', k: 'foot', t: 'beam', y: '', p: r.flatMap(q => [q[0], q[1]]), h: r.map(q => q[2]), o: [-1.75, 1.75], e: [0, 1e3, 0, 1e3].map(v => Math.min(v, r.reduce((a, q, k) => k ? a + Math.hypot(q[0] - r[k - 1][0], q[1] - r[k - 1][1]) : 0, 0))), c: [], s: [], q: .7, w: 'concrete', ramp: 1});
  return o;
}
// nosné lano troleje se pod lávkou drží u drátu, aby neprocházelo mostovkou
export const under = (x, y) => { const a = x - AX[0], b = y - AX[1], s = a * DIR[0] + b * DIR[1], v = a * N[0] + b * N[1]; return s > -4 && s < 106 && v > -14 && v < 11; };
// trubka z a do b
function tube(K, a, b, r, k, col) { const g = (p, i) => { const t = i / 8 * 6.2832; return [p[0] + N[0] * Math.cos(t) * r, p[1] + Math.sin(t) * r, p[2] - N[1] * Math.cos(t) * r]; }; for (let i = 0; i < 8; i++) K.quad(g(a, i), g(a, i + 1), g(b, i + 1), g(b, i), k, col); }
// P(podél 0..1, napříč, výška nad mostovkou) je z bridges.js, land(x, y) terén
export function cage(K, D, P, land) {
  const [a, b] = [D.o[0] + .08, D.o[1] - .08], m = 30, H = D.cage, at = (i, v, z) => P(i / m, v, z);
  for (let i = 0; i <= m; i++) {
    for (const v of [a, b]) { K.beam(at(i, v, -.1), at(i, v, H), .06, .06, MET, STEEL); if (i == m) continue; K.beam(at(i, v, H), at(i + 1, v, H), .09, .09, MET, STEEL); const e = i % 2; K.beam(at(i + e, v, .1), at(i + 1 - e, v, H), .045, .045, MET, STEEL); }
    K.beam(at(i, a, H), at(i, b, H), .05, .05, MET, STEEL); if (i < m) K.beam(at(i, i % 2 ? a : b, H), at(i + 1, i % 2 ? b : a, H), .035, .035, MET, STEEL);
  }
  // potrubní most severně od lávky: dvě trubky na příhradě
  const c = -6.4, w = 1.05; for (let i = 0; i < m; i++) { const e = i % 2; for (const v of [c - w, c + w]) { K.beam(at(i, v, 0), at(i + 1, v, 0), .09, .12, MET, STEEL); K.beam(at(i, v, 1.15), at(i + 1, v, 1.15), .07, .07, MET, STEEL); K.beam(at(i + e, v, 0), at(i + 1 - e, v, 1.15), .04, .04, MET, STEEL); } K.beam(at(i, c - w, 0), at(i, c + w, 0), .06, .08, MET, STEEL); }
  for (const v of [c - .52, c + .52]) for (let i = 0; i < m; i += 6) tube(K, at(i, v, .62), at(i + 6, v, .62), .44, MET, PIPE);
  for (const s of [.4, ...D.pier, D.L - .4]) for (const v of [c - w, c + w]) { const p = P(s / D.L, v, -.12), y = land(p[0], -p[2]) - .6; K.cyl(p[0], y, p[1], p[2], .16, MET, STEEL); }
}
// plné boky nájezdu až do terénu
export function ramp(K, D, P, land) { const m = 14; for (const v of D.o) for (let i = 0; i < m; i++) { const A = P(i / m, v, .1), B = P((i + 1) / m, v, .1), a = [A[0], Math.min(A[1], land(A[0], -A[2])) - .5, A[2]], b = [B[0], Math.min(B[1], land(B[0], -B[2])) - .5, B[2]]; v < 0 ? K.quad(B, A, a, b, 0, [4, 0, 200]) : K.quad(A, B, b, a, 0, [4, 0, 200]); } }
