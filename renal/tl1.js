// Case timelines (1 of 3): acute kidney injury, obstruction and stones, infection.
// Each step: [when, title, what is happening, what it causes next, where to look, labs/vitals at that moment].
// Where to look: 'case' | 'stop:<travel stop>' | 'k:<structure>' | 'lv:<level>' | 'cell:<cell>' | 'demo:<device>' | 'drug:<drug>' | 'dev:<device>'.
import {addTL} from './casestep.js?v=170';
addTL({
  prerenal:[
    ["Day 0", "Fluid lost from the gut", "Three days of vomiting and diarrhoea remove several litres of salt and water. Plasma volume falls and so does cardiac output.", "Baroreceptors fire: sympathetic tone, renin, angiotensin II, aldosterone and ADH all rise.", "case", {hr:104, sbp:104, cr:1.2}],
    ["Day 1", "Angiotensin II holds GFR up", "Angiotensin II squeezes the efferent arteriole harder than the afferent, keeping glomerular pressure and GFR near normal despite low flow. Prostaglandins dilate the afferent side.", "But she is on lisinopril, which removes the efferent squeeze, and a diuretic that keeps salt pouring out.", "stop:glom", {cr:1.5}],
    ["Day 2", "GFR falls: prerenal AKI", "With the efferent arteriole relaxed by the ACE inhibitor and the afferent underfilled, glomerular pressure collapses and GFR drops.", "Creatinine and urea climb; the tubules are healthy and reclaim almost all Na and water.", "cell:jga", {cr:1.8, bun:48}],
    ["Day 3", "Tubules save salt and water", "Aldosterone and angiotensin II drive Na reclaim (FENa under 1%) and ADH concentrates the urine (osmolality over 500). Urea is reabsorbed with water in the proximal tubule, so BUN rises faster than creatinine.", "Small concentrated urine, BUN:Cr over 20, orthostatic hypotension.", "stop:imcd", {cr:2.1, bun:58, na:134, k:5.1, uo:15}],
    ["Treatment", "Fluid and sick-day rules", "Balanced crystalloid restores volume; the ACE inhibitor and diuretic are held. Renal blood flow and GFR recover.", "Creatinine falls within 24-72 h. If it does not, the kidney has moved on to ATN.", "stop:glom", {cr:1.4, bun:30, hr:88, sbp:122, uo:60}],
    ["Day 5", "Back to baseline", "Creatinine returns to 0.9. Restart the ACE inhibitor once she is eating and drinking normally, with a check of creatinine and K in 1-2 weeks.", "Teach sick-day rules: pause ACEi/ARB, diuretics, SGLT2 inhibitors, metformin and NSAIDs when vomiting or with diarrhoea.", null, {cr:0.9, bun:16, k:4.3}]],
  atn:[
    ["Day 0", "Septic shock: low flow to the medulla", "Hypotension and vasopressors cut renal blood flow. The outer medulla is already oxygen-poor because the countercurrent exchange of the vasa recta shunts oxygen away.", "The cells with the highest work and the least oxygen (S3 proximal straight tubule, thick ascending limb) start to fail.", "stop:pst", {sbp:78, cr:1.4, lac:4.2}],
    ["Day 1", "Tubular cells die and slough", "Proximal cells lose polarity (the Na-K pump moves off the basolateral side), detach, and fall into the lumen. Brush border is lost.", "Dead cells and Tamm-Horsfall protein form muddy brown casts that block tubules; filtrate leaks back through the damaged wall.", "cell:pct", {cr:2.4, uo:20}],
    ["Day 1-2", "Tubuloglomerular feedback shuts filtration", "Na that is not reclaimed upstream floods the macula densa, which constricts the afferent arteriole. GFR falls further: a protective 'acute renal success' that stops salt wasting.", "Oliguria despite fluid. FENa over 2%, urine osmolality about 300 (the medulla cannot be concentrated).", "stop:md", {cr:3.0, uo:12}],
    ["Day 2", "More fluid now only floods the lungs", "Five litres have gone in but the kidney cannot excrete them. Capillaries are leaky after sepsis.", "Crackles, oxygen need rising, oedema; K, phosphate and acid rise.", "case", {cr:3.8, k:5.6, hco3:18, phos:5.6, spo2:93, uo:12}],
    ["Day 3-10", "Support while it heals", "Stop fluid once replete, avoid nephrotoxins, treat K and acidosis, and start dialysis for AEIOU indications. Surviving cells spread and divide to re-line the tubule.", "New cells are immature and cannot concentrate or reclaim salt well yet.", "lv:kidney", {cr:4.6, bun:80}],
    ["Week 2-3", "Polyuric recovery", "GFR returns before tubular function: litres of dilute urine. Replace losses carefully and watch K, Mg and phosphate fall.", "Creatinine drifts down over weeks; some patients are left with CKD, so follow up.", "stop:imcd", {cr:2.2, uo:250, k:3.4}]],
  contrast:[
    ["Hour 0", "Contrast in", "Iodinated contrast reaches the kidney within seconds. It causes brief vasodilation then prolonged medullary vasoconstriction (adenosine, endothelin, less nitric oxide).", "Medullary oxygen falls in kidneys that already have little reserve (CKD, diabetes).", "stop:aff", {cr:1.8}],
    ["Hours 1-24", "Direct tubular toxicity", "Filtered contrast is concentrated in the tubules, raises viscosity and is taken into proximal cells (vacuoles), generating oxygen free radicals.", "Proximal cell injury on top of medullary hypoxia.", "cell:pct", {cr:1.9}],
    ["Day 2", "Creatinine rises", "Creatinine rises 24-48 h after the contrast. Often non-oliguric. NSAIDs (afferent constriction) and metformin add risk.", "Metformin accumulates as GFR falls (lactic acidosis risk); NSAIDs remove the protective prostaglandins.", "drug:contrast", {cr:2.6, k:5.0}],
    ["Day 3-5", "Peak", "Peaks at 3-5 days. Hold metformin and NSAIDs, keep euvolaemic, avoid more contrast for now.", "Most patients recover over 1-2 weeks.", null, {cr:2.8}],
    ["Week 2", "Recovery", "Creatinine returns towards 1.8. If it keeps rising with livedo and eosinophilia weeks later, think cholesterol emboli instead.", "Restart metformin once eGFR is stable over 30.", null, {cr:1.9}]],
  vanc:[
    ["Day 1", "Two nephrotoxins together", "Vancomycin is filtered and taken up by proximal cells (oxidative stress, mitochondrial injury). Piperacillin-tazobactam competes for tubular secretion and adds interstitial injury.", "Together they raise AKI rates about 2-3 times compared with vancomycin plus cefepime or meropenem.", "cell:pct", {cr:0.8}],
    ["Day 3", "Trough climbs", "As GFR falls vancomycin clearance falls, so levels climb: trough now 28 (target AUC 400-600).", "A vicious circle: higher levels, more injury, less clearance.", "stop:pct", {cr:1.4}],
    ["Day 5", "ATN, sometimes with vancomycin casts", "Proximal tubular necrosis; biopsies can show vancomycin-Tamm-Horsfall casts. Urine output preserved.", "Creatinine 2.4; dose adjustments of every renally cleared drug needed.", "case", {cr:2.4, k:4.9, hco3:21}],
    ["Action", "Stop or switch", "Stop the piperacillin-tazobactam (switch to cefepime or meropenem) and switch vancomycin to linezolid or daptomycin if possible, or dose by AUC.", "Injury stops progressing within days.", "drug:vanco", null],
    ["Week 2", "Recovery", "Most recover; creatinine returns towards baseline over 1-3 weeks.", "Future courses: AUC-guided dosing from the start.", null, {cr:1.2}]],
  ain:[
    ["Week 0", "New drug", "A PPI, NSAID, penicillin or other drug acts as a hapten in the interstitium.", "T cells recognise it and invade the space between the tubules.", "k:k_cortex", {cr:0.9}],
    ["Week 1-3", "Interstitial inflammation", "Lymphocytes, macrophages and eosinophils fill the interstitium and invade tubule walls (tubulitis). Tubules swell and stop working.", "Rising creatinine, white cells and white cell casts in the urine, sometimes fever, rash and eosinophilia (all three in under 10%).", "cell:pct", {cr:1.8, wbc:10}],
    ["Week 3", "AKI", "Sterile pyuria, mild proteinuria, FENa over 1%. NSAID-induced AIN often has nephrotic proteinuria and no allergy features.", "Without removal, inflammation turns into fibrosis.", "case", {cr:2.6}],
    ["Action", "Stop the drug; consider steroids", "Stop the culprit. If no improvement in 3-7 days (or severe), a short prednisolone course (biopsy to confirm when possible).", "Earlier treatment means less permanent fibrosis.", null, null],
    ["Weeks later", "Partial recovery", "Most improve, often not fully back to baseline. Record the allergy.", "Re-exposure causes faster, worse AIN.", null, {cr:1.4}]],
  rhabdo:[
    ["Hour 0", "Muscle breaks down", "Crush, prolonged lying, exertion or drugs break muscle cells: potassium, phosphate, urate and myoglobin pour out; calcium flows into the damaged muscle.", "Huge fluid shifts into swollen muscle (compartment syndrome risk) and hypovolaemia.", "case", {ck:45000, k:5.8, phos:6.2, ca:7.8}],
    ["Hours 2-12", "Myoglobin is filtered", "Free myoglobin is small enough to be filtered. In acidic concentrated urine it precipitates with Tamm-Horsfall protein into pigment casts.", "Cast obstruction, and the haem iron generates free radicals and scavenges nitric oxide (vasoconstriction).", "stop:pst", {cr:1.8, uo:30}],
    ["Day 1", "Pigment ATN", "Tea-coloured urine, dipstick positive for blood but few red cells. Proximal cells injured by haem.", "Oliguric AKI, high K, high phosphate, low calcium early (rebound high calcium in recovery).", "cell:pct", {cr:2.8, k:6.4, ck:62000}],
    ["Treatment", "Aggressive fluid", "Isotonic crystalloid to keep urine output about 200-300 mL/h (if the kidney can still respond). Bicarbonate is not clearly better. Do not treat low calcium unless symptomatic (it rebounds).", "Dilutes myoglobin and flushes casts.", null, {uo:220, k:5.2}],
    ["Day 3-14", "Recovery or dialysis", "CK peaks within 1-3 days then halves every 1-2 days. Dialysis for refractory K, overload or acidosis.", "Hypercalcaemia in the recovery phase as calcium leaves the muscle.", null, {ck:8000, cr:2.0, ca:10.8}]],
  hrs:[
    ["Months", "Cirrhosis dilates the gut vessels", "Portal hypertension makes splanchnic vessels release nitric oxide and dilate. The effective arterial volume falls even though total body water is high (ascites).", "Renin, aldosterone, ADH and sympathetic tone stay maximally switched on.", "case", {na:131, sbp:96}],
    ["Trigger", "Infection, bleeding or large paracentesis", "Spontaneous bacterial peritonitis or a big tap without albumin drops effective volume further.", "The kidney's own arteries clamp down hard.", null, {cr:1.4}],
    ["Days", "Intense afferent constriction", "Renal vasoconstriction lowers GFR. The tubules are healthy: urine Na under 10, bland sediment.", "Functional AKI: the kidney itself is normal (it works if transplanted).", "drug:terli", {cr:2.4, uo:20}],
    ["Treatment", "Albumin, then terlipressin", "Stop diuretics, give albumin 1 g/kg. If no response: terlipressin (constricts splanchnic vessels and returns volume to the central circulation) plus albumin, or noradrenaline in ICU.", "Watch for ischaemia and fluid overload (pulmonary oedema) with terlipressin.", "stop:aff", {cr:1.8, sbp:112}],
    ["Long term", "Liver transplant", "Response is often partial and relapse common. Liver transplant is the cure.", "Kidney function usually recovers after transplant if HRS was short.", null, null]],
  cardiorenal:[
    ["Day 0", "The heart fails", "Low output and, more importantly, high venous pressure. Raised CVP is transmitted to the renal veins.", "Renal congestion: higher interstitial and tubular pressure lowers the filtration gradient.", "case", {cvp:18, cr:1.6}],
    ["Day 1", "Kidney holds salt", "Low forward flow activates renin, angiotensin and aldosterone; sympathetic tone rises. Na and water are retained.", "More congestion: a vicious circle of fluid overload.", "stop:ccd", {cr:1.9}],
    ["Day 2", "Decongest", "IV loop diuretic at 2-2.5 times the home dose; check urine Na at 2 hours and output at 6 hours.", "Creatinine may rise a little as congestion clears: that is acceptable if the patient is getting drier.", "drug:furosemide", {cr:2.1, uo:180}],
    ["Day 4", "Drier", "Weight falls, CVP falls, renal venous pressure falls and GFR often improves.", "Start or continue disease-modifying therapy (SGLT2 inhibitor, ARNI, beta-blocker, MRA) as tolerated.", null, {cr:1.7, cvp:9}]],
  acs:[
    ["Hour 0", "Pressure in the abdomen rises", "Massive fluid resuscitation, bowel oedema, ascites or bleeding raise intra-abdominal pressure.", "Over 20 mmHg with new organ failure = abdominal compartment syndrome.", "case", {cr:1.2}],
    ["Hours", "Renal veins and parenchyma compressed", "Renal venous outflow is squeezed and the renal parenchyma compressed; renal perfusion pressure = MAP minus IAP.", "Oliguria is often the first sign.", "k:kidney", {uo:10, cr:2.0}],
    ["Hours", "Lungs and heart", "The diaphragm is pushed up: high peak airway pressures, low tidal volumes; venous return falls.", "Hypotension, hypoxia, rising lactate.", null, {sbp:82, lac:4.5}],
    ["Action", "Decompress", "Bladder pressure measurement confirms. Sedation, drain ascites, decompress the bowel, stop fluids; decompressive laparotomy if refractory.", "Urine output often returns within hours of decompression.", null, {uo:80, cr:1.6}]],
  tls:[
    ["Hour 0", "Chemotherapy starts", "Fast-growing tumour cells (Burkitt, ALL, bulky lymphoma) break open after treatment.", "Release K, phosphate and nucleic acids (purines become uric acid).", "case", {k:5.2, phos:5.6}],
    ["Hours 6-48", "Crystals in the tubules", "Uric acid precipitates in acidic distal tubules and collecting ducts; calcium phosphate precipitates too.", "Obstructive crystal nephropathy and AKI.", "stop:imcd", {cr:2.4, phos:7.8, ca:7.0}],
    ["Day 1-2", "Dangerous chemistry", "High K (arrhythmia), high phosphate binds calcium (low Ca: tetany, seizures, prolonged QT).", "Treat K urgently; do not give calcium for low Ca unless symptomatic (calcium phosphate precipitates).", null, {k:6.6, ca:6.8}],
    ["Treatment", "Fluid and rasburicase", "IV fluid for high urine flow; rasburicase converts urate to soluble allantoin (check G6PD first); dialysis for refractory K, phosphate or oliguria.", "Prevention next time: hydration plus allopurinol or rasburicase before chemotherapy.", null, {cr:1.6, k:4.8}]],
  cholemb:[
    ["Day 0", "Plaque disturbed", "An arterial catheter, surgery or anticoagulation breaks off cholesterol crystals from aortic plaque.", "Showers of crystals lodge in small arteries of the kidneys, skin, gut and retina.", "case", null],
    ["Weeks 1-8", "Crystals block arcuate and interlobular arteries", "Crystals lodge in small renal arteries and cause foreign-body inflammation and intimal proliferation.", "Stepwise rise in creatinine over weeks; livedo reticularis, blue toes.", "stop:art", {cr:2.4}],
    ["Labs", "Clues", "Eosinophilia, eosinophiluria, low complement in some. Biopsy shows needle-shaped clefts in arteries.", "No specific treatment.", null, {cr:3.0}],
    ["Management", "Supportive", "Statin, BP control, avoid further procedures and anticoagulation if possible. Dialysis for some.", "Partial recovery is possible over months.", null, null]],
  myeloma:[
    ["Months", "Free light chains", "Malignant plasma cells make excess free light chains, which are filtered and normally reabsorbed by proximal tubule (megalin).", "Uptake saturates; light chains reach the distal nephron.", "stop:pct", {cr:1.2, ca:10.8}],
    ["Days", "Casts in the thick ascending limb", "Light chains bind Tamm-Horsfall protein (uromodulin, made in the TAL) and form hard, fractured casts.", "Cast obstruction and giant-cell reaction: myeloma cast nephropathy.", "stop:tal_m", {cr:3.4}],
    ["Days", "Worse with dehydration, high calcium, NSAIDs, loop diuretics", "Hypercalcaemia causes volume depletion; furosemide increases cast formation.", "AKI with bland urine dipstick (dipstick misses light chains).", "case", {cr:4.4, ca:12.0}],
    ["Treatment", "Fluids and fast chemotherapy", "Fluids (urine output over 3 L/day), correct calcium, stop nephrotoxins, start bortezomib-based chemotherapy urgently.", "Falling free light chains predict kidney recovery.", null, {cr:2.8}]],
  acyclo:[
    ["Day 0", "High-dose IV aciclovir", "Aciclovir is filtered and secreted. It is poorly soluble in urine.", "In a dehydrated patient with concentrated urine, it crystallises.", "case", {cr:0.9}],
    ["Day 1-2", "Needle crystals in the collecting ducts", "Birefringent needle-shaped crystals precipitate in distal tubules and collecting ducts.", "Obstruction and AKI, flank pain, crystalluria.", "stop:imcd", {cr:2.3}],
    ["Action", "Hydrate and dose for GFR", "IV fluid for high urine flow, slow infusion, dose by GFR.", "Usually reversible within days.", null, {cr:1.4}]],
  gentatn:[
    ["Day 1", "Filtered and taken up", "Gentamicin is filtered and bound by megalin on the proximal brush border, then taken into lysosomes.", "It accumulates inside the cells far above blood levels.", "drug:amino", {cr:0.9}],
    ["Day 5-7", "Cells die", "Lysosomes rupture; mitochondria fail; proximal cells die. Urine flow is preserved because concentrating ability is lost.", "Non-oliguric ATN with tubular wasting of Mg, K and Ca.", "cell:pct", {cr:1.6, mg:1.4}],
    ["Day 9", "Low magnesium keeps K low", "Low intracellular Mg releases its brake on ROMK, so K keeps leaking into the urine.", "Hypokalaemia that will not correct until Mg is replaced.", "stop:ccd", {cr:2.1, mg:1.2, k:3.2}],
    ["Action", "Stop, replace Mg then K", "Switch antibiotic; replace magnesium, then potassium. Check hearing.", "Creatinine recovers over weeks.", null, {mg:1.9, k:4.0}]],
  loopres:[
    ["Day 0", "Furosemide must reach the lumen", "Furosemide is albumin-bound and must be secreted by OAT in the proximal tubule. Low renal blood flow and uraemic anions reduce secretion.", "Less drug at NKCC2.", "drug:furosemide", {cr:1.9}],
    ["Day 1", "Below threshold, nothing happens", "Loop diuretics have a steep threshold: under it no natriuresis at all. Repeating a failed dose does nothing.", "Spot urine Na 35 at 2 h: inadequate response.", "stop:tal_m", {uo:40}],
    ["Day 2", "Braking and distal remodelling", "Between doses the nephron reclaims Na avidly; chronic loop use makes the DCT grow and reclaim what escapes the loop.", "Weight stays up; breathlessness persists.", "stop:dct", {spo2:91}],
    ["Day 3", "Bigger dose plus a second site", "Double the loop dose; add a thiazide (DCT), acetazolamide (proximal) or SGLT2 inhibitor.", "Sequential nephron blockade: brisk diuresis; watch K and Na.", "drug:thiazide", {uo:250, k:3.5, na:131}],
    ["Day 6", "Euvolaemic", "Weight down 6 kg, oxygen off. Creatinine may rise slightly, which is acceptable.", "Discharge on a dose that keeps the weight stable.", null, {cr:2.0, spo2:96}]],
  colic:[
    ["Hour 0", "Stone leaves the kidney", "A 5 mm calcium oxalate stone breaks free from a papilla and enters the ureter.", "It sticks at one of three narrow points: PUJ, pelvic brim, or vesicoureteric junction.", "case", null],
    ["Hour 1", "Colic", "The ureter contracts hard against the stone; pressure in the collecting system stretches the capsule.", "Waves of severe loin-to-groin pain, nausea, restlessness; microscopic haematuria.", "k:ureter", {hr:104}],
    ["Hours", "Partial obstruction", "Early on, prostaglandins dilate the afferent arteriole; over hours renal blood flow and GFR on the blocked side fall. One blocked kidney barely raises creatinine because the other compensates.", "Fever now would mean an infected obstructed kidney: an emergency.", "k:k_cal", null],
    ["Treatment", "Pain relief and passage", "NSAIDs (lower ureteric pressure), alpha-blocker for distal stones 5-10 mm. Most under 5 mm pass within weeks.", "If not passing, infection, single kidney or AKI: urology.", null, null]],
  infstone:[
    ["Day 0", "Stone blocks the PUJ", "Urine stagnates above the stone; bacteria multiply.", "Pus under pressure in the collecting system: pyonephrosis.", "case", {temp:38.2}],
    ["Hours", "Bacteraemia", "High pressure pushes bacteria and endotoxin across the urothelium into the blood (pyelovenous backflow).", "Rigors, septic shock.", null, {temp:39.4, sbp:82, lac:3.8}],
    ["Action", "Antibiotics alone fail", "Antibiotics cannot sterilise a closed space.", "Urgent drainage: nephrostomy or retrograde stent.", "demo:nephR", null],
    ["After drainage", "Pus drains", "Pressure off; sepsis settles; the stone is treated weeks later.", "Culture the drained urine.", "dev:nephR", {temp:37.8, sbp:112}]],
  staghorn:[
    ["Years", "Urease bacteria", "Proteus and Klebsiella split urea into ammonia, making urine alkaline.", "Magnesium ammonium phosphate (struvite) and carbonate apatite precipitate.", "case", null],
    ["Months", "The stone fills the pelvis", "Struvite grows fast around bacteria and takes the shape of the pelvis and calyces.", "Bacteria live inside the stone: antibiotics never clear them.", "k:k_cal", null],
    ["Later", "Kidney loss", "Recurrent infections, xanthogranulomatous pyelonephritis, loss of function.", "Needs complete surgical removal (PCNL).", null, {cr:1.4}]],
  uric:[
    ["Years", "Acidic urine", "Metabolic syndrome and gout lower urine ammonium production, so urine pH stays under 5.5.", "Uric acid is insoluble in acid urine.", "stop:omcd", null],
    ["Months", "Radiolucent stones", "Uric acid stones form; invisible on plain X-ray, seen on CT.", "Colic and obstruction.", "case", null],
    ["Treatment", "Dissolve", "Potassium citrate to pH 6-6.5 can dissolve them; allopurinol if high urate excretion.", "Unlike calcium stones, they can melt away.", null, null]],
  bph:[
    ["Years", "Prostate grows", "Transition zone hyperplasia narrows the prostatic urethra; smooth muscle tone (alpha-1) adds a dynamic block.", "Weak stream, hesitancy, incomplete emptying; bladder wall thickens.", "k:b_tz", null],
    ["Trigger", "Anticholinergic, cold remedy, constipation", "Drugs that weaken the detrusor or tighten the bladder neck tip him into retention.", "Painful bladder, no urine.", "case", null],
    ["Hours", "Back pressure", "Bladder pressure transmits up the ureters: bilateral hydronephrosis and obstructive AKI.", "High K and acid, high creatinine.", "lv:kidney", {cr:3.2, k:5.6}],
    ["Action", "Catheter", "Urethral catheter drains 1.4 L. If it will not pass, coudé tip.", "Relief of pressure.", "demo:coude", null],
    ["Next 24 h", "Post-obstructive diuresis", "The kidneys dump retained urea, salt and water.", "Hourly output up to 200+ mL/h; replace part of it, watch Na, K, Mg.", "dev:foley", {uo:320, cr:1.8}]],
  malobs:[
    ["Months", "Pelvic tumour", "Cervical, bladder, prostate or rectal cancer encases both ureters.", "Bilateral obstruction: anuria.", "case", {uo:0}],
    ["Days", "AKI", "Both kidneys blocked: creatinine and K rise fast.", "Anuric AKI.", null, {cr:6.8, k:6.4}],
    ["Action", "Decompress", "Bilateral nephrostomies (stents often fail against tumour).", "Recovery depends on time obstructed.", "demo:nephR", null]],
  papnec:[
    ["Years", "Papillary ischaemia", "The papilla tip is the least perfused part of the kidney. NSAIDs, sickle cell, diabetes, obstruction or infection make it die.", "Necrotic papilla separates.", "k:k_im", null],
    ["Day 0", "Sloughed papilla", "The dead papilla breaks off into the calyx.", "It can block the ureter like a stone: colic, haematuria.", "case", null],
    ["Later", "Loss of concentrating ability", "Medullary damage leaves the kidney unable to concentrate urine.", "Stop NSAIDs; treat the cause.", null, null]],
  rpf:[
    ["Months", "Fibrosis in the retroperitoneum", "IgG4 disease, drugs or idiopathic: fibrous tissue grows around the aorta below the kidneys.", "It pulls the ureters toward the midline and squeezes them.", "case", null],
    ["Weeks", "Obstruction", "Bilateral hydronephrosis with back pain and high ESR.", "AKI.", "k:ureter", {cr:3.0}],
    ["Treatment", "Stent and steroids", "Stents to drain, steroids to shrink the fibrosis.", "Ureters often free up.", "demo:stentR", null]],
  puj:[
    ["Birth", "Narrow pelvi-ureteric junction", "An abnormal muscle segment or a crossing lower-pole vessel narrows the PUJ.", "Dilated pelvis upstream.", "case", null],
    ["Trigger", "Big fluid load", "Beer or a big drink makes high urine flow; the PUJ cannot cope.", "Dietl's crisis: flank pain after drinking.", null, null],
    ["Treatment", "Pyeloplasty", "Surgery cuts out the narrow part.", "Relieves pain and protects the kidney.", null, null]],
  postobs:[
    ["Hour 0", "Catheter in", "Bladder decompressed after chronic retention.", "Retained urea and salt now pour out.", "dev:foley", {cr:3.4}],
    ["Hours 1-24", "Diuresis", "Urea osmotic diuresis plus concentrating defect (damaged medulla).", "Output 200+ mL/h for over 2 hours.", "stop:imcd", {uo:350}],
    ["Risk", "Dehydration and low K", "If you match output with IV fluid you feed the diuresis; if you give nothing, dehydration.", "Replace about half to two thirds; check Na, K, Mg.", null, {k:3.2, na:146}],
    ["Day 2-3", "Settles", "Output falls as urea is cleared.", "Creatinine settles.", null, {uo:90, cr:1.5}]],
  stentforgot:[
    ["Month 0", "Stent placed", "A double-J stent was placed to drain an infected kidney.", "Planned removal at 3 months was missed.", "demo:stentR", null],
    ["Months 3-12", "Encrustation", "Calcium and struvite crystals coat the stent; biofilm grows.", "The stent blocks.", "dev:stentR", null],
    ["Month 14", "Obstruction and infection", "Hydronephrosis, fever, flank pain.", "AKI with sepsis.", "case", {cr:2.3, temp:38.4}],
    ["Action", "Drain and remove in stages", "Antibiotics, nephrostomy, staged endoscopic removal.", "Register every stent.", "demo:nephR", null]],
  cystin:[
    ["Birth", "Transporter defect", "COLA transporter in the proximal tubule cannot reclaim cystine.", "Cystine spills into urine.", "stop:pct", null],
    ["Teenage", "Stones", "Cystine crystallises in acid urine: hexagonal crystals.", "Recurrent stones.", "case", null],
    ["Treatment", "Dilute and alkalinise", "3 L urine/day, potassium citrate to pH 7-7.5, thiol drugs.", "Fewer stones.", null, null]],
  pyelo:[
    ["Day 0", "Bacteria climb", "E. coli with P fimbriae ascend from the bladder up the ureter.", "They infect the renal pelvis and medulla.", "case", null],
    ["Day 1", "Inflammation", "Neutrophils fill the interstitium and tubules: white cell casts.", "Fever, flank pain, rigors.", "k:k_cortex", {temp:39, wbc:16}],
    ["Treatment", "Antibiotics", "Culture then antibiotics.", "Image if not better in 48-72 h or septic: obstruction or abscess.", null, {temp:37.6}]],
  emph:[
    ["Day 0", "Diabetic with an infection", "High glucose fuels gas-forming bacteria in a poorly perfused kidney, often obstructed.", "Gas in the parenchyma.", "case", {glu:420}],
    ["Hours", "Septic shock", "Rapid destruction of the kidney.", "High mortality.", null, {sbp:80, lac:4.4}],
    ["Action", "Drain", "Antibiotics plus percutaneous drainage; nephrectomy if failing.", "Control glucose.", "demo:nephR", null]],
  pdperi:[
    ["Day 0", "Touch contamination", "Bacteria enter the catheter during an exchange.", "Peritoneal infection.", "demo:pd", null],
    ["Day 1", "Cloudy bag", "Effluent white cells over 100/µL with over 50% neutrophils.", "Abdominal pain, fever.", "case", {temp:38.2}],
    ["Treatment", "Intraperitoneal antibiotics", "IP vancomycin plus Gram-negative cover.", "Catheter removal if refractory.", null, null]],
  abscess:[
    ["Weeks", "Infection spreads", "Pyelonephritis or a blocked kidney ruptures into the perinephric fat.", "Abscess.", "case", null],
    ["Days", "Slow fever", "Fever not settling with antibiotics.", "CT shows a collection.", null, {temp:38.6}],
    ["Action", "Drain", "Percutaneous drainage plus antibiotics.", "Settles.", null, null]],
  prostatitis:[
    ["Day 0", "Infection of the prostate", "Gram-negative bacteria reflux into prostatic ducts.", "Swollen tender prostate.", "case", {temp:39}],
    ["Hours", "Retention risk", "Swelling may obstruct the outlet.", "Retention: suprapubic catheter preferred over urethral.", "demo:spc", null],
    ["Treatment", "Long course", "Fluoroquinolone or co-trimoxazole for 2-4 weeks.", "Abscess if not better.", null, null]],
  pyelopreg:[
    ["Pregnancy", "Ureters dilate", "Progesterone relaxes smooth muscle; the uterus compresses the right ureter at the pelvic brim.", "Stasis; bacteriuria ascends.", "k:ureter", null],
    ["Day 0", "Pyelonephritis", "Fever, flank pain, rigors.", "Sepsis risk.", "case", {temp:39.1, cr:0.9}],
    ["Treatment", "IV ceftriaxone", "Admit, fluids, fetal monitoring.", "Suppressive antibiotics if recurrent.", null, {temp:37.4}]],
});
