// Reference cards for structures: muscles (origin, insertion, action, nerve) and key bones and ligaments.
const M = (o, i, a, n) => ({Origin:o, Insertion:i, Action:a, Nerve:n});
export const INFO = {
  'deltoid': M('Lateral clavicle, acromion, scapular spine', 'Deltoid tuberosity of humerus', 'Abducts arm (acromial part); flexes (anterior) and extends (posterior)', 'Axillary nerve (C5, C6)'),
  'supraspinatus': M('Supraspinous fossa of scapula', 'Greater tuberosity (superior facet)', 'Initiates abduction; stabilises the humeral head', 'Suprascapular nerve (C5, C6)'),
  'infraspinatus': M('Infraspinous fossa', 'Greater tuberosity (middle facet)', 'External rotation', 'Suprascapular nerve (C5, C6)'),
  'teres minor': M('Lateral border of scapula', 'Greater tuberosity (inferior facet)', 'External rotation', 'Axillary nerve (C5)'),
  'subscapularis': M('Subscapular fossa', 'Lesser tuberosity', 'Internal rotation', 'Upper and lower subscapular nerves (C5, C6)'),
  'teres major': M('Inferior angle of scapula', 'Medial lip of intertubercular groove', 'Internal rotation, adduction, extension', 'Lower subscapular nerve (C5 to C7)'),
  'trapezius': M('Occiput, nuchal ligament, spinous processes C7 to T12', 'Lateral clavicle, acromion, scapular spine', 'Elevates, retracts and rotates scapula', 'Accessory nerve (CN XI)'),
  'latissimus dorsi': M('Spinous processes T7 to sacrum, iliac crest, lower ribs', 'Floor of intertubercular groove', 'Extends, adducts and internally rotates arm', 'Thoracodorsal nerve (C6 to C8)'),
  'pectoralis major': M('Clavicle, sternum, costal cartilages, external oblique aponeurosis', 'Lateral lip of intertubercular groove', 'Adducts and internally rotates arm; clavicular part flexes', 'Medial and lateral pectoral nerves (C5 to T1)'),
  'pectoralis minor': M('Ribs 3 to 5', 'Coracoid process', 'Protracts and depresses scapula', 'Medial pectoral nerve (C8, T1)'),
  'serratus anterior': M('Ribs 1 to 8', 'Medial border of scapula', 'Protracts scapula, upward rotation (winging if paralysed)', 'Long thoracic nerve (C5 to C7)'),
  'rhomboid major': M('Spinous processes T2 to T5', 'Medial border of scapula', 'Retracts scapula', 'Dorsal scapular nerve (C5)'),
  'rhomboid minor': M('Spinous processes C7, T1', 'Medial border at the spine of scapula', 'Retracts scapula', 'Dorsal scapular nerve (C5)'),
  'levator scapulae': M('Transverse processes C1 to C4', 'Superior angle of scapula', 'Elevates scapula', 'Dorsal scapular nerve and C3, C4'),
  'biceps brachii': M('Short head: coracoid. Long head: supraglenoid tubercle', 'Radial tuberosity and bicipital aponeurosis', 'Supinates forearm, flexes elbow', 'Musculocutaneous nerve (C5, C6)'),
  'brachialis': M('Anterior distal humerus', 'Coronoid process and ulnar tuberosity', 'Main elbow flexor', 'Musculocutaneous nerve (C5, C6)'),
  'coracobrachialis': M('Coracoid process', 'Medial mid humerus', 'Flexes and adducts arm', 'Musculocutaneous nerve (C5 to C7)'),
  'triceps brachii': M('Long head: infraglenoid tubercle. Lateral and medial heads: posterior humerus', 'Olecranon', 'Extends elbow', 'Radial nerve (C6 to C8)'),
  'anconeus': M('Lateral epicondyle', 'Olecranon', 'Assists elbow extension', 'Radial nerve'),
  'brachioradialis': M('Lateral supracondylar ridge of humerus', 'Radial styloid', 'Flexes elbow in mid-pronation', 'Radial nerve (C5, C6)'),
  'pronator teres': M('Medial epicondyle and coronoid', 'Lateral mid radius', 'Pronates forearm', 'Median nerve (C6, C7)'),
  'pronator quadratus': M('Distal anterior ulna', 'Distal anterior radius', 'Pronates forearm', 'Anterior interosseous nerve'),
  'supinator': M('Lateral epicondyle, supinator crest of ulna', 'Proximal radius', 'Supinates forearm', 'Posterior interosseous nerve'),
  'flexor carpi radialis': M('Medial epicondyle', 'Bases of 2nd and 3rd metacarpals', 'Flexes and radially deviates wrist', 'Median nerve'),
  'palmaris longus': M('Medial epicondyle', 'Palmar aponeurosis', 'Flexes wrist (absent in about 15 percent)', 'Median nerve'),
  'flexor carpi ulnaris': M('Medial epicondyle and olecranon', 'Pisiform, hamate hook, 5th metacarpal', 'Flexes and ulnar deviates wrist', 'Ulnar nerve (C7 to T1)'),
  'flexor digitorum superficialis': M('Medial epicondyle, coronoid, radius', 'Middle phalanges of fingers', 'Flexes PIP joints', 'Median nerve'),
  'flexor digitorum profundus': M('Anterior ulna and interosseous membrane', 'Distal phalanges of fingers', 'Flexes DIP joints', 'Median (AIN) for index and middle; ulnar for ring and little'),
  'flexor pollicis longus': M('Anterior radius', 'Distal phalanx of thumb', 'Flexes thumb IP joint', 'Anterior interosseous nerve'),
  'extensor carpi radialis longus': M('Lateral supracondylar ridge', 'Base of 2nd metacarpal', 'Extends and radially deviates wrist', 'Radial nerve'),
  'extensor carpi radialis brevis': M('Lateral epicondyle (common extensor origin)', 'Base of 3rd metacarpal', 'Extends wrist; involved in tennis elbow', 'Posterior interosseous or deep radial nerve'),
  'extensor digitorum': M('Lateral epicondyle', 'Extensor expansions of fingers', 'Extends fingers', 'Posterior interosseous nerve'),
  'extensor carpi ulnaris': M('Lateral epicondyle and ulna', 'Base of 5th metacarpal', 'Extends and ulnar deviates wrist', 'Posterior interosseous nerve'),
  'abductor pollicis longus': M('Posterior radius and ulna', 'Base of 1st metacarpal', 'Abducts thumb (first dorsal compartment)', 'Posterior interosseous nerve'),
  'extensor pollicis brevis': M('Posterior radius', 'Proximal phalanx of thumb', 'Extends thumb MCP (first dorsal compartment)', 'Posterior interosseous nerve'),
  'extensor pollicis longus': M('Posterior ulna', 'Distal phalanx of thumb', 'Extends thumb IP (can rupture after distal radius fracture)', 'Posterior interosseous nerve'),
  'opponens pollicis': M('Trapezium and flexor retinaculum', '1st metacarpal', 'Opposes thumb', 'Recurrent branch of median nerve'),
  'abductor pollicis brevis': M('Scaphoid, trapezium, flexor retinaculum', 'Proximal phalanx of thumb', 'Abducts thumb (tested in carpal tunnel)', 'Recurrent branch of median nerve'),
  'adductor pollicis': M('Capitate, 2nd and 3rd metacarpals', 'Proximal phalanx of thumb', 'Adducts thumb (Froment sign tests it)', 'Deep branch of ulnar nerve'),
  'gluteus maximus': M('Ilium, sacrum, coccyx', 'Gluteal tuberosity and iliotibial tract', 'Extends and externally rotates hip', 'Inferior gluteal nerve (L5 to S2)'),
  'gluteus medius': M('Outer ilium', 'Greater trochanter', 'Abducts hip, stabilises pelvis (Trendelenburg sign if weak)', 'Superior gluteal nerve (L4 to S1)'),
  'gluteus minimus': M('Outer ilium', 'Anterior greater trochanter', 'Abducts and internally rotates hip', 'Superior gluteal nerve'),
  'tensor fasciae latae': M('Anterior superior iliac spine', 'Iliotibial tract', 'Flexes, abducts and internally rotates hip', 'Superior gluteal nerve'),
  'piriformis': M('Anterior sacrum', 'Greater trochanter', 'Externally rotates hip; sciatic nerve passes near it', 'Nerve to piriformis (S1, S2)'),
  'iliacus': M('Iliac fossa', 'Lesser trochanter (with psoas)', 'Flexes hip', 'Femoral nerve'),
  'psoas major': M('Vertebrae T12 to L5', 'Lesser trochanter', 'Flexes hip; psoas abscess or haematoma causes hip flexion', 'Lumbar plexus (L1 to L3)'),
  'sartorius': M('Anterior superior iliac spine', 'Pes anserinus (medial proximal tibia)', 'Flexes, abducts, externally rotates hip; flexes knee', 'Femoral nerve'),
  'rectus femoris': M('Anterior inferior iliac spine', 'Patella via quadriceps tendon, then tibial tuberosity', 'Extends knee, flexes hip', 'Femoral nerve (L2 to L4)'),
  'vastus lateralis': M('Greater trochanter and linea aspera', 'Patella via quadriceps tendon', 'Extends knee', 'Femoral nerve'),
  'vastus medialis': M('Linea aspera', 'Patella via quadriceps tendon', 'Extends knee, stabilises patella medially', 'Femoral nerve'),
  'vastus intermedius': M('Anterior femoral shaft', 'Patella via quadriceps tendon', 'Extends knee', 'Femoral nerve'),
  'adductor longus': M('Body of pubis', 'Linea aspera', 'Adducts hip', 'Obturator nerve (L2 to L4)'),
  'adductor magnus': M('Ischiopubic ramus and ischial tuberosity', 'Linea aspera and adductor tubercle', 'Adducts and extends hip', 'Obturator and sciatic nerves'),
  'adductor brevis': M('Body and inferior ramus of pubis', 'Linea aspera', 'Adducts hip', 'Obturator nerve'),
  'gracilis': M('Pubis', 'Pes anserinus', 'Adducts hip, flexes knee', 'Obturator nerve'),
  'pectineus': M('Pectineal line of pubis', 'Below the lesser trochanter', 'Adducts and flexes hip', 'Femoral nerve'),
  'biceps femoris': M('Long head: ischial tuberosity. Short head: linea aspera', 'Head of fibula', 'Flexes knee, extends hip (long head)', 'Sciatic nerve: tibial (long head), common fibular (short head)'),
  'semitendinosus': M('Ischial tuberosity', 'Pes anserinus', 'Flexes knee, extends hip', 'Sciatic nerve (tibial part)'),
  'semimembranosus': M('Ischial tuberosity', 'Posteromedial tibial condyle', 'Flexes knee, extends hip', 'Sciatic nerve (tibial part)'),
  'gastrocnemius': M('Medial and lateral femoral condyles', 'Calcaneus via Achilles tendon', 'Plantarflexes ankle, flexes knee', 'Tibial nerve (S1, S2)'),
  'soleus': M('Posterior tibia and fibula', 'Calcaneus via Achilles tendon', 'Plantarflexes ankle; venous muscle pump', 'Tibial nerve'),
  'plantaris': M('Lateral supracondylar line of femur', 'Calcaneus', 'Weak plantarflexion', 'Tibial nerve'),
  'popliteus': M('Lateral femoral condyle', 'Posterior proximal tibia', 'Unlocks the knee (internal rotation of tibia)', 'Tibial nerve'),
  'tibialis anterior': M('Lateral tibia and interosseous membrane', 'Medial cuneiform and 1st metatarsal', 'Dorsiflexes and inverts foot (anterior compartment)', 'Deep fibular nerve (L4, L5)'),
  'extensor hallucis longus': M('Fibula and interosseous membrane', 'Distal phalanx of big toe', 'Extends big toe (L5 test)', 'Deep fibular nerve'),
  'extensor digitorum longus': M('Lateral tibial condyle, fibula', 'Extensor expansions of toes 2 to 5', 'Extends toes, dorsiflexes', 'Deep fibular nerve'),
  'fibularis longus': M('Head and upper lateral fibula', 'Medial cuneiform and 1st metatarsal base', 'Everts and plantarflexes foot (lateral compartment)', 'Superficial fibular nerve'),
  'fibularis brevis': M('Lower lateral fibula', 'Base of 5th metatarsal', 'Everts foot; can avulse the 5th metatarsal base', 'Superficial fibular nerve'),
  'fibularis tertius': M('Distal fibula', 'Base of 5th metatarsal', 'Dorsiflexes and everts', 'Deep fibular nerve'),
  'tibialis posterior': M('Posterior tibia, fibula, interosseous membrane', 'Navicular and other tarsals', 'Inverts foot, supports the arch (deep posterior compartment)', 'Tibial nerve'),
  'flexor digitorum longus': M('Posterior tibia', 'Distal phalanges of toes 2 to 5', 'Flexes toes', 'Tibial nerve'),
  'flexor hallucis longus': M('Posterior fibula', 'Distal phalanx of big toe', 'Flexes big toe', 'Tibial nerve'),
  'sternocleidomastoid': M('Manubrium and medial clavicle', 'Mastoid process', 'Turns head to opposite side, flexes neck', 'Accessory nerve (CN XI)'),
  'scalenus anterior': M('Transverse processes C3 to C6', 'First rib', 'Elevates first rib; accessory breathing muscle', 'Cervical ventral rami'),
  'diaphragm': M('Xiphoid, lower ribs, lumbar vertebrae (crura)', 'Central tendon', 'Main inspiratory muscle', 'Phrenic nerve (C3, C4, C5)'),
  'rectus abdominis': M('Pubic crest and symphysis', 'Xiphoid and costal cartilages 5 to 7', 'Flexes trunk', 'Thoracoabdominal nerves (T7 to T12)'),
  'external oblique': M('Ribs 5 to 12', 'Linea alba, pubic tubercle, iliac crest', 'Flexes and rotates trunk', 'Thoracoabdominal nerves'),
  'internal oblique': M('Thoracolumbar fascia, iliac crest, inguinal ligament', 'Ribs 10 to 12, linea alba', 'Flexes and rotates trunk', 'Thoracoabdominal, iliohypogastric, ilioinguinal nerves'),
  'transversus abdominis': M('Costal cartilages, thoracolumbar fascia, iliac crest', 'Linea alba', 'Compresses abdomen', 'Thoracoabdominal nerves'),
  'quadratus lumborum': M('Iliac crest', 'Rib 12 and lumbar transverse processes', 'Lateral flexion of trunk', 'T12 to L4'),
  'masseter': M('Zygomatic arch', 'Angle and ramus of mandible', 'Closes jaw (rigid in malignant hyperthermia trismus)', 'Mandibular nerve (V3)'),
  'temporalis': M('Temporal fossa', 'Coronoid process', 'Closes and retracts jaw', 'Mandibular nerve (V3)'),
  'calcaneal tendon': {Note:'Achilles tendon: joins gastrocnemius and soleus to the calcaneus. Strongest tendon in the body; ruptures 2 to 6 cm above insertion where blood supply is poorest.'},
  'iliotibial tract': {Note:'Thick lateral thigh fascia from tensor fasciae latae and gluteus maximus to the lateral tibia (Gerdy tubercle).'},
  'flexor retinaculum of wrist': {Note:'Roof of the carpal tunnel. The median nerve and nine flexor tendons pass beneath it.'},
  'femur': {Note:'Longest and strongest bone. Blood supply to the head mostly from the medial femoral circumflex artery, which a displaced neck fracture disrupts.'},
  'tibia': {Note:'Subcutaneous along its anteromedial border, so fractures are often open. Four leg compartments surround it.'},
  'fibula': {Note:'Non-weight-bearing. The common fibular nerve wraps its neck, vulnerable to fractures and external pressure.'},
  'humerus': {Note:'Axillary nerve at the surgical neck, radial nerve in the spiral groove, ulnar nerve behind the medial epicondyle.'},
  'radius': {Note:'Rotates around the ulna for supination and pronation. Distal radius fractures are the most common upper limb fracture.'},
  'scaphoid': {Note:'Retrograde blood supply from distal to proximal, so proximal pole fractures risk avascular necrosis.'},
  'clavicle': {Note:'First bone to ossify. Subclavian vessels and brachial plexus lie beneath its middle third.'},
  'patella': {Note:'Largest sesamoid bone, in the quadriceps tendon; increases quadriceps leverage.'},
  'talus': {Note:'No muscle attachments and mostly covered by cartilage; fragile retrograde blood supply.'},
  'calcaneus': {Note:'Largest tarsal bone. Fractures from falls are associated with lumbar spine fractures.'},
  'hip bone': {Note:'Ilium, ischium and pubis fused at the acetabulum. Pelvic ring injuries can bleed massively from the venous plexus.'},
  'sacrum': {Note:'Five fused vertebrae; forms the back of the pelvic ring with the sacroiliac joints.'},
  ACL:{Note:'Anterior cruciate ligament: from the lateral femoral condyle (inner wall) to the anterior tibial plateau. Stops the tibia sliding forward. Drawn path, approximate.'},
  PCL:{Note:'Posterior cruciate ligament: from the medial femoral condyle to the posterior tibia. Stops the tibia sliding backward. Drawn path, approximate.'},
  MCL:{Note:'Medial collateral ligament: resists valgus. Drawn path, approximate.'},
  LCL:{Note:'Lateral collateral ligament: femur to fibular head, resists varus. Drawn path, approximate.'},
  ATFL:{Note:'Anterior talofibular ligament: the first and most commonly torn ankle ligament in inversion. Drawn path, approximate.'},
};
export function infoFor(p) {
  const b = p.base;
  if (INFO[b]) return INFO[b];
  const strip = b.replace(/^(set of |acromial part of |clavicular part of |spinal part of |sternocostal part of |abdominal part of |ascending part of |transverse part of |descending part of |(short|long|medial|lateral) head of |(superficial|deep) part of |(upper|lower) head of )/, '');
  if (INFO[strip]) return INFO[strip];
  const k = Object.keys(INFO).find(k => k.length > 5 && b.includes(k));
  if (k) return INFO[k];
  const t = b.match(/^(upper|lower) (?:(central|lateral) incisor|(canine)|(first|second) (premolar|molar))$/);
  if (t) return toothInfo(t, p.side);
  if (/vertebra/.test(b)) return {Note:'Tap neighbouring structures or search the spine scenarios to see injuries at this level.'};
  return null;
}

// teeth: numbering (Universal, used in the US, and FDI) and the clinical points for each type
const TOOTH = {
  incisor:'Single-rooted cutting teeth. Upper central incisors are the teeth most often fractured or knocked out (falls, sport, assault). Replant an avulsed adult tooth within about 60 minutes (best within 5): hold it by the crown, rinse without scrubbing, and store it in milk or saline. Never replant a baby tooth. If a tooth is missing after trauma or a difficult intubation, get a chest X-ray to look for aspiration; levering the laryngoscope blade on the upper incisors is the classic cause of dental injury in intubation.',
  canine:'The longest root in the mouth anchors the corner of the arch. The upper canine root reaches up toward the floor of the nose, and it is the most often impacted tooth after the wisdom teeth.',
  premolar:'Two per quadrant, for crushing. Upper premolar and molar roots sit just under the floor of the maxillary sinus, so infection or extraction can open into the sinus (oroantral fistula). The mental foramen and nerve lie below the lower premolars.',
  molar:'Grinding teeth: upper molars usually have three roots, lower molars two. Infection of a lower molar can spread into the floor of the mouth (Ludwig angina: a rapidly progressive airway emergency with a raised tongue and brawny neck swelling). Lower molar roots lie close to the inferior alveolar nerve. Wisdom teeth (third molars) are not in this model. After facial trauma, a change in how the teeth meet (malocclusion) is a key sign of a mandible or maxilla fracture.'};
function toothInfo([, jaw, inc, can, ord, pm], side) {
  const k = inc ? (inc === 'central' ? 1 : 2) : can ? 3 : pm === 'premolar' ? (ord === 'first' ? 4 : 5) : (ord === 'first' ? 6 : 7);
  const q = jaw === 'upper' ? (side === 'R' ? 1 : 2) : (side === 'L' ? 3 : 4);
  const uni = q === 1 ? 9 - k : q === 2 ? 8 + k : q === 3 ? 25 - k : 24 + k;
  return {Numbering:`Universal ${uni}, FDI ${q}${k} (adult tooth)`, Note:TOOTH[inc ? 'incisor' : can ? 'canine' : pm]};
}
