/* ===== clinplus.js: Clinical tab and treatment bar tidy-up, plus the everyday stroke-unit treatments.
   1. Clinical tab order: study tools fold to one row while a case is open, Neuro ICU tools, then the patient and vitals.
      Real imaging starts folded (one tap), "This patient in other simulators" moves below the case text.
      On phones a one-line strip with time, GCS, BP and ICP stays at the top while you scroll.
   2. Treatments in the order they are done at the bedside (for example SAH: blood pressure and the drain before the aneurysm is
      secured; hematomas: the operation right after the first-aid steps).
   3. New treatments that go through intervene(), so the result card and Undo work: blood pressure before thrombolysis, airway,
      swallow screen, glucose, fever, aspirin (with the 24-hour rule after thrombolysis), statin, clot prevention. Thrombolysis with a
      blood pressure above 185/110 now gets the pressure treated first. bvitals.js shows the effect on the vitals.
   4. GCS box shows the eye, verbal and motor parts, with a note when aphasia limits the verbal score; a warning when the GCS is
      8 or less with no protected airway.
   Loaded last. ===== */
(function(){
if(typeof KIND==='undefined'||typeof intervene!=='function'||typeof buildIVs!=='function')return;
const q=s=>document.querySelector(s);
const esc2=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=(f,d)=>{try{return f()}catch(e){return d}};
const has=k=>!!(SC&&SC.events.some(e=>e.type===k&&e.t<=SC.t+1e-9));
const evAt=k=>{const e=SC&&SC.events.find(x=>x.type===k);return e?e.t:null};
const vit=()=>safe(()=>window.BVITALS&&window.BVITALS.vitalsNow(),null);

/* ---------- 3. treatments ---------- */
const STROKE=[['bpl','Lower BP to under 185/110'],['airway','Intubate: protect the airway'],['swal','Swallow screen'],['gluc','Treat the glucose (140 to 180)'],['fever','Treat fever'],['asa','Aspirin'],['statin','High-intensity statin'],['dvt','Clot prevention (leg sleeves)']];
for(const x of STROKE)if(!KIND.ischemic.iv.some(y=>y[0]===x[0]))KIND.ischemic.iv.push(x);
for(const k of['ich','sah','hern','venous','watershed'])if(KIND[k]&&!KIND[k].iv.some(y=>y[0]==='airway'))KIND[k].iv.push(['airway','Intubate: protect the airway']);
if(typeof TRN==='object'&&TRN)Object.assign(TRN,{bpl:'BP lowering',airway:'Intubation',swal:'Swallow screen',gluc:'Glucose control',fever:'Fever control',asa:'Aspirin',statin:'Statin',dvt:'Clot prevention'});
/* cases with their own treatment list get the same basics */
if(typeof start==='function'){const _s=start;start=function(o){if(o&&o.ivk&&!o._cp){o._cp=1;const add=o.kind==='ischemic'?STROKE.map(x=>x[0]):(o.kind==='tbi'||o.kind==='ich'||o.kind==='sah'||o.kind==='hern'||o.kind==='venous')?['airway']:[];o.ivk=o.ivk.concat(add.filter(k=>!o.ivk.includes(k)))}return _s.apply(this,arguments)}}
function msgFor(type){const S=SC,V=vit()||{};const tpaT=evAt('tpa');const sinceTpaH=tpaT!=null?(S.t-tpaT)*S.unitMin/60:null;const g=safe(()=>gcsNow(),15);
 if(type==='bpl')return V.sbp>185||V.dbp>110?`BP ${V.sbp}/${V.dbp}: labetalol 10 to 20 mg IV (may repeat once) or nicardipine 5 mg/h, raised by 2.5 mg/h every 5 to 15 min. Goal under 185/110 before thrombolysis and under 180/105 for the next 24 hours, checked every 15 min at first.`:`BP ${V.sbp||''}/${V.dbp||''} is already under 185/110. Without thrombolysis or thrombectomy, blood pressure is left alone unless it is above 220/120: the penumbra depends on that pressure.`;
 if(type==='airway')return g<=8?`GCS ${g}: intubated for airway protection (rapid sequence, avoiding a blood pressure drop). SpO2 and breathing are now controlled; the neuro exam is limited by sedation, so pupils and scans matter more.`:`Intubated. With a GCS of ${g} the airway was not at immediate risk: in practice this is done when the GCS is 8 or less, the patient cannot clear secretions, or for a procedure. Sedation now hides the neuro exam.`;
 if(type==='swal'){const n=safe(()=>{const m=(q('#clin').textContent.match(/NIHSS estimate: (\d+)/)||[])[1];return m==null?0:+m},0);const fail=n>=8||g<13;return fail?'Swallow screen FAILED (cough and a wet voice after sips of water): nothing by mouth, head of the bed up, speech therapy review, medicines IV or by rectum, feeding tube if it lasts. This prevents aspiration pneumonia, a leading cause of death after stroke.':'Swallow screen passed: an alert patient, clear voice, no cough on water. Diet and tablets by mouth can start.'}
 if(type==='gluc'){const x=V.glu;return x==null?'Glucose checked.':x<60?`Glucose ${x} mg/dL: low glucose can copy a stroke. 25 g of dextrose IV (D50) and recheck in 15 min.`:x>180?`Glucose ${x} mg/dL: insulin to bring it to 140 to 180 mg/dL. High glucose enlarges the infarct and raises the bleeding risk after thrombolysis; pushing it lower than 140 adds hypoglycemia without benefit.`:`Glucose ${x} mg/dL is in the target range (140 to 180 when treated). Recheck every 6 hours.`}
 if(type==='fever'){const t=V.tc;return t!=null&&t>=38?`Temperature ${(t*9/5+32).toFixed(1)} °F (${t.toFixed(1)} °C): acetaminophen 650 to 1,000 mg and surface cooling if needed, and look for the source (aspiration, urine, lines). Fever enlarges the infarct.`:'No fever now. Temperature is checked every 4 hours; anything above 100.4 °F (38 °C) is treated and its source looked for.'}
 if(type==='asa')return 'Aspirin 325 mg now (by rectum or tube if the swallow screen failed), then 81 mg daily. For a minor stroke or high-risk TIA, clopidogrel is added for 21 days (the CHANCE and POINT trials).';
 if(type==='statin')return 'Atorvastatin 80 mg daily (the SPARCL trial), LDL goal under 70 mg/dL. Started in hospital; it works on long-term risk, not on the current clot.';
 if(type==='dvt')return 'Intermittent pneumatic compression sleeves on both legs from admission (CLOTS 3). Heparin under the skin is usually added after 24 hours if the follow-up scan shows no bleed. Stockings alone do not help.';
 return null}
{const _iv=intervene;intervene=function(type){const S=SC;const mine=STROKE.some(x=>x[0]===type);
 if(S&&S.kind==='ischemic'&&type==='tpa'&&!S.events.some(e=>e.type==='tpa')&&!S.events.some(e=>e.type==='bpl')){const V=vit();const tm=S.t*S.unitMin;
  if(V&&(V.sbp>185||V.dbp>110)&&tm<=270&&(S.occl||[]).length){_iv.call(this,'bpl');swapLog('bpl',`BP ${V.sbp}/${V.dbp} is above 185/110, so thrombolysis has to wait: labetalol 10 to 20 mg IV given first. Giving the clot-buster at this pressure raises the risk of bleeding into the brain.`)}}
 if(S&&S.kind==='ischemic'&&type==='asa'&&!S.events.some(e=>e.type==='asa')){const t0=evAt('tpa');if(t0!=null&&(S.t-t0)*S.unitMin<24*60){S.log.push([S.t,'Aspirin held: no antiplatelets or anticoagulants for 24 hours after thrombolysis, and not until the follow-up scan shows no bleeding.']);CLDIRTY=true;return}}
 if(S&&(mine||type==='airway')&&S.events.some(e=>e.type===type)){S.log.push([S.t,'Already done: '+((typeof TRN==='object'&&TRN[type])||type)+'.']);CLDIRTY=true;return}
 if(S&&(mine||type==='airway')){const m=msgFor(type);const r=_iv.apply(this,arguments);if(m)swapLog(type,m);return r}
 return _iv.apply(this,arguments)}}
function swapLog(type,m){const S=SC;if(!S)return;for(let i=S.log.length-1;i>=0&&i>S.log.length-4;i--){if(S.log[i][1]===type){S.log[i][1]=m;CLDIRTY=true;return}}S.log.push([S.t,m]);CLDIRTY=true}

/* ---------- 2. bedside order ---------- */
const RANK={ischemic:['tpa','evt','bpl','swal','gluc','fever','airway','asa','statin','dvt','stent','hypo','restore'],
 sah:['bp','evd','coil','clip','nimo','airway','sac','web','fd','secure','aed','txa','icp','htn','ia','ld'],
 ich:['bp','rev','evd','osm','surg','airway','icp','dhc','cplasty','ld','tpa'],
 hern:['hob','osm','hts','hv','surg','burr','airway','dhc','icp','evd','cplasty','ld'],
 tbi:['hob','txa','rev','osm','hts','hv','surg','airway','icp','evd','dhc','aed','abx','psh','cplasty','ld'],
 venous:['ac','airway','tpa']};
function reorder(){const S=SC,w=q('#ivs');if(!S||!w)return;const R=RANK[S.kind];if(!R)return;const bs=[...w.querySelectorAll('.iv')];if(bs.length<2)return;
 const sec=S.kind==='sah'&&S.secured,FIRST=sec?['nimo','htn','ia','evd','ld']:S.type==='csdh'?['hob','burr']:null;
 const rk=b=>{const k=b.dataset.i;if(FIRST&&FIRST.includes(k))return FIRST.indexOf(k)-20;const i=R.indexOf(k);return i<0?-1:i};   /* a treatment only this case has (not in the list) is its main one: it goes first */const sorted=bs.map((b,i)=>[b,rk(b),i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]);
 if(sorted.every((b,i)=>b===bs[i]))return;const more=w.querySelector('.ivmore');for(const b of sorted)w.insertBefore(b,more||null)}
/* a case with its own list can use a treatment that its kind has no label for: never show the bare code */
const RAW={airway:'Intubate: protect the airway',dhc:'Decompressive hemicraniectomy',osm:'Mannitol 0.25 to 1 g/kg',hts:'23.4% saline 30 mL',hob:'HOB 30°, head midline'};
function labels(){document.querySelectorAll('#ivs .iv').forEach(b=>{const k=b.dataset.i;if(RAW[k]&&b.textContent.trim()===k)b.textContent=RAW[k]})}
{const _b=buildIVs;buildIVs=function(){const r=_b.apply(this,arguments);safe(reorder);safe(labels);return r}}

/* ---------- 1. Clinical tab order ---------- */
const css=document.createElement('style');css.textContent=`
#p-clin.on{display:flex!important;flex-direction:column}#p-clin>*{order:2;flex:0 0 auto;min-width:0}
#p-clin>#cmini{order:-1}#p-clin>.sdock{order:0}#p-clin>#ntbar{order:1}#p-clin>.ddxb{order:3}#p-clin>#rimg{order:4}#p-clin>#clin{order:5}#p-clin>.xsim{order:6}
#p-clin>.sdock.sdfold>*:not(.sdtg){display:none!important}#p-clin>.sdock .sdtg{flex:1 1 100%;background:transparent;border:1px dashed #3a5063;color:#a9bccb;border-radius:9px;padding:6px 10px;cursor:pointer;font:600 13px/1.2 inherit;text-align:left;min-height:34px}
#p-clin>.sdock:not(.sdfold) .sdtg{flex:0 0 auto;border-style:solid;font-weight:400;font-size:12px;padding:3px 8px;min-height:0}
#cmini{display:none;position:sticky;top:-16px;z-index:4;margin:-16px -18px 8px;padding:7px 12px;background:#0d151cf2;border-bottom:1px solid #2a3a48;font-size:13px;color:#cfdbe5;gap:10px;flex-wrap:wrap}
#cmini b{color:#fff}#cmini .bad{color:#ff8a7a}#cmini .warn{color:#f0b04a}
@media (max-width:760px){#cmini.on{display:flex}}
#clin .gcsx{display:block;font-style:normal;font-size:11.5px;color:#9fb0c0;margin-top:1px}
#clin .awarn{margin:6px 0;padding:7px 10px;border-radius:9px;background:#3a1d14;border:1px solid #c8553a;color:#ffd9c8;font-size:13px}`;document.head.appendChild(css);
function dock(){const pc=q('#p-clin');if(!pc)return;const sd=pc.querySelector(':scope>.sdock');if(!sd)return;let tg=sd.querySelector('.sdtg');
 if(!tg){tg=document.createElement('button');tg.type='button';tg.className='sdtg';sd.insertBefore(tg,sd.firstChild);tg.onclick=()=>{const f=!sd.classList.contains('sdfold');sd.classList.toggle('sdfold',f);safe(()=>localStorage.setItem('brain:sdfold',f?'1':'0'));label()}}
 function label(){const f=sd.classList.contains('sdfold');const n=sd.querySelectorAll(':scope>*:not(.sdtg)').length;tg.textContent=f?`📚 Study tools (${n}) ▾`:'▴ Fold';tg.title=f?'Start here, Anatomy and physiology, Exam review, cutaways, molecules, What\'s happening':'Fold the study tools'}
 const pref=safe(()=>localStorage.getItem('brain:sdfold'),null);sd.classList.toggle('sdfold',pref==null?!!SC:pref==='1');label()}
function imaging(){const d=q('#p-clin>#rimg');if(!d||d.dataset.cp===(SC&&SC.pid||SC&&SC.title||''))return;d.dataset.cp=(SC&&SC.pid||SC&&SC.title||'');const pref=safe(()=>localStorage.getItem('brain:rimg'),null);d.open=pref==='1';
 if(!d.dataset.cpb){d.dataset.cpb='1';d.addEventListener('toggle',()=>safe(()=>localStorage.setItem('brain:rimg',d.open?'1':'0')))}}
function mini(){const pc=q('#p-clin');if(!pc)return;let m=q('#cmini');if(!m){m=document.createElement('div');m.id='cmini';pc.insertBefore(m,pc.firstChild)}
 if(!SC){m.classList.remove('on');return}const box=n=>{const s=[...document.querySelectorAll('#clin .vit small')].find(x=>x.textContent.trim().replace(/\s*\(est\.\)/,'')===n);const d=s&&s.parentNode;return d?{v:(d.querySelector('strong')||{}).textContent||'',c:/bad/.test(d.className)?'bad':/warn/.test(d.className)?'warn':''}:null};
 const parts=[`<b>${esc2(safe(()=>fmtT(SC.t),''))}</b>`];for(const n of['GCS','BP','ICP','HR','SpO2']){const b=box(n);if(b&&b.v)parts.push(`${n} <b class="${b.c}">${esc2(b.v.trim())}</b>`)}
 m.innerHTML=parts.map(p=>`<span>${p}</span>`).join('');m.classList.add('on')}

/* ---------- 4. GCS parts and airway warning ---------- */
const GP={15:[4,5,6],14:[4,4,6],13:[3,4,6],12:[3,3,6],11:[3,3,5],10:[2,3,5],9:[2,2,5],8:[2,2,4],7:[1,2,4],6:[1,1,4],5:[1,1,3],4:[1,1,2],3:[1,1,1]};
function gcsBits(){const el=q('#clin');if(!el||!SC)return;const s=[...el.querySelectorAll('.vit small')].find(x=>x.textContent.trim()==='GCS');if(!s)return;const d=s.parentNode;if(d.querySelector('.gcsx'))return;
 const tube=has('airway')||has('intub');const g=parseInt((d.querySelector('strong')||{}).textContent,10);if(!(g>=3&&g<=15))return;const p=GP[g];const aph=!/^(edhvx|mlsbil)$/.test(SC.x7||'')&&/aphasia/i.test(el.textContent)&&g>=9&&g<15;
 d.insertAdjacentHTML('beforeend',`<em class="gcsx">E${p[0]} V${tube?'T':p[1]} M${p[2]}${tube?' · tube in: verbal not testable':aph?' · verbal limited by aphasia':''}</em>`);
 const awarn=el.querySelector('.awarn');const can=(KIND[SC.kind]&&KIND[SC.kind].iv.some(x=>x[0]==='airway'))&&(!SC.ivk||SC.ivk.includes('airway'));
 if(g<=8&&!tube&&can&&!awarn){const v=el.querySelector('.vit');if(v)v.insertAdjacentHTML('afterend','<div class="awarn">⚠ GCS 8 or less with no protected airway: the tongue and secretions can block breathing and the lungs are open to aspiration. Call for intubation (treatment: Intubate).</div>')}}
if(typeof clinical==='function'){const _c=clinical;clinical=function(){const r=_c.apply(this,arguments);safe(gcsBits);safe(dock);safe(imaging);safe(mini);return r}}
safe(dock);safe(mini);setInterval(()=>{safe(mini);safe(imaging);if(!q('#p-clin>.sdock .sdtg'))safe(dock)},1500);
try{if(SC){buildIVs();CLDIRTY=true}}catch(e){}
window.CLINPLUS={reorder,msgFor};
})();
