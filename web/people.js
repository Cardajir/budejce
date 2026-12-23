// Chodci na chodnících. Jsou ilustrační: počet se řídí jen denní dobou a rušností ulice.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {streetHalf} from './ground.js';

export class People {
  constructor(net, zat, patch, std, cap) {
    this.zat = zat; this.cap = cap; this.list = []; this.net = net; this.ends = new Map(); this.grid = new Map(); const K = (x, y) => Math.round(x) + ',' + Math.round(y); this.K = K;
    net.roads.forEach((r, i) => { if (r[1] < 2 || r[1] == 8 || r[9]) return; const p = r[0], n = p.length; for (const k of new Set([K(p[0], p[1]), K(p[n - 2], p[n - 1])])) (this.ends.get(k) || this.ends.set(k, []).get(k)).push(i); for (let q = 0; q < n; q += 2) { const c = Math.floor(p[q] / 100) * 1000 + Math.floor(p[q + 1] / 100); (this.grid.get(c) || this.grid.set(c, new Set()).get(c)).add(i); } });
    // postava: část 0 kabát (barva instance), 1 a 2 nohy, 3 a 4 ruce, 5 hlava, 6 vlasy
    const part = (g, e) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.setAttribute('em', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(e), 1)); return g; }, cy = (a, b, h, x, y, z, s = 7) => new T.CylinderGeometry(a, b, h, s).translate(x, y, z);
    const g = mergeGeometries([part(new T.CapsuleGeometry(.17, .34, 4, 12).scale(1.12, 1.05, .74).translate(0, 1.2 - .0, 0), 0), part(cy(.18, .215, .34, 0, .93, 0, 12).scale(1, 1, .74), 0), part(cy(.05, .06, .12, 0, 1.51, 0, 8), 5), part(cy(.085, .065, .88, -.1, .45, 0), 1), part(cy(.085, .065, .88, .1, .45, 0), 2), part(new T.CapsuleGeometry(.052, .5, 3, 7).translate(-.235, 1.14, 0), 3), part(new T.CapsuleGeometry(.052, .5, 3, 7).translate(.235, 1.14, 0), 4), part(new T.SphereGeometry(.05, 7, 5).translate(-.235, .82, .01), 7), part(new T.SphereGeometry(.05, 7, 5).translate(.235, .82, .01), 8), part(new T.SphereGeometry(.105, 14, 10).scale(.9, 1.15, 1).translate(0, 1.63, .01), 5), part(new T.SphereGeometry(.115, 14, 8, 0, 6.3, 0, 1.75).scale(.95, 1.1, 1.05).translate(0, 1.65, -.015), 6), part(new T.BoxGeometry(.1, .07, .25).translate(-.1, .035, .05), 1), part(new T.BoxGeometry(.1, .07, .25).translate(.1, .035, .05), 2)]);
    this.a = new T.InstancedBufferAttribute(new Float32Array(cap * 2), 2); g.setAttribute('ph', this.a);
    this.m = new T.InstancedMesh(g, patch(std({}), {k: 'pe', vd: 'attribute float em;attribute vec2 ph;flat varying float vE;flat varying float vS;varying float vY;', v: 'vE=em;vS=ph.y;vY=position.y;{float s=sin(ph.x)*.5,a=em<.5||em>4.5&&em<6.5?0.:em<1.5?s:em<2.5?-s:em<3.5||em>6.5&&em<7.5?-s*.8:s*.8,p=em>2.5?1.42:.9;if(a!=0.){float y=transformed.y-p,z=transformed.z,c=cos(a),d=sin(a);transformed.y=p+y*c-z*d;transformed.z=y*d+z*c;}transformed.y+=abs(cos(ph.x))*.025;}', fd: 'flat varying float vE;flat varying float vS;varying float vY;',
      c: 'float h=h1(vec2(vS,3.));vec3 c=diffuseColor.rgb;if(vE>6.5)c=vec3(.5,.32,.23);else if(vE>5.5)c=h<.3?vec3(.03,.02,.015):h<.6?vec3(.12,.07,.035):h<.8?vec3(.3,.2,.09):vec3(.32,.31,.3);else if(vE>4.5)c=vec3(.52,.33,.24);else if(vE>.5&&vE<2.5)c=vY<.09?vec3(.03):h<.5?vec3(.035,.05,.09):h<.75?vec3(.03):vec3(.17,.14,.1);diffuseColor.rgb=c;xE=c*lampL(1.)*1.2;'}), cap);
    this.m.frustumCulled = false; this.m.castShadow = true; this.m.count = 0; this.m.setColorAt(0, new T.Color()); this.COL = [0x23272e, 0x3c4654, 0x6b2a2a, 0x2f4a3a, 0x8a7a5c, 0xb8b2a4, 0x1f3a63, 0x7a4a2a, 0x141416, 0x9a9da0, 0xa04a5a].map(c => new T.Color(c));
  }
  pick(x, y, R) { const c = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const k of this.grid.get(Math.floor(x / 100 + i) * 1000 + Math.floor(y / 100 + j)) || []) { const r = this.net.roads[k], w = r[1] == 9 ? 9 : r[1] < 5 ? 3 : 1; for (let q = 0; q < w; q++) c.push(k); } return c; }
  spawn(x, y, R, fill) {
    const c = this.cand; if (!c.length) return; const i = c[Math.random() * c.length | 0], p = this.net.roads[i][0], k = (Math.random() * (p.length / 2 - 1) | 0) * 2, t = Math.random(), d = Math.hypot(p[k] + (p[k + 2] - p[k]) * t - x, p[k + 1] + (p[k + 3] - p[k + 1]) * t - y); if (d > R || !fill && d < R * .6) return;
    this.list.push({i, k, t, dir: Math.random() < .5 ? 1 : -1, s: Math.random() < .5 ? 1 : -1, v: 1.05 + Math.random() * .6, o: Math.random(), ph: Math.random() * 6, c: Math.random() * 11 | 0, sz: .92 + Math.random() * .16, x: 0, y: 0, h: null});
  }
  step(dt, x, y, R, hour, on) {
    const day = hour < 5 ? .03 : hour < 7 ? .3 : hour < 19 ? 1 : hour < 22 ? .5 : .15, L = this.list, M = new T.Matrix4(), Q = new T.Quaternion(), U = new T.Vector3(0, 1, 0), P = new T.Vector3(), S = new T.Vector3(); if (!on) { this.m.count = 0; L.length = 0; return; }
    if (Math.hypot(x - (this.px ?? 1e9), y - (this.py ?? 1e9)) > 30) { this.px = x; this.py = y; this.cand = this.pick(x, y, R); } const want = Math.min(this.cap, this.cand.length * 2.2) * day; const fill = L.length < want * .4; for (let q = 0; q < (fill ? 200 : 3) && L.length < want; q++) this.spawn(x, y, R, fill);
    let n = 0; for (let j = L.length; j--;) {
      const w = L[j]; let r = this.net.roads[w.i], p = r[0], a = w.k, l = Math.hypot(p[a + 2] - p[a], p[a + 3] - p[a + 1]) || .1; w.t += w.dir * w.v * dt / l;
      if (w.t > 1 || w.t < 0) { const f = w.dir > 0; w.k += f ? 2 : -2; w.t = f ? 0 : 1; if (w.k < 0 || w.k > p.length - 4) { const e = f ? p.length - 2 : 0, o = (this.ends.get(this.K(p[e], p[e + 1])) || []).filter(q => q != w.i); if (o.length) { const z = this.net.roads[w.i = o[Math.random() * o.length | 0]][0], st = Math.hypot(z[0] - p[e], z[1] - p[e + 1]) < 2; const od = w.dir; w.dir = st ? 1 : -1; w.s *= od * w.dir; w.k = st ? 0 : z.length - 4; w.t = st ? 0 : 1; } else { w.dir *= -1; w.k = f ? p.length - 4 : 0; w.t = f ? 1 : 0; } } r = this.net.roads[w.i]; p = r[0]; a = w.k; l = Math.hypot(p[a + 2] - p[a], p[a + 3] - p[a + 1]) || .1; }
      const h = Math.atan2(p[a + 3] - p[a + 1], p[a + 2] - p[a]), of = w.s * (r[1] == 9 ? 1 + w.o * 2.8 : streetHalf(r) + .5 + w.o * 1.2), tx = p[a] + (p[a + 2] - p[a]) * w.t - Math.sin(h) * of, ty = p[a + 1] + (p[a + 3] - p[a + 1]) * w.t + Math.cos(h) * of;
      if (w.h == null) { w.x = tx; w.y = ty; w.h = w.dir > 0 ? h : h + Math.PI; } const dx = tx - w.x, dy = ty - w.y, dd = Math.hypot(dx, dy), mv = Math.min(dd, w.v * 1.5 * dt); if (dd > .001) { w.x += dx / dd * mv; w.y += dy / dd * mv; } if (dd > .02) { const g = Math.atan2(dy, dx), q = Math.atan2(Math.sin(g - w.h), Math.cos(g - w.h)); w.h += q * Math.min(1, dt * 5); }
      w.ph += dt * w.v * 4.6; const D = Math.hypot(w.x - x, w.y - y); if (D > R * 1.15 || L.length > want + 6 && D > R * .6) { L[j] = L[L.length - 1]; L.pop(); continue; }
      if (n < this.cap && Math.hypot(w.x - (this.ex ?? 1e9), w.y - (this.ey ?? 1e9)) > .9) { M.compose(P.set(w.x, this.zat(w.x, w.y) + .27, -w.y), Q.setFromAxisAngle(U, w.h + Math.PI / 2), S.setScalar(w.sz)); this.m.setMatrixAt(n, M); this.m.setColorAt(n, this.COL[w.c]); this.a.setXY(n++, w.ph, w.c + w.o * 9); }
    }
    this.m.count = n; if (n) this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = this.a.needsUpdate = true;
  }
}
