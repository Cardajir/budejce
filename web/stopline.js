// Žlutá čára u obrubníku v prostoru zastávky a zasklení přístřešku. Poloha zastávky je skutečná, čára sama je odhad.
import * as T from 'three';
import {freeGeo} from './mem.js';

// čára jde 0,3 m od skutečné hrany obrubníku z junctions.json, 17 m před označník a 2 m za něj; přes přechod se přeruší
export function stopLines(list, {gs, zat, cells, G}) {
  const m = new Map(), W = .06, R = new Map(), rows = k => R.get(k) || R.set(k, [...gs.J.get(k)?.kerb || []].filter(q => q[6] == 1)).get(k); let n = 0;
  for (const p of list) {
    const [, x, y, h] = p, c = Math.cos(h), s = Math.sin(h), K = new Set(), S = [], cut = [];
    for (let u = -96; u < 97; u += 32) K.add(gs.key(x + c * u, y + s * u));   // dlouhý úsek obrubníku je zapsaný ve čtverci svého středu
    for (let u = -16; u < 5; u += 8) for (const d of [-4, 0, 4]) { const X = x + c * u + s * d, Y = y + s * u - c * d; for (const q of gs.marks.get(Math.floor(X / 40) * 4096 + Math.floor(Y / 40)) || []) if (q.w) { const u = (q.x - x) * c + (q.y - y) * s; if (Math.abs((q.x - x) * s - (q.y - y) * c) < 9) cut.push(u); } }
    for (const k of K) for (const [A, B, nA, nB] of rows(k)) {
      const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), e = (dx * c + dy * s) / (L || 1); if (L < .2 || Math.abs(e) < .9) continue;
      const u0 = (A[0] - x) * c + (A[1] - y) * s, o = (A[0] - x) * s - (A[1] - y) * c, v = o + (dx * s - dy * c) * Math.min(1, Math.max(0, -u0 / e / L)); if (v < -6 || v > 1.5) continue;   // obrubník vlevo od označníku
      let a = (-17 - u0) / e / L, b = (2 - u0) / e / L; if (a > b) [a, b] = [b, a]; a = Math.max(0, a); b = Math.min(1, b); if (b - a < .01) continue;
      const k = Math.ceil((b - a) * L / 3.5); for (let i = 0; i < k; i++) { const t = a + (b - a) * i / k, r = a + (b - a) * (i + 1) / k, um = u0 + (t + r) / 2 * L * e; if (cut.some(q => Math.abs(q - um) < 4.5)) continue; const g = (t, w) => [A[0] + dx * t - (nA[0] + (nB[0] - nA[0]) * t) * w, A[1] + dy * t - (nA[1] + (nB[1] - nA[1]) * t) * w]; S.push([g(t, .3 - W - .06), g(r, .3 - W - .06), g(r, .3 + W + .06), g(t, .3 + W + .06), t * L, r * L, h]); }
    }
    if (!S.length) continue; n++; const k = Math.floor(x / 260) * 4096 + Math.floor(y / 260), C = m.get(k) || m.set(k, {S: [], x: 0, z: 0, n: 0}).get(k); C.S.push(...S); C.x += x; C.z -= y; C.n++;
  }
  const make = C => {
    const P = [], V = []; for (const [a, b, c, d, s, r, h] of C.S) { const l = [[a, s, -W - .06], [b, r, -W - .06], [c, r, W + .06], [d, s, W + .06]], z = (c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0]) > 0; for (const i of z ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { const [q, u, v] = l[i]; P.push(q[0], zat(q[0], q[1], h) + .185, -q[1]); V.push(u, v, 1, W + 10); } }   // +10: žlutá, viz paint v roads.js
    const g = new T.BufferGeometry(), N = new Int8Array(P.length / 3 * 4); for (let i = 1; i < N.length; i += 4) N[i] = 127; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('pv', new T.Float32BufferAttribute(V, 4)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true));
    const h = new T.Mesh(freeGeo(g), gs.line); h.receiveShadow = true; h.renderOrder = 3; h.matrixAutoUpdate = false; G.add(h); return h;
  };
  for (const C of m.values()) cells.push({hi: null, off: 0, x: C.x / C.n, z: C.z / C.n, d: 330, show(on) { if (on) { this.off = 0; (this.hi ??= make(C)).visible = true; } else if (this.hi) { this.hi.visible = false; if (++this.off > 180) { G.remove(this.hi); this.hi.geometry.dispose(); this.hi = null; } } }});
  R.clear(); return n;   // uzávěr by ho jinak držel v paměti
}

// sklo přístřešku: kolmo skoro průhledné, šikmo zrcadlí; dole zašlé od deště a bláta, u rámu prach
export const shelterGlass = (patch, std) => patch(std({color: 0x59696a, transparent: true, opacity: .14, roughness: .05, envMapIntensity: 1.7, depthWrite: false}), {k: 'sgl', vd: 'varying vec3 vP;', v: 'vP=transformed;', fd: 'varying vec3 vP;',
  c: `{vec3 nn=normalize(cross(dFdx(vW),dFdy(vW)));float q=1.-abs(dot(normalize(cameraPosition-vW),nn)),F=pow(q,4.);vec2 p=vec2(abs(vP.x)>1.9?vP.z*1.3+9.:vP.x,vP.y);float id=floor(vW.x*.2)+floor(vW.z*.2)*7.,
   d=smoothstep(.95,.3,p.y+ns(vec2(p.x*4.+id,p.y*3.))*.4)*(.35+.65*ns(vec2(p.x*23.+id,p.y*3.)))+.3*smoothstep(.55,.8,ns(vec2(p.x*9.+id,p.y*1.1)))*smoothstep(2.3,1.2,p.y)*.6;d*=.34+.12*zima.x;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.4,.385,.35),clamp(d*3.,0.,1.));diffuseColor.a=clamp(.12+.6*F+d,0.,.86);xR=mix(.04,.55,clamp(d*2.,0.,1.));xS=.06;xE=diffuseColor.rgb*lampL(1.)*.6;}`});
