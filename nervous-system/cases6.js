// More clinical cases (2026-12-20, round 6): missing ICU staples. The toxidromes seen in critical care
// (anticholinergic, sympathomimetic, opioid, serotonin syndrome and neuroleptic malignant syndrome) and
// neurotoxic snakebite. Same format as cases.js; added to CASES by cases.js. Ids start with x6_.
// US English and US units throughout (epinephrine, acetaminophen, glucose in mg/dL).
// Guidance used: AACT/EAPCCT position papers, ACMT toxidrome teaching, Hunter serotonin toxicity criteria,
// WHO 2016 snakebite guidelines and the US Fab/F(ab')2 antivenom labels.

export const GROUPS6 = [['tox', 'Poisoning, toxidromes and envenoming']];

export const TX6 = {
  // tests and supportive care
  toxScreen:'Bedside glucose, EKG (QRS and QTc), acetaminophen and salicylate levels, blood gas and electrolytes',
  bladderS:'Bladder scan and catheter for urinary retention',
  coolAgg:'Active cooling: cold IV fluids, exposure, ice packs to groin and axillae, target under 101.3 °F (38.5 °C)',
  benzo:'Benzodiazepines, titrated: the first-line sedative for agitation, hyperthermia and hypertension in poisoning',
  physo:'Physostigmine 1 to 2 mg IV slowly, with atropine and EKG monitoring, for pure anticholinergic delirium',
  avoidAnti:'Avoid antipsychotics (haloperidol, droperidol): they worsen anticholinergic delirium and hyperthermia',
  bicarbQRS:'Sodium bicarbonate boluses for a QRS over 100 ms (sodium channel blockade)',
  naloxone:'Naloxone 0.04 to 0.4 mg IV, titrated to breathing and not to consciousness',
  airwayO:'Support the airway and ventilation first; most opioid deaths are from hypoventilation',
  obsOp:'Observe for 4 to 6 hours after naloxone (longer for long-acting opioids): the antidote wears off first',
  takeHome:'Take-home naloxone and a referral to opioid treatment before discharge',
  cypro:'Cyproheptadine 12 mg by mouth or tube, then 2 mg every 2 hours, for serotonin toxicity',
  stopSerot:'Stop every serotonergic drug (SSRI, SNRI, tramadol, linezolid, triptans, MAOI, fentanyl, methylene blue)',
  paralyzeS:'Intubate and paralyze (non-depolarizing) if the temperature stays above 104 °F (40 °C): the heat comes from muscle',
  dantro:'Dantrolene 1 to 2.5 mg/kg IV for neuroleptic malignant syndrome or malignant hyperthermia',
  bromo:'Bromocriptine or amantadine for neuroleptic malignant syndrome (restores dopamine)',
  stopNeuro:'Stop the dopamine blocker; restart any withdrawn Parkinson medicine',
  ckRhabdo:'Creatine kinase, potassium and renal function; fluids for rhabdomyolysis',
  avoidBB:'Avoid beta-blockers alone in stimulant toxicity (unopposed alpha stimulation)',
  phentol:'Phentolamine or a nitrate for stimulant chest pain or severe hypertension',
  antivenomN:'Antivenom: the only treatment that stops the paralysis progressing. Give it early, by the local protocol',
  pressureB:'Pressure immobilization of the limb (elapid bites), splint, keep the limb at heart level, no tourniquet',
  bedsideN:'Twenty-minute whole blood clotting test and serial single-breath count, vital capacity and neck lift',
  neostig:'Trial of neostigmine with atropine (helps in post-synaptic envenoming, for example cobra)',
  ventN:'Intubate and ventilate when the vital capacity or the single-breath count falls; paralysis is reversible',
  serumSick:'Warn about serum sickness 1 to 2 weeks after antivenom (rash, fever, joint pain): treat with steroids',
};

const C6 = (id, g, t, o) => ({id, g, t, ...o});

export const MORE6 = [

  C6('x6_anticholinergic', 'tox', 'Hot, red, dry and mad: the anticholinergic toxidrome', {
    sum:'Delirium with dilated pupils, dry skin, retention and fever; no sweating and bowel sounds are quiet',
    story:'A 19-year-old college student is brought in agitated and picking at the air after taking seeds from a jimsonweed plant on a dare. He is flushed and dry, his pupils are 8 mm, he has not passed urine for 10 hours and his temperature is 101.5 °F (38.6 °C). He has no past medical history. The same picture turns up in an 82-year-old woman started on oxybutynin and diphenhydramine, and in a 34-year-old after a tricyclic overdose.',
    les:[{type:'sx', side:'B', signs:['Mad as a hatter (agitated delirium, mumbling, picking at the air), blind as a bat (dilated unreactive pupils, blurred vision), red as a beet, hot as a hare, dry as a bone (no sweat), full as a flask (urinary retention)', 'Bowel sounds reduced, skin dry in the axillae: the two findings that separate it from the sympathomimetic toxidrome', 'Sinus tachycardia; a QRS over 100 ms points to a sodium channel blocker such as a tricyclic', 'Normal strength and reflexes; no clonus']}],
    view:'head',
    key:['Blocking muscarinic receptors removes parasympathetic tone everywhere: the pupils dilate, the heart races, the gut and bladder stop, and sweating (a sympathetic function that uses acetylcholine) stops, so the patient cannot lose heat.',
      'Central muscarinic blockade causes the delirium. Drugs: antihistamines (diphenhydramine), tricyclics, antipsychotics, antispasmodics, antiparkinson agents, scopolamine patches, and the plants jimsonweed and deadly nightshade.',
      'What else could it be? Sympathomimetic poisoning (sweaty and bowel sounds present), serotonin syndrome (clonus, hyperreflexia, diarrhea), neuroleptic malignant syndrome (lead-pipe rigidity over days), alcohol or benzodiazepine withdrawal, thyroid storm, sepsis and meningitis, heat stroke, and non-convulsive status epilepticus. Check glucose and take a temperature in every case.',
      'Treatment is benzodiazepines, cooling, fluids and a catheter. Physostigmine reverses pure anticholinergic delirium (it crosses into the brain) and is safe when the QRS is narrow and there is no tricyclic; it is contraindicated with a widened QRS, where it can cause asystole.',
      'Antipsychotics are the wrong drug here: they add anticholinergic load and impair heat loss.'],
    tx:{steps:['toxScreen', 'benzo', 'coolAgg', 'bladderS'], ok:['physo', 'bicarbQRS'], harm:['avoidAnti']},
    q:[{q:'Which pair of findings best separates the anticholinergic from the sympathomimetic toxidrome?', a:['Pupil size and heart rate', 'Dry skin and quiet bowel sounds', 'Blood pressure and respiratory rate', 'Temperature and agitation'], c:1, why:'Both dilate pupils and raise the heart rate. Anticholinergic patients are dry with a quiet gut; sympathomimetic patients are drenched in sweat with active bowel sounds.', w:['They are changed in the same way by both.', '', 'They can be raised by both.', 'They are raised in both.']},
      {q:'When is physostigmine contraindicated in anticholinergic poisoning?', a:['When the pupils are dilated', 'When the patient is febrile', 'When the QRS is wider than 100 ms or a tricyclic is suspected', 'When the patient is under 20'], c:2, why:'With sodium channel blockade, physostigmine has caused bradyasystolic arrest. Treat the widened QRS with sodium bicarbonate and sedate with benzodiazepines.', w:['Wide pupils are a sign of the poisoning. They are expected.', 'Fever is a sign of the poisoning.', '', 'Age does not matter.']}]}),

  C6('x6_sympathomimetic', 'tox', 'Soaked in sweat and climbing the walls: the sympathomimetic toxidrome', {
    sum:'Agitation, dilated pupils, high heart rate and pressure, fever and WET skin; bowel sounds are active',
    story:'A 27-year-old man is brought in by police after using methamphetamine at a club. He is pacing, shouting and drenched in sweat, heart rate 146, blood pressure 198/112, temperature 102.9 °F (39.4 °C), pupils 7 mm and reactive. He has a two-year history of stimulant use. Creatine kinase comes back at 14,800 U/L and sodium is 128 mEq/L.',
    les:[{type:'sx', side:'B', signs:['Agitation and paranoia, mydriasis, tachycardia, hypertension, hyperthermia, diaphoresis (sweating is the key difference from anticholinergic poisoning)', 'Active bowel sounds, tremor, bruxism, no clonus and no rigidity', 'Complications: rhabdomyolysis, hyponatremia (MDMA), intracranial hemorrhage, seizures, chest pain from coronary spasm, aortic dissection']}],
    view:'body',
    key:['Cocaine blocks the reuptake of norepinephrine, dopamine and serotonin; amphetamines also force their release. The result is a flooded sympathetic nervous system: vasoconstriction, tachycardia, hypertension and heat from muscle activity.',
      'Benzodiazepines are the backbone of treatment: they calm the agitation, lower the heart rate and pressure, and reduce heat production. Add active cooling and large volumes of fluid for rhabdomyolysis.',
      'What else could it be? Anticholinergic poisoning (dry, quiet gut), serotonin syndrome (clonus, especially in the legs, hyperreflexia), neuroleptic malignant syndrome (rigidity, slow onset), alcohol or sedative withdrawal, thyroid storm, meningitis or encephalitis, and intracranial hemorrhage (the stimulant can be the cause of the bleed as well as the look of the patient).',
      'For stimulant chest pain: benzodiazepines, aspirin, nitrates and phentolamine. Beta-blockers alone leave alpha receptors unopposed and can raise the pressure and worsen coronary spasm.',
      'Hyperthermia above 104 °F (40 °C) is the thing that kills: cool aggressively, and if cooling fails, intubate and paralyze (with a non-depolarizing agent) to stop the muscle making heat. Dantrolene is not the answer here.'],
    tx:{steps:['toxScreen', 'benzo', 'coolAgg', 'ckRhabdo'], ok:['phentol', 'paralyzeS'], harm:['avoidBB', 'avoidAnti']},
    q:[{q:'A patient with methamphetamine toxicity has a temperature of 104.9 °F (40.5 °C) despite benzodiazepines and ice packs. Next step:', a:['Dantrolene', 'Acetaminophen', 'Intubate and paralyze with a non-depolarizing blocker', 'Haloperidol'], c:2, why:'The heat is made by contracting muscle. Paralysis stops it at once; antipyretics do not work on toxic hyperthermia and antipsychotics impair heat loss and lower the seizure threshold.', w:['It acts on another cause of heat and works too slowly.', 'The heat does not come from the center in the brain, so it does not help.', '', 'It makes seizures more likely and keeps the heat in.']}]}),

  C6('x6_opioid', 'tox', 'Slow breathing and pinpoint pupils: the opioid toxidrome', {
    sum:'Reduced consciousness with a respiratory rate of 6 and 1 mm pupils; the airway, not the antidote, comes first',
    story:'A 44-year-old woman with chronic back pain is found slumped at home 2 hours after taking her usual oxycodone plus her partner\'s extended-release morphine. Respiratory rate 6, oxygen saturation 84% on air, pupils 1 mm, she groans to a sternal rub. On the next bed is a 68-year-old man on the surgery floor 40 minutes after a PCA bolus, and a 23-year-old who used fentanyl-contaminated heroin and needed three doses of naloxone.',
    les:[{type:'sx', side:'B', signs:['The triad: reduced consciousness, slow shallow breathing, pinpoint (miotic) pupils', 'Carbon dioxide rises before the saturation falls, especially on supplemental oxygen: watch the respiratory rate and the level of consciousness, not the SpO2 alone', 'Other causes of small pupils: clonidine, organophosphates (wet, with fasciculations), a pontine bleed (comatose with no response), and the normal small pupils of sleep']}],
    view:'head',
    key:['Mu receptors in the brainstem respiratory center blunt the response to carbon dioxide. Breaths become slow and shallow, carbon dioxide narcosis deepens the coma, and the patient stops breathing.',
      'Open the airway, bag with oxygen, then give naloxone 0.04 to 0.4 mg IV and titrate to an adequate respiratory rate, not to full wakefulness. Waking a dependent patient completely causes agitation, vomiting and withdrawal; in rare cases, acute pulmonary edema.',
      'Naloxone lasts 30 to 90 minutes and most opioids last longer, so observe for at least 4 to 6 hours (longer for methadone or extended-release preparations) and use an infusion at two-thirds of the waking dose per hour if repeated boluses are needed.',
      'What else could it be? Check glucose first in anyone drowsy. Consider sedative-hypnotics and alcohol (normal or large pupils), clonidine (small pupils, slow heart, low pressure, responds poorly to naloxone), organophosphates (wet, salivating, fasciculations), carbon dioxide retention from COPD, a pontine hemorrhage, hypothermia and sepsis. A normal response to naloxone confirms the diagnosis.',
      'Every opioid-poisoned patient leaves with take-home naloxone and a treatment referral: this is a disease that recurs.'],
    tx:{steps:['airwayO', 'naloxone', 'obsOp'], ok:['toxScreen', 'takeHome'], harm:[]},
    q:[{q:'Naloxone is titrated to which end point?', a:['Full alertness', 'An adequate respiratory rate and airway', 'Pupil size over 4 mm', 'A heart rate over 60'], c:1, why:'The aim is to restore breathing. Reversing the patient completely causes withdrawal, agitation and sometimes pulmonary edema, and it does not make the patient safer.', w:['It brings on withdrawal and does not make the patient safer.', '', 'Pupils can stay small and mislead.', 'The heart rate does not show how well the patient breathes.']}]}),

  C6('x6_serotonin', 'tox', 'Clonus, sweating and fever: serotonin syndrome, and how it differs from NMS', {
    sum:'Hyperreflexia and clonus worst in the legs, within hours of a new serotonergic drug',
    story:'A 31-year-old man on sertraline for depression is given tramadol for a fractured wrist. Six hours later he is agitated and shivering, temperature 102 °F (38.9 °C), heart rate 128, pupils dilated, and his legs show sustained clonus at the ankles with brisk reflexes and a tremor. He is sweaty and has had diarrhea. In the next room is a 57-year-old woman with schizophrenia, 9 days into a higher haloperidol dose, with lead-pipe rigidity, a temperature of 103.6 °F (39.8 °C), a creatine kinase of 22,000 U/L and no clonus at all.',
    les:[{type:'sx', side:'B', signs:['Hunter criteria: a serotonergic drug plus spontaneous clonus, OR inducible clonus with agitation or sweating, OR ocular clonus with agitation or sweating, OR tremor and hyperreflexia, OR hypertonia with a temperature above 100.4 °F (38 °C) and ocular or inducible clonus', 'Clonus and hyperreflexia are worse in the LEGS than the arms: the single most useful sign', 'Onset within 6 to 24 hours of starting or increasing the drug; gut hurry (nausea, diarrhea, loud bowel sounds)', 'Neuroleptic malignant syndrome, by contrast: days to weeks after a dopamine blocker, lead-pipe rigidity, bradyreflexia, very high creatine kinase, no clonus']}],
    view:'body',
    key:['Too much serotonin at 5-HT1A and 5-HT2A receptors. Classic combinations: an SSRI or SNRI with tramadol, linezolid, an MAOI, triptans, fentanyl, methylene blue, lithium, or St John\'s wort.',
      'Treatment: stop every serotonergic drug, give benzodiazepines generously, cool actively, and give cyproheptadine (a 5-HT2A antagonist) in moderate cases. Most settle within 24 hours.',
      'If the temperature passes 104 °F (40 °C): intubate and paralyze with a non-depolarizing blocker. Never use succinylcholine when the potassium may be high from rhabdomyolysis, and never use a physical restraint alone, which makes a patient fight isometrically and raises the temperature further.',
      'What else could it be? Neuroleptic malignant syndrome (slower, rigid, no clonus; treat with dantrolene and bromocriptine), malignant hyperthermia (after an anesthetic trigger; dantrolene), anticholinergic poisoning (dry, quiet gut, no clonus), sympathomimetic poisoning, thyroid storm, meningitis or encephalitis, sepsis, and withdrawal from alcohol or baclofen.',
      'Antipyretics do not work in any of these: the heat comes from muscle, not from a raised hypothalamic set point.'],
    tx:{steps:['stopSerot', 'benzo', 'cypro', 'coolAgg'], ok:['paralyzeS', 'ckRhabdo', 'dantro', 'bromo', 'stopNeuro'], harm:['avoidAnti']},
    q:[{q:'Which finding most reliably separates serotonin syndrome from neuroleptic malignant syndrome?', a:['Fever', 'Raised creatine kinase', 'Clonus and hyperreflexia, worse in the legs', 'Tachycardia'], c:2, why:'Both cause fever, a fast heart and raised creatine kinase. Serotonin toxicity is a hyperkinetic state with clonus and brisk reflexes; NMS is rigid and bradyreflexic, and comes on over days.', w:['It is seen in both.', 'It is seen in both.', '', 'It is seen in both.']},
      {q:'A patient meets the Hunter criteria for serotonin toxicity. Which drug is specific treatment?', a:['Dantrolene', 'Cyproheptadine', 'Bromocriptine', 'Acetaminophen'], c:1, why:'Cyproheptadine blocks 5-HT2A. Dantrolene and bromocriptine belong to neuroleptic malignant syndrome and malignant hyperthermia.', w:['It is used for malignant hyperthermia.', '', 'It is used for neuroleptic malignant syndrome.', 'The heat comes from the muscles, so it does not help.']}]}),

  C6('x6_snakebite', 'tox', 'Drooping eyelids after a snakebite: neurotoxic envenoming', {
    sum:'Descending paralysis starting with the eyelids and eye movements, then swallowing, then the diaphragm',
    story:'A 36-year-old farm worker in south Texas was bitten on the hand 3 hours ago by a snake she describes as banded. Two fang marks with little swelling. She now has drooping eyelids, double vision, a nasal voice and trouble swallowing her saliva; her single-breath count is 14. Her strength is otherwise normal and she is fully alert. In the next bay is a man bitten by a rattlesnake: a swollen, bruised, painful arm with a platelet count of 22,000 and an unclottable INR, but no weakness at all.',
    les:[{type:'sx', side:'B', signs:['Bilateral ptosis and external ophthalmoplegia first (the earliest sign), then a nasal voice, weak cough and pooling saliva', 'Descending weakness: eyes, then bulbar muscles, then neck flexion and the diaphragm; limbs and sensation stay normal at first', 'Single-breath count 14 (normal over 25) and a falling vital capacity: respiratory failure is coming', 'Fang marks with little local swelling in an elapid bite; alert and oriented throughout']}],
    view:'head',
    key:['Elapid venoms (coral snakes, cobras, kraits, taipans) carry neurotoxins. Alpha-neurotoxins block the postsynaptic acetylcholine receptor (reversible, so neostigmine may help); beta-neurotoxins destroy the presynaptic terminal (not reversible: antivenom before the terminals are gone, then ventilate and wait weeks).',
      'The paralysis descends: ptosis and ophthalmoplegia first (the earliest and most sensitive sign), then bulbar weakness, then the neck and diaphragm. Follow the single-breath count, the vital capacity and the neck lift, not the oxygen saturation, which falls far too late.',
      'A coral snake bite can look trivial: little pain, little swelling, and symptoms delayed up to 12 hours. Observe every suspected bite for at least 24 hours, and give antivenom early rather than waiting for paralysis.',
      'What else could it be? Myasthenic crisis (fatigable, no bite, responds to edrophonium or antibodies), botulism (descending paralysis with dilated pupils, dry mouth, no bite), Guillain-Barre and Miller Fisher (ascending, areflexia, days not hours), tick paralysis (search the scalp for the tick), organophosphate poisoning (wet, pinpoint pupils, fasciculations), brainstem stroke, and hypokalemic paralysis.',
      'Pit vipers (rattlesnakes, copperheads, water moccasins) do the opposite: local tissue injury and coagulopathy. Antivenom is given for progressive swelling or coagulopathy; the limb is splinted and raised, and compartment pressures are measured rather than assumed. Do not cut, suck, ice or tourniquet any bite.',
      'Pressure immobilization bandaging is for elapid bites, where the venom is neurotoxic and local tissue damage is slight; it is not used for pit viper bites, where trapping venom in the limb worsens the local injury.'],
    tx:{steps:['bedsideN', 'antivenomN', 'ventN'], ok:['pressureB', 'neostig', 'serumSick'], harm:[]},
    q:[{q:'Which sign appears earliest in neurotoxic envenoming?', a:['Weak grip', 'Ptosis and external ophthalmoplegia', 'Loss of ankle reflexes', 'Sensory loss in the bitten limb'], c:1, why:'The small, constantly active eye muscles fail first, which is why the paralysis is described as descending. It is also why the single-breath count must be followed from the start.', w:['It comes later, as the paralysis moves down.', '', 'It comes later.', 'This venom does not affect feeling.']},
      {q:'A rattlesnake bite has a swollen limb, platelets of 22,000 and an unclottable INR, but normal strength. The main treatment is:', a:['Pressure immobilization bandage', 'Fasciotomy', 'Antivenom', 'Platelet transfusion'], c:2, why:'Antivenom neutralizes the venom that is consuming the clotting factors and platelets; products given without it are consumed too. Fasciotomy is for a measured compartment pressure that stays high after antivenom.', w:['It keeps the venom in the limb and adds to the damage there.', 'It needs a measured high pressure. Without clotting it can be deadly.', '', 'The platelets are used up again at once.']}]}),
];
