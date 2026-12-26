/* ===== headct.js: a real head CT, laid over the 3D brain, for the CT of the injury builder (mixui.js).
   scans/headvol.bin is one thin-slice, de-identified head CT (NCI Imaging Data Commons, CPTAC-CM, CC BY 4.0). It was bent beforehand so that
   its skull and ventricles sit where the 3D model has them, so any point of the model can be looked up in the scan.
   HEADCT.load() -> promise   HEADCT.ready
   HEADCT.slice({W, H, un, h, X0, Z0, PX, U}) -> {A: scanner units, M: 0 air, 1 soft tissue, 2 bone, 3 inside the skull, V: 1 inside a ventricle,
     E: 1 where the skull was at rest and brain bulges out or was drawn away, so the scan has nothing to show}
   HEADCT.moves(fw, h) -> how far the 3D brain has been pushed from its rest position around that level (U above) ===== */
(()=>{
const HERE=(document.currentScript&&document.currentScript.src||'').replace(/[^/]*$/,'')||'',V=1,S=window.HEADCT={ready:false};let P=null,h,A,L,LW,LH,T=new Float32Array(256);
S.load=()=>P||(P=(async()=>{const r=await fetch(HERE+'../scans/headvol.bin?v='+V);if(!r.ok)throw Error('status '+r.status);const b=await r.arrayBuffer(),n=new Uint32Array(b,0,1)[0];h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));const N=h.n,w=h.w,H=h.h;
  LW=w>>1;LH=H>>1;A=new Uint8Array(w*H*N);L=new Uint8Array(LW*LH*N);const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
  const one=async(i,cw,ch,out,at)=>{const im=await window.RealScan.decode(new Uint8Array(b,4+n+h.off[i],h.off[i+1]-h.off[i]));if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}x.drawImage(im,0,0);const d=x.getImageData(0,0,cw,ch).data;for(let k=0,q=at;k<d.length;k+=4)out[q++]=d[k]};
  for(let i=0;i<N;i++)await one(i,w,H,A,i*w*H);for(let i=0;i<N;i++)await one(N+i,LW,LH,L,i*LW*LH);
  const[hu,g]=h.map;for(let v=0;v<256;v++){let i=1;while(i<g.length-1&&v>g[i])i++;T[v]=hu[i-1]+(v-g[i-1])/(g[i]-g[i-1])*(hu[i]-hu[i-1])}S.ready=true})().catch(e=>{P=null;S.failed=true;console.warn('head CT not loaded',e);throw e}));
/* point of the model -> scan */
const lab=(x,y,z)=>{const i=((x-h.x0)/h.px)>>1,j=((h.z0-z)/h.px)>>1,k=Math.round((y-h.y0)/h.dy);return i<0||j<0||k<0||i>=LW||j>=LH||k>=h.n?0:L[(k*LH+j)*LW+i]};
const hu=(x,y,z)=>{const u=(x-h.x0)/h.px-0.5,v=(h.z0-z)/h.px-0.5,w=(y-h.y0)/h.dy,i=Math.floor(u),j=Math.floor(v),k=Math.floor(w);if(i<0||j<0||k<0||i>=h.w-1||j>=h.h-1||k>=h.n-1)return-1000;const a=u-i,b=v-j,c=w-k,W=h.w,q=(k*h.h+j)*W+i,r=q+W*h.h;
 return(1-c)*((1-b)*((1-a)*T[A[q]]+a*T[A[q+1]])+b*((1-a)*T[A[q+W]]+a*T[A[q+W+1]]))+c*((1-b)*((1-a)*T[A[r]]+a*T[A[r+1]])+b*((1-a)*T[A[r+W]]+a*T[A[r+W+1]]))};
S.hu=hu;S.lab=lab;
S.slice=o=>{const{W,H,un,h:lv,X0,Z0,PX,U}=o,n=W*H,R=new Float32Array(n),M=new Uint8Array(n),Q=new Uint8Array(n),E=new Uint8Array(n);
 for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k++){const a=X0+(i+0.5)*PX,b=Z0-(j+0.5)*PX,p=un(a,lv,b);let x=p[0],y=p[1],z=p[2];const v=hu(x,y,z),l=lab(x,y,z);
  if(l<60){R[k]=v;M[k]=v>180?2:v>-300?1:0;continue}M[k]=3;
  if(U&&v<75){const d=U(a,b);if(d[0]||d[1]||d[2]){/* tissue that moved: look it up at its rest place */
   const l2=lab(x-d[0],y-d[1],z-d[2]),w=l2<60?999:hu(x-d[0],y-d[1],z-d[2]);if(l2<60||w>70&&l2<180&&lab(x-d[0]*1.2,y-d[1]*1.2,z-d[2]*1.2)<60){R[k]=30;E[k]=1;continue}R[k]=w;Q[k]=l2>180?1:0;continue}}
  R[k]=v;Q[k]=l>180?1:0}
 return{A:R,M,V:Q,E}};
/* the 3D surface points near the level tell how far the tissue there has moved; in between it is smoothed */
const C=0.42,GW=48,GH=54;
S.moves=(fw,lv,X0,Z0)=>{const N=GW*GH,w=new Float32Array(N),d=[new Float32Array(N),new Float32Array(N),new Float32Array(N)];let any=0;
 const add=(bx,by,bz,x,y,z,k)=>{const f=fw({x,y,z}),e=Math.abs(f[1]-lv);if(e>0.75)return;const i=((f[0]-X0)/C)|0,j=((Z0-f[2])/C)|0;if(i<0||j<0||i>=GW||j>=GH)return;const q=j*GW+i,g=k*(1-e);w[q]+=g;const a=x-bx,b=y-by,c=z-bz;d[0][q]+=a*g;d[1][q]+=b*g;d[2][q]+=c*g;const m=Math.abs(a)+Math.abs(b)+Math.abs(c);if(m>any)any=m};
 for(const s in HEM){const m=HEM[s],B=m.base,G=m.geo.attributes.position.array;for(let i=0;i<m.n;i+=3){const q=i*3;add(B[q],B[q+1],B[q+2],G[q],G[q+1],G[q+2],1)}}
 for(const v of VENT){const b=v.userData.base;if(!b||/Septum/.test(v.userData.name||''))continue;const a=v.geometry.attributes.position.array,t=v.position,s=v.scale;for(let i=0;i<b.length;i+=6)add(b[i]+t.x,b[i+1]+t.y,b[i+2]+t.z,a[i]*s.x+t.x,a[i+1]*s.y+t.y,a[i+2]*s.z+t.z,2)}
 for(let x=-5.1;x<=5.1;x+=0.6)for(let y=-7;y<=4;y+=0.6)for(let z=-6;z<=5;z+=0.6){if((x/5.6)**2+((y+0.6)/5.4)**2+((z+0.5)/7.2)**2>1)continue;const pf=y<-2.4&&z<0.4,f=DF(x,y,z,pf?(Math.abs(x)<1.6?1:2):0,Math.sign(x));add(x,y,z,x+f[0],y+f[1],z+f[2],3)}
 if(any<0.03)return null;
 /* spread the known points outward until every cell has a value, near points first */
 const bl=(a,t)=>{for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){let s=0;for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const y=j+b,x=i+c;if(x>=0&&y>=0&&x<GW&&y<GH)s+=a[y*GW+x]*(b||c?b&&c?0.5:0.75:1)}t[j*GW+i]=s/6}return t};
 let ws=w,ds=d;const O=[new Float32Array(N),new Float32Array(N),new Float32Array(N)],got=new Uint8Array(N);
 for(let r=0;r<7;r++){ws=bl(ws,new Float32Array(N));ds=ds.map(a=>bl(a,new Float32Array(N)));if(r<1)continue;for(let q=0;q<N;q++)if(!got[q]&&ws[q]>0.12){got[q]=1;for(let a=0;a<3;a++)O[a][q]=ds[a][q]/ws[q]}}
 const F=O.map(a=>bl(a,new Float32Array(N))),G=bl(Float32Array.from(got),new Float32Array(N)),out=[0,0,0];
 return(a,b)=>{const u=(a-X0)/C-0.5,v=(Z0-b)/C-0.5,i=Math.max(0,Math.min(GW-2,Math.floor(u))),j=Math.max(0,Math.min(GH-2,Math.floor(v))),f=Math.max(0,Math.min(1,u-i)),g=Math.max(0,Math.min(1,v-j)),q=j*GW+i;const c=[(1-f)*(1-g),f*(1-g),(1-f)*g,f*g],p=[q,q+1,q+GW,q+GW+1];let n=0;out[0]=out[1]=out[2]=0;for(let k=0;k<4;k++){n+=c[k]*G[p[k]];for(let t=0;t<3;t++)out[t]+=c[k]*F[t][p[k]]}if(n>1e-4)for(let t=0;t<3;t++)out[t]/=n;return out}};
})();
