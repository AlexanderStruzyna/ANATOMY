// Components for the brain simulator, read by ../organparts.js. Part: [name, what and where, what it does,
// clinical, Wikimedia Commons image search (used only by tools/partsimg/fetch.py)].
window.ORGAN_PARTS = {
'Cerebral hemispheres': {aka:['Cerebrum', 'Cerebral cortex', 'Frontal lobe', 'Parietal lobe', 'Temporal lobe', 'Occipital lobe', 'Cortex'], sum:'Two hemispheres of folded cortex (about 2 to 4 mm thick, 16 billion neurons) over white matter, divided into frontal, parietal, temporal, occipital and insular lobes.',
 pics:[['Brain MRI', 'brain MRI axial T1 normal'], ['Cortex layers', 'cerebral cortex histology layers']],
 groups:[
 ['Lobes and key areas', [
  ['Prefrontal cortex', 'Front of the frontal lobe.', 'Planning, judgement, personality, attention.', 'Frontal injury: disinhibition, apathy; frontal contusions are common after falls.'],
  ['Primary motor cortex (precentral gyrus)', 'In front of the central sulcus, mapped as the motor homunculus (leg medial, face lateral).', 'Voluntary movement of the opposite side.', 'ACA stroke weakens the leg more; MCA stroke weakens face and arm more.'],
  ['Broca area', 'Inferior frontal gyrus of the dominant (usually left) hemisphere.', 'Speech production.', 'Expressive aphasia: halting speech, understanding preserved (superior MCA division).'],
  ['Frontal eye fields', 'Middle frontal gyrus.', 'Voluntary gaze to the opposite side.', 'Large hemispheric stroke: eyes look toward the lesion; seizure focus drives eyes away.'],
  ['Primary somatosensory cortex (postcentral gyrus)', 'Behind the central sulcus.', 'Touch, position, pain localisation from the opposite side.'],
  ['Posterior parietal cortex', 'Superior and inferior parietal lobules.', 'Spatial attention, integration of senses.', 'Non-dominant parietal stroke: hemineglect and anosognosia.'],
  ['Wernicke area', 'Posterior superior temporal gyrus of the dominant hemisphere.', 'Language comprehension.', 'Receptive aphasia: fluent but meaningless speech (inferior MCA division).'],
  ['Primary auditory cortex', 'Heschl gyrus in the temporal lobe.', 'Hearing (both ears).'],
  ['Medial temporal lobe', 'Hippocampus, amygdala, parahippocampal gyrus, uncus.', 'Memory and emotion.', 'Uncus herniates over the tentorium: ipsilateral blown pupil (CN III). HSV encephalitis targets the temporal lobes.'],
  ['Primary visual cortex', 'Calcarine sulcus of the occipital lobe.', 'Vision from the opposite visual field.', 'PCA stroke: homonymous hemianopia with macular sparing.'],
  ['Insula', 'Cortex hidden deep in the lateral (Sylvian) fissure.', 'Taste, interoception, autonomic control.', 'Loss of the insular ribbon is an early CT sign of MCA infarction.'],
 ]],
 ['Cortex and white matter', [
  ['Gyri and sulci', 'Folds and grooves that triple the cortical surface.', 'More cortex in the skull.', 'Effaced sulci on CT suggest swelling; widened sulci suggest atrophy.'],
  ['Six cortical layers', 'Molecular, external granular, external pyramidal, internal granular, internal pyramidal (Betz cells in motor cortex), multiform.', 'Input in layer IV, output from V.'],
  ['Grey-white matter junction', 'Boundary between cortex and underlying white matter.', 'Normal contrast on CT and MRI.', 'Loss of grey-white differentiation after cardiac arrest predicts poor outcome; metastases and diffuse axonal injury sit here.'],
  ['Corpus callosum', 'About 200 million fibres joining the hemispheres; genu, body, splenium.', 'Coordinates the two sides.', 'Diffuse axonal injury lesions in the splenium; butterfly glioma crosses it.'],
  ['Internal capsule', 'Compact white matter between thalamus and basal ganglia; posterior limb carries the corticospinal tract.', 'Main motor and sensory highway.', 'Small lacunar infarct here causes pure motor hemiparesis (face, arm and leg).'],
  ['Corona radiata and centrum semiovale', 'Fan of fibres above the internal capsule.', 'Carry cortical connections.', 'Watershed infarcts in hypotension.'],
 ]],
]},

'Deep grey matter': {aka:['Basal ganglia', 'Thalamus', 'Caudate', 'Putamen', 'Globus pallidus', 'Hypothalamus', 'Diencephalon'], sum:'Clusters of neurons deep in the hemispheres: basal ganglia for movement selection and the thalamus as the relay to the cortex.',
 pics:[['Coronal brain slice', 'coronal section brain basal ganglia specimen']],
 groups:[
 ['Basal ganglia', [
  ['Caudate nucleus', 'C-shaped nucleus hugging the lateral ventricle.', 'Movement and cognitive loops.', 'Atrophies in Huntington disease (boxed-out ventricles).'],
  ['Putamen', 'Lateral part of the lentiform nucleus.', 'Motor loop input.', 'Commonest site of hypertensive haemorrhage (lenticulostriate arteries).'],
  ['Globus pallidus', 'Medial part of the lentiform nucleus.', 'Main output of the basal ganglia.', 'Damaged in carbon monoxide poisoning; target for deep brain stimulation.'],
  ['Subthalamic nucleus', 'Below the thalamus.', 'Brake on movement.', 'Lesion causes hemiballismus; DBS target in Parkinson disease.'],
  ['Substantia nigra', 'Pigmented midbrain nucleus.', 'Dopamine to the striatum.', 'Loss causes Parkinson disease; antipsychotics block the same pathway (extrapyramidal side effects).'],
 ]],
 ['Diencephalon', [
  ['Thalamus', 'Paired egg-shaped nuclei either side of the third ventricle.', 'Relay for almost all sensation (except smell) and motor loops to cortex; arousal.', 'Thalamic haemorrhage; bilateral medial thalamic infarct (artery of Percheron) causes coma.'],
  ['Lateral and medial geniculate bodies', 'Thalamic relays.', 'Vision (lateral) and hearing (medial).'],
  ['Hypothalamus', 'Below the thalamus around the third ventricle.', 'Temperature, thirst, hunger, hormones, autonomic control.', 'Diabetes insipidus, SIADH and central fever after brain injury.'],
  ['Pineal gland', 'Roof of the third ventricle.', 'Melatonin.', 'Calcified pineal is a midline marker on CT.'],
 ]],
 ['Limbic structures', [
  ['Hippocampus', 'Curled grey matter in the medial temporal lobe.', 'Forms new memories.', 'Very sensitive to hypoxia; mesial temporal sclerosis causes epilepsy; atrophy in Alzheimer disease.', 'hippocampus histology'],
  ['Amygdala', 'Almond-shaped nucleus in front of the hippocampus.', 'Fear and emotional memory.'],
  ['Fornix and mammillary bodies', 'Arching tract from hippocampus to mammillary bodies.', 'Memory circuit.', 'Wernicke encephalopathy damages the mammillary bodies: give thiamine.'],
  ['Cingulate gyrus', 'Above the corpus callosum.', 'Emotion, attention, pain affect.', 'Herniates under the falx (subfalcine herniation), compressing the ACA.'],
 ]],
]},

'Brainstem and cerebellum': {aka:['Brainstem', 'Brain stem', 'Midbrain', 'Pons', 'Medulla', 'Cerebellum'], sum:'The brainstem (midbrain, pons, medulla) carries all tracts, holds cranial nerve nuclei and controls breathing, heart rate and consciousness; the cerebellum coordinates movement.',
 pics:[['Brainstem sagittal MRI', 'brainstem MRI sagittal'], ['Cerebellar cortex histology', 'cerebellum histology purkinje cells']],
 groups:[
 ['Brainstem', [
  ['Midbrain', 'Cerebral peduncles, tectum (colliculi), aqueduct; nuclei of CN III and IV.', 'Eye movements, pupils, alertness.', 'Compression causes fixed dilated pupils and posturing; Parinaud syndrome from pineal tumours.'],
  ['Pons', 'Bulge in front with nuclei of CN V to VIII; basis pontis carries motor fibres.', 'Relays to the cerebellum; facial movement, eye abduction, breathing pattern.', 'Locked-in syndrome after basilar occlusion; central pontine myelinolysis after rapid sodium correction; pinpoint pupils in pontine haemorrhage.'],
  ['Medulla oblongata', 'Pyramids (crossing motor tracts), olives, nuclei of CN IX to XII.', 'Breathing, blood pressure, swallowing, cough, gag.', 'Tonsillar herniation compresses it: Cushing triad (hypertension, bradycardia, irregular breathing), then apnoea. Wallenberg lateral medullary syndrome.'],
  ['Reticular activating system', 'Network through the brainstem tegmentum to the thalamus.', 'Wakefulness.', 'Brainstem lesions cause coma; brainstem reflexes tested in brain death assessment.'],
  ['Cranial nerve nuclei', 'Arranged in columns from III (midbrain) to XII (medulla).', 'Cranial nerve function.', 'Lesions give crossed signs: cranial nerve on one side, limb weakness on the other.'],
  ['Cerebral aqueduct and fourth ventricle', 'CSF channel through the midbrain into a tent-shaped ventricle behind the pons.', 'CSF flow to the subarachnoid space (foramina of Luschka and Magendie).', 'Aqueduct stenosis and posterior fossa masses cause obstructive hydrocephalus: EVD.'],
 ]],
 ['Cerebellum', [
  ['Vermis', 'Midline strip.', 'Trunk balance and gait.', 'Midline lesions (alcohol) cause truncal ataxia and wide-based gait.'],
  ['Cerebellar hemispheres', 'Lateral lobes.', 'Coordination of limbs on the same side.', 'Dysmetria, intention tremor, dysdiadochokinesia on the same side as the lesion.'],
  ['Flocculonodular lobe', 'Small lobe below.', 'Balance and eye movements with the vestibular system.', 'Nystagmus and vertigo.'],
  ['Cerebellar tonsils', 'Rounded lower parts above the foramen magnum.', 'Part of the hemispheres.', 'Herniation through the foramen magnum; Chiari malformation.'],
  ['Purkinje cells', 'Large flask-shaped neurons in a single layer of the cerebellar cortex.', 'Sole output of the cerebellar cortex (inhibitory).', 'Lost in alcohol toxicity and hypoxia; phenytoin toxicity causes ataxia.', 'purkinje cell'],
  ['Deep cerebellar nuclei and peduncles', 'Dentate and others; superior, middle, inferior peduncles.', 'Output and input routes.', 'Cerebellar haemorrhage over 3 cm or with brainstem compression needs surgery.'],
 ]],
]},

'Meninges and CSF spaces': {aka:['Meninges', 'Dura', 'Dura mater', 'Arachnoid', 'Pia', 'Ventricles', 'CSF', 'Lateral ventricle', 'Third ventricle'], sum:'Three membranes around the brain and about 150 mL of cerebrospinal fluid cushion it; about 500 mL of CSF is made each day.',
 pics:[['Meninges histology', 'meninges histology dura arachnoid'], ['Ventricles on CT', 'CT head ventricles normal']],
 groups:[
 ['Meninges and spaces', [
  ['Epidural space (potential)', 'Between skull and dura, holding the middle meningeal artery.', 'Potential space.', 'Epidural haematoma: lens-shaped, often after temporal fracture, lucid interval; urgent evacuation.'],
  ['Dura mater', 'Tough double layer: periosteal and meningeal.', 'Protection; forms venous sinuses and folds.', 'Pain-sensitive (headache); dural tears leak CSF (rhinorrhoea after skull base fracture).'],
  ['Falx cerebri and tentorium cerebelli', 'Dural folds between hemispheres and over the cerebellum.', 'Limit brain movement.', 'Herniation compartments: subfalcine, uncal (transtentorial), tonsillar.'],
  ['Subdural space (potential)', 'Between dura and arachnoid, crossed by bridging veins.', 'Potential space.', 'Subdural haematoma: crescentic, crosses sutures; older adults on anticoagulants after minor falls.'],
  ['Arachnoid and granulations', 'Delicate middle layer; granulations project into the sinuses.', 'CSF reabsorption into venous blood.', 'Blocked by blood or protein after SAH or meningitis: communicating hydrocephalus.'],
  ['Subarachnoid space and cisterns', 'CSF-filled space with major arteries.', 'Cushion and CSF circulation.', 'SAH from aneurysm rupture: thunderclap headache; nimodipine; watch for vasospasm days 3 to 14.'],
  ['Pia mater', 'Thin layer fused to the brain surface.', 'Covers every gyrus.'],
 ]],
 ['Ventricles and CSF', [
  ['Lateral ventricles', 'C-shaped cavities in each hemisphere: frontal, occipital and temporal horns.', 'Hold CSF and choroid plexus.', 'EVD tip placed in the frontal horn through Kocher point; dilated temporal horns are an early sign of hydrocephalus.'],
  ['Foramen of Monro', 'Opening from each lateral ventricle to the third ventricle.', 'CSF route.', 'Colloid cyst can block it and cause sudden death.'],
  ['Third ventricle', 'Midline slit between the thalami.', 'CSF route.'],
  ['Choroid plexus', 'Vascular fronds in the ventricles with ependymal epithelium.', 'Makes CSF (about 20 mL per hour).', 'Calcified choroid is normal on CT.'],
  ['Intracranial pressure', 'Normal 5 to 15 mmHg; Monro-Kellie: brain, blood and CSF share a fixed space.', 'Concept.', 'Keep CPP (MAP minus ICP) about 60 to 70 mmHg; head up 30 degrees, osmotherapy, CSF drainage, sedation.'],
 ]],
]},

'Cerebral blood supply': {aka:['Circle of Willis', 'Middle cerebral artery', 'MCA', 'Anterior cerebral artery', 'Posterior cerebral artery', 'Basilar artery', 'Venous sinuses'], sum:'Two internal carotids and two vertebral arteries join at the circle of Willis; the brain takes about 15% of cardiac output (50 mL/100 g/min).',
 pics:[['Circle of Willis CTA', 'circle of willis CT angiography']],
 groups:[
 ['Arteries', [
  ['Internal carotid arteries', 'Enter via the carotid canal, run through the cavernous sinus, end as ACA and MCA.', 'Anterior circulation (about 80% of flow).', 'Carotid stenosis causes TIAs and amaurosis fugax; dissection causes Horner syndrome and stroke.'],
  ['Middle cerebral artery', 'Runs in the Sylvian fissure; M1 gives lenticulostriate arteries.', 'Lateral hemisphere, internal capsule, basal ganglia.', 'Commonest large stroke: face and arm weakness, aphasia or neglect, gaze deviation; thrombectomy for M1 occlusion.'],
  ['Anterior cerebral artery', 'Medial frontal and parietal lobes, joined by the anterior communicating artery.', 'Leg area and frontal lobes.', 'Leg weakness, abulia; ACom aneurysms are the commonest.'],
  ['Vertebral and basilar arteries', 'Vertebrals join at the pontomedullary junction to form the basilar.', 'Posterior circulation: brainstem, cerebellum, occipital lobes.', 'Basilar occlusion: coma, locked-in syndrome; high mortality without recanalisation.'],
  ['Posterior cerebral artery', 'Terminal branches of the basilar.', 'Occipital lobe, medial temporal lobe, thalamus.', 'Hemianopia; compressed against the tentorium in uncal herniation.'],
  ['Circle of Willis', 'Ring of ACom, both ACAs, ICAs, PComs and PCAs at the base of the brain.', 'Collateral flow between territories.', 'Complete in less than half of people; aneurysms form at its branch points. PCom aneurysm causes a painful third nerve palsy with a blown pupil.'],
  ['Autoregulation', 'Arterioles keep flow constant across a MAP of about 60 to 150 mmHg.', 'Protects the brain.', 'Lost after injury: flow follows pressure; CO2 dilates vessels (hyperventilation briefly lowers ICP).'],
 ]],
 ['Veins and sinuses', [
  ['Superior sagittal sinus', 'Along the top of the falx.', 'Main cortical drainage, CSF absorption.', 'Venous sinus thrombosis: headache, seizures, haemorrhagic infarcts; empty delta sign; anticoagulate.'],
  ['Transverse and sigmoid sinuses', 'Run around the back of the skull to the jugular vein.', 'Drainage.'],
  ['Straight sinus and deep veins', 'Great cerebral vein (of Galen) and internal cerebral veins.', 'Deep brain drainage.', 'Deep venous thrombosis causes bilateral thalamic swelling.'],
  ['Cavernous sinus', 'Either side of the pituitary, around the ICA and CN III, IV, V1, V2, VI.', 'Venous drainage of the face and orbit.', 'Septic thrombosis from facial infection: ophthalmoplegia and proptosis.'],
 ]],
]},
};
