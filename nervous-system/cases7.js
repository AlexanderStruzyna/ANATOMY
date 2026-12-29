// More clinical cases (2026-12-22, round 7): the poisonings and withdrawal states that were still missing in critical care:
// benzodiazepine overdose, baclofen withdrawal, opioid withdrawal and iron overdose. Same format as cases6.js (group 'tox');
// added to CASES by cases.js. Ids start with x7_.
// Guidance used: ACMT and AACT position statements, the baclofen pump label warning on abrupt withdrawal, the Clinical Opiate
// Withdrawal Scale and SAMHSA buprenorphine guidance, the deferoxamine label.

export const TX7 = {
  suppB:'Support is the treatment: head up, airway, oxygen, capnography. Intubate only if the airway is not protected',
  flumaz:'Flumazenil 0.2 mg IV slowly, only for sedation given in hospital to someone who does not take benzodiazepines',
  coIng:'Look for what else was taken: opioid, alcohol, tricyclic antidepressant, acetaminophen level and ECG',
  obsB:'Watch on a monitor until fully awake and walking, usually 12 to 36 hours; turn, warm and protect from aspiration',
  wakeSafe:'When awake: suicide risk assessment, a locked or limited supply, and a slow taper (never a sudden stop)',
  pumpChk:'Have the pump interrogated: alarm, reservoir volume, battery, then X-rays of the catheter from pump to spine',
  bacOral:'Baclofen by mouth or tube, 10 to 20 mg every 6 hours. It helps, but rarely replaces a spinal dose on its own',
  bacIT:'Restart spinal baclofen: refill or repair the pump, or give it by lumbar puncture or a lumbar drain meanwhile',
  stopBac:'Stopping oral or spinal baclofen suddenly: this is what caused the crisis. Taper over 1 to 2 weeks',
  benzoW:'IV benzodiazepine (lorazepam, diazepam or a midazolam infusion) for spasm, seizures and heat',
  cows:'Score it with the COWS (0 to 48): pulse, sweating, restlessness, pupils, aches, gut upset, tremor, yawning, gooseflesh',
  bup:'Buprenorphine 2 to 8 mg under the tongue once COWS is about 8 to 12 or more, repeated to comfort; or methadone',
  adjW:'Comfort drugs: clonidine 0.1 mg (hold if BP is low), ondansetron, loperamide, acetaminophen or an NSAID',
  taperO:'If the opioid was given in the ICU: go back to the last dose that worked, then wean by 10 to 20% a day',
  avoidNalt:'Naltrexone, nalbuphine or a big naloxone dose: they throw the patient into severe withdrawal',
  feLev:'Iron level 4 to 6 hours after the tablets, with a blood gas, lactate, glucose, INR, liver tests and an abdominal X-ray',
  wbi:'Whole bowel irrigation with polyethylene glycol by tube when tablets show on the X-ray. Charcoal does not bind iron',
  defer:'Deferoxamine IV, starting slowly toward 15 mg/kg per hour, for shock, acidosis, coma or iron over 500 mcg/dL',
  fluidFe:'Isotonic fluid boluses, then a vasopressor; replace blood lost from the gut',
  charFe:'Activated charcoal: does not bind iron, and makes vomiting and aspiration more likely',
};

const C7 = (id, t, o) => ({id, g:'tox', t, ...o});

export const MORE7 = [
  C7('x7_benzo', 'Benzodiazepine overdose: deeply asleep with near-normal vital signs', {
    sum:'Slurred, then unrousable; breathing slow but not stopped, pupils normal. What was taken with it decides the danger',
    story:'A 52-year-old man (school bus driver) with panic disorder and sleep apnea is found asleep on the sofa at noon beside an empty bottle of 30 alprazolam 1 mg tablets and two wine glasses. He opens his eyes to a loud voice, mumbles and drifts off. Respiratory rate 11, oxygen saturation 91% on air, end-tidal CO₂ 52 mmHg, blood pressure 104/62, heart rate 72, glucose 96 mg/dL. Pupils are 4 mm and react. Limbs are floppy with weak reflexes.',
    les:[{type:'sx', side:'B', signs:['"Coma with normal vital signs": deep sleep, slurred speech, unsteady gait, floppy limbs, weak reflexes', 'Pupils are normal size and react (pinpoint pupils point to an opioid instead)', 'By mouth and alone, breathing usually holds. With an opioid, alcohol, sleep apnea or COPD it can stop']}],
    view:'head',
    key:['Benzodiazepines make GABA work better: the GABA-A chloride channel opens more often, so neurons all over the brain fire less. They cannot open the channel without GABA, which is why they are safer alone than barbiturates.',
      'Care is supportive: position, airway, oxygen, capnography and time. Most people wake within 12 to 36 hours. Older adults and long-acting drugs (diazepam, clonazepam) take longer.',
      'Flumazenil is rarely right. In someone who takes benzodiazepines every day, or who also took a tricyclic antidepressant or another drug that causes seizures, it can set off seizures that are then very hard to stop. It also wears off in about an hour. Its best use is reversing procedural sedation.',
      'Urine screens miss many of them: lorazepam, clonazepam and alprazolam may read negative, and a positive screen does not prove the drug caused the coma.',
      'What else could it be? Opioids (pinpoint pupils, breathing under 10), alcohol, other sedatives (gabapentin, baclofen, GHB, zolpidem), low glucose, head injury, a seizure that has just ended, carbon dioxide narcosis, liver failure. Check glucose, acetaminophen and an ECG in every overdose.'],
    tx:{steps:['suppB', 'coIng', 'obsB'], ok:['toxScreen', 'wakeSafe', 'naloxone'], harm:['flumaz']},
    q:[{q:'Why is flumazenil avoided in a daily benzodiazepine user who took an overdose?', a:['It causes liver failure', 'It can trigger seizures that benzodiazepines will not stop', 'It lasts too long', 'It causes pinpoint pupils'], c:1, why:'It blocks the very receptor that the rescue drugs need, in a brain that has adapted to them. Seizures and arrhythmias follow, above all if a tricyclic was also taken.', w:['It does not harm the liver.', '', 'It is the other way round: it wears off too soon.', 'It has no effect on the pupils.']},
      {q:'A sleepy overdose patient has a respiratory rate of 5 and 1 mm pupils. What does that suggest?', a:['A pure benzodiazepine overdose', 'Baclofen withdrawal', 'Serotonin syndrome', 'An opioid was taken as well'], c:3, why:'Benzodiazepines alone leave the pupils normal and rarely stop breathing. Give oxygen, support breathing and titrate naloxone.', w:['The breathing is rarely this slow, and the pupils are normal.', 'It causes spasms, not deep sleep.', 'The pupils are wide, and the patient is restless.', '']}]}),
  C7('x7_baclofen', 'Baclofen withdrawal: a silent spinal pump, then rigidity, fever and seizures', {
    sum:'Spasms far worse than usual, itching, fever and confusion 1 to 3 days after an implanted pump stops',
    story:'A 38-year-old woman (web accessibility tester) has a T6 spinal cord injury from 9 years ago and a spinal (intrathecal) baclofen pump. She missed a refill visit during a snowstorm. Two days ago she began to itch all over with no rash and her leg spasms returned. Now she is confused and rigid: temperature 103.3 °F (39.6 °C), heart rate 138, blood pressure 172/98, creatine kinase 18,400 U/L, potassium 5.7 mEq/L. She has had one seizure. The pump is beeping.',
    les:[{type:'sx', side:'B', signs:['Early warning: itching without a rash, tingling, and spasms worse than her usual', 'Then fever, fast heart, swings in blood pressure, confusion, hallucinations and seizures', 'Rigid muscle breaks down: creatine kinase and potassium rise, urine darkens', 'A beeping pump, a missed refill, or recent pump or catheter surgery is the clue']}],
    view:'body',
    key:['Baclofen switches on GABA-B receptors in the spinal cord, the brake on the motor neurons. After months of it the cord has fewer of its own brakes, so when the drug suddenly stops every reflex runs wild: rebound spasticity, heat and muscle breakdown.',
      'It can kill. Untreated it leads to multiple organ failure. Mouth doses reach the spinal fluid poorly, so the real fix is to get baclofen back into the spine: refill, reprogram or repair the pump, or give it by lumbar puncture or drain while waiting.',
      'Meanwhile use IV benzodiazepines (they work on the neighboring GABA-A receptor), cooling, fluids for the muscle breakdown, and potassium treatment. Dantrolene can ease the muscle heat; cyproheptadine has been used as an add-on.',
      'Oral baclofen can do the same when tablets are stopped on admission. Always continue it, or taper over 1 to 2 weeks.',
      'What else could it be? Sepsis (look at the pump pocket, urine and lungs), autonomic dysreflexia (injury at T6 or above, very high pressure, slow heart, a blocked catheter), neuroleptic malignant syndrome, serotonin syndrome, malignant hyperthermia, alcohol or benzodiazepine withdrawal, meningitis.'],
    tx:{steps:['pumpChk', 'benzoW', 'bacIT', 'coolAgg'], ok:['bacOral', 'ckRhabdo', 'dantro', 'cypro'], harm:['stopBac']},
    q:[{q:'Which early symptom is a clue to spinal baclofen withdrawal?', a:['Pinpoint pupils', 'Itching without a rash', 'Loss of all reflexes', 'A slow heart rate'], c:1, why:'Itching, tingling and returning spasms come first. Fever, confusion and seizures follow over 1 to 3 days.', w:['They suggest an opioid.', '', 'Reflexes get brisker.', 'The heart gets faster.']},
      {q:'What definitively treats it?', a:['Haloperidol', 'Antibiotics alone', 'Restoring baclofen into the spinal fluid', 'Neostigmine'], c:2, why:'Mouth doses reach the spinal fluid poorly. Benzodiazepines buy time until the pump is refilled or repaired, or a dose is given by lumbar puncture.', w:['It makes seizures more likely.', 'An infection must be looked for, but it is not the cause.', '', 'It has no role here.']}]}),
  C7('x7_opioidwd', 'Opioid withdrawal in the hospital: yawning, sweating, wide pupils and cramps', {
    sum:'Restless and miserable but fully awake, 12 to 48 hours after the last opioid; treat it, do not wait it out',
    story:'A 34-year-old man (roofer) who smokes fentanyl every day was admitted 26 hours ago with a leg abscess and has had only acetaminophen. He is now pacing, yawning and sweating, with gooseflesh, a runny nose, cramps, vomiting and diarrhea. Pupils are 7 mm. Heart rate 112, blood pressure 148/92, temperature 99.1 °F (37.3 °C). He is alert and clear, and he is about to leave against advice. In the next room is a 67-year-old woman, agitated and sweating on the ventilator 18 hours after 9 days of fentanyl infusion was switched off.',
    les:[{type:'sx', side:'B', signs:['Wide pupils, yawning, runny nose, tears, gooseflesh, sweating', 'Cramps, vomiting, diarrhea, bone and muscle aches, restless legs, no sleep', 'The mind stays clear and the temperature stays near normal: confusion, high fever or seizures mean another cause', 'Starts 8 to 24 hours after heroin or a short-acting opioid, 1 to 3 days after methadone; street fentanyl can linger and vary']}],
    view:'body',
    key:['Opioids quiet the locus coeruleus, the brain\'s norepinephrine center. The cell adapts by raising its cyclic AMP. Take the opioid away and those cells fire without restraint: the storm of sweating, fast heart, wide pupils and gut cramps.',
      'It is rarely deadly in a healthy adult, but dehydration, a stressed heart and leaving before treatment are. Opioid tolerance falls within days, so an overdose after discharge is the great danger.',
      'Buprenorphine or methadone treats both the withdrawal and the illness, and halves the risk of death while it is taken. Start buprenorphine once withdrawal is clearly there (COWS about 8 to 12 or more). Given too early it pushes the stronger opioid off its receptors and makes withdrawal suddenly worse. Low-dose starts avoid the wait, helpful with fentanyl.',
      'In the ICU, about a week of continuous opioid is enough to cause it. Wean by 10 to 20% a day, and think of it when a patient becomes agitated soon after an infusion stops.',
      'What else could it be? Alcohol or benzodiazepine withdrawal (tremor, confusion, seizures, fever: dangerous), stimulant use, thyroid storm, sepsis, serotonin syndrome (clonus), gastroenteritis, ICU delirium or pain. More than one withdrawal can run together.'],
    tx:{steps:['cows', 'bup', 'adjW'], ok:['taperO', 'takeHome'], harm:['avoidNalt', 'naloxone']},
    q:[{q:'What happens if buprenorphine is given while a full opioid is still filling the receptors?', a:['Nothing', 'Deep sedation', 'Sudden severe withdrawal', 'Seizures'], c:2, why:'Buprenorphine binds more tightly but switches the receptor on only partly, so it pushes the stronger drug off and withdrawal begins at once.', w:['It binds more tightly than the other drug, so something does happen.', 'It does the opposite here.', '', 'They are not typical.']},
      {q:'A patient in "opioid withdrawal" is confused, tremulous and has a temperature of 102.9 °F (39.4 °C). What should you think of first?', a:['Alcohol or benzodiazepine withdrawal, or sepsis', 'Normal opioid withdrawal', 'Too much buprenorphine', 'Constipation'], c:0, why:'Opioid withdrawal leaves the mind clear and causes little fever. Confusion and heat point to a more dangerous cause.', w:['', 'The mind stays clear, and the temperature is close to normal.', 'It causes sleepiness, not fever.', 'It does not cause fever and tremor.']}]}),
  C7('x7_iron', 'Iron overdose: vomiting, a quiet spell, then shock and acidosis', {
    sum:'Prenatal or iron tablets, bloody vomiting within 6 hours; the calm that follows can fool everyone',
    story:'A 19-year-old woman (nursing home cook), 9 weeks after giving birth, swallowed about 60 ferrous sulfate 325 mg tablets (65 mg of iron each, around 70 mg/kg) 8 hours ago. She vomited dark blood and had diarrhea, then felt better and nearly went home. Now she is drowsy and gray: heart rate 134, blood pressure 82/46, respiratory rate 32, pH 7.14, bicarbonate 9 mEq/L, lactate 8.2 mmol/L, glucose 212 mg/dL, iron 640 mcg/dL. The abdominal X-ray shows a clump of tablets in the stomach.',
    les:[{type:'sx', side:'B', signs:['Stage 1 (to 6 hours): vomiting, bloody diarrhea, belly pain. No gut symptoms by 6 hours makes serious poisoning unlikely', 'Stage 2 (6 to 24 hours): looks better, but the heart is fast and acid is building', 'Stage 3 (6 to 72 hours): shock, deep acidosis, drowsiness or coma, clotting trouble', 'Stage 4 (2 to 3 days) liver failure; stage 5 (2 to 8 weeks) scarring that blocks the stomach outlet']}],
    view:'body',
    key:['Iron burns the gut lining, then enters the blood faster than transferrin can carry it. Free iron slips into cells and poisons the mitochondria: no oxygen use, lactic acid, leaky vessels, a weak heart, a failing liver and a sleepy brain.',
      'Count the elemental iron: ferrous sulfate 20%, ferrous gluconate 12%, ferrous fumarate 33%. Under 20 mg/kg rarely harms; 20 to 60 mg/kg upsets the gut and may do more; over 60 mg/kg can be life-threatening.',
      'Take the level at 4 to 6 hours. Later it may look falsely low because the iron has already moved into cells. A sick patient with acidosis is treated whatever the number. Iron-binding capacity does not help.',
      'Deferoxamine binds free iron, and the complex may turn the urine a rusty pink ("vin rosé"). Watch for low blood pressure if it runs too fast, and for ARDS or Yersinia infection after more than 24 hours of it. Pregnancy is not a reason to hold it.',
      'What else could it be? Salicylate, metformin, methanol or ethylene glycol poisoning, acetaminophen liver failure, a bleeding ulcer, bowel ischemia, sepsis, diabetic ketoacidosis. Small children find iron tablets too, so ask who else was in the home.'],
    tx:{steps:['fluidFe', 'feLev', 'wbi', 'defer'], ok:['toxScreen', 'airwayO', 'wakeSafe'], harm:['charFe']},
    q:[{q:'Eight hours after an iron overdose the vomiting has stopped, but the pulse is 130 and bicarbonate is 14 mEq/L. What does this mean?', a:['Recovery: discharge', 'The deceptive second stage: cells are being poisoned', 'Allergy to iron', 'Dehydration only'], c:1, why:'Iron is moving from the blood into cells. A fast heart and a falling bicarbonate show that shock is coming.', w:['The falling bicarbonate speaks against it.', '', 'There is no rash and no wheeze.', 'It is part of it, but it does not explain the acid.']},
      {q:'Which treatment does NOT work for iron tablets?', a:['Whole bowel irrigation', 'Deferoxamine', 'IV fluid', 'Activated charcoal'], c:3, why:'Charcoal does not bind metals such as iron and lithium.', w:['It works: it washes the tablets out.', 'It works: it binds the iron in the blood.', 'It is needed to treat the shock.', '']}]}),
];
