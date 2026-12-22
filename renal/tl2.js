// Case timelines (2 of 3): glomerular disease, potassium, sodium and water, calcium / magnesium / phosphate.
import {addTL} from './casestep.js?v=383';
addTL({
  antigbm:[
    ["Trigger", "Antibodies to type IV collagen", "Smoking, solvents or an infection expose the alpha-3 chain of type IV collagen in the glomerular and alveolar basement membranes.", "IgG anti-GBM antibodies bind in a smooth linear line along both.", "stop:glom", null],
    ["Days", "Basement membrane breaks", "Complement and neutrophils tear holes in the GBM; blood and fibrin leak into Bowman's space.", "Parietal cells and macrophages proliferate into crescents.", "cell:glom", {cr:2.6}],
    ["Days", "Rapidly progressive GN and lung bleeding", "Crescents crush the tufts: creatinine climbs daily. Alveolar capillaries bleed: hemoptysis and hypoxia.", "Without treatment, dialysis within days and life-threatening pulmonary hemorrhage.", "case", {cr:4.8, hgb:9.6, spo2:89}],
    ["Treatment", "Plasma exchange now", "Daily plasma exchange removes the antibody; steroids and cyclophosphamide stop new production.", "Kidney recovery is unlikely if dialysis-dependent with 100% crescents at presentation; lungs usually recover.", null, {spo2:95}]],
  anca:[
    ["Weeks", "ANCA activate neutrophils", "Anti-PR3 or anti-MPO antibodies prime neutrophils, which stick to small vessel walls and release their contents.", "Necrotizing inflammation of glomerular capillaries with few immune deposits (pauci-immune).", "stop:glom", {cr:1.6}],
    ["Days", "Crescents", "Capillary walls rupture; crescents form in Bowman's space.", "Rapidly rising creatinine, red cell casts, systemic features (sinus, lung, nerves, skin).", "cell:glom", {cr:3.4}],
    ["Treatment", "Induction", "High-dose steroids plus rituximab or cyclophosphamide; plasma exchange in selected cases.", "Maintenance rituximab to prevent relapse.", null, {cr:2.2}]],
  psgn:[
    ["Week 0", "Strep throat or skin", "Nephritogenic group A strep infection.", "Immune complexes form over 1-3 weeks.", "case", null],
    ["Week 2", "Subepithelial humps", "Complexes lodge under the podocytes; complement (low C3) and neutrophils inflame the tuft.", "Cola-colored urine, edema, hypertension, low urine output.", "cell:glom", {cr:1.8, sbp:168}],
    ["Weeks", "Self-limiting", "Supportive care: salt restriction, diuretics, BP control.", "Most children recover fully; C3 normalizes in 8 weeks (persistent low C3 needs biopsy).", null, {cr:0.9}]],
  nephrotic:[
    ["Months", "Podocyte injury", "Anti-PLA2R antibodies bind podocytes (membranous nephropathy), forming subepithelial deposits.", "The filter leaks protein: over 3.5 g/day.", "cell:glom", {alb:2.6}],
    ["Weeks", "Low albumin, edema, high lipids", "Low oncotic pressure and primary renal Na retention cause edema; the liver makes more lipoproteins.", "Hypercoagulable: antithrombin and protein S lost in urine.", "case", {alb:1.8}],
    ["Day 0", "Renal vein thrombosis", "Clot in the renal vein: flank pain, hematuria, AKI.", "Anticoagulate.", "k:renalV", {cr:1.7}],
    ["Treatment", "Treat the cause", "Anticoagulate; ACEi; rituximab for PLA2R disease.", "Remission over months.", null, null]],
  lupus:[
    ["Months", "Immune complexes", "Anti-dsDNA complexes deposit in the subendothelial space.", "Proliferative GN (class IV).", "cell:glom", {cr:1.4}],
    ["Weeks", "Active nephritis", "Low C3 and C4, hematuria, proteinuria, rising creatinine.", "Without treatment, progressive CKD.", "case", {cr:2.2}],
    ["Treatment", "Induction", "Steroids plus mycophenolate or cyclophosphamide; hydroxychloroquine for all.", "Remission over months.", null, {cr:1.3}]],
  ahus:[
    ['Before delivery', 'Weak brakes', 'Complement is a chain of blood proteins that punches holes in germs. Healthy vessel walls carry brakes (factor H, factor I, MCP) that stop it. She was born with a weak brake, and it never mattered until now.', 'Nothing shows until something switches complement on.', 'stop:glom', {cr:0.7, bun:10, k:4.0, hgb:11.4, sbp:128, dbp:80, hr:84, uo:60}],
    ['Delivery', 'The trigger', 'Pregnancy and delivery activate complement, and bleeding and inflammation add to it. With weak brakes C5 is split without a stop.', 'C5b-9 (the membrane attack complex) lands on the lining cells of the glomerulus.', 'cell:glom', {cr:0.9, hgb:10.6, sbp:158, dbp:98}],
    ['Day 1 to 2', 'Tiny clots in the filter', 'Injured lining cells swell, let go, and become sticky. Platelets pile up in the capillary loops and red cells are cut as they squeeze past.', 'Platelets fall, LDH climbs, and filtration drops.', 'stop:glom', {cr:2.1, bun:30, k:4.8, hgb:8.9, sbp:166, dbp:100, uo:22}],
    ['Day 4', 'The kidneys shut down', 'Almost no urine. HELLP should be getting better by now, and it is not. The clotting tests are normal, so this is not DIC.', 'Potassium, acid and fluid build up.', 'case', {cr:5.8, bun:74, k:5.7, hco3:16, hgb:7.4, sbp:176, dbp:104, hr:104, spo2:94, uo:10}],
    ['Hour 0', 'ADAMTS13 first, then plasma exchange', 'The tube for ADAMTS13 is drawn before any plasma. TTP kills quickly, so plasma exchange starts while the result is pending.', 'Plasma also brings in some healthy factor H, but it rarely controls this disease for long.', 'k:k_cortex', {cr:5.9, k:5.4, hgb:7.2}],
    ['Hour 20', 'It is not TTP: block C5', 'ADAMTS13 is 58%. Eculizumab holds C5 whole, so no more membrane attack complex forms. She gets meningococcal vaccines and daily antibiotic cover.', 'New injury stops within hours. Repair takes weeks.', 'cell:glom', {cr:6.2, k:5.1, hgb:7.6, sbp:158, dbp:94}],
    ['Day 5', 'Platelets rise first', 'Platelets are back over 150,000 and LDH is falling. Dialysis carries her while the kidney heals.', 'The blood count recovers before the kidney does.', 'demo:hd', {cr:4.1, bun:48, k:4.6, hco3:21, hgb:8.4, sbp:142, dbp:86, spo2:97, uo:25}],
    ['Week 6', 'The filter reopens', 'Urine returns and dialysis stops. The gene test finds a factor H change. She stays on a C5 blocker, and stopping it later is a specialist decision with close checks.', 'Untreated, about half would lose their kidneys within a year.', 'stop:glom', {cr:1.4, bun:22, k:4.3, hco3:24, hgb:10.8, sbp:126, dbp:78, hr:78, spo2:98, uo:70}],
  ],
  hus:[
    ["Day 0", "Bloody diarrhea", "Shiga toxin from E. coli O157 enters the blood.", "Binds Gb3 receptors on glomerular endothelium.", "case", null],
    ["Day 5-10", "Thrombotic microangiopathy", "Endothelial damage; platelet clots in glomerular capillaries; red cells shredded (schistocytes).", "AKI, low platelets, hemolysis.", "cell:glom", {cr:3.6, hgb:7.8}],
    ["Treatment", "Supportive", "Fluids, dialysis if needed; no antibiotics or antimotility drugs.", "Most children recover.", null, null]],
  iga:[
    ["Day 0", "Sore throat", "Mucosal infection raises poorly galactosylated IgA1.", "IgA immune complexes deposit in the mesangium within 1-2 days.", "case", null],
    ["Day 1-3", "Visible hematuria", "Mesangial inflammation: synpharyngitic hematuria.", "Long-term risk depends on proteinuria and BP.", "cell:glom", null],
    ["Long term", "Supportive", "ACEi/ARB, SGLT2 inhibitor, BP control; newer targeted drugs.", "About a third progress over decades.", null, null]],
  fsgs:[
    ["Years", "Podocyte loss", "APOL1 risk variants injure podocytes.", "Scars in parts of some glomeruli.", "cell:glom", null],
    ["Months", "Proteinuria", "Nephrotic-range protein, hypertension.", "Progressive CKD.", "case", {cr:1.8, alb:2.8}],
    ["Treatment", "RAS blockade", "ACEi/ARB, SGLT2i; immunosuppression only for primary FSGS.", "Slows progression.", null, null]],
  mcd:[
    ["Week 0", "NSAID trigger", "T-cell cytokines or antibodies disrupt podocyte foot processes.", "Selective albumin leak.", "cell:glom", null],
    ["Weeks", "Nephrotic syndrome", "Sudden edema, very low albumin.", "Light microscopy normal; foot process effacement on EM.", "case", {alb:1.6}],
    ["Treatment", "Steroids", "Stop the NSAID; steroids induce remission in most.", "Relapses common.", null, {alb:3.6}]],
  alport:[
    ["Birth", "Collagen IV gene", "X-linked COL4A5 mutation: defective alpha-5 type IV collagen.", "Thin, split GBM (basket-weave).", "cell:glom", null],
    ["Childhood", "Hematuria, deafness, eyes", "Hematuria, sensorineural hearing loss, anterior lenticonus.", "Progression to kidney failure.", "case", null],
    ["Long term", "Slow it", "Early ACEi; transplant later (watch anti-GBM disease in the graft).", "Genetic counseling.", null, null]],
  dkd:[
    ["Years 1-5", "Hyperfiltration", "High glucose increases proximal Na-glucose reabsorption; less Na reaches the macula densa, so the afferent dilates.", "Glomerular pressure and GFR rise.", "stop:md", {glu:220}],
    ["Years 5-15", "Basement membrane thickens", "Mesangial expansion and nodules (Kimmelstiel-Wilson); albuminuria.", "Progressive loss of GFR.", "cell:glom", {cr:1.6}],
    ["Treatment", "Protect", "ACEi/ARB, SGLT2 inhibitor (restores TGF), finerenone, GLP-1 RA, BP and glucose control.", "Slows decline.", "drug:sglt2", null]],
  hyperk:[
    ["Day 0", "K rises", "AKI, drugs and acidosis push K above 6.5.", "The resting membrane potential rises toward threshold.", "case", {k:6.6}],
    ["ECG", "Peaked T, wide QRS", "Fast sodium channels inactivate; conduction slows: peaked T waves, flat P, wide QRS.", "Sine wave and arrest next.", null, {k:7.4, hr:48}],
    ["Minute 1", "Calcium", "IV calcium raises the threshold and stabilizes the membrane within minutes.", "It does not lower K.", null, null],
    ["Minutes 15-30", "Shift", "Insulin with glucose and albuterol drive K into cells via Na-K-ATPase.", "K falls 0.5-1.5 for 2-4 hours.", "cell:pc", {k:6.0}],
    ["Hours", "Remove", "Binders, loop diuretic if passing urine, dialysis if not.", "Find and stop the cause.", null, {k:5.1}]],
  esrdk:[
    ["Day 0", "Missed dialysis", "No kidney function: K and fluid build up over 4 days.", "K 7.8, overloaded.", "case", {k:7.8}],
    ["Minutes", "Stabilize", "Calcium, insulin with glucose, albuterol.", "Bridge to dialysis.", null, null],
    ["Hours", "Dialysis", "Low-K bath removes K and fluid.", "Rebound K after dialysis.", "demo:avf", {k:4.6}]],
  hypok:[
    ["Days", "Losses", "Diuretic plus diarrhea lose K; low Mg keeps ROMK leaking.", "K 2.4.", "stop:ccd", {k:2.4, mg:1.2}],
    ["ECG", "U waves", "Flat T, U waves, arrhythmias; muscle weakness.", "Risk with digoxin.", "case", null],
    ["Treatment", "Mg first", "Replace Mg, then K.", "K rises.", null, {k:3.6, mg:2.0}]],
  dkaK:[
    ["Day 0", "Insulin lack", "No insulin: K leaves cells; osmotic diuresis loses K.", "Body K low despite normal blood level.", "case", {k:3.2, glu:540}],
    ["Danger", "Insulin drives K in", "Starting insulin now would crash K.", "Replace K to 3.5 or more first.", "cell:pct", null],
    ["Treatment", "K then insulin", "K replaced, then insulin infusion.", "Safe correction.", null, {k:4.1}]],
  gitelman:[
    ["Birth", "NCC defect", "SLC12A3 mutation: NCC in the DCT does not work.", "Like a lifelong thiazide.", "stop:dct", null],
    ["Life", "Low K, low Mg, low urine Ca", "Salt wasting, aldosterone high, K and Mg lost.", "Cramps, fatigue.", "case", {k:2.9, mg:1.3}],
    ["Treatment", "Replace", "K and Mg supplements, liberal salt; amiloride or spironolactone if needed.", "Lifelong.", "drug:thiazide", null]],
  tpp:[
    ["Trigger", "Carbohydrate meal and exercise", "Thyroid hormone up-regulates Na-K-ATPase; insulin and epinephrine drive K into cells.", "Sudden shift.", "case", {k:1.9}],
    ["Treatment", "Small K, propranolol", "Small K doses; propranolol reverses.", "Avoid rebound hyperkalemia.", null, {k:3.8}]],
  spiroK:[
    ["Day 0", "Three hits", "ACEi lowers aldosterone, spironolactone blocks it, trimethoprim blocks ENaC.", "Collecting duct cannot secrete K.", "drug:trimeth", {k:5.6}],
    ["Day 4", "AKI adds", "Poor intake lowers distal flow; GFR falls.", "K 7.1, bradycardia.", "case", {k:7.1, hr:44}],
    ["Treatment", "Stabilize, shift, stop", "Calcium, insulin, albuterol; stop all three drugs.", "K falls.", null, {k:5.2, hr:70}]],
  siadh:[
    ["Weeks", "Tumor makes ADH", "Small cell lung cancer secretes ADH regardless of osmolality.", "AQP2 channels stay open.", "stop:imcd", null],
    ["Days", "Water retained", "Concentrated urine despite low serum osmolality; Na falls.", "Euvolemic hyponatremia.", "case", {na:124}],
    ["Treatment", "Fluid restriction", "Restrict fluid, salt tablets, urea or tolvaptan.", "Correct by no more than 10-12 mEq/L in 24 h (8 if high risk).", "drug:tolvaptan", {na:130}]],
  hypoNaSeiz:[
    ["Hours", "Brain swells", "Na falls fast; water enters brain cells.", "Seizure.", "case", {na:112}],
    ["Treatment", "3% saline bolus", "100-150 mL 3% saline, repeat up to 3 times.", "Raise Na 4-6 to stop symptoms.", null, {na:117}],
    ["24 h", "Limit correction", "No more than 10-12 mEq/L in 24 h (8 if high risk).", "Avoid osmotic demyelination.", null, {na:120}]],
  odsrisk:[
    ["Day 0", "Hypovolemic hyponatremia", "Volume loss drives ADH.", "Na 114.", "case", {na:114}],
    ["Hours", "Fluid switches ADH off", "Saline restores volume; ADH stops; dilute urine pours out.", "Na rises too fast.", "stop:imcd", {na:122, uo:400}],
    ["Action", "Clamp", "DDAVP plus D5W to re-lower or hold.", "Prevents ODS.", "drug:ddavp", {na:120}]],
  hyperna:[
    ["Days", "No access to water", "Elderly with no thirst or access.", "Free water loss.", "case", {na:162}],
    ["Treatment", "Free water", "Correct about 10/24 h.", "Watch for edema.", null, {na:152}]],
  cdi:[
    ["Hour 0", "Pituitary damage", "No ADH from the posterior pituitary.", "AQP2 channels are not inserted.", "stop:imcd", null],
    ["Hours", "Dilute polyuria", "Liters of dilute urine; Na rises.", "Hypernatremia.", "case", {na:152, uo:500}],
    ["Treatment", "DDAVP", "Desmopressin restores concentration.", "Urine output falls.", "drug:ddavp", {na:145, uo:80}]],
  lithium:[
    ["Years", "Lithium enters via ENaC", "Lithium accumulates in principal cells.", "Down-regulates AQP2: nephrogenic DI.", "drug:lithium", null],
    ["Acute", "Toxicity", "Dehydration raises levels: tremor, confusion.", "Dialysis if severe.", "case", null],
    ["Treatment", "Fluids, amiloride", "Amiloride blocks Li entry.", "DI improves partly.", "drug:amiloride", null]],
  potomania:[
    ["Weeks", "Beer and little food", "Low solute intake limits free water excretion.", "Na falls.", "case", {na:112}],
    ["Treatment", "Careful", "Feeding raises solute; urine output surges.", "Risk of overcorrection.", "stop:imcd", null]],
  csw:[
    ["Day 3", "Natriuretic peptides", "Brain injury releases natriuretic peptides.", "Salt wasting.", "stop:pct", null],
    ["Days", "Hypovolemic hyponatremia", "Na falls with volume loss.", "Vasospasm risk.", "case", {na:128}],
    ["Treatment", "Saline", "Replace salt and volume; fludrocortisone.", "Do not restrict fluid.", null, {na:134}]],
  hypercal:[
    ["Weeks", "PTHrP", "Tumor releases PTHrP.", "Bone resorption.", "case", {ca:13.4}],
    ["Days", "Polyuria", "Calcium blocks TAL via CaSR, nephrogenic DI.", "Volume depletion.", "stop:tal_m", {ca:14.2}],
    ["Treatment", "Saline, then bisphosphonate", "Fluids first, then zoledronate, calcitonin.", "Calcium falls.", "drug:cinacalcet", {ca:11.0}]],
  hypocal:[
    ["Day 1", "Parathyroids removed or bruised", "PTH falls after thyroid surgery.", "Calcium falls.", "case", {ca:7.2}],
    ["Hours", "Tetany", "Perioral tingling, Chvostek, Trousseau, long QT.", "Seizures.", "drug:pth", null],
    ["Treatment", "IV calcium", "Calcium gluconate, then oral calcium and calcitriol.", "Settles.", null, {ca:8.6}]],
  hypomag:[
    ["Months", "PPI blocks gut Mg", "PPIs reduce TRPM6/7 absorption.", "Mg falls.", "case", {mg:0.8}],
    ["Days", "Low K and Ca follow", "Low Mg lets ROMK leak; PTH release blocked.", "Refractory hypokalemia and hypocalcemia.", "stop:tal_m", {k:2.9, ca:7.4}],
    ["Treatment", "IV Mg", "Replace Mg, stop the PPI.", "K and Ca correct.", null, {mg:1.9}]],
  refeed:[
    ["Day 0", "Feeding restarts", "Insulin surge drives phosphate, K and Mg into cells.", "Low phosphate.", "case", {phos:1.0}],
    ["Day 1-3", "ATP depletion", "Weakness, respiratory failure, arrhythmia.", "Danger.", "stop:pct", {phos:0.8}],
    ["Treatment", "Replace", "Slow feeding, thiamine, phosphate.", "Recovery.", null, {phos:2.6}]],
  milkalk:[
    ["Weeks", "Calcium and alkali", "Calcium carbonate supplements.", "Hypercalcemia, alkalosis, AKI.", "case", {ca:12.8, hco3:34}],
    ["Days", "Self-perpetuating", "High calcium blocks TAL and constricts afferent; alkalosis increases Ca reabsorption.", "AKI.", "stop:tal_m", {cr:2.4}],
    ["Treatment", "Stop and saline", "Stop supplements, IV saline.", "Recovery.", null, {ca:9.8}]],
});
