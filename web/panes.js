// Okna bytů a kanceláří: členění rámu, stín ostění, záclony, žaluzie, věci na parapetu, adventní světla a ulice ve skle.
// Rozměr otvoru určuje buildings.js. Co je za oknem, je smyšlené; náhoda rn patří oknu, fk bytu.
export const PANES = `
float wB(vec2 p,vec2 c,vec2 h,float f){vec2 d=abs(p-c)-h;return smoothstep(f,-f,max(d.x,d.y));}
// svítící bod: zdálky aspoň přes pixel a o to slabší
float wD(float d,float r,float f){float R=max(r,f*.8);return smoothstep(R*1.4,R*.5,d)*min(1.,r*r/(R*R)*1.5)+.1*exp(-d*d*700.)*smoothstep(.08,.03,f);}
// co je ve skle místo oblohy: v ulici protější domy, u sídlišť a vilek i stromy; w = krytí oblohy. Odhad, ne skutečný odraz.
vec4 wRef(vec3 R,vec3 n,vec3 tn,float v,float st,float sd){
 float r=h1(vec2(sd,41.)),ct=max(.05,dot(R,n)),W=st==2.?32.+22.*r:st==0.||st==9.?17.+9.*r:st==1.||st==8.?11.+6.*r:26.,hy=v+R.y/ct*W,hx=dot(vW,tn)+dot(R,tn)/ct*W,f=fwidth(hx)+fwidth(hy),g=st==2.?24.:12.,b=floor(hx/g+r*7.),a=h1(vec2(b,sd)),D=1.-night,L=D*(.34+.3*smoothstep(0.,2.5,sunC.g));
 float HO=st==2.?10.+9.*a:st==0.?4.5+3.5*a+2.*(.5-abs(fract(hx/g+r*7.)-.5))*step(.4,a):8.5+5.*a,w=smoothstep(HO+.2+f,HO-.2-f,hy);
 vec3 c=mix(vec3(.6,.56,.46),mix(vec3(.58,.5,.43),vec3(.55,.56,.54),step(.5,h1(vec2(b,3.)))),step(.35,a))*.7;vec2 k=vec2(fract(hx/2.9)-.5,fract((hy-1.)/3.1)-.5);float o=step(abs(k.x),.2)*step(abs(k.y),.25)*(1.-smoothstep(.5,2.5,f))*step(hy,HO-.8);
 vec3 e=mix(c,vec3(.12,.13,.145),o)*L+night*(vec3(1.,.7,.4)*o*step(.7,h1(vec2(floor(hx/2.9),floor((hy-1.)/3.1)+sd)))*.35+vec3(.24,.17,.12)*(1.-.75*o));
 if(st==2.||st==0.||r>.8){float n=ns(vec2(hx*.13+sd,2.))*.7+ns(vec2(hx*.9,hy*.9))*.2,t=(n-.32)*(st==2.?20.:13.),m=smoothstep(.4+f,-.4-f,hy-t)*mix(.38,1.,leaf);e=mix(e,mix(vec3(.13,.115,.1),leafCol*1.3+.02,leaf)*(.55+.9*ns(vec2(hx,hy)*1.7))*L*.9+night*.012,m);w=max(w,m);}
 if(hy<0.)e=mix(st==1.||st==8.?vec3(.27,.26,.25):vec3(.2,.21,.17),vec3(.75,.78,.82),snow)*L+night*.03;return vec4(e,w);}
// zařízený pokoj: vrací barvy ve dne (světlo ubývá od okna), rmL tytéž pod lampou; b = stěny, podlaha a strop, r = náhoda okna
vec3 rmL;
vec3 wRoom(vec2 q,vec2 pv,vec4 b,float dp,float r,float near,vec2 fw,bool off){
 rmL=vec3(.3,.27,.24);if(near<=.01)return rmL;
 vec2 e=vec2(pv.x>0.?b.y:b.x,pv.y>0.?b.w:b.z),k=max((e-q)/(pv+vec2(pv.x<0.?-1e-5:1e-5,pv.y<0.?-1e-5:1e-5)),0.);float d=min(dp,min(k.x,k.y)),D=max(1.,distance(cameraPosition,vW)),f=fw.x*(1.+d/D)*.8,H=b.w-b.z,A=h1(vec2(r,2.)),B=h1(vec2(r,7.)),C=h1(vec2(r,11.)),E=h1(vec2(r,13.));vec2 h=q+pv*d;float y=h.y-b.z;
 vec3 wc=off||B<.42?vec3(.7,.68,.64):B<.62?vec3(.68,.6,.45):B<.74?vec3(.5,.58,.5):B<.86?vec3(.48,.56,.64):vec3(.64,.47,.38),w=wc,wd=A<.35?vec3(.3,.17,.085):A<.65?vec3(.45,.3,.17):vec3(.68,.67,.64);
 bool bk=d==dp,ce=!bk&&d==k.y&&pv.y>0.,fl=!bk&&d==k.y&&!ce;float sx=C<.5?-1.:1.,hw=(b.y-b.x)*.5,x=(h.x-(b.x+b.y)*.5)*sx;
 if(ce)w=vec3(.78,.77,.74);else if(fl)w=mix(vec3(.3,.2,.12),mix(vec3(.4,.13,.1),vec3(.33,.34,.36),step(.5,E)),wB(vec2(h.x,d),vec2(0.,1.9),vec2(hw*.62,.85),f));
 else if(bk){ // zadní stěna: dveře, skříň nebo knihovna, obraz
  float m=wB(vec2(x,y),vec2(hw-.55,1.),vec2(.43,1.01),f);w=mix(w,E<.5?vec3(.7,.69,.66):vec3(.36,.22,.12),m);w*=1.-.45*m*(1.-wB(vec2(x,y),vec2(hw-.55,.98),vec2(.37,.97),f));
  float ws=min(.95,hw-.6),hs=B<.5?2.05:1.75+.5*A;vec2 u=vec2(x+hw-ws,y-hs*.5);m=wB(u,vec2(0.),vec2(ws,hs*.5),f);
  if(E<.34){vec3 o=vec3(.05,.04,.035);float q2=u.y/.34,i=floor(q2),j=floor((u.x+i*.17)/.06),bh=.55+.35*h1(vec2(j,i+r));vec3 bc=mix(vec3(.38,.3,.24),.12+.5*vec3(h1(vec2(j,r)),h1(vec2(j,r+3.)),h1(vec2(i,j+r))),.6);o=mix(o,bc,step(fract(q2),bh)*step(.18,h1(vec2(j+i*9.,r))));o=mix(wd*.45,o,smoothstep(.05,.012,f));o=mix(o,wd,ln(fract(q2+.5)-.5,.06,f*3.));w=mix(w,o,m);}
  else if(E<.72)w=mix(w,wd*(1.-.6*ln(fract(u.x/.5)-.5,.012,f*2.)),m);
  else{vec2 a=vec2(x+hw*.3,y-1.62),z=vec2(.28+.2*A,.2+.12*C);vec3 pc=mix(vec3(.5,.45,.36),.1+.55*vec3(A,fract(B*7.),fract(C*5.)),step(a.y,.04+.07*sin(a.x*9.+r)));w=mix(w,wd*.5,wB(a,vec2(0.),z+.035,f));w=mix(w,pc,wB(a,vec2(0.),z,f));}
  if(off)w=mix(wc,wd,wB(vec2(x,y),vec2(-.2,.95),vec2(hw*.7,.95),f));}
 else{ // boční stěna: obrázky a nízká skříňka, na druhé straně police
  vec2 a=vec2(d-1.5-.5*A,y-1.6);w=mix(w,wd*.55,wB(a,vec2(0.),vec2(.3,.23),f)*step(.35,A));w=mix(w,mix(vec3(.6,.56,.48),vec3(.2,.3,.36),step(a.y,-.02)),wB(a,vec2(0.),vec2(.26,.19),f)*step(.35,A));w=mix(w,wd,wB(vec2(d,y),vec2(2.3,.42),vec2(.9,.42),f));if(E>.5)w=mix(w,wd*.7,wB(vec2(d,y),vec2(2.6,2.02),vec2(.5,.02),f));}
 // kouty jsou tmavší, jinak není poznat, kde končí stěna a začíná strop
 float cx=min(h.x-b.x,b.y-h.x),cy=min(y,H-y),cz=dp-d,c1=ce||fl?min(cx,cz):bk?min(cx,cy):min(cy,cz);w*=.62+.38*smoothstep(0.,.5,c1);
 vec3 lp=vec3((b.x+b.y)*.5-h.x,b.w-.45-h.y,dp*.5-d);float sd=.3+1.55*exp(-d*.95),sl=.5+1.15/(1.+dot(lp,lp)*.75);if(ce)sl*=.75+.7*exp(-dot(lp.xz,lp.xz)*2.2);
 vec3 L=w*sl,o=w*sd;
 // uprostřed pokoje stojací lampa, velká květina nebo opěradlo židle: proti stěně se při chůzi posouvá
 if(!off&&A>.3){float z=1.1+.7*B;if(z<d){vec2 g=q+pv*z;g=vec2(g.x-(b.x+b.y)*.5+sx*hw*(.25+.35*E),g.y-b.z);float f2=fw.x*(1.+z/D)*.8,m;vec3 oc;
  if(A<.55){m=wB(vec2(g.x/(1.2-.5*(g.y-1.4)),g.y),vec2(0.,1.52),vec2(.16,.13),f2);oc=vec3(.66,.58,.45);L=mix(L,oc*2.4,m);o=mix(o,oc*.6,m);m=wB(g,vec2(0.,.7),vec2(.014,.69),f2);oc=vec3(.1);}
  else if(A<.78){float n=ns(g*vec2(17.,13.)+r);m=smoothstep(f2*4.,-f2*4.,length((g-vec2(0.,1.3))/vec2(.36,.5))-.5-.75*n)*.95;oc=vec3(.05,.1,.03)*(.5+1.6*n);}
  else{m=max(wB(g,vec2(0.,.92),vec2(.21,.05),f2),wB(vec2(abs(g.x),g.y),vec2(.19,.7),vec2(.018,.3),f2));m=max(m,wB(g,vec2(0.,.72),vec2(.7,.02),f2));oc=wd*.6;}
  L=mix(L,oc*.9,m);o=mix(o,oc*.75,m);}}
 rmL=mix(rmL,L,near);return mix(vec3(.3,.27,.24),o,near);}
// q = bod na skle od středu okna, pv = posun na metr hloubky, dp = hloubka ostění, rm = pohled do pokoje, lit = svítí se
void wFlat(vec2 q,vec2 h,vec2 pv,float dp,float st,float sd,float ci,float row,float rn,vec2 fw,float near,vec3 rm,vec3 n,vec3 tn,float lit,bool stair,inout vec3 ins,inout vec3 em,inout vec3 frm,inout float fr,out vec3 nj,out vec3 ad,out float gls){
 float fk=h1(vec2(floor((ci+mod(sd,2.))*.5)+sd*1.3,row*2.7+sd)),day=1.-night,f=fw.x,W=2.*h.x,k=h1(vec2(sd,61.)),a=9.,b=9.,t=9.,bar=0.;bool off=st==5.||st==11.,orn=st==1.||st==8.,bath=h.x<.4;ad=vec3(0.);gls=1.;
 if((st==2.||st==9.)&&!stair){if(h1(vec2(fk,62.))<.2)k=fk;if(h1(vec2(fk,64.))<.13)frm=vec3(.17,.085,.045);}
 if(frm.r>frm.b*2.5&&frm.r>.2)frm*=.6;   // mořené dřevo na slunci jinak zoranžoví
 // křídla: svislé dělení a, b, vodorovné t, příčky bar
 if(stair)t=h.y*.36;else if(st==11.){}else if(orn){a=0.;t=k<.62?h.y*.34:9.;if(k>.8)bar=1.;}
 else if(W>1.5){if(k<.34)a=0.;else if(k<.55)a=-h.x*.3;else if(k<.72)a=h.x*.3;else if(k<.9||off){a=-h.x*.36;b=h.x*.36;}else a=0.;if(off&&k>.4||st==0.&&k>.93)t=h.y*.42;}
 else if(W>.95){a=k<.72?0.:9.;if(k>.6&&k<.72)t=h.y*.32;if(k>.9)bar=1.;}
 vec4 r=vec4(-h.x,h.x,-h.y,h.y);if(q.x<a)r.y=min(r.y,a);else r.x=a;if(b<9.){if(q.x<b)r.y=min(r.y,b);else r.x=b;}if(q.y<t)r.w=min(r.w,t);else r.z=t;
 vec2 id=vec2(step(a,q.x)+step(b,q.x),step(t,q.y));float pw=r.y-r.x,op=h1(vec2(rn,71.)),su=warm*step(6.,hour)*step(hour,23.);
 // v teple je část křídel otevřená (2) nebo vyklopená (1), v zimě jen výjimečně vyklopená
 int o=stair||st==11.?0:id.x==(h1(vec2(rn,72.))<.5||a>8.?0.:1.)&&id.y<.5?(op<.11*su&&pw<1.05&&row>.5&&!off&&!bath?2:op<.03+.24*su?1:0):0;
 float tl=o==1?.13*(q.y-r.z)/(r.w-r.z):0.;vec2 g=q+pv*tl;vec4 ds=vec4(g.x-r.x,r.y-g.x,g.y-r.z,r.w-g.y),wd=mix(vec4(.056),vec4(.092),step(vec4(h.xx,h.yy)-.001,abs(r)));if(o==2)wd=mix(vec4(.02),vec4(.045),step(vec4(h.xx,h.yy)-.001,abs(r)));if(st==11.)wd*=.6;
 vec4 m=smoothstep(wd+fw.xxyy,wd-fw.xxyy,ds);fr=max(max(m.x,m.y),max(m.z,m.w));float gr=0.;
 if(bar>.5&&o!=2){float y=(q.y-r.z)/(r.w-r.z)*(id.y<.5&&h.y>.6?3.:2.);fr=max(fr,ln((fract(y+.5)-.5)*(r.w-r.z)*.36,.013,fw.y)*step(.3,y)*step(y,(id.y<.5&&h.y>.6?2.7:1.7)));if(!orn)fr=max(fr,ln(g.x-(r.x+r.y)*.5,.013,f));}
 // spára mezi rámem a křídlem, zaoblená hrana, vyklopené křídlo má nahoře mezeru
 if(near>.01){vec4 u=abs(ds-(wd-.05));gr=smoothstep(.004+f,.002,min(min(u.x,u.y),min(u.z,u.w)))*min(1.,.006/f)*(o==2?0.:1.);if(o==1)gr=max(gr,step(ds.w-tl*1.1,.03)*step(.02,ds.w+tl)*.9);float el=min(min(ds.x-wd.x,ds.y-wd.y),min(ds.z-wd.z,ds.w-wd.w));frm*=1.-.55*gr*near;frm*=1.+.1*near*(smoothstep(-.012,-.004,-abs(el+.008)));}
 // stín ostění (q bývá z dálky i mimo otvor, proto max): slunce kreslí na sklo a rám ostrou hranu, jinak je tmavší horní okraj
 float sn=dot(sunD,n),sh=0.;if(sn>.02&&!off){vec2 s=abs(q+dp*vec2(dot(sunD,tn),sunD.y)/max(sn,.1))-h;sh=smoothstep(-.012-f,.012+f,max(s.x,s.y))*.5*smoothstep(.3,2.2,sunC.g);}
 sh=1.-(1.-sh)*(1.-.34*exp(-max(h.y-q.y,0.)*9.)-.14*exp(-max(h.x-abs(q.x),0.)*11.));frm*=1.-sh;
 // světlo bytu: od staré žárovky po studenou zářivku, někde jen televize
 float w1=h1(vec2(fk,31.)),tv=stair||off?0.:lit*step(h1(vec2(rn,33.)),.05)*step(17.5,hour);vec3 wm=w1<.13?vec3(1.,.45,.15):w1<.42?vec3(1.,.6,.28):w1<.74?vec3(1.,.74,.46):w1<.89?vec3(1.,.9,.76):w1<.975?vec3(.8,.91,1.):vec3(.85,.35,.9);if(off||stair)wm=off?vec3(.88,.95,1.):vec3(1.,.82,.55)*.55;if(tv>.5)wm=vec3(.42,.6,1.)*(.3+.4*ns(vec2(time*1.6,rn*90.)));wm*=lit;
 ins=rm*mix(.02,.3,day);em=rmL*wm*1.25;
 if(lit>.5&&near>.2&&tv<.5&&!off&&!stair){vec2 l=q+pv*1.7;float R=.12+.12*h1(vec2(rn,35.));l-=vec2((rn-.5)*.5,h.y+.12);em+=wm*2.2*smoothstep(R+f*2.,R-f*2.,length(l*vec2(1.,1.5)));}   // lustr
 vec2 s=q+pv*.12;float yb=s.y+h.y,ty=h.y*2.;vec3 ci3;
 if(bath){ins=vec3(.5,.52,.53)*mix(.03,.42,day)*(.85+.3*ns(q*40.)*near);em=wm*.6;}
 else if(!stair&&st!=11.){
  float kc=mix(h1(vec2(rn,5.)),h1(vec2(fk,5.)),step(.45,h1(vec2(rn,36.)))),fo=.8+.2*sin(s.x*(38.+20.*fk)+ns(vec2(s.x*7.,rn*30.))*5.)*near,ho=h1(vec2(rn,4.));
  if(row<.5&&h1(vec2(rn,38.))<.35)kc*=.4;   // v přízemí se lidé cloní před ulicí
  if(off)kc=kc<.45?.9:.99;
  if(kc<.46){ // záclona: celá, jen spodní, nebo zvednutá do oblouku
   float hem=kc<.1?ty*.62:0.,arc=kc>.36?ty*(.62-.45*pow(abs(s.x)/h.x,1.6)):0.,ed=yb+.015*sin(s.x*32.),la=kc<.1?step(ed,hem):smoothstep(arc+.02,arc+.05,ed);float pt=near*smoothstep(.02,.005,f);la*=.66+.1*fo-.16*pt*step(.6,ns(s*vec2(34.,30.)+rn*9.));
   ins=mix(ins,vec3(.52,.52,.5)*fo*mix(.1,.6,day),la);em=mix(em,wm*fo*.6,la*.95);}
  if(kc>.26&&kc<.68){ // závěsy, každá strana jinak zatažená
   float e=h.x*(s.x>0.?.35+.6*ho:.35+.6*fract(ho*7.)),cu=smoothstep(e-.02,e+.04,abs(s.x)+.03*sin(yb*3.));float hc=h1(vec2(fk,6.));vec3 cc=hc<.3?vec3(.56,.47,.35):hc<.5?vec3(.6,.6,.57):hc<.65?vec3(.36,.16,.13):hc<.8?vec3(.2,.29,.36):hc<.9?vec3(.27,.33,.22):vec3(.55,.4,.16);ins=mix(ins,cc*fo*mix(.05,.42,day),cu);em=mix(em,cc*wm*fo*.6,cu);}
  if(kc>.76&&kc<.95){ // vodorovné žaluzie: podle sklonu lamel je mezi nimi vidět dovnitř
   float dn=hour>17.||hour<7.?1.:0.,yl=ty*(1.-min(1.,.25+.9*ho+.4*dn)),cv=mix(.35+.5*fract(ho*11.),.92,dn*step(.4,rn)),p=fract(yb/.03),bl=step(yl,yb);cv=clamp(cv+pv.y*.12,.2,1.);float sl=mix(cv,smoothstep(cv+.04,cv-.04,p),smoothstep(.014,.005,f));vec3 bc=mix(vec3(.66,.65,.62),vec3(.5,.42,.33),step(.85,fk))*mix(.92,.62+.5*p,smoothstep(.014,.005,f));
   ins=mix(ins,bc*mix(.06,.62,day),bl*sl);em=mix(em,wm*bc*.22,bl*sl);float rl=smoothstep(.012+f,.008,abs(yb-yl));ins=mix(ins,vec3(.6)*mix(.06,.6,day),rl);}
  else if(kc>=.95&&!off||kc>.68&&kc<.71){float bl=step(ty*(.1+.75*ho),yb);vec3 bc=fk<.5?vec3(.68,.66,.6):fk<.75?vec3(.45,.5,.52):vec3(.55,.42,.3);ins=mix(ins,bc*mix(.07,.58,day),bl);em=mix(em,wm*bc*.45,bl);} // látková roleta
  ins*=1.-.55*sh;
  // parapet: květináče, orchideje, knihy, tu a tam kočka
  float dn=h1(vec2(fk,37.));if(near>.35&&dn>.3){vec2 u=q+pv*.08;float y=u.y+h.y-.075,i=floor(u.x/.32),x=u.x-(i+.5)*.32,A=h1(vec2(i+rn*31.,7.)),z=h1(vec2(i+rn*17.,9.)),ht=.12+.2*fract(A*13.),mk=0.;x-=(z-.5)*.08;vec3 pc=mix(vec3(.45,.2,.1),mix(vec3(.75),vec3(.25,.33,.4),step(.8,z)),step(.45,fract(A*29.)));
   if(A<.62*dn&&abs((i+.5)*.32)<h.x-.1){
    if(z<.6){vec2 d=vec2(x/(.09+.05*z),(y-.1-ht*.5)/(ht*.62));float l=ns(vec2(x,y)*38.+i),v2=length(d)+l*.7-.35;ci3=vec3(.055,.105,.03)*(.5+1.5*l);mk=smoothstep(1.+f*9.,1.-f*9.,v2+.2);}
    else if(z<.8){float sx=x-.05*sin(y*6.);mk=wB(vec2(sx,y),vec2(0.,.24),vec2(.004,.15),f)*.8;ci3=vec3(.1,.16,.05);vec2 c=vec2(sx,mod(y,.05)-.025);float fl=smoothstep(.026+f,.02-f,length(c))*step(.25,y)*step(y,.4);ci3=mix(ci3,z<.7?vec3(.85,.8,.82):vec3(.62,.12,.35),fl);mk=max(mk,fl);}
    else if(z<.93){float bx=floor((x+.12)/.03);ci3=.55*vec3(h1(vec2(bx,rn)),h1(vec2(bx,rn+3.)),h1(vec2(bx,rn+6.)))+.05;mk=wB(vec2(x,y),vec2(0.,.08+.02*sin(bx*3.)),vec2(.12,.1),f);}
    else{vec2 c=vec2(abs(x-.0),y);float t1=length(vec2(x,(y-.11)*.72))-.085,t2=length(vec2(x-.02,y-.25))-.055,t3=max(abs(abs(x-.02)-.034)-.02+(y-.29)*.5,abs(y-.3)-.03);mk=smoothstep(f,-f,min(t1,min(t2,t3)));ci3=fract(A*19.)<.5?vec3(.05,.045,.04):vec3(.42,.22,.09);}
    if(z<.8){float po=wB(vec2(x/(1.+y*2.),y),vec2(0.,.055),vec2(.05,.062),f);ci3=mix(ci3,pc,po);mk=max(mk,po);}
    ins=mix(ins,ci3*mix(.05,.75,day)*(1.-.4*sh),mk);em=mix(em,ci3*wm*.3,mk);}}
  // advent až Tři krále: svícen, papírová hvězda nebo řetěz, svítí od soumraku do noci a ráno
  if((mo>11.||mo<.21)&&!off&&f<.12){float z=h1(vec2(rn,51.)),on=night*(hour>15.||hour<.4?1.:hour>5.5&&hour<8.5?.5:0.),cx=a<9.&&abs(a)<.5?mix(-h.x,a,.5):0.;if(on>.0&&hour>22.&&z*7.-floor(z*7.)<.5)on=0.;vec2 u=q+pv*.07;
   if(z<.1){u-=vec2(cx,.085-h.y);float j=clamp(floor(u.x/.062+.5),-3.,3.),x=u.x-j*.062,hj=.13+.045*(3.-abs(j)),wo=max(wB(u,vec2(0.,.012),vec2(.23,.016),f),smoothstep(.009+f,.007-f,abs(u.y-.225+abs(u.x)*.73))*step(.03,u.y)*step(abs(u.x),.24)),ca=wB(vec2(x,u.y),vec2(0.,hj-.03),vec2(.008,.03),f);ins=mix(ins,vec3(.5,.36,.2)*mix(.04,.6,day),wo);ins=mix(ins,vec3(.75,.72,.62)*mix(.05,.7,day),ca);em*=1.-.7*max(wo,ca);ad+=on*vec3(1.,.55,.18)*(3.2*wD(length(vec2(x,(u.y-hj-.018)*.65)),.011,f)+.12*exp(-dot(u-vec2(0.,.2),u-vec2(0.,.2))*28.));}
   else if(z<.17){float R=min(.19,h.y*.4);u-=vec2(cx,h.y*.05);float N=z<.135?5.:8.,an=atan(u.x,u.y)/6.2832*N,fa=fract(an+.5)-.5,rr=length(u),ed=R*mix(1.,N<6.?.4:.52,abs(fa)*2.),m2=smoothstep(f,-f,rr-ed);vec3 sc=fract(z*97.)<.45?vec3(1.,.2,.05):fract(z*97.)<.75?vec3(1.,.55,.13):vec3(1.,.8,.55);ins=mix(ins,mix(vec3(.7),sc,.7)*mix(.04,.5,day)*(fa>0.?1.:.72),m2);em*=1.-m2;ad+=on*sc*(m2*(fa>0.?1.05:.7)*(1.25-.5*rr/R)+.1*exp(-rr*rr*14.));}
   else if(z<.25){vec2 e=h-abs(u);float al=e.x<e.y?u.y:u.x,d=min(e.x,e.y)-.125+.012*sin(al*23.),i=floor(al/.085),hu=h1(vec2(i,rn));vec3 lc=fract(z*61.)<.4?.5+.5*cos(6.283*(floor(hu*4.)*.25+vec3(0.,.33,.67))):vec3(1.,.68,.34);ad+=on*lc*2.4*wD(length(vec2(al-(i+.5)*.085,d)),.0085,f);}}
 }
 nj=(vec3(h1(vec2(rn+id.x,21.)),h1(vec2(rn+id.y*3.,22.)),h1(vec2(rn+id.x,23.)))-.5)*.035;
 if(o==1)nj.y+=.09;
 if(near>.01&&!off){if(st==0.||orn)nj.xy+=(vec2(ns(q*vec2(5.,3.4)+rn*40.),ns(q*vec2(4.,4.6)+rn*70.))-.5)*.022*near;   // staré tažené sklo vlní odraz
  // prach a zaschlé kapky: v koutech křídel a v pruzích, každý byt jinak dlouho nemytý
  float dt=h1(vec2(fk,43.));dt*=dt*(row<.5?1.25:.9);vec4 u=max(ds-wd,0.);float ec=exp(-min(u.x,u.y)*16.)*.5+exp(-u.z*9.)*.8+exp(-u.w*22.)*.3,n=ns(q*vec2(31.,2.6)+rn*50.)*.6+ns(q*vec2(9.,7.)+rn*20.)*.4,sp=smoothstep(.8,.95,ns(q*vec2(83.,61.)+rn*9.))*smoothstep(.01,.003,f),dv=min(.5,dt*near*(.1+ec*.45*(.4+n)+.3*smoothstep(.45,.85,n)+.18*sp));
  ins=mix(ins,vec3(.5,.48,.44)*mix(.012,.3+.35*(1.-sh)*clamp(sn*3.,0.,1.)*smoothstep(.3,2.2,sunC.g),day),dv);em*=1.-.35*dv;gls=1.-.45*dv;}
 // otevřené křídlo: v otvoru není sklo, křídlo stojí kolmo dovnitř u závěsů
 if(o==2){gls=0.;float hx=id.x<.5?r.x:r.y,kx=(hx-q.x)/(abs(pv.x)<1e-3?1e-3:pv.x),yy=q.y+pv.y*kx;ins*=.8;if(kx>0.&&kx<pw&&yy>r.z&&yy<r.w){float e=min(min(kx,pw-kx),min(yy-r.z,r.w-yy)),z=smoothstep(.075,.06,e);ins=mix(ins*1.1+.02*day,frm*.55*mix(.05,1.,day),z);em=mix(em,frm*wm*.5,z);}}
}`;
