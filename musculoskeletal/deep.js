// Deep anatomy and physiology for the musculoskeletal simulator: extra topics merged into window.ORGAN_PARTS (read by organparts.js).
// Part: [name, what and where, what it does, clinical, image search, numbers]. kind:'phys' topics list under "Physiology: how it works".
(() => {
const D = window.ORGAN_PARTS = window.ORGAN_PARTS || {};
const add = (k, o) => { if (D[k]) D[k].groups.push(...o.groups); else D[k] = o; };
const p = (n, w, d, c, v) => [n, w, d, c, '', v || ''];

add('Shoulder in detail', {aka: ['Shoulder', 'Rotator cuff', 'Glenohumeral joint', 'Glenoid labrum', 'Acromioclavicular joint'],
 sum: 'The most mobile joint in the body, held together mostly by muscles rather than bone.',
 groups: [
 ['Joints', [
  p('Glenohumeral joint', 'Large humeral head on a shallow glenoid, deepened by the labrum; loose capsule with glenohumeral ligaments.', 'Wide range of motion.', 'About 95 percent of dislocations are anterior; check axillary nerve before and after reduction. Posterior dislocation after seizures or electric shock ("light bulb" sign).'),
  p('Glenoid labrum', 'Fibrocartilage rim around the glenoid; the long head of biceps attaches at the top.', 'Deepens the socket by about 50 percent.', 'Bankart lesion (anterior-inferior tear) after dislocation drives recurrence in young patients; SLAP tear at the biceps anchor.'),
  p('Acromioclavicular joint', 'Between acromion and clavicle, stabilised by AC and coracoclavicular (conoid, trapezoid) ligaments.', 'Links arm to trunk.', 'AC separation from falls on the shoulder: graded I to VI (Rockwood); higher grades may need surgery.'),
  p('Sternoclavicular joint', 'Only bony joint linking the arm to the axial skeleton, with an articular disc.', 'Pivot for clavicle movement.', 'Posterior SC dislocation can compress the trachea, oesophagus and great vessels: emergency.'),
  p('Scapulothoracic articulation', 'Scapula gliding on the chest wall, controlled by serratus anterior, trapezius and rhomboids.', 'Provides about a third of arm elevation.', 'Long thoracic nerve palsy (serratus anterior) causes medial winging of the scapula.'),
 ]],
 ['Rotator cuff and bursa', [
  p('Supraspinatus', 'Supraspinous fossa to the greater tuberosity under the acromion.', 'Starts abduction (first 15 degrees) and holds the head in the socket.', 'Most commonly torn cuff tendon; impingement under the acromion; empty can test.'),
  p('Infraspinatus and teres minor', 'Back of the scapula to the greater tuberosity.', 'External rotation.', 'Weak external rotation with large posterior cuff tears.'),
  p('Subscapularis', 'Front of the scapula to the lesser tuberosity.', 'Internal rotation; front wall of the joint.', 'Torn in anterior dislocation of older patients; lift-off and belly-press tests.'),
  p('Subacromial bursa', 'Between the cuff and the acromion/deltoid.', 'Lets the cuff glide.', 'Bursitis and impingement: painful arc 60 to 120 degrees; steroid injection target.'),
 ]],
 ]});

add('Hip in detail', {aka: ['Hip joint', 'Femoral head', 'Acetabulum', 'Femoral neck'],
 sum: 'A deep, stable ball and socket that carries several times body weight with each step.',
 groups: [
 ['Parts', [
  p('Acetabulum and labrum', 'Cup made by ilium, ischium and pubis (meeting at the triradiate cartilage) with a fibrocartilage labrum.', 'Deep socket for stability.', 'Acetabular fractures in high-energy trauma; labral tears in young athletes with impingement.'),
  p('Femoral head blood supply', 'Mainly the medial circumflex femoral artery via retinacular vessels along the neck; small contribution from the artery of the ligamentum teres.', 'Keeps the head alive.', 'Displaced intracapsular neck fractures tear the retinacular vessels: avascular necrosis and non-union, so older patients get arthroplasty rather than fixation.'),
  p('Capsule and ligaments', 'Iliofemoral (Y ligament of Bigelow, strongest in the body), pubofemoral, ischiofemoral.', 'Limit extension and keep the head seated.', 'Posterior hip dislocation (dashboard injury): leg shortened, flexed, adducted, internally rotated; sciatic nerve risk; reduce within 6 hours to reduce avascular necrosis.'),
  p('Femoral neck and angles', 'Neck-shaft angle about 125 to 135 degrees; anteversion about 10 to 15 degrees.', 'Offsets the shaft from the pelvis for leverage.', 'Hip fractures: intracapsular (neck) vs extracapsular (intertrochanteric, subtrochanteric). Surgery within 36 to 48 hours lowers mortality; one-year mortality about 20 to 30 percent.'),
  p('Hip abductors', 'Gluteus medius and minimus (superior gluteal nerve).', 'Keep the pelvis level when standing on one leg.', 'Trendelenburg sign: pelvis drops on the opposite side when the abductors are weak.'),
 ]],
 ]});

add('Knee in detail', {aka: ['Knee', 'Cruciate ligaments', 'ACL', 'Menisci', 'Meniscus', 'Collateral ligaments'],
 sum: 'A hinge with rotation, stabilised by four main ligaments and two menisci rather than bony shape.',
 groups: [
 ['Ligaments and menisci', [
  p('Anterior cruciate ligament', 'From the lateral femoral condyle (inner side) to the front of the tibial plateau.', 'Stops the tibia sliding forward and rotating.', 'Pivoting injury with a pop and fast swelling (haemarthrosis); Lachman test is most sensitive. Often with medial meniscus and MCL injury.'),
  p('Posterior cruciate ligament', 'From the medial femoral condyle to the back of the tibia.', 'Stops the tibia sliding backward.', 'Dashboard injury; posterior sag sign. Combined with posterolateral corner in knee dislocation.'),
  p('Medial collateral ligament', 'Medial femoral epicondyle to the medial tibia; deep layer attached to the medial meniscus.', 'Resists valgus stress.', 'Commonest knee ligament injury; usually heals with bracing.'),
  p('Lateral collateral ligament and posterolateral corner', 'Lateral epicondyle to the fibular head, with popliteus and popliteofibular ligament.', 'Resists varus and external rotation.', 'Missed posterolateral corner injury causes cruciate reconstruction to fail; check common fibular nerve.'),
  p('Menisci', 'C-shaped (medial) and O-shaped (lateral) fibrocartilage; only the outer third (red zone) has blood supply.', 'Spread load (take about 50 to 70 percent), deepen the joint, aid stability.', 'Twisting injuries; locking or catching. Outer tears can be repaired; inner tears are trimmed.'),
 ]],
 ['Extensor mechanism and popliteal fossa', [
  p('Extensor mechanism', 'Quadriceps, quadriceps tendon, patella, patellar tendon to the tibial tuberosity.', 'Knee extension; the patella increases leverage.', 'Inability to straight leg raise after a fall means extensor mechanism rupture: needs surgery.'),
  p('Popliteal fossa', 'Diamond behind the knee containing (deep to superficial) popliteal artery, vein and tibial nerve, with the common fibular nerve laterally.', 'Neurovascular corridor to the leg.', 'Knee dislocation tears the popliteal artery in about a third: ankle-brachial index under 0.9 needs CT angiography. Baker cyst can rupture and mimic DVT.'),
 ]],
 ]});

add('Wrist, hand, ankle and foot', {aka: ['Scaphoid', 'Carpal bones', 'Hand tendons', 'Ankle ligaments', 'Achilles tendon', 'Lisfranc'],
 sum: 'Small joints with many bones, where missed injuries cause lasting disability.',
 groups: [
 ['Wrist and hand', [
  p('Carpal bones', 'Proximal row: scaphoid, lunate, triquetrum, pisiform. Distal row: trapezium, trapezoid, capitate, hamate.', 'Allow wrist motion and form the carpal tunnel floor.', 'Perilunate and lunate dislocations are easy to miss on X-ray (broken arcs of Gilula); acute median nerve compression.'),
  p('Scaphoid blood supply', 'Enters distally (dorsal carpal branch of the radial artery) and flows backwards to the proximal pole.', 'Keeps the scaphoid alive.', 'Proximal pole fractures risk avascular necrosis and non-union. Snuffbox tenderness after a fall: immobilise and re-image even if the first X-ray is normal.'),
  p('Flexor tendons and zones', 'FDS and FDP to each finger through fibro-osseous sheaths with pulleys; zone II ("no man\'s land") where both lie in the sheath.', 'Finger flexion.', 'Any palm or finger laceration needs testing of FDS and FDP separately; zone II repairs are difficult. Flexor sheath infection: Kanavel signs, surgical emergency.'),
  p('Extensor compartments', 'Six dorsal compartments under the extensor retinaculum.', 'Wrist and finger extension.', 'First compartment (APL, EPB): De Quervain tenosynovitis. Mallet finger: terminal extensor tendon avulsion.'),
 ]],
 ['Ankle and foot', [
  p('Lateral ankle ligaments', 'Anterior talofibular (ATFL), calcaneofibular, posterior talofibular.', 'Resist inversion.', 'ATFL is the commonest sprain. Ottawa ankle rules decide on X-ray.'),
  p('Deltoid ligament and syndesmosis', 'Strong medial fan-shaped ligament; tibiofibular syndesmosis joins tibia and fibula above the joint.', 'Keep the talus centred in the mortise.', 'Medial clear space widening or high fibular fracture (Maisonneuve) means an unstable ankle.'),
  p('Achilles tendon', 'Gastrocnemius and soleus to the calcaneus; watershed of poor blood supply 2 to 6 cm above the insertion.', 'Plantarflexion for push-off.', 'Rupture: positive Thompson (Simmonds) test. Fluoroquinolones raise risk.'),
  p('Lisfranc joint', 'Tarsometatarsal joints; Lisfranc ligament from the medial cuneiform to the 2nd metatarsal base.', 'Keystone of the midfoot arch.', 'Plantar bruising and widening between 1st and 2nd metatarsals; missed in about 20 percent; needs weight-bearing films or CT.'),
 ]],
 ]});

add('Limb compartments', {aka: ['Compartment syndrome', 'Fascial compartments', 'Leg compartments', 'Forearm compartments'],
 sum: 'Muscles are packed into tight fascial boxes with their nerves and vessels. Swelling in a box can kill everything inside it.',
 groups: [
 ['Compartments', [
  p('Leg compartments', 'Anterior (tibialis anterior, deep fibular nerve), lateral (peronei, superficial fibular nerve), superficial posterior (gastrocnemius, soleus), deep posterior (tibialis posterior, toe flexors, tibial nerve, posterior tibial artery).', 'Four boxes separated by the interosseous membrane and septa.', 'Tibial fractures are the commonest cause of compartment syndrome; anterior compartment first (numb first web space). Fasciotomy uses two incisions to open all four.'),
  p('Forearm compartments', 'Volar (flexors, median and ulnar nerves), dorsal (extensors) and mobile wad.', 'Separate flexor and extensor groups.', 'Supracondylar fractures and crush injuries; volar compartment most often affected.'),
  p('Thigh, gluteal, hand and foot compartments', 'Thigh: anterior, medial, posterior. Hand: 10; foot: about 9.', 'Groups of muscles in each region.', 'Crush injuries and prolonged immobilisation (drug overdose found down) cause gluteal and thigh compartment syndrome.'),
 ]],
 ]});

// ---------------- physiology ----------------
add('Bone metabolism and remodelling', {kind: 'phys', aka: ['Bone remodelling', 'Osteoporosis', 'RANKL', 'Bone mineral density', 'Calcium store'],
 sum: 'Bone is constantly broken down and rebuilt (about 10 percent of the skeleton each year), coupled through osteocyte and hormone signals.',
 groups: [
 ['Remodelling', [
  p('Basic multicellular unit', 'Osteoclasts dig a cavity (about 2 to 4 weeks), osteoblasts refill it (about 3 to 4 months).', 'Repairs microdamage and supplies calcium.', 'Immobilisation in the ICU tips the balance to resorption: hypercalcaemia (especially young trauma and spinal cord injury) and rapid bone loss.'),
  p('RANKL and osteoprotegerin', 'Osteoblasts and osteocytes express RANKL to activate osteoclasts; osteoprotegerin is the decoy that blocks it.', 'Controls resorption.', 'Denosumab blocks RANKL (osteoporosis, hypercalcaemia of malignancy); rebound fractures if stopped without follow-on therapy.'),
  p('Sclerostin and mechanical loading', 'Osteocytes sense load; unloading raises sclerostin, which blocks bone formation.', 'Bone adapts to load (Wolff law).', 'Romosozumab blocks sclerostin. Weight-bearing exercise builds bone.'),
  p('Hormonal effects on bone', 'PTH (continuous resorbs, intermittent builds), calcitriol, oestrogen (restrains osteoclasts), cortisol (suppresses osteoblasts), thyroid hormone (speeds turnover).', 'Set bone mass.', 'Glucocorticoids are the commonest secondary cause of osteoporosis: fractures can occur within months. Teriparatide (intermittent PTH) builds bone.'),
  p('Osteoporosis', 'Low bone mass and poor microarchitecture.', 'Fragility fractures: wrist, vertebra, hip.', 'T-score of minus 2.5 or lower on DXA or any fragility fracture. Bisphosphonates bind bone and poison osteoclasts; rare atypical femoral fractures and jaw osteonecrosis.', 'Peak bone mass by about age 30'),
 ]],
 ['Fracture complications', [
  p('Fat embolism syndrome', 'Marrow fat enters veins after long-bone or pelvic fractures; free fatty acids cause inflammation.', 'Lung, brain and skin injury 24 to 72 hours after injury.', 'Gurd criteria: hypoxaemia, confusion, petechiae (axillae, conjunctivae). Early fixation reduces risk; treatment is supportive.'),
  p('Blood loss from fractures', 'Large bones bleed into surrounding tissue.', 'Hidden haemorrhage.', 'Pelvic fracture can lose over 2 L (pelvic binder at the greater trochanters); femur 1 to 1.5 L; tibia about 0.5 L.'),
 ]],
 ]});

add('Muscle contraction and energy', {kind: 'phys', aka: ['Sliding filament', 'Muscle contraction', 'Length-tension', 'Rhabdomyolysis', 'Creatine kinase', 'Malignant hyperthermia'],
 sum: 'How a nerve signal becomes force in skeletal muscle, how the muscle fuels it, and what happens when muscle cells break down.',
 groups: [
 ['Contraction', [
  p('Skeletal muscle excitation-contraction coupling', 'T-tubule dihydropyridine receptors (voltage sensors) are mechanically linked to RyR1 channels on the SR: no calcium entry needed, unlike heart muscle.', 'Calcium release, troponin shift, cross-bridge cycling.', 'Malignant hyperthermia: RyR1 mutation, uncontrolled calcium release with volatile anaesthetics or succinylcholine: rising end-tidal CO2, rigidity, hyperthermia, hyperkalaemia; dantrolene 2.5 mg/kg.'),
  p('Sliding filament mechanism', 'Myosin heads pull actin toward the middle of the sarcomere; A band stays the same length, I band and H zone shorten.', 'Shortening and force.', 'Rigor after death when ATP runs out.'),
  p('Length-tension relationship', 'Force is greatest at the resting sarcomere length with optimal actin-myosin overlap.', 'Muscles work best near resting length.', 'Contractures and prolonged immobilisation shorten muscles and weaken them; daily range-of-motion exercises in ICU.'),
  p('Motor unit recruitment', 'Small (type I) units first, larger (type II) units as force rises (Henneman size principle).', 'Graded force.', 'EMG shows fewer, larger units in nerve disease and small, short units in myopathy.'),
 ]],
 ['Energy', [
  p('Energy systems in muscle', 'Phosphocreatine (about 10 seconds), anaerobic glycolysis (to about 2 minutes, makes lactate), oxidative phosphorylation (sustained).', 'Supply ATP at different rates.', 'Lactate rises in seizures and shivering from muscle work, not only from poor perfusion.'),
  p('Muscle as protein store', 'Skeletal muscle holds most of the body\'s protein and is broken down in critical illness.', 'Supplies amino acids for healing and glucose.', 'ICU patients can lose 1 to 2 percent of muscle mass per day in the first week; protein about 1.2 to 2 g/kg/day and early mobilisation.'),
  p('Rhabdomyolysis', 'Muscle cell breakdown releases potassium, phosphate, urate, myoglobin and CK.', 'Myoglobin causes tubular obstruction, direct toxicity and vasoconstriction.', 'CK over 5 times normal (often over 5000); high-risk over 15,000 to 20,000. Aggressive fluids to urine output about 200 to 300 mL/h; watch potassium, calcium (low early, high later) and compartment syndrome.', 'CK normal about 30 to 200 U/L'),
  p('Compartment syndrome physiology', 'Pressure in the compartment exceeds capillary perfusion pressure, so tissue becomes ischaemic while distal pulses may persist.', 'Muscle and nerve death within about 6 hours.', 'Pain out of proportion and pain on passive stretch are early signs; pulselessness is late. Delta pressure (diastolic BP minus compartment pressure) under 30 mmHg means fasciotomy.'),
 ]],
 ]});

add('Healing of tissues', {kind: 'phys', aka: ['Wound healing', 'Tendon healing', 'Cartilage repair', 'Pressure injury'],
 sum: 'Every tissue heals in overlapping phases, but at very different speeds depending on its blood supply.',
 groups: [
 ['Phases', [
  p('Haemostasis and inflammation', 'Platelets and clot, then neutrophils (first 1 to 2 days) and macrophages (days 2 to 5).', 'Clean the wound and release growth factors.', 'Steroids, diabetes and malnutrition blunt this phase and delay healing.'),
  p('Proliferation', 'Fibroblasts lay down type III collagen, new capillaries form granulation tissue, epithelium migrates over.', 'Fill and cover the wound (days 3 to 21).', 'Needs oxygen, protein, vitamin C and zinc. Negative pressure wound therapy boosts granulation.'),
  p('Remodelling', 'Type III collagen is replaced by stronger type I collagen and cross-linked, for up to a year or more.', 'Gains strength.', 'Scar reaches only about 80 percent of original strength.', 'About 20 percent strength at 3 weeks'),
 ]],
 ['Tissue speeds', [
  p('Tendon and ligament healing', 'Poor blood supply; slow collagen remodelling.', 'Regain strength over months.', 'Tendon repairs are weakest around days 7 to 10; protected early motion prevents adhesions.'),
  p('Cartilage healing', 'Hyaline cartilage has no blood vessels; chondrocytes barely divide.', 'Almost no repair; defects fill with weaker fibrocartilage.', 'Basis of osteoarthritis after joint injury; septic arthritis destroys cartilage within days, so wash out urgently.'),
  p('Pressure injury physiology', 'Pressure above capillary closing pressure over bone, plus shear and moisture.', 'Ischaemia of skin and deep tissue, deep tissue fails first.', 'Turn at least every 2 hours, pressure-redistributing surfaces, protect heels, sacrum and device sites (tubes, masks). Stage 1 to 4, unstageable, deep tissue injury.', 'Capillary closing pressure about 32 mmHg'),
 ]],
 ]});
})();
// Real images this simulator already ships, reused for the new topics (organparts.js resolves PARTS_ALIAS).
window.PARTS_ALIAS = Object.assign(window.PARTS_ALIAS || {}, {
"knee-in-detail-anterior-cruciate-ligament": "synovial-joint-intra-articular-ligaments",
"knee-in-detail-menisci": "synovial-joint-menisci-and-labra",
"wrist-hand-ankle-and-foot-lateral-ankle-ligaments": "tendons-ligaments-and-cartilage-enthesis",
"wrist-hand-ankle-and-foot-achilles-tendon": "tendons-ligaments-and-cartilage-tenocytes",
"limb-compartments-leg-compartments": "skeletal-muscle-epimysium-and-deep-fascia",
"bone-metabolism-and-remodelling-osteoporosis": "long-bone-trabecular-cancellous-bone",
"muscle-contraction-and-energy-rhabdomyolysis": "skeletal-muscle-muscle-fibre-cell"
});
