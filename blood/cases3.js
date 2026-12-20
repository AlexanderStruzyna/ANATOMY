// A third set of cases: the haematology that turns up in clinic and on the ward, and the clotting tests that mislead.
(function () {
  const C = window.BCASES; if (!C) return;
  const G = window.BGROUPS;
  ['Marrow and myeloproliferative', 'Clotting tests that mislead'].forEach(g => { if (!G.includes(g)) G.push(g); });
  const add = (g, o) => { o.g = g; C.push(o); };

  // ---------- myeloproliferative and marrow ----------
  add('Marrow and myeloproliferative', {id: 'pv', n: 'Haemoglobin 19.4 and itchy after a hot shower', sex: 'M', age: 58,
    story: 'A 58-year-old man (bus dispatcher) has headaches, ringing in the ears and intense itching after bathing. He does not smoke and has no lung disease. Haematocrit 58 per cent.',
    L: {hgb: 19.4, hct: 58, rbc: 6.6, wbc: 13.2, neut: 9.4, baso: 0.3, plt: 540, mcv: 78, ferr: 12, fe: 30, tibc: 420, uric: 8.2, ldh: 300, alp: 160, sao2: 97, po2: 92},
    man: ['rbc'], ctx: {sex: 'M'},
    find: ['Raised haematocrit with a raised white count and platelet count: all three lines, so not a secondary polycythaemia', 'Low ferritin with a low MCV: the marrow has used up the iron making red cells', 'Normal oxygen saturation, so hypoxia is not driving it', 'Aquagenic pruritus and basophilia'],
    dx: 'Polycythaemia vera, almost certainly JAK2 V617F positive.',
    why: 'Secondary polycythaemia raises the red cells alone and has a cause: hypoxia, sleep apnoea, smoking, a tumour making erythropoietin, or testosterone. Three raised lines, a low erythropoietin level and JAK2 make it primary. The risk is thrombosis, and the haematocrit is what drives it.',
    tx: ['genetic', 'haemonc', 'tap', 'hydroxyurea'], bad: ['iron', 'ironiv', 'prbc'], smear: 'normo',
    next: [['Now', 'JAK2 V617F and an erythropoietin level. A low erythropoietin with a high haematocrit is almost diagnostic.'], ['Week 1', 'Venesect to a haematocrit under 45 per cent: that target alone cuts thrombosis fourfold. Low-dose aspirin unless contraindicated.'], ['Month 1', 'Cytoreduction with hydroxycarbamide for high-risk patients: over 60, or a previous thrombosis.'], ['Never', 'Do not give iron: it is low because the marrow is consuming it, and replacing it feeds the problem.']]});

  add('Marrow and myeloproliferative', {id: 'cml', n: 'White count 180 found by chance', sex: 'F', age: 44,
    story: 'A 44-year-old woman (bookkeeper) has an insurance medical. She feels mildly tired, with early fullness after meals. The spleen is three fingers below the ribs.',
    L: {wbc: 182, neut: 120, band: 22, baso: 6, eos: 4, blast: 2, lymph: 6, mono: 4, hgb: 10.8, rbc: 3.6, plt: 620, ldh: 1200, uric: 0.56, alp: 60, k: 5.4, glu: 2.8},
    man: ['rbc'], ctx: {sex: 'F'},
    find: ['Enormous neutrophilia with the whole spectrum of maturation on the film, not just blasts', 'Basophilia: the finding that most reliably points at CML', 'A low leucocyte alkaline phosphatase, unlike a reactive leukaemoid reaction', 'Spuriously low glucose and high potassium: the cells keep metabolising in the tube'],
    dx: 'Chronic myeloid leukaemia, BCR-ABL1 positive, in chronic phase.',
    why: 'A reactive neutrophilia rarely exceeds 50 and has a reason. Basophilia, splenomegaly and the full maturation series make it CML. The artefactual glucose and potassium are a real trap: get the sample to the analyser quickly and tell the laboratory.',
    tx: ['genetic', 'flow', 'haemonc', 'hydrate', 'hydroxyurea'], bad: ['prbcfast', 'insulin'], smear: 'auer',
    next: [['Now', 'BCR-ABL1 by PCR and cytogenetics. Fluids and urate control for the cell burden.'], ['Week 1', 'A tyrosine kinase inhibitor turns this from a fatal disease into a chronic one; most patients now have a normal life expectancy.'], ['Month 3', 'Molecular response at 3 and 12 months predicts outcome and guides changes of drug.'], ['Watch for', 'Hyperviscosity with counts over 100: priapism, visual change, confusion.']]});

  add('Marrow and myeloproliferative', {id: 'myelofib', n: 'Tear-drop cells and a huge spleen', sex: 'M', age: 71,
    story: 'A 71-year-old man (retired secretary) has lost 8 kg, sweats at night and has a spleen filling the left side of the abdomen.',
    L: {hgb: 8.2, rbc: 2.7, wbc: 3.2, neut: 1.8, plt: 92, blast: 1, retic: 1.8, ldh: 980, alp: 150, uric: 0.5, ferr: 320, alb: 3.0, crp: 30},
    man: ['rbc'], ctx: {sex: 'M'},
    find: ['Pancytopenia with a massive spleen', 'Tear-drop red cells and a leucoerythroblastic film: nucleated red cells and immature white cells together', 'High LDH, constitutional symptoms'],
    dx: 'Primary myelofibrosis with extramedullary haematopoiesis.',
    why: 'A leucoerythroblastic film means the marrow is being squeezed or replaced: fibrosis, metastasis, severe infection or a storage disease. Tear-drops come from cells being pushed past fibrous strands and out of the spleen.',
    tx: ['blood_film', 'marrow', 'genetic', 'haemonc'], bad: ['iron', 'epo'], smear: 'normo',
    next: [['Now', 'Film and marrow trephine; aspirate is often a dry tap. JAK2, CALR and MPL mutations.'], ['Week 2', 'Risk score decides: watchful waiting, a JAK inhibitor for symptoms and spleen size, or transplant in younger patients.'], ['Month 3', 'Transfusion support and treating the splenic symptoms, which dominate quality of life.'], ['Watch for', 'Transformation to acute leukaemia in a minority.']]});

  add('Marrow and myeloproliferative', {id: 'aplastic', n: 'Pancytopenia with an empty marrow', sex: 'F', age: 23,
    story: 'A 23-year-old woman has mouth ulcers, bruising and three weeks of exhaustion. No spleen, no lymph nodes, nothing else to find.',
    L: {hgb: 6.8, rbc: 2.2, wbc: 1.4, neut: 0.3, lymph: 1.0, plt: 12, retic: 0.2, mcv: 104, ldh: 180, b12: 420, fol: 12, crp: 4},
    man: ['rbc'], ctx: {sex: 'F'},
    find: ['All three lines down with a reticulocyte count of 0.2 per cent: the marrow is not producing', 'No blasts, no organomegaly', 'A raised MCV is common in marrow failure', 'Absolute neutrophil count 0.3: this is febrile neutropenia risk from the moment of diagnosis'],
    dx: 'Severe aplastic anaemia.',
    why: 'An inappropriately low reticulocyte count turns an anaemia into a production problem. Pancytopenia with no blasts and no organomegaly in a young person is aplastic anaemia until the marrow is examined; it is usually immune-mediated against the stem cells.',
    tx: ['marrow', 'haemonc', 'flow', 'prbc', 'abx'], bad: ['gcsf', 'steroid'], smear: 'neutropenia',
    next: [['Now', 'Marrow aspirate and trephine, cytogenetics, flow cytometry for a PNH clone, and screening for inherited causes.'], ['Day 1', 'Irradiated, CMV-safe products if transplant is possible, and no family donations.'], ['Week 2', 'Transplant for young patients with a matched donor; immunosuppression with ATG and ciclosporin otherwise.'], ['Always', 'Any fever is an emergency while the neutrophils are this low.']]});

  add('Marrow and myeloproliferative', {id: 'pnh', n: 'Dark urine in the morning and a clot in an odd place', sex: 'M', age: 36,
    story: 'A 36-year-old man has passed dark urine on waking for months and has now presented with abdominal pain from a portal vein thrombosis.',
    L: {hgb: 8.6, rbc: 2.9, retic: 5.2, ldh: 2400, hapto: 4, tbili: 2.8, dbili: 0.4, plt: 96, wbc: 3.2, neut: 1.6, fe: 28, ferr: 18, cr: 1.1, dd: 3.6},
    man: ['rbc'], ctx: {sex: 'M'},
    find: ['Intravascular haemolysis: LDH in the thousands, haptoglobin unrecordable, haemoglobin in the urine', 'Iron deficiency from losing haemoglobin in the urine, unusual in haemolysis', 'Mild pancytopenia and a thrombosis in an unusual site', 'Direct antiglobulin test negative'],
    dx: 'Paroxysmal nocturnal haemoglobinuria.',
    why: 'A negative antiglobulin test with severe intravascular haemolysis, cytopenias and thrombosis in an unusual site is PNH. The cells lack the GPI anchors that hold complement regulators, so complement destroys them; flow cytometry for CD55 and CD59 makes the diagnosis.',
    tx: ['flow', 'haemonc', 'eculizumab', 'anticoag', 'iron'], bad: ['steroid', 'prbcfast'], smear: 'normo',
    next: [['Now', 'Flow cytometry for the PNH clone: it is the diagnostic test, not the film.'], ['Week 1', 'Complement inhibition stops the haemolysis and dramatically reduces thrombosis, which is the main cause of death.'], ['Before starting', 'Meningococcal vaccination and antibiotic cover: blocking C5 leaves the patient vulnerable.'], ['Long term', 'Anticoagulate the thrombosis; consider transplant in those with marrow failure.']]});

  add('Marrow and myeloproliferative', {id: 'mgus', n: 'A paraprotein found by accident', sex: 'M', age: 68,
    story: 'A 68-year-old man (retired bus dispatcher) has a raised total protein on a routine panel. He feels well, with no bone pain and no anaemia.',
    L: {tp: 8.8, alb: 4.0, ca: 2.35, cr: 0.9, hgb: 13.6, plt: 230, b12: 400, ldh: 190, uric: 0.32},
    ctx: {sex: 'M'},
    find: ['Raised total protein with a normal albumin: the globulin fraction is up', 'No anaemia, no renal impairment, no hypercalcaemia, no bone pain: none of the myeloma end-organ features', 'A small paraprotein on electrophoresis'],
    dx: 'Monoclonal gammopathy of undetermined significance (MGUS), not myeloma.',
    why: 'The difference is end-organ damage: calcium, renal impairment, anaemia and bone lesions. MGUS is common over 70 and progresses at about 1 per cent a year, which means most people never develop myeloma but all need watching.',
    tx: ['spep', 'organs', 'watch', 'monitorhgb'], bad: ['chemo0', 'marrow'], smear: 'rouleaux',
    next: [['Now', 'Serum and urine electrophoresis with free light chains, calcium, creatinine, blood count.'], ['Month 6', 'Repeat. A stable small paraprotein with normal everything else is watched, not treated.'], ['Any time', 'New anaemia, bone pain, renal impairment or hypercalcaemia changes the diagnosis and needs urgent referral.'], ['Year 1', 'Annual review thereafter for low-risk disease.']]});

  add('Marrow and myeloproliferative', {id: 'hyperviscosity', n: 'Blurred vision and confusion with a paraprotein', sex: 'F', age: 74,
    story: 'A 74-year-old woman (retired pharmacist) with known Waldenstrom macroglobulinaemia has headache, nosebleeds and blurred vision. The retina shows dilated, segmented veins.',
    L: {tp: 11.2, alb: 3.0, hgb: 8.8, rbc: 2.9, plt: 140, na: 126, osm: 285, cr: 1.3, ca: 2.3, ldh: 220, aptt: 38},
    man: ['rbc', 'osm'], ctx: {sex: 'F'},
    find: ['Total protein 11.2 with a low albumin: an enormous paraprotein', 'Pseudohyponatraemia: sodium 126 with a normal measured osmolality', 'Rouleaux on the film and a very high ESR', 'Retinal venous changes: the clinical sign of hyperviscosity'],
    dx: 'Hyperviscosity syndrome from an IgM paraprotein.',
    why: 'IgM is large and stays in the plasma, so it raises viscosity at far lower levels than IgG. The sodium is artefactually low for the same reason as in severe hyperlipidaemia: less of the plasma is water. Plasma exchange is the emergency treatment and works within hours.',
    tx: ['ple', 'haemonc', 'spep', 'organs'], bad: ['prbc', 'hypertonic', 'saline2'], smear: 'rouleaux',
    next: [['Now', 'Plasma exchange removes the paraprotein and reverses the symptoms quickly.'], ['Caution', 'Transfusing red cells before exchange raises viscosity further and can precipitate a stroke.'], ['Week 1', 'Treat the underlying lymphoplasmacytic lymphoma.'], ['Always', 'Do not treat the sodium: it is an artefact and will normalise with the protein.']]});

  add('Marrow and myeloproliferative', {id: 'spherocyt', n: 'Jaundice, gallstones and a family history', sex: 'F', age: 22,
    story: 'A 22-year-old woman (barista) is admitted with biliary colic. She has been mildly jaundiced all her life, as was her father, and had her spleen described as large as a child.',
    L: {hgb: 10.4, rbc: 3.5, mcv: 82, mchc: 37.5, rdw: 16, retic: 7.5, tbili: 3.6, dbili: 0.3, ldh: 320, hapto: 10, alp: 180, ggt: 90},
    man: ['rbc'], ctx: {sex: 'F'},
    find: ['A high MCHC: the cells have lost membrane and are nearly spherical', 'High reticulocytes with unconjugated hyperbilirubinaemia', 'Spherocytes on the film and a NEGATIVE antiglobulin test', 'Pigment gallstones from lifelong haemolysis'],
    dx: 'Hereditary spherocytosis.',
    why: 'Spherocytes come from two places: an immune process eating bits of membrane, or an inherited membrane protein defect. The antiglobulin test separates them. An MCHC above 36 is a genuine clue here rather than an artefact, because the cells really are concentrated.',
    tx: ['dat', 'blood_film', 'folate', 'organs'], bad: ['steroid', 'iron'], smear: 'sphero',
    next: [['Now', 'Film, antiglobulin test, and an EMA binding test or osmotic fragility.'], ['Week 1', 'Folate supplementation for the high turnover. Cholecystectomy for the stones.'], ['Any time', 'Parvovirus B19 causes an aplastic crisis: the haemoglobin falls hard with no reticulocytes.'], ['Later', 'Splenectomy only for severe disease, with vaccination and lifelong infection advice.']]});

  // ---------- clotting tests that mislead ----------
  add('Clotting tests that mislead', {id: 'lupus_ac', n: 'A long APTT in someone who clots, not bleeds', sex: 'F', age: 38,
    story: 'A pre-operative APTT comes back at 62 seconds in a 38-year-old. She has never bled abnormally but has had two miscarriages and a DVT.',
    L: {aptt: 62, inr: 1.1, pt: 12.6, fib: 360, plt: 118, dd: 0.9, hgb: 12.4, crp: 4},
    ctx: {sex: 'F'},
    find: ['Isolated long APTT with a normal PT and fibrinogen', 'No bleeding history at all, but a thrombosis and pregnancy losses', 'Mild thrombocytopenia', 'The mixing study does not correct'],
    dx: 'Lupus anticoagulant (antiphospholipid syndrome). The name is backwards: it prolongs the test in the tube and causes clotting in the patient.',
    why: 'An unexplained long APTT is answered by a mixing study. Correction means a missing factor and a bleeding risk; failure to correct means an inhibitor. A lupus anticoagulant interferes with the phospholipid in the assay, which is a laboratory effect, not a bleeding tendency. Surgery need not be delayed for it.',
    tx: ['mix_study', 'apltest', 'organs', 'anticoag'], bad: ['ffponly', 'vitk'], smear: 'normo',
    next: [['Now', 'Mixing study, then specific lupus anticoagulant testing with anticardiolipin and beta-2 glycoprotein antibodies.'], ['Week 12', 'Repeat the antibodies: persistence over 12 weeks is required for the diagnosis.'], ['Thrombosis', 'Warfarin rather than a DOAC in triple-positive patients: DOACs performed worse in trials.'], ['Pregnancy', 'Aspirin and low molecular weight heparin reduce the loss rate substantially.']]});

  add('Clotting tests that mislead', {id: 'acq_hemo', n: 'An elderly patient with sudden enormous bruises', sex: 'M', age: 76,
    story: 'A 76-year-old man (retired secretary) with no bleeding history develops huge spontaneous bruises on the limbs and trunk and a swollen thigh. APTT 78, PT normal.',
    L: {aptt: 78, inr: 1.0, pt: 12.4, fib: 390, plt: 260, hgb: 7.6, rbc: 2.6, dd: 2.0, crp: 30},
    man: ['rbc'], ctx: {sex: 'M'},
    find: ['Isolated very long APTT with major soft-tissue bleeding, starting late in life', 'Mixing study does not correct, and gets worse after incubation: a time- and temperature-dependent inhibitor', 'Factor VIII activity very low with a measurable inhibitor titre'],
    dx: 'Acquired haemophilia A: an autoantibody against factor VIII.',
    why: 'New, severe bleeding in an older person with an isolated long APTT is this until proven otherwise. It is frequently missed for weeks. Bleeding is into muscle and soft tissue rather than joints, unlike congenital haemophilia, and the mortality is from bleeding during that delay.',
    tx: ['mix_study', 'factor8', 'emici', 'rituximab', 'haemonc'], bad: ['ffponly', 'plt', 'vitk'], smear: 'normo',
    next: [['Now', 'Haematology the same day. Bypassing agents, not factor VIII concentrate, control the bleeding.'], ['Day 1', 'Immunosuppression to remove the inhibitor: steroids with cyclophosphamide or rituximab.'], ['Week 1', 'Avoid intramuscular injections and arterial punctures.'], ['Month 1', 'Look for an underlying cause: malignancy, autoimmune disease, pregnancy, drugs.']]});

  add('Clotting tests that mislead', {id: 'vwd_mild', n: 'Heavy periods and bleeding after dental work', sex: 'F', age: 26,
    story: 'A 26-year-old woman (pharmacy technician) has always had heavy periods, bleeds after dental extractions and bruises easily. Her mother is the same. Platelet count and PT are normal; the APTT is 41.',
    L: {aptt: 41, inr: 1.0, plt: 240, hgb: 10.2, rbc: 3.6, mcv: 74, ferr: 7, fe: 20, tibc: 450, fib: 300},
    man: ['rbc'], ctx: {iron: 1, sex: 'F'},
    find: ['Mucosal bleeding pattern: periods, gums, nose, after dental work', 'A borderline APTT, which is often normal in mild disease and does not exclude it', 'Iron deficiency from the periods: the consequence that actually makes her unwell'],
    dx: 'Type 1 von Willebrand disease, the commonest inherited bleeding disorder.',
    why: 'Mucosal bleeding points to platelets or von Willebrand factor; joint and muscle bleeding points to the clotting factors. Normal screening tests do not exclude von Willebrand disease: specific assays are needed, and levels rise with stress, pregnancy and the oral contraceptive, so timing matters.',
    tx: ['ddavp', 'txa', 'iron', 'vwf_conc'], bad: ['nsaid', 'plt'], smear: 'ida',
    next: [['Now', 'Von Willebrand antigen and activity, factor VIII level, and blood group: group O people have lower levels normally.'], ['Periods', 'Tranexamic acid and hormonal treatment control the bleeding and the iron loss.'], ['Procedures', 'Desmopressin trial first: if she responds, it covers most dental and minor surgery.'], ['Always', 'No aspirin or NSAIDs; carry a card stating the diagnosis.']]});

  add('Clotting tests that mislead', {id: 'underfill', n: 'An INR of 4.8 in someone not on warfarin', sex: 'M', age: 62,
    story: 'A 62-year-old pre-operative patient has an INR of 4.8 and an APTT of 60. He takes no anticoagulant and feels well. The phlebotomist had trouble filling the tubes.',
    L: {inr: 4.8, pt: 44, aptt: 60, fib: 1.1, plt: 230, hgb: 14.2, alt: 22, alb: 4.2},
    ctx: {sex: 'M'},
    find: ['Every clotting test abnormal together, including a low fibrinogen', 'Liver function, albumin and platelets completely normal', 'No bleeding, no bruising, no drug', 'The citrate tube was underfilled'],
    dx: 'Underfilled citrate tube: too much anticoagulant for the volume of blood, so every clotting test is falsely prolonged.',
    why: 'Citrate tubes work on a fixed 9 to 1 ratio. Underfill them and the excess citrate binds the calcium added in the assay, prolonging everything. The same happens with a very high haematocrit, where there is less plasma per tube. Nothing else in the picture fits a real coagulopathy.',
    tx: ['drawless', 'waitlab', 'monitorq6'], bad: ['vitk', 'ffponly', 'pcc'], smear: 'normo',
    next: [['Now', 'Look at the tube and the rest of the picture before reaching for vitamin K.'], ['30 min', 'Repeat with a properly filled tube: INR 1.0.'], ['If the haematocrit is over 55', 'The laboratory can adjust the citrate volume.'], ['Always', 'Giving plasma or vitamin K for this exposes a well patient to transfusion risk for nothing.']]});

  add('Clotting tests that mislead', {id: 'xii', n: 'A very long APTT and no bleeding at all', sex: 'F', age: 31,
    story: 'A 31-year-old woman (paralegal) has an APTT of 96 found before a routine operation. She has had two uncomplicated pregnancies, a tonsillectomy and no bleeding ever.',
    L: {aptt: 96, inr: 1.0, pt: 12.2, fib: 340, plt: 250, hgb: 13.0},
    ctx: {sex: 'F'},
    find: ['An extremely long APTT with a completely normal PT, fibrinogen and platelet count', 'No bleeding history despite major surgery in the past', 'The mixing study corrects, and factor XII is very low'],
    dx: 'Factor XII deficiency: a long APTT with no clinical bleeding tendency whatsoever.',
    why: 'Factor XII starts the contact pathway in the tube but is not needed for haemostasis in the body. The test is abnormal and the patient is not. The important thing is to recognise it so that surgery is not cancelled and plasma is not given.',
    tx: ['mix_study', 'factor8', 'watch'], bad: ['ffponly', 'pcc', 'vitk'], smear: 'normo',
    next: [['Now', 'Mixing study and factor assays of XII, XI, IX and VIII in that pattern.'], ['Result', 'Isolated low factor XII with a lifelong lack of bleeding: reassure and proceed.'], ['Surgery', 'No prophylaxis needed, and the APTT cannot be used to monitor heparin in these patients.'], ['Record', 'Document it clearly: this test will alarm somebody again.']]});

  add('Clotting tests that mislead', {id: 'doac_test', n: 'Which test tells you a DOAC is on board?', sex: 'M', age: 77,
    story: 'A 77-year-old man (retired engineer) on apixaban arrives with a head injury. The team want to know whether he is anticoagulated. INR 1.3, APTT 34.',
    L: {inr: 1.3, aptt: 34, pt: 14, axa: 1.8, plt: 190, hgb: 13.4, cr: 1.6, fib: 330},
    ctx: {sex: 'M'},
    find: ['A normal INR and APTT in a patient who is fully anticoagulated', 'Anti-Xa activity 1.8 IU/mL, calibrated for apixaban: that is a therapeutic to high level', 'Renal impairment, which prolongs the effect'],
    dx: 'Apixaban anticoagulation. Routine clotting screens are unreliable for the direct oral anticoagulants.',
    why: 'The PT and APTT can be normal at drug levels that cause serious bleeding. A drug-calibrated anti-Xa assay measures the Xa inhibitors, and a thrombin time or dilute thrombin time measures dabigatran: a normal thrombin time excludes dabigatran entirely. Timing of the last dose and renal function matter as much as any assay.',
    tx: ['axamonitor', 'andexanet', 'pcc', 'organs'], bad: ['vitk', 'ffponly', 'idaruc'], smear: 'normo',
    next: [['Now', 'Ask when the last dose was and check renal function, then the drug-specific assay if the laboratory has one.'], ['Head injury', 'Image early. Reversal with andexanet or four-factor prothrombin complex concentrate for life-threatening bleeding.'], ['Wrong answers', 'Vitamin K does nothing, plasma does nothing, and idarucizumab only reverses dabigatran.'], ['Day 2', 'Restart timing is a balance between the bleed and the reason for anticoagulation.']]});

  add('Clotting tests that mislead', {id: 'hep_resist', n: 'The APTT will not come up on heparin', sex: 'M', age: 55,
    story: 'A 55-year-old man (preschool teacher) with a PE is on an unfractionated heparin infusion at 2800 units an hour and the APTT is still subtherapeutic. The registrar keeps increasing the rate.',
    L: {aptt: 44, axa: 0.62, fib: 780, crp: 220, plt: 480, hgb: 10.8, rbc: 3.7, dd: 8.0, alb: 2.6},
    man: ['rbc'], ctx: {sex: 'M'},
    find: ['APTT apparently subtherapeutic while the anti-Xa level is already therapeutic at 0.62', 'A huge acute phase response: fibrinogen 780, factor VIII high, CRP 220', 'Rising dose with no change in APTT'],
    dx: 'Apparent heparin resistance from a raised factor VIII and fibrinogen shortening the APTT, not from a lack of heparin.',
    why: 'The APTT is shortened by high factor VIII and fibrinogen, so it underestimates heparin in inflammation. Switch to anti-Xa monitoring: here the patient is already anticoagulated and further dose increases would cause bleeding. True antithrombin deficiency is the other cause, and it is far rarer.',
    tx: ['axamonitor', 'organs', 'lmwh'], bad: ['hep', 'ffponly'], smear: 'normo',
    next: [['Now', 'Measure anti-Xa and stop increasing the rate.'], ['6 h', 'Monitor with anti-Xa in any patient whose APTT and clinical picture disagree.'], ['Day 1', 'Check antithrombin if anti-Xa is also low despite big doses.'], ['Alternative', 'Low molecular weight heparin avoids the problem entirely in most patients.']]});
})();
