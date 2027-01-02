// Povrch asfaltové vozovky zblízka: zrno, vyjeté pásy, záplaty různého stáří, zalité a otevřené praskliny, olej, rozpadlý okraj a písek u obrubníku. Rozmístění je odhad.
// w poloha na zemi, P napříč a podél ulice (podél je posunuté podle ulice, aby se vzor neopakoval), ro = pruh se směrem (ne křižovatka), hw půl šířky, K druh ulice jako v asf(), od stáří, e vzdálenost od kraje
// Každá hrana se rozmaže na šířku pixelu a užší čára než pixel zeslábne, proto do dálky nebliká.
// Výšky jsou schválně nízké: schod na hraně záplaty by proti nízkému slunci zářil jako bílá čára.
export const ASFALT = `float pas(float d,float w,float f){float g=max(w,f*.6);return smoothstep(g+f*.5,g-f*.5,abs(d))*w/g;}
float sit(vec2 p){vec2 i=floor(p),f=p-i;float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),r=g+vec2(h1(i+g),h1(i+g+17.))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(b)-sqrt(a);}
void asfalt(inout vec3 c,inout float R,inout float B,vec2 w,vec2 P,bool ro,float hw,float K,float od,float e){
 float fx=fwidth(P.x)+.0005,fy=fwidth(P.y)+.0005,fm=max(fx,fy),nr=smoothstep(.07,.015,min(fx,fy)),hl=K>.05&&K<.15?1.:0.,da=K<.25?1.:0.;
 float gr=texture2D(tAsph,mat2(.52,-.68,.68,.52)*w).g/.11;vec2 j=vec2(ns(w*2.1),ns(w*2.1+31.))-.5;float j2=nr>0.?ns(w*12.)-.5:0.,vel=ns(w*.21+9.);vec2 q=P+j*.17+j2*.045;
 // vyjeté pásy: hladší a ohlazené, mezi nimi tmavší stopa od kapek; podél jízdy jemné šmouhy
 float l=ro&&hw>1.7?abs(hw<2.7?abs(P.x):mod(abs(P.x),3.1)-1.55):9.,tr=smoothstep(.45,.08,abs(l-.78+j.x*.16))*(.45+.55*ns(vec2(P.x*.7,P.y*.06)+4.));
 if(ro)c*=.93+.14*ns(vec2(P.x*2.3+3.,P.y*.045));
 c*=mix(1.,clamp(gr,.45,1.8),(.28+.2*od)*(1.-.55*tr));c*=1.-.09*tr;R=mix(R,.72,tr*(1.-wet)*.8);
 // záplaty: x druh (0 nic), y vzdálenost od hrany, tón podle stáří
 float ton=1.,zd=9.,zf=fx,zh=0.,zm=0.;if(da>.5){
  vec2 C=vec2(.42,.041),u=vec2(q.x*C.x+10.5,q.y*C.y);u.y+=h1(vec2(floor(u.x),2.))*.9;vec2 i=floor(u);float h=h1(i),h2=h1(i+5.);vec2 d=(abs(fract(u)-.5)-vec2(.2+.24*h2,.14+.32*h1(i+9.)))/C;
  if(h>.84){zm=smoothstep(fx,-fx,d.x)*smoothstep(fy,-fy,d.y);zd=max(d.x,d.y);zf=d.x>d.y?fx:fy;zh=fract(h*37.);}   // dlouhý výkop podél ulice
  if(ro){float y=q.y/29.,n=floor(y),r=h1(vec2(n,71.)),t=(abs(fract(y)-.5-.5*(r-.5)+P.x*.004*(h1(vec2(n,3.))-.5))*29.)-.25-.35*h1(vec2(n,8.));if(r>.62-.2*od&&t<1.){float m=smoothstep(fy,-fy,t);if(m>=zm){zm=m;zd=t;zf=fy;zh=fract(r*53.);}}}   // výkop přípojky napříč
  C=vec2(.58,.27);u=q*C+vec2(3.,7.);u.x+=h1(vec2(floor(u.y),6.))*.8;i=floor(u);h=h1(i+31.);h2=h1(i+5.);d=(abs(fract(u)-.5)-vec2(.1+.28*h2,.08+.3*h1(i+8.)))/C;
  if(h>.93-.09*od){vec2 k=max(d+.16*h2,0.);float s=max(max(d.x,d.y),length(k)-.16*h2),f=d.x>d.y?fx:fy,m=smoothstep(f,-f,s);if(m>=zm){zm=m;zd=s;zf=f;zh=fract(h*91.);}}   // menší výsprava se zaoblenými rohy
  ton=zh<.38?.66:zh<.72?.84:1.17;
  float cer=zh<.38?1.:0.;c=mix(c,mix(c,vec3(dot(c,vec3(.333))),.5*cer)*ton*(1.+(gr-1.)*.22)*(.94+.12*ns(w*.9+zh*40.)),zm);R=mix(R,.8,zm*cer*(1.-wet));od=mix(od,zh<.38?.1:zh<.72?.45:.8,zm);
  if(zd<.2&&zh>0.){float za=step(.45,fract(zh*13.)),sl=pas(zd-.01*j2,za>.5?.026+.03*ns(w*1.9):.007,zf)*smoothstep(.22,.42,ns(w*.9+5.)+.25*za);c=mix(c,vec3(.03,.03,.031),sl*(za>.5?.62:.7));R=mix(R,.88,sl*za*(1.-wet));B-=.001*sl*(1.-za)*nr;}B+=.0006*zm*nr*(zh<.5?1.:-.6);
 }
 // praskliny: podélná ve spáře pokládky a příčné od mrazu; širší tmavý pás je zálivka
 if(ro&&K<.25&&hw>1.7){
  float a=ns(vec2(P.y*.05,3.)),x=P.x-(ns(vec2(P.y*.23,1.))-.5)*.45-(ns(vec2(P.y*1.7,7.))-.5)*.12-j2*.05,za=smoothstep(.5,.56,ns(vec2(P.y*.037,9.))),s=pas(x,mix(.005,.032+.02*j.y,za),fx+.12*fy)*smoothstep(.36,.5,a+.3*(od-.4));
  float Y=P.y/11.,n=floor(Y),r=h1(vec2(n,23.)),z2=step(.5,fract(r*17.)),t=(fract(Y)-.5-.6*(r-.5))*11.+(ns(vec2(P.x*.6,n))-.5)*.9+(ns(vec2(P.x*2.6,n+40.))-.5)*.25+j2*.07;
  float v=pas(t,mix(.005,.03+.022*j.x,z2),fy+.3*fx)*step(.72-.5*od,r)*smoothstep(-.3,.3,(P.x+hw*(fract(r*29.)*1.6-.6))*(fract(r*7.)>.5?1.:-1.));
  float m=max(s,v)*(1.-.8*zm),zl=s>v?za:z2;c=mix(c,vec3(.026,.026,.028),m*mix(.85,.72,zl));R=mix(R,.76,m*zl*(1.-wet));B+=(zl>.5?.0006:-.0015)*m*nr;
 }
 if(nr>0.){
  float k=crk(w*.42)*nr*smoothstep(.45,.85,od+(vel-.5)*.7)*(1.-zm);c=mix(c,vec3(.035),k*.55);B-=.0015*k;
  // únavová síť trhlin ve stopách a u kraje starého asfaltu
  float m=smoothstep(.6,.72,vel+.12*od-.3*hl+(ro?.12*tr+.14*smoothstep(1.1,.3,e):0.))*smoothstep(.2,.5,od)*(1.-zm);if(m>.01&&K<.25){float g=sit(w*8.+j*1.3+j2*.3),f=fm*8.,x=smoothstep(.05+f,.02,g)*.05/(.05+f*.5)*m*(.4+.6*smoothstep(.3,.6,ns(w*1.4)));c=mix(c,vec3(.04,.038,.035),x*.6);B-=.0015*x*nr;c*=1.-.07*m;}
  // jednotlivé kamínky v povrchu: světlé, místy vypadlé
  float n=smoothstep(.007,.0025,fm);if(n>0.){vec2 g=w*62.,i=floor(g);float h=h1(i),s=smoothstep(.45,.25,length(fract(g)-.5-.3*(vec2(h1(i+3.),h1(i+7.))-.5)));c*=1.+n*s*(h>.86?.5:h<.1?-.5:0.)*(.6+.5*od)*(1.-.5*tr);B+=n*s*(h-.5)*.0016;}
 }
 // olej: skvrny uprostřed pruhu a tam, kde auta stojí, s drobnými kapkami kolem
 if(da>.5){vec2 u=vec2(P.x/1.55+.5*floor(P.y/3.7),P.y/3.7),i=floor(u),f=fract(u)-.5;float h=h1(i+61.);if(h>.8){float s=.06+.2*fract(h*41.),d=length((f-.3*(vec2(fract(h*19.),fract(h*67.))-.5))*vec2(1.55,2.5))+(j.x+j.y)*.13+j2*.05-s,o=smoothstep(.07+fm,-.07,d)*(ro?mix(.35,1.,max(smoothstep(.5,.1,l),smoothstep(2.3,1.6,e))):.8)*(.5+.5*fract(h*83.));
  if(nr>0.){vec2 g=w*7.,k=floor(g);o=max(o,nr*.8*step(.8,h1(k+2.))*smoothstep(.5,.1,d)*smoothstep(.3,.2,length(fract(g)-.5)/(.4+.6*h1(k+4.))));}c=mix(c,c*vec3(.5,.49,.5),o*.85);R=mix(R,.74,o*(1.-wet));}}
 // písek a prach sfouknutý k obrubníku, v něm zrnka
 if(ro&&e<1.2){float n=ns(w*9.),s=smoothstep(.85,.05,e+(ns(vec2(P.x*1.3,P.y*.45))-.5)*.9+j.x*.3)*smoothstep(.2,.62,ns(vec2(P.y*.11,5.)))*(.45+.55*n);vec3 p=vec3(.235,.212,.172)*(.75+.4*n);if(nr>0.){vec2 g=w*85.;p*=1.+(h1(floor(g))-.5)*.7*smoothstep(.01,.003,fm);}c=mix(c,p,s*(hl>.5?.68:.8)*(1.-.5*wet));R=mix(R,.95,s*(1.-wet));}
}`;
