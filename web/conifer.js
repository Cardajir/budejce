// Jehličnany: kresby do atlasů stromů, podrobné tvary a stínování pro trees.js.
// Druhy: 6 smrk (malá část modravých), 7 borovice, 8 túje, 9 modřín. Túje a modřín jsou odhad podle velikosti.
import * as T from 'three';

let seed = 5;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, R = a => (rnd() - .5) * 2 * a, V = (x, y, z) => new T.Vector3(x, y, z);
const line = (g, v, w, x, y, X, Y) => { v = Math.max(30, Math.min(250, v)) | 0; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); };

// ---------- kresby z dálky (512 x 512)
// větve odspodu nahoru, horní visí přes spodní: u kmene tma, konce světlé, mezi patry díry
export function drawSpruce(g, bare) {
  seed = 31; line(g, 55, 8, 256, 510, 256, 14);
  for (let y = 474; y > 10; y -= bare ? 4 + rnd() * 5 : 1.4 + rnd() * 2.2) {
    const t = (y - 8) / 466, w = 5 + 232 * t ** .88 * (.6 + rnd() * .44), s = rnd() < .5 ? -1 : 1, f = rnd() < .45 ? 1 : .12 + rnd() * .75, L = w * f, up = 1 - t * 1.25;
    const at = q => [256 + s * (L * q - (bare ? 0 : 7) * (1 - q)), y - L * .22 * up * q + L * .34 * q * q * t * (1.5 - q)]; let [px, py] = at(0);
    for (let i = 1; i <= 10; i++) { const [x, z] = at(i / 10); line(g, bare ? 150 : 62 + i * 5, bare ? 2.6 - i * .16 : 2.4, px, py, x, z); [px, py] = [x, z]; }
    for (let q = f < 1 ? .1 : .16; q <= 1; q += (bare ? 7 : 3) / (L + 8)) { const [x, z] = at(q), l = (bare ? 7 : 6 + L * .085) * (1.15 - q * .6) * (.6 + rnd() * .7), a = 1.2 - s * R(.35) - q * .5; line(g, bare ? 150 : 58 + 118 * q ** .8 * (.7 + rnd() * .5) + (f < 1 ? 26 : 0) + rnd() * 22, bare ? 1.1 : 2.3, x, z, x + s * Math.cos(a) * l, z + Math.sin(a) * l); }
  }
}
export function drawTop(g, bare) {
  seed = 47;
  for (let i = 0; i < (bare ? 24 : 74); i++) {
    const a = i * 2.4 + R(.2), L = (105 + rnd() * 137) * (i & 1 ? 1 : .8), c = Math.cos(a), s = Math.sin(a); line(g, 80, bare ? 2 : 3, 256, 256, 256 + c * L, 256 + s * L);
    for (let q = .1; q < 1; q += .022) for (const e of [-1, 1]) { const l = (bare ? 14 : 24) * (1.1 - q * .75) * (.6 + rnd() * .6), b = a + e * (.75 + R(.2)); line(g, 60 + 120 * q + rnd() * 50, bare ? 1.2 : 2.6, 256 + c * L * q, 256 + s * L * q, 256 + c * L * q + Math.cos(b) * l, 256 + s * L * q + Math.sin(b) * l); }
  }
}
// borovice: holý kmen a nad ním oblaky jehličí, shora světlé, zespodu tmavé
export function drawPine(g) {
  seed = 73; g.fillStyle = 'rgb(112,0,0)'; g.beginPath(); g.moveTo(248, 512); g.lineTo(254, 70); g.lineTo(259, 70); g.lineTo(265, 512); g.fill(); const pads = [];
  for (let i = 0; i < 34; i++) {
    const t = i / 33, y = 292 - t * 250, w = (70 + 150 * Math.sin(Math.min(1, t + .22) * 2.75)) * (.3 + rnd() * .7), x = 256 + (i & 1 ? 1 : -1) * w;
    g.strokeStyle = 'rgb(100,0,0)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(256, y + 34); g.quadraticCurveTo(256 + (x - 256) * .6, y + 30, x, y + 4); g.stroke();
    for (let k = 0; k < 3; k++) pads.push([x + R(34) - (x - 256) * .22 * k, y + R(14), 20 + rnd() * 16]);
  }
  for (const [x, y, r] of pads.sort((a, b) => b[1] - a[1])) for (let i = 0; i < 130; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r, px = x + Math.cos(a) * d * 1.35, py = y + Math.sin(a) * d * .55, b = -1.57 + R(1.1) + (px - x) / r * .5; line(g, 118 + (y - py) / r * 105 + rnd() * 62, 1.9, px, py, px + Math.cos(b) * 8, py + Math.sin(b) * 8); }
}
// túje: hustý vejčitý sloup ze svislých šupinatých větviček; jas je zároveň krytí
export function drawThuja(g) {
  seed = 91; const hw = t => 205 * Math.min(1, (t * 1.5) ** .78) * (1 - .3 * Math.max(0, t - .7) / .3); g.fillStyle = 'rgb(92,92,92)'; g.beginPath(); g.moveTo(256, 24); for (let i = 0; i <= 40; i++) g.lineTo(256 + hw(i / 40) * .9, 24 + i * 12); for (let i = 40; i >= 0; i--) g.lineTo(256 - hw(i / 40) * .9, 24 + i * 12); g.fill();
  for (let i = 0; i < 520; i++) { const t = 1 - i / 540, x = R(1), px = 256 + x * hw(t) * .95, py = 26 + t * 482, v = 105 + rnd() * 85 - Math.abs(x) * 25; for (let k = 0; k < 11; k++) { const a = -1.57 + x * .22 + R(.42), l = 16 + rnd() * 20; line(g, v + k * 4 + R(18), 2.6, px + R(9), py + R(7), px + R(4) + Math.cos(a) * l, Math.max(4, py + Math.sin(a) * l)); } }
}

// ---------- větvičky zblízka
// smrk: prut s postranními výhony, každý obrostlý krátkým jehličím; mezi výhony je vidět skrz
export function drawTwig(g) {
  seed = 113;
  const shoot = (x, y, a, L, v, w) => {
    const c = Math.cos(a), s = Math.sin(a); line(g, 74, w, x, y, x + c * L, y + s * L);
    for (let q = 0; q < L; q += 2.6) for (const e of [-1, 1]) { const b = a + e * (.72 + R(.28)), l = (12 + rnd() * 6) * (1 - .3 * q / L), o = q / L; line(g, v + o * 58 + R(26), 2.5, x + c * q, y + s * q, x + c * q + Math.cos(b) * l, y + s * q + Math.sin(b) * l); }
    line(g, v + 70, 2, x + c * L, y + s * L, x + c * (L + 9), y + s * (L + 9));
  };
  line(g, 60, 7, 256, 512, 256, 60);
  for (let y = 494, i = 0; y > 70; y -= 24, i++) { const e = i & 1 ? 1 : -1; const L = Math.min(215, 90 + (512 - y) * .9, 40 + y * .52) * (.72 + rnd() * .42), a = -1.57 + e * (.92 + R(.13)), x = 256 + Math.cos(a) * L * .45, z = y + R(7) + Math.sin(a) * L * .45; shoot(256, y, a, L, 84 + rnd() * 34, 3); if (L > 110) shoot(x, z, a - e * .75, L * .34, 100 + rnd() * 34, 2); }
  shoot(256, 190, -1.57, 168, 104, 4);
}
// túje: ploché vějíře šupinatých větviček (jas je zároveň krytí)
export function drawSpray(g) {
  seed = 131;
  const fan = (x, y, a, L, w, d, v) => { const n = Math.max(3, L / 17 | 0); let px = x, py = y; for (let i = 1; i <= n; i++) { a += R(.09); const X = px + Math.cos(a) * L / n, Y = py + Math.sin(a) * L / n; line(g, v + i / n * 45 + R(12), w, px, py, X, Y); if (d) for (const e of [-1, 1]) if (rnd() < .85) fan(X, Y, a + e * (.62 + R(.14)), Math.min(L * .5, 96) * (1 - .62 * i / n), w * .82, d - 1, v + 14); [px, py] = [X, Y]; } };
  for (const [a, L] of [[-2.3, 250], [-.84, 250], [-1.92, 330], [-1.22, 330], [-1.57, 400]]) fan(256, 506, a, L, 7.5, 2, 96 + rnd() * 26);
}

// ---------- tvary: stavitel B z trees.js, výška 1
// smrk (larch: modřín má řidší patra a měkké větvičky z listnaté kresby)
export function spruceTree(B, light, larch) {
  seed = larch ? 211 : 77; const c = V(0, .3, 0), r0 = larch ? .23 : .27, W = larch ? 19 : light ? 19 : 25;
  B.tube([-.01, .03, .3, .65, .975].map((y, i) => V(R(.002) * i, y, R(.002) * i)), [.022, .0155, .011, .006, .0012], 7);
  for (let i = 0; i < W; i++) {
    const y0 = .055 + .9 * (i / (W - 1)) ** .9, n = y0 > .85 ? 4 : larch ? 5 : 6, prof = r0 * (1 - y0) ** .8 + .012;
    for (let k = 0; k < n; k++) {
      const y = y0 + R(.013), a = k / n * 6.283 + i * 1.13 + R(.3), L = prof * (.74 + rnd() * .4), h = V(Math.cos(a), 0, Math.sin(a)), sl = larch ? .1 : -.3 + y * 1.15, p0 = V(0, y, 0), p1 = p0.clone().addScaledVector(h, L * .55), p2 = p0.clone().addScaledVector(h, L); p1.y += L * .55 * sl; p2.y += L * (sl + (larch ? .06 : .16)) * .95; c.y = y - .13;
      if (L > .05) B.tube([p0, p1, p2], [.0034 * (L / r0 + .3), .0022, .0007], 3, 2); const m = Math.round((light ? 1.2 : 2) + L * (light ? 17 : 34) * (larch ? 1.5 : 1)), K = larch ? 0 : 1, big = light ? 1.35 : 1;
      for (let j = 0; j < m; j++) { const t = .22 + .7 * (j + rnd() * .5) / m, e = j & 1 ? 1 : -1, p = t < .55 ? p0.clone().lerp(p1, t / .55) : p1.clone().lerp(p2, (t - .55) / .45), l = Math.min(.085, L * .62 + .012) * (1.12 - t * .42) * (.85 + rnd() * .3) * big, d = h.clone().applyAxisAngle(V(0, 1, 0), e * (.78 + R(.22))); d.y = sl * .6 - (larch ? .15 : .12); B.card(p, d.normalize(), l, l * (larch ? .4 : .8), R(.8) + e * .35, K, 2, c, l * (larch ? .5 : .36)); }
      const d = p2.clone().sub(p1).normalize(), l = Math.min(.085, L * .6 + .014) * big; B.card(p1.clone().lerp(p2, .55), d, l, l * .8, R(.4), K, 2, c, l * .12);
    }
  }
  for (const a of [0, 1.57]) B.card(V(0, .915, 0), V(0, 1, 0), .085, .036, a, larch ? 0 : 1, 2, V(0, .8, 0)); return B.done();
}
// borovice: holý kmen, křivé větve a na koncích oblaky krátkých chomáčů; každý oblak má vlastní světlo
export function pineTree(B, light) {
  seed = 19; B.tube([-.02, .03, .3, .6, .93].map((y, i) => V(R(.007) * i, y, R(.007) * i)), [.026, .018, .015, .011, .003], 7, 0);
  const pad = (p, r) => { const c = p.clone(); c.y -= r * .9; for (let k = 0, n = light ? 9 : 17; k < n; k++) { const a = k * 2.4, q = Math.sqrt((k + .4) / n), e = V(Math.cos(a) * q, .95 - q * .75 + R(.2), Math.sin(a) * q).normalize(), l = r * (.7 + rnd() * .35) * (light ? 1.2 : 1), o = p.clone().add(V(Math.cos(a) * q * r * .8, R(r * .14), Math.sin(a) * q * r * .8)); B.card(o, e, l, l * .95, rnd() * 6.3, 1, 2, c, l * .1); } };
  for (let i = 0; i < 19; i++) {
    const t = i / 18, y = .43 + t * .47, a = i * 2.4 + R(.35), L = (.23 * Math.sin(Math.min(1, t * 1.05 + .3) * 2.75) + .035) * (.75 + rnd() * .4), d = V(Math.cos(a), .12 + t * .7, Math.sin(a)).normalize(), p0 = V(0, y, 0), p1 = p0.clone().addScaledVector(d, L * .55), p2 = p1.clone().addScaledVector(d.clone().add(V(R(.35), .3, R(.35))).normalize(), L * .45); B.tube([p0, p1, p2], [.0062, .004, .0018], 4, 2); pad(p2, .062 + rnd() * .018);
    if (L > .1) for (const e of [-1, 1]) { const f = d.clone().applyAxisAngle(V(0, 1, 0), e * (.7 + R(.2))); f.y += .25; const q = p1.clone().addScaledVector(f.normalize(), L * .42); B.tube([p1, q], [.0034, .0014], 3, 2); pad(q, .05 + rnd() * .016); }
  }
  pad(V(0, .935, 0), .06); return B.done();
}
export function thujaTree(B, light) {
  seed = 57; B.tube([V(0, -.02, 0), V(0, .5, 0)], [.022, .014], 6); const n = light ? 170 : 330, big = light ? 1.35 : 1;
  for (let i = 0; i < n; i++) { const t = i / n, y = .015 + .86 * t ** .95, a = i * 2.4 + R(.3), pr = .2 * Math.min(1, ((1 - y) * 1.5) ** .78) * (.82 + .18 * Math.min(1, y * 5)), q = i % 4 ? .74 + R(.13) : .4, d = V(Math.cos(a) * .3, 1, Math.sin(a) * .3).normalize(), l = (.13 + rnd() * .05) * big * (1 - y * .25); B.card(V(Math.cos(a) * pr * q, y, Math.sin(a) * pr * q), d, l, l * .8, a + R(.7), 1, 2, V(0, y - .06, 0), 0); }
  return B.done();
}
// kužel z větví pro stromy z dálky: střed kresby je u kmene, okraj visí
export function skirt(y, r, drop, n = 6) {
  const P = [], U = [], N = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + y * 9, b = a + 6.2832 / n; for (const t of [null, b, a]) { const c = t == null ? 0 : Math.cos(t), s = t == null ? 0 : Math.sin(t); P.push(c * r, t == null ? y : y - drop, s * r); U.push((1.5 + c * .49) / 3, (1.5 + s * .49) / 2); const v = V(c, .75, s).normalize(); N.push(v.x, v.y, v.z); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return [g, new Float32Array(U)];
}

// ---------- shader
// vK: 2 smrk a borovice, 3 túje, 4 modřín; modřín na zimu opadá
export const CONK = `if(vP>7.5&&kd>1.5)vK=kd+vP-7.;if(vP>8.5)vF=smoothstep(3.7,4.6,mo)*(1.-smoothstep(10.75,11.4,mo));`;
export const CONL = `if(vP>8.5)vC=mix(mix(vec3(.105,.165,.055),vec3(.075,.118,.044),smoothstep(5.,6.5,mo)),vec3(.42,.27,.05),smoothstep(9.9,10.6,mo));`;
// strom s příznakem v setinách z stojí u vozovky: spodní větve má odřezané, koruna začíná nad průjezdem
export const conV = near => (near ? '' : `if(vP==8.&&kd>1.5){if(tuv.x<.3334)vT.x+=.66667;else transformed.xz*=0.;}`) + `if(vP>5.5&&vP!=7.&&(kd>1.5||tuv.y>.4)&&abs(fract(instanceMatrix[3][2]*10.)-.5)<.25){float f=clamp(3.4/length(instanceMatrix[1].xyz),.1,.4);transformed.y=f+transformed.y*(1.-f);}`;
export const CONA = `float conA(vec4 a,float kd,float w,float lf,out float ls){ls=.5;if(kd<2.5)return clamp(a.g*min(w,1.6),0.,1.);if(kd<3.5)return smoothstep(.06,.24,a.r);
 float g=a.g*lf*w,r=a.r*w;ls=.5*g/(g+r*(1.-min(g,1.))+.001);return clamp(max(g,r),0.,1.);}`;
export const CONC = `vec3 conC(vec4 t,vec3 p,float n,float ls){float b=(vK>2.5&&vK<3.5?t.r:t.b)*1.7,q=length(p.xz)/(vP==7.?.4:vP==8.?.5*min(1.,pow(max(1.-p.y,0.)*1.5,.78))+.03:.47*pow(max(1.-p.y,0.),.8)+.03),d=vP==7.?mix(.7,1.1,smoothstep(.5,.95,p.y)):mix(.4,1.12,smoothstep(.3,.95,q));
 vec3 c=vP==7.?mix(vec3(.066,.082,.036),vec3(.082,.097,.042),vS):vP==8.?mix(vec3(.058,.088,.032),vec3(.09,.115,.036),vS):vP==9.?vC:vS>.9?vec3(.072,.095,.08):mix(vec3(.044,.063,.032),vec3(.062,.082,.038),vS*1.1);
 c*=b*mix(1.,.5+.9*n,.55)*mix(.82,1.14,p.y);if(vP==9.)c=mix(vec3(.115,.088,.062)*(.7+.5*n),c,min(1.,ls*2.));return c*d;}`;
