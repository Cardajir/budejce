// Výsadbový čtverec kolem kmene ve zpevněné ploše: hlína s mulčem a lemem z kostek, v centru litinová mříž. Strom a chodník jsou z dat, čtverec sám je odhad.
import * as T from 'three';
const MAX = 32, lerp = (a, b, t) => a + (b - a) * t;
export class TreePits {
  constructor({world, patch, std, U, zat, gs}) {
    Object.assign(this, {zat, gs}); this.seen = new Map(); const g = this.g = new T.BufferGeometry(), at = (n, k) => { const a = new T.BufferAttribute(new Float32Array(MAX * 6 * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.P = at('position', 3); this.V = at('pv', 4); this.D = at('pd', 2); const N = new Int8Array(MAX * 24); for (let i = 1; i < N.length; i += 4) N[i] = 127; g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setDrawRange(0, 0);
    // alfa nese značku vozovky pro odrazy, proto ji vrstva nepřepisuje
    const m = patch(std({blending: T.CustomBlending, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12}), {k: 'pit', b: 1, u2: {mo: U.mo},
      vd: 'attribute vec4 pv;attribute vec2 pd;varying vec4 vP;flat varying vec2 vD;', v: 'vP=pv;vD=pd;', fd: 'uniform float mo;varying vec4 vP;flat varying vec2 vD;',
      c: `vec2 q=vP.xy;float e=min(min(q.x-vP.z,vP.w-q.x),vD.y-abs(q.y)),fw=max(fwidth(q.x),fwidth(q.y)),nr=smoothstep(.05,.012,fw),l=length(q),n=ns(vW.xz*7.),n2=ns(vW.xz*31.);vec3 c;
       // hlína s kůrou, u kmene nakupená, v zimě místy vlhká, v létě trsy plevele
       {vec2 p=vW.xz*26.,i=floor(p);float r=fract(sin(dot(mod(i,289.),vec2(12.9898,78.233)))*43758.5),k=r*6.28;vec2 o=mat2(cos(k),sin(k),-sin(k),cos(k))*(fract(p)-.5);float ch=smoothstep(.44,.36,length(o*vec2(1.,2.3)))*nr;
        c=mix(vec3(.062,.047,.034)*(.7+.6*n2),mix(vec3(.13,.085,.052),vec3(.085,.062,.044),fract(r*7.))*(.8+.4*n2),ch*step(.35,n));xB=.012*ch+.01*n2*nr;
        float gs=smoothstep(3.6,4.8,mo)*(1.-smoothstep(10.2,11.5,mo));c=mix(c,vec3(.06,.088,.026)*(.6+.8*n2),smoothstep(.52,.66,n)*(.25+.6*gs));
        float lf=smoothstep(9.4,10.4,mo)*(1.-.6*smoothstep(11.2,12.5,mo))+.25*step(mo,3.6);c=mix(c,mix(vec3(.28,.17,.04),vec3(.15,.085,.04),fract(r*3.)),step(1.-lf*.55,fract(r*13.))*smoothstep(.46,.4,length(o*vec2(1.,1.6)))*nr);}
       if(vD.x>.5){   // litinová mříž: soustředné pruhy s příčkami, uprostřed kruhový otvor
        nr=smoothstep(.034,.011,fw);float R=vD.x-1.,t=fract(l*13.),sl=smoothstep(.3,.42,t)*smoothstep(1.,.88,t),a=atan(q.y,q.x),sp=smoothstep(.022,.012,abs(fract(a*1.27324+.5)-.5)*l*.785),rim=max(smoothstep(.055,.045,e),smoothstep(R+.06,R+.05,l)),iron=mix(.62,max(max(1.-sl,sp),rim),nr)*smoothstep(R,R+.01,l);
        c=mix(c*.45,vec3(.072,.066,.06)*(.8+.5*n)+vec3(.05,.022,.008)*smoothstep(.55,.8,n2),iron);xB=mix(xB,.02,iron);xR=mix(.9,.55,iron);
       }else{float u=max(abs(q.y)-vD.y+.1,0.)>max(.1-min(q.x-vP.z,vP.w-q.x),0.)?q.x:q.y,j=smoothstep(.43,.49,abs(fract(u*10.)-.5)),ed=smoothstep(.1+fw,.1,e);   // lem z žulových kostek
        c=mix(c,vec3(.245,.24,.228)*(.8+.4*fract(sin(floor(u*10.)*12.99)*437.5))*(1.-.5*j*nr),ed);c*=1.-.45*nr*smoothstep(.02,.0,abs(e-.11));xB=mix(xB,.03-.012*j,ed);}
       c*=mix(.5,1.,smoothstep(.2,.62,l));c*=mix(1.,.68,wet);xR=mix(xR,.5,wet*.6);c=mix(c,vec3(.84,.87,.91),snow*smoothstep(.25,.6,n*.6+n2*.4+.15));
       diffuseColor=vec4(c,(1.-smoothstep(55.,68.,distance(vW,cameraPosition)))*smoothstep(0.,.015+fw,e));xE=c*lampL(0.)*1.3;`});
    const M = new T.Mesh(g, m); M.receiveShadow = true; M.frustumCulled = false; M.renderOrder = 2.5; world.add(M); this.mesh = M;
  }
  // čtverec ke kmeni v místě x, y: osa podél obrubníku, meze napříč; null, když strom neroste v dlažbě
  place(x, y, w) {
    const gs = this.gs, rad = w * .034, h = Math.min(.85, Math.max(.52, rad + .28)); let best = null, D = 3.2;
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const r of gs.J.get(gs.key(x + i * 40, y + j * 40))?.kerb || []) { const [A, B, nA, , , , fl] = r, L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (fl == 3 || L < .05) continue; const u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], t = (x - A[0]) * u[0] + (y - A[1]) * u[1]; if (t < 0 || t > L) continue; let n = [u[1], -u[0]]; if (n[0] * nA[0] + n[1] * nA[1] < 0) n = [-n[0], -n[1]]; const o = (x - A[0]) * n[0] + (y - A[1]) * n[1]; if (Math.abs(o) < D) { D = Math.abs(o); best = [r, u, n, o, t, L]; } }
    if (best) {
      const [[A, B, , , s, id, fl, s0, s1], u, n, o, t, L] = best, wd = fl == 1 && gs.wide(id, s + t - .01, s + t + .01), W = wd ? wd[0] : 2.1;
      if (fl != 1 || o < .15 || o > W - .1 || gs.cuts(A, B, L, s, fl, s0, s1, id).low(t / L) > 0) return null;
      const a = Math.max(.2, o - h), b = Math.min(W - .05, o + h); return b - a < .55 ? null : [u, n, a - o, b - o, h, wd && o > W - .6 ? .26 : .28, Math.hypot(x, y) < 900 && a - o < -.5 ? 1 + rad + .06 : 0];
    }
    const q = gs.nearest(x, y, r => r[1] > 7); if (!q[1] || q[0] > q[1].w - .7) return null; const {A, B, L} = q[1], u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L]; return [u, [u[1], -u[0]], -h, h, h, .165, 1 + rad + .06];
  }
  // hid: podrobné stromy kolem kamery od nejbližšího
  update(hid) {
    let k = 0; const at = []; if (this.seen.size > 900 || this.w != this.gs.wall) { this.seen.clear(); this.w = this.gs.wall; }
    for (const [, , m] of hid) {
      if (k == MAX) break; const x = m[12], y = -m[14], id = x + ':' + y; let p = this.seen.get(id); if (p === undefined) this.seen.set(id, p = this.place(x, y, Math.hypot(m[0], m[2]))); if (!p || at.some(q => Math.hypot(q[0] - x, q[1] - y) < 1.2)) continue; at.push([x, y]);
      const [u, n, a, b, h, top, kind] = p, c = [[-h, a], [h, a], [h, b], [-h, b]]; if (u[0] * n[1] - u[1] * n[0] < 0) c.reverse();
      for (const [i, j] of [0, 1, 2, 0, 2, 3].entries()) { const [v, o] = c[j], X = x + u[0] * v + n[0] * o, Y = y + u[1] * v + n[1] * o, e = k * 6 + i; this.P.setXYZ(e, X, this.zat(X, Y) + top, -Y); this.V.setXYZW(e, o, v, a, b); this.D.setXY(e, kind, h); } k++;
    }
    this.g.setDrawRange(0, k * 6); this.mesh.visible = k > 0; for (const a of [this.P, this.V, this.D]) a.needsUpdate = true;
  }
}
