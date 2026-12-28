// The lifelike finish on every drawn animation (What's happening close-ups, Step by step pictures, vessel steps).
// The scenes are drawn as shapes on a 2D canvas. This file takes each finished frame (before any words are written on it) and,
// on the graphics card, gives every shape a rounded body, lights it from the top left with wet highlights and light soaking
// through thin edges, lays the real tissue surfaces from /tex on the larger shapes, and lets things cast soft shadows.
//   TissueFX.on                 true when the finish can be used on this device
//   TissueFX.frame(canvas, box) returns a canvas of the same size with the finished picture, or null (draw the plain one).
//                               box = {x, y, w, h}: where the 1000 x 600 picture lies in the canvas; the rest is filled with
//                               a soft, dark continuation of the picture, so a wide window has no empty black sides.
// No WebGL 2, light mode or ?tfx=0: the plain drawing is shown, as before.
(() => {
  if (window.TissueFX) return;
  const here = document.currentScript && document.currentScript.src || location.href, TEX = new URL('tex/', here).href;
  const force = /[?&]tfx=1/.test(location.search), off = /[?&]tfx=0/.test(location.search) || (!force && (() => { try { return sessionStorage.getItem('anat.tfx.slow') === '1'; } catch (e) { return false; } })());
  let gl = null, cv = null, P = {}, src = null, FB = [], dead = off, W = 0, H = 0, quad = null, mask = null, ready = 0;
  const VS = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
  // 1. how deep inside its own shape each point lies: the share of points around it, at five distances, that have its color
  const F_H = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D s;uniform vec2 px;uniform float k;
float same(vec3 a,vec3 b){vec3 d=a-b;float l=dot(d,vec3(.33));vec3 c=d-l;return exp(-(dot(c,c)*70.+l*l*16.));}
void main(){vec3 c=textureLod(s,v,1.).rgb;float r[6]=float[6](3.,8.,18.,36.,66.,115.);float h=0.,big=0.;
for(int i=0;i<6;i++){float q=0.;for(int j=0;j<10;j++){float a=float(j)*.628318+float(i)*.37;vec2 u=v+vec2(cos(a),sin(a))*r[i]*k*px;q+=same(c,textureLod(s,clamp(u,vec2(.001),vec2(.999)),min(float(i),4.)).rgb);}q*=.1;h+=q*(i==0?.5:i==1?.9:i==2?1.2:i==3?1.4:i==4?1.7:1.9);if(i==3)big=q;}
o=vec4(h/7.6,big,0.,1.);}`;
  const F_B = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D s;uniform vec2 d;
void main(){vec4 a=texture(s,v)*.2;float w[4]=float[4](.18,.12,.07,.03);for(int i=0;i<4;i++){vec2 e=d*float(i+1);a+=(texture(s,v+e)+texture(s,v-e))*w[i];}o=a;}`;
  // 3. light
  const F_L = `#version 300 es
precision highp float;precision highp sampler2DArray;in vec2 v;out vec4 o;uniform sampler2D s,h,am;uniform sampler2DArray tn,tc;uniform float ma;uniform vec2 px,hp;uniform float k,tx,t;uniform vec4 box;
vec3 lin(vec3 c){return c*c;}
vec4 T(sampler2DArray a,vec2 u,float l){return texture(a,vec3(u,l));}
void main(){vec2 u=(v-box.xy)/box.zw;float outx=max(max(-u.x,u.x-1.),max(-u.y,u.y-1.));
if(outx>0.){vec2 m=abs(mod(u+1.,2.)-1.);m=1.-abs(1.-mod(abs(u),2.));vec3 c=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.4;c+=textureLod(s,box.xy+clamp(m+vec2(cos(a),sin(a))*.012*float(i+1)*.6,0.002,.998)*box.zw,5.).rgb;}c/=12.;o=vec4(c*mix(.55,.22,smoothstep(0.,.5,outx)),1.);return;}
vec3 c0=texture(s,v).rgb;vec4 H=texture(h,v);
float hx=texture(h,v+vec2(hp.x,0.)).r-texture(h,v-vec2(hp.x,0.)).r,hy=texture(h,v+vec2(0.,hp.y)).r-texture(h,v-vec2(0.,hp.y)).r;
float mx=max(c0.r,max(c0.g,c0.b)),mn=min(c0.r,min(c0.g,c0.b)),sat=mx>0.?(mx-mn)/mx:0.;
// how much this point is matter (dark empty background stays as it is)
float mat=smoothstep(.13,.34,mx);
float big=smoothstep(.45,.9,H.g)*mat;
// which surface: pink and red are flesh, cream is bone, fat or fiber, blue and violet are smooth
float red=smoothstep(.10,.26,c0.r-c0.g),cream=smoothstep(.45,.75,c0.g)*(1.-smoothstep(.1,.3,c0.r-c0.g))*step(c0.b,c0.r),cool=smoothstep(.0,.12,c0.b-c0.r);
vec2 q=(u*vec2(1000.,600.))/230.;
float A=red>.5?(mx<.5?0.:1.):cream>.5?2.:3.;
vec4 n1=T(tn,q,A),n2=T(tn,q*2.7+.37,A);vec3 tcv=T(tc,q,A).rgb*2.;
vec2 tb=((n1.rg-.5)*1.5+(n2.rg-.5)*1.)*mix(.25,1.,big)*mat*tx*mix(.55,1.,step(.5,mx))*(1.-.55*cool);
vec3 N=normalize(vec3(-hx*7.*mat-tb.x,-hy*7.*mat-tb.y,1.));
vec3 L=normalize(vec3(-.45,.62,.72)),V=vec3(0.,0.,1.),Hf=normalize(L+V);
float nl=dot(N,L),wrap=clamp((nl+.45)/1.45,0.,1.);
// drawing colors are purer than flesh is: pull the strongest ones towards the tones of real tissue
float ly=dot(c0,vec3(.3,.55,.15));vec3 nat=mix(c0,vec3(ly),.16*smoothstep(.45,.9,sat));nat=mix(nat,nat*vec3(.98,.80,.80)+vec3(.03,.0,.01),cool*.0);nat=mix(nat,mix(vec3(ly),c0,.62)*vec3(1.06,.93,1.0),cool*step(.5,sat)*.8);
vec3 c=lin(nat);c*=mix(vec3(1.),pow(tcv,vec3(1.6)),big*tx);
// second color of the tissue: small vessels, fascia
c=mix(c,c*vec3(.72,.42,.42),n1.b*big*red*.7*tx);
float ao=mix(1.,smoothstep(.15,.75,H.r),.42*mat);
vec3 warm=vec3(1.12,1.04,.96),sss=vec3(1.,.42,.34);
vec3 lit=c*(warm*wrap*1.28+vec3(.20,.22,.27)*(.6+.4*N.y))*ao;
lit+=c*sss*pow(clamp(1.-N.z,0.,1.),1.3)*.9*red*mat*(.35+.65*wrap);
// a wet film: one tight highlight, one broad sheen, brighter at glancing edges
float sp=pow(max(dot(N,Hf),0.),70.)*.55+pow(max(dot(N,Hf),0.),14.)*.10;float fr=pow(1.-max(N.z,0.),3.);
lit+=vec3(1.,.97,.93)*(sp*(.35+.65*smoothstep(.2,.6,H.r))+fr*.10*max(0.,N.y+.3))*mat*(1.-.55*cream);
// soft shadow thrown on what lies behind, down and to the right
float hs=0.;for(int i=1;i<=5;i++){float f=float(i);hs+=max(0.,texture(s,v+vec2(-1.1,1.5)*f*2.6*k*px).r-mx-.12);}
lit*=1.-clamp(hs*.13,0.,.38);
vec3 g=mix(c0*c0,lit,max(mat,.0));g*=1.-clamp(hs*.10,0.,.3)*(1.-mat);
g=g*(1.+.06)/(1.+g*.10);g=sqrt(max(g,0.));
// lens: the edges fall off a little, very fine grain
vec2 e=u-.5;g*=1.-dot(e,e)*.42;g+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;
if(ma>0.){float a=smoothstep(.35,.95,texture(am,v).a);vec3 p=c0*(1.-dot(e,e)*.42)*1.04;g=mix(g,p,a*.94);}
o=vec4(g,1.);}`;
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return {p, u}; };
  // four surfaces, each a slope picture and a color picture: dark red (cut muscle), flesh, bone and fiber, smooth membrane
  const KIND = ['clot', 'organ', 'bone', 'vessel'];
  function layers(kind, unit) {
    const t = gl.createTexture(), S = 256; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    const g = new Uint8Array(S * S * 4 * 4).fill(128); for (let i = 3; i < g.length; i += 4) g[i] = 255; if (kind === 'n') for (let i = 2; i < g.length; i += 4) g[i] = 0;
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, S, S, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, g); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, a, b);
    KIND.forEach((n, i) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.drawImage(im, 0, 0, S, S); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); ready++; } catch (e) {} }; im.src = TEX + n + '_' + kind + '.webp'; });
  }
  const tex = (w, h, mip) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; };
  function start() {
    if (gl || dead) return !!gl;
    try {
      cv = document.createElement('canvas'); gl = cv.getContext('webgl2', {alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
      if (!gl) { dead = true; return false; }
      { const x = gl.getExtension('WEBGL_debug_renderer_info'), n = x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; if (!force && /swiftshader|llvmpipe|software|basic render/i.test(n)) { dead = true; gl = null; return false; } }   // no graphics card
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; dead = true; });
      P = {h: prog(VS, F_H), b: prog(VS, F_B), l: prog(VS, F_L)};
      quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      layers('n', 2); layers('c', 3); src = tex(0, 0, true); mask = tex(2, 2);
      return true;
    } catch (e) { console.warn('tissuefx', e.message || e); dead = true; gl = null; return false; }
  }
  function room(w, h) {
    if (w === W && h === H) return; W = w; H = h; cv.width = w; cv.height = h;
    for (const f of FB) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); }
    const a = Math.max(1, w >> 1), b = Math.max(1, h >> 1);
    FB = [0, 1].map(() => { const t = tex(a, b), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return {t, f, w: a, h: b}; });
  }
  const use = (p, f) => { gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, f ? f.f : null); gl.viewport(0, 0, f ? f.w : W, f ? f.h : H); };
  const bind = (t, u, loc) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, u); };
  const run = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  function frame(c, box, art) {
    if (dead || (!gl && !start())) return null;
    try {
      room(c.width, c.height); const k = box.w / 1000, n = [box.x / W, 1 - (box.y + box.h) / H, box.w / W, box.h / H];
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      use(P.h, FB[0]); bind(src, 0, P.h.u.s); gl.uniform2f(P.h.u.px, 1 / W, 1 / H); gl.uniform1f(P.h.u.k, k); run();
      use(P.b, FB[1]); bind(FB[0].t, 1, P.b.u.s); gl.uniform2f(P.b.u.d, k * 1.5 / W, 0); run();
      use(P.b, FB[0]); bind(FB[1].t, 1, P.b.u.s); gl.uniform2f(P.b.u.d, 0, k * 1.5 / H); run();
      use(P.l, null); bind(src, 0, P.l.u.s); bind(FB[0].t, 1, P.l.u.h); gl.uniform1i(P.l.u.tn, 2); gl.uniform1i(P.l.u.tc, 3);
      gl.uniform2f(P.l.u.px, 1 / W, 1 / H); gl.uniform2f(P.l.u.hp, 2.2 * k / W, 2.2 * k / H); gl.uniform1f(P.l.u.k, k); gl.uniform1f(P.l.u.tx, 1); gl.uniform1f(P.l.u.t, performance.now() % 997); gl.uniform4f(P.l.u.box, ...n); gl.uniform1f(P.l.u.ma, art ? 1 : 0);
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, mask); if (art) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art); gl.uniform1i(P.l.u.am, 4); run(); pace();
      return cv;
    } catch (e) { console.warn('tissuefx', e); dead = true; return null; }
  }
  // a device that cannot keep up gets the plain drawing back: under about 18 pictures a second over 40 pictures in a row
  let last = 0, slow = 0, seen = 0;
  function pace() { const n = performance.now(), d = n - last; last = n; if (force || d > 400 || document.hidden) return; if (++seen < 12) return; slow = d > 55 ? slow + 1 : Math.max(0, slow - 2); if (slow > 40) { dead = true; try { sessionStorage.setItem('anat.tfx.slow', '1'); } catch (e) {} } }
  window.TissueFX = {frame, get on() { return !dead && !(window.__lite && window.__lite.on) && (!!gl || start()); }, get loaded() { return ready; }, stop() { dead = true; }};
})();
