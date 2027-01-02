// Study notes per case: how the condition progresses over time (some stages change the 3D heart and monitor),
// and which drugs to choose or avoid, with the reason. Typical adult teaching content; follow local protocols.
import {STUDY6} from './scen6.js?v=1224';
import {STUDY7} from './scen7.js?v=1269';
export const STUDY = {
  ...STUDY6, ...STUDY7,
  normal:{course:[
    {when:'Every beat', text:'Sinus node fires, atria contract (P wave), AV node delays about 0.1 s, ventricles contract (QRS), then relax (T wave). About 70 mL is ejected per beat, around 5 L/min.'},
    {when:'With age', text:'The LV stiffens and relies more on the atrial kick; the conduction system fibroses (rising risk of AF and heart block); the aortic valve may calcify.'}],
    use:['Nothing: a healthy heart needs no drugs'], avoid:[]},

  lvaneur:{course:[
    {when:'The first 2 days', text:'The LAD was closed and was not opened in time. The wall it feeds died from the inside to the outside: the front wall and the tip of the left ventricle stopped squeezing.'},
    {when:'Weeks to months', text:'White cells clear the dead muscle away and scar takes its place. The scar is thin and cannot squeeze, so the pressure of every beat stretches it further, until it bulges out.', set:{rhythm:'nsr', hr:76, vit:{hr:76, sbp:108, dbp:66, ci:2.4, co:4.3, svo2:64}}},
    {when:'In the bulge', text:'Blood hardly moves in the pocket. Blood that stands still on a damaged wall clots, layer on layer. His clot is 2 cm wide. A piece that breaks off can travel to the brain and cause a stroke.', set:{rhythm:'nsr', hr:76, vit:{hr:76, sbp:108, dbp:66, ci:2.4, co:4.3, svo2:64}}}],
    use:['Synchronized cardioversion for VT with a low blood pressure', 'An anticoagulant while there is a clot in the bulge'], avoid:['Flecainide and its relatives: after a heart attack more people died with flecainide than with placebo (CAST trial)', 'Verapamil or diltiazem for a wide, fast rhythm: in a weak heart the pressure can collapse']},

  antstemi:{course:[
    {when:'0 to 20 min', text:'Plaque rupture in the proximal LAD and a thrombus blocks flow. Ischemia starts at the subendocardium: hyperacute T waves, then ST elevation in V1 to V4.', set:{st:'lad', vis:{inf:{lad:0.3}, kin:{lad:0.5}}}},
    {when:'20 min to 6 h', text:'Necrosis spreads from the inner wall outward like a wavefront. "Time is muscle": door-to-balloon under 90 minutes, or fibrinolysis within 30 minutes if PCI is over 120 minutes away.', set:{st:'lad', vis:{inf:{lad:1}, kin:{lad:0.12}}}},
    {when:'Hours to days', text:'Q waves form, ST settles, T waves invert. Risk of VF in the first 48 h, heart failure, and LV thrombus over the akinetic apex.'},
    {when:'Days 3 to 5', text:'Softest phase of healing (macrophages clearing dead muscle): risk of free wall rupture (tamponade), ventricular septal rupture or papillary muscle rupture.'},
    {when:'Weeks to months', text:'Scar replaces muscle; the LV may remodel and dilate (ACE inhibitor, beta-blocker, MRA, SGLT2 inhibitor reduce this). Scar can become a VT circuit.'}],
    use:['Aspirin 162 to 325 mg chewed, plus a P2Y12 inhibitor (ticagrelor or prasugrel before PCI)', 'Heparin during PCI', 'Nitroglycerin for pain if SBP over 90 and no RV infarct or PDE-5 inhibitor', 'High-intensity statin; beta-blocker within 24 h if no heart failure, shock or block', 'Oxygen only if SpO₂ under 90%'],
    avoid:['Routine oxygen when SpO₂ is normal (no benefit, possibly harm)', 'NSAIDs (raise rupture, reinfarction and bleeding risk)', 'IV beta-blocker in heart failure or shock (can precipitate cardiogenic shock)', 'Prasugrel after prior stroke or TIA']},

  infstemi:{course:[
    {when:'Minutes', text:'Proximal RCA occlusion: inferior ST elevation (III more than II), reciprocal depression in I and aVL. Proximal lesions also infarct the RV (ST elevation in V4R).', set:{st:'rca'}},
    {when:'First hours', text:'The RV stiffens and fails: high CVP with clear lungs and low BP. The AV node (RCA-supplied in about 90%) becomes ischemic: bradycardia and AV block, usually transient.'},
    {when:'Days', text:'AV block usually resolves within days. Papillary muscle rupture (posteromedial, single RCA supply) can cause sudden severe MR.'}],
    use:['Fluids: the RV is preload dependent, give 250 to 500 mL boluses while watching for overload', 'Aspirin, P2Y12 inhibitor, heparin, urgent PCI', 'Atropine for symptomatic bradycardia; pacing for high-grade block', 'Inotrope (dobutamine) if still hypotensive after fluids'],
    avoid:['Nitroglycerin and morphine in RV infarct: venodilation removes the preload the RV depends on and BP can crash', 'Diuretics', 'Beta-blockers while bradycardic or hypotensive']},

  last:{course:[
    {when:'Seconds to 5 minutes', text:'Numb lips, metallic taste, ringing ears, restlessness, then a seizure: the brain is hit first because it needs less drug than the heart.'},
    {when:'Minutes', text:'Conduction slows: long PR, wide QRS, bradycardia, then VT, VF or asystole. Low oxygen and acidosis from the seizure make it worse.'},
    {when:'After lipid', text:'The QRS narrows and the pressure returns, often within minutes. Relapse is possible as the drug moves back out of muscle: keep the patient monitored.'}],
    use:['Lipid emulsion 20%', 'Benzodiazepine for the seizure', 'Epinephrine in small doses (1 mcg/kg or less)', 'Amiodarone if an antiarrhythmic is needed'], avoid:['Lidocaine and procainamide: the same channel block', 'Vasopressin, calcium channel blockers and beta-blockers', 'Large propofol doses']},
  vasoplegia:{course:[
    {when:'On bypass', text:'Contact with the circuit starts the inflammatory cascade; the pressure is already hard to hold with ordinary doses.'},
    {when:'First 24 hours', text:'High output, low resistance, rising vasopressor dose. Lactate can rise from epinephrine or from poor flow to the gut.'},
    {when:'Days 1 to 3', text:'Usually settles as inflammation fades. Beyond 36 to 48 hours the risk of kidney failure and death climbs.'}],
    use:['Norepinephrine, then vasopressin', 'Methylene blue or hydroxocobalamin as rescue', 'Calcium if the ionized level is low'], avoid:['Repeated fluid boluses once the stroke volume stops rising', 'Methylene blue with SSRIs, MAO inhibitors or G6PD deficiency', 'ACE inhibitors and ARBs until recovered']},
  mediastinitis:{course:[
    {when:'Days 3 to 7', text:'More pain than expected, slight redness, a small leak of thin fluid from the lower wound.'},
    {when:'Weeks 1 to 3', text:'The sternum becomes loose, pus drains and fever and bacteremia follow.'},
    {when:'Weeks to months', text:'With washout and a flap most heal. Without them: bone infection, a false aneurysm of the aorta or graft, and sepsis.'}],
    use:['Vancomycin plus gram-negative cover, then narrow', 'Insulin to keep glucose under 180 mg/dL'], avoid:['Antibiotics without surgery for a deep infection', 'Wound vacuum directly on the heart without a protective layer']},
  devinfect:{course:[
    {when:'Weeks to a year', text:'Most early infections come from bacteria brought in at the operation, usually staphylococci. A generator change carries more risk than a first implant.'},
    {when:'Late', text:'Bacteria from another source (dialysis line, skin, teeth) settle on a lead: fever with a normal-looking pocket.'},
    {when:'If left in', text:'Vegetations grow, the tricuspid valve is damaged and septic emboli reach the lungs.'}],
    use:['Vancomycin first; cefazolin for methicillin-sensitive staphylococci', 'Complete removal of generator and leads'], avoid:['Needle aspiration of the pocket', 'A long antibiotic trial with the device left in place', 'A new device before blood cultures are clear']},
  vsd:{course:[
    {when:'Newborn', text:'Lung resistance is still high, so there is little flow through the hole and often no murmur in the first days.'},
    {when:'Weeks 4 to 8', text:'Lung resistance falls and the shunt grows: a large hole causes sweating with feeds, fast breathing and poor weight gain.'},
    {when:'Childhood', text:'Many small muscular holes close by themselves. Moderate ones slowly stretch the left heart.'},
    {when:'Adult, large and unrepaired', text:'Lung arteries scar, pressure equalizes and the shunt reverses: Eisenmenger syndrome.'}],
    use:['Loop diuretic for congestion', 'ACE inhibitor or other afterload reduction if the left ventricle is overloaded'], avoid:['Closure once the shunt has reversed', 'Unneeded oxygen in a large left-to-right shunt', 'Pregnancy with severe pulmonary hypertension: very high maternal risk']},
  tr:{course:[
    {when:'Years', text:'Often silent. The right atrium and valve ring slowly stretch.'},
    {when:'Later', text:'Swollen legs, ascites, poor appetite, tiredness and a pulsating liver.'},
    {when:'Late', text:'The right ventricle fails, the liver scars (cardiac cirrhosis) and the kidneys fail from congestion.'}],
    use:['Loop diuretic, IV when the gut is swollen', 'Aldosterone antagonist', 'Anticoagulant for AF'], avoid:['Large fluid loads', 'High PEEP where it can be avoided', 'Waiting until the right ventricle has failed before referral']},

  latstemi:{course:[
    {when:'Minutes', text:'Circumflex occlusion is the most often missed STEMI: ST elevation in I, aVL, V5 and V6 may be subtle. Posterior involvement shows as ST depression in V1 to V3 (look at V7 to V9 for elevation).', set:{st:'lcx'}},
    {when:'Hours', text:'Lateral and posterior wall necrosis. The anterolateral papillary muscle has a dual blood supply, so it ruptures less often than the posteromedial one.'}],
    use:['Same as any STEMI: aspirin, P2Y12, heparin, emergency PCI', 'Record posterior leads (V7 to V9) when V1 to V3 show ST depression with upright T waves'],
    avoid:['Treating posterior STEMI as "just" NSTEMI and delaying reperfusion']},

  nstemi:{course:[
    {when:'Minutes to hours', text:'A partly occlusive thrombus or supply-demand mismatch: subendocardial ischemia with ST depression or T inversion, troponin rises over 1 to 3 hours.'},
    {when:'First 24 h', text:'Risk-stratify (GRACE, TIMI). Very high risk (refractory pain, shock, VT/VF, heart failure): angiography within 2 hours. High risk: within 24 hours.'},
    {when:'Months', text:'Same long-term risk as STEMI without good secondary prevention.'}],
    use:['Aspirin, P2Y12 inhibitor, anticoagulant (heparin, enoxaparin or fondaparinux)', 'Nitroglycerin for ongoing pain; beta-blocker if no heart failure', 'High-intensity statin'],
    avoid:['Fibrinolysis: no benefit in NSTEMI and more bleeding', 'NSAIDs', 'Beta-blockers in cocaine chest pain with active intoxication (debated; benzodiazepines first)']},

  cshock:{course:[
    {when:'Hours after MI', text:'When about 40% of the LV is lost, cardiac output falls. BP drops, the body clamps down (high SVR), wedge rises, lungs fill.', set:{vit:{sbp:92, dbp:64, ci:2.1, paop:20}}},
    {when:'Next hours', text:'A downward spiral: low BP lowers coronary perfusion, worsening ischemia and output. Lactate rises, urine output falls, mentation clouds (SCAI stage C to D).', set:{vit:{sbp:76, dbp:52, ci:1.5, paop:26, svo2:48}}},
    {when:'Without support', text:'Multiorgan failure (SCAI stage E). Mortality is about 40 to 50% even with treatment.'}],
    use:['Emergency revascularization (PCI of the culprit) is the only treatment proven to improve survival', 'Norepinephrine for MAP 65 or more', 'Dobutamine or milrinone to raise output once BP is supported', 'Mechanical support in selected patients (Impella, ECMO, IABP)'],
    avoid:['Beta-blockers and calcium channel blockers (negative inotropes)', 'Large fluid boluses when the wedge is high (pulmonary edema)', 'Nitroprusside or other vasodilators while hypotensive', 'Dopamine as first-line (more arrhythmias than norepinephrine)']},

  hypovol:{course:[
    {when:'Class I: under 15% loss', text:'Mild tachycardia only; BP normal.'},
    {when:'Class II: 15 to 30%', text:'HR over 100, narrow pulse pressure (raised diastolic from vasoconstriction), anxious.', set:{vit:{hr:112, sbp:112, dbp:88}}},
    {when:'Class III: 30 to 40%', text:'Systolic BP falls, HR over 120, confused, low urine output.', set:{vit:{hr:132, sbp:82, dbp:60}}},
    {when:'Class IV: over 40%', text:'HR over 140, very low BP, lethargic: immediately life threatening. Watch the trauma triad: hypothermia, acidosis, coagulopathy.', set:{vit:{hr:148, sbp:64, dbp:40, ci:1.3}}}],
    use:['Stop the bleeding (pressure, tourniquet, surgery, IR)', 'Blood products early, balanced 1:1:1 (plasma, platelets, red cells); tranexamic acid within 3 h of trauma', 'Permissive hypotension (SBP about 80 to 90) until bleeding is controlled, unless head injury', 'Calcium for transfusion-related hypocalcemia'],
    avoid:['Pressors as a substitute for volume (they hide the problem and worsen perfusion)', 'Large volumes of crystalloid (dilutional coagulopathy, acidosis, hypothermia)', 'Letting the patient get cold']},

  septic:{course:[
    {when:'Early (warm) shock', text:'Infection triggers widespread vasodilation and leaky capillaries: low SVR, high cardiac output, warm skin, bounding pulses, low diastolic BP.'},
    {when:'Hours', text:'Relative hypovolemia from leak, lactate rises, organs start to fail (kidneys, lungs, brain).'},
    {when:'Late (cold) shock', text:'Septic cardiomyopathy and volume loss: output falls, skin mottles, SVR may rise. Mortality climbs with every hour without antibiotics.', set:{vit:{sbp:74, dbp:40, ci:2.0, svr:1100, svo2:58}}}],
    use:['Antibiotics within 1 hour of recognizing septic shock, after cultures if no delay', 'At least 30 mL/kg crystalloid over 3 hours for shock or poor perfusion, then reassess fluid responsiveness and capillary refill', 'Norepinephrine first, to a MAP of 65 for most adults (60 to 65 is the suggested first target at age 65 and over); add vasopressin next', 'Hydrocortisone 200 mg a day while a vasopressor is needed', 'Source control (drain the abscess, remove the line)'],
    avoid:['Dopamine (more arrhythmias)', 'Phenylephrine as first-line (no inotropy)', 'Fluid beyond responsiveness (edema, ARDS)', 'Delaying antibiotics for imaging']},

  tamponade:{course:[
    {when:'Slow effusion (weeks)', text:'The pericardium stretches; liters can collect before pressure rises.'},
    {when:'Rapid effusion (minutes)', text:'As little as 100 to 200 mL raises pericardial pressure above the right heart filling pressure. The RA then RV collapse in diastole on echo.', set:{vis:{eff:0.5, col:0.4, swing:0.4}, vit:{hr:108, sbp:104, dbp:74, cvp:12}}},
    {when:'Decompensation', text:'Beck triad (low BP, raised JVP, muffled heart sounds), pulsus paradoxus over 10 mmHg, equalized diastolic pressures (CVP = RVDP = PAD = wedge), electrical alternans, then PEA arrest.', set:{vis:{eff:0.95, col:1, swing:1}}}],
    use:['Pericardiocentesis (or surgical drainage after surgery or trauma) is the treatment', 'Small fluid boluses as a bridge to raise filling pressure', 'Norepinephrine as a short bridge'],
    avoid:['Positive pressure ventilation and intubation if at all possible before drainage (cuts venous return and can cause arrest)', 'Diuretics and nitrates (lower preload)', 'Beta-blockers (the tachycardia is compensating)']},

  pe:{course:[
    {when:'Days before', text:'A deep vein thrombosis forms in the leg or pelvis (stasis, vessel injury, hypercoagulability: Virchow triad).'},
    {when:'Minutes', text:'The clot breaks off and lodges in the pulmonary arteries. Pulmonary vascular resistance rises; the thin RV dilates and the septum bows into the LV.', set:{vis:{pe:0.6, rvd:0.5}}},
    {when:'Hours', text:'RV ischemia (high wall stress, low coronary perfusion), troponin and BNP rise, the LV underfills: shock. Massive PE can cause PEA arrest.', set:{vis:{pe:1, rvd:1}}}],
    use:['Anticoagulation (heparin) for all unless contraindicated', 'Systemic thrombolysis (alteplase 100 mg over 2 h) for massive PE with shock if the bleeding risk is acceptable', 'Catheter-directed therapy or surgical embolectomy when it is not, for example after recent surgery', 'Norepinephrine for BP; cautious small fluid boluses only', 'Oxygen; avoid intubation if possible'],
    avoid:['Large fluid loads (overstretch the RV and worsen septal shift)', 'Intubation and high PEEP unless essential (can cause arrest)', 'Vasodilators that drop systemic pressure']},

  hfref:{course:[
    {when:'Months to years', text:'An injured LV dilates and its EF falls. Neurohormones (RAAS, sympathetic) retain salt and water and constrict vessels, which helps at first but drives further remodeling.'},
    {when:'Days before admission', text:'Weight gain, orthopnea, edema: filling pressures rise.', set:{vit:{cvp:13, paop:20, spo2:93, hr:98}}},
    {when:'Acute decompensation', text:'Wedge over 18 to 25 causes pulmonary edema. Profiles: warm and wet (most), cold and wet (low output), cold and dry.', set:{vit:{paop:28, spo2:88, rr:28}}}],
    use:['IV loop diuretic for congestion (dose 1 to 2.5 times the home oral dose)', 'Nitroglycerin for pulmonary edema with high BP (lowers preload and afterload)', 'CPAP or BiPAP for respiratory distress', 'Inotrope (dobutamine, milrinone) only for low output with hypoperfusion', 'Long term: ARNI or ACE inhibitor, evidence-based beta-blocker, MRA, SGLT2 inhibitor ("four pillars")'],
    avoid:['Starting or up-titrating beta-blockers during cold and wet decompensation (continue the home dose if possible)', 'Non-dihydropyridine calcium channel blockers (diltiazem, verapamil)', 'NSAIDs, thiazolidinediones', 'Too much IV fluid']},

  hcm:{course:[
    {when:'Adolescence to adulthood', text:'Genetic sarcomere mutation thickens the septum asymmetrically. Diastolic filling becomes stiff.'},
    {when:'With exertion or dehydration', text:'In a smaller, faster-emptying LV the stream pushes the mitral leaflet into the outflow tract (systolic anterior motion): LVOT obstruction and syncope.'},
    {when:'Risk', text:'Sudden cardiac death from VT/VF, especially in young athletes; AF and heart failure later.'}],
    use:['Beta-blockers or non-dihydropyridine calcium channel blockers (slow the rate, longer filling)', 'Fluids for hypotension; phenylephrine if pressor needed (raises afterload, keeps the outflow open)', 'Mavacamten (myosin inhibitor) for obstructive HCM; septal myectomy or alcohol ablation'],
    avoid:['Inotropes (dobutamine, epinephrine) and vasodilators (nitrates): they worsen obstruction', 'Diuretics in excess; dehydration', 'Digoxin']},

  ms:{course:[
    {when:'Rheumatic fever (childhood)', text:'Group A strep triggers an immune reaction that scars the valve; commissures fuse slowly over 10 to 20 years.', set:{vis:{mst:0.3, laa:0, qa:0, dil:[0, 0, 0.1, 0]}, rhythm:'nsr', hr:76}},
    {when:'Moderate', text:'Breathless on exertion; LA enlarges. Opening snap and rumble appear.', set:{vis:{mst:0.65, laa:0, qa:0, dil:[0, 0.05, 0.25, 0]}, rhythm:'nsr', hr:84}},
    {when:'Severe with AF', text:'The huge LA fibrillates, clot forms in the appendage, pulmonary pressures rise.', set:{vis:{mst:1, laa:1, qa:1, dil:[0.05, 0.1, 0.38, 0]}, rhythm:'af', hr:118}}],
    use:['Beta-blocker, diltiazem or digoxin to slow the rate', 'Warfarin for AF, prior embolism or LA clot', 'Diuretics; balloon valvuloplasty or surgery for severe MS'],
    avoid:['Tachycardia and large fluid boluses', 'DOACs in moderate-to-severe rheumatic MS with AF', 'Vasodilators that drop preload sharply in fixed stenosis']},

  ar:{course:[
    {when:'Years (compensated)', text:'The LV dilates and thickens to cope with the leak; patients feel well despite a wide pulse pressure.', set:{vis:{areg:0.6, dil:[0, 0, 0.03, 0.2]}}},
    {when:'Decompensation', text:'The LV fails: EF falls, breathlessness and angina appear.', set:{vis:{areg:1, dil:[0, 0, 0.05, 0.36]}}}],
    use:['Afterload reduction (ACE inhibitor, ARB, nifedipine) for hypertension', 'Valve replacement once symptomatic or the LV starts to fail'],
    avoid:['Beta-blockers and bradycardia (longer diastole, more regurgitation)', 'Intra-aortic balloon pump']},

  constrict:{course:[
    {when:'Months to years', text:'Inflammation (surgery, radiation, viral, TB) leaves the pericardium thick and fibrotic.', set:{rhythm:'nsr', hr:88, vis:{dil:[0.08, 0, 0.08, -0.04]}}},
    {when:'Constriction', text:'The rigid shell stops filling in mid diastole; venous pressure climbs, the liver swells, ascites forms. AF often follows.', set:{rhythm:'af', hr:96, vis:{dil:[0.18, 0, 0.16, -0.08]}}}],
    use:['Diuretics for symptoms', 'Anti-inflammatories when inflammation is active', 'Pericardiectomy'],
    avoid:['Aggressive rate slowing (output depends on rate)', 'Over-diuresis']},

  amyloid:{course:[
    {when:'Years before', text:'Bilateral carpal tunnel syndrome, spinal stenosis or biceps tendon rupture from the same protein deposits.', set:{rhythm:'nsr', hr:76, vis:{sept:0.3, dil:[0.08, 0, 0.08, 0]}}},
    {when:'Heart failure', text:'Walls thicken with infiltrate; the ventricles stiffen and the atria dilate and fibrillate.', set:{rhythm:'af', hr:88, vis:{sept:0.6, dil:[0.2, 0.05, 0.22, -0.1]}}}],
    use:['Loop diuretics in small steps', 'Tafamidis for transthyretin amyloid; chemotherapy for AL', 'Anticoagulation for AF'],
    avoid:['Digoxin', 'High-dose beta blockers, calcium channel blockers and vasodilators']},

  wellens:{course:[
    {when:'Unstable angina', text:'A ruptured plaque narrows the proximal LAD; chest pain comes and goes.', set:{mods:{}}},
    {when:'Pain-free (Wellens)', text:'The clot partly lyses and flow returns. The T waves in V2 and V3 go biphasic (type A) then deeply inverted (type B).', set:{mods:{wellA:true}}},
    {when:'Days later', text:'Without PCI the lesion often closes completely: a large anterior STEMI.', set:{mods:{invTV:true}}}],
    use:['Aspirin, P2Y12 inhibitor, heparin, statin', 'Early angiography and LAD stenting'],
    avoid:['Exercise or pharmacological stress testing', 'Discharging because the troponin is normal']},

  brugada:{course:[
    {when:'Baseline', text:'The pattern may be hidden or only saddle-shaped on a routine EKG.', set:{mods:{}}},
    {when:'Fever or drug trigger', text:'Sodium current falls further and the coved type 1 pattern appears in V1 and V2.', set:{mods:{brugada:true}}},
    {when:'At rest or asleep', text:'Phase 2 re-entry in the RV outflow tract triggers polymorphic VT and VF.', set:{rhythm:'pmvt', hr:230}}],
    use:['Antipyretics for any fever', 'ICD after arrest or arrhythmic syncope', 'Isoproterenol infusion or quinidine for VF storm'],
    avoid:['Sodium channel blockers (flecainide, propafenone, procainamide), TCAs, lithium', 'Cocaine, heavy alcohol, large meals; propofol infusions']},

  sss:{course:[
    {when:'Years', text:'Fibrosis of the sinus node with age: sinus bradycardia and poor rate response to exercise.', set:{rhythm:'sbrady', hr:48}},
    {when:'Tachy-brady', text:'Paroxysmal AF appears; each burst ends with a long sinus pause.', set:{rhythm:'sss', hr:70}}],
    use:['Dual-chamber pacemaker', 'Rate control and anticoagulation for the AF once paced'],
    avoid:['Beta blockers, diltiazem, verapamil or digoxin before pacing', 'Missing drug causes (donepezil, lithium, clonidine)']},

  aoendo:{course:[
    {when:'Days', text:'Bacteremia seeds the aortic valve; fever, malaise, new murmur.', set:{vis:{areg:0.3, vegao:1}}},
    {when:'Cusp destroyed', text:'Sudden severe regurgitation: pulmonary edema and cardiogenic shock.', set:{vis:{areg:1, vegao:1}}}],
    use:['Blood cultures, then IV antibiotics for 4 to 6 weeks', 'Nitroprusside and dobutamine as a bridge', 'Urgent valve surgery'],
    avoid:['IABP', 'Beta-blockers', 'Delaying surgery in heart failure, abscess or recurrent emboli']},
  as:{course:[
    {when:'Decades', text:'Calcium builds on the valve (age, bicuspid valve). The LV thickens (concentric hypertrophy) to push against it.'},
    {when:'Symptoms appear', text:'Angina, syncope, heart failure. Untreated survival after symptoms: about 5, 3 and 2 years.', set:{vis:{sten:0.8}}},
    {when:'Severe', text:'Valve area under 1 cm², mean gradient over 40 mmHg, peak velocity over 4 m/s. Slow-rising, late-peaking pulse (pulsus parvus et tardus).', set:{vis:{sten:1}}}],
    use:['Valve replacement (TAVR or surgical) once symptomatic or LV function falls', 'Phenylephrine for hypotension (keeps coronary perfusion)', 'Cautious diuretics for congestion'],
    avoid:['Vasodilators and nitrates (fixed outflow: BP falls without a rise in output)', 'Hypovolemia and tachycardia (shorter diastole, less filling and coronary flow)', 'Spinal anesthesia without careful planning']},

  pericarditis:{course:[
    {when:'Days', text:'Viral or idiopathic inflammation: sharp pleuritic chest pain better sitting forward, friction rub, widespread concave ST elevation with PR depression.'},
    {when:'Stage 2 to 4 EKG (days to weeks)', text:'ST returns to baseline, T waves flatten then invert, then normalize.'},
    {when:'Complications', text:'Effusion and tamponade, recurrence in up to 30% (less with colchicine), constrictive pericarditis rarely.'}],
    use:['NSAID (ibuprofen or high-dose aspirin) with a PPI, tapered over weeks', 'Colchicine for 3 months (halves recurrence)', 'Aspirin rather than other NSAIDs after a recent MI'],
    avoid:['Anticoagulants unless essential (hemorrhagic effusion)', 'Steroids as first-line (more recurrence) unless NSAIDs are contraindicated', 'Strenuous exercise until symptoms and markers settle (athletes: about 3 months)']},

  afrvr:{course:[
    {when:'Onset', text:'Triggers in the pulmonary veins start chaotic atrial activity. The atria quiver, the atrial kick is lost and the ventricular rate becomes fast and irregular.', set:{vis:{laa:0}}},
    {when:'Within 24 to 48 h', text:'Blood stagnates in the left atrial appendage (a blind pouch). Slow swirling flow ("smoke" on echo) starts to clot. This is why cardioversion after 48 h needs 3 weeks of anticoagulation or a TEE first.', set:{vis:{laa:0.5}}},
    {when:'Days to weeks', text:'A thrombus forms in the appendage. The risk depends on CHA₂DS₂-VASc (heart failure, hypertension, age, diabetes, stroke, vascular disease, sex).', set:{vis:{laa:1}}},
    {when:'Any time', text:'A piece of clot breaks off, travels up the aorta and blocks a brain artery: embolic stroke, often large (middle cerebral artery). AF causes about one in seven strokes.'},
    {when:'Months', text:'Persistent fast rates weaken the LV (tachycardia-induced cardiomyopathy); AF itself remodels the atria ("AF begets AF").'}],
    use:['Unstable: synchronized cardioversion (at least 200 J biphasic)', 'Rate control: beta-blocker or diltiazem if EF is preserved; amiodarone or digoxin if EF is low or BP is soft', 'Anticoagulation (DOAC preferred) when CHA₂DS₂-VASc is 2 or more in men, 3 or more in women', 'Treat triggers: sepsis, hypovolemia, thyroid, alcohol, electrolytes'],
    avoid:['Diltiazem or verapamil in decompensated HFrEF', 'AV-nodal blockers (adenosine, diltiazem, beta-blockers, digoxin) if pre-excited (WPW)', 'Cardioversion after 48 h (or unknown onset) without anticoagulation or TEE', 'Rate control in sepsis-driven AF before fixing the cause']},

  svt:{course:[
    {when:'Seconds', text:'A premature beat finds the fast AV-nodal pathway refractory, goes down the slow one and returns up the fast one: a re-entry loop starts.'},
    {when:'Minutes to hours', text:'Regular narrow tachycardia, palpitations, sometimes chest pain or dizziness. Rarely unstable unless very fast or with heart disease.'}],
    use:['Vagal maneuvers first (modified Valsalva with leg raise works in about 40%)', 'Adenosine 6 mg rapid push, then 12 mg', 'Then diltiazem or a beta-blocker; synchronized cardioversion if unstable', 'Long term: ablation (over 95% cure)'],
    avoid:['Adenosine in severe asthma, and in irregular wide-complex tachycardia (possible pre-excited AF)', 'Verapamil if VT has not been excluded (wide complex)']},

  vtpulse:{course:[
    {when:'Seconds', text:'Re-entry around scar from an old MI (or ischemia, cardiomyopathy, electrolytes) drives the ventricles at 150 to 250.'},
    {when:'Minutes', text:'Output falls; the patient may stay alert or become unstable (hypotension, chest pain, confusion, heart failure).'},
    {when:'Any moment', text:'VT can degenerate into VF (pulseless).', set:{rhythm:'vf', hr:0, vit:{sbp:20, dbp:10, ci:0.3}, vis:{qv:1, qa:0.5}}}],
    use:['Unstable: synchronized cardioversion 100 J', 'Stable monomorphic: amiodarone 150 mg over 10 min (or procainamide, lidocaine)', 'Correct potassium (4 to 5) and magnesium (over 2)', 'Treat ischemia; ICD later for secondary prevention'],
    avoid:['Treating wide-complex tachycardia as SVT with verapamil or diltiazem (can cause collapse)', 'Procainamide together with amiodarone (QT)', 'Unsynchronized shock with a pulse']},

  vf:{course:[
    {when:'0 to 4 min', text:'Coarse VF, highest chance of successful defibrillation. The brain has oxygen reserve for only a few minutes without CPR.'},
    {when:'4 to 10 min', text:'VF becomes finer as the heart runs out of energy; shocks work less well; CPR first matters more.'},
    {when:'Over 10 min', text:'Fine VF or asystole; survival is low without high-quality CPR and early defibrillation.', set:{rhythm:'asys', hr:0, vis:{qv:0, qa:0}}}],
    use:['Defibrillate immediately (120 to 200 J biphasic), CPR 2 min between rhythm checks', 'Epinephrine 1 mg every 3 to 5 min after the second shock', 'Amiodarone 300 mg (then 150 mg) or lidocaine after the third shock', 'Magnesium for torsades; treat Hs and Ts'],
    avoid:['Synchronized mode (the shock will not fire)', 'Long pauses in compressions (under 10 s for checks)', 'Atropine (not in current ACLS for arrest)']},

  pea:{course:[
    {when:'Seconds', text:'An organized rhythm continues but output is too low for a pulse: think volume, pump, pipe or obstruction.'},
    {when:'Minutes', text:'Without a reversible cause found, PEA slows and widens and often becomes asystole.'}],
    use:['CPR, epinephrine 1 mg every 3 to 5 min', 'Find and fix the cause: fluids or blood for hypovolemia, needle decompression for tension pneumothorax, pericardiocentesis for tamponade, lysis for PE, calcium and bicarbonate for hyperkalemia', 'Point-of-care ultrasound during pulse checks'],
    avoid:['Shocking (not shockable)', 'Amiodarone (not indicated)', 'Long interruptions for ultrasound']},

  chb:{course:[
    {when:'Before', text:'Often preceded by first-degree block, bundle branch block or Mobitz II (disease of the conduction system).'},
    {when:'Onset', text:'No atrial impulses reach the ventricles. A slow escape rhythm takes over: junctional (narrow, 40 to 60) or ventricular (wide, 20 to 40). Output falls: dizziness, syncope (Stokes-Adams), hypotension.'},
    {when:'Risk', text:'The escape rhythm can fail (asystole) or allow torsades (long pauses).'}],
    use:['Transcutaneous pacing right away if unstable, then transvenous pacing, then a permanent pacemaker', 'Atropine 1 mg (may work for a narrow junctional escape; often fails for wide escape)', 'Epinephrine or dopamine infusion as a bridge', 'Look for reversible causes: inferior MI, hyperkalemia, drugs (beta-blockers, calcium channel blockers, digoxin), Lyme disease'],
    avoid:['Lidocaine or amiodarone to "treat" the wide escape rhythm (it may be the only thing keeping the patient alive)', 'Beta-blockers, calcium channel blockers, digoxin']},

  pacefail:{course:[
    {when:'Hours to days after insertion', text:'Lead dislodgement is most common soon after implant; a temporary lead can migrate with patient movement.'},
    {when:'Any time', text:'Threshold rises with ischemia, hyperkalemia, acidosis, antiarrhythmic drugs; the lead can fracture or the battery deplete.'}],
    use:['Increase the output (mA) and check connections and battery', 'Reposition the patient (left side down for a temporary lead) and get a chest X-ray', 'Transcutaneous pacing as backup; atropine or epinephrine while you fix it', 'Correct potassium and acidosis'],
    avoid:['Assuming capture from the monitor alone: always confirm a pulse at the paced rate']},

  hyperk:{course:[
    {when:'K 5.5 to 6.5', text:'Peaked, narrow T waves.', set:{mods:{peakedT:true}}},
    {when:'K 6.5 to 8', text:'P waves flatten and disappear, PR prolongs, QRS widens.', set:{mods:{peakedT:true, wideQRS:true}}},
    {when:'K over 8', text:'QRS merges with the T wave into a sine wave, then VF or asystole. EKG changes can be absent even at high levels.', set:{rhythm:'sine', hr:76, mods:{sine:true}, vit:{sbp:70, dbp:40}}}],
    use:['Calcium (chloride or gluconate) first to stabilize the membrane if the EKG is changed', 'Shift K into cells: insulin 10 units with glucose, albuterol nebulizer', 'Remove K: loop diuretic, potassium binders, dialysis', 'Sodium bicarbonate if acidotic'],
    avoid:['Potassium-containing fluids and drugs that raise K (ACE inhibitors, spironolactone, NSAIDs, succinylcholine)', 'Insulin without glucose (hypoglycemia)', 'Relying on the EKG to rule out danger']},

  tdp:{course:[
    {when:'Before', text:'QT prolongs (drugs such as haloperidol, ondansetron, macrolides, quinolones, methadone; low K or Mg; bradycardia; congenital). A QTc over 500 ms is high risk.'},
    {when:'Trigger', text:'A pause followed by an early beat landing on the long T wave (short-long-short sequence) sets off torsades.'},
    {when:'Seconds to minutes', text:'Runs may stop by themselves (syncope) or degenerate into VF.'}],
    use:['Unstable or pulseless: unsynchronized defibrillation first (polymorphic VT cannot be synchronized)', 'Then magnesium 2 g IV even if Mg is normal, to stop it recurring', 'Stop QT-prolonging drugs; keep K over 4 and Mg over 2', 'Overdrive pacing or isoproterenol to raise the rate and shorten QT'],
    avoid:['Amiodarone, procainamide, sotalol (prolong QT further)', 'Ondansetron, haloperidol and other QT-prolonging drugs']},

  postopbleed:{course:[
    {when:'First hours after surgery', text:'Coagulopathy (heparin, bypass circuit, hypothermia, low platelets) or a surgical bleed: chest tube output rises.'},
    {when:'Next', text:'If the tubes clot off, blood collects around the heart: tamponade can be localized (one chamber compressed), so classic signs may be missing. Sudden drop in tube output with rising CVP and falling BP is a warning.', set:{vis:{eff:0.8, col:1}}},
    {when:'Minutes', text:'Low output, then arrest. Emergency resternotomy within 5 minutes.'}],
    use:['Blood products guided by TEG or ROTEM; protamine if heparin effect remains; warm the patient', 'Keep SBP modest (avoid hypertension stressing suture lines)', 'Return to the OR or bedside resternotomy for tamponade'],
    avoid:['Stripping chest tubes routinely (high negative pressure); keep them patent per protocol', 'Pressors and fluids alone to "treat" tamponade without drainage']},

  postopaf:{course:[
    {when:'Day 2 to 3 after surgery', text:'Peak time for post-op AF (25 to 40% after CABG, more after valve surgery): inflammation, catecholamines, atrial stretch, electrolyte shifts.'},
    {when:'Days', text:'Most revert to sinus within 24 to 48 h. Persistent AF over 48 h needs anticoagulation considered against bleeding risk.'}],
    use:['Beta-blocker (prevention and rate control), amiodarone for rhythm control or low BP', 'Correct low potassium and magnesium; topping potassium up to 4.5 did not prevent AF better than treating it under 3.6 (TIGHT K, 2024)', 'Synchronized cardioversion if unstable', 'Epicardial wires allow atrial overdrive pacing for flutter'],
    avoid:['Diltiazem with low output or after recent beta-blocker loading with hypotension', 'Anticoagulation too early when the bleeding risk is high']},

  dissection:{course:[
    {when:'Seconds', text:'An intimal tear lets blood split the aortic wall into a false lumen. Sudden tearing pain, maximal at onset, radiating to the back.'},
    {when:'Minutes to hours', text:'The dissection propagates. Type A can tear back to the root: aortic regurgitation, coronary occlusion (often RCA: inferior STEMI), rupture into the pericardium (tamponade), stroke, limb or gut ischemia.'},
    {when:'Without surgery', text:'About 1 in 4 patients with type A die within 48 hours (0.5% every hour). Of those sent to surgery at once, about 1 in 23 do.'}],
    use:['Beta-blocker first (esmolol or labetalol) to HR 60 to 80, then a vasodilator (nicardipine, nitroprusside) to SBP 100 to 120', 'Analgesia (opioid) to reduce sympathetic drive', 'Emergency surgery for type A'],
    avoid:['Vasodilators before beta-blockade (reflex tachycardia raises wall shear stress)', 'Anticoagulants and antiplatelets (it may look like an MI)', 'Pericardiocentesis for tamponade from dissection except as a last-resort bridge (can worsen bleeding)']},

  mrpap:{course:[
    {when:'Days 2 to 7 after MI', text:'The posteromedial papillary muscle (single RCA supply) ruptures. A leaflet flails and blood shoots back into a normal-sized left atrium.'},
    {when:'Minutes', text:'Flash pulmonary edema and cardiogenic shock. Giant v waves on the wedge tracing. The murmur can be soft because pressures equalize quickly.'}],
    use:['Afterload reduction (nitroprusside if BP allows) to favor forward flow', 'IABP or Impella to unload the LV', 'Emergency surgery'],
    avoid:['Pressors that raise afterload without support (more regurgitation)', 'Beta-blockers', 'Delaying surgery for medical stabilization alone']},

  vsr:{course:[
    {when:'Days 3 to 5 after MI', text:'The necrotic septum tears (more often after late or no reperfusion). Blood shunts left to right in systole.'},
    {when:'Hours', text:'RV volume overload, pulmonary overcirculation, falling systemic output. New harsh holosystolic murmur with a thrill. Oxygen step-up from RA to PA.'}],
    use:['Afterload reduction and mechanical support (IABP, Impella, ECMO) as a bridge', 'Surgical or percutaneous closure'],
    avoid:['Raising systemic resistance more than needed (increases the shunt)', 'Fluid loading']},

  takotsubo:{course:[
    {when:'Hours after a stressor', text:'An emotional or physical shock (bereavement, sepsis, surgery) floods the heart with catecholamines. The apex stops moving while the base contracts hard: apical ballooning, like a Japanese octopus pot.'},
    {when:'Days', text:'EKG may mimic STEMI, troponin rises modestly, coronaries are open. Risks: LVOT obstruction, LV thrombus, QT prolongation and torsades, cardiogenic shock.'},
    {when:'Weeks', text:'LV function usually recovers within 1 to 4 weeks; recurrence in about 5 to 10%.'}],
    use:['Supportive care; beta-blocker once stable', 'If LVOT obstruction with shock: fluids, phenylephrine, beta-blocker (esmolol)', 'Anticoagulate if there is LV thrombus', 'Mechanical support for shock without obstruction'],
    avoid:['Catecholamine inotropes (dobutamine, epinephrine): they can worsen obstruction and the underlying cause', 'QT-prolonging drugs']},

  lvad:{course:[
    {when:'After implant', text:'Continuous flow from the LV to the aorta. Pulse pressure narrows; the aortic valve may stay closed.'},
    {when:'Complications over time', text:'Pump thrombosis (rising LDH, hemolysis, power spikes), driveline infection, GI bleeding (acquired von Willebrand), stroke, RV failure, suction events when underfilled.'}],
    use:['Doppler MAP target 70 to 90', 'Warfarin (INR 2 to 3) and aspirin per device protocol', 'Fluid for suction events or low flow from hypovolemia; inotropes or pulmonary vasodilators for RV failure'],
    avoid:['Holding back chest compressions when the patient is unresponsive with poor perfusion: start them while someone else checks the pump (hum, alarms, power). With good perfusion do not compress', 'High afterload (hypertension reduces pump flow and raises stroke risk)', 'NSAIDs (bleeding)']},

  ecmo:{course:[
    {when:'Start', text:'VA-ECMO restores circulation and oxygenation immediately, but the returning arterial flow raises afterload on the failing LV.'},
    {when:'Hours to days', text:'Watch for LV distension (no ejection, rising wedge, pulmonary edema, aortic root stasis and thrombus), differential (north-south) hypoxia, limb ischemia, bleeding, hemolysis.'},
    {when:'Recovery or bridge', text:'Wean when the heart recovers, or bridge to a durable device or transplant.'}],
    use:['Low-dose inotrope to keep the aortic valve opening', 'LV venting (Impella, septostomy) if the LV distends', 'Anticoagulation with heparin; distal perfusion cannula for the leg'],
    avoid:['High pump flow without LV unloading', 'Excess pressor (raises afterload on the LV)']},

  aflutter:{course:[
    {when:'Onset', text:'A macro re-entry loop runs around the tricuspid annulus at about 300 a minute; the AV node usually conducts 2:1 (rate about 150).'},
    {when:'Risk', text:'Sudden 1:1 conduction (with exercise or class IC drugs) can give rates near 300. Stroke risk is similar to AF.'}],
    use:['Synchronized cardioversion (200 J biphasic) if unstable', 'Rate control with beta-blocker or diltiazem (harder than in AF)', 'Anticoagulate as for AF; ablation of the cavotricuspid isthmus cures typical flutter'],
    avoid:['Class IC drugs (flecainide) without an AV-nodal blocker (risk of 1:1 conduction)']},

  wpwaf:{course:[
    {when:'Baseline', text:'An accessory pathway (bundle of Kent) bypasses the AV node: short PR and delta wave.'},
    {when:'AF starts', text:'Impulses race down the accessory pathway with no AV-node filter: irregular, very fast (over 250), wide and varying QRS.'},
    {when:'Minutes', text:'Can degenerate into VF, especially if the AV node is blocked by drugs.', set:{rhythm:'vf', hr:0, vit:{sbp:20, dbp:10}, vis:{qv:1}}}],
    use:['Synchronized cardioversion if unstable', 'Procainamide (or ibutilide) if stable', 'Ablation of the pathway afterwards'],
    avoid:['Adenosine, beta-blockers, calcium channel blockers, digoxin and IV amiodarone: they block the AV node and push more impulses down the accessory pathway (ABCD)']},

  mob2:{course:[
    {when:'Baseline', text:'Disease below the AV node (often with bundle branch block or after anterior MI).'},
    {when:'Unpredictably', text:'Constant PR with dropped beats; can progress suddenly to complete heart block or asystole.'}],
    use:['Transcutaneous pacing pads on, transvenous then permanent pacemaker', 'Epinephrine or dopamine as a bridge'],
    avoid:['Relying on atropine (may increase the atrial rate and worsen the block below the node)', 'AV-nodal blockers']},

  endocarditis:{course:[
    {when:'Days to weeks', text:'Bacteria (Staph aureus in people who inject drugs) stick to the tricuspid valve and form a vegetation.'},
    {when:'Weeks', text:'Septic emboli travel to the lungs (multiple cavitating nodules). The valve is destroyed: tricuspid regurgitation, right heart failure.'},
    {when:'Complications', text:'Abscess, heart block (aortic root abscess on the left side), persistent bacteremia, left-sided disease causes stroke and systemic emboli.'}],
    use:['Blood cultures (3 sets) before antibiotics', 'IV antibiotics for 2 to 6 weeks (e.g. vancomycin or cefazolin for Staph)', 'Surgery for heart failure, uncontrolled infection, large vegetations with emboli'],
    avoid:['Starting anticoagulation for the vegetation (no benefit, bleeding and hemorrhagic stroke risk)', 'Short or oral-only courses for Staph aureus bacteremia']},

  hypothermia:{course:[
    {when:'Mild (89.6 to 95 °F, 32 to 35 °C)', text:'Shivering, tachycardia, then slowing.'},
    {when:'Moderate (82.4 to 89.6 °F, 28 to 32 °C)', text:'Shivering stops, bradycardia, Osborn (J) waves, AF, confusion.'},
    {when:'Severe (under 82.4 °F, 28 °C)', text:'VF or asystole; rough handling can trigger VF.', set:{rhythm:'vf', hr:0, vit:{sbp:20, dbp:10}, vis:{qv:1}}}],
    use:['Gentle handling, active rewarming (warm IV fluids, forced air, ECMO for arrest)', 'In arrest below 86 °F (30 °C): CPR, and one shock; if it fails, wait for 86 °F before shocking again (2025 AHA; the European text allows up to three)', 'Epinephrine may wait until 86 °F (30 °C); between 86 and 95 °F (30 to 35 °C) give it at double the usual interval'],
    avoid:['Treating the bradycardia with atropine or pacing (it is physiological for the temperature)', 'Declaring death before rewarming ("not dead until warm and dead")']},

  digoxin:{course:[
    {when:'Therapeutic', text:'Scooped ST segments ("digoxin effect", not toxicity), slower AV conduction.'},
    {when:'Toxicity', text:'Nausea, vomiting, yellow-green vision, confusion. Any arrhythmia: AV block, atrial tachycardia with block, junctional rhythm, bidirectional VT. Worse with hypokalemia, renal failure, amiodarone or verapamil.'},
    {when:'Acute overdose', text:'Hyperkalemia (blocked Na/K pump) predicts mortality.'}],
    use:['Digoxin-specific antibody (DigiFab) for life-threatening arrhythmia, K over 5 in acute overdose, or end-organ dysfunction', 'Correct K and Mg; pacing for block not responding to atropine'],
    avoid:['Calcium for hyperkalemia in digoxin toxicity (traditionally avoided; DigiFab is the priority)', 'Cardioversion unless unavoidable (use low energy)', 'Amiodarone and verapamil (raise digoxin levels)']},

  pah:{course:[
    {when:'Years', text:'Pulmonary arterioles thicken and narrow; PVR rises. The RV hypertrophies, then dilates and fails.'},
    {when:'Decompensation', text:'Any insult (infection, arrhythmia, hypoxia, anesthesia) tips the RV into failure: rising CVP, falling output, septum bowing into the LV.'}],
    use:['Keep systemic BP up (norepinephrine, vasopressin) to perfuse the RV', 'Inotrope (dobutamine, milrinone); inhaled nitric oxide or epoprostenol', 'Oxygen, avoid acidosis and hypercapnia', 'Careful diuresis if overloaded; maintain sinus rhythm'],
    avoid:['Hypoxia, hypercapnia, acidosis and high PEEP (all raise PVR)', 'Large fluid boluses', 'Systemic vasodilators that drop SBP', 'Stopping a chronic prostacyclin infusion even briefly (rebound crisis)']},

  cpb:{course:[
    {when:'Before bypass', text:'Full heparinization (ACT over 400 to 480 s), cannulas placed in the aorta and right atrium.'},
    {when:'On bypass', text:'The machine takes over circulation and gas exchange; the heart is arrested with cold cardioplegia so the surgeon can work on a still heart.'},
    {when:'Coming off', text:'Rewarm, reperfuse, restart the heart, ventilate, then wean flow. Protamine reverses heparin.'},
    {when:'First hours in ICU', text:'Watch bleeding, tamponade, vasoplegia, low output, arrhythmias, electrolytes and temperature.'}],
    use:['Inotropes (epinephrine, milrinone, dobutamine) for low output after bypass', 'Vasopressin or norepinephrine for vasoplegia', 'Epicardial pacing for bradycardia or heart block'],
    avoid:['Protamine too fast (hypotension, pulmonary hypertension, anaphylaxis)', 'Hypertension after surgery (bleeding from suture lines)']},

  cabg:{course:[
    {when:'Hours', text:'Grafts carry blood past the blockages. Watch bleeding, BP, temperature and rhythm.'},
    {when:'Days 2 to 3', text:'Post-op AF peaks; delirium and kidney injury may appear.'},
    {when:'Years', text:'LIMA grafts stay open in about 90% at 10 years; vein grafts close more often (about half at 10 years), so secondary prevention matters.'}],
    use:['Aspirin within 6 hours, high-intensity statin, beta-blocker', 'Glucose under 180; correct low potassium and magnesium', 'Cardiac rehabilitation'],
    avoid:['NSAIDs after CABG (more MI and stroke)', 'Lifting and pushing with the arms for 6 to 8 weeks (sternal precautions)']},
  asystole:{course:[{when:'Minutes', text:'Without circulation the brain is damaged within 4 to 6 minutes; every minute without CPR cuts survival.'}, {when:'After ROSC', text:'Post-cardiac arrest syndrome: brain injury, myocardial stunning, systemic inflammation.'}], use:['CPR, epinephrine every 3 to 5 min, treat Hs and Ts'], avoid:['Shocks', 'Long pauses in compressions']},
  bbccb:{course:[{when:'1 to 6 h', text:'Immediate-release tablets act within hours; extended-release can be delayed up to 12 to 24 h.'}, {when:'Hours to days', text:'Bradycardia, AV block, hypotension; CCB causes hyperglycemia and acidosis; non-cardiogenic edema can follow.'}], use:['Calcium, high-dose insulin, glucagon, pressors, pacing, ECMO'], avoid:['More nodal blockers', 'Under-dosing insulin out of fear of hypoglycemia (give dextrose instead)']},
  anaphylaxis:{course:[{when:'Minutes', text:'Skin, airway and circulation within 5 to 30 minutes of IV exposure.'}, {when:'1 to 72 h', text:'A biphasic reaction recurs in up to 5%.'}], use:['IM epinephrine, fluids, airway, epinephrine infusion'], avoid:['Delaying epinephrine for antihistamines', 'Standing the patient up (empty ventricle syndrome)']},
  flash:{course:[{when:'Minutes', text:'Afterload spike, LV diastolic pressure rises, alveolar flooding.'}, {when:'Hours with treatment', text:'Rapid improvement with BiPAP and nitrates; look for triggers (ischemia, renal artery stenosis, missed dialysis).'}], use:['BiPAP, high-dose nitroglycerin, diuretic'], avoid:['Fluids', 'Morphine']},
  myocarditis:{course:[{when:'1 to 2 weeks after a viral illness', text:'Immune response damages the myocardium.'}, {when:'Days to weeks', text:'Fulminant cases often recover fully with mechanical support; others develop dilated cardiomyopathy.'}], use:['Inotropes, mechanical support, biopsy-directed immunosuppression'], avoid:['NSAIDs', 'Exercise for 3 to 6 months']},
  wenck:{course:[{when:'First 24 to 72 h of inferior MI', text:'AV nodal ischemia and vagal tone; usually resolves.'}], use:['Reperfusion, atropine if symptomatic'], avoid:['Nodal blockers']},
  hypok:{course:[{when:'K 3.0 to 3.5', text:'Usually symptom free.'}, {when:'K under 2.5', text:'U waves, ectopy, weakness, ileus, rhabdomyolysis, arrhythmias.'}], use:['Magnesium and potassium replacement'], avoid:['Insulin, albuterol and diuretics without replacement']},
  rupture:{course:[{when:'Day 3 to 5 after MI', text:'The necrotic wall is weakest before scar forms.'}, {when:'Minutes', text:'Acute tamponade and PEA; mortality is very high without surgery.'}], use:['Pericardiocentesis as a bridge, emergency surgery'], avoid:['Anticoagulants and thrombolytics']},
  tca:{course:[{when:'Within 6 h', text:'Most serious toxicity appears within 6 hours of ingestion.'}, {when:'Hours', text:'QRS widening, hypotension, seizures, VT.'}], use:['Sodium bicarbonate, hyperventilation, norepinephrine, benzodiazepines'], avoid:['Class IA, IC and III antiarrhythmics', 'Physostigmine', 'Flumazenil']},
};
