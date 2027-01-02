// Úspory při kreslení: co není v záběru nebo je tenčí než bod obrazu, se na kartu neposílá.
import * as T from 'three';
import {part} from './mem.js';

// Síť trávy, listí a květů kolem kamery po čtvercích B × B míst; kreslí se jen čtverce v záběru, nejbližší první.
const B = 8, F = new T.Frustum(), PM = new T.Matrix4(), BX = new T.Box3();
export class Patch {
  constructor(g, n, st, R) {
    this.g = g; this.st = st; const q = [], h = n / 2, lim = R / st + 1.5, S = this.src = []; let o = 0;
    for (let i = 0; i < n; i += B) for (let j = 0; j < n; j += B) { const l = []; for (let a = i; a < Math.min(n, i + B); a++) for (let b = j; b < Math.min(n, j + B); b++) if (Math.hypot(a - h, b - h) < lim) l.push(a - h, b - h); if (l.length) q.push([Math.hypot(i + B / 2 - h, j + B / 2 - h), i - h, j - h, l]); }
    q.sort((a, b) => a[0] - b[0]); this.q = q.map(([, x, y, l]) => { const r = [x, y, o, o += l.length]; S.push(...l); return r; }); this.src = new Int16Array(S); this.on = new Uint8Array(q.length);
    const a = this.a = new T.InstancedBufferAttribute(new Int16Array(o), 2); a.setUsage(T.DynamicDrawUsage); g.setAttribute('off', a); g.instanceCount = 0;
  }
  // z: výška země u kamery; F už odpovídá kameře
  cull(X, Y, z) {
    const {st, on, a} = this, cx = Math.floor(X / st), cy = Math.floor(Y / st), w = B * st + .5; let ch = false, n = 0; BX.min.y = z - 14; BX.max.y = z + 14;
    this.q.forEach(([x, y], i) => { const u = (cx + x) * st, v = (cy + y) * st; BX.min.x = u - .5; BX.max.x = u + w; BX.max.z = .5 - v; BX.min.z = -v - w; const s = F.intersectsBox(BX) ? 1 : 0; if (s != on[i]) { on[i] = s; ch = true; } });
    if (!ch) return; this.q.forEach(([, , p, e], i) => { if (on[i]) { a.array.set(this.src.subarray(p, e), n); n += e - p; } }); this.g.instanceCount = n / 2; if (n) part(a, n / 2);
  }
}
export const view = cam => F.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth);
// prvních n instancí stromu seřadí tak, aby ty v záběru byly první; vrátí, kolik jich je
const SP = new T.Sphere(), TMP = new Float32Array(16);
export function ahead(m, n) {
  const a = m.instanceMatrix.array, see = i => { const o = i * 16, h = a[o + 5]; SP.center.set(a[o + 12], a[o + 13] + h / 2, a[o + 14]); SP.radius = Math.hypot(h * .55, Math.hypot(a[o], a[o + 2]) * .8) + 1; return F.intersectsSphere(SP); };
  let i = 0, j = n - 1, ch = false; for (;;) { while (i <= j && see(i)) i++; while (i < j && !see(j)) j--; if (i >= j) break; TMP.set(a.subarray(i * 16, i * 16 + 16)); a.copyWithin(i * 16, j * 16, j * 16 + 16); a.set(TMP, j * 16); ch = true; } if (ch) part(m.instanceMatrix, n); return i;
}

// Trojúhelníky domovních detailů seřadí podle tloušťky: nejdřív od 12 cm, pak od 3,5 cm, nakonec tenčí. Vrátí počty bodů po každé skupině. Po 6 tisících se přeruší, aby snímek nečekal.
export function* thick({P, N, C}, nv) {
  const n = nv / 3, K = new Uint8Array(n), c = [0, 0, 0];
  for (let i = 0, p = 0; i < n; i++, p += 9) {
    if (i % 6000 == 5999) yield;
    const ax = P[p + 3] - P[p], ay = P[p + 4] - P[p + 1], az = P[p + 5] - P[p + 2], bx = P[p + 6] - P[p], by = P[p + 7] - P[p + 1], bz = P[p + 8] - P[p + 2], cx = bx - ax, cy = by - ay, cz = bz - az, x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx;
    const t = (x * x + y * y + z * z) / Math.max(ax * ax + ay * ay + az * az, bx * bx + by * by + bz * bz, cx * cx + cy * cy + cz * cz, 1e-9); c[K[i] = t > .0144 ? 0 : t > .001225 ? 1 : 2]++;
  }
  // pořadí uvnitř skupin zůstává; tlusté se jen posunou dopředu, zbytek počká stranou
  const at = [0, 0, c[1]], m = n - c[0], sP = new Float32Array(m * 9), sN = new Uint32Array(m * 3), sC = new Uint32Array(m * 3), n4 = new Uint32Array(N.buffer, N.byteOffset, nv), c4 = new Uint32Array(C.buffer, C.byteOffset, nv);
  yield;
  for (let i = 0; i < n; i++) { if (i % 6000 == 5999) yield; const k = K[i], j = at[k]++, p = i * 9, v = i * 3; if (k) { for (let e = 0; e < 9; e++) sP[j * 9 + e] = P[p + e]; for (let e = 0; e < 3; e++) { sN[j * 3 + e] = n4[v + e]; sC[j * 3 + e] = c4[v + e]; } } else if (j != i) { P.copyWithin(j * 9, p, p + 9); n4.copyWithin(j * 3, v, v + 3); c4.copyWithin(j * 3, v, v + 3); } }
  yield; P.set(sP, c[0] * 9); n4.set(sN, c[0] * 3); c4.set(sC, c[0] * 3); return [c[0] * 3, (c[0] + c[1]) * 3, nv];
}
// z dálky se tenké díly vynechají (jsou pod bodem obrazu), do stínů jen zblízka
export function thinOut(m, [a, b, c]) {
  const s = m.geometry.boundingSphere, r = s.radius * m.scale.x, d = cam => Math.max(0, cam.position.distanceTo(m.position) - r);
  m.onBeforeRender = (ren, sc, cam, g) => { const w = cam.isPerspectiveCamera ? d(cam) * 1.4 * Math.tan(cam.fov * Math.PI / 360) / ren.domElement.height : 0; g.setDrawRange(0, w > .12 ? a : w > .035 ? b : c); };
  m.onBeforeShadow = (ren, o, cam, sh, g) => { const w = d(cam), t = (sh.right - sh.left) / ren.getRenderTarget().width, k = t > .06; g.setDrawRange(0, w > (k ? 25 : 80) ? a : t > .035 || w > 25 ? b : c); };
}

// velká síť přes celé město: společné body, trojúhelníky po čtvercích S, aby se kreslilo jen to, co je v záběru; up: o kolik může bod zvednout shader
export function tiles(g, mat, P, st, [kx, ky, kz], S, up = 0) {
  const I = g.index.array, m = new Map(), out = [];
  for (let i = 0; i < I.length; i += 3) { const v = I[i] * st, q = Math.floor(P[v] * kx / S) * 4096 + Math.floor(P[v + 2] * kz / S); (m.get(q) || m.set(q, []).get(q)).push(I[i], I[i + 1], I[i + 2]); }
  for (const l of m.values()) {
    const h = new T.BufferGeometry(), b = new T.Box3().makeEmpty(), v = new T.Vector3(); for (const i of l) b.expandByPoint(v.set(P[i * st] * kx, P[i * st + 1] * ky, P[i * st + 2] * kz));
    for (const n in g.attributes) h.setAttribute(n, g.attributes[n]); h.setIndex(new T.BufferAttribute(g.attributes.position.count > 65535 ? new Uint32Array(l) : new Uint16Array(l), 1)); h.boundingSphere = b.getBoundingSphere(new T.Sphere()); h.boundingSphere.radius += up; h.boundingBox = b.expandByScalar(up); h.index.onUpload(function () { this.array = new this.array.constructor(0); }); out.push(new T.Mesh(h, mat));
  }
  return out;
}

// Pořadí neprůhledných věcí: domy odpředu dozadu, zem po nich a obloha poslední, aby se zakryté body nestínovaly.
const LATE = {bd: -1, rd: 1e6, ter: 2e6, far: 3e6}, key = m => LATE[m.lean] ?? m.id;
export function order(a, b) {
  const x = a.material, y = b.material; if (a.groupOrder != b.groupOrder) return a.groupOrder - b.groupOrder; if (a.renderOrder != b.renderOrder) return a.renderOrder - b.renderOrder;
  return key(x) - key(y) || a.z - b.z || a.id - b.id;
}

// totéž pro síť bez indexů: pole [data, čísel na bod] se přerovnají po čtvercích S, první jsou polohy; vrátí [začátek, počet, koule]
export function blocks(S, ...A) {
  const P = A[0][0], m = new Map(), R = [], O = A.map(([a]) => a.slice()); let o = 0; for (let i = 0; i < P.length; i += 9) { const q = Math.floor(P[i] / S) * 4096 + Math.floor(P[i + 2] / S); (m.get(q) || m.set(q, []).get(q)).push(i / 9); }
  for (const l of m.values()) { const b = new T.Box3(), v = new T.Vector3(), s = o; for (const t of l) { for (let k = 0; k < 9; k += 3) b.expandByPoint(v.fromArray(O[0], t * 9 + k)); A.forEach(([a, k], j) => { for (let e = 0; e < k * 3; e++) a[o * k + e] = O[j][t * 3 * k + e]; }); o += 3; } const q = b.getBoundingSphere(new T.Sphere()); q.box = b; R.push([s, o - s, q]); }
  return R;
}
export const cuts = (g, mat, R) => R.map(([s, n, b]) => { const h = new T.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setDrawRange(s, n); h.boundingSphere = b; h.boundingBox = b.box; const m = new T.Mesh(h, mat); m.receiveShadow = true; return m; });

// Stíny stromů zblízka: místo celých čtverců 420 m jen stromy, jejichž stín může padnout do osvětlené krychle.
export class TreeShade {
  constructor(world, cells) {
    this.cells = cells; this.n = [0, 0]; this.p = new T.Vector3(1e9, 0, 0); this.d = new T.Vector3(); this.r = 0; const N = 900;
    this.m = [0, 1].map(c => { const s = cells.find(q => !!q.con == !!c)?.hi; if (!s) return null; const m = new T.InstancedMesh(s.geometry, s.material, N); m.customDepthMaterial = s.customDepthMaterial; m.castShadow = true; m.frustumCulled = false; m.count = 0; m.onAfterShadow = () => { m.count = 0; }; m.onBeforeShadow = () => { m.count = this.on ? this.n[c] : 0; }; world.add(m); return m; });
    for (const q of cells) { const h = q.hi, n = h.count; h.onBeforeShadow = () => { h.count = this.on ? 0 : n; }; h.onAfterShadow = () => { h.count = n; }; }
  }
  // cam: kamera světla, t: střed, d: směr slunce, h: půlka strany krychle
  update(cam, t, d, h, force) {
    this.on = h < 260; if (!this.on) return; this.on = !this.full; if (!force && this.r == h && this.p.distanceToSquared(t) < 36 && this.d.dot(d) > .99999) return;
    this.full = false; this.p.copy(t); this.d.copy(d); this.r = h; const e = cam.matrixWorldInverse.elements, n = this.n = [0, 0];
    // e převádí do pohledu světla: x a y musí ležet v krychli (s rezervou na výšku a šířku stromu)
    for (const q of this.cells) {
      const k = q.con ? 1 : 0, m = this.m[k], a = q.hi.instanceMatrix.array, N = a.length / 16, [x0, z0, x1, z1] = q.box, L = h + 10; let lo = 1e9, hi = -1e9, bo = 1e9, up = -1e9; if (!q.hi.visible) continue;
      for (const x of [x0, x1]) for (const z of [z0, z1]) for (const y of [t.y - 60, t.y + 60]) { const u = e[0] * x + e[4] * y + e[8] * z + e[12], v = e[1] * x + e[5] * y + e[9] * z + e[13]; lo = Math.min(lo, u); hi = Math.max(hi, u); bo = Math.min(bo, v); up = Math.max(up, v); }
      if (lo > L || hi < -L || bo > L || up < -L) continue;
      for (let i = 0; i < N; i++) { const o = i * 16, x = a[o + 12], y = a[o + 13], z = a[o + 14]; if (y < -900) continue; const H = a[o + 5], w = Math.hypot(a[o], a[o + 2]) * .6, u = e[0] * x + e[4] * y + e[8] * z + e[12], v = e[1] * x + e[5] * y + e[9] * z + e[13]; if (Math.abs(u) > h + w + 6 || v > h + w + 6 || v + H * e[5] < -h - w - 6 || n[k] >= 900 && (this.full = true)) continue; m.instanceMatrix.array.set(a.subarray(o, o + 16), n[k]++ * 16); }
    }
    this.m.forEach((m, k) => { if (m && n[k]) part(m.instanceMatrix, n[k]); }); this.on = !this.full; this.m.forEach((m, k) => { if (m) m.visible = this.on && n[k] > 0; });   // v hustém lese zůstanou celé čtverce
  }
}
