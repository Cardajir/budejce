// Školy, úřady, kanceláře, nemocniční pavilony a koleje, které nestaví halls.js: druh stavby je odhad podle velikosti,
// výšky a střechy, jen u několika známých domů je určený. Okna kreslí shader v buildings.js, tady jsou jejich rozměry a díly.
export const CIV = {BAND: 1, CLAD: 2, WARD: 3, GLASS: 4, SMALL: 5, DORM: 6, GRID: 7};
// rozteč oken podle druhu, stejná v shaderu
export const CSP = [0, 2.4, 2.8, 3.2, 1.5, 3, 3, 1.5];
const KNOWN = [[-1785, 299, 6], [-1592, 355, 6], [-1655, 339, 6], [-1191, 1475, 6], [-1753, 462, 4], [-1809, 338, 1], [-1349, 482, 1], [292, 1170, 1], [-116, 777, 7], [-104, 773, 7], [-54, 920, 4], [-49, 955, 4], [-1918, 292, 1], [-189, -1324, 3]];   // koleje, knihovna, fakulta, škola, hotel, kanceláře
// kulturní dům Metropol, jeho kanceláře a sousední stavby ze 70. let: styl v datech je historický dům
export const MODERN = [[308, -350, 2], [260, -337, 2], [258, -328, 2], [279, -358, 1], [358, -268, 1], [344, -310, 1], [368, -332, 1], [230, -327, 2], [317, -438, 3]]; KNOWN.push(...MODERN);
const PAL = [null, [0xe6e0d0, 0xdad6ca, 0xe0d1ae, 0xd6d6d1, 0xe4d8c2, 0xcdc7b8], [0xb7b1a4, 0x8d5b49, 0xa8a7a3, 0xc6b491, 0x737270, 0xd3d0c7], [0xe8e2d2, 0xe4d2a8, 0xebe7dc, 0xdac9b2, 0xd7d9c8], [0x5a5b5b, 0x4a4b4c, 0x6c6a65], [0xd6cfbe, 0xc9c1ae, 0xdedacd, 0xbdb7a8], [0xe6dfcb, 0xe1ddd2, 0xe5d2ac, 0xdad7cc], [0xb7b09a, 0x9ca799, 0xa59d8d, 0xbdbbb2]];
export const civCol = (k, sd) => PAL[k][sd % PAL[k].length];
export function civKind(x, y, glass, A, H, fl, flat, sd) {
  for (const [a, b, k] of KNOWN) if (Math.abs(a - x) < 4 && Math.abs(b - y) < 4) return k;
  const r = (sd * 37 >> 3) % 20; if (A < 150 || H < 3.6 || fl < 2 && A < 400) return 5; if (glass) return fl > 7 ? r < 10 ? 7 : 4 : r < 9 ? 4 : r < 14 ? 2 : 7;
  if (fl < 2) return 3; if (!flat) return A > 700 && r < 8 ? 1 : 3; return H / fl > 4.6 || A < 260 && r < 12 ? 2 : r < 8 ? 1 : r < 13 ? 2 : 3;
}
// vložka do shaderu za výpočet okna: nastaví h, ce, frm, mull, trans, skip a barvu stěny pole; vst = prosklený vstup
export const CIVIC = `bool vst=pk>0&&pk!=5&&front&&!shop&&row<.5&&L>8.&&fl>1.5&&abs((ci-min(floor(n*.5),n-1.))*cw)<2.9;
   if(pk>0){float s1=h1(vec2(sd,61.)),s2=h1(vec2(sd,62.));vec3 ac=mix(acc(sd),vec3(.6,.59,.56),.25)*.8;skip=false;mull=0.;trans=0.;vec2 a=abs(p);frm=s1<.6?vec3(.8):vec3(.24,.25,.26);
    if(pk==1){ // pásová okna: po dvou křídlech plná vložka, parapety hladké nebo barevné
     h=vec2(cw*.5-.05,min(.86,rh*.29));ce.y=min(.95,rh*.3)+h.y;float b=smoothstep(h.y+.06+fw.y,h.y+.06-fw.y,abs(p.y-ce.y));mull=1.;trans=s2<.5?1.:0.;
     if(s2>.62&&p.y<ce.y-h.y)c=mix(c,ac,.75*step(.5,row)*step(ce.y-h.y-.85,p.y));
     if(n>2.5&&mod(ci+floor(sd*.5),3.)==1.){skip=true;vec3 k=s2<.35?vec3(.3,.31,.31):s2<.62?ac:mix(c,vec3(.55),.4);k*=1.-.35*ln(a.x-cw*.25,.012,fw.x);k*=.94+.1*h1(vec2(ci,row)+sd);c=mix(c,k,b);xR=mix(xR,.35,b);}
    }else if(pk==2){ // odvětrávaný obklad: spáry navazují na okna
     vec2 g=vec2(vB.x/(cw*.5),p.y/(rh*.2)),q=(.5-abs(fract(g)-.5))*vec2(cw*.5,rh*.2);float j=max(ln(q.x,.009,fw.x),ln(q.y,.009,fw.y));c*=(1.-.5*j)*(.94+.1*h1(floor(vec2(g.x,g.y+row*5.))+sd));xB=-j*.008;xR=.62;
     h=s2<.5?vec2(cw*.25-.02,rh*.3):vec2(cw*.5-.02,rh*.2);ce.y=s2<.5?rh*.5:rh*.6;mull=s2<.5?0.:1.;frm=vec3(.17,.175,.18);dp=.2;
     if(s2<.5&&!(front&&row<.5))p.x+=cw*.25;
    }else if(pk==3){ // pavilon: omítka, široká trojdílná okna, barevné parapety
     h=vec2(min(cw*.5-.35,1.25),min(.85,rh*.29));ce.y=min(.92,rh*.3)+h.y;mull=1.;trans=1.;frm=vec3(.82);dp=.17;
     if(s2<.45){float k=step(a.x,h.x+.04)*step(p.y,ce.y-h.y)*step(.12,p.y);c=mix(c,s2<.25?ac:c*.74,k*step(.5,row));}else if(s2<.7)c*=1.-.2*step(a.x,cw*.5)*step(abs(p.y-ce.y),h.y+.04);
     c*=1.-.25*ln(p.y,.015,fw.y)*step(.5,row);
    }else if(pk==4){ // novější prosklený dům: pás u stropu, část polí plná
     h=vec2(cw*.5-.03,rh*.5-.24);ce.y=rh*.5+.2;frm=vec3(.13,.135,.14);dp=.07;float k=h1(vec2(ci*3.1+sd,row));if(mod(ci+floor(row*1.5),9.)<6.)k+=.12;vec3 pn=s2<.35?vec3(.5,.49,.46):s2<.6?vec3(.3,.25,.2):s2<.8?mix(ac*.65,vec3(.27),.45):vec3(.2);
     c=mix(c,vec3(.17,.175,.18),.45);c*=1.-.4*ln(p.y-.44,.012,fw.y);if(row>.5&&k<.25){skip=true;c=mix(c,pn*(.93+.1*h1(vec2(ci,row))),step(.44,p.y)*step(a.x,h.x));}xR=.4;
     if(s1>.55&&row>.5&&!skip)c=mix(c,pn,step(p.y,.42));
    }else if(pk==5){ // malá provozní stavba: pár malých oken pod střechou
     h=vec2(.5,.32);ce.y=min(1.95,rh-.75);skip=rn<.5||rh<2.2;frm=s1<.6?vec3(.74):vec3(.3,.22,.15);if(fl>1.5){h=vec2(.55,.62);ce.y=rh*.56;skip=rn<.2;}
    }else if(pk==6){ // kolej: panely po třech metrech, okna pokojů, barevné pásy
     h=vec2(min(cw*.33,1.02),min(.74,rh*.27));ce.y=rh*.31+h.y;mull=1.;frm=vec3(.82);dp=.16;ac*=.86;float w=step(a.x,h.x+.02),b=step(abs(p.y-ce.y),h.y);if(s2<.5)c=mix(c,ac,.8*(1.-w)*b*step(.5,row));else c=mix(c,ac,.8*w*step(p.y,ce.y-h.y)*step(.5,row));
     c*=1.-.22*max(ln(a.x-cw*.5,.02,fw.x),ln(p.y,.02,fw.y));if(row<.5)c*=.7;
    }else{ // lehký obvodový plášť ze 70. let: hliníkový rošt a neprůhledné parapety
     h=vec2(cw*.5-.05,min(.82,rh*.27));ce.y=rh*.6;frm=vec3(.5,.5,.49);dp=.05;trans=s2<.5?1.:0.;c*=.92+.12*h1(vec2(ci,row)+sd);c=mix(c,vec3(.36,.36,.355),max(ln(a.x-cw*.5,.035,fw.x),max(ln(abs(p.y-ce.y)-h.y-.03,.03,fw.y),ln(p.y,.03,fw.y))));xR=mix(.3,.45,step(cw*.5-.04,a.x));if(row<.5)c*=.6;
    }
    if(vst){skip=false;p=vec2(vB.x-(ci+.5)*cw,v);float g=min(2.7,rh-.35);h=vec2(cw*.5-.02,g*.5-.05);ce=vec2(0.,g*.5+.06);frm=vec3(.16,.165,.17);mull=cw>2.?1.:0.;trans=1.;dp=.12;}
   }`;
// díly jedné stěny zblízka: atika, parapety, lišty pláště, vstup se stříškou
export function civWall({pk, s8, L, m, cw, fl, g0, fh, base, top, H, flat, front, shop, x0, x1, blind, box, slab, wc, acc, zinc, mobile}) {
  const glass = pk == 4 || pk == 7, wl = pk == 4 ? [.13, .135, .14] : wc.map(v => v * .64), al = pk == 7 ? [.3, .3, .295] : [.12, .125, .13];
  if (flat) { const h = pk == 5 ? .12 : .42; box(-.03 * x0, L + .03 * x1, -.26, .03, top - .03, top + h, wl); box(-.09 * x0, L + .09 * x1, -.32, .09, top + h, top + h + .07, zinc, 1); }
  if (L < 2.4 || pk == 5) return;
  const mid = Math.min(m >> 1, m - 1), uc = (mid + .5) * cw, gate = front && !shop && L > 8 && fl > 1, open = u => gate && Math.abs(u - uc) < 2.9;
  if (!blind) for (let r = 0; r < fl; r++) { const y = base + (r ? g0 + (r - 1) * fh : 0), rh = r ? fh : g0;
    if (glass) { if (r) slab(0, L, .07, y - .03, y + .05, al); continue; }
    if (r < 1 && (front || shop)) continue;
    if (pk == 1) slab(.04, L - .04, .06, y + Math.min(.95, rh * .3) - .06, y + Math.min(.95, rh * .3) - .01, zinc);
    else if (!mobile && pk != 2) { const hw = pk == 3 ? Math.min(cw * .5 - .35, 1.25) : Math.min(cw * .33, 1.02), s = y + (pk == 3 ? Math.min(.92, rh * .3) : rh * .31); for (let q = 0; q < m; q++) slab((q + .5) * cw - hw - .05, (q + .5) * cw + hw + .05, .1, s - .06, s - .01, zinc); } }
  if (glass && !blind) for (let q = 0; q <= m; q++) { const u = Math.min(L - .03, Math.max(.03, q * cw)); slab(u - .03, u + .03, pk == 4 ? .1 : .06, base + (open(u) || shop ? g0 : .1), top, al); }
  if (gate) { const w = Math.min(L / 2 - .1, 3.1), y = base + Math.min(2.7, g0 - .35) + .06, c = s8 % 3 ? acc.map(v => v * .62) : [.4, .4, .39], d = 1.5; box(uc - w, uc + w, 0, d, y, y + .24, c); box(uc - w - .03, uc + w + .03, 0, d + .03, y + .24, y + .29, zinc, 1); for (const s of [-1, 1]) box(uc + s * 1.5 - .3, uc + s * 1.5 + .3, .5, .75, y - .03, y + .01, [.75, .75, .72]);
    box(uc - 2.2, uc + 2.2, 0, .95, base - .3, base + .07, [.46, .45, .43]); if (cw < 2 || w > 2) box(uc + 1.3, uc + 1.75, 0, .04, base + 1.35, base + 1.75, [.62, .62, .6], 1); }
}
// technika na střeše: jednotky vzduchotechniky, potrubí a výlez
export function civRoof(ok, blk, y, hu, hv, s8, area, mobile) {
  const G = [.5, .505, .5], D = [.1, .1, .105]; let k = 0; const N = Math.min(mobile ? 2 : 5, 1 + area / 400 | 0);
  for (let j = 0; j < 14 && k < N; j++) { const u = hu * (((j * 47 + s8 * 13) % 100) / 60 - .83), v = hv * (((j * 71 + s8 * 7) % 100) / 80 - .62); if (Math.abs(u) < 4 && Math.abs(v) < 3.6 || !ok(u, v, 2.3)) continue; k++;
    if ((j + s8) % 3) { blk(u, v, 1.3, .7, y + .18, y + 1.35, G); blk(u - .55, v, .4, .4, y + 1.35, y + 1.42, D); blk(u + .55, v, .4, .4, y + 1.35, y + 1.42, D); blk(u, v, 1.2, .55, y, y + .18, D); }
    else { blk(u, v, .32, 1.7, y + .25, y + .8, [.55, .56, .56]); blk(u, v + 1.6, .32, .32, y, y + 1.25, [.55, .56, .56]); } }
}
