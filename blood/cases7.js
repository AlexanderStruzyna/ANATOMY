// A seventh set of cases (2026-12-22): gaps found in the missing-case sweep. CAR-T cytokine release, lymphoma,
// contaminated platelets, delayed hemolytic reaction, transfusion-associated and acute graft-versus-host disease,
// factor V Leiden, myelodysplasia, parvovirus aplastic crisis, methotrexate toxicity, and three skin emergencies
// (cellulitis, Stevens-Johnson/TEN, skin failure in shock), which have no simulator of their own.
// US English and US units (glucose in mg/dL). Guidance: ASTCT CRS/ICANS grading (2019), AABB transfusion reactions,
// ASH VTE and thrombophilia testing (2023), IWG/NCCN MDS, FDA glucarpidase label, IDSA skin infection (2014).
(function () {
  const C = window.BCASES, TX = window.BTX; if (!C || !TX) return;
  const G = window.BGROUPS;
  ['Skin in acute illness'].forEach(g => { if (!G.includes(g)) G.push(g); });
  const add = (g, o) => { if (!C.some(c => c.id === o.id)) { o.g = g; C.push(o); } };
  const T = (k, n, grp, o) => { if (!TX[k]) TX[k] = Object.assign({k, n, grp}, o); };

  // ---- treatments these cases need ----
  T('tociliz', 'Tocilizumab 8 mg/kg IV (maximum 800 mg)', 'Specific', {d: 'Blocks the interleukin-6 receptor: the main driver of cytokine release after CAR-T cells.', eff: {crp: -120, lac: -1.4, ferr: -1500}, t: 480,
    note: 'Can be repeated after 8 hours if there is no response. Fever and pressure often improve within hours. It does not treat neurotoxicity (ICANS), which needs a steroid.'});
  T('dexCRS', 'Dexamethasone 10 mg IV every 6 hours', 'Specific', {d: 'For cytokine release that does not settle with tocilizumab, and for any neurotoxicity of grade 2 or higher.', eff: {crp: -60, ferr: -1200}, t: 720,
    note: 'A short course does not seem to weaken the CAR-T response. Check blood glucose and restart infection screening.'});
  T('iceScore', 'Neurotoxicity (ICE) score every 8 to 12 hours', 'Test', {d: 'Ten points: orientation, naming, following a command, writing a sentence, counting back from 100 by 10.', t: 20,
    note: 'A change in handwriting is often the first sign of ICANS. Scores of 7 to 9 are grade 1, 3 to 6 grade 2, 0 to 2 grade 3. Seizures or coma raise the grade.'});
  T('nodebx', 'Excisional lymph node biopsy and PET-CT', 'Test', {d: 'The whole node shows the architecture that names the lymphoma; the scan gives the stage.', t: 1440,
    note: 'Fine needle aspiration alone is not enough for a first diagnosis. Avoid steroids before the biopsy unless the airway or the superior vena cava is threatened.'});
  T('rchop', 'Rituximab-based chemotherapy (R-CHOP or pola-R-CHP)', 'Specific', {d: 'Six cycles, every 3 weeks: cures about 6 in 10 with diffuse large B-cell lymphoma.', eff: {ldh: -420, uric: -3, crp: -40, lymph: -4}, t: 4320,
    note: 'Before the first dose: hepatitis B and HIV tests, an echocardiogram (doxorubicin), fertility advice, and tumor lysis prevention.'});
  T('returnbag', 'Send the bag and tubing back to the blood bank', 'Transfusion', {d: 'Gram stain and culture of the bag, plus repeat compatibility testing. Other products from the same donor are pulled.', t: 30,
    note: 'The same donation may be hanging in another room right now. Call at once.'});
  T('sepsisabx', 'Vancomycin plus an antipseudomonal beta-lactam now', 'Infection', {d: 'Covers skin staphylococci (the usual in platelets) and gram-negative rods (the usual in red cells).', eff: {pct: -9, crp: -30, wbc: -4, lac: -2}, t: 360,
    note: 'Start within the hour, after blood cultures from the opposite arm.'});
  T('antigenneg', 'Antigen-negative red cells, only if needed', 'Transfusion', {d: 'The laboratory names the new antibody and finds units without that antigen.', eff: {hgb: 1.1, hct: 3}, t: 180,
    note: 'Enter the antibody in the permanent record and give the patient a card: antibodies fade from tests but the memory cells do not.'});
  T('irradiated', 'Irradiated blood products from now on', 'Prevention', {d: 'Irradiation (or pathogen reduction) stops donor lymphocytes from dividing.', t: 10,
    note: 'Needed for stem cell transplant, Hodgkin lymphoma, purine analogs, products from relatives, HLA-matched products, fetuses and severe inherited immune deficiency. Leukocyte filters alone are not enough.'});
  T('gvhdster', 'Methylprednisolone 2 mg/kg a day', 'Specific', {d: 'First treatment for acute graft-versus-host disease of grade 2 or higher.', eff: {tbili: -2.2, alp: -120, crp: -30}, t: 4320,
    note: 'No better by day 5 to 7, or worse by day 3: steroid-refractory. Add ruxolitinib. Continue the calcineurin inhibitor and check its level.'});
  T('ruxo', 'Ruxolitinib for steroid-refractory disease', 'Specific', {d: 'JAK inhibitor: about 6 in 10 respond by day 28.', eff: {tbili: -1.4, plt: -20}, t: 10080,
    note: 'Lowers platelets and reactivates cytomegalovirus: weekly CMV PCR and blood counts.'});
  T('aprc', 'Genetic test: factor V Leiden and prothrombin G20210A', 'Test', {d: 'A DNA test: reliable during a clot and on blood thinners, unlike protein C, S and antithrombin levels.', t: 2880,
    note: 'Test only if the answer changes something. One copy of factor V Leiden raises the first-clot risk about 4-fold but the recurrence risk only slightly.'});
  T('stopest', 'Stop the estrogen pill; offer a non-estrogen method', 'Prevention', {d: 'A progestin-only pill, implant or IUD does not carry the same clot risk.', t: 1440,
    note: 'Factor V Leiden plus an estrogen pill raises the risk about 15 to 30-fold. Contraception can be continued while on an anticoagulant to prevent heavy bleeding, then switched.'});
  T('azacit', 'Azacitidine (hypomethylating drug)', 'Specific', {d: 'Higher-risk myelodysplasia: improves counts and delays change to leukemia.', eff: {hgb: 1.2, plt: 40, neut: 10}, t: 129600,
    note: 'Counts often fall first; judge the response after 4 to 6 cycles. A stem cell transplant is the only cure.'});
  T('luspat', 'Luspatercept or an erythropoietin drug', 'Specific', {d: 'For anemia in lower-risk myelodysplasia, to reduce transfusions.', eff: {hgb: 1.6, hct: 5}, t: 60480,
    note: 'Erythropoietin works best when the blood level is under 200 to 500 mU/mL. Luspatercept is a good first choice with ring sideroblasts.'});
  T('parvopcr', 'Parvovirus B19 PCR; droplet precautions', 'Test', {d: 'The virus infects red cell precursors through the P antigen and stops production for 7 to 10 days.', t: 240,
    note: 'Contagious at this stage. Keep pregnant staff and visitors away: it causes severe fetal anemia.'});
  T('simplerbc', 'Red cell transfusion in small volumes', 'Blood products', {d: 'Matched red cells in small, slow aliquots, to a hemoglobin near the usual level.', eff: {hgb: 3.4, hct: 10, lac: -1.4, bnp: -120}, t: 240,
    note: 'Severe slow-onset anemia: give 4 to 5 mL/kg over 4 hours to avoid fluid overload. Do not go above the usual baseline in sickle cell disease.'});
  T('leucov', 'Leucovorin (folinic acid) 15 mg/m² or more every 6 hours', 'Specific', {d: 'Goes around the enzyme that methotrexate blocks, so the marrow and gut lining can divide again.', eff: {neut: 24, wbc: 1.6, plt: 60}, t: 5760,
    note: 'Start at once, without waiting for a level. The level can be undetectable in low-dose toxicity. Folic acid is not a substitute.'});
  T('stopmtx', 'Stop methotrexate and what blocks its removal', 'Safety', {d: 'Hold methotrexate, trimethoprim-sulfamethoxazole, NSAIDs and proton pump inhibitors.', t: 30,
    note: 'Trimethoprim-sulfamethoxazole with methotrexate is a classic lethal pair: both block folate, and one keeps the other in the body.'});
  T('markedge', 'Mark the edge, elevate the leg, reassess at 48 hours', 'Supportive', {d: 'The redness often spreads for the first day even when the antibiotic is right.', t: 30,
    note: 'Pain out of proportion, blisters, gas, numb skin or shock: this is not cellulitis. Call the surgeon for necrotizing infection.'});
  T('cefaz', 'Cefazolin 2 g IV every 8 hours', 'Infection', {d: 'Streptococci cause most cellulitis without pus. Cefazolin also covers methicillin-sensitive S. aureus.', eff: {crp: -70, wbc: -5, pct: -0.6}, t: 2880,
    note: 'Add vancomycin only with pus, a penetrating wound, known MRSA, IV drug use or sepsis. Five days is enough if it is improving.'});
  T('stopculprit', 'Stop the culprit drug and every non-essential one', 'Safety', {d: 'The day it is stopped matters: each day earlier lowers the risk of death.', t: 10,
    note: 'Usual culprits, 4 to 28 days after the start: sulfa antibiotics, allopurinol, lamotrigine, carbamazepine, phenytoin, nevirapine, oxicam NSAIDs. Lifelong avoidance of the drug and its relatives.'});
  T('burncare', 'Burn center or ICU: non-stick dressings, warm room', 'Supportive', {d: 'Leave detached skin in place as a dressing. Avoid tape, adhesive electrodes and automated cuffs on bare skin.', eff: {lac: -1, na: 2, cr: -0.4}, t: 1440,
    note: 'Room at 82 to 90 °F, fluids at about two thirds of a burn formula, early tube feeding. No preventive antibiotics.'});
  T('eyeurgent', 'Ophthalmology today, then daily', 'Supportive', {d: 'Lubricants, steroid drops and removal of membranes; amniotic membrane in severe cases.', t: 120,
    note: 'Eye scarring is the commonest lasting harm. Ask gynecology or urology to look too: genital scarring is preventable.'});
  T('etanercept', 'Etanercept 50 mg once, or cyclosporine 3 to 5 mg/kg a day', 'Specific', {d: 'Immune treatment for active Stevens-Johnson/TEN: the evidence is still limited.', eff: {crp: -40}, t: 1440,
    note: 'Small trials and cohorts suggest fewer deaths. IVIG alone is no longer favored. Decide with dermatology or the burn center.'});
  T('offload', 'Offload, reposition small and often, foam dressings', 'Supportive', {d: 'Air-redistribution surface, heels off the bed, small shifts when a full turn is not tolerated.', t: 60,
    note: 'Look under devices and dressings twice a day. Document size, depth and color with a photograph.'});
  T('perfuse', 'Restore perfusion and wean the vasopressors', 'Specific', {d: 'Treat the cause of shock; keep the lowest dose that holds a MAP of 65.', eff: {lac: -2.6, cr: -0.6}, t: 720,
    note: 'The skin receives least when norepinephrine and vasopressin are high. No dressing makes up for missing blood flow.'});

  // ---- blood and immune ----
  add('Immune', {id: 'crs', sc: {s: [], k: 'inflam'}, n: 'Cytokine release syndrome 3 days after CAR-T cells', sex: 'M', age: 54,
    story: 'A 54-year-old high school coach with relapsed large B-cell lymphoma was given CAR-T cells 3 days ago. Tonight he has a temperature of 103.8 °F (39.9 °C), BP 84/46 after 1 liter of fluid, and needs 3 L of oxygen. He is alert and writes his name neatly.',
    L: {rbc: 2.67, wbc: 0.4, neut: 20, lymph: 60, hgb: 8.1, hct: 24, plt: 41, crp: 214, ferr: 6800, ldh: 640, fib: 182, dd: 3.8, pct: 0.9, lac: 3.1, cr: 1.4, bun: 24, na: 133, k: 3.6, hco3: 20, alb: 2.8, ast: 88, alt: 74, tbili: 1.1, inr: 1.3, trop: 24},
    man: ['rbc'], ctx: {sex: 'M'},
    find: ['Fever plus low pressure plus low-flow oxygen after CAR-T cells: cytokine release syndrome, grade 2 (fluids and low-flow oxygen) or 3 once he needs a vasopressor',
      'CRP 214 and ferritin 6,800: both track interleukin-6',
      'White cells 0.4: he has no neutrophils, so sepsis looks identical and must be treated at the same time',
      'Fibrinogen 182 and falling: check it twice a day. Under 150 with bleeding needs cryoprecipitate'],
    dx: 'Cytokine release syndrome after CAR-T cell therapy (with neutropenic sepsis not excluded).',
    why: 'The CAR-T cells recognize CD19 on the B cells, multiply and release interferon gamma and other signals. These wake up macrophages, which release interleukin-6 and interleukin-1. The vessels dilate and leak, and the liver makes CRP and ferritin. It usually starts 1 to 7 days after the infusion. Neurotoxicity (ICANS) follows a few days later with trouble finding words, tremor and seizures. What else could it be? Neutropenic sepsis (always treat for it), a transfusion reaction, HLH (ferritin over 10,000, falling fibrinogen, big spleen), tumor lysis, or heart failure.',
    tx: ['cultures', 'abx', 'tociliz', 'pressor', 'iceScore', 'dexCRS'], bad: ['waitlab', 'morefluid'], smear: 'neutropenia',
    next: [['Now', 'Cultures and a broad antipseudomonal antibiotic within the hour. Tocilizumab 8 mg/kg. Norepinephrine rather than liters of fluid: his vessels leak.'],
      ['8 hours', 'Not better: second dose of tocilizumab plus dexamethasone 10 mg every 6 hours.'],
      ['Days 4 to 10', 'Neurotoxicity check every 8 to 12 hours. Dexamethasone for ICANS grade 2 or higher; levetiracetam for prevention in many centers.'],
      ['Later', 'Low antibody levels and low counts last for months: infection prevention, IVIG if IgG is low with infections.']]});

  add('Marrow', {id: 'dlbcl', sc: {s: [null, 'tls'], k: 'tumor'}, n: 'Lymphoma: drenching sweats, a neck mass and a swollen face', sex: 'F', age: 47,
    story: 'A 47-year-old landscape contractor has had night sweats that soak the sheets, 19 pounds of weight loss and a rubbery lump above her left collarbone for 6 weeks. For 4 days her face has been puffy in the morning and her neck veins stay full. Chest X-ray shows a wide mediastinum.',
    L: {rbc: 3.81, wbc: 9.8, neut: 78, lymph: 10, hgb: 10.4, hct: 32, mcv: 84, plt: 412, ldh: 786, uric: 8.9, ca: 10.6, alb: 3.1, crp: 88, ferr: 620, cr: 1.0, bun: 18, k: 4.4, phos: 4.4, alp: 148, ast: 34, alt: 28, na: 138},
    man: ['rbc'], ctx: {sex: 'F'},
    find: ['LDH 786 with a normal liver: fast cell turnover, and part of the prognostic score',
      'Uric acid 8.9 before any treatment: at risk of tumor lysis',
      'Blood count nearly normal: lymphoma lives in the nodes, so a normal count never excludes it',
      'Mild anemia with a high ferritin: anemia of inflammation'],
    dx: 'Diffuse large B-cell lymphoma with superior vena cava obstruction.',
    why: 'A mature B cell picks up mutations that keep it dividing and stop it from dying. The growing node presses on what is next to it: here the superior vena cava, so blood from the head backs up. Fever, night sweats and weight loss ("B symptoms") come from cytokines. The biopsy names the type: Hodgkin lymphoma (Reed-Sternberg cells) and the many non-Hodgkin lymphomas are treated very differently. What else could it be? Hodgkin lymphoma, tuberculosis, metastatic cancer, sarcoidosis, thymoma or germ cell tumor (send AFP and hCG), HIV or mononucleosis.',
    tx: ['nodebx', 'hydrate', 'rasburicase', 'rchop'], bad: ['steroid', 'ironiv'], smear: 'normo',
    next: [['Now', 'Head up. Stridor, confusion or fainting means the airway or brain is at risk: stent or urgent treatment before the biopsy. Otherwise biopsy first.'],
      ['Day 1 to 3', 'Excisional or core biopsy, PET-CT, hepatitis B, HIV, echocardiogram. Start allopurinol or give rasburicase, and IV fluids.'],
      ['First cycle', 'Potassium, phosphate, calcium, uric acid and creatinine every 6 to 8 hours for 2 days: tumor lysis.'],
      ['6 cycles', 'PET-CT at the end. If it returns: CAR-T cells or a stem cell transplant.']]});

  add('Transfusion', {id: 'septic_plt', sc: {s: [null, 'neut'], k: 'infect'}, n: 'Rigors and shock during a platelet transfusion: contaminated platelets', sex: 'M', age: 36,
    story: 'A 36-year-old carpenter with acute leukemia is getting platelets for a count of 9. Forty minutes in he has a violent chill, a temperature of 104.2 °F (40.1 °C), which is 5.4 °F (3 °C) above his level before, vomiting and BP 74/38. His urine is clear yellow.',
    L: {rbc: 2.78, wbc: 0.9, neut: 12, band: 6, hgb: 8.3, hct: 25, plt: 13, pct: 22, crp: 96, lac: 5.8, ph: 7.27, pco2: 30, hco3: 14, cr: 1.5, bun: 22, k: 4.3, na: 138, inr: 1.5, fib: 260, dd: 4.2, ldh: 310, tbili: 1.0, hapto: 160},
    man: ['rbc'], ctx: {sex: 'M', abg: true, dat: 'neg'},
    find: ['Rise of more than 3.6 °F (2 °C) with shock: bacteria in the bag until proven otherwise',
      'Direct antiglobulin test negative, haptoglobin 160 and clear urine: not a hemolytic reaction',
      'Lactate 5.8 and procalcitonin 22: septic shock',
      'Platelets hardly rose (9 to 13): consumed, as expected in sepsis'],
    dx: 'Septic transfusion reaction from bacterially contaminated platelets.',
    why: 'Platelets are stored at room temperature (68 to 75 °F) with gentle shaking for 5 to 7 days: ideal for bacteria. A few skin bacteria from the donor\'s arm multiply into millions. Coagulase-negative staphylococci and S. aureus are the usual germs. Red cells are kept cold, so contamination is rarer but the germs are worse (Yersinia, Serratia). What else could it be? Acute hemolytic reaction (red urine, positive antiglobulin test), a febrile non-hemolytic reaction (smaller rise, normal pressure), TRALI or anaphylaxis (breathing first, no fever or hives), or his own neutropenic sepsis starting by chance.',
    tx: ['stoptx', 'returnbag', 'cultures', 'sepsisabx', 'crystalloid', 'noradrenaline'], bad: ['continue', 'waitlab', 'parac'], smear: 'toxic',
    next: [['Now', 'Stop the platelets, keep the line open with new tubing, check the label, call the blood bank and send back the bag with the tubing.'],
      ['Within the hour', 'Blood cultures from the other arm, vancomycin plus cefepime or meropenem, fluids and norepinephrine.'],
      ['Same day', 'Gram stain of the bag. The blood bank pulls the red cells and plasma from the same donor. A death must be reported to the FDA.'],
      ['Prevention', 'Large-volume delayed sampling or pathogen reduction, looking at the bag before it is hung, and staying with the patient for the first 15 minutes.']]});

  add('Transfusion', {id: 'dhtr', sc: {s: ['haemolysis', 'bili'], tx: 0}, n: 'Yellow and anemic again 8 days after surgery: delayed hemolytic transfusion reaction', sex: 'F', age: 62,
    story: 'A 62-year-old mother of four, a retired postal worker, had 2 units of red cells during a hip replacement 8 days ago. Her hemoglobin was 10.2 g/dL when she went home. She is back with tiredness, a low fever and yellow eyes. The wound is dry, with no swelling. The crossmatch before surgery was negative.',
    L: {rbc: 2.39, hgb: 7.4, hct: 22, mcv: 92, retic: 6.8, ldh: 540, tbili: 3.6, dbili: 0.5, hapto: 10, wbc: 9.8, plt: 310, cr: 0.9, bun: 20, k: 4.4, alt: 24, ast: 46, alp: 96, crp: 38, inr: 1.0},
    man: ['rbc'], ctx: {sex: 'F', dat: 'pos'},
    find: ['Hemoglobin back to where it was before the transfusion, without bleeding',
      'Unconjugated bilirubin, LDH up, haptoglobin low, reticulocytes up: hemolysis with a working marrow',
      'Direct antiglobulin test positive: new. The antibody screen now shows anti-Jk(a)',
      'Spherocytes on the film: the spleen is trimming coated cells'],
    dx: 'Delayed hemolytic transfusion reaction from an anti-Kidd (Jk a) antibody.',
    why: 'She made an antibody during a pregnancy decades ago. The level fell too low to be seen in the crossmatch. The transfusion woke up the memory B cells, and 3 to 14 days later the antibody coated the donor cells, which the spleen removed. Kidd antibodies are famous for hiding this way. What else could it be? Bleeding into the thigh (bilirubin can rise, but the antiglobulin test stays negative), warm autoimmune hemolytic anemia, a drug, a wound infection, a bile duct stone (conjugated bilirubin), or hyperhemolysis in sickle cell disease, where the patient\'s own cells are destroyed too and more blood makes it worse.',
    tx: ['bank', 'dat', 'antigenneg', 'monitorhgb', 'folate2'], bad: ['steroid', 'source'], smear: 'sphero',
    next: [['Now', 'Tell the blood bank, repeat the antibody screen and antiglobulin test, and identify the antibody.'],
      ['Next days', 'Most need no treatment. Follow hemoglobin, creatinine and potassium. Transfuse antigen-negative units only for symptoms.'],
      ['For life', 'Record the antibody, give a card or bracelet, and always tell the next hospital.']]});

  add('Immune', {id: 'agvhd', sc: {s: [], k: 'inflam'}, n: 'Rash, green diarrhea and jaundice after a stem cell transplant: graft-versus-host disease', sex: 'M', age: 29,
    story: 'A 29-year-old software tester had a stem cell transplant from an unrelated donor 27 days ago for leukemia. The new marrow took on day 17. For 3 days he has had an itchy red rash on his palms, soles and ears, and since yesterday 1.4 liters of watery green diarrhea with cramps.',
    L: {rbc: 3.0, wbc: 3.4, neut: 72, eos: 9, lymph: 8, hgb: 9.1, hct: 27, plt: 62, tbili: 4.6, dbili: 3.7, alp: 312, alt: 66, ast: 58, alb: 2.4, crp: 54, cr: 1.2, bun: 28, na: 134, k: 3.0, mg: 1.3, hco3: 18, cl: 108, lac: 1.4, inr: 1.2},
    man: ['rbc'], ctx: {sex: 'M'},
    find: ['Skin, gut and bile ducts: the three targets of acute graft-versus-host disease',
      'Bilirubin 4.6, mostly conjugated, with a raised alkaline phosphatase: small bile ducts are attacked',
      'Potassium 3.0, bicarbonate 18 and albumin 2.4: salt and protein lost in the diarrhea',
      'Grade 3: over 1 liter of stool a day or bilirubin 3 to 15 mg/dL'],
    dx: 'Acute graft-versus-host disease, grade 3 (skin, gut and liver).',
    why: 'Chemotherapy injures the gut lining and lets bacterial products through. That wakes up antigen-presenting cells, and T cells from the donor see the patient\'s tissue as foreign. They attack rapidly dividing lining cells: skin, crypts of the gut and small bile ducts. A related and nearly always fatal form follows a <b>transfusion</b>: donor lymphocytes that were not irradiated attack the marrow too, 1 to 6 weeks later. What else could it be? CMV colitis, Clostridioides difficile, a drug rash, blocked liver veins (weight gain, tender liver, early), drug injury from the calcineurin inhibitor or azole, bacterial infection.',
    tx: ['scope', 'gvhdster', 'krep2', 'mgrep', 'ruxo', 'irradiated'], bad: ['waitlab', 'vaccines'], smear: 'eos',
    next: [['Now', 'Biopsy of skin and colon, stool for C. difficile, CMV PCR. Do not wait for the pathology in a clear case.'],
      ['Day 0', 'Methylprednisolone 2 mg/kg a day. Bowel rest, fluids, potassium and magnesium, IV nutrition if needed. Prevent mold, Pneumocystis and CMV.'],
      ['Day 3 to 7', 'Worse by day 3 or no better by day 7: add ruxolitinib.'],
      ['Later', 'Taper over 6 to 8 weeks. Chronic disease (dry eyes and mouth, tight skin, lung scarring) can follow after day 100.']]});

  add('Clotting', {id: 'fvl', sc: {s: ['cascade', 'lysis'], tx: 0}, n: 'Leg clot at 24 on the birth control pill: factor V Leiden', sex: 'F', age: 24,
    story: 'A 24-year-old flight attendant has had a swollen, aching left calf for 2 days, starting after a 12-hour flight. She began a combined birth control pill 4 months ago. Her mother had a clot in pregnancy. Ultrasound shows a clot in the left popliteal and femoral veins. She breathes normally.',
    L: {rbc: 4.33, hgb: 13.2, hct: 39, wbc: 7.8, plt: 268, dd: 4.6, pt: 12, inr: 1.0, aptt: 27, fib: 390, cr: 0.7, bun: 10, crp: 14, alb: 4.0, trop: 3, bnp: 18},
    man: ['rbc'], ctx: {sex: 'F', age: 24},
    find: ['Clotting times are normal: routine tests never find an inherited clotting tendency',
      'Normal troponin and BNP: no strain on the heart',
      'D-dimer adds nothing once the ultrasound is positive',
      'Activated protein C resistance or the gene test shows one copy of factor V Leiden'],
    dx: 'Deep vein thrombosis provoked by an estrogen pill and a long flight, with one copy of factor V Leiden.',
    why: 'Activated protein C switches clotting off by cutting factor V. In factor V Leiden one building block is changed (R506Q), so the cut fails and thrombin keeps being made. About 1 in 20 white Americans carry one copy, and fewer in other groups. Most never clot: it usually takes a second push such as estrogen, pregnancy, surgery or a long time sitting still. What else could it be? Prothrombin G20210A, antithrombin, protein C or S deficiency (levels are misleading during a clot or on warfarin), antiphospholipid syndrome (the one that changes the drug choice), May-Thurner compression of the left iliac vein, cancer in older patients.',
    tx: ['doacaps', 'stopest', 'aprc', 'doppler'], bad: ['lytic0', 'warfalone', 'ffp'], smear: 'normo',
    next: [['Now', 'Apixaban or rivaroxaban as an outpatient. Walk. No bed rest.'],
      ['3 months', 'Provoked by estrogen: stop after 3 to 6 months. One copy of factor V Leiden alone is not a reason to continue for life.'],
      ['Later', 'No estrogen. Preventive heparin after birth and often in pregnancy. Move and hydrate on long flights.'],
      ['Family', 'Testing relatives is optional: useful mainly for women deciding about estrogen or pregnancy.']]});

  add('Marrow', {id: 'mds', sc: {s: ['marrow'], tx: 0}, n: 'Tired at 76 with large red cells and low counts: myelodysplastic syndrome', sex: 'M', age: 76,
    story: 'A 76-year-old retired pipefitter has been getting more tired for 8 months. He bruises easily and had two skin infections this year. He eats well and has two beers a week. He had chemotherapy for bladder cancer 7 years ago. B12, folate and thyroid tests are normal.',
    L: {rbc: 2.31, hgb: 8.2, hct: 25, mcv: 108, rdw: 18.4, retic: 0.8, wbc: 2.6, neut: 32, lymph: 58, mono: 8, blast: 2, plt: 71, b12: 512, fol: 11, tsh: 2.1, ferr: 540, ldh: 240, hapto: 110, tbili: 0.8, cr: 1.1},
    man: ['rbc'], ctx: {sex: 'M', age: 76},
    find: ['Three low cell lines with large red cells and a low reticulocyte count: the marrow is failing',
      'B12, folate, thyroid and alcohol do not explain it',
      'Film: neutrophils with two-lobed nuclei and few granules (pseudo-Pelger-Huët)',
      'Blasts 2% in blood: with 5 to 9% in the marrow this is a higher-risk type'],
    dx: 'Myelodysplastic syndrome with increased blasts, probably related to earlier chemotherapy.',
    why: 'A blood stem cell collects mutations (SF3B1, TET2, ASXL1, TP53) and its offspring take over the marrow. The marrow is full but the cells are badly made and die before they leave: full marrow, empty blood. Over time blasts build up, and about 1 in 3 patients go on to acute myeloid leukemia (20% blasts, or 10% with certain mutations). What else could it be? B12, folate or copper deficiency, alcohol, hypothyroidism, liver disease, drugs (methotrexate, valproate, azathioprine), HIV, aplastic anemia (empty marrow), large granular lymphocyte leukemia.',
    tx: ['marrow', 'genetic', 'prbc', 'azacit', 'luspat'], bad: ['b12im', 'ironiv', 'steroid'], smear: 'mds',
    next: [['Now', 'Marrow biopsy with chromosomes and a gene panel. Check copper and HIV. Transfuse for symptoms, usually under 7 to 8 g/dL.'],
      ['Weeks', 'Score the risk (IPSS-M). Lower risk: erythropoietin drug or luspatercept; lenalidomide for deletion 5q. Higher risk: azacitidine, and discuss a transplant if fit.'],
      ['Always', 'Fever with a neutrophil count under 500/µL is an emergency: antibiotics within the hour.'],
      ['Long term', 'After 20 or more units of red cells, check for iron overload.']]});

  add('Anemia', {id: 'aplcrisis', sc: {s: ['sickle', 'marrow'], tx: 0}, n: 'Sickle cell disease with no reticulocytes: aplastic crisis from parvovirus', sex: 'F', age: 9,
    story: 'A 9-year-old girl with sickle cell disease has had a fever and headache for 4 days and is now pale, breathless and too tired to stand. Two classmates had a "slapped cheek" rash last week. She has no unusual pain, and her spleen cannot be felt.',
    L: {rbc: 1.4, hgb: 4.1, hct: 12, mcv: 86, retic: 0.2, wbc: 9.4, plt: 214, tbili: 1.9, ldh: 380, hapto: 10, cr: 0.4, bun: 9, lac: 3.4, bnp: 210, crp: 22, k: 4.1},
    man: ['rbc'], ctx: {sex: 'F', age: 9, child: true},
    find: ['Hemoglobin 4.1 (her usual is 8.0) with reticulocytes 0.2%: production has stopped. In sickle cell disease they should be 5 to 15%',
      'White cells and platelets normal: only the red cell line is hit',
      'Bilirubin no higher than usual: this is not extra hemolysis',
      'Raised BNP and lactate: the heart is working at its limit'],
    dx: 'Transient aplastic crisis from parvovirus B19 in sickle cell disease.',
    why: 'Parvovirus B19 enters red cell precursors through the P antigen and kills them for 7 to 10 days. A healthy person hardly notices, because red cells live 120 days. Sickled cells live 10 to 20 days, so the hemoglobin falls by about 1 g/dL a day. The same happens in hereditary spherocytosis and thalassemia. In people with a weak immune system the infection does not clear (pure red cell aplasia, treated with IVIG). What else could it be? Splenic sequestration (big spleen, platelets low, reticulocytes HIGH), hyperhemolysis after a transfusion, folate deficiency, a drug, leukemia.',
    tx: ['parvopcr', 'crossmatch', 'simplerbc', 'o2', 'folate2'], bad: ['exchange', 'fluids3', 'ironiv'], smear: 'sickle',
    next: [['Now', 'Single room, droplet precautions. Red cells in small slow portions, matched for C, E and K antigens, to about her usual level.'],
      ['Days 7 to 10', 'The reticulocytes come back with a rush, often with nucleated red cells in the film. Then no more blood is needed.'],
      ['Family', 'Check brothers and sisters with sickle cell disease: they are often infected at the same time. Immunity is lifelong.']]});

  add('Poisoning and envenoming', {id: 'mtxtox', sc: {s: ['marrow'], tx: 0}, n: 'Mouth sores and no white cells on weekly methotrexate: methotrexate toxicity', sex: 'F', age: 71,
    story: 'A 71-year-old retired seamstress takes methotrexate for rheumatoid arthritis. After a pharmacy change she has taken 15 mg every day for 9 days instead of once a week. She was also given trimethoprim-sulfamethoxazole for a bladder infection. Her mouth is covered in ulcers and she has a fever of 101.8 °F (38.8 °C).',
    L: {rbc: 2.26, wbc: 0.8, neut: 18, lymph: 74, hgb: 7.9, hct: 24, mcv: 106, plt: 22, retic: 0.3, cr: 2.3, bun: 48, k: 4.9, hco3: 18, alt: 142, ast: 118, tbili: 1.4, crp: 188, pct: 3.6, lac: 2.4, alb: 2.9, fol: 5, b12: 380, uric: 7.8},
    man: ['rbc'], ctx: {sex: 'F'},
    find: ['Neutrophils about 140/µL with fever: neutropenic sepsis until proven otherwise',
      'All cell lines low with a low reticulocyte count: the marrow has stopped',
      'Creatinine 2.3: methotrexate leaves through the kidneys, so it stays and does more harm',
      'High MCV: DNA cannot be made for lack of folate'],
    dx: 'Low-dose methotrexate toxicity from daily dosing, worsened by trimethoprim-sulfamethoxazole and kidney injury.',
    why: 'Methotrexate blocks dihydrofolate reductase, so cells cannot recycle folate to build DNA. Tissue that divides fast suffers first: marrow, mouth and gut lining. Inside cells it is turned into a form that stays for weeks, so a <b>normal blood level does not exclude toxicity</b>. Weekly dosing taken daily is a well-known fatal medication error. What else could it be? Neutropenic sepsis from another drug, aplastic anemia, acute leukemia, B12 or folate deficiency, herpes stomatitis, Stevens-Johnson syndrome.',
    tx: ['stopmtx', 'leucov', 'cultures', 'abx', 'gcsf', 'fluids', 'plt'], bad: ['folate', 'nsaid', 'waitlab'], smear: 'neutropenia',
    next: [['Now', 'Stop it. Leucovorin at once and every 6 hours. Cultures and an antipseudomonal beta-lactam within the hour.'],
      ['Days', 'Fluids with bicarbonate to keep urine pH over 7. Follow creatinine, counts and liver tests daily. Continue leucovorin until the counts recover.'],
      ['High-dose methotrexate with kidney failure', 'Glucarpidase 50 units/kg cuts the blood level by over 95% in minutes. Dialysis works less well. Leucovorin must be given at least 2 hours apart from it.'],
      ['Prevention', 'Write "once a WEEK on Monday" with the reason. Order sets that refuse a daily dose. Folic acid on the other days. Never combine it with trimethoprim.']]});

  // ---- skin ----
  add('Skin in acute illness', {id: 'cellulitis', sc: {s: [null, 'neut'], k: 'infect'}, n: 'Hot red leg: cellulitis or something worse?', sex: 'M', age: 59,
    story: 'A 59-year-old mail carrier with athlete\'s foot and old leg swelling woke with chills. His left shin is hot, red, swollen and tender, with a blurred edge, and it has spread a hand\'s width since the morning. There is no pus. Temperature 101.3 °F (38.5 °C), BP 128/76. Pain fits what you see; the skin has normal feeling.',
    L: {rbc: 4.67, wbc: 15.8, neut: 86, band: 5, hgb: 14.1, hct: 42, plt: 246, crp: 142, pct: 0.8, na: 138, cr: 1.0, bun: 17, glu: 118, lac: 1.3, ck: 124, hco3: 24, dd: 1.1, alb: 3.9},
    man: ['rbc'], ctx: {sex: 'M'},
    find: ['One leg, hot, tender, with fever and a high white count: true infection. Red on BOTH legs without fever is usually swollen veins (stasis dermatitis)',
      'Sodium, creatinine, glucose, CK and lactate all normal: a low-risk score for necrotizing infection (it can still be missed: watch the pain)',
      'No pus: streptococci far more often than staphylococci',
      'D-dimer 1.1: useless here, inflammation raises it. Ultrasound only if a clot is truly likely'],
    dx: 'Non-purulent cellulitis of the leg, most likely streptococcal.',
    why: 'Streptococci enter through a crack (here between the toes) and spread through the deep skin and fat. Their toxins and the body\'s response cause far more redness than there are bacteria, which is why cultures are usually negative and why redness can spread for a day after treatment starts. Damaged lymph vessels make it return. What else could it be? Stasis dermatitis, a deep vein clot, gout, contact allergy, an abscess (feel for it, use ultrasound), and the one never to miss: necrotizing fasciitis (pain beyond the redness, blisters, gas, gray skin, shock).',
    tx: ['markedge', 'cefaz', 'analgesia', 'doppler'], bad: ['vanc', 'waitlab', 'echinocandin'], smear: 'toxic',
    next: [['Now', 'Mark the edge with a pen and the time. Cefazolin IV because he has fever and fast spread; tablets (cephalexin) are enough in a well patient.'],
      ['24 to 48 hours', 'Less pain and fever by day 2. Spreading or worse: look for an abscess, a necrotizing infection, MRSA or a wrong diagnosis.'],
      ['Day 5', 'Stop if improving. Total 5 days, longer only if slow.'],
      ['Prevention', 'Treat the athlete\'s foot, use compression for the swelling, and consider daily penicillin V after 3 or more attacks a year.']]});

  add('Skin in acute illness', {id: 'sjsten', sc: {s: [], k: 'inflam'}, n: 'Skin peeling in sheets after a new drug: Stevens-Johnson syndrome and TEN', sex: 'F', age: 43,
    story: 'A 43-year-old elementary school principal started lamotrigine for bipolar disorder 18 days ago and raised the dose quickly. After 3 days of fever and sore eyes she has painful dusky spots over the trunk that blister. Gentle sideways pressure peels the skin off. Lips and eyes are raw. About 34% of her skin is detached.',
    L: {rbc: 4.33, wbc: 3.6, neut: 74, lymph: 12, hgb: 12.8, hct: 39, plt: 138, hco3: 18, glu: 262, bun: 34, cr: 1.4, na: 132, k: 3.4, phos: 1.9, alb: 2.6, crp: 126, pct: 0.7, lac: 2.6, alt: 96, ast: 88},
    man: ['rbc'], ctx: {sex: 'F'},
    find: ['Detached skin under 10% is Stevens-Johnson syndrome, 10 to 30% is overlap, over 30% is TEN',
      'SCORTEN counts age over 40, cancer, pulse over 120, detachment over 10%, BUN over 28 mg/dL, bicarbonate under 20 mEq/L and glucose over 252 mg/dL. She has at least 5: predicted mortality about 90% in the original score, lower with modern care',
      'Low sodium, albumin and phosphate: lost through the raw skin, as in a burn',
      'Procalcitonin low: not infected yet. Sepsis is the usual cause of death'],
    dx: 'Toxic epidermal necrolysis from lamotrigine.',
    why: 'The drug or its product fits into an HLA molecule on the skin cells. Cytotoxic T cells see it as foreign and release granulysin, which makes the whole epidermis die at once and lift off. It starts 4 to 28 days after a new drug. Some HLA types carry a high risk: HLA-B*15:02 with carbamazepine (test people with ancestry from Southeast Asia) and HLA-B*58:01 with allopurinol. What else could it be? Staphylococcal scalded skin (children, splits higher, mouth spared), DRESS (swollen face, eosinophils, liver, no peeling), pemphigus, graft-versus-host disease, a burn, erythema multiforme (target spots on hands, often after herpes).',
    tx: ['stopculprit', 'burncare', 'eyeurgent', 'analgesia', 'fluids', 'etanercept'], bad: ['rechallenge', 'waitlab'], smear: 'normo',
    next: [['Now', 'Stop lamotrigine and all recent drugs. Transfer to a burn center. Photograph and measure the detached area.'],
      ['First day', 'Fluids to a urine output of 0.5 mL/kg/h, warm room, non-stick dressings, feeding tube, eye doctor. Watch the airway: the lining of the trachea can peel too.'],
      ['Days', 'Daily cultures of suspicious skin; antibiotics only for real infection. Skin regrows in 2 to 3 weeks without grafts.'],
      ['Later', 'Eye follow-up for life. Written allergy to lamotrigine and to carbamazepine, phenytoin and oxcarbazepine. Screen for post-traumatic stress.']]});

  add('Skin in acute illness', {id: 'skinfail', sc: {s: [], k: 'ischemia'}, n: 'Purple sacrum on day 3 of shock: acute skin failure', sex: 'M', age: 67,
    story: 'A 67-year-old retired welder has septic shock from a perforated colon. On day 3 he is on norepinephrine and vasopressin, ventilated, with cool, mottled knees. Twelve hours after normal-looking skin, a large purple, butterfly-shaped area has appeared over his sacrum. He was turned every 2 hours on an air surface, and it is recorded.',
    L: {rbc: 2.89, wbc: 24.6, neut: 88, band: 14, hgb: 8.6, hct: 26, plt: 68, lac: 6.1, ph: 7.24, pco2: 34, hco3: 14, crp: 268, pct: 34, cr: 3.2, bun: 62, alb: 1.7, inr: 1.9, fib: 170, dd: 9.2, tbili: 3.4, ast: 640, alt: 512, glu: 196, na: 146, k: 5.0},
    man: ['rbc'], ctx: {sex: 'M', abg: true},
    find: ['Lactate 6.1 with kidney, liver and clotting failure: the skin is one more failing organ',
      'Albumin 1.7: severe inflammation and leaking vessels, not simply poor eating',
      'Sudden, large, purple, with irregular edges, during high-dose vasopressors: points to skin failure or deep tissue injury',
      'Platelets 68 with raised D-dimer: check fingers and toes too. Symmetrical purple toes suggest purpura fulminans or vasopressor ischemia'],
    dx: 'Acute skin failure over the sacrum during septic shock with multiple organ failure.',
    why: 'The skin normally gets about 5% of the cardiac output and gives it up first. In shock, vasopressors squeeze its vessels, clots block the small ones, and swelling widens the distance oxygen has to travel. Over a bone even normal pressure is then too much: the tissue dies from the inside out and the purple color appears 24 to 72 hours after the insult. It can happen in spite of perfect care, but that has to be shown, not assumed. What else could it be? A pressure injury from missed turning, deep tissue injury from the operating table, purpura fulminans, heparin or warfarin skin necrosis, calciphylaxis (kidney failure), necrotizing infection, moisture damage.',
    tx: ['perfuse', 'source', 'offload', 'feed'], bad: ['pressoronly', 'albumin'], smear: 'dic',
    next: [['Now', 'Treat the shock: source control, antibiotics, lowest vasopressor dose for a MAP of 65. Offload completely.'],
      ['Each shift', 'Look at sacrum, heels, ears, nose and under every device. Photograph and measure. Do not cut into intact purple skin.'],
      ['Days 3 to 7', 'It declares itself: some areas recover, others turn black and open. Feed 1.2 to 2 g/kg of protein a day.'],
      ['Family', 'Explain early that it is a sign of how ill he is. Healing follows the recovery of the other organs.']]});
})();
