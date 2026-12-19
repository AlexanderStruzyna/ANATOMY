// Clinical neuroanatomy tables: roots (dermatome key points, myotomes, reflexes), every muscle in the model with its
// nerve, roots and how to test it, peripheral nerves with branch order (for lesion level), reflex arcs and cranial nerves.
// Sources: ASIA/ISNCSCI worksheet (2019), MRC "Aids to the examination of the peripheral nervous system", Gray's Anatomy,
// standard neurology texts. Root values are the usual teaching values; individuals vary by about one level.

export const ROOTS = ['C1','C2','C3','C4','C5','C6','C7','C8','T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12','L1','L2','L3','L4','L5','S1','S2','S3','S4','S5','Co1'];
export const ri = r => ROOTS.indexOf(r === 'S4-5' ? 'S4' : r);
// ASIA sensory key points and key muscles
export const ROOT_INFO = {
  C2:{kp:'At least 1 cm lateral to the occipital protuberance (or 3 cm behind the ear)'}, C3:{kp:'Supraclavicular fossa, in the midclavicular line'}, C4:{kp:'Over the acromioclavicular joint'},
  C5:{kp:'Lateral side of the antecubital fossa', km:'Elbow flexors (biceps, brachialis)', rx:'Biceps reflex (C5, C6)'},
  C6:{kp:'Dorsal surface of the proximal phalanx of the thumb', km:'Wrist extensors (extensor carpi radialis longus and brevis)', rx:'Brachioradialis reflex (C6)'},
  C7:{kp:'Dorsal surface of the proximal phalanx of the middle finger', km:'Elbow extensors (triceps)', rx:'Triceps reflex (C7)'},
  C8:{kp:'Dorsal surface of the proximal phalanx of the little finger', km:'Finger flexors (flexor digitorum profundus to the middle finger)', rx:'Finger flexor reflex / Hoffmann (C8)'},
  T1:{kp:'Medial (ulnar) side of the antecubital fossa', km:'Small finger abductor (abductor digiti minimi)'}, T2:{kp:'Apex of the axilla'}, T3:{kp:'Midclavicular line, 3rd intercostal space'},
  T4:{kp:'4th intercostal space (nipple line)'}, T5:{kp:'5th intercostal space'}, T6:{kp:'Level of the xiphisternum'}, T7:{kp:'Midway between T6 and T8'}, T8:{kp:'Midway between T6 and T10'},
  T9:{kp:'Midway between T8 and T10'}, T10:{kp:'Umbilicus', rx:'Abdominal reflexes (T8 to T12); Beevor sign with a T10 lesion'}, T11:{kp:'Midway between T10 and T12'}, T12:{kp:'Midpoint of the inguinal ligament'},
  L1:{kp:'Half the distance between T12 and L2', rx:'Cremasteric reflex (L1, L2)'}, L2:{kp:'Mid anterior thigh', km:'Hip flexors (iliopsoas)'}, L3:{kp:'Medial femoral condyle', km:'Knee extensors (quadriceps)', rx:'Knee jerk (L3, L4)'},
  L4:{kp:'Medial malleolus', km:'Ankle dorsiflexors (tibialis anterior)', rx:'Knee jerk (L4)'}, L5:{kp:'Dorsum of the foot at the 3rd metatarsophalangeal joint', km:'Long toe extensors (extensor hallucis longus)', rx:'No reliable reflex (medial hamstring)'},
  S1:{kp:'Lateral heel (calcaneus)', km:'Ankle plantar flexors (gastrocnemius, soleus)', rx:'Ankle jerk (S1)'}, S2:{kp:'Midpoint of the popliteal fossa'}, S3:{kp:'Ischial tuberosity or infragluteal fold'},
  S4:{kp:'Perianal area, less than 1 cm lateral to the mucocutaneous junction (S4-5)', rx:'Anal wink, bulbocavernosus reflex (S2 to S4)'},
};
// dermatome display colours (ordered around the colour wheel so neighbours differ)
export const DERM_COL = {C2:'#e6194b',C3:'#f58231',C4:'#ffe119',C5:'#bfef45',C6:'#3cb44b',C7:'#42d4f4',C8:'#4363d8',T1:'#911eb4',T2:'#f032e6',T3:'#fabed4',T4:'#e6194b',T5:'#f58231',T6:'#ffe119',
  T7:'#bfef45',T8:'#3cb44b',T9:'#42d4f4',T10:'#4363d8',T11:'#911eb4',T12:'#f032e6',L1:'#fabed4',L2:'#e6194b',L3:'#f58231',L4:'#ffe119',L5:'#3cb44b',S1:'#4363d8',S2:'#911eb4',S3:'#f032e6','S4-5':'#a9a9a9',
  V1:'#dcbeff',V2:'#9a6324',V3:'#aaffc3'};
export const CUT_COL = ['#c7a4ff','#a0784a','#8ff0b0','#ff8a65','#ffb74d','#ffd54f','#dce775','#aed581','#4fc3f7','#4dd0e1','#26a69a','#ba68c8','#9575cd','#66bb6a','#7986cb','#4db6ac','#e57373','#ffb300','#42a5f5',
  '#8d6e63','#90a4ae','#b0bec5','#f06292','#ec407a','#ab47bc','#29b6f6','#ffca28','#9ccc65','#7e57c2','#26c6da','#ff7043','#d4e157','#5c6bc0','#ef5350','#8bc34a','#00acc1','#ffa726','#a1887f','#f48fb1'];
// cutaneous nerve -> our nerve key (for lesion maps). Shared fields like dorsal rami are handled by root.
export const CUT_NERVE = {'Axillary (superior lateral cutaneous of arm)':'n_ax','Radial (inferior lateral cutaneous of arm)':'n_rad','Radial (posterior cutaneous of arm)':'n_rad','Radial (posterior cutaneous of forearm)':'n_rad',
  'Superficial radial':'n_rad','Median':'n_med','Ulnar':'n_uln','Musculocutaneous (lateral cutaneous of forearm)':'n_musc','Medial cutaneous nerve of forearm':'n_mcf','Medial cutaneous nerve of arm':'n_mca','Intercostobrachial':'n_icb',
  'Lateral femoral cutaneous':'n_lfcn','Femoral (anterior cutaneous)':'n_fem','Obturator':'n_obt','Saphenous':'n_saph','Posterior femoral cutaneous':'n_pfc','Lateral sural cutaneous (common fibular)':'n_cfn',
  'Superficial fibular':'n_sfn','Deep fibular':'n_dfn','Sural':'n_sur','Tibial (medial calcaneal)':'n_tib','Medial plantar':'n_mpl','Lateral plantar':'n_lpl','Pudendal':'n_pud','Iliohypogastric':'n_ihy','Ilioinguinal':'n_iin','Genitofemoral':'n_gf',
  'V1 ophthalmic':'cn5_1','V2 maxillary':'cn5_2','V3 mandibular':'cn5_3','Great auricular':'n_ga','Lesser occipital':'n_lo','Greater occipital':'n_go','Transverse cervical':'n_tc','Supraclavicular':'n_scl0'};

// Muscles in the model: base name -> [nerve key, roots (main root first), action tested, site of the branch on that nerve]
// Site order per nerve (proximal -> distal) is in NERVES[k].sites; a lesion at a site affects that site and everything distal.
const M = (n, r, a, s) => ({n, r:r.split(' '), a, s});
export const MUSC = {
  // shoulder girdle and arm
  'acromial part of deltoid':M('n_ax','C5 C6','Shoulder abduction 15-90°','ax'), 'clavicular part of deltoid':M('n_ax','C5 C6','Shoulder flexion','ax'), 'spinal part of deltoid':M('n_ax','C5 C6','Shoulder extension','ax'),
  'teres minor':M('n_ax','C5 C6','External rotation','ax'), 'supraspinatus':M('n_ss','C5 C6','First 15° of abduction','ss'), 'infraspinatus':M('n_ss','C5 C6','External rotation','ss'),
  'subscapularis':M('n_ssc','C5 C6','Internal rotation (lift-off)','ssc'), 'teres major':M('n_ssc','C6 C5 C7','Internal rotation, adduction','ssc'), 'latissimus dorsi':M('n_td','C7 C6 C8','Adduction, cough test','td'),
  'serratus anterior':M('n_lt','C6 C5 C7','Push against a wall (winging if weak)','lt'), 'rhomboid major':M('n_ds','C5 C4','Scapular retraction','ds'), 'rhomboid minor':M('n_ds','C5 C4','Scapular retraction','ds'), 'levator scapulae':M('n_ds','C4 C3 C5','Shrug, elevate scapula','ds'),
  'clavicular part of pectoralis major':M('n_lp','C6 C5','Adduct the raised arm','lp'), 'sternocostal part of pectoralis major':M('n_mp','C7 C8 T1','Adduct the arm','mp'), 'abdominal part of pectoralis major':M('n_mp','C8 C7 T1','Adduct the arm','mp'),
  'pectoralis minor':M('n_mp','C8 T1','Protract scapula','mp'), 'subclavius':M('bp_ut','C5 C6','Depress clavicle','ut'),
  'descending part of trapezius':M('n_acc_c','C3 C4','Shrug shoulders (CN XI)','xi'), 'transverse part of trapezius':M('n_acc_c','C3 C4','Retract scapula (CN XI)','xi'), 'ascending part of trapezius':M('n_acc_c','C3 C4','Depress scapula (CN XI)','xi'),
  'sternocleidomastoid':M('n_acc_c','C2 C3','Turn head to the other side (CN XI)','xi'),
  'long head of biceps brachii':M('n_musc','C5 C6','Elbow flexion in supination','musc'), 'short head of biceps brachii':M('n_musc','C5 C6','Elbow flexion in supination','musc'),
  'brachialis':M('n_musc','C5 C6','Elbow flexion','musc'), 'coracobrachialis':M('n_musc','C6 C7','Shoulder flexion, adduction','musc'),
  'long head of triceps brachii':M('n_rad','C7 C6 C8','Elbow extension','ax'), 'lateral head of triceps brachii':M('n_rad','C7 C6 C8','Elbow extension','ax'), 'medial head of triceps brachii':M('n_rad','C7 C8','Elbow extension','ax'),
  'anconeus':M('n_rad','C7 C8','Elbow extension','ax'), 'brachioradialis':M('n_rad','C6 C5','Elbow flexion, thumb up','spiral'), 'extensor carpi radialis longus':M('n_rad','C6 C7','Wrist extension (radial)','spiral'),
  'extensor carpi radialis brevis':M('n_rad','C7 C6','Wrist extension','elbow'), 'supinator':M('n_pin','C6 C7','Supination with elbow extended','elbow'),
  'extensor digitorum':M('n_pin','C7 C8','Finger extension at the knuckles','pin'), 'extensor digiti minimi':M('n_pin','C7 C8','Little finger extension','pin'), 'humeral head of extensor carpi ulnaris':M('n_pin','C7 C8','Wrist extension (ulnar)','pin'),
  'ulnar head of extensor carpi ulnaris':M('n_pin','C7 C8','Wrist extension (ulnar)','pin'), 'abductor pollicis longus':M('n_pin','C7 C8','Thumb abduction (radial)','pin'), 'extensor pollicis brevis':M('n_pin','C7 C8','Thumb extension (MCP)','pin'),
  'extensor pollicis longus':M('n_pin','C7 C8','Thumb extension (lift off the table)','pin'), 'extensor indicis':M('n_pin','C7 C8','Index extension','pin'),
  'humeral head of pronator teres':M('n_med','C6 C7','Pronation','elbow'), 'ulnar head of pronator teres':M('n_med','C6 C7','Pronation','elbow'), 'flexor carpi radialis':M('n_med','C6 C7','Wrist flexion (radial)','elbow'),
  'palmaris longus':M('n_med','C7 C8','Wrist flexion','elbow'), 'humeroulnar head of flexor digitorum superficialis':M('n_med','C8 C7 T1','Flex the PIP joints','elbow'), 'radial head of flexor digitorum superficialis':M('n_med','C8 C7 T1','Flex the PIP joints','elbow'),
  'flexor digitorum profundus':M('n_ain','C8 T1','Flex the fingertip (DIP); index and middle by AIN, ring and little by ulnar','ain'), 'flexor pollicis longus':M('n_ain','C8 C7','Flex the thumb tip (OK sign)','ain'), 'pronator quadratus':M('n_ain','C8 C7','Pronation with elbow flexed','ain'),
  'abductor pollicis brevis':M('n_med1','T1 C8','Thumb abduction away from the palm','wrist'), 'opponens pollicis':M('n_med1','T1 C8','Thumb opposition','wrist'), 'superficial head of flexor pollicis brevis':M('n_med1','T1 C8','Thumb MCP flexion','wrist'),
  'set of lumbricals of hand':M('n_med1','T1 C8','MCP flexion with IP extension (lateral two by median, medial two by ulnar)','wrist'),
  'humeral head of flexor carpi ulnaris':M('n_uln','C8 C7 T1','Wrist flexion (ulnar)','elbow'), 'ulnar head of flexor carpi ulnaris':M('n_uln','C8 C7 T1','Wrist flexion (ulnar)','elbow'),
  'abductor digiti minimi of hand':M('n_uln','T1 C8','Little finger abduction','wrist'), 'opponens digiti minimi of hand':M('n_uln','T1 C8','Little finger opposition','wrist'), 'flexor digiti minimi brevis of hand':M('n_uln','T1 C8','Little finger MCP flexion','wrist'),
  'set of dorsal interossei of hand':M('n_uln','T1 C8','Spread the fingers','wrist'), 'set of palmar interossei of hand':M('n_uln','T1 C8','Hold paper between fingers (card test)','wrist'),
  'oblique head of adductor pollicis':M('n_uln','T1 C8','Grip paper between thumb and index (Froment)','wrist'), 'transverse head of adductor pollicis':M('n_uln','T1 C8','Grip paper between thumb and index (Froment)','wrist'), 'deep head of flexor pollicis brevis':M('n_uln','T1 C8','Thumb MCP flexion','wrist'),
  // neck, trunk, breathing
  'diaphragm':M('n_phr','C4 C3 C5','Breathing (sniff test, vital capacity)','phr'), 'scalenus anterior':M('sn_C5','C5 C4 C6','Neck flexion, rib elevation','root'), 'scalenus medius':M('sn_C5','C5 C3 C4 C6 C7 C8','Neck lateral flexion','root'),
  'scalenus posterior':M('sn_C7','C7 C6 C8','Raise the 2nd rib','root'), 'rectus abdominis':M('ic_T10','T10 T7 T8 T9 T11 T12','Sit up (watch the umbilicus: Beevor)','ic'), 'external oblique':M('ic_T10','T10 T7 T8 T9 T11 T12','Trunk rotation','ic'),
  'internal oblique':M('ic_T11','T11 T10 T12 L1','Trunk rotation, cough','ic'), 'transversus abdominis':M('ic_T11','T11 T7 T8 T9 T10 T12 L1','Cough, raise abdominal pressure','ic'),
  'external intercostal muscle':M('ic_T6','T6 T1 T2 T3 T4 T5 T7 T8 T9 T10 T11','Inspiration','ic'), 'internal intercostal muscle':M('ic_T6','T6 T1 T2 T3 T4 T5 T7 T8 T9 T10 T11','Forced expiration, cough','ic'), 'innermost intercostal muscle':M('ic_T6','T6 T3 T4 T5 T7 T8','Expiration','ic'),
  'quadratus lumborum':M('sn_L1','L1 T12 L2 L3','Hip hike, lateral trunk flexion','root'), 'psoas major':M('sn_L2','L2 L1 L3','Hip flexion','root'),
  // hip and thigh
  'iliacus':M('n_fem','L2 L3','Hip flexion (sitting)','fem'), 'sartorius':M('n_fem','L2 L3','Hip flexion with external rotation','fem'), 'pectineus':M('n_fem','L2 L3','Hip adduction and flexion','fem'),
  'rectus femoris':M('n_fem','L3 L4 L2','Knee extension, hip flexion','fem'), 'vastus lateralis':M('n_fem','L3 L4 L2','Knee extension','fem'), 'vastus medialis':M('n_fem','L3 L4 L2','Knee extension (last 15°)','fem'), 'vastus intermedius':M('n_fem','L3 L4 L2','Knee extension','fem'),
  'adductor longus':M('n_obt','L3 L2 L4','Hip adduction','obt'), 'adductor brevis':M('n_obt','L3 L2 L4','Hip adduction','obt'), 'adductor magnus':M('n_obt','L3 L4 L2','Hip adduction (hamstring part by sciatic)','obt'), 'adductor minimus':M('n_obt','L3 L4','Hip adduction','obt'),
  'gracilis':M('n_obt','L2 L3','Adduction, knee flexion','obt'), 'obturator externus':M('n_obt','L3 L4','External rotation','obt'),
  'gluteus medius':M('n_sgl','L5 L4 S1','Hip abduction (Trendelenburg)','sgl'), 'gluteus minimus':M('n_sgl','L5 L4 S1','Hip abduction, internal rotation','sgl'), 'tensor fasciae latae':M('n_sgl','L5 L4 S1','Hip abduction and flexion','sgl'),
  'gluteus maximus':M('n_igl','S1 L5 S2','Hip extension (bridge, rise from a chair)','igl'),
  'piriformis':M('sp_S1','S1 S2','External rotation','root'), 'obturator internus':M('sp_S1','L5 S1 S2','External rotation','root'), 'gemellus superior':M('sp_S1','L5 S1 S2','External rotation','root'),
  'gemellus inferior':M('sp_S1','L5 S1','External rotation','root'), 'quadratus femoris':M('sp_S1','L5 L4 S1','External rotation','root'),
  'semitendinosus':M('n_sci','L5 S1 S2','Knee flexion (medial hamstring reflex L5)','thigh'), 'semimembranosus':M('n_sci','L5 S1 S2','Knee flexion','thigh'), 'long head of biceps femoris':M('n_sci','S1 L5 S2','Knee flexion','thigh'), 'short head of biceps femoris':M('n_cfn','S1 L5 S2','Knee flexion','thigh'),
  // leg and foot
  'tibialis anterior':M('n_dfn','L4 L5','Ankle dorsiflexion (walk on heels)','dfn'), 'extensor hallucis longus':M('n_dfn','L5 S1','Big toe extension','dfn'), 'extensor digitorum longus':M('n_dfn','L5 S1','Toe extension','dfn'), 'fibularis tertius':M('n_dfn','L5 S1','Eversion with dorsiflexion','dfn'),
  'extensor digitorum brevis':M('n_dfn','L5 S1','Toe extension (bulk on the dorsum)','dfn'), 'extensor hallucis brevis':M('n_dfn','L5 S1','Big toe extension','dfn'),
  'fibularis longus':M('n_sfn','L5 S1','Foot eversion','sfn'), 'fibularis brevis':M('n_sfn','L5 S1','Foot eversion','sfn'),
  'lateral head of gastrocnemius':M('n_tib','S1 S2','Plantar flexion (walk on toes, 10 single heel raises)','knee'), 'medial head of gastrocnemius':M('n_tib','S1 S2','Plantar flexion','knee'), 'soleus':M('n_tib','S1 S2','Plantar flexion (knee bent)','knee'),
  'plantaris':M('n_tib','S1 S2','Plantar flexion','knee'), 'popliteus':M('n_tib','L5 L4 S1','Unlock the knee','knee'), 'tibialis posterior':M('n_tib','L5 L4','Foot inversion (spared in fibular palsy, weak in L5 radiculopathy)','knee'),
  'flexor digitorum longus':M('n_tib','S1 S2','Toe flexion','knee'), 'flexor hallucis longus':M('n_tib','S1 S2','Big toe flexion','knee'),
  'abductor hallucis':M('n_mpl','S1 S2','Big toe abduction','ankle'), 'flexor digitorum brevis':M('n_mpl','S1 S2','Toe flexion','ankle'), 'medial head of flexor hallucis brevis':M('n_mpl','S1 S2','Big toe flexion','ankle'),
  'lateral head of flexor hallucis brevis':M('n_mpl','S1 S2','Big toe flexion','ankle'), 'first lumbrical of foot':M('n_mpl','S2 S3','Toe MTP flexion','ankle'),
  'abductor digiti minimi of foot':M('n_lpl','S2 S3','Little toe abduction','ankle'), 'flexor digiti minimi brevis of foot':M('n_lpl','S2 S3','Little toe flexion','ankle'), 'opponens digiti minimi of foot':M('n_lpl','S2 S3','Little toe','ankle'),
  'flexor accessorius':M('n_lpl','S2 S3','Toe flexion','ankle'), 'second lumbrical of foot':M('n_lpl','S2 S3','Toe MTP flexion','ankle'), 'third lumbrical of foot':M('n_lpl','S2 S3','Toe MTP flexion','ankle'), 'fourth lumbrical of foot':M('n_lpl','S2 S3','Toe MTP flexion','ankle'),
  'set of dorsal interossei of foot':M('n_lpl','S2 S3','Toe abduction','ankle'), 'first plantar interosseous of foot':M('n_lpl','S2 S3','Toe adduction','ankle'), 'second plantar interosseous of foot':M('n_lpl','S2 S3','Toe adduction','ankle'), 'third plantar interosseous of foot':M('n_lpl','S2 S3','Toe adduction','ankle'),
  'oblique head of adductor hallucis':M('n_lpl','S2 S3','Big toe adduction','ankle'), 'transverse head of adductor hallucis':M('n_lpl','S2 S3','Big toe adduction','ankle'),
  // pelvic floor
  'external anal sphincter':M('n_pud','S4 S2 S3','Squeeze on rectal exam (anal tone)','pud'), 'puborectalis':M('n_pud','S4 S3','Voluntary anal contraction','pud'), 'pubococcygeus':M('sn_S4','S4 S3','Pelvic floor','root'),
  'iliococcygeus':M('sn_S4','S4 S3','Pelvic floor','root'), 'coccygeus':M('sn_S4','S4 S3','Pelvic floor','root'),
  // head: facial nerve and trigeminal motor
  'frontalis':M('cn7_temporal','VII','Raise the eyebrows (spared in an upper motor neuron facial palsy)','cn7'), 'orbital part of orbicularis oculi':M('cn7_zygomatic','VII','Screw the eyes shut','cn7'), 'palpebral part of orbicularis oculi':M('cn7_zygomatic','VII','Close the eyes (corneal reflex efferent)','cn7'),
  'corrugator supercilii':M('cn7_temporal','VII','Frown','cn7'), 'procerus':M('cn7_temporal','VII','Wrinkle the nose bridge','cn7'), 'nasalis':M('cn7_buccal','VII','Flare the nostrils','cn7'),
  'orbicularis oris':M('cn7_buccal','VII','Purse the lips, puff the cheeks','cn7'), 'buccinator':M('cn7_buccal','VII','Puff the cheeks','cn7'), 'zygomaticus major':M('cn7_zygomatic','VII','Smile','cn7'), 'zygomaticus minor':M('cn7_zygomatic','VII','Smile','cn7'),
  'risorius':M('cn7_buccal','VII','Grin','cn7'), 'levator labii superioris':M('cn7_buccal','VII','Raise the upper lip','cn7'), 'levator labii superioris alaeque nasi':M('cn7_buccal','VII','Snarl','cn7'), 'levator anguli oris':M('cn7_buccal','VII','Smile','cn7'),
  'depressor anguli oris':M('cn7_marginal','VII','Frown down','cn7'), 'depressor labii inferioris':M('cn7_marginal','VII','Show the lower teeth','cn7'), 'mentalis':M('cn7_marginal','VII','Pout','cn7'), 'depressor septi nasi':M('cn7_buccal','VII','','cn7'),
  'platysma':M('cn7_cervical','VII','Tense the neck skin','cn7'), 'occipitalis':M('cn7_temporal','VII','','cn7'), 'temporoparietalis':M('cn7_temporal','VII','','cn7'), 'posterior belly of digastric':M('cn7','VII','','cn7'), 'stylohyoid':M('cn7','VII','','cn7'),
  'superficial part of masseter':M('cn5_3','V','Clench the teeth (feel the masseter)','cn5'), 'deep part of masseter':M('cn5_3','V','Clench the teeth','cn5'), 'temporalis':M('cn5_3','V','Clench the teeth','cn5'), 'medial pterygoid':M('cn5_3','V','Close the jaw','cn5'),
  'upper head of lateral pterygoid':M('cn5_3','V','Open the jaw (deviates toward a weak side)','cn5'), 'lower head of lateral pterygoid':M('cn5_3','V','Open the jaw against resistance','cn5'), 'mylohyoid':M('cn5_3','V','Floor of mouth','cn5'), 'anterior belly of digastric':M('cn5_3','V','Open the jaw','cn5'),
  'geniohyoid':M('cn12','C1','Hyoid elevation (C1 fibres with XII)','cn12'), 'thyrohyoid':M('cn12','C1','Hyoid','cn12'), 'sternohyoid':M('cp_roots','C1 C2 C3','Depress hyoid (ansa cervicalis)','root'), 'sternothyroid':M('cp_roots','C1 C2 C3','Depress larynx','root'), 'omohyoid':M('cp_roots','C1 C2 C3','Depress hyoid','root'),
  'longus capitis':M('cp_roots','C1 C2 C3','Neck flexion','root'), 'rectus capitis anterior':M('cp_roots','C1 C2','Neck flexion','root'), 'rectus capitis lateralis':M('cp_roots','C1 C2','','root'),
  'superior oblique part of longus colli':M('sn_C4','C4 C2 C3 C5 C6','Neck flexion','root'), 'inferior oblique part of longus colli':M('sn_C4','C4 C5 C6','Neck flexion','root'), 'vertical intermediate part of longus colli':M('sn_C4','C4 C5 C6','Neck flexion','root'),
  'set of anterior cervical intertransversarii':M('sn_C4','C4 C3 C5','','root'),
};
// deep back muscles (dorsal rami) and remaining small muscles
for (const [n, r] of Object.entries({'spinalis cervicis':'C6 C7 C8', 'spinalis thoracis':'T4 T6 T8', 'semispinalis capitis':'C2 C3 C4', 'semispinalis cervicis':'C4 C5 C6', 'semispinalis thoracis':'T4 T6 T8',
  'longissimus capitis':'C3 C4 C5', 'longissimus cervicis':'C5 C6 C7', 'longissimus thoracis':'T6 T8 T10 L1', 'iliocostalis cervicis':'C6 C7 C8', 'iliocostalis thoracis':'T4 T6 T8', 'iliocostalis lumborum':'L1 L2 L3',
  'multifidus':'L4 L5 L3 S1', 'cervical rotator':'C5 C6', 'thoracic rotator':'T6 T8', 'lumbar rotator':'L2 L3', 'splenius capitis':'C3 C2 C4', 'splenius cervicis':'C5 C4 C6', 'obliquus capitis inferior':'C1 C2', 'obliquus capitis superior':'C1',
  'rectus capitis posterior major':'C1', 'rectus capitis posterior minor':'C1', 'set of interspinales cervicis':'C5 C6', 'set of interspinales thoracis':'T1 T2', 'set of interspinales lumborum':'L2 L3', 'set of posterior cervical intertransversarii':'C4 C5',
  'set of lateral lumbar intertransversarius muscles':'L2 L3', 'set of medial lumbar intertransversarius muscles':'L2 L3', 'set of levatores costarum breves':'T6 T4 T8', 'set of levatores costarum longi':'T8 T10', 'serratus posterior superior':'T3 T2 T4 T5', 'serratus posterior inferior':'T10 T9 T11 T12',
  'transversus thoracis':'T4 T3 T5', 'pyramidalis':'T12', 'subclavius':'C5 C6'})) MUSC[n] ||= M('dr_' + r.split(' ')[0], r, 'Back extension (dorsal rami)', 'root');

// Peripheral nerves: roots, what they supply, the sensory field, how to test, where they are injured (sites in order)
export const NERVES = {
  n_musc:{n:'Musculocutaneous nerve', roots:'C5 C6 C7', sites:[['musc', 'Axilla or upper arm']], sens:['Musculocutaneous (lateral cutaneous of forearm)'], rx:['biceps'],
    test:'Elbow flexion with the forearm supinated; sensation on the lateral forearm; biceps reflex.', inj:'Rare alone: shoulder dislocation, weight lifting, coracobrachialis entrapment.'},
  n_ax:{n:'Axillary nerve', roots:'C5 C6', sites:[['ax', 'Surgical neck of humerus or shoulder dislocation']], sens:['Axillary (superior lateral cutaneous of arm)'],
    test:'Abduct the arm 15 to 90 degrees against resistance; sensation over the "regimental badge" patch on the lateral shoulder.', inj:'Anterior shoulder dislocation, fracture of the surgical neck, crutch pressure. Check before and after reduction.'},
  n_rad:{n:'Radial nerve', roots:'C5 C6 C7 C8 T1', sites:[['ax', 'Axilla (crutch palsy)'], ['spiral', 'Spiral groove of the humerus (shaft fracture, "Saturday night palsy")'], ['elbow', 'Elbow (radial tunnel)'], ['pin', 'Posterior interosseous (supinator, Monteggia)']],
    sens:['Radial (posterior cutaneous of arm)', 'Radial (inferior lateral cutaneous of arm)', 'Radial (posterior cutaneous of forearm)', 'Superficial radial'], sensFrom:{'Radial (posterior cutaneous of arm)':'ax', 'Radial (inferior lateral cutaneous of arm)':'ax', 'Radial (posterior cutaneous of forearm)':'ax', 'Superficial radial':'spiral'}, rx:['triceps', 'brachiorad'],
    test:'Wrist and finger extension (wrist drop), thumb extension; sensation on the back of the first web space; triceps (axilla only) and brachioradialis reflexes.', inj:'Humeral shaft fracture (spiral groove), sleeping with the arm over a chair, crutches, tight tourniquet.'},
  n_pin:{n:'Posterior interosseous nerve', roots:'C7 C8', sites:[['pin', 'Arcade of Frohse in supinator']], sens:[], test:'Finger and thumb extension at the knuckles. Wrist extends but drifts radially (ECRL spared). No sensory loss.', inj:'Monteggia fracture, radial head surgery, ganglion, supinator entrapment.'},
  n_med:{n:'Median nerve', roots:'C6 C7 C8 T1', sites:[['elbow', 'Elbow or above (supracondylar fracture, brachial artery puncture)'], ['ain', 'Anterior interosseous branch'], ['wrist', 'Carpal tunnel']],
    sens:['Median'], sensFrom:{Median:'wrist'}, test:'Thumb abduction away from the palm (APB), opposition; make an OK sign (AIN); pinprick on the index fingertip. Tinel and Phalen at the wrist.',
    inj:'Carpal tunnel (most common), wrist lacerations, supracondylar fracture in children (AIN), arterial puncture at the elbow, compartment syndrome.'},
  n_ain:{n:'Anterior interosseous nerve', roots:'C7 C8', sites:[['ain', 'Forearm']], sens:[], test:'Make an OK sign: a pinch with flat thumb and index tips means FPL and FDP index are weak. No sensory loss.', inj:'Supracondylar humerus fracture in children, neuralgic amyotrophy.'},
  n_med1:{n:'Median nerve in the hand', roots:'C8 T1', sites:[['wrist', 'Carpal tunnel']], sens:['Median'], test:'Thenar strength and bulk.', inj:'Carpal tunnel syndrome.'},
  n_uln:{n:'Ulnar nerve', roots:'C8 T1', sites:[['elbow', 'Elbow (cubital tunnel, medial epicondyle fracture)'], ['wrist', 'Wrist (Guyon canal)']], sens:['Ulnar'], sensFrom:{Ulnar:'elbow'},
    test:'Spread the fingers against resistance (first dorsal interosseous), Froment sign (thumb IP flexes when gripping paper), little finger sensation. A lesion at the elbow also numbs the back of the ulnar hand; at Guyon canal the dorsal branch is spared.',
    inj:'Leaning on the elbow (ICU positioning), medial epicondyle fracture, cubital tunnel, cycling (Guyon), wrist lacerations.'},
  n_ss:{n:'Suprascapular nerve', roots:'C5 C6', sites:[['ss', 'Suprascapular notch']], sens:[], test:'First 15 degrees of abduction and external rotation; wasting above and below the scapular spine.', inj:'Notch ganglion, traction, neuralgic amyotrophy.'},
  n_lt:{n:'Long thoracic nerve', roots:'C5 C6 C7', sites:[['lt', 'Lateral chest wall']], sens:[], test:'Push against a wall: the medial border of the scapula lifts off (winging).', inj:'Axillary surgery (mastectomy, chest drains), heavy backpacks, neuralgic amyotrophy.'},
  n_ds:{n:'Dorsal scapular nerve', roots:'C5', sites:[['ds', 'Scalenus medius']], sens:[], test:'Scapular retraction.', inj:'Rare.'},
  n_td:{n:'Thoracodorsal nerve', roots:'C6 C7 C8', sites:[['td', 'Axilla']], sens:[], test:'Feel latissimus contract with a cough.', inj:'Axillary dissection.'},
  n_ssc:{n:'Subscapular nerves', roots:'C5 C6', sites:[['ssc', 'Axilla']], sens:[], test:'Lift-off test.', inj:'Rare.'},
  n_lp:{n:'Lateral pectoral nerve', roots:'C5 C6 C7', sites:[['lp', '']], sens:[], test:'Adduct the arm.', inj:''},
  n_mp:{n:'Medial pectoral nerve', roots:'C8 T1', sites:[['mp', '']], sens:[], test:'Adduct the arm.', inj:''},
  n_phr:{n:'Phrenic nerve', roots:'C3 C4 C5', sites:[['phr', 'Neck or mediastinum']], sens:[], test:'Sniff test on fluoroscopy, ultrasound of diaphragm excursion, vital capacity falls when supine.', inj:'Cardiac surgery (cold injury), interscalene block (almost always), central line placement, high cervical cord injury.'},
  n_acc_c:{n:'Spinal accessory nerve (CN XI)', roots:'XI C3 C4', sites:[['xi', 'Posterior triangle of the neck']], sens:[], test:'Shrug against resistance (trapezius), turn the head against your hand (opposite SCM).', inj:'Lymph node biopsy in the posterior triangle, neck dissection.'},
  n_fem:{n:'Femoral nerve', roots:'L2 L3 L4', sites:[['fem', 'Pelvis or groin (retroperitoneal haematoma, femoral line, hip surgery)']], sens:['Femoral (anterior cutaneous)', 'Saphenous'], rx:['knee'],
    test:'Knee extension (straighten the knee against resistance), knee jerk, sensation on the front of the thigh and medial leg. Hip flexion is weak only if the lesion is in the pelvis above the iliacus branch.',
    inj:'Retroperitoneal (psoas) haematoma on anticoagulation, femoral artery puncture or haematoma, lithotomy position, hip and pelvic surgery.'},
  n_saph:{n:'Saphenous nerve', roots:'L3 L4', sites:[['saph', 'Adductor canal or knee']], sens:['Saphenous'], test:'Sensation on the medial leg and medial foot. Pure sensory.', inj:'Saphenous vein harvest, knee arthroscopy.'},
  n_obt:{n:'Obturator nerve', roots:'L2 L3 L4', sites:[['obt', 'Pelvis']], sens:['Obturator'], test:'Squeeze the knees together (adduction), sensation on the medial thigh.', inj:'Pelvic surgery, obturator hernia, pelvic fractures, childbirth.'},
  n_lfcn:{n:'Lateral femoral cutaneous nerve', roots:'L2 L3', sites:[['lfcn', 'Under the inguinal ligament near the ASIS']], sens:['Lateral femoral cutaneous'], test:'Numb, burning lateral thigh (meralgia paraesthetica). No weakness, reflexes normal.', inj:'Tight belts, obesity, pregnancy, prone positioning, iliac crest graft.'},
  n_sci:{n:'Sciatic nerve', roots:'L4 L5 S1 S2 S3', sites:[['thigh', 'Buttock or hip (posterior dislocation, IM injection, hip replacement)']], sens:['Lateral sural cutaneous (common fibular)', 'Superficial fibular', 'Deep fibular', 'Sural', 'Tibial (medial calcaneal)', 'Medial plantar', 'Lateral plantar'], rx:['ankle'],
    test:'Knee flexion (hamstrings) plus everything below the knee; ankle jerk lost. Thigh adduction and knee extension are normal.', inj:'Posterior hip dislocation, hip arthroplasty, gluteal IM injection too low and medial, prolonged sitting in coma.'},
  n_tib:{n:'Tibial nerve', roots:'L4 L5 S1 S2 S3', sites:[['knee', 'Popliteal fossa'], ['ankle', 'Tarsal tunnel behind the medial malleolus']], sens:['Tibial (medial calcaneal)', 'Medial plantar', 'Lateral plantar', 'Sural'], sensFrom:{Sural:'knee', 'Tibial (medial calcaneal)':'knee'}, rx:['ankle'],
    test:'Plantar flexion and inversion, toe flexion, sole sensation; ankle jerk.', inj:'Knee dislocation, tarsal tunnel syndrome.'},
  n_cfn:{n:'Common fibular (peroneal) nerve', roots:'L4 L5 S1 S2', sites:[['dfn', 'Fibular neck']], sens:['Lateral sural cutaneous (common fibular)', 'Superficial fibular', 'Deep fibular'],
    test:'Dorsiflexion (foot drop) and eversion are weak; INVERSION IS NORMAL (tibial nerve), which separates it from an L5 radiculopathy. Numb dorsum of foot. Reflexes normal.',
    inj:'Pressure at the fibular neck: crossed legs, ICU positioning, tight casts and compression stockings, fibular neck fracture, knee dislocation, rapid weight loss.'},
  n_dfn:{n:'Deep fibular nerve', roots:'L4 L5', sites:[['dfn', 'Anterior compartment']], sens:['Deep fibular'], test:'Dorsiflexion and toe extension; first web space sensation.', inj:'Anterior compartment syndrome.'},
  n_sfn:{n:'Superficial fibular nerve', roots:'L5 S1', sites:[['sfn', 'Lateral leg']], sens:['Superficial fibular'], test:'Eversion; dorsum of foot sensation.', inj:'Ankle sprain, lateral compartment syndrome.'},
  n_sur:{n:'Sural nerve', roots:'S1 S2', sites:[['sur', 'Calf']], sens:['Sural'], test:'Lateral foot sensation. Used for nerve biopsy.', inj:'Biopsy, ankle surgery.'},
  n_sgl:{n:'Superior gluteal nerve', roots:'L4 L5 S1', sites:[['sgl', 'Above piriformis']], sens:[], test:'Stand on the affected leg: the opposite hip drops (Trendelenburg sign).', inj:'Hip replacement (lateral approach), IM injection in the upper buttock.'},
  n_igl:{n:'Inferior gluteal nerve', roots:'L5 S1 S2', sites:[['igl', 'Below piriformis']], sens:[], test:'Hip extension: difficulty rising from a chair or climbing stairs.', inj:'Posterior hip approach.'},
  n_pud:{n:'Pudendal nerve', roots:'S2 S3 S4', sites:[['pud', "Ischial spine and Alcock's canal"]], sens:['Pudendal'], rx:['anal', 'bc'], test:'Perineal sensation, anal tone, anal wink.', inj:'Childbirth, cycling, traction table (hip fracture fixation).'},
  n_mpl:{n:'Medial plantar nerve', roots:'L4 L5', sites:[['ankle', 'Foot']], sens:['Medial plantar'], test:'', inj:''}, n_lpl:{n:'Lateral plantar nerve', roots:'S1 S2', sites:[['ankle', 'Foot']], sens:['Lateral plantar'], test:'', inj:''},
  n_ihy:{n:'Iliohypogastric nerve', roots:'T12 L1', sites:[['ihy', 'Abdominal wall']], sens:['Iliohypogastric'], test:'Suprapubic sensation.', inj:'Lower abdominal incisions.'},
  n_iin:{n:'Ilioinguinal nerve', roots:'L1', sites:[['iin', 'Inguinal canal']], sens:['Ilioinguinal'], test:'Groin, upper medial thigh and anterior scrotum or labia sensation.', inj:'Hernia repair.'},
  n_srad:{n:'Superficial branch of radial nerve', roots:'C6 C7', sites:[['srad', 'Distal forearm, where it comes out from under brachioradialis (watch strap, handcuffs, cast)']], sens:['Superficial radial'], test:'Sensation on the back of the thumb and first web space. Pure sensory: no weakness.', inj:'Tight watch straps, handcuffs, casts, de Quervain surgery, cannulation of the cephalic vein at the wrist ("intravenous nerve").'},
  n_gf:{n:'Genitofemoral nerve', roots:'L1 L2', sites:[['gf', 'On psoas']], sens:['Genitofemoral'], rx:['crem'], test:'Cremasteric reflex efferent.', inj:'Hernia repair.'},
};
// Reflexes: afferent and efferent nerve route, roots, how to elicit
export const REFLEX = {
  biceps:{n:'Biceps', roots:['C5', 'C6'], nerve:'n_musc', how:'Thumb on the biceps tendon at the elbow, strike your thumb.', part:'long head of biceps brachii'},
  brachiorad:{n:'Brachioradialis (supinator)', roots:['C6', 'C5'], nerve:'n_rad', how:'Strike the radial styloid 3 to 5 cm above the wrist with the forearm resting.', part:'brachioradialis'},
  triceps:{n:'Triceps', roots:['C7', 'C8'], nerve:'n_rad', how:'Arm across the chest, strike the triceps tendon above the olecranon.', part:'lateral head of triceps brachii'},
  finger:{n:'Finger flexor (C8)', roots:['C8'], nerve:'n_med', how:'Flick the middle fingernail (Hoffmann) or tap your fingers laid across the patient\'s fingertips.', part:'flexor digitorum profundus'},
  knee:{n:'Knee jerk (patellar)', roots:['L4', 'L3'], nerve:'n_fem', how:'Knees bent, strike the patellar tendon. Reinforce with Jendrassik (clench teeth, pull hands apart).', part:'rectus femoris'},
  ankle:{n:'Ankle jerk (Achilles)', roots:['S1', 'S2'], nerve:'n_tib', how:'Slightly dorsiflex the foot, strike the Achilles tendon.', part:'medial head of gastrocnemius'},
  abd:{n:'Abdominal reflexes', roots:['T8', 'T9', 'T10', 'T11', 'T12'], nerve:'ic_T10', how:'Stroke each quadrant toward the umbilicus; the umbilicus moves toward the stroke.', part:'rectus abdominis'},
  crem:{n:'Cremasteric', roots:['L1', 'L2'], nerve:'n_gf', how:'Stroke the upper medial thigh: the testis rises.', part:null},
  anal:{n:'Anal wink', roots:['S2', 'S3', 'S4'], nerve:'n_pud', how:'Pinprick beside the anus: the sphincter contracts.', part:'external anal sphincter'},
  bc:{n:'Bulbocavernosus', roots:['S2', 'S3', 'S4'], nerve:'n_pud', how:'Squeeze the glans or tug the catheter: the anal sphincter contracts. Its return marks the end of spinal shock.', part:'external anal sphincter'},
  plantar:{n:'Plantar response (Babinski)', roots:['L5', 'S1'], nerve:'n_tib', how:'Stroke the lateral sole from heel to the toes with a blunt object. Normal: toes curl down. Upper motor neuron lesion: big toe goes up, toes fan.', part:'extensor hallucis longus'},
  jaw:{n:'Jaw jerk', roots:['V'], nerve:'cn5_3', how:'Mouth slightly open, tap your finger on the chin. Brisk in bilateral upper motor neuron lesions above the pons.', part:'superficial part of masseter'},
};
export const RX_ORDER = ['biceps', 'brachiorad', 'triceps', 'finger', 'abd', 'crem', 'knee', 'ankle', 'plantar', 'anal', 'bc', 'jaw'];
// ASIA key muscles for the motor exam table
export const KEY_MUSCLES = [
  ['C5', 'Elbow flexors', ['long head of biceps brachii', 'brachialis']], ['C6', 'Wrist extensors', ['extensor carpi radialis longus', 'extensor carpi radialis brevis']],
  ['C7', 'Elbow extensors', ['long head of triceps brachii', 'lateral head of triceps brachii']], ['C8', 'Finger flexors (middle finger DIP)', ['flexor digitorum profundus']], ['T1', 'Little finger abductor', ['abductor digiti minimi of hand']],
  ['L2', 'Hip flexors', ['iliacus', 'psoas major']], ['L3', 'Knee extensors', ['rectus femoris', 'vastus lateralis', 'vastus medialis']], ['L4', 'Ankle dorsiflexors', ['tibialis anterior']],
  ['L5', 'Long toe extensors', ['extensor hallucis longus']], ['S1', 'Ankle plantar flexors', ['medial head of gastrocnemius', 'soleus']]];
// more useful single tests (for nerve versus root lesions)
export const EXTRA_MUSCLES = [
  ['Shoulder abduction (deltoid, axillary C5)', ['acromial part of deltoid']], ['External rotation (infraspinatus, suprascapular C5)', ['infraspinatus']], ['Scapula against a wall (serratus, long thoracic C5-7)', ['serratus anterior']],
  ['Thumb abduction (APB, median T1)', ['abductor pollicis brevis']], ['OK sign: thumb tip flexion (FPL, AIN)', ['flexor pollicis longus']], ['Finger spread (interossei, ulnar T1)', ['set of dorsal interossei of hand']],
  ['Finger extension (EDC, PIN C7)', ['extensor digitorum']], ['Wrist flexion (FCR median / FCU ulnar)', ['flexor carpi radialis', 'humeral head of flexor carpi ulnaris']], ['Brachioradialis (radial C6)', ['brachioradialis']],
  ['Hip abduction (gluteus medius, superior gluteal L5)', ['gluteus medius']], ['Hip extension (gluteus maximus, S1)', ['gluteus maximus']], ['Hip adduction (obturator L3)', ['adductor longus']],
  ['Knee flexion (hamstrings, sciatic L5-S1)', ['semitendinosus', 'long head of biceps femoris']], ['Foot inversion (tibialis posterior, tibial L5)', ['tibialis posterior']], ['Foot eversion (fibularis, superficial fibular L5-S1)', ['fibularis longus']],
  ['Diaphragm (phrenic C3-5)', ['diaphragm']], ['Shrug (trapezius, CN XI)', ['descending part of trapezius']], ['Abdominal wall (T7-T12)', ['rectus abdominis']], ['Anal squeeze (S2-4)', ['external anal sphincter']],
  ['Eyebrow raise (frontalis, CN VII)', ['frontalis']], ['Close eyes tight (orbicularis oculi, CN VII)', ['orbital part of orbicularis oculi']], ['Smile (zygomaticus, CN VII)', ['zygomaticus major']], ['Clench jaw (masseter, CN V)', ['superficial part of masseter']]];
// Cranial nerves: function and bedside test
export const CRANIAL = {
  1:{n:'I Olfactory', test:'Smell each nostril (coffee, soap).', f:'Smell'}, 2:{n:'II Optic', test:'Acuity, fields to confrontation, pupil light reflex (afferent), fundoscopy.', f:'Vision'},
  3:{n:'III Oculomotor', test:'Eye movements (up, down, in), lid elevation, pupil constriction. Compressive palsy (PCOM aneurysm, uncal herniation) dilates the pupil first.', f:'Most eye muscles, levator, pupil'},
  4:{n:'IV Trochlear', test:'Look down and in (reading, stairs); head tilts away from the weak side.', f:'Superior oblique'}, 5:{n:'V Trigeminal', test:'Light touch and pin in V1, V2, V3; corneal reflex (afferent); clench jaw; jaw jerk.', f:'Face sensation, chewing'},
  6:{n:'VI Abducens', test:'Look laterally. Long intracranial course: a false localising sign of raised ICP.', f:'Lateral rectus'}, 7:{n:'VII Facial', test:'Raise eyebrows, close eyes tight, show teeth, puff cheeks. Lower motor neuron (Bell) palsy affects the forehead; upper motor neuron (stroke) spares it.', f:'Facial expression, taste anterior 2/3, stapedius, lacrimation'},
  8:{n:'VIII Vestibulocochlear', test:'Whisper test, Rinne and Weber; nystagmus, head impulse.', f:'Hearing, balance'}, 9:{n:'IX Glossopharyngeal', test:'Gag (afferent), palate elevation, taste posterior 1/3.', f:'Pharyngeal sensation, carotid sinus'},
  10:{n:'X Vagus', test:'Say "ah": the uvula deviates AWAY from a weak side; voice (recurrent laryngeal), cough, swallow.', f:'Palate, larynx, parasympathetic to heart and gut'}, 11:{n:'XI Accessory', test:'Shrug (trapezius), turn the head (SCM pushes to the opposite side).', f:'Trapezius, SCM'},
  12:{n:'XII Hypoglossal', test:'Stick out the tongue: it deviates TOWARD a weak (LMN) side; wasting, fasciculations.', f:'Tongue'}};
// motor route from cord to each nerve, for impulse animations: lists of [key, from, to] (fractions along the tube); side added later
export const ROUTE = {
  n_musc:[['root_C5_v'], ['bp_root_C5'], ['bp_ut'], ['bp_ut_a'], ['bp_lc', 0.45], ['n_musc']],
  n_ax:[['root_C5_v'], ['bp_root_C5'], ['bp_ut'], ['bp_ut_p'], ['bp_pc'], ['n_ax']],
  n_rad:[['root_C7_v'], ['bp_root_C7'], ['bp_mt'], ['bp_mt_p'], ['bp_pc2'], ['bp_pc', 0.5], ['n_rad']], n_pin:[['root_C7_v'], ['bp_root_C7'], ['bp_mt'], ['bp_mt_p'], ['bp_pc2'], ['bp_pc', 0.5], ['n_rad', 0, 0.62], ['n_pin']],
  n_med:[['root_C7_v'], ['bp_root_C7'], ['bp_mt'], ['bp_mt_a'], ['bp_lc2'], ['bp_lc', 0.45], ['med_lr'], ['n_med']], n_med1:[['root_T1_v'], ['bp_root_T1'], ['bp_lt'], ['bp_lt_a'], ['bp_mc'], ['med_mr'], ['n_med'], ['n_med1']],
  n_ain:[['root_C8_v'], ['bp_root_C8'], ['bp_lt'], ['bp_lt_a'], ['bp_mc'], ['med_mr'], ['n_med', 0, 0.55], ['n_ain']],
  n_uln:[['root_C8_v'], ['bp_root_C8'], ['bp_lt'], ['bp_lt_a'], ['bp_mc'], ['n_uln']], n_ss:[['root_C5_v'], ['bp_root_C5'], ['bp_ut', 0, 1], ['n_ss']], n_lt:[['root_C6_v'], ['n_lt']], n_ds:[['root_C5_v'], ['n_ds']],
  n_td:[['root_C7_v'], ['bp_root_C7'], ['bp_mt'], ['bp_mt_p'], ['bp_pc2'], ['bp_pc', 0.5], ['n_td']], n_ssc:[['root_C5_v'], ['bp_root_C5'], ['bp_ut'], ['bp_ut_p'], ['bp_pc'], ['n_ssc']],
  n_lp:[['root_C6_v'], ['bp_root_C6'], ['bp_ut'], ['bp_ut_a'], ['bp_lc', 0, 0.5], ['n_lp']], n_mp:[['root_C8_v'], ['bp_root_C8'], ['bp_lt'], ['bp_lt_a'], ['bp_mc'], ['n_mp']],
  n_phr:[['root_C4_v'], ['n_phr']], n_acc_c:[['n_acc_c']],
  n_fem:[['root_L3_v'], ['sn_L3'], ['lp_fem_L3'], ['n_fem']], n_saph:[['root_L4_v'], ['sn_L4'], ['lp_fem_L4'], ['n_fem'], ['n_saph']], n_obt:[['root_L3_v'], ['sn_L3'], ['lp_obt_L3'], ['n_obt']],
  n_lfcn:[['root_L2_v'], ['sn_L2'], ['n_lfcn']], n_sci:[['root_L5_v'], ['sn_L5'], ['sp_lst'], ['n_sci']], n_tib:[['root_S1_v'], ['sn_S1'], ['sp_S1'], ['n_sci'], ['n_tib']],
  n_mpl:[['root_S1_v'], ['sn_S1'], ['sp_S1'], ['n_sci'], ['n_tib'], ['n_mpl']], n_lpl:[['root_S1_v'], ['sn_S1'], ['sp_S1'], ['n_sci'], ['n_tib'], ['n_lpl']], n_sur:[['root_S1_v'], ['sn_S1'], ['sp_S1'], ['n_sci'], ['n_tib', 0, 0.3], ['n_sur']],
  n_cfn:[['root_L5_v'], ['sn_L5'], ['sp_lst'], ['n_sci'], ['n_cfn']], n_dfn:[['root_L4_v'], ['sn_L4'], ['sp_l4'], ['sp_lst', 0.3], ['n_sci'], ['n_cfn'], ['n_dfn']], n_sfn:[['root_L5_v'], ['sn_L5'], ['sp_lst'], ['n_sci'], ['n_cfn'], ['n_sfn']],
  n_sgl:[['root_L5_v'], ['sn_L5'], ['sp_lst'], ['n_sgl']], n_igl:[['root_S1_v'], ['sn_S1'], ['sp_S1'], ['n_igl']], n_pud:[['root_S3_v'], ['sn_S3'], ['n_pud']], n_gf:[['root_L1_v'], ['sn_L1'], ['n_gf']],
  n_ihy:[['root_L1_v'], ['sn_L1'], ['n_ihy']], n_iin:[['root_L1_v'], ['sn_L1'], ['n_iin']], n_pfc:[['root_S2_v'], ['sn_S2'], ['sp_S2'], ['n_pfc']],
};
// sensory route from a cutaneous field back to its root (reverse of a motor route but entering by the dorsal root)
export function sensRoute(nerve, side, root) {
  const r = ROUTE[nerve]; if (!r) return null;
  const list = r.map(([k, a, b]) => ({k:k + '_' + side, from:a ?? 0, upto:b ?? 1, rev:true})).reverse();
  if (root) { const rr = list.pop(); list.push({k:'root_' + root + '_d_' + side, rev:true}); }
  else { const last = list[list.length - 1]; last.k = last.k.replace('_v_', '_d_'); }
  return list;
}
export function motorRoute(nerve, side) { const r = ROUTE[nerve]; return r ? r.map(([k, a, b]) => ({k:k + '_' + side, from:a ?? 0, upto:b ?? 1})) : null; }
