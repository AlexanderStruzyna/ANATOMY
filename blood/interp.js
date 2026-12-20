// Reads a set of labs the way a careful clinician would and explains each step: acid-base (stepwise), electrolytes,
// kidney, liver, red cells, white cells, platelets, clotting, and lab artefacts to rule out first.
// BL.read(L, ctx) -> [{sev: 3 critical | 2 abnormal | 1 note | 0 ok, sys, t: title, d: detail, steps: [..]}]
(function () {
  const B = window.BL;
  const r0 = x => Math.round(x), r1 = x => Math.round(x * 10) / 10;
  function read(L, ctx) {
    ctx = ctx || {};
    const out = [], add = (sev, sys, t, d, steps) => out.push({sev, sys, t, d, steps});
    const ag = L.na - L.cl - L.hco3, agc = ag + 2.5 * (4 - L.alb);
    const age = ctx.age || 50;

    // ---------- artefacts first ----------
    if (ctx.hemolyzed) add(2, 'Artefact', 'Haemolysed sample', 'The tube was haemolysed: potassium, LDH, AST and phosphate are released from broken red cells in the tube. Redraw (free-flowing, no fist clenching, avoid small needles and tourniquet over 1 min) before treating a high potassium in a well patient with a normal ECG.');
    if (L.k > 5.5 && (L.plt > 1000 || L.wbc > 100)) add(2, 'Artefact', 'Possible pseudohyperkalaemia', `Very high ${L.plt > 1000 ? 'platelets' : 'white cells'} release potassium when the blood clots in the tube. Check a heparinised (blood gas or plasma) potassium before treating.`);
    if (L.glu > 600 && L.k < 3.5 && L.ca < 7.5 && L.na < 134) add(2, 'Artefact', 'Pattern of IV fluid contamination', 'Very high glucose with low everything else fits a sample drawn above a running dextrose infusion. Redraw from the other arm or after stopping the infusion.');
    if (ctx.lipemic) add(1, 'Artefact', 'Lipaemic sample', 'Milky serum from very high triglycerides: indirect sodium methods read falsely low (pseudohyponatraemia) and some colour tests fail. Ask for a direct (blood gas) sodium.');
    if (L.plt < 100 && ctx.clump) add(1, 'Artefact', 'Platelet clumps reported', 'EDTA can make platelets clump and be counted as low (pseudothrombocytopenia). Repeat in a citrate tube before acting.');

    // ---------- acid-base ----------
    const ph = L.ph, pc = L.pco2, hc = L.hco3, steps = [];
    let prim = '';
    if (ph < 7.35) prim = hc < 22 && pc <= 45 ? 'met-acid' : pc > 45 && hc >= 22 ? 'resp-acid' : hc < 22 && pc > 45 ? 'mixed-acid' : 'met-acid';
    else if (ph > 7.45) prim = hc > 26 && pc >= 35 ? 'met-alk' : pc < 35 && hc <= 26 ? 'resp-alk' : pc < 35 && hc > 26 ? 'mixed-alk' : 'met-alk';
    else if (hc < 22 && pc < 35) prim = 'normal-ph-mixed-low'; else if (hc > 26 && pc > 45) prim = 'normal-ph-mixed-high';
    steps.push(`1. pH ${ph.toFixed(2)}: ${ph < 7.35 ? 'acidaemia' : ph > 7.45 ? 'alkalaemia' : 'normal range'}.`);
    if (prim === 'met-acid' || prim === 'mixed-acid' || (prim === 'normal-ph-mixed-low' && agc > 14)) {
      const w = 1.5 * hc + 8;
      steps.push(`2. HCO3 ${r0(hc)} is low: metabolic acidosis.`);
      steps.push(`3. Expected PaCO2 (Winters) = 1.5 \u00d7 ${r0(hc)} + 8 = ${r0(w)} \u00b1 2. Actual ${r0(pc)}: ${pc > w + 2 ? 'HIGHER, so a respiratory acidosis is also present (tiring, sedated, or cannot blow off CO2).' : pc < w - 2 ? 'LOWER, so a respiratory alkalosis is also present (sepsis, salicylate, liver failure, pain).' : 'appropriate respiratory compensation.'}`);
      steps.push(`4. Anion gap = ${r0(L.na)} \u2212 (${r0(L.cl)} + ${r0(hc)}) = ${r0(ag)}${L.alb < 3.8 ? `; corrected for albumin ${r1(L.alb)} = ${r0(agc)}` : ''}: ${agc > 14 ? 'HIGH anion gap.' : 'normal anion gap.'}`);
      if (agc > 14) {
        const dr = (agc - 12) / (24 - hc);
        steps.push(`5. Delta ratio = (${r0(agc)} \u2212 12) / (24 \u2212 ${r0(hc)}) = ${r1(dr)}: ${dr < 0.4 ? 'mostly a normal gap acidosis.' : dr < 0.8 ? 'a high gap AND a normal gap acidosis together (for example DKA being treated with saline, or diarrhoea plus kidney failure).' : dr <= 2 ? 'a pure high gap acidosis.' : 'a high gap acidosis PLUS a metabolic alkalosis (vomiting, diuretics, NG suction) or a chronic high bicarbonate.'}`);
        const og = L.osm - (2 * L.na + L.glu / 18 + L.bun / 2.8);
        if (ctx.osm || L.osm !== 288) steps.push(`6. Osmolar gap = ${r0(L.osm)} \u2212 ${r0(2 * L.na + L.glu / 18 + L.bun / 2.8)} = ${r0(og)}: ${og > 10 ? 'HIGH. Think methanol or ethylene glycol (or isopropanol, propylene glycol); send levels and give fomepizole.' : 'not raised.'}`);
        const cause = [];
        if (L.lac > 4) cause.push(`lactate ${r1(L.lac)}`); else if (L.lac > 2) cause.push(`lactate ${r1(L.lac)} (part)`);
        if (L.bhb > 3 || (L.bhb > 1.5 && hc < 18)) cause.push(`ketones (\u03b2-OHB ${r1(L.bhb)})${L.glu < 250 ? ', with glucose under 250: euglycaemic DKA (SGLT2 inhibitor), alcoholic or starvation ketoacidosis' : ''}`);
        if (L.bun > 60 || L.cr > 4) cause.push('uraemia');
        steps.push(`Causes to look for (GOLDMARK: glycols, oxoproline, L- and D-lactate, methanol, aspirin, renal failure, ketones): ${cause.length ? 'here: ' + cause.join('; ') + '.' : 'none of lactate, ketones, uraemia or salicylate explains it on these labs: check osmolar gap, toxic alcohols, D-lactate, 5-oxoproline (chronic acetaminophen).'}`);
      } else {
        steps.push('5. Normal anion gap (hyperchloraemic) acidosis: diarrhoea, large-volume saline, renal tubular acidosis, ureteric diversion, carbonic anhydrase inhibitors, early kidney disease.');
        if (L.una != null && L.uk != null && L.ucl != null) { const u = L.una + L.uk - L.ucl; steps.push(`6. Urine anion gap = ${r0(L.una)} + ${r0(L.uk)} \u2212 ${r0(L.ucl)} = ${r0(u)}: ${u < 0 ? 'negative, the kidney is excreting acid as ammonium: GI loss (diarrhoea) or saline.' : 'positive, the kidney cannot excrete acid: renal tubular acidosis.'}`); }
      }
      add(ph < 7.2 || hc < 10 ? 3 : 2, 'Acid-base', `${agc > 14 ? 'High' : 'Normal'} anion gap metabolic acidosis${pc > w + 2 ? ' with respiratory acidosis' : pc < w - 2 ? ' with respiratory alkalosis' : ''}`, `pH ${ph.toFixed(2)}, HCO3 ${r0(hc)}, PaCO2 ${r0(pc)}, anion gap ${r0(agc)}.`, steps);
    } else if (prim === 'resp-acid') {
      const dc = pc - 40, acute = 24 + dc / 10, chronic = 24 + 3.5 * dc / 10;
      steps.push(`2. PaCO2 ${r0(pc)} is high: respiratory acidosis.`);
      steps.push(`3. Expected HCO3: acute ${r0(acute)} (+1 per 10), chronic ${r0(chronic)} (+3.5 per 10). Actual ${r0(hc)}: ${hc < acute - 2 ? 'LOWER than even acute: a metabolic acidosis too.' : hc <= acute + 2 ? 'acute (hours): hypoventilation from sedation, fatigue, neuromuscular failure, severe asthma.' : hc <= chronic + 2 ? 'chronic (days): COPD, obesity hypoventilation, or acute-on-chronic if pH is low.' : 'HIGHER than chronic: a metabolic alkalosis too (diuretics, steroids).'}`);
      steps.push(`4. A-a gradient on FiO2 ${L.fio2}: ${r0(L.fio2 * 713 - pc / 0.8 - L.po2)} mmHg (expected about ${r0(age / 4 + 4)} on room air). ${L.fio2 * 713 - pc / 0.8 - L.po2 < age / 4 + 10 ? 'Normal: pure hypoventilation (drugs, brain, nerves, muscles, chest wall).' : 'Raised: lung disease as well.'}`);
      add(ph < 7.25 ? 3 : 2, 'Acid-base', 'Respiratory acidosis', `pH ${ph.toFixed(2)}, PaCO2 ${r0(pc)}, HCO3 ${r0(hc)}.`, steps);
    } else if (prim === 'met-alk') {
      const exp = 0.7 * hc + 21;
      steps.push(`2. HCO3 ${r0(hc)} is high: metabolic alkalosis.`);
      steps.push(`3. Expected PaCO2 = 0.7 \u00d7 HCO3 + 21 = ${r0(exp)} \u00b1 2 (rarely over 55). Actual ${r0(pc)}: ${pc > exp + 2 ? 'higher: a respiratory acidosis too.' : pc < exp - 2 ? 'lower: a respiratory alkalosis too.' : 'appropriate.'}`);
      steps.push(L.ucl != null ? `4. Urine chloride ${r0(L.ucl)}: ${L.ucl < 20 ? 'under 20, chloride responsive (vomiting, NG suction, previous diuretics): give saline and KCl.' : 'over 20, chloride resistant (current diuretics, hyperaldosteronism, Cushing\u2019s, severe low K): check BP and aldosterone.'}` : '4. Send urine chloride: under 20 = saline responsive (vomiting, NG, past diuretics), over 20 = current diuretics or mineralocorticoid excess.');
      add(ph > 7.55 ? 3 : 2, 'Acid-base', 'Metabolic alkalosis', `pH ${ph.toFixed(2)}, HCO3 ${r0(hc)}, PaCO2 ${r0(pc)}.`, steps);
    } else if (prim === 'resp-alk') {
      const dc = 40 - pc, acute = 24 - 2 * dc / 10, chronic = 24 - 4.5 * dc / 10;
      steps.push(`2. PaCO2 ${r0(pc)} is low: respiratory alkalosis.`);
      steps.push(`3. Expected HCO3: acute ${r0(acute)} (\u22122 per 10), chronic ${r0(chronic)} (\u22124 to \u22125 per 10). Actual ${r0(hc)}: ${hc < chronic - 2 ? 'LOWER: a metabolic acidosis too (salicylate, sepsis with lactate).' : hc <= acute + 2 ? 'fits.' : 'higher: a metabolic alkalosis too.'}`);
      steps.push('Causes: pain, anxiety, hypoxaemia, PE, sepsis (early), liver failure, pregnancy, salicylate, CNS injury, over-ventilation on the ventilator.');
      add(ph > 7.55 ? 3 : 2, 'Acid-base', 'Respiratory alkalosis', `pH ${ph.toFixed(2)}, PaCO2 ${r0(pc)}, HCO3 ${r0(hc)}.`, steps);
    } else if (prim === 'mixed-alk') {
      add(3, 'Acid-base', 'Mixed metabolic and respiratory alkalosis', `pH ${ph.toFixed(2)}: both HCO3 (${r0(hc)}) high and PaCO2 (${r0(pc)}) low. Dangerous alkalaemia: think vomiting plus liver failure or pregnancy, or over-ventilation of a COPD patient.`, steps);
    } else if (prim === 'normal-ph-mixed-low' || prim === 'normal-ph-mixed-high') {
      add(2, 'Acid-base', 'Normal pH but abnormal HCO3 and PaCO2', `A normal pH does not mean normal acid-base. HCO3 ${r0(hc)} and PaCO2 ${r0(pc)} are both ${hc < 22 ? 'low: chronic respiratory alkalosis with compensation, or metabolic acidosis plus respiratory alkalosis (salicylate, sepsis).' : 'high: chronic respiratory acidosis with compensation (COPD) or metabolic alkalosis plus respiratory acidosis.'}`, steps);
    } else if (agc > 16) {
      add(2, 'Acid-base', 'High anion gap with normal pH', `Anion gap ${r0(agc)} with normal pH and HCO3 ${r0(hc)}: a hidden gap acidosis balanced by a metabolic alkalosis (for example DKA with vomiting).`, steps);
    }
    if (L.lac > 2 && !(prim === 'met-acid' && agc > 14)) add(L.lac >= 4 ? 3 : 2, 'Acid-base', `Lactate ${r1(L.lac)} mmol/L`, L.lac >= 4 ? 'Over 4: high-risk (septic shock definition uses over 2 with pressors). Find and fix the cause: low flow, sepsis, bowel ischaemia, seizures, drugs, liver failure. Recheck in 2\u20134 h.' : 'Mildly raised: recheck after resuscitation; consider drugs (salbutamol, epinephrine, metformin) and seizures.');

    // oxygenation
    if (L.po2 < 60 || (L.fio2 > 0.21 && L.po2 / L.fio2 < 300)) {
      const pf = L.po2 / L.fio2, aa = L.fio2 * 713 - L.pco2 / 0.8 - L.po2;
      add(pf < 100 || L.po2 < 55 ? 3 : 2, 'Oxygenation', `Hypoxaemia: PaO2 ${r0(L.po2)} on FiO2 ${L.fio2}`, `P/F ratio ${r0(pf)} (${pf < 100 ? 'severe' : pf < 200 ? 'moderate' : pf < 300 ? 'mild' : 'normal'} range; ARDS also needs bilateral opacities within a week of an insult, not explained by heart failure, on PEEP 5 or more). A-a gradient ${r0(aa)} mmHg: ${aa > age / 4 + 10 ? 'raised, lung problem (V/Q mismatch, shunt).' : 'normal, hypoventilation.'}`);
    }
    if (L.cohb > 10) add(3, 'Oxygenation', `Carbon monoxide ${r1(L.cohb)}%`, 'Pulse oximetry reads falsely normal. 100% oxygen through a non-rebreather (half-life about 90 min, 300 min on air); hyperbaric oxygen for loss of consciousness, neurological signs, pregnancy or very high levels. Check for cyanide in house fires (high lactate).');
    if (L.methb > 10) add(3, 'Oxygenation', `Methaemoglobin ${r1(L.methb)}%`, 'Chocolate-brown blood, SpO2 near 85% despite oxygen, PaO2 normal (saturation gap). Methylene blue 1\u20132 mg/kg if symptomatic or over 20\u201330% (not in G6PD deficiency: use ascorbic acid, exchange transfusion). Stop the culprit (dapsone, benzocaine, nitrates).');

    // ---------- sodium, osmolality ----------
    if (L.na < 135) {
      const nac = L.glu > 150 ? L.na + 1.6 * (L.glu - 100) / 100 : L.na;
      const st = [];
      if (L.glu > 150) st.push(`Corrected for glucose ${r0(L.glu)}: ${r0(nac)} mEq/L. ${nac >= 135 ? 'So this is translocational (water pulled out of cells by glucose), not true hyponatraemia.' : 'Still low.'}`);
      st.push(`Serum osmolality ${r0(L.osm)}: ${L.osm < 275 ? 'hypotonic (true) hyponatraemia.' : L.osm > 295 ? 'hypertonic: glucose, mannitol.' : 'normal: pseudohyponatraemia (lipids, paraprotein) or post-TURP glycine.'}`);
      if (L.uosm != null && L.osm < 275) st.push(`Urine osmolality ${r0(L.uosm)}: ${L.uosm < 100 ? 'under 100, ADH switched off appropriately: primary polydipsia, beer potomania, tea and toast.' : 'over 100, ADH is acting.'}`);
      if (L.una != null && L.osm < 275 && L.uosm >= 100) st.push(`Urine sodium ${r0(L.una)}: ${L.una < 30 ? 'under 30, low effective volume: hypovolaemia, heart failure, cirrhosis.' : 'over 30, euvolaemic SIADH, diuretics, adrenal insufficiency or hypothyroidism (or salt wasting).'}`);
      st.push(L.na < 125 ? 'Treat symptoms first: severe symptoms (seizure, coma, vomiting) = 100\u2013150 mL 3% saline over 10 min, up to 3 times, to raise 4\u20136. Then limit correction to 8 mEq/L per 24 h (6 if alcohol use, malnutrition, low potassium or liver disease).' : 'Mild: treat the cause, fluid restrict if SIADH.');
      add(nac < 120 ? 3 : nac < 130 ? 2 : nac < 135 ? 1 : 1, 'Electrolytes', `Hyponatraemia ${r0(L.na)}${L.glu > 150 ? ` (corrected ${r0(nac)})` : ''}`, nac < 125 ? 'Severe: risk of cerebral oedema and seizures; risk of osmotic demyelination if corrected too fast.' : '', st);
    } else if (L.na > 145) {
      add(L.na > 160 ? 3 : 2, 'Electrolytes', `Hypernatraemia ${r0(L.na)}`, `A water deficit: about ${r1(0.5 * (ctx.wt || 70) * (L.na / 140 - 1))} L of free water (0.5 \u00d7 weight \u00d7 (Na/140 \u2212 1)). Lower by no more than about 10\u201312 mEq/L per day if chronic. ${L.uosm != null ? `Urine osmolality ${r0(L.uosm)}: ${L.uosm < 300 ? 'dilute: diabetes insipidus (central if it concentrates after desmopressin).' : 'concentrated: water loss or no access, kidney working.'}` : ''}`);
    }
    // potassium
    if (L.k >= 5.5) add(L.k >= 6.5 ? 3 : 2, 'Electrolytes', `Hyperkalaemia ${r1(L.k)}`, `${L.k >= 6.5 ? 'Severe. ' : ''}Get an ECG now (peaked T, flat P, wide QRS, sine wave). Calcium gluconate 30 mL of 10% (or calcium chloride 10 mL of 10% centrally) if ECG changes or K over 6.5; insulin 10 units IV with 25 g dextrose; salbutamol 10\u201320 mg nebulised; then remove it (loop diuretic if passing urine, sodium zirconium cyclosilicate or patiromer, dialysis). Look for a cause: ${[L.cr > 2 && 'kidney failure', L.hco3 < 18 && 'acidosis', L.glu > 300 && 'insulin lack', L.ck > 5000 && 'rhabdomyolysis', L.uric > 10 && 'tumour lysis', L.ldh > 600 && 'cell breakdown or haemolysis'].filter(Boolean).join(', ') || 'drugs (ACE inhibitor, ARB, spironolactone, trimethoprim), adrenal insufficiency, or a haemolysed sample'}.`);
    else if (L.k < 3.5) add(L.k < 2.5 ? 3 : 2, 'Electrolytes', `Hypokalaemia ${r1(L.k)}`, `Each 1 mEq/L fall below 3.5 is roughly a 200\u2013400 mEq total body deficit. Replace (IV no faster than 10 mEq/h peripherally, 20 mEq/h centrally with monitoring). ${L.mg < 1.7 ? 'Magnesium is low too: replace it first or the potassium will not hold.' : 'Check and replace magnesium.'} ${L.glu > 250 && L.hco3 < 18 ? 'In DKA do NOT start insulin until K is at least 3.3.' : ''}`);
    if (L.mg < 1.2) add(2, 'Electrolytes', `Low magnesium ${r1(L.mg)}`, 'Risk of torsades, seizures, refractory low K and Ca. 2 g magnesium sulfate IV (over 15 min if unstable).');
    else if (L.mg > 4) add(L.mg > 7 ? 3 : 2, 'Electrolytes', `High magnesium ${r1(L.mg)}`, 'Lost reflexes (about 7\u201310 mg/dL), then weak breathing and heart block. Stop magnesium, give IV calcium, diuresis or dialysis.');
    if (L.phos < 1.5) add(L.phos < 1 ? 3 : 2, 'Electrolytes', `Low phosphate ${r1(L.phos)}`, 'Weak diaphragm, failure to wean, haemolysis, confusion. Common in refeeding and treated DKA. IV sodium or potassium phosphate.');
    else if (L.phos > 6) add(2, 'Electrolytes', `High phosphate ${r1(L.phos)}`, 'Kidney failure, tumour lysis, rhabdomyolysis. Binds calcium (low Ca, calcium phosphate deposits in kidneys). Binders, dialysis if severe with low calcium.');
    const cac = L.alb < 4 ? L.ca + 0.8 * (4 - L.alb) : L.ca;
    if (cac > 10.5 || L.ica > 5.4) add(cac > 14 ? 3 : 2, 'Electrolytes', `Hypercalcaemia ${r1(L.ca)}${L.alb < 4 ? ` (corrected ${r1(cac)})` : ''}`, 'Stones, bones, groans, thrones and psychiatric overtones; short QT. Over 14 mg/dL or symptoms: IV saline 200\u2013300 mL/h, calcitonin 4 IU/kg (fast, short), zoledronic acid 4 mg (days); denosumab in kidney failure; dialysis if severe. Check PTH, PTHrP, vitamin D, protein electrophoresis.');
    else if (cac < 8.5 || L.ica < 4.4) add(L.ica < 3.6 || cac < 7 ? 3 : 2, 'Electrolytes', `Hypocalcaemia ${r1(L.ca)}${L.alb < 4 ? ` (corrected ${r1(cac)})` : ''}${L.ica !== 5.0 ? `, ionised ${r1(L.ica)} mg/dL (${(L.ica * 0.25).toFixed(2)} mmol/L)` : ''}`, `Tingling, carpopedal spasm, Chvostek and Trousseau signs, long QT, seizures. ${L.alb < 3 && L.ica >= 4.4 ? 'Ionised calcium is normal, so this is just low albumin.' : 'Calcium gluconate 1\u20132 g IV (calcium chloride centrally in arrest or massive transfusion). Replace magnesium.'}`);

    // glucose
    if (L.glu < 70) add(L.glu < 54 ? 3 : 2, 'Glucose', `Hypoglycaemia ${r0(L.glu)} mg/dL (${(L.glu * 0.0555).toFixed(1)} mmol/L)`, '25 g IV dextrose (50 mL D50 or 250 mL D10) or glucagon 1 mg IM if no access; recheck in 15 min. Long-acting sulfonylurea: octreotide and admit. Look for sepsis, liver failure, adrenal insufficiency.');
    else if (L.glu > 250) add(L.glu > 600 ? 3 : 2, 'Glucose', `Hyperglycaemia ${r0(L.glu)} mg/dL (${(L.glu * 0.0555).toFixed(1)} mmol/L)`, L.hco3 < 18 && agc > 14 ? 'With a high gap acidosis: DKA until proven otherwise (check ketones).' : L.glu > 600 && L.osm > 320 ? 'With high osmolality and little acidosis: HHS. Fluids first and slowly; insulin only once glucose stops falling with fluids.' : 'Check ketones and osmolality.');

    // kidney
    if (L.cr > 1.3 || L.bun > 25) {
      const bcr = L.bun / L.cr, st = [];
      st.push(`BUN : creatinine = ${r0(bcr)}: ${bcr > 20 ? 'over 20, prerenal, GI bleed or catabolic.' : 'under 20, intrinsic kidney injury or CKD likely.'}`);
      if (L.una != null && L.ucr != null) { const fe = L.una * L.cr / (L.na * L.ucr) * 100; st.push(`FENa = ${fe.toFixed(2)}%: ${fe < 1 ? 'under 1%, prerenal (or contrast, early obstruction, hepatorenal, GN).' : fe > 2 ? 'over 2%, ATN (or diuretics, CKD).' : 'indeterminate.'}`); }
      st.push('Dialysis indications (AEIOU): refractory Acidosis, Electrolytes (K), Intoxication (methanol, ethylene glycol, lithium, salicylate), fluid Overload, Uraemia (pericarditis, encephalopathy, bleeding).');
      add(L.cr > 4 || L.bun > 100 ? 3 : 2, 'Kidney', `Raised creatinine ${L.cr.toFixed(2)} mg/dL (${r0(L.cr * 88.4)} \u00b5mol/L), BUN ${r0(L.bun)}`, ctx.baseCr ? `Baseline ${ctx.baseCr}: ${L.cr / ctx.baseCr >= 3 ? 'KDIGO stage 3' : L.cr / ctx.baseCr >= 2 ? 'KDIGO stage 2' : L.cr / ctx.baseCr >= 1.5 ? 'KDIGO stage 1' : 'chronic or not yet AKI by ratio'}.` : 'Compare with the baseline to stage AKI.', st);
    }

    // liver
    const liv = L.alt > 56 || L.ast > 40 || L.alp > 147 || L.tbili > 1.2;
    if (liv) {
      const R = (L.alt / 56) / (L.alp / 147), st = [];
      st.push(`R factor (ALT/ULN \u00f7 ALP/ULN) = ${r1(R)}: ${R >= 5 ? 'hepatocellular (hepatitis, drugs, ischaemia, acetaminophen).' : R <= 2 ? 'cholestatic (obstruction, drugs, infiltration, sepsis).' : 'mixed.'}`);
      if (L.ast > 1000 || L.alt > 1000) st.push('Transaminases over 1000: shock liver, acetaminophen, acute viral hepatitis, or a passed stone (briefly). Check acetaminophen level always.');
      if (L.ast / L.alt > 2 && L.ast < 400) st.push('AST : ALT over 2 with AST under 400: alcohol.');
      if (L.tbili > 1.2) st.push(`Bilirubin ${r1(L.tbili)}: ${L.dbili / L.tbili > 0.5 ? 'mostly direct (conjugated): liver or bile ducts.' : 'mostly indirect: haemolysis or Gilbert (check LDH, haptoglobin, retics).'}`);
      if (L.inr > 1.5 && (L.alt > 300 || ctx.liver)) st.push(`INR ${r1(L.inr)} with liver injury = failing synthesis. With confusion (encephalopathy) in someone without prior liver disease = ACUTE LIVER FAILURE: transplant centre early.`);
      if (L.alb < 3) st.push('Low albumin: chronic liver disease, inflammation or protein loss.');
      const m = B.meldNa(L); if (m && (ctx.liver || L.tbili > 2)) st.push(`MELD-Na ${r0(m)}.`);
      add(L.alt > 1000 || (L.inr > 1.5 && L.alt > 300) ? 3 : 2, 'Liver', R >= 5 ? 'Hepatocellular liver injury' : R <= 2 ? 'Cholestatic liver pattern' : 'Mixed liver injury', `AST ${r0(L.ast)}, ALT ${r0(L.alt)}, ALP ${r0(L.alp)}, bilirubin ${r1(L.tbili)}.`, st);
    }
    if (L.nh3 > 60) add(L.nh3 > 150 ? 3 : 2, 'Liver', `Ammonia ${r0(L.nh3)} \u00b5mol/L`, 'Supports hepatic encephalopathy (but a normal level does not exclude it in cirrhosis). Lactulose to 2\u20133 soft stools a day, rifaximin; in acute liver failure over 150\u2013200 = cerebral oedema risk (CRRT, hypertonic saline, head up).');
    if (L.lip > 420) add(2, 'Pancreas', `Lipase ${r0(L.lip)} (over 3 times normal)`, 'With typical pain: acute pancreatitis. Severity comes from organ failure, not the lipase: watch BUN, creatinine, haematocrit, calcium, oxygenation. Moderate goal-directed fluids (lactated Ringer\u2019s), early feeding.');
    if (L.ck > 1000) add(L.ck > 15000 ? 3 : 2, 'Muscle', `CK ${r0(L.ck)} U/L: rhabdomyolysis`, 'Aim for urine output 200\u2013300 mL/h with crystalloid; watch potassium (high), calcium (low early, high in recovery), phosphate and creatinine. Compartment syndrome check.');

    // ---------- red cells ----------
    const men = L.hgb < 12 || (L.hgb < 13.5 && ctx.sex === 'M');
    if (men) {
      const st = []; const rpi = L.retic * (L.hct / 45) / (L.hct >= 35 ? 1 : L.hct >= 25 ? 1.5 : L.hct >= 20 ? 2 : 2.5);
      st.push(`Size: MCV ${r0(L.mcv)}, ${L.mcv < 80 ? 'MICROCYTIC: iron deficiency, thalassaemia, chronic inflammation (late), sideroblastic or lead.' : L.mcv > 100 ? 'MACROCYTIC: ' + (L.mcv > 115 ? 'over 115 strongly suggests B12 or folate lack (megaloblastic).' : 'B12 or folate, alcohol, liver, hypothyroidism, drugs, myelodysplasia, or many reticulocytes.') : 'NORMOCYTIC: bleeding, haemolysis, chronic disease, kidney disease, marrow problem, mixed deficiency.'}`);
      st.push(`Marrow response: retic ${r1(L.retic)}%, production index ${r1(rpi)}: ${rpi >= 2 ? 'over 2, marrow is responding: blood loss or haemolysis.' : 'under 2, production problem (nutrients, kidney, marrow, inflammation).'}`);
      if (L.mcv < 80 && L.rbc) st.push(`Mentzer index ${r1(L.mcv / L.rbc)}: ${L.mcv / L.rbc < 13 ? 'under 13, thalassaemia trait more likely (send haemoglobin electrophoresis).' : 'over 13, iron deficiency more likely.'} RDW ${r1(L.rdw)} ${L.rdw > 14.5 ? '(high: favours iron deficiency)' : '(normal: favours thalassaemia trait)'}.`);
      if (ctx.iron || L.ferr !== 120 || L.fe !== 100) { const ts = L.fe / L.tibc * 100; st.push(`Iron studies: ferritin ${r0(L.ferr)}, TSAT ${r0(ts)}%, TIBC ${r0(L.tibc)}: ${L.ferr < 30 ? 'iron deficiency (ferritin under 30 is diagnostic).' : L.ferr < 100 && ts < 20 ? 'iron deficiency likely despite inflammation (ferritin under 100, TSAT under 20%).' : ts < 20 && L.tibc < 250 ? 'anaemia of inflammation (iron locked in stores by hepcidin, low TIBC).' : 'iron is not the limit.'}`); }
      const hem = (L.ldh > 280 ? 1 : 0) + (L.hapto < 30 ? 1 : 0) + (L.tbili > 1.2 && L.dbili / L.tbili < 0.5 ? 1 : 0) + (L.retic > 2.5 ? 1 : 0);
      if (hem >= 2) st.push(`Haemolysis markers: LDH ${r0(L.ldh)}, haptoglobin ${r0(L.hapto)}, indirect bilirubin ${r1(L.tbili - L.dbili)}, retics ${r1(L.retic)}%. ${ctx.dat ? 'Direct antiglobulin (Coombs) test ' + ctx.dat + '.' : 'Next: direct antiglobulin (Coombs) test and a blood smear (schistocytes = microangiopathy: TTP, HUS, DIC, HELLP, valves).'}`);
      if (L.b12 < 200 || L.fol < 4) st.push(`${L.b12 < 200 ? `B12 low (${r0(L.b12)})` : ''}${L.b12 < 200 && L.fol < 4 ? ' and ' : ''}${L.fol < 4 ? `folate low (${r1(L.fol)})` : ''}. Replace B12 before or with folate: folate alone can worsen the nerve damage of B12 lack.`);
      add(L.hgb < 7 ? 3 : 2, 'Red cells', `Anaemia, Hgb ${r1(L.hgb)} g/dL (${r0(L.hgb * 10)} g/L), ${L.mcv < 80 ? 'microcytic' : L.mcv > 100 ? 'macrocytic' : 'normocytic'}${hem >= 2 ? ', haemolytic pattern' : ''}`, L.hgb < 7 ? 'Below the usual ICU transfusion threshold of 7 g/dL (8 with active coronary ischaemia).' : '', st);
    } else if (L.hgb > 18 || L.hct > 54) add(2, 'Red cells', `High haemoglobin ${r1(L.hgb)} (Hct ${r0(L.hct)}%)`, 'Relative (dehydration) or true polycythaemia: hypoxia (COPD, sleep apnoea), smoking, testosterone, EPO-secreting tumours, polycythaemia vera (JAK2). Hct over 60 = hyperviscosity risk.');

    // ---------- white cells ----------
    const anc = L.wbc * (L.neut + L.band) / 100;
    if (L.blast > 0) add(3, 'White cells', `Blasts ${r0(L.blast)}% in the blood`, `Any circulating blasts need same-day haematology review and a smear. ${L.blast >= 20 ? '20% or more = acute leukaemia. ' : ''}${L.wbc > 100 ? 'WBC over 100 = hyperleukocytosis, risk of leukostasis (hypoxia, confusion, retinal bleeds): cytoreduce (hydroxyurea, leukapheresis), hydrate, and avoid red cell transfusion if possible. ' : ''}Watch for tumour lysis (K, phosphate, urate, calcium, creatinine) and DIC (especially APL: give ATRA as soon as APL is suspected).`);
    if (anc < 1.5) add(anc < 0.5 ? 3 : 2, 'White cells', `Neutropenia, ANC ${anc.toFixed(2)} \u00d710\u00b3/\u00b5L`, anc < 0.5 ? 'Severe. With fever (one reading 38.3 \u00b0C or 38.0 sustained for an hour) = febrile neutropenia: blood cultures and antipseudomonal \u03b2-lactam (cefepime, piperacillin-tazobactam or meropenem) within 60 minutes.' : 'Moderate risk of infection. Review drugs (clozapine, antithyroid drugs, chemotherapy).');
    else if (L.wbc > 11 && !(L.blast > 0)) add(L.wbc > 30 ? 3 : 2, 'White cells', `Leukocytosis ${r1(L.wbc)} \u00d710\u00b3/\u00b5L`, `${L.band > 10 ? `Bands ${r0(L.band)}% (left shift): bacterial infection likely. ` : ''}${L.lymph > 50 && L.wbc > 15 ? 'Mostly lymphocytes in an older adult: think CLL (smudge cells). ' : ''}${L.eos > 7 ? `Eosinophils ${r0(L.eos)}%: drug reaction, parasites, allergy, adrenal insufficiency. ` : ''}${L.wbc > 50 && L.blast === 0 ? 'Over 50 with mature cells: leukaemoid reaction (severe infection, C. difficile) or CML (basophils, all stages of myeloid cells). ' : ''}Steroids raise neutrophils too.`);
    if (L.lymph < 10 && L.wbc > 4) add(1, 'White cells', 'Lymphopenia', 'Stress, steroids, sepsis, HIV, chemotherapy.');
    if (L.eos > 10) add(2, 'White cells', `Eosinophilia ${r0(L.eos)}%`, 'Drug reaction (DRESS: rash, fever, liver injury, 2\u20138 weeks after a new drug), parasites (test for Strongyloides before steroids), asthma or EGPA, adrenal insufficiency.');

    // ---------- platelets ----------
    if (L.plt < 150) {
      const st = [];
      st.push('Ask: is it real (clumps)? how fast did it fall? what else is abnormal?');
      if (L.hgb < 12 && L.ldh > 400 && L.hapto < 30) st.push(`With haemolysis (LDH ${r0(L.ldh)}, haptoglobin ${r0(L.hapto)}): microangiopathy. Schistocytes on the smear plus low platelets = TTP until proven otherwise (PLASMIC score, ADAMTS13 ${L.adamts < 10 ? `${r0(L.adamts)}%: under 10% = TTP` : 'pending'}), HUS (kidney injury, diarrhoea), DIC (abnormal clotting), HELLP or malignant hypertension.`);
      if (L.inr > 1.4 && L.fib < 150 && L.dd > 2) st.push('With high INR, low fibrinogen and high D-dimer: DIC (see ISTH score).');
      if (ctx.heparin) st.push('On heparin: work out the 4Ts score (Thrombocytopenia 30\u201350% or more fall, Timing day 5\u201310, Thrombosis, oTher causes). Intermediate or high = stop ALL heparin (flushes too), start argatroban or bivalirudin, send PF4 antibodies; no platelet transfusion.');
      if (L.mpv > 11.5 && L.hgb >= 12 && L.wbc >= 4) st.push(`Isolated low platelets with big young platelets (MPV ${r1(L.mpv)}): peripheral destruction, as in ITP.`);
      if (L.wbc < 4 && L.hgb < 12) st.push('All three lines low (pancytopenia): marrow failure, infiltration, chemotherapy, B12 or folate lack, hypersplenism, sepsis, HLH.');
      st.push(`Thresholds: under 10 prophylactic transfusion (not in TTP or HIT); under 50 before most procedures or with bleeding; under 100 for neurosurgery or brain bleeding.`);
      add(L.plt < 20 ? 3 : L.plt < 50 ? 2 : 1, 'Platelets', `Thrombocytopenia ${r0(L.plt)} \u00d710\u00b3/\u00b5L`, L.plt < 20 ? 'Severe: risk of spontaneous bleeding (petechiae, gum and brain bleeding).' : '', st);
    } else if (L.plt > 450) add(L.plt > 1000 ? 2 : 1, 'Platelets', `Thrombocytosis ${r0(L.plt)}`, 'Usually reactive (infection, inflammation, iron deficiency, after bleeding or splenectomy). Over 1000 persistently: essential thrombocythaemia or other myeloproliferative disease; pseudohyperkalaemia possible.');

    // ---------- clotting ----------
    const ptx = L.inr > 1.3, apx = L.aptt > 38;
    if (ptx || apx || L.fib < 150) {
      const st = [];
      if (ptx && !apx) st.push('PT/INR alone prolonged: factor VII (extrinsic). Warfarin, vitamin K deficiency, early liver failure, early DIC, factor Xa inhibitors.');
      if (apx && !ptx) st.push('aPTT alone prolonged: intrinsic pathway (XII, XI, IX, VIII). Unfractionated heparin (or a sample from a heparinised line), haemophilia A or B, von Willebrand disease, lupus anticoagulant (thrombosis risk, not bleeding), dabigatran. A mixing study separates deficiency from inhibitor.');
      if (ptx && apx) st.push('Both prolonged: common pathway (X, V, II, fibrinogen) or several factors: DIC, liver failure, massive transfusion (dilution), severe vitamin K lack or warfarin, high-dose heparin, direct thrombin inhibitors.');
      if (L.fib < 150) st.push(`Fibrinogen ${r0(L.fib)} mg/dL (${(L.fib / 100).toFixed(1)} g/L): low. Consumption (DIC, massive bleeding, thrombolysis) or not made (liver). Bleeding with under 150\u2013200 = cryoprecipitate or fibrinogen concentrate.`);
      const dic = (L.plt < 50 ? 2 : L.plt < 100 ? 1 : 0) + (L.dd > 4 ? 3 : L.dd > 0.5 ? 2 : 0) + (L.pt - 12.3 > 6 ? 2 : L.pt - 12.3 >= 3 ? 1 : 0) + (L.fib < 100 ? 1 : 0);
      if (dic >= 3) st.push(`ISTH DIC score ${dic}: ${dic >= 5 ? 'compatible with OVERT DIC. Treat the cause; replace (platelets, plasma, cryoprecipitate) only for bleeding or procedures.' : 'not overt; repeat in 24\u201348 h.'}`);
      if (L.axa > 0) st.push(`Anti-Xa ${L.axa.toFixed(2)} IU/mL: ${L.axa > 0.7 ? 'above the usual heparin infusion target (0.3\u20130.7).' : L.axa < 0.3 ? 'below target.' : 'in the usual heparin target range.'}`);
      add(L.inr > 5 || L.fib < 100 || dic >= 5 ? 3 : 2, 'Clotting', `Abnormal clotting: INR ${r1(L.inr)}, aPTT ${r0(L.aptt)} s, fibrinogen ${r0(L.fib)}`, '', st);
    }
    if (L.dd > 0.5 && !(L.inr > 1.3 || L.aptt > 38 || L.fib < 150)) add(1, 'Clotting', `D-dimer ${L.dd.toFixed(2)} \u00b5g/mL FEU`, `Non-specific (age-adjusted cut-off ${Math.max(0.5, age * 0.01).toFixed(2)}). Useful only to rule out VTE when the pre-test probability is low or moderate.`);
    if (L.trop > 52) add(2, 'Heart', `Troponin ${r0(L.trop)} ng/L`, 'Myocardial injury. With ischaemic symptoms or ECG changes = MI (type 1 plaque, or type 2 from anaemia, shock, tachycardia, hypoxia). Repeat at 1\u20133 h for the change.');
    if (L.bnp > 400) add(1, 'Heart', `BNP ${r0(L.bnp)} pg/mL`, 'Supports heart failure (also PE strain, kidney failure, AF).');
    if (L.pct > 2) add(2, 'Infection', `Procalcitonin ${L.pct.toFixed(1)} ng/mL`, 'High: bacterial sepsis likely. Cultures, source control, antibiotics within 1 hour of recognising septic shock.');
    out.sort((a, b) => b.sev - a.sev);
    if (!out.length) add(0, 'Summary', 'No significant abnormality', 'These labs are within the usual reference ranges.');
    return out;
  }
  B.read = read;
})();
