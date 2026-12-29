// Výlohy: vnitřek obchodu kreslí shader (průsečík pohledu s místností), dřevěný portál kolem staví buildings.js.
// Barvy portálů a rozměry výloh jsou stejné ve shaderu i v prostorových dílech. Zboží i zařízení jsou smyšlené, druh podniku je z OSM.
export const FRONTS = [[.05, .09, .075], [.045, .06, .1], [.2, .115, .06], [.5, .47, .4], [.16, .035, .035], [.035, .035, .038], [.13, .16, .15], [.32, .21, .12]];
export const portal = s8 => s8 % 4 == 3 ? null : FRONTS[(s8 >> 2) % 8];
// Rozdělení stěny s obchody na pole (asi 3,4 m): sousední pole patří jednomu podniku, zbylá mají obyčejné okno nebo domovní dveře.
// shops: [místo na stěně, číslo podniku, druh]; vrací pole {s číslo podniku nebo -1, k druh, pc poloha v podniku} a rozsahy podniků v metrech
const WIDE = [2, 2, 2, 2, 2, 1, 3, 2, 1, 2, 2, 3, 1];
export function bays(L, shops, whole) {
  const n = whole ? +whole : Math.max(1, Math.floor(L / 3.4)), w = L / n, own = new Array(n).fill(-1), S = [...shops].sort((a, b) => a[0] - b[0]), m = S.length, home = [], span = new Map();
  S.forEach(([t], j) => { home.push(m > n ? Math.min(n - 1, Math.floor(j * n / m)) : Math.min(n - m + j, Math.max(Math.floor(t / w), j ? home[j - 1] + 1 : 0))); if (own[home[j]] < 0) own[home[j]] = j; });
  for (let r = 0; r < 2; r++) S.forEach((q, j) => { let a = own.indexOf(j), b = own.lastIndexOf(j); if (a < 0 || b - a + 1 >= WIDE[q[2]]) return; const R = b + 1 < n && own[b + 1] < 0, l = a > 0 && own[a - 1] < 0; if (R && (!l || q[0] / w - a > .5)) own[b + 1] = j; else if (l) own[a - 1] = j; });
  const q = own.map((j, i) => { if (j < 0) return {s: -1, k: 0, pc: 0}; const a = own.indexOf(j), c = own.lastIndexOf(j) - a, l = i - a; return {s: S[j][1], k: S[j][2], pc: c == 0 ? 0 : c == 1 ? 1 + l : 3 + l}; });
  S.forEach(([, id], j) => { const h = home[j], o = own[h], g = home.map((v, k) => v == h ? k : -1).filter(k => k >= 0), a = own.indexOf(o) * w, b = (own.lastIndexOf(o) + 1) * w, k = g.indexOf(j); span.set(id, [a + (b - a) * k / g.length, a + (b - a) * (k + 1) / g.length]); });
  const free = q.map((v, i) => v.s < 0 ? i : -1).filter(i => i >= 0); if (free.length) q[free[free.length >> 1]].gate = 1;   // domovní dveře
  return {n, w, q, span};
}
// dveře podniku v poli pc: poloha osy od středu pole, hx = poloviční šířka otvoru; null = pole bez dveří (stejně ve shaderu)
export const doorAt = (pc, hx) => pc == 4 ? 0 : pc == 0 ? hx - .62 : pc == 2 ? .62 - hx : null;
// číslo pro shader: stav 0 neznámý, 1 otevřeno, 2 zavřeno
export const code = (k, pc, st) => 6 + st + 3 * (k + 13 * pc);

// Vnitřek podniku. q = místo na skle (výška od podlahy), pv = posun na metr hloubky, x0..x1 šířka, top strop, r náhoda podniku, px velikost bodu,
// kd druh: 0 obchod, 1 restaurace, 2 kavárna, 3 lékárna a drogerie, 4 banka a služby, 5 pekárna, 6 oděvy, 7 knihy, 8 bufet, 9 kadeřnictví, 10 elektro, 11 potraviny, 12 šperky a optika; dr = osa a poloviční šířka dveří
export const SHOP = `
vec3 shPal(float h){return mix(vec3(.4,.37,.33),.4+.36*cos(6.283*(h+vec3(0.,.33,.67))),.5);}
#define SQ(d,f) smoothstep(f,-(f),d)
// před voláním shopI nastaví volající: shG = jak moc je uvnitř plno (0 nikdo), shX = vánoční světýlka ve výloze; obojí je odhad
float shG=0.,shX=0.;
float shBusy(float o){return o==2.?0.:(o==1.?.72:.4)*mix(.35,1.,smoothstep(9.,12.,hour))*smoothstep(6.5,8.,hour)*(1.-smoothstep(21.,23.5,hour));}
float shCap(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
// host u stolu (z boku, stůl má na straně nuly) nebo stojící člověk
vec3 shMan(vec3 c,vec2 p,float s,float f,bool sit){
 float a=h1(vec2(s,31.)),b=h1(vec2(s,32.)),x=abs(p.x),l,t;p.x+=.012*sin(time*.7+a*40.)*smoothstep(.5,1.2,p.y);p/=.92+.12*b;vec3 up=mix(shPal(a),vec3(.08+.4*b),.6)*.6,tr=vec3(.07,.075,.09)*(.7+a),sk=vec3(.5,.33,.25)*(.85+.25*b),hr=mix(vec3(.045,.03,.022),vec3(.3,.2,.11),b*b);vec2 hd=sit?vec2(.4,1.23):vec2(0.,1.61);
 if(sit){l=min(shCap(p,vec2(.46,.54),vec2(.17,.55))-.072,shCap(p,vec2(.17,.5),vec2(.15,.06))-.052);t=min(shCap(p,vec2(.475,.6),vec2(.435,.98))-.12,min(shCap(p,vec2(.42,.96),vec2(.33,.78))-.048,shCap(p,vec2(.33,.78),vec2(.13,.81))-.038));}
 else{x/=.92+.12*b;l=shCap(vec2(x,p.y),vec2(.095,.05),vec2(.085,.85))-.072;t=min(shCap(vec2(x,p.y),vec2(.05,.95),vec2(.1,1.34))-.1,shCap(vec2(x,p.y),vec2(.19,1.34),vec2(.235,.9))-.043);}
 c=mix(c,tr,SQ(l,f));c=mix(c,up*(.62+.5*ns(p*13.+s))*(.8+.35*smoothstep(.8,1.4,p.y)),SQ(t,f));c=mix(c,sk*.8,SQ(shCap(p,hd-vec2(-.01,.19),hd)-.044,f));vec2 g=(p-hd)*vec2(1.2,1.);c=mix(c,sk,SQ(length(g)-.108,f));
 return mix(c,hr,SQ(length(g-(sit?vec2(.02,.015):vec2(0.,.015)))-.12,f)*max(step(.04,g.y),sit?step(.02,g.x):max(step(.5,b),step(.08,abs(g.x))*step(.5,a))));}
float shBox(vec2 p,vec2 c,vec2 h,float f){vec2 d=abs(p-c)-h;return SQ(max(d.x,d.y),f);}
vec3 shGoods(vec2 p,float r,float px,int kd){
 float S=kd==7?.34:kd==3?.31:.42,sy=floor(p.y/S),y=p.y-sy*S,sx=floor(p.x/.92),k=h1(vec2(sx+r*3.,sy)),w=kd==7?mix(.026,.05,k):kd==3?mix(.07,.13,k):kd==5?mix(.17,.27,k):mix(.075,.2,k),i=floor(p.x/w),a=h1(vec2(i+r,sy*5.+sx)),fx=abs(fract(p.x/w)-.5)*w,ph=kd==7?.19+.08*a:kd==3?.09+.12*k*(.7+.3*a):kd==5?.09+.04*a:(.13+.2*k)*(.75+.35*a);
 float m=kd==5?SQ((length(vec2(fx/w*2.1,y/ph))-1.)*.08,px)*step(.06,a):SQ(y-ph,px)*SQ(fx-w*(kd==7?.47:.43),px)*step(kd==7?.05:.1,a);
 float h=h1(vec2(i+9.,sy+r));vec3 c;
 if(kd==5)c=mix(vec3(.6,.35,.13),vec3(.36,.17,.06),h)*(.6+.55*smoothstep(0.,ph,y)+.15*step(.8,fract(p.x*17.+y*9.)));
 else{c=shPal(h1(vec2(r,3.))+(kd==7?.9:.22)*h1(vec2(i,sy+r))+.3*step(.75,k)+.5*step(.8,h1(vec2(i+4.,sy+r))))*(kd==7?.3+.75*h:.55+.6*h);if(kd==3)c=mix(vec3(.82,.84,.83),c,.12+.5*step(.7,h1(vec2(sx,sy+r))));if(kd==11)c=mix(vec3(dot(c,vec3(.33))),c,1.5);
  c=mix(c,vec3(.8,.78,.72),step(abs(y-ph*(kd==7?.72:.5)),ph*(kd==7?.05:.17))*step(.4,kd==7?a:k));c*=.8+.35*smoothstep(w*.5,0.,fx);}
 vec3 bk=kd==3||kd==11?vec3(.62,.63,.62):kd==7||kd==5?vec3(.36,.24,.14):mix(vec3(.3,.22,.15),vec3(.5,.48,.45),h1(vec2(r,5.)));vec3 o=mix(mix(bk*.4,c,m),mix(bk*.4,kd==5?vec3(.45,.25,.1):c,.6),smoothstep(.04,.2,px));
 float bd=SQ(y-.022,px)+SQ(.435-abs(p.x-(sx+.5)*.92),px);o+=.1*smoothstep(S*.55,S,y)*vec3(1.,.95,.85);return mix(o,bk*1.3,clamp(bd,0.,1.)*smoothstep(.2,.04,px));}
// plakát: barevné pole, světlý pruh a řádky písma, které se nedají přečíst
vec3 shPost(vec2 u,float s,float f){vec3 a=shPal(h1(vec2(s,1.))),c=mix(a*1.1,mix(vec3(.85),a.gbr,.4),smoothstep(.2,.9,u.y+.3*sin(u.x*3.+s)));c=mix(c,vec3(.86),step(u.y,.32));float l=step(.55,fract(u.y*19.))*step(.08,u.x)*step(u.x,.35+.55*h1(vec2(floor(u.y*19.),s)))*step(u.y,.27);return mix(c,vec3(.16),l*.8*smoothstep(.02,.004,f));}
vec3 shopI(vec2 q,vec2 pv,float x0,float x1,float top,float r,float px,int kd,vec2 dr){
 bool gas=kd==1||kd==2,led=kd==3||kd==4||kd==8||kd==10||kd==11;
 float D=(kd==1||kd==6||kd==11?5.6:kd==9||kd==12||kd==8?3.3:4.2)+1.2*h1(vec2(r,1.)),r6=h1(vec2(r,6.)),r7=h1(vec2(r,7.));
 vec2 e=vec2(pv.x>0.?x1:x0,pv.y>0.?top:0.),k=(e-q)/(pv+vec2(1e-5));float d=min(D,min(k.x,k.y));vec2 h=q+pv*d;
 vec3 wl=mix(vec3(.72,.68,.6),mix(vec3(.45,.52,.48),vec3(.62,.5,.4),r6),r7),c;if(kd==1)wl=mix(vec3(.5,.36,.22),mix(vec3(.34,.12,.09),vec3(.2,.27,.22),step(.5,r6)),step(.45,r7));if(kd==2||kd==5)wl=mix(vec3(.66,.58,.46),vec3(.3,.42,.4),step(.6,r7));if(kd==3)wl=vec3(.76,.8,.78);if(kd==4)wl=mix(vec3(.74),mix(vec3(.2,.34,.5),vec3(.5,.26,.2),r6),.25);if(kd==10)wl=vec3(.2,.22,.25);if(kd==12)wl=mix(vec3(.16,.13,.14),vec3(.62,.58,.52),step(.5,r7));
 float li=.55+.45*smoothstep(0.,top,h.y),pf=px*(1.+d*.5);
 if(d==k.y){
  if(pv.y>0.){c=wl*(gas?.45:.8);if(led){float g=abs(fract(d/1.7+.2)-.5)*1.7;c=vec3(.7)+vec3(2.1,2.2,2.25)*SQ(g-.07,pf)*step(.08,abs(fract(h.x/2.2)-.5));}else{vec2 g=abs(fract(vec2(h.x/1.1,d/1.1))-.5);c+=vec3(2.6,2.3,1.8)*SQ(length(g)-(gas?.05:.1),pf);}li=1.;}
  else{float t=h1(floor(vec2(h.x*7.,d*1.3)));c=vec3(.42,.3,.19)*(.8+.35*t);if(led||kd==9||kd==5)c=(kd==5||kd==8)&&r7>.4?mix(vec3(.6),vec3(.14),step(.5,fract((floor(h.x*2.5)+floor(d*2.5))*.5))):vec3(.5,.49,.46)*(.93+.07*step(.03,min(fract(h.x*1.7),fract(d*1.7))));li=.75;}
 }else{
  bool bk=d==D;float x=bk?h.x:d+7.,y=h.y;c=wl;
  if(kd==0||kd==3||kd==5||kd==7||kd==11){if(y<2.36&&y>.12&&(bk||h1(vec2(r,sign(pv.x)))<.7))c=shGoods(vec2(x,y-.12),r,pf,kd)*1.15;else if(kd==3||kd==11)c=mix(wl,shPal(r6)*.9,step(2.42,y)*step(y,2.8));}
  else if(gas){c=mix(c,vec3(.27,.16,.09)*(.85+.25*h1(vec2(floor(x*8.),r))),step(y,1.05));if(bk){float s=step(1.3,y)*step(y,2.35)*step(abs(x-mix(x0,x1,.5)),1.5);c=mix(c,shGoods(vec2(x,y-1.3),r,pf,0)*vec3(.8,.62,.42),s);}else{vec2 f=vec2((fract(x/1.4)-.5)*1.4,y-1.65);float n=floor(x/1.4)+r;c=mix(c,vec3(.12,.09,.06),shBox(f,vec2(0.),vec2(.3,.24),pf));c=mix(c,shPal(h1(vec2(n,2.)))*.8,shBox(f,vec2(0.),vec2(.25,.19),pf));}}
  else if(kd==6){float n=floor(x/1.9),i=floor(x/.065),a=h1(vec2(i,r)),g=h1(vec2(floor(x/.38),r+n));vec3 cl=mix(shPal(g),vec3(g*.7),.5)*(.35+.9*a);float b=step(y,1.66)*step(.62+.3*h1(vec2(n,r+1.))+.05*a,y);c=mix(c,mix(cl*(.7+.5*abs(sin(x*48.3))),cl*.9,smoothstep(.02,.1,pf)),b*step(.06,abs(fract(x/1.9)-.0)));c=mix(c,vec3(.55),SQ(abs(y-1.7)-.012,pf));if(y>1.85&&y<2.25)c=mix(c,shPal(h1(vec2(floor(x/.36),floor(y/.07)+r)))*.9,step(fract(x/.36),.86)*step(y,1.95+.25*h1(vec2(floor(x/.36),r))));}
  else if(kd==8){float s=bk?1.:0.;vec2 f=vec2(fract(x/1.05),(y-1.85)/.62);c=mix(vec3(.7,.71,.7),wl*.8,step(y,.9));c*=.96+.06*step(.04,min(fract(x*5.),fract(y*5.)));if(f.y>0.&&f.y<1.&&f.x>.03){c=mix(c,vec3(.06,.05,.05),s);if(f.y>.12&&f.y<.9){float v=floor(f.y*8.);c+=s*(f.x<.36?shPal(h1(vec2(floor(x/1.05),r)))*vec3(1.3,1.,.7)*SQ(length((f-vec2(.2,.52))*vec2(1.05,.62))-.13,pf):vec3(1.3,1.2,.9)*step(.42,fract(f.y*8.))*step(f.x,.5+.42*h1(vec2(v,floor(x)+r)))*.75);}}}
  else if(kd==9){vec2 f=vec2((fract(x/1.5)-.5)*1.5,y-1.5);c=mix(c,vec3(1.9,1.8,1.6),shBox(f,vec2(0.),vec2(.41,.66),pf));c=mix(c,mix(vec3(.42,.45,.47),wl*.75,.5+.5*sin(f.x*5.+f.y*3.)),shBox(f,vec2(0.),vec2(.37,.62),pf));c=mix(c,vec3(.25,.18,.13),shBox(f,vec2(0.,-.72),vec2(.55,.03),pf));vec2 b=vec2(mod(f.x+3.,.13)-.065,f.y+.69);c=mix(c,shPal(h1(vec2(floor((f.x+3.)/.13),r)))*1.2,shBox(b,vec2(0.,.08),vec2(.03,.08),pf)*step(abs(f.x),.5));}
  else if(kd==10){vec2 g=vec2(1.25,.8),f=vec2(x,y-.75)/g,i=floor(f);f=(fract(f)-.5)*g;if(y>.75&&y<2.35){float a=h1(i+r);vec3 s=mix(vec3(.15,.4,1.),vec3(1.,.5,.25),a)*(.5+.8*smoothstep(-.3,.3,f.y+.3*sin(f.x*4.+a*9.)));c=mix(c,vec3(.02),shBox(f,vec2(0.),vec2(.5,.31),pf));c=mix(c,s*1.3,shBox(f,vec2(0.),vec2(.48,.29),pf));}else if(y<.7)c=shGoods(vec2(x,y),r,pf,0)*.8;}
  else if(kd==12){vec2 g=vec2(.62,.5),f=vec2(x,y-.6)/g,i=floor(f);f=(fract(f)-.5)*g;if(y>.6&&y<2.1){c=mix(c,vec3(1.5,1.3,1.)*(.55+.45*smoothstep(-.2,.2,f.y)),shBox(f,vec2(0.),vec2(.27,.2),pf));c=mix(c,vec3(.1,.08,.09),shBox(f,vec2(0.,-.12),vec2(.1+.1*h1(i+r),.07),pf));}}
  else{c=mix(c,mix(shPal(r6),vec3(.4),.3),step(abs(y-1.5),.3)*.8);if(bk){vec2 f=vec2((fract(x/2.1)-.5)*2.1,y-1.62);float m=shBox(f,vec2(0.),vec2(.42,.6),pf);c=mix(c,shPost(f/vec2(.84,1.2)+.5,floor(x/2.1)+r,pf),m);}}
  if(!bk)li*=.85;c*=1.+.35*smoothstep(.9,.0,abs(h.y-2.45));
 }
 // kouty a místa pod stropem jsou tmavší, nad regály svítí bodovky
 {vec3 b=vec3(min(h.x-x0,x1-h.x),min(h.y,top-h.y),D-d),s=.66+.34*smoothstep(vec3(0.),vec3(.7,.8,.9),b);c*=min(1.,s.x*s.y*s.z/.66);if(d!=k.y)c*=.88+.42*pow(abs(cos((d==D?h.x:d)*1.75+r7*3.)),6.)*smoothstep(.3,2.1,h.y);}
 // pult: v pekárně, bufetu a u klenotníka prosklený
 {float dc=D*(kd==1||kd==2?.8:kd==5||kd==8||kd==12?.45:.58),W=kd==5||kd==8||kd==11?1.6:kd==6||kd==7?.65:.9;vec2 p=q+pv*dc;float cx=mix(x0,x1,.3+.4*h1(vec2(r,8.))),H=kd==5||kd==8?1.28:1.04,f=px*(1.+dc*.5);if(shG>.05&&dc+.5<d&&r7<.35+shG)c=shMan(c,q+pv*(dc+.5)-vec2(cx-.28,0.),r+21.,px*2.,false);if(kd!=9&&dc<d&&p.y<H&&abs(p.x-cx)<W){c=mix(mix(vec3(.36,.24,.15),vec3(.7,.69,.66),step(.5,h1(vec2(r,9.)))),wl*.6,step(p.y,.12))*mix(1.,1.35,step(H-.05,p.y));li=.8;if((kd==5||kd==8||kd==12)&&p.y>.62&&p.y<H-.05){c=shGoods(vec2(p.x,(p.y-.62)*1.35),r,f,kd==5?5:kd==8?5:3)*(kd==8?vec3(1.1,.9,.7):vec3(1.))*1.5+.06;}}
  else if(kd!=9&&kd!=6&&dc<d&&p.y>=H){c=mix(c,vec3(.07,.075,.08),shBox(p,vec2(cx+.3,H+.17),vec2(.19,.13),f)+shBox(p,vec2(cx+.3,H+.03),vec2(.03,.05),f));}}
 c*=li*(1.-.09*d);
 // zákazníci mezi regály a u pultu
 if(!gas&&shG>.05){float z=D*(.3+.12*r6);vec2 p=q+pv*z;float i=floor(p.x/1.9),a=h1(vec2(i+r,17.));if(z<d&&a<shG*.5&&p.x>x0+.4&&p.x<x1-.4)c=shMan(c,vec2(p.x-(i+.35+.3*a/shG)*1.9,p.y),i+r*5.,px*(1.+z*.5),false)*(1.-.05*z);}
 // stoly a židle ve dvou řadách, visací lampy
 if(gas||kd==8&&r7>.5)for(int j=1;j>=0;j--){float z=j==0?1.05:2.5;if(z>=d)continue;vec2 p=q+pv*z;float f=px*(1.+z*.5),i=floor(p.x/1.55+float(j)*.5),x=p.x-(i+.5-float(j)*.5)*1.55,a=h1(vec2(i+r,float(j)));if(abs(p.x-(x0+x1)*.5)>(x1-x0)*.5-.2||j==0&&abs(p.x-dr.x)<dr.y+.25)continue;vec3 w=mix(vec3(.24,.14,.08),vec3(.4,.27,.16),h1(vec2(r,9.)))*(j==0?1.:.8);
  float ch=shBox(vec2(abs(x),p.y),vec2(.56,.66),vec2(.025,.24),f)+shBox(vec2(abs(x),p.y),vec2(.44,.45),vec2(.13,.022),f)+shBox(vec2(abs(abs(x)-.44),p.y),vec2(.11,.22),vec2(.014,.22),f);c=mix(c,w*.7,min(ch,1.));if(shG>.05){float e=i*3.+r+float(j)*17.+step(0.,x);if(h1(vec2(e,33.))<shG*(h1(vec2(i+r,float(j)+34.))<.3?0.:1.15))c=shMan(c,vec2(abs(x),p.y),e,f,true);}c=mix(c,w*1.5,min(1.,shBox(vec2(x,p.y),vec2(0.,.745),vec2(.36,.018),f)));c=mix(c,vec3(.07),shBox(vec2(x,p.y),vec2(0.,.37),vec2(.022,.36),f));
  if(kd==1){c=mix(c,vec3(.62,.6,.56),shBox(vec2(abs(x),p.y),vec2(.2,.8),vec2(.035,.045),f));c+=vec3(1.7,.8,.25)*SQ(length((vec2(x,p.y-.84))*vec2(1.5,1.))-.028,f)*step(.3,a);}else c=mix(c,vec3(.75),shBox(vec2(abs(x-.05),p.y),vec2(.14,.79),vec2(.035,.028),f));}
 if(gas||kd==5){float z=1.7;vec2 p=q+pv*z;if(z<d){float f=px*1.85,x=(fract(p.x/1.35+r7)-.5)*1.35,y=p.y-2.05;c=mix(c,vec3(.03),SQ(abs(x)-.007,f)*step(.12,y)*min(1.,.014/f));float s=r6<.5?length(vec2(x,y))-.13:max(abs(x)-.19+.8*max(y,0.),max(-y,y-.2));c=mix(c,r6<.5?vec3(2.4,1.7,.95):mix(vec3(2.6,1.8,1.),vec3(.1,.09,.08),smoothstep(.0,.05,y)),SQ(s,f));c+=vec3(1.,.62,.3)*.22*smoothstep(.6,.0,length(vec2(x,y+.05)));}}
 // za sklem: výklad podle druhu podniku, u dveří žádný
 vec2 p=q+pv*.42;if(p.x>x0&&p.x<x1&&abs(p.x-dr.x)>dr.y+.06){vec3 st=mix(wl,vec3(.3,.2,.13),step(.5,h1(vec2(r,10.))))*.8;
  if(kd==6){float i=floor(p.x/.95),a=h1(vec2(i,r)),x=p.x-(i+.5)*.95-(a-.5)*.2,y=p.y-.5;if(a<.78){
    float s=.94+.1*a,w=y>1.5*s?0.:y>1.28*s?.19-.1*smoothstep(1.36,1.5,y/s):y>.95*s?mix(.125,.18,smoothstep(.95,1.28,y/s)):y>.5*s?mix(mix(.17,.3,step(.36,a)),.125,smoothstep(.5,.95,y/s)):0.;
    float ar=SQ(abs(abs(x)-.225+.05*(y/s-1.))-.036,px)*step(.72*s,y)*step(y,1.42*s),b=SQ(abs(x)-w,px)*step(.001,w),hd=SQ(length(vec2(x*1.25,y-1.68*s))-.115,px)+SQ(max(abs(x)-.045,abs(y-1.53*s)-.06),px),lg=SQ(abs(abs(x)-.075)-.05,px)*step(0.,y)*step(y,.52*s);
    vec3 cl=shPal(h1(vec2(i,r+4.)))*mix(.12,.8,h1(vec2(i,r+5.)));cl=mix(cl,vec3(dot(cl,vec3(.333))),.35);vec3 up=cl;cl=mix(cl,cl.brg*.6,step(y,.93*s)*step(.4,h1(vec2(i,r+6.))));float sh=(.72+.4*smoothstep(.2,-.12,x))*(.9+.14*sin(x*52.+a*9.+y*4.));
    c=mix(c,vec3(.74,.7,.64)*(.8+.3*smoothstep(.1,-.1,x)),clamp(lg+hd,0.,1.));c=mix(c,up*.85*sh,ar);c=mix(c,cl*sh,b);}}
  else if(kd==1||kd==2){float i=floor(p.x/1.1),a=h1(vec2(i,r+2.)),x=p.x-(i+.5)*1.1,y=p.y-.5;if(kd==1&&r7<.4){float cu=.82+.18*sin(p.x*55.);c=mix(c,vec3(.72,.7,.64)*cu,.82*step(p.y,1.28)*step(.05,fract(p.y*.0+1.)));c=mix(c,vec3(.3,.2,.1),SQ(abs(p.y-1.3)-.012,px));}
    else if(a>.35){c=mix(c,mix(vec3(.6,.34,.22),vec3(.75),step(.6,a)),SQ(max(abs(x)-.11-.12*(y),abs(y-.11)-.11),px));float n=ns(vec2(x*16.+i,y*16.));c=mix(c,vec3(.09,.17,.06)*(.6+1.1*n),SQ(length(vec2(x*1.15,(y-.48)*.8))-.2-.13*n,px*.6));}}
  else if(kd==4||kd==9){float i=floor(p.x/1.25),x=p.x-(i+.5)*1.25,a=h1(vec2(i,r+3.));if(a<.75){vec2 f=vec2(x,p.y-1.45);c=mix(c,shPost(f/vec2(.62,.88)+.5,i*3.+r,px),shBox(f,vec2(0.),vec2(.31,.44),px));}if(kd==9)c=mix(c,shGoods(vec2(p.x,p.y-.5),r,px,3),step(.5,p.y)*step(p.y,.74)*step(.3,h1(vec2(floor(p.x/.5),r))));}
  else if(kd==5||kd==11){float w=kd==5?.62:.5,i=floor(p.x/w),x=p.x-(i+.5)*w,a=h1(vec2(i,r+5.)),t=p.y-.56-.08*step(.5,a);vec2 g=kd==5?vec2(.17,.09):vec2(.085,.075);float s=floor(t/g.y),fx=(fract(p.x/g.x+.5*mod(s,2.))-.5);vec2 o=vec2(fx*g.x,t-(s+.5)*g.y)/g;float n=h1(vec2(floor(p.x/g.x+.5*mod(s,2.)),s+r)),m=step(.0,t)*step(t,(kd==5?.27:.3)-.25*abs(x))*step(abs(x),w*.44);
    vec3 b=kd==5?mix(vec3(.62,.36,.13),vec3(.4,.2,.07),n):mix(mix(vec3(.7,.12,.06),vec3(.75,.5,.08),step(.33,a)),vec3(.25,.45,.1),step(.66,a))*(.75+.4*n);c=mix(c,mix(b*.3,b*(1.15-.9*dot(o,o)+.5*o.y),mix(SQ(length(o)-.52,px/g.y),.8,smoothstep(.02,.08,px))),m);c=mix(c,vec3(.4,.27,.15)*(.75+.3*step(.5,fract(p.y*22.))),step(abs(x),w*.47)*step(abs(p.y-.55),.07));
    if(kd==11&&a>.5){vec2 f=vec2(x,p.y-1.75);c=mix(c,mix(vec3(.85,.7,.1),vec3(.8),step(.55,h1(vec2(i,r)))),shBox(f,vec2(0.),vec2(.2,.27),px));c=mix(c,vec3(.6,.06,.05),shBox(f,vec2(0.,.02),vec2(.13,.09),px));}}
  else if(kd==7||kd==3){float w=kd==7?.27:.34,i=floor(p.x/w),t=floor((p.y-.55)/.42),a=h1(vec2(i+t*7.,r+11.));vec2 f=vec2(p.x-(i+.5)*w,p.y-.55-t*.42);if(t>=0.&&t<(kd==7?3.:1.)&&a>.2){vec2 g=kd==7?vec2(.085+.02*a,.12+.02*a):vec2(.09+.05*a,.09+.1*fract(a*7.));float m=shBox(f,vec2(0.,g.y),g,px);vec3 b=shPal(h1(vec2(i,r+t))+.5*a)*(.35+1.*fract(a*13.));if(kd==3)b=mix(b,vec3(.85),.6);b=mix(b,vec3(.88,.86,.8),step(abs(f.y-g.y*1.35),g.y*.16)*step(abs(f.x),g.x*.7));b=mix(b,b.gbr*1.3,SQ(length(f-vec2(0.,g.y*.6))-g.x*.42,px));c=mix(c,b,m);}if(t>=0.&&t<3.&&kd==7)c=mix(c,vec3(.34,.23,.14),SQ(f.y-.012,px));
    if(kd==3){float n=floor(p.x/1.35),x=p.x-(n+.5)*1.35;vec2 g=vec2(x,p.y-1.55);if(h1(vec2(n,r))<.7){c=mix(c,shPost(g/vec2(.56,.8)+.5,n+r*3.,px),shBox(g,vec2(0.),vec2(.28,.4),px));}}}
  else if(kd==12||kd==10){float w=.42,i=floor(p.x/w),a=h1(vec2(i,r+7.)),x=p.x-(i+.5)*w,y=p.y-.62;if(kd==12){c=mix(c,vec3(.07,.05,.06)*(1.+smoothstep(1.,0.,y)),.9*step(p.y,1.12));float b=SQ(max(abs(x)-(.1-.05*smoothstep(.12,.2,y)+.03*smoothstep(.1,0.,y)),abs(y-.13)-.13),px)*step(.3,a);c=mix(c,mix(vec3(.5,.46,.4),vec3(.16,.05,.08),step(.6,a)),b);vec2 g=vec2(x,y-.15);float nk=SQ(abs(length(g*vec2(1.,.8))-.055)-.006,px)*step(g.y,.03);c+=b*nk*vec3(2.4,1.8,.8)*min(1.,.012/px);vec2 k=vec2(fract(p.x*13.),fract(p.y*13.))-.5;float gl=step(.82,h1(floor(p*13.)+r))*step(p.y,.72)*step(.62,p.y);c+=gl*vec3(2.,1.9,1.6)*smoothstep(.2,.0,length(k));}
    else if(a>.3){float m=shBox(vec2(x,y),vec2(0.,.13),vec2(.17,.12),px);c=mix(c,vec3(.02),m);c=mix(c,mix(vec3(.2,.5,1.1),vec3(1.1,.4,.5),fract(a*5.))*(.4+y*2.6),shBox(vec2(x,y),vec2(0.,.135),vec2(.155,.1),px));}}
  else{float w=.34,i=floor(p.x/w),a=h1(vec2(i,r+11.)),x=abs(p.x-(i+.5)*w),y=p.y-.62-.2*step(.5,h1(vec2(floor(i*.5),r))),ht=.12+.3*a;
    if(a>.28){float b=a<.6?x-.12:a<.8?x-mix(.085,.03,smoothstep(ht*.55,ht*.75,y)):length(vec2(x,y-ht*.5))-ht*.5;float m=SQ(b,px)*SQ(y-ht,px)*step(0.,y);c=mix(c,shPal(h1(vec2(r,3.))+.25*a)*(.35+.9*h1(vec2(i,r+12.)))*(1.15-x*3.),m);}
    c=mix(c,wl*.95,step(abs(y+.02),.02));}
  if(kd!=8)c=mix(c,st,step(p.y,.5));}
 // polepy na skle: mléčný pás u služeb a lékáren, barevná fólie u bufetů a elektra, na dveřích značky proti nárazu a nálepky
 if(abs(q.x-dr.x)>dr.y+.03){if((kd==4||kd==9&&r7<.6||kd==3&&r6<.55)&&px<.3){float b=SQ(abs(q.y-1.2)-(kd==4?.32:.26),px);c=mix(c,vec3(.6,.63,.63)*(.75+.5*dot(c,vec3(.33))),.8*b);c=mix(c,shPal(r6+.13)*.75,SQ(abs(q.y-(kd==4?1.58:1.52))-.022,px));}
  else if(kd==8||kd==10)c=mix(c,shPal(r6+.13)*.6,.92*SQ(q.y-.78-.14*sin(q.x*.9+r*6.),px));}
 else{vec2 g=vec2((fract((q.x-dr.x)/.11)-.5)*.11,min(abs(q.y-1.02),abs(q.y-1.62)));c=mix(c,vec3(.72),.75*SQ(max(abs(g.x),g.y)-.017,px)*min(1.,.03/px));vec2 e=vec2(q.x-dr.x+.27,q.y-1.24),n=floor(e/vec2(.085,.06)+.5);if(abs(n.x)<1.5&&abs(n.y)<.5)c=mix(c,shPal(h1(vec2(n.x+9.,r)))*.9,shBox(e-n*vec2(.085,.06),vec2(0.),vec2(.034,.022),px));}
 if(shX>.5&&h1(vec2(r,15.))<.6){vec2 p=q+pv*.09;float y=p.y-2.3+.13*abs(sin(p.x*1.9)),x=(fract(p.x/.15)-.5)*.15,f=max(px,.006);if(p.x>x0&&p.x<x1){c=mix(c,vec3(.03,.06,.03),SQ(abs(y)-.006,px)*min(1.,.012/px));c+=(r7<.7?vec3(2.6,1.8,.85):vec3(1.8,2.1,2.6))*(SQ(length(vec2(x,y+.02))-.013,f)*min(1.,.02/f)*1.4+.12*smoothstep(.09,.0,length(vec2(x,y+.02))));}}
 return c;}
vec3 shopI(vec2 q,vec2 pv,float x0,float x1,float top,float r,float px){float h=h1(vec2(r,2.));return shopI(q,pv,x0,x1,top,r,px,h<.3?6:h<.45?7:h<.6?2:h<.72?12:0,vec2(1e3,0.));}
// ulice ve skle: protější domy asi W metrů daleko, pod nimi dlažba; w = jak moc zakrývají oblohu. Odhad, ne skutečný odraz.
vec4 shRef(vec3 R,vec3 n,vec3 tn,float v,float sd,float night,float hour){
 float ct=max(.04,dot(R,n)),W=10.5+4.*h1(vec2(sd,41.)),hy=v+R.y/ct*W,hx=dot(vW,tn)+dot(R,tn)/ct*W,b=floor(hx/11.+h1(vec2(sd,42.))),a=h1(vec2(b,sd)),HO=9.+5.*a,fd=fwidth(hx);
 vec3 c=mix(vec3(.62,.55,.42),mix(vec3(.6,.5,.42),vec3(.52,.55,.5),step(.5,h1(vec2(b,3.)))),step(.35,a))*.62;vec2 g=vec2(fract(hx/2.75)-.5,fract((hy-4.)/3.3)-.5);float w=step(abs(g.x),.19)*step(abs(g.y),.27);if(hy<4.)w=step(abs(g.x),.36)*step(.4,hy)*step(hy,2.9);
 float lit=w*step(.62,h1(vec2(floor(hx/2.75),floor((hy-4.)/3.3)+sd)))*step(16.,hour);w*=1.-smoothstep(.5,2.5,fd);vec3 o=mix(c,vec3(.1,.11,.125),w)*(1.-night)*.72+vec3(1.,.68,.36)*night*(lit*.5+.05*exp(-max(hy,0.)/5.));
 if(hy<0.)o=vec3(.3,.29,.27)*(.7*(1.-night)+.1*night);return vec4(o,smoothstep(HO+.25+fd,HO-.25-fd,hy));}`;
