// Velké nebytové budovy: obchody, haly, sklady, školy, nemocnice, autosalony, garáže a čerpací stanice.
// Z mapy je druh, jméno, místo a výška (halls.json). Podoba průčelí, vchody, rampy, vzduchotechnika, stojany a stožáry jsou odhad podle druhu.
import {whole} from './pace.js';
import * as T from 'three';
import {tiled, box, cyl} from './street.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {SHOP} from './shop.js';
import {WALL} from './wall.js';
import {freeTex, freeGeo, pack, nor4} from './mem.js';
import {extra, FOOD} from './retail.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const K = {SHOP: 0, MALL: 1, HALL: 2, STORE: 3, SCHOOL: 4, CLINIC: 5, CARS: 6, FUEL: 7, OFFICE: 8, PARK: 9};   // stejné pořadí má build_halls.py
// barvy stěn podle druhu; u šikmých střech jen světlé, aby seděly se štítem z buildings.js
const PAL = [[0xe3e4e1, 0xcfd2d3, 0xf0efeb, 0xb9bec0], [0xd6d8d7, 0xc3c8ca, 0xe8e6e0], [0xbfc5c8, 0xd9d8d0, 0xa9b4ba, 0xcfc8b4, 0x9fa9a3, 0xc4ccd2, 0xe2e0d8, 0xb2b7b4], [0xd4d8da, 0xc2c8cc, 0xe6e7e5, 0xaab2b7], [0xf0e6cc, 0xefece2, 0xe7d3a4, 0xe9dccb, 0xdfe3da, 0xf1ead8], [0xf0eee8, 0xe6e3da, 0xeae4d2, 0xdfe4e4], [0xd3d7d9, 0xeceded, 0xa3a9ad], [0xe4e6e6, 0xd6d9da], [0xe2ded4, 0xd4d6d4, 0xe9e4d6], [0xc9c8c3, 0xbdbdb8]];
const ACC = [[0x8f2a26, 0x2f4d6b, 0x3f5b45, 0x5a5f63, 0xa8742c], [0x4b5358, 0x7b3a34, 0x2f4d6b], [0x35506e, 0x6d7478, 0x44604c, 0x8a4a35, 0x59606a], [0x2d5078, 0x5d666c, 0x3f6a58, 0x8f3a30], [0xd9a04a, 0x6f9a78, 0xc46b4a, 0x6d92b4, 0xd8bc58], [0x5f93a8, 0x7fa487, 0xc79a5a, 0x5678a0], [0x3a4045, 0x23272a, 0x5a6266], [0x3c5a78, 0x8b3a30], [0x6d7478, 0x4f6270, 0x8a6a4a], [0x5d6469, 0x44604c]];
// barvy nápisů: [podklad, písmo]; jen barvy a obyčejné písmo, žádná loga
const BRAND = {albert: [0xf4f4f2, 0x0a4ea2], lidl: [0x0b4ea2, 0xf5dc20], billa: [0xf2cf1d, 0xc9222a], penny: [0xc21a1e, 0xffffff], kaufland: [0xd31a20, 0xffffff], tesco: [0xf4f4f2, 0xcf222a], globus: [0xf4f4f2, 0xd87a10], bauhaus: [0xc8202a, 0xffffff], baumax: [0xd4242a, 0xffffff], 'uni hobby': [0x2a6b3a, 0xffffff], obi: [0xe87511, 0xffffff], hornbach: [0xee7f12, 0xffffff], jysk: [0x123f86, 0xffffff], sconto: [0xc8202a, 0xffffff], woolworth: [0xc8202a, 0xffffff], pepco: [0x1d4f9f, 0xffffff], coop: [0xe8762a, 0xffffff], norma: [0xd8232a, 0xffffff], dek: [0xc8202a, 0xffffff], dm: [0xf4f4f2, 0x2b2d7c], rossmann: [0xd4111b, 0xffffff], kik: [0xc8202a, 0xffffff], mountfield: [0xf2cf1d, 0x1d5a2f], sportisimo: [0xf4f4f2, 0x1d4f9f], datart: [0xf4f4f2, 0xc8202a], omv: [0x123f86, 0xffffff], mol: [0xf4f4f2, 0x2c7a3c], orlen: [0xc8202a, 0xffffff], shell: [0xf2cf1d, 0xc8202a], euro: [0x1f7a48, 0xffffff], robin: [0x1f7a48, 0xf2cf1d], lašek: [0x1d4f9f, 0xffffff], toyota: [0xf4f4f2, 0xc8202a], škoda: [0x1d4a37, 0xffffff], igy: [0x2d3236, 0xffffff], dachser: [0xf2cf1d, 0x123f86], hala: [0xf2cf1d, 0x123f86], möbelix: [0xc8202a, 0xffffff], "mcdonald's": [0x2d3a30, 0xf2cf1d], kfc: [0xc8202a, 0xffffff], tedi: [0x1d4f9f, 0xf2cf1d], action: [0x1d4f9f, 0xffffff], 'h&m': [0xf4f4f2, 0xc8202a], intersport: [0x1d4f9f, 0xffffff], o2: [0x14286a, 0xffffff], starbucks: [0x1f6a48, 0xffffff], fortuna: [0xf2cf1d, 0x23272a], ppl: [0x1d4a86, 0xffffff], dpd: [0xf4f4f2, 0xb01c2e], hbt: [0x2d3236, 0xffffff]};
const brand = n => { const k = n.toLowerCase(), b = Object.entries(BRAND).find(e => k.startsWith(e[0])); return b ? b[1] : null; };
const lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
// firemní barvy jsou venku vybledlé, čistý odstín by z obrazu svítil
const HS = {}, soft = h => { const c = new T.Color(h); c.getHSL(HS, T.SRGBColorSpace); if (HS.s > .5) c.setHSL(HS.h, HS.s * .84, HS.l * .97, T.SRGBColorSpace); return [c.r, c.g, c.b]; };
const dull = h => { const c = new T.Color(h); c.getHSL(HS, T.SRGBColorSpace); if (HS.s > .5) c.setHSL(HS.h, .2 + HS.s * .2, .2 + HS.l * .42, T.SRGBColorSpace); return [c.r, c.g, c.b]; };   // „blue“ z mapy je nátěr plechu, ne čistá modrá
const rnd = s => { s = (s * 7919 + 13) % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; };

export class Halls {
  // musí vzniknout po Square a Landmarks a před bld.build(): vybraným domům vezme stěny, střechu dál kreslí buildings.js
  constructor({D, bld, zat, patch, std, world, cells, mobile}) {
    Object.assign(this, {D, bld, zat, patch, std, world, cells, mobile}); this.list = []; this.solid = []; const b = bld.b, H = D.b, S = bld.hall = new Set;
    for (let k = 0; k < H.length; k += 6) {
      const [i, kd, n, f, g, fl] = H.slice(k, k + 6); if (bld.own.has(i) || bld.arc.has(i) || bld.canopy.has(i)) continue;
      // vysoký dům s taškovou střechou v centru není hala ani kanceláře, ale činžovní dům
      if ((kd == K.HALL || kd == K.OFFICE) && b.eave[i] - b.base[i] > 900 && Math.hypot(b.c[i * 2], b.c[i * 2 + 1]) < 13e4) { const r = bld.roofs.subarray(i * 4, i * 4 + 4); if (r[3] < 2 && r[0] - r[2] > 60) { b.st[i] = b.st[i] & 16 | 8; b.fl[i] = Math.round((b.eave[i] - b.base[i]) / 370); continue; } }
      const sn = [...new Set((bld.shops.get(i) || []).map(q => bld.names[q[3]]))], nm = n >= 0 ? D.names[n] : kd == K.SHOP ? sn.length == 1 ? sn[0] : sn.find(q => FOOD.test(q)) || null : null;   // dům bez jména má jméno svého jediného nebo hlavního obchodu
      const s = b.seed[i], near = kd == K.FUEL && D.fuel.find(q => q[7] >= 0 && Math.hypot(q[0] - b.c[i * 2] / 100, q[1] - b.c[i * 2 + 1] / 100) < 45), br = near ? brand(D.names[near[7]]) : nm && (n >= 0 || sn.length < 4) && (kd == K.SHOP || kd == K.CARS || kd == K.FUEL || kd == K.STORE) && brand(nm), flat = b.st[i] & 16, p = PAL[kd];
      const wc = b.fc[i] ? b.fc[i] & 0xffffff : p[s % p.length], a = ACC[kd]; let ac = a[(s >> 4) % a.length]; if (br) ac = kd != K.SHOP && br[0] > 0xf00000 && (br[0] & 0xff) > 0xe0 ? br[1] : br[0]; if (!flat && !b.fc[i]) b.fc[i] = wc | 1 << 24;
      b.st[i] = flat | (kd == K.SHOP || kd == K.MALL ? 10 : 3); S.add(i); bld.nW[i] = 0; this.list.push({i, kd, nm, sn, n, f, g, fl, s, flat, wc: b.fc[i] ? dull(wc) : lin(wc), ac: soft(ac), br});
    }
    // zděný přístavek před průčelím: výškopis mu přičetl výšku obchodu a druh vyšel jako dřevěná kůlna
    { const A = []; for (let j = 0; j < b.st.length; j++) if ((b.st[j] & 15) == 4 && !bld.own.has(j) && !S.has(j)) A.push(j);
      for (const h of this.list) if (h.kd < 2) { const r = this.runs(h.i).find(r => r.E.some(e => e[0] == h.f)); if (r) for (const j of A) { const x = b.c[j * 2] / 100 - r.x, y = b.c[j * 2 + 1] / 100 - r.y, u = x * r.ux + y * r.uy, d = x * r.uy - y * r.ux; if (d > 0 && d < 3 && u > 0 && u < r.L) { b.st[j] = b.st[j] & 16 | 10; b.fl[j] = 1; b.eave[j] = Math.min(b.eave[j], b.base[j] + 340); if (!b.fc[j]) b.fc[j] = 0xe3e4e1 | 1 << 24; } } } }
    // kde středem stříšky vede průjezd, stojí jediný ostrůvek podél něj u kraje: otočí se osa stanice (poloha odhadem)
    for (const q of D.fuel) { const u = {502.1: -6.4, 318: -7.2, 504.4: -2.8}[q[0]]; if (u && !q[8].length) { q[2] += Math.PI / 2; [q[3], q[4]] = [q[4], q[3]]; q[8] = [u]; q.side = true; } }
    // OMV v Litvínovické: tři jízdní pruhy z mapy napříč hlavní částí stříšky, zbytek obrysu je spojka k obchodu
    for (const q of D.fuel) if (q[0] == -1183.5) { q[0] = -1181.4; q[1] = -1219; q[4] = 10.6; q[8] = [-5.8, .8, 7.8]; }
    D.mast = D.mast.filter(q => q[0] != 1129.6);   // pylon Retail parku Okružní stojí podle snímku jinde, staví ho lm/q229.js
    // stojany a stožáry jsou překážkou pro chodce: [x, y, směr, poloviční délka a šířka]
    bld.halls = this; for (const [x, y, a, , W, , , , isl] of D.fuel) for (const u of isl) this.solid.push([x + Math.cos(a) * u, y + Math.sin(a) * u, a + Math.PI / 2, Math.min(W * .3, 3.4), .5]); for (const q of D.mast) this.solid.push([q[0], q[1], q[2] + Math.PI / 2, 1.6, .4]);
    // stříšky stanic, které mapa vede jen jako dům: v buildings.js z nich zbude střecha
    for (const q of D.fuel) { const j = q[6]; if (j < 0) continue; if (bld.canopy.has(j)) { if (q[8].length && !q.side) bld.canopy.set(j, []); } else if (!bld.own.has(j)) { bld.canopy.set(j, []); b.base[j] = b.eave[j] - 40; } }
  }
  // stání u stojanů: [x, y, směr]; co by zasáhlo do domu, se vynechá
  bays() {
    const {bld, D} = this, b = bld.b, O = []; for (const [x, y, a, , W, , cj, , isl] of D.fuel) {
      const N = []; for (let i = 0; i < bld.RI.length && i * 2 < b.c.length; i++) if (i != cj && !bld.canopy.has(i) && Math.abs(b.c[i * 2] / 100 - x) < 60 && Math.abs(b.c[i * 2 + 1] / 100 - y) < 60) { const o = bld.RP[i], n = b.rl[bld.RI[i]], P = []; for (let k = 0; k < n; k++) P.push([(b.c[i * 2] + b.rp[(o + k) * 2]) / 100, (b.c[i * 2 + 1] + b.rp[(o + k) * 2 + 1]) / 100]); N.push(P); }
      const hit = (X, Y) => N.some(P => { let v = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > Y != P[j][1] > Y && X < (P[j][0] - P[i][0]) * (Y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) v = !v; return v; });
      const c = Math.cos(a), s = Math.sin(a), l = Math.min(W * .3, 3.4); for (const u of isl) for (const e of [-1, 1]) for (const v of l > 2.4 ? [-l * .62, l * .62] : [0]) { const q = (o, w) => [x + c * (u + e * 1.7 + o) - s * (v + w), y + s * (u + e * 1.7 + o) + c * (v + w)]; if (![-1.1, 1.1].some(o => [-2.8, 0, 2.8].some(w => hit(...q(o, w))))) O.push([...q(0, 0), a + e * Math.PI / 2]); }
    } return O;
  }
  // rovné úseky obvodu [první hrana, délka, ax, ay, ux, uy, [hrany a jejich začátky]]
  runs(i) {
    const {bld} = this, b = bld.b, o = bld.RP[i], n = b.rl[bld.RI[i]], cx = b.c[i * 2] / 100, cy = b.c[i * 2 + 1] / 100, pt = k => [cx + b.rp[(o + k % n) * 2] / 100, cy + b.rp[(o + k % n) * 2 + 1] / 100], U = []; for (let k = 0; k < n; k++) { const p = pt(k), q = pt(k + 1), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || .01; U.push([(q[0] - p[0]) / l, (q[1] - p[1]) / l, l]); }
    const S = []; for (let k = 0; k < n; k++) { const a = U[(k + n - 1) % n], c = U[k]; if (a[0] * c[0] + a[1] * c[1] < .995) S.push(k); } if (!S.length) S.push(0);
    return S.map((s, z) => { const m = (S[(z + 1) % S.length] - s + n) % n || n, p = pt(s), q = pt(s + m), L = Math.hypot(q[0] - p[0], q[1] - p[1]) || .01, ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, E = []; for (let k = 0; k < m; k++) { const a = pt(s + k); E.push([(s + k) % n, (a[0] - p[0]) * ux + (a[1] - p[1]) * uy, a]); } return {s, L, x: p[0], y: p[1], ux, uy, E, hid: E.every(e => b.we[o + e[0]] & 1)}; });
  }
  build() {
    const {bld, zat} = this, b = bld.b, G = new Map(), TS = 640, C = new Map(), DS = 260;
    for (const h of this.list) {
      const {i} = h, cx = b.c[i * 2] / 100, cy = b.c[i * 2 + 1] / 100; h.base = (b.z[i] + b.base[i]) / 100; h.top = (b.z[i] + b.eave[i]) / 100; h.R = this.runs(i); if (!h.flat) h.wc = [...bld.colW.subarray(i * 3, i * 3 + 3)].map(v => v / 255);
      // výška země u každé stěny: dveře a rampy nesmějí být utopené ve svahu
      for (const r of h.R) { let g = 1e9; for (const t of [.15, .5, .85]) g = Math.min(g, zat(r.x + r.ux * r.L * t + r.uy, r.y + r.uy * r.L * t - r.ux)); r.g = clamp(g - h.base, 0, Math.max(0, (h.top - h.base) * .4)); r.f = r.E.some(e => e[0] == h.f) ? 1 : r.E.some(e => e[0] == h.g) ? 2 : 0; }
      const k = Math.floor(cx / TS) + ',' + Math.floor(cy / TS); (G.get(k) || G.set(k, []).get(k)).push(h); const c = Math.floor(cx / DS) + ',' + Math.floor(cy / DS); (C.get(c) || C.set(c, {h: [], f: [], m: []}).get(c)).h.push(h);
    }
    const mat = this.material(); for (const l of G.values()) this.walls(l, mat); this.atlas();
    const cell = (x, y) => { const c = Math.floor(x / DS) + ',' + Math.floor(y / DS); return C.get(c) || C.set(c, {h: [], f: [], m: []}).get(c); }; this.C = C; this.cellAt = cell; for (const q of this.D.fuel) cell(q[0], q[1]).f.push(q); for (const q of this.D.mast) cell(q[0], q[1]).m.push(q);
    this.dm = this.patch(this.std({vertexColors: true}), {k: 'hd', c: 'float k=floor(vColor.a*10.+.5);diffuseColor.rgb*=.9+.14*ns(vW.xz*2.+vW.y);if(k>5.5&&k<6.5){xR=.06;xS=.12;}else xR=k>7.5&&k<8.5?.42:.85;xE=diffuseColor.rgb*lampL(3.);if(k<4.5&&k>3.5)xE+=vec3(1.,.97,.9)*night*1.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.91,.95),snow*.8*smoothstep(.6,.9,normalize(cross(dFdx(vW),dFdy(vW))).y));'});
    for (const [k, c] of C) { const [x, y] = k.split(',').map(v => (+v + .5) * DS); this.cells.push(new Near(this, c, x, -y, this.mobile ? 300 : 520)); }
    this.im = this.patch(this.std({vertexColors: true}), {k: 'hi', c: 'diffuseColor.rgb*=.86+.2*ns(vW.xz*3.+vW.y*4.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.88),snow*.6*smoothstep(.6,.9,normalize(vNormal).y));xR=.5;xE=diffuseColor.rgb*lampL(1.)*1.2;'});
    this.roof();
  }
  walls(l, mat) {
    const {bld} = this, b = bld.b, P = [], N = [], CL = [], UV = [], A = [], AC = [], IX = [];
    for (const h of l) {
      const H = h.top - h.base, c = h.wc.map(v => Math.round(v * 255)), a = h.ac.map(v => Math.round(v * 255));
      const wall = (ax, ay, bx, by, u0, u1, L, g, f) => { const s = P.length / 3, l = Math.hypot(bx - ax, by - ay) || .01, nx = (by - ay) / l, nz = (bx - ax) / l; for (const [x, y, u, z] of [[ax, ay, u0, 0], [bx, by, u1, 0], [bx, by, u1, H], [ax, ay, u0, H]]) { P.push(x, h.base + z, -y); N.push(nx, 0, nz); CL.push(...c, 255); UV.push(u * 64, (z - g) * 64, L * 64, (H - g) * 64); A.push(h.kd, h.s & 255, h.fl, f); AC.push(...a, h.flat ? 255 : 0); } IX.push(s, s + 1, s + 2, s, s + 2, s + 3); };
      for (const r of h.R) r.E.forEach(([e, u, p], z) => { const q = r.E[z + 1], x1 = q ? q[2][0] : r.x + r.ux * r.L, y1 = q ? q[2][1] : r.y + r.uy * r.L, u1 = q ? q[1] : r.L; wall(p[0], p[1], x1, y1, u, u1, r.L, r.g, b.we[bld.RP[h.i] + e] & 1 ? 5 : r.f); });
      let o = bld.RP[h.i] + b.rl[bld.RI[h.i]]; const cx = b.c[h.i * 2] / 100, cy = b.c[h.i * 2 + 1] / 100; for (let k = 1; k < b.nr[h.i]; k++) { const n = b.rl[bld.RI[h.i] + k]; for (let e = 0; e < n; e++) { const s = (o + e) * 2, t = (o + (e + 1) % n) * 2, ax = cx + b.rp[s] / 100, ay = cy + b.rp[s + 1] / 100, bx = cx + b.rp[t] / 100, by = cy + b.rp[t + 1] / 100, L = Math.hypot(bx - ax, by - ay); wall(ax, ay, bx, by, 0, L, L, 0, 0); } o += n; }
    }
    const g = new T.BufferGeometry(), m = pack(new T.Mesh(g, mat), P, .01), U8 = (n, a, z) => g.setAttribute(n, new T.BufferAttribute(new Uint8Array(a), 4, z)); g.setAttribute('normal', nor4(N)); U8('color', CL, true); U8('inf', A, false); U8('acc', AC, true); g.setAttribute('buv', new T.BufferAttribute(new Int16Array(UV.map(Math.round)), 4)); g.setIndex(IX); freeGeo(g); m.castShadow = m.receiveShadow = true; this.world.add(m);
  }
  material() {
    return this.patch(this.std({vertexColors: true}), {
      k: 'hw', b: 1, vd: 'attribute vec4 buv,inf,acc;varying vec4 vB;flat varying vec4 vI;flat varying vec4 vA;varying vec3 vG;', v: 'vB=buv*.015625;vI=inf;vA=acc;vG=normal;',
      fd: `varying vec4 vB;flat varying vec4 vI;flat varying vec4 vA;varying vec3 vG;vec3 xN;${SHOP}${WALL}
float ed(float x,float w,float f){return smoothstep(w+f,w-f*.3,abs(x))*min(1.,w*2.5/f);}
float rc(vec2 p,vec2 h,vec2 w){vec2 d=smoothstep(h+w,h-w,abs(p));return d.x*d.y;}
// místnost za sklem: podlaha, strop s řadou světel, zadní stěna; t 0 třída nebo kancelář, 1 hala, 2 autosalon
vec3 inr(vec2 q,vec2 pv,float top,float D,float r,float t){float d=min(D,pv.y>0.?(top-q.y)/(pv.y+1e-5):-q.y/(pv.y-1e-5));vec2 h=q+pv*d;vec3 c;
 if(d<D){if(pv.y>0.)c=vec3(.62)+vec3(1.6)*step(abs(fract(d/2.4+.3)-.5),.09)*step(abs(fract(h.x/3.)-.5),.38);else c=t>1.5?vec3(.55):t>.5?vec3(.3,.31,.3):mix(vec3(.38,.27,.17),vec3(.36,.4,.42),step(.5,h1(vec2(r,4.))));}
 else{c=mix(vec3(.66,.64,.58),mix(vec3(.6,.66,.62),vec3(.68,.62,.5),h1(vec2(r,2.))),.7);if(t<.5){float b=step(abs(h.y-1.55),.6)*step(abs(fract(h.x/7.5+r)-.5),.26);c=mix(c,vec3(.07,.17,.12),b);c*=mix(1.,.55,step(h.y,.8)*step(.3,h1(vec2(floor(h.x/1.3),r))));}else if(t<1.5)c*=.45+.4*h1(floor(vec2(h.x/2.1,h.y/1.3))+r);}
 if(t>1.5){float dc=2.6;vec2 p=q+pv*dc;float i=floor(p.x/5.4),x=p.x-(i+.5)*5.4,a=h1(vec2(i,r));if(dc<d){float b=smoothstep(.04,-.04,abs(x)-2.1)*step(.22,p.y)*step(p.y,.82-.06*x*x*.3),k=step(abs(x+.15),1.25-max(0.,p.y-.8)*.9)*step(.8,p.y)*step(p.y,1.42),w=step(length(vec2(abs(x)-1.32,p.y-.33)),.33);vec3 cc=a<.3?vec3(.75):a<.5?vec3(.06):a<.7?vec3(.32,.34,.36):a<.85?vec3(.4,.05,.05):vec3(.05,.14,.32);c=mix(c,cc,b);c=mix(c,vec3(.05,.06,.07),k*.9);c=mix(c,vec3(.03),w);}}
 return c*(1.-.45*d/D);}`,
      n: 'normal=normalize(normal+xN+wallN);',
      c: `
 float K=vI.x,sd=vI.y,fl=max(1.,vI.z),f=vI.w,L=vB.z,H=vB.w,u=vB.x,v=vB.y;bool flat_=vA.a>.5;vec2 fw=fwidth(vB.xy)+1e-4,gx=dFdx(vB.xy),gy=dFdy(vB.xy);float fm=max(fw.x,fw.y),h0=h1(vec2(sd,1.)),h2=h1(vec2(sd,2.)),h3=h1(vec2(sd,3.));vec3 c=diffuseColor.rgb*(flat_?.74:.68),ac=vA.rgb*.7;xN=vec3(0.);xR=.8;
 vec3 V=normalize(vW-cameraPosition),Tn=vec3(vG.z,0.,-vG.x);vec2 pv=vec2(dot(V,Tn),V.y)/max(.1,-dot(V,vG));bool front=f==1.,dock=f==2.,blank=f==5.||L<3.;
 // povrch: 0 trapézový plech, 1 vodorovné panely, 2 kazety, 3 omítka, 4 betonové panely
 float t=K<.5?(h0<.35?0.:1.):K<1.5?2.:K<2.5?(flat_?(h0<.34?0.:h0<.6?1.:h0<.86?4.:3.):h0<.45?0.:3.):K<3.5?(h0<.3?0.:1.):K<5.5?3.:K<7.5?2.:K<8.5?3.:4.;
 c*=.9+.12*ns(vec2(u*.21+sd,v*.4))+.05*ns(vec2(u*1.7+sd,v*.8));
 if(t<.5){float x=abs(fract(u/.25)-.5),n=smoothstep(.12,.03,fw.x),r=smoothstep(.17,.27,x);c*=mix(.93,.8+.2*r,n);xB=r*.035*smoothstep(.03,.008,fw.x);xR=.5;float j=ed(fract(v/5.8+.02)-.02,.004,fw.y/5.8);c*=1.-.25*j;}
 else if(t<1.5){float y=fract(v/1.1),j=max(ed(min(y,1.-y)*1.1,.012,fw.y),ed((fract(u/6.)-.5)*6.,.012,fw.x)),m=smoothstep(.05,.012,fw.y);c*=1.-.42*j;c*=1.+.05*(step(.5,fract(v/.11))-.5)*m;c*=.985+.03*h1(vec2(floor(u/6.+.5),floor(v/1.1))+sd);xB=-j*.012;xR=.45;}
 else if(t<2.5){vec2 g=vec2(u/2.9,(H-v)/1.15),q=abs(fract(g)-.5)*vec2(2.9,1.15);float j=max(ed(q.x-1.45,.014,fw.x),ed(q.y-.575,.014,fw.y));c*=1.-.5*j;c*=.96+.07*h1(floor(g)+sd);xB=-j*.015;xR=.4;}
 else if(t<3.5){float n=1.-smoothstep(.01,.12,fm),p=pla(vec2(u+sd*.37,v));c*=mix(1.,clamp(p/.62,.7,1.25),.7*n)*.94*mic(vec2(u+sd*.37,v),gx,gy,h2<.6?2.:3.,1.,Tn);c*=1.-.14*smoothstep(H-1.6,H,v)*ns(vec2(u*2.6+sd,v*.3));}
 else{vec2 g=vec2(u/6.,v/1.2),q=abs(fract(g)-.5)*vec2(6.,1.2);float j=max(ed(q.x-3.,.018,fw.x),ed(q.y-.6,.018,fw.y));c=mix(c,vec3(dot(c,vec3(.333))),.6)*.86;c*=1.-.4*j;c*=.9+.16*h1(floor(g)+sd);c*=1.-.2*ns(vec2(u*1.9+sd,v*.22))*smoothstep(.2,.9,ns(vec2(u*.6,v*.1+sd)));c*=mic(vec2(u+sd*.37,v),gx,gy,1.,.9,Tn);xB=-j*.015;}
 // betonový sokl a pruhy v barvě firmy
 float pl=smoothstep(.42+fw.y,.42-fw.y,v);c=mix(c,vec3(.36,.355,.34)*(.85+.25*ns(vec2(u*3.,v*7.))),pl*(K>5.5&&K<7.5?.4:.9));c*=mix(.8,1.,smoothstep(0.,.9,v+ns(vW.xz)*.4));
 if(K<.5&&flat_){float b=step(H-v,min(1.5,H*.24));if(front||h3<.5)c=mix(c,ac,b);}
 if(K>2.5&&K<3.5){c=mix(c,ac,step(abs(H-v-1.1),.32));if(h3<.35)c=mix(c,ac*.9,step(v,2.2)*(1.-pl));}
 if(K>1.5&&K<2.5&&t<1.5&&h3<.55)c=mix(c,ac,h3<.25?step(H-v,.7):step(v,1.5)*(1.-pl));
 if(K>5.5&&K<7.5)c=mix(c,ac,step(H-v,K<6.5?.45:.95));
 // stáří hal a skladů: rez stékající od okapu a spojů, odřený spodek stěn
 if(K>1.5&&K<3.5){float ag=smoothstep(.25,.9,h1(vec2(sd,6.)));c*=1.-.3*ag*smoothstep(.5,.85,ns(vec2(u*2.7+sd,v*.16)))*smoothstep(H*.25,H,v);if(t<2.5)c=mix(c,vec3(.19,.08,.035),ag*.55*smoothstep(.68,.86,ns(vec2(u*1.1,v*.7)+sd)*.45+ns(vec2(u*6.,v*.8+sd))*.35+.25*smoothstep(1.3,.3,v)));c=mix(c,c*.55+.06,ag*.6*smoothstep(1.5,.3,v)*smoothstep(.4,.75,ns(vec2(u*.7+sd,v*6.))));}
 // otvory: o 1 sklo, 2 vrata, 3 plechové dveře, 4 komůrkový polykarbonát, 5 otevřené patro garáží
 float o=0.,mu=0.,mv=0.,rn=0.,ty=0.,top=3.2,D=6.,li=.2;vec2 p=vec2(0.),hs=vec2(1.);vec3 fr=vec3(.32,.33,.34);float a=u-L*.5,cw=1.,ci=0.,rw=0.,y0=0.;bool shp=false;
 if(!blank){
  if(K<1.5||K>6.5&&K<7.5){float fu=step(6.5,K),ew=mix(clamp(L*.09,1.8,4.2),1.1,fu),g=mix(3.15,2.35,fu);li=1.;top=mix(4.2,2.8,fu);
   if(front){if(abs(a)<ew){o=1.;p=vec2(a,v-g*.5-.03);hs=vec2(ew,g*.5);mu=ew/2.;mv=2.25;rn=h1(vec2(sd,9.));shp=true;ci=77.;cw=ew*2.;}
    else{float z=K>.5&&K<1.5?L*.5-1.:fu>.5?L*.5-.6:min(L*.5-1.5,ew+max(7.,L*.27));if(abs(a)<z){cw=fu>.5?2.:5.;float s=abs(a)-ew-.35,x=s/cw;ci=floor(x)*sign(a);p=vec2((fract(x)-.5)*cw*sign(a),v-1.72);hs=vec2(cw*.47,1.3);if(fu>.5){p.y=v-1.45;hs.y=1.05;}rn=h1(vec2(ci,sd));mu=fu>.5?9.:hs.x*.6667;shp=true;if(s>=0.&&s<cw*floor((z-ew-.35)/cw))o=1.;}}
    if(K>.5&&K<1.5&&v>4.2&&H>7.5&&abs(a)<L*.32){float n=max(1.,floor((H-4.8)/3.6));rw=floor((v-4.4)/((H-5.2)/n));float rh=(H-5.2)/n;if(rw>=0.&&rw<n){cw=1.5;ci=floor(a/cw);p=vec2(a-(ci+.5)*cw,v-4.4-(rw+.5)*rh);hs=vec2(cw*.49,rh*.5-.12);o=1.;shp=false;mu=9.;rn=h1(vec2(floor(ci/5.),rw+sd));top=rh;y0=4.4+rw*rh;}}}
   else if(dock&&fu<.5&&u<min(L*.6,20.)&&u>1.){cw=5.;ci=floor((u-1.)/cw);p=vec2(u-1.-(ci+.5)*cw,v-(ci>1.5?1.05:2.55));hs=ci>1.5?vec2(.5,1.05):vec2(1.45,1.45);if(ci<3.)o=ci>1.5?3.:2.;}
   else if(fu<.5){cw=18.;ci=floor(u/cw);p=vec2(u-(ci+.5)*cw,v-1.05);hs=vec2(.5,1.05);if(L>8.&&(ci+1.)*cw<=L)o=3.;
    if(K>.5&&H>7.5&&v>4.&&v<H-1.4){cw=5.8;ci=floor(u/cw);rn=h1(vec2(ci+sd,4.));if(rn<.4){p=vec2(u-(ci+.5)*cw,v-(H+2.6)*.5);hs=vec2(.7,(H-1.4-4.)*.5);o=1.;shp=false;mu=9.;mv=1.7;top=4.;}}
    else if(h2<.35&&H>5.){cw=6.;ci=floor(u/cw);if(v>H-3.2){p=vec2(u-(ci+.5)*cw,v-H+2.4);hs=vec2(2.6,.4);o=1.;shp=false;mu=1.3;top=2.;rn=h1(vec2(ci,sd));ty=1.;}}}
  }else if(K<2.5){float n=max(1.,floor(L/6.));cw=L/n;ci=floor(u/cw);rn=h1(vec2(ci+sd,2.));float x=u-(ci+.5)*cw;ty=1.;li=.35;top=H;D=9.;bool gt=(dock?mod(ci+floor(h2*3.),3.)<1.:front&&mod(ci+floor(h2*4.),4.)<1.)&&H>3.6;
   float gh=min(4.2,H*.62);if(gt&&v<gh+.3){p=vec2(x,v-gh*.5);hs=vec2(min(1.9,cw*.4),gh*.5);o=2.;}
   else if(front&&!gt&&fl>1.5&&u>L*.0){float rh=H/fl;rw=min(fl-1.,floor(v/rh));n=max(1.,floor(L/3.));cw=L/n;ci=floor(u/cw);p=vec2(u-(ci+.5)*cw,v-(rw+.56)*rh);hs=vec2(cw*.38,min(.8,rh*.3));o=1.;mu=hs.x*1.001;rn=h1(vec2(ci+sd,rw));top=rh;D=5.;ty=0.;}
   else if(t>2.5&&t<4.5&&H>4.2){float y1=H-1.1,yb=gt?gh+.7:1.5;if(y1-yb>.7){p=vec2(x,v-(y1+yb)*.5);hs=vec2(min(cw*.4,2.3),(y1-yb)*.5);o=h3<.5?1.:4.;mu=.92;mv=.75;if(o<1.5)fr=vec3(.36,.38,.38);}}
   else if(H>4.4&&h2<.8){p=vec2(x,v-max(H*.7,H-1.9));hs=vec2(cw*.5-.02,min(.62,H*.09));o=h3<.45?4.:1.;mu=cw/5.;if(gt&&H*.7<gh+.9)o=0.;}
   if(o<.5&&!gt&&mod(ci,4.)==1.&&v<2.4){p=vec2(x,v-1.05);hs=vec2(.5,1.05);o=3.;}
   if(front&&!gt&&fl<1.5&&H>3.&&v<2.9&&ci<2.){n=2.;p=vec2(abs(x)-cw*.23,v-1.6);hs=vec2(cw*.17,.65);o=1.;mu=9.;ty=0.;D=4.;top=2.9;rn=h1(vec2(ci+sd,step(0.,x)));}
  }else if(K<3.5){top=3.;D=5.;if(dock){float n=max(1.,floor((L-2.)/4.6));cw=(L-2.)/n;ci=floor((u-1.)/cw);p=vec2(u-1.-(ci+.5)*cw,v-2.55);hs=vec2(1.35,1.42);rn=h1(vec2(ci,sd));if(ci>=0.&&ci<n)o=mod(ci,9.)==8.?0.:2.;}
   else{float z=min(L-1.,front?16.:0.);if(u>1.&&u<z&&v<min(H-1.6,7.2)){rw=floor(v/3.4);cw=3.;ci=floor((u-1.)/cw);p=vec2(u-1.-(ci+.5)*cw,v-rw*3.4-1.75);hs=vec2(1.42,.78);o=(rw+1.)*3.4<H-1.2&&(ci+1.)*cw+1.<z?1.:0.;mu=1.4;rn=h1(vec2(ci,rw+sd));if(rw<.5&&ci==0.){p.y=v-1.15;hs=vec2(1.1,1.15);mu=1.1;}}
    else{cw=24.;ci=floor(u/cw);p=vec2(u-(ci+.5)*cw,v-1.05);hs=vec2(.5,1.05);if((ci+1.)*cw<=L)o=3.;}}
  }else if(K<5.5||K>7.5&&K<8.5){bool sch=K<4.5,gym=sch&&fl<1.5&&H>5.4;float rh=H/fl,sp=sch?2.5:K<5.5?3.:2.7,n=max(1.,floor(L/sp));rw=min(fl-1.,floor(v/rh));y0=rw*rh;cw=L/n;ci=floor(u/cw);rn=h1(vec2(sch?floor(ci/3.):ci,rw*3.+sd));top=rh-.15;D=sch?6.5:4.8;
   p=vec2(u-(ci+.5)*cw,v-y0-.95-min(sch?1.02:.8,rh*.3));hs=vec2(min(cw*.5-(sch?.17:K<5.5?.32:.05),1.3),min(sch?1.02:.8,rh*.3));mu=sch?hs.x*.6667:hs.x*1.001;mv=sch?hs.y*1.35:0.;fr=vec3(.8);o=L>4.?1.:0.;
   if(gym){p=vec2(u-(ci+.5)*cw,v-H*.66);hs=vec2(cw*.5-.05,H*.2);mu=hs.x;mv=1.1;o=L>8.?1.:0.;top=H;D=12.;fr=vec3(.5);}
   // pásy a meziokenní pole v barvě
   float bd=step(abs(p.y),hs.y+.02);if(!gym){if(K>4.5&&h2<.7)c=mix(c,K<5.5?ac*.8+.06:c*.55,bd*.85);else if(sch&&h2<.55)c=mix(c,mix(ac,c,.25),step(abs(p.x),cw*.5)*step(p.y,-hs.y-.05)*step(-hs.y-.8,p.y)*step(.5,rw));else if(sch&&h2<.8&&mod(floor(ci/3.),2.)==0.)c=mix(c,mix(ac,c,.3),bd);}
   if(front&&rw<.5&&!gym&&L>9.&&abs(ci-floor(n*.5))<1.){float g=min(2.5,rh-.5);p=vec2(u-(floor(n*.5)+.5)*cw,v-g*.5-.03);hs=vec2(cw*.5+.75,g*.5);mu=1.05;mv=2.15;fr=vec3(.22);rn=.2;li=.7;ty=0.;}
   li=K<4.5?.05:K<5.5?.42:.12;
  }else if(K<6.5){float g=min(4.4,H-1.6);li=1.;ty=2.;top=g+.2;D=9.;if(front||f==0.&&u<14.){float n=max(1.,floor(L/2.4));cw=L/n;ci=floor(u/cw);p=vec2(u-(ci+.5)*cw,v-g*.5-.08);hs=vec2(cw*.5-.02,g*.5);mu=9.;mv=2.4;o=1.;rn=h1(vec2(sd,3.));}
   else{cw=5.;ci=floor(u/cw);p=vec2(u-(ci+.5)*cw,v-1.7);hs=vec2(1.6,1.7);if((ci+1.)*cw<L&&H>4.2)o=2.;}}
  else{float n=max(1.,floor(H/2.9)),rh=H/n;rw=floor(v/rh);p=vec2(0.,v-(rw+.64)*rh);hs=vec2(1e3,rh*.29);if(rw<n-.5||H>v+.8)o=5.;cw=7.5;rn=.5;top=rh;}
 }
 if(o>.5){
  float dp=o<1.5?.12:o>4.5?.02:.1;vec2 q=p+pv*dp;float op=rc(p,hs,fw),rv=op*(1.-rc(q,hs,fw*2.))*(1.-smoothstep(.05,.3,fm)),w=op-rv;wallN*=1.-op;vec2 e=hs-abs(q);
  c*=1.-.22*rc(p-vec2(0.,.05),hs+.09,fw+.05)*(1.-op);c=mix(c,c*.5,rv);
  if(o<1.5){ // sklo
   float gf=max(smoothstep(.07+fm,.07-fm,min(e.x,e.y)),0.);if(mu>.01&&mu<8.)gf=max(gf,ed((fract((q.x+hs.x)/mu+.5)-.5)*mu,.035,fw.x));if(mv>.01)gf=max(gf,ed(q.y+hs.y-mv,.04,fw.y));gf*=mix(1.,.55,smoothstep(.1,.4,fm));
   float day=1.-night,on=K<1.5||K>5.5&&K<7.5?(hour>6.5&&hour<21.?1.:.12):K<3.5?(hour>5.&&hour<22.?.4:.12):K<4.5?(hour>7.&&hour<17.?.8:.04):K<5.5?(hour>6.&&hour<22.?.55:.22):hour>7.&&hour<18.?.6:.06;
   float lit=max(step(h1(vec2(rn*31.,7.)),on),shp&&(ci==77.||K>6.5)?step(.2,on):0.),fd=smoothstep(.4,.1,fm);vec2 ins=vec2(q.x+ci*cw,q.y-p.y+v-y0);vec3 r;
   if(shp)r=shopI(vec2(p.x,v),pv,-1e2,1e2,top,floor(sd*.37)+floor(ci*.34)*3.,fm*1.2)*.9;else r=mix(vec3(.4,.4,.38),inr(ins,pv,top,D,rn*17.+sd,ty),fd);
   vec3 em=r*vec3(1.,.96,.88)*(shp?.75:1.);r*=mix(.03,shp?.22:.17,day);
   // žaluzie a závěsy, u obchodů polepená skla
   if((K>3.5&&K<5.5||K>7.5)&&li<.6){float k=h1(vec2(rn*7.+ci,rw+sd)),b=step(hs.y-2.*hs.y*(k<.4?.0:k<.75?.35*k:.9*k),q.y);vec3 bc=vec3(.6,.6,.57)*(.85+.15*step(.5,fract(q.y/.05))*fd);r=mix(r,bc*mix(.08,.6,day),b);em*=1.-.75*b;}
   if(K<.5&&ci!=77.&&h1(vec2(ci,sd+5.))<.45){vec3 bc=mix(ac,vec3(.75,.74,.7),step(.55,fract(q.y*.35+.2+h1(vec2(ci,sd)))));r=bc*mix(.05,.62,day);em=bc*.25;}
   c=mix(c,mix(r,fr,gf),w);float gl=w*(1.-gf);xR=mix(xR,mix(.05,.4,gf),w);xS=.2*gl;xB*=1.-w;xE+=gl*em*lit*night*.85;if(shp)xE+=gl*em*lit*day*.12;xN+=(vec3(h1(vec2(ci,21.+rw)),h1(vec2(ci,22.+rw)),h1(vec2(ci,23.+rw)))-.5)*.02*gl;
  }else if(o<2.5){ // sekční vrata
   vec3 g=K>2.5&&K<3.5?vec3(.62,.63,.63):h3<.5?vec3(.55,.56,.56):mix(ac,vec3(.4),.3);float y=fract((q.y+hs.y)/.55),j=ed(min(y,1.-y)*.55,.012,fw.y);g*=1.-.45*j;g*=.94+.08*h1(vec2(ci,floor((q.y+hs.y)/.55)));g*=.85+.2*ns(vec2(u*2.,v*3.));if(K>1.5&&K<3.5){float vy=q.y+hs.y;g*=1.-.35*smoothstep(.9,.1,vy)*smoothstep(.35,.7,ns(vec2(q.x*2.+ci*5.,vy*9.)));g=mix(g,vec3(.24,.14,.09),.4*step(.4,h1(vec2(ci,sd+3.)))*smoothstep(.72,.85,ns(vec2(q.x*5.+ci,vy*4.))*.7+.4*smoothstep(.5,0.,vy)));}
   float wn_=rc(vec2(abs(q.x)-hs.x*.48,q.y+hs.y-1.92),vec2(hs.x*.32,.16),fw);g=mix(g,vec3(.05,.06,.07),wn_);c=mix(c,mix(g,vec3(.2),smoothstep(.08+fm,.08-fm,min(e.x,hs.y-q.y))),w);xR=mix(xR,.5,w);xB*=1.-w;xE+=w*wn_*vec3(.9,.92,.8)*night*.5*step(hour,22.);
  }else if(o<3.5){vec3 g=mix(ac,vec3(.4,.41,.41),.55);g=mix(g,vec3(.12),rc(q-vec2(.36,-.05),vec2(.05,.09),fw));c=mix(c,mix(g,vec3(.25),smoothstep(.06+fm,.06-fm,min(e.x,e.y))),w);xB*=1.-w;
  }else if(o<4.5){float x=abs(fract(q.x/.5)-.5)*.5,j=ed(x-.25,.012,fw.x);vec3 g=vec3(.62,.68,.66)*(.8+.2*ns(vec2(u*.4,v)+sd))*(1.-.35*j);c=mix(c,g,w);xR=mix(xR,.35,w);xB*=1.-w;xE+=w*g*vec3(1.,.95,.8)*night*.35*step(6.,hour)*step(hour,22.);
  }else{float d=min(8.,pv.y>0.?(hs.y+.12-p.y)/(pv.y+1e-4):(p.y+hs.y+.95)/(-pv.y+1e-4)),x=u+pv.x*d;vec3 g=d>7.9?vec3(.3):pv.y>0.?vec3(.42)+vec3(1.2)*step(abs(fract(x/7.5)-.5),.02)*step(abs(d-3.),.7):vec3(.24);float k=step(abs(fract(x/7.5)-.5),.028);g=mix(g,vec3(.5),k*step(1.2,d));float cb=step(d,7.9)*0.;g*=1.-.08*d;
   vec3 lt=g*vec3(1.,.95,.82);g*=.32;float ra=max(ed(p.y+hs.y-.12,.03,fw.y),ed(p.y+hs.y-.35,.02,fw.y));c=mix(c,mix(g,vec3(.35),ra),op);xE+=op*lt*night*.5;xB*=1.-op;}
 }
 c=mix(c,vec3(.88,.91,.95),snow*.22*ns(vec2(u*2.,v*2.))*step(v,.35));xR=mix(xR,xR*.8,wet);xE+=c*lampL(v)*1.1;diffuseColor.rgb=c;`
    });
  }
  // ---------- nápisy: jedno plátno s bílým písmem, barvu podkladu a písma nese vrchol
  atlas() {
    const {bld, D} = this, use = new Map(), add = n => use.has(n) || use.set(n, null); for (const h of this.list) { if (h.nm) add(h.nm); for (const s of bld.shops.get(h.i) || []) add(bld.names[s[3]]); } for (const q of D.fuel) if (q[7] >= 0) add(D.names[q[7]]); for (const q of D.mast) add(D.names[q[3]]);
    const cv = document.createElement('canvas'), W = 2048, R = 48, c = cv.getContext('2d'), f = '700 35px Overpass,system-ui,sans-serif'; c.font = f; let x = 0, y = 0; for (const n of use.keys()) { const w = Math.ceil(c.measureText(n).width) + 16; if (x + w > W) { x = 0; y += R; } use.set(n, [x, y, w]); x += w; } const H = y + R, k = this.mobile ? .5 : 1; cv.width = W * k; cv.height = H * k; c.scale(k, k); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = f; c.textBaseline = 'middle'; for (const [n, [a, b]] of use) c.fillText(n, a + 8, b + R / 2 + 2);
    const t = freeTex(new T.CanvasTexture(cv)); t.format = T.RedFormat; t.anisotropy = 8; this.at = {use, W, H, R};
    this.sm = this.patch(this.std({vertexColors: true}), {k: 'hs', u2: {sMap: {value: t}}, vd: 'attribute vec2 suv;attribute vec4 fgc;varying vec2 vS;varying vec4 vF;', v: 'vS=suv;vF=fgc;', fd: 'uniform sampler2D sMap;varying vec2 vS;varying vec4 vF;', c: 'float m=smoothstep(.3,.62,texture2D(sMap,vS).r);if(vF.a<.5&&m<.4)discard;float op=step(5.,hour)*step(hour,23.);diffuseColor.rgb=mix(diffuseColor.rgb*.8,vF.rgb*.8,vF.a<.5?1.:m);xR=.4;xE=diffuseColor.rgb*(lampL(3.)+night*mix(.06,mix(.25,.95,m),op));'});
  }
  // ---------- věci na střechách: jednotky, ventilátory, pásové světlíky
  roof() {
    const {bld} = this, b = bld.b, U = [], F = [], S = [];
    for (const h of this.list) {
      if (!h.flat || h.kd == K.PARK || h.kd == K.FUEL || bld.deck?.has(h.i)) continue; const i = h.i, n = b.rl[bld.RI[i]], o = bld.RP[i] * 2, cx = b.c[i * 2] / 100, cy = b.c[i * 2 + 1] / 100, q = []; for (let k = 0; k < n; k++) q.push([b.rp[o + k * 2] / 100, b.rp[o + k * 2 + 1] / 100]); let oo = bld.RP[i] + n; const rings = [q]; for (let k = 1; k < b.nr[i]; k++) { const m = b.rl[bld.RI[i] + k], l = []; for (let e = 0; e < m; e++) l.push([b.rp[(oo + e) * 2] / 100, b.rp[(oo + e) * 2 + 1] / 100]); rings.push(l); oo += m; }
      let A = 0; q.forEach((p, k) => { const s = q[(k + 1) % n]; A += p[0] * s[1] - s[0] * p[1]; }); A = Math.abs(A) / 2; if (A < 350) continue;
      const ok = (x, y, r) => { let ins = false, m = 1e9; for (const g of rings) for (let k = 0, j = g.length - 1; k < g.length; j = k++) { const [ax, ay] = g[j], [bx, by] = g[k]; if (ay > y != by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) ins = !ins; const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1e-6), 0, 1); m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return ins && m > r; };
      const M = h.R.reduce((a, r) => r.L > a.L ? r : a), c = M.ux, s = M.uy, a = Math.atan2(s, c), R = rnd(h.s + i), z = h.top - .04, big = h.kd == K.HALL || h.kd == K.STORE, put = []; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [x, y] of q) { const u = x * c + y * s, v = y * c - x * s; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
      // světlíky napříč halou po 12 m
      if ((big || h.kd == K.SHOP) && A > 900 && h.s % 5 < 3 && S.length < 2600) { const g = h.kd == K.SHOP ? 16 : 12, W = v1 - v0, l = Math.min(3, Math.floor((W - 5) / 6)); if (l > 0) for (let u = u0 + g / 2; u < u1 - 3; u += g) for (let k = 0; k < l; k++) { const v = (v0 + v1) / 2 + (k - (l - 1) / 2) * 6, x = u * c - v * s, y = u * s + v * c; if (ok(x, y, 4.2)) { S.push([cx + x, cy + y, a, z]); put.push([x, y, 4]); } } }
      const N = Math.min(this.mobile ? 6 : 18, Math.round(A / (big ? 1500 : h.kd < 2 ? 420 : 500)) + 1); for (let k = 0, m = 0; k < N * 5 && m < N; k++) { const u = u0 + (u1 - u0) * R(), v = v0 + (v1 - v0) * R(), x = u * c - v * s, y = u * s + v * c, sm = R() < (big ? .6 : .35) || A < 700; if (!ok(x, y, sm ? 1.6 : 3.4) || put.some(p => Math.hypot(p[0] - x, p[1] - y) < p[2] + (sm ? .8 : 2.4))) continue; put.push([x, y, sm ? .8 : 2.4]); m++; (sm ? F : U).push([cx + x, cy + y, a + (R() < .5 ? 0 : Math.PI / 2), z, .8 + R() * .5]); }
    }
    const G = 0xb9bdbe, E = 0x6a7073, unit = mergeGeometries([box(3.1, .14, 1.5, 0, .1, 0, E), box(3, 1.25, 1.6, 0, .8, 0, G), box(.03, .9, 1.3, 1.52, .8, 0, 0x3a3e40), box(1.6, .7, .04, -.3, .85, .82, 0x4a4f52), cyl(.5, .1, -.7, 1.47, 0, 0x3a3e40, 14), cyl(.5, .1, .7, 1.47, 0, 0x3a3e40, 14), box(.55, .5, .7, 1.75, .4, 0, G)]), fan = mergeGeometries([box(.62, .32, .62, 0, .16, 0, E), cyl(.24, .3, 0, .45, 0, G, 10), cyl(.4, .1, 0, .62, 0, G, 12)]);
    const sky = mergeGeometries([box(2.5, .34, 5.8, 0, .17, 0, 0x8f9598), box(2.2, .22, 5.7, 0, .42, 0, 0xb7c4c6), box(1.3, .16, 5.7, 0, .6, 0, 0xc3cfd1), ...[-1.9, 0, 1.9].map(z => box(2.3, .1, .08, 0, .56, z, 0x7d8487))]);
    const m = this.patch(this.std({vertexColors: true, roughness: .5}), {k: 'hr', c: 'diffuseColor.rgb=mix(diffuseColor.rgb*(.82+.2*ns(vW.xz*3.)),vec3(.88,.91,.95),snow*.75*smoothstep(.5,.9,normalize(cross(dFdx(vW),dFdy(vW))).y));xR=.5;'}), set = (M, [x, y, a, z, s = 1]) => M.makeRotationY(a).scale(new T.Vector3(s, s, s)).setPosition(x, z, -y), d = this.mobile ? .55 : 1;
    this.world.add(tiled(U, unit, m, this.cells, 1100 * d, set), tiled(F, fan, m, this.cells, 600 * d, set), tiled(S, sky, m, this.cells, 1400 * d, set, false));
  }
  // ---------- prostorové díly jedné buňky
  *near(c) {
    const P = [], N = [], Q = [], sP = [], sN = [], sC = [], sF = [], sU = [], {bld, D, at} = this;
    const GR = [.42, .43, .44], DK = [.05, .052, .055], LG = [.62, .63, .62], CO = [.4, .39, .37];
    // rám stěny: u podél, d ven, h výška nad zemí u stěny
    const frame = (x, y, ux, uy, z) => {
      const w = (u, d, h) => [x + ux * u + uy * d, z + h, -(y + uy * u - ux * d)], n = (a, b, c) => [ux * a + uy * b, c, -(uy * a - ux * b)];
      const quad = (a, b, c, d, nn, col, k) => { for (const p of [a, b, c, a, c, d]) { P.push(...p); N.push(...nn); Q.push(...col, k); } };
      const bx = (u0, u1, d0, d1, h0, h1, col, k = 1) => { quad(w(u0, d1, h0), w(u1, d1, h0), w(u1, d1, h1), w(u0, d1, h1), n(0, 1, 0), col, k); quad(w(u0, d0, h1), w(u0, d1, h1), w(u1, d1, h1), w(u1, d0, h1), n(0, 0, 1), col, k); quad(w(u0, d0, h0), w(u1, d0, h0), w(u1, d1, h0), w(u0, d1, h0), n(0, 0, -1), col, k); quad(w(u0, d0, h0), w(u0, d1, h0), w(u0, d1, h1), w(u0, d0, h1), n(-1, 0, 0), col, k); quad(w(u1, d0, h0), w(u1, d0, h1), w(u1, d1, h1), w(u1, d1, h0), n(1, 0, 0), col, k); if (d0 > .3 || d0 < -.3) quad(w(u1, d0, h0), w(u0, d0, h0), w(u0, d0, h1), w(u1, d0, h1), n(0, -1, 0), col, k); };
      // nápis výšky hh se středem uc; bg null = jen písmena
      const sign = (name, uc, d, h, hh, max, bg, fg, back) => { const s = at.use.get(name); if (!s) return 0; let ww = s[2] / at.R * hh; if (ww > max) { hh *= max / ww; ww = max; } const U0 = s[0] / at.W, U1 = (s[0] + s[2]) / at.W, V1 = 1 - (s[1] + 1) / at.H, V0 = 1 - (s[1] + at.R - 1) / at.H, e = back ? -1 : 1, q = [w(uc - ww / 2 * e, d, h), w(uc + ww / 2 * e, d, h), w(uc + ww / 2 * e, d, h + hh), w(uc - ww / 2 * e, d, h + hh)]; for (const [v, a, b] of [[0, U0, V0], [1, U1, V0], [2, U1, V1], [0, U0, V0], [2, U1, V1], [3, U0, V1]]) { sP.push(...q[v]); sN.push(...n(0, e, 0)); sU.push(a, b); sC.push(...(bg || fg), 1); sF.push(...fg, bg ? 1 : 0); } return [ww, hh]; };
      return {bx, sign, quad, w, n};
    };
    const cols = n => { const b = brand(n); return b ? b.map(soft) : null; };
    for (const h of c.h) {
      const {kd, s, ac, wc} = h, name = h.nm, wl = wc.map(v => v * .7), al = ac.map(v => v * .7), shops = (bld.shops.get(h.i) || []).filter(q => bld.names[q[3]] != name);
      for (const r of h.R) {
        yield; if (r.hid) continue; const z = h.base + r.g, H = h.top - z, L = r.L, F = frame(r.x, r.y, r.ux, r.uy, z), {bx, sign} = F, taken = [];
        // atika nebo okap
        if (h.flat) bx(-.05, L + .05, -.32, .06, H - .1, H + .26, kd == K.STORE || kd == K.SHOP && (r.f == 1 || this.hash(s & 255, 3) < .5) ? al : kd > 3 && kd < 6 ? [.4, .42, .43] : wl.map(v => v * .75), .8); else if (L > 2) { F.quad(F.w(-.3, .45, H - .2), F.w(L + .3, .45, H - .2), F.w(L + .3, -.05, H + .08), F.w(-.3, -.05, H + .08), F.n(0, .5, .86), GR, .8); bx(-.3, L + .3, .45, .57, H - .3, H - .17, GR, .8); }
        if (kd == K.HALL || kd == K.STORE || kd == K.SCHOOL) for (let u = kd == K.SCHOOL ? 7.5 : 12; u < L - 3 && !this.mobile; u += kd == K.SCHOOL ? 15 : 24) bx(u - .06, u + .06, .01, .13, .1, H - .1, h.flat ? wl.map(v => v * .8) : GR, .8);
        // svody, chrlič a reflektory na plné zdi obchodu; pruh v barvě písma u firem se světlým pásem
        if (kd < 2 && h.flat && L > 9) {
          const z0 = r.f == 1 ? Math.min(L * .5 - 1.5, clamp(L * .09, 1.8, 4.2) + Math.max(7, L * .27)) + .6 : 0, n = Math.max(1, Math.round(L / 17)), band = kd == K.SHOP && (r.f == 1 || this.hash(s & 255, 3) < .5), y1 = band ? H - Math.min(1.5, (h.top - h.base) * .24) : H - .1;
          if (band && h.br && h.br[0] > 0xf00000 && (h.br[0] & 255) > 0xe0) bx(0, L, 0, .05, y1 - .02, y1 + .14, soft(h.br[1]).map(v => v * .7), .8);
          if (!this.mobile) for (let k = 0; k <= n; k++) { const v = k ? k == n ? L - .5 : L * k / n : .5; if (Math.abs(v - L / 2) < z0 || r.f == 2 && v < Math.min(L * .6, 20) + .6 || taken.some(([a, b]) => v > a && v < b)) continue; bx(v - .055, v + .055, .02, .13, .05, y1 - .25, wl.map(q => q * .82), .8); bx(v - .16, v + .16, .01, .2, y1 - .5, y1 - .22, wl.map(q => q * .75), .8); if (k < n && L / n > 12) { const q = v + L / n / 2; if (Math.abs(q - L / 2) > z0) { bx(q - .16, q + .16, .02, .2, y1 - .62, y1 - .46, GR, .8); bx(q - .13, q + .13, .05, .19, y1 - .64, y1 - .62, [.7, .7, .68], .4); } } }
        }
        if (r.f == 1) {
          const u = L / 2;
          if (kd < 2 && L > 7) { // vchod: portál přes celou výšku, stříška, vozíky
            const ew = clamp(L * .09, 1.8, 4.2), top = kd ? 4 : Math.max(4.7, Math.min(H + .9, H * 1.25)); const pc = kd ? [.18, .19, .2] : al; for (const e of [-1, 1]) bx(u + e * (ew + .5) - .35, u + e * (ew + .5) + .35, 0, 1.5, 0, top, pc, .8); bx(u - ew - .15, u + ew + .15, 0, 1.5, 3.3, top, pc, .8); bx(u - ew - 1.2, u + ew + 1.2, 1.5, 3.2, 3.15, 3.4, LG, .8); bx(u - ew + .2, u + ew - .2, .3, 1.3, 3.25, 3.31, [.7, .7, .68], .4);
            if (name) { const q = sign(name, u, 1.53, kd ? H * .62 : 3.4 + (top - 3.4 - Math.min(clamp((top - 3.4) * .56, .8, 2.6), (ew * 2 + .7) * at.R / (at.use.get(name)?.[2] || 99))) / 2, clamp((top - 3.4) * .56, .8, 2.6), kd ? 16 : ew * 2 + .7, kd ? [.05, .055, .06] : null, kd ? [.8, .8, .78] : h.br && cols(name)?.[1] || [.85, .85, .82]); if (q && kd == K.SHOP && L > 60) sign(name, L * .16, .06, H - 1.4, 1.2, 14, null, h.br && cols(name)?.[1] || [.85, .85, .82]); taken.push([u - ew - 1, u + ew + 1]); }
            if (kd == K.SHOP && L > 34) { const a = u + ew + 2.4; bx(a, a + 5.4, .3, 2.6, 2.05, 2.13, GR, .8); for (const e of [a, a + 5.32]) bx(e, e + .08, 2.5, 2.58, 0, 2.05, GR, .8); bx(a, a + 5.4, 2.52, 2.55, .25, 1.9, [.36, .42, .43], .6); }
          } else if ((kd == K.CARS || kd == K.FUEL) && name) { const hh = kd == K.CARS ? .85 : .62, bg = cols(name); sign(name, u, .1, kd == K.CARS ? Math.max(H - 1.3, 2) : H - .82, Math.min(hh, H * .2), L * .7, kd == K.CARS ? bg?.[0] || al : null, kd == K.FUEL && h.br && (h.br[0] & 255) > 0xe0 && h.br[0] > 0xf00000 ? [.8, .8, .78] : bg ? bg[1] : [.85, .85, .82]); }
          else if (kd == K.SCHOOL || kd == K.CLINIC || kd == K.OFFICE) { if (L > 9 && !(kd == K.SCHOOL && h.fl < 2 && H > 5.4)) { const sp = kd == K.SCHOOL ? 2.5 : kd == K.CLINIC ? 3 : 2.7, n = Math.max(1, Math.floor(L / sp)), cw = L / n, uc = (Math.floor(n / 2) + .5) * cw, y = Math.min(2.75, H / h.fl - .2); bx(uc - cw / 2 - 1.5, uc + cw / 2 + 1.5, 0, 2.3, y, y + .22, al, .8); bx(uc - cw / 2, uc + cw / 2, .5, 1.8, y - .05, y + .01, [.7, .7, .68], .4); bx(uc - cw / 2 - 1.2, uc + cw / 2 + 1.2, 0, 1.8, -.4, .1, CO); if (name) sign(name, uc, 2.33, y + .24, name.length < 3 ? 1.6 : .55, 11, null, [.12, .13, .15]); } else if (name) sign(name, u, .06, H - 1.3, .7, L * .8, null, [.12, .13, .15]); }
          else if ((kd == K.HALL || kd == K.STORE) && name && name.length > 1) { const bg = cols(name), hh = clamp(H * .13, .6, 1.7); const q = [clamp(L * .28, 2, 26)]; sign(name, Math.min(L / 2, q[0]), .08, H - hh - (kd == K.STORE ? 1.7 : .7), hh, Math.min(L * .8, 22), bg?.[0] || null, bg?.[1] || (wc[0] + wc[1] + wc[2] > .9 ? al.map(v => v * .7) : [.85, .85, .82])); }
        }
        if (r.f == 2 && kd == K.STORE) { const n = Math.max(1, Math.floor((L - 2) / 4.6)), cw = (L - 2) / n; for (let k = 0; k < n; k++) { if (k % 9 == 8) continue; const x = 1 + (k + .5) * cw; for (const e of [-1, 1]) { bx(x + e * 1.6 - .25, x + e * 1.6 + .25, 0, .6, 1.05, 4.35, DK); bx(x + e * 1.1 - .14, x + e * 1.1 + .14, 0, .3, .62, 1.05, DK); } bx(x - 1.85, x + 1.85, 0, .62, 4, 4.55, DK); bx(x - 1.3, x + 1.3, 0, .28, .98, 1.12, [.6, .5, .08], .8); } }
        if (r.f == 2 && kd == K.SHOP && L > 9) { const n = Math.min(2, Math.floor((Math.min(L * .6, 20) - 1) / 5)); for (let k = 0; k < n; k++) { const x = 1 + (k + .5) * 5; bx(x - 1.9, x - 1.45, 0, .5, 1.05, 4.2, DK); bx(x + 1.45, x + 1.9, 0, .5, 1.05, 4.2, DK); bx(x - 1.9, x + 1.9, 0, .52, 4, 4.45, DK); } if (n) { bx(.6, 1 + n * 5 + .2, 0, .35, -.2, 1.05, CO); bx(.4, 1 + n * 5.2, 0, 3.2, 4.7, 4.9, GR, .8); } }
        if ((kd == K.HALL && r.f) && H > 3.6) { const n = Math.max(1, Math.floor(L / 6)), cw = L / n, h2 = this.hash(s & 255, 2), gh = Math.min(4.2, H * .62); for (let k = 0; k < n; k++) if (r.f == 2 ? (k + Math.floor(h2 * 3)) % 3 == 0 : (k + Math.floor(h2 * 4)) % 4 == 0) { const x = (k + .5) * cw, a = Math.min(1.9, cw * .4); if (s % 3 == 0) bx(x - a - .4, x + a + .4, 0, 1.5, gh + .15, gh + .27, GR, .8); bx(x - .22, x + .22, 0, .3, gh + .32, gh + .46, [.7, .7, .68], .4); for (const e of [-1, 1]) bx(x + e * (a + .3) - .08, x + e * (a + .3) + .08, .1, .26, 0, 1.05, [.62, .5, .06], .8); } }
        // skutečné obchody podle mapy, na své stěně a na svém místě
        for (const [, e, t, ni] of shops) { const q = r.E.find(q => q[0] == e); if (!q || kd > 1 && kd != K.HALL && kd != K.CARS && kd != K.OFFICE) continue; const nm = bld.names[ni], hh = kd < 2 ? clamp(H * .15, .7, 1.25) * (h.i == 30680 ? 1.4 : 1) : .7, sz = at.use.get(nm); if (!sz) continue; const ww = Math.min(sz[2] / at.R * hh, 9, L - .4), bg = cols(nm); let u = clamp(q[1] + t, ww / 2 + .2, L - ww / 2 - .2); const hit = v => taken.some(([a, b]) => v - ww / 2 < b + .3 && v + ww / 2 > a - .3); if (hit(u)) { let m = 1e9, f = null; for (const [a, b] of taken) for (const v of [b + .4 + ww / 2, a - .4 - ww / 2]) if (v - ww / 2 > .1 && v + ww / 2 < L - .1 && !hit(v) && Math.abs(v - u) < m) { m = Math.abs(v - u); f = v; } if (f == null) continue; u = f; } taken.push([u - ww / 2, u + ww / 2]);
          const y = H > 4.6 ? Math.max(3.3, Math.min(H - hh - .25, kd == K.SHOP ? 9 : 4.6)) : Math.max(.5, H - hh - .15); const [w2, h2] = sign(nm, u, .13, y, hh, ww, bg?.[0] || (ni % 3 ? [.78, .78, .75] : al), bg?.[1] || (ni % 3 ? [.1, .12, .16] : [.85, .85, .82])); bx(u - w2 / 2 - .04, u + w2 / 2 + .04, 0, .12, y - .04, y + h2 + .04, DK, .8); }
      }
    }
    // čerpací stanice: obruba stříšky s názvem, stojany na ostrůvcích, světla v podhledu
    for (const [x, y, a, L, W, hh, j, ni, isl] of c.f) { yield;
      const nm = ni >= 0 ? D.names[ni] : null, b = nm && cols(nm), bg = b ? b[0] : [.16, .3, .42], fg = b ? b[1] : [.85, .85, .82], ux = Math.cos(a), uy = Math.sin(a), z = this.zat(x, y), top = j < 0 ? z + hh : (bld.b.z[j] + bld.b.eave[j]) / 100, F = frame(x, y, ux, uy, z), H = top - z, {bx} = F;
      const side = (px, py, vx, vy, l) => { const G = frame(px, py, vx, vy, top); G.bx(-.08, l + .08, -.1, .1, -.62, .28, bg.map(v => v * .7), .8); G.bx(-.1, l + .1, -.08, .12, -.7, -.62, LG, .8); if (nm && l > 5) G.sign(nm, l / 2, .12, -.5, .62, l * .5, null, fg); };
      if (j >= 0) for (const r of this.runs(j)) side(r.x, r.y, r.ux, r.uy, r.L); else { const c4 = [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]].map(([u, v]) => [x + ux * u - uy * v, y + uy * u + ux * v]); c4.forEach((p, k) => { const q = c4[(k + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]); side(...p, (q[0] - p[0]) / l, (q[1] - p[1]) / l, l); }); bx(-L / 2, L / 2, -W / 2, W / 2, H - .4, H + .05, LG, .8); }
      for (let u = -L / 2 + 2; u < L / 2 - 1; u += 4.2) for (const e of [-1, 1]) bx(u - .35, u + .35, e * W * .24 - .35, e * W * .24 + .35, H - .47, H - .4, [.8, .8, .78], .4);
      const post = (u, v) => { const px = x + ux * u + uy * v, py = y + uy * u - ux * v, g = this.zat(px, py) - z; bx(u - .15, u + .15, v - .15, v + .15, g - .3, H - .3, LG, .8); };
      if (!isl.length && (j < 0 || !bld.canopy.get(j)?.length)) for (const e of [-1, 1]) post(e * (L / 2 - .9), 0);
      for (const u of isl) { const g = this.zat(x + ux * u, y + uy * u) - z, l = Math.min(W * .3, 3.4); bx(u - .5, u + .5, -l, l, g - .3, g + .16, CO); post(u, 0); for (const v of l > 2.4 ? [-l * .62, l * .62] : [l * .6]) { bx(u - .24, u + .24, v - .48, v + .48, g + .16, g + 1.75, [.7, .71, .7], .8); bx(u - .27, u + .27, v - .5, v + .5, g + 1.62, g + 2.05, bg.map(v => v * .7), .8); bx(u - .25, u + .25, v - .32, v + .32, g + 1.2, g + 1.52, DK, .6); for (const e of [-1, 1]) for (let k = 0; k < 3; k++) bx(u + e * .29 - .045, u + e * .29 + .045, v - .3 + k * .26, v - .2 + k * .26, g + .72, g + 1.08, [[.05, .05, .05], [.05, .22, .09], [.08, .1, .3]][k], .8); } bx(u - .4, u + .4, l - .35, l - .1, g + .16, g + .7, [.62, .5, .06], .8); }
    }
    for (const q of c.x || []) yield extra(q, frame, this.zat, n => at.use.has(n) || brand(n) ? cols(n) : null);
    // stožáry s cedulí
    for (const [x, y, a, ni, hh] of c.m) { const nm = D.names[ni], b = cols(nm) || [[.12, .14, .17], [.85, .85, .82]], z = this.zat(x, y), F = frame(x, y, Math.cos(a + Math.PI / 2), Math.sin(a + Math.PI / 2), z), s = at.use.get(nm), sh = hh > 9 ? 1.9 : 1.15, ww = clamp(s[2] / at.R * sh, sh * 1.5, sh * 3.6), n = b[0].map(v => v * .7); F.bx(-.13 - ww * .3, .13 - ww * .3, -.13, .13, -.3, hh, GR, .8); F.bx(-.13 + ww * .3, .13 + ww * .3, -.13, .13, -.3, hh, GR, .8); F.bx(-ww / 2 - .12, ww / 2 + .12, -.17, .17, hh - sh - .3, hh + .1, n, .8); F.bx(-ww / 2 - .12, ww / 2 + .12, -.31, -.171, hh - sh - .3, hh + .1, n, .8); F.bx(-ww * .45, ww * .45, -.4, .4, -.4, .2, CO); for (const e of [1, -1]) F.sign(nm, 0, e > 0 ? .19 : -.33, hh - sh * .8 - .3, sh * .8, ww * .94, null, b[1], e < 0); }
    yield; const out = [], fin = (p, n, m, f) => { if (!p.length) return; const g = new T.BufferGeometry(), q = pack(new T.Mesh(g, m), p, .005); g.setAttribute('normal', nor4(n)); f(g); freeGeo(g); q.receiveShadow = true; q.castShadow = m == this.dm; out.push(q); }, U8 = (g, k, a) => g.setAttribute(k, new T.BufferAttribute(new Uint8Array(a.map(v => clamp(v * 255 + .5, 0, 255))), 4, true));
    fin(P, N, this.dm, g => U8(g, 'color', Q)); yield; fin(sP, sN, this.sm, g => { U8(g, 'color', sC); U8(g, 'fgc', sF); g.setAttribute('suv', new T.BufferAttribute(new Uint16Array(sU.map(v => Math.round(clamp(v, 0, 1) * 65535))), 2, true)); }); return out;
  }
  hash(s, k) { const f = Math.fround, fr = x => f(x - Math.floor(x)), c = f(45.32); let x = fr(f(s * f(123.34))), y = fr(f(k * f(456.21))); const d = f(f(x * f(x + c)) + f(y * f(y + c))); return fr(f(f(x + d) * f(y + d))); }   // h1(vec2(s, k)) ze shaderu; bez zaokrouhlení na 32 bitů by vyšlo jiné číslo než na kartě
}
// díly buňky vzniknou, až je na dohled, a po čase mimo dohled se uvolní
class Near {
  constructor(o, c, x, z, d) { Object.assign(this, {o, c, x, z, d, m: null, off: 0}); }
  *steps() { const l = yield* this.o.near(this.c); for (const m of l) { m.visible = false; this.o.world.add(m); } this.m = l; }
  show(on) {
    if (this.c.re) { this.c.re = 0; for (const m of this.m || []) { this.o.world.remove(m); m.geometry.dispose(); } this.m = null; }   // přibylo vybavení, díly se postaví znovu
    if (on) { this.off = 0; if (!this.m) whole(this.steps()); for (const m of this.m) m.visible = true; }
    else if (this.m) { for (const m of this.m) m.visible = false; if (++this.off > 900) { for (const m of this.m) { this.o.world.remove(m); m.geometry.dispose(); } this.m = null; } }
  }
}
