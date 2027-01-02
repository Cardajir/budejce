// Křižovatky, obrubníky a vodorovné značení podle web/data/junctions.json (tools/build_junctions.py).
import * as T from 'three';
import {freeGeo} from './mem.js';
import {CYKLO} from './cyklo428.js';
export const dec = (a, s = 0) => { const o = []; let x = 0, y = 0; for (let i = s; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([x / 10, y / 10]); } return o; };

// trojúhelníky plochy křižovatky; dlouhé hrany se půlí, aby plocha kopírovala terén
export function surface(rings, z, MAX = 9) {
  const V = rings.map(r => dec(r).slice(0, -1).map(p => new T.Vector2(...p))), all = V.flat(), P = [], tri = (a, b, c) => {
    const d = [Math.hypot(a.x - b.x, a.y - b.y), Math.hypot(b.x - c.x, b.y - c.y), Math.hypot(c.x - a.x, c.y - a.y)], m = Math.max(...d);
    if (m > MAX) { const q = (u, v) => ({x: (u.x + v.x) / 2, y: (u.y + v.y) / 2}); if (d[0] == m) { const h = q(a, b); tri(a, h, c); tri(h, b, c); } else if (d[1] == m) { const h = q(b, c); tri(a, b, h); tri(a, h, c); } else { const h = q(c, a); tri(a, b, h); tri(h, b, c); } return; }
    for (const p of [a, b, c]) P.push(p.x, z(p.x, p.y), -p.y);
  };
  for (const [a, b, c] of T.ShapeUtils.triangulateShape(V[0], V.slice(1))) tri(all[a], all[b], all[c]); return P;
}

const W = [.0625, .0625, .11, .25, .125]; W[10] = .0625; W[11] = .25;   // 10 ochranný pruh pro cyklisty, 11 přejezd pro cyklisty
export function paint(J, {zat, patch, std, world, cells, mobile}) {
  const m = new Map(), TS = 260; const cell = (x, y) => { const k = Math.floor(x / TS) * 4096 + Math.floor(y / TS); if (one) return one.k == k ? one : null; const C = m.get(k) || m.set(k, {k, J: {line: new Set(), zeb: new Set(), arr: new Set(), pic: new Set()}, x: 0, z: 0, n: 0}).get(k); C.J[src[0]].add(src[1]); return C; };
  let one = null, src;   // napřed se jen zapíše, co do čtverce patří; vrcholy vzniknou, až je čtverec poprvé na dohled
  const quad = (C, a, b, c, d, va, vb, vc, vd, h) => { if (C) for (const [p, v] of [[a, va], [b, vb], [c, vc], [a, va], [c, vc], [d, vd]]) { if (one) { C.P.push(p[0], zat(p[0], p[1], h), -p[1]); C.V.push(...v); continue; } C.x += p[0]; C.z -= p[1]; C.n++; } };
  const lay = J => {
  // kolo v cyklopruhu (12) a piktogramový koridor se šipkami (13): jen kde je uvádí mapa
  for (const r of J.pic) { src = ['pic', r]; const [x, y, a, d] = r, h = a * Math.PI / 180, c = Math.cos(h), s = Math.sin(h), q = (u, v) => [x / 10 + c * u - s * v, y / 10 + s * u + c * v], e = d ? 2.3 : .8, k = 12 + d; quad(cell(x / 10, y / 10), q(-.8, .5), q(e, .5), q(e, -.5), q(-.8, -.5), [-.5, -.8, k, 0], [-.5, e, k, 0], [.5, e, k, 0], [.5, -.8, k, 0], h); }
  for (const l of J.line) { src = ['line', l];
    const k = l[0], p = dec(l, 1), w = W[k]; let s = 0;
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], L = Math.hypot(bx - ax, by - ay); if (L < .05) continue; const dx = (bx - ax) / L, dy = (by - ay) / L, n = Math.ceil(L / 4), h = Math.atan2(dy, dx);
      for (let j = 0; j < n; j++) { const u = j / n * L - (j ? 0 : i > 1 ? .04 : 0), v = (j + 1) / n * L, g = w + .06, A = [ax + dx * u, ay + dy * u], B = [ax + dx * v, ay + dy * v], q = (P, o) => [P[0] - dy * o, P[1] + dx * o]; quad(cell(...A), q(A, -g), q(B, -g), q(B, g), q(A, g), [s + u, -g, k, w], [s + v, -g, k, w], [s + v, g, k, w], [s + u, g, k, w], k == 3 ? undefined : h); }
      s += L;
    }
  }
  for (const z of J.zeb) { src = ['zeb', z]; const [x, y, a, w, t] = z, h = a * Math.PI / 180, c = Math.cos(h), s = Math.sin(h), X = x / 10, Y = y / 10, W2 = w / 20, D = t == 2 ? 1.5 : 2, C = cell(X, Y), n = Math.ceil(W2 * 2 / 4), q = (u, v) => [X + c * u - s * v, Y + s * u + c * v]; for (let i = 0; i < n; i++) { const a = -W2 + i / n * W2 * 2, b = -W2 + (i + 1) / n * W2 * 2; quad(C, q(-D, a), q(D, a), q(D, b), q(-D, b), [a, -D, 4 + t, W2], [a, D, 4 + t, W2], [b, D, 4 + t, W2], [b, -D, 4 + t, W2]); } }
  // šipky: dřík a hroty pro směry vlevo (1), rovně (2), vpravo (4)
  for (const r of J.arr) { src = ['arr', r];
    const [x, y, a, d] = r, h = a * Math.PI / 180, c = Math.cos(h), s = Math.sin(h), X = x / 10, Y = y / 10, C = cell(X, Y), q = (u, v) => [X + c * u - s * v, Y + s * u + c * v], f = [0, 0, 7, 9], tri = (a, b, c) => { for (const p of [a, b, c]) { const g = q(...p); if (one) { C.P.push(g[0], zat(g[0], g[1], h), -g[1]); C.V.push(...f); continue; } C.x += g[0]; C.z -= g[1]; C.n++; } }, box = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
    const e = d & 2 ? 1.1 : .55; if (!C) continue; box([-2.5, -.075], [e, -.075], [e, .075], [-2.5, .075]); if (d & 2) tri([1, -.42], [2.6, 0], [1, .42]);
    for (const [b, g] of [[1, 1], [4, -1]]) if (d & b) { const u = d & 2 ? -.9 : .4; const V = [[u - .1, 0], [u + .12, 0], [u + .55, g * .55], [u + .35, g * .62]]; g > 0 ? box(V[0], V[1], V[2], V[3]) : box(V[3], V[2], V[1], V[0]); const H = [[u + .95, g * .32], [u + .05, g * .92], [u + .95, g * 1.3]]; g > 0 ? tri(H[0], H[2], H[1]) : tri(H[0], H[1], H[2]); }
  }
  };
  lay({...J, line: J.line.concat(CYKLO.line), pic: CYKLO.pic});
  const mat = patch(std({forceSinglePass: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -14, side: T.DoubleSide, blending: T.CustomBlending, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor}), {k: 'pt', vd: 'attribute vec4 pv;varying vec2 vQ;flat varying vec2 vT;', v: 'vQ=pv.xy;vT=pv.zw;transformed.y+=.0011*max(0.,distance(cameraPosition,position)-60.);', fd: 'varying vec2 vQ;flat varying vec2 vT;float sgB(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}', c: `float k=vT.x,yel=k<4.5?step(5.,vT.y):0.,w=vT.y-10.*yel,fv=fwidth(vQ.y)+.0004,fu=fwidth(vQ.x)+.0004,a=1.;
    if(k<4.5||k>9.5&&k<11.5){
float g=max(w,fv*.5);a=smoothstep(g+fv*.5,g-fv*.5,abs(vQ.y)+(ns(vW.xz*17.)-.5)*.018)*min(1.,w/g*1.15);if(k<.5){float t=fract(vQ.x/9.)*9.,q=smoothstep(-fu,fu,t)*smoothstep(3.+fu,3.-fu,t);a*=mix(q,.34,smoothstep(1.5,5.,fu));}else if(k>3.5){float pr=k>9.5&&k<10.5?3.:1.,fp=fu/pr,t=abs(fract(vQ.x/pr)-.5);a*=mix(smoothstep(.25+fp,.25-fp,t),.5,smoothstep(.3,1.,fp));}}
    else if(k<5.5){float s=abs(fract(vQ.x+.25)-.5);a=mix(smoothstep(.25-fu,.25+fu,s),.5,smoothstep(.4,1.,fu));}
    else if(k<6.5){a=step(1.25,abs(vQ.y))*step(.5,fract(vQ.x));}
    else if(k>11.5){vec2 p=vec2(vQ.x,vQ.y/1.6);float f=max(fu,fv/1.6),d=min(abs(length(vec2(abs(p.x)-.27,p.y+.26))-.19),9.);vec2 R=vec2(-.27,-.26),B=vec2(-.02,-.26),S=vec2(-.11,.12),H=vec2(.18,.13);
      d=min(d,min(min(sgB(p,R,B),sgB(p,B,S)),min(sgB(p,R,S*.8),sgB(p,S*.8,H))));d=min(d,min(min(sgB(p,B,H),sgB(p,H,vec2(.27,-.26))),min(sgB(p,S+vec2(-.07,.02),S+vec2(.06,.02)),min(sgB(p,H,vec2(.15,.27)),sgB(p,vec2(.15,.27),vec2(.27,.25))))));
      if(k>12.5&&vQ.y>.7){float y=vQ.y+abs(vQ.x)*.8;d=max(min(abs(y-1.45),abs(y-2.05))-.05,abs(vQ.x)-.42);}float g=max(.028,f*.5);a=smoothstep(g+f*.6,g-f*.6,d)*min(1.,.028/g*1.3);}
    a*=worn(vW.xz,max(fv,fu)*.5)*(1.-max(uSl*.85,snow*.35))*(1.-smoothstep(500.,900.,distance(vW,cameraPosition)));if(a<.01)discard;diffuseColor=vec4(mix(vec3(.7,.69,.665),vec3(.66,.41,.04),yel)*(.76+.3*ns(vW.xz*3.))*(1.-.16*smoothstep(.45,.75,ns(vW.xz*.6+8.))),a);xR=mix(.7,.3,wet);xE=diffuseColor.rgb*lampL(0.)*1.3;`});
  const G = new T.Group(); world.add(G); G.userData.line = mat;
  const make = C => {
    one = C; C.P = []; C.V = []; lay(C.J); one = null; const g = new T.BufferGeometry(), P = Float32Array.from(C.P), nn = new Int8Array(P.length / 3 * 4); for (let i = 1; i < P.length; i += 3) P[i] += .185; for (let i = 1; i < nn.length; i += 4) nn[i] = 127;
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('pv', new T.Float32BufferAttribute(C.V, 4)); g.setAttribute('normal', new T.BufferAttribute(nn, 4, true)); C.P = C.V = null; const h = new T.Mesh(freeGeo(g), mat); h.receiveShadow = true; h.renderOrder = 3; h.matrixAutoUpdate = false; G.add(h); return h;
  };
  // show(): stejné chování jako čtverce z tiled(), jen se síť skládá z čar
  for (const C of m.values()) cells.push({hi: null, off: 0, x: C.x / C.n, z: C.z / C.n, d: (mobile ? 420 : 900) + 130, show(on) { if (on) { this.off = 0; (this.hi ??= make(C)).visible = true; } else if (this.hi) { this.hi.visible = false; if (++this.off > 180) { G.remove(this.hi); this.hi.geometry.dispose(); this.hi = null; } } }});
  { const h = new T.Mesh(new T.BufferGeometry(), mat); h.receiveShadow = true; h.visible = false; G.add(h); }   // aby se shader přeložil předem
  return G;
}
