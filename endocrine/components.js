// Organ components for the endocrine simulator, read by ../organparts.js. Part: [name, what and where, what it does,
// clinical, Wikimedia Commons image search (used only by tools/partsimg/fetch.py)].
window.ORGAN_PARTS = {
'Hypothalamus': {aka:['Hypothalamus'], sum:'Small region below the thalamus around the third ventricle that links the nervous and endocrine systems through releasing hormones and the posterior pituitary.',
 pics:[['Hypothalamus on MRI', 'hypothalamus MRI sagittal']],
 groups:[
 ['Nuclei', [
  ['Paraventricular nucleus', 'Beside the top of the third ventricle.', 'Makes CRH, TRH, oxytocin and some ADH; drives the stress response.', 'Damaged by surgery or tumours near the third ventricle: diabetes insipidus and adrenal insufficiency.'],
  ['Supraoptic nucleus', 'Above the optic chiasm.', 'Makes most ADH (vasopressin); osmoreceptors nearby sense plasma osmolality.', 'Central diabetes insipidus after head injury and pituitary surgery: dilute polyuria, rising sodium; treat with desmopressin.'],
  ['Arcuate nucleus', 'Base of the third ventricle near the median eminence.', 'GHRH, dopamine (prolactin brake), kisspeptin and GnRH pulses, appetite control (leptin acts here).', 'Antipsychotics block dopamine: high prolactin, galactorrhoea, amenorrhoea.'],
  ['Suprachiasmatic nucleus', 'Above the optic chiasm, gets direct retinal input.', 'Master circadian clock driving cortisol and melatonin rhythms.', 'ICU light and noise disrupt it: delirium and sleep loss.'],
  ['Preoptic and anterior nuclei', 'Front of the hypothalamus.', 'Temperature set point (raised by prostaglandin E2 in fever), GnRH neurons.', 'Paracetamol and NSAIDs lower the febrile set point; hypothalamic injury causes central fever.'],
  ['Lateral and ventromedial areas', 'Feeding and satiety centres.', 'Hunger (lateral, orexin) and satiety (ventromedial).', 'Hypothalamic obesity after craniopharyngioma surgery; orexin loss causes narcolepsy.'],
  ['Mammillary bodies', 'Paired bumps at the back of the hypothalamus.', 'Memory circuit (Papez).', 'Shrink in Wernicke-Korsakoff syndrome: give thiamine before glucose in at-risk patients.'],
 ]],
 ['Connections', [
  ['Median eminence and portal capillaries', 'Floor of the hypothalamus outside the blood-brain barrier.', 'Releasing hormones enter the hypophyseal portal veins to the anterior pituitary.', 'Stalk section stops this: all anterior hormones fall except prolactin (dopamine brake lost).'],
  ['Hypothalamo-hypophyseal tract', 'Axons from supraoptic and paraventricular nuclei down the stalk.', 'Carry ADH and oxytocin to the posterior pituitary.'],
 ]],
]},

'Pituitary gland': {aka:['Pituitary', 'Pituitary gland', 'Hypophysis', 'Anterior pituitary', 'Posterior pituitary'], sum:'Pea-sized gland (about 0.6 g) in the sella turcica under the optic chiasm: anterior lobe from oral ectoderm, posterior lobe from the brain.',
 pics:[['Pituitary histology', 'pituitary gland histology acidophils basophils'], ['Pituitary MRI', 'pituitary MRI coronal']],
 groups:[
 ['Parts', [
  ['Sella turcica and diaphragma sellae', 'Bony saddle of the sphenoid with a dural roof pierced by the stalk.', 'Houses the gland.', 'Enlarged sella with macroadenomas; empty sella syndrome.'],
  ['Pituitary stalk (infundibulum)', 'Connects hypothalamus to the gland.', 'Carries axons and portal veins.', 'Stalk thickening in histiocytosis, sarcoid, hypophysitis; stalk compression raises prolactin.'],
  ['Anterior lobe (adenohypophysis)', 'About 80% of the gland, epithelial cords with fenestrated capillaries.', 'Makes six hormones (GH, PRL, ACTH, TSH, FSH, LH).', 'Sheehan syndrome after postpartum haemorrhage (cannot breastfeed); apoplexy (sudden headache, visual loss, needs steroids).'],
  ['Pars intermedia', 'Thin zone with colloid cysts between lobes.', 'Vestigial in adults (MSH).', 'Rathke cleft cysts arise here.'],
  ['Posterior lobe (neurohypophysis)', 'Axon terminals and pituicytes; bright spot on T1 MRI.', 'Stores and releases ADH and oxytocin.', 'Loss of the bright spot in central diabetes insipidus.'],
  ['Cavernous sinuses', 'Venous sinuses each side holding the ICA and nerves III, IV, V1, V2 and VI.', 'Lateral relations.', 'Adenomas invading them cause diplopia; carotid-cavernous fistula.'],
  ['Optic chiasm', 'Above the diaphragma sellae.', 'Crossing of nasal retinal fibres.', 'Compression by a macroadenoma: bitemporal hemianopia.'],
 ]],
 ['Anterior pituitary cells', [
  ['Somatotrophs', 'Acidophils, about 50% of cells.', 'Growth hormone (drives IGF-1 from the liver).', 'Acromegaly; GH deficiency.'],
  ['Lactotrophs', 'Acidophils.', 'Prolactin (milk production), held down by dopamine.', 'Prolactinoma is the commonest functioning adenoma: treat with cabergoline.'],
  ['Corticotrophs', 'Basophils.', 'ACTH (from POMC, with MSH: pigmentation).', 'Cushing disease; Addison patients look tanned because of high ACTH and MSH.'],
  ['Thyrotrophs', 'Basophils.', 'TSH.', 'Central hypothyroidism: low T4 with low or normal TSH (do not rely on TSH).'],
  ['Gonadotrophs', 'Basophils.', 'FSH and LH.', 'Continuous GnRH agonists shut them down (prostate cancer, IVF).'],
  ['Folliculostellate cells', 'Supporting star-shaped cells.', 'Paracrine regulation.'],
 ]],
]},

'Thyroid gland': {aka:['Thyroid', 'Thyroid gland'], sum:'Butterfly-shaped gland (15 to 25 g) wrapped around the trachea at C5 to T1, storing hormone in colloid-filled follicles.',
 pics:[['Thyroid follicles', 'thyroid follicles histology colloid'], ['Thyroid ultrasound', 'thyroid ultrasound normal']],
 groups:[
 ['Gross parts', [
  ['Right and left lobes', 'Pear-shaped lobes beside the larynx and trachea.', 'Hormone production.', 'Nodules: ultrasound features and FNA decide management.'],
  ['Isthmus', 'Band across the 2nd to 4th tracheal rings.', 'Joins the lobes.', 'Divided or retracted during surgical tracheostomy.'],
  ['Pyramidal lobe and thyroglossal duct', 'Upward extension from the isthmus in about half of people, remnant of the thyroglossal duct.', 'Developmental track from the tongue base (foramen caecum).', 'Thyroglossal cyst moves up when the tongue is protruded.'],
  ['Capsule and pretracheal fascia', 'Fibrous capsule inside the pretracheal fascia attached to the larynx.', 'Thyroid moves with swallowing.', 'A goitre extends behind the sternum and can compress the trachea (difficult airway).'],
 ]],
 ['Microscopic structure', [
  ['Thyroid follicle', 'Sphere of cuboidal cells around colloid; about 3 million follicles.', 'Functional unit.', 'Tall cells and scalloped colloid in Graves disease; flat cells and lots of colloid when inactive.', 'thyroid follicle'],
  ['Colloid and thyroglobulin', 'Protein-rich store of thyroglobulin carrying iodinated tyrosines.', 'Stores weeks of hormone.', 'Thyroglobulin is a tumour marker after thyroidectomy for differentiated cancer.'],
  ['Follicular cells (thyrocytes)', 'Take up iodide (NIS), oxidise and attach it (thyroid peroxidase), then release T4 and T3.', 'Make thyroid hormone under TSH.', 'Anti-TPO antibodies in Hashimoto; carbimazole and PTU block TPO; PTU also blocks T4 to T3 conversion (thyroid storm).'],
  ['Parafollicular C cells', 'Pale cells between follicles.', 'Calcitonin.', 'Medullary thyroid carcinoma (MEN2): calcitonin tumour marker.'],
 ]],
 ['Blood and nerves', [
  ['Superior and inferior thyroid arteries', 'Superior from external carotid; inferior from thyrocervical trunk.', 'Rich supply.', 'External branch of superior laryngeal nerve runs with the superior artery (voice pitch); recurrent laryngeal with the inferior artery.'],
  ['Recurrent laryngeal nerve', 'In the tracheo-oesophageal groove behind the lobes.', 'Vocal cord movement.', 'Bilateral injury after thyroidectomy can cause airway obstruction; neck haematoma after thyroidectomy: open the wound at the bedside.'],
 ]],
]},

'Parathyroid glands': {aka:['Parathyroid', 'Parathyroid glands', 'Parathyroids'], sum:'Usually four rice-grain glands (about 30 to 50 mg each) behind the thyroid that set blood calcium through PTH.',
 pics:[['Parathyroid histology', 'parathyroid gland histology chief cells oxyphil']],
 groups:[
 ['Parts and cells', [
  ['Superior parathyroids', 'From the 4th pharyngeal pouch; more constant position near the cricothyroid junction.', 'PTH.'],
  ['Inferior parathyroids', 'From the 3rd pouch (with the thymus); position varies, can be in the mediastinum.', 'PTH.', 'Ectopic adenomas found with sestamibi scanning.'],
  ['Chief cells', 'Small cells with calcium-sensing receptors.', 'Secrete PTH when calcium falls (raises bone release, renal reabsorption and vitamin D activation).', 'Cinacalcet activates the calcium-sensing receptor in secondary hyperparathyroidism of CKD.'],
  ['Oxyphil cells', 'Larger pink cells packed with mitochondria, increase with age.', 'Unknown.'],
  ['Stromal fat', 'Fat increases with age.', 'Support.'],
  ['Adenoma vs hyperplasia', 'One enlarged gland (about 85% of primary hyperparathyroidism) vs all four.', 'Pathology.', 'Hypercalcaemia: bones, stones, abdominal groans and psychic moans. Post-thyroidectomy hypocalcaemia: perioral tingling, Chvostek and Trousseau signs.'],
 ]],
]},

'Adrenal glands': {aka:['Adrenal', 'Adrenal gland', 'Adrenal glands', 'Adrenal cortex', 'Adrenal medulla'], sum:'Pyramid (right) and crescent (left) shaped glands on the kidneys: steroid-making cortex in three zones around a catecholamine-making medulla.',
 pics:[['Adrenal histology', 'adrenal gland histology zones'], ['Adrenal CT', 'adrenal gland CT']],
 groups:[
 ['Cortex zones ("salt, sugar, sex")', [
  ['Capsule', 'Fibrous coat with arteries entering.', 'Support and blood inflow from outside in.'],
  ['Zona glomerulosa', 'Thin outer layer of arched cell clusters; aldosterone synthase.', 'Aldosterone (driven by angiotensin II and potassium, not ACTH).', 'Primary aldosteronism: resistant hypertension with low potassium; Addison loses it (high potassium, low sodium).'],
  ['Zona fasciculata', 'Widest layer of pale lipid-laden cells in columns.', 'Cortisol (ACTH-driven), with a morning peak.', 'Stress-dose hydrocortisone; long-term steroids suppress it (adrenal crisis if stopped suddenly); critical-illness-related corticosteroid insufficiency.', 'zona fasciculata histology'],
  ['Zona reticularis', 'Inner network of cords with lipofuscin.', 'Adrenal androgens (DHEA, DHEA-S).', '21-hydroxylase deficiency (CAH) diverts precursors to androgens: virilisation and salt wasting.'],
 ]],
 ['Medulla', [
  ['Chromaffin cells', 'Brown-staining with chromium salts; modified postganglionic sympathetic neurons supplied by preganglionic splanchnic fibres.', 'Release adrenaline (needs cortisol for PNMT) and noradrenaline.', 'Phaeochromocytoma: plasma metanephrines; alpha-blockade (phenoxybenzamine) before surgery.', 'adrenal medulla chromaffin cells'],
  ['Sustentacular cells', 'Supporting cells around chromaffin cells.', 'Support.'],
 ]],
 ['Blood supply', [
  ['Three adrenal arteries', 'Superior (inferior phrenic), middle (aorta), inferior (renal).', 'Rich supply.'],
  ['Adrenal veins', 'Single vein: right into the IVC, left into the left renal vein.', 'Drainage.', 'Adrenal vein sampling localises aldosterone excess; bilateral adrenal haemorrhage in meningococcal sepsis (Waterhouse-Friderichsen) and anticoagulation.'],
 ]],
]},

'Endocrine pancreas': {aka:['Pancreas', 'Islets', 'Islets of Langerhans', 'Pancreatic islets'], sum:'About one million islets scattered through the pancreas, densest in the tail, make insulin, glucagon and somatostatin.',
 pics:[['Islet of Langerhans', 'islet of langerhans histology'], ['Islet immunostain', 'pancreatic islet insulin glucagon immunofluorescence']],
 groups:[
 ['Islet cells', [
  ['Beta cells', '60 to 70% of islet cells, central.', 'Insulin and amylin, released when glucose enters via GLUT2 and closes K-ATP channels.', 'Sulfonylureas close K-ATP channels (hypoglycaemia risk); DKA when insulin is absent: fluids, insulin infusion, potassium.'],
  ['Alpha cells', 'About 20%, peripheral.', 'Glucagon in fasting and stress.', 'Glucagon IM for hypoglycaemia; glucagonoma causes necrolytic migratory erythema.'],
  ['Delta cells', '5 to 10%.', 'Somatostatin (local brake).'],
  ['PP cells', 'Few, in the head.', 'Pancreatic polypeptide.'],
  ['Islet capillaries', 'Fenestrated network, flowing from beta to alpha cells.', 'Fast hormone exit; insulin locally suppresses glucagon.'],
  ['Islet innervation', 'Vagal (insulin up) and sympathetic (insulin down, glucagon up).', 'Fine control.', 'Stress hyperglycaemia in critical illness; beta-blockers mask hypoglycaemia symptoms.'],
 ]],
]},

'Pineal gland': {aka:['Pineal', 'Pineal gland'], sum:'Tiny cone (about 0.1 g) in the roof of the third ventricle that releases melatonin at night.',
 pics:[['Pineal histology', 'pineal gland histology corpora arenacea']],
 groups:[
 ['Parts and cells', [
  ['Pinealocytes', 'Modified photoreceptor-like cells.', 'Make melatonin from serotonin in darkness (signal via SCN and sympathetic chain).', 'Melatonin for jet lag and delirium prevention (evidence mixed).'],
  ['Corpora arenacea (brain sand)', 'Calcium deposits increasing with age.', 'No function.', 'Calcified pineal is a midline marker on CT; shift suggests mass effect.'],
  ['Pineal region', 'Above the tectum of the midbrain.', 'Relations.', 'Pineal tumours compress the tectum (Parinaud syndrome: upgaze palsy) and aqueduct (hydrocephalus).'],
 ]],
]},
};
