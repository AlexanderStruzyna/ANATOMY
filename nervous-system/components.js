// Components for the nervous system simulator, read by ../organparts.js. Part: [name, what and where, what it does,
// clinical, Wikimedia Commons image search (used only by tools/partsimg/fetch.py)].
window.ORGAN_PARTS = {
'Spinal cord': {aka:['Spinal cord', 'Cord', 'Conus medullaris', 'Cauda equina'], sum:'About 45 cm long from the foramen magnum to L1/L2 in adults, with 31 pairs of spinal nerves and gray matter shaped like a butterfly.',
 pics:[['Spinal cord cross-section', 'spinal cord cross section histology'], ['Spine MRI', 'cervical spine MRI sagittal spinal cord']],
 groups:[
 ['Gross parts', [
  ['Cervical enlargement', 'C4 to T1 swelling.', 'Supplies the arms (brachial plexus).', 'Central cord syndrome after hyperextension: arms weaker than legs.'],
  ['Lumbosacral enlargement', 'L1 to S3 segments.', 'Supplies the legs.'],
  ['Conus medullaris', 'Tapered end at L1/L2 (L3 in newborns).', 'Sacral segments: bladder, bowel, sexual function.', 'Lumbar puncture is done below it (L3/L4 or L4/L5).'],
  ['Cauda equina', 'Bundle of lumbar and sacral roots below the conus.', 'Carries roots to their exit foramina.', 'Cauda equina syndrome: saddle anesthesia, retention, bilateral sciatica: emergency MRI and decompression.', 'cauda equina'],
  ['Filum terminale', 'Thread of pia from the conus to the coccyx.', 'Anchors the cord.', 'Tethered cord when thick.'],
  ['Meninges and spaces', 'Dura, arachnoid, pia; epidural space outside the dura, CSF in the subarachnoid space.', 'Protection and CSF.', 'Epidural abscess and hematoma compress the cord (anticoagulation and epidural catheters: timing rules).'],
  ['Denticulate ligaments', 'Pial bands to the dura between roots.', 'Suspend the cord.'],
 ]],
 ['Gray matter', [
  ['Dorsal horn', 'Back of the gray matter; substantia gelatinosa at its tip.', 'Receives sensory input; pain gate.', 'Opioid receptors here are the target of intrathecal and epidural opioids.'],
  ['Ventral horn', 'Front of the gray matter with large alpha motor neurons.', 'Lower motor neurons to skeletal muscle.', 'Destroyed in polio and spinal muscular atrophy; involved in ALS.', 'anterior horn motor neuron histology'],
  ['Lateral horn (T1 to L2)', 'Intermediolateral column.', 'Sympathetic preganglionic neurons.', 'Injury above T6 risks autonomic dysreflexia and neurogenic shock (bradycardia and hypotension).'],
  ['Central canal', 'Tiny CSF channel in the middle.', 'CSF continuity.', 'Syringomyelia widens it: cape-like loss of pain and temperature.'],
 ]],
 ['White matter tracts', [
  ['Dorsal columns', 'Fasciculus gracilis (legs) and cuneatus (arms).', 'Fine touch, vibration, proprioception; cross in the medulla.', 'Lost in B12 deficiency (subacute combined degeneration) and tabes dorsalis; Romberg positive.'],
  ['Lateral corticospinal tract', 'Main motor tract in the lateral column, already crossed in the medulla.', 'Voluntary movement.', 'Damage causes upper motor neuron signs below the lesion on the same side (Babinski, spasticity).'],
  ['Spinothalamic tract', 'Anterolateral column; fibers cross within 1 to 2 segments.', 'Pain and temperature.', 'Brown-Séquard: same-side weakness and proprioception loss, opposite-side pain and temperature loss.'],
  ['Spinocerebellar tracts', 'At the edge of the lateral column.', 'Unconscious proprioception to the cerebellum.'],
  ['Anterior spinal artery territory', 'Front two thirds of the cord.', 'Blood supply.', 'Anterior cord syndrome after aortic surgery: paralysis and pain loss with preserved vibration. Artery of Adamkiewicz (about T9 to L2).'],
 ]],
]},

'Peripheral nerve': {aka:['Peripheral nerve', 'Nerve', 'Nerves', 'Spinal nerve', 'Sciatic nerve', 'Median nerve'], sum:'Bundles of axons wrapped in three connective tissue layers, carrying motor, sensory and autonomic fibers between the cord and the body.',
 pics:[['Nerve cross-section', 'peripheral nerve cross section histology'], ['Nerve ultrasound', 'median nerve ultrasound']],
 groups:[
 ['Structure', [
  ['Epineurium', 'Outer dense sheath around the whole nerve, with fat and vessels.', 'Protection.', 'Regional anesthesia: local anesthetic is placed outside the epineurium (avoid intraneural injection).'],
  ['Perineurium', 'Sheath around each fascicle, forming the blood-nerve barrier.', 'Barrier.'],
  ['Endoneurium', 'Fine tissue around each axon.', 'Support.', 'Intact endoneurial tubes guide regrowth after crush (axonotmesis).'],
  ['Fascicles', 'Groups of axons.', 'Organized fiber bundles.', 'Surgeons match fascicles in nerve repair.'],
  ['Myelinated axons', 'Wrapped by Schwann cells with nodes of Ranvier.', 'Fast saltatory conduction (up to about 120 m/s).', 'Guillain-Barré strips myelin: ascending weakness; watch vital capacity (intubate if under about 20 mL/kg).', 'myelinated axon electron micrograph'],
  ['Unmyelinated C fibers', 'Several axons per Schwann cell.', 'Slow pain, temperature, autonomic.', 'Small-fiber neuropathy causes burning feet.'],
  ['Vasa nervorum', 'Small vessels supplying nerves.', 'Blood supply.', 'Diabetic and vasculitic mononeuropathies (e.g. third nerve palsy sparing the pupil).'],
 ]],
 ['Cells and junctions', [
  ['Schwann cells', 'Glia of the peripheral nervous system; one per myelin segment.', 'Make myelin and guide regeneration.', 'Schwannomas (vestibular schwannoma).'],
  ['Node of Ranvier', 'Gap between myelin segments packed with sodium channels.', 'Where the action potential jumps.'],
  ['Dorsal root ganglion', 'Swelling on the dorsal root holding pseudounipolar sensory neurons.', 'Sensory cell bodies.', 'Varicella zoster hides here: shingles in a dermatome.', 'dorsal root ganglion histology'],
  ['Neuromuscular junction', 'Motor end plate where acetylcholine crosses to nicotinic receptors.', 'Triggers muscle contraction.', 'Myasthenia gravis (antibodies to receptors); rocuronium and succinylcholine act here; sugammadex reverses rocuronium.', 'neuromuscular junction'],
  ['Wallerian degeneration', 'Breakdown of the axon distal to a cut.', 'Clears the way for regrowth at about 1 mm a day.', 'Explains slow recovery after nerve injury.'],
 ]],
]},

'Neuron and glia': {aka:['Neuron', 'Neurons', 'Glia', 'Astrocyte', 'Oligodendrocyte', 'Microglia'], sum:'About 86 billion neurons and a similar number of glial cells form the nervous system.',
 pics:[['Neurons stained', 'neuron golgi stain'], ['Astrocytes', 'astrocytes GFAP immunostaining']],
 groups:[
 ['Neuron parts', [
  ['Cell body (soma)', 'Nucleus and Nissl substance (rough ER).', 'Makes proteins.', 'Central chromatolysis after axon injury; red neurons appear 12 to 24 hours after ischemia.'],
  ['Dendrites and spines', 'Branched input processes.', 'Receive synapses.'],
  ['Axon hillock and initial segment', 'Where the axon starts.', 'Action potentials begin here.'],
  ['Axon and terminals', 'Long output process ending in synaptic boutons.', 'Carry and release signals.', 'Diffuse axonal injury after acceleration-deceleration trauma.'],
  ['Synapse', 'Presynaptic terminal, cleft, postsynaptic membrane.', 'Chemical transmission (glutamate, GABA, acetylcholine, dopamine).', 'Most CNS drugs act here: benzodiazepines (GABA-A), antipsychotics (D2), SSRIs.', 'synapse electron micrograph'],
 ]],
 ['Glia', [
  ['Astrocytes', 'Star-shaped cells with end-feet on capillaries.', 'Blood-brain barrier, potassium and glutamate buffering, scar formation.', 'Swell in hyponatremia and liver failure (cerebral edema); glioblastoma.'],
  ['Oligodendrocytes', 'Myelinate many CNS axons each.', 'Central myelin.', 'Attacked in multiple sclerosis; osmotic demyelination with fast sodium correction (limit to 10 to 12 mEq/L in 24 hours, or 8 if high risk).'],
  ['Microglia', 'Resident immune cells.', 'Clear debris, inflammation.', 'Activated in sepsis-associated encephalopathy and delirium.'],
  ['Ependymal cells', 'Ciliated cells lining ventricles; choroid plexus makes CSF.', 'CSF production and flow.', 'About 500 mL CSF a day; blocked flow causes hydrocephalus.'],
 ]],
]},

'Autonomic nervous system': {aka:['Autonomic', 'Sympathetic', 'Parasympathetic', 'Sympathetic chain', 'Vagus nerve'], sum:'Involuntary control of heart, vessels, glands and viscera through sympathetic (fight or flight) and parasympathetic (rest and digest) pathways.',
 pics:[['Sympathetic trunk dissection', 'sympathetic trunk dissection']],
 groups:[
 ['Sympathetic', [
  ['Preganglionic neurons (T1 to L2)', 'Lateral horn cells; short myelinated fibers.', 'Release acetylcholine onto ganglia.'],
  ['Sympathetic chain (paravertebral ganglia)', 'Beaded chains beside the vertebrae from the skull to coccyx.', 'Relay to limbs, skin, vessels, heart.', 'Stellate ganglion block for refractory VT storm; Horner syndrome when the cervical chain is cut.'],
  ['Prevertebral ganglia', 'Celiac, superior and inferior mesenteric ganglia.', 'Relay to abdominal organs.', 'Celiac plexus block for pancreatic cancer pain.'],
  ['Adrenergic receptors', 'Alpha-1 (constrict vessels), beta-1 (heart rate and force), beta-2 (bronchi, vessels dilate).', 'Effects of norepinephrine and epinephrine.', 'Basis of vasopressor and inotrope choice.'],
 ]],
 ['Parasympathetic', [
  ['Cranial outflow (III, VII, IX, X)', 'Brainstem nuclei with long preganglionic fibers.', 'Pupil constriction, tears, saliva, heart slowing, gut motility.', 'Fixed dilated pupil: third nerve compression (uncal herniation).'],
  ['Vagus nerve', 'Longest cranial nerve, supplying heart, lungs and gut to the splenic flexure.', 'About 75% of parasympathetic outflow.', 'Vasovagal syncope; vagal maneuvers for SVT; bradycardia with suctioning.'],
  ['Sacral outflow (S2 to S4)', 'Pelvic splanchnic nerves.', 'Bladder emptying, distal colon, erection.'],
  ['Muscarinic receptors', 'M2 (heart), M3 (glands, bronchi, bladder).', 'Effects of acetylcholine.', 'Organophosphate poisoning (SLUDGE, bradycardia): high-dose atropine and pralidoxime.'],
 ]],
]},
'Cranial nerves': {aka:['Cranial nerves', 'Cranial nerve', 'Brainstem nuclei', 'Foramina'], sum:'Twelve pairs. I and II are brain outgrowths; III to XII come from brainstem nuclei and leave the skull through named foramina.',
 pics:[['Brainstem and cranial nerves', 'brain stem cranial nerves inferior view']],
 groups:[
 ['Nerves, foramina and nuclei', [
  ['I Olfactory', 'Through the cribriform plate to the olfactory bulb.', 'Smell.', 'Anosmia after frontal head injury (cribriform fracture, CSF rhinorrhea); early sign in Parkinson disease.'],
  ['II Optic', 'Optic canal; chiasm above the pituitary.', 'Vision and the afferent pupil reflex.', 'Bitemporal hemianopia from a pituitary tumor; relative afferent pupillary defect in optic neuritis.'],
  ['III Oculomotor', 'Midbrain; between posterior cerebral and superior cerebellar arteries, through the cavernous sinus and superior orbital fissure.', 'Most eye movements, lid elevation, pupil constriction (parasympathetic fibers on the outside).', 'Blown pupil = compression (PCOM aneurysm, uncal herniation); pupil-sparing palsy = diabetic.'],
  ['IV Trochlear', 'Only nerve to leave the back of the brainstem; longest intracranial course.', 'Superior oblique: down and in.', 'Vertical diplopia after head injury; head tilts away from the weak side.'],
  ['V Trigeminal', 'Pons; V1 superior orbital fissure, V2 foramen rotundum, V3 foramen ovale.', 'Face sensation, muscles of chewing, corneal reflex (afferent).', 'Trigeminal neuralgia; zoster of V1 with Hutchinson sign (nose tip) threatens the eye.'],
  ['VI Abducens', 'Pontomedullary junction, up the clivus, through Dorello canal and the cavernous sinus.', 'Lateral rectus: abduction.', 'False localizing sign of raised intracranial pressure.'],
  ['VII Facial', 'Internal acoustic meatus, facial canal, stylomastoid foramen, through the parotid.', 'Face muscles, taste anterior two thirds, tears, saliva, stapedius.', 'LMN palsy involves the forehead; UMN (stroke) spares it.'],
  ['VIII Vestibulocochlear', 'Internal acoustic meatus.', 'Hearing and balance.', 'Vestibular schwannoma: one-sided hearing loss and tinnitus. HINTS exam in acute vertigo.'],
  ['IX Glossopharyngeal', 'Jugular foramen.', 'Taste and sensation posterior third of tongue, gag (afferent), carotid sinus and body, parotid.', 'Glossopharyngeal neuralgia: throat and ear pain on swallowing.'],
  ['X Vagus', 'Jugular foramen; recurrent laryngeal loops under the aortic arch (left) and subclavian (right).', 'Palate, pharynx, larynx, parasympathetic to heart, lungs and gut.', 'Hoarse voice after thyroid or cardiac surgery; uvula deviates away from a weak side.'],
  ['XI Accessory', 'Jugular foramen; crosses the posterior triangle superficially.', 'Sternocleidomastoid and trapezius.', 'Lymph node biopsy in the posterior triangle: shoulder droop and lateral scapular winging.'],
  ['XII Hypoglossal', 'Hypoglossal canal.', 'Tongue muscles.', 'Tongue deviates toward a weak LMN side; wasting and fasciculation in ALS.'],
 ]],
 ['Brainstem landmarks', [
  ['Medial longitudinal fasciculus', 'Paired tract near the midline linking the VI nucleus to the opposite III nucleus.', 'Conjugate horizontal gaze.', 'Internuclear ophthalmoplegia (MS in the young, stroke in the old).'],
  ['Nucleus ambiguus', 'Medulla.', 'Motor to palate, pharynx and larynx (IX, X).', 'Lateral medullary (Wallenberg) syndrome: dysphagia, hoarseness.'],
  ['Spinal trigeminal nucleus and tract', 'Pons down to the upper cervical cord.', 'Pain and temperature from the face.', 'Wallenberg: same-side face and opposite-side body pain loss.'],
  ['Corticospinal tract (pyramids)', 'Front of the medulla; crosses at the pyramidal decussation.', 'Voluntary movement.', 'Crossed signs: cranial nerve on one side, limbs on the other = brainstem lesion.'],
 ]],
]},
'Receptors, reflexes and the neuromuscular junction': {aka:['Receptors', 'Reflex arc', 'Muscle spindle', 'Neuromuscular junction', 'NMJ'], sum:'Sensory receptors turn touch, stretch, heat and pain into nerve impulses; the reflex arc and the neuromuscular junction turn them back into movement.',
 pics:[['Neuromuscular junction', 'neuromuscular junction diagram'], ['Muscle spindle', 'muscle spindle diagram']],
 groups:[
 ['Skin and joint receptors', [
  ['Meissner corpuscles', 'Dermal papillae of hairless skin (fingertips, lips).', 'Light touch, two-point discrimination; fast adapting.', 'Lost early in large-fiber neuropathy (poor fine touch).'],
  ['Merkel discs', 'Base of the epidermis.', 'Pressure and texture; slow adapting.', ''],
  ['Pacinian corpuscles', 'Deep dermis and around joints; onion-like layers.', 'Vibration (best at 250 Hz, why a 128 Hz fork tests the dorsal columns).', 'Vibration lost first in diabetic and B12 neuropathy.'],
  ['Ruffini endings', 'Dermis and joint capsules.', 'Skin stretch and joint position.', ''],
  ['Free nerve endings', 'Epidermis; A-delta and C fibers.', 'Pain, temperature, itch.', 'Small fiber neuropathy: normal nerve conduction, abnormal skin biopsy.'],
 ]],
 ['Reflex arc', [
  ['Muscle spindle', 'Intrafusal fibers inside the muscle, with Ia afferents and gamma motor neurons.', 'Senses stretch; starts the tendon reflex.', 'Brisk reflexes and clonus when descending inhibition is lost (UMN lesion).'],
  ['Golgi tendon organ', 'Muscle-tendon junction; Ib afferents.', 'Senses tension; inhibits the same muscle.', 'Clasp-knife release in spasticity.'],
  ['Monosynaptic stretch reflex', 'Ia afferent to the anterior horn alpha motor neuron in one synapse.', 'Knee, ankle, biceps and triceps jerks test one or two segments each.', 'Absent with a root, nerve or muscle lesion; brisk with UMN lesions after spinal shock.'],
  ['Plantar response', 'Polysynaptic withdrawal reflex (L5 to S1).', 'Normally toes curl down.', 'Babinski (up-going big toe) = corticospinal tract lesion.'],
 ]],
 ['Neuromuscular junction', [
  ['Presynaptic terminal', 'Motor nerve ending with voltage-gated calcium channels and acetylcholine vesicles.', 'Releases acetylcholine.', 'Lambert-Eaton (calcium channel antibodies), botulism (blocks release), magnesium excess.'],
  ['Synaptic cleft and acetylcholinesterase', 'Gap with the enzyme that breaks acetylcholine down.', 'Ends each signal.', 'Organophosphates and pyridostigmine block it (cholinergic crisis vs myasthenia treatment).'],
  ['Postsynaptic acetylcholine receptors', 'Nicotinic receptors on the folded end plate, clustered by MuSK.', 'Start the muscle action potential.', 'Myasthenia gravis (AChR or MuSK antibodies); succinylcholine and rocuronium act here; sugammadex reverses rocuronium.'],
 ]],
]},
'Spinal canal and coverings': {aka:['Spinal canal', 'Meninges', 'Ligaments', 'Epidural space', 'CSF'], sum:'The cord and roots lie in a bony and ligamentous canal, wrapped by dura, arachnoid and pia, floating in CSF.',
 pics:[['Spinal meninges', 'spinal meninges diagram'], ['Lumbar puncture', 'lumbar puncture diagram']],
 groups:[
 ['Layers from outside in', [
  ['Ligamentum flavum', 'Yellow elastic ligament between the laminae.', 'Keeps the canal smooth in flexion.', 'The "pop" of loss of resistance in an epidural; thickens in lumbar stenosis.'],
  ['Posterior longitudinal ligament', 'Back of the vertebral bodies inside the canal.', 'Limits flexion; holds discs in.', 'Ossification (OPLL) causes cervical myelopathy.'],
  ['Epidural space and venous plexus', 'Fat and valveless veins (Batson plexus) outside the dura.', 'Cushion; venous drainage.', 'Epidural hematoma or abscess; route for prostate and breast cancer spread.'],
  ['Dura mater', 'Tough tube from the foramen magnum to S2.', 'Protects the cord; sleeves continue on the roots.', 'Dural tear: CSF leak and low-pressure headache.'],
  ['Arachnoid and subarachnoid space', 'Under the dura; CSF-filled.', 'CSF bathes the cord.', 'Lumbar puncture below L1/L2 into the lumbar cistern.'],
  ['Pia mater and denticulate ligaments', 'On the cord surface; 21 tooth-like ligaments tie it to the dura between the roots.', 'Hold the cord in the middle of the canal.', 'Landmark between dorsal and ventral roots in surgery.'],
 ]],
 ['Blood supply', [
  ['Anterior spinal artery', 'Single, in the front midline, from both vertebral arteries.', 'Front two thirds of the cord.', 'Anterior cord syndrome: paralysis and pain loss, dorsal columns spared.'],
  ['Posterior spinal arteries', 'Paired, behind.', 'Dorsal columns.', ''],
  ['Artery of Adamkiewicz', 'Largest radicular artery, usually left T9 to T12.', 'Main supply of the lower thoracic cord.', 'Paraplegia after aortic aneurysm repair: CSF drainage and higher MAP protect it.'],
 ]],
]},
};
