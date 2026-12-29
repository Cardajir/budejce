// Střechy obyčejných domů: hřebeny, nároží, úžlabí a okraje najde z trojúhelníků střechy, podle nich staví komíny,
// hřebenáče, lemování, vikýře, střešní okna, lávky, zábrany a antény. Tvar střechy je z měření ČÚZK, vybavení je odhad.
const hyp = Math.hypot, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rnd = (s, k) => { const v = Math.sin(s * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

export class Roofs {
  constructor(b, VI, FI) {
    Object.assign(this, {b, VI}); const N = b.st.length; this.o = new Uint32Array(N); let n = 0;   // po stavbě domů se b.ri uvolní, šikmým střechám zůstane kopie
    for (const w of [0, 1]) { n = 0; for (let i = 0; i < N; i++) { if (b.st[i] & 16) continue; const a = FI[i] * 3, m = b.nf[i] * 3; if (w) this.t.set(b.ri.subarray(a, a + m), n); else this.o[i] = n; n += m; } if (!w) this.t = new Uint16Array(n); }
  }
  // roviny a hrany střechy v metrech od středu domu; druh hrany: 1 hřeben nebo nároží, 2 úžlabí, 3 šikmý okraj, 0 okap
  shape(i) {
    const {b, t} = this, V = this.VI[i] * 3, nv = b.nv[i], P = [], id = new Map(), at = []; for (let k = 0; k < nv; k++) { const x = b.rv[V + k * 3], y = b.rv[V + k * 3 + 1], z = b.rv[V + k * 3 + 2], s = x + ',' + y + ',' + z; if (!id.has(s)) id.set(s, k); at.push(id.get(s)); P.push([x / 100, y / 100, z / 100]); }
    const E = new Map(), F = []; for (let f = 0; f < b.nf[i]; f++) {
      const q = [0, 1, 2].map(k => at[t[this.o[i] + f * 3 + k]]); if (q[0] == q[1] || q[1] == q[2] || q[0] == q[2]) continue; const [A, B, C] = q.map(k => P[k]), ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2]; let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = hyp(...n); if (l < .02) continue; n = n.map(v => v / l);
      const j = F.length; F.push({q, n}); for (let k = 0; k < 3; k++) { const a = q[k], c = q[(k + 1) % 3], s = a < c ? a * 65536 + c : c * 65536 + a; (E.get(s) || E.set(s, []).get(s)).push([j, a, c, q[(k + 2) % 3]]); }
    }
    const L = []; for (const e of E.values()) { const [f, a, c, o] = e[0], A = P[a], B = P[c], n = F[f].n, l = hyp(B[0] - A[0], B[1] - A[1]); if (l < .3) continue; let k = -1, m = null;
      if (e.length > 1) { m = F[e[1][0]].n; if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] > .985) continue; const O = P[e[1][3]]; k = n[0] * (O[0] - A[0]) + n[1] * (O[1] - A[1]) + n[2] * (O[2] - A[2]) < 0 ? 1 : 2; } else k = A[2] + B[2] > .3 ? 3 : 0;
      L.push({k, A, B, l, n, m}); }
    return {P, F, L, h: P.reduce((s, p) => Math.max(s, p[2]), 0)};
  }
  // komíny: poloha, směr a rozměry, pata a hlava nad okapem; u stejného domu vždy stejně
  flues(i, S) {
    const b = this.b, st = b.st[i] & 15, orn = st == 1 || st == 8, sd = b.seed[i]; if (b.st[i] & 16 || !(st < 2 || orn || st == 9) || b.nv[i] < 6) return []; S ??= this.shape(i); if (S.h < 1.2) return [];
    const R = S.L.filter(e => e.k == 1 && Math.abs(e.A[2] - e.B[2]) < .15 && e.l > 1.6 && e.A[2] > S.h * .55 && e.n[2] < .98).sort((p, q) => q.l - p.l), out = [], tot = R.reduce((s, e) => s + e.l, 0);
    const big = orn ? rnd(sd, 1) : rnd(sd, 1) * .4, add = (x, y, z, dx, dy, off, s, k) => { const r = rnd(sd, k + 9), w = orn ? [.3, .42, .62, .9][Math.floor((r * .55 + big * .45) * 4)] : r < .7 ? .27 : .4, d = orn ? .29 : .24, a = Math.atan2(dy, dx) + (rnd(sd, 3) < .5 ? Math.PI / 2 : 0); out.push([x - dy * off, y + dx * off, w, d, z - Math.abs(off) * s - .55 - Math.max(w, d) * s, z + .55 + rnd(sd, k + 5) * .5 + (orn ? .25 : 0), a]); };
    if (!R.length) { const p = S.P.reduce((m, q) => q[2] > m[2] ? q : m); add(p[0], p[1], p[2], 1, 0, 0, .5, 0); return out; }
    const n = orn ? clamp(Math.round(tot / 8.5 + rnd(sd, 2) * .8), 1, 5) : tot > 9 && sd % 3 == 0 ? 2 : 1;
    for (let k = 0; k < n; k++) { let u = (k + .22 + rnd(sd, k + 20) * .5) / n * tot, e = R[0]; for (const q of R) { e = q; if (u < q.l) break; u -= q.l; } u = clamp(u, .5, e.l - .5); const dx = (e.B[0] - e.A[0]) / e.l, dy = (e.B[1] - e.A[1]) / e.l, s = Math.min(1.3, hyp(e.n[0], e.n[1]) / e.n[2]); add(e.A[0] + dx * u, e.A[1] + dy * u, e.A[2], dx, dy, rnd(sd, k + 30) < .45 ? 0 : (rnd(sd, k + 31) - .5) * 2.6, s, k); }
    return out;
  }
  // podrobnosti u kamery; Q: quad a tri ze stavby domu, barvy a poloha
  dress(i, {quad, tri, cx, cy, top, rc, s8, st, tile, far, mobile, trim, gaps = [], mans}) {
    const S = this.shape(i), {b} = this, orn = st == 1 || st == 8, sd = b.seed[i]; if (S.h < .5) return; const X = (p, dx = 0, dy = 0, dz = 0) => [cx + p[0] + dx, top + p[2] + dz, -(cy + p[1] + dy)], up = n => [n[0], n[2], -n[1]];
    const zi = [[.26, .27, .275], [.31, .325, .33], [.19, .15, .115], [.2, .105, .08]][s8 % 4], tone = .72 + rnd(sd, 40) * .42, cap = (tile ? rc : rc.map(v => v * .9 + .015)).map(v => Math.min(.7, v * (tile ? tone : 1)));
    for (const e of S.L) {
      if (!e.k || mobile && (e.k > 1 || e.l < 1.5)) continue; const {A, B, n, m} = e, L = hyp(e.l, B[2] - A[2]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L, (B[2] - A[2]) / L];
      // směr v rovině střechy kolmo od hrany dovnitř trojúhelníku (trojúhelník leží vlevo od A → B)
      const into = (n, s) => [(n[1] * d[2] - n[2] * d[1]) * s, (n[2] * d[0] - n[0] * d[2]) * s, (n[0] * d[1] - n[1] * d[0]) * s];
      if (e.k < 3) { const r = e.k == 1, w = r ? (tile ? .15 : .1) : .17, z0 = r ? (tile ? .085 : .06) : .02, z1 = r ? .03 : .03, c = r ? cap : zi.map(v => v * .75), lk = Math.ceil(L / 25); for (const [N, s] of [[n, 1], [m, -1]]) { const t = into(N, s), o = t.map((v, k) => v * w + N[k] * z1), a = [...c, 0], q = [...c, L / lk]; const p = [X(A, ...o), X(B, ...o), X(B, 0, 0, z0), X(A, 0, 0, z0)], C = r && tile ? [a, q, q, a] : c; quad(...p, up([N[0] + t[0] * (r ? .5 : 0), N[1] + t[1] * (r ? .5 : 0), N[2] + t[2] * (r ? .5 : 0)]), C, r ? tile ? 5 : 3 : 1); } }
      else if (orn || b.nv[i] != 6) { const t = into(n, 1), o = t.map((v, k) => v * .15 + n[k] * .055), g = t.map((v, k) => -v * .05 + n[k] * .055), c = tile && s8 % 5 < 2 ? cap : zi; quad(X(A, ...g), X(B, ...g), X(B, ...o), X(A, ...o), up(n), c, c === cap ? 3 : 1); const h = v => [v[0], v[1], v[2] - .2]; quad(X(A, ...h(g)), X(B, ...h(g)), X(B, ...g), X(A, ...g), [-t[0], 0, t[1]], c, 1); }
    }
    if (st == 6) return;
    // kvádr otočený o úhel a
    const box = (x, y, a, hu, hv, y0, y1, c, z = 0) => { const X = Math.cos(a), Y = Math.sin(a), q = [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]].map(([u, v]) => [cx + x + X * u - Y * v, cy + y + Y * u + X * v]), P = (k, h) => [q[k & 3][0], top + h, -q[k & 3][1]]; for (let k = 0; k < 4; k++) { const s = k % 2 ? (k == 1 ? [X, Y] : [-X, -Y]) : k ? [-Y, X] : [Y, -X]; quad(P(k, y0), P(k + 1, y0), P(k + 1, y1), P(k, y1), [s[0], 0, -s[1]], c, z); } quad(P(0, y1), P(1, y1), P(2, y1), P(3, y1), [0, 1, 0], c, z); };
    const fl = this.flues(i, S); fl.forEach(([x, y, w, d, y0, y1, a], k) => {
      if (far) { const c = FLUE[(sd >> 2) % 5].map(v => (v / 255) ** 2.2); box(x, y, a, w, d, y0, y1, c); box(x, y, a, w + .06, d + .06, y1 - .1, y1, [.22, .21, .2]); }
      const r = rnd(sd, k + 50), n = Math.max(1, Math.round(w * 2 / .5)), ax = Math.cos(a), ay = Math.sin(a); box(x, y, a, w + .05, d + .05, y0, y0 + .72 + (w + d) * .5, zi, 1);
      if (r < .3) { for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = u * (w - .07), q = v * (d - .07); box(x + ax * p - ay * q, y + ay * p + ax * q, a, .05, .05, y1, y1 + .2, [.3, .29, .27]); } box(x, y, a, w + .05, d + .05, y1 + .2, y1 + .27, [.27, .26, .245], 3); }
      else for (let q = 0; q < n; q++) { const u = (q + .5) / n * w * 2 - w, px = x + ax * u, py = y + ay * u, h = .28 + rnd(sd, k * 7 + q + 60) * .4; if (r < .62) { box(px, py, a, .09, .09, y1, y1 + h, [.3, .13, .08]); box(px, py, a, .11, .11, y1 + h - .07, y1 + h, [.27, .12, .075]); } else if (r < .85) { box(px, py, a + .78, .065, .065, y1, y1 + h + .25, [.4, .41, .42], 1); if (rnd(sd, q + 70) < .6) box(px, py, a + .78, .12, .12, y1 + h + .31, y1 + h + .34, [.36, .37, .38], 1); } else break; }
      // anténa přidělaná ke komínu, nebo satelitní talíř k jihu
      const an = rnd(sd, k + 80); if (!k && an < .3 && !mobile) { const hh = 1.5 + rnd(sd, 81) * 1.2, px = x + ax * (w + .03), py = y + ay * (w + .03), g = rnd(sd, 82) * 6; box(px, py, g, .018, .018, y1 - .7, y1 + hh, [.3, .31, .31], 1); box(px, py, g, .55, .012, y1 + hh - .22, y1 + hh - .2, [.33, .34, .34], 1); for (let q = 0; q < 6; q++) { const u = q * .2 - .5; box(px + Math.cos(g) * u, py + Math.sin(g) * u, g, .008, .3 - q * .025, y1 + hh - .2, y1 + hh - .185, [.33, .34, .34], 1); } }
      else if (!k && an > .72) { const px = x + ax * (w + .1), py = y + ay * (w + .1), z = y1 - .35, D = [.12, -.84, .53], U = [-.07, .52, .85], R = [.99, .14, 0], C = [cx + px + D[0] * .25, top + z, -(cy + py + D[1] * .25)], p = q => { const c = Math.cos(q * .7854) * .36, s = Math.sin(q * .7854) * .4; return [C[0] + R[0] * c + U[0] * s + D[0] * .06, C[1] + U[2] * s + D[2] * .06, C[2] - R[1] * c - U[1] * s - D[1] * .06]; }; for (let q = 0; q < 8; q++) tri(C, p(q), p(q + 1), [D[0], D[2], -D[1]], [.5, .5, .48], 1); box(px + D[0] * .5, py + D[1] * .5, 0, .03, .05, z + .02, z + .1, [.2, .2, .2], 1); box(px, py, a, .02, .02, z - .5, z + .05, [.3, .3, .3], 1); }
      });
    this.lights(S, i, {quad, tri, X, up, rc, zi, orn, st, s8, sd, trim, tile, fl, mobile, cx, cy, gaps, mans});
    if (mobile) return;
    const R = S.L.filter(e => e.k == 1 && Math.abs(e.A[2] - e.B[2]) < .15 && e.l > 3 && e.A[2] > S.h * .55 && e.n[2] < .95 && e.m[2] < .95);
    // tyče hromosvodu na koncích hřebene a lávka pro kominíka
    if (rnd(sd, 90) < .5) for (const e of R.slice(0, 2)) { const dx = (e.B[0] - e.A[0]) / e.l, dy = (e.B[1] - e.A[1]) / e.l; for (const u of e.l > 9 ? [.25, e.l - .25] : [.25]) box(e.A[0] + dx * u, e.A[1] + dy * u, 0, .014, .014, e.A[2], e.A[2] + 1.25, [.28, .29, .29], 1); }
    if (orn || rnd(sd, 91) < .25) for (const e of R.slice(0, 2)) { if (rnd(sd, 92) > .55) continue; const dx = (e.B[0] - e.A[0]) / e.l, dy = (e.B[1] - e.A[1]) / e.l, s = hyp(e.n[0], e.n[1]) / e.n[2], l = Math.min(e.l * .5, 4 + rnd(sd, 93) * 5) / 2, u = e.l * .5, q = hyp(e.n[0], e.n[1]) || 1, ox = e.n[0] / q * .55, oy = e.n[1] / q * .55, y = e.A[2] - .55 * s + .2; box(e.A[0] + dx * u + ox, e.A[1] + dy * u + oy, Math.atan2(dy, dx), l, .11, y, y + .035, [.13, .12, .105], 1); for (let k = -1; k <= 1; k++) box(e.A[0] + dx * (u + k * l * .85) + ox, e.A[1] + dy * (u + k * l * .85) + oy, Math.atan2(dy, dx), .02, .11, y - .22, y, [.25, .26, .26], 1); }
  }
  // vikýře, střešní okna a zábrany proti sněhu: každý okap se svou rovinou
  lights(S, i, {quad, tri, X, up, rc, zi, orn, st, s8, sd, trim, tile, fl, mobile, cx, cy, gaps, mans}) {
    const dorm = orn ? s8 % 3 == 0 : (st == 0 || st == 9) && s8 % 10 == 3, shed = rnd(sd, 101) < .4, sky = orn ? rnd(sd, 102) < .8 : st == 9 ? rnd(sd, 102) < .5 : rnd(sd, 102) < .4; let used = [];
    for (const e of S.L) {
      if (e.k || e.l < 3 || e.n[2] > .97 || mans && e.n[0] * mans[0] + e.n[1] * mans[1] > .9 * hyp(e.n[0], e.n[1])) continue; const {A, B, n} = e, l = e.l, s = hyp(n[0], n[1]) / n[2], tx = (B[0] - A[0]) / l, ty = (B[1] - A[1]) / l, ux = -n[0] / hyp(n[0], n[1]), uy = -n[1] / hyp(n[0], n[1]), T = S.F.filter(f => f.n[0] * n[0] + f.n[1] * n[1] + f.n[2] * n[2] > .999).map(f => f.q.map(k => S.P[k]));
      const P = (u, r, h = 0) => [A[0] + tx * u + ux * r, A[1] + ty * u + uy * r, A[2] + s * r + h], inside = (u, r) => { const [x, y] = P(u, r); return T.some(([a, b, c]) => { const w = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]) > -.01; return w(a, b) && w(b, c) && w(c, a); }); };
      const ok = (u, r0, r1, w) => inside(u - w, r0) && inside(u + w, r0) && inside(u - w, r1) && inside(u + w, r1) && !fl.some(q => { const x = q[0] - A[0], y = q[1] - A[1], a = x * tx + y * ty, c = x * ux + y * uy; return Math.abs(a - u) < w + q[2] + .1 && c > r0 - .5 && c < r1 + .5; }) && !gaps.some(g => hyp(cx + P(u, r0)[0] - g[0], cy + P(u, r0)[1] - g[1]) < g[2] + w + .9) && !used.some(q => hyp(q[0] - P(u, r0)[0], q[1] - P(u, r0)[1]) < 1.6);
      const Z = (u, r, h) => X(P(u, r, h)), nf = [-ux, 0, uy], nt = [tx, 0, -ty], ns = nt.map(v => -v);
      if (!mobile && tile && s > .55 && (orn || s8 % 4 == 0) && l > 4) quad(Z(.3, .55, .03), Z(l - .3, .55, .03), Z(l - .3, .55, .17), Z(.3, .55, .17), nf, zi.map(v => v * .8), 1);
      if (st == 0 && s8 % 9 == 4 && uy > .3) continue;   // tady jsou solární panely
      const cnt = Math.floor(l / (dorm ? 3.7 : 3.1)); if (dorm && cnt && l > 5 && s > .5) for (let j = 0; j < cnt; j++) {
        const u = (j + .5) * l / cnt, r0 = .9, H = shed ? 1.3 : 1.12, w = shed && cnt < 5 ? .95 : .62, h2 = shed ? .3 : 0, rb = r0 + H / (s - h2), rt = shed ? rb : r0 + (H + w * .85) / s; if (s - h2 < .3 || !ok(u, r0 - .3, rt + .25, w + .2)) continue; used.push(P(u, r0));
        const F = (a, h, d = 0) => { const p = P(u + a, r0 - d); p[2] = P(u, r0)[2] + h; return X(p); }, K = a => Z(u + a, rb, .02), ck = tile && s8 % 2 ? rc.map(v => v * .8) : zi, hole = [.05, .06, .07], y1 = H - .1;
        quad(F(-w, 0), F(w, 0), F(w, H), F(-w, H), nf, trim); if (!shed) tri(F(-w, H), F(w, H), F(0, H + w * .85), nf, trim, 0); tri(F(-w, 0), F(-w, H), K(-w), ns, ck, 0); tri(F(w, 0), K(w), F(w, H), nt, ck, 0);
        const m = shed && w > .8 ? 2 : 1, ww = (w * 2 - .24) / m; for (let q = 0; q < m; q++) { const c = -w + .12 + ww * (q + .5), a = ww / 2 - .03; quad(F(c - a, .14, .02), F(c + a, .14, .02), F(c + a, y1, .02), F(c - a, y1, .02), nf, [.62, .61, .58]); for (const g of [-1, 1]) quad(F(c + g * a / 2 - a / 2 + .05, .2, .03), F(c + g * a / 2 + a / 2 - .05, .2, .03), F(c + g * a / 2 + a / 2 - .05, y1 - .06, .03), F(c + g * a / 2 - a / 2 + .05, y1 - .06, .03), nf, hole, 1); }
        const o = w + .12; if (shed) { const G = a => Z(u + a, rb + .06, .07); quad(F(-o, H + .02, .16), F(o, H + .02, .16), G(o), G(-o), [-ux * .3, .95, uy * .3], zi, 3); quad(F(-o, H - .06, .16), F(o, H - .06, .16), F(o, H + .02, .16), F(-o, H + .02, .16), nf, zi, 1); }
        else { const hr = H + w * .85 + .06, he = H - .06, G = X(P(u, rt + .1, .05)), k = (a, d) => F(a * o, he, d); for (const a of [-1, 1]) { const N = [a * tx * .7, .72, -a * ty * .7], q = Z(u + a * o, rb - .1, .06); a < 0 ? quad(k(a, .14), F(0, hr, .14), G, q, N, rc, 3) : quad(F(0, hr, .14), k(a, .14), q, G, N, rc, 3); quad(k(a, .15), F(0, hr, .15), F(0, hr - .13, .15), F(a * o, he - .13, .15), nf, zi, 1); } }
      } else if (sky && s > .25) for (let j = 0; j < cnt; j++) {
        const q = rnd(sd, j * 3 + e.l * 7); if (q > .42) continue; const old = orn && rnd(sd, 104) < .4, u = (j + .5 + (q - .2) * .5) * l / cnt, r = old ? 1.6 + rnd(sd, j) * 2 : 1.25 + (rnd(sd, 105) + (q < .06 ? .6 : 0)) * 1.4, w = old ? .24 : rnd(sd, 106) < .6 ? .39 : .33, c = Math.sqrt(1 + s * s), d = (old ? .56 : 1.18) / c; if (!ok(u, r - .3, r + d + .3, w + .25)) continue; used.push(P(u, r));
        for (const [a, z, cc] of [[.07, .05, [.13, .135, .14]], [-.02, .075, [.055, .07, .085]]]) quad(Z(u - w - a, r - a / c, z * c), Z(u + w + a, r - a / c, z * c), Z(u + w + a, r + d + a / c, z * c), Z(u - w - a, r + d + a / c, z * c), up(n), cc, 1);
      }
    }
  }
}
export const FLUE = [[126, 90, 76], [176, 168, 154], [112, 82, 72], [150, 142, 131], [132, 98, 84]];
