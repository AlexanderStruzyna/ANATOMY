// More cases for the blood and lab chemistry simulator: detailed, real-world presentations, including the ones that
// look like something else. Same shape as cases.js: L = differences from BL.NORMAL.
(function () {
  const C = window.BCASES; if (!C) return;
  const G = window.BGROUPS;
  const NEW = ['Acute care', 'Kidney and electrolytes', 'Infection', 'Pregnancy', 'Children and young people',
    'Surgery and trauma', 'Hormones', 'The sample itself'];
  NEW.forEach(g => { if (!G.includes(g)) G.push(g); });
  const add = (g, o) => { o.g = g; C.push(o); };

  // =================== Acute care ===================
  add('Acute care', {id: 'shock_lac', n: 'Lactate 9 with a normal blood pressure', sex: 'M', age: 67,
    story: 'A 67-year-old man (retired secretary) with a week of diarrhea is brought in looking gray. Blood pressure 112/70, heart rate 118, warm peripheries, urine output nil for 8 hours. The resident is reassured by the pressure.',
    L: {lac: 9.2, ph: 7.21, hco3: 12, pco2: 26, na: 132, k: 5.3, cl: 104, bun: 48, cr: 2.8, glu: 140, wbc: 19.4, neut: 88, band: 7, crp: 210, pct: 14, alb: 2.6, plt: 96, inr: 1.5, trop: 68},
    ctx: {abg: 1, sex: 'M'},
    find: ['Lactate 9.2 with a wide anion gap of 16 and a pH of 7.21', 'PaCO2 26: compensation is appropriate (expected 1.5 \u00d7 12 + 8 = 26)', 'Creatinine 2.8 with anuria', 'Procalcitonin 14 and a left shift'],
    dx: 'Sepsis with severe hypoperfusion (compensated, or cryptic, shock). A normal blood pressure does not exclude shock: the lactate and the anuria are the shock.',
    why: 'Blood pressure is the last thing to fall in a young or well-compensated patient. A lactate this high with failing kidneys means the tissues are starved whatever the pressure says. (The formal Sepsis-3 label of septic shock also needs a vasopressor.) The mortality tracks the lactate clearance over the next 6 hours, not the single value.',
    tx: ['cultures', 'abx', 'fluids', 'noradrenaline', 'source'], bad: ['waitlab', 'bicarb'], smear: 'toxic',
    next: [['0\u201360 min', 'Cultures then antibiotics within the hour, 30 mL/kg balanced crystalloid, source hunted on examination and imaging.'], ['2 h', 'Repeat lactate. Falling by 20% or more is the target; a rising one means the source is not controlled.'], ['Any time', 'Norepinephrine as soon as the pressure falls and fluid does not hold it. At 67 the first target is a mean pressure of 60 to 65. Reassess the kidney.'], ['24 h', 'Source control is what fixes this: drain, remove the line, operate. Antibiotics alone do not drain an abscess.']]});

  add('Acute care', {id: 'mixed3', n: 'Three acid-base problems in one gas', sex: 'F', age: 54,
    story: 'A 54-year-old woman (pharmacy technician) with alcohol-related liver disease has been vomiting for three days and is now drowsy and breathing deeply. She has taken furosemide for ascites.',
    L: {ph: 7.38, pco2: 30, hco3: 18, na: 136, k: 2.9, cl: 88, bun: 36, cr: 1.4, glu: 58, lac: 4.1, bhb: 3.4, alb: 2.2, mg: 1.2, phos: 1.9, ast: 180, alt: 74, ggt: 420, tbili: 3.4, inr: 1.6, uric: 7.1},
    ctx: {abg: 1, sex: 'F'},
    find: ['pH 7.38: almost normal, which hides what is going on', 'Anion gap 30, corrected for an albumin of 2.2 g/dL: closer to 34', 'Bicarbonate only 18, so the delta ratio is high: an alkalosis is hiding underneath', 'Chloride 88 and potassium 2.9 from vomiting and diuretics'],
    dx: 'Three problems at once: a high anion gap acidosis (alcoholic ketoacidosis and lactate), a metabolic alkalosis from vomiting and diuretics, and a respiratory alkalosis.',
    why: 'A normal pH never means normal acid-base. The gap says an acid is present whatever the pH is doing. Delta ratio = (34 \u2212 12) / (24 \u2212 18) = 3.7, well above 2, which means a metabolic alkalosis is masking how severe the acidosis really is.',
    tx: ['thiamine', 'dextrose', 'kcl_iv', 'mgrep', 'fluids'], bad: ['bicarb', 'glucose2'], smear: 'normo',
    next: [['Now', 'Thiamine before any glucose: giving carbohydrate first can precipitate Wernicke encephalopathy.'], ['1 h', 'Dextrose with saline switches off ketogenesis. Potassium and magnesium together, because potassium will not hold while magnesium is low.'], ['6 h', 'Gap closing, ketones clearing. Watch phosphate: refeeding will drop it further.'], ['24 h', 'The alkalosis declares itself as the gap closes and the bicarbonate overshoots.']]});

  add('Acute care', {id: 'osm_gap', n: 'A wide gap acidosis with an osmolar gap', sex: 'M', age: 44,
    story: 'A 44-year-old man (court clerk) is found confused with blurred vision after drinking something from an unlabelled bottle in a garage.',
    L: {ph: 7.08, pco2: 18, hco3: 6, na: 140, k: 4.4, cl: 102, bun: 20, cr: 2.1, glu: 115, osm: 352, lac: 2.2, bhb: 0.2, ca: 7.6, ica: 3.68, uric: 5},
    man: ['osm'], ctx: {abg: 1, sex: 'M'},
    find: ['Severe high anion gap acidosis: gap 32, pH 7.08', 'Measured osmolality 352 against a calculated 294 (2 \u00d7 140 + 115/18 + 20/2.8): an osmolar gap of about 58', 'Ketones negative and lactate only mildly raised, so neither explains the gap', 'Blurred vision points to methanol; a falling calcium and a raised creatinine point to ethylene glycol. Treat for both until the level is back'],
    dx: 'Toxic alcohol poisoning (methanol or ethylene glycol). An unmeasured osmotically active alcohol has been ingested and metabolized to acid. The combination of a wide anion gap, a wide osmolar gap and no ketones is the signature.',
    why: 'The parent alcohol raises osmolality; its acid metabolites raise the anion gap. Early on the osmolar gap is wide and the anion gap narrow; late, the reverse, because the parent compound has been converted. A normal osmolar gap late does not exclude it.',
    tx: ['tox', 'fomepizole', 'dialysis_tox', 'folinic', 'thiamine'], bad: ['waitlab'], smear: 'normo',
    next: [['Now', 'This is a time-critical poisoning: involve toxicology and the renal team immediately rather than working through the differential alone.'], ['Within 1 h', 'Fomepizole 15 mg/kg IV blocks alcohol dehydrogenase and stops more acid being made: do not wait for the level. Bicarbonate for this pH while dialysis is set up. Folinic acid for methanol, thiamine and pyridoxine for ethylene glycol.'], ['Next', 'Urgent hemodialysis: he has severe acidosis, visual symptoms and kidney injury. It removes both the alcohol and its acids.'], ['6 h', 'Follow the gap and the pH, not the osmolar gap, once metabolism is under way.'], ['24 h', 'Vision and renal function are the two things that may not recover.']]});

  add('Acute care', {id: 'cardiac_arrest', n: 'The gas five minutes after return of circulation', sex: 'M', age: 59,
    story: 'A 59-year-old man (police dispatcher) collapsed at home. Twenty minutes of CPR, two shocks, now has a pulse. The first gas comes back and the team wants to give bicarbonate.',
    L: {ph: 6.98, pco2: 62, hco3: 11, po2: 72, fio2: 1.0, sao2: 90, lac: 14, k: 6.2, na: 139, cl: 100, glu: 288, cr: 1.6, trop: 480, ca: 7.6, ica: 3.52},
    ctx: {abg: 1, sex: 'M'},
    find: ['Mixed acidosis: metabolic from the arrest, respiratory because ventilation was interrupted', 'Lactate 14 and potassium 6.2, both of which fall as perfusion returns', 'PaO2 72 on 100% oxygen: a P/F ratio of 72'],
    dx: 'Post-arrest mixed acidosis. The metabolic part is a perfusion problem and the respiratory part is a ventilation problem, and both are treated by fixing those, not by buffering.',
    why: 'Bicarbonate generates carbon dioxide, which crosses into cells faster than bicarbonate does and can worsen intracellular acidosis in a patient who cannot increase their minute ventilation. The potassium here is largely a shift and will fall with perfusion; treating it hard risks rebound hypokalemia and arrhythmia.',
    tx: ['ventpost', 'shockrx', 'o2', 'monitorq6'], bad: ['bicarb', 'kayexalate0', 'moreo2'], smear: 'normo',
    next: [['Now', 'Ventilate to a normal carbon dioxide, not a low one: hyperventilation drops cerebral blood flow.'], ['1 h', 'Titrate oxygen down to a saturation of 90 to 98. Hyperoxia after arrest is associated with worse outcomes.'], ['6 h', 'Lactate and potassium fall together as perfusion returns. Repeat rather than treat the first number.'], ['24 h', 'Troponin and ECG decide whether this was ischemic; the acid-base picture should have resolved.']]});

  add('Acute care', {id: 'copd_acute', n: 'Chronic retainer, or acute on chronic?', sex: 'F', age: 72,
    story: 'A 72-year-old woman with COPD is drowsy. The gas shows a carbon dioxide of 78. The nurse asks whether this is her baseline.',
    L: {ph: 7.22, pco2: 78, hco3: 31, po2: 54, sao2: 86, fio2: 0.35, na: 139, k: 4.8, cl: 95, hgb: 17.2, hct: 52, rbc: 5.8, wbc: 14.2, crp: 68},
    man: ['rbc'], ctx: {abg: 1, sex: 'F'},
    find: ['Respiratory acidosis with a bicarbonate of 31: partly compensated, so some of this is chronic', 'Expected bicarbonate rise is about 4 per 10 mmHg chronically: a PaCO2 of 78 would predict a bicarbonate near 36 if it were purely chronic', 'Polycythemia (Hgb 17.2) from chronic hypoxia', 'pH 7.22 is too low for a stable chronic retainer'],
    dx: 'Acute on chronic hypercapnic respiratory failure. The bicarbonate says she retains carbon dioxide normally; the pH says today is different.',
    why: 'Chronic retention is compensated and the pH sits near normal. Work backwards from the bicarbonate: it tells you what the chronic PaCO2 was, and the gap between that and today is the acute rise. Here the acute rise is roughly 15 to 20 mmHg.',
    tx: ['niv', 'titrateo2', 'bronch', 'abx'], bad: ['moreo2', 'sedate'], smear: 'normo',
    next: [['Now', 'Target saturations 88 to 92%. Driving them to 98 worsens the retention through dead space and the Haldane effect.'], ['1 h', 'Non-invasive ventilation for a pH under 7.35 with hypercapnia: it is the single intervention that reduces intubation and death here.'], ['4 h', 'Repeat the gas: a pH that is not improving on NIV is the trigger to escalate.'], ['Day 2', 'Treat the trigger: infection, heart failure, or a sedating drug.']]});

  add('Acute care', {id: 'salicyl_like', n: 'A respiratory alkalosis and a metabolic acidosis together', sex: 'F', age: 29,
    story: 'A 29-year-old woman (store manager) is agitated, with ringing in the ears, breathing fast and sweating. The first gas confuses everyone: the pH is normal.',
    L: {ph: 7.41, pco2: 22, hco3: 14, na: 140, k: 3.4, cl: 102, glu: 76, lac: 2.8, bhb: 0.4, bun: 14, cr: 1.0, uric: 5, ast: 30},
    ctx: {abg: 1, sex: 'F'},
    find: ['pH normal, but PaCO2 22 and bicarbonate 14: neither is normal', 'Anion gap 24', 'Expected PaCO2 for a bicarbonate of 14 is about 29, so the measured 22 is too low: a respiratory alkalosis sits on top'],
    dx: 'A simultaneous primary respiratory alkalosis and primary high anion gap metabolic acidosis, the classic mixed picture of salicylate toxicity.',
    why: 'Two opposing primary disorders can leave the pH normal. Always check whether the compensation fits: if the measured carbon dioxide is lower than the formula predicts, there is a second, respiratory problem driving it.',
    tx: ['tox', 'alkalinize', 'kcl_iv', 'fluids', 'dialysis_tox'], bad: ['sedate', 'waitlab'], smear: 'normo',
    next: [['Now', 'Involve toxicology. Intubating such a patient is dangerous: if their own high minute ventilation is not matched by the ventilator, the pH crashes.'], ['1 h', 'Fluid, potassium, and urinary alkalinization where indicated to trap the acid in the urine.'], ['4 h', 'Dialysis for severe acidosis, altered mental state or a high level.'], ['12 h', 'Follow the gas and the level together: a falling level with a worsening patient means it is moving into tissues.']]});

  add('Acute care', {id: 'ami_trop', n: 'A troponin that rose, and one that did not', sex: 'M', age: 63,
    story: 'A 63-year-old man with chest pain has a first high-sensitivity troponin of 34 ng/L. Three hours later it is 310. In the next bay, a breathless 80-year-old man has a troponin of 62 that is 60 on repeat.',
    L: {trop: 310, bnp: 180, k: 4.1, cr: 1.1, hgb: 13.8, glu: 130, crp: 12, wbc: 11.4},
    ctx: {sex: 'M'},
    find: ['A rise of 276 ng/L in 3 hours: a dynamic change, not a level', 'The comparison patient has a stable, mildly raised level: supply-demand or chronic injury, not infarction'],
    dx: 'Type 1 myocardial infarction in the first patient; a chronically raised troponin in the second.',
    why: 'High-sensitivity troponin is detectable in most healthy people, so the diagnosis rests on the delta, interpreted with the story and the ECG. Kidney disease, heart failure, sepsis, pulmonary embolism, arrhythmia and myocarditis all raise it without a plaque rupture.',
    tx: ['echo', 'monitorq6', 'anticoag'], bad: ['waitlab'], smear: 'normo',
    next: [['0 h', 'ECG first, always. A single troponin never rules in or out on its own.'], ['3 h', 'Repeat troponin: the change is the test.'], ['Same day', 'Angiography for type 1 infarction; for type 2 injury, treat what is driving demand.'], ['Discharge', 'A troponin that never changes still needs an explanation, and often an echocardiogram.']]});

  add('Acute care', {id: 'pe_submassive', n: 'Breathless with a normal chest film', sex: 'F', age: 48,
    story: 'A 48-year-old woman, three weeks after a knee replacement, is suddenly breathless. Heart rate 118, blood pressure 108/64, saturations 90% on air, chest film clear.',
    L: {dd: 4.8, ph: 7.48, pco2: 29, po2: 58, sao2: 90, hco3: 21, trop: 84, bnp: 420, wbc: 12.8, plt: 290, inr: 1.1, cr: 1.0, lac: 1.6},
    ctx: {abg: 1, sex: 'F'},
    find: ['Respiratory alkalosis with hypoxemia and a clear film: the gap between the two is the clue', 'A-a gradient widened', 'Troponin 84 and BNP 420: the right ventricle is straining', 'D-dimer 4.8, which in a high pre-test probability patient adds nothing'],
    dx: 'Pulmonary embolism with right ventricular strain (submassive), after recent surgery.',
    why: 'Hypoxemia with hypocapnia and a clear chest film is pulmonary embolism until proven otherwise. A raised troponin and BNP mark right heart strain and identify the group that may deteriorate, even with a normal blood pressure (category C in the 2026 AHA/ACC system). Her surgery three weeks ago also raises the bleeding risk of any lytic.',
    tx: ['ctpa', 'anticoag', 'echo', 'o2'], bad: ['waitlab', 'lytic0'], smear: 'normo',
    next: [['Now', 'Anticoagulate before the scan if the suspicion is high and there is no bleeding risk.'], ['1 h', 'CTPA confirms. Echocardiogram for right ventricular function if it is submassive.'], ['6 h', 'Monitored bed: this group deteriorates. Reperfusion is for hemodynamic collapse, not for a raised troponin alone, and after a recent operation catheter treatment is safer than a full-dose lytic.'], ['Day 3', 'Switch to oral anticoagulation; three months at least, longer if the provocation was weak.']]});

  // =================== Kidney and electrolytes ===================
  add('Kidney and electrolytes', {id: 'aki_pre', n: 'Is this kidney injury before, in, or after the kidney?', sex: 'M', age: 78,
    story: 'A 78-year-old man (retired florist) on an ACE inhibitor and a diuretic has had three days of vomiting. Creatinine has gone from 1.0 to 3.4.',
    L: {cr: 3.4, bun: 68, na: 148, k: 3.1, cl: 100, hco3: 32, una: 8, ucr: 180, uosm: 680, uk: 38, glu: 112, alb: 4.0, hgb: 15.8, hct: 47},
    ctx: {urine: 1, sex: 'M'},
    find: ['Urea to creatinine ratio 20:1', 'Urine sodium 8 and urine osmolality 680: the kidney is concentrating hard and holding on to salt', 'FENa under 1%', 'Metabolic alkalosis with hypokalemia from vomiting'],
    dx: 'Pre-renal acute kidney injury from volume depletion, with a contraction alkalosis.',
    why: 'A kidney that can still concentrate urine and hold sodium is a kidney that is working but underperfused. In acute tubular necrosis the urine sodium is over 40 and the osmolality near that of plasma, because the damaged tubule cannot do either.',
    tx: ['fluids', 'stopdrug', 'kcl_iv', 'urine_lytes'], bad: ['furos', 'crrt'], smear: 'normo',
    next: [['Now', 'Fluid, and stop the ACE inhibitor, the diuretic and any NSAID.'], ['6 h', 'Urine output is the earliest sign of recovery, before the creatinine moves.'], ['24 h', 'Creatinine lags by a day: judge the response on output and examination, not the number.'], ['Day 3', 'If it has not improved, reconsider: obstruction on ultrasound, or a renal cause.']]});

  add('Kidney and electrolytes', {id: 'atn', n: 'Muddy brown casts after a long operation', sex: 'M', age: 70,
    story: 'A 70-year-old man (retired mail carrier) had a long aortic operation with a period of hypotension. Two days later the urine output has fallen and the creatinine is climbing despite fluid.',
    L: {cr: 4.2, bun: 62, k: 5.8, hco3: 17, na: 137, cl: 107, phos: 6.5, ca: 7.8, una: 62, uosm: 308, ucr: 42, ph: 7.29, pco2: 33, hgb: 9.2, rbc: 3.1, plt: 180},
    man: ['rbc'], ctx: {urine: 1, abg: 1, sex: 'M'},
    find: ['Urine sodium 62 and urine osmolality 308, the same as plasma: the tubule can no longer concentrate or reabsorb', 'FENa above 2%', 'Hyperkalemia, hyperphosphatemia and a normal anion gap acidosis', 'Fluid has not helped'],
    dx: 'Acute tubular necrosis from ischemia, now in the maintenance phase.',
    why: 'Once the tubule is injured, more fluid does not help and fills the lungs. The injured kidney loses the ability to concentrate (urine osmolality near 300) and to reabsorb sodium, which is exactly what the urine chemistry shows.',
    tx: ['stopdrug', 'monitorq6', 'crrt'], bad: ['fluids2', 'furos'], smear: 'normo',
    next: [['Now', 'Stop nephrotoxins, review every drug dose for renal clearance, and stop giving fluid to a patient who is not volume depleted.'], ['6 h', 'Dialysis for the usual reasons: refractory potassium, acidosis, fluid overload, uremic complications.'], ['Day 7\u201314', 'A polyuric recovery phase is common: watch for losing too much potassium and magnesium then.'], ['Week 6', 'Most recover; some do not. Follow the creatinine after discharge.']]});

  add('Kidney and electrolytes', {id: 'rta1', n: 'A normal gap acidosis with alkaline urine', sex: 'F', age: 34,
    story: 'A 34-year-old woman (city planner) with dry eyes and dry mouth has recurrent kidney stones and now persistent weakness.',
    L: {hco3: 14, cl: 115, na: 139, k: 2.6, ph: 7.29, pco2: 29, cr: 1.0, una: 42, uk: 40, ucl: 20, ca: 9.2, phos: 2.5},
    ctx: {urine: 1, abg: 1, sex: 'F'},
    find: ['Normal anion gap (139 \u2212 115 \u2212 14 = 10) metabolic acidosis', 'Hypokalemia, not hyperkalemia', 'Positive urine anion gap (Na + K \u2212 Cl = 62): the kidney is not excreting ammonium', 'Urine pH stays above 5.5 despite systemic acidosis'],
    dx: 'Distal (type 1) renal tubular acidosis, here with Sjogren syndrome.',
    why: 'The urine anion gap is the test that separates the gut from the kidney in a normal gap acidosis. Negative (large unmeasured ammonium) means the kidney is working and the bicarbonate went out of the gut. Positive means the kidney cannot excrete acid. Stones and low potassium point to the distal type.',
    tx: ['urine_lytes', 'kcl_iv', 'alkali', 'organs'], bad: ['saline2'], smear: 'normo',
    next: [['Now', 'Replace potassium before giving alkali: correcting the acidosis drives potassium into cells and can cause a dangerous fall.'], ['Day 1', 'Oral alkali, usually as potassium citrate, which treats both problems and reduces stones.'], ['Week 2', 'Investigate the cause: autoimmune disease, drugs, hypercalciuria.'], ['Month 3', 'Bone disease and growth failure follow untreated acidosis.']]});

  add('Kidney and electrolytes', {id: 'hypona_beer', n: 'Sodium 108 and no obvious cause', sex: 'M', age: 56,
    story: 'A 56-year-old man (store manager) who drinks heavily and eats little is confused. Sodium 108. He looks neither dry nor overloaded.',
    L: {na: 108, k: 3.3, cl: 76, hco3: 23, uosm: 72, una: 12, osm: 232, bun: 5, cr: 0.6, uric: 3, glu: 79, alb: 3.2, mg: 1.3, phos: 1.9},
    man: ['osm', 'uosm'], ctx: {urine: 1, sex: 'M'},
    find: ['Serum osmolality 232: a true, hypotonic hyponatremia', 'Urine osmolality 72, the lowest the kidney can make: ADH is switched off and the kidney is doing its job', 'Urine sodium 12 and a very low urea: little solute is being eaten'],
    dx: 'Hyponatremia from a huge water intake with almost no solute (beer potomania or a tea-and-toast diet). The kidney cannot excrete water without solute to carry it.',
    why: 'This is the one hyponatremia where the urine is maximally dilute. It is the opposite of SIADH, where urine osmolality is high. It also carries the greatest risk of over-correction: as soon as solute is given, the kidney dumps water and the sodium rockets.',
    tx: ['osmo_urine', 'slowfeed', 'hypertonic2', 'desmo_clamp'], bad: ['saline2', 'hypertonic'], smear: 'normo',
    next: [['Now', 'Check sodium every 2 hours. Plan for over-correction rather than reacting to it.'], ['6 h', 'A brisk water diuresis is the warning sign: urine output over 100 mL/h of dilute urine.'], ['12 h', 'If the rise approaches 8 mEq/L, stop, give dextrose water and desmopressin to hold it.'], ['Day 3', 'Nutrition and thiamine. The sodium looks after itself once solute intake is normal.']]});

  add('Kidney and electrolytes', {id: 'hyperca', n: 'Calcium 13.6 and very thirsty: hypercalcemia', sex: 'F', age: 66,
    story: 'A 66-year-old woman (bookkeeper) with breast cancer is constipated, confused and drinking constantly. Calcium comes back at 13.6 mg/dL.',
    L: {ca: 13.6, ica: 7.1, alb: 3.4, phos: 2.2, cr: 1.9, bun: 36, na: 146, k: 3.4, hco3: 28, alp: 320, tp: 7.0, hgb: 10.4, rbc: 3.5},
    man: ['rbc'], ctx: {sex: 'F'},
    find: ['Corrected calcium 13.6 mg/dL with a suppressed phosphate', 'Acute kidney injury and hypernatremia from a calcium-driven water diuresis', 'Raised ALP: bone involvement'],
    dx: 'Hypercalcemia of malignancy, with nephrogenic diabetes insipidus and dehydration.',
    why: 'Calcium blocks the kidney\u2019s response to ADH, so water pours out, the patient dries out, and the calcium climbs further: a loop. Rehydration alone drops the calcium substantially before any specific drug acts.',
    tx: ['saline', 'calcitonin', 'zoledronic', 'organs'], bad: ['furos', 'thiazide'], smear: 'rouleaux',
    next: [['Now', '3 to 4 liters of saline in the first 24 hours: volume is the treatment that works first.'], ['4 h', 'Calcitonin works within hours but wears off in 48. It bridges to the bisphosphonate.'], ['Day 2\u20134', 'Zoledronic acid takes 2 to 4 days to work; adjust for renal function.'], ['Week 1', 'Treat the cancer. Loop diuretics are only for fluid overload, never as primary treatment.']]});

  add('Kidney and electrolytes', {id: 'hypomg', n: 'Potassium that will not come up', sex: 'F', age: 61,
    story: 'A 61-year-old woman (paralegal) on a proton pump inhibitor and a thiazide has had 120 mEq of potassium over two days and the level has barely moved.',
    L: {k: 2.8, mg: 1, ca: 8.2, ica: 4.24, na: 138, cl: 96, hco3: 30, cr: 1.0, uk: 36, glu: 90, inr: 1.0},
    ctx: {urine: 1, sex: 'F'},
    find: ['Potassium 2.8 despite generous replacement', 'Magnesium 1.0 mg/dL: profoundly low', 'Calcium also low, and it will not correct either', 'Urine potassium 36: it is going out in the urine'],
    dx: 'Refractory hypokalemia and hypocalcemia caused by magnesium depletion, from a proton pump inhibitor and a thiazide.',
    why: 'Low intracellular magnesium releases the block on the ROMK channel, so the distal tubule leaks potassium however much you give. Magnesium is also needed for parathyroid hormone release and action, which is why the calcium will not correct either.',
    tx: ['mgrep', 'kcl_iv', 'stopdrug', 'urine_lytes'], bad: ['kreplace2', 'kcl'], smear: 'normo',
    next: [['Now', 'Magnesium first, then potassium. Nothing works in the other order.'], ['6 h', 'Replace magnesium slowly in renal impairment, and watch reflexes.'], ['Day 1', 'Both the potassium and the calcium come up once magnesium is replaced.'], ['Day 7', 'Review the drugs: proton pump inhibitors cause this over months and people stay on them for years.']]});

  add('Kidney and electrolytes', {id: 'hypernat', n: 'Sodium 164 in a nursing home resident', sex: 'F', age: 88,
    story: 'An 88-year-old woman (retired architect) with dementia is brought in drowsy after a hot week. She has not been drinking and the staff thought she was just sleepy.',
    L: {na: 164, k: 4.2, cl: 128, hco3: 26, bun: 62, cr: 1.8, glu: 126, osm: 342, uosm: 740, una: 18, alb: 4.4, hgb: 16.2, hct: 49, rbc: 5.4},
    man: ['rbc', 'osm'], ctx: {urine: 1, sex: 'F'},
    find: ['Sodium 164 with a concentrated urine: the kidney is working, the patient simply has not drunk', 'Urea out of proportion to creatinine', 'Hemoconcentration'],
    dx: 'Hypernatremic dehydration from inadequate water intake. Almost always a water deficit, not a salt excess.',
    why: 'Hypernatremia in someone with an intact thirst mechanism and access to water is rare: it means they could not ask or could not reach it. The water deficit is roughly 0.5 \u00d7 weight \u00d7 (sodium/140 \u2212 1) in women, about 6 liters here.',
    tx: ['fluids', 'freewater', 'monitorq6'], bad: ['hypertonic', 'furos'], smear: 'normo',
    next: [['Now', 'Restore circulation with isotonic fluid first if she is shocked, then correct the water deficit.'], ['24 h', 'Lower the sodium no faster than 10 to 12 mEq/L per day: the brain has adapted and will swell if it is corrected quickly.'], ['Day 2', 'Enteral water is the safest route when the gut works.'], ['Day 3', 'Look for the reason nobody noticed: that is the part that prevents the next admission.']]});

  add('Kidney and electrolytes', {id: 'pseudohypona', n: 'Sodium 122 in someone who looks completely well', sex: 'M', age: 52,
    story: 'A 52-year-old man (nurse) with poorly controlled diabetes and very high triglycerides is referred for a sodium of 122. He feels fine, is euvolemic and is not on any relevant drug.',
    L: {na: 122, k: 4.4, cl: 88, hco3: 24, glu: 162, osm: 288, tp: 7.2, alb: 4.2, cr: 0.9, bun: 14, lip: 70},
    man: ['osm'], ctx: {sex: 'M'},
    find: ['Sodium 122 with a measured osmolality of 288, which is normal', 'Lipemic sample noted by the laboratory', 'No symptoms at all at a level that should cause them'],
    dx: 'Pseudohyponatremia from severe hypertriglyceridemia: a laboratory artifact of indirect ion-selective electrodes, not a real fall in sodium.',
    why: 'Indirect electrodes dilute the sample, so they assume a normal proportion of plasma is water. With huge amounts of lipid or protein, less of the plasma is water and the reported sodium falls while the true concentration is normal. A normal measured osmolality gives it away, and a direct (blood gas) electrode reads the true value.',
    tx: ['osmo_urine', 'triglyc', 'organs'], bad: ['hypertonic', 'saline2', 'restrict'], smear: 'normo',
    next: [['Now', 'Run the sample on a blood gas analyzer: a direct electrode reports the true sodium.'], ['Same day', 'Measure osmolality. Normal osmolality with a low sodium is either this or an added osmole.'], ['Week 1', 'Treat the triglycerides and the diabetes.'], ['Always', 'Do not treat a sodium that does not fit the patient. Confirm it first.']]});


  // =================== Infection ===================
  add('Infection', {id: 'malaria', n: 'Fever two weeks after coming home', sex: 'M', age: 31,
    story: 'A 31-year-old man came back from West Africa twelve days ago. Three days of fever and rigors, now jaundiced and a little confused.',
    L: {hgb: 9.6, rbc: 3.2, plt: 42, wbc: 6.2, neut: 77, lymph: 16, retic: 2.4, tbili: 4.6, dbili: 1.2, ldh: 760, hapto: 8, glu: 56, lac: 5.2, cr: 2.0, bun: 40, ph: 7.3, hco3: 16, pco2: 32, alt: 68, crp: 180},
    man: ['rbc'], ctx: {abg: 1, sex: 'M'},
    find: ['Thrombocytopenia with fever after travel: think of this first', 'Hemolysis: high LDH and bilirubin, low haptoglobin, raised retic', 'Hypoglycemia, lactic acidosis and kidney injury: markers of severe disease'],
    dx: 'Severe falciparum malaria.',
    why: 'Fever plus thrombocytopenia after travel to an endemic area is malaria until three thick and thin films say otherwise. Severity is defined by the organ picture, not the parasite count alone: impaired consciousness, acidosis, hypoglycemia, renal failure, anemia, parasitemia above 2%.',
    tx: ['blood_film', 'artesunate', 'glucose2', 'fluids', 'organs'], bad: ['steroid', 'waitlab'], smear: 'malaria',
    next: [['Now', 'Thick and thin films or a rapid antigen test urgently; treat on suspicion while waiting.'], ['1 h', 'Intravenous artesunate for severe disease; it beats quinine on mortality.'], ['6 h', 'Hourly glucose: both the disease and quinine cause hypoglycemia.'], ['Day 3', 'Watch for a delayed post-artesunate hemolysis a week or two later: check the hemoglobin again.']]});

  add('Infection', {id: 'ebv', n: 'A sore throat with 60% lymphocytes', sex: 'F', age: 19,
    story: 'A 19-year-old student has had two weeks of sore throat, fever and exhaustion. She was given amoxicillin and developed a widespread rash.',
    L: {wbc: 16.4, lymph: 62, mono: 11, neut: 24, plt: 118, hgb: 12.8, alt: 180, ast: 150, alp: 190, ggt: 160, tbili: 1.6, ldh: 420, crp: 28},
    ctx: {sex: 'F'},
    find: ['Lymphocytosis with atypical (reactive) lymphocytes on the film', 'Mild thrombocytopenia and a hepatitic picture', 'Rash after amoxicillin: characteristic, and not a penicillin allergy'],
    dx: 'Infectious mononucleosis (Epstein-Barr virus).',
    why: 'Reactive lymphocytes are large with abundant blue cytoplasm that molds around neighboring cells: they are T cells responding to infected B cells, not malignant. A transaminitis is usual and self-limiting.',
    tx: ['blood_film', 'organs', 'parac', 'watch'], bad: ['abxonly', 'steroid'], smear: 'normo',
    next: [['Now', 'Monospot or EBV serology; a film to confirm the cells are reactive, not blasts.'], ['Week 1', 'Supportive care only. Steroids are for airway compromise, not for tiredness.'], ['Week 4', 'No contact sport for a month at least: the spleen can rupture.'], ['Month 3', 'Fatigue can last months and that is still part of the illness.']]});

  add('Infection', {id: 'hivsero', n: 'Pancytopenia and a flu that will not go', sex: 'M', age: 27,
    story: 'A 27-year-old man has had three weeks of fever, mouth ulcers, a rash and sore glands, and the blood count is abnormal in all three lines.',
    L: {wbc: 2.6, lymph: 23, neut: 62, plt: 96, hgb: 11.2, rbc: 3.8, alt: 62, ldh: 300, crp: 40, tp: 8.6, alb: 3.6},
    man: ['rbc'], ctx: {sex: 'M'},
    find: ['Lymphopenia with mild pancytopenia', 'Raised globulin fraction (total protein high with a normal albumin)', 'A seroconversion illness picture'],
    dx: 'Acute HIV seroconversion.',
    why: 'A profound lymphopenia in a young person with a mononucleosis-like illness should prompt an HIV test, including a p24 antigen or RNA test, because antibodies may not have appeared yet. This is the moment at which transmission risk is highest and treatment changes everything.',
    tx: ['hivtest', 'blood_film', 'art'], bad: ['steroid'], smear: 'normo',
    next: [['Now', 'Fourth-generation HIV test, and an RNA test if that is negative and suspicion is high.'], ['Day 2', 'Treat early: starting antiretroviral therapy in acute infection improves long-term outcomes.'], ['Week 2', 'Counts recover as viral load falls.'], ['Month 3', 'Partner notification and testing matter as much as the prescription.']]});

  add('Infection', {id: 'ie_valve', n: 'Fever, anemia and a new murmur', sex: 'M', age: 46,
    story: 'A 46-year-old man who injects drugs has three weeks of fever and night sweats. A new murmur is heard and he has splinter hemorrhages.',
    L: {hgb: 9.4, rbc: 3.2, wbc: 15.2, neut: 84, lymph: 10, plt: 108, crp: 220, pct: 6, cr: 1.8, alb: 2.6, ldh: 340, hapto: 30, retic: 1.6, dd: 3.2, inr: 1.3},
    man: ['rbc'], ctx: {sex: 'M'},
    find: ['Normocytic anemia of inflammation with a very high CRP', 'Kidney injury: immune complex glomerulonephritis is common here', 'Thrombocytopenia from consumption'],
    dx: 'Infective endocarditis.',
    why: 'Three sets of blood cultures from separate sites before antibiotics is the single most important step, because a culture-negative endocarditis is far harder to treat. Fever with a new murmur and an inflammatory anemia should not be treated with a blind course of oral antibiotics.',
    tx: ['cultures', 'ieabx', 'echo', 'organs'], bad: ['abxonly', 'steroid'], smear: 'normo',
    next: [['Now', 'Three sets of cultures, then empirical antibiotics covering staphylococci.'], ['Day 1', 'Transthoracic echo first; transesophageal if negative and suspicion remains.'], ['Week 1', 'Watch for emboli, heart block on daily ECG, and heart failure: all are surgical triggers.'], ['Week 6', 'Long intravenous courses, and treatment of the reason it happened.']]});

  // =================== Pregnancy ===================
  add('Pregnancy', {id: 'hellp', n: '34 weeks pregnant with epigastric pain', sex: 'F', age: 29,
    story: 'A 29-year-old woman at 34 weeks has pain under the ribs and feels unwell. Blood pressure 158/104, urine protein positive.',
    L: {plt: 68, ast: 320, alt: 290, ldh: 980, tbili: 2.4, dbili: 0.6, hapto: 10, hgb: 9.8, rbc: 3.3, retic: 2.8, cr: 1.3, uric: 7.7, inr: 1.1, fib: 320, dd: 2.4, alb: 2.8},
    man: ['rbc'], ctx: {preg: 1, sex: 'F'},
    find: ['Hemolysis, raised liver enzymes and a low platelet count: the three parts of the name', 'Schistocytes on the film', 'Uric acid 7.7 mg/dL: raised for pregnancy and a useful marker here', 'Normal fibrinogen and INR, which separates this from acute fatty liver'],
    dx: 'HELLP syndrome, a severe form of pre-eclampsia.',
    why: 'Epigastric or right upper quadrant pain in late pregnancy is HELLP until the blood tests say otherwise, and the pain can precede the hypertension. A falling platelet count with rising LDH is the trend to watch. Delivery is the only cure.',
    tx: ['mgobst', 'bpobst', 'deliver', 'monitorq6'], bad: ['watch', 'plt'], smear: 'schisto',
    next: [['Now', 'Involve obstetrics immediately. Magnesium sulfate for seizure prophylaxis, control the blood pressure.'], ['6 h', 'Steroids for fetal lung maturity if gestation allows and delivery can wait a little.'], ['24 h', 'Delivery is the treatment. The platelets usually fall further for 24 to 48 hours afterwards before recovering.'], ['Day 4', 'If they do not recover, reconsider: TTP and atypical HUS present this way around delivery.']]});

  add('Pregnancy', {id: 'afl_preg', n: 'Jaundice and hypoglycemia at 36 weeks', sex: 'F', age: 32,
    story: 'A 32-year-old woman at 36 weeks has a week of nausea and thirst and is now jaundiced and drowsy.',
    L: {glu: 43, alt: 320, ast: 280, tbili: 6.8, dbili: 3.4, inr: 2.1, fib: 110, plt: 92, cr: 1.9, nh3: 96, uric: 8.7, alb: 2.4, wbc: 21, neut: 86, lymph: 9, lac: 3.8},
    ctx: {preg: 1, sex: 'F'},
    find: ['Hypoglycemia: unusual in HELLP and typical here', 'A coagulopathy with a LOW fibrinogen and a raised INR: synthetic failure, not just consumption', 'Raised ammonia and a leukocytosis', 'Kidney injury'],
    dx: 'Acute fatty liver of pregnancy.',
    why: 'This is the one that is separated from HELLP by the liver failing rather than being injured: hypoglycemia, a low fibrinogen and a high INR mean the liver is not making things. Both are treated by delivery, but this one needs glucose, correction of coagulopathy and liver follow-up.',
    tx: ['glucose2', 'deliver', 'fib_conc', 'organs'], bad: ['watch'], smear: 'normo',
    next: [['Now', 'Dextrose infusion and hourly glucose. Correct coagulopathy for delivery.'], ['6 h', 'Deliver: it is both the treatment and the only way the liver recovers.'], ['Day 2', 'Most improve within days; a minority need transfer to a liver unit.'], ['Later', 'Test mother and baby for long-chain fatty acid oxidation defects.']]});

  add('Pregnancy', {id: 'preg_norm', n: 'Are these results abnormal, or just pregnant?', sex: 'F', age: 28,
    story: 'A well 28-year-old woman at 30 weeks has routine blood tests that the on-call doctor finds alarming.',
    L: {hgb: 10.6, rbc: 3.6, plt: 132, wbc: 13.6, neut: 79, lymph: 15, alp: 260, cr: 0.5, bun: 7, alb: 3.0, dd: 2.2, fib: 480, na: 134, uric: 3.7, tsh: 0.3, pco2: 30, hco3: 20, ph: 7.44},
    man: ['rbc'], ctx: {preg: 1, abg: 1, sex: 'F'},
    find: ['Dilutional anemia: plasma volume rises more than red cell mass', 'Mild thrombocytopenia (gestational) and a physiological neutrophilia', 'Placental alkaline phosphatase, so ALP is high with a normal GGT', 'Creatinine LOW because filtration rises: a creatinine of 1.0 in pregnancy is abnormal', 'A mild compensated respiratory alkalosis is normal'],
    dx: 'Normal pregnancy physiology. Nothing here needs treating.',
    why: 'Pregnancy reference ranges differ from the ones printed on the report. The traps are calling a normal creatinine abnormal, missing kidney injury because the number looks fine, and acting on a D-dimer, which is useless in pregnancy.',
    tx: ['watch', 'waitlab'], bad: ['prbc', 'plt', 'ctpa'], smear: 'normo',
    next: [['Now', 'Compare against pregnancy ranges, not the printed ones.'], ['Any time', 'Gestational thrombocytopenia is mild, late and asymptomatic; below 100 needs thought, below 80 needs investigation.'], ['If breathless', 'D-dimer does not help in pregnancy: image instead.'], ['Postnatal', 'Everything returns to baseline within 6 to 12 weeks.']]});

  // =================== Children and young people ===================
  add('Children and young people', {id: 'itp_child', n: 'A toddler covered in bruises, otherwise well', sex: 'M', age: 4,
    story: 'A four-year-old is brought in with bruises and petechiae that appeared over two days, two weeks after a cold. He is running around the department.',
    L: {plt: 9, mpv: 11.8, hgb: 12.4, wbc: 8.2, neut: 41, lymph: 51, inr: 1.0, aptt: 30, fib: 290, ldh: 200},
    ctx: {child: 1, sex: 'M'},
    find: ['Isolated severe thrombocytopenia: everything else is normal', 'Large platelets (high MPV): the marrow is producing, they are being destroyed', 'A well child with no organomegaly and no blasts'],
    dx: 'Acute immune thrombocytopenia of childhood, after a viral illness.',
    why: 'Isolated thrombocytopenia in a well child is usually immune and usually self-limiting. Anything else on the count, bone pain, organomegaly or lymphadenopathy points at leukemia and makes a marrow examination necessary before steroids.',
    tx: ['blood_film', 'watch', 'ivig', 'steroiditp'], bad: ['plt', 'nsaid'], smear: 'itp',
    next: [['Now', 'Film to exclude leukemia and pseudothrombocytopenia. No marrow needed in a typical case.'], ['Day 1', 'Most children need nothing but advice: avoid contact sport and NSAIDs.'], ['If bleeding', 'IVIG raises the count fastest; steroids are an alternative if leukemia has been excluded.'], ['Month 3', 'Eight in ten children recover completely within six months.']]});

  add('Children and young people', {id: 'all_child', n: 'Bone pain, pallor and a limp', sex: 'F', age: 6,
    story: 'A six-year-old has stopped walking properly, is pale, bruises easily and has had fevers for three weeks.',
    L: {wbc: 32, blast: 68, neut: 2, lymph: 25, hgb: 7.2, rbc: 2.4, plt: 28, ldh: 1800, uric: 8.7, k: 4.6, phos: 5.9, ca: 8.4, cr: 0.6, alt: 60},
    man: ['rbc'], ctx: {child: 1, sex: 'F'},
    find: ['Blasts on the film with a high white count', 'Pancytopenia of the normal lines despite the high total count', 'Very high LDH and urate: a large cell turnover already', 'Bone pain: marrow expansion'],
    dx: 'Acute lymphoblastic leukemia.',
    why: 'Bone pain in a child with an abnormal blood count is leukemia until the marrow says otherwise. The high white count is blasts, not neutrophils: the absolute neutrophil count of 0.6 is what matters for infection risk.',
    tx: ['blood_film', 'flow', 'marrow', 'haemonc', 'hydrate', 'rasburicase'], bad: ['steroid', 'prbcfast'], smear: 'auer',
    next: [['Now', 'Do not give steroids before the diagnosis is confirmed: they destroy the diagnostic sample and can start tumor lysis uncontrolled.'], ['2 h', 'Fluids and rasburicase for tumor lysis risk; check G6PD first.'], ['Day 1', 'Flow cytometry and a marrow aspirate at a pediatric oncology center.'], ['Week 1', 'Cure rates in childhood ALL are now around 90% with protocol treatment.']]});

  add('Children and young people', {id: 'hus_child', n: 'Bloody diarrhea, then no urine', sex: 'M', age: 3,
    story: 'A three-year-old had bloody diarrhea a week ago after a farm visit. He is now puffy, pale and has passed almost no urine for a day.',
    L: {hgb: 7.4, rbc: 2.5, plt: 38, retic: 4.2, ldh: 1800, hapto: 5, tbili: 2.2, cr: 2.8, bun: 54, k: 6.0, na: 131, hco3: 15, adamts: 68, inr: 1.1, fib: 340, dd: 1.4, alb: 2.8},
    man: ['rbc'], ctx: {child: 1, sex: 'M'},
    find: ['Microangiopathic hemolysis with schistocytes and a very high LDH', 'Thrombocytopenia with NORMAL clotting times and fibrinogen: not DIC', 'ADAMTS13 activity 68%: not TTP', 'Acute kidney injury with hyperkalemia'],
    dx: 'Shiga toxin associated hemolytic uremic syndrome following E. coli O157 infection.',
    why: 'The triad is hemolysis, thrombocytopenia and kidney injury after bloody diarrhea. Normal clotting separates it from DIC and a near-normal ADAMTS13 separates it from TTP. Supportive care, especially fluid and dialysis, is the treatment; most children recover kidney function.',
    tx: ['organs', 'fluids', 'crrt', 'prbc'], bad: ['abxonly', 'plt', 'ple'], smear: 'schisto',
    next: [['Now', 'Careful fluid management and electrolytes. Avoid antibiotics and antimotility drugs: both may worsen toxin release.'], ['Day 1', 'Dialysis for about half of these children. Transfuse for symptomatic anemia.'], ['Week 2', 'Most recover. Platelets rise first.'], ['Year 1', 'Follow blood pressure and proteinuria long term; a minority develop chronic kidney disease.']]});

  // =================== Surgery and trauma ===================
  add('Surgery and trauma', {id: 'dilution', n: 'A coagulopathy made by the resuscitation', sex: 'M', age: 34,
    story: 'A 34-year-old man (police dispatcher) after a road crash has had 6 liters of crystalloid and 4 units of red cells. He is cold and still oozing from everywhere.',
    L: {hgb: 8.4, rbc: 2.9, plt: 58, inr: 2.2, aptt: 54, fib: 80, ica: 3.12, ca: 7.2, ph: 7.18, hco3: 14, lac: 6.4, k: 5.0, na: 148, cl: 118},
    man: ['rbc'], ctx: {abg: 1, sex: 'M'},
    find: ['Fibrinogen 80 mg/dL: the first factor to fall in bleeding', 'Ionized calcium 3.1 mg/dL: citrate from stored blood has chelated it', 'Hyperchloremic acidosis from the saline, on top of a lactic acidosis', 'Hypothermia, which the laboratory cannot see because the sample is warmed to 37'],
    dx: 'Dilutional and consumptive coagulopathy with the lethal triad: acidosis, hypothermia and coagulopathy, worsened by crystalloid.',
    why: 'Crystalloid dilutes clotting factors, cools the patient and adds chloride. Balanced blood product resuscitation in a 1:1:1 ratio, with fibrinogen and calcium replacement and active warming, treats the coagulopathy the resuscitation created.',
    tx: ['ratio', 'fib_conc', 'calcium_mt', 'warm_blood', 'txa'], bad: ['crystalloid', 'saline2', 'ffponly'], smear: 'normo',
    next: [['Now', 'Stop the crystalloid. Products in a balanced ratio, warmed, with calcium every few units.'], ['30 min', 'Tranexamic acid within 3 hours of injury reduces death from bleeding; after that it may harm.'], ['1 h', 'Ionized calcium, fibrinogen and temperature with every gas. Surgical or radiological control of the bleeding is what ends this.'], ['6 h', 'Once bleeding stops, the picture reverses within hours.']]});

  add('Surgery and trauma', {id: 'retroperi', n: 'A hemoglobin that keeps falling after a cardiac catheter', sex: 'F', age: 74,
    story: 'A 74-year-old woman (retired florist) had a coronary stent yesterday through the groin and is on dual antiplatelets and heparin. She is hypotensive, with vague back pain and a hemoglobin that has dropped from 12.6 to 7.8.',
    L: {hgb: 7.8, rbc: 2.7, hct: 24, plt: 210, inr: 1.2, aptt: 48, cr: 1.4, bun: 34, lac: 2.8, na: 138, k: 4.4, trop: 120},
    man: ['rbc'], ctx: {sex: 'F'},
    find: ['A fall of nearly 5 g/dL with no visible blood', 'Back or flank pain with hypotension after a femoral puncture', 'Urea rising out of proportion: blood being reabsorbed, and hypoperfusion'],
    dx: 'Retroperitoneal hemorrhage from the femoral puncture site.',
    why: 'The retroperitoneum holds liters with nothing to see on the outside, so the diagnosis is made by thinking of it. A hemoglobin that falls after a groin procedure is this until a CT says otherwise; a soft, flat abdomen is no reassurance.',
    tx: ['ct_abdo', 'prbc', 'stopheparin', 'organs'], bad: ['watch', 'anticoag'], smear: 'normo',
    next: [['Now', 'Stop the heparin, cross-match, resuscitate, and get the CT.'], ['1 h', 'Interventional radiology for embolization if it is active; surgery rarely.'], ['6 h', 'Balance the clotting risk of the fresh stent against the bleeding: this decision belongs to cardiology and hematology together.'], ['Day 2', 'Hemoglobin stabilizing and the urea falling as the collection is reabsorbed.']]});

  add('Surgery and trauma', {id: 'postop_na', n: 'Confused on the second day after surgery', sex: 'F', age: 84,
    story: 'An 84-year-old woman (retired court clerk) had a hip replacement. She has had dextrose-saline since, and this morning she is confused. Sodium 119.',
    L: {na: 119, k: 3.6, cl: 86, hco3: 24, glu: 108, uosm: 480, una: 48, osm: 248, cr: 0.8, bun: 8, alb: 3.4, tsh: 2.0, cort: 18},
    man: ['osm'], ctx: {urine: 1, sex: 'F'},
    find: ['Hypotonic hyponatremia with a concentrated urine and a urine sodium of 48', 'Euvolemic, normal thyroid and cortisol', 'Hypotonic fluid given to a patient whose ADH is switched on by pain, nausea and surgery'],
    dx: 'Post-operative hyponatremia: surgery-driven ADH release plus hypotonic fluid.',
    why: 'Pain, nausea, opioids and surgery all release ADH, so any hypotonic fluid given afterwards is retained as water. This is why maintenance fluids are isotonic now: post-operative hyponatremic encephalopathy killed young, otherwise healthy people for decades.',
    tx: ['stopsaline', 'restrict', 'osmo_urine', 'hypertonic'], bad: ['saline0', 'morefluid'], smear: 'normo',
    next: [['Now', 'Stop the hypotonic fluid. If she is confused or having a seizure, 100 mL of 3% saline.'], ['4 h', 'Paired serum and urine osmolality with urine sodium before anything else is given.'], ['24 h', 'Correct by no more than 10 to 12 mEq/L in 24 hours, or 8 if high risk. Treat the pain and nausea: that is what switches the ADH off.'], ['Day 3', 'Review the fluid prescription chart: it is usually the cause.']]});

  add('Surgery and trauma', {id: 'tourniquet_k', n: 'Potassium 7.1 in a well patient on the ward', sex: 'M', age: 48,
    story: 'A routine sample from a 48-year-old two days after a hernia repair comes back with a potassium of 7.1. He feels fine, the ECG is normal, and the phlebotomist mentions it was a difficult draw.',
    L: {k: 7.1, na: 140, cl: 103, hco3: 25, cr: 0.9, bun: 14, ldh: 620, ast: 70, alt: 24, glu: 94, plt: 240, hgb: 14.0},
    ctx: {sex: 'M'},
    find: ['Potassium 7.1 with a completely normal ECG and no symptoms', 'LDH and AST raised with a normal ALT: all three leak from red cells', 'The laboratory has flagged the sample as hemolyzed'],
    dx: 'Pseudohyperkalemia from a hemolyzed sample. The potassium belongs to the tube.',
    why: 'A fine needle, a long tourniquet or fist clenching bursts red cells and releases potassium, LDH and AST. The clue is the pattern, the laboratory flag and the mismatch with the patient. Treating it exposes someone to insulin, calcium and a potassium that was never high.',
    tx: ['drawless', 'waitlab'], bad: ['cagluc0', 'insulin', 'kayexalate0', 'dialysis'], smear: 'normo',
    next: [['Now', 'Look at the patient and the ECG, not just the number.'], ['20 min', 'Repeat it properly: free-flowing vein, short tourniquet, straight to the laboratory.'], ['1 h', 'Repeat comes back 4.3. Nothing further needed.'], ['Always', 'If the repeat is also high, believe it and treat: assuming artifact twice is how real hyperkalemia gets missed.']]});

  // =================== Hormones ===================
  add('Hormones', {id: 'thyroid_storm', n: 'Fever, atrial fibrillation and agitation', sex: 'F', age: 41,
    story: 'A 41-year-old woman (pastor) with untreated Graves disease has a chest infection and arrives with a temperature of 102.9 °F (39.4 °C), a heart rate of 168 in atrial fibrillation and florid agitation.',
    L: {tsh: 0.01, glu: 166, k: 3.2, ca: 10.8, alp: 180, alt: 70, wbc: 14, neut: 81, lymph: 13, crp: 90, na: 139, hco3: 20, lac: 3.2, trop: 70, bnp: 600},
    ctx: {sex: 'F'},
    find: ['TSH undetectable with a clinical storm: the number does not grade the severity', 'Hypokalemia (can be profound in thyrotoxic periodic paralysis)', 'Mild hypercalcemia and a raised ALP from bone turnover', 'A precipitant: infection'],
    dx: 'Thyroid storm precipitated by infection.',
    why: 'Storm is a clinical diagnosis: the thyroid function tests look the same as uncomplicated thyrotoxicosis. Treatment is in order: block synthesis, then block release at least an hour later, block the peripheral effects, block conversion, and treat the trigger.',
    tx: ['propran', 'carbimazole', 'iodine', 'hydrocort2', 'abx', 'kcl_iv'], bad: ['waitlab'], smear: 'normo',
    next: [['Now', 'Beta blockade for the rate, thionamide to block synthesis.'], ['1 h', 'Iodine only after the thionamide, or it fuels the gland. Steroid blocks conversion and covers relative adrenal insufficiency.'], ['6 h', 'Treat the precipitant and cool actively.'], ['Day 3', 'Mortality is still around 10%: this is an intensive care illness.']]});

  add('Hormones', {id: 'myxoedema', n: 'Cold, slow and hyponatremic', sex: 'F', age: 78,
    story: 'A 78-year-old woman (retired mail carrier) is found at home in winter, drowsy, with a temperature of 93.6 °F (34.2 °C) and a heart rate of 44. She stopped her thyroxine months ago.',
    L: {tsh: 68, na: 122, k: 4.4, glu: 54, ck: 980, cr: 1.4, hco3: 22, pco2: 52, ph: 7.3, po2: 62, cort: 6, uosm: 420, una: 36, ldh: 300, alt: 50},
    man: ['tsh'], ctx: {abg: 1, urine: 1, sex: 'F'},
    find: ['TSH 68 with hypothermia and hypoventilation', 'Hyponatremia (reduced free water clearance) and hypoglycemia', 'Raised CK from a myopathy', 'A respiratory acidosis: the drive is depressed'],
    dx: 'Myxedema coma, with possible coexisting adrenal insufficiency.',
    why: 'Give hydrocortisone before thyroxine. If adrenal insufficiency coexists, thyroid hormone speeds cortisol metabolism and can precipitate an adrenal crisis. The hyponatremia here corrects with thyroid replacement, not with saline.',
    tx: ['hydrocort2', 'levoiv', 'passivewarm', 'glucose2', 'organs'], bad: ['hypertonic', 'saline2'], smear: 'normo',
    next: [['Now', 'Hydrocortisone first, then intravenous thyroid hormone. Take a cortisol before the steroid if it does not delay anything.'], ['6 h', 'Passive rewarming, ventilatory support, treat infection.'], ['Day 1', 'The sodium rises as thyroid hormone is replaced: do not chase it with saline.'], ['Day 3', 'Mortality remains high; most deaths are from the precipitant.']]});

  add('Hormones', {id: 'insulinoma', n: 'Hypoglycemia with the wrong insulin level', sex: 'F', age: 37,
    story: 'A 37-year-old woman (cashier) has had episodes of confusion before breakfast for months, relieved by eating. She is not diabetic and has no access to insulin.',
    L: {glu: 38, k: 3.4, na: 139, cr: 0.7, alt: 20, cort: 22, bhb: 0.1, alb: 4.2, tp: 7.0},
    ctx: {sex: 'F'},
    find: ['Documented hypoglycemia with symptoms relieved by glucose: Whipple triad', 'Suppressed ketones at a glucose of 38 mg/dL: insulin is present and working', 'Normal cortisol, so this is not adrenal'],
    dx: 'Endogenous hyperinsulinism (insulinoma). C-peptide and proinsulin will be inappropriately high, which separates it from injected insulin.',
    why: 'Ketones are the key. In true fasting hypoglycemia without insulin, the body makes ketones. Suppressed ketones with a low glucose means insulin or an insulin-like substance is present, and C-peptide then separates endogenous from injected.',
    tx: ['dextrose50', 'glucose2', 'ct_abdo', 'organs'], bad: ['waitlab'], smear: 'normo',
    next: [['Now', 'Take the critical sample during hypoglycemia, before treating: glucose, insulin, C-peptide, proinsulin, ketones, sulfonylurea screen.'], ['1 h', 'Treat the hypoglycemia; the sample is what makes the diagnosis later.'], ['Week 1', 'Supervised 72-hour fast if spontaneous episodes are not captured.'], ['Month 1', 'Imaging and surgery: most are small, single and benign.']]});

  // =================== The sample itself ===================
  add('The sample itself', {id: 'clumped', n: 'Platelets of 11 in someone with no bruises', sex: 'M', age: 45,
    story: 'A routine pre-operative count on a well 45-year-old man (accountant) comes back with platelets of 11. Surgery is canceled and hematology is called.',
    L: {plt: 11, mpv: 12.4, hgb: 15.2, wbc: 7.2, neut: 58, inr: 1.0, aptt: 30, fib: 320, ldh: 190},
    ctx: {sex: 'M'},
    find: ['A count of 11 with no petechiae, no bruising, no bleeding at all', 'Platelet clumps seen on the film', 'Everything else normal'],
    dx: 'EDTA-dependent pseudothrombocytopenia. An in-vitro artifact, not a disease.',
    why: 'Antibodies in about one person in a thousand make platelets clump in EDTA. The analyzer counts a clump as a single platelet. A citrate or heparin tube, or a film, gives the true count. People have been transfused, had marrows and had surgery canceled for this.',
    tx: ['blood_film', 'drawless', 'waitlab'], bad: ['plt', 'marrow', 'ivig', 'steroid2'], smear: 'itp',
    next: [['Now', 'Ask for a film before anything else: the clumps are obvious.'], ['1 h', 'Repeat in a citrate tube; multiply the result by 1.1 for the dilution.'], ['Same day', 'True count 240. Surgery can go ahead.'], ['Always', 'Flag it in the notes so the next analyzer result does not cause the same alarm.']]});

  add('The sample itself', {id: 'drip_arm', n: 'Results that belong to the infusion bag', sex: 'F', age: 58,
    story: 'A 58-year-old woman (civil engineer) on a dextrose infusion has blood taken from the cannulated arm. The results make no sense against yesterday.',
    L: {na: 118, k: 2.4, cl: 86, glu: 757, hgb: 7.2, rbc: 2.4, plt: 88, alb: 2.0, cr: 0.4, bun: 4, ca: 6.4, tp: 3.4},
    man: ['rbc'], ctx: {sex: 'F'},
    find: ['Glucose 757 mg/dL in someone with no symptoms of hyperglycemia', 'Everything else diluted: hemoglobin, albumin, protein, calcium, urea, creatinine all low together', 'Nothing matches yesterday\u2019s results'],
    dx: 'Sample taken above a running infusion: these are the bag\u2019s numbers, diluted with a little blood.',
    why: 'The pattern is the giveaway: one or two values follow the infusion while everything else is uniformly diluted. Nobody is simultaneously profoundly anemic, hypoalbuminemic, hypocalcemic and wildly hyperglycemic without being obviously unwell.',
    tx: ['drawless', 'waitlab'], bad: ['insulin', 'hypertonic', 'prbc', 'kcl_iv'], smear: 'normo',
    next: [['Now', 'Do not act on any of it. Resample from the other arm.'], ['30 min', 'Repeat normal apart from the mild anemia already known.'], ['Always', 'Label which arm, and never take blood above a running line.'], ['Audit', 'This is one of the commonest serious pre-analytical errors on a ward.']]});

  add('The sample itself', {id: 'cold_agg', n: 'A hemoglobin that changes when the sample is warmed', sex: 'M', age: 70,
    story: 'A 70-year-old man (retired insurance agent) with a recent chest infection has a hemoglobin of 9.2 and an MCV of 140, which the analyzer flags. Warmed and rerun, the MCV is 92.',
    L: {hgb: 9.2, rbc: 2.6, mcv: 140, mchc: 41, retic: 4.0, ldh: 520, tbili: 2.6, hapto: 8, plt: 220, wbc: 7.8, crp: 40},
    man: ['rbc', 'mcv'], ctx: {sex: 'M'},
    find: ['An impossible MCV of 140 with an impossible MCHC of 41: red cells have agglutinated and are counted as single large cells', 'Real hemolysis underneath: high LDH and bilirubin, absent haptoglobin', 'Recent infection, classically mycoplasma or EBV'],
    dx: 'Cold agglutinin disease causing both a real hemolysis and a laboratory artifact.',
    why: 'An MCHC above 36 is almost always artifact: agglutination, lipemia or spherocytosis. Warming the sample to 37 degrees disperses the clumps and gives true indices. The direct antiglobulin test is positive for complement alone, not IgG.',
    tx: ['blood_film', 'dat', 'warm_blood', 'organs'], bad: ['steroid', 'prbcfast'], smear: 'sphero',
    next: [['Now', 'Warm sample for accurate indices; film shows clumping.'], ['Day 1', 'Keep the patient warm, including fluids and blood: that alone reduces hemolysis.'], ['Week 1', 'Post-infectious cases resolve. Steroids work poorly here, unlike in warm autoimmune hemolysis.'], ['Month 1', 'Persistent cases need investigation for a lymphoproliferative disorder; rituximab is the usual treatment.']]});
})();
