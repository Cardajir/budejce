// Panelové domy: barevná řešení zateplení, lodžie, vchody, klimatizace a satelity. Vše je odhad podle semínka domu.
// `lodge` a barvy mají stejný výpočet ve shaderu (PANEL) i v JS, měnit jen společně.
const COL = [[.6, .37, .13], [.44, .18, .11], [.27, .39, .19], [.2, .3, .42], [.29, .3, .31], [.62, .3, .13], [.58, .47, .29], [.42, .46, .2], [.3, .1, .09], [.22, .33, .34], [.66, .52, .23], [.52, .27, .17]];
export const accent = s8 => COL[(s8 * 5 + (s8 >> 4)) % 12];
// osa q na stěně s m osami: 0 okno nebo schodiště, 1 zapuštěná lodžie (kreslí shader), 2 předsazená (staví cell)
export const lodge = (s8, q, m, fl, front, L) => {
  if (fl < 3 || L <= 6 || front && q % 6 == Math.min(3, m - 1)) return 0; const k = s8 % 5, g = q % 6;
  return (k == 0 ? (q + s8) % 4 == 2 : k == 1 ? !front && (g == 1 || g == 4) : k == 2 ? g == 1 || g == 5 : k == 3 ? g == 0 || g == 5 : g % 3 == 1) ? s8 % 3 ? 1 : 2 : 0;
};
export const PANEL = `const vec3 PC[12]=vec3[12](${COL.map(c => `vec3(${c.map(v => v.toFixed(2))})`)});
 vec3 pAcc(int s){return PC[(s*5+s/16)%12];}
 int lodge(int s,int q,float n,float fl,bool front,float L){if(fl<2.5||L<=6.||(front&&q%6==int(min(3.,n-1.))))return 0;int k=s%5,g=q%6;bool a=k==0?(q+s)%4==2:k==1?!front&&(g==1||g==4):k==2?g==1||g==5:k==3?g==0||g==5:g%3==1;return a?(s%3!=0?1:2):0;}
 float pS(float d,float f){return clamp(d/max(f,1e-4)+.5,0.,1.);}
 // barva stěny: x podél, v výška; ins zateplený dům
 vec3 pWall(vec3 c,vec3 base,int s,float x,float v,float L,float H,float g0,float fh,float fl,bool front,bool ins,vec2 fw){
  float n=max(1.,floor(L/3.)),cw=L/n,ci=floor(x/cw),row=v<g0?0.:min(fl-1.,1.+floor((v-g0)/fh)),y=row<.5?v:v-g0-(row-1.)*fh,rh=row<.5?g0:fh,px=x-(ci+.5)*cw;
  if(!ins){ // holé panely: každý trochu jiný odstín, vymývaný kamínek, tmavé spáry s novějším tmelem
   vec2 id=vec2(ci+float(s),row);float nr=smoothstep(.02,.004,fw.x);c*=.8*(.94+.12*h1(id*1.7));c*=mix(1.,.78+.44*h1(floor(vec2(x,v)*110.)),nr*.7);if(s%2==0&&row>.5)c=mix(c,pAcc(s)*.8,.45*pS(rh*.55-.8-y,fw.y)*pS(cw*.5-.05-abs(px),fw.x));
   float a=max(ln(abs(px)-cw*.5,.022,fw.x),ln(min(y,rh-y),.022,fw.y)),b=max(ln(abs(px)-cw*.5,.05,fw.x),ln(min(y,rh-y),.05,fw.y));c=mix(c,vec3(.36,.35,.33),b*.4*step(.45,h1(id+3.)));return c*(1.-.5*a);}
  int k=(s/3+s%7)%10,g6=int(ci)%6,sc=int(min(3.,n-1.));vec3 a=pAcc(s),t=mix(a,vec3(.5),.45),g=s%4==1?vec3(.27,.275,.28):t;float dr=clamp(dot(c,vec3(.333))/max(.02,dot(base,vec3(.333)))/.68,.45,1.15),w=0.,z=0.,up=step(.5,row),band=pS(.7-abs(y-rh*.55),fw.y)*up,crown=step(fl-1.5,row);
  if(k==0){w=(int(ci)+s)%4==2?1.:0.;z=(s/3)%2==0?crown:0.;}   // pruhy a koruna
  else if(k==1){w=step(.58,h1(vec2(floor((ci+float(s%2))*.5),floor(row/3.)+float(s))));z=step(.72,h1(vec2(floor(ci*.5)+7.,floor(row*.5)+float(s))));}   // plochy
  else if(k==2){w=front?(g6==sc?1.:0.):pS(L*.16-abs(x-L*.5),fw.x);z=crown;}   // schodišťový pás
  else if(k==3){w=band*(mod(row,2.)<1.?1.:0.);z=band;}   // vodorovné pásy v úrovni oken
  else if(k==4){float W=min(6.*cw,L),gx=min(floor(x/W),max(0.,floor(L/W+.01)-1.)),u=x-gx*W,B=min(u-.5,W-.5-u);B=min(B,min(v-g0-.3,H-.7-v));w=pS(B,fw.x)*pS(.42-B,fw.x);z=pS(B-.42,fw.x)*.5;}   // rámy kolem sekcí
  else if(k==5){float q=fl*.36+(mod(floor(ci/3.),2.)<1.?1.:0.);w=1.-step(q,row);z=step(fl-1.5-(mod(floor(ci/3.),2.)<1.?0.:1.),row);}   // stupňovitá spodní část
  else if(k==6){int m=int(ci+row)%6;w=m==0?1.:0.;z=m==1||m==5?1.:0.;}   // šikmé kaskády
  else if(k==7){w=band*(int(ci)%2==0?pS(px,fw.x):pS(-px,fw.x));z=0.;}   // vložky mezi dvojicemi oken
  else if(k==8){w=0.;z=.8*(1.-(g6==sc||g6==(sc+3)%6?1.:0.));}   // barevný dům se světlými pásy
  else z=up*pS(v-H+1.2,fw.y);
  z*=up;w*=up;c=mix(c,g*dr,z*.85);c=mix(c,a*dr,w*.92);if(row<.5&&s%4!=0)c=mix(c,(s%4==1?g:a*.85+.03)*dr,.9*pS(v-.75,fw.y));
  return c*(1.-.1*ln(v-g0,.012,fw.y));}`;

// zasklení podle domu: 0 jen někdo, 1 celý dům bezrámové, 2 většina, 3 výjimečně
const glazed = (s8, h) => h % 100 < [28, 100, 60, 8][(s8 / 5 | 0) % 4], hs = (s8, q, r) => { const x = Math.sin(s8 * 12.99 + q * 78.23 + r * 37.7) * 43758.55; return (x - Math.floor(x)) * 1e4 | 0; };
const STEEL = [.42, .44, .45], WHITE = [.68, .69, .69];
// drobnost jen z čelní plochy, šestkrát levnější než hranol
const flat = ({quad, w, nn}, u0, u1, d, h0, h1, c) => quad(w(u0, d, h0), w(u1, d, h0), w(u1, d, h1), w(u0, d, h1), nn, c, 1);
// talíř satelitu na konzole
const dish = ({w, tri, box, nn}, u, d, y) => { box(u - .02, u + .02, .02, d, y - .02, y + .02, STEEL, 1); const c = w(u, d, y), P = k => w(u + .32 * Math.cos(k * Math.PI / 5), d + .09, y + .05 + .34 * Math.sin(k * Math.PI / 5)); for (let k = 0; k < 10; k++) tri(c, P(k), P(k + 1), nn, [.6, .61, .61], 1); box(u - .012, u + .012, d, d + .34, y - .2, y - .18, STEEL, 1); box(u - .035, u + .035, d + .3, d + .38, y - .2, y - .1, [.5, .5, .48], 1); };
export const loggia = (K, {s8, id, q, r, kind, uc, cw, y, fh, fl, wc, ny, mobile}) => {
  const {box} = K, ac = accent(s8), h = hs(s8 + id % 97, q, r), t = (s8 >> 2) % 5, rail = t == 0 ? [.42, .5, .53] : t == 1 ? ac : t == 2 ? ac.map(v => v * .5 + .25) : t == 4 ? WHITE : [.25, .26, .27], hw = kind == 1 ? cw * .47 : Math.min(cw * .48, 1.5), a = uc - hw, e = uc + hw, D = kind == 1 ? .05 : 1.2, sat = !mobile && ny < .3 && h % 11 == 0;
  const pane = (u0, u1, d) => { if (t == 3 && !mobile) for (let x = u0 + .06; x < u1; x += .15) flat(K, x, x + .026, d - .02, y + .1, y + 1, rail); else { box(u0 + .03, u1 - .03, d - .04, d - .01, y + .12, y + .99, rail, t == 0 ? 1 : 0); if (t == 4 && !mobile) for (let k = 1; k < 4; k++) { const x = u0 + (u1 - u0) * k / 4; flat(K, x - .02, x + .02, d + .005, y + .1, y + 1, STEEL); } } box(u0, u1, d - .05, d + .01, y + 1, y + 1.05, STEEL, 1); };
  if (kind == 1) { box(a, e, 0, .05, y + .02, y + .14, [.42, .41, .4]); pane(a, e, D); if (sat) dish(K, h % 2 ? a + .4 : e - .4, .3, y + 1.3); return; }
  // předsazená lodžie: deska, boční stěny a zábradlí, někde zasklení
  const side = fl > 4; box(a, e, 0, D, y - .16, y, [.62, .61, .59]);
  pane(a, e, D); if (side) { box(a - .08, a, 0, D, y - .16, y + fh - .16, wc); box(e, e + .08, 0, D, y - .16, y + fh - .16, wc); } else for (const x of [a, e - .04]) { box(x, x + .04, 0, D, y + .1, y + .99, rail); box(x, x + .04, 0, D, y + 1, y + 1.05, STEEL, 1); }
  if (side && glazed(s8, h)) { const full = (s8 / 5 | 0) % 4 == 1, n = full ? 5 : 4, y1 = y + fh - .17, f = full ? [.4, .41, .42] : h % 5 ? WHITE : [.24, .14, .08], b = full ? .008 : .03;
    box(a, e, D - .04, D - .025, y + 1.05, y1, h % 3 ? [.07, .085, .095] : [.26, .26, .25], 7); box(a, e, D - .05, D - .01, y1 - .05, y1, f, 1); for (let k = 0; k <= n; k++) { const x = a + (e - a) * k / n; box(x - b, x + b, D - .05, D - .012, y + 1.05, y1, f, 1); } }
  else if (sat) dish(K, h % 2 ? a + .4 : e - .4, D + .2, y + 1.3);
};
// venkovní jednotka klimatizace na konzolách pod oknem, yb spodek podlaží
export const cooler = (K, id, q, r, uc, yb, mobile) => { if (mobile || r < 1 || hs(id % 211, q, r + 40) % 47) return; const {box} = K, y = yb + .14, a = uc - .38; box(a, a + .76, .1, .36, y, y + .52, [.6, .61, .6], 1); flat(K, a + .08, a + .5, .367, y + .06, y + .46, [.16, .17, .17]); for (let k = 0; k < 5; k++) flat(K, a + .07, a + .51, .374, y + .09 + k * .08, y + .105 + k * .08, [.5, .51, .5]); for (const x of [a + .1, a + .62]) box(x, x + .04, 0, .34, y - .05, y, STEEL, 1); box(a + .76, a + .8, 0, .05, y + .2, yb + 1, [.62, .62, .6]); };
// vchod: stříška čtyř druhů, světlo, zvonkové tablo, čisticí rohož; h výška dveří od paty
export const entry = (K, s8, uc, cw, base, h, fl, wc, mobile) => {
  const {box, quad, w, nn} = K, ac = accent(s8), y = base + h + .1, a = Math.min(1.4, cw * .48), t = (s8 >> 3) % 4, D = [1.6, 1.25, 1.3, 1.1][t];
  if (t == 1) { const g = [.2, .25, .26], p = [w(uc - a, .03, y + .3), w(uc + a, .03, y + .3), w(uc + a, D, y + .08), w(uc - a, D, y + .08)]; quad(...p, [nn[0] * .2, .97, nn[2] * .2], g, 7); box(uc - a, uc + a, D - .04, D, y + .02, y + .08, STEEL, 1); for (const x of [uc - a, uc - .02, uc + a - .04]) box(x, x + .04, 0, D, y + .02, y + .07, STEEL, 1); }
  else { box(uc - a, uc + a, 0, D, y, y + (t == 3 ? .3 : .16), t == 3 ? ac : [.56, .55, .53], t == 3 ? 1 : 0); if (t != 3) box(uc - a - .03, uc + a + .03, 0, D + .03, y + .12, y + .2, STEEL, 1); if (t == 0) for (const s of [-1, 1]) { const x = uc + s * (a - .1); box(x - .035, x + .035, D - .16, D - .09, base - .15, y, STEEL, 1); } if (t == 2) { box(uc - a, uc - a + .14, 0, .95, base - .15, y, ac); } }
  const x = uc + Math.min(cw * .5 - .16, 1.24), n = Math.min(fl, 9); box(x - .13, x + .13, 0, .035, base + 1.08, base + 1.62, [.56, .57, .58], 1); box(x - .06, x + .06, .035, .042, base + 1.5, base + 1.58, [.05, .05, .06], 1); if (!mobile) for (let k = 0; k < n; k++) for (const s of [-1, 1]) flat(K, x + s * .055 - .04, x + s * .055 + .04, .041, base + 1.12 + k * .04, base + 1.143 + k * .04, [.82, .82, .78]);
  box(uc - .14, uc + .14, .02, .16, y - .1, y - .01, [.82, .82, .78]); box(uc - 1, uc + 1, 0, 1, base - .2, base + .1, [.5, .49, .47]); if (!mobile) box(uc - .5, uc + .5, .2, .7, base + .1, base + .108, [.13, .13, .13], 1);
};
