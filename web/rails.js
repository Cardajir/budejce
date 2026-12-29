// Zábradlí mostů zblízka: skutečné sloupky, madla a výplň po dílech asi 2 m. Dál než R metrů je kreslí plochá výplň v bridges.js. Tvar a barva jsou odhad.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {tiled} from './street.js';
// díl má délku 1 (natáhne se asi na 2 m), rozměry x jsou proto poloviční
const bar = (w, h, d, x, y, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y, z), rod = (r, y, n = 6) => new T.CylinderGeometry(r, r, 1, n, 1, true).rotateZ(Math.PI / 2).translate(.5, y, 0);
const post = () => [bar(.025, 1.04, .05, 0, .52), bar(.07, .012, .14, 0, .008)], KIND = [
  () => [...post(), rod(.032, 1.06), bar(1, .035, .03, .5, .12), bar(1, .03, .03, .5, .96), ...Array.from({length: 14}, (_, i) => bar(.0075, .82, .015, (i + 1) / 15, .54))],
  () => [...post(), rod(.032, 1.06), rod(.02, .4, 5), rod(.02, .73, 5)],
  () => [...post(), rod(.032, 1.06), bar(1, .03, .02, .5, .1), bar(1, .03, .02, .5, .98)],
  () => [bar(.055, 1.08, .11, 0, .54), bar(1, .05, .14, .5, 1.08), bar(1, .12, .035, .5, .72, .05), bar(1, .12, .035, .5, .38, .05)]
];
// items: [x, y, z, x2, y2, z2, druh, barva]
export function nearRails(items, {patch, std, cells, R}) {
  const G = new T.Group(), cols = [], id = c => { const k = c.map(v => ((v / 255) ** 2.2 * .9).toFixed(3)).join(','); let i = cols.indexOf(k); if (i < 0) i = cols.push(k) - 1; return i; };
  for (const it of items) it[7] = id(it[7]);
  // číslo barvy nese délka osy z (o procento na barvu)
  const mat = patch(std({}), {k: `brn${R}_${cols.length}`, vd: 'flat varying vec3 vC;varying float vY;', v: `{vec3 C[${cols.length}]=vec3[${cols.length}](${cols.map(c => `vec3(${c})`)});vC=C[int(length(instanceMatrix[2].xyz)*100.-99.5)];vY=position.y;}`, fd: 'flat varying vec3 vC;varying float vY;',
    c: `if(distance(vW,cameraPosition)>${R}.)discard;vec3 c=vC*(.82+.3*ns(vW.xz*3.+vW.y*5.));c=mix(c,vec3(.11,.055,.025),.4*smoothstep(.62,.85,ns(vec2(vW.x+vW.z,vW.y)*7.))*smoothstep(.35,.0,vY));xR=.5;xS=.04;diffuseColor.rgb=c;xE=c*lampL(1.)*1.2;`});
  KIND.forEach((g, k) => { const l = items.filter(it => it[6] == k); if (l.length) G.add(tiled(l, mergeGeometries(g()), mat, cells, R + 76, (M, [x, y, z, u, v, w, , c]) => { const dx = u - x, dz = y - v, l = Math.hypot(dx, dz) || 1, s = 1 + c * .01; M.set(dx, 0, -dz / l * s, x, w - z, 1, 0, z, dz, 0, dx / l * s, -y, 0, 0, 0, 1); })); });
  return G;
}
// Venkovní schodiště z mapy (paths.json, druh 6): stupně podle sklonu terénu, betonové schodnice a u vyšších zábradlí. Počet stupňů a zábradlí jsou odhad.
export function stairs(ways, {zat, patch, std, cells, mobile}) {
  const G = new T.Group(), st = [], side = [], rail = [], R = mobile ? 30 : 60;
  for (const w of ways) if (w[0] == 6) {
    let x = w[2] / 10, y = w[3] / 10; const p = [[x, y]]; for (let i = 4; i < w.length; i += 2) p.push([x += w[i] / 10, y += w[i + 1] / 10]);
    const tall = Math.abs(zat(...p[0]) - zat(x, y)) > 1; for (let i = 1; i < p.length; i++) {
      const [a, b] = p[i - 1], [c, d] = p[i], L = Math.hypot(c - a, d - b), m = Math.ceil(L / 3); if (L < .3) continue; const h = Math.atan2(d - b, c - a), W = w[1] / 20;
      for (let j = 0; j < m; j++) {
        const at = t => [a + (c - a) * t, b + (d - b) * t], A = at(j / m), B = at((j + 1) / m), za = zat(...A), zb = zat(...B), dz = zb - za, l = L / m, n = Math.min(Math.max(Math.round(Math.abs(dz) / .155), Math.ceil(l / .5)), Math.floor(l / .27)); if (n < 1 || Math.abs(dz) / l < .1) continue;
        for (let k = 0; k < n; k++) { const q = (k + .5) / n; st.push([A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q, za + dz * (dz > 0 ? k + 1 : k) / n + .05, dz > 0 ? h : h + Math.PI, l / n + .03, W * 2]); }
        for (const g of [-1, 1]) { const ox = -Math.sin(h) * g * (W + .1), oy = Math.cos(h) * g * (W + .1), s = [A[0] + ox, A[1] + oy, za + .2, B[0] + ox, B[1] + oy, zb + .2]; side.push(s); if (tall) rail.push([...s, 1, [70, 76, 78]]); }
      }
    }
  }
  const mat = patch(std({}), {k: 'sch', b: 1, vd: 'varying vec3 vQ;', v: 'vQ=position;', fd: 'varying vec3 vQ;', c: `vec2 q=vec2(vW.x+vW.z*.6,vW.z-vW.y);float fw=fwidth(vW.x)+fwidth(vW.z),t=dot(texture2D(tPla,q*.6).rgb,vec3(.333))/.6,nr=1.-smoothstep(.01,.07,fw),up=smoothstep(-.02,-.005,vQ.y);vec3 c=vec3(.27,.263,.245)*(.82+.32*ns(q*1.1))*mix(1.,clamp(t,.6,1.25),.7*nr)*mix(.72,1.,up);c*=1.-.22*up*smoothstep(-.1,.5,vQ.x);c=mix(c,vec3(.1,.11,.06),.45*smoothstep(.55,.8,ns(q*2.3+3.))*smoothstep(.3,.5,abs(vQ.z)));xB=t*.006*nr;c*=mix(1.,.72,wet);xR=mix(.9,.4,wet);diffuseColor.rgb=c;xE=c*lampL(0.)*1.2;`});
  G.add(tiled(st, new T.BoxGeometry(1, .4, 1).translate(0, -.2, 0), mat, cells, mobile ? 130 : 220, (M, [x, y, z, h, d, w]) => { const c = Math.cos(h), s = Math.sin(h); M.set(c * d, 0, s * w, x, 0, 1, 0, z, -s * d, 0, c * w, -y, 0, 0, 0, 1); }));
  G.add(tiled(side, new T.BoxGeometry(1, .7, .2).translate(.5, -.35, 0), mat, cells, mobile ? 130 : 220, (M, [x, y, z, u, v, w]) => { const dx = u - x, dz = y - v, l = Math.hypot(dx, dz) || 1; M.set(dx, 0, -dz / l, x, w - z, 1, 0, z, dz, 0, dx / l, -y, 0, 0, 0, 1); }));
  if (rail.length) G.add(nearRails(rail, {patch, std, cells, R}));
  return G;
}
