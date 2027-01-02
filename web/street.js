// Uliční prostor: názvy ulic, troleje, semafory, přechody a zastávky.
import {whole} from './pace.js';
import * as T from 'three';
import {freeTex} from './mem.js';
import {streetHalf} from './lanes.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';


// ---------- názvy ulic: nápis leží podél ulice, čte se vždy zleva a drží čitelnou velikost
export function streetNames(net, zat, U) {
  const W = 4096, H = 2048, RH = 44, k = matchMedia('(pointer:coarse)').matches ? .5 : 1, cv = document.createElement('canvas'); cv.width = W * k; cv.height = H * k;
  const c = cv.getContext('2d'); c.scale(k, k); c.font = '700 31px Overpass,system-ui,sans-serif'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 7; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.strokeStyle = '#0f0'; c.fillStyle = '#ff0';   // červená = písmo, zelená = krytí
  const box = []; let x = 4, y = 0;
  net.names.forEach(n => { const w = Math.ceil(c.measureText(n).width) + 14; if (x + w > W) { x = 4; y += RH; } box.push([x, y, w]); c.strokeText(n, x + 7, y + RH / 2 + 2); c.fillText(n, x + 7, y + RH / 2 + 2); x += w + 4; });
  const t = freeTex(new T.CanvasTexture(cv)); t.format = T.RGFormat; t.anisotropy = 8;
  const L = net.labels, g = new T.InstancedBufferGeometry(); g.instanceCount = L.length;
  g.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new Float32Array(L.length * 4), B = new Float32Array(L.length * 4), D = new Float32Array(L.length * 2);
  L.forEach(([n, px, py, a, rank], i) => { const b = box[n]; A.set([px, zat(px, py) + .6, -py, a], i * 4); B.set([b[0] / W, 1 - (b[1] + RH) / H, b[2] / W, RH / H], i * 4); const near = L.some((q, j) => j < i && q[0] == n && Math.hypot(q[1] - px, q[2] - py) < 520); D.set([b[2] / RH, (rank <= 3 ? 3400 : rank == 4 ? 1500 : rank <= 7 ? 620 : 380) * (near ? .4 : 1)], i * 2); });   // opakovaný název téže ulice jen zblízka
  g.setAttribute('a', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('b', new T.InstancedBufferAttribute(B, 4)); g.setAttribute('d', new T.InstancedBufferAttribute(D, 2));
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, uniforms: {map: {value: t}, show: {value: 1}, ph: {value: 700}},
    vertexShader: `attribute vec4 a,b;attribute vec2 d;uniform float show,ph;varying vec2 u;varying float o;
     void main(){float q=distance(a.xyz,cameraPosition);o=show*smoothstep(d.y,d.y*.8,q)*smoothstep(14.,26.,q);float hi=cameraPosition.y-a.y,up=hi/q;
      vec3 r=vec3(cos(a.w),0.,-sin(a.w)),f=vec3(-sin(a.w),0.,-cos(a.w));vec3 vr=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
      if(dot(r,vr)<0.){r=-r;f=-f;}
      // z výšky leží název v ulici jen při pohledu shora; šikmo by ho měly zakrýt domy, proto zmizí
      float mx=d.y>1400.?26.:15.,s=clamp(q*21./ph,1.5,mx);o*=mix(1.,smoothstep(.43,.5,up),smoothstep(40.,60.,hi))*smoothstep(11.,15.,s*ph/q);vec3 e=normalize(cameraPosition-a.xyz);float k=1./clamp(sqrt(e.y*e.y+(1.-e.y*e.y)*pow(dot(normalize(vec2(e.x,e.z)+1e-5),r.xz),2.)),.42,1.);
      float kx=1./clamp(sqrt(1.-pow(dot(e,r),2.)),.5,1.);vec3 p=a.xyz+r*position.x*s*d.x*kx+f*position.y*s*k;u=b.xy+(position.xy+.5)*b.zw;
      gl_Position=o<.02?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform sampler2D map;varying vec2 u;varying float o;void main(){vec4 t=texture2D(map,u);gl_FragColor=vec4(vec3(1.,.985,.95)*smoothstep(.2,.8,t.r/max(t.g,.01)),t.g*o*.96);}`
  }));
  m.frustumCulled = false; m.renderOrder = 5; m.userData = {t, box, W, H, RH}; return m;
}
// uliční cedule na nárožích: název z téhož plátna jako popisky
export function plates(net, zat, patch, std, cells, atlas, half) {
  const use = new Map(), k = (x, y) => Math.round(x) + ',' + Math.round(y), out = [], done = new Set(); for (const r of net.roads) if (r[2] >= 0) for (let i = 0; i < r[0].length; i += 2) { const q = k(r[0][i], r[0][i + 1]); (use.get(q) || use.set(q, new Set()).get(q)).add(r[2]); }
  for (const r of net.roads) { if (r[2] < 0 || r[1] < 2 || r[1] > 9) continue; const p = r[0], n = p.length; for (const [i, j] of [[0, 2], [n - 2, n - 4]]) { if ((use.get(k(p[i], p[i + 1])) || new Set()).size < 2) continue; const id = r[2] + '|' + Math.round(p[i] / 30) + '|' + Math.round(p[i + 1] / 30); if (done.has(id)) continue; const dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], L = Math.hypot(dx, dy); if (L < 6) continue; done.add(id); const a = Math.atan2(dy, dx), o = half(r) + .7, d = Math.min(L * .8, 10); out.push([p[i] + Math.cos(a) * d + Math.sin(a) * o, p[i + 1] + Math.sin(a) * d - Math.cos(a) * o, a, r[2]]); } }
  const G = new T.Group(), {t, box: B, W, H, RH} = atlas, M4 = (M, [x, y, a]) => M.makeRotationY(a).setPosition(x, zat(x, y) + .1, -y);
  G.add(tiled(out, cyl(.03, 2.75, 0, 1.37, 0, 0x7d8488), std({vertexColors: true, metalness: .3, roughness: .5}), cells, 380, M4, true, 320));
  const m = patch(std({side: T.DoubleSide, roughness: .4}), {k: 'pl', u2: {map2: {value: t}}, vd: 'attribute vec4 bx;varying vec2 vP;varying vec2 vQ;', v: 'vP=uv;vQ=bx.xy+uv*bx.zw;', fd: 'varying vec2 vP;varying vec2 vQ;uniform sampler2D map2;', c: 'vec2 e=min(vP,1.-vP)*vec2(8.,1.);float b=step(.05,min(e.x,e.y));vec4 t=texture2D(map2,vQ);diffuseColor.rgb=mix(vec3(.75),mix(vec3(.02,.07,.26),vec3(.85),t.r),b);xE=diffuseColor.rgb*lampL(1.)*1.3;xR=.4;'});
  const cell = new Map(); for (const q of out) { const c = Math.floor(q[0] / 320) + ',' + Math.floor(q[1] / 320); (cell.get(c) || cell.set(c, []).get(c)).push(q); }
  for (const l of cell.values()) { const P = [], N = [], uv = [], bx = []; let cx = 0, cz = 0; for (const [x, y, a, n] of l) { const b = B[n], w = b[2] / RH * .3, z = zat(x, y) + 2.55; cx += x / l.length; cz -= y / l.length; for (const s of [1, -1]) { const ux = Math.cos(a) * s, uy = Math.sin(a) * s, nx = uy * .035, ny = -ux * .035; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { P.push(x + ux * (i - .5) * w + nx, z + j * .3, -(y + uy * (i - .5) * w + ny)); N.push(uy, 0, ux); uv.push(i, j); bx.push(b[0] / W, 1 - (b[1] + RH) / H, b[2] / W, RH / H); } } }
    const g = new T.BufferGeometry(); for (const [k, v, s] of [['position', P, 3], ['normal', N, 3], ['uv', uv, 2], ['bx', bx, 4]]) g.setAttribute(k, new T.Float32BufferAttribute(v, s)); const h = new T.Mesh(g, m); h.visible = false; G.add(h); cells.push({hi: h, x: cx, z: cz, d: 380}); }
  return G;
}

const col = (g, c) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, k = new T.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
export const box = (w, h, d, x, y, z, c) => col(new T.BoxGeometry(w, h, d).translate(x, y, z), c);
export const cyl = (r, h, x, y, z, c, s = 7) => col(new T.CylinderGeometry(r, r, h, s).translate(x, y, z), c);

// rozdělí instance do čtverců (strana nejvýš 1,4 dohledu, jinak by věci u kamery mizely), které se schovávají podle vzdálenosti; síť čtverce vznikne, až je poprvé na dohled, a po čase mimo dohled se uvolní (Lazy)
// leží bod v ploše křižovatky (s rezervou na patku sloupu)?
export function crossing(J) {
  const m = new Map(), key = (x, y) => Math.floor(x / 60) * 4096 + Math.floor(y / 60);
  for (const [l] of J.patch) { let x = 0, y = 0, b = [1e9, 1e9, -1e9, -1e9]; const p = []; for (let i = 0; i < l.length; i += 2) { p.push((x += l[i]) / 10, (y += l[i + 1]) / 10); b = [Math.min(b[0], x / 10), Math.min(b[1], y / 10), Math.max(b[2], x / 10), Math.max(b[3], y / 10)]; } p.b = b; for (let i = Math.floor((b[0] - 1) / 60); i <= (b[2] + 1) / 60; i++) for (let j = Math.floor((b[1] - 1) / 60); j <= (b[3] + 1) / 60; j++) { const k = i * 4096 + j; (m.get(k) || m.set(k, []).get(k)).push(p); } }
  const hit = (x, y) => (m.get(key(x, y)) || []).some(p => { if (x < p.b[0] || y < p.b[1] || x > p.b[2] || y > p.b[3]) return false; let o = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const a = p[i], b = p[i + 1], c = p[j], d = p[j + 1]; if (b > y != d > y && x < (c - a) * (y - b) / (d - b) + a) o = !o; } return o; });
  return (x, y) => hit(x, y) || hit(x + .4, y) || hit(x - .4, y) || hit(x, y + .4) || hit(x, y - .4);
}
export function tiled(items, geo, mat, cells, dist, set, shadow = true, TS = 500) {
  TS = Math.min(TS, Math.max(100, Math.round(dist * 1.4)));
  const m = new Map(), out = new T.Group(); out.matrixAutoUpdate = false;
  for (const it of items) { const k = Math.floor(it[0] / TS) * 1000 + Math.floor(it[1] / TS); (m.get(k) || m.set(k, []).get(k)).push(it); }
  const src = {geo, mat, set, shadow, out}; for (const l of m.values()) { let x = 0, z = 0; for (const it of l) { x += it[0]; z -= it[1]; } cells.push(new Lazy(l, src, x / l.length, z / l.length, dist)); }
  return out;
}
const LM = new T.Matrix4();
class Lazy {
  constructor(l, src, x, z, d) { this.l = l; this.s = src; this.x = x; this.z = z; this.d = d; this.hi = null; this.off = 0; }
  // stavba po krocích (volá cull v main.js s předstihem), hotová síť čeká skrytá
  *steps() { const {l, s} = this, h = new T.InstancedMesh(s.geo, s.mat, l.length); for (let i = 0; i < l.length; i++) { s.set(LM, l[i]); h.setMatrixAt(i, LM); if (i % 50 == 49) yield; } h.computeBoundingSphere(); h.castShadow = s.shadow; h.receiveShadow = true; h.matrixAutoUpdate = false; h.visible = false; s.out.add(h); this.hi = h; }
  show(on) {
    if (on) { this.off = 0; if (!this.hi) whole(this.steps()); this.hi.visible = true; }
    else if (this.hi) { this.hi.visible = false; if (++this.off > 180) { this.s.out.remove(this.hi); this.hi.dispose(); this.hi = null; } }
  }
}

const SC = new T.Vector3();
// trolejový stožár: tři stupně trubky, dvířka, číslo a objímky převěsu
const TROLLEY = () => mergeGeometries([[.13, 4.3, 2.1], [.108, 2.4, 5.4], [.088, 1.6, 7.35]].map(([r, h, y]) => col(new T.CylinderGeometry(r, r, h, 10, 1, true).translate(0, y, 0), 0x7f8582)).concat([[.13, .108, 4.28], [.108, .088, 6.62], [.088, .02, 8.17]].map(([a, b, y]) => col(new T.CylinderGeometry(b, a, .07, 10, 1, true).translate(0, y, 0), 0x767c79)), col(new T.CylinderGeometry(.2, .23, .42, 10).translate(0, .12, 0), 0x86837a), ...[6.33, 5.6].map(y => cyl(.125, .07, 0, y, 0, 0x4a4f50, 9)), box(.12, .44, .02, 0, .92, -.125, 0x656b69), box(.12, .44, .02, 0, .92, .125, 0x656b69), box(.13, .1, .01, 0, 2.35, -.129, 0xd9d6c6), box(.13, .1, .01, 0, 2.35, .129, 0xd9d6c6)));
// drát je na obrazovce vždy celý pixel široký, proto s dálkou slábne (plný do k metrů)
export const thin = (m, k) => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', `#include <fog_fragment>\ngl_FragColor.a*=min(1.,${k.toFixed(1)}/vFogDepth);`); }; m.customProgramCacheKey = () => 'dr' + k; return m; };
export function wires(net, zat, std, cells, tr) {
  const G = new T.Group(), seg = new Map(), poles = [], hang = [], arms = [], H = 5.55, near = new Map(), free = (x, y, k) => { if (tr?.jn?.(x, y)) return false; for (const e of tr?.near(x, y) || []) if (e.c < 9 && tr.proj(e, x, y)[0] < e.hw + k) return false; return true; };
  // osy drátů pro sběrače: úseky podle čtverců 32 m
  const axis = s => { for (let i = Math.floor(Math.min(s[0], s[3]) / 32); i <= Math.max(s[0], s[3]) / 32; i++) for (let j = Math.floor(Math.min(s[1], s[4]) / 32); j <= Math.max(s[1], s[4]) / 32; j++) { const k = i * 8192 + j; (near.get(k) || near.set(k, []).get(k)).push(s); } };
  const add = (ax, ay, az, bx, by, bz) => { const k = Math.floor(ax / 500) * 1000 + Math.floor(ay / 500); let s = seg.get(k); if (!s) seg.set(k, s = []); s.push(ax, az, -ay, bx, bz, -by); };
  for (const r of net.roads) {
    if (!r[6]) continue; const p = r[0], half = streetHalf(r), off = r[3] ? [0] : [-half * .5, half * .5]; let run = 14;
    for (let i = 2; i < p.length; i += 2) {
      const ax = p[i - 2], ay = p[i - 1], bx = p[i], by = p[i + 1], L = Math.hypot(bx - ax, by - ay); if (L < .5) continue; const nx = -(by - ay) / L, ny = (bx - ax) / L, hd = Math.atan2(by - ay, bx - ax), za = zat(ax, ay, hd) + H, zb = zat(bx, by, hd) + H;
      for (const o of off) axis([ax + nx * o, ay + ny * o, za, bx + nx * o, by + ny * o, zb]);
      const n = Math.ceil(L / 14), at = (o, t) => [ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o, za + (zb - za) * t];   // po kouscích, dlouhou úsečku za kamerou některé karty nenakreslí
      for (const o of off) for (const w of [-.3, .3]) for (let i = 0; i < n; i++) add(...at(o + w, i / n), ...at(o + w, (i + 1) / n));
      while (run < L) {
        // sloupy nesmějí stát v jiné ulici: na křižovatce se závěs posune o pár metrů
        let t = run / L, e = half + 1.05; const S = r[3] ? [1] : [1, -1], ok = t => S.every(s => free(ax + (bx - ax) * t + nx * e * s, ay + (by - ay) * t + ny * e * s, .45)), v = [0, 4, -4, 8, -8].map(o => (run + o) / L).find(t => t > 0 && t < 1 && ok(t)); if (v == null) { run += 27; continue; } t = v;
        const x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = zat(x, y, hd) + H;
        for (const s of S) poles.push([x + nx * e * s, y + ny * e * s, hd]);
        // převěs mezi stožáry: nad každou dvojicí drátů klesne k izolační tyči
        if (r[3]) { arms.push([x + nx * e, y + ny * e, z, hd, e + .75]); for (const c of [.5, -.5]) add(x + nx * c, y + ny * c, z + .09, x + nx * c, y + ny * c, z + .36); }
        const k = r[3] ? [.55, -.55] : [e, ...[...off].reverse().flatMap(o => [o + .55, o - .55]), ...r[3] ? [] : [-e]]; for (let i = 1; i < k.length; i++) { const u = k[i - 1], v = k[i], q = c => z + (Math.abs(c) == e ? .75 : .09); add(x + nx * u, y + ny * u, q(u), x + nx * v, y + ny * v, q(v)); }
        for (const c of off) hang.push([x + nx * c, y + ny * c, z, hd]); run += 27;
      }
      run -= L;
    }
  }
  const lm = thin(new T.LineBasicMaterial({color: 0x15171a, transparent: true, opacity: .8}), 70);
  for (const [k, s] of seg) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(s, 3)); const l = new T.LineSegments(g, lm); l.visible = false; g.computeBoundingSphere(); G.add(l); const c = g.boundingSphere.center; cells.push({hi: l, x: c.x, z: c.z, d: 520}); }
  G.add(tiled(poles, TROLLEY(), std({vertexColors: true, metalness: .15, roughness: .75}), cells, 620, (M, [x, y, h]) => M.makeTranslation(x, zat(x, y, h), -y)));
  // jednosměrka má stožár jen na jedné straně: drát nese trubkový výložník s táhlem
  G.add(tiled(arms, mergeGeometries([col(new T.CylinderGeometry(.032, .032, 1, 7).rotateX(Math.PI / 2).translate(0, .36, .5), 0x7d8380), col(new T.CylinderGeometry(.009, .009, 1, 4).rotateX(Math.PI / 2).translate(0, 0, .5).applyMatrix4(new T.Matrix4().set(1, 0, 0, 0, 0, 1, -1.35, 1.75, 0, 0, .86, 0, 0, 0, 0, 1)), 0x33373a)]), std({vertexColors: true, metalness: .15, roughness: .7}), cells, 420, (M, [x, y, z, h, w]) => M.makeRotationY(h).scale(SC.set(1, 1, w)).setPosition(x, z, -y)));
  // závěs dvojice drátů: izolační tyč na převěsu, izolátory a držáky, které svírají drát
  const part = (g, c) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3), q = new T.Color(c); for (let i = 0; i < n; i++) q.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
  G.add(tiled(hang, mergeGeometries([part(new T.CylinderGeometry(.014, .014, 1.1, 5).rotateZ(Math.PI / 2).translate(0, .09, 0), 0x2a2d30), ...[-.3, .3].flatMap(x => [part(new T.CylinderGeometry(.03, .045, .07, 7).translate(x, .055, 0), 0x5b3a2a), part(new T.BoxGeometry(.03, .03, .22).translate(x, .012, 0), 0x3b3f43)]), ...[-.55, .55].map(x => part(new T.SphereGeometry(.045, 6, 5).translate(x, .09, 0), 0x5b3a2a))]), std({vertexColors: true, roughness: .6}), cells, 150, (M, [x, y, z, h]) => M.makeRotationY(h - Math.PI / 2).setPosition(x, z, -y)));
  // nejbližší drát ve směru h do 4 m od bodu: [x, y, výška, směr]
  G.userData.at = (x, y, h) => {
    let m = 4, o = null; const i = Math.floor(x / 32), j = Math.floor(y / 32), c = Math.cos(h), n = Math.sin(h);
    for (let u = i - 1; u < i + 2; u++) for (let v = j - 1; v < j + 2; v++) for (const s of near.get(u * 8192 + v) || []) { const dx = s[3] - s[0], dy = s[4] - s[1], L = Math.hypot(dx, dy); if (Math.abs(dx * c + dy * n) < L * .8) continue; const t = Math.min(1, Math.max(0, ((x - s[0]) * dx + (y - s[1]) * dy) / L / L)), X = s[0] + dx * t, Y = s[1] + dy * t, d = Math.hypot(x - X, y - Y); if (d < m) { m = d; o = [X, Y, s[2] + (s[5] - s[2]) * t, Math.atan2(dy, dx)]; } }
    return o;
  };
; G.userData.poles = poles;
  return G;
}

// ---------- semafory: barvu bere z provozu (Traffic.light), takže svítí to, podle čeho auta jedou
const DISC = (r, x, y, z, c, s = 12) => col(new T.CircleGeometry(r, s).rotateY(-Math.PI / 2).translate(x, y, z), c);
// návěstidlo o n světlech, čelem k -x; y je střed horního světla
function lamps3(n, y, z = 0, r = .105) {
  const K = 0x111315, l = [box(.17, n * .3 + .04, .31, 0, y - (n - 1) * .15, z, K), box(.05, .05, .05, .1, y - .1, z, K)];
  for (let i = 0; i < n; i++) { l.push(DISC(r, -.088, y - i * .3, z, [0x240505, n > 2 ? 0x241703 : 0x041a0b, 0x041a0b][i])); l.push(col(new T.CylinderGeometry(r + .018, r + .018, .17, 10, 1, true, Math.PI * .5 - 2.1, 4.2).rotateZ(Math.PI / 2).translate(-.17, y - i * .3, z), K)); }
  return l;
}
export class Lights {
  constructor(traffic, zat, std, cells, net) {
    this.t = traffic; this.group = new T.Group(); this.zat = zat; const H = [], one = [], arm = [[], [], []], ped = [], G = 0x8b9094;
    for (const h of traffic.heads) {
      const e = h.e, q = traffic.pos(e, Math.min(e.stop + 1.5, e.L), e.lanes - 1, 1), o = e.hw - (e.one ? (e.lanes - 1) / 2 * 3.1 : (e.lanes - .5) * 3.1 + e.sh) + .55, x = q[0] + Math.sin(q[2]) * o, y = q[1] - Math.cos(q[2]) * o; H.push([x, y, q[2], h, 3.35, 0, e.lanes > 1 ? .25 : .22]);
      // nad víc pruhů sahá výložník s druhým návěstidlem
      if (e.lanes > 1) { const k = Math.min(3, e.lanes) - 1, w = [0, 3.6, 5.4][k]; arm[k].push([x, y, q[2]]); H.push([x, y, q[2], h, 5.2, -w, .22]); } else one.push([x, y, q[2]]);
    }
    // přechody se signály: chodci mají volno, když auta v té ulici stojí
    for (const [x, y, k] of net.signals) {
      if (k) continue; let b = [2.5], E; for (const e of traffic.near(x, y)) { const q = traffic.proj(e, x, y); if (e.c < 8 && q[0] < b[0]) { b = q; E = e; } } if (!E) continue; let X = E.X || E.rev?.X; if (!X) { let m = 45; for (const c of traffic.X) if (c.ap.length) for (const p of c.pts) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < m) { m = d; X = c; } } } if (!X) continue;
      const g = E.X == X ? E.g : E.rev?.X == X ? E.rev.g : Math.abs(Math.cos(E.h1 - X.ap[0].h1)) > .7 ? X.ap[0].g : 1 - X.ap[0].g, a = b[2]; for (const s of [1, -1]) { const u = E.hw + .5, v = -2.6 * s, px = x + Math.sin(a) * u * s + Math.cos(a) * v, py = y - Math.cos(a) * u * s + Math.sin(a) * v; let ok = true; for (const e of traffic.near(px, py)) if (e.c < 9 && traffic.proj(e, px, py)[0] < e.hw + .25) ok = false; if (ok) ped.push([px, py, a - s * Math.PI / 2, {X, g}, 2.45, 0, .22]); }
    }
    this.H = H; traffic.hp = H; this.ped = ped; this.at = [...one, ...arm.flat(), ...ped]; const mat = std({vertexColors: true, metalness: .15, roughness: .55, side: T.DoubleSide}), put = (M, [x, y, h]) => M.makeRotationY(h).setPosition(x, zat(x, y) + .2, -y), back = (y, z) => [box(.012, 1.2, .56, .035, y - .3, z, 0xd4d5d0), box(.012, 1.12, .48, .025, y - .3, z, 0x111315)], mast = [cyl(.055, 4.6, 0, 2.05, 0, G, 9), cyl(.09, .25, 0, .05, 0, G, 9)];
    this.group.add(tiled(one, mergeGeometries([...mast, ...lamps3(3, 3.35, 0).map(g => g.translate(-.13, 0, 0))]), mat, cells, 420, put));
    arm.forEach((l, k) => { const w = [0, 3.6, 5.4][k]; if (l.length) this.group.add(tiled(l, mergeGeometries([cyl(.09, 5.8, 0, 2.7, 0, G, 9), cyl(.14, .3, 0, .05, 0, G, 9), col(new T.CylinderGeometry(.04, .065, w + .2, 8).rotateX(-Math.PI / 2).translate(0, 5.45, -w / 2), G), ...lamps3(3, 3.35, 0).map(g => g.translate(-.16, 0, 0)), ...[...lamps3(3, 5.2, -w), ...back(5.2, -w)].map(g => g.translate(-.13, 0, 0))]), mat, cells, 420, put)); });
    this.group.add(tiled(ped, mergeGeometries([cyl(.045, 2.75, 0, 1.2, 0, G, 8), cyl(.08, .2, 0, .05, 0, G, 8), ...lamps3(2, 2.45, 0).map(g => g.translate(-.13, 0, 0)), box(.09, .17, .11, -.07, 1.05, 0, 0xc78a08), box(.02, .05, .05, -.12, 1.03, 0, 0x1a1c1e)]), mat, cells, 200, put));
    const im = (g, n) => { const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({toneMapped: false}), Math.max(1, n)); m.frustumCulled = false; m.count = 0; m.setColorAt(0, new T.Color()); this.group.add(m); return m; }, part = (w, h, x, y, r = 0) => new T.PlaneGeometry(w, h).rotateZ(r).translate(x, y, 0), man = l => mergeGeometries([new T.CircleGeometry(.017, 8).translate(0, .066, 0), ...l]);
    this.m = im(new T.CircleGeometry(.103, 14), H.length * 2); this.w = [im(man([part(.044, .066, 0, .012), part(.034, .07, 0, -.05)]), ped.length), im(man([part(.03, .062, 0, .014, -.1), part(.017, .078, -.02, -.05, -.45), part(.017, .078, .022, -.05, .45), part(.012, .055, -.026, .012, -.6), part(.012, .055, .028, .014, .6)]), ped.length)];
    this.C = [new T.Color(1, .09, .05), new T.Color(1, .6, .05), new T.Color(.1, 1, .42)];
  }
  update(cx, cz) {
    const M = this.M ??= new T.Matrix4(), t = this.t, far = 700; let n = 0; const lens = (q, z, o, s) => { const x = q[0], y = q[1], h = q[2]; q.z ??= this.zat(x, y) + .2; const f = q[6]; M.makeRotationY(h - Math.PI / 2); M.setPosition(x - Math.cos(h) * f + Math.sin(h) * o, q.z + z - s * .3, -(y - Math.sin(h) * f - Math.cos(h) * o)); };
    for (const q of this.H) {
      if (Math.abs(q[0] - cx) + Math.abs(-q[1] - cz) > far) continue; const X = q[3].X, g = q[3].g, s = t.light(X, g), T0 = t.t; let am = false; if (!s && !(X.until > T0)) { t.t = T0 + 1.3; am = t.light(X, g) == 2; t.t = T0; }   // červená se žlutou těsně před volnem
      for (const c of am ? [0, 1] : [s]) { lens(q, q[4], q[5], c); this.m.setMatrixAt(n, M); this.m.setColorAt(n++, this.C[c]); }
    }
    this.m.count = n; if (n) this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = true; const k = [0, 0];
    for (const q of this.ped) { if (Math.abs(q[0] - cx) + Math.abs(-q[1] - cz) > 220) continue; const X = q[3].X, go = t.light(X, q[3].g) == 0 && (X.ap.every(e => e.g == q[3].g) || t.light(X, 1 - q[3].g) == 2) ? 1 : 0, m = this.w[go]; lens(q, 2.45, 0, go); m.setMatrixAt(k[go], M); m.setColorAt(k[go]++, this.C[go * 2]); }
    this.w.forEach((m, i) => { m.count = k[i]; if (k[i]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; });
  }
}

// ---------- zastávky: označník (u zastávek s elektronickou tabulí širší sloup podle fotografie), přístřešek a lavička podle OSM.
// Osa x míří ve směru jízdy, z od vozovky. Jména a čísla linek jsou z jízdního řádu, podoba přístřešku je odhad.
export function stops({G, PL, mhd, tr, zat, patch, std, cells, vm, up, lift, solid, road, take, block, bins, baskets, benches, k}) {
  const S = 0x3a3f43, P = 0xe4e2da, B = 0x12408c, INK = 0x9a9a98, W = 2048, sc = k < 1 ? .5 : 1, RH = 36, n = {totem: 0, pole: 0, shelter: 0, none: 0};
  // popisky v jednom plátně, stačí jediný kanál
  const text = new Map(), rows = [], cv = document.createElement('canvas'), c = cv.getContext('2d'), F = '700 29px Overpass,system-ui,sans-serif'; c.font = F; let x0 = 200, y0 = 2; const want = t => { if (text.has(t)) return; const w = Math.min(520, Math.ceil(c.measureText(t).width) + 12); if (x0 + w > W) { x0 = y0 + RH < 180 ? 200 : 2; y0 += RH; } text.set(t, [x0, y0, w]); x0 += w + 6; };
  const linesOf = i => { const l = [...mhd.plat[i].lines.keys()].sort((a, b) => parseInt(a) - parseInt(b)); let s = ''; for (const v of l) { if ((s + '  ' + v).length > 26) { s += ' …'; break; } s += (s ? '  ' : '') + v; } return s; };
  PL.forEach((p, i) => { want(p[0]); const l = linesOf(i); if (l) want(l); }); want('MHD'); const H = Math.ceil((y0 + RH) / 64) * 64; cv.width = W * sc; cv.height = H * sc; c.scale(sc, sc); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = F; c.textBaseline = 'middle'; c.textAlign = 'center'; for (const [t, [x, y, w]] of text) c.fillText(t, x + w / 2, y + RH / 2 + 2, w - 8);
  { c.beginPath(); c.roundRect(14, 46, 164, 78, 12); c.fill(); c.fillRect(34, 32, 60, 8); c.fillStyle = '#000'; for (let q = 0; q < 5; q++) c.fillRect(24 + q * 30, 58, 24, 28); c.fillStyle = '#fff'; for (const x of [52, 138]) { c.beginPath(); c.arc(x, 124, 17, 0, 7); c.fill(); } c.fillStyle = '#000'; for (const x of [52, 138]) { c.beginPath(); c.arc(x, 124, 8, 0, 7); c.fill(); } } text.set('bus', [0, 0, 192, 156]);
  const map = freeTex(new T.CanvasTexture(cv)); map.format = T.RedFormat; map.anisotropy = 4;
  const Q = new Map(), quad = (x, y, z, ux, uy, w, h, t, kd) => { const key = Math.floor(x / 320) + ',' + Math.floor(y / 320), r = t ? text.get(t) : [0, 0, 1, 1], tw = r[2], th = r[3] || RH; h = Math.min(h, kd > 2 ? h : w / (tw / th * .8)); const g = Q.get(key) || Q.set(key, {p: [], n: [], u: [], x: 0, z: 0, c: 0}).get(key), m = kd > 2 ? 0 : Math.max(0, w / h - tw / th) / 2 * th, X = (r[0] - m) / W, V = 1 - (r[1] + th) / H, UW = (tw + 2 * m) / W, VH = th / H; g.x += x; g.z -= y; g.c++; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { g.p.push(x + ux * (i - .5) * w, z + (j - .5) * h, -(y + uy * (i - .5) * w)); g.n.push(uy, 0, ux); g.u.push(kd > 2 ? i : X + i * UW, kd > 2 ? j : V + j * VH, kd, t ? r[0] / W - .001 : 0, t ? (r[0] + tw) / W + .001 : 1); } };
  const tot = [], pol = [], led = [], sh = [], sl = [], bn = [], bl = [], city = [], bin = [], raw = PL.map(p => [p[1], p[2]]);
  PL.forEach((p, i) => {
    // označník stojí až za obrubníkem, i když ho mapa kreslí ve vozovce
    for (let q = 0; q < 3; q++) for (const e of tr.near(p[1], p[2])) { if (e.c > 8) continue; const [d, , a] = tr.proj(e, p[1], p[2]), m = e.hw + .5 - d; if (m > 0 && Math.abs(Math.cos(a - p[3])) > .8) { p[1] += Math.sin(p[3]) * m; p[2] -= Math.cos(p[3]) * m; } }
    const h = p[3], cs = Math.cos(h), sn = Math.sin(h), at = (u, d) => [p[1] + cs * u + sn * d, p[2] + sn * u - cs * d], [x, y] = [p[1], p[2]], big = p[5] & 2, z = zat(x, y) + lift(x, y), pl = mhd.plat[i], ln = linesOf(i), wide = !solid(...at(0, big ? 1.5 : .9), .15)[2]; pl.x = x; pl.y = y; take(x, y, .4);
    const face = (d, y, w, h, t, kd, f) => { for (const s of [1, -1]) quad(...at(-s * f, d), z + y, sn * s, -cs * s, w, h, t, kd); };
    if (big) { n.totem++; tot.push([x, y, h]); face(.25, 2.95, .42, .4, 'bus', 0, .096); face(.25, 2.45, .34, .2, 'MHD', 2, .096); face(.25, 2.18, .7, .14, p[0], 0, .087); if (ln) face(.25, 2.03, .68, .13, ln, 1, .087); block(...at(0, .25), h, .1, .4); if (wide) led.push([x, y, h]); pl.bd = wide ? [1.17, z - zat(x, y) + 2.45, .8] : [.25, z - zat(x, y) + 1.36, .54, 2.8]; }
    else { n.pole++; pol.push([x, y, h]); face(.32, 2.82, .38, .36, 'bus', 0, .024); face(.32, 2.495, .56, .12, p[0], 0, .02); if (ln) face(.32, 2.37, .54, .11, ln, 1, .02); pl.bd = wide ? [.57, z - zat(x, y) + 1.55, .8] : [.32, z - zat(x, y) + 1.55, .42]; }
    if (p[5] & 1) {
      // místo za označníkem: volné od zdí i vozovky, otevřenou stranou k ulici
      let b = null; for (const u of [-3.6, 3, -5.5, 5]) { for (const d of [1.75, 1.45, 1.15, .95]) { const q = [[-2.1, .72], [0, .72], [2.1, .72], [-2.1, -.6], [2.1, -.6]].map(([a, c]) => at(u + a, d + c)); if (q.every(v => !solid(...v, .08)[2] && !road(...v, .15))) { b = [u, d]; break; } } if (b) break; }
      if (Math.hypot(x - 262, y + 277) < 14) { b = null; p[5] &= ~1; }   // skutečný přístřešek z mapy staví lm/senovazne.js
      if (!b) n.none++; else { n.shelter++; const [u, d] = b, [X, Y] = at(u, d), Z = zat(X, Y) + lift(X, Y), a = (u, w) => [X + cs * u + sn * w, Y + sn * u - cs * w]; const lit = pl.lines.size > 2; (lit ? sl : sh).push([X, Y, h]); p.sh = b; if (p[5] & 4) (lit ? bl : bn).push([X, Y, h]); quad(...a(0, -.842), Z + 2.47, -cs, -sn, 2.6, .17, p[0], 1); block(...a(0, .66), h, 2, .06); take(X, Y, 2.2); for (const q of [-1.95, 1.95]) block(...a(q, .1), h, .05, .5);
        quad(...a(1.2, .612), Z + 1.45, -cs, -sn, .5, .7, null, 3); if (pl.lines.size > 2) { city.push([X, Y, h]); for (const s of [1, -1]) quad(...a(1.95 + s * .071, .05), Z + 1.3, -sn * s, cs * s, 1.02, 1.6, null, 4 + (i * 7 + (s > 0 ? 2 : 0)) % 4); } }
    } else if (p[5] & 4 && !benches.some(q => Math.hypot(q[0] - x, q[1] - y) < 12)) { const q = [[-2.2, 1.5], [-2.2, .95], [2, 1.5]].map(v => at(...v)).find(v => !solid(...v, .5)[2] && !road(...v, .5)); if (q) bn.push([q[0] - sn * .3, q[1] + cs * .3, h]); }
  });
  for (const [X, Y] of bins) { const i = raw.findIndex(q => Math.hypot(q[0] - X / 10, q[1] - Y / 10) < 3); if (i < 0 || baskets.some(q => Math.hypot(q[0] - X / 10, q[1] - Y / 10) < 12)) continue; const p = PL[i], h = p[3], q = [p[1] - Math.cos(h) * 1.1 + Math.sin(h) * .35, p[2] - Math.sin(h) * 1.1 - Math.cos(h) * .35]; if (solid(...q, .3)[2] || road(...q, .35)) continue; bin.push([...q, h]); block(...q, h, .25, .25); }
  const paper = (y, z, w, h, d) => [box(d, h, w, 0, y, z, P), ...[.34, .2, .1, 0, -.1, -.2, -.32].map((v, i) => box(d + .004, i ? h * .035 : h * .07, w * (i ? .8 : .6), 0, y + v * h, z, i ? INK : 0xa3222a))];
  const M = d => d * 240 * k + 60, add = (l, g, m = vm, d = 1, s = true) => l.length && G.add(tiled(l, g, m, cells, M(d), up, s, 320));
  add(tot, mergeGeometries([box(.16, 3.3, .74, 0, 1.65, .25, 0x8a8780), box(.17, .06, .78, 0, .03, .25, 0x55575a), box(.18, .58, .62, 0, 2.95, .25, B), box(.18, .34, .56, 0, 2.45, .25, 0xb01c24), ...paper(1.62, .25, .34, .46, .172), ...paper(1.08, .25, .34, .46, .172)]));
  add(pol, mergeGeometries([cyl(.034, 3.15, 0, 1.57, 0, 0x858b8e, 9), box(.04, .5, .5, 0, 2.82, .32, B), box(.034, .27, .58, 0, 2.43, .32, 0xd9d9d4), box(.035, .74, .5, 0, 1.55, .32, 0x4a4f53), ...paper(1.55, .32, .42, .64, .042)]));
  add(led, mergeGeometries([box(.035, .6, .96, 0, 2.45, 1.17, 0x121416), box(.04, .04, .16, 0, 2.62, .66, 0x55575a), box(.04, .04, .16, 0, 2.28, .66, 0x55575a)]));
  const L = 1.95, gl = mergeGeometries([...[-1.3, 0, 1.3].map(x => box(1.24, 1.95, .012, x, 1.32, .64, 0xffffff)), box(.012, 1.95, 1.05, -L, 1.32, .05, 0xffffff)]);
  // přístřešek s reklamní vitrínou má pod střechou svítidlo; ve tmě osvětlí stěny, lavičku i strop (odhad)
  const sm = patch(std({vertexColors: true}), {k: 'psl', vd: 'varying vec3 vP;', v: 'vP=transformed;', fd: 'varying vec3 vP;', c: 'float u=clamp((2.46-vP.y)/2.5,0.,1.),f=step(vP.y,2.52)*smoothstep(.95,.2,abs(vP.z))*(1.-.55*u),lp=step(abs(vP.z-.12),.045)*step(abs(vP.x),1.31)*step(2.47,vP.y)*step(vP.y,2.505);xR=.5;xS=.05;xE=diffuseColor.rgb*(lampL(.8)*1.2+vec3(1.,.96,.88)*night*f*.85)+vec3(1.,.96,.88)*lp*night*1.7;'});
  const shG = mergeGeometries([box(4.36, .07, 1.7, 0, 2.55, 0, S), box(4.4, .2, .05, 0, 2.47, -.815, S), box(4.4, .12, .05, 0, 2.5, .83, S), box(4.3, .015, 1.6, 0, 2.595, 0, 0x6f7678), ...[-L, -.65, .65, L].map(x => box(.06, 2.5, .06, x, 1.25, .64, S)), ...[-L, L].flatMap(x => [box(.06, 2.5, .06, x, 1.25, -.52, S), box(.05, .05, 1.1, x, 2.32, .05, S), box(.05, .05, 1.1, x, .32, .05, S)]), box(3.9, .05, .05, 0, 2.32, .64, S), box(3.9, .05, .05, 0, .32, .64, S), ...[-1.3, 0, 1.3].map(x => box(1.24, .035, .016, x, 1.5, .64, 0xc9cfd0)), box(.54, .74, .02, 1.2, 1.45, .628, 0x55595c), box(2.6, .035, .085, 0, 2.487, .12, 0xdfe2e2), box(4.42, .035, .07, 0, 2.6, .85, 0x2b2f33), cyl(.028, 2.45, L + .06, 1.24, .72, 0x4c5154, 7),
    ...[-L, -.65, .65, L].map(x => box(.14, .015, .14, x, .012, .64, 0x6b7074)), ...[-L, L].map(x => box(.14, .015, .14, x, .012, -.52, 0x6b7074)), ...[-1.3, 0, 1.3].map(x => box(1.24, .012, .016, x, 1.44, .64, 0xc9cfd0))]);
  add(sh, shG, vm, 1.5); add(sl, shG, sm, 1.5);
  add([...sh, ...sl], gl, std({color: 0x4d5f60, transparent: true, opacity: .17, roughness: .04, envMapIntensity: 1.6, depthWrite: false}), .6, false);
  const bnG = mergeGeometries([...[.12, .24, .36].map(z => box(2.3, .035, .1, -.35, .47, z, 0x7a5230)), box(2.3, .1, .03, -.35, .76, .46, 0x7a5230), ...[-1.3, .6].flatMap(x => [box(.05, .46, .05, x, .23, .24, S), box(.05, .04, .36, x, .43, .26, S), box(.05, .42, .04, x, .64, .49, S)])]); add(bn, bnG, vm, .8); add(bl, bnG, sm, .8);
  add(city, mergeGeometries([box(.13, 1.95, 1.16, L, 1.3, .05, 0x24272a), box(.1, .3, .9, L, .2, .05, 0x24272a)]), vm, .9);
  add(bin, mergeGeometries([col(new T.CylinderGeometry(.24, .23, .78, 14).translate(0, .39, 0), 0x8b877e), cyl(.255, .05, 0, .8, 0, 0x173f86, 14), cyl(.2, .1, 0, .87, 0, 0x173f86, 14), cyl(.13, .02, 0, .93, 0, 0x0c0d0e, 12)]), vm, .6);
  const lm = patch(std({}), {k: 'lb', u2: {map2: {value: map}}, vd: 'attribute vec2 u2;attribute vec3 kd;varying vec2 vP;flat varying vec3 vK;', v: 'vP=u2;vK=kd;', fd: 'varying vec2 vP;flat varying vec3 vK;uniform sampler2D map2;', c: `float k=vK.x;vec3 c;xR=.45;if(k<2.5){float t=texture2D(map2,vP).r*step(vK.y,vP.x)*step(vP.x,vK.z);c=k<.5?mix(vec3(.72,.72,.69),vec3(.012),t):k<1.5?mix(vec3(.018,.02,.024),vec3(.75),t):mix(vec3(.43,.012,.018),vec3(.75),t);xE=c*lampL(1.)*1.6;}
    else if(k<3.5){vec2 p=vec2(vP.x*2.,vP.y),g=vec2(fract(p.x),p.y);float ro=floor(g.y*22.),pn=floor(p.x),bd=step(.05,g.x)*step(g.x,.95)*step(.04,g.y);c=vec3(.7,.69,.66);if(bd>.5){if(g.y>.93)c=vec3(.4,.02,.025);else if(g.y>.84)c=mix(c,vec3(.03),step(g.x,.24)+step(.3,g.x)*step(g.x,.8)*step(abs(g.y-.905),.008)+step(.3,g.x)*step(g.x,.62)*step(abs(g.y-.87),.006));else{if(mod(ro,2.)<.5)c*=.86;if(g.x<.17)c=mix(vec3(.3,.31,.33),vec3(.7),step(abs(g.x-.11),.025)*step(abs(fract(g.y*22.)-.5),.26));else{float k=floor(g.x*13.);c=mix(c,vec3(.06),step(.25,fract(g.x*13.))*step(abs(fract(g.y*22.)-.5),.25)*step(h1(vec2(ro,k+pn*20.)),(g.x<.5?.95:.5)-.4*step(18.,ro)));}}}xE=c*lampL(1.)*1.5;}
    else{float q=k-4.;vec3 a=q<.5?vec3(.05,.17,.3):q<1.5?vec3(.42,.2,.07):q<2.5?vec3(.08,.2,.12):vec3(.36,.07,.09);vec2 p=vP-vec2(.5,.56+.04*q);float r=length(p*vec2(1.,1.55));c=mix(a*(.55+.9*vP.y),vec3(.72,.68,.58),smoothstep(.25,.245,r));c=mix(c,a*1.5,smoothstep(.17,.165,length((p-vec2(.05,.03))*vec2(1.,1.55))));c=mix(c,vec3(.72),step(abs(vP.y-.13),.02)*step(abs(vP.x-.5),.34)+step(abs(vP.y-.075),.01)*step(abs(vP.x-.5),.22));if(q>.5&&q<1.5){vec2 m=vP*vec2(1.,1.57);c=vec3(.74,.74,.71);float th=.009;for(int i=0;i<6;i++){float e=float(i),b=.3+.15*e,k=.1*sin(e*2.4),y=b+k*smoothstep(.2+.07*e,.4+.07*e,m.x)-.3*(.5-.1*e)*smoothstep(.55,.85,m.x),d=abs(m.y-y);vec3 l=.5+.45*cos(vec3(0.,2.1,4.2)+e*1.9);float on=step(.07,m.x)*step(m.x,.93);c=mix(c,l*l*.7,smoothstep(th*1.6,th,d)*on);c=mix(c,vec3(.03),step(length(vec2((fract(m.x*9.)-.5)/9.,m.y-y)),.013)*on);c=mix(c,vec3(.8),step(length(vec2((fract(m.x*9.)-.5)/9.,m.y-y)),.007)*on);}if(vP.y>.91)c=mix(vec3(.4,.02,.025),vec3(.75),step(abs(vP.y-.955),.012)*step(abs(vP.x-.35),.27));}xR=.12;xS=.05;xE=c*night*.6;}diffuseColor.rgb=c;`});
  for (const g of Q.values()) { const b = new T.BufferGeometry(), N = g.p.length / 3, u = new Float32Array(N * 2), kd = new Float32Array(N * 3); for (let i = 0; i < N; i++) { u.set([g.u[i * 5], g.u[i * 5 + 1]], i * 2); kd.set([g.u[i * 5 + 2], g.u[i * 5 + 3], g.u[i * 5 + 4]], i * 3); } b.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3)); b.setAttribute('u2', new T.BufferAttribute(u, 2)); b.setAttribute('kd', new T.BufferAttribute(kd, 3)); const m = new T.Mesh(b, lm); m.visible = false; m.matrixAutoUpdate = false; G.add(m); cells.push({hi: m, x: g.x / g.c, z: g.z / g.c, d: 200 + 120 * k}); }
  n.bench = bn.length + bl.length; n.bin = bin.length; n.city = city.length; return n;
}

// ---------- lampy: místo ze zmapovaných i dopočtených bodů, druh podle místa. V jádru lucerny (v úzkých ulicích na zdi), v obytných ulicích rovné sloupy,
// na hlavních ulicích sloupy s výložníkem, v parcích nízké lampy. Osa x míří k vozovce. Druh je skutečný jen tam, kde ho uvádí mapa.
const LAMP = (() => {
  const K = 0x181c1b, Z = 0x868d8f, W = 0xffffff, bend = (y, w, r) => { const l = []; let a = [0, y]; for (let i = 1; i < 6; i++) { const t = i / 5 * Math.PI / 2 * .93, b = [w * (1 - Math.cos(t)), y + 1.1 * Math.sin(t)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); l.push(col(new T.CylinderGeometry(r, r, L + .02, 6, 1, true).rotateZ(-Math.atan2(dx, dy)).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0), Z)); a = b; } return l; }, head = (x, y) => [box(.2, .07, .09, x - .06, y, 0, 0x8d9395), box(.5, .06, .25, x + .26, y + .005, 0, 0x9aa0a2), box(.36, .05, .17, x + .2, y + .05, 0, 0x7d8385), box(.4, .02, .19, x + .27, y - .032, 0, W)];
  // starší svítidlo se sklopeným krytem, ploché LED a dvířka s číslem na dříku
  const cobra = (x, y) => [col(new T.SphereGeometry(1, 10, 6, 0, 7, 0, Math.PI / 2).scale(.36, .13, .15).translate(x + .24, y, 0), 0xa9ada9), col(new T.SphereGeometry(1, 10, 5, 0, 7, Math.PI / 2, Math.PI / 2).scale(.24, .1, .125).translate(x + .32, y, 0), W)], led = (x, y) => [box(.58, .045, .3, x + .24, y, 0, 0x54595c), box(.42, .012, .22, x + .28, y - .028, 0, W)], door = (r, c = 0x6d7375) => [box(.02, .42, .1, -r, 1.25, 0, c), box(.012, .07, .11, -r + .008, 2.3, 0, 0xd9c23c)];
  const lantern = (x, y) => [col(new T.CylinderGeometry(.17, .11, .36, 6).translate(x, y, 0), W), ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3; return col(new T.CylinderGeometry(.011, .011, .38, 4).rotateX(Math.sin(a + Math.PI / 2) * .16).rotateZ(-Math.cos(a + Math.PI / 2) * .16).translate(x + Math.sin(a) * .148, y, Math.cos(a) * .148), K); }), col(new T.CylinderGeometry(.03, .23, .2, 6).translate(x, y + .28, 0), K), cyl(.12, .04, x, y - .19, 0, K, 6), cyl(.02, .12, x, y + .42, 0, K, 5)];
  return [
    [4, 0, () => [col(new T.CylinderGeometry(.045, .065, 3, 9).translate(0, 2.3, 0), K), cyl(.12, .75, 0, .38, 0, K, 9), cyl(.15, .12, 0, .06, 0, K, 9), cyl(.085, .06, 0, .95, 0, K, 9), cyl(.075, .07, 0, 3.5, 0, K, 9), box(.05, .035, .62, 0, 3.4, 0, K), ...lantern(0, 4)]],
    [6, .6, () => [col(new T.CylinderGeometry(.045, .08, 6, 8, 1, true).translate(0, 3, 0), Z), cyl(.1, .5, 0, .2, 0, Z, 8), box(.45, .05, .06, .2, 6, 0, Z), ...head(.38, 6.02), ...door(.072)]],
    [8.6, 2, () => [col(new T.CylinderGeometry(.06, .11, 7.6, 9, 1, true).translate(0, 3.8, 0), Z), cyl(.13, .9, 0, .42, 0, Z, 9), ...bend(7.55, 1.75, .042), ...head(1.7, 8.64), ...door(.102)]],
    [3.9, 0, () => [col(new T.CylinderGeometry(.04, .06, 3.8, 8, 1, true).translate(0, 1.9, 0), 0x3e4446), cyl(.13, .2, 0, 3.9, 0, W, 12), col(new T.CylinderGeometry(.29, .3, .05, 14).translate(0, 4.04, 0), 0x3e4446), cyl(.09, .3, 0, .12, 0, 0x3e4446, 8)]],
    [8.7, 2.1, () => [...bend(7.6, 1.85, .042), ...head(1.8, 8.69), cyl(.12, .1, 0, 7.62, 0, Z, 9)]],
    [4.2, .3, () => [box(.6, .04, .04, 0, 4.72, 0, K), box(.03, .42, .1, -.24, 4.55, 0, K), col(new T.CylinderGeometry(.014, .014, .5, 5).rotateZ(-.95).translate(-.04, 4.56, 0), K), ...lantern(.28, 4.18)]],
    // další podoby obytných (6, 7) a hlavních ulic (8), celá ulice má stejnou
    [5.7, .3, () => [col(new T.CylinderGeometry(.042, .075, 5.7, 9, 1, true).translate(0, 2.85, 0), 0x565c5f), cyl(.12, .08, 0, .05, 0, 0x565c5f, 9), ...led(.02, 5.72), ...door(.068, 0x474c4f)]],
    [6.4, .9, () => [col(new T.CylinderGeometry(.06, .06, 3.4, 8, 1, true).translate(0, 4, 0), Z), cyl(.085, 2.4, 0, 1.15, 0, Z, 8), ...bend(5.3, .62, .035), ...cobra(.55, 6.36), ...door(.09)]],
    [9, 1.7, () => [col(new T.CylinderGeometry(.05, .115, 9, 10, 1, true).translate(0, 4.5, 0), 0x6a7073), cyl(.17, .06, 0, .04, 0, 0x6a7073, 10), col(new T.CylinderGeometry(.03, .04, 1.3, 7).rotateZ(-Math.PI / 2 + .09).translate(.65, 8.94, 0), 0x6a7073), ...led(1.28, 9), ...door(.105, 0x575d60)]]];
})();
export async function lampPosts({G, P, poles, known, tr, zat, lift, solid, take, patch, std, cells, up, k, rest}) {
  const A = P.array, L = LAMP.map(() => []), wire = new Map(), n = A.length / 3; for (const p of poles) { const q = Math.floor(p[0] / 40) * 4096 + Math.floor(p[1] / 40); (wire.get(q) || wire.set(q, []).get(q)).push(p); } const used = new Set(), free = (x, y) => { if (tr.jn?.(x, y)) return false; for (const e of tr.near(x, y)) if (tr.proj(e, x, y)[0] < e.hw + .3) return false; return true; };
  for (let i = 0; i < n; i++) {
    if (i % 250 == 249) await rest(); let x = A[i * 3], y = -A[i * 3 + 2]; if (Math.hypot(x - 16, y + 22) < 85) continue; const kn = known.get(Math.round(x * 10) + ',' + Math.round(y * 10));
    let m = [1e9], E = null; for (const e of tr.near(x, y)) { const q = tr.proj(e, x, y); if (q[0] - e.hw < m[0] - (E?.hw || 0)) { m = q; E = e; } } let a = i * 1.7, t = 3; const old = Math.hypot(x - 16, y + 22) < 290;
    if (E && m[0] < E.hw + 7) { const h = m[2], c = Math.cos(h), s = Math.sin(h), p = tr.pos(E, m[1], 0), o = E.one ? -(E.lanes - 1) / 2 * 3.1 : E.half + E.sh, ax = p[0] - s * o, ay = p[1] + c * o, sd = (x - ax) * s - (y - ay) * c < 0 ? -1 : 1; a = Math.atan2(sd * c, -sd * s); t = E.c < 5 ? 2 : 1; if (m[0] < E.hw + .5) { x = ax + s * sd * (E.hw + .6); y = ay - c * sd * (E.hw + .6); } } if (kn) t = kn == 1 ? 2 : 1; else if (old) t = 0;
    if (!kn && t == 2) { let b = 10, w = null; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (const p of wire.get((Math.floor(x / 40) + u) * 4096 + Math.floor(y / 40) + v) || []) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < b && !used.has(p)) { b = d; w = p; } } if (w) { used.add(w); const s = Math.cos(a - w[2] - Math.PI / 2) < 0 ? -1 : 1; [x, y] = w; a = w[2] + s * Math.PI / 2; t = 4; } }
    if (t != 4) { const q = solid(x, y, .28); if (q[2]) { a = Math.atan2(q[1] - y, q[0] - x); x = q[0]; y = q[1]; if (old || Math.hypot(x - 16, y + 22) < 420) t = 5; } if (t != 5 && !free(x, y) || t == 5 && solid(x, y, .2)[2] || t != 5 && !take(x, y, .35)) t = -1; }
    // místo nevyšlo: posunout podél ulice, na druhou stranu, nebo svítidlo zavěsit na nejbližší zeď
    if (t < 0 && E && m[0] < E.hw + 12) { const x0 = A[i * 3], y0 = -A[i * 3 + 2], cen = Math.hypot(x0 - 16, y0 + 22) < 420; let ok = false;
      for (const dl of [0, 4, -4, 8, -8]) { if (ok) break; const s0 = m[1] + dl; if (s0 < 1 || s0 > E.L - 1) continue; const p = tr.pos(E, s0, 0), h = p[2], s = Math.sin(h), c = Math.cos(h), of = E.one ? -(E.lanes - 1) / 2 * 3.1 : E.half + E.sh, ax = p[0] - s * of, ay = p[1] + c * of, s1 = (x0 - ax) * s - (y0 - ay) * c < 0 ? -1 : 1;
        for (const sd of [s1, -s1]) { if (ok) break; for (const d of [.6, 1.3, 2.2, 3.4, 5]) { const X = ax + s * sd * (E.hw + d), Y = ay - c * sd * (E.hw + d), q = solid(X, Y, .28);
          if (q[2]) { if (cen && !solid(q[0], q[1], .2)[2]) { a = Math.atan2(q[1] - Y, q[0] - X); if (Math.hypot(q[0] - X, q[1] - Y) < .02) a = Math.atan2(sd * c, -sd * s); [x, y] = q; t = 5; ok = true; } break; }
          if (!old && free(X, Y) && take(X, Y, .35)) { x = X; y = Y; a = Math.atan2(sd * c, -sd * s); t = E.c < 5 ? 2 : 1; ok = true; break; } } } } }
    if (t == 1 || t == 2) { const s = E?.name ?? -1, z = Math.abs(Math.sin(s < 0 ? Math.floor(x / 400) * 7.3 + Math.floor(y / 400) * 3.1 : s * 12.7)) * 7 % 1; t = t == 2 ? z < .45 ? 8 : 2 : z < .35 ? 1 : z < .7 ? 6 : 7; }
    if (t < 0) { A[i * 3 + 1] = -900; continue; } const [h, w] = LAMP[t]; L[t].push([x, y, a]); A.set([x + Math.cos(a) * w, zat(x, y) + lift(x, y) + h, -(y + Math.sin(a) * w)], i * 3);
  }
  P.needsUpdate = true; const m = patch(std({vertexColors: true, metalness: .15}), {k: 'lmp', c: 'xR=.5;if(diffuseColor.r>.97){diffuseColor.rgb=vec3(.62,.61,.57);xR=.2;{vec2 q=textureLod(lampMap,(vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz),2.).rg;xE=mix(vec3(1.,.68,.35),vec3(1.,.93,.82),q.g/max(q.r,.01))*night*2.2;}}else xE=diffuseColor.rgb*(lampL(2.)*1.2);'});
  LAMP.forEach(([, , g], t) => L[t].length && G.add(tiled(L[t], mergeGeometries(g()), m, cells, [260, 420, 560, 260, 560, 220, 420, 420, 560][t] * (k < 1 ? .75 : 1), up, k == 1, 400))); const o = L.map(l => l.length); o.L = L; return o;
}
// rozvodná skříň: betonový sokl, dvoje dveře, větrání a stříška
export const CABINET = [box(1, .2, .42, 0, .1, 0, 0x77746c), box(.94, 1.0, .34, 0, .7, 0, 0xa3a69f), box(1.0, .05, .42, 0, 1.225, 0, 0x8b8e88), box(.012, .92, .01, 0, .7, .172, 0x3e413e), ...[-.43, .43].map(x => box(.012, .92, .01, x, .7, .172, 0x5a5d59)), box(.02, .12, .02, .05, .74, .178, 0x2c2e2d), box(.1, .09, .006, -.24, .95, .173, 0xc9a20c), ...[0, 1, 2, 3].flatMap(i => [-.24, .24].map(x => box(.26, .012, .008, x, .34 + i * .035, .172, 0x4b4e4a)))];
