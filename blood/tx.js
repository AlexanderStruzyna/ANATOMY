// Treatments for the blood and lab chemistry simulator. Each one says what it is, what it does to the labs (eff), how
// fast, and what it does NOT do. Cases list the ones that help (tx) and the ones that harm (bad).
// eff: {lab: delta} applied over `t` minutes when the learner gives it. note = the teaching point shown afterwards.
(function () {
  const TX = {};
  const T = (k, n, grp, o) => { TX[k] = Object.assign({k, n, grp}, o); };

  // ---- blood products ----
  T('prbc', 'Red cells, 1 unit', 'Blood products', {d: 'One unit of packed red cells over 2\u20134 hours (faster if bleeding).', eff: {hgb: 1, hct: 3, k: 0.1}, t: 120,
    note: 'Each unit raises hemoglobin about 1 g/dL. Restrictive thresholds (7 g/dL, 8 with acute coronary syndrome) match or beat liberal ones in almost every trial.'});
  T('prbcfast', 'Red cells, rapid 2 units', 'Blood products', {d: 'Two units quickly, without reassessing between them.', eff: {hgb: 2, hct: 6, k: 0.2}, t: 60,
    note: 'Risky in hyperleukocytosis (raises viscosity), in TACO-prone patients and in sickle crisis, where exchange rather than simple transfusion is needed. Reassess between units.'});
  T('plt', 'Platelets, 1 adult dose', 'Blood products', {d: 'One apheresis dose.', eff: {plt: 30}, t: 30,
    note: 'Raises the count by about 30 \u00d710\u00b3/\u00b5L. Avoided in TTP and HIT unless bleeding is life-threatening: it feeds the microthrombi.'});
  T('pltbleed', 'Platelets for active bleeding', 'Blood products', {d: 'Platelets given because the patient is bleeding, not because of a number.', eff: {plt: 30}, t: 30,
    note: 'In DIC and massive bleeding, replace by bleeding and by trend, aiming over 50 (over 100 for brain injury or neurosurgery).'});
  T('ffp', 'Fresh frozen plasma', 'Blood products', {d: '10\u201315 mL/kg of plasma.', eff: {inr: -0.4, fib: 40}, t: 60,
    note: 'Replaces every factor but dilutely: a big volume for a small INR change. In warfarin reversal, prothrombin complex concentrate is faster, smaller and more complete.'});
  T('ffponly', 'Plasma alone for reversal', 'Blood products', {d: 'Plasma instead of concentrate or vitamin K.', eff: {inr: -0.3}, t: 90,
    note: 'Slow, volume-heavy and incomplete. It also hides the INR trend in acute liver failure, where the INR is the main prognostic marker.'});
  T('cryo', 'Cryoprecipitate', 'Blood products', {d: '10 units (or fibrinogen concentrate).', eff: {fib: 100, inr: -0.1}, t: 45,
    note: 'The fibrinogen source: 10 units raise it by about 100 mg/dL. Fibrinogen is the first factor to fall in massive bleeding.'});
  T('pcc', '4-factor PCC', 'Blood products', {d: 'Prothrombin complex concentrate, dosed by INR and weight.', eff: {inr: -5, pt: -60}, t: 20,
    note: 'Replaces factors II, VII, IX and X within minutes. Always with vitamin K, because it wears off in 6\u20138 hours while warfarin lasts days.'});
  T('crossmatch', 'Group, screen and crossmatch', 'Blood products', {d: 'Finds the blood group, looks for red cell antibodies and sets units aside.', t: 45,
    note: 'In warm autoimmune hemolysis every unit may be incompatible: the lab issues the least incompatible blood. Never withhold blood from a patient with cardiac ischemia because of the screen.'});
  T('ratio', 'Balanced 1:1:1 transfusion', 'Blood products', {d: 'Red cells, plasma and platelets in equal measure.', eff: {inr: -0.3, fib: 50, plt: 20, hgb: 1}, t: 60,
    note: 'Resuscitate with blood, not crystalloid: balanced ratios reduce death from exsanguination.'});
  T('exchange', 'Exchange transfusion', 'Blood products', {d: 'Remove the patient\u2019s red cells while giving donor cells.', eff: {hgb: 1.6, retic: -4, ldh: -300}, t: 180,
    note: 'In acute chest syndrome or stroke in sickle disease: lowers HbS without raising viscosity. Simple transfusion alone can make viscosity worse.'});
  T('stoptx', 'Stop the transfusion', 'Blood products', {d: 'Stop, keep the line open with saline, check the identity of patient and unit.', t: 1,
    note: 'The first action in every transfusion reaction. Send the unit and fresh samples back to the blood bank.'});
  T('continue', 'Carry on transfusing', 'Blood products', {d: 'Slow the rate and continue.', harm: 1, eff: {k: 0.4, ldh: 300, cr: 0.4}, t: 30,
    note: 'Never in a reaction with fever, pain, hypotension or dark urine: each extra milliliter of incompatible blood adds to the hemolysis.'});
  T('bank', 'Tell the blood bank', 'Blood products', {d: 'Report the reaction and send the unit for investigation.', t: 15,
    note: 'Reactions are investigated for the next patient too: a contaminated unit or a donor antibody affects every component from that donation.'});

  // ---- reversal and anticoagulation ----
  T('vitk', 'Vitamin K 10 mg IV', 'Reversal', {d: 'Slow intravenous vitamin K.', eff: {inr: -1.5, pt: -18}, t: 360,
    note: 'Takes 6\u201312 hours to work, which is why it is given alongside PCC in bleeding, and alone when there is no bleeding. Useless for direct oral anticoagulants.'});
  T('andexanet', 'Andexanet alfa', 'Reversal', {d: 'Specific reversal for apixaban and rivaroxaban. Withdrawn from the US market in December 2025 (FDA: clotting risks outweigh benefits); still used in some other countries. In the US use 4-factor PCC.', eff: {axa: -1, inr: -0.4}, t: 20,
    note: 'For life-threatening bleeding only: it is thrombogenic and expensive. Idarucizumab is the equivalent for dabigatran.'});
  T('txa', 'Tranexamic acid 1 g', 'Reversal', {d: 'Given within 3 hours of injury.', eff: {dd: -2}, t: 20,
    note: 'Reduces death from bleeding in trauma and in postpartum hemorrhage when given early. Given after 3 hours it stops helping and may harm.'});
  T('hep', 'Therapeutic heparin', 'Anticoagulation', {d: 'Unfractionated heparin infusion.', eff: {aptt: 30, axa: 0.5}, t: 60,
    note: 'In DIC with bleeding it makes things worse; in DIC dominated by thrombosis it may help, with specialist advice.'});
  T('anticoag', 'Therapeutic anticoagulation', 'Anticoagulation', {d: 'Heparin or low molecular weight heparin at treatment dose.', eff: {aptt: 25, axa: 0.6, dd: -1}, t: 60,
    note: 'In high-probability PE, start before imaging confirms it, unless bleeding risk forbids.'});
  T('stopheparin', 'Stop ALL heparin', 'Anticoagulation', {d: 'Including flushes, heparin-bonded lines and heparinized dialysis circuits.', t: 5,
    note: 'In HIT, stopping is necessary but not sufficient: the thrombotic risk continues for weeks without an alternative anticoagulant.'});
  T('argatroban', 'Argatroban or bivalirudin', 'Anticoagulation', {d: 'A direct thrombin inhibitor instead of heparin.', eff: {aptt: 25, inr: 0.3, plt: 20}, t: 120,
    note: 'Argatroban raises the INR on its own, which makes later warfarin overlap confusing: use factor X or chromogenic monitoring.'});
  T('lmwh', 'Switch to enoxaparin', 'Anticoagulation', {d: 'Low molecular weight heparin instead of unfractionated.', harm: 1, eff: {plt: -20}, t: 120,
    note: 'In HIT the antibodies cross-react with every heparin: enoxaparin is not an escape.'});
  T('warfalone', 'Start warfarin now', 'Anticoagulation', {d: 'Warfarin while the platelets are still low.', harm: 1, eff: {inr: 1.2}, t: 720,
    note: 'In HIT, early warfarin drops protein C first and causes venous limb gangrene. Wait until platelets are over 150 and overlap.'});
  T('warf', 'Warfarin (target INR 2\u20133)', 'Anticoagulation', {d: 'Vitamin K antagonist with heparin bridging.', eff: {inr: 1.5}, t: 1440,
    note: 'Still the drug of choice in triple-positive antiphospholipid syndrome and mechanical valves.'});
  T('doacaps', 'A direct oral anticoagulant instead', 'Anticoagulation', {d: 'Apixaban or rivaroxaban in antiphospholipid syndrome.', harm: 1, t: 60,
    note: 'Higher rates of arterial thrombosis than warfarin in triple-positive antiphospholipid syndrome.'});
  T('axamonitor', 'Monitor with anti-Xa', 'Anticoagulation', {d: 'Use anti-Xa instead of aPTT.', t: 30,
    note: 'When the baseline aPTT is already long (lupus anticoagulant) or short (high factor VIII in sepsis), the aPTT cannot guide heparin.'});
  T('apltest', 'Antiphospholipid antibodies', 'Tests', {d: 'Lupus anticoagulant, anticardiolipin, anti-\u03b22 glycoprotein I.', t: 60,
    note: 'Repeat after 12 weeks: transient positives follow infection. Do not test the lupus anticoagulant while on an anticoagulant if it can be avoided.'});

  // ---- factor and specific therapies ----
  T('factor8', 'Factor VIII concentrate', 'Specific', {d: 'Recombinant factor VIII, dose by target level and bleed site.', eff: {aptt: -50}, t: 20,
    note: 'Replace first, image second. Aim 50% for joint bleeds and 80\u2013100% for brain, airway or surgery.'});
  T('emici', 'Emicizumab prophylaxis', 'Specific', {d: 'A bispecific antibody that mimics factor VIII, given under the skin.', t: 1440,
    note: 'Prevents bleeds without infusions and works even with inhibitors. It makes the aPTT meaningless.'});
  T('ple', 'Plasma exchange', 'Specific', {d: 'Daily exchange of 1\u20131.5 plasma volumes with plasma replacement.', eff: {plt: 40, ldh: -600, hgb: 0.4, adamts: 30}, t: 240,
    note: 'In TTP it removes the antibody and replaces ADAMTS13: mortality falls from about 90% to under 20%. Start the same day.'});
  T('caplaci', 'Caplacizumab', 'Specific', {d: 'Blocks the platelet binding site on von Willebrand factor.', eff: {plt: 30}, t: 240,
    note: 'Speeds platelet recovery in TTP; bleeding is the main side effect.'});
  T('atra', 'ATRA (all-trans retinoic acid)', 'Specific', {d: 'Started on suspicion of acute promyelocytic leukemia.', eff: {fib: 60, plt: 15, inr: -0.3}, t: 720,
    note: 'Started on suspicion, before the genetics come back: the early deaths in APL are from bleeding, and ATRA stops the coagulopathy.'});
  T('rasburicase', 'Rasburicase', 'Specific', {d: 'Urate oxidase, 0.2 mg/kg.', eff: {uric: -10, cr: -0.4, k: -0.3}, t: 240,
    note: 'Destroys existing urate within hours (allopurinol only stops more being made). Contraindicated in G6PD deficiency: hemolysis and methemoglobinemia.'});
  T('hydroxyurea', 'Hydroxyurea (cytoreduction)', 'Specific', {d: 'Lowers a very high white count over hours to days.', eff: {wbc: -60, blast: -20, uric: 2}, t: 720,
    note: 'With leukapheresis in leukostasis. Always with fluids and tumor lysis monitoring.'});
  T('steroid', 'Prednisone 1 mg/kg', 'Specific', {d: 'First-line immunosuppression.', eff: {plt: 25, hgb: 0.6, ldh: -200, hapto: 10}, t: 1440,
    note: 'Works in warm autoimmune hemolysis and ITP over days, not minutes.'});
  T('steroid2', 'Steroids for the airway', 'Specific', {d: 'Prednisone 30\u201340 mg or hydrocortisone.', t: 240, note: 'Shortens an exacerbation of COPD or asthma and reduces relapse.'});
  T('steroid3', 'Systemic steroids', 'Specific', {d: 'For organ involvement in DRESS or as part of HLH treatment.', eff: {eos: -15, alt: -120}, t: 1440,
    note: 'In DRESS, taper slowly over weeks: rapid withdrawal relapses.'});
  T('ivig', 'IVIG 1 g/kg', 'Specific', {d: 'Intravenous immunoglobulin.', eff: {plt: 50}, t: 720,
    note: 'Raises platelets in ITP within 24\u201348 hours: used when there is bleeding or urgent surgery. Watch for volume load, kidney injury and thrombosis.'});
  T('tpo', 'Thrombopoietin receptor agonist', 'Specific', {d: 'Eltrombopag or romiplostim.', eff: {plt: 40}, t: 4320, note: 'Second line in ITP; takes a week or two to work.'});
  T('b12im', 'Hydroxocobalamin 1000 \u00b5g IM', 'Specific', {d: 'B12 replacement, daily or alternate days then monthly.', eff: {b12: 500, retic: 6, hgb: 1.2, ldh: -800, mcv: -8, k: -0.4, phos: -0.6}, t: 4320,
    note: 'The retic count peaks about day 7. Watch potassium and phosphate as the marrow restarts.'});
  T('folate2', 'Folic acid 5 mg', 'Specific', {d: 'Daily folate while the marrow is working hard.', eff: {fol: 8, retic: 1}, t: 1440,
    note: 'Needed in chronic hemolysis. In B12 deficiency, give B12 first or alongside.'});
  T('folate', 'Folic acid alone', 'Specific', {d: 'Folate without checking or replacing B12.', harm: 1, eff: {fol: 8, mcv: -4}, t: 1440,
    note: 'It partly corrects the anemia while the nerve damage of B12 deficiency goes on, and can worsen it.'});
  T('iron', 'Oral iron, alternate days', 'Specific', {d: 'Ferrous sulfate 65 mg elemental on alternate days.', eff: {ferr: 20, fe: 30, hgb: 1.4, retic: 1.5, mcv: 4}, t: 10080,
    note: 'Alternate-day dosing absorbs better than daily because each dose raises hepcidin for about 24 hours.'});
  T('ironiv', 'Intravenous iron', 'Specific', {d: 'Ferric carboxymaltose or iron sucrose.', eff: {ferr: 200, fe: 60, hgb: 2, retic: 2.5, mcv: 5, phos: -0.8}, t: 10080,
    note: 'When oral iron is not tolerated or not absorbed, or loss is ongoing. Ferric carboxymaltose can cause low phosphate.'});
  T('epo', 'Erythropoietin', 'Specific', {d: 'An erythropoiesis-stimulating agent.', harm: 1, t: 10080,
    note: 'No benefit in the anemia of critical illness and it raises thrombotic risk. Reserved for kidney disease and selected marrow disorders.'});
  T('mblue', 'Methylene blue', 'Specific', {d: 'For methemoglobinemia.', harm: 1, eff: {methb: -15, hgb: -1}, t: 30,
    note: 'In G6PD deficiency methylene blue cannot work and causes more hemolysis: use ascorbic acid or exchange transfusion.'});

  // ---- fluids, electrolytes, metabolic ----
  T('cagluc', 'Calcium gluconate 10%, 30 mL', 'Electrolytes', {d: 'Stabilizes the myocardium in hyperkalemia.', eff: {ica: 0.6, ca: 0.8}, t: 3,
    note: 'Works within 1\u20133 minutes and lasts 30\u201360. It does NOT lower potassium: shift and remove as well. Calcium chloride has three times the calcium: give it centrally.'});
  T('cagluc0', 'Calcium for a low calcium', 'Electrolytes', {d: 'Replacing calcium without symptoms.', harm: 1, eff: {ca: 1, ica: 0.5, phos: 0.3}, t: 20,
    note: 'In tumor lysis and rhabdomyolysis the calcium is low because phosphate has bound it: giving calcium makes calcium phosphate crystals in the kidney. Treat only symptoms or EKG changes.'});
  T('insulin', 'Insulin infusion 0.1 unit/kg/h', 'Electrolytes', {d: 'Fixed-rate insulin for DKA.', eff: {glu: -120, bhb: -2, k: -0.9, hco3: 4, phos: -0.8}, t: 120,
    note: 'Keep it running until the anion gap closes, not until the glucose is normal: add dextrose instead of stopping.'});
  T('insulinfirst', 'Insulin before fluids or potassium', 'Electrolytes', {d: 'Insulin straight away in DKA.', harm: 1, eff: {k: -1.4, glu: -140}, t: 60,
    note: 'With a potassium under 3.5, insulin can cause fatal hypokalemia and arrhythmia. Fluids first, potassium above 3.5, then insulin.'});
  T('insulin2', 'Insulin 10 units with 25 g dextrose', 'Electrolytes', {d: 'Shifts potassium into cells.', eff: {k: -0.9, glu: 40}, t: 20,
    note: 'Works in 15\u201330 minutes and lasts 4\u20136 hours. Check the glucose hourly for 6 hours: late hypoglycemia is common.'});
  T('insulinlow', 'Low-dose insulin (HHS)', 'Electrolytes', {d: '0.05 unit/kg/h, only after fluids.', eff: {glu: -90, na: 2, k: -0.5}, t: 120,
    note: 'Fluids alone lower the glucose a lot in HHS. Too much insulin too early collapses the circulation and risks cerebral edema.'});
  T('insulinhigh', 'Full-rate insulin in HHS', 'Electrolytes', {d: 'DKA-style insulin in a hyperosmolar patient.', harm: 1, eff: {glu: -200, na: 4}, t: 120,
    note: 'Drops osmolality too fast (aim 3\u20138 mOsm/kg/h) and shifts water into brain cells.'});
  T('salbutamol', 'Albuterol 10\u201320 mg nebulized', 'Electrolytes', {d: 'Beta-2 agonist to shift potassium.', eff: {k: -0.7, lac: 0.6, glu: 20}, t: 30,
    note: 'Additive to insulin. It raises lactate and heart rate: do not read the lactate as new sepsis.'});
  T('dialysis', 'Urgent hemodialysis', 'Electrolytes', {d: 'Removes potassium, acid, urea and water when the kidneys cannot.', eff: {k: -2.5, bun: -50, cr: -4, phos: -3, hco3: 6}, t: 180,
    note: 'Shifting buys hours. In end-stage kidney disease, dialysis is the definitive answer.'});
  T('crrt', 'CRRT', 'Electrolytes', {d: 'Continuous renal replacement in the unstable patient.', eff: {k: -1.5, phos: -2, uric: -4, cr: -1.2, nh3: -60}, t: 360,
    note: 'Gentler on blood pressure and on osmolality than intermittent dialysis; also the route used to clear very high ammonia.'});
  T('kayexalate0', 'Wait for a binder to work', 'Electrolytes', {d: 'Oral potassium binder as the only treatment for a potassium of 7.2 with EKG changes.', harm: 1, eff: {k: -0.3}, t: 240,
    note: 'Binders take hours. With EKG changes, calcium, shifting and dialysis come first.'});
  T('kreplace', 'Potassium in the fluid', 'Electrolytes', {d: '20\u201340 mEq/L once potassium is under 5.3 and urine is flowing.', eff: {k: 0.8}, t: 120,
    note: 'In DKA the total deficit is 3\u20135 mEq/kg even when the first reading is high.'});
  T('krep2', 'Potassium replacement', 'Electrolytes', {d: 'IV at no more than 10 mEq/h peripherally.', eff: {k: 0.6}, t: 120, note: 'Will not hold while magnesium is low: replace magnesium too.'});
  T('kcl', 'Potassium chloride with saline', 'Electrolytes', {d: 'Chloride and potassium together.', eff: {k: 0.8, cl: 6, hco3: -4}, t: 180,
    note: 'In vomiting-related alkalosis the chloride is the point: it lets the kidney let go of bicarbonate.'});
  T('mgrep', 'Magnesium 2 g IV', 'Electrolytes', {d: 'Magnesium sulfate over 15\u201360 minutes.', eff: {mg: 0.8, k: 0.2}, t: 60, note: 'First treatment for torsades, and the reason a stubborn low potassium or calcium will not correct.'});
  T('phosrep', 'Phosphate replacement', 'Electrolytes', {d: 'Sodium or potassium phosphate IV.', eff: {phos: 1.2, ca: -0.3}, t: 240, note: 'Below 1 mg/dL it causes diaphragm weakness, hemolysis and failure to wean.'});
  T('thiamine', 'Thiamine 200\u2013300 mg IV', 'Electrolytes', {d: 'Before any glucose in a malnourished patient.', eff: {lac: -1}, t: 60,
    note: 'Glucose without thiamine can precipitate Wernicke encephalopathy, and thiamine lack itself causes a lactic acidosis.'});
  T('slowfeed', 'Halve the feed, build up slowly', 'Electrolytes', {d: '10\u201320 kcal/kg/day at first, up over 4\u20137 days.', t: 1440, note: 'Refeeding syndrome is caused by the feeding rate, so that is what you change.'});
  T('morefeed', 'Increase the feed', 'Electrolytes', {d: 'Push calories to catch up.', harm: 1, eff: {phos: -0.5, k: -0.4, mg: -0.2}, t: 720, note: 'Drives phosphate, potassium and magnesium further into cells.'});
  T('feed', 'Start feeding', 'Electrolytes', {d: 'Enteral nutrition.', t: 720, note: 'Keeps the gut lining and muscle. Build up slowly in a malnourished patient.'});
  T('bicarb', 'Sodium bicarbonate', 'Electrolytes', {d: 'IV bicarbonate to correct the pH.', harm: 1, eff: {hco3: 4, ph: 0.05, k: -0.2, ica: -0.3, na: 3, pco2: 4},
    t: 30, note: 'Does not improve outcomes in DKA or lactic acidosis above pH 7.0, lowers ionized calcium and potassium, and in tumor lysis it precipitates calcium phosphate. Fix the cause and the ventilation.'});
  T('balanced', 'Switch to a balanced crystalloid', 'Fluids', {d: 'Lactated Ringer\u2019s or Plasma-Lyte.', eff: {cl: -8, hco3: 3}, t: 240,
    note: 'Less chloride, so less hyperchloremic acidosis, and in large volumes slightly better kidney outcomes than saline.'});
  T('stopsaline', 'Stop the saline', 'Fluids', {d: 'No more 0.9% sodium chloride.', eff: {cl: -4, hco3: 2}, t: 240, note: 'Each liter carries 154 mEq of chloride, far more than plasma.'});
  T('fluids', 'Balanced crystalloid 30 mL/kg', 'Fluids', {d: 'First fluid for septic shock, over the first 3 hours.', eff: {lac: -1.2, cr: -0.3, hgb: -0.6, na: 1}, t: 120, note: 'Give it as boluses with reassessment, not as a tick-box.'});
  T('fluids2', 'Isotonic fluids first', 'Fluids', {d: '15\u201320 mL/kg in the first hour for DKA or HHS.', eff: {glu: -60, na: 1, cr: -0.4, bun: -6, osm: -8}, t: 60,
    note: 'Rehydration alone lowers the glucose substantially and restores perfusion before insulin goes in.'});
  T('fluids3', 'Crystalloid for myoglobin', 'Fluids', {d: 'Aiming for urine output 200\u2013300 mL/h.', eff: {ck: -8000, cr: -0.6, k: -0.4}, t: 360,
    note: 'Early, generous fluid is the only treatment proven to protect the kidneys in rhabdomyolysis.'});
  T('crystalloid', 'Crystalloid instead of blood', 'Fluids', {d: 'Liters of saline for hemorrhage.', harm: 1, eff: {hgb: -1.2, fib: -40, plt: -20, inr: 0.3, cl: 6}, t: 60,
    note: 'Dilutes clotting factors and platelets, cools the patient and worsens acidosis: the lethal triad.'});
  T('saline', 'Isotonic saline 200\u2013300 mL/h', 'Fluids', {d: 'Volume for hypercalcemia or adrenal crisis.', eff: {ca: -1, na: 2, cr: -0.4}, t: 240, note: 'Restores volume and lets the kidney excrete calcium.'});
  T('saline2', 'Saline for the alkalosis', 'Fluids', {d: 'Isotonic saline in chloride-responsive alkalosis.', eff: {cl: 8, hco3: -5, ph: -0.04}, t: 240, note: 'Urine chloride under 20 predicts that it will work.'});
  T('saline0', 'Isotonic saline for low sodium', 'Fluids', {d: '0.9% saline in SIADH.', harm: 1, eff: {na: -2, uosm: 60}, t: 240,
    note: 'In SIADH the kidney excretes the salt and keeps the water, so the sodium can fall further. Hypertonic saline or fluid restriction instead.'});
  T('hypertonic', '3% saline 100\u2013150 mL', 'Fluids', {d: 'A bolus over 10 minutes, repeated up to three times.', eff: {na: 5, osm: 10}, t: 30,
    note: 'For seizures, coma or vomiting from hyponatremia: raise by 4\u20136 mEq/L quickly, then stop. No more than 10 to 12 mEq/L in 24 hours in total, or 8 if the risk of osmotic demyelination is high.'});
  T('restrict', 'Fluid restriction', 'Fluids', {d: '800\u20131000 mL a day.', eff: {na: 3, uosm: -40}, t: 1440, note: 'First-line in SIADH; it fails when the urine osmolality is very high.'});
  T('tolvap', 'Urea, salt tablets or a vaptan', 'Fluids', {d: 'Second-line treatments for SIADH.', eff: {na: 4}, t: 1440, note: 'Vaptans must be started in hospital: they can raise the sodium too fast.'});
  T('morefluid', 'More fluid', 'Fluids', {d: 'Continue fluids in a breathless patient.', harm: 1, eff: {bnp: 400, po2: -8}, t: 60, note: 'In circulatory overload the lungs are already wet.'});
  T('furos', 'Furosemide', 'Fluids', {d: 'IV loop diuretic.', eff: {bnp: -500, po2: 10, k: -0.3, hco3: 2, cl: -3}, t: 60,
    note: 'Right for TACO. Wrong for TRALI, where the pressure is low and the capillary is leaking.'});
  T('sitplus', 'Sit up and give oxygen', 'Fluids', {d: 'Position and oxygen.', eff: {po2: 6}, t: 5, note: 'Simple and immediate while the diuretic works.'});
  T('albumin', 'Albumin 1.5 g/kg', 'Fluids', {d: 'Albumin with antibiotics in spontaneous bacterial peritonitis.', eff: {alb: 0.8, cr: -0.5, na: 2}, t: 360,
    note: 'Day 1 and day 3: it reduces kidney injury and death, one of the few clear indications for albumin.'});
  T('drawless', 'Fewer and smaller blood draws', 'Fluids', {d: 'Stop routine daily blood draws; pediatric tubes.', eff: {hgb: 0.3}, t: 10080, note: 'A long ICU stay can lose half a unit of blood to the laboratory.'});

  // ---- infection, source control, support ----
  T('cultures', 'Blood cultures first', 'Infection', {d: 'Peripheral and from every lumen, before antibiotics.', t: 10,
    note: 'Ten minutes of culture-taking does not delay antibiotics, but antibiotics before cultures lose the organism.'});
  T('abx', 'Broad-spectrum antibiotics', 'Infection', {d: 'Within the hour in shock or likely sepsis; choose the drug by the source and resistance risk.', eff: {lac: -1, crp: -40, pct: -8, wbc: -4}, t: 240,
    note: 'In septic shock and in febrile neutropenia, every hour of delay costs survival.'});
  T('abx2', 'Cefotaxime for peritonitis', 'Infection', {d: 'Third-generation cephalosporin for SBP.', eff: {crp: -30, pct: -1, cr: -0.3}, t: 360, note: 'With albumin on days 1 and 3.'});
  T('abxonly', 'Antibiotics alone and wait', 'Infection', {d: 'Treat as sepsis only.', harm: 1, t: 1440, note: 'In HLH, waiting for the infection to settle while ferritin climbs loses the patient.'});
  T('source', 'Source control', 'Infection', {d: 'Drain, debride or remove the infected focus.', eff: {lac: -2, pct: -10, plt: 20, fib: 60}, t: 360,
    note: 'Antibiotics cannot sterilize an undrained collection or an infected line: the line comes out.'});
  T('gcsf', 'G-CSF', 'Infection', {d: 'Granulocyte colony-stimulating factor.', eff: {wbc: 3, neut: 20}, t: 1440, note: 'Shortens neutropenia in selected patients; not routine in every febrile neutropenia.'});
  T('parac', 'Acetaminophen', 'Infection', {d: 'For a febrile reaction, after hemolysis is excluded.', t: 30, note: 'Premedication does not prevent febrile reactions; leukoreduction does.'});
  T('vaccines', 'Vaccinate and advise', 'Infection', {d: 'Pneumococcus, meningococcus, Hib, influenza, and standby antibiotics.', t: 10080,
    note: 'Essential after splenectomy and in CLL, where immunoglobulins are low.'});

  // ---- respiratory and other support ----
  T('o2', 'Oxygen', 'Support', {d: 'Oxygen to a sensible target.', eff: {po2: 25, sao2: 6}, t: 10, note: 'Target 94\u201398% generally, 88\u201392% if there is a risk of CO2 retention.'});
  T('titrateo2', 'Dial oxygen back to 88\u201392%', 'Support', {d: 'A Venturi mask with a known FiO2.', eff: {pco2: -12, po2: -50, ph: 0.06, fio2: -0.52}, t: 60,
    note: 'Turning oxygen down, not off: hypoxia kills faster than hypercapnia. Recheck the gas in an hour.'});
  T('moreo2', 'More oxygen', 'Support', {d: 'Push the FiO2 up further.', harm: 1, eff: {pco2: 10, ph: -0.05}, t: 60, note: 'Worsens CO2 retention through dead space, the Haldane effect and loss of drive.'});
  T('niv', 'Non-invasive ventilation', 'Support', {d: 'Bilevel support for hypercapnic failure.', eff: {pco2: -22, ph: 0.12, po2: 10}, t: 120,
    note: 'For pH under 7.35 with PaCO2 over 45 despite treatment: it lowers CO2, reduces intubation and reduces death.'});
  T('lungprot', 'Lung-protective ventilation', 'Support', {d: '6 mL/kg predicted body weight, plateau under 30.', eff: {po2: 12}, t: 180, note: 'The supportive treatment for TRALI and ARDS; most recover in 2\u20134 days.'});
  T('bronch', 'Bronchodilators', 'Support', {d: 'Albuterol and ipratropium.', eff: {pco2: -4, k: -0.3}, t: 60, note: 'Nebulized albuterol lowers potassium: useful in hyperkalemia, a nuisance elsewhere.'});
  T('noradrenaline', 'Norepinephrine', 'Support', {d: 'First-line vasopressor for a mean arterial pressure of 65 mmHg (60 to 65 at first from age 65).', eff: {lac: -0.8}, t: 30, note: 'Start early rather than flooding with fluid; it can run peripherally while central access is obtained.'});
  T('pressor', 'Vasopressor support', 'Support', {d: 'Support the blood pressure.', t: 20, note: 'Supportive while the cause is treated.'});
  T('pressoronly', 'Vasopressors without steroid', 'Support', {d: 'Pressors alone in adrenal crisis.', harm: 1, t: 60, note: 'Vasoplegia from cortisol deficiency barely answers catecholamines until hydrocortisone is given.'});
  T('hydrocort', 'Hydrocortisone 100 mg IV', 'Support', {d: 'Immediately in suspected adrenal crisis.', eff: {na: 4, k: -0.8, glu: 30, eos: -6}, t: 60,
    note: 'Give it before the cortisol result. If the diagnosis must be preserved, dexamethasone does not interfere with the cortisol assay.'});
  T('dextrose50', 'IV dextrose', 'Support', {d: '25 g of glucose for hypoglycemia.', eff: {glu: 70, k: -0.2}, t: 10, note: 'Recheck in 15 minutes and then feed: a single bolus wears off.'});
  T('glucose2', 'Glucose infusion', 'Support', {d: '10% dextrose with hourly glucose checks.', eff: {glu: 40}, t: 120, note: 'The failing liver cannot make glucose: hypoglycemia is easy to miss in a confused patient.'});
  T('warm', 'Warm the patient', 'Support', {d: 'Warmed fluids, forced-air blanket.', eff: {inr: -0.2, plt: 10}, t: 60, note: 'Clotting enzymes stop working when cold: hypothermia is part of the lethal triad.'});
  T('analgesia', 'Analgesia within 30 minutes', 'Support', {d: 'The right drug for the pain, given early and repeated.', t: 30, note: 'Ask for a pain score again after 15 to 30 minutes and adjust.'});
  T('nonsaid', 'Avoid NSAIDs and IM injections', 'Support', {d: 'Acetaminophen and opioids instead.', t: 10, note: 'NSAIDs block platelets; intramuscular injections cause deep hematomas in a bleeder.'});
  T('im', 'Intramuscular injection', 'Support', {d: 'Give the drug into muscle.', harm: 1, t: 10, note: 'Causes large, painful hematomas in hemophilia and severe thrombocytopenia.'});
  T('nsaid', 'NSAID for the pain', 'Support', {d: 'Ibuprofen or similar.', harm: 1, eff: {cr: 0.5, plt: -10}, t: 240, note: 'Harmful where kidney perfusion depends on prostaglandins (myeloma, cirrhosis, AKI) and in any bleeding disorder.'});
  T('sedate', 'Sedate the confused patient', 'Support', {d: 'Benzodiazepine for agitation.', harm: 1, eff: {nh3: 10}, t: 60, note: 'Masks the grade of encephalopathy, which is how acute liver failure is tracked.'});
  T('nh3care', 'Lower the ammonia', 'Support', {d: 'Lactulose, rifaximin, treat the trigger, CRRT if very high.', eff: {nh3: -70}, t: 360, note: 'Aim for 2\u20133 soft stools a day; look for bleeding, infection, constipation and electrolytes as triggers.'});
  T('nac2', 'Acetylcysteine', 'Support', {d: 'IV acetylcysteine in acute liver failure.', eff: {alt: -400, inr: -0.2, lac: -1}, t: 720,
    note: 'Standard in acetaminophen injury and used in other causes of acute liver failure too.'});
  T('transplant', 'Call a transplant center', 'Support', {d: 'Early referral in acute liver failure.', t: 60, note: 'King\u2019s College criteria use pH, INR, creatinine and encephalopathy. Late referral is the commonest avoidable death.'});
  T('terli', 'Terlipressin with albumin', 'Support', {d: 'Splanchnic vasoconstrictor for hepatorenal syndrome.', eff: {cr: -0.8, na: 2}, t: 1440, note: 'Watch for ischemic complications; norepinephrine is an alternative in the ICU.'});
  T('tap', 'Diagnostic paracentesis', 'Tests', {d: 'Tap the ascites and count the cells.', t: 60, note: 'Over 250 neutrophils/mm\u00b3 is SBP. Every decompensation gets a tap; the bleeding risk is tiny even with a high INR.'});
  T('calcitonin', 'Calcitonin', 'Specific', {d: '4 IU/kg every 12 hours.', eff: {ca: -1.5}, t: 240, note: 'Works within hours but tachyphylaxis sets in after 48; it bridges to a bisphosphonate.'});
  T('zoledronic', 'Zoledronic acid', 'Specific', {d: 'A bisphosphonate (denosumab if kidney function is poor).', eff: {ca: -2.2}, t: 2880, note: 'Takes 2\u20134 days: start it early and treat the gap with saline and calcitonin.'});
  T('thiazide', 'Thiazide diuretic', 'Specific', {d: 'For the edema.', harm: 1, eff: {ca: 0.6, k: -0.5, na: -3}, t: 720, note: 'Thiazides raise calcium and drop sodium and potassium; a loop diuretic was the old teaching but volume comes first.'});
  T('morediuretic', 'Increase the diuretic', 'Specific', {d: 'More furosemide and spironolactone.', harm: 1, eff: {cr: 0.6, na: -3, k: -0.4}, t: 720, note: 'In hepatorenal physiology, more diuretic deepens the kidney injury.'});
  T('acetazol0', 'Acetazolamide', 'Specific', {d: 'To lower the bicarbonate.', harm: 1, eff: {hco3: -3, k: -0.4}, t: 360, note: 'Loses more potassium in a patient already depleted; the problem is chloride, so give chloride.'});
  T('ppi', 'High-dose PPI infusion', 'Specific', {d: 'Proton pump inhibitor for an upper GI bleed.', t: 60, note: 'Stabilizes clot while waiting for endoscopy; it does not replace endoscopy.'});
  T('ppi2', 'Proton pump inhibitor', 'Specific', {d: 'Reduce further acid and chloride loss.', t: 240, note: 'Less gastric acid means less chloride and potassium loss while the obstruction is treated.'});
  T('stopdrug', 'Stop the culprit drug', 'Specific', {d: 'And everything that cross-reacts with it.', eff: {eos: -8, ldh: -200, hapto: 20}, t: 1440, note: 'The single most effective step in drug-induced hemolysis, DRESS and drug-induced cytopenias.'});
  T('stopstatin', 'Stop myotoxic drugs', 'Specific', {d: 'Statins, fibrates and other muscle toxins.', eff: {ck: -4000}, t: 1440, note: 'And review interacting drugs such as macrolides and some antifungals.'});
  T('compartment', 'Check the compartments', 'Tests', {d: 'Examine, and measure pressures if tense.', t: 30, note: 'A crushed limb can need fasciotomy; pain out of proportion and pain on passive stretch come before pulselessness.'});
  T('monitorq6', 'Electrolytes every 6 hours', 'Tests', {d: 'Potassium, sodium, phosphate, calcium and creatinine.', t: 360, note: 'These numbers move hour to hour here: once a day is not enough.'});
  T('monitorhgb', 'Serial hemoglobin', 'Tests', {d: 'Repeat the count and reticulocytes.', t: 360, note: 'Shows whether hemolysis has stopped and the marrow is answering.'});
  T('mma', 'Methylmalonic acid and homocysteine', 'Tests', {d: 'Sent before replacement.', t: 120, note: 'Both rise in B12 deficiency; homocysteine alone rises in folate deficiency. Useful when B12 is borderline.'});
  T('electro', 'Hemoglobin electrophoresis', 'Tests', {d: 'HPLC or electrophoresis.', t: 1440, note: 'HbA2 over 3.5% confirms beta thalassemia trait; alpha trait needs genetic testing.'});
  T('genetic', 'Counseling and family testing', 'Tests', {d: 'Explain the trait and test the partner.', t: 10080, note: 'Two carriers can have a child with thalassemia major.'});
  T('spep', 'Protein electrophoresis and light chains', 'Tests', {d: 'Serum and urine electrophoresis, free light chains.', t: 1440, note: 'Light chain myeloma may show nothing on serum electrophoresis: always send free light chains.'});
  T('flow', 'Flow cytometry', 'Tests', {d: 'Immunophenotype the circulating cells.', t: 720, note: 'Separates CLL from reactive lymphocytosis and types an acute leukemia.'});
  T('marrow', 'Bone marrow aspirate and trephine', 'Tests', {d: 'Marrow for morphology, cytogenetics and hemophagocytosis.', t: 1440, note: 'Needed to diagnose leukemia, myelodysplasia and HLH, and to explain an unexplained pancytopenia.'});
  T('trigger', 'Find the HLH trigger', 'Tests', {d: 'EBV, CMV, HIV, lymphoma, rheumatic disease.', t: 1440, note: 'Treating the trigger is half the treatment.'});
  T('organs', 'Check for organ damage and call the specialist', 'Tests', {d: 'Look for what this illness has done to the organs it targets, and involve the right team early.', t: 1440, note: 'Which organ matters depends on the diagnosis.'});
  T('organs_dress', 'Screen the organs', 'Tests', {d: 'Liver, kidneys, heart and thyroid in DRESS.', t: 1440, note: 'Thyroiditis can appear up to 3 months later.'});
  T('tox', 'Call poison control and toxicology', 'Specific', {d: 'Expert help now, and a blood level if the lab can run one.', t: 15, note: 'Levels often take hours to come back. Treat on the history, the gas and the gaps.'});
  T('fomepizole', 'Fomepizole 15 mg/kg IV', 'Specific', {d: 'Blocks alcohol dehydrogenase, so methanol and ethylene glycol stop turning into acid.', eff: {hco3: 1, ph: 0.02}, t: 30, note: 'Then 10 mg/kg every 12 hours for 4 doses, then 15 mg/kg every 12 hours; every 4 hours during dialysis, which removes it. Ethanol is the back-up if there is no fomepizole. It does not clear acid that has already formed.'});
  T('folinic', 'Folinic acid (leucovorin) IV', 'Specific', {d: 'Helps clear formate, the methanol product that damages the optic nerve.', t: 60, note: 'Low risk but the evidence is limited. Folic acid if there is no folinic acid. For ethylene glycol, thiamine and pyridoxine are given instead: with an unknown bottle, give all three.'});
  T('dialysis_tox', 'Hemodialysis to clear the poison', 'Specific', {d: 'Removes the poison and its acid, and corrects the pH.', eff: {ph: 0.2, hco3: 12, osm: -45, cr: -1, bun: -10}, t: 240, note: 'For toxic alcohols: severe acidosis, vision loss or kidney injury. For salicylate: confusion, severe acidosis, kidney injury, fluid in the lungs or a very high level.'});
  T('alkalinize', 'Bicarbonate infusion to alkalinize the urine', 'Specific', {d: 'Traps salicylate in the urine and keeps it out of the brain.', eff: {hco3: 4, ph: 0.04, k: -0.3}, t: 240, note: 'Aim for a urine pH of 7.5 to 8. It fails if potassium is low, so replace potassium at the same time.'});
  T('doppler', 'Ultrasound both legs', 'Tests', {d: 'Looks for a clot in the deep veins.', t: 120, note: 'A clot changes the drug, the dose and how long treatment lasts.'});
  T('ctpa', 'CT pulmonary angiogram', 'Tests', {d: 'Confirm the embolism.', t: 60, note: 'Do not delay anticoagulation for the scan when suspicion is high and bleeding risk is low.'});
  T('echo', 'Echocardiogram', 'Tests', {d: 'Shows how the ventricles and valves work.', t: 120, note: 'In pulmonary embolism, a strained right ventricle with a normal pressure marks the group that needs close watching.'});
  T('scope', 'Endoscopy, upper and lower', 'Tests', {d: 'Finds the source of blood loss.', t: 10080, note: 'Iron deficiency in a man or after menopause needs both: cancer has to be ruled out.'});
  T('synacthen', 'Cosyntropin (ACTH) stimulation test', 'Tests', {d: 'Once the patient is stable, on dexamethasone if needed.', t: 1440, note: 'Cortisol at 30 and 60 minutes after 250 \u00b5g cosyntropin.'});
  T('haemonc', 'Hematology, same day', 'Tests', {d: 'Involve hematology urgently.', t: 60, note: 'Acute leukemia, TTP and HLH are all same-day problems.'});
  T('nsurg', 'Neurosurgical review', 'Tests', {d: 'Discuss the intracranial bleed.', t: 60, note: 'Reversal first, then imaging and surgical decision.'});
  T('watch', 'Watch and wait', 'Tests', {d: 'No treatment, planned review.', t: 10080, note: 'Right when early treatment does not improve the outcome. Agree when to look again and what would change the plan.'});
  T('chemo0', 'Start chemotherapy now', 'Specific', {d: 'Treat the high count itself.', harm: 1, t: 1440, note: 'Mature lymphocytes do not cause leukostasis; treatment is for symptoms, cytopenias or bulky disease.'});
  T('wait', 'Wait for more results', 'Tests', {d: 'Hold treatment until the diagnosis is certain.', harm: 1, t: 240,
    note: 'In APL, febrile neutropenia and septic shock, waiting is the error: treat on suspicion.'});
  T('waitlab', 'Wait for the laboratory to confirm', 'Tests', {d: 'Repeat the test before acting.', harm: 1, t: 120,
    note: 'With EKG changes, shock or neutropenic fever, act now and let the repeat follow you.'});
  T('rechallenge', 'Try the drug again', 'Specific', {d: 'Restart it at a lower dose.', harm: 1, eff: {eos: 12, alt: 200}, t: 1440, note: 'Rechallenge in DRESS can be fatal.'});
  T('vte', 'VTE prophylaxis', 'Support', {d: 'Prophylactic anticoagulation.', t: 240, note: 'Hyperosmolar states, myeloma and leukemia are all prothrombotic.'});
  T('treatcause', 'Treat the underlying cause', 'Specific', {d: 'The cancer, the infection, the drug.', t: 10080, note: 'Lab abnormalities that come from a disease come back until the disease is treated.'});
  T('kreplace2', 'Replace potassium before insulin', 'Electrolytes', {d: 'Potassium first when it is under 3.5.', eff: {k: 1.0}, t: 60, note: 'The one time insulin waits in DKA.'});

  T('hydrate', 'Aggressive fluids 2\u20133 mL/kg/h', 'Fluids', {d: 'High-volume crystalloid for tumor lysis or leukostasis.', eff: {uric: -2, k: -0.4, phos: -0.6, cr: -0.5}, t: 240,
    note: 'Dilutes urate and phosphate and keeps the tubules flowing: the mainstay of tumor lysis prevention and treatment. Avoid potassium in the bag.'});
  T('dextrose', 'Add dextrose to the fluid', 'Electrolytes', {d: '5\u201310% dextrose once glucose falls below about 250 mg/dL.', eff: {glu: 30}, t: 60,
    note: 'Lets the insulin keep running until the anion gap closes. Stopping insulin when the sugar normalizes leaves the ketoacidosis unfinished.'});
  T('lytic0', 'Thrombolysis now', 'Specific', {d: 'Systemic alteplase for a normotensive PE.', harm: 1, eff: {fib: -120, dd: 4}, t: 60,
    note: 'In submassive (intermediate-risk) PE, routine thrombolysis increases major and intracranial bleeding without improving survival: reserve it for hemodynamic collapse.'});

  window.BTX = TX;
})();
