// Oblečení a stínování postav: zimní kabáty, látky, pleť, zastínění pod bradou a v podpaží, chodidla na zemi.
// Kdo má jaký kabát, rozhoduje semínko (odhad). Barvy a střihy nejsou podle žádné skutečné osoby.
import * as T from 'three';

const NB = 23, side = b => b > 14 ? b - 8 : b;
const skin = (D, row, bj, bw, i, p, o, w = 1) => { let x = 0, y = 0, z = 0; for (let q = 0; q < 3; q++) { const k = bw[i * 4 + q] / 255; if (!k) continue; const a = (row * NB * 3 + bj[i * 4 + q] * 3) * 4; x += k * (D[a] * p[0] + D[a + 1] * p[1] + D[a + 2] * p[2] + D[a + 3] * w); y += k * (D[a + 4] * p[0] + D[a + 5] * p[1] + D[a + 6] * p[2] + D[a + 7] * w); z += k * (D[a + 8] * p[0] + D[a + 9] * p[1] + D[a + 10] * p[2] + D[a + 11] * w); } o[0] = x; o[1] = y; o[2] = z; return o; };
const view = (w, bin, q) => { let o = 0; for (let k = 0; k < q; k++) o += w.lod[k][0] * 22 + w.lod[k][1] * 2; const [n, m] = w.lod[q]; return {n, pos: new Int16Array(bin, o, n * 3), nr: new Int8Array(bin, o + n * 6, n * 4), bj: new Uint8Array(bin, o + n * 14, n * 4), bw: new Uint8Array(bin, o + n * 18, n * 4), ix: new Uint16Array(bin.slice(o + n * 22, o + n * 22 + m * 2))}; };

// chodidla: každý snímek stojících a chodících póz se posune tak, aby se podrážka dotýkala země; vrátí polohy obou nohou pro stíny [x, z, výška]
export function ground(w, bin, D, poses, H) {
  const {n, pos, bj, bw} = view(w, bin, 0), V = [], F = new Float32Array(H * 6), o = [0, 0, 0], p = [0, 0, 0]; for (let i = 0; i < n; i++) { const b = bj[i * 4], s = side(b); if (s > 12 && s < 15 && pos[i * 3 + 1] < 450) V.push(b > 14 ? 3 : 0, i); }
  for (const [row, c, , , air] of poses) for (let r = row; r < row + c; r++) { const s = r * 6, N = [0, 0, 0, 0]; F[s + 2] = F[s + 5] = 9; for (let k = 0; k < V.length; k += 2) { const i = V[k + 1], a = s + V[k]; for (let z = 0; z < 3; z++) p[z] = pos[i * 3 + z] / 1e4; skin(D, r, bj, bw, i, p, o); F[a] += o[0]; F[a + 1] += o[2]; F[a + 2] = Math.min(F[a + 2], o[1]); N[V[k]]++; }
    for (const a of [0, 3]) { F[s + a] /= N[a] || 1; F[s + a + 1] /= N[a] || 1; } if (air) continue; const m = Math.min(F[s + 2], F[s + 5]); if (m > 1) continue; F[s + 2] -= m; F[s + 5] -= m; for (let b = 0; b < NB; b++) D[(r * NB * 3 + b * 3 + 1) * 4 + 3] -= m; }
  return F;
}

// zastínění vrcholů okolním tělem v klidovém postoji: součet podílů oblohy, které zakryjí trojúhelníky hrubé sítě
export async function occl(w, bin, D, row) {
  const L = view(w, bin, 1), P = new Float32Array(L.n * 3), o = [0, 0, 0], q = [0, 0, 0], S = []; for (let i = 0; i < L.n; i++) { for (let z = 0; z < 3; z++) q[z] = L.pos[i * 3 + z] / 1e4; skin(D, row, L.bj, L.bw, i, q, o); P.set(o, i * 3); }
  for (let t = 0; t + 2 < L.ix.length; t += 3) { const a = L.ix[t] * 3, b = L.ix[t + 1] * 3, c = L.ix[t + 2] * 3; if (L.nr[L.ix[t] * 4 + 3] == 2) continue; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z); if (l > 1e-7) S.push((P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3, x / l, y / l, z / l, l / 2); }
  const A = Float32Array.from(S), out = []; for (const k of [0, 1]) { const {n, pos, nr, bj, bw} = view(w, bin, k), R = new Uint8Array(n), g = [0, 0, 0]; for (let i = 0; i < n; i++) { if (i % 500 == 499) await new Promise(r => setTimeout(r)); for (let z = 0; z < 3; z++) q[z] = pos[i * 3 + z] / 1e4; skin(D, row, bj, bw, i, q, o); for (let z = 0; z < 3; z++) q[z] = nr[i * 4 + z] / 127; skin(D, row, bj, bw, i, q, g, 0); let f = 0;
      for (let s = 0; s < A.length; s += 7) { const x = A[s] - o[0], y = A[s + 1] - o[1], z = A[s + 2] - o[2], c = x * g[0] + y * g[1] + z * g[2]; if (c <= .003) continue; const e = -(x * A[s + 3] + y * A[s + 4] + z * A[s + 5]); if (e <= 0) continue; const d = x * x + y * y + z * z; if (d > .36) continue; f += A[s + 6] * c * e / (d * (3.1416 * d + A[s + 6])); } R[i] = 255 * Math.max(.12, 1 - Math.min(1, f * 1.15)); } out.push(R); } return out;
}

// střih navíc: 10 spodek kabátu, 11 límec, 12 kapuce na zádech. Kabát kopíruje šířku těla v několika výškách, o délce rozhodne shader.
export function wear(w, bin, far, tag) {
  const {n, pos, nr, bj} = view(w, bin, 0), S = w.h / 1.78, hip = w.at(1).y, nk = w.at(5), N = far ? 8 : 16, dim = y => { let a = .1, f = .06, b = -.08; for (let i = 0; i < n; i++) { const s = side(bj[i * 4]); if (nr[i * 4 + 3] || s > 6 && s < 11 || Math.abs(pos[i * 3 + 1] / 1e4 - y) > .06) continue; a = Math.max(a, Math.abs(pos[i * 3]) / 1e4); f = Math.max(f, pos[i * 3 + 2] / 1e4); b = Math.min(b, pos[i * 3 + 2] / 1e4); } return [a, f, b]; };
  const Y = far ? [.1, -.04, -.44] : [.12, .02, -.06, -.16, -.3, -.44], h = dim(hip - .02), R = Y.map(d => { const q = dim(hip + d * S), t = Math.max(0, -d); return [hip + d * S, ...(d > .05 ? [q[0] - .004, q[1] - .004, q[2] + .004] : [Math.max(q[0], h[0] * .97) + .02 + t * .05, Math.max(q[1], h[1] * .9) + .02 + t * .03, Math.min(q[2], h[2] * .9) - .02 - t * .05]), Math.max(0, Math.min(.92, .12 + t * 2.1)) * (d < .05)]; });
  const g = new T.CylinderGeometry(1, 1, 1, N, Y.length - 1, true), P = g.attributes.position, n1 = N + 1, B = []; for (let i = 0; i < P.count; i++) { const [y, a, f, b, k] = R[i / n1 | 0], u = (i % n1) / N * 6.2832, c = Math.cos(u), s = Math.sin(u), e = v => Math.sign(v) * Math.abs(v) ** .85, x = a * e(s), l = Math.min(1, Math.max(0, .5 + x / .14)); P.setXYZ(i, x, y, (f + b) / 2 + (f - b) / 2 * e(c)); B.push([1 - k, k * l, k * (1 - l)]); }
  g.computeVertexNormals(); for (let r = 0; r < Y.length; r++) { const a = r * n1, m = g.attributes.normal; m.setXYZ(a, 0, 0, 1); m.setXYZ(a + N, 0, 0, 1); }
  const ix = [...g.index.array], s = tag(g, 10, [[1, 1], [11, 0], [19, 0]]); ix.forEach((i, k) => B[i].forEach((v, z) => s.attributes.bw.setComponent(k, z, v)));
  const c = new T.CylinderGeometry(.074 * S, .108 * S, .1 * S, far ? 7 : 14, 1, true).scale(1, 1, 1.02).rotateX(.24).translate(0, nk.y + .012 * S, nk.z + .03), p = [s, tag(c, 11, [[5, .45], [4, .55]])];
  if (!far && w.g == 'male') p.push(tag(new T.SphereGeometry(1, 10, 6).scale(.125 * S, .1 * S, .055 * S).rotateX(-.35).translate(0, nk.y - .035 * S, nk.z - .085 * S), 12, [[4, 1]])); return p;
}

// menší typy polí po sloučení: bod postavy zabere na kartě 36 místo 68 bajtů. V em je druh části a zastínění.
export function slim(g, ao) {
  const a = g.attributes, n = a.position.count, e = new Uint8Array(n * 4), m = new Int8Array(n * 4), E = a.em.array, N = a.normal.array; for (let i = 0; i < n; i++) { const k = E[i]; e[i * 4] = k; e[i * 4 + 1] = i < ao.length ? ao[i] : k == 11 || k == 6 ? 190 : k == 9 || k == 3 || k == 4 ? 255 : 215; for (let z = 0; z < 3; z++) m[i * 4 + z] = Math.max(-127, Math.min(127, N[i * 3 + z] * 127)); }
  g.setAttribute('em', new T.BufferAttribute(e, 4)); g.setAttribute('normal', new T.BufferAttribute(m, 4, true)); g.setAttribute('bj', new T.BufferAttribute(Uint8Array.from(a.bj.array), 4)); g.setAttribute('bw', new T.BufferAttribute(Uint8Array.from(a.bw.array, v => Math.round(v * 255)), 4, true)); g.setAttribute('uv', new T.BufferAttribute(Uint16Array.from(a.uv.array, v => Math.round(Math.min(1, Math.max(0, v)) * 65535)), 2, true)); return g;
}

// ---------- shader. vP poloha v základním postoji, vA zastínění, trup, paže; vK druh kabátu (0 vlastní, 1 vlněný dlouhý, 2 prošívaná bunda, 3 parka), výška lemu, rukavice
export const WV = `uniform vec4 hL;varying vec3 vP,vA;flat varying vec3 vK;`;
// před ohnutím kostí: tloušťka kabátu a postava (štíhlá až s bříškem)
export const WEAR = `vP=position;vA=vec3(em.y/255.,1.,0.);float top=1.,arm=0.,aside=0.;for(int i=0;i<3;i++){float b=bj[i],q=b>14.5?b-8.:b;if(q>10.5)top-=bw[i];if(q>9.5&&q<10.5)top-=bw[i];if(q>7.5&&q<9.5)arm+=bw[i];if(q>7.5&&q<10.5)aside+=(b>14.5?-1.:1.)*bw[i];}vA.yz=vec2(top,arm);
 float r1=fract(sd.x*7.317+.13),r2=fract(sd.x*3.771),kd=cold<.5?0.:r1<.34?(nl||hL.w>.5?2.:1.):r1<.74?2.:r1<.9?3.:0.,hm=(kd==1.?.3+.14*r2:kd==2.?.07:.16)*hL.z;vK=vec3(kd,kd>.5?hL.x-hm:-9.,cold>.5&&fract(sd.x*5.13)>.4&&!ph?1.:0.);
 float fat=(r2-.3)*(hL.w>.5?.02:.045)*exp(-pow((position.y-hL.x-.09)/.17,2.));if(e==0.||e==10.){float z=e==10.?1.:(1.-arm)*(1.-vHand);transformed.xz+=normal.xz*fat*z*(normal.z>0.?1.:.5);}
 if(kd>.5){float th=kd==1.?.012:kd==2.?.021:.016;if(e==0.)transformed+=normal*th*top*(1.-.35*arm)*smoothstep(hL.y+.03,hL.y-.03,position.y);if(e==2.&&position.y<hL.y+.07)transformed.z+=position.z<0.?-.028:.028;
  if(e==10.){float lo=hL.x-hm;if(position.y<lo-.004){transformed.xz*=.9;transformed.y=lo+.004;}transformed+=normal*(th-.01);}if(e==11.)transformed+=normal*(kd==2.?.014:kd==3.?.008:0.)+vec3(0.,kd==1.?-.02:.008,0.);}`;
export const HIDE = `e==10.&&vK.x<.5||e==11.&&vK.x<.5||e==12.&&(vK.x<1.5||r2<.35)`;
export const ASIDE = `if(!nl)transformed.x+=(e==0.?aside:e==8.?-1.4:e==9.?(hR.y<14.5?1.:-1.):e==3.||e==4.?(hR.x<14.5?1.:-1.):0.)*(vK.x<.5?.006:vK.x==2.?.03:.02)+(e==0.?aside*max(0.,r2-.3)*.03:0.);`;
export const WF = `uniform vec4 hL;uniform vec3 hH;varying vec3 vP,vA;flat varying vec3 vK;float aoF=1.;`;
// před vlastní barvou: cc 1 kabát, sk 1 kůže v obličeji; fo záhyby z textury vůči okolí
export const CLOTH = `float nv=abs(dot(normalize(vNormal),normalize(vViewPosition))),px=length(fwidth(vP)),fd=1.-smoothstep(.003,.014,px);aoF=vA.x;
 bool ct=vK.x>.5&&(e>9.5||e<.5&&(vA.y>.5&&vHand<.5||vHand>=.5&&vHand<.7||vHand>=.7&&vHand<.95&&!(c.r>c.g*1.22&&c.g>c.b*1.08&&c.r>.13))&&vP.y>vK.y-.01);float lt=dot(c,vec3(.3,.6,.1));
 if(e<.5&&!ct&&vK.x>.5&&vHand<.1&&vP.y>vK.y+.012)diffuseColor.a=0.;   // nohy pod kabátem se nekreslí, při kroku by jím prošly
 if(e<.5&&!ct&&vK.x>.5)aoF*=mix(.35,1.,smoothstep(0.,vK.x<1.5?.24:.09,vK.y-vP.y));
 if(ct){float g=fract(h*9.1+h2*2.),b=atan(vP.x,vP.z+.02),fo=1.;bool ar=vA.z>.5;if(e<.5){float m=dot(textureLod(map,vMapUv,4.).rgb,vec3(.3,.6,.1));fo=clamp((lt+.03)/(m+.03),.75,1.2);}
  float a=ar?dot(vec2(abs(vP.x),-vP.y),vec2(.65,.76))+1.2:vP.y,o=ar?vP.z*9.+h*5.:b*1.6,cr=ns(vec2(a*13.+ns(vec2(o*2.,a*5.))*2.5,o*1.3))*.6+ns(vec2(a*31.,o*3.+a*9.))*.4,fr=e>9.5&&e<10.5||e<.5&&!ar?step(0.,vP.z):0.;xB=(fo-1.)*.0025+cr*.009;
  if(vK.x<1.5){c=g<.32?vec3(.02):g<.46?vec3(.06,.06,.064):g<.6?vec3(.018,.025,.052):g<.74?vec3(.235,.16,.095):g<.83?vec3(.34,.29,.22):g<.91?vec3(.07,.018,.023):vec3(.085,.09,.05);float w=ns(vMapUv*vec2(900.,900.))*.5+ns(vP.xy*260.+vP.z*190.)*.5;c*=mix(1.,.72+.56*w,fd*.8+.1);xB+=w*.0006*fd;c*=1.+.9*pow(1.-nv,3.);xR=.95;
   float ed=abs(vP.x-.045*hL.z),y=mod(vP.y,.13)-.065,bt=length(vec2(vP.x-.012,y));if(fr>.5){c*=1.-.55*smoothstep(.006+px,.002,ed);xB+=.003*step(vP.x,.045*hL.z);if(vP.y>vK.y+.16&&bt<.012){c=mix(c,vec3(.03,.025,.02),.8);xR=.35;}vec2 pk=abs(vec2(abs(vP.x)-.125*hL.z,vP.y-hL.x-.0));if(e>9.)c*=1.-.45*step(pk.x,.05)*smoothstep(.005+px,.002,pk.y);}
  }else if(vK.x<2.5){c=g<.34?vec3(.018):g<.48?vec3(.02,.028,.06):g<.58?vec3(.07,.072,.077):g<.68?vec3(.07,.078,.04):g<.77?vec3(.24,.022,.027):g<.84?vec3(.42,.23,.035):g<.92?vec3(.025,.1,.2):vec3(.4,.36,.33);float f=fract(a/(.07*hL.z)+(ns(vec2(o*2.5,a*4.))-.5)*.22+h),p=sqrt(4.*f*(1.-f)),s=1.-smoothstep(0.,.5,p);if(e>10.5){p=1.;s=0.;}xB=p*.013+(cr-.5)*.004+ns(vec2(o*11.,a*40.))*.0035*(1.-p*.7);c*=(.78+.3*p)*(1.-.45*s*(1.-smoothstep(.01,.05,px)));aoF*=1.-.3*s;xR=.46;if(fr>.5)c*=1.-.6*smoothstep(.006+px,.002,abs(vP.x));
  }else{c=g<.3?vec3(.075,.08,.045):g<.55?vec3(.022,.03,.055):g<.75?vec3(.022):g<.9?vec3(.2,.155,.1):vec3(.13,.03,.03);xR=.72;xB*=1.2;c*=.94+.12*ns(vMapUv*700.)*fd;if(fr>.5){c*=1.-.5*smoothstep(.005+px,.002,abs(abs(vP.x)-.02));vec2 pk=abs(vec2(abs(vP.x)-.115*hL.z,vP.y-hL.x-.035))-vec2(.05,.006);c*=1.-.4*step(max(pk.x,pk.y),0.);}}
  c*=mix(1.,fo,.35)*(.8+.4*cr);if(e<.5)xB*=smoothstep(.02,.16,abs(vA.z-.5));   // šev rukávu: souřadnice tam skáčou
 }else if(e<.5&&vHand>.5&&vK.z>.5){c=h2<.6?vec3(.022):h2<.8?vec3(.06,.045,.035):vec3(.1,.02,.03);c*=.8+.4*ns(vMapUv*600.);xR=.85;
 }else if(e<2.5&&e>.5||e<.5&&vSk>.5&&c.r>c.g*1.25&&c.g>c.b*1.12&&lt>.2){   // pleť: v chladu červenější nos a tváře; vlasy: lesk podle pramenů
  float k=e>1.5?0.:smoothstep(1.12,1.3,c.r/max(c.g,.01))*smoothstep(.06,.18,lt)*(e<.5?1.:1.-smoothstep(.035,.06,vP.y-hH.y));vec3 q=vP-hH;float ro=e>.5?exp(-dot(q.xy-vec2(0.,-.022),q.xy-vec2(0.,-.022))/.00025)+.7*exp(-pow(length(vec2(abs(q.x)-.042,q.y+.035))/.024,2.)):0.;
  c=mix(c,c*vec3(1.08,.74,.72),k*ro*(.25+.5*cold)*step(0.,q.z));c=mix(c*(.75+.5*pow(nv,2.)),c*vec3(1.+.18*(1.-nv),1.,.97),k);xR=mix(.5,.52+.12*ns(vMapUv*500.),k);xB=mix(lt*.007,lt*.002+ns(vMapUv*900.)*.0003*fd,k);
 }else if(e<.5){float dn=step(c.r*1.2,c.b)*(1.-vA.y),w=ns(vMapUv*vec2(1000.,500.)+vMapUv.yx*300.);c*=1.+(w-.5)*mix(.22,.6,dn)*fd;xB=lt*.012+w*.0005*fd+ns(vec2(vP.y*26.+ns(vP.xy*11.)*3.,vP.x*9.+vP.z*9.))*.005;}
 else if(e<6.5&&e>4.5){float w=sin((e<5.5?atan(vP.x-hH.x,vP.z-hH.z)*.11:vP.y)*700.);xB=w*.0012*fd;c*=1.+.15*w*fd;}`;
export const SHADE = `{float q=mix(1.,aoF,.95);reflectedLight.indirectDiffuse*=q;reflectedLight.indirectSpecular*=q*q;reflectedLight.directDiffuse*=mix(1.,aoF,.35);reflectedLight.directSpecular*=aoF;}`;
