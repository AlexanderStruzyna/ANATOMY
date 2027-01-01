/* ===== cases5.js: ICU staples the brain simulator was missing (2026-12-20).
   A new group, "Alcohol withdrawal and delirium": alcohol withdrawal through to delirium tremens, a withdrawal
   seizure, CAM-ICU positive hyperactive delirium after surgery, and hypoactive delirium in sepsis.
   Two new engine types, 'awd' and 'del', with their own time course, scores (CIWA-Ar, RASS, CAM-ICU), vitals,
   treatments and suggested views. US English and US units (glucose in mg/dL) throughout.
   Guidance used: ASAM 2020 alcohol withdrawal management, SCCM PADIS 2018 (pain, agitation, delirium, immobility,
   sleep), the CAM-ICU and ICDSC tools, Royal College / EFNS thiamine guidance for Wernicke encephalopathy. ===== */
(()=>{
if(typeof PRE!=='object'||typeof KIND!=='object'||typeof EMIV!=='object')return;
const A=(summary,findings,teaching)=>({summary,findings,teaching});
const Q=(topic,q,right,wrong,why,ww)=>[topic,q,right,wrong,why,ww];

/* ---------- treatments ---------- */
const NEWIV=[['ciwaS','Score the withdrawal (CIWA-Ar) now and hourly'],['thiam','Thiamine 500 mg IV three times a day (before glucose)'],
 ['glucoseD','Check glucose; dextrose AFTER thiamine if low'],['benzoLoad','Benzodiazepine, front-loaded (diazepam 10 to 20 mg IV, repeated)'],
 ['phenob','Phenobarbital for resistant withdrawal'],['dexmed','Dexmedetomidine as an adjunct (not alone)'],['mgk','Replace magnesium, potassium and phosphate'],
 ['ctHd','CT head (fall, focal signs or no improvement)'],['eegD','EEG if the patient does not wake after a seizure'],
 ['camS','Screen with CAM-ICU (after setting the RASS)'],['rassS','Set the sedation target (RASS 0 to -1)'],
 ['stopDel','Stop the deliriogenic drugs (benzodiazepines, anticholinergics)'],['treatCause','Treat the cause: infection, hypoxia, pain, retention, constipation, withdrawal'],
 ['mobilD','Early mobilization and daily sedation interruption'],['sleepD','Protect sleep: lights, noise, no night procedures'],
 ['reorient','Reorient: glasses, hearing aids, clock, family, daylight'],['painD','Treat pain first (opioid-sparing, scheduled acetaminophen)'],
 ['haloD','Low-dose antipsychotic ONLY for distressing hallucinations or unsafe agitation']];
for(const x of NEWIV)if(!EMIV.some(e=>e[0]===x[0]))EMIV.push(x);

/* ---------- time courses ---------- */
const AWD={unitMin:60,tmax:96,speeds:[[0.5,'30 min / s'],[2,'2 h / s'],[6,'6 h / s']],sp:2,iv:EMIV};
const DEL={unitMin:60,tmax:120,speeds:[[1,'1 h / s'],[4,'4 h / s'],[12,'12 h / s']],sp:4,iv:EMIV};
/* both types run on the shared emergency engine (KIND.emerg), with their own clock below */

/* ---------- the models ---------- */
const emT2=k=>{const e=SC&&SC.events.find(x=>x.type===k);return e?e.t:Infinity};
const on2=(k,t)=>emT2(k)<=t;
function awdState(t){const S=SC,o={};
 const tb=Math.min(emT2('benzoLoad'),emT2('phenob')),tp=emT2('phenob');
 /* untreated severity: tremor and anxiety from 6 h, peak between 48 and 72 h, settling by 96 h */
 const raw=Math.min(1,0.15+0.85*sm(6,56,t))*(1-0.55*sm(76,120,t));
 const treat=tb<Infinity?(1-0.72*sm(tb,tb+6,t))*(tp<Infinity?1-0.2*sm(tp,tp+6,t):1):1;
 o.sev=Math.max(0.04,raw*treat);o.tb=tb;
 /* delirium tremens needs severe untreated withdrawal past about 48 h */
 o.dt=t>44&&o.sev>0.62;
 o.szRisk=(S.sz?sm(8,16,t)*(1-sm(40,56,t)):0.25*o.sev)*(tb<t?0.15:1);
 o.sz=!!(S.sz&&t>=(S.szAt||12)&&t<(S.szAt||12)+0.08&&!on2('benzoLoad',t));
 o.ciwa=Math.round(4+o.sev*(o.dt?34:26));
 o.hr=Math.round(78+70*o.sev);o.sbp=Math.round(126+54*o.sev);o.temp=+(36.9+1.6*o.sev*(o.dt?1:0.5)).toFixed(1);
 o.gcs=o.sz?7:o.dt?13:15;o.rass=o.dt?3:o.sev>0.5?2:o.sev>0.25?1:0;
 o.icp=11;o.flow=1;o.vent=1;
 o.wern=!on2('thiam',t)&&on2('glucoseD',t)&&emT2('glucoseD')<emT2('thiam');
 o.lowMg=!on2('mgk',t);
 return o}
function delState(t){const S=SC,o={};
 const tc=emT2('treatCause'),ts=emT2('stopDel'),tm=emT2('mobilD'),tsl=emT2('sleepD'),tr=emT2('reorient'),tpn=emT2('painD');
 const bundle=[ts,tm,tsl,tr,tpn].filter(x=>x<t).length;
 const cause=tc<t?1:0;
 /* delirium lasts while the cause and the risk factors are untreated */
 const base=Math.min(1,0.35+0.65*sm(0,24,t));
 o.sev=Math.max(0.05,base*(1-0.5*cause)*(1-0.11*bundle));
 o.cam=o.sev>0.35;o.bundle=bundle;o.cause=cause;
 o.rass=S.hypo?(o.sev>0.6?-3:o.sev>0.35?-2:-1):(o.sev>0.6?3:o.sev>0.35?2:0);
 o.att=Math.round(10-7*o.sev);          /* letters correct out of 10 in the attention test */
 o.hr=Math.round(S.hypo?84+18*o.sev:96+34*o.sev);
 o.sbp=Math.round(S.hypo?104+10*o.sev:138+26*o.sev);
 o.temp=+((S.hypo?37.8:37.0)+0.5*o.sev).toFixed(1);
 o.gcs=S.hypo?(o.sev>0.6?11:14):14;o.icp=11;o.flow=1;o.vent=1;
 o.days=Math.round(1+3*o.sev);
 return o}
{const _es=emState;emState=function(t){const T=SC&&SC.type;if(T==='awd')return awdState(t);if(T==='del')return delState(t);return _es(t)}}
const isNew=()=>!!(SC&&(SC.type==='awd'||SC.type==='del'));

/* ---------- what each treatment does ---------- */
Object.assign(EMSG,{
 ciwaS:t=>{const st=awdState(t);return'CIWA-Ar '+st.ciwa+' ('+(st.ciwa>=20?'severe: treat now and score hourly':st.ciwa>=10?'moderate: give a benzodiazepine':'mild: observe')+'). The score is only valid in a patient who can answer questions: in delirium or on a ventilator use a sedation scale and fixed or front-loaded dosing instead.'},
 thiam:'Thiamine 500 mg IV three times a day for 2 to 3 days, then 250 mg daily. Give it before or with any glucose: carbohydrate without thiamine can precipitate Wernicke encephalopathy.',
 glucoseD:t=>on2('thiam',t)?'Glucose checked and corrected after thiamine: the right order.':'Glucose given before thiamine. In a malnourished drinker this can tip a borderline patient into Wernicke encephalopathy (confusion, eye movement signs, ataxia). Give thiamine now.',
 benzoLoad:t=>t<36?'Benzodiazepine front-loaded early: the severity curve flattens, and the risk of seizure and delirium tremens falls sharply.':'Benzodiazepine given late, once delirium is established: it still works, but it now takes much larger doses and the patient has already been through the seizure window.',
 phenob:'Phenobarbital added: it acts on a different part of the GABA-A receptor and does not depend on benzodiazepine binding, so it works in resistant withdrawal. Watch for over-sedation and have an airway plan.',
 dexmed:'Dexmedetomidine calms the autonomic storm but does NOT prevent seizures or treat the withdrawal: use it only alongside a benzodiazepine or phenobarbital.',
 mgk:'Magnesium, potassium and phosphate replaced. Potassium will not stay up until magnesium is replaced, and low phosphate after refeeding causes weakness and arrhythmia.',
 ctHd:'CT head: looking for the subdural hematoma, contusion or bleed that the fall or the drinking may have caused, especially with focal signs or a patient who is not improving.',
 eegD:'Continuous EEG: after a withdrawal seizure a patient who does not wake within 20 to 30 minutes may be in nonconvulsive status epilepticus.',
 camS:t=>{const st=delState(t);return'CAM-ICU '+(st.cam?'POSITIVE':'negative')+': feature 1 acute change or fluctuation '+(st.cam?'present':'absent')+', feature 2 inattention '+st.att+'/10 letters correct, feature 3 RASS '+st.rass+', feature 4 disorganized thinking '+(st.cam?'present':'absent')+'. Features 1 and 2 plus 3 or 4 make it positive.'},
 rassS:'Sedation target set at RASS 0 to -1 (awake and calm). Deep sedation adds days of delirium and days on the ventilator.',
 stopDel:'Benzodiazepines, anticholinergics and the night-time sedative stopped. Benzodiazepines are the one drug class clearly shown to cause ICU delirium (the exception is alcohol or sedative withdrawal, where they are the treatment).',
 treatCause:'The cause is treated: infection, hypoxia, low glucose, electrolytes, pain, urinary retention, constipation, drugs and withdrawal. Delirium is a symptom of something, and "brain failure" has a cause list like any other organ failure.',
 mobilD:'Early mobilization with a daily sedation interruption: the one intervention shown to shorten delirium (Schweickert 2009). Sit out, stand, walk, even on the ventilator.',
 sleepD:'Sleep protected: lights down and noise down at night, no routine night-time blood draws or baths, daylight in the morning. Melatonin has not been shown to prevent delirium, but the routine itself helps.',
 reorient:'Glasses and hearing aids back on, a clock and a calendar in view, family at the bedside. Simple, and in the ABCDEF bundle it is the part most often forgotten.',
 painD:'Pain treated first and assessed with a validated tool (CPOT or BPS in a patient who cannot report): untreated pain looks exactly like agitated delirium, and treating it reduces the sedative needed.',
 haloD:'A low-dose antipsychotic may make distressing hallucinations or unsafe agitation manageable, but trials (MIND-USA, HOPE-ICU, AID-ICU) show it does not shorten delirium or save lives. Check the QTc and stop it when the agitation settles. It is the wrong drug in alcohol withdrawal, which needs a GABA drug.'});

/* ---------- the Clinical tab ---------- */
const row=(a,b)=>`<tr><td>${esc(a)}</td><td class="n">${esc(b)}</td></tr>`;
{const _c=clinical;clinical=function(){if(!isNew())return _c();
 const S=SC,T=S.type,t=S.t,st=emState(t),el=$('#clin');const vit=[],img=[],tx=[],notes=[];
 vit.push(vitBox('BP',st.sbp+'/'+Math.round(st.sbp*0.6),st.sbp>170?'bad':st.sbp>150?'warn':''),vitBox('HR',st.hr,st.hr>130?'bad':st.hr>110?'warn':''),
  vitBox('Temp',(st.temp*1.8+32).toFixed(1)+' °F',st.temp>38.3?'warn':''),vitBox('RASS',(st.rass>0?'+':'')+st.rass,Math.abs(st.rass)>2?'warn':''));
 if(T==='awd'){
  img.push(['Hours since the last drink',Math.round(t)+' h'],['CIWA-Ar',st.ciwa+(st.ciwa>=20?' (severe)':st.ciwa>=10?' (moderate)':' (mild)')],
   ['Stage',t<6?'Not yet withdrawing':t<24?'Tremor, sweating, anxiety (6 to 24 h)':t<48?'Seizure window and alcoholic hallucinosis (12 to 48 h)':st.dt?'Delirium tremens (48 to 96 h)':'Past the peak, settling'],
   ['Benzodiazepine given',st.tb<Infinity?fmtT(st.tb):'not yet'],['Magnesium',st.lowMg?'1.2 mg/dL (low)':'2.1 mg/dL (replaced)'],['Glucose','96 mg/dL']);
  tx.push('Thiamine 500 mg IV three times a day before or with any glucose, plus magnesium, potassium and phosphate.',
   'Symptom-triggered benzodiazepines (CIWA-Ar) in a patient who can answer questions; front-loaded or fixed dosing in delirium, in a ventilated patient, or in anyone with a seizure history.',
   'Diazepam 10 to 20 mg IV every 10 to 15 minutes until calm (lorazepam if there is liver failure: no active metabolites).',
   'Phenobarbital, alone or added, for resistant withdrawal; dexmedetomidine or propofol only as adjuncts.',
   'Look for what else the drinking or the fall has caused: head injury, infection, pancreatitis, hypoglycemia, Wernicke encephalopathy, arrhythmia.');
  notes.push('What else could it be? Sepsis and meningitis, thyroid storm, sympathomimetic or anticholinergic poisoning, serotonin syndrome, neuroleptic malignant syndrome, hepatic encephalopathy, hypoglycemia, a subdural hematoma after a fall, and nonconvulsive status epilepticus. The timing after the last drink, the coarse tremor, the sweating and the visual hallucinations with a clear history of heavy drinking point to withdrawal.');
  if(st.wern)notes.push('Glucose was given before thiamine: watch now for confusion, nystagmus or an eye movement palsy and ataxia. Give thiamine 500 mg IV immediately.');
  if(st.dt)notes.push('Delirium tremens: disoriented, hallucinating, febrile and tachycardic. Untreated mortality is about 15%; treated it is 1 to 4%. These patients need the ICU, large benzodiazepine doses and an airway plan.');
  if(st.sz)notes.push('Generalized tonic-clonic seizure now. Most withdrawal seizures are brief and self-limiting: protect the airway, give a benzodiazepine, and do not start a long-term antiepileptic. Phenytoin does not prevent withdrawal seizures.');
 } else {
  img.push(['Hours in the ICU',Math.round(t)+' h'],['CAM-ICU',st.cam?'POSITIVE':'negative'],['Attention (letters correct)',st.att+'/10'],
   ['Motor subtype',S.hypo?'Hypoactive (quiet, withdrawn: the most common and the most often missed)':'Hyperactive (agitated, pulling at lines)'],
   ['Bundle elements done',st.bundle+'/5'],['Cause treated',st.cause?'yes':'not yet'],['Expected duration at this rate',st.days+' days']);
  tx.push('Set a light sedation target (RASS 0 to -1), screen with CAM-ICU or ICDSC at least every shift, and record the motor subtype.',
   'Work the ABCDEF bundle: Assess and treat pain, Both awakening and breathing trials, Choice of sedation (avoid benzodiazepines), Delirium monitoring, Early mobility, Family engagement.',
   'Find and fix the cause: infection, hypoxia, hypoglycemia, electrolytes, pain, urinary retention, constipation, drugs (benzodiazepines, anticholinergics, steroids), and alcohol or sedative withdrawal.',
   'No drug has been shown to prevent or shorten delirium. Antipsychotics are for distressing hallucinations or unsafe agitation only, in the lowest dose, with the QTc checked and stopped on the way out of the ICU.',
   'Dexmedetomidine rather than a benzodiazepine or propofol for a ventilated patient who needs sedation, and for agitation that prevents extubation.');
  notes.push('What else could it be? Delirium is a diagnosis of exclusion while the cause is hunted. Consider stroke, nonconvulsive status epilepticus, Wernicke encephalopathy, hepatic or uremic encephalopathy, hypoglycemia, hypoxia, hypercapnia, sepsis, meningitis, drug withdrawal and drug effects. Dementia and depression look like hypoactive delirium, but they do not come on in a day and the attention test is usually normal in depression.');
  if(S.hypo)notes.push('Hypoactive delirium is about 3 in 4 ICU cases and is the one that goes unnoticed. It carries a worse outcome than the agitated kind: without a screening tool it is simply recorded as "sleepy".');
  if(st.bundle<3)notes.push('Most of the bundle is still undone: this is where the days of delirium come from.');
 }
 let h=`<div class="sum"><b>${esc(S.title)}</b><span class="note">${esc(fmtT(t))}</span></div>`;
 if(S.ai&&S.ai.summary)h+=`<p class="sum">${esc(S.ai.summary)}</p>`;
 h+=`<h2>Vitals and scores</h2><div class="vit">${vit.join('')}</div>`;
 h+=`<h2>Numbers and scores</h2><table>${img.map(([a,b])=>row(a,b)).join('')}</table>`;
 if(S.ai&&S.ai.findings)h+=`<h2>What you see in the patient</h2><ul class="l">${S.ai.findings.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
 h+=`<h2>Treatment</h2><ul class="l">${tx.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
 for(const n of notes)h+=`<p class="sum">${esc(n)}</p>`;
 if(S.ai&&S.ai.teaching)h+=`<h2>Teaching points</h2><ul class="l">${S.ai.teaching.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
 if(S.log.length)h+=`<h2>What happened</h2><ul class="l">${S.log.map(([lt,x])=>`<li><b>${esc(fmtT(lt))}</b> ${esc(x)}</li>`).join('')}</ul>`;
 el.innerHTML=h}}

/* ---------- suggested views ---------- */
{const _ts=tourSteps;tourSteps=function(){if(!isNew())return _ts();const S=SC,st=[];
 const sv=(t,x,go,time)=>st.push({t,at:time==null?S.t:Math.min(time,S.tmax),go,x:()=>x});
 if(S.type==='awd'){
  sv('Where withdrawal comes from','Alcohol enhances GABA-A and blocks NMDA receptors. Months of drinking leave fewer GABA-A receptors and more NMDA receptors, so when the alcohol stops the brain is left excited and unopposed: tremor, sweating, tachycardia, seizures and finally delirium.',()=>{setOpacity(1);fly(Math.PI/2,1.4,26,V(0,-1,0))},6);
  sv('The seizure window','Between 12 and 48 hours the threshold is at its lowest. Most withdrawal seizures are brief, generalized and come in ones or twos. A benzodiazepine given early moves the whole curve down.',()=>{angView&&angView('cor')},24);
  sv('Mammillary bodies and thiamine',"Thiamine runs the enzymes of glucose metabolism. Without it the mammillary bodies, medial thalamus and periaqueductal gray are damaged first: confusion, eye movement signs and ataxia (Wernicke), then the memory loss of Korsakoff. Give thiamine before glucose.",()=>{setOpacity(0.35);fly(0,1.25,22,V(0,-2.6,0))},48);
  sv('Delirium tremens','Past 48 hours, untreated: disoriented, hallucinating, febrile, tachycardic. Compare giving the benzodiazepine at 8 hours with giving it now.',()=>{setOpacity(1);fly(0,1.2,28,V(0,-1,0))},60);
 } else {
  sv('Delirium is brain failure','Inflammation, poor perfusion, drugs and sleep loss disturb acetylcholine and dopamine signaling across the frontal lobes, thalamus and attention networks. Nothing shows on a scan: the diagnosis is made at the bedside with a tool.',()=>{setOpacity(1);fly(Math.PI/2,1.4,26,V(0,-1,0))},6);
  sv('Attention lives here','The frontal and parietal attention networks and the thalamus hold attention. Inattention, feature 2 of CAM-ICU, is the heart of the diagnosis: ask the patient to squeeze on the letter A in SAVEAHAART.',()=>{angView&&angView('ax')},24);
  sv('What the bundle changes','Light sedation, no benzodiazepines, pain treated, daily awakening, early mobility, family at the bedside, sleep protected. Turn the elements on and watch the expected duration fall.',()=>{setOpacity(1);fly(0,1.2,28,V(0,-1,0))},48);
 }
 return st}}

/* ---------- the cases ---------- */
const MORE5=[
 ['eawd','Alcohol withdrawal to delirium tremens (day 3)',Object.assign({kind:'emerg',type:'awd',ivk:['ciwaS','thiam','glucoseD','benzoLoad','phenob','dexmed','mgk','ctHd'],
  ai:A('A 56-year-old builder was admitted 3 days ago after a fall at work and has had nothing to drink since; he normally drinks a bottle of vodka a day. Through today he has become tremulous, drenched in sweat and now frankly confused, picking at the bed sheets and seeing insects on the wall.',
   ['Coarse tremor, sweating, heart rate 140s, blood pressure 170/100, temperature 101.1 °F (38.4 °C)','Disoriented in time and place, visual hallucinations, fluctuating through the day','Magnesium 1.2 mg/dL, potassium 3.1 mEq/L, platelets 108, MCV 104','Bruising over the right temple from the fall, no focal neurological signs'],
   ['Timeline from the last drink: tremor and anxiety at 6 to 24 h, seizures at 12 to 48 h, alcoholic hallucinosis at 12 to 24 h with a clear sensorium, delirium tremens at 48 to 96 h with confusion, fever and a heart rate over 120.','Alcohol enhances GABA-A and blocks NMDA receptors; chronic use down-regulates GABA-A and up-regulates NMDA, so stopping leaves an excited brain.','Benzodiazepines are the treatment because they replace what the brain is missing. Antipsychotics lower the seizure threshold and do not treat withdrawal.','Thiamine before glucose, always, and replace magnesium or potassium will not stay up.','Untreated delirium tremens kills about 15% of patients; with treatment, 1 to 4%.']),
  cq:[Q('Alcohol withdrawal','A patient 72 hours from his last drink is confused, febrile and tachycardic with visual hallucinations. First-line treatment:','Benzodiazepines, escalated until he is calm',['Haloperidol 5 mg IV, repeated each hour','Dexmedetomidine alone','Clonidine and reassurance'],'Benzodiazepines replace the missing GABA effect and are the only class shown to cut mortality in delirium tremens. Antipsychotics and alpha-2 agonists treat the symptoms without treating the withdrawal. Full answer: Benzodiazepines, escalated until he is calm, with thiamine and electrolytes.',['It makes seizures more likely and does not treat the cause.','It calms, but by itself it does not prevent seizures.','It lowers only the pulse and the pressure. This state can kill.'])]},AWD)],

 ['eawsz','Withdrawal seizure at 24 hours in a younger drinker',Object.assign({kind:'emerg',type:'awd',sz:true,szAt:24,ivk:['ciwaS','glucoseD','thiam','benzoLoad','eegD','ctHd','mgk'],
  ai:A('A 34-year-old woman with a 10-year history of daily heavy drinking was admitted for cellulitis. Twenty-four hours after her last drink she has a generalized tonic-clonic seizure lasting 70 seconds on the hospital floor. She has never had a seizure before and takes no medicines.',
   ['One brief generalized seizure, then drowsy and confused, waking over 20 minutes','Tremor, sweating and a heart rate of 118 before the seizure; CIWA-Ar was 14 and nobody had treated it','Glucose 88 mg/dL, sodium 136 mEq/L, magnesium 1.3 mg/dL','No focal deficit; no head injury; no fever'],
   ['Withdrawal seizures peak at 12 to 48 hours, are generalized and brief, and come singly or in a short cluster; about a third of untreated patients go on to delirium tremens.','A benzodiazepine is both the treatment and the prevention. Phenytoin does not prevent withdrawal seizures and is not indicated.','Image the head after a first seizure with a fall, a focal deficit, anticoagulation, fever or failure to recover, and check glucose and sodium in every case.','If the patient does not wake within 20 to 30 minutes, think nonconvulsive status epilepticus and get an EEG.','What else could it be? Hypoglycemia, hyponatremia, a traumatic bleed, meningitis, a drug (tramadol, bupropion, isoniazid), eclampsia, and a first unprovoked epileptic seizure.']),
  cq:[Q('Seizures','Which drug prevents further alcohol withdrawal seizures?',"A benzodiazepine",['Phenytoin','Levetiracetam','Magnesium alone'],'Benzodiazepines prevent recurrence; phenytoin has repeatedly failed to in withdrawal seizures, because the mechanism is GABA, not a cortical focus. Full answer: A benzodiazepine, dosed by symptom score or front-loaded.',['Trials showed no benefit against these seizures.','It has not been shown to prevent them.','It is worth replacing when it is low, but by itself it does not prevent them.'])]},AWD)],

 ['ecam','CAM-ICU positive: agitated delirium after surgery',Object.assign({kind:'emerg',type:'del',ivk:['rassS','camS','painD','stopDel','treatCause','mobilD','sleepD','reorient','haloD'],
  ai:A('A 74-year-old man is on day 2 after an emergency laparotomy for a perforated diverticulum. He is extubated. Overnight he pulled out his nasogastric tube and tried to climb over the bed rail; this morning he is drowsy and says little. He has mild cognitive impairment at home, takes oxybutynin for his bladder, and has had midazolam for agitation twice overnight.',
   ['RASS +3 overnight, 0 to -1 this morning: fluctuating, which is feature 1','Squeezes on the wrong letters: 4 of 10 correct in the attention test','Disorganized thinking: says a stone floats on water','Not sleeping; no glasses or hearing aids on; catheter in and in pain on moving; last opened bowels 4 days ago'],
   ['CAM-ICU: feature 1 acute change or fluctuation, feature 2 inattention, plus feature 3 altered level of consciousness or feature 4 disorganized thinking. Features 1 and 2 are both required.','Set the RASS first: if the patient is RASS -4 or -5 the screen is not done, it is recorded as unarousable.','Risk factors you can change: benzodiazepines, anticholinergics (his oxybutynin), untreated pain, immobility, sleep loss, no glasses or hearing aids, constipation and retention.','The ABCDEF bundle, not a drug, is what shortens delirium. Every extra element done is linked with less delirium and fewer days on the ventilator.','Antipsychotics do not shorten delirium (the MIND-USA and AID-ICU trials); use the smallest dose only for distress or danger, check the QTc, and stop it before the ward.']),
  cq:[Q('Delirium','A patient is RASS -4 (no response to voice, movement to physical stimulation). What is the CAM-ICU result?','Not assessed: lighten the sedation first',['Negative: he has no acute change','Positive: he does not respond to voice','Positive only if the family agrees'],'CAM-ICU needs the patient to respond to voice. At RASS -4 or -5 record "unable to assess" and address the sedation first. Full answer: It is not assessed: the patient is too sedated. Lighten the sedation and screen again.',['A patient who does not answer cannot be called free of delirium.','No answer is not the same as confusion.','The test rests on the patient, not on the family.'])]},DEL)],

 ['ecamhypo','Quiet and withdrawn: hypoactive delirium in sepsis',Object.assign({kind:'emerg',type:'del',hypo:true,ivk:['rassS','camS','treatCause','stopDel','mobilD','reorient','sleepD','painD'],
  ai:A('An 81-year-old woman with a urinary tract infection and bacteremia is on day 3 in the ICU. She is quiet, lies still, and keeps her eyes closed unless spoken to. The nurses have recorded "sleepy, settled" for two shifts. Her daughter says she is normally sharp and does the crossword every morning.',
   ['RASS -2 to -3, slow to answer, 3 of 10 letters correct on the attention test: CAM-ICU positive','No agitation, no hallucinations, no tremor: nothing that looks like the textbook picture of delirium','Temperature 100.6 °F (38.1 °C), heart rate 96, blood pressure 108/62 on a low-dose vasopressor','Creatinine 1.8 mg/dL, sodium 131 mEq/L, glucose 118 mg/dL; a fentanyl infusion is running and she had lorazepam for an MRI yesterday'],
   ['About 3 in 4 ICU delirium is hypoactive, and without a screening tool most of it is missed and recorded as sedation.','Hypoactive delirium carries a worse outcome than the agitated kind: longer stay, more long-term cognitive impairment and higher mortality.','An acute change in attention in an older patient is delirium until proven otherwise; collateral history from a relative is often what makes the diagnosis.','Treat the cause: here sepsis, kidney function, sodium, the opioid infusion and the lorazepam. Then the bundle: light sedation, mobilize, glasses and hearing aids, daylight and sleep.','What else could it be? Dementia (slow, not fluctuating), depression (attention usually intact), stroke, nonconvulsive status epilepticus, uremic or hepatic encephalopathy, hypoglycemia, hypoxia, hypercapnia, drug effects and withdrawal.']),
  cq:[Q('Delirium','Which is the most common motor subtype of delirium in the ICU?','Hypoactive',['Hyperactive','Mixed','They occur equally'],'Hypoactive delirium accounts for roughly three quarters of ICU cases and is the easiest to miss, which is why routine screening is recommended. Full answer: Hypoactive: quiet, withdrawn and slow to attend, often recorded simply as sedated.',['It is the one that everybody notices, and this makes it seem more common than it is.','It is frequent, but not the most frequent.','They do not. One form is clearly ahead.'])]},DEL)]
];

PRE.icu=MORE5;
if(typeof GRPN==='object')GRPN.icu='Alcohol withdrawal and delirium';
function grp(g,label,after){const prev=document.querySelector(`#p-scen details.grp[data-g="${after}"]`)||document.querySelector('#pre-'+after);
 const ch=document.createElement('div');ch.className='chips';ch.id='pre-'+g;
 if(prev&&prev.tagName==='DETAILS'){const d=document.createElement('details');d.className='grp';d.dataset.g=g;d.innerHTML=`<summary>${esc(label)}<span class="cur"></span><span class="n">0</span></summary>`;d.appendChild(ch);prev.after(d);
  let open;try{open=new Set(JSON.parse(localStorage.getItem('grpOpen')||'[]'))}catch(e){open=new Set()}if(open.has(g))d.open=true;
  d.addEventListener('toggle',()=>{let o;try{o=new Set(JSON.parse(localStorage.getItem('grpOpen')||'[]'))}catch(e){o=new Set()}if(d.open)o.add(g);else o.delete(g);localStorage.setItem('grpOpen',JSON.stringify([...o]))})}
 else if(prev){const h=document.createElement('h2');h.textContent=label;prev.after(h);h.after(ch)}
 else{const host=document.querySelector('#p-scen')||document.body;const h=document.createElement('h2');h.textContent=label;host.appendChild(h);host.appendChild(ch)}
 return ch}
const after=document.querySelector('#pre-more')?'more':document.querySelector('#pre-vag')?'vag':'hem';
const ch=grp('icu','Alcohol withdrawal and delirium',after);preChips('icu',ch);
{const d=ch.closest('details.grp');const n=d&&d.querySelector('summary .n');if(n)n.textContent=ch.children.length}
window.CASES5={MORE5};
})();
