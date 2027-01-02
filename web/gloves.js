// Ruce na řídítkách: tělo rukavice je hladké sjednocení článků prstů, dlaně a manžety, síť z něj vznikne jednou při startu. Rukáv je trubka se záhyby.
// Soustava ruky: x podél gripu ven, y vzhůru, z dopředu, počátek v ose gripu. Pravá ruka je zrcadlo levé.
import * as T from 'three';
import {nor4} from './mem.js';
const mixf = (a, b, t) => a + (b - a) * t, cl = (x, a, b) => x < a ? a : x > b ? b : x;
// vzdálenost ke kuželu se zaoblenými konci; fx zploští průřez do šířky
const seg = (a, b, r0, r1) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]; return (x, y, z) => { const X = x - a[0], Y = y - a[1], Z = z - a[2], t = cl((X * d[0] + Y * d[1] + Z * d[2]) / l, 0, 1); return Math.hypot(X - d[0] * t, Y - d[1] * t, Z - d[2] * t) - mixf(r0, r1, t); }; };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const all = (F, k) => (x, y, z) => { let d = F[0](x, y, z); for (let i = 1; i < F.length; i++) d = smin(d, F[i](x, y, z), k); return d; };
// attribut bq: druh povrchu a zastínění v koutech
export const geo = (P, N, Q, I) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', nor4(N)); g.setAttribute('bq', new T.BufferAttribute(new Uint8Array(Q), 4)); g.setIndex(I); return g; };
function skin(f, lo, hi, h, id) {
  const n = [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k]) / h) + 1), [nx, ny, nz] = n, V = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k); for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[at(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const M = new Int32Array(V.length).fill(-1), P = [], N = [], Q = [], I = [], e = .0006;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0, s = [0, 0, 0]; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) { const q = a | b, A = V[at(i + (a & 1), j + (a >> 1 & 1), k + (a >> 2))], B = V[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (A < 0 != B < 0) { const t = A / (A - B); c++; s[0] += mixf(a & 1, q & 1, t); s[1] += mixf(a >> 1 & 1, q >> 1 & 1, t); s[2] += mixf(a >> 2, q >> 2, t); } }
    if (!c) continue; let p = [lo[0] + (i + s[0] / c) * h, lo[1] + (j + s[1] / c) * h, lo[2] + (k + s[2] / c) * h], g; for (let r = 0; r < 2; r++) { const d = f(...p); g = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)]; const l = Math.hypot(...g) || 1; g = g.map(x => x / l); if (!r) p = p.map((x, q) => x - g[q] * cl(d, -h * .6, h * .6)); }
    const ao = cl((f(p[0] + g[0] * .009, p[1] + g[1] * .009, p[2] + g[2] * .009) / .009), .12, 1); M[at(i, j, k)] = P.length / 3; P.push(...p); N.push(...g); Q.push(id(p), ao * 255, 0, 0);
  }
  const quad = (a, b, c, d, s) => s ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = V[at(i, j, k)] < 0;
    if (a != V[at(i + 1, j, k)] < 0) quad(M[at(i, j - 1, k - 1)], M[at(i, j, k - 1)], M[at(i, j, k)], M[at(i, j - 1, k)], a);
    if (a != V[at(i, j + 1, k)] < 0) quad(M[at(i - 1, j, k - 1)], M[at(i - 1, j, k)], M[at(i, j, k)], M[at(i, j, k - 1)], a);
    if (a != V[at(i, j, k + 1)] < 0) quad(M[at(i - 1, j - 1, k)], M[at(i, j - 1, k)], M[at(i, j, k)], M[at(i - 1, j, k)], a); }
  return geo(P, N, Q, I);
}
const FX = [-.0335, -.0112, .0112, .032], KN = [[.036, .006], [.0385, .009], [.0365, .006], [.032, -.001]], WR = [.006, .026, -.1];
// druhy: 4 rukavice, 5 konec prstu (v létě holý)
export function fist() {
  const B = FX.map((x, i) => seg([x * .62 + .004, .027, -.06], [x, KN[i][0] - .002, KN[i][1] - .004], .0165, .0132)), back = all([...B, seg([-.026, .012, -.036], [.03, .01, -.036], .017, .016), seg([.004, .026, -.058], WR, .0265, .0275)], .016);
  const F = [2, 3].map(i => { const x = FX[i], r = i == 3 ? .0102 : .0115, y = KN[i][0], z = KN[i][1]; return all([seg([x, y, z], [x + .0006, y - .013, z + .025], r + .0008, r), seg([x + .0006, y - .013, z + .025], [x, -.006, .029], r, r * .95), seg([x, -.006, .029], [x, -.019, .008], r * .95, r * .88)], .004); });
  const thumb = all([seg([-.024, .016, -.044], [-.05, .008, -.02], .0165, .0135), seg([-.05, .008, -.02], [-.0525, -.008, .006], .0135, .0118), seg([-.0525, -.008, .006], [-.044, -.018, .022], .0118, .0102)], .005);
  const f = (x, y, z) => { let d = smin(back(x, y, z), thumb(x, y, z), .012); d = smin(d, smin(F[0](x, y, z), F[1](x, y, z), .0016), .007); d += .0008 * Math.sin(z * 420 + x * 90 + 1.5 * Math.sin(x * 130)) * cl((-.05 - z) * 50, 0, 1) * cl((z + .1) * 90, 0, 1);   // zmačkaná látka u zápěstí
    if (z > -.094 && z < -.072) d -= .0017 * Math.min(1, Math.min(z + .094, -.072 - z) * 700); return Math.max(d, -.112 - z); };
  return skin(f, [-.072, -.036, -.12], [.053, .062, .05], .0042, p => p[2] > .004 && p[1] < .004 || p[0] < -.045 && p[2] > .003 ? 5 : 4);
}
export function pair() {
  const F = [0, 1].map(i => { const x = FX[i], [y, z] = KN[i]; return all([seg([x, y - .001, z - .008], [x - .001, y - .007, z + .027], .0128, .0115), seg([x - .001, y - .007, z + .027], [x - .002, .013, .054], .0115, .0105), seg([x - .002, .013, .054], [x - .002, -.006, .058], .0105, .0095)], .004); });
  return skin((x, y, z) => smin(F[0](x, y, z), F[1](x, y, z), .0016), [-.053, -.022, -.018], [.008, .058, .078], .0042, p => p[2] > .038 ? 5 : 4);
}
export const wrist = new T.Vector3(...WR);
// rukáv od zápěstí k lokti podél -z: 0 holá ruka, 1 mikina, 2 zimní bunda
export function sleeve(k) {
  const R = k ? 52 : 18, S = 26, L = .5, P = [], Q = [], I = [], sst = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  for (let i = 0; i <= R; i++) for (let j = 0; j <= S; j++) { const t = i / R, z = k ? t * .072 + (L - .072) * Math.pow(t, 1.35) : L * t, a = j / S * 6.2832 + Math.PI, c = Math.cos(a), s = Math.sin(a);
    let r = k == 2 ? mixf(.0375, .058, sst(0, .3, z)) : k ? mixf(.0345, .049, sst(0, .3, z)) : mixf(.0255, .041, sst(.02, .24, z)); if (k) { const u = z * (k == 2 ? 82 : 110) + 1.9 * Math.sin(a * 2 + z * 21) + .9 * Math.sin(a * 3 + 2 + z * 13), q = 1 - Math.abs(Math.sin(u * .5)), g = sst(.02, .05, z) * (.45 + .55 * sst(.22, .05, z) + .5 * sst(.16, .28, z)); r += (q * q * (k == 2 ? .0072 : .005) - .0015 + .002 * Math.sin(a * 2 + z * 37)) * g; if (k == 2 && z > .018 && z < .03) r -= .0025; if (k == 1) r -= .003 * sst(.06, .045, z); }
    P.push(s * r * 1.06, c * r * (k ? .98 : .86), -z + .012); Q.push(6, 255 * (k && !i ? .5 : 1), 0, 0); }
  // okraj rukávu je zahnutý dovnitř, aby nebyl jako z papíru
  for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } if (k) { const o = P.length / 3; for (let j = 0; j <= S; j++) { const x = P[j * 3], y = P[j * 3 + 1]; P.push(x * .8, y * .8, -.004); Q.push(6, 40, 0, 0); } for (let j = 0; j < S; j++) I.push(o + j, o + j + 1, j, j, o + j + 1, j + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal.array; for (let i = 0; i <= R; i++) { const a = i * (S + 1) * 3, b = a + S * 3; for (let q = 0; q < 3; q++) N[a + q] = N[b + q] = (N[a + q] + N[b + q]) / 2; }
  return geo(P, N, Q, I);
}
