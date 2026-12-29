// Záhony a keřové skupiny podle data/beds.json (tools/build_beds.py). Místo, druh i velikost jsou odhad.
// druhy keřů: 0 bobkovišeň, 1 jalovec, 2 skalník, 3 zlatice, 4 tavolník, 5 dřišťál, 6 svída, 7 trvalky a růže
const GAP = [1.15, 1.25, 1.05, 1.35, 1.1, 1, 1.3, .7], rnd = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
export const WIDE = [1, 1.1, .95, 1, .92, .8, .95, .5], TALL = [1, .62, .5, 1.3, .95, .9, 1.35, .6];
// záhony skutečně viditelné na leteckém snímku a ve výškopisu: [druh, x, y, natočení, délka, šířka], druh je odhad
const SEEN = [[7, -530, 4459, -32, 230, 30], [7, -315, 4395, -26, 217, 28]];
// plochy pro ground.js (druh 8, zaoblený obdélník) a keře [x, y, velikost, druh]
export function beds({b}, mobile) {
  const lot = [], bush = []; let X = 0, Y = 0; const E = b.length; b = b.concat(...SEEN);
  for (let i = 0; i < b.length; i += 6) {
    if (i < E) { X += b[i + 1]; Y += b[i + 2]; } else { X = b[i + 1]; Y = b[i + 2]; } const k = b[i], x = X / 10, y = Y / 10, a = b[i + 3] / 100, L = b[i + 4] / 20, w = b[i + 5] / 20, c = Math.cos(a), s = Math.sin(a), l = []; let px = 0, py = 0;
    for (let q = 0; q < 12; q++) { const t = (q + .5) * Math.PI / 6, f = v => Math.sign(v) * Math.pow(Math.abs(v), .45), u = f(Math.cos(t)) * (L + .15), v = f(Math.sin(t)) * (w + .1), gx = Math.round((x + c * u - s * v) * 10), gy = Math.round((y + s * u + c * v) * 10); l.push(gx - px, gy - py); px = gx; py = gy; } lot.push([8, l]);
    const g = GAP[k] * (mobile ? 1.3 : 1), n = Math.max(1, Math.round(2 * L / g)), m = Math.max(1, Math.round(2 * w / g - .25));
    for (let p = 0; p < n; p++) for (let q = 0; q < m; q++) { const r = rnd(x + p, y + q * 3), u = (p + .5 + (q % 2 ? .25 : 0) + (r - .5) * .35) / n * 2 * L - L, v = ((q + .5 + (rnd(r, p) - .5) * .3) / m * 2 - 1) * w; if (r > .06) bush.push([x + c * u - s * v, y + s * u + c * v, (.78 + .4 * rnd(p, r)) * (mobile ? 1.2 : 1), k]); }
  }
  return {lot, bush};
}
// barvy druhu podle ročního období; druh je zapsaný v natočení keře (osminy kruhu)
export const BUSH = {vd: `attribute vec2 q;uniform float time,gust,leaf,mo;uniform vec3 leafCol;varying vec3 vL;varying vec2 vQ;flat varying float vS,vK;flat varying vec4 vC,vF;
    float wn(float a,float b,float c,float d,float x){return smoothstep(a,b,x)*(1.-smoothstep(c,d,x));}`,
  v: `vL=position;vQ=q;vS=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*437.5);transformed.xz+=vec2(sin(time*1.7+instanceMatrix[3].x+position.y*4.),cos(time*1.3+instanceMatrix[3].z))*.012*gust*position.y;
    vK=floor(fract(atan(-instanceMatrix[0].z,instanceMatrix[0].x)/6.28318+1.)*8.);vec3 G=leafCol*mix(vec3(.85,.92,.8),vec3(1.15,1.05,.95),vS);float au=smoothstep(8.9,9.4,mo);
    vC=vK<.5?vec4(.05,.098,.03,1.):vK<1.5?vec4(mix(vec3(.05,.09,.045),vec3(.075,.1,.085),fract(vS*7.)),1.):vK<2.5?vec4(mix(vec3(.1,.05,.03),vec3(.05,.088,.032),.45+.55*leaf),1.):vK<3.5?vec4(G,leaf):vK<4.5?vec4(G*vec3(1.05,1.05,1.1),leaf):vK<5.5?vec4(mix(vec3(.12,.03,.032),vec3(.24,.05,.03),au),leaf):vK<6.5?vec4(mix(G*1.1,vec3(.26,.06,.045),au),leaf):vec4(mix(vec3(.15,.105,.06),G,leaf),max(leaf,.45));
    vF=vK<.5?vec4(.7,.7,.62,.12*wn(3.2,3.5,4.2,4.5,mo)):vK>1.5&&vK<2.5?vec4(.42,.03,.02,.16*(1.-wn(1.6,2.2,8.,8.8,mo))):vK>2.5&&vK<3.5?vec4(.78,.56,.02,.8*wn(2.6,2.9,3.7,4.1,mo)):vK>3.5&&vK<4.5?vec4(.78,.78,.72,.55*wn(3.9,4.3,5.1,5.6,mo)):vK>5.5&&vK<6.5?vec4(.7,.7,.62,.1*wn(4.2,4.5,5.3,5.6,mo)):vK>6.5?vec4(vS<.3?vec3(.5,.04,.07):vS<.5?vec3(.7,.3,.4):vS<.65?vec3(.75,.74,.68):vS<.82?vec3(.72,.5,.05):vec3(.22,.13,.42),.42*wn(4.5,5.3,8.9,9.8,mo)):vec4(0.);`,
  fd: 'varying vec3 vL;varying vec2 vQ;flat varying float vS,vK;flat varying vec4 vC,vF;', n: 'normal=normalize(vNormal);', c: `
    float d=distance(vW,cameraPosition),id=floor(vQ.x*.5),m=0.,hh=.5,fl=0.,edge=0.;vec2 r=vec2(mod(vQ.x,2.),vQ.y)-.5;bool jn=vK>.5&&vK<1.5;float far=smoothstep(30.,60.,d),N=jn?7.5:vK>1.5&&vK<2.5||vK>4.5&&vK<5.5?9.5:vK<.5?5.6:7.;
    // lístky ve dvou vrstvách, květy a bobule sedí na místě některých z nich
    for(int i=0;i<2;i++){float f=float(i),a0=id*1.7+f*2.1;vec2 o=vec2(id*3.7,f*5.3),p=mat2(cos(a0),sin(a0),-sin(a0),cos(a0))*r*N+o,c=floor(p),j=(vec2(h1(c),h1(c+7.3))-.5)*.4,q=p-c-.5-j;if(length(c+.5+j-o)>N*.47)continue;
     float h=h1(c+3.1),b=step(h1(c+1.7),vF.a);if(b<.5&&h1(c+9.4)>vC.a)continue;float a=h*6.283;q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;q/=mix(b>.5?vec2(vK>1.5&&vK<2.5?.22:.42):jn?vec2(.62,.17):vec2(.54,.3),vec2(.6),far);float l=length(q);if(l<1.){m=1.;hh=h-(jn?0.:.3*smoothstep(.2,0.,abs(q.y)));fl=b;}}
    // větvička s postranními výhony
    float w=min(.007+.0013*d,.026),y=abs(r.y+.03*sin(r.x*9.+id)),x=r.x+.5,s1=fract(x*4.3+id*.37)/4.3,s2=fract(x*6.1+id*.71)/6.1,tw=max(step(y,w*1.3),max(step(abs(y-s1*.95),w*.8),step(abs(y-s2*.7-.09),w*.6)*step(y,.2)))*step(length(r),.49);
    if(max(m,tw)<.5)discard;
    vec3 tc=vK>5.5&&vK<6.5?mix(vec3(.12,.036,.03),vec3(.1,.06,.045),fract(vS*5.)):vK>6.5?vec3(.17,.12,.07):vK>4.5&&vK<5.5?vec3(.12,.07,.055):mix(vec3(.12,.095,.075),vec3(.16,.125,.08),vS),g=vC.rgb*(.65+.7*hh);if(vK>5.5&&vK<6.5&&vS>.5)g=mix(g,vec3(.33,.36,.24),step(.72,hh)*leaf);g=mix(g,vF.rgb*(.75+.4*hh),fl);
    vec3 c=mix(tc,g,m);c*=(.38+.75*smoothstep(.05,.8,vL.y))*(.55+.6*smoothstep(.15,.62,length(vL.xz)+.5*max(vL.y-.4,0.)));c=mix(c,vec3(.82,.86,.9),snow*.6*smoothstep(.45,.75,vL.y)*step(.35,hh+.4));xR=vK<.5?.5:.75;diffuseColor.rgb=c;xE=c*lampL(.5)*1.1;`};
