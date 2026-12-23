// An eighth set of cases (2026-12-23): three child blood cases that were still missing: beta thalassemia major, acute splenic
// sequestration in sickle cell disease, and lead poisoning. US English and US units.
// Guidance: Thalassaemia International Federation (2021), FDA labels for betibeglogene and exagamglogene, NHLBI and ASH sickle
// cell guidance, CDC blood lead reference value (3.5 µg/dL, 2021) and AAP/PEHSU lead treatment advice.
(function () {
  const C = window.BCASES, TX = window.BTX; if (!C || !TX) return;
  const add = (g, o) => { if (!C.some(c => c.id === o.id)) { o.g = g; C.push(o); } };
  const T = (k, n, grp, o) => { if (!TX[k]) TX[k] = Object.assign({k, n, grp}, o); };
  T('chronictx', 'Red cells every 3 to 4 weeks, for life', 'Blood products', {d: 'Keeps the hemoglobin above 9.5 to 10.5 g/dL before each transfusion. Turns off the frantic marrow, so bones, spleen and growth recover.', eff: {hgb: 5.2, hct: 15, bnp: -160, lac: -1}, t: 360,
    note: 'Extended red cell typing before the first unit; matched for Rh and Kell. In a severely anemic baby give the first units slowly (5 mL/kg over 4 hours).'});
  T('chelate', 'Iron chelation (deferasirox)', 'Specific', {d: 'Each milliliter of red cells brings about 1 mg of iron and the body has no way to remove it. The drug carries it out in the stool.', eff: {ferr: -900}, t: 259200,
    note: 'Start after 10 to 20 transfusions or a ferritin over 1,000. Check creatinine, liver tests, hearing and eyes. Heart iron by MRI T2* from about age 8 to 10.'});
  T('cureTal', 'Ask about a cure: transplant or gene therapy', 'Specific', {d: 'A stem cell transplant from a matched brother or sister cures about 9 in 10 when done early. Gene therapy uses the child\'s own stem cells.', t: 1440,
    note: 'Test brothers and sisters for HLA match now. Betibeglogene adds a working gene; exagamglogene (from age 12) turns fetal hemoglobin back on. Both need strong chemotherapy first.'});
  T('bolus10', 'Saline 10 mL/kg while blood is on its way', 'Fluids', {d: 'Holds the pressure for the minutes until red cells arrive. It carries no oxygen, so blood must follow at once.', t: 15,
    note: 'One bolus, then look again. More fluid thins the few red cells that are left.'});
  T('smallrbc', 'Red cells 5 mL/kg, slowly, then recheck', 'Blood products', {d: 'A small push. As the spleen shrinks it hands back its trapped red cells, so the hemoglobin climbs further than the bag explains.', eff: {hgb: 3.2, hct: 10, lac: -2.6, plt: 90}, t: 180,
    note: 'Aim only for the child\'s usual level. Overshooting makes the blood thick and invites a stroke.'});
  T('feelspleen', 'Teach the family to feel the spleen', 'Prevention', {d: 'Mark its edge. Parents check every day and whenever the child is pale or has a fever.', t: 30,
    note: 'In a Jamaican program this simple step cut deaths from sequestration by about 9 in 10.'});
  T('splenect', 'Plan to remove the spleen after a second attack', 'Prevention', {d: 'About half of children have another attack, often within 6 months. Best after age 2, with vaccines first.', t: 43200,
    note: 'Pneumococcal, meningococcal and Hib vaccines at least 2 weeks before. Penicillin twice a day continues.'});
  T('leadsource', 'Find and remove the lead; do not send the child back', 'Safety', {d: 'The medicine does nothing if the child swallows more lead tonight. Health department inspects the home.', t: 60,
    note: 'Homes built before 1978 (paint dust), renovation, imported spices and pottery, folk remedies (azarcon, greta), aquarium and fishing weights, a parent\'s job. Test brothers and sisters.'});
  T('succimer', 'Succimer by mouth, 10 mg/kg every 8 hours', 'Specific', {d: 'For a venous lead level of 45 µg/dL or more. Binds lead in the blood, and the kidneys pass it out.', t: 7200,
    note: 'Every 8 hours for 5 days, then every 12 hours for 14 days. Smells of rotten eggs: open the capsule into applesauce. Check blood count and liver tests weekly. The level bounces back as lead leaves bone.'});
  T('edtabal', 'Dimercaprol, then calcium EDTA in the ICU', 'Specific', {d: 'Only for a level of 70 µg/dL or more, or brain signs: vomiting, clumsiness, seizures, drowsiness.', t: 7200,
    note: 'Dimercaprol goes first by 4 hours, or EDTA can carry lead into the brain. Use CALCIUM disodium EDTA: plain disodium EDTA has killed children by dropping calcium. Dimercaprol is made with peanut oil.'});
  T('ironlead', 'Iron by mouth, plus calcium and vitamin C in food', 'Specific', {d: 'An iron-hungry gut also takes in more lead. Filling the iron stores closes that door.', eff: {hgb: 1.6, ferr: 24, mcv: 5}, t: 43200,
    note: 'Do not give iron together with dimercaprol: they form a toxic compound. With succimer it is fine.'});
  T('bowelirr', 'Belly X-ray; clear the bowel if paint chips show', 'Supportive', {d: 'White specks in the gut are lead still waiting to be absorbed. Polyethylene glycol washes them out before the medicine starts.', t: 480,
    note: 'Knee X-rays can show dense "lead lines" at the ends of growing bones: a sign of weeks of exposure.'});

  add('Children and young people', {id: 'thalmajor', sc: {s: ['marrow', 'iron'], tx: 0}, n: 'Pale baby who stopped growing at 8 months: beta thalassemia major', sex: 'M', age: 1,
    story: 'An 8-month-old boy, born healthy to parents whose families come from Sicily and Greece, has grown paler for 2 months. He drinks slowly, sweats at the bottle and has stopped gaining weight. His belly is big: the spleen reaches the navel. Both parents were told they have "mild anemia". His newborn screen reported only hemoglobin F.',
    L: {rbc: 2.55, hgb: 4.8, hct: 15, mcv: 59, mch: 18.8, rdw: 31, retic: 2.4, wbc: 14.2, plt: 420, ferr: 310, fe: 160, tibc: 240, tbili: 2.6, dbili: 0.4, ldh: 720, hapto: 10, cr: 0.3, bun: 7, k: 4.2, bnp: 240, lac: 2.6},
    man: ['rbc'], ctx: {child: 1, sex: 'M'},
    find: ['Hemoglobin 4.8 with an MCV of 59 and a FULL iron store: this is not iron deficiency',
      'Hemoglobin test: F 96%, A2 4%, no hemoglobin A at all. He cannot make beta chains',
      'Reticulocytes only 2.4%: the marrow is packed with red cell parents, but most die before they leave',
      'Unconjugated bilirubin and LDH up, haptoglobin gone: cells dying in the marrow and the spleen',
      'It shows now, not at birth, because fetal hemoglobin does not need beta chains'],
    dx: 'Beta thalassemia major (transfusion-dependent), with no beta globin production.',
    why: 'Adult hemoglobin needs two alpha and two beta chains. Without beta chains the spare alpha chains clump inside young red cells and kill them in the marrow. The kidneys sense the anemia and send erythropoietin, so the marrow swells and thins the bones of face and skull. Liver and spleen start making blood again and grow. The body also reads "more iron, please" and absorbs too much, even before the first transfusion. What else could it be? Iron deficiency (low ferritin, starts later), sickle-beta thalassemia (hemoglobin S present), hemoglobin H disease (alpha thalassemia, present at birth), sideroblastic anemia, leukemia, Diamond-Blackfan anemia (large cells).',
    tx: ['hb_electro', 'genetic', 'crossmatch', 'chronictx', 'chelate', 'cureTal'], bad: ['iron', 'ironiv', 'epo'], smear: 'thalmaj',
    next: [['Now', 'Send hemoglobin analysis and DNA before the first unit. Extended red cell typing. Then transfuse slowly.'],
      ['Every 3 to 4 weeks', 'Hemoglobin before each transfusion 9.5 to 10.5 g/dL. Growth, spleen, antibody screen.'],
      ['From about age 2', 'Deferasirox once ferritin passes 1,000. Later: MRI of heart and liver iron, hormones, bone density. Untreated heart iron is the main cause of death.'],
      ['The family', 'Each further pregnancy has a 1 in 4 chance. Offer testing to brothers, sisters and cousins, and testing during or before pregnancy.']]});

  add('Children and young people', {id: 'splenseq', sc: {s: ['sickle'], tx: 0, k: 'bleed'}, n: 'Toddler with sickle cell disease, suddenly pale with a big belly: splenic sequestration', sex: 'F', age: 2,
    story: 'A 14-month-old girl with sickle cell disease (type SS) had a runny nose yesterday. Since noon she has been limp, thirsty and very pale. Her mother, who was taught to feel for the spleen, says it was one finger wide last week and now reaches below the navel. Pulse 188, BP 68/36, breathing 48, temperature 99.9 °F (37.7 °C).',
    L: {rbc: 1.35, hgb: 3.6, hct: 11, mcv: 82, retic: 19, wbc: 16.8, plt: 64, tbili: 2.4, dbili: 0.4, ldh: 560, hapto: 10, cr: 0.4, bun: 14, lac: 6.2, ph: 7.26, pco2: 28, hco3: 13, k: 4.6, na: 137, crp: 14},
    man: ['rbc'], ctx: {child: 1, sex: 'F', abg: true},
    find: ['Hemoglobin 3.6: at least 2 g/dL below her usual (8.4), with a spleen that grew in hours',
      'Reticulocytes 19%: the marrow is working flat out. This separates it from an aplastic crisis',
      'Platelets 64: trapped in the spleen along with the red cells',
      'Lactate 6.2 and low pressure: she is in shock. Most of her blood volume is inside the spleen'],
    dx: 'Acute splenic sequestration crisis in sickle cell disease.',
    why: 'Sickled cells block the way out of the spleen while the artery keeps pumping blood in. The organ fills like a sponge within hours and takes the circulation with it. It happens mostly between 6 months and 5 years, while there is still a spleen to fill; later it has scarred away. A cold often starts it. What else could it be? Aplastic crisis (reticulocytes under 1%, spleen not growing), sepsis (treat for it as well), hyperhemolysis, malaria after travel, internal bleeding.',
    tx: ['bolus10', 'crossmatch', 'smallrbc', 'cultures', 'abx', 'feelspleen', 'splenect'], bad: ['exchange', 'fluids3', 'wait', 'furos'], smear: 'sickle',
    next: [['Now', 'Saline 10 mL/kg while blood is on its way; O-negative if she is crashing. Red cells 5 mL/kg, recheck, repeat if needed. Ceftriaxone if there is fever.'],
      ['Hours 6 to 48', 'The spleen lets go. Check hemoglobin every 4 to 6 hours: it can jump above the target with no further blood.'],
      ['Before going home', 'Parents show that they can find the spleen edge. Written plan: pale, limp or a bigger spleen means the emergency room now.'],
      ['Months', 'Half have another attack. Splenectomy after a second one or one that nearly killed. Penicillin, vaccines, hydroxyurea from 9 months.']]});

  add('Poisoning and envenoming', {id: 'leadpb', sc: {s: ['marrow'], tx: 0, k: 'toxin'}, n: 'Two-year-old with belly pain, few words and small red cells: lead poisoning', sex: 'M', age: 2,
    story: 'A 26-month-old boy is seen for constipation, belly pain and tantrums. He had 20 words at 18 months and now uses 8. He eats dirt and chews the window sill. The family rents a 1920s row house where the landlord is sanding the windows. His father works in a battery recycling plant and comes home in his work clothes. A finger-prick lead test was high.',
    L: {rbc: 4.5, hgb: 9.4, hct: 29, mcv: 64, mch: 20.9, rdw: 19, retic: 2.1, wbc: 8.4, plt: 390, ferr: 7, fe: 22, tibc: 470, cr: 0.3, bun: 9, k: 4.1, na: 138, alt: 24, ast: 32, tbili: 0.7},
    man: ['rbc'], ctx: {child: 1, sex: 'M'},
    find: ['Venous lead level 52 µg/dL. The level that calls for action is 3.5. There is no safe level',
      'Small pale cells and ferritin 7: iron deficiency comes along, because an empty gut takes in more of both',
      'Coarse blue dots in the red cells (basophilic stippling)',
      'Belly X-ray: a few bright specks in the colon. Knee X-ray: dense bands at the ends of the bones',
      'No vomiting, no clumsiness, wide awake: no sign of brain swelling'],
    dx: 'Lead poisoning (52 µg/dL) with iron deficiency.',
    why: 'Lead looks like calcium and iron to the body, so it slips through the same doors. It blocks two enzymes that build heme (ALA dehydratase and ferrochelatase), so red cells come out small and pale. It also blocks the enzyme that clears old RNA: those are the dots. In the brain it disturbs calcium signals while connections are being pruned, and that harm to learning and attention stays. Bone stores it for decades and releases it slowly. What else could it be? Plain iron deficiency (common, and often found with it), thalassemia trait, autism or hearing loss for the speech, constipation from diet.',
    tx: ['blood_film', 'leadsource', 'bowelirr', 'succimer', 'ironlead'], bad: ['edtabal', 'wait', 'prbc'], smear: 'lead',
    next: [['Today', 'Confirm with blood from a vein (skin dust makes finger-pricks read high). Call the poison center (1-800-222-1222) and the health department. A safe place to sleep tonight.'],
      ['Weeks 1 to 3', 'Succimer for 19 days. Lead level at the end and 2 to 3 weeks later: a rebound is expected as bone gives lead back.'],
      ['Months', 'Iron until ferritin is normal. Hearing test, development check and early intervention now, not after problems at school.'],
      ['Prevention', 'Test at 12 and 24 months (required with Medicaid). Wet mopping, washed hands, father changes and showers at work, cold tap water run before use.']]});
})();
