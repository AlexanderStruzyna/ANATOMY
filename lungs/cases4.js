// More lung cases (2026-12-20, round 4): missing ICU staples. Major burns, both the airway at hour 1 and the
// circumferential chest eschar that stops the ventilator working on day 1.
// Same format as cases.js (see the comment there); added to CASES by cases.js.
// US English and US units throughout (epinephrine, albuterol, acetaminophen; glucose in mg/dL).
// Guidance used: American Burn Association 2023 practice guidelines (fluid resuscitation, inhalation injury,
// escharotomy), ATLS 10th edition, AHA/ACEP toxidrome teaching.
const RUL = 0, RML = 1, RLL = 2, LUL = 3, LLL = 4;
export const MORE4 = [

{id:'burn-airway', grp:'Toxic and other', t:'Major burn, hour 1: the airway is closing', view:'front',
  sum:'A 34-year-old roofer was trapped in a flash fire in a closed shed. Deep burns over the face, neck, chest and both arms (about 38% of the body surface). He is hoarse and frightened. No other injuries; he takes no medicines and has no past history.',
  exam:['RR 28, SpO2 97% on a non-rebreather, HR 126, BP 104/62, T 97 °F (36.1 °C)', 'Soot around the nostrils and in the mouth, singed nasal hairs, swollen lips, hoarse voice, early inspiratory stridor', 'Deep burns across the face and the front of the neck; the skin is leathery and insensate', 'Weight 80 kg; burn surface estimated 38% by the Rule of Nines'],
  cxr:'Normal at this stage: inhalation injury takes 24 to 48 hours to show. Note it anyway as the baseline.',
  labs:'Co-oximetry: carboxyhemoglobin 19%. Lactate 4.2 mmol/L. Glucose 132 mg/dL. Base deficit −6.',
  pat:{age:34, sex:'M', ht:180, wt:80, COHb:0.19, lact:4.2, upper:0.5, stridor:0.7, drive:1.5, HR0:114, MAP0:67, preload:0.5, anxiety:0.6, pain:0.8, temp:36.1, shunt:0.3, VO2:230, PP:50, now:[28,0.3]},
  start:{dev:'nrb', devSet:{L:15}}, vs:{soot:0.6, posture:'semi'},
  dx:{co:true, stridorRisk:true, burnAirway:true, burn:true},
  img:'smoke',
  key:['hbo', 'intubate', 'fluids', 'pain'],
  harm:{niv:'A mask cannot hold a swelling larynx open, and it delays the intubation this patient needs now.',
    o2down:'Carboxyhemoglobin makes the pulse oximeter read high: keep 100% oxygen until co-oximetry is normal.',
    supine:'Lying flat worsens facial and airway swelling.',
    sedate:'Sedation without securing the airway in a burn that is swelling can lose it altogether.'},
  pearls:['Face and neck burns, soot in the airway, hoarseness, stridor or a burn in an enclosed space mean intubate EARLY, with the largest tube you can pass (8.0 if possible, so bronchoscopy and suction still work). The window closes as fluid resuscitation drives the swelling.',
    'Fluids: modified Parkland (American Burn Association) is 2 mL × kg × %TBSA of lactated Ringer in the first 24 hours, half in the first 8 hours from the time of the burn, then titrated to a urine output of 0.5 mL/kg/h in adults. For 80 kg and 38%: about 6,080 mL in 24 hours, so roughly 380 mL/h for the first 8 hours. Over-resuscitation ("fluid creep") causes abdominal and limb compartment syndromes.',
    'Carboxyhemoglobin half-life is about 300 minutes on room air, about 75 minutes on 100% oxygen and about 20 minutes in a hyperbaric chamber. SpO2 is unreliable; follow co-oximetry.',
    'A lactate above 8 mmol/L after a fire, with a narrow arterial-venous oxygen difference, suggests cyanide from burning plastics: give hydroxocobalamin 5 g IV.',
    'What else could it be? Anaphylaxis (hives, wheeze, and it responds to epinephrine), angioedema (lips and tongue without soot or burns), a direct neck injury or expanding hematoma, and epiglottitis (fever, drooling, no burn). Pure carbon monoxide poisoning gives confusion and headache with a clean airway; here the voice and the soot point to a thermal injury.',
    'The burn itself is not the emergency in the first minutes: airway, breathing, circulation and carbon monoxide are. Keep the patient warm (burned skin loses heat fast) and give opioid analgesia in small IV doses.'],
},

{id:'burn-eschar', grp:'Airway and ventilator problems (DOPE)', t:'Day 1 of a major burn: pressures climbing, chest will not move', view:'front',
  sum:'A 61-year-old woman with type 2 diabetes and obesity is 14 hours into resuscitation for a 45% flame burn with a circumferential burn around the chest and upper abdomen. She has had 9 liters of lactated Ringer. The ventilator is now alarming on high pressure.',
  exam:['Ventilator: volume control, VT 420 mL, RR 20, PEEP 8, FiO2 60%. Peak 48, plateau 39 cmH2O', 'Chest wall is leathery and circumferential; it barely rises with each breath', 'Abdomen tense; bladder pressure 21 mmHg. Urine output has fallen to 12 mL/h', 'Equal breath sounds, trachea midline, no crackles'],
  cxr:'Lungs reasonably clear; small volumes, diaphragms high. The tube sits 4 cm above the carina (this is not a DOPE tube problem).',
  labs:'ABG: pH 7.24, PaCO2 58, PaO2 74, HCO3 23. Lactate 3.0 mmol/L. Glucose 236 mg/dL. Potassium 5.1 mEq/L.',
  pat:{age:61, sex:'F', ht:162, wt:95, C:0.028, R:12, Rexp:16, shunt:0.14, sedation:0.85, VCO2:280, temp:37.6, HR0:118, preload:0.35, vq:0.12},
  start:{intubated:true, vent:{VT:420, RR:20, PEEP:8, FiO2:60, Flow:55, Plim:60}}, vs:{posture:'semi', lob:[0.2, 0.2, 0.35, 0.2, 0.35]},
  dx:{eschar:true, burn:true, restrictive:true},
  key:['bvm', 'eschar', 'vt6'],
  harm:{needleR:'There is no pneumothorax: the chest wall, not the pleura, is the problem.',
    needleL:'There is no pneumothorax: the chest wall, not the pleura, is the problem.',
    fluids:'She is already 9 liters in; more fluid raises the abdominal pressure further.',
    lasix:'Diuresis during burn shock drops the blood pressure and the kidney perfusion that is already marginal.'},
  pearls:['High peak AND high plateau with equal breath sounds means a compliance problem. Here the lungs are not stiff, the chest wall is: a full-thickness circumferential burn forms an inelastic eschar that acts like a corset. The treatment is a bedside escharotomy, not more pressure.',
    'Escharotomy is cut through the eschar only (it is insensate, so little anesthetic is needed) down the mid-axillary lines and across the chest in a grid for the trunk, and along the mid-medial and mid-lateral lines for a limb. Compliance improves within seconds.',
    'Measure the distending pressure that matters: with a stiff chest wall the plateau overestimates what the alveoli feel. Esophageal (transpulmonary) pressure, where available, separates lung from chest wall and usually permits a higher PEEP than you would dare otherwise.',
    'Abdominal compartment syndrome complicates about 1 in 5 massive burn resuscitations: bladder pressure over 20 mmHg with new organ failure. Treat it (sedation, drain the stomach and bladder, stop fluid creep, neuromuscular blockade, then decompression) because it raises airway pressures too.',
    'What else could it be? Work through DOPE first: a displaced or blocked tube (bag by hand: hard to bag means tube or patient), pneumothorax from a line, equipment failure. Then stiff lungs (inhalation injury evolving into ARDS, pulmonary edema from over-resuscitation) and abdominal compartment syndrome. In this patient the leathery circumferential chest and the sudden change after fluids make eschar the answer, with the abdomen a close second.',
    'A circumferential limb burn threatens the limb in the same way: check pulses hourly with a Doppler, not by feel, and watch for pain, pallor, paresthesia and a tense compartment.'],
},
];
