/* Herniation views: clear 2D coronal and sagittal sections, normal to herniated.
   Each herniation type gets the slice plane that shows it best, high-contrast dura (falx, tentorium),
   foramen magnum, brainstem, ventricles and the mass, labels in the margins with leader lines,
   animation, before/after, and Anatomy / CT / MRI T2 looks. Draws from the live case (ME) too. */
(()=>{'use strict';
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ss=x=>{x=cl(x);return x*x*(3-2*x)},G2=(dx,dy,sx,sy)=>Math.exp(-(dx*dx/sx+dy*dy/sy));
const $q=s=>document.querySelector(s);
const hasSC=()=>typeof SC!=='undefined'&&!!SC;
const H={on:false,type:'sub',plane:'cor',look:'anat',t:1,play:true,ba:false,lab:true,auto:false,ph:0,last:0,sig:''};
const TYPES={
 live:{n:'This patient',pl:['cor','sag']},
 sub:{n:'Subfalcine',pl:['cor']},unc:{n:'Uncal',pl:['cor']},cen:{n:'Central',pl:['sag','cor']},
 upw:{n:'Upward',pl:['sag','cor']},ton:{n:'Tonsillar',pl:['sag','cor']},ext:{n:'External',pl:['cor']}};
/* ---------- geometry helpers ---------- */
function ell(cx,cy,rx,ry,n){const o=[];n=n||14;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;o.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)])}return o}
function mir(r){const o=r.slice();for(let i=r.length-1;i>=0;i--){if(r[i][0]!==0)o.push([-r[i][0],r[i][1]])}return o}
function crs(P,closed,k){k=k||6;const n=P.length,o=[];if(n<3)return P.slice();const g=i=>closed?P[(i%n+n)%n]:P[cl(i,0,n-1)];const m=closed?n:n-1;
 for(let i=0;i<m;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t;
  o.push([0.5*(2*b[0]+(-a[0]+c[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(-a[0]+3*b[0]-3*c[0]+d[0])*t3),0.5*(2*b[1]+(-a[1]+c[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t2+(-a[1]+3*b[1]-3*c[1]+d[1])*t3)])}}
 if(!closed)o.push(P[n-1]);return o}
function cen(P){let x=0,y=0;for(const p of P){x+=p[0];y+=p[1]}return[x/P.length,y/P.length]}
function scl(P,sx,sy,c){c=c||cen(P);return P.map(p=>[c[0]+(p[0]-c[0])*sx,c[1]+(p[1]-c[1])*sy])}
function offs(P,d,ctr){const n=P.length;return P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1];const L=Math.hypot(tx,ty)||1;let nx=-ty/L,ny=tx/L;
 if(nx*(ctr[0]-p[0])+ny*(ctr[1]-p[1])<0){nx=-nx;ny=-ny}return[p[0]+nx*d,p[1]+ny*d]})}
/* ---------- base anatomy (world units: head about 1.9 wide; coronal x+ = patient LEFT, radiological; sagittal x- = anterior) ---------- */
const COR=(()=>{const skC=[[0,0.95],[0.33,0.905],[0.62,0.755],[0.83,0.49],[0.92,0.15],[0.91,-0.165],[0.85,-0.45],[0.72,-0.71],[0.51,-0.9],[0.28,-1.0],[0.15,-1.02]];
 const right=crs(skC,false,5),left=right.map(p=>[-p[0],p[1]]).reverse();const skull=left.concat(right.slice(1));
 const inner=offs(skull,0.045,[0,-0.05]);const cav=inner.concat([[0.105,-1.08],[0.1,-1.32],[-0.1,-1.32],[-0.105,-1.08]]);
 return{skull,cav,scalp:offs(skull,-0.072,[0,-0.05]),
 cere:mir([[0.012,0.29],[0.02,0.6],[0.026,0.845],[0.2,0.845],[0.45,0.775],[0.67,0.585],[0.8,0.31],[0.83,0.0],[0.8,-0.27],[0.62,-0.31],[0.42,-0.27],[0.3,-0.205],[0.215,-0.175],[0.16,-0.1],[0.11,-0.03],[0,-0.01]]),
 lvR:scl([[0.03,0.205],[0.14,0.225],[0.245,0.175],[0.225,0.125],[0.13,0.11],[0.045,0.085]],1.25,1.3),puR:[[0.24,0.12],[0.33,0.1],[0.36,0.0],[0.31,-0.05],[0.25,0.02]],syR:[[0.81,0.02],[0.6,0.03],[0.45,0.06],[0.41,0.0]],thV:[[-0.014,0.045],[0.014,0.045],[0.014,-0.075],[0,-0.1],[-0.014,-0.075]],
 thR:ell(0.072,0.02,0.055,0.058),cgR:ell(0.075,0.335,0.058,0.042),thR2:ell(0.3,-0.11,0.035,0.02,10),
 cc:[[-0.3,0.18],[-0.16,0.245],[0,0.265],[0.16,0.245],[0.3,0.18]],sept:[[0,0.215],[0,0.085]],
 unR:ell(0.225,-0.145,0.06,0.045),
 mid:[[-0.1,0.0],[0.1,0.0],[0.112,-0.12],[0.085,-0.3],[-0.085,-0.3],[-0.112,-0.12]],
 pons:[[-0.1,-0.29],[0.1,-0.29],[0.135,-0.42],[0.09,-0.565],[-0.09,-0.565],[-0.135,-0.42]],
 med:[[-0.085,-0.55],[0.085,-0.55],[0.068,-0.8],[0.058,-1.0],[0.05,-1.32],[-0.05,-1.32],[-0.058,-1.0],[-0.068,-0.8]],
 cbR:[[0.15,-0.37],[0.4,-0.33],[0.66,-0.415],[0.75,-0.58],[0.6,-0.8],[0.36,-0.9],[0.19,-0.86],[0.14,-0.62]],
 toR:ell(0.088,-0.855,0.046,0.06),
 falx:[[0,0.905],[0,0.4]],tentR:[[0.83,-0.37],[0.5,-0.3],[0.17,-0.2]],
 cn3R:[0.148,-0.175],pcaR:[0.165,-0.095],acaR:[0.026,0.285],fm:[[-0.112,-1.02],[0.112,-1.02]]}})();
const SAG=(()=>{const skC=[[0.0,-0.85],[-0.1,-0.6],[-0.2,-0.38],[-0.225,-0.27],[-0.29,-0.345],[-0.37,-0.27],[-0.5,-0.225],[-0.72,-0.205],[-0.87,-0.02],[-0.89,0.25],[-0.76,0.58],[-0.46,0.855],[0,0.955],[0.45,0.86],[0.78,0.56],[0.92,0.18],[0.905,-0.12],[0.81,-0.41],[0.63,-0.65],[0.43,-0.81],[0.245,-0.89]];
 const skull=crs(skC,false,5);const inner=offs(skull,0.04,[0.05,0.05]);const cav=inner.concat([[0.225,-1.0],[0.205,-1.32],[0.035,-1.32],[0.015,-1.0]]);
 return{skull,cav,scalp:offs(skull,-0.068,[0.05,0.05]),
 cere:[[-0.7,-0.165],[-0.83,0.02],[-0.845,0.27],[-0.71,0.56],[-0.44,0.81],[0,0.895],[0.42,0.81],[0.74,0.53],[0.86,0.19],[0.85,-0.05],[0.62,-0.01],[0.42,0.04],[0.27,0.07],[0.19,0.0],[0.1,-0.075],[0.0,-0.1],[-0.1,-0.14],[-0.2,-0.175],[-0.4,-0.19],[-0.58,-0.185]],
 lv:[[-0.31,0.075],[-0.21,0.215],[0.05,0.245],[0.215,0.155],[0.235,0.1],[0.08,0.135],[-0.15,0.1],[-0.27,0.0]],
 cc:[[-0.27,-0.03],[-0.4,0.05],[-0.37,0.2],[-0.16,0.3],[0.1,0.3],[0.27,0.205],[0.3,0.11],[0.24,0.09]],
 fx:[[0.22,0.12],[0.02,0.13],[-0.1,0.04],[-0.12,-0.08]],
 th:ell(0.03,0.01,0.135,0.07),thV:[[-0.19,0.02],[-0.1,0.065],[-0.09,-0.03],[-0.13,-0.12],[-0.2,-0.07]],
 mam:ell(-0.08,-0.125,0.026,0.022,10),pit:ell(-0.292,-0.302,0.05,0.033,12),stalk:[[-0.16,-0.14],[-0.28,-0.275]],
 chi:ell(-0.215,-0.17,0.035,0.016,10),
 mid:[[-0.08,-0.085],[0.12,-0.055],[0.165,-0.12],[0.145,-0.22],[0.06,-0.285],[-0.1,-0.29],[-0.135,-0.185]],
 tec:[[0.135,-0.07],[0.175,-0.105],[0.172,-0.165],[0.15,-0.205]],pin:ell(0.205,-0.045,0.03,0.018,10),
 aq:[[0.08,-0.065],[0.098,-0.17],[0.085,-0.285]],
 pons:[[-0.13,-0.28],[0.08,-0.28],[0.1,-0.36],[0.06,-0.505],[-0.12,-0.525],[-0.2,-0.42],[-0.19,-0.32]],
 med:[[-0.11,-0.5],[0.06,-0.5],[0.085,-0.63],[0.135,-0.84],[0.145,-1.32],[0.065,-1.32],[0.055,-0.86],[-0.04,-0.66]],
 v4:[[0.085,-0.29],[0.205,-0.42],[0.105,-0.6],[0.075,-0.5]],
 cb:[[0.15,-0.22],[0.27,0.0],[0.45,0.0],[0.66,-0.07],[0.8,-0.24],[0.76,-0.48],[0.57,-0.68],[0.37,-0.75],[0.27,-0.69],[0.2,-0.61],[0.23,-0.46],[0.16,-0.35]],
 to:ell(0.205,-0.705,0.052,0.075),
 fxe:[[-0.72,-0.15],[-0.55,0.12],[-0.32,0.36],[0,0.43],[0.3,0.33],[0.45,0.1]],tent:[[0.87,-0.09],[0.62,-0.02],[0.45,0.04],[0.3,0.075]],
 notch:[[0.3,0.075],[0.12,0.0],[-0.08,-0.15],[-0.2,-0.235]],
 bas:[[-0.2,-0.6],[-0.215,-0.42],[-0.17,-0.22]],fm:[[0.0,-0.85],[0.245,-0.89]]}})();
/* ---------- parameters ---------- */
function teachA(ty,t){const A={sub:0,unc:0,cen:0,upw:0,ton:0,ext:0,ede:0,hyd:0,side:(typeof ME!=='undefined'&&hasSC()&&ME&&ME.side)||(hasSC()&&SC.side==='R'?-1:1),mass:null,duret:0};
 if(ty==='sub'){A.sub=t;A.mass={k:'sdh',T:0.05+0.14*t}}
 else if(ty==='unc'){A.unc=t;A.sub=0.45*t;A.mass={k:'ich',x:0.5,y:-0.07,r:0.07+0.07*t,e:t}}
 else if(ty==='cen'){A.cen=t;A.ede=t;A.duret=cl((t-0.6)/0.4);A.mass={k:'diffuse'}}
 else if(ty==='upw'){A.upw=t;A.hyd=0.9*t;A.mass={k:'cbl',r:0.06+0.08*t,e:t}}
 else if(ty==='ton'){A.ton=t;A.mass={k:'cbl',r:0.05+0.06*t,e:t}}
 else if(ty==='ext'){A.ext=t;A.ede=0.4*t;A.mass={k:'dhc'}}
 return A}
/* cases7.js: blood that a coronal slice through the middle of the brain does not show over the side of the hemisphere */
function noShell(c,S){return !!c&&!!(c.pf||c.w||c.mid||c.sink||c.isch||c.mm&&c.mm.bil)}
function liveA(m,S,mv){m=m||(typeof ME!=='undefined'?ME:null);S=S||(hasSC()?SC:null);const A={sub:0,unc:0,cen:0,upw:0,ton:0,ext:0,ede:0,hyd:0,side:1,mass:null,duret:0};if(!m||!S)return A;
 A.side=m.side||1;A.sub=m.side?cl(m.shift*0.745):0;A.unc=cl(m.uncal);A.cen=cl(m.central);A.upw=cl(m.upward);A.ton=cl(m.tonsil);A.ede=cl(m.effac);A.hyd=cl(m.hydro||0);A.duret=cl((m.duret||0)/0.6);
 A.ext=m.dhcSide?cl(m.bulge):0;if(m.dhcSide)A.side=m.dhcSide;
 if(!mv)try{mv=massNow()}catch(e){}
 if(S.kind==='ich'&&typeof ICHSITE!=='undefined'&&ICHSITE[S.site]){const s=ICHSITE[S.site];const V=mv?mv.V:30,E=mv?mv.E:0;const r=cl(0.05+0.0022*V,0.045,0.2);
  const stem=/pons|midb|medul/.test(S.site);
  if(S.site==='ivh')A.mass=null;else if(s[4]===0&&!stem)A.mass={k:'cbl',r,e:cl(E/(V+1))};else A.mass={k:'ich',x:Math.abs(s[0])/7.6,y:cl(s[1]/8+0.06,-0.2,0.6),z:-(s[2]||0)/8.5,r,e:cl(E/(V+1)),pons:stem}}
 else if(S.x7&&window.CASES7&&noShell(window.CASES7.X[S.x7],S)){const c=window.CASES7.X[S.x7];A.mass=c.pf&&c.mm?{k:'cbl',r:cl(0.05+0.0022*(mv?mv.V:20)*2,0.045,0.2),e:0}:null}
 else if(S.kind==='hern'){const ty=S.type||'sdh';if(ty==='diffuse')A.mass={k:'diffuse'};else A.mass={k:ty==='edh'?'edh':'sdh',T:cl((mv?mv.V:40)/90,0.03,1)*0.17}}
 else if(m.edh)A.mass={k:'edh',T:cl(m.edh*0.09,0.03,0.18)};
 else if(m.T)A.mass={k:'sdh',T:cl(m.T*0.12,0.02,0.18)};
 const lm=!A.mass&&m.lm&&m.lm[0];if(lm&&lm.r>0.3){if(lm.y<-2.8&&lm.z<-1.6)A.mass={k:'cbl',r:cl(lm.r/9,0.04,0.2),e:0.6};else A.mass={k:'ich',x:Math.abs(lm.x)/7.6,y:cl(lm.y/8+0.06,-0.2,0.6),z:-lm.z/8.5,r:cl(lm.r/9,0.04,0.2),e:0.6,les:1}}
 if(A.ext>0.05&&!A.mass)A.mass={k:'dhc'};else if(A.ext>0.05)A.mass.dhc=1;
 return A}
/* "This patient" animated: the same live scene grown from normal (t=0) to how it is now (t=1) */
function liveAt(t){const A=liveA();if(t>=0.999)return A;for(const k of['sub','unc','cen','upw','ton','ext','ede','hyd','duret'])A[k]*=t;
 const M=A.mass;if(M){if(M.T!=null)M.T*=t;if(M.r!=null)M.r*=0.25+0.75*t;if(M.e!=null)M.e*=t;if((M.k==='diffuse'||M.k==='dhc')&&t<0.05)A.mass=null}return A}
function latT(A,y){const M=A.mass;if(!M||!(M.k==='sdh'||M.k==='edh'))return 0;if(M.k==='sdh'){const u=(y+0.32)/1.14;return u<=0||u>=1?0:M.T*Math.pow(Math.sin(Math.PI*u),0.8)}
 const u=(y+0.02)/0.72;return u<=0||u>=1?0:M.T*Math.sin(Math.PI*u)}
/* ---------- warps ---------- */
function wCor(p,tag,A){let x=p[0],y=p[1],dx=0,dy=0;const s=A.side||1;if(tag==='fix')return p;
 if(tag==='scalp'){if(A.ext&&x*s>0.3)dx+=s*0.2*A.ext*G2(0,y-0.32,1,0.11)*ss((x*s-0.3)/0.5);return[x+dx,y]}
 if(tag==='sup'){const M=0.17*A.sub;let h=y>0.4?1-0.8*ss((y-0.4)/0.45):1;if(y<0)h*=1-0.55*ss(-y/0.22);const u=x*s;
  if(u>=0){const f=cl(u/0.8);dx+=-s*(M*h*(1-f)+latT(A,y)*f)}else dx+=-s*M*h*(1-cl(-u/0.82));
  if(A.unc){const g=G2(x-s*0.24,y+0.15,0.014,0.009);dx+=-s*0.12*A.unc*g;dy+=-0.08*A.unc*g}
  if(A.cen){dy+=-0.12*A.cen*G2(x,0,0.12,1)*(y>0.45?1-ss((y-0.45)/0.4):1)}
  if(A.ext&&x*s>0.3)dx+=s*0.2*A.ext*G2(0,y-0.32,1,0.11)*ss((x*s-0.3)/0.5);
  const M2=A.mass;if(M2&&M2.k==='ich'){const c=[s*M2.x,M2.y],R=M2.r*(1+0.4*(M2.e||0));const ex=x+dx-c[0],ey=y+dy-c[1];const d=Math.hypot(ex,ey)||1e-3;const gr=(Math.sqrt(d*d+R*R)-d)*Math.exp(-Math.max(0,d-R)/0.25);dx+=ex/d*gr;dy+=ey/d*gr}}
  if(y>0.38&&x*s>0&&(x+dx)*s<0.014)dx=s*0.014-x;
 else if(tag==='bs'){const M=0.17*A.sub;dx+=-s*M*0.2*cl((y+0.35)/0.35);
  if(A.unc){dx+=-s*0.05*A.unc*cl((y+0.45)/0.45);if(x*s>0)dx+=-s*0.035*A.unc*cl(x*s/0.11)*cl((y+0.4)/0.3)}
  if(A.cen)dy+=-0.12*A.cen*(0.2+0.8*cl((y+0.95)/0.95));
  if(A.upw&&y>-0.34)dx+=-x*0.32*A.upw*cl((y+0.34)/0.3);
  if(A.ton)dx+=-x*0.45*A.ton*G2(0,y+0.97,1,0.014)}
 else if(tag==='cb'){if(A.upw)dy+=0.14*A.upw*G2(x,y+0.36,0.05,0.025);
  if(A.ton){const g=G2(Math.abs(x)-0.085,y+0.84,0.008,0.016);dy+=-0.17*A.ton*g;dx+=-Math.sign(x)*0.025*A.ton*g}
  if(A.cen)dy+=-0.05*A.cen*G2(Math.abs(x)-0.085,y+0.85,0.01,0.02);
  const M2=A.mass;if(M2&&M2.k==='cbl'){const c=[s*0.37,-0.6],R=M2.r*(1+0.4*(M2.e||0));const ex=x-c[0],ey=y-c[1];const d=Math.hypot(ex,ey)||1e-3;const gr=(Math.sqrt(d*d+R*R)-d)*Math.exp(-Math.max(0,d-R)/0.2);dx+=ex/d*gr;dy+=ey/d*gr}}
 else if(tag==='cn'){if(A.unc){dx+=-s*0.035*A.unc*(x*s>0?1:0.3);dy+=-0.03*A.unc}if(A.cen)dy+=-0.07*A.cen;dx+=-s*0.17*A.sub*0.2}
 return[x+dx,y+dy]}
function wSag(p,tag,A){let x=p[0],y=p[1],dx=0,dy=0;if(tag==='fix'||tag==='scalp')return p;
 if(tag==='sup'){if(A.cen)dy+=-0.13*A.cen*G2(x,y+0.05,0.12,0.14);if(A.upw)dy+=0.02*A.upw*G2(x-0.15,y,0.03,0.03);
  const M2=A.mass;if(M2&&M2.k==='ich'&&Math.abs(M2.x)<0.25){const c=[M2.z||0,M2.y],R=M2.r*(1+0.4*(M2.e||0));const ex=x-c[0],ey=y-c[1];const d=Math.hypot(ex,ey)||1e-3;const gr=(Math.sqrt(d*d+R*R)-d)*Math.exp(-Math.max(0,d-R)/0.25);dx+=ex/d*gr;dy+=ey/d*gr}}
 else if(tag==='bs'){if(A.cen)dy+=-0.13*A.cen*(0.22+0.78*cl((y+0.95)/0.85));
  if(A.upw)dx+=-0.06*A.upw*G2(x-0.16,y+0.14,0.006,0.012);
  if(A.ton){const g=G2(0,y+0.86,1,0.014);dx+=-(x-0.09)*0.4*A.ton*g-0.025*A.ton*g}}
 else if(tag==='cb'){if(A.cen)dy+=-0.03*A.cen-0.05*A.cen*G2(x-0.2,y+0.71,0.01,0.012);
  if(A.ton){const g=G2(x-0.2,y+0.71,0.012,0.014);dy+=-0.2*A.ton*g;dx+=-0.025*A.ton*g;dy+=-0.03*A.ton}
  if(A.upw){const g=G2(x-0.3,y+0.02,0.03,0.03);dy+=0.15*A.upw*g;dx+=-0.1*A.upw*g}
  const M2=A.mass;if(M2&&M2.k==='cbl'){const c=[0.5,-0.42],R=M2.r*(1+0.4*(M2.e||0));const ex=x-c[0],ey=y-c[1];const d=Math.hypot(ex,ey)||1e-3;const gr=(Math.sqrt(d*d+R*R)-d)*Math.exp(-Math.max(0,d-R)/0.2);dx+=ex/d*gr;dy+=ey/d*gr}}
 return[x+dx,y+dy]}
/* ---------- looks ---------- */
const LOOK={
 anat:{bg:'#0b0f14',scalp:'#6b4a52',bone:'#c9bba3',boneE:'#8f826d',csf:'#1d3f63',vent:'#3f8fd0',gm:'#c96a88',wm:'#e2a5b8',deep:'#b4577a',bs:'#9b70b8',cb:'#c47896',cbl:'#9c5574',to:'#d0809f',dura:'#2ee0cf',duraW:0.02,blood:'#7d141c',bloodE:'#d2333a',edema:'rgba(236,196,212,.72)',cn:'#ffd23f',art:'#ff5a5a',tx:'#eef3f8',dim:'#a9b7c6',sulc:'#2a4f78'},
 ct:{bg:'#000',scalp:'#4a4a4a',bone:'#f0f0f0',boneE:'#bbb',csf:'#151515',vent:'#161616',gm:'#8e8e8e',wm:'#727272',deep:'#868686',bs:'#7c7c7c',cb:'#878787',cbl:'#6f6f6f',to:'#8a8a8a',dura:'#b5b5b5',duraW:0.011,blood:'#e6e6e6',bloodE:'#fff',edema:'rgba(70,70,70,.85)',cn:null,art:null,tx:'#eef3f8',dim:'#a9b7c6',sulc:'#1a1a1a'},
 t2:{bg:'#000',scalp:'#b9b9b9',bone:'#1c1c1c',boneE:'#333',csf:'#e8e8e8',vent:'#efefef',gm:'#8d8d8d',wm:'#5a5a5a',deep:'#707070',bs:'#666',cb:'#8a8a8a',cbl:'#555',to:'#8e8e8e',dura:'#141414',duraW:0.012,blood:'#2a2a2a',bloodE:'#444',edema:'rgba(214,214,214,.8)',cn:null,art:null,tx:'#eef3f8',dim:'#a9b7c6',sulc:'#d8d8d8'}};
/* ---------- build warped scene ---------- */
function build(plane,A){const W={},wf=plane==='cor'?wCor:wSag,s=A.side||1,ed=A.ede||0,hy=A.hyd||0;
 const put=(id,P,tag)=>{W[id]=P.map(p=>wf(p,tag,A))};
 if(plane==='cor'){const B=COR;
  W.skull=B.skull;W.scalp=B.scalp.map(p=>wCor(p,'scalp',A));W.cav=B.cav;
  put('cere',B.cere,'sup');const lvL=B.lvR.map(p=>[-p[0],p[1]]);const ip=s>0?'lvL_':'lvR_';
  const vs=(1-0.55*ed)*(1+0.6*hy);const lvI=s>0?B.lvR:lvL,lvC=s>0?lvL:B.lvR;
  put('lvI',scl(lvI,vs*(1-0.45*A.sub),vs*(1-0.35*A.sub)),'sup');put('lvC',scl(lvC,vs*(1+0.3*A.sub),vs*(1+0.25*A.sub)),'sup');
  put('thV',scl(B.thV,(1-0.6*ed)*(1+1.4*hy),1+0.3*hy),'sup');put('cc',B.cc,'sup');put('sept',B.sept,'sup');
  put('cgI',s>0?B.cgR:B.cgR.map(p=>[-p[0],p[1]]),'sup');put('cgC',s>0?B.cgR.map(p=>[-p[0],p[1]]):B.cgR,'sup');
  put('puR',B.puR,'sup');put('puL',B.puR.map(p=>[-p[0],p[1]]),'sup');put('syR',B.syR,'sup');put('syL',B.syR.map(p=>[-p[0],p[1]]),'sup');put('thR',B.thR,'sup');put('thL',B.thR.map(p=>[-p[0],p[1]]),'sup');
  put('thI',scl(s>0?B.thR2:B.thR2.map(p=>[-p[0],p[1]]),(1-0.5*ed)*(1+0.8*hy)*(1-0.4*A.unc),(1-0.5*ed)*(1+0.8*hy)),'sup');put('thC',scl(s>0?B.thR2.map(p=>[-p[0],p[1]]):B.thR2,(1-0.5*ed)*(1+0.8*hy)*(1+0.5*A.unc),(1-0.5*ed)*(1+0.8*hy)*(1+0.4*A.unc)),'sup');
  put('unI',s>0?B.unR:B.unR.map(p=>[-p[0],p[1]]),'sup');put('unC',s>0?B.unR.map(p=>[-p[0],p[1]]):B.unR,'sup');
  put('mid',B.mid,'bs');put('pons',B.pons,'bs');put('med',B.med,'bs');
  put('cbR',B.cbR,'cb');put('cbL',B.cbR.map(p=>[-p[0],p[1]]),'cb');put('toR',B.toR,'cb');put('toL',B.toR.map(p=>[-p[0],p[1]]),'cb');
  W.falx=B.falx;W.tentR=B.tentR;W.tentL=B.tentR.map(p=>[-p[0],p[1]]);W.fm=B.fm;
  const cI=[s*B.cn3R[0],B.cn3R[1]],cC=[-s*B.cn3R[0],B.cn3R[1]];W.cn3I=[wCor(cI,'cn',A)];W.cn3C=[wCor(cC,'cn',A)];
  W.pcaI=[wCor([s*B.pcaR[0],B.pcaR[1]],'cn',A)];W.pcaC=[wCor([-s*B.pcaR[0],B.pcaR[1]],'cn',A)];
  W.acaI=[wCor([s*B.acaR[0],B.acaR[1]],'sup',A)];W.acaC=[wCor([-s*B.acaR[0],B.acaR[1]],'sup',A)]}
 else{const B=SAG;W.skull=B.skull;W.scalp=B.scalp;W.cav=B.cav;
  put('cere',B.cere,'sup');const vs=(1-0.55*ed)*(1+0.55*hy);put('lv',scl(B.lv,1+0.12*hy,vs),'sup');put('cc',B.cc,'sup');put('fx',B.fx,'sup');
  put('th',B.th,'sup');put('thV',scl(B.thV,(1-0.4*ed)*(1+0.5*hy),(1-0.4*ed)*(1+0.4*hy)),'sup');put('mam',B.mam,'sup');put('chi',B.chi,'sup');
  W.pit=B.pit;W.stalk=[wSag(B.stalk[0],'sup',A),B.stalk[1]];
  put('mid',B.mid,'bs');put('tec',B.tec,'bs');put('pin',B.pin,'sup');put('aq',B.aq,'bs');put('pons',B.pons,'bs');put('med',B.med,'bs');
  put('v4',scl(B.v4,1-0.5*Math.max(A.upw,0.6*A.ton,A.mass&&A.mass.k==='cbl'?0.5*(A.mass.r/0.14):0),1-0.45*Math.max(A.upw,0.5*A.ton)),'bs');
  put('cb',B.cb,'cb');put('to',B.to,'cb');put('bas',B.bas,'fix');
  W.fxe=B.fxe;W.tent=B.tent;W.notch=B.notch;W.fm=B.fm}
 W.A=A;W.plane=plane;return W}
/* ---------- drawing ---------- */
function drawScene(cv,A,opt){const ctx=cv.getContext('2d');const dpr=window.devicePixelRatio||1;const Wc=cv.clientWidth,Hc=cv.clientHeight;if(!Wc||!Hc)return;
 if(cv.width!==Math.round(Wc*dpr)||cv.height!==Math.round(Hc*dpr)){cv.width=Math.round(Wc*dpr);cv.height=Math.round(Hc*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);const L=LOOK[opt.look]||LOOK.anat;const plane=opt.plane;
 const mg=opt.lab?cl(Wc*0.2,62,128):10;const sc=Math.min((Wc-2*mg)/1.98,(Hc-30)/2.36);const cx=Wc/2,cy=22+1.0*sc;
 const X=x=>cx+x*sc,Y=y=>cy-y*sc;
 const path=(P,closed,k)=>{const Q=crs(P,closed,k);ctx.beginPath();Q.forEach((p,i)=>i?ctx.lineTo(X(p[0]),Y(p[1])):ctx.moveTo(X(p[0]),Y(p[1])));if(closed)ctx.closePath();return Q};
 const fill=(P,c,st,lw)=>{if(!P)return;path(P,true);if(c){ctx.fillStyle=c;ctx.fill()}if(st){ctx.strokeStyle=st;ctx.lineWidth=lw||1;ctx.stroke()}};
 const line=(P,c,w,dash,k)=>{if(!P)return;path(P,false,k||6);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(dash||[]);ctx.lineCap='round';ctx.stroke();ctx.setLineDash([])};
 const poly=(P,closed)=>{ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(X(p[0]),Y(p[1])):ctx.moveTo(X(p[0]),Y(p[1])));if(closed)ctx.closePath()};
 const W=build(plane,A),W0=opt.ghost?build(plane,opt.ghost):null;const s=A.side||1,M=A.mass;
 ctx.fillStyle=L.bg;ctx.fillRect(0,0,Wc,Hc);
 /* scalp and skull */
 const dhc=plane==='cor'&&M&&(M.k==='dhc'||M.dhc);const inDef=p=>dhc&&p[0]*s>0.45&&p[1]>-0.02&&p[1]<0.7;
 poly(W.scalp,false);ctx.strokeStyle=L.scalp;ctx.lineWidth=0.055*sc;ctx.lineJoin='round';ctx.lineCap='butt';ctx.stroke();
 if(dhc){const sk=W.skull;let seg=[];const segs=[];for(const p of sk){if(inDef(p)){if(seg.length)segs.push(seg);seg=[]}else seg.push(p)}if(seg.length)segs.push(seg);for(const g of segs){poly(g,false);ctx.strokeStyle=L.bone;ctx.lineWidth=0.085*sc;ctx.stroke()}}
 else{poly(W.skull,false);ctx.strokeStyle=L.bone;ctx.lineWidth=0.085*sc;ctx.stroke()}
 if(plane==='sag'){fill(ell(-0.07,-1.08,0.07,0.2),L.bone);fill(ell(0.3,-1.0,0.06,0.035),L.bone)}else{fill([[0.13,-1.1],[0.3,-1.1],[0.32,-1.22],[0.14,-1.24]],L.bone);fill([[-0.13,-1.1],[-0.3,-1.1],[-0.32,-1.22],[-0.14,-1.24]],L.bone)}
 poly(W.cav,true);ctx.fillStyle=L.csf;ctx.fill();
 const cere=W.cere;
 /* cerebrum: white matter fill, grey matter band, sulci */
 const effI=plane==='cor'?cl(Math.max(A.ede,A.sub*0.9,A.unc*0.6)):cl(A.ede),effC=cl(A.ede+(plane==='cor'?0.25*A.sub:0));
 const cQ=path(cere,true,8);ctx.fillStyle=L.wm;ctx.fill();ctx.save();ctx.clip();ctx.strokeStyle=L.gm;ctx.lineWidth=0.11*sc;ctx.stroke();
 const cc0=plane==='cor'?[0,0.2]:[0.0,0.2];
 for(let i=0;i<cQ.length;i+=4){const p=cQ[i];if(plane==='cor'){if(Math.abs(p[0])<0.05||p[1]<-0.12)continue}else{if(p[1]<-0.12&&p[0]>-0.6)continue;if(p[1]<0.08&&p[0]>0.15)continue}
  const eff=plane==='cor'?(p[0]*s>0?effI:effC):effI;const a=1-eff;if(a<0.05)continue;const vx=cc0[0]-p[0],vy=cc0[1]-p[1],d=Math.hypot(vx,vy)||1;const Ls=0.075*(i%8?0.8:1.15);
  ctx.beginPath();ctx.moveTo(X(p[0]),Y(p[1]));ctx.lineTo(X(p[0]+vx/d*Ls),Y(p[1]+vy/d*Ls));ctx.strokeStyle=L.sulc;ctx.globalAlpha=a;ctx.lineWidth=Math.max(1,0.014*sc);ctx.stroke();ctx.globalAlpha=1}
 ctx.restore();
 if(plane==='cor'){/* interhemispheric fissure CSF line */line([[0,0.86],[0,0.3]].map(p=>wCor(p,'sup',A)),L.csf,Math.max(1.5,0.02*sc))}
 /* deep structures */
 if(plane==='cor'){fill(W.puR,L.deep);fill(W.puL,L.deep);const eI=effI,eC=effC;for(const[k,e]of[['syR',s>0?eC:eI],['syL',s>0?eI:eC]]){line(W[k],L.gm,0.05*sc);ctx.globalAlpha=1-0.85*e;line(W[k],L.sulc,Math.max(1.5,0.016*sc));ctx.globalAlpha=1}fill(W.thR,L.deep);fill(W.thL,L.deep);
  line(W.cc,L.wm,0.05*sc);line(W.cc,'rgba(0,0,0,.18)',1);fill(W.cgI,L.gm,'rgba(0,0,0,.25)',1);fill(W.cgC,L.gm,'rgba(0,0,0,.25)',1);
  fill(W.lvI,L.vent);fill(W.lvC,L.vent);line(W.sept,L.wm,Math.max(1.5,0.012*sc));fill(W.thV,L.vent);fill(W.thI,L.vent);fill(W.thC,L.vent);
  fill(W.unI,L.gm,opt.key.has('unI')?'#ffb020':'rgba(0,0,0,.3)',opt.key.has('unI')?2:1);fill(W.unC,L.gm,'rgba(0,0,0,.3)',1);
  const cbF=(P)=>{path(P,true);ctx.fillStyle=L.cb;ctx.fill();ctx.save();ctx.clip();const c=cen(P);let y0=9,y1=-9;for(const p of P){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}ctx.strokeStyle=L.cbl;ctx.lineWidth=Math.max(1,0.012*sc);for(let y=y0+0.035;y<y1;y+=0.05){ctx.beginPath();for(let i=0;i<=20;i++){const x=c[0]-0.5+i*0.05;const yy=y+0.06*Math.cos((x-c[0])*3.2)-0.04;i?ctx.lineTo(X(x),Y(yy)):ctx.moveTo(X(x),Y(yy))}ctx.stroke()}ctx.restore()};
  cbF(W.cbR);cbF(W.cbL);fill(W.toR,L.to,opt.key.has('to')?'#ffb020':'rgba(0,0,0,.3)',opt.key.has('to')?2:1);fill(W.toL,L.to,opt.key.has('to')?'#ffb020':'rgba(0,0,0,.3)',opt.key.has('to')?2:1);
  fill(W.med,L.bs,'rgba(0,0,0,.3)',1);fill(W.pons,L.bs,'rgba(0,0,0,.3)',1);fill(W.mid,L.bs,opt.key.has('mid')?'#ffb020':'rgba(0,0,0,.3)',opt.key.has('mid')?2:1)}
 else{fill(W.th,L.deep);line(W.cc,L.wm,0.05*sc);line(W.cc,'rgba(0,0,0,.2)',1);fill(W.lv,L.vent);line(W.fx,L.wm,Math.max(1.5,0.022*sc));fill(W.thV,L.vent);fill(W.chi,L.wm);fill(W.mam,L.deep,opt.key.has('mam')?'#ffb020':null,2);
  line(W.stalk,L.deep,Math.max(1.5,0.02*sc),null,1);fill(W.pit,L.deep,'rgba(0,0,0,.3)',1);
  const Q=path(W.cb,true);ctx.fillStyle=L.cb;ctx.fill();ctx.save();ctx.clip();const fc=[0.24,-0.42];for(let i=0;i<Q.length;i+=3){const p=Q[i];ctx.beginPath();ctx.moveTo(X(fc[0]),Y(fc[1]));ctx.lineTo(X(fc[0]+(p[0]-fc[0])*0.82),Y(fc[1]+(p[1]-fc[1])*0.82));ctx.strokeStyle=L.cbl;ctx.lineWidth=Math.max(1,0.016*sc);ctx.stroke()}ctx.restore();
  fill(W.to,L.to,opt.key.has('to')?'#ffb020':'rgba(0,0,0,.3)',opt.key.has('to')?2.5:1);
  fill(W.med,L.bs,'rgba(0,0,0,.3)',1);fill(W.pons,L.bs,'rgba(0,0,0,.3)',1);fill(W.mid,L.bs,opt.key.has('mid')?'#ffb020':'rgba(0,0,0,.3)',opt.key.has('mid')?2:1);
  line(W.tec,L.bs,0.03*sc);line(W.tec,opt.key.has('tec')?'#ffb020':'rgba(0,0,0,.25)',opt.key.has('tec')?2:1);fill(W.pin,L.deep);
  fill(W.v4,L.vent);line(W.aq,L.vent,Math.max(1.5,0.018*sc*(1-0.7*A.upw)),null,4);
  if(L.art){line(W.bas,L.art,Math.max(2,0.022*sc));const bq=crs(W.bas,false,4);for(let i=2;i<bq.length-1;i+=2){const p=bq[i];const st=A.cen*0.06;ctx.beginPath();ctx.moveTo(X(p[0]),Y(p[1]));ctx.lineTo(X(p[0]+0.07),Y(p[1]-0.01-st));ctx.strokeStyle=L.art;ctx.lineWidth=1.2;ctx.stroke()}}
  if(A.duret>0.02){ctx.globalAlpha=cl(A.duret*1.4);for(const q of[[-0.06,-0.31],[-0.02,-0.36],[-0.08,-0.4],[0.0,-0.25]]){const p=wSag(q,'bs',A);fill(ell(p[0],p[1],0.018,0.014,8),L.blood)}ctx.globalAlpha=1}}
 /* mass */
 if(M){if(plane==='cor'&&(M.k==='sdh'||M.k==='edh')){const sk=crs(COR.cav.slice(0,COR.cav.length-4),false,1).filter(p=>p[0]*s>0.18&&p[1]>-0.34&&p[1]<0.84);
   const out=sk,inn=sk.slice().reverse().map(p=>{const t=latT(A,p[1]);const vx=-p[0],vy=0.1-p[1],d=Math.hypot(vx,vy)||1;return[p[0]+vx/d*t,p[1]+vy/d*t]});
   poly(out.concat(inn),true);ctx.fillStyle=L.blood;ctx.fill();ctx.strokeStyle=L.bloodE;ctx.lineWidth=1.2;ctx.stroke()}
  if(M.k==='ich'){if(plane==='cor'){const c=[s*M.x,M.y];if(M.e)fill(ell(c[0],c[1],M.r*(1+0.4*M.e),M.r*(1+0.4*M.e)*0.95,20),L.edema);fill(ell(c[0],c[1],M.r,M.r*0.9,20),L.blood,L.bloodE,1.2)}
   else if(M.x<0.25||M.pons){const c=M.pons?[-0.05,-0.4]:[M.z||0,M.y];if(M.e)fill(ell(c[0],c[1],M.r*(1+0.4*M.e),M.r*(1+0.4*M.e),20),L.edema);fill(ell(c[0],c[1],M.r,M.r*0.9,20),L.blood,L.bloodE,1.2)}}
  if(M.k==='cbl'){const c=plane==='cor'?[s*0.37,-0.6]:[0.5,-0.42];if(M.e)fill(ell(c[0],c[1],M.r*(1+0.4*M.e),M.r*(1+0.4*M.e)*0.92,20),L.edema);fill(ell(c[0],c[1],M.r,M.r*0.88,20),L.blood,L.bloodE,1.2)}}
 /* nerves and arteries (anatomy look only) */
 if(plane==='cor'&&L.cn){const dot=(P,c,r,sq)=>{const p=P[0];fill(ell(p[0],p[1],r,r*(sq||1),10),c,'rgba(0,0,0,.6)',1)};
  dot(W.pcaI,L.art,0.017);dot(W.pcaC,L.art,0.017);dot(W.acaI,L.art,0.013);dot(W.acaC,L.art,0.013);dot(W.cn3I,L.cn,0.02,1-0.65*A.unc);dot(W.cn3C,L.cn,0.02)}
 /* dura: falx and tentorium, high contrast */
 const dw=Math.max(2,L.duraW*sc);
 if(plane==='cor'){line(W.falx,L.dura,dw,null,1);line(W.tentR,L.dura,dw);line(W.tentL,L.dura,dw);
  line(W.fm,'#ffd166',Math.max(1.5,0.01*sc),[5,4],1)}
 else{poly(crs(SAG.skull.slice(36,80),false,1).concat(crs(W.fxe,false,6).reverse()),true);ctx.fillStyle=L.dura;ctx.globalAlpha=0.035;ctx.fill();ctx.globalAlpha=1;
  line(W.fxe,L.dura,Math.max(1.5,dw*0.7),[6,4]);line(W.tent,L.dura,dw);line(W.notch,L.dura,Math.max(1.5,dw*0.6),[4,4]);line(W.fm,'#ffd166',Math.max(1.5,0.01*sc),[5,4],1)}
 /* ghost of the normal position */
 if(W0&&opt.ghostIds){ctx.setLineDash([4,3]);ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1.4;for(const id of opt.ghostIds){if(!W0[id])continue;path(W0[id],true);ctx.stroke()}ctx.setLineDash([])}
 /* measurements */
 const mm=v=>Math.round(v*79);let meas='';
 if(plane==='cor'&&A.sub>0.03){const sp=W.sept[1],sh=Math.abs(sp[0]);if(sh>0.008){ctx.strokeStyle='#ffd166';ctx.lineWidth=1.5;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(X(0),Y(0.36));ctx.lineTo(X(0),Y(0.02));ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.moveTo(X(0),Y(0.06));ctx.lineTo(X(sp[0]),Y(0.06));ctx.stroke();meas='Midline shift about '+mm(sh)+' mm'}}
 if(plane==='sag'){let lo=9,lx=0.2;for(const p of crs(W.to,true,4))if(p[1]<lo){lo=p[1];lx=p[0]}const fy=-0.85-0.04*cl(lx/0.245);const d=fy-lo;if(A.ton>0.05&&d>0.005)meas=(meas?meas+' · ':'')+'Tonsils '+mm(d)+' mm below the foramen magnum line (more than 3 to 5 mm is abnormal)'}
 opt.out.meas=meas;
 /* herniation arrows */
 const arrows=[];const at=(k,v)=>{if(v>0.04)arrows.push([k,v])};
 if(plane==='cor'){at('sub',A.sub);at('unc',A.unc);at('cen',A.cen);at('upw',A.upw);at('ton',A.ton);at('ext',A.ext)}else{at('cen',A.cen);at('upw',A.upw);at('ton',A.ton)}
 const AR={cor:{sub:[[s*0.24,0.34],[-s*0.12,0.31],[s*0.06,0.36]],unc:[[s*0.4,-0.08],[s*0.13,-0.3],[s*0.25,-0.3]],cen:[[0,0.2],[0,-0.38],null],upw:[[0.3,-0.55],[0.13,-0.24],[0.28,-0.32]],ton:[[0.2,-0.7],[0.06,-1.08],[0.18,-0.95]],ext:[[s*0.62,0.33],[s*1.02,0.33],null]},
  sag:{cen:[[-0.03,0.2],[-0.03,-0.36],null],upw:[[0.44,-0.22],[0.2,0.1],[0.36,0.04]],ton:[[0.3,-0.62],[0.19,-1.02],[0.3,-0.9]]}}[plane];
 for(const[k,v]of arrows){const a=AR[k];if(!a||!(opt.arrows))continue;const al=ss(v*1.6);drawArrow(ctx,X,Y,a[0],a[1],a[2],sc,al,opt.key.has('ar_'+k)||opt.type==='live');
  if(plane==='cor'&&k==='ton')drawArrow(ctx,X,Y,[-0.2,-0.7],[-0.06,-1.08],[-0.18,-0.95],sc,al,true)}
 /* labels */
 if(opt.lab)drawLabels(ctx,W,plane,A,opt,X,Y,sc,mg,Wc,Hc,L);
 /* orientation */
 ctx.font='600 11px system-ui,sans-serif';ctx.fillStyle='#8fa3b6';ctx.textBaseline='top';ctx.textAlign='left';
 if(plane==='cor'){ctx.fillText('R',6,6);ctx.textAlign='right';ctx.fillText('L',Wc-6,6)}else{ctx.fillText('Front',6,6);ctx.textAlign='right';ctx.fillText('Back',Wc-6,6)}
 ctx.textAlign='center';ctx.fillStyle='#c7d3df';ctx.font='700 12px system-ui,sans-serif';ctx.fillText(opt.title||'',Wc/2,5)}
function drawArrow(ctx,X,Y,a,b,c,sc,al,key){const P=c?crs([a,c,b],false,10):[a,b];const n=P.length;const e=P[n-1],f=P[n-2]||a;const ang=Math.atan2(-(e[1]-f[1]),e[0]-f[0]);
 const hl=Math.max(10,0.07*sc),w=Math.max(3.5,0.024*sc);const bx=X(e[0])-Math.cos(ang)*hl*0.7,by=Y(e[1])-Math.sin(ang)*hl*0.7;
 ctx.save();ctx.globalAlpha=al;ctx.lineCap='round';ctx.lineJoin='round';
 for(const[col,lw]of[['#0b0f14',w+4],[key?'#ffb020':'#ffcf70',w]]){ctx.beginPath();P.slice(0,-1).forEach((p,i)=>i?ctx.lineTo(X(p[0]),Y(p[1])):ctx.moveTo(X(p[0]),Y(p[1])));ctx.lineTo(bx,by);ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.stroke()}
 ctx.beginPath();ctx.moveTo(X(e[0]),Y(e[1]));ctx.lineTo(X(e[0])-Math.cos(ang-0.45)*hl,Y(e[1])-Math.sin(ang-0.45)*hl);ctx.lineTo(X(e[0])-Math.cos(ang+0.45)*hl,Y(e[1])-Math.sin(ang+0.45)*hl);ctx.closePath();
 ctx.fillStyle=key?'#ffb020':'#ffcf70';ctx.strokeStyle='#0b0f14';ctx.lineWidth=2;ctx.stroke();ctx.fill();ctx.restore()}
/* label sets: [id, text, short, anchor(W)->[x,y], types] */
const C0=P=>cen(P),PT=(P,i)=>P[i];
const LBL={cor:[
 ['falx','Falx cerebri','Falx',W=>[0,0.62],'*'],['tent','Tentorium','Tentorium',W=>W.A.side>0?PT(W.tentL,1):PT(W.tentR,1),'*'],
 ['cing','Cingulate gyrus','Cingulate',W=>C0(W.cgI),'sub live'],['cc','Corpus callosum','Callosum',W=>PT(W.cc,1),'sub'],
 ['aca','ACA (pericallosal)','ACA',W=>W.acaI[0],'sub'],
 ['lvI','Lateral ventricle (squeezed)','Lat. ventricle',W=>C0(W.lvI),'sub unc live'],['lvC','Opposite ventricle (trapped)','Opp. ventricle',W=>C0(W.lvC),'sub'],
 ['lv','Lateral ventricles','Ventricles',W=>C0(W.lvC),'cen upw ton ext'],['thV','Third ventricle','3rd ventricle',W=>C0(W.thV),'cen upw'],
 ['th','Thalamus','Thalamus',W=>C0(W.thR),'cen'],['thI','Temporal horn','Temporal horn',W=>C0(W.thC),'unc'],
 ['un','Uncus (medial temporal lobe)','Uncus',W=>C0(W.unI),'unc live'],['cn3','CN III (oculomotor)','CN III',W=>W.cn3I[0],'unc'],['pca','PCA','PCA',W=>W.pcaI[0],'unc'],
 ['ker','Opposite peduncle: Kernohan notch','Kernohan notch',W=>{const m=W.mid;return[-W.A.side*0.09,-0.2]},'unc'],
 ['mid','Midbrain','Midbrain',W=>C0(W.mid),'*'],['pons','Pons','Pons',W=>C0(W.pons),'cen upw ton live'],['med','Medulla','Medulla',W=>PT(W.med,2),'ton cen live'],
 ['cb','Cerebellum','Cerebellum',W=>C0(W.cbR),'upw ton live cen'],['to','Tonsil','Tonsil',W=>C0(W.toL),'ton cen live'],
 ['fm','Foramen magnum','F. magnum',W=>[0.11,-1.02],'ton cen upw live'],
 ['mass','Mass','Mass',W=>massAnchor(W),'*'],['bone','Bone flap removed','Flap removed',W=>[W.A.side*0.9,0.35],'ext'],['scalp','Scalp','Scalp',W=>[W.A.side*0.98,-0.1],'ext']],
 sag:[['fxe','Falx (lower free edge)','Falx edge',W=>PT(W.fxe,2),'*'],['tent','Tentorium','Tentorium',W=>PT(W.tent,1),'*'],['notch','Tentorial notch (edge, off midline)','Tentorial notch',W=>PT(W.notch,2),'cen upw live'],
 ['cc','Corpus callosum','Callosum',W=>PT(W.cc,3),'*'],['lv','Lateral ventricle','Lat. ventricle',W=>C0(W.lv),'*'],['th','Thalamus','Thalamus',W=>C0(W.th),'none'],
 ['thV','Third ventricle','3rd ventricle',W=>PT(W.thV,0),'cen upw'],['mam','Mammillary body','Mammillary',W=>C0(W.mam),'cen'],['stalk','Pituitary stalk (stretched)','Pit. stalk',W=>W.stalk[1],'cen'],
 ['mid','Midbrain','Midbrain',W=>C0(W.mid),'*'],['tec','Tectum (colliculi)','Tectum',W=>PT(W.tec,2),'upw'],['aq','Aqueduct','Aqueduct',W=>PT(W.aq,1),'upw'],
 ['pons','Pons','Pons',W=>C0(W.pons),'*'],['duret','Duret hemorrhages','Duret bleeds',W=>wSag([-0.04,-0.33],'bs',W.A),'cen'],['bas','Basilar artery','Basilar',W=>PT(W.bas,1),'cen'],
 ['v4','Fourth ventricle','4th ventricle',W=>C0(W.v4),'upw ton live'],['med','Medulla','Medulla',W=>PT(W.med,6),'ton live'],
 ['cb','Cerebellum (vermis)','Cerebellum',W=>PT(W.cb,3),'*'],['to','Tonsil','Tonsil',W=>C0(W.to),'ton cen live'],['fm','Foramen magnum','F. magnum',W=>[0.12,-0.87],'*'],
 ['clivus','Clivus','Clivus',W=>[-0.12,-0.58],'ton'],['mass','Mass','Mass',W=>massAnchor(W),'*']]};
function massAnchor(W){const A=W.A,M=A.mass,s=A.side||1;if(!M)return null;if(W.plane==='cor'){if(M.k==='sdh'||M.k==='edh')return[s*0.8,0.28];if(M.k==='ich')return[s*M.x,M.y];if(M.k==='cbl')return[s*0.37,-0.6];return null}
 if(M.k==='cbl')return[0.5,-0.42];if(M.k==='ich'&&(M.x<0.25||M.pons))return M.pons?[-0.05,-0.4]:[M.z||0,M.y];return null}
const KEYL={sub:'cing falx lvC aca',unc:'un cn3 tent ker',cen:'mid mam stalk duret notch',upw:'cb tec aq notch',ton:'to fm med',ext:'bone',live:'mass'};
function drawLabels(ctx,W,plane,A,opt,X,Y,sc,mg,Wc,Hc,L){const ty=opt.type;const fs=cl(sc*0.062,10,13.5);ctx.font='600 '+fs+'px system-ui,sans-serif';
 const key=new Set((KEYL[ty]||'').split(' '));const items=[];
 for(const[id,t,sh,f,ts]of LBL[plane]){if(ts!=='*'&&!ts.split(' ').includes(ty))continue;if(id==='mass'&&!massAnchor(W))continue;if(id==='duret'&&A.duret<0.1)continue;if(id==='ker'&&A.unc<0.3)continue;
  if(id==='bone'&&!(A.mass&&(A.mass.k==='dhc'||A.mass.dhc)))continue;if((id==='lvI'||id==='lvC')&&!A.side)continue;
  let p=null;try{p=f(W)}catch(e){}if(!p)continue;const right=plane==='cor'?(p[0]>0.001||(Math.abs(p[0])<=0.001&&id!=='falx'&&id!=='mid')):p[0]>0.12;
  let txt=t;if(ctx.measureText(txt).width>mg-10)txt=sh;let f2=fs;while(ctx.measureText(txt).width>mg-8&&f2>8.5){f2-=0.5;ctx.font='600 '+f2+'px system-ui,sans-serif'}
  items.push({id,txt,p,right,key:key.has(id),fs:f2});ctx.font='600 '+fs+'px system-ui,sans-serif'}
 for(const side of[false,true]){const g=items.filter(i=>i.right===side).sort((a,b)=>b.p[1]-a.p[1]);const gap=fs*1.35;let yPrev=-1e9;
  for(const it of g){let y=Y(it.p[1]);if(y<yPrev+gap)y=yPrev+gap;it.y=y;yPrev=y}
  const over=g.length?g[g.length-1].y-(Hc-8):0;if(over>0){for(const it of g)it.y-=over;for(let i=g.length-2;i>=0;i--)if(g[i].y>g[i+1].y-gap)g[i].y=g[i+1].y-gap}
  for(const it of g){const tx=side?Wc-mg+6:mg-6;const ax=X(it.p[0]),ay=Y(it.p[1]);const lx=side?X(1.0):X(-1.0);
   ctx.strokeStyle=it.key?'#ffb020':'rgba(220,230,240,.75)';ctx.lineWidth=it.key?1.6:1;ctx.beginPath();ctx.moveTo(side?tx-3:tx+3,it.y);ctx.lineTo(lx,it.y);ctx.lineTo(ax,ay);ctx.stroke();
   ctx.beginPath();ctx.arc(ax,ay,it.key?3.2:2.4,0,Math.PI*2);ctx.fillStyle=it.key?'#ffb020':'#e6edf4';ctx.fill();ctx.strokeStyle='#0b0f14';ctx.lineWidth=1;ctx.stroke();
   ctx.font=(it.key?'700 ':'600 ')+it.fs+'px system-ui,sans-serif';ctx.textAlign=side?'left':'right';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='#0b0f14';ctx.strokeText(it.txt,tx,it.y);ctx.fillStyle=it.key?'#ffc24d':L.tx;ctx.fillText(it.txt,tx,it.y)}}}
/* ---------- teaching text ---------- */
const TXT={
 sub:['Subfalcine (cingulate) herniation','The cingulate gyrus on the side of the mass slides under the lower free edge of the falx to the other side. It is the most common herniation.','Often no symptoms at first. The pericallosal ACA can be pinched against the falx: contralateral leg weakness and ACA infarct. The opposite lateral ventricle can be trapped at the foramen of Monro and enlarge.','CT: measure midline shift at the septum pellucidum against a line from the front to the back of the falx. Acute subdural: over 10 mm thick or over 5 mm of shift means evacuation (Brain Trauma Foundation). The near ventricle is squeezed, the far one can dilate.'],
 unc:['Uncal (lateral transtentorial) herniation','The uncus and parahippocampal gyrus of the medial temporal lobe roll over the tentorial edge into the notch, pressing on CN III, the PCA and the midbrain.','First sign: ipsilateral dilated, sluggish pupil (pupil fibers run on the outside of CN III), then ptosis and a down-and-out eye. Contralateral weakness from the near cerebral peduncle; ipsilateral weakness when the far peduncle is pushed into the opposite tentorial edge (Kernohan notch, a false localizing sign). PCA compression gives an occipital infarct. Falling GCS.','CT/MRI: the uncus and medial temporal lobe are pushed into the suprasellar and ambient cisterns against the midbrain, effacing them on that side; the midbrain is pushed across and the opposite temporal horn can dilate.'],
 cen:['Central (downward transtentorial) herniation','Diffuse swelling or a midline / bilateral mass pushes the diencephalon and midbrain straight down through the tentorial notch.','Drowsiness first, small reactive pupils, Cheyne-Stokes breathing. Then mid-position fixed pupils, central hyperventilation, decorticate then decerebrate posturing. A stretched CN VI gives lateral rectus palsy; a stretched pituitary stalk can cause diabetes insipidus. Torn basilar perforators bleed into the midbrain and pons (Duret hemorrhages), usually fatal.','CT/MRI: the perimesencephalic and suprasellar cisterns are effaced (the most common sign), the diencephalon and midbrain descend, the mammillary bodies sit low, the ventral pons flattens against the clivus and the midbrain becomes oblong. With diffuse swelling the ventricles are slit-like and the sulci gone.'],
 upw:['Upward transtentorial herniation','A posterior fossa mass (cerebellar bleed, infarct, tumor) pushes the superior vermis and cerebellum up through the tentorial notch.','The tectum and aqueduct are squeezed: obstructive hydrocephalus and upgaze palsy, falling GCS. The superior cerebellar and posterior cerebral arteries can be pinched (infarcts in their territories). Draining an EVD too fast with a posterior fossa mass can trigger it, so drain slowly and keep the level up.','CT/MRI: the quadrigeminal cistern is flattened, reversed or gone, the vermis rises into the notch, the back of the midbrain is squeezed from both sides (spinning top midbrain on axial), the fourth ventricle is compressed and the lateral and third ventricles enlarge (hydrocephalus).'],
 ton:['Tonsillar herniation','The cerebellar tonsils are forced down through the foramen magnum and crush the medulla.','Neck stiffness or head tilt, then the Cushing triad (hypertension, bradycardia, irregular breathing), sudden apnea and cardiac arrest. Never do a lumbar puncture when there is mass effect: removing CSF from below pulls the tonsils down.','CT/MRI: tonsils pointed (peg shaped) and more than 3 to 5 mm below the foramen magnum line (basion to opisthion, the McRae line), the cisterna magna and the CSF around the medulla effaced, the medulla crowded forward.'],
 ext:['External (transcalvarial) herniation','Swollen brain pushes out through a skull defect: a decompressive craniectomy or an open fracture.','The brain bulges under the scalp. Cortical veins are pinched at the bone edge, causing venous infarcts and contusions along the edge. A tense flap means rising pressure. Later, a sunken flap can cause syndrome of the trephined. Protect the side with a helmet and do not lie the patient on the flap.','CT: brain outside the line of the skull with a mushroom shape, often with hypodense or bleeding cortex where it crosses the bone edge.'],
 live:['This patient now','The same sections drawn from the current case. They update as the time slider moves and after each treatment.','','']};
/* ---------- panel ---------- */
const css=`.h2d{position:absolute;z-index:30;background:#0f151cf5;border:1px solid #2f4a57;border-radius:10px;box-shadow:0 8px 30px #000a;display:flex;flex-direction:column;color:#e6ebf1;font-size:13px;overflow:hidden;min-width:260px;min-height:180px}
.h2d .h2h{display:flex;align-items:center;gap:6px;padding:6px 8px;background:#16202b;cursor:move;touch-action:none;user-select:none;border-bottom:1px solid #263644}
.h2d .h2h b{font-size:14px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.h2d .h2h .gr{width:18px;height:12px;background:repeating-linear-gradient(0deg,#5d7385 0 2px,transparent 2px 4px);border-radius:2px;opacity:.8}
.h2d button{background:#1c2834;color:#dfe7ee;border:1px solid #33475a;border-radius:7px;padding:4px 8px;font:inherit;font-size:12.5px;cursor:pointer;white-space:nowrap}
.h2d button.on{background:#7a3d55;border-color:#d07a98;color:#fff}.h2d button:disabled{opacity:.35;cursor:default}
.h2d .h2b{flex:1;display:flex;flex-direction:column;min-height:0;overflow:auto}
.h2d .h2r{display:flex;flex-wrap:wrap;gap:4px;padding:5px 8px 0;align-items:center}.h2d .h2r .sep{width:1px;height:18px;background:#33475a;margin:0 3px}
.h2d .h2c{flex:1 0 auto;display:flex;gap:4px;padding:6px 8px 0;min-height:max(300px,56%)}.h2d .h2c>div{flex:1 1 0;position:relative;min-width:0;min-height:0;display:flex;flex-direction:column}
.h2d .h2c canvas{flex:1;width:100%;min-height:0;border-radius:6px;display:block;background:#000}.h2d .h2c .cap{font-size:11.5px;color:#9fb0c0;text-align:center;padding:2px 0}
.h2d .h2p{display:flex;gap:8px;align-items:center;padding:5px 8px}.h2d .h2p input{flex:1;accent-color:#d07a98}.h2d .h2p span{font-size:11.5px;color:#9fb0c0;white-space:nowrap}
.h2d .h2m{font-size:12px;color:#ffd166;padding:0 8px;min-height:15px}
.h2d .h2t{padding:2px 10px 10px;line-height:1.42;font-size:12.5px;flex:none;max-height:27%;overflow:auto}.h2d .h2t p{margin:4px 0}.h2d .h2t b{color:#ffc24d}
.h2d .h2g{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#5d7385 50% 58%,transparent 58% 70%,#5d7385 70% 78%,transparent 78%)}
.h2d.min .h2b,.h2d.min .h2g{display:none}.h2d.min{min-height:0;height:auto!important}
.h2open{position:absolute;z-index:4;right:12px;top:64px;background:#7a3d55;color:#fff;border:1px solid #d07a98;border-radius:18px;padding:6px 12px;font-size:13px;cursor:pointer;box-shadow:0 3px 12px #0008}
@media (max-width:700px){.h2d{font-size:12px}.h2d .h2t{font-size:12px}.h2d button{padding:4px 6px;font-size:12px}.h2open{top:auto;bottom:8px;right:8px;font-size:12px}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const stage=$q('.stage');if(!stage)return;
const P=document.createElement('div');P.className='h2d';P.id='h2d';P.style.display='none';
P.innerHTML=`<div class="h2h"><span class="gr" aria-hidden="true"></span><b id="h2ttl">Herniation views</b><button id="h2min" title="Minimize">▁</button><button id="h2x" title="Close" aria-label="Close herniation views">✕</button></div>
<div class="h2b"><div class="h2r" id="h2ty"></div>
<div class="h2r"><button data-pl="cor">Coronal</button><button data-pl="sag">Sagittal</button><span class="sep"></span><button data-lk="anat">Anatomy</button><button data-lk="ct">CT</button><button data-lk="t2">MRI T2</button><span class="sep"></span><button id="h2ba">Before / after</button><button id="h2lb">Labels</button></div>
<div class="h2c"><div><canvas id="h2cA"></canvas><div class="cap" id="h2capA"></div></div><div id="h2wB" style="display:none"><canvas id="h2cB"></canvas><div class="cap" id="h2capB"></div></div></div>
<div class="h2m" id="h2m"></div>
<div class="h2p"><button id="h2pl">❚❚</button><span>Normal</span><input type="range" id="h2sl" min="0" max="1000" value="1000" aria-label="Normal to herniated"><span>Herniated</span></div>
<div class="h2t" id="h2t"></div></div><div class="h2g" id="h2g" aria-hidden="true"></div>`;
stage.appendChild(P);
const ob=document.createElement('button');ob.className='h2open';ob.id='h2open';ob.textContent='🧠 Herniation views';ob.style.display='none';ob.onclick=()=>open(hasSC()?'live':(H.type||'sub'));stage.appendChild(ob);
$q('#h2ty').innerHTML=Object.keys(TYPES).map(k=>`<button data-ty="${k}">${TYPES[k].n}</button>`).join('');
P.querySelectorAll('[data-ty]').forEach(b=>b.onclick=()=>{H.auto=false;setType(b.dataset.ty)});
P.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{H.plane=b.dataset.pl;ui();draw()});
P.querySelectorAll('[data-lk]').forEach(b=>b.onclick=()=>{H.look=b.dataset.lk;ui();draw()});
$q('#h2ba').onclick=()=>{H.ba=!H.ba;ui();draw()};$q('#h2lb').onclick=()=>{H.lab=!H.lab;ui();draw()};
$q('#h2pl').onclick=()=>{H.play=!H.play;if(H.play)H.ph=Math.acos(1-2*H.t)/Math.PI*0.5;ui()};
$q('#h2sl').oninput=e=>{H.play=false;H.t=e.target.value/1000;ui();draw()};
$q('#h2x').onclick=close;$q('#h2min').onclick=()=>{P.classList.toggle('min');if(!P.classList.contains('min'))setTimeout(draw,30)};
/* move and resize (mouse and touch) */
(()=>{const hd=P.querySelector('.h2h');let d=null;hd.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=P.getBoundingClientRect(),sr=stage.getBoundingClientRect();d={x:e.clientX,y:e.clientY,l:r.left-sr.left,t:r.top-sr.top};hd.setPointerCapture(e.pointerId)});
 hd.addEventListener('pointermove',e=>{if(!d)return;const sr=stage.getBoundingClientRect();const l=cl(d.l+e.clientX-d.x,-P.offsetWidth+80,sr.width-80),t=cl(d.t+e.clientY-d.y,-4,sr.height-36);P.style.left=l+'px';P.style.top=t+'px';P.style.right='auto';P.style.bottom='auto'});
 hd.addEventListener('pointerup',()=>d=null);hd.addEventListener('pointercancel',()=>d=null);hd.addEventListener('dblclick',e=>{if(!e.target.closest('button')){place(true);draw()}});
 const g=$q('#h2g');let z=null;g.addEventListener('pointerdown',e=>{z={x:e.clientX,y:e.clientY,w:P.offsetWidth,h:P.offsetHeight};g.setPointerCapture(e.pointerId);e.preventDefault()});
 g.addEventListener('pointermove',e=>{if(!z)return;P.style.width=Math.max(260,z.w+e.clientX-z.x)+'px';P.style.height=Math.max(220,z.h+e.clientY-z.y)+'px';draw()});g.addEventListener('pointerup',()=>z=null);g.addEventListener('pointercancel',()=>z=null)})();
if(window.ResizeObserver)new ResizeObserver(()=>{if(H.on)draw()}).observe(P);
function place(force){if(!force&&P.dataset.placed)return;P.dataset.placed=1;const w=stage.clientWidth,h=stage.clientHeight;
 if(w<700){P.style.left='4px';P.style.right='auto';P.style.top='4px';P.style.width=(w-8)+'px';P.style.height=Math.max(300,h-8)+'px'}
 else{const pw=Math.min(680,Math.max(400,w*0.56));P.style.width=pw+'px';P.style.height=Math.max(420,h-16)+'px';P.style.left=(w-pw-10)+'px';P.style.right='auto';P.style.top='8px'}}
function ui(){const T=TYPES[H.type];P.querySelectorAll('[data-ty]').forEach(b=>{b.classList.toggle('on',b.dataset.ty===H.type);if(b.dataset.ty==='live')b.disabled=!hasSC()});
 if(!T.pl.includes(H.plane))H.plane=T.pl[0];P.querySelectorAll('[data-pl]').forEach(b=>{b.classList.toggle('on',b.dataset.pl===H.plane);b.disabled=!T.pl.includes(b.dataset.pl)});
 P.querySelectorAll('[data-lk]').forEach(b=>b.classList.toggle('on',b.dataset.lk===H.look));$q('#h2ba').classList.toggle('on',H.ba);$q('#h2lb').classList.toggle('on',H.lab);
 const live=H.type==='live';$q('#h2pl').disabled=false;$q('#h2sl').disabled=false;$q('#h2pl').textContent=H.play?'❚❚':'▶';$q('#h2sl').value=Math.round(H.t*1000);
 $q('#h2ttl').textContent=live?'Herniation views: this patient':'Herniation views: '+T.n;
 const x=TXT[H.type];let html=`<p><b>${x[0]}</b></p><p>${x[1]}</p>`+(x[2]?`<p><b>Signs:</b> ${x[2]}</p>`:'')+(x[3]?`<p><b>On imaging:</b> ${x[3]}</p>`:'');
 if(live&&hasSC()&&typeof hernList==='function'&&typeof ME!=='undefined'){const hl=hernList(ME);html+=hl.length?'<p><b>Happening now:</b> '+hl.map(h=>h[0]+' ('+h[1]+')').join('; ')+'.</p><p style="color:#9fb0c0">The picture plays from a normal brain to how this patient looks now, then back. Dashed white outline: where structures sat before. Pause with ❚❚ or drag the slider to study one moment. Tap a type above to see it on its own.</p>':'<p>No herniation yet in this case at this time. Move the time slider forward, or pick a type above to see it on its own.</p>'}
 else html+=(H.look==='ct'?'<p style="color:#9fb0c0">CT: bone and fresh blood are bright, CSF is dark, edema is darker than brain, gray matter slightly brighter than white.</p>':H.look==='t2'?'<p style="color:#9fb0c0">MRI T2: CSF and edema are bright, white matter darker than gray, bone dark. An acute clot (about 1 to 3 days, deoxyhemoglobin) is dark.</p>':'')+`<p style="color:#9fb0c0">Dashed white outline: where the key structure sat before. Gold arrows: the direction it moves. ${H.plane==='cor'?'Coronal images are shown as on a scan: the patient\'s right is on your left.':'Sagittal: the face is on the left.'}</p>`;
 $q('#h2t').innerHTML=html}
const GH={sub:{cor:['cgI','lvI']},unc:{cor:['unI']},cen:{sag:['mid','mam'],cor:['mid']},upw:{sag:['cb'],cor:['cbR','cbL']},ton:{sag:['to'],cor:['toR','toL']},ext:{cor:['cere']}};
function keySet(ty,pl){const k=new Set();if(ty==='unc')k.add('unI');if(ty==='ton'||ty==='cen')k.add('to');if(ty==='cen')k.add('mid'),k.add('mam');if(ty==='upw')k.add('tec');for(const a of['sub','unc','cen','upw','ton','ext'])if(a===ty)k.add('ar_'+a);return k}
function sig(){if(typeof ME==='undefined')return'';return[ME.side,ME.shift,ME.uncal,ME.central,ME.upward,ME.tonsil,ME.effac,ME.hydro,ME.bulge,ME.duret,ME.T,ME.edh,(hasSC()?SC.t:0)].map(v=>(+v||0).toFixed(3)).join(',')}
function liveGhost(pl){const A=liveA(),o=[];for(const k of['sub','unc','cen','upw','ton','ext'])if(A[k]>0.08){const g=(GH[k]||{})[pl];if(g)for(const id of g)if(!o.includes(id))o.push(id)}return o.length?o:null}
function draw(){if(!H.on||P.classList.contains('min'))return;const live=H.type==='live';const pl=H.plane;
 const A1=live?liveAt(H.t):teachA(H.type,H.t);const A0=live?Object.assign(liveA(),{sub:0,unc:0,cen:0,upw:0,ton:0,ext:0,ede:0,hyd:0,duret:0,mass:null}):Object.assign(teachA(H.type,0),{mass:null});
 const key=live?new Set(['ar_x']):keySet(H.type,pl);const out={};const gIds=live?liveGhost(pl):(GH[H.type]||{})[pl];
 const base={plane:pl,look:H.look,lab:H.lab,type:H.type,key,arrows:true,out};
 $q('#h2wB').style.display=H.ba?'flex':'none';const nar=P.clientWidth<560;$q('.h2d .h2c').style.flexDirection=H.ba&&nar&&P.clientHeight>620?'column':'row';
 if(H.ba){drawScene($q('#h2cA'),A0,Object.assign({},base,{title:'Normal',arrows:false,out:{}}));drawScene($q('#h2cB'),A1,Object.assign({},base,{title:live?'Now':'Herniated',ghost:A0,ghostIds:gIds}));$q('#h2capA').textContent='';$q('#h2capB').textContent=''}
 else{drawScene($q('#h2cA'),A1,Object.assign({},base,{title:(pl==='cor'?'Coronal':'Sagittal (midline)')+(H.look==='ct'?' · CT':H.look==='t2'?' · MRI T2':''),ghost:H.t>0.15?A0:null,ghostIds:gIds}));$q('#h2capA').textContent=''}
 $q('#h2m').textContent=out.meas||''}
function setType(ty){if(ty==='live'&&!hasSC())ty='sub';H.type=ty;const T=TYPES[ty];if(!T.pl.includes(H.plane))H.plane=T.pl[0];
 if(ty!=='live'&&T.pl[0]!==H.plane&&!H.userPlane)H.plane=T.pl[0];H.t=0;H.ph=0;H.play=true;ui();draw()}
function open(ty,o){o=o||{};H.on=true;P.style.display='flex';P.classList.remove('min');place();H.auto=!!o.auto;if(o.plane)H.plane=o.plane;H.type=null;setType(ty||'sub');if(o.plane&&TYPES[H.type].pl.includes(o.plane)){H.plane=o.plane;ui();draw()}ob.style.display='none'}
function close(){H.on=false;H.auto=false;P.style.display='none'}
function loop(ts){requestAnimationFrame(loop);if(!H.on||P.classList.contains('min'))return;const dt=Math.min(0.1,(ts-(H.last||ts))/1000);H.last=ts;
 if(H.type==='live'&&ts-(H.lc||0)>250){H.lc=ts;const g=sig();if(g!==H.sig){H.sig=g;ui();if(!H.play)draw()}}
 if(H.play){H.ph=(H.ph+dt/5.5)%1;const p=H.ph;H.t=p<0.12?0:p<0.5?ss((p-0.12)/0.38):p<0.78?1:1-ss((p-0.78)/0.22);$q('#h2sl').value=Math.round(H.t*1000);draw()}}
requestAnimationFrame(loop);
window.HERN2D={open,close,draw,state:H,scene:drawScene,from:liveA,real:()=>LOOK};
/* ---------- hooks: guided tour steps, Explore herniation view, scenario load ---------- */
function pfCase(){return hasSC()&&SC.kind==='ich'&&typeof ICHSITE!=='undefined'&&ICHSITE[SC.site]&&ICHSITE[SC.site][4]===0}
if(typeof tourGo==='function'){const og=tourGo;tourGo=function(i){const r=og.apply(this,arguments);try{const s=TOUR.steps[TOUR.i];const t=s?s.t:'';let ty=null,pl=null;
 if(/Midline shift/.test(t))ty='sub';else if(/Uncal herniation/.test(t))ty='unc';else if(/Central herniation/.test(t))ty='cen';else if(/Tonsillar herniation/.test(t))ty='ton';
 else if(/^Herniation$/.test(t))ty=pfCase()?'upw':'unc';else if(/Edema and mass effect/.test(t)){ty='live';pl=pfCase()?'sag':'cor'}
 if(ty)open(ty,{auto:true,plane:pl});else if(H.auto&&H.on)close()}catch(e){console.error(e)}return r}}
if(typeof XV==='object'&&XV&&typeof XV.hern==='function'){const oh=XV.hern;XV.hern=function(){const r=oh.apply(this,arguments);try{open(hasSC()?'live':'sub',{plane:pfCase()?'sag':'cor'})}catch(e){}return r}}
if(typeof tourClose==='function'){const oc=tourClose;tourClose=function(){const r=oc.apply(this,arguments);if(H.auto&&H.on)close();return r}}
function hernNow(){if(!hasSC()||typeof ME==='undefined')return false;try{if(typeof hernList==='function'&&hernList(ME).length)return true}catch(e){}return ME.uncal>0.12||ME.central>0.12||ME.upward>0.12||ME.tonsil>0.12||(ME.side&&ME.shift>0.3)||ME.bulge>0.15}
function obPlace(){const lg=$q('#legend');if(innerWidth<=700||!lg||!lg.offsetParent){ob.style.top='';ob.style.right='';return}const sr=stage.getBoundingClientRect(),r=lg.getBoundingClientRect();ob.style.top=Math.round(r.bottom-sr.top+8)+'px';ob.style.right=Math.max(8,Math.round(sr.right-r.right))+'px'}
setInterval(()=>{const show=!H.on&&hernNow();ob.style.display=show?'block':'none';if(show)obPlace()},700);
/* the 3D hover card: compact and kept to the side of the pointer, away from what you are looking at */
const tp=$q('#tip');if(tp){tp.style.maxWidth='230px';tp.style.fontSize='12.5px';
 new MutationObserver(()=>{if(tp.style.display!=='block'||tp._mv||tp._k===tp.style.left+tp.style.top+tp.innerHTML.length)return;const st2=tp.parentElement;if(!st2)return;const w=st2.clientWidth,h=st2.clientHeight;let l=parseFloat(tp.style.left)||0,t=parseFloat(tp.style.top)||0;
  const pw=tp.offsetWidth,ph=tp.offsetHeight;const px=l-14,py=t-14;let nl=px>w/2?px-pw-16:px+16;let nt=py>h/2?py-ph-16:py+16;nl=cl(nl,4,Math.max(4,w-pw-4));nt=cl(nt,4,Math.max(4,h-ph-4));
  tp._mv=1;tp.style.left=nl+'px';tp.style.top=nt+'px';tp._k=tp.style.left+tp.style.top+tp.innerHTML.length;setTimeout(()=>tp._mv=0,0)}).observe(tp,{attributes:true,attributeFilter:['style']})}
})();
