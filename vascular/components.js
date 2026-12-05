// Components for the vascular simulator, read by ../organparts.js. Part: [name, what and where, what it does,
// clinical, Wikimedia Commons image search (used only by tools/partsimg/fetch.py)].
window.ORGAN_PARTS = {
'Artery wall': {aka:['Artery', 'Arteries', 'Aorta', 'Arterial wall'], sum:'Arteries carry blood away from the heart in three layers (intima, media, adventitia); large ones are elastic, medium ones muscular.',
 pics:[['Artery and vein histology', 'artery vein histology cross section'], ['Aorta elastic fibres', 'aorta histology elastic']],
 groups:[
 ['Layers', [
  ['Endothelium', 'Single layer of flat cells lining every vessel (about 1 kg in total).', 'Makes nitric oxide and prostacyclin (dilate, anti-clot), von Willebrand factor and endothelin.', 'Endothelial dysfunction starts atherosclerosis; glycocalyx shedding in sepsis causes capillary leak.', 'endothelium'],
  ['Subendothelial layer', 'Thin connective tissue under the endothelium.', 'Support.', 'Where LDL is trapped and oxidised: fatty streaks.'],
  ['Internal elastic lamina', 'Wavy elastic sheet between intima and media.', 'Elastic boundary.', 'Fragmented in giant cell arteritis (temporal artery biopsy).'],
  ['Tunica media', 'Smooth muscle cells (and elastic sheets in large arteries).', 'Controls diameter and absorbs pulse pressure.', 'Cystic medial degeneration in Marfan syndrome predisposes to aneurysm and dissection; dissection splits the media.', 'tunica media histology'],
  ['External elastic lamina', 'Elastic layer between media and adventitia in muscular arteries.', 'Boundary.'],
  ['Tunica adventitia', 'Collagen with nerves and vasa vasorum.', 'Anchors the vessel; feeds the outer wall.', 'Syphilitic aortitis damages vasa vasorum (tree-bark aorta).'],
 ]],
 ['Types', [
  ['Elastic (conducting) arteries', 'Aorta, pulmonary trunk, carotids: many elastic sheets in the media.', 'Stretch in systole and recoil in diastole (Windkessel), smoothing flow.', 'Stiffening with age raises systolic and pulse pressure (isolated systolic hypertension).'],
  ['Muscular (distributing) arteries', 'Radial, femoral, coronary: thick smooth-muscle media.', 'Distribute flow to organs.', 'Radial artery for arterial lines (check collateral flow); coronary vasospasm.'],
  ['Arterioles', 'One to three smooth-muscle layers, under 0.1 mm.', 'Main resistance vessels: set systemic vascular resistance and capillary pressure.', 'Vasopressors (noradrenaline, vasopressin) constrict them; sepsis dilates them (distributive shock).', 'arteriole histology'],
  ['Atherosclerotic plaque', 'Intimal lesion with foam cells, lipid core, fibrous cap and calcification.', 'Pathology.', 'Rupture causes MI and stroke; stable plaques cause angina and claudication. Statins stabilise plaques.', 'atheroma histology'],
 ]],
]},

'Veins': {aka:['Vein', 'Veins', 'Venous system', 'Vena cava'], sum:'Thin-walled, high-capacity vessels holding about 65 to 70% of blood volume, with valves in the limbs.',
 pics:[['Vein valve', 'venous valve'], ['DVT on ultrasound', 'deep vein thrombosis ultrasound']],
 groups:[
 ['Structure', [
  ['Venules', 'Small vessels collecting from capillaries; postcapillary venules are thin and leaky.', 'Main site where white cells leave the blood and where fluid leaks in inflammation.', 'Histamine and bradykinin open venular gaps: oedema and urticaria.'],
  ['Thin media and large adventitia', 'Little smooth muscle, more collagen.', 'Capacitance: hold blood at low pressure.', 'Venoconstriction (sympathetic, vasopressors) shifts blood to the heart; venodilation (nitrates, propofol, sepsis) pools it.'],
  ['Venous valves', 'Paired folds of intima, most numerous in the legs.', 'Keep flow toward the heart with the calf muscle pump.', 'Valve failure causes varicose veins and venous ulcers; stasis behind valve cusps starts DVT.', 'venous valve histology'],
  ['Superficial veins', 'Great and small saphenous, cephalic, basilic, external jugular.', 'Drain skin; used for access.', 'Peripheral IV sites; great saphenous used for bypass grafts.'],
  ['Deep veins', 'Run with arteries (venae comitantes in limbs).', 'Carry most venous return.', 'DVT: compression ultrasound; Wells score; anticoagulation. Iliofemoral DVT risks PE and post-thrombotic syndrome.'],
  ['Perforator veins', 'Link superficial to deep veins.', 'Flow from superficial to deep.', 'Incompetent perforators cause venous hypertension.'],
  ['Virchow triad', 'Stasis, endothelial injury, hypercoagulability.', 'Concept.', 'Explains ICU DVT risk: immobility, central lines, inflammation; prophylaxis with LMWH or heparin.'],
 ]],
]},

'Capillaries and microcirculation': {aka:['Capillary', 'Capillaries', 'Microcirculation'], sum:'About 10 billion capillaries (5 to 10 micrometres across) where exchange happens; total surface around 500 to 700 m².',
 pics:[['Capillary electron micrograph', 'capillary electron micrograph red blood cell'], ['Capillary bed', 'capillary bed']],
 groups:[
 ['Types and parts', [
  ['Continuous capillaries', 'Unbroken endothelium with tight junctions (muscle, lung, skin, brain).', 'Exchange by diffusion through clefts.', 'In the brain they form the blood-brain barrier with astrocyte feet.'],
  ['Fenestrated capillaries', 'Endothelium with pores (kidney glomerulus, gut villi, endocrine glands).', 'Fast fluid and small molecule exchange.'],
  ['Sinusoidal (discontinuous) capillaries', 'Wide, gappy vessels with incomplete basement membrane (liver, spleen, bone marrow).', 'Let cells and proteins pass.'],
  ['Precapillary sphincters and metarterioles', 'Smooth-muscle rings at the entry to capillary beds.', 'Distribute flow by local metabolism.', 'Microcirculatory shunting in sepsis: lactate rises despite normal blood pressure; capillary refill time guides resuscitation.'],
  ['Pericytes', 'Contractile cells wrapped around capillaries.', 'Stabilise vessels, regulate flow.', 'Pericyte loss in diabetic retinopathy.'],
  ['Glycocalyx', 'Gel layer of proteoglycans on the endothelial surface.', 'Barrier to protein and fluid (revised Starling principle).', 'Damaged by sepsis, hyperglycaemia and fluid overload: oedema.'],
  ['Starling forces', 'Hydrostatic pressure pushes fluid out, oncotic pressure (albumin) holds it in.', 'Fluid balance.', 'Low albumin and high venous pressure cause oedema; most filtered fluid returns via lymphatics.'],
 ]],
]},

'Lymphatic system': {aka:['Lymphatics', 'Lymph node', 'Lymph nodes', 'Thoracic duct', 'Lymphatic system'], sum:'Vessels and about 600 nodes that return 2 to 4 L of tissue fluid a day to the veins and filter it for immune surveillance.',
 pics:[['Lymph node histology', 'lymph node histology'], ['Lymphangiogram', 'lymphangiography']],
 groups:[
 ['Vessels', [
  ['Lymphatic capillaries', 'Blind-ended, overlapping endothelial flaps anchored by filaments.', 'Take up fluid, protein and cells.', 'Lymphoedema when blocked (surgery, filariasis, radiotherapy).'],
  ['Collecting lymphatics', 'Valved vessels with smooth muscle (lymphangions) that pump.', 'Move lymph centrally.'],
  ['Thoracic duct and cisterna chyli', 'Starts at L1 (cisterna chyli), runs up beside the aorta, empties at the left venous angle (internal jugular and subclavian).', 'Drains all of the body except the right upper quadrant; carries chylomicrons.', 'Injury causes chylothorax (milky effusion, triglycerides over 1.24 mmol/L); left subclavian line injury risk.', 'thoracic duct'],
  ['Right lymphatic duct', 'Short duct into the right venous angle.', 'Drains right head, neck, arm and chest.'],
 ]],
 ['Lymph node', [
  ['Capsule and subcapsular sinus', 'Fibrous capsule; afferent vessels drain into the sinus beneath.', 'Lymph enters here.', 'Metastases first lodge in the subcapsular sinus.'],
  ['Cortex and follicles', 'B-cell follicles with germinal centres.', 'Antibody responses.', 'Reactive enlargement in infection; follicular lymphoma.', 'lymph node germinal center histology'],
  ['Paracortex', 'T-cell zone with high endothelial venules.', 'T-cell responses; lymphocytes enter from blood.'],
  ['Medulla and medullary sinuses', 'Cords of plasma cells and macrophage-lined sinuses.', 'Antibody release; filtering.'],
  ['Hilum and efferent vessel', 'Exit for lymph; artery and vein enter.', 'Outflow.'],
  ['Sentinel node', 'First node draining a tumour.', 'Concept.', 'Biopsied in breast cancer and melanoma to stage without full clearance.'],
 ]],
]},

'Blood': {aka:['Blood', 'Red blood cells', 'Platelets', 'White blood cells'], sum:'About 5 L in an adult: plasma (55%) and cells (45%), made in the bone marrow.',
 pics:[['Blood smear', 'blood smear red blood cells neutrophil'], ['Bone marrow aspirate', 'bone marrow aspirate']],
 groups:[
 ['Cells', [
  ['Red blood cells', 'Biconcave discs 7.5 micrometres across, no nucleus, live about 120 days, full of haemoglobin.', 'Carry oxygen (about 1.34 mL O2 per g Hb) and buffer CO2.', 'Transfusion threshold usually Hb 70 g/L in ICU (higher in cardiac ischaemia); schistocytes in DIC, TTP, HUS.', 'red blood cells scanning electron micrograph'],
  ['Neutrophils', 'Multilobed nucleus, about 50 to 70% of white cells.', 'First responders to bacteria.', 'Neutropenic sepsis below 0.5 x 10^9/L: antibiotics within an hour.'],
  ['Lymphocytes', 'Round nucleus, little cytoplasm: B, T and NK cells.', 'Adaptive immunity.', 'Lymphopenia in critical illness and steroids; very high counts in CLL.'],
  ['Monocytes', 'Large cells with kidney-shaped nucleus; become macrophages in tissue.', 'Phagocytosis and antigen presentation.'],
  ['Eosinophils and basophils', 'Red-orange (eosinophil) or dark blue (basophil) granules.', 'Parasites, allergy.', 'Eosinophilia with rash after a new drug: think DRESS.'],
  ['Platelets', 'Cell fragments 2 to 3 micrometres from megakaryocytes, life 7 to 10 days.', 'Plug vessels and support clotting.', 'HIT (5 to 10 days after heparin, platelets fall over 50%): stop heparin, use argatroban. Transfuse for bleeding or procedures.'],
 ]],
 ['Plasma', [
  ['Albumin', 'Main plasma protein (35 to 50 g/L) made by the liver.', 'Oncotic pressure and drug transport.', 'Low in liver disease, nephrotic syndrome and inflammation; corrects calcium and anion gap.'],
  ['Clotting factors', 'Mostly made in the liver; II, VII, IX, X need vitamin K.', 'Coagulation cascade.', 'Warfarin reversal with vitamin K and prothrombin complex concentrate; massive transfusion needs plasma, platelets and fibrinogen in ratio.'],
  ['Fibrinogen', 'Factor I, 2 to 4 g/L.', 'Forms fibrin.', 'Falls first in major bleeding and DIC; replace with cryoprecipitate or concentrate below about 1.5 g/L.'],
  ['Electrolytes and buffers', 'Sodium, potassium, chloride, bicarbonate.', 'Osmolality and pH.', 'Bicarbonate is the main extracellular buffer; check anion gap in acidosis.'],
 ]],
]},
};
