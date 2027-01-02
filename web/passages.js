// Průjezdy domů: kde ulice nebo vjezd z mapy vede skrz dům, je v průčelí otvor a dá se jím projít i projet. Místo je z mapy, tvar otvoru je odhad.
import * as T from 'three';
import {KRYTE} from './pruchody427.js';
export class Passages {
  constructor() { this.list = []; this.cs = 20; this.g = new Map(); }
  // rest() mezi dávkami ulic pustí ke slovu kreslení
  async build({net, bld, sqr, zat, patch, std, world, rest}) {
    const b = bld.b, L = this.list; let done_ = 0; const P = [], N = [], V = [], W = [];
    const rings = q => { const o = []; let s = bld.RP[q]; for (let k = 0; k < b.nr[q]; k++) { const n = b.rl[bld.RI[q] + k]; o.push([s, n]); s += n; } return o; };   // obrys domu a jeho dvory
    const rr = new Float32Array(b.st.length), rad = q => { if (rr[q]) return rr[q]; let m = .1; for (const [o, n] of rings(q)) for (let e = 0; e < n; e++) m = Math.max(m, Math.hypot(b.rp[(o + e) * 2], b.rp[(o + e) * 2 + 1]) / 100); return rr[q] = m + .1; };
    // cesta v mapě bývá rozdělená přímo ve zdi nebo uvnitř domu, proto se k ní přidá navazující úsek
    const long = p => { let s = 0; for (let i = 2; i < p.length; i += 2) s += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return s; }, ok = r => r[1] > 3 && (!(r[8] > 0) || long(r[0]) < 24), ends = new Map(), kk = (x, y) => Math.round(x * 5) + ',' + Math.round(y * 5), done = new Set(), roads = [...net.roads, ...KRYTE]; for (const r of roads) if (ok(r)) { const p = r[0]; for (const e of [0, p.length - 2]) { const k = kk(p[e], p[e + 1]); (ends.get(k) || ends.set(k, []).get(k)).push([r, e]); } }
    const grow = (p, r) => { // p končí v bodě, kde navazuje nejrovnější další cesta
      const n = p.length, x = p[n - 2], y = p[n - 1], hx = x - p[n - 4], hy = y - p[n - 3], h = Math.hypot(hx, hy) || 1; let b = null; for (const [q, e] of ends.get(kk(x, y)) || []) { if (q == r) continue; const s = q[0], dx = s[e ? e - 2 : 2] - x, dy = s[e ? e - 1 : 3] - y, c = (dx * hx + dy * hy) / (Math.hypot(dx, dy) || 1) / h; if (c > .3 && (!b || c > b[0])) b = [c, q, e]; }
      if (!b) return p; const s = b[1][0], o = p.slice(); if (b[2]) for (let i = b[2] - 2; i >= 0; i -= 2) o.push(s[i], s[i + 1]); else for (let i = 2; i < s.length; i += 2) o.push(s[i], s[i + 1]); return o;
    }, far = (p, r) => { for (let k = 0; k < 3; k++) { const n = p.length, q = grow(p, r); if (q.length == n) break; p = q; if (long(p.slice(n - 2)) > 24) break; } return p; }, rev = p => { const o = []; for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); return o; };
    for (const r of roads) {
      if (rest && ++done_ % 120 == 0) await rest(); if (!ok(r)) continue; const p = far(rev(far(rev(r[0]), r)), r), seen = new Map(); let s = 0; const at = [0]; for (let i = 2; i < p.length; i += 2) at.push(s += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]));
      for (let i = 2; i < p.length; i += 2) {
        const ax = p[i - 2], ay = p[i - 1], bx = p[i], by = p[i + 1], ln = at[i / 2] - at[i / 2 - 1]; if (ln < .1) continue; const ids = new Set(), m = Math.ceil(ln / 40);
        for (let k = 0; k <= m; k++) for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (const q of bld.near.get(bld.key(ax + (bx - ax) * k / m + u * 100, ay + (by - ay) * k / m + v * 100)) || []) ids.add(q);
        for (const q of ids) {
          if (b.base[q] > 220 || b.eave[q] - b.base[q] < 80 || bld.canopy.has(q)) continue; const cx = b.c[q * 2] / 100, cy = b.c[q * 2 + 1] / 100; { const R = rad(q), dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / (ln * ln))); if (Math.hypot(ax + dx * t - cx, ay + dy * t - cy) > R) continue; }
          for (const [o, n] of rings(q)) for (let e = 0, f = n - 1; e < n; f = e++) {
            const qx = cx + b.rp[(o + f) * 2] / 100, qy = cy + b.rp[(o + f) * 2 + 1] / 100, ex = cx + b.rp[(o + e) * 2] / 100 - qx, ey = cy + b.rp[(o + e) * 2 + 1] / 100 - qy, dx = bx - ax, dy = by - ay, d = dx * ey - dy * ex; if (Math.abs(d) < 1e-6) continue;
            const t = ((qx - ax) * ey - (qy - ay) * ex) / d, w = ((qx - ax) * dy - (qy - ay) * dx) / d; if (t < 0 || t >= 1 || w < 0 || w >= 1) continue; const l = Math.hypot(ex, ey); (seen.get(q) || seen.set(q, []).get(q)).push({s: at[i / 2 - 1] + ln * t, x: ax + dx * t, y: ay + dy * t, tx: ex / l, ty: ey / l, l, w});
          }
        }
      }
      for (const [q, c] of seen) {
        c.sort((a, z) => a.s - z.s); const [x0, y0] = [p[0], p[1]]; let ins = false; { const px = x0 - b.c[q * 2] / 100, py = y0 - b.c[q * 2 + 1] / 100; for (const [o, n] of rings(q)) for (let e = 0, f = n - 1; e < n; f = e++) { const ay = b.rp[(o + f) * 2 + 1] / 100, by = b.rp[(o + e) * 2 + 1] / 100, ax = b.rp[(o + f) * 2] / 100, bx = b.rp[(o + e) * 2] / 100; if (ay > py != by > py && px < (bx - ax) * (py - ay) / (by - ay) + ax) ins = !ins; } }
        // krytý průchod může začínat nebo končit uvnitř domu, kde navazuje další
        if (r.arc) { const e = (s, x, y) => ({s, x, y, tx: 0, ty: 0, l: 99, w: .5, end: 1}), n = p.length; if (ins) c.unshift(e(0, x0, y0)); if (c.length % 2) c.push(e(s, p[n - 2], p[n - 1])); }
        for (let i = ins && !r.arc ? 1 : 0; i + 1 < c.length; i += 2) {
          const A = c[i], B = c[i + 1], len = B.s - A.s; if (len < (A.tx * B.tx + A.ty * B.ty < -.95 ? .12 : .8) || len > 60 ) continue; const sp = !!(sqr.pass(A.x, A.y, .3) || sqr.pass(B.x, B.y, .3)); if (sp && !r.arc) continue; const id0 = [q, ...[kk(A.x / 5, A.y / 5), kk(B.x / 5, B.y / 5)].sort()].join(); if (done.has(id0)) continue; done.add(id0); const pts = [[A.x, A.y]]; for (let k = 0; k < at.length; k++) if (at[k] > A.s && at[k] < B.s) pts.push([p[k * 2], p[k * 2 + 1]]); pts.push([B.x, B.y]);
          const id = L.push({pts, q, arc: r.arc}) - 1; for (const [x, y] of pts.flatMap((a, k) => k ? Array.from({length: Math.ceil(Math.hypot(a[0] - pts[k - 1][0], a[1] - pts[k - 1][1]) / 8) + 1}, (_, j, n = Math.ceil(Math.hypot(a[0] - pts[k - 1][0], a[1] - pts[k - 1][1]) / 8)) => [pts[k - 1][0] + (a[0] - pts[k - 1][0]) * j / (n || 1), pts[k - 1][1] + (a[1] - pts[k - 1][1]) * j / (n || 1)]) : [])) for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const k = this.key(x + u * 6, y + v * 6); (this.g.get(k) || this.g.set(k, new Set()).get(k)).add(id); }
          const H = (b.eave[q] - b.base[q]) / 100; if (H < 2.9 || sp || bld.lm?.has(q)) continue; const bp = bld.bump(q), off = bp && !bp[4] ? .24 : .07, old = [1, 8].includes(b.st[q]), hw = Math.min(r[1] == 9 ? 1.35 : 1.75, A.l / 2 - .15, B.l / 2 - .15), h = Math.min(old ? 3.7 : 3.4, H - .35); if (hw < .6) continue;
          for (const [w, z] of [[A, B], [B, A]]) { if (w.end) continue;
            // ven míří ta strana zdi, ze které cesta přichází
            let nx = w.ty, ny = -w.tx; if (nx * (z.x - w.x) + ny * (z.y - w.y) > 0) { nx = -nx; ny = -ny; } const tx = -ny, ty = nx, y0 = Math.min(zat(w.x + tx * hw, w.y + ty * hw), zat(w.x - tx * hw, w.y - ty * hw)) - .1, c = (u, y) => { const f = hw + .3, k = Math.max(.35 - w.w * w.l, Math.min(0, w.l * (1 - w.w) - .35)); P.push(w.x + tx * u * f + nx * off, y0 + y, -(w.y + ty * u * f + ny * off)); N.push(nx, 0, -ny); V.push(u * f, y - .1, hw, h); W.push(len, old ? 1 : 0); };
            for (const [u, y] of [[-1, 0], [1, 0], [1, h + .4], [-1, 0], [1, h + .4], [-1, h + .4]]) c(u, y);
          }
        }
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('pq', new T.Float32BufferAttribute(V, 4)); g.setAttribute('pw', new T.Float32BufferAttribute(W, 2));
    const m = new T.Mesh(g, patch(std({}), {k: 'psg', vd: 'attribute vec4 pq;attribute vec2 pw;varying vec4 vP;varying vec2 vL;varying vec3 vG;', v: 'vP=pq;vL=pw;vG=normal;', fd: 'varying vec4 vP;varying vec2 vL;varying vec3 vG;', c: `
      float hw=vP.z,h=vP.w,rs=vL.y>.5?hw*.55:0.;vec2 p=vP.xy;float e=p.y<h-rs?abs(p.x)-hw:vL.y>.5?(length(vec2(p.x*rs/hw,p.y-h+rs))-rs)*1.4:max(abs(p.x)-hw,p.y-h);
      if(e>.2)discard;vec3 c;if(e>0.){c=vec3(.5,.48,.45)*(.82+.25*ns(p*4.+vW.xz));c*=1.-.5*smoothstep(.03,.0,e);}
      else{vec3 V=normalize(vW-cameraPosition),t=vec3(vG.z,0.,-vG.x);vec2 pv=vec2(dot(V,t),V.y)/max(.07,-dot(V,vG)),k=vec2(((pv.x>0.?hw:-hw)-p.x)/(abs(pv.x)<1e-4?1e-4:pv.x),((pv.y>0.?h:0.)-p.y)/(abs(pv.y)<1e-4?1e-4:pv.y));float d=min(min(k.x,k.y),vL.x);vec2 q=p+pv*d;
       float o=max(exp(-d*.42),exp(-(vL.x-d)*.42)*.8);vec3 w=k.y<k.x?(pv.y>0.?vec3(.42,.4,.37):vec3(.16,.155,.15)):vec3(.46,.42,.36)*(.8+.3*ns(vec2(d*1.3,q.y*1.7)));c=d>=vL.x-.01?mix(vec3(.3,.31,.3),vec3(.5,.56,.62),smoothstep(.8,2.6,q.y)):w*(.05+.6*o);xE=w*night*vec3(1.,.72,.42)*.16*(1.-o*.5);}
      c*=mix(1.,.8,wet);diffuseColor.rgb=c;xE+=c*lampL(p.y)*1.1;`})); m.receiveShadow = true; world.add(m); this.mesh = m;
  }
  key(x, y) { return Math.floor(x / this.cs) * 4096 + Math.floor(y / this.cs); }
  // volno v průjezdu: null mimo, jinak poloha posunutá od bočních stěn
  at(x, y, r) {
    const s = this.g.get(this.key(x, y)); if (!s) return null; let b = null;
    for (const i of s) { const p = this.list[i].pts; for (let k = 1; k < p.length; k++) { const [ax, ay] = p[k - 1], [bx, by] = p[k], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1e-3, u = ((x - ax) * dx + (y - ay) * dy) / l, t = Math.max(0, Math.min(l, u)), px = ax + dx / l * t, py = ay + dy / l * t, d = Math.hypot(x - px, y - py), out = k == 1 && u < 0 || k == p.length - 1 && u > l; if (d < 2.6 && (!b || d < b[0])) b = [d, px, py, out, this.list[i].arc]; } }
    if (!b || b[3] && b[0] > 1.7) return null;   // za ústím už průjezd nedrží
    const m = 1.6 - Math.min(r, .5); if (b[4] && b[0] > m) return null;   // podloubí vede podél průčelí, chodce venku na chodníku nesmí vtáhnout
    if (b[3] || b[0] <= m) return [x, y, false]; return [b[1] + (x - b[1]) / b[0] * m, b[2] + (y - b[2]) / b[0] * m, true];
  }
}
