/* ===== brainbase.js: the base of the brain (loaded after brainlook.js, before the scene is built).
   1 cords     cranial nerves III to XII: every root with its rootlets, from the measured surface of the brainstem model to the hole in the
               skull it leaves by, in the free space between brain and arteries (T is written by tools/brain/nerves.py)
   2 clay      smooth bodies from simple shapes that run into each other: optic chiasm, pituitary, olfactory bulbs, trigeminal ganglion,
               cavernous sinuses, confluence of the sinuses
   3 parts     what index.html asks for by name. Everything here is in the frame of the model (cm, +x = patient left, y up, z front). ===== */
const BB=(()=>{
 const T=/*TABLE*/null;
 /* ---------- 1. cords ---------- */
 function join(L,end){let nv=0,ni=0;for(const g of L){nv+=g.attributes.position.count;ni+=g.index.count}
  const K=['position','normal','r3dAx','r3dQ','r3dT'],o=new THREE.BufferGeometry(),ix=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
  for(const k of K){const a=L[0].attributes[k],b=new THREE.BufferAttribute(new a.array.constructor(nv*a.itemSize),a.itemSize,a.normalized);let v=0;for(const g of L){b.array.set(g.attributes[k].array,v);v+=g.attributes[k].array.length}o.setAttribute(k,b)}
  let v=0,i=0;for(const g of L){const q=g.index.array;for(let j=0;j<q.length;j++)ix[i++]=q[j]+v;v+=g.attributes.position.count}
  o.setIndex(new THREE.BufferAttribute(ix,1));o.__r3dAx=3;o.computeBoundingSphere();o.userData.real=1;if(end)o.userData.end=end;return o}
 /* t: how far along the nerve every point lies (0 brainstem, 1 skull), so that a pushed brainstem stretches it */
 function cord(L,more,end){const G=[],F=[];let top=null,far=0;
  for(const a of L){const P=[];for(let i=2;i<a.length;i+=3)P.push(V(a[i]/1000,a[i+1]/1000,a[i+2]/1000));const r0=a[0]/1000,r1=a[1]/1000,c=new THREE.CatmullRomCurve3(P,false,'centripetal'),big=Math.max(r0,r1);
   G.push(BL.tube(c,t=>r0+(r1-r0)*t,{sides:big>0.07?12:big>0.04?8:6,fine:big>0.07?0.2:0.16}));F.push(P)}
  const A=F[0][0];for(const P of F){const q=P[P.length-1],d=q.distanceTo(A);if(d>far){far=d;top=q}}
  if(more)G.push(more);const g=join(G,end||top.clone()),p=g.attributes.position,t=new Float32Array(p.count);for(let i=0;i<t.length;i++){const d=Math.hypot(p.getX(i)-A.x,p.getY(i)-A.y,p.getZ(i)-A.z);t[i]=clamp(d/far,0,1)}g.userData.t=t;return g}
 /* fibers from back to front for a body of clay that joins a cord (the same numbers that BL.tube gives its points) */
 function dressed(g){const p=g.attributes.position,n=p.count,A=new Int8Array(n*4),Q=new Float32Array(n*3);for(let i=0;i<n;i++){A[i*4+2]=127;A[i*4+3]=-0.4*127;Q[i*3]=p.getY(i);Q[i*3+1]=p.getZ(i);Q[i*3+2]=p.getX(i)}
  g.setAttribute('r3dAx',new THREE.BufferAttribute(A,4,true));g.setAttribute('r3dQ',new THREE.BufferAttribute(Q,3));g.setAttribute('r3dT',new THREE.BufferAttribute(new Uint8Array(n),1,true));return g}
 const CODE=[[/oculomotor/,'III'],[/trochlear/,'IV'],[/trigeminal/,'V'],[/abducens/,'VI'],[/facial/,'VII'],[/vestibulocochlear/,'VIII'],[/glossopharyngeal/,'IX'],[/vagus/,'X'],[/accessory/,'XI'],[/hypoglossal/,'XII']];
 function nerve(name){const S=/^Right/.test(name)?'R':'L',c=CODE.find(x=>x[0].test(name));if(c){if(c[1]!=='V')return cord(T[S][c[1]]);const s=S==='L'?1:-1;return cord(T[S].V,dressed(PART.ganglion(s)),V(2.42*s,-6.28,2.02))}
  if(/olfactory/.test(name)){const s=S==='L'?1:-1,g=clay([{c:[[0.52,-4.36,6.02,0.10],[0.60,-4.40,5.75,0.17],[0.68,-4.36,5.35,0.16],[0.74,-4.26,5.0,0.085],[0.80,-4.22,4.6,0.06],[0.90,-4.40,4.1,0.055],[1.0,-4.50,3.75,0.075],[1.06,-4.47,3.5,0.10]].map(p=>[p[0]*s,p[1],p[2],p[3]]),f:[1,1.35,1]}],{h:0.05});
   const p=g.attributes.position,t=new Float32Array(p.count);for(let i=0;i<t.length;i++)t[i]=0;g.userData.t=t;g.userData.end=V(0.60*s,-4.42,5.75);return g}
  return null}
 /* ---------- 2. clay ---------- */
 /* P: shapes. {c:[[x,y,z,r],...], f:[..]} a chain of round pieces, f stretches the measure along x, y, z (f y 2 = half as high);
    {e:[x,y,z], r:[rx,ry,rz]} an egg. o.k: how softly they run into each other (cm), o.h: size of the net */
 function clay(P,o){const k=o.k||0.08,h=o.h||0.05,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],inc=(p,r)=>{for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]-r[i]);hi[i]=Math.max(hi[i],p[i]+r[i])}};
  for(const s of P)if(s.c)for(const p of s.c)inc(p,[p[3],p[3],p[3]]);else inc(s.e,s.r);
  const one=(s,x,y,z)=>{if(s.e){const a=x-s.e[0],b=y-s.e[1],c=z-s.e[2],[u,v,w]=s.r,k0=Math.sqrt(a*a/u/u+b*b/v/v+c*c/w/w),k1=Math.sqrt(a*a/u/u/u/u+b*b/v/v/v/v+c*c/w/w/w/w);return k1<1e-9?-Math.min(u,v,w):k0*(k0-1)/k1}
   const F=s.f||[1,1,1];let m=1e9;for(let i=0;i<s.c.length-1;i++){const a=s.c[i],b=s.c[i+1],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],t=clamp(((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz),0,1),d=Math.hypot((x-a[0]-dx*t)*F[0],(y-a[1]-dy*t)*F[1],(z-a[2]-dz*t)*F[2])-a[3]-(b[3]-a[3])*t;m=Math.min(m,d+0)}return m/Math.max(...F)};
  const f=(x,y,z)=>{let d=1e9;for(const s of P){const q=one(s,x,y,z);if(d>1e8)d=q;else{const w=clamp(0.5+0.5*(d-q)/k,0,1);d=d+(q-d)*w-k*w*(1-w)}}return o.wave?d+o.wave(x,y,z):d};
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+4),[nx,ny,nz]=n,O=lo.map(v=>v-1.5*h),D=new Float32Array(nx*ny*nz),id=new Int32Array(nx*ny*nz).fill(-1),pos=[],ix=[];
  let j=0;for(let c=0;c<nz;c++)for(let b=0;b<ny;b++)for(let a=0;a<nx;a++)D[j++]=f(O[0]+a*h,O[1]+b*h,O[2]+c*h);
  const sx=1,sy=nx,sz=nx*ny,C=[0,sx,sy,sx+sy,sz,sx+sz,sy+sz,sx+sy+sz],X=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
  for(let c=0;c<nz-1;c++)for(let b=0;b<ny-1;b++)for(let a=0;a<nx-1;a++){const i=a+b*sy+c*sz;let m=0;for(let q=0;q<8;q++)if(D[i+C[q]]<0)m|=1<<q;if(!m||m===255)continue;let x=0,y=0,z=0,w=0;
   for(const[p,q]of X){const u=D[i+C[p]],v=D[i+C[q]];if((u<0)===(v<0))continue;const t=u/(u-v);x+=(p&1)+((q&1)-(p&1))*t;y+=(p>>1&1)+((q>>1&1)-(p>>1&1))*t;z+=(p>>2)+((q>>2)-(p>>2))*t;w++}
   id[i]=pos.length/3;pos.push(O[0]+(a+x/w)*h,O[1]+(b+y/w)*h,O[2]+(c+z/w)*h)}
  for(let c=1;c<nz-1;c++)for(let b=1;b<ny-1;b++)for(let a=1;a<nx-1;a++){const i=a+b*sy+c*sz,s=D[i]<0;for(const[d,u,v]of[[sx,sy,sz],[sy,sz,sx],[sz,sx,sy]]){if((D[i+d]<0)===s)continue;const A=id[i-u-v],B=id[i-v],E_=id[i],G_=id[i-u];if(s)ix.push(A,B,E_,A,E_,G_);else ix.push(A,E_,B,A,G_,E_)}}
  const p=new Float32Array(pos),nn=new Float32Array(p.length),e=0.004;for(let i=0;i<p.length;i+=3){let x=p[i],y=p[i+1],z=p[i+2],a,b,c,l;for(let r=0;r<2;r++){a=f(x+e,y,z)-f(x-e,y,z);b=f(x,y+e,z)-f(x,y-e,z);c=f(x,y,z+e)-f(x,y,z-e);l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l;const d=clamp(f(x,y,z)/(l/(2*e)),-0.5*h,0.5*h);x-=a*d;y-=b*d;z-=c*d}p[i]=x;p[i+1]=y;p[i+2]=z;nn[i]=a;nn[i+1]=b;nn[i+2]=c}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setIndex(ix);
  if(o.color){const q=new Float32Array(p.length);for(let i=0;i<p.length;i+=3)q.set(o.color(p[i],p[i+1],p[i+2]),i);g.setAttribute('color',new THREE.BufferAttribute(q,3))}
  g.computeBoundingSphere();g.userData.real=1;return g}
 /* ---------- 3. parts ---------- */
 const two=L=>L.concat(L.map(p=>[-p[0],p[1],p[2],p[3]]));
 const sm3=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 const PART={
  chiasm(){const N1=[[0.16,-4.92,3.08,0.17],[0.40,-4.95,3.38,0.185],[0.74,-5.02,4.02,0.195],[1.10,-5.10,4.75,0.195],[1.40,-5.15,5.45,0.20]],N2=[[0.18,-4.90,2.92,0.17],[0.44,-4.84,2.66,0.16],[0.66,-4.70,2.42,0.14]];const f=[1,1.25,1],m=L=>L.map(p=>[-p[0],p[1],p[2],p[3]]);
   return clay([{c:N1,f},{c:m(N1),f},{c:N2,f},{c:m(N2),f},{e:[0,-4.92,3.0],r:[0.50,0.145,0.27]}],{k:0.14,h:0.055})},
  /* the front lobe is reddish and round, the back lobe smaller and paler; the stalk comes down from the floor of the hypothalamus */
  pituitary(){return clay([{e:[0,-5.88,3.46],r:[0.60,0.33,0.36]},{e:[0.30,-5.86,3.40],r:[0.30,0.30,0.32]},{e:[-0.30,-5.86,3.40],r:[0.30,0.30,0.32]},{e:[0,-5.84,3.02],r:[0.31,0.27,0.22]}],{k:0.07,h:0.05,color:(x,y,z)=>{const t=sm3(3.10,3.20,z);return[0.80+(0.71-0.80)*t,0.58+(0.38-0.58)*t,0.50+(0.34-0.50)*t]}})},
  stalk(){return clay([{c:[[0,-4.98,2.42,0.17],[0,-5.14,2.48,0.115],[0,-5.36,2.72,0.075],[0,-5.58,2.98,0.085],[0,-5.68,3.10,0.12]],f:[0.9,1,1]}],{h:0.045})},
  mammillary(s){return clay([{e:[0.17*s,-4.44,1.72],r:[0.17,0.17,0.17]}],{h:0.045})},
  cavernous(s){return clay([{c:[[1.52,-6.02,2.62,0.24],[1.55,-5.90,3.10,0.40],[1.56,-5.76,3.70,0.42],[1.52,-5.55,4.25,0.27],[1.55,-5.38,4.62,0.10]].map(p=>[p[0]*s,p[1],p[2],p[3]]),f:[1.15,1,1]}],{h:0.06,wave:(x,y,z)=>0.018*Math.sin(x*9+z*5)*Math.sin(y*8+z*3)})},
  ganglion(s,m){m=m||0;return clay([{e:[2.40*s,-6.27,2.02],r:[0.27+m,0.115+m,0.13+m]},{e:[2.50*s,-6.31,2.02],r:[0.18+m,0.115+m,0.13+m]}],{h:0.045})},
  /* the sinuses meet: a smooth room where the four ends run into each other */
  torcula(){const L=[],way=(id,end)=>{const e=EI[id];if(!e)return;const P=e.curve.getSpacedPoints(40),q=end?P.reverse():P,r=end?e.r1||e.r:e.r0||e.r,c=[];let l=0;for(let i=0;i<q.length;i++){if(i)l+=q[i].distanceTo(q[i-1]);if(l>0.75)break;c.push([q[i].x,q[i].y,q[i].z,r*(1.10-0.13*l/0.75)])}if(c.length>1)L.push({c})};
   way('SSS4',1);way('STR',1);way('L_TSa',0);way('R_TSa',0);const g=clay(L,{k:0.20,h:0.06}),n=g.attributes.position.count,a=new Float32Array(n*4);for(let i=0;i<n;i++){a[i*4]=EI.SSS4.idx;a[i*4+2]=1}g.setAttribute('aF',new THREE.BufferAttribute(a,4));return g}
 };
 const NAT=0xd6bb9c;
 return{T,nerve,clay,cord,part:(k,...a)=>PART[k](...a),NAT}
})();
