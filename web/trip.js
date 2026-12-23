// Spojení MHD odkud kam podle jízdního řádu: nejdřívější příjezd, nejvýš dva přestupy, krátké přechody pěšky.
export class Trips {
  constructor(mhd) {
    this.mhd = mhd; this.N = [...mhd.names.values()]; this.ix = new Map(this.N.map((s, i) => [s.n, i])); this.cache = new Map();
    // přestup pěšky mezi zastávkami do 350 m
    this.foot = this.N.map((a, i) => this.N.map((b, j) => [j, Math.hypot(a.x - b.x, a.y - b.y)]).filter(([j, d]) => j != i && d < 350).map(([j, d]) => [j, Math.ceil(d * 1.3 / 75) + 1]));
  }
  // všechny jízdy mezi sousedními zastávkami za den, seřazené podle odjezdu
  day(i) {
    if (!this.cache.has(i)) { if (this.cache.size > 3) this.cache.clear(); const o = []; this.mhd.trips(i).forEach((t, k) => { const S = t.l.stops; for (let q = 0; q + 1 < S.length; q++) o.push([t.m + t.tm[q], t.m + t.tm[q + 1], this.ix.get(S[q][0]), this.ix.get(S[q + 1][0]), t, q]); }); o.sort((a, b) => a[0] - b[0] || a[1] - b[1]); this.cache.set(i, o); }
    return this.cache.get(i);
  }
  // nejdřívější příjezd při odchodu v minutě m; vrací jízdy a přechody
  scan(C, a, b, m) {
    const n = this.N.length, R = 3, arr = Array.from({length: R + 1}, () => new Float64Array(n).fill(1e9)), from = Array.from({length: R + 1}, () => new Array(n).fill(null)), on = Array.from({length: R + 1}, () => new Map()); arr[0][a] = m; for (const [j, w] of this.foot[a]) { arr[0][j] = m + w; from[0][j] = {walk: w, a, b: j}; }
    let best = 1e9; let i = 0, z = C.length; while (i < z) { const q = i + z >> 1; C[q][0] < m ? i = q + 1 : z = q; }
    for (; i < C.length; i++) { const c = C[i]; if (c[0] >= best || c[0] > m + 200) break; for (let r = 1; r <= R; r++) { let s = on[r].get(c[4]); if (s == null && arr[r - 1][c[2]] + (r > 1 ? 1 : 0) <= c[0]) { s = c[5]; on[r].set(c[4], s); } if (s == null || c[1] >= arr[r][c[3]]) continue; arr[r][c[3]] = c[1]; from[r][c[3]] = {t: c[4], i: s, j: c[5] + 1, a: this.ix.get(c[4].l.stops[s][0]), b: c[3]}; if (c[3] == b) best = Math.min(best, c[1] + (0)); for (const [j, w] of this.foot[c[3]]) if (c[1] + w < arr[r][j]) { arr[r][j] = c[1] + w; from[r][j] = {walk: w, a: c[3], b: j, r}; if (j == b) best = Math.min(best, c[1] + w); } } }
    let r = -1; for (let k = 0; k <= R; k++) if (arr[k][b] < 1e9 && (r < 0 || arr[k][b] < arr[r][b] - 2)) r = k; if (r < 0) return null;
    const legs = []; let x = b, end = arr[r][b]; while (x != a || r > 0) { const f = from[r][x]; if (!f) break; legs.unshift(f); x = f.a; if (f.t) r--; else if (r == 0) break; } return {legs, end};
  }
  find(a, b, p, n = 4) {
    const A = this.ix.get(a), B = this.ix.get(b), C = this.day(this.mhd.index(p)), out = []; let m = p.s / 60; const seen = new Set(); if (A == B) return out;
    for (let k = 0; k < 12 && out.length < n; k++) {
      const r = this.scan(C, A, B, m); if (!r) break; const first = r.legs.findIndex(l => l.t); if (first < 0) { if (!out.length) out.push({legs: r.legs, dep: m, end: r.end}); break; }
      // odchod se posune na poslední chvíli, aby se nečekalo zbytečně
      const L = r.legs[first], dep = L.t.m + L.t.tm[L.i] - (first ? r.legs[0].walk : 0), key = r.legs.map(l => l.t ? l.t.li + '-' + l.t.m : 'w').join(); if (!seen.has(key)) { seen.add(key); const q = out[out.length - 1]; const it = {legs: r.legs, dep, end: r.end}; if (q && q.end >= it.end) out.pop(); out.push(it); } m = Math.floor(dep) + 1;
    }
    return out;
  }
}
