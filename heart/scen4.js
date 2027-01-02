// More cardiac scenarios (2026-12-20, round 4): missing ICU staples. Neonatal resuscitation at birth,
// burn shock in the first 24 hours, and the autonomic storm of delirium tremens with fast atrial fibrillation.
// Same format as scen.js; appended to SCEN there. US English and US units (epinephrine, glucose in mg/dL).
// Guidance used: AHA/AAP Neonatal Resuscitation Program 8th edition (2020, reaffirmed 2025 focused update),
// American Burn Association 2023, AHA 2023 atrial fibrillation guideline, ASAM 2020 alcohol withdrawal guideline.
const N = {hr:75, sbp:118, dbp:72, spo2:98, cvp:6, pas:24, pad:10, paop:10, co:5.2, ci:2.9, svr:1100, svo2:72, rr:14};
const V = o => { const v = Object.assign({}, N, o);
  if (o.ci != null && o.co == null) v.co = Math.round(o.ci * 18) / 10;
  if (o.svr == null && (o.ci != null || o.sbp != null)) { if (v.co < 0.5) { v.svr = ''; return v; } const map = (v.sbp + 2 * v.dbp) / 3; v.svr = Math.round((map - v.cvp) * 80 / v.co / 10) * 10; }
  return v; };

export const SCEN4 = [

{id:'neoresus', g:'Cardiac arrest', title:'Newborn not breathing at birth: neonatal resuscitation', rhythm:'sbrady', hr:48, kid:{hr:[110, 170], map:35, rr:'30-60'}, lead:'II',
 vit:V({hr:48, sbp:42, dbp:24, spo2:40, cvp:5, ci:1.1, svo2:30, rr:0}), mods:{pulseless:false}, view:'front',
 sum:'A 3.2 kg baby is born at 39 weeks after a long second stage with thick meconium in the amniotic fluid. The mother is 29 and well. At 60 seconds the baby is floppy, blue and making no effort to breathe; the heart rate counted over 6 seconds is about 48 a minute.',
 find:['The three questions at birth: term? good tone? breathing or crying? Any "no" starts the resuscitation steps', 'Heart rate is the single most important sign: under 100 means start positive pressure ventilation, under 60 after 30 seconds of effective ventilation means start compressions',
  'Normal pre-ductal saturation (right hand) climbs slowly: about 60 to 65% at 1 minute, 70 to 75% at 3 minutes, 85 to 95% at 10 minutes. A blue baby at 2 minutes is not necessarily failing',
  'The newborn circulation is transitioning: the lungs must open and pulmonary vascular resistance must fall before the ductus arteriosus and foramen ovale close',
  'Nearly all newborn bradycardia is caused by lungs that have not been inflated, not by the heart itself'],
 mgmt:['Warm, dry, stimulate, position the airway and clear it only if obstructed. Routine suctioning for meconium, even thick meconium, is no longer recommended',
  'Positive pressure ventilation within the first minute (the "golden minute"): rate 40 to 60 a minute, starting pressure about 20 to 25 cmH2O in a term baby, air (21% oxygen) to begin with',
  'If the heart rate does not rise, run MR SOPA: Mask adjust, Reposition, Suction, Open mouth, Pressure up, Alternative airway (laryngeal mask or intubation)',
  'Heart rate under 60 after 30 seconds of ventilation through a secured airway: compressions at 3 to 1 with breaths (90 compressions and 30 breaths a minute), two thumbs encircling the chest, one third of the chest depth, and raise the oxygen to 100%',
  'Epinephrine 0.02 mg/kg IV (0.2 mL/kg of the 0.1 mg/mL strength) through an umbilical venous catheter, repeated every 3 to 5 minutes; the endotracheal route (0.1 mg/kg) is a second choice only',
  'Volume: 10 mL/kg of normal saline or blood over 5 to 10 minutes if there was blood loss and the baby stays shocked'],
 watch:['Delay cord clamping for at least 60 seconds in a vigorous baby, but not in one who needs resuscitation now',
  'The commonest reason a newborn does not improve is ineffective mask ventilation: watch the chest rise and the heart rate, not the clock',
  'Beware the shocked baby who does not respond to ventilation: tension pneumothorax, a diaphragmatic hernia (scaphoid abdomen, no breath sounds on the left), duct-dependent congenital heart disease and severe blood loss all look alike at first',
  'What else could it be? If the heart rate will not rise with good ventilation: a blocked or displaced airway first, then pneumothorax, congenital diaphragmatic hernia, hypovolemia from cord or placental bleeding, duct-dependent heart disease, and in a very preterm baby surfactant deficiency. Opioids given to the mother cause a flat, apneic baby with a good heart rate: ventilate, and do not give naloxone.',
  'Keep the temperature between 97.7 and 99.5 °F (36.5 and 37.5 °C); cold babies acidify, bleed and do worse. Therapeutic cooling is a decision for afterwards, in a unit, for moderate or severe encephalopathy'],
 tx:[{label:'Positive pressure ventilation, 21% oxygen, 40 to 60 a minute', set:{rhythm:'sbrady', hr:78, vit:{hr:78, sbp:48, dbp:28, spo2:62, ci:1.7, svo2:42, rr:40}}, note:'The chest rises and the heart rate climbs: the lungs were the problem. Ventilation alone fixes the great majority of newborn bradycardia.'},
  {label:'MR SOPA, then compressions 3:1 with 100% oxygen', set:{rhythm:'sbrady', hr:58, vit:{hr:58, sbp:44, dbp:26, spo2:70, ci:1.4, svo2:38, rr:30}}, note:'Corrective steps first, then compressions with a secured airway. Pause to count the heart rate every 60 seconds, using the EKG leads rather than palpation.'},
  {label:'Epinephrine 0.02 mg/kg through an umbilical venous line', set:{rhythm:'stach', hr:150, vit:{hr:150, sbp:62, dbp:36, spo2:88, ci:2.6, svo2:58, rr:44}}, note:'Heart rate over 100 and rising saturations: stop compressions, keep ventilating, and move to the neonatal unit for cooling assessment and glucose monitoring.'}]},

{id:'burnshock', g:'Shock and hemodynamics', title:'Burn shock: 45% burn, 6 hours in', rhythm:'stach', hr:132, lead:'II',
 vit:V({hr:132, sbp:92, dbp:58, spo2:97, cvp:3, pas:18, pad:7, paop:6, co:4.3, ci:1.9, svo2:52, rr:26}), view:'front',
 sum:'A 48-year-old man with a 45% flame burn is 6 hours out from the injury. He weighs 101 kg. He has had 1.2 liters of fluid so far, less than half of what the formula calls for. He is cold, tachycardic and oliguric, and his lactate is rising.',
 find:['Burn shock is hypovolemic AND distributive: plasma leaks out of burned and unburned capillaries for 24 to 48 hours, and inflammatory mediators depress the myocardium for the first 24 hours',
  'Numbers of a dry heart: low CVP and PAOP, low cardiac index, high SVR, low SvO2, urine output under 0.5 mL/kg/h',
  'A high hematocrit early in a burn means plasma has left the vessels (albumin leaks out with it and falls), not that the patient is well filled',
  'Hyperkalemia appears early from cell death and rhabdomyolysis (especially in electrical burns); hypokalemia follows later with diuresis'],
 mgmt:['Modified Parkland: 2 mL × kg × %TBSA of lactated Ringer in the first 24 hours from the time of the burn, half in the first 8 hours. For 101 kg and 45%: about 9,090 mL, so roughly 570 mL/h to start',
  'Titrate to urine output 0.5 mL/kg/h in adults (1 mL/kg/h in children and in electrical burns with myoglobinuria), not to the formula',
  'Lactated Ringer rather than normal saline: large volumes of saline cause a hyperchloremic acidosis. Albumin after 8 to 12 hours reduces total volume in those needing more than predicted',
  'Vasopressors only after filling; they tighten an already clamped circulation and can worsen burn wound perfusion',
  'Look for and treat carbon monoxide and cyanide, and get an early escharotomy for circumferential burns'],
 watch:['Over-resuscitation ("fluid creep") is now a commoner killer than under-resuscitation: abdominal compartment syndrome, limb compartments, pulmonary edema and the need for escharotomy all rise with volume',
  'Myocardial depression means the heart rate stays high even once filled; do not chase it with beta-blockers in the first 24 hours',
  'What else could it be? Shock in a burn patient is burn shock until about 24 hours, but check for bleeding from another injury, carbon monoxide and cyanide, tension pneumothorax, abdominal compartment syndrome, myocardial contusion in blast or electrical injury, and sepsis if it starts after day 3',
  'Do not use the burn formula to replace blood loss from other trauma: look for the other injury'],
 tx:[{label:'Catch up the lactated Ringer and titrate to urine output', set:{rhythm:'stach', hr:112, vit:{hr:112, sbp:112, dbp:66, cvp:8, pas:24, pad:11, paop:12, co:6.7, ci:3.0, svo2:66, rr:20}}, note:'Filling restores preload: cardiac index and SvO2 rise, lactate falls and urine output reaches 0.5 mL/kg/h. Reassess hourly and come back down as the leak closes.'},
  {label:'Add albumin after 8 to 12 hours', set:{hr:110, vit:{dbp:66, sbp:112, hr:110, rr:18, cvp:9, paop:13, co:7.2, ci:3.2, svo2:68}}, note:'Colloid holds volume inside the vessels once the capillary leak begins to close, and lowers the total crystalloid needed.'},
  {label:'Start norepinephrine instead of filling', set:{rhythm:'stach', hr:128, vit:{rr:24, hr:128, sbp:106, dbp:70, cvp:4, paop:7, co:4.0, ci:1.8, svo2:48}}, note:'The blood pressure looks better while the cardiac output does not: vasopressors on an empty circulation raise the number and starve the tissues, including the burn wound.'}]},

{id:'dtaf', g:'Arrhythmias', title:'Delirium tremens: autonomic storm with fast atrial fibrillation', rhythm:'af', hr:148, lead:'II',
 vit:V({hr:148, sbp:168, dbp:96, spo2:95, cvp:4, pas:26, pad:12, paop:11, ci:3.6, svo2:68, rr:28}), mods:{}, view:'front',
 sum:'A 56-year-old man, admitted 3 days ago after a fall, drinks a bottle of vodka a day and has not had a drink since admission. Overnight he became sweaty, shaky and frankly confused, seeing insects on the walls. His heart is now racing irregularly at about 148 and his blood pressure is 168/96. Magnesium 1.3 mg/dL, potassium 3.1 mEq/L, glucose 104 mg/dL.',
 find:['Withdrawal timeline: tremor and anxiety at 6 to 24 hours, seizures at 12 to 48 hours, alcoholic hallucinosis at 12 to 24 hours (with a clear sensorium), delirium tremens at 48 to 96 hours (confused, disoriented, fever, sweating, heart rate often over 120)',
  'The arrhythmia is driven by catecholamines, low magnesium and low potassium, not by primary heart disease: "holiday heart" in its sickest form',
  'Mortality of untreated delirium tremens is about 15%, falling to 1 to 4% with treatment; the deaths come from arrhythmia, aspiration, seizures and missed injuries',
  'Look for what else the fall and the drinking may have caused: head injury, infection, pancreatitis, Wernicke encephalopathy, hypoglycemia'],
 mgmt:['Symptom-triggered benzodiazepines are the treatment: diazepam 10 mg IV or lorazepam 2 to 4 mg IV, repeated and escalated every 10 to 15 minutes until the patient is calm (lorazepam if liver failure)',
  'Phenobarbital, alone or with benzodiazepines, for resistant delirium tremens; dexmedetomidine or propofol as an adjunct in the ICU (neither prevents seizures on its own)',
  'Thiamine 500 mg IV three times a day for 2 to 3 days before or with any glucose, plus magnesium, potassium and phosphate replacement',
  'Rate control follows sedation and electrolytes. Beta-blockers alone mask withdrawal and do not treat it; they are an adjunct once benzodiazepines are running',
  'Cardiovert only if the atrial fibrillation itself is causing shock, ischemia or pulmonary edema: it usually reverts once the storm is treated'],
 watch:['Do not use a CIWA-Ar score in a patient who cannot answer questions or who is intubated: use a sedation scale and fixed or front-loaded dosing instead',
  'Giving glucose before thiamine in a malnourished drinker can precipitate Wernicke encephalopathy',
  'What else could it be? Sepsis, thyroid storm, sympathomimetic or anticholinergic poisoning, serotonin syndrome, neuroleptic malignant syndrome, hepatic encephalopathy, Wernicke encephalopathy, a subdural hematoma after the fall, and simple ICU delirium all give a confused, tachycardic patient. The giveaway here is the timing after the last drink, the tremor, the sweating and the visual hallucinations'],
 tx:[{label:'Front-loaded diazepam, thiamine, magnesium and potassium', set:{rhythm:'af', hr:104, vit:{hr:104, sbp:138, dbp:82, ci:3.0, svo2:70, rr:18}}, note:'Sedation turns off the sympathetic storm: the rate falls without any rate-control drug, and the replaced magnesium and potassium stabilize the atria.'},
  {label:'Correct magnesium and potassium, then reassess the rhythm', set:{rhythm:'nsr', hr:92, vit:{hr:92, sbp:132, dbp:78, ci:2.9, svo2:71, rr:16}}, note:'Many episodes revert to sinus rhythm once magnesium is above 2 mg/dL and potassium above 4 mEq/L and the withdrawal is treated.'},
  {label:'Metoprolol alone, no benzodiazepine', set:{rhythm:'af', hr:112, vit:{hr:112, sbp:130, dbp:80, ci:2.6, svo2:62, rr:26}}, note:'The heart rate looks better while the withdrawal goes on untreated underneath: the patient can still seize, and the usual warning signs are now hidden.'}]},
];
