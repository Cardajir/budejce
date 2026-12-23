// Městská doprava podle jízdního řádu (CIS JŘ): kdo právě jede, kde je a kdy odjede z nástupiště.
import {busType, BUS} from './vehicles.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;

export class Mhd {
  constructor(M) {
    this.M = M; this.t0 = Date.parse(M.start); this.day = new Map(); this.shift = new Map();
    this.lines = M.lines.map(l => {
      // jízdní řád píše obec a zastávku bez mezery: „Homole,Nové Homole“
      const sp = n => n.replace(/,(?=\S)/g, ', '); l.to = sp(l.to); for (const q of l.stops) q[0] = sp(q[0]);
      const c = []; for (let i = 0; i < l.path.length; i += 2) c.push([l.path[i], l.path[i + 1]]);
      const s = [0]; for (let i = 1; i < c.length; i++) s.push(s[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
      // trasa vede osou ulice, vůz jede v pravém pruhu
      const p = c.map((q, i) => {
        let a = i, b = i; while (a > 0 && s[i] - s[a] < 3) a--; while (b < c.length - 1 && s[b] - s[i] < 3) b++;
        const dx = c[b][0] - c[a][0], dy = c[b][1] - c[a][1], L = Math.hypot(dx, dy) || 1, w = parseInt(l.side[i], 36) * .2; return [q[0] + dy / L * w, q[1] - dx / L * w];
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
  at(l, d) { const s = l.s; d = clamp(d, 0, l.len); let a = 0, b = s.length - 1; while (b - a > 1) { const m = a + b >> 1; s[m] <= d ? a = m : b = m; } const t = (d - s[a]) / ((s[b] - s[a]) || 1), p = l.p[a], q = l.p[b] || p; return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; }
  // spoje na cestě v daném okamžiku; mezi zastávkami se vůz rozjede a zase zabrzdí
  live(p, dt = 0) {
    const o = [];
    for (const [add, ds] of [[0, 0], [-1, 86400]]) for (const t of this.trips(this.index(p, add))) {
      const e = p.s + ds - t.m * 60, tm = t.tm, z = tm.length - 1; if (e < tm[0] * 60 - 20 || e > tm[z] * 60 + 25) continue;
      const S = t.l.stops; let k = 0; while (k < z - 1 && e >= tm[k + 1] * 60) k++;
      const A = S[k], Z = S[k + 1], span = Math.max(20, (tm[k + 1] - tm[k]) * 60), t0 = tm[k] * 60 + (k ? Math.min(18, span * .25) : 0), T = tm[k] * 60 + span - t0, x = clamp((e - t0) / T, 0, 1), r = .12;
      const g = clamp(x < r ? x * x / (2 * r) / (1 - r) : x > 1 - r ? 1 - (1 - x) ** 2 / (2 * r) / (1 - r) : (x - r / 2) / (1 - r), 0, 1), sp = (Z[1] - A[1]) / T / (1 - r) * Math.min(1, x / r, (1 - x) / r);
      const ty = busType(t.l.line, t.l.kind, t.li * 31 + (t.m / 7 | 0) * 17);
      o.push({id: t.li + '-' + t.m + '-' + add, l: t.l, tm, m: t.m, ty, len: BUS[ty].L, d: lerp(A[1], Z[1], g), next: x <= 0 ? k : k + 1, stand: x <= 0 || x >= 1, v: Math.max(0, sp), brake: x <= 0 || x > 1 - r ? 1 : 0, k: x < .5 ? A[2] : Z[2], q: x <= 0 ? e - tm[k] * 60 + 30 : x >= 1 ? e - tm[k + 1] * 60 : x > .5 ? (x - 1) * T : -1e3});
    }
    // víc vozů u jednoho nástupiště se seřadí za sebe
    const at = new Map(), keep = new Set(); for (const b of o) if (b.q > -14) (at.get(b.k) || at.set(b.k, []).get(b.k)).push(b);
    for (const l of at.values()) { l.sort((a, b) => b.q - a.q || (a.id < b.id ? 1 : -1)); let u = 0; for (const b of l) { b.want = Math.min(u, 40); u += b.len + 1.6; } }
    for (const b of o) { const c = this.shift.get(b.id) ?? b.want ?? 0, w = b.want ?? 0, s = c + clamp(w - c, -dt * 5, dt * 5); keep.add(b.id); this.shift.set(b.id, s); b.d = Math.max(b.d - s, 0); }
    for (const k of this.shift.keys()) if (!keep.has(k)) this.shift.delete(k);
    return o;
  }
  // odjezdy z vybraných nástupišť: [minuta dne, linka, nástupiště, spoj]
  next(ks, p, n = 8) {
    const m = p.s / 60, o = [], K = new Set(ks);
    for (const [a, da] of [[-1, -1440], [0, 0], [1, 1440]]) for (const t of this.trips(this.index(p, a))) { const S = t.l.stops; for (let i = 0; i < S.length - 1; i++) if (K.has(S[i][2])) { const z = t.m + t.tm[i] + da; if (z >= m - .3 && z < m + 600) o.push([z, t.l, S[i][2], t.li + '-' + t.m + '-' + a]); } }
    return o.sort((a, b) => a[0] - b[0]).slice(0, n);
  }
}
