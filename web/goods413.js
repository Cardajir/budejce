// Zboží ve výlohách a v regálech: lahve, plechovky, krabice, sáčky, vázy, pečivo, hřbety knih, obrazovky a plakáty se skutečným obrysem.
// Co přesně v kterém obchodě leží, je odhad podle druhu podniku z OSM; nápisy na zboží se nedají přečíst.
export const GOODS = `
vec3 shCol(float h){int i=int(h*10.);return i<1?vec3(.5,.045,.035):i<2?vec3(.035,.09,.3):i<3?vec3(.05,.22,.08):i<4?vec3(.72,.48,.05):i<6?vec3(.74,.73,.69):i<7?vec3(.27,.15,.07):i<8?vec3(.66,.23,.05):i<9?vec3(.07,.07,.08):vec3(.1,.34,.48);}
// obraz na obrazovce a na plakátu: krajina, západ slunce, hřiště
vec3 shScn(vec2 u,float s){float a=h1(vec2(s,61.)),h=.3+.14*fract(a*7.)+.34*ns(vec2(u.x*(1.6+3.4*fract(a*13.))+s*1.7,s)),g=.16+.2*ns(vec2(u.x*5.+s*3.,2.)),w=step(.62,a);
 vec3 c=mix(mix(vec3(.72,.8,.86),vec3(1.,.55,.24),w),mix(vec3(.1,.3,.64),vec3(.3,.15,.34),w),smoothstep(.35,1.,u.y));c=mix(c,mix(mix(vec3(.16,.24,.33),vec3(.8,.83,.88),smoothstep(h-.13,h-.09,u.y+.05*ns(u*19.))),vec3(.14,.08,.14),w),step(u.y,h));c=mix(c,mix(vec3(.09,.2,.04),vec3(.05,.05,.04),w)*(.6+.8*ns(u*vec2(26.,40.))),step(u.y,g));
 return a<.2&&s>=1e3?mix(vec3(.1,.36,.08)*(.88+.24*step(.5,fract(u.x*4.+u.y))),vec3(.8),step(abs(length((u-.5)*vec2(1.6,1.))-.2),.012)+step(abs(u.x-.5),.006)):c;}
// plakát: fotka (krajina nebo hlava modelu), pod ní pruh s řádky písma, které se nedají přečíst
vec3 shPost(vec2 u,float s,float f,bool man){
 vec2 v=vec2(u.x,(u.y-.24)/.76);vec3 c=shScn(v,s+.37);if(man){vec2 p=(v-vec2(.5,.56))*vec2(1.,1.1);float a=h1(vec2(s,62.)),b=h1(vec2(s,63.)),l=length(p*vec2(1.22,1.));c=mix(vec3(.62,.61,.58),shCol(b),.25)*(.8+.3*v.y);vec3 hr=mix(vec3(.05,.03,.02),vec3(.42,.27,.12),a*a);c=mix(c,hr,SQ(length((p-vec2(0.,a>.4?-.05:.05))*vec2(1.,a>.4?.72:1.))-.25,f));c=mix(c,vec3(.52,.34,.25),SQ(abs(p.x)-.075,f)*step(p.y,0.)*step(-.36,p.y));c=mix(c,vec3(.6,.4,.3)*(1.-.5*max(p.x,0.)),SQ(l-.2,f));c=mix(c,hr,SQ(l-.215,f)*smoothstep(.06,.09,p.y+p.x*.3));c=mix(c,shCol(a)*.8,SQ(abs(p.x)-.34+.5*max(0.,p.y+.38),f)*step(p.y,-.27-.05*cos(p.x*9.)));}
 float i=floor(u.y*26.),l=step(.5,fract(u.y*26.))*step(.07,u.x)*step(u.x,.3+.6*h1(vec2(i,s)))*step(.12,fract(u.x*17.+i*.37));return u.y<.24?mix(mix(vec3(.78),shCol(h1(vec2(s,64.))),step(.5,h1(vec2(s,65.)))),vec3(.3),l*.8*smoothstep(.014,.004,f)):c;}
// jeden kus zboží: p.x od osy, p.y od police, w poloviční šířka, h výška; a = krytí. t: 0 láhev, 1 plechovka a sklenice, 2 krabice, 3 sáček, 4 váza, 5 pečivo, 6 tuba s víčkem
vec4 shIt(int t,vec2 p,float w,float h,float s,float f){
 vec3 a=shCol(h1(vec2(s,51.))),b=shCol(h1(vec2(s,52.)+.07)),c=a;float x=abs(p.x),y=p.y,u=y/h,r=w,z=h1(vec2(s,53.)),k=smoothstep(.022,.006,f),m;
 if(t==0){r=w*(u<.56?1.:mix(1.,.36,smoothstep(.56,.76,u)));c=z<.4?vec3(.03,.08,.03):z<.65?vec3(.12,.05,.015):z<.85?mix(vec3(.3,.36,.36),a,.5):a;float lb=step(.14,u)*step(u,.48);c=mix(c,mix(vec3(.72,.69,.6),b,step(abs(u-.25),.045)),lb*(.5+.5*k));c=mix(c,z<.5?b*.8:vec3(.6),step(.9,u));}
 else if(t==1){c=mix(a,mix(b,vec3(.74),step(length(vec2(x/w,(u-.5)*2.6)),.62)),step(abs(u-.5),.26));c=mix(c,z<.5?vec3(.5):b*.7,step(.9,u)+step(u,.05));}
 else if(t==2){float q=p.x+.16*w;c=mix(a,mix(b,a.gbr,.3),step(length(vec2(q/w,(u-.36)*h/w)),.5)*k);c=mix(c,vec3(.78),step(abs(u-.8),.07)*step(abs(q),w*.62)*step(.16,fract(q/w*3.1+z))*k);c*=p.x>.72*w?.5:.9+.15*u;}
 else if(t==3){r=w*(.94-.1*cos(u*6.28));c=mix(a,mix(b,vec3(.74),.4),step(length(vec2(x/w,(u-.45)*1.7)),.55)*k);c*=.8+.5*smoothstep(.25,.0,abs(p.x/w+.35-.4*u));c=mix(c,a*.6,step(.93,u)+step(u,.04));}
 else if(t==4){r=w*(.3+.7*sin(3.14*clamp(u*.8+.13,0.,1.)))+w*.22*smoothstep(.86,1.,u);c=mix(mix(a,vec3(.62,.6,.55),.5),b,step(abs(u-.55),.05)*step(z,.4));}
 else if(t==5){float e=length(vec2(x/w,(u-.42)*1.75));c=mix(vec3(.56,.3,.1),vec3(.3,.13,.04),z*.7+.4*smoothstep(.5,1.,e));c=mix(c,vec3(.72,.52,.28),k*smoothstep(.16,.05,abs(fract(p.x/w*(z<.5?2.2:1.3)+u*.5)-.5))*smoothstep(.95,.5,e)*step(.35,u));m=SQ((e-1.)*h*.5,f);return vec4(c*(.62+.6*u),m);}
 else{r=u>.76?w*.72:w;c=mix(vec3(.76),a,z<.5?step(u,.3):step(.3,u));c=mix(c,b,step(.76,u));}
 m=SQ(x-r,f)*SQ(y-h,f)*step(0.,y);if(t!=2&&t!=3){float q=p.x/max(r,1e-3);c*=.5+.62*sqrt(max(0.,1.-q*q));c+=.3*k*smoothstep(.16,.03,abs(q+.45))*step(u,.9)*(t==4?.5:1.);}return vec4(c,m);}
// regál: police po S metrech, zboží po skupinách stejných kusů; kd jako u shopI, 13 = láhve a sklo za barem
vec3 shGoods(vec2 p,float r,float px,int kd){
 float S=kd==7?.34:kd==3?.31:.42,sy=floor(p.y/S),y=p.y-sy*S-.03,sx=floor(p.x/.92),lx=p.x-sx*.92,hb=h1(vec2(sx+r*3.,sy)),sh=1.-.5*smoothstep(S*.45,S,y+.03),n=kd==5?2.:kd==0?3.:hb<.5?3.:4.,G=.92/n,g=floor(lx/G),s=h1(vec2(sx*4.+g+r*7.,sy+2.))*97.,z=h1(vec2(s,54.));
 vec3 bk=kd==3||kd==11?vec3(.55,.56,.55):kd==7||kd==5||kd==13?vec3(.3,.19,.11):mix(vec3(.3,.22,.15),vec3(.5,.48,.45),h1(vec2(r,5.))),av,c=bk*.42;
 if(kd==7){float u=p.x/.036,q=floor(u+.5);q-=step(u,q+.36*(h1(vec2(q+r,sy))*2.-1.));float a=h1(vec2(q+r,sy+3.)),e=h1(vec2(q+r,sy+4.)),h=.17+.1*hb+.045*a,v=y/h,fx=u-q-.5;vec3 b=mix(shCol(e),vec3(.35,.28,.2),.3)*(.6+.5*a),o=b;if(px<.02){o=mix(o,mix(vec3(.72,.66,.5),vec3(.06),step(.3,b.r)),step(abs(fx),.17)*step(.34,v)*step(v,.5+.35*a)*step(.25,fract(v*9.+a*3.))*.8);o=mix(o,o*.45,step(abs(abs(v-.5)-.4),.02));o*=1.1-.9*fx*fx;}
  if(hb>.72){vec2 f=vec2((fract(p.x/.184)-.5)*.184,y);float i=floor(p.x/.184)+sy*7.+r;vec4 t=vec4(shPost(vec2(f.x/.14+.5,fract(f.y/.21+.24)),i,px*5.,h1(vec2(i,8.))<.3),shBox(f,vec2(0.,.105),vec2(.07,.105),px));c=mix(c,t.rgb*.85,t.a);}else c=mix(c,o,SQ(y-h,px)*step(.03,a));av=vec3(.27,.2,.15);}
 else{int t=kd==5?5:kd==13?(z<.8?0:1):kd==3?(z<.55?2:z<.8?6:0):kd==11?(z<.28?0:z<.55?1:z<.8?2:3):z<.3?4:z<.6?2:z<.85?1:0;
  float w=t==0?.036:t==1?.037:t==2?(kd==3?.045:.07):t==3?.08:t==4?.08:t==5?.13:.024,h=t==0?(kd==3?.16:.29):t==1?.115:t==2?(kd==3?.07+.05*z:.2+.1*fract(z*7.)):t==3?.24:t==4?.14+.17*fract(z*9.):t==5?.13:.15;if(kd==0){w*=1.25;h*=1.1;}h=min(h,S-.07);
  float m=max(1.,floor(G/(2.*w+.008))),W=G/m,i=floor((lx-g*G)/W),l=floor(y/h),st=t==1||t==2&&h<.13?floor((S-.06)/h):1.;st=max(1.,st-step(.6,h1(vec2(i,s))));vec4 o=shIt(t,vec2(lx-g*G-(i+.5)*W,y-clamp(l,0.,st-1.)*h),w,h,kd==0||kd==5?s+i*3.:s,px);c=mix(c,o.rgb,o.a*step(.07,h1(vec2(i+s,55.))));av=mix(bk*.4,kd==5?vec3(.42,.22,.08):shCol(h1(vec2(s,51.))),.55);}
 c=mix(c,av,smoothstep(.03,.12,px))*sh;
 // hrana police s cenovkami, stojny
 float ed=SQ(y,px)*smoothstep(.2,.05,px);c=mix(c,kd==3||kd==11?vec3(.7):bk*1.3,ed);if(kd!=7&&kd!=13)c=mix(c,vec3(.8,.79,.74),ed*step(abs(lx-(g+.5)*G),.03)*step(.006,-y)*smoothstep(.03,.01,px));return mix(c,bk*1.15,SQ(.437-abs(lx-.46),px)*smoothstep(.2,.05,px));}
// oděvy na štendru čelem k oknu: košile, bunda nebo šaty na ramínku
vec4 shGar(vec2 p,float s,float f){float z=h1(vec2(s,71.)),x=abs(p.x),l=z<.3?.95:.62+.1*z,y=-p.y,sl=.3*x,b=max(x-(z<.3?mix(.15,.26,smoothstep(.35,.95,y)):.19),max(sl+.02-y,y-l)),a=max(abs(x-.2-.09*y)-.055,max(sl+.02-y,y-(z>.6?.56:.26)));
 vec3 c=mix(shCol(h1(vec2(s,72.))),vec3(.16,.17,.2)+.3*h1(vec2(s,73.)),.45);c*=(.75+.3*sin(p.x*38.+z*9.+y*3.)*smoothstep(.1,.6,y)*.5+.25*step(p.x,0.))*(a<b?.8:1.);c=mix(c,c*.35,SQ(x-.006,f)*step(.35,z)*.8);float m=max(SQ(b,f),SQ(a,f))*(1.-SQ(length(vec2(x,y-.01)*vec2(1.,.8))-.055,f));return vec4(c,m);}
`;
