// Brain simulator: wet, layered tissue on every cut face (loaded after deepcut.js, before stage3d.js).
// The cut faces used to be flat color with faint grain. Here each face gets the look of fresh tissue under a surgical
// light: white matter with fiber streaks and tiny cut vessels, cortex with a darker inner band, the branching white
// tree of the cerebellum, dark layered clot, straw-colored swelling. Colors still come from SECCOL and the lesion's own
// color, so shift, compression and stroke colors are unchanged. "Simple" look (animlook.js) keeps the flat faces.
(() => {
  'use strict';
  if (typeof SEC === 'undefined' || typeof secPlane !== 'function' || typeof THREE === 'undefined') return;
  const on = {value: 1}, set = () => { on.value = window.AnimLook && !window.AnimLook.real() ? 0 : 1; };
  set(); if (window.AnimLook) window.AnimLook.on(set);
  const COMMON = `
uniform float realK;uniform vec3 nrm;
float h1(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn1(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn1(p)*.55+vn1(p*2.1+3.7)*.28+vn1(p*4.3+9.1)*.17;}
/* fiber streaks that fan out from the deep white matter toward the cortex */
float fib(vec3 p,vec3 c,float f){vec3 d=p-c;float r=length(d);d/=max(r,.001);return vn1(d*f+vec3(r*.25))*.6+vn1(d*f*2.3+vec3(r*.4,4.,1.))*.4;}
/* cut ends of small vessels: a few dark red points per square centimeter */
vec2 dots(vec3 p,float s){vec3 q=p*s,i=floor(q);float a=0.,b=0.;for(int x=-1;x<=0;x++)for(int y=-1;y<=0;y++)for(int z=-1;z<=0;z++){vec3 k=i+vec3(x,y,z)+vec3(.5);vec3 g=k+vec3(h1(k),h1(k+7.),h1(k+13.))*.7;if(h1(k+21.)>.42)continue;float d=length(q-g);a=max(a,1.-smoothstep(.05,.09,d));b=max(b,1.-smoothstep(.09,.2,d));}return vec2(a,b);}
/* light on a wet, slightly uneven surface: g = height gradient */
vec3 wet(vec3 c,vec3 p,vec3 g,float gloss){vec3 n=normalize(nrm-(g-nrm*dot(g,nrm)));vec3 v=normalize(cameraPosition-p);if(dot(nrm,v)<0.)n=-n;vec3 l=normalize(v+vec3(.35,.75,.25)),k=normalize(l+v);float df=.8+.24*max(dot(n,l),0.);float sp=pow(max(dot(n,k),0.),70.)*gloss+pow(max(dot(n,k),0.),14.)*gloss*.12;return c*df+vec3(1.,.93,.92)*sp;}
#define GRAD(F,p,e) (vec3(F(p+vec3(e,0,0))-F(p-vec3(e,0,0)),F(p+vec3(0,e,0))-F(p-vec3(0,e,0)),F(p+vec3(0,0,e))-F(p-vec3(0,0,e)))/(2.*e))
uniform sampler2D vol;uniform float volOn;uniform float imgK;uniform vec3 gLev;uniform sampler2D dspT;uniform float dspOn;
/* the mass effect (DF in index.html) sampled on a 16 x 20 x 20 grid, 20 tiles of 16 x 20 side by side; 0.5 = no movement, 5 cm across the byte */
vec3 dsp(vec3 p){vec3 q=clamp((p-vec3(-7.4,-11.6,-10.))/vec3(.98667,.93684,.98947),vec3(0.),vec3(15.,19.,18.999));float z=floor(q.z),fz=q.z-z;vec2 a=vec2(z*16.+q.x+.5,q.y+.5)/vec2(320.,20.),b=vec2((z+1.)*16.+q.x+.5,q.y+.5)/vec2(320.,20.);return (mix(texture2D(dspT,a).rgb,texture2D(dspT,b).rgb,fz)-.5)*5.;}
/* the scan: 1 mm voxels in a tiled picture, slices from back to front; 0 = fluid, about .63 = white matter, 1 = gray matter */
float volAt(vec3 p){vec3 r=(p-vec3(-7.4,-11.6,-10.))*10.-.5;if(any(lessThan(r,vec3(-1.)))||any(greaterThan(r,vec3(148.,178.,188.))))return 0.; /* beyond the scan: outside, not the repeated last voxel */ vec3 q=clamp(r,vec3(0.),vec3(146.999,176.999,186.999));float z0=floor(q.z),fz=q.z-z0,z1=min(z0+1.,186.999);
 vec2 a=vec2(mod(z0,16.),floor(z0/16.))*vec2(150.,180.)+q.xy+.5,b=vec2(mod(z1,16.),floor(z1/16.))*vec2(150.,180.)+q.xy+.5;
 return mix(texture2D(vol,a/vec2(2400.,2160.)).r,texture2D(vol,b/vec2(2400.,2160.)).r,fz)*1.159;}
float hs(vec3 p){return fb(p*3.2);}
float hc(vec3 p){return fb(p*1.7+vec3(2.*vn1(p*1.1)));}
`;
  // kd: 0 cortex, 1 white matter, 2 cerebellar cortex, 3 cerebellar white matter, 4 brainstem, 5 deep gray, 6 CSF, 7 clot, 8 swelling, 9 other lesion
  const FRAG = `uniform vec3 col;uniform float grain;uniform float kd;uniform vec3 gm;uniform vec3 wm;varying vec3 vW;` + COMMON + `
/* the real inside: gray matter, white matter and fluid of the scan at this very point, sampled where the tissue was before the mass effect moved it */
vec3 scanCol(vec3 p,float hole,out float fl,out vec3 g){vec3 ps=p;if(dspOn>.5){ps=p-dsp(p);ps=p-dsp(ps);}
 float v=volAt(ps),t=smoothstep(.70,.92,v);fl=1.-smoothstep(.16,.34,v);if(hole>.5)fl=1.;
 vec3 c=mix(vec3(.90,.72,.75),vec3(.63,.39,.45),t); /* pink-white matter, pink-gray cortex, as a fresh slice under the lamp */ float f=fib(p,vec3(sign(p.x)*.9,.3,-.2),17.);c*=mix(.86+.26*f,.93+.14*fb(p*5.),t);
 vec2 d=dots(p,2.2);c=mix(c,c*vec3(.86,.58,.62),d.y*.35*(1.-t));c=mix(c,vec3(.45,.04,.08),d.x*.7);
 vec3 csf=hole>.5?vec3(.09,.06,.08)+vec3(.03,.05,.08)*fb(p*3.):vec3(.19,.07,.09)+vec3(.06,.03,.03)*fb(p*4.); /* a ventricle is a dark hole; a sulcus a dark wet cleft with the pia in it */ c=mix(c,csf,fl);
 g=GRAD(volAt,ps,.08)*.04*(1.-fl*.5)+GRAD(hs,p,.05)*.02;return c;}
float scanGray(vec3 p,float hole){vec3 ps=p;if(dspOn>.5){ps=p-dsp(p);ps=p-dsp(ps);}float v=volAt(ps),t=smoothstep(.70,.92,v),fl=1.-smoothstep(.16,.34,v);if(hole>.5)fl=1.;return mix(mix(gLev.y,gLev.z,t),gLev.x,fl);}
void main(){vec3 p=vW,c=col;if(realK<.5){gl_FragColor=vec4(c*(1.-grain+grain*2.*fb(p*4.)),1.);return;}
 if(volOn>.5&&kd<6.5){float fl;vec3 g;if(imgK>.5){float gr=scanGray(p,kd>5.5?1.:0.);gl_FragColor=vec4(vec3(gr*(1.-grain+grain*2.*fb(p*4.))),1.);return;}
  c=scanCol(p,kd>5.5?1.:0.,fl,g);gl_FragColor=vec4(wet(c,p,g,mix(.24,.55,fl)),1.);return;}
 if(volOn>.5&&kd>7.5&&kd<8.5){ /* swollen brain: the same tissue, paler, its gray and white less distinct, the clefts pressed shut */ float fl;vec3 g;c=scanCol(p,0.,fl,g);c=mix(c,vec3(.93,.82,.80),.45);c=mix(c,vec3(.80,.70,.70),fl*.6);gl_FragColor=vec4(wet(c,p,g*.5,.42),1.);return;}
 vec3 g=GRAD(hs,p,.05);float gl=.2,bump=.05;
 if(kd<.5){c*=.93+.16*fb(p*5.);c=mix(c,c*vec3(1.08,.9,.92),vn1(p*9.)*.35);vec2 d=dots(p,2.6);c=mix(c,vec3(.42,.05,.09),d.x*.6);gl=.26;}
 else if(kd<1.5){float f=fib(p,vec3(sign(p.x)*.9,.3,-.2),17.);c*=.84+.3*f;c=mix(c,c*vec3(.93,.82,.85),smoothstep(.4,.8,fb(p*1.1))*.6);vec2 d=dots(p,1.9);c=mix(c,c*vec3(.86,.58,.62),d.y*.45);c=mix(c,vec3(.45,.04,.08),d.x*.85);gl=.2;bump=.04;}
 else if(kd<3.5){ /* cerebellum: folia of gray cortex on a white tree that branches outward */
  vec3 q=p-vec3(0.,-4.35,-3.05);vec3 a=abs(nrm);vec2 u=a.x>.6?q.zy:a.y>.6?vec2(q.x,q.z):q.xy;float r=length(u),an=atan(u.y,u.x);an+=.16*sin(r*2.6)+.12*(vn1(p*1.6)-.5);
  float w1=abs(sin(an*6.)),w2=abs(sin(an*13.+.5*sin(r*4.))),w3=abs(sin(an*29.+r*1.5));float t1=1.-smoothstep(.10,.30,w1),t2=(1.-smoothstep(.10,.34,w2))*smoothstep(1.1,1.7,r),t3=(1.-smoothstep(.12,.42,w3))*smoothstep(2.,2.7,r);
  float core=1.-smoothstep(.95,1.45,r+.25*sin(an*7.));float wh=max(core,max(t1,max(t2*.95,t3*.8)));if(kd<2.5)wh*=.12;c=mix(gm,wm,wh);
  float sul=smoothstep(.93,1.,w3)*smoothstep(2.1,2.9,r);c*=1.-.42*sul;c*=.93+.14*fb(p*6.);vec2 d=dots(p,2.4);c=mix(c,vec3(.45,.05,.09),d.x*.6);gl=.24;}
 else if(kd<4.5){float f=vn1(vec3(p.x*2.,p.y*13.,p.z*2.));c*=.92+.13*f;float m=length(vec2(p.x*1.2,p.z+1.7));c=mix(c,gm,(1.-smoothstep(.3,1.1,m))*.35);vec2 d=dots(p,2.6);c=mix(c,vec3(.45,.05,.09),d.x*.6);gl=.22;}
 else if(kd<5.5){c*=.92+.17*fb(p*6.);gl=.22;}
 else if(kd<6.5){c*=.86+.25*fb(p*.9);bump=.015;gl=.5;}
 else if(kd<7.5){float k=hc(p),b=sin(k*24.);c=mix(vec3(.17,.008,.018),vec3(.42,.02,.035),smoothstep(.25,.75,k));c=mix(c,vec3(.27,.01,.025),smoothstep(.2,.9,b)*.55);c=mix(c,vec3(.6,.09,.08),smoothstep(.72,.9,vn1(p*5.))*.3);g=GRAD(hc,p,.05);bump=.1;gl=.75;}
 else if(kd<8.5){float k=fb(p*2.2);c=mix(vec3(.84,.66,.56),vec3(.88,.68,.70),k);c*=.86+.22*fib(p,vec3(sign(p.x)*.9,.3,-.2),17.);bump=.03;gl=.42;}
 else{ /* a tumor, an abscess, a metastasis: gray-tan flesh with bleeding spots and yellow dead patches, tinted by the part's own color */ float k=fb(p*2.6),k2=vn1(p*5.3+3.),k3=vn1(p*9.+7.);vec3 b=mix(vec3(.60,.47,.42),vec3(.76,.62,.52),k);b=mix(b,c,.3);
  b=mix(b,vec3(.36,.07,.08),smoothstep(.62,.78,k2)*.8);b=mix(b,vec3(.82,.72,.42),smoothstep(.66,.80,k3)*.6);vec2 d=dots(p,3.);c=mix(b,vec3(.45,.02,.05),d.x*.8);bump=.09;gl=.4;}
 gl_FragColor=vec4(wet(c,p,g*bump,gl),1.);}`;
  const kind = (rank, hex) => { if (rank === 10) return 0; if (rank === 11) return 1; if (rank === 12) return 2; if (rank === 13) return 3; if (rank === 8) return 4; if (rank === 20) return 5; if (rank === 30) return 6;
    if (rank >= 40 || rank === 6 || rank === 7) { if (hex === SECCOL.edema) return 8; const r = hex >> 16 & 255, g = hex >> 8 & 255, b = hex & 255; return r < 190 && r > 1.7 * Math.max(g, b) ? 7 : 9; } return 5; };
  const nrm = {value: new THREE.Vector3(0, 0, 1)}, gm = {value: new THREE.Color(SECCOL.gm)}, wm = {value: new THREE.Color(SECCOL.wm)};
  // The real inside: a 7 Tesla scan of a human brain (OpenNeuro ds002179, CC0), fitted to this model and packed into brainin.webp by
  // tools/brain/inside.py. Loaded once the page is up, or at the first cut. Until then the faces are painted as before.
  const vol = {value: null}, volOn = {value: 0}, imgK = {value: 0}, gLev = {value: new THREE.Vector3(36, 116, 142).multiplyScalar(1 / 255)};
  const VOLW = 2400, VOLH = 2160;
  // The mass effect: the brain of a case is pushed by DF() (midline shift, swelling, a herniating uncus, a lesion mass). The cut faces sample the scan
  // where the tissue came from, so the ventricles and nuclei on the face move with the model. DF is tabulated on a coarse grid whenever it changes.
  const DSPN = [16, 20, 20], DSPD = [14.8 / 15, 17.8 / 19, 18.8 / 19], DSPA = new Uint8Array(320 * 20 * 4);
  const dspT = {value: new THREE.DataTexture(DSPA, 320, 20, THREE.RGBAFormat, THREE.UnsignedByteType)}, dspOn = {value: 0};
  { const t = dspT.value; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.flipY = false; t.needsUpdate = true; }
  const dspPart = (x, y, z) => (y < -3.0 && Math.abs(x) < 1.8 && z > -2.8 && z < 1.4) ? 1 : (y < -3.3 && z < -1.6) ? 2 : 0;   // brainstem, cerebellum, cerebrum
  function dspFill() { let any = false;
    for (let k = 0; k < 20; k++) for (let j = 0; j < 20; j++) for (let i = 0; i < 16; i++) { const x = -7.4 + i * DSPD[0], y = -11.6 + j * DSPD[1], z = -10 + k * DSPD[2]; const d = DF(x, y, z, dspPart(x, y, z), x < 0 ? -1 : 1), o = ((k * 16 + i) + j * 320) * 4;
      for (let c = 0; c < 3; c++) { const v = Math.round(127.5 + d[c] * 51); DSPA[o + c] = v < 0 ? 0 : v > 255 ? 255 : v; if (Math.abs(d[c]) > 5e-3) any = true; } DSPA[o + 3] = 255; }
    dspT.value.needsUpdate = true; dspOn.value = any ? 1 : 0; }
  const DSPP = [[2, 0, 0], [-2, 0, 0], [1.5, -4.2, 1.4], [-1.5, -4.2, 1.4], [0, -7, -3], [2.5, 1, -3], [0, -4.5, -0.5]]; let dspSig = '', dspT0 = 0;
  function dspCheck(now) { if (now - dspT0 < 150 || typeof DF !== 'function') return; dspT0 = now; let sig = '';
    for (const q of DSPP) { const d = DF(q[0], q[1], q[2], dspPart(q[0], q[1], q[2]), q[0] < 0 ? -1 : 1); sig += (d[0] * 50 | 0) + ',' + (d[1] * 50 | 0) + ',' + (d[2] * 50 | 0) + ';'; }
    if (typeof LM !== 'undefined' && LM.length && !LMOFF) for (const L of LM) sig += L.x.toFixed(1) + L.y.toFixed(1) + L.z.toFixed(1) + (+L.r).toFixed(2) + (+L.k).toFixed(2) + (L.lim == null ? '' : (+L.lim).toFixed(2)) + '|';
    if (sig !== dspSig) { dspSig = sig; dspFill(); } } let volReq = false;
  function loadVol() { if (volReq || !window.createImageBitmap || !window.fetch) return; volReq = true;
    fetch('brainin.webp?v=3').then(r => { if (!r.ok) throw r.status; return r.blob(); }).then(b => createImageBitmap(b, {premultiplyAlpha: 'none', colorSpaceConversion: 'none'})).then(bm => {
      const cv = document.createElement('canvas'); cv.width = VOLW; cv.height = VOLH; const cx = cv.getContext('2d', {willReadFrequently: true}); cx.drawImage(bm, 0, 0); if (bm.close) bm.close();
      const d = cx.getImageData(0, 0, VOLW, VOLH).data, a = new Uint8Array(VOLW * VOLH); for (let i = 0, j = 0; i < a.length; i++, j += 4) a[i] = d[j];
      const t = new THREE.DataTexture(a, VOLW, VOLH, THREE.LuminanceFormat, THREE.UnsignedByteType); t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.flipY = false; t.needsUpdate = true;
      vol.value = t; volOn.value = /[?&]inside=0/.test(location.search) ? 0 : 1; }).catch(e => { console.warn('brain inside', e); }); }
  setTimeout(loadVol, 2500);
  // the faces in CT, DWI or FLAIR gray (imgOn in the page): the scan's gray and white matter take the gray levels of IMGT
  if (typeof imgOn === 'function' && typeof imgOff === 'function' && typeof IMGT !== 'undefined') { const _on = imgOn, _off = imgOff;
    imgOn = function () { const r = _on.apply(this, arguments); try { const k = typeof imgIdx === 'function' ? imgIdx() : 0; gLev.value.set(IMGT.csf[k], IMGT.wm[k], IMGT.gm[k]).multiplyScalar(1 / 255); imgK.value = 1; } catch (e) {} return r; };
    imgOff = function () { imgK.value = 0; return _off.apply(this, arguments); }; }
  const _sp = secPlane;
  secPlane = function (rank, hex, grain, mode) {
    const p = _sp(rank, hex, grain, mode), m = p.material; if (mode === 'mask') return p;
    if (!m.uniforms.kd) { Object.assign(m.uniforms, {kd: {value: 0}, realK: on, nrm, gm, wm, vol, volOn, imgK, gLev, dspT, dspOn}); m.fragmentShader = FRAG; m.needsUpdate = true; }
    m.uniforms.kd.value = kind(rank, hex); return p;
  };
  for (const [r, p] of SEC.planes) if (p.userData.mode !== 'mask' && p.material.uniforms) secPlane(r, p.material.uniforms.col.value.getHex(), p.material.uniforms.grain.value, p.userData.mode);
  // the painted deep nuclei and ventricles (deepcut.js) get the same light and fine structure
  if (window.DEEPCUT) for (const o of [window.DEEPCUT.m1, window.DEEPCUT.m2]) { if (!o) continue; const m = o.material;
    Object.assign(m.uniforms, {realK: on, nrm}); m.vertexShader = m.vertexShader.replace('void main(){', 'varying vec3 vWc;void main(){vWc=(modelMatrix*vec4(position,1.0)).xyz;');
    m.fragmentShader = 'varying vec3 vWc;' + COMMON + m.fragmentShader.replace(/\}\s*$/, 'if(realK>.5){vec3 p=vWc,k=gl_FragColor.rgb;float fl=step(k.r,k.b*.95);vec3 g=GRAD(hs,p,.05);if(fl<.5){k*=.9+.13*fib(p,vec3(0.,-1.2,0.),19.)+.08*fb(p*7.);vec2 d=dots(p,2.2);k=mix(k,vec3(.45,.05,.09),d.x*.7);}else k*=.86+.25*fb(p);gl_FragColor.rgb=wet(k,p,g*(fl>.5?.015:.045),fl>.5?.5:.2);}}'); m.needsUpdate = true; }
  (function sync(now) { nrm.value.copy(clipPlane.normal).negate(); if (SEC.on && !volReq) loadVol(); if (SEC.on && volOn.value > 0) dspCheck(now || performance.now());
    requestAnimationFrame(sync); })();
  if (typeof SECHM !== 'undefined' && SECHM.uniforms && !SECHM.uniforms.kd) { Object.assign(SECHM.uniforms, {kd: {value: 1}, realK: on, nrm, gm, wm, vol, volOn, imgK, gLev, dspT, dspOn}); SECHM.fragmentShader = FRAG; SECHM.needsUpdate = true; }
  // The stroke colors (the core and the penumbra, painted on the brain's points) are laid on the cut as a blurred overlay
  // (SECI, index.html seciTex). Its voxels are filled outward from the brain's points without a stop, so where the model
  // bulges past the scan and its cut face is painted as dark fluid, the overlay ran off the brain as a band (an amber band
  // leaving the frontal pole in an axial slice of an ACA stroke, while the step played). With the scan on the faces the
  // overlay keeps to the scan's tissue: nothing on the outside, nothing in a ventricle.
  if (typeof SECI !== 'undefined' && SECI.mesh && SECI.mesh.material && !SECI.mesh.material.uniforms.volOn) { const m = SECI.mesh.material; Object.assign(m.uniforms, {vol, volOn, dspT, dspOn});
    m.vertexShader = 'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
    m.fragmentShader = COMMON + 'uniform sampler2D map;varying vec2 vU;varying vec3 vW;void main(){vec4 c=texture2D(map,vU);if(c.a<0.03)discard;if(volOn>.5){vec3 ps=vW;if(dspOn>.5){ps=vW-dsp(vW);ps=vW-dsp(ps);}c.a*=smoothstep(.08,.24,volAt(ps));if(c.a<0.03)discard;}gl_FragColor=c;}'; m.needsUpdate = true; }
  // a cut exactly in the midline had no painted faces (flat pink). Move it 4 mm to the side, where gray and white matter,
  // the ventricle and the brainstem are all cut and painted.
  { const _ac = applyCut; applyCut = function () { const el = document.getElementById('cutv'); if (on.value && !(volOn.value > 0) && CUT === 'sag' && el) { const x = +el.value * 7; if (Math.abs(x) < .64) el.value = (x < 0 ? -.66 : .66) / 7; } return _ac(); }; }
  // Behind the faces: a dark sheet over the whole outline of the cut, so the gaps between the parts (the fissure between the
  // hemispheres, the cisterns around the brainstem) read as empty CSF space and never show the inside of the model behind.
  const BK = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({color: 0x0a0e13 /* the scene background: a brown-black block read as a solid part */, side: THREE.DoubleSide, depthWrite: false /* with depth it hid the cut face of an epidural clot lying in a dent of the brain */}));
  BK.renderOrder = 1002; BK.layers.set(SECL); BK.frustumCulled = false; BK.userData.sec = 1; BK.visible = false; SECG.add(BK);
  let bkKey = '', bkT = 0;
  function backing() {
    const n = clipPlane.normal, d0 = -clipPlane.constant, key = n.toArray().map(x => x.toFixed(3)).join() + d0.toFixed(2) + '|' + ['shift', 'T', 'edh', 'uncal', 'central', 'tonsil', 'upward', 'bulge'].map(a => (+ME[a] || 0).toFixed(2)).join() + (SC ? SC.pid || SC.x7 || '' : '');
    const now = performance.now(); if (key === bkKey || now - bkT < 150) return; bkKey = key; bkT = now;
    const u = Math.abs(n.x) < .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0); u.addScaledVector(n, -n.dot(u)).normalize(); const w = new THREE.Vector3().crossVectors(n, u), v = new THREE.Vector3(), pts = [];
    const ms = [SIM[0].mesh, SIM[1].mesh, SIM[2].mesh, SIM[3].mesh].filter(m => m.visible && secVisUp(m)); for (const P of [PM.sdhL, PM.sdhR]) if (P.visible) ms.push(P);
    for (const m of ms) { const a = m.geometry.attributes.position; m.updateMatrixWorld(); for (let i = 0; i < a.count; i += 2) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); const dd = v.dot(n) - d0; if (dd > -.3 && dd < .3) pts.push([v.dot(u), v.dot(w)]); } }
    const g = BK.geometry; if (pts.length < 8) { g.setDrawRange(0, 0); return; }
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
    for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    const h = lo.slice(0, -1).concat(hi.slice(0, -1)); let cx = 0, cy = 0; for (const p of h) { cx += p[0]; cy += p[1]; } cx /= h.length; cy /= h.length;
    const o = n.clone().multiplyScalar(d0 + .09) /* behind every face: clot faces sit up to .05 back */, pos = [], P = (x, y) => { const q = o.clone().addScaledVector(u, x).addScaledVector(w, y); pos.push(q.x, q.y, q.z); };
    for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; P(cx, cy); P(a[0], a[1]); P(b[0], b[1]); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setDrawRange(0, pos.length / 3);
  }
  // Seen straight on (a slice step) the sheet steps back and then goes: every gap then shows the brain surface that lies
  // behind it (the underside of the frontal lobes on a low slice, the rim where the brain bulges past the cut). Right behind
  // the cut it blacked those out as straight-edged wedges and blocks. Seen from the side it has to stay, close to the cut:
  // further back it would cover the outer surface beyond the far edge.
  const bkV = new THREE.Vector3(), BKS = {d: 2.5, k: 0};
  (function bl() { let a = SEC.on && secActive() && on.value > 0; if (a && (CUT === 'wedge' || (CUT === 'sag' && Math.abs(clipPlane.constant) < .9))) a = false; /* a cut in the midline: the inner side of the other half shows through the gaps, not a black sheet */
    if (a) { try { const f = Math.abs(camera.getWorldDirection(bkV).dot(clipPlane.normal)), t = Math.min(1, Math.max(0, (f - .985) / .013)); BKS.k = t * t * (3 - 2 * t); if (BKS.k > .97) a = false; else { backing(); BK.position.copy(clipPlane.normal).multiplyScalar(BKS.k * BKS.d); } } catch (e) { a = false; } }
    BK.visible = a; requestAnimationFrame(bl); })();
  if (typeof renderSlice === 'function') { const _rs = renderSlice; renderSlice = function () { const a = BK.visible; BK.visible = false; try { return _rs.apply(this, arguments); } finally { BK.visible = a; } }; }
  // The cut face of a subdural clot over the convexity. The clot mesh is only its outer wall, so the face is worked out
  // point by point on the plane: inside the outer wall, in a direction the clot covers, and no deeper than the space the
  // brain has left (the clot's own dent plus the sideways shift). It is painted before the brain faces, which cover the rest.
  const SF = {N: 448, R: 9.2, key: '', t: 0}; SF.data = new Uint8Array(SF.N * SF.N); SF.tex = new THREE.DataTexture(SF.data, SF.N, SF.N, THREE.LuminanceFormat); SF.tex.magFilter = SF.tex.minFilter = THREE.LinearFilter;
  SF.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2 * SF.R, 2 * SF.R), new THREE.ShaderMaterial({uniforms: {map: {value: SF.tex}, realK: on, nrm, col: {value: new THREE.Color(0x5a0a14)}, kd: {value: null}, mixK: {value: 0}},
    vertexShader: 'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'uniform sampler2D map,kd;uniform float mixK;uniform vec3 col;varying vec2 vU;varying vec3 vW;' + COMMON + `
void main(){if(texture2D(map,vU).r<.5)discard;vec3 p=vW,c=col;if(mixK>.5){float q=texture2D(kd,vU).r;if(q>.9){gl_FragColor=vec4(.8,.88,.94,1.);return;}if(q>.6)c=vec3(.62,.54,.34);else if(q>.4)c=vec3(.36,.23,.12);else if(q>.2)c=vec3(.42,.12,.07);}vec3 base=c;if(realK<.5){gl_FragColor=vec4(c,1.);return;}
 float k=hc(p),b=sin(k*24.);vec3 lo=base*.42,hi=base*1.05+vec3(.06,0.,0.);c=mix(lo,hi,smoothstep(.25,.75,k));c=mix(c,base*.66,smoothstep(.2,.9,b)*.55);c=mix(c,hi*1.35+vec3(.06,.03,.02),smoothstep(.72,.9,vn1(p*5.))*.3);
 gl_FragColor=vec4(wet(c,p,GRAD(hc,p,.05)*.1,.75),1.);}`, side: THREE.DoubleSide, depthTest: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8}));
  SF.mesh.renderOrder = 1008; SF.mesh.layers.set(SECL); SF.mesh.frustumCulled = false; SF.mesh.userData.sec = 1; SF.mesh.visible = false; SECG.add(SF.mesh);
  function sdhFace() {
    const Ps = [PM.sdhL, PM.sdhR].filter(m => m.visible && secVisUp(m) && m.geometry.userData.sdh), P = Ps[0]; if (!P) return false; const two = Ps[1] && Ps[1].geometry.userData.sdh;   // old blood on both sides: each half of the plane reads its own clot
    const U1 = P.geometry.userData.sdh, n = clipPlane.normal, d0 = -clipPlane.constant, T = ME.T > .02 ? ME.T : U1.T || 0; if (!(T > .02)) return false; let U = U1, sd = U1.S === 'L' ? 1 : -1;
    const key = P.geometry.uuid + n.toArray().map(x => x.toFixed(3)).join() + d0.toFixed(3) + '|' + T.toFixed(3) + '|' + (+ME.shift || 0).toFixed(3) + '|' + (+ME.uncal || 0).toFixed(2) + (+ME.central || 0).toFixed(2);
    const now = performance.now(); if (key === SF.key) return true; if (now - SF.t < 120) return SF.mesh.visible; SF.key = key; SF.t = now;
    const q = new THREE.Quaternion().setFromUnitVectors(SECZ, n), c0 = n.clone().multiplyScalar(d0 + .003), ax = new THREE.Vector3(1, 0, 0).applyQuaternion(q), ay = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
    SF.mesh.quaternion.copy(q); SF.mesh.position.copy(c0); SF.mesh.updateMatrixWorld(); SF.mesh.material.uniforms.col.value.copy(P.material.color); SF.aoc = !!U.aoc; if (SF.aoc) SF.mesh.material.uniforms.col.value.setHex(0x5a0a14);   // old blood in front, fresh blood settled at the back
    const N = SF.N, R = SF.R, D = SF.data, C = SDHC, dn = window.BLEED && BLEED.dentT && !two ? BLEED.dentT(T, ME.shift) : T * .85; let any = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = -R + (i + .5) / N * 2 * R, b = -R + (j + .5) / N * 2 * R, x = c0.x + ax.x * a + ay.x * b, y = c0.y + ax.y * a + ay.y * b, z = c0.z + ax.z * a + ay.z * b; let v = 0;
      if (two) { U = (x > 0) === (U1.S === 'L') ? U1 : two; sd = x > 0 ? 1 : -1; }
      if (U.falx && y > 1.2 && x * sd > -.3 && x * sd < .7 && Math.hypot(x - C[0], y - C[1], z - C[2]) < U.env(x || .01 * sd, y, z) - .1) { v = 255; any++; }   // pus in the gap between the halves; the brain faces cover the rest
      else if (x * sd > .1) { const dx = x - C[0], dy = y - C[1], dz = z - C[2], r = Math.hypot(dx, dy, dz) || 1, wd = U.wdir(x, y, z), ro = U.env(x, y, z) + .05 + (U.out || 0) * wd * T;
        if (r <= ro && r > ro - 4) { if (wd > U.thr) { const ex = dx / r, ey = dy / r, ez = dz / r, df = DF(C[0] + ex * ro, C[1] + ey * ro, C[2] + ez * ro, 0, sd), vac = wd * dn + Math.max(0, -(df[0] * ex + df[1] * ey + df[2] * ez)); if (r > ro - vac - .5 - 1.6 * Math.min(1, wd * 4)) { v = 255; any++; if (SF.aoc) SF.kind[j * N + i] = z + .35 * Math.sin(x * 2.1 + y) > -.3 ? 127 : 0; } } } }
      D[j * N + i] = v; }
    SF.tex.needsUpdate = true; if (SF.aoc) SF.ktex.needsUpdate = true; return any > 0;
  }
  // An epidural clot is a lens with a known formula: the same point-by-point painting, measured from the middle of the skull.
  function edhFace() {
    if (typeof EDHM === 'undefined' || !EDHM.visible || !secVisUp(EDHM)) return false; const U = EDHM.geometry.userData.lens; if (!U) return false;
    const n = clipPlane.normal, d0 = -clipPlane.constant, key = 'e' + EDHM.geometry.uuid + n.toArray().map(x => x.toFixed(3)).join() + d0.toFixed(3);
    const now = performance.now(); if (key === SF.key) return true; if (now - SF.t < 120) return SF.mesh.visible; SF.key = key; SF.t = now;
    const q = new THREE.Quaternion().setFromUnitVectors(SECZ, n), c0 = n.clone().multiplyScalar(d0 + .003), ax = new THREE.Vector3(1, 0, 0).applyQuaternion(q), ay = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
    SF.mesh.quaternion.copy(q); SF.mesh.position.copy(c0); SF.mesh.updateMatrixWorld(); SF.mesh.material.uniforms.col.value.copy(EDHM.material.color);
    const N = SF.N, R = SF.R, D = SF.data, d = new THREE.Vector3(), cm = Math.cos(Math.min(3, U.A0)); let any = 0; const G = 64, oc = new Map();   // outer wall radius, cached by coarse direction
    const outerR = () => { const k = Math.round(d.x * G) + ',' + Math.round(d.y * G) + ',' + Math.round(d.z * G); let r = oc.get(k); if (r == null) { r = U.outer(d).distanceTo(SKC); oc.set(k, r); } return r; };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = -R + (i + .5) / N * 2 * R, b = -R + (j + .5) / N * 2 * R; d.set(c0.x + ax.x * a + ay.x * b - SKC.x, c0.y + ax.y * a + ay.y * b - SKC.y, c0.z + ax.z * a + ay.z * b - SKC.z); let v = 0;
      const r = d.length() || 1; d.multiplyScalar(1 / r); const cs = d.dot(U.C); if (cs > cm && r > 2) { const an = Math.acos(Math.min(1, cs)) / U.A0; if (an < 1) { const ro = outerR(); if (r <= ro + (U.w ? U.th * .08 : 0) && r >= ro - (U.w ? (w => w ? w * U.th * .95 + .6 * Math.min(1, w * 3) : -1)(U.w(d.x, d.y, d.z)) : U.prof(an)) - .04) { v = 255; any++; } } }
      D[j * N + i] = v; }
    SF.tex.needsUpdate = true; return any > 0;
  }
  // Several clots and air pockets at once (mixlab.js): every collection says which points it holds; a second small map holds fresh, old or air.
  SF.kind = new Uint8Array(SF.N * SF.N); SF.ktex = new THREE.DataTexture(SF.kind, SF.N, SF.N, THREE.LuminanceFormat); SF.ktex.magFilter = SF.ktex.minFilter = THREE.NearestFilter; SF.mesh.material.uniforms.kd.value = SF.ktex;
  function mixFace() {
    if (!window.MIX || !MIX.isMix(SC)) return false; const L = MIX.solids(SC); if (!L.length) return false;
    const n = clipPlane.normal, d0 = -clipPlane.constant, key = 'm' + SC._mixk + L.map(o => o.q.T.toFixed(3)).join() + n.toArray().map(x => x.toFixed(3)).join() + d0.toFixed(3);
    const now = performance.now(); if (key === SF.key) return SF.any > 0; if (now - SF.t < 160) return SF.mesh.visible; SF.key = key; SF.t = now;
    const q = new THREE.Quaternion().setFromUnitVectors(SECZ, n), c0 = n.clone().multiplyScalar(d0 + .003), ax = new THREE.Vector3(1, 0, 0).applyQuaternion(q), ay = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
    SF.mesh.quaternion.copy(q); SF.mesh.position.copy(c0); SF.mesh.updateMatrixWorld(); SF.mesh.material.uniforms.col.value.setHex(0x5a0a14);
    const N = SF.N, R = SF.R, D = SF.data, K = SF.kind; D.fill(0); let any = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = -R + (i + .5) / N * 2 * R, b = -R + (j + .5) / N * 2 * R, x = c0.x + ax.x * a + ay.x * b, y = c0.y + ax.y * a + ay.y * b, z = c0.z + ax.z * a + ay.z * b;
      for (const o of L) if (o.inside(x, y, z)) { D[j * N + i] = 255; K[j * N + i] = o.kind * 127; any++; break; } }
    SF.tex.needsUpdate = SF.ktex.needsUpdate = true; SF.any = any; return any > 0;
  }
  (function sl() { let a = false; if (window.BLEED && BLEED.gap && BLEED.gap.children[0]) BLEED.gap.children[0].visible = !(SEC.on && secActive()); if (SEC.on && secActive()) { try { SF.aoc = SF.aoc && !!(SC && SC.kind === 'hern'); a = mixFace() || sdhFace() || edhFace(); SF.mesh.material.uniforms.mixK.value = window.MIX && MIX.isMix(SC) || SF.aoc && (PM.sdhL.visible || PM.sdhR.visible) ? 1 : 0; } catch (e) { a = false; if (window.__s3dbg) window.__s3dbg.push('sdhFace ' + e); } } SF.mesh.visible = a; requestAnimationFrame(sl); })();
  if (typeof renderSlice === 'function') { const _rs = renderSlice; renderSlice = function () { const a = SF.mesh.visible; SF.mesh.visible = false; try { return _rs.apply(this, arguments); } finally { SF.mesh.visible = a; } }; }
  window.CUTREAL = {on() {}, set, sdh: true, back: BKS, volOn, loadVol};
})();
