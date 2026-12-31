/* ===== txclear.js: every treatment shows a clear result, and undo really undoes =====
   Loaded last. Wraps intervene, trUndo, trMetrics, reset, start and the tour card.
   1. Result card (#fxBan): a short title and a one-line answer stay visible; the details fold open with More (folded
      by default; the choice is remembered). It shows, at the same moment, the numbers with versus without the treatment, what the disease did on its
      own while the clock skipped ahead (so a rebleed or a growing core is not blamed on the drug), and, when nothing
      changes, why in plain words and what the treatment is doing underneath.
   2. Undo: a real stack. Each undo removes the last treatment, puts the clock back to the moment it was given, redraws
      the brain and devices, and says what was undone. An Undo button sits on the result card and above the treatment list.
      The "Given so far" row above the list names every running treatment, also the ones a case starts with, each with
      Effect (numbers with and without it now) and Undo; the last one taken away can be put back.
      Tapping a lit treatment again takes back only that one and keeps the others (6b).
   3. Treatments that were refused (contraindicated, no target, already given) say "Not given" instead of describing an
      effect that never happened.
   4. Emergency scenarios report their own numbers (seizure, inflammation, sodium, CPP...), so their treatments show a change.
   5. Guide card: a fold button shrinks it to its title bar, so it does not hide the brain on small screens. */
(function(){
if(typeof intervene!=='function'||typeof TREAT==='undefined'||typeof trSnap!=='function')return;
const q=s=>document.querySelector(s);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const phone=()=>innerWidth<=760;
const safe=(f,d)=>{try{return f()}catch(e){return d}};
const T=t=>safe(()=>fmtT(t),String(t));

/* ---------- 1. numbers for the emergency scenarios ---------- */
{const _tm=trMetrics;trMetrics=function(){const S=SC;if(!S||S.kind!=='emerg'||typeof emState!=='function')return _tm.apply(this,arguments);
 const o=safe(()=>emState(S.t),null);if(!o)return _tm.apply(this,arguments);const P=x=>Math.round(clamp(x,0,1)*100)+'%';const a=[];
 switch(S.type){
  case'se':a.push(o.sz?'seizure ongoing':'seizure stopped','GCS '+o.gcs,'temp '+(o.temp*1.8+32).toFixed(1)+' °F','lactate '+o.lact.toFixed(1),'neuron injury '+P(o.inj));break;
  case'bmen':a.push('meningeal inflammation '+P(o.inf),'brain edema '+P(o.ede),'ICP '+Math.round(o.icp)+' mmHg','GCS '+o.gcs,'temp '+(o.temp*1.8+32).toFixed(1)+' °F');break;
  case'hsv':a.push('temporal lobe inflammation '+P(o.inf),'permanent injury '+P(o.inj),'ICP '+Math.round(o.icp)+' mmHg','GCS '+o.gcs);break;
  case'hyd':a.push('ventricle size ×'+o.vent.toFixed(2),'ICP '+Math.round(o.icp)+' mmHg','GCS '+o.gcs,'HR '+o.hr);break;
  case'pres':a.push('SBP '+o.sbp,'posterior edema '+P(o.ede),'GCS '+o.gcs);break;
  case'ods':a.push('sodium '+o.na,'pontine damage '+P(o.pons),'GCS '+o.gcs);break;
  case'bd':a.push('ICP '+Math.round(o.icp)+' mmHg','MAP '+o.map,'CPP '+Math.round(o.cpp),'urine '+o.uo+' mL/h');break;
  /* the fluid you see on the 3D brain (bleedsize.js) */
  case'sde':{const n=CASES6.X.sde.fluid(o,S.t);a.push('pus '+Math.round(n.th*10)+' mm','midline shift '+Math.round(n.shift*10)+' mm','ICP '+Math.round(o.icp)+' mmHg','GCS '+o.gcs,'temp '+(o.temp*1.8+32).toFixed(1)+' °F');break}
  case'hyg':{const n=CASES6.X.hyg.fluid(o,S.t);a.push('subdural fluid '+Math.round(n.th*10)+' mm','midline shift '+Math.round(n.shift*10)+' mm','headache '+Math.round(5*o.sev)+' out of 10');break}
  case'sih':{const n=CASES6.X.sih.fluid(o,S.t);a.push('subdural fluid '+Math.round(n.th*10)+' mm','headache on standing '+Math.round(9*o.sev)+' out of 10');break}
  default:return _tm.apply(this,arguments)}
 return a.join(', ')}}

/* ---------- 2. comparing two lists of numbers ---------- */
const parts=m=>String(m||'').split(', ').filter(Boolean);
const lab=x=>{const i=x.search(/[0-9×]/);return i<0?null:x.slice(0,i).trim()};
function diffs(a,b){const dd=x=>/REBLEEDING|no rebleed/.test(x)?parts(x).filter(y=>!/^rebleed (yes|no)$/.test(y)):parts(x);const A=dd(a),B=dd(b),out=[];
 for(let i=0;i<Math.max(A.length,B.length);i++){const x=A[i],y=B[i];if(!x||!y||x===y)continue;const la=lab(x),lb=lab(y);
  if(la!=null&&la===lb)out.push({l:la,a:x.slice(la.length).trim(),b:y.slice(lb.length).trim()});else out.push({l:'',a:x,b:y})}
 return out}
const fmtD=d=>d.l?`<b>${E(d.l)}</b> ${E(d.a)} → ${E(d.b)}`:`${E(d.a)} → <b>${E(d.b)}</b>`;
const num=(m,re)=>{const x=String(m||'').match(re);return x?+x[1]:null};

/* ---------- 3. why nothing changed, in plain words ---------- */
const TEST=/^(icp|ct|mri|lp|exam|cult|ceeg|eeg|cta|angio|apnea|anc|opo)$/;
function why(k,S,mWith,given,late){const T=S.type;
 const icp=num(mWith,/ICP (\d+)/),shift=num(mWith,/shift (\d+)/),core=num(mWith,/core (\d+)/),pen=num(mWith,/penumbra (\d+)/),nih=num(mWith,/NIHSS (\d+)/);
 const lowICP=icp!=null&&icp<20&&!(shift>5);
 if(S.kind==='ischemic'||S.kind==='watershed'){
  if(core===0&&pen===0&&nih===0)return'No brain tissue is at risk right now: collateral flow (circle of Willis and leptomeningeal branches) is keeping this territory supplied, so the scan and the exam are normal and there is nothing for this treatment to rescue. Its value here is prevention: if the collaterals fail later (for example when the blood pressure drops), the territory is protected.';
  if(k==='hypo')return'Only tissue that depends on collaterals suffers when the pressure falls. There is little penumbra at this moment, so little changes.'}
 const sp=safe(()=>tlook(k),'');
 if((k==='tpa'||k==='evt')&&S.events.filter(e=>e.type==='tpa'||e.type==='evt').length>1)return'The vessel was already opened by the earlier treatment, so there is no clot left for this one to remove.';
 if(k==='tpa'&&S.kind==='ischemic'&&/too big for lytics/.test(sp))return sp.replace(/^Little changes: a/,'A');
 if(k==='secure'&&S.kind==='sah'&&/only shows if it is done early/.test(sp))return sp;
 if(TEST.test(k))return'This is a test or a monitor. It gives information (Clinical tab and the log) that decides the next step, but it does not change the brain itself, so the numbers stay the same by design.';
 if(k==='obs')return'Watching and waiting changes nothing by design: the disease keeps its natural course. It is there to compare with an active treatment (undo it and try one).';
 if(k==='nimo')return'Nimodipine does not open narrowed vessels on angiography and does not lower ICP, so nothing visible changes. It reduces poor outcome from delayed cerebral ischemia by about a third, probably through neuroprotection and small-vessel effects that a picture cannot show. Spasm itself starts around day 3 and peaks day 7 to 10.';
 if(k==='aed'||k==='aed2')return S.kind==='emerg'?'The second-line drug only stops a seizure that is still going and was started in time. Here it came too late or the seizure had already stopped.':'An antiseizure drug prevents or stops seizures. This patient is not seizing in the model, so no number moves; the benefit is avoiding seizure-related ICP spikes and extra brain injury.';
 if(k==='txa')return S.kind==='sah'?'Tranexamic acid only helps in the first hours, before a rebleed, as a short bridge to securing the aneurysm. At this point there is nothing left for it to prevent. (The ULTRA trial found no better outcome overall.)':'Tranexamic acid limits bleeding only when given within 3 hours of injury (the CRASH-3 trial). Given later, or with little bleeding, it changes nothing you can see.';
 if(k==='bp')return S.kind==='sah'?'Lowering BP matters only before the aneurysm is secured and before the rebleed window passes. At this point it has nothing left to prevent.':'BP lowering limits hematoma growth only in the first hours, while the bleed is still active. This hematoma has already stopped growing, so its size does not change.';
 if(k==='htn'||k==='ia')return'This treats vasospasm. There is no spasm at this moment (it develops from about day 3 to 14), so there is nothing to reverse. Drag the timeline to day 5 to 10 and give it then.';
 if(k==='fd')return'A flow diverter works slowly: blood flow in the sac slows, the sac clots and shrinks over 6 to 12 months. On the day it is placed nothing visible changes, and a ruptured aneurysm stays at risk of rebleeding for weeks.';
 if(k==='web')return'The WEB device makes the sac clot over the following weeks, so the change on the day of placement is small.';
 if(/^(clip|coil|sac|secure)$/.test(k))return'The aneurysm is already secured or was treated after the danger had passed, so there is little left to prevent at this moment.';
 if(k==='evd')return lowICP?'An EVD drains CSF. ICP is '+icp+' mmHg and there is no hydrocephalus here, so there is little CSF to drain and nothing to lower. It works when the ventricles are enlarged or ICP is high.':'The drain is in, but its effect is small here because the pressure comes from a mass or swelling rather than trapped CSF.';
 if(k==='ld')return'A lumbar drain removes CSF from the spine. With normal pressure and no communicating hydrocephalus or leak there is nothing for it to change (and with a mass it is dangerous).';
 if(/^(hob|hv|osm|hts|dhc|surg)$/.test(k)&&lowICP)return'This lowers ICP or relieves mass effect, but ICP is only '+icp+' mmHg with no real shift at this moment, so there is nothing for it to lower. Give it when ICP is above about 22 (watch the Clinical tab) to see it work.';
 if(k==='tpa'&&S.kind==='venous')return'Systemic thrombolysis is not used for venous sinus thrombosis: the treatment is anticoagulation, even when there is bleeding from venous congestion. Undo it and start anticoagulation.';
 if(k==='psh')return'Storming (paroxysmal sympathetic hyperactivity) usually starts after the first day. At this moment there is no episode to treat. Drag the timeline past 24 h, wait for HR 130 and fever, then give it to see it settle.';
 if(k==='rtp')return'A concussion has no visible lesion on the scan. Rest and a graded return change the symptoms and the risk of a second injury, not the picture.';
 if(k==='hc')return'Hydrocortisone replaces the missing cortisol and prevents an adrenal crisis. It does not shrink the tumor, so the picture and the tumor numbers stay the same.';
 if(k==='vps')return'There is no hydrocephalus at this moment, so the shunt has little CSF to divert and the ventricles stay the same.';
 if(k==='hob'&&icp!=null&&icp<20)return'Raising the head helps venous drainage and lowers a high ICP by a few mmHg. ICP is only '+icp+' mmHg here, so there is nothing to lower.';
 if(S.kind==='emerg'){const ER={
  glu:'This is a bedside check (glucose, with thiamine before dextrose when needed). Low sugar can mimic or cause seizures, but checking it does not stop this seizure.',
  intub:'Securing the airway protects oxygen and lets you give anesthetic infusions safely. It does not stop the seizure itself, and a paralytic can hide one, so get an EEG.',
  drop:'Droplet precautions protect staff and other patients from meningococcus. They do not change the patient\'s own course.',
  hob:T==='hyd'?'Raising the head barely helps when the foramen is blocked: CSF cannot get out until it is drained (EVD) or the cyst is removed.':'Raising the head gives at most a small, brief ICP drop that the model does not show. What changes the course here is the specific treatment.',
  osm:T==='hyd'?'Osmotherapy only buys minutes to hours against a blocked foramen. The ventricles keep enlarging until CSF is drained or the blockage is removed.':'Osmotherapy can lower ICP for a few hours, but the swelling comes from the infection. Antibiotics (with dexamethasone given early) are what change the course, so the model keeps this as a bridge only.',
  stop:'Stopping tacrolimus removes the trigger. The edema clears over days to weeks, not hours, so there is little to see right now. Controlling the BP gives the faster change.',
  mag:'Magnesium prevents and treats eclamptic seizures. This patient is not seizing in the model, so no number moves.',
  clamp:'The sodium was already corrected too fast earlier, so the injury to the pons is already set in motion. Stopping the rise only helps in the first hours.',
  relower:'Re-lowering the sodium helps only soon after the overcorrection. At this point the myelin injury is already under way.',
  sup:'There is no treatment that reverses osmotic demyelination. Supportive care helps recovery over months but does not change the MRI.',
  prereq:'This is the checklist before brain death testing (temperature, BP, no sedatives, no metabolic cause). It changes nothing in the brain; it makes the exam valid.'}[k];if(ER)return ER}
 if(k==='abx')return'Antibiotics prevent or treat infection (meningitis after an open fracture or a CSF leak). Infection is not active in the model at this moment, so no number moves.';
 if(/^(ache|mem|rivas|ssri|ex|abeta|ster|ldopa|dmt|vmat|dbs)$/.test(k))return'The effect builds over months to years and is mostly in symptoms and scores, not in how the brain looks. Press ▶ or drag the timeline far forward, then use Before / after.';
 if(late)return'It was given late: by now the damage it prevents has already happened. Undo it, drag the timeline earlier, and give it sooner to see the difference.';
 return'Its benefit is in symptoms, recovery or preventing complications that the 3D brain and these numbers do not show. Open More to read what it does.'}

/* where to look when something did change (fix kind-specific text that was written for another disease) */
function look(k,S){if(S.kind==='sah'&&k==='bp')return'Rebleeding comes later: the extra time is the window to secure the aneurysm.';
 if(S.kind==='sah'&&k==='txa')return'Rebleeding is postponed, buying time to secure the aneurysm. It is a bridge only.';
 return safe(()=>tlook(k),'')||''}

/* ---------- 4. the result card ---------- */
const st=document.createElement('style');st.textContent=`
#fxBan.txc{padding:8px 11px!important}#fxBan.txc .txh{display:flex;align-items:center;gap:6px;font-weight:700;font-size:14px}
#fxBan.txc .txh .tt{flex:1;min-width:0}#fxBan.txc .txh small{font-weight:400;color:#a9d8bf;font-size:12px}
#fxBan.txc .txs{margin:3px 0 0;line-height:1.35}#fxBan.txc .txs b{color:#fff}
#fxBan.txc .txd{margin-top:5px;border-top:1px solid #2e5a44;padding-top:5px;font-size:12.5px;line-height:1.38;max-height:38vh;overflow:auto}
#fxBan.txc .txd>div{margin:0 0 5px}#fxBan.txc .txd .k{color:#9fe0bd;font-weight:700}
#fxBan.txc .txb{display:flex;flex-wrap:wrap;gap:5px;justify-content:flex-end;margin-top:6px}
#fxBan.txc .txb button{min-height:30px}
#fxBan.txc.fold .txd{display:none}
#fxBan.txc.bad{border-color:#e0a46f!important;background:#1d1610f2!important}#fxBan.txc.bad .txh{color:#ffd9b0}
#fxBan.txc.flat{border-color:#8fb7d8!important;background:#0f1620f2!important}
#fxBan.txc.undo{border-color:#9aa8ff!important;background:#12142af2!important}
@media(max-width:760px){#fxBan.txc{max-width:calc(100% - 12px)!important;width:calc(100% - 12px);font-size:12.5px!important}
 #fxBan.txc.fold .txs{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
 #fxBan.txc .txb button{min-height:32px;font-size:12px}}
#txUndoBar{display:none;margin:0 0 4px;flex:1 1 100%;width:100%}#txUndoBar .gs{margin-right:8px;font-size:13px;color:#9fe0bd}#txUndoBar>*{vertical-align:middle;margin-bottom:6px}
#txUndoBar .gv{display:inline-flex;align-items:center;flex-wrap:wrap;gap:6px;margin-right:8px;padding:3px 4px 3px 9px;border:1px solid #2c8a63;border-radius:12px;background:#0f2a20;max-width:100%}#txUndoBar .gn{font-size:14px}#txUndoBar .gn small{color:#a9d8bf}#txUndoBar button{min-height:30px;padding:3px 9px!important}
.tour.fold #tourP,.tour.fold #tourA,.tour.fold #tourR,.tour.fold .tb{display:none!important}
#tourFold{margin-left:auto}
@media(max-width:760px){#trBadge{top:96px!important;bottom:auto!important;font-size:13px!important}}`;document.head.appendChild(st);

let OPEN=null; /* remembers whether the person opened the details, per device size */
function card(o){const d=q('#fxBan');if(!d)return;clearTimeout(typeof FXT!=='undefined'?FXT:0);
 const grip=d.querySelector(':scope > .dgrip');d.className='txc '+(o.cls||'');
 const fold=OPEN==null?true:!OPEN;if(fold)d.classList.add('fold');
 d.innerHTML=`<div class="txh"><span class="tt">${o.title}</span></div><div class="txs">${o.sum}</div>${o.det?`<div class="txd">${o.det}</div>`:''}
  <div class="txb">${o.det?'<button class="vb sm" data-a="more"></button>':''}${o.cmp?'<button class="vb sm" data-a="cmp">⇄ Before / after</button>':''}${o.tb?'<button class="vb sm" data-a="tb">↺ Undo this</button>':BACK&&/undo/.test(o.cls||'')?'<button class="vb sm" data-a="pb">⟳ Put it back</button>':STACK.length&&!/^✓ Put/.test(o.title)?'<button class="vb sm" data-a="undo">↺ Undo</button>':''}<button class="vb sm" data-a="x">OK</button></div>`;
 if(grip)d.insertBefore(grip,d.firstChild);
 const mb=d.querySelector('[data-a=more]');const setMb=()=>{if(mb)mb.textContent=d.classList.contains('fold')?'More ▾':'Less ▴'};setMb();
 d.querySelectorAll('.txb button').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const a=b.dataset.a;
  if(a==='more'){d.classList.toggle('fold');OPEN=!d.classList.contains('fold');setMb()}
  else if(a==='x'){d.style.display='none'}
  else if(a==='undo'){takeBack(STACK[STACK.length-1].k)}
  else if(a==='tb'){takeBack(o.tb)}
  else if(a==='pb'){putBack()}
  else if(a==='cmp'){const r=trCompare();const s=d.querySelector('.txs');if(s&&r)s.innerHTML=E(r)+(TREAT.cmp?' <b>(tap again for after)</b>':'')}});
 d.style.display='block'}

/* right or wrong for this patient: the numbers with the treatment against the numbers without it */
const tell=(k,v)=>{if(window.TXP)TXP.mark(k,v)};
const LOWER=/ICP|NIHSS|core|penumbra|shift|edema|inflam|injury|damage|lactate|pus|fluid|ventricle|headache|hematoma|volume/i,HIGHER=/GCS|CPP/i;
function worse(k,ch){if(k==='hypo')return true;let s=0;for(const d of ch){const a=parseFloat(String(d.a).replace(/[^0-9.]/g,'')),b=parseFloat(String(d.b).replace(/[^0-9.]/g,''));if(isNaN(a)||isNaN(b)||a===b||!d.l)continue;
  if(HIGHER.test(d.l))s+=b>a?1:-1;else if(LOWER.test(d.l)&&!/penumbra/i.test(d.l))s+=b<a?1:-1}return s<0}
const USELESS=/is not used for|nothing for (it|this one|this treatment) to|there is no spasm|no episode to treat|nothing to (lower|reverse)|no hydrocephalus at this moment|came too late|nothing left to prevent|nothing left for it to prevent|does nothing/i;
/* ---------- 5. the treatment wrapper ---------- */
const STACK=[];
const EMJ={se:10,bmen:24,hsv:5,hyd:1,pres:24,ods:3,bd:2,sde:12,sih:5,hyg:7},EMTEST=/^(ct|mri|lp|cult|ceeg|exam|apnea|anc|opo|prereq|drop|glu|lpE|aed|airway|mriS|myelS|mriY|holdY)$/;
let MUTE=0;
if(typeof fxShow==='function'){const _fx=fxShow;fxShow=function(){if(MUTE)return;return _fx.apply(this,arguments)}}
const cnt=()=>SC?SC.events.length+(SC.dev?Object.keys(SC.dev).length:0):0;
const nameOf=k=>{const b=[...document.querySelectorAll('#ivs .iv')].find(b=>b.dataset.i===k);return(typeof TRN!=='undefined'&&TRN[k])||(b?b.textContent.trim():k)};
{const _iv=intervene;intervene=function(k){const S=SC;if(!S)return _iv.apply(this,arguments);
 const auto=typeof AUTOJ==='undefined'||AUTOJ;const name=nameOf(k);
 if(auto)safe(()=>{paint();applyMass(true)});
 const t0=S.t,m0=safe(()=>trMetrics(),''),n0=cnt(),nl=S.log.length,preRef=TREAT.pre,pre=trSnap();
 let r;MUTE++;try{r=_iv.apply(this,arguments)}finally{MUTE--}
 if(!SC||SC!==S)return r;
 const given=cnt()!==n0;
 const msgs=S.log.slice(nl).map(x=>x[1]).filter(Boolean);
 if(given&&!MUTE)BACK=null;
 if(given){if(!TREAT.pre||TREAT.pre===preRef){TREAT.pre=pre;TREAT.k=k;TREAT.post=null;TREAT.cmp=false}STACK.push({pre,t:t0,k,name,nl});undoBar()}
 if(!auto)return r;
 /* the emergency scenarios do not skip ahead on their own: jump to when the effect shows */
 if(given&&S.kind==='emerg'&&!EMTEST.test(k)&&EMJ[S.type]&&S.t===t0)setT(Math.min(S.tmax,t0+EMJ[S.type]));
 const t1=S.t;let mW=safe(()=>trMetrics(),''),mWo=null;
 if(given)safe(()=>{const post=trSnap(),LOG=S.log.slice();trLoad(TREAT.pre);S.t=t1;paint();applyMass(true);mWo=trMetrics();trLoad(post);S.log=LOG;setT(t1);mW=trMetrics()});
 const what=msgs.map(m=>m.startsWith(name+':')?m.slice(name.length+1).trim():m).join(' ');
 if(!given){const again=/already/i.test(what)&&isOn(k);if(!again)tell(k,'bad');card({cls:again?'flat':'bad',title:(again?'':'✕ ')+E(name)+` <small>${again?'already given':'Not given: wrong for this patient'}</small>`,sum:E(what||'Nothing changed: this step was not carried out.'),det:'',cmp:false});return r}
 const ch=diffs(mWo,mW),mean=t1!==t0?diffs(m0,mWo):[];
 const skip=t1!==t0?`<div><span class="k">Time:</span> given at ${E(T(t0))}. It takes time to work, so the clock moved to ${E(T(t1))} to show the result. Drag the timeline back to compare, or tap Undo to go back.</div>`:'';
 const wd=what?`<div><span class="k">What it does:</span> ${E(what)}</div>`:'';
 const mn=mean.length?`<div><span class="k">Meanwhile, the disease on its own</span> (happens with or without this treatment, from ${E(T(t0))} to ${E(T(t1))}): ${mean.map(fmtD).join(' · ')}</div>`:'';
 const late=S.kind==='ischemic'&&num(m0,/core (\d+)/)>30;
 if(ch.length){const lk=look(k,S),wr=worse(k,ch);tell(k,wr?'bad':'ok');
  card({cls:wr?'bad':'',title:(wr?'✕ ':'✓ ')+E(name)+` <small>${wr?'Made this patient worse. ':''}${E(T(t0))}${t1!==t0?' → '+E(T(t1)):''}</small>`,
   sum:'With vs without it at '+E(T(t1))+': '+ch.slice(0,3).map(fmtD).join(' · ')+(ch.length>3?' …':''),
   det:(ch.length>3?`<div><span class="k">All changes:</span> ${ch.map(fmtD).join(' · ')}</div>`:'')+(lk?`<div><span class="k">On the brain:</span> ${E(lk)}</div>`:'')+wd+mn+skip,cmp:true})}
 else{const y=why(k,S,mW,given,late),nn=USELESS.test(y)&&!/^(hob|icp)$/.test(k);tell(k,nn?'bad':'ok');
  const cut=phone()&&y.length>150?y.indexOf('. ')+1:0,y1=cut>0?y.slice(0,cut):y,y2=cut>0?y.slice(cut).trim():'';
  card({cls:nn?'bad':'flat',title:(nn?'✕ ':'✓ ')+E(name)+` <small>${nn?'Does not help at this moment':'given, no visible change'}</small>`,
   sum:'<b>Why nothing changed:</b> '+E(y1),
   det:(y2?`<div>${E(y2)}</div>`:'')+wd+mn+skip+`<div><span class="k">Now:</span> ${E(mW)}</div>`,cmp:true})}
 undoBar();return r}}

/* the guide forgets the steps of a treatment that was taken back; it only moves if it was showing one of them */
function dropSteps(k){if(typeof TOUR==='undefined'||!TOUR.steps.length)return;const cur=TOUR.steps[TOUR.i];TOUR.steps=TOUR.steps.filter(s=>!(s.proc&&s.pk===k));if(!TOUR.on)return;
 const i=TOUR.steps.indexOf(cur);if(i>=0){TOUR.i=i;return}
 const mi=TOUR.steps.findIndex(s=>s.menu);setTimeout(()=>tourGo(mi>=0?mi:Math.max(0,TOUR.steps.length-1)),30)}
/* ---------- 6. undo that really undoes ---------- */
function undo(){const S=SC;if(!S||!STACK.length){if(typeof TREAT!=='undefined'&&TREAT.pre&&S){/* fall back to the old single step */}return'Nothing to undo.'}
 safe(()=>trEndCompare());const e=STACK.pop();
 trLoad(e.pre);if(S.log.length>e.nl)S.log.length=e.nl;setT(e.t);safe(()=>applyMass(true));safe(()=>devSync());
 const top=STACK[STACK.length-1];TREAT.pre=top?top.pre:null;TREAT.k=top?top.k:null;TREAT.post=null;TREAT.cmp=false;safe(()=>trBadge(null));
 dropSteps(e.k);
 DIRTY=CLDIRTY=true;safe(()=>buildIVs());undoBar();
 const m=safe(()=>trMetrics(),'');
 card({cls:'undo',title:'↺ Undone: '+E(e.name),sum:`The patient is back to ${E(T(e.t))}, as if it was never given${m?': '+E(m):''}.`,det:'',cmp:false});
 return'Undone: '+e.name+'. Back to '+T(e.t)+'.'}
trUndo=undo;

/* ---------- 6b. tap a lit treatment again to take just that one back ----------
   The case is rebuilt from the moment before it was given, and every later treatment is given again at its own time, so
   the others stay. The clock stays where it is unless it was the last one given (then it is a plain undo). */
const DEVOF={evd:'evd',icp:'bolt',ld:'ld',burr:'sdd',dhc:'dhc',cplasty:'cplasty'};
const isOn=k=>!!SC&&SC.events.some(e=>e.type===k);
const strip=(o,k)=>{o.events=o.events.filter(e=>e.type!==k);if(DEVOF[k]&&o.dev)delete o.dev[DEVOF[k]]};
const KEEP=['level','open','blocked','bedErr'];
/* everything needed to return to this exact moment */
const keepAll=()=>({s:trSnap(),log:SC.log.slice(),t:SC.t,st:STACK.slice(),S:SC});
function bringBack(b){const S=SC;if(!S||b.S!==S)return false;trLoad(b.s);S.log=b.log.slice();STACK.length=0;STACK.push(...b.st);setT(b.t);relink();return true}
function relink(){const top=STACK[STACK.length-1];TREAT.pre=top?top.pre:null;TREAT.k=top?top.k:null;TREAT.post=null;TREAT.cmp=false;safe(()=>trBadge(null));
 safe(()=>EVDX.uiSync());safe(()=>applyMass(true));safe(()=>devSync());DIRTY=CLDIRTY=true;safe(()=>buildIVs())}
/* remove one treatment, wherever it is in the order, and leave the clock where it is */
function without(k){const S=SC,now=S.t,evd=S.dev&&S.dev.evd?Object.assign({},S.dev.evd):null;let i=-1;STACK.forEach((e,j)=>{if(e.k===k)i=j});
 if(i<0){/* part of the case from the start */strip(S,k);for(const e of STACK)strip(e.pre,k);simulate()}
 else{const e0=STACK[i],later=STACK.slice(i+1).filter(e=>!(k==='dhc'&&e.k==='cplasty'));
  trLoad(e0.pre);if(S.log.length>e0.nl)S.log.length=e0.nl;STACK.length=i;
  const a=AUTOJ,p=PROCX;AUTOJ=false;PROCX=true;MUTE++;
  try{for(const e of later){if(isOn(e.k)&&!REPEAT.has(e.k))continue;S.t=e.t;safe(()=>{paint();applyMass(true)});intervene(e.k)}}finally{AUTOJ=a;PROCX=p;MUTE--}
  if(evd&&S.dev&&S.dev.evd&&S.dev.evd.t===evd.t)for(const x of KEEP)if(x in evd)S.dev.evd[x]=evd[x]}
 setT(now);relink()}
let BACK=null; /* the last treatment taken back, so it can be put back */
function putBack(){const b=BACK;BACK=null;if(!b||!bringBack(b)){undoBar();return}undoBar();
 card({cls:'',title:'✓ Put back: '+E(b.name),sum:'Everything is as it was before you took it away.',det:'',cmp:false})}
function takeBack(k){const S=SC;if(!S)return;tell(k,'');safe(()=>trEndCompare());const name=nameOf(k),b=Object.assign(keepAll(),{name});
 let i=-1;STACK.forEach((e,j)=>{if(e.k===k)i=j});
 if(i>=0&&i===STACK.length-1){BACK=b;undo();return}
 const had=STACK.map(e=>e.k),m0=safe(()=>trMetrics(),''),now=S.t;
 without(k);if(i<0)S.log.push([now,'Taken back: '+name+'.']);
 dropSteps(k);
 BACK=b;undoBar();
 const again=isOn(k),dose=again&&REPEAT.has(k),lost=[...new Set(had)].filter(x=>x!==k&&!isOn(x)).map(nameOf),ch=diffs(m0,safe(()=>trMetrics(),''));
 card({cls:'undo',title:(dose?'↺ One dose taken back: ':again?'↺ Still needed: ':'↺ Taken back: ')+E(name),sum:(dose?'The earlier dose stays. Tap again to take that one back too.':again?'Another treatment you gave needs this one first, so it was given again. Take that one back too.':(ch.length?'Without it at '+E(T(now))+': '+ch.slice(0,3).map(fmtD).join(' · ')+'.':'The numbers at this moment do not change.')+(isAny()?' The other treatments stay.':''))+(lost.length?' Also removed, because it depended on it: '+E(lost.join(', '))+'.':''),det:'',cmp:false})}
const listed=()=>[...document.querySelectorAll('#ivs .iv')].map(b=>b.dataset.i).filter(isOn);
const isAny=()=>listed().length>0;
/* what a treatment that is already running is doing right now: the numbers with it and without it */
function effect(k){const S=SC;if(!S)return;safe(()=>trEndCompare());const name=nameOf(k),b=keepAll(),pres=STACK.map(e=>[e,e.pre]),at=Math.min(...S.events.filter(e=>e.type===k).map(e=>e.t)),own=STACK.some(e=>e.k===k);
 for(const e of STACK)e.pre=JSON.parse(JSON.stringify(e.pre));
 const mW=safe(()=>trMetrics(),'');let mO=mW;try{without(k);mO=safe(()=>trMetrics(),mW)}finally{for(const [e,p] of pres)e.pre=p;bringBack(b);undoBar()}
 const ch=S.t<at?[]:diffs(mO,mW),lk=look(k,S);
 card({cls:ch.length?'':'flat',title:'✓ '+E(name)+` <small>${own?'given':'given before this case opened,'} ${E(T(at))}</small>`,
  sum:S.t<at?'The timeline is before this was given, so it is not doing anything yet. Drag it past '+E(T(at))+'.':ch.length?'Without → with it at '+E(T(S.t))+': '+ch.slice(0,3).map(fmtD).join(' · '):'<b>Why the numbers do not change:</b> '+E(why(k,S,mW,true,false)),
  det:ch.length?(ch.length>3?`<div><span class="k">All changes:</span> ${ch.map(fmtD).join(' · ')}</div>`:'')+(lk?`<div><span class="k">On the brain:</span> ${E(lk)}</div>`:''):'',cmp:false,tb:k})}
const REPEAT={has:k=>(k==='osm'||k==='hts')&&!!SC&&SC.kind!=='emerg'};   /* these can be given more than once: "Another dose" below the list */
txTap=function(k){if(isOn(k))takeBack(k);else intervene(k)};

/* Undo button above the treatment list */
let ALLTX=false;
function undoBar(){let b=q('#txUndoBar');const iv=q('#ivs');if(!iv)return;
 if(!b){b=document.createElement('div');b.id='txUndoBar';iv.parentNode.insertBefore(b,iv);
  b.addEventListener('click',ev=>{const x=ev.target.closest('button');if(!x)return;const k=x.dataset.k;
   ({eff:()=>effect(k),off:()=>takeBack(k),more:()=>{ALLTX=!ALLTX;undoBar()},dose:()=>intervene(k),back:putBack})[x.dataset.a]()})}
 if(BACK&&BACK.S!==SC)BACK=null;
 const on=SC?listed():[],when=k=>Math.min(...SC.events.filter(e=>e.type===k).map(e=>e.t)),ord=k=>{let i=-1;STACK.forEach((e,j)=>{if(e.k===k)i=j});return i};
 on.sort((x,y)=>ord(y)-ord(x)||when(y)-when(x)); /* newest first */
 const N=phone()?2:3,show=ALLTX?on:on.slice(0,N);b.style.display=on.length||BACK?'block':'none';
 const h=(on.length?'<b class="gs">Given so far</b>':'')+show.map(k=>`<span class="gv${window.TXP&&TXP.get(k)==='bad'?' no':''}"><span class="gn">${window.TXP&&TXP.get(k)==='bad'?'✕':'✓'} ${E(nameOf(k))} <small>${ord(k)<0?'before the case':E(T(when(k)))}</small></span><button type="button" class="vb sm" data-a="eff" data-k="${k}" title="What it is doing right now: the numbers with and without it">Effect</button>${REPEAT.has(k)?`<button type="button" class="vb sm" data-a="dose" data-k="${k}">＋ Dose</button>`:''}<button type="button" class="vb sm" data-a="off" data-k="${k}">↺ Undo</button></span>`).join('')
  +(on.length>N?`<button type="button" class="vb sm" data-a="more">${ALLTX?'Show fewer':'Show all ('+on.length+')'}</button>`:'')+(BACK?`<button type="button" class="vb sm" data-a="back">⟳ Put ${E(BACK.name)} back</button>`:'');
 if(b.__h!==h){b.__h=h;b.innerHTML=h}}
{const _b=buildIVs;buildIVs=function(){const r=_b.apply(this,arguments);safe(undoBar);return r}}

{const _r=reset;reset=function(){STACK.length=0;const r=_r.apply(this,arguments);undoBar();const d=q('#fxBan');if(d)d.style.display='none';return r}}
{const _s=start;start=function(){STACK.length=0;const d=q('#fxBan');if(d)d.style.display='none';const r=_s.apply(this,arguments);undoBar();return r}}

/* ---------- 7. guide card folds to its title bar ---------- */
(()=>{const th=q('#tour .th'),c=q('#tourC');if(!th||!c||q('#tourFold'))return;const b=document.createElement('button');b.className='vb sm';b.id='tourFold';b.setAttribute('aria-label','Fold guide');
 const set=()=>{const f=q('#tour').classList.contains('fold');b.textContent=f?'▸':'▾';b.title=f?'Show the guide text':'Fold the guide to its title'};set();
 b.onclick=e=>{e.stopPropagation();q('#tour').classList.toggle('fold');set()};th.insertBefore(b,c)})();
})();
