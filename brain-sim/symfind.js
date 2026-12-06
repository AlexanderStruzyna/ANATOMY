/* ===== symfind.js: Symptom finder. Type or pick symptoms and signs; it ranks the brain places that best explain
   them, with the vessel territory, which side, what fits and what argues against, what else to look for, causes and a
   bedside tip. "Show on brain" lights up the structures (and the artery) on the 3D model and flies the camera there.
   Each place links to the cases that show it. Movable, resizable panel; bottom sheet on phones. Loaded last (defer).
   Teaching tool: localisation is probabilistic and imaging decides. ===== */
(()=>{
if(typeof XE==='undefined'||typeof THREE==='undefined')return;
const e$=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- symptoms: [id, group, label, extra search words] ---------- */
const GROUPS=['Weakness and movement','Sensation','Speech and language','Thinking, memory and behaviour','Vision','Eyes and pupils','Face, hearing and swallowing','Balance and coordination','Consciousness and breathing','Headache, hormones and other'];
const SY=[
 ['fa',0,'Face and arm weaker than the leg','hemiparesis weakness weak arm facial droop stroke one side'],
 ['fal',0,'Face, arm and leg equally weak, nothing else (pure motor)','pure motor hemiparesis hemiplegia lacunar lacune'],
 ['leg',0,'Leg weaker than the arm, face spared','leg weakness foot drop'],
 ['hand',0,'Weak, clumsy hand only','hand knob wrist drop fingers clumsy'],
 ['nfs',0,'Arm and leg weak, face spared','hemiparesis without face'],
 ['cfp',0,'Lower face droop, forehead still wrinkles (central facial palsy)','facial droop smile asymmetric umn'],
 ['bleg',0,'Both legs weak','paraparesis paraplegia legs'],
 ['quad',0,'All four limbs paralysed','quadriplegia tetraplegia'],
 ['barrel',0,'Both shoulders and hips weak, hands and face fine (man in a barrel)','proximal weakness bilateral arms'],
 ['ballism',0,'Wild flinging of one arm or leg (hemiballismus)','flailing throwing involuntary'],
 ['chorea',0,'Dance-like, jerky, fidgety movements (chorea)','huntington involuntary'],
 ['park',0,'Slowness, stiffness, rest tremor (parkinsonism)','bradykinesia rigidity tremor shuffling parkinson'],
 ['apraxia',0,'Cannot do learned movements on command (apraxia)','dressing constructional ideomotor'],
 ['alien',0,'One hand acts on its own (alien hand)','alien limb'],
 ['gait',0,'Magnetic, shuffling gait, feet stuck to the floor','gait apraxia nph walking'],
 ['decort',0,'Decorticate (flexor) posturing','flexion posture arms bent'],
 ['decereb',0,'Decerebrate (extensor) posturing','extension posture'],
 ['jack',0,'Jerking that marches from the hand up the arm (focal motor seizure)','jacksonian march focal seizure twitching'],
 ['hs',1,'Numb face, arm and leg on one side (all types of feeling)','hemisensory numbness tingling paresthesia'],
 ['cs',1,'Feels touch but cannot recognise objects or numbers drawn on the hand','astereognosis graphesthesia cortical sensory two point'],
 ['xs',1,'Face numb on one side, body numb (pain and temperature) on the other','crossed sensory loss alternating'],
 ['tpain',1,'Burning one-sided body pain after a stroke','dejerine roussy thalamic pain allodynia'],
 ['fnumb',1,'Numbness of one side of the face','trigeminal cn v face tingling'],
 ['jpos',1,'Lost position and vibration sense in an arm and leg','proprioception dorsal column medial lemniscus'],
 ['lev',1,'Sensory level on the trunk','spinal cord level band'],
 ['broca',2,'Halting, effortful speech but understands well (Broca, expressive aphasia)','non-fluent expressive aphasia cannot speak words'],
 ['wern',2,'Fluent speech that makes no sense, poor understanding (Wernicke, receptive aphasia)','receptive word salad fluent aphasia confused speech'],
 ['glob',2,'Cannot speak or understand (global aphasia)','global aphasia mute no speech'],
 ['cond',2,'Fluent and understands, but cannot repeat (conduction aphasia)','repetition arcuate'],
 ['tcm',2,'Says little but repeats well (transcortical motor aphasia)','transcortical'],
 ['tcs',2,'Fluent, poor understanding, but repeats well (transcortical sensory aphasia)','transcortical sensory'],
 ['dys',2,'Slurred speech (dysarthria)','slurred speech drunk speech dysarthria'],
 ['scan',2,'Scanning, broken-up speech (ataxic dysarthria)','staccato cerebellar speech'],
 ['alex',2,'Can write but cannot read what they just wrote (alexia without agraphia)','reading alexia cannot read'],
 ['gerst',2,'Cannot name fingers, mixes left and right, cannot calculate or write (Gerstmann)','acalculia agraphia finger agnosia'],
 ['neglect',3,'Ignores one side of the body or room (neglect)','hemineglect inattention extinction'],
 ['anosog',3,'Unaware of, or denies, the weakness (anosognosia)','denial'],
 ['amnesia',3,'Cannot form new memories','anterograde amnesia memory loss forgetful'],
 ['confab',3,'Confused, gives made-up answers (confabulation)','korsakoff wernicke thiamine'],
 ['disinhib',3,'Disinhibited, impulsive, personality change','frontal behaviour judgement inappropriate'],
 ['abulia',3,'Apathetic, slow to respond, little spontaneous action (abulia)','apathy slowed'],
 ['mutism',3,'Awake but silent and motionless (akinetic mutism)','akinetic mutism'],
 ['sleepy',3,'Very sleepy, keeps drifting off (hypersomnolence)','somnolent drowsy lethargic'],
 ['face',3,'Cannot recognise familiar faces (prosopagnosia)','face blindness'],
 ['kb',3,'Puts things in mouth, hypersexual, oddly placid (Kluver-Bucy)','kluver bucy hyperorality'],
 ['aura',3,'Odd smells, deja vu or rising stomach feeling before a seizure','temporal lobe seizure aura olfactory deja vu'],
 ['seiz',3,'Seizures','convulsion fit epilepsy'],
 ['dement',3,'Gradual decline in memory and thinking (dementia)','dementia cognitive decline'],
 ['incont',3,'Urinary incontinence','bladder urgency'],
 ['grasp',3,'Grasp reflex or other frontal release signs','primitive reflexes'],
 ['mono',4,'Sudden loss of vision in one eye (curtain coming down)','amaurosis fugax monocular blind eye'],
 ['bitemp',4,'Lost the outer half of vision in both eyes (bitemporal hemianopia)','tunnel vision peripheral bumping'],
 ['hh',4,'Lost the same half of vision in both eyes (homonymous hemianopia)','field cut hemianopia visual field'],
 ['macsp',4,'Half-field loss with central vision spared (macular sparing)','macular sparing'],
 ['supq',4,'Upper quarter of vision lost on one side ("pie in the sky")','superior quadrantanopia'],
 ['infq',4,'Lower quarter of vision lost on one side ("pie on the floor")','inferior quadrantanopia'],
 ['cblind',4,'Blind in both eyes, pupils still react, may deny it (cortical blindness, Anton)','cortical blindness anton'],
 ['balint',4,'Sees only one object at a time and misreaches (Balint)','simultanagnosia optic ataxia'],
 ['rapd',4,'Pupil dilates when the light swings to it (relative afferent pupillary defect)','marcus gunn rapd'],
 ['gaway',5,'Eyes deviated away from the weak side (looking toward the lesion)','gaze deviation forced gaze conjugate'],
 ['gtoward',5,'Eyes deviated toward the weak side (wrong-way eyes)','wrong way gaze deviation'],
 ['ino',5,'One eye will not cross inward on side gaze, the other eye jerks (INO)','internuclear ophthalmoplegia mlf'],
 ['oneh',5,'Only one eye can move outward, no other side-to-side gaze (one-and-a-half)','one and a half syndrome'],
 ['cn3',5,'Droopy lid, eye down and out, big pupil (third nerve palsy)','oculomotor ptosis dilated pupil cn iii'],
 ['cn4',5,'Vertical double vision, tilts the head away (fourth nerve palsy)','trochlear cn iv'],
 ['cn6',5,'Eye cannot turn outward, double when looking to the side (sixth nerve palsy)','abducens lateral rectus cn vi'],
 ['upg',5,'Cannot look up, pupils react to near but not light (Parinaud)','upgaze palsy sunset eyes dorsal midbrain'],
 ['horner',5,'Small pupil, slight lid droop, less sweating on one side (Horner)','horner miosis ptosis anhidrosis'],
 ['pin',5,'Pinpoint pupils','tiny pupils miosis'],
 ['blown',5,'One fixed, dilated pupil in a drowsy patient','blown pupil uncal herniation'],
 ['nyst',5,'Nystagmus (jerking eyes)','jerky eyes'],
 ['dipl',5,'Double vision','diplopia seeing double'],
 ['downin',5,'Eyes stuck looking down and in toward the nose','peering at the nose thalamic'],
 ['pfp',6,'Whole half of the face weak, forehead too (peripheral facial palsy)','bell palsy cn vii facial nerve lmn'],
 ['vert',6,'Vertigo (room spinning)','dizziness spinning dizzy'],
 ['hear',6,'Sudden hearing loss in one ear','deafness tinnitus'],
 ['swal',6,'Trouble swallowing (dysphagia)','dysphagia choking aspiration'],
 ['hoarse',6,'Hoarse voice','voice change'],
 ['hicc',6,'Persistent hiccups','hiccough'],
 ['tongue',6,'Tongue points to one side when pushed out','hypoglossal cn xii'],
 ['smell',6,'Lost sense of smell','anosmia'],
 ['lata',7,'Clumsy, overshooting arm or leg (limb ataxia)','dysmetria intention tremor finger nose clumsy'],
 ['trunk',7,'Cannot sit or stand without swaying, wide-based gait (truncal ataxia)','unsteady falls balance'],
 ['ahp',7,'Weakness and clumsiness on the same side (ataxic hemiparesis)','ataxic hemiparesis'],
 ['coma',8,'Coma or unresponsive','unconscious low gcs'],
 ['locked',8,'Awake, can only blink or move the eyes up and down (locked-in)','locked in'],
 ['cheyne',8,'Breathing that waxes and wanes with pauses (Cheyne-Stokes)','periodic breathing'],
 ['cnh',8,'Fast, deep breathing (central neurogenic hyperventilation)','hyperventilation'],
 ['apneu',8,'Long pause at full breath in (apneustic breathing)','apneustic'],
 ['ataxb',8,'Chaotic, irregular breathing (ataxic or Biot breathing)','biot'],
 ['cushing',8,'High BP, slow heart rate, irregular breathing (Cushing triad)','cushing reflex bradycardia hypertension'],
 ['thunder',9,'Sudden worst headache of life (thunderclap)','thunderclap headache sah'],
 ['icp',9,'Headache worse lying down or in the morning, vomiting, blurred vision','raised intracranial pressure papilledema icp'],
 ['mening',9,'Fever, stiff neck, light hurts the eyes','meningism photophobia nuchal rigidity'],
 ['di',9,'Huge urine output and thirst, high sodium (diabetes insipidus)','polyuria diabetes insipidus'],
 ['temp',9,'Temperature swings, appetite or sleep-wake changes','hypothalamus fever hypothermia'],
 ['endo',9,'Milky nipple discharge, missed periods, or big hands and jaw','prolactin acromegaly hormone pituitary']];
const SYM={};SY.forEach(s=>SYM[s[0]]={id:s[0],g:s[1],label:s[2],words:(s[2]+' '+s[3]).toLowerCase()});
const LANG=['broca','wern','glob','cond','tcm','tcs','gerst','alex'],NEG=['neglect','anosog'];
const CORT=['broca','wern','glob','cond','tcm','tcs','neglect','anosog','hh','gaway','gerst','cs','alex','supq','infq'];
const CROSS=['xs','pfp','ino','oneh','cn3','tongue','cn6','locked','horner'];

/* ---------- places. side: contra (opposite the body signs), ipsi (same side as the signs), mid (midline or both);
   dom/nondom: dominant (usually left) or non-dominant hemisphere; s: symptom weights (3 classic, 2 common, 1 possible);
   not: findings that argue against; xs: structures (names in the model, side added); xa: arteries ---------- */
const L=[
{id:'mca',n:'Whole MCA territory (M1 or carotid terminus)',side:'contra',terr:'MCA M1 (or the ICA before it)',
 s:{fa:3,hs:2,hh:2,gaway:3,glob:3,neglect:2,anosog:1,cfp:2,dys:1,coma:1,broca:1,wern:1},not:CROSS,
 xs:['frontal lobe','parietal lobe','temporal lobe','insula (insular cortex)','internal capsule','putamen'],xa:['MCA M1 (proximal, before lenticulostriates)','MCA M1 (distal)','internal carotid artery'],
 cases:['lm1','rm1','lt','lica','tand','malig','slow','fast'],
 why:'M1 feeds the lenticulostriate perforators (deep motor pathways) and then the whole lateral cortex, so weakness, numbness, field loss, gaze deviation and either aphasia (dominant side) or neglect (non-dominant side) appear together.',
 causes:'Large vessel occlusion (heart emboli, carotid disease, dissection). A large putaminal hemorrhage can look the same.',
 tip:'Gaze deviation plus aphasia or neglect plus face and arm weakness strongly suggests a large vessel occlusion: CTA straight away for thrombectomy.'},
{id:'mot',n:'Motor cortex, face and arm area (lateral precentral gyrus)',side:'contra',terr:'MCA superior division (precentral and central branches)',
 s:{fa:3,hand:3,cfp:2,jack:3,seiz:1,dys:1},not:CROSS,xs:['precentral gyrus'],
 xa:['MCA M2 superior division','MCA precentral branch (superior division)','MCA central branch (superior division)'],cases:['lmcent','lm2s','menin','minor'],
 why:'On the motor homunculus the face lies lowest, then the hand and arm, over the lateral surface fed by the MCA. The leg and foot hang over the top onto the medial surface (ACA), so they are spared.',
 causes:'MCA branch emboli, meningioma, glioma, contusion. Irritation instead of damage gives focal motor seizures that can march up the arm (Jacksonian).',
 tip:'Pronator drift and finger tapping are the most sensitive bedside tests. A "hand knob" infarct can mimic a radial or ulnar nerve palsy.'},
{id:'leg',n:'Leg area of the motor and sensory strip (paracentral lobule, medial surface)',side:'contra',terr:'ACA (A2, pericallosal and callosomarginal)',
 s:{leg:3,incont:2,abulia:1,grasp:1,bleg:1},not:CROSS,xs:['paracentral lobule','superior frontal gyrus'],
 xa:['ACA A2','pericallosal artery (ACA)','callosomarginal artery (ACA)'],cases:['laca','raca','baca'],
 why:'The leg and foot are mapped on the medial surface between the hemispheres, which the ACA supplies. The medial frontal micturition centre sits just in front.',
 causes:'ACA stroke, parasagittal meningioma (can weaken both legs), superior sagittal sinus thrombosis, falcine tumour.',
 tip:'Leg weaker than the arm with the face spared is the ACA pattern. Both legs weak without a sensory level: think of both ACAs or a parasagittal mass before blaming the spine.'},
{id:'sma',n:'Medial frontal lobe: supplementary motor area and cingulate',side:'contra',terr:'ACA (callosomarginal and pericallosal)',
 s:{tcm:3,abulia:3,mutism:3,grasp:2,alien:2,incont:2,leg:2},xs:['medial frontal gyrus (supplementary motor area)','cingulate gyrus'],
 xa:['ACA A2','callosomarginal artery (ACA)','pericallosal artery (ACA)'],cases:['laca','baca'],
 why:'The supplementary motor area starts movement and speech, and the anterior cingulate drives motivation. Damage gives a quiet, slow patient (abulia); both sides gone gives akinetic mutism.',
 causes:'ACA stroke (both sides if one A2 feeds both), ACom aneurysm rupture or vasospasm, butterfly glioma, frontal contusion.',
 tip:'On the dominant side, saying little but repeating well is transcortical motor aphasia.'},
{id:'broca',n:'Broca area (dominant inferior frontal gyrus)',side:'contra',dom:1,terr:'MCA superior division (prefrontal and orbitofrontal branches)',
 s:{broca:3,fa:2,cfp:2,apraxia:1,dys:1},not:['wern','xs','ino','pfp','lata'],xs:['inferior frontal gyrus, pars opercularis','inferior frontal gyrus, pars triangularis'],
 xa:['MCA M2 superior division','MCA prefrontal (candelabra) branch (superior division)','MCA orbitofrontal branch (superior division)'],cases:['broca','lm2s'],
 why:'Broca area (pars opercularis and triangularis) plans the movements of speech. It sits next to the face and arm motor cortex, so face and arm weakness usually come with it.',
 causes:'MCA superior division stroke, tumour, contusion; a focal seizure here causes speech arrest.',
 tip:'Patients know their speech is wrong and get frustrated. Simple commands are understood; writing is as affected as speech.'},
{id:'fef',n:'Frontal eye field (middle frontal gyrus)',side:'contra',terr:'MCA superior division',
 s:{gaway:3,fa:2,neglect:1,seiz:1},not:['gtoward','ino','oneh'],xs:['middle frontal gyrus'],
 xa:['MCA M2 superior division','MCA prefrontal (candelabra) branch (superior division)'],cases:['lm1','rm1','ich'],
 why:'Each frontal eye field drives both eyes to the opposite side. When one is knocked out, the healthy one pushes the eyes toward the lesion, away from the weak limbs. A seizure focus does the reverse.',
 causes:'MCA stroke, putaminal or frontal hemorrhage, tumour, seizures.',
 tip:'Cortical gaze deviation can be overcome with the doll\'s-eye manoeuvre; a pontine gaze palsy cannot.'},
{id:'orb',n:'Orbitofrontal and prefrontal cortex',side:'mid',terr:'ACA (orbitofrontal, frontopolar) and MCA orbitofrontal branch',
 s:{disinhib:3,abulia:2,smell:2,grasp:1,incont:1,dement:1},xs:['orbital gyri','gyrus rectus','superior frontal gyrus'],
 xa:['medial orbitofrontal artery (ACA)','frontopolar artery (ACA)','MCA orbitofrontal branch (superior division)'],cases:['tcont','ftd','sah','gbm'],
 why:'The orbitofrontal cortex holds back impulses and links emotion with decisions; the dorsolateral prefrontal cortex plans. Damage changes personality far more than strength.',
 causes:'Contusions (the frontal poles strike the skull base in falls), frontotemporal dementia, ACom aneurysm rupture, olfactory groove meningioma (with lost smell), glioma.',
 tip:'Strength and routine tests can be normal: ask the family about behaviour, and test smell (the olfactory tracts lie under the gyrus rectus).'},
{id:'wern',n:'Wernicke area (dominant posterior superior temporal gyrus)',side:'contra',dom:1,terr:'MCA inferior division (posterior temporal branch)',
 s:{wern:3,supq:2,hh:1,tcs:1},not:['fa','fal','broca','xs','lata'],xs:['superior temporal gyrus','middle temporal gyrus'],
 xa:['MCA M2 inferior division','MCA posterior temporal branch (inferior division)','MCA middle temporal branch (inferior division)'],cases:['lm2i','pfo','amca'],
 why:'Wernicke area links heard words to meaning. Speech flows but is full of wrong and made-up words, often without the patient realising. The motor strip is spared, so there is usually no weakness.',
 causes:'Embolic MCA inferior division stroke (often mistaken for confusion or psychosis), temporal hematoma, tumour, HSV encephalitis.',
 tip:'A new "confused" patient with fluent nonsense speech and no weakness: test language and the upper visual field before calling it delirium.'},
{id:'cond',n:'Supramarginal gyrus and arcuate fasciculus (dominant)',side:'contra',dom:1,terr:'MCA parietal branches',
 s:{cond:3,apraxia:2,cs:1,infq:1},xs:['supramarginal gyrus'],xa:['MCA posterior parietal branch (inferior division)','MCA anterior parietal branch (superior division)'],cases:['lm2i'],
 why:'The arcuate fasciculus runs under the supramarginal gyrus, carrying words from Wernicke to Broca area. Cut it and the patient understands and speaks fluently but cannot repeat.',
 causes:'MCA branch stroke, tumour.',tip:'Ask them to repeat "no ifs, ands or buts".'},
{id:'ang',n:'Angular gyrus (dominant): Gerstmann syndrome',side:'contra',dom:1,terr:'MCA angular branch, at the border with the PCA',
 s:{gerst:3,tcs:2,infq:1,apraxia:1},xs:['angular gyrus'],xa:['MCA angular branch (inferior division)'],cases:['gerst'],
 why:'The dominant angular gyrus joins vision, language and numbers. Damage gives finger agnosia, left-right confusion, acalculia and agraphia (Gerstmann), often with loss of reading AND writing.',
 causes:'MCA angular branch stroke, watershed infarct, tumour.',tip:'Ask them to name fingers, touch their left ear with their right hand, subtract 7s and write a sentence.'},
{id:'npar',n:'Non-dominant parietal lobe',side:'contra',dom:-1,terr:'MCA (anterior parietal, posterior parietal and angular branches)',
 s:{neglect:3,anosog:3,cs:2,infq:2,apraxia:2,hs:1,fa:1,gaway:1},not:CROSS,xs:['superior parietal lobule','supramarginal gyrus','angular gyrus','postcentral gyrus'],
 xa:['MCA anterior parietal branch (superior division)','MCA posterior parietal branch (inferior division)','MCA angular branch (inferior division)'],cases:['rpar','rm2s'],
 why:'The right parietal lobe attends to both sides of space, the left only to the right side. Right parietal damage leaves the left side of the world unattended (neglect), often with denial (anosognosia) and trouble dressing or copying shapes.',
 causes:'MCA stroke, hemorrhage, tumour.',tip:'Line bisection, clock drawing and double touch (extinction). Neglect drives falls and counts on NIHSS item 11.'},
{id:'sens',n:'Primary sensory cortex (postcentral gyrus)',side:'contra',terr:'MCA superior division and anterior parietal branch (face, arm); ACA (leg)',
 s:{cs:3,jpos:2,hs:1,fnumb:1,seiz:1},not:CROSS,xs:['postcentral gyrus'],xa:['MCA anterior parietal branch (superior division)','MCA central branch (superior division)'],cases:['lmcent','minor'],
 why:'Raw feeling (pain, touch) reaches the thalamus; the cortex turns it into shape, texture, position and location. Cortical damage blurs fine sensation more than raw feeling.',
 causes:'MCA branch stroke, tumour, sensory seizures (spreading tingling).',tip:'Test stereognosis (a coin or key in the hand), graphesthesia (a number drawn on the palm) and two-point discrimination.'},
{id:'mlt',n:'Temporal lobe and Meyer loop',side:'contra',terr:'MCA inferior division; anterior choroidal artery',
 s:{supq:3,aura:2,seiz:2,wern:1,amnesia:1},xs:['optic radiation, lower fibres (Meyer loop)','temporal lobe','temporal pole'],
 xa:['MCA M2 inferior division','MCA anterior temporal branch (inferior division)','anterior choroidal artery'],cases:['lgg','tich','ehsv','amca'],
 why:'The lower optic radiation fibres (Meyer loop) carry the upper visual field and swing forward around the temporal horn, so temporal lesions cut the opposite upper quarter.',
 causes:'Temporal tumour or hematoma, epilepsy surgery, HSV encephalitis, MCA inferior division stroke.',tip:'An upper quadrant field cut with new seizures in an adult: image for a temporal mass.'},
{id:'hip',n:'Medial temporal lobe: hippocampus and amygdala',side:'mid',terr:'PCA (P2, inferior temporal branches) and anterior choroidal artery',
 s:{amnesia:3,aura:3,kb:3,seiz:2,dement:2,confab:1},xs:['hippocampus','amygdala','parahippocampal gyrus','uncus'],
 xa:['PCA P2 (ambient segment)','PCA inferior temporal branches','anterior choroidal artery'],cases:['ehsv','ad','lgg','lpca'],
 why:'The hippocampus files new memories (hippocampus, fornix, mammillary bodies, thalamus: the Papez circuit). Lasting amnesia needs both sides or the dominant side. The amygdala tags emotion; losing both gives Kluver-Bucy syndrome.',
 causes:'HSV encephalitis, Alzheimer disease (it starts here), mesial temporal sclerosis, PCA stroke, hypoxia after cardiac arrest, transient global amnesia, autoimmune limbic encephalitis.',
 tip:'Fever, confusion and temporal lobe seizures: start IV acyclovir before the MRI.'},
{id:'occ',n:'Primary visual cortex (occipital lobe, calcarine)',side:'contra',terr:'PCA (P2, calcarine artery); MCA helps at the occipital pole',
 s:{hh:3,macsp:3,cblind:2,balint:1},not:['fa','fal','broca','wern','glob','xs'],xs:['primary visual cortex (calcarine)','cuneus','lingual gyrus','occipital pole'],
 xa:['PCA P2 (ambient segment)','calcarine artery (PCA)'],cases:['lpca','lcalc','rpca','anton','epres','emb'],
 why:'Each visual cortex sees the opposite half of the world from both eyes. The macula is mapped at the pole, which often has both PCA and MCA supply, so central vision may be spared.',
 causes:'PCA embolic stroke, PRES (both occipital lobes), posterior watershed infarct after arrest, tumour, trauma.',
 tip:'Patients often do not notice the field cut, so test each quadrant. Blindness with normal pupils means both occipital lobes (think top of the basilar).'},
{id:'alexl',n:'Left occipital lobe and splenium (alexia without agraphia)',side:'fixL',terr:'Left PCA',
 s:{alex:3,hh:2,macsp:1},xs:['primary visual cortex (calcarine)','lingual gyrus','corpus callosum'],xa:['PCA P2 (ambient segment)','calcarine artery (PCA)'],cases:['lpca','lcalc'],
 why:'The left visual cortex is lost (right hemianopia) and the splenium, which carries words seen by the right occipital lobe across to the left language areas, is cut. The patient writes but cannot read it back.',
 causes:'Left PCA stroke, tumour.',tip:'Speech and writing are normal; this is the classic left PCA syndrome.'},
{id:'fus',n:'Fusiform and inferior temporal-occipital cortex',side:'mid',terr:'PCA inferior temporal branches',
 s:{face:3,supq:2,hh:1},xs:['fusiform gyrus','lingual gyrus','inferior temporal gyrus'],xa:['PCA inferior temporal branches','PCA P2 (ambient segment)'],cases:['rpca','anton'],
 why:'The face area and colour area lie on the underside of the occipital and temporal lobes. Damage, usually on the right or both sides, causes trouble recognising faces (prosopagnosia) or colour (achromatopsia).',
 causes:'PCA stroke, tumour, neurodegeneration.',tip:'Patients recognise people by voice or walk but not by face.'},
{id:'po',n:'Parieto-occipital cortex on both sides (Balint syndrome)',side:'mid',terr:'Posterior watershed (border of MCA and PCA)',
 s:{balint:3,barrel:1,hh:1,tcs:1},xs:['superior parietal lobule','precuneus','lateral occipital gyri','angular gyrus'],xa:['parieto-occipital artery (PCA)','MCA angular branch (inferior division)'],cases:['ws','ad'],
 why:'The dorsal "where" pathway links vision with reaching and eye movements. Losing it on both sides gives simultanagnosia, misreaching (optic ataxia) and difficulty directing gaze.',
 causes:'Watershed infarcts after cardiac arrest or severe hypotension, posterior cortical atrophy (an Alzheimer variant), PRES.',tip:'Ask them to describe a busy picture: they report single items, never the whole scene.'},
{id:'ws',n:'Anterior watershed (border zone between ACA and MCA)',side:'mid',terr:'End of both the ACA and the MCA territories',
 s:{barrel:3,tcm:2,tcs:2,abulia:1,coma:1,leg:1},xs:['superior frontal gyrus','middle frontal gyrus','superior parietal lobule'],xa:['ACA convexity branch','MCA prefrontal (candelabra) branch (superior division)'],cases:['ws','lics'],
 why:'The far ends of the ACA and MCA territories meet high on the convexity, over the shoulder and hip motor areas. A drop in blood pressure starves these border zones first.',
 causes:'Cardiac arrest, shock, carotid stenosis with a BP drop, overly fast BP lowering.',tip:'Proximal weakness of both arms with normal face and hands after an arrest: watershed infarct, or a cervical cord lesion, so check the neck too.'},
{id:'cap',n:'Posterior limb of the internal capsule (lacune)',side:'contra',terr:'Lenticulostriate arteries (MCA) and anterior choroidal perforators',
 s:{fal:3,ahp:2,dys:2,hand:1,cfp:1,nfs:1},not:CORT.concat(CROSS),xs:['posterior limb of internal capsule','internal capsule'],
 xa:['lenticulostriate artery','anterior choroidal perforators (posterior limb of the internal capsule)'],cases:['lac','capw','cadasil','acha'],
 why:'All the motor fibres for face, arm and leg are packed tightly here, so a tiny infarct weakens the whole half of the body equally, with no aphasia, neglect or field cut.',
 causes:'Small vessel disease from long-standing high BP or diabetes (lipohyalinosis), CADASIL, small putaminal hemorrhage.',
 tip:'Lacunar syndromes have no cortical signs. Stuttering, fluctuating weakness (capsular warning syndrome) needs urgent treatment.'},
{id:'acha',n:'Anterior choroidal artery territory',side:'contra',terr:'Anterior choroidal artery (from the ICA)',
 s:{hh:3,fal:2,hs:2,fa:1},not:['broca','wern','glob','neglect','xs'],xs:['posterior limb of internal capsule','optic tract','lateral geniculate nucleus','hippocampus'],
 xa:['anterior choroidal artery','anterior choroidal perforators (posterior limb of the internal capsule)'],cases:['acha'],
 why:'One small artery feeds the posterior limb of the internal capsule, the optic tract, the lateral geniculate and the medial temporal lobe: weakness, numbness and a field cut without cortical signs.',
 causes:'Embolism or small vessel disease; a risk in ICA aneurysm surgery.',tip:'Triad: hemiplegia, hemisensory loss, homonymous hemianopia, with no aphasia or neglect.'},
{id:'put',n:'Putamen and basal ganglia (the commonest hypertensive bleed site)',side:'contra',terr:'Lenticulostriate arteries (MCA)',
 s:{fa:2,fal:2,hs:2,gaway:2,glob:1,neglect:1,coma:1,icp:1,dys:1},not:CROSS,xs:['putamen','globus pallidus','internal capsule'],xa:['lenticulostriate artery'],cases:['ich','ichap','ichdb'],
 why:'Blood from a putaminal bleed spreads into the internal capsule next door. Big bleeds add gaze deviation, aphasia or neglect, and drowsiness from mass effect.',
 causes:'Hypertensive hemorrhage, anticoagulants, lacunar infarct; carbon monoxide and methanol damage the globus pallidus and putamen.',
 tip:'Sudden weakness with headache, vomiting and falling GCS suggests a bleed rather than a clot: CT first.'},
{id:'thal',n:'Thalamus (sensory relay, VPL and VPM)',side:'contra',terr:'Thalamogeniculate (PCA), thalamoperforating, tuberothalamic (PCom) and posterior choroidal arteries',
 s:{hs:3,tpain:3,ahp:2,downin:2,sleepy:1,amnesia:1,hh:1},not:['broca','glob','xs','pfp'],xs:['thalamus','lateral geniculate nucleus'],
 xa:['thalamogeniculate artery','thalamoperforating artery','tuberothalamic (polar) artery (from the PCom)','medial posterior choroidal artery (PCA)'],cases:['thl','ichw','ichl','perch'],
 why:'Every sense except smell relays here on its way to the cortex (VPL for the body, VPM for the face). A small infarct gives pure numbness of face, arm and leg; months later the area can become painfully hypersensitive (Dejerine-Roussy).',
 causes:'Lacunar infarct, hypertensive hemorrhage (often bursts into the third ventricle with hydrocephalus), deep venous thrombosis, Wernicke encephalopathy (medial thalami).',
 tip:'A thalamic bleed can push the eyes down and in ("peering at the nose") and block CSF: watch for hydrocephalus and the need for an EVD.'},
{id:'perch',n:'Both medial thalami and upper midbrain (artery of Percheron, top of the basilar)',side:'mid',terr:'Artery of Percheron or basilar tip perforators',
 s:{sleepy:3,amnesia:2,upg:2,coma:2,confab:1,cn3:1},xs:['thalamus','midbrain'],xa:['thalamoperforating artery','basilar tip perforators to midbrain','basilar artery (upper) and tip'],cases:['perch','btip','icvt','abt'],
 why:'The paramedian thalami hold part of the arousal system and memory circuits. A single artery of Percheron (one P1 feeding both sides) or a top-of-basilar clot infarcts both: sudden deep sleepiness, memory loss and vertical gaze palsy.',
 causes:'Embolism to the basilar tip, deep cerebral venous thrombosis.',tip:'A drowsy patient with vertical gaze palsy and a normal CT: think top of the basilar or Percheron; DWI MRI shows it.'},
{id:'caud',n:'Caudate nucleus',side:'contra',terr:'Recurrent artery of Heubner and medial lenticulostriates (ACA); lateral lenticulostriates (MCA)',
 s:{chorea:3,abulia:2,disinhib:1,dement:1,icp:1,fa:1},xs:['caudate nucleus','lateral ventricle'],xa:['recurrent artery of Heubner','medial lenticulostriate arteries (A1)'],cases:['ichcd','hd'],
 why:'The caudate head bulges into the lateral ventricle and runs loops with the frontal lobe for motivation and movement control. Its loss in Huntington disease releases chorea; caudate bleeds burst into the ventricle.',
 causes:'Huntington disease, caudate hemorrhage, Heubner artery stroke.',tip:'A caudate bleed often presents like SAH (headache, vomiting, stiff neck) because the blood is in the ventricles.'},
{id:'stn',n:'Subthalamic nucleus (just below the thalamus)',side:'contra',terr:'Thalamoperforating branches (PCA, PCom)',
 s:{ballism:3,chorea:1},xs:['subthalamic nucleus','thalamus'],xa:['thalamoperforating artery'],cases:[],
 why:'The subthalamic nucleus brakes movement through the basal ganglia loop. A small infarct or bleed here releases wild flinging of the opposite limbs.',
 causes:'Lacunar stroke, non-ketotic hyperglycemia (striatum), toxoplasmosis in HIV.',tip:'Check the glucose: severe hyperglycemia can cause hemichorea-hemiballism.'},
{id:'sn',n:'Substantia nigra and the basal ganglia circuit',side:'mid',terr:'Not usually vascular',
 s:{park:3,dement:1},xs:['substantia nigra','putamen','globus pallidus','caudate nucleus'],xa:[],cases:['pd','dlb'],
 why:'Dopamine neurons in the substantia nigra (in the midbrain, just behind the cerebral peduncles) drive the putamen. Losing them gives slowness, stiffness and rest tremor that usually starts on one side.',
 causes:'Parkinson disease, Lewy body dementia, dopamine-blocking drugs (haloperidol, metoclopramide), MSA, PSP, Wilson disease, carbon monoxide.',
 tip:'Drug-induced parkinsonism is symmetric and usually lacks rest tremor: check the medication list first.'},
{id:'weber',n:'Front of the midbrain (Weber syndrome)',side:'contra',terr:'PCA P1 and basilar tip perforators',
 s:{cn3:3,fa:2,fal:2,nfs:1,dipl:2},not:['broca','wern','glob','neglect','hh'],xs:['cerebral peduncle','substantia nigra','oculomotor nerve (CN III)'],xa:['PCA P1','basilar tip perforators to midbrain'],cases:['weber'],
 why:'Third nerve fibres leave through the cerebral peduncle, which carries the motor tract. One lesion gives a third nerve palsy on its own side and weakness of the opposite body.',
 causes:'Midbrain infarct (P1 or basilar perforators), hemorrhage, tumour, uncal herniation pressing on the peduncle.',
 tip:'Crossed signs (cranial nerve on one side, body on the other) mean brainstem: the cranial nerve tells you the level and the lesion side.'},
{id:'dmb',n:'Back of the midbrain (Parinaud syndrome)',side:'mid',terr:'Posterior choroidal arteries and basilar tip perforators',
 s:{upg:3,icp:2,nyst:1,dipl:1,cn4:1},xs:['superior colliculus','posterior commissure','pineal gland','cerebral aqueduct','periaqueductal grey'],xa:['medial posterior choroidal artery (PCA)','basilar tip perforators to midbrain'],cases:['ehyd','pft'],
 why:'The vertical gaze centres sit by the superior colliculi. Pressure from above (pineal tumour, hydrocephalus) stops upgaze and gives lid retraction, convergence-retraction nystagmus and light-near dissociation.',
 causes:'Pineal region tumour, obstructive hydrocephalus (shunt failure gives "sunset eyes"), thalamic or midbrain stroke or bleed, MS.',
 tip:'In a patient with a shunt, new upgaze palsy means shunt failure until proven otherwise.'},
{id:'cn3',n:'Third nerve outside the brainstem: PCom aneurysm or uncal herniation',side:'ipsi',terr:'Posterior communicating artery (aneurysm site)',
 s:{cn3:3,blown:3,dipl:2,thunder:2,coma:1,icp:1},xs:['oculomotor nerve (CN III)','uncus','tentorial notch (incisura)'],xa:['posterior communicating artery'],cases:['sahp','arpc','unrp','edh','tich','lsdh'],
 why:'The third nerve runs between the PCA and SCA beside the PCom, then along the tentorial edge. Pupil fibres ride on the outside, so compression (aneurysm, herniating uncus) dilates the pupil first; diabetic nerve infarcts usually spare it.',
 causes:'PCom aneurysm, uncal herniation from any mass (epidural, subdural, temporal bleed), diabetic microvascular palsy (pupil spared), cavernous sinus disease.',
 tip:'Painful third nerve palsy with a big pupil is a PCom aneurysm until proven otherwise (CTA now). A blown pupil in a drowsy patient is uncal herniation: hyperosmolar therapy and neurosurgery.'},
{id:'vpons',n:'Base of the pons (ventral pons)',side:'contra',terr:'Basilar artery and its paramedian pontine perforators',
 s:{locked:3,quad:3,fal:2,ahp:2,dys:2,coma:1,pin:1},not:CORT,xs:['pons'],xa:['pontine perforators','basilar artery (lower, mid-pons)'],cases:['locked','ba','bas12','bas'],
 why:'The motor tracts run through the base of the pons. Both sides lost gives locked-in syndrome: awake and aware, with only blinking and vertical eye movement left (those centres are in the midbrain). One paramedian perforator gives a pure motor or ataxic hemiparesis.',
 causes:'Basilar artery occlusion or stenosis, pontine hemorrhage, osmotic demyelination.',
 tip:'Always check whether a "comatose" patient can look up or blink on command. Basilar occlusion can get thrombectomy up to 24 hours.'},
{id:'tpons',n:'Pontine tegmentum (back of the pons)',side:'contra',terr:'Basilar perforators and circumferential branches',
 s:{ino:3,oneh:3,gtoward:3,pin:3,cn6:2,pfp:2,apneu:2,coma:2,nyst:1,vert:1},not:CORT,xs:['pons','abducens nerve (CN VI)','facial nerve (CN VII)','fourth ventricle'],
 xa:['pontine perforators','basilar artery (lower, mid-pons)'],cases:['ichpo','ms','eods'],
 why:'The floor of the fourth ventricle holds the abducens nucleus and the horizontal gaze centre (PPRF), the MLF linking the two eyes, and the facial nerve looping over the abducens nucleus. Damage gives gaze palsy toward the lesion, INO, one-and-a-half syndrome and a full facial palsy.',
 causes:'Pontine hemorrhage (pinpoint pupils, coma, high fever), MS (both-sided INO in a young adult), basilar branch stroke, osmotic demyelination.',
 tip:'Eyes deviated toward the weak side that will not move with doll\'s eyes point to the pons, not the cortex.'},
{id:'lpons',n:'Lateral pons (AICA syndrome)',side:'ipsi',terr:'AICA and the labyrinthine artery',
 s:{vert:3,hear:3,pfp:2,fnumb:2,xs:2,lata:2,nyst:2,horner:1},not:['broca','wern','glob','neglect','hh'],
 xs:['pons','middle cerebellar peduncle','facial nerve (CN VII)','vestibulocochlear nerve (CN VIII)','trigeminal nerve (CN V)','flocculus','cerebellopontine angle cistern'],xa:['anterior inferior cerebellar artery','labyrinthine (internal auditory) artery'],cases:['aica','vsch'],
 why:'AICA feeds the lateral pons, the middle cerebellar peduncle and, through the labyrinthine artery, the inner ear. Sudden one-sided deafness with vertigo and facial weakness points here rather than to simple inner ear disease.',
 causes:'AICA stroke; vestibular schwannoma gives the same signs slowly (hearing loss and tinnitus first).',tip:'Vertigo with new hearing loss can be a stroke: HINTS exam and MRI.'},
{id:'lmed',n:'Lateral medulla (Wallenberg syndrome)',side:'ipsi',terr:'Vertebral artery (most often) or PICA',
 s:{xs:3,vert:3,swal:3,hoarse:3,horner:3,nyst:2,hicc:2,lata:2,fnumb:2},not:['fa','fal','nfs','broca','wern','glob','neglect','hh'],
 xs:['medulla oblongata','inferior cerebellar peduncle (restiform body)','glossopharyngeal nerve (CN IX)','vagus nerve (CN X)'],xa:['posterior inferior cerebellar artery','lateral medullary branches','vertebral artery V4 (intradural, before PICA)'],cases:['wall','vadis'],
 why:'The lateral medulla holds the spinal trigeminal nucleus (face pain, same side), the spinothalamic tract (body pain, opposite side), nucleus ambiguus (swallowing, voice), the vestibular nuclei, the sympathetic pathway (Horner) and the inferior cerebellar peduncle. The motor tract is medial, so there is no weakness.',
 causes:'Vertebral artery occlusion or dissection (neck pain, often after neck movement), PICA occlusion.',tip:'Do a swallow screen: aspiration is the main early danger. Look for Horner and crossed numbness in anyone with acute vertigo.'},
{id:'mmed',n:'Medial medulla (Dejerine syndrome)',side:'contra',terr:'Anterior spinal artery and vertebral branches',
 s:{tongue:3,nfs:3,jpos:3},not:['cfp','broca','wern','hh','neglect'],xs:['medullary pyramid','medulla oblongata','hypoglossal nerve (CN XII)'],xa:['anterior spinal artery','root of the anterior spinal artery (from V4)','vertebral artery V4 (after PICA)'],cases:[],
 why:'The pyramid (motor tract, above where it crosses), the medial lemniscus (position and vibration) and the hypoglossal nerve sit side by side near the midline. Damage weakens the opposite arm and leg with the face spared, takes away their position sense, and the tongue points toward the lesion.',
 causes:'Vertebral or anterior spinal artery stroke.',tip:'Tongue toward the lesion, limbs weak on the other side.'},
{id:'cblh',n:'Cerebellar hemisphere',side:'ipsi',terr:'SCA (upper part), AICA (front of the lower part), PICA (lower back part)',
 s:{lata:3,nyst:2,scan:2,vert:2,trunk:1,icp:1,dys:1},not:['fa','fal','hs','broca','wern','glob','neglect','hh'],xs:['cerebellar hemisphere','dentate nucleus'],
 xa:['superior cerebellar artery','posterior inferior cerebellar artery','anterior inferior cerebellar artery'],cases:['rsca','lsca','rpica','ichc','cblh'],
 why:'Each cerebellar hemisphere coordinates the limbs on the SAME side (its pathways cross twice). Damage gives overshooting, intention tremor and clumsy rapid alternating movements.',
 causes:'Cerebellar stroke or hemorrhage (can swell and squeeze the brainstem and fourth ventricle), metastasis, alcohol, phenytoin or lithium toxicity, MS.',
 tip:'Cerebellar infarcts can swell 2 to 4 days later: watch for drowsiness and hydrocephalus; suboccipital decompression saves lives.'},
{id:'verm',n:'Vermis and flocculonodular lobe (midline cerebellum)',side:'mid',terr:'PICA and SCA (medial branches)',
 s:{trunk:3,nyst:2,vert:2,scan:1,icp:1},xs:['vermis','flocculus','fourth ventricle'],xa:['posterior inferior cerebellar artery','superior cerebellar artery'],cases:['pft','ichc'],
 why:'The midline cerebellum balances the trunk and works with the vestibular system. Damage gives a wide-based, staggering gait while the limbs test normally in bed.',
 causes:'Alcohol (anterior vermis), medulloblastoma in children, PICA stroke, Wernicke encephalopathy.',tip:'Always test sitting balance and gait: a vermis stroke can look normal lying down.'},
{id:'chiasm',n:'Optic chiasm and pituitary region',side:'mid',terr:'Superior hypophyseal arteries; ICA and ACom aneurysms lie close by',
 s:{bitemp:3,endo:3,di:1,icp:1,thunder:1,mono:1},xs:['optic nerves and chiasm','pituitary gland','pituitary stalk'],xa:['superior hypophyseal artery','anterior communicating artery','ICA ophthalmic segment (C6)'],cases:['pit','para'],
 why:'Fibres from the inner (nasal) half of each retina, which see the outer fields, cross in the chiasm. A mass pushing up from the pituitary hits them first: bitemporal hemianopia.',
 causes:'Pituitary macroadenoma, craniopharyngioma, suprasellar meningioma, ICA or ACom aneurysm, pituitary apoplexy (sudden headache, vision loss, low cortisol).',
 tip:'Pituitary apoplexy needs IV hydrocortisone urgently; check sodium and visual fields.'},
{id:'onerve',n:'Optic nerve and retina (ophthalmic artery)',side:'ipsi',terr:'Ophthalmic artery (first ICA branch) and central retinal artery',
 s:{mono:3,rapd:3,horner:1},xs:['optic nerve (orbital part)','optic nerves and chiasm'],xa:['ophthalmic artery','internal carotid artery','ICA cervical segment (C1)'],cases:['oph','rcad','para'],
 why:'Everything in front of the chiasm affects one eye only. Transient monocular blindness (amaurosis fugax) is a TIA of the retina, usually from carotid emboli.',
 causes:'Carotid stenosis or dissection (with Horner), giant cell arteritis (over 50, jaw pain: steroids now), optic neuritis in MS (pain on eye movement), central retinal artery occlusion.',
 tip:'Treat retinal artery occlusion as a stroke; check ESR and CRP in older patients.'},
{id:'otract',n:'Optic tract and lateral geniculate nucleus',side:'contra',terr:'Anterior choroidal and lateral posterior choroidal arteries',
 s:{hh:3,rapd:1},xs:['optic tract','lateral geniculate nucleus'],xa:['anterior choroidal artery','lateral posterior choroidal artery (PCA)'],cases:['acha'],
 why:'Behind the chiasm each tract carries the opposite half of the visual world from both eyes. Tract lesions give a hemianopia whose two halves do not match exactly (incongruous).',
 causes:'Anterior choroidal stroke, tumour, demyelination, trauma.',tip:'Mismatched fields point forward (tract); perfectly matched fields point back (occipital cortex).'},
{id:'oradp',n:'Optic radiation, parietal (upper) fibres',side:'contra',terr:'MCA parietal branches',
 s:{infq:3,hh:1,neglect:1,cs:1},xs:['optic radiation, upper fibres (parietal)','superior parietal lobule'],xa:['MCA posterior parietal branch (inferior division)','MCA angular branch (inferior division)'],cases:['rpar','gerst'],
 why:'The upper optic radiation fibres carry the lower visual field through the parietal lobe, so parietal lesions cut the opposite lower quarter.',
 causes:'MCA parietal stroke, tumour, hemorrhage.',tip:'With parietal signs (neglect, Gerstmann), always check the lower field.'},
{id:'hypo',n:'Hypothalamus and pituitary stalk',side:'mid',terr:'Superior hypophyseal and small perforators from the circle of Willis',
 s:{di:3,temp:3,endo:2,sleepy:1,horner:1},xs:['hypothalamus','pituitary stalk','mammillary body'],xa:['superior hypophyseal artery','tuberothalamic (polar) artery (from the PCom)'],cases:['pit','ebd'],
 why:'The hypothalamus runs temperature, thirst (ADH made here travels down the stalk), appetite, sleep and the pituitary. Stalk damage stops ADH (diabetes insipidus) and lets prolactin rise.',
 causes:'Craniopharyngioma, pituitary surgery, head injury (stalk shear), brain death, sarcoidosis.',
 tip:'Sudden large urine output with rising sodium after head injury, pituitary surgery or brain death is DI: measure urine output and specific gravity, give desmopressin.'},
{id:'mam',n:'Mammillary bodies and Papez circuit (Wernicke-Korsakoff)',side:'mid',terr:'Not vascular: thiamine deficiency',
 s:{confab:3,amnesia:3,nyst:2,trunk:2,cn6:1,dipl:1},xs:['mammillary body','fornix','thalamus'],xa:[],cases:[],
 why:'The mammillary bodies, medial thalami, periaqueductal grey and vermis are vulnerable to thiamine lack. Wernicke encephalopathy is confusion, eye movement problems and ataxia; untreated it becomes Korsakoff amnesia with confabulation.',
 causes:'Alcohol use disorder, severe vomiting, bariatric surgery, malnutrition, refeeding.',tip:'Give IV thiamine before glucose to anyone at risk.'},
{id:'cc',n:'Corpus callosum',side:'mid',terr:'Pericallosal artery (ACA); splenium from the PCA',
 s:{alien:3,apraxia:2,alex:2,mutism:1},xs:['corpus callosum'],xa:['pericallosal artery (ACA)'],cases:['tdai','ms','gbm','baca'],
 why:'The callosum connects the two hemispheres. Cut it and the language side cannot steer the left hand: left-hand apraxia and alien hand; a splenium lesion adds alexia without agraphia.',
 causes:'Diffuse axonal injury (splenium), MS, butterfly glioblastoma, ACA stroke, Marchiafava-Bignami disease (alcohol).',tip:'Ask the patient to name an object held in the left hand with eyes closed.'},
{id:'ras',n:'Arousal system: upper brainstem or both hemispheres',side:'mid',terr:'Basilar tip and its perforators (or diffuse)',
 s:{coma:3,cheyne:2,cnh:2,decort:2,decereb:2,sleepy:2,ataxb:1,pin:1},xs:['midbrain','pons','thalamus'],xa:['basilar artery (upper) and tip','basilar tip perforators to midbrain'],cases:['ba','perch','ebd','tdai','ichpo','edema'],
 why:'Being awake needs the reticular activating system (upper pons, midbrain, thalamus) plus at least one working hemisphere. Coma means both hemispheres, the arousal system, or a toxic or metabolic cause.',
 causes:'Basilar occlusion, brainstem hemorrhage, herniation, diffuse axonal injury, hypoxia, drugs, low glucose, sepsis.',
 tip:'Breathing and posture localise roughly from top to bottom: Cheyne-Stokes and decorticate (hemispheres, diencephalon), hyperventilation and decerebrate (midbrain, upper pons), apneustic (pons), ataxic (medulla, near-terminal). Always check glucose, drugs and temperature.'},
{id:'menin',n:'Meninges and subarachnoid space',side:'mid',terr:'Aneurysms of the circle of Willis (ACom, PCom, basilar tip)',
 s:{thunder:3,mening:3,coma:1,seiz:1,cn3:1,cn6:1,icp:1},xs:['subarachnoid space (CSF)','suprasellar cistern','Sylvian (lateral) fissure','interhemispheric fissure'],xa:['anterior communicating artery','posterior communicating artery','basilar artery (upper) and tip'],cases:['sah','asent','apg','emen','ttsah','rcvs'],
 why:'Blood or pus in the subarachnoid space irritates the meninges: severe headache, stiff neck, light sensitivity. It is not one spot of brain, but it can block CSF (hydrocephalus) and cause vasospasm days later.',
 causes:'Ruptured aneurysm (thunderclap), bacterial or viral meningitis (fever), trauma, RCVS.',
 tip:'Thunderclap headache: CT within 6 hours is very sensitive; later, LP or CTA. Fever and stiff neck: blood cultures, then antibiotics and dexamethasone without waiting for the CT.'},
{id:'hern',n:'Raised pressure and herniation (mass effect)',side:'mid',terr:'Not one territory: any growing mass',
 s:{icp:3,cushing:3,blown:2,cn6:2,coma:2,decereb:2,decort:1,cheyne:1,upg:1},xs:['tentorial notch (incisura)','foramen magnum (skull base)','cerebellar tonsil','uncus','falx cerebri'],xa:[],cases:['edh','sdh','edema','cblh','ehyd','lsdh','malig'],
 why:'The skull cannot expand. As a mass grows, brain shifts under the falx (subfalcine), over the tentorial edge (uncal: third nerve, PCA, peduncle), down through the notch (central) or into the foramen magnum (tonsillar: breathing stops). A sixth nerve palsy can appear on either side as a "false localising sign".',
 causes:'Hematomas, large strokes, tumours, abscess, hydrocephalus, diffuse edema.',
 tip:'The Cushing triad is late. Head up 30 degrees, neck straight, mannitol or hypertonic saline, and call neurosurgery.'},
{id:'ven',n:'Dural venous sinuses (venous thrombosis)',side:'mid',terr:'Venous: superior sagittal, transverse, sigmoid, straight sinus',
 s:{icp:3,seiz:2,bleg:1,thunder:1,sleepy:1},xs:['superior sagittal sinus','straight sinus','transverse sinus','sigmoid sinus'],xa:[],cases:['cvst','tsst','ssspp','icvt','otit','dvt'],
 why:'Blocked venous outflow raises pressure in the veins and brain: headache, papilledema, seizures, and venous infarcts that often bleed. Superior sagittal sinus clots can weaken both legs; deep venous clots hit both thalami.',
 causes:'Pregnancy and postpartum, oestrogen, dehydration, mastoiditis, cancer, inherited clotting disorders.',
 tip:'Headache plus seizures plus a bleed that does not fit an arterial territory, especially in a young woman: CT venogram. Anticoagulate even if there is a bleed.'},
{id:'nph',n:'Ventricles and periventricular white matter (normal pressure hydrocephalus)',side:'mid',terr:'Not vascular (CSF)',
 s:{gait:3,incont:3,dement:2,abulia:1},xs:['lateral ventricle','third ventricle','periventricular white matter'],xa:[],cases:['nph','vad'],
 why:'Enlarged ventricles stretch the fibres to the legs and bladder that run beside them: magnetic gait first, then urinary urgency, then slowed thinking ("wet, wobbly, wacky").',
 causes:'Idiopathic NPH in older adults; after SAH, meningitis or head injury.',tip:'A large-volume lumbar tap that improves walking predicts benefit from a shunt.'},
{id:'cn7',n:'Facial nerve or nucleus (peripheral facial palsy)',side:'ipsi',terr:'Usually not vascular (Bell palsy); AICA if in the pons',
 s:{pfp:3,hear:1},not:['cfp','fa','broca','wern','hh'],xs:['facial nerve (CN VII)'],xa:[],cases:['vsch','aica'],
 why:'The part of the facial nucleus for the forehead gets input from both hemispheres, so a stroke above it spares the forehead. A nucleus or nerve lesion weakens the whole half of the face, forehead included.',
 causes:'Bell palsy, Ramsay Hunt (ear vesicles), Lyme disease, parotid tumour, skull base fracture, vestibular schwannoma, pontine lesion (look for other brainstem signs).',
 tip:'Forehead spared: central (think stroke). Forehead involved: nerve or nucleus. Protect the eye if it will not close.'},
{id:'cord',n:'Spinal cord (outside the brain)',side:'mid',ext:1,terr:'Anterior spinal artery (for cord infarcts)',
 s:{bleg:3,lev:3,quad:2,incont:2,jpos:1},not:['cfp','broca','wern','glob','hh','neglect','dys','cn3','dipl','swal'],xs:[],xa:['anterior spinal artery'],cases:[],
 why:'A sensory level on the trunk, both legs weak, early bladder trouble and no face, speech or vision problems point to the spinal cord, not the brain.',
 causes:'Cord compression (metastasis, disc, epidural abscess or hematoma), trauma, transverse myelitis, anterior spinal artery infarct.',
 tip:'Cord compression is an emergency MRI. See the Spinal cord injury group in the Scenario tab, or the nervous system simulator.'}];

/* ---------- state ---------- */
const ST={open:false,sel:[],side:'',q:'',min:false,art:true,lit:null,exp:{}};
const caseBtn=id=>document.querySelector('#grps button[data-p="'+id+'"]')||document.querySelector('button.chip[data-p="'+id+'"]');
const caseTitle=id=>{for(const g in PRE)for(const c of PRE[g])if(c[0]===id)return c[1];return id};
function inferSide(){if(ST.side)return ST.side;return ''}
function lesionSide(l){
 if(l.side==='fixL')return{s:['L'],t:'Left side (dominant hemisphere)'};
 if(l.side==='mid')return{s:['L','R'],t:'Midline or both sides'};
 const b=ST.side,opp={L:'R',R:'L'};
 if(b==='B')return{s:['L','R'],t:'Both sides'};
 if(b==='L'||b==='R'){const s=l.side==='ipsi'?b:opp[b];let t=(s==='L'?'Left':'Right')+(l.side==='ipsi'?' side (same side as the signs)':' side (opposite the body signs)');
  if(l.dom===1&&s==='R')t+='. Language on the right is unusual: only some left-handers';if(l.dom===-1&&s==='L')t+='. Neglect from the left side is uncommon and milder';return{s:[s],t}}
 if(l.dom===1)return{s:['L'],t:'Left side in most people (dominant hemisphere)'};
 if(l.dom===-1)return{s:['R'],t:'Right side in most people (non-dominant hemisphere)'};
 if(l.side==='contra'){if(ST.sel.some(x=>LANG.includes(x)))return{s:['L'],t:'Probably left (language is affected). Pick the body side for a firmer answer'};if(ST.sel.some(x=>NEG.includes(x)))return{s:['R'],t:'Probably right (neglect). Pick the body side for a firmer answer'}}
 return{s:['L','R'],t:'Either side: pick the side of the signs above'}}
function score(l){let sc=0,fit=[],bad=[];for(const id of ST.sel){const w=l.s[id];if(w){sc+=w;fit.push(id)}else if(l.not&&l.not.includes(id)){sc-=1.5;bad.push(id)}}
 if(l.dom===1&&ST.sel.some(x=>NEG.includes(x)))sc-=1;if(l.dom===-1&&ST.sel.some(x=>LANG.includes(x)))sc-=1.5;
 const miss=Object.keys(l.s).filter(k=>l.s[k]>=2&&!ST.sel.includes(k));return{l,sc,fit,bad,miss}}
function ranked(){if(!ST.sel.length)return[];return L.map(score).filter(r=>r.fit.length&&r.sc>0).sort((a,b)=>b.sc-a.sc||b.fit.length-a.fit.length)}

/* ---------- 3D: find structures, light them up, fly there ---------- */
const OV=[];let MATS=null;
function mats(){if(MATS)return MATS;const cl=typeof CLIPS!=='undefined'?CLIPS:[];
 return MATS=[new THREE.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:0.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,clippingPlanes:cl}),
  new THREE.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:0.28,depthTest:false,depthWrite:false,clippingPlanes:cl})]}
function clearLit(){for(const m of OV)if(m.parent)m.parent.remove(m);OV.length=0;ST.lit=null}
function findX(base,sides){const out=[];const b=base.toLowerCase();
 XE.forEach((e,i)=>{const n=e.name.toLowerCase();const m=n.match(/^(left|right)\s+(.*)$/);
  if(m){if(m[2]===b&&sides.includes(m[1]==='left'?'L':'R'))out.push(i)}else if(n===b)out.push(i)});
 if(!out.length){XE.forEach((e,i)=>{const n=e.name.toLowerCase().replace(/^(left|right)\s+/,'');if(n.startsWith(b)&&(!/^(left|right)\s/i.test(e.name)||sides.includes(/^left/i.test(e.name)?'L':'R')))out.push(i)})}
 return out}
function lay(e){try{const c=e.cat;if(/^Cranial nerves|^Pituitary|visual pathway|^Eye/.test(c))setLayer('land',true);if(c.startsWith('Dura'))setLayer('dura',true);
 if(e.edge)setLayer(c==='Arteries'?'art':'vein',true);if(c.startsWith('Ventricles'))setLayer('vent',true);if(c.startsWith('Deep'))setLayer('deep',true);
 if(/^Brainstem/.test(c)){setLayer('bs',true);setLayer('cbl',true)}}catch(err){}}
function show(id){const l=L.find(x=>x.id===id);if(!l)return;const sd=lesionSide(l).s;
 const sx=[];for(const b of l.xs)for(const i of findX(b,sd))if(!sx.includes(i))sx.push(i);
 const ax=[];if(ST.art)for(const b of l.xa)for(const i of findX(b,sd))if(!ax.includes(i)&&!sx.includes(i))ax.push(i);
 if(!sx.length&&!ax.length){note('This place is outside the brain model.');return}
 ST.busy=true;try{
  const first=sx.length?sx[0]:ax[0];
  if(typeof hideHemi==='function')hideHemi(null);if(typeof setCut==='function')setCut('none');
  const inner=sx.some(i=>!/^Cortex/.test(XE[i].cat)&&!/^Dura/.test(XE[i].cat)&&!/fissure/i.test(XE[i].name));
  if(typeof setOpacity==='function')setOpacity(inner?0.22:1);
  if(typeof setSel==='function')setSel('',null);
  clearLit();const[m1,m2]=mats();
  for(const i of sx.concat(ax)){const e=XE[i];lay(e);let tg;try{tg=e.tg()[1]}catch(err){tg=null}if(!tg)continue;
   for(const[p,g,x]of tg){const m=new THREE.Mesh(g,m1);m.renderOrder=27;m.frustumCulled=false;p.add(m);OV.push(m);if(x&&m2){const n=new THREE.Mesh(g,m2);n.renderOrder=28;n.frustumCulled=false;p.add(n);OV.push(n)}}}
  if(sd.length===2&&l.side!=='mid'&&typeof hideHemi==='function')hideHemi(null);
  /* camera: frame the centre of everything lit */
  const pts=sx.concat(ax).map(i=>XE[i].c);if(pts.length&&typeof fly==='function'){const c=new THREE.Vector3();pts.forEach(p=>c.add(p));c.divideScalar(pts.length);let r=0;pts.forEach(p=>r=Math.max(r,p.distanceTo(c)));
   const d=c.clone().sub(new THREE.Vector3(0,-1,0));let th=Math.atan2(d.x,d.z),ph=Math.acos(Math.max(-1,Math.min(1,d.y/Math.max(d.length(),1e-3))));
   if(d.length()<1.5||l.side==='mid'||sd.length===2){th=/cblh|verm|occ|po|alexl|dmb|fus/.test(l.id)?Math.PI:/chiasm|hypo|menin|cn3|onerve|orb/.test(l.id)?0.35:Math.PI*0.25;ph=1.35}
   if(/chiasm|hypo|menin|cn3|onerve/.test(l.id))ph=Math.PI-0.55;
   if(/vpons|tpons|weber|mmed|lmed|lpons|cn7|dmb|ras|sn/.test(l.id)){th=sd.length===1?(sd[0]==='L'?-Math.PI/2:Math.PI/2):Math.PI/2;ph=1.75}
   fly(th,Math.max(0.35,Math.min(Math.PI-0.4,ph)),Math.min(38,Math.max(19,r*1.6+16)*(isPhone()?1.3:1)),c)}
  ST.lit=id}finally{ST.busy=false}
 ui();if(isPhone())setTimeout(()=>{ST.min=true;ui();toStage()},50)}
function note(t){const n=P.querySelector('.sfmsg');if(n){n.textContent=t;n.style.display='block';setTimeout(()=>n.style.display='none',3500)}}

/* ---------- panel ---------- */
const isPhone=()=>innerWidth<=760;
const toStage=()=>{if(!isPhone())return;const g=document.querySelector('.stage');if(g){const r=g.getBoundingClientRect();if(r.top<-20||r.top>40)scrollBy({top:r.top,behavior:'smooth'})}};
const st=document.createElement('style');st.textContent=`
#symf{position:absolute;z-index:41;left:12px;top:128px;width:min(400px,calc(100% - 24px));height:min(600px,calc(100% - 150px));min-width:240px;min-height:140px;resize:both;overflow:auto;background:#0f1a22f4;color:#e6eef3;border:1px solid #2a3a46;border-radius:12px;box-shadow:0 8px 24px #0008;font-size:13px;display:none;overscroll-behavior:contain}
#symf .sh{position:sticky;top:0;background:#14222c;padding:6px 8px 6px 10px;display:flex;align-items:center;gap:6px;cursor:move;touch-action:none;border-bottom:1px solid #2a3a46;z-index:2}
#symf .sh b{flex:1;font-size:14px}#symf button{background:#1d2e3a;color:#e6eef3;border:1px solid #33505f;border-radius:8px;padding:4px 8px;font-size:12px;cursor:pointer;font-family:inherit}
#symf button.on{background:#1fb6d6;color:#04151c;border-color:transparent}#symf .bx{padding:8px 10px;border-bottom:1px solid #22323d}
#symf input[type=search]{width:100%;box-sizing:border-box;background:#0a1319;color:#e6eef3;border:1px solid #33505f;border-radius:9px;padding:8px 10px;font-size:15px}
#symf .sug{margin-top:4px;display:flex;flex-direction:column;gap:3px}#symf .sug button{text-align:left;padding:6px 8px;font-size:13px}#symf .sug small{color:#8aa3b2}
#symf .row{display:flex;flex-wrap:wrap;gap:5px;align-items:center}#symf .lbl{color:#8aa3b2;font-size:12px;margin-right:2px}
#symf .chip2{display:inline-flex;align-items:center;gap:4px;background:#1b3b48;border:1px solid #2d6378;border-radius:14px;padding:3px 4px 3px 9px;font-size:12px;max-width:100%}
#symf .chip2 button{padding:0 6px;border-radius:10px;font-size:12px;line-height:18px}
#symf .card{border:1px solid #2a3a46;border-radius:10px;margin:8px 0;background:#13212b;overflow:hidden}#symf .card.top{border-color:#1fb6d6}
#symf .card summary{list-style:none;padding:8px 10px;cursor:pointer;display:flex;gap:8px;align-items:flex-start}#symf .card summary::-webkit-details-marker{display:none}
#symf .rk{flex:none;width:22px;height:22px;border-radius:50%;background:#1fb6d6;color:#04151c;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px}
#symf .ct{flex:1;min-width:0}#symf .ct b{display:block;font-size:13.5px;line-height:1.3}#symf .sd{color:#ffcf3f;font-size:12px;margin-top:2px}
#symf .bar{height:5px;background:#22323d;border-radius:3px;margin-top:5px;overflow:hidden}#symf .bar i{display:block;height:100%;background:linear-gradient(90deg,#1fb6d6,#4fd1b0)}
#symf .cb{padding:0 10px 10px 40px;line-height:1.45}#symf .cb p{margin:6px 0}#symf .k{color:#8aa3b2;font-size:11.5px;text-transform:uppercase;letter-spacing:.04em;display:block;margin-top:7px}
#symf .ok,#symf .no,#symf .mi{display:inline-block;border-radius:10px;padding:1px 7px;margin:2px 3px 0 0;font-size:11.5px}#symf .ok{background:#163d2e;color:#9be7c0}#symf .no{background:#47202a;color:#ffb3bf}
#symf .mi{background:#22323d;color:#cfe0ea;border:1px dashed #3d5666;cursor:pointer}#symf .acts{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
#symf .acts .go{background:#ffcf3f;color:#2a1d00;border-color:transparent;font-weight:600}
#symf details.gp>summary{cursor:pointer;padding:6px 0;color:#cfe0ea;font-weight:600}#symf details.gp .row{padding:0 0 8px}#symf details.gp .row button{font-size:12px;text-align:left}
#symf .hint{color:#8aa3b2;font-size:11.5px;line-height:1.4}#symf .sfmsg{display:none;background:#47202a;color:#ffd3da;padding:6px 10px;font-size:12px}
#symf .empty{color:#9fb5c2;line-height:1.5}
#symf.min{height:auto!important;resize:none;min-height:0}
@media (max-width:760px){#symf{position:fixed;left:0!important;right:0;top:auto!important;bottom:0;width:100%!important;max-width:100%;height:46vh;z-index:2000;border-radius:14px 14px 0 0;resize:vertical;min-width:0;font-size:14px}
 #symf .cb{padding-left:12px}#symf .sh{padding-left:104px;min-height:44px;box-sizing:border-box}#symf button{padding:6px 10px;font-size:13px}#symf .chip2 button{padding:1px 8px}}
#symfTop{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;margin:0 0 10px;padding:10px 12px;border-radius:12px;border:1px solid #2d6378;background:linear-gradient(90deg,#123544,#163b33);color:#e6f7fb;font-size:14px;font-weight:600;cursor:pointer;text-align:left}
#symfTop small{display:block;font-weight:400;color:#a9cbd6;font-size:12px}`;document.head.appendChild(st);
const P=document.createElement('div');P.id='symf';(document.querySelector('.stage')||document.body).appendChild(P);

function symBtn(id,on){return`<button data-t="${id}" class="${on?'on':''}">${e$(SYMLABEL(id))}</button>`}
const SYMLABEL=id=>SYM[id]?SYM[id].label:id;
function matches(q){q=q.toLowerCase().trim();if(!q)return[];const w=q.split(/\s+/);
 const sy=SY.filter(s=>w.every(x=>SYM[s[0]].words.includes(x))&&!ST.sel.includes(s[0])).slice(0,8).map(s=>({t:'s',id:s[0]}));
 const pl=L.filter(l=>w.every(x=>(l.n+' '+l.terr+' '+l.causes).toLowerCase().includes(x))).slice(0,4).map(l=>({t:'p',id:l.id}));return sy.concat(pl)}
const EXAMPLES=[['Right face and arm weak, cannot get words out',['fa','broca'],'R'],['Vertigo, hoarse voice, droopy left eyelid',['vert','hoarse','horner','xs'],'L'],['Numb left face, arm and leg, nothing else',['hs'],'L'],['Sleepy, cannot look up, memory loss',['sleepy','upg','amnesia'],''],['Blown right pupil in a drowsy patient',['blown','coma'],'R'],['Clumsy right arm, nystagmus',['lata','nyst'],'R']];
function ui(){if(!ST.open)return;const sc=P.scrollTop;P.classList.toggle('min',!!ST.min);
 let h=`<div class="sh"><b>🔎 Symptom finder</b><button data-a="min">${ST.min?'▴ Open':'▾ Fold'}</button><button data-a="x" title="Close">✕</button></div><div class="sfmsg"></div>`;
 if(!ST.min){
  h+=`<div class="bx"><input type="search" id="sfq" placeholder="Type a symptom or sign (e.g. slurred speech, double vision)" value="${e$(ST.q)}" autocomplete="off"><div class="sug" id="sfsug"></div></div>`;
  h+=`<div class="bx"><div class="row"><span class="lbl">Side of the signs:</span>${[['L','Left'],['R','Right'],['B','Both'],['','Not sure']].map(([k,t])=>`<button data-side="${k}" class="${ST.side===k?'on':''}">${t}</button>`).join('')}</div>
   <div class="hint" style="margin-top:4px">Pick the weak or numb side of the body. If only an eye, the face or one ear is affected, pick that side.</div></div>`;
  h+=`<div class="bx">${ST.sel.length?`<div class="row">${ST.sel.map(id=>`<span class="chip2">${e$(SYMLABEL(id))}<button data-rm="${id}" title="Remove">✕</button></span>`).join('')}<button data-a="clr">Clear all</button></div>`:
   `<div class="empty">Add symptoms by typing above or tapping them below. The most likely brain places, their artery and side appear here, and you can light them up on the 3D brain.</div><div class="row" style="margin-top:6px"><span class="lbl">Try:</span>${EXAMPLES.map((x,i)=>`<button data-ex="${i}">${e$(x[0])}</button>`).join('')}</div>`}</div>`;
  const R=ranked();
  if(ST.sel.length){h+=`<div class="bx"><div class="row" style="justify-content:space-between"><b>Most likely places</b><label class="hint" style="display:flex;gap:5px;align-items:center"><input type="checkbox" id="sfart" ${ST.art?'checked':''}>Light up the artery too</label></div>`;
   if(!R.length)h+='<p class="empty">No single place fits these together. Try fewer symptoms, or think of more than one lesion, a metabolic or toxic cause, or a problem outside the brain.</p>';
   const max=R.length?R[0].sc:1;
   R.slice(0,ST.more?R.length:6).forEach((r,i)=>{const l=r.l,sd=lesionSide(l);const open=ST.exp[l.id]!=null?ST.exp[l.id]:i===0;
    const cs=l.cases.filter(id=>caseBtn(id));
    h+=`<details class="card${i===0?' top':''}" data-l="${l.id}" ${open?'open':''}><summary><span class="rk">${i+1}</span><span class="ct"><b>${e$(l.n)}</b><span class="sd">${e$(sd.t)}</span>
     <div class="bar"><i style="width:${Math.max(8,Math.round(100*r.sc/max))}%"></i></div><span class="hint">${r.fit.length} of ${ST.sel.length} fit${r.bad.length?`, ${r.bad.length} argue${r.bad.length>1?'':'s'} against`:''}</span></span></summary>
     <div class="cb"><span class="k">Artery / territory</span>${e$(l.terr)}
     <span class="k">Fits</span>${r.fit.map(id=>`<span class="ok">${e$(SYMLABEL(id))}</span>`).join('')}
     ${r.bad.length?`<span class="k">Argues against</span>${r.bad.map(id=>`<span class="no">${e$(SYMLABEL(id))}</span>`).join('')}`:''}
     ${r.miss.length?`<span class="k">Also look for (tap to add)</span>${r.miss.map(id=>`<span class="mi" data-add="${id}">+ ${e$(SYMLABEL(id))}</span>`).join('')}`:''}
     <span class="k">Why</span><p>${e$(l.why)}</p><span class="k">Common causes</span><p>${e$(l.causes)}</p><span class="k">Bedside tip</span><p>${e$(l.tip)}</p>
     <div class="acts">${l.ext?`<button data-ext="1">Open the nervous system simulator</button>`:`<button class="go" data-show="${l.id}">${ST.lit===l.id?'✓ Lit on the brain':'Show on brain'}</button>`}${ST.lit===l.id?'<button data-a="unlit">Clear highlight</button>':''}</div>
     ${cs.length?`<span class="k">Cases that show it</span><div class="acts">${cs.map(id=>`<button data-case="${id}">${e$(caseTitle(id))}</button>`).join('')}</div>`:''}</div></details>`});
   if(R.length>6&&!ST.more)h+=`<button data-a="more">Show ${R.length-6} more</button>`;h+='</div>'}
  h+=`<div class="bx"><b>Browse symptoms</b>${GROUPS.map((g,gi)=>`<details class="gp" ${ST['g'+gi]?'open':''} data-g="${gi}"><summary>${e$(g)}</summary><div class="row">${SY.filter(s=>s[1]===gi).map(s=>symBtn(s[0],ST.sel.includes(s[0]))).join('')}</div></details>`).join('')}</div>`;
  h+=`<div class="bx hint">Learning tool: it shows where a lesion would classically sit. Real patients can have more than one lesion or a non-brain cause, and imaging decides. Drag the top bar to move; drag the corner (or top edge on a phone) to resize.</div>`}
 P.innerHTML=h;P.scrollTop=sc;
 const q=P.querySelector('#sfq');if(q){q.oninput=()=>{ST.q=q.value;sug()};q.onkeydown=ev=>{if(ev.key==='Enter'){const m=matches(ST.q);if(m.length)pick(m[0])}};sug()}
 const ca=P.querySelector('#sfart');if(ca)ca.onchange=()=>{ST.art=ca.checked;if(ST.lit)show(ST.lit)};
 P.querySelectorAll('details.gp').forEach(d=>d.addEventListener('toggle',()=>{ST['g'+d.dataset.g]=d.open}));
 P.querySelectorAll('details.card').forEach(d=>d.addEventListener('toggle',()=>{ST.exp[d.dataset.l]=d.open}));
 if(btn)btn.classList.toggle('on',ST.open)}
function sug(){const box=P.querySelector('#sfsug');if(!box)return;const m=matches(ST.q);
 box.innerHTML=m.map((x,i)=>x.t==='s'?`<button data-pk="${i}">+ ${e$(SYMLABEL(x.id))} <small>${e$(GROUPS[SYM[x.id].g])}</small></button>`:`<button data-pk="${i}">📍 ${e$(L.find(l=>l.id===x.id).n)} <small>place: show its signs</small></button>`).join('')+(ST.q.trim()&&!m.length?'<span class="hint">No match. Try other words, or browse below.</span>':'');
 box._m=m}
function pick(x){if(x.t==='s'){add(x.id)}else{const l=L.find(z=>z.id===x.id);ST.sel=Object.keys(l.s).filter(k=>l.s[k]===3);ST.exp={};ST.exp[l.id]=true;ST.q='';ui();focusQ()}}
function add(id){if(!ST.sel.includes(id))ST.sel.push(id);ST.q='';ST.more=false;ST.exp={};ui();focusQ()}
function focusQ(){if(isPhone())return;const q=P.querySelector('#sfq');if(q)q.focus()}
P.addEventListener('click',ev=>{const t=ev.target.closest('button,[data-add]');if(!t||!P.contains(t))return;const d=t.dataset;
 if(d.a==='x')close();else if(d.a==='min'){ST.min=!ST.min;ui()}else if(d.a==='clr'){ST.sel=[];ST.exp={};clearLit();ui()}else if(d.a==='more'){ST.more=true;ui()}
 else if(d.a==='unlit'){clearLit();ui()}
 else if(d.pk!=null){const m=P.querySelector('#sfsug')._m;if(m&&m[+d.pk])pick(m[+d.pk])}
 else if(d.side!=null){ST.side=d.side;if(ST.lit)show(ST.lit);else ui()}
 else if(d.rm){ST.sel=ST.sel.filter(x=>x!==d.rm);ST.exp={};ui()}
 else if(d.add){add(d.add)}
 else if(d.t){ST.sel.includes(d.t)?ST.sel=ST.sel.filter(x=>x!==d.t):ST.sel.push(d.t);ST.exp={};ui()}
 else if(d.ex!=null){const x=EXAMPLES[+d.ex];ST.sel=x[1].slice();ST.side=x[2];ST.exp={};ui()}
 else if(d.show){show(d.show)}
 else if(d.ext){location.href='../nervous-system/'}
 else if(d.case){const b=caseBtn(d.case);if(b){clearLit();b.click();ST.min=true;ui();setTimeout(toStage,60)}}});
/* drag by the header (mouse and touch); on phones it is a bottom sheet, so dragging changes the height */
{let dx=0,dy=0,drag=false,h0=0,y0=0;P.addEventListener('pointerdown',ev=>{if(!ev.target.closest('.sh')||ev.target.closest('button'))return;drag=true;
  if(isPhone()){h0=P.getBoundingClientRect().height;y0=ev.clientY}else{const r=P.getBoundingClientRect(),pr=P.offsetParent.getBoundingClientRect();dx=ev.clientX-r.left+pr.left;dy=ev.clientY-r.top+pr.top}P.setPointerCapture(ev.pointerId)});
 P.addEventListener('pointermove',ev=>{if(!drag)return;if(isPhone()){P.style.height=Math.max(60,Math.min(innerHeight-40,h0+(y0-ev.clientY)))+'px';return}
  const pr=P.offsetParent.getBoundingClientRect();P.style.left=Math.max(0,Math.min(pr.width-60,ev.clientX-dx))+'px';P.style.top=Math.max(0,Math.min(pr.height-40,ev.clientY-dy))+'px'});
 P.addEventListener('pointerup',()=>drag=false);P.addEventListener('pointercancel',()=>drag=false)}
function open(){if(window.ARTV&&ARTV.state&&ARTV.state.open)ARTV.close();ST.open=true;P.style.display='block';ui();toStage();setTimeout(focusQ,30)}
function close(){ST.open=false;P.style.display='none';clearLit();if(btn)btn.classList.remove('on')}
/* another view or a new case clears the highlight (not while the finder itself is moving the camera) */
if(typeof viewReset==='function'){const _vr=viewReset;viewReset=function(){if(!ST.busy&&ST.lit){clearLit();if(ST.open)ui()}return _vr.apply(this,arguments)}}
if(typeof setSel==='function'){const _ss=setSel;setSel=function(k,tg){if(!ST.busy&&ST.lit&&k){clearLit();if(ST.open)ui()}return _ss.apply(this,arguments)}}
const btn=document.createElement('button');btn.className='vb';btn.id='symfBtn';btn.textContent='🔎 Symptoms';btn.onclick=()=>ST.open?close():open();
const vw=document.getElementById('views');if(vw){const a=document.getElementById('artvBtn')||document.getElementById('angBtn');vw.insertBefore(btn,a||vw.firstChild)}
/* big entry at the top of the Scenario tab */
const sc=document.getElementById('p-scen');if(sc){const t=document.createElement('button');t.id='symfTop';t.type='button';t.innerHTML='<span style="font-size:20px">🔎</span><span>Find the lesion from symptoms<small>Type signs like "slurred speech" or "can\'t look up" to see which brain part and artery fit</small></span>';
 t.onclick=open;sc.insertBefore(t,sc.firstChild)}
window.SYMF={open,close,state:ST,places:L,symptoms:SYM,show,ranked,add:id=>add(id),setSide:s=>{ST.side=s;ui()}};
if(typeof XV!=='undefined'){XV.symf=()=>{open();return'Symptom finder: type symptoms to see the likely brain place and artery.'}}
})();
