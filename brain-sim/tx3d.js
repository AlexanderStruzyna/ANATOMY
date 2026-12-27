// tx3d.js: for every treatment in Step by step, the parts of the 3D brain where it works, each labeled with what changes there.
// stage3d.js reads this table when a treatment has no acted-out 3D scene of its own (tx3d() there).
//   v    view: 'g' see-through brain with the deep parts (default), 'b' brainstem and nerves from the front, 'a' arteries from below,
//        'v' veins from the side, 'w' the whole brain surface
//   say  one line under the model
//   L    labeled parts: [structure name, what happens there, shown title (optional)]
//        '$ name' = the side of the lesion, '~ name' = the other side, '@' = the lesion itself
// An entry can be a function of the case (S) when one treatment means different things in different diseases.
(() => {
  'use strict';
  const LES = (t, title) => ['@', t, title || 'Injured area'];
  // parts shared by the treatments of one disease
  const STEM = [['Midbrain', 'Arousal network: keeps the patient awake'], ['Pons', 'Sets the breathing rhythm'], ['Medulla oblongata', 'Drive to breathe; cough and gag'], ['$ vagus nerve', 'Closes the voice box'], ['$ glossopharyngeal nerve', 'Feels the throat: gag']];
  const PRESS = [LES('Swelling here', 'Swollen area'), ['$ lateral ventricle', 'Squeezed: gets room back'], ['Third ventricle', 'Pushed off the midline'], ['Midbrain', 'Pressed from the side: pupil, then coma']];
  const NMDA = [['$ hippocampus', 'Rich in NMDA receptors: memory loss, seizures'], ['$ amygdala', 'Fear, psychosis'], ['$ cingulate gyrus', 'Behavior change'], ['$ putamen', 'Abnormal movements of face and limbs'], ['Hypothalamus', 'Unstable pulse, temperature, breathing']];
  const WERN = [['Mammillary body', 'Bleeds and shrinks: memory'], ['$ thalamus', 'Inner part: confusion, memory', 'Medial thalamus'], ['Periaqueductal gray', 'Eye movement centers nearby: eyes will not move fully'], ['Vermis', 'Wide, unsteady walk'], ['Third ventricle', 'The damage lines its walls']];
  const LIVER = [['$ globus pallidus', 'Manganese and ammonia collect here'], ['$ superior frontal gyrus', 'Support cells swell with glutamine: slow thinking', 'Cortex'], ['Midbrain', 'Arousal falls: drowsy, then coma']];
  const NMS = [['Hypothalamus', 'Dopamine blocked: the thermostat fails'], ['$ putamen', 'Dopamine blocked: lead-pipe rigidity', 'Striatum'], ['$ substantia nigra', 'Where the dopamine comes from'], ['Medulla oblongata', 'Unstable pulse and pressure']];
  const SERO = [['Midbrain', 'Source of serotonin (raphe nuclei)', 'Raphe nuclei, midbrain'], ['Pons', 'More raphe nuclei: tremor and clonus start here', 'Raphe nuclei, pons'], ['Hypothalamus', 'Too much serotonin: heat and sweating'], ['Medulla oblongata', 'Fast pulse, swinging pressure']];
  const STORM = [['Hypothalamus', 'Sympathetic command center, now unchecked'], ['Midbrain', 'Brakes from higher centers pass through here'], ['Medulla oblongata', 'Drives pulse and pressure up'], ['$ thalamus', 'Deep injury disconnects the cortex', 'Deep injury']];
  const MG = [['$ oculomotor nerve', 'Lids droop, double vision: first to tire'], ['$ facial nerve', 'Weak smile and eye closure'], ['$ vagus nerve', 'Weak swallow and voice'], ['$ hypoglossal nerve', 'Weak tongue'], ['Medulla oblongata', 'Breathing drive is normal: the fault is at the muscle']];
  const GBS = [['$ facial nerve', 'Myelin stripped: weak face, often both sides'], ['$ vagus nerve', 'Swallow; unstable pulse'], ['$ glossopharyngeal nerve', 'Weak gag'], ['Medulla oblongata', 'Normal: the fault is in the nerve roots'], ['Cisterna magna', 'CSF: high protein, few cells']];
  const CO = [['$ globus pallidus', 'Highest oxygen need: dies first (seen on MRI)'], ['$ hippocampus', 'Memory loss, sometimes weeks later'], ['$ centrum semiovale', 'Delayed loss of myelin', 'White matter'], ['$ precentral gyrus', 'Cortex starved of oxygen', 'Cortex']];
  const SEIZ = [LES('Irritated cortex: where a seizure starts', 'Seizure focus'), ['$ hippocampus', 'Starts seizures easily; injured by long ones'], ['$ thalamus', 'Relays the seizure to both sides'], ['$ precentral gyrus', 'Spread here gives the jerking', 'Motor cortex']];
  const MEN = [['Subarachnoid space', 'Infected CSF: the drug must reach here'], ['$ vestibulocochlear nerve', 'Inflamed: deafness'], ['Third ventricle', 'Pus can block the flow of CSF'], ['$ superior temporal gyrus', 'Cortex under inflamed meninges: seizures', 'Cortex']];
  const HSV = [['$ temporal pole', 'Herpes starts in the inner temporal lobe'], ['$ hippocampus', 'Memory; seizures'], ['$ amygdala', 'Behavior change'], ['$ insula', 'Spreads here next'], ['$ gyrus rectus', 'And along the base of the frontal lobe', 'Orbitofrontal cortex']];
  const ALZ = [['$ hippocampus', 'Memory: shrinks first'], ['$ parahippocampal gyrus', 'Where the disease begins', 'Entorhinal cortex'], ['$ precuneus', 'Amyloid builds up early'], ['$ angular gyrus', 'Words, numbers, finding the way'], ['Anterior commissure', 'Just below: the acetylcholine source dies back', 'Nucleus basalis area']];
  const PD = [['$ substantia nigra', 'Dopamine cells are lost here'], ['$ putamen', 'Short of dopamine: slow, stiff'], ['$ subthalamic nucleus', 'Overactive: a target for the stimulator'], ['$ globus pallidus', 'Brake on movement: the other target'], ['$ thalamus', 'Released, so movement flows again']];
  const MS = [['$ periventricular white matter', 'Plaques sit around the ventricles'], ['Corpus callosum', 'A classic site'], ['Optic nerves and chiasm', 'Optic neuritis: painful loss of vision'], ['$ middle cerebellar peduncle', 'Tremor, imbalance'], ['Medulla oblongata', 'Brainstem and cord plaques: weakness, numbness']];
  const AWD = [['$ locus coeruleus', 'Norepinephrine surge: tremor, pulse, sweats'], ['$ precentral gyrus', 'The GABA brake is gone: seizures', 'Cortex'], ['$ hippocampus', 'Seizures start easily'], ['Hypothalamus', 'Fever, sweating'], ['Mammillary body', 'Thiamine protects this']];
  const DELIR = [['Midbrain', 'Arousal network: too little or too much'], ['$ thalamus', 'Gate for attention'], ['$ superior frontal gyrus', 'Attention and planning fail first', 'Frontal cortex'], ['$ hippocampus', 'New memories do not form'], ['Pineal gland', 'Melatonin: day and night rhythm']];
  const PRES = [['$ occipital lobe', 'Leaky vessels: swelling at the back first'], ['$ parietal lobe', 'Often involved too'], ['$ primary visual cortex', 'Loss of vision, flashing lights'], ['Basilar artery (upper)', 'The back circulation controls pressure least well', 'Basilar artery']];
  const ODS = [['Pons', 'Center of the pons: myelin strips if sodium rises too fast'], ['$ putamen', 'Can be hit too'], ['$ thalamus', 'And here'], ['$ cerebral peduncle', 'Wires for arms, legs, speech and swallow run down into the pons']];
  const BD = [['Midbrain', 'Pupils fixed: no reaction to light'], ['Pons', 'No blink; eyes do not move with cold water'], ['Medulla oblongata', 'No gag, no cough, no breath'], ['Pituitary gland', 'No ADH: floods of dilute urine'], ['Hypothalamus', 'Temperature and pressure control lost']];
  const FTD = [['$ superior frontal gyrus', 'Shrinks: judgment and drive', 'Frontal lobe'], ['$ temporal pole', 'Shrinks: meaning of words, faces'], ['$ insula', 'Empathy and social sense'], ['$ amygdala', 'Blunted or disinhibited emotion'], ['Midbrain', 'Serotonin source (raphe nuclei)', 'Raphe nuclei']];
  const SVD = [['$ lenticulostriate artery', 'Small deep arteries thicken under high pressure'], ['$ periventricular white matter', 'Starved white matter: slow thinking and walking'], ['$ thalamus', 'Small deep strokes'], ['$ putamen', 'And here']];
  const HD = [['$ caudate nucleus', 'Shrinks in Huntington disease'], ['$ putamen', 'Too much dopamine effect: chorea'], ['$ substantia nigra', 'Dopamine source: the drug empties its stores']];
  const DLB = [['Anterior commissure', 'Just below: the acetylcholine source is hit hard', 'Nucleus basalis area'], ['$ occipital lobe', 'Underactive: visual hallucinations'], ['$ substantia nigra', 'Lewy bodies: stiffness and slowness'], ['$ superior frontal gyrus', 'Attention comes and goes', 'Frontal cortex']];
  const VENT = [['$ lateral ventricle', 'Infected CSF: pus settles at the back'], ['Third ventricle', 'The same infected fluid'], ['Fourth ventricle', 'Debris can block the way out'], ['$ choroid plexus', 'Makes the CSF; inflamed too']];
  const TBM = [['Interpeduncular cistern', 'Thick exudate collects here'], ['Suprasellar cistern', 'And around the optic chiasm'], ['$ oculomotor nerve', 'Caught in the exudate: double vision'], ['$ abducens nerve', 'And this one'], ['Basilar artery (upper)', 'Arteries passing through inflame and clot: strokes', 'Basilar artery']];
  const CRYPT = [['Subarachnoid space', 'Yeast and its capsule fill the CSF'], ['Superior sagittal sinus', 'CSF drains here: the capsule clogs the filters'], ['Optic nerves and chiasm', 'High pressure threatens vision'], ['Cisterna magna', 'Continuous with the lower back, where the needle goes']];
  const TOXO = [LES('Ring-shaped abscess with swelling', 'Toxoplasma abscess'), ['$ putamen', 'Favorite site: the deep gray matter', 'Basal ganglia'], ['$ thalamus', 'And here']];
  const HYG = [['Subdural space', 'Clear fluid under the dura'], ['Superior sagittal sinus', 'Bridging veins run here, stretched'], LES('Pressed in from outside', 'Brain under the fluid')];
  const SDE = [['Subdural space', 'Pus spreads freely in this space'], ['Falx cerebri', 'Pus tracks along the midline'], ['Anterior cranial fossa', 'The source: the frontal sinus', 'Frontal sinus'], LES('Cortex under the pus: swelling, seizures, clotted veins', 'Brain under the pus')];
  const DAVF = [['$ transverse sinus', 'The fistula sits in its wall'], ['$ middle meningeal artery', 'Feeds it'], ['$ vein of Labb', 'Blood ran backward into cortical veins: the risk of a bleed', 'Vein of Labbé'], ['$ sigmoid sinus', 'The normal way out']];
  const PCNSL = [LES('Dense lymphoma, often beside a ventricle', 'Lymphoma'), ['$ lateral ventricle', 'It hugs the ventricle walls'], ['Corpus callosum', 'Often crosses here'], ['Optic nerves and chiasm', 'The eye is involved in about 1 in 5', 'Eyes']];
  const CAVM = [LES('A cluster of thin-walled blood caverns', 'Cavernous malformation'), ['$ superior temporal gyrus', 'Speech area close by: mapped before any surgery'], ['$ hippocampus', 'Iron in the rim irritates the cortex: seizures']];
  const ADEM = [['$ centrum semiovale', 'Large, fluffy patches in the white matter', 'White matter'], ['$ thalamus', 'Deep gray matter is often hit too'], ['$ middle cerebellar peduncle', 'Brainstem and cerebellum'], ['Optic nerves and chiasm', 'Optic neuritis, often in both eyes']];
  const E = (say, L, o) => Object.assign({say, L}, o);
  const byType = (m, d) => S => m[S.type] || d;

  window.TX3D = {
    // ---- stroke and bleeding
    tpa: E('The clot-dissolving drug works inside the blocked artery', [['$ MCA M1', 'Plasmin cuts the fibrin net of the clot', 'Middle cerebral artery'], LES('Still alive around the dead core: this is what is saved', 'Brain at risk')], {v: 'a'}),
    evt: E('A catheter from the groin reaches the clot and pulls it out', [['$ internal carotid artery', 'The way in'], ['$ MCA M1', 'Clot caught in the stent and removed', 'Middle cerebral artery'], LES('Saved if flow returns in time', 'Brain at risk')], {v: 'a'}),
    bpl: E('Blood pressure is the force that pushes blood past the blockage', [['$ MCA M1', 'Flow here depends on pressure', 'Middle cerebral artery'], ['$ ACA A2', 'Side channels from next door', 'Anterior cerebral artery'], LES('Kept alive by side channels while pressure holds', 'Brain at risk')], {v: 'a'}),
    restore: E('Blood pressure is the force that pushes blood through narrowed arteries', [['$ internal carotid artery', 'Narrowed: flow beyond it depends on pressure'], ['$ MCA M1', 'The far ends of this territory starve first', 'Middle cerebral artery'], LES('Border zone between two artery territories', 'Brain at risk')], {v: 'a'}),
    stent: E('A stent holds the narrowed carotid artery open', [['$ common carotid artery', 'The stent sits across the fork', 'Carotid fork'], ['$ internal carotid artery', 'Full flow returns'], LES('Gets pressure again', 'Brain at risk')], {v: 'a'}),
    swal: E('The swallow is timed in the medulla and steered from the cortex on both sides', [['Medulla oblongata', 'Swallowing center: times the whole sequence'], ['$ vagus nerve', 'Closes the voice box, squeezes the throat'], ['$ glossopharyngeal nerve', 'Feels the back of the throat'], ['$ hypoglossal nerve', 'Moves the tongue'], ['$ precentral gyrus', 'Lower end: starts a swallow on purpose', 'Motor cortex (face and throat)']], {v: 'b'}),
    gluc: E('High sugar harms the starving rim around the injury', [LES('Short of oxygen: extra sugar becomes lactic acid here', 'Brain at risk'), ['Hypothalamus', 'The stress response drives the sugar up'], ['Pituitary gland', 'Releases the stress hormones']]),
    fever: E('The thermostat is in the hypothalamus; the harm from fever is at the injury', [['Hypothalamus', 'Thermostat: acetaminophen resets it'], LES('Each degree raises the oxygen it needs', 'Brain at risk'), ['Medulla oblongata', 'Faster pulse and breathing']]),
    airway: E('Wakefulness, the cough and the drive to breathe all sit in the brainstem', STEM, {v: 'b'}),
    airwayH: E('Ammonia switches off the arousal network, so the airway is no longer guarded', STEM, {v: 'b'}),
    intub: E('Anesthetic doses quiet the seizing cortex and also the breathing centers', [['$ precentral gyrus', 'Seizing cortex: the anesthetic quiets it', 'Cortex'], ['$ hippocampus', 'Long seizures injure it'], ['Pons', 'Breathing rhythm slows with these doses'], ['Medulla oblongata', 'Drive to breathe falls, so the ventilator takes over']]),
    asa: E('Aspirin stops platelets sticking where the artery wall is damaged', [['$ internal carotid artery', 'Plaque here sheds platelet clumps'], ['$ MCA M1', 'Where they lodge', 'Middle cerebral artery'], LES('Fewer repeat strokes in the first weeks', 'Brain already injured')], {v: 'a'}),
    statin: E('A statin stabilizes plaque in the arteries that feed the brain', [['$ internal carotid artery', 'Plaque firms up: fewer ruptures'], ['Basilar artery (upper)', 'Same in the back circulation', 'Basilar artery'], ['$ MCA M1', 'Less narrowing over the years', 'Middle cerebral artery']], {v: 'a'}),
    dvt: E('This one works in the leg veins: a still leg clots, and the clot travels to the lungs', [LES('Why the patient is not moving', 'Injured brain'), ['$ paracentral lobule', 'Leg area of the motor strip', 'Leg area']], {v: 'w'}),
    bp: S => S.kind === 'sah' || S.kind === 'aneu' ? E('Lower, steady pressure puts less strain on the fresh clot sealing the aneurysm', [LES('Sealed only by a fresh clot until it is secured', 'Aneurysm'), ['Basilar artery (upper)', 'Same pressure in every artery at the base', 'Basilar artery']], {v: 'a'})
      : S.kind === 'emerg' ? E('Pressure is brought down by about a quarter in the first hours, not to normal', S.type === 'pres' ? PRES : [LES('Harmed by pressure that is too high or falls too fast', 'Affected area'), ['Basilar artery (upper)', 'Arteries need time to reset their own control', 'Basilar artery']])
      : E('Lower, steady pressure pushes less blood out of the torn vessel', [LES('Bleeding point', 'Bleed'), ['$ lenticulostriate artery', 'Small deep arteries take the full force of the pressure'], ['$ lateral ventricle', 'Blood can break through into here']], {art: 1}),
    rev: E('Clotting factors are put back so the leak can seal', [LES('Stops growing once the blood can clot', 'Bleed'), ['$ lateral ventricle', 'Less chance of blood breaking through']]),
    txa: E('Tranexamic acid stops fresh clot being broken down', [LES('The sealing clot holds', 'Bleed'), ['Subarachnoid space', 'Blood here irritates the arteries later']]),
    osm: E('Water leaves the brain for the blood: the swollen side shrinks a little', PRESS),
    hts: E('Salt pulls water out of the brain: a little more room', PRESS),
    hv: E('Blowing off CO₂ narrows the arteries, so less blood sits in the skull', [['$ MCA M1', 'Narrows as CO₂ falls', 'Middle cerebral artery'], ['Basilar artery (upper)', 'Less blood volume, but also less flow', 'Basilar artery'], LES('Risk: too little flow here if it goes on', 'Injured area')], {v: 'a'}),
    hob: E('Head up 30 degrees, neck straight: the veins drain downhill', [['Superior sagittal sinus', 'Collects blood from the top of the brain'], ['Straight sinus', 'The deep veins drain here'], ['$ sigmoid sinus', 'Runs down into the jugular vein'], ['$ internal jugular vein', 'Kinked by a turned head or a tight collar']], {v: 'v'}),
    icp: E('A pressure probe sits a couple of centimeters into the frontal lobe', [['Right superior frontal gyrus', 'The probe goes in here, in front of the motor strip', 'Right frontal lobe'], ['Right lateral ventricle', 'A drain here can measure pressure too'], LES('What is raising the pressure', 'Cause')]),
    evd: E('The drain sits in the frontal horn: CSF flows out and the pressure falls', [['Right lateral ventricle', 'Drain tip in the frontal horn'], ['Right foramen of Monro', 'The tip aims here; zero point for the gauge'], ['Third ventricle', 'Empties as CSF drains'], ['Cerebral aqueduct', 'Often where the block is'], ['Fourth ventricle', 'Blood or a mass here blocks the way out']]),
    ld: E('CSF is one connected space, from the ventricles down to the lower back', [['$ lateral ventricle', 'CSF is made here'], ['Third ventricle', 'Then flows through here'], ['Fourth ventricle', 'And out into the space around the brain'], ['Cisterna magna', 'Continuous with the lower back']]),
    lp: S => S.kind === 'emerg' ? E('The sample from the lower back comes from the same space that bathes the brain', MEN.slice(0, 1).concat([['Cisterna magna', 'Continuous with the lower back'], ['Fourth ventricle', 'Where CSF leaves the ventricles'], ['Third ventricle', 'A mass pushing this is why a scan may come first']])) : window.TX3D.ld,
    tap: E('Taking off 30 to 50 mL shows whether a shunt would help the walking', [['$ lateral ventricle', 'Enlarged: stretches the leg fibers that run past'], ['$ corona radiata', 'Leg fibers bend around the ventricle: magnetic gait'], ['Third ventricle', 'Enlarged too'], ['Cisterna magna', 'Same space as the lower back']]),
    surg: S => S.kind === 'emerg' ? E('Surgery removes or bypasses what is blocking the CSF', [LES('Removed or bypassed', 'Cause'), ['Cerebral aqueduct', 'CSF can pass again'], ['Fourth ventricle', 'Opens up'], ['$ lateral ventricle', 'Shrinks back']]) : E('The clot is taken out, so the pressure on the brain around it falls', [LES('Removed', 'Clot'), ['$ lateral ventricle', 'Opens up again'], ['Midbrain', 'No longer pressed']]),
    burr: E('Old liquid blood is washed out through two small holes', [LES('Washed out; a drain is left for a day or two', 'Old subdural blood'), ['$ lateral ventricle', 'Opens up again'], ['Third ventricle', 'Drifts back to the midline']]),
    dhc: E('A large bone flap comes off: the brain swells outward instead of down', [['$ frontotemporoparietal bone', 'Removed and stored', 'Bone flap'], LES('Room to swell', 'Swollen brain'), ['Midbrain', 'Spared from the squeeze']], {v: 'w'}),
    // ---- aneurysm and subarachnoid bleeding
    secure: E('The aneurysm is closed off so it cannot bleed again', [LES('Closed off from the blood stream', 'Aneurysm')], {v: 'a'}),
    coil: E('Platinum coils fill the sac and it clots solid', [LES('Packed with coils from inside the artery', 'Aneurysm')], {v: 'a'}),
    sac: E('A stent holds the coils inside a wide-necked sac', [LES('Coils held in by a stent across the neck', 'Aneurysm')], {v: 'a'}),
    web: E('A mesh ball sits in the sac and stops the flow into it', [LES('Mesh across the inside of the neck', 'Aneurysm')], {v: 'a'}),
    fd: E('A fine mesh stent steers blood past the neck; the sac clots over months', [LES('Starved of flow, then sealed over', 'Aneurysm')], {v: 'a'}),
    clip: E('A clip across the neck shuts the sac off from outside the artery', [LES('Clipped at the neck', 'Aneurysm')], {v: 'a'}),
    nimo: E('Nimodipine protects the brain while blood around the arteries makes them clamp down', [['$ MCA M1', 'Narrows from day 3 to day 14', 'Middle cerebral artery'], ['$ ACA A1', 'And here', 'Anterior cerebral artery'], ['Basilar artery (upper)', 'And here', 'Basilar artery'], ['Subarachnoid space', 'Blood breaking down here is the trigger']], {v: 'a'}),
    htn: E('Raising the pressure pushes blood through arteries in spasm', [['$ MCA M1', 'Narrowed: needs more pressure to pass the same flow', 'Middle cerebral artery'], LES('The territory beyond the spasm', 'Brain at risk')], {v: 'a'}),
    ia: E('Drug or a balloon through the catheter opens the artery in spasm', [['$ internal carotid artery', 'The way in'], ['$ MCA M1', 'Opened from inside', 'Middle cerebral artery']], {v: 'a'}),
    obs: S => S.kind === 'aneu' ? E('Watched with repeat scans: treated if it grows or changes shape', [LES('Size, shape and site set the risk', 'Aneurysm')], {v: 'a'}) : E('Watched with repeat scans: treated if it grows or causes symptoms', [LES('Measured on every scan', 'Being watched')]),
    // ---- brain abscess
    abxAbs: E('Antibiotics cross poorly into pus, so the doses are high and the course is weeks', [LES('Pus inside a capsule', 'Abscess'), ['$ lateral ventricle', 'Rupture into here is the dangerous turn']]),
    aspAbs: E('A needle guided by the scan empties the abscess and names the germ', [LES('Drained through a burr hole', 'Abscess'), ['$ lateral ventricle', 'Kept clear of the needle path']]),
    srcAbs: E('An abscess seeds from next door or through the blood', [LES('Where it settled', 'Abscess'), ['$ petrous ridge', 'Ear and mastoid infection spreads up', 'Ear and mastoid'], ['Anterior cranial fossa', 'Sinus infection spreads back', 'Sinuses']]),
    dexAbs: E('A steroid shrinks the swelling but slows the antibiotics: only for threatening pressure', [LES('Swelling ring around the pus', 'Abscess and swelling'), ['Midbrain', 'The reason to use it: about to be pressed']]),
    // ---- antibody encephalitis
    csfAb: E('The antibody is made inside the CSF space, so CSF is the reliable test', NMDA.slice(0, 3).concat([['Third ventricle', 'Same CSF as the sample from the lower back']])),
    ivmp: E('Steroids quiet the immune attack on these areas', NMDA),
    ivig: E('Donor antibodies dilute and neutralize the harmful ones', NMDA),
    plexN: E('Plasma exchange filters the antibody out of the blood', NMDA),
    ritux: E('Rituximab removes the B cells that make the antibody', NMDA),
    terat: E('The tumor carries brain-like tissue that set off the antibody: taking it out speeds recovery', NMDA.slice(0, 3)),
    // ---- Wernicke
    thiamW: E('Thiamine restarts energy production in the parts that burn the most glucose', WERN),
    mgW: E('Magnesium is the helper that thiamine enzymes need', WERN),
    mriW: E('MRI lights up exactly these parts', WERN),
    // ---- liver failure
    lact: E('Lactulose traps ammonia in the gut, so less reaches the brain', LIVER),
    rifx: E('Rifaximin cuts down the gut bacteria that make ammonia', LIVER),
    precip: E('Whatever raised the ammonia is found and fixed', LIVER),
    // ---- neuroleptic malignant syndrome
    stopNL: E('Stopping the dopamine blocker is the step that matters most', NMS),
    coolN: E('The heat is made in rigid muscle, so cooling is from outside', NMS),
    fluN: E('Fluids protect the kidneys from muscle breakdown products', NMS),
    benzN: E('Lorazepam eases the rigidity and the agitation', NMS),
    bromo: E('Bromocriptine puts the dopamine signal back', NMS),
    dantro: E('Dantrolene relaxes the muscle directly, outside the brain', NMS),
    // ---- serotonin syndrome
    stopSer: E('Stop every serotonin drug: most cases settle within a day', SERO),
    benzS: E('Benzodiazepines calm the muscle overactivity that makes the heat', SERO),
    cypro: E('Cyproheptadine blocks the serotonin 2A receptor', SERO),
    coolS: E('The heat is made in muscle, so cooling is from outside', SERO),
    // ---- sympathetic storms after brain injury
    sepsisP: E('Infection, clot and withdrawal look the same and are ruled out first', STORM),
    trigP: E('Touch, suction and pain set off a storm', STORM),
    propP: E('Propranolol blocks the epinephrine surge at the heart and in the brain', STORM),
    gabaP: E('Gabapentin damps the overactive incoming signals', STORM),
    clonP: E('Clonidine and dexmedetomidine turn down norepinephrine release', STORM.slice(0, 3).concat([['$ locus coeruleus', 'Norepinephrine source: these drugs quiet it']])),
    morP: E('Morphine blunts a storm set off by pain', STORM),
    psh: E('The brakes on the sympathetic system are cut, so it fires in storms', STORM),
    // ---- myasthenia
    fvcM: E('The breathing muscles are measured, because the eyes and throat warn late', MG, {v: 'b'}),
    stopM: E('Many drugs block the nerve-to-muscle signal further', MG, {v: 'b'}),
    bipapM: E('The mask rests muscles that tire with every breath', MG, {v: 'b'}),
    intubM: E('The tube goes in before the breathing muscles give out', MG, {v: 'b'}),
    plexM: E('Plasma exchange removes the antibody that blocks the receptor on the muscle', MG, {v: 'b'}),
    ivigM: E('IVIG neutralizes the antibody', MG, {v: 'b'}),
    // ---- Guillain-Barre
    fvcG: E('Breathing is measured every few hours: the weakness climbs', GBS, {v: 'b'}),
    lpG: E('CSF bathes the inflamed nerve roots: protein leaks in, cells do not', GBS, {v: 'b'}),
    ivigG: E('IVIG stops the antibody attack on myelin', GBS, {v: 'b'}),
    plexG: E('Plasma exchange removes the antibodies', GBS, {v: 'b'}),
    intubG: E('The tube goes in before the breathing muscles give out', GBS, {v: 'b'}),
    autoG: E('The vagus and sympathetic nerves misfire: pulse and pressure swing', GBS, {v: 'b'}),
    // ---- carbon monoxide
    o2CO: E('100% oxygen pushes CO off hemoglobin: half is gone in about 75 minutes', CO),
    cohb: E('The level proves the exposure but does not predict the damage', CO),
    ecgCO: E('The heart needs as much oxygen as these parts of the brain', CO),
    hboCO: E('Oxygen under pressure clears CO in about 20 minutes', CO),
    srcCO: E('The source is found before anyone goes back', CO),
    // ---- seizures
    aed: E('An anti-seizure drug calms the membranes so the focus cannot recruit its neighbors', SEIZ),
    benz: E('A benzodiazepine boosts GABA, the brain\'s brake, within minutes', SEIZ),
    aed2: E('A loading dose of a second drug keeps the seizure from coming back', SEIZ),
    anes: E('Anesthetic doses silence the cortex; EEG shows when', SEIZ),
    ceeg: E('Scalp wires read the cortex underneath: after the shaking stops, about half are still seizing', [['$ precentral gyrus', 'Electrodes sit over every lobe', 'Cortex under the electrodes'], ['$ superior temporal gyrus', 'Temporal seizures often show no movement', 'Temporal lobe'], ['$ occipital lobe', 'Covered too']], {v: 'w'}),
    eegD: E('EEG tells a silent seizure from the normal drowsy period afterward', [['$ precentral gyrus', 'Electrodes sit over every lobe', 'Cortex under the electrodes'], ['$ superior temporal gyrus', 'Temporal seizures often show no movement', 'Temporal lobe'], ['$ superior frontal gyrus', 'Frontal seizures can look like confusion', 'Frontal lobe']], {v: 'w'}),
    glu: E('Low sugar is a cause of seizures that can be fixed in a minute', SEIZ.slice(1)),
    // ---- infection
    abx: S => S.kind === 'tbi' ? E('Antibiotics cover the torn coverings: a way in for germs from the scalp', [['Dura mater', 'Torn under the fracture: the barrier is open'], ['Subarachnoid space', 'Where an infection would spread'], LES('Bone fragments and dirt pushed in', 'Fracture')]) : E('High-dose antibiotics cross the inflamed meninges into the CSF', MEN),
    cult: E('The germ is caught in the blood before the first dose, without delaying it', MEN),
    drop: E('This one protects staff and family: the germ spreads by droplets', MEN),
    dex: S => S.kind === 'tumor' ? E('The steroid seals leaky tumor vessels: the swelling settles over days', PRESS) : S.type && S.type !== 'bmen' ? E('The steroid calms inflammation and swelling', PRESS) : E('Dexamethasone with the first dose blunts the inflammation that causes deafness', MEN),
    ct: E('The scan looks for a mass or swelling that would make a spinal tap unsafe', [['$ lateral ventricle', 'Size and shape'], ['Third ventricle', 'On the midline, or pushed?'], ['Fourth ventricle', 'Open, or squeezed shut?'], ['Suprasellar cistern', 'CSF spaces at the base: open or wiped out', 'Basal cisterns']]),
    ctHd: E('A scan is for the patients who may have a bleed, a mass or swelling', [['$ lateral ventricle', 'Size and shape'], ['Third ventricle', 'On the midline, or pushed?'], ['Subdural space', 'Blood here after a fall'], ['Suprasellar cistern', 'Open or wiped out', 'Basal cisterns']]),
    mri: byType({hsv: E('MRI shows the inner temporal lobes lit up', HSV), pres: E('MRI shows swelling at the back of the brain that can clear completely', PRES), ods: E('MRI shows the damage in the center of the pons; it can lag behind the symptoms by days to weeks', ODS)}, E('MRI shows which tissue is involved', [LES('Seen in detail on MRI', 'Affected area'), ['$ lateral ventricle', 'Size and shape'], ['Third ventricle', 'On the midline, or pushed?']])),
    acy: E('Acyclovir reaches the temporal lobes, where the herpes virus is copying itself', HSV),
    // ---- tumors and the pituitary
    resect: E('The tumor is taken out and the brain relaxes back', [LES('Removed', 'Tumor'), ['$ lateral ventricle', 'Opens up again']]),
    tss: E('The tumor is reached through the nose and the sphenoid sinus', [['Pituitary gland', 'The tumor sits here'], ['Sella turcica', 'Opened from below, through the nose'], ['Optic nerves and chiasm', 'Pressure comes off: side vision returns'], ['Pituitary stalk', 'Kept intact']], {v: 'b'}),
    hc: E('Hydrocortisone replaces the cortisol that the injured pituitary can no longer order', [['Pituitary gland', 'Not making ACTH, so no cortisol'], ['Hypothalamus', 'Sends the orders to the pituitary'], ['Optic nerves and chiasm', 'Pressed from below: loss of side vision'], ['Pituitary stalk', 'Carries the orders down']], {v: 'b'}),
    rt: E('Radiation and temozolomide slow the regrowth at the edge of the cavity', [LES('Tumor cells left in the rim', 'Tumor bed')]),
    srs: E('Many weak beams meet at the tumor: one high dose, little to the brain around it', [LES('All beams cross here', 'Tumor')]),
    wbrt: E('The whole brain is treated, with the hippocampi shielded to protect memory', [['$ hippocampus', 'Shielded'], ['~ hippocampus', 'Shielded'], LES('Treated, along with seeds too small to see', 'Tumor')]),
    sys: E('Targeted and immune drugs reach the tumor through its leaky vessels', [LES('Shrinks if it carries the target', 'Tumor')]),
    vora: E('Vorasidenib blocks the mutant IDH enzyme that drives the tumor', [LES('Growth slows', 'Tumor')]),
    vps: E('A valve and tube carry CSF from the ventricle to the abdomen', [['Right lateral ventricle', 'Catheter tip'], ['Third ventricle', 'Shrinks back'], ['$ corona radiata', 'Leg fibers are no longer stretched']]),
    // ---- dementia and movement
    ache: byType({dlb: E('Donepezil works well here: the acetylcholine loss is greater than in Alzheimer disease', DLB), vad: E('Donepezil helps a little, mostly when Alzheimer changes are mixed in', SVD)}, E('Donepezil keeps acetylcholine working longer at the synapses that remain', ALZ)),
    rivas: byType({ad: E('Rivastigmine keeps acetylcholine working longer at the synapses that remain', ALZ)}, E('Rivastigmine helps attention and hallucinations: the acetylcholine loss is greatest here', DLB)),
    mem: E('Memantine shields neurons from a constant glutamate leak', ALZ),
    abeta: E('Antibodies clear amyloid plaques; swelling or tiny bleeds can follow', ALZ),
    ex: byType({ftd: E('Exercise, company and routine protect the networks that are left', FTD), vad: E('Exercise and risk control protect the small deep arteries', SVD), pd: E('Exercise keeps the movement circuits working longer', PD), dlb: E('Exercise keeps the movement circuits working longer', PD), ms: E('Exercise builds reserve and eases fatigue', MS), hd: E('Exercise and routine help movement and mood', HD)}, E('Exercise, hearing and blood pressure control protect the networks that are left', ALZ)),
    ssri: byType({hd: E('An SSRI treats the low mood and irritability that come with the disease', [['$ caudate nucleus', 'Shrinks: mood and behavior circuits run through here'], ['$ superior frontal gyrus', 'Loses its input from the caudate', 'Frontal cortex'], ['Midbrain', 'Serotonin source (raphe nuclei)', 'Raphe nuclei']])}, E('An SSRI eases compulsions and irritability', FTD)),
    vrf: E('Blood pressure control is the strongest lever for the small deep arteries', SVD, {art: 1}),
    ldopa: E('Levodopa is turned into dopamine in the striatum', PD),
    dbs: E('A thin wire delivers steady pulses that override the faulty signal', PD),
    vmat: E('The drug lowers dopamine release, so the extra movements calm', HD),
    ster: E('High-dose steroid closes the blood-brain barrier and shortens the relapse', MS),
    dmt: E('B cells are removed, so new plaques stop forming', MS),
    // ---- alcohol withdrawal and delirium
    ciwaS: E('The score tracks an overactive brain with its brake missing', AWD),
    thiam: E('Thiamine lets neurons burn glucose: it is given before any sugar', WERN),
    glucoseD: E('Sugar without thiamine can tip these areas into Wernicke encephalopathy', WERN),
    benzoLoad: E('A benzodiazepine stands in for the missing alcohol at the GABA receptor', AWD),
    phenob: E('Phenobarbital holds the GABA channel open when benzodiazepines are not enough', AWD),
    dexmed: E('Dexmedetomidine quiets the norepinephrine surge, but does not prevent seizures', AWD),
    mgk: E('Low magnesium and potassium make seizures and dangerous heart rhythms more likely', AWD),
    rassS: E('The target is awake and calm: deep sedation hides the exam and prolongs delirium', DELIR),
    camS: E('The test looks for inattention, the core of delirium', DELIR),
    painD: E('Untreated pain is a common cause of agitation', DELIR),
    stopDel: E('Some drugs cause delirium by blocking acetylcholine or boosting GABA', DELIR),
    treatCause: E('Delirium is a sign that something else is wrong: find it', DELIR),
    mobilD: E('Waking and moving by day rebuilds the normal rhythm', DELIR),
    sleepD: E('Protected sleep at night lets the brain reset', DELIR),
    reorient: E('Glasses, hearing aids and a clock give the brain its bearings', DELIR),
    haloD: E('Haloperidol is only for dangerous agitation: it does not shorten delirium', DELIR),
    // ---- other
    ac: E('Heparin stops the clot spreading while the body reopens the vein', [['Superior sagittal sinus', 'Clot here backs blood up into the brain'], ['$ transverse sinus', 'A common site too'], ['$ sigmoid sinus', 'The way out to the jugular vein'], LES('Congested, swollen, sometimes bleeding', 'Congested brain')], {v: 'v'}),
    rtp: E('A second hit before recovery is the danger: rest, then a graded return', [['Corpus callosum', 'Long fibers stretch when the head spins'], ['Midbrain', 'Arousal network: the brief blackout'], ['$ superior frontal gyrus', 'Attention and speed of thinking', 'Frontal cortex'], ['Vermis', 'Balance']]),
    stop: E('The vessel lining recovers once the trigger is removed', PRES),
    mag: E('Magnesium stops and prevents eclamptic seizures', PRES),
    clamp: E('Desmopressin and water hold the rise to the safe limit', ODS),
    relower: E('If the sodium overshoots, it is brought back down', ODS),
    sup: E('Supportive care while the myelin recovers over weeks to months', ODS),
    prereq: E('Drugs, cold and low pressure can copy a brainstem that has stopped: they are excluded first', BD, {v: 'b'}),
    exam: E('Every brainstem reflex is tested, from the midbrain down to the medulla', BD, {v: 'b'}),
    apnea: E('CO₂ is allowed to rise to 60 with no breath taken: the medulla is not working', BD, {v: 'b'}),
    anc: E('A flow study shows whether any blood still enters the brain', [['$ internal carotid artery', 'Contrast stops at the skull base'], ['Basilar artery (upper)', 'No filling', 'Basilar artery'], ['$ MCA M1', 'No filling', 'Middle cerebral artery'], ['Superior sagittal sinus', 'No venous return']], {v: 'a'}),
    ddavp: E('Desmopressin or vasopressin replaces the hormone the pituitary no longer releases', BD, {v: 'b'}),
    press: E('Without brainstem tone the vessels relax: vasopressin holds the pressure', BD, {v: 'b'}),
    opo: E('The call is made early, by someone outside the treating team', BD, {v: 'b'}),
    // ---- bleed and shift cases (cases7.js)
    flat: E('Flat or head down, with fluids: the brain is pushed back out from inside', [LES('Scalp sunken by air pressure', 'Sunken flap'), ['Midbrain', 'Squeezed as the brain sinks: drowsy'], ['Third ventricle', 'Pushed past the midline']]),
    cplasty: E('The bone goes back: the brain is protected and the pressure is equal again', [['$ frontotemporoparietal bone', 'Bone or implant fixed back', 'Bone flap'], LES('Protected again', 'Brain under the flap')], {v: 'w'}),
    mma7: E('Blocking the artery that feeds the membranes lets the collection dry up', [['$ middle meningeal artery', 'Feeds the leaky membranes around the blood'], ['$ external carotid artery', 'The way in for the catheter'], LES('Slowly reabsorbed', 'Old subdural blood')], {v: 'a'}),
    dsa7: E('The angiogram looks for a hidden aneurysm in the back circulation', [['Basilar artery (upper)', 'Tip and branches checked closely', 'Basilar artery'], ['$ PCA P1', 'Checked', 'Posterior cerebral artery'], ['Interpeduncular cistern', 'Where the blood sits'], ['Midbrain', 'The blood lies in front of it']], {v: 'a'}),
    mri7: E('MRI shows old tiny bleeds and iron on the surface: amyloid in the vessel walls', [LES('Blood in one groove of the surface', 'Convexity bleed'), ['$ postcentral gyrus', 'Spreading tingling starts here', 'Sensory cortex'], ['$ occipital lobe', 'Amyloid favors the back of the brain']], {v: 'w'}),
    // ---- the newest emergency cases (cases8.js): each treatment gets its own parts
    csfV: E('CSF is drawn from the drain: more white cells and less glucose each day mean infection', VENT),
    abxV: E('The antibiotics have to reach the infected CSF inside the ventricles', VENT),
    swapV: E('The infected drain comes out: germs live in a film on the plastic, out of reach of antibiotics', [['Right lateral ventricle', 'Old drain out'], ['Left lateral ventricle', 'New drain at a clean site'], ['Third ventricle', 'Still needs draining']]),
    ivtV: E('The antibiotic goes straight into the ventricle and spreads with the CSF', VENT),
    pcrT: E('A large sample of CSF is needed: the germs are few and sit in the exudate at the base', TBM, {v: 'b'}),
    ripe: E('Four drugs reach the thick exudate at the base of the brain', TBM, {v: 'b'}),
    dexT: E('Dexamethasone calms the exudate that strangles nerves and arteries at the base', TBM, {v: 'b'}),
    drainT: E('The exudate blocks the way out for CSF: a drain or shunt relieves the ventricles', [['$ lateral ventricle', 'Enlarged'], ['Third ventricle', 'Enlarged'], ['Fourth ventricle', 'Its outlets are blocked by exudate'], ['Interpeduncular cistern', 'Where the exudate sits']]),
    cragC: E('The antigen test finds the capsule of the yeast in blood and CSF within minutes', CRYPT),
    amphoC: E('Amphotericin and flucytosine kill the yeast in the CSF', CRYPT),
    lpC: E('Removing CSF every day brings the pressure down: the yeast capsule clogs the outflow', CRYPT),
    pyrT: E('The drugs starve the parasite of folate: the abscesses shrink within 2 weeks', TOXO),
    mriT: E('If the spots have not shrunk by 2 weeks, it is probably lymphoma: biopsy', TOXO),
    artT: E('HIV treatment rebuilds the immune system that keeps the parasite asleep in its cysts', TOXO),
    craniE: E('Pus over the hemisphere and along the midline is washed out through a wide opening', SDE),
    abxE: E('The antibiotics cover the germs of the sinuses and mouth', SDE),
    obsY: E('The fluid is watched: most of it is taken up again over weeks', HYG),
    mriY: E('MRI tells clear fluid from old blood and from pus', HYG),
    holdY: E('Stretched bridging veins bleed more easily on a blood thinner', HYG),
    burrY: E('One small hole lets the clear fluid out and the brain comes back to the skull', HYG),
    dsaC: E('The angiogram is clean: blood moves through the caverns too slowly to show', CAVM, {art: 1}),
    obsC: E('Watching is often right: the bleed is small and at low pressure', CAVM),
    resC: E('The malformation comes out, with its iron-stained rim where that is safe', CAVM),
    dsaD: E('The angiogram shows which arteries feed the fistula and whether blood runs backward into brain veins', DAVF, {v: 'v'}),
    embD: E('Liquid embolic fills the connection between the arteries and the sinus wall', DAVF, {v: 'v'}),
    surD: E('The vein carrying arterial blood is cut where it leaves the dura', DAVF, {v: 'v'}),
    biopL: E('A needle takes a core of the mass: steroids first can melt it and hide the diagnosis', PCNSL),
    workL: E('The search for lymphoma elsewhere: the eyes, the CSF and the rest of the body', PCNSL),
    dexL: E('Steroids kill lymphoma cells within days, so the mass can vanish before it is named', PCNSL),
    mtxL: E('High-dose methotrexate crosses into the brain and the CSF', PCNSL),
    ritL: E('Rituximab tags the B cells of the lymphoma for destruction', PCNSL),
    csfA: E('CSF and antibody tests separate ADEM from an infection', ADEM),
    acyA: E('Infection is covered until the tests are back: on day 1 the two can look the same', ADEM),
    ivmpA: E('High-dose steroid calms the attack on myelin in many places at once', ADEM),
    ivigA: E('IVIG for the child who does not respond to the steroid', ADEM),
    plexA: E('Plasma exchange removes the antibodies in the severe case', ADEM),
  };
})();
