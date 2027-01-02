// Drobné díly podrobného vozu MHD, které z kola jeden až tři metry od boku chybí: lemy podběhů, rámy a prahy dveří,
// boční poziční světla, okapnička nad okny, širokoúhlá zrcátka a hák, pod který se stahují sběrače. Tvar je odhad podle fotografií.
import * as T from 'three';
export function busTrim(b, f0, f1, front, rear, {fin, UVP, z, soft, H}) {
  const G = [], B = (w, h, l, x, y, f, uv) => {   // bez stěn, které nejsou vidět (k vozu a konce dlouhých lišt)
    const g = new T.BoxGeometry(w, h, l), I = [...g.index.array], no = [x > .5 ? 1 : x < -.5 ? 0 : -1, ...h > 1 ? [2, 3] : [], ...l > 1 ? [4, 5] : []]; g.setIndex(I.filter((_, i) => !no.includes(i / 6 | 0))); G.push(fin(g.translate(x, y, z(f)), uv));
  }, R = b.body == 'solaris4' || b.body == 'sor' ? .715 : .66, door = b.doors.filter(d => d > f0 && d < f1), J = b.joint || [b.L + 9, b.L + 9];
  for (const a of b.ax) if (a > f0 && a < f1) for (const s of [-1, 1]) G.push(fin(new T.TorusGeometry(R, .019, 3, 16, Math.PI + .36).rotateZ(-.18).rotateY(Math.PI / 2).translate(s * 1.272, .48, z(a)), UVP.dark));
  for (const d of door) { B(.04, .04, 1.6, -1.25, 2.64, d, UVP.dark); B(.045, .028, 1.5, -1.262, .335, d, UVP.pole); for (const s of [-1, 1]) B(.026, 2.2, .026, -1.276, 1.48, d + s * .785, UVP.dark); }
  // světla sedí přesně na těch, která jsou v kresbě boku
  for (let f = 3.7; f < b.L; f += 2.9) { if (f < f0 || f > f1 || f > J[0] - .2 && f < J[1] + .2) continue; for (const s of [-1, 1]) if (s > 0 || !b.doors.some(d => Math.abs(d - f) < .78)) B(.012, .058, .11, s * 1.277, .645, f + .05, [1 - (f + .05) / b.L, 1 - ((s < 0 ? 0 : 330) + 330 - .645 / H * 330) / 1024]); }
  const a = f0 + (front ? .6 : .05), e = f1 - (rear ? .35 : .05); for (const s of [-1, 1]) B(.022, .016, e - a, s * 1.222, 2.66, (a + e) / 2, UVP.pod);
  if (front) for (const s of [-1, 1]) G.push(fin(soft(.19, .17, .1, .04).translate(s * 1.47, 1.935, z(f0) + .14), UVP.dark), fin(new T.PlaneGeometry(.145, .125).rotateY(Math.PI).translate(s * 1.47, 1.935, z(f0) + .083), UVP.pole));
  if (rear) { B(2.16, .09, .05, 0, .34, f1 + .005, UVP.dark); if (b.trolley) { const f = b.L - .6; B(1, .045, .05, 0, 3.36, f, UVP.pole); for (const x of [-.42, .42]) B(.045, .36, .045, x, 3.18, f, UVP.pole); } }
  return G;
}
