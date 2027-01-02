// Známé domy po částech: z dálky jen hmota (zdi, střechy, velké římsy, skla), zblízka celý dům.
// Obojí vzniká ze stejné funkce domu. Celý dům se staví po kouscích: funkce běží znovu a znovu a hotové díly přeskočí.
import * as T from 'three';
import {Kit} from './kit.js';
import {pack, freeGeo, weld} from './mem.js';import {recall, keep} from './stash.js';
const OPS = ['box', 'prism', 'lathe', 'ball', 'limb', 'quad', 'tri', 'glass'], STOP = {}, now = () => performance.now();
// pole, do kterých se staví; sdílená, protože se staví vždy jen jeden dům
class Buf {
  constructor(A, n) { this.A = A; this.a = new A(n); this.n = 0; }
  need(k) { if (this.n + k > this.a.length) { const b = new this.A(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } }
  get() { return this.a.subarray(0, this.n); }
}
const bufs = () => ({P: new Buf(Float32Array, 9e4), N: new Buf(Int8Array, 12e4), C: new Buf(Uint8Array, 12e4), gP: new Buf(Float32Array, 9e3), gN: new Buf(Int8Array, 12e3), gU: new Buf(Float32Array, 12e3), gI: new Buf(Uint8Array, 12e3)});
const by = v => v < -1 ? -127 : v > 1 ? 127 : v * 127, co = v => v < 0 ? 0 : v > 1 ? 255 : v * 255 + .5;
const put = (b, p, n) => { b.need(3); b.a[b.n++] = p[0]; b.a[b.n++] = p[1]; b.a[b.n++] = p[2]; n.need(4); };
// společný zápis trojúhelníků a skel do polí
class Out extends Kit {
  constructor(B) { super(); this.B = B; this.i = 0; }
  emit(a, b, c, n, col, k) {
    const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], p = c[0] - a[0], q = c[1] - a[1], r = c[2] - a[2], m = Array.isArray(n[0]) ? n : [n, n, n], g = m[0], s = (y * r - z * q) * g[0] + (z * p - x * r) * g[1] + (x * q - y * p) * g[2], {P, N, C} = this.B; C.need(12);
    for (let j = 0; j < 3; j++) { const i = s < 0 && j ? 3 - j : j, v = i ? i < 2 ? b : c : a, w = m[i]; put(P, v, N); N.a[N.n] = by(w[0]); N.a[N.n + 1] = by(w[1]); N.a[N.n + 2] = by(w[2]); N.a[N.n + 3] = 0; N.n += 4; C.a[C.n++] = co(col[0]); C.a[C.n++] = co(col[1]); C.a[C.n++] = co(col[2]); C.a[C.n++] = k || 0; }
  }
  pane(u, h0, w, h, d, type = 0, seed = this.i * .618 % 1, mull = 1, kd = 0) {
    const n = this.n(0, 1, 0), {gP, gN, gU, gI} = this.B; gU.need(24); gI.need(24);
    for (const i of [0, 1, 2, 0, 2, 3]) { const x = i == 0 || i == 3 ? -w / 2 : w / 2, y = i < 2 ? -h / 2 : h / 2; put(gP, this.w(u + x, d, h0 + h / 2 + y), gN); for (const v of n) gN.a[gN.n++] = by(v); gN.a[gN.n++] = 0; gU.a.set([x, y, w / 2, h / 2], gU.n); gU.n += 4; gI.a.set([seed * 255, type, mull, kd], gI.n); gI.n += 4; }
  }
}
// celý dům: přeskočí hotové díly a po vypršení času se zastaví
class Near extends Out {
  constructor(B, done, end) { super(B); this.done = done; this.end = end; this.in = false; }
  tri(...a) { this.emit(...a); }
  glass(...a) { this.pane(...a); }
}
for (const m of OPS) { const f = Near.prototype[m]; Near.prototype[m] = function (...a) { if (this.in) return f.apply(this, a); if (this.i++ < this.done) return; if (this.i > this.done + 1 && now() > this.end) throw STOP; this.in = true; f.apply(this, a); this.in = false; }; }

// vynechá body obrysu, které leží skoro na spojnici sousedů
const thin = (q, e, ring) => { if (q.length < 6) return q; const o = [q[0]]; for (let i = 1; i < q.length; i++) { const a = o[o.length - 1], b = q[i], c = q[i + 1] || (ring ? q[0] : null); if (!c) { o.push(b); break; } const x = c[0] - a[0], y = c[1] - a[1], l = Math.hypot(x, y); if (l < 1e-6 || Math.abs((b[0] - a[0]) * y - (b[1] - a[1]) * x) / l > e) o.push(b); } return o.length > 2 ? o : q; };
const ext = (q, k) => { let a = 1e9, b = -1e9; for (const p of q) { a = Math.min(a, p[k]); b = Math.max(b, p[k]); } return [a, b]; };
const big = (...s) => { s.sort((a, b) => b - a); return s[1] >= .25 && s[0] * s[1] >= .9 || s[1] >= .12 && s[0] >= 8; };
// hmota domu pro dálku: drobnosti vynechá, okna posadí do líce zdi bez ostění
class Far extends Out {
  constructor(B) { super(B); this.walls = []; this.panes = []; }
  tri(a, b, c, n, col, k) { const x = b.map((v, i) => v - a[i]), y = c.map((v, i) => v - a[i]); if (Math.hypot(x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]) > .2) this.emit(a, b, c, n, col, k); }
  box(u0, u1, d0, d1, h0, h1, col, k = 0, bot = true) {
    const a = Math.abs(u1 - u0), b = Math.abs(d1 - d0), c = Math.abs(h1 - h0); if (!big(a, b, c)) return; const w = (u, d, h) => this.w(u, d, h), n = (u, d, h) => this.n(u, d, h), q = (s, ...p) => { if (s > .2) this.quad(...p, col, k); };
    q(a * c, w(u0, d1, h0), w(u1, d1, h0), w(u1, d1, h1), w(u0, d1, h1), n(0, 1, 0)); q(a * b, w(u0, d0, h1), w(u0, d1, h1), w(u1, d1, h1), w(u1, d0, h1), n(0, 0, 1)); q(b * c, w(u0, d0, h0), w(u0, d1, h0), w(u0, d1, h1), w(u0, d0, h1), n(-1, 0, 0)); q(b * c, w(u1, d0, h0), w(u1, d0, h1), w(u1, d1, h1), w(u1, d1, h0), n(1, 0, 0));
    if (bot && b > 1) this.quad(w(u0, d0, h0), w(u1, d0, h0), w(u1, d1, h0), w(u0, d1, h0), n(0, 0, -1), col.map(v => v * .75), k); if (d0 <= -.4) q(a * c, w(u0, d0, h0), w(u1, d0, h0), w(u1, d0, h1), w(u0, d0, h1), n(0, -1, 0));
  }
  prism(c, holes, d0, d1, col, k = 0, rev = null, back = false) {
    const [a, b] = ext(c, 0), [e, f] = ext(c, 1); if (!big(b - a, f - e, Math.abs(d1 - d0)) || (b - a) * (f - e) < .5) return;
    c = thin(c, .05, true); if (Math.abs(d1 - d0) < .3) d0 = d1; if (!holes.length) return this.solid(c, holes, d0, d1, col, k, back); this.walls.push({f: this.f, su: this.su, sv: this.sv, c, holes: holes.map(q => thin(q, .08, true)), d0, d1, col, k, back});
  }
  solid(c, holes, d0, d1, col, k, back) { if (d0 != d1) return super.prism(c, holes, d0, d1, col, k, null, back); const V = q => q.map(p => new T.Vector2(p[0], p[1])), A = [c, ...holes].flat(), n = this.n(0, 1, 0), g = i => this.w(A[i][0], d1, A[i][1]); if (T.ShapeUtils.area(V(c)) < 0) { c = [...c].reverse(); A.splice(0, c.length, ...c); } for (const [i, j, l] of T.ShapeUtils.triangulateShape(V(c), holes.map(V))) this.emit(g(i), g(j), g(l), n, col, k); }
  lathe(u, d, h, r, seg, col, k, rot = 0, flat = false) { const R = ext(r, 0)[1], H = ext(r, 1); if (R < .12 || R * 2 * (H[1] - H[0]) < .8) return; super.lathe(u, d, h, thin(r, .08), Math.min(seg, R > 3 ? 20 : R > 1 ? 12 : 8), col, k, rot, flat); }
  limb(a, b, r0, r1, col, k) { if (Math.hypot(...b.map((v, i) => v - a[i])) * 2 * Math.max(r0, r1) > .7) super.limb(a, b, r0, r1, col, k, 4); }
  glass(u, h0, w, h, d, type = 0, seed = this.i * .618 % 1, mull = 1, kd = 0) { if (w * h > .35) this.panes.push({f: this.f, su: this.su, sv: this.sv, c: this.w(u, d, h0 + h / 2), n: this.n(0, 1, 0), a: [u, h0, w, h, d, type, seed, mull, kd]}); }
  // čtyřhranný otvor, za kterým je sklo, se zacelí a sklo se posune před zeď
  close() {
    for (const s of this.walls) {
      Object.assign(this, {f: s.f, su: s.su, sv: s.sv}); const n = this.n(0, 1, 0), left = [];
      for (const q of s.holes) {
        const [a, b] = ext(q, 0), [e, f] = ext(q, 1); if ((b - a) * (f - e) < .33) continue; const o = this.w((a + b) / 2, s.d1, (e + f) / 2);
        const g = q.length == 4 && this.panes.find(g => { if (g.up || g.n[0] * n[0] + g.n[2] * n[2] < .99) return false; const v = g.c.map((x, i) => x - o[i]), t = v[0] * n[0] + v[2] * n[2]; return t < .02 && t > -1 && Math.hypot(v[0] - t * n[0], v[1], v[2] - t * n[2]) < .3 && Math.abs(g.a[2] - b + a) < .35 && Math.abs(g.a[3] - f + e) < .5; });
        if (g) { const v = g.c.map((x, i) => x - o[i]); g.up = true; g.a[4] += .03 - (v[0] * n[0] + v[2] * n[2]); } else left.push(q);
      }
      this.solid(s.c, left, s.d0, s.d1, s.col, s.k, s.back);
    }
    for (const g of this.panes) { Object.assign(this, {f: g.f, su: g.su, sv: g.sv}); this.pane(...g.a); }
  }
}
for (const m of OPS) { const f = Far.prototype[m]; Far.prototype[m] = function (...a) { if (!this.in) { this.i++; this.in = true; f.apply(this, a); this.in = false; } else f.apply(this, a); }; }

// sítě z naplněných polí, po krocích
function* meshes(B, o, mat, gmat) {
  for (const [P, N, m, rest] of [[B.P, B.N, mat, [['color', B.C, 4, true]]], [B.gP, B.gN, gmat, [['wu', B.gU, 4, false], ['wi', B.gI, 4, false]]]]) {
    if (!P.n) continue; const g = new T.BufferGeometry(), h = new T.Mesh(g, m); pack(h, P.get(), .002); yield; g.setAttribute('normal', new T.BufferAttribute(N.get().slice(), 4, true)); for (const [k, b, n, u] of rest) g.setAttribute(k, new T.BufferAttribute(b.get().slice(), n, u)); for (const [q] of yield* weld(g)) { const l = new T.Mesh(freeGeo(q), m); l.position.copy(h.position); l.scale.copy(h.scale); l.updateMatrix(); l.matrixAutoUpdate = false; l.receiveShadow = true; l.castShadow = m == mat; o.push(l); } yield;
  }
  for (const k in B) B[k].n = 0;
}
export class Lods {
  constructor(world, mats, near) { Object.assign(this, {world, mats, near, list: [], job: null, B: bufs()}); }
  mesh(o, B = this.B) { if (!o) for (const _ of meshes(B, o = [], this.mats.wall, this.mats.glass)); const g = new T.Group(); if (o.length) g.add(...o); g.matrixAutoUpdate = false; this.world.add(g); return g; }
  // hmoty domů uložené minule: hlavička s místy a velikostmi, za ní pole všech sítí
  async old() { const b = await recall('hmoty'); if (!b) { this.sv = new Map(); keep('hmoty', () => this.save()); return; } try { const n = new Uint32Array(b, 0, 1)[0]; this.mem = new Map(JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)))); this.mb = b; } catch { this.mem = null; } }
  save() { const H = [], A = []; let o = 0; for (const [id, q] of this.sv) if (q) H.push([id, {...q, m: q.m.map(([w, p, u, r, l]) => [w, p, u, r, l.map(([k, a, n, N]) => { const s = [k, a.constructor.name, o, a.length, n, N]; A.push(a); o += a.byteLength; const f = -a.byteLength & 3; if (f) { A.push(new Uint8Array(f)); o += f; } return s; })])}]); this.sv = null; let h = new TextEncoder().encode(JSON.stringify(H)); const e = -h.length & 3; return [new Uint32Array([h.length + e]), h, ' '.repeat(e), ...A]; }
  back(q) {
    const C = {Int16Array, Int8Array, Uint8Array, Float32Array}, o = q.m.map(([w, p, u, r, l]) => { const g = new T.BufferGeometry(), m = new T.Mesh(g, w ? this.mats.wall : this.mats.glass); for (const [k, c, s, n, i, N] of l) g.setAttribute(k, new T.BufferAttribute(new C[c](this.mb, this.b0 + s, n).slice(), i, N)); g.boundingSphere = new T.Sphere(new T.Vector3(), r); freeGeo(g); m.position.set(...p); m.scale.setScalar(u); m.updateMatrix(); m.matrixAutoUpdate = false; m.receiveShadow = true; m.castShadow = !!w; return m; });
    return this.mesh(o);
  }
  // id: místo a jméno domu, podle něj se najde uložená hmota; platí jen pro stejnou výšku země
  add(make, z, id) { const u = this.mem?.get(id); if (u && u.z == z) try { this.b0 ??= 4 + new Uint32Array(this.mb, 0, 1)[0]; const b = new T.Box3(new T.Vector3(...u.b[0]), new T.Vector3(...u.b[1])), s = new T.Sphere(); b.getBoundingSphere(s); this.list.push({make, z, far: this.back(u), hi: null, off: 0, c: s.center, r: s.radius, box: b}); return; } catch { this.mem = null; }   // poškozené uložení: spočítat znovu
    const B = this.job ? this.B2 ??= bufs() : this.B, K = new Far(B); /* rozestavěný dům zblízka má svá pole */make(K, z); K.in = true; K.close(); const far = this.mesh(null, B), b = new T.Box3(), s = new T.Sphere(); for (const m of far.children) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix)); } b.getBoundingSphere(s); this.list.push({make, z, far, hi: null, off: 0, c: s.center, r: s.radius, box: b}); if (this.sv && id) this.sv.set(id, this.sv.has(id) ? null : {z, b: [b.min.toArray(), b.max.toArray()], m: far.children.map(m => [+(m.material == this.mats.wall), m.position.toArray(), m.scale.x, m.geometry.boundingSphere.radius, Object.entries(m.geometry.attributes).map(([k, a]) => [k, a.array, a.itemSize, a.normalized])])}); }
  // kousek stavby domu q; vrátí true, když je hotový
  part(q, ms) { const j = this.job, K = new Near(this.B, j.done, now() + ms); if (!j.all) { try { q.make(K, q.z); j.all = meshes(this.B, j.out = [], this.mats.wall, this.mats.glass); } catch (e) { if (e !== STOP) throw e; j.done = K.i - 1; } return false; } if (!j.all.next().done) return false; q.hi = this.mesh(j.out); q.hi.visible = false; this.job = null; return true; }
  // podle kamery vybere podobu domů a staví nejvýš ms na snímek; vrátí true, když se má překreslit stín
  update(cam, reach = 1, force = false, ms = 3) {
    let ch = false, best = null, bd = 1e9; const p = cam.position, D = this.near * reach;
    for (const q of this.list) {
      q.d = q.box.distanceToPoint(p); const on = q.d < D * (q.make.near || 1) * (q.far.visible ? 1 : 1.12);
      if (on) { q.off = 0; if (!q.hi && q.d < bd) { bd = q.d; best = q; } } else if (q.hi && ++q.off > 900) { for (const m of q.hi.children) m.geometry.dispose(); this.world.remove(q.hi); q.hi = null; q.far.visible = true; }
      if (force && on && !q.hi) { if (this.job?.q != q) { for (const k in this.B) this.B[k].n = 0; this.job = {q, done: 0}; } while (!this.part(q, 1e9)); }
      const v = on && !!q.hi; if (q.hi && q.hi.visible != v || q.far.visible == v) { if (q.hi) q.hi.visible = v; q.far.visible = !v; ch = true; }
    }
    if (!force && (this.job || best)) { this.job ??= {q: best, done: 0}; this.part(this.job.q, ms); }
    return ch;
  }
}
