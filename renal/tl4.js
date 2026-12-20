// Case timelines, fuller versions for cases whose first draft was short (loaded last, replaces those entries).
import {addTL} from './casestep.js?v=175';
addTL({
  uraemic:[
    ["Months", "GFR under 10", "Urea, guanidines, indoxyl sulfate, p-cresyl sulfate and other retained solutes build up as clearance falls.", "They inflame serosal surfaces and poison neurons and platelets.", "lv:kidney", {bun:120, cr:9.8}],
    ["Weeks", "Uraemic pericarditis", "Fibrinous inflammation of the pericardium: pleuritic chest pain, a rub, but often no typical ECG changes because the myocardium is spared.", "Effusion can build up and tamponade (low BP, pulsus paradoxus, raised JVP).", "case", {bun:160, hr:104}],
    ["Days", "Encephalopathy and bleeding", "Confusion, asterixis, myoclonus; platelets do not stick (uraemic platelet dysfunction) so mucosal bleeding is common.", "Seizures and coma if untreated.", null, {bun:170, hgb:8.4}],
    ["Treatment", "Dialysis", "Urgent dialysis (heparin-free or minimal heparin with pericarditis). DDAVP for bleeding before procedures. Echo for the effusion; drain if tamponade.", "Pericarditis and confusion usually settle within days of adequate dialysis.", "demo:hd", {bun:70}]],
  citrate:[
    ["Hour 0", "Citrate anticoagulates the circuit", "Citrate is infused before the filter and binds ionised calcium so the circuit cannot clot. Calcium is replaced into the patient.", "Citrate-calcium complexes that return to the patient are normally burned by the liver and muscle into bicarbonate.", "demo:fem", {ca:8.8}],
    ["Hours", "Liver cannot clear it", "In liver failure or severe shock (low lactate clearance), citrate accumulates in the blood.", "It keeps binding calcium: ionised calcium falls while total calcium climbs (bound calcium).", "case", {ca:10.6, lac:3.8}],
    ["Labs", "The ratio gives it away", "Total-to-ionised calcium ratio over 2.5, rising anion gap and worsening acidosis (citrate is not converted to bicarbonate).", "Low ionised calcium: hypotension, arrhythmias, poor myocardial contraction.", null, {hco3:16}],
    ["Treatment", "Turn citrate down", "Reduce blood flow and citrate dose, raise dialysate flow to remove it, increase calcium replacement, or switch to heparin or no anticoagulation.", "Ratio falls and ionised calcium recovers within hours.", null, {ca:9.2, hco3:21}]],
  reject:[
    ["Month 3", "Creatinine creeps up", "From 1.2 to 2.1. In a transplant this is either rejection, calcineurin inhibitor toxicity, obstruction, infection (BK, CMV) or vascular.", "Ultrasound with Doppler, drug level, urine, BK PCR, donor-specific antibodies.", "case", {cr:2.1}],
    ["Biopsy", "T cells invading the tubules", "Lymphocytes in the interstitium and through tubule walls (tubulitis) = T-cell mediated rejection. Antibody-mediated rejection shows capillary inflammation and C4d.", "Tubules stop working; untreated, fibrosis and graft loss.", "cell:pct", null],
    ["Treatment", "Pulse steroids", "Methylprednisolone pulses for T-cell rejection (anti-thymocyte globulin if severe). Antibody rejection: plasma exchange, IVIG.", "Creatinine usually falls within a week.", null, {cr:1.6}],
    ["Follow-up", "Why it happened", "Check adherence and drug levels (low tacrolimus is the commonest reason).", "Repeat episodes shorten graft survival.", "drug:cni", {cr:1.4}]],
  avfthromb:[
    ["Months", "Stenosis develops", "Turbulent high flow injures the vein near the anastomosis: neointimal hyperplasia narrows it.", "The thrill becomes a pulse; venous pressures rise during dialysis; needle sites bleed longer.", "demo:avf", null],
    ["Day 0", "Clot", "Flow slows below the stenosis until the blood clots (often after low BP on dialysis or compression).", "No thrill, no bruit: the access has thrombosed.", "case", null],
    ["Within 48 h", "Declot", "Thrombectomy (endovascular or surgical) and angioplasty of the stenosis, ideally the same day so dialysis is not missed.", "A temporary line if it cannot be rescued in time.", "demo:fem", null],
    ["Prevention", "Surveillance", "Feel the thrill every session, monitor flow and venous pressures, treat stenoses early.", "Keeps the fistula alive for years.", null, null]],
  bk:[
    ["Months 2-12", "Virus wakes up", "BK polyomavirus lives silently in the urothelium. Strong immunosuppression lets it replicate in tubular cells.", "Viruria first, then viraemia, then nephropathy.", "case", null],
    ["Weeks", "Tubulointerstitial nephritis", "Infected cells show nuclear inclusions and burst; the interstitium inflames (looks like rejection on biopsy).", "Rising creatinine and BK viraemia over 10,000 copies/mL.", "cell:pct", {cr:1.9}],
    ["Treatment", "Lower immunosuppression", "Reduce mycophenolate (often stop it) and lower the tacrolimus target; no proven antiviral.", "Viral load falls over weeks; watch for rejection.", null, {cr:1.6}]],
  graftrvt:[
    ["Day 1-7", "Clot in the graft vein", "Kinking of the vein, compression by a collection, low flow or a hypercoagulable state.", "Venous outflow stops.", "case", null],
    ["Hours", "Graft swells and stops", "Pain and swelling over the graft, haematuria, sudden anuria. Doppler: no venous flow and reversed diastolic arterial flow.", "Graft infarction and rupture risk.", null, {uo:0, cr:3.4}],
    ["Action", "Emergency surgery", "Immediate exploration and thrombectomy; often the graft cannot be saved.", "Prevention: careful vein anastomosis, avoid dehydration.", null, null]],
  tacro:[
    ["Day 0", "A CYP3A4 inhibitor", "Clarithromycin blocks CYP3A4 and P-glycoprotein: tacrolimus clearance falls and the trough triples.", "High tacrolimus constricts the afferent arteriole.", "drug:cni", {cr:1.5}],
    ["Day 5", "Toxicity", "Tremor, headache, hypertension, high K, low Mg and high glucose. GFR falls (functional, reversible).", "Prolonged exposure leads to arteriolar hyalinosis and stripe fibrosis.", "case", {cr:1.9, k:5.9, mg:1.3}],
    ["Treatment", "Hold and switch", "Hold or reduce tacrolimus, switch the antibiotic, recheck the trough in 2-3 days.", "Creatinine returns to baseline.", "stop:aff", {cr:1.4, k:4.8}]],
  infarct:[
    ["Day 0", "Embolus", "A clot from the left atrium (AF) lodges in a segmental branch of the renal artery (end arteries: no collaterals).", "A wedge of cortex dies.", "case", null],
    ["Hours", "Flank pain", "Sudden flank pain, nausea, haematuria, sometimes fever. Often mistaken for a stone.", "LDH very high with near-normal transaminases; creatinine may rise a little.", "k:k_cortex", {cr:1.4}],
    ["Diagnosis", "CT with contrast", "Wedge-shaped non-enhancing area with a rim of enhancing capsule (cortical rim sign).", "Look for the source: ECG, echo.", null, null],
    ["Treatment", "Anticoagulate", "Anticoagulation; endovascular therapy only for main-artery occlusion seen early.", "The scar remains; prevent the next embolus.", null, null]],
  trauma:[
    ["Hour 0", "Blunt flank blow", "Deceleration and direct impact tear the kidney against the ribs and spine.", "Bleeding into the perirenal space, held by Gerota's fascia.", "case", {hgb:12.0}],
    ["Hours", "Grade it on CT", "Contrast CT with delayed images: depth of laceration, urine leak, active bleeding, vascular injury (grades I-V).", "Most are low grade.", "lv:kidney", {hgb:10.2}],
    ["Management", "Mostly no surgery", "Bed rest, serial haemoglobin; angioembolisation for active bleeding; stent for urine leak; surgery for unstable patients.", "Delayed bleeding (pseudoaneurysm) and hypertension can follow.", null, {hgb:10.0}]],
  bladrup:[
    ["Hour 0", "Pelvic fracture", "Bone fragments or shearing tear the bladder (extraperitoneal) or a blow to a full bladder bursts the dome (intraperitoneal). The membranous urethra can tear too.", "Blood at the meatus, high-riding prostate, unable to pass urine.", "case", null],
    ["Action", "Do not pass a urethral catheter", "A blind catheter can turn a partial urethral tear into a complete one.", "Retrograde urethrogram first, then CT cystogram.", "demo:spc", null],
    ["Treatment", "By type", "Extraperitoneal: catheter drainage for 2 weeks. Intraperitoneal: surgical repair (urine in the peritoneum causes ascites and a rise in creatinine from reabsorption).", "Suprapubic catheter if the urethra is torn.", null, null]],
  adpkd:[
    ["Years", "Cysts multiply", "PKD1 or PKD2 mutations disrupt cilia signalling; cAMP drives fluid secretion and cell growth.", "Kidneys enlarge; hypertension starts early (renin from stretched tissue).", "case", null],
    ["Day 0", "Cyst haemorrhage", "A cyst bleeds: sudden flank pain, visible haematuria if it opens into the collecting system.", "Usually settles with rest and fluids; fever suggests cyst infection instead.", "k:k_cortex", null],
    ["Long term", "Slow it", "BP target lower, high water intake (suppresses ADH), tolvaptan for rapid progressors (blocks V2, lowers cAMP).", "Screen for intracranial aneurysms if family history.", "drug:tolvaptan", null]],
  rcc:[
    ["Months", "Clear cell tumour", "VHL loss makes cells think they are hypoxic: VEGF and EPO rise (vascular tumour, sometimes polycythaemia).", "Often found by chance on imaging.", "case", null],
    ["Spread", "Into the renal vein", "Tumour thrombus grows into the left renal vein, blocking the left gonadal vein that drains into it.", "A left varicocele that does not empty lying down.", "k:gonadal", null],
    ["Treatment", "Surgery", "Partial or radical nephrectomy (with the vein thrombus). Immunotherapy for spread.", "Follow-up imaging.", null, null]],
  sclero:[
    ["Weeks", "Intima thickens", "Onion-skin thickening of interlobular arteries narrows them; renal blood flow falls.", "Massive renin release (often after high-dose steroids).", "stop:art", null],
    ["Days", "Crisis", "Sudden severe hypertension, AKI, thrombotic microangiopathy (low platelets, schistocytes).", "Headache, seizures, heart failure.", "case", {sbp:190, cr:2.8}],
    ["Treatment", "ACE inhibitor", "Captopril titrated up daily even if creatinine rises; dialysis if needed.", "Many recover kidney function over months.", "drug:acei", {sbp:140}]],
  malhtn:[
    ["Days", "Pressure overwhelms autoregulation", "BP over about 180/120 breaks through afferent autoregulation.", "Fibrinoid necrosis and onion-skinning of arterioles.", "case", {sbp:230}],
    ["Days", "Kidney, eyes, brain", "AKI, haematuria, microangiopathic haemolysis; papilloedema and flame haemorrhages; encephalopathy.", "Ischaemia raises renin: a vicious circle.", "stop:aff", {cr:2.6}],
    ["Treatment", "Lower it steadily", "IV labetalol, nicardipine or clevidipine: 20-25% in the first hours, then to 160/100 over 24 h.", "Too fast causes stroke and kidney ischaemia.", null, {sbp:170}]],
  nrvt:[
    ["Weeks", "Nephrotic hypercoagulability", "Antithrombin and protein S lost in urine; the liver makes more fibrinogen.", "Clot forms in the renal vein (highest in membranous).", "case", {alb:1.8}],
    ["Day 0", "Renal vein thrombosis", "Flank pain, haematuria, AKI, enlarged kidney; may embolise to the lungs.", "Confirm on CT or MR venography.", "k:renalV", {cr:1.7}],
    ["Treatment", "Anticoagulate", "Heparin then warfarin while nephrotic; treat the membranous nephropathy.", "Function usually recovers.", null, null]],
  clot:[
    ["Hours", "Bleeding into the bladder", "After TURP or from a tumour, blood clots in the bladder.", "Clots plug a standard catheter.", "case", null],
    ["Retention", "Painful and full", "Bladder distends with clot and urine.", "Pain, spasms.", "k:b_wall", null],
    ["Action", "Three-way catheter", "Washout with a bladder syringe, then continuous irrigation.", "Titrate to rosé; transfuse if needed.", "demo:cbi", {hgb:9.2}]],
  cauti:[
    ["Days", "Biofilm climbs", "Bacteria climb the outside of the catheter from the meatus and grow biofilm inside it.", "Bacteriuria is almost universal by 30 days.", "demo:foley", null],
    ["Day 0", "Infection, not just colonisation", "Fever, rigors, hypotension, delirium.", "Sepsis from a urinary source.", "case", {temp:38.9}],
    ["Action", "Change, then culture", "Replace the catheter (or remove it) before collecting urine from the new one; blood cultures; antibiotics.", "Remove catheters that are not needed.", null, {temp:37.6}]],
  dysref:[
    ["Minutes", "Full bladder below T6", "A blocked catheter distends the bladder; the stimulus travels up the cord but cannot reach the brain.", "Unopposed sympathetic outflow below the lesion: vasoconstriction.", "case", {sbp:210}],
    ["Minutes", "Reflex bradycardia, flushing above", "Baroreceptors slow the heart and flush the skin above the lesion; pounding headache.", "Risk of stroke and seizures.", null, {sbp:220, hr:50}],
    ["Action", "Sit up and unblock", "Sit up, loosen clothing, check and change the catheter, then nifedipine or nitrate if BP stays high.", "BP falls as the bladder drains.", "demo:foley", {sbp:130, hr:72}]],
  bladca:[
    ["Years", "Carcinogens in urine", "Smoking metabolites and aromatic amines sit on the urothelium.", "Urothelial carcinoma.", "case", null],
    ["Now", "Painless visible haematuria", "Painless blood in the urine is bladder cancer until proven otherwise.", "Cystoscopy and CT urogram.", "k:b_wall", null],
    ["Treatment", "Resect", "TURBT, intravesical BCG for high-risk superficial disease; cystectomy for muscle-invasive.", "Surveillance cystoscopies.", "demo:cbi", null]],
  pca:[
    ["Years", "Peripheral zone tumour", "Most cancers arise in the peripheral zone, felt on rectal exam.", "PSA rises.", "case", null],
    ["Diagnosis", "MRI and biopsy", "MRI then targeted biopsy; Gleason grade.", "Spread to bone (osteoblastic).", "k:b_pz", null],
    ["Treatment", "By risk", "Active surveillance, prostatectomy, radiotherapy, or hormone therapy.", "Follow PSA.", null, null]],
  diseq:[
    ["Hour 0", "Very high urea, first dialysis", "Urea falls fast in blood but slowly in brain cells (fewer urea transporters, idiogenic osmoles).", "Brain is now hypertonic to blood.", "demo:hd", {bun:180}],
    ["Hour 2", "Water enters the brain", "Cerebral oedema: headache, nausea, restlessness, then seizures and coma.", "Stop or slow dialysis; mannitol or hypertonic saline if severe.", "case", {bun:110}],
    ["Prevention", "Gentle start", "Short first sessions with low blood flow, aim urea reduction under about 30-40%, or start with CRRT.", "Then daily sessions.", null, null]],
  hdline:[
    ["Months", "Biofilm", "Bacteria colonise the lumen from the hub or track down the tunnel from the exit site.", "Biofilm sheds bacteria when the line is used.", "demo:hd", null],
    ["Minute 20", "Rigors on dialysis", "Flushing the lumens and starting the pump releases bacteria into the blood.", "Septic shock.", "case", {temp:39.2, sbp:84, lac:3.1}],
    ["Action", "Cultures first", "Blood cultures from the line and the circuit or a vein; vancomycin plus Gram-negative cover.", "Remove the line for S. aureus, Pseudomonas, fungi, tunnel infection or shock.", null, null],
    ["Weeks", "Look for spread", "Echo for endocarditis; look for discitis, septic joints.", "New line only once cultures are negative; push the fistula.", null, {temp:37.2}]],
  avfsteal:[
    ["Week 0", "Low-resistance circuit", "The fistula is a short cut: blood prefers it over the hand's arterioles.", "Distal flow can even reverse.", "demo:avf", null],
    ["Week 3", "Hand ischaemia", "Cold, pale, numb, painful hand, worse during dialysis.", "Grades up to ulcers and gangrene.", "case", null],
    ["Treatment", "Restore hand flow", "Banding, DRIL, inflow proximalisation, or ligation.", "Pain resolves; fistula kept if possible.", null, null]],
  crrtclot:[
    ["Hours", "Clot builds in the filter", "No anticoagulation, high filtration fraction and slow blood flow concentrate cells in the fibres.", "Transmembrane pressure rises; pressure drop across the filter rises.", "demo:fem", null],
    ["Day 1", "Lost circuits, lost dose", "Each clot costs blood and hours off: only 60% of the dose delivered.", "Urea and K stay high.", "case", {k:5.4, bun:58}],
    ["Treatment", "Regional citrate", "Citrate before the filter, calcium into the patient; more pre-dilution; check the femoral line is not kinking.", "Filters last 48-72 h.", null, null]],
  calciphyl:[
    ["Years", "Calcification inhibitors fail", "High phosphate and calcium load plus warfarin (blocks matrix Gla protein) let small arterioles calcify.", "Intimal fibrosis and thrombosis.", "case", {phos:7.8, ca:10.2}],
    ["Weeks", "Skin dies", "Painful purple net-like plaques, then black eschars and ulcers on fatty areas.", "Infection and sepsis.", null, null],
    ["Treatment", "Remove triggers", "Stop warfarin, calcium binders and vitamin D; intensify dialysis; cinacalcet or parathyroidectomy; sodium thiosulfate; wound care.", "Pain control is central.", null, {phos:5.2}]],
  ras:[
    ["Years", "Plaque narrows both renal arteries", "Pressure beyond the stenoses is low; JG cells release renin.", "Angiotensin II constricts the efferent arteriole to keep GFR.", "stop:aff", null],
    ["Day 0", "ACE inhibitor started", "The efferent squeeze is removed; glomerular pressure collapses.", "Creatinine jumps over 30%.", "drug:acei", {cr:2.8}],
    ["Flash oedema", "Salt and water retention", "High angiotensin and aldosterone, stiff ventricle: sudden pulmonary oedema with high BP.", "Stop ACEi; diuretics; consider revascularisation for flash oedema.", "case", {spo2:88, sbp:200}]],
  spcfall:[
    ["Minute 0", "Catheter out", "The track narrows within 30-60 minutes.", "Bladder fills; dysreflexia risk in high spinal injury.", "demo:spc", null],
    ["Minutes", "Replace", "Sterile catheter of the same or smaller size through the track.", "If it fails, urethral catheter and urology.", "case", null],
    ["After", "Secure it", "Tape and strap the tubing; teach carers the replacement routine.", "Prevents repeat.", null, null]],
  lactic:[
    ["Day 0", "AKI and metformin", "Vomiting and an ACEi cause AKI; metformin (renally cleared) accumulates.", "Metformin blocks gluconeogenesis from lactate.", "drug:metformin", {cr:3.0}],
    ["Hours", "Severe lactic acidosis", "Lactate over 10, pH under 7.0; hypotension, hypothermia.", "Myocardial depression.", "case", {lac:14, hco3:6, ph:6.95}],
    ["Treatment", "Dialysis", "Haemodialysis removes metformin and lactate and corrects acidosis.", "Recovery over 1-2 days.", "demo:hd", {lac:3, hco3:18}]],
  tpp:[
    ["Trigger", "Carbohydrate meal and exercise", "Thyroid hormone increases Na-K-ATPase pumps; insulin and adrenaline switch them on.", "Potassium moves into cells; blood K crashes.", "case", {k:1.9}],
    ["Hours", "Paralysis", "Proximal weakness, legs most; breathing usually spared.", "Arrhythmia risk.", null, null],
    ["Treatment", "Small K, propranolol", "Small K doses (10 mmol/h); non-selective beta-blocker reverses the shift.", "Watch rebound hyperkalaemia; treat the thyroid.", null, {k:3.8}]],
  hyperna:[
    ["Days", "No water", "Elderly, confused or bedbound: thirst blunted and no access to water. Fever and diarrhoea add losses.", "Free water loss: Na rises.", "case", {na:162}],
    ["Hours", "Brain shrinks", "Brain cells lose water: confusion, coma; vessels can tear (haemorrhage).", "Over days the brain makes idiogenic osmoles to defend volume.", "stop:imcd", null],
    ["Treatment", "Free water slowly", "Calculate the water deficit; correct about 10 mmol/L per day in chronic cases.", "Too fast swells the adapted brain.", null, {na:152}]],
  potomania:[
    ["Weeks", "Beer and little food", "The kidney needs solute to excrete water (minimum urine osmolality about 50). Little solute limits water excretion to a few litres.", "Drinking more than that lowers Na.", "case", {na:112}],
    ["Treatment", "Careful", "Feeding or saline gives solute: a sudden water diuresis.", "Na can rise too fast: monitor hourly and clamp with DDAVP if needed.", "stop:imcd", {na:118}],
    ["Day 2", "Controlled rise", "Keep the rise under 8 per day (high ODS risk: alcohol, malnutrition, low K).", "Thiamine and nutrition.", null, {na:120}]],
  cdi:[
    ["Hour 0", "Pituitary stalk injury", "Head injury stops ADH release from the posterior pituitary.", "Collecting ducts cannot insert aquaporin-2.", "stop:imcd", null],
    ["Hours", "Dilute polyuria", "Urine osmolality under 300 with rising serum Na.", "If unconscious and cannot drink: severe hypernatraemia.", "case", {na:152, uo:500}],
    ["Treatment", "Desmopressin", "DDAVP inserts AQP2 again; replace water.", "Urine output falls within hours.", "drug:ddavp", {na:145, uo:80}]],
  hypocal:[
    ["Day 1", "Parathyroids stunned", "Thyroidectomy bruises or removes the parathyroids: PTH falls.", "Less Ca reabsorbed in the DCT, less bone release, less calcitriol.", "drug:pth", {ca:7.6}],
    ["Hours", "Nerves fire", "Low calcium lowers the threshold of nerves: tingling, Chvostek, Trousseau, laryngospasm.", "Long QT, seizures.", "case", {ca:7.2}],
    ["Treatment", "IV calcium", "Calcium gluconate IV, then oral calcium and calcitriol.", "Recovers over days if the glands were only stunned.", "stop:dct", {ca:8.6}]],
  esrdk:[
    ["Day 0", "Missed sessions", "No kidney function: K from food and cells has nowhere to go.", "K 7.2 and fluid overloaded.", "case", {k:7.2}],
    ["Minutes", "Stabilise and shift", "IV calcium, insulin with glucose, salbutamol.", "Buys hours, not a cure.", null, {k:6.4}],
    ["Hours", "Dialysis", "Low-K bath removes K; UF removes fluid.", "Rebound K after dialysis as K leaves cells.", "demo:avf", {k:4.6}]],
});
