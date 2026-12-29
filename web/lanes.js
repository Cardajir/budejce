// Šířky vozovek a jízdní pruhy. Stejná pravidla má tools/build_junctions.py, měnit společně.
export const LANE = 3.1;
const BASE = [5, 4.5, 4.25, 3.75, 3.5, 3, 3.2, 2.6, 2, 4.4];
// polovina šířky vozovky: hlavní ulice podle počtu pruhů z mapy, ostatní podle druhu
export const streetHalf = r => { const c = r[1], n = r[5]; return c < 5 ? Math.max(r[3] ? 2.4 : 3.5, n * LANE / 2 + .5) + (c < 2 && r[4] >= 80 ? 1.8 : 0) : c == 6 && Math.hypot(r[0][0], r[0][1]) < 2300 ? 4.4 : c == 8 ? (r[3] ? 1.8 : 2.2) : BASE[c]; };
// posun pruhů u ulic, kde je jich v jednom směru víc: [pruhy po směru, proti směru]
export const split = (net, i) => { const r = net.roads[i], o = net.lane?.[i]; return r[3] ? (r[3] > 0 ? [r[5], 0] : [0, r[5]]) : o || [Math.max(1, r[5] >> 1), Math.max(1, r[5] >> 1)]; };
// leží bod na ose ulice s lichým počtem pruhů? (autobusy tam jezdí o půl pruhu víc vpravo)
export function oddLane(net) {
  const G = new Map(), S = 40; for (const i of Object.keys(net.lane || {})) { if ((net.lane[i][0] + net.lane[i][1]) % 2 == 0) continue; const p = net.roads[i][0]; for (let k = 2; k < p.length; k += 2) { const s = [p[k - 2], p[k - 1], p[k], p[k + 1]]; for (let a = Math.floor(Math.min(s[0], s[2]) / S); a <= Math.max(s[0], s[2]) / S; a++) for (let b = Math.floor(Math.min(s[1], s[3]) / S); b <= Math.max(s[1], s[3]) / S; b++) { const q = a * 4096 + b; (G.get(q) || G.set(q, []).get(q)).push(s); } } }
  return (x, y) => (G.get(Math.floor(x / S) * 4096 + Math.floor(y / S)) || []).some(([a, b, c, d]) => { const u = c - a, v = d - b, t = Math.min(1, Math.max(0, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, y - b - v * t) < .6; });
}
