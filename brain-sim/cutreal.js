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
float hs(vec3 p){return fb(p*3.2);}
float hc(vec3 p){return fb(p*1.7+vec3(2.*vn1(p*1.1)));}
`;
  // kd: 0 cortex, 1 white matter, 2 cerebellar cortex, 3 cerebellar white matter, 4 brainstem, 5 deep gray, 6 CSF, 7 clot, 8 swelling, 9 other lesion
  const FRAG = `uniform vec3 col;uniform float grain;uniform float kd;uniform vec3 gm;uniform vec3 wm;varying vec3 vW;` + COMMON + `
void main(){vec3 p=vW,c=col;if(realK<.5){gl_FragColor=vec4(c*(1.-grain+grain*2.*fb(p*4.)),1.);return;}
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
 else{float k=fb(p*2.6);c*=.72+.55*k;c=mix(c,vec3(.8,.66,.42)*.8,smoothstep(.62,.8,vn1(p*2.3+5.))*.45);vec2 d=dots(p,3.);c=mix(c,vec3(.45,.02,.05),d.x*.8);bump=.09;gl=.4;}
 gl_FragColor=vec4(wet(c,p,g*bump,gl),1.);}`;
  const kind = (rank, hex) => { if (rank === 10) return 0; if (rank === 11) return 1; if (rank === 12) return 2; if (rank === 13) return 3; if (rank === 8) return 4; if (rank === 20) return 5; if (rank === 30) return 6;
    if (rank >= 40 || rank === 6 || rank === 7) { if (hex === SECCOL.edema) return 8; const r = hex >> 16 & 255, g = hex >> 8 & 255, b = hex & 255; return r < 190 && r > 1.7 * Math.max(g, b) ? 7 : 9; } return 5; };
  const nrm = {value: new THREE.Vector3(0, 0, 1)}, gm = {value: new THREE.Color(SECCOL.gm)}, wm = {value: new THREE.Color(SECCOL.wm)};
  const _sp = secPlane;
  secPlane = function (rank, hex, grain, mode) {
    const p = _sp(rank, hex, grain, mode), m = p.material; if (mode === 'mask') return p;
    if (!m.uniforms.kd) { Object.assign(m.uniforms, {kd: {value: 0}, realK: on, nrm, gm, wm}); m.fragmentShader = FRAG; m.needsUpdate = true; }
    m.uniforms.kd.value = kind(rank, hex); return p;
  };
  for (const [r, p] of SEC.planes) if (p.userData.mode !== 'mask' && p.material.uniforms) secPlane(r, p.material.uniforms.col.value.getHex(), p.material.uniforms.grain.value, p.userData.mode);
  // the painted deep nuclei and ventricles (deepcut.js) get the same light and fine structure
  if (window.DEEPCUT) for (const o of [window.DEEPCUT.m1, window.DEEPCUT.m2]) { if (!o) continue; const m = o.material;
    Object.assign(m.uniforms, {realK: on, nrm}); m.vertexShader = m.vertexShader.replace('void main(){', 'varying vec3 vWc;void main(){vWc=(modelMatrix*vec4(position,1.0)).xyz;');
    m.fragmentShader = 'varying vec3 vWc;' + COMMON + m.fragmentShader.replace(/\}\s*$/, 'if(realK>.5){vec3 p=vWc,k=gl_FragColor.rgb;float fl=step(k.r,k.b*.95);vec3 g=GRAD(hs,p,.05);if(fl<.5){k*=.9+.13*fib(p,vec3(0.,-1.2,0.),19.)+.08*fb(p*7.);vec2 d=dots(p,2.2);k=mix(k,vec3(.45,.05,.09),d.x*.7);}else k*=.86+.25*fb(p);gl_FragColor.rgb=wet(k,p,g*(fl>.5?.015:.045),fl>.5?.5:.2);}}'); m.needsUpdate = true; }
  (function sync() { nrm.value.copy(clipPlane.normal).negate(); requestAnimationFrame(sync); })();
  // a cut exactly in the midline had no painted faces (flat pink). Move it 4 mm to the side, where gray and white matter,
  // the ventricle and the brainstem are all cut and painted.
  { const _ac = applyCut; applyCut = function () { const el = document.getElementById('cutv'); if (on.value && CUT === 'sag' && el) { const x = +el.value * 7; if (Math.abs(x) < .64) el.value = (x < 0 ? -.66 : .66) / 7; } return _ac(); }; }
  window.CUTREAL = {on() {}, set};
})();
