// Povrch zdí zblízka: štuk, škrábaná omítka, břízolit a dřevo z jedné malé textury (tools/build_tex.py), každý druh v jednom kanálu.
// Sklon plošky se počítá z rozdílu sousedních bodů textury, ne z derivace obrazu, jinak je zblízka vidět mřížka 2 x 2 body.
import * as T from 'three';
import {freeTex} from './mem.js';

// než se textura stáhne, zastoupí ji rovná plocha
const flat = new T.DataTexture(new Uint8Array([128, 128, 128, 128]), 1, 1); flat.needsUpdate = true;
export const MIC = {value: flat};
export async function wallTex(aniso, url = 'tex/wall.webp') {
  try {
    const r = await fetch(url); if (!r.ok) return; const im = await createImageBitmap(await r.blob()), N = im.width, cv = document.createElement('canvas'), out = new Uint8Array(N * N * 4); cv.width = N; cv.height = N * 4; const g = cv.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0); im.close?.();
    for (let k = 0; k < 4; k++) { const d = g.getImageData(0, k * N, N, N).data; for (let i = 0; i < d.length; i += 4) out[i + k] = d[i]; } cv.width = cv.height = 1;
    const t = new T.DataTexture(out, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = aniso; t.needsUpdate = true; MIC.value = freeTex(t);
  } catch (e) { console.warn(e.message); }
}
// pla: větší skvrny a stáří omítky, dva různě natočené výřezy, aby se fleky neopakovaly v řadě
// mic: p metry na zdi, gx a gy jejich derivace, ty 1 štuk, 2 škrábaná, 3 břízolit, 4 dřevo po výšce, k síla, Tn směr podél zdi; vrací jas a sklon přičte do wallN
export const WALL = `uniform sampler2D tMic;vec3 wallN=vec3(0.);
 float pla(vec2 p){float a=dot(texture2D(tPla,p*.31).rgb,vec3(.333)),b=dot(texture2D(tPla,mat2(-.24,.1,-.1,-.24)*p+.4).rgb,vec3(.333));return mix(a,b,smoothstep(.35,.65,ns(p*.45+3.)));}
 void tilt(vec2 g,vec3 Tn){wallN+=(viewMatrix*vec4(Tn*g.x+vec3(0.,g.y,0.),0.)).xyz;}
 float mic(vec2 p,vec2 gx,vec2 gy,float ty,float k,vec3 Tn){float px=max(length(gx),length(gy)),n=k*(1.-smoothstep(.0035,.016,px));if(n<.01||ty<.5)return 1.;
  vec4 m=vec4(ty<1.5,ty>1.5&&ty<2.5,ty>2.5&&ty<3.5,ty>3.5);vec2 s=vec2(dot(m,vec4(1.8,1.9,1.5,2.4)),dot(m,vec4(1.8,1.9,1.5,.6)));p*=s;gx*=s;gy*=s;vec2 e=vec2(max(.002,.6*px*s.x),0.);mat2 r=ty>3.5?mat2(.47,0.,0.,.47):mat2(.36,.29,-.29,.36);
  float a=dot(textureGrad(tMic,p,gx,gy),m),b=dot(textureGrad(tMic,p+e,gx,gy),m),c=dot(textureGrad(tMic,p+e.yx,gx,gy),m),d=dot(textureGrad(tMic,r*p+.37,r*gx,r*gy),m);
  tilt(vec2(a-b,a-c)*s/e.x*dot(m,vec4(.0010,.0017,.0024,.0007))*n*(1.-smoothstep(.002,.009,px)*.92),Tn);
  float t=1.+n*dot(m,vec4(.28,.42,.6,.62))*((a-.5)+(d-.5)*.6);return ty>2.5&&ty<3.5?t*(1.-.4*n*smoothstep(.7,.8,d)*step(a,.62)):t;}`;
