// Měkké stíny: čím dál je překážka, tím rozmazanější okraj.
// V nejvyšší kvalitě se vzorky ve čtveřici bodů obrazu otáčejí po čtvrtkruzích a sousedé si výsledek zprůměrují, okraj pak není tečkovaný;
// s méně vzorky by to dělalo zuby, proto běžný režim zůstává u jednoduchého filtru. shS posouvá rozhození vzorků (fotka).
function plain(T) {
  const S = 'shadowmap_pars_fragment', a = 'float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;'; T.ShaderChunk[S] = T.ShaderChunk[S].replace('#ifdef USE_SHADOWMAP', '#ifdef USE_SHADOWMAP\nuniform float shK,shT,shS;').replace(a, a + `
 phi+=shS*PI2;{float dz=shK*
 #ifdef USE_REVERSED_DEPTH_BUFFER
 1.;
 #else
 -1.;
 #endif
 float o=0.;for(int i=0;i<3;i++){vec2 q=shadowCoord.xy+vogelDiskSample(i,3,phi)*texelSize.x*clamp(.35/shT,1.,7.);o+=3.-texture(shadowMap,vec3(q,shadowCoord.z+dz*3.))-texture(shadowMap,vec3(q,shadowCoord.z+dz*9.))-texture(shadowMap,vec3(q,shadowCoord.z+dz*22.));}radius=texelSize.x*clamp(mix(.04,.26,o/9.)/shT,1.1,8.);}`);
}
export function soften(T, film) {
  if (!film) return plain(T);
  const S = 'shadowmap_pars_fragment', src = T.ShaderChunk[S], a = src.indexOf('float getShadow( sampler2DShadow'), end = 'return mix( 1.0, shadow, shadowIntensity );', b = src.indexOf(end, a); if (a < 0 || b < 0) return;
  const head = src.slice(a, src.indexOf('{', a) + 1), n = 14, m = 5;
  T.ShaderChunk[S] = (src.slice(0, a) + head + `
   shadowCoord.xyz/=shadowCoord.w;shadowCoord.z+=shadowBias;vec3 sc=shadowCoord.xyz;vec2 tx=1./shadowMapSize,fc=floor(gl_FragCoord.xy),h=mod(fc,2.),hq=.5-h,px=max(abs(dFdx(sc.xy)),abs(dFdy(sc.xy)));
   bool ins=sc.x>=0.&&sc.x<=1.&&sc.y>=0.&&sc.y<=1.&&sc.z<=1.;float shadow=1.,o=0.,phi=(fract(interleavedGradientNoise(floor(fc*.5))+shS)+h.x*.25+h.y*.5)*PI2;
   if(ins){float dz=shK*
   #ifdef USE_REVERSED_DEPTH_BUFFER
   1.;
   #else
   -1.;
   #endif
   float R=tx.x*clamp(.35/shT,1.,14.);for(int i=0;i<${m};i++){vec2 q=sc.xy+vogelDiskSample(i,${m},phi)*R;o+=3.-texture(shadowMap,vec3(q,sc.z+dz*3.))-texture(shadowMap,vec3(q,sc.z+dz*9.))-texture(shadowMap,vec3(q,sc.z+dz*22.));}}
   o=clamp(o+dFdx(o)*hq.x+dFdy(o)*hq.y,0.,${m * 3}.);
   float r=tx.x*clamp(mix(.03,.26,o*${(1 / m / 3).toFixed(5)})/shT,1.1,14.);
   if(ins){if(o>${(m * 3 - .01).toFixed(2)})shadow=0.;else{int n=o<.05?6:${n};shadow=0.;for(int i=0;i<n;i++)shadow+=texture(shadowMap,vec3(sc.xy+vogelDiskSample(i,n,phi)*r,sc.z));shadow/=float(n);}}
   vec2 g=vec2(dFdx(shadow),dFdy(shadow))*hq;shadow=clamp(shadow+(g.x+g.y)*.8*clamp(r/max(px.x,px.y)*.5-.75,0.,1.),0.,1.);
   ` + src.slice(b)).replace('#ifdef USE_SHADOWMAP', '#ifdef USE_SHADOWMAP\nuniform float shK,shT,shS;');
}
