/* ===== bvitals.js: each brain case is a real patient with their own numbers (2026-12-21).
   Loaded last (after guide.js). Uses window.BPAT from bpatients.js (tools/brainpat/patients.py).
   1. NIHSS: one-sided lesions no longer score Visual fields 3 or Facial palsy 3 (the old sum of region weights hit the cap).
   2. A patient line (age, sex, background, history) under the case name, and the case's own story as its summary.
   3. Full vitals: BP, HR, RR, SpO2, temperature, glucose. They start from the patient's own values and move with the case:
      lytics or thrombectomy hold BP at 180/105 or lower, SBP falls toward 140 after ICH BP treatment, under 160 before an
      aneurysm is secured, induced hypertension raises it, raised ICP brings the Cushing response (BP up, HR down, RR irregular),
      fever after SAH day 2 and in infection, low SpO2 in coma without an airway.
   4. ICP is labeled "ICP (est.)" until a bolt or EVD is in.
   5. A legend that fits the case (blood, edema, CSF for bleeds; no stroke colors in SAH).
   6. Moyamoya and RCVS get a fitting summary and a milder start.
   Teaching model: numbers are typical, not a physiologic simulation. ===== */
(()=>{
if(typeof SC==='undefined'||typeof clinical!=='function'||!window.BPAT)return;
const P=window.BPAT,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pid=()=>{const c=document.querySelector('.chip[data-p].on');return c?c.dataset.p:''};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- 1. NIHSS caps ---------- */
if(typeof nihss==='function'){const _n=nihss;nihss=function(sym){const o=_n.apply(this,arguments);try{
  const bothOcc=typeof REGI!=='undefined'&&sym&&sym[REGI.PCAc_L]>0.5&&sym[REGI.PCAc_R]>0.5;
  if(!bothOcc&&o.vis>2)o.vis=2;
  const pons=typeof REGI!=='undefined'&&sym&&sym[REGI.PONS_M]>0.5,bilat=(o.armL>=2&&o.armR>=2);
  if(o.face>2&&!(o.loc>=3||pons||bilat))o.face=2;
  o.total=ITEMS.reduce((a,[k])=>a+(o[k]||0),0)}catch(e){}return o}}

/* ---------- 2. patient line and summary ---------- */
function who(r){const a=r[0],s=r[1]==='F'?(a<13?'girl':'woman'):(a<13?'boy':'man');
  const age=a<2&&a%1?Math.round(a*12)+'-month-old':a+'-year-old';return `${age} ${a<1?'baby '+(r[1]==='F'?'girl':'boy'):s}`}
function summaryFor(id){const r=P[id];const S=SC;if(r&&r[11])return r[11];return S&&S.ai&&S.ai.summary||''}
const FIX={moya:{sum:'Moyamoya: a slowly progressive, non-atherosclerotic narrowing of both distal ICAs. A fine net of fragile collaterals ("puff of smoke") keeps the brain going; symptoms come when she hyperventilates, gets dehydrated or her BP drops.',sten:{L_ICAt:0.72,R_ICAt:0.6}},
 rcvs:{sum:'Reversible cerebral vasoconstriction syndrome a week after delivery: many arteries clamp down in segments ("string of beads"), with thunderclap headaches. It is spasm, not plaque, and it resolves over weeks; the danger is small strokes and convexity SAH meanwhile.',sten:{L_M2s:0.45,R_M2s:0.4,L_P2:0.4,R_A2:0.35}}};
if(typeof start==='function'){const _s=start;start=function(o){const id=pid();const f=FIX[id];
  if(f&&o){o=Object.assign({},o);if(f.sten)o.sten=Object.assign({},f.sten)}
  const r=_s.call(this,o);try{if(SC){SC.pid=id;const sm=f?f.sum:summaryFor(id);if(sm){SC.ai=Object.assign({},SC.ai||{},{summary:sm});SC._sum=sm;const sub=document.querySelector('#sub');if(sub)sub.textContent=sm}}}catch(e){}legend();return r}}

/* ---------- 3. vitals that belong to the patient ---------- */
const ev=(S,k)=>{const e=(S.events||[]).find(x=>x.type===k);return e?e.t:null};
const since=(S,k)=>{const t=ev(S,k);return t==null||S.t<t?null:(S.t-t)*S.unitMin};   // minutes since event, or null
function vitalsNow(){const S=SC,r=P[S.pid];if(!r)return null;let[,, , ,sbp,dbp,hr,rr,sp,tc,glu]=r;const k=S.kind;let icp=null,notes=[];
 try{if(k==='ich'||k==='hern'||k==='tbi'||k==='sah'||k==='tumor'||k==='venous')icp=massNow().icp}catch(e){}
 const ease=(m,full)=>m==null?0:clamp(m/full,0,1);
 if(k==='ischemic'){const h=ev(S,'hypo'),rs=ev(S,'restore');if(h!=null&&S.t>=h&&(rs==null||S.t<rs)){sbp=100;dbp=60;hr+=14}
  const lyt=Math.max(ease(since(S,'tpa'),20),ease(since(S,'evt'),40));if(lyt){const ts=Math.min(sbp,172),td=Math.min(dbp,94);sbp=Math.round(sbp+(ts-sbp)*lyt);dbp=Math.round(dbp+(td-dbp)*lyt)}
  const bl=since(S,'bpl');if(bl!=null&&(sbp>180||dbp>105)){const f=ease(bl,15);sbp=Math.round(sbp+(Math.min(sbp,176)-sbp)*f);dbp=Math.round(dbp+(Math.min(dbp,98)-dbp)*f)}
  const air=since(S,'airway');if(air!=null){rr=16;sp=Math.max(sp,98)}const g=since(S,'gluc');if(g!=null&&glu>180)glu=Math.round(glu+(160-glu)*ease(g,120));if(g!=null&&glu<60)glu=Math.round(glu+(112-glu)*ease(g,15));
  const fv=since(S,'fever');if(fv!=null&&tc>37.5)tc=+(tc+(37.0-tc)*ease(fv,90)).toFixed(1)}
 if(k==='ich'){const b=since(S,'bp');if(b!=null){const f=ease(b,45);sbp=Math.round(sbp+(140-sbp)*f);dbp=Math.round(dbp+(80-dbp)*f);hr=Math.round(hr-4*f)}}
 if(k==='sah'){const b=since(S,'bp'),sec=ev(S,'secure')!=null||['coil','clip','sac','web','fd'].some(x=>ev(S,x)!=null&&S.t>=ev(S,x));if(b!=null&&!sec){sbp=Math.min(sbp,150);dbp=Math.min(dbp,86)}
  if(ev(S,'htn')!=null&&S.t>=ev(S,'htn')){sbp=Math.max(sbp,185);dbp=Math.max(dbp,95);notes.push('induced hypertension')}
  const day=S.t*S.unitMin/1440;if(day>=2&&day<=10&&tc<38)tc=+(Math.max(tc,37.9)).toFixed(1);if(ev(S,'nimo')!=null&&S.t>=ev(S,'nimo')){sbp-=6;dbp-=4}}
 if(icp!=null&&icp>25&&k!=='sah'){const x=Math.min(icp-25,30);sbp=Math.min(250,Math.round(sbp+x*2.6));dbp=Math.round(dbp+x*0.8);hr=Math.round(Math.max(44,hr-x*1.6));rr=icp>40?'8, irregular':Math.max(10,rr-4);notes.push('Cushing response (high BP, slow pulse, irregular breathing): ICP is critical')}
 if(icp!=null&&icp>25&&k==='sah'){hr=Math.round(Math.max(48,hr-(icp-25)*1.2))}
 let gcs=15;try{gcs=gcsNow()}catch(e){}
 const tube=['airway','intub'].some(x=>ev(S,x)!=null&&S.t>=ev(S,x));if(gcs<=8&&!tube&&typeof sp==='number')sp=Math.min(sp,92);if(tube&&typeof sp==='number'){sp=Math.max(sp,98);if(typeof rr==='number')rr=16}
 return{sbp,dbp,hr,rr,sp,tc,glu,icp,notes,tube}}
const F=c=>(c*9/5+32).toFixed(1);
function box(lbl,val,cls,sub){return`<div class="${cls||''} bvx"><small>${esc(lbl)}</small><strong>${esc(val)}</strong>${sub?`<em>${esc(sub)}</em>`:''}</div>`}
function patch(){const S=SC,el=document.querySelector('#clin');if(!S||!el)return;const r=P[S.pid];
 const sumEl=el.querySelector('.sum');
 if(r&&sumEl&&!sumEl.querySelector('.bwho')){const d=document.createElement('div');d.className='bwho';
  d.innerHTML=`<span class="bwi">👤</span><span><span class="bwn">${esc(who(r))}${r[2]?', '+esc(r[2]):''}</span>${r[3]?`<br><span class="note">History: ${esc(r[3])}</span>`:''}</span>`;sumEl.appendChild(d)}
 if(S._sum){const sub=document.querySelector('#sub');if(sub&&sub.textContent!==S._sum)sub.textContent=S._sum}
 const vit=el.querySelector('.vit');if(!vit||vit.dataset.bv==='1')return;vit.dataset.bv='1';
 const V=r&&S.kind!=='emerg'&&S.kind!=='degen'?vitalsNow():null;const have=new Set([...vit.querySelectorAll('small')].map(s=>s.textContent.trim()));
 const bpBox=[...vit.children].find(d=>{const s=d.querySelector('small');return s&&s.textContent.trim()==='BP'});
 if(V&&bpBox){const st=bpBox.querySelector('strong');st.textContent=V.sbp+'/'+V.dbp;const map=Math.round((V.sbp+2*V.dbp)/3);
  bpBox.className=(V.sbp>=185||V.sbp<=100?'bad':V.sbp>=160?'warn':'')+' bvx';bpBox.insertAdjacentHTML('beforeend',`<em>MAP ${map}</em>`);
  // CPP is MAP minus ICP. The box was worked out from a fixed MAP, so it did not agree with the patient's own BP shown beside it (MAP 104, ICP 11, "CPP 81").
  // The Neuro ICU tools already take the MAP from this BP box.
  const lab=d=>{const s=d.querySelector('small');return s?s.textContent.trim():''},cppBox=[...vit.children].find(d=>lab(d)==='CPP'),icpBox0=[...vit.children].find(d=>/^ICP/.test(lab(d)));
  const icpN=icpBox0?parseFloat((icpBox0.querySelector('strong')||{}).textContent):NaN;
  if(cppBox&&isFinite(icpN)){const cpp=map-Math.round(icpN);cppBox.querySelector('strong').textContent=cpp+' mmHg';cppBox.className=cpp<60?'bad':''}}
 const add=[];const rr0=r||[];
 const val=(i,v)=>V?v:rr0[i];
 if(r&&S.kind!=='degen'){
  if(!have.has('HR')&&!have.has('Heart rate')){const hr=val(6,V&&V.hr);add.push(box('HR',hr,hr<50||hr>=130?'bad':hr<60||hr>=110?'warn':''))}
  if(!have.has('RR')&&!have.has('Breathing')){const x=val(7,V&&V.rr);add.push(box('RR',x,typeof x==='string'||x<10||x>28?'bad':x>22?'warn':'',V&&V.tube?'on ventilator':''))}
  if(!have.has('SpO2')){const x=val(8,V&&V.sp);add.push(box('SpO2',x+'%',x<90?'bad':x<94?'warn':''))}
  if(!have.has('Temp')){const x=val(9,V&&V.tc);add.push(box('Temp',F(x)+' °F',x>=38.5||x<35?'bad':x>=38?'warn':'',x.toFixed(1)+' °C'))}
  if(!have.has('Glucose')){const x=val(10,V&&V.glu);add.push(box('Glucose',x,x<70||x>250?'bad':x>180?'warn':'','mg/dL'))}}
 if(add.length){const after=bpBox||vit.firstElementChild;if(after)after.insertAdjacentHTML('afterend',add.join(''));else vit.insertAdjacentHTML('afterbegin',add.join(''))}
 // 4. ICP is an estimate until something measures it
 const icpBox=[...vit.children].find(d=>{const s=d.querySelector('small');return s&&/^ICP/.test(s.textContent.trim())});
 if(icpBox){const mon=['icp','evd'].some(x=>ev(S,x)!=null&&S.t>=ev(S,x))||(S.dev&&(S.dev.evd||S.dev.bolt))||(S.secured&&S.kind==='sah');
  if(!mon){icpBox.querySelector('small').textContent='ICP (est.)';icpBox.title='No ICP monitor yet: this is what a bolt or EVD would read. Place one from the treatments.'}}
 if(V&&V.notes.length&&!el.querySelector('.bvnote'))vit.insertAdjacentHTML('afterend',`<p class="note bvnote">⚠ ${esc(V.notes.join('; '))}</p>`)}
// The trend chart reads its "now" point from these boxes, and it did so before the patient's own numbers were put in (its look-ahead points were read after):
// record the point again now that the boxes are right, so the chart, the boxes and the look-ahead agree.
const _c=clinical;clinical=function(){const r=_c.apply(this,arguments);try{patch()}catch(e){console.warn('[bvitals]',e)}
 try{if(SC&&typeof TRD!=='undefined'&&!TRD.busy&&typeof trRec==='function'){trRec(false);if(typeof trDraw==='function')trDraw()}}catch(e){}return r};
const css=document.createElement('style');css.textContent=`.bwho{display:flex;gap:8px;align-items:flex-start;margin-top:6px;font-size:13.5px;line-height:1.35}.bwho .bwi{font-size:16px}.bwho .bwn{font-weight:600;color:#e8eef5}#clin .vit:has(.bvx){grid-template-columns:repeat(auto-fill,minmax(98px,1fr))}
#clin .vit .bvx em{display:block;font-style:normal;font-size:11px;color:#9fb3c2;margin-top:1px}.bvnote{color:#f5b36b!important;margin:4px 0 8px}`;document.head.appendChild(css);

/* ---------- 5. legend that fits the case ---------- */
if(typeof legend==='function'){const _l=legend;legend=function(){const S=SC;if(!S||S.kind==='ischemic'||S.kind==='watershed'||S.kind==='venous')return _l.apply(this,arguments);
 const sw=(c,l)=>`<span><i style="background:${c}"></i>${l}</span>`;let h;
 if(S.kind==='sah')h=sw('#8a0f1c','Blood')+sw('var(--core)','Infarct (late)')+sw('var(--pen)','Ischemia from spasm')+sw('#4fb3ea','CSF');
 else if(S.kind==='tumor')h=sw('#a35a8a','Tumor')+sw('#cfe9ff','Edema')+sw('#4fb3ea','CSF');
 else if(S.kind==='degen')h=sw('#8f6aa8','Atrophy or lesion')+sw('#4fb3ea','CSF');
 else if(S.kind==='aneu')h=sw('#d8283c','Artery')+sw('#f0c040','Aneurysm');
 else h=sw('#8a0f1c','Blood')+sw('#cfe9ff','Edema')+sw('#4fb3ea','CSF')+sw('#e8b33a','Shift');
 const L=document.querySelector('#legend');if(L)L.innerHTML=h}}
try{if(SC)legend()}catch(e){}
window.BVITALS={vitalsNow,who,patch};
})();
