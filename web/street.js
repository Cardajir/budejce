// Uliční prostor: názvy ulic, troleje, semafory, přechody a zastávky.
import * as T from 'three';
import {freeTex} from './mem.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const HALF = [5, 4.5, 4.25, 3.75, 3.5, 2.8, 2.8, 2.6, 1.8, 2.5];   // poloviční šířka vozovky podle třídy

// ---------- názvy ulic: nápis leží podél ulice, čte se vždy zleva a drží čitelnou velikost
export function streetNames(net, zat, U) {
  const W = 4096, H = 2048, RH = 44, k = matchMedia('(pointer:coarse)').matches ? .5 : 1, cv = document.createElement('canvas'); cv.width = W * k; cv.height = H * k;
  const c = cv.getContext('2d'); c.scale(k, k); c.font = '700 31px Overpass,system-ui,sans-serif'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = '#000'; c.fillStyle = '#fff';
  const box = []; let x = 4, y = 0;
  net.names.forEach(n => { const w = Math.ceil(c.measureText(n).width) + 14; if (x + w > W) { x = 4; y += RH; } box.push([x, y, w]); c.strokeText(n, x + 7, y + RH / 2 + 2); c.fillText(n, x + 7, y + RH / 2 + 2); x += w + 4; });
  const t = freeTex(new T.CanvasTexture(cv)); t.anisotropy = 8;
  const L = net.labels, g = new T.InstancedBufferGeometry(); g.instanceCount = L.length;
  g.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new Float32Array(L.length * 4), B = new Float32Array(L.length * 4), D = new Float32Array(L.length * 2);
  L.forEach(([n, px, py, a, rank], i) => { const b = box[n]; A.set([px, zat(px, py) + .6, -py, a], i * 4); B.set([b[0] / W, 1 - (b[1] + RH) / H, b[2] / W, RH / H], i * 4); D.set([b[2] / RH, rank <= 3 ? 3400 : rank == 4 ? 1500 : rank <= 7 ? 620 : 380], i * 2); });
  g.setAttribute('a', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('b', new T.InstancedBufferAttribute(B, 4)); g.setAttribute('d', new T.InstancedBufferAttribute(D, 2));
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, uniforms: {map: {value: t}, show: {value: 1}, ph: {value: 700}},
    vertexShader: `attribute vec4 a,b;attribute vec2 d;uniform float show,ph;varying vec2 u;varying float o;
     void main(){float q=distance(a.xyz,cameraPosition);o=show*smoothstep(d.y,d.y*.8,q)*smoothstep(14.,26.,q);
      vec3 r=vec3(cos(a.w),0.,-sin(a.w)),f=vec3(-sin(a.w),0.,-cos(a.w));vec3 vr=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
      if(dot(r,vr)<0.){r=-r;f=-f;}
      float s=clamp(q*21./ph,1.5,34.);vec3 e=normalize(cameraPosition-a.xyz);float k=1./clamp(sqrt(e.y*e.y+(1.-e.y*e.y)*pow(dot(normalize(vec2(e.x,e.z)+1e-5),r.xz),2.)),.42,1.);
      float kx=1./clamp(sqrt(1.-pow(dot(e,r),2.)),.5,1.);vec3 p=a.xyz+r*position.x*s*d.x*kx+f*position.y*s*k;u=b.xy+(position.xy+.5)*b.zw;
      gl_Position=o<.02?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform sampler2D map;varying vec2 u;varying float o;void main(){vec4 t=texture2D(map,u);gl_FragColor=vec4(vec3(1.,.985,.95)*smoothstep(.2,.8,t.r/max(t.a,.01)),t.a*o*.96);}`
  }));
  m.frustumCulled = false; m.renderOrder = 5; m.userData = {t, box, W, H, RH}; return m;
}
// uliční cedule na nárožích: název z téhož plátna jako popisky
export function plates(net, zat, patch, std, cells, atlas, half) {
  const use = new Map(), k = (x, y) => Math.round(x) + ',' + Math.round(y), out = [], done = new Set(); for (const r of net.roads) if (r[2] >= 0) for (let i = 0; i < r[0].length; i += 2) { const q = k(r[0][i], r[0][i + 1]); (use.get(q) || use.set(q, new Set()).get(q)).add(r[2]); }
  for (const r of net.roads) { if (r[2] < 0 || r[1] < 2 || r[1] > 9) continue; const p = r[0], n = p.length; for (const [i, j] of [[0, 2], [n - 2, n - 4]]) { if ((use.get(k(p[i], p[i + 1])) || new Set()).size < 2) continue; const id = r[2] + '|' + Math.round(p[i] / 30) + '|' + Math.round(p[i + 1] / 30); if (done.has(id)) continue; const dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], L = Math.hypot(dx, dy); if (L < 6) continue; done.add(id); const a = Math.atan2(dy, dx), o = half(r) + .7, d = Math.min(L * .8, 10); out.push([p[i] + Math.cos(a) * d + Math.sin(a) * o, p[i + 1] + Math.sin(a) * d - Math.cos(a) * o, a, r[2]]); } }
  const G = new T.Group(), {t, box: B, W, H, RH} = atlas, M4 = (M, [x, y, a]) => M.makeRotationY(a).setPosition(x, zat(x, y) + .1, -y);
  G.add(tiled(out, cyl(.03, 2.75, 0, 1.37, 0, 0x7d8488), std({vertexColors: true, metalness: .3, roughness: .5}), cells, 200, M4));
  const m = patch(std({side: T.DoubleSide, roughness: .4}), {k: 'pl', u2: {map2: {value: t}}, vd: 'attribute vec4 bx;varying vec2 vP;varying vec2 vQ;', v: 'vP=uv;vQ=bx.xy+uv*bx.zw;', fd: 'varying vec2 vP;varying vec2 vQ;uniform sampler2D map2;', c: 'vec2 e=min(vP,1.-vP)*vec2(8.,1.);float b=step(.05,min(e.x,e.y));vec4 t=texture2D(map2,vQ);diffuseColor.rgb=mix(vec3(.75),mix(vec3(.02,.07,.26),vec3(.85),t.r*t.a),b);xE=diffuseColor.rgb*lampL(1.)*1.3;xR=.4;'});
  const cell = new Map(); for (const q of out) { const c = Math.floor(q[0] / 320) + ',' + Math.floor(q[1] / 320); (cell.get(c) || cell.set(c, []).get(c)).push(q); }
  for (const l of cell.values()) { const P = [], N = [], uv = [], bx = []; let cx = 0, cz = 0; for (const [x, y, a, n] of l) { const b = B[n], w = b[2] / RH * .3, z = zat(x, y) + 2.55; cx += x / l.length; cz -= y / l.length; for (const s of [1, -1]) { const ux = Math.cos(a) * s, uy = Math.sin(a) * s, nx = uy * .035, ny = -ux * .035; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { P.push(x + ux * (i - .5) * w + nx, z + j * .3, -(y + uy * (i - .5) * w + ny)); N.push(uy, 0, ux); uv.push(i, j); bx.push(b[0] / W, 1 - (b[1] + RH) / H, b[2] / W, RH / H); } } }
    const g = new T.BufferGeometry(); for (const [k, v, s] of [['position', P, 3], ['normal', N, 3], ['uv', uv, 2], ['bx', bx, 4]]) g.setAttribute(k, new T.Float32BufferAttribute(v, s)); const h = new T.Mesh(g, m); h.visible = false; G.add(h); cells.push({hi: h, x: cx, z: cz, d: 380}); }
  return G;
}

const col = (g, c) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, k = new T.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
export const box = (w, h, d, x, y, z, c) => col(new T.BoxGeometry(w, h, d).translate(x, y, z), c);
export const cyl = (r, h, x, y, z, c, s = 7) => col(new T.CylinderGeometry(r, r, h, s).translate(x, y, z), c);

// rozdělí instance do čtverců, které se dají schovat podle vzdálenosti
export function tiled(items, geo, mat, cells, dist, set, shadow = true, TS = 500) {
  const m = new Map(), M = new T.Matrix4(), out = new T.Group();
  for (const it of items) { const k = Math.floor(it[0] / TS) * 1000 + Math.floor(it[1] / TS); (m.get(k) || m.set(k, []).get(k)).push(it); }
  for (const l of m.values()) {
    const h = new T.InstancedMesh(geo, mat, l.length); let x = 0, z = 0; l.forEach((it, i) => { set(M, it); h.setMatrixAt(i, M); x += it[0]; z -= it[1]; });
    h.computeBoundingSphere(); h.castShadow = shadow; h.receiveShadow = true; h.visible = false; out.add(h); cells.push({hi: h, x: x / l.length, z: z / l.length, d: dist});
  }
  return out;
}

export function wires(net, zat, std, cells) {
  const G = new T.Group(), seg = new Map(), poles = [], H = 5.55;
  const add = (ax, ay, az, bx, by, bz) => { const k = Math.floor(ax / 500) * 1000 + Math.floor(ay / 500); let s = seg.get(k); if (!s) seg.set(k, s = []); s.push(ax, az, -ay, bx, bz, -by); };
  for (const r of net.roads) {
    if (!r[6]) continue; const p = r[0], half = HALF[r[1]], off = r[3] ? [0] : [-half * .5, half * .5]; let run = 14;
    for (let i = 2; i < p.length; i += 2) {
      const ax = p[i - 2], ay = p[i - 1], bx = p[i], by = p[i + 1], L = Math.hypot(bx - ax, by - ay); if (L < .5) continue; const nx = -(by - ay) / L, ny = (bx - ax) / L, za = zat(ax, ay) + H, zb = zat(bx, by) + H;
      for (const o of off) for (const w of [-.3, .3]) add(ax + nx * (o + w), ay + ny * (o + w), za, bx + nx * (o + w), by + ny * (o + w), zb);
      while (run < L) {
        const t = run / L, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = zat(x, y) + H, e = half + 1.3;
        for (const s of r[3] ? [1] : [1, -1]) poles.push([x + nx * e * s, y + ny * e * s]);
        const s = r[3] ? -.4 : -e; add(x + nx * e, y + ny * e, z + .75, x + nx * .35, y + ny * .35, z + .06); add(x + nx * .35, y + ny * .35, z + .06, x + nx * s, y + ny * s, r[3] ? z : z + .75); run += 27;
      }
      run -= L;
    }
  }
  const lm = new T.LineBasicMaterial({color: 0x15171a, transparent: true, opacity: .55});
  for (const [k, s] of seg) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(s, 3)); const l = new T.LineSegments(g, lm); l.visible = false; g.computeBoundingSphere(); G.add(l); const c = g.boundingSphere.center; cells.push({hi: l, x: c.x, z: c.z, d: 520}); }
  G.add(tiled(poles, new T.CylinderGeometry(.07, .11, 6.9, 7).translate(0, 3.45, 0), std({color: 0x6b7072, metalness: .5, roughness: .6}), cells, 620, (M, [x, y]) => M.makeTranslation(x, zat(x, y), -y)));
  return G;
}

export function crossings(net, zat, patch, std, cells, traffic) {
  const it = [];
  for (const [x, y] of net.crossings) { let b = null; for (const e of traffic.near(x, y)) { const q = traffic.proj(e, x, y); if (q[0] < 1.5 && e.c < 8 && (!b || e.c < b[1].c)) b = [q, e]; } if (b) { const w = HALF[b[1].c] * 2 * (b[1].one && b[1].lanes > 1 ? b[1].lanes / 2 : 1); it.push([x, y, b[0][2], w]); } }
  const g = new T.PlaneGeometry(1, 1, 1, 4).rotateX(-Math.PI / 2), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), P = new T.Vector3(), S = new T.Vector3();
  const m = patch(std({polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12, transparent: true}), {k: 'zb', vd: 'varying vec3 vQ;', v: 'vQ=vec3(position.x*length(instanceMatrix[0].xyz),position.z,0.);', fd: 'varying vec3 vQ;',
    c: 'float w=fwidth(vQ.x)+.01,s=abs(fract(vQ.x+.25)-.5);float a=smoothstep(.25-w,.25+w,s)*(1.-snow*.8)*worn(vW.xz,w);diffuseColor=vec4(vec3(.74,.735,.72)*(.84+.22*ns(vW.xz*3.)),a);xE=diffuseColor.rgb*lampL(0.)*1.3;'});
  return tiled(it, g, m, cells, 380, (M, [x, y, h, w]) => { P.set(x, zat(x, y) + .29, -y); M.compose(P, Q.setFromAxisAngle(UP, h - Math.PI / 2), S.set(w, 1, 3.6)); }, false);
}

// ---------- semafory
export class Lights {
  constructor(traffic, zat, std, cells) {
    this.t = traffic; this.group = new T.Group(); const H = [];
    for (const h of traffic.heads) { const e = h.e, q = traffic.pos(e, Math.min(e.stop + 1.5, e.L), e.lanes - 1), o = (e.one ? 1.9 : e.half + 1.3); H.push([q[0] + Math.sin(q[2]) * o, q[1] - Math.cos(q[2]) * o, q[2], h]); }
    this.H = H; const mat = std({vertexColors: true, metalness: .2, roughness: .6});
    this.group.add(tiled(H, mergeGeometries([cyl(.055, 3.4, 0, 1.7, 0, 0x8b9094), box(.3, .92, .22, 0, 3.05, 0, 0x101213), box(.62, 1.12, .03, 0, 3.05, -.12, 0x0c0d0e)]), mat, cells, 420, (M, [x, y, h]) => M.makeRotationY(h - Math.PI / 2).setPosition(x, zat(x, y), -y)));
    this.m = new T.InstancedMesh(new T.CircleGeometry(.105, 14), new T.MeshBasicMaterial({toneMapped: false}), H.length); this.m.frustumCulled = false; this.m.setColorAt(0, new T.Color()); this.group.add(this.m); this.zat = zat; this.st = [];
    this.C = [new T.Color(1, .09, .05), new T.Color(1, .66, .05), new T.Color(.1, 1, .42)];
  }
  update(cx, cz) {
    const M = new T.Matrix4(); let n = 0;
    for (const [x, y, h, q] of this.H) { if (Math.abs(x - cx) + Math.abs(-y - cz) > 700) continue; const s = this.t.light(q.X, q.g); M.makeRotationY(h - Math.PI / 2); M.setPosition(x - Math.cos(h) * .125, this.zat(x, y) + 3.36 - s * .3, -y + Math.sin(h) * .125); this.m.setMatrixAt(n, M); this.m.setColorAt(n++, this.C[s]); }
    this.m.count = n; if (n) this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = true;
  }
}

// ---------- zastávky: označník, u některých přístřešek s lavičkou (podle OSM)
export function platforms(PL, zat, patch, std, cells) {
  const G = new T.Group(), mat = patch(std({vertexColors: true, roughness: .5}), {k: 'pf', c: 'xE=diffuseColor.rgb*lampL(1.5)*1.3;xR=.5;'});
  const sign = mergeGeometries([cyl(.045, 3, 0, 1.5, 0, 0x7d8488), box(.5, .5, .05, .27, 2.72, 0, 0xf2f2ee), box(.42, .42, .07, .27, 2.72, 0, 0xd3202b), box(.29, .2, .08, .27, 2.74, 0, 0xffffff), box(.24, .085, .09, .27, 2.765, 0, 0xd3202b), box(.055, .045, .08, .19, 2.625, 0, 0xffffff), box(.055, .045, .08, .35, 2.625, 0, 0xffffff), box(.5, .12, .05, .27, 2.38, 0, 0xf2f2ee), box(.4, .62, .06, .24, 1.55, 0, 0xe9e7e0), box(.34, .5, .075, .24, 1.55, 0, 0xffffff)]);
  const face = (M, x, y, h) => M.makeRotationY(h - Math.PI / 2).setPosition(x, zat(x, y) + .1, -y);
  G.add(tiled(PL.map(p => [p[1], p[2], p[3]]), sign, mat, cells, 420, (M, p) => face(M, ...p)));
  const sh = mergeGeometries([box(3.8, .08, 1.5, 0, 2.5, 0, 0x4d5357), box(3.9, .14, .06, 0, 2.5, .76, 0xb51d26), ...[-1.8, 0, 1.8].map(x => box(.07, 2.5, .07, x, 1.25, -.66, 0x4d5357)), ...[-1.8, 1.8].map(x => box(.07, 2.5, .07, x, 1.25, .62, 0x4d5357)), box(2.6, .06, .4, -.2, .48, -.4, 0x9a6b3c), box(.06, .45, .3, -1.2, .23, -.4, 0x4d5357), box(.06, .45, .3, .8, .23, -.4, 0x4d5357)]);
  const gl = mergeGeometries([box(3.6, 1.9, .02, 0, 1.3, -.67, 0xffffff), box(.02, 1.9, 1.2, -1.8, 1.3, -.05, 0xffffff)]);
  // přístřešek stojí za označníkem dál od vozovky a otevřenou stranou k ní
  const S = PL.filter(p => p[5] & 1).map(p => [p[1], p[2], p[3]]), put = (M, [x, y, h]) => { const d = 1.5, b = -4; M.makeRotationY(h + Math.PI).setPosition(x + Math.sin(h) * d + Math.cos(h) * b, zat(x, y) + .08, -(y - Math.cos(h) * d + Math.sin(h) * b)); };
  G.add(tiled(S, sh, mat, cells, 420, put)); G.add(tiled(S, gl, std({color: 0xbfd4d8, transparent: true, opacity: .28, roughness: .05, depthWrite: false}), cells, 300, put, false));
  return G;
}
