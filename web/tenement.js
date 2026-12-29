// Činžovní domy let 1880 až 1935: historizující, secesní, meziválečné hladké a prosté domy z dvacátých let.
// Druh nesou horní dva bity semínka. Rozměry oken a podmínky mají shader (TEN) i prostorové díly (facade) stejné, měnit společně.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), frac = x => x - Math.floor(x);
// druh podle vzdálenosti od středu a výšky podlaží: nižší patra a okraj města jsou spíš meziválečné; je to odhad
export const kindOf = (sd, dc, ph) => { const r = frac(Math.sin(sd * 12.9898) * 43758.5453), s = clamp((dc - 450) / 900 + (3.3 - ph) * .7, 0, 1), old = .5 - .42 * s, sec = old + .27 - .19 * s, tw = sec + .15 + .13 * s; return r < old ? 0 : r < sec ? 1 : r < tw ? 3 : 2; };
// okno: [půlka šířky, půlka výšky, střed nad podlahou, končí pod hlavní římsou]
export const win = (ty, r, rh, cw, fl) => {
  const h = [.95, .98, .74, .86][ty], k = [.3, .32, .25, .3][ty], hw = Math.min([.52, .6, .92, .54][ty], cw * (ty == 2 ? .36 : .46)); let hh = Math.min(h, rh * k), cy = rh * [r ? .5 : .55, .52, .55, .54][ty]; const y = rh - (ty == 2 ? .6 : 1.2);
  if (r && r == fl - 1 && cy + hh > y) { const a = Math.min(cy - hh, .5); hh = Math.max(.35, (y - a) / 2); cy = y - hh; return [hw, hh, cy, true]; } return [hw, hh, cy, false];
};
export const TEN = `
void tenW(int ty,float row,float rh,float cw,float fl,out vec2 h,out vec2 ce){h=ty==0?vec2(.52,min(.95,rh*.3)):ty==1?vec2(.6,min(.98,rh*.32)):ty==2?vec2(.92,min(.74,rh*.25)):vec2(.54,min(.86,rh*.3));h.x=min(h.x,cw*(ty==2?.36:.46));ce=vec2(0.,rh*(ty==0?(row<.5?.55:.5):ty==1?.52:ty==2?.55:.54));
 float y=rh-(ty==2?.6:1.2);if(row>.5&&row>fl-1.5&&ce.y+h.y>y){float a=min(ce.y-h.y,.5);h.y=max(.35,(y-a)*.5);ce.y=y-h.y;}}
vec3 tenB(vec2 v,float sd,float f){vec2 q=vec2(v.x*3.9+.5*mod(floor(v.y*13.),2.),v.y*13.),b=abs(fract(q)-.5);float n=smoothstep(.05,.012,f),m=mix(.2,max(smoothstep(.455,.475,b.x),smoothstep(.4,.44,b.y)),n);return mix(mix(vec3(.45,.24,.175),vec3(.38,.19,.14),ns(v*.8+sd))*(1.+.26*(h1(floor(q))-.5)*n),vec3(.47,.43,.38),m*.75);}
// výzdoba kolem okna; w.xy výška oken řady (spodek, vršek), i balkonové dveře drží pás
vec3 tenD(vec3 c,vec3 trim,int ty,int si,float ci,float row,float rh,float cw,float fl,vec2 p,vec2 h,vec2 ce,vec2 w,float ar,bool stw,bool bal,vec2 fw,vec2 uv,float sd,float L){
 float ax=abs(p.x),yt=ce.y+h.y,yb=ce.y-h.y;bool up=row>.5,low=up&&row>fl-1.5;
 if(ty==2){int k=(si>>2)&3;float bd=smoothstep(w.x-fw.y,w.x+fw.y,p.y)*smoothstep(w.y+fw.y,w.y-fw.y,p.y)*(stw?step(h.x+.16,ax):1.);if(up&&k<3)c=mix(c,k==0?tenB(uv,sd,fw.x):k==1?c*.72:c*(.82+.12*smoothstep(.3,.36,abs(fract(p.y*5.)-.5))),bd);
  if(up)c=mix(c,trim*.95,max(ln(p.y-w.x+.06,.06,fw.y),ln(p.y-w.y-.06,.06,fw.y))*(stw?step(h.x+.16,ax):1.)*.9);if(stw)c=mix(c,trim*.92,step(ax,h.x+.14));return c;}
 float t=ty==3?.1:.15,m=smoothstep(h.x+t+fw.x,h.x+t-fw.x,ax)*step(yb,p.y)*smoothstep(fw.y,-fw.y,p.y-yt-t+ar*min(1.,ax*ax/(h.x*h.x)));c=mix(c,trim,m*.9);if(!up)return c;
 float pn=ax-h.x+.04,bot=yb-.24;if(!bal&&(ty==3||ty==0&&(si>>3)%3==0)&&bot>.45){float in_=smoothstep(fw.x,-fw.x,pn)*step(.2,p.y)*step(p.y,bot);c=mix(c,ty==3?c*.9:trim,in_*.9);}
 if(ty==0&&!low){float a=h.x+.24,cr=bx(p,vec2(0.,yt+.2),vec2(a,.05),fw);c=mix(c,trim*1.03,cr);c*=1.-.3*bx(p,vec2(0.,yt+.12),vec2(a,.03),fw);
  if(row<1.5&&rh-yt>.56){float x=ax/a,q=p.y-yt-.25;c=mix(c,trim,step(0.,q)*step(x,1.)*smoothstep(fw.y,-fw.y,q-.3*(int(ci)%2==1?1.-x*x:1.-x)));}}
 if(ty==1){if((si&4)>0&&!bal&&yb>.72){vec2 u=vec2(p.x,p.y-.2)/.11;float in_=smoothstep(fw.x,-fw.x,pn)*step(.2,p.y)*step(p.y,yb-.2);vec3 g=(si>>4)%3==0?vec3(.125,.155,.14):(si>>4)%3==1?vec3(.14,.16,.185):vec3(.26,.21,.14);g*=.85+.3*h1(floor(u)+sd);g=mix(g,vec3(.6,.57,.5),max(smoothstep(.42,.47,abs(fract(u.x)-.5)),smoothstep(.42,.47,abs(fract(u.y)-.5)))*smoothstep(.022,.007,fw.x)*.7);c=mix(c,g,in_);}
  if((si&7)>2&&uv.x>.4&&uv.x<L-.4){float r=length(vec2(ax-cw*.5,p.y-yt+.12));c=mix(c,trim,max(ln(r-.15,.03,fw.x),step(r,.07))*step(fw.x,.1));c=mix(c,trim,max(ln(ax-cw*.5,.025,fw.x),max(ln(ax-cw*.5+.1,.02,fw.x),0.))*step(p.y,yt-.27)*step(yt-1.25,p.y)*.9);}}
 return c;}`;

// prostorové díly jedné stěny; k: míry stěny a kreslicí funkce z cell() v buildings.js
export function facade(k) {
  const {ty, s8, fl, L, m, cw, g0, fh, base, top, front, shop, trim, wc, gut, mobile, slab, box, cut, quad, w, nn, off, shift} = k, sill = [.55, .54, .51];
  if (L <= 2.3) return; const mid = Math.min(m >> 1, m - 1), y0 = r => base + (r ? g0 + (r - 1) * fh : 0), brick = [.4, .215, .155];
  // oblouk nad oknem: lišta podle stejné paraboly jako ve shaderu
  const arch = (uc, hw, y, ar, t, d) => { const n = mobile ? 4 : 8, a = hw + t, f = x => y - ar * Math.min(1, (x / hw) ** 2); for (let j = 0; j < n; j++) { const p = -a + 2 * a * j / n, q = -a + 2 * a * (j + 1) / n, P = f(p), Q = f(q), l = Math.hypot(q - p, Q - P), up = [(P - Q) / l * nn[2], (q - p) / l, (Q - P) / l * nn[0]]; quad(w(uc + p, d, P), w(uc + q, d, Q), w(uc + q, d, Q + t), w(uc + p, d, P + t), nn, trim); quad(w(uc + p, 0, P + t), w(uc + p, d, P + t), w(uc + q, d, Q + t), w(uc + q, 0, Q + t), up, trim); quad(w(uc + p, 0, P), w(uc + q, 0, Q), w(uc + q, d, Q), w(uc + p, d, P), up.map(v => -v), trim); } };
  for (let r = shop ? 1 : 0; r < fl; r++) {
    const rh = r ? fh : g0, [hw, hh, c0, low] = win(ty, r, rh, cw, fl), cy = y0(r) + c0, yb = cy - hh, yt = cy + hh; if (yt > top - .3) continue; const last = r == fl - 1;
    const stw = q => ty == 2 && front && !shop && r && q == mid && m > 2 && s8 % 2 == 0, bal = q => front && r && r < 3 && q == mid && m > 2 && L > 6 && s8 % 4 == 1;
    // pásová okna: lišty přes celou stěnu, u schodiště přerušené
    if (ty == 2 && front && r) for (const h of [yb - .1, yt + .02]) { const c = (mid + .5) * cw, g = .16 + Math.min(.62, cw * .3), seg = stw(mid) ? [[0, c - g], [c + g, L]] : [[0, L]]; for (const [a, b] of seg) { let u = a; for (let q = 0; q <= m; q++) { const e = q == m ? b : clamp(q * cw, a, b), z = e > u && off((u + e) / 2), hit = z && cy - base > z[4] && cy - base < z[5]; if (hit) { slab(u, e, z[3] + .06, h, h + .08, trim); } else if (e > u) slab(u, e, .06, h, h + .08, trim); u = Math.max(u, e); } } }
    for (let q = 0; q < m; q++) {
      if (!r && front && q == mid) continue; const uc = (q + .5) * cw, bz = off(uc), B = bal(q), a = hw + .24; shift(bz && cy - base > bz[4] && cy - base < bz[5] ? bz[3] : 0);
      if (stw(q)) { const x = Math.min(.62, cw * .3); for (const s of [-1, 1]) slab(uc + s * (x + .07) - .07, uc + s * (x + .07) + .07, .07, y0(r) - (r == 1 ? .1 : 0), last ? y0(r) + rh - .5 : y0(r) + rh, trim); if (last) slab(uc - x - .14, uc + x + .14, .09, y0(r) + rh - .5, y0(r) + rh - .4, trim); continue; }
      if (!B) slab(uc - hw - .1, uc + hw + .1, front ? .13 : .1, yb - .085, yb - .015, front && ty != 2 ? trim : sill); if (!front || ty == 2) continue;
      // šambrána
      const t = ty == 3 ? .1 : .15, ar = ty == 1 && r ? s8 & 8 ? .34 : .16 : 0, e = B ? y0(r) : yb; for (const s of [-1, 1]) slab(uc + s * (hw + t / 2) - t / 2, uc + s * (hw + t / 2) + t / 2, .045, e, yt - ar + (ar ? .02 : t), trim); if (ar) arch(uc, hw, yt, ar, t, .06); else slab(uc - hw, uc + hw, .045, yt, yt + t, trim);
      if (!r) { if (ty == 0 && !mobile) cut([[uc - .09, yt - .02], [uc + .09, yt - .02], [uc + .14, yt + .26], [uc - .14, yt + .26]], .1, trim); continue; }
      if (ty == 0 && !low) { slab(uc - a, uc + a, .16, yt + .15, yt + .25, trim); if (r == 1 && rh - c0 - hh > .56) { const y = yt + .25; cut(q % 2 ? [[uc - a, y], [uc + a, y], ...[1, 2, 3, 4, 5, 6, 7].map(j => { const x = 1 - j / 4; return [uc + a * x, y + .3 * (1 - x * x)]; })] : [[uc - a, y], [uc + a, y], [uc, y + .3]], .14, trim); } if (!mobile && r < 3) for (const s of [-1, 1]) slab(uc + s * (hw + .1) - .06, uc + s * (hw + .1) + .06, .12, yt - .08, yt + .15, trim); }
      if (ty == 0 && (s8 >> 3) % 3 == 0 && !B && c0 - hh > .69 && !mobile) slab(uc - hw + .04, uc + hw - .04, .03, y0(r) + .2, yb - .24, trim);
      if (ty == 1 && !mobile) cut([[uc - .08, yt - .03], [uc + .08, yt - .03], [uc + .13, yt + .27], [uc - .13, yt + .27]], .11, trim);
      if (B) for (const s of [-1, 1]) { const x = uc + s * .7; box(x - .09, x + .09, 0, .6, y0(r) - .34, y0(r) - .16, trim); box(x - .09, x + .09, 0, .3, y0(r) - .58, y0(r) - .34, trim); }
    }
    shift(0);
  }
  if (!front) return;
  // vchod
  const uc = (mid + .5) * cw, dz = off(uc), h = base + .12 + 2 * Math.min(1.32, g0 * .42); shift(dz && !dz[4] ? dz[3] : 0);
  if (!shop && ty == 1) { for (const s of [-1, 1]) { const x = uc + s * .88; box(x - .12, x + .12, 0, .12, base, h + .1, trim); box(x - .15, x + .15, 0, .17, base, base + .5, trim); } const a = 1.1; if (h + .62 < base + g0) cut([[uc - a, h + .02], [uc + a, h + .02], ...[1, 2, 3, 4, 5, 6, 7].map(j => { const x = 1 - j / 4; return [uc + a * x, h + .14 + .42 * (1 - x * x)]; })], .14, trim); else box(uc - a, uc + a, 0, .2, h + .06, h + .2, trim); }
  if (!shop && ty == 2) { for (const s of [-1, 1]) { const x = uc + s * .93; box(x - .17, x + .17, 0, .05, base, h + .08, s8 & 4 ? brick : wc.map(v => v * .7)); } box(uc - 1.2, uc + 1.2, 0, .95, h + .08, h + .2, [.56, .55, .53]); box(uc - 1.22, uc + 1.22, 0, .97, h + .19, h + .22, gut, 1); }
  shift(0);
}

// střecha nad uličním průčelím: mansarda s vikýři, nebo secesní štít; R jsou rohy sedlové střechy od středu domu. Vrátí true, když je tu mansarda.
export function attic({ty, s8, L, m, cw, top, R, wx, wy, nx, ny, trim, wc, rc, gut, mobile, box, cut, quad, tri, w, tn, shift}) {
  wc = wc.map(v => v * .67); if (ty > 1 || L < 7 || m < 3 || (s8 >> 2) % 3 > 1) return false; const rh = R[4][2]; if (rh < 1.6) return false;
  for (const [p, q, c, d] of [[R[0], R[1], R[5], R[4]], [R[2], R[3], R[4], R[5]]]) {
    const ex = (p[0] + q[0]) / 2, ey = (p[1] + q[1]) / 2, ux = (c[0] + d[0]) / 2 - ex, uy = (c[1] + d[1]) / 2 - ey, ul = Math.hypot(ux, uy) || 1; if (-(ux * nx + uy * ny) / ul < .96 || Math.abs((ex - wx) * nx + (ey - wy) * ny) > 1.2) continue;
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]), kk = rh / ul, hip = Math.hypot(c[0] - d[0], c[1] - d[1]) < len * .9;
    if ((s8 >> 2) % 3 == 0) { if (ty != 1) return false;
      // štít s obloukem a kulatým oknem, za ním krátká stříška ke hřebeni
      const a = Math.min(L * .2, 2.2), hh = Math.min(2.3, rh * .85), D = Math.min(hh / kk, 3.2), uc = L / 2, o = (r, y, e) => Array.from({length: 11}, (_, j) => { const t = j * Math.PI / 10; return [uc + r * Math.cos(t), y + e * Math.sin(t)]; }); shift(-D);
      cut([[uc - a, top - .02], [uc + a, top - .02], ...o(a, top + .35, hh - .35)], D + .06, wc); shift(0);
      const e = o(a, top + .35, hh - .35); for (let j = 0; j < 10; j++) { const [p, q] = [e[j], e[j + 1]], P = [uc + (p[0] - uc) * 1.05, p[1] + .1], Q = [uc + (q[0] - uc) * 1.05, q[1] + .1]; quad(w(p[0], .12, p[1]), w(P[0], .12, P[1]), w(Q[0], .12, Q[1]), w(q[0], .12, q[1]), [nx, 0, -ny], trim); quad(w(P[0], .12, P[1]), w(P[0], -D, P[1]), w(Q[0], -D, Q[1]), w(Q[0], .12, Q[1]), [nx * .2, .98, -ny * .2], gut, 1); }
      const g = (r, col, z) => cut(Array.from({length: 14}, (_, j) => [uc + r * Math.cos(j * Math.PI / 7), top + hh * .5 + r * Math.sin(j * Math.PI / 7)]), z, col); g(.48, trim, .1); g(.34, [.05, .06, .075], .12); return false; }
    // mansarda: strmá spodní část, nahoře mírný sklon až k původní střeše
    const h = 2.25, i0 = .7, s = (h - .2 * i0) / (kk - .2); if (hip || kk < .3 || s > ul * .96 || L < len * .8) return false; const y1 = top + kk * s, up = [nx * .95, .3, -ny * .95], A = [w(0, .02, top), w(0, -i0, top + h), w(0, -s, y1)], B = [w(L, .02, top), w(L, -i0, top + h), w(L, -s, y1)];
    quad(A[0], B[0], B[1], A[1], up, rc, 3); quad(A[1], B[1], B[2], A[2], [nx * .2, .98, -ny * .2], rc, 3); tri(...A, tn.map(v => -v), wc, 0); tri(B[0], B[2], B[1], tn, wc, 0); tri(A[0], A[2], w(0, -s, top), tn.map(v => -v), wc, 0); tri(B[0], w(L, -s, top), B[2], tn, wc, 0); box(0, L, -i0 - .04, -i0 + .07, top + h - .06, top + h + .05, gut, 1);
    for (let q = 0; q < m; q++) { if (m > 4 && (q + (m >> 1)) % 2) continue; const uc = (q + .5) * cw; box(uc - .58, uc + .58, -.75, -.08, top + .38, top + 1.8, trim); box(uc - .4, uc + .4, -.1, -.06, top + .56, top + 1.62, [.05, .06, .075], 1); if (!mobile) { box(uc - .025, uc + .025, -.08, -.04, top + .56, top + 1.62, [.7, .7, .68]); box(uc - .4, uc + .4, -.08, -.04, top + 1.24, top + 1.29, [.7, .7, .68]); } shift(-1); cut([[uc - .74, top + 1.8], [uc + .74, top + 1.8], [uc, top + 2.2]], .98, gut); shift(0); cut([[uc - .74, top + 1.8], [uc + .74, top + 1.8], [uc, top + 2.2]], 0, trim); }
    return true;
  }
  return false;
}
