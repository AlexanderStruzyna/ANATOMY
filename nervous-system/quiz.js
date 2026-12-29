// Quiz tab: Exam review questions from the cases, the muscle and reflex tables, the dermatome key points and a
// hand-written core bank. A reason after every pick (../deal.js QPICK), correct answers spread evenly across A to D, score by
// topic, and retry of the missed questions.
import {CASES, GROUPS} from './cases.js?v=662';
import {MUSC, NERVES, REFLEX, ROOT_INFO, CRANIAL} from './data.js?v=662';

const $ = s => document.querySelector(s);
const el = (t, a = {}, ...kids) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v); } for (const k of kids) if (k != null && k !== false) e.append(k); return e; };
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = hash(String(seed)); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const shuffle = (arr, r = Math.random) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const TOPICS = {derm:'Dermatomes, roots and reflexes', pn:'Peripheral nerves and plexus', cord:'Spinal cord and injury', cn:'Cranial nerves and brainstem', icu:'ICU and acute care'};
const GT = {rad:'derm', sci:'cord', cord:'cord', ce:'cord', plex:'pn', ul:'pn', ll:'pn', icu:'icu', cn:'cn', umn:'cn'};

// hand-written core bank: [topic, question, answer, [wrong, why wrong]..., rationale]
export const BANK = [
  ['cord', 'A patient 2 hours after a C6 complete injury has BP 78/40 and HR 46 with warm, dry legs. What is the cause?', 'Neurogenic shock', [['Spinal shock', 'Spinal shock is the loss of reflexes below the injury, not a hemodynamic state.'], ['Hypovolemic shock', 'Bleeding causes tachycardia and cold skin, not bradycardia with warm skin.'], ['Septic shock', 'Too early, and no source.']], 'Injury above T6 removes sympathetic outflow (T1-L2): vasodilation and unopposed vagal bradycardia. Treat with fluids then vasopressors (norepinephrine), atropine for bradycardia. Full answer: Neurogenic shock (loss of sympathetic tone).'],
  ['cord', 'Which finding makes a spinal cord injury incomplete (AIS B or better)?', 'Any sensation or motor function in S4-S5', [['A zone of partial preservation at the level', 'Partial preservation only applies to complete (AIS A) injuries.'], ['A bulbocavernosus reflex that has returned', 'A reflex is not voluntary function; it marks the end of spinal shock.'], ['Some movement in the hip flexors', 'Without sacral sparing the injury is still complete; this is a zone of partial preservation.']], 'ISNCSCI: incomplete means sacral sparing (light touch or pin at S4-5, deep anal pressure, or voluntary anal contraction).'],
  ['cord', 'AIS C versus AIS D depends on:', 'Whether half the key muscles are grade 3 or more', [['Whether sacral sensation is present', 'Sacral sparing separates A from B, not C from D.'], ['Whether reflexes have returned', 'Reflexes are not part of AIS grading.'], ['Whether the patient can walk 10 meters with a brace', 'Walking is a functional outcome, not part of the grade.']], 'AIS C: motor incomplete with fewer than half of key muscles below the level at grade ≥3. AIS D: at least half grade ≥3.'],
  ['cord', 'A man with T6 paraplegia from 2 years ago has BP 220/120, headache and flushing above the injury. First action?', 'Sit him up and lower the legs', [['Lie him flat and raise the legs', 'This raises BP further.'], ['Give IV labetalol first', 'Remove the trigger first; drugs are for persistent BP.'], ['Give atropine for the bradycardia', 'The bradycardia is a baroreflex response; treat the cause.']], 'Autonomic dysreflexia (injury at or above T6): a noxious stimulus below the injury triggers massive sympathetic discharge. Sit up, loosen clothing, find the trigger (bladder first). If SBP stays >150, a short-acting agent (nitrate paste, nifedipine). Full answer: Sit him up and lower the legs, then check the catheter.'],
  ['cord', 'Which syndrome causes same-side weakness and vibration loss with opposite-side pain and temperature loss?', 'Brown-Séquard syndrome', [['Central cord syndrome', 'Central cord gives arms weaker than legs, bilaterally.'], ['Anterior cord syndrome', 'Anterior cord gives bilateral weakness and pain loss, dorsal columns spared.'], ['Posterior cord syndrome', 'Only dorsal columns: power and pain sensation are kept.']], 'Hemisection: corticospinal and dorsal columns run on the same side; spinothalamic fibers cross within 1 to 2 segments.'],
  ['cord', 'An older man falls forward and hits his chin. He has weak hands and arms but walks with mild weakness. Most likely syndrome?', 'Central cord syndrome', [['Anterior cord syndrome', 'Anterior cord gives dense paralysis of the legs too.'], ['Brown-Séquard syndrome', 'Would be one-sided.'], ['Cauda equina syndrome', 'Cauda equina affects the legs, bladder and saddle, not the arms.']], 'Hyperextension in a stenotic cervical canal. Arm fibers run medially in the corticospinal tract and are hit most.'],
  ['cord', 'After aortic aneurysm repair a patient cannot move the legs or feel pinprick, but vibration and position are normal. Which artery?', 'Anterior spinal artery', [['Posterior spinal arteries', 'These supply the dorsal columns, which are spared here.'], ['Vertebral artery', 'Vertebral artery occlusion affects the brainstem and cerebellum.'], ['Middle cerebral artery', 'A cortical stroke would not spare vibration in both legs and abolish pin on both sides.']], 'The anterior two thirds of the cord (corticospinal, spinothalamic, anterior horns) is lost; dorsal columns survive. A lumbar drain to raise spinal perfusion pressure is used in and after aortic surgery. Full answer: Anterior spinal artery (artery of Adamkiewicz territory).'],
  ['cord', 'Which injury level usually needs a ventilator for life?', 'C3 and above', [['C5 to C6', 'C5 keeps part of the diaphragm; many wean.'], ['C7 to C8', 'C7 keeps the diaphragm; only accessory muscles are lost.'], ['T4 and below', 'T4 keeps the diaphragm and most intercostals above.']], '"C3, 4, 5 keeps the diaphragm alive." Complete injuries at C3 or higher lose phrenic output.'],
  ['cord', 'High-dose methylprednisolone for acute traumatic spinal cord injury is:', 'Not recommended as standard treatment', [['Required within 8 hours for all patients', 'That came from the NASCIS trials, whose findings were not reproduced.'], ['Indicated only for complete injuries', 'Complete injuries had no benefit either.'], ['Given for 7 days after surgery', 'Even NASCIS used 24 to 48 hours.']], 'AANS/CNS 2013: no routine methylprednisolone. AO Spine 2017 allows considering a 24 h course within 8 h, but it is not standard care. Full answer: Not recommended as standard; it adds infection and GI bleeding risk.'],
  ['cord', 'The target MAP after acute spinal cord injury is:', 'At least 75 to 80 and no higher than 90 to 95 mmHg, for 3 to 7 days', [['65 mmHg, the same as in sepsis', 'Too low for an injured cord that cannot autoregulate.'], ['Above 110 mmHg', 'Higher than recommended; adds cardiac risk.'], ['No target if he is awake', 'Hypotension worsens the secondary injury.']], 'Avoid SBP <90; keep MAP at least 75 to 80 and no higher than 90 to 95 mmHg for 3 to 7 days (fluids, then vasopressors).'],
  ['cord', 'Saddle anesthesia, painless urinary retention and absent ankle jerks after heavy lifting. What next?', 'Emergency MRI of the lumbar spine', [['Physiotherapy referral', 'Delaying decompression risks permanent incontinence.'], ['Plain X-ray', 'X-ray cannot show the disc.'], ['An epidural steroid injection', 'Useless and delays surgery.']], 'Suspected cauda equina syndrome: emergency MRI and urgent decompression. Painless retention with overflow (CES-R) has a worse prognosis.'],
  ['cord', 'Spinal shock ends when which reflex returns?', 'The bulbocavernosus reflex', [['The deep ankle jerk reflex', 'Deep tendon reflexes need days to weeks. Something else comes back earlier.'], ['The biceps tendon reflex', 'This is above most injuries.'], ['The delayed plantar reflex', 'It can show up early, but it does not mark the end.']], 'Squeeze the glans or clitoris (or tug the catheter) and feel the anal sphincter contract. Usually returns within 24 to 72 hours.'],
  ['derm', 'Which dermatome covers the nipple?', 'T4', [['T6', 'T6 is the xiphoid.'], ['T10', 'T10 is the umbilicus.'], ['T2', 'T2 is the apex of the axilla.']], 'Landmarks: T4 nipple, T6 xiphoid, T10 umbilicus, L1 inguinal ligament.'],
  ['derm', 'The umbilicus is supplied by which dermatome?', 'T10', [['T8', 'T8 lies between xiphoid and umbilicus.'], ['T12', 'T12 is just above the inguinal ligament.'], ['L1', 'L1 is the inguinal region.']], 'T10 = belly button ("T-ten, belly but-ten").'],
  ['derm', 'Sensation of the big toe and the dorsum of the foot tests which root?', 'L5', [['L4', 'L4 is the medial malleolus.'], ['S1', 'S1 is the lateral foot and little toe.'], ['L3', 'L3 is the medial knee.']], 'ASIA key point L5: dorsum of the foot at the third metatarsophalangeal joint; the first web space is classic L5.'],
  ['derm', 'Which reflex tests S1?', 'Ankle jerk', [['Knee jerk', 'Knee jerk is L3-L4.'], ['Biceps', 'Biceps is C5-6.'], ['Cremasteric', 'Cremasteric is L1-L2.']], 'Ankle (Achilles) reflex: S1-S2, tibial nerve.'],
  ['derm', 'An L4-5 posterolateral disc usually compresses which root?', 'L5', [['L4', 'L4 exits above the L4-5 disc through its foramen.'], ['S1', 'S1 is hit by L5-S1 discs.'], ['L3', 'Too high.']], 'Lumbar roots exit below their vertebra; a posterolateral disc catches the traversing root (the next one down). A far-lateral disc catches the exiting root.'],
  ['derm', 'Which key muscle tests L5 in the ASIA exam?', 'Extensor hallucis longus', [['Tibialis anterior', 'Ankle dorsiflexion is L4.'], ['Gastrocnemius', 'Plantar flexion is S1.'], ['Quadriceps', 'Knee extension is L3.']], 'ASIA key muscles: L2 hip flexors, L3 knee extensors, L4 ankle dorsiflexors, L5 long toe extensors, S1 ankle plantar flexors.'],
  ['derm', 'A painful band of blisters from the spine to the umbilicus on one side is:', 'Herpes zoster in the T10 dermatome', [['Contact dermatitis from a belt', 'Does not follow a dermatome or stop at the midline.'], ['T10 radiculopathy from a disc', 'Thoracic discs are rare and do not blister.'], ['Herpes zoster in the T4 dermatome', 'T4 is at the nipple.']], 'Zoster reactivates in one dorsal root ganglion and stops sharply at the midline.'],
  ['pn', 'Wrist drop after a humeral shaft fracture, triceps strong. Where is the lesion?', 'Radial nerve in the spiral groove', [['Radial nerve in the axilla', 'An axillary lesion also weakens triceps.'], ['Posterior interosseous nerve at the elbow', 'PIN spares wrist extension (ECRL) and sensation.'], ['C7 root at the neck', 'C7 weakens triceps and wrist flexors too.']], 'Triceps branches leave before the spiral groove, so triceps is spared. Most recover (neurapraxia); cock-up splint.'],
  ['pn', 'Which test best shows carpal tunnel syndrome weakness?', 'Thumb abduction', [['Finger abduction', 'Interossei are ulnar.'], ['Thumb adduction', 'Adductor pollicis is ulnar.'], ['Wrist flexion', 'FCR is supplied above the wrist.']], 'Median nerve at the wrist: LOAF muscles (lateral lumbricals, opponens, APB, FPB superficial head); palm sensation spared because the palmar branch passes over the tunnel. Full answer: Thumb abduction (abductor pollicis brevis).'],
  ['pn', 'Ulnar nerve lesion at the elbow versus at the wrist (Guyon canal): which sign points to the elbow?', 'Numbness on the back of the hand', [['Clawing of the ring and little fingers', 'Clawing can be worse in wrist lesions (ulnar paradox).'], ['Weak first dorsal interosseous', 'Both lesions weaken the interossei.'], ['Positive Froment sign', 'Both lesions weaken adductor pollicis.']], 'The dorsal cutaneous branch leaves 5 to 8 cm above the wrist, so it is spared in Guyon canal lesions. Full answer: Numbness on the dorsum of the hand (ulnar side).'],
  ['pn', 'Foot drop with weak eversion but normal inversion and a normal ankle jerk. Lesion?', 'Common fibular nerve at the fibular neck', [['L5 root at the disc space', 'L5 also weakens inversion (tibialis posterior) and hip abduction.'], ['Sciatic nerve at the hip', 'Sciatic lesions weaken knee flexion and the ankle jerk may be reduced.'], ['Tibial nerve behind the knee joint line', 'Tibial nerve gives weak plantar flexion, not foot drop.']], 'Tibialis posterior (inversion) is tibial (L5): weak in L5 radiculopathy, normal in fibular palsy.'],
  ['pn', 'Winged scapula when pushing against a wall: which nerve?', 'Long thoracic nerve', [['Accessory nerve', 'Trapezius palsy gives lateral winging on abduction and a dropped shoulder.'], ['Dorsal scapular', 'Rhomboid weakness gives subtle winging.'], ['Suprascapular', 'Gives weak external rotation and abduction, no winging.']], 'Long thoracic nerve (C5-C7) runs on the chest wall: injured by surgery (mastectomy, axillary dissection) or heavy loads. Full answer: Long thoracic nerve (serratus anterior).'],
  ['pn', 'A newborn after shoulder dystocia holds the arm adducted, internally rotated, elbow extended and wrist flexed. Which part of the plexus?', 'Upper trunk (C5-C6)', [['Lower trunk (C8-T1)', 'That is Klumpke, with a claw hand.'], ['Posterior cord (C5-T1)', 'Would give wrist drop and weak deltoid but not this posture.'], ['Medial cord (C8-T1)', 'Would affect the hand intrinsics.']], 'The "waiter\'s tip" posture: weak deltoid, supraspinatus, infraspinatus, biceps.'],
  ['pn', 'Burning numbness of the outer thigh, power and reflexes normal, in an obese patient with a tight belt:', 'Lateral femoral cutaneous nerve', [['L3 radiculopathy from a disc', 'Would weaken knee extension and reduce the knee jerk.'], ['Femoral neuropathy at the groin', 'Weak quadriceps and lost knee jerk.'], ['Obturator neuropathy', 'Medial thigh, weak adduction.']], 'A purely sensory nerve compressed under the inguinal ligament near the ASIS. Full answer: Meralgia paresthetica (lateral femoral cutaneous nerve).'],
  ['pn', 'Which nerve is at risk with an intramuscular injection in the lower medial buttock?', 'Sciatic nerve', [['Superior gluteal nerve', 'Lies superiorly; at risk with upper-inner injections causing Trendelenburg gait.'], ['Femoral nerve', 'In the anterior thigh.'], ['Pudendal nerve', 'Deep, medial, at the ischial spine.']], 'Use the ventrogluteal site or the upper outer quadrant.'],
  ['pn', 'Trendelenburg gait (pelvis drops on the opposite side when standing on the affected leg) points to:', 'Superior gluteal nerve', [['Inferior gluteal nerve', 'Gluteus maximus: difficulty climbing stairs, rising from a chair.'], ['Femoral nerve', 'Knee buckling.'], ['Obturator nerve', 'Adductor weakness, circumduction.']], 'The hip abductors on the STANCE side are weak, so the opposite side of the pelvis drops. Full answer: Superior gluteal nerve (gluteus medius and minimus).'],
  ['icu', 'A GBS patient has a vital capacity of 15 mL/kg and a weak cough. Best action?', 'Elective intubation in the ICU', [['Wait until the PaCO2 rises', 'Hypercapnia is a late sign in neuromuscular failure.'], ['Start BiPAP and observe', 'NIV is generally avoided in GBS because of bulbar weakness and rapid progression.'], ['Give IV corticosteroids', 'Steroids do not help GBS.']], 'The 20/30/40 rule: VC <20 mL/kg, NIF weaker than -30 cmH2O, maximal expiratory pressure <40 cmH2O predict the need for ventilation.'],
  ['icu', 'Which neuromuscular blocker must be avoided in a patient bedbound for 2 weeks with critical illness weakness?', 'Succinylcholine', [['Rocuronium', 'Non-depolarizing agents do not cause hyperkalemia.'], ['Cisatracurium', 'Non-depolarizing; safe from this standpoint.'], ['Vecuronium', 'Non-depolarizing; no hyperkalemia.']], 'Denervation and immobility up-regulate extrajunctional acetylcholine receptors; succinylcholine then releases enough potassium to stop the heart.'],
  ['icu', 'CSF in Guillain-Barré syndrome typically shows:', 'High protein with normal white cell count', [['High white cells and low glucose', 'This is bacterial meningitis.'], ['Oligoclonal bands with normal protein', 'Typical of multiple sclerosis.'], ['Xanthochromia with many red cells', 'Suggests subarachnoid hemorrhage.']], 'Albuminocytological dissociation; may be normal in the first week. Cells >50 suggest another cause (HIV, Lyme, lymphoma).'],
  ['icu', 'In myasthenic crisis, which drug can precipitate worsening?', 'Magnesium sulfate', [['IVIG', 'IVIG is a treatment.'], ['Pyridostigmine at usual dose', 'Usual treatment; it is held only when intubated.'], ['Plasma exchange', 'Treatment of choice in crisis.']], 'Avoid magnesium, aminoglycosides, fluoroquinolones, macrolides, beta-blockers and neuromuscular blockers where possible.'],
  ['icu', 'Upper vs lower motor neuron: which sign is LOWER motor neuron?', 'Fasciculations and wasting', [['Spasticity', 'UMN.'], ['Upgoing plantar (Babinski)', 'UMN.'], ['Clonus', 'UMN.']], 'LMN: weakness, wasting, fasciculations, low tone, reduced reflexes. UMN: spasticity, brisk reflexes, clonus, Babinski, little wasting.'],
  ['icu', 'Long-term care: a paraplegic patient\'s urine catheter is kinked and the BP is 200/110. What is happening?', 'Autonomic dysreflexia', [['Pain from a UTI', 'An infection can be the trigger, but it does not push the pressure to 200/110 by itself.'], ['Neurogenic shock', 'Shock is low BP.'], ['Pre-eclampsia', 'Wrong context.']], 'Straighten or change the catheter first; the BP usually falls quickly. Full answer: Autonomic dysreflexia triggered by bladder distension.'],
  ['icu', 'Rapidly ascending weakness after a diarrheal illness with areflexia:', 'Guillain-Barré syndrome', [['Myasthenia gravis', 'Reflexes preserved, fatigable ptosis.'], ['Botulism', 'Descending, pupils dilated, early cranial nerves.'], ['Transverse myelitis', 'Sensory level and bladder involvement, reflexes may be brisk later.']], 'GBS: AIDP is most common in the West; Campylobacter is linked to the axonal variant (AMAN). Treat with IVIG or plasma exchange.'],
  ['cn', 'A painful third nerve palsy with a dilated pupil needs:', 'Urgent CT angiography', [['Observation for 3 months', 'Only pupil-sparing microvascular palsies are observed.'], ['High-dose oral steroids', 'No role.'], ['An eye patch alone', 'Misses a life-threatening aneurysm.']], 'Pupillomotor fibers run on the outside of CN III and are compressed first. Full answer: Urgent CT angiography for a posterior communicating artery aneurysm.'],
  ['cn', 'Forehead spared, lower face weak on one side:', 'Central facial palsy, as in stroke', [['Bell palsy of recent onset', 'Bell palsy (LMN) involves the forehead too.'], ['Tumor in the parotid gland', 'An LMN lesion: whole face.'], ['Ramsay Hunt syndrome with ear vesicles', 'LMN with vesicles in the ear.']], 'The upper face gets cortical input from both hemispheres. Full answer: Upper motor neuron (central) facial palsy, e.g. stroke.'],
  ['cn', 'Tongue deviates to the right on protrusion. Which nerve is weak?', 'Right hypoglossal', [['Left hypoglossal', 'The tongue points toward the weak side.'], ['Right vagus', 'Uvula deviates AWAY from a weak vagus.'], ['Right facial', 'The facial nerve does not move the tongue.']], 'Genioglossus pushes the tongue forward and to the opposite side; the weak side lets the tongue fall towards it.'],
  ['cn', 'Lateral medullary (Wallenberg) syndrome gives loss of pain and temperature on:', 'The same side of the face and the opposite side of the body', [['The same side of the face and the same side of the body', 'The spinothalamic tract has already crossed.'], ['The opposite side of the face and the same side of the body', 'The trigeminal spinal nucleus is ipsilateral.'], ['Both sides of the body, sparing the face', 'One-sided lesion.']], 'Vertebral or PICA occlusion: spinal trigeminal nucleus (ipsilateral face), spinothalamic tract (contralateral body), Horner, ataxia, dysphagia and hoarseness (nucleus ambiguus), vertigo.'],
  ['cn', 'Hoarseness after thyroid surgery is caused by injury to:', 'The recurrent laryngeal nerve (vagus)', [['The hypoglossal nerve', 'Tongue, not voice.'], ['The superior laryngeal nerve internal branch', 'This gives sensory loss above the cords.'], ['The glossopharyngeal nerve', 'Gag and taste of the posterior tongue.']], 'Bilateral injury can cause stridor and airway obstruction.'],
  ['cn', 'A patient cannot look outward with the left eye and has double vision worse at distance. Nerve?', 'Left abducens', [['Left oculomotor', 'CN III gives a down-and-out eye with ptosis.'], ['Left trochlear', 'Vertical diplopia on looking down.'], ['Right abducens', 'The left eye is the one not abducting.']], 'CN VI has the longest intracranial course and is a false localizing sign in raised ICP.'],
];

function caseQs() {
  const out = [];
  for (const c of CASES) {
    const tp = GT[c.g] || 'icu';
    (c.q || []).forEach((q, i) => out.push({key:`${c.id}:q${i}`, tp, q:q.q, a:q.a[q.c], w:q.a.map((t, j) => [t, q.w?.[j] || null]).filter((_, j) => j !== q.c), why:q.why, link:c.id}));
    // presentation -> diagnosis
    const same = CASES.filter(x => x.g === c.g && x.id !== c.id), pool = same.length >= 3 ? same : same.concat(CASES.filter(x => x.id !== c.id && GT[x.g] === tp));
    const r = rng(c.id + 'dx'), w = shuffle(pool, r).slice(0, 3);
    if (w.length === 3) out.push({key:`${c.id}:dx`, tp, q:`${c.story} What is the most likely diagnosis?`, a:c.t, w:w.map(x => [x.t, `That would look different: ${x.sum.replace(/\.$/, '')}.`]), why:(c.key || []).slice(0, 2).join(' '), link:c.id});
  }
  return out;
}
function tableQs() {
  const out = [], names = Object.keys(MUSC), nerveKeys = [...new Set(Object.values(MUSC).map(m => m.n))];
  const nn = k => NERVES[k]?.n || k, some = l => l.length > 3 ? l.slice(0, 3).join(', ') + ' and others' : l.join(' and ');
  for (const m of names) {
    const d = MUSC[m]; if (!NERVES[d.n]) continue; const r = rng(m);
    const wrong = shuffle(nerveKeys.filter(k => k !== d.n && NERVES[k]), r).slice(0, 3);
    out.push({key:'mn:' + m, tp:'pn', q:`Which nerve supplies ${m}?`, a:nn(d.n), w:wrong.map(k => [nn(k), `It supplies other muscles: ${some(names.filter(x => MUSC[x].n === k))}.`]), why:`${m[0].toUpperCase() + m.slice(1)}: ${nn(d.n)}, roots ${d.r.join(', ')}. Test: ${d.a}.`});
    if (d.r?.length) { const main = d.r[0], idx = ['C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'T1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2'].filter(x => !d.r.includes(x));
      const near = shuffle(idx.filter(x => x[0] === main[0]), r).slice(0, 3); if (near.length === 3) out.push({key:'mr:' + m, tp:'derm', q:`Which root is the MAIN supply of ${m}?`, a:main, w:near.map(x => { const l = names.filter(y => MUSC[y].r?.[0] === x); return [x, l.length ? `${x} is the main root of other muscles: ${some(l)}.` : `${x} is not the main root of any muscle that is tested at the bedside.`]; }), why:`${m}: roots ${d.r.join(', ')} (main ${main}). ${d.a}.`}); }
  }
  const rx = Object.entries(REFLEX).filter(([k, v]) => v.roots?.length && !['plantar'].includes(k));
  for (const [k, v] of rx) { const r = rng('rx' + k); const others = shuffle(rx.filter(([k2, v2]) => v2.roots[0] !== v.roots[0]).map(([, v2]) => v2.roots.join('-')), r); const w = [...new Set(others)].slice(0, 3);
    if (w.length === 3) out.push({key:'rx:' + k, tp:'derm', q:`The ${v.n} reflex tests which root level?`, a:v.roots.join('-'), w:w.map(x => [x, `That level belongs to another reflex: ${rx.filter(([, y]) => y.roots.join('-') === x).map(([, y]) => y.n.toLowerCase()).join(' or ')}.`]), why:`${v.n}: ${v.roots.join(', ')} via the ${NERVES[v.nerve]?.n || v.nerve}. How: ${v.how}`}); }
  const kp = Object.entries(ROOT_INFO).filter(([, v]) => v.kp);
  for (const [k, v] of kp) { const r = rng('kp' + k); const w = shuffle(kp.filter(([k2]) => k2 !== k), r).slice(0, 3);
    out.push({key:'kp:' + k, tp:'derm', q:`Which dermatome's ASIA sensory key point is: "${v.kp}"?`, a:k, w:w.map(([k2]) => [k2, `The key point of ${k2} is another place: ${ROOT_INFO[k2].kp}.`]), why:`${k} key point: ${v.kp}.${v.km ? ' Key muscle: ' + v.km + '.' : ''}`}); }
  const km = Object.entries(ROOT_INFO).filter(([, v]) => v.km);
  for (const [k, v] of km) { const r = rng('km' + k); const w = shuffle(km.filter(([k2]) => k2 !== k), r).slice(0, 3);
    out.push({key:'km:' + k, tp:'derm', q:`The ASIA key muscle "${v.km}" tests which root?`, a:k, w:w.map(([k2]) => [k2, `The key muscle of ${k2} is another one: ${ROOT_INFO[k2].km}.`]), why:`${k}: ${v.km}.`}); }
  const cn = Object.values(CRANIAL);
  for (const c of cn) { const r = rng('cn' + c.n); const w = shuffle(cn.filter(x => x !== c), r).slice(0, 3);
    out.push({key:'cn:' + c.n, tp:'cn', q:`Which cranial nerve do you test like this: "${c.test.split('.')[0]}"?`, a:c.n, w:w.map(x => [x.n, `This nerve has other jobs: ${x.f}.`]), why:`${c.n}: ${c.f}. ${c.test}`}); }
  return out;
}
let ALL = null;
function all() {
  if (ALL) return ALL;
  ALL = [...BANK.map(([tp, q, a, w, why], i) => ({key:'b' + i, tp, q, a, w, why})), ...caseQs(), ...tableQs()];
  return ALL;
}

const Z = {topic:'all', n:15, list:[], i:0, ans:{}, picks:{}, missed:[], done:false};   // ans: the first pick of each question, picks: all of them
const STORE = 'ns.quiz';
const saved = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
function newQuiz(keys) {
  const pool = all().filter(q => Z.topic === 'all' || q.tp === Z.topic);
  // mix: core bank and case questions weigh more than table drills
  const pri = q => /^b|:dx|:q/.test(q.key) ? 0 : 1;
  Z.list = keys ? keys.map(k => all().find(q => q.key === k)).filter(Boolean) : shuffle(pool).sort((a, b) => pri(a) - pri(b) || 0).slice(0, Math.ceil(Z.n * 0.65)).concat(shuffle(pool.filter(q => pri(q))).slice(0, Z.n)).slice(0, Z.n);
  Z.list = shuffle(Z.list);
  // spread correct letters evenly over A to D with no pattern (../deal.js)
  const next = DEAL();
  Z.opts = Z.list.map(q => { const w = shuffle(q.w).slice(0, 3); const o = [...w]; o.splice(next(w.length + 1), 0, [q.a, null, true]); return o; });
  Z.i = 0; Z.ans = {}; Z.picks = {}; Z.done = false;
}
export function renderQuiz(APP) {
  const p = $('#p-quiz'); p.innerHTML = '';
  if (!Z.list.length) newQuiz();
  const sv = saved();
  const top = el('div', {style:'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px'});
  const sel = el('select', {'aria-label':'Topic'}); sel.append(el('option', {value:'all'}, 'All topics')); for (const [k, n] of Object.entries(TOPICS)) sel.append(el('option', {value:k}, n)); sel.value = Z.topic;
  sel.onchange = () => { Z.topic = sel.value; newQuiz(); renderQuiz(APP); };
  const nsel = el('select', {'aria-label':'Number of questions'}); for (const n of [10, 15, 25, 40]) nsel.append(el('option', {value:n}, n + ' questions')); nsel.value = Z.n;
  nsel.onchange = () => { Z.n = +nsel.value; newQuiz(); renderQuiz(APP); };
  top.append(sel, nsel, el('button', {class:'btn sm', on:{click:() => { newQuiz(); renderQuiz(APP); }}}, '↺ New quiz'));
  if ((sv.missed || []).length) top.append(el('button', {class:'btn sm', on:{click:() => { newQuiz(sv.missed); renderQuiz(APP); }}}, `Retry missed (${sv.missed.length})`));
  p.append(top);
  p.append(el('p', {class:'small'}, `${all().length} questions in the bank. Every choice gets a reason: why it is not the best answer, or why it is right. The first pick counts, and you can choose again.`));
  if (Z.done) return p.append(summary(APP));
  const q = Z.list[Z.i], opts = Z.opts[Z.i], at = Z.i, last = at === Z.list.length - 1;
  p.append(el('div', {class:'small', style:'margin-bottom:4px'}, `Question ${at + 1} of ${Z.list.length} · ${TOPICS[q.tp]}`));
  p.append(el('div', {class:'qbox', style:'font-weight:600;line-height:1.45;margin-bottom:8px'}, q.q));
  const btns = opts.map((o, j) => el('button', {class:'btn qopt', style:'line-height:1.35;padding:9px 10px'}, el('b', {}, 'ABCD'[j] + '. '), o[0])), box = el('div');
  const next = el('button', {class:'btn', on:{click:() => { if (last) finishQuiz(); else Z.i++; renderQuiz(APP); }}}, last ? 'See results' : 'Next ›');
  p.append(...btns, box, el('div', {style:'display:flex;gap:8px;margin-top:8px'}, next, at ? el('button', {class:'btn', on:{click:() => { Z.i--; renderQuiz(APP); }}}, 'Back') : null));
  // a reason after every pick, Next always there (../deal.js QPICK)
  QPICK({opts:btns, texts:opts.map(o => o[0]), right:opts.findIndex(o => o[2]), why:q.why, reason:j => opts[j][1], box, next, lit:'go', cls:['right', 'wrong'], done:Z.picks[at] ||= [], first:(ok, j) => { Z.ans[at] = j; },
    more:ok => ok && q.link ? el('button', {class:'btn sm', on:{click:() => { window.__ui.loadCase(q.link); window.__ui.openTab('cases'); }}}, 'Open this case in 3D') : null});
}
function finishQuiz() {
  Z.done = true; const sv = saved(); const missed = new Set(sv.missed || []), byT = sv.byT || {};
  Z.list.forEach((q, i) => { const ok = !!Z.opts[i][Z.ans[i]]?.[2]; const t = byT[q.tp] ||= [0, 0]; t[1]++; if (ok) { t[0]++; missed.delete(q.key); } else missed.add(q.key); });
  localStorage.setItem(STORE, JSON.stringify({missed:[...missed], byT}));
}
function summary(APP) {
  const b = el('div'); let right = 0; const t = {};
  Z.list.forEach((q, i) => { const ok = !!Z.opts[i][Z.ans[i]]?.[2]; if (ok) right++; const x = t[q.tp] ||= [0, 0]; x[1]++; if (ok) x[0]++; });
  b.append(el('h4', {}, `Score: ${right} / ${Z.list.length} (${Math.round(right / Z.list.length * 100)}%)`));
  const tb = el('table', {class:'t'}, el('tr', {}, el('th', {}, 'Topic'), el('th', {}, 'This quiz'), el('th', {}, 'All time')));
  const sv = saved();
  for (const [k, n] of Object.entries(TOPICS)) { const a = t[k], at = sv.byT?.[k]; if (!a && !at) continue; tb.append(el('tr', {}, el('td', {}, n), el('td', {}, a ? `${a[0]}/${a[1]}` : '–'), el('td', {}, at ? `${Math.round(at[0] / at[1] * 100)}% of ${at[1]}` : '–'))); }
  b.append(tb);
  const wrong = Z.list.map((q, i) => [q, i]).filter(([, i]) => !Z.opts[i][Z.ans[i]]?.[2]);
  if (wrong.length) { const host = el('div'); b.append(el('h4', {}, 'Look again at what you missed'), host); QREVIEW(host, wrong.map(([q, i]) => ({topic:TOPICS[q.tp], q:q.q, opts:Z.opts[i].map(o => o[0]), right:Z.opts[i].findIndex(o => o[2]), why:q.why, reason:j => Z.opts[i][j][1], picks:Z.picks[i] || []}))); b.append(el('button', {class:'btn', on:{click:() => { newQuiz(wrong.map(([q]) => q.key)); renderQuiz(APP); }}}, `Retry these ${wrong.length}`)); }
  b.append(el('button', {class:'btn', style:'margin-left:6px', on:{click:() => { localStorage.removeItem(STORE); renderQuiz(APP); }}}, 'Reset all-time scores'));
  return b;
}
