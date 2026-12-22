// A sixth set of cases (2026-12-21): central line infections, a gap in the ICU infections seen through the laboratory.
// Staphylococcus aureus bacteremia from a central line, and candidemia in a patient on parenteral nutrition.
// US English and US units (glucose in mg/dL). Guidance: IDSA 2009 catheter-related bloodstream infection guideline
// (Mermel et al.), IDSA 2016 candidiasis guideline (Pappas et al.), 2026 Surviving Sepsis Campaign.
(function () {
  const C = window.BCASES, TX = window.BTX; if (!C || !TX) return;
  const G = window.BGROUPS;
  ['Line and device infections'].forEach(g => { if (!G.includes(g)) G.push(g); });
  const add = (g, o) => { if (!C.some(c => c.id === o.id)) { o.g = g; C.push(o); } };
  const T = (k, n, grp, o) => { if (!TX[k]) TX[k] = Object.assign({k, n, grp}, o); };

  T('lineout', 'Remove the central line (and culture the tip)', 'Infection', {d: 'Take out the infected catheter; place any new line at a fresh site, not over a wire.', eff: {pct: -6, crp: -30, wbc: -3, lac: -0.6}, t: 240,
    note: 'Always remove the line for Staphylococcus aureus, Candida, Pseudomonas, mycobacteria, a tunnel or pocket infection, septic shock, or bacteremia that persists after 72 hours of the right antibiotic. Exchanging over a guidewire keeps the infected tract.'});
  T('vanc', 'Vancomycin (dosed by AUC), then narrow to cefazolin if MSSA', 'Infection', {d: 'Covers MRSA until the susceptibilities return; switch to cefazolin or an antistaphylococcal penicillin for MSSA, which kill it faster.', eff: {pct: -5, crp: -40, wbc: -4}, t: 360,
    note: 'Vancomycin is inferior to cefazolin for methicillin-sensitive S. aureus. Target an AUC of 400 to 600 mg·h/L rather than troughs.'});
  T('repeatcx', 'Repeat blood cultures every 24 to 48 hours until negative', 'Test', {d: 'Day 1 of treatment is the first day of negative cultures, not the first dose.', t: 30,
    note: 'Persistent bacteremia beyond 72 hours means a focus that has not been removed: endocarditis, septic thrombophlebitis, an abscess, bone or a device.'});
  T('echo', 'Echocardiogram (transesophageal for S. aureus)', 'Test', {d: 'Looks for endocarditis, which changes the length of treatment from 2 to 6 weeks.', t: 60,
    note: 'Every adult with S. aureus bacteremia should have an echo; TEE is preferred unless the low-risk criteria are all met (no device, negative repeat cultures within 72 hours, no persistent fever, no signs of metastatic infection).'});
  T('echinocandin', 'Echinocandin (micafungin, caspofungin or anidulafungin)', 'Infection', {d: 'First choice for candidemia in an ICU patient; step down to fluconazole when stable and the species is susceptible.', eff: {pct: -2, crp: -30, wbc: -3, lac: -0.5}, t: 480,
    note: 'Treat for 14 days after the first negative blood culture and resolution of symptoms. Fluconazole alone is not enough for C. glabrata or C. krusei, and C. auris is often multi-resistant.'});
  T('eyeexam', 'Dilated eye exam by ophthalmology', 'Test', {d: 'Candida can seed the retina and vitreous without symptoms in a sedated patient.', t: 60,
    note: 'Examine within the first week of candidemia (after neutrophil recovery in neutropenic patients): endophthalmitis changes the drug and the duration.'});

  add('Line and device infections', {id: 'clabsi_sa', n: 'Fever and rigors with a red line site on day 9', sex: 'F', age: 63,
    story: 'A 63-year-old woman (a dental hygienist) with type 2 diabetes is on day 9 in the ICU after surgery for a perforated diverticulum. She had a right internal jugular central line placed on day 1. Tonight she had a shaking chill during a flush of the line, a temperature of 102.7 °F (39.3 °C), and the skin around the line is red and tender with a bead of pus.',
    L: {rbc: 3.22, wbc: 18.6, neut: 86, band: 9, lymph: 6, plt: 168, hgb: 9.6, hct: 29, ca: 8.2, crp: 196, pct: 8.4, lac: 2.6, glu: 238, cr: 1.3, bun: 26, na: 137, k: 4.1, hco3: 21, alb: 2.6, tbili: 0.9, inr: 1.2},
    man: ['rbc'], ctx: {sex: 'F'},
    find: ['Neutrophilia with bands and a procalcitonin of 8.4: a bacterial bloodstream infection',
      'Both culture sets positive within 12 hours, the line set positive more than 2 hours before the peripheral set: the catheter is the source (differential time to positivity)',
      'Gram-positive cocci in clusters: Staphylococcus aureus until proven otherwise, which can never be treated as a contaminant',
      'Glucose 238 mg/dL: stress and infection raise it, and high glucose helps staphylococci grow'],
    dx: 'Central line-associated bloodstream infection with Staphylococcus aureus.',
    why: 'Skin bacteria travel along the outside of the catheter from the insertion site in the first 1 to 2 weeks; after that, bacteria entering through the hub and growing inside the lumen are more common. S. aureus attaches to the fibrin sheath on the catheter and forms a biofilm that antibiotics cannot clear, so the line must come out. It also seeds heart valves, bones, joints and the spine. What else could it be? Another ICU source such as an abdominal collection after the surgery, ventilator-associated pneumonia, a urinary tract infection from the catheter, Clostridioides difficile colitis, a drug fever, or a pulmonary embolism (fever with low-grade inflammation, no rigors).',
    tx: ['cultures', 'lineout', 'vanc', 'repeatcx', 'echo'], bad: ['waitlab'], smear: 'toxic',
    next: [['Now', 'Two sets of blood cultures (one through the line, one peripheral), then vancomycin within the hour. Remove the line and culture the tip; place a new line at a different site only if it is still needed.'],
      ['Day 1 to 2', 'Methicillin-sensitive: switch to cefazolin. Repeat blood cultures every 24 to 48 hours until negative. Transesophageal echo.'],
      ['Weeks', 'Uncomplicated (line out, cultures negative within 72 hours, fever gone, normal echo, no device or metastatic focus): at least 14 days of IV therapy from the first negative culture. Otherwise 4 to 6 weeks. Infectious diseases consultation lowers mortality in S. aureus bacteremia.'],
      ['Prevention', 'Insertion bundle (hand hygiene, full barrier, chlorhexidine skin prep, avoid the femoral site), daily review of whether the line is still needed, chlorhexidine dressings and hub scrubbing.']]});

  add('Line and device infections', {id: 'candidemia', n: 'Still febrile on broad antibiotics, on parenteral nutrition', sex: 'M', age: 71,
    story: 'A 71-year-old retired mechanic has been in the ICU for 3 weeks after a pancreatitis that needed two operations. He is fed by total parenteral nutrition through a central line and has had piperacillin-tazobactam and then meropenem. He remains febrile at 101.5 °F (38.6 °C) and needs a little more norepinephrine each day. Today a blood culture grows yeast.',
    L: {rbc: 2.89, wbc: 14.2, neut: 80, band: 4, lymph: 9, plt: 96, hgb: 8.4, hct: 26, ca: 7.9, crp: 164, pct: 1.1, lac: 2.9, glu: 212, cr: 1.6, bun: 34, na: 134, k: 3.8, hco3: 20, alb: 2.1, tbili: 2.1, alp: 220, inr: 1.4},
    man: ['rbc'], ctx: {sex: 'M'},
    find: ['Yeast in a blood culture is never a contaminant: it is candidemia until proven otherwise',
      'A modest procalcitonin (1.1) despite a sick patient: often lower in fungal than bacterial sepsis',
      'Platelets falling and a rising norepinephrine dose on broad antibiotics: an infection the antibiotics do not cover',
      'Risk factors stacked together: central line, parenteral nutrition, broad-spectrum antibiotics, abdominal surgery, long ICU stay, kidney injury'],
    dx: 'Candidemia from the central line in a patient on parenteral nutrition.',
    why: 'Broad-spectrum antibiotics clear the bacteria that normally keep Candida in check on the skin and in the gut, abdominal surgery opens a path into the blood, and the glucose and lipid in parenteral nutrition feed yeast forming a biofilm on the catheter. Candida seeds the eye, heart valves, liver, spleen and bone. Beta-D-glucan can be positive before cultures, which miss about half of invasive candidiasis. What else could it be? A bacterial infection not covered (MRSA, enterococcus, resistant gram-negatives), an abdominal abscess or infected pancreatic necrosis, Clostridioides difficile, acalculous cholecystitis, or a drug fever.',
    tx: ['cultures', 'echinocandin', 'lineout', 'repeatcx', 'eyeexam', 'echo'], bad: ['waitlab'], smear: 'normo',
    next: [['Now', 'Start an echinocandin; remove the central line (place a new one at a fresh site if parenteral nutrition must continue); send species identification and susceptibility.'],
      ['Day 1 to 5', 'Repeat blood cultures daily until negative; dilated eye exam; echocardiogram if cultures stay positive or there is a murmur or a device.'],
      ['Day 5 to 7', 'Step down to fluconazole once stable, cultures negative and the species is susceptible.'],
      ['Weeks', '14 days from the first negative blood culture if there are no complications; much longer for endophthalmitis or endocarditis. Stop parenteral nutrition as soon as the gut can be used.']]});
})();
