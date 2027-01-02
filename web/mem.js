// Šetření pamětí. Telefon zavře stránku, která jí vezme moc, proto se po nahrání na grafickou kartu
// zahodí kopie obrázků, pláten i sítí, které už procesor nepotřebuje.
import * as T from 'three';
import {whole} from './pace.js';

// obrázek nebo plátno textury po nahrání uvolnit; keep: plátno se bude ještě překreslovat
export const freeTex = t => { t.onUpdate = () => { const i = t.image; t.onUpdate = null; if (!i) return; if (i.data) t.image = {data: null, width: i.width, height: i.height}; else if (i.close) i.close(); else if (i.getContext) i.width = i.height = 1; }; return t; };
// pole sítě po nahrání uvolnit; skip: názvy atributů, které se ještě mění
export function freeGeo(g, skip = []) {
  g.boundingSphere || g.computeBoundingSphere(); g.boundingBox || g.computeBoundingBox();   // kvádr čte occ.js
  const f = a => { if (a?.isInterleavedBufferAttribute) return a.data.onUpload(function () { this.array = new this.array.constructor(0); }); if (a && a.isBufferAttribute && !a.isInstancedBufferAttribute) a.onUpload(function () { this.array = new this.array.constructor(0); }); };
  for (const k in g.attributes) if (!skip.includes(k)) f(g.attributes[k]); f(g.index); return g;
}
// polohy uložené jako celá čísla kolem středu sítě (8 místo 12 bajtů na bod); síť se pak posune a zvětší, u je nejmenší krok v metrech
export const pack = (m, P, u) => whole(packs(m, P, u));
export function* packs(m, P, u) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i += 3) { for (let k = 0; k < 3; k++) { const v = P[i + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } if (i % 90000 == 89997) yield; }
  u = Math.max(u, ...lo.map((v, k) => (hi[k] - v) / 65000)); const o = lo.map((v, k) => Math.round((v + hi[k]) / 2 / u) * u), n = P.length / 3, A = new Int16Array(n * 4); let r = 0; const [ox, oy, oz] = o; for (let i = 0, j = 0; j < A.length; i += 3, j += 4) { const x = A[j] = Math.round((P[i] - ox) / u), y = A[j + 1] = Math.round((P[i + 1] - oy) / u), z = A[j + 2] = Math.round((P[i + 2] - oz) / u), d = x * x + y * y + z * z; if (d > r) r = d; if (i % 45000 == 44997) yield; }
  m.geometry.boundingBox = new T.Box3(new T.Vector3(...lo.map((v, k) => (v - o[k]) / u)), new T.Vector3(...hi.map((v, k) => (v - o[k]) / u))); m.geometry.boundingSphere = new T.Sphere(new T.Vector3(), Math.sqrt(r) + 1); m.geometry.setAttribute('position', new T.BufferAttribute(A, 4)); m.position.set(...o); m.scale.setScalar(u); m.updateMatrix(); return m;
}
// normály po čtyřech bajtech, tři by karta iPhonu musela přerovnat do další kopie
export function nor4(N, k = 127) { const n = N.length / 3, A = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) A[i * 4 + j] = Math.max(-127, Math.min(127, N[i * 3 + j] * k)); return new T.BufferAttribute(A, 4, true); }
// body malých opakovaných modelů (auta, postavy) v polovičních číslech: do 4 m od středu je krok nejvýš 2 mm
export function half(g, names = ['position']) { for (const k of names) { const a = g.attributes[k], s = a.itemSize, z = s == 3 ? 4 : s, b = new T.Float16BufferAttribute(new Uint16Array(a.count * z), z); for (let i = 0; i < a.count; i++) for (let j = 0; j < s; j++) b.array[i * z + j] = T.DataUtils.toHalfFloat(a.array[i * s + j]); g.setAttribute(k, b); } return g; }
// sousední trojúhelníky se stejnými rohy (čtyřúhelníky, válce) ať rohy sdílejí: dva byte na odkaz místo celého bodu, o pětinu méně paměti a o třetinu méně práce s body.
// Pořadí trojúhelníků zůstane. Velká síť se rozdělí na díly do 65 tisíc bodů; vrací [[díl, první, za posledním rohem původní sítě], …]. Všechny atributy musí mít délku bodu v násobcích čtyř bajtů.
const LOOK = 8;
export function* weld(g, split = true) {
  const B = [], at = Object.entries(g.attributes), nv = g.attributes.position.count; for (const [, a] of at) { const s = a.data || a; if (!B.includes(s)) B.push(s); }
  const S = B.map(s => { const a = s.array, k = (s.stride || s.itemSize) * a.BYTES_PER_ELEMENT / 4; return {s, k, u: new Uint32Array(a.buffer, a.byteOffset, nv * k)}; }), ix = new Uint32Array(nv), keep = new Uint32Array(nv), out = [], {k: K0, u: U0} = S[0]; let v = 0;
  while (v < nv) {
    const v0 = v; let n = 0; for (; v < nv; v += 3) {
      if (v % 6000 == 5997) yield; if (split && n > 65532) break;
      for (let c = v; c < v + 3; c++) { const c0 = U0[c * K0]; let h = n - 1, lo = Math.max(0, n - LOOK); next: for (; h >= lo; h--) { const w = keep[h]; if (U0[w * K0] != c0) continue; for (const {k, u} of S) for (let i = k * c, j = k * w, e = i + k; i < e; i++, j++) if (u[i] != u[j]) continue next; break; } if (h < lo) { h = n; keep[n++] = c; } ix[c] = h; }
    }
    const q = new T.BufferGeometry(), M = new Map(); for (const {s, k, u} of S) { const a = new Uint32Array(n * k); for (let i = 0, o = 0; i < n; i++) for (let j = 0, p = keep[i] * k; j < k; j++) a[o++] = u[p + j]; M.set(s, new s.array.constructor(a.buffer)); }
    const I = new Map(); for (const [k, a] of at) { const s = a.data, d = M.get(s || a); if (s && !I.has(s)) I.set(s, new T.InterleavedBuffer(d, s.stride)); q.setAttribute(k, s ? new T.InterleavedBufferAttribute(I.get(s), a.itemSize, a.offset, a.normalized) : new T.BufferAttribute(d, a.itemSize, a.normalized)); }
    q.setIndex(new T.BufferAttribute(n > 65535 ? ix.slice(v0, v) : Uint16Array.from(ix.subarray(v0, v)), 1)); q.boundingSphere = g.boundingSphere?.clone() || null; out.push([q, v0, v]); yield;
  }
  return out;
}
// totéž najednou
export const welded = (g, split) => { const w = weld(g, split); for (;;) { const r = w.next(); if (r.done) return r.value.map(q => q[0]); } };
// z proměnlivého pole poslat na kartu jen použitý začátek
export function part(a, n) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; }

// Řádky čísel v jednom poli; pole polí stejných čísel zabírá desetkrát víc. w: délky částí řádku, 0 = jedno číslo; při čtení se řádek zase složí.
export class Rows {
  constructor(w, A = Float32Array) { this.w = w; this.s = w.reduce((a, k) => a + (k || 1), 0); this.a = new A(this.s * 4); this.length = 0; }
  push(v) { const w = this.w; let i = this.length * this.s; if (i + this.s > this.a.length) { const a = new this.a.constructor(this.a.length + this.s * Math.max(8, this.length >> 2)); a.set(this.a); this.a = a; } for (let j = 0, a = this.a; j < w.length; j++) { const k = w[j]; if (k) for (let e = 0; e < k; e++) a[i++] = v[j][e]; else a[i++] = v[j]; } return ++this.length; }
  *[Symbol.iterator]() { const w = this.w, m = w.length; for (let n = 0, i = 0; n < this.length; n++) { const o = [], a = this.a; for (let j = 0; j < m; j++) { const k = w[j]; if (!k) o.push(a[i++]); else { const q = []; for (let e = 0; e < k; e++) q.push(a[i++]); o.push(q); } } yield o; } }
}

// Hlídač pádů: když se stránka zavřela bez rozloučení, příště se spustí úsporný režim.
export function guard(on) {
  const K = 'budejce-beh', L = 'budejce-uspora', st = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { return null; } };
  if (!on) return {lite: false, crash() {}};
  const t = +st(K); if (t && Date.now() - t < 6e5) st(L, Date.now());
  const lite = Date.now() - (+st(L) || 0) < 7 * 864e5, mark = () => { if (document.visibilityState == 'visible') st(K, Date.now()); };
  mark(); setInterval(mark, 5e3); addEventListener('pagehide', () => st(K, null)); addEventListener('pageshow', mark); document.addEventListener('visibilitychange', () => document.visibilityState == 'visible' ? mark() : st(K, null));
  return {lite, crash() { st(L, Date.now()); st(K, null); }, full() { st(L, null); st(K, null); }};
}
