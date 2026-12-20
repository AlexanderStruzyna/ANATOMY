// Deep anatomy and physiology for the kidney and urinary simulator: extra topics merged into window.ORGAN_PARTS (read by organparts.js).
// Part: [name, what and where, what it does, clinical, image search, numbers]. kind:'phys' topics list under "Physiology: how it works".
(() => {
const D = window.ORGAN_PARTS = window.ORGAN_PARTS || {};
const add = (k, o) => { if (D[k]) D[k].groups.push(...o.groups); else D[k] = o; };
const p = (n, w, d, c, v) => [n, w, d, c, '', v || ''];

add('Kidney position and relations', {aka: ['Retroperitoneum', 'Renal relations', 'Renal angle'],
 sum: 'The kidneys sit high in the back of the abdomen behind the peritoneum, tucked under the ribs, which shapes how they are injured, biopsied and drained.',
 groups: [
 ['Position', [
  p('Vertebral level', 'T12 to L3; the right kidney sits about 1 to 2 cm lower than the left because of the liver.', 'Kidneys move 2 to 3 cm with breathing.', 'Biopsy and nephrostomy use the lower pole below the 12th rib to avoid pleura; breath hold fixes the target.', 'Each kidney about 10 to 12 cm long, 120 to 170 g'),
  p('Posterior relations', 'Diaphragm, 12th rib, psoas, quadratus lumborum, transversus abdominis; subcostal, iliohypogastric and ilioinguinal nerves.', 'Back wall of the renal bed.', 'Pyelonephritis and stones cause costovertebral angle tenderness; psoas abscess can spread from the kidney.'),
  p('Anterior relations', 'Right: liver, duodenum (D2), hepatic flexure. Left: stomach, spleen, pancreatic tail, splenic flexure, jejunum.', 'Neighbouring organs.', 'Lower rib fractures on the left can injure spleen and kidney together.'),
  p('Renal fascia compartments', 'Anterior and posterior pararenal spaces and the perirenal space inside Gerota fascia.', 'Contain bleeding, urine and infection.', 'Perirenal haematoma is partly self-tamponading; emphysematous pyelonephritis gas spreads in these spaces.'),
  p('Renal vein relations', 'Long left renal vein crosses in front of the aorta under the SMA; receives left gonadal and adrenal veins.', 'Drains the left kidney.', 'Nutcracker syndrome: compression between aorta and SMA causes haematuria and left varicocele. A new left varicocele can signal a renal tumour invading the vein.'),
 ]],
 ]});

// ---------------- physiology ----------------
add('Body fluids and compartments', {kind: 'phys', aka: ['Total body water', 'Fluid compartments', 'Osmolality', 'Tonicity'],
 sum: 'Water is about 60 percent of body weight, split two thirds inside cells and one third outside. Sodium sets where it goes.',
 groups: [
 ['Compartments', [
  p('Total body water', 'About 60 percent of weight in adult men, 50 percent in women and older adults, 75 to 80 percent in neonates.', 'Volume in which solutes are dissolved.', 'Used for free water deficit: deficit = TBW x (Na/140 minus 1). Fat holds little water, so obese patients have lower percentage.', 'About 42 L in a 70 kg man'),
  p('Intracellular fluid', 'Two thirds of TBW; potassium is the main cation.', 'Cell volume and metabolism.', 'Shifts when extracellular osmolality changes: brain cells swell in hyponatraemia and shrink in hypernatraemia.', 'About 28 L; K about 140 to 150 mmol/L'),
  p('Extracellular fluid', 'One third of TBW: interstitial (three quarters) and plasma (one quarter); sodium is the main cation.', 'Circulating volume and tissue fluid.', 'Only about 25 percent of infused 0.9 percent saline stays in plasma once it equilibrates; 5 percent dextrose spreads through all compartments (less than 10 percent stays in plasma).', 'ECF about 14 L; plasma about 3.5 L'),
  p('Plasma osmolality', 'Calculated: 2 x Na + glucose + urea (mmol/L).', 'Sets water movement between compartments.', 'Osmolar gap (measured minus calculated) over about 10 suggests toxic alcohols (methanol, ethylene glycol), mannitol or ethanol.', '275 to 295 mOsm/kg'),
  p('Tonicity (effective osmolality)', 'Osmoles that cannot cross cell membranes freely (sodium, glucose without insulin, mannitol). Urea crosses, so it adds osmolality but not tonicity.', 'Decides whether cells swell or shrink.', 'High glucose pulls water out of cells and lowers measured sodium: corrected Na rises about 1.6 to 2.4 mmol/L per 5.6 mmol/L (100 mg/dL) of glucose above normal.'),
 ]],
 ]});

add('Glomerular filtration', {kind: 'phys', aka: ['GFR', 'Glomerular filtration rate', 'Creatinine clearance', 'Tubuloglomerular feedback', 'eGFR'],
 sum: 'About 180 litres of plasma are filtered each day and over 99 percent is taken back. GFR is the single best measure of kidney function.',
 groups: [
 ['Filtration forces', [
  p('Renal blood flow', 'About 20 to 25 percent of cardiac output, mostly to the cortex; the medulla gets little and runs near hypoxia.', 'Delivers plasma for filtration.', 'Medullary thick ascending limb is the first part injured by low flow or contrast.', 'RBF about 1.1 L/min; renal plasma flow about 600 mL/min'),
  p('Glomerular Starling forces', 'Glomerular capillary hydrostatic pressure pushes out; Bowman space pressure and plasma oncotic pressure push back.', 'Net filtration pressure drives GFR.', 'Obstruction raises Bowman pressure and stops filtration (post-renal AKI). Afferent constriction (NSAIDs block prostaglandin dilation) and efferent dilation (ACE inhibitors, ARBs) both lower glomerular pressure.', 'Glomerular capillary pressure about 55 to 60 mmHg; net about 10 mmHg'),
  p('Filtration fraction', 'GFR divided by renal plasma flow.', 'About a fifth of plasma is filtered; the rest leaves via the efferent arteriole concentrated, which drives proximal reabsorption.', 'Angiotensin II raises filtration fraction by constricting the efferent arteriole, holding GFR up when perfusion falls.', 'About 20 percent'),
  p('Autoregulation and tubuloglomerular feedback', 'Myogenic response of the afferent arteriole plus macula densa sensing NaCl; adenosine constricts the afferent when delivery is high.', 'Keeps GFR steady over MAP about 80 to 180 mmHg.', 'SGLT2 inhibitors increase NaCl at the macula densa, restoring feedback and lowering glomerular pressure: early small GFR dip then long-term kidney protection.'),
 ]],
 ['Measuring it', [
  p('Creatinine', 'Made at a steady rate from muscle creatine, filtered and slightly secreted.', 'Serum level rises as GFR falls, but late and non-linearly.', 'KDIGO AKI: rise of 26.5 micromol/L (0.3 mg/dL) in 48 hours, or 1.5 times baseline in 7 days, or urine under 0.5 mL/kg/h for 6 hours. Low in low muscle mass; trimethoprim and cimetidine block secretion.', 'Roughly 60 to 110 micromol/L (0.7 to 1.2 mg/dL)'),
  p('eGFR and clearance', 'eGFR equations (CKD-EPI 2021) use creatinine with or without cystatin C; clearance = urine concentration x urine flow / plasma concentration.', 'Estimates GFR for staging and drug doses.', 'eGFR is invalid in unstable AKI. Augmented renal clearance (over 130 mL/min) in young trauma and sepsis patients underdoses antibiotics.', 'Normal GFR about 90 to 120 mL/min/1.73 m2'),
  p('Urea (BUN)', 'Liver product of protein breakdown; filtered and partly reabsorbed (more when flow is low).', 'Waste nitrogen excretion.', 'High urea to creatinine ratio in dehydration, GI bleeding, steroids and high protein feeding.', 'Urea 2.5 to 7.8 mmol/L'),
 ]],
 ]});

add('Tubular transport segment by segment', {kind: 'phys', aka: ['Tubular reabsorption', 'Transporters', 'Diuretics', 'SGLT2', 'NKCC2', 'ENaC'],
 sum: 'Each nephron segment uses specific transporters, and almost every diuretic blocks one of them.',
 groups: [
 ['Segments', [
  p('Proximal tubule transport', 'NHE3 (Na/H exchange), SGLT2 and SGLT1 (sodium-glucose), amino acid and phosphate carriers, carbonic anhydrase; leaky tight junctions and aquaporin-1.', 'Reabsorbs about 65 percent of filtered sodium and water, all glucose and amino acids, 80 to 90 percent of bicarbonate; secretes organic acids and drugs.', 'Acetazolamide blocks carbonic anhydrase (bicarbonate loss, used for metabolic alkalosis). SGLT2 inhibitors cause glycosuria and euglycaemic DKA risk. Fanconi syndrome: glycosuria, phosphaturia, type 2 RTA.', 'Glucose threshold about 10 mmol/L (180 mg/dL)'),
  p('Thin descending limb', 'Water-permeable (aquaporin-1), little solute transport.', 'Water leaves into the hypertonic medulla.', 'Part of the countercurrent multiplier.'),
  p('Thick ascending limb transport', 'NKCC2 (Na-K-2Cl) on the lumen, ROMK potassium recycling, water-impermeable; makes a lumen-positive voltage that drives calcium and magnesium between cells.', 'Reabsorbs about 25 percent of sodium and dilutes the urine; builds the medullary gradient.', 'Furosemide and bumetanide block NKCC2: big natriuresis, lose K, Mg, Ca; can be ototoxic at high doses. Bartter syndrome mimics them.'),
  p('Distal convoluted tubule transport', 'NCC (Na-Cl cotransporter); TRPV5 calcium channels under PTH control.', 'Reabsorbs about 5 percent of sodium; fine-tunes calcium.', 'Thiazides block NCC: hyponatraemia (they impair dilution), hypokalaemia, hypercalcaemia (less calcium in urine, used for stones). Gitelman syndrome mimics them.'),
  p('Collecting duct principal cells', 'ENaC sodium channels and ROMK potassium channels (aldosterone-driven); aquaporin-2 inserted by ADH.', 'Final sodium, potassium and water balance.', 'Amiloride and triamterene block ENaC; spironolactone and eplerenone block aldosterone: both raise potassium. Lithium enters via ENaC and causes nephrogenic DI.'),
  p('Collecting duct intercalated cells', 'Type A secrete H+ (H-ATPase, H/K-ATPase); type B secrete bicarbonate (pendrin).', 'Final acid-base fine-tuning.', 'Type 1 (distal) RTA: cannot acidify urine below pH 5.5, low potassium, stones.'),
 ]],
 ]});

add('Water balance and urine concentration', {kind: 'phys', aka: ['Countercurrent', 'ADH', 'Concentrating urine', 'Free water', 'Hyponatraemia', 'Hypernatraemia'],
 sum: 'The kidney can make urine from about 50 to 1200 mOsm/kg. This range is how it keeps sodium concentration stable despite huge swings in drinking.',
 groups: [
 ['Mechanisms', [
  p('Countercurrent multiplier', 'Thick ascending limb pumps salt out without water; descending limb loses water; repeated along the loop.', 'Builds a medullary osmotic gradient.', 'Loop diuretics wash out the gradient, so urine cannot be concentrated or maximally diluted.', 'Cortex about 300, inner medulla up to about 1200 mOsm/kg'),
  p('Urea recycling', 'Urea moves out of the inner medullary collecting duct (UT-A1, ADH-stimulated) into the interstitium and back into the loop.', 'Provides about half of the inner medullary osmolality.', 'Low-protein diet ("tea and toast") lowers urea and the ability to excrete water: hyponatraemia with high water intake.'),
  p('Vasa recta exchange', 'Hairpin capillaries that run beside the loops.', 'Remove reabsorbed water without washing out the gradient.', 'High medullary flow (osmotic diuresis) reduces concentrating ability.'),
  p('ADH (vasopressin) release', 'Osmoreceptors in the OVLT trigger ADH at plasma osmolality above about 280 to 285; low volume (over about 10 percent loss), pain, nausea, drugs and lung or brain disease also release it.', 'Inserts aquaporin-2 water channels into collecting duct cells.', 'SIADH, nephrogenic DI (lithium, high calcium, low potassium), central DI. Urine osmolality tells you whether ADH is acting.', 'Urine osmolality 50 to 1200 mOsm/kg'),
  p('Thirst', 'Hypothalamic osmoreceptors and angiotensin II at the subfornical organ.', 'Main defence against hypernatraemia.', 'Hypernatraemia almost always means no access to water or impaired thirst: intubated, sedated, older, confused patients.'),
 ]],
 ['Sodium disorders in practice', [
  p('Hyponatraemia approach', 'Check serum osmolality, then urine osmolality, then urine sodium with volume status.', 'Separates pseudo, hyperglycaemic, water excess, SIADH, diuretics, adrenal or thyroid causes and low solute intake.', 'Severe symptoms: 3 percent saline 100 to 150 mL bolus, repeat to raise Na 4 to 6 mmol/L. Limit correction to 8 to 10 mmol/L in 24 hours (8 in high-risk patients) to avoid osmotic demyelination.', 'Na 135 to 145 mmol/L'),
  p('Hypernatraemia approach', 'Free water loss (DI, insensible), hypotonic fluid loss (diarrhoea, osmotic diuresis) or sodium gain (hypertonic saline, bicarbonate).', 'Brain cells shrink, then adapt within 1 to 2 days.', 'Replace the free water deficit plus ongoing losses; correct chronic hypernatraemia no faster than about 10 to 12 mmol/L per day to avoid cerebral oedema.'),
 ]],
 ]});

add('Potassium, calcium, phosphate and magnesium', {kind: 'phys', aka: ['Potassium', 'Hyperkalaemia', 'Hypokalaemia', 'Calcium', 'Magnesium', 'Phosphate'],
 sum: 'Potassium decides how excitable heart and muscle cells are. Calcium, phosphate and magnesium are linked to each other and to bone.',
 groups: [
 ['Potassium', [
  p('Internal potassium balance', '98 percent of body potassium is inside cells, kept there by the Na/K ATPase.', 'Insulin, beta-2 agonists and alkalosis shift potassium into cells; acidosis (mineral), cell breakdown and hyperosmolality shift it out.', 'Hyperkalaemia emergency: calcium (membrane stabiliser, works in minutes), insulin with glucose and salbutamol (shift), then remove (dialysis, binders, diuretics).', 'K 3.5 to 5.0 mmol/L; total body about 3500 mmol'),
  p('Renal potassium secretion', 'Principal cells secrete K through ROMK and BK channels, driven by aldosterone, sodium delivery and urine flow.', 'Excretes most daily potassium intake.', 'Hypokalaemia with loop or thiazide diuretics, vomiting (via aldosterone), hyperaldosteronism. Always correct magnesium too, or potassium keeps leaking.'),
  p('ECG changes of potassium', 'Potassium sets resting membrane potential.', 'High K: peaked T, flat P, long PR, wide QRS, sine wave, VF or asystole. Low K: flat T, U waves, ST depression, long QU, ectopy, torsades.', 'ECG changes are an emergency regardless of the exact number.'),
 ]],
 ['Calcium, phosphate and magnesium', [
  p('Calcium forms', 'About 45 percent free (ionised, active), 40 percent albumin-bound, 15 percent complexed.', 'Muscle contraction, clotting (factor IV), nerve excitability, hormone release.', 'Measure ionised calcium in the ICU. Citrate in transfused blood binds calcium: hypocalcaemia in massive transfusion worsens bleeding and hypotension.', 'Total 2.2 to 2.6 mmol/L; ionised 1.1 to 1.3 mmol/L'),
  p('PTH and vitamin D control', 'Low calcium releases PTH: bone resorption, distal tubule calcium reabsorption, phosphate wasting and 1-alpha-hydroxylation of vitamin D in the proximal tubule.', 'Raises calcium.', 'CKD: low calcitriol and high phosphate drive secondary hyperparathyroidism. Hypercalcaemia of malignancy is PTHrP-driven: fluids, bisphosphonate or denosumab, calcitonin.'),
  p('Phosphate', 'About 85 percent in bone; reabsorbed in the proximal tubule (NaPi-2a), excreted under PTH and FGF23.', 'ATP, 2,3-DPG, cell membranes, buffer.', 'Refeeding syndrome: phosphate falls when feeding restarts after starvation: weakness, respiratory failure, arrhythmia. Feed slowly and replace.', '0.8 to 1.5 mmol/L'),
  p('Magnesium', 'Reabsorbed mainly in the thick ascending limb (about 60 percent) and DCT.', 'Cofactor for ATP; stabilises membranes; needed to hold potassium.', 'Low with diuretics, PPIs, alcohol, diarrhoea. IV magnesium 2 g for torsades, asthma, eclampsia. High in renal failure: loss of reflexes, then respiratory depression.', '0.7 to 1.0 mmol/L'),
 ]],
 ]});

add('Acid-base physiology', {kind: 'phys', aka: ['Acid-base', 'Bicarbonate', 'Anion gap', 'Metabolic acidosis', 'Respiratory acidosis', 'Blood gas'],
 sum: 'The lungs remove about 15,000 mmol of acid a day as CO2; the kidneys remove about 1 mmol/kg/day of fixed acid and regenerate bicarbonate.',
 groups: [
 ['Buffers and renal handling', [
  p('Bicarbonate buffer system', 'CO2 + H2O to H2CO3 to H+ + HCO3-, catalysed by carbonic anhydrase.', 'Main extracellular buffer, open at both ends (lungs and kidneys).', 'Henderson-Hasselbalch: pH = 6.1 + log(HCO3 / (0.03 x PaCO2)).', 'pH 7.35 to 7.45; PaCO2 35 to 45 mmHg; HCO3 22 to 26 mmol/L'),
  p('Renal bicarbonate reabsorption and generation', 'Proximal tubule reclaims filtered bicarbonate; distal nephron secretes H+ buffered by phosphate (titratable acid) and ammonia (ammonium).', 'Each H+ excreted adds one new bicarbonate to blood.', 'Ammoniagenesis rises over days in chronic acidosis. The urine anion gap (Na + K minus Cl) is negative when ammonium excretion is high (diarrhoea), positive in distal RTA.'),
 ]],
 ['Reading a gas', [
  p('Anion gap', 'Na minus (Cl + HCO3).', 'Detects unmeasured acids.', 'High gap: lactate, ketones, renal failure, toxic alcohols, salicylate, pyroglutamic acid (paracetamol, malnourished). Correct for albumin: add about 2.5 per 10 g/L fall in albumin below 40.', 'About 8 to 12 mmol/L (without K)'),
  p('Normal anion gap (hyperchloraemic) acidosis', 'Bicarbonate lost (diarrhoea, fistula, RTA, acetazolamide) or chloride added (large saline volumes).', 'Chloride replaces bicarbonate.', 'Balanced crystalloids cause less hyperchloraemia than 0.9 percent saline.'),
  p('Expected compensation', 'Metabolic acidosis: expected PaCO2 = 1.5 x HCO3 + 8 (plus or minus 2) (Winter). Metabolic alkalosis: PaCO2 rises about 0.7 per 1 rise in HCO3. Respiratory: HCO3 rises 1 (acute) or 3.5 to 4 (chronic) per 10 rise in PaCO2.', 'Tells you if a second disorder is present.', 'Measured PaCO2 higher than expected means a respiratory acidosis too, a sign of tiring in DKA or sepsis.'),
  p('Delta ratio', '(Anion gap minus 12) / (24 minus HCO3).', 'Detects a hidden metabolic alkalosis or normal-gap acidosis with a high-gap acidosis.', 'Under 1: added normal-gap acidosis. Over 2: added metabolic alkalosis (vomiting, diuretics).'),
  p('Metabolic alkalosis', 'Generated by H+ loss (vomiting, NG suction) or bicarbonate gain; maintained by low volume, low chloride, low potassium or high aldosterone.', 'Kidneys cannot excrete the excess bicarbonate while maintenance factors persist.', 'Chloride-responsive (urine Cl under 20): give saline and potassium. Chloride-resistant: mineralocorticoid excess. Acetazolamide can help in ventilated patients with volume overload.'),
 ]],
 ]});
})();
