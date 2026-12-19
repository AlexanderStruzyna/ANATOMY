// Deep anatomy and physiology for the endocrine simulator: extra topics merged into window.ORGAN_PARTS (read by organparts.js).
// Part: [name, what and where, what it does, clinical, image search, numbers]. kind:'phys' topics list under "Physiology: how it works".
(() => {
const D = window.ORGAN_PARTS = window.ORGAN_PARTS || {};
const add = (k, o) => { if (D[k]) D[k].groups.push(...o.groups); else D[k] = o; };
const p = (n, w, d, c, v) => [n, w, d, c, '', v || ''];

add('Hidden endocrine organs', {aka: ['Adipose tissue', 'Leptin', 'Erythropoietin', 'Thymus', 'Calcitriol'],
 sum: 'Many organs that are not "glands" make hormones: heart, kidney, fat, gut, liver, skin, bone and thymus.',
 groups: [
 ['Organs', [
  p('Heart (natriuretic peptides)', 'Atrial and ventricular myocytes.', 'ANP and BNP cause natriuresis and vasodilation when the heart is stretched.', 'BNP and NT-proBNP diagnose and track heart failure.'),
  p('Kidney (EPO, renin, calcitriol)', 'Interstitial fibroblasts (EPO), juxtaglomerular cells (renin), proximal tubule (1-alpha-hydroxylase).', 'Red cell production, blood pressure, calcium.', 'CKD causes anaemia, renal bone disease and secondary hyperparathyroidism.'),
  p('Adipose tissue (leptin, adiponectin)', 'White fat cells.', 'Leptin signals energy stores to the hypothalamus (satiety); adiponectin improves insulin sensitivity.', 'Obesity causes leptin resistance; visceral fat releases inflammatory cytokines and drives insulin resistance.'),
  p('Liver (IGF-1, angiotensinogen, hepcidin, thrombopoietin)', 'Hepatocytes.', 'Growth signalling, blood pressure substrate, iron control, platelets.', 'IGF-1 is the screening test for acromegaly; low in malnutrition and liver failure.'),
  p('Skin (vitamin D)', '7-dehydrocholesterol converted by UVB.', 'First step of vitamin D synthesis.', 'Little sun, darker skin and age lower vitamin D; deficiency causes osteomalacia and secondary hyperparathyroidism.'),
  p('Bone (FGF23, osteocalcin)', 'Osteocytes make FGF23.', 'FGF23 makes the kidney waste phosphate and lowers calcitriol.', 'FGF23 rises early in CKD; very high FGF23 in tumour-induced osteomalacia.'),
  p('Thymus (thymosins)', 'Upper anterior mediastinum, largest in childhood.', 'T-cell maturation and selection.', 'Thymoma is linked to myasthenia gravis; thymectomy can help.'),
 ]],
 ]});

// ---------------- physiology ----------------
add('How hormones work', {kind: 'phys', aka: ['Hormone receptors', 'Negative feedback', 'Second messengers', 'Pulsatile secretion'],
 sum: 'Hormones are signals carried in blood. Their chemistry decides how they travel, which receptor they use and how fast they act.',
 groups: [
 ['Hormone types', [
  p('Peptide and protein hormones', 'Insulin, glucagon, ADH, PTH, ACTH, GH and others; water-soluble, stored in vesicles.', 'Bind cell-surface receptors; act in seconds to minutes via second messengers.', 'Short half-lives (minutes), so infusions are needed: insulin, vasopressin.', 'Insulin half-life about 5 minutes'),
  p('Steroid hormones', 'Cortisol, aldosterone, sex hormones, calcitriol; made from cholesterol on demand, not stored.', 'Cross membranes and bind nuclear receptors that change gene transcription: effects take hours.', 'Most circulate bound to carrier proteins (cortisol-binding globulin, albumin); low protein states change total levels.'),
  p('Amine hormones', 'Catecholamines (from tyrosine, water-soluble, surface receptors) and thyroid hormones (from tyrosine plus iodine, lipid-soluble, nuclear receptors).', 'Fast (catecholamines) or slow and broad (thyroid).', 'Thyroid hormone effects take days to weeks; T4 half-life about 7 days.'),
 ]],
 ['Signalling', [
  p('G-protein coupled receptors', 'Gs raises cAMP (beta receptors, glucagon, TSH, PTH, V2); Gi lowers cAMP (alpha-2, M2); Gq raises IP3 and calcium (alpha-1, V1, angiotensin II AT1, M3).', 'Translate one hormone into many effects.', 'Explains why vasopressin (V1, Gq) still works in severe acidosis when catecholamine receptors are down-regulated.'),
  p('Tyrosine kinase receptors', 'Insulin and IGF-1 receptors; JAK-STAT for GH, prolactin, EPO.', 'Growth and metabolic signalling.', 'Insulin resistance from post-receptor signalling defects in obesity, sepsis and steroids.'),
  p('Negative feedback', 'End hormone shuts off its own trigger hormones at hypothalamus and pituitary.', 'Keeps levels stable.', 'Primary failure: high trigger hormone (high TSH with low T4). Secondary (pituitary) failure: both low. Long-term steroids suppress ACTH: never stop them abruptly.'),
  p('Pulsatile and circadian rhythms', 'GnRH pulses every 60 to 120 minutes; cortisol peaks around waking; GH peaks in deep sleep.', 'Rhythms carry information.', 'Continuous GnRH agonist shuts down the axis (prostate cancer treatment). Random cortisol is hard to interpret in the ICU because rhythm is lost.'),
 ]],
 ]});

add('Hypothalamic-pituitary axes', {kind: 'phys', aka: ['HPA axis', 'HPT axis', 'HPG axis', 'Growth hormone axis', 'Prolactin'],
 sum: 'Five axes run from hypothalamus to anterior pituitary to target gland, plus the posterior pituitary hormones made in the hypothalamus.',
 groups: [
 ['Axes', [
  p('Adrenal axis (HPA)', 'CRH from the paraventricular nucleus, ACTH from corticotrophs, cortisol from the zona fasciculata.', 'Stress response, glucose, blood pressure, immune restraint.', 'Secondary adrenal insufficiency keeps aldosterone (RAAS-controlled), so potassium is normal; primary (Addison) causes high potassium and pigmentation from high ACTH.', 'Morning cortisol over about 400 to 500 nmol/L makes insufficiency unlikely'),
  p('Thyroid axis (HPT)', 'TRH to TSH to T4 (and some T3).', 'Sets metabolic rate.', 'TSH is the best screening test unless pituitary disease or critical illness is present. Euthyroid sick syndrome: low T3, then low T4 with normal or low TSH; do not treat.', 'TSH about 0.4 to 4.0 mU/L; free T4 about 10 to 22 pmol/L'),
  p('Gonadal axis (HPG)', 'Pulsatile GnRH to LH and FSH to testes or ovaries.', 'Sex hormones and gametes.', 'Critical illness, starvation, opioids and high prolactin all suppress GnRH.'),
  p('Growth hormone axis', 'GHRH stimulates and somatostatin inhibits GH; GH makes the liver release IGF-1.', 'Growth, protein building, raises glucose and frees fatty acids.', 'Acromegaly: high IGF-1, GH not suppressed by glucose. Critical illness: high GH, low IGF-1 (GH resistance).'),
  p('Prolactin control', 'Dopamine from the hypothalamus constantly inhibits lactotrophs.', 'Milk production.', 'Stalk compression or dopamine blockers (antipsychotics, metoclopramide) raise prolactin. Prolactinoma treated with cabergoline.', 'Prolactin under about 25 micrograms/L (non-pregnant women)'),
 ]],
 ]});

add('Glucose regulation', {kind: 'phys', aka: ['Insulin', 'Glucagon', 'Blood glucose', 'DKA', 'HHS', 'Hypoglycaemia', 'Counterregulation'],
 sum: 'Insulin is the only hormone that lowers glucose; four hormones raise it. Their balance decides between fed and fasting metabolism.',
 groups: [
 ['Hormones', [
  p('Insulin secretion', 'Glucose enters beta cells by GLUT2, ATP rises, K-ATP channels close, the cell depolarises, calcium enters and insulin is released in two phases.', 'Stores fuel: glucose uptake (GLUT4) in muscle and fat, glycogen, fat and protein synthesis, potassium into cells.', 'Sulfonylureas close K-ATP channels (long hypoglycaemia in overdose: octreotide helps). Insulin shifts potassium into cells; give potassium during DKA treatment.', 'Fasting glucose 3.9 to 5.5 mmol/L (70 to 100 mg/dL)'),
  p('C-peptide', 'Cleaved from proinsulin in equal amounts with insulin.', 'Marker of the body\'s own insulin production.', 'Hypoglycaemia with high insulin and low C-peptide means injected insulin; high both means insulinoma or sulfonylurea.'),
  p('Glucagon', 'Alpha cells; released by low glucose, amino acids and adrenaline.', 'Glycogen breakdown, gluconeogenesis and ketone production in the liver.', 'IM glucagon 1 mg for severe hypoglycaemia (needs glycogen stores). High-dose glucagon for beta-blocker overdose.'),
  p('Counterregulatory hormones', 'Glucagon (minutes), adrenaline (minutes), cortisol and GH (hours).', 'Defend against hypoglycaemia and raise glucose in stress.', 'Stress hyperglycaemia in critical illness: target about 7.8 to 10 mmol/L (140 to 180 mg/dL); tighter control raises hypoglycaemia and mortality (NICE-SUGAR).'),
 ]],
 ['Crises', [
  p('Diabetic ketoacidosis physiology', 'Absolute insulin lack plus high glucagon: lipolysis, hepatic ketogenesis (beta-hydroxybutyrate, acetoacetate), osmotic diuresis.', 'High-gap acidosis, dehydration and total body potassium depletion despite normal or high serum K.', 'Fluids first, then fixed-rate insulin 0.1 unit/kg/h once K is at least 3.3 to 3.5 mmol/L; add dextrose when glucose falls under about 14 mmol/L; continue until ketones clear.', 'Ketones over 3 mmol/L, pH under 7.3 or HCO3 under 15 to 18'),
  p('Hyperosmolar hyperglycaemic state', 'Some insulin remains (prevents ketosis) but glucose rises very high over days with severe water loss.', 'Extreme hyperosmolality and dehydration.', 'Slower, careful fluid correction; aim osmolality fall of about 3 to 8 mOsm/kg/h; high clot risk: thromboprophylaxis.', 'Glucose often over 30 mmol/L, osmolality over 320'),
  p('Hypoglycaemia response', 'Symptoms at about 3 mmol/L: adrenergic (sweat, tremor, palpitations) then neuroglycopenic (confusion, seizures, coma).', 'Warning system.', 'Beta-blockers and repeated episodes blunt awareness. Treat with 15 to 20 g fast glucose or IV 10 to 20 percent dextrose; recheck in 15 minutes.', 'Level 2 hypoglycaemia under 3.0 mmol/L (54 mg/dL)'),
 ]],
 ]});

add('Thyroid hormone in depth', {kind: 'phys', aka: ['Thyroid hormone', 'T3', 'T4', 'Thyroid storm', 'Myxoedema coma', 'Iodine'],
 sum: 'Thyroid hormone sets the metabolic rate of almost every cell; T4 is the stored prohormone and T3 the active form.',
 groups: [
 ['Making and activating', [
  p('Iodide trapping', 'Sodium-iodide symporter on follicular cells pulls iodide from blood.', 'First step of synthesis.', 'Blocked by perchlorate; radioactive iodine uses it for imaging and ablation. Iodine contrast can trigger thyrotoxicosis (Jod-Basedow) in nodular goitre.'),
  p('Organification and coupling', 'Thyroid peroxidase attaches iodine to tyrosines on thyroglobulin, then couples them into T4 and T3 stored in colloid.', 'Stores weeks of hormone.', 'Methimazole and propylthiouracil block thyroid peroxidase; PTU also blocks T4 to T3 conversion (used in thyroid storm and first trimester).'),
  p('Peripheral conversion', 'Deiodinases in liver, kidney and muscle convert T4 to active T3 or inactive reverse T3.', 'About 80 percent of T3 is made outside the thyroid.', 'Critical illness, steroids, propranolol and amiodarone reduce conversion.', 'T4 about 90 percent of secretion; T3 is 3 to 4 times more potent'),
  p('Thyroid hormone actions', 'Nuclear receptors increase Na/K ATPase, beta receptors, mitochondrial activity and protein turnover.', 'Raises heat production, heart rate, contractility and oxygen use.', 'Thyroid storm: fever, AF, heart failure, delirium (Burch-Wartofsky score). Treat beta-blocker, PTU or methimazole, then iodine an hour later, steroids, cooling. Myxoedema coma: hypothermia, bradycardia, hyponatraemia, hypoventilation; IV levothyroxine plus hydrocortisone.'),
 ]],
 ]});

add('Cortisol and the stress response', {kind: 'phys', aka: ['Cortisol', 'Stress response', 'Adrenal insufficiency', 'Adrenal crisis', 'Steroids'],
 sum: 'Cortisol keeps blood pressure, glucose and the immune response in balance. In illness, too little can be fatal.',
 groups: [
 ['Actions', [
  p('Metabolic effects of cortisol', 'Gluconeogenesis, protein breakdown, fat redistribution, insulin resistance.', 'Supplies fuel during stress.', 'Steroid-induced hyperglycaemia mainly in the afternoon and evening after morning dosing.'),
  p('Vascular effects of cortisol', 'Increases vascular sensitivity to catecholamines and angiotensin II.', 'Maintains blood pressure.', 'Hydrocortisone 200 mg/day in septic shock needing ongoing vasopressors shortens shock duration.'),
  p('Immune effects of cortisol', 'Suppresses cytokines, lymphocytes, eosinophils; raises neutrophils (demargination).', 'Restrains inflammation.', 'Steroids raise the white count (not infection); prolonged use causes infections, poor wound healing, myopathy.'),
  p('Steroid equivalence', 'Glucocorticoid and mineralocorticoid strength differ by drug.', 'Choose the right steroid for the job.', 'Hydrocortisone 20 mg = prednisolone 5 mg = methylprednisolone 4 mg = dexamethasone 0.75 mg. Dexamethasone has almost no mineralocorticoid effect; fludrocortisone is almost pure mineralocorticoid.'),
 ]],
 ['When it fails', [
  p('Adrenal crisis', 'Sudden lack of cortisol (with or without aldosterone) during stress.', 'Shock unresponsive to fluids and pressors, vomiting, abdominal pain, hypoglycaemia, hyponatraemia, hyperkalaemia (primary).', 'Hydrocortisone 100 mg IV immediately, then 200 mg/day; do not wait for test results. Sick day rules: double oral dose in illness.'),
  p('Critical illness-related corticosteroid insufficiency', 'Inadequate cortisol activity for the severity of illness, from reduced production, tissue resistance and lower binding proteins.', 'Relative adrenal failure.', 'Diagnosis is difficult (delta cortisol under 250 nmol/L after ACTH, or random under about 275); treatment is guided mainly by vasopressor need.'),
 ]],
 ]});

add('Catecholamines and receptors', {kind: 'phys', aka: ['Adrenaline', 'Noradrenaline', 'Epinephrine', 'Norepinephrine', 'Alpha receptors', 'Beta receptors', 'Phaeochromocytoma'],
 sum: 'The adrenal medulla and sympathetic nerves release catecholamines that act on alpha and beta receptors, the targets of most vasopressors and inotropes.',
 groups: [
 ['Synthesis', [
  p('Catecholamine synthesis', 'Tyrosine to L-DOPA (tyrosine hydroxylase, rate-limiting) to dopamine to noradrenaline; PNMT (cortisol-induced) in the adrenal medulla makes adrenaline.', 'Adrenal medulla releases about 80 percent adrenaline.', 'Metabolised by COMT and MAO to metanephrines: plasma free metanephrines diagnose phaeochromocytoma. MAO inhibitors interact with tyramine and pressors.'),
 ]],
 ['Receptors', [
  p('Alpha-1 receptors', 'Vascular smooth muscle (Gq).', 'Vasoconstriction, pupil dilation, sphincter contraction.', 'Phenylephrine is a pure alpha-1 agonist: raises pressure, may cause reflex bradycardia. Extravasation of pressors causes tissue necrosis: phentolamine.'),
  p('Alpha-2 receptors', 'Presynaptic nerve terminals and brainstem (Gi).', 'Reduce sympathetic outflow.', 'Clonidine and dexmedetomidine: sedation, lower BP and heart rate; rebound hypertension on abrupt stop.'),
  p('Beta-1 receptors', 'Heart and juxtaglomerular cells (Gs).', 'Raise heart rate, contractility, conduction and renin release.', 'Dobutamine (mainly beta-1) for low output; beta-blockers in MI, heart failure, rate control.'),
  p('Beta-2 receptors', 'Bronchial and vascular smooth muscle, liver, skeletal muscle (Gs).', 'Bronchodilation, vasodilation, glycogen breakdown, potassium into cells.', 'Salbutamol lowers potassium and raises lactate. Non-selective beta-blockers can trigger bronchospasm.'),
  p('Vasopressor receptor profiles', 'Noradrenaline: alpha-1 more than beta-1. Adrenaline: beta at low dose, alpha at high dose. Dopamine: D1, then beta, then alpha with dose. Vasopressin: V1 (non-adrenergic).', 'Choose the drug for the haemodynamic problem.', 'Noradrenaline is first line in septic shock; add vasopressin when noradrenaline reaches about 0.25 to 0.5 microg/kg/min; adrenaline raises lactate via beta-2.'),
 ]],
 ]});
})();
