// Chodci na chodnících. Jsou ilustrační: počet se řídí jen denní dobou a rušností ulice.
import * as T from 'three';
import {Figures, POSE} from './figures.js';
import {streetHalf} from './lanes.js';
import {Dogs} from './dogs.js';

const seeded = v => { let s = Math.floor(Math.abs(Math.sin(v)) * 2147483000) + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };

export class People {
  constructor(net, zat, patch, std, cap, stops) {
    this.zat = zat; this.cap = cap; this.list = []; this.net = net; this.ends = new Map(); this.grid = new Map(); const K = (x, y) => Math.round(x) + ',' + Math.round(y); this.K = K;
    net.roads.forEach((r, i) => { if (r[1] < 2 || r[1] == 8 || r[9]) return; const p = r[0], n = p.length; for (const k of new Set([K(p[0], p[1]), K(p[n - 2], p[n - 1])])) (this.ends.get(k) || this.ends.set(k, []).get(k)).push(i); for (let q = 0; q < n; q += 2) { const c = Math.floor(p[q] / 100) * 1000 + Math.floor(p[q + 1] / 100); (this.grid.get(c) || this.grid.set(c, new Set()).get(c)).add(i); } });
    this.fig = new Figures(patch, std, cap < 100); this.m = this.fig.group; this.stops = stops; this.dogs = new Dogs(patch, std, cap < 100 ? 8 : 20); this.m.add(this.dogs.mesh); this.sit = new Map(); this.play = new Map();
  }
  // skutečná místa laviček [x, y, natočení] a hřišť [x, y]; kdo tam je, je odhad
  sites(bench, play) { const put = (m, l) => { for (const q of l || []) { const k = Math.floor(q[0] / 100) * 1000 + Math.floor(q[1] / 100); (m.get(k) || m.set(k, []).get(k)).push(q); } }; put(this.sit, bench); put(this.play, play); this.px = null; }
  pick(x, y, R) { const c = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const k of this.grid.get(Math.floor(x / 100 + i) * 1000 + Math.floor(y / 100 + j)) || []) { const r = this.net.roads[k], w = r[1] == 9 ? 9 : r[1] < 5 ? 3 : 1; for (let q = 0; q < w; q++) c.push(k); } return c; }
  spawn(x, y, R, fill) {
    const c = this.cand; if (!c.length) return; const i = c[Math.random() * c.length | 0], p = this.net.roads[i][0], k = (Math.random() * (p.length / 2 - 1) | 0) * 2, t = Math.random(), d = Math.hypot(p[k] + (p[k + 2] - p[k]) * t - x, p[k + 1] + (p[k + 3] - p[k + 1]) * t - y); if (d > R || !fill && d < R * .6) return;
    this.list.push({i, k, t, dir: Math.random() < .5 ? 1 : -1, s: Math.random() < .5 ? 1 : -1, v: 1.05 + Math.random() * .6, o: Math.random(), ...this.look(), dog: Math.random() < .09, x: 0, y: 0, h: null});
  }
  look(R = Math.random) { const m = R(); return {ph: R() * 9, f: R() * 997 | 0, c: R() * 90, sz: .96 + R() * .07, um: R() < .62, wear: R() * 4 | 0, po: m < .84 ? 0 : 1}; }
  // stojící lidé: čekají na zastávkách, na náměstí a pěších ulicích si povídají ve dvojicích
  // náhoda má semínko, takže při posunu kamery zůstanou na svých místech
  stand(x, y, R, day) {
    const S = this.still = []; for (const [, a, b, h] of this.stops) { if (Math.abs(a - x) > R || Math.abs(b - y) > R || S.length > this.cap * .4) continue; const rnd = seeded(a * 12.9 + b * 78.2), n = Math.floor(rnd() * 5 * day + day * .6), side = [Math.sin(h), -Math.cos(h)];
      for (let i = 0; i < n; i++) { const u = -4.5 + (i + rnd() * .7) * 1.5 + (i > 2 ? 1 : 0), d = .55 + rnd() * 1.1, l = this.look(rnd), q = rnd(); S.push({...l, x: a + side[0] * d + Math.cos(h) * u, y: b + side[1] * d + Math.sin(h) * u, h: h + Math.PI / 2 + (rnd() - .5) * 1.5, pose: q < .5 ? POSE.idle : q < .82 ? POSE.text : POSE.call}); } }
    // náměstí: dvojice a lidé, kteří ho přecházejí, kašna uprostřed zůstává volná
    if (Math.hypot(x - 16, y + 22) < R + 50) { const n = Math.round((this.cap > 100 ? 26 : 12) * day), rnd = seeded(5); for (let i = 0; i < n; i++) { const a = rnd() * 6.283, b = a + 1.1 + rnd() * 1.5, r = 50; if (i % 4) S.push({...this.look(rnd), path: [16 + Math.cos(a) * r, -22 + Math.sin(a) * r, 16 + Math.cos(b) * r, -22 + Math.sin(b) * r], v: 1.05 + rnd() * .5, flat: 1}); else { const d = 22 + rnd() * 24, X = 16 + Math.cos(a) * d, Y = -22 + Math.sin(a) * d; S.push({...this.look(rnd), um: false, x: X, y: Y, h: b, pose: POSE.talk, flat: 1}, {...this.look(rnd), um: false, x: X + Math.cos(b) * .95, y: Y + Math.sin(b) * .95, h: b + Math.PI, pose: POSE.listen, flat: 1}); } } }
    const seen = new Set(); for (const i of this.cand) { if (seen.has(i) || S.length > this.cap * .5) continue; seen.add(i); const r = this.net.roads[i]; if (r[1] != 9) continue; const p = r[0], rnd = seeded(i + 1); for (let k = 0; k < p.length - 2; k += 2) { const go = rnd() < .3 * day, t = rnd(), h = Math.atan2(p[k + 3] - p[k + 1], p[k + 2] - p[k]), o = (rnd() < .5 ? 1 : -1) * (2.6 + rnd() * 1.5), a = p[k] + (p[k + 2] - p[k]) * t - Math.sin(h) * o, b = p[k + 1] + (p[k + 3] - p[k + 1]) * t + Math.cos(h) * o, g = rnd() * 6.28; if (!go || Math.hypot(a - x, b - y) > R) continue; S.push({...this.look(rnd), um: false, x: a, y: b, h: g, pose: POSE.talk, flat: 1}, {...this.look(rnd), um: false, x: a + Math.cos(g) * .95, y: b + Math.sin(g) * .95, h: g + Math.PI, pose: POSE.listen, flat: 1}); } }
  }
  // lidé na lavičkách a rodiče s dětmi na hřištích: hlavně za tepla a sucha
  rest(x, y, R, day) {
    const S = this.still, t = this.temp ?? 10, warm = this.rain ? 0 : t > 14 ? 1 : t > 6 ? .45 : .12, max = this.cap * .72, at = (m, f) => { for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) for (const q of m.get((Math.floor(x / 100) + i) * 1000 + Math.floor(y / 100) + j) || []) if (Math.hypot(q[0] - x, q[1] - y) < R && S.length < max) f(q); };
    at(this.play, ([a, b]) => { const rnd = seeded(a * 3.7 + b * 9.1), n = Math.floor(rnd() * 3.4 * warm * Math.min(1, day * 1.2)); for (let i = 0; i < n; i++) { const g = rnd() * 6.283, d = 2.6 + rnd() * 1.2, X = a + Math.cos(g) * d, Y = b + Math.sin(g) * d, kid = rnd() < .6; if (this.taken?.(X, Y)) continue; S.push({...this.look(rnd), um: false, kid, x: X, y: Y, h: g + Math.PI + (rnd() - .5) * .8, pose: kid ? rnd() < .5 ? POSE.talk : POSE.idle : rnd() < .5 ? POSE.idle : POSE.text, flat: 1}); } });
    at(this.sit, ([a, b, r]) => { const rnd = seeded(a * 7.3 + b * 5.9); if (rnd() > .42 * warm * day) return; const two = rnd() < .4, h = r - Math.PI / 2, nx = Math.cos(r), ny = Math.sin(r); for (const o of two ? [-.42, .42] : [(rnd() - .5) * .8]) S.push({...this.look(rnd), um: false, sz: 1, x: a + nx * o + Math.cos(h) * .06, y: b + ny * o + Math.sin(h) * .06, h, pose: POSE.sit, flat: 1}); });
  }
  // jezdec na kole; je v síti první, takže se jeho poloha dá opravit i po rozmístění ostatních
  ride(r) { this.rider = r; const m = this.rw?.mesh[0]; if (!r || r.own || !m || !m.n) return; m.setMatrixAt(0, r.m); m.an.setY(0, (r.ph % 1 + 1) % 1 * 16); m.instanceMatrix.needsUpdate = m.an.needsUpdate = true; }
  step(dt, x, y, R, hour, on) {
    const day = hour < 5 ? .03 : hour < 7 ? .3 : hour < 19 ? 1 : hour < 22 ? .5 : .15, L = this.list, M = new T.Matrix4(), Q = new T.Quaternion(), U = new T.Vector3(0, 1, 0), P = new T.Vector3(), S = new T.Vector3(); const F = this.fig; this.m.visible = on; if (!on) { L.length = 0; this.px = null; return; } F.load(this.temp > 13 ? 's' : 'w'); F.cold.value = this.temp < 7 ? 1 : 0; if (!F.ids) return; F.begin(); this.dogs.begin(); if (this.rider && !this.rider.own) { const w = F.all.find(w => w.id == this.rid) || F.all.find(w => /^(Female_Adult_04|Male_Adult_0[1-9])$/.test(w.id)) || F.all.find(w => !w.id.includes('Child')); this.rid = w?.id; this.rw = w && F.put(w, this.rider.m, POSE.ride, this.rider.ph, .37, false, 1, true) ? w : null; } this.T = (this.T || 0) + dt;
    if (Math.hypot(x - (this.px ?? 1e9), y - (this.py ?? 1e9)) > 30) { this.px = x; this.py = y; this.cand = this.pick(x, y, R); this.stand(x, y, Math.min(R, 170), day); this.rest(x, y, Math.min(R, 150), day); } const want = Math.min(this.cap, this.cand.length * 2.2) * day; const fill = L.length < want * .4; for (let q = 0; q < (fill ? 200 : 3) && L.length < want; q++) this.spawn(x, y, R, fill);
    const draw = (w, g, pose, t, um, up) => { const e = Math.hypot(w.x - (this.ex ?? 1e9), w.y - (this.ey ?? 1e9)); if (e < .55 || !g) return; M.compose(P.set(w.x, this.zat(w.x, w.y, w.h) + up, -w.y), Q.setFromAxisAngle(U, w.h + Math.PI / 2), S.setScalar(w.sz)); F.put(g, M, pose, t, w.c, um, w.wear, e < (F.mobile ? 11 : 17)); };
    for (let j = L.length; j--;) {
      const w = L[j]; let r = this.net.roads[w.i], p = r[0], a = w.k, l = Math.hypot(p[a + 2] - p[a], p[a + 3] - p[a + 1]) || .1; w.t += w.dir * w.v * dt / l;
      if (w.t > 1 || w.t < 0) { const f = w.dir > 0; w.k += f ? 2 : -2; w.t = f ? 0 : 1; if (w.k < 0 || w.k > p.length - 4) { const e = f ? p.length - 2 : 0, o = (this.ends.get(this.K(p[e], p[e + 1])) || []).filter(q => q != w.i); if (o.length) { const z = this.net.roads[w.i = o[Math.random() * o.length | 0]][0], st = Math.hypot(z[0] - p[e], z[1] - p[e + 1]) < 2; const od = w.dir; w.dir = st ? 1 : -1; w.s *= od * w.dir; w.k = st ? 0 : z.length - 4; w.t = st ? 0 : 1; } else { w.dir *= -1; w.k = f ? p.length - 4 : 0; w.t = f ? 1 : 0; } } r = this.net.roads[w.i]; p = r[0]; a = w.k; l = Math.hypot(p[a + 2] - p[a], p[a + 3] - p[a + 1]) || .1; }
      const h = Math.atan2(p[a + 3] - p[a + 1], p[a + 2] - p[a]), of = w.s * (r[1] == 9 ? 1 + w.o * 2.8 : streetHalf(r) + .5 + w.o * 1.2), tx = p[a] + (p[a + 2] - p[a]) * w.t - Math.sin(h) * of, ty = p[a + 1] + (p[a + 3] - p[a + 1]) * w.t + Math.cos(h) * of;
      if (w.h == null) { w.x = tx; w.y = ty; w.h = w.dir > 0 ? h : h + Math.PI; } const dx = tx - w.x, dy = ty - w.y, dd = Math.hypot(dx, dy), mv = Math.min(dd, w.v * 1.5 * dt); if (dd > .001) { w.x += dx / dd * mv; w.y += dy / dd * mv; } if (dd > .02) { const g = Math.atan2(dy, dx), q = Math.atan2(Math.sin(g - w.h), Math.cos(g - w.h)); w.h += q * Math.min(1, dt * 5); }
      const g = F.get(w.f), sp = g ? g.speed * w.sz * 1.2 : 1.4, D = Math.hypot(w.x - x, w.y - y); w.ph += dt * w.v / sp; if (D > R * 1.15 || L.length > want + 6 && D > R * .6) { L[j] = L[L.length - 1]; L.pop(); continue; }
      const um = this.rain && w.um; { const u = r[1] == 9 ? .1 : r[1] > 7 ? .13 : .27; draw(w, g, um ? POSE.walkHold : w.po ? POSE.walkCall : POSE.walk, w.ph, um, u); if (w.dog && !um && g && D < 90) this.dogs.put(w, this.zat(w.x, w.y, w.h) + u); }
    }
    for (const w of this.still || []) {
      if (w.path) { const [a, b, c, d] = w.path, l = Math.hypot(c - a, d - b), u = (this.T * w.v + w.c * 7) % (2 * l), k = u > l ? 2 - u / l : u / l, g = F.get(w.f), um = this.rain && w.um; w.x = a + (c - a) * k; w.y = b + (d - b) * k; w.h = Math.atan2(d - b, c - a) + (u > l ? Math.PI : 0); draw(w, g, um ? POSE.walkHold : w.po ? POSE.walkCall : POSE.walk, u / (g ? g.speed * w.sz * 1.2 : 1), um, .06); continue; }
      const um = this.rain && w.um && w.pose != POSE.listen && w.pose != POSE.talk; draw(w, w.kid ? F.kid(w.f) || F.get(w.f) : F.get(w.f), um ? POSE.hold : w.pose, this.T + w.c, um, w.flat ? .06 : .1); }
    F.end(); this.dogs.end();
  }
}
