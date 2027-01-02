// Rákos a orobinec v mělčině u břehů rybníků a řeky mimo střed města a balvany u hladiny. Kde jsou a jak hustě, je odhad.
import * as T from 'three';
import {tiled} from './street.js';
const rnd = i => { const x = Math.sin(i * 91.7 + 4.3) * 43758.5453; return x - Math.floor(x); }, hash = (x, y) => rnd(x * 12.9898 + y * 78.233);

// trs: stébla s ohnutými listy, latami a doutníky; barva vrcholu nese [výška, druh dílu, náhoda], tn posun do šířky
function clump(n, seed) {
  const P = [], N = [], C = [], W = []; let k = seed; const r = () => rnd(k++);
  const strip = (pts, w, kind, h, t) => { const a = r() * 6.28, wx = Math.cos(a), wz = Math.sin(a); for (let i = 1; i < pts.length; i++) { const A = pts[i - 1], B = pts[i], f = q => w * (kind == 1 ? [.45, 1, 0][q] : kind ? 1 : 1 - (q / (pts.length - 1)) ** 2), a0 = f(i - 1), b0 = f(i); for (const [p, s, u] of b0 > 1e-4 ? [[A, -1, a0], [A, 1, a0], [B, 1, b0], [A, -1, a0], [B, 1, b0], [B, -1, b0]] : [[A, -1, a0], [A, 1, a0], [B, 0, 0]]) { P.push(...p); N.push(p[0] * .5, 1, p[2] * .5); C.push(p[1] / 2.2, kind / 2, t); W.push(wx * s * u, wz * s * u); } } };
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * .62, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 1.15 + r() * .95, lx = (r() - .5) * .3, lz = (r() - .5) * .3, t = r(), at = q => [x + lx * q * q, h * q, z + lz * q * q];
    strip([at(0), at(.55), at(1)], .009, 0, h, t);
    for (let j = 0; j < 3; j++) { const q = .25 + .22 * j + r() * .12, b = r() * 6.28, L = .35 + r() * .3, p = at(q); strip([p, [p[0] + Math.cos(b) * L * .45, p[1] + L * .5, p[2] + Math.sin(b) * L * .45], [p[0] + Math.cos(b) * L, p[1] + L * .42, p[2] + Math.sin(b) * L]], .013, 0, h, t); }
    if (i % 5 == 0) { const p = at(.9); strip([p, [p[0], p[1] + .17, p[2]]], .013, 2, h, t); } else if (i % 5 < 3) { const p = at(.93); strip([p, [p[0] + lx * .3, p[1] + .13, p[2]], [p[0] + lx * .8, p[1] + .25, p[2] + lz * .4]], .03, 1, h, t); }
  }
  const g = new T.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['tn', W, 2]]) g.setAttribute(n, new T.Float32BufferAttribute(a, s)); g.computeBoundingSphere(); return g;
}

// kde: souvislé porosty podél břehu; E je seznam úseků [x, y, normála do souše x, y, délka, hladina, rybník, smí tu být rákos]
export function places(E, wet, bad, mobile) {
  const O = []; for (const [x, y, nx, ny, L, w, pond, ok] of E) {
    if (!ok || L < 3.5) continue;
    const n = Math.max(1, Math.round(L / (mobile ? 1.5 : 1.05))); for (let i = 0; i < n; i++) { const t = (i + .5) / n * L, X = x - ny * t, Y = y + nx * t, u = X / 23, v = Y / 23, a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b, m = (hash(a, b) * (1 - f) + hash(a + 1, b) * f) * (1 - g) + (hash(a, b + 1) * (1 - f) + hash(a + 1, b + 1) * f) * g, k = m - (pond ? .5 : .6); if (k < 0) continue;
      const rows = 1 + (k > .06) + (k > .14); for (let j = 0; j < rows; j++) { const s = hash(X * 3 + j, Y), d = .15 + j * .75 + s * .5, px = X - nx * d - ny * (s - .5), py = Y - ny * d + nx * (s - .5); if (wet(px - nx * 1.5, py - ny * 1.5) && !bad(px, py)) O.push([px, py, w - .25, s, Math.min(1, .72 + k * 2) * (.85 + .3 * hash(Y, X + j))]); } }
  } return O;
}

const MAT = {};   // jeden materiál pro rákos i trsy na břehu (park432.js); dim ztmavení suchých stébel (stařina na mezích)
export const reedMat = (patch, std, dim = 1) => MAT[dim] ??= patch(std({
side: T.DoubleSide}), {k: dim < 1 ? 'mez' : 'reed', vd: 'attribute vec3 color;attribute vec2 tn;uniform float time,gust,mo;uniform vec2 wnd;varying vec3 vC;',
    // zdálky se stébla rozšíří, jinak by se třpytila; na jaře raší zelená, od října slámová
    v: `{vec3 o=instanceMatrix[3].xyz;float D=distance(o,cameraPosition);transformed.xz+=tn*(1.+D*(color.g>.4&&color.g<.9?.012:.035));float a=color.r*color.r*(.05+.3*gust),s=sin(time*1.5+o.x*.35+o.z*.27+color.b*2.);mat2 R=mat2(instanceMatrix[0].x,instanceMatrix[2].x,instanceMatrix[0].z,instanceMatrix[2].z);transformed.xz+=(normalize(wnd+vec2(.01,.02))*(.6+.6*s)*a)*R;
     float g=smoothstep(3.3,4.7,mo+color.b*.4)*(1.-smoothstep(8.7,10.,mo+color.b*.5));vec3 dry=mix(vec3(.3,.235,.13),vec3(.4,.335,.215),color.b),c=mix(dry,mix(vec3(.085,.135,.035),vec3(.13,.18,.055),color.b),g);c=color.g>.9?mix(vec3(.17,.1,.05),vec3(.1,.055,.025),g):color.g>.4?mix(vec3(.34,.29,.2),vec3(.19,.15,.085),g):c;vC=c*mix(.3,1.05,smoothstep(.05,.55,color.r))${dim < 1 ? `*mix(${dim.toFixed(2)},1.5,g)` : ''};}`,
    fd: 'varying vec3 vC;', n: 'normal=normalize(vNormal);', c: `diffuseColor.rgb=mix(vC,vec3(.8,.83,.87),snow*.35);xE=diffuseColor.rgb*lampL(.5);`});
export function reeds(O, patch, std, cells, mobile, w = 1.05, dim = 1) {   // w šířka trsu
  const m = reedMat(patch, std, dim);
  return tiled(O, clump(mobile ? 11 : 17, 7), m, cells, mobile ? 75 : 150, (M, [x, y, z, s, h]) => { M.makeRotationY(s * 6.28); M.scale(new T.Vector3(w, h, w)).setPosition(x, z, -y); }, false, 120);
}

// balvany vypadlé ze záhozu rozbijí rovnou čáru hladiny; u rybníků jen tu a tam
export function stones(E, mobile) {
  const O = []; for (const [x, y, nx, ny, L, w, pond] of E) { if (mobile && Math.hypot(x, y) > 2200) continue; const n = L * (pond ? .16 : 1.15) * (mobile ? .5 : 1), c = Math.floor(n + hash(x, y)); for (let i = 0; i < c; i++) { const a = hash(x + i * 3.1, y), b = hash(y + i, x), t = (i + a) / c * L, s = .13 + .3 * b * b * (pond ? .6 : 1), d = a * .55 - .2; O.push([x - ny * t - nx * d, y + nx * t - ny * d, w - s * .3, s, a + b]); } } return O;
}
export function rocks(O, patch, std, cells, mobile) {
  const g = new T.DodecahedronGeometry(1, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .78 + .4 * hash(Math.round(x * 50), Math.round(y * 50 + z * 90)); p.setXYZ(i, x * k, y * k * .72, z * k); } g.deleteAttribute('uv'); g.computeVertexNormals();
  const m = patch(std({}), {k: 'rock', b: 1, v: 'vS=fract(dot(instanceMatrix[3].xz,vec2(.73,1.91)));vY=(instanceMatrix*vec4(transformed,1.)).y-instanceMatrix[3].y;vU=position;', vd: 'flat varying float vS;varying float vY;varying vec3 vU;', fd: 'flat varying float vS;varying float vY;varying vec3 vU;',
    c: `float D=distance(vW,cameraPosition),nr=smoothstep(45.,10.,D),n=ns(vU.xy*2.6+vU.z*2.1+vS*40.)*.6+ns(vU.xz*7.+vU.y*6.+vS*20.)*.4,fg=ns(mod(vW.xz,41.)*34.+vW.y*29.);vec3 c=mix(vec3(.25,.24,.222),vec3(.125,.122,.115),vS)*(.6+.75*n)*mix(1.,.75+.5*fg,nr);c=mix(c,vec3(.1,.115,.05),.6*smoothstep(.55,.75,n+.12*vU.y));float wl=smoothstep(.03,.17,vY+n*.06);c*=mix(vec3(.38,.4,.32),vec3(1.),wl);xR=mix(.7,.93,wl);xB=(n*.02+fg*.004)*nr;c*=mix(1.,.75,wet);diffuseColor.rgb=c;xE=c*lampL(0.)*1.2;`});
  return tiled(O, g, m, cells, mobile ? 60 : 110, (M, [x, y, z, s, r]) => { M.makeRotationY(r * 9.7); M.scale(new T.Vector3(s * (1 + .5 * (r % .7)), s, s)).setPosition(x, z, -y); }, false, 120);
}
