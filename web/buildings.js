// Domy: hmota podle ČÚZK, styl a počet podlaží podle OSM/RÚIAN, průčelí kreslí shader (okna mají skutečnou hloubku),
// v blízkosti kamery se přidají římsy, okapy, svody, balkony, markýzy a vývěsní štíty skutečných obchodů.
import * as T from 'three';
import {tiled} from './street.js';
import {FRONTS, SHOP, portal} from './shop.js';
import {freeTex, freeGeo, pack, nor4} from './mem.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;

export const S = {HOUSE: 0, OLD: 1, PANEL: 2, HALL: 3, SHED: 4, MODERN: 5, CHURCH: 6, TOWER: 7, TENEMENT: 8, BRICKS: 9, RETAIL: 10, GLASS: 11};
const PAL = [
  [0xefe6d2, 0xf0ead9, 0xe6cf9b, 0xe3ddd0, 0xe7bd94, 0xd4dbc4, 0xf2f0ea, 0xdcab86, 0xe8d9b0, 0xd2d8dc, 0xe9c58a, 0xc9b79c, 0xf4f1e6, 0xd9c7ae],
  [0xf0dcab, 0xe9c98c, 0xf3e9d4, 0xe2b795, 0xd6dcc4, 0xeed7c4, 0xc9d5de, 0xf4eedd, 0xdfc27e, 0xe0a98c, 0xe8d8c8, 0xcfd8cc],
  [0xf0ece2, 0xe9e4d6, 0xf1e6c8, 0xeadcc8, 0xe4e8e4, 0xeeeeea],
  [0xbfc3c4, 0xa9b1b6, 0xd4d2c8, 0xc7bca6, 0x9fa9a3, 0x8f9aa3, 0xdcdcd8], [0xc9bda6, 0xb3a893, 0xd6cfbf, 0xa5998a, 0xc4c0b8, 0x9b8468], [0xe2ded4, 0xcfd3d4, 0xe9e4d6, 0xd4cabb, 0xc9d1d6, 0xf0efea], [0xf2e9d2, 0xeee0bd], [0xd9d0bd],
  [0xe6d5ab, 0xdfc08c, 0xeee3cc, 0xd9b08c, 0xcbd2b9, 0xe3cdb8, 0xc3cbd0, 0xe9dfc6, 0xcfae80, 0xd0a58a, 0xb9b3a4, 0xd8cfc0],
  [0xe9dfc8, 0xe6cfa0, 0xdfd9cc, 0xe5bf98, 0xd2dac8, 0xeeeae0, 0xd9ccb4], [0xe4e4e0, 0xd2d5d6, 0xc4c9cb, 0xf0f0ec], [0x8b979e, 0xa7b2b8, 0x6f7c84]];
const RPAL = [0xb4532f, 0xa54a2c, 0xc0633a, 0x8f4a35, 0x9c5a40, 0xb0603f], RDK = [0x5c5a5a, 0x6b5148, 0x4c4e52];
const HS = {}, calm = (c, m, lo = .24) => { c.getHSL(HS, T.SRGBColorSpace); const warm = HS.h < .11 || HS.h > .97; c.setHSL(HS.h, Math.min(HS.s, warm ? m : m * .6), clamp(HS.l, lo, .86), T.SRGBColorSpace); };
// výška přízemí a podlaží: stejný výpočet má i shader
const ground = (st, fl, H) => (st == 1 || st == 8) && fl > 1 ? Math.min(4.3, H / fl * 1.2) : H / fl;
// střešní krytina: p.x podél okapu, p.y po spádu nahoru (m); vrací odstín a jas, výšku hB a drsnost
const ROOFING = `vec4 roofing(vec2 p,float mt,float sd,vec2 fw,out float hB,inout float ro){hB=0.;float f=max(fw.x,fw.y),nr=smoothstep(.16,.03,f),md=smoothstep(.5,.1,f);vec3 t=vec3(1.);float l=1.;
 float big=ns(p*.16+sd)*.6+ns(p*.6+sd*3.)*.4;
 if(mt<.5){
  if(h1(vec2(sd,5.))<.55){ // bobrovky: zaoblené konce, řady posunuté o půl tašky
   vec2 q=vec2(p.x/.18,p.y/.155);float r=floor(q.y),g=q.y-r,x=q.x+.5*mod(r,2.),fx=fract(x)-.5,e=.42*fx*fx*4.;vec2 id=vec2(floor(x),r);if(g<e){r-=1.;x=q.x+.5*mod(r,2.);fx=fract(x)-.5;id=vec2(floor(x),r);g+=1.;}
   float a=h1(id+sd),n=smoothstep(.07,.012,f);float s=smoothstep(.47,.5,abs(fx))+smoothstep(.0,.2,g-.86-.0)*.55;l=mix(1.,(1.-.42*min(s,1.))*1.07,n);l*=1.+(a-.5)*.34*nr;t=mix(vec3(1.),mix(vec3(1.08,.97,.9),vec3(.9,.98,1.06),h1(id+7.+sd)),.6*nr);l*=1.-.3*step(.975,a)*nr;hB=(1.-clamp(g,0.,1.4)*.7)*.016*n;l*=1.-.1*smoothstep(.3,.5,abs(fract(p.y/.62)-.5))*(1.-n)*md;
  }else{ // vlnité tašky
   float r=floor(p.y/.34),g=fract(p.y/.34),x=p.x/.215,fx=fract(x);vec2 id=vec2(floor(x),r);float a=h1(id+sd),n=smoothstep(.11,.02,f),w=.5+.5*sin(fx*6.2832);
   l=mix(1.,.74+.38*w,n)*(1.-.45*smoothstep(.9,.99,g)*n);l*=1.+(a-.5)*.26*nr;t=mix(vec3(1.),mix(vec3(1.07,.98,.92),vec3(.92,.98,1.05),h1(id+7.+sd)),.5*nr);hB=(w*.03+(1.-g)*.014)*n;l*=1.-.1*smoothstep(.25,.5,abs(fract(p.x/.43)-.5))*(1.-n)*md;}
  l*=.84+.32*big;ro=.86;
 }else if(mt<1.5){ // falcovaný plech
  float x=p.x/.56,s=abs(fract(x)-.5)*.56,id=floor(x),k=1.-smoothstep(.012+fw.x*.6,.0,.28-s)*min(1.,.03/fw.x)*.45;l=k*(.93+.14*h1(vec2(id,sd)));float j=abs(fract((p.y+h1(vec2(id,sd+2.))*2.)/2.4)-.5)*2.4;l*=1.-.25*smoothstep(.01+fw.y,.0,1.2-j)*min(1.,.02/fw.y);
  l*=1.-.2*smoothstep(.45,.9,ns(vec2(p.x*3.+sd,p.y*.3)));l*=.9+.2*big;t=mix(vec3(1.),vec3(1.12,.92,.78),smoothstep(.66,.85,ns(p*1.3+sd)*.6+ns(p*5.)*.4)*.5);hB=smoothstep(.018,.008,.28-s)*.022*smoothstep(.05,.01,f);ro=.48;
 }else if(mt<2.5){ // šindel a eternit
  float r=floor(p.y/.19),x=p.x/.31+.5*mod(r,2.)+.1*h1(vec2(r,sd)),g=fract(p.y/.19);vec2 id=vec2(floor(x),r);float a=h1(id+sd);l=1.+(a-.5)*.3*nr;l*=1.-(.35*smoothstep(.86,.98,g)+.25*smoothstep(.47,.5,abs(fract(x)-.5)))*smoothstep(.08,.015,f);l*=.86+.28*big;hB=(1.-g)*.007*smoothstep(.06,.015,f);ro=.9;
 }else if(mt<4.5){ // lepenka v pásech, světlá fólie
  bool w=mt>3.5;float d=w?2.:1.,x=p.x/d,s=(.5-abs(fract(x)-.5))*d,id=floor(x),y=(p.y+h1(vec2(id,sd))*8.)/(w?18.:7.5),e=(.5-abs(fract(y)-.5))*(w?18.:7.5),sm=max(smoothstep(.05+fw.x,.02,s)*min(1.,.09/fw.x),smoothstep(.05+fw.y,.02,e)*min(1.,.09/fw.y));l=1.-(w?.1:.24)*sm;l*=1.+(h1(vec2(id,floor(y))+sd)-.5)*(w?.05:.16);
  float pd=smoothstep(.55,.75,ns(p*.23+sd*2.));l*=1.-(w?.16:.12)*pd;l*=.88+.24*big;l*=1.-.22*step(.93,h1(floor(p/vec2(1.7,2.3))+sd))*(w?0.:1.);l*=1.+(ns(p*37.)-.5)*.2*smoothstep(.04,.01,f);hB=sm*.004*smoothstep(.06,.02,f);ro=w?.6:.88;
 }else{l=(.8+.4*mix(.5,h1(floor(p/.035)),smoothstep(.04,.012,f)))*(.86+.28*big);hB=h1(floor(p/.035))*.012*smoothstep(.02,.006,f);ro=.95;}
 return vec4(t,l);}`;
const SP = [3.1, 2.5, 3, 6, 3.1, 2.6, 5.5, 3.1, 2.7, 3, 5, 1.6];

export class Buildings {
  // own: domy, které celé staví square.js; arc: domy s podloubím, jejichž průčelí (hrana e) staví square.js a boční stěny jsou u chodby seříznuté do výšky hc; bare: domy se střechou ze square.js
  constructor({B, D, C, roofs, cells, bounds, zat, patch, std, tiles, world, U, arcade, mobile}) {
    Object.assign(this, {roofs, zat, patch, std, world, U, cells, mobile}); const b = this.b = {...B}, N = this.N = b.st.length; this.own = new Set(); this.arc = new Map(); this.bare = new Set(); b.we = D.we; b.st = D.st; b.fl = D.lv; b.fc = D.fc; this.canopy = new Map(C.canopies); for (const i of this.canopy.keys()) b.base[i] = b.eave[i] - 40;
    [this.X0, this.X1, this.Y0, this.Y1] = bounds; this.shops = new Map(); this.names = C.names; for (const s of C.shops) (this.shops.get(s[0]) || this.shops.set(s[0], []).get(s[0])).push(s);
    this.tiles = tiles; this.RP = new Uint32Array(N); this.RI = new Uint32Array(N); this.VI = new Uint32Array(N); this.FI = new Uint32Array(N); this.nW = new Uint32Array(N); this.near = new Map(); let ri = 0, rp = 0, vi = 0, fi = 0;
    for (let i = 0; i < N; i++) {
      this.RI[i] = ri; this.RP[i] = rp; this.VI[i] = vi; this.FI[i] = fi; let e = 0; for (let k = 0; k < b.nr[i]; k++) e += b.rl[ri++]; rp += e; this.nW[i] = e;
      // vysoké paneláky mají rovnou střechu, i když měření výšek ukázalo hrboly (strojovny výtahů)
      if ((b.st[i] & 15) == 2 && b.fl[i] > 4) { b.st[i] |= 16; for (let k = 0; k < b.nv[i]; k++) b.rv[(vi + k) * 3 + 2] = 0; }
      vi += b.nv[i]; fi += b.nf[i] + b.ng[i];
      const k = this.key(b.c[i * 2] / 100, b.c[i * 2 + 1] / 100); (this.near.get(k) || this.near.set(k, []).get(k)).push(i);
    }
    this.colW = new Uint8Array(N * 3); this.colR = new Uint8Array(N * 3); this.chim = []; this.shopV = new Map();
  }
  key(x, y) { return Math.floor((x + 6000) / 100) * 256 + Math.floor((y + 6000) / 100); }
  style(i) { return this.b.st[i] & 15; }
  // předstupující část uličního průčelí starších domů: arkýř v patrech, nebo mělký rizalit přes celou výšku
  // [hrana, první osa, za poslední osou, předsazení, dolní a horní hrana od paty zdi]; okna na ní kreslí tentýž shader
  bump(i) {
    const c = this.bp ??= new Map(); if (c.has(i)) return c.get(i); c.set(i, null); const b = this.b, st = b.st[i] & 15, s8 = b.seed[i] & 255, fl = clamp(b.fl[i] || 1, 1, 60), H = (b.eave[i] - b.base[i]) / 100;
    if (st != 1 && st != 8 || fl < 3 || H < 8 || this.own.has(i) || this.arc.has(i) || this.canopy.has(i)) return null; const n = b.rl[this.RI[i]], o = this.RP[i], g0 = ground(st, fl, H), fh = (H - g0) / (fl - 1); let best = null, bl = 8.5;
    for (let e = 0; e < n; e++) {
      const s = o + e, t = o + (e + 1) % n; if ((b.we[s] & 3) != 2) continue; const L = Math.hypot(b.rp[t * 2] - b.rp[s * 2], b.rp[t * 2 + 1] - b.rp[s * 2 + 1]) / 100; if (L < bl || L > 40) continue;
      const m = Math.floor(L / SP[st]), shop = this.shops.get(i)?.some(q => q[1] == e);
      if (m >= 3 && (st == 8 ? s8 % 4 == 3 : s8 % 9 == 4)) best = [e, m >> 1, (m >> 1) + 1, .7, g0 + .12, g0 + (fl > 3 ? fl - 2 : fl - 1) * fh - (fl > 3 ? 0 : 1)]; else if (m >= 5 && !shop && s8 % 4 % 2 == 0) { const w = m % 2 ? (m > 6 ? 3 : 1) : 2, a = (m - w) / 2; best = [e, a, a + w, .16, 0, H]; } else continue;
      bl = L;
    }
    c.set(i, best); return best;
  }
  async build(progress) {
    const {b, N, X0, X1, Y0, Y1} = this, TW = (X1 - X0) / 16, TH = (Y1 - Y0) / 16, W = 16, grid = new Map(), col = new T.Color(); let tn = 0;
    for (let i = 0; i < N; i++) { if (this.own.has(i)) continue; const t = clamp((b.c[i * 2] / 100 - X0) / TW | 0, 0, 15) + W * clamp((b.c[i * 2 + 1] / 100 - Y0) / TH | 0, 0, 15); (grid.get(t) || grid.set(t, []).get(t)).push(i); }
    for (const t of this.tiles) t.mat = this.material(t.u);
    for (const [tk, ids] of grid) {
      let nv = 0, ni = 0; for (const i of ids) { const r = (b.nf[i] + b.ng[i]) * 3; if (this.arc.has(i)) { nv += 8; ni += 12; } nv += this.nW[i] * 4 + r; ni += this.nW[i] * 6 + r; if (this.canopy.has(i)) { nv += r; ni += r; } if (this.bump(i)) { nv += 20; ni += 30; } }
      const P = new Float32Array(nv * 3), NR = new Int8Array(nv * 4), CL = new Uint8Array(nv * 4), UV = new Int16Array(nv * 4), A = new Uint8Array(nv * 4), IX = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, q = 0;
      const open = [], put = (x, y, z, nx, ny, nz, u, w, l, h, c, a, f) => { P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z; NR[v * 4] = nx * 127; NR[v * 4 + 1] = ny * 127; NR[v * 4 + 2] = nz * 127; CL.set(c, v * 4); UV[v * 4] = Math.round(u * 64); UV[v * 4 + 1] = Math.round(w * 64); UV[v * 4 + 2] = Math.round(l * 64); UV[v * 4 + 3] = Math.round(h * 64); A.set(a, v * 4); A[v * 4 + 3] = f; v++; };
      for (const i of ids) {
        const cx = b.c[i * 2] / 100, cy = b.c[i * 2 + 1] / 100, z = b.z[i] / 100, base = z + b.base[i] / 100, top = z + b.eave[i] / 100, st = b.st[i] & 15, flat = b.st[i] & 16, sd = b.seed[i], H = top - base;
        const th = Math.hypot(cx + 62, cy + 44) < 27 && st == 1, mon = Math.hypot(cx - 117, cy - 86) < 14;   // radnice, Černá věž
        const pal = PAL[st]; col.setHex(b.fc[i] ? b.fc[i] & 0xffffff : pal[sd % pal.length]); if (th) col.setHex(0xa9c3da); if (mon && !b.fc[i]) col.setHex(0xb9ae9a); calm(col, .5, st == 7 || st == 11 || mon ? .24 : .62); const wc = [col.r * 255, col.g * 255, col.b * 255, 255]; this.colW.set(wc.slice(0, 3), i * 3);
        let rc = b.rc[i] ? b.rc[i] & 0xffffff : flat && st != 1 ? [0x77756f, 0x66676a, 0x8b8880][sd % 3] : ((st == 0 || st == 9) && sd % 7 == 0 ? RDK[sd % 3] : RPAL[(sd >> 3) % 6]); if (st == 6 || st == 7 && !flat || mon) rc = b.rc[i] ? rc : (mon ? 0x9c4a30 : (H < 3 || b.eave[i] > 3000 ? 0x4d6b5e : 0x9a4e34)); const R4 = this.roofs.subarray(i * 4, i * 4 + 4), rk = R4[0] + R4[1] ? !flat && R4[3] > 2 ? 1 : R4[3] : flat ? 3 : 0;
        if (R4[0] + R4[1] && !(st == 1 && this.bare.has(i))) { col.setRGB(R4[0] / 255, R4[1] / 255, R4[2] / 255, T.SRGBColorSpace); for (const k of ['r', 'g', 'b']) col[k] = Math.min(.62, col[k]); } else calm(col.setHex(rc), .44); const rcc = [col.r * 255, col.g * 255, col.b * 255, rk]; this.colR.set(rcc.slice(0, 3), i * 3);
        const a = [mon || st == 7 ? 7 : st, sd & 255, clamp(b.fl[i] || 1, 1, 60)], sh = this.shops.get(i); let o = this.RP[i], e0 = o; const arc = this.arc.get(i);
        for (let k = 0; k < b.nr[i]; k++) {
          const n = b.rl[this.RI[i] + k];
          for (let e = 0; e < n; e++) {
            const s = o + e, t = o + (e + 1) % n, ax = cx + b.rp[s * 2] / 100, ay = cy + b.rp[s * 2 + 1] / 100, bx = cx + b.rp[t * 2] / 100, by = cy + b.rp[t * 2 + 1] / 100, L = Math.hypot(bx - ax, by - ay), nx = (by - ay) / (L || 1), nz = (bx - ax) / (L || 1);
            const mx = (ax + bx) / 2 - 16, my = (ay + by) / 2 + 22, dd = Math.hypot(mx, my), we = b.we[s];
            const f = st == 1 && dd < 98 && (mx * nx - my * nz) / dd < -.6 && H > 6 ? 2 : this.canopy.has(i) || we & 1 ? 5 : sh && sh.some(q => q[1] == s - e0) ? 6 : we & 2 ? 3 : 0;
            if (arc && !k && e == arc.e) continue; const wall = (u0, u1, h0) => { const s = v, x = u => ax + (bx - ax) * u / L, y = u => -(ay + (by - ay) * u / L); for (const [u, h] of [[u0, h0], [u1, h0], [u1, H], [u0, H]]) put(x(u), base + h, y(u), nx, 0, nz, u, h, L, H, wc, a, f); IX.set([s, s + 1, s + 2, s, s + 2, s + 3], q); q += 6; };
            if (arc && !k && L > 4) { const D = 3.7; if (e == (arc.e + 1) % n) { wall(0, D, arc.hc); wall(D, L, 0); continue; } if (e == (arc.e - 1 + n) % n) { wall(0, L - D, 0); wall(L - D, L, arc.hc); continue; } }
            const s0 = v; if (f == 6) open.push([i, s - e0, v]); put(ax, base, -ay, nx, 0, nz, 0, 0, L, H, wc, a, f); put(bx, base, -by, nx, 0, nz, L, 0, L, H, wc, a, f); put(bx, top, -by, nx, 0, nz, L, H, L, H, wc, a, f); put(ax, top, -ay, nx, 0, nz, 0, H, L, H, wc, a, f); IX.set([s0, s0 + 1, s0 + 2, s0, s0 + 2, s0 + 3], q); q += 6;
          }
          o += n;
        }
        const bp = this.bump(i); if (bp) {
          const [e, qa, qb, d, h0, h1] = bp, s = this.RP[i] + e, t = this.RP[i] + (e + 1) % b.rl[this.RI[i]], ax = cx + b.rp[s * 2] / 100, ay = cy + b.rp[s * 2 + 1] / 100, bx = cx + b.rp[t * 2] / 100, by = cy + b.rp[t * 2 + 1] / 100, L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, cw = L / Math.floor(L / SP[st]), in_ = h0 ? .12 : 0, u0 = qa * cw + in_, u1 = qb * cw - in_;
          const side = (n, f, ...c) => { const s = v; for (const [u, g, h] of c) put(ax + ux * u + uy * g, base + h, -(ay + uy * u - ux * g), ...n, f == 4 ? g : u, h, L, H, wc, a, f); IX.set([s, s + 1, s + 2, s, s + 2, s + 3], q); q += 6; };
          side([uy, 0, ux], h0 ? 0 : 3, [u0, d, h0], [u1, d, h0], [u1, d, h1], [u0, d, h1]); side([-ux, 0, uy], 4, [u0, 0, h0], [u0, d, h0], [u0, d, h1], [u0, 0, h1]); side([ux, 0, -uy], 4, [u1, d, h0], [u1, 0, h0], [u1, 0, h1], [u1, d, h1]);
          side([0, 1, 0], 4, [u0, 0, h1], [u0, d, h1], [u1, d, h1], [u1, 0, h1]); side([0, -1, 0], 4, [u0, 0, h0], [u1, 0, h0], [u1, d, h0], [u0, d, h0]);
        }
        if (st == 2 && flat && b.fl[i] > 4) this.chim.push([cx, cy, 1.9, top - .1, top + 2.5, [176, 174, 166]]);   // strojovna výtahu
        if (this.bare.has(i)) continue; const F = this.FI[i], V = this.VI[i], nf = b.nf[i];
        if (!flat && (st < 2 || st == 8 || st == 9) && Math.hypot(cx, cy) < 3200 && b.nv[i] >= 6) {
          let mx = 0, at = null; for (let k = 0; k < b.nv[i]; k++) { const w = (V + k) * 3; if (b.rv[w + 2] > mx) { mx = b.rv[w + 2]; at = w; } }
          if (at !== null && mx > 120) {
            const m = b.nv[i] == 6 && b.rv[(V + 4) * 3 + 2] == b.rv[(V + 5) * 3 + 2];
            for (let k = 0; k < (m && (st == 1 || st == 8) ? 2 : 1); k++) {
              const f = (k ? .7 : .22) + (sd % 5) * .06, qx = cx + (m ? lerp(b.rv[(V + 4) * 3], b.rv[(V + 5) * 3], f) : b.rv[at]) / 100, qy = cy + (m ? lerp(b.rv[(V + 4) * 3 + 1], b.rv[(V + 5) * 3 + 1], f) : b.rv[at + 1]) / 100, r = .34 + (sd % 3) * .08;
              this.chim.push([qx, qy, r, top + mx / 100 - .9, top + mx / 100 + .75 + (sd % 4) * .12, sd % 3 ? [150, 88, 64] : [190, 182, 168]]);
            }
          }
        }
        for (let f = 0; f < nf + b.ng[i]; f++) {
          const g = []; for (let k = 0; k < 3; k++) { const w = (V + b.ri[(F + f) * 3 + k]) * 3; g.push([cx + b.rv[w] / 100, top + b.rv[w + 2] / 100, -(cy + b.rv[w + 1] / 100)]); }
          const [p, r, s] = g, ux = r[0] - p[0], uy = r[1] - p[1], uz = r[2] - p[2], wx = s[0] - p[0], wy = s[1] - p[1], wz = s[2] - p[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
          const roof = f < nf, h = Math.hypot(nx, nz); let tx = 1, tz = 0; if (h > .02) { tx = nz / h; tz = -nx / h; } const by = h, bx = -nx * ny / (h || 1), bz = -nz * ny / (h || 1);
          for (const w of g) { const u = (w[0] - cx) * tx + (w[2] + cy) * tz, vv = h > .02 ? (w[0] - cx) * bx + (w[1] - top) * by + (w[2] + cy) * bz : w[2] + cy; if (roof) put(...w, nx, ny, nz, h > .02 ? u : w[0] - cx, vv, flat ? 1 : 0, w[1] - z, rcc, a, 1); else put(...w, nx, ny, nz, (w[0] - cx) * tx + (w[2] + cy) * tz, w[1] - top, 0, H, wc, a, 4); IX[q++] = v - 1; }
          if (this.canopy.has(i)) for (const w of [g[0], g[2], g[1]]) { put(w[0], w[1] - .38, w[2], -nx, -ny, -nz, 0, 0, 0, H, wc, a, 5); IX[q++] = v - 1; }
        }
      }
      const g = new T.BufferGeometry(), m = pack(new T.Mesh(g, this.tiles[tk].mat), P, .01); g.setAttribute('normal', new T.BufferAttribute(NR, 4, true)); g.setAttribute('color', new T.BufferAttribute(CL, 4, true)); g.setAttribute('buv', new T.BufferAttribute(UV, 4)); g.setAttribute('inf', new T.BufferAttribute(A, 4)); g.setIndex(new T.BufferAttribute(IX, 1));
      freeGeo(g, ['inf']); m.castShadow = m.receiveShadow = true; this.world.add(m); for (const q of open) this.shopV.set(q[0] + '|' + q[1], [g.attributes.inf, q[2]]); if (++tn % 30 == 0) await progress(tn / grid.size);
    }
    this.chimneys(); this.detailInit(); const po = []; for (const [i, q] of this.canopy) if (!this.own.has(i)) for (let k = 0; k < q.length; k += 2) po.push([q[k], q[k + 1], b.eave[i] / 100 - .2, b.z[i] / 100]);
    this.world.add(tiled(po, new T.CylinderGeometry(.12, .12, 1, 8).translate(0, .5, 0), this.std({color: 0x6d7674, roughness: .6}), this.cells, 900, (m, [x, y, h, z]) => m.makeScale(1, h + .3, 1).setPosition(x, z - .3, -y)));
  }
  // výloha: 6 neznámá doba, 7 otevřeno, 8 zavřeno
  setShop(i, e, f) { const q = this.shopV.get(i + '|' + e); if (!q || q[0].array[q[1] * 4 + 3] == f) return; for (let k = 0; k < 4; k++) q[0].array[(q[1] + k) * 4 + 3] = f; q[0].needsUpdate = true; }
  chimneys() {
    const g = new T.BoxGeometry(1, 1, 1), m = new T.InstancedMesh(g, this.patch(this.std({}), {k: 'ch', c: `diffuseColor.rgb*=.8+.35*ns(vW.xy*3.+vW.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85),snow*.35);xE=diffuseColor.rgb*lampL(9.);`}), this.chim.length * 2), M = new T.Matrix4(), c = new T.Color();
    this.chim.forEach(([x, y, r, a, b, k], i) => { M.makeScale(r * 2, b - a, r * 1.5).setPosition(x, (a + b) / 2, -y); m.setMatrixAt(i * 2, M); m.setColorAt(i * 2, c.setRGB(k[0] / 255, k[1] / 255, k[2] / 255, T.SRGBColorSpace)); M.makeScale(r * 2.35, .12, r * 1.85).setPosition(x, b - .06, -y); m.setMatrixAt(i * 2 + 1, M); m.setColorAt(i * 2 + 1, c.setRGB(.5, .48, .45, T.SRGBColorSpace)); });
    m.castShadow = true; m.frustumCulled = false; this.world.add(m);
  }

  material(u) {
    return this.patch(this.std({vertexColors: true}), {
      k: 'bd', b: 1, u, vd: 'attribute vec4 buv;attribute vec4 inf;varying vec4 vB;flat varying vec4 vI;varying vec3 vG;', v: 'vB=buv*.015625;vI=inf;vG=normal;',
      fd: `varying vec4 vB;flat varying vec4 vI;varying vec3 vG;vec3 xN;const vec3 FR[8]=vec3[8](${FRONTS.map(c => `vec3(${c.map(v => v.toFixed(3))})`)});${SHOP}
${ROOFING}
       float bx(vec2 p,vec2 c,vec2 h,vec2 w){vec2 d=smoothstep(h+w,h-w,abs(p-c));return d.x*d.y;}
       float ln(float x,float w,float f){return smoothstep(w+f,w-f*.3,abs(x))*min(1.,w*2.5/f);}
       // pokoj za sklem: průsečík pohledu s kvádrem místnosti; vrací barvu stěny, stropu nebo zadní stěny
       vec3 room(vec2 q,vec2 pv,vec4 b,float dp,float r){vec2 e=vec2(pv.x>0.?b.y:b.x,pv.y>0.?b.w:b.z);vec2 k=(e-q)/(pv+vec2(1e-5));float d=min(dp,min(k.x,k.y));vec2 h=q+pv*d;
        vec3 w=mix(vec3(.62,.56,.47),mix(vec3(.5,.56,.55),vec3(.66,.6,.55),h1(vec2(r,2.))),h1(vec2(r,7.)));
        if(d==k.y)w=pv.y>0.?vec3(.8):vec3(.3,.21,.14);else if(d==dp){float f=step(h.y,b.z+.9+.9*h1(vec2(floor(h.x*1.1),r)))*step(.35,h1(vec2(floor(h.x*1.1),r+3.)));w=mix(w,w*vec3(.42,.34,.3),f);}
        return w*(1.-.5*d/dp);}`,
      n: 'normal=normalize(normal+xN);',
      c: `
 float st=vI.x,sd=vI.y;vec3 c=diffuseColor.rgb;vec2 fw=fwidth(vB.xy)+1e-4;xN=vec3(0.);
 if(vI.w==1.){
  // krytina: barvu má dům z leteckého snímku (roofs.bin), tašky, plech a lepenku kreslí shader
  float mt=floor(vColor.a*255.+.5);vec3 fn=normalize(cross(dFdx(vW),dFdy(vW)));if(mt>2.5&&abs(fn.y)<.35)mt=1.;xR=.93;vec4 rf=roofing(vB.xy,mt,sd,fw,xB,xR);c=rf.rgb*c*rf.w;
  if(mt>2.5){vec3 o=orto(vW);c*=mix(1.,clamp(dot(o,vec3(.3,.55,.15))/max(.02,dot(diffuseColor.rgb,vec3(.3,.55,.15))),.6,1.4),.3);}
  else if(mt!=1.){float ms=smoothstep(.5,.78,ns(vB.xy*.55+sd)*.6+ns(vB.xy*2.7)*.4-vG.z*.12)*h1(vec2(sd,17.));c=mix(c,vec3(.075,.085,.04),ms*.32);}
  xR=mix(xR,mt==1.?.25:.4,wet);
  c*=mix(1.,.75,wet);c=mix(c,vec3(.88,.91,.95),snow*(vB.z<.5?.86:.95));xE=c*lampL(vB.w)*.5;
 }else{
  float H=vB.w,L=vB.z,v=vB.y,fl=max(1.,vI.z),far=smoothstep(.06,.25,fw.x);bool gab=vI.w==4.,front=vI.w>1.5&&vI.w!=4.&&vI.w!=5.,shop=vI.w>5.5,shut=vI.w>7.5,opn=vI.w>6.5&&vI.w<7.5;
  bool orn=st==1.||st==8.;float g0=orn&&fl>1.5?min(4.3,H/fl*1.2):H/fl,fh=fl>1.5?(H-g0)/(fl-1.):H;
  vec3 V=normalize(vW-cameraPosition),Tn=vec3(vG.z,0.,-vG.x);vec2 pv=vec2(dot(V,Tn),V.y)/max(.09,-dot(V,vG));
  {float mx=max(c.r,max(c.g,c.b)),sa=(mx-min(c.r,min(c.g,c.b)))/max(mx,.01);c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.55,.15))),c,mix(1.25,.78,smoothstep(.2,.75,sa))));}vec3 trim=mix(vec3(.74,.72,.67),c*.98,step(.55,h1(vec2(sd,4.))));vec3 base=c;
  // omítka, zašlé soklové pásmo, stékání pod římsou
  c*=.62+.12*ns(vB.xy*.33+sd);
  if(st!=3.&&st!=10.&&st!=11.){c*=mix(1.,clamp(dot(texture2D(tPla,vec2(vB.x+sd*.37,v)*.31).rgb,vec3(.333))/.62,.6,1.25),.9*(1.-smoothstep(.01,.12,max(fw.x,fw.y))));xB=dot(texture2D(tPla,vec2(vB.x+sd*.37,v)*.31).rgb,vec3(.333))*.012*(1.-smoothstep(.006,.05,max(fw.x,fw.y)));}
  // stáří: šmouhy od deště a oprýskaná omítka u části starších domů
  float wn=h1(vec2(sd,31.)),dry=ns(vec2(vB.x*2.9+sd*3.,v*.5))*smoothstep(.3,.8,ns(vB.xy*.21+sd*5.));c*=1.-.1*wn*smoothstep(.4,.9,dry);
  if(wn>.86&&(st==1.||st==8.)&&fw.x<.2&&length(vW.xz-vec2(16.,22.))>150.){float pe=smoothstep(.015,.0,.62+.12*v/max(H,1.)-ns(vec2(vB.x*.55+sd,v*.6))*.7-ns(vec2(vB.x*2.3,v*2.3+sd))*.3);vec3 br=vec3(.42,.27,.2)*(.75+.4*h1(floor(vec2(vB.x*3.6+.5*mod(floor(v*12.),2.),v*12.))));c=mix(c,mix(br,vec3(.5,.46,.4),.35),pe*.5*(1.-smoothstep(.08,.2,fw.x)));xB-=pe*.012;}
  if(!gab){c*=1.-.16*smoothstep(H-1.4,H,v)*ns(vec2(vB.x*3.+sd,v*.3));c*=mix(.78,1.,smoothstep(0.,1.1,v+ns(vW.xz)*.5));}
  // sokl
  if(!gab&&st!=3.&&st!=4.&&st!=11.){float pl=st==0.?.5:.75;float s=smoothstep(pl+fw.y,pl-fw.y,v);c=mix(c,mix(vec3(.52,.5,.47),c*.6,step(.5,h1(vec2(sd,9.))))*(.85+.25*ns(vW.xz*6.+v*7.)),s*.85);}
  float sp=st==1.?2.5:st==2.?3.:st==3.?6.:st==5.?2.6:st==6.?5.5:st==8.?2.7:st==9.?3.:st==10.?5.:st==11.?1.6:3.1;
  bool has=L>2.3&&st!=4.&&!gab&&vI.w!=5.;
  if(st==3.||st==10.){float w=abs(fract(vB.x*2.6)-.5);c*=mix(.86+.2*smoothstep(.16,.3,w),.96,smoothstep(.05,.2,fw.x));}
  if(st==11.){c=mix(c,vec3(.2,.24,.27),.6);}
  if(has){
   float n=max(1.,floor(L/sp)),cw=L/n,ci=floor(vB.x/cw),row=v<g0?0.:min(fl-1.,1.+floor((v-g0)/fh)),y0=row<.5?0.:g0+(row-1.)*fh,rh=row<.5?g0:fh;if(st==6.){row=0.;y0=0.;rh=H;}
   vec2 p=vec2(vB.x-(ci+.5)*cw,v-y0);float rn=h1(vec2(ci+sd*1.7,row*3.1+sd)),dp=.13;int si=int(sd+.5),ii=int(ci+.5);
   vec2 h=vec2(.52,.78),ce=vec2(0.,rh*.55);float mull=1.,trans=1.;vec3 frm=h1(vec2(sd,1.))<.62?vec3(.86):h1(vec2(sd,1.))<.82?vec3(.3,.17,.09):vec3(.17,.18,.19);bool skip=false;
   if(st==0.){h=vec2(.68,.66);skip=rn<.12&&row>.5;trans=0.;mull=rn>.6?0.:1.;}
   if(st==1.){h=vec2(.5,.8);dp=.2;}
   if(st==8.){h=vec2(.52,.95);dp=.2;}
   if(st==9.){h=vec2(.78,.72);trans=0.;}
   if(st==2.){h=vec2(.95,.7);trans=0.;frm=vec3(.85);dp=.12;}
   if(st==3.){h=vec2(cw*.42,.5);ce.y=min(rh*.74,rh-.9);skip=row>.5&&fl<2.5;mull=3.;}
   if(st==5.){h=vec2(cw*.44,min(.85,rh*.32));ce.y=rh*.56;frm=vec3(.55);}
   if(st==6.){h=vec2(.75,H*.27);ce.y=H*.55;dp=.4;}
   if(st==7.){h=vec2(.35,.7);skip=mod(row,2.)<1.||mod(ci,3.)!=1.;dp=.4;}
   if(st==10.){h=vec2(cw*.47,1.35);ce.y=1.5;skip=!(front||shop)||row>.5||mod(ci,3.)>1.5;frm=vec3(.2);dp=.1;}
   if(st==11.){h=vec2(cw*.47,rh*.44);ce.y=rh*.5;frm=vec3(.3);dp=.05;trans=0.;mull=0.;}
   h=min(h,vec2(cw*.46,rh*.45));
   // výzdoba podle stylu
   if(st==2.){vec3 ac=h1(vec2(sd,6.))<.3?vec3(.86,.56,.3):h1(vec2(sd,6.))<.5?vec3(.86,.72,.38):h1(vec2(sd,6.))<.7?vec3(.56,.68,.52):h1(vec2(sd,6.))<.85?vec3(.5,.62,.74):vec3(.72,.42,.34);
    if(h1(vec2(sd,5.))<.72){float s=(ii+si)%4==2?1.:0.;if((si/3)%2==0)s=max(s,step(fl-1.5,row));c=mix(c,ac*(.93+.1*ns(vB.xy*.4)),s*.85);if(row<.5)c=mix(c,ac*.72,.8);}
    else{c*=.86;float sm=max(ln(abs(p.x)-cw*.5,.025,fw.x),ln(min(p.y,rh-p.y),.025,fw.y));c*=1.-.3*sm;}
   }
   if(orn){
    float cor=ln(v-g0+.06,.11,fw.y)*step(1.5,fl);
    if(st==8.||(si&3)==1){if(row<.5&&!shop&&vI.w!=2.){vec2 bq=vec2(vB.x/.9+.5*mod(floor(v/.42),2.),v/.42);float jn=max(ln(abs(fract(bq.y+.5)-.5),.05,fw.y/.42),ln(fract(bq.x)-.5,.03,fw.x/.9)*step(.5,h1(vec2(sd,11.))));c*=1.-.16*jn;}}
    if((si&7)<3&&fl>1.5&&row>.5){float pi=smoothstep(.2+fw.x,.2-fw.x,abs(abs(p.x)-cw*.5));c=mix(c,trim,pi*.7);c*=1.-.12*ln(abs(abs(p.x)-cw*.5)-.2,.02,fw.x);}
    if(st==8.&&(si&15)<5&&row>.5){vec3 bk=vec3(.56,.27,.18)*(.8+.35*h1(floor(vec2(vB.x*4.+.5*mod(floor(v*13.),2.),v*13.))));c=mix(c,mix(bk,vec3(.5,.28,.2),far),.92);}
    c=mix(c,trim,cor*.85);c*=1.-.25*ln(v-g0+.2,.03,fw.y);
   }
   if(orn&&!gab&&fl>1.5){float dy=v-H+.92;if((si&3)!=2){float de=step(abs(dy),.085)*smoothstep(.2,.26,abs(fract(vB.x*3.4)-.5)+.0);c=mix(c,mix(trim,c*.55,smoothstep(.24,.27,abs(fract(vB.x*3.4)-.5))),step(abs(dy),.085)*(1.-far));}c*=1.-.3*smoothstep(-.35,.1,v-H+.75)*step(v,H-.7);}
   if(st==0.&&(si&7)==2&&row<.5)c=mix(c,vec3(.42,.27,.16)*(.8+.35*step(.12,fract(v*6.5))),.8);
   // vchod
   float per=(st==2.||st==9.)?6.:n;bool door=front&&!shop&&vI.w!=2.&&row<.5&&st!=3.&&st!=6.&&st!=7.&&st!=10.&&mod(ci,per)==min(floor(per*.5),n-1.);
   bool gate=st==3.&&row<.5&&(ii+si)%3==1&&(front||(si&1)==1);
   if(door){h=vec2(st==0.?.52:st==11.?.8:.75,min(st==0.?1.08:1.32,g0*.42));ce.y=h.y+.12;dp=.28;skip=false;}
   if(gate){h=vec2(min(2.,cw*.42),min(2.1,g0*.42));ce.y=h.y;dp=.15;skip=false;}
   // garáž v rodinném domě
   bool gar=st==0.&&front&&row<.5&&!door&&n>2.5&&(si&3)==1&&ci==0.;if(gar){h=vec2(min(1.3,cw*.45),1.08);ce.y=1.1;dp=.2;skip=false;}
   // podloubí na náměstí
   if(vI.w==2.&&row<.5){float ac=max(1.,floor(L/4.4)),aw=L/ac;vec2 q=vec2(vB.x-(floor(vB.x/aw)+.5)*aw,v);float r=aw*.36;vec2 q2=q+pv*.7;
    float in_=q.y<2.1?smoothstep(r+fw.x,r-fw.x,abs(q.x)):smoothstep(r+fw.x,r-fw.x,length(vec2(q.x,q.y-2.1)));float i2=q2.y<2.1?step(abs(q2.x),r):step(length(vec2(q2.x,q2.y-2.1)),r);
    c=mix(c,trim,smoothstep(r+.2,r+.16,q.y<2.1?abs(q.x):length(vec2(q.x,q.y-2.1)))*.6);vec3 rm=room(q2,pv,vec4(-aw*.5,aw*.5,0.,3.7),3.6,floor(vB.x/aw)+sd);vec3 deep=rm*vec3(.3,.27,.24);
    c=mix(c,mix(base*.55,deep,i2),in_);xE+=in_*i2*rm*vec3(1.,.66,.36)*night*.5;skip=true;}
   // výloha
   if(shop&&row<.5&&st!=10.){float sn=max(1.,floor(L/3.4)),sw=L/sn;p.x=vB.x-(floor(vB.x/sw)+.5)*sw;ci=floor(vB.x/sw);rn=h1(vec2(ci+sd,2.));float t=min(2.95,g0*.76);bool dr=mod(ci,3.)==1.;float y1=dr&&sn>1.5?.1:.5;h=vec2(sw*.42,(t-y1)*.5);ce=vec2(0.,y1+h.y);dp=.16;mull=2.;trans=0.;frm=si%4==3?vec3(.09):FR[(si/4)%8]*1.15;skip=false;}
   // panelák: schodiště jako svislý pás oken nad vchodem, zapuštěné lodžie (stejné podmínky má cell)
   if(st==2.&&row>.5&&fl>2.5){float sc=min(3.,n-1.);bool stair=front&&mod(ci,6.)==sc,log=(ii+si)%4==2&&si%5!=1&&si%3!=0&&!stair;
    if(stair){h=vec2(.72,rh*.42);ce.y=rh*.5;mull=2.;trans=0.;}
    if(log){vec2 lh=vec2(cw*.47,rh*.5-.09),lc=vec2(0.,rh*.5);float D=1.25,o=bx(p,lc,lh,fw);vec2 q=p+pv*D;vec2 k=(vec2(pv.x>0.?lh.x:-lh.x,pv.y>0.?rh-.09:.09)-p)/(pv+vec2(1e-5));float hd=min(k.x,k.y);vec3 lo;
     if(hd<D){vec2 g=p+pv*hd;lo=base*(k.y<k.x?(pv.y>0.?.42:.36):.56)*(1.-.5*hd/D);if(k.y<k.x&&pv.y<0.)lo=vec3(.2,.19,.18);}
     else{lo=base*.36*mix(1.1,.6,smoothstep(.45,1.,q.y/rh));float gd=0.;vec2 wc=vec2(-lh.x*.32,rh*.56),wh=vec2(lh.x*.5,rh*.24),dc2=vec2(lh.x*.52,rh*.41),dh=vec2(.38,rh*.39);vec2 e1=wh-abs(q-wc),e2=dh-abs(q-dc2);float i1=min(e1.x,e1.y),i2=min(e2.x,e2.y),ie=max(i1,i2);if(ie>0.){lo=vec3(.62);if(ie>.07&&!(i2>i1&&q.y<rh*.3)){float lit=step(.62,h1(vec2(rn,2.)))*step(16.5,hour);vec3 cu=vec3(.34,.33,.31)*(.8+.2*sin(q.x*40.));lo=mix(vec3(.05,.06,.07),cu,step(.45,h1(vec2(rn,floor(q.x*2.)))));xE+=o*lit*night*vec3(1.,.72,.42)*.7;xR=mix(xR,.25,o);}}
      if(h1(vec2(rn,12.))>.6&&q.y<rh*.34&&abs(q.x+lh.x*.6)<.3)lo=mix(vec3(.35,.2,.13),vec3(.2,.3,.36),h1(vec2(rn,13.)));}
     c=mix(c,lo,o);xB=mix(xB,0.,o);skip=true;}
   }
   if(!skip){
    // šambrána a nadokenní římsa
    if(orn&&!shop){float fr=bx(p,ce,h+.15,fw);c=mix(c,trim,fr*.9);if((si&1)==0&&row>.5&&row<fl-.5+step(fl,2.5)){float rm=bx(p,ce+vec2(0.,h.y+.27),vec2(h.x+.24,.07),fw);c=mix(c,trim*1.03,rm);c*=1.-.35*bx(p,ce+vec2(0.,h.y+.16),vec2(h.x+.22,.035),fw);
      if(st==8.&&row<1.5){float tr=smoothstep(fw.y,-fw.y,p.y-(ce.y+h.y+.34)-(h.x+.24-abs(p.x))*.42)*step(ce.y+h.y+.3,p.y)*step(abs(p.x),h.x+.24);c=mix(c,trim,tr);}}}
    else if(!shop&&(st==0.||st==9.)&&(si&3)==2)c=mix(c,trim,bx(p,ce,h+.11,fw)*.7);
    // stékání od rohů parapetu
    if(!shop&&!door&&!gate&&!gar&&st!=11.&&st!=3.){float dn=ce.y-h.y-p.y,sx=abs(abs(p.x)-h.x-.04);c*=1.-(.06+.2*rn)*smoothstep(.16,.02,sx+.05*ns(vec2(p.y*3.,rn*9.)))*step(0.,dn)*exp(-max(dn,0.)*1.7)*ns(vec2(p.x*14.+rn*7.,p.y*.8))*1.7;}
    float o=bx(p,ce,h,fw);vec2 q=p+pv*dp;float in_=bx(q,ce,h,fw),near=1.-smoothstep(.03,.12,fw.x);
    // ostění: strany ve stínu, parapet světlejší
    vec3 rev=base*(q.y<ce.y-h.y?.85:q.y>ce.y+h.y?.42:.6);c=mix(c,rev,o*(1.-in_));
    float win=o*in_;vec2 e=h-abs(q-ce);
    if(door||gate||gar){
     vec3 wd=gate||gar?mix(vec3(.62,.63,.63),vec3(.36,.24,.16),step(.6,h1(vec2(sd,8.)))):h1(vec2(sd,12.))<.4?vec3(.28,.16,.09):h1(vec2(sd,12.))<.7?vec3(.16,.2,.17):vec3(.62,.62,.6);
     float pn=gate||gar?ln(fract(q.y*2.)-.5,.03,fw.y*2.):max(ln(q.x,.02,fw.x),0.);if(!gate&&!gar){pn=max(pn,ln(abs(abs(q.x)-h.x*.5)-h.x*.3,.015,fw.x)*.6);}
     vec3 dc=wd*(.85+.2*ns(vec2(q.x*30.,q.y*2.)))*(1.-.5*pn);float tl=!gate&&!gar?step(ce.y+h.y-.42,q.y)*step(.06,min(e.x,e.y)):0.;dc=mix(dc,vec3(.05,.06,.07),tl);c=mix(c,dc,win);xR=mix(xR,mix(.6,.1,tl),win);
     xE+=win*tl*night*vec3(1.,.8,.52)*.7;
    }else{
     float fr=max(smoothstep(.075+fw.x,.075-fw.x,min(e.x,e.y)),0.);if(mull>.5)fr=max(fr,shop&&row<.5&&st!=10.?max(ln(q.y-ce.y-h.y+.42,.035,fw.y),ce.y-h.y<.3?max(ln(abs(q.x)-.56,.045,fw.x),step(abs(q.x),.56)*max(ln(q.x-.45,.02,fw.x)*step(abs(q.y-1.1),.22),step(q.y,.34))):h.x>1.15?ln(q.x,.03,fw.x):0.):mull>2.5?ln(fract(q.x/1.2)-.5,.03,fw.x/1.2):mull>1.5?0.:ln(q.x-ce.x,.045,fw.x));if(trans>.5)fr=max(fr,ln(q.y-ce.y-h.y*.32,.04,fw.y));fr*=mix(1.,.6,far);
     float ev=hour<4.?.05:hour<6.?.12:hour<8.?.42:hour<17.?.25:hour<22.?.52:hour<23.?.32:.14;if(st==3.||st==5.||st==11.)ev*=.45;if(st==6.||st==7.)ev=0.;if(shop&&row<.5||st==10.)ev=opn?1.:shut?.1:hour>7.&&hour<20.?.97:.35;
     float lit=step(1.-ev,rn);vec3 warm=mix(vec3(1.,.62,.28),vec3(1.,.86,.62),h1(vec2(rn,3.)));if(st==3.||st==5.||st==10.||st==11.||h1(vec2(rn,8.))>.93)warm=vec3(.82,.92,1.);if(shop&&row<.5)warm=vec3(1.,.88,.7);
     // za sklem: záclona, závěs, roleta nebo pohled do místnosti
     vec2 r2=q+pv*.12;vec3 rm=near>.01?mix(vec3(.3,.27,.24),room(q,pv,vec4(-cw*.5,cw*.5,0.,rh-.1),shop?5.:3.6,rn*37.+row),near):vec3(.3,.27,.24);float day=1.-night;
     vec3 ins=rm*mix(.02,.16,day)*(shop&&row<.5?1.9:1.),em=rm*warm*lit*(shop&&row<.5?.62:1.25);
     if(st!=3.&&st!=6.&&st!=7.&&!(shop&&row<.5)&&st!=10.&&st!=11.){
      float kc=h1(vec2(rn,5.)),fold=.8+.2*sin(r2.x*46.+ns(vec2(r2.x*7.,rn*30.))*5.)*near;
      if(kc<.5){float lace=smoothstep(ce.y-h.y+.02,ce.y-h.y+.12,r2.y+.05*sin(r2.x*20.))*(kc<.2?step(r2.y,ce.y+h.y*.3):1.);ins=mix(ins,vec3(.5,.5,.48)*fold*mix(.12,.62,day),lace*.72);em=mix(em,warm*lit*fold*.62,lace*.7);}
      if(kc>.3&&kc<.75){float cu=smoothstep(h.x*.62-.02,h.x*.62+.05,abs(r2.x-ce.x));vec3 cc=mix(vec3(.55,.42,.28),mix(vec3(.4,.2,.17),vec3(.3,.38,.42),h1(vec2(rn,6.))),h1(vec2(rn,9.)));ins=mix(ins,cc*fold*mix(.05,.42,day),cu);em=mix(em,cc*warm*lit*fold*.55,cu);}
      if(kc>.84){float bl=step(ce.y+h.y-2.*h.y*(.3+.7*h1(vec2(rn,4.))),r2.y);vec3 bc=vec3(.66,.64,.6)*(.8+.2*step(.3,fract(r2.y*22.))*near);ins=mix(ins,bc*mix(.1,.6,day),bl);em*=1.-.85*bl;}
     }
     if(shop&&row<.5&&st!=10.){vec3 si=shopI(q,pv,-h.x*1.19,h.x*1.19,g0-.25,floor(ci/3.)*7.+sd,max(fw.x,fw.y)*1.2);ins=si*.05;xE+=win*(1.-fr)*si*mix(warm,vec3(1.),.45)*(opn?.95:shut?.14:.6)*day;em=si*warm*(shut?.12:.55);}
     float gl=win*(1.-fr);c=mix(c,mix(ins,frm,fr),win);xR=mix(xR,mix(.05,.45,fr),win);xS=.2*gl;xB*=1.-win;
     xE+=gl*em*night*(shop&&row<.5?(shut?.35:1.1):.8)*(.6+.6*h1(vec2(rn,1.)));xN+=(vec3(h1(vec2(rn,21.)),h1(vec2(rn,22.)),h1(vec2(rn,23.)))-.5)*.035*gl;
     float sill=bx(p,ce-vec2(0.,h.y+.05),vec2(h.x+.09,.035),fw);if(st!=3.&&st<9.5&&!shop){c=mix(c,vec3(.72,.71,.69),sill*.9);c*=1.-.3*bx(p,ce-vec2(0.,h.y+.13),vec2(h.x+.07,.04),fw);float dr=smoothstep(h.x+.1,h.x-.2,abs(p.x-ce.x))*smoothstep(1.3,0.,ce.y-h.y-.2-p.y)*step(p.y,ce.y-h.y-.2);c*=1.-.16*dr*smoothstep(.35,.9,ns(vec2(vB.x*9.,sd)))*wn;}
    }
   }
  }
  if(st==4.&&!gab){if(sd<110.){c=mix(vec3(.42,.3,.2),vec3(.5,.45,.38),h1(vec2(sd,2.)))*(.75+.3*step(.08,fract(vB.x*5.))*(.7+.5*h1(vec2(floor(vB.x*5.),sd))));}if(front&&L>2.2&&L<9.){float n=max(1.,floor(L/3.)),w=L/n;vec2 p=vec2(vB.x-(floor(vB.x/w)+.5)*w,v);float d=bx(p,vec2(0.,1.05),vec2(min(1.2,w*.42),1.05),fw);c=mix(c,mix(vec3(.5,.51,.5),vec3(.34,.24,.17),h1(vec2(floor(vB.x/w),sd)))*(.82+.25*step(.1,fract(v*4.))),d);}}
  c=mix(c,vec3(.88,.91,.95),snow*.2*ns(vec2(vB.x*2.,v*2.))*step(v,.35));xE+=c*lampL(v)*1.15;}
 diffuseColor.rgb=c;`
    });
  }

  // ---------- prostorové detaily jen v okolí kamery
  detailInit() {
    this.live = new Map(); this.queue = []; this.dm = this.patch(this.std({vertexColors: true, side: T.DoubleSide}), {k: 'dt', u: this.tiles[0].u0, vd: 'attribute float sz;varying float vZ;', v: 'vZ=sz;', fd: 'varying float vZ;', c: 'if(vZ>2.5)diffuseColor.rgb=mix(diffuseColor.rgb*.95,vec3(.88,.91,.95),snow*.8);else if(vZ>1.5){diffuseColor.rgb*=.85+.2*step(.5,fract(vW.x*1.3+vW.z*1.3));}diffuseColor.rgb*=.92+.12*ns(vW.xz*2.+vW.y);xE=diffuseColor.rgb*lampL(3.)*1.1;xR=vZ>.5?.45:.85;'});
    // vývěsní štíty
    const cv = document.createElement('canvas'), W = cv.width = 2048, n = this.names.length, RH = 40; this.sb = []; const c = cv.getContext('2d'), font = '700 25px Overpass,system-ui,sans-serif'; c.font = font; let x = 0, y = 0;
    for (const s of this.names) { const w = Math.ceil(c.measureText(s).width) + 26; if (x + w > W) { x = 0; y += RH; } this.sb.push([x, y, w]); x += w; } const H = Math.min(4096, y + RH), ks = this.mobile ? .5 : 1; cv.width = W * ks; cv.height = H * ks; c.scale(ks, ks); c.font = font; c.textBaseline = 'middle';
    const BR = {albert: ['#fff', '#0a4ea2'], lidl: ['#0050aa', '#ffe500'], billa: ['#ffd400', '#d5202a'], penny: ['#cd1719', '#fff'], kaufland: ['#e10915', '#fff'], tesco: ['#fff', '#d6222a'], žabka: ['#3f8f2e', '#fff'], dm: ['#fff', '#2b2d7c'], rossmann: ['#d4111b', '#fff'], teta: ['#e4007c', '#fff'], mcdonald: ['#264f36', '#ffc72c'], česká: ['#1f5cb4', '#fff'], čsob: ['#003366', '#fff'], komerční: ['#111', '#fff'], pepco: ['#fff', '#1d4f9f'], kfc: ['#e4002b', '#fff']}, BG = [['#f4efe2', '#3a2a20'], ['#23352c', '#f0e3b8'], ['#5a1f1c', '#f6ead2'], ['#1e2a3a', '#f2f2ee'], ['#e8e6e0', '#20303f'], ['#2a2a2a', '#f4d58a'], ['#ffffff', '#b3222a'], ['#d9a23b', '#2a1d10']];
    this.names.forEach((s, i) => { const [bx, by, w] = this.sb[i], k = s.toLowerCase(), b = Object.entries(BR).find(e => k.startsWith(e[0])), [bg, fg] = b ? b[1] : BG[(s.length * 7 + s.charCodeAt(0)) % 8]; c.fillStyle = bg; c.fillRect(bx, by, w, RH - 1); c.fillStyle = fg; c.fillText(s, bx + 13, by + RH / 2 + 2); });
    const t = freeTex(new T.CanvasTexture(cv)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; this.sH = H; this.sW = W; this.sm = this.patch(this.std({map: t, side: T.DoubleSide, roughness: .5}), {k: 'sg', c: 'xE=diffuseColor.rgb*(lampL(2.)*1.2+night*(hour>6.&&hour<22.5?.75:.12));xR=.4;'});
  }
  // drží detaily pro buňky 100 m do vzdálenosti reach; nejvýš jedna nová buňka za snímek
  update(x, y, reach, all) {
    const want = new Set(), R = Math.ceil(reach / 100);
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const px = (Math.floor(x / 100) + i + .5) * 100, py = (Math.floor(y / 100) + j + .5) * 100, d = Math.hypot(px - x, py - y); if (d < reach + 50) { const k = this.key(px, py); want.add(k); if (!this.live.has(k) && this.near.has(k)) this.queue.push([d, k]); } }
    for (const [k, m] of this.live) if (!want.has(k) && (this.live.size > (this.mobile ? 18 : 90) || reach < 60)) { for (const g of m) { this.world.remove(g); g.geometry.dispose(); } this.live.delete(k); } else for (const g of m) g.visible = want.has(k);
    this.queue.sort((a, b) => a[0] - b[0]); let made = 0; for (const [, k] of this.queue) { if (this.live.has(k)) continue; this.live.set(k, this.cell(k)); if (++made >= 1 && !all) break; } this.queue.length = 0; return made;
  }
  cell(k) {
    const P = [], N = [], K = [], Z = [], sP = [], sU = [], sN = [], b = this.b;
    const tri = (a, q, c, n, col, z) => { P.push(...a, ...q, ...c); for (let i = 0; i < 3; i++) { N.push(...n); K.push(...col); Z.push(z); } };
    const quad = (a, q, c, d, n, col, z = 0) => { tri(a, q, c, n, col, z); tri(a, c, d, n, col, z); };
    for (const i of this.near.get(k)) {
      if (this.own.has(i)) continue; const st = b.st[i] & 15, flat = b.st[i] & 16, sd = b.seed[i], s8 = sd & 255, cx = b.c[i * 2] / 100, cy = b.c[i * 2 + 1] / 100, z = b.z[i] / 100, base = z + b.base[i] / 100, top = z + b.eave[i] / 100, H = top - base, fl = clamp(b.fl[i] || 1, 1, 60); if (H < 2 || b.base[i] > 100 && H < 3) continue;
      const wc = [...this.colW.subarray(i * 3, i * 3 + 3)].map(v => v / 255), rc = [...this.colR.subarray(i * 3, i * 3 + 3)].map(v => v / 255), orn = st == 1 || st == 8, trim = orn ? wc.map(v => Math.min(.75, v * .46 + .33)) : wc.map(v => v * .95), zinc = [.42, .44, .45], cop = [.33, .2, .13], gut = s8 % 3 ? zinc : cop, g0 = ground(st, fl, H), fh = fl > 1 ? (H - g0) / (fl - 1) : H;
      const n = b.rl[this.RI[i]], o = this.RP[i], pt = j => [cx + b.rp[(o + (j + n) % n) * 2] / 100, cy + b.rp[(o + (j + n) % n) * 2 + 1] / 100], sh = this.shops.get(i);
      let area = 0; for (let e = 0; e < n; e++) { const p = pt(e), q = pt(e + 1); area += p[0] * q[1] - q[0] * p[1]; } if (Math.abs(area) < 50 && st == 4 || this.canopy.has(i)) continue;
      for (let e = 0; e < n; e++) {
        const we = b.we[o + e], [ax, ay] = pt(e), [bx, by] = pt(e + 1), L = Math.hypot(bx - ax, by - ay); if (L < .4) continue; const ux = (bx - ax) / L, uy = (by - ay) / L, nx = uy, ny = -ux, nn = [nx, 0, -ny];
        // bod na stěně: u podél, d od stěny, h výška
        let dz = 0; const w = (u, d, h) => [ax + ux * u + nx * (d + dz), h, -(ay + uy * u + ny * (d + dz))], tn = [ux, 0, -uy];
        const box = (u0, u1, d0, d1, h0, h1, col, zz = 0) => {
          quad(w(u0, d1, h0), w(u1, d1, h0), w(u1, d1, h1), w(u0, d1, h1), nn, col, zz); quad(w(u0, d0, h1), w(u0, d1, h1), w(u1, d1, h1), w(u1, d0, h1), [0, 1, 0], col, zz); quad(w(u0, d0, h0), w(u1, d0, h0), w(u1, d1, h0), w(u0, d1, h0), [0, -1, 0], col.map(v => v * .8), zz);
          quad(w(u0, d0, h0), w(u0, d1, h0), w(u0, d1, h1), w(u0, d0, h1), tn.map(v => -v), col, zz); quad(w(u1, d0, h0), w(u1, d0, h1), w(u1, d1, h1), w(u1, d1, h0), tn, col, zz);
        };
        // vystupující deska s obrysem c (body [u, h] proti směru hodin)
        const cut = (c, d, col) => { for (let k = 1; k < c.length - 1; k++) tri(w(c[0][0], d, c[0][1]), w(c[k][0], d, c[k][1]), w(c[k + 1][0], d, c[k + 1][1]), nn, col, 0); c.forEach(([u, h], k) => { const [u2, h2] = c[(k + 1) % c.length], l = Math.hypot(u2 - u, h2 - h) || 1, s = (h2 - h) / l, y = (u - u2) / l; quad(w(u, 0, h), w(u2, 0, h2), w(u2, d, h2), w(u, d, h), [ux * s, y, -uy * s], col); }); };
        // nízký hranol bez zadní stěny
        const slab = (u0, u1, d, h0, h1, col) => { quad(w(u0, d, h0), w(u1, d, h0), w(u1, d, h1), w(u0, d, h1), nn, col); quad(w(u0, 0, h1), w(u0, d, h1), w(u1, d, h1), w(u1, 0, h1), [0, 1, 0], col); quad(w(u0, 0, h0), w(u1, 0, h0), w(u1, d, h0), w(u0, d, h0), [0, -1, 0], col.map(v => v * .8)); quad(w(u0, 0, h0), w(u0, d, h0), w(u0, d, h1), w(u0, 0, h1), tn.map(v => -v), col); quad(w(u1, 0, h0), w(u1, 0, h1), w(u1, d, h1), w(u1, d, h0), tn, col); };
        if (we & 1) continue; const pn = pt(e + 2), pp = pt(e - 1), cv = (a, q, c) => (q[0] - a[0]) * (c[1] - q[1]) - (q[1] - a[1]) * (c[0] - q[0]) > 0, x0 = cv(pp, [ax, ay], [bx, by]) && !(b.we[o + (e - 1 + n) % n] & 1) ? 1 : 0, x1 = cv([ax, ay], [bx, by], pn) && !(b.we[o + (e + 1) % n] & 1) ? 1 : 0;
        if (st == 6 || st == 7) { box(-.25 * x0, L + .25 * x1, 0, .25, top - .5, top - .1, trim); continue; }
        const own = this.arc.get(i)?.e == e, shop = sh && sh.filter(q => q[1] == e);   // průčelí ze square.js: odsud jen vývěsní štíty
        // římsa, okap, atika
        if (!own) {
        if (orn) { box(-.12 * x0, L + .12 * x1, 0, .12, top - .75, top - .5, trim); box(-.26 * x0, L + .26 * x1, 0, .26, top - .5, top - .22, trim); box(-.42 * x0, L + .42 * x1, 0, .42, top - .22, top, trim); if (fl > 1 && !(sh && sh.some(q => q[1] == e))) box(-.09 * x0, L + .09 * x1, 0, .09, base + g0 - .16, base + g0 + .02, trim); }
        // předsazená část: římsa se kolem ní zalomí, arkýř dostane konzolu a plechovou stříšku
        const bp = this.bump(i), bay = bp && bp[0] == e ? bp : null, bw = bay && L / Math.floor(L / SP[st]);
        if (bay) { const [, qa, qb, d, h0, h1] = bay, u0 = qa * bw, u1 = qb * bw; if (h0) { const a = u0 + .12, c = u1 - .12;
            for (let k = 0; k < 4; k++) box(a + k * .1, c - k * .1, 0, d * (1 - k * .24), base + h0 - .13 * (k + 1), base + h0 - .13 * k, k % 2 ? wc : trim); box(a - .07, c + .07, 0, d + .07, base + h0, base + h0 + .16, trim);
            box(a - .1, c + .1, 0, d + .1, base + h1 - .16, base + h1, trim); const y = base + h1, p = [w(a - .14, d + .14, y), w(c + .14, d + .14, y), w(c, .02, y + .5), w(a, .02, y + .5)]; quad(...p, [nx * .5, .86, -ny * .5], gut, 1); tri(w(a - .14, 0, y), p[0], p[3], tn.map(v => -v), gut, 1); tri(p[1], w(c + .14, 0, y), p[2], tn, gut, 1);
          } else { dz = d; box(u0 - .05, u1 + .05, -d, .1, top - .75, top - .5, trim); box(u0 - .12, u1 + .12, -d, .22, top - .5, top - .22, trim); box(u0 - .2, u1 + .2, -d, .36, top - .22, top - .01, trim); box(u0 - .04, u1 + .04, -d, .09, base + g0 - .16, base + g0 + .02, trim); dz = 0; } }
        const off = u => bay && u > bay[1] * bw && u < bay[2] * bw ? bay : null;
        if (orn && L > 2.3 && !this.bare.has(i)) {
          // konzoly pod hlavní římsou, pilastry (stejné osy jako ve shaderu) a nárožní bosáž
          const m = Math.max(1, Math.floor(L / SP[st])), cw = L / m, y1 = top - .75; if (s8 % 4 != 2 && fl > 1 && !this.mobile) { const k = Math.max(2, Math.round(L / (this.mobile ? 1.4 : .8))); for (let q = 0; q < k; q++) { const u = (q + .5) * L / k, z = off(u); dz = z && !z[4] ? z[3] : 0; slab(u - .07, u + .07, .2, y1 - .26, y1, trim); } dz = 0; }
          if (s8 % 8 < 3 && fl > 1) for (let q = 0; q <= m; q++) { const a = Math.max(.01, q * cw - .2), c = Math.min(L - .01, q * cw + .2), y0 = base + g0 + .02; if (bay && q >= bay[1] && q <= bay[2]) continue; slab(a, c, .06, y0, y1, trim); slab(a - .04, c + .04, .11, y0, y0 + .28, trim); slab(a - .05, c + .05, .12, y1 - .3, y1 - .06, trim); }
          else if (s8 % 5 == 2) for (const [on, s] of [[x0, 0], [x1, 1]]) if (on) for (let y = base + .75, k = 0; y + .36 < y1; y += .4, k++) { const l = k % 2 ? .62 : .4; slab(s ? L - l : -.04, s ? L + .04 : l, .045, y, y + .35, trim); }
        }
        if (!flat && !this.bare.has(i)) {
          const ov = orn ? .5 : st == 4 ? .25 : .55, dr = orn ? .1 : .3; quad(w(-ov * x0 * .9, ov, top - dr), w(L + ov * x1 * .9, ov, top - dr), w(L, -.05, top + .06), w(0, -.05, top + .06), [nx * .5, .86, -ny * .5], rc, 3); if (!orn) quad(w(0, 0, top - dr - .04), w(L, 0, top - dr - .04), w(L + ov * x1 * .9, ov, top - dr - .04), w(-ov * x0 * .9, ov, top - dr - .04), [0, -1, 0], st == 0 ? [.42, .3, .2] : [.6, .58, .54]);
          if (st != 4) box(-ov * x0, L + ov * x1, ov, ov + .13, top - dr - .1, top - dr + .02, gut, 1);
        } else if (st != 4 && !this.bare.has(i)) box(-.07 * x0, L + .07 * x1, -.25, .07, top - .08, top + .22, st == 2 || st == 5 || st == 9 ? [.5, .52, .53] : zinc, 1);
        if (st == 4) continue;
        // okapové svody na nárožích uliční stěny
        if (!flat && L > 5 && x0) box(.25, .36, .02, .13, base, top - .3, gut, 1);
        const sp = SP[st], m = Math.max(1, Math.floor(L / sp)), cw = L / m, front = we & 2;
        // balkony: předsazená deska a zábradlí
        const acc = [[.82, .5, .26], [.82, .68, .35], [.5, .63, .47], [.45, .58, .7], [.68, .38, .3]][s8 % 5];
        if (L > 6 && fl > 1) for (let r = 1; r < fl; r++) for (let q = 0; q < m; q++) {
          const y = base + g0 + (r - 1) * fh, uc = (q + .5) * cw; let ok = 0; if (st == 2) ok = (q + s8) % 4 == 2 && s8 % 5 != 1; else if (st == 9) ok = (q + s8) % 3 == 1 && s8 % 3 != 0; else if (st == 8) ok = front && q == m >> 1 && s8 % 4 == 1 && r < 3 && m > 2; else if (st == 0) ok = r == 1 && q == 0 && s8 % 6 == 1 && m > 1; if (!ok) continue;
          if (st == 2 && fl > 2) {
            const step = front && q % 6 == Math.min(3, m - 1); if (step) continue;
            // zapuštěná lodžie: vpředu jen zábradlí, plné, skleněné nebo mřížové
            if (s8 % 3) { const a = uc - cw * .47, e = uc + cw * .47, k = s8 % 4, pc = k == 0 ? [.42, .5, .53] : k == 3 ? [.5, .5, .48] : acc.map(v => v * .72); box(a, e, .0, .05, y + .02, y + .14, [.42, .41, .4]); if (k == 3 && !this.mobile) for (let x = a; x < e; x += .13) box(x, x + .02, .02, .04, y + .1, y + 1, [.25, .26, .27], 1); else box(a + .03, e - .03, .01, .04, y + .2, y + .98, pc); box(a, e, 0, .06, y + 1, y + 1.05, [.36, .37, .38], 1); continue; }
          }
          const hw = Math.min(cw * .48, st == 8 ? 1 : 1.5), dp = st == 8 ? .85 : 1.15, u0 = uc - hw, u1 = uc + hw, sol = st == 2 || st == 9 && s8 % 2, rail = st == 8 ? [.07, .07, .07] : sol ? (s8 % 4 == 0 ? [.75, .8, .82] : acc) : [.45, .46, .47]; box(u0, u1, 0, dp, y - .16, y, st == 8 ? trim : [.68, .67, .65]);
          if (sol) { box(u0, u1, dp - .05, dp, y + .08, y + 1.02, rail); box(u0, u0 + .05, 0, dp, y + .08, y + 1.02, rail); box(u1 - .05, u1, 0, dp, y + .08, y + 1.02, rail); if (st == 2 && fl > 4) { box(u0 - .08, u0, 0, dp, y, y + fh - .1, wc); box(u1, u1 + .08, 0, dp, y, y + fh - .1, wc); } }
          else { box(u0, u1, dp - .04, dp, y + .98, y + 1.04, rail, 1); box(u0, u0 + .04, 0, dp, y + .98, y + 1.04, rail, 1); box(u1 - .04, u1, 0, dp, y + .98, y + 1.04, rail, 1); for (let a = u0; a <= u1 + .01; a += (u1 - u0) / 12) box(a - .012, a + .012, dp - .03, dp - .006, y, y + 1, rail, 1); }
        }
        // okna v patrech: parapet, u starších domů i šambrána a nadokenní římsa (rozměry stejné jako ve shaderu)
        if (L > 2.3 && (orn || st == 2 || st == 9 || st == 0) && !(st == 0 && s8 % 6 == 1)) { const hw = Math.min(st == 1 ? .5 : st == 8 ? .52 : st == 2 ? .95 : st == 9 ? .78 : .68, cw * .46), wh = (r, rh) => Math.min(st == 1 ? .8 : st == 8 ? .95 : st == 2 ? .7 : st == 9 ? .72 : .66, rh * .45), sc = orn || s8 % 2 ? trim : zinc;
          const mx = (ax + bx) / 2 - 16, my = (ay + by) / 2 + 22, md = Math.hypot(mx, my), arc = st == 1 && md < 98 && (mx * nx + my * ny) / md < -.6; for (let r = front || arc || shop && shop.length || st == 0 ? 1 : 0; r < fl; r++) { const rh = r ? fh : g0, cy = base + (r ? g0 + (r - 1) * fh : 0) + rh * .55, hh = wh(r, rh); if (st == 0) continue; if (cy + hh > top - .3) continue;
            for (let q = 0; q < m; q++) { const uc = (q + .5) * cw, bz = off(uc); dz = bz && cy - base > bz[4] && cy - base < bz[5] ? bz[3] : 0; const bal = (st == 2 ? (q + s8) % 4 == 2 && s8 % 5 != 1 : st == 9 && (q + s8) % 3 == 1 && s8 % 3 != 0) && r || st == 2 && fl > 2 && r && front && q % 6 == Math.min(3, m - 1); if (!bal) slab(uc - hw - .1, uc + hw + .1, orn ? .13 : .1, cy - hh - .085, cy - hh - .015, sc);
              if (orn) { slab(uc - hw - .15, uc - hw, .045, cy - hh, cy + hh + .15, trim); slab(uc + hw, uc + hw + .15, .045, cy - hh, cy + hh + .15, trim); slab(uc - hw, uc + hw, .045, cy + hh, cy + hh + .15, trim); if (s8 % 2 == 0 && r) slab(uc - hw - .24, uc + hw + .24, .15, cy + hh + .2, cy + hh + .34, trim);
                // výplň pod parapetem a štítek nad okny prvního patra
                const p0 = base + g0 + (r - 1) * fh + .2; if (!this.mobile && r && (s8 >> 3) % 3 == 0 && cy - hh - .25 - p0 > .25) slab(uc - hw + .04, uc + hw - .04, .03, p0, cy - hh - .22, trim);
                if (r == 1 && s8 % 2 == 0 && fh - rh * .55 - hh > .75) { const a = hw + .24, y = cy + hh + .34; if (st == 8 || s8 % 3 == 0) cut([[uc - a, y], [uc + a, y], [uc, y + a * .42]], .13, trim); else if (s8 % 3 == 1) cut([[uc - a, y], [uc + a, y], ...[1, 2, 3, 4, 5].map(k => [uc + a * Math.cos(k * Math.PI / 6), y + a * .36 * Math.sin(k * Math.PI / 6)])], .13, trim); }
                else if (!this.mobile && r && s8 % 2) cut([[uc - .09, cy + hh - .02], [uc + .09, cy + hh - .02], [uc + .14, cy + hh + .26], [uc - .14, cy + hh + .26]], .09, trim); } } dz = 0; } }
        // stříška a schod u vchodu
        if (front && !(shop && shop.length) && st != 3 && st != 10 && L > 1.7) { const per = st == 2 || st == 9 ? 6 : m, d0 = Math.min(per >> 1, m - 1); for (let q = d0; q < m; q += per) { const uc = (q + .5) * cw, bz = off(uc); dz = bz && !bz[4] ? bz[3] : 0; if (orn && cw > 2.05) { const h = base + .12 + 2 * Math.min(1.32, g0 * .42); for (const s of [-1, 1]) { const a = uc + s * .87; box(a - .13, a + .13, 0, .13, base, h + .06, trim); box(a - .16, a + .16, 0, .17, base, base + .34, trim); box(a - .16, a + .16, 0, .17, h - .06, h + .06, trim); } box(uc - 1.03, uc + 1.03, 0, .13, h + .06, h + .24, trim); box(uc - 1.1, uc + 1.1, 0, .26, h + .24, h + .34, trim); } if (st == 0 ? s8 % 2 : !orn) box(uc - .95, uc + .95, 0, 1, base + (st == 0 ? 2.45 : 2.85), base + (st == 0 ? 2.53 : 2.97), st == 2 ? acc : [.5, .5, .5], 1); box(uc - .85, uc + .85, 0, .42, base - .2, base + .13, [.55, .54, .52]); } dz = 0; }
        }
        // dřevěný portál: pilíře mezi výlohami, sokl s výplní a deska pro nápis (rozměry výloh jako ve shaderu)
        const pc = shop && shop.length && !own && st != 10 && st != 3 && L > 2.6 ? portal(s8) : null, sn = Math.max(1, Math.floor(L / 3.4)), sw = L / sn, wt = Math.min(2.95, g0 * .76); if (pc) {
          const hi = pc.map(v => Math.min(1, v * 1.35 + .012)); for (let q = 0; q <= sn; q++) { const a = Math.max(.02, (q - .08) * sw), c = Math.min(L - .02, (q + .08) * sw); box(a, c, 0, .09, base, base + wt + .06, pc, 1); box(a - .03, c + .03, 0, .13, base, base + .22, hi, 1); box(a - .03, c + .03, 0, .14, base + wt - .06, base + wt + .08, hi, 1); if (c - a > .3) box(a + .09, c - .09, .09, .105, base + .42, base + wt - .3, hi, 1); }
          for (let q = 0; q < sn; q++) { const a = (q + .08) * sw, c = (q + .92) * sw; if (q % 3 == 1) { box(a, c, 0, .32, base - .1, base + .1, [.46, .45, .43]); continue; } box(a, c, 0, .05, base, base + .46, pc, 1); box(a, c, 0, .13, base + .46, base + .52, hi, 1); const k = Math.max(1, Math.round((c - a) / 1.2)), g = (c - a) / k; for (let j = 0; j < k; j++) box(a + j * g + .08, a + (j + 1) * g - .08, .05, .07, base + .12, base + .38, hi, 1); }
          const f1 = Math.min(base + g0 - .2, base + wt + .72); if (f1 - base - wt > .3) { box(.02, L - .02, 0, .1, base + wt + .06, f1 - .08, pc, 1); box(-.02, L + .02, 0, .24, f1 - .08, f1, hi, 1); box(0, L, 0, .16, f1 - .15, f1 - .08, pc, 1); }
        }
        // skutečné obchody a podniky: štít s názvem, u kaváren a restaurací markýza
        const taken = []; for (const [, , t, ni, kd] of shop || []) {
          const [sx, sy, sw] = this.sb[ni], big = st == 10 || st == 3, f2 = pc ? Math.min(g0 - .28, wt + .64) - wt - .06 : 0, hh = big ? 1.5 : pc && f2 > .25 ? Math.min(.56, f2 - .06) : .56; let wd = Math.min(sw / 40 * hh, L - .3, big ? 14 : 5.2); const h2 = wd / (sw / 40); let u0 = clamp(t - wd / 2, .15, Math.max(.15, L - wd - .15));
          // dva podniky vedle sebe: štít se posune na volné místo, jinak se vynechá
          const hit = v => taken.some(([a, c]) => v < c + .12 && v + wd > a - .12); if (hit(u0)) { let m = 1e9, f = null; for (const [a, c] of taken) for (const v of [c + .15, a - wd - .15]) if (v > .1 && v + wd < L - .1 && !hit(v) && Math.abs(v - u0) < m) { m = Math.abs(v - u0); f = v; } if (f == null) continue; u0 = f; } taken.push([u0, u0 + wd]);
          const y = base + (own ? 2.95 : big ? Math.min(H - h2 - .4, 4.4) : pc && f2 > .25 ? wt + .06 + (f2 - h2) / 2 : Math.min(3.05, g0 * .79)), d = own ? -3.45 : pc ? .2 : .1; box(u0 - .04, u0 + wd + .04, d - .09, d - .01, y - .04, y + h2 + .04, [.2, .2, .2], 1);
          const q = [w(u0, d, y), w(u0 + wd, d, y), w(u0 + wd, d, y + h2), w(u0, d, y + h2)], U0 = sx / this.sW, U1 = (sx + sw) / this.sW, V1 = 1 - sy / this.sH, V0 = 1 - (sy + 39) / this.sH; for (const [v, a, c] of [[0, U0, V0], [1, U1, V0], [2, U1, V1], [0, U0, V0], [2, U1, V1], [3, U0, V1]]) { sP.push(...q[v]); sU.push(a, c); sN.push(...nn); }
          // výstrč: štít kolmo ke zdi na krátkých jménech, z obou stran čitelný
          const awn = !own && !big && (kd == 2 ? ni % 2 == 0 : ni % 5 == 0); if (!own && !big && !awn && sw < 270 && L > 2.2 && (kd == 1 || kd == 2 || ni % 3 == 0)) {
            const W2 = clamp(sw / 40 * .3, .62, 1.2), H2 = W2 / (sw / 40), P2 = Math.max(H2 + .12, .44) / 2, d0 = .24, uc = u0 > 1 ? u0 - .3 : Math.min(L - .2, u0 + wd + .3), yc = Math.min(base + H - .8, Math.max(y + h2 / 2, base + 2.75)), bgc = [.05, .05, .055];
            box(uc - .03, uc + .03, d0, d0 + W2 + .1, yc - P2, yc + P2, bgc, 1); box(uc - .012, uc + .012, 0, d0 + W2 + .1, yc + P2 + .05, yc + P2 + .075, bgc, 1); for (const v of [d0 + .1, d0 + W2 - .05]) box(uc - .008, uc + .008, v, v + .015, yc + P2, yc + P2 + .06, bgc, 1);
            for (const s of [-1, 1]) { const a = s < 0 ? d0 + .05 : d0 + W2 + .05, c = s < 0 ? d0 + W2 + .05 : d0 + .05, f = uc + s * .034, z = [w(f, a, yc - H2 / 2), w(f, c, yc - H2 / 2), w(f, c, yc + H2 / 2), w(f, a, yc + H2 / 2)]; for (const [v, p, q] of [[0, U0, V0], [1, U1, V0], [2, U1, V1], [0, U0, V0], [2, U1, V1], [3, U0, V1]]) { sP.push(...z[v]); sU.push(p, q); sN.push(...tn.map(v => v * s)); } }
          }
          if (awn) { const a0 = clamp(t - 1.7, .1, Math.max(.1, L - 3.5)), a1 = Math.min(L - .1, a0 + 3.4), co = [[.55, .12, .12], [.16, .3, .2], [.75, .68, .52], [.2, .24, .34]][ni % 4]; quad(w(a0, .05, y - .05), w(a1, .05, y - .05), w(a1, 1.35, y - .62), w(a0, 1.35, y - .62), [nx * .4, .9, -ny * .4], co, 2); quad(w(a0, 1.35, y - .62), w(a1, 1.35, y - .62), w(a1, 1.35, y - .82), w(a0, 1.35, y - .82), nn, co, 2); }
        }
      }
      // střešní okna a vikýře na delších stranách sedlové střechy
      if (!flat && !this.bare.has(i) && b.nv[i] == 6 && (orn || st == 9 || st == 0 && s8 % 3 == 0)) {
        const V = this.VI[i] * 3, r = k => [b.rv[V + k * 3] / 100, b.rv[V + k * 3 + 1] / 100, b.rv[V + k * 3 + 2] / 100], R4 = r(4), R5 = r(5), rh = R4[2]; if (rh > 1.8) for (const [p, q, c, d] of [[r(0), r(1), R5, R4], [r(2), r(3), R4, R5]]) {
          const L = Math.hypot(q[0] - p[0], q[1] - p[1]), cnt = Math.floor(L / 4.2); if (cnt < 1 || L < 5) continue; const up = [(c[0] + d[0] - p[0] - q[0]) / 2, (c[1] + d[1] - p[1] - q[1]) / 2], ul = Math.hypot(...up) || 1, sl = rh / ul, tx = (q[0] - p[0]) / L, ty = (q[1] - p[1]) / L, ox = -up[0] / ul, oy = -up[1] / ul, dorm = orn && s8 % 3 == 0;
          for (let j = 0; j < cnt; j++) { if ((j * 5 + s8) % 7 > (dorm ? 6 : 3)) continue; const u = (j + .5) * L / cnt, f = .42, at = (a, ff, h) => [cx + p[0] + tx * (u + a) + up[0] * ff, top + rh * ff + h, -(cy + p[1] + ty * (u + a) + up[1] * ff)];
            if (dorm) { const hf = 1.15 / rh * .95, f0 = .22, fr = (a, h) => { const q = at(a, f0, 0); q[1] += h; return q; }, bk = a => at(a, Math.min(.97, f0 + hf), 0), n0 = [ox, 0, -oy]; quad(fr(-.62, 0), fr(.62, 0), fr(.62, 1.1), fr(-.62, 1.1), n0, trim); const g = (a, h) => { const q = fr(a, h); q[0] += ox * .02; q[2] -= oy * .02; return q; }; quad(g(-.42, .15), g(.42, .15), g(.42, .98), g(-.42, .98), n0, [.05, .06, .075], 1); tri(fr(-.62, 0), fr(-.62, 1.1), bk(-.62), [-tx, 0, ty], trim, 0); tri(fr(.62, 0), bk(.62), fr(.62, 1.1), [tx, 0, -ty], trim, 0); const e0 = (a, h) => { const q = fr(a, h); q[0] += ox * .2; q[2] -= oy * .2; return q; }; const bb = a => { const q = bk(a); q[1] += .12; return q; }; quad(e0(-.78, 1.08), e0(.78, 1.08), bb(.78), bb(-.78), [ox * .2, .97, -oy * .2], rc, 2); quad(e0(-.78, 1.0), e0(.78, 1.0), e0(.78, 1.09), e0(-.78, 1.09), n0, gut, 1); }
            else { const df = .55 / Math.hypot(ul, rh), nr = [ox * sl, 1, -oy * sl], l = Math.hypot(...nr); for (const [a, e, h, cc] of [[.44, 1.12, .05, [.2, .2, .21]], [.35, .94, .08, [.1, .13, .17]]]) quad(at(-a, f - df * e, h), at(a, f - df * e, h), at(a, f + df * e, h), at(-a, f + df * e, h), nr.map(v => v / l), cc, 1); } }
        }
      }
    }
    const out = [], mk = (p, nn, m, extra) => { const g = new T.BufferGeometry(), q = pack(new T.Mesh(g, m), p, .005); extra(g, nor4(nn)); freeGeo(g); q.castShadow = q.receiveShadow = true; this.world.add(q); out.push(q); };
    if (P.length) mk(P, N, this.dm, (g, n) => { const c = new Uint8Array(K.length / 3 * 4).fill(255), b = new T.InterleavedBuffer(n.array, 4); for (let i = 0; i < Z.length; i++) { b.array[i * 4 + 3] = Z[i]; for (let k = 0; k < 3; k++) c[i * 4 + k] = Math.min(255, K[i * 3 + k] * 255 + .5); } g.setAttribute('normal', new T.InterleavedBufferAttribute(b, 3, 0, true)); g.setAttribute('sz', new T.InterleavedBufferAttribute(b, 1, 3)); g.setAttribute('color', new T.BufferAttribute(c, 4, true)); });
    if (sP.length) mk(sP, sN, this.sm, (g, n) => { g.setAttribute('normal', n); g.setAttribute('uv', new T.Float32BufferAttribute(sU, 2)); }); return out;
  }
}
