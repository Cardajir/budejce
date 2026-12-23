// Vlaky podle ročního jízdního řádu Správy železnic (CIS JŘ), po skutečných kolejích. Vzhled souprav je ilustrační.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {tiled} from './street.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// druhy vozů: délka, vzhled 0 elektrická jednotka, 1 rychlíkový vůz, 2 lokomotiva, 3 Pendolino, 4 motorový vůz; čelo vpředu, vzadu
const KIND = [{L: 26.5, k: 0, f: 1, b: 0}, {L: 26.5, k: 0, f: 0, b: 0}, {L: 26.5, k: 0, f: 0, b: 1}, {L: 26.4, k: 1, f: 0, b: 0}, {L: 18, k: 2, f: 1, b: 1}, {L: 27.6, k: 3, f: 2, b: 0}, {L: 25.9, k: 3, f: 0, b: 0}, {L: 27.6, k: 3, f: 0, b: 2}, {L: 25, k: 4, f: 1, b: 0}, {L: 25, k: 4, f: 0, b: 1}];
const consist = t => t[2] == 'Pendolino' ? [5, 6, 6, 6, 6, 6, 7] : ['IC', 'EC', 'Ex'].includes(t[1]) ? [4, 3, 3, 3, 3, 3, 3] : t[1] == 'R' ? [4, 3, 3, 3, 3] : t[5].startsWith('GW') ? [8, 9] : [0, 1, 2];

function carGeo({L, k, f, b}) {
  // průřez skříně se u čela zužuje a sklání
  const sec = z => { const e = L / 2, d = z > 0 && f ? e - z : z < 0 && b ? e + z : 9, n = (z > 0 ? f : b) == 2 ? 5.5 : 1.5, q = clamp(1 - d / n, 0, 1), top = 4.05 - (n > 2 ? 2.5 * q * q : 1.3 * q * q), w = 1.43 * (1 - (n > 2 ? .45 : .16) * q * q); return [[-w * .97, .95], [-w, 1.3], [-w, Math.min(3.3, top - .35)], [-w * .82, top - .12], [-w * .45, top], [w * .45, top], [w * .82, top - .12], [w, Math.min(3.3, top - .35)], [w, 1.3], [w * .97, .95]].map(p => [...p, z]); };
  const zs = [-L / 2 + .12]; if (b) for (const a of b == 2 ? [.5, 1.2, 2.2, 3.5, 5.5] : [.3, .8, 1.5]) zs.push(-L / 2 + .12 + a); if (f) for (const a of (f == 2 ? [.5, 1.2, 2.2, 3.5, 5.5] : [.3, .8, 1.5]).reverse()) zs.push(L / 2 - .12 - a); zs.push(L / 2 - .12);
  const P = [], I = [], R = zs.map(sec), n = 10; R.forEach(r => r.forEach(p => P.push(...p))); for (let s = 0; s + 1 < R.length; s++) for (let i = 0; i < n; i++) { const a = s * n + i, c = s * n + (i + 1) % n; I.push(a, a + n, c, c, a + n, c + n); }
  for (const [s, o] of [[0, 1], [R.length - 1, 0]]) { const m = P.length / 3; R[s].forEach(p => P.push(...p)); for (let i = 1; i < n - 1; i++) o ? I.push(m, m + i, m + i + 1) : I.push(m, m + i + 1, m + i); }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals(); const tag = (g, e) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.setAttribute('em', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(e), 1)); return g; }, G = [tag(g, 0)];
  for (const z of [-L * .36, L * .36]) { G.push(tag(new T.BoxGeometry(2.1, .5, 3.4).translate(0, .62, z), 1)); for (const q of [-1.2, 1.2]) for (const x of [-.75, .75]) G.push(tag(new T.CylinderGeometry(.45, .45, .13, 14).rotateZ(Math.PI / 2).translate(x, .46, z + q), 1)); } G.push(tag(new T.BoxGeometry(2.3, .55, L * .3).translate(0, .75, 0), 1));
  if (k == 0 || k == 2 || k == 3 && !f && !b) { G.push(tag(new T.BoxGeometry(1.5, .28, L * .4).translate(0, 4.12, 0), 2)); if (k == 2 || f) for (const s of [-1, 1]) G.push(tag(new T.BoxGeometry(.06, .06, 1.75).rotateX(-.62 * s).translate(0, 4.75 + (s > 0 ? -.03 : .42), (s > 0 ? L * .28 : L * .28)), 1), tag(new T.BoxGeometry(1.5, .05, .1).translate(0, 5.35, L * .28 + .3), 1)); }
  return mergeGeometries(G);
}

export class Trains {
  constructor(D, zat, patch, std, cells) {
    this.D = D; this.zat = zat; this.t0 = Date.parse(D.start); this.live = []; this.group = new T.Group();
    this.P = D.paths.map(a => { const p = [], s = [0]; for (let i = 0; i < a.length; i += 2) p.push([a[i], a[i + 1]]); for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return {p, s, L: s[s.length - 1]}; });
    this.m = KIND.map((K, j) => { const g = carGeo(K), cap = 60, a = new T.InstancedBufferAttribute(new Float32Array(cap * 2), 2); g.setAttribute('st', a); const m = new T.InstancedMesh(g, patch(std({side: T.DoubleSide}), {k: 'tr', u2: {tK: {value: new T.Vector4(K.k, K.L / 2, K.f, K.b)}}, vd: 'attribute float em;attribute vec2 st;varying vec3 vP;varying vec3 vN;flat varying float vE;flat varying vec2 vS;', v: 'vP=position;vN=normal;vE=em;vS=st;', fd: 'varying vec3 vP;varying vec3 vN;flat varying float vE;flat varying vec2 vS;uniform vec4 tK;float bx2(vec2 p,vec2 c,vec2 h,float w){vec2 d=smoothstep(h+w,h-w,abs(p-c));return d.x*d.y;}',
      c: `float y=vP.y,z=vP.z,k=tK.x,w=length(fwidth(vP))*.6+.004,gl=0.,li=0.;vec3 c,lc=vec3(1.,.92,.78);xR=.32;vec3 W=vec3(.8,.82,.83),B=vec3(.015,.075,.24),C=vec3(.09,.36,.62),K=vec3(.012,.013,.016);bool gw=vS.y>.5;
       if(vE>1.5){c=vec3(.3,.31,.32);}else if(vE>.5){c=vec3(.035);xR=.7;}else{
        bool side=abs(vN.x)>.55,face=abs(vN.z)>.35;float ed=tK.y-(z>0.?z:-z);bool cab=z>0.?tK.z>.5:tK.w>.5;
        c=k<.5?mix(C,W,smoothstep(1.55-w,1.55+w,y)):k<1.5?mix(B,W,smoothstep(1.62-w,1.62+w,y)*(1.-smoothstep(3.05-w,3.05+w,y)*0.)):k<2.5?mix(B,C,smoothstep(2.05-w,2.05+w,y)):k<3.5?mix(W,vec3(.7),.2):vec3(.75,.78,.72);
        if(k<1.5&&k>.5)c=mix(c,C,smoothstep(.12+w,.12-w,abs(y-1.62)));if(k>2.5&&k<3.5)c=mix(c,B,smoothstep(.28+w,.28-w,abs(y-1.35)));if(gw)c=mix(vec3(.12,.36,.14),vec3(.82,.78,.3),smoothstep(2.-w,2.+w,y));
        if(vN.y>.6&&y>3.5)c=vec3(.36,.37,.38);
        if(side&&k!=2.){float per=k<.5?2.1:k<1.5?1.9:k<3.5?1.8:2.2;float zz=mod(z+per*.5,per)-per*.5;float inn=step(ed,cab?2.8:1.4);float band=smoothstep(1.02+w,1.02-w,abs(y-2.55)/.52);if(k<.5||k>2.5&&k<3.5)c=mix(c,K,smoothstep(.56+w,.56-w,abs(y-2.55))*(1.-inn));
         gl=bx2(vec2(zz,y),vec2(0.,2.55),vec2(per*.42,k<1.5&&k>.5?.42:.46),w)*(1.-inn);float dz=k<.5?abs(abs(z)-6.2):k>1.5&&k<4.5&&k>3.5?abs(abs(z)-5.):abs(abs(z)-tK.y+1.6+(cab?2.4:0.));float dr=smoothstep(.72+w,.72-w,dz)*step(1.1,y)*step(y,3.25);if(dr>.5){c=k<.5?vec3(.75,.77,.2)*.6:c*.82;gl=bx2(vec2(dz,y),vec2(0.,2.45),vec2(.42,.55),w);c*=1.-.5*smoothstep(.03,.0,abs(dz-.7));}}
        if(k>1.5&&k<2.5&&side){float cb=step(tK.y-abs(z),2.6)*step(1.3,tK.y-abs(z));gl=cb*smoothstep(.36+w,.36-w,abs(y-2.75));float gr=smoothstep(.3,.28,abs(y-2.95))*step(abs(z),4.6);c=mix(c,K*2.5*(.6+.8*step(.5,fract(y*14.))),gr*.8);}
        if(cab&&ed<(k>2.5&&k<3.5?5.8:1.7)&&!side){float up=k>2.5&&k<3.5?smoothstep(1.9,2.1,y)*step(ed,4.6)*step(1.2,ed):step(2.25,y)*step(y,3.45);if(abs(vP.x)<1.12)gl=max(gl,up);else c=mix(c,K,up*.0);if(k<.5||k>3.5)c=y<2.25?(gw?vec3(.82,.78,.3):vec3(.85,.65,.05)):c;float fr=z>0.?1.:-1.;vec2 q=vec2(abs(vP.x),y);li=smoothstep(.13,.09,length(q-vec2(k>2.5&&k<3.5?.55:.85,1.62)));lc=fr>0.?vec3(1.,.96,.85):vec3(1.,.05,.03);if(vS.x*fr<-.5||abs(vS.x)<.5){}}
        c=mix(c,vec3(.03,.04,.05),gl);xR=mix(xR,.07,gl);}
       xE=c*lampL(y)*1.2+gl*vec3(1.,.9,.72)*night*(k>1.5&&k<2.5?.06:.55)*(.7+.4*ns(vec2(z*2.,y)))+li*lc*(.5+night*3.);diffuseColor.rgb=mix(c,vec3(.86,.89,.93),snow*.6*step(.6,vN.y)*step(vE,.5));`}), cap); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; this.group.add(m); return {m, a, L: K.L}; });
    this.wires(cells, std);
  }
  // trolej nad elektrizovanými kolejemi, stožáry u hlavních tratí
  wires(cells, std) {
    const seg = new Map(), pl = []; for (const [main, p] of this.D.wire) { let run = 20; for (let i = 2; i < p.length; i += 2) { const [ax, ay, bx, by] = [p[i - 2], p[i - 1], p[i], p[i + 1]], k = Math.floor(ax / 500) * 1000 + Math.floor(ay / 500), L = Math.hypot(bx - ax, by - ay); if (L < .1) continue; let s = seg.get(k); if (!s) seg.set(k, s = []); const n = Math.ceil(L / 25); for (let q = 0; q < n; q++) { const X = t => ax + (bx - ax) * t, Y = t => ay + (by - ay) * t, a = q / n, b = (q + 1) / n; for (const h of main ? [5.65, 7] : [5.65]) s.push(X(a), this.zat(X(a), Y(a)) + h, -Y(a), X(b), this.zat(X(b), Y(b)) + h, -Y(b)); } if (main) { while (run < L) { const t = run / L; pl.push([ax + (bx - ax) * t, ay + (by - ay) * t, Math.atan2(by - ay, bx - ax)]); run += 58; } run -= L; } } }
    const lm = new T.LineBasicMaterial({color: 0x22262a, transparent: true, opacity: .55}); for (const s of seg.values()) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(s, 3)); g.computeBoundingSphere(); const l = new T.LineSegments(g, lm); l.visible = false; this.group.add(l); cells.push({hi: l, x: g.boundingSphere.center.x, z: g.boundingSphere.center.z, d: 700}); }
    const c = (r, h, x, y, z) => new T.CylinderGeometry(r, r, h, 6).translate(x, y, z), M = mergeGeometries([c(.13, 7.6, 3.2, 3.8, 0), new T.BoxGeometry(3.3, .07, .07).translate(1.6, 6.3, 0), new T.BoxGeometry(3.3, .05, .05).rotateZ(-.2).translate(1.7, 6.75, 0)].map(g => { g = g.index ? g.toNonIndexed() : g; return g; }));
    this.group.add(tiled(pl, M, std({color: 0x7c8580, roughness: .7}), cells, 800, (m, [x, y, a]) => m.makeRotationY(a - Math.PI / 2).setPosition(x, this.zat(x, y) + .1, -y)));
  }
  runs(t, i) { return i >= 0 && i < 364 && parseInt(this.D.cal[t[7]][i >> 2], 16) >> (i & 3) & 1; }
  index(p, add) { return Math.round((Date.UTC(p.y, p.m - 1, p.d) - this.t0) / 864e5) + add; }
  at(q, d) { const s = q.s; let a = 0, b = s.length - 1; while (b - a > 1) { const m = a + b >> 1; s[m] <= d ? a = m : b = m; } const t = (d - s[a]) / ((s[b] - s[a]) || 1), u = q.p[a], v = q.p[b]; return [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; }
  // poloha středu soupravy na trase v čase e (sekundy dne), null mimo mapu
  where(t, e) {
    const A = t[9], q = this.P[t[8]], ib = t[10], B = A[ib]; let d, v = 0, stand = 0; const F = A[0], Z = A[A.length - 1];
    if (!t[11] && e < B[2]) { if (e < B[2] - 540) return null; return {d: B[0], v: 0, stand: 1}; } if (!t[12] && e > B[1]) { if (e > B[1] + 240) return null; return {d: B[0], v: 0, stand: 1}; }
    const sp = (a, b) => (b[0] - a[0]) / Math.max(20, b[1] - a[2]); if (e < F[1]) { const w = Math.max(14, sp(F, A[1]) * 1.05); if (F[3]) { const a = .45, tb = w / a, x = F[1] - e; d = F[0] - (x < tb ? a * x * x / 2 : w * tb / 2 + w * (x - tb)); } else d = F[0] - w * (F[1] - e); v = w; if (d < -120) return null; }
    else if (e > Z[2]) { const w = Math.max(14, sp(A[A.length - 2], Z) * 1.05), x = e - Z[2]; if (Z[3]) { const a = .45, tb = w / a; d = Z[0] + (x < tb ? a * x * x / 2 : w * tb / 2 + w * (x - tb)); } else d = Z[0] + w * x; v = w; if (d > q.L + 120) return null; }
    else for (let i = 0; i < A.length; i++) { if (e <= A[i][2]) { if (e >= A[i][1]) { d = A[i][0]; if (A[i][3]) stand = 1; else v = 10; break; } const a = A[i - 1], b = A[i], Tt = b[1] - a[2], x = (e - a[2]) / Tt, D = b[0] - a[0], r0 = a[3] ? Math.min(.42, 45 / Tt) : 0, r1 = b[3] ? Math.min(.42, 45 / Tt) : 0, V = 1 / (1 - r0 / 2 - r1 / 2), g = x < r0 ? V * x * x / (2 * r0) : x > 1 - r1 ? 1 - V * (1 - x) ** 2 / (2 * r1) : V * (x - r0 / 2); d = a[0] + D * g; v = D / Tt; break; } }
    return {d, v, stand};
  }
  update(p, cx, cz) {
    const o = []; for (const [add, ds] of [[0, 0], [-1, 86400]]) { const i = this.index(p, add); for (const t of this.D.trains) { const e = p.s + ds, A = t[9]; if (e < A[0][1] - 900 || e > A[A.length - 1][2] + 900 || !this.runs(t, i)) continue; const w = this.where(t, e); if (w && w.d != null) o.push({id: 'v' + t[0] + t[11] + t[12] + add, t, ...w, train: 1}); } }
    this.live = o; for (const k of this.m) k.m.count = 0; const Q = new T.Quaternion(), E = new T.Euler(), M = new T.Matrix4(), V = new T.Vector3(), S = new T.Vector3(1, 1, 1);
    for (const b of o) { const q = this.P[b.t[8]], C = consist(b.t), len = C.reduce((a, k) => a + this.m[k].L, 0); b.len = len; [b.x, b.y] = this.at(q, clamp(b.d, 0, q.L)); let f = b.d + len / 2; const hh = this.at(q, clamp(b.d + 5, 0, q.L)); b.h = Math.atan2(hh[1] - b.y, hh[0] - b.x);
      for (const k of C) { const K = this.m[k], c = f - K.L / 2; f -= K.L; if (c < 8 || c > q.L - 8) continue; const A = this.at(q, Math.min(q.L, c + K.L * .36)), B = this.at(q, Math.max(0, c - K.L * .36)), x = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2; if (Math.hypot(x - cx, y + cz) > 4200 || K.m.count >= 60) continue; const za = this.zat(...A), zb = this.zat(...B), l = Math.hypot(A[0] - B[0], A[1] - B[1]) || 1; E.set(-Math.atan((za - zb) / l), Math.atan2(A[1] - B[1], A[0] - B[0]) + Math.PI / 2, 0, 'YXZ'); K.a.setXY(K.m.count, 1, b.t[5].startsWith('GW') ? 1 : 0); K.m.setMatrixAt(K.m.count++, M.compose(V.set(x, (za + zb) / 2 + .32, -y), Q.setFromEuler(E), S)); } }
    for (const k of this.m) { k.m.instanceMatrix.needsUpdate = k.a.needsUpdate = true; }
    return o;
  }
  // odjezdy z hlavního nádraží
  next(p, n = 8) { const o = [], m = p.s; for (const [a, ds] of [[-1, -86400], [0, 0], [1, 86400]]) { const i = this.index(p, a); for (const t of this.D.trains) if (t[12] && this.runs(t, i)) { const z = t[9][t[10]][2] + ds; if (z >= m - 20 && z < m + 36000) o.push([z / 60, t]); } } return o.sort((a, b) => a[0] - b[0]).slice(0, n); }
}
