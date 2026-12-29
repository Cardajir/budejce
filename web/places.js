// Obchody a podniky z OpenStreetMap: kdy mají podle zápisu v mapě otevřeno.
const easter = y => { const a = y % 19, b = y / 100 | 0, c = y % 100, d = b >> 2, e = b % 4, g = (8 * b + 13) / 25 | 0, h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114; return Date.UTC(y, (n / 31 | 0) - 1, n % 31 + 1); };
const FIX = ['1-1', '5-1', '5-8', '7-5', '7-6', '9-28', '10-28', '11-17', '12-24', '12-25', '12-26'];
export const holiday = (y, m, d) => { if (FIX.includes(m + '-' + d)) return true; const k = (Date.UTC(y, m - 1, d) - easter(y)) / 864e5; return k == -2 || k == 1; };
const hm = m => (m = Math.round(m) % 1440, String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'));
export const KIND = ['obchod', 'restaurace', 'kavárna', 'lékárna, drogerie', 'banka, služby', 'pekárna, cukrárna', 'oděvy, obuv', 'knihy, papírnictví', 'rychlé občerstvení', 'kadeřnictví, péče o tělo', 'elektro', 'potraviny', 'šperky, optika'];
// druhy z shops.json (tools/build_shops.py); když soubor nesedí s detail.json, zůstane hrubé dělení
export const kinds = (D, K) => D.shops.map((s, j) => K && K.n == D.shops.length ? K.k.charCodeAt(j) - 97 : s[4]);
// otevírací doba do řádků na dveře: [dny, hodiny]
const DAY = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'], sh = m => (m % 1440 / 60 | 0) + (m % 60 ? ':' + String(m % 60).padStart(2, '0') : '');
export function hoursTable(h) {
  const o = [], f = q => !q || !q.length ? 'zavřeno' : q.map(([a, b]) => b - a >= 1440 ? 'nonstop' : sh(a) + '–' + (b % 1440 ? sh(b) : 24)).join(', ');
  for (let a = 0, b; a < 7; a = b + 1) { const t = f(h[a]); b = a; while (b < 6 && f(h[b + 1]) == t) b++; o.push([a == b ? DAY[a] : a == 0 && b == 6 ? 'Denně' : DAY[a] + (b == a + 1 ? ', ' : '–') + DAY[b], t]); } return o;
}

export class Places {
  constructor(D, bld) {
    const b = bld.b; this.list = D.shops.map(([i, e, t, n, k, h], j) => { const c = b.rl[bld.RI[i]], o = bld.RP[i], cx = b.c[i * 2] / 100, cy = b.c[i * 2 + 1] / 100, ax = b.rp[(o + e) * 2] / 100, ay = b.rp[(o + e) * 2 + 1] / 100, f = (e + 1) % c, bx = b.rp[(o + f) * 2] / 100, by = b.rp[(o + f) * 2 + 1] / 100, L = Math.hypot(bx - ax, by - ay) || 1, nx = (by - ay) / L, ny = -(bx - ax) / L; return {n: D.names[n], k, t: bld.kd[j], j, h, i, e, x: cx + ax + (bx - ax) * t / L + nx * .8, y: cy + ay + (by - ay) * t / L + ny * .8, nx, ny}; });
  }
  // stav: {open: true|false|null, txt}
  state(s, p) {
    if (!s.h) return {open: null, txt: 'otevírací doba není v mapě'}; const m = p.s / 60, wd = (new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay() + 6) % 7, hol = holiday(p.y, p.m, p.d), y = s.h[(wd + 6) % 7] || [];
    for (const [a, b] of y) if (b > 1440 && m < b - 1440) return {open: true, txt: 'otevřeno do ' + hm(b)};
    if (hol && !s.h[7]) return {open: null, txt: p.m == 12 && p.d == 24 ? 'Štědrý den, otevírací doba se může lišit' : 'dnes je svátek, otevírací doba se může lišit'};
    const T = hol ? s.h[7] : s.h[wd]; for (const [a, b] of T) if (m >= a && m < b) return {open: true, txt: b - a >= 1440 ? 'otevřeno nonstop' : 'otevřeno do ' + hm(b)}; const n = T.find(q => q[0] > m); if (n) return {open: false, txt: 'zavřeno, otevírá v ' + hm(n[0])};
    for (let k = 1; k < 8; k++) { const q = s.h[(wd + k) % 7]; if (q && q.length) return {open: false, txt: `zavřeno, otevírá ${k == 1 ? 'zítra' : ['v pondělí', 'v úterý', 've středu', 've čtvrtek', 'v pátek', 'v sobotu', 'v neděli'][(wd + k) % 7]} v ${hm(q[0][0])}`}; } return {open: false, txt: 'zavřeno'};
  }
  near(x, y, r) { let b = null, m = r; for (const s of this.list) { const d = Math.hypot(s.x - x, s.y - y); if (d < m) { m = d; b = s; } } return b; }
}
