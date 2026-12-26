/* ===== ntimg.js: 🖼 Imaging tab of the Neuro ICU tools (nt.js).
   The same lesion drawn as CT, CTA, CT perfusion, DWI, ADC, FLAIR, T1, T2 and SWI, side by side, at 1 h, 3 h, 6 h, 24 h,
   3 days, 7 days, 14 days and 3 months. Two layouts: every sequence at one time, or one sequence across time.
   The slices are real scans with the lesion laid in (brainmr.js; radiological convention: the patient's left is on the image right); the
   drawing below only stands in when the scans cannot load. How a lesion looks at each hour follows rules taken from
   standard neuroradiology: DWI bright within minutes, FLAIR only after about 4.5 h (DWI-FLAIR mismatch), ADC pseudonormal
   around day 7 to 10, CT fogging at 2 to 3 weeks, the five MRI stages of blood, SAH fading on CT. Real images follow. ===== */
(function(){
'use strict';
const NT=window.NT;if(!NT)return;
const E=NT.E,cl=NT.cl,smo=NT.smo,safe=NT.safe;
const TIMES=[[1,'1 h'],[3,'3 h'],[6,'6 h'],[24,'24 h'],[72,'3 days'],[168,'7 days'],[336,'14 days'],[2160,'3 months']];
const MODS={tum:['CT','T1','T2','FLAIR','SWI'],isch:['CT','CTA','CTP','DWI','ADC','FLAIR','SWI'],ich:['CT','CTA','T1','T2','FLAIR','SWI'],sah:['CT','CTA','CTP','FLAIR','SWI'],sdh:['CT','T1','T2','FLAIR','SWI'],edh:['CT','T1','T2','SWI'],norm:['CT','T1','T2','FLAIR'],ws:['CT','CTP','DWI','ADC','FLAIR']};
const MODN={CT:'Non-contrast CT',CTA:'CT angiogram',CTP:'CT perfusion (Tmax)',DWI:'MRI DWI',ADC:'MRI ADC map',FLAIR:'MRI FLAIR',T1:'MRI T1',T2:'MRI T2',SWI:'MRI SWI'};
const EX=[['case','This case'],['L_MCA','Left MCA stroke'],['R_MCA','Right MCA stroke'],['L_MCAsup','Left MCA superior division'],['R_ACA','Right ACA stroke'],['L_PCA','Left PCA stroke'],['L_lac','Left lacunar stroke'],['M_pons','Basilar: pons'],['R_cbl','Right cerebellar stroke'],['ws','Watershed (low flow)'],['ich_L_put','Left putaminal hemorrhage'],['ich_R_thal','Right thalamic hemorrhage'],['ich_L_lobar','Left lobar hemorrhage'],['ich_R_cbl','Right cerebellar hemorrhage'],['sah','Subarachnoid hemorrhage (ACom)'],['sdh_R','Right subdural hematoma'],['edh_R','Right epidural hematoma']];
const ST={marks:true,mode:'seq',t:2,mod:'DWI',ex:'case',reperf:false};
/* ---------- which lesion ---------- */
/* thickness and shift of this case's clot (bleedsize.js); 1 unit is about 9 cm */const ofClot=(S,k)=>S.clot?{th:S.clot.th*(k==='edh'?0.085:0.1),mm:Math.round(S.clot.sh*10)}:{};
function fromCase(){const S=SC;if(!S)return null;if(S.im)return S.im;/* cases7.js says where its blood lies and how far the midline moves */
 if(S.kind==='ischemic'){const oc=S.occl||[];const f=re=>oc.find(id=>re.test(id));let id;
  if((id=f(/ICAt/)))return{ty:'isch',side:id[0],terr:'MCAACA',lvl:'g',big:1,clot:'MCA'};if((id=f(/ICA|M1/)))return{ty:'isch',side:id[0],terr:'MCA',lvl:'g',big:1,clot:'MCA'};
  if((id=f(/M2s/)))return{ty:'isch',side:id[0],terr:'MCAsup',lvl:'g',clot:'M2'};if((id=f(/M2i/)))return{ty:'isch',side:id[0],terr:'MCAinf',lvl:'g',clot:'M2'};
  if((id=f(/A1|A2/)))return{ty:'isch',side:id[0],terr:'ACA',lvl:'g'};if((id=f(/P1|P2/)))return{ty:'isch',side:id[0],terr:'PCA',lvl:'g'};if((id=f(/lsa/)))return{ty:'isch',side:id[0],terr:'lac',lvl:'g'};
  if(f(/BA/))return{ty:'isch',side:'M',terr:'pons',lvl:'p',clot:'BA'};if((id=f(/PICA|SCA|AICA/)))return{ty:'isch',side:id[0],terr:'cbl',lvl:'p'};
  if(!oc.length)return{ty:'ws',side:'B',terr:'ws',lvl:'g'};return null}
 if(S.kind==='watershed')return{ty:'ws',side:'B',terr:'ws',lvl:'g'};
 if(S.kind==='ich'){const s=S.site||'L_put';const sd=s[0]==='L'||s[0]==='R'?s[0]:'M';return{ty:'ich',side:sd,site:s.replace(/^[LR]_/,''),lvl:/cbl|pons/.test(s)?'p':'g',ivh:!!S.ivh||/thal|caud/.test(s)}}
 if(S.kind==='sah')return{ty:'sah',side:'M',lvl:'g'};
 if(S.kind==='hern'&&S.type==='edh')return Object.assign({ty:'edh',side:S.side||'R',lvl:'g'},ofClot(S,'edh'));if(S.kind==='hern'&&S.type!=='diffuse')return Object.assign({ty:'sdh',side:S.side||'R',lvl:'g',chronic:S.type==='csdh'},ofClot(S,'sdh'));
 return null}
function fromEx(k){if(k==='ws')return{ty:'ws',side:'B',terr:'ws',lvl:'g'};if(k==='sah')return{ty:'sah',side:'M',lvl:'g'};
 let m=k.match(/^(sdh|edh)_([LR])$/);if(m)return{ty:m[1],side:m[2],lvl:'g'};m=k.match(/^ich_([LR])_(\w+)$/);if(m)return{ty:'ich',side:m[1],site:m[2],lvl:m[2]==='cbl'?'p':'g',ivh:m[2]==='thal'};
 m=k.match(/^([LRM])_(\w+)$/);if(m){const t=m[2];return{ty:'isch',side:m[1],terr:t,lvl:/pons|cbl/.test(t)?'p':'g',big:t==='MCA'?1:0,clot:t==='MCA'?'MCA':t==='pons'?'BA':t==='MCAsup'?'M2':null}}return null}
function lesion(){if(ST.ex!=='case')return fromEx(ST.ex);return fromCase()||fromEx('L_MCA')}
function caseTimeIdx(){const S=SC;if(!S||ST.ex!=='case')return null;const h=S.t*S.unitMin/60;let best=0;TIMES.forEach(([x],i)=>{if(Math.abs(Math.log((h+0.5)/x))<Math.abs(Math.log((h+0.5)/TIMES[best][0])))best=i});return best}
/* ---------- anatomy ---------- */
const ell=(x,y,cx,cy,a,b)=>((x-cx)/a)**2+((y-cy)/b)**2;
const hsh=(i,j)=>{const h=Math.sin(i*127.1+j*311.7)*43758.5453;return h-Math.floor(h)};
function vn(x,y){const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j;const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return lerp(lerp(hsh(i,j),hsh(i+1,j),u),lerp(hsh(i,j+1),hsh(i+1,j+1),u),v)}
const fbm=(x,y)=>vn(x,y)*0.6+vn(x*2.1+5,y*2.1+3)*0.3+vn(x*4.3+9,y*4.3+1)*0.1;
const lerp=(a,b,t)=>a+(b-a)*t;
function rhOf(x,y){const ax=0.79-0.09*Math.max(0,-y-0.35)-0.03*Math.max(0,y-0.6);return Math.sqrt((x/ax)**2+((y-0.02)/0.93)**2)}
function tissue(x,y,L,ty,h){/* returns [class, rho, deep] */const rh=rhOf(x,y);const rs=Math.sqrt((x/0.89)**2+((y-0.02)/1.03)**2);
 if(rs>1)return['bg',rh];if(rs>0.965)return['scalp',rh];if(rs>0.925)return['bone',rh];if(rh>1)return['csf',rh];
 if(L.lvl==='p')return pfTissue(x,y,rh);
 const ax=Math.abs(x);
 if(ax<0.008&&(y<-0.42||y>0.52))return['csf',rh];/* interhemispheric fissure */
 const d=1-rh;if(d<0.26){const an=Math.atan2(y-0.02,x);const u=an*14/Math.PI+0.5*Math.sin(d*22+an*3)+(vn(an*4+7,d*7)-0.5)*1.6;const k=Math.round(u);const arc=Math.abs(u-k)*0.2*rh;const dep=0.12+0.1*hsh(k,3);
  if(arc<0.0075&&d<dep)return['csf',rh];if(d<0.035||(arc<0.034&&d<dep+0.03))return['gm',rh]}
 if(ax>0.47&&ax<0.66&&Math.abs(y+0.03+0.03*Math.sin(ax*24))<0.018)return['csf',rh];/* Sylvian fissure */
 if(ell(ax,y,0.455,-0.02,0.022,0.19)<1)return['gm',rh,1];/* insula */
 if(ax<0.012&&y>-0.06&&y<0.13)return['csf',rh];/* third ventricle */
 const fh=ell(ax,y,0.085,-0.21,0.07,0.15)<1&&ax>0.011&&ell(ax,y,0.165,-0.2,0.055,0.085)>1;const at=ell(ax-0.02*(y-0.3)*3,y,0.2,0.35,0.045,0.12)<1;
 if(fh||at)return['csf',rh];
 if(ax<0.011&&y>-0.36&&y<-0.06)return['wm',rh];
 if(ell(ax,y,0.165,-0.2,0.055,0.085)<1)return['gm',rh,1];/* caudate head */
 if(ell(ax,y,0.33,-0.02,0.075,0.17)<1&&ax>0.27-0.25*Math.abs(y+0.02))return['gm',rh,1];/* putamen */
 if(ell(ax,y,0.25,-0.01,0.05,0.09)<1)return['gp',rh,1];/* globus pallidus */
 if(ell(ax,y,0.11,0.12,0.085,0.1)<1)return['gm',rh,1];/* thalamus */
 return['wm',rh,ell(ax,y,0.28,0,0.2,0.26)<1?1:0]}
function pfTissue(x,y,rh){const ax=Math.abs(x);if(ell(ax,y,0.5,-0.36,0.24,0.32)<1){const n=fbm(ax*6,y*6);const fr=n*6-Math.floor(n*6);return[Math.abs(fr-0.5)<0.04?'csf':Math.abs(fr-0.5)<0.15||ell(ax,y,0.5,-0.36,0.24,0.32)>0.75?'gm':'wm',rh]}
 if(ell(x,y,0,-0.25,0.035,0.035)<1)return['art',rh];if(ell(x,y,0,-0.2,0.15,0.08)<1&&y<-0.17)return['csf',rh];
 if(ell(x,y,0,-0.03,0.2,0.17)<1)return['wm',rh,1];if(y>0.1&&y<0.22&&ax<0.07-(y-0.1)*0.3)return['csf',rh];
 if(ell(ax,y,0.33,0.4,0.33,0.32)<1||ell(x,y,0,0.42,0.12,0.25)<1)return[Math.sin(Math.hypot(ax-0.33,y-0.4)*70+fbm(x*8,y*8)*4)>0.5?'wm':'gm',rh];
 return['csf',rh]}
/* ---------- lesion masks ---------- */
function terrMask(L,x,y,rh,deep){const sx=L.side==='L'?1:L.side==='R'?-1:0;const xs=x*sx;
 if(L.terr==='ws'){if(rh<0.36)return 0;const a=Math.atan2(y,Math.abs(x))*180/Math.PI;const b=Math.min(Math.abs(a+62),Math.abs(a-58));const cort=rh>0.45?smo(10,3,b):0;const int=smo(0.05,0.02,Math.abs(rh-0.42))*(Math.abs(y)<0.3?1:0);return Math.max(cort,int*0.9)}
 if(L.lvl==='p'){if(L.terr==='pons')return ell(x,y,0,-0.03,0.19,0.16)<1&&Math.abs(x)<0.16?1:0;if(L.terr==='cbl')return ell(xs,y,0.33,0.4,0.31,0.3)<1&&xs>0.04?1:0;return 0}
 if(xs<0)return 0;const a=Math.atan2(y,xs)*180/Math.PI+(fbm(x*6,y*6)-0.5)*14;
 if(L.terr==='lac')return ell(xs,y,0.23,0.07,0.035,0.045)<1?1:0;
 const mca=(lo,hi)=>a>=lo&&a<=hi&&rh>0.4?1:0;
 if(L.terr==='MCA'||L.terr==='MCAACA'){let m=mca(-62,58);if(deep&&ell(xs,y,0.3,-0.04,0.17,0.21)<1)m=1;if(L.terr==='MCAACA'&&a<-62&&rh>0.25&&xs<0.4)m=1;return m}
 if(L.terr==='MCAsup')return mca(-62,0);if(L.terr==='MCAinf')return mca(0,58);
 if(L.terr==='ACA')return a<-62&&rh>0.3&&y<-0.2?1:0;if(L.terr==='PCA')return(a>58&&rh>0.45&&y>0.3)||ell(xs,y,0.12,0.12,0.085,0.1)<1&&y>0.12?1:0;return 0}
/* how far into the territory the infarct has reached: deep and central parts die first */
function coreRank(L,x,y,rh,deep){if(L.terr==='lac'||L.lvl==='p'||L.terr==='ws')return 0;const sx=L.side==='L'?1:-1;const a=Math.atan2(y,x*sx)*180/Math.PI;if(deep)return 0.05;const mid=L.terr==='MCAsup'?-31:L.terr==='MCAinf'?29:L.terr==='ACA'?-80:L.terr==='PCA'?75:-2;return cl(Math.abs(a-mid)/60,0,1)*0.8+0.2*(1-rh)}
const coreF=(h,rp)=>{const g=x=>0.25+0.75*smo(0,10,Math.sqrt(x)*2.6);return rp?g(Math.min(h,2)):g(h)};
function tab(tbl,h){/* tbl: [[hours,value]...] interpolated in log time */const lh=Math.log(h+0.2);for(let i=0;i<tbl.length-1;i++){const[a,va]=tbl[i],[b,vb]=tbl[i+1];if(h<=b){const t=cl((lh-Math.log(a+0.2))/(Math.log(b+0.2)-Math.log(a+0.2)),0,1);return lerp(va,vb,t)}}return tbl[tbl.length-1][1]}
const BASE={CT:{bg:0,scalp:0.2,bone:1,csf:0.13,gm:0.48,wm:0.38,art:0.5,gp:0.44},CTA:{gp:0.42,bg:0,scalp:0.18,bone:1,csf:0.12,gm:0.45,wm:0.36,art:0.95},T1:{gp:0.55,bg:0,scalp:0.82,bone:0.08,csf:0.1,gm:0.45,wm:0.65,art:0.1},T2:{gp:0.42,bg:0,scalp:0.55,bone:0.05,csf:0.95,gm:0.55,wm:0.36,art:0.05},
 FLAIR:{gp:0.42,bg:0,scalp:0.5,bone:0.05,csf:0.07,gm:0.52,wm:0.38,art:0.05},DWI:{gp:0.36,bg:0,scalp:0.12,bone:0.02,csf:0.06,gm:0.4,wm:0.34,art:0.05},ADC:{gp:0.44,bg:0,scalp:0.1,bone:0.02,csf:0.92,gm:0.48,wm:0.42,art:0.3},SWI:{gp:0.4,bg:0,scalp:0.4,bone:0.1,csf:0.62,gm:0.5,wm:0.58,art:0.2},CTP:{gp:1,bg:0,scalp:0,bone:0,csf:0,gm:1,wm:1,art:0}};
/* ---------- pixel value ---------- */
/* cases7.js: which CSF spaces hold blood when the source is not the usual aneurysm */
const S7=()=>typeof SC!=='undefined'&&SC&&SC.x7?SC:null;
function sahAt(k,x,y,rh){return k==='pf'?rh<0.95&&(Math.abs(x)<0.34&&y<0.25):k==='pm'?Math.abs(x)<0.17&&y>-0.32&&y<-0.12:k==='ihf'?Math.abs(x)<0.09&&y<-0.42:k==='cvx'?x<-0.45&&y>-0.42&&y<-0.02&&rh>0.7:true}
function shade(mod,L,x,y,h,rp){const sx=L.side==='L'?1:L.side==='R'?-1:0;
 /* mass effect: shift the middle structures away from a big lesion */
 let shift=0;if(L.ty==='isch'&&L.big&&!rp)shift=0.06*smo(12,72,h)*(1-smo(200,800,h));if(L.ty==='ich')shift=(L.site==='put'||L.site==='lobar'?0.045:0.025)*(1-smo(300,1500,h));if(L.ty==='sdh')shift=L.chronic?0.07:0.07*(1-smo(400,1800,h));if(L.ty==='edh')shift=0.06*(1-smo(200,1500,h));if(L.mm!=null)shift=L.mm/90*(L.ty==='tum'?1:1-smo(400,1800,h));/* 1 unit is about 9 cm */
 const rh0=rhOf(x,y);const xx=x+(sx||0)*shift*Math.max(0,1-rh0*1.05);
 const T=tissue(xx,y,L,L.ty,h);const cls=T[0],rh=T[1],deep=!!T[2];const B=BASE[mod];let v=B[cls]==null?0:B[cls];
 /* extra-axial blood over the convexity */
 if(L.ty==='sdh'&&L.falx){if(cls!=='bone'&&cls!=='scalp'&&cls!=='bg'&&rhOf(x,y)<0.99&&(y<-0.3||y>0.45)&&x*sx>-0.006&&x*sx<0.012+(y>0?0.05:0.028)*Math.sin(cl(y>0?(y-0.45)/0.5:(y+0.95)/0.65,0,1)*Math.PI))return blood(mod,h,cls)}
 else if(L.ty==='sdh'&&L.tent){const xs=x*sx,q=y-(0.8-0.75*xs);if(cls!=='bone'&&cls!=='scalp'&&cls!=='bg'&&rh<1&&xs>0.05&&xs<0.62&&q>-0.02&&q<0.13)v=lerp(blood(mod,h,cls),v,smo(0.0,0.13,q))}
 else if(L.ty==='sdh'||L.ty==='edh'){const rhx=rhOf(x,y);const s1=L.side==='B'?(x<0?-1:1):sx;const side=L.ang==null?x*s1>0.05:x*s1>-0.3;const a=Math.atan2(y,x*s1)*180/Math.PI-(L.ang||0);
  const thick=L.ty==='sdh'?(Math.abs(a)<100?(L.th||0.1)*Math.cos(a*Math.PI/200):0):(a>-50&&a<50?(L.th||0.14)*Math.cos(a*Math.PI/100):0);
  if(side&&thick>0&&rhx<1.0&&rhx>1-thick){return blood(mod,L.ty==='sdh'&&L.chronic&&!(L.aoc&&y>0.12+(fbm(x*9,2)-0.5)*0.05)?h+700:h,cls)}}
 if(mod==='CTP'){/* colour returned as negative code handled by caller */}
 if(L.ty==='isch'||L.ty==='ws'){let m=terrMask(L,xx,y,rh,deep);if(cls==='csf'||cls==='bone'||cls==='scalp'||cls==='bg')m=0;
  if(m>0){const rank=coreRank(L,xx,y,rh,deep);const f=coreF(h,rp);const isCore=L.terr==='lac'||L.ty==='ws'||L.lvl==='p'?1:rank<=f?1:0;const pen=!isCore&&!(rp&&h>2)&&h<36;
   if(mod==='CTP'){return isCore&&h<36?{c:[220,40,40]}:(pen||(isCore&&h<36))?{c:[230,200,40]}:{c:[30,60,140]}}
   if(isCore){const k=m;const gmwm=(B.gm+B.wm)/2;
    switch(mod){case'CT':{const d=tab([[0.5,0],[1,0.02],[3,0.05],[6,0.09],[24,0.15],[72,0.17],[168,0.15],[336,0.04],[1000,0.1],[2160,0.28]],h);v=lerp(v,gmwm,smo(0.5,3,h))-d*k;if(h>=1500)v=lerp(v,B.csf,0.8);break}
     case'CTA':v=lerp(v,(B.gm+B.wm)/2,smo(1,6,h))-tab([[1,0.02],[24,0.14],[336,0.04],[2160,0.25]],h);break;
     case'DWI':v+=tab([[0.3,0.25],[1,0.32],[3,0.42],[24,0.55],[72,0.55],[168,0.42],[336,0.2],[1000,0.02],[2160,-0.3]],h)*k;break;
     case'ADC':v+=tab([[0.3,-0.22],[3,-0.28],[24,-0.32],[72,-0.3],[168,-0.08],[240,0.02],[336,0.15],[2160,0.45]],h)*k;break;
     case'FLAIR':v+=tab([[1,0],[3.5,0.01],[4.5,0.04],[6,0.14],[24,0.34],[72,0.4],[168,0.38],[336,0.3],[2160,0.25]],h)*k;if(h>=1500&&!(rh>0.5&&Math.sin(x*60+y*50)>0.3))v=0.08;break;
     case'T2':v+=tab([[1,0],[6,0.12],[24,0.35],[168,0.4],[2160,0.5]],h)*k;break;
     case'SWI':if(h>=48&&h<1500&&L.big&&Math.sin(x*93)*Math.sin(y*71)>0.93)v=0.05;if(h>=1500&&Math.sin(x*77)*Math.sin(y*61)>0.96)v=0.05;break}}
   else if(pen&&mod==='SWI'&&h<24){/* prominent dark cortical veins over hypoperfused tissue */if(rh>0.75&&Math.abs(Math.sin(Math.atan2(y,x)*22))<0.08)v=0.08}}
  if(mod==='CTP'&&cls!=='bg')return{c:cls==='csf'?[10,10,30]:cls==='bone'||cls==='scalp'?[0,0,0]:[30,60,140]};
  /* the clot itself */
  if(L.clot&&!(rp&&h>2)&&h<72){const cx=(L.side==='L'?1:-1)*0.56,cy=-0.035;const inClot=L.clot==='BA'?ell(x,y,0,-0.25,0.04,0.04)<1:Math.abs(y-cy)<0.016&&x*(L.side==='L'?1:-1)>0.5&&x*(L.side==='L'?1:-1)<0.62;
   if(inClot){if(mod==='CT')v=0.72;if(mod==='SWI')v=0.04;if(mod==='CTA')v=0.12}}}
 else if(mod==='CTP'){return{c:cls==='csf'?[10,10,30]:cls==='bg'||cls==='bone'||cls==='scalp'?[0,0,0]:[30,60,140]}}
 /* vessels on CTA */
 if(mod==='CTA'&&(L.lvl!=='p')&&cls!=='bone'&&cls!=='scalp'&&cls!=='bg'){const ax=Math.abs(x);const sideOcc=L.ty==='isch'&&!(rp&&h>2)&&L.clot&&L.clot!=='BA'?(x*(L.side==='L'?1:-1)>0):false;
  const mcaBr=ax>0.44&&ax<0.62&&Math.abs(y+0.03+Math.sin(ax*30)*0.02)<0.012;const corBr=rh>0.8&&rh<0.88&&Math.abs(Math.sin(Math.atan2(y,x)*9))<0.12;const aca=ax<0.012&&y<-0.45&&y>-0.75;
  if(mcaBr&&!sideOcc)v=0.95;else if(mcaBr&&sideOcc&&ax<0.5)v=0.95;else if(corBr)v=sideOcc&&Math.abs(Math.atan2(y,ax))<1?(h<6?0.55:0.5):0.8;if(aca)v=0.9;
  if(L.ty==='sah'&&!L.sah&&(!S7()||S7().site==='ACom')&&ell(x,y,0,-0.36,0.05,0.045)<1)v=1;
  if(L.ty==='sah'&&mcaBr){const sp=smo(60,120,h)*(1-smo(260,400,h));if(sp>0.2&&Math.abs(y+0.03+Math.sin(ax*30)*0.02)>0.012*(1-sp*0.7))v=0.45}}
 if(mod==='CTA'&&L.lvl==='p'&&cls==='art'&&!(L.clot==='BA'&&!(rp&&h>2)))v=0.98;
 /* hemorrhage */
 if(L.ty==='ich'){const P={put:[0.32,-0.02,0.13],thal:[0.12,0.12,0.09],lobar:[0.5,0.35,0.16],caud:[0.19,-0.2,0.08],temp:[0.55,-0.25,0.12],cbl:[0.33,0.4,0.15],pons:[0,-0.03,0.09],front:[0.27,-0.58,0.17],occ:[0.24,0.7,0.13],midb:[0,-0.07,0.075],medul:[0.02,-0.02,0.05],verm:[0,0.42,0.14],ivh:[0,0,0.001]}[L.site]||[0.32,-0.02,0.13];
  const s=L.side==='L'?1:L.side==='R'?-1:0;const cx=P[0]*(s||1)*(/pons|midb|medul|verm|ivh/.test(L.site)?0:1),cy=P[1];const r=P[2]*(h>1500?0.45:1);const d=Math.sqrt(ell(x,y,cx,cy,r,r*1.12));
  if(d<1){v=blood(mod,h,cls,d,x,y);if(mod==='CTA'&&h<6&&ell(x,y,cx+0.02,cy-0.01,0.018,0.018)<1)v=1}
  else if(d<1.45&&h>6&&h<1500&&cls!=='csf'){const e=smo(6,72,h)*(1-smo(400,1300,h));if(mod==='CT'||mod==='CTA')v-=0.1*e;if(mod==='T2'||mod==='FLAIR')v+=0.35*e;if(mod==='T1')v-=0.08*e}
  if(L.ivh&&cls==='csf'&&rh<0.6&&h<500){v=mod==='CT'||mod==='CTA'?lerp(0.75,B.csf,smo(48,400,h)):mod==='FLAIR'?0.45:mod==='SWI'?0.1:v}}
 if(L.ty==='sah'&&cls==='csf'&&(L.sah?sahAt(L.sah,x,y,rh):rh>0.45)){const amt=tab([[1,1],[6,1],[24,0.9],[72,0.6],[168,0.35],[336,0.1],[2160,0]],h);if(mod==='CT'||mod==='CTA')v=lerp(v,0.7,amt);if(mod==='FLAIR')v=lerp(v,0.6,Math.min(1,amt*1.4+(h<500?0.3:0)));if(mod==='SWI'&&h>24)v=0.08}
 if(L.ty==='sah'&&mod==='CTP'&&cls!=='bg'){const sp=smo(60,120,h)*(1-smo(260,400,h));const ac=x<0.25&&y<-0.2&&cls!=='csf';return{c:sp>0.3&&ac?[230,200,40]:cls==='csf'?[10,10,30]:cls==='bone'||cls==='scalp'?[0,0,0]:[30,60,140]}}
 if(L.ty==='sah'&&!L.sah&&mod==='CT'&&h>=168&&h<1500&&x<0.25&&x>-0.25&&y<-0.3&&rh>0.4&&cls!=='csf'&&(!S7()||S7().site==='ACom'))v-=0.12*(1-smo(0.13,0.25,Math.abs(x)))*smo(0.3,0.44,-y);/* delayed infarct from vasospasm in the ACA territory */
 /* a tumor: enhancing ring, dead center, wide fingers of edema */
 if(L.ty==='tum'&&cls!=='bone'&&cls!=='scalp'&&cls!=='bg'){const d=Math.sqrt(ell(x,y,sx*0.36,-0.42,0.17,0.19))+(fbm(x*7+3,y*7)-0.5)*0.35;
  if(d<0.72)v={CT:0.3,T1:0.2,T2:0.85,FLAIR:0.55,SWI:0.35}[mod]||v;else if(d<1)v={CT:0.56,T1:0.95,T2:0.5,FLAIR:0.62,SWI:0.3}[mod]||v;
  else if(cls!=='csf'&&d<2.1+(fbm(x*10,y*10+5)-0.5)*1.4){const e=1-smo(1.7,2.5,d)*0.5;v+={CT:-0.1,T1:-0.1,T2:0.3,FLAIR:0.38,SWI:0}[mod]*e||0}}
 return v}
function blood(mod,h,cls,d,x,y){d=d==null?0.5:d;const rim=d>0.75;
 switch(mod){case'CT':case'CTA':{if(h<6&&fbm((x||0)*14,(y||0)*14)>0.56)return 0.6;/* swirl sign: active bleeding mixes liquid and clot */const fade=rim?smo(150,500,h):smo(300,1000,h);return h>1500?0.16:lerp(0.78,0.44,fade)}
  case'T1':return h<24?0.45:h<72?0.4:h<168?(rim?0.88:0.45):h<1500?0.85:(rim?0.08:0.15);
  case'T2':return h<24?0.8:h<72?0.12:h<168?0.15:h<1500?(rim&&h>500?0.1:0.85):(rim?0.04:0.9);
  case'FLAIR':return h<24?0.62:h<168?0.15:h<1500?(rim&&h>500?0.1:0.75):(rim?0.04:0.1);
  case'SWI':return h<24?(rim?0.06:0.35):0.05;case'DWI':return h<24?0.6:h<72?0.15:0.3;case'ADC':return h<72?0.15:0.4;default:return 0.4}}
/* the real slice (brainmr.js) with its markings. big: the enlarged view, with arrows and words */
function real(cv,mod,L,h,rp,big){const B=window.BRAINMR,SM=window.SCANMARK;if(!B||!B.ready||!SM)return false;const r=B.scan(L,mod,h,rp);if(!r)return false;const dpr=Math.min(2,devicePixelRatio||1),pf=/pf$/.test(r.lv),cx=16,cy=pf?40:14,cw=408,ch=pf?470:484;
 const W=Math.round(Math.max(90,cv.clientWidth)*dpr),wide=big&&W/dpr>560,sw=big?(wide?Math.min(W*.62,W-340*dpr):W*.74):W,k=sw/cw,sh=ch*k,H=Math.round(sh),ox=(W-sw)/2;cv.width=W;cv.height=H;const g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,W,H);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(r.cv,cx,cy,cw,ch,ox,0,sw,sh);
 const X=x=>ox+(x-cx)*k,Y=y=>(y-cy)*k,M=r.marks;if(ST.marks){for(const m of M){const col=SM.COL[B.COL[m.k]||'main'];if(m.paths)SM.outline(g,m.paths,X,Y,{col,lw:(big?1.8:1.2)*dpr});
   if(m.mid){const y=Y(m.at[1]);g.save();g.setLineDash([4*dpr,4*dpr]);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=dpr;g.beginPath();g.moveTo(X(m.mid[0]),Y(m.at[1]-62));g.lineTo(X(m.mid[0]),Y(m.at[1]+70));g.stroke();g.restore();const d=Math.sign(m.mid[1]);SM.arrow(g,X(m.mid[0])-d*26*dpr*(big?1.4:.8),y,X(m.at[0]),y,{col,lw:1.6*dpr,head:7*dpr})}
   else if(!m.paths&&!big)SM.arrow(g,X(m.at[0])+(m.at[0]>220?-1:1)*26*dpr,Y(m.at[1])+22*dpr,X(m.at[0]),Y(m.at[1]),{col,lw:1.5*dpr,head:7*dpr})}
  if(big)SM.labels(g,W,H,{x:ox,y:0,w:sw,h:sh},M.map(m=>{const s=m.at[0]>=220?W:0,q=m.paths?(SM.edge(m.paths,m.at[0]>=220?440:0,m.at[1])||m.at):m.at,a=m.k==='pen'||m.k==='ed'?q:[(q[0]+m.at[0])/2,(q[1]+m.at[1])/2];return{x:X(a[0]),y:Y(a[1]),t:m.t,col:SM.COL[B.COL[m.k]||'main']}}),{fs:(wide?15:13)*dpr,lw:1.6*dpr,top:24*dpr,bottom:8*dpr})}
 SM.letter(g,'R',10*dpr,12*dpr,13*dpr);SM.letter(g,'L',W-10*dpr,12*dpr,13*dpr);return true}
function render(cv,mod,L,h,rp){if(real(cv,mod,L,h,rp))return;const dpr=Math.min(2,devicePixelRatio||1);const W=Math.round(Math.max(90,cv.clientWidth)*dpr);const H=Math.round(W*1.08);cv.width=W;cv.height=H;const ctx=cv.getContext('2d');
 const w=Math.max(80,Math.round(W*0.85)),hh=Math.round(w*1.08);const off=document.createElement('canvas');off.width=w;off.height=hh;const oc=off.getContext('2d');const img=oc.createImageData(w,hh);const D=img.data;const gr=mod==='CT'||mod==='CTA'?0.018:mod==='CTP'?0:0.03;
 for(let j=0;j<hh;j++){const y=(j/hh-0.5)*2.16;for(let i=0;i<w;i++){const x=(i/w-0.5)*2;/* image right = patient left */const v=shade(mod,L,x,y,h,rp);const o=(j*w+i)*4;
   if(v&&typeof v==='object'){D[o]=v.c[0];D[o+1]=v.c[1];D[o+2]=v.c[2]}else{const g=Math.round(cl(v+(v>0.03?(hsh(i,j)-0.5)*2*gr:0),0,1)*255);D[o]=D[o+1]=D[o+2]=g}D[o+3]=255}}
 oc.putImageData(img,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.filter=mod==='CTP'?'blur('+(1.2*dpr)+'px)':'blur('+(0.5*dpr)+'px)';ctx.drawImage(off,0,0,W,H);ctx.filter='none';
 ctx.fillStyle='#ffd166';ctx.font='bold '+(11*dpr)+'px system-ui';ctx.fillText('R',4*dpr,14*dpr);ctx.fillText('L',W-12*dpr,14*dpr)}
/* ---------- captions ---------- */
function cap(mod,L,h){const t=h;const isch=L.ty==='isch';
 if(L.ty==='tum')return{CT:'Low density from edema with a faint ring inside. The midline is pushed away.',T1:'With contrast: a thick, irregular bright ring around a dark dead center.',T2:'Bright edema spreads along the white matter like fingers.',FLAIR:'Shows the full extent of the edema. This is the part dexamethasone shrinks, and most of the shift comes from it.',SWI:'Dark dots mark small old bleeds inside the tumor.'}[mod]||'';
 if(L.ty==='norm')return mod==='CT'?(L.mm<0?'The midline is pushed away from the side with the missing bone, and there is no mass anywhere.':'This level looks normal. The clot lies flat under the top of the skull, above this slice: ask for coronal views.'):'No lesion at this level.';
 if(mod==='CT'&&L.falx)return'Bright stripe beside the falx, wider on one side. The normal falx is thin and even.';if(mod==='CT'&&L.tent)return'Hazy brightness with a sharp inner edge: blood lying on the sloping tentorium. A coronal view shows it cleanly.';
 if(mod==='CT'&&L.aoc)return'Dark old fluid in front, bright fresh blood settled at the back: acute on chronic.';if(mod==='CT'&&L.ty==='sdh'&&L.side==='B')return'Old blood on both sides. The midline is central, but the ventricles and grooves are squeezed.';
 if(L.ty==='edh'&&mod==='CT'&&L.ang!=null)return'Lens-shaped bright clot '+(L.ang<0?'at the front, under the frontal bone.':L.lvl==='p'?'behind the cerebellum, under the occipital bone. Look at the fourth ventricle.':'at the back, under the occipital bone.')+(h<72?'':' It fades from bright to gray over 1 to 3 weeks.');
 if(L.ty==='sah'&&L.sah&&(mod==='CT'||mod==='CTA')){const w={pf:'Blood around the brainstem and in the fourth ventricle.',pm:'Blood only in front of the brainstem.',ihf:'Blood between the frontal lobes.',cvx:'A thin line of blood in one or two surface grooves; the cisterns at the base are clean.'}[L.sah],a={pf:'Look at both vertebral arteries: the aneurysm sits at the PICA origin.',pm:'No aneurysm. Confirm with a catheter angiogram.',ihf:'The aneurysm is on the pericallosal artery, above this slice.',cvx:'No aneurysm. Look for beading (RCVS) and a clotted cortical vein.'}[L.sah];return mod==='CTA'?a:t<168?w:'Fading: most of the blood has cleared.'}
 if(L.ty==='ws'){return{CT:t<6?'Normal early.':t<336?'Low density strips at the border zones between ACA, MCA and PCA, and deep along the ventricles.':'Old border-zone scars.',CTP:'Delay where two territories meet: the last fields of each artery lose flow first when the pressure drops.',DWI:'Bright beads in a line (internal border zone) or wedges at the cortical border zones: the pattern of low flow, not of a clot.',ADC:t<168?'Dark where DWI is bright: true restriction.':'Normalizing.',FLAIR:t<5?'Still normal: FLAIR lags behind DWI.':'Bright border zones.'}[mod]||''}
 if(isch){const C={
  CT:t<1?'Often normal in the first hour.':t<6?'Subtle: loss of the gray-white border, insular ribbon sign, sulci fading'+(L.clot?'; dense vessel sign (bright clot).':'.'):t<72?'Clear low density (cytotoxic, then vasogenic edema) with swelling.':t<200?'Dark and swollen: mass effect peaks at days 3 to 5 (watch large MCA strokes for herniation).':t<500?'Fogging (2 to 3 weeks): the infarct can look almost normal.':'Chronic: CSF-dark scar with volume loss (encephalomalacia), the ventricle pulls toward it.',
  CTA:L.clot&&t<72?'The vessel stops at the clot (cut-off). Contrast beyond it comes only through collaterals.':'Vessels open (or reopened).',
  CTP:t<36?'Red: core (blood flow under 30%), already dead. Yellow: penumbra (Tmax over 6 s), at risk but savable. The yellow turns red over hours unless flow comes back.':'Perfusion settles once the tissue is dead or reperfused.',
  DWI:t<0.3?'Bright within minutes.':t<168?'Bright: water is trapped in swollen cells (cytotoxic edema). DWI is the most sensitive sequence for stroke.':t<500?'Still bright partly from T2 shine-through.':'Chronic: no longer bright.',
  ADC:t<168?'Dark: true restricted diffusion (confirms the DWI brightness is real).':t<240?'Pseudonormal (days 7 to 10): looks normal while the tissue is dead.':'Bright: free water in the scar.',
  FLAIR:t<4.5?'Normal: DWI bright plus FLAIR normal (DWI-FLAIR mismatch) means onset within about 4.5 h, used for wake-up strokes (WAKE-UP trial).':t<24?'Starting to turn bright (vasogenic edema).':t<1500?'Bright.':'Chronic: dark CSF-filled cavity with a bright rim of gliosis.',
  SWI:t<24&&L.clot?'Dark blooming clot (susceptibility vessel sign) and prominent dark veins over the under-perfused tissue.':t<1500?'Watch for dark dots: hemorrhagic transformation (most often days 2 to 7).':'A few dark hemosiderin dots.'};return C[mod]||''}
 if(L.ty==='ich'){const C={CT:t<6?'Bright clot; mixed swirl = active bleeding, a sign of growth.':t<72?'Bright (60 to 80 HU) clot with a dark edema rim.':t<500?'Fading from the outside in, about 1.5 HU a day.':t<1500?'Near isodense: easy to miss.':'A dark slit-like cavity.',CTA:t<6?'Spot sign (contrast inside the clot): high risk of expansion.':'No spot sign.',
  T1:t<24?'Hyperacute (oxyhemoglobin): about isointense.':t<72?'Acute (deoxyhemoglobin): iso to dark.':t<168?'Early subacute (methemoglobin inside cells): bright, from the rim inward.':t<1500?'Late subacute (methemoglobin free): bright.':'Chronic (hemosiderin): dark.',
  T2:t<24?'Hyperacute: bright.':t<72?'Acute: dark.':t<168?'Early subacute: dark.':t<1500?'Late subacute: bright (dark hemosiderin rim begins).':'Chronic: dark hemosiderin rim around a CSF-bright cavity.',
  FLAIR:t<72?'Edema around the clot shows best here.':'Bright edema fades over weeks.',SWI:'Dark blooming at every stage: the most sensitive test for blood, old or new (microbleeds).'};return(C[mod]||'')+(mod==='T1'||mod==='T2'?' Memory aid: It Be, Iddy Biddy, Baby Doo Doo (T1 then T2 letter for each stage).':'')}
 if(L.ty==='sah'){return{CT:t<6?'Blood in the cisterns, Sylvian fissures and sulci. CT within 6 h of headache onset is close to 100% sensitive.':t<168?'Fading: sensitivity drops to about 50% by day 7 (LP for xanthochromia if CT is negative).':t<1500?'Mostly cleared. A delayed low density in the ACA territory here is a vasospasm infarct (DCI).':'Cleared; look for hydrocephalus.',CTA:t<60?'The aneurysm (bright blob at the ACom).':t<400?'Days 3 to 14: vasospasm narrows the arteries.':'Vessels back to normal caliber.',CTP:t>60&&t<400?'Delayed perfusion (yellow) in the territory of the spasm: treat before it becomes an infarct.':'Normal perfusion.',FLAIR:'Bright sulci: FLAIR picks up blood for longer than CT does.',SWI:t<24?'Little yet.':'Dark sulci from hemosiderin; years later, superficial siderosis.'}[mod]||''}
 if(L.ty==='sdh'||L.ty==='edh'){const sd=L.ty==='sdh'?'Crescent that crosses sutures but stops at the falx (torn bridging veins).':'Lens shape that stops at sutures (dura stripped off the bone, usually the middle meningeal artery).';const hh=L.chronic?h+700:h;
  return{CT:sd+(hh<72?' Acute: bright.':hh<500?' Subacute (days 3 to 21): isodense to brain, the easiest to miss; look for shift and buckled sulci.':' Chronic: dark like CSF.'),T1:'Follows the blood stages: bright in the subacute phase.',T2:'Follows the blood stages.',FLAIR:'Bright in most stages: often the clearest MRI sequence for a subdural.',SWI:'Dark rim of blood products.'}[mod]||''}
 return''}
/* ---------- real images for this case ---------- */
function realImgs(L){const D=window.RIMGDATA;if(!D)return[];const keys=[];const on=document.querySelector('.chip[data-p].on');if(ST.ex==='case'&&on&&D.MAP[on.dataset.p])keys.push(...D.MAP[on.dataset.p]);
 if(L.ty==='isch'&&/MCA/.test(L.terr||'')){if(L.side==='L')keys.push('lmca_dense','lmca_dwiadc','lmca_ct24','mca2');else keys.push('mca','rmca_dwi','rmca_dwiadc')}
 if(L.ty==='sah')keys.push('sah','tcd_spasm');return[...new Set(keys)].map(k=>D.IMG[k]).filter(Boolean)}
NT.reg('img','🖼 Imaging compare',{order:4,
 render(b){const L=lesion();const ci=caseTimeIdx();if(ci!=null&&ST.autoT!==false)ST.t=ci;const mods=MODS[L.ty]||MODS.isch;if(!mods.includes(ST.mod))ST.mod=mods.includes('DWI')?'DWI':'CT';
  const caseNote=ST.ex==='case'&&!fromCase()?'<p class="note">This case has no slice comparison yet, so a left MCA stroke is shown. Pick another example:</p>':'';
  b.innerHTML=`${caseNote}<div class="sub"><label class="note">Lesion <select id="imEx">${EX.map(([k,l])=>`<option value="${k}" ${ST.ex===k?'selected':''}>${E(l)}</option>`).join('')}</select></label>${L.ty==='isch'?`<label class="note ck" style="margin:0 6px"><input type="checkbox" id="imRp" ${ST.reperf?'checked':''}>Reperfused at 2 h</label>`:''}</div>
  <div class="sub"><button data-m="seq" class="${ST.mode==='seq'?'on':''}">Every sequence at one time</button><button data-m="time" class="${ST.mode==='time'?'on':''}">One sequence over time</button><button id="imMk" class="${ST.marks?'on':''}">Markings</button></div>
  <div class="sub">${ST.mode==='seq'?TIMES.map(([h,l],i)=>`<button data-t="${i}" class="${ST.t===i?'on':''}">${l}${ci===i?' •':''}</button>`).join(''):mods.map(m=>`<button data-md="${m}" class="${ST.mod===m?'on':''}">${m}</button>`).join('')}</div>
  <div id="imG" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(${NT.phone()?132:150}px,1fr));gap:8px"></div>
  ${ci!=null?'<p class="note">• is the time of the case on screen.</p>':''}
  <p class="note">Tap a picture to make it bigger and read its labels. These are real scans of two people without this illness, with the finding added by the computer. SWI, perfusion and the angiogram arteries are computed. Image right is the patient's left, as on every scanner.</p>
  <div id="imR"></div>
  <details><summary>Rules of thumb</summary><table><tr><th>Time</th><th>CT</th><th>DWI / ADC</th><th>FLAIR</th></tr><tr><td>0 to 6 h</td><td>normal or subtle; dense vessel</td><td>bright / dark</td><td>normal under ~4.5 h</td></tr><tr><td>6 to 24 h</td><td>low density appears</td><td>bright / dark</td><td>turns bright</td></tr><tr><td>Days 1 to 7</td><td>darkest, swelling peaks day 3 to 5</td><td>bright / dark, ADC pseudonormal day 7 to 10</td><td>bright</td></tr><tr><td>2 to 3 weeks</td><td>fogging (isodense)</td><td>fading / bright</td><td>bright</td></tr><tr><td>Months</td><td>CSF-dark scar</td><td>dark / bright</td><td>dark cavity, bright rim</td></tr></table>
  <p class="note">Blood on MRI: hyperacute T1 iso T2 bright; acute T1 iso T2 dark; early subacute T1 bright T2 dark; late subacute T1 bright T2 bright; chronic T1 dark T2 dark. Subdurals on CT: bright (days 0 to 3), isodense (about 3 days to 3 weeks), dark (after 3 weeks).</p></details>`;
  b.querySelector('#imEx').onchange=e=>{ST.ex=e.target.value;ST.autoT=true;this.render(b)};const rp=b.querySelector('#imRp');if(rp)rp.onchange=()=>{ST.reperf=rp.checked;this.draw(b)};
  b.querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>{ST.mode=x.dataset.m;this.render(b)});b.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{ST.t=+x.dataset.t;ST.autoT=false;this.render(b)});b.querySelectorAll('[data-md]').forEach(x=>x.onclick=()=>{ST.mod=x.dataset.md;this.render(b)});
  b.querySelector('#imMk').onclick=()=>{ST.marks=!ST.marks;this.render(b)};
  const ims=realImgs(L);b.querySelector('#imR').innerHTML=ims.length?`<h3>Real images</h3><div class="imgrow">${ims.map(m=>`<figure><img src="${E(m.src)}" alt="${E(m.cap+' '+m.credit)}" loading="lazy"><figcaption><b>${E(m.mod||'')}</b> ${E(m.cap)} <i>${E(m.credit)}</i></figcaption></figure>`).join('')}</div>`:'';
  this.draw(b)},
 draw(b){const L=lesion();const mods=MODS[L.ty]||MODS.isch;const G=b.querySelector('#imG');if(!G)return;const BM=window.BRAINMR;if(BM&&!BM.ready&&!BM.failed){G.innerHTML='<p class="note">Loading the scans…</p>';BM.load().then(()=>{if(G.isConnected)this.draw(b)});return}const items=ST.mode==='seq'?mods.map(m=>[m,TIMES[ST.t]]):TIMES.map(t=>[ST.mod,t]);
  G.innerHTML=items.map(([m,[h,l]],i)=>`<figure style="margin:0"><canvas data-i="${i}" role="button" tabindex="0" style="cursor:zoom-in" aria-label="${E(ST.mode==='seq'?MODN[m]:l)}, make bigger"></canvas><figcaption style="font-size:13px;line-height:1.35;margin-top:3px"><b>${E(ST.mode==='seq'?MODN[m]:l)}</b><br><span class="note">${E(cap(m,L,ST.reperf&&L.ty==='isch'&&h>2?h:h))}</span></figcaption></figure>`).join('');
  const cvs=G.querySelectorAll('canvas');cvs.forEach((c,i)=>{const go=()=>this.big(b,items[i]);c.onclick=go;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});let i=0;const next=()=>{if(i>=items.length||!G.isConnected)return;const[m,[h]]=items[i];safe(()=>render(cvs[i],m,L,h,ST.reperf),null);i++;setTimeout(next,0)};setTimeout(next,0)},
 big(b,[m,[h,l]]){const L=lesion(),G=b.querySelector('#imG');if(!G||!window.BRAINMR||!window.BRAINMR.ready)return;G.style.display='block';G.innerHTML=`<div class="sub"><button id="imBk" class="on">◀ All pictures</button></div><figure style="margin:0"><canvas></canvas><figcaption style="font-size:14px;line-height:1.4;margin-top:5px"><b>${E(MODN[m])}, ${E(l)}</b><br><span class="note">${E(cap(m,L,h))}</span></figcaption></figure>`;G.querySelector('#imBk').onclick=()=>{G.style.display='grid';this.draw(b)};safe(()=>real(G.querySelector('canvas'),m,L,h,ST.reperf,true),null);G.scrollIntoView&&G.scrollIntoView({block:'nearest'})},
 update(b){/* only follow the case clock if the user has not picked a time */if(ST.ex!=='case')return;const ci=caseTimeIdx();const key=(SC&&SC.title)+'|'+ci;if(key!==this.k){this.k=key;this.render(b)}}});
})();
