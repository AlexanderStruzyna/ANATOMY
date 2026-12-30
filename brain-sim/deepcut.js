/* deepcut.js: realistic deep anatomy on 3D cut faces (coronal, axial, parasagittal).
   The old cut showed the deep nuclei and ventricles as the cross-sections of simple blob meshes (teardrops and circles).
   Here the deep core is painted from anatomical shapes: C-shaped lateral ventricles (frontal horn, body, atrium,
   occipital and temporal horns) with the caudate bulging into their lateral wall, the lentiform nucleus (putamen and the
   paler globus pallidus), striatal bridges across the anterior limb of the internal capsule, claustrum, thalamus, slit-like
   third ventricle, corpus callosum with the cingulate gyrus above it, fornix, hippocampus and amygdala.
   The same mass-effect field that moves the 3D model (DF) is inverted, so shift, compression and hydrocephalus show on the cut. */
(()=>{'use strict';
if(typeof SEC==='undefined'||typeof secRegister!=='function'||typeof THREE==='undefined')return;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/* profile tables along z (anterior +): [z, xc, yc, rx, ry]; interpolated, null outside */
function lvTri(x,y,z){const t=prof(LVT,z);if(!t)return false;const xm=0.075,xl=t[0],yT=t[1],hm=t[2];if(x<xm||x>xl)return false;const f=(x-xm)/(xl-xm);const top=yT-0.06*f*f,bot=yT-hm*Math.pow(1-f,0.85);return y<=top&&y>=bot}
function prof(T,z){const n=T.length;if(z>T[0][0]||z<T[n-1][0])return null;for(let i=0;i<n-1;i++){const a=T[i],b=T[i+1];if(z<=a[0]&&z>=b[0]){const t=(a[0]-z)/(a[0]-b[0]),p=T[i?i-1:0],q=T[i+2<n?i+2:n-1],t2=t*t,t3=t2*t,o=[];
 /* a smooth curve through the stations (the straight segments gave every nucleus corners), with rounded ends instead of flat ones */
 for(let k=1;k<a.length;k++){const m0=(b[k]-p[k])*0.5,m1=(q[k]-a[k])*0.5;let v=(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[k]+(t3-t2)*m1;const lo=Math.min(a[k],b[k]),hi=Math.max(a[k],b[k]),pad=(hi-lo)*0.12;o.push(cl(v,lo-pad,hi+pad))}
 const e=Math.min(T[0][0]-z,z-T[n-1][0]),c=e<0.22?Math.sqrt(Math.max(0.02,e/0.22)):1;if(c<1){if(o.length>3){o[2]*=c;o[3]*=c}else o[2]*=c}
 return o}}return null}
const e2=(x,y,p)=>p?Math.hypot((x-p[0])/p[2],(y-p[1])/p[3]):9;/* <1 inside the ellipse */
const LVT=[[4.05,0.45,0.95,0.2],[3.5,0.95,1.05,0.75],[2.5,1.05,1.1,0.72],[1.4,1.15,1.12,0.46],[0.2,1.25,1.12,0.33],[-1.0,1.4,1.08,0.4],[-1.9,1.75,0.98,0.75]];
const LV=[[4.05,0.42,0.72,0.12,0.14],[3.6,0.5,0.7,0.36,0.4],[2.6,0.55,0.76,0.44,0.38],[1.4,0.58,0.9,0.5,0.26],[0.2,0.66,0.95,0.56,0.2],[-1.0,0.85,0.92,0.6,0.24],[-1.9,1.25,0.68,0.6,0.38],[-2.6,1.6,0.32,0.55,0.55],[-3.3,1.72,0.02,0.36,0.42],[-4.3,1.72,-0.38,0.2,0.28],[-5.0,1.72,-0.42,0.05,0.08]];
const CD=[[4.1,0.95,0.55,0.25,0.3],[3.4,1.0,0.48,0.56,0.72],[2.5,1.05,0.55,0.5,0.6],[1.4,1.2,0.85,0.36,0.36],[0.3,1.36,1.05,0.25,0.22],[-0.8,1.56,1.05,0.18,0.15],[-1.75,1.82,0.9,0.1,0.09]];
const PU=[[3.45,2.0,-0.1,0.25,0.4],[2.6,2.3,0.0,0.45,0.9],[1.4,2.55,-0.1,0.5,1.1],[0.3,2.7,-0.2,0.46,1.05],[-0.6,2.8,-0.3,0.34,0.7],[-1.05,2.85,-0.4,0.12,0.28]];
const GP=[[2.35,1.98,-0.42,0.12,0.22],[1.5,1.9,-0.45,0.3,0.58],[0.6,1.95,-0.5,0.27,0.5],[0.3,2.0,-0.5,0.1,0.2]];
const CC=[[4.6,0,0.8,1.0,0.5],[4.0,0,0.95,1.2,0.62],[3.2,0,1.32,1.4,0.17],[0.0,0,1.36,1.45,0.14],[-2.2,0,1.2,1.4,0.18],[-2.7,0,0.75,1.35,0.42],[-3.25,0,0.6,1.0,0.3]];
/* tissue classes: 0 none (transparent), 1 white matter, 2 grey (striatum), 3 pallidum, 4 thalamus, 5 CSF, 6 callosum, 7 hippocampus/amygdala grey, 8 sulcus line */
let PART=0;function classify(x,y,z,vk){PART=0;const s=x>=0?1:-1,ax=Math.abs(x);
 /* core region, a little larger than the deep structures; outside it the existing cortex and white matter faces show */
 const core=Math.hypot(ax/3.5,(y+0.4)/2.75,(z-0.3)/4.7)<1&&!(ax>3.35&&y<-0.6);
 const hz=z>-2.4&&z<2.3,hx=2.48+0.06*z,hy=-2.85-0.22*z;const hip=hz?Math.hypot((ax-hx)/0.44,(y-hy)/0.34):9;
 const amy=Math.hypot((ax-2.5)/0.45,(y+3.1)/0.42,(z-2.9)/0.55);
 const thz=z>-2.5&&z<2.6;let thx=0,thy=0;if(thz){if(z<-1.4){const t=ss(-1.4,-2.5,z);thx=1.95+0.4*(1-t)*0+0.0;thx=hx+0.22+(1.7-hx-0.22)*t;thy=hy+0.42+(0.1-hy-0.42)*t}else{thx=hx+0.22;thy=hy+0.42}}
 const tho=thz?Math.hypot((ax-thx)/0.28,(y-thy)/0.1):9;
 const cing=Math.hypot((ax-0.55)/0.52,(y-1.86)/0.33);const cingZ=z>-2.6&&z<3.9;
 const hipN=hip<1.35||amy<1.3||tho<1.6||(cingZ&&cing<1.12);
 if(!core&&!hipN)return 0;
 /* ventricles (CSF) evaluated in their own scaled frame */
 const vx=vk.x,vy=vk.y,vz=vk.z;const vs=vx>=0?1:-1,vax=Math.abs(vx);
 const lv=prof(LV,vz);const cd=prof(CD,z);
 if(vz>-1.9?lvTri(vax,vy,vz):(lv&&e2(vax,vy,lv)<1&&vax>0.07)){if(!(cd&&e2(ax,y,cd)<1)){PART=5;return 5}}
 {const q3=1-((z-0.15)/2.2)**2-((y+0.52)/0.9)**4;if(q3>0&&Math.abs(vk.x3)<0.03+0.06*Math.sqrt(q3)){PART=6;return 5}}/* third ventricle, in its own frame: measured in the squeezed lateral ventricle's frame it appeared a second time beside the midline */
 if(tho<1&&vz>-2.5){PART=5;return 5}/* temporal horn */
 /* atrium (trigone) descending into the temporal horn: a rounded, slightly oblique body. With flat front and back ends it showed as a blue square on an axial slice */
 if(Math.hypot((vax-1.75+0.18*(vz+2.25))/0.3,(vy+0.6)/0.55,(vz+2.25)/0.62)<1){PART=5;return 5}
 /* fornix under the ventricle bodies */
 if(z>-2.2&&z<1.2&&Math.hypot((ax-0.16)/0.1,(y-0.66)/0.08)<1)return 1;
 /* corpus callosum, callosal sulcus and cingulate gyrus */
 const cc=prof(CC,z);if(cc&&ax<cc[2]&&Math.abs(y-cc[1])<cc[3]*(1-0.35*(ax/cc[2])**2)){PART=7;return 6}
 if(cingZ&&cc){const top=cc[1]+cc[3];if(ax<0.95&&y>top&&y<top+0.05)return 8;if(ax<0.045&&y>top)return 8;if(cing<1){PART=10;return (Math.hypot((ax-0.78)/0.36,(y-1.84)/0.085)<1)?1:2}}
 /* hippocampus with its dentate line, amygdala */
 if(hip<1){PART=8;const dx=ax-hx,dy=y-hy;const r=Math.hypot(dx/0.25,dy/0.18),an=Math.atan2(dy,dx);if(Math.abs(r-1)<0.2&&Math.cos(an-Math.PI)<0.55)return 1;if(dy>0.24&&Math.abs(dx)<0.36)return 1;return 7}
 if(amy<1){PART=9;return 7}
 /* caudate */
 if(cd&&e2(ax,y,cd)<1){PART=1;return 2}
 /* lentiform nucleus: globus pallidus medially, putamen laterally */
 const gp=prof(GP,z);if(gp&&e2(ax,y,gp)<1){PART=3;return 3}
 const pu=prof(PU,z);if(pu&&e2(ax,y,pu)<1){PART=2;return 2}
 /* claustrum: thin grey sheet beyond the external capsule */
 if(pu&&z>-0.8&&z<3.2&&y>-1.15&&y<0.95){const xc=pu[0]+pu[2]*Math.sqrt(Math.max(0,1-((y-pu[1])/pu[3])**2))+0.3;if(Math.abs(ax-xc)<0.04)return 2}
 /* striatal bridges across the anterior limb of the internal capsule */
 if(z>1.6&&z<3.6&&cd&&pu){const xa=cd[0]+cd[2]*0.7,xb=pu[0]-pu[2]*0.8;if(ax>xa&&ax<xb&&y>-0.5&&y<0.85&&Math.sin((y*1.0+ax*0.55)*26)>0.55)return 2}
 /* thalamus, flattened against the third ventricle */
 if(ax>0.075&&Math.hypot((ax-1.08)/0.98,(y+0.08)/1.08,(z+0.42)/1.78)<1){PART=4;return 4}
 return 1}
const PAL={};function pal(){const c=new THREE.Color();const g=new THREE.Color(SECCOL.gm),w=new THREE.Color(SECCOL.wm),f=new THREE.Color(SECCOL.csf);
 PAL[1]=w.clone();/* deep gray was as dark as the cortex ribbon and read as dark blobs; real deep nuclei are only a shade darker than white matter */PAL[2]=g.clone().lerp(w,0.5);PAL[3]=g.clone().lerp(w,0.76);PAL[4]=g.clone().lerp(w,0.62);PAL[5]=f.clone();PAL[6]=w.clone().lerp(new THREE.Color(0xf2c9d6),0.35);PAL[7]=g.clone().lerp(w,0.05);PAL[8]=g.clone().lerp(f,0.25)}
/* texture on its own plane, drawn just above the cut face, only inside the brain mask */
const DC={N:512,R:5.4,key:'',t:0,on:false};DC.data=new Uint8Array(DC.N*DC.N*4);const PT=new Uint8Array(DC.N*DC.N),CL=new Uint8Array(DC.N*DC.N),C0=new Uint8Array(DC.N*DC.N);DC.tex=new THREE.DataTexture(DC.data,DC.N,DC.N,THREE.RGBAFormat);DC.tex.magFilter=DC.tex.minFilter=THREE.LinearFilter;
const VS='varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const FS='uniform sampler2D map;uniform float csfOnly;varying vec2 vU;varying vec3 vW;float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}'+
 'void main(){vec4 c=texture2D(map,vU);if(c.a<0.5)discard;if(csfOnly>0.5&&c.b<c.r)discard;float n=vn(vW*3.0)*0.6+vn(vW*11.0)*0.4;gl_FragColor=vec4(c.rgb*(0.965+0.07*n),1.0);}';
function mk(order,csf){const m=new THREE.Mesh(new THREE.PlaneGeometry(2*DC.R,2*DC.R),new THREE.ShaderMaterial({uniforms:{map:{value:DC.tex},csfOnly:{value:csf?1:0}},vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide,depthTest:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8,
 stencilWrite:true,stencilWriteMask:0,stencilRef:0x80,stencilFuncMask:0x80,stencilFunc:THREE.EqualStencilFunc,stencilFail:THREE.KeepStencilOp,stencilZFail:THREE.KeepStencilOp,stencilZPass:THREE.KeepStencilOp}));
 m.renderOrder=order;m.layers.set(SECL);m.frustumCulled=false;m.userData.sec=1;m.visible=false;SECG.add(m);return m}
/* under the infarct overlay (rank 25) so stroke colours still show on the nuclei; ventricles are drawn again after it */
DC.m1=mk(1000+24*3+2,false);DC.m2=mk(1000+31*3+2,true);
function lvPos(){const o={};for(const v of VENT){const n=v.userData.name||'';if(/Left lateral/.test(n))o.L=v;else if(/Right lateral/.test(n))o.R=v;else if(/Third/.test(n))o.T=v}return o}
let LVP=null;
function ventScale(){const me=ME;const sh=Math.min(1,me.shift/1.0);const k=(typeof VSC!=='undefined'?VSC:1)*(1-0.5*me.effac)*(1-0.5*(me.overdrain||0));const r={};
 for(const sd of[1,-1]){let sx=k,sy=k,sz=1-0.15*me.effac;if(me.side){const ip=sd===me.side;if(ip){sx*=1-0.55*sh;sy*=1-0.3*sh}else{sx*=1+0.35*sh;sy*=1+0.2*sh}}r[sd]=[sx,sy,sz]}return r}
function build(st){st=st||1;if(!PAL[1])pal();LVP=LVP||lvPos();const n=clipPlane.normal,q=new THREE.Quaternion().setFromUnitVectors(SECZ,n);const d0=-clipPlane.constant;
 const C=V(0,-0.6,0.3);const c0=C.clone().addScaledVector(n,d0-C.dot(n)).addScaledVector(n,0.0025);const ax=V(1,0,0).applyQuaternion(q),ay=V(0,1,0).applyQuaternion(q);
 DC.m1.quaternion.copy(q);DC.m2.quaternion.copy(q);DC.m1.position.copy(c0);DC.m2.position.copy(c0);DC.m1.updateMatrixWorld();DC.m2.updateMatrixWorld();
 const N=DC.N,R=DC.R,D=DC.data,sc=ventScale();const W8=[PAL[1].r*255,PAL[1].g*255,PAL[1].b*255].map(Math.round);const mo=typeof meOn==='function'?meOn()||(LM&&LM.length):true;let any=0;const p=V(0,0,0);
 const P={1:LVP.L?LVP.L.position:V(0,0,0),[-1]:LVP.R?LVP.R.position:V(0,0,0)};const k3m=(typeof VSC!=='undefined'?VSC:1)*(1-0.5*ME.effac)*(1-0.5*(ME.overdrain||0));
 CL.fill(0);PT.fill(0);for(let j=0;j<N;j+=st)for(let i=0;i<N;i+=st){const t=4*(j*N+i);D[t]=W8[0];D[t+1]=W8[1];D[t+2]=W8[2];D[t+3]=0;const u=-R+(i+0.5)/N*2*R,v=-R+(j+0.5)/N*2*R;p.copy(c0).addScaledVector(ax,u).addScaledVector(ay,v);
  if(Math.abs(p.x)>3.9||p.y<-4.3||p.y>2.7||p.z<-5.4||p.z>4.9)continue;
  /* invert the mass-effect field: find the undeformed point that moved here */
  let x=p.x,y=p.y,z=p.z;if(mo){/* with a large shift three rounds left the answer a millimeter or two off: thin strips of ventricle in the wrong place */for(let it=0;it<12;it++){const d=DF(x,y,z,0,Math.sign(x)||1),nx=p.x-d[0],ny=p.y-d[1],nz=p.z-d[2],e=Math.abs(nx-x)+Math.abs(ny-y)+Math.abs(nz-z);x=nx;y=ny;z=nz;if(e<0.006)break}}
  /* a squeezed ventricle narrows toward the septum and flattens up against the corpus callosum; scaled about the moved 3D mesh it landed inside the thalamus */const sd=x>=0?1:-1,S=sc[sd];const yA=S[1]<1?1.08:-1.0;const vk={x:x/S[0],y:yA+(y-yA)/S[1],z:0.3+(z-0.3)/S[2]};
  vk.x3=x/Math.max(0.3,k3m);if(Math.abs(x)<0.3)vk.x=vk.x3;
  const c=classify(x,y,z,vk);CL[j*N+i]=c;PT[j*N+i]=PART?PART*2+(x>=0?1:0):0;if(mo)C0[j*N+i]=classify(p.x,p.y,p.z,{x:p.x,y:p.y,z:p.z,x3:p.x})===5?1:Math.abs(p.x)<R/N*1.0&&p.y>-3.4&&p.y<2.6?2:0;if(!c)continue;const col=PAL[c];D[t]=Math.round(col.r*255);D[t+1]=Math.round(col.g*255);D[t+2]=Math.round(col.b*255);D[t+3]=255;any++}
 /* while the brain is moving only every second point is worked out (four times less work) and copied to its neighbors; the full picture is drawn once it rests */
 if(st===2)for(let j=0;j<N;j+=2)for(let i=0;i<N;i+=2){const q=j*N+i,t=4*q;for(const o of [1,N,N+1]){const u=4*(q+o);D[u]=D[t];D[u+1]=D[t+1];D[u+2]=D[t+2];D[u+3]=D[t+3];CL[q+o]=CL[q];C0[q+o]=C0[q]}}
 /* a thin darker line wherever two kinds of tissue meet, so each nucleus and the ventricle wall read as drawn anatomy and not as flat blobs */
 for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const q=j*N+i,c=CL[q];if(!c)continue;const a1=CL[q+1],a2=CL[q+N];if((a1&&a1!==c)||(a2&&a2!==c)){const t=4*q,k=c===5||a1===5||a2===5?0.6:0.64;D[t]=D[t]*k|0;D[t+1]=D[t+1]*k|0;D[t+2]=D[t+2]*k|0}}
 /* where the ventricles and the midline were before anything moved: a dashed dark blue outline, drawn only where they have left it */
 let gh=0;if(mo&&(ME.shift>0.15||ME.hydro>0.1||ME.effac>0.25||ME.central>0.1)){for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const q=j*N+i,v=C0[q];if(!v)continue;let on=false;
   if(v===1){if((C0[q+1]!==1||C0[q-1]!==1||C0[q+N]!==1||C0[q-N]!==1)&&((i+j)>>3&1)&&CL[q]!==5&&CL[q+2]!==5&&CL[q-2]!==5&&CL[q+2*N]!==5&&CL[q-2*N]!==5)on=true}
   else if(ME.shift>0.15&&(j>>3&1))on=true;
   if(on){for(const o of [0,1,N,N+1]){if(!CL[q+o]&&v===1)continue;const t=4*(q+o);D[t]=22;D[t+1]=52;D[t+2]=112;D[t+3]=255}gh++}}}
 DC.ghost=gh>40;C0.fill(0);
 /* where each named part sits on this cut, for the dot-and-line labels: the point of the part nearest its own middle (the middle of a C-shaped part can lie outside it) */
 {const A={};for(let j=0;j<N;j+=2)for(let i=0;i<N;i+=2){const k=PT[j*N+i];if(!k)continue;const a=A[k]||(A[k]=[0,0,0]);a[0]+=i;a[1]+=j;a[2]++}
  const B={};for(let j=0;j<N;j+=2)for(let i=0;i<N;i+=2){const k=PT[j*N+i];if(!k)continue;const a=A[k],e=(i-a[0]/a[2])**2+(j-a[1]/a[2])**2,b=B[k];if(!b||e<b[2])B[k]=[i,j,e]}
  const C={};for(const k in B){const u=-R+(B[k][0]+0.5)/N*2*R,v=-R+(B[k][1]+0.5)/N*2*R;C[k]={p:c0.clone().addScaledVector(ax,u).addScaledVector(ay,v),n:A[k][2]*4}}DC.cent=C}
 DC.tex.needsUpdate=true;return any>0}
DC.cost=0;function sync(){if(!SEC.on||typeof secActive!=='function'||!secActive()||!G.deep.visible||(window.CUTREAL&&CUTREAL.volOn&&CUTREAL.volOn.value>0)/* the scan itself shows the deep anatomy (cutreal.js) */){DC.m1.visible=DC.m2.visible=false;DC.on=false;restore();return}
 const k=clipPlane.normal.toArray().map(x=>x.toFixed(3)).join()+clipPlane.constant.toFixed(3)+'|'+['shift','uncal','central','effac','hydro','side','bulge','overdrain'].map(a=>(+ME[a]||0).toFixed(3)).join()+'|'+(typeof VSC!=='undefined'?VSC:1)+'|'+(LM?LM.length:0);
 const now=performance.now();if(k!==DC.key){if(now-DC.t>Math.max(70,DC.cost*1.5)){const first=!DC.key;DC.key=k;DC.t=now;DC.on=DC.ok=build(first?1:2);DC.fine=first;DC.cost=performance.now()-now}}else if(!DC.fine&&now-DC.t>220){DC.on=DC.ok=build(1);DC.fine=true;DC.t=performance.now()}
 /* the same slice came back (Back, then Next): the picture painted for it is still good. Without this the painted anatomy stayed off and the old blobs showed */
 if(k===DC.key&&DC.ok)DC.on=true;
 DC.m1.visible=DC.m2.visible=DC.on;hideOld(DC.on)}
/* the old blob faces for deep nuclei (rank 20) and ventricles (rank 30) still clear the stencil but draw nothing */
const OLD=[20,30];function hideOld(on){for(const r of OLD){const p=SEC.planes.get(r);if(!p)continue;const m=p.material;if(on){if(m.colorWrite||m.depthWrite){m.colorWrite=false;m.depthWrite=false;m.userData.dcHid=1}}else if(m.userData.dcHid){m.colorWrite=true;m.depthWrite=true;m.userData.dcHid=0}}}
function restore(){hideOld(false)}
{const _r=secRegister;secRegister=function(){const r=_r.apply(this,arguments);if(DC.on)hideOld(true);return r}}
/* slice insets use other planes: show them the old faces for that render */
if(typeof renderSlice==='function'){const _rs=renderSlice;renderSlice=function(){const a=DC.m1.visible;DC.m1.visible=DC.m2.visible=false;hideOld(false);try{_rs.apply(this,arguments)}finally{DC.m1.visible=DC.m2.visible=a;if(a)hideOld(true)}}}
(function loop(){try{sync()}catch(e){console.error(e);DC.m1.visible=DC.m2.visible=false}requestAnimationFrame(loop)})();
/* the cut-face grey matter a little rosier and the white matter less chalky, still clearly pink */
SECCOL.gm=0xa65d75;SECCOL.deep=0xa65d75;SECCOL.wm=0xe0abbb;for(const[r,p]of SEC.planes){const c={10:SECCOL.gm,11:SECCOL.wm,13:SECCOL.wm,20:SECCOL.deep}[r];if(c)p.material.uniforms.col.value.setHex(c)}
if(typeof SECHM!=='undefined')SECHM.uniforms.col.value.setHex(SECCOL.wm);
{const _sp=secPlane;secPlane=function(rank,hex,g,mode){if(rank===10)hex=SECCOL.gm;else if(rank===11||rank===13)hex=SECCOL.wm;return _sp.call(this,rank,hex,g,mode)}}
window.DEEPCUT=DC;
})();
