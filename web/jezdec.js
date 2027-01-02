// Jezdec na vlastním kole: postava z figures.js, jejíž kosti se každý snímek spočítají podle řídítek, šlapek, skoku, brzdění a stání.
import * as T from 'three';
import {PV, HEAD_AXIS, WRIST} from './mybike.js';
const NB = 23, HEAD = 6, NECK = 5, V3 = (x, y, z) => new T.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k;
export class Rider {
  constructor(F) { this.F = F; this.X = new T.Matrix4(); this.q = new T.Quaternion(); }
  pick() { const A = this.F.all; return A.find(w => w.id == this.id) || A.find(w => /^(Female_Adult_04|Male_Adult_0[1-9])$/.test(w.id)) || A.find(w => !w.id.includes('Child')); }
  make(w) {
    const F = this.F, {q, p, at} = F.clips(w.g), par = this.par = F.idx.par, root = this.root = new T.Matrix4().fromArray(w.root), rw = []; this.id = w.id; w.rest.forEach((r, b) => { rw[b] = new T.Matrix4().compose(V3(...r), new T.Quaternion(...r.slice(3, 7)), V3(...r.slice(7, 10))).premultiply(par[b] < 0 ? root : rw[par[b]]); });
    this.inv = rw.map(m => m.clone().invert()); this.W = rw.map(() => new T.Matrix4()); this.kids = rw.map((m, b) => { const o = [b]; for (let c = b + 1; c < NB; c++) if (o.includes(par[c])) o.push(c); return o; });
    // klidový postoj, ze kterého se póza skládá
    const f = at.idle_look_around[0], k = rw[1].elements[13] / (w.g == 'female' ? .9194 : .8952); this.base = w.rest.map((r, b) => { const i = (f * NB + b) * 4; return new T.Matrix4().compose(b == 1 ? V3(p[f * 6 + 3], p[f * 6 + 4], p[f * 6 + 5]).multiplyScalar(k) : V3(...r), new T.Quaternion(q[i], q[i + 1], q[i + 2], q[i + 3]).normalize(), V3(...r.slice(7, 10))); });
    this.D = new Float32Array(NB * 12); this.tex = new T.DataTexture(this.D, NB * 3, 1, T.RGBAFormat, T.FloatType); const tb = {value: this.tex}, own = m => { const c = m.clone(); c.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); s.uniforms.tBone = tb; }; c.customProgramCacheKey = m.customProgramCacheKey; return c; };
    // stejná síť na kartě, jen vlastní kosti
    const s = w.mesh[0], g = new T.BufferGeometry(); for (const n in s.geometry.attributes) if (n != 'an' && n != 'sd') g.setAttribute(n, s.geometry.attributes[n]); g.setIndex(s.geometry.index); g.setAttribute('an', new T.InstancedBufferAttribute(new Float32Array([0, 0, 1, 1]), 4)); g.setAttribute('sd', new T.InstancedBufferAttribute(new Float32Array([.37, 0, 2, 2]), 4));
    const M = this.m = new T.InstancedMesh(g, own(s.material), 1); M.customDepthMaterial = own(s.customDepthMaterial); M.frustumCulled = false; M.castShadow = M.receiveShadow = true; F.group.add(M);
  }
  pos(b) { return new T.Vector3().setFromMatrixPosition(this.W[b]); }
  rot(b, u) { const c = this.pos(b), X = this.X.makeRotationFromQuaternion(u), e = c.clone().sub(c.clone().applyQuaternion(u)); X.setPosition(e); for (const k of this.kids[b]) this.W[k].premultiply(X); }
  aim(b, c, to) { const o = this.pos(b); this.rot(b, this.q.setFromUnitVectors(this.pos(c).sub(o).normalize(), to.clone().sub(o).normalize())); }
  reach(a, b, c, to, pole) { const A = this.pos(a), l1 = this.pos(b).distanceTo(A), l2 = this.pos(c).distanceTo(this.pos(b)), d = to.clone().sub(A), L = Math.min(d.length(), (l1 + l2) * .995); d.normalize(); const x = (L * L + l1 * l1 - l2 * l2) / (2 * L), n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); this.aim(a, b, A.clone().addScaledVector(d, x).addScaledVector(n, Math.sqrt(Math.max(0, l1 * l1 - x * x)))); this.aim(b, c, A.clone().addScaledVector(d, L)); }
  set(r) {
    if (!r || !this.F.idx) { if (this.m) this.m.visible = false; return; } if (!this.m) { const w = this.pick(); if (!w) return; this.make(w); } const M = this.m; M.visible = true; M.material.colorWrite = M.material.depthWrite = !r.own;   // přes řídítka zbude jen stín
    const W = this.W, par = this.par, q = new T.Quaternion(), turn = (b, x, y, z) => this.rot(b, q.setFromEuler(new T.Euler(x, y, z))), th = r.ph * 2 * Math.PI, h = r.hl, u = r.u, sw = Math.sin(th) * Math.min(1, r.cd);
    for (let b = 0; b < NB; b++) W[b].copy(this.base[b]).premultiply(par[b] < 0 ? this.root : W[par[b]]);
    // kyčle na sedle, ve stoje nad ním, při zastavení před ním s levou nohou na zemi
    const hip = this.pos(1), mv = this.X.makeTranslation(mix(sw * (.006 - .03 * r.sp), .035, h) - hip.x, mix(1.085 + u, .985, h) - hip.y, mix(-.25 + u * .75 * (1 - r.wh * 2) - r.wh * .14 - r.br * .015, -.07, h) - hip.z).clone(); for (const m of W) m.premultiply(mv);
    const lean = mix(.42 + u * 1.1 + r.sp * .06 + r.wh * .3 - r.br * .05 + r.jar * .1, .2, h) + Math.sin(r.t * 1.7) * .006, side = sw * (.02 + .04 * r.sp) - h * .03; turn(2, lean * .48, 0, side); for (const b of [11, 19]) turn(b, -lean * .48, 0, -side); turn(3, lean * .28, -r.d * .15, -side * .5); turn(4, lean * .24, -r.d * .15, -side * .5); turn(NECK, -lean * .42, -r.st * .1, 0); turn(HEAD, -lean * .36 + r.wh * .55, -r.st * .2, -r.st * .05);
    // ruce drží gripy i při zatáčení
    const pv = V3(...PV), sq = new T.Quaternion().setFromAxisAngle(HEAD_AXIS, -r.d); for (const [a, s] of [[7, 1], [15, -1]]) { const g = V3(...WRIST(s)).sub(pv).applyQuaternion(sq).add(pv); this.reach(a + 1, a + 2, a + 3, g, V3(s * .75, -.7, -.25)); }
    for (const [a, s, f] of [[11, 1, Math.PI], [19, -1, 0]]) { const cy = .3 + .17 * Math.cos(th + f), cz = -.06 + .17 * Math.sin(th + f), k = s > 0 ? h : 0, an = Math.sin(th + f) * .02; this.reach(a, a + 1, a + 2, V3(mix(s * .125, .25, k), mix(cy + .115 - an, .125, k), mix(cz - .1, .02, k)), V3(s * mix(.1, .35, k), .25, 1)); this.aim(a + 2, a + 3, this.pos(a + 2).add(V3(s * .03, -.075 + an * (1 - k), .13))); }
    for (const b of [10, 18]) { const o = this.pos(b); W[b].makeScale(0, 0, 0).setPosition(o); }   // dlaně v rukavicích drží řídítka v mybike.js
    if (r.own) for (const b of [8, 16]) { const o = this.pos(b); for (const k of this.kids[b]) W[k].makeScale(0, 0, 0).setPosition(o); }   // ruce tehdy kreslí cockpit.js
    const A = this.X, D = this.D; for (let c = 0; c < NB; c++) { const e = A.multiplyMatrices(W[c], this.inv[c]).elements; for (let i = 0; i < 3; i++) for (let l = 0; l < 4; l++) D[c * 12 + i * 4 + l] = e[l * 4 + i]; } this.tex.needsUpdate = true; M.setMatrixAt(0, r.m); M.instanceMatrix.needsUpdate = true;
  }
}
