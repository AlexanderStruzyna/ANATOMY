// Organ components for the lung and ventilator simulator, read by ../organparts.js. Part: [name, what and where,
// what it does, clinical, Wikimedia Commons image search (used only by tools/partsimg/fetch.py)].
window.ORGAN_PARTS = {
'Upper airway and larynx': {aka:['Larynx', 'Pharynx', 'Upper airway', 'Epiglottis', 'Vocal cords'], sum:'Warms, humidifies and filters air, protects the lower airway during swallowing and makes voice.',
 pics:[['Vocal cords on laryngoscopy', 'vocal cords laryngoscopy'], ['Larynx specimen', 'larynx anatomy specimen']],
 groups:[
 ['Nose and pharynx', [
  ['Nasal turbinates (conchae)', 'Three scroll-like bones on each lateral nasal wall covered with vascular mucosa.', 'Warm and humidify air, trap particles.', 'High-flow nasal oxygen and heated humidifiers replace this when bypassed by an ETT or trach.'],
  ['Nasopharynx', 'Behind the nose above the soft palate; adenoids and Eustachian tube openings.', 'Airway.', 'Nasopharyngeal airways sit here; avoid in basal skull fracture.'],
  ['Oropharynx', 'Behind the mouth to the epiglottis.', 'Shared air and food passage.', 'Mallampati class describes how much is visible: predicts difficult intubation.'],
  ['Vallecula', 'Pocket between tongue base and epiglottis.', 'Collects saliva before swallowing.', 'A curved (Macintosh) blade tip goes here to lift the epiglottis indirectly.'],
  ['Hypopharynx and piriform fossae', 'Gutters each side of the larynx leading to the oesophagus.', 'Channel food around the larynx.', 'Foreign bodies lodge here; the oesophagus is behind the larynx (oesophageal intubation risk).'],
 ]],
 ['Larynx', [
  ['Epiglottis', 'Leaf-shaped elastic cartilage behind the tongue base.', 'Tips back over the inlet during swallowing.', 'Epiglottitis: drooling, tripod position, stridor; secure the airway in theatre. A straight (Miller) blade lifts it directly.', 'epiglottis'],
  ['Thyroid cartilage', 'Largest cartilage, the Adam apple.', 'Shields the larynx; anchors vocal cords.', 'Landmark for cricothyroidotomy (feel down from it).'],
  ['Cricoid cartilage', 'Complete signet-ring cartilage at C6, the only complete ring in the airway.', 'Keeps the airway open.', 'Narrowest part of the child airway; cricoid pressure was used to occlude the oesophagus.'],
  ['Cricothyroid membrane', 'Between thyroid and cricoid cartilages.', 'Elastic link.', 'Emergency front-of-neck access (scalpel-bougie-tube) in "can\'t intubate, can\'t oxygenate".'],
  ['Arytenoid cartilages', 'Pyramid-shaped cartilages on the back of the cricoid.', 'Rotate to open and close the vocal cords.', 'Dislocated by traumatic intubation (hoarseness).'],
  ['Vestibular folds (false cords)', 'Folds above the true cords.', 'Protective closure.'],
  ['Vocal folds (true cords) and glottis', 'Pearly white folds over the vocalis muscle; the glottis is the gap between them.', 'Voice; close to protect the airway and build pressure for cough.', 'Narrowest part of the adult airway; post-extubation oedema causes stridor (cuff leak test, steroids). Laryngospasm.', 'vocal folds'],
  ['Recurrent laryngeal nerves', 'Vagus branches looping under the right subclavian and aortic arch.', 'Supply all intrinsic muscles except cricothyroid.', 'Injury causes hoarseness (one side) or stridor (both sides): thyroid surgery, aortic aneurysm, lung cancer.'],
 ]],
]},

'Trachea and bronchi': {aka:['Trachea', 'Bronchi', 'Main bronchus', 'Right main bronchus', 'Left main bronchus', 'Carina', 'Bronchial tree'], sum:'Conducting airways from the larynx (C6) to the terminal bronchioles: about 16 generations of branching with no gas exchange (anatomical dead space about 150 mL).',
 pics:[['Bronchoscopy of the carina', 'carina bronchoscopy'], ['Tracheal wall histology', 'trachea histology respiratory epithelium']],
 groups:[
 ['Gross parts', [
  ['Trachea', 'About 10 to 12 cm long, 2 cm wide, held open by 16 to 20 C-shaped cartilage rings with trachealis muscle behind.', 'Conducts air.', 'ETT tip should sit 3 to 5 cm above the carina (about T2 to T4 on chest X-ray). Tracheomalacia; tracheal deviation with tension pneumothorax.'],
  ['Carina', 'Ridge at the bifurcation, at T4/T5 (sternal angle).', 'Splits airflow; very sensitive cough reflex.', 'A widened carina suggests an enlarged left atrium or subcarinal nodes.', 'carina trachea bronchoscopy'],
  ['Right main bronchus', 'Shorter, wider and more vertical than the left (about 25 degrees).', 'Ventilates the right lung.', 'Aspirated objects and deep ETTs go right: right main-stem intubation, left lung collapses.'],
  ['Left main bronchus', 'Longer (about 5 cm), more horizontal, passes under the aortic arch.', 'Ventilates the left lung.', 'Left-sided double-lumen tubes are used for lung isolation because of its length.'],
  ['Lobar bronchi', '3 on the right (upper, middle, lower), 2 on the left (upper with lingula, lower).', 'Supply each lobe.', 'Right upper lobe bronchus leaves within about 2.5 cm of the carina: easily blocked by a right-sided tube.'],
  ['Segmental bronchi', '10 on the right, 8 to 10 on the left; each supplies a bronchopulmonary segment.', 'Supply segments.', 'Bronchoscopists name them (e.g. RB6, superior segment of the lower lobe) to target lavage.'],
 ]],
 ['Wall', [
  ['Respiratory epithelium', 'Pseudostratified ciliated columnar epithelium with goblet cells.', 'Mucociliary escalator moves mucus up at about 1 cm/min.', 'Smoking, dry gas and cuffed tubes paralyse cilia: retained secretions and VAP. Primary ciliary dyskinesia.', 'pseudostratified ciliated columnar epithelium'],
  ['Goblet cells and submucosal glands', 'Mucus-secreting cells and seromucous glands.', 'Trap particles and microbes.', 'Hypertrophied in chronic bronchitis (Reid index above 0.4).'],
  ['Cartilage', 'C-rings in the trachea, irregular plates in bronchi, absent in bronchioles.', 'Keep large airways open.', 'Bronchioles depend on surrounding lung traction: they collapse in emphysema (air trapping, auto-PEEP).'],
  ['Airway smooth muscle', 'Spiral bands, relatively thickest in small bronchi and bronchioles.', 'Controls airway calibre (beta-2 relaxes, M3 constricts).', 'Bronchospasm in asthma: salbutamol, ipratropium, magnesium, ketamine; high peak pressure with normal plateau on the ventilator.'],
  ['Bronchial-associated lymphoid tissue', 'Lymphoid aggregates in the wall.', 'Local immunity.'],
 ]],
 ['Small airways', [
  ['Bronchioles', 'Airways under 1 mm with no cartilage or glands; club cells replace goblet cells.', 'Conduct air and control resistance in small airways.', 'Bronchiolitis in infants (RSV); bronchiolitis obliterans after lung transplant.', 'bronchiole histology'],
  ['Terminal bronchioles', 'Last purely conducting generation (about 16).', 'End of the dead space.'],
  ['Club (Clara) cells', 'Dome-shaped non-ciliated cells.', 'Secrete surfactant-like proteins, detoxify (CYP450), act as stem cells.'],
  ['Respiratory bronchioles', 'Bronchioles with alveoli budding from their walls (generations 17 to 19).', 'Start of gas exchange.', 'Centriacinar emphysema in smokers begins here.'],
 ]],
]},

'Lungs and lobes': {aka:['Lung', 'Lungs', 'Right lung', 'Left lung', 'Upper lobe', 'Lower lobe', 'Middle lobe', 'Lingula'], sum:'The right lung has three lobes and 10 segments; the left has two lobes (with the lingula) and 8 to 10 segments. Each segment has its own bronchus and artery.',
 pics:[['Chest X-ray', 'normal chest x-ray PA'], ['Lung CT', 'normal lung CT axial'], ['Lung specimen', 'human lungs specimen']],
 groups:[
 ['Lobes and fissures', [
  ['Right upper lobe', 'Above the horizontal fissure (at the 4th costal cartilage).', 'Ventilation.', 'Reactivation TB favours apices; Pancoast tumour at the apex (Horner syndrome).'],
  ['Right middle lobe', 'Between horizontal and oblique fissures, against the right heart border.', 'Ventilation.', 'Middle lobe pneumonia blurs the right heart border (silhouette sign).'],
  ['Right lower lobe', 'Below the oblique fissure, against the diaphragm.', 'Ventilation.', 'Most aspiration goes to the right lower lobe (superior segment when supine, basal segments when upright).'],
  ['Left upper lobe and lingula', 'Above the oblique fissure; the lingula is the tongue-like lower part (homologue of the middle lobe).', 'Ventilation.', 'Lingular consolidation blurs the left heart border.'],
  ['Left lower lobe', 'Below the oblique fissure, behind the heart.', 'Ventilation.', 'Left lower lobe collapse: sail sign behind the heart, common after cardiac surgery.'],
  ['Oblique and horizontal fissures', 'Pleura-lined clefts between lobes.', 'Let lobes move independently.', 'Fluid in a fissure can mimic a mass (pseudotumour).'],
  ['Azygos lobe', 'Variant (about 1%) where the azygos vein cuts into the right upper lobe.', 'Normal variant.', 'Curved line in the right upper zone on X-ray.'],
 ]],
 ['Bronchopulmonary segments', [
  ['Right upper lobe segments', 'Apical, posterior, anterior.', 'Each is a surgical and radiological unit.'],
  ['Right middle lobe segments', 'Lateral, medial.'],
  ['Right lower lobe segments', 'Superior and four basal (medial, anterior, lateral, posterior).', 'Superior segment is the most dependent bronchus when supine: aspiration pneumonia and abscess.'],
  ['Left upper lobe segments', 'Apicoposterior, anterior, superior and inferior lingular.'],
  ['Left lower lobe segments', 'Superior and anteromedial, lateral, posterior basal.'],
  ['Segmental anatomy in practice', 'Each segment has a central bronchus and pulmonary artery branch with veins running between segments.', 'Allows segmentectomy without bleeding.', 'Positioning (good lung down vs postural drainage) uses segment anatomy.'],
 ]],
 ['Surfaces and hilum', [
  ['Hilum', 'Root of each lung: main bronchus, pulmonary artery, two pulmonary veins, bronchial vessels, nodes, nerves.', 'Gateway.', 'Hilar lymphadenopathy in sarcoidosis, TB, lymphoma and lung cancer.', 'lung hilum'],
  ['Costal, mediastinal and diaphragmatic surfaces', 'Impressions of the heart, aorta, oesophagus and ribs.', 'Shape the lung.'],
  ['Cardiac notch', 'Indent in the left lung over the heart.', 'Room for the heart.', 'Window for pericardiocentesis and echo windows.'],
 ]],
 ['Blood supply', [
  ['Pulmonary arteries', 'Follow the bronchi down to capillaries around alveoli; mean pressure about 15 mmHg.', 'Carry the whole cardiac output for gas exchange.', 'Pulmonary embolism; pulmonary hypertension above 20 mmHg mean.', 'CT pulmonary angiogram embolism'],
  ['Pulmonary veins', 'Run between segments to the left atrium.', 'Return oxygenated blood.'],
  ['Bronchial arteries', 'Small branches from the aorta supplying airway walls and pleura.', 'Nutrient supply to the lung tissue.', 'Source of most massive haemoptysis: bronchial artery embolisation.'],
  ['Hypoxic pulmonary vasoconstriction', 'Arterioles constrict in poorly ventilated areas.', 'Matches perfusion to ventilation.', 'Blunted by vasodilators (nitroprusside), sepsis and some anaesthetics: worse V/Q mismatch and hypoxaemia.'],
 ]],
]},

'Alveoli and gas exchange': {aka:['Alveoli', 'Alveolus', 'Acinus', 'Alveolar sac'], sum:'About 300 to 500 million alveoli give 50 to 100 m² of gas-exchange surface with a barrier only about 0.5 micrometres thick.',
 pics:[['Lung alveoli histology', 'lung alveoli histology'], ['Alveoli electron micrograph', 'alveoli scanning electron micrograph']],
 groups:[
 ['Structure', [
  ['Acinus', 'All the tissue beyond one terminal bronchiole: respiratory bronchioles, alveolar ducts and sacs.', 'Gas-exchange unit.', 'Panacinar emphysema in alpha-1 antitrypsin deficiency (lower lobes).'],
  ['Alveolar ducts and sacs', 'Corridors lined entirely by alveoli ending in clusters.', 'Gas exchange.'],
  ['Alveolus', 'Polygonal air space about 0.2 mm across.', 'Gas exchange by diffusion.', 'Alveoli fill with fluid, pus or blood: consolidation, shunt, hypoxaemia not fixed by oxygen alone.', 'pulmonary alveolus'],
  ['Pores of Kohn', 'Small holes between neighbouring alveoli.', 'Collateral ventilation.', 'Let bacteria spread across segments; help re-expand collapsed areas.'],
  ['Interalveolar septum', 'Thin wall with capillaries, elastic fibres and interstitium.', 'Holds the capillary network.', 'Thickened by fibrosis or oedema: poor diffusion (low DLCO).'],
  ['Blood-air barrier', 'Type I cell, fused basement membrane, capillary endothelium (about 0.5 micrometres).', 'Fast diffusion of O2 and CO2.', 'Disrupted in ARDS (protein-rich oedema); CO2 diffuses about 20 times faster than O2.', 'blood air barrier'],
 ]],
 ['Cells', [
  ['Type I pneumocytes', 'Very thin squamous cells covering about 95% of the surface.', 'Gas exchange surface.', 'Easily injured, cannot divide: injury floods alveoli (ARDS).'],
  ['Type II pneumocytes', 'Cuboidal cells with lamellar bodies, about 5% of surface but 60% of cells.', 'Make surfactant and regenerate type I cells.', 'Premature infants lack surfactant (respiratory distress syndrome): antenatal steroids, exogenous surfactant.', 'type II pneumocyte'],
  ['Alveolar macrophages (dust cells)', 'Roam the alveolar surface.', 'Clear particles and microbes.', 'Haemosiderin-laden macrophages ("heart failure cells") in chronic pulmonary oedema and haemorrhage.'],
  ['Capillary endothelium', 'Non-fenestrated endothelium in the septa.', 'Gas exchange, converts angiotensin I to II (ACE), clears serotonin and bradykinin.', 'ACE inhibitor cough from bradykinin.'],
 ]],
 ['Surfactant and mechanics', [
  ['Surfactant', 'Phospholipid (dipalmitoyl phosphatidylcholine) and proteins SP-A to SP-D.', 'Lowers surface tension so small alveoli do not collapse; raises compliance.', 'Washed out or inactivated in ARDS and drowning; PEEP keeps alveoli open.'],
  ['Elastic recoil', 'Elastin and surface tension pull the lung inward.', 'Drives passive expiration.', 'Lost in emphysema (high compliance, air trapping); increased in fibrosis (stiff lungs, high plateau pressure).'],
  ['Lymphatics', 'Start at the level of respiratory bronchioles, not in alveolar walls.', 'Drain interstitial fluid.', 'Kerley B lines on X-ray when interstitial lymphatics overflow in heart failure.'],
 ]],
]},

'Pleura and chest wall': {aka:['Pleura', 'Pleural space', 'Diaphragm', 'Chest wall', 'Ribs', 'Intercostal muscles'], sum:'Two pleural layers with a thin film of fluid couple the lungs to the chest wall; the diaphragm does about 70% of quiet breathing.',
 pics:[['Pneumothorax X-ray', 'pneumothorax chest x-ray'], ['Lung ultrasound', 'lung ultrasound B lines']],
 groups:[
 ['Pleura', [
  ['Visceral pleura', 'Covers the lung and dips into fissures; no pain fibres.', 'Slides against the parietal pleura.', 'Lung sliding on ultrasound shows the layers are touching (no pneumothorax there).', 'lung ultrasound lung sliding'],
  ['Parietal pleura', 'Lines chest wall, diaphragm and mediastinum; intercostal and phrenic nerves supply it.', 'Pain-sensitive.', 'Pleuritic pain; diaphragmatic pleura refers pain to the shoulder tip (C3 to C5).'],
  ['Pleural space and fluid', 'Potential space with about 10 to 20 mL fluid at negative pressure (about -5 cmH2O at rest).', 'Couples lung to chest wall.', 'Pneumothorax, effusion (Light criteria), empyema, haemothorax; chest drain in the safe triangle (5th intercostal space, mid-axillary line).'],
  ['Costodiaphragmatic recess', 'Lowest gutter of pleura, deepest at the back.', 'Space for lung to expand into.', 'Fluid collects here first: blunted costophrenic angle on erect X-ray; ultrasound-guided tap here.'],
  ['Pleural lymphatics (stomata)', 'Openings in the parietal pleura to lymphatics.', 'Drain pleural fluid.', 'Blocked by cancer: malignant effusion.'],
 ]],
 ['Breathing muscles', [
  ['Diaphragm', 'Dome of muscle with a central tendon; phrenic nerve C3 to C5; openings at T8 (IVC), T10 (oesophagus), T12 (aorta).', 'Main inspiratory muscle.', 'Phrenic injury elevates a hemidiaphragm; ventilator-induced diaphragm dysfunction develops within days of controlled ventilation.', 'diaphragm ultrasound'],
  ['External intercostals', 'Fibres run down and forward.', 'Raise the ribs (bucket and pump handle).'],
  ['Internal and innermost intercostals', 'Fibres at right angles to the externals; neurovascular bundle runs between internal and innermost, under each rib.', 'Forced expiration.', 'Insert needles and drains just above a rib to avoid the bundle.'],
  ['Accessory muscles', 'Sternocleidomastoid, scalenes, pectorals (inspiration); abdominals (forced expiration).', 'Extra force when breathing is hard.', 'Use of accessory muscles and paradoxical abdominal movement signal respiratory failure.'],
 ]],
]},
};
