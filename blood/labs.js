// Blood and lab chemistry simulator: every lab, its normal range, critical values, SI conversion and teaching notes.
// Values are stored in US conventional units; SI is shown by multiplying by si[0]. Ranges are typical adult values;
// every laboratory publishes its own. Educational model only.
// L(key, name, unit, lo, hi, critLo, critHi, decimals, [siFactor, siUnit, siDecimals], info)
(function () {
  const LAB = {};
  const P = (k, n, u, lo, hi, cl, ch, d, si, info) => { LAB[k] = {k, n, u, lo, hi, cl, ch, d, si, ...info}; };

  // ---------- chemistry (BMP / CMP and more) ----------
  P('na', 'Sodium (Na)', 'mEq/L', 135, 145, 120, 160, 0, [1, 'mmol/L', 0], {s: 'Na', al: 'sodium natrium',
    what: 'Main extracellular cation. Serum sodium mostly reflects WATER balance (how much water sits with the sodium), controlled by ADH and thirst.',
    up: ['Water loss not replaced: no access to water, intubated, elderly', 'Diabetes insipidus (central or nephrogenic: lithium, high calcium)', 'Osmotic diuresis (glucose, mannitol, urea)', 'Hypertonic saline or sodium bicarbonate'],
    dn: ['SIADH (lung or brain disease, SSRIs, carbamazepine, pain, nausea)', 'Volume loss with ADH on (vomiting, diarrhea, thiazides)', 'Heart failure, cirrhosis, nephrotic syndrome', 'Primary polydipsia, beer potomania, tea and toast', 'Adrenal insufficiency, hypothyroidism', 'Pseudo: very high glucose, lipids or protein'],
    tip: 'Correct chronic hyponatremia by no more than 10 to 12 mEq/L in 24 h (8 if high risk) to avoid osmotic demyelination. Severe symptoms: 100–150 mL 3% saline over 10 min, up to 3 times, aiming for +4–6.'});
  P('k', 'Potassium (K)', 'mEq/L', 3.5, 5.0, 2.5, 6.5, 1, [1, 'mmol/L', 1], {s: 'K', al: 'potassium kalium',
    what: '98% of potassium is inside cells. The small amount outside sets the resting membrane potential of heart and muscle, so small changes cause arrhythmias.',
    up: ['Kidney failure', 'ACE inhibitors, ARBs, spironolactone, trimethoprim, NSAIDs, heparin', 'Shift out of cells: acidosis, insulin lack (DKA), digoxin toxicity, succinylcholine', 'Cell breakdown: rhabdomyolysis, tumor lysis, hemolysis, burns', 'Pseudo: hemolyzed sample, fist clenching, very high platelets or white cells'],
    dn: ['GI loss: diarrhea, vomiting or NG suction (renal loss from the alkalosis)', 'Loop and thiazide diuretics', 'Shift into cells: insulin, albuterol, alkalosis, refeeding', 'Low magnesium (kidney cannot hold K until Mg is replaced)', 'Hyperaldosteronism, RTA types 1 and 2'],
    tip: 'Hyperkalemia with ECG changes: calcium first (protects the heart within minutes, does not lower K), then shift (insulin with glucose, albuterol), then remove (diuretic, binder, dialysis).'});
  P('cl', 'Chloride (Cl)', 'mEq/L', 98, 107, 80, 120, 0, [1, 'mmol/L', 0], {s: 'Cl', al: 'chloride',
    what: 'Main extracellular anion. Chloride and bicarbonate trade places: when chloride rises without an anion gap, bicarbonate falls (hyperchloremic acidosis).',
    up: ['Large volumes of 0.9% saline', 'Diarrhea (bicarbonate lost, chloride kept)', 'Renal tubular acidosis', 'Hypernatremia'],
    dn: ['Vomiting or NG suction (HCl lost)', 'Loop and thiazide diuretics', 'Chronic respiratory acidosis (kidney holds bicarbonate)', 'Hyponatremia'],
    tip: 'Low chloride with high bicarbonate after vomiting = chloride-responsive alkalosis: give saline and potassium chloride.'});
  P('hco3', 'Bicarbonate (CO2)', 'mEq/L', 22, 29, 10, 40, 0, [1, 'mmol/L', 0], {s: 'HCO3', al: 'bicarbonate bicarb total co2 tco2 co2',
    what: 'The metabolic half of acid-base. On a chemistry panel it is the total CO2, nearly all bicarbonate. Low = metabolic acidosis (or compensation for respiratory alkalosis); high = metabolic alkalosis (or compensation for respiratory acidosis).',
    up: ['Vomiting, NG suction', 'Diuretics (contraction alkalosis)', 'Compensation for chronic CO2 retention (COPD)', 'Hyperaldosteronism, Cushing\u2019s, low potassium', 'Bicarbonate or citrate load (massive transfusion)'],
    dn: ['Anion gap acidosis: lactate, ketones, kidney failure, toxic alcohols, salicylate', 'Normal gap: diarrhea, saline, RTA, ureteric diversion', 'Compensation for chronic hyperventilation'],
    tip: 'Always calculate the anion gap and check the ABG before deciding why the bicarbonate is low.'});
  P('bun', 'Urea nitrogen (BUN)', 'mg/dL', 7, 20, null, 100, 0, [0.357, 'mmol/L urea', 1], {s: 'BUN', al: 'urea bun blood urea nitrogen',
    what: 'Made in the liver from protein, cleared by the kidney. Rises with low GFR, but also with dehydration (reabsorbed with sodium and water), GI bleeding (digested blood is protein) and steroids.',
    up: ['AKI or CKD', 'Prerenal state (BUN:Cr over 20)', 'Upper GI bleed', 'High protein feeds, steroids, catabolism'], dn: ['Liver failure', 'Malnutrition', 'Pregnancy, SIADH (dilution)'],
    tip: 'BUN over about 100 mg/dL with confusion, pericarditis or bleeding = uremia; an indication for dialysis.'});
  P('cr', 'Creatinine', 'mg/dL', 0.6, 1.2, null, 10, 2, [88.4, '\u00b5mol/L', 0], {s: 'Cr', al: 'creatinine creat scr',
    what: 'Made at a steady rate by muscle and filtered by the kidney, so it tracks GFR. A rise lags 24–48 h behind the injury. Low muscle mass makes it falsely reassuring.',
    up: ['AKI: prerenal, intrinsic (ATN, AIN, GN), postrenal (obstruction)', 'CKD', 'Rhabdomyolysis (big muscle release)', 'Trimethoprim, cimetidine (block secretion without lowering GFR)'], dn: ['Low muscle mass (elderly, amputation, cachexia)', 'Pregnancy (GFR rises)'],
    tip: 'KDIGO AKI: creatinine up 0.3 mg/dL (26.5 \u00b5mol/L) in 48 h, or 1.5 times baseline in 7 days, or urine under 0.5 mL/kg/h for 6 h.'});
  P('glu', 'Glucose', 'mg/dL', 70, 99, 50, 500, 0, [0.0555, 'mmol/L', 1], {s: 'Glu', al: 'glucose sugar bgl bsl bg',
    what: 'Fasting reference 70–99 mg/dL (3.9–5.5 mmol/L). Each 100 mg/dL rise above 100 lowers measured sodium by about 1.6–2.4 by drawing water out of cells.',
    up: ['Diabetes, DKA, HHS', 'Stress, steroids, sepsis', 'Dextrose infusions, TPN', 'Pancreatitis', 'Sample drawn above a dextrose drip (contamination)'], dn: ['Insulin or sulfonylurea excess', 'Sepsis, liver failure', 'Adrenal insufficiency', 'Alcohol, starvation', 'Insulinoma'],
    tip: 'Under 70 mg/dL (3.9 mmol/L) treat; symptomatic or unable to swallow: 25 g IV dextrose (50 mL of D50) and recheck in 15 min.'});
  P('ca', 'Calcium (total)', 'mg/dL', 8.5, 10.5, 6.5, 13, 1, [0.25, 'mmol/L', 2], {s: 'Ca', al: 'calcium total ca',
    what: 'About 45% is bound to albumin, so total calcium falls when albumin is low even if the active ionized calcium is normal. Correct it, or better, measure ionized calcium.',
    up: ['Hyperparathyroidism (outpatient)', 'Malignancy: PTHrP, bone metastases, myeloma (inpatient)', 'Vitamin D excess, granulomas (sarcoid)', 'Thiazides, lithium, immobilization'], dn: ['Low albumin (pseudo)', 'Hypoparathyroidism, after thyroid surgery', 'Low magnesium', 'Vitamin D deficiency, CKD', 'Pancreatitis, rhabdomyolysis, tumor lysis (phosphate binds it)', 'Citrate from massive transfusion'],
    tip: 'Corrected Ca = measured + 0.8 \u00d7 (4 \u2212 albumin g/dL). Hypercalcemia over 14: saline, calcitonin, then zoledronic acid.'});
  P('ica', 'Ionized calcium', 'mg/dL', 4.6, 5.3, 3.6, 6.5, 2, [0.25, 'mmol/L', 2], {s: 'iCa', al: 'ionized ionized calcium ica',
    what: 'The free, active calcium that runs heart, muscle, nerve and clotting (factor IV). Alkalosis lowers it (more binds albumin), acidosis raises it.',
    up: ['Same causes as high total calcium'], dn: ['Massive transfusion (citrate binds it)', 'Sepsis, pancreatitis', 'Alkalosis, hyperventilation', 'Low magnesium'],
    tip: 'In massive transfusion keep ionized calcium over 1.1 mmol/L (4.4 mg/dL): low calcium weakens clotting and the heart.'});
  P('mg', 'Magnesium', 'mg/dL', 1.7, 2.4, 1.0, 4.8, 1, [0.411, 'mmol/L', 2], {s: 'Mg', al: 'magnesium',
    what: 'Mostly inside cells and bone. Needed for Na/K-ATPase, PTH release and stable heart rhythm.',
    up: ['Kidney failure with magnesium given (antacids, laxatives)', 'Magnesium infusion for pre-eclampsia'], dn: ['Alcohol use, malnutrition, refeeding', 'Diarrhea, PPIs', 'Loop and thiazide diuretics', 'Amphotericin, cisplatin, aminoglycosides'],
    tip: 'Low magnesium causes refractory low potassium and calcium and torsades: give 2 g IV magnesium sulfate.'});
  P('phos', 'Phosphate', 'mg/dL', 2.5, 4.5, 1.0, 8, 1, [0.323, 'mmol/L', 2], {s: 'Phos', al: 'phosphate phosphorus po4',
    what: 'Fuels ATP and 2,3-DPG. Insulin drives it into cells; the kidney clears it.',
    up: ['Kidney failure', 'Tumor lysis, rhabdomyolysis, hemolysis', 'Hypoparathyroidism'], dn: ['Refeeding syndrome', 'DKA treatment (insulin drives it into cells)', 'Alcohol use, malnutrition', 'Hyperparathyroidism'],
    tip: 'Phosphate under 1 mg/dL can cause respiratory muscle weakness, failure to wean and hemolysis.'});
  P('tp', 'Total protein', 'g/dL', 6.0, 8.3, null, null, 1, [10, 'g/L', 0], {s: 'TP', al: 'total protein',
    what: 'Albumin plus globulins. A big gap between total protein and albumin (over 4 g/dL) suggests extra immunoglobulin, such as myeloma.',
    up: ['Myeloma and other paraproteins', 'Chronic infection or inflammation', 'Dehydration'], dn: ['Liver failure', 'Nephrotic syndrome', 'Malnutrition, protein-losing gut']});
  P('alb', 'Albumin', 'g/dL', 3.5, 5.0, 1.5, null, 1, [10, 'g/L', 0], {s: 'Alb', al: 'albumin',
    what: 'Made by the liver (half-life about 3 weeks). Holds fluid in vessels, carries calcium and drugs, and contributes about 2.5 mEq/L of the normal anion gap for each g/dL.',
    up: ['Dehydration'], dn: ['Critical illness and inflammation (negative acute phase protein)', 'Liver failure', 'Nephrotic syndrome', 'Malnutrition'],
    tip: 'For each 1 g/dL fall in albumin, add 2.5 to the anion gap and 0.8 mg/dL to total calcium.'});
  P('tbili', 'Bilirubin (total)', 'mg/dL', 0.1, 1.2, null, 15, 1, [17.1, '\u00b5mol/L', 0], {s: 'T bili', al: 'bilirubin total tbili bili',
    what: 'Breakdown product of heme. Unconjugated (indirect) rises when too much is made (hemolysis) or the liver cannot conjugate (Gilbert). Conjugated (direct) rises when bile cannot get out (liver injury, obstruction).',
    up: ['Hemolysis (mostly indirect)', 'Gilbert syndrome (indirect, harmless)', 'Hepatitis, cirrhosis, drugs (mixed)', 'Bile duct obstruction: stone, tumor, cholangitis (direct)', 'Sepsis'], dn: [],
    tip: 'Jaundice is visible above about 2.5–3 mg/dL (43–51 \u00b5mol/L).'});
  P('dbili', 'Bilirubin (direct)', 'mg/dL', 0, 0.3, null, null, 1, [17.1, '\u00b5mol/L', 0], {s: 'D bili', al: 'direct conjugated bilirubin',
    what: 'Conjugated bilirubin. Over 50% of the total points to the liver or bile ducts rather than hemolysis.',
    up: ['Obstruction (stone, cancer of pancreas head, cholangiocarcinoma)', 'Hepatitis, drug injury, cholestasis of sepsis', 'Dubin-Johnson, Rotor (rare)'], dn: []});
  P('ast', 'AST', 'U/L', 10, 40, null, 1000, 0, [1, 'U/L', 0], {s: 'AST', al: 'ast sgot aspartate aminotransferase',
    what: 'Enzyme in liver, heart, muscle and red cells. AST much higher than ALT (over 2:1) suggests alcohol; AST alone high suggests muscle or hemolysis.',
    up: ['Hepatitis (viral, drug, alcohol)', 'Shock liver (thousands)', 'Acetaminophen overdose', 'Rhabdomyolysis, MI', 'Hemolysis'], dn: []});
  P('alt', 'ALT', 'U/L', 7, 56, null, 1000, 0, [1, 'U/L', 0], {s: 'ALT', al: 'alt sgpt alanine aminotransferase',
    what: 'Mostly in the liver, so more liver-specific than AST. Values in the thousands mean shock liver, acetaminophen or acute viral hepatitis.',
    up: ['Viral hepatitis', 'Drug injury, acetaminophen', 'Ischemic hepatitis', 'Fatty liver (mild)', 'Autoimmune hepatitis'], dn: []});
  P('alp', 'Alkaline phosphatase', 'U/L', 44, 147, null, null, 0, [1, 'U/L', 0], {s: 'ALP', al: 'alp alk phos alkaline phosphatase',
    what: 'From bile duct cells and bone (and placenta). High with high GGT = biliary; high with normal GGT = bone.',
    up: ['Bile duct obstruction or cholestasis', 'Infiltration: tumor, granulomas', 'Bone growth, Paget, bone metastases', 'Pregnancy (placenta)'], dn: ['Wilson disease with acute liver failure', 'Zinc or magnesium deficiency']});
  P('ggt', 'GGT', 'U/L', 9, 48, null, null, 0, [1, 'U/L', 0], {s: 'GGT', al: 'ggt gamma glutamyl',
    what: 'Biliary and liver enzyme. Confirms that a high ALP comes from the liver; also induced by alcohol and some drugs.', up: ['Cholestasis', 'Alcohol', 'Enzyme-inducing drugs (phenytoin)'], dn: []});
  P('lip', 'Lipase', 'U/L', 10, 140, null, null, 0, [1, 'U/L', 0], {s: 'Lipase', al: 'lipase amylase pancreas',
    what: 'Pancreatic enzyme. Over 3 times the upper limit with typical pain = acute pancreatitis. The height does not predict severity.',
    up: ['Acute pancreatitis', 'Kidney failure (mild rise)', 'Bowel perforation or ischemia', 'DKA (non-specific)'], dn: []});
  P('ldh', 'LDH', 'U/L', 140, 280, null, null, 0, [1, 'U/L', 0], {s: 'LDH', al: 'ldh lactate dehydrogenase',
    what: 'Released by any damaged cell. High LDH with low haptoglobin and high indirect bilirubin = hemolysis. Very high in TTP, tumor lysis, lymphoma and PJP.',
    up: ['Hemolysis (TTP, HUS, DIC, autoimmune)', 'Tumor lysis, lymphoma, leukemia', 'Tissue infarction, shock', 'Megaloblastic anemia (ineffective red cell production)'], dn: []});
  P('ck', 'Creatine kinase (CK)', 'U/L', 30, 200, null, 5000, 0, [1, 'U/L', 0], {s: 'CK', al: 'ck cpk creatine kinase',
    what: 'Muscle enzyme. Over 5 times normal = rhabdomyolysis; over about 15,000–20,000 U/L the risk of kidney injury from myoglobin rises sharply.',
    up: ['Rhabdomyolysis: crush, long lie, seizures, statins, heat, cocaine', 'Myositis', 'MI (CK-MB)', 'Neuroleptic malignant syndrome, malignant hyperthermia'], dn: []});
  P('uric', 'Uric acid', 'mg/dL', 3.5, 7.2, null, 15, 1, [59.48, '\u00b5mol/L', 0], {s: 'Urate', al: 'uric acid urate',
    what: 'End product of purine (DNA) breakdown. Floods out when tumor cells die and can crystallize in the kidney tubules.',
    up: ['Tumor lysis syndrome', 'Gout, kidney failure', 'Diuretics', 'Rhabdomyolysis'], dn: ['Rasburicase', 'SIADH']});
  P('nh3', 'Ammonia', '\u00b5mol/L', 11, 35, null, 150, 0, [1, '\u00b5mol/L', 0], {s: 'NH3', al: 'ammonia nh3',
    what: 'Made by gut bacteria from protein and cleared by the liver urea cycle. High in liver failure (cerebral edema risk when over 150–200 in acute liver failure).',
    up: ['Acute liver failure, cirrhosis with GI bleed or infection', 'Valproate', 'Urea cycle defects', 'Portosystemic shunt'], dn: []});
  P('osm', 'Osmolality (measured)', 'mOsm/kg', 275, 295, 240, 320, 0, [1, 'mmol/kg', 0], {s: 'Osm', al: 'osmolality osmolarity serum osm',
    what: 'The real number of dissolved particles, measured by freezing point. Compared with the calculated value it reveals hidden osmoles (osmolar gap).',
    up: ['Hypernatremia, hyperglycemia, uremia', 'Toxic alcohols, ethanol, mannitol (high osmolar gap)'], dn: ['True hyponatremia (hypotonic)']});
  P('lac', 'Lactate', 'mmol/L', 0.5, 2.0, null, 4, 1, [9.01, 'mg/dL', 0], {s: 'Lactate', al: 'lactate lactic acid', si2: true,
    what: 'Made when cells rely on glycolysis or cannot clear it: shock (type A, poor oxygen delivery) and many type B causes. Over 4 mmol/L in sepsis = high risk; recheck within 2–4 h.',
    up: ['Shock of any type (type A)', 'Seizures, heavy exercise', 'Metformin, linezolid, propofol, albuterol, epinephrine', 'Liver failure (cannot clear it)', 'Thiamine deficiency, cyanide, CO'], dn: []});
  P('bhb', '\u03b2-hydroxybutyrate', 'mmol/L', 0, 0.4, null, 3, 1, [1, 'mmol/L', 1], {s: 'BHB', al: 'beta hydroxybutyrate ketones ketone bhb',
    what: 'The main ketone in DKA (urine dipsticks mostly see acetoacetate). Over 3 mmol/L supports DKA; use it to track resolution.',
    up: ['DKA, euglycemic DKA (SGLT2 inhibitors)', 'Alcoholic and starvation ketoacidosis'], dn: []});
  P('trop', 'Troponin (high sensitivity)', 'ng/L', 0, 20, null, 100, 0, [1, 'ng/L', 0], {s: 'hs-Trop', al: 'troponin trop tnt tni hs-trop',
    what: 'Heart muscle protein. A rise and fall above the 99th percentile = myocardial injury; with ischemic symptoms or ECG change = infarction.',
    up: ['MI type 1 (plaque rupture) and type 2 (supply-demand: anemia, shock, tachycardia)', 'Myocarditis, PE, sepsis', 'CKD (stable chronic rise)'], dn: []});
  P('bnp', 'BNP', 'pg/mL', 0, 100, null, null, 0, [0.289, 'pmol/L', 1], {s: 'BNP', al: 'bnp nt-probnp natriuretic',
    what: 'Released by stretched ventricles. Under 100 pg/mL makes heart failure unlikely; high in heart failure, PE with RV strain, kidney failure.',
    up: ['Heart failure', 'PE (right heart strain)', 'Kidney failure', 'Sepsis, atrial fibrillation'], dn: ['Obesity (falsely low)']});
  P('crp', 'C-reactive protein', 'mg/L', 0, 10, null, null, 0, [1, 'mg/L', 0], {s: 'CRP', al: 'crp c reactive protein inflammation',
    what: 'Acute phase protein from the liver driven by IL-6. Rises within 6–8 h of inflammation and falls as it settles.', up: ['Infection, sepsis', 'Inflammatory disease', 'Tissue injury, surgery'], dn: []});
  P('pct', 'Procalcitonin', 'ng/mL', 0, 0.1, null, 2, 2, [1, '\u00b5g/L', 2], {s: 'PCT', al: 'procalcitonin pct',
    what: 'Rises mostly with bacterial infection, much less with viral. Falling values help decide when antibiotics can stop.', up: ['Bacterial sepsis', 'Major trauma, surgery, burns', 'Medullary thyroid cancer'], dn: []});
  P('tsh', 'TSH', 'mIU/L', 0.4, 4.0, null, null, 2, [1, 'mIU/L', 2], {s: 'TSH', al: 'tsh thyroid',
    what: 'Pituitary signal to the thyroid. High = primary hypothyroidism; low = hyperthyroidism (or sick euthyroid, steroids, dopamine in the ICU).', up: ['Hypothyroidism', 'Recovery from illness'], dn: ['Hyperthyroidism', 'Critical illness, dopamine, steroids']});
  P('cort', 'Cortisol (random)', '\u00b5g/dL', 5, 25, null, null, 1, [27.6, 'nmol/L', 0], {s: 'Cortisol', al: 'cortisol adrenal',
    what: 'Stress hormone. A random level under about 3–5 \u00b5g/dL in a shocked patient supports adrenal insufficiency; do not delay hydrocortisone to test.', up: ['Stress, Cushing syndrome, steroids (prednisolone cross-reacts)'], dn: ['Adrenal insufficiency', 'Etomidate (transient)', 'Steroid withdrawal']});

  // ---------- CBC with differential ----------
  P('wbc', 'White cells (WBC)', '\u00d710\u00b3/\u00b5L', 4.5, 11.0, 2.0, 30, 1, [1, '\u00d710\u2079/L', 1], {s: 'WBC', al: 'white cell count wcc wbc leukocytes leucocytes',
    what: 'All white cells. Read the differential: which cell is high or low matters more than the total.',
    up: ['Infection (neutrophils, bands)', 'Steroids, epinephrine, stress (demargination)', 'Leukemia (blasts, or very high mature cells)', 'Tissue injury, splenectomy'], dn: ['Chemotherapy, marrow failure', 'Overwhelming sepsis', 'Viral infection, HIV', 'Drugs: clozapine, methimazole, methimazole, linezolid', 'Hypersplenism, B12 or folate lack'],
    tip: 'Over 100 \u00d710\u00b3/\u00b5L with blasts = leukostasis risk (breathlessness, confusion): urgent cytoreduction; avoid transfusing red cells first.'});
  P('neut', 'Neutrophils', '%', 40, 70, null, null, 0, null, {s: 'Neut', al: 'neutrophils polys segs pmn',
    what: 'First responders to bacteria. The absolute count (ANC) matters: under 0.5 \u00d710\u00b3/\u00b5L = severe neutropenia.', up: ['Bacterial infection', 'Steroids, stress', 'CML'], dn: ['Chemotherapy', 'Drugs', 'Sepsis (late)']});
  P('band', 'Bands', '%', 0, 5, null, null, 0, null, {s: 'Bands', al: 'bands left shift',
    what: 'Young neutrophils released early from the marrow. Over 10% (a left shift) points to bacterial infection.', up: ['Bacterial sepsis'], dn: []});
  P('lymph', 'Lymphocytes', '%', 20, 40, null, null, 0, null, {s: 'Lymph', al: 'lymphocytes lymphs',
    what: 'T, B and NK cells.', up: ['Viral infection', 'CLL (mature small cells, smudge cells)', 'Pertussis'], dn: ['Steroids, stress', 'HIV', 'Chemotherapy']});
  P('mono', 'Monocytes', '%', 2, 8, null, null, 0, null, {s: 'Mono', al: 'monocytes',
    what: 'Become macrophages in tissue.', up: ['Chronic infection (TB, endocarditis)', 'CMML', 'Recovery from neutropenia'], dn: ['Hairy cell leukemia', 'Steroids']});
  P('eos', 'Eosinophils', '%', 1, 4, null, null, 0, null, {s: 'Eos', al: 'eosinophils eos',
    what: 'Fight parasites and drive allergy.', up: ['Drug reaction (DRESS, AIN)', 'Parasites (Strongyloides before steroids)', 'Asthma, allergy, EGPA', 'Adrenal insufficiency'], dn: ['Steroids, acute stress, sepsis']});
  P('baso', 'Basophils', '%', 0, 1, null, null, 0, null, {s: 'Baso', al: 'basophils',
    what: 'Rare granulocytes with histamine.', up: ['CML and other myeloproliferative disease'], dn: []});
  P('blast', 'Blasts', '%', 0, 0, null, 1, 0, null, {s: 'Blasts', al: 'blasts blast cells leukemia leukemia',
    what: 'Immature precursor cells. Any blasts in the blood is abnormal; 20% or more in blood or marrow = acute leukemia.', up: ['Acute myeloid or lymphoblastic leukemia', 'Blast crisis of CML', 'Myelodysplasia'], dn: []});
  P('hgb', 'Hemoglobin (Hgb)', 'g/dL', 12.0, 17.5, 7.0, 20, 1, [10, 'g/L', 0], {s: 'Hgb', al: 'hemoglobin hemoglobin hgb hb',
    what: 'Oxygen-carrying protein. Women 12–15.5, men 13.5–17.5 g/dL. Acute bleeding lowers it only after fluids dilute the blood (hours).',
    up: ['Dehydration (relative)', 'Polycythemia vera', 'Smoking, altitude, COPD, testosterone, EPO'], dn: ['Bleeding', 'Hemolysis', 'Iron, B12 or folate lack', 'Kidney failure (low EPO), chronic disease', 'Marrow failure or infiltration', 'Dilution (fluids)'],
    tip: 'Restrictive transfusion: give red cells for Hgb under 7 g/dL in most ICU patients (under 7.5 in cardiac surgery, under 8 with known heart disease, under 10 in an acute heart attack). Each unit raises Hgb by about 1 g/dL.'});
  P('hct', 'Hematocrit (Hct)', '%', 36, 50, 20, 60, 0, [0.01, 'L/L', 2], {s: 'Hct', al: 'hematocrit hematocrit hct pcv',
    what: 'Fraction of blood volume made of red cells, about 3 times the hemoglobin. Over 60% thickens blood (hyperviscosity).', up: ['Polycythemia', 'Dehydration'], dn: ['Anemia']});
  P('rbc', 'Red cells (RBC)', '\u00d710\u2076/\u00b5L', 4.2, 5.9, null, null, 2, [1, '\u00d710\u00b9\u00b2/L', 2], {s: 'RBC', al: 'red cell count rbc erythrocytes',
    what: 'Number of red cells. A high count with tiny cells (Mentzer index MCV/RBC under 13) suggests thalassemia trait rather than iron deficiency.', up: ['Thalassemia trait (relative to Hgb)', 'Polycythemia'], dn: ['Anemia']});
  P('mcv', 'MCV (cell size)', 'fL', 80, 100, null, null, 0, [1, 'fL', 0], {s: 'MCV', al: 'mcv mean cell volume size',
    what: 'Average red cell size. Sorts anemia: small (microcytic), normal, large (macrocytic).',
    up: ['B12 or folate lack (often over 110)', 'Alcohol, liver disease, hypothyroidism', 'Reticulocytosis (young cells are big)', 'Methotrexate, hydroxyurea, zidovudine', 'Myelodysplasia'], dn: ['Iron deficiency', 'Thalassemia', 'Anemia of chronic disease (late)', 'Sideroblastic anemia, lead']});
  P('mch', 'MCH', 'pg', 27, 33, null, null, 0, [1, 'pg', 0], {s: 'MCH', al: 'mch mean cell hemoglobin', what: 'Hemoglobin per red cell. Low (hypochromic) in iron deficiency and thalassemia.', up: ['Macrocytosis'], dn: ['Iron deficiency', 'Thalassemia']});
  P('mchc', 'MCHC', 'g/dL', 32, 36, null, null, 1, [10, 'g/L', 0], {s: 'MCHC', al: 'mchc', what: 'Hemoglobin concentration inside cells. High (over 36) suggests spherocytes or a cold agglutinin artifact.', up: ['Hereditary spherocytosis, warm autoimmune hemolysis', 'Cold agglutinins, lipemia (artifact)'], dn: ['Iron deficiency']});
  P('rdw', 'RDW (size variation)', '%', 11.5, 14.5, null, null, 1, [1, '%', 1], {s: 'RDW', al: 'rdw red cell distribution width anisocytosis',
    what: 'How much red cells vary in size. High RDW with small cells favors iron deficiency over thalassemia trait; high in mixed deficiencies and after transfusion.', up: ['Iron, B12 or folate deficiency', 'Mixed deficiency', 'Hemolysis, transfusion'], dn: []});
  P('plt', 'Platelets', '\u00d710\u00b3/\u00b5L', 150, 400, 20, 1000, 0, [1, '\u00d710\u2079/L', 0], {s: 'Plt', al: 'platelets plt thrombocytes',
    what: 'Cell fragments from megakaryocytes that plug vessel holes (primary hemostasis). Live about 7–10 days.',
    up: ['Reactive: infection, inflammation, iron deficiency, after splenectomy or bleeding', 'Essential thrombocythemia, other myeloproliferative disease'], dn: ['Sepsis and DIC', 'Drugs: heparin (HIT), linezolid, vancomycin, piperacillin, quinine', 'ITP', 'TTP, HUS, HELLP (with schistocytes)', 'Liver disease with big spleen', 'Marrow failure, chemotherapy', 'Dilution in massive transfusion', 'Pseudo: clumping in EDTA tube'],
    tip: 'Prophylactic platelet threshold usually 10 \u00d710\u00b3/\u00b5L; 50 for most surgery or active bleeding; 100 for neurosurgery. Do not give platelets in TTP or HIT unless bleeding is life-threatening.'});
  P('mpv', 'MPV', 'fL', 7.5, 11.5, null, null, 1, [1, 'fL', 1], {s: 'MPV', al: 'mpv mean platelet volume', what: 'Average platelet size. Young platelets are big: high MPV with low count suggests peripheral destruction (ITP); low MPV suggests marrow failure.', up: ['ITP and other consumption', 'Inherited giant platelets'], dn: ['Marrow failure']});
  P('retic', 'Reticulocytes', '%', 0.5, 2.5, null, null, 1, [1, '%', 1], {s: 'Retic', al: 'reticulocytes retics retic',
    what: 'Young red cells, 1–2 days out of the marrow. Tells you whether the marrow is answering anemia (high = blood loss or hemolysis) or failing (low).', up: ['Hemolysis', 'Recovery from bleeding', 'Treatment of iron, B12 or folate lack'], dn: ['Iron, B12, folate lack', 'Marrow failure, aplasia, parvovirus B19', 'Kidney failure (low EPO)']});

  // ---------- coagulation ----------
  P('inr', 'INR', '', 0.8, 1.2, null, 5, 1, [1, '', 1], {s: 'INR', al: 'inr pt prothrombin international normalized ratio',
    what: 'The PT standardized between laboratories. Tests the extrinsic (factor VII) and common pathway (X, V, II, fibrinogen). Factor VII has the shortest half-life (about 6 h), so INR rises first with warfarin, vitamin K lack and liver failure.',
    up: ['Warfarin', 'Vitamin K deficiency (antibiotics, poor intake, malabsorption)', 'Liver failure', 'DIC', 'Rivaroxaban, apixaban (variable)', 'Massive transfusion (dilution)'], dn: [],
    tip: 'Warfarin with major bleeding: 4-factor PCC plus vitamin K 10 mg IV slowly. INR over 10 without bleeding: hold warfarin and give vitamin K 2.5–5 mg by mouth.'});
  P('pt', 'PT', 's', 11, 13.5, null, 30, 1, [1, 's', 1], {s: 'PT', al: 'pt prothrombin time', what: 'Prothrombin time in seconds. See INR.', up: ['As for INR'], dn: []});
  P('aptt', 'aPTT', 's', 25, 35, null, 100, 0, [1, 's', 0], {s: 'aPTT', al: 'aptt ptt partial thromboplastin',
    what: 'Tests the intrinsic (XII, XI, IX, VIII) and common pathway. Prolonged by unfractionated heparin, which is why it is used to dose it.',
    up: ['Unfractionated heparin', 'Hemophilia A (VIII) or B (IX), von Willebrand disease (low VIII)', 'Lupus anticoagulant (clots, not bleeding)', 'DIC, liver failure (late)', 'Dabigatran, argatroban, bivalirudin', 'Sample drawn from a heparinized line'], dn: [],
    tip: 'A mixing study tells factor deficiency (corrects with normal plasma) from an inhibitor or heparin (does not correct).'});
  P('fib', 'Fibrinogen', 'mg/dL', 200, 400, 100, null, 0, [0.01, 'g/L', 1], {s: 'Fib', al: 'fibrinogen factor i clauss',
    what: 'Factor I, the glue of the clot. An acute phase protein, so it is often high in inflammation; a low value means consumption (DIC, massive bleeding) or failure to make it (liver).',
    up: ['Inflammation, pregnancy'], dn: ['DIC', 'Massive hemorrhage and dilution', 'Thrombolysis (alteplase)', 'Liver failure', 'Asparaginase'],
    tip: 'Bleeding with fibrinogen under 150–200 mg/dL (1.5–2 g/L): give cryoprecipitate (10 units raise it about 100 mg/dL) or fibrinogen concentrate.'});
  P('dd', 'D-dimer', '\u00b5g/mL FEU', 0, 0.5, null, null, 2, [1, 'mg/L FEU', 2], {s: 'D-dimer', al: 'd-dimer ddimer dimer fdp',
    what: 'A piece of cross-linked fibrin, so it shows that clot has been made and broken down. A normal value helps rule out PE or DVT when pre-test probability is low; high values are non-specific.',
    up: ['DVT, PE', 'DIC (very high)', 'Surgery, trauma, sepsis, cancer, pregnancy, age'], dn: [],
    tip: 'Age-adjusted cut-off over 50 years: age \u00d7 0.01 \u00b5g/mL FEU.'});
  P('axa', 'Anti-Xa (heparin level)', 'IU/mL', 0, 0, null, 1.2, 2, [1, 'IU/mL', 2], {s: 'Anti-Xa', al: 'anti xa heparin level antixa',
    what: 'Measures heparin effect directly. Unfractionated heparin target usually 0.3–0.7 IU/mL; enoxaparin peak 4 h after a dose 0.5–1.0 (twice daily). Unaffected by high factor VIII or lupus anticoagulant, unlike the aPTT.', up: ['Heparin or enoxaparin', 'Apixaban, rivaroxaban (calibrated assays)'], dn: []});
  P('hapto', 'Haptoglobin', 'mg/dL', 30, 200, null, null, 0, [0.01, 'g/L', 2], {s: 'Hapto', al: 'haptoglobin hapto',
    what: 'Liver protein that mops up free hemoglobin. Used up in intravascular hemolysis: under 25 mg/dL with high LDH = hemolysis.', up: ['Inflammation (acute phase)'], dn: ['Hemolysis (TTP, DIC, transfusion reaction, autoimmune)', 'Liver failure', 'Congenital absence']});
  P('fe', 'Iron', '\u00b5g/dL', 60, 170, null, null, 0, [0.179, '\u00b5mol/L', 1], {s: 'Iron', al: 'iron serum iron fe',
    what: 'Serum iron alone swings with meals and inflammation; read it with TIBC, saturation and ferritin.', up: ['Hemochromatosis', 'Iron infusion'], dn: ['Iron deficiency', 'Inflammation (iron locked away by hepcidin)']});
  P('tibc', 'TIBC', '\u00b5g/dL', 250, 450, null, null, 0, [0.179, '\u00b5mol/L', 1], {s: 'TIBC', al: 'tibc transferrin total iron binding capacity',
    what: 'How much transferrin is available to carry iron. Rises in iron deficiency (the body makes more carriers), falls in inflammation.', up: ['Iron deficiency', 'Pregnancy, oral contraceptives'], dn: ['Anemia of inflammation', 'Malnutrition, liver disease, nephrotic syndrome']});
  P('ferr', 'Ferritin', 'ng/mL', 30, 400, null, null, 0, [1, '\u00b5g/L', 0], {s: 'Ferritin', al: 'ferritin',
    what: 'Iron storage protein. Under 30 ng/mL = iron deficiency. It is also an acute phase protein: a normal or high value does not exclude iron lack in inflammation (under 100 with TSAT under 20% suggests it).', up: ['Inflammation, infection, liver disease', 'Hemochromatosis', 'HLH (often over 10,000)', 'Still\u2019s disease'], dn: ['Iron deficiency']});
  P('b12', 'Vitamin B12', 'pg/mL', 200, 900, null, null, 0, [0.738, 'pmol/L', 0], {s: 'B12', al: 'b12 cobalamin',
    what: 'Needed for DNA synthesis and myelin. Deficiency causes macrocytic anemia and nerve damage (subacute combined degeneration).', up: [], dn: ['Pernicious anemia', 'Vegan diet', 'Gastrectomy, ileal resection, metformin, PPIs', 'Nitrous oxide']});
  P('fol', 'Folate', 'ng/mL', 4, 20, null, null, 1, [2.266, 'nmol/L', 0], {s: 'Folate', al: 'folate folic acid',
    what: 'Needed for DNA synthesis. Body stores last only months.', up: [], dn: ['Poor diet, alcohol', 'Pregnancy, hemolysis (high demand)', 'Methotrexate, trimethoprim, phenytoin']});
  P('adamts', 'ADAMTS13 activity', '%', 50, 150, 10, null, 0, [1, '%', 0], {s: 'ADAMTS13', al: 'adamts13 adamts von willebrand cleaving protease',
    what: 'Enzyme that cuts very long von Willebrand factor strands. Under 10% = TTP. Send it before plasma exchange; do not wait for the result to start treatment.', up: [], dn: ['TTP (acquired autoantibody or congenital)']});
  P('pf4', 'HIT antibody (PF4 ELISA)', 'OD', 0, 0.4, null, null, 2, [1, 'OD', 2], {s: 'PF4', al: 'pf4 hit antibody heparin induced',
    what: 'Antibodies against platelet factor 4 and heparin. High sensitivity (a negative test mostly rules HIT out); positive tests are confirmed with a functional assay (SRA). The higher the OD, the more likely real HIT.', up: ['HIT', 'Antibodies without HIT (common after cardiac surgery)'], dn: []});

  // ---------- blood gas ----------
  P('ph', 'pH', '', 7.35, 7.45, 7.20, 7.60, 2, [1, '', 2], {s: 'pH', al: 'ph acidemia alkalemia',
    what: 'Acidity of the blood. Set by the ratio of bicarbonate (kidney) to CO2 (lungs): pH = 6.1 + log(HCO3 / (0.03 \u00d7 PaCO2)).', up: ['Alkalemia'], dn: ['Acidemia']});
  P('pco2', 'PaCO2', 'mmHg', 35, 45, 20, 70, 0, [0.133, 'kPa', 1], {s: 'PaCO2', al: 'pco2 paco2 carbon dioxide co2 ventilation',
    what: 'Set entirely by alveolar ventilation. High = hypoventilation (respiratory acidosis); low = hyperventilation (respiratory alkalosis or compensation for metabolic acidosis).', up: ['COPD, obesity hypoventilation', 'Sedation, opioids, neuromuscular weakness', 'Tiring patient (rising CO2 in asthma is ominous)'], dn: ['Anxiety, pain, hypoxia, PE', 'Sepsis, liver failure, salicylate, pregnancy', 'Compensation for metabolic acidosis']});
  P('po2', 'PaO2', 'mmHg', 80, 100, 55, null, 0, [0.133, 'kPa', 1], {s: 'PaO2', al: 'po2 pao2 oxygen',
    what: 'Oxygen dissolved in arterial blood. Read it with the FiO2: P/F ratio and A-a gradient.', up: ['Supplemental oxygen'], dn: ['V/Q mismatch (pneumonia, PE, COPD)', 'Shunt (ARDS, atelectasis)', 'Hypoventilation (normal A-a gradient)', 'Diffusion problems, altitude']});
  P('sao2', 'SaO2', '%', 95, 100, 88, null, 0, [1, '%', 0], {s: 'SaO2', al: 'sao2 saturation sats spo2',
    what: 'Percentage of hemoglobin carrying oxygen. A normal SpO2 can hide carbon monoxide poisoning; methemoglobin locks the pulse oximeter near 85%.', up: [], dn: ['Hypoxemia', 'Methemoglobinemia (co-oximetry)']});
  P('be', 'Base excess', 'mEq/L', -2, 2, -10, 10, 0, [1, 'mmol/L', 0], {s: 'BE', al: 'base excess be base deficit',
    what: 'How much acid or base would bring the blood to normal at normal CO2. A base deficit (negative) over 6 in trauma = shock.', up: ['Metabolic alkalosis'], dn: ['Metabolic acidosis']});
  P('fio2', 'FiO2', '', 0.21, 0.21, null, null, 2, [100, '%', 0], {s: 'FiO2', al: 'fio2 inspired oxygen', what: 'Fraction of inspired oxygen (0.21 = room air). Needed for the P/F ratio and A-a gradient.', up: [], dn: []});
  P('cohb', 'Carboxyhemoglobin', '%', 0, 3, null, 15, 1, [1, '%', 1], {s: 'COHb', al: 'cohb carbon monoxide carboxyhemoglobin', what: 'Hemoglobin blocked by carbon monoxide. Up to about 10% in heavy smokers. Pulse oximetry reads it as normal.', up: ['Fire or exhaust exposure, faulty heaters', 'Smokers (mild)'], dn: []});
  P('methb', 'Methemoglobin', '%', 0, 1.5, null, 20, 1, [1, '%', 1], {s: 'MetHb', al: 'methb methemoglobin methemoglobin',
    what: 'Iron oxidized to the ferric state cannot carry oxygen: chocolate brown blood and SpO2 stuck around 85%. Over 20% with symptoms (or 30%) = methylene blue (not in G6PD deficiency).', up: ['Dapsone, benzocaine, lidocaine, nitrates, rasburicase in G6PD'], dn: []});

  // ---------- urine ----------
  P('una', 'Urine sodium', 'mEq/L', null, null, null, null, 0, [1, 'mmol/L', 0], {s: 'U Na', al: 'urine sodium una',
    what: 'Under 20 mEq/L = kidneys holding sodium (prerenal, or effective volume low: heart failure, cirrhosis). Over 40 = salt wasting, diuretics, SIADH or ATN.', up: [], dn: []});
  P('ucr', 'Urine creatinine', 'mg/dL', null, null, null, null, 0, [88.4, '\u00b5mol/L', 0], {s: 'U Cr', al: 'urine creatinine ucr', what: 'Needed for the fractional excretion of sodium (FENa).', up: [], dn: []});
  P('uosm', 'Urine osmolality', 'mOsm/kg', null, null, null, null, 0, [1, 'mmol/kg', 0], {s: 'U Osm', al: 'urine osmolality uosm',
    what: 'How concentrated the urine is. Under 100 with low serum sodium = too much water in (polydipsia, beer potomania); over 100 = ADH active. Inappropriately dilute urine with high sodium = diabetes insipidus.', up: [], dn: []});
  P('uk', 'Urine potassium', 'mEq/L', null, null, null, null, 0, [1, 'mmol/L', 0], {s: 'U K', al: 'urine potassium uk', what: 'Used with urine sodium and chloride for the urine anion gap and to tell renal from GI potassium loss.', up: [], dn: []});
  P('ucl', 'Urine chloride', 'mEq/L', null, null, null, null, 0, [1, 'mmol/L', 0], {s: 'U Cl', al: 'urine chloride ucl',
    what: 'Under 20 in metabolic alkalosis = chloride (saline) responsive (vomiting, past diuretics). Over 40 = saline resistant (mineralocorticoid excess, current diuretics).', up: [], dn: []});

  // ---------- panels ----------
  const PANELS = [
    {id: 'bmp', n: 'Basic metabolic panel (BMP)', k: ['na', 'k', 'cl', 'hco3', 'bun', 'cr', 'glu', 'ca'], fish: 'bmp'},
    {id: 'cmp', n: 'Liver and protein (CMP add-ons)', k: ['tp', 'alb', 'tbili', 'dbili', 'ast', 'alt', 'alp', 'ggt']},
    {id: 'lytes', n: 'Other electrolytes', k: ['mg', 'phos', 'ica', 'osm', 'uric']},
    {id: 'cbc', n: 'Complete blood count (CBC)', k: ['wbc', 'hgb', 'hct', 'plt', 'rbc', 'mcv', 'mch', 'mchc', 'rdw', 'mpv', 'retic'], fish: 'cbc'},
    {id: 'diff', n: 'White cell differential', k: ['neut', 'band', 'lymph', 'mono', 'eos', 'baso', 'blast']},
    {id: 'coag', n: 'Coagulation', k: ['pt', 'inr', 'aptt', 'fib', 'dd', 'axa'], fish: 'coag'},
    {id: 'abg', n: 'Arterial blood gas (ABG)', k: ['ph', 'pco2', 'po2', 'hco3', 'be', 'sao2', 'lac', 'fio2', 'cohb', 'methb']},
    {id: 'hem', n: 'Hemolysis and anemia studies', k: ['ldh', 'hapto', 'fe', 'tibc', 'ferr', 'b12', 'fol', 'adamts', 'pf4']},
    {id: 'more', n: 'Enzymes, cardiac and inflammation', k: ['lip', 'ck', 'nh3', 'trop', 'bnp', 'crp', 'pct', 'bhb', 'tsh', 'cort']},
    {id: 'urine', n: 'Urine studies', k: ['una', 'ucr', 'uosm', 'uk', 'ucl']},
  ];

  // a healthy adult: the starting point every case changes
  const NORMAL = {na: 140, k: 4.2, cl: 103, hco3: 25, bun: 14, cr: 0.9, glu: 92, ca: 9.4, ica: 5.0, mg: 2.0, phos: 3.5, tp: 7.0, alb: 4.2, tbili: 0.6, dbili: 0.1,
    ast: 24, alt: 22, alp: 80, ggt: 25, lip: 40, ldh: 180, ck: 110, uric: 5.0, nh3: 25, osm: 288, lac: 1.0, bhb: 0.1, trop: 5, bnp: 30, crp: 2, pct: 0.04, tsh: 1.8, cort: 14,
    wbc: 7.0, neut: 58, band: 2, lymph: 30, mono: 6, eos: 3, baso: 1, blast: 0, hgb: 14.2, mcv: 90, mch: 30, rdw: 13, plt: 250, mpv: 9.5, retic: 1.2,
    inr: 1.0, aptt: 30, fib: 300, dd: 0.3, axa: 0, hapto: 120, fe: 100, tibc: 320, ferr: 120, b12: 450, fol: 12, adamts: 90, pf4: 0.1,
    pco2: 40, po2: 95, sao2: 98, fio2: 0.21, cohb: 1, methb: 0.5,
    una: 60, ucr: 100, uosm: 500, uk: 40, ucl: 80};
  // shown only when a case orders them (or the learner adds the panel)
  const OPTIONAL = ['urine', 'more', 'hem'];

  // ---------- derived values ----------
  // stored: hgb, mcv, mch, inr, hco3, pco2. Derived: rbc, hct, mchc, pt, ph, be (unless the learner typed their own)
  function derive(L, man) {
    man = man || {};
    const d = Object.assign({}, L);
    if (!man.rbc) d.rbc = +(d.hgb * 10 / d.mch).toFixed(2);
    if (!man.hct) d.hct = Math.round(d.rbc * d.mcv / 10);
    if (!man.mchc) d.mchc = +(d.hgb / d.hct * 100).toFixed(1);
    if (!man.pt) d.pt = +(12.3 * d.inr).toFixed(1);
    if (!man.ph) d.ph = +(6.1 + Math.log10(d.hco3 / (0.03 * d.pco2))).toFixed(2);
    if (!man.be) d.be = Math.round(0.93 * (d.hco3 - 24.4 + 14.83 * (d.ph - 7.4)));
    if (!man.sao2) d.sao2 = Math.max(10, Math.min(100, Math.round(satFromPo2(d.po2, d.ph) - (d.cohb > 3 ? d.cohb - 1 : 0) - (d.methb > 2 ? d.methb : 0))));
    return d;
  }
  // Severinghaus oxygen dissociation, shifted by pH (Bohr)
  function satFromPo2(po2, ph) { const p = po2 * Math.pow(10, 0.48 * ((ph || 7.4) - 7.4)); return 100 / (1 + 23400 / (p * p * p + 150 * p)); }

  const CALC = [
    {k: 'ag', n: 'Anion gap', u: 'mEq/L', lo: 8, hi: 12, f: L => L.na - L.cl - L.hco3, d: 0, why: 'Na \u2212 (Cl + HCO3). Unmeasured anions: lactate, ketones, uremic acids, toxic alcohol acids, salicylate. Normal about 8\u201312 (lab dependent).'},
    {k: 'agc', n: 'Anion gap, albumin corrected', u: 'mEq/L', lo: 8, hi: 12, f: L => L.na - L.cl - L.hco3 + 2.5 * (4 - L.alb), d: 1, why: 'AG + 2.5 \u00d7 (4 \u2212 albumin g/dL). Low albumin hides a gap acidosis.'},
    {k: 'dr', n: 'Delta ratio', u: '', f: L => { const ag = L.na - L.cl - L.hco3 + 2.5 * (4 - L.alb); return ag > 14 && L.hco3 < 24 ? (ag - 12) / (24 - L.hco3) : null; }, d: 1,
      why: '(AG \u2212 12) / (24 \u2212 HCO3). Under 0.4 = normal gap acidosis; 0.4\u20130.8 = mixed gap and non-gap; 0.8\u20132 = pure gap acidosis (DKA often about 1); over 2 = gap acidosis plus metabolic alkalosis (or chronic respiratory acidosis).'},
    {k: 'win', n: 'Expected PaCO2 (Winters)', u: 'mmHg', f: L => L.hco3 < 22 ? 1.5 * L.hco3 + 8 : null, d: 0, rng: 2, why: '1.5 \u00d7 HCO3 + 8 \u00b1 2 for metabolic acidosis. Actual PaCO2 above this = respiratory acidosis too; below = respiratory alkalosis too.'},
    {k: 'osmc', n: 'Calculated osmolality', u: 'mOsm/kg', f: L => 2 * L.na + L.glu / 18 + L.bun / 2.8, d: 0, why: '2 \u00d7 Na + glucose/18 + BUN/2.8. In SI: 2 \u00d7 Na + glucose + urea.'},
    {k: 'osmg', n: 'Osmolar gap', u: 'mOsm/kg', lo: -10, hi: 10, f: L => L.osm - (2 * L.na + L.glu / 18 + L.bun / 2.8), d: 0, why: 'Measured \u2212 calculated osmolality. Over 10 = unmeasured osmoles: methanol, ethylene glycol, isopropyl alcohol, mannitol, propylene glycol (lorazepam drips), ketoacidosis, lactic acidosis (mild).'},
    {k: 'nac', n: 'Sodium corrected for glucose', u: 'mEq/L', f: L => L.glu > 150 ? L.na + 1.6 * (L.glu - 100) / 100 : null, d: 0, why: 'Na + 1.6 \u00d7 (glucose \u2212 100)/100 (some use 2.4 above 400 mg/dL). Tells you the sodium once the glucose comes down; a rising corrected sodium in DKA is a warning to give less free water.'},
    {k: 'cac', n: 'Calcium corrected for albumin', u: 'mg/dL', lo: 8.5, hi: 10.5, f: L => L.alb < 4 ? L.ca + 0.8 * (4 - L.alb) : null, d: 1, why: 'Ca + 0.8 \u00d7 (4 \u2212 albumin). An estimate only: measure ionized calcium in the critically ill.'},
    {k: 'bcr', n: 'BUN : creatinine', u: '', f: L => L.bun / L.cr, d: 0, why: 'Over 20 suggests prerenal state, GI bleeding or high catabolism; 10\u201320 fits intrinsic kidney injury.'},
    {k: 'pf', n: 'P/F ratio', u: '', f: L => L.po2 / L.fio2, d: 0, why: 'PaO2 / FiO2. ARDS (on PEEP 5 or more): mild 200\u2013300, moderate 100\u2013200, severe under 100.'},
    {k: 'aa', n: 'A-a gradient', u: 'mmHg', f: L => L.fio2 * 713 - L.pco2 / 0.8 - L.po2, d: 0, why: 'FiO2 \u00d7 713 \u2212 PaCO2/0.8 \u2212 PaO2. Normal about age/4 + 4 on room air. Normal gradient with hypoxemia = hypoventilation; high = V/Q mismatch, shunt or diffusion.'},
    {k: 'anc', n: 'Absolute neutrophil count', u: '\u00d710\u00b3/\u00b5L', lo: 1.5, f: L => L.wbc * (L.neut + L.band) / 100, d: 2, why: 'WBC \u00d7 (neutrophils + bands) %. Under 1.5 neutropenia, under 1.0 moderate, under 0.5 severe (fever = neutropenic sepsis).'},
    {k: 'mentz', n: 'Mentzer index', u: '', f: L => L.mcv < 80 ? L.mcv / L.rbc : null, d: 1, why: 'MCV / RBC in microcytosis. Under 13 favors thalassemia trait; over 13 favors iron deficiency.'},
    {k: 'tsat', n: 'Transferrin saturation', u: '%', lo: 20, hi: 45, f: L => L.fe / L.tibc * 100, d: 0, why: 'Iron / TIBC. Under 20% = not enough iron for red cell production; over 45% repeatedly = check for hemochromatosis.'},
    {k: 'rpi', n: 'Reticulocyte production index', u: '', f: L => L.hct < 40 ? L.retic * (L.hct / 45) / (L.hct > 35 ? 1 : L.hct > 25 ? 1.5 : L.hct > 15 ? 2 : 2.5) : null, d: 1, why: 'Retic % \u00d7 (Hct/45) \u00f7 maturation time. Over 2 = marrow answering (bleeding, hemolysis); under 2 = production problem.'},
    {k: 'rf', n: 'Liver R factor', u: '', f: L => (L.alt > 56 || L.alp > 147) ? (L.alt / 56) / (L.alp / 147) : null, d: 1, why: '(ALT/ULN) / (ALP/ULN). 5 or more = hepatocellular injury; 2 or less = cholestatic; between = mixed.'},
    {k: 'meld', n: 'MELD-Na', u: '', f: L => meldNa(L), d: 0, why: 'From bilirubin, INR, creatinine and sodium. Since 2023 the US liver waiting list uses MELD 3.0, which adds sex and albumin, so its number can differ by a few points. 3-month mortality in cirrhosis: under 10 about 2%, 20\u201329 about 20%, 30\u201339 about 50%, 40 or more over 70%.'},
    {k: 'dic', n: 'ISTH overt DIC score', u: '', f: L => (L.plt < 50 ? 2 : L.plt < 100 ? 1 : 0) + (L.dd > 4 ? 3 : L.dd > 0.5 ? 2 : 0) + (L.pt - 12.3 > 6 ? 2 : L.pt - 12.3 >= 3 ? 1 : 0) + (L.fib < 100 ? 1 : 0), d: 0, hi: 4,
      why: 'Platelets, D-dimer, PT prolongation and fibrinogen. 5 or more with an underlying cause = overt DIC. Repeat daily: the trend matters.'},
    {k: 'fena', n: 'FENa', u: '%', f: L => L.una && L.ucr ? (L.una * L.cr) / (L.na * L.ucr) * 100 : null, d: 2, why: '(UNa \u00d7 PCr) / (PNa \u00d7 UCr) \u00d7 100. Under 1% prerenal (also contrast, early obstruction, GN, hepatorenal); over 2% ATN. Diuretics raise it: use FEUrea (under 35% prerenal).'},
    {k: 'uag', n: 'Urine anion gap', u: 'mEq/L', f: L => L.una != null && L.uk != null && L.ucl != null && L.hco3 < 22 ? L.una + L.uk - L.ucl : null, d: 0, why: 'UNa + UK \u2212 UCl in a normal gap acidosis. Negative = kidney is excreting acid as ammonium (diarrhea); positive = kidney cannot (renal tubular acidosis).'},
  ];
  function meldNa(L) {
    const b = Math.max(1, L.tbili), i = Math.max(1, L.inr), c = Math.min(4, Math.max(1, L.cr));
    if (L.tbili < 1.3 && L.inr < 1.3 && L.cr < 1.3) return null;
    let m = 3.78 * Math.log(b) + 11.2 * Math.log(i) + 9.57 * Math.log(c) + 6.43;
    const na = Math.min(137, Math.max(125, L.na));
    if (m > 11) m = m + 1.32 * (137 - na) - 0.033 * m * (137 - na);
    return Math.max(6, Math.min(40, m));
  }

  // flag a value: 'cl' critical low, 'l' low, '' normal, 'h' high, 'ch' critical high
  function flag(k, v) {
    const d = LAB[k]; if (!d || v == null || isNaN(v)) return '';
    if (d.cl != null && v < d.cl) return 'cl';
    if (d.ch != null && v > d.ch) return 'ch';
    if (d.lo != null && v < d.lo - 1e-9) return 'l';
    if (d.hi != null && v > d.hi + 1e-9) return 'h';
    return '';
  }
  function fmt(k, v, si) {
    const d = LAB[k]; if (v == null || isNaN(v)) return '\u2013'; if (!d) return String(v);
    if (si && d.si) { const x = v * d.si[0]; return x.toFixed(d.si[2]); }
    if (k === 'wbc' && v < 1) return v.toFixed(2);
    return (+v).toFixed(d.d);
  }
  function unit(k, si) { const d = LAB[k]; if (!d) return ''; return si && d.si ? d.si[1] : d.u; }
  function range(k, si) {
    const d = LAB[k]; if (!d || d.lo == null) return '';
    if (d.lo === d.hi) return d.lo === 0 ? 'none' : fmt(k, d.lo, si);
    if (!d.lo && d.lo === 0 && k !== 'band' && k !== 'baso') return '< ' + fmt(k, d.hi, si);
    return fmt(k, d.lo, si) + '\u2013' + fmt(k, d.hi, si);
  }
  window.BL = {LAB, PANELS, NORMAL, OPTIONAL, CALC, derive, flag, fmt, unit, range, meldNa, satFromPo2};
})();
