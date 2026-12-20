// Deep anatomy and physiology for the lung and ventilator simulator: extra topics merged into window.ORGAN_PARTS (read by organparts.js).
// Part: [name, what and where, what it does, clinical, image search, numbers]. kind:'phys' topics list under "Physiology: how it works".
(() => {
const D = window.ORGAN_PARTS = window.ORGAN_PARTS || {};
const add = (k, o) => { if (D[k]) D[k].groups.push(...o.groups); else D[k] = o; };
const p = (n, w, d, c, v) => [n, w, d, c, '', v || ''];

add('Mediastinum', {aka: ['Mediastinum', 'Mediastinal', 'Thymus', 'Lymph node stations'],
 sum: 'The central chest compartment between the pleural sacs, holding heart, great vessels, airway, oesophagus, nerves, thymus and lymph nodes.',
 groups: [
 ['Compartments', [
  p('Superior mediastinum', 'Above a plane from the sternal angle to the T4/T5 disc.', 'Holds the aortic arch and branches, brachiocephalic veins, upper SVC, trachea, oesophagus, thymus, phrenic and vagus nerves, thoracic duct.', 'Widened mediastinum on chest X-ray after deceleration trauma suggests aortic injury: CT angiogram.'),
  p('Anterior (prevascular) mediastinum', 'Behind the sternum, in front of the pericardium.', 'Thymus, fat, lymph nodes.', 'The "four Ts" of anterior masses: thymoma, teratoma (germ cell), thyroid (retrosternal goitre), terrible lymphoma. Big masses can collapse the airway during induction of anaesthesia.'),
  p('Middle (visceral) mediastinum', 'Pericardium and its contents with the tracheal bifurcation, main bronchi and hilar nodes.', 'Heart, roots of great vessels, phrenic nerves.', 'Hilar and subcarinal nodes in sarcoidosis, TB, lymphoma and lung cancer staging.'),
  p('Posterior (paravertebral) mediastinum', 'Behind the pericardium in front of the spine.', 'Descending aorta, oesophagus, azygos system, thoracic duct, sympathetic chains.', 'Neurogenic tumours; oesophageal rupture (Boerhaave) causes mediastinitis with pneumomediastinum.'),
 ]],
 ['Nodes, nerves and ducts', [
  p('Mediastinal lymph node stations', 'Numbered stations (IASLC): 2 and 4 paratracheal, 5 and 6 aortic, 7 subcarinal, 8 and 9 paraoesophageal and pulmonary ligament, 10 to 14 hilar and intrapulmonary.', 'Drain the lungs and oesophagus.', 'Lung cancer N staging: N1 hilar same side, N2 mediastinal same side or subcarinal, N3 opposite side or supraclavicular. EBUS samples stations 2, 4, 7, 10, 11.'),
  p('Phrenic nerves', 'C3, C4, C5 ("keeps the diaphragm alive"), over scalenus anterior, then in front of the lung root on the pericardium.', 'Sole motor supply of the diaphragm; sensation of central diaphragm and pericardium.', 'Cord injury above C3 needs ventilation; C3 to C5 may need it. Interscalene block paralyses the same-side hemidiaphragm. Diaphragmatic irritation refers pain to the shoulder tip.'),
  p('Thoracic duct', 'From the cisterna chyli at L1 to L2 up through the aortic hiatus, crosses right to left at about T5, empties at the left subclavian-internal jugular junction.', 'Carries lymph and absorbed fat from most of the body.', 'Injury causes chylothorax: milky pleural fluid with triglycerides over 1.24 mmol/L (110 mg/dL). Left-sided central line placement risk.', 'Flow about 1.5 to 2.5 L/day'),
 ]],
 ]});

// ---------------- physiology ----------------
add('Lung volumes and capacities', {kind: 'phys', aka: ['Lung volumes', 'Tidal volume', 'FRC', 'Vital capacity', 'Spirometry', 'FEV1'],
 sum: 'The volumes your lungs move and hold. Restriction shrinks them; obstruction traps air and slows emptying.',
 groups: [
 ['Volumes', [
  p('Tidal volume', 'Air moved in a normal breath.', 'Ventilates the alveoli after filling the dead space.', 'Lung-protective ventilation uses 6 mL/kg predicted body weight (from height and sex, not actual weight).', 'About 500 mL, 6 to 8 mL/kg'),
  p('Functional residual capacity (FRC)', 'Volume left at the end of a quiet breath, where lung recoil inwards balances chest wall spring outwards.', 'Oxygen reservoir between breaths; keeps small airways open.', 'FRC falls when lying flat, with obesity, pregnancy, anaesthesia and abdominal distension, so desaturation during intubation is faster. PEEP and sitting up restore it. Preoxygenation fills the FRC with oxygen.', 'About 2.5 to 3 L upright, about 20 percent less supine'),
  p('Residual volume', 'Air left after maximal exhalation.', 'Keeps alveoli from collapsing.', 'Raised in obstructive disease (air trapping, hyperinflation).', 'About 1.2 L'),
  p('Total lung capacity and vital capacity', 'TLC = all air after maximal inspiration; VC = TLC minus RV.', 'Define restriction.', 'TLC under 80 percent predicted is restriction. In Guillain-Barre or myasthenia, VC under 20 mL/kg (or a fall of 30 percent) predicts ventilatory failure: "20/30/40 rule" with NIF weaker than minus 30 and PEF under 40.', 'TLC about 6 L; VC about 4.5 L'),
  p('FEV1 and FEV1/FVC', 'Air blown out in the first second of a forced breath and its ratio to the whole forced breath.', 'Measures airflow obstruction.', 'Ratio under 0.70 (or lower limit of normal) after bronchodilator = obstruction (COPD). Normal ratio with low FVC suggests restriction.', 'FEV1/FVC normally about 0.75 to 0.85'),
 ]],
 ]});

add('Breathing mechanics', {kind: 'phys', aka: ['Compliance', 'Airway resistance', 'Work of breathing', 'Pleural pressure', 'Time constant'],
 sum: 'Breathing is a pump moving air against elastic recoil and airway resistance. The ventilator shows you both.',
 groups: [
 ['Pressures', [
  p('Pleural (intrapleural) pressure', 'Pressure in the thin fluid layer between pleurae, negative at rest because lung and chest wall pull apart.', 'Keeps lungs inflated; becomes more negative on inspiration.', 'Pneumothorax: pleural pressure reaches atmospheric and the lung collapses; tension pneumothorax pushes it positive and cuts venous return.', 'About minus 5 cmH2O at FRC, minus 8 at end inspiration'),
  p('Transpulmonary pressure', 'Alveolar minus pleural pressure.', 'The true stretching pressure on the lung.', 'Oesophageal balloon estimates pleural pressure in obese or high-abdominal-pressure patients to set PEEP. Strong patient effort on the ventilator can cause injury despite normal airway pressures (P-SILI).'),
  p('Plateau pressure', 'Airway pressure measured during an inspiratory hold with no flow.', 'Reflects alveolar pressure and lung plus chest wall stiffness.', 'Keep plateau at or under 30 cmH2O in ARDS to limit volutrauma.', 'Target 30 cmH2O or less'),
  p('Driving pressure', 'Plateau pressure minus PEEP (= tidal volume / compliance).', 'Strain on the open lung each breath.', 'Driving pressure over 15 cmH2O is linked to higher mortality in ARDS.', 'Target under 15 cmH2O'),
 ]],
 ['Compliance and resistance', [
  p('Lung compliance', 'Change in volume for a change in pressure; stiffness is the opposite.', 'Elastic recoil from elastin and, mainly, surface tension.', 'Low in ARDS, fibrosis, oedema, pneumonia, atelectasis, obesity (chest wall); high in emphysema. Static compliance = VT / (plateau minus PEEP).', 'Respiratory system compliance about 60 to 100 mL/cmH2O; under 40 in ARDS'),
  p('Airway resistance', 'Pressure needed to drive flow, mainly in medium-sized bronchi (small airways contribute little when healthy because there are so many in parallel).', 'Opposes airflow.', 'A large peak-to-plateau gap (over about 5 to 10 cmH2O) means high resistance: bronchospasm, secretions, kinked or small tube. High peak with high plateau means stiff lung or chest wall.', 'About 1 to 2 cmH2O/L/s; intubated 5 to 10'),
  p('Time constant', 'Resistance x compliance; the time a lung unit needs to fill or empty about 63 percent.', 'Lungs need about 3 to 5 time constants to empty.', 'Long time constants in asthma and COPD cause gas trapping and auto-PEEP: lower rate, shorter inspiration, longer expiration; disconnect and press the chest if haemodynamically compromised.'),
  p('Work of breathing', 'Energy to overcome elastic and resistive loads.', 'Normally under 5 percent of total oxygen use.', 'Can reach 25 to 50 percent in respiratory distress, stealing cardiac output from other organs; ventilation rests the muscles. Signs: accessory muscle use, paradoxical abdomen, rapid shallow breathing (RSBI over 105 predicts weaning failure).'),
  p('Surface tension and Laplace in alveoli', 'Pressure needed to keep a bubble open = 2 x tension / radius.', 'Without surfactant small alveoli would empty into big ones.', 'Neonatal respiratory distress syndrome and ARDS involve surfactant loss; exogenous surfactant helps neonates.'),
 ]],
 ]});

add('Ventilation, perfusion and gas exchange', {kind: 'phys', aka: ['V/Q', 'Shunt', 'Dead space', 'A-a gradient', 'Alveolar gas equation', 'Hypoxaemia'],
 sum: 'Oxygen gets in only where air and blood meet. Most low oxygen in the ICU is a mismatch between the two.',
 groups: [
 ['Matching', [
  p('Ventilation-perfusion ratio', 'Alveolar ventilation (about 4 L/min) over blood flow (about 5 L/min).', 'Best gas exchange when matched; apex has high V/Q, base low V/Q upright.', 'Low V/Q (pneumonia, oedema, atelectasis) causes hypoxaemia that improves with oxygen.', 'Whole-lung V/Q about 0.8'),
  p('Shunt', 'Blood passing unventilated alveoli (V/Q = 0) or anatomical right-to-left paths.', 'Adds venous blood to arterial blood.', 'Hypoxaemia barely improves with 100 percent oxygen when the shunt is large; needs recruitment (PEEP, prone position) or treatment of the cause.', 'Normal physiological shunt 2 to 5 percent'),
  p('Dead space', 'Ventilation that does no gas exchange: anatomical (airways) plus alveolar (ventilated, not perfused).', 'Wasted breathing.', 'Rises in PE, low cardiac output, high PEEP overdistension and ARDS; raises PaCO2 and the gap between PaCO2 and end-tidal CO2. VD/VT over 0.6 in ARDS predicts mortality.', 'Anatomical about 2 mL/kg (150 mL); VD/VT 0.2 to 0.35'),
  p('Hypoxic pulmonary vasoconstriction', 'Pulmonary arterioles constrict when alveolar oxygen is low.', 'Diverts blood to better-ventilated lung.', 'Vasodilators (nitroprusside, nicardipine) and sepsis blunt it and can worsen hypoxaemia. Chronic global hypoxia causes pulmonary hypertension.'),
  p('West zones', 'Zone 1: alveolar pressure above arterial (no flow); zone 2: arterial above alveolar above venous; zone 3: both above alveolar.', 'Explains gravity-dependent perfusion.', 'Hypovolaemia and high PEEP enlarge zone 1 (dead space). A PA catheter tip must sit in zone 3 for wedge pressure to reflect left atrial pressure.'),
 ]],
 ['Numbers at the bedside', [
  p('Alveolar gas equation', 'PAO2 = FiO2 x (Patm minus 47) minus PaCO2 / 0.8.', 'Predicts alveolar oxygen.', 'On room air at sea level: 0.21 x 713 minus 40/0.8 is about 100 mmHg. Hypoventilation lowers PAO2 even with normal lungs.', 'PAO2 about 100 mmHg on air'),
  p('A-a gradient', 'Alveolar oxygen minus arterial oxygen.', 'Separates lung problems from pure hypoventilation.', 'Normal gradient with hypoxaemia: hypoventilation (opioids, neuromuscular weakness) or high altitude. Raised gradient: V/Q mismatch, shunt or diffusion problem.', 'Normal about age/4 + 4 mmHg (under 10 to 20)'),
  p('PaO2/FiO2 ratio', 'Arterial oxygen divided by inspired oxygen fraction.', 'Quick severity score for oxygenation.', 'Berlin ARDS: mild 200 to 300, moderate 100 to 200, severe under 100 on PEEP at least 5. Prone positioning when under 150. SpO2/FiO2 can substitute.', 'Normal about 400 to 500'),
  p('Diffusion across the barrier', 'Fick law: flow proportional to area x pressure difference / thickness. CO2 diffuses about 20 times faster than O2.', 'Equilibrium in about 0.25 s of the 0.75 s that blood spends in the capillary.', 'Thickened barrier (fibrosis) causes desaturation on exercise when transit time shortens. DLCO falls in fibrosis, emphysema, anaemia, pulmonary vascular disease.'),
  p('Causes of hypoxaemia', 'Five mechanisms: low inspired oxygen, hypoventilation, V/Q mismatch, shunt, diffusion limitation.', 'A framework to find the cause.', 'Check the A-a gradient and response to oxygen: shunt responds poorly. Low mixed venous oxygen (low cardiac output, anaemia) worsens any shunt.'),
 ]],
 ]});

add('Control of breathing', {kind: 'phys', aka: ['Respiratory centre', 'Chemoreceptors', 'Hypoxic drive', 'Breathing pattern'],
 sum: 'The brainstem sets rhythm, chemoreceptors set the size of breathing, and the cortex can override for a while.',
 groups: [
 ['Centres and sensors', [
  p('Medullary respiratory centres', 'Pre-Botzinger complex (rhythm), dorsal respiratory group (inspiration), ventral respiratory group (active expiration).', 'Generate automatic breathing.', 'Medullary compression from tonsillar herniation causes apnoea. Opioids act on mu receptors in the pre-Botzinger complex: slow deep breathing then apnoea.'),
  p('Pontine centres', 'Pneumotaxic (parabrachial) and apneustic areas.', 'Smooth the switch between inspiration and expiration.', 'Pontine lesions cause apneustic breathing (long inspiratory pauses).'),
  p('Central chemoreceptors', 'Ventral medulla surface, sensing CSF pH (driven by PaCO2).', 'About 70 to 80 percent of the response to CO2.', 'Ventilation rises 2 to 3 L/min for each 1 mmHg rise in PaCO2. Chronic CO2 retention blunts this as CSF bicarbonate rises.'),
  p('Peripheral chemoreceptors', 'Carotid bodies (IX) and aortic bodies (X); glomus cells sense oxygen.', 'Fast response to low PaO2, high CO2 and acidosis.', 'Strong response only when PaO2 falls below about 60 mmHg. Drive acidosis-induced Kussmaul breathing in DKA. Target SpO2 88 to 92 percent in chronic CO2 retainers, mostly because of V/Q and Haldane effects, not only "hypoxic drive".'),
  p('Lung and chest wall receptors', 'Stretch receptors (Hering-Breuer), irritant receptors, J receptors in the alveolar walls.', 'Limit inflation, trigger cough, cause rapid shallow breathing.', 'J receptor stimulation by oedema causes the breathlessness of pulmonary oedema.'),
 ]],
 ['Abnormal patterns', [
  p('Cheyne-Stokes breathing', 'Waxing and waning breaths with central apnoeas.', 'Delay between lungs and chemoreceptors causes overshoot.', 'Heart failure (long circulation time), bilateral hemispheric lesions, opioids, altitude.'),
  p('Kussmaul breathing', 'Deep, regular, fast breaths.', 'Blows off CO2 to compensate for metabolic acidosis.', 'DKA, lactic acidosis, uraemia, toxic alcohols. Match the ventilator minute volume if intubating, or pH falls dangerously.'),
  p('Ataxic (Biot) breathing', 'Irregular breaths and pauses with no pattern.', 'Damaged medullary rhythm generator.', 'Pre-terminal sign in brainstem compression.'),
 ]],
 ]});

add('Heart-lung interactions on the ventilator', {kind: 'phys', aka: ['Positive pressure ventilation', 'PEEP effects', 'Auto-PEEP', 'Pulse pressure variation'],
 sum: 'Positive pressure flips normal breathing physiology: inspiration now squeezes the heart instead of sucking blood in.',
 groups: [
 ['Effects', [
  p('Right heart preload', 'Positive pressure raises pleural and right atrial pressure.', 'Less venous return, especially when hypovolaemic.', 'Hypotension right after intubation: sedation plus positive pressure plus low volume. Give fluid or pressor ready, lower PEEP or rate if severe.'),
  p('Right heart afterload', 'Lung volume above FRC stretches alveolar vessels and raises PVR; below FRC, extra-alveolar vessels kink.', 'PVR is lowest at FRC.', 'High PEEP or overdistension can push a weak RV into failure (acute cor pulmonale): watch RV size on echo, limit driving pressure, avoid hypercapnia and hypoxia.'),
  p('Left heart afterload', 'Positive pleural pressure helps the LV eject (lowers transmural pressure).', 'Reduces LV afterload.', 'CPAP and PEEP help cardiogenic pulmonary oedema; removing them at extubation can unmask failure (weaning-induced pulmonary oedema).'),
  p('Pulse pressure and stroke volume variation', 'Cyclic changes in stroke volume with each ventilator breath.', 'Larger variation means the heart is preload responsive.', 'Only valid with controlled ventilation, VT at least 8 mL/kg, sinus rhythm, closed chest; otherwise use passive leg raise.', 'PPV over 12 to 13 percent suggests fluid responsiveness'),
  p('Auto-PEEP (intrinsic PEEP)', 'Alveolar pressure left at end expiration because the next breath starts before emptying.', 'Gas trapping and hyperinflation.', 'Hypotension, missed triggers and barotrauma in asthma and COPD. Measure with an expiratory hold. Treat: lower rate, lower VT, longer expiratory time, bronchodilators.'),
 ]],
 ]});

add('Lung defences and non-breathing functions', {kind: 'phys', aka: ['Mucociliary clearance', 'Cough', 'ACE in lung', 'Lung defence'],
 sum: 'The lungs filter 10,000 litres of air a day and all the cardiac output, so they defend and process as well as exchange gas.',
 groups: [
 ['Defence', [
  p('Mucociliary escalator', 'Cilia beat in a thin watery layer under a mucus blanket, moving it towards the larynx.', 'Clears trapped particles and microbes.', 'Smoking, dry gas, intubation and cystic fibrosis impair clearance; humidify ventilator gas and suction as needed.', 'Mucus moves about 1 to 2 cm/min; cilia beat 10 to 20 times per second'),
  p('Cough reflex', 'Irritant receptors in larynx, trachea and carina; vagal afferents; deep breath, glottis closure, forceful expiration.', 'Expels secretions and foreign material.', 'Peak cough flow under 160 L/min (or under 60 L/min on the ventilator) predicts extubation failure from secretion retention.'),
  p('Airway immunity', 'Secretory IgA, defensins, lysozyme, surfactant proteins A and D, alveolar macrophages, BALT.', 'Kill and clear microbes.', 'Ventilator-associated pneumonia follows micro-aspiration around the cuff: head of bed 30 to 45 degrees, subglottic suction, oral care.'),
 ]],
 ['Metabolic and filter roles', [
  p('Pulmonary capillary filter', 'Capillaries catch small clots, air and debris.', 'Protects the systemic circulation.', 'A PFO or lung AVM lets clots or air through: paradoxical embolism and stroke.'),
  p('Lung metabolism of vasoactive substances', 'Pulmonary endothelium holds ACE and clears serotonin, noradrenaline, bradykinin and prostaglandins.', 'Converts angiotensin I to II; inactivates bradykinin.', 'ACE inhibitors stop bradykinin breakdown: dry cough and angioedema.'),
 ]],
 ]});
})();
