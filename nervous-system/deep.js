// Deep anatomy and physiology for the nervous system simulator: extra topics merged into window.ORGAN_PARTS (read by organparts.js).
// Part: [name, what and where, what it does, clinical, image search, numbers]. kind:'phys' topics list under "Physiology: how it works".
(() => {
const D = window.ORGAN_PARTS = window.ORGAN_PARTS || {};
const add = (k, o) => { if (D[k]) D[k].groups.push(...o.groups); else D[k] = o; };
const p = (n, w, d, c, v) => [n, w, d, c, '', v || ''];

add('Spinal nerves and plexuses', {aka: ['Brachial plexus', 'Lumbar plexus', 'Sacral plexus', 'Cervical plexus', 'Spinal nerve', 'Nerve roots'],
 sum: '31 pairs of spinal nerves (8 cervical, 12 thoracic, 5 lumbar, 5 sacral, 1 coccygeal). In the limbs they mix in plexuses so each nerve carries several roots.',
 groups: [
 ['Spinal nerve', [
  p('Dorsal and ventral roots', 'Dorsal root (sensory, with dorsal root ganglion) and ventral root (motor) join in the intervertebral foramen.', 'Form the mixed spinal nerve.', 'Disc herniation usually hits the traversing root below: L4/L5 disc compresses L5 (posterolateral). C-spine roots exit above their vertebra, so the C5/C6 disc hits C6.'),
  p('Dorsal and ventral rami', 'Dorsal rami supply back muscles and skin; ventral rami form plexuses and intercostal nerves.', 'Distribute the spinal nerve.', 'Intercostal nerve blocks and erector spinae plane blocks target these for rib fracture pain.'),
 ]],
 ['Cervical and brachial plexus', [
  p('Cervical plexus', 'Ventral rami C1 to C4 under sternocleidomastoid.', 'Skin of neck and ear (lesser occipital, great auricular, transverse cervical, supraclavicular); ansa cervicalis to strap muscles; phrenic contribution.', 'Superficial cervical plexus block for carotid surgery and clavicle fractures.'),
  p('Brachial plexus layout', 'C5 to T1: roots (between scalenes), trunks (upper, middle, lower, posterior triangle), divisions (behind clavicle), cords (lateral, posterior, medial around the axillary artery), branches.', 'Supplies the whole upper limb.', 'Upper trunk (Erb, C5 to C6) injury after shoulder dystocia or a fall on the shoulder: "waiter tip". Lower trunk (Klumpke, C8 to T1): claw hand, possibly Horner syndrome. Pancoast tumor invades the lower trunk.', 'Remember "Read That Damn Cadaver Book"'),
  p('Musculocutaneous nerve', 'Lateral cord, C5 to C7, through coracobrachialis.', 'Elbow flexion (biceps, brachialis), skin of the lateral forearm.', 'Weak elbow flexion and supination; rare isolated injury.'),
  p('Axillary nerve', 'Posterior cord, C5 to C6, round the surgical neck of the humerus.', 'Deltoid and teres minor; skin over the "regimental badge" area.', 'Injured in shoulder dislocation and surgical neck fracture: check badge sensation before and after reduction.'),
  p('Radial nerve', 'Posterior cord, C5 to T1, spirals in the radial groove of the humerus, divides at the elbow into posterior interosseous (motor) and superficial (sensory).', 'Extends elbow, wrist and fingers; skin of the back of the hand.', 'Mid-shaft humerus fracture or "Saturday night palsy": wrist drop. Crutch palsy in the axilla also weakens triceps.'),
  p('Median nerve', 'Lateral and medial cords, C6 to T1, through the cubital fossa and the carpal tunnel.', 'Forearm flexors, thenar muscles (LOAF: lateral two lumbricals, opponens, abductor and flexor pollicis brevis), skin of the lateral palm and 3.5 fingers.', 'Carpal tunnel syndrome: night tingling, thenar wasting. Supracondylar fracture in children can injure the anterior interosseous branch (cannot make an "OK" sign).'),
  p('Ulnar nerve', 'Medial cord, C8 to T1, behind the medial epicondyle, through Guyon canal.', 'Most small hand muscles, flexor carpi ulnaris, part of flexor digitorum profundus; skin of the medial 1.5 fingers.', 'Elbow compression or fracture: claw of ring and little fingers, Froment sign (pinch with thumb flexion). Funny bone pain. Monitoring site for neuromuscular block (adductor pollicis).'),
 ]],
 ['Lumbar and sacral plexus', [
  p('Lumbar plexus', 'Ventral rami L1 to L4 inside psoas.', 'Iliohypogastric, ilioinguinal, genitofemoral, lateral femoral cutaneous, femoral and obturator nerves.', 'Psoas hematoma (anticoagulation) compresses the femoral nerve: groin pain, weak knee extension.'),
  p('Femoral nerve', 'L2 to L4, under the inguinal ligament lateral to the artery (NAVY: nerve, artery, vein, Y-fronts).', 'Hip flexion (iliacus), knee extension (quadriceps), skin of the front thigh; saphenous branch to the medial leg.', 'Femoral nerve or fascia iliaca block for hip fracture pain. Lost knee jerk (L3 to L4).'),
  p('Obturator nerve', 'L2 to L4, through the obturator foramen.', 'Thigh adduction; small area of medial thigh skin.', 'Injured in pelvic surgery and fractures: weak adduction, wide-based gait.'),
  p('Lateral femoral cutaneous nerve', 'L2 to L3, under or through the inguinal ligament near the ASIS.', 'Skin of the lateral thigh.', 'Meralgia paresthetica: burning lateral thigh from tight belts, obesity, pregnancy, prone positioning.'),
  p('Sciatic nerve', 'L4 to S3, through the greater sciatic foramen below piriformis, down the back of the thigh, splits into tibial and common fibular (peroneal) above the knee.', 'Hamstrings and everything below the knee.', 'Posterior hip dislocation and IM injections placed wrongly injure it; give gluteal injections in the upper outer quadrant or ventrogluteal site.'),
  p('Common fibular (peroneal) nerve', 'Wraps around the fibular neck.', 'Ankle dorsiflexion and eversion; skin of the dorsum of the foot.', 'Most commonly injured leg nerve: foot drop from fibular neck fracture, tight casts, leg crossing, prolonged lateral positioning. Pad the fibular head in ICU.'),
  p('Tibial nerve', 'Through the popliteal fossa, behind the medial malleolus in the tarsal tunnel.', 'Plantarflexion, toe flexion, sole sensation.', 'Tarsal tunnel syndrome; ankle jerk (S1).'),
 ]],
 ]});

add('Spinal cord blood supply and levels', {aka: ['Artery of Adamkiewicz', 'Anterior spinal artery', 'Spinal cord ischemia', 'Vertebral levels'],
 sum: 'The cord gets one anterior and two posterior longitudinal arteries fed by segmental vessels. The cord ends higher than the spine.',
 groups: [
 ['Blood supply', [
  p('Anterior spinal artery', 'Single midline artery from both vertebral arteries, reinforced by radicular arteries.', 'Supplies the front two thirds of the cord: corticospinal and spinothalamic tracts, anterior horns.', 'Anterior cord syndrome: paralysis and loss of pain and temperature with preserved vibration and position sense.'),
  p('Posterior spinal arteries', 'Paired arteries along the dorsal roots with many feeders.', 'Supply the back third, mainly dorsal columns.', 'Posterior cord infarcts are rare thanks to rich collaterals.'),
  p('Artery of Adamkiewicz (great radicular artery)', 'Largest feeder to the anterior spinal artery, usually on the left between T9 and T12.', 'Main supply to the lower thoracic cord and conus.', 'At risk in thoracoabdominal aortic repair and TEVAR: lumbar CSF drainage (keep CSF pressure about 10 mmHg) and higher MAP protect the cord. Watershed at about T4 to T8.'),
 ]],
 ['Cord vs spine levels', [
  p('Cord and vertebral levels', 'The cord ends at about L1 to L2 in adults (L3 in neonates); below are the cauda equina roots.', 'Roots descend increasingly steeply to exit their foramina.', 'Lumbar puncture at L3/L4 or L4/L5 (Tuffier line across the iliac crests at about L4) avoids the cord. Cord segments lie higher than their vertebrae: T10 cord segment sits at about T8 vertebra.'),
  p('Cauda equina vs conus medullaris', 'Cauda equina: lumbosacral roots in the thecal sac. Conus: lowest cord segments (S2 to S5).', 'Different injury patterns.', 'Cauda equina syndrome: saddle anesthesia, urinary retention (post-void residual over 200 mL), bilateral sciatica, weak legs, lower motor neuron signs: urgent MRI and decompression. Conus lesions give early sphincter loss with mixed signs.'),
 ]],
 ]});

add('Dermatomes and myotomes', {aka: ['Dermatome', 'Myotome', 'Key muscles', 'Sensory levels'],
 sum: 'Each root supplies a strip of skin (dermatome) and a set of muscles (myotome). Key points let you find the level of a cord or root lesion quickly.',
 groups: [
 ['Key sensory points', [
  p('C2 to C4', 'C2 back of the head; C3 neck; C4 top of the shoulder (acromioclavicular joint).', 'Neck and shoulder skin.', 'Injury at C4 or above threatens breathing (phrenic C3 to C5).'),
  p('C5 to T1 (arm)', 'C5 lateral arm (badge area); C6 thumb; C7 middle finger; C8 little finger; T1 medial forearm/elbow.', 'Upper limb skin.', 'Cervical radiculopathy: pain and numbness follow these strips; C6 and C7 are the most common.'),
  p('Trunk landmarks', 'T4 nipple line; T6 xiphoid; T10 umbilicus; L1 inguinal ligament.', 'Quick sensory level checks.', 'Spinal and epidural block height: T4 to T6 needed for cesarean section. Hypotension and bradycardia when the block reaches T1 to T4 (cardioaccelerator fibers).'),
  p('L2 to S5 (leg and perineum)', 'L2 upper thigh; L3 medial knee; L4 medial malleolus; L5 dorsum of foot and big toe; S1 lateral foot and heel; S2 back of the thigh; S3 to S5 saddle (perianal).', 'Lower limb and perineal skin.', 'Sacral sparing (perianal sensation, voluntary anal contraction) means an incomplete cord injury with better recovery chances.'),
 ]],
 ['Key muscles (ASIA)', [
  p('Upper limb myotomes', 'C5 elbow flexors; C6 wrist extensors; C7 elbow extensors; C8 finger flexors (middle finger); T1 little finger abductors.', 'Motor level of cord injury.', 'C5 injury can still shrug and flex the elbow; C7 can push up and transfer. Graded 0 to 5.'),
  p('Lower limb myotomes', 'L2 hip flexors; L3 knee extensors; L4 ankle dorsiflexors; L5 long toe extensors; S1 ankle plantar flexors.', 'Motor level in the legs.', 'Foot drop: L5 root (also weak hip abduction and inversion), common fibular nerve (inversion spared), or sciatic.'),
  p('ASIA impairment scale', 'A complete (no S4 to S5 function); B sensory incomplete; C motor incomplete with most key muscles below level under grade 3; D most at grade 3 or more; E normal.', 'Standard classification of cord injury.', 'Initial grade predicts recovery: A rarely walks, C and D often do.'),
 ]],
 ]});

// ---------------- physiology ----------------
add('Reflexes', {kind: 'phys', aka: ['Reflex arc', 'Stretch reflex', 'Deep tendon reflexes', 'Babinski', 'Clonus'],
 sum: 'A reflex is an automatic loop from receptor to spinal cord to muscle. Tests show which roots work and whether the upper motor neuron brake is intact.',
 groups: [
 ['Loops', [
  p('Monosynaptic stretch reflex', 'Muscle spindle (Ia afferent) synapses directly on the alpha motor neuron of the same muscle; reciprocal inhibition relaxes the antagonist.', 'Resists sudden stretch, keeps posture.', 'Brisk with upper motor neuron lesions (loss of descending inhibition); absent with root, nerve or muscle disease and in spinal shock.'),
  p('Tendon reflex roots', 'Biceps C5 to C6; brachioradialis C6; triceps C7; knee L3 to L4; ankle S1.', 'Root-level checks.', 'Absent ankle jerk in S1 radiculopathy, peripheral neuropathy and older adults. Graded 0 to 4+.'),
  p('Withdrawal and crossed extensor reflex', 'Polysynaptic: painful stimulus flexes the limb and extends the opposite one.', 'Protects from injury while keeping balance.', 'Triple flexion of the legs to pain can be a spinal reflex in brain death, not a sign of brain function.'),
  p('Plantar response (Babinski)', 'Stroking the lateral sole normally curls the toes down.', 'An upgoing big toe with fanning means corticospinal damage.', 'Normal in infants under about 1 year; upgoing after stroke, cord compression, and in deep coma.'),
  p('Clonus', 'Rhythmic beats when a muscle is stretched quickly and held.', 'Sustained clonus (over about 5 beats) means hyperexcitable reflexes.', 'Upper motor neuron lesion, serotonin syndrome (inducible and ocular clonus), hypocalcemia.'),
  p('Superficial reflexes', 'Abdominal (T8 to T12), cremasteric (L1 to L2), anal wink (S2 to S4), bulbocavernosus (S2 to S4).', 'Test cord segments and sacral function.', 'Return of the bulbocavernosus reflex marks the end of spinal shock.'),
 ]],
 ]});

add('Pain physiology', {kind: 'phys', aka: ['Pain', 'Nociception', 'Gate control', 'Central sensitization', 'Opioid receptors', 'Neuropathic pain'],
 sum: 'Pain is built from transduction, transmission, modulation and perception. Each step is a target for a different kind of analgesia.',
 groups: [
 ['Pathway', [
  p('Nociceptors and transduction', 'Free nerve endings with TRPV1 (heat, capsaicin), TRPA1, acid-sensing and mechanosensitive channels; sensitized by prostaglandins, bradykinin, histamine.', 'Turn harmful stimuli into nerve signals.', 'NSAIDs reduce prostaglandin sensitization; local anesthetics block sodium channels on the nerve.'),
  p('A-delta and C fibers', 'A-delta: thin myelinated, 5 to 30 m/s, sharp well-localized "first pain". C: unmyelinated, 0.5 to 2 m/s, dull burning "second pain".', 'Carry pain to the dorsal horn.', 'Local anesthetics block small fibers first: pain and temperature go before touch and motor.'),
  p('Dorsal horn and gate control', 'Substantia gelatinosa (lamina II) interneurons; large-fiber touch input inhibits pain transmission.', 'First processing station.', 'Rubbing a hurt area, TENS and spinal cord stimulators use the gate.'),
  p('Descending modulation', 'Periaqueductal gray to rostral ventromedial medulla to dorsal horn, using endorphins, serotonin and norepinephrine.', 'Turns pain up or down.', 'Opioids act here and in the dorsal horn; SNRIs and tricyclics boost descending inhibition for neuropathic pain.'),
  p('Opioid receptors', 'Mu (analgesia, euphoria, respiratory depression, constipation, miosis), kappa, delta; Gi-coupled.', 'Reduce neurotransmitter release and hyperpolarize neurons.', 'Naloxone reverses (short-acting: renarcotization). Tolerance and opioid-induced hyperalgesia with high doses; ketamine (NMDA) helps both.'),
 ]],
 ['When pain persists', [
  p('Central sensitization', 'Repeated C-fiber input makes dorsal horn neurons more responsive (wind-up via NMDA receptors).', 'Amplifies pain.', 'Allodynia (touch hurts) and hyperalgesia. Pre-emptive multimodal analgesia (regional, acetaminophen, NSAID, ketamine) reduces it.'),
  p('Neuropathic pain', 'Pain from damage to the nervous system itself: ectopic firing, lost inhibition.', 'Burning, shooting, electric pain with numbness.', 'Gabapentinoids, SNRIs, tricyclics; opioids work less well. Post-herpetic neuralgia, diabetic neuropathy, post-stroke pain.'),
  p('Pain assessment in the ICU', 'Self-report when possible; behavioral tools when not.', 'Find and treat pain before sedation.', 'Critical-Care Pain Observation Tool (CPOT over 2) and Behavioral Pain Scale (BPS over 5) indicate pain. Analgesia-first sedation reduces ventilator days.'),
 ]],
 ]});

add('Nerve conduction and nerve injury', {kind: 'phys', aka: ['Nerve injury', 'Seddon', 'Neurapraxia', 'Axonotmesis', 'Neurotmesis', 'Nerve regeneration', 'Nerve conduction study'],
 sum: 'How fast nerves conduct, what happens when they are injured, and how they regrow.',
 groups: [
 ['Injury grades', [
  p('Neurapraxia', 'Local myelin injury with intact axon (Seddon 1, Sunderland I).', 'Conduction block across the segment.', 'Full recovery in days to weeks: Saturday night palsy, tourniquet palsy.'),
  p('Axonotmesis', 'Axon cut but connective tissue tubes intact (Sunderland II to IV).', 'Wallerian degeneration distal to the injury, then regrowth along the tubes.', 'Recovery takes months; stretch injuries.', 'Regrowth about 1 mm/day (about 1 inch a month)'),
  p('Neurotmesis', 'Whole nerve divided (Sunderland V).', 'No spontaneous recovery.', 'Needs surgical repair or grafting; sharp lacerations explored early.'),
 ]],
 ['Tests and diseases', [
  p('Nerve conduction studies', 'Stimulate a nerve and record speed (velocity), size (amplitude) and delay (latency).', 'Separate axonal loss (low amplitude) from demyelination (slow velocity, conduction block).', 'Guillain-Barre (demyelinating type) shows conduction block and slowing; critical illness polyneuropathy is axonal.', 'Arm nerves about 50 to 70 m/s; leg 40 to 60 m/s'),
  p('Guillain-Barre syndrome physiology', 'Antibodies after infection (Campylobacter) attack myelin or axon gangliosides.', 'Ascending flaccid weakness with lost reflexes; autonomic instability.', 'Track vital capacity and NIF; intubate when VC under 20 mL/kg, NIF weaker than minus 30 cmH2O, or bulbar failure. IVIG or plasma exchange.'),
  p('ICU-acquired weakness', 'Critical illness polyneuropathy (axonal) and myopathy (muscle loss, loss of myosin).', 'Symmetric limb weakness, failed weaning.', 'Risk: sepsis, multi-organ failure, high glucose, steroids plus neuromuscular blockers, immobility. MRC sum score under 48. Early mobilization helps.'),
 ]],
 ]});

add('Neuromuscular junction physiology', {kind: 'phys', aka: ['Acetylcholine receptor', 'Neuromuscular blockade', 'Succinylcholine', 'Rocuronium', 'Myasthenia gravis', 'Train-of-four'],
 sum: 'Acetylcholine crosses a 50 nm gap to open nicotinic receptors on muscle. Most paralyzing drugs and several diseases act here.',
 groups: [
 ['Transmission', [
  p('Acetylcholine release', 'Nerve action potential opens P/Q-type calcium channels; vesicles release acetylcholine (quanta).', 'Starts muscle excitation.', 'Lambert-Eaton (antibodies to calcium channels) and botulism reduce release; strength improves briefly with repeated effort in Lambert-Eaton.'),
  p('Nicotinic receptor', 'Ligand-gated cation channel (two alpha subunits bind ACh) at the muscle end-plate.', 'Depolarizes the end-plate and triggers a muscle action potential.', 'Myasthenia gravis: antibodies reduce receptors; fatigable ptosis, diplopia, bulbar and respiratory weakness. Myasthenic crisis needs airway support, IVIG or plasma exchange.'),
  p('Acetylcholinesterase', 'Enzyme in the cleft breaking ACh down within about 1 ms.', 'Ends each signal.', 'Neostigmine and pyridostigmine block it (with glycopyrrolate to prevent bradycardia). Organophosphates block it irreversibly: SLUDGE and muscle weakness; atropine and pralidoxime.'),
 ]],
 ['Drugs', [
  p('Depolarizing block (succinylcholine)', 'Binds and holds the receptor open: fasciculations then flaccid paralysis; broken down by plasma cholinesterase.', 'Fast onset (about 45 to 60 s), short duration (about 5 to 10 minutes).', 'Raises potassium about 0.5 mEq/L; dangerous rises after burns, crush, denervation or prolonged immobility over about 24 to 72 hours: avoid. Malignant hyperthermia trigger; prolonged in cholinesterase deficiency.', 'RSI dose 1 to 1.5 mg/kg'),
  p('Non-depolarizing block', 'Rocuronium, vecuronium, cisatracurium compete with ACh at the receptor.', 'Paralysis without fasciculation.', 'Rocuronium 1.2 mg/kg gives intubating conditions near succinylcholine speed; sugammadex encapsulates rocuronium and vecuronium for rapid reversal. Cisatracurium (Hofmann elimination) suits liver and kidney failure.'),
  p('Train-of-four monitoring', 'Four stimuli at 2 Hz over the ulnar nerve; count twitches and fade.', 'Measures depth of block.', 'TOF ratio at least 0.9 needed before extubation to avoid residual weakness and aspiration. In the ICU aim about 1 to 2 twitches when continuous paralysis is needed. Always sedate fully before paralysis.'),
 ]],
 ]});

add('Spinal cord injury physiology', {kind: 'phys', aka: ['Spinal shock', 'Neurogenic shock', 'Autonomic dysreflexia', 'Cord syndromes', 'Central cord syndrome'],
 sum: 'After cord injury, reflexes, blood pressure, breathing and bladder all change in predictable phases.',
 groups: [
 ['Phases and shock', [
  p('Spinal shock', 'Temporary loss of all reflexes below the injury, lasting days to weeks.', 'Flaccid paralysis and areflexia, later replaced by spasticity and brisk reflexes.', 'Return of the bulbocavernosus reflex usually marks its end; completeness of injury is judged after that.'),
  p('Neurogenic shock', 'Loss of sympathetic outflow with injury above about T6.', 'Hypotension with warm hands and feet and, above T1 to T4, bradycardia.', 'Rule out bleeding first. Fluids, then vasopressor with chronotropy (norepinephrine), atropine or pacing for bradycardia; keep MAP at least 75 to 80 and no higher than 90 to 95 mmHg for 3 to 7 days (2024 AO Spine guidance).'),
  p('Respiratory effects', 'Diaphragm (C3 to C5), intercostals (T1 to T11), abdominal muscles for cough (T6 to T12).', 'Breathing and cough strength depend on level.', 'C5 injury: vital capacity often falls under 1 L over the first days as fatigue and edema rise; secretions and atelectasis. Supine position can be better than upright in tetraplegia (abdominal contents push the diaphragm up).'),
  p('Autonomic dysreflexia', 'With injury at or above T6, a stimulus below the level (full bladder, constipation, pressure sore) triggers unopposed sympathetic surge.', 'Severe hypertension with bradycardia, headache, flushing and sweating above the level.', 'Sit up, loosen clothing, check and empty the bladder, check bowel; short-acting antihypertensive if SBP stays over 150. Risk of stroke and seizures.'),
 ]],
 ['Incomplete cord syndromes', [
  p('Central cord syndrome', 'Commonest incomplete injury, often hyperextension in an older person with cervical spondylosis.', 'Arms weaker than legs (arm fibers lie more medially), variable sensory loss.', 'Usually some recovery; legs and bladder first, hands last.'),
  p('Brown-Sequard syndrome', 'Hemisection, often penetrating.', 'Same-side weakness and loss of vibration and position; opposite-side loss of pain and temperature.', 'Best prognosis for walking.'),
  p('Anterior cord syndrome', 'Anterior spinal artery ischemia or flexion injury.', 'Paralysis and loss of pain and temperature below the level, with dorsal columns preserved.', 'Worst prognosis of the incomplete syndromes.'),
 ]],
 ]});
})();
// Real images this simulator already ships, reused for the new topics (organparts.js resolves PARTS_ALIAS).
window.PARTS_ALIAS = Object.assign(window.PARTS_ALIAS || {}, {
"spinal-nerves-and-plexuses-radial-nerve": "peripheral-nerve-wallerian-degeneration",
"spinal-nerves-and-plexuses-median-nerve": "peripheral-nerve-epineurium"
});
