// Vyšlapané cestičky přes sídlištní trávníky: od chodníku kolem klepadel, prolézaček a sušáků na druhou stranu. Vedení i podoba jsou odhad.
import * as T from 'three';
import {pause} from './pace.js';

export const WORN = [];   // osy cestiček [x, y, x, y, …], tráva na nich neroste (grass.js)
const rnd = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };

export async function worn(at, {g, zat, surf, jn, lawn, solid, tree, road, patch, std, cells, rest}) {
  const M = new Map(), done = [], grass = (x, y) => lawn(x, y) && !solid(x, y, .35)[2] && !road(x, y, .2) && !tree(x, y, .3); let n = 0;
  for (const [x, y] of at) {
    if (++n % 4 == 0) await pause(); if (n % 200 == 0) await rest();
    if (done.some(p => Math.hypot(p[0] - x, p[1] - y) < 13)) continue;
    // nejkratší volný směr ke zpevněné ploše a k němu druhý, který vede pryč
    const a0 = rnd(x, y) * .7, R = []; for (let k = 0; k < 10; k++) { const a = a0 + k * Math.PI / 5, c = Math.cos(a), s = Math.sin(a); for (let d = 1.6; d < 27; d += 1.2) { const X = x + c * d, Y = y + s * d; if (surf(X, Y) > .05 || jn(X, Y)) { let e = d; while (e > d - 1.2 && (surf(x + c * e, y + s * e) > .05 || jn(x + c * e, y + s * e))) e -= .2; R.push([e, c, s]); break; } if (!grass(X, Y)) break; } }
    let b = null, l = 1e9; for (const p of R) for (const q of R) { const t = p[1] * q[1] + p[2] * q[2], e = p[0] + q[0] + t * 9; if (t < .1 && e < l) { l = e; b = [p, q]; } }
    if (!b && R.length) { R.sort((p, q) => p[0] - q[0]); b = [R[0], [0, 1, 0]]; } if (!b || b[0][0] + b[1][0] < 4) continue; done.push([x, y]);
    const [p, q] = b, A = [x + p[1] * p[0], y + p[2] * p[0]], C = [x + q[1] * q[0], y + q[2] * q[0]], B = [x + (rnd(y, x) - .5), y + .9], m = Math.max(4, Math.round((p[0] + q[0]) / .9)), L = [];
    for (let i = 0; i <= m; i++) { const t = i / m, u = 1 - t, w = .28 * Math.sin(i * 1.1 + x) * Math.min(1, 4 * t * u); L.push(u * u * A[0] + 2 * u * t * B[0] + t * t * C[0] + w * (A[1] - C[1]) / 20, u * u * A[1] + 2 * u * t * B[1] + t * t * C[1] + w * (C[0] - A[0]) / 20); }
    let ok = true; for (let i = 4; i < L.length - 4; i += 2) if (!lawn(L[i], L[i + 1]) || solid(L[i], L[i + 1], .1)[2]) { ok = false; break; } if (!ok) continue; WORN.push(L);
    const k = Math.floor(x / 160) * 4096 + Math.floor(y / 160), G = M.get(k) || M.set(k, {P: [], Q: [], I: []}).get(k), W = .62 + .3 * rnd(x, x);
    for (let i = 0; i <= m; i++) { const j = Math.min(i, m - 1) * 2, dx = L[j + 2] - L[j], dy = L[j + 3] - L[j + 1], h = Math.hypot(dx, dy) || 1, X = L[i * 2], Y = L[i * 2 + 1], o = G.P.length / 3; for (const e of [-1, 1]) { const u = X - dy / h * e * W, v = Y + dx / h * e * W; G.P.push(u, zat(u, v) + .05, -v); G.Q.push(e, i == 0 || i == m ? 1 : 0, 0, 0); } if (i) G.I.push(o - 2, o, o - 1, o - 1, o, o + 1); }
  }
  const mat = patch(std({polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3}), {k: 'worn', vd: 'attribute vec4 q;varying vec2 vQ;', v: 'vQ=q.xy;', fd: 'varying vec2 vQ;',
    c: `float n=ns(vW.xz*1.7)*.5+ns(vW.xz*7.)*.3+ns(vW.xz*23.)*.2,e=abs(vQ.x)+.55*vQ.y;if(e>.35+.75*n)discard;
     vec3 c=mix(vec3(.17,.135,.095),vec3(.27,.225,.165),n)*(.85+.3*ns(vW.xz*61.));c=mix(c,vec3(.085,.1,.04),smoothstep(-.25,.25,e-.25-.6*ns(vW.xz*3.1+9.))*.75);
     c*=1.-.35*wet;c=mix(c,vec3(.8,.84,.88),snow*(.35+.5*n));diffuseColor.rgb=c;xR=mix(.95,.5,wet*(1.-e));xE=c*lampL(0.)*1.05;`});
  for (const {P, Q, I} of M.values()) { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('q', new T.BufferAttribute(new Int8Array(Q), 4)); b.setIndex(I); b.computeVertexNormals(); { const n = b.attributes.normal, a = new Int8Array(n.count * 4); for (let i = 0; i < n.count; i++) for (let c = 0; c < 3; c++) a[i * 4 + c] = n.array[i * 3 + c] * 127; b.setAttribute('normal', new T.BufferAttribute(a, 4, true)); } b.computeBoundingSphere(); const c = b.boundingSphere.center, h = new T.Mesh(b, mat); h.receiveShadow = true; h.renderOrder = 1; h.visible = false; g.add(h); cells.push({hi: h, x: c.x, z: c.z, d: 260}); }
}
