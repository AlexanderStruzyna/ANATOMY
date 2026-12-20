// Deep anatomy and physiology for the brain simulator: extra topics merged into window.ORGAN_PARTS (read by organparts.js).
// Part: [name, what and where, what it does, clinical, image search, numbers]. kind:'phys' topics list under "Physiology: how it works".
(() => {
const D = window.ORGAN_PARTS = window.ORGAN_PARTS || {};
const add = (k, o) => { if (D[k]) D[k].groups.push(...o.groups); else D[k] = o; };
const p = (n, w, d, c, v) => [n, w, d, c, '', v || ''];

add('Cranial nerves', {aka: ['Cranial nerve', 'CN I', 'CN II', 'CN III', 'Oculomotor nerve', 'Facial nerve', 'Vagus nerve'],
 sum: 'Twelve paired nerves leaving the brain and brainstem through named skull foramina. I and II are really brain tracts; III to XII arise from brainstem nuclei.',
 groups: [
 ['Forebrain and midbrain (I to IV)', [
  p('Olfactory nerve (I)', 'About 20 bundles of bipolar receptor axons pass through the cribriform plate to the olfactory bulb; the tract runs to piriform cortex and amygdala without a thalamic relay.', 'Smell.', 'Anosmia after frontal head injury (shearing at the cribriform plate), with CSF rhinorrhoea in anterior skull base fracture; early loss in Parkinson and Alzheimer disease.', 'Exits: cribriform plate of ethmoid'),
  p('Optic nerve (II)', 'Retinal ganglion cell axons, myelinated by oligodendrocytes and wrapped in dura and CSF, so it is a CNS tract. Runs through the optic canal with the ophthalmic artery.', 'Carries vision to the chiasm; afferent limb of the pupillary light reflex.', 'Raised ICP is transmitted along its sheath: papilloedema, and optic nerve sheath diameter over about 5 to 6 mm on ultrasound. Relative afferent pupillary defect in optic neuritis.', 'Length about 5 cm; 1.2 million axons'),
  p('Oculomotor nerve (III)', 'Leaves the midbrain between the posterior cerebral and superior cerebellar arteries, runs past the posterior communicating artery and the tentorial edge, through the cavernous sinus and superior orbital fissure.', 'Moves the eye up, down and in (superior, inferior and medial rectus, inferior oblique), lifts the lid (levator) and constricts the pupil (parasympathetic fibres on the outside of the nerve).', 'Blown pupil from uncal herniation or a posterior communicating aneurysm compresses the outer pupillary fibres first. Diabetic (ischaemic) III palsy usually spares the pupil. Eye ends "down and out".', 'Nucleus: midbrain at the superior colliculus; Edinger-Westphal for the pupil'),
  p('Trochlear nerve (IV)', 'The only nerve to leave the back of the brainstem and to cross fully; longest intracranial course, so easily stretched.', 'Superior oblique: depresses the eye when it is turned in, and intorts it.', 'Vertical double vision worse going downstairs or reading; head tilts away from the weak side. Common after even mild head trauma.', 'Exits: superior orbital fissure'),
 ]],
 ['Pons (V to VIII)', [
  p('Trigeminal nerve (V)', 'Large sensory root and small motor root from the mid pons; Gasserian ganglion in Meckel cave. V1 ophthalmic (superior orbital fissure), V2 maxillary (foramen rotundum), V3 mandibular (foramen ovale).', 'Sensation of the face, cornea, mouth and most of the dura; motor to the muscles of chewing.', 'Afferent limb of the corneal reflex (blink to cotton wisp), one of the brain death tests. Trigeminal neuralgia; shingles of V1 with a lesion on the nose tip (Hutchinson sign) threatens the eye.', 'Sensory nuclei span midbrain to upper cervical cord'),
  p('Abducens nerve (VI)', 'Leaves the pontomedullary junction, climbs the clivus, bends over the petrous apex and runs inside the cavernous sinus beside the carotid.', 'Lateral rectus: turns the eye outwards.', 'False localising sign: raised ICP of any cause stretches VI over the petrous ridge, giving horizontal double vision. Inside the cavernous sinus it is the first nerve hit by thrombosis or carotid aneurysm.', 'Nucleus in the floor of the fourth ventricle under the facial colliculus'),
  p('Facial nerve (VII)', 'Leaves the pontomedullary junction, enters the internal acoustic meatus, runs through the facial canal in the temporal bone (geniculate ganglion) and exits the stylomastoid foramen into the parotid.', 'Muscles of facial expression and stapedius; taste to the front two thirds of the tongue; tears, nasal and salivary secretion (submandibular, sublingual).', 'Upper motor neuron lesion (stroke) spares the forehead because the upper face has both-sided cortical input; Bell palsy (lower motor neuron) paralyses the whole half face. Afferent V and efferent VII form the corneal reflex.', 'Five branches in the face: temporal, zygomatic, buccal, marginal mandibular, cervical'),
  p('Vestibulocochlear nerve (VIII)', 'Enters the brainstem at the cerebellopontine angle from the internal acoustic meatus; cochlear and vestibular divisions.', 'Hearing; head position, acceleration and gaze stabilisation through the vestibulo-ocular reflex.', 'Vestibular schwannoma at the cerebellopontine angle: one-sided hearing loss and tinnitus. Cold calorics (oculovestibular reflex) test VIII to III and VI in coma and brain death; aminoglycosides are ototoxic.', 'Exits: internal acoustic meatus'),
 ]],
 ['Medulla (IX to XII)', [
  p('Glossopharyngeal nerve (IX)', 'Leaves the medulla behind the olive and exits the jugular foramen.', 'Taste and touch for the back third of the tongue and the pharynx; carotid sinus baroreceptors and carotid body chemoreceptors; parotid secretion; stylopharyngeus.', 'Afferent limb of the gag reflex. Carotid sinus massage acts through IX (afferent) and X (efferent).', 'Exits: jugular foramen'),
  p('Vagus nerve (X)', 'Rootlets from the medulla, out the jugular foramen in the carotid sheath, then down the chest and abdomen; recurrent laryngeal branches loop under the right subclavian and the aortic arch.', 'Palate, pharynx and larynx muscles; parasympathetic supply to heart, lungs and gut as far as the splenic flexure; carries visceral sensation and aortic arch baroreceptor signals.', 'Efferent limb of the gag and cough reflexes (brain death tests). Uvula deviates away from the weak side. Vagal manoeuvres slow the AV node; vagal surges cause bradycardia during suctioning.', 'About 80 percent of its fibres are afferent'),
  p('Accessory nerve (XI)', 'Spinal root from C1 to C5 rises through the foramen magnum, then leaves through the jugular foramen.', 'Sternocleidomastoid (turns head to the opposite side) and trapezius (shrugs shoulder).', 'Injured in posterior triangle neck surgery or lymph node biopsy: shoulder droop and winging of the scapula.', 'Exits: jugular foramen'),
  p('Hypoglossal nerve (XII)', 'Leaves the medulla between pyramid and olive, exits the hypoglossal canal.', 'All tongue muscles except palatoglossus.', 'The tongue deviates towards the weak side when protruded. Medial medullary syndrome: tongue weakness on the side of the lesion plus opposite hemiparesis.', 'Exits: hypoglossal canal'),
 ]],
 ['Brainstem reflexes (bedside)', [
  p('Pupillary light reflex', 'Retina, II, pretectal nucleus, both Edinger-Westphal nuclei, III, ciliary ganglion, sphincter pupillae.', 'Constricts both pupils (direct and consensual) to light.', 'A fixed dilated pupil with intact consensual response in the other eye points to III; a fixed pupil with no response either way when light shines in it points to II. Tests the midbrain.', 'Normal pupil 2 to 4 mm in light; NPi 3 or more is normal'),
  p('Corneal reflex', 'V1 afferent, pontine connections, VII efferent to orbicularis oculi.', 'Blink to corneal touch.', 'Tests the pons. Lost in deep coma, high-dose sedation and brain death.'),
  p('Oculocephalic and oculovestibular reflexes', 'Vestibular apparatus and VIII to vestibular nuclei, MLF, III and VI nuclei.', 'Keep the eyes fixed on a target while the head moves. Doll eyes: eyes move opposite to head turn. Cold water in one ear: slow tonic deviation towards that ear.', 'Absent with brainstem failure; fast corrective beats away from cold water mean the cortex is awake (psychogenic coma). Clear the C-spine before head turning.', 'Cold calorics: 50 mL ice water, watch 1 minute, wait 5 minutes between ears'),
  p('Gag and cough reflexes', 'IX and X afferent, nucleus ambiguus and X efferent; carinal cough via vagal afferents.', 'Protect the airway.', 'Tested by moving the endotracheal tube or deep suction in brain death examination; both medullary.'),
 ]],
 ]});

add('White matter tracts', {aka: ['Corticospinal tract', 'Pyramidal tract', 'Tracts', 'Fasciculus'],
 sum: 'Bundles of myelinated axons that link cortex, deep nuclei, brainstem and cord. Knowing where each one crosses tells you which side a lesion is on.',
 groups: [
 ['Projection tracts (up and down)', [
  p('Corticospinal tract', 'From motor cortex (area 4, also 6 and parietal) through corona radiata, posterior limb of the internal capsule, cerebral peduncle, basis pontis and medullary pyramid. About 85 to 90 percent cross at the pyramidal decussation to form the lateral corticospinal tract.', 'Voluntary fine movement of the opposite limbs.', 'Above the decussation a lesion weakens the opposite side; in the cord, the same side. Upper motor neuron signs: spasticity, brisk reflexes, upgoing plantar (Babinski). A small capsular lacune can cause a pure motor hemiparesis.', 'About 1 million axons per side at the pyramid'),
  p('Corticobulbar tract', 'From face area of motor cortex through the genu of the internal capsule to cranial nerve motor nuclei, mostly both-sided.', 'Controls face, jaw, palate, tongue and throat muscles.', 'Both-sided supply means one-sided stroke rarely ruins swallowing for good, except for the lower face and tongue (mainly opposite-side supply). Bilateral lesions cause pseudobulbar palsy with emotional lability.'),
  p('Dorsal column medial lemniscus pathway', 'Fine touch and position fibres rise in the same-side dorsal columns (gracilis from legs, cuneatus from arms), synapse in gracile and cuneate nuclei, cross as internal arcuate fibres, rise as the medial lemniscus to the VPL thalamus, then to the postcentral gyrus.', 'Fine touch, vibration, joint position sense.', 'Romberg positive (sensory ataxia) in B12 deficiency, tabes dorsalis, nitrous oxide toxicity. In the cord the deficit is on the same side; above the medulla, on the opposite side.'),
  p('Spinothalamic tract', 'Pain and temperature fibres synapse in the dorsal horn, cross within one or two segments in the anterior white commissure, and rise in the anterolateral cord to the VPL thalamus.', 'Pain, temperature and crude touch from the opposite side of the body.', 'Brown-Sequard: opposite-side loss of pain and temperature with same-side weakness and proprioception loss. Syringomyelia damages the crossing fibres first: cape-like pain and temperature loss.'),
  p('Optic radiations', 'From the lateral geniculate body to the occipital cortex. Lower fibres (upper visual field) loop forward through the temporal lobe as Meyer loop; upper fibres (lower field) run through the parietal lobe.', 'Carry the opposite visual field to V1.', 'Temporal lesion: "pie in the sky" upper quadrant defect. Parietal lesion: lower quadrant defect. Can be cut in temporal lobectomy for epilepsy.'),
 ]],
 ['Association and commissural tracts', [
  p('Arcuate fasciculus', 'Curved bundle linking Wernicke area (posterior temporal) with Broca area (inferior frontal), part of the superior longitudinal fasciculus.', 'Lets you repeat what you hear; links understanding to speech output.', 'Conduction aphasia: fluent speech and good comprehension but poor repetition with phonemic errors.'),
  p('Superior longitudinal fasciculus', 'Long fibre system above the insula linking frontal, parietal and temporal cortex.', 'Spatial attention (right side), language (left), working memory.', 'Right-sided damage contributes to hemispatial neglect.'),
  p('Uncinate fasciculus', 'Hook-shaped bundle linking the orbitofrontal cortex with the anterior temporal lobe.', 'Emotion, social behaviour, memory of names and faces.', 'Damaged in frontal-temporal contusions and frontotemporal dementia: disinhibition, poor social judgement.'),
  p('Cingulum', 'Runs inside the cingulate gyrus from the frontal lobe around the corpus callosum to the parahippocampal gyrus.', 'Part of the limbic (Papez) circuit: memory, motivation, pain affect.', 'Diffuse axonal injury and Alzheimer disease both thin the cingulum on DTI.'),
  p('Anterior and posterior commissures', 'Small crossing bundles: anterior links the temporal lobes and olfactory areas; posterior crosses above the aqueduct.', 'Interhemispheric transfer; posterior commissure carries the consensual pupillary reflex.', 'Posterior commissure lesions (pineal tumour) cause Parinaud syndrome: upgaze palsy, light-near dissociation.'),
  p('Medial longitudinal fasciculus', 'Brainstem bundle linking the VI nucleus on one side with the III nucleus on the other, plus vestibular nuclei.', 'Yokes the eyes together in sideways gaze.', 'Internuclear ophthalmoplegia: the eye on the side of the lesion cannot adduct, the other eye shows nystagmus on abduction. Both-sided INO in a young adult suggests multiple sclerosis.'),
 ]],
 ['Myelin and white matter cells', [
  p('Myelin sheath', 'Wrapped membrane of oligodendrocytes (one cell myelinates up to about 50 axon segments) rich in lipid, myelin basic protein and proteolipid protein.', 'Saltatory conduction: speeds signals up to about 100 m/s and saves energy.', 'Demyelination in multiple sclerosis, osmotic demyelination after correcting sodium too fast (keep the rise to no more than 8 to 10 mmol/L per 24 hours), leukodystrophies.', 'Myelinated 5 to 120 m/s vs unmyelinated 0.5 to 2 m/s'),
  p('Diffuse axonal injury', 'Shearing of axons at grey-white junctions, the corpus callosum and the dorsolateral brainstem from rotational acceleration.', 'Axon transport stalls, axons swell and disconnect over hours to days.', 'Coma out of proportion to a near-normal CT; MRI SWI shows microbleeds. Grade 3 (brainstem) carries the worst prognosis.'),
 ]],
 ]});

add('Thalamus and basal nuclei in depth', {aka: ['Thalamic nuclei', 'VPL', 'VPM', 'Pulvinar'],
 sum: 'The thalamus is the relay and gate for almost everything reaching the cortex (smell is the exception). Its nuclei each serve a different system.',
 groups: [
 ['Thalamic nuclei', [
  p('Ventral posterolateral nucleus (VPL)', 'Lateral thalamus.', 'Relays body touch, position, pain and temperature (medial lemniscus and spinothalamic tracts) to the somatosensory cortex.', 'Thalamic stroke: opposite-side numbness of the whole half body; later, Dejerine-Roussy thalamic pain syndrome.'),
  p('Ventral posteromedial nucleus (VPM)', 'Medial to VPL.', 'Relays face sensation (trigeminal lemniscus) and taste.', 'A small lacune in VPL plus VPM causes pure sensory stroke of face, arm and leg.'),
  p('Ventral lateral and ventral anterior nuclei', 'Front of the lateral thalamus.', 'Motor relay: receive basal ganglia and cerebellar output and project to motor and premotor cortex.', 'Target for deep brain stimulation in essential tremor (VIM, part of VL).'),
  p('Anterior nucleus', 'Under the anterior tubercle.', 'Papez memory circuit: mammillary bodies to anterior nucleus (mammillothalamic tract) to cingulate gyrus.', 'Damaged in Wernicke-Korsakoff with the mammillary bodies: memory loss and confabulation.'),
  p('Mediodorsal nucleus', 'Medial thalamus.', 'Links with prefrontal cortex for working memory, planning and mood.', 'Bilateral paramedian thalamic infarcts (artery of Percheron) cause sudden coma, vertical gaze palsy and later amnesia.'),
  p('Pulvinar', 'Large back part of the thalamus overhanging the midbrain.', 'Visual attention, links visual and association cortex.', 'Pulvinar sign (high signal on MRI) in variant CJD.'),
  p('Intralaminar and reticular nuclei', 'Intralaminar nuclei sit in the internal medullary lamina; the reticular nucleus wraps the thalamus like a shell.', 'Intralaminar: arousal (part of the ascending activating system). Reticular: GABA gate that sets thalamic rhythms, including sleep spindles.', 'Thalamocortical rhythms drive absence seizure spike-and-wave at 3 Hz.'),
 ]],
 ['Basal ganglia circuits', [
  p('Striatum', 'Caudate plus putamen; medium spiny GABA neurons are 95 percent of its cells.', 'Input station: receives cortex (glutamate) and substantia nigra (dopamine).', 'Huntington disease destroys caudate neurons first: chorea, caudate atrophy with boxcar ventricles on imaging.'),
  p('Direct pathway', 'Striatum (D1 receptors) to globus pallidus internus and substantia nigra pars reticulata.', 'Releases the thalamus from inhibition: go signal for wanted movement.', 'Dopamine loss in Parkinson disease weakens the direct pathway: slowness and poverty of movement.'),
  p('Indirect pathway', 'Striatum (D2 receptors) to globus pallidus externus to subthalamic nucleus to globus pallidus internus.', 'Increases thalamic inhibition: stop signal for unwanted movement.', 'Subthalamic nucleus stroke removes the brake: violent flinging of the opposite limbs (hemiballismus). Subthalamic DBS treats Parkinson disease.'),
  p('Nigrostriatal dopamine', 'Substantia nigra pars compacta to the striatum.', 'Tunes both pathways towards movement.', 'Over 60 to 80 percent of nigral cells are lost before Parkinson symptoms appear. Antidopaminergic drugs (haloperidol, metoclopramide) cause parkinsonism, dystonia and neuroleptic malignant syndrome.'),
 ]],
 ]});

add('Visual pathway', {aka: ['Optic chiasm', 'Visual field', 'Optic tract', 'Lateral geniculate'],
 sum: 'From retina to occipital cortex, each point along the path gives a typical field defect, so the field tells you where the lesion is.',
 groups: [
 ['Front to back', [
  p('Retina', 'Photoreceptors (120 million rods, 6 million cones) to bipolar cells to ganglion cells; the fovea has only cones.', 'Turns light into nerve signals.', 'Central retinal artery occlusion: painless sudden monocular blindness, a stroke equivalent that needs urgent stroke work-up.'),
  p('Optic chiasm', 'Above the pituitary in the suprasellar cistern; nasal fibres (carrying temporal fields) cross.', 'Sends each half of the visual world to the opposite hemisphere.', 'Pituitary macroadenoma or apoplexy presses from below: bitemporal hemianopia, often upper quadrants first.'),
  p('Optic tract', 'From chiasm around the cerebral peduncle to the lateral geniculate.', 'Carries the opposite visual field from both eyes.', 'Lesion: opposite homonymous hemianopia, often incongruous, with a relative afferent pupillary defect.'),
  p('Lateral geniculate nucleus', 'Six-layered thalamic nucleus.', 'Relays vision to cortex; layers keep each eye separate.', 'Supplied by both anterior choroidal and lateral posterior choroidal arteries, which gives sectoral field defects.'),
  p('Primary visual cortex (V1, area 17)', 'Banks of the calcarine fissure; the macula is represented at the occipital pole.', 'Conscious vision of the opposite field.', 'PCA stroke: opposite homonymous hemianopia with macular sparing (the pole has dual MCA and PCA supply). Bilateral occipital infarcts can cause cortical blindness with denial (Anton syndrome).'),
  p('Dorsal and ventral visual streams', 'Dorsal "where" stream to parietal cortex; ventral "what" stream to inferior temporal cortex.', 'Motion, location and reaching (dorsal); faces, objects and colour (ventral).', 'Prosopagnosia from fusiform (ventral) damage; Balint syndrome from bilateral parieto-occipital damage.'),
 ]],
 ]});

add('Barriers and the neurovascular unit', {aka: ['Blood-brain barrier', 'BBB', 'Neurovascular unit', 'Glymphatic'],
 sum: 'Brain capillaries, astrocytes, pericytes and neurons work as one unit that controls what enters the brain and matches blood flow to activity.',
 groups: [
 ['Parts', [
  p('Brain capillary endothelium', 'Continuous endothelium sealed by tight junctions (claudin-5, occludin) with few vesicles and many efflux pumps such as P-glycoprotein.', 'Blocks most water-soluble drugs and proteins; glucose crosses on GLUT1.', 'Only small lipid-soluble drugs cross easily. Mannitol and hypertonic saline work because the intact barrier keeps them in the blood and draws water out of the brain.', 'Total capillary length about 600 km; surface about 20 m2'),
  p('Astrocyte endfeet', 'Astrocyte processes cover almost the entire outer capillary surface and carry aquaporin-4 water channels.', 'Water and potassium buffering, glutamate uptake, signal blood vessels to dilate.', 'Aquaporin-4 antibodies cause neuromyelitis optica. Astrocyte swelling is the first stage of cytotoxic oedema.'),
  p('Pericytes', 'Contractile cells in the capillary basement membrane.', 'Maintain the barrier and regulate capillary diameter.', 'Constrict and can die in ischaemia, contributing to no-reflow after a clot is removed.'),
  p('Circumventricular organs', 'Area postrema, subfornical organ, OVLT, median eminence, posterior pituitary and pineal: areas with leaky fenestrated capillaries.', 'Let the brain sense blood osmolality, toxins and hormones, and release hormones into blood.', 'Area postrema triggers vomiting from opioids and chemotherapy (5-HT3 and D2 receptors); OVLT senses osmolality and drives thirst and ADH.'),
  p('Blood-CSF barrier', 'Tight junctions between choroid plexus epithelial cells rather than the capillaries.', 'Controls CSF composition.', 'Inflammation opens the barriers: CSF protein rises in meningitis and Guillain-Barre syndrome.', 'Normal CSF protein 0.15 to 0.45 g/L; glucose about 60 percent of blood'),
  p('Glymphatic system', 'Perivascular spaces around arteries and veins, driven by arterial pulsation and aquaporin-4.', 'Washes interstitial waste including amyloid-beta out of the brain, mostly during sleep.', 'Impaired clearance is linked to sleep deprivation, Alzheimer disease and after subarachnoid haemorrhage.'),
 ]],
 ]});

// ---------------- physiology ----------------
add('Cerebral blood flow and metabolism', {kind: 'phys', aka: ['Cerebral blood flow', 'CBF', 'CPP', 'Cerebral perfusion pressure', 'CMRO2'],
 sum: 'The brain is 2 percent of body weight but takes about 15 percent of cardiac output and 20 percent of oxygen, with almost no energy store.',
 groups: [
 ['Supply and demand', [
  p('Cerebral blood flow (CBF)', 'Blood delivered to brain tissue; grey matter gets about four times more than white matter.', 'Delivers oxygen and glucose continuously.', 'Below about 20 mL/100 g/min neurons stop firing (still saveable: penumbra); below about 10 mL/100 g/min ion pumps fail and cells die within minutes (core).', 'Normal 50 mL/100 g/min; about 750 mL/min in total'),
  p('Cerebral metabolic rate for oxygen (CMRO2)', 'Oxygen used per unit of brain.', 'Most energy powers the Na/K pump that restores gradients after firing.', 'Hypothermia lowers CMRO2 about 6 to 7 percent per degree C; propofol and barbiturates lower it by suppressing firing (burst suppression). Fever and seizures raise it.', 'About 3.3 mL O2/100 g/min'),
  p('Glucose use', 'Brain uses glucose via GLUT1 and GLUT3; ketones in prolonged fasting.', 'ATP generation; little glycogen stored.', 'Hypoglycaemia causes confusion below about 3 mmol/L and seizures and coma lower; it can mimic stroke, so check glucose in every stroke call.', 'About 5 mg/100 g/min; about 120 g per day'),
  p('Cerebral perfusion pressure (CPP)', 'Pressure driving flow through the brain.', 'CPP = MAP minus ICP (or minus CVP if higher).', 'Adult TBI target CPP about 60 to 70 mmHg; below 50 risks ischaemia, above 70 with fluids and pressors risks ARDS.', 'Example: MAP 85, ICP 20 gives CPP 65'),
 ]],
 ['Control of flow', [
  p('Pressure autoregulation', 'Arterioles constrict when pressure rises and dilate when it falls (myogenic and metabolic).', 'Keeps CBF steady across a range of MAP.', 'Chronic hypertension shifts the curve right, so a sudden drop to "normal" can cause ischaemia. Autoregulation is lost in injured brain, so flow follows blood pressure passively. PRx and other indices estimate it at the bedside.', 'Classic range MAP about 60 to 150 mmHg; real range narrower and varies'),
  p('Carbon dioxide reactivity', 'CO2 crosses into the vessel wall and lowers pH, which relaxes smooth muscle.', 'CBF changes about 3 to 4 percent for each 1 mmHg change in PaCO2 in the range 20 to 80.', 'Brief hyperventilation to PaCO2 30 to 35 lowers ICP as a bridge to surgery; longer or deeper hyperventilation causes ischaemia. Hypercapnia raises ICP.', 'Target PaCO2 35 to 45 mmHg in brain injury'),
  p('Oxygen reactivity', 'Hypoxia dilates cerebral vessels.', 'Flow rises steeply once PaO2 falls below about 50 to 60 mmHg.', 'Avoid hypoxia (SpO2 under 90 percent doubles mortality in TBI) and avoid extreme hyperoxia.', 'Threshold PaO2 about 50 to 60 mmHg'),
  p('Neurovascular coupling', 'Active neurons release signals (potassium, nitric oxide, prostaglandins, adenosine) that dilate local arterioles via astrocytes and pericytes.', 'Matches local flow to local activity within seconds.', 'This is the basis of functional MRI (BOLD) signal. Lost after subarachnoid haemorrhage and spreading depolarisation.'),
  p('Ischaemic penumbra', 'Tissue around an infarct core with flow between the failure and death thresholds.', 'Alive but silent; can be rescued if flow returns.', 'Thrombolysis and thrombectomy rescue penumbra. CT perfusion: core Tmax and CBF below 30 percent; mismatch ratio guides late treatment.', 'About 1.9 million neurons lost per minute of large-vessel stroke'),
 ]],
 ]});

add('Intracranial pressure dynamics', {kind: 'phys', aka: ['Intracranial pressure', 'ICP', 'Monro-Kellie', 'Compliance', 'Herniation'],
 sum: 'The skull is a closed box of brain, blood and CSF. When one grows, the others must shrink or pressure rises.',
 groups: [
 ['Volumes and pressure', [
  p('Monro-Kellie doctrine', 'Brain about 1400 mL, blood about 150 mL, CSF about 150 mL inside a rigid skull.', 'An increase in one compartment must be offset by moving CSF into the spinal sac or squeezing venous blood out.', 'Once these buffers are used up, small further volume causes steep ICP rises: compensated then decompensated phases.', 'Normal adult ICP 5 to 15 mmHg; treat above 22 mmHg'),
  p('Intracranial compliance curve', 'Plot of ICP against added volume: flat then exponential.', 'Shows how much reserve is left.', 'On the steep part, coughing, suctioning, a head-down tilt or a CO2 rise can trigger a big ICP spike. A rising P2 over P1 on the waveform means compliance is falling.'),
  p('CSF production and absorption', 'Choroid plexus makes CSF via carbonic anhydrase and Na/K ATPase; absorbed into venous sinuses through arachnoid granulations and along nerve sheaths and lymphatics.', 'Cushions the brain and carries waste and signals.', 'Communicating hydrocephalus after SAH or meningitis from blocked granulations; obstructive hydrocephalus from aqueduct or fourth ventricle block. Acetazolamide reduces production by about a third.', 'About 0.35 mL/min, 500 mL/day; whole volume turns over 3 to 4 times daily'),
 ]],
 ['Waveforms and reflexes', [
  p('ICP waveform P1, P2, P3', 'Three peaks in each cardiac cycle: P1 percussion (arterial pulse), P2 tidal (brain compliance), P3 dicrotic (aortic valve closure).', 'The shape reflects how stiff the brain is.', 'Normally P1 above P2 above P3. P2 above P1 means poor compliance, an early warning before the mean ICP rises.'),
  p('Lundberg waves', 'Slow ICP oscillations seen on long trends.', 'A waves (plateau waves) rise to 50 to 100 mmHg for 5 to 20 minutes from reflex vasodilation when CPP falls; B waves are 0.5 to 2 per minute; C waves follow blood pressure.', 'Plateau waves mean exhausted compliance and danger of herniation; raise CPP, sedate, treat cause.'),
  p('Cushing reflex', 'Brainstem ischaemia from rising ICP triggers sympathetic surge, then baroreflex slowing.', 'Raises MAP to push blood into the brain.', 'Late triad: hypertension with widening pulse pressure, bradycardia and irregular breathing; impending herniation, act now.'),
  p('Herniation syndromes', 'Subfalcine (cingulate under the falx), uncal (medial temporal lobe over the tentorium), central (diencephalon downwards), tonsillar (cerebellum into the foramen magnum), upward and external.', 'Each compresses predictable structures: ACA, III nerve, PCA, cerebral peduncle, brainstem, medulla.', 'Uncal: same-side blown pupil then opposite weakness (or same-side weakness from Kernohan notch). Tonsillar: apnoea and cardiac arrest. Duret haemorrhages in the pons after downward shift.'),
 ]],
 ]});

add('Neurons, synapses and transmitters', {kind: 'phys', aka: ['Action potential', 'Neurotransmitter', 'Dopamine', 'Glutamate', 'GABA'],
 sum: 'How a neuron fires and talks to the next one, and which chemical systems set mood, arousal, movement and seizure threshold.',
 groups: [
 ['Electrical signalling', [
  p('Resting membrane potential', 'Set by the Na/K ATPase (3 Na out, 2 K in) and potassium leak channels.', 'Holds the neuron ready to fire.', 'High potassium depolarises cells; very low sodium causes cell swelling and seizures.', 'About minus 70 mV'),
  p('Neuronal action potential', 'Voltage-gated sodium channels open at threshold (about minus 55 mV), then potassium channels repolarise.', 'All-or-none signal that travels down the axon.', 'Local anaesthetics, phenytoin, carbamazepine and lacosamide block sodium channels; tetrodotoxin and saxitoxin block them fully.', 'Lasts about 1 ms; peaks near plus 30 mV'),
  p('Chemical synapse', 'Calcium entry at the terminal releases vesicles of transmitter into a 20 nm cleft.', 'Converts the electrical signal to a chemical one and back.', 'Botulinum toxin cleaves SNARE proteins and stops release; Lambert-Eaton antibodies block presynaptic calcium channels.'),
 ]],
 ['Transmitter systems', [
  p('Glutamate', 'Main excitatory transmitter; AMPA, NMDA and kainate receptors.', 'Learning (NMDA-dependent long-term potentiation) and fast excitation.', 'Excess glutamate in ischaemia and seizures floods cells with calcium (excitotoxicity). Ketamine blocks NMDA receptors.'),
  p('GABA', 'Main inhibitory transmitter; GABA-A chloride channels, GABA-B G-protein receptors.', 'Inhibits firing and stops seizures.', 'Benzodiazepines, barbiturates, propofol and alcohol act at GABA-A. Status epilepticus internalises GABA-A receptors, so benzodiazepines lose effect over time: treat fast.'),
  p('Dopamine pathways', 'Nigrostriatal, mesolimbic, mesocortical and tuberoinfundibular paths from the midbrain and hypothalamus.', 'Movement, reward, motivation, and suppression of prolactin.', 'Antipsychotics block D2: parkinsonism (nigrostriatal), high prolactin (tuberoinfundibular). Dopamine excess in mesolimbic pathway is linked to psychosis.'),
  p('Noradrenaline (locus coeruleus)', 'Small blue pontine nucleus projecting to the whole cortex.', 'Arousal, attention, stress response.', 'Dexmedetomidine (alpha-2 agonist) quiets the locus coeruleus: sedation with arousability and little respiratory depression.'),
  p('Serotonin (raphe nuclei)', 'Midline brainstem nuclei.', 'Mood, sleep, pain modulation, vomiting (5-HT3), temperature.', 'Serotonin syndrome: clonus (worse in legs), hyperreflexia, hyperthermia, agitation after serotonergic drug combinations such as linezolid or fentanyl with SSRIs.'),
  p('Acetylcholine (basal forebrain)', 'Nucleus basalis of Meynert to cortex; pedunculopontine nuclei to thalamus.', 'Attention, memory, REM sleep.', 'Anticholinergic drugs cause delirium in older patients; cholinesterase inhibitors for Alzheimer disease.'),
  p('Orexin (hypocretin) and histamine', 'Lateral hypothalamus (orexin) and tuberomammillary nucleus (histamine).', 'Keep you awake and stabilise wakefulness.', 'Loss of orexin neurons causes narcolepsy. Sedating antihistamines cross the barrier and cause drowsiness and delirium.'),
 ]],
 ]});

add('Consciousness, sleep and seizures', {kind: 'phys', aka: ['Consciousness', 'Coma', 'EEG', 'Seizure', 'Sleep'],
 sum: 'Being awake needs the brainstem arousal system plus at least one working hemisphere. EEG shows the rhythms of both.',
 groups: [
 ['Arousal and awareness', [
  p('Ascending arousal system', 'Upper pontine and midbrain reticular formation with transmitter nuclei, relaying via thalamus and hypothalamus to cortex.', 'Arousal (being awake).', 'Coma needs either a brainstem lesion in this system or both hemispheres affected (toxic, metabolic, diffuse injury). A one-sided hemispheric stroke alone does not cause coma unless it shifts and compresses.'),
  p('Default mode and awareness networks', 'Medial prefrontal, posterior cingulate, precuneus and lateral parietal cortex.', 'Self-awareness and inner thought.', 'Separates coma, unresponsive wakefulness (eyes open, no awareness) and minimally conscious state; functional MRI can show covert awareness.'),
 ]],
 ['EEG and seizures', [
  p('EEG rhythms', 'Summed postsynaptic potentials of cortical pyramidal cells.', 'Alpha 8 to 13 Hz (awake, eyes closed, back of head); beta over 13 Hz (alert, benzodiazepines); theta 4 to 7; delta under 4 (deep sleep, encephalopathy).', 'Diffuse slowing in encephalopathy; triphasic waves in hepatic or septic encephalopathy; burst suppression with deep sedation or severe anoxic injury.'),
  p('Seizure generation', 'Synchronous excessive firing when excitation (glutamate) overwhelms inhibition (GABA).', 'Spreads through cortical and thalamocortical networks.', 'Non-convulsive status is found in about 10 to 20 percent of ICU patients with unexplained coma on continuous EEG. Status epilepticus: treat at 5 minutes; neuronal injury from about 30 minutes.'),
  p('Sleep stages', 'N1, N2 (spindles, K complexes), N3 (slow wave), REM (atonia, rapid eye movements).', 'Memory consolidation, waste clearance, restoration.', 'ICU sleep is fragmented with little N3 and REM, which feeds delirium. Melatonin, noise and light control help.', 'Cycle about 90 minutes; 4 to 6 cycles a night'),
 ]],
 ]});

add('Brain injury physiology', {kind: 'phys', aka: ['Cerebral oedema', 'Excitotoxicity', 'Secondary injury', 'Spreading depolarisation'],
 sum: 'After a stroke, bleed or trauma, much of the damage happens later. These are the processes ICU care is trying to stop.',
 groups: [
 ['Cell-level cascade', [
  p('Ischaemic cascade', 'ATP falls, Na/K pump fails, cells depolarise, glutamate floods out, calcium enters, enzymes and free radicals digest the cell.', 'Turns lack of flow into cell death within minutes in the core and hours in the penumbra.', 'Time is brain: every step of treatment speed saves tissue.'),
  p('Cytotoxic oedema', 'Water moves into cells when ion pumps fail; the barrier is still intact.', 'Cell swelling within minutes of ischaemia.', 'Bright on diffusion MRI (restricted diffusion) within minutes; does not respond to steroids.'),
  p('Ionic and vasogenic oedema', 'Barrier breakdown lets sodium, then protein and water, leak into the interstitium, mostly in white matter.', 'Swelling peaks 3 to 5 days after big strokes and contusions.', 'Malignant MCA oedema peaks at day 2 to 5; decompressive craniectomy within 48 hours in selected patients under 60. Steroids help tumour oedema, not stroke or trauma oedema.'),
  p('Spreading depolarisation', 'Slow wave of near-complete neuronal depolarisation moving across cortex at 2 to 5 mm/min.', 'In healthy brain causes migraine aura; in injured brain causes vasoconstriction instead of dilation (inverse coupling).', 'Clusters after subarachnoid haemorrhage and TBI enlarge injury; part of delayed cerebral ischaemia.'),
  p('Secondary brain insults', 'Systemic factors that worsen the injured brain.', 'Hypotension, hypoxia, hypo or hypercapnia, fever, hypo or hyperglycaemia, hyponatraemia and seizures.', 'One episode of SBP under 90 mmHg roughly doubles mortality in severe TBI. Bundle: SBP at least 100 to 110, SpO2 above 94 percent, PaCO2 35 to 45, normothermia, glucose about 6 to 10 mmol/L, sodium 140 to 155 when ICP is high.'),
 ]],
 ['Sodium and water in brain injury', [
  p('SIADH', 'ADH released without an osmotic trigger: water is kept, sodium falls, volume normal.', 'Dilutional hyponatraemia with concentrated urine (urine Osm over 100) and urine sodium over 30.', 'Fluid restriction; hypertonic saline if symptoms. Avoid in SAH, where fluid restriction worsens vasospasm.'),
  p('Cerebral salt wasting', 'Natriuretic peptide release after SAH and brain injury: kidneys lose salt and water.', 'Hyponatraemia with low volume.', 'Treat with salt and fluid, sometimes fludrocortisone; restricting fluid is harmful.'),
  p('Central diabetes insipidus', 'Loss of ADH after pituitary surgery, trauma or brain death.', 'Large volumes of dilute urine and rising sodium.', 'Urine over about 3 L/day or 200 to 300 mL/h for 2 hours, urine SG under 1.005, sodium rising: desmopressin. Common in brain death; vasopressin also helps donor blood pressure.'),
 ]],
 ]});
})();
// Real images this simulator already ships, reused for the new topics (organparts.js resolves PARTS_ALIAS).
window.PARTS_ALIAS = Object.assign(window.PARTS_ALIAS || {}, {
"visual-pathway-primary-visual-cortex-v1-area-17": "cerebral-hemispheres-primary-visual-cortex",
"thalamus-and-basal-nuclei-in-depth-pic-0": "deep-grey-matter-thalamus",
"intracranial-pressure-dynamics-pic-0": "meninges-and-csf-spaces-subdural-space-potential",
"consciousness-sleep-and-seizures-pic-0": "brainstem-and-cerebellum-reticular-activating-system",
"white-matter-tracts-pic-0": "cerebral-hemispheres-corona-radiata-and-centrum-semiovale",
"cerebral-blood-flow-and-metabolism-pic-0": "cerebral-blood-supply-middle-cerebral-artery",
"brain-injury-physiology-ionic-and-vasogenic-oedema": "cerebral-hemispheres-corona-radiata-and-centrum-semiovale",
"brain-injury-physiology-pic-0": "cerebral-blood-supply-posterior-cerebral-artery",
"thalamus-and-basal-nuclei-in-depth-mediodorsal-nucleus": "brainstem-and-cerebellum-reticular-activating-system"
});
