// Bytové domy do čtyř podlaží (styl 9): zděné domy ze 40. až 60. let, dílem zateplené, a novostavby po roce 2000.
// Rok novostaveb je z OSM, zbytek (zateplení, omítka, šambrány, balkony) je odhad; valbová střecha se staví tam, kde výškopis nízkou valbu spletl s plochou střechou.
// OLD holé, INS zateplené, NEW novostavba: kódy v inf.x, shader je hned převede zpět na 9
export const OLD = 9, NEW = 12, INS = 13;
const BRZ = [0xb9b3a5, 0xaeaaa0, 0xbfb59d, 0xb8ab98, 0xa9a8a3, 0xc2bba9], ZAT = [0xe8dcc0, 0xe6cf9b, 0xdfd9cc, 0xe3bd98, 0xcfd8c4, 0xd9b9a2, 0xcbd4d6, 0xe2cc94, 0xeae6da], NOV = [0xefefec, 0xe8e6e0, 0xf0ead9, 0xdcdcd8, 0xe8d8b8, 0xd2d5d5];
// bytové domy dokončené od roku 1997 podle OSM (start_date), střed domu v metrech
const Y2K = [-3746,1758,-3694,1753,-3661,1751,-3632,-4002,-3080,1128,-2806,755,-2798,712,-2789,669,-2657,601,-2646,543,-2617,609,-2606,551,-2579,617,-2567,559,-2540,624,-2527,567,-2497,630,-2492,604,-2487,577,-2270,507,-1604,-1173,-1603,-1203,-1599,-1232,-1560,-1744,-1445,979,-1316,356,-1284,364,-1166,527,-1162,518,-678,-3633,-672,-4001,-672,-3584,-668,-3334,-667,-3534,-725,-1083,-710,-1017,-656,-932,-654,-971,-653,-1010,-652,-1058,-634,-3941,-623,-3989,-606,-1192,-593,-3566,-579,-1458,-570,-2604,-559,-1044,-550,-2565,-511,-2472,-460,-1307,-446,-2335,-414,-658,-407,-2227,-400,-1869,-352,-2598,-320,1568,-279,-987,-268,-1746,-228,-1729,-225,-1396,-218,-1703,-194,1458,-170,-1893,-159,-1440,-85,-1736,-5,1158,13,970,68,-817,73,-844,81,-2159,83,-2282,86,2065,90,897,90,954,92,2078,114,1875,132,2937,157,826,158,-755,179,-1072,232,-1930,262,871,273,-2020,295,-1044,316,-2107,337,-1288,341,-2142,356,-1218,367,-2174,401,-1057,402,-2215,438,3549,441,3558,446,1103,577,61,637,605,735,403,771,507,784,729,816,522,842,245,857,1288,861,-1760,896,150,1314,-1809,1331,-1966,1340,-1921,1355,-1959,1376,-1672,1472,-383,1704,-638,1865,-337,1918,-833,1932,-422,1966,-975,1989,-581,2032,-490,2062,-455,2200,-834,2321,-847,2463,-204,2476,-4229,2517,-600,2546,-254,2607,-388,2675,96,2779,-1331,2928,-702,2972,-703,3001,-388,3003,-385,3388,-1501,3394,-1503,3401,-1504,3406,-1506,3413,-1506,3418,-1508,3596,-1870,3687,-785,3712,-1417,3712,-773,3727,-815,3987,1854,3988,1828,4070,-974,4186,-1933,4361,-1907,4425,-780,4434,-2227,4463,-2236,4496,-2359,4598,-3131], y2k = (x, y) => { for (let k = 0; k < Y2K.length; k += 2) if (Math.abs(Y2K[k] - x) < 2 && Math.abs(Y2K[k + 1] - y) < 2) return true; return false; }, mix = q => (q * 2654435761 >>> 16) & 255;

// novostavby U Lučního jezu, které výškopis vyhodnotil jako paneláky a rodinný dům: střed, podlaží (OSM, první odhad), barva (odhad ze snímku)
export const JEZ = [[-725, -1083, 6, 0xd9d3c4], [-710, -1017, 6, 0xe6e6e2], [-656, -932, 5, 0xe9e4d8], [-654, -971, 5, 0xe8d9c4], [-653, -1010, 5, 0xe8d3b8], [-652, -1058, 4, 0xe3d2a4]];
// s0 semínka domů, b.seed společná semínka řad
export function classify(B, s0) {
  const {b} = B, A = new Map(), L9 = [], hip = B.hip = new Map(), vr = B.vr = new Uint8Array(B.N);
  for (let i = 0; i < B.N; i++) if ((b.st[i] & 15) == 9) { L9.push(i); }
  for (const i of L9) A.set(i, B.areaOf(i, B.RP[i]));
  // sekce téhož domu mají stejnou krytinu: stačí, když červenou jasně ukáže jedna z nich
  const red = (i, k) => B.roofs[i * 4 + 3] < 4 && B.roofs[i * 4] > B.roofs[i * 4 + 2] * k, h0 = b.eave.slice(), near = L9.filter(i => b.st[i] & 16 && b.fl[i] > 3 && red(i, 1.42));
  for (const i of L9) {
    const a = A.get(i), small = b.fl[i] < 4 && a < 150 && b.eave[i] - b.base[i] < 930, R = B.roofs.subarray(i * 4, i * 4 + 4);
    if (b.st[i] & 16 && !y2k(b.c[i * 2] / 100, b.c[i * 2 + 1] / 100) && (red(i, 1.42) || red(i, 1.3) && b.fl[i] > 3 && near.some(j => Math.hypot(b.c[j * 2] - b.c[i * 2], b.c[j * 2 + 1] - b.c[i * 2 + 1]) < 3200 && Math.abs(h0[j] - h0[i]) < 60))) { const h = hipOf(B, i, !small); if (h) { b.st[i] &= 15; b.eave[i] -= Math.round(h.rise * 50); R[3] = 0; hip.set(i, h.f); if (a > 150) for (const p of h.ch) B.chim.push([...p.slice(0, 2), .42, b.z[i] / 100 + b.eave[i] / 100 + h.rise - .7, b.z[i] / 100 + b.eave[i] / 100 + h.rise + .85, s0[i] % 2 ? [126, 80, 64] : [150, 144, 134], h.g]); } }
    // malé třípodlažní domy jsou rodinné, ne bytové: každý má vlastní nátěr, okna a zápraží
    if (small) { b.st[i] -= 9; b.seed[i] = s0[i]; const H = (b.eave[i] - b.base[i]) / 100; if (H / b.fl[i] < 2.6) b.fl[i] = Math.max(1, Math.round(H / 2.85)); }
  }
  // hřeben napříč řadou je omyl odhadu: řadové domy a dvojdomy mají střechu podél ulice
  for (let i = 0; i < B.N; i++) { const t = b.st[i]; if (t != 0 && t != 9 || b.nv[i] != 6 || hip.has(i) || !crossed(B, i)) continue; const h = hipOf(B, i, false); if (!h) continue; hip.set(i, h.f); const z = (b.z[i] + b.eave[i]) / 100 + h.rise; for (const p of h.ch.slice(0, 1)) B.chim.push([...p, .34, z - .7, z + .85, s0[i] % 2 ? [126, 80, 64] : [150, 144, 134], h.g]); }
  for (const i of L9) {
    if ((b.st[i] & 15) != 9) continue; const x = b.c[i * 2] / 100, y = b.c[i * 2 + 1] / 100, s = b.seed[i], m = mix(s);
    const nw = y2k(x, y), ins = (m % 20 < 11) != (mix(s0[i] + 7) % 5 == 0);
    vr[i] = nw ? NEW : ins ? INS : OLD; if (!b.fc[i]) { const P = nw ? NOV : ins ? ZAT : BRZ; b.fc[i] = P[(ins == m % 20 < 11 ? m : m + 3) % P.length]; }
  }
}
// valbová střecha nad obdélníkovým domem: u souseda hřeben pokračuje, malé domy mají štíty
function hipOf(B, i, big) {
  const {b} = B, n = b.rl[B.RI[i]], o = B.RP[i], P = []; for (let e = 0; e < n; e++) P.push([b.rp[(o + e) * 2] / 100, b.rp[(o + e) * 2 + 1] / 100]);
  let g = B.axis(i), X, Y, u0, u1, v0, v1; const J = []; for (let e = 0; e < n; e++) if (b.we[o + e] & 1) { const p = P[e], q = P[(e + 1) % n]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 4) J.push([p, q]); }
  const across = () => J.filter(([p, q]) => Math.abs((q[0] - p[0]) * X + (q[1] - p[1]) * Y) < Math.hypot(q[0] - p[0], q[1] - p[1]) * .4), set = a => { g = a; X = Math.cos(a); Y = Math.sin(a); u0 = v0 = 1e9; u1 = v1 = -1e9; for (const [x, y] of P) { const u = x * X + y * Y, v = y * X - x * Y; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } };
  set(g); if (J.length && !across().length && (!big || u1 - u0 < (v1 - v0) * 1.35)) set(g + Math.PI / 2); const lu = u1 - u0, w = (v1 - v0) / 2, vm = (v0 + v1) / 2; if (w < 3 || w > 7.6 || lu < 5 || B.areaOf(i, o) < lu * w * 2 * .8) return null;
  const E = across().map(([p]) => p[0] * X + p[1] * Y), j0 = E.some(u => u - u0 < 1.5), j1 = E.some(u => u1 - u < 1.5), rise = Math.min(2.8, w * (big ? .42 : .6)), ins = Math.min(w, lu / 2 - .1), a = u0 + (j0 || !big ? 0 : ins), c = u1 - (j1 || !big ? 0 : ins);
  const at = (u, v, h) => [u * X - v * Y, u * Y + v * X, h], p = at(u0, v0, 0), q = at(u1, v0, 0), r = at(u1, v1, 0), s = at(u0, v1, 0), k = at(a, vm, rise), l = at(c, vm, rise), ch = [], cx = b.c[i * 2] / 100, cy = b.c[i * 2 + 1] / 100;
  for (let m = Math.max(1, Math.round((c - a) / 9)), t = 0; t < m; t++) { const z = at(a + (c - a) * (t + .5) / m, vm + .5, 0); ch.push([cx + z[0], cy + z[1]]); }
  // zeď zapuštěná pod přesah střechy se dozdí až ke krytině, jinak je nad ní vidět obloha
  const cw = P.reduce((m, p, e) => m + p[0] * P[(e + 1) % n][1] - P[(e + 1) % n][0] * p[1], 0) < 0, up = (x, y) => Math.max(0, rise * Math.min(1 - Math.abs(y * X - x * Y - vm) / w, j0 || !big ? 1 : (x * X + y * Y - u0) / ins, j1 || !big ? 1 : (u1 - x * X - y * Y) / ins)), fill = [];
  for (let e = 0; e < n; e++) { let p = P[e], q = P[(e + 1) % n]; const U = [p, q].map(k => k[0] * X + k[1] * Y), W = [p, q].map(k => k[1] * X - k[0] * Y), on = (k, a) => Math.abs(k[0] - a) < .25 && Math.abs(k[1] - a) < .25; if (on(U, u0) || on(U, u1) || on(W, v0) || on(W, v1)) continue; if (cw) [p, q] = [q, p]; const h = up(...p), k = up(...q), T = (z, h) => [z[0], z[1], h]; if (k > .1) fill.push([T(p, 0), T(q, 0), T(q, k), true]); if (h > .1) fill.push([T(p, 0), T(q, k), T(p, h), true]); }
  return {rise, g, ch, f: [...fill, [p, q, l], [p, l, k], [r, s, k], [r, k, l], [q, r, l, c > u1 - .01], [s, p, k, a < u0 + .01]]};
}
function crossed(B, i) {
  const {b} = B, n = b.rl[B.RI[i]], o = B.RP[i], V = B.VI[i] * 3, rx = b.rv[V + 15] - b.rv[V + 12], ry = b.rv[V + 16] - b.rv[V + 13], rl = Math.hypot(rx, ry); if (rl < 100) return false; let k = 0;
  for (let e = 0; e < n; e++) if (b.we[o + e] & 1) { const s = (o + e) * 2, t = (o + (e + 1) % n) * 2, x = b.rp[t] - b.rp[s], y = b.rp[t + 1] - b.rp[s + 1], L = Math.hypot(x, y); if (L > 400) k += Math.abs(x * rx + y * ry) / L / rl > .9 ? 1 : -9; }
  return k > 0;
}
// štít zděného bytového domu: okna jen v prostřední ose, bez balkonů
export function gable(B, i, e) { const v = B.vr[i]; if (v != OLD && v != INS) return false; const b = B.b, o = B.RP[i], n = b.rl[B.RI[i]]; if (e >= n || b.we[o + e] & 3) return false; const s = o + e, t = o + (e + 1) % n, x = (b.rp[t * 2] - b.rp[s * 2]) / 100, y = (b.rp[t * 2 + 1] - b.rp[s * 2 + 1]) / 100, L = Math.hypot(x, y), a = B.axis(i); return L > 6 && L < 15.5 && Math.abs(x * Math.cos(a) + y * Math.sin(a)) < L * .3; }
export const stairs = (front, q, m, fl) => front && fl > 2 && m > 2 && q % 6 == Math.min(3, m - 1);
export const balcony = (v, q, s8, m, front, fl, L) => L > (v == NEW ? 6 : 13) && (q + s8) % 3 == 1 && (v == NEW || s8 % 3 != 0) && !stairs(front && v != NEW, q, m, fl);
// parapety a vchody zblízka; rozměry oken jako ve WIN níže
export function deco({v, L, m, cw, fl, g0, fh, base, top, front, shop, s8, flat, gab, wc, slab, box}) {
  const fs = front || shop, tin = v == NEW ? [.3, .32, .33] : s8 % 2 ? [.62, .6, .56] : [.42, .44, .45];
  for (let r = front || shop ? 1 : 0; r < fl; r++) { const rh = r ? fh : g0, y0 = base + (r ? g0 + (r - 1) * fh : 0); for (let q = 0; q < m; q++) {
    if (gab && q != m >> 1 || r && balcony(v, q, s8, m, fs, fl, L)) continue; if (v == NEW && (q + s8) % 3 == 1) { if (r) for (const h of [.35, .6, .85, 1.08]) slab(q * cw + cw / 2 - Math.min(1.12, cw * .47), q * cw + cw / 2 + Math.min(1.12, cw * .47), .07, y0 + h, y0 + h + .03, [.2, .21, .22]); continue; } let hw = .78, y = rh * .55 - .72; if (v == NEW) { hw = (q + s8) % 3 ? .45 : 1.05; y = rh * .55 - ((q + s8) % 3 ? .95 : .72); } else if (r && stairs(fs, q, m, fl)) { hw = .5; y = .17; } else if ((q + s8) % 3 == 2) hw = .55;
    hw = Math.min(hw, cw * .46); const y1 = y0 + Math.max(y, .1); if (y1 + 1.44 > top - .1) continue; slab(q * cw + cw / 2 - hw - .06, q * cw + cw / 2 + hw + .06, .09, y1 - .07, y1 - .02, tin); } }
  if (v == NEW) return; const st = [.6, .57, .51], hi = wc.map(c => Math.min(.72, c * .5 + .3));
  // podokapní římsa a pás nad přízemím
  if (!flat) { box(0, L, 0, .16, top - .5, top - .28, hi); box(0, L, 0, .08, top - .62, top - .5, hi); } if (s8 % 3 == 1 && !shop) box(0, L, 0, .05, base + g0 - .1, base + g0 + .02, hi);
  // portál: ostění z umělého kamene kolem dveří
  if (front && !shop && v == OLD || s8 % 5 < 2 && front && !shop) for (let q = Math.min(3, m - 1); q < m; q += 6) { const u = (q + .5) * cw, t = base + .22 + 2 * Math.min(1.32, g0 * .42); for (const s of [-1, 1]) box(u + s * 1.16 - .13, u + s * 1.16 + .13, 0, .12, base - .1, t, st); }
}

export const WALL = `
 // zděné domy a novostavby: omítka, sgrafitový pás, sklepní okénka
 if(st==9.&&!gab){float gr=smoothstep(.03,.006,max(fw.x,fw.y));
  if(nb){c*=1.02;}
  else{float g0b=H/fl;
   if(!zb){wt=3.;c*=.9+.16*ns(vec2(vB.x*.35+sd,v*.45))+.06*ns(vec2(vB.x*1.7,v*.35+sd));vec2 pq=floor(vec2(vB.x/2.3+sd,v/1.9));vec2 pf=fract(vec2(vB.x/2.3+sd,v/1.9));if(h1(pq)>.955)c*=mix(1.,.86+.24*h1(pq+3.),step(.12,pf.x)*step(pf.x,.8)*step(.2,pf.y)*step(pf.y,.75));c=mix(c,c*vec3(.72,.7,.66),smoothstep(1.2,.1,v)*.35*ns(vec2(vB.x*1.3+sd,1.)));}
   float so=h1(vec2(sd,61.));
   if(so<.38&&!shop&&fl>2.5){float y=v-g0b+.3,a=abs(y)-.17,x=vB.x/.34,d=abs(fract(x)-.5)+abs(y)/.34;float md=smoothstep(.12,.03,fw.x),pt=so<.19?step(d,.5)-step(d,.27):step(.5,fract(x+step(0.,y)*.5));vec3 dk=c*vec3(.56,.5,.45),lt=mix(c,vec3(.72,.69,.62),.6);c=mix(c,mix(mix(dk,lt,.45),mix(dk,lt,pt),md),smoothstep(fw.y,-fw.y,a));c=mix(c,lt,ln(abs(y)-.2,.022,fw.y));}
   else if(zb&&so>.72&&!shop){c=mix(c,c*mix(vec3(.72,.62,.52),vec3(.66,.7,.72),step(.86,so)),smoothstep(fw.y,-fw.y,v-g0b+.05));}
   if(!shop){ // řasy na zateplení, stékání pod okapem, větrací mřížky a spodní pás marmolitu
    float cw9=L/max(1.,floor(L/3.)),x9=mod(vB.x,cw9)-cw9*.5,w9=max(fw.x,fw.y),r9=length(vec2(x9-1.24,mod(v,g0b)-g0b*.86));c*=1.-.28*smoothstep(.45,.8,ns(vec2(vB.x*1.9+sd,v*.06))*.55+ns(vec2(vB.x*7.3,v*.12+sd))*.45)*smoothstep(3.5,.3,H-v);
    if(zb){c=mix(c,c*vec3(.68,.73,.6),.5*smoothstep(.48,.8,ns(vec2(vB.x*.4+sd*3.,v*.22))*.6+ns(vec2(vB.x*1.5,v*.5+sd))*.4)*(front?.45:1.));c=mix(c,(sd<128.?vec3(.2,.185,.165):vec3(.17,.175,.18))*mix(1.,.55+.9*h1(floor(vec2(vB.x,v)*95.)),smoothstep(.02,.005,w9)),.95*smoothstep(fw.y,-fw.y,v-.62));}
    if(h1(vec2(floor(vB.x/cw9),sd+5.))>.5){c=mix(c,vec3(.55),smoothstep(.085+w9,.085-w9,r9)*min(1.,.1/w9));c*=1.-.6*smoothstep(.06+w9,.06-w9,r9)*min(1.,.06/w9);}}
   if(!shop){float w=L/max(1.,floor(L/3.));vec2 q=vec2(mod(vB.x,w)-w*.5,v-.4);float o=bx(q,vec2(0.),vec2(.34,.15),fw)*(front?1.-step(.0,-abs(mod(floor(vB.x/w),6.)-3.)):1.);c=mix(c,mix(vec3(.05,.055,.06),vec3(.45,.44,.42),max(ln(q.x,.02,fw.x),smoothstep(.12,.13,max(abs(q.x)-.18,abs(q.y))))),o);}
  }}`;
export const WIN = `
   if(st==9.){int kc=(ii+si)%3;bool fb=front&&!nb&&fl>2.5&&n>2.5&&mod(ci,6.)==min(3.,n-1.);trans=0.;h=vec2(.78,.72);
    if(nb){frm=h1(vec2(sd,63.))<.6?vec3(.13,.14,.15):h1(vec2(sd,63.))<.8?vec3(.84):vec3(.3,.18,.1);dp=.17;if(kc==1){h=vec2(1.05,1.14);ce.y=1.24;}else if(kc==2){h=vec2(.45,.95);mull=0.;}else h.x=1.05;
     float k=h1(vec2(sd,62.)),ak=h1(vec2(sd,64.));vec3 a2=ak<.3?vec3(.2,.21,.22):ak<.5?vec3(.42,.41,.39):ak<.68?vec3(.3,.225,.165):ak<.84?vec3(.47,.385,.26):vec3(.36,.17,.12);if(ak>=.5&&ak<.68){float w=fract(v*7.);a2*=(.92+.14*h1(vec2(floor(v*7.),floor(vB.x*.3+h1(vec2(floor(v*7.),1.))*4.))))*(1.-.35*step(w,.08)*(1.-far));}
     float ma=k<.38?(kc==1?smoothstep(cw*.5,cw*.5-.02,abs(p.x)):0.):k<.62?step(abs(p.y-rh*.55),.72)*step(.5,row)*(kc==2?0.:1.):k<.85?step(row,.5):step(fl-1.5,row);if(shop&&row<.5)ma=0.;c=mix(c,a2*(.94+.1*ns(vB.xy*.5)),ma*.92);}
    else{if(gb)skip=ii!=int(floor(n*.5));
     if(fb&&row>.5){float k=h1(vec2(sd,65.));h=vec2(.5,.55);ce.y=.72;mull=0.;if(zb&&k<.55)c=mix(c,mix(acc(sd),c,.35),smoothstep(1.+fw.x,1.-fw.x,abs(p.x)));else if(!zb&&k<.4){float s=smoothstep(.98+fw.x,.98-fw.x,abs(p.x));c=mix(c,brk(vB.xy,fw,sd),s);}}
     else if(kc==2)h.x=.55;
     if(kc==1&&si%3!=0&&L>13.&&row>.5&&!fb){bb=ce.y-h.y;float t=ce.y+h.y;h.y=(t-.1)*.5;ce.y=.1+h.y;}}
   }`;
export const SURR = `
    if(st==9.&&!nb&&!shop&&!door){float k=h1(vec2(sd,66.)),w=k<.3?.13:.15;vec3 sc=zb?(k<.35?vec3(.76,.75,.71):k<.6?mix(acc(sd),c,.3):k<.75?base*.72:c):k<.3?brk(vB.xy,fw,sd):k<.62?mix(base,vec3(.74,.72,.66),.65):k<.85?mix(vec3(dot(base,vec3(.3,.55,.15))),base,.6)*vec3(.6,.5,.44):c;c=mix(c,sc,bx(p,ce,h+w,fw)*.94);if(!zb&&k>.3&&k<.85)c*=1.-.3*max(bx(p,ce,h+w+.012,fw)-bx(p,ce,h+w-.012,fw),0.);}`;
export const FUN = `vec3 brk(vec2 q,vec2 fw,float sd){vec2 b=vec2(q.x/.26+.5*mod(floor(q.y/.08),2.),q.y/.08),f=abs(fract(b)-.5);float nr=smoothstep(.05,.012,fw.x),mo=mix(.18,max(smoothstep(.46,.48,f.x),smoothstep(.4,.44,f.y)),nr);return mix(mix(vec3(.37,.2,.145),vec3(.29,.155,.115),ns(q*.9+sd))*(1.+.3*(h1(floor(b))-.5)*nr),vec3(.47,.44,.4),mo*.8);}
`;
