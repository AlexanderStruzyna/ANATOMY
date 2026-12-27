/* ===== bleedsize.js: every bleed drawn at the size its own case states (Alex, 2026-12-23: "is this bleed really this big they all look the same").
   Before, every subdural used one shell over the whole hemisphere and every epidural one round lens, whatever the case said.
   Now each case has a spec: v [mL at the start, mL at full size], th (cm at its thickest, full size), c (where its center lies, as a direction from the
   middle of the skull: outward, up, front) and asp (how much longer it is front to back than top to bottom). The spread is not typed in: it is worked out so
   that spread x thickness = the stated volume. Blood is see-through where it is thin and dark where it is thick, so a 6 mm film shows the
   folds under it and a 21 mm clot hides them.
   - generic hern cases: SPEC below, copied onto the preset as S.clot (sh = midline shift in cm at full size). Pressure is not touched.
   - cases7 cases: volume and thickness are read from CASES7.X[id].mm, place from C7 below.
   - ICH: the volume was already right; the shape now follows the site (FORM). SAH: thickness follows the modified Fisher grade and falls off with the
     distance from the aneurysm (sahFit), with blood in the Sylvian or interhemispheric fissure where that aneurysm bleeds.
   Hooks: BLEED.sdh (cases7.js shellSet), BLEED.both (mixlab.js dents), geometry.userData.sdh / .lens (cut faces in cutreal.js, labels in stage3d.js). ===== */
(()=>{
if(typeof SC==='undefined'||!window.CASES7||!window.MIX)return;
const CEN=V(SDHC[0],SDHC[1],SDHC[2]),SG={L:1,R:-1},X7=S=>S&&S.x7?CASES7.X[S.x7]:null;

/* ================= 1. the sizes ================= */
const SPEC={
 sdh:{v:[25,95],th:1.5,sh:1.3,c:[1,0.3,0.1]},
 tsdh:{v:[16,62],th:1.1,sh:0.8,c:[1,0.2,0.5],asp:1.2},
 lsdh:{v:[15,112],th:1.8,sh:1.4,c:[1,0.35,-0.05]},
 sdhdapt:{v:[58,66],th:1.2,sh:0.7,c:[1,0.5,-0.15]},
 sdhkid:{v:[12,34],th:0.8,sh:0.5,c:[1,0.5,-0.45],asp:1.2},
 vdrunk:{v:[20,82],th:1.4,sh:1.1,c:[1,0.05,0.2],asp:1.5},
 csdh:{v:[80,102],th:1.8,sh:0.9,c:[1,0.55,0.2]},
 tcsdh:{v:[62,78],th:1.5,sh:0.7,c:[1,0.7,0.35],asp:1.2},
 csdhmma:{v:[52,66],th:1.3,sh:0.5,c:[1,0.7,-0.2]},
 vconf:{v:[95,120],th:2.1,sh:1.0,c:[1,0.45,0.1]},
 edh:{v:[14,72],th:2.4,sh:0.9,c:[1,-0.02,0.2]},
 tedh:{v:[10,54],th:2.1,sh:0.7,c:[1,-0.2,0.42]},
 ledh:{v:[14,88],th:2.8,sh:1.1,c:[1,0.25,-0.1]},
 edhkid:{v:[8,42],th:1.7,sh:0.6,c:[1,0.42,-0.35]}};
const C7={mls3:{c:[1,0.6,0.15]},mls6:{c:[1,0.35,0.3]},mls12:{c:[1,0.2,0.05]},mls18:{c:[1,0.25,0]},mlsswl:{c:[1,0.15,0.4],asp:1.5},mlsbil:{c:[1,0.6,0.15]},sdhaoc:{c:[1,0.4,-0.05],aoc:1}};
for(const g in PRE)for(const p of PRE[g])if(SPEC[p[0]]&&p[2]&&p[2].kind==='hern'&&!p[2].x7)p[2].clot=Object.assign({id:p[0]},SPEC[p[0]]);
/* fluid under the dura that is not blood (cases8.js, cases9.js, cases10.js): how thick it is and how far the brain is pushed come from the type itself (X.sde.fluid,
   X.sih.fluid), so the Clinical tab and the 3D show the same number. v = mL at thickness th. */
const FLUID={
 sde:{v:[70,70],th:1.2,side:'R',c:[1,0.42,0.3],asp:1.6,falx:1,col:[0xa08a4c,0x1c1606],name:'Pus under the dura (subdural empyema)',info:'Thick yellow pus between the dura and the brain. Nothing in this space holds it back, so it spreads as a layer over the hemisphere and into the gap between the halves. Antibiotics cannot reach it: it has to be washed out.'},
 hyg:{v:[55,55],th:1.0,side:'R',c:[1,0.5,0.15],asp:1.4,col:[0x8fb9cc,0x14262e],name:'Clear fluid under the dura (subdural hygroma)',info:'CSF that came through a small tear in the arachnoid. On CT it is as dark as the fluid in the ventricles (hypodense). It usually goes away by itself; some turn into a chronic subdural hematoma.'},
 sih:{v:[50,50],th:0.5,both:true,c:[1,0.6,0.2],asp:1.5,col:[0x8fb9cc,0x14262e],name:'Thin subdural fluid, both sides (low-pressure headache)',info:'Clear or straw-colored fluid that fills the space left when the brain sags. It is a result of the CSF leak in the spine, not the target: it usually goes away once the leak is closed.'}};
const flu=S=>S&&S.kind==='emerg'&&FLUID[S.type]||null,fluNow=S=>CASES6.X[S.type].fluid(emState(S.t),S.t);
/* the size of the clot of any hern case: {id, v, th, c, asp, k: sdh | edh, both, mid} or null */
function spec(S){if(flu(S))return Object.assign({id:S.type,k:'sdh',fl:1},flu(S));if(!S||S.kind!=='hern'||S.type==='diffuse'||S.type==='sink')return null;const c=X7(S),k=S.type==='edh'?'edh':'sdh';
 if(c){if(!c.mm||c.isch||c.loc==='SDH'||c.pf)return null;return Object.assign({id:S.x7,k,v:c.mm.v,th:c.mm.bil||c.mm.th,both:!!c.mm.bil,mid:!!c.mid},c.loc==='EDH'?{c:[Math.abs(c.dir[0]),c.dir[1],c.dir[2]],asp:1}:C7[S.x7])}
 if(S.clot)return Object.assign({k},S.clot);
 /* a case the user described in words */return Object.assign({id:'any'+k+(S.type||''),k},k==='edh'?SPEC.edh:S.type==='csdh'?SPEC.csdh:SPEC.sdh)}

/* generic cases: the volume, thickness and shift of the spec along the engine's own time course; ICP and what follows from it stay as they were */
{const _mn=massNow;massNow=function(){const o=_mn.apply(this,arguments),S=SC;if(!o||!S||X7(S))return o;const q=spec(S);if(!q)return o;
 if(q.fl){const n=fluNow(S);o.fl=n.th;o.V=q.v[1]*n.th/q.th;if(q.both)o.atr={w:{},a:n.th,id:73};else{o.side=SG[q.side];o.T=n.th;o.shift=n.shift||0}return o}
 const t=S.t,R=S.type==='edh'?[14,80,4]:S.type==='csdh'?[78,108,10]:[20,90,6],op=t>Math.min(evT('surg'),evT('burr'))&&o.V<R[0]-0.01;
 let V=op?q.v[1]*o.V/R[1]:q.v[0]+(q.v[1]-q.v[0])*clamp((o.V-R[0])/(R[1]-R[0]),0,1);const f=V/q.v[1];
 o.shift*=q.sh/({edh:1.01,csdh:0.97}[S.type]||1.18);o.V=V;
 if(S.type==='edh'){if(o.edh>0)o.edh=q.th*Math.cbrt(f)}else o.T=(S.dev&&S.dev.cplasty?0.1:1)*q.th*(0.3+0.7*f)*(op&&f<0.12?0.5:1);
 return o}}

/* ================= 2. the shape of a clot on the surface ================= */
/* smooth, uneven edge; another one for every case */
const seedOf=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))%997;return h};
/* the brain surface as a smooth wall that touches the tops of the folds (closing: grow, then shrink back). sdhEnv only grows, so it stood up to 5 mm
   off the brain and made a 6 mm clot look twice as thick */
const EV={};function envOf(S){if(EV[S])return EV[S];const h=HEM[S],NT=60,NP=120,R0=new Float32Array(NT*NP),tp=(x,y,z)=>{const dx=x-CEN.x,dy=y-CEN.y,dz=z-CEN.z,r=Math.hypot(dx,dy,dz)||1;return[Math.acos(clamp(dy/r,-1,1))/Math.PI*NT,(Math.atan2(dz,dx)+Math.PI)/(2*Math.PI)*NP,r]};
 for(let i=0;i<h.n;i++){const[t,p,r]=tp(h.base[i*3],h.base[i*3+1],h.base[i*3+2]),k=Math.min(NT-1,Math.floor(t))*NP+Math.floor(p)%NP;if(r>R0[k])R0[k]=r}
 let R=R0;const pass=(f,e)=>{const o=new Float32Array(NT*NP);for(let t=0;t<NT;t++)for(let p=0;p<NP;p++){let m=null,n=0;for(let a=-e;a<=e;a++)for(let b=-e;b<=e;b++){const u=t+a;if(u<0||u>=NT)continue;const q=R[u*NP+(p+b+NP)%NP];if(!(q>0))continue;m=m==null?q:f(m,q);n++}o[t*NP+p]=m==null?0:f===add?m/n:m}R=o},add=(a,b)=>a+b;
 pass(Math.max,2);pass(Math.min,2);pass(add,1);pass(add,1);
 return EV[S]=(x,y,z)=>{const[t,p]=tp(x,y,z),tf=clamp(t-0.5,0,NT-1.001),pf=p-0.5+NP,t0=Math.floor(tf),p0=Math.floor(pf),a=tf-t0,b=pf-p0,g=(u,q)=>R[Math.min(NT-1,u)*NP+q%NP];return(g(t0,p0)*(1-b)+g(t0,p0+1)*b)*(1-a)+(g(t0+1,p0)*(1-b)+g(t0+1,p0+1)*b)*a}}
const FC={};
function form(q,S){const key=[q.id,q.k,S,q.v[1],q.th].join('|');if(FC[key])return FC[key];
 const s=S==='M'?0:SG[S],edh=q.k==='edh',C=V(q.mid?0.02:q.c[0]*(s||1),q.c[1],q.c[2]).normalize();
 const up=Math.abs(C.y)>0.9?V(0,0,1):V(0,1,0),e2=up.addScaledVector(C,-up.dot(C)).normalize(),e1=V(0,0,1).addScaledVector(C,-C.z).normalize();e1.addScaledVector(e2,-e1.dot(e2));if(e1.length()<0.2)e1.crossVectors(e2,C);e1.normalize();
 const sd=seedOf(q.id),am=edh?0.035:0.09,nz=f=>1+am*(Math.sin(2*f+sd)+0.7*Math.sin(3*f+sd*1.7)+0.5*Math.sin(5*f+sd*2.3)+(edh?0:0.35*Math.sin(9*f+sd)+0.25*Math.sin(14*f+sd*3)));
 const eL=envOf('L'),eR=envOf('R'),env=(x,y,z)=>Math.max(3.5,s>0?eL(x,y,z):s<0?eR(x,y,z):Math.max(eL(x,y,z),eR(x,y,z)));
 /* a subdural stops at the falx and thins out under the brain; an epidural is held by the dura instead */
 const gate=(x,y,z)=>{if(edh)return 1;const f=sm(0.0,0.5,z),b=sm(-0.35,-0.65,z);return sm(0.03,0.2,x*s)*sm(-0.74+0.44*f+0.4*b,-0.46+0.42*f+0.36*b,y)};/* the floor is higher under the frontal and occipital lobes than under the temporal lobe */
 const F={q,S,s,C,edh,env,A:0.5,B:0.5,pw:edh?0.7:0.75};
 F.w=(x,y,z)=>{const ca=x*C.x+y*C.y+z*C.z;if(ca<-0.4)return 0;const a=Math.acos(Math.min(1,ca)),p=x*e1.x+y*e1.y+z*e1.z,u=x*e2.x+y*e2.y+z*e2.z,l=Math.hypot(p,u)||1,al=a*p/l/F.A,be=a*u/l/F.B,r=Math.hypot(al,be);if(r>1.4)return 0;const ro=r*nz(Math.atan2(be,al));return ro>=1?0:Math.pow(1-ro*ro,F.pw)*gate(x,y,z)};
 F.dir=(r,f,o)=>{const rr=r/nz(f),al=rr*Math.cos(f)*F.A,be=rr*Math.sin(f)*F.B,a=Math.hypot(al,be),sn=a>1e-6?Math.sin(a)/a:1,c=Math.cos(a);return o.set(C.x*c+(e1.x*al+e2.x*be)*sn,C.y*c+(e1.y*al+e2.y*be)*sn,C.z*c+(e1.z*al+e2.z*be)*sn).normalize()};
 const d=V(0,0,0),vol=()=>{let v=0;const N=20,M=40;for(let i=0;i<N;i++)for(let j=0;j<M;j++){const r=(i+0.5)/N,f=(j+0.5)/M*2*Math.PI,k=1/nz(f);F.dir(r,f,d);const a=Math.hypot(r*k*Math.cos(f)*F.A,r*k*Math.sin(f)*F.B),R=env(CEN.x+d.x*5,CEN.y+d.y*5,CEN.z+d.z*5),h=q.th*F.w(d.x,d.y,d.z);
  v+=(R*R*R-Math.pow(Math.max(0,R-h),3))/3*r*k*k*F.A*F.B*(a>1e-6?Math.sin(a)/a:1)/N*2*Math.PI/M}return v};
 const asp=q.asp||1.35,want=(q.both?0.5:1)*q.v[1],set=k=>{F.A=k*Math.sqrt(asp);F.B=k/Math.sqrt(asp)};
 for(;;){let lo=0.15,hi=edh?0.95:1.3;for(let i=0;i<13;i++){const m=(lo+hi)/2;set(m);vol()<want?lo=m:hi=m}F.k=lo;F.vol=vol();if(F.vol>want*0.97||F.pw<0.3)break;F.pw-=0.1}/* no room to spread further: the crescent gets flatter */
 F.area=Math.PI*F.A*F.B*45;return FC[key]=F}

/* the dent in the brain: the same weight per vertex */
function dent(F,S){F.W=F.W||{};if(F.W[S])return F.W[S];const D=sdhRad(S),n=HEM[S].n,w=new Float32Array(n);for(let i=0;i<n;i++){const k=F.w(D[i*3],D[i*3+1],D[i*3+2]);if(!k)continue;const x=HEM[S].base[i*3],y=HEM[S].base[i*3+1],z=HEM[S].base[i*3+2];w[i]=k*(1-0.78*sm(0.2,3.4,F.env(x,y,z)-Math.hypot(x-CEN.x,y-CEN.y,z-CEN.z)))}/* the surface moves most, the depth of the grooves less: the brain is squeezed, and its cortex is not driven into the deep nuclei */return F.W[S]=w}
/* outer wall of a subdural: a smooth patch on the inside of the dura. aW = share of the full thickness at each point */
const OUT=0.15;   // this much of the thickness lies outside the old brain surface, the rest is the dent (0.85, applyMass)
function sheet(F){if(F.geo)return F.geo;const N=46,M=120,pos=[],nor=[],aw=[],ix=[],d=V(0,0,0);
 for(let i=0;i<=N;i++)for(let j=0;j<M;j++){F.dir(i/N,j/M*2*Math.PI,d);const r=F.env(CEN.x+d.x*5,CEN.y+d.y*5,CEN.z+d.z*5)+0.05;pos.push(CEN.x+d.x*r,CEN.y+d.y*r,CEN.z+d.z*r);nor.push(d.x,d.y,d.z);aw.push(i===N?0:F.w(d.x,d.y,d.z))}
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;ix.push(a,a+M,b,b,a+M,b+M)}
 const p=pos,A=ix[0],B=ix[1],q=M*20,t=[q,q+M,q+1].map(k=>V(p[k*3],p[k*3+1],p[k*3+2])),nn=t[1].clone().sub(t[0]).cross(t[2].clone().sub(t[0]));if(nn.dot(t[0].clone().sub(CEN))<0)for(let i=0;i<ix.length;i+=3){const k=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=k}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(aw,1));g.setIndex(ix);{const R=F.env(CEN.x+F.C.x*5,CEN.y+F.C.y*5,CEN.z+F.C.z*5);g.boundingSphere=new THREE.Sphere(CEN.clone().addScaledVector(F.C,R),16)}/* its center is where the name of the clot points */
 g.userData.sdh={aoc:!!F.q.aoc,falx:!!F.q.falx,S:F.S,thr:0.03,out:OUT,env:F.env,wdir:(x,y,z)=>{const dx=x-CEN.x,dy=y-CEN.y,dz=z-CEN.z,l=Math.hypot(dx,dy,dz)||1;return F.w(dx/l,dy/l,dz/l)}};return F.geo=g}
/* blood seen through its own thickness: a thin layer lets the brain show, a thick one is dark and closed */
function filmMat(){const m=clotMat(),base=m.onBeforeCompile,U={uT:{value:1},uO:{value:OUT},uAoc:{value:0}};m.userData.U=U;/* front side only: the inner side of the wall would paint over the cut face */
 m.onBeforeCompile=sh=>{base(sh);Object.assign(sh.uniforms,U);sh.vertexShader='attribute float aW;uniform float uT,uO;varying float vTh;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTh=aW*uT;transformed+=normal*(vTh*uO);');
  sh.fragmentShader='varying float vTh;uniform float uAoc;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
if(uAoc>0.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.105,0.004,0.008),smoothstep(0.6,-1.2,vCw.z+(cN(vCw*1.3)-0.5)*1.4));`).replace('diffuseColor.rgb*=0.5+0.95*cK;','diffuseColor.rgb*=0.5+0.95*cK;float tK=max(0.0,vTh*(0.72+0.56*cK));diffuseColor.a*=1.0-exp(-tK/0.42);if(opacity>0.8)diffuseColor.a=mix(diffuseColor.a,1.0,smoothstep(0.7,1.5,tK));diffuseColor.rgb*=mix(1.25,0.55,smoothstep(0.2,1.7,tK));if(diffuseColor.a<0.02)discard;')};
 m.customProgramCacheKey=()=>'clotfilm';return m}
for(const S of['L','R']){const P=PM['sdh'+S];P.material=filmMat();P.renderOrder=2}
/* shells that are not built here (falx, tentorium): the same paint needs their thickness too */
function withW(geo,w){if(!geo.getAttribute('aW'))geo.setAttribute('aW',new THREE.BufferAttribute(Float32Array.from(w),1));return geo}
/* read by shellSet in cases7.js before the brain is moved */
function sdh(S){const q=spec(SC);if(!q||q.k!=='sdh'||!(q.both||(q.side||SC.side)===S))return null;const F=form(q,S);return{w:dent(F,S),D:sdhRad(S),geo:sheet(F)}}
/* clots that press on both halves at once; read by dents in mixlab.js */
let BK='',BV=null;function both(S){const q=spec(S);if(!q||!(q.both||q.mid)){BK='';return null}const m=massNow(),T=Math.round((q.fl?m.fl||0:q.both?q.th*(0.3+0.7*m.fv)*(m.fv<0.08?0:1):m.edh)*50)/50,key=q.id+T;if(key===BK)return BV;BK=key;BV={};
 for(const h of['L','R']){const F=form(q,q.mid?'M':h),w=dent(F,h),R=sdhRad(h),D=new Float32Array(w.length*3);for(let i=0;i<w.length;i++)for(let a=0;a<3;a++)D[i*3+a]=-R[i*3+a]*w[i]*T*0.9;BV[h]=D}return BV}

/* ================= 3. epidurals ================= */
{const _w=EDHW;EDHW=function(h,side){const q=spec(SC);return q&&q.k==='edh'&&!q.mid?dent(form(q,side>0?'L':'R'),h.S):_w(h,side)};
 const _b=edhBuild;edhBuild=function(side,th){const q=spec(SC);if(!q||q.k!=='edh')return _b(side,th);const key='b'+q.id+side+th.toFixed(2);if(key===EDHK)return;EDHK=key;
  const F=form(q,q.mid?'M':side>0?'L':'R'),N=30,M=72,pos=[],ix=[],d=V(0,0,0),ro=r=>0.1-0.22*Math.pow(r,6);/* the rim lies against the brain, it does not hover over it */
  for(const f of[0,1])for(let i=0;i<=N;i++)for(let j=0;j<M;j++){const r=i/N;F.dir(r,j/M*2*Math.PI,d);const w=i===N?0:F.w(d.x,d.y,d.z),R=F.env(CEN.x+d.x*5,CEN.y+d.y*5,CEN.z+d.z*5)+ro(r)+th*w*(f?-0.95:0.08);pos.push(CEN.x+d.x*R,CEN.y+d.y*R,CEN.z+d.z*R)}
  const O=(N+1)*M;for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;ix.push(a,a+M,b,b,a+M,b+M,O+a,O+b,O+a+M,O+b,O+b+M,O+a+M)}
  const v=k=>V(pos[k*3],pos[k*3+1],pos[k*3+2]),q0=M*12,a=v(q0),nn=v(q0+M).sub(a).cross(v(q0+1).sub(a));if(nn.dot(a.clone().sub(CEN))<0)for(let i=0;i<ix.length;i+=3){const k=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=k}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();EDHM.geometry.dispose();EDHM.geometry=g;
  g.userData.lens={C:F.C.clone(),A0:Math.max(F.A,F.B)*1.35,th,outer:d=>{const R=F.env(CEN.x+d.x*5,CEN.y+d.y*5,CEN.z+d.z*5)+0.1;return CEN.clone().addScaledVector(d,R)},prof:()=>0,w:F.w}}}
{const m=clotMat();m.transparent=false;m.opacity=1;m.color.setHex(0x4a0810);m.emissive.setHex(0x1a0003);m.clippingPlanes=CLIPS;EDHM.material=m}

/* ================= 4. hematomas inside the brain: shape by site ================= */
/* half axes (side to side, up and down, front to back) before scaling to the volume, and how lumpy the edge is */
const FORM=[[/put/,[0.74,0.98,1.38],0.09],[/thal/,[0.92,0.98,1.12],0.08],[/caud/,[0.8,0.9,1.36],0.08],[/lobar/,[0.92,1.12,1.05],0.14],[/temp/,[0.82,0.86,1.38],0.12],[/front/,[0.9,1.02,1.2],0.13],[/occ/,[0.8,1.0,1.24],0.12],[/V_cbl/,[0.85,1.05,1.1],0.1],[/cbl/,[1.18,0.86,1.02],0.1],[/pons/,[1.2,0.88,0.96],0.09],[/midb|medul/,[0.95,1.12,0.92],0.08]];
const HG={},H0=PM.hem.geometry,E0=PM.ede.geometry,gvol=g=>{const p=g.attributes.position,x=g.index.array,a=V(0,0,0),b=V(0,0,0),c=V(0,0,0);let v=0;for(let i=0;i<x.length;i+=3){a.fromBufferAttribute(p,x[i]);b.fromBufferAttribute(p,x[i+1]);c.fromBufferAttribute(p,x[i+2]);v+=a.dot(b.cross(c))/6}return Math.abs(v)};
function hemGeo(S){const id=S.site+Math.round(S.v0)+(S.x7||'');if(HG[id])return HG[id];const f=FORM.find(q=>q[0].test(S.site))||[0,[1,0.95,1.05],0.1],sd=seedOf(id)%90,amp=f[2]*(S.v0>25?1.15:S.v0<10?0.7:1);
 const mk=(r,a,s)=>{const g=blob(V(0,0,0),r,{seed:s,amp:a,w:56,h:40}),k=Math.cbrt(4/3*Math.PI/gvol(g));g.scale(k,k,k);g.computeBoundingSphere();return g};return HG[id]={h:mk(f[1],amp,sd),e:mk(f[1].map(v=>0.35+0.65*v),amp*0.6,sd)}}

/* ================= 5. subarachnoid blood: how thick and where ================= */
const TB=MIX.TUB,TM=PM.sah.children.slice(0,TB.length),BL=PM.sah.children.slice(TB.length,TB.length+3),G0=TM.map(m=>m.geometry),GC={},FI=new THREE.Group();G.path.add(FI);
BL.forEach(m=>{m.geometry.computeBoundingSphere();m.userData.c0=m.geometry.boundingSphere.center.clone()});
const THK={1:0.5,2:0.62,3:1,4:1.15};   // modified Fisher: 1 and 2 are thin, 3 and 4 are thick
/* fissures that fill from each site: [film, side, share of the thickness] */
const FIS={ACom:[['inter','L',1],['inter','R',1],['syl','L',0.35],['syl','R',0.35]],MCA:[['syl','s',1.3],['temp','s',0.6]],PCom:[['syl','s',0.6]],ICAT:[['syl','s',1.1],['inter','s',0.4]],BAtip:[],PERI:[['inter','L',1.3],['inter','R',1]]};
let SK='';
function sahFit(){const S=SC,own=!!(S&&S.kind==='sah'),c=X7(S),k=own&&!MIX.isMix(S)?[S.site,S.fisher,S.x7].join('|'):'';if(k===SK)return;SK=k;
 for(const m of FI.children.slice()){FI.remove(m);m.geometry.dispose()}TM.forEach((m,i)=>m.geometry=G0[i]);BL.forEach(m=>{m.scale.setScalar(1);m.position.set(0,0,0)});if(!k)return;
 const K=THK[S.fisher||3]||1,noan=c&&c.noan,P=noan?null:aneuPos(S.site);
 if(!(c&&c.sah)){TM.forEach((m,i)=>{const e=EI[TB[i]],p=e.pts[Math.floor(e.pts.length/2)],near=P?Math.exp(-Math.pow(p.distanceTo(P)/3,2)):1,f=Math.round(K*(0.5+0.8*near)*10)/10,id=TB[i]+f;m.userData.off=f<0.42;if(!GC[id])GC[id]=tubeFor(e,(TB[i].includes('M2')?0.3:TB[i].includes('P2')?0.32:0.42)*f);{const g=GC[id];if(!g.userData.un){g.userData.un=1;const p=g.attributes.position,n=g.attributes.normal;for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),q=0.09*Math.min(1,f)*(Math.sin(x*5.1+z*3.3)+Math.sin(y*6.3-x*2.7)*0.8+Math.sin(z*7.1+y*3.9)*0.6);p.setXYZ(j,x+n.getX(j)*q,y+n.getY(j)*q,z+n.getZ(j)*q)}g.computeVertexNormals()}}/* uneven like clotted blood, as in viewmodes.js */m.geometry=GC[id]});
  BL.forEach((m,i)=>{const near=P?Math.exp(-Math.pow(m.userData.c0.distanceTo(P)/3.2,2)):1,f=clamp(K*(0.45+0.75*near),0.3,1.35);m.userData.off=false;m.scale.setScalar(f);m.position.copy(m.userData.c0).multiplyScalar(1-f)})}
 else TM.concat(BL).forEach(m=>m.userData.off=false);
 const key=Object.keys(FIS).find(q=>S.site.includes(q)||q==='PERI'&&S.site==='L_PERI');if(!key||noan||K<0.9)return;
 for(const[p,sd,h]of FIS[key]){const Sd=sd==='s'?S.site[0]:sd,f=MIX.film(Sd,p),g=new THREE.BufferGeometry(),n=f.vi.length,col=new Float32Array(n*4);f.al.forEach((a,i)=>{col[i*4]=col[i*4+1]=col[i*4+2]=1;col[i*4+3]=a*Math.min(1,0.25+h)});
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new THREE.BufferAttribute(col,4));g.setIndex(f.tri.slice());g.userData.sdh={mix:1};
  const m=new THREE.Mesh(g,FM);m.frustumCulled=false;m.userData={name:'Subarachnoid blood',info:PM.sah.userData.info,film:1,f,u:0.03+0.17*K*h};FI.add(m)}filmMove()}
const FM=MT.filmS.clone();
/* pus in the gap between the halves (subdural empyema) */
const PG=new THREE.Group();PG.visible=false;G.path.add(PG);
function pusFit(){const S=SC,on=!!(S&&S.kind==='emerg'&&S.type==='sde'),n=on?fluNow(S).th:0;PG.visible=n>0.05;if(!PG.visible)return;
 if(!PG.children.length){const f=MIX.film('R','inter'),k=f.vi.length,g=new THREE.BufferGeometry(),col=new Float32Array(k*4);f.al.forEach((a,i)=>{col[i*4]=col[i*4+1]=col[i*4+2]=1;col[i*4+3]=a});
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(k*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(k*3),3));g.setAttribute('color',new THREE.BufferAttribute(col,4));g.setIndex(f.tri.slice());g.userData.sdh={mix:1};
  const mt=MT.filmS.clone();mt.color.setHex(0xb09a58);mt.emissive.setHex(0x1c1606);const m=new THREE.Mesh(g,mt);m.frustumCulled=false;m.userData={name:FLUID.sde.name,info:FLUID.sde.info,film:1,f,u:0};PG.add(m)}
 const m=PG.children[0];m.userData.u=0.25*n;m.material.opacity=clamp(0.35+0.6*n,0,0.95)}
/* the films ride on the brain surface */
function filmMove(){for(const m of PG.visible?FI.children.concat(PG.children):FI.children){const{f,u}=m.userData,h=HEM[f.S],a=h.geo.attributes.position.array,nn=h.geo.attributes.normal.array,p=m.geometry.attributes.position,n=m.geometry.attributes.normal;f.vi.forEach((v,i)=>{const t=0.02+u*f.up[i];for(let c=0;c<3;c++){p.array[i*3+c]=a[v*3+c]+h.dir[v*3+c]*t;n.array[i*3+c]=nn[v*3+c]}});p.needsUpdate=n.needsUpdate=true}}

/* ================= 6. hooks ================= */
{const _pp=placePath;placePath=function(){const r=_pp.apply(this,arguments),S=SC;sahFit();FI.visible=false;
 if(S&&S.kind==='sah'){const c=X7(S);if(!(c&&c.sah))TM.concat(BL).forEach(m=>{if(m.userData.off)m.visible=false});FI.visible=PM.sah.visible&&FI.children.length>0;FM.opacity=clamp(PM.sahMat.opacity*1.35,0,0.95)}
 if(S&&S.kind==='ich'&&PM.hem.visible){const g=hemGeo(S);if(PM.hem.geometry!==g.h){PM.hem.geometry=g.h;PM.ede.geometry=g.e}}else if(PM.hem.geometry!==H0){PM.hem.geometry=H0;PM.ede.geometry=E0}
 return r}}
{const _am=applyMass;applyMass=function(){const r=_am.apply(this,arguments);const S=SC,q=spec(S);
 if(q&&q.fl){const n=fluNow(S).th;for(const s of['L','R']){const P=PM['sdh'+s];P.visible=n>0.05&&(q.both||q.side===s);P.material.color.setHex(q.col[0]);P.material.emissive.setHex(q.col[1]);P.userData.name=q.name;P.userData.info=q.info}}pusFit();
 for(const s of['L','R']){const P=PM['sdh'+s];if(!P.visible)continue;const c=X7(S),U=P.material.userData.U,m=q&&q.both?massNow():null;U.uT.value=m?(q.fl?m.fl:q.th*(0.3+0.7*m.fv)):ME.T;P.geometry.userData.sdh&&(P.geometry.userData.sdh.T=U.uT.value);U.uO.value=q?OUT:0;U.uAoc.value=q&&q.aoc?1:0;if(c&&c.loc==='SDH')withW(P.geometry,HEM[s].sdhW);
  P.userData.info=P.userData.info.replace(/ Here .*$/,'')+` Here about ${(U.uT.value*10).toFixed(0)} mm thick, ${((m?0.5:1)*massNow().V).toFixed(0)} mL.`}
 if(EDHM.visible)EDHM.userData.info=EDHM.userData.info.replace(/ Here .*$/,'')+` Here about ${(ME.edh*10).toFixed(0)} mm thick, ${massNow().V.toFixed(0)} mL.`;
 if(FI.children.length||PG.visible)filmMove();return r}}
/* a point of the white matter filler on a cut (secHull, index.html) that would lie in the clot moves back, in the plane of the cut, to where the brain now ends */
/* these two types bring a mass effect although their kind (emerg) does not */
{const has=MASSKINDS.has;MASSKINDS.has=function(k){return has.call(this,k)||k==='emerg'&&!!flu(SC)}}
function inside(p,n){const S=SC,q=spec(S);if(!q)return p;const T=q.k==='edh'?ME.edh:q.fl&&q.both?massNow().fl:q.both?PM.sdhL.geometry.userData.sdh.T||0:ME.T;if(!(T>0.05))return p;const S1=q.mid?'M':q.both?(p.x>0?'L':'R'):q.side||S.side;if(S1!=='M'&&p.x*SG[S1]<0.3)return p;
 const F=form(q,S1),c=CEN.clone().addScaledVector(n,n.dot(p)-n.dot(CEN)),v=p.clone().sub(c),d=V(0,0,0);for(let i=0;i<24;i++){d.copy(p).sub(CEN);const r=d.length()||1;d.multiplyScalar(1/r);const w=F.w(d.x,d.y,d.z);if(!w)break;const R=F.env(p.x,p.y,p.z),f=DF(CEN.x+d.x*R,CEN.y+d.y*R,CEN.z+d.z*R,0,Math.sign(p.x)||1),in_=Math.max(0,-(f[0]*d.x+f[1]*d.y+f[2]*d.z));if(r<R-w*(q.both||q.mid?T*0.9:q.k==='edh'?dentE(T,ME.shift):dentT(T,ME.shift))-in_-0.45)break;v.multiplyScalar(0.95);p.copy(c).add(v)}return p}
/* how far the clot itself presses the brain in. The sideways shift also takes the outer surface along (about 0.27 of it, DF): without taking that off, the
   gap on a cut was wider than the stated thickness */
const dentT=(T,sh)=>Math.max(0.3*T,0.85*T-0.27*(sh||0)),dentE=(e,sh)=>Math.max(0.35*e,e-0.27*(sh||0));
/* ---- the edge of the clot, for the ruler in thickview.js ---- */
function thNow(q){return q.k==='edh'?ME.edh||0:q.fl&&q.both?massNow().fl||0:q.both?q.th*(0.3+0.7*massNow().fv)*(massNow().fv<0.08?0:1):ME.T||0}
const sideOf=(q,S)=>q.mid?'M':q.both?'R':q.side||S.side;
/* the thickest point of the whole clot: {th, dir, top (a point on its outer face), both, mid, fl} */
function edge(S){const q=spec(S);if(!q||S.x7&&X7(S).loc==='SDH')return null;const F=form(q,sideOf(q,S)),T=thNow(q);if(!F.top){let bw=0;const d=V(0,0,0);for(let i=0;i<12;i++)for(let j=0;j<24;j++){F.dir(i/14,j/24*2*Math.PI,d);const w=F.w(d.x,d.y,d.z);if(w>bw+0.004){bw=w;F.top={d:d.clone(),w}}}if(!F.top)return null}
 const d=F.top.d;return{th:T*F.top.w,dir:d,top:CEN.clone().addScaledVector(d,F.env(CEN.x+d.x*5,CEN.y+d.y*5,CEN.z+d.z*5)),both:!!q.both,mid:!!q.mid,fl:!!q.fl}}
/* the thickest place on a flat cut (plane n.p + c = 0): a = outer face, b = brain side, len = length in the plane, th = true thickness */
function edgeOn(S,n,c){const q=spec(S);if(!q)return null;const F=form(q,sideOf(q,S)),T=thNow(q);if(!(T>0.05))return null;const h=n.dot(CEN)+c,O=CEN.clone().addScaledVector(n,-h),u=Math.abs(n.y)>0.9?V(1,0,0):V(0,1,0).cross(n).normalize(),v=n.clone().cross(u),p=V(0,0,0);let B=null;
 for(let i=0;i<240;i++){const f=i/240*2*Math.PI,e=u.clone().multiplyScalar(Math.cos(f)).addScaledVector(v,Math.sin(f));let r=5;for(let k=0;k<4;k++){p.copy(O).addScaledVector(e,r);const R=F.env(p.x,p.y,p.z);r=R>Math.abs(h)?Math.sqrt(R*R-h*h):0}if(!(r>1.5))continue;
  p.copy(O).addScaledVector(e,r).sub(CEN);const R=p.length();p.multiplyScalar(1/R);const w=F.w(p.x,p.y,p.z);if(w>(B?B.w+0.004:0.12))B={w,e,r,k:R/r}}
 if(!B)return null;const th=B.w*T,out=F.edh?0.1+th*0.04:0.05+OUT*th,len=th*B.k,at=x=>O.clone().addScaledVector(B.e,x).addScaledVector(n,-0.02);return{th,len,a:at(B.r+out*B.k),b:at(B.r+out*B.k-len)}}
const thick=o=>{const S=SC,q=spec(S);return q&&(o===EDHM||o===PM.sdhL||o===PM.sdhR)?edge(S):null};
window.BLEED={edge,edgeOn,thick,dentT,dentE,gap:PG,film:filmMat,inside,spec,form,sdh,both,SPEC,C7};
if(SC){placePath();applyMass(true)}
})();
