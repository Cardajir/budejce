// Kam patří stožár semaforu: nejbližší místo za obrubníkem nebo na ostrůvku, nikdy ve vozovce křižovatky.
import {CYKLO} from './cyklo428.js';
const inside = (l, x, y) => { let o = false, a = 0, b = 0; const p = []; for (let i = 0; i < l.length; i += 2) p.push([(a += l[i]) / 10, (b += l[i + 1]) / 10]); for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y != p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o; };
const TRY = []; for (const u of [0, -1, 1, -2, 2, -3.5, 3.5, -5, 5, -7, 7]) for (let o = -14; o <= 14; o += .5) TRY.push([u, o, (o < 0 ? 9 - o : o) + Math.abs(u) * .8]); TRY.sort((a, b) => a[2] - b[2]);
// x, y původní místo, h směr jízdy (ven z vozovky je vpravo); vrací [x, y, o kolik dál od pruhu]
export function offRoad(tr, x, y, h) {
  let isl; const near = () => isl ??= (tr.isl || []).filter(l => Math.abs(l[0] / 10 - x) + Math.abs(l[1] / 10 - y) < 60); const c = Math.cos(h), s = Math.sin(h);
  const road = (X, Y) => tr.jn?.(X, Y) || tr.near(X, Y).some(e => e.c < 9 && tr.proj(e, X, Y)[0] < e.hw + .3);
  for (const [u, o] of TRY) { const X = x + c * u + s * o, Y = y + s * u - c * o; if (!road(X, Y) || near().some(l => inside(l, X, Y))) return [X, Y, o]; }
  return [x, y, 0];
}
// podle mapy nemá tenhle přechod tlačítko
export const noButton = (x, y) => CYKLO.nob.some(q => Math.hypot(q[0] - x, q[1] - y) < 2);
