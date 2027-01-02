// Dvory hal a skladů: návěsy u ramp, kontejnery, palety, sudy, nádrže, potrubí a žebříky na stěnách.
// Všechno je odhad podle druhu a velikosti budovy; stojí jen tam, kde je volno (ne na cestě, parkovišti ani v domě).
import * as T from 'three';
import {packs, freeGeo, nor4} from './mem.js';
import {whole} from './pace.js';
const rnd = s => { s = (s * 7919 + 13) % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const ZN = [.4, .42, .42], DK = [.05, .052, .055], CO = [.36, .35, .33], WD = [.36, .25, .14], YE = [.55, .4, .05];
const PAINT = [[.05, .14, .27], [.3, .07, .04], [.07, .19, .13], [.38, .39, .38], [.34, .17, .05], [.1, .24, .3]], TRUCK = [[.5, .51, .5], [.03, .075, .16], [.27, .29, .3], [.2, .035, .03], [.5, .5, .47]];
const DS = 180;

export class Depot {
  // free: {road(x, y, r), parked(x, y), lawn(x, y), block(x, y, směr, poloviční délka, šířka)}
  constructor(halls, free) {
    this.h = halls; Object.assign(this, free); const C = new Map();
    for (const h of halls.list) if (h.kd == 2 || h.kd == 3 || h.kd == 0 && h.flat) { const b = halls.bld.b, x = b.c[h.i * 2] / 100, y = b.c[h.i * 2 + 1] / 100, k = Math.floor(x / DS) + ',' + Math.floor(y / DS); (C.get(k) || C.set(k, []).get(k)).push(h); }
    for (const [k, l] of C) { const [x, y] = k.split(',').map(v => (+v + .5) * DS); halls.cells.push(new Yard(this, l, x, -y, halls.mobile ? 170 : 290)); }
    this.m = halls.patch(halls.std({vertexColors: true}), {k: 'dp', vd: "attribute vec2 q;varying vec2 vQ;varying vec3 vO;", v: "vQ=q*.00390625;vO=normal;", fd: 'varying vec2 vQ;varying vec3 vO;', c: `float k=floor(vColor.a*10.+.5);vec3 c=diffuseColor.rgb;vec2 fw=fwidth(vQ)+1e-4;float f=max(fw.x,fw.y);
 if(k<2.5){float x=abs(fract(vQ.x/.28)-.5),r=smoothstep(.15,.27,x);c*=mix(.92,.72+.32*r,smoothstep(.1,.03,fw.x));xB=r*.03*smoothstep(.03,.008,fw.x);xR=.6;float a=smoothstep(.66,.8,ns(vQ*vec2(1.2,.7)+c.r*90.)*.6+ns(vQ*7.)*.4);c=mix(c,vec3(.17,.07,.03),a*.8);c*=1.-.25*smoothstep(.5,.9,ns(vec2(vQ.x*3.,vQ.y*.4)));}
 else if(k<3.5){c*=.7+.5*ns(vQ*vec2(5.,60.))*smoothstep(.05,.01,f)+.25*(1.-smoothstep(.01,.05,f));xR=.9;}
 else if(k<4.5){c*=.93+.1*ns(vQ*.7);c*=1.-.12*smoothstep(.03,.0,abs(fract(vQ.x/1.3)-.5)*1.3)*smoothstep(.1,.02,f);c*=1.-.35*smoothstep(1.2,0.,vQ.y)*ns(vQ*vec2(3.,2.));xR=.5;}
 else {c*=.85+.25*ns(vQ*2.3);c=mix(c,vec3(.17,.07,.03),k<8.5&&k>7.5?.7*smoothstep(.68,.85,ns(vQ*2.)*.6+ns(vQ*9.)*.4):0.);xR=k>7.5&&k<8.5?.5:.88;}
 diffuseColor.rgb=mix(c,vec3(.88,.91,.95),snow*.85*smoothstep(.6,.9,vO.y));xE=diffuseColor.rgb*lampL(2.);`});
  }
  // co stojí kolem haly: [druh, x, y, směr, semínko]; počítá se jednou, při prvním přiblížení
  *plan(l) {
    const {h: H, road, parked, block, lawn} = this, {bld, zat} = H, b = bld.b, N = [], K = new Set(), O = [], W = [];
    for (const h of l) { const r = 25 + Math.max(...h.R.map(r => r.L)), x = b.c[h.i * 2] / 100, y = b.c[h.i * 2 + 1] / 100, m = Math.ceil(r / 100); for (let p = -m; p <= m; p++) for (let q = -m; q <= m; q++) K.add(bld.key(x + p * 100, y + q * 100)); }
    for (const k of K) { yield; for (const i of bld.near.get(k) || []) { if (bld.canopy.has(i)) continue; const o = bld.RP[i], n = b.rl[bld.RI[i]], P = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let e = 0; e < n; e++) { const x = (b.c[i * 2] + b.rp[(o + e) * 2]) / 100, y = (b.c[i * 2 + 1] + b.rp[(o + e) * 2 + 1]) / 100; P.push([x, y]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } N.push([x0, x1, y0, y1, P]); } }
    const hit = (x, y) => N.some(([x0, x1, y0, y1, P]) => { if (x < x0 || x > x1 || y < y0 || y > y1) return false; let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y != P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; });
    // ploty z mapy v okolí: věc nesmí stát přes plot
    const B = []; for (const q of bld.bars || []) { const p = q[2]; for (let j = 0; j + 3 < p.length; j += 2) if (l.some(h => Math.abs(p[j] - b.c[h.i * 2] / 100) < 160 && Math.abs(p[j + 1] - b.c[h.i * 2 + 1] / 100) < 160)) B.push([p[j], p[j + 1], p[j + 2], p[j + 3]]); }
    const bar = (x, y, r) => B.some(([ax, ay, bx, by]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1e-6))); return Math.hypot(x - ax - dx * t, y - ay - dy * t) < r; });
    // volný obdélník se středem u, d před stěnou r: poloviční délka l (podél stěny) a šířka w
    const ok = (r, u, d, l, w) => { let z0 = 1e9, z1 = -1e9; for (let a = -l; a <= l + .01; a += Math.max(.5, l / Math.ceil(l / 1.6))) for (let c = -w; c <= w + .01; c += Math.max(.5, w / Math.ceil(w / 1.6))) { const x = r.x + r.ux * (u + a) + r.uy * (d + c), y = r.y + r.uy * (u + a) - r.ux * (d + c), z = zat(x, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z); if (z1 - z0 > .45 || hit(x, y) || road(x, y, w > 4 ? 2.6 : .8) || bar(x, y, 1.1) || lawn(x, y) || parked(x, y)) return false; } return !O.some(o => Math.hypot(o[1] - r.x - r.ux * u - r.uy * d, o[2] - r.y - r.uy * u + r.ux * d) < Math.max(l, w) + o[5] + .3); };
    const put = (k, r, u, d, turn, l, w, s) => { if (!ok(r, u, d, l, w)) return false; const x = r.x + r.ux * u + r.uy * d, y = r.y + r.uy * u - r.ux * d; O.push([k, x, y, Math.atan2(r.uy, r.ux) + turn, s, Math.max(l, w)]);
      if (w > 4) for (const q of [-w * .66, 0, w * .66]) block(x + r.uy * q, y - r.ux * q, Math.atan2(r.uy, r.ux), l, w * .34); else block(x, y, Math.atan2(r.uy, r.ux), l, w); return true; };
    for (const h of l) {
      const R = rnd(h.s + h.i * 3), big = h.R.reduce((s, r) => s + r.L, 0), H0 = h.top - h.base; let left = Math.min(H.mobile ? 5 : 10, 1 + big / 24 | 0);
      for (const r of h.R) {
        yield; if (r.hid || r.L < 5) continue; const Hh = H0 - r.g, back = r.f != 1;
        // rampa: u některých vrat stojí návěs zadkem k budově
        if (r.f == 2 && h.kd == 3) { const n = Math.max(1, Math.floor((r.L - 2) / 4.6)), cw = (r.L - 2) / n; for (let k = 0; k < n; k++) if (k % 9 != 8 && R() < .42) { put(0, r, 1 + (k + .5) * cw, 7.55, 0, 1.3, 6.8, R()); yield; } continue; }
        // na stěně: potrubí nad střechu, žebřík, kondenzační jednotka, skříň, kabelový žlab
        for (let u = 3 + R() * 6; u < r.L - 2; u += 9 + R() * 16) { const k = back ? R() * 5 | 0 : 3 + (R() * 2 | 0), n = Math.max(1, Math.floor(r.L / 6)), cw = r.L / n, c = Math.min(n - 1, u / cw | 0), h2 = H.hash(h.s & 255, 2); let v = u;
          if (h.kd == 2 && r.f && (r.f == 2 ? (c + Math.floor(h2 * 3)) % 3 == 0 : c < 2 || (c + Math.floor(h2 * 4)) % 4 == 0)) { if (n < 2) continue; v = (c < n - 1 ? c + 1 : c) * cw; }   // před vraty a dveřmi nic nevisí, věc se posune na jejich kraj
          if (h.kd || k > 2) W.push([k, r, v, Hh, R(), h]); }
        // u zdi mimo vrata a dveře
        if (h.kd == 0 && r.f != 2) continue; const n = Math.max(1, Math.floor(r.L / 6)), cw = r.L / n, h2 = H.hash(h.s & 255, 2); for (let k = 0; k < n && left > 0; k++) {
          if (h.kd == 2 && ((r.f == 2 ? (k + Math.floor(h2 * 3)) % 3 == 0 : r.f == 1 && (k + Math.floor(h2 * 4)) % 4 == 0) || k % 4 == 1 || r.f == 1 && k < 2) || r.f == 2 && !h.kd && (k + 1) * cw < 17 || R() < (back ? .45 : .8)) continue;
          const u = (k + .5) * cw, q = R(), s = R(); if (q < .16 && r.L > 14 ? put(1, r, u, 2, 0, 3.1, 1.3, s) : q < .36 ? put(2, r, u, 1.6, 0, 1.9, .95, s) : q < .68 ? put(3, r, u, 1, 0, 1.6, .5, s) : q < .8 ? put(4, r, u, .8, 0, 1, .45, s) : q < .9 ? put(5, r, u, .9, 0, 1.2, .6, s) : put(6, r, u, 1.1, 0, 1.9, .6, s)) left--; yield;
        }
      }
    }
    return {O, W};
  }
  *build(l) {
    const D = l.plan ??= yield* this.plan(l), {zat} = this.h, P = [], N = [], Q = [], U = [];
    const F = (ox, oy, ux, uy, z) => {
      const w = (u, d, h) => [ox + ux * u + uy * d, z + h, -(oy + uy * u - ux * d)], n = (a, b, c) => [ux * a + uy * b, c, -(uy * a - ux * b)];
      const quad = (p, uv, nn, col, k) => { for (const j of [0, 1, 2, 0, 2, 3]) { P.push(...w(...p[j])); N.push(...nn); Q.push(...col, k); U.push(...uv[j]); } };
      const face = (a, b, c, d, nn, col, k, L, H) => quad([a, b, c, d], [[0, 0], [L, 0], [L, H], [0, H]], n(...nn), col, k);
      const bx = (u0, u1, d0, d1, h0, h1, col, k = 1, all = true) => { const L = u1 - u0, W = d1 - d0, H = h1 - h0; face([u0, d1, h0], [u1, d1, h0], [u1, d1, h1], [u0, d1, h1], [0, 1, 0], col, k, L, H); face([u0, d1, h1], [u1, d1, h1], [u1, d0, h1], [u0, d0, h1], [0, 0, 1], col, k, L, W); face([u0, d0, h0], [u0, d1, h0], [u0, d1, h1], [u0, d0, h1], [-1, 0, 0], col, k, W, H); face([u1, d1, h0], [u1, d0, h0], [u1, d0, h1], [u1, d1, h1], [1, 0, 0], col, k, W, H); if (all) face([u1, d0, h0], [u0, d0, h0], [u0, d0, h1], [u1, d0, h1], [0, -1, 0], col, k, L, H); if (h0 > .5) face([u0, d0, h0], [u1, d0, h0], [u1, d1, h0], [u0, d1, h0], [0, 0, -1], col, k, L, W); };
      // válec: svislý, nebo ležící podél u (ax = 1)
      const rod = (u, d, h, r, l, col, k = 1, ax = 0, m = 10) => { const c = (a, t) => ax ? [u + t * l, d + Math.cos(a) * r, h + Math.sin(a) * r] : [u + Math.cos(a) * r, d - Math.sin(a) * r, h + t * l], nn = a => ax ? n(0, Math.cos(a), Math.sin(a)) : n(Math.cos(a), -Math.sin(a), 0); for (let j = 0; j < m; j++) { const a = j / m * 6.2832, b = (j + 1) / m * 6.2832, p = ax ? [c(a, 0), c(a, 1), c(b, 1), c(b, 0)] : [c(a, 0), c(b, 0), c(b, 1), c(a, 1)], A = nn(a), B = nn(b), z = ax ? [A, A, B, B] : [A, B, B, A]; [0, 1, 2, 0, 2, 3].forEach(q => { P.push(...w(...p[q])); N.push(...z[q]); Q.push(...col, k); U.push((z[q] == A ? j : j + 1) * .1, ax ? 0 : q > 1 ? l : 0); }); for (const t of ax ? [0, 1] : [1]) { const o = ax ? [u + t * l, d, h] : [u, d, h + l], v = ax && t ? [o, c(b, t), c(a, t)] : [o, c(a, t), c(b, t)]; for (const q of v) { P.push(...w(...q)); N.push(...(ax ? n(t ? 1 : -1, 0, 0) : [0, 1, 0])); Q.push(...col.map(x => x * .9), k); U.push(0, 0); } } } };
      return {bx, rod, quad, face, n};
    };
    for (const [k, x, y, a, s] of D.O) {
      yield;      const ux = Math.cos(a), uy = Math.sin(a), {bx, rod, face} = F(x, y, ux, uy, zat(x, y)), R = rnd(Math.floor(s * 1e6) + 1), c = PAINT[s * 6 | 0];
      if (k == 0) { const t = TRUCK[s * 5 | 0]; bx(-1.27, 1.27, -6.75, 6.75, 1.12, 3.95, t, .4); bx(-1.25, 1.25, -6.7, 6.7, .98, 1.12, DK); bx(-1.15, 1.15, -6.77, -6.75, 1.2, 3.85, ZN, .8); for (const e of [-1, 1]) { bx(e * .75 - .06, e * .75 + .06, 3.4, 3.52, 0, 1, ZN, .8); bx(e * 1.22 - .02, e * 1.22 + .02, -1.4, 3, .45, .95, ZN, .8); for (const d of [-5.4, -4.1, -2.8]) rod(e < 0 ? -1.25 : .93, d, .5, .5, .32, DK, 1, 1, 12); } bx(-1.2, 1.2, -6.8, -6.7, .5, .66, [.5, .06, .04]); }
      else if (k == 1) { bx(-3.03, 3.03, -1.22, 1.22, .12, 2.6, c, .2); for (const e of [-1, 1]) { for (const f of [-1, 1]) bx(e * 3 - .08, e * 3 + .08, f * 1.2 - .08, f * 1.2 + .08, 0, 2.62, c.map(v => v * .8), .8); bx(-3, 3, e * 1.2 - .05, e * 1.2 + .05, .05, .2, c.map(v => v * .7), .8); } for (const f of [-.3, .3]) bx(3.03, 3.08, f - .02, f + .02, .2, 2.5, ZN, .8); }
      else if (k == 2) { const q = [[-1.2, 0], [1.2, 0], [1.75, 1.25], [-1.75, 1.25]], d = c.map(v => v * .85); for (const e of [-1, 1]) { const p = q.map(([u, h]) => [u, e * .85, h + .05]); if (e < 0) p.reverse(); face(...p, [0, e, 0], c, .2, 3, 1.2); for (const u of [-.9, .9]) bx(u - .05, u + .05, e * .9 - .05, e * .9 + .05, .1, 1.35, d, .8); } face([-1.2, -.85, .05], [-1.2, .85, .05], [-1.75, .85, 1.3], [-1.75, -.85, 1.3], [-.9, 0, -.3], c, .2, 1.7, 1.3); face([1.2, .85, .05], [1.2, -.85, .05], [1.75, -.85, 1.3], [1.75, .85, 1.3], [.9, 0, -.3], c, .2, 1.7, 1.3); bx(-1.8, 1.8, -.92, -.84, 1.22, 1.32, d, .8); bx(-1.8, 1.8, .84, .92, 1.22, 1.32, d, .8); for (let j = 0; j < 5; j++) { const u = -1.3 + j * .6, e = R() * .5; bx(u, u + .55, -.8 + e, .2 + e, .9, 1.1 + R() * .35, R() < .5 ? WD : [.3 + R() * .2, .3, .28], 1); } bx(-1.6, 1.6, -.82, .82, .9, 1.0, [.22, .19, .16]); }
      else if (k == 3) { for (let p = 0; p < 2; p++) { const m = 2 + R() * 7 | 0, u = -1.45 + p * 1.5, g = R() * .15; if (R() < .15) continue; for (let j = 0; j < m; j++) { const z = j * .15, e = (R() - .5) * .07 + g, t = .8 + R() * .35, w = WD.map((v, k) => v * t + (t > 1 ? .04 : 0)); bx(u + e, u + 1.2 + e, -.4, .4, z + .09, z + .145, w, .3, !j); for (const v of [0, .53, 1.06]) bx(u + e + v, u + e + v + .14, -.4, .4, z, z + .09, w.map(q => q * .6), .3, false); } if (m < 4 && R() < .8) { const f = R() < .5 ? [.5, .5, .48] : [.33, .22, .12]; bx(u + .05, u + 1.15, -.38, .38, m * .15, m * .15 + .7 + R() * .5, f, 1); } } }
      else if (k == 4) for (let j = 0; j < 5; j++) { if (R() < .25) continue; const t = R(), u = -.72 + (j % 3) * .64 + R() * .05, d = j > 2 ? .36 : -.26; rod(u, d, .02, .29, .88, t < .4 ? [.05, .13, .28] : t < .6 ? [.3, .06, .04] : t < .8 ? [.08, .2, .12] : [.12, .12, .12], .8, 0, 10); rod(u, d, .3, .3, .03, DK, .8, 0, 10); }
      else if (k == 5) for (const e of [-1, 1]) { if (R() < .3) continue; const u = e * .62; bx(u - .5, u + .5, -.5, .5, 0, .14, WD, .3); bx(u - .47, u + .47, -.47, .47, .16, 1.14, [.6, .6, .57], 1); for (const h of [.35, .6, .85, 1.14]) bx(u - .5, u + .5, -.5, .5, h - .012, h + .012, ZN, .8); for (const v of [-.5, -.17, .17, .5]) for (const d of [-.5, .5]) bx(u + v - .012, u + v + .012, d - .012, d + .012, .14, 1.15, ZN, .8, false); rod(u, 0, 1.12, .12, .07, DK); }
      else { const t = R() < .5; for (let j = 0; j < 9; j++) { const a = j < 4 ? 0 : j < 7 ? 1 : 2, m = j - [0, 4, 7][a], r = .11; rod(-1.8 + R() * .15, -.36 + m * .23 + a * .115, .2 + a * .2, r, 3.4, t ? [.25, .12, .07] : ZN, t ? .8 : 1, 1, 8); } for (const u of [-1.3, 1.1]) { bx(u, u + .12, -.55, .6, 0, .09, WD, .3); for (const d of [-.55, .6]) bx(u, u + .08, d - .04, d + .04, 0, .8, YE, .8); } }
    }
    for (const [k, r, u, H, s, h] of D.W) {
      yield;      const {bx, rod} = F(r.x, r.y, r.ux, r.uy, h.base + r.g); if (H < 3) continue;
      if (k == 0) { const w = .22 + s * .2, y = Math.min(H - .8, 2.6 + s * 2); bx(u - w, u + w, .08, .08 + w * 1.7, y, H + 1.1, ZN, .8); bx(u - w - .12, u + w + .12, .0, .2 + w * 1.7, H + 1.1, H + 1.2, ZN, .8); bx(u - w, u + w, 0, .1, y, y + w * 2, ZN, .8); for (let z = y + 1; z < H; z += 1.6) bx(u - w - .04, u + w + .04, .02, .12 + w * 1.7, z, z + .05, ZN.map(v => v * .7), .8); }
      else if (k == 1) { for (const e of [-.24, .24]) bx(u + e - .025, u + e + .025, .16, .2, 2.1, H + 1, ZN, .8); for (let z = 2.3; z < H + .9; z += .32) bx(u - .24, u + .24, .165, .195, z, z + .03, ZN, .8, false); for (let z = 4.4; z < H + 1; z += 1) { bx(u - .36, u + .36, .84, .87, z, z + .05, ZN, .8); for (const e of [-.36, .36]) bx(u + e - .02, u + e + .02, .18, .86, z, z + .05, ZN, .8); } if (H > 4.5) for (const e of [-.3, 0, .3]) bx(u + e - .015, u + e + .015, .84, .87, 4.4, H + 1, ZN, .8); }
      else if (k == 2) { const a = Math.min(r.L - 1, u + 5 + s * 9), z = Math.min(H - .7, 3.4 + s * 1.5); rod(u, .2, z, .1, a - u, s < .5 ? ZN : [.4, .3, .06], .8, 1, 8); bx(u - .1, u + .1, .08, .3, 0, z + .1, s < .5 ? ZN : [.4, .3, .06], .8); for (let q = u + 1; q < a; q += 2.2) bx(q, q + .05, 0, .33, z - .16, z - .11, DK, .8); }
      else if (k == 3) { const z = Math.min(H - 1.1, 2.7); for (let j = 0; j < (s < .4 ? 2 : 1); j++) { const q = u + j * 1.05; bx(q - .45, q + .45, .12, .45, z, z + .65, [.58, .59, .57], 1); rod(q - .1, .29, z + .32, .24, .001, DK, 1, 0, 4); bx(q - .36, q + .14, .45, .455, z + .08, z + .57, [.1, .1, .1], 1, false); bx(q - .4, q + .4, 0, .4, z - .06, z, ZN, .8); } }
      else { bx(u - .35, u + .35, 0, .22, .5, 1.6, s < .5 ? [.4, .41, .4] : [.3, .33, .3], .8); bx(u - .09, u + .09, .22, .225, 1.2, 1.36, YE, 1); bx(u - .03, u + .03, .02, .08, 1.6, Math.min(H - .3, 3.6), DK); }
    }
    if (!P.length) return []; const g = new T.BufferGeometry(), m = yield* packs(new T.Mesh(g, this.m), P, .005); yield; g.setAttribute('normal', nor4(N)); yield; g.setAttribute('color', new T.BufferAttribute(new Uint8Array(Q.map(v => Math.min(255, Math.max(0, v * 255 + .5)))), 4, true)); g.setAttribute('q', new T.BufferAttribute(new Int16Array(U.map(v => Math.round(v * 256))), 2)); freeGeo(g); m.castShadow = m.receiveShadow = true; return [m];
  }
}
// dvůr vznikne, až je na dohled, a po čase mimo dohled se uvolní
class Yard {
  constructor(o, l, x, z, d) { Object.assign(this, {o, l, x, z, d, m: null, off: 0}); }
  *steps() { const l = yield* this.o.build(this.l); for (const m of l) { m.visible = false; this.o.h.world.add(m); } this.m = l; }
  show(on) {
    const w = this.o.h.world; if (on) { this.off = 0; if (!this.m) whole(this.steps()); for (const m of this.m) m.visible = true; }
    else if (this.m) { for (const m of this.m) m.visible = false; if (++this.off > 900) { for (const m of this.m) { w.remove(m); m.geometry.dispose(); } this.m = null; } }
  }
}
