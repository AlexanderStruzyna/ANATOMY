// Organ components for the kidney and urinary simulator, read by ../organparts.js. Part: [name, what and where,
// what it does, clinical, Wikimedia Commons image search (used only by tools/partsimg/fetch.py)].
window.ORGAN_PARTS = {
'Kidney': {aka:['Kidney', 'Left kidney', 'Right kidney', 'Kidneys', 'Renal'], sum:'Paired retroperitoneal organs (T12 to L3, about 150 g each) that get 20 to 25% of cardiac output, filter about 180 L of plasma a day and make about 1.5 L of urine.',
 pics:[['Kidney cut in half', 'kidney cross section specimen human'], ['Renal cortex histology', 'renal cortex histology glomerulus'], ['Kidney ultrasound', 'normal kidney ultrasound']],
 groups:[
 ['Gross parts', [
  ['Renal capsule', 'Tough fibrous coat over the kidney.', 'Protects and limits swelling.', 'Stretching it causes flank pain in pyelonephritis and obstruction; subcapsular haematoma after biopsy.'],
  ['Perirenal fat and Gerota fascia', 'Fat around kidney and adrenal, enclosed by renal (Gerota) fascia.', 'Cushions and contains the kidney.', 'Contains bleeding from renal trauma; perinephric abscess spreads within it.'],
  ['Renal cortex', 'Outer 1 cm, granular, holds glomeruli and convoluted tubules; renal columns dip between pyramids.', 'Filtration and most reabsorption.', 'Cortical necrosis in severe shock and obstetric haemorrhage; bright cortex on ultrasound in chronic kidney disease.', 'renal cortex medulla gross'],
  ['Renal medulla and pyramids', '8 to 18 striated cone-shaped pyramids with loops of Henle and collecting ducts.', 'Concentrates urine using the countercurrent gradient (up to 1200 mOsm/kg at the tip).', 'Medulla has low oxygen: vulnerable to ischaemia and NSAIDs; papillary necrosis in diabetes, sickle cell and analgesic abuse.'],
  ['Renal papilla', 'Tip of each pyramid, perforated by ducts of Bellini.', 'Releases urine into a minor calyx.', 'Sloughed papillae can obstruct the ureter.'],
  ['Minor and major calyces', 'Cups around papillae merging into 2 to 3 major calyces.', 'Collect urine.', 'Staghorn calculi fill the calyces (struvite, Proteus).'],
  ['Renal pelvis', 'Funnel joining the calyces, narrowing to the ureter at the pelviureteric junction.', 'Drains urine; peristalsis begins at pacemaker cells here.', 'Hydronephrosis shows as a dilated pelvis on ultrasound; PUJ obstruction.', 'hydronephrosis ultrasound'],
  ['Renal hilum and sinus', 'Medial slit with vein (front), artery (middle), pelvis (back) and sinus fat.', 'Gateway for vessels and ureter.', 'Remember VAP from front to back.'],
 ]],
 ['Nephron (about 1 million per kidney)', [
  ['Glomerulus', 'Tuft of fenestrated capillaries between afferent and efferent arterioles.', 'Filters about 125 mL/min (GFR).', 'Nephrotic (protein over 3.5 g/day, podocyte injury) vs nephritic (blood, casts, hypertension) syndromes.', 'glomerulus histology'],
  ['Bowman capsule', 'Double-walled cup: parietal layer and visceral podocytes; Bowman space collects filtrate.', 'Receives filtrate.', 'Crescents in Bowman space mean rapidly progressive glomerulonephritis: an emergency.'],
  ['Glomerular filtration barrier', 'Fenestrated endothelium, negatively charged basement membrane and podocyte slit diaphragms (nephrin).', 'Blocks cells and most protein (above about 70 kDa) by size and charge.', 'Loss of charge or podocyte injury lets albumin through: albuminuria, an early sign of diabetic kidney disease.', 'podocyte electron micrograph'],
  ['Proximal convoluted tubule', 'Cuboidal cells with tall brush border and many mitochondria.', 'Reabsorbs about 65% of Na and water, all glucose and amino acids, most bicarbonate and phosphate; secretes drugs.', 'Acute tubular necrosis (ischaemia, contrast, aminoglycosides) hits here; muddy brown casts. SGLT2 inhibitors act here. Fanconi syndrome.', 'proximal convoluted tubule histology'],
  ['Loop of Henle, thin descending limb', 'Flat cells, water-permeable, salt-impermeable.', 'Water leaves into the hypertonic medulla.'],
  ['Thick ascending limb', 'Impermeable to water; NKCC2 pumps Na, K and 2 Cl out ("diluting segment").', 'Builds the medullary gradient; reabsorbs about 25% of Na, plus Ca and Mg.', 'Loop diuretics (furosemide) block NKCC2: hypokalaemia, hypomagnesaemia, more calcium in urine. Bartter syndrome.'],
  ['Macula densa', 'Crowded cells of the thick ascending limb touching the afferent arteriole.', 'Senses NaCl and adjusts GFR (tubuloglomerular feedback) and renin.', 'Part of the juxtaglomerular apparatus.'],
  ['Juxtaglomerular cells', 'Modified smooth muscle in the afferent arteriole wall.', 'Release renin when perfusion falls, starting the renin-angiotensin-aldosterone system.', 'Renal artery stenosis drives renin: hypertension; ACE inhibitors can drop GFR in bilateral stenosis.'],
  ['Distal convoluted tubule', 'Cuboidal cells, no brush border.', 'NaCl reabsorption by NCC; calcium reabsorption (PTH).', 'Thiazides block NCC: hyponatraemia, hypokalaemia, hypercalcaemia. Gitelman syndrome.'],
  ['Collecting duct principal cells', 'Pale cells with ENaC and aquaporin-2.', 'Aldosterone drives Na in and K out; ADH inserts aquaporin-2 to concentrate urine.', 'Spironolactone and amiloride spare K here (risk hyperkalaemia); lithium causes nephrogenic diabetes insipidus; SIADH.'],
  ['Collecting duct intercalated cells', 'Type A secrete H+, type B secrete bicarbonate.', 'Fine-tune acid-base.', 'Type 1 (distal) renal tubular acidosis: cannot acidify urine, kidney stones.'],
 ]],
 ['Interstitium and other cells', [
  ['Renal interstitium', 'Connective tissue between tubules.', 'Holds vessels; fibroblast-like cells make erythropoietin.', 'Acute interstitial nephritis from drugs (PPIs, penicillins, NSAIDs): rash, fever, white cell casts.'],
  ['Erythropoietin-producing cells', 'Peritubular fibroblasts in the cortex.', 'Make EPO when oxygen delivery falls.', 'Anaemia of CKD; treated with ESAs once iron replete.'],
  ['Mesangial cells', 'Support cells between glomerular capillaries.', 'Contract, clear debris, hold the tuft.', 'IgA nephropathy deposits in the mesangium: haematuria days after a sore throat.'],
 ]],
 ['Blood vessels', [
  ['Renal artery', 'From the aorta at L1/L2; the right passes behind the IVC.', 'Delivers about 1 L/min of blood.', 'Renal artery stenosis (atherosclerosis, fibromuscular dysplasia) and dissection.', 'renal angiography'],
  ['Segmental, interlobar and arcuate arteries', 'End arteries with no anastomoses.', 'Distribute blood.', 'Blockage causes wedge-shaped infarcts.'],
  ['Afferent and efferent arterioles', 'Before and after the glomerulus.', 'Their tone sets glomerular pressure and GFR.', 'NSAIDs constrict afferent (block prostaglandins), ACE inhibitors dilate efferent (block angiotensin II): together with diuretics the "triple whammy" for AKI.'],
  ['Peritubular capillaries and vasa recta', 'Second capillary bed around tubules; vasa recta loop into the medulla.', 'Return reabsorbed water and keep the medullary gradient.'],
  ['Renal vein', 'Drains into the IVC; the left is longer and passes between the aorta and SMA.', 'Drainage.', 'Left renal vein receives left gonadal and adrenal veins: left varicocele with renal tumours; nutcracker syndrome.'],
 ]],
]},

'Ureter': {aka:['Ureter', 'Ureters', 'Left ureter', 'Right ureter'], sum:'Muscular tubes about 25 cm long carrying urine from renal pelvis to bladder by peristalsis.',
 pics:[['Ureter histology', 'ureter histology transitional epithelium'], ['Kidney stone on CT', 'ureteric stone CT']],
 groups:[
 ['Course and narrowings', [
  ['Pelviureteric junction', 'Where the renal pelvis narrows into the ureter.', 'First narrowing.', 'Common site for stones to lodge; congenital PUJ obstruction.'],
  ['Abdominal ureter', 'Runs down on psoas, behind the gonadal vessels.', 'Conducts urine.', 'Visible along the tips of the lumbar transverse processes on X-ray.'],
  ['Pelvic brim crossing', 'Crosses the bifurcation of the common iliac artery.', 'Second narrowing.', 'Stones stick here.'],
  ['Pelvic ureter', 'Runs under the uterine artery ("water under the bridge") or vas deferens.', 'Conducts urine.', 'Can be clipped or cut during hysterectomy.'],
  ['Vesicoureteric junction', 'Oblique path through the bladder wall about 2 cm long.', 'Acts as a flap valve against reflux; narrowest point.', 'Most common site for stones to impact; vesicoureteric reflux in children causes pyelonephritis and scarring.'],
 ]],
 ['Wall', [
  ['Urothelium', 'Transitional epithelium with umbrella cells and uroplakin plaques.', 'Impermeable to urine; stretches.', 'Urothelial carcinoma can arise anywhere along it (smoking, aromatic amines).', 'urothelium histology umbrella cells'],
  ['Muscularis', 'Inner longitudinal and outer circular in upper two thirds; extra outer longitudinal layer in the lower third.', 'Peristalsis 1 to 5 times a minute.', 'Spasm against a stone causes colicky loin-to-groin pain; tamsulosin relaxes it to help stones pass.'],
  ['Adventitia and blood supply', 'Segmental vessels from renal, gonadal, iliac and vesical arteries in the adventitia.', 'Supply.', 'Stripping the adventitia in surgery can leave the ureter ischaemic and stenosed.'],
 ]],
]},

'Bladder': {aka:['Bladder', 'Urinary bladder'], sum:'Hollow muscular reservoir in the pelvis holding about 400 to 600 mL, with the trigone, detrusor muscle and sphincters controlling storage and voiding.',
 pics:[['Cystoscopy', 'cystoscopy normal bladder'], ['Bladder wall histology', 'urinary bladder histology']],
 groups:[
 ['Gross parts', [
  ['Apex', 'Points to the pubic symphysis; urachus remnant (median umbilical ligament) runs to the umbilicus.', 'Anchor.', 'Patent urachus leaks urine at the umbilicus; urachal adenocarcinoma.'],
  ['Dome (superior surface)', 'Covered by peritoneum.', 'Expands upward when full, rising above the pubis.', 'Rupture of the dome causes intraperitoneal urine leak (needs surgery); full bladder palpable above the pubis in retention.'],
  ['Body', 'Main part.', 'Storage.'],
  ['Trigone', 'Smooth triangle between the two ureteric orifices and the internal urethral opening.', 'Fixed, does not stretch; sensitive.', 'Catheter balloons and stones irritate it: bladder spasm.', 'bladder trigone cystoscopy'],
  ['Ureteric orifices', 'Slit-like openings at the upper corners of the trigone.', 'Let urine in, close on bladder contraction.', 'Seen at cystoscopy; jets of urine confirm each kidney drains.'],
  ['Bladder neck and internal urethral sphincter', 'Smooth muscle at the outlet (more developed in males).', 'Involuntary closure; prevents retrograde ejaculation.', 'Alpha-blockers relax it to help voiding in BPH.'],
  ['Retropubic space (of Retzius)', 'Fat-filled space between bladder and pubis.', 'Allows filling.', 'Extraperitoneal rupture with pelvic fracture leaks urine here.'],
 ]],
 ['Wall', [
  ['Urothelium with umbrella cells', 'Transitional epithelium 3 to 7 cells thick, flattening as the bladder fills.', 'Barrier against urine.', 'Bladder cancer usually starts here: painless visible haematuria needs cystoscopy.', 'transitional epithelium bladder histology'],
  ['Lamina propria', 'Connective tissue with vessels.', 'Support.', 'Invasion into muscle (beyond lamina propria) changes cancer treatment.'],
  ['Detrusor muscle', 'Interlacing smooth muscle bundles.', 'Contracts to empty the bladder (parasympathetic, M3 receptors).', 'Overactive bladder: antimuscarinics or mirabegron; trabeculation in chronic outflow obstruction.'],
 ]],
 ['Nerves and reflexes', [
  ['Pelvic splanchnic nerves (S2 to S4)', 'Parasympathetic.', 'Contract detrusor, relax sphincter: "S2, 3, 4 keeps the pee off the floor".', 'Cauda equina syndrome: painless retention with overflow; check post-void residual.'],
  ['Hypogastric nerves (T10 to L2)', 'Sympathetic.', 'Relax detrusor (beta-3) and tighten bladder neck (alpha-1) to store.', 'Anticholinergic drugs and opioids cause urinary retention.'],
  ['Pontine micturition centre', 'In the brainstem, coordinating detrusor contraction with sphincter relaxation.', 'Coordinates voiding.', 'Spinal cord injury above it causes detrusor-sphincter dyssynergia and autonomic dysreflexia when the bladder fills.'],
 ]],
]},

'Urethra': {aka:['Urethra'], sum:'Outflow tube from bladder to outside: about 4 cm in females and about 20 cm in males (shared with the reproductive tract).',
 pics:[['Urethra histology', 'urethra histology']],
 groups:[
 ['Parts', [
  ['Female urethra', 'About 4 cm, opening between clitoris and vagina.', 'Short route.', 'Why UTIs are far more common in women; catheter insertion landmarks.'],
  ['Prostatic urethra', 'Through the prostate; ejaculatory ducts open on the verumontanum.', 'Urine and semen.', 'BPH compresses it: hesitancy, poor stream, retention.'],
  ['Membranous urethra', 'Through the external urethral sphincter in the pelvic floor; narrowest, least stretchable part.', 'Voluntary continence.', 'Torn in pelvic fractures: blood at the meatus means no blind catheter.'],
  ['Spongy (penile) urethra', 'In the corpus spongiosum, ending at the navicular fossa and external meatus.', 'Urine and semen.', 'Straddle injuries tear the bulbar part; strictures after catheter trauma or STIs.'],
  ['External urethral sphincter', 'Skeletal muscle supplied by the pudendal nerve.', 'Voluntary hold.', 'Weakens after prostatectomy and childbirth: stress incontinence; pelvic floor exercises help.'],
  ['Urethral epithelium', 'Transitional near the bladder, stratified columnar in the middle, stratified squamous at the meatus.', 'Lining.'],
 ]],
]},

'Adrenal gland': {aka:['Adrenal', 'Adrenal gland', 'Suprarenal gland'], sum:'Sits on top of each kidney inside Gerota fascia: a cortex making steroids and a medulla making catecholamines.',
 pics:[['Adrenal histology', 'adrenal gland histology zona glomerulosa fasciculata']],
 groups:[
 ['Layers', [
  ['Capsule', 'Thin fibrous capsule.', 'Support.'],
  ['Zona glomerulosa', 'Outer layer of round cell clusters.', 'Aldosterone (driven by angiotensin II and potassium).', 'Conn syndrome: hypertension with hypokalaemia.'],
  ['Zona fasciculata', 'Middle, widest layer of pale lipid-filled cells in columns.', 'Cortisol (driven by ACTH).', 'Cushing syndrome; adrenal crisis when absent (hydrocortisone 100 mg IV).'],
  ['Zona reticularis', 'Inner network of cells.', 'Androgens (DHEA).', 'Congenital adrenal hyperplasia shifts precursors here: virilisation.'],
  ['Adrenal medulla', 'Chromaffin cells, modified sympathetic postganglionic neurons.', 'Adrenaline (about 80%) and noradrenaline.', 'Phaeochromocytoma: paroxysmal headache, sweating, palpitations, hypertension; alpha-block before beta-block.'],
 ]],
]},
};
