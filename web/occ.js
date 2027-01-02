// Co je celé za domy, se z ulice neposílá na kartu. Domy v okolí jsou ve výškové mřížce, zúžené o dva metry; z kamery se po paprscích
// zjistí, jak vysoko domy zakrývají obzor do které dálky. Díky zúžení platí výsledek i pro kameru o metr a půl vedle, takže za rohem nic neproblikne.
import * as T from 'three';
const CS = 1.25, N = 704, NR = 1024, NS = 512, K = 20, D0 = 6, Q = 1.25, FAR = 420, EPS = 1.5, NO = -32768, P2 = Math.PI * 2, now = () => performance.now();
const CO = new Float32Array(NR), SI = new Float32Array(NR); for (let i = 0; i < NR; i++) { const a = (i + .5) / NR * P2; CO[i] = Math.cos(a); SI[i] = Math.sin(a); }
// číslo pásma: největší, které celé leží blíž než d
const RG = new Uint8Array(FAR + 2); { let k = 0; for (let d = 0; d < RG.length; d++) { while (k < K - 1 && D0 * Q ** (k + 1) <= d) k++; RG[d] = k; } }
const BX = new T.Box3(), V = new T.Vector3(), M = new T.Matrix4();
// kvádr sítě v metrech světa [x0, x1, z0, z1, výška]; když polohy v paměti už nejsou, poslouží koule
export function boxOf(o) {
  const g = o.geometry; let m = 0;
  if (!g.boundingBox) { const p = g.attributes.position, a = p && (p.isInterleavedBufferAttribute ? p.data.array : p.array); if (a?.length >= p.count * p.itemSize && !g.isInstancedBufferGeometry) g.computeBoundingBox(); }
  if (!g.boundingBox || g.boundingBox.isEmpty()) { const s = o.boundingSphere || g.boundingSphere; if (!s) return null; BX.min.copy(s.center).subScalar(s.radius); BX.max.copy(s.center).addScalar(s.radius); }
  else if (o.isInstancedMesh) {
    const b = g.boundingBox, a = o.instanceMatrix.array, n = o.count; if (!n || a.length < n * 16) return null; BX.makeEmpty(); m = 1.2; b.getCenter(V); const cx = V.x, cy = V.y, cz = V.z; b.getSize(V).multiplyScalar(.5); const A = BX.min, B = BX.max;
    for (let i = 0, e = 0; i < n; i++, e += 16) { const x = a[e] * cx + a[e + 4] * cy + a[e + 8] * cz + a[e + 12], y = a[e + 1] * cx + a[e + 5] * cy + a[e + 9] * cz + a[e + 13], z = a[e + 2] * cx + a[e + 6] * cy + a[e + 10] * cz + a[e + 14], h = Math.abs(a[e]) * V.x + Math.abs(a[e + 4]) * V.y + Math.abs(a[e + 8]) * V.z, v = Math.abs(a[e + 1]) * V.x + Math.abs(a[e + 5]) * V.y + Math.abs(a[e + 9]) * V.z, w = Math.abs(a[e + 2]) * V.x + Math.abs(a[e + 6]) * V.y + Math.abs(a[e + 10]) * V.z;
      if (x - h < A.x) A.x = x - h; if (x + h > B.x) B.x = x + h; if (y - v < A.y) A.y = y - v; if (y + v > B.y) B.y = y + v; if (z - w < A.z) A.z = z - w; if (z + w > B.z) B.z = z + w; }
  } else BX.copy(g.boundingBox);
  BX.applyMatrix4(o.matrixWorld); m += .4; return [BX.min.x - m, BX.max.x + m, BX.min.z - m, BX.max.z + m, BX.max.y + .4];
}
export class Occ {
  constructor({bld, sun}) {
    this.b = bld; this.sun = sun; this.on = false; this.ok = false; this.ep = 1; this.o = [[1e9, 0, 0], [1e9, 0, 0]]; this.S = new Float32Array(NS * K); this.R = new Float32Array(NR * K); this.left = 0; this.v = [0, 0]; const t = this;
    for (const C of [T.Mesh, T.Line]) { const f = C.prototype.intersectsFrustum; C.prototype.intersectsFrustum = function (F) { const r = f.call(this, F); return r && t.on ? !t.hides(this, F === t.sh ? 's' : 'r') : r; }; }
  }
  // výšková mřížka kolem (x, z)
  *grid(x, z) {
    const {b: B} = this, b = B.b, H = this.H1 ??= new Int16Array(N * N), G = this.H2 ??= new Int16Array(N * N), X0 = Math.round(x / 50) * 50 - N * CS / 2, Z0 = Math.round(z / 50) * 50 - N * CS / 2, xs = []; H.fill(NO); let t = now(); const stop = () => now() - t > this.ms;
    const a0 = Math.floor((X0 + 6000) / 100) - 1, a1 = Math.floor((X0 + N * CS + 6000) / 100) + 1, b0 = Math.floor((6000 - Z0 - N * CS) / 100) - 1, b1 = Math.floor((6000 - Z0) / 100) + 1;
    for (let p = a0; p <= a1; p++) for (let q = b0; q <= b1; q++) for (const i of B.near.get(p * 256 + q) || []) {
      if (stop()) { yield; t = now(); }
      // nahrazené domy, přístřešky, podloubí a nízké kůlny nezakrývají spolehlivě
      const h = b.eave[i] - b.base[i]; if (h < 380 || b.base[i] > 40 || B.own.has(i) || B.arc.has(i) || B.canopy.has(i) || B.hall?.has(i) || (b.st[i] & 15) == 4) continue;
      const cx = b.c[i * 2] / 100, cz = -b.c[i * 2 + 1] / 100, y = Math.min(32000, (b.z[i] + b.eave[i]) / 10 - 5), s = B.RP[i]; let lo = 1e9, hi = -1e9, n = 0; for (let k = 0; k < b.nr[i]; k++) n += b.rl[B.RI[i] + k]; const n0 = b.rl[B.RI[i]]; for (let e = 0; e < n0; e++) { const w = -b.rp[(s + e) * 2 + 1] / 100; if (w < lo) lo = w; if (w > hi) hi = w; }
      for (let j = Math.max(0, Math.ceil((cz + lo - Z0) / CS - .5)), j1 = Math.min(N - 1, Math.floor((cz + hi - Z0) / CS - .5)); j <= j1; j++) {
        const w = Z0 + (j + .5) * CS - cz; xs.length = 0; for (let k = 0, o = s; k < b.nr[i]; k++) { const m = b.rl[B.RI[i] + k]; for (let e = 0, f = m - 1; e < m; f = e++) { const az = -b.rp[(o + f) * 2 + 1] / 100, bz = -b.rp[(o + e) * 2 + 1] / 100; if (az > w != bz > w) { const ax = b.rp[(o + f) * 2] / 100; xs.push(ax + (b.rp[(o + e) * 2] / 100 - ax) * (w - az) / (bz - az)); } } o += m; }
        xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let c = Math.max(0, Math.ceil((cx + xs[k] - X0) / CS - .5)), c1 = Math.min(N - 1, Math.floor((cx + xs[k + 1] - X0) / CS - .5)), r = j * N; c <= c1; c++) if (H[r + c] < y) H[r + c] = y;
      }
    }
    // zúžení o dvě pole na každou stranu: nejmenší výška z 5 × 5
    for (let j = 0; j < N; j++) { if (!(j & 7) && stop()) { yield; t = now(); } const r = j * N; for (let i = 0; i < N; i++) G[r + i] = i < 2 || i > N - 3 || H[r + i] == NO ? NO : Math.min(H[r + i - 2], H[r + i - 1], H[r + i], H[r + i + 1], H[r + i + 2]); }
    const E = this.H3 ??= new Int16Array(N * N); for (let j = 0; j < N; j++) { if (!(j & 7) && stop()) { yield; t = now(); } const r = j * N; if (j < 2 || j > N - 3) { E.fill(NO, r, r + N); continue; } for (let i = 0; i < N; i++) E[r + i] = G[r + i] == NO ? NO : Math.min(G[r + i - N * 2], G[r + i - N], G[r + i], G[r + i + N], G[r + i + N * 2]); }
    const o = this.E; this.E = E; this.H3 = o; this.X0 = X0; this.Z0 = Z0; const q = this.F; this.F = H; this.H1 = q;
  }
  // paprsky z bodu: pro každé pásmo největší sklon, který domy do té dálky zakryjí
  *rays(x, y, z) {
    const {E, R, X0, Z0} = this, u = (x - X0) / CS, w = (z - Z0) / CS, L = Math.min(FAR, (N / 2 - 3) * CS - Math.max(Math.abs(u - N / 2), Math.abs(w - N / 2)) * CS);
    for (let r = 0; r < NR; r++) {
      if (r == 340 || r == 680) yield; const c = CO[r] / CS, s = SI[r] / CS, o = r * K; let m = 0, k = 0, lim = D0;
      for (let d = 2; d < L; d += d < 60 ? 1 : d * .0167) { while (d > lim && k < K) { R[o + k++] = m; lim *= Q; } if (k == K) break; const h = E[((w + s * d) | 0) * N + ((u + c * d) | 0)]; if (h != NO) { const v = (h / 10 - y) / (d + .5); if (v > m) m = v; } }
      while (k < K) R[o + k++] = m;
    }
    const S = this.S, f = NR / NS; for (let i = 0; i < NS; i++) for (let k = 0; k < K; k++) { let m = 1e9; for (let e = 0; e < f; e++) m = Math.min(m, R[(i * f + e) * K + k]); S[i * K + k] = m; }
    this.o[1] = this.o[0]; this.o[0] = [x, z, y]; this.ep++;
  }
  inside(x, z) { const i = ((x - this.X0) / CS) | 0, j = ((z - this.Z0) / CS) | 0; return i < 1 || j < 1 || i > N - 2 || j > N - 2 || this.F[j * N + i] != NO; }
  // volat před kreslením; on: kamera je v ulici; all: spočítat hned celé
  update(cam, on, all) {
    const {x, y, z} = cam.position; this.sh = this.sun.shadow.getFrustum(); this.left = all ? 1e9 : 260; this.ms = all ? 1e9 : 1.5; if (!on) { this.ok = false; this.gr = this.ry = null; return; }
    const s = this.sun.userData.d, e = this.sun.intensity > .001 ? Math.max(s.y, .02) : 1e9; this.kx = s.x / e; this.kz = s.z / e;   // o kolik se stín posune na metr výšky
    const vx = x - (this.px ?? x), vz = z - (this.pz ?? z); this.px = x; this.pz = z;
    if (!this.E || Math.max(Math.abs(x - this.X0 - N * CS / 2), Math.abs(z - this.Z0 - N * CS / 2)) > 60) { this.gr ??= this.grid(x, z); do if (this.gr.next().done) { this.gr = null; this.ry = null; } while (this.gr && all); } 
    if (!this.E) return; const o = this.o[0], d = Math.hypot(x - o[0], z - o[1]);
    // další bod leží kus vpředu, aby stihly doběhnout všechny věci, než ten předchozí přestane platit
    const v = Math.hypot(vx, vz); if (!this.ry && !this.gr && (d > 1.1 || d > .35 && vx * (x - o[0]) + vz * (z - o[1]) > 0 || Math.abs(y - o[2]) > .12)) { const k = all || v > 1 ? 0 : Math.min(1, v * 12) / (v || 1); this.ry = this.rays(x + vx * k, y, z + vz * k); }
    if (this.ry) do if (this.ry.next().done) this.ry = null; while (this.ry && all);
    const near = q => Math.hypot(x - q[0], z - q[1]) < EPS && Math.abs(y - q[2]) < .3; this.ok = near(this.o[0]) && !this.inside(x, z); this.old = near(this.o[1]);
  }
  // k: 'r' sama věc, 's' věc i se vším, kam dopadne její stín
  hides(o, k) {
    if (!this.ok || o.matrixAutoUpdate) return false; const q = o._oc; if (!q) { o._oc = {er: 0, es: 0, r: false, s: false, b: null, n: -1, x: 0, z: 0}; return false; }   // poprvé se kreslí vždy, ať jsou data na kartě dřív, než přijdou na řadu
    const j = k == 'r' ? 'er' : 'es'; if (q[j] == this.ep) return q[k]; if (this.left-- <= 0) return q[j] == this.ep - 1 && this.old && q[k];
    const m = o.matrixWorld.elements, n = o.count ?? 0; if (q.n != n || q.x != m[12] || q.z != m[14]) { q.b = o.oBox || boxOf(o); q.n = n; q.x = m[12]; q.z = m[14]; this.left -= 3 + n / 50; }
    q[j] = this.ep; if (!q.b) return q[k] = false; if (k == 'r') return q.r = this.test(...q.b);
    const [a, b, c, d, t] = q.b, h = t - this.o[0][2] + 8, x = -this.kx * h, z = -this.kz * h; return q.s = h < 0 || this.test(Math.min(a, a + x), Math.max(b, b + x), Math.min(c, c + z), Math.max(d, d + z), t);
  }
  // je kvádr celý za domy?
  test(x0, x1, z0, z1, top) {
    const [x, z, y] = this.o[0], S = this.S; x0 -= x; x1 -= x; z0 -= z; z1 -= z; if (x0 < D0 && x1 > -D0 && z0 < D0 && z1 > -D0) return false;
    const c = Math.atan2(z0 + z1, x0 + x1), h = top + .3 - y, dm = Math.hypot(Math.max(x0, -x1, 0), Math.max(z0, -z1, 0)); let lo = 0, hi = 0; for (let i = 0; i < 4; i++) { let a = Math.atan2(i & 2 ? z1 : z0, i & 1 ? x1 : x0) - c; if (a > Math.PI) a -= P2; else if (a < -Math.PI) a += P2; if (a < lo) lo = a; if (a > hi) hi = a; }
    const s0 = Math.floor((c + lo) / P2 * NS), s1 = Math.floor((c + hi) / P2 * NS);
    for (let s = s0; s <= s1; s++) {
      const i = (s + NS * 2) % NS, r = i * 2 + 1, u = 1 / CO[r], v = 1 / SI[r], a = Math.max(Math.min(x0 * u, x1 * u), Math.min(z0 * v, z1 * v)), b = Math.min(Math.max(x0 * u, x1 * u), Math.max(z0 * v, z1 * v)), d = s == s0 || s == s1 || a > b ? dm : Math.max(dm, a * .96);
      if (S[i * K + RG[Math.min(FAR, d) | 0]] < (h > 0 ? h / d : 0) + 1e-4) return false;
    }
    return true;
  }
  // totéž pro jednu věc s poloměrem r, která stojí ve výšce y a je h vysoká, i s jejím stínem
  gone(x, z, r, y, h) { const u = -this.kx * (h + 1), v = -this.kz * (h + 1); return this.ok && this.test(x - r + Math.min(0, u), x + r + Math.max(0, u), z - r + Math.min(0, v), z + r + Math.max(0, v), y + h); }
}
