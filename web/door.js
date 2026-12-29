// Vchody obyčejných domů: křídla dveří, zvonky, schránky, cedulky a sklepní okénka kreslí shader zdi (LEAF, WALL v buildings.js),
// ostění, schod, lampu, škrabák, rohož, popelnice a kolo staví entry() v okolí kamery. Rozměry dveří jsou na obou místech stejné (doorSize a DSIZE).
// Druh dveří a vybavení jsou odhad podle stylu domu; čísla domů v datech nejsou, proto jsou cedulky prázdné.

// průjezd s vraty: jen činžovní patrové domy (staré domy mají vrata v oldH) s aspoň třemi osami; lichá semínka, sudá mohou mít uprostřed rizalit
export const carriage = (st, s8, fl, m) => st == 8 && fl > 1 && m > 2 && (s8 % 10 == 1 || s8 % 10 == 7);
// svítí světlo u vchodu (stejně ve WALL)
export const lampOn = (st, s8) => s8 % 5 < (st == 2 || st == 9 ? 4 : 2);
// poloviční šířka a výška dveří a výška prahu; terén bývá asi 25 cm nad patou zdi
export const doorSize = (st, cw, g0, vr) => vr ? [Math.min(1.2, cw * .46), Math.min(1.27, g0 * .4 - .07), .2] : st == 2 ? [Math.min(1.02, cw * .42), Math.min(1.32, g0 * .42), .12] : [st == 0 ? .52 : st == 11 ? .8 : st == 2 || st == 9 || st == 5 ? Math.min(1.02, cw * .42) : .75, Math.min(st == 0 ? 1.04 : 1.23, g0 * .5 - .2), .3];
export const DSIZE = `bool vr=st==8.&&!plain&&fl>1.5&&n>2.5&&(si%10==1||si%10==7);vec3 ds=vr?vec3(min(1.2,cw*.46),min(1.27,g0*.4-.07),.2):st==2.?vec3(min(1.02,cw*.42),min(1.32,g0*.42),.12):vec3(st==0.?.52:st==11.?.8:st==2.||st==9.||st==5.?min(1.02,cw*.42):.75,min(st==0.?1.04:1.23,g0*.5-.2),.3);`;

export const LEAF = `
float dB(vec2 p,vec2 h,vec2 f){vec2 d=smoothstep(h+f,h-f,abs(p));return d.x*d.y;}
// zapuštěná výplň: horní hrana ve stínu, spodní chytá světlo
vec3 dPan(vec3 c,vec2 p,vec2 h,vec2 f){vec2 a=abs(p)-h;float m=max(a.x,a.y),w=max(f.x,f.y),e=smoothstep(.02+w,.02-w*.4,abs(m+.02))*min(1.,.05/w),s=a.y>a.x?(p.y>0.?-.5:.34):(p.x>0.?.12:-.3);return c*(1.+s*e)*(1.+.05*step(m,-.04));}
vec3 dCol(float k){return k<.17?vec3(.27,.15,.075):k<.36?vec3(.115,.06,.034):k<.5?vec3(.055,.085,.065):k<.6?vec3(.14,.032,.03):k<.72?vec3(.14,.165,.18):k<.88?vec3(.46,.455,.42):vec3(.3,.23,.14);}
// křídlo dveří: x od osy, y od prahu, h poloviční rozměry; k druh 0 rodinný dům, 1 dvoukřídlé, 2 prosklené, 3 vrata; a = sklo, ro = drsnost
vec4 dLeaf(vec2 q,vec2 h,vec2 f,float sd,int k,out float ro){
 float T=2.*h.y,w=max(f.x,f.y),a=0.,v=h1(vec2(sd,19.)),y=q.y,wd=1.-smoothstep(.02,.1,w);vec3 c=dCol(h1(vec2(sd,12.)));ro=.55;vec3 br=v<.5?vec3(.42,.3,.12):vec3(.4,.4,.39);
 if(k==2){
  c=v<.35?vec3(.6):v<.62?vec3(.05,.053,.058):v<.8?vec3(.2,.1,.05):vec3(.09,.15,.13);ro=.4;float xs=h.x*.36,x=q.x-xs,e=min(h.x-abs(q.x),min(y,T-y));
  float b=max(max(smoothstep(.055+f.x,.055-f.x,e),ln(x,.05,f.x)),max(ln(y-min(2.12,T-.3),.045,f.y),smoothstep(.22+f.y,.22-f.y,y)));if(v>.45)b=max(b,ln(y-1.02,.045,f.y)*step(q.x,xs));a=1.-b;
  c*=1.-.45*ln(x+.055,.008,f.x)-.3*ln(e-.055,.006,w);c=mix(c,c*.6,dB(q-vec2(xs-.3,min(2.12,T-.3)-.075),vec2(.14,.025),f)); // zavírač
  float g=ln(x+.13,.016,f.x)*smoothstep(.34+f.y,.34-f.y,abs(y-1.12));c=mix(c,vec3(.5),g);a*=1.-g;
  if(v>.3&&v<.7){float s=ln(y-1.45,.05,f.y)*step(.35,fract(q.x*7.))*a*wd;c=mix(c,vec3(.55),s*.7);a*=1.-s*.7;} // výstražný pruh na skle
  return vec4(c,a);}
 bool two=k==1||k==3;float hw=two?h.x*.5:h.x,x=two?abs(q.x)-hw:q.x,tr=two&&T>2.35?(k==3?T-.5:min(2.14,T-.42)):T;vec3 c0=c;
 c*=.9+.2*mix(.5,ns(vec2(q.x*46.+ns(vec2(y*2.,sd))*2.,y*1.6)),wd);
 vec2 p=vec2(x,y);
 if(k==0){
  c=c*(1.-.5*smoothstep(.022+f.x,.0,abs(h.x-.055-abs(x)))*min(1.,.03/f.x));float ix=h.x-.06;
  if(v<.27){ // hladké novější dveře s úzkým sklem a dlouhým madlem
   float u=h1(vec2(sd,28.));c=(u<.45?vec3(.05,.053,.058):u<.7?vec3(.24,.13,.065):vec3(.6))*(.95+.1*ns(vec2(q.x*(u<.7?40.:3.),y*2.)));ro=.4;a=dB(p-vec2(.12,1.12),vec2(.075,.72),f);c*=1.-.35*ln(fract((y-.1)/.42)-.5,.012,f.y/.42)*step(x,.0);float g=dB(p-vec2(-.33,1.1),vec2(.014,.42),f);c=mix(c,vec3(.5),g);return vec4(c,a);}
  if(v<.52){for(int i=0;i<3;i++){float z=i==0?.46:i==1?1.1:1.68,hz=i==0?.25:i==1?.24:.2;c=dPan(c,vec2(abs(x)-.215,y-z),vec2(.15,hz),f);if(i==2&&v>.4)a=dB(vec2(abs(x)-.215,y-z),vec2(.12,hz-.03),f);}}
  else if(v<.78){c=dPan(c,p-vec2(0.,.5),vec2(ix-.12,.28),f);a=dB(p-vec2(0.,1.42),vec2(ix-.12,.48),f);float b=max(ln(x,.014,f.x),ln(abs(y-1.42)-.17,.014,f.y));a*=1.-b;}
  else{c*=1.-.45*ln(fract(x*7.5)-.5,.045,f.x*7.5);vec2 d=p-vec2(0.,1.58);float m=abs(d.x)+abs(d.y)*.8;a=smoothstep(.15+w,.15-w,m);c=mix(c,c0*1.35,smoothstep(.2+w,.2-w,m)*(1.-a));}
 }else{
  if(y<tr){
   if(k==3){bool pl=v<.4;c=dPan(c,p-vec2(0.,.52),vec2(hw-.1,.36),f);if(pl)c*=1.-.45*ln(fract(x*6.5)-.5,.04,f.x*6.5)*step(1.,y);else{float m=(tr+.98)*.5;c=dPan(c,vec2(abs(x)-hw*.46,y-m),vec2(hw*.36,(tr-.98)*.5-.1),f);}
    vec2 d=vec2(q.x-hw,y-1.02);float e=max(abs(d.x)-hw+.13,abs(d.y)-1.);if(tr>2.08)c*=1.-.6*ln(e,.008,w); // malá dvířka v pravém křídle
    c=mix(c,vec3(.1,.1,.105),smoothstep(.1+f.y,.1-f.y,y)*.8);}
   else if(v<.36){for(int i=0;i<3;i++){float z=i==0?.42:i==1?1.02:1.66,hz=i==0?.24:i==1?.22:.3;c=dPan(c,p-vec2(0.,z),vec2(hw-.1,hz),f);}}
   else{c=dPan(c,p-vec2(0.,.5),vec2(hw-.1,.3),f);float hz=(tr-.98)*.5-.08,z=.98+hz;vec2 d=p-vec2(0.,z);float r=hw-.11,cx=v>.68?max(0.,d.y-hz+r):0.;a=dB(d,vec2(r,hz),f)*(cx>0.?smoothstep(r+w,r-w,length(vec2(d.x,cx))):1.);
    float m=max(ln(fract(x*9.+.5)-.5,.07,f.x*9.),ln(abs(d.y)-hz*.55,.012,f.y))*mix(1.,.0,smoothstep(.05,.12,w));c=mix(c,vec3(.035),a*m);a*=1.-m*.95;c*=1.-.35*ln(max(abs(d.x)-r,abs(d.y)-hz),.012,w);} // mříž za sklem
   float s=dB(vec2(q.x-hw,y-1.12),vec2(.13,.022),f)*(k==1&&v<.68?1.:0.);c=mix(c,br*.8,s);a*=1.-s;
   c*=1.-.65*ln(q.x,.009,f.x);c=mix(c,c0*1.25,ln(q.x-.03,.018,f.x)*.5);
  }else{a=dB(vec2(q.x,y-(tr+T)*.5-.02),vec2(h.x-.06,(T-tr)*.5-.055),f);float b=ln(fract(q.x/(h.x*.667)+.5)-.5,.025,f.x/(h.x*.667));if(n_(sd)>.5)b=ln(q.x,.02,f.x);a*=1.-b;c=c0;}
  c*=1.-.5*ln(y-tr,.02,f.y)*step(.1,T-tr);
 }
 // štítek s klikou a zámkem
 float kx=k==0?-(h.x-.13):.085,o=k==3?1.:0.;vec2 d=vec2(q.x-kx,y-1.05);float g=max(dB(d,vec2(.02,.11),f),dB(d-vec2(k==0?.045:.04,.045),vec2(.06,.011),f));c=mix(c,br,g);a*=1.-g;c*=1.-.8*dB(d+vec2(0.,.05),vec2(.006,.012),f);
 c*=1.-.28*smoothstep(.16,.0,y);return vec4(c,a);
}`.replace('n_(sd)', 'h1(vec2(sd,29.))');

// zeď kolem dveří a sklepní okénka pod okny; běží jen zblízka
export const DWALL = `
   if(!shop&&row<.5&&st!=2.&&!pg&&vI.w!=2.&&!gate&&!gar&&fw.x<.09){
    // sklepní okénko v soklu s mříží
    if(!door&&!skip&&orn&&!(st==1.&&si%3==1)&&si%3!=1&&ce.y-h.y>.85&&h1(vec2(ci,sd+61.))>.25){vec2 cc=vec2(0.,.49),ch=vec2(orn?.3:.38,.13);float o=bx(p,cc,ch,fw);c=mix(c,trim*.9,bx(p,cc,ch+.05,fw)*(1.-o)*.55);vec2 qq=p+pv*.14;float i2=bx(qq,cc,ch,fw);vec3 g=mix(base*.42,vec3(.022,.024,.027),i2);
     float b=orn?ln(fract(p.x/.1)-.5,.09,fw.x/.1):max(ln(fract(p.x/.05)-.5,.08,fw.x/.05),ln(fract(p.y/.05)-.5,.08,fw.y/.05))*.6;c=mix(c,mix(g,vec3(.07,.07,.072),b),o);xB*=1.-o;xR=mix(xR,.6,o);}
    float d0=st==1.&&(si/3)%3>0?((si/3)%3==1?0.:n-1.):min(floor(per*.5),n-1.),dq=plain?ci:d0+per*floor((ci-d0)/per+.5),du=vB.x-(dq+.5)*cw;
    if(front&&dq>-.5&&dq<n-.5&&abs(du)<2.6&&st!=3.&&st!=6.&&st!=7.&&st!=10.&&(!plain||vI.w>250.5)){
     float hw=ds.x,nz=1.-smoothstep(.006,.02,fw.x),k=h1(vec2(sd,71.));
     // zvonky s hovorem, u rodinného domu jen tlačítko
     if(st==0.){vec2 b=vec2(du-.62,v-1.6);float o=dB(b,vec2(.03,.045),fw);c=mix(c,mix(vec3(.55),vec3(.06),dB(b,vec2(.012),fw)),o);}
     else{float cs=orn?1.:2.,rw=clamp(orn?fl+1.:fl,2.,9.),hy=.085+.0275*rw;vec2 b=vec2(du-hw-(orn?.44:.24),v-1.56);float o=dB(b,vec2(.085,hy),fw);vec3 m=(orn&&k<.6?vec3(.36,.27,.12):vec3(.42,.43,.44))*(.9+.2*ns(vec2(b.x*8.,v*60.)));
      float gy=hy-.085-b.y,fy=fract(gy/.055)-.5,bt=0.,lb=0.;if(gy>0.&&gy<rw*.055){float ax=cs>1.5?abs(b.x)-.04:b.x;bt=dB(vec2(ax-(cs>1.5?.02:.05),fy*.055),vec2(.009),fw);lb=dB(vec2(ax+(cs>1.5?.012:.018),fy*.055),vec2(cs>1.5?.018:.045,.013),fw);}else if(gy<0.&&gy>-.07)m*=1.-.75*nz*step(abs(b.x),.055)*step(.5,fract(b.x*70.))*step(.5,fract(gy*70.));
      m=mix(m,vec3(.62,.61,.57),lb*nz);m=mix(m,vec3(.05),bt*nz);c*=1.-.35*dB(b+vec2(-.008,.02),vec2(.095,hy+.005),fw+.012)*(1.-o);c=mix(c,m,o);xR=mix(xR,.38,o);xB*=1.-o;
      // smaltované cedulky bez čísla: v datech čísla domů nejsou
      for(int i=0;i<(orn&&k>.25?2:1);i++){vec2 e=vec2(b.x,v-2.14-float(i)*.21);float a=dB(e,vec2(.125,.085),fw);vec3 s=mix(vec3(.66),i==0?vec3(.3,.022,.025):vec3(.02,.05,.2),dB(e,vec2(.112,.072),fw));c*=1.-.25*dB(e+vec2(0.,.015),vec2(.13,.09),fw+.01)*(1.-a);c=mix(c,s,a);xR=mix(xR,.22,a);xB*=1.-a;}
      // sestava schránek u bytových domů
      if((st==2.||st==9.)&&n>1.5&&k>.35){float rr=fl>6.5?4.:3.;vec2 e=vec2(du+hw+.44,v-1.4),hh=vec2(.33,.115*rr);float a=dB(e,hh,fw);vec2 u=(e+hh)/vec2(.165,.23),g=(fract(u)-.5)*vec2(.165,.23);vec3 s=(k<.6?vec3(.4,.41,.42):k<.8?vec3(.16,.1,.06):vec3(.1,.14,.12))*(.92+.16*h1(floor(u)+sd));
       s*=1.-.6*max(ln(abs(g.x)-.0825,.005,fw.x),ln(abs(g.y)-.115,.005,fw.y));s*=1.-.85*dB(g-vec2(0.,.07),vec2(.055,.008),fw);s=mix(s,vec3(.62),dB(g-vec2(-.015,.025),vec2(.04,.013),fw)*nz*step(.15,h1(floor(u)+sd+3.)));s=mix(s,vec3(.5),dB(g-vec2(.055,-.03),vec2(.009),fw));
       c*=1.-.4*dB(e+vec2(0.,.03),hh+.02,fw+.015)*(1.-a);c=mix(c,s,a);xR=mix(xR,.42,a);xB*=1.-a;}}
     if(st==0.){vec2 e=vec2(du+.88,v-1.52);float a=dB(e,vec2(.125,.085),fw);c=mix(c,mix(vec3(.66),k<.7?vec3(.3,.022,.025):vec3(.02,.05,.2),dB(e,vec2(.112,.072),fw)),a);xR=mix(xR,.22,a);xB*=1.-a;}
     // světlo u dveří: v noci osvítí omítku kolem, svítí jen u části domů
     if(night>0.&&!vr&&!plain&&(!orn||si%3!=0)&&si%5<(st==2.||st==9.?4:2)){vec2 e=orn?vec2(du+hw+.44,v-2.3):st==0.?vec2(du+.74,v-1.9):vec2(du*.7,v-2.*ds.y-.1);xE+=c*night*vec3(1.,.8,.55)*.55*exp(-1.7*dot(e,e))*(1.-.6*dB(vec2(du,v-ds.y-ds.z),ds.xy,fw));}
    }
   }`;

// prostorové díly vchodu; uc osa dveří, z posun zdi (rizalit), tools = kreslicí funkce z cell()
export function entry({st, s8, fl, m, uc, cw, L, g0, base, orn, trim, w, nn, quad, slab, box, zat, mobile}) {
  const at = (u, d) => { const p = w(u, d, 0); return zat(p[0], -p[2]); };
  const vr = carriage(st, s8, fl, m), [hw, hh, d0] = doorSize(st, cw, g0, vr), pv = st == 0 ? 0 : .13, gy = Math.max(base, at(uc, .3) + pv), dark = [.05, .05, .053], gran = orn ? [.36, .355, .345] : [.5, .49, .47], up = [0, 1, 0];
  if (vr) { for (const s of [-1, 1]) { const a = uc + s * (hw + .02); slab(a - .13, a + .13, .3, base - .4, gy + .3, gran); slab(a - .08, a + .08, .24, gy + .3, gy + .46, gran); } slab(uc - hw, uc + hw, .1, base - .4, base + d0, gran); }
  else {
    const a = orn || st == 0 ? .85 : hw + .1, y = Math.min(base + .62, Math.max(gy + .1, base + d0 + .01)); slab(uc - a, uc + a, .42, base - .5, y, gran);
    if (s8 % 7 && !(mobile && s8 % 2)) quad(w(uc - .38, .39, y + .014), w(uc + .38, .39, y + .014), w(uc + .38, .06, y + .014), w(uc - .38, .06, y + .014), up, s8 % 3 ? [.045, .043, .042] : [.16, .1, .055]);
    if (orn && s8 % 3 && !(mobile && !lampOn(st, s8))) { const l = uc - hw - .44; slab(l - .055, l + .055, .15, base + 2.25, base + 2.48, [.72, .69, .6]); if (lampOn(st, s8)) { const h0 = base + 2.26, h1 = base + 2.47, c = [.72, .66, .5]; quad(w(l - .045, .152, h0), w(l + .045, .152, h0), w(l + .045, .152, h1), w(l - .045, .152, h1), nn, c, 6); for (const s of [-.057, .057]) quad(w(l + s, .03, h0), w(l + s, .14, h0), w(l + s, .14, h1), w(l + s, .03, h1), nn, c, 6); } slab(l - .075, l + .075, .18, base + 2.48, base + 2.52, dark); slab(l - .04, l + .04, .16, base + 2.21, base + 2.25, dark); }
    if (orn && s8 % 4 == 1 && !mobile) { const l = uc - hw - .17; box(l - .13, l + .13, .27, .285, gy + .1, gy + .16, dark, 1); for (const s of [-1, 1]) box(l + s * .12 - .01, l + s * .12 + .01, .27, .285, gy - .2, gy + .1, dark, 1); }
  }
  // popelnice vedle vchodu, chodník bývá o něco výš než terén; jen kde je u zdi rovno
  if ((st == 0 || st == 9) && s8 % 5 == 2) for (let k = 0; k < (s8 % 2 && !mobile ? 2 : 1); k++) { const u = uc + hw + .95 + k * .64, y = at(u, .4); if (u > L - .3 || Math.abs(y - base) > .5) continue; const c = [[.035, .036, .038], [.42, .3, .02], [.02, .075, .2]][(k + (s8 >> 4)) % 3], q = c.map(v => v * .75);
    box(u - .2, u + .2, .16, .6, y + .05, y + .5, q); box(u - .23, u + .23, .12, .65, y + .5, y + .93, c); box(u - .255, u + .255, .08, .69, y + .93, y + .99, c, 1); }
  // kolo opřené o zeď
  if (!mobile && s8 % 11 == 4 && st != 0 && uc - hw - 2.3 > 0) {
    const c0 = uc - hw - 1.42, y = at(c0, .3) + pv * .8; if (Math.abs(y - base) > .5) return; const P = (u, h) => w(c0 + u, .36 - h * .24, y + h), bar = (u, h, u2, h2, t, c) => { const l = Math.hypot(u2 - u, h2 - h), a = (h - h2) / l * t, b = (u2 - u) / l * t; quad(P(u - a, h - b), P(u2 - a, h2 - b), P(u2 + a, h2 + b), P(u + a, h + b), nn, c, 1); }, col = [[.3, .03, .03], [.03, .08, .2], [.04, .04, .045], [.05, .14, .1]][(s8 >> 3) % 4], gr = [.4, .4, .4];
    for (const x of [-.53, .53]) { for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, b = a + Math.PI / 6, C = Math.cos, S = Math.sin; quad(P(x + C(a) * .34, .34 + S(a) * .34), P(x + C(b) * .34, .34 + S(b) * .34), P(x + C(b) * .3, .34 + S(b) * .3), P(x + C(a) * .3, .34 + S(a) * .3), nn, dark); } for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4 + .3; bar(x - Math.cos(a) * .3, .34 - Math.sin(a) * .3, x + Math.cos(a) * .3, .34 + Math.sin(a) * .3, .0025, gr); } }
    for (const [a, b, c, d, t = .015, q = col] of [[-.53, .34, -.05, .3], [-.53, .34, -.2, .78], [-.05, .3, -.24, .92], [-.05, .3, .36, .74], [-.2, .78, .34, .84], [.53, .34, .33, .92], [.33, .95, .46, 1, .012, dark], [-.36, .95, -.12, .95, .03, dark], [-.05, .3, .04, .16, .012, gr]]) bar(a, b, c, d, t, q);
  }
}
