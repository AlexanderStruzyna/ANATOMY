/* ===== mixlab.js: several head injuries at once (Alex, 2026-12-23: "often head stuff has multiple things going on at the same time").
   A mixed case is {kind:'tbi', type:'mix', mix:[item, item, ...]}. Each item has its own kind, side, place and size:
     {k:'sdh', s:'L', p:'conv', z:8, age:'chronic'}
   Optional details: age ('sub', 'chronic', 'mixed', 'hyg'; subdurals only), act (bleeding right now), ed (1 or 2: swelling already there),
   o (open scalp over a fracture). S.pt is the patient: {age, sex, mech, tsi (hours since the injury), ap (antiplatelet), bp, o2, inj}.
   KINDS below lists every kind with its places and its size scale. Sizes are the ones a CT report uses (mm thick, mm across, mL, count)
   and mean "at the first CT" (t = 0); growth, treatment and time work on top of that.
   Everything else follows from the list: the dents in the brain (MIXV, read by applyMass), the clots, air, fractures and swelling
   in 3D, shift, pressure, herniation, exam, what matters most and what the injuries do to each other.
   mixui.js draws the builder and the CT. Coordinates: cm, +x patient left, +y up, +z front. ===== */
(()=>{
if(typeof SC==='undefined'||typeof pmMass!=='function')return;
const C6=window.CASES6;
const isMix=S=>!!(S&&S.kind==='tbi'&&S.type==='mix');
const SG={L:1,R:-1},LR={L:'Left',R:'Right'},cl=clamp;
const CEN=V(SDHC[0],SDHC[1],SDHC[2]);

/* ================= 1. what can be added ================= */
/* z: [min, max, start, step, unit]; places: id -> label. mid: the place has no side */
const KINDS={
 sdh:{n:'Subdural',i:'🌙',z:[2,25,8,1,'mm thick'],pl:{conv:'convexity (over the whole side)',front:'frontal',temp:'temporal',par:'parietal',post:'back (parieto-occipital)',falx:'beside the falx',tent:'on the tentorium'}},
 edh:{n:'Epidural',i:'🥚',z:[3,35,14,1,'mm thick'],pl:{temp:'temporal',tpole:'temporal pole',front:'frontal',par:'parietal',occ:'occipital',vert:'top of the head',pf:'posterior fossa'},mid:['vert']},
 sah:{n:'Subarachnoid blood',i:'🩸',z:[1,6,2,1,'mm thick'],pl:{front:'frontal',temp:'temporal',par:'parietal',occ:'occipital',syl:'Sylvian fissure',inter:'between the hemispheres',basal:'basal cisterns'},mid:['inter','basal']},
 cont:{n:'Contusion',i:'🟣',z:[6,60,18,1,'mm across'],pl:{orb:'frontal, above the eye',front:'frontal',tpole:'temporal pole',temp:'temporal',oper:'beside the Sylvian fissure',para:'top, beside the midline',par:'parietal',occ:'occipital',cbl:'cerebellum'}},
 punc:{n:'Punctate contusions',i:'🔴',z:[1,24,5,1,'spots'],pl:{front:'frontal',temp:'temporal',par:'parietal',occ:'occipital',para:'top, beside the midline',deep:'deep gray matter',cbl:'cerebellum',all:'scattered'}},
 ich:{n:'Hematoma in the brain',i:'🔶',z:[8,75,26,1,'mm across'],pl:{put:'basal ganglia',caud:'caudate',thal:'thalamus',front:'frontal',temp:'temporal',par:'parietal',occ:'occipital',cbl:'cerebellum',mid:'midbrain',pons:'pons'},mid:['mid','pons']},
 ivh:{n:'Blood in the ventricles',i:'💧',z:[5,100,25,5,'% filled'],pl:{lat:'lateral ventricle',third:'third and fourth'},mid:['third']},
 air:{n:'Air (pneumocephalus)',i:'🎈',z:[1,80,6,1,'mL'],pl:{front:'frontal',temp:'temporal',vent:'inside the ventricles',basal:'around the brainstem'},mid:['vent','basal']},
 fx:{n:'Skull fracture',i:'⚡',z:[0,20,0,1,'mm pushed in'],pl:{front:'frontal',sinus:'frontal sinus',temp:'temporal',par:'parietal',occ:'occipital',vert:'top, through the suture',base:'front skull base',pet:'petrous (ear)',cliv:'clivus'},mid:['sinus','vert','cliv']},
 scalp:{n:'Scalp swelling',i:'🤕',z:[3,30,10,1,'mm thick'],pl:{front:'forehead',temp:'temple',par:'parietal',occ:'back of the head'}},
 dai:{n:'Shear injury (DAI)',i:'✴️',z:[1,3,1,1,'grade'],pl:{all:'both hemispheres'},mid:['all']},
 swell:{n:'Brain swelling',i:'🫧',z:[5,100,30,5,'%'],pl:{all:'whole brain',hem:'one side'},mid:['all']}};
const ZMAX={ich:{pons:30,mid:20,thal:45,caud:40,cbl:60},cont:{cbl:45,tpole:50,orb:55},edh:{pf:25,tpole:22}};   // what fits at a place
const zMax=(k,p)=>ZMAX[k]&&ZMAX[k][p]||KINDS[k].z[1];
const AGES={sub:'Subacute (4 to 20 days)',mixed:'New bleeding into old',chronic:'Old blood (weeks)',hyg:'Clear fluid (hygroma)'};
const CLOT=/^(sdh|edh|cont|ich)$/;
const midP=(k,p)=>!!(KINDS[k].mid&&KINDS[k].mid.includes(p));
/* a clean item: known kind and place, size inside its scale, a side where one is needed */
function norm(it){const K=KINDS[it&&it.k];if(!K)return null;const p=K.pl[it.p]?it.p:Object.keys(K.pl)[0];let z=cl(isFinite(+it.z)&&it.z!==''&&it.z!=null?+it.z:K.z[2],K.z[0],zMax(it.k,p)),st=K.z[3];z=+(Math.round(z/st)*st).toFixed(2);
 const o={k:it.k,s:midP(it.k,p)?'M':/^[LRB]$/.test(it.s)?it.s:'L',p,z};if(it.k==='sdh'&&AGES[it.age])o.age=it.age;if(it.act&&CLOT.test(it.k)&&!/sub|chronic|hyg/.test(o.age||''))o.act=1;if((it.k==='cont'||it.k==='ich')&&+it.ed>0)o.ed=Math.min(2,+it.ed);if(it.k==='fx'&&it.o)o.o=1;return o}
const AGEW={chronic:'chronic ',sub:'subacute ',mixed:'acute on chronic ',hyg:''};
const airSh=it=>it.k==='air'&&(it.p==='front'||it.p==='temp');
const sidesOf=it=>it.s==='B'?['L','R']:it.s==='M'?['M']:[it.s];
const extra=it=>[it.act?'bleeding now':'',it.ed?(it.ed>1?'marked':'some')+' swelling around it':'',it.o?'open wound':''].filter(Boolean).join(', ');
function sizeTxt(it,z){const K=KINDS[it.k],v=z==null?it.z:z;if(it.k==='fx')return v?v+' mm pushed in':'crack only';if(it.k==='dai')return'grade '+v;if(it.k==='punc')return v+(v===1?' spot':' spots');return v+' '+K.z[4].replace(/^%/,'%')}
function nameOf(it){const K=KINDS[it.k],pl=K.pl[it.p],sd=it.s==='B'||it.s==='M'?'':LR[it.s]+' ';
 const sub=it.age==='hyg'?'subdural hygroma':'subdural',aw=AGEW[it.age]||'';const n={sdh:aw+sub,edh:'epidural',sah:'subarachnoid blood',cont:'contusion',punc:'punctate contusions',ich:'hematoma',ivh:'ventricular blood',air:'air',fx:'fracture',dai:'shear injury',swell:'brain swelling',scalp:'scalp swelling'}[it.k];
 let t;if(it.k==='sdh'){const w={conv:'convexity',front:'frontal',temp:'temporal',par:'parietal',post:'posterior'}[it.p];t=w?aw+w+' '+sub:n+' '+pl}else if(it.k==='dai'||it.k==='swell')t=it.p==='hem'?'hemisphere swelling':n;else if(it.k==='scalp')t=n+(it.p==='occ'?' at the back of the head':it.p==='front'?' on the forehead':it.p==='temp'?' at the temple':' over the parietal bone');else if(it.p==='sinus')t='frontal sinus fracture';else if(it.p==='cliv')t='clivus fracture';else if(it.k==='fx'&&it.p==='vert')t='fracture along the top suture';else if(it.p==='vent')t='air inside the ventricles';else if(it.p==='para')t=(it.k==='punc'?'punctate':'')+(it.k==='punc'?' parasagittal contusions':'parasagittal contusion');else if(it.p==='oper')t='Sylvian contusion';else if(it.k==='sah'&&midP('sah',it.p))t=n+(it.p==='basal'?' in the basal cisterns':' between the hemispheres');else if(it.k==='sah'&&it.p==='syl')t=n+' in the Sylvian fissure';
 else if(it.k==='ivh')t=it.p==='lat'?'lateral ventricle blood':'blood in the third and fourth ventricles';else if(it.p==='orb')t='orbitofrontal contusion';else if(it.p==='all')t='scattered '+n;else if(it.p==='vert')t=n+' at the top of the head';else if(it.k==='air'&&it.p==='basal')t='air around the brainstem';else if(it.p==='base')t='fracture of the front skull base';else if(it.p==='pet')t='petrous bone fracture';
 else t=(it.p==='cbl'?'cerebellar':it.p==='pf'?'posterior fossa':it.p==='pons'?'pontine':it.p==='mid'?'midbrain':it.p==='deep'?'deep':it.p==='put'?'basal ganglia':it.p==='thal'?'thalamic':pl)+' '+n;
 t=sd+t+(it.s==='B'?', both sides':'');return t.charAt(0).toUpperCase()+t.slice(1)}

/* ================= 2. where things lie ================= */
const dirOf=(a,s)=>V(a[0]*(s==='M'?0:SG[s]),a[1],a[2]).normalize();
/* shells: blood or air spread over the surface. Each has a weight per vertex (how thick it is there), the way the brain is pushed, a mesh,
   and inside(x,y,z,T): is this point in the collection when it is T cm thick? (used by the 3D cut face and by the CT) */
const BASEW={L:HEM.L.sdhW,R:HEM.R.sdhW},SHC={};
const SHW={front:(l,y,z)=>sm(0.04,0.3,l)*sm(-0.35,0.05,y)*sm(0.2,0.55,z),temp:(l,y,z)=>sm(0.3,0.6,l)*sm(0.45,0.1,y)*sm(-0.62,-0.4,y)*sm(0.92,0.6,Math.abs(z)),par:(l,y,z)=>sm(0.12,0.36,l)*sm(-0.05,0.25,y)*sm(0.42,0.12,z)*sm(-0.7,-0.4,z),post:(l,y,z)=>sm(0.1,0.35,l)*sm(-0.3,0.05,y)*sm(-0.15,-0.5,z),
 airf:(l,y,z)=>sm(0.0,0.14,l)*sm(-0.05,0.25,y)*sm(0.45,0.8,z),airt:(l,y,z)=>sm(0.45,0.75,l)*sm(0.3,0.0,y)*sm(-0.5,-0.3,y)*sm(0.1,0.35,z)};
const SHAREA={conv:72,front:38,temp:32,par:36,post:38,falx:30,tent:26,airf:34,airt:16};   // mL per cm of thickness
function shell(S,pl){const key=S+pl;if(SHC[key])return SHC[key];const h=HEM[S],n=h.n,s=h.s;
 if(pl==='falx'||pl==='tent'){const q=window.CASES7.shellFor(S,pl),w=q.w,D=q.D,G2=new Map(),st=0.35,ky=(a,b)=>Math.round(a/st)+','+Math.round(b/st);
  for(let i=0;i<n;i++){if(!(w[i]>0.05))continue;const x=h.base[i*3],y=h.base[i*3+1],z=h.base[i*3+2],k=pl==='falx'?ky(y,z):ky(x,z);const g=G2.get(k)||[0,99];g[0]=Math.max(g[0],w[i]);g[1]=Math.min(g[1],y);G2.set(k,g)}
  const at=(a,b)=>{let w0=0,m=0,yy=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const g=G2.get((Math.round(a/st)+i)+','+(Math.round(b/st)+j));if(g){w0+=g[0];yy+=g[1];m++}}return m>2?[w0/m,yy/m]:null};
  return SHC[key]={S,pl,w,D,geo:q.geo,c:q.c.clone(),inside:pl==='falx'?(x,y,z,T)=>{const a=x*s;if(a<-0.02||a>T+0.4)return false;const g=at(y,z);return!!g&&g[0]>0.12&&a<g[0]*T*0.9+0.12}:(x,y,z,T)=>{if(x*s<0.4)return false;const g=at(x,z);return!!g&&g[0]>0.12&&y>g[1]-0.12&&y<g[1]+g[0]*T*0.9+0.05}}}
 const D=sdhRad(S),env=sdhEnv(S);let w;if(pl==='conv')w=BASEW[S];else{w=new Float32Array(n);for(let i=0;i<n;i++)w[i]=SHW[pl](D[i*3]*s,D[i*3+1],D[i*3+2])}
 const geo=sdhGeo(S,w,0.03,D,(i,o)=>{const r=env(h.base[i*3],h.base[i*3+1],h.base[i*3+2])+0.05;for(let a=0;a<3;a++)o[a]=SDHC[a]+D[i*3+a]*r});const wdir=geo.userData.sdh.wdir;geo.userData={sdh:{mix:1}};
 let c=V(0,0,0),m=0;for(let i=0;i<n;i+=3)if(w[i]>0.5){c.add(V(h.base[i*3],h.base[i*3+1],h.base[i*3+2]));m++}c.multiplyScalar(1/(m||1));{const d=c.clone().sub(CEN).normalize(),e=CEN.clone().addScaledVector(d,5);c=CEN.clone().addScaledVector(d,env(e.x,e.y,e.z)-0.15)}
 return SHC[key]={S,pl,w,D,geo,c,inside:(x,y,z,T,sl=0.5)=>{if(x*s<=0.04)return false;const dx=x-SDHC[0],dy=y-SDHC[1],dz=z-SDHC[2],r=Math.hypot(dx,dy,dz)||1,ro=env(x,y,z)+0.05;if(r>ro||r<ro-4.5)return false;const wd=wdir(x,y,z);if(wd<0.05)return false;
  return r>ro-wd*T*0.95-sl*Math.min(1,wd*3)}}}
/* epidural: a lens on the inside of the bone */
const EDIR={temp:[1,-0.05,0.2],tpole:[0.74,-0.3,0.6],front:[0.62,0.42,0.72],par:[0.78,0.62,-0.22],occ:[0.45,0.28,-0.85],vert:[0,1,-0.02],pf:[0.5,-0.62,-0.72]};
let CBE=null;function cblR(d){if(!CBE){CBE=[];const a=CBL.mesh.geometry.attributes.position,b=CBL.mesh.userData.def?CBL.mesh.userData.def.base:a.array,P=CBL.mesh.position;for(let i=0;i<b.length;i+=9)CBE.push(V(b[i]+P.x,b[i+1]+P.y,b[i+2]+P.z).sub(CEN))}
 let r=0;for(const p of CBE){const l=p.length();if(p.dot(d)/l>0.985)r=Math.max(r,l)}return r||5.5}
const outR=(p,s)=>{if(p==='pf'){const m=new Map();return d=>{const k=(d.x*14|0)+','+(d.y*14|0)+','+(d.z*14|0);if(!m.has(k))m.set(k,cblR(d)+0.12);return m.get(k)}}
 const eL=sdhEnv('L'),eR=sdhEnv('R');return d=>{const x=CEN.x+d.x*5,y=CEN.y+d.y*5,z=CEN.z+d.z*5;return(p==='vert'?Math.max(eL(x,y,z),eR(x,y,z)):s==='R'?eR(x,y,z):eL(x,y,z))+0.12}};
const edhA=T=>cl((1.7+0.95*T)/6.2,0.25,0.75);   // half-width of the lens, radians
const edhV=T=>{const a=1.7+0.95*T;return 0.5*2*a*2*a*T*0.62};
function lens(p,s,T){const C=dirOf(EDIR[p],s),A0=edhA(T),R=outR(p,s),prof=r=>T*Math.pow(Math.max(0,1-r*r),0.7);
 const u=(Math.abs(C.y)>0.9?V(1,0,0):V(0,1,0)).cross(C).normalize(),w=C.clone().cross(u).normalize(),N=22,M=44,pos=[],idx=[];
 for(let q=0;q<2;q++)for(let i=0;i<=N;i++)for(let j=0;j<M;j++){const a=A0*i/N,b=j/M*2*Math.PI,d=C.clone().multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a)*Math.cos(b)).addScaledVector(w,Math.sin(a)*Math.sin(b)),r=R(d)-(q?prof(i/N)+0.01:0);pos.push(CEN.x+d.x*r,CEN.y+d.y*r,CEN.z+d.z*r)}
 const o=(N+1)*M;for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M,c=a+M,d=b+M;idx.push(a,c,b,b,c,d,o+a,o+b,o+c,o+b,o+d,o+c)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 const cm=Math.cos(A0),dd=V(0,0,0);return{C,A0,geo:g,prof,c:CEN.clone().addScaledVector(C,R(C)-T*0.5),inside:(x,y,z)=>{dd.set(x-CEN.x,y-CEN.y,z-CEN.z);const r=dd.length()||1;dd.multiplyScalar(1/r);const cs=dd.dot(C);if(cs<cm)return false;const ro=R(dd),pr=prof(Math.acos(Math.min(1,cs))/A0);return r<=ro&&r>=ro-pr-0.05}}}
/* swelling of the scalp: a dome outside the skull, where the blow landed */
const SDIR={front:[0.35,0.2,0.92],temp:[0.95,0.05,0.25],par:[0.75,0.62,-0.2],occ:[0.3,0.15,-0.95]},SCC={};
function scalp(p,s,T){const k=p+s+T;if(SCC[k])return SCC[k];const C=dirOf(SDIR[p],s),A0=0.34+0.05*T,R0=outR('x',s),R=d=>R0(d)+0.75,prof=r=>T*Math.pow(Math.max(0,1-r*r),1.3);
 const u=V(0,1,0).cross(C).normalize(),w=C.clone().cross(u).normalize(),N=14,M=36,pos=[],idx=[];for(let i=0;i<=N;i++)for(let j=0;j<M;j++){const a=A0*i/N,b=j/M*2*Math.PI,d=C.clone().multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a)*Math.cos(b)).addScaledVector(w,Math.sin(a)*Math.sin(b)),r=R(d)+0.05+prof(i/N);pos.push(CEN.x+d.x*r,CEN.y+d.y*r,CEN.z+d.z*r)}
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;idx.push(a,a+M,b,b,a+M,b+M)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 return SCC[k]={C,A0,prof,geo:g,c:CEN.clone().addScaledVector(C,R(C)+T*0.5)}}
/* thin blood in the grooves: the cortex triangles that lie in a groove, lifted a little so they fill it */
const GRP_={front:['sfg','mfg','ifgo','ifgt','ifgb','prec'],temp:['tpole','stg','mtg','itg'],par:['post','spl','smg','ang'],occ:['loc','opole','cun'],syl:['ifgo','ifgt','ifgb','stg','smg'],inter:['smed','cing','parac','precu']};
const FLC={};function film(S,p){const key=S+p;if(FLC[key])return FLC[key];const h=HEM[S],env=sdhEnv(S),set=new Set(GRP_[p].map(gyI)),ix=h.geo.index.array,map=new Map(),vi=[],tri=[];
 const nz=(x,y,z)=>0.5+0.5*Math.sin(x*1.7+Math.sin(z*1.3)*1.4)*Math.cos(z*1.1+y*1.5);
 const cv=Array.from(h.cav).sort((a,b)=>a-b),lo=cv[Math.floor(cv.length*0.5)],hi=cv[Math.floor(cv.length*0.95)];
 const ok=i=>{if(!set.has(h.gy[i])||h.cav[i]<lo)return false;const x=h.base[i*3],y=h.base[i*3+1],z=h.base[i*3+2];if(p==='inter'?Math.abs(x)>1:Math.abs(x)<0.9||env(x,y,z)-Math.hypot(x-CEN.x,y-CEN.y,z-CEN.z)>(p==='syl'?1.9:1.1))return false;if(p==='syl'&&(z<-3||z>5))return false;return nz(x,y,z)>0.18};
 for(let i=0;i<ix.length;i+=3){if(!(ok(ix[i])&&ok(ix[i+1])&&ok(ix[i+2])))continue;for(let a=0;a<3;a++){const v=ix[i+a];if(!map.has(v)){map.set(v,vi.length);vi.push(v)}tri.push(map.get(v))}}
 let c=V(0,0,0);for(const v of vi)c.add(V(h.base[v*3],h.base[v*3+1],h.base[v*3+2]));c.multiplyScalar(1/(vi.length||1));
 return FLC[key]={S,vi,tri,c,up:vi.map(v=>cl((h.cav[v]-lo)/((hi-lo)||1),0,1)),al:vi.map(v=>sm(0,0.3,(h.cav[v]-lo)/((hi-lo)||1))*sm(0.18,0.45,nz(h.base[v*3],h.base[v*3+1],h.base[v*3+2])))}}
const TUB=['L_ICAt','R_ICAt','L_A1','R_A1','ACom','L_PCom','R_PCom','L_P1','R_P1','BA_up','BA_lo','L_M1p','R_M1p','L_M1d','R_M1d','L_M2s','R_M2s','L_M2i','R_M2i','L_A2','R_A2','L_P2','R_P2'];
const tubOn=(id,it)=>it.p==='basal'?/ICAt|A1|ACom|PCom|P1|P2|BA_/.test(id):it.p==='inter'?/ACom|A2/.test(id):it.p==='syl'&&/M1|M2/.test(id)&&(it.s==='B'||id[0]===it.s);
/* points inside the brain */
const mir=(c,s)=>s==='R'?V(-c.x,c.y,c.z):c.clone();
const gyIn=(s,k,d)=>inward(s,mir(gyC('L',k),s),d);
const CPL={oper:['ifgo',0.8],para:['sfg',0.6],orb:['orb',0.6],front:['mfg',0.7],tpole:['tpole',0.7],temp:['mtg',0.7],par:['smg',0.7],occ:['opole',0.6]};
const ISITE={caud:'_caud',put:'_put',thal:'_thal',front:'_front',temp:'_temp',par:'_lobar',occ:'_occ',cbl:'_cbl',pons:'pons'};
function spotIn(it,s){if(it.k==='cont'&&it.p!=='cbl'){const[k,d]=CPL[it.p];return gyIn(s,k,Math.max(d,it.z/20*0.8))}
 if(it.p==='mid')return V(0.1,-2.15,-1.15);const q=ICHSITE[it.p==='pons'?'pons':s+ISITE[it.p]];return warp(V(q[0],q[1],q[2]))}
const PGY={front:['mfg','sfg','ifgt','orb','sfg','mfg'],temp:['tpole','stg','mtg','itg','mtg'],par:['smg','ang','spl','post'],occ:['opole','loc','loc','cun'],para:['sfg','prec','sfg','spl']};PGY.all=[...PGY.front,...PGY.temp,...PGY.par];
/* fractures: a cracked line on the bone */
const FXB={cliv:[[0.1,-3.6,1.0],[-0.15,-4.3,0.2],[0.15,-5.2,-0.4],[-0.05,-6.2,-0.9]],sinus:[[-1.5,-1.0,8.15],[-0.7,-0.6,8.5],[0.1,-0.95,8.62],[0.9,-0.5,8.45],[1.6,-0.9,8.1]],base:[[-0.15,-3.5,7.1],[0.35,-3.55,6.1],[1.3,-3.43,5.3],[2.3,-3.6,4.5],[3.1,-3.95,3.5]],pet:[[3.4,-4.9,2.0],[4.0,-5.4,1.0],[4.9,-5.8,0.1],[5.9,-6.15,-0.8],[6.9,-6.6,-1.7]]};
const FXL={vert:[[0.02,0.86,0.5],[-0.015,0.97,0.22],[0.02,1,-0.05],[-0.01,0.93,-0.36]],front:[[0.25,0.75,0.6],[0.42,0.5,0.76],[0.4,0.3,0.86],[0.5,0.1,0.86],[0.42,-0.08,0.9]],temp:[[0.72,0.62,0.1],[0.86,0.42,0.18],[0.95,0.2,0.14],[0.97,0.0,0.25],[0.93,-0.22,0.2]],par:[[0.3,0.9,-0.05],[0.5,0.78,-0.25],[0.68,0.66,-0.22],[0.8,0.5,-0.36],[0.88,0.3,-0.3]],occ:[[0.4,0.5,-0.78],[0.32,0.28,-0.9],[0.44,0.08,-0.9],[0.36,-0.14,-0.92],[0.45,-0.34,-0.83]]};
const bone=d=>skullHit(CEN,d)||CEN.clone().addScaledVector(d,8.6);
const FXC={};function fxPath(p,s){const k=p+s;if(FXC[k])return FXC[k];let L;if(FXB[p])L=FXB[p].map(q=>V(q[0]*(SG[s]||1),q[1],q[2]));else{L=[];const A=FXL[p];for(let i=0;i<A.length-1;i++)for(let j=0;j<4;j++){const f=j/4,s1=s==='M'?'L':s,d=dirOf(A[i],s1).lerp(dirOf(A[i+1],s1),f).normalize();const u=i*4+j;d.x+=0.018*Math.sin(u*2.3);d.y+=0.018*Math.cos(u*3.1);d.normalize();L.push(bone(d).addScaledVector(d,0.04))}}return FXC[k]=L}

/* ================= 3. sizes over time and the mass model ================= */
const GI={cont:{g:1.2,cap:3.4},punc:{g:0.4,cap:1.5}};
/* one entry per item and side: thickness or radius (cm), volume (mL), swelling (mL), where it sits */
function parts(S){if(S._mp&&S._mpk===S._mixk)return S._mp;const L=[];(S.mix||[]).forEach((it,i)=>{for(const s of sidesOf(it))L.push({it,i,s,sg:s==='M'?0:SG[s]})});S._mpk=S._mixk;return S._mp=L}
/* how fast this head bleeds: antiplatelets, active bleeding, and how early the first CT was taken */
const pace=(S,it)=>{const p=S.pt||{},h=p.tsi;return(p.ap&&p.ap!=='none'?1.35:1)*(it.act?2.4:1)*(h==null?1:h<=1?1.25:h<=3?1:h<=6?0.75:h<=12?0.5:0.3)};
const SDHG={chronic:[0,0],hyg:[0,0],sub:[0.02,0.12],mixed:[0.15,0.4]},SDHM={chronic:0.38,hyg:0.3,sub:0.5,mixed:0.5};
function grow(S,q,t,noOR){const it=q.it,z=it.z,ac=!!(S.anticoag&&S.anticoag!=='none'),tr=ac?evT('rev'):0,gx=h=>sm(0,h,ac?Math.min(t,Math.max(tr,0)):t);let T=0,V0=0,E=0;const b=pace(S,it),ed=[0,0.45,0.9][it.ed||0];
 switch(it.k){
 case'sdh':{const G=SDHG[it.age]||[0.12,0.45];T=Math.min(3.4,z/10*(1+(ac?G[1]:G[0])*b*gx(10)))}V0=SHAREA[it.p]*T;break;
 case'edh':T=Math.min(4.6,z/10*(1+(ac?0.5:0.22)*(it.p==='tpole'?0.4:1)*b*gx(6)));V0=edhV(T);break;
 case'cont':case'ich':{const v0=4/3*Math.PI*Math.pow(z/20,3);V0=it.k==='cont'?tbiV(S,{v0,g:GI.cont.g*b,cap:v0*GI.cont.cap},t):v0*(1+(ac?0.7:0.2)*b*gx(6));E=(it.k==='cont'?0.8:0.7)*V0*Math.max(ed,sm(3,60,t));T=rOf(V0);break}
 case'punc':V0=tbiV(S,{v0:1,g:GI.punc.g*b,cap:GI.punc.cap},t)*0.03*z/(it.s==='B'?2:1);E=V0*0.6*sm(3,60,t);T=Math.cbrt(V0/(0.03*z/(it.s==='B'?2:1)));break;
 case'air':V0=z/(it.s==='B'?2:1)*(1-0.65*sm(12,96,t));T=V0/SHAREA[it.p==='temp'?'airt':'airf'];break;
 default:V0=0}
 if(!noOR&&t>evT('surg')+0.4&&opSet(S).has(q.i)){const k=it.k==='fx'?0:0.1;q.op=true;T*=it.k==='cont'||it.k==='ich'?Math.cbrt(k):k;V0*=k;E*=0.5}else q.op=false;
 q.T=T;q.V=V0;q.E=E;return q}
/* the numbers for the whole mix */
function sums(S,t,noOR){const L=parts(S),o={sup:0,inf:0,net:0,tem:0,hyd:0,eff:0,blood:0,E:0,air:0};
 for(const q of L){grow(S,q,t,noOR);if(S._off&&S._off.has(q.i))continue;const it=q.it,pf=/^(cbl|pf|pons|mid)$/.test(it.p),m=(q.V+0.6*q.E)*(it.k==='sdh'?SDHM[it.age]||0.72:1);   // a thin sheet of blood squeezes out CSF and pushes less than a ball of the same volume
  if(it.k==='air')o.air+=q.V;else if(it.age==='hyg')o.fluid=(o.fluid||0)+q.V;else o.blood+=it.k==='sah'?0:q.V;o.E+=q.E;
  if(it.k==='sah'){o.blood+=(it.p==='basal'?3:2)*it.z/(it.s==='B'?1:1);if(it.p==='basal')o.hyd=Math.max(o.hyd,0.12*(it.z-1)*sm(4,48,t));continue}
  if(it.k==='ivh'){const f=it.z/100;o.blood+=it.p==='lat'?12*f:4*f;o.hyd=Math.max(o.hyd,(it.p==='lat'?0.75:0.9)*sm(0.12,0.8,f)*sm(0,12,t)+0.05);continue}
  if(it.k==='dai'){o.eff=Math.max(o.eff,0.08*it.z);o.sup+=6*it.z;continue}
  if(it.k==='swell'){o.eff=Math.max(o.eff,0.6*it.z/100);o.sup+=it.z*(it.p==='hem'?0.45:0.62);if(q.sg)o.net+=q.sg*it.z*0.42;continue}
  if(it.k==='scalp')continue;
  if(it.k==='fx'){if(it.z>4&&!q.op)o.sup+=it.z*0.4;continue}
  if(pf){o.inf+=m;if(m>9)o.hyd=Math.max(o.hyd,sm(9,34,m)*(q.op?0.2:1));continue}
  o.sup+=it.k==='air'?m*0.68:m;if(q.sg&&!(it.k==='ich'&&it.p==='thal'))o.net+=q.sg*(it.k==='air'?m*0.4:it.p==='falx'||it.p==='tent'?m*0.5:it.k==='punc'?0:m);
  if(it.p==='temp'||it.p==='tpole'||it.p==='hem')o.tem+=q.sg*m;else if(it.p==='conv')o.tem+=q.sg*m*0.3}
 return o}
/* what a surgeon would take out: set at the moment of surgery from the sizes then */
function needs(S,q,sh,g){const k=q.it.k,T=q.T*10;if(q.it.age==='hyg')return sh>=5&&T>=8;if(q.it.age)return T>=10||sh>=5&&T>=6;
 if(k==='sdh')return q.it.p!=='falx'&&q.it.p!=='tent'&&(T>10||sh>5&&T>=5);if(k==='edh')return q.it.p==='pf'?q.V>8:q.V>30||T>15||sh>5;
 if(k==='cont'||k==='ich'){if(/^(pons|mid|thal|caud)$/.test(q.it.p)||q.it.p==='put'&&k==='ich')return false;return q.it.p==='cbl'?q.V>14:q.V>50||q.V>20&&(sh>=5||g<=8)}return k==='fx'&&q.it.z>8}
/* spare room: an older, shrunken brain (S.room, mL) hides part of the load; beyond about 55 mL blood and CSF leave the head and the rise slows */
function load(S,v){v=Math.max(0,v-(S.room||0));return v>55?55+(v-55)*0.6:v}
function shiftOf(o,S,t,k){return Math.abs(o.net)>2?Math.max(0,0.0105*Math.abs(o.net)-(k?0:relief(t,'tbi')*0.004)):0}
const ptk=S=>S.pt?JSON.stringify(S.pt):'';
function opSet(S){const ts=evT('surg');const k=ts+'|'+ptk(S)+S._mixk+'|'+(S.anticoag||'')+(S.room||'')+evT('rev');if(S._opk===k)return S._ops;S._opk=k;S._ops=new Set();if(!(ts<1e6))return S._ops;const o=sums(S,ts,true),sh=shiftOf(o,S,ts,1)*10;const icp=icpOf(load(S,o.sup+o.inf*1.6)+o.hyd*28);for(const q of parts(S))if(needs(S,q,sh,icp>25?8:14))S._ops.add(q.i);return S._ops}
let LAST=null;const _pmMass=pmMass;pmMass=function(S){if(!isMix(S))return _pmMass(S);const t=S.t,dv=S.dev||{},key=[t,S.events.length,Object.keys(dv).join(),dv.evd?dv.evd.open+'_'+dv.evd.level+'_'+dv.evd.bedErr:'',S._mixk,S.anticoag,S.room,ptk(S),S._off?[...S._off].join():''].join('|');if(S._mk===key&&S._mo&&LAST===S)return S._mo;LAST=S;/* Step by step runs a copy of the case that shares the same clots, so the sizes are worked out again when the copy changes */
 const P=pmGet(S),o={V:0,E:0,hydro:0,icp:10,shift:0,side:0,T:0,uncal:0,central:0,tonsil:0,upward:0,effac:0,duret:0,supra:1,lm:[],veff:0,mx:0};
 const q=sums(S,t);o.V=q.blood;o.E=q.E;o.air=q.air;
 for(const l of P.les){l.V=l.q.V;l.E=l.q.E;l.cNow=l.c;const R=rOf(l.V+l.E*0.6);if(R>0.05)o.lm.push({x:l.c.x,y:l.c.y,z:l.c.z,r:R,k:1,mid:l.mid,lim:1.7})}
 for(const e of parts(S))if(e.it.k==='edh'&&e.it.p==='pf'&&e.T>0.05){const c=CEN.clone().addScaledVector(dirOf(EDIR.pf,e.s),cblR(dirOf(EDIR.pf,e.s))-0.2);o.lm.push({x:c.x,y:c.y,z:c.z,r:Math.max(0.3,e.T*0.9),k:1,ext:true,lim:1.2})}
 for(const e of parts(S))o.mx+=(e.T||0)*(1+e.i*0.13+(e.s==='R'?0.07:0));
 o.shift=shiftOf(q,S,t);o.side=o.shift>0?Math.sign(q.net):0;if(!o.side&&Math.abs(q.tem)>15)o.side=Math.sign(q.tem);
 o.uncal=cl((Math.abs(q.tem)-20)/30,0,1);o.pfMass=q.inf>6;if(q.inf>0&&q.sup<q.inf)o.supra=0;if(q.inf>0){o.upward=cl((q.inf-16)/34,0,1)*0.9;o.tonsil=cl((q.inf-22)/38,0,1)}
 const evd=evdT();o.hydro=q.hyd*(t>evd?0.15:1);o.effac=q.eff;o.veff=load(S,q.sup+q.inf*1.6)+o.hydro*28-relief(t,'hern')-(t>evd?6:0);o.icp=Math.max(7,icpOf(o.veff));
 hernTail(S,o,t);S._mk=key;S._mo=o;return o};

/* ================= 4. building and placing in 3D ================= */
const OLDC={hyg:[0xb9a468,0x1c1808],mixed:[0x6a2214,0x1c0604],sub:[0x4a1a18,0x140404]};
MT.scalp=PXM(0x8a4a52,{transparent:true,opacity:0.5,depthWrite:false,roughness:0.7});MT.old=PXM(0x5b3a1e,{emissive:0x1a0e04,transparent:true,opacity:0.92});MT.airS=PXM(0xdcecf8,{transparent:true,opacity:0.5,roughness:0.15,depthWrite:false});MT.filmS=PXM(0x6e0a14,{transparent:true,vertexColors:true,depthWrite:false,emissive:0x240003,roughness:0.55,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const infoOf=it=>INFO[it.k==='sdh'&&it.age?{hyg:'sdhh',mixed:'sdhm',sub:'sdhs'}[it.age]||'sdho':it.k]||'';
const INFO={sdhh:'Clear fluid (CSF) under the dura, from a tear in the arachnoid. Dark as CSF on CT. Often appears days after the injury and usually goes away by itself.',sdhm:'Fresh blood that ran into an old, thinned collection. Bright and dark layers on CT; the bright part sinks to the back when the patient lies down.',sdhs:'Blood of 4 to 20 days. It fades to the same gray as the brain, so it is easy to miss: look for grooves that do not reach the skull.',scalp:'Blood and swelling in the scalp. It marks the spot that was hit.',sdh:'Blood between the dura and the arachnoid, usually from torn bridging veins. A crescent that follows the brain surface, crosses the skull sutures and stops at the falx.',sdho:'Old, thinned blood in membranes. Dark on CT. It builds up over weeks after a minor bump.',edh:'Blood between the bone and the dura, often from a torn meningeal artery under a fracture. A lens that stops at the skull sutures and can grow within hours.',
 sah:'Thin blood in the grooves of the brain surface, inside the CSF. After trauma it lies next to bruised cortex.',cont:'Bruised brain. Small torn vessels keep oozing, so it can grow (blossom) over 24 to 72 hours.',punc:'Pinpoint bruises, a few millimeters each. Little mass effect, but they can grow and run together: repeat the CT.',ich:'A clot inside the brain itself, with swelling around it that peaks over days.',air:'Air inside the skull. It came in through a break in the bone and dura.',fx:'A break in the skull.',dai:'A pinpoint bleed where nerve fibers tore: gray-white junction, corpus callosum or brainstem.'};
const _pmBuild=pmBuild;pmBuild=function(S){if(!isMix(S))return _pmBuild(S);if(S._mixk==null)stamp(S);pxClear();RSEED=11;const P={les:[],dots:[],pat:[],ms:[],misc:{},mx:[]};S._pm=P;
 for(const q of parts(S)){const it=q.it,s=q.s,nm=nameOf(Object.assign({},it,{s}));RSEED=101+q.i*37+(s==='R'?13:0);const add=(geo,mat,o)=>{const m=pxAdd(geo,mat,nm,infoOf(it));P.mx.push(Object.assign({m,q},o));return m};
  if(it.k==='sdh'){const h=shell(s,it.p);q.c=h.c;const film=window.BLEED&&BLEED.film,mt=film?film():it.age?MT.old.clone():clotMat();if(film){mt.userData.U.uO.value=0;if(it.age){const h2=OLDC[it.age]||[0x5b3a1e,0x1a0e04];mt.color.setHex(h2[0]);mt.emissive.setHex(h2[1])}}/* thin blood lets the brain show, thick blood hides it (bleedsize.js) */if(SC&&SC.mix.some(o=>o!==it&&o.k!=='fx'&&(o.s===s||o.s==='B'))){mt.opacity=film?0.78:it.age?0.62:0.55;mt.depthWrite=false}/* the injuries under it stay visible */{const m=add(h.geo.clone(),mt,{t:'shell'});if(film)m.geometry.setAttribute('aW',new THREE.BufferAttribute(Float32Array.from(h.w),1));m.frustumCulled=false;m.geometry.userData.sdh={mix:1};m.geometry.boundingSphere=new THREE.Sphere(q.c.clone(),14)}/* its cut face is painted by cutreal.js */}
  if(it.k==='edh'){q.c=lens(it.p,s,it.z/10).c;add(new THREE.BufferGeometry(),clotMat(),{t:'lens'}).frustumCulled=false}
  if(it.k==='sah'){if(it.p==='basal'){q.c=V(0,-3.2,0.8)}else for(const S2 of s==='M'?['L','R']:[s]){const f=film(S2,it.p);q.c=it.p==='inter'?V(0,2,2.5):f.c;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(f.vi.length*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(f.vi.length*3),3));{const c=new Float32Array(f.al.length*4);f.al.forEach((a,i)=>{c[i*4]=c[i*4+1]=c[i*4+2]=1;c[i*4+3]=a});g.setAttribute('color',new THREE.BufferAttribute(c,4))}g.setIndex(f.tri.slice());g.userData.sdh={mix:1};const m=add(g,MT.filmS,{t:'film',f});m.frustumCulled=false;m.userData.film=1}}
  if(it.k==='cont'||it.k==='ich'){const c=spotIn(it,s);q.c=c;const pf=it.p==='cbl'?2:it.p==='pons'||it.p==='mid'?1:0;const l=lesion(P,{name:nm,info:INFO[it.k],c,v0:1,part:pf,ef:0.8,amp:it.k==='cont'?0.26:0.16,seed:3+q.i*7,mat:MT.blood,sat:it.k==='cont'?(it.z>12?4:2):it.z>30?2:0,mid:it.p==='pons'||it.p==='mid',edeName:'Swelling (edema) around it',edeInfo:'Fluid in the injured brain around the blood. It peaks around days 3 to 5.'});l.q=q}
  if(it.k==='punc'){const n=Math.max(1,it.s==='B'?(s==='L'?Math.ceil(it.z/2):Math.floor(it.z/2)):it.z);if(it.s==='B'&&s==='R'&&it.z<2)continue;let c=V(0,0,0);for(let i=0;i<n;i++){if(it.p==='cbl'||it.p==='deep'){const B0=it.p==='cbl'?[2.4,-4.4,-4.8]:[[2.3,0.5,1.0],[0.95,0.5,-0.9],[1.5,1.1,2.2]][i%3],w=it.p==='cbl'?2.2:0.7,m=pxAdd(UB(Math.round(rnd()*90),0.22),MT.blood,nm,INFO.punc);m.userData.p=V(B0[0]*SG[s]+(rnd()-0.5)*w,B0[1]+(rnd()-0.5)*w*0.6,B0[2]+(rnd()-0.5)*w);m.userData.r0=m.userData.r=0.1+rnd()*0.1;m.userData.q=q;P.dots.push(m);c.add(m.userData.p);continue}
   const ks=PGY[it.p],b=mir(gyC('L',ks[i%ks.length]),s).add(V((rnd()-0.5)*1.4,(rnd()-0.5)*1.4,(rnd()-0.5)*2));const m=pxAdd(UB(Math.round(rnd()*90),0.22),MT.blood,nm,INFO.punc);m.userData.p=inward(s,b,0.3+rnd()*0.45);m.userData.r0=0.11+rnd()*0.13;m.userData.r=m.userData.r0;m.userData.q=q;P.dots.push(m);c.add(m.userData.p)}q.c=c.multiplyScalar(1/n)}
  if(it.k==='air'){if(airSh(it)){const h=shell(s,it.p==='temp'?'airt':'airf');q.c=h.c;const m=add(h.geo.clone(),MT.airS,{t:'shell',air:1});m.frustumCulled=false;m.geometry.boundingSphere=new THREE.Sphere(q.c.clone(),14);
     const n=Math.min(9,3+Math.round(it.z/8));for(let i=0;i<n;i++){const d=q.c.clone().sub(CEN).normalize().add(V((rnd()-0.5)*0.55,(rnd()-0.5)*0.6,(rnd()-0.5)*0.3)).normalize();if(d.x*SG[s]<0.05)d.x=0.05*SG[s];const e=CEN.clone().addScaledVector(d,5);add(UB(20+i,0.08),MT.air,{t:'bub',p:CEN.clone().addScaledVector(d,sdhEnv(s)(e.x,e.y,e.z)-0.12-rnd()*0.35),r:0.1+rnd()*0.17})}}
    else if(it.p==='vent'){q.c=V(0,1.2,2.6);for(let i=0;i<Math.min(10,3+it.z);i++)add(UB(20+i,0.08),MT.air,{t:'bub',p:V((i%2?1:-1)*(0.45+rnd()*0.7),1.3+rnd()*0.4,1.6+rnd()*1.3),r:0.1+rnd()*0.14})}
    else{q.c=V(0,-3.4,1);for(let i=0;i<Math.min(12,4+it.z);i++)add(UB(20+i,0.08),MT.air,{t:'bub',p:V((rnd()-0.5)*2.4,-3.2-rnd()*1.6,1.2+rnd()*1.1),r:0.1+rnd()*0.16})}}
  if(it.k==='fx'){const L=fxPath(it.p,s);q.c=L[Math.floor(L.length/2)].clone();q.path=L;add(tubeOf(L,0.075),MT.frac,{t:'fix'});if(it.z>0){const d=q.c.clone().sub(CEN).normalize(),m=add(UB(41,0.08,[1.25,0.28,1.0]),MT.bone,{t:'frag',d});m.userData.name='Bone pushed in: '+nm.toLowerCase();m.userData.info='Skull driven below the inner table. Deeper than the thickness of the skull usually needs lifting, above all if the scalp is open.';m.quaternion.setFromUnitVectors(V(0,1,0),d)}}
  if(it.k==='dai'){q.c=V(0.3,0.9,-2.4);const dot=(p,r,n2)=>{const m=pxAdd(UB(Math.round(rnd()*90),0.2),MT.blood,'Shear hemorrhage, '+n2,INFO.dai);m.userData.p=p;m.userData.r=m.userData.r0=r;P.dots.push(m)};
    for(const S2 of['L','R'])for(const k of['sfg','mfg','prec','post','smg','stg','mtg','orb','spl','ifgt'])if(rnd()>0.3)dot(gyIn(S2,k,1.0),0.12+rnd()*0.07,'gray-white junction');
    if(it.z>1){dot(V(0.35,0.75,-2.75),0.2,'splenium of the corpus callosum');dot(V(-0.4,0.8,-2.6),0.17,'splenium of the corpus callosum');dot(V(0.2,1.45,0.6),0.15,'body of the corpus callosum')}
    if(it.z>2){dot(V(0.55,-2.1,-1.25),0.15,'dorsolateral midbrain');dot(V(-0.5,-2.25,-1.3),0.13,'dorsolateral midbrain')}}
  if(it.k==='ivh')q.c=it.p==='lat'?V(1.1*q.sg,0.6,-1.2):V(0,-2,-0.8);if(it.k==='swell')q.c=V(q.sg*2.5,-0.5,0);if(it.k==='scalp'){const l=scalp(it.p,s,it.z/10);q.c=l.c;add(l.geo,MT.scalp,{t:'scalp'})}}
 return P};
function stamp(S){S.mix=(S.mix||[]).map(norm).filter(Boolean);S._mixk=JSON.stringify(S.mix)}
/* the dent every shell and lens makes in the brain, summed per vertex; read by applyMass in index.html */
window.MIXV=null;let DK='';const LC=new Map();
function lensFor(q){const T=Math.round(q.T*25)/25,k=q.it.p+q.s+T;let l=LC.get(k);if(!l){if(LC.size>40)LC.clear();l=lens(q.it.p,q.s,T);LC.set(k,l)}return l}
function dents(S){if(!isMix(S)){window.MIXV=window.BLEED?BLEED.both(S):null;DK='';return}massNow();const L=parts(S).filter(q=>q.T>0.02&&(q.it.k==='sdh'||q.it.k==='edh'||airSh(q.it)||q.it.k==='fx'));
 const fr=parts(S).filter(q=>q.it.k==='fx'&&q.it.z>4&&!q.op&&FXL[q.it.p]);const key=S._mixk+L.map(q=>q.i+q.s+q.T.toFixed(3)).join()+fr.map(q=>'f'+q.i+q.s).join();if(key===DK)return;DK=key;const M={};
 for(const s in HEM){const h=HEM[s],n=h.n,D=new Float32Array(n*3),R=sdhRad(s);let any=0;
  for(const q of L){if(q.it.k==='sdh'||q.it.k==='air'){if(q.s!==s)continue;const o=shell(s,q.it.k==='air'?(q.it.p==='temp'?'airt':'airf'):q.it.p),k=q.T*0.9;any=1;for(let i=0;i<n;i++){const w=o.w[i]*k;if(w>0.002){D[i*3]-=o.D[i*3]*w;D[i*3+1]-=o.D[i*3+1]*w;D[i*3+2]-=o.D[i*3+2]*w}}}
   else if(q.it.k==='edh'&&q.it.p!=='pf'){if(q.s!=='M'&&q.s!==s)continue;const l=lensFor(q),cm=Math.cos(l.A0);any=1;for(let i=0;i<n;i++){const cs=R[i*3]*l.C.x+R[i*3+1]*l.C.y+R[i*3+2]*l.C.z;if(cs<cm)continue;const w=l.prof(Math.acos(Math.min(1,cs))/l.A0)*0.97;D[i*3]-=R[i*3]*w;D[i*3+1]-=R[i*3+1]*w;D[i*3+2]-=R[i*3+2]*w}}}
  for(const q of fr){if(q.s!==s)continue;const d=q.c.clone().sub(CEN).normalize();any=1;for(let i=0;i<n;i++){const cs=R[i*3]*d.x+R[i*3+1]*d.y+R[i*3+2]*d.z;if(cs<0.95)continue;const a=Math.acos(Math.min(1,cs))/0.318,w=(q.it.z/10)*0.6*(1-a*a);if(w>0){D[i*3]-=d.x*w;D[i*3+1]-=d.y*w;D[i*3+2]-=d.z*w}}}
  if(any)M[s]=D}
 window.MIXV=M}
const _am=applyMass;applyMass=function(f){dents(SC);const r=_am.apply(this,arguments);if(isMix(SC))films(SC);return r};
function films(S){const P=S._pm;if(!P||!P.mx)return;for(const e of P.mx){if(e.t!=='film')continue;const h=HEM[e.f.S],a=h.geo.attributes.position.array,nn=h.geo.attributes.normal.array,p=e.m.geometry.attributes.position,n=e.m.geometry.attributes.normal,k=0.05+0.045*e.q.it.z;
  e.f.vi.forEach((v,i)=>{const u=0.025+k*e.f.up[i];for(let c=0;c<3;c++){p.array[i*3+c]=a[v*3+c]+h.dir[v*3+c]*u;n.array[i*3+c]=nn[v*3+c]}});p.needsUpdate=n.needsUpdate=true;e.m.geometry.boundingSphere=new THREE.Sphere(e.f.c.clone(),6)}}
const _pmPlace=pmPlace;pmPlace=function(){const S=SC;if(!isMix(S))return _pmPlace.apply(this,arguments);const P=pmGet(S);massNow();for(const m of P.dots)if(m.userData.q)m.userData.r=m.userData.r0*(m.userData.q.T||1);_pmPlace.apply(this,arguments);const t=S.t;
 for(const e of P.mx){const q=e.q,m=e.m,T=q.T;if(e.t==='shell'){m.visible=T>0.04;if(m.material.userData.U)m.material.userData.U.uT.value=T;if(!e.air)m.userData.info=infoOf(q.it)+` About ${(T*10).toFixed(0)} mm thick, ${q.V.toFixed(0)} mL.`;else m.userData.info=INFO.air+` About ${q.V.toFixed(0)} mL on this side.`}
  else if(e.t==='lens'){m.visible=T>0.08;if(m.visible){const l=lensFor(q);if(e.l!==l){e.l=l;m.geometry.dispose();m.geometry=l.geo.clone();m.geometry.userData.lens={mix:1};m.geometry.boundingSphere=new THREE.Sphere(l.c.clone(),9);m.userData.info=INFO.edh+` About ${(T*10).toFixed(0)} mm thick, ${q.V.toFixed(0)} mL.`}}}
  else if(e.t==='film'){m.visible=true;MT.filmS.opacity=1}
  else if(e.t==='bub'){const r=e.r*Math.cbrt(Math.max(0.05,1-0.65*sm(12,96,t)))*(q.it.z<4?0.7:1);m.visible=r>0.05;m.position.copy(dfNo(e.p,0));m.scale.setScalar(r)}
  else if(e.t==='fix')m.visible=true;else if(e.t==='scalp')m.visible=!!(G.skull&&G.skull.visible);
  else if(e.t==='frag'){m.visible=true;m.position.copy(q.c).addScaledVector(e.d,q.op?-0.15:-0.2-q.it.z/10)}}};
/* blood around the arteries at the base, in the Sylvian fissure and between the hemispheres; blood in the ventricles */
const _pp=placePath;placePath=function(){const r=_pp.apply(this,arguments);const S=SC;if(!isMix(S))return r;const b=S.mix.filter(i=>i.k==='sah'&&/basal|inter|syl/.test(i.p));
 PM.sah.visible=b.length>0;if(b.length){PM.sah.children.forEach((m,i)=>m.visible=i<TUB.length?b.some(it=>tubOn(TUB[i],it)):b.some(it=>it.p==='basal'));PM.sahMat.opacity=cl(0.18+0.1*Math.max(...b.map(i=>i.z)),0.2,0.75)*(1-0.6*sm(24,96,S.t));PM.sah.userData.name=b.length>1?'Subarachnoid blood around the arteries':nameOf(b[0]);PM.sah.userData.lab=null}
 for(const it of S.mix)if(it.k==='ivh')for(const v of VENT){const n=v.userData.name||'';if(/Septum/.test(n))continue;const lat=/lateral|occipital horn/.test(n);if(it.p==='lat'?lat&&(it.s==='B'||v.userData.side===it.s):!lat)v.material.color.setHex(it.z>=50?0x8a1424:0x9a3a50)}
 return r};
/* clots and air on a 3D cut face (cutreal.js) and on the CT: [{inside(x,y,z), kind: 0 fresh, 1 old, 2 air}] */
function solids(S){const o=[];if(!isMix(S))return o;for(const q of parts(S)){if(!(q.T>0.04))continue;const k=q.it.k;if(k==='sdh'||airSh(q.it)){const h=shell(q.s,k==='air'?(q.it.p==='temp'?'airt':'airf'):q.it.p),T=q.T;o.push({q,kind:k==='air'?2:q.it.age==='hyg'?1.5:q.it.age==='mixed'?0.6:q.it.age?1:0,inside:(x,y,z)=>h.inside(x,y,z,T),ct:(x,y,z)=>h.inside(x,y,z,T,0.08)})}else if(k==='edh'){const l=lensFor(q);o.push({q,kind:0,inside:l.inside})}}return o.sort((a,b)=>b.kind-a.kind)}

/* ================= 5. exam ================= */
const RG={caud:[['MCAd',0.8]],para:[['mPrec',0.6],['ACAc',0.6]],oper:[['mPref',0.6],['mPrec',0.8]],hem:[['MCAd',0.4],['mPrec',0.7],['mCent',0.6]],front:[['mPref',1],['mPrec',0.45]],orb:[['mOrb',1],['mPref',0.4]],temp:[['mMTmp',1],['mPTmp',0.6],['mATmp',0.5]],tpole:[['mATmp',1],['mMTmp',0.4]],par:[['mAPar',1],['mCent',0.6],['mAng',0.5]],occ:[['PCAc',1],['PCAo',0.4]],put:[['MCAd',1]],thal:[['THAL',1]],cbl:[['CBLs',1],['CBLp',0.6]],pf:[['CBLp',0.8]],conv:[['mPrec',1],['mCent',0.6]],post:[['mAPar',0.7],['PCAo',0.5]],falx:[['ACAc',0.9]],vert:[['ACAc',0.7]]};
{const _s=symNow;symNow=function(){const S=SC;if(!isMix(S))return _s.apply(this,arguments);const y=new Float32Array(RN),m=massNow(),put=(k,s,v)=>{const r=REGI[k+'_'+s];if(r!=null)y[r]=Math.max(y[r],cl(v,0,1))};
 for(const q of parts(S)){const it=q.it;let k=0;if(it.k==='cont'||it.k==='ich')k=(q.V+0.6*q.E)/(it.p==='put'||it.p==='thal'?12:it.p==='cbl'?14:24);else if(it.k==='sdh')k=q.V/(it.p==='falx'?22:95);else if(it.k==='edh')k=q.V/70;else if(it.k==='fx'&&it.z>4&&!q.op)k=it.z/24;else if(it.k==='punc')k=0.02*it.z;
  if(it.k==='swell'&&it.p==='hem')k=it.z/140;if(it.k==='punc'&&it.p==='cbl')k=0;if(it.p==='mid'){y[REGI.MIDB_M]=Math.max(y[REGI.MIDB_M],cl(q.V/1.5,0,1));continue}
  if(it.p==='pons'){y[REGI.PONS_M]=Math.max(y[REGI.PONS_M],cl(q.V/3,0,1));continue}for(const S2 of q.s==='M'?['L','R']:[q.s])for(const[r,w]of RG[it.p]||[])put(r,S2,k*w)}
 if(m.uncal>0.2)y[REGI.MIDB_M]=Math.max(y[REGI.MIDB_M],m.uncal);if(m.central>0.2)y[REGI.PONS_M]=Math.max(y[REGI.PONS_M],m.central);return y}}
{const _g=gcsNow;gcsNow=function(){const S=SC;if(!isMix(S))return _g.apply(this,arguments);const m=massNow();let g=15;for(const q of parts(S)){const it=q.it;let v=15;if(it.k==='dai')v=[15,12,8,6][it.z];else if(it.k==='swell')v=it.z>60?9:it.z>30?13:14;else if((it.p==='pons'||it.p==='mid')&&q.V>0.5)v=q.V>3?4:8;else if(it.k==='ich'||it.k==='cont')v=q.V>60?9:q.V>30?12:q.V>4?14:15;else if(it.k==='sdh'||it.k==='edh')v=q.V>25?14:15;else if(it.k==='sah')v=it.p==='basal'&&it.z>3?13:14;else if(it.k==='punc')v=14;else if(it.k==='ivh')v=it.z>=60?11:it.z>=30?13:14;else if(it.k==='air'&&q.V>30)v=12;g=Math.min(g,v)}
 for(const[a,b]of[[20,12],[25,9],[30,7],[38,5],[48,3]])if(m.icp>a)g=Math.min(g,b);if(m.hydro>0.5)g=Math.min(g,12);if(m.uncal>0.35)g=Math.min(g,11);return g}}

/* ================= 6. what matters most, and what the injuries do to each other ================= */
const lc=s=>s.charAt(0).toLowerCase()+s.slice(1);
/* lv 3 = act now, 2 = today, 1 = keep in mind. i = the injury it belongs to */
function advice(S){const o=[],x=[],L=parts(S),m=massNow(),sh=m.shift*10,g=gcsNow(),has=(k,f)=>L.filter(q=>q.it.k===k&&(!f||f(q))),A=(lv,t,d,i)=>o.push({lv,t,d,i}),X=(t,d)=>x.push({t,d}),done=k=>S.t>=evT(k),ac=S.anticoag&&S.anticoag!=='none';
 const nm=q=>nameOf(Object.assign({},q.it,{s:q.s})),mm=q=>(q.T*10).toFixed(0)+' mm',ml=q=>q.V.toFixed(0)+' mL',seen=new Set();
 for(const q of L){if(!needs(S,q,sh,g))continue;const k=q.it.k;seen.add(q.i);
  A(q.it.age&&(q.it.age!=='mixed'||g>13)&&sh<5?2:3,nm(q)+': surgery range',k==='sdh'?(q.it.age==='hyg'?`Clear fluid ${mm(q)} thick that pushes the midline. Drain it only when it presses or causes symptoms.`:q.it.age==='mixed'?`${mm(q)} of old and new blood. The liquid part can drain through burr holes; a thick fresh part usually needs a craniotomy.`:q.it.age?`Old blood ${mm(q)} thick. Burr holes with a drain when it causes symptoms; blocking the middle meningeal artery lowers the chance that it comes back.`:`${mm(q)} thick with ${sh>5&&sh<5.5?'just over 5':sh.toFixed(0)} mm of shift. Remove a subdural thicker than 10 mm or with more than 5 mm of shift, whatever the GCS.`):k==='edh'?(q.it.p==='pf'?`${ml(q)} in the posterior fossa: little room, and it can close the fourth ventricle and stop breathing with little warning.`:`${ml(q)}, ${mm(q)} thick. Remove an epidural larger than 30 mL whatever the GCS. Watching is only for one under 30 mL, under 15 mm thick, with under 5 mm of shift, in an awake patient. With coma and unequal pupils, go to the operating room at once.`):k==='fx'?`Bone is ${q.it.z} mm below the inner table: lift it if it is deeper than the skull is thick, open, dirty or over torn dura.`:q.it.p==='cbl'?`${ml(q)} in the cerebellum: remove it if it presses on the fourth ventricle or brainstem.`:`${ml(q)}. Remove above 50 mL, or above 20 mL with GCS 6 to 8 and 5 mm of shift or pressed cisterns.`,q.i)}
 if(m.icp>22)A(3,`Pressure about ${Math.round(m.icp)} mmHg`,`Goal: 22 or lower, with CPP 60 to 70. Head up 30°, head straight, sedation, mannitol or hypertonic saline, drain CSF${m.hydro>0.15?' (the ventricles are large, so a drain helps twice)':''}. If a clot is the cause, remove the clot.`);
 if(m.uncal>0.15)A(3,'The temporal lobe is sliding over the tentorium',`Watch the ${m.side<0?'right':'left'} pupil: it widens first.`);
 const P=S.pt||{},act=L.filter(q=>q.it.act&&!q.op);if(act.length)A(3,'Still bleeding: '+lc(nm(act[0]))+(act.length>1?' and '+(act.length-1)+' more':''),'Dark swirls inside a bright clot are blood that has not clotted yet. Expect it to grow within hours. Call neurosurgery now, correct clotting, and do not wait for the 6-hour scan.',act[0].i);
 if(P.bp==='low')A(3,'Blood pressure is low','One drop under 90 systolic already goes with worse outcomes. Goal: at least 100 (age 50 to 69) or 110 (15 to 49 and over 70). A closed head injury in an adult almost never causes shock by itself: look for bleeding in the chest, belly, pelvis, thighs and on the scalp. No permissive low pressure here.');
 if(P.o2==='low')A(3,'Oxygen is low','Under 90% harms an injured brain within minutes. Open the airway, 100% oxygen, intubate with a drug plan that keeps the pressure up. Then normal CO2, not low CO2.');
 const air=has('air'),av=air.reduce((a,q)=>a+q.V,0),af=has('air',q=>q.it.p==='front');
 if(av>=25){A(3,'A lot of air: '+av.toFixed(0)+' mL',(af.length>1?'Air on both sides that separates and flattens the frontal tips (Mount Fuji sign) suggests tension. ':'')+'If the patient gets drowsy, treat it as tension pneumocephalus: 100% oxygen by non-rebreather mask, call neurosurgery to let the air out. No CPAP, BiPAP or mask ventilation if you can avoid it.',air[0].i)}
 else if(av>0)A(1,'Air inside the skull: '+(av<1.5?'a trace':av.toFixed(0)+' mL'),'It means bone and dura are open somewhere. Small amounts go away in days to weeks. Head up 30 to 45°, no straining or nose blowing; high-flow oxygen speeds it up.',air[0].i);
 const base=has('fx',q=>/base|pet/.test(q.it.p));if(base.length||av>0)A(2,'Nothing through the nose',(base.length?'Skull base fracture':'Air can mean a skull base fracture')+': feeding and suction tubes go through the mouth. Look for clear fluid from the nose or ear (beta-2 transferrin). '+(base.length?'CT angiogram of the neck and head for artery injury. ':'')+'No routine antibiotics for the leak alone.',(base[0]||air[0]).i);
 const open=has('fx',q=>q.it.z>0&&FXL[q.it.p]);if(open.length)A(2,'Bone pushed in','If the scalp over it is open: antibiotics and tetanus. High risk of early seizures.',open[0].i);
 if(ac)A(done('rev')?1:3,'On '+S.anticoag+(done('rev')?': reversed':': reverse now'),done('rev')?'Every bleed in this mix would have kept growing without it.':/warf/.test(S.anticoag)?'4-factor PCC by INR and weight, plus vitamin K 10 mg IV. Every bleed here grows until then.':/dabig/.test(S.anticoag)?'Idarucizumab 5 g IV. Every bleed here grows until then.':/enox/.test(S.anticoag)?'Protamine 1 mg for every 1 mg of enoxaparin given in the last 8 hours (maximum 50 mg). It reverses only part of the effect.':'4-factor PCC (often 25 to 50 units/kg). Every bleed here grows until then.');
 if(P.ap&&P.ap!=='none')A(2,'On '+({asa:'aspirin',clop:'clopidogrel',both:'aspirin and clopidogrel'}[P.ap]||P.ap),'Stop it. Platelets are not given as a routine; they are considered when the patient goes to the operating room. One dose of desmopressin (0.4 mcg/kg) may be considered. The evidence is weak, so follow your local protocol.');
 const sb=has('sah',q=>q.it.p==='basal'),sy=has('sah',q=>q.it.p==='syl'),iv=has('ivh');
 if(sb.length||sy.length>1||(sy.length&&sy[0].it.z>2)||has('sah').length&&iv.length)A(2,'Did an aneurysm bleed first?','Blood in the basal cisterns, thick or two-sided Sylvian blood, or blood in the ventricles is not the usual trauma pattern. Get a CT angiogram, above all when nobody saw the fall.',(sb[0]||sy[0]||iv[0]).i);
 if(m.hydro>0.25)A(m.hydro>0.5?3:2,'CSF is backing up','Blood blocks the outflow or its uptake and the ventricles widen: getting sleepier, eyes looking down. An external drain (EVD) treats and measures.',(iv[0]||sb[0]||L[0]).i);
 const dai=has('dai');if(dai.length)A(2,'The CT may look better than the patient','Shear injury shows on MRI (SWI). '+(dai[0].it.z>2?'With the brainstem involved the coma can be long. ':'')+'If the GCS is worse than the clots explain, this is the reason.',dai[0].i);
 const grown=L.filter(q=>q.it.k==='cont'||q.it.k==='punc');
 if(grown.length&&S.t<72)A(2,'These bruises can grow','Contusions blossom over 24 to 72 hours, the small ones too. Repeat the CT at about 6 hours and with any change.',grown[0].i);
 for(const k of['sdh','edh']){const w=has(k,q=>!seen.has(q.i));if(w.length)A(1,(w.length>1?'Thin '+(k==='sdh'?'subdurals':'epidurals'):nm(w[0]))+': watch for now',k==='sdh'&&w.every(q=>q.it.age==='hyg')?'Clear fluid, not blood. It usually goes away by itself. Repeat the CT if the patient gets worse.':k==='edh'?(w.every(q=>q.it.p==='tpole')?'At the temporal pole the blood is usually from a vein, and these rarely grow. ':'')+'Under 30 mL, under 15 mm thick, under 5 mm of shift and awake without deficits: close watching with a repeat CT in 6 hours is accepted. It can still grow fast.':'Below the surgery lines today. Hourly checks, repeat CT, no blood thinners.',w[0].i)}
 const sahT=has('sah',q=>/front|temp|par|occ/.test(q.it.p));if(sahT.length)A(1,'Blood in the surface grooves','Common after trauma and rarely dangerous by itself. It tells you the brain under it took a hit: look there for contusions.',sahT[0].i);
 const blood=L.some(q=>/sdh|edh|sah|cont|punc|ich/.test(q.it.k)&&!q.it.age);
 if(blood&&S.t+(P.tsi||0)<3&&!done('txa'))A(2,'Tranexamic acid counts only until 3 hours','1 g IV over 10 minutes, then 1 g over 8 hours, for mild to moderate head injury within 3 hours.');
 if(grown.length||open.length||has('sdh').length||has('edh').length||g<=8)A(1,'Prevent early seizures for 7 days','Levetiracetam or phenytoin for severe injury, clots or a depressed fracture. It does not prevent later epilepsy.');
 /* how they work on each other */
 const l=L.filter(q=>q.sg>0&&q.V>4&&q.it.k!=='air').reduce((a,q)=>a+q.V,0),r=L.filter(q=>q.sg<0&&q.V>4&&q.it.k!=='air').reduce((a,q)=>a+q.V,0);
 if(l>12&&r>12&&sh<5)X('Two sides cancel the shift',`Left ${l.toFixed(0)} mL, right ${r.toFixed(0)} mL, but only ${sh.toFixed(0)} mm of shift. The midline looks calm while the pressure is about ${Math.round(m.icp)} mmHg. Look at the cisterns and the grooves, not at the midline alone.`);
 if(seen.size)for(const q of L){if(!seen.has(q.i)||!q.sg)continue;const opp=L.find(p=>p.sg===-q.sg&&(p.it.k==='fx'||p.it.k==='edh'||p.it.k==='sdh'||p.it.k==='cont')&&p.i!==q.i&&!seen.has(p.i));if(opp){X('Taking out one can let the other grow',`Once the ${lc(nm(q))} is out, the brain moves over and no longer presses on the ${opp.s==='L'?'left':'right'} side: ${opp.it.k==='fx'?'a new epidural can form under the '+lc(nm(opp)):'the '+lc(nm(opp))+' can bleed more'}. Scan right after surgery.`);break}}
 if(base.length&&av>0)X('Fracture and air belong together','The crack in the skull base let the air in, and the same hole lets CSF out and bacteria in.');else if(av>0&&!has('fx').length)X('Air with no fracture on the list','Air has to come from somewhere: look again at the sinuses, mastoids and skull base on thin bone images (or recent surgery, or an open wound).');
 {const e=has('edh').find(q=>has('fx',f=>f.s===q.s).length);if(e)X('Fracture and epidural on the same side','The crack tore the artery in the bone. That is why it can grow within hours.')}
 {const a=has('sah',q=>/front|temp|par|occ/.test(q.it.p)).find(q=>L.some(p=>/cont|punc/.test(p.it.k)&&(p.s===q.s||p.s==='M')&&(p.it.p===q.it.p||p.it.p==='all'||p.it.p==='orb'&&q.it.p==='front'||p.it.p==='tpole'&&q.it.p==='temp')));if(a)X('Surface blood sits over the bruise',`The ${lc(nm(a))} marks the same hit as the contusions below it. That is where growth is most likely.`)}
 {const hit=has('scalp')[0]||has('fx',q=>FXL[q.it.p]&&q.sg)[0],far=hit&&L.filter(q=>(q.it.k==='cont'||q.it.k==='sdh')&&(q.s!==hit.s||hit.it.p==='occ'&&/orb|front|tpole/.test(q.it.p))),near=hit&&L.filter(q=>q.it.k==='cont'&&q.s===hit.s&&q.it.p===hit.it.p);if(far&&far.length)X('Coup and contrecoup',`The ${lc(nm(hit))} shows where the blow landed. The ${lc(nm(far[0]))} is away from it: the brain kept moving and hit the bone on the far side.`);else if(near&&near.length)X('Right under the blow',`The ${lc(nm(near[0]))} lies directly under the ${lc(nm(hit))} (coup).`)}
 if(m.icp<=22&&L.reduce((a,q)=>a+(q.V>1?1:0),0)>2)X('Small ones add up',`No single injury has to be large: together they take up about ${(L.reduce((a,q)=>a+q.V,0)+m.E).toFixed(0)} mL. The first part is free because CSF moves out, then each extra mL costs much more pressure.`);
 if(iv.length&&(has('sdh').length||has('cont').length||has('ich').length)&&m.hydro>0.2&&sh>4)X('Drain with care','With a clot pushing from one side, draining a lot of CSF can increase the shift. Drain small amounts and remove the clot.');
 if(has('ich',q=>q.it.p==='cbl').length||has('edh',q=>q.it.p==='pf').length||has('cont',q=>q.it.p==='cbl').length)X('Clot in the posterior fossa','Do not do a lumbar puncture, and do not drain fast from above: the cerebellum can be pulled upward.');
 if(dai.length&&L.length>1)X('Removing the clot may not wake the patient','The shear injury stays. Tell the family early.');
 return{list:o.sort((a,b)=>b.lv-a.lv),inter:x}}

/* ================= 7. words elsewhere: subtitle, key, treatments, Clinical tab ================= */
{const _f=subFor;subFor=function(S){return isMix(S)?(S.hide?'Practice patient: read the CT first.':S.mix.length?S.mix.length+(S.mix.length===1?' injury: ':' injuries at once: ')+S.mix.map(i=>lc(nameOf(i))).join('; ')+'.':'An empty head: add the first injury.'):_f.apply(this,arguments)}}
{const _l=legend;legend=function(){const S=SC;if(!isMix(S))return _l.apply(this,arguments);if(S.hide){$('#legend').innerHTML='';return}const w=(c,l)=>`<span><i style="background:${c}"></i>${l}</span>`,h=k=>S.mix.some(i=>i.k===k);$('#legend').innerHTML=w('#8a0f1c','Blood')+(S.mix.some(i=>i.age&&i.age!=='hyg')?w('#5b3a1e','Old blood'):'')+w('#cfe9ff','Edema')+(h('air')?w('#f2f8ff','Air'):'')+(h('fx')?w('#ff6a1f','Fracture'):'')+w('#4fb3ea','CSF')}}
IVL.tbi.surg.mix='Surgery: remove what needs removing';
{const _i=intervene;intervene=function(k){const S=SC;if(!isMix(S)||k!=='surg')return _i.apply(this,arguments);const n=S.log.length,r=_i.apply(this,arguments);if(SC!==S)return r;const ids=[...opSet(S)],msg=ids.length?'Surgery: '+ids.map(i=>lc(nameOf(S.mix[i]))).join(', ')+(ids.length>1?' treated':' treated')+'. The rest stays and is watched. Repeat CT after surgery.':'Neurosurgery reviewed the CT: nothing here is large enough to remove now. Keep watching and repeat the CT.';
 if(S.log.length>n)S.log[S.log.length-1][1]=msg;else S.log.push([S.t,msg]);CLDIRTY=DIRTY=true;return r}}
{const _t=trMetrics;trMetrics=function(){const S=SC;if(!isMix(S))return _t.apply(this,arguments);const m=massNow();return`blood ${m.V.toFixed(0)} mL, swelling ${m.E.toFixed(0)} mL, ICP ${Math.round(m.icp)} mmHg, shift ${(m.shift*10).toFixed(0)} mm, GCS ${gcsNow()}`}}
{const _c=clinical;clinical=function(){const r=_c.apply(this,arguments);const S=SC,el=$('#clin');if(!isMix(S)||!el)return r;const A=advice(S),L=parts(S),col=['','#8fd0ff','#f0b04a','#ff7d6e'],wd=['','Keep in mind','Today','Now'];
 const rows=S.mix.map((it,i)=>{const Q=L.filter(q=>q.i===i),V0=Q.reduce((a,q)=>a+q.V,0),op=Q.some(q=>q.op),k=it.k,sz=op?'treated':k==='sdh'||k==='edh'?(Q[0].T*10).toFixed(0)+' mm, '+V0.toFixed(0)+' mL':k==='cont'||k==='ich'?(Q[0].T*20).toFixed(0)+' mm, '+V0.toFixed(V0<10?1:0)+' mL':k==='air'?V0.toFixed(0)+' mL':sizeTxt(it);return`<tr><td>${esc(KINDS[k].i+' '+nameOf(it)+(extra(it)?' ('+extra(it)+')':''))}</td><td class="n">${esc(sz)}</td></tr>`}).join('');
 const inj=`<h2>All injuries right now</h2><table class="mixt">${rows||'<tr><td>None yet</td><td></td></tr>'}</table><button type="button" class="mixopen">🧩 Change this mix, see its CT</button><h2>What matters most</h2><ol class="mixp">${A.list.map(a=>`<li><b>${esc(a.t)}</b> <em style="color:${col[a.lv]}">${wd[a.lv]}</em><br>${esc(a.d)}</li>`).join('')}</ol>`+(A.inter.length?`<h2>What they do to each other</h2><ul class="l">${A.inter.map(a=>`<li><b>${esc(a.t)}.</b> ${esc(a.d)}</li>`).join('')}</ul>`:'');
 if(S.hide){el.innerHTML='<p class="sum">Practice patient. The injuries, the numbers and the treatment show up here after you have read the CT.</p><button type="button" class="mixopen">🎯 Back to the CT</button>';el.querySelector('.mixopen').onclick=()=>window.MIX.open();return r}
 const h=[...el.querySelectorAll('h2')].find(q=>/^Imaging/.test(q.textContent));if(h)h.insertAdjacentHTML('beforebegin',inj);else el.insertAdjacentHTML('beforeend',inj);const nh=[...el.querySelectorAll('h2')].find(q=>/^NIHSS/.test(q.textContent));
 const T=k=>flag(S.t>=evT(k),S.t>=evT(k)?'done':'not yet'),tx=`<h2>Treatment</h2><ul class="l"><li>Protect the rest of the brain: SpO2 at least 90%, systolic BP at least 100 to 110, normal CO2, temperature and sodium.</li><li>Head of bed 30° ${T('hob')}</li><li>GCS and pupils every hour. A two-point drop in GCS, new weakness or a pupil change: CT at once.</li><li>Seizure prevention for 7 days ${T('aed')}</li><li>Surgery for what crosses the lines above ${T('surg')}</li></ul>`;
 (nh&&nh.nextElementSibling||nh||el.lastElementChild).insertAdjacentHTML('afterend',tx);const b=el.querySelector('.mixopen');if(b)b.onclick=()=>window.MIX.open&&window.MIX.open();return r}}
{const s=document.createElement('style');s.textContent='#clin .mixp{margin:4px 0 8px;padding-left:20px}#clin .mixp li{margin:6px 0;line-height:1.4}#clin .mixp em{font-style:normal;font-weight:700;font-size:12px}#clin .mixopen,#mixgo{display:block;width:100%;margin:6px 0;background:linear-gradient(180deg,#1b4254,#143442);border:1px solid #2bc4e0;color:#eaf7fc;border-radius:10px;padding:9px 10px;font:600 14px "Source Sans 3",sans-serif;cursor:pointer;white-space:normal}#mixgo small{display:block;font-weight:400;font-size:12.5px;color:#a9c6d3;margin-top:2px}#clin table.mixt td:first-child{width:66%}';document.head.appendChild(s)}

/* ================= 8. views ================= */
const hasFx=S=>S.mix.some(i=>i.k==='fx'||i.k==='scalp');
{const _st=start;start=function(o){const r=_st.apply(this,arguments);const S=SC;if(isMix(S)){stamp(S);setLayer('skull',false);setOpacity(0.62);applyMass(true);placePath();DIRTY=CLDIRTY=true;legend();$('#sub').textContent=subFor(S)}return r}}
function look(q){const c=q.c||V(0,-1,0),k=q.it.k,d=c.clone().sub(CEN),n=d.length()||1,th=Math.abs(c.x)+Math.abs(c.z)<0.8?0.6:Math.atan2(d.x,d.z),ph=cl(Math.acos(cl(d.y/n,-1,1)),0.35,Math.PI-0.75);setSlice('off');setAngio(false);if(CUT!=='none')setCut('none');for(const l of['labels','land','dev','men','art','vein','flow','deep'])if(G[l])setLayer(l,false);
 setLayer('skull',k==='fx'||k==='scalp');setLayer('vent',k==='ivh'||q.it.p==='vent');setLayer('dura',q.it.p==='falx'||q.it.p==='tent');
 if(q.it.p==='basal'||q.it.p==='syl'&&0){setOpacity(0.1);fly(0.45,2.0,16,V(0,-3.2,0.8));return}
 const inn=/cont|ich|ivh|dai|swell/.test(k)||q.it.p==='vent'||k==='punc'||q.it.p==='inter'||q.it.p==='falx'||q.it.p==='tent';setOpacity(k==='dai'||k==='ivh'?0.13:k==='swell'?1:inn?0.25:k==='sah'?1:0.7);fly(q.it.p==='tent'?Math.PI-0.75*(q.sg||1):th,q.it.p==='tent'?2.05:ph,k==='dai'||k==='ivh'||k==='swell'?25:19,k==='dai'||k==='ivh'?V(0,-0.8,-0.5):c.clone().multiplyScalar(0.72))}
const mainQ=S=>{const L=parts(S);if(!L.length)return null;grow(S,L[0],S.t);const w=q=>needs(S,q,massNow().shift*10,14)?500+q.V:q.V+(/cont|sdh|edh|ich/.test(q.it.k)?3:0);return L.slice().sort((a,b)=>w(b)-w(a))[0]};
{const _f=focusPt;focusPt=function(){const S=SC;if(!isMix(S))return _f.apply(this,arguments);pmGet(S);massNow();const q=mainQ(S);return q&&q.c?dfNo(q.c,0):V(0,-1,0)}}
{const _t=tourSteps;tourSteps=function(){const S=SC;if(!isMix(S))return _t.apply(this,arguments);pmGet(S);const now=()=>{const m=massNow();return` ICP ${Math.round(m.icp)} mmHg, shift ${(m.shift*10).toFixed(0)} mm, GCS ${gcsNow()}.`};
 const all=()=>{setSlice('off');if(CUT!=='none')setCut('none');for(const l of['labels','land','dev','men','art','vein','flow','deep'])if(G[l])setLayer(l,false);setLayer('skull',false);setLayer('vent',false);setOpacity(0.4);const q=mainQ(S);fly(q&&q.sg?q.sg*0.7:0.6,1.15,29,V(0,-0.8,0))};
 const st=[{t:'Everything at once',at:0,go:all,x:()=>subFor(S)+now()}];S.mix.slice(0,8).forEach((it,i)=>st.push({t:nameOf(it),at:S.t,go:()=>{const q=parts(S).find(p=>p.i===i);if(q)look(q)},x:()=>sizeTxt(it)+'. '+(infoOf(it))}));
 st.push({t:'Two days later',at:48,go:()=>{all();setCut('cor',cl((focusPt().z)/8.5,-0.6,0.5));fly(0,1.45,26,V(0,-1.2,1))},x:()=>'What the same head looks like at 48 hours without surgery: bruises grow and swelling builds.'+now()});return st}}
{const _b=window.CASES7&&window.CASES7.best;if(_b)window.CASES7.best=function(S){if(!isMix(S))return _b.apply(this,arguments);const q=mainQ(S);if(!q)return'';setOpacity(0.4);fly(q.sg?q.sg*0.75:0.6,1.15,28,V((q.sg||0)*0.8,-0.7,0.2));return'Best view: the whole mix at once, with the surface see-through.'}}

/* change the open mix without starting over */
function set(list,o){const S=SC;if(!isMix(S))return start(Object.assign({kind:'tbi',type:'mix',title:'My mix',mix:list,ivk:IVK()},o||{}));
 S.mix=list;stamp(S);if(o)Object.assign(S,o);S._pm=null;S._mk=null;S._opk=null;pmGet(S);if(!hasFx(S))setLayer('skull',false);applyMass(true);placePath();legend();$('#sub').textContent=subFor(S);DIRTY=CLDIRTY=true;buildIVs()}
const IVK=()=>['hob','txa','rev','aed','osm','hts','hv','icp','evd','surg','dhc','cplasty','abx'];

/* ================= 9. ready-made mixes ================= */
const I=(k,s,p,z,age)=>({k,s,p,z,...(age?{age}:{})});
const AI=(summary,findings,teaching)=>({summary,findings,teaching});
const M=(id,t,mix,ai,cq,o)=>[id,t,Object.assign({kind:'tbi',type:'mix',mix,ivk:IVK(),ai,cq:[cq]},o||{})];
PRE.mix=[
 M('mxsah','SAH frontal and temporal + air + punctate contusions',[I('sah','B','front',2),I('sah','L','temp',3),I('air','B','front',5),I('punc','L','front',5),I('punc','L','temp',4),I('fx','L','base',0)],
  AI('A 38-year-old man (roofer) fell 12 feet onto a driveway. CT shows thin blood in the frontal and left temporal grooves, small air bubbles behind the forehead and nine pinpoint bruises.',['GCS 14, confused about the day','Dried blood and clear fluid at the left nostril','Moves all limbs equally','Headache 7 of 10, vomited once'],['Six findings, one story: a hit to the front with a crack in the skull base.','The air tells you the dura is open.','The pinpoint bruises are the part most likely to change on the next CT.','No tubes through the nose.']),
  ['Trauma','CT shows frontal and temporal SAH, frontal air bubbles and punctate contusions. Which finding tells you the dura is torn?','The air inside the skull',['The SAH','The punctate contusions','The headache'],'Air can only get in through a hole in bone and dura. It also means CSF can leak out.']),
 M('mxsdh','Subdural + contrecoup contusions + SAH + shift',[I('sdh','R','conv',11),I('cont','R','temp',26),I('cont','R','orb',20),I('sah','R','temp',3),I('fx','L','par',0)],
  AI('A 57-year-old woman (bus driver) fell backward down stairs. The skull is cracked on the left; the bleeding is on the right: a subdural, two contusions and blood in the grooves.',['GCS 7, was 12 at the scene','Right pupil larger and slow','Left arm drifts','Swelling of the scalp on the left'],['The worst damage is opposite the impact (contrecoup).','No single clot looks huge, together they push the midline.','The temporal contusion lies right beside the tentorial edge: watch the right pupil.']),
  ['Trauma','The fracture is on the left and the subdural and contusions are on the right. Why?','The brain kept moving and hit the skull on the far side (contrecoup)',['The CT was flipped','The bleeding crossed the midline','There must have been two falls'],'The brain rebounds inside the skull. Contrecoup damage is often worse than the damage under the blow.']),
 M('mxbil','Both sides: two subdurals that hide the shift',[I('sdh','L','conv',12),I('sdh','R','conv',11),I('sah','B','par',2)],
  AI('A 74-year-old man (retired tailor) on apixaban fell in the shower. There is a subdural on each side. The midline is straight, and the brain is squeezed from both sides.',['GCS 7, was 13 an hour ago','Both legs weak','Pupils 3 mm, equal','Last apixaban 5 hours ago'],['No shift does not mean no pressure.','Look at the grooves and the cisterns: they are gone.','Reverse apixaban first; both sides may need surgery.']),
  ['Trauma','Subdurals of 12 mm and 11 mm, one on each side, midline shift 1 mm. What is the best conclusion?','The pressure can be dangerous even without shift',['No surgery is needed because there is no shift','The clots are old','Only the thicker side matters'],'Equal clots cancel the shift. Thickness over 10 mm is a surgery line by itself.'],{anticoag:'apixaban',room:50}),
 M('mxedh','Epidural + temporal fracture + contusion on the other side',[I('edh','L','temp',22),I('fx','L','temp',0),I('cont','R','tpole',18),I('sah','R','temp',2)],
  AI('A 22-year-old woman (hockey player) was hit on the left temple by a stick. She talked in the ambulance and is now hard to wake. An epidural lies under the fracture and a contusion on the other side.',['GCS 11 and falling','Left pupil 5 mm','Right-sided weakness','Boggy swelling over the left ear'],['The epidural is the emergency; the contusion is the one to watch after surgery.','Once the left side is open, the right side loses its counterpressure and can bleed more.','CT again right after surgery.']),
  ['Trauma','After removal of a left epidural, ICP rises again in the recovery room. A right temporal contusion was known. What now?','Repeat the CT: the contusion on the other side may have grown',['Wait until morning','Lumbar puncture','Lower the blood pressure to 90 systolic'],'Removing one clot takes away the pressure that held the other one back.']),
 M('mxfuji','Skull base fracture + a lot of air (tension) + thin subdural',[I('air','B','front',52),I('fx','R','base',0),I('sah','B','front',2),I('sdh','R','front',4)],
  AI('A 45-year-old woman (bike courier) hit a car door face first. After mask ventilation she became drowsy. CT shows a large amount of air on both sides that flattens the frontal lobes.',['GCS 12, was 15 at the scene','Bruises around both eyes','Clear fluid from the nose','Headache much worse in the last hour'],['Air on both sides with separated frontal tips is the Mount Fuji sign.','Mask pressure can pump air in through the fracture.','100% oxygen, head up, neurosurgery now.']),
  ['Trauma','A patient with a skull base fracture gets drowsy after bag-mask ventilation. CT shows 50 mL of frontal air. First step?','100% oxygen by non-rebreather and an urgent neurosurgery call',['Start BiPAP','Place a nasogastric tube','Lumbar drain'],'Positive pressure through the nose and mouth drives more air in. Oxygen washes the nitrogen out so the air is absorbed faster.']),
 M('mxdai','Shear injury + ventricular blood + punctate contusions + swelling',[I('dai','M','all',3),I('ivh','B','lat',20),I('punc','B','front',8),I('swell','M','all',40)],
  AI('A 19-year-old man was thrown from a car at 65 mph. He has been unconscious since the crash. CT shows pinpoint bleeds, a little blood in the back of the ventricles and tight grooves.',['GCS 6, intubated','Pupils 3 mm, sluggish','Bends both arms to pain','No large clot'],['A coma worse than the CT: think of shear injury.','A little blood in the ventricles often goes with a torn corpus callosum.','Nothing to remove: the treatment is pressure control and time.']),
  ['Trauma','GCS 6 since the crash. CT shows only pinpoint bleeds and a little blood in the ventricles. What explains the coma?','Diffuse axonal injury',['A missed epidural','Drug use alone','Traumatic SAH'],'Torn fibers cause the coma. MRI with SWI shows far more than the CT.'],{}),
 M('mxold','Old and new: acute on chronic subdural + falx blood + contusion',[I('sdh','L','conv',11,'chronic'),I('sdh','L','post',5),I('sdh','R','falx',4),I('cont','L','front',14)],
  AI('An 83-year-old woman (retired librarian) on aspirin has fallen three times this month. The CT shows dark old blood on the left with bright new blood in it, a thin line beside the falx and a small frontal contusion.',['GCS 14, slower than last month','Right hand clumsy','Walks with short steps','Bruises of different ages on both arms'],['Dark means old, bright means new: more than one fall.','A shrunken brain has room, so big clots can cause few symptoms.','Burr holes for the old part when it causes symptoms. Then ask why the patient keeps falling.']),
  ['Trauma','One crescent on CT is dark in front and bright at the back. What does it mean?','New bleeding into an old subdural',['Two different tumors','A normal finding at this age','An epidural hematoma'],'Fresh blood is bright, blood of several weeks is dark.'],{anticoag:'none',room:50}),
 M('mxpf','Back of the head: posterior fossa epidural + frontal contusions + SAH',[I('edh','R','pf',12),I('fx','R','occ',0),I('cont','L','orb',22),I('cont','R','orb',16),I('sah','B','front',2)],
  AI('A 31-year-old man slipped on ice and hit the back of the head. There is a fracture and an epidural behind, and contusions in front.',['GCS 14, vomits again and again','Unsteady when sitting','Neck held stiffly','No smell on testing'],['Blow behind, bruises in front: coup and contrecoup.','A small clot in the posterior fossa matters more than a larger one in front.','Vomiting and sleepiness can be the only warning before breathing stops.']),
  ['Trauma','Which of these injuries can kill with the least warning?','A 12 mm epidural in the posterior fossa',['A 16 mm orbitofrontal contusion','Thin frontal SAH','A linear occipital fracture'],'The posterior fossa is small. The clot presses on the brainstem and blocks the fourth ventricle.'])];
if(typeof GRPN==='object')GRPN.mix='Mixed injuries (several at once)';
{const ch=C6.grp('mix','Mixed injuries (several at once)','tra');preChips('mix',ch);const d=ch.closest('details.grp'),n=d&&d.querySelector('summary .n');if(n)n.textContent=ch.children.length;
 const b=document.createElement('button');b.type='button';b.id='mixgo';b.innerHTML='🧩 Build a brain injury<small>Add every injury or type the CT report. Then read the CT, set the patient, plan the treatment, look days ahead, practice</small>';b.onclick=()=>window.MIX.open&&window.MIX.open(1);const g=document.querySelector('#grps');if(g)g.before(b);else ch.before(b)}
window.MIX={zMax,AGES,CLOT,extra,infoOf,scalp,shiftOf,sums,needs,opSet,evT,airSh,SDIR,fxPath,hasFx,FXL,film,isMix,KINDS,norm,midP,nameOf,sizeTxt,parts,advice,solids,set,look,stamp,IVK,ids:PRE.mix.map(p=>p[0]),TUB,tubOn,CEN,mainQ};
})();
