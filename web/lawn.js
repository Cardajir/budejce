// Porost trávníků: stejný vzorec pro zem (gnd v main.js) i pro stébla (grass.js). Místa jsou odhad ze šumu, ne z mapy.
// h, n: jména funkcí náhody a šumu v daném shaderu; w jsou metry v rovině x, z
export const lawn = (h, n) => `
 float sst(float a,float b,float x){return smoothstep(a,b,x);}
 // x neposekané, y suché a řídké, z vyšlapaná hlína, w jetel
 vec4 lawn(vec2 w){vec2 p=mat2(.83,.56,-.56,.83)*w;float b=${n}(p*.063+19.),c=${n}(p*.41+31.),e=${n}(p*2.3+5.);p+=vec2(b,c)*6.;
  float t=abs(${n}(p*.029+57.)+(e-.5)*.01-.5),z=(1.-smoothstep(.002,.013,t))*smoothstep(.5,.62,${n}(p*.05+23.))*(.5+.5*c);z=max(z,smoothstep(.69,.82,b*.45+c*.35+e*.2)*.9);
  return vec4(smoothstep(.0,.06,${n}(p*.026+41.)+(b-.5)*.2+(c-.5)*.08+(e-.5)*.05-.66)*(1.-z),smoothstep(.32,.78,b*.5+c*.35+e*.15),z,smoothstep(.58,.7,${n}(p*.17+61.)+(e-.5)*.3)*(1.-z));}
 // hustota sedmikrásek (x) a pampelišek (y) podle měsíce
 vec2 bloom(vec2 w,vec4 A){float b=${n}(w*.47+9.);vec2 q=vec2(sst(.4,.68,${n}(w*.11+83.)*.6+b*.4)*(1.-.8*A.x),sst(.42,.74,${n}(w*.08+17.)*.6+(1.-b)*.4));
  return q*(1.-A.z)*vec2(sst(2.5,3.4,mo)*(1.-sst(9.2,10.2,mo))*mix(1.,.4,sst(5.,6.2,mo)),sst(3.2,3.8,mo)*(1.-sst(4.7,5.4,mo))+.07*sst(5.,6.,mo)*(1.-sst(8.7,9.6,mo)));}`;
// barva porostu; K tlumí skvrny z výšky
export const LAWNC = `
 vec3 lawnC(vec3 g,vec4 A,float K){float l=dot(g,vec3(.3,.55,.15));vec3 c=mix(g,l*vec3(1.2,1.15,.44)*1.2,A.x*.6*K);
  c=mix(c,l*vec3(1.38,1.13,.54)*1.2,A.y*K*(.12+.36*smoothstep(5.2,6.8,mo)*(1.-smoothstep(8.2,9.4,mo))));c=mix(c,l*vec3(.86,1.14,.42)*.88,A.w*.6*K);
  // v zimě zašedlá: posekaná drží matnou zeleň, vysoká a řídká je slámová
  c=mix(c,l*mix(vec3(1.1,1.1,.68),vec3(1.4,1.22,.8),clamp(.18+.55*A.y*K+.7*A.x*K,0.,1.)),(1.-leaf)*.92);
  return mix(c,mix(vec3(.1,.08,.056),vec3(.19,.157,.115),A.y),A.z*.8*mix(.5,1.,K));}`;
