// Zem zblízka: vozovky vedlejších ulic, chodníky s obrubníky, ploty, živé ploty, zdi a mobiliář podle OSM.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {tiled, box, cyl} from './street.js';
import {streetHalf} from './lanes.js';
import {dec, surface} from './roads.js';
const lerp = (a, b, t) => a + (b - a) * t, CS = 160;

// plochu náměstí dláždí square.js, ulice a chodníky se v ní nekreslí (stejné hrany jako EDGE ve square.js)
export const OFFSQ = '{vec2 w=vec2(vW.x,-vW.z);if(min(min(dot(w,vec2(0.9865,-0.1637))-(-46.99),dot(w,vec2(0.1621,0.9868))-(-85.23)),min(dot(w,vec2(-0.9801,0.1985))-(-87.67),dot(w,vec2(-0.1487,-0.9889))-(-47.86)))>-4.2)discard;}';
export {streetHalf};
export const parkAt = r => r[1] == 4 ? 4.55 : Math.max(streetHalf(r) - 1, 3.45);

export class Streets {
  constructor(net, zat, patch, std, world, u, J) {
    this.zat = zat; this.world = world; this.cells = new Map(); this.live = new Map(); this.net = net;
    net.roads.forEach((r, ri) => {
      const p = r[0], n = p.length / 2, w = streetHalf(r) + (r[1] == 9 && r[2] >= 0 && r[8] < 3 && !r[9] && Math.hypot(p[0], p[1]) < 330 ? 3 : 0);   // dlážděné pěší ulice starého města sahají až ke zdem
      let len = 0; const D = [];
      for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let dx = p[b * 2] - p[a * 2], dy = p[b * 2 + 1] - p[a * 2 + 1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; let f = 1; if (i && i < n - 1) { const ex = p[i * 2] - p[a * 2], ey = p[i * 2 + 1] - p[a * 2 + 1], e = Math.hypot(ex, ey) || 1; f = 1 / Math.max(.55, Math.abs((ex * dx + ey * dy) / e)); } D.push([p[i * 2], p[i * 2 + 1], -dy * f, dx * f]); }
      for (let i = 1; i < n; i++) { const A = D[i - 1], B = D[i], L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < .05) continue; const k = this.key((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); (this.cells.get(k) || this.cells.set(k, []).get(k)).push({A, B, L, s: len, w, r, ri, e0: i == 1, e1: i == n - 1}); len += L; }
    });
    // křižovatky, obrubníky a ostrůvky podle čtverců
    this.J = new Map(); const put = (x, y, n, v) => { const k = this.key(x, y); let c = this.J.get(k); if (!c) this.J.set(k, c = {patch: [], kerb: [], isl: []}); c[n].push(v); if (!this.cells.has(k)) this.cells.set(k, []); };
    for (const p of J.patch) put(p[0][0] / 10, p[0][1] / 10, 'patch', p); for (const p of J.isl) put(p[0] / 10, p[1] / 10, 'isl', p);
    J.kerb.forEach((l, id) => { const p = dec(l, 1), n = p.length, shut = Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) < .15, d = p.slice(1).map((q, i) => { const a = q[0] - p[i][0], b = q[1] - p[i][1], L = Math.hypot(a, b) || 1; return [a / L, b / L, L]; }), N = p.map((_, i) => { const a = d[i ? i - 1 : shut ? n - 2 : 0], b = d[i < n - 1 ? i : shut ? 0 : n - 2]; let x = a[1] + b[1], y = -a[0] - b[0]; const L = Math.hypot(x, y) || 1; x /= L; y /= L; const f = 1 / Math.max(.6, x * a[1] - y * a[0]); return [x * f, y * f]; }); let s = 0; for (let i = 1; i < n; i++) { const L = d[i - 1][2]; put((p[i][0] + p[i - 1][0]) / 2, (p[i][1] + p[i - 1][1]) / 2, 'kerb', [p[i - 1], p[i], N[i - 1], N[i], s, id, l[0]]); s += L; } });
    const f = `float a_=1.-smoothstep(150.,290.,distance(vW,cameraPosition));`;
    const keep = {blending: T.CustomBlending, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor};   // alfa nese značku vozovky pro odrazy
    const surf = {k: 'gs', b: 1, u, vd: 'attribute vec4 gv;varying vec3 vR;flat varying float vK;', v: 'vR=gv.xyz;vK=gv.w;', fd: 'varying vec3 vR;flat varying float vK;', c: `${OFFSQ}${f}
      float fw=fwidth(vR.x)+.001,e=vR.z-abs(vR.x);vec3 asp=texture2D(tAsph,vW.xz*.16).rgb*1.35*(.92+.2*ns(vW.xz*.12));vec3 c=asp;xR=mix(.88,.26,wet);float s=.45,sB=0.,sR=.9;
      if(vK>.5&&vK<1.5||vK>2.5&&vK<3.5){bool br=vK<2.;vec2 q=br?vec2(vR.x*5.+.5*mod(floor(vR.y*10.),2.),vR.y*10.):vW.xz*.4,g=abs(fract(q)-.5)/(br?vec2(5.,10.):vec2(.4));float n1=smoothstep(br?.06:.12,.012,fw),t=h1(floor(q)),ed=min((br?.1:1.25)-g.x,(br?.05:1.25)-g.y),j=smoothstep(.007,.001,ed)*n1;
       c=mix(vec3(.25,.24,.225),mix(vec3(.29,.25,.21),vec3(.21,.215,.22),step(.5,h1(floor(q)+3.))),.6)*mix(.95,.68+.55*t,n1)*(1.-.6*j)*(.8+.4*ns(vW.xz*.31))*(1.-.22*smoothstep(.5,.85,ns(vW.xz*1.3+9.)));c*=.93+.14*ns(vW.xz*55.)*n1;sB=(smoothstep(0.,.014,ed)*.006+t*.0035+ns(vW.xz*60.)*.001)*n1;xR=mix(.7+.2*t,.2,wet);}
      if(vK>1.5&&vK<2.5){c=sett(vR.xy,fw,sB,sR);xR=mix(sR,.2,wet);}
      if(vK>3.5)c=vec3(.33,.29,.23)*(.75+.4*ns(vW.xz*2.));
      if(vK<.5){float pt=ns(vW.xz*.09+7.);c*=1.-.16*smoothstep(.55,.62,pt)+.1*smoothstep(.3,.2,pt);c*=1.-.1*smoothstep(.5,.0,abs(abs(vR.x)-1.45));c=mix(c,c*.72,smoothstep(.45,.0,e)*.7);float nr=smoothstep(.06,.015,fw),ck=crk(vW.xz*.42)*nr;c=mix(c,vec3(.035),ck*.6);xR=mix(xR,.75,ck);
       // záplaty po výkopech a poklopy kanalizace
       vec2 pq=vec2(vR.x*.5+10.,vR.y*.07);float ph=h1(floor(pq));vec2 pf=abs(fract(pq)-.5);if(ph>.88){float m=smoothstep(.47,.46,max(pf.x,pf.y));c=mix(c,c*(ph>.94?.72:1.22),m*.8);c*=1.-.4*m*smoothstep(.44,.46,max(pf.x,pf.y))*nr;}
       vec2 mh=vec2(vR.x-(h1(vec2(floor(vR.y/31.),4.))>.5?.9:-1.1),mod(vR.y,31.)-15.);float mr=length(mh);if(mr<.42&&vR.z>2.){float g=step(.5,fract((mh.x+mh.y)*7.))*step(.5,fract((mh.x-mh.y)*7.));c=mix(vec3(.1,.095,.09)*(.7+.6*g),vec3(.03),smoothstep(.33,.345,mr)*smoothstep(.42,.4,mr));xR=mix(.5,.3,wet);xB=.008*g;}}
      vec3 oc=textureLod(oMap,(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz)*oUV.xy+oUV.zw,5.).rgb;c*=mix(1.,clamp(dot(oc,vec3(.333))/.2,.75,1.3),.4);
      xB+=(vK>.5&&vK<3.5?sB:dot(texture2D(tAsph,vW.xz*.16,1.5).rgb,vec3(1.))*.012*(1.-.6*wet)*smoothstep(.08,.015,fw));if(wet>.05){float pu=pud(vW.xz)*wet;c*=1.-.45*pu;xR=mix(xR,.03,pu);xB*=1.-pu;}
      c*=mix(1.,.7,wet);diffuseColor=vec4(mix(c,vec3(.84,.87,.91),snow*mix(s,.85,smoothstep(1.2,.2,e))),a_*smoothstep(-.02,.12,e+ns(vW.xz*2.5)*.08));xE=diffuseColor.rgb*lampL(0.)*1.3;`};
    this.mat = patch(std({...keep, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6}), surf); 
    this.walk = patch(std({...keep, transparent: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8}), {k: 'gw', b: 1, u2: {}, vd: 'attribute vec4 gv;varying vec3 vR;flat varying float vK;', v: 'vR=gv.xyz;vK=gv.w;', fd: 'varying vec3 vR;flat varying float vK;', c: `${OFFSQ}${f}
      float fw=max(fwidth(vW.x),fwidth(vW.z));vec3 c;if(vK>.5)c=vec3(.40,.385,.37)*(.8+.3*ns(vW.xz*9.));else{vec2 q=vec2(vR.y/.3,vR.x/.3),g=abs(fract(q)-.5);float j=smoothstep(.45,.49,max(g.x,g.y))*smoothstep(.1,.02,fw),h=h1(vec2(floor(vR.z+.5),3.)),nr=smoothstep(.15,.03,fw);
       vec3 b=h<.45?vec3(.33,.32,.3):h<.7?vec3(.36,.3,.27):vec3(.2,.2,.205);c=b*(.88+.2*mix(.5,h1(floor(q)),nr))*(1.-.4*j);if(h>.7)c=texture2D(tAsph,vW.xz*.3).rgb*1.25;c*=.85+.3*ns(vW.xz*.6);}
      c*=1.-.2*smoothstep(.6,.75,ns(vW.xz*.7+3.))*smoothstep(.1,.02,fw);xB=dot(c,vec3(.333))*.02*smoothstep(.06,.01,fw);xR=mix(.9,.35,wet);c*=mix(1.,.72,wet);diffuseColor=vec4(mix(c,vec3(.85,.88,.92),snow*.62*smoothstep(.2,.6,ns(vW.xz*.8)+.25)),a_);xE=diffuseColor.rgb*lampL(0.)*1.3;`});
  }
  // nejbližší ulice: [vzdálenost, úsek, poměr na úseku]
  nearest(x, y, ok = () => true) { let m = [1e9]; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const s of this.cells.get(this.key(x + i * CS, y + j * CS)) || []) { if (!ok(s.r)) continue; const dx = s.B[0] - s.A[0], dy = s.B[1] - s.A[1], t = Math.min(1, Math.max(0, ((x - s.A[0]) * dx + (y - s.A[1]) * dy) / (s.L * s.L))), d = Math.hypot(x - s.A[0] - dx * t, y - s.A[1] - dy * t); if (d < m[0]) m = [d, s, t]; } return m; }
  key(x, y) { return Math.floor((x + 6400) / CS) * 256 + Math.floor((y + 6400) / CS); }
  update(x, y, reach, all) {
    const R = Math.ceil(reach / CS), want = new Set(); let best = null;
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const px = (Math.floor((x + 6400) / CS) + i + .5) * CS - 6400, py = (Math.floor((y + 6400) / CS) + j + .5) * CS - 6400, d = Math.hypot(px - x, py - y); if (d > reach + CS * .7) continue; const k = this.key(px, py); if (!this.cells.has(k)) continue; want.add(k); if (!this.live.has(k)) { if (all) this.live.set(k, this.make(k)); else if (!best || d < best[0]) best = [d, k]; } }
    if (best) this.live.set(best[1], this.make(best[1]));
    for (const [k, g] of this.live) { const v = want.has(k); if (!v && this.live.size > 60) { for (const m of g) { this.world.remove(m); m.geometry.dispose(); } this.live.delete(k); } else for (const m of g) m.visible = v; }
  }
  // vede úsek přes jemný terén? pak se musí dělit hustěji, aby z něj země neprosvítala
  rough(A, B, L) { if (this.fine) for (let k = 0, n = Math.ceil(L / 10); k <= n; k++) if (this.fine(lerp(A[0], B[0], k / n), lerp(A[1], B[1], k / n))) return true; return false; }
  make(k) {
    const P = [], G = [], wP = [], wG = [], wN = [], z0 = this.zat, segs = this.cells.get(k);
    for (const s of segs) {
      const {A, B, L, r, w} = s, c = r[1], hd = Math.atan2(B[1] - A[1], B[0] - A[0]), z = (x, y) => z0(x, y, hd, r[9] > 0 ? 0 : 1), fine = this.rough(A, B, L), n = Math.ceil(L / (fine ? 3.5 : 9)), at = (t, o, h) => { const x = lerp(A[0], B[0], t) + lerp(A[2], B[2], t) * o, y = lerp(A[1], B[1], t) + lerp(A[3], B[3], t) * o; return [x, z(x, y) + h, -y]; };
      if (r[9] > 0 && c > 7) {   // povrch lávky kreslí bridges.js
        continue;
      }
      {
        const lift = c == 9 ? .1 : c == 8 ? .13 : .16, sf = c == 9 && !r[8] ? 1 : r[8];
        const m = fine ? Math.ceil(2 * w / 3.5) : 1; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i / n, b = (i + 1) / n, l = 1 - 2 * j / m, h = 1 - 2 * (j + 1) / m, v = [[a, l], [a, h], [b, h], [b, l]].map(([t, q]) => [...at(t, q * w, lift), q * w, s.s + t * L]); for (const q of [0, 1, 2, 0, 2, 3]) { const u = v[q]; P.push(u[0], u[1], u[2]); G.push(u[3], u[4], w, sf); } }
        if (c < 9) for (const [on, t, d] of [[s.e0, 0, -1], [s.e1, 1, 1]]) if (on) { const o = at(t, 0, lift), dx = (B[0] - A[0]) / L * d, dy = (B[1] - A[1]) / L * d; for (let i = 0; i < 6; i++) { const g = q => { const a = -Math.PI / 2 + q * Math.PI / 6, x = o[0] + (dx * Math.cos(a) - dy * Math.sin(a)) * w, y = -o[2] + (dy * Math.cos(a) + dx * Math.sin(a)) * w; return [x, z(x, y) + lift, -y]; }; P.push(...o, ...g(i), ...g(i + 1)); if (sf) { const y0 = s.s + t * L, c2 = q => { const a = -Math.PI / 2 + q * Math.PI / 6; return [Math.sin(a) * w * d, y0 + Math.cos(a) * w * d, w, sf]; }; G.push(0, y0, w, sf, ...c2(i), ...c2(i + 1)); } else G.push(0, 0, w, sf, w, 0, w, sf, w, 0, w, sf); } }
      }
    }
    // křižovatky překryjí konce ulic souvislým asfaltem, chodník s obrubníkem lemuje společný okraj vozovky
    const J = this.J.get(k), zr = (x, y) => z0(x, y) + .16, jP = [], jG = []; for (const p of J?.patch || []) { const t = surface(p, zr, this.fine?.(p[0][0] / 10, p[0][1] / 10) ? 4 : 9); for (let i = 0; i < t.length; i += 3) { jP.push(t[i], t[i + 1], t[i + 2]); jG.push(99, 0, 200, 0); } }
    const tri = (a, b, c, u, kd, nn) => { [a, b, c].forEach((v, i) => { wP.push(...v); wG.push(...u[i], kd); wN.push(...nn); }); };
    for (const [A, B, nA, nB, s, id, fl] of J?.kerb || []) {
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.ceil(L / 7), tone = id * 7 % 97 + 2, g = (t, o, h) => { const x = lerp(A[0], B[0], t) + lerp(nA[0], nB[0], t) * o, y = lerp(A[1], B[1], t) + lerp(nA[1], nB[1], t) * o; return [x, z0(x, y) + h, -y]; }, nn = [(B[1] - A[1]) / -L, 0, (B[0] - A[0]) / -L];
      for (let i = 0; i < n; i++) {
        const a = i / n, b = (i + 1) / n, W = fl == 1 ? 2.1 : .16, q = (v, kd, N, o0, o1) => { [[0, 1, 2], [0, 2, 3]].forEach(T => tri(v[T[0]], v[T[1]], v[T[2]], T.map(j => [j == 0 || j == 3 ? o0 : o1, s + (j < 2 ? a : b) * L, tone]), kd, N)); };
        if (fl == 1) q([g(a, .16, .27), g(a, W, .27), g(b, W, .27), g(b, .16, .27)], 0, [0, 1, 0], .16, W);
        q([g(a, 0, .27), g(a, .16, .27), g(b, .16, .27), g(b, 0, .27)], 1, [0, 1, 0], 0, 0); q([g(a, 0, .02), g(a, 0, .27), g(b, 0, .27), g(b, 0, .02)], 1, nn, 0, 0);
      }
    }
    // ostrůvky: vyvýšená dlážděná plocha s obrubníkem
    for (const l of J?.isl || []) { const p = dec(l), t = surface([l], (x, y) => z0(x, y) + .3, 6); for (let i = 0; i < t.length; i += 9) tri(...[0, 3, 6].map(j => [t[i + j], t[i + j + 1], t[i + j + 2]]), [0, 3, 6].map(j => [t[i + j], t[i + j + 2], 5]), 0, [0, 1, 0]); for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, v = (q, h) => [q[0], z0(...q) + h, -q[1]], N = [(b[1] - a[1]) / d, 0, (b[0] - a[0]) / d], u = [[0, 0, 5], [0, 0, 5], [0, 0, 5]]; tri(v(a, .02), v(b, .02), v(b, .3), u, 1, N); tri(v(a, .02), v(b, .3), v(a, .3), u, 1, N); } }
    const out = [], mk = (p, g, nn, m, o) => { if (!p.length) return; const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('gv', new T.Float32BufferAttribute(g, 4)); if (!nn) { nn = new Int8Array(p.length); for (let i = 1; i < nn.length; i += 3) nn[i] = 127; q.setAttribute('normal', new T.BufferAttribute(nn, 3, true)); } else q.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); const h = new T.Mesh(q, m); h.receiveShadow = true; h.renderOrder = o; this.world.add(h); out.push(h); };
    mk(P, G, null, this.mat, 1); mk(jP, jG, null, this.mat, 1.5); mk(wP, wG, wN, this.walk, 2); return out;
  }
}

export function furniture(D, zat, patch, std, cells, mobile) {
  const G = new T.Group(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), SC = new T.Vector3(), far = mobile ? .55 : 1;
  // ploty: 0 plot, 1 zeď, 2 živý plot, 3 opěrná zeď, 4 kovové zábradlí
  const seg = [[], [], [], [], []]; D.barriers.forEach(([k, h, p], j) => { if (Math.hypot(p[0] - 16, p[1] + 22) < 66) return;   // náměstí má vlastní kašnu
    for (let i = 2; i < p.length; i += 2) { const L = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]), n = Math.ceil(L / 14); const X = t => p[i - 2] + (p[i] - p[i - 2]) * t, Y = t => p[i - 1] + (p[i + 1] - p[i - 1]) * t, put = (a, b) => (b - a) * L > .3 && !D.over?.((X(a) + X(b)) / 2, (Y(a) + Y(b)) / 2) && seg[k].push([(X(a) + X(b)) / 2, (Y(a) + Y(b)) / 2, Math.atan2(p[i + 1] - p[i - 1], p[i] - p[i - 2]), L * (b - a), h, zat(X(a), Y(a)), zat(X(b), Y(b)), j]);
      // přes vozovku plot nevede, v mapě tam jen chybí brána
      for (let q = 0; q < n; q++) { const m = Math.ceil(L / n / .7); let s = null; for (let e = 0; e <= m; e++) { const t = (q + e / m) / n, cut = D.road(X(t), Y(t)); if (!cut && s == null) s = t; if (s != null && (cut || e == m)) { put(s, cut ? (q + (e - 1) / m) / n : t); s = null; } } } } });
  const set = d => (M, [x, y, a, L, h, z0, z1]) => { E.set(0, a, Math.atan2(z1 - z0, L), 'YXZ'); M.compose(V.set(x, (z0 + z1) / 2, -y), Q.setFromEuler(E), SC.set(L + .04, h, d)); }, ub = () => new T.BoxGeometry(1, 1.15, 1, 1, 1, 1).translate(0, .425, 0);
  const co = 'vec3 c=diffuseColor.rgb;', fence = patch(std({side: T.DoubleSide}), {k: 'fe', vd: 'varying vec3 vF;flat varying float vS;', v: 'vF=vec3(position.x*length(instanceMatrix[0].xyz),position.y,length(instanceMatrix[1].xyz));vS=fract(sin(floor(instanceMatrix[3].x*.02)*12.9+floor(instanceMatrix[3].z*.02)*78.2)*437.);', fd: 'varying vec3 vF;flat varying float vS;',
    c: `// u vody bývá kovové zábradlí
      vec2 wq=(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz),we=vec2(5.,0.)/(bnd.y-bnd.x);float vT=max(max(textureLod(waterMap,wq+we,0.).r,textureLod(waterMap,wq-we,0.).r),max(textureLod(waterMap,wq+we.yx,0.).r,textureLod(waterMap,wq-we.yx,0.).r))>.4?.9:vS;float h=vF.y*vF.z,w=fwidth(vF.x);vec3 c;float a=1.;if(vF.y<.2&&vT>.3){c=vec3(.42,.41,.39)*(.8+.3*ns(vW.xz*8.));}else if(vT<.45){float p=fract(vF.x*7.);a=max(step(.22,p),step(abs(h-.45),.05));a=mix(a,1.,smoothstep(.05,.15,w));c=mix(vec3(.27,.17,.1),vec3(.36,.33,.29),vT*2.)*(.75+.4*h1(vec2(floor(vF.x*7.),1.)));}else if(vT<.75){vec2 q=vec2(vF.x+h,vF.x-h)*12.;vec2 g=abs(fract(q)-.5);a=max(step(.42,max(g.x,g.y)),max(step(abs(fract(vF.x/2.5)-.5),.012),step(vF.y,.99)*step(.965,vF.y)));a=mix(a,step(.84,h1(floor(gl_FragCoord.xy))),smoothstep(.02,.06,w));c=vec3(.16,.24,.18);}else{float p=abs(fract(vF.x*8.)-.5);a=max(step(p,.09),max(step(abs(vF.y-.92),.02),step(abs(vF.y-.3),.02)));a=mix(a,step(.7,h1(floor(gl_FragCoord.xy))),smoothstep(.02,.07,w));c=vec3(.06,.065,.07);}if(a<.5)discard;diffuseColor.rgb=c;xE=c*lampL(h);`});
  const wall = patch(std({}), {k: 'wl', c: 'vec3 c=vec3(.55,.52,.47)*(.75+.35*ns(vW.xz*.7+vW.y))*(.85+.2*ns(vec2(vW.x+vW.z,vW.y)*5.));diffuseColor.rgb=c;xE=c*lampL(1.);'}), hedge = patch(std({}), {k: 'he', c: 'vec3 p=vW*7.;float n=ns(p.xy+p.z)*.6+ns(p.zy*2.1+p.x)*.5;diffuseColor.rgb=mix(vec3(.03,.06,.018),vec3(.10,.17,.05),n)*(.55+.5*step(.2,n));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.88),snow*.5*smoothstep(.4,.8,n));xE=diffuseColor.rgb*lampL(1.);'});
  // zábradlí podle mapy; u nádraží je modré trubkové (podle fotografií), jinde barvu mapa neuvádí
  const rail = patch(std({side: T.DoubleSide, metalness: .1}), {k: 'zb', vd: 'varying vec3 vF;', v: 'vF=vec3((position.x+.5)*length(instanceMatrix[0].xyz),position.y,length(instanceMatrix[1].xyz));', fd: 'varying vec3 vF;',
    c: `float n=max(1.,floor(vF.x/2.4+.5)),h=vF.y*vF.z,w=fwidth(vF.x),x=vF.x/2.4,px=abs(fract(x+.5)-.5)*2.4,b=abs(fract(vF.x/.14)-.5)*.14,in2=step(.07,px);float a=max(step(px,.03),max(step(abs(h-vF.z+.03),.03),step(abs(h-.16),.018))),v=step(b,.009)*step(.16,h);
      a=max(a,mix(v,step(.86,h1(floor(gl_FragCoord.xy))),smoothstep(.03,.09,w)));a=mix(a,step(.75,h1(floor(gl_FragCoord.xy)+7.)),smoothstep(.15,.4,w));if(a<.5)discard;vec3 c=mix(vec3(.075,.085,.09),vec3(.035,.09,.32),step(length(vW.xz-vec2(1000.,60.)),120.));diffuseColor.rgb=c;xE=c*lampL(h);xR=.45;`});
  for (const [k, m, d, g] of [[4, rail, .05, new T.PlaneGeometry(1, 1).translate(0, .5, 0)], [0, fence, .05, new T.PlaneGeometry(1, 1).translate(0, .5, 0)], [1, wall, .25, ub()], [2, hedge, .75, ub()], [3, wall, .35, ub()]]) G.add(tiled(seg[k], g, m, cells, (k ? 420 : 300) * far, set(d), true, 320));
  // mobiliář
  const vm = patch(std({vertexColors: true}), {k: 'fu', c: 'xE=diffuseColor.rgb*lampL(.6)*1.2;xR=.6;'}), hd = (x, y) => { let b = [1e9, 0]; for (const [a, c, h] of D.near(x, y)) { const d = Math.hypot(a - x, c - y); if (d < b[0]) b = [d, h]; } return b[1]; }, F = {
    bench: [[box(1.7, .05, .13, 0, .46, .02, 0x8a5a32), box(1.7, .05, .13, 0, .46, .19, 0x8a5a32), box(1.7, .12, .04, 0, .66, -.13, 0x8a5a32), box(1.7, .12, .04, 0, .83, -.17, 0x8a5a32), box(.06, .85, .06, -.65, .42, -.12, 0x26282a), box(.06, .85, .06, .65, .42, -.12, 0x26282a), box(.06, .45, .06, -.65, .22, .2, 0x26282a), box(.06, .45, .06, .65, .22, .2, 0x26282a)], 260],
    waste_basket: [[cyl(.2, .62, 0, .55, 0, 0x3a4640, 10), cyl(.035, .9, 0, .45, -.22, 0x26282a)], 220], post_box: [[box(.42, .62, .3, 0, 1.15, 0, 0xe88a12), box(.3, .05, .02, 0, 1.33, .155, 0x20211f), box(.08, .9, .08, 0, .45, -.1, 0x4a4d50)], 260],
    bicycle_parking: [[-.8, 0, .8].map(x => mergeGeometries([cyl(.025, .8, x, .4, -.3, 0x8d9295), cyl(.025, .8, x, .4, .3, 0x8d9295), box(.05, .05, .65, x, .8, 0, 0x8d9295)])), 220].map((q, i) => q), street_cabinet: [[box(.9, 1.15, .35, 0, .58, 0, 0x8f9590), box(.96, .06, .4, 0, 1.17, 0, 0x6e736f)], 240],
    flagpole: [[cyl(.05, 8, 0, 4, 0, 0xd4d7d8)], 500], planter: [[cyl(.62, .56, 0, .28, 0, 0x9b978d, 12), cyl(.52, .16, 0, .6, 0, 0x3c5a2c, 9), cyl(.3, .14, .08, .7, .05, 0x5f6f3a, 7)], 260]
  };
  for (const [k, [g, d]] of Object.entries(F)) { const l = (D.furn[k] || []).filter(([x, y]) => Math.hypot(x - 16.2, y + 21.5) > 9.4); if (!l.length) continue; const an = ([x, y, dir]) => dir >= 0 ? Math.PI - dir * Math.PI / 180 : hd(x, y); if (k == 'bench') G.userData.bench = l.map(q => [q[0], q[1], an(q)]); G.add(tiled(l, mergeGeometries(g), vm, cells, d * far, (M, q) => { const [x, y] = q; M.makeRotationY(an(q)).setPosition(x, zat(x, y) + .03, -y); }, k != 'waste_basket', 320)); }
  return G;
}
