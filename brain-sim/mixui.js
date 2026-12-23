/* ===== mixui.js: 🧩 Build a brain injury, a fold-out section in the Cases tab (not a pop-up). Needs mixlab.js (window.MIX), which holds the injuries and the model.
   1. CT: an axial slice worked out from the 3D model as it is right now (shift, dents, swelling and time included), in Hounsfield units,
      with brain, blood and bone windows.
   2. parse(): reads a CT report typed in plain words into a list of injuries. Works offline; says what it did not draw.
   3. The builder: add, move, resize and remove injuries; live numbers; what matters most; ready-made and saved mixes; a link to share. ===== */
(()=>{
const MX=window.MIX,NT=window.NT;if(!MX||!NT||!NT.reg)return;
const E=NT.E,cl=NT.cl,q=(s,r)=>(r||document).querySelector(s),K=MX.KINDS,isMix=()=>MX.isMix(SC);
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* ================= 1. the CT ================= */
const W=300,H=372,PX=0.055,X0=-W*PX/2,Z0=9.9;                 // image: patient left on the right, front on top
const LEV=[];for(let y=-6.1;y<=4.75;y+=0.45)LEV.push(+y.toFixed(2));
const ix=(x)=>(x-X0)/PX,iz=z=>(Z0-z)/PX;
const IDX=new WeakMap();
function closed(g){const k=g.index||g;let r=IDX.get(k);if(!r){r=secClose(g).index.array;IDX.set(k,r)}return r}
/* where a mesh crosses the plane y=h: short lines in (x,z) with the direction of the outside */
function segs(P,I,M,h,out){const e=M.elements,T=(i,a)=>{const x=P[i*3],y=P[i*3+1],z=P[i*3+2];a[0]=e[0]*x+e[4]*y+e[8]*z+e[12];a[1]=e[1]*x+e[5]*y+e[9]*z+e[13]-h;a[2]=e[2]*x+e[6]*y+e[10]*z+e[14]};
 const n=P.length/3,Y=new Float32Array(n);for(let i=0;i<n;i++)Y[i]=e[1]*P[i*3]+e[5]*P[i*3+1]+e[9]*P[i*3+2]+e[13]-h||1e-7;
 const A=[0,0,0],B=[0,0,0],C=[0,0,0];for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],s=(Y[a]>0)+(Y[b]>0)+(Y[c]>0);if(s===0||s===3)continue;T(a,A);T(b,B);T(c,C);const p=[];for(const[u,v]of[[A,B],[B,C],[C,A]])if(u[1]>0!==v[1]>0){const f=u[1]/(u[1]-v[1]);p.push(u[0]+(v[0]-u[0])*f,u[2]+(v[2]-u[2])*f)}
  if(p.length<4)continue;const nx=(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]);out.push(p[0],p[1],p[2],p[3],nx)}return out}
const mesh=(m,h,out)=>{m.updateWorldMatrix(true,false);const g=m.geometry;return segs(g.attributes.position.array,closed(g),m.matrixWorld,h,out||[])};
/* fill the inside of a set of lines. Counting in and out keeps folded surfaces solid */
function fill(S,fn){const R=[];for(let i=0;i<S.length;i+=5){let x1=ix(S[i]),y1=iz(S[i+1]),x2=ix(S[i+2]),y2=iz(S[i+3]);if(y1===y2)continue;const s=S[i+4]<0?1:-1;if(y1>y2){[x1,x2]=[x2,x1];[y1,y2]=[y2,y1]}for(let j=Math.max(0,Math.ceil(y1-0.5));j<=H-1&&j+0.5<y2;j++)(R[j]=R[j]||[]).push([x1+(x2-x1)*(j+0.5-y1)/(y2-y1),s])}
 for(let j=0;j<H;j++){const r=R[j];if(!r)continue;r.sort((a,b)=>a[0]-b[0]);let c=0;for(let i=0;i<r.length-1;i++){c+=r[i][1];if(c===0)continue;const a=Math.max(0,Math.ceil(r[i][0]-0.5)),b=Math.min(W-1,Math.floor(r[i+1][0]-0.5));for(let x=a;x<=b;x++)fn(j*W+x,x,j)}}}
const hull=P=>{P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],hi=[];for(const p of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(let i=P.length-1;i>=0;i--){const p=P[i];while(hi.length>1&&cr(hi[hi.length-2],hi[hi.length-1],p)<=0)hi.pop();hi.push(p)}return lo.slice(0,-1).concat(hi.slice(0,-1))};
function poly(h,fn){const S=[];for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length];S.push(a[0],a[1],b[0],b[1],b[1]>a[1]?1:-1)}fill(S,fn)}
const grown=(h,d)=>{let cx=0,cy=0;for(const p of h){cx+=p[0];cy+=p[1]}cx/=h.length;cy/=h.length;return h.map(p=>{const x=p[0]-cx,y=p[1]-cy,l=Math.hypot(x,y)||1;return[p[0]+x/l*d,p[1]+y/l*d]})};
/* a head is smooth: the outline is measured at 240 angles and smoothed, never inside the brain */
const round=(h,d)=>{const N=240,c=[0,0];let a=-9,b=9;for(const p of h){a=Math.max(a,p[1]);b=Math.min(b,p[1])}c[1]=(a+b)/2;const R=[];for(let i=0;i<N;i++){const t=i/N*2*Math.PI,x=Math.cos(t),z=Math.sin(t);let r=0;for(let k=0;k<h.length;k++){const p=h[k],q=h[(k+1)%h.length],ex=q[0]-p[0],ez=q[1]-p[1],D=x*ez-z*ex;if(Math.abs(D)<1e-9)continue;const px=p[0]-c[0],pz=p[1]-c[1],u=(px*ez-pz*ex)/D,w=(px*z-pz*x)/D;if(u>0&&w>=-1e-6&&w<=1.000001)r=Math.max(r,u)}R.push(r)}
 let S=R.slice();for(let k=0;k<5;k++){const m=S.map((v,i)=>{let s=0;for(let j=-7;j<=7;j++)s+=S[(i+j+N)%N];return s/15});S=m.map((v,i)=>Math.max(v,k<4?R[i]:0))}return S.map((r,i)=>{const t=i/N*2*Math.PI;return[c[0]+Math.cos(t)*(r+d),c[1]+Math.sin(t)*(r+d)]})};
function blur(A,r){const o=new Float32Array(A.length),n=2*r+1;for(let j=0;j<H;j++){let s=0;for(let x=-r;x<W;x++){if(x+r<W)s+=A[j*W+x+r];if(x-r-1>=0)s-=A[j*W+x-r-1];if(x>=0)o[j*W+x]=s/n}}const p=new Float32Array(A.length);for(let x=0;x<W;x++){let s=0;for(let j=-r;j<H;j++){if(j+r<H)s+=o[(j+r)*W+x];if(j-r-1>=0)s-=o[(j-r-1)*W+x];if(j>=0)p[j*W+x]=s/n}}return p}
const hsh=(x,y,z)=>{const s=Math.sin(x*12.99+y*78.23+z*37.72)*43758.5;return s-Math.floor(s)};
const nz=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=x-i,v=y-j,w=z-k,L=(a,b,t)=>a+(b-a)*t;return L(L(L(hsh(i,j,k),hsh(i+1,j,k),u),L(hsh(i,j+1,k),hsh(i+1,j+1,k),u),v),L(L(hsh(i,j,k+1),hsh(i+1,j,k+1),u),L(hsh(i,j+1,k+1),hsh(i+1,j+1,k+1),u),v),w)};
/* the head itself (skull, scalp) at a level: from the brain before the injury, so it never moves */
const HEAD={};
function head(l){if(HEAD[l])return HEAD[l];const h=LEV[l],S=[],id=new THREE.Matrix4(),pts=[];for(const s of['L','R'])segs(HEM[s].base,closed(HEM[s].geo),id,h,S);
 for(const m of[CBL.mesh,BS.mesh]){const b=m.userData.def?m.userData.def.base:m.geometry.attributes.position.array;m.updateWorldMatrix(true,false);segs(b,closed(m.geometry),m.matrixWorld,h,S)}
 for(let i=0;i<S.length;i+=5)pts.push([S[i],S[i+1]]);const inn=round(hull(pts),0.2),M=new Uint8Array(W*H),B=new Float32Array(W*H);
 poly(grown(inn,1.05),i=>M[i]=1);poly(grown(inn,0.56),i=>M[i]=2);poly(inn,i=>M[i]=3);fill(S,i=>B[i]=1);
 if(h<-2.7){const D=blur(blur(B,7),4);for(let i=0;i<M.length;i++)if(M[i]===3&&D[i]<0.06&&Z0-(i/W|0)*PX>-0.5)M[i]=4}
 return HEAD[l]={M,inn}}
const HU={air:-900,bone:950,csf:7,gm:39,wm:28,blood:66,old:20,ede:18,scalp:30};
function ctHU(l){const h=LEV[l],hd=head(l),A=new Float32Array(W*H),M=hd.M,mix=isMix(),S=SC,P=mix?pmGet(S):null,In=i=>M[i]>=3;ROOT.updateMatrixWorld(true);
 for(let i=0;i<A.length;i++)A[i]=[HU.air,HU.scalp,HU.bone,HU.csf,340+500*hsh(i%W>>2,(i/W|0)>>2,l)][M[i]];
 const sol=mix?MX.solids(S):[];if(sol.length)for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(M[k]<3)continue;const x=X0+(i+0.5)*PX,z=Z0-(j+0.5)*PX;for(const o of sol)if(o.inside(x,h,z)){A[k]=o.kind===2?HU.air:o.kind===1?HU.old+6*nz(x*1.5,h,z*1.5):HU.blood-10+16*nz(x*1.4,h*2,z*1.4);break}}
 /* brain: gray outside, white inside */
 const B=new Float32Array(W*H),hs=[];for(const s of['L','R'])mesh(HEM[s].sim.mesh,h,hs);for(const m of[CBL.mesh,BS.mesh])mesh(m,h,hs);fill(hs,i=>{if(In(i))B[i]=1});
 const core=[],cp=[],vs=[];for(const s of SIM.slice(4))mesh(s.mesh,h,core);for(const v of VENT)if(!/Septum/.test(v.userData.name||''))vs.push([v,mesh(v,h)]);
 for(const L of[core,...vs.map(v=>v[1])])for(let i=0;i<L.length;i+=5)cp.push([L[i],L[i+1]]);if(cp.length>6&&h>-2.6)poly(grown(hull(cp),0.5),i=>{if(In(i))B[i]=1});
 /* tight grooves when the pressure is up; the middle of the cerebellum, which the model leaves open; clot that touches the brain */
 const mm=mix?NT.safe(()=>massNow(),null):null,ef=mm?mm.effac:0,D0=blur(B,3),SB=new Float32Array(W*H);for(let i=0;i<A.length;i++)if(In(i)&&(sol.length&&(A[i]>HU.csf+5)))SB[i]=1;const S2=blur(blur(SB,6),4);
 for(let i=0;i<A.length;i++){if(B[i]||M[i]!==3||A[i]!==HU.csf)continue;const x=X0+(i%W)*PX,z=Z0-(i/W|0)*PX;if(S2[i]>0.1)A[i]=S2[i]>0.3&&D0[i]<0.6?HU.blood-6:HU.gm;else if(D0[i]>0.95-0.9*ef&&Math.abs(x)>0.5)B[i]=1;else if(h<-1.5&&z<-1.1&&z>-6&&Math.abs(x)<4.4)B[i]=1}
 const D=blur(blur(B,4),3);for(let i=0;i<A.length;i++)if(B[i])A[i]=D[i]>0.985?HU.wm:HU.gm;
 fill(core,i=>{if(In(i))A[i]=HU.gm-1});
 if(P)for(const e of P.les)if(e.mE&&e.E>0.3)fill(mesh(e.mE,h),i=>{if(B[i])A[i]=HU.ede});
 for(const[v,L]of vs){const n=v.userData.name||'',lat=/lateral|occipital horn/.test(n);let f=0;if(mix)for(const it of S.mix)if(it.k==='ivh'&&(it.p==='lat'?lat&&(it.s==='B'||v.userData.side===it.s):!lat))f=Math.max(f,it.z/100);
  let zc=-99;if(f){if(lat)zc=-6.2+f*9.5;else zc=f>0.25?99:-99}fill(L,(i,x,j)=>{if(In(i))A[i]=Z0-(j+0.5)*PX<zc?HU.blood-4:HU.csf})}
 if(P){for(const e of P.les){if(!(e.V>0.02))continue;const bl=[];for(const m of[e.mA,...(e.mS||[])])if(m)mesh(m,h,bl);const ct=e.q.it.k==='cont';fill(bl,(i,x,j)=>{if(!In(i))return;const k=nz(x*0.13,l*3,j*0.13),u=ct?cl((k-0.22)/0.3,0.12,1):1;A[i]=HU.gm-6+(HU.blood-27+(ct?-6:8)+14*k)*u})}
  for(const m of P.dots){const p=m.position,r=Math.max(0.095,m.userData.r);if(Math.abs(p.y-h)>m.userData.r+0.24)continue;const a=ix(p.x),b=iz(p.z),R=r/PX;for(let j=Math.floor(b-R);j<=b+R;j++)for(let x=Math.floor(a-R);x<=a+R;x++)if(Math.hypot(x+0.5-a,j+0.5-b)<R&&j>=0&&j<H)A[j*W+x]=HU.blood}
  const line=(L,w,v)=>{for(let i=0;i<L.length;i+=5){const x1=ix(L[i]),y1=iz(L[i+1]),x2=ix(L[i+2]),y2=iz(L[i+3]),n=Math.ceil(Math.hypot(x2-x1,y2-y1))+1;for(let k=0;k<=n;k++){const x=x1+(x2-x1)*k/n,y=y1+(y2-y1)*k/n;for(let b=Math.floor(y-w);b<=y+w;b++)for(let a=Math.floor(x-w);a<=x+w;a++){const i2=b*W+a;if(b>=0&&b<H&&M[i2]===3&&Math.hypot(a+0.5-x,b+0.5-y)<=w)A[i2]=Math.max(A[i2],v)}}}};
  for(const e of P.mx){if(e.t==='film'){const g=e.m.geometry;line(segs(g.attributes.position.array,g.index.array,new THREE.Matrix4(),h,[]),0.9+0.32*e.q.it.z,HU.blood-6)}
   else if(e.t==='bub'&&e.m.visible)fill(mesh(e.m,h),i=>{if(In(i))A[i]=HU.air});else if(e.t==='frag')fill(mesh(e.m,h),i=>A[i]=HU.bone)
   else if(e.t==='fix'){for(const p of e.q.path){if(Math.abs(p.y-h)>0.3)continue;const d=[p.x,p.z],n=Math.hypot(d[0],d[1])||1;for(let k=-2;k<1.2;k+=PX/2){const a=Math.round(ix(p.x+d[0]/n*k)),b=Math.round(iz(p.z+d[1]/n*k));for(let u=-1;u<=0;u++){const i=b*W+a+u;if(b>=0&&b<H&&(M[i]===2||M[i]===4))A[i]=HU.scalp}}}}}
  if(PM.sah.visible){const t=[];PM.sah.children.forEach(m=>{if(m.visible)mesh(m,h,t)});fill(t,i=>{if(M[i]===3&&!(D[i]>0.93))A[i]=HU.blood-4})}}
 return A}
const WIN={brain:[80,38],blood:[180,70],bone:[2000,420]};
const NOI=new Float32Array(W*H);for(let i=0;i<NOI.length;i++)NOI[i]=(hsh(i,1,2)+hsh(i,3,4)+hsh(i,5,6)-1.5)*5;
const UI={l:14,win:'brain',tags:true,sel:-1,key:''};
let BUF=null;
function ctDraw(c,l,win,big){let A=ctHU(l);const o=blur(A,1);for(let i=0;i<A.length;i++)A[i]=(A[i]+o[i])*0.5+NOI[i];const g=c.getContext('2d');c.width=W*2;c.height=H*2;if(!BUF){BUF=document.createElement('canvas');BUF.width=W;BUF.height=H}
 const bg=BUF.getContext('2d'),im=bg.createImageData(W,H),[ww,wl]=WIN[win];for(let i=0;i<A.length;i++){const v=cl((A[i]-wl+ww/2)/ww,0,1)*255;im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v;im.data[i*4+3]=255}bg.putImageData(im,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(BUF,0,0,W*2,H*2);
 const X=x=>ix(x)*2,Y=z=>iz(z)*2;g.font='600 22px system-ui,sans-serif';g.fillStyle='#8fb4c8';g.fillText('R',10,H*2-14);g.fillText('L',W*2-26,H*2-14);
 const m=SC?NT.safe(()=>massNow(),null):null,h=LEV[l],hd=head(l);
 if(m&&m.shift>0.15&&h>-1.5&&h<3){const z=hd.inn.map(p=>p[1]),a=Math.max(...z),b=Math.min(...z),x=-m.side*m.shift*0.9;g.setLineDash([8,8]);g.strokeStyle='#7fd6ff';g.lineWidth=2;g.beginPath();g.moveTo(X(0),Y(a));g.lineTo(X(0),Y(b));g.stroke();g.setLineDash([]);g.strokeStyle='#ffd166';g.lineWidth=3;g.beginPath();g.moveTo(X(0),Y(0.9));g.lineTo(X(x),Y(0.9));g.stroke();g.fillStyle='#ffd166';g.textAlign=x<0?'right':'left';g.fillText((m.shift*10).toFixed(0)+' mm',X(x)+(x<0?-6:6),Y(0.9)+8);g.textAlign='left'}
 if(UI.tags&&isMix()){const TG=[];for(const p of MX.parts(SC)){if(!p.c)continue;const near=p.it.k==='punc'||p.it.k==='dai'||p.it.k==='sah'||p.it.k==='sdh'||p.it.k==='air'||p.it.k==='swell'?2.6:Math.max(0.5,p.T||0.6);if(Math.abs(p.c.y-h)>near||p.op)continue;const d=[p.c.x,p.c.z],n=Math.hypot(d[0],d[1])||1,R=Math.max(...hd.inn.map(a=>(a[0]*d[0]+a[1]*d[1])/n)),r=n<0.8?0:R+0.75,x=cl(X(n<0.8?0.9:d[0]/n*r),22,W*2-22),y0=cl(Y(n<0.8?d[1]:d[1]/n*r),22,H*2-22);let y=y0;for(let k=0;k<8&&TG.some(t=>Math.hypot(t[0]-x,t[1]-y)<36);k++)y+=y0<H?14:-14;TG.push([x,y]);
   g.beginPath();g.arc(x,y,17,0,7);g.fillStyle=p.i===UI.sel?'#ffd166':'#15323f';g.fill();g.strokeStyle='#2bc4e0';g.lineWidth=2;g.stroke();g.fillStyle=p.i===UI.sel?'#111':'#eaf7fc';g.textAlign='center';g.fillText(p.i+1,x,y+8);g.textAlign='left'}}}
const levOf=y=>{let b=0;LEV.forEach((v,i)=>{if(Math.abs(v-y)<Math.abs(LEV[b]-y))b=i});return b};

/* ================= 2. reading a report ================= */
const RK=[['edh',/\b(epi|extra)[\s-]?dural\w*|\bedh\b/g],['sdh',/\bsub[\s-]?dural\w*|\bsdhs?\b/g],['sah',/\bsub[\s-]?arach\w*|\bt?sah\b/g],['ivh',/\bintra[\s-]?ventric\w*|\bivh\b|\bventricular (?:blood|hem\w+)/g],['air',/\bp?n[eu]+mo?[\s-]?[ck]?[ck]?e?ph\w*|\bintracranial (?:air|gas)|\bair (?:bubbles?|locules?|inside)|\bfree air/g],['dai',/\bdiffuse axonal\w*|\bdai\b|\bshear(?:ing)?(?: injur\w+| hem\w+)?/g],
 ['fx',/\bfract\w*|\bfx\b/g],['cont',/\bcont[ui]s\w*|\bbruis\w*|\bpetechia\w*(?: hem\w+)?|\bpunct[ua]te? (?:hem\w+|bleed\w*|foci)/g],['ich',/\bintra[\s-]?(?:parenchymal|cerebral|axial)\w*(?: hem\w+| bleed\w*)?|\bich\b|\biph\b|\b(?:cerebellar|pontine|thalamic|basal ganglia|lobar|putaminal) (?:hem\w+|hematoma|bleed\w*)/g],['swell',/\b(?:diffuse |global |cerebral |brain )(?:cerebral |brain )?(?:edema|swelling)|\bsulcal effacement|\beffacement of (?:the )?sulci/g]];
const RP=[['front',/fronto?\w*/],['temp',/temporo?\w*/],['par',/pariet\w*/],['occ',/occipit\w*/],['syl',/sylvian\w*/],['falx',/(?:para)?falc\w*|\bfalx/],['inter',/inter[\s-]?hemispher\w*/],['tent',/tentori\w*/],['basal',/basal cistern\w*|suprasellar\w*|pre-?pontine|perimesenceph\w*|interpeduncular|ambient|\bcisterns?/],['put',/basal ganglia|putam\w*|lenti\w*|\bcaudate/],['thal',/thalam\w*/],['pf',/posterior fossa/],['cbl',/cerebell\w*/],['pons',/\bpons\b|pontine|brain ?stem/],['orb',/orbito-?frontal|(?:inferior|basi) ?frontal|gyrus rectus/],['pole',/temporal (?:pole|tip)|anterior temporal/],['vert',/vertex/],['conv',/convexit\w*|holohemispheric|hemispheric/],['pet',/petrous|mastoid|temporal bone/],['base',/skull ?base|basi?lar skull|cribriform|orbital roof|sphenoid|ethmoid|anterior fossa|clivus/]];
const PMAP={sdh:{front:'front',temp:'temp',par:'conv',occ:'post',falx:'falx',inter:'falx',tent:'tent',conv:'conv',vert:'conv'},edh:{front:'front',temp:'temp',par:'par',occ:'occ',vert:'vert',pf:'pf',cbl:'pf',pole:'temp',conv:'par',pet:'temp'},sah:{front:'front',temp:'temp',par:'par',occ:'occ',syl:'syl',inter:'inter',falx:'inter',basal:'basal',orb:'front',pole:'temp',conv:'par',vert:'par',pons:'basal',tent:'basal'},
 cont:{front:'front',temp:'temp',par:'par',occ:'occ',orb:'orb',pole:'tpole',cbl:'cbl',pf:'cbl'},punc:{front:'front',temp:'temp',par:'par',occ:'occ',orb:'front',pole:'temp'},ich:{front:'front',temp:'temp',par:'par',occ:'occ',put:'put',thal:'thal',cbl:'cbl',pf:'cbl',pons:'pons',orb:'front',pole:'temp'},air:{front:'front',temp:'temp',pole:'temp',basal:'basal',base:'front',pet:'temp',par:'front',conv:'front'},fx:{front:'front',temp:'temp',par:'par',occ:'occ',base:'base',pet:'pet',vert:'par'}};
const SIDE=/\b(bilateral|bilat|both|b\/l|left|right|lt|rt|l|r)\b/,SZW={trace:0.3,tiny:0.4,minimal:0.4,punctate:0.5,small:0.55,thin:0.5,mild:0.6,minor:0.5,moderate:1.2,large:1.8,big:1.8,thick:1.7,extensive:1.8,severe:2,massive:2.4};
function parse(txt){const res=[],miss=[];let thinner=null,shift=null;const t0=' '+txt.toLowerCase().replace(/[’']/g,"'").replace(/(\d),(\d)/g,'$1.$2').replace(/\bwth\b|\bw\/(?!o)/g,'with ').replace(/\s+/g,' ')+' ';
 const dr=t0.match(/apixaban|eliquis|rivaroxaban|xarelto|warfarin|coumadin|dabigatran|pradaxa/);if(dr)thinner={eliquis:'apixaban',xarelto:'rivaroxaban',coumadin:'warfarin',pradaxa:'dabigatran'}[dr[0]]||dr[0];
 const ms=t0.match(/(\d+(?:\.\d+)?)\s*mm(?:(?!\d)[^.;]){0,30}shift|shift[^.;\d]{0,24}(\d+(?:\.\d+)?)\s*mm/);if(ms)shift=+(ms[1]||ms[2]);
 for(const sent of t0.split(/(?<!\d)\.|\.(?!\d)|[;\n]/)){if(!/[a-z]/.test(sent))continue;const hit=[];for(const[k,re]of RK){re.lastIndex=0;let m;while((m=re.exec(sent)))hit.push({k,a:m.index,b:m.index+m[0].length,w:m[0]})}hit.sort((a,b)=>a.a-b.a||b.b-a.b);
  const H=hit.filter((h,i)=>!hit.some((o,j)=>j!==i&&o.a<=h.a&&o.b>=h.b&&(o.b-o.a>h.b-h.a||j<i)));
  if(!H.length){if(!/\b(no|normal|without|patient|history|comparison|technique|ct|intact|clear|unremarkable|patent)\b/.test(sent)&&!/shift/.test(sent)&&sent.trim().split(' ').length>1)miss.push(sent.trim());continue}
  let from=0,neg=false;H.forEach((h,i)=>{const nx=H[i+1];let to=sent.length;if(nx){const gap=sent.slice(h.b,nx.a);let cut=-1,m;const re=/,\s*(?:and |with )?|\band\b|\bwith\b|\bplus\b|\+|&|\bas well as\b|\balso\b|\bthen\b|\/|\bor\b/g;let first=-1;while((m=re.exec(gap))){if(first<0)first=m.index;const rest=gap.slice(m.index+m[0].length);cut=m.index;if(/^\s*(?:also |then |a |an |few |multiple |small |tiny |scattered |punctate |thin |large |the |associated |underlying |acute |chronic |trace |some |\d)/.test(rest)&&m[0].trim()!=='/'){break}}to=cut<0?h.b:h.b+cut}
    const seg=sent.slice(from,to),joined=sent.slice(from,h.a);from=to;
    if(/\b(no|without|w\/o|negative for|denies|resolved)\b/.test(joined))neg=true;else if(i&&!/^\s*(?:,|or\b|\/|nor\b|,? and\b)/.test(seg)||/\b(but|with|there is|there are|small|large|left|right)\b/.test(joined))neg=false;if(neg)return;one(h,seg)})}
 function one(h,seg){let k=h.k;const pre=seg;if(k==='cont'&&/punct|petech|pin-?point|micro/.test(pre))k='punc';if(k==='ich'&&/punct|petech|pin-?point|micro/.test(pre))k='punc';
  let sdh2=k==='sdh'&&/acute[\s-]*on[\s-]*chronic/.test(pre);
  /* sides and places in reading order: "left frontal and right temporal" */
  const tok=[];let m;const rs=new RegExp(SIDE.source,'g');while((m=rs.exec(pre)))tok.push({a:m.index,s:/^b/.test(m[1])?'B':m[1][0].toUpperCase()});const used=[];
  for(const[p,re]of RP.slice().reverse()){const g=new RegExp(re.source,'g');while((m=g.exec(pre))){const a=m.index,b=a+m[0].length;if(used.some(u=>a<u[1]&&b>u[0]))continue;used.push([a,b]);const w=m[0];tok.push({a,p});if(/^fronto-?par|^frontopar/.test(w))tok.push({a:a+0.1,p:'par'});else if(/^frontotem/.test(w))tok.push({a:a+0.1,p:'temp'});else if(/^temporopar/.test(w))tok.push({a:a+0.1,p:'par'});else if(/^temporooc/.test(w)||/^parietooc/.test(w)||/^parieto-?oc/.test(w))tok.push({a:a+0.1,p:'occ'})}}
  tok.sort((a,b)=>a.a-b.a);let cur=null;const pairs=[],open=[];for(const x of tok){if(x.s){for(const o of open)o.s=x.s;if(open.length&&!/on the |sided?/.test(pre.slice(Math.max(0,x.a-9),x.a)))0;open.length=0;cur=x.s;pairs.lastS=x.s}else{const o={p:x.p,s:cur};pairs.push(o);if(!cur)open.push(o)}}
  const map=PMAP[k]||{},pl=[];for(const o of pairs){const p=map[o.p];if(p&&!pl.some(x=>x.p===p&&x.s===o.s))pl.push({p,s:o.s})}if(k==='sdh'&&pl.some(o=>o.p==='front')&&pairs.some(o=>o.p==='par')){for(let i=pl.length-1;i>=0;i--)if(pl[i].p==='front')pl.splice(i,1)}
  const side=pairs.lastS;if(!pl.length)pl.push({p:k==='ivh'?(/third|fourth|3rd|4th/.test(pre)?'third':'lat'):k==='fx'&&/base|basilar/.test(pre)?'base':k==='punc'?'all':k==='sah'?'front':Object.keys(K[k].pl)[0],s:side,g:!/ivh|dai|swell/.test(k)&&!(k==='sdh')});
  /* size */
  let z=null,mL=null;const g=/(\d+(?:\.\d+)?)(?:\s*(?:x|by|×)\s*(\d+(?:\.\d+)?))?(?:\s*(?:x|by|×)\s*(\d+(?:\.\d+)?))?\s*(mm|cm|ml|cc|milliliters?|millimeters?|centimeters?)\b(?! of (?:midline )?shift|[^.;]{0,16}shift)/.exec(pre);
  if(g){const v=[g[1],g[2],g[3]].filter(Boolean).map(Number),u=g[4];if(/^(ml|cc|milli?l)/.test(u)&&!/^millim/.test(u))mL=v[0];else{const f=/^c/.test(u)?10:1,w=v.map(a=>a*f);z=/sdh|edh|sah/.test(k)?Math.min(...w):w.length>2?2*Math.cbrt(3*(w[0]*w[1]*w[2]/2)/(4*Math.PI)):w.reduce((a,b)=>a+b,0)/w.length}}
  const A={conv:72,front:38,temp:32,post:38,falx:30,tent:26};if(mL!=null){if(k==='air')z=mL;else if(k==='ich'||k==='cont')z=20*Math.cbrt(3*mL/(4*Math.PI));else if(k==='sdh')z=mL/A[pl[0].p]*10;else if(k==='edh')z=6*Math.sqrt(mL/6)}
  if(k==='air'&&mL==null&&z!=null)z=null;if(k==='punc'){z=null;const c=/\b(\d+)\s+(?:\w+\s+){0,2}(?:punct|petech|pin)/.exec(pre)||/(?:punct|petech|pin)\w*\s+\w+\s*\(?x?(\d+)\b(?!\s*(?:mm|cm))/.exec(pre);z=c?+c[1]:/\ba (?:single|punct)|\bsingle|\bone\b/.test(pre)?1:/few|couple/.test(pre)?3:/multiple|numerous|many|scattered|innumer/.test(pre)?8:5}
  if(k==='dai'){const c=/grade\s*(iii|ii|i|\d)/.exec(pre);z=c?({i:1,ii:2,iii:3}[c[1]]||+c[1]):/brain ?stem|midbrain/.test(pre)?3:/callos|splen/.test(pre)?2:1}
  if(k==='fx'&&z==null)z=/depress/.test(pre)?8:0;if(k==='fx'&&!/depress/.test(pre))z=0;
  let gs=false;if(z==null){const K0=K[k].z,w=Object.keys(SZW).find(w=>new RegExp('\\b'+w+'\\b').test(pre));z=K0[2]*(w?SZW[w]:1);gs=!w}
  z=k==='ivh'?Math.round(z/5)*5:Math.round(z);
  const chr=k==='sdh'&&/chronic|\bold\b|hygroma/.test(pre);for(const o of pl){let s=o.s||side,ns=false;if(MX.midP(k,o.p))s='M';else if(!s){s=/sah|air|ivh|punc/.test(k)?'B':'L';ns=true}
   const zz=k==='punc'&&pl.length>1?Math.max(1,Math.round(z/pl.length)):z;const add=(z2,age)=>{const it=MX.norm({k,s,p:o.p,z:z2,age});if(!it)return;const old=res.find(r=>r.k===it.k&&r.p===it.p&&(r.s===it.s||r.s==='B')&&r.age===it.age);if(old){if(!gs)old.z=it.z;return}it.note=(ns?'side not given':'')+(o.g?(ns?', ':'')+'place not given':'')+(gs&&!/punc|dai|fx/.test(k)?(ns||o.g?', ':'')+'size not given':'');res.push(it)};
   if(sdh2){add(Math.round(zz*0.65),'chronic');add(Math.max(2,Math.round(zz*0.35)))}else add(zz,chr?'chronic':undefined)}}
 return{list:res,miss,thinner,shift}}

/* ================= 3. the builder ================= */
const css=document.createElement('style');css.textContent=`
#mixbox .mxl{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;margin:4px 0 8px}#mixbox .mxl div{background:#13202a;border:1px solid #253645;border-radius:8px;padding:4px 6px;min-width:0}#mixbox .mxl small{display:block;color:#8fa3b4;font-size:12px}#mixbox .mxl strong{font-size:16px;overflow-wrap:anywhere}#mixbox .mxl .bad{border-color:#b0503f;background:#331a18}#mixbox .mxl .bad strong{color:#ff9d8e}#mixbox .mxl .warn strong{color:#f0b04a}
#mixbox .mxct{position:relative;background:#000;border-radius:10px;overflow:hidden;border:1px solid #253645}#mixbox .mxct canvas{width:auto;max-width:100%;height:min(46vh,420px);margin:0 auto;border-radius:0;background:#000;touch-action:pan-y}
#mixbox .mxrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}#mixbox .mxrow>span{color:#93a6b6;font-size:13px}#mixbox .mxrow input[type=range]{flex:1 1 120px;min-width:0;accent-color:#2bc4e0;height:30px}
#mixbox .mxb{background:#1b2c39;border:1px solid #35506a;color:#e3edf4;border-radius:9px;padding:7px 10px;cursor:pointer;font-size:13px;min-height:34px;line-height:1.25;text-align:left}#mixbox .mxb:hover{border-color:#2bc4e0}#mixbox .mxb.on{background:#1d5568;border-color:#2bc4e0;color:#fff}#mixbox .mxb.go{background:#1d4a2e;border-color:#3fae6a}
#mixbox .mxc{border:1px solid #2a3f4f;border-radius:10px;background:#121d26;padding:7px 9px;margin:7px 0}#mixbox .mxc.sel{border-color:#ffd166}#mixbox .mxc .t{display:flex;gap:7px;align-items:center}#mixbox .mxc .t b{flex:1;min-width:0;font-size:14px;line-height:1.3;overflow-wrap:anywhere}#mixbox .mxc .no{flex:none;width:23px;height:23px;border-radius:50%;background:#15323f;border:1px solid #2bc4e0;display:grid;place-items:center;font-size:12.5px;font-weight:700}
#mixbox .mxc .t button{flex:none}#mixbox .mxc select{flex:1 1 90px;min-width:0;min-height:34px}#mixbox .mxc .v{flex:none;min-width:92px;text-align:right;color:#eaf7fc;font-weight:600}#mixbox .mxc .nt{color:#f0b04a;font-size:12.5px}
#mixbox #mxt{width:100%;box-sizing:border-box;min-height:124px;background:#0b141b;color:#e3edf4;border:1px solid #35506a;border-radius:8px;padding:8px;font:14px/1.4 system-ui,sans-serif;resize:vertical}
#mixbox .mxp{margin:4px 0;padding-left:20px}#mixbox .mxp li{margin:7px 0;line-height:1.4}#mixbox .mxp em{font-style:normal;font-weight:700;font-size:12px}#mixbox .mxi{border-left:3px solid #2bc4e0;padding:2px 0 2px 9px;margin:7px 0;line-height:1.4}`;document.head.appendChild(css);
css.textContent+=`
#mixgo::after{content:'▾';float:right;margin-top:-1.3em}#mixgo[aria-expanded=true]::after{content:'▴'}#mixgo{scroll-margin-top:64px}#mixbox{display:none;border:1px solid #2bc4e0;border-top:0;border-radius:0 0 10px 10px;margin:-6px 0 12px;padding:8px 10px 12px;background:#0f161d;color:#dbe5ee;font:13.5px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}#mixbox.on{display:block}#mixgo[aria-expanded=true]{border-radius:10px 10px 0 0!important}
#mixbox h3{margin:14px 0 5px;font-size:14.5px;color:#e9f1f7}#mixbox p{margin:4px 0}#mixbox .note{color:#93a6b6;font-size:12.5px}#mixbox .ok{color:#6fe39a}#mixbox .warn{color:#f0b04a}#mixbox canvas{display:block}#mixbox .cs{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px}#mixbox .cs b{flex:1 1 140px;min-width:0;font-size:14px;overflow-wrap:anywhere}
#mixbox select,#mixbox input[type=text]{background:#0b141b;color:#e3edf4;border:1px solid #35506a;border-radius:6px;padding:4px 5px;font-size:13px;max-width:100%}#mixbox details{border:1px solid #243340;border-radius:8px;padding:4px 8px;margin:8px 0;background:#101a22}#mixbox summary{cursor:pointer;font-weight:600}`;
/* the section itself: it opens under its button in the Cases tab and stays there while the injuries change */
const GO=q('#mixgo'),BX=document.createElement('div');BX.id='mixbox';BX.innerHTML='<div class="mxin"></div>';GO.after(BX);
const INN=BX.firstChild,shown=()=>BX.classList.contains('on'),stay=()=>showTab('scen');
const sig=()=>SC?(isMix()?SC._mixk:'')+'|'+(SC.title||''):'';
let SG0='',SG1='';
const redraw=()=>{if(!shown())return;SG0=sig();INN.style.minHeight=INN.offsetHeight+'px';B.render(INN);INN.style.minHeight=''};
const fold=on=>{BX.classList.toggle('on',on);GO.setAttribute('aria-expanded',on);if(on)redraw()};
GO.setAttribute('aria-expanded',false);GO.onclick=()=>{if(shown())fold(false);else MX.open()};
const list=()=>isMix()?SC.mix.map(i=>Object.assign({},i)):[];
let NOTE={},MSG='';
/* a changed ready-made patient is no longer that patient: the old story and its numbers go, the injuries stay */
function apply(L,o){if(isMix()&&!SC.pid)MX.set(L,o);else{const S=isMix()?SC:null;begin(Object.assign({mix:L,anticoag:S?S.anticoag:'none',room:S?S.room:0},o||{}))}UI.key='';ttl()}
function opts(o,v){return Object.entries(o).map(([a,b])=>`<option value="${a}"${a===v?' selected':''}>${E(b.charAt(0).toUpperCase()+b.slice(1))}</option>`).join('')}
function card(it,i){const Z=K[it.k].z,mid=MX.midP(it.k,it.p),one=Object.keys(K[it.k].pl).length<2;return`<div class="mxc${UI.sel===i?' sel':''}" data-i="${i}"><div class="t"><span class="no">${i+1}</span><b>${K[it.k].i} ${E(MX.nameOf(it))}</b><button class="mxb" data-a="show" title="Show it on the brain and the CT">🎯 Show</button><button class="mxb" data-a="del" aria-label="Remove">✕</button></div>
 ${NOTE[i]?`<div class="nt">⚠ ${E(NOTE[i])}: check it</div>`:''}<div class="mxrow">${mid?'':`<select data-f="s" aria-label="Side">${opts({L:'Left',R:'Right',B:'Both sides'},it.s)}</select>`}${one?'':`<select data-f="p" aria-label="Place">${opts(K[it.k].pl,it.p)}</select>`}${it.k==='sdh'?`<select data-f="age" aria-label="Age">${opts({'':'Fresh blood',chronic:'Old blood (weeks)'},it.age||'')}</select>`:''}</div>
 <div class="mxrow"><input type="range" data-f="z" min="${Z[0]}" max="${Z[1]}" step="${Z[3]}" value="${it.z}" aria-label="Size"><span class="v">${E(MX.sizeTxt(it))}</span></div></div>`}
const EX='Example: Scattered SAH in the bilateral frontal and left temporal lobes. Punctate contusions in the left temporal lobe. Small frontal pneumocephalus. 6 mm right subdural.';
let BODY=null;
const B={
 render(b){BODY=b;const M=isMix(),L=list(),sv=get('mix.saved')||[];
  b.innerHTML=(M?`<div class="cs"><b>${E(SC.title||'My mix')}</b><button class="mxb" data-a="clin">📋 Vitals and treatment</button></div><div class="mxl"></div><div class="mxct"><canvas></canvas></div><div class="mxrow"><span>Level</span><input type="range" id="mxL" min="0" max="${LEV.length-1}" value="${UI.l}" aria-label="CT level, from the base to the top"></div>
   <div class="mxrow">${[['brain','Brain'],['blood','Blood'],['bone','Bone']].map(([a,n])=>`<button class="mxb${UI.win===a?' on':''}" data-w="${a}">${n}</button>`).join('')}<button class="mxb${UI.tags?' on':''}" data-a="tags">Numbers</button></div>
   <div class="mxrow"><span>Time</span>${[[0,'First CT'],[6,'6 h'],[24,'24 h'],[48,'48 h']].map(([h,n])=>`<button class="mxb" data-t="${h}">${n}</button>`).join('')}</div>
   <p class="note">Drawn from the 3D model, so it moves with the mix. The patient's left is on your right. A teaching picture, not a real scan.</p>
   <h3>Injuries in this head: ${L.length}</h3>${L.length?L.map(card).join(''):'<p class="note">None yet. Tap one below, or type the report.</p>'}`
   :'<h3>Several injuries at once</h3><p>Real head injuries are mixtures. Add each one with its own place, side and size, and the brain, the CT, the pressure and the advice follow.</p>')+
  (MSG?`<p class="ok">${MSG}</p>`:'')+`<h3>+ Add an injury</h3><div class="mxrow">${Object.entries(K).map(([k,v])=>`<button class="mxb" data-add="${k}">${v.i} ${E(v.n)}</button>`).join('')}</div>
  <h3>Or type the CT report</h3><textarea id="mxt" placeholder="${E(EX)}">${E(UI.txt||'')}</textarea><div class="mxrow"><button class="mxb go" data-a="read">Build it from this text</button>${M&&L.length?'<button class="mxb" data-a="readadd">Add to this mix</button>':''}</div><p class="note">Read on this device only. Leave out names, dates of birth and record numbers.</p><div id="mxr">${UI.rep||''}</div>
  <div id="mxadv"></div>
  <details${M?'':' open'}><summary>Ready-made mixes</summary><div class="mxrow">${PRE.mix.map(p=>`<button class="mxb" data-pre="${p[0]}">${E(p[1])}</button>`).join('')}</div></details>
  ${M?`<details${sv.length?' open':''}><summary>Patient, save and share</summary><div class="mxrow"><span>Blood thinner</span><select id="mxac">${opts({none:'None',apixaban:'Apixaban',rivaroxaban:'Rivaroxaban',warfarin:'Warfarin',dabigatran:'Dabigatran'},SC.anticoag||'none')}</select></div><div class="mxrow"><span>Brain</span><select id="mxrm">${opts({0:'Normal size',50:'Shrunken with age: more spare room'},String(SC.room||0))}</select></div><div class="mxrow"><input type="text" id="mxn" placeholder="Name this mix" style="flex:1 1 130px;min-height:32px"><button class="mxb" data-a="save">Save</button><button class="mxb" data-a="link">Copy link</button><button class="mxb" data-a="clear">Remove all</button></div><div class="mxrow">${sv.map((s,i)=>`<button class="mxb" data-sv="${i}">${E(s.n)}</button><button class="mxb" data-dv="${i}" aria-label="Delete ${E(s.n)}">✕</button>`).join('')}</div></details>`
   :sv.length?`<h3>Your saved mixes</h3><div class="mxrow">${sv.map((s,i)=>`<button class="mxb" data-sv="${i}">${E(s.n)}</button>`).join('')}</div>`:''}`;
  MSG='';UI.key='';wire(b);live(b)},
};
/* follow the case and the clock; nothing runs while the section is folded or another tab is open */
setInterval(()=>{if(!shown()||!INN.offsetParent)return;if(sig()!==SG0){if(!INN.contains(document.activeElement)||!/^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName))redraw();return}
 if(!isMix())return;const k=SC.t.toFixed(2)+'|'+SC.events.length;if(k!==SG1){SG1=k;live(INN)}else draw()},300);
function live(b){if(!isMix())return;const n=q('.mxl',b);if(!n)return;const m=massNow(),g=gcsNow(),[pl,pr]=pupils(),icp=Math.round(m.icp),sh=(m.shift*10).toFixed(0);const x=(l,v,c)=>`<div class="${c||''}"><small>${l}</small><strong>${v}</strong></div>`;
 n.innerHTML=x('ICP est.',icp,icp>22?'bad':icp>15?'warn':'')+x('Shift',sh+' mm',sh>5?'bad':sh>2?'warn':'')+x('GCS',g,g<9?'bad':g<14?'warn':'')+x('Pupils R/L',pr+'/'+pl,Math.abs(pl-pr)>=1||pl>5.5?'bad':'')+x('Blood',m.V.toFixed(0)+' mL',m.V>50?'bad':m.V>25?'warn':'');
 const A=MX.advice(SC),C=['','#8fd0ff','#f0b04a','#ff7d6e'],D=['','Keep in mind','Today','Now'];q('#mxadv',b).innerHTML=A.list.length?`<h3>What matters most</h3><ol class="mxp">${A.list.map(a=>`<li><b>${a.i!=null&&!a.t.startsWith(MX.nameOf(SC.mix[a.i]))?`(${a.i+1}) `:''}${E(a.t)}</b> <em style="color:${C[a.lv]}">${D[a.lv]}</em><br>${E(a.d)}</li>`).join('')}</ol>${A.inter.length?`<h3>What they do to each other</h3>${A.inter.map(a=>`<div class="mxi"><b>${E(a.t)}.</b> ${E(a.d)}</div>`).join('')}`:''}`:'';
 b.querySelectorAll('[data-t]').forEach(e=>e.classList.toggle('on',Math.abs(SC.t-e.dataset.t)<0.4));draw()}
function draw(){const c=BODY&&q('.mxct canvas',BODY);if(!c||!isMix()||!c.isConnected)return;const m=massNow(),k=[SC._mixk,SC.t.toFixed(2),SC.room,SC.events.length,UI.l,UI.win,UI.tags,UI.sel,m.icp.toFixed(1),m.shift.toFixed(3)].join('|');if(k===UI.key)return;UI.key=k;try{ctDraw(c,UI.l,UI.win)}catch(e){console.warn('[mix ct]',e)}}
let TM=0;
function goLevel(i){const p=MX.parts(SC).find(p=>p.i===i);if(p&&p.c){UI.l=levOf(p.it.k==='sdh'&&p.it.p==='conv'?2:p.c.y);const s=q('#mxL',BODY);if(s)s.value=UI.l}return p}
function read(add){const v=q('#mxt',BODY).value;UI.txt=v;if(!v.trim())return;const r=parse(v),base=add?list():[];const L=base.concat(r.list.map(({note,...i})=>i));
 if(!r.list.length){UI.rep='<p class="warn">I found no injury in this text. Try words such as "left frontal contusion 12 mm" or "right subdural 8 mm".</p>';redraw();return}
 NOTE={};r.list.forEach((i,k)=>{if(i.note)NOTE[base.length+k]=i.note});UI.sel=-1;const ac={anticoag:r.thinner||(add&&SC&&SC.anticoag)||'none'};if(add)apply(L,ac);else begin(Object.assign({mix:L,room:0},ac));
 const m=massNow();UI.rep=`<p class="ok">Built ${r.list.length} ${r.list.length===1?'injury':'injuries'}${r.thinner?' on '+E(r.thinner):''}.</p>`+(r.shift!=null?`<p>The report says ${r.shift} mm of shift, the model gives ${(m.shift*10).toFixed(0)} mm.</p>`:'')+(r.miss.length?`<p class="warn">Not drawn: ${r.miss.map(E).join(' · ')}</p>`:'');ttl();goMain();redraw()}
function goMain(){const p=isMix()&&MX.mainQ(SC);if(p)goLevel(p.i)}
function ttl(){if(isMix()&&!SC.pid)$('#ttl').textContent=SC.title}
function wire(b){b.onclick=e=>{const t=e.target.closest('button');if(!t||!b.contains(t))return;const d=t.dataset,c=t.closest('.mxc'),i=c?+c.dataset.i:-1,L=list();
  if(d.add){NOTE={};const z=K[d.add].z[2],p=Object.keys(K[d.add].pl),used=L.filter(x=>x.k===d.add).map(x=>x.p),pl=p.find(x=>!used.includes(x))||p[0];if(L.length>=14){MSG='14 injuries is the most one head can hold here.';redraw();return}L.push(MX.norm({k:d.add,s:'L',p:pl,z}));UI.sel=L.length-1;apply(L);const q1=goLevel(UI.sel);if(q1)MX.look(q1);redraw();setTimeout(()=>{const x=q('.mxc.sel',BODY);if(x)x.scrollIntoView({block:'nearest'})},30);return}
  if(d.a==='clin'){showTab('clin');return}
  if(d.a==='del'){NOTE={};L.splice(i,1);UI.sel=-1;apply(L);redraw();return}
  if(d.a==='show'){UI.sel=i;const p=goLevel(i);if(p)MX.look(p);b.querySelectorAll('.mxc').forEach(x=>x.classList.toggle('sel',+x.dataset.i===i));draw();if(NT.phone()){const st=q('#stage,.stage');if(st)st.scrollIntoView({behavior:'smooth',block:'start'})}return}
  if(d.w){UI.win=d.w;b.querySelectorAll('[data-w]').forEach(x=>x.classList.toggle('on',x===t));draw();return}
  if(d.a==='tags'){UI.tags=!UI.tags;t.classList.toggle('on',UI.tags);draw();return}
  if(d.t){setT(+d.t);live(b);return}
  if(d.a==='read')return read(0);if(d.a==='readadd')return read(1);
  if(d.pre){NOTE={};UI.sel=-1;UI.rep='';const ch=document.querySelector(`.chip[data-p="${d.pre}"]`);if(ch)ch.click();stay();goMain();redraw();return}
  if(d.a==='clear'){NOTE={};UI.sel=-1;UI.rep='';apply([]);redraw();return}
  if(d.a==='save'){const n=q('#mxn',b).value.trim()||'Mix '+((get('mix.saved')||[]).length+1),s=(get('mix.saved')||[]).filter(x=>x.n!==n);s.push({n,m:SC.mix,a:SC.anticoag||'none',r:SC.room||0});put('mix.saved',s.slice(-30));MSG='Saved on this device: '+E(n);redraw();return}
  if(d.a==='link'){const u=location.origin+location.pathname+'?mix='+enc(SC.mix,SC.anticoag,SC.room);const ok=()=>{t.textContent='✓ Link copied'};if(navigator.clipboard)navigator.clipboard.writeText(u).then(ok,()=>{UI.rep='<p style="overflow-wrap:anywhere">'+E(u)+'</p>';redraw()});else{UI.rep='<p style="overflow-wrap:anywhere">'+E(u)+'</p>';redraw()}return}
  if(d.sv){const s=(get('mix.saved')||[])[+d.sv];if(s){NOTE={};UI.sel=-1;UI.rep='';fresh(s.m,s.a,s.n,s.r)}return}
  if(d.dv){const s=get('mix.saved')||[];s.splice(+d.dv,1);put('mix.saved',s);redraw()}};
 b.onchange=e=>{const t=e.target,c=t.closest('.mxc');if(t.id==='mxac'){apply(list(),{anticoag:t.value});live(b);return}if(t.id==='mxrm'){apply(list(),{room:+t.value});live(b);return}if(!c||t.type==='range')return;const i=+c.dataset.i,L=list();if(t.dataset.f==='age')L[i].age=t.value||undefined;else L[i][t.dataset.f]=t.value;delete NOTE[i];if(L[i].s==='M')L[i].s='L';L[i]=MX.norm(L[i]);UI.sel=i;apply(L);const p=goLevel(i);if(p)MX.look(p);redraw()};
 b.oninput=e=>{const t=e.target;if(t.id==='mxt'){UI.txt=t.value;return}if(t.id==='mxL'){UI.l=+t.value;draw();return}if(t.type!=='range')return;const c=t.closest('.mxc'),i=+c.dataset.i;q('.v',c).textContent=MX.sizeTxt(Object.assign({},SC.mix[i],{z:+t.value}));clearTimeout(TM);TM=setTimeout(()=>{if(!isMix())return;const L=list();if(!L[i])return;L[i].z=+t.value;apply(L);SG0=sig();live(b)},90)};
 const cv=q('.mxct',b);if(cv)cv.addEventListener('wheel',e=>{e.preventDefault();UI.l=cl(UI.l+(e.deltaY>0?-1:1),0,LEV.length-1);q('#mxL',b).value=UI.l;draw()},{passive:false})}
function begin(o){document.querySelectorAll('.chip[data-p].on').forEach(x=>x.classList.remove('on'));start(Object.assign({kind:'tbi',type:'mix',title:'My mix',ivk:MX.IVK()},o,{mix:o.mix.map(i=>Object.assign({},i))}));if(shown())stay()}
function fresh(m,a,n,r){begin({title:n||'My mix',mix:m,anticoag:a||'none',room:r||0});MX.open()}
const enc=(m,a,r)=>encodeURIComponent(m.map(i=>[i.k,i.s,i.p,i.z].join('.')+(i.age?'.c':'')).join('_')+'~'+(a||'none')+(r?'~'+r:''));
const dec=s=>{const[a,b,r]=s.split('~');return{m:a.split('_').map(x=>{const[k,s2,p,z,c]=x.split('.');return MX.norm({k,s:s2,p,z:+z,age:c?'chronic':undefined})}).filter(Boolean).slice(0,14),a:/^(apixaban|rivaroxaban|warfarin|dabigatran)$/.test(b)?b:'none',r:+r===50?50:0}};
MX.open=()=>{NOTE={};if(isMix())goMain();stay();fold(true);const g=()=>GO.scrollIntoView({block:'start'});g();setTimeout(g,120)};MX.parse=parse;MX.ct=ctDraw;MX.LEV=LEV;MX.UI=UI;MX.fresh=fresh;
{const u=new URLSearchParams(location.search).get('mix');if(u)setTimeout(()=>{const d=dec(u);if(d.m.length)fresh(d.m,d.a,'Shared mix',d.r)},400)}
})();
