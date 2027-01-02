// Stáří a výbava průčelí starších domů: odstín nátěru, stíny pod římsami, vlhkost, zatékání, opravené fleky, okapové svody, skříňky a čísla domů.
// Vše je odhad podle semínka domu; jen čísla v data/cisla.json jsou skutečná (OSM), ostatní cedulky zůstávají prázdné.
// Nátěr: bledé pastely se rozejdou do sytějších, zašedlých a tmavších odstínů; barvu z mapy neměnit
export const tint = (col, sd, st) => {
  const r = k => { const x = Math.sin(sd * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }, a = r(1), m = col.r * .3 + col.g * .55 + col.b * .15, k = (st == 1 || st == 8 ? .68 : .78) + .36 * r(2), s = a < .3 ? .45 : a < .62 ? 1 : 1.4, w = (r(3) - .5) * .1;
  col.setRGB(Math.max(.02, (m + (col.r - m) * s) * k * (1 + w)), Math.max(.02, (m + (col.g - m) * s) * k), Math.max(.02, (m + (col.b - m) * s) * k * (1 - w)));
};
// uvnitř okna: sklo i rám jsou nahoře a po stranách ve stínu ostění, zeď pod parapetem v měkkém stínu
export const REVEAL = `{float a=near*win*max(.55*smoothstep(.36,.0,e.y+(q.y>ce.y?0.:9.)),.34*smoothstep(.15,.0,e.x));c*=1.-a;xS*=1.-a;xE*=1.-a*(1.-night);
 float y=ce.y-h.y-.085-p.y;c*=1.-.24*near*step(0.,y)*exp(-max(y,0.)*5.)*smoothstep(h.x+.3,h.x,abs(p.x-ce.x));}`;
// zeď mimo okna (wk je v oknech a dveřích nula)
export const PATINA = `{float od=gab||blind||plain?0.:orn?1.:st==0.&&ht!=2&&ht!=4||st==9.&&!nb&&!zb?.65*(1.-.5*cl):0.;od*=1.-smoothstep(.12,.45,max(fw.x,fw.y));if(od>.01){
  float wm=smoothstep(.05,.45,wk)*od,ag=mix(.45,1.,h1(vec2(sd,86.))),y=(dec?H-.75:H-.32)-v,a=1.;
  if(y>0.)a*=1.-.36*exp(-y*1.5)-.16*exp(-y*7.);if(dec&&fl>1.5&&v<g0-.16)a*=1.-.34*exp(-(g0-.16-v)*4.5);a*=1.-.36*exp(-v*1.9);c*=mix(1.,a,od);
  if(wm>.01){
   // vzlínající vlhkost s nerovným okrajem a světlou čarou solí
   float k=smoothstep(.12,.7,h1(vec2(sd,82.)))*wm*(shop?0.:1.);if(k>.01&&v<3.){float n=ns(vec2(vB.x*.75+sd,3.))-.5,t=v-(.75+.8*h1(vec2(sd,81.))+n*1.3+(ns(vB.xy*3.3+sd)-.5)*.4);c*=mix(vec3(1.),vec3(.6,.56,.5),k*smoothstep(.1,-.3,t));c=mix(c,vec3(.6,.59,.56),k*.3*exp(-t*t*190.)*smoothstep(.35,.65,ns(vB.xy*5.)));}
   // zatékání od okapu: pár různě dlouhých pruhů
   if(y>0.){float i=floor(vB.x/1.9),r=h1(vec2(i,sd+83.)),l=.7+3.6*r*r,x=vB.x-(i+.25+.5*h1(vec2(i,sd+84.)))*1.9+.12*(ns(vec2(y*1.3,i+sd))-.5),b=.06+.16*fract(r*17.);float s=step(.35,h1(vec2(i,sd+85.)))*smoothstep(b,b*.2,abs(x))*smoothstep(l,l*.15,y);c*=1.-wm*ag*.62*s*(.45+.75*ns(vec2(vB.x*26.,y*.9)));}
   // opravené fleky: nová omítka bez nátěru, kraj s tenkou spárou
   if(h1(vec2(sd,87.))<.6){vec2 g=vec2(3.4,2.3),i=floor((vB.xy+sd*.7)/g);float r=h1(i+sd);if(r<.4){vec2 u=fract((vB.xy+sd*.7)/g)*g-g*(.38+.24*vec2(fract(r*31.),fract(r*57.))),z=vec2(.35+.75*fract(r*97.),.25+.55*fract(r*131.)),d=abs(u)-z;float e=max(d.x,d.y)+length(max(d+.12,0.))*.35+(ns(vB.xy*2.6+r*9.)-.5)*.3+(ns(vB.xy*11.)-.5)*.05,f=smoothstep(.012+fw.x,-.012-fw.x,e),l=dot(c,vec3(.3,.55,.15));
     c=mix(c,r<.24?mix(vec3(l),c,.35)*(r<.12?1.16:.84):c*vec3(1.1,1.08,1.05),f*wm*.95);c*=1.-.22*wm*ag*smoothstep(.02+fw.x,0.,abs(e))*(1.-smoothstep(.01,.04,fw.x));wk+=.5*f*wm*step(.05,wk);}}
   // přetřený pruh v dosahu ruky
   if(front&&!shop&&v<2.1&&h1(vec2(sd,88.))<.3){float i=floor(vB.x/5.3),r=h1(vec2(i,sd+89.));vec2 d=abs(vec2(vB.x-(i+.3+.4*r)*5.3,v-1.15))-vec2(.5+.9*fract(r*13.),.4+.3*fract(r*29.));c*=1.-.13*wm*step(.35,r)*smoothstep(.02+fw.x,-.02,max(d.x,d.y)+(ns(vB.xy*9.)-.5)*.06);}
  }}}`;
// okapový svod: zkosená roura s objímkami, dole u části domů litinový kus; u střech s přesahem koleno k okapu
export function spout({quad, w, nn, tn, u, base, top, gut, s8, dec, orn, mobile}) {
  const seg = (a, b, k, c) => { const P = [[-.055, .02], [-.032, .125], [.032, .125], [.055, .02]].map(([x, d]) => [u + x * k, .075 + (d - .075) * k]), N = [tn.map((t, j) => nn[j] * .4 - t * .9), nn, tn.map((t, j) => nn[j] * .4 + t * .9)]; for (let j = 0; j < 3; j++) quad(w(...P[j], a), w(...P[j + 1], a), w(...P[j + 1], b), w(...P[j], b), N[j], c, 1); if (k > 1) { quad(w(...P[0], b), w(...P[1], b), w(...P[2], b), w(...P[3], b), [0, 1, 0], c, 1); } };
  const lit = orn && s8 % 3, y0 = base + (lit ? 1.3 : 0), y1 = top - (dec ? .5 : .75), iron = [.085, .08, .075]; if (y1 < y0 + 1) return; seg(y0, y1, 1, gut); if (lit) { seg(base - .1, y0, 1.14, iron); seg(y0 - .09, y0 + .03, 1.45, iron); }
  for (let y = y0 + .9, n = 0; y < y1 - .3 && n < (mobile ? 3 : 9); y += 2.05, n++) seg(y, y + .045, 1.34, gut.map(v => v * .72));
  if (!dec) { const d = orn ? .34 : .5, h = top - .34; for (const [x, n] of [[-.05, tn.map(v => -v)], [.05, tn]]) quad(w(u + x, .03, y1 - .05), w(u + x, .125, y1 - .05), w(u + x, d + .05, h), w(u + x, d - .06, h), n, gut, 1); quad(w(u - .05, .125, y1 - .05), w(u + .05, .125, y1 - .05), w(u + .05, d + .05, h), w(u - .05, d + .05, h), nn, gut, 1); }
}
// skříňka plynu s větráním a elektroměrová skříň mezi okny vedle vchodu; q osa vchodu, gap volné místo mezi okny
export function boxes({slab, quad, w, nn, s8, m, q, cw, gap, base, zat, skip, mobile}) {
  const j = q + 2 < m ? q + 2 : q > 1 ? q - 1 : 0, u = j * cw; if (!j || gap < .8 || skip(u)) return; const p = w(u, .3, 0), y = zat(p[0], -p[2]) + .13; if (y - base > .6 || y < base - .4) return;
  const gas = s8 % 3 > 0, el = s8 % 4 < 2, two = gas && el && gap > 1.2, one = (c, hw, y0, y1, k) => { slab(c - hw - .035, c + hw + .035, .018, y0 - .035, y1 + .035, [.3, .29, .275]); slab(c - hw, c + hw, .035, y0, y1, k); if (!mobile) quad(w(c + hw - .07, .037, (y0 + y1) / 2 - .03), w(c + hw - .045, .037, (y0 + y1) / 2 - .03), w(c + hw - .045, .037, (y0 + y1) / 2 + .03), w(c + hw - .07, .037, (y0 + y1) / 2 + .03), nn, [.05, .05, .05], 1); };
  if (gas) { const c = u - (two ? .3 : 0), k = [[.41, .39, .33], [.45, .33, .09], [.34, .35, .35], [.28, .22, .16]][(s8 >> 2) % 4]; one(c, .24, y + .42, y + .9, k); if (!mobile) for (const h of [.47, .5, .53, .8, .83]) quad(w(c - .14, .037, y + h), w(c + .1, .037, y + h), w(c + .1, .037, y + h + .012), w(c - .14, .037, y + h + .012), nn, [.06, .06, .055]); }
  if (el && (two || !gas)) one(u + (two ? .29 : 0), .19, y + .55, y + 1.15, s8 % 5 ? [.38, .39, .385] : [.32, .35, .3]);
}
// skutečná čísla domů z mapy: [popisné, orientační] podle pořadí domu v datech
export const CISLA = new Map();
export async function loadNumbers(url = 'data/cisla.json') { try { const r = await fetch(url); if (r.ok) for (const [i, a, b] of (await r.json()).d) CISLA.set(i, [a, b]); } catch (e) { console.warn(e.message); } }
// číslo visí na domě jen jednou: na nejdelší stěně s podnikem, jinak na nejdelší do ulice
export const numE = (i, e, n, kind, pt) => { if (!CISLA.has(i)) return false; let be = -1, bv = 0; for (let j = 0; j < n; j++) { const [a, b] = pt(j), [c, d] = pt(j + 1), v = kind(j) * 1e4 + (kind(j) ? Math.hypot(c - a, d - b) : 0); if (v > bv) { bv = v; be = j; } } return be == e; };
// cedulky na zdi: červená popisné, modrá orientační; put(roh[4], uv nebo null, písmo, podklad) kreslí jednu plochu nápisu
export function plates(i, u, y, {w, at, put}) {
  const n = CISLA.get(i); if (!n) return; const W = [.9, .9, .88];
  n.forEach((s, k) => { if (!s) return; const bg = k ? [.02, .05, .2] : [.3, .022, .025], h = y + k * .21, Q = (a, b, lo, hi, d) => [w(a, d, lo), w(b, d, lo), w(b, d, hi), w(a, d, hi)]; put(Q(u - .135, u + .135, h - .092, h + .092, .014), null, W, [.66, .66, .66]); put(Q(u - .12, u + .12, h - .077, h + .077, .018), null, W, bg);
    const g = [...s].map(c => at.get(c + '\n')).filter(Boolean), tw = g.reduce((t, a) => t + a[2] - 12, 0), f = Math.min(.17 / 32, .21 / tw); let x = u - tw * f / 2; for (const a of g) { const b = x + (a[2] - 12) * f; put(Q(x, b, h - 16 * f, h + 16 * f, .022), [a[0] + 6, a[1], a[2] - 12, a[3], a[4]], W, bg); x = b; } });
}
