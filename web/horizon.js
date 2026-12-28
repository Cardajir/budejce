// Krajina za městem: skutečné kopce až po Kleť, Šumavu a Novohradské hory. Síť navazuje na okraj města
// a směrem ven řídne; výšky a barvy připravuje tools/build_horizon.py. Načítá se až po spuštění modelu.
import * as T from 'three';
const NA = 448, NR = 80, SM = 9, FAR = 45500, NEAR = 13500, SPLIT = 38;   // NA, NR a SM musí souhlasit s build_horizon.py

// Vzhled krajiny za městem je ODHAD, ne skutečná pole, lesy, rybníky ani vesnice: snímek dává jen celkový tón,
// tmavá místa (lesy) a světlé plochy; mozaiku polí s mezemi, koruny stromů, rybníky a střechy dopočítá shader.
// Každý vzor se podle velikosti pixelu (fwidth) rozplyne ve svůj průměr, aby v dálce neblikal.
const LAND = `varying float vS;
float fh(vec2 i){uvec2 u=uvec2(ivec2(i)+32768);uint n=(u.x*1597334673u)^(u.y*3812015801u);n*=2654435769u;return float(n>>8u)/16777216.;}
float fz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}
vec3 zima(vec3 c){return mix(mix(vec3(dot(c,vec3(.3,.55,.15)))*vec3(1.32,1.1,.74),c,.35),c,leaf);}
vec3 land(vec3 o,float l,float slope,out float mz,inout float w,out float pond){
 vec2 p=vW.xz,dx=dFdx(p),dy=dFdy(p);
 // velikost pixelu v metrech; při pohledu z boku je protažený, bere se kompromis mezi oběma směry
 float a=length(dx),b=length(dy),px=mix(sqrt(a*b),max(a,b),.2)+.01;
 vec2 wp=p+vec2(fz(p/620.),fz(p/620.+31.))*420.+vec2(fz(p/90.),fz(p/90.+7.))*36.;
 // pole: každý katastr má vlastní směr, v něm pruhy různé šířky dělené na lány
 vec2 di=floor(wp/1250.);float an=fh(di)*3.14159;mat2 R=mat2(cos(an),sin(an),-sin(an),cos(an));
 vec2 r=R*(p+vec2(fz(p/140.),fz(p/140.+13.))*22.),fw=abs(R*dx)+abs(R*dy);
 float H=150.+120.*fh(di+5.),row=floor(r.y/H),L=240.+420.*fh(vec2(row,di.x+di.y*17.)),x=r.x/L+fh(vec2(row,3.)),col=floor(x);
 vec2 id=vec2(col+di.y*131.,row+di.x*71.);float t=fh(id),t2=fh(id+19.);
 if(t2>.62){float sp=step(.5,fract(r.y/H));t=fh(id+sp*47.+101.);}   // část lánů je rozdělená na půl
 vec3 f=t<.27?vec3(.062,.092,.028):t<.48?vec3(.098,.132,.042):t<.64?vec3(.046,.070,.026):t<.76?vec3(.130,.150,.062):t<.86?mix(vec3(.19,.15,.10),vec3(.27,.215,.095),leaf):t<.94?vec3(.135,.102,.070):vec3(.255,.230,.150);
 f*=.86+.28*fh(id+3.);
 // řádky a skvrny uvnitř lánu
 f*=1.+.16*(fz(p/55.)-.5)*smoothstep(50.,18.,px)+.10*sin(r.y*.42)*smoothstep(5.,2.,fw.y)*step(.4,t2);
 float fa=1.-smoothstep(.12,.45,max(fw.x/L,fw.y/H));f=mix(vec3(.102,.118,.050),f,fa);
 f=zima(f);
 float ex=(.5-abs(fract(x)-.5))*L,ey=(.5-abs(fract(r.y/H)-.5))*H;
 mz=max(1.-smoothstep(4.-fw.x,4.+fw.x,ex),1.-smoothstep(4.-fw.y,4.+fw.y,ey))*min(1.,9./(px+1.))*fa;
 vec3 mc=zima(mix(vec3(.036,.052,.022),vec3(.20,.18,.13),step(.8,fh(id+11.))));   // mez s keři, občas polní cesta
 f=mix(f,mc,mz*.85);
 f*=mix(1.,clamp(l/.12,.65,1.5),.4);
 // světlé plochy ze snímku (obce, holé plochy) zůstávají
 f=mix(f,o,smoothstep(.22,.36,l)*.45);
 // les: tmavá místa snímku s roztřepeným okrajem, navíc svahy a kopce
 vec2 j=(vec2(fz(p/70.),fz(p/70.+5.))-.5)*90.+(vec2(fz(p/22.),fz(p/22.+9.))-.5)*30.*smoothstep(30.,8.,px);
 float lo=dot(orto(vW+vec3(j.x,0.,j.y)),vec3(.3,.55,.15));
 float n=fz(p/520.+3.)*.62+fz(p/170.)*.26+fz(p/48.)*.12*smoothstep(40.,12.,px)+.06*smoothstep(12.,40.,px);
 float hill=smoothstep(25.,230.,vW.y)*.17+smoothstep(.004,.04,slope)*.2,e=.008+px/600.;
 lo+=(fz(p/31.+8.)-.5)*.05*smoothstep(35.,10.,px);
 float wood=max(smoothstep(.098,.078,lo),smoothstep(.71-e,.71+e,n+hill));
 // zrno korun: světlejší vršky a stíny mezi nimi
 vec2 pg=mat2(.8,.6,-.6,.8)*p;
 float gr=(fz(pg/9.)-.5)*.8*smoothstep(8.,2.5,px)+(fz(pg.yx/23.+2.)-.5)*.6*smoothstep(22.,8.,px)+(fz(pg/64.+4.)-.5)*.5*smoothstep(60.,20.,px)+(fz(p/150.+6.)-.5)*.45*smoothstep(130.,50.,px);
 vec3 fc=mix(vec3(.030,.049,.027),vec3(.052,.076,.030),smoothstep(.35,.7,fz(p/230.)))*(1.+gr)*(.9+.2*fz(p/90.));
 // porosty různého stáří a druhu: hranaté kusy lesa různě tmavé, občas paseka
 vec2 pr=R*(p+vec2(fz(p/110.),fz(p/110.+21.))*60.)/vec2(230.,160.);float st=fh(floor(pr)+di*57.+200.),sa=smoothstep(100.,35.,px);
 fc*=1.+(st-.5)*.7*sa;fc=mix(fc,vec3(.090,.100,.048),step(.95,st)*sa);
 fc=mix(vec3(dot(fc,vec3(.333))),fc,.7+.3*leaf);
 f=mix(f,fc,wood);mz*=1.-wood;w=wood;
 // rybníky jen v rovině, s tmavým lemem stromů
 vec2 c0=floor(p/1150.),q=p-(c0+.3+.4*vec2(fh(c0+41.),fh(c0+43.)))*1150.;
 pond=0.;
 if(fh(c0+47.)<.2){float rr=60.+120.*fh(c0+53.),d=length(R*q*vec2(.75,1.2))+(fz(p/75.)-.5)*70.,rov=1.-smoothstep(.0015,.006,slope),aa=px*.8+2.;
  pond=(1.-smoothstep(rr-aa,rr+aa,d))*rov;float rim=(1.-smoothstep(rr+22.-aa,rr+22.+aa,d))*rov;
  f=mix(f,fc,(rim-pond)*.8*step(.3,fz(p/40.)));f=mix(f,vec3(.045,.072,.095),pond);mz*=1.-rim;w*=1.-pond;}
 // vesnice: shluk drobných střech a zahrad
 vec2 v0=floor(p/980.+.5),vq=p-(v0+(vec2(fh(v0+61.),fh(v0+67.))-.5)*.5)*980.;
 if(fh(v0+71.)<.22){float d=length(vq*vec2(1.,1.5))+(fz(p/60.)-.5)*110.,ves=(1.-smoothstep(110.,190.+px,d))*(1.-wood)*(1.-pond)*(1.-smoothstep(.01,.03,slope));
  vec2 hc=floor(R*vq/24.),hf=abs(fract(R*vq/24.)-.5);float ht=fh(hc+v0*97.);
  float roof=(1.-smoothstep(.27-px/48.,.27+px/48.,max(hf.x,hf.y*1.3)))*step(.45,ht);
  vec3 rc=ht<.7?vec3(.27,.105,.065):ht<.85?vec3(.45,.44,.41):vec3(.14,.135,.13);
  vec3 vil=mix(mix(zima(vec3(.075,.10,.038)),rc,roof),vec3(.16,.135,.105),smoothstep(7.,20.,px));
  f=mix(f,vil,ves);mz*=1.-ves;}
 return f;}`;

export async function horizon({bounds: [X0, X1, Y0, Y1], patch, std, tex, dir, world, first}) {
  const pic = n => fetch(`${dir}obzor_${n}.webp`).then(r => { if (!r.ok) throw Error('obzor ' + r.status); return r.blob(); }).then(b => createImageBitmap(b, {imageOrientation: 'flipY'}));
  const [H, a, b] = await Promise.all([fetch('data/horizon.bin').then(r => { if (!r.ok) throw Error('obzor ' + r.status); return r.arrayBuffer(); }).then(b => new Int16Array(b)), pic('a'), pic('b')]);
  const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2, hx = (X1 - X0) / 2, hy = (Y1 - Y0) / 2, P = new Float32Array(NA * NR * 3);
  for (let r = 0; r < NR; r++) for (let i = 0; i < NA; i++) {
    const t = i / NA * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), k = SM ** (r / (NR - 1)) / Math.max(Math.abs(c) / hx, Math.abs(s) / hy), o = (r * NA + i) * 3;
    P[o] = cx + c * k; P[o + 1] = H[r * NA + i] / 10; P[o + 2] = -(cy + s * k);
  }
  const all = new T.BufferGeometry(), pos = new T.BufferAttribute(P, 3), ring = (r0, r1) => { const ix = []; for (let r = r0; r < r1; r++) for (let i = 0; i < NA; i++) { const j = (i + 1) % NA, p = r * NA + i, q = r * NA + j; ix.push(p, p + NA, q, q, p + NA, q + NA); } return ix; };
  all.setAttribute('position', pos); all.setIndex(ring(0, NR - 1)); all.computeVertexNormals();
  [[a, NEAR, 0, SPLIT], [b, FAR, SPLIT, NR - 1]].forEach(([im, R, r0, r1], n) => {
    const g = new T.BufferGeometry(); g.setAttribute('position', pos); g.setAttribute('normal', all.attributes.normal); g.setIndex(ring(r0, r1));
    // stejný vzorec barev jako ve městě, jen jiný výřez snímku; dál od města přes něj LAND
    const u = {oMap: {value: tex(im, true, false)}, oUV: {value: new T.Vector4((X1 - X0) / (2 * R), (Y1 - Y0) / (2 * R), (X0 + R) / (2 * R), (Y0 + R) / (2 * R))}};
    const m = new T.Mesh(g, patch(std({}), {k: 'obzor', u, vd: 'varying float vS;', v: 'vS=1.-normal.y;', fd: LAND, c: `vec3 c=orto(vW);float g=smoothstep(-.005,.03,c.g-c.b),l=dot(c,vec3(.3,.55,.15)),w=smoothstep(.11,.05,l),mz=0.,pond=0.;
      c*=.85+.3*ns(vW.xz*.011);xR=.95;
      // od hranice města se přes snímek postupně kreslí odhad krajiny
      float out_=length(max(abs((vec2(vW.x,-vW.z)-bnd.xz)/(bnd.yw-bnd.xz)-.5)-.5,0.)*(bnd.yw-bnd.xz)),k=smoothstep(0.,130.,out_);
      if(k>0.){vec3 n=land(c,l,vS,mz,w,pond);c=mix(c,n,k);mz*=k;pond*=k;xR=mix(.95,.2,pond);}
      float s=snow*mix(.92,.3,w)*smoothstep(.0,.2,snow*1.3-ns(vW.xz*.004)*.3)*(1.-.35*mz);diffuseColor.rgb=mix(c*mix(1.,.75,wet),vec3(.86,.89,.93),s);`}));
    m.matrixAutoUpdate = false; world.add(m);
  });
  first?.removeFromParent();
}
