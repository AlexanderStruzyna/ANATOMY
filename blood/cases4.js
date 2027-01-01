// A fourth set of cases (2026-12-20): everyday ward and ICU chemistry that was missing, with the treatments they need.
(function () {
  const C = window.BCASES, TX = window.BTX; if (!C || !TX) return;
  const G = window.BGROUPS;
  ['Ward and ICU chemistry', 'Liver, pancreas and gut', 'Bones and minerals', 'More blood counts'].forEach(g => { if (!G.includes(g)) G.push(g); });
  const add = (g, o) => { if (!C.some(c => c.id === o.id)) { o.g = g; C.push(o); } };
  const T = (k, n, grp, o) => { if (!TX[k]) TX[k] = Object.assign({k, n, grp}, o); };

  // ---- treatments these cases need ----
  T('spiro', 'Spironolactone (aldosterone blocker)', 'Specific', {d: 'Blocks the mineralocorticoid receptor in the collecting duct.', eff: {k: 0.9, hco3: -3, na: -1}, t: 4320,
    note: 'Potassium comes up over days. In primary aldosteronism the definitive answer is surgery for a one-sided adenoma, after adrenal vein sampling.'});
  T('stop_raas', 'Hold the ACE inhibitor and spironolactone', 'Specific', {d: 'Stop the drugs that are keeping potassium in.', eff: {k: -0.8, cr: -0.2}, t: 1440,
    note: 'Restart at a lower dose once potassium and kidney function settle; a sick-day rule (pause during vomiting, diarrhea or fever) prevents the next episode.'});
  T('binder_k', 'Potassium binder (sodium zirconium cyclosilicate or patiromer)', 'Electrolytes', {d: 'Swaps potassium for sodium or calcium in the gut.', eff: {k: -0.7}, t: 240,
    note: 'Works in hours, not minutes: protect the heart with calcium and shift potassium with insulin first if the ECG is changed.'});
  T('stop_sglt2', 'Stop the SGLT2 inhibitor', 'Specific', {d: 'And do not restart until well and eating.', t: 60,
    note: 'Euglycemic DKA: the gliflozin keeps pushing glucose into the urine, so glucose looks reassuring while ketones climb.'});
  T('ivcalc', 'IV calcium gluconate infusion', 'Electrolytes', {d: 'For symptomatic low calcium: tingling, cramps, tetany, long QT.', eff: {ca: 1.2, ica: 0.6}, t: 120,
    note: 'Check and correct magnesium too, or calcium will not stay up. Start oral calcium and calcitriol for hypoparathyroidism.'});
  T('calcitriol', 'Oral calcium and calcitriol', 'Electrolytes', {d: 'Active vitamin D does not need the kidney or PTH to work.', eff: {ca: 0.8, phos: 0.3}, t: 4320,
    note: 'Used when PTH is missing (after neck surgery) or in advanced kidney disease. Aim for low-normal calcium to avoid kidney stones.'});
  T('vitd', 'Vitamin D (cholecalciferol) and calcium', 'Electrolytes', {d: 'Replaces deficient vitamin D.', eff: {ca: 0.6, phos: 0.6, alp: -60}, t: 43200,
    note: 'ALP falls over months as the bone heals; a brief rise early in treatment is expected.'});
  T('ddavp_di', 'Desmopressin for diabetes insipidus', 'Fluids', {d: 'Replaces missing ADH.', eff: {na: -6, uosm: 450, osm: -12}, t: 360,
    note: 'Measure sodium every few hours at first: desmopressin with free access to water can swing sodium too low.'});
  T('freewater', 'Free water (oral or 5% dextrose)', 'Fluids', {d: 'Replace the water deficit slowly.', eff: {na: -5, osm: -10}, t: 720,
    note: 'Lower sodium by no more than about 10 mEq/L a day in chronic hypernatremia, to avoid brain swelling.'});
  T('venesect', 'Phlebotomy (therapeutic phlebotomy)', 'Specific', {d: 'Removes 500 mL of blood, about 250 mg of iron, each time.', eff: {ferr: -60, hgb: -0.8}, t: 10080,
    note: 'Weekly until ferritin is about 50, then a few times a year. Check the liver for fibrosis if ferritin was over 1000.'});
  T('ercp', 'ERCP to clear the bile duct', 'Specific', {d: 'Endoscopic sphincterotomy and stone extraction.', eff: {tbili: -2, dbili: -1.8, alp: -120, ggt: -150}, t: 2880,
    note: 'Urgent (within 24 hours) when there is cholangitis. Remove the gallbladder at the same admission if possible.'});
  T('fluids_panc', 'Goal-directed fluid for pancreatitis', 'Fluids', {d: 'Lactated Ringer\'s, about 1.5 mL/kg/h after a modest bolus.', eff: {bun: -6, hct: -3, lac: -0.8}, t: 720,
    note: 'Aggressive fluid caused more fluid overload without better outcomes (WATERFALL trial). Feed early by mouth if tolerated.'});
  T('albumin_neph', 'Diuretic, ACE inhibitor and anticoagulation review', 'Specific', {d: 'Supportive care for nephrotic syndrome.', eff: {alb: 0.3}, t: 10080,
    note: 'Loop diuretic for edema, ACE inhibitor or ARB to cut protein loss, a statin, and anticoagulation if albumin is very low (especially membranous). A biopsy decides the specific treatment.'});
  T('cooling', 'Rapid cooling', 'Support', {d: 'Cold-water immersion or evaporative cooling to below 102.2 °F (39 °C) within 30 minutes.', eff: {ck: -2000, lac: -2}, t: 30,
    note: 'Cool first, transport second: every minute above 104 °F (40 °C) adds organ injury. Antipyretics do not work in heat stroke.'});
  T('rebreathe', 'Calm explanation and slow breathing', 'Support', {d: 'Reassure, treat the cause of the anxiety.', eff: {pco2: 10, ph: -0.12, ica: 0.2}, t: 30,
    note: 'Do not use a paper bag (can cause hypoxia). Hyperventilation is a diagnosis of exclusion: check for PE, DKA, sepsis and salicylate first.'});
  T('prone', 'Lung-protective ventilation and proning', 'Support', {d: '6 mL/kg ideal-body-weight breaths, plateau under 30, PEEP, prone 16 h a day if P/F < 150.', eff: {po2: 40, pco2: 4}, t: 960,
    note: 'Proning in severe ARDS reduced mortality (PROSEVA). Permissive hypercapnia is acceptable if pH stays above about 7.20.'});
  T('aspirin_plt', 'Treat the cause; no antiplatelet needed', 'Specific', {d: 'Reactive thrombocytosis does not raise clot risk much.', t: 10080,
    note: 'Platelets come down as iron deficiency, infection or inflammation is treated. Persistent counts above 450 with no cause need JAK2, CALR and MPL testing.'});

  // ---------- ward and ICU chemistry ----------
  add('Ward and ICU chemistry', {id: 'diuretic_k', n: 'Potassium 2.5 and weak legs on a water tablet', sex: 'F', age: 72,
    story: 'A 72-year-old woman (retired professor) on hydrochlorothiazide and a new loop diuretic for swollen ankles has muscle cramps, weakness and palpitations. She has been eating little.',
    L: {rbc: 4.73, na: 133, k: 2.5, cl: 92, hco3: 33, bun: 24, cr: 1.1, mg: 1.4, glu: 104, ph: 7.50, pco2: 44, uk: 40, ucl: 60},
    man: ['rbc'], ctx: {age: 72},
    find: ['Low potassium with a high bicarbonate: a contraction alkalosis', 'Urine potassium is high: the kidney is losing it, not the gut', 'Low magnesium as well: without magnesium the kidney keeps wasting potassium', 'Raised BUN to creatinine ratio: a little dry'],
    dx: 'Diuretic-induced hypokalemia with metabolic alkalosis and hypomagnesemia.',
    why: 'Thiazide and loop diuretics deliver more sodium to the collecting duct and raise aldosterone, so potassium and hydrogen are swapped out into urine. Volume loss keeps aldosterone high and the bicarbonate up. Low magnesium opens ROMK channels and keeps potassium leaking.',
    tx: ['kcl', 'mgrep', 'stopdrug'], bad: ['insulin', 'salbutamol', 'bicarb', 'furos'], smear: 'normo',
    next: [['Now', 'ECG: U waves, flat T waves, long QT; monitor if below 2.5 or any arrhythmia.'], ['Hours', 'Replace magnesium first or alongside; potassium by mouth if she can swallow, IV no faster than 10 mEq/h on a ward.'], ['Days', 'Review the diuretic dose; a potassium-sparing diuretic may be added.']]});

  add('Ward and ICU chemistry', {id: 'conn', n: 'Hypertension on four drugs and a low potassium', sex: 'M', age: 46,
    story: 'A 46-year-old man (piano teacher) has blood pressure of 168/104 despite four medicines. He gets cramps. He has never been on a diuretic.',
    L: {rbc: 4.73, na: 144, k: 3.0, cl: 101, hco3: 30, bun: 14, cr: 0.9, mg: 1.9, glu: 96, uk: 45},
    man: ['rbc'], ctx: {},
    find: ['Low potassium with a high bicarbonate and a high-normal sodium, without a diuretic', 'Urine potassium high: the kidney is wasting it', 'Resistant hypertension at a young age'],
    dx: 'Primary aldosteronism (Conn syndrome), until the aldosterone-to-renin ratio says otherwise.',
    why: 'Aldosterone made independently of renin keeps sodium channels open in the collecting duct: sodium and water are kept (hypertension), potassium and acid are lost. Sodium stays high-normal because the volume expansion triggers an escape. It is the commonest curable cause of hypertension and is under-diagnosed; up to half have a normal potassium.',
    tx: ['kpo', 'arr', 'spiro'], bad: ['furos', 'thiazide'], smear: 'normo',
    next: [['Now', 'Aldosterone and renin (ratio) in the morning, after correcting potassium.'], ['Weeks', 'Confirm with saline suppression, then CT and adrenal vein sampling to find a one-sided adenoma.'], ['Months', 'Laparoscopic adrenalectomy cures or improves blood pressure in most one-sided cases; otherwise lifelong spironolactone.']]});

  add('Ward and ICU chemistry', {id: 'k_raas', n: 'Potassium 6.6 after a tummy bug, on heart failure tablets', sex: 'M', age: 86,
    story: 'An 86-year-old man (retired bank manager) with heart failure and kidney disease takes ramipril and spironolactone. Two days of diarrhea and he kept taking everything. He feels weak; the ECG shows peaked T waves.',
    L: {rbc: 4.73, na: 134, k: 6.6, cl: 106, hco3: 18, bun: 58, cr: 2.9, glu: 120, ph: 7.30, pco2: 36},
    man: ['rbc'], ctx: {age:86},
    find: ['Potassium 6.6 with ECG changes: treat now', 'Creatinine up from a baseline of 1.6: acute kidney injury on chronic kidney disease', 'Mild acidosis adds to the potassium shift out of cells'],
    dx: 'Hyperkalemia from ACE inhibitor plus aldosterone blocker during dehydration (a "sick day" AKI).',
    why: 'The ACE inhibitor lowers aldosterone, spironolactone blocks what is left, and the dehydrated kidney filters less: potassium has no way out. The efferent arteriole, relaxed by the ACE inhibitor, can no longer hold up filtration when blood volume falls.',
    tx: ['cagluc', 'insulin2', 'salbutamol', 'stop_raas', 'fluids', 'binder_k'], bad: ['kcl', 'nsaid'], smear: 'normo',
    next: [['Minutes', 'Calcium gluconate protects the heart; insulin with dextrose and nebulized albuterol shift potassium into cells.'], ['Hours', 'Fluids restore filtration; a binder removes potassium. Dialysis if it will not come down or he stops passing urine.'], ['Later', 'Restart at lower doses; teach sick-day rules.']]});

  add('Ward and ICU chemistry', {id: 'dka_eu', n: 'Ketoacidosis with a glucose of 180', sex: 'F', age: 54,
    story: 'A 54-year-old woman (court clerk) with type 2 diabetes on empagliflozin had a laparoscopic cholecystectomy two days ago and has barely eaten. She is vomiting and breathing deeply.',
    L: {rbc: 4.73, na: 137, k: 4.9, cl: 104, hco3: 9, bun: 20, cr: 1.0, glu: 180, bhb: 5.8, ph: 7.14, pco2: 24, lac: 1.4, osm: 292},
    man: ['rbc'], ctx: {},
    find: ['Anion gap 24 with high ketones: ketoacidosis', 'Glucose only 180: the SGLT2 inhibitor is pouring glucose into the urine', 'Not lactate: the gap is ketones'],
    dx: 'Euglycemic diabetic ketoacidosis from an SGLT2 inhibitor around surgery and fasting.',
    why: 'Gliflozins lower glucose by making the kidney excrete it, so insulin falls and glucagon rises even though the blood sugar looks acceptable. Fasting, surgery and vomiting tip the balance to ketone production. A normal-looking glucose delays the diagnosis.',
    tx: ['stop_sglt2', 'fluids2', 'kreplace', 'insulin', 'dextrose'], bad: ['bicarb', 'stopsaline'], smear: 'normo',
    next: [['Now', 'Check ketones and a gas in any unwell patient on an SGLT2 inhibitor, whatever the glucose.'], ['Hours', 'Insulin infusion with dextrose from the start (glucose is already low-normal), potassium replacement.'], ['Future', 'Stop gliflozins 3 days before planned surgery and restart only when eating normally.']]});

  add('Ward and ICU chemistry', {id: 'aka', n: 'Vomiting after a binge, acidotic with a normal glucose', sex: 'M', age: 47,
    story: 'A 47-year-old drinks heavily and stopped two days ago because of vomiting and abdominal pain. He has eaten nothing. Glucose is 72.',
    L: {rbc: 4.73, na: 134, k: 3.3, cl: 92, hco3: 13, bun: 18, cr: 1.1, glu: 72, bhb: 6.2, lac: 3.1, ph: 7.28, pco2: 27, mg: 1.3, phos: 1.9, lip: 160, ast: 140, alt: 60, osm: 292},
    man: ['rbc'], ctx: {},
    find: ['Wide anion gap from ketones (with some lactate)', 'Vomiting adds a metabolic alkalosis: the pH is less acidic than the bicarbonate suggests', 'AST more than twice ALT: alcohol', 'Low magnesium and phosphate: depleted'],
    dx: 'Alcoholic ketoacidosis, with a mixed metabolic alkalosis from vomiting.',
    why: 'Starvation plus alcohol: low insulin, high counter-regulatory hormones, and alcohol metabolism shifting the NADH ratio so the main ketone is β-hydroxybutyrate (which dipsticks miss). Glucose is low or normal, unlike DKA.',
    tx: ['thiamine', 'dextrose', 'fluids', 'kreplace', 'mgrep', 'phosrep'], bad: ['insulin', 'bicarb'], smear: 'normo',
    next: [['Now', 'Thiamine before dextrose, then dextrose-saline: glucose and fluid switch ketone production off without insulin.'], ['Hours', 'Replace potassium, magnesium and phosphate; watch for refeeding and alcohol withdrawal.'], ['Check', 'Exclude pancreatitis, toxic alcohols (osmolal gap) and sepsis.']]});

  add('Ward and ICU chemistry', {id: 'di_central', n: 'Liters of pale urine after pituitary surgery', sex: 'F', age: 38,
    story: 'Day 1 after transsphenoidal surgery for a pituitary tumor, she is passing 400 mL of urine an hour and is very thirsty, drinking whatever she is offered.',
    L: {na: 151, k: 3.9, cl: 114, hco3: 24, bun: 12, cr: 0.7, glu: 102, osm: 310, uosm: 110, una: 15},
    man: ['osm', 'uosm'], ctx: {},
    find: ['High sodium and plasma osmolality', 'Very dilute urine (osm 110) despite a concentrated plasma: no ADH effect', 'Glucose normal: not an osmotic diuresis'],
    dx: 'Central diabetes insipidus after pituitary surgery.',
    why: 'Surgery damages the stalk or posterior pituitary, so ADH is not released. Without aquaporins the collecting duct cannot concentrate urine. Patients who can drink keep their sodium near normal; anyone who cannot (unconscious, fasting) becomes hypernatremic quickly. Watch for the triple-phase response: DI, then SIADH from stored ADH leaking out, then permanent DI.',
    tx: ['ddavp_di', 'freewater'], bad: ['hypertonic', 'saline', 'restrict'], smear: 'normo',
    next: [['Hours', 'Desmopressin with sodium every 4–6 hours; let her drink to thirst.'], ['Days 5–10', 'Watch for a swing to low sodium as stored ADH is released.'], ['Weeks', 'Many recover; some need long-term desmopressin.']]});

  add('Ward and ICU chemistry', {id: 'ards', n: 'P/F ratio of 80 on day 2 of pneumonia', sex: 'M', age: 59,
    story: 'A 59-year-old man (HR manager) with influenza pneumonia is intubated. Chest film shows bilateral infiltrates. FiO2 is 0.9.',
    L: {rbc: 4.73, ph: 7.26, pco2: 58, po2: 72, fio2: 0.9, sao2: 92, hco3: 25, lac: 2.4, wbc: 14, crp: 210, pct: 1.4},
    man: ['rbc'], ctx: {},
    find: ['PaO2/FiO2 = 72 / 0.9 = 80: severe ARDS (under 100)', 'Acute respiratory acidosis: dead space and low tidal volumes', 'Inflammation markers high'],
    dx: 'Severe acute respiratory distress syndrome (Berlin), from viral pneumonia with bacterial superinfection likely.',
    why: 'Inflammation floods alveoli with protein-rich fluid; shunt through flooded lung causes hypoxemia that barely responds to oxygen. The P/F ratio grades it: under 300 mild, under 200 moderate, under 100 severe.',
    tx: ['prone', 'abx', 'cultures'], bad: ['moreo2', 'fluids3'], smear: 'toxic',
    next: [['Now', 'Low tidal volume (6 mL/kg ideal weight), PEEP, plateau pressure under 30.'], ['Hours', 'Prone positioning for 16 hours a day if P/F stays under 150; neuromuscular blockade in selected patients.'], ['Days', 'Conservative fluids once shock resolves; consider ECMO referral if refractory.']]});

  add('Ward and ICU chemistry', {id: 'hypervent', n: 'Tingling fingers and a pH of 7.56', sex: 'F', age: 24,
    story: 'A 24-year-old woman (florist) is breathing fast after an argument, with tingling around the mouth and cramped hands. Oxygen saturation 100%. No leg swelling, not on the pill, no recent travel.',
    L: {rbc: 4.73, ph: 7.56, pco2: 24, po2: 118, sao2: 100, hco3: 21, ica: 4.2, k: 3.4, glu: 96, lac: 1.2, dd: 0.2},
    man: ['rbc'], ctx: {},
    find: ['Acute respiratory alkalosis: bicarbonate has barely fallen yet', 'High PaO2 and a normal A–a gradient', 'Low ionized calcium: alkalosis makes albumin bind more calcium (tingling, carpopedal spasm)', 'Normal D-dimer and no risk factors'],
    dx: 'Acute hyperventilation (anxiety), after excluding the dangerous causes.',
    why: 'Blowing off CO2 raises pH. Albumin releases hydrogen ions and binds more calcium, so ionized calcium falls even though total calcium is normal. A normal A–a gradient argues against pulmonary embolism, but PE, DKA, sepsis and salicylate poisoning must be considered first.',
    tx: ['rebreathe'], bad: ['cagluc', 'ctpa', 'sedate'], smear: 'normo',
    next: [['Minutes', 'Slow breathing with reassurance; symptoms fade as CO2 recovers.'], ['Before discharge', 'Make sure the A–a gradient is normal and there is no other explanation.']]});

  add('Ward and ICU chemistry', {id: 'heatstroke', n: 'Collapsed at a summer marathon, 107.2 °F (41.8 °C)', sex: 'M', age: 31,
    story: 'A 31-year-old man (bank teller) collapsed at mile 22 on a hot day. He is confused, hot and dry, with a core temperature of 107.2 °F (41.8 °C).',
    L: {rbc: 4.73, na: 131, k: 5.4, hco3: 15, bun: 28, cr: 2.1, glu: 70, ck: 18500, ast: 420, alt: 280, lac: 7.5, ph: 7.22, pco2: 30, plt: 92, inr: 1.7, fib: 150, dd: 6.0, phos: 5.6},
    man: ['rbc'], ctx: {},
    find: ['Lactic acidosis with low bicarbonate', 'CK 18,500: rhabdomyolysis', 'Low platelets, high INR, low fibrinogen, high D-dimer: DIC', 'AKI and rising transaminases: multi-organ injury'],
    dx: 'Exertional heat stroke with rhabdomyolysis, AKI, liver injury and DIC.',
    why: 'Above about 104 °F (40 °C), proteins and cell membranes fail, the gut leaks endotoxin and a sepsis-like inflammatory storm follows. Muscle breaks down, clotting is consumed, kidneys and liver are injured. Outcome depends on how fast the temperature comes down.',
    tx: ['cooling', 'fluids', 'monitorq6', 'ffp'], bad: ['nsaid', 'warm'], smear: 'dic',
    next: [['First 30 min', 'Cold-water immersion until 101.3–102.2 °F (38.5–39 °C), then stop to avoid overshoot.'], ['Hours', 'Fluids for the rhabdomyolysis, treat potassium, replace clotting factors only if bleeding.'], ['Days', 'Liver tests can peak at 48–72 hours; watch kidneys and platelets.']]});

  // ---------- liver, pancreas and gut ----------
  add('Liver, pancreas and gut', {id: 'cbd_stone', n: 'Jaundice, fever and right upper quadrant pain', sex: 'F', age: 64,
    story: 'A 64-year-old woman (court clerk) with known gallstones has fever with rigors, yellow eyes and dark urine. Blood pressure 98/58.',
    L: {rbc: 4.73, tbili: 5.6, dbili: 4.4, alp: 420, ggt: 610, ast: 180, alt: 220, lip: 90, wbc: 17.8, neut: 88, lymph: 7, crp: 190, pct: 6.2, lac: 2.6, inr: 1.3, plt: 160},
    man: ['rbc'], ctx: {},
    find: ['Mostly direct (conjugated) bilirubin with a high ALP and GGT: cholestatic, the bile cannot get out', 'Fever, jaundice and pain: Charcot\'s triad', 'High white count and procalcitonin, raised lactate, low BP: sepsis'],
    dx: 'Acute ascending cholangitis from a common bile duct stone.',
    why: 'A stone in the common bile duct blocks bile; bacteria in the stagnant bile spread into the blood under pressure. Conjugated bilirubin backs up into blood (dark urine, pale stools). Transaminases can spike briefly when the duct first blocks.',
    tx: ['cultures', 'abx', 'fluids', 'ercp'], bad: ['watch'], smear: 'toxic',
    next: [['Hour 1', 'Blood cultures, antibiotics, fluids.'], ['Within 24 h', 'ERCP to drain the duct (sooner if shocked). If ERCP fails: percutaneous drainage.'], ['Same admission', 'Cholecystectomy to prevent another stone.']]});

  add('Liver, pancreas and gut', {id: 'pancreatitis', n: 'Epigastric pain through to the back', sex: 'M', age: 52,
    story: 'A 52-year-old man (small business owner) has severe epigastric pain going through to the back after a large meal, with vomiting. Gallstones on ultrasound.',
    L: {rbc: 5.56, lip: 4200, wbc: 15.2, glu: 190, ca: 7.6, alb: 3.4, bun: 32, cr: 1.4, hct: 50, ldh: 420, ast: 260, alt: 340, alp: 190, tbili: 2.1, crp: 140, lac: 2.2},
    man: ['rbc'], ctx: {},
    find: ['Lipase more than 3× the upper limit with typical pain: pancreatitis', 'ALT over 150 in the first 48 h: gallstone cause likely', 'High hematocrit and BUN: fluid lost into the abdomen (both predict severity)', 'Low calcium: saponification of fat'],
    dx: 'Acute gallstone pancreatitis with early markers of severity.',
    why: 'A stone blocking the ampulla lets trypsin activate inside the gland. Fat necrosis binds calcium. A rising BUN or hematocrit in the first day means third-spacing and is one of the best simple predictors of a bad course.',
    tx: ['fluids_panc', 'analgesia', 'feed'], bad: ['fluids3', 'abx'], smear: 'normo',
    next: [['Day 1', 'Moderate goal-directed fluid, analgesia, early oral feeding.'], ['If cholangitis', 'ERCP urgently; otherwise not needed.'], ['Before discharge', 'Cholecystectomy in the same admission for mild gallstone pancreatitis.']]});

  add('Liver, pancreas and gut', {id: 'ugib', n: 'Black stools and a BUN of 62', sex: 'M', age: 67,
    story: 'A 67-year-old man (retired florist) taking ibuprofen for knee pain has had black tarry stools for two days and fainted on the toilet. HR 118, BP 96/60.',
    L: {rbc: 2.84, hgb: 8.1, hct: 25, mcv: 88, plt: 310, bun: 62, cr: 1.1, inr: 1.1, lac: 3.2, na: 138, k: 4.4},
    man: ['rbc'], ctx: {},
    find: ['BUN to creatinine ratio above 30: digested blood protein absorbed from the gut, typical of upper GI bleeding', 'Normal MCV: acute loss, not chronic iron deficiency', 'Lactate up with tachycardia and low BP: shock', 'Hb will keep falling as fluids dilute it'],
    dx: 'Upper GI bleed from an NSAID peptic ulcer, with hemorrhagic shock (high Glasgow-Blatchford score).',
    why: 'Blood in the upper gut is digested like a protein meal, so urea rises while creatinine stays normal. The first hemoglobin under-estimates the loss because whole blood is lost and plasma has not yet been replaced.',
    tx: ['crossmatch', 'prbc', 'ppi', 'scope', 'stopdrug'], bad: ['nsaid', 'ffponly'], smear: 'normo',
    next: [['Now', 'Two large IVs, crossmatch, transfuse to Hb 7 (8 with heart disease).'], ['Within 24 h', 'Endoscopy with clips or heat on a visible vessel; high-dose PPI after.'], ['Discharge', 'Test and treat H. pylori; stop NSAIDs.']]});

  add('Liver, pancreas and gut', {id: 'haemochrom', n: 'Tired, sore knuckles and ferritin 1800', sex: 'M', age: 49,
    story: 'A 49-year-old man (accountant) with fatigue, aching second and third knuckles and low libido. His brother has "too much iron". He drinks little.',
    L: {rbc: 4.98, ferr: 1800, fe: 230, tibc: 260, alt: 78, ast: 60, glu: 138, hgb: 15.6, mcv: 94, plt: 210, crp: 3},
    man: ['rbc'], ctx: {},
    find: ['Transferrin saturation 230/260 = 88%: well above 45%', 'Ferritin 1800 with a normal CRP: true iron overload, not inflammation', 'Raised ALT and glucose: iron in liver and pancreas'],
    dx: 'Hereditary hemochromatosis (HFE C282Y homozygous likely).',
    why: 'Low hepcidin from the HFE mutation lets the gut absorb iron unchecked for decades. Iron deposits in liver (cirrhosis, liver cancer), pancreas (diabetes), joints, heart and pituitary. A high TSAT is the earliest sign; ferritin over 1000 raises the chance of cirrhosis.',
    tx: ['genetic', 'venesect'], bad: ['iron', 'ironiv'], smear: 'normo',
    next: [['Now', 'HFE genotype; liver assessment (elastography or biopsy) because ferritin is over 1000.'], ['Weekly', 'Phlebotomy to ferritin about 50.'], ['Family', 'Screen first-degree relatives.']]});

  // ---------- bones and minerals ----------
  add('Bones and minerals', {id: 'hypoca_neck', n: 'Tingling lips the day after thyroid surgery', sex: 'F', age: 41,
    story: 'The morning after a total thyroidectomy she has tingling around her mouth and in her fingers. Tapping in front of the ear makes her lip twitch.',
    L: {rbc: 4.73, ca: 6.9, ica: 3.6, alb: 4.0, phos: 5.4, mg: 1.6, cr: 0.7, k: 4.1},
    man: ['rbc'], ctx: {},
    find: ['Low calcium with a normal albumin: true hypocalcemia', 'High phosphate: PTH is missing (PTH normally makes the kidney lose phosphate)', 'Chvostek sign and perioral tingling'],
    dx: 'Hypoparathyroidism after thyroid surgery (parathyroid glands bruised or removed).',
    why: 'Without PTH the bone releases less calcium, the kidney loses calcium and keeps phosphate, and less calcitriol is made. It is usually temporary (stunned glands) but can be permanent. Low calcium raises nerve and muscle excitability: tingling, cramps, tetany, laryngospasm, seizures and a long QT.',
    tx: ['ivcalc', 'mgrep', 'calcitriol'], bad: ['phosrep', 'bicarb'], smear: 'normo',
    next: [['Now', 'ECG; IV calcium gluconate if symptomatic or calcium very low.'], ['Days', 'Oral calcium and calcitriol, measuring calcium daily.'], ['Months', 'Taper if the glands recover; permanent if PTH is still low at 6 months.']]});

  add('Bones and minerals', {id: 'osteomalacia', n: 'Aching bones, waddling gait and a high ALP', sex: 'F', age: 33,
    story: 'A 33-year-old woman (software developer) who covers her skin outdoors and has celiac disease has bone pain, weak thighs and difficulty climbing stairs.',
    L: {rbc: 4.42, ca: 8.2, phos: 2.1, alp: 410, alb: 3.9, cr: 0.6, ggt: 22, mg: 1.9, hgb: 11.2, mcv: 76, ferr: 8},
    man: ['rbc'], ctx: {},
    find: ['High ALP with a normal GGT: the ALP is from bone, not liver', 'Low calcium and low phosphate together: vitamin D deficiency (secondary hyperparathyroidism makes the kidney lose phosphate)', 'Iron deficiency: malabsorption from celiac disease'],
    dx: 'Osteomalacia from vitamin D deficiency and malabsorption.',
    why: 'Without vitamin D the gut absorbs little calcium and phosphate; PTH rises and keeps calcium near normal by dissolving bone and wasting phosphate. New bone matrix cannot mineralize, so bones ache and soften; osteoblasts work hard (high ALP). Proximal muscle weakness is typical.',
    tx: ['vitd', 'iron', 'treatcause'], bad: ['zoledronic', 'calcitonin'], smear: 'ida',
    next: [['Now', '25-OH vitamin D and PTH; celiac serology and a gluten-free diet.'], ['Months', 'High-dose vitamin D then maintenance; ALP falls as bone heals.'], ['Never', 'Do not give a bisphosphonate before vitamin D is replaced: it can drop calcium dangerously.']]});

  add('Bones and minerals', {id: 'paget', n: 'An ALP of 640 and nothing else abnormal', sex: 'M', age: 74,
    story: 'A 74-year-old man (retired chef) has a deep ache in his right shin, his hats have become tight, and his hearing is worse. Blood tests were done for a routine check.',
    L: {rbc: 4.73, alp: 640, ggt: 30, ca: 9.6, phos: 3.6, alb: 4.1, cr: 1.0, ast: 22, alt: 18, tbili: 0.6},
    man: ['rbc'], ctx: {age: 74},
    find: ['Very high ALP alone, normal GGT: bone source', 'Normal calcium and phosphate (unlike osteomalacia or metastases with hypercalcemia)', 'Enlarging skull and bowed shin'],
    dx: 'Paget disease of bone.',
    why: 'Overactive osteoclasts and then chaotic osteoblast activity make bone that is larger but weaker and more vascular. ALP reflects the osteoblast activity. Complications: pain, fractures, deafness (skull), nerve compression, high-output heart failure, rarely osteosarcoma. Calcium rises only if the patient is immobilized.',
    tx: ['zoledronic', 'analgesia'], bad: ['vitd'], smear: 'normo',
    next: [['Now', 'X-rays and an isotope bone scan to map the disease; check vitamin D before treatment.'], ['Treatment', 'A single zoledronic acid infusion controls it for years in most people.'], ['Follow-up', 'ALP every 6–12 months.']]});

  add('Bones and minerals', {id: 'ckd5', n: 'Itching, phosphate 7.8 and a hemoglobin of 8.6', sex: 'F', age: 61,
    story: 'A 61-year-old woman (mail carrier) with diabetic kidney disease (eGFR 11) has itching, aching bones, poor appetite and breathlessness on stairs. Not yet on dialysis.',
    L: {rbc: 2.93, na: 136, k: 5.6, cl: 102, hco3: 16, bun: 92, cr: 5.8, ca: 8.1, phos: 7.8, alb: 3.4, mg: 2.6, hgb: 8.6, mcv: 88, ferr: 180, fe: 50, tibc: 230, uric: 8.4, ph: 7.29, pco2: 33},
    man: ['rbc'], ctx: {},
    find: ['High phosphate and low calcium: the failing kidney cannot excrete phosphate or make calcitriol (PTH will be high)', 'Normocytic anemia with adequate ferritin: too little erythropoietin', 'Metabolic acidosis with a raised gap from retained acids', 'Potassium creeping up'],
    dx: 'Chronic kidney disease stage 5 with mineral and bone disorder, anemia of CKD and metabolic acidosis.',
    why: 'Loss of nephrons means phosphate, acid and potassium build up, and less calcitriol and erythropoietin are made. High phosphate and low calcitriol drive PTH up, which dissolves bone and calcifies vessels. Uremic toxins cause itching and anorexia.',
    tx: ['phos_bind', 'epo', 'alkali', 'binder_k', 'dialysis'], bad: ['kcl', 'nsaid'], smear: 'normo',
    next: [['Now', 'Phosphate binders with meals, oral bicarbonate, check iron then an ESA.'], ['Weeks', 'Plan dialysis access (fistula takes months to mature) or a pre-emptive transplant work-up.'], ['When', 'Start dialysis for symptoms, refractory potassium, acidosis or fluid, not for a number.']]});

  add('Bones and minerals', {id: 'nephrotic', n: 'Puffy eyes and frothy urine, albumin 1.7', sex: 'M', age: 58,
    story: 'A 58-year-old man (office manager) has swollen legs up to the thighs and puffy eyes every morning. His urine is frothy. Blood pressure is normal.',
    L: {rbc: 4.93, alb: 1.7, tp: 4.4, na: 134, k: 4.2, cr: 1.1, bun: 18, ca: 7.6, ica: 4.8, hgb: 14.8, plt: 380, fib: 560, dd: 0.9},
    man: ['rbc'], ctx: {},
    find: ['Very low albumin with heavy protein loss in urine (protein:creatinine ratio would be above 3,000 mg/g)', 'Low total calcium but normal ionized calcium: the low albumin carries less calcium, the active fraction is fine', 'High fibrinogen and platelets: hypercoagulable state'],
    dx: 'Nephrotic syndrome (in a 58-year-old man, membranous nephropathy is most likely).',
    why: 'Damaged podocytes let albumin pour into the urine. Low oncotic pressure and salt retention cause edema; the liver makes more lipids and clotting factors; antithrombin is lost in urine. Renal vein thrombosis and pulmonary emboli are real risks, especially in membranous disease with albumin under 2.5.',
    tx: ['albumin_neph', 'pla2r'], bad: ['cagluc', 'albumin'], smear: 'normo',
    next: [['Now', 'Urine protein:creatinine ratio, anti-PLA2R antibody, lipids, and a kidney biopsy.'], ['Weeks', 'Diuretic, ACE inhibitor or ARB, statin, consider anticoagulation; rituximab if membranous and not settling.'], ['Watch', 'Leg or flank pain, hematuria or breathlessness: think thrombosis.']]});

  // ---------- more blood counts ----------
  add('More blood counts', {id: 'reactive_plt', n: 'Platelets 720 in a woman with heavy periods', sex: 'F', age: 39,
    story: 'A 39-year-old woman (accountant) with heavy periods for a year is tired and breathless on stairs. Her primary care doctor is worried about a platelet count of 720.',
    L: {rbc: 3.93, hgb: 8.9, mcv: 68, mch: 20, rdw: 19.5, plt: 720, wbc: 7.6, ferr: 4, fe: 22, tibc: 480, crp: 3, retic: 0.8},
    man: ['rbc'], ctx: {sex: 'F'},
    find: ['Microcytic anemia with ferritin 4: iron deficiency', 'High platelets with iron deficiency: a reactive (secondary) thrombocytosis', 'Normal white count and CRP'],
    dx: 'Reactive thrombocytosis from iron deficiency due to heavy menstrual bleeding.',
    why: 'Iron deficiency stimulates megakaryocytes (thrombopoietin and erythropoietin overlap). Infection, inflammation, cancer, bleeding and no spleen do the same. Reactive counts fall when the cause is treated and rarely cause clots, unlike essential thrombocythemia.',
    tx: ['ironiv', 'aspirin_plt', 'treatcause'], bad: ['hydroxyurea', 'genetic'], smear: 'ida',
    next: [['Now', 'Iron (IV if heavy ongoing loss or intolerance); gynecology review for the bleeding.'], ['6–8 weeks', 'Recheck: platelets should be normal once iron is replaced. If not, test JAK2, CALR and MPL.']]});

  add('More blood counts', {id: 'leukemoid', n: 'White count 48 with diarrhea after antibiotics', sex: 'F', age: 81,
    story: 'An 81-year-old woman (retired court clerk) treated with clindamycin for cellulitis now has 10 watery stools a day, abdominal pain and fever.',
    L: {rbc: 3.93, wbc: 48, neut: 85, band: 8, lymph: 4, blast: 0, hgb: 11.8, plt: 420, cr: 1.9, bun: 44, alb: 2.4, lac: 2.2, crp: 240, k: 3.1},
    man: ['rbc'], ctx: {age: 81},
    find: ['Very high white count of mature neutrophils and bands, no blasts: a leukemoid reaction, not leukemia', 'Creatinine above 1.5 and WBC above 15: severe C. difficile infection', 'Low albumin and potassium from colitis'],
    dx: 'Severe Clostridioides difficile colitis with a leukemoid reaction.',
    why: 'A leukemoid reaction is a white count over about 50 from a strong stimulus (C. difficile, severe infection, hemorrhage, some tumors). The cells are mature, with toxic granulation, unlike CML (basophils, all stages of maturation) or acute leukemia (blasts).',
    tx: ['stopdrug', 'vancopo', 'fluids', 'krep2'], bad: ['hydroxyurea', 'chemo0'], smear: 'toxic',
    next: [['Now', 'Stop clindamycin; oral vancomycin or fidaxomicin; contact precautions.'], ['Watch', 'Ileus, rising lactate or distension: CT for toxic megacolon and early surgical review.'], ['Later', 'White count falls over days if treatment is working.']]});

  add('More blood counts', {id: 'preop_anaemia', n: 'Hb 9.8 three weeks before a hip replacement', sex: 'M', age: 71,
    story: 'A 71-year-old man (retired insurance agent) is booked for a hip replacement. Pre-op blood tests show anemia. He takes aspirin and has had no obvious bleeding.',
    L: {rbc: 3.97, hgb: 9.8, mcv: 74, mch: 23, rdw: 17.8, plt: 410, ferr: 14, fe: 30, tibc: 440, crp: 4, b12: 420, fol: 9, cr: 1.0},
    man: ['rbc'], ctx: {age: 72},
    find: ['Microcytic anemia with ferritin 14: iron deficiency', 'No obvious bleeding in a 71-year-old man on aspirin: occult GI loss until proven otherwise', 'Reactive platelets'],
    dx: 'Iron deficiency anemia before major surgery, source not yet found.',
    why: 'Pre-operative anemia is the strongest modifiable predictor of transfusion and complications. IV iron raises Hb by about 1–2 g/dL within 2–4 weeks. Iron deficiency in an older man needs gastroscopy and colonoscopy for cancer.',
    tx: ['ironiv', 'scope'], bad: ['prbc', 'epo'], smear: 'ida',
    next: [['Now', 'IV iron; refer for gastroscopy and colonoscopy.'], ['3–4 weeks', 'Recheck Hb before surgery; delay elective surgery if a cancer is found or Hb is still low.']]});

  add('More blood counts', {id: 'b12_mma', n: 'Numb feet with a normal hemoglobin', sex: 'F', age: 66,
    story: 'A 66-year-old woman (high school teacher) on metformin for 12 years and a PPI has numb feet, unsteadiness in the dark and poor memory. Her blood count is "normal".',
    L: {rbc: 3.68, hgb: 12.4, mcv: 101, rdw: 15.8, plt: 190, wbc: 5.1, b12: 168, fol: 11, ldh: 260, tbili: 0.9, retic: 1.0},
    man: ['rbc'], ctx: {sex: 'F'},
    find: ['Borderline-low B12 with a high-normal MCV and wide RDW', 'Neurological symptoms can come before anemia', 'Long-term metformin and PPI reduce B12 absorption'],
    dx: 'Vitamin B12 deficiency with subacute combined degeneration of the cord (dorsal column signs), anemia not yet developed.',
    why: 'B12 is needed to make myelin (via methylmalonyl-CoA) and DNA (via methionine synthase). Nerves can fail first. Serum B12 is an insensitive test in the gray zone; a raised methylmalonic acid and homocysteine confirm tissue deficiency. Folic acid alone can correct the blood picture and let the nerve damage progress.',
    tx: ['mma', 'b12im'], bad: ['folate'], smear: 'megalo',
    next: [['Now', 'Methylmalonic acid; intrinsic factor antibodies for pernicious anemia.'], ['Treatment', 'IM hydroxocobalamin, frequent at first because of the neurology, then every 2–3 months.'], ['Months', 'Nerves recover partly; the sooner it is treated, the better.']]});
})();
