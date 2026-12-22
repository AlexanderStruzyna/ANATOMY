// Deep anatomy and physiology for the heart simulator: extra topics merged into window.ORGAN_PARTS (read by organparts.js).
// Part: [name, what and where, what it does, clinical, image search, numbers]. kind:'phys' topics list under "Physiology: how it works".
(() => {
const D = window.ORGAN_PARTS = window.ORGAN_PARTS || {};
const add = (k, o) => { if (D[k]) D[k].groups.push(...o.groups); else D[k] = o; };
const p = (n, w, d, c, v) => [n, w, d, c, '', v || ''];

add('Heart nerves, lymph and position', {aka: ['Cardiac plexus', 'Cardiac nerves', 'Surface anatomy of the heart'],
 sum: 'Where the heart sits, how it is wired to the autonomic system, and where its pain and lymph go.',
 groups: [
 ['Position and surface markings', [
  p('Cardiac borders on chest X-ray', 'Right border: right atrium (SVC above). Left border: aortic knob, pulmonary trunk, left atrial appendage, left ventricle. Inferior border: mostly right ventricle.', 'Lets you read heart chambers from a plain film.', 'Straightened left border from left atrial enlargement in mitral stenosis; "boot-shaped" heart in tetralogy; globular heart in big effusion.', 'Cardiothoracic ratio normally under 0.5 on a PA film'),
  p('Apex beat', 'Left ventricle tapping the chest wall, normally 5th intercostal space mid-clavicular line.', 'Simple bedside marker of LV size.', 'Displaced in LV dilation; heaving in LV hypertrophy; tapping in mitral stenosis.'),
  p('Auscultation areas', 'Aortic (right 2nd space), pulmonary (left 2nd), tricuspid (left lower sternal edge), mitral (apex).', 'Places where each valve is best heard (downstream of the valve, not over it).', 'Aortic stenosis radiates to the carotids; mitral regurgitation to the axilla.'),
 ]],
 ['Nerves', [
  p('Cardiac plexus', 'Network in front of the tracheal bifurcation and behind the aortic arch, fed by sympathetic cardiac nerves and vagal branches.', 'Distributes autonomic fibers to the SA node, AV node, atria and ventricles.', 'Heart transplant cuts the plexus: resting rate about 90 to 110 and no response to atropine; rate rises slowly with exercise from circulating catecholamines.'),
  p('Sympathetic cardiac nerves', 'Preganglionic T1 to T4 (T5) neurons via cervical and upper thoracic ganglia.', 'Raise heart rate, conduction speed, contractility and relaxation via beta-1 receptors.', 'Cardiac pain travels back along these fibers to T1 to T4: chest, left arm, jaw and neck pain (referred pain).'),
  p('Vagal cardiac branches', 'Right vagus mostly to the SA node, left vagus mostly to the AV node.', 'Slow the rate and AV conduction via M2 receptors.', 'Inferior MI (vagal-rich inferior wall) often causes bradycardia and AV block (Bezold-Jarisch reflex). Atropine blocks M2.'),
 ]],
 ['Lymph', [
  p('Cardiac lymphatics', 'Subendocardial to subepicardial plexuses, draining along the coronary arteries to tracheobronchial and brachiocephalic nodes.', 'Clear myocardial interstitial fluid.', 'Myocardial edema after cardiopulmonary bypass partly reflects impaired lymph flow.'),
 ]],
 ]});

add('Fetal circulation and birth changes', {aka: ['Foramen ovale', 'Ductus arteriosus', 'Ductus venosus', 'Fetal circulation'],
 sum: 'Before birth the placenta does gas exchange, so three shunts bypass the liver and lungs. They close at birth; when they do not, congenital disease follows.',
 groups: [
 ['Shunts and vessels', [
  p('Umbilical vein', 'Single vein carrying oxygenated blood from the placenta to the fetus.', 'Highest-oxygen fetal blood.', 'After birth becomes the ligamentum teres in the falciform ligament; can reopen in portal hypertension (caput medusae).', 'Fetal umbilical vein PO2 about 30 to 35 mmHg, saturation about 80 percent'),
  p('Ductus venosus', 'Short channel from the umbilical vein to the IVC, bypassing the liver.', 'Sends about half of placental blood straight to the heart.', 'Becomes the ligamentum venosum. Abnormal flow on fetal Doppler suggests heart failure or chromosomal problems.'),
  p('Foramen ovale', 'Flap opening in the atrial septum.', 'Directs oxygen-rich IVC blood from the right atrium to the left atrium, then to the brain and heart.', 'Remains probe-patent in about 25 percent of adults (PFO): paradoxical embolism and cryptogenic stroke, decompression illness.'),
  p('Ductus arteriosus', 'Vessel from the pulmonary trunk to the aortic arch beyond the left subclavian.', 'Diverts right ventricular blood away from the high-resistance fetal lungs.', 'Closes in hours to days (oxygen and falling prostaglandin). Patent ductus: continuous machinery murmur. Prostaglandin E1 keeps it open in duct-dependent lesions; indomethacin or ibuprofen closes it.', 'Functional closure 12 to 24 hours; anatomical 2 to 3 weeks'),
  p('Umbilical arteries', 'Two arteries from the internal iliacs carrying deoxygenated blood to the placenta.', 'Return fetal blood for gas exchange.', 'Become the medial umbilical ligaments. A single umbilical artery is linked to renal and other anomalies.'),
 ]],
 ['At birth', [
  p('First breath', 'Lungs expand, alveolar oxygen rises, pulmonary vessels dilate.', 'Pulmonary resistance falls sharply; lung blood flow rises about tenfold.', 'Persistent pulmonary hypertension of the newborn keeps resistance high: right-to-left shunting and cyanosis; inhaled nitric oxide helps.'),
  p('Closure of the foramen ovale', 'Left atrial pressure rises above right as pulmonary venous return increases and the placenta is removed.', 'Pushes the flap shut.', 'Any later rise in right pressure (PE, ventilation with high PEEP, Valsalva) can reopen a PFO.'),
 ]],
 ]});

// ---------------- physiology ----------------
add('Cardiac cycle', {kind: 'phys', aka: ['Cardiac cycle', 'Systole', 'Diastole', 'Wiggers diagram', 'Isovolumetric'],
 sum: 'One heartbeat in seven phases. Valves open and close only because of pressure differences across them.',
 groups: [
 ['Phases', [
  p('Atrial systole', 'Atria contract at the end of diastole (after the P wave).', 'Tops up ventricular filling (the "atrial kick").', 'Loss of the kick in atrial fibrillation drops cardiac output by up to 20 to 30 percent, more with stiff ventricles (hypertrophy, aortic stenosis). S4 and the a wave come from this phase.', 'Adds about 10 to 30 percent of filling'),
  p('Isovolumetric contraction', 'Ventricles contract with all valves shut; mitral closure (S1) starts it.', 'Pressure climbs fast until it exceeds aortic pressure.', 'The rate of pressure rise (dP/dt) is an index of contractility; reduced in systolic failure.', 'Lasts about 50 ms'),
  p('Rapid and reduced ejection', 'Aortic and pulmonary valves open; blood leaves the ventricles.', 'Delivers the stroke volume.', 'A fixed obstruction (aortic stenosis) gives a large ventricle-to-aorta gradient; mean gradient over 40 mmHg is severe.', 'Normal LV systolic pressure about 120 mmHg; stroke volume 60 to 100 mL'),
  p('Isovolumetric relaxation', 'Aortic valve closes (S2) and pressure falls with all valves closed again.', 'Active relaxation needs ATP to pump calcium back into the SR.', 'Slowed relaxation is the first sign of diastolic dysfunction and ischemia.'),
  p('Rapid and slow filling (diastasis)', 'Mitral valve opens when ventricular pressure falls below atrial pressure.', 'Most filling occurs early from suction and relaxation.', 'S3 is heard with rapid filling into a stiff or overfilled ventricle: heart failure in adults. Fast heart rates shorten diastole most, cutting filling and coronary flow.', 'Diastole is about two thirds of the cycle at 60/min, half at 120/min'),
 ]],
 ['Pressures and volumes', [
  p('Normal chamber pressures', 'Measured by right heart (PA) catheter and left heart catheter.', 'Show where volume and pressure problems are.', 'Equal diastolic pressures (RA, RVEDP, PAD, PAOP within about 5 mmHg) suggest tamponade or constriction.', 'RA 2 to 6; RV 15 to 30/2 to 8; PA 15 to 30/8 to 15 (mean 9 to 18); PAOP 6 to 12; LV 100 to 140/3 to 12 mmHg'),
  p('End-diastolic and end-systolic volume', 'Volume in the ventricle just before and just after ejection.', 'EDV minus ESV is stroke volume.', 'EF = SV / EDV. Heart failure with reduced EF under 40 percent; mildly reduced 41 to 49; preserved 50 or more.', 'LVEDV about 120 mL; ESV about 50 mL; EF 55 to 70 percent'),
  p('Atrial pressure waves (a, c, v; x, y)', 'CVP and PAOP waves: a = atrial contraction, c = AV valve bulging, x = atrial relaxation, v = atrial filling against a closed valve, y = valve opening.', 'Read venous pressure and valve function.', 'Cannon a waves in AV dissociation; absent a in AF; giant v in tricuspid (CVP) or mitral (PAOP) regurgitation; steep y descent in constriction; blunted y in tamponade.'),
  p('Jugular venous pressure', 'Height of the right internal jugular pulsation above the sternal angle.', 'Bedside estimate of right atrial pressure.', 'JVP over 3 cm above the sternal angle (RA about 8 cm water) suggests volume overload or right heart failure; Kussmaul sign (rises on inspiration) in constriction.', 'Add 5 cm to height above sternal angle to estimate RA in cm water'),
 ]],
 ]});

add('Cardiac output and its determinants', {kind: 'phys', aka: ['Cardiac output', 'Preload', 'Afterload', 'Contractility', 'Frank-Starling', 'Stroke volume'],
 sum: 'Cardiac output = heart rate x stroke volume. Stroke volume depends on preload, afterload and contractility.',
 groups: [
 ['The four levers', [
  p('Heart rate', 'Set by SA node, modified by autonomic tone, temperature and drugs.', 'Raises output until diastole gets too short to fill.', 'Above about 150 to 160/min in adults (lower in older or stiff hearts) filling falls and output may drop; consider rate control or cardioversion in unstable tachycardia.', 'Normal 60 to 100/min'),
  p('Preload and the Frank-Starling law', 'Stretch of the fibers at end diastole (EDV); more stretch brings actin and myosin to better overlap and raises troponin calcium sensitivity.', 'Stronger contraction when filled more, so output matches venous return beat by beat.', 'Fluid responsiveness means being on the steep part of the curve: test with passive leg raise or pulse pressure variation (over 12 to 13 percent on controlled ventilation). On the flat part, fluid only causes edema.', 'Optimal sarcomere length about 2.2 micrometers'),
  p('Afterload and wall stress (Laplace)', 'Load the ventricle works against: wall stress = pressure x radius / (2 x wall thickness).', 'Higher afterload lowers stroke volume, more so in a failing heart.', 'Afterload reduction (nitroprusside, ACE inhibitors, IABP, cutting SVR) raises output in systolic failure. Dilated ventricles have high wall stress even at normal pressure. Hypertrophy is the heart\'s way of lowering wall stress.', 'SVR 800 to 1200 dyn.s/cm5; PVR under 250'),
  p('Contractility (inotropy)', 'Force at a given preload and afterload, set by calcium handling and myofilament sensitivity.', 'Shifts the Starling curve up or down.', 'Raised by sympathetic tone, dobutamine, milrinone, epinephrine, digoxin and levosimendan. Lowered by acidosis, hypoxia, sepsis, beta-blockers, calcium channel blockers and ischemia.'),
 ]],
 ['Derived numbers', [
  p('Cardiac index', 'Cardiac output divided by body surface area.', 'Compares output between body sizes.', 'Cardiogenic shock: CI under 2.2 L/min/m2 with PAOP over 15 to 18 and SBP under 90.', 'CO 4 to 8 L/min; CI 2.5 to 4 L/min/m2'),
  p('Mean arterial pressure', 'MAP = CO x SVR (plus CVP). Estimated as diastolic + one third of pulse pressure.', 'Driving pressure for organ perfusion.', 'Sepsis target MAP 65 mmHg for most adults, 60 to 65 at first from age 65; higher in chronic hypertension may protect kidneys at the cost of more arrhythmia.', 'Normal 70 to 105 mmHg'),
  p('Oxygen delivery (DO2)', 'DO2 = CO x arterial O2 content x 10; content = 1.34 x Hb x SaO2 + 0.003 x PaO2.', 'The oxygen actually delivered to tissues each minute.', 'Raise DO2 by improving output, hemoglobin or saturation. Mixed venous saturation under 65 percent (central over 70 target) means extraction is high.', 'DO2 about 1000 mL/min; VO2 about 250 mL/min; extraction 20 to 30 percent'),
  p('Pressure-volume loop', 'Plot of LV pressure against volume through one beat.', 'Its width is stroke volume, its area is stroke work; the end-systolic pressure-volume line slope (Ees) is contractility.', 'Aortic stenosis: tall narrow loop. Mitral regurgitation: no true isovolumetric contraction. Dilated failure: loop shifted right with a flatter Ees.'),
 ]],
 ]});

add('Excitation-contraction coupling', {kind: 'phys', aka: ['Calcium handling', 'Calcium-induced calcium release', 'Troponin', 'SERCA', 'Ryanodine'],
 sum: 'How the electrical action potential becomes a squeeze: a little calcium coming in triggers a lot of calcium release inside the cell.',
 groups: [
 ['Steps', [
  p('L-type calcium channels', 'Voltage-gated channels in the T tubules that open during the plateau (phase 2).', 'Calcium entry triggers release from the SR.', 'Blocked by verapamil and diltiazem (heart and vessels) and dihydropyridines like amlodipine and nicardipine (mainly vessels). Beta-1 stimulation opens more of them.'),
  p('Ryanodine receptors (RyR2)', 'Calcium release channels on the sarcoplasmic reticulum facing the T tubules.', 'Calcium-induced calcium release: a small trigger floods the cytoplasm.', 'Leaky RyR2 causes catecholaminergic polymorphic VT and arrhythmias in heart failure.', 'Free calcium rises from about 0.1 to about 1 micromolar'),
  p('Troponin and tropomyosin', 'Troponin C binds calcium, troponin I and T shift tropomyosin off myosin-binding sites on actin.', 'Lets cross-bridges form.', 'Cardiac troponin I and T leak from injured cells: the basis of MI diagnosis (rise and/or fall above the 99th percentile). Levosimendan sensitizes troponin C to calcium.'),
  p('Cross-bridge cycling', 'Myosin heads bind actin, pivot (power stroke) and release when ATP binds.', 'Generates force and shortening.', 'No ATP means no release: rigor (ischemic contracture or "stone heart").'),
  p('SERCA and phospholamban', 'SERCA2a pumps calcium back into the SR; phospholamban inhibits it until phosphorylated by beta stimulation.', 'Relaxation (lusitropy) and refills the store for the next beat.', 'Reduced SERCA activity in heart failure slows relaxation and weakens contraction.'),
  p('Sodium-calcium exchanger and Na/K pump', 'NCX swaps 3 Na in for 1 Ca out; the Na/K ATPase keeps sodium low.', 'Removes calcium from the cell.', 'Digoxin blocks the Na/K pump: more intracellular sodium, less calcium leaves, stronger beat. Toxicity worse with low potassium (they compete for the same site).'),
 ]],
 ]});

add('ECG: where each wave comes from', {kind: 'phys', aka: ['ECG', 'EKG', 'QRS', 'QT interval', 'PR interval', 'Axis'],
 sum: 'The ECG is the summed electrical vector of the heart seen from 12 angles. Each wave and interval maps to a part of the conduction system.',
 groups: [
 ['Waves and intervals', [
  p('P wave', 'Atrial depolarization spreading from the SA node down and to the left.', 'Shows sinus origin (upright in II, inverted in aVR).', 'Tall P (over 2.5 mm in II) in right atrial enlargement; wide notched P (over 120 ms) in left atrial enlargement; absent in AF; sawtooth flutter waves at 300/min.', 'Under 120 ms, under 2.5 mm'),
  p('PR interval', 'From atrial start to ventricular start; mostly AV node delay.', 'Gives the ventricles time to fill.', 'Long in first-degree block, vagal tone, drugs; short with delta wave in WPW (accessory pathway).', '120 to 200 ms'),
  p('QRS complex', 'Ventricular depolarization through His, bundles and Purkinje fibers.', 'Narrow QRS means the ventricles are activated through the normal path.', 'Wide QRS: bundle branch block, ventricular rhythm, paced beats, hyperkalemia, sodium channel blocker toxicity (tricyclics: QRS over 100 ms, give sodium bicarbonate).', '80 to 120 ms'),
  p('ST segment', 'Plateau phase when the ventricles are all depolarized, normally isoelectric.', 'Injury current shifts it.', 'ST elevation in a coronary territory with reciprocal depression means acute occlusion MI: reperfusion now. Diffuse concave ST elevation with PR depression suggests pericarditis.', 'STEMI: at least 1 mm in 2 contiguous leads (V2 to V3 higher thresholds)'),
  p('T wave', 'Ventricular repolarization; goes the same direction as the QRS because repolarization runs epicardium to endocardium.', 'Marks recovery.', 'Peaked T in hyperkalemia; hyperacute T in early MI; flat T with U waves in hypokalemia; deep symmetric T inversion in Wellens (critical proximal LAD).'),
  p('QT interval', 'Start of QRS to end of T; corrected for rate (QTc).', 'Total ventricular action potential time.', 'Long QT (drugs, low K, Mg or Ca, congenital) risks torsades de pointes; give IV magnesium 2 g. QTc over 500 ms is high risk.', 'QTc under 450 ms (men), under 460 to 470 (women)'),
 ]],
 ['Leads and territories', [
  p('Limb leads and axis', 'I, II, III, aVR, aVL, aVF look at the frontal plane.', 'Mean QRS vector shows the axis.', 'Left axis deviation in left anterior fascicular block and inferior MI; right axis in RV strain, PE, left posterior fascicular block.', 'Normal axis minus 30 to plus 90 degrees'),
  p('Coronary territories on ECG', 'II, III, aVF = inferior (RCA usually); V1 to V4 = anterior/septal (LAD); I, aVL, V5 to V6 = lateral (LCx or diagonal); ST depression V1 to V3 = posterior.', 'Localizes the culprit artery.', 'Inferior MI: check right-sided V4R for RV infarct (avoid nitrates, give fluids). ST elevation in aVR with diffuse depression: left main or triple vessel ischemia.'),
 ]],
 ]});

add('Myocardial oxygen supply and demand', {kind: 'phys', aka: ['Myocardial oxygen', 'Coronary blood flow', 'Ischemia'],
 sum: 'The heart extracts about 70 to 75 percent of the oxygen in coronary blood even at rest, so it can only meet more demand by raising flow.',
 groups: [
 ['Supply', [
  p('Coronary blood flow', 'About 5 percent of cardiac output; the LV is perfused mostly in diastole because systole squeezes intramural vessels shut.', 'Supplies the myocardium.', 'Tachycardia cuts diastolic time and LV perfusion; subendocardium is most vulnerable.', 'About 250 mL/min at rest; up to 4 to 5 times more with exercise'),
  p('Coronary perfusion pressure', 'Aortic diastolic pressure minus LVEDP (or minus RA pressure during CPR).', 'Drives LV coronary flow.', 'Low diastolic pressure (vasodilatory shock, aortic regurgitation) and high LVEDP both starve the subendocardium. In CPR, ROSC is unlikely if CPP stays under 15 mmHg (arterial diastolic under 20 to 25).'),
  p('Coronary flow reserve and autoregulation', 'Arterioles dilate (adenosine, nitric oxide) to keep flow steady from about 60 to 140 mmHg.', 'Matches supply to demand.', 'A stenosis over about 70 percent uses up reserve on exertion: stable angina. FFR under 0.80 on a pressure wire is significant.'),
 ]],
 ['Demand', [
  p('Determinants of myocardial O2 demand', 'Heart rate, wall stress (preload and afterload) and contractility.', 'Set oxygen use.', 'Beta-blockers, nitrates and rest reduce demand. The rate-pressure product (HR x SBP) estimates demand.', 'Myocardial VO2 about 8 to 10 mL O2/100 g/min'),
  p('Stunning and hibernation', 'Stunning: weak but alive after brief ischemia, recovers in hours to days. Hibernation: chronically underperfused but alive.', 'Viable muscle that can recover.', 'Hibernating myocardium may improve after revascularization; viability tests (MRI, PET) guide this.'),
 ]],
 ]});

add('Shock physiology', {kind: 'phys', aka: ['Shock', 'Cardiogenic shock', 'Distributive shock', 'Hypovolemic shock', 'Obstructive shock'],
 sum: 'Shock is too little oxygen delivery for tissue needs. Four patterns, each with a different hemodynamic profile.',
 groups: [
 ['Types and profiles', [
  p('Hypovolemic shock', 'Loss of blood or fluid.', 'Low preload, low CO, high SVR (vasoconstriction), low CVP and PAOP.', 'Bleeding: stop the source, give blood products in balanced ratio, permissive hypotension until control except in head injury.', 'Class III hemorrhage about 30 to 40 percent blood loss'),
  p('Cardiogenic shock', 'Pump failure: MI, myocarditis, arrhythmia, valve failure.', 'Low CO, high SVR, high PAOP; cold and wet.', 'Revascularize MI; inotropes and mechanical support (IABP, Impella, ECMO) per SCAI stage.', 'CI under 2.2, PAOP over 15'),
  p('Distributive shock', 'Sepsis, anaphylaxis, neurogenic, adrenal crisis.', 'Low SVR, CO often high once filled; warm peripheries early.', 'Sepsis: cultures, antibiotics within 1 hour, 30 mL/kg crystalloid if hypoperfused, norepinephrine for MAP 65 (60 to 65 from age 65), source control. Neurogenic: bradycardia plus hypotension after cord injury above T6.'),
  p('Obstructive shock', 'Tamponade, tension pneumothorax, massive PE, severe aortic stenosis.', 'Low CO with high CVP; PAOP low in PE, equalized pressures in tamponade.', 'Treat the obstruction: needle or tube decompression, pericardiocentesis, thrombolysis or embolectomy.'),
  p('Lactate', 'Produced when pyruvate cannot enter mitochondria fast enough, and from epinephrine-driven glycolysis.', 'Marker of stress and hypoperfusion.', 'Lactate over 2 mmol/L with hypotension needing vasopressors defines septic shock (with adequate fluid). Trend clearance; it also rises with liver failure, metformin and epinephrine.', 'Normal 18 mg/dL'),
 ]],
 ]});
})();
// Real images this simulator already ships, reused for the new topics (organparts.js resolves PARTS_ALIAS).
window.PARTS_ALIAS = Object.assign(window.PARTS_ALIAS || {}, {
"ecg-where-each-wave-comes-from-qrs-complex": "conduction-system-pacemaker-action-potential",
"ecg-where-each-wave-comes-from-st-segment": "heart-wall-and-pericardium-parietal-serous-pericardium",
"ecg-where-each-wave-comes-from-p-wave": "conduction-system-av-node",
"shock-physiology-pic-0": "chambers-rv-free-wall",
"myocardial-oxygen-supply-and-demand-pic-0": "coronary-circulation-atherosclerotic-plaque",
"fetal-circulation-and-birth-changes-foramen-ovale": "chambers-fossa-ovalis",
"heart-nerves-lymph-and-position-pic-0": "chambers-pic-0"
});
