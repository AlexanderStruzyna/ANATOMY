// More treatments and tests for the blood and lab chemistry simulator, used by the cases in cases2.js.
(function () {
  const TX = window.BTX; if (!TX) return;
  const T = (k, n, grp, o) => { if (!TX[k]) TX[k] = Object.assign({k, n, grp}, o); };

  // ---- products and reversal ----
  T('fib_conc', 'Fibrinogen concentrate', 'Blood products', {d: 'Factor concentrate given to lift fibrinogen quickly in bleeding.', eff: {fib: 110}, t: 20,
    note: 'Aim above 1.5 g/L in bleeding, above 2 in obstetric haemorrhage, where fibrinogen falls earliest and predicts how bad it will get.'});
  T('cryo2', 'Cryoprecipitate, 2 pools', 'Blood products', {d: 'Two pools for a fibrinogen under 1.5 g/L with bleeding.', eff: {fib: 90}, t: 30,
    note: 'Cryoprecipitate carries fibrinogen, factor VIII, von Willebrand factor and factor XIII. Fibrinogen concentrate is standardised; cryoprecipitate is what most places have.'});
  T('idaruc', 'Idarucizumab', 'Reversal', {d: 'Monoclonal antibody that binds dabigatran.', eff: {aptt: -22, inr: -0.6}, t: 10,
    note: 'Works within minutes and completely. Dabigatran is also dialysable, which is not true of the Xa inhibitors.'});
  T('protamine', 'Protamine', 'Reversal', {d: 'Reverses unfractionated heparin.', eff: {aptt: -40, axa: -0.6}, t: 10,
    note: '1 mg per 100 units of heparin given in the last few hours. It only partly reverses low molecular weight heparin and does nothing for fondaparinux.'});
  T('ddavp', 'Desmopressin', 'Specific', {d: 'Releases stored von Willebrand factor and factor VIII from the endothelium.', eff: {aptt: -8}, t: 30,
    note: 'Useful in mild type 1 von Willebrand disease, mild haemophilia A and uraemic platelet dysfunction. Watch the sodium: it is the same hormone that causes SIADH, and repeated doses cause hyponatraemia.'});
  T('vwf_conc', 'Von Willebrand factor concentrate', 'Specific', {d: 'Factor concentrate carrying vWF and factor VIII.', eff: {aptt: -16}, t: 30,
    note: 'For type 3 and severe type 2 disease, and for major bleeding or surgery where desmopressin is not enough.'});
  T('eculizumab', 'Eculizumab', 'Specific', {d: 'Blocks complement C5.', eff: {ldh: -700, hgb: 1.2, hapto: 20}, t: 1440,
    note: 'Transforms paroxysmal nocturnal haemoglobinuria and atypical HUS. Vaccinate against meningococcus and cover with antibiotics: blocking C5 leaves the patient open to it.'});
  T('rituximab', 'Rituximab', 'Specific', {d: 'Anti-CD20: removes the B cells making the antibody.', eff: {hgb: 1.4, ldh: -200}, t: 10080,
    note: 'Second line in warm autoimmune haemolysis, immune thrombocytopenia and acquired haemophilia. Weeks, not days, and it does not help a cold agglutinin driven by complement alone.'});
  T('warm_blood', 'Warm the patient and the fluids', 'Support', {d: 'Forced-air warming and a fluid warmer.', eff: {ph: 0.03, inr: -0.3, plt: 8}, t: 60,
    note: 'Clotting enzymes work poorly below 35 degrees, so hypothermia causes a coagulopathy the laboratory cannot see: the sample is warmed to 37 before it is tested.'});
  T('calcium_mt', 'Calcium during massive transfusion', 'Electrolytes', {d: 'Calcium chloride or gluconate with every few units.', eff: {ica: 0.4, ca: 0.8}, t: 10,
    note: 'Citrate in stored blood chelates calcium. Ionised calcium under 0.9 mmol/L worsens both the clotting and the blood pressure: measure it, do not guess.'});

  // ---- chemistry and endocrine ----
  T('hydrocort2', 'Hydrocortisone 100 mg', 'Specific', {d: 'Stress-dose steroid given for suspected adrenal crisis.', eff: {na: 4, k: -0.5, glu: 1.5, cort: 18}, t: 60,
    note: 'Give it before the cortisol result if the picture fits: hyponatraemia with hyperkalaemia and hypotension that does not answer fluid. Take the sample first if you can, but never wait for it.'});
  T('fludro', 'Fludrocortisone', 'Specific', {d: 'Mineralocorticoid replacement.', eff: {na: 3, k: -0.4}, t: 1440,
    note: 'Needed in primary adrenal insufficiency, not in secondary, where aldosterone is intact. Hydrocortisone at stress doses already has enough mineralocorticoid effect.'});
  T('carbimazole', 'Carbimazole', 'Specific', {d: 'Blocks thyroid hormone synthesis.', eff: {tsh: 0.3}, t: 10080,
    note: 'Warn every patient to stop it and get a white count if they develop a sore throat or fever: agranulocytosis is rare, sudden and lethal if it is missed.'});
  T('octreotide', 'Octreotide', 'Specific', {d: 'Somatostatin analogue: lowers splanchnic pressure in variceal bleeding.', eff: {}, t: 30,
    note: 'Given with antibiotics and endoscopy in variceal haemorrhage. Antibiotic prophylaxis in a bleeding cirrhotic patient improves survival on its own.'});
  T('lactulose', 'Lactulose', 'Specific', {d: 'Traps ammonia in the gut as ammonium and clears it.', eff: {nh3: -40}, t: 360,
    note: 'Titrate to two or three soft stools a day. A high ammonia supports the diagnosis of encephalopathy but does not grade it, and a normal one does not exclude it.'});
  T('rifaximin', 'Rifaximin', 'Specific', {d: 'Non-absorbed antibiotic that reduces ammonia-producing gut bacteria.', eff: {nh3: -25}, t: 1440,
    note: 'Added to lactulose for recurrent encephalopathy: it halves the recurrence rate.'});
  T('phos_bind', 'Phosphate binder', 'Electrolytes', {d: 'Binder taken with food to stop phosphate absorption.', eff: {phos: -0.6}, t: 1440,
    note: 'For chronic kidney disease, not for acute tumour lysis, where the phosphate is coming from inside the cells and fluid or dialysis is what clears it.'});
  T('acetazolamide', 'Acetazolamide', 'Electrolytes', {d: 'Carbonic anhydrase inhibitor: makes the kidney dump bicarbonate.', eff: {hco3: -5, ph: -0.04, k: -0.3}, t: 720,
    note: 'Occasionally useful in a metabolic alkalosis that is holding back weaning from a ventilator. Treat the cause first: usually chloride and potassium depletion from diuretics or vomiting.'});
  T('kcl_iv', 'Potassium chloride, intravenous', 'Electrolytes', {d: '10 mmol per hour through a peripheral line, more only centrally and monitored.', eff: {k: 0.4}, t: 60,
    note: 'Correct magnesium at the same time: potassium will not stay in the cell while magnesium is low, because the ROMK channel leaks it back out.'});
  T('hypertonic2', 'Hypertonic saline 3%, infusion', 'Fluids', {d: 'A controlled infusion rather than a bolus.', eff: {na: 5, cl: 5}, t: 360,
    note: 'Cap the rise at 8 to 10 mmol/L in 24 hours. Check the sodium every 2 hours while correcting, and have desmopressin ready to hold the level if a water diuresis starts.'});
  T('desmo_clamp', 'Desmopressin to stop an overshoot', 'Fluids', {d: 'Given when sodium is rising faster than planned.', eff: {na: -3}, t: 240,
    note: 'When the cause of the hyponatraemia resolves, ADH switches off and a water diuresis can lift the sodium dangerously fast. Desmopressin re-clamps it; dextrose water can lower it back.'});
  T('glucagon', 'Glucagon', 'Specific', {d: 'Raises glucose by mobilising hepatic glycogen.', eff: {glu: 3.5}, t: 15,
    note: 'Works only if there is glycogen: it fails in starvation, in alcohol-related hypoglycaemia and in advanced liver disease, where glucose must be given directly.'});

  // ---- tests ----
  T('blood_film', 'Ask for a blood film', 'Tests', {d: 'A trained eye on the cells themselves.', t: 60,
    note: 'The single highest-yield test in haematology, and the cheapest. It finds schistocytes, blasts, parasites, clumps, hypersegmentation and spherocytes that no number reports.'});
  T('dat', 'Direct antiglobulin test', 'Tests', {d: 'Looks for antibody or complement on the red cells.', t: 60,
    note: 'Positive means immune haemolysis: warm IgG, or complement alone suggesting cold agglutinin. Negative sends you to the shape, the enzymes, the valves and the microangiopathies.'});
  T('g6pd_test', 'G6PD level', 'Tests', {d: 'Enzyme activity in the red cells.', t: 240,
    note: 'Measured during an attack it can be falsely normal, because the surviving cells are the youngest and richest in enzyme. Repeat it three months later.'});
  T('hb_electro', 'Haemoglobin studies', 'Tests', {d: 'Electrophoresis or HPLC for abnormal haemoglobins.', t: 1440,
    note: 'Raised HbA2 confirms beta thalassaemia trait. Do it before labelling someone iron deficient for life, and check iron at the same time: iron deficiency lowers HbA2 and can mask the trait.'});
  T('osmo_urine', 'Paired serum and urine osmolality', 'Tests', {d: 'With a urine sodium, taken before any fluid is given.', t: 60,
    note: 'The single most useful set in hyponatraemia. Concentrated urine with a urine sodium over 30 in a euvolaemic patient is SIADH; under 20 means the kidney is holding on to salt, so the patient is dry or underfilled.'});
  T('mix_study', 'Mixing study', 'Tests', {d: 'Patient plasma mixed with normal plasma, then the clotting time repeated.', t: 120,
    note: 'Corrects: a missing factor. Does not correct: an inhibitor, such as a lupus anticoagulant or an acquired factor VIII antibody. It is the next test after an unexplained long APTT.'});
  T('urine_lytes', 'Urine electrolytes and osmolality', 'Tests', {d: 'Sodium, potassium, chloride and osmolality on a urine sample.', t: 60,
    note: 'Urine chloride separates saline-responsive alkalosis (vomiting, diuretics worn off: under 20) from the rest. The urine anion gap separates renal from gut causes of a normal gap acidosis.'});
  T('tte_valve', 'Echocardiogram for the valve', 'Tests', {d: 'Looking for a leaking or obstructed prosthetic valve.', t: 240,
    note: 'Mechanical haemolysis with schistocytes and a very high LDH, in someone with a prosthetic valve, is a valve problem until the echo says otherwise.'});
  T('ct_abdo', 'CT of the abdomen', 'Tests', {d: 'Cross-sectional imaging for a source of bleeding or infection.', t: 120,
    note: 'A falling haemoglobin after a procedure, with pain in the flank or groin, is a retroperitoneal bleed until imaged, and it hides until litres are lost.'});
})();
