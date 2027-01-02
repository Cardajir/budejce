// Městská doprava podle jízdního řádu (CIS JŘ): kdo právě jede, kde je a kdy odjede z nástupiště.
import {LANE} from './lanes.js';
import {busType, BUS} from './vehicles.js';
import {overlap, shift} from './traffic.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;

const NOSE = 1.2;   // předek vozu stojí kousek za označníkem

// jeden vůz na trase: F je poloha předku v metrech od začátku trasy
class Bus {
  constructor(M, q, F) {
    Object.assign(this, {M, id: q.id, l: q.l, tm: q.tm, m: q.m, ty: q.ty, len: q.len, F, F0: q.F, v0: q.v, v: q.v, over: q.over, go: q.go, brake: 0, end: 0, rest: 0, by: null, lat: 0, lt: 0, jam: 0, op: 0}); this.pr = -parseInt(q.id) - q.m * 1e-4;
    const t = BUS[q.ty], j = t.joint; this.boxes = (j ? [j[0], t.L - j[1]] : [t.L]).map(l => ({x: 0, y: 0, h: 0, l, w: 2.5, o: this})); this.box = this.boxes[0]; this.S = q.l.stops.map((s, i) => Math.min(q.l.len, Math.max(s[1] + NOSE, q.len)));
    this.k = this.S.findIndex(s => s > F + 3); if (this.k < 0) this.k = this.S.length - 1; this.at = x => { const F = Math.min(this.F + x, this.l.len), q = this.M.body(this.l, this.ty, F)[0], r = this.F + x - F, y = shift(this, x), c = Math.cos(q[2]), s = Math.sin(q[2]); return [q[0] + c * r + s * y, q[1] + s * r - c * y, q[2]]; }; this.sync();
  }
  sync() {
    this.parts = this.place(); this.parts.forEach((q, i) => { const b = this.boxes[i]; b.x = q[0]; b.y = q[1]; b.h = q[2]; }); [this.x, this.y, this.h] = this.parts[0];
    this.d = this.F - NOSE; const S = this.S, n = S.findIndex(s => s > this.F + 2.5); this.stand = this.v < .3 && S.some(s => s - this.F < 40 && this.F - s < 3); this.next = n < 0 ? S.length - 1 : this.stand && n && Math.abs(S[n - 1] - this.F) < 3 ? n - 1 : n; this.late = Math.max(0, this.F0 - this.F) / 8;
  }
  // poloha pro kreslení, k od 0 do 1 mezi posledními dvěma kroky
  draw(k) { const F = this.F, y = this.lat; this.F = lerp(this.F1 ?? F, F, k); this.lat = lerp(this.lat1 ?? y, y, k); const o = this.place(); this.F = F; this.lat = y; [this.x, this.y, this.h] = o[0]; return this.last = o; }
  place() { const o = this.M.body(this.l, this.ty, this.F); if (this.lat) for (const q of o) { q[0] += Math.sin(q[2]) * this.lat; q[1] -= Math.cos(q[2]) * this.lat; } if (this.sk && !o[1]) o[0][2] -= this.sk; return o; }
  // dráha vozu od zádi po 60 m dopředu, f je vzdálenost od předku
  trace() { const o = []; for (let f = -this.len; f <= 60; f += 3) { const F = this.F + f; if (F < 0 || F > this.l.len) continue; const a = this.M.at(this.l, F - 1.5), b = this.M.at(this.l, F + 1.5), h = Math.atan2(b[1] - a[1], b[0] - a[0]); o.push({x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, h, l: 3.4, w: 2.6, f}); } return o; }
  move(dt, gap, vb, hits) {
    this.F1 = this.F; this.lat1 = this.lat;
    // dojíždí na místo podle řádu; zastávku nevynechá, ani když jede pozdě
    let e = this.F0 - this.F; const s = this.S[this.k], last = this.k == this.S.length - 1; if (this.F > s - 40 && this.v < .3) this.rest += dt;
    if (this.rest > 6 && this.F0 > s + .5 && !last) { this.k++; this.rest = 0; } if (this.F0 > s) e = s - this.F;
    const w = Math.min(Math.max(this.v0 * 1.35, 9), Math.max(this.v0, 14.5), e > 0 ? Math.min(this.v0 + e * .3, Math.sqrt(2.4 * e)) : 0); let a = clamp((w - this.v) / Math.max(dt, .4), -2.2, 1.3);
    // dveře se otevřou, až vůz stojí u zastávky, a dokud se nezavřou, nerozjede se
    const at = this.v < .05 && this.S.some(q => Math.abs(q - this.F) < 2.5) && (Math.abs(this.S[this.k] - this.F) < 2.5 || this.F0 - this.F < .5); this.op = clamp(this.op + (at ? dt : -dt) / 1.4, 0, 1); if (this.op > .02) a = Math.min(a, 0);
    if (gap < 900) { const S = 1.8 + Math.max(0, this.v * .9 + this.v * (this.v - vb) / 4), f = 1.4 * (1 - (S / Math.max(.3, gap)) ** 2); a = Math.max(-8, Math.min(a, f)); }
    this.v = Math.max(0, this.v + a * dt); if (this.v * dt > gap - .5) this.v = Math.max(0, (gap - .5) / dt); this.brake += ((a < -.5 || this.v < .3 ? 1 : 0) - this.brake) * Math.min(1, dt * 8);
    // nikdy do cizího obrysu; když se dva vozy potkají příliš těsně, posune se pomalu ke kraji
    const F = this.F, y = this.lat, was = this.boxes.map(hits), bad = () => { this.sync(); for (let i = 0; i < this.boxes.length; i++) { const h = hits(this.boxes[i], this.lat > y); if (h && (h !== was[i] || h.o.rider)) return h; } return null; };
    this.F = Math.min(F + this.v * dt, this.l.len); this.lat = shift(this, this.v * dt); const sk = this.sk || 0; if (this.sr || sk) this.sk = Math.abs(sk) < .002 && this.lat == y ? 0 : sk + ((this.sr && this.v > .3 ? Math.atan((this.lat - y) / (this.v * dt)) : 0) - sk) * Math.min(1, dt * this.v * .4); const h = bad();
    if (h || this.jam > 1.5 && this.by && this.v < .05) { this.F = F; this.lat = y; this.sk = sk; if (h) { this.v = 0; this.by = h.o; } if (Math.cos((h || this.by).h - this.h) < .3 && y < 1.6) { this.lat = this.lt = Math.min(1.6, y + .35 * dt); if (bad()) this.lat = y; } }
    const E = this.S[this.S.length - 1]; if (E - this.F < (this.by ? 45 : 2) && this.v < .3) this.end += dt; this.jam = this.v < .2 && this.by && !this.stand ? this.jam + dt : 0; this.sync();
  }
}

export class Mhd {
  constructor(M, odd = () => false) {   // odd: ulice s lichým počtem pruhů, viz lanes.js
    this.M = M; this.t0 = Date.parse(M.start); this.day = new Map(); this.run = new Map();
    this.lines = M.lines.map(l => {
      // jízdní řád píše obec a zastávku bez mezery: „Homole,Nové Homole“
      const sp = n => n.replace(/,(?=\S)/g, ', '); l.to = sp(l.to); for (const q of l.stops) q[0] = sp(q[0]);
      const c = []; for (let i = 0; i < l.path.length; i += 2) c.push([l.path[i], l.path[i + 1]]);
      const s = [0]; for (let i = 1; i < c.length; i++) s.push(s[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
      // trasa vede osou ulice, vůz jede v pravém pruhu
      const p = c.map((q, i) => {
        let a = i, b = i; while (a > 0 && s[i] - s[a] < 3) a--; while (b < c.length - 1 && s[b] - s[i] < 3) b++;
        const dx = c[b][0] - c[a][0], dy = c[b][1] - c[a][1], L = Math.hypot(dx, dy) || 1, w = parseInt(l.side[i], 36) * .2 + (odd(q[0], q[1]) ? LANE / 2 : 0); return [q[0] + dy / L * w, q[1] - dx / L * w];
      });
      return {...l, p, s, len: s[s.length - 1]};
    });
    // nástupiště: název z jízdního řádu, linky a konečné, kam se odsud jede
    this.plat = M.platforms.map(([n, x, y, h, d, f, ref], i) => ({i, n, x, y, h, d, f, ref, lines: new Map(), to: new Map()}));
    for (const l of this.lines) l.stops.forEach(([n, , k], i) => {
      const q = this.plat[k]; q.n = n; if (i == l.stops.length - 1) return; const w = l.trips.length;
      q.lines.set(l.line, l.kind); q.to.set(l.to, (q.to.get(l.to) || 0) + w);
    });
    this.names = new Map();
    for (const q of this.plat) { const e = this.names.get(q.n) || this.names.set(q.n, {n: q.n, x: 0, y: 0, p: []}).get(q.n); e.p.push(q); q.dir = [...q.to].sort((a, b) => b[1] - a[1]).slice(0, 2).map(t => t[0].replace(/^(Litvínovice|Hrdějovice), /, '')).join(' / '); }
    for (const e of this.names.values()) { e.x = e.p.reduce((a, q) => a + q.x, 0) / e.p.length; e.y = e.p.reduce((a, q) => a + q.y, 0) / e.p.length; }
  }
  runs(s, i) { return parseInt(this.M.services[s][i >> 2], 16) >> (i & 3) & 1; }
  // jízdní řád sahá do konce roku 2027, mimo něj se použije stejný den v týdnu
  index(p, add = 0) { let i = Math.round((Date.UTC(p.y, p.m - 1, p.d) - this.t0) / 864e5) + add; const n = this.M.services[0].length * 4 - 3; while (i < 0) i += 7; while (i > n) i -= 7; return i; }
  trips(i) {
    if (!this.day.has(i)) { if (this.day.size > 6) this.day.clear(); const o = []; this.lines.forEach((l, li) => { for (const [m, f, s] of l.trips) if (this.runs(s, i)) o.push({l, li, m, tm: l.off[f]}); }); this.day.set(i, o); }
    return this.day.get(i);
  }
  at(l, d) { const s = l.s; d = clamp(d, 0, l.len); let a = l.sg || 0, b = s.length - 1; if (!(s[a] <= d && d < s[a + 1])) { a = 0; while (b - a > 1) { const m = a + b >> 1; s[m] <= d ? a = m : b = m; } l.sg = a; } else b = a + 1; const t = (d - s[a]) / ((s[b] - s[a]) || 1), p = l.p[a], q = l.p[b] || p; return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; }
  // obrysy vozu s předkem F metrů od začátku trasy: jeden nebo dva články [x, y, směr], kola sledují trasu
  body(l, ty, F) {
    const t = BUS[ty], j = t.joint, a = x => this.at(l, F - x), dir = (q, w) => Math.atan2(q[1] - w[1], q[0] - w[0]), on = (o, h, d) => [o[0] - Math.cos(h) * d, o[1] - Math.sin(h) * d, h];
    const A = a(t.ax[0]), h = dir(A, a(t.ax[1])), l0 = j ? j[0] : t.L, o = [on(A, h, l0 / 2 - t.ax[0])]; if (!j) return o;
    const m = (j[0] + j[1]) / 2, J = on(A, h, m - t.ax[0]), g0 = dir(J, a(t.ax[2])), g = h + clamp(Math.atan2(Math.sin(g0 - h), Math.cos(g0 - h)), -.85, .85); o.push(on(J, g, (j[1] + t.L) / 2 - m)); return o;
  }
  // spoje na cestě podle řádu; mezi zastávkami se vůz rozjede a zase zabrzdí
  plan(p) {
    // celý den se projde jednou za minutu, mezitím stačí spoje, které mohou být právě na cestě
    const o = [], key = p.y * 1e4 + p.m * 100 + p.d, u = p.s / 60 | 0; if (this.pk != key || this.pu != u) { this.pk = key; this.pu = u; this.pt = []; for (const [add, ds] of [[0, 0], [-1, 86400]]) for (const t of this.trips(this.index(p, add))) { const e = u * 60 + ds - t.m * 60; if (e > t.tm[0] * 60 - 81 && e < t.tm[t.tm.length - 1] * 60 + 266) this.pt.push([add, ds, t]); } }
    for (const [add, ds, t] of this.pt) {
      const e = p.s + ds - t.m * 60, tm = t.tm, z = tm.length - 1, id = t.li + '-' + t.m + '-' + add, late = this.run.has(id) ? 240 : 0; if (e < tm[0] * 60 - 20 || e > tm[z] * 60 + 25 + late) continue;
      const S = t.l.stops; let k = 0; while (k < z - 1 && e >= tm[k + 1] * 60) k++;
      const A = S[k], Z = S[k + 1], span = Math.max(20, (tm[k + 1] - tm[k]) * 60), t0 = tm[k] * 60 + (k ? Math.min(18, span * .25) : 0), T = tm[k] * 60 + span - t0, x = clamp((e - t0) / T, 0, 1), r = .12;
      const g = clamp(x < r ? x * x / (2 * r) / (1 - r) : x > 1 - r ? 1 - (1 - x) ** 2 / (2 * r) / (1 - r) : (x - r / 2) / (1 - r), 0, 1), sp = (Z[1] - A[1]) / T / (1 - r) * Math.min(1, x / r, (1 - x) / r);
      const ty = busType(t.l.line, t.l.kind, t.li * 31 + (t.m / 7 | 0) * 17), L = BUS[ty].L;
      o.push({id, l: t.l, tm, m: t.m, ty, len: L, F: Math.min(t.l.len, Math.max(lerp(A[1], Z[1], g) + NOSE, L)), v: Math.max(0, sp), over: e - tm[z] * 60, go: e - tm[0] * 60});
    }
    return o;
  }
  // Vozy, které jsou právě vidět. Řád určuje, kde má vůz být; skutečná poloha k němu dojíždí a nikdy nevjede do jiného vozidla.
  live(p, dt = 0) {
    const jump = this.last == null || Math.abs(p.s - this.last - dt) > 1 || dt > 5.2 || p.d != this.ld; this.last = p.s; this.ld = p.d; if (jump) this.run.clear();
    const o = [], keep = new Set(), wait = [];
    for (const q of this.plan(p)) { keep.add(q.id); const b = this.run.get(q.id); if (b) { b.F0 = q.F; b.v0 = q.v; b.over = q.over; b.go = q.go; } else wait.push(q); }
    for (const [id, b] of this.run) if (!keep.has(id) || b.jam > 25 && this.tr?.loop(b) || b.over > 0 && b.end > (b.over > 25 ? 0 : 9)) { this.run.delete(id); if (b.jam > 25) this.moved = (this.moved || 0) + 1; } else o.push(b);
    // nový vůz se objeví, jen když má místo; po skoku v čase se zařadí za ty, co už stojí
    wait.sort((a, b) => b.go - a.go || (a.id < b.id ? -1 : 1)); const cars = this.tr && !jump;
    for (const q of wait) { if (q.over > 5) continue; if (this.tr && !q.l.fit) this.tr.fit(q.l); for (let F = q.F; F >= Math.max(q.len, q.F - 70); F -= 1.5) { const b = new Bus(this, q, F); if (b.boxes.some(a => o.some(c => Math.abs(c.x - a.x) + Math.abs(c.y - a.y) < 45 && c.boxes.some(d => overlap({...a, l: a.l + 2}, d, d.x - a.x, d.y - a.y))))) { if (!jump && q.go > 30) continue; if (jump) continue; break; } if (cars && b.boxes.some(a => this.tr.hits(a, b)) && q.go < 15) break; this.run.set(q.id, b); o.push(b); this.tr?.clear(b.boxes); break; } }
    for (const b of o) b.sync(); return o;
  }
  // jezdí tudy některá linka? (pro zaparkovaná auta)
  onRoute(b) {
    if (!this.net) { this.net = new Map(); const seen = new Set(), done = new Set(); for (const l of this.lines) { const P = l.p, K = P.map((p, i) => i ? [P[i - 1][0], P[i - 1][1], p[0], p[1]].join() : ''), was = K.map(k => done.has(k)); for (const k of K) done.add(k); for (let d = 0; d < l.len; d += 3) { const a = this.at(l, d); if (was[l.sg + 1] && was[l.sg + 2] !== false) continue; /* stejný úsek už prošla jiná linka */const q = this.at(l, d + 2), h = Math.atan2(q[1] - a[1], q[0] - a[0]), u = Math.round(a[0]) * 2e4 + Math.round(a[1]) + Math.round(h * 4) * 1e-2; if (seen.has(u)) continue; seen.add(u); const k = Math.floor(a[0] / 16) * 8192 + Math.floor(a[1] / 16); (this.net.get(k) || this.net.set(k, []).get(k)).push(a[0], a[1], h); } } for (const [k, v] of this.net) this.net.set(k, v.slice()); }
    const i = Math.floor(b.x / 16), j = Math.floor(b.y / 16); for (let u = i - 1; u < i + 2; u++) for (let v = j - 1; v < j + 2; v++) { const n = this.net.get(u * 8192 + v) || []; for (let i = 0; i < n.length; i += 3) if (Math.abs(n[i] - b.x) + Math.abs(n[i + 1] - b.y) < 9 && overlap({x: n[i], y: n[i + 1], h: n[i + 2], l: 5, w: 2.8}, b, b.x - n[i], b.y - n[i + 1])) return true; } return false;
  }
  // odjezdy z vybraných nástupišť: [minuta dne, linka, nástupiště, spoj]
  next(ks, p, n = 8) {
    const m = p.s / 60, o = [], K = new Set(ks);
    for (const [a, da] of [[-1, -1440], [0, 0], [1, 1440]]) for (const t of this.trips(this.index(p, a))) { const S = t.l.stops; for (let i = 0; i < S.length - 1; i++) if (K.has(S[i][2])) { const z = t.m + t.tm[i] + da; if (z >= m - .3 && z < m + 600) o.push([z, t.l, S[i][2], t.li + '-' + t.m + '-' + a]); } }
    return o.sort((a, b) => a[0] - b[0]).slice(0, n);
  }
}
