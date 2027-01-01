// More cardiac scenarios (2026-12-19): nonspecific presentations ("tired and nauseated", "dizzy spells",
// "breathless on the stairs"), systemic and inherited causes (alcohol, kidney, sarcoid, long QT, atrial myxoma, anaemia, electrolytes) and an arrest
// in the prone position during spine surgery. Same format as scen.js; appended to SCEN there.
const N = {hr:75, sbp:118, dbp:72, spo2:98, cvp:6, pas:24, pad:10, paop:10, co:5.2, ci:2.9, svr:1100, svo2:72, rr:14};
const V = o => { const v = Object.assign({}, N, o);
  if (o.ci != null && o.co == null) v.co = Math.round(o.ci * 18) / 10;
  if (o.svr == null && (o.ci != null || o.sbp != null)) { if (v.co < 0.5) { v.svr = ''; return v; } const map = (v.sbp + 2 * v.dbp) / 3; v.svr = Math.round((map - v.cvp) * 80 / v.co / 10) * 10; }
  return v; };

export const SCEN2 = [
{id:'atypmi', g:'Acute coronary syndromes', title:'Tired and nauseated: inferior STEMI in a woman with diabetes', rhythm:'sbrady', hr:54,
 vit:V({hr:54, sbp:108, dbp:66, spo2:96, cvp:9, paop:14, ci:2.3, co:4.1, svo2:62, rr:18}), st:'rca', lead:'III',
 vis:{inf:{rca:0.8}, kin:{rca:0.3}, clot:['rca']}, view:'below',
 sum:'A 71-year-old woman with diabetes has felt tired, sweaty and nauseated since the morning, with "indigestion". No classic chest pain. The EKG shows an inferior STEMI.',
 find:['Tiredness, nausea, breathlessness or an ache in the back can replace chest pain in women, older adults and people with diabetes', 'ST elevation II, III, aVF; reciprocal ST depression in aVL', 'Slow heart rate from vagal activation and AV node ischemia'],
 mgmt:['Get an EKG within 10 minutes for anyone with these symptoms and risk factors', 'Primary PCI; aspirin, P2Y12 inhibitor, heparin', 'Right-sided leads (V4R) to look for RV involvement before giving nitrates'],
 watch:['Delayed presentation means more complications: heart block, papillary muscle rupture, free wall rupture', 'Women are less likely to be offered timely reperfusion: do not let missing pain delay the EKG'],
 tx:[{label:'Primary PCI with stent', set:{rhythm:'nsr', hr:72, st:null, vit:{hr:72, sbp:118, dbp:70, ci:2.7, co:4.9, svr:1260, svo2:68}, vis:{inf:{rca:0.35}, kin:{rca:0.65}, clot:[], stent:['rca']}}, note:'Flow restored: 72 a minute, 118/70, output 4.9 L/min and an index of 2.7. The rate comes back as the AV node is fed again and the vagal reflex settles.'}]},

{id:'type2mi', g:'Acute coronary syndromes', title:'Chest tightness with a bleeding ulcer: secondary heart attack', rhythm:'stach', hr:124,
 vit:V({hr:124, sbp:92, dbp:56, spo2:96, cvp:3, paop:6, ci:3.2, co:6.2, svo2:58, rr:22}), st:'isch', lead:'V5',
 vis:{inf:{lad:0.3, lcx:0.3}, kin:{lad:0.75, lcx:0.75}}, view:'left',
 sum:'A 76-year-old with stable coronary disease has melena, Hb 6.8 and chest tightness. Troponin is rising. There is no new clot: the heart muscle is short of oxygen because of anemia and a fast rate.',
 find:['Diffuse ST depression that improves as the heart rate falls', 'Troponin rise and fall', 'Hb 6.8 g/dL, tachycardia, low blood pressure'],
 mgmt:['Treat the cause: transfuse (a target around 8 to 10 g/dL is often used in active myocardial ischemia; MINT 2023 favored a liberal strategy in MI with anemia), stop the bleeding', 'Do NOT start antiplatelets and anticoagulants as for a type 1 MI while bleeding', 'Beta-blocker only once volume is restored'],
 watch:['Type 2 MI has a worse long-term prognosis than many think: look for underlying coronary disease later'],
 tx:[{label:'Transfuse red cells and stop the bleeding', set:{rhythm:'nsr', hr:88, st:null, vit:{rr:16, hr:88, sbp:118, dbp:70, cvp:7, ci:2.9, co:5.7, svr:1110, svo2:68}, vis:{inf:{lad:0.05, lcx:0.05}, kin:{lad:0.95, lcx:0.95}}}, note:'Three units of red cells: hemoglobin about 10 g/dL, 88 a minute, 118/70, output 5.7 L/min and an index of 2.9. The ischemia settles without a stent.'}]},

{id:'hfpef', g:'Pericardium, valves and muscle', title:'Breathless on the stairs: heart failure with preserved ejection fraction', rhythm:'af', hr:104,
 vit:V({hr:104, sbp:162, dbp:88, spo2:94, cvp:12, pas:44, pad:22, paop:22, ci:2.6, co:5.3, svo2:62, rr:22}), lead:'V5',
 mods:{lvh:true}, vis:{qa:1, sept:0.5, dil:[0.08, 0, 0.18, 0]}, view:'4ch',
 sum:'A 79-year-old woman with obesity, hypertension and diabetes is breathless on exertion and has swollen ankles. The LV is thick and stiff with a normal EF; the left atrium is large; she is now in AF.',
 find:['EF 50% or more, LV hypertrophy, enlarged left atrium, raised E/e\' on echo, raised BNP', 'Exercise breathlessness; AF and hypertension often tip it into decompensation', 'Stiff ventricle: filling depends on time and on the atrial kick'],
 mgmt:['Diuretic for congestion; control BP and the heart rate in AF', 'SGLT2 inhibitor (empagliflozin or dapagliflozin) reduces heart failure hospitalization (EMPEROR-Preserved, DELIVER)', 'Weight loss; semaglutide improved symptoms in obesity-related HFpEF (STEP-HFpEF); finerenone helped in FINEARTS-HF'],
 watch:['Too much diuresis drops preload sharply in a stiff ventricle', 'Look for infiltrative causes (amyloid) when the wall is thick and the voltage is low'],
 tx:[{label:'Rate control and diuresis', set:{hr:78, vit:{pad:17, pas:34, rr:16, hr:78, sbp:136, dbp:78, spo2:97, cvp:8, paop:15, ci:2.8, co:5.75, svr:1240}}, note:'Slower rate gives the stiff ventricle time to fill; congestion settles.'}]},

{id:'uremicperi', g:'Pericardium, valves and muscle', title:'Kidney failure with a pericardial rub: uremic pericarditis', rhythm:'nsr', hr:96,
 vit:V({rr:22, hr:96, sbp:142, dbp:84, cvp:12, svo2:66}), lead:'II', mods:{peakedT:1.7}, vis:{eff:0.5}, view:'front', layers:{peri:true},
 sum:'A 58-year-old with end-stage kidney disease who has missed dialysis for a week has chest discomfort and a scratchy rub. BUN is about 135 mg/dL.',
 find:['Pericardial friction rub, moderate effusion on echo', 'Often NO typical ST elevation (the inflammation does not reach the epicardium as much)', 'Raised urea and potassium; often bloody effusion'],
 mgmt:['Intensive dialysis (daily) for uremic pericarditis; heparin-free if the effusion is large', 'Drain (pericardiocentesis) for tamponade', 'Avoid NSAIDs in kidney failure'],
 watch:['Tamponade can develop during dialysis as the fluid volume falls'],
 tx:[{label:'Daily dialysis', set:{mods:{}, hr:82, vit:{rr:16, hr:82, sbp:132, dbp:80, cvp:8}, vis:{eff:0.2}}, note:'Clearing urea settles the inflammation; the effusion shrinks over days.'}]},

{id:'myxoma', g:'Pericardium, valves and muscle', title:'Breathless when she sits forward, fevers and weight loss: left atrial myxoma', rhythm:'nsr', hr:98,
 vit:V({hr:98, sbp:108, dbp:68, spo2:95, cvp:8, pas:46, pad:24, paop:24, ci:2.4, svo2:62, rr:22}), lead:'II', vis:{dil:[0, 0.05, 0.15, 0]}, view:'4ch',
 sum:'A 46-year-old woman has months of tiredness, low-grade fevers, weight loss and joint aches, and now breathlessness and a faint when she bent forward. A mobile mass on a stalk from the atrial septum swings into the mitral valve in diastole.',
 find:['Intermittent obstruction of the mitral valve: positional breathlessness or syncope, a diastolic "tumor plop", features like mitral stenosis', 'Constitutional symptoms (interleukin-6 from the tumor): fever, weight loss, raised ESR, anemia', 'Emboli of tumor fragments: stroke, limb ischemia'],
 mgmt:['Echocardiography (TEE) and cardiac MRI', 'Prompt surgical excision with the attachment site on the septum (emboli and sudden death risk while waiting)', 'Carney complex in young or multiple myxomas: screen family'],
 watch:['A "vasculitis" or "endocarditis" with negative cultures and a mass on echo: think myxoma'],
 tx:[{label:'Surgical excision', set:{hr:76, vit:{rr:16, hr:76, sbp:118, dbp:72, pas:28, pad:12, paop:12, ci:2.9, svo2:70}, vis:{dil:[0, 0, 0.06, 0]}}, note:'Mitral inflow is no longer obstructed; pulmonary pressures fall.'}]},

{id:'holiday', g:'Arrhythmias', title:'Palpitations the morning after a party: "holiday heart" AF', rhythm:'af', hr:138,
 vit:V({hr:138, sbp:122, dbp:74, spo2:97, ci:2.9, svo2:68, rr:18}), lead:'II', vis:{qa:1}, view:'left',
 sum:'A healthy 32-year-old has palpitations and light-headedness the morning after a weekend of heavy drinking. EKG: AF at 138. Echo is normal.',
 find:['New AF in a young person after binge drinking (alcohol is directly toxic to atrial cells and increases vagal and adrenergic swings)', 'Look for other triggers: dehydration, low potassium and magnesium, stimulants, thyroid, sleep apnea'],
 mgmt:['Fluids, correct potassium and magnesium, rate control if needed', 'Most convert to sinus within 24 to 48 hours; low CHA₂DS₂-VASc: no long-term anticoagulation', 'Advise cutting alcohol: abstinence reduced AF recurrence in regular drinkers (Voskoboinik, NEJM 2020)'],
 watch:['Check TSH, electrolytes and echocardiogram in any new AF'],
 tx:[{label:'Fluids, electrolytes and time', set:{rhythm:'nsr', hr:84, vit:{hr:84, sbp:120, dbp:74}, vis:{qa:0}}, note:'Spontaneous conversion to sinus rhythm after rehydration and correction of electrolytes.'}]},

{id:'lqt', g:'Arrhythmias', title:'Teenager who faints when the alarm clock rings: congenital long QT', rhythm:'nsr', hr:64,
 vit:V({hr:64, sbp:114, dbp:68}), lead:'II', mods:{longQT:1.2, notchT:true}, vis:{}, view:'front',
 sum:'A 15-year-old has fainted twice: once when her alarm clock went off and once after a fright. Her cousin died suddenly while swimming. The QTc is 520 ms with notched T waves.',
 find:['QTc over 480 ms at rest (or over 460 with a typical story), notched or broad T waves', 'Triggers by type: LQT1 exercise and swimming, LQT2 sudden noise or emotion, LQT3 sleep', 'Faints are self-terminating torsades; one may not stop (sudden death)'],
 mgmt:['Non-selective beta-blocker (nadolol or propranolol) for LQT1 and LQT2', 'ICD after cardiac arrest or recurrent syncope despite beta-blockers', 'Avoid QT-prolonging drugs; keep potassium and magnesium normal; screen first-degree relatives and genetic testing'],
 watch:['"Seizures" triggered by noise or exercise can be torsades: always get an EKG after an unexplained faint or seizure'],
 tx:[{label:'Nadolol', set:{hr:56, vit:{hr:56, sbp:108, dbp:66}}, note:'The QT stays long, but beta-blockade blunts the adrenergic triggers and greatly lowers the risk of torsades.'}]},

{id:'sarcoid', g:'Arrhythmias', title:'Heart block then VT in a 45-year-old: cardiac sarcoidosis', rhythm:'vt', hr:176,
 vit:V({rr:20, hr:176, sbp:92, dbp:60, spo2:95, ci:2.0, svo2:56}), lead:'II', vis:{sept:0.3, kin:{lad:0.75}}, view:'4ch',
 sum:'A 45-year-old with unexplained heart block a year ago (pacemaker) now has sustained VT. Cardiac MRI shows patchy late enhancement of the basal septum; PET shows active inflammation.',
 find:['Heart block in someone under 60 without a clear cause: think sarcoid', 'Scar in the basal septum and lateral wall causes VT', 'Lung or lymph node sarcoid may be absent'],
 mgmt:['VT with a pulse and low BP: synchronized cardioversion', 'Immunosuppression (steroids, methotrexate) for active inflammation', 'ICD: device of choice when pacing is needed in cardiac sarcoid (a pacemaker alone does not protect against VT)'],
 watch:['Unexplained heart block in a young adult needs cardiac MRI or PET'],
 tx:[{label:'Synchronized cardioversion', seq:[{rhythm:'nsr', hr:78, t:1.2}], set:{mods:{asense:true}, rhythm:'ddd', hr:78, vit:{rr:14, hr:78, sbp:116, dbp:70, ci:2.6, svo2:66}}, note:'The pacemaker follows the sinus node again and paces the ventricle. Steroids and an upgrade to an ICD lower the risk of new VT and sudden death.'}]},

{id:'hypoca', g:'Electrolytes, drugs and pacing', title:'Tingling lips and cramps after thyroid surgery: low calcium and a long QT', rhythm:'nsr', hr:88,
 vit:V({hr:88, sbp:124, dbp:76}), lead:'II', mods:{longST:true}, vis:{}, view:'front',
 sum:'A day after total thyroidectomy, a 50-year-old has tingling around the mouth and in the fingers and painful hand spasms. Corrected calcium is 6.9 mg/dL.',
 find:['QT prolonged by a long ST segment (T wave itself normal)', 'Chvostek and Trousseau signs, perioral tingling, carpopedal spasm', 'Severe: laryngospasm, seizures, heart failure'],
 mgmt:['Symptomatic: calcium gluconate 10% 10 to 20 mL IV over 10 minutes, then an infusion', 'Check and replace magnesium (low magnesium blocks PTH)', 'Oral calcium and calcitriol for post-surgical hypoparathyroidism'],
 watch:['Torsades risk with long QT, especially with QT-prolonging drugs'],
 tx:[{label:'IV calcium gluconate', set:{mods:{}}, note:'The QT shortens and the spasms ease within minutes.'}]},

{id:'pronearrest', g:'Cardiac arrest', title:'VF during spine surgery in the prone position', rhythm:'vf',
 vit:V({hr:0, sbp:20, dbp:10, spo2:80, cvp:14, ci:0, svo2:35}), lead:'II', vis:{qv:1, qa:0.5}, view:'back', show:{cond:true},
 sum:'Halfway through a T10-L3 fusion, a 63-year-old in the prone position suddenly goes into VF. The wound is open and the patient is on a Jackson table.',
 find:['VF on the monitor, arterial line flat, EtCO2 falls toward zero', 'Causes in prone spine surgery: air embolism, hemorrhage, hyperkalemia, anaphylaxis, myocardial ischemia, compression of the IVC by a poorly placed frame'],
 mgmt:['Start CPR in the prone position at once (heel of the hand on the spine at the lower tips of the scapulae, about T7 to T9 and above the wound, a firm cushion or a fist under the sternum for counter-pressure) rather than delaying to turn', 'Defibrillate prone: one pad under each armpit, or one below a scapula and one on the side of the chest', 'Turn supine when it can be done safely and quickly; pack the wound'],
 watch:['Air embolism: flood the field with saline, lower the head', 'Use EtCO2 to judge CPR quality'],
 tx:[{label:'Prone CPR and defibrillation', seq:[{rhythm:'asys', t:2.0}, {rhythm:'stach', hr:110}], set:{hr:110, vit:{hr:110, sbp:92, dbp:56, spo2:95, cvp:10, ci:2.1, svo2:60}, vis:{qv:0, qa:0}}, note:'ROSC. Find the cause, close or pack the wound, and plan the next steps.'}]},

{id:'brady-drugs', g:'Electrolytes, drugs and pacing', title:'Dizzy and slow in an older adult: BRASH syndrome', rhythm:'junc', hr:38,
 vit:V({hr:38, sbp:82, dbp:48, cvp:8, ci:1.7, svo2:54}), lead:'II', mods:{peakedT:1.7}, vis:{}, view:'front',
 sum:'An 80-year-old on metoprolol and an ACE inhibitor has been vomiting and is dizzy. Potassium 6.3, creatinine has doubled, heart rate 38. None of the problems is extreme alone, but together they spiral.',
 find:['Bradycardia, Renal failure, AV nodal blockade, Shock, Hyperkalemia (BRASH)', 'Junctional or slow escape rhythm', 'Kidney injury raises potassium, and that brake is added to the metoprolol he is still taking'],
 mgmt:['Calcium IV, then treat potassium (insulin and dextrose, albuterol)', 'Fluids if dry; atropine; epinephrine infusion supports rate and drives potassium into cells', 'Hold the beta-blocker and ACE inhibitor; pacing rarely needed once the cycle is broken'],
 watch:['Treating only one part (for example, pacing) misses the cause'],
 tx:[{label:'Calcium, insulin-dextrose, fluids and epinephrine', set:{rhythm:'nsr', hr:72, mods:{}, vit:{hr:72, sbp:116, dbp:68, ci:2.6, svo2:66}}, note:'Breaking the cycle restores the rate and kidney perfusion.'}]},
];
