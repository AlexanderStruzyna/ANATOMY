// Deep anatomy and physiology for the vascular simulator: extra topics merged into window.ORGAN_PARTS (read by organparts.js).
// Part: [name, what and where, what it does, clinical, image search, numbers]. kind:'phys' topics list under "Physiology: how it works".
(() => {
const D = window.ORGAN_PARTS = window.ORGAN_PARTS || {};
const add = (k, o) => { if (D[k]) D[k].groups.push(...o.groups); else D[k] = o; };
const p = (n, w, d, c, v) => [n, w, d, c, '', v || ''];

add('Bone marrow and blood formation', {aka: ['Bone marrow', 'Hematopoiesis', 'Hematopoiesis', 'Stem cells'],
 sum: 'All blood cells come from hematopoietic stem cells in red marrow, about 500 billion new cells a day.',
 groups: [
 ['Marrow and lineages', [
  p('Red marrow', 'In adults mainly in the pelvis, vertebrae, sternum, ribs, skull and proximal femur and humerus.', 'Makes red cells, white cells and platelets.', 'Marrow biopsy from the posterior iliac crest; sternum is used for aspirate only. Intraosseous access uses the marrow cavity as a non-collapsible vein.', 'Total marrow about 1.5 kg in adults'),
  p('Hematopoietic stem cell', 'Rare self-renewing cell (CD34 positive) in marrow niches near bone and vessels.', 'Gives rise to myeloid and lymphoid progenitors.', 'Stem cell transplant; G-CSF releases them into blood for collection.'),
  p('Erythropoiesis', 'Myeloid progenitor to proerythroblast to normoblast (nucleus expelled) to reticulocyte (1 to 2 days in blood) to red cell.', 'Driven by erythropoietin from kidney interstitial cells.', 'Reticulocyte count separates underproduction (low) from loss or destruction (high). Iron, B12 and folate are needed; CKD causes anemia from low EPO.', 'Red cell life about 120 days; retics 0.5 to 2.5 percent'),
  p('Granulopoiesis', 'Myeloblast to promyelocyte to myelocyte to metamyelocyte to band to segmented neutrophil.', 'Large marrow reserve released in infection ("left shift" with bands).', 'Neutropenic sepsis: neutrophils under 0.5 x 10^9/L, antibiotics within 1 hour. Blood neutrophils live only hours.', 'Neutrophils 2 to 7.5 x 10^9/L'),
  p('Thrombopoiesis', 'Megakaryocytes (huge polyploid cells) shed platelets into marrow sinusoids; driven by thrombopoietin from the liver.', 'Makes platelets.', 'Low platelets from underproduction (marrow failure, sepsis), consumption (DIC, TTP), destruction (ITP, HIT) or sequestration (big spleen).', 'Platelets 150 to 400 x 10^9/L; life 7 to 10 days'),
 ]],
 ]});

add('Portal and collateral circulations', {aka: ['Portal vein', 'Portosystemic', 'Collateral circulation', 'Anastomoses'],
 sum: 'Places where blood has a second route. They matter when the main route is blocked: portal hypertension, coarctation, arterial occlusion.',
 groups: [
 ['Venous', [
  p('Hepatic portal system', 'Superior mesenteric and splenic veins join behind the pancreatic neck to form the portal vein; it carries gut, spleen and pancreas blood to the liver.', 'Brings nutrients and toxins to the liver first; gives about 75 percent of liver blood flow.', 'Cirrhosis raises portal pressure; hepatic venous pressure gradient over 10 mmHg is clinically significant, over 12 bleeds. TIPS shunts portal to hepatic vein.', 'Normal portal pressure 5 to 10 mmHg; HVPG 1 to 5'),
  p('Porto-systemic anastomoses', 'Lower esophagus (left gastric to azygos), rectum (superior to middle and inferior rectal), umbilicus (paraumbilical to epigastric), retroperitoneum and the bare area of the liver.', 'Let portal blood bypass the liver.', 'Esophageal varices (most dangerous), rectal varices, caput medusae, splenorenal shunts; bypass of the liver also causes hepatic encephalopathy.'),
  p('Azygos system', 'Azygos vein on the right of the vertebrae, hemiazygos and accessory hemiazygos on the left, draining into the SVC.', 'Drains the chest wall and links the IVC and SVC territories.', 'Major collateral path in IVC or SVC obstruction; azygos continuation of the IVC is a normal variant.'),
  p('Vertebral venous plexus (Batson)', 'Valveless veins around the spinal canal linking pelvic, abdominal and cranial veins.', 'Alternative venous route with flow in either direction.', 'Spread route for prostate and breast cancer to the spine, and for infection to the epidural space.'),
 ]],
 ['Arterial', [
  p('Circle of Willis', 'Ring at the skull base formed by the anterior communicating artery, both anterior cerebral arteries, the internal carotids, both posterior communicating arteries and both posterior cerebral arteries.', 'Lets one carotid or vertebral supply the other side.', 'Complete in fewer than half of people, so carotid clamping or occlusion is tolerated variably.'),
  p('Scapular anastomosis', 'Suprascapular, dorsal scapular and circumflex scapular arteries around the scapula.', 'Bypass between the subclavian and the axillary artery.', 'Keeps the arm alive if the axillary artery is tied off between the thyrocervical trunk and the subscapular artery.'),
  p('Coarctation collaterals', 'Internal thoracic to intercostal arteries to descending aorta.', 'Route around a narrowed aorta.', 'Rib notching on X-ray, weak femoral pulses with radio-femoral delay, arm hypertension.'),
  p('Mesenteric collaterals', 'Pancreaticoduodenal arcades (celiac to SMA), marginal artery of Drummond and arc of Riolan (SMA to IMA).', 'Protect the gut when one mesenteric artery narrows.', 'Watershed areas at the splenic flexure (Griffiths point) and rectosigmoid (Sudeck point) are prone to ischemic colitis in shock.'),
  p('Genicular and cruciate anastomoses', 'Around the knee (genicular arteries) and hip (cruciate anastomosis of the gluteal and circumflex femoral arteries).', 'Collateral flow past femoral or popliteal blockage.', 'Popliteal injury in knee dislocation still needs urgent assessment: collaterals rarely save the leg. Check ankle-brachial index under 0.9.'),
 ]],
 ]});

add('Endothelium in depth', {aka: ['Endothelial cells', 'Nitric oxide', 'Glycocalyx', 'Endothelial function'],
 sum: 'A single cell layer about 1 kg in total and the size of several tennis courts, which controls tone, clotting, inflammation and leak.',
 groups: [
 ['Signals and functions', [
  p('Nitric oxide', 'Made by endothelial NO synthase from arginine in response to shear stress and acetylcholine; diffuses to smooth muscle and raises cGMP.', 'Relaxes vessels, stops platelets sticking and leukocytes adhering.', 'Nitrates (nitroglycerin) donate NO; sildenafil blocks cGMP breakdown, so combining them can cause severe hypotension. Inhaled NO dilates only ventilated lung vessels.'),
  p('Prostacyclin and endothelin', 'Prostacyclin (PGI2) dilates and inhibits platelets; endothelin-1 is the strongest natural vasoconstrictor.', 'Balance vascular tone.', 'Pulmonary hypertension treatments: epoprostenol, treprostinil (prostacyclin), bosentan and ambrisentan (endothelin blockers).'),
  p('Anticoagulant surface', 'Thrombomodulin, heparan sulfate, tissue factor pathway inhibitor and tPA on healthy endothelium.', 'Keeps blood fluid inside normal vessels.', 'Sepsis strips these: microthrombi and DIC.'),
  p('Endothelial leak', 'Gaps between cells open with histamine, bradykinin, VEGF and cytokines.', 'Allow protein and fluid into tissue during inflammation.', 'Capillary leak in sepsis and burns: edema despite low intravascular volume; albumin may help in some septic shock patients.'),
 ]],
 ]});

// ---------------- physiology ----------------
add('Blood pressure control', {kind: 'phys', aka: ['Blood pressure', 'Baroreceptor reflex', 'Baroreflex', 'RAAS', 'Renin-angiotensin'],
 sum: 'Fast nerve reflexes handle seconds to minutes; hormones and the kidney handle hours to days.',
 groups: [
 ['Fast control', [
  p('Baroreceptor reflex', 'Stretch receptors in the carotid sinus (IX) and aortic arch (X) feed the nucleus tractus solitarius in the medulla.', 'A rise in pressure slows the heart and dilates vessels; a fall does the opposite.', 'Resets in chronic hypertension; blunted in older adults, diabetes and autonomic failure (orthostatic hypotension). Carotid sinus hypersensitivity causes syncope.', 'Responds within 1 to 2 heartbeats'),
  p('Chemoreceptor reflex', 'Carotid and aortic bodies sense low oxygen, high CO2 and acidity.', 'Increase breathing and sympathetic tone.', 'Severe hypoxia with vagal input can cause bradycardia (diving reflex).'),
  p('Sympathetic vasomotor tone', 'Rostral ventrolateral medulla drives sympathetic nerves to arterioles (alpha-1) and veins.', 'Sets SVR and venous capacitance.', 'Lost in spinal cord injury above T6 (neurogenic shock) and in high spinal anesthesia: hypotension and, above T1 to T4, bradycardia.'),
 ]],
 ['Slow control', [
  p('Renin-angiotensin-aldosterone system', 'Renin from juxtaglomerular cells (low perfusion, low NaCl at macula densa, beta-1) converts angiotensinogen to angiotensin I; ACE (lung) makes angiotensin II.', 'Angiotensin II constricts arterioles, releases aldosterone and ADH, triggers thirst and constricts the efferent arteriole.', 'ACE inhibitors and ARBs lower pressure and protect kidneys but can raise creatinine and potassium; avoid in bilateral renal artery stenosis and pregnancy. Angiotensin II (Giapreza) is a vasopressor in refractory shock.'),
  p('Antidiuretic hormone (vasopressin)', 'Released from the posterior pituitary with high osmolality or low volume.', 'V2: water reabsorption via aquaporin-2; V1: vasoconstriction.', 'Vasopressin 0.03 units/min is a second-line vasopressor in septic shock; relative deficiency develops in sepsis.'),
  p('Natriuretic peptides (ANP, BNP)', 'Released from stretched atria (ANP) and ventricles (BNP).', 'Sodium and water excretion, vasodilation, inhibit renin.', 'BNP over 100 pg/mL or NT-proBNP over about 300 suggests heart failure; also raised in PE, renal failure and sepsis; lower in obesity. Sacubitril blocks their breakdown.'),
  p('Pressure natriuresis', 'Higher renal perfusion pressure increases sodium excretion.', 'Long-term set point of blood pressure.', 'Kidney disease shifts this curve: hypertension is both a cause and effect of CKD.'),
 ]],
 ]});

add('Hemodynamics and flow', {kind: 'phys', aka: ['Poiseuille', 'Resistance', 'Venous return', 'Compliance', 'Laminar flow'],
 sum: 'The physics that explains why small changes in vessel radius matter so much, and why the veins hold most of the blood.',
 groups: [
 ['Physical rules', [
  p('Ohm law for flow', 'Flow = pressure difference / resistance.', 'Relates blood pressure, cardiac output and SVR.', 'Hypotension can be low flow, low resistance, or both: work out which.'),
  p('Poiseuille law', 'Resistance is proportional to length and viscosity and inversely proportional to radius to the fourth power.', 'Arterioles control resistance by small changes in radius.', 'Halving radius raises resistance 16 times. Short wide cannulas (14 to 16 G peripheral, rapid infuser) beat long central lines for massive transfusion.'),
  p('Laminar and turbulent flow', 'Laminar flow is silent; turbulence (high Reynolds number) makes noise.', 'Turbulence occurs at narrowings, high velocity and low viscosity.', 'Bruits over stenoses, murmurs, the Korotkoff sounds during BP measurement; anemia causes flow murmurs.'),
  p('Arterial compliance and pulse pressure', 'Elastic arteries store energy in systole and release it in diastole (Windkessel).', 'Smooths flow and keeps diastolic pressure up.', 'Stiff arteries in older adults: wide pulse pressure and isolated systolic hypertension. Pulse waves reflect back earlier and add to systolic pressure.', 'Normal pulse pressure about 40 mmHg'),
  p('Venous capacitance', 'Veins hold about 65 to 70 percent of blood volume; splanchnic veins are the main reservoir.', 'Stressed and unstressed volume; venoconstriction can autotransfuse.', 'Vasopressors recruit unstressed volume. Venodilators (nitroglycerin, morphine, propofol) drop preload.', 'Total blood volume about 70 mL/kg (men), 65 (women)'),
  p('Venous return (Guyton)', 'Venous return = (mean systemic filling pressure minus right atrial pressure) / resistance to venous return.', 'At steady state venous return equals cardiac output.', 'High intrathoracic pressure (PEEP, tension pneumothorax) raises RA pressure and cuts venous return, especially when hypovolemic.', 'Mean systemic filling pressure about 7 to 10 mmHg'),
 ]],
 ]});

add('Hemostasis and clotting', {kind: 'phys', aka: ['Coagulation', 'Clotting cascade', 'Platelet plug', 'Fibrinolysis', 'DIC'],
 sum: 'Stopping bleeding takes vessel spasm, a platelet plug, a fibrin mesh and later breakdown of the clot. Anticoagulants and reversal agents act at specific steps.',
 groups: [
 ['Primary hemostasis', [
  p('Vascular spasm', 'Injured vessel smooth muscle contracts (endothelin, thromboxane).', 'Reduces bleeding for minutes.', 'Arterial spasm limits bleeding from small cut arteries.'),
  p('Platelet adhesion', 'Exposed collagen binds von Willebrand factor, which binds platelet GPIb; collagen also binds GPVI.', 'First attachment of platelets.', 'Von Willebrand disease is the commonest inherited bleeding disorder: mucosal bleeding. Desmopressin releases vWF.'),
  p('Platelet activation and aggregation', 'ADP (P2Y12), thromboxane A2 and thrombin activate platelets, which then link via GPIIb/IIIa and fibrinogen.', 'Builds the white plug.', 'Aspirin blocks thromboxane (for the platelet\'s life); clopidogrel, prasugrel, ticagrelor block P2Y12; eptifibatide and tirofiban block GPIIb/IIIa. Uremia impairs platelet function.'),
 ]],
 ['Secondary hemostasis (cell-based model)', [
  p('Initiation (tissue factor)', 'Tissue factor on cells outside vessels binds factor VIIa and activates X and IX: a small amount of thrombin.', 'Starts coagulation at the injury site.', 'PT/INR tests the tissue factor (extrinsic) path and common path: factors VII, X, V, II, fibrinogen. Warfarin lowers II, VII, IX, X (and proteins C and S).', 'INR 0.8 to 1.2; PT 11 to 13.5 s'),
  p('Amplification and propagation', 'Thrombin activates platelets and factors V, VIII and XI; tenase (IXa/VIIIa) and prothrombinase (Xa/Va) on platelet surfaces make a thrombin burst.', 'Large-scale thrombin generation.', 'aPTT tests the contact (intrinsic) and common paths: XII, XI, IX, VIII. Hemophilia A (VIII) and B (IX). Unfractionated heparin is monitored by aPTT or anti-Xa.', 'aPTT about 25 to 35 s'),
  p('Fibrin formation', 'Thrombin cuts fibrinogen to fibrin; factor XIIIa cross-links it.', 'Stable red clot.', 'Fibrinogen under 150 mg/dL in major bleeding: give cryoprecipitate or fibrinogen concentrate. Viscoelastic tests (ROTEM, TEG) guide replacement.', 'Fibrinogen 200 to 400 mg/dL'),
 ]],
 ['Control and breakdown', [
  p('Natural anticoagulants', 'Antithrombin (with heparan or heparin) inactivates thrombin and Xa; protein C with protein S cleaves Va and VIIIa; TFPI.', 'Keep clotting local.', 'Factor V Leiden resists protein C: commonest inherited clotting tendency. Low antithrombin causes heparin resistance. Warfarin skin necrosis from early protein C drop.'),
  p('Fibrinolysis', 'tPA converts plasminogen to plasmin, which digests fibrin into fragments including D-dimer.', 'Removes clot once healing starts.', 'Alteplase and tenecteplase for stroke, STEMI, massive PE. Tranexamic acid blocks plasminogen activation: give within 3 hours in trauma and postpartum hemorrhage.', 'D-dimer normally under 0.5 mg/L FEU (age-adjust over 50)'),
  p('Disseminated intravascular coagulation', 'Widespread activation (sepsis, trauma, obstetric catastrophe, cancer) consumes platelets and factors while microclots form.', 'Simultaneous clotting and bleeding.', 'Low platelets, long PT, low fibrinogen, high D-dimer (ISTH score 5 or more). Treat the cause; replace products if bleeding.'),
  p('Direct oral anticoagulants', 'Apixaban, rivaroxaban, edoxaban block Xa; dabigatran blocks thrombin.', 'Predictable anticoagulation without INR checks.', 'Reversal: 4-factor PCC for Xa inhibitors in the US (andexanet alfa was withdrawn there in December 2025), idarucizumab for dabigatran. Heparin is reversed with protamine; warfarin with vitamin K plus PCC.'),
 ]],
 ]});

add('Oxygen and carbon dioxide in blood', {kind: 'phys', aka: ['Hemoglobin', 'Hemoglobin', 'Oxygen dissociation curve', 'Oxygen content'],
 sum: 'Almost all oxygen in blood rides on hemoglobin; the curve shape lets it load in the lungs and unload in tissues.',
 groups: [
 ['Hemoglobin and the curve', [
  p('Hemoglobin structure', 'Four globin chains (adult HbA two alpha, two beta), each with a heme iron that binds one O2.', 'Each gram carries 1.34 mL of O2 when full.', 'Methemoglobin (iron oxidized to Fe3+, from dapsone, nitrates, local anesthetics) cannot carry O2: SpO2 stuck around 85 percent, treat with methylene blue. CO binds 200 to 250 times more avidly than O2.', 'Hb 13 to 17.5 g/dL (men), 120 to 155 (women)'),
  p('Oxygen dissociation curve', 'Sigmoid curve from cooperative binding.', 'Flat top protects saturation; steep middle releases O2 to tissues.', 'Right shift (acid, high CO2, fever, high 2,3-DPG) unloads more O2. Left shift (alkalosis, cold, CO, fetal Hb, stored blood) holds on to O2.', 'P50 about 27 mmHg; SaO2 90 percent at PaO2 about 60 mmHg'),
  p('Arterial oxygen content (CaO2)', 'CaO2 = 1.34 x Hb x SaO2 + 0.003 x PaO2.', 'Total O2 in each deciliter of blood.', 'Dissolved O2 is small except in hyperbaric therapy. Anemia lowers content even with perfect saturation.', 'About 20 mL O2/dL'),
  p('Carbon dioxide transport', 'About 70 percent as bicarbonate (carbonic anhydrase in red cells), 20 to 25 percent as carbamino Hb, 5 to 10 percent dissolved.', 'Carries CO2 from tissues to lungs.', 'Haldane effect: oxygenating blood releases CO2, why high O2 can raise PaCO2 in COPD (with V/Q change).'),
 ]],
 ]});
})();
