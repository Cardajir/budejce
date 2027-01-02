// Parky: povrch mlatových a vyšlapaných cest, trsy trávy na hraně břehu. Rozmístění zrn, listí, skvrn i trsů je odhad; cesty a břehy jsou z mapy.
import * as T from 'three';
import {tiled} from './street.js';
import {reedMat} from './reeds.js';
const hash = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };

// w poloha na zemi, x napříč cestou, e od kraje, hl = vyšlapaná hlína (jinak mlat), ro = cesta s osou (ne plocha)
export const MLAT = `void mlat(inout vec3 c,inout float R,vec2 w,float x,float e,bool hl,bool ro){
 float fm=max(fwidth(w.x),fwidth(w.y)),n1=ns(w*.37+3.),n2=ns(w*1.9),n3=ns(w*8.),nr=smoothstep(.05,.012,fm),nb=smoothstep(.014,.004,fm);
 c=hl?mix(vec3(.16,.125,.085),vec3(.235,.195,.145),n1*.6+n2*.4):mix(vec3(.2,.18,.145),vec3(.285,.26,.212),n1*.55+n2*.45);c*=.86+.28*n3;
 // ušlapaný střed je hladší a tmavší, u kraje leží vyježděné kamínky
 float kr=ro?smoothstep(.55,.15,e+(n2-.5)*.4):.25,st=ro?smoothstep(.75,.2,abs(x)+(ns(w*.8+7.)-.5)*.7):0.;c*=1.-.13*st;
 vec2 g=w*38.,i=floor(g);float h=h1(i),s=smoothstep(.46,.3,length(fract(g)-.5-.35*(vec2(h1(i+3.),h1(i+7.))-.5))/(.5+.5*fract(h*31.))),on=step(1.-(hl?.1:.22)-.4*kr*(hl?.4:1.),h);
 c*=1.+on*s*nr*(fract(h*97.)>.45?.38:-.34);
 if(nb>0.){vec2 q=w*115.;c*=1.+nb*(h1(floor(q))-.5)*(hl?.3:.55);}
 // vlhká místa a stružky po dešti
 float d=smoothstep(.56,.74,ns(w*.53+21.)*.65+ns(w*2.9)*.35);c*=1.-.3*d;
 // u kraje hlína, drn a mech
 if(ro)c=mix(c,mix(vec3(.085,.07,.05),vec3(.07,.085,.032),smoothstep(.4,.65,n2))*(.65+.7*n3),smoothstep(.34,.06,e+(n3-.5)*.22+(n2-.5)*.25)*.8);
 R=mix(.95,.55,wet);}`;

// trs ostřice: obloukem převislá stébla; stejná pole jako rákos, aby se dal použít tentýž materiál
function tuft(n) {
  const P = [], N = [], C = [], W = []; let k = 3; const r = () => hash(k++, 1.7);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + r(), d = .04 + r() * .11, L = .2 + r() * .32, h = .3 + r() * .34, t = r(), ca = Math.cos(a), sa = Math.sin(a), at = q => [ca * (d + L * q * q), h * q * (1.25 - .55 * q * q), sa * (d + L * q * q)], w = .0055, pt = [at(0), at(.45), at(.8), at(1)];
    for (let j = 1; j < 4; j++) { const A = pt[j - 1], B = pt[j], u = [1, .9, .6, 0][j - 1] * w, v = [1, .9, .6, 0][j] * w, q0 = [0, .45, .8, 1][j - 1], q1 = [0, .45, .8, 1][j]; for (const [p, s, q] of v ? [[A, -u, q0], [A, u, q0], [B, v, q1], [A, -u, q0], [B, v, q1], [B, -v, q1]] : [[A, -u, q0], [A, u, q0], [B, 0, q1]]) { P.push(...p); N.push(ca * .5, 1, sa * .5); C.push(.12 + .6 * q, 0, t); W.push(-sa * s, ca * s); } }
  }
  const g = new T.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['tn', W, 2]]) g.setAttribute(n, new T.Float32BufferAttribute(a, s)); g.computeBoundingSphere(); return g;
}
// E: úseky břehu z water.js [x, y, normála do souše x, y, délka, hladina, rybník]; u dlážděného svahu místo hladiny výška jeho horní hrany na obou koncích
export function sedge(E, zat, bad, patch, std, cells, mobile) {
  const O = []; for (const [x, y, nx, ny, L, w, pond, top] of E) {
    if (Math.hypot(x, y) > 2000) continue; const g = (pond ? .55 : .9) * (mobile ? 2 : 1), n = Math.round(L / g); for (let i = 0; i < n; i++) { const a = hash(x + i * 3.7, y), b = hash(y - i * 1.3, x), t = (i + a) / n * L, X0 = x - ny * t, Y0 = y + nx * t; if (b > .35 + .6 * hash(Math.floor(X0 / 5), Math.floor(Y0 / 5))) continue; const lip = typeof top == 'number', d = (lip ? -.1 : .02) + (lip ? .35 : .5) * hash(b * 91, a * 57), X = X0 + nx * d, Y = Y0 + ny * d; if (!bad(X, Y)) O.push([X, Y, lip ? w + (top - w) * t / L - .03 : Math.min(w + .93 * d, Math.max(zat(X, Y), w + .12)) - .04, a, .55 + (lip ? .35 : .75) * b + .3 * a]); }
  }
  return tiled(O, tuft(mobile ? 12 : 22), reedMat(patch, std), cells, mobile ? 38 : 75, (M, [x, y, z, s, h]) => { M.makeRotationY(s * 6.28); M.scale(new T.Vector3(h, h, h)).setPosition(x, z, -y); }, false, 120);
}
