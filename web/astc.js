// Barevné snímky a povrchy na telefonu: karta si je po nahrání sama přepíše do ASTC 4×4 (čtvrtina paměti) a původní obrázek se smaže.
// Blok 4×4 body: dvě krajní barvy a osm stupňů mezi nimi, blok s průhledností čtyři stupně. Když to karta neumí, zůstane obrázek, jaký byl.
const VS = `#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`;
const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;uniform sampler2D t;uniform int lod,srgb,cut;out uvec4 o;
uvec4 B;void put(uint v,int at){int w=at>>5,s=at&31;if(w==0)B.x|=v<<s;else if(w==1)B.y|=v<<s;else if(w==2)B.z|=v<<s;else B.w|=v<<s;if(s>24&&w<3){v>>=32-s;if(w==0)B.y|=v;else if(w==1)B.z|=v;else B.w|=v;}}
void main(){ivec2 S=textureSize(t,lod)-1,b=ivec2(gl_FragCoord.xy)*4;vec4 c[16],m=vec4(0.);float am=1.;
 for(int i=0;i<16;i++){vec4 q=texelFetch(t,min(b+ivec2(i&3,i>>2),S),lod);if(srgb==1)q.rgb=mix(q.rgb*12.92,1.055*pow(max(q.rgb,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,q.rgb));am=min(am,q.a);c[i]=q*255.;m+=c[i]/16.;}
 bool al=am<.998;// výřez podle průhlednosti (postavy): barva neviditelných bodů nerozhoduje, vezme se od viditelných sousedů
 if(al&&cut==1){vec4 s=vec4(0.);for(int i=0;i<16;i++)s+=vec4(c[i].rgb,1.)*c[i].a;if(s.a>1.){s/=s.a;m.rgb=vec3(0.);for(int i=0;i<16;i++){c[i].rgb=mix(s.rgb,c[i].rgb,min(1.,c[i].a/180.));m.rgb+=c[i].rgb/16.;}}}
 if(!al){m.a=0.;for(int i=0;i<16;i++)c[i].a=0.;}
 mat4 C=mat4(0.);for(int i=0;i<16;i++){vec4 d=c[i]-m;C+=outerProduct(d,d);}
 vec4 a=C[0];float n=C[0][0];if(C[1][1]>n){n=C[1][1];a=C[1];}if(C[2][2]>n){n=C[2][2];a=C[2];}if(C[3][3]>n){n=C[3][3];a=C[3];}
 vec4 e0=m,e1=m;float L=al?3.:7.;
 if(n>.5){for(int i=0;i<6;i++)a=normalize(C*a);float l=1e9,h=-1e9;for(int i=0;i<16;i++){float d=dot(c[i]-m,a);l=min(l,d);h=max(h,d);}e0=m+a*l;e1=m+a*h;
  // krajní barvy doladit metodou nejmenších čtverců
  for(int k=0;k<2;k++){vec4 D=e1-e0,x=vec4(0.),y=vec4(0.);float q=dot(D,D),aa=0.,ab=0.,bb=0.;if(q<1.)break;for(int i=0;i<16;i++){float w=floor(clamp(dot(c[i]-e0,D)/q,0.,1.)*L+.5)/L,v=1.-w;aa+=v*v;ab+=v*w;bb+=w*w;x+=c[i]*v;y+=c[i]*w;}float d=aa*bb-ab*ab;if(d<.01)break;e0=clamp((x*bb-y*ab)/d,0.,255.);e1=clamp((y*aa-x*ab)/d,0.,255.);}}
 e0=floor(clamp(e0,0.,255.)+.5);e1=floor(clamp(e1,0.,255.)+.5);if(dot(e1.rgb,vec3(1.))<dot(e0.rgb,vec3(1.))){vec4 x=e0;e0=e1;e1=x;}
 B=uvec4(al?0x42u|12u<<13:0x53u|8u<<13,0u,0u,0u);for(int i=0;i<(al?4:3);i++){put(uint(e0[i]),17+i*16);put(uint(e1[i]),25+i*16);}
 vec4 D=e1-e0;float q=max(dot(D,D),1e-3);int bits=al?2:3;for(int i=0;i<16;i++){uint w=uint(clamp(dot(c[i]-e0,D)/q,0.,1.)*L+.5);for(int k=0;k<bits;k++)if((w>>k&1u)==1u)put(1u,127-i*bits-k);}
 o=B;}`;
let gl, ext, pr, U, st = 0;   // st: 0 nezkoušeno, 1 umí, -1 neumí
const queue = [];
function build(f) { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); gl.deleteShader(h); } gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null; }
// na chvíli převzít kreslení a vrátit ho přesně tak, jak bylo; three o tom neví
function aside(f) {
  const E = [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.POLYGON_OFFSET_FILL, gl.SAMPLE_ALPHA_TO_COVERAGE].map(k => [k, gl.isEnabled(k)]), g = k => gl.getParameter(k), P = g(gl.CURRENT_PROGRAM), V = g(gl.VERTEX_ARRAY_BINDING), fb = g(gl.DRAW_FRAMEBUFFER_BINDING), rf = g(gl.READ_FRAMEBUFFER_BINDING), vp = g(gl.VIEWPORT), cm = g(gl.COLOR_WRITEMASK), au = g(gl.ACTIVE_TEXTURE);
  gl.activeTexture(gl.TEXTURE0); const t0 = g(gl.TEXTURE_BINDING_2D), pf = [gl.PACK_ALIGNMENT, gl.PACK_ROW_LENGTH].map(k => [k, g(k)]), fl = g(gl.UNPACK_FLIP_Y_WEBGL); gl.bindSampler(0, null); for (const [k] of E) gl.disable(k); gl.colorMask(true, true, true, true); gl.bindVertexArray(null); gl.pixelStorei(gl.PACK_ALIGNMENT, 4); gl.pixelStorei(gl.PACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  try { return f(); } finally { for (const [k, v] of E) if (v) gl.enable(k); gl.colorMask(...cm); gl.bindVertexArray(V); gl.useProgram(P); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, rf); gl.viewport(...vp); for (const [k, v] of pf) gl.pixelStorei(k, v); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, fl); gl.bindTexture(gl.TEXTURE_2D, gl.isTexture(t0) ? t0 : null); gl.activeTexture(au); }
}
// zdroj (RGBA8 nebo sRGB8 s úplnou řadou zmenšenin) → nová textura ASTC
function encode(src, w, h, levels, srgb, cut) {
  const F = srgb ? ext.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR : ext.COMPRESSED_RGBA_ASTC_4x4_KHR, W = w + 3 >> 2, H = h + 3 >> 2, rt = gl.createTexture(), fb = gl.createFramebuffer(), pb = gl.createBuffer(), out = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, rt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt, 0);
  gl.bindTexture(gl.TEXTURE_2D, src); const q = [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER, gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].map(k => [k, gl.getTexParameter(gl.TEXTURE_2D, k)]), an = gl.getExtension('EXT_texture_filter_anisotropic'), af = an && gl.getTexParameter(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT);
  gl.bindTexture(gl.TEXTURE_2D, out); gl.texStorage2D(gl.TEXTURE_2D, levels, F, w, h); for (const [k, v] of q) gl.texParameteri(gl.TEXTURE_2D, k, v); if (af > 1) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, af);
  gl.useProgram(pr); gl.uniform1i(U.t, 0); gl.uniform1i(U.srgb, srgb ? 1 : 0); gl.uniform1i(U.cut, cut ? 1 : 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pb); gl.bufferData(gl.PIXEL_PACK_BUFFER, W * H * 16, gl.STREAM_COPY); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  for (let l = 0; l < levels; l++) {
    const x = Math.max(1, w >> l), y = Math.max(1, h >> l), X = x + 3 >> 2, Y = y + 3 >> 2; gl.viewport(0, 0, X, Y); gl.uniform1i(U.lod, l); gl.bindTexture(gl.TEXTURE_2D, src); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pb); gl.readPixels(0, 0, X, Y, gl.RGBA_INTEGER, gl.UNSIGNED_INT, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, pb); gl.bindTexture(gl.TEXTURE_2D, out); gl.compressedTexSubImage2D(gl.TEXTURE_2D, l, 0, 0, x, y, F, X * Y * 16, 0); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
  }
  gl.deleteFramebuffer(fb); gl.deleteTexture(rt); gl.deleteBuffer(pb); return out;
}
// zkouška na malém obrázku: výsledek se přečte zpátky a musí odpovídat
function probe(ren) {
  gl = ren.getContext(); ext = gl.getExtension('WEBGL_compressed_texture_astc'); if (!ext) return -1;
  return aside(() => {
    for (let i = 0; i < 9 && gl.getError(); i++); pr = build(FS); const ck = build(`#version 300 es
precision highp float;uniform sampler2D t;out vec4 o;void main(){o=texelFetch(t,ivec2(gl_FragCoord.xy),0);}`); if (!pr || !ck) return -1; U = {t: gl.getUniformLocation(pr, 't'), lod: gl.getUniformLocation(pr, 'lod'), srgb: gl.getUniformLocation(pr, 'srgb'), cut: gl.getUniformLocation(pr, 'cut')};
    const N = 16, d = new Uint8Array(N * N * 4), px = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) d.set(y < 8 ? [40 + x * 12, 90 + x * 6 + y, 200 - x * 9, 255] : [200, 120 - y * 4, 30, x % 4 < 2 ? 255 : 0], (y * N + x) * 4);
    const s = gl.createTexture(), v = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, s); gl.texStorage2D(gl.TEXTURE_2D, 5, gl.RGBA8, N, N); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
    const c = encode(s, N, N, 5, false); gl.bindTexture(gl.TEXTURE_2D, v); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, N, N); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, v, 0); gl.viewport(0, 0, N, N); gl.useProgram(ck); gl.uniform1i(gl.getUniformLocation(ck, 't'), 0); gl.bindTexture(gl.TEXTURE_2D, c); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.deleteFramebuffer(fb); for (const t of [s, v, c]) gl.deleteTexture(t); gl.deleteProgram(ck); let e = 0; for (let i = 0; i < px.length; i++) e = Math.max(e, Math.abs(px[i] - d[i])); probe.e = e; return gl.getError() || e > 14 ? -1 : 1;
  });
}
const drop = e => { const i = queue.indexOf(e.target); if (i >= 0) queue.splice(i, 1); e.target.removeEventListener('dispose', drop); };
// zařadit texturu k přepsání; volat po jejím vytvoření nebo po výměně obrázku
export const shrink = (t, cut) => { const m = t.image; if (st >= 0 && m?.width > 255) { t.userData.wh = [m.width, m.height, cut]; if (!queue.includes(t)) { queue.push(t); t.addEventListener('dispose', drop); } } return t; };
// jednou za snímek přepíše nejvýš jednu texturu, která už na kartě je
export function squeeze(ren) {
  if (!queue.length || st < 0) return; if (!st) { st = probe(ren); if (st < 0) { queue.length = 0; return; } }
  for (let i = 0; i < queue.length; i++) {
    const t = queue[i], p = ren.properties.get(t); if (!p.__webglTexture || p.__version !== t.version) continue; queue.splice(i, 1);
    return aside(() => {
      const [w, h, cut] = t.userData.wh, n = t.generateMipmaps ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, o = encode(p.__webglTexture, w, h, n, t.colorSpace == 'srgb', cut);
      gl.deleteTexture(p.__webglTexture); p.__webglTexture = o; return true;
    });
  }
}
// barevnou vrstvu mapy stínů nikdo nečte, stačí hloubka
export function bare(ren, rt) {
  const p = ren.properties.get(rt), q = ren.properties.get(rt.texture), g = ren.getContext(); if (rt.bare || !p.__webglFramebuffer || !q.__webglTexture) return; const o = g.getParameter(g.DRAW_FRAMEBUFFER_BINDING); rt.bare = true;
  g.bindFramebuffer(g.DRAW_FRAMEBUFFER, p.__webglFramebuffer); g.framebufferTexture2D(g.DRAW_FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, null, 0); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, o); g.deleteTexture(q.__webglTexture); q.__webglTexture = null;
}
export const state = () => [st, probe.e, queue.length];   // pro zkoušky
