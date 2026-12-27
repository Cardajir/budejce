// Výlohy: vnitřek obchodu kreslí shader (průsečík pohledu s místností), dřevěný portál kolem staví buildings.js.
// Barvy portálů a rozměry výloh jsou stejné ve shaderu i v prostorových dílech. Zboží je smyšlené.
export const FRONTS = [[.05, .09, .075], [.045, .06, .1], [.2, .115, .06], [.5, .47, .4], [.16, .035, .035], [.035, .035, .038], [.13, .16, .15], [.32, .21, .12]];
export const portal = s8 => s8 % 4 == 3 ? null : FRONTS[(s8 >> 2) % 8];
// q = místo na skle (výška od podlahy), pv = posun na metr hloubky, x0..x1 šířka, top strop, r náhoda obchodu, px velikost bodu
export const SHOP = `
vec3 shPal(float h){return mix(vec3(.4,.37,.33),.4+.36*cos(6.283*(h+vec3(0.,.33,.67))),.5);}
vec3 shGoods(vec2 p,float r,float px){
 float sy=floor(p.y/.42),y=p.y-sy*.42,sx=floor(p.x/.92),k=h1(vec2(sx+r*3.,sy)),w=mix(.075,.2,k),i=floor(p.x/w),a=h1(vec2(i+r,sy*5.+sx)),fx=abs(fract(p.x/w)-.5)*w,ph=(.13+.2*k)*(.75+.35*a);
 float m=smoothstep(px,-px,y-ph)*smoothstep(px,-px,fx-w*.43)*step(.1,a);
 vec3 c=shPal(h1(vec2(r,3.))+.22*h1(vec2(i,sy+r))+.3*step(.75,k)+.5*step(.8,h1(vec2(i+4.,sy+r))))*(.55+.6*h1(vec2(i+9.,sy+r)));c=mix(c,vec3(.8,.78,.72),step(abs(y-ph*.5),ph*.17)*step(.4,k));c*=.8+.35*smoothstep(w*.5,0.,fx);
 vec3 bk=mix(vec3(.3,.22,.15),vec3(.5,.48,.45),h1(vec2(r,5.)));vec3 o=mix(mix(bk*.4,c,m),mix(bk*.4,c,.6),smoothstep(.04,.2,px));
 float bd=smoothstep(px,-px,y-.022)+smoothstep(px,-px,.435-abs(p.x-(sx+.5)*.92));return mix(o,bk*1.3,clamp(bd,0.,1.)*smoothstep(.2,.04,px));}
vec3 shopI(vec2 q,vec2 pv,float x0,float x1,float top,float r,float px){
 float D=3.4+1.4*h1(vec2(r,1.)),ty=h1(vec2(r,2.));vec2 e=vec2(pv.x>0.?x1:x0,pv.y>0.?top:0.),k=(e-q)/(pv+vec2(1e-5));float d=min(D,min(k.x,k.y));vec2 h=q+pv*d;
 vec3 wl=mix(vec3(.72,.68,.6),mix(vec3(.45,.52,.48),vec3(.62,.5,.4),h1(vec2(r,6.))),h1(vec2(r,7.))),c;float li=.55+.45*smoothstep(0.,top,h.y),pf=px*(1.+d*.5);
 if(d==k.y){
  if(pv.y>0.){vec2 g=abs(fract(vec2(h.x/1.1,d/1.1))-.5);c=wl*.75+vec3(2.6,2.3,1.8)*smoothstep(.12+pf,.12-pf,length(g));li=1.;}
  else{float t=h1(floor(vec2(h.x*7.,d*1.3)));c=mix(vec3(.42,.3,.19)*(.8+.35*t),vec3(.5,.49,.46)*(.93+.07*step(.03,min(fract(h.x*1.7),fract(d*1.7)))),step(.55,ty));li=.75;}
 }else{float x=d==D?h.x:d+7.;bool sf=h.y<2.36&&h.y>.12&&(d==D||h1(vec2(r,sign(pv.x)))<.7);c=sf?shGoods(vec2(x,h.y-.12),r,pf)*1.15:wl;if(d<D)li*=.85;c*=1.+.35*smoothstep(.9,.0,abs(h.y-2.45));}
 // pult v prodejně
 {float dc=D*.58;vec2 p=q+pv*dc;float cx=mix(x0,x1,.3+.4*h1(vec2(r,8.)));if(dc<d&&p.y<1.02&&abs(p.x-cx)<.85){c=mix(mix(vec3(.36,.24,.15),vec3(.7,.69,.66),step(.5,h1(vec2(r,9.)))),wl*.6,step(p.y,.12))*mix(1.,1.35,step(.97,p.y));li=.8;}}
 c*=li*(1.-.09*d);
 // vystavené zboží těsně za sklem: figuríny, nebo krabice, lahve a kulaté předměty
 vec2 p=q+pv*.42;if(p.x>x0&&p.x<x1){
  if(ty<.42){float i=floor(p.x/.95),a=h1(vec2(i,r)),x=p.x-(i+.5)*.95-(a-.5)*.2,y=p.y-.5;if(a<.72){
    float s=.94+.1*a,w=y>1.5*s?0.:y>1.28*s?.19-.1*smoothstep(1.36,1.5,y/s):y>.95*s?mix(.125,.18,smoothstep(.95,1.28,y/s)):y>.5*s?mix(mix(.17,.3,step(.36,a)),.125,smoothstep(.5,.95,y/s)):0.;
    float b=smoothstep(px,-px,abs(x)-w)*step(.001,w),hd=smoothstep(px,-px,length(vec2(x*1.25,y-1.68*s))-.115)+smoothstep(px,-px,max(abs(x)-.045,abs(y-1.53*s)-.06)),lg=smoothstep(px,-px,abs(abs(x)-.075)-.05)*step(0.,y)*step(y,.52*s);
    vec3 cl=shPal(h1(vec2(i,r+4.)))*mix(.12,.8,h1(vec2(i,r+5.)));cl=mix(cl,vec3(dot(cl,vec3(.333))),.35);cl=mix(cl,cl.brg*.6,step(y,.93*s)*step(.4,h1(vec2(i,r+6.))));cl*=.75+.4*smoothstep(.2,-.1,x);
    c=mix(c,vec3(.74,.7,.64),clamp(lg+hd,0.,1.));c=mix(c,cl,b);}}
  else{float w=.34,i=floor(p.x/w),a=h1(vec2(i,r+11.)),x=abs(p.x-(i+.5)*w),y=p.y-.62-.2*step(.5,h1(vec2(floor(i*.5),r))),ht=.12+.3*a;
    if(a>.28){float b=a<.6?x-.12:a<.8?x-mix(.085,.03,smoothstep(ht*.55,ht*.75,y)):length(vec2(x,y-ht*.5))-ht*.5;float m=smoothstep(px,-px,b)*smoothstep(px,-px,y-ht)*step(0.,y);c=mix(c,shPal(h1(vec2(r,3.))+.25*a)*(.35+.9*h1(vec2(i,r+12.)))*(1.15-x*3.),m);}
    c=mix(c,wl*.95,step(abs(y+.02),.02));}
  c=mix(c,mix(wl,vec3(.3,.2,.13),step(.5,h1(vec2(r,10.))))*.8,step(p.y,.5));}
 return c;}`;
