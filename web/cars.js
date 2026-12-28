// Osobní auta: 30 nejprodávanějších modelů v ČR ve skutečných rozměrech. Karoserie je vlastní, bez log výrobců.
import {freeGeo, part, nor4} from './mem.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// délka, šířka, výška, rozvor, karoserie, přední světla, maska, zadní světla, prodeje 2025 (Cebia)
const C = (name, L, W, H, wb, body, fl, gr, rl, n) => ({name, L, W, H, wb, body, fl, gr, rl, n});
export const CARS = [
  C('Škoda Octavia Combi', 4.69, 1.83, 1.47, 2.69, 'wagon', 0, 0, 0, 18330), C('Škoda Kamiq', 4.24, 1.79, 1.53, 2.65, 'suv', 1, 0, 0, 11550),
  C('Škoda Karoq', 4.39, 1.84, 1.6, 2.64, 'suv', 0, 0, 0, 11454), C('Škoda Kodiaq', 4.76, 1.86, 1.66, 2.79, 'suv', 1, 0, 0, 10854),
  C('Škoda Fabia', 4.11, 1.78, 1.46, 2.55, 'hatch', 0, 0, 0, 10117), C('Škoda Scala', 4.36, 1.79, 1.47, 2.65, 'hatchL', 0, 0, 0, 9536),
  C('Hyundai i30', 4.34, 1.8, 1.46, 2.65, 'wagon', 0, 1, 2, 8031), C('Škoda Superb Combi', 4.9, 1.85, 1.48, 2.84, 'wagon', 0, 0, 0, 6620),
  C('Toyota Corolla TS', 4.65, 1.79, 1.44, 2.7, 'wagon', 0, 3, 1, 6465), C('Hyundai Tucson', 4.51, 1.87, 1.65, 2.68, 'suv', 2, 3, 1, 5964),
  C('Kia Ceed', 4.31, 1.8, 1.45, 2.65, 'hatch', 0, 1, 2, 5564), C('Dacia Duster', 4.34, 1.81, 1.66, 2.66, 'box', 3, 1, 2, 4282),
  C('MG ZS', 4.43, 1.82, 1.64, 2.61, 'suv', 0, 3, 2, 3188), C('Volkswagen Golf', 4.28, 1.79, 1.49, 2.62, 'hatch', 0, 2, 2, 3082),
  C('Škoda Elroq', 4.49, 1.88, 1.63, 2.77, 'suv', 1, 2, 1, 2872), C('Toyota RAV4', 4.6, 1.86, 1.69, 2.69, 'box', 0, 3, 2, 2863),
  C('Dacia Jogger', 4.55, 1.78, 1.63, 2.9, 'mpv', 3, 1, 2, 2580), C('Volkswagen Tiguan', 4.54, 1.84, 1.64, 2.68, 'suv', 0, 2, 1, 2432),
  C('Škoda Enyaq', 4.65, 1.88, 1.62, 2.77, 'suv', 0, 0, 0, 2386), C('Hyundai i20', 4.04, 1.78, 1.45, 2.58, 'hatch', 0, 3, 1, 2367),
  C('Dacia Sandero', 4.09, 1.85, 1.5, 2.6, 'hatch', 3, 1, 2, 2346), C('Kia Sportage', 4.52, 1.87, 1.65, 2.68, 'suv', 2, 3, 1, 2345),
  C('Dacia Bigster', 4.57, 1.81, 1.71, 2.7, 'box', 3, 1, 2, 2233), C('Renault Captur', 4.23, 1.8, 1.58, 2.64, 'suv', 2, 1, 0, 2055),
  C('Renault Clio', 4.05, 1.8, 1.44, 2.58, 'hatch', 2, 1, 0, 1977), C('Toyota C-HR', 4.36, 1.83, 1.56, 2.64, 'coupe', 2, 2, 1, 1922),
  C('Ford Kuga', 4.61, 1.88, 1.67, 2.71, 'suv', 0, 3, 2, 1864), C('Peugeot 2008', 4.3, 1.77, 1.55, 2.61, 'suv', 2, 3, 1, 1801),
  C('Toyota Yaris Cross', 4.18, 1.77, 1.6, 2.56, 'suv', 0, 3, 1, 1735), C('Ford Tourneo Custom', 5.05, 2.03, 1.98, 3.1, 'van', 0, 3, 2, 1578)
];
// podíl délky od zádi: patka zadního skla, konec střechy, začátek střechy, patka čelního skla; výška boků, kapoty a zádi k výšce vozu
const BODY = {
  hatch: [.03, .12, .56, .73, .62, .61, .66], hatchL: [.03, .15, .56, .73, .62, .6, .66], wagon: [.02, .09, .55, .71, .62, .6, .66], suv: [.02, .11, .57, .72, .62, .62, .65], box: [.015, .07, .58, .71, .62, .64, .64],
  coupe: [.03, .25, .56, .72, .64, .62, .68], mpv: [.015, .06, .59, .74, .6, .6, .62], van: [.01, .035, .68, .85, .56, .54, .56]
};
const PAINT = [[0xe9e9e6, 23], [0x6c7176, 22], [0x17191c, 17], [0xb3b7ba, 11], [0x2b4a78, 9], [0x8e1b1f, 6], [0x3a4a57, 5], [0x2f4a3a, 3], [0xc9c2b2, 2], [0xc4561e, 1], [0x1c5fa8, 1]];
const pick = (list, w, r) => { let s = 0; for (const x of list) s += w(x); r *= s; for (let i = 0; i < list.length; i++) if ((r -= w(list[i])) <= 0) return i; return 0; };
export const carModel = r => pick(CARS, c => c.n, r), carPaint = r => PAINT[pick(PAINT, p => p[1], r)][0];


const {lerp, clamp, smoothstep} = T.MathUtils, sst = (a, b, x) => smoothstep(x, a, b);
const wheelR = c => c.W > 1.95 || c.body == 'suv' || c.body == 'box' ? .35 : .32;

// Karoserie je síť příčných řezů. Atribut q nese polohu před zaoblením přídě a zádi a výšku v řezu (0 práh, 1 bok, 2 hrana střechy, 3 osa vozu),
// podle něj shader kreslí skla, světla a spáry. lod: 0 zblízka, 1 střední, 2 daleko
function carGeo(c, lod) {
  const [t0, r1, r0, t1, bh, hh, dh] = BODY[c.body], Z = k => (k - .5) * c.L, HW = c.W / 2, gc = c.body == 'suv' || c.body == 'box' ? .25 : .19, E = c.L / 2, wr = wheelR(c), Ra = wr + .06, wz = c.wb / 2;
  const zt = Z(t0), zr1 = Z(r1), zr0 = Z(r0), zc = Z(t1), belt = c.H * bh, hood = c.H * hh, deck = c.H * dh;
  const top = z => {
    if (z <= zt) return lerp(deck * .97, deck, sst(-E, zt, z));
    if (z < zr1) return lerp(deck, c.H * .985, Math.pow((z - zt) / (zr1 - zt), .8));
    if (z <= zr0) { const k = (z - zr1) / (zr0 - zr1); return c.H * (.985 + .015 * Math.sin(Math.PI * Math.min(1, k * .9 + .1))); }
    if (z < zc) return lerp(c.H * .985, hood * 1.07, Math.pow((z - zr0) / (zc - zr0), 1.13));
    const k = (z - zc) / (E - zc); return hood * (1.07 - .06 * k - .07 * Math.pow(k, 3));
  };
  const arch = z => { const d = Math.min(Math.abs(z - wz), Math.abs(z + wz)); return lod < 2 && d < Ra ? wr + Math.sqrt(Ra * Ra - d * d) : 0; };
  let zs = [-E, -E + .06, -E + .18, zt, (zt + zr1) / 2, zr1, (zr1 + zr0) / 2, zr0, zr0 + (zc - zr0) * .33, zr0 + (zc - zr0) * .67, zc, zc + .1, (zc + E) / 2, E - .4, E - .2, E - .07, E];
  if (lod < 2) for (const w of [-wz, wz]) for (const a of lod ? [0, 45, 80] : [0, 22, 42, 60, 76, 86]) for (const s of [-1, 1]) zs.push(w + s * Ra * Math.cos(a * Math.PI / 180) * .9999, ...(a ? [] : [w + s * (Ra + .004)]));
  if (!lod) zs.push(zr1 - .06, zr1 + .1, zr1 + .35, zr0 - .3, zr0 - .08, zr0 + .05, zc - .06, E - .3, E - .13, -E + .35);
  if (lod > 1) zs = [-E, -E + .15, zt, zr1, zr0, zc, E - .25, E]; zs = [...new Set(zs.map(v => +v.toFixed(4)))].sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > .0035);
  const S = lod == 0 ? [0, .08, .3, .55, .68, .76, .92, 1, 1.06, 1.3, 1.6, 1.88, 2, 2.15, 2.5, 3] : lod == 1 ? [0, .08, .5, .72, 1, 1.06, 1.5, 1.88, 2.1, 3] : [0, .5, 1, 1.06, 1.94, 3];
  const half = z => {
    const w = HW * (1 - .035 * (z / E) ** 2), h = top(z), b = Math.min(belt + (z < 0 ? .035 * clamp(-z / E, 0, 1) : 0), h - .045), gh = h - b, a = arch(z), y0 = Math.max(gc + .05 * sst(E - .5, E, Math.abs(z)), a), fl = a ? .016 : 0, rw = w * (.9 - .24 * gh - .02 * sst(.2, .5, gh)), ry = b + Math.max(.35 * gh, gh - .05), L = k => lerp(y0, b, k);
    const at = s => { switch (s) { case 0: return [w * .9 + fl * 3, y0]; case .08: return [w * .972 + fl, y0 + .035]; case .3: return [w * .99 + fl, L(.3)]; case .5: return [w * .998 + fl * .5, L(.5)]; case .55: return [w + fl * .4, L(.55)]; case .68: return [w * .998, L(.7)]; case .72: return [w * .992, L(.76)]; case .76: return [w * .982, L(.79)]; case .92: return [w * .966, L(.94)]; case 1: return [w * .938, b]; case 1.06: return [w * .905, b + .012]; case 2: return [rw, ry]; case 2.1: return [rw * .93, lerp(ry, h, .6)]; case 2.15: return [rw * .94, lerp(ry, h, .62)]; case 2.5: return [rw * .6, lerp(ry, h, .93)]; case 3: return [0, h]; } const t = (s - 1.06) / .94; return [lerp(w * .905, rw, t) + .022 * Math.sin(Math.PI * t) * Math.min(1, gh * 2), lerp(b + .012, ry, t)]; };
    return S.map(s => [...at(s), s]);
  };
  const hf = top(E), P = [], Q = [], I = [];
  // zaoblení: příď a záď se stáčejí dozadu k bokům, čelní sklo se vypíná
  const push = (x, y, z, s) => {
    const u = Math.min(1, Math.abs(x) / HW), f = clamp((z - E + .8) / .8, 0, 1) ** 2, r = clamp((-z - E + .55) / .55, 0, 1) ** 2, v = clamp((y - .2) / (hf - .2), 0, 1), gb = sst(zr0 - .35, zr0 + .1, z) * (1 - sst(zc + .05, zc + .6, z)), rb = sst(zr1 + .3, zr1, z) * (1 - f); let Zz = z, X = x;
    Zz -= f * (.2 * u ** 2.4 + .12 * u ** 9 + .13 * Math.max(0, (v - .5) / .5) ** 2 + .05 * Math.max(0, .3 - v) / .3); Zz -= .13 * u * u * gb; Zz += r * (.1 * u ** 2.4 + .1 * u ** 9 + .055 * sst(.6, .68, y) + .05 * sst(.4, .25, y)); X *= 1 - .05 * f - .025 * r;
    P.push(X, y, Zz); Q.push(x, y, z, s); return P.length / 3 - 1;
  };
  const rows = zs.map(z => { const h = half(z); return [...h.map(([x, y, s]) => push(-x, y, z, s)), ...h.slice(0, -1).reverse().map(([x, y, s]) => push(x, y, z, s))]; }), n = rows[0].length;
  for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i + 1 < n; i++) { const a = rows[k][i], b = rows[k][i + 1], d = rows[k + 1][i], e = rows[k + 1][i + 1]; I.push(a, d, b, b, d, e); }
  const nx = [12, 6, 2][lod]; for (const z of [-E, E]) { const h = half(z).slice(0, -1); let prev = null; if (lod < 2) { const m = []; h.forEach((p, i) => { m.push(p); if (i && i < h.length - 1 && h[i + 1][1] - p[1] > .11) m.push([(p[0] + h[i + 1][0]) / 2, (p[1] + h[i + 1][1]) / 2, .5]); }); h.splice(0, h.length, ...m); } for (const [x, y] of h) { const row = []; for (let i = 0; i <= nx; i++) row.push(push(lerp(-x, x, i / nx), y, z, .5)); if (prev) for (let i = 0; i < nx; i++) z > 0 ? I.push(prev[i], prev[i + 1], row[i], row[i], prev[i + 1], row[i + 1]) : I.push(prev[i], row[i], prev[i + 1], prev[i + 1], row[i], row[i + 1]); prev = row; } }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('q', new T.Float32BufferAttribute(Q, 4)); g.setIndex(I); g.computeVertexNormals();
  // společné hrany boků a čel: stejná normála, aby roh nebyl zlomený
  { const N = g.attributes.normal, M = new Map(), K = i => P.slice(i * 3, i * 3 + 3).map(v => Math.round(v * 500)).join(); for (let i = 0; i < N.count; i++) { if (Math.abs(Q[i * 4 + 2]) < E - 1e-3) continue; const k = K(i); (M.get(k) || M.set(k, []).get(k)).push(i); } const v = new T.Vector3(); for (const l of M.values()) if (l.length > 1) { v.set(0, 0, 0); for (const i of l) v.add(new T.Vector3().fromBufferAttribute(N, i)); v.normalize(); for (const i of l) N.setXYZ(i, v.x, v.y, v.z); } }
  const tag = (g, e, cx = 0, cz = 0) => { g.deleteAttribute('uv'); const n = g.attributes.position.count; if (!g.index) g.setIndex(Array.from({length: n}, (_, i) => i)); if (!g.attributes.q) { const q = new Float32Array(n * 4); for (let i = 0; i < n; i++) q.set([cx, wr, cz, 0], i * 4); g.setAttribute('q', new T.BufferAttribute(q, 4)); } g.setAttribute('em', new T.BufferAttribute(new Float32Array(n).fill(e), 1)); return g; };
  const G = [tag(g, 0)], sg = [26, 14, 8][lod], turn = g => g.rotateZ(Math.PI / 2);
  // em: 1 pneumatika, 2 ráfek, 3 díl v barvě vozu, 4 černý plast, 5 tmavý prostor, 6 kotouč
  for (const z of [-wz, wz]) for (const s of [-1, 1]) {
    const X = s * (HW - .15), ad = (g, e) => G.push(tag(g.translate(X, wr, z), e, X, z));
    if (lod == 2) { ad(turn(new T.CylinderGeometry(wr, wr, .2, sg)), 1); continue; }
    ad(turn(new T.LatheGeometry([[.7, -.1], [.75, -.106], [.94, -.1], [1, -.07], [1, .07], [.94, .1], [.75, .106], [.7, .1]].map(p => new T.Vector2(p[0] * wr, p[1])), sg)), 1);
    const o = s * .094; if (lod) { ad(turn(new T.CylinderGeometry(wr * .74, wr * .74, .01, 12)).translate(o, 0, 0), 2); }
    else {
      ad(turn(new T.CylinderGeometry(wr * .73, wr * .73, .01, 20)).translate(s * .015, 0, 0), 5); ad(turn(new T.CylinderGeometry(wr * .46, wr * .46, .02, 16)).translate(s * .03, 0, 0), 6); ad(turn(new T.TorusGeometry(wr * .735, .011, 5, 26).rotateX(Math.PI / 2)).translate(o, 0, 0), 2); ad(turn(new T.CylinderGeometry(.045, .062, .035, 10)).translate(s * .075, 0, 0).applyMatrix4(new T.Matrix4()), 2);
      const five = c.L > 4.5 ? 5 : c.body == 'suv' ? 7 : 6, dbl = c.gr % 2 ? [0] : [-.15, .15]; for (let k = 0; k < five; k++) for (const d of dbl) { const b = new T.BoxGeometry(.03, wr * .7, .001, 1, 3, 1), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / (wr * .7) + .5, e = p.getZ(i) > 0 ? 1 : -1; p.setXYZ(i, p.getX(i) + s * (.012 - .034 * (1 - t) * (1 - t)), p.getY(i), e * (dbl.length > 1 ? .017 + .007 * t : .034 - .012 * Math.sin(t * Math.PI) + .012 * t)); } b.computeVertexNormals(); b.translate(0, wr * .38, 0).rotateX(k / five * 6.2832 + d).translate(s * .076, 0, 0); ad(b, 2); }
    }
    // vnitřek blatníku
    const w = new T.CylinderGeometry(Ra, Ra, .34, lod ? 8 : 14, 1, true, 0, Math.PI).rotateZ(Math.PI / 2); w.index.array.reverse(); G.push(tag(w.translate(s * (HW - .2), wr, z), 5)); G.push(tag(new T.PlaneGeometry(Ra * 2, Ra + .1).rotateY(s * Math.PI / 2).translate(s * (HW - .36), wr + Ra * .4, z), 5));
  }
  if (lod < 2) {
    G.push(tag(new T.BoxGeometry(c.W * .74, .06, c.L * .84).translate(0, gc + .05, 0), 5)); const my = belt + .07, mz = zc - .36;
    for (const s of [-1, 1]) { const mg = new T.SphereGeometry(1, lod ? 6 : 14, lod ? 4 : 10), mp = mg.attributes.position; for (let i = 0; i < mp.count; i++) { const f = v => Math.sign(v) * Math.pow(Math.abs(v), .55), z = f(mp.getZ(i)); mp.setXYZ(i, f(mp.getX(i)) * (.105 - .012 * z), f(mp.getY(i)) * (.066 - .012 * z), z < 0 ? z * .035 : z * .075); } mg.computeVertexNormals();
      G.push(tag(mg.translate(s * (HW + .085), my + .01, mz), 3)); G.push(tag(new T.BoxGeometry(.13, .03, .06).translate(s * (HW - .02), my - .05, mz + .01), 4)); if (!lod) G.push(tag(new T.PlaneGeometry(.165, .095).rotateY(Math.PI).translate(s * (HW + .085), my + .01, mz - .0365), 7)); }
    if (!lod) { for (const s of [-1, 1]) { const bp = lerp(zt, zc, .52); for (const z of [bp - .17, lerp(zt, bp, .3) + .16]) G.push(tag(new T.CapsuleGeometry(.012, .15, 2, 6).rotateX(Math.PI / 2).translate(s * (HW * .985), belt * .86, z), 3)); if (c.body == 'wagon' || c.body == 'suv' || c.body == 'box') G.push(tag(new T.CapsuleGeometry(.014, zr0 - zr1 - .45, 2, 6).rotateX(Math.PI / 2).translate(s * HW * .67, c.H - .022, (zr0 + zr1) / 2), 4)); G.push(tag(new T.BoxGeometry(.56, .014, .018).rotateZ(s * .03).rotateY(s * .1).translate(s * .3, top(zc - .06) + .03, zc - .1 ), 4)); }
      G.push(tag(new T.ConeGeometry(.03, .07, 5).scale(.7, 1, 2).translate(0, c.H + .02, zr1 + .2), 3)); G.push(tag(new T.BoxGeometry(HW * 1.24, .024, .13).translate(0, top(zr1) - .03, zr1 - .03), 3)); }
  }
  const o = mergeGeometries(G); o.setAttribute('normal', nor4(o.attributes.normal.array)); return o;
}

const GLSL = `varying vec4 vQ;varying vec3 vN,vL;flat varying float vE;flat varying float vB,vS;varying vec3 vV;uniform vec4 cA,cB,cS,cT;
 float bx(vec2 p,vec2 c,vec2 h,float w){vec2 d=smoothstep(h+w,h-w,abs(p-c));return d.x*d.y;}
 float rb(vec2 p,vec2 c,vec2 h,float r,float w){vec2 d=abs(p-c)-h+r;return smoothstep(w,-w,length(max(d,0.))+min(max(d.x,d.y),0.)-r);}
 // registrační značka: písmena z mřížky 5 × 7, písmeno Q se v Česku nepoužívá, takže žádná neodpovídá skutečnému vozu
 const int GA[12]=int[12](575022,135310,69919,67118,621634,34350,1001006,139528,476718,492620,541230,579149),GB[12]=int[12](14897,4484,14881,31812,2250,32286,6416,31778,14897,14897,14896,14897);
 float gly(int g,vec2 p){if(p.x<0.||p.y<0.||p.x>4.5||p.y>6.5)return 0.;int x=4-int(p.x),y=int(p.y);return float(((y<4?GA[g]>>(y*5+x):GB[g]>>((y-4)*5+x))&1));}
 vec3 plate(vec2 p,float s,float far){vec3 c=vec3(.74,.75,.74);float x=p.x+.2;if(x>.165)x-=.037;float i=floor(x/.054);if(i>=0.&&i<7.&&x>=0.&&(p.x+.2<.165||p.x+.2>.2)){int g=i==1.?10:i==2.?11:int(h1(vec2(i+2.,floor(s*977.)))*9.99);if(i==0.)g=1+int(s*7.9);
   vec2 q=vec2((x-i*.054)/.042*5.,(p.y+.038)/.076*7.)-.5,f=fract(q),b=floor(q);float v=mix(mix(gly(g,b),gly(g,b+vec2(1.,0.)),f.x),mix(gly(g,b+vec2(0.,1.)),gly(g,b+1.),f.x),f.y);c=mix(c,vec3(.02),mix(smoothstep(.38,.62,v),.5,far));}
  c=mix(c,vec3(.01,.06,.42),step(p.x,-.222));c=mix(c,vec3(.75,.6,.05),step(abs(length(p-vec2(-.241,.018))-.011),.003));return c*(1.-.5*smoothstep(.05,.054,abs(p.y)));}`;
const PAINTC = `vec3 c=diffuseColor.rgb;float y=vQ.y,z=vQ.z,s=vQ.w,ax=abs(vQ.x),w=length(fwidth(vQ.xyz))*.6+.0025,far=smoothstep(.01,.05,w),gl=0.,li=0.;vec3 lc=vec3(0.);xR=.22;
 if(vE>.5){float r=length(vL.yz-vec2(vQ.y,0.));if(vE<1.5){c=vec3(.021)*(r>vQ.y*.96?.8+.35*step(.5,fract(atan(vL.y-vQ.y,vL.z)*9.)):1.);xR=.92;}else if(vE<2.5){float k=smoothstep(.55,.95,abs(vN.x));c=mix(vec3(.05,.052,.055),vS>.62?vec3(.11,.112,.118):vec3(.52,.53,.55),k);xR=.26;}else if(vE>6.5){c=vec3(.03,.035,.04);xR=.02;}else if(vE<3.5){}else if(vE<4.5){c=vec3(.025);xR=.55;}else if(vE<5.5){c=vec3(.008);xR=1.;}else{c=vec3(.2)*(.8+.2*sin(r*300.));xR=.4;}}
 else{float B=cB.x,H=cB.y,E=cB.z,W=cB.w,cap=E-abs(z),u=ax+cap;bool side=s<1.&&cap>.001,front=z>0.;
  float ln=0.,bp=mix(cA.x,cA.w,.52),cp=mix(cA.x,bp,.3);
  // skla: boční mezi bokem a hranou střechy, čelní a zadní nahoře
  if(s>1.&&s<1.97){float g=smoothstep(1.07,1.09,s)*smoothstep(1.92,1.89,s)*smoothstep(cA.x-.02,cA.x+.06,z)*smoothstep(cA.w-.1,cA.w-.16,z);gl=g*smoothstep(.028-w,.028+w,abs(z-bp))*smoothstep(.026-w,.026+w,abs(z-cp));c=mix(c,vec3(.02),g*(1.-gl));float tr=smoothstep(1.02,1.03,s)*smoothstep(1.085,1.07,s)*smoothstep(cA.w,cA.w-.1,z)*smoothstep(cA.x-.1,cA.x,z);c=mix(c,cS.y<.5?vec3(.55,.56,.58):vec3(.02),tr);xR=mix(xR,.15,tr);}
  else if(s>=1.97&&cap>.03){float rw=mix(.82,.72,smoothstep(cA.w,cA.z,z))*W;if(z>cA.z-.02&&z<cA.w+.06){gl=smoothstep(cA.z-.01,cA.z+.03,z)*smoothstep(cA.w+.02,cA.w-.01,z);c=mix(c,vec3(.02),smoothstep(cA.w-.02,cA.w,z));}
   else if(z<cA.y+.02)gl=smoothstep(cA.y-.02,cA.y-.05,z)*smoothstep(cA.x+(cA.y-cA.x)*.12,cA.x+(cA.y-cA.x)*.2,z)*smoothstep(W*.68,W*.67,ax);
   if(z<cA.z-.25&&z>cA.y+.5&&vS<.35){float pr=rb(vec2(ax,z),vec2(0.,(cA.z-.3+cA.y+.55)*.5),vec2(W*.52,(cA.z-cA.y-.85)*.5),.08,w);gl=max(gl,pr);}
   if(z>cA.w+.08){ln=smoothstep(w+.004,0.,abs(ax-W*(.86-.1*(z-cA.w)/(E-cA.w))));c*=1.-.03*smoothstep(.02,.0,abs(ax-W*.45-.12*(E-z)));}}
  if(side){
   float dr=min(abs(z-bp),min(abs(z-mix(bp,cA.w,.97)),abs(z-cp+.12*smoothstep(B*.7,B*.4,y))));ln=max(ln,smoothstep(w+.004,0.,dr)*step(cT.w+.1,y)*step(cp-.2,z)*step(z,cA.w));ln=max(ln,smoothstep(w+.004,0.,abs(y-cT.w-.11))*step(cp-.1,z)*step(z,mix(bp,cA.w,.97)));
   ln=max(ln,.8*smoothstep(w+.004,0.,abs(z-E+.52))*step(y,B));float fu=length(vec2(z-cp+.28,y-B*.86));ln=max(ln,step(vQ.x,0.)*.7*smoothstep(w+.003,0.,abs(fu-.075)));
   for(int i=0;i<2;i++){float q=length(vec2(z-(i==0?cS.w:-cS.w),y-cT.x));c=mix(c,vec3(.03),smoothstep(cT.y+cT.z+w,cT.y+cT.z-w,q));if(cT.y<.01)c=mix(c,vec3(.012),smoothstep(cT.x+.05+w,cT.x+.05-w,q));}
   float sk=smoothstep(cT.w+.085+cT.z+w,cT.w+.085+cT.z-w,y)*step(z,cS.w+cT.y);c=mix(c,vec3(.03),sk*step(.02,cT.z));xR=mix(xR,.6,sk*step(.02,cT.z));
   c=mix(c,vec3(.5,.16,.02),bx(vec2(z,y),vec2(E-.62,B*.8),vec2(.05,.014),w));}
  c*=1.-.62*ln*(1.-.6*far);
  if(front&&u<W*1.45&&s<1.02){float h=B*.81;vec2 q=vec2(u,y);
   float tp=smoothstep(W*.5,W*1.3,u),lm=cS.x<.5?bx(q,vec2(W*.86,h+.02+.035*tp),vec2(W*.33,.062-.02*tp),w):cS.x<1.5?max(bx(q,vec2(W*.86,h+.075+.02*tp),vec2(W*.34,.02),w),rb(q,vec2(W*.8,h-.11),vec2(W*.16,.05),.03,w)):cS.x<2.5?bx(q,vec2(W*.92-(y-h)*.5,h+.02),vec2(W*.24,.085),w):rb(q,vec2(W*.88,h+.01),vec2(W*.22,.075),.03,w);
   float gr=cS.y<.5?rb(q,vec2(0.,h-.02),vec2(W*.47,.115),.05,w):cS.y<1.5?bx(q,vec2(0.,h+.0),vec2(W*.6,.055),w):cS.y<2.5?bx(q,vec2(0.,h+.045),vec2(W*.55,.012),w):rb(q,vec2(0.,h-.17),vec2(W*.66-(y-h)*.4,.13),.05,w);
   float lo=rb(q,vec2(0.,.36),vec2(W*(.66+.3*(y-.36)),.075),.03,w),bz=cS.y<.5?rb(q,vec2(0.,h-.02),vec2(W*.47+.018,.133),.06,w)-gr:0.;
   float cell=cS.y<.5?smoothstep(.2,.45,abs(fract(vQ.x*19.)-.5)):cS.y>2.5?smoothstep(.1,.3,abs(fract(vQ.x*14.+floor(y*22.)*.5)-.5))*smoothstep(.1,.3,abs(fract(y*22.)-.5)):smoothstep(.15,.4,abs(fract(y*26.)-.5));
   ln=smoothstep(w+.004,0.,abs(y-h-.135))*step(u,W*.95);c*=1.-.5*ln;c=mix(c,vec3(.62),max(bz,0.));xR=mix(xR,.12,bz);c=mix(c,vec3(.012)+.07*cell*(1.-far)+.025*far,max(gr,lo));xR=mix(xR,.45,max(gr,lo));
   c=mix(c,vec3(.03),smoothstep(cT.w+.055+w,cT.w+.055-w,y));{float r=length(q-vec2(0.,h+.1));c=mix(c,mix(vec3(.03,.035,.04),vec3(.62,.63,.65),smoothstep(.035,.04,r)),smoothstep(.05+w,.05-w,r));xR=mix(xR,.12,step(r,.05));}
   // světlomet: tmavé pouzdro, čočky a denní svícení
   if(lm>0.){vec2 e=q+vV.xy/max(.25,abs(vV.z))*.035;float pj=0.;for(int i=0;i<2;i++){float r=length(e-vec2(W*(cS.x<1.5&&cS.x>.5?.74+.12*float(i):.74+.16*float(i)),cS.x>.5&&cS.x<1.5?h-.11:h+.015));pj=max(pj,smoothstep(.042,.034,r)*(.35+.65*smoothstep(.034,.02,r)));}
    float dl=cS.x<1.5&&cS.x>.5?step(h+.04,y):max(smoothstep(.012,.006,abs(y-h+.03-.035*tp)),smoothstep(.012,.006,abs(u-W*1.12)));vec3 k=vec3(.05,.055,.06)+.5*pj+.55*dl;c=mix(c,k,lm);xR=mix(xR,.05,lm);li=lm*max(pj,dl*.8);lc=vec3(1.,.97,.9);}
   vec2 pq=vec2(vQ.x,y-(cS.y>2.5?h-.19:.47));float pl=rb(pq,vec2(0.),vec2(.26,.056),.01,w);if(pl>0.){c=mix(c,plate(pq,vS,far),pl);xR=mix(xR,.4,pl);}}
  if(!front&&u<W*1.4&&s<1.08){float h=B*.93;vec2 q=vec2(u,y);
   float lm=cS.z<.5?max(bx(q,vec2(W*.92,h-.005),vec2(W*.36,.04),w),bx(q,vec2(W*1.02,h-.055),vec2(W*.16,.08),w)):cS.z<1.5?max(bx(q,vec2(0.,h),vec2(W*1.2,.02),w),bx(q,vec2(W*.98,h-.025),vec2(W*.27,.055),w)):rb(q,vec2(W*1.,h-.05),vec2(W*.17,.12),.03,w);
   ln=max(smoothstep(w+.004,0.,abs(y-.6))*step(u,W*.98),smoothstep(w+.004,0.,abs(u-W*.88))*step(.6,y));c*=1.-.6*ln*(1.-.6*far);c=mix(c,vec3(.03),smoothstep(cT.w+.17+w,cT.w+.17-w,y));c=mix(c,vec3(.012)+.04*step(.5,fract(vQ.x*9.))*(1.-far),rb(q,vec2(0.,.3),vec2(W*.62,.055),.03,w));c=mix(c,vec3(.55,.56,.58),max(0.,rb(q,vec2(W*.7,.3),vec2(W*.13,.034),.02,w)-rb(q,vec2(W*.7,.3),vec2(W*.13-.012,.022),.015,w)));c=mix(c,vec3(.35,.02,.02),bx(q,vec2(W*.8,.44),vec2(W*.13,.014),w));
   {float r=length(q-vec2(0.,h-.02));c=mix(c,mix(vec3(.03,.035,.04),vec3(.62,.63,.65),smoothstep(.031,.036,r)),smoothstep(.045+w,.045-w,r));}
   if(lm>0.){vec2 e=q+vV.xy/max(.25,abs(vV.z))*.03;float a=cS.z>1.5?abs(e.y-h+.05)-.085:cS.z>.5?abs(e.y-h+.02)-.02:abs(e.y-h+.012)-.018,ld=smoothstep(.009,.004,abs(a)),rf=smoothstep(.45,.2,max(abs(fract(e.x*42.)-.5),abs(fract(e.y*42.)-.5))),rv=bx(e,vec2(W*.84,h-.03),vec2(.05,.012),w);float fn=.5+.5*smoothstep(.0,.05,abs(fract(e.x*9.)-.5));
    c=mix(c,mix(vec3(.13,.004,.006)+vec3(.12,.006,.008)*rf*fn,vec3(.42,.02,.022),ld),lm*(1.-far));c=mix(c,vec3(.5,.49,.47),rv*lm*step(cS.z,.5)*(1.-far));c=mix(c,vec3(.2,.008,.01),lm*far);xR=mix(xR,.05,lm);li=lm*mix(.25+ld,.8,far);lc=vec3(1.,.03,.015)*(.35+1.5*vB);}
   vec2 pq=vec2(-vQ.x,y-(cS.z<1.5?h-.17:.5));float pl=rb(pq,vec2(0.),vec2(.26,.056),.01,w);if(pl>0.){c=mix(c,plate(pq,vS,far),pl);xR=mix(xR,.4,pl);xE+=vec3(.5)*pl*night*max(0.,1.-abs(min(vB,0.))*1.);}}
  // zašpiněný spodek a za sklem opěradla
  c=mix(c,vec3(.16,.15,.135),(1.-gl)*(1.-li)*smoothstep(.75,.2,y)*(.22+.3*vS)*(.5+.5*ns(vQ.zy*vec2(3.,9.))));
  if(gl>0.){vec3 v=normalize(vV);vec3 p=vQ.xyz+v*.3/max(.35,max(abs(v.x),abs(v.z)*.8));float st=0.;for(int i=0;i<2;i++){float sz=mix(cA.x,cA.w,i==0?.66:.3);st=max(st,smoothstep(.16,.1,abs(p.z-sz+(p.y-B)*.25))*step(p.y,B+(H-B)*.42)+smoothstep(.1,.07,length(vec2(p.z-sz+.04,(p.y-B-(H-B)*.55)*.9)))*step(.12,abs(p.x)));}
   vec3 k=mix(vec3(.01,.013,.015),vec3(.028,.027,.026),clamp(st,0.,1.)*(1.-far));c=mix(c,k,gl);xR=mix(xR,.03,gl);c=mix(c,vec3(.85,.88,.92),0.);}}
 float sw=snow*smoothstep(.55,.9,vN.y)*step(vB,-.5)*step(vE,.5);c=mix(c,vec3(.86,.89,.93),sw);xR=mix(xR,.9,sw);diffuseColor.rgb=c;xE+=c*lampL(1.)*1.1+li*lc*(vB<0.?0.:(night*2.8+.16+max(vB,0.)*.6));`;

export class CarFleet {
  constructor(patch, std, near = 46, far = 400, reach = 110) {
    this.group = new T.Group(); this.r1 = reach * reach; this.r0 = reach > 100 ? 1100 : 450; const few = reach < 100;
    this.models = CARS.map(c => {
      const [t0, r1, r0, t1, bh] = BODY[c.body], Z = k => (k - .5) * c.L, wr = wheelR(c), clad = c.body == 'suv' || c.body == 'box';
      const mats = [0, 1, 2].map(l => patch(std({roughness: .3, envMapIntensity: 1.2}), {
        k: 'car', u2: {cA: {value: new T.Vector4(Z(t0), Z(r1), Z(r0), Z(t1))}, cB: {value: new T.Vector4(c.H * bh, c.H, c.L / 2, c.W / 2)}, cS: {value: new T.Vector4(c.fl, c.gr, c.rl, c.wb / 2)}, cT: {value: new T.Vector4(wr, l > 1 ? 0 : wr + .06, clad ? .055 : .008, clad ? .25 : .19)}},
        vd: 'attribute vec4 q;attribute float em;attribute vec3 brk;varying vec4 vQ;varying vec3 vN,vL;flat varying float vE;flat varying float vB,vS;varying vec3 vV;',
        v: `vQ=q;vN=normal;vE=em;vB=brk.x;vS=brk.z;vL=vec3(position.x,position.y,position.z-q.z);if(em>.5&&em<2.5||em>5.5&&em<6.5){float a=brk.y/q.y,ca=cos(a),sa=sin(a);vec2 d=vec2(position.y-q.y,position.z-q.z);d=vec2(d.x*ca-d.y*sa,d.x*sa+d.y*ca);transformed.y=q.y+d.x;transformed.z=q.z+d.y;vec3 nn=vec3(normal.x,normal.y*ca-normal.z*sa,normal.y*sa+normal.z*ca);transformedNormal=normalMatrix*(mat3(instanceMatrix)*nn);vNormal=normalize(transformedNormal);}{vec3 wd=(instanceMatrix*vec4(transformed,1.)).xyz-cameraPosition;vV=wd*mat3(instanceMatrix);}`,
        fd: GLSL, c: PAINTC
      }));
      const mk = (lod, cap) => { const m = new T.InstancedMesh(carGeo(c, lod), mats[lod], cap), a = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3); a.setUsage(T.DynamicDrawUsage); m.geometry.setAttribute('brk', a); m.setColorAt(0, new T.Color(1, 1, 1)); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor.setUsage(T.DynamicDrawUsage); freeGeo(m.geometry); m.frustumCulled = false; m.castShadow = lod < 2; m.receiveShadow = false; m.count = 0; this.group.add(m); return {m, a, cap}; };
      return [mk(0, few ? 6 : 14), mk(1, near), mk(2, far)];
    });
    this.col = new T.Color();
  }
  begin(cx, cz) { this.cx = cx; this.cz = cz; for (const p of this.models) for (const q of p) q.m.count = 0; }
  // brake: 0 jede, 1 brzdí, -1 zaparkované (nesvítí); way ujetá dráha pro otáčení kol
  put(model, paint, M, brake, way = 0) {
    const e = M.elements, d = (e[12] - this.cx) ** 2 + (e[14] - this.cz) ** 2, p = this.models[model]; let l = d < this.r0 ? 0 : d < this.r1 ? 1 : 2; while (l < 2 && p[l].m.count >= p[l].cap) l++; const q = p[l]; if (q.m.count >= q.cap) return;
    const i = q.m.count++, s = Math.abs(Math.sin(paint * .013 + model * 7.7)) * 97; q.m.setMatrixAt(i, M); q.m.setColorAt(i, this.col.setHex(paint)); q.a.setXYZ(i, brake, way % 1e3, s % 1);
  }
  end() { for (const p of this.models) for (const q of p) { const n = q.m.count; if (q.m.visible = n > 0) { part(q.m.instanceMatrix, n); part(q.m.instanceColor, n); part(q.a, n); } } }
}
