// Whole-patient simulator: opens the cutaway scenes that belong to a step (lists in moreinfo.js).
// Nothing is loaded until a scene is first opened. The scenes themselves live in the other simulators:
//   c:<key>      insertion cutaway in 3D (cutaway.js, cutlib.js, cutlib2.js; copies in this folder, map "whole" in cutlib2.js)
//   k:<key>      the kidney simulator's own insertion cutaways (renal/cutaway.js)
//   <sim>/<id>   animated cell, tissue or organ scene (<sim>/cellscn*.js, player ../cellview.js)
//   o:<id>       a whole operation: a link to the Surgery simulator
// SCN = [file, level, title]. Checked against the real scene files by tools/whole/checkscenes.mjs.
export const SCN = {
  'blood/plug': ["cellscn.js", "Tissue", "Bleeding stops: the platelet plug"],
  'blood/cascade': ["cellscn.js", "Cell", "The clotting cascade, and where each drug cuts it"],
  'blood/lysis': ["cellscn.js", "Tissue", "Breaking the clot down, and what D-dimer means"],
  'blood/dic': ["cellscn.js", "Tissue", "DIC: clotting everywhere, then bleeding everywhere"],
  'blood/buffer': ["cellscn.js", "Cell", "Acid arrives: buffering, then the lungs"],
  'blood/gap': ["cellscn.js", "Cell", "The anion gap: what is taking bicarbonate’s place"],
  'blood/kshift': ["cellscn.js", "Cell", "Potassium: 98% of it is hiding inside cells"],
  'blood/hyperk': ["cellscn.js", "Cell", "Hyperkalemia at the myocyte, and what calcium does"],
  'blood/osmo': ["cellscn.js", "Cell", "Sodium is about water, and the brain pays for it"],
  'blood/o2': ["cellscn.js", "Cell", "Hemoglobin picking up and letting go of oxygen"],
  'blood/marrow': ["cellscn.js", "Tissue", "Making a red cell, and what stops the line"],
  'blood/neut': ["cellscn.js", "Tissue", "Infection: what the white cell count is telling you"],
  'blood/ahtr': ["cellscn.js", "Cell", "The wrong unit of blood"],
  'blood/hit': ["cellscn.js", "Cell", "Heparin-induced thrombocytopenia: a low count that clots"],
  'blood/sample': ["cellscn.js", "Cell", "Before the result: what happens to the sample"],
  'blood/dkacell': ["cellscn.js", "Cell", "Diabetic ketoacidosis, from the inside of the cell"],
  'blood/mtp': ["cellscn2.js", "Organ", "Massive transfusion and the lethal triad"],
  'blood/tx-lung': ["cellscn3.js", "Tissue", "Breathless after a transfusion: TACO or TRALI?"],
  'brain-sim/stroke-cell': ["cellscn.js", "Cell", "Ischemic stroke: what happens inside the neurons"],
  'brain-sim/bbb-tissue': ["cellscn.js", "Tissue", "Blood-brain barrier and the two kinds of brain swelling"],
  'brain-sim/icp-organ': ["cellscn.js", "Organ", "Cutaway: a growing bleed, rising pressure and herniation"],
  'brain-sim/seizure-syn': ["cellscn2.js", "Cell", "Seizure: when the brakes of the brain fail"],
  'brain-sim/aneurysm': ["cellscn2.js", "Organ", "Aneurysm: a weak spot, a rupture and the spasm that follows"],
  'brain-sim/autoreg': ["cellscn3.js", "Tissue", "Autoregulation: how the brain keeps its own blood flow"],
  'brain-sim/alz': ["cellscn3.js", "Cell", "Alzheimer disease: plaques outside, tangles inside"],
  'brain-sim/glymph': ["cellscn3.js", "Tissue", "Sleep and the washing of the brain"],
  'digestive/parietal': ["cellscn.js", "Cell", "Stomach acid: the parietal cell, ulcers and PPIs"],
  'digestive/villus': ["cellscn.js", "Tissue", "Small intestine villus: how food is absorbed"],
  'digestive/portal-htn': ["cellscn.js", "Organ", "Cutaway: cirrhosis, portal hypertension and varices"],
  'digestive/pancreatitis': ["cellscn.js", "Cell", "Acute pancreatitis: the gland digests itself"],
  'digestive/ulcer-bleed': ["cellscn2.js", "Tissue", "Bleeding peptic ulcer: acid, the artery and the endoscope"],
  'digestive/ammonia': ["cellscn2.js", "Organ", "Ammonia: gut to liver to brain (hepatic encephalopathy)"],
  'digestive/gallstone': ["cellscn2.js", "Organ", "Gallstones: colic, cholecystitis, jaundice and cholangitis"],
  'digestive/sbo': ["cellscn2.js", "Organ", "Small bowel obstruction: distension, third spacing and strangulation"],
  'digestive/ischaemia': ["cellscn2.js", "Tissue", "Mesenteric ischemia: pain out of proportion"],
  'digestive/alc-hep': ["cellscn3.js", "Tissue", "Alcohol hepatitis: from fat to fire"],
  'digestive/masld': ["cellscn3.js", "Organ", "Fatty liver to cirrhosis: four stages, two of them reversible"],
  'endocrine/insulin-dka': ["cellscn.js", "Cell", "Insulin at the cell, and what DKA does"],
  'endocrine/beta-cell': ["cellscn.js", "Cell", "Pancreatic beta cell: how glucose releases insulin"],
  'endocrine/hpa-organ': ["cellscn.js", "Organ", "Cutaway: the stress axis, cortisol and adrenal crisis"],
  'endocrine/sodium-brain': ["cellscn2.js", "Cell", "Sodium and the brain: swelling, adapting, and correcting too fast"],
  'endocrine/cortisol-ex': ["cellscn3.js", "Tissue", "Too much cortisol: skin, muscle and bone are broken down"],
  'heart/myo-ap': ["cellscn.js", "Cell", "Heart muscle cell: action potential and contraction"],
  'heart/mi-cell': ["cellscn.js", "Cell", "Heart attack: plaque rupture to dying muscle"],
  'heart/mi-organ': ["cellscn.js", "Organ", "Cutaway: heart pumping, and what an infarct does to it"],
  'heart/hf-neuro': ["cellscn2.js", "Organ", "Heart failure: a weak pump and the hormones that make it worse"],
  'heart/reentry': ["cellscn2.js", "Tissue", "Re-entry: how one beat gets caught in a loop"],
  'heart/tamp': ["cellscn3.js", "Organ", "Tamponade: fluid in a sac that cannot stretch fast"],
  'heart/remodel': ["cellscn3.js", "Organ", "After the heart attack: how the ventricle changes shape"],
  'heart/as-valve': ["cellscn4.js", "Organ", "Aortic stenosis: a valve turns to stone over decades"],
  'heart/shock-spiral': ["cellscn4.js", "Organ", "Cardiogenic shock: a failing pump that starves itself"],
  'lungs/alv-ards': ["cellscn.js", "Cell", "Alveolus: gas exchange, then ARDS"],
  'lungs/bronchospasm': ["cellscn.js", "Tissue", "Airway in asthma and COPD: spasm, mucus and inflammation"],
  'lungs/vent-organ': ["cellscn.js", "Organ", "Cutaway: a ventilator breath, and a tension pneumothorax"],
  'lungs/pe-organ': ["cellscn2.js", "Organ", "Pulmonary embolism: a clot blocks the lung and strains the right heart"],
  'lungs/pneumonia': ["cellscn2.js", "Cell", "Pneumonia: an air sac fills with germs, white cells and fluid"],
  'lungs/emphysema': ["cellscn3.js", "Tissue", "Emphysema: the walls between the air sacs dissolve"],
  'lungs/ards-course': ["cellscn4.js", "Cell", "ARDS over weeks: leak, patch-up, then scar or recovery"],
  'lungs/surfactant': ["cellscn4.js", "Cell", "Surfactant: why a premature lung collapses with every breath"],
  'musculoskeletal/fx-heal': ["cellscn.js", "Tissue", "Fracture healing: hematoma to remodeled bone"],
  'musculoskeletal/bone-remodel': ["cellscn.js", "Cell", "Bone remodeling and osteoporosis"],
  'musculoskeletal/compartment': ["cellscn.js", "Organ", "Cutaway: compartment syndrome and rhabdomyolysis"],
  'musculoskeletal/avn-head': ["cellscn3.js", "Organ", "Avascular necrosis: the ball of the hip dies, then collapses"],
  'musculoskeletal/osteomyel': ["cellscn4.js", "Tissue", "Osteomyelitis: infection locked inside bone"],
  'nervous-system/axon-gbs': ["cellscn.js", "Cell", "Nerve signal along a myelinated axon, and Guillain-Barré"],
  'nervous-system/nmj-mg': ["cellscn.js", "Cell", "Nerve-to-muscle junction and myasthenia gravis"],
  'nervous-system/cord-organ': ["cellscn.js", "Organ", "Cutaway: spinal cord injury, the first hours"],
  'nervous-system/nerve-squeeze': ["cellscn2.js", "Cell", "A squeezed nerve: lost insulation, lost fiber, and regrowth"],
  'nervous-system/dysreflexia': ["cellscn3.js", "Organ", "Autonomic dysreflexia: a full bladder drives the pressure up"],
  'nervous-system/spastic': ["cellscn4.js", "Organ", "From spinal shock to spasticity: the reflex loses its brake"],
  'nervous-system/pain-sens': ["cellscn4.js", "Cell", "Sensitization: when the cord turns up the pain"],
  'renal/hyperk': ["cellscn.js", "Cell", "High potassium at the heart cell membrane"],
  'renal/atn': ["cellscn.js", "Cell", "Acute tubular necrosis: why the kidney stops working"],
  'renal/nephron-drugs': ["cellscn.js", "Organ", "Cutaway nephron: where each diuretic and ADH act"],
  'renal/glomerulus': ["cellscn2.js", "Tissue", "The glomerulus: filtration, nephrotic and nephritic"],
  'renal/raas': ["cellscn2.js", "Organ", "Renin–angiotensin–aldosterone: how the kidney defends blood pressure"],
  'renal/dialysis': ["cellscn2.js", "Tissue", "Hemodialysis: across the membrane"],
  'renal/adh-water': ["cellscn2.js", "Cell", "ADH and aquaporins: SIADH, diabetes insipidus and sodium"],
  'renal/rhabdo': ["cellscn2.js", "Tissue", "Rhabdomyolysis: muscle breakdown clogs the tubules"],
  'renal/pyelo': ["cellscn2.js", "Organ", "Urinary infection climbing to the kidney and the blood"],
  'renal/ckd': ["cellscn2.js", "Organ", "Chronic kidney disease: bones, blood and acid"],
  'reproductive/placenta': ["cellscn.js", "Tissue", "Placenta: how mother and baby exchange"],
  'reproductive/aortocaval': ["cellscn.js", "Organ", "Cutaway: the pregnant uterus pressing on the IVC and aorta"],
  'reproductive/pph': ["cellscn2.js", "Organ", "Postpartum hemorrhage: the uterus that will not contract"],
  'reproductive/previa': ["cellscn2.js", "Organ", "Bleeding in late pregnancy: placenta previa vs abruption"],
  'reproductive/erection': ["cellscn2.js", "Tissue", "Erection, PDE5 inhibitors and why nitrates are dangerous with them"],
  'vascular/dvt-pe': ["cellscn.js", "Tissue", "Deep vein clot: how it forms and breaks off"],
  'vascular/pe-organ': ["cellscn.js", "Organ", "Cutaway: a pulmonary embolus strains the right heart"],
  'vascular/sepsis-endo': ["cellscn.js", "Cell", "Septic shock at the vessel wall"],
  'vascular/athero': ["cellscn.js", "Cell", "Atherosclerosis: how a plaque is built"],
  'vascular/plaque-rupture': ["cellscn.js", "Tissue", "Plaque rupture: from a crack to a blocked artery"],
  'vascular/dissect-wall': ["cellscn.js", "Tissue", "Cutaway: aortic dissection splits the wall"],
  'vascular/dissect-organ': ["cellscn.js", "Organ", "Cutaway: where a dissection goes (Stanford A and B)"],
  'vascular/aaa-organ': ["cellscn.js", "Organ", "Cutaway: an abdominal aortic aneurysm grows and ruptures"],
  'vascular/compartment': ["cellscn.js", "Tissue", "Cross-section: compartment syndrome of the leg"],
  'vascular/starling': ["cellscn.js", "Cell", "Capillary: why fluid leaks out (edema)"],
};
export const CUTN = {ij: 'Central line in the neck vein', ijdial: 'Dialysis catheter in the neck vein', sc: 'Central line under the collarbone', fem: 'Central line in the groin', femdial: 'Dialysis catheter in the groin', art: 'Arterial line at the wrist', artfem: 'Arterial catheter in the groin', sheath: 'Femoral artery sheath, the way in for catheters', impella: 'Heart pump through the groin artery', iabp: 'Balloon pump in the aorta', io: 'Needle into the bone marrow', chest: 'Chest tube for air', chestfluid: 'Chest tube for blood or fluid', needle: 'Needle decompression', pericard: 'Needle into the heart sac', para: 'Needle into belly fluid', pacer: 'Pacemaker or ICD under the skin', ijpace: 'Pacing wire through the neck vein', ett: 'Breathing tube through the vocal cords', trach: 'Opening in the front of the neck (tracheostomy)', ng: 'Feeding tube to the stomach', nglung: 'Feeding tube gone wrong, into the lung', minnesota: 'Balloon tube for bleeding varices', liverabs: 'Drain into an abscess', chcy: 'Drain into the gallbladder', pancdrain: 'Drain into a pancreatic collection', evd: 'Drain into the brain’s ventricle', bolt: 'Pressure probe through the skull', epidural: 'Epidural catheter', femblock: 'Nerve block at the groin', traction: 'Traction on the leg', exfix: 'External fixator pins', pump: 'Insulin pump', cgm: 'Glucose sensor under the skin'};
export const KIDN = {foley: 'Bladder catheter', spc: 'Catheter through the belly wall into the bladder', avf: 'Dialysis fistula in the arm'};
export const OPN = {splenectomy: 'Laparotomy and splenectomy', dcl: 'Damage control laparotomy', relook: 'Return after damage control', sdh: 'Craniotomy for a subdural', hemic: 'Taking off half of the skull bone', fasc: 'Leg fasciotomy', tha: 'Hip replacement', acdf: 'Neck fusion from the front', tlif: 'Lower back fusion with screws and rods', cabg: 'Coronary bypass', lobectomy: 'Opening the chest: lobectomy', trach: 'Tracheostomy', hepat: 'Liver resection', nephrectomy: 'Kidney removal', sbr: 'Small bowel resection'};
const KIND = {c: ['🔍', 'Step by step in 3D, layer by layer'], k: ['🔍', 'Step by step in 3D, layer by layer'], Cell: ['🔬', 'Inside the cells, animated'], Tissue: ['🔬', 'Inside the tissue, animated'], Organ: ['✂️', 'The organ cut open, animated'], o: ['🔪', 'The whole operation, in the Surgery simulator']};
// what a button says: {icon, title, sub, href}
export function info(ref) {
  const m = /^([cko]):(.+)$/.exec(ref);
  if (m) { const n = (m[1] === 'c' ? CUTN : m[1] === 'k' ? KIDN : OPN)[m[2]]; return n && {ref, icon: KIND[m[1]][0], t: n, sub: KIND[m[1]][1], href: m[1] === 'o' ? '../surgery/?case=' + m[2] : ''}; }
  const s = SCN[ref]; return s && {ref, icon: KIND[s[1]][0], t: s[2].replace(/^(Cutaway|Cross-section): (.)/, (_, a, b) => b.toUpperCase()), sub: KIND[s[1]][1], href: ''};
}
const V = '?v=546', got = {};
const script = (src, mod, data) => got[src] || (got[src] = new Promise((ok, no) => { const s = document.createElement('script'); if (mod) s.type = 'module'; s.src = src; for (const k in data || {}) s.dataset[k] = data[k]; s.onload = ok; s.onerror = () => { delete got[src]; s.remove(); no(new Error(src)); }; document.head.append(s); }));
const look = () => window.AnimLook ? Promise.resolve() : script('../animlook.js' + V);
// scenes of different simulators can share an id, so each gets its simulator's name in front, with its zoom links
async function cell(ref) {
  const sim = ref.split('/')[0]; await look(); window.CellScenes = window.CellScenes || [];
  await script(`../${sim}/${SCN[ref][0]}${V}`);
  for (const s of window.CellScenes) if (!s.__w) { s.__w = 1; s.sim = ''; s.id = sim + '/' + s.id; for (const k of ['zin', 'zout']) if (s[k]) s[k] = sim + '/' + s[k]; }
  await script('../cellview.js' + V);
}
function kidPopup(id, title) {
  let p = document.getElementById(id);
  if (!p) { p = document.createElement('div'); p.id = id; p.className = 'pop'; p.innerHTML = '<div class="eh"><span class="et"></span><button class="emin" aria-label="Minimize">–</button><button class="ex" aria-label="Close">&times;</button></div><div class="eb"></div>'; document.body.append(p); p.querySelector('.ex').onclick = () => p.classList.remove('on'); p.querySelector('.emin').onclick = () => p.classList.toggle('min'); }
  p.querySelector('.et').textContent = title; p.classList.remove('min'); p.classList.add('on'); return p.querySelector('.eb');
}
// one scene box at a time
export function closeAll() { window.CellView && window.CellView.close(); for (const id of ['popCut', 'popK']) { const p = document.getElementById(id); p && p.classList.remove('on'); } }
let turn = 0;
export async function open(ref) {
  const me = ++turn, m = /^([ck]):(.+)$/.exec(ref);
  if (!m) { await cell(ref); if (me !== turn) return; closeAll(); window.CellView.open(ref); return; }
  if (m[1] === 'c') { await look(); await script('cutaway.js' + V, 1, {sim: 'whole', three: '../surgery/'}); if (me !== turn) return; closeAll(); await window.__cut.open(m[2]); return; }
  await look(); const K = await import('../renal/cutaway.js' + V); if (me !== turn) return; closeAll(); K.openCut(m[2], kidPopup);
}
