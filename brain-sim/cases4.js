/* ===== cases4.js: more common brain and neuro ICU cases (2026-12-20).
   One new group, "More everyday and ICU cases": conditions seen often on wards and in the neuro ICU that the earlier
   lists did not cover (shunt failure, nonconvulsive status, meningococcal and Listeria meningitis, hypoxic brain injury
   after arrest, second impact syndrome, breast cancer metastases, FTD with ALS, a first MS attack, young-onset
   Alzheimer, parkinsonism-hyperpyrexia, angioedema after thrombolysis, thrombectomy in a 90-year-old).
   Every case uses the existing engine kinds and has its own summary, findings, teaching and a case quiz question. ===== */
(()=>{
if(typeof PRE!=='object')return;
const A=(summary,findings,teaching)=>({summary,findings,teaching});
const Q=(topic,q,right,wrong,why)=>[topic,q,right,wrong,why];
const YRS={unitLbl:'Year'};
const EMM={unitMin:1,tmax:120,speeds:[[0.5,'30 s / s'],[2,'2 min / s'],[5,'5 min / s']],sp:2};
const HYD={tmax:24,speeds:[[0.1,'6 min / s'],[0.5,'30 min / s'],[2,'2 h / s']],sp:0.5};

const MORE=[
 ['shunt','Blocked VP shunt: headache, vomiting, drowsy',Object.assign({kind:'emerg',type:'hyd',ivk:['ct','evd','hob','osm','surg'],ai:A('A 24-year-old woman (HR manager) with a ventriculoperitoneal shunt since infancy (spina bifida) has 2 days of headache, vomiting and now drowsiness. CT shows the ventricles bigger than on her last scan.',
  ['Headache worse lying down, vomiting, drowsy (GCS 13)','Upgaze palsy, papilledema','Shunt reservoir slow to refill'],
  ['Any shunted patient with headache, vomiting or drowsiness has shunt failure until proven otherwise; ask neurosurgery early.','CT (or rapid MRI) compared with old scans plus a shunt series X-ray (kinks, disconnection). Ventricles do not always enlarge in slit-ventricle patients.','Obstruction is commonest at the ventricular catheter; infection is commonest in the first months after surgery. Deterioration can be sudden: bridge with an EVD or shunt tap if needed, then revise.']),
  cq:[Q('Hydrocephalus','A patient with a VP shunt has headache, vomiting and new drowsiness. First step:','Urgent head CT and shunt series with neurosurgery involved, treating as shunt failure',['Discharge with antiemetics','Lumbar puncture first','MRI in 2 weeks'],'Shunt failure can progress to herniation within hours. Image and get neurosurgery involved; never assume gastroenteritis.')]},HYD)],

 ['ncse','Nonconvulsive status after a seizure: "not waking up"',Object.assign({kind:'emerg',type:'se',side:'R',ivk:['glu','benz','aed2','ceeg','intub','anes'],ai:A('A 68-year-old man (retired social worker) had a witnessed convulsion on the ward 40 minutes ago, was given lorazepam, and has not woken up. There is subtle eyelid twitching and gaze deviation to the left.',
  ['GCS 8, eyes deviated left, subtle eyelid and mouth twitching','No ongoing limb jerking','Glucose normal, no sedatives since'],
  ['After a convulsion stops, the patient should improve within about 20 to 30 minutes. If not, think nonconvulsive status and get an EEG.','Up to half of patients still unresponsive after convulsive status are in electrographic seizures (DeLorenzo).','Treat as status: second-line drug (levetiracetam, fosphenytoin or valproate, ESETT), continuous EEG, and anesthetic infusion if refractory.']),
  cq:[Q('Seizures','A patient has not woken 40 minutes after a convulsion treated with lorazepam. Most important test:','EEG, ideally continuous, to find nonconvulsive status',['Repeat CT in 24 hours','Serum ammonia only','Wait until morning'],'Nonconvulsive status is common after convulsive status and is only diagnosed on EEG.')]},EMM)],

 ['mening','Meningococcal meningitis with a purple rash',{kind:'emerg',type:'bmen',tmax:72,ivk:['abx','cult','dex','drop','ct','lp','hob','osm'],ai:A('An 18-year-old university student has fever, headache, neck stiffness and a non-blanching purpuric rash on the legs, 12 hours after feeling "flu-ish".',
  ['Temp 39.4, HR 128, BP 92/50, cold peripheries','Non-blanching petechiae and purpura','Neck stiffness, photophobia, GCS 14'],
  ['Fever plus a non-blanching rash: give antibiotics immediately (ceftriaxone); do not wait for LP or CT.','Meningococcal disease kills through septic shock (purpura fulminans) more than through brain swelling: fluids, vasopressors and ICU early.','Droplet precautions for the first 24 hours of antibiotics, and chemoprophylaxis (ciprofloxacin, rifampin or ceftriaxone) for close contacts. Notify public health.']),
  cq:[Q('Infection','Who needs chemoprophylaxis after a case of meningococcal meningitis?','Household and other close contacts (and staff exposed to airway secretions without a mask)',['Everyone in the hospital','No one','Only people who develop a fever'],'Close contacts carry a much higher risk; a single dose of ciprofloxacin is usual.')]}],

 ['listeria','Listeria meningitis in an 81-year-old woman on steroids',{kind:'emerg',type:'bmen',tmax:72,ivk:['cult','dex','abx','drop','ct','lp','hob'],ai:A('An 81-year-old woman (retired shop owner) on prednisone for polymyalgia has 3 days of fever, confusion and unsteady walking, with double vision. CSF: 600 white cells, mixed neutrophils and lymphocytes, glucose low-normal.',
  ['Fever, confusion, mild neck stiffness','Right sixth nerve palsy, ataxia (brainstem involvement)','Gram stain often negative'],
  ['Listeria affects people over 50, pregnant women, newborns and the immunosuppressed: empiric meningitis therapy for them must include ampicillin, because cephalosporins do not cover it.','It can cause rhombencephalitis (brainstem encephalitis) with cranial nerve palsies and ataxia.','Treat with ampicillin (plus gentamicin in many centers) for at least 3 weeks. Dexamethasone benefit is shown for pneumococcus; many stop it once Listeria is confirmed.']),
  cq:[Q('Infection','A 72-year-old woman on steroids has meningitis. Which antibiotic must be added to ceftriaxone and vancomycin?','Ampicillin, to cover Listeria',['Metronidazole','Azithromycin','Nothing extra'],'Cephalosporins do not cover Listeria; age over 50 and immunosuppression are indications for ampicillin.')]}],

 ['hie','Hypoxic brain injury after cardiac arrest',{kind:'watershed',ai:A('A 55-year-old man (architect) had a 25-minute out-of-hospital arrest (no bystander CPR at first) with return of circulation. Day 3 after stopping sedation: coma, absent motor response.',
  ['GCS 3 off sedation, pupils reactive','Myoclonic jerks in the first 24 hours','CT: loss of gray-white differentiation; MRI: diffuse cortical and basal ganglia diffusion restriction'],
  ['Hypoxia hits the most vulnerable neurons first: cortex (layers 3, 5, 6), hippocampus (CA1), basal ganglia, cerebellar Purkinje cells, and the border zones between arteries.','After arrest: avoid fever (actively prevent temperatures over 37.7 for at least 72 h), keep MAP over 65, normal oxygen and CO2.','Prognosis uses several tests, no sooner than 72 hours after rewarming and off sedation: exam, pupillary and corneal reflexes, SSEP (absent N20), EEG, NSE and imaging. No single test decides.']),
  cq:[Q('Post-arrest','When should neurological prognosis after cardiac arrest usually be assessed?','No earlier than about 72 hours after return of circulation (and normothermia), using several tests together',['Within 6 hours','Based on pupil size in the ambulance','Only by CT on day 1'],'Sedation, temperature control and early myoclonus make early prediction unreliable; multimodal assessment reduces false pessimism.')]}],

 ['sis','Second impact syndrome in a teenage player',{kind:'hern',type:'diffuse',unitMin:60,tmax:72,sp:1,speeds:[[0.25,'15 min / s'],[1,'1 h / s'],[4,'4 h / s']],ai:A('A 16-year-old rugby player had a concussion with headache last week, did not report it, and played again. After a minor tackle he collapsed within minutes.',
  ['Rapid loss of consciousness after a minor hit','Fixed dilated pupils within minutes, then bilateral','CT: diffuse swelling with a thin subdural, effaced cisterns'],
  ['Second impact syndrome: a second blow before recovery from the first causes loss of cerebral autoregulation and massive swelling. It is rare and mostly in adolescents.','Prevention matters most: no return to play the same day, and a graded return only once symptom-free (Concussion in Sport Group 2023).','Treatment is that of severe TBI and raised ICP: airway, osmotherapy, ICP monitoring, decompressive craniectomy, though outcomes are poor.']),
  cq:[Q('Trauma','A player has headache from a concussion 5 days ago. When can he return to contact play?','Only after he is symptom-free and has completed a graded return-to-sport plan',['Same day if he feels fine','After 24 hours regardless of symptoms','Never'],'Playing while still symptomatic risks a second injury and, rarely, catastrophic swelling.')]}],

 ['brmet','Breast cancer brain metastases presenting with a seizure',{kind:'tumor',type:'mets',ivk:['dex','aed','srs','resect','wbrt','sys','obs'],ai:A('A 48-year-old woman (HR manager) with HER2-positive breast cancer treated 3 years ago has a first focal seizure (right hand jerking spreading up the arm). MRI shows 3 enhancing lesions with edema.',
  ['Focal motor seizure, now post-ictal right arm weakness','Headache for 2 weeks, worse in the morning','MRI: 3 ring-enhancing lesions at the gray-white junction'],
  ['Brain metastases come most often from lung, breast, melanoma, kidney and colon; they sit at the gray-white junction where vessels narrow.','Dexamethasone only if the edema causes symptoms; antiseizure medicine (levetiracetam) once a seizure has happened, not as prophylaxis.','For a few lesions, stereotactic radiosurgery is preferred over whole-brain radiation (less memory loss). HER2 drugs such as tucatinib and trastuzumab deruxtecan reach brain metastases.']),
  cq:[Q('Tumor','A patient with 3 small brain metastases and no seizures. Should they start levetiracetam?','No: antiseizure medicine is started after a seizure, not for prophylaxis',['Yes, always','Only phenytoin','Yes, plus valproate'],'Guidelines advise against prophylactic antiseizure drugs in brain tumors without seizures.')]}],

 ['ftdals','Frontotemporal dementia with motor neuron disease',Object.assign({kind:'degen',type:'ftd',tmax:6,ivk:['ssri','ex'],ai:A('A 57-year-old became disinhibited and obsessed with sweets over 18 months. Now his speech is slurred and his tongue fasciculates.',
  ['Disinhibition, apathy, sweet craving, loss of empathy','Wasting and fasciculations in hands and tongue, brisk reflexes','Family history: an uncle with ALS'],
  ['FTD and ALS are one spectrum: about 15% of ALS patients have FTD, and many more have milder cognitive or behavioral change.','The commonest genetic cause of both is the C9orf72 repeat expansion; ask about family history of dementia, ALS and psychiatric illness.','Care is multidisciplinary: swallowing and nutrition (gastrostomy), breathing (non-invasive ventilation), riluzole for ALS, and early advance care planning while he can still take part.']),
  cq:[Q('Dementia','Which gene links frontotemporal dementia and ALS most often?','C9orf72 repeat expansion',['APOE e4','Huntingtin','SOD1 only'],'C9orf72 hexanucleotide repeat expansions are the commonest genetic cause of familial FTD and ALS.')]},YRS)],

 ['cis','First MS attack: optic neuritis',Object.assign({kind:'degen',type:'ms',tmax:10,ivk:['ster','dmt','ex'],ai:A('A 29-year-old woman (small business owner) has 4 days of blurred vision in the left eye with pain on moving the eye. Colors look washed out.',
  ['Left visual acuity 6/24, red desaturation','Left relative afferent pupillary defect','MRI: 3 periventricular and 1 juxtacortical white matter lesions'],
  ['Typical optic neuritis: young, painful eye movement, loss of color vision, RAPD, recovery over weeks.','MRI lesions in typical places mean a high risk of MS. Under the 2024 McDonald criteria, the optic nerve counts as a fifth site and paramagnetic rim lesions and the central vein sign support the diagnosis.','IV methylprednisolone speeds recovery but does not change the final vision (ONTT). Starting disease-modifying therapy early reduces relapses. Atypical features (no pain, no recovery, both eyes) suggest NMOSD or MOGAD: test AQP4 and MOG antibodies.']),
  cq:[Q('MS','Which feature makes typical demyelinating optic neuritis likely?','Pain on eye movement with loss of color vision',['Painless sudden total blindness in an older adult','Bilateral optic disc swelling with headache','Jaw claudication'],'Pain on eye movement occurs in about 90% of demyelinating optic neuritis.')]},YRS)],

 ['eoad','Young-onset Alzheimer disease at 52',Object.assign({kind:'degen',type:'ad',tmax:10,ivk:['ache','mem','abeta','ex'],ai:A('A 52-year-old accountant is making errors at work and getting lost while driving. Her father had dementia in his 50s.',
  ['Short-term memory loss, trouble with numbers and spatial tasks','MoCA 21/30','MRI: hippocampal and parietal atrophy; CSF low amyloid-42, high p-tau'],
  ['Dementia before 65 is "young onset". Alzheimer disease is still the commonest cause, often with atypical (visual, language, executive) features.','Strong family history with onset in the 50s suggests autosomal dominant disease (PSEN1, PSEN2, APP). Offer genetic counseling before testing.','Anti-amyloid antibodies (lecanemab, donanemab) are options in early disease with amyloid confirmed; MRI monitoring is needed for ARIA, and APOE e4 homozygotes have the highest risk. Plan for work, driving and finances early.']),
  cq:[Q('Dementia','Which side effect needs MRI monitoring with lecanemab or donanemab?','ARIA (amyloid-related imaging abnormalities: edema and microbleeds)',['Hepatitis','Agranulocytosis','QT prolongation'],'ARIA is commonest early in treatment and in APOE e4 carriers.')]},YRS)],

 ['phs','Parkinson hyperpyrexia after levodopa stopped',Object.assign({kind:'degen',type:'pd',tmax:4,ivk:['ldopa','ex'],ai:A('A 74-year-old man (retired shop owner) with Parkinson disease was kept NPO (nothing by mouth) for 2 days after abdominal surgery and missed all his levodopa. Now he is rigid, febrile and confused.',
  ['Temp 39.6, HR 124, BP labile','Severe rigidity, unable to move, confused','CK 9800, rising creatinine'],
  ['Parkinsonism-hyperpyrexia syndrome looks like neuroleptic malignant syndrome; it is caused by sudden withdrawal of dopaminergic drugs.','Prevention: Parkinson drugs on time, every time. If NPO (nothing by mouth), give levodopa via NG tube or a rotigotine patch; avoid haloperidol, metoclopramide and prochlorperazine.','Treatment: restart dopaminergic therapy, cooling, fluids for rhabdomyolysis, ICU care; dantrolene in severe cases.']),
  cq:[Q('Parkinson','A Parkinson patient is NPO (nothing by mouth) after surgery. Best plan for his medication:','Continue levodopa via NG tube or use a rotigotine patch',['Stop all Parkinson drugs until eating','Give haloperidol if confused','Switch to metoclopramide'],'Abrupt withdrawal can cause parkinsonism-hyperpyrexia; dopamine blockers worsen it.')]},YRS)],

 ['angioed','Tongue swelling after thrombolysis on an ACE inhibitor',{kind:'ischemic',occl:['R_M1p'],ai:A('A 66-year-old man (pastor) on ramipril had right MCA stroke symptoms and was given tenecteplase. Twenty minutes later the left side of his tongue and lip started to swell.',
  ['Left hemiparesis and neglect from the stroke','Swelling of the left tongue and lip, the same side as the weakness','No stridor yet, voice changing'],
  ['Orolingual angioedema affects 1 to 5% of patients given alteplase or tenecteplase, more with ACE inhibitors and insular (MCA) strokes. It is bradykinin-mediated.','Stop the alteplase infusion if still running, hold the ACE inhibitor, give IV methylprednisolone, diphenhydramine and famotidine; epinephrine if worsening; icatibant or C1 esterase inhibitor if severe.','Watch the airway closely: if swelling reaches the larynx or floor of mouth, call for an expert airway team early (awake fiberoptic intubation).']),
  cq:[Q('Thrombolysis','Which medicine raises the risk of angioedema after thrombolysis most?','ACE inhibitors',['Statins','Metformin','Aspirin'],'ACE inhibitors raise bradykinin levels, and thrombolytics generate more bradykinin through plasmin.')]}],

 ['old90','Right M1 stroke at 90: is thrombectomy worth it?',{kind:'ischemic',occl:['R_ICAt','R_M1p'],ai:A('A 90-year-old woman who lives independently with her daughter (mRS 1) has a right carotid terminus and M1 occlusion, NIHSS 18, ASPECTS 8, 2 hours from onset.',
  ['Left hemiplegia, gaze deviation to the right, neglect','Independent at home before the stroke','AF, not on anticoagulation (fear of falls)'],
  ['There is no upper age limit for thrombectomy: in good pre-stroke function, benefit holds in people over 80, although fewer return to independence.','Pre-stroke disability (mRS), frailty and patient values matter more than age alone. Discuss goals with the family early.','The stroke itself is the strongest argument for anticoagulation in AF: falls risk rarely outweighs stroke prevention (a person would need to fall around 300 times a year for the bleed risk to outweigh benefit).']),
  cq:[Q('Stroke','Does age 90 alone rule out thrombectomy for a large vessel occlusion?','No: decide on pre-stroke function, imaging and goals, not age alone',['Yes, the limit is 80','Yes, the limit is 85','Only if NIHSS is under 5'],'Trials and registries show benefit in older adults with good pre-stroke function.')]}]
];

PRE.more=MORE;
if(typeof GRPN==='object')GRPN.more='More everyday and ICU cases';
function grp(g,label,after){const prev=document.querySelector(`#p-scen details.grp[data-g="${after}"]`)||document.querySelector('#pre-'+after);
 const ch=document.createElement('div');ch.className='chips';ch.id='pre-'+g;
 if(prev&&prev.tagName==='DETAILS'){const d=document.createElement('details');d.className='grp';d.dataset.g=g;d.innerHTML=`<summary>${esc(label)}<span class="cur"></span><span class="n">0</span></summary>`;d.appendChild(ch);prev.after(d);
  let open;try{open=new Set(JSON.parse(localStorage.getItem('grpOpen')||'[]'))}catch(e){open=new Set()}if(open.has(g))d.open=true;
  d.addEventListener('toggle',()=>{let o;try{o=new Set(JSON.parse(localStorage.getItem('grpOpen')||'[]'))}catch(e){o=new Set()}if(d.open)o.add(g);else o.delete(g);localStorage.setItem('grpOpen',JSON.stringify([...o]))})}
 else if(prev){const h=document.createElement('h2');h.textContent=label;prev.after(h);h.after(ch)}
 else{const host=document.querySelector('#p-scen')||document.body;const h=document.createElement('h2');h.textContent=label;host.appendChild(h);host.appendChild(ch)}
 return ch}
const after=document.querySelector('#pre-vag')?'vag':'hem';
const cm=grp('more','More everyday and ICU cases',after);preChips('more',cm);
{const d=cm.closest('details.grp');const n=d&&d.querySelector('summary .n');if(n)n.textContent=cm.children.length}
window.CASES4={MORE};
})();
