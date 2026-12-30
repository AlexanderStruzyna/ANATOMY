/* ===== brainlook.js: what makes the brain simulator look like a real brain (loaded before the scene is built).
   1 courses   every named vessel gets its real course (brainves.js: surface vessels lie in the grooves they are named for,
               the vessels of the base in the free space under the brain)
   2 walls     a vessel is one closed tube that tapers, with round ends, or a cut end where the neck stops; real3d.js gives it its wall
   3 blood     soft streaks that run along inside the wall as fast as the blood flows (no beads): one small picture holds the state of
               every vessel, the graphics chip does the rest
   Colors here are written the way they show on the screen (three.js r128, no color management). ===== */
const BL=(()=>{
 const BV=window.BRAINVES||{};
 /* ---------- 1. courses ---------- */
 const vec=p=>V(p[0],p[1],p[2]);
 /* the real course of a vessel, or null. e.vor: its part on the surface (which gyri it feeds, and what hides together with a half) */
 function course(e){const b=BV[e.id];if(!b)return false;e.pts=b.p.map(vec);e.vor=e.vor&&b.v?e.pts.slice(b.v[0],b.v[1]):null;e.r0=b.r0;e.r1=b.r1;return true}
 /* the corners of the vessel map, from the ends of the courses */
 function nodes(){const set=new Set();for(const e of E)if(BV[e.id]&&N[e.b]&&!set.has(e.b)){N[e.b]=e.pts[e.pts.length-1].clone();set.add(e.b)}
  for(const e of E)if(BV[e.id]&&N[e.a]&&!set.has(e.a)){N[e.a]=e.pts[0].clone();set.add(e.a)}}
 /* named side branches, three on every surface artery */
 function twigs(e,t){const b=BV[e.id+'@'+Math.round(t*100)];return b?{pts:b.p.map(vec),r0:b.r0,r1:b.r1}:null}
 /* where the segments C1 to C7 of the carotid begin and end (share of its length) */
 function icaParts(){const P=EI.L_ICA.curve.getSpacedPoints(400),up=y=>{const i=P.findIndex(p=>p.y>=y);return i<0?1:i/400};let o=0;const q=EI.L_oph.pts[0];P.forEach((p,i)=>{if(p.distanceTo(q)<P[o].distanceTo(q))o=i});
  return[0,up(-8.5),up(-7.0),up(-6.4),Math.min(o/400-0.03,up(-5.75)),o/400,1]}
 /* places every d cm along a line of points */
 function even(P,d){const o=[P[0].clone()];let w=d;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=a.distanceTo(b);while(w<=L){o.push(a.clone().lerp(b,w/L));w+=d}w-=L}o.push(P[P.length-1].clone());return o}
 /* Which artery and which vein serve every point of the cortex: worked out beforehand by tools/brain/map.mjs (brainmap.bin, loaded with the model), because
    it is the longest single job of the start. The file holds a sum over the model and all courses; if it does not fit any more, map() says null, the page
    works it out itself, and made() keeps the answer for the tool. File: length of the text, text {sum, reg, ven, n}, then per half n bytes each: place in
    `reg`, closeness to the next territory (0 to 255), place in `ven` */
 let MAPH=null;const MADE={},SUM={};
 const word=t=>{let h=7;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return h};
 function sum(A,f,h){const W={};for(let i=0;i<A.length;i++)h=(Math.imul(h,33)^(f&&i%4===3?W[A[i]]||(W[A[i]]=word(f(A[i]))):Math.round(A[i]*200)))|0;return h}
 function map(S,base,PT,vv){let h=sum(base,0,5381);for(const A of PT)h=sum(A,r=>REG[r].key,h);h=SUM[S]=sum(vv,i=>E[i].id,h)>>>0;if(!BRAIN_MAP)return null;
  if(!MAPH){const n=new DataView(BRAIN_MAP).getUint32(0,true);MAPH=JSON.parse(new TextDecoder().decode(new Uint8Array(BRAIN_MAP,4,n)));MAPH.at=4+n}
  if(MAPH.sum[S]!==h){console.warn('brainmap.bin is older than the model or the vessels: run tools/brain/map.mjs');return null}
  const n=MAPH.n[S],o=MAPH.at+(S==='L'?0:3*MAPH.n.L),g=k=>new Uint8Array(BRAIN_MAP,o+k*n,n),R=MAPH.reg.map(id=>REGI[id]),W=MAPH.ven.map(id=>EI[id].idx),r=g(0),v=g(2),reg=new Int16Array(n),ven=new Int16Array(n);
  for(let i=0;i<n;i++){reg[i]=R[r[i]];ven[i]=W[v[i]]}return{reg,ws:g(1),ven}}
 function made(S,reg,ws,ven){MADE[S]={reg:Array.from(reg,r=>REG[r].key+'_'+REG[r].side),ws:Array.from(ws,w=>Math.min(255,Math.round(w*32)*8)),ven:Array.from(ven,i=>E[i].id),sum:SUM[S]}}
 /* which point is nearest? A: x, y, z, number, x, y, ... The points lie in boxes (cm wide), and the boxes are searched from the inside out.
    Answer: [number, distance], the same two places every time */
 function finder(A,wide){const w=wide||1,m=A.length/4,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<A.length;i+=4)for(let k=0;k<3;k++){if(A[i+k]<lo[k])lo[k]=A[i+k];if(A[i+k]>hi[k])hi[k]=A[i+k]}
  const[lx,ly,lz]=lo,[nx,ny,nz]=[0,1,2].map(k=>Math.max(1,Math.floor((hi[k]-lo[k])/w)+1)),St=new Int32Array(nx*ny*nz+1),Li=new Int32Array(m),bx=new Int32Array(m);
  for(let i=0;i<m;i++)St[(bx[i]=Math.floor((A[i*4]-lx)/w)+nx*(Math.floor((A[i*4+1]-ly)/w)+ny*Math.floor((A[i*4+2]-lz)/w)))+1]++;for(let i=1;i<St.length;i++)St[i]+=St[i-1];const at=St.slice();for(let i=0;i<m;i++)Li[at[bx[i]]++]=i*4;
  const out=[-1,1e9],top=Math.max(nx,ny,nz)+1;return(x,y,z)=>{let b=1e18,bi=-1;const px=(x-lx)/w,py=(y-ly)/w,pz=(z-lz)/w,cx=clamp(Math.floor(px),0,nx-1),cy=clamp(Math.floor(py),0,ny-1),cz=clamp(Math.floor(pz),0,nz-1);
   for(let r=0;r<=top;r++){for(let c=Math.max(0,cz-r),c1=Math.min(nz-1,cz+r);c<=c1;c++)for(let q=Math.max(0,cy-r),q1=Math.min(ny-1,cy+r);q<=q1;q++){const st=!r||Math.abs(c-cz)===r||Math.abs(q-cy)===r?1:2*r;for(let a=cx-r;a<=cx+r;a+=st){if(a<0||a>=nx)continue;const k=a+nx*(q+ny*c);
      for(let j=St[k];j<St[k+1];j++){const i=Li[j],dx=A[i]-x,dy=A[i+1]-y,dz=A[i+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<b){b=d;bi=A[i+3]}}}}
     const e=(Math.min(px-cx,cx+1-px,py-cy,cy+1-py,pz-cz,cz+1-pz)+r)*w;if(e>0&&e*e>=b)break}        /* nothing in the next shell of boxes can be nearer than e */
   out[0]=bi;out[1]=Math.sqrt(b);return out}}
 /* ---------- 2. walls ---------- */
 /* places along a course, close together: position, direction, way from the start */
 function dense(c,step){const P=c.points,S=[];for(let i=0;i<P.length-1;i++){const m=Math.max(2,Math.ceil(P[i].distanceTo(P[i+1])/step));for(let k=0;k<m;k++)S.push(c.getPoint((i+k/m)/(P.length-1)))}S.push(P[P.length-1].clone());
  const n=S.length,L=new Float32Array(n),D=[];for(let i=1;i<n;i++)L[i]=L[i-1]+S[i].distanceTo(S[i-1]);for(let i=0;i<n;i++){const d=S[Math.min(n-1,i+1)].clone().sub(S[Math.max(0,i-1)]);D.push(d.lengthSq()>1e-12?d.normalize():D.length?D[D.length-1].clone():V(0,1,0))}return{S,L,D,n,len:L[n-1]}}
 const AX=[V(1,0,0),V(0,1,0),V(0,0,1)],AW=[-0.4,-0.65,-0.9];
 /* curve: the course; rf(t): radius at the share t of its length; o.id: number of the vessel (for its blood); o.sides; o.cut: 1 the start, 2 the end is cut open, 3 both; o.flat: the same for a solid cord (cut nerve) */
 function tube(curve,rf,o){o=o||{};const q=dense(curve,0.06),R=o.sides||10,rg=[];let last=0,turn=0;const big=Math.max(rf(0),rf(1),rf(0.5)),far=o.fine||Math.max(0.16,Math.min(0.34,big*2.2));
  const ring=(i,r,z,m)=>rg.push([i,r,z,m]);          // [place, radius, shifted along the course, 1 wall, 0.5 cut edge, 0 inside]
  const end=(i,s,cut,flat)=>{const r=rf(q.L[i]/q.len),f=flat?[[0,0.02,0.5],[0,0.95,0.5],[-0.07,1,1]].map(([z,k,m])=>[i,r*k,s*r*z,m]):cut?[[1.5,0.05,0],[1.5,0.70,0],[0,0.76,0],[0,0.76,0.5],[0,1,0.5]].map(([z,k,m])=>[i,r*k,s*r*z,m]):[[-1,0.02,1],[-0.86,0.5,1],[-0.5,0.866,1]].map(([z,k,m])=>[i,r*k,s*r*z,m]);if(s<0)f.reverse();f.forEach(a=>ring(...a))};
  end(0,1,o.cut&1,o.flat&1);ring(0,rf(0),0,1);
  for(let i=1;i<q.n-1;i++){turn+=Math.acos(clamp(q.D[i].dot(q.D[i-1]),-1,1));if(turn>(big>0.12?0.11:0.2)||q.L[i]-q.L[last]>far){if(q.L[i]-q.L[last]>0.4*Math.min(far,0.2)&&q.len-q.L[i]>0.03){ring(i,rf(q.L[i]/q.len),0,1);last=i;turn=0}}}
  ring(q.n-1,rf(1),0,1);end(q.n-1,-1,o.cut&2,o.flat&2);
  /* the axis that the course never runs along: the frame of the wall picture is built from it (real3d.js, section 5) */
  let ax=0,bv=9;AX.forEach((a,k)=>{let m=0;for(const d of q.D)m=Math.max(m,Math.abs(d.dot(a)));if(m<bv){bv=m;ax=k}});
  const nr=rg.length,nv=nr*R,pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),fx=new Int8Array(nv*4),fq=new Float32Array(nv*3),ft=new Uint8Array(nv),af=new Float32Array(nv*4),ix=[];
  let n=(Math.abs(q.D[0].y)<0.9?V(0,1,0):V(1,0,0));n.addScaledVector(q.D[0],-n.dot(q.D[0])).normalize();let at=0;const b=V(),t=V(),u=V(),w=V();
  for(let j=0;j<nr;j++){const[i,r,z,m]=rg[j],d=q.D[i];while(at<i){at++;n.addScaledVector(q.D[at],-n.dot(q.D[at])).normalize()}b.crossVectors(d,n);
   t.crossVectors(d,AX[ax]).normalize();w.crossVectors(t,d);const s=q.L[i]+z,p=q.S[i],full=rf(q.L[i]/q.len);
   const slope=m===1&&z?-z/full:0,co=Math.sqrt(Math.max(0,1-slope*slope));
   for(let k=0;k<R;k++){const a=k/R*2*Math.PI,ca=Math.cos(a),sa=Math.sin(a),v=j*R+k,v3=v*3,v4=v*4;u.set(n.x*ca+b.x*sa,n.y*ca+b.y*sa,n.z*ca+b.z*sa);
    pos[v3]=p.x+d.x*z+u.x*r;pos[v3+1]=p.y+d.y*z+u.y*r;pos[v3+2]=p.z+d.z*z+u.z*r;
    if(m===1){nor[v3]=u.x*co-d.x*slope;nor[v3+1]=u.y*co-d.y*slope;nor[v3+2]=u.z*co-d.z*slope}else if(m===0.5){const g=j<nr/2?-1:1;nor[v3]=d.x*g;nor[v3+1]=d.y*g;nor[v3+2]=d.z*g}else{nor[v3]=-u.x;nor[v3+1]=-u.y;nor[v3+2]=-u.z}
    fx[v4]=d.x*127;fx[v4+1]=d.y*127;fx[v4+2]=d.z*127;fx[v4+3]=AW[ax]*127;fq[v3]=u.dot(t)*r;fq[v3+1]=s;fq[v3+2]=u.dot(w)*r;ft[v]=Math.min(255,Math.max(1,full/0.35*255));
    af[v4]=o.id||0;af[v4+1]=s;af[v4+2]=ca*m;af[v4+3]=sa*m}
   if(j)for(let k=0;k<R;k++){const a=(j-1)*R+k,c=(j-1)*R+(k+1)%R,e=a+R,f=c+R;ix.push(a,c,e,e,c,f)}}
  const g=new THREE.BufferGeometry(),A=(k,a,z,nn)=>g.setAttribute(k,new THREE.BufferAttribute(a,z,!!nn));A('position',pos,3);A('normal',nor,3);A('r3dAx',fx,4,1);A('r3dQ',fq,3);A('r3dT',ft,1,1);A('aF',af,4);g.setIndex(nv>65535?new THREE.BufferAttribute(new Uint32Array(ix),1):new THREE.BufferAttribute(new Uint16Array(ix),1));
  g.__r3dAx=3;g.userData.ring=R;g.computeBoundingSphere();return g}
 /* vessels of the neck that end where the model ends */
 const CUTS={CCA:1,VA2:1,IJV:2,ECA:0,STA:2,MAX:2,oph:2};
 const sides=r=>r>0.12?16:r>0.075?12:r>0.045?10:7;
 /* taper of a vessel as a share of its named radius; vessels without a real course keep the old one */
 const taper=e=>{if(e.r0){const a=e.r0/e.r,b=(e.r1-e.r0)/e.r;return t=>a+b*t}const k=e.deco?0.55:e.vor?0.4:e.kind==='vein'?-0.15:0.08;return t=>1-k*t};
 function vessel(e,r,shape){const k=taper(e),f=shape?t=>r*k(t)*shape(t):t=>r*k(t);return tube(e.curve,f,{id:e.idx,sides:sides(e.r)+(r>e.r*1.5?4:0),cut:CUTS[e.id.replace(/^[LR]_/,'')]||0,fine:shape?0.07:0})}
 /* ---------- 3. blood ---------- */
 const U={blS:{value:null},blN:{value:1},blK:{value:1}};let ST=null;
 const NOISE='float blh(vec3 p){p=fract(p*vec3(0.1031,0.1030,0.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}\nfloat blv(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.0-2.0*f);i.x=mod(i.x,32.0);float x=mod(i.x+1.0,32.0);\n return mix(mix(mix(blh(i),blh(vec3(x,i.yz)),f.x),mix(blh(i+vec3(0,1,0)),blh(vec3(x,i.y+1.0,i.z)),f.x),f.y),mix(mix(blh(i+vec3(0,0,1)),blh(vec3(x,i.y,i.z+1.0)),f.x),mix(blh(i+vec3(0,1,1)),blh(vec3(x,i.yz+1.0)),f.x),f.y),f.z);}\n';
 /* x how far the blood has moved (cm), y how much flows (1 = normal), z 1 vein, w how clearly the streaks show */
 const LOOK='varying vec4 vBl;varying vec4 vBs;\n#ifdef R3D_NZ\n#define BLN(p) texture(r3dNz,((p)+0.5)*0.03125).x\n#else\n'+NOISE+'#define BLN(p) blv(p)\n#endif\n';
 function blood(m,key){m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
   sh.vertexShader='attribute vec4 aF;uniform sampler2D blS;uniform float blN;varying vec4 vBl;varying vec4 vBs;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBl=aF;vBs=texture2D(blS,vec2((aF.x+0.5)/blN,0.5));');
   sh.fragmentShader='uniform float blK;\n'+sh.fragmentShader.replace('#include <common>','#include <common>\n'+LOOK)
    .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n{float bm=length(vBl.zw),bv=min(vBs.z,1.0),bd=step(1.5,vBs.z);diffuseColor.rgb*=mix(vec3(0.66,0.36,0.37),mix(vec3(0.60,0.52,0.62),vec3(0.66,0.58,0.60),bd),bv);\n if(bd>0.5&&bm>0.76){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.47,0.36,0.40),0.50);roughnessFactor=mix(roughnessFactor,0.70,0.6);}\n if(bm<0.76){vec3 cw=mix(vec3(0.80,0.50,0.46),vec3(0.58,0.46,0.56),bv),cl=mix(vec3(0.27,0.022,0.030),vec3(0.105,0.030,0.085),bv);diffuseColor.rgb=mix(cl,cw,smoothstep(0.24,0.30,bm));roughnessFactor=mix(0.24,0.62,step(0.27,bm));}\n'+
     ' else if(blK*vBs.w>0.001){vec3 q=vec3((vBl.y-vBs.x)*1.55,vBl.zw*1.45+vBl.x*3.7);float s=BLN(q)*0.62+BLN(vec3((vBl.y-vBs.x*0.8125)*3.2+11.0,vBl.zw*2.3+vBl.x*5.1))*0.38;s=smoothstep(0.40,0.70,s);float k=blK*vBs.w;\n  diffuseColor.rgb=mix(diffuseColor.rgb*(1.0-0.24*k),mix(diffuseColor.rgb*1.22+mix(vec3(0.085,0.020,0.012),vec3(0.030,0.040,0.090),bv),diffuseColor.rgb,0.0),s*k+(1.0-k)*0.0);}\n}')};
  m.customProgramCacheKey=()=>'bl'+key;return m}
 const SINUS=/^(SSS\d|STR|ISS)$|^[LR]_(TSa|TSb|SIG|SPS|IPS)$/;
 /* once per picture: move the blood. show(e): do its streaks show at all? */
 function step(dt,pulse,on,strong){if(!ST){U.blN.value=Math.max(1,E.length);ST=new Float32Array(U.blN.value*4);const t=U.blS.value=new THREE.DataTexture(ST,U.blN.value,1,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;for(const e of E){ST[e.idx*4]=(e.idx*7.31)%20;ST[e.idx*4+2]=e.kind!=='vein'?0:SINUS.test(e.id)?2:1}}
  U.blK.value=on?strong:0;if(!on)return;
  for(const e of E){const i=e.idx*4,v=e.kind==='vein',F=v?VFL:FL,R=F.R[e.idx],D=F.D[e.idx],still=R<0.06||D===0||e.willis&&Math.abs(R-1)<0.03;
   if(!still)ST[i]=(ST[i]+D*dt*(v?1.3:2.6*pulse)*Math.min(1.2,R)+640)%640;ST[i+1]=R;ST[i+3]=still?0:Math.min(1,0.35+0.65*R)}
  U.blS.value.needsUpdate=true}
 /* ---------- 4. the fine net ---------- */
 /* About 10,000 fine arteries and veins of the pia (brainnet.bin, thickest first), too thin for tubes: ribbons that turn toward the eye and
    are shaded like round threads. Where a thread is thinner than a point of the screen it is drawn one point wide and lets the brain through
    as much as it was widened. Its points lie in a picture, so the net can follow a brain that is pushed aside. Every thread knows which named
    vessel feeds or drains it: behind a clot the net runs pale and empty, or dark. */
 const W=256,NU={tP:{value:null},uT:{value:[W,1]},uPx:{value:0.001},uA:{value:1},...U};let NET=null;
 const NV=`uniform sampler2D tP,blS;uniform vec2 uT;uniform float blN,uPx;attribute vec2 aF;varying float vU,vA,vL,vR;varying vec3 vS,vE,vP;varying vec4 vBs;
#include <common>
#include <clipping_planes_pars_vertex>
vec4 at(float i){float r=floor((i+0.5)/uT.x);return texture2D(tP,vec2((i+0.5-r*uT.x)/uT.x,(r+0.5)/uT.y));}
void main(){vec4 p=at(position.x);vec3 a=position.z<-0.5?p.xyz:at(position.x-1.0).xyz,b=position.z>0.5?p.xyz:at(position.x+1.0).xyz;
 vec4 mvPosition=modelViewMatrix*vec4(p.xyz,1.0);vec3 t=(modelViewMatrix*vec4(b-a,0.0)).xyz;vE=normalize(-mvPosition.xyz);vS=cross(t,vE);vS/=max(length(vS),1e-5);
 vBs=texture2D(blS,vec2((aF.x+0.5)/blN,0.5));float r=p.w*mix(0.72,1.0,smoothstep(0.1,0.6,vBs.y)),m=max(r,-mvPosition.z*uPx*0.55);vA=r/m;vR=r;vU=position.y;vL=aF.y;
 mvPosition.xyz+=vS*(position.y*m)+vE*(r+0.022);vP=mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;
#include <clipping_planes_vertex>
}`,NF=`uniform float blK,uA,blN;varying float vU,vA,vL,vR;varying vec3 vS,vE,vP;varying vec4 vBs;
#include <common>
#include <clipping_planes_pars_fragment>
void main(){
#include <clipping_planes_fragment>
 float c=sqrt(max(0.0,1.0-vU*vU)),big=smoothstep(0.008,0.03,vR);vec3 n=normalize(vS*vU+vE*c),l=vec3(-0.40,0.72,0.57);
 vec3 a=mix(vec3(0.62,0.075,0.085),mix(vec3(0.80,0.40,0.37),vec3(0.66,0.10,0.10),c),big),v=mix(vec3(0.33,0.20,0.36),mix(vec3(0.47,0.41,0.56),vec3(0.27,0.20,0.40),c),big);
 a=mix(vec3(0.62,0.50,0.48),mix(vec3(0.74,0.40,0.22),a,smoothstep(0.3,0.8,vBs.y)),smoothstep(0.05,0.3,vBs.y));v=mix(vec3(0.16,0.09,0.20),v,smoothstep(0.1,0.6,vBs.y));
 vec3 q=mix(a,v,min(vBs.z,1.0));float d=max(0.0,dot(n,l));q*=0.60+0.52*d;float h=max(0.0,dot(reflect(-l,n),vE));q+=vec3(1.0,0.95,0.90)*(0.55*pow(h,38.0)*big);
 float w=vA*smoothstep(1.0,0.72,abs(vU)*(1.0-0.25*vA));if(w*uA<0.03)discard;gl_FragColor=vec4(q,w*uA);}`;
 function net(buf,share){const D=new DataView(buf),nc=D.getUint32(0,true),np=D.getUint32(4,true),ln=D.getUint32(8,true),names=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,12,ln)));let o=12+ln;
  /* start of every thread in 1/1000 cm, its steps in 1/250 cm, its radius at both ends in 1/3000 cm */
  const A=new Int16Array(buf,o,3*nc);o+=6*nc;const[cn,sf,nm,ra,rb]=[0,1,2,3,4].map(k=>new Uint8Array(buf,o+k*nc,nc)),ns=np-nc;o+=5*nc;const Q=[0,1,2].map(k=>new Int8Array(buf,o+k*ns,ns));
  const H=Math.ceil(np/W),P=new Float32Array(W*H*4);for(let c=0,i=0,j=0;c<nc;c++){const n=cn[c];let x=A[c],y=A[nc+c],z=A[2*nc+c];for(let k=0;k<n;k++,i++){if(k){x+=4*Q[0][j];y+=4*Q[1][j];z+=4*Q[2][j++]}P[i*4]=x/1000;P[i*4+1]=y/1000;P[i*4+2]=z/1000;P[i*4+3]=(ra[c]+(rb[c]-ra[c])*k/(n-1||1))/3000}}
  const tx=NU.tP.value=new THREE.DataTexture(P,W,H,THREE.RGBAFormat,THREE.FloatType);tx.minFilter=tx.magFilter=THREE.NearestFilter;tx.needsUpdate=true;NU.uT.value=[W,H];
  const mat=new THREE.ShaderMaterial({name:'pial net',uniforms:NU,vertexShader:NV,fragmentShader:NF,clipping:true,clippingPlanes:CLIPS,clipIntersection:WED,side:THREE.DoubleSide,alphaToCoverage:true});
  const L=Array.from({length:6},()=>({p:[],f:[],i:[]})),use=Math.round(nc*share);let i0=0;
  for(let c=0;c<nc;c++){const n=cn[c];if(c<use){const g=L[sf[c]],id=EI[names[nm[c]]]?EI[names[nm[c]]].idx:0;let s=(c*1.37)%20;for(let k=0;k<n;k++){const i=i0+k,j=i*4;if(k)s+=Math.hypot(P[j]-P[j-4],P[j+1]-P[j-3],P[j+2]-P[j-2]);const e=k===0?-1:k===n-1?1:0,b=g.p.length/3;g.p.push(i,-1,e,i,1,e);g.f.push(id,s,id,s);if(k<n-1)g.i.push(b,b+2,b+1,b+1,b+2,b+3)}}i0+=n}
  const M=L.map((g,k)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(g.p),3));q.setAttribute('aF',new THREE.BufferAttribute(new Float32Array(g.f),2));q.setIndex(new THREE.BufferAttribute(new Uint32Array(g.i),1));q.boundingSphere=new THREE.Sphere(V(0,-1,0),14);q.__far=null;      // (its numbers are no places: far3d.js must not simplify it)
   
   const m=new THREE.Mesh(q,mat);m.name='pial net';m.frustumCulled=false;m.raycast=()=>{};m.userData={ghost:true,net:k};(k&1?G.vein:G.art).add(m);
   m.onBeforeRender=(r,sc,cam)=>{const rt=r.getRenderTarget(),h=rt?rt.height:r.domElement.height;NU.uPx.value=cam.isPerspectiveCamera?2*Math.tan(cam.fov*Math.PI/360)/cam.zoom/h:0;mat.uniformsNeedUpdate=true};return m});
  NET={P,base:P.slice(),np,tx,M,mat,near:null,was:false,cn,sf,nc};sync();moved()}
 /* light mode draws without smooth edges: there a thin thread is blended in as much as it is thinner than a point (else a hard scribble), and the thinnest stay away */
 const plainEdge=()=>window.Real3D&&typeof Real3D.look==='boolean'?!Real3D.look:!renderer.getContext().getContextAttributes().antialias;
 function edge(){const l=plainEdge(),m=NET.mat;if(NET.light===l)return;NET.light=l;m.transparent=l;m.depthWrite=!l;m.alphaToCoverage=!l;m.needsUpdate=true;for(const o of NET.M)o.geometry.setDrawRange(0,l?Math.floor(o.geometry.index.count/3*0.6)*3:Infinity)}
 /* what the net shows with: the solid surface of its half and the named vessels on it */
 function sync(){if(!NET)return;edge();const cx=G.cortex.visible;for(let k=0;k<6;k++){const S='LR'[k>>1],m=k<4?HEM[S].sim.mesh:CBL.mesh,o=k<4?cx:G.cbl.visible,mt=m.material,ids=k&1?['_bv2','_bv4','_TRO','_LAB']:['_mCent','_mAng','_acav1','_mPref'];
   NET.M[k].visible=o&&m.visible&&!(mt.transparent&&mt.opacity<0.7)&&(k>3||ids.some(i=>EI[S+i].mesh.visible))}}
 /* the pie wedge takes its vessels with it: without this they hung in the air where the brain was gone */
 let WED=false;
 function wedge(on){if(on===WED)return;WED=on;const L=Object.values(VM);if(NET)L.push(NET.mat);for(const m of L){if(m!==(NET&&NET.mat))m.clippingPlanes=on?CLIPS:null;m.clipIntersection=on;m.needsUpdate=true}}
 /* the brain has been pushed: every point of the net goes with the nearest point of the surface */
 function moved(){if(!NET)return;const T=[HEM.L.geo,HEM.R.geo,CBL.mesh.geometry],B=[HEM.L.base,HEM.R.base,CBL.mesh.userData.def?CBL.mesh.userData.def.base:T[2].attributes.position.array];
  let any=0;for(let k=0;k<3&&!any;k++){const a=T[k].attributes.position.array,b=B[k];for(let i=0;i<b.length;i+=291)if(Math.abs(a[i]-b[i])>0.003||Math.abs(a[i+1]-b[i+1])>0.003||Math.abs(a[i+2]-b[i+2])>0.003){any=1;break}}
  if(!any){if(NET.was){NET.P.set(NET.base);NET.tx.needsUpdate=true;NET.was=false}return}
  if(!NET.near){const R=NET.near=new Int32Array(NET.np),F=B.map(b=>{const A=new Float32Array(b.length/3*4);for(let i=0,j=0;i<b.length;i+=3,j+=4){A[j]=b[i];A[j+1]=b[i+1];A[j+2]=b[i+2];A[j+3]=i/3}return finder(A,0.3)});let i=0;for(let c=0;c<NET.nc;c++){const k=NET.sf[c]>>1;for(let n=NET.cn[c];n--;i++)R[i]=F[k](NET.base[i*4],NET.base[i*4+1],NET.base[i*4+2])[0]*4+k}}
  const P=NET.P,O=NET.base,R=NET.near;for(let i=0;i<NET.np;i++){const k=R[i]&3,v=(R[i]>>2)*3,a=T[k].attributes.position.array,b=B[k],j=i*4;P[j]=O[j]+a[v]-b[v];P[j+1]=O[j+1]+a[v+1]-b[v+1];P[j+2]=O[j+2]+a[v+2]-b[v+2]}
  NET.tx.needsUpdate=true;NET.was=true}
 function loadNet(url){if(!renderer.capabilities.isWebGL2)return;fetch(url).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>net(b,1)).catch(e=>console.warn('pial net',e))}
 /* ---------- 5. the surface ---------- */
 /* What makes a brain look wet and alive: the arachnoid spans the grooves like a film, so the light glides over them instead of dipping in;
    down in a groove the pia is darker and wine red. brainskin.bin holds the outline of each half and of the cerebellum with its grooves
    closed over, as a coarse grid of distances: every point of the surface gets the direction of the film above it and its depth below it (bSk). */
 const SV={0:'attribute vec4 bSk;varying vec4 vBk;varying vec3 vBp;\n',1:'attribute vec4 bSk;varying vec4 vBk;varying vec3 vBp;attribute vec3 bFo;varying vec3 vBo;\n'};
 const FILM=`varying vec4 vBk;varying vec3 vBp;
#ifdef R3D_NZ
#define BSN(p) texture(r3dNz,(p)*0.03125)
#else
#define BSN(p) vec4(0.5)
#endif
vec3 blWet(vec3 n){vec3 h=normalize(vBk.xyz),u=(BSN(vBp*1.7).xyz-0.5)*0.34+(BSN(vBp*4.6+7.0).xyz-0.5)*0.30+(BSN(vBp*11.0+3.0).xyz-0.5)*0.16;return normalize(mix(mix(n,h,0.45),h,smoothstep(0.0,0.14,vBk.w))+u);}
#define R3D_WET(n) blWet(n)
`;
 /* folds of the cerebellum: 128 lines around an axis that runs from one middle peduncle over the roof of the fourth ventricle to the other. Toward the
    ends of the axis they crowd: there every second line runs out. g how much of a groove, t the tilt of the leaf, q the way across on the screen */
 const FOLD=`varying vec3 vBo;float bfG=0.0,bfT=0.0,bfE=0.0;vec2 bfQ=vec2(0.0);
float bfH(float i){return fract(sin(i*12.9898+4.1)*4375.85);}
vec3 bfL(float x,float k,float w){float i=floor(x+0.5),d=x-i,a=abs(d),t=1.0-2.0*a,s=0.30+0.70*bfH(mod(i*k,128.0)),v=max(0.050,w*0.8);
 return vec3(exp(-a*a/(v*v))*s*0.055/v*1.25,-sign(d)*pow(t,2.2)*smoothstep(0.0,v,a)*s,t);}
void folds(){vec2 o=vBo.xy;float r2=max(dot(o,o),1e-3),r=sqrt(r2),K=20.37183,ph=atan(o.x,o.y)*K+vBo.z;vec2 ox=dFdx(o),oy=dFdy(o);
 bfQ=vec2(o.y*ox.x-o.x*ox.y,o.y*oy.x-o.x*oy.y)/r2*K+vec2(dFdx(vBo.z),dFdy(vBo.z));float fw=length(bfQ),l=clamp(log2(3.6/r),0.0,5.0),k=exp2(floor(l)),f=smoothstep(0.2,0.8,fract(l));
 vec3 a=bfL(ph/k,k,fw/k),b=bfL(ph/k*0.5,k*2.0,fw/k*0.5);a=mix(a,b,f);float q=1.0-smoothstep(0.18,0.5,fw/k/(1.0+f));bfG=a.x*mix(1.0,q,0.6);bfT=a.y*q;bfE=a.z*q;
 float m=0.0;for(int i=0;i<6;i++){float c=i==0?20.0:i==1?-1.0:i==2?9.5:i==3?-19.0:i==4?-31.0:-44.0,e=(ph-c)*r/K;m=max(m,exp(-e*e*330.0));bfT-=sign(e)*0.7*exp(-e*e*60.0)*smoothstep(0.0,0.03,abs(e));}
 bfG=max(bfG,m*0.95);}
`;
 function surface(mesh,kind){const m=mesh.material,cb=kind===1;m.onBeforeCompile=sh=>{
   sh.vertexShader=SV[cb?1:0]+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBp=position;{vec3 h=bSk.xyz;vBk=dot(h,h)>0.1?vec4(normalize(normalMatrix*h),bSk.w*1.27):vec4(transformedNormal,0.0);}'+(cb?'vBo=bFo*8.0;':''));
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+FILM+(cb?FOLD:''))
    .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+(cb?'folds();diffuseColor.rgb*=mix(vec3(1.0),vec3(0.42,0.22,0.26),min(bfG,1.0))*(1.05-0.12*bfE);\n':'')+
     '{float d=vBk.w,k=smoothstep(0.015,0.34,d);diffuseColor.rgb*=mix(vec3(1.0),vec3(0.50,0.25,0.31),k);vec4 q=BSN(vBp*0.9),z=BSN(vBp*2.7+3.0);diffuseColor.rgb*=vec3(1.0)+(q.x-0.5)*vec3(0.10,0.22,0.20)+(z.y-0.5)*vec3(0.06,0.14,0.12);}')
    .replace('#include <clearcoat_normal_fragment_begin>','#include <clearcoat_normal_fragment_begin>\n'+(cb?'{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1);vec3 g=(R1*bfQ.x+R2*bfQ.y)*sign(dt);g/=max(length(g),1e-6);normal=normalize(normal+g*bfT*0.85);}\n':''))
    .replace('#include <aomap_fragment>','#include <aomap_fragment>\n{float d=vBk.w;vec3 h=normalize(vBk.xyz);float k=smoothstep(0.05,0.30,d)*(0.35+0.65*max(0.0,dot(h,vec3(-0.45,0.72,0.53))));reflectedLight.indirectDiffuse+=vec3(0.075,0.042,0.048)*k;\n#ifdef R3D_TONE\n if(r3dOn>0.5){vec3 e=normalize(vViewPosition),r=reflect(-e,r3dNf);float w=1.0-max(0.0,dot(r3dNf,e)),q=0.0;q+=exp((dot(r,vec3(0.10,0.905,0.413))-1.0)*210.0);q+=exp((dot(r,vec3(-0.80,0.33,0.50))-1.0)*210.0);q+=exp((dot(r,vec3(0.36,0.56,0.746))-1.0)*260.0)*0.8;q+=exp((dot(r,vec3(-0.12,0.42,0.90))-1.0)*300.0)*0.7;q+=exp((dot(r,vec3(-0.50,-0.10,0.86))-1.0)*300.0)*0.45;reflectedLight.indirectSpecular+=vec3(1.0,0.97,0.94)*q*(0.42+1.6*w*w);}\n#endif\n}')};
  m.customProgramCacheKey=()=>'bs'+kind;m.needsUpdate=true;return m}
 let GRID=null;
 function grids(buf){const h=new Float32Array(buf,0,18);let o=72;return[0,1,2].map(i=>{const lo=[h[i*6],h[i*6+1],h[i*6+2]],n=[h[i*6+3],h[i*6+4],h[i*6+5]],N=n[0]*n[1]*n[2],v=new Uint8Array(buf,o,N),g=new Float32Array(N*4);o+=N;const X=1,Y=n[0],Z=n[0]*n[1];
   for(let z=0,k=0;z<n[2];z++)for(let y=0;y<n[1];y++)for(let x=0;x<n[0];x++,k++){const a=v[k+(x<n[0]-1?X:0)]-v[k-(x?X:0)],b=v[k+(y<n[1]-1?Y:0)]-v[k-(y?Y:0)],c=v[k+(z<n[2]-1?Z:0)]-v[k-(z?Z:0)],l=Math.hypot(a,b,c)||1;g[k*4]=a/l;g[k*4+1]=b/l;g[k*4+2]=c/l;g[k*4+3]=1.2-v[k]*0.0085}
   return{lo,n,g}})}
 /* direction of the film and depth below it at a place: into o */
 function under(G,x,y,z,o){const S=0.35,n=G.n,g=G.g;let u=(x-G.lo[0])/S,v=(y-G.lo[1])/S,w=(z-G.lo[2])/S;u=Math.max(0,Math.min(n[0]-1.001,u));v=Math.max(0,Math.min(n[1]-1.001,v));w=Math.max(0,Math.min(n[2]-1.001,w));
  const i=u|0,j=v|0,k=w|0;u-=i;v-=j;w-=k;const A=n[0],B=A*n[1],q=(i+j*A+k*B)*4,X=4,Y=A*4,Z=B*4;for(let c=0;c<4;c++){const t=q+c;
   o[c]=((g[t]*(1-u)+g[t+X]*u)*(1-v)+(g[t+Y]*(1-u)+g[t+Y+X]*u)*v)*(1-w)+((g[t+Z]*(1-u)+g[t+Z+X]*u)*(1-v)+(g[t+Z+Y]*(1-u)+g[t+Z+Y+X]*u)*v)*w}return o}
 function film(geo,base,G){const n=base.length/3,a=new Int8Array(n*4),o=[0,0,0,0];for(let i=0;i<n;i++){under(G,base[i*3],base[i*3+1],base[i*3+2],o);const l=127/(Math.hypot(o[0],o[1],o[2])||1);a[i*4]=o[0]*l;a[i*4+1]=o[1]*l;a[i*4+2]=o[2]*l;a[i*4+3]=Math.max(0,Math.min(127,o[3]*100))}geo.setAttribute('bSk',new THREE.BufferAttribute(a,4,true))}
 function foldAt(geo){const p=geo.attributes.position.array,n=p.length/3,a=new Int16Array(n*3),K=32767/8;for(let i=0;i<n;i++){const X=p[i*3],y=p[i*3+1],z=p[i*3+2],x=Math.min(Math.abs(X),4.2);
   a[i*3]=(y-(-5.644-0.312*x+0.040*x*x))*K;a[i*3+1]=((-2.849-0.007*x+0.194*x*x)-z)*K;a[i*3+2]=(0.75*Math.sin(X*0.9+1.6*Math.sin(z*0.7))*Math.cos(y*1.1+z*0.6)+0.36*Math.sin(X*2.1+y*2.6+1)+0.24*Math.sin(X*3.9-z*3.1)+0.2*Math.sin(X*6.7+y*5.2+2*z))*K}geo.setAttribute('bFo',new THREE.BufferAttribute(a,3,true))}
 /* right after the shapes are made, before real3d.js takes their materials */
 function dress(){if(!renderer.capabilities.isWebGL2)return;for(const o of[HEM.L.sim.mesh,HEM.R.sim.mesh,CBL.mesh,BS.mesh])o.userData.look='pia';surface(HEM.L.sim.mesh,0);surface(HEM.R.sim.mesh,0);surface(CBL.mesh,1);foldAt(CBL.mesh.geometry)}
 function loadSkin(url){if(!renderer.capabilities.isWebGL2)return;const cb=CBL.mesh.geometry.attributes.position.array.slice();
  fetch(url).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>{GRID=grids(b);film(HEM.L.geo,HEM.L.base,GRID[0]);film(HEM.R.geo,HEM.R.base,GRID[1]);film(CBL.mesh.geometry,cb,GRID[2])}).catch(e=>console.warn('brain film',e))}
 return{map,made,MADE,sync,moved,wedge,loadNet,loadSkin,dress,under,get grid(){return GRID},get net(){return NET},even,finder,course,nodes,twigs,icaParts,tube,vessel,blood,step,taper,sides,U,has:id=>!!BV[id]}
})();
