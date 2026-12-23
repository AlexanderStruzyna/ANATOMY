// A fifth set of cases (2026-12-20): missing ICU staples seen through the laboratory. Snakebite coagulopathy,
// the labs of a major burn on day 1, and the electrolytes of alcohol withdrawal and refeeding.
// US English and US units (glucose in mg/dL). Guidance: ACMT/AAPCC and the US Fab and F(ab')2 antivenom labels,
// American Burn Association 2023, ASAM 2020 alcohol withdrawal, NICE CG32/ASPEN refeeding guidance.
(function () {
  const C = window.BCASES, TX = window.BTX; if (!C || !TX) return;
  const G = window.BGROUPS;
  ['Poisoning and envenoming', 'Burns, trauma and nutrition'].forEach(g => { if (!G.includes(g)) G.push(g); });
  const add = (g, o) => { if (!C.some(c => c.id === o.id)) { o.g = g; C.push(o); } };
  const T = (k, n, grp, o) => { if (!TX[k]) TX[k] = Object.assign({k, n, grp}, o); };

  // ---- treatments these cases need ----
  T('antivenom', 'Antivenom (crotalid Fab or F(ab\')2)', 'Specific', {d: 'Neutralizes circulating venom: the only thing that stops the coagulopathy.', eff: {plt: 90, fib: 180, inr: -1.6, dd: -4}, t: 120,
    note: 'Dose by the snake and the syndrome, not by body weight: a child gets the same dose as an adult. 4 to 6 vials to control, then maintenance doses. Watch for recurrence of the coagulopathy at 2 to 7 days, and serum sickness at 1 to 2 weeks.'});
  T('limbcare', 'Splint, elevate and mark the swelling hourly', 'Supportive', {d: 'Mark the leading edge of swelling and the limb circumference every hour.', t: 60,
    note: 'No tourniquet, no incision, no suction device and no ice: all of them worsen tissue loss. Pressure immobilization is for neurotoxic elapid bites, not pit vipers.'});
  T('compartP', 'Measure the compartment pressure', 'Test', {d: 'A tense limb after a bite is usually subcutaneous venom, not a true compartment syndrome.', t: 30,
    note: 'Give more antivenom first. Fasciotomy only for a measured pressure above 30 mmHg that stays high; done too readily it causes avoidable harm.'});
  T('noplt', 'Hold platelets and plasma unless bleeding', 'Specific', {d: 'Transfused products are consumed by venom that is still circulating.', t: 30,
    note: 'Give antivenom first; transfuse only for major bleeding, and then alongside antivenom.'});
  T('burnfluid', 'Lactated Ringer by the burn formula, titrated to urine output', 'Fluids', {d: '2 mL x kg x %TBSA in the first 24 h, half in the first 8 h from the time of the burn.', eff: {hct: -9, hgb: -3, cr: -0.8, bun: -8, lac: -2.4, k: -0.5, alb: -0.8}, t: 480,
    note: 'Titrate to urine output 0.5 mL/kg/h in adults, not to the formula. Over-resuscitation causes abdominal and limb compartment syndromes and pulmonary edema.'});
  T('escharo', 'Escharotomy for a circumferential burn', 'Procedure', {d: 'Releases the inelastic eschar around the chest or a limb.', t: 30,
    note: 'Indicated for a circumferential full-thickness burn with rising airway pressures or a limb with absent Doppler signals.'});
  T('myoglobin', 'Fluids, urine output 200 to 300 mL/h for myoglobinuria', 'Fluids', {d: 'Clears myoglobin before it precipitates in the tubules.', eff: {ck: -9000, cr: -0.7, k: -0.6, phos: -0.8}, t: 720,
    note: 'Common in electrical and deep flame burns. Bicarbonate and mannitol are optional and unproven; volume is what works.'});
  T('thiamineIV', 'Thiamine 500 mg IV three times a day, before any glucose', 'Specific', {d: 'Prevents and treats Wernicke encephalopathy.', t: 60,
    note: 'Give it before or with glucose in anyone malnourished. Oral thiamine is not absorbed reliably in a drinker.'});
  T('slowcal', 'Start feeding at 10 kcal/kg/day and build up over a week', 'Nutrition', {d: 'Refeeding syndrome prevention.', eff: {phos: 0.5, k: 0.3, mg: 0.2}, t: 1440,
    note: 'Replace phosphate, potassium, magnesium and thiamine before and during feeding, and check them daily for the first 3 days.'});
  T('ciwa', 'Symptom-triggered benzodiazepine (CIWA-Ar) or front-loaded dosing', 'Specific', {d: 'Treats the withdrawal itself.', t: 120,
    note: 'Use a symptom score only in a patient who can answer questions; in delirium or on a ventilator, use a sedation scale with fixed or front-loaded dosing.'});

  // ---- cases ----
  add('Poisoning and envenoming', {id: 'snakebite_dic', n: 'Swollen arm and an unclottable INR after a rattlesnake bite', sex: 'M', age: 52,
    story: 'A 52-year-old hiker was bitten on the forearm by a rattlesnake 4 hours ago. The arm is swollen to the elbow and bruised. He is alert, with no weakness and normal vital signs. He takes amlodipine for blood pressure and nothing else.',
    L: {rbc: 4.33, hgb: 13.2, hct: 39, plt: 22, inr: 5.8, pt: 48, aptt: 62, fib: 48, dd: 14.2, cr: 1.1, k: 4.2, ck: 420, lac: 1.8, wbc: 14.5, na: 139},
    man: ['rbc'], ctx: {sex: 'M'},
    find: ['Very low fibrinogen and platelets with a long PT and PTT and a high D-dimer: a venom-induced consumption coagulopathy',
      'No bleeding yet, and the patient looks well: the laboratory is far more abnormal than the patient',
      'Creatine kinase mildly up from local muscle injury; kidney function still normal',
      'Normal strength: crotalid (pit viper) venom is tissue-destroying and anticoagulant, not neurotoxic'],
    dx: 'Venom-induced consumption coagulopathy after a pit viper bite, with progressive local tissue injury.',
    why: 'Rattlesnake venom contains metalloproteinases and thrombin-like enzymes that cleave fibrinogen into unstable fibrin and destroy platelets, while hyaluronidase spreads it through the tissue. The result looks like disseminated intravascular coagulation in the laboratory but there is usually no microthrombosis, so the treatment is antivenom rather than blood products. What else could it be? True DIC from sepsis or trauma (sick patient, raised lactate, multi-organ failure), warfarin or direct oral anticoagulant effect (normal fibrinogen and platelets), liver failure (low albumin, raised bilirubin), heparin-induced thrombocytopenia (clotting, not bleeding) and a spider or scorpion envenoming (little coagulopathy, more pain or autonomic signs).',
    tx: ['antivenom', 'limbcare', 'noplt'], bad: ['plt', 'ffp', 'txa'], smear: 'normo',
    next: [['Now', 'Antivenom started for the coagulopathy and progressive swelling; splint and elevate the arm, mark the swelling hourly, and keep the limb out of a tourniquet.'],
      ['Hours', 'Repeat the coagulation panel every 6 hours; repeat antivenom until the swelling stops advancing and the fibrinogen and platelets begin to rise.'],
      ['Days to weeks', 'Recurrence of the coagulopathy at 2 to 7 days is common after Fab antivenom: recheck the labs at days 3 and 7, and warn against contact sport, dental work and anticoagulants. Serum sickness can follow at 1 to 2 weeks.']]});

  add('Burns, trauma and nutrition', {id: 'burn_day1', n: 'Hematocrit 56 and potassium 5.9 on the first night of a major burn', sex: 'F', age: 39,
    story: 'A 39-year-old woman with a 42% flame burn is 8 hours into resuscitation. She weighs 70 kg. She is tachycardic and has passed only 15 mL of urine in the last hour. The nurse notes the urine is dark.',
    L: {rbc: 6.22, hgb: 18.4, hct: 56, plt: 390, wbc: 22.1, na: 148, k: 5.9, cl: 112, hco3: 17, bun: 28, cr: 1.6, glu: 212, alb: 2.8, ca: 7.6, phos: 5.8, mg: 1.6, lac: 4.6, ck: 26000, ph: 7.28, pco2: 32, cohb: 4},
    man: ['rbc'], ctx: {sex: 'F'},
    find: ['Hemoconcentration: a high hemoglobin and hematocrit mean plasma has leaked out of the vessels, not that she is well filled',
      'Potassium rising from burned tissue and rhabdomyolysis; creatine kinase 26,000 with dark urine',
      'A raised anion gap acidosis with a lactate of 4.6: under-resuscitation, with carbon monoxide now almost cleared',
      'Stress hyperglycemia of 212 mg/dL and a high white cell count are expected on day 1 and do not mean infection'],
    dx: 'Burn shock with hemoconcentration, hyperkalemia and rhabdomyolysis, from under-resuscitation in the first 8 hours.',
    why: 'Burned and unburned capillaries leak plasma for 24 to 48 hours, so the intravascular volume falls while the measured hemoglobin rises. Albumin leaks out with the plasma, so it falls. Dead cells release potassium and myoglobin; low flow adds a lactic acidosis. A normal or low hematocrit early in a major burn is the alarming result, because it means either over-resuscitation or bleeding from another injury. What else could it be? Hemorrhage from an unrecognized injury (falling hematocrit), carbon monoxide or cyanide poisoning (lactate out of proportion, a narrow arterial-venous oxygen gap), abdominal compartment syndrome (rising airway pressures with oliguria despite filling), and, after day 3, sepsis.',
    tx: ['burnfluid', 'myoglobin', 'cagluc', 'insulin'], bad: ['furos', 'prbc', 'saline'], smear: 'normo',
    next: [['Now', 'Catch up the lactated Ringer and titrate to urine output 0.5 mL/kg/h (aim 1 mL/kg/h while there is myoglobinuria). Protect the heart with calcium and shift potassium if the ECG has changed.'],
      ['8 to 24 hours', 'Add albumin if she needs far more than predicted. Watch bladder pressure for abdominal compartment syndrome and check circumferential burns for an escharotomy.'],
      ['Days 2 to 5', 'The leak closes and the picture reverses: the hematocrit falls (dilution and red cell loss), potassium falls with diuresis, and sodium, phosphate and magnesium need daily replacement. Anemia of the burn and repeated grafting usually need transfusion later.']]});

  add('Burns, trauma and nutrition', {id: 'etoh_refeed', n: 'Magnesium 1.1 and phosphate 1.2 three days after the last drink', sex: 'M', age: 58,
    story: 'A 58-year-old man who drinks around a liter of spirits a day was admitted after a fall and has had nothing to drink for 3 days. He is tremulous and sweaty, confused this morning, and has eaten nothing for a week. Feeding was started yesterday at full rate.',
    L: {rbc: 3.4, na: 133, k: 3.0, cl: 98, hco3: 26, mg: 1.1, phos: 1.2, ca: 7.9, alb: 3.1, glu: 76, bun: 6, cr: 0.7, ast: 110, alt: 48, ggt: 320, tbili: 1.8, inr: 1.3, plt: 108, mcv: 104, hgb: 11.8, ck: 980},
    man: ['rbc'], ctx: {sex: 'M', liver: 1},
    find: ['Low magnesium, potassium and phosphate together: the classic pattern of a malnourished drinker who has been fed',
      'AST higher than ALT (ratio over 2) with a high GGT and a large MCV: alcohol-related liver disease',
      'Low platelets and a slightly long INR from the liver and from marrow suppression',
      'Glucose at the low end with no ketones: poor glycogen stores'],
    dx: 'Alcohol withdrawal with refeeding syndrome: hypomagnesemia, hypokalemia and hypophosphatemia, with a risk of Wernicke encephalopathy.',
    why: 'Chronic alcohol use depletes magnesium (urinary loss), potassium, phosphate and thiamine. Feeding releases insulin, which drives phosphate, potassium and magnesium into cells and consumes the last of the thiamine as carbohydrate is metabolized: phosphate can crash within 24 to 72 hours, causing weakness, arrhythmia, rhabdomyolysis and respiratory failure. Potassium will not stay up until magnesium is replaced, because low magnesium opens renal ROMK channels. What else could it be? For the confusion: delirium tremens (3 to 4 days after the last drink, fever, sweating, hallucinations), Wernicke encephalopathy (confusion, eye movement signs, ataxia), hepatic encephalopathy (asterixis, high ammonia), hypoglycemia, a subdural hematoma after the fall, infection, and non-convulsive seizures after a withdrawal fit.',
    tx: ['thiamineIV', 'mgrep', 'phosrep', 'kreplace', 'slowcal', 'ciwa'], bad: ['dextrose50', 'morefeed'], smear: 'megalo',
    next: [['Now', 'Thiamine 500 mg IV before any glucose, then magnesium, potassium and phosphate. Treat the withdrawal with benzodiazepines; a CIWA-Ar score is only valid in a patient who can answer questions.'],
      ['24 to 72 hours', 'Drop the feed back to about 10 kcal/kg/day and build up over a week, with daily phosphate, potassium and magnesium.'],
      ['Days to weeks', 'CT head if the confusion does not fit withdrawal or does not clear. Arrange alcohol liaison, thiamine on discharge, and treatment for the liver disease.']]});
})();
