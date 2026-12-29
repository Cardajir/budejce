// Pole kolem města: řádky osení, oranice, strniště a meze podle data/pole.png (tools/build_fields.py), a záhony v zahrádkářských koloniích.
// Obrysy polí a kolonií jsou z mapy; plodina, směr řádků, stav porostu podle data a místa záhonů jsou odhad.
import * as T from 'three';
import {freeTex} from './mem.js';

// měsíc (0 = 1. ledna), výška m, pokryv, hrubost oranice, barva porostu
const K = [
  [[0, .07, .5, .25, .066, .083, .034], [2.2, .07, .55, .2, .058, .088, .027], [3.4, .18, .85, .1, .06, .098, .03], [4.5, .5, 1, 0, .062, .098, .031], [5.4, .8, 1, 0, .085, .115, .04], [6.1, .8, 1, 0, .2, .175, .072], [6.7, .78, 1, 0, .33, .25, .115], [6.8, .13, .6, .1, .3, .245, .135], [7.7, .12, .5, .1, .25, .21, .13], [7.8, 0, 0, .7, .2, .17, .1], [9.2, 0, 0, .35, .06, .09, .03], [9.9, .04, .25, .3, .062, .1, .026], [12, .07, .5, .25, .066, .083, .034]],
  [[0, .13, .75, .2, .057, .078, .038], [2.4, .15, .8, .1, .05, .086, .03], [3.3, .55, 1, 0, .075, .12, .025], [3.6, .95, 1, 0, .4, .35, .022], [4.4, 1.05, 1, 0, .38, .34, .025], [4.8, 1.1, 1, 0, .1, .135, .045], [6.2, 1.1, 1, 0, .15, .13, .066], [6.5, 1, 1, 0, .2, .155, .085], [6.6, .16, .5, .1, .27, .215, .125], [7.5, .15, .4, .1, .22, .18, .11], [7.6, 0, 0, .6, .06, .1, .03], [8.6, .07, .45, .3, .055, .1, .026], [12, .13, .75, .2, .057, .078, .038]],
  [[0, 0, 0, 1, .06, .1, .03], [3.2, 0, 0, 1, .06, .1, .03], [3.4, 0, 0, .3, .06, .1, .03], [4.4, .05, .06, .3, .06, .105, .026], [5.2, .3, .35, .2, .055, .1, .024], [6.2, 1.2, 1, 0, .05, .092, .022], [7.6, 1.5, 1, 0, .075, .1, .032], [8.6, 1.5, 1, 0, .17, .15, .065], [8.7, .16, .3, .2, .26, .21, .125], [10, .14, .25, .3, .21, .175, .11], [10.2, 0, 0, 1, .06, .1, .03], [12, 0, 0, 1, .06, .1, .03]],
  [[0, 0, .05, .5, .07, .09, .03], [3.6, 0, .05, .5, .07, .09, .03], [5, .22, .5, .3, .06, .105, .028], [8.5, .25, .8, .2, .075, .1, .034], [10, .05, .2, .5, .08, .085, .035], [12, 0, .05, .5, .07, .09, .03]]];
const one = new T.DataTexture(new Uint8Array(4), 1, 1); one.needsUpdate = true;
export const FU = {fldMap: {value: one}, fS: {value: K.map(() => new T.Vector3())}, fC: {value: K.map(() => new T.Color())}};
let last = -1;
export function season(mo) {
  if (Math.abs(mo - last) < .004) return; last = mo;
  K.forEach((t, k) => { let i = 1; while (i < t.length - 1 && t[i][0] < mo) i++; const a = t[i - 1], b = t[i], f = Math.min(1, Math.max(0, (mo - a[0]) / (b[0] - a[0]))), q = j => a[j] + (b[j] - a[j]) * f; FU.fS.value[k].set(q(1), q(2), q(3)); FU.fC.value[k].setRGB(q(4), q(5), q(6)); });
}
export async function loadFields(img, mobile) {
  const im = await img('data/pole.png'), w = mobile ? 1280 : im.width, h = Math.round(im.height * w / im.width), c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', {willReadFrequently: true}); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, o = new Uint8Array(w * h); for (let i = 0; i < o.length; i++) o[i] = d[i * 4]; im.close?.(); c.width = c.height = 1;
  const t = new T.DataTexture(o, w, h, T.RedFormat); t.unpackAlignment = 1; t.needsUpdate = true; FU.fldMap.value = freeTex(t);
}

// p je východ a sever; vrací krytí (kraj vyhlazený mezi body) a kód pole. Sousední pole dělí mez, proto stačí nejvyšší kód ze čtyř.
export const FLD = `uniform sampler2D fldMap;uniform vec3 fS[4],fC[4];
vec2 fld(vec2 p){vec2 s=vec2(textureSize(fldMap,0)),q=(p-bnd.xz)/(bnd.yw-bnd.xz)*s-.5;if(s.x<2.||q.x<0.||q.y<0.||q.x>s.x-2.||q.y>s.y-2.)return vec2(0.);ivec2 i=ivec2(q);vec2 f=q-vec2(i);
 vec4 v=vec4(texelFetch(fldMap,i,0).r,texelFetch(fldMap,i+ivec2(1,0),0).r,texelFetch(fldMap,i+ivec2(0,1),0).r,texelFetch(fldMap,i+ivec2(1,1),0).r)*255.,a=step(.5,v);
 return vec2(mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y),floor(max(max(v.x,v.y),max(v.z,v.w))+.5));}
// druh, a poloha napříč a podél řádků
vec3 frow(vec2 p,float c){float k=floor((c-1.)/32.),a=(c-1.-k*32.)*.0981748,s=sin(a),o=cos(a);return vec3(k,p.y*o-p.x*s,p.x*o+p.y*s);}
vec2 fnor(float c){float a=(c-1.-floor((c-1.)/32.)*32.)*.0981748;return vec2(-sin(a),cos(a));}
// kolejové řádky po 24 m, které nechává postřikovač
float tram(float r){float t=abs(mod(r,24.)-12.);return smoothstep(.27,.15,abs(t-.95));}
// záhon v zahrádce: 1 uvnitř
float bed(vec2 q){vec2 b=q/vec2(9.,13.),i=floor(b),f=(b-i)*vec2(9.,13.);float n=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453),w=mod(f.x,1.5);return step(n,.42)*step(1.5,f.x)*step(f.x,7.5)*smoothstep(1.,1.2,f.y)*smoothstep(4.+6.*n,3.8+6.*n,f.y)*smoothstep(.0,.12,w)*smoothstep(1.2,1.08,w);}`;

// barva pole ve shaderu země: c je barva bez pole, d vzdálenost, L jas snímku; vrací barvu a krytí, h je hrbolatost v metrech
export const FIELD = FLD + `
vec4 field(vec2 w,vec2 F,vec3 c,float d,float L,out float h){h=0.;vec3 R=frow(vec2(w.x,-w.y),F.y);int k=int(R.x);vec3 S=fS[k],C=fC[k];float fw=max(fwidth(w.x),fwidth(w.y)),e=smoothstep(.36,.64,F.x+(ns(w*.9)-.5)*.3*smoothstep(3.,.5,fw));
 if(k==3){e*=bed(R.yz)*smoothstep(.6,.1,fw);if(e<.01)return vec4(c,0.);}
 float n=ns(w*.045),n1=ns(w*.7),n2=ns(mat2(.8,.6,-.6,.8)*w*5.1),fn=smoothstep(.16,.02,fw),r=R.y+(ns(vec2(R.z*.05,R.y*.02))-.5)*.5;
 // půda: hroudy a hřbety po pluhu, vlhčí místa tmavší
 float sp=mix(.36,.9,step(1.5,R.x)*step(S.z,.9)),fu=.5+.5*cos(r/sp*6.2832+(n1-.5)*2.+(n2-.5)*1.6),fa=smoothstep(sp*.45,sp*.1,fw),cl=ns(mat2(.6,.8,-.8,.6)*w*11.)*.6+ns(mat2(.9,.43,-.43,.9)*w*27.)*.4;
 vec3 s=mix(vec3(.098,.072,.05),vec3(.165,.127,.09),clamp(.15+.45*n+.3*n1+.25*(n2-.4)*fn,0.,1.));s*=1.-S.z*(.1+.12*n1)*(1.-fu)*fa+(.5-smoothstep(.2,.8,cl))*(.35+.35*S.z)*fn+(n2-.5)*.35*smoothstep(.5,.1,fw);
 // porost v řádcích; každý průjezd secího stroje je o trochu jiný
 float q=k==2?.75:k==1?.36:.17,ro=.5+.5*cos(r/q*6.2832),fr=smoothstep(q*.55,q*.12,fw),cv=S.y*(.72+.5*n1*n+.16*n)*(1.-.12*step(.5,fract(R.y/12.)));
 float x=clamp(cv*mix(1.,(.25+1.5*ro*ro)*clamp(.45+1.1*(n2-.5)+1.3*(cl-.5)+.55,.1,1.9),fr*(1.-cv*.55)),0.,1.);
 float tr=k<2&&S.y>.05?tram(R.y)*mix(.75,1.,fn):0.;x*=1.-.85*tr;
 vec3 g=C*(.72+.4*n+.3*n1*fn+.35*(cl-.3)*fn)*mix(1.,.8+.35*ro,fr);vec3 o=mix(s*(1.-.12*tr),g,x);
 o*=mix(1.,clamp(L/.1,.65,1.5),.3);h=((S.z*fu*.007+cl*(.012+.016*S.z)+n2*.012)*(1.-x)+x*.02*ro)*fn*smoothstep(.05,.015,fw);
 return vec4(o,e);}`;
