// Case timelines (3 of 3): acid-base, CKD / dialysis / transplant, vascular and trauma, bladder and prostate.
import {addTL} from './casestep.js?v=175';
addTL({
  dka:[
    ["Day 0", "No insulin", "Without insulin, fat breaks down and the liver makes ketoacids (beta-hydroxybutyrate, acetoacetate).", "Each ketoacid uses up a bicarbonate: anion gap acidosis.", "case", {glu:380, hco3:16}],
    ["Hours", "Glucose spills into the urine", "Filtered glucose overwhelms SGLT2 in the proximal tubule (threshold about 180 mg/dL).", "Osmotic diuresis loses water, Na and K: profound dehydration.", "stop:pct", {glu:520, uo:250}],
    ["Hours", "Breathing compensates", "Kussmaul breathing blows off CO₂ (expected PaCO₂ = 1.5 × HCO₃ + 8 ± 2).", "Ketones keep rising; vomiting adds alkalosis or volume loss.", null, {hco3:8, pco2:20, ph:7.12}],
    ["Treatment", "Fluid, K, then insulin", "Fluid first; replace K if under 3.5 before insulin (2024 consensus); fixed-rate insulin infusion; add glucose when it falls under 250.", "Ketones cleared by insulin; the gap closes.", "drug:sglt2", {glu:240, hco3:14, k:3.8}],
    ["Day 1-2", "Recovery", "Gap closes; a non-gap acidosis may follow from chloride-rich fluid and ketones lost in the urine.", "Switch to subcutaneous insulin overlapping the infusion.", null, {hco3:22, ph:7.36}]],
  toxalc:[
    ["Hour 0", "Ethylene glycol ingested", "Ethylene glycol itself is harmless but osmotically active: osmolar gap high early.", "Alcohol dehydrogenase converts it to glycolic and oxalic acid.", "case", {osm:330}],
    ["Hours 4-12", "Acidosis", "Glycolic acid gives a high anion gap acidosis; osmolar gap falls as it is metabolised.", "Oxalate binds calcium.", null, {hco3:8, ph:7.08}],
    ["Hours 24-72", "Oxalate crystals in tubules", "Calcium oxalate monohydrate crystals lodge in proximal tubules.", "AKI, low calcium.", "stop:pct", {cr:3.2, ca:7.4}],
    ["Treatment", "Fomepizole and dialysis", "Fomepizole blocks alcohol dehydrogenase; dialysis removes the glycol and its acids.", "Kidney may recover over weeks.", null, null]],
  lactic:[
    ["Day 0", "Metformin builds up", "AKI reduces metformin clearance.", "Metformin blocks hepatic gluconeogenesis from lactate (mitochondrial complex I).", "drug:metformin", {cr:3.0}],
    ["Hours", "Lactic acidosis", "Lactate rises; severe anion gap acidosis.", "Shock.", "case", {lac:14, hco3:6, ph:6.95}],
    ["Treatment", "Dialysis", "Dialysis removes metformin and lactate.", "Recovery.", null, null]],
  rta1:[
    ["Years", "Alpha-intercalated cells fail", "The H-ATPase cannot pump acid into the urine (Sjogren, amphotericin, genetic).", "Urine pH stays above 5.5 despite acidosis.", "cell:aic", null],
    ["Months", "Non-gap acidosis, low K", "K is lost; calcium phosphate stones form (alkaline urine, low citrate).", "Nephrocalcinosis.", "case", {hco3:15, k:2.8}],
    ["Treatment", "Alkali", "Potassium citrate.", "Fewer stones.", null, {hco3:22}]],
  rta4:[
    ["Years", "Low renin, low aldosterone", "Diabetes damages the JG apparatus; ACEi lowers aldosterone.", "Collecting duct cannot secrete K or H.", "stop:ccd", null],
    ["Now", "High K, mild acidosis", "High K suppresses ammonia production.", "Non-gap acidosis.", "case", {k:5.9, hco3:18}],
    ["Treatment", "Diet, binder, fludrocortisone", "Low-K diet, loop diuretic, binder.", "K falls.", null, {k:5.0}]],
  metalk:[
    ["Days", "Vomiting", "HCl lost; bicarbonate generated.", "Volume and chloride depletion.", "case", {hco3:36, cl:86}],
    ["Days", "Kidney holds bicarbonate", "Volume depletion keeps proximal bicarbonate reabsorption high; aldosterone drives H and K secretion.", "Paradoxical acidic urine, low K.", "stop:ccd", {k:2.9}],
    ["Treatment", "Saline and K", "Saline restores volume and chloride; kidney dumps bicarbonate.", "Alkalosis corrects.", null, {hco3:27}]],
  salicyl:[
    ["Hours", "Respiratory centre", "Salicylate stimulates breathing: respiratory alkalosis first.", "Then uncouples oxidative phosphorylation: lactic and keto acids.", "case", {pco2:24}],
    ["Hours", "Mixed picture", "Respiratory alkalosis plus anion gap acidosis.", "Brain toxicity worsens with acidaemia.", null, {hco3:14}],
    ["Treatment", "Alkalinise, dialysis", "Bicarbonate traps salicylate in urine; dialysis if severe.", "Do not intubate without matching hyperventilation.", "stop:pct", null]],
  eudka:[
    ["Day 0", "SGLT2 inhibitor and fasting", "SGLT2 inhibitor keeps glucose low by urinary loss; insulin falls, glucagon rises.", "Ketogenesis.", "drug:sglt2", {glu:180}],
    ["Day 1", "DKA with normal glucose", "Anion gap acidosis with glucose under 250.", "Missed easily.", "case", {hco3:10}],
    ["Treatment", "Insulin and dextrose", "Stop SGLT2i; insulin with dextrose.", "Ketones clear.", null, {hco3:20}]],
  ckd4:[
    ["Years", "Nephron loss", "Each remaining nephron hyperfilters.", "Progressive scarring.", "lv:kidney", {cr:3.2}],
    ["Now", "Complications", "Anaemia (low EPO), high phosphate, high PTH, acidosis, high K.", "CKD-MBD.", "case", {hgb:9.4, phos:5.6}],
    ["Plan", "Prepare", "SGLT2i, ACEi, BP; fistula creation; transplant work-up.", "Plan dialysis before it is needed.", "demo:avf", null]],
  uraemic:[
    ["Weeks", "Uraemic toxins", "Retained toxins inflame the pericardium and brain.", "Pericardial rub, confusion.", "case", {bun:160}],
    ["Treatment", "Dialysis", "Dialysis is the treatment.", "Watch tamponade.", null, {bun:70}]],
  diseq:[
    ["Hour 0", "Fast first dialysis", "Urea falls fast in blood but lags in the brain.", "Water moves into the brain.", "demo:hd", {bun:180}],
    ["Hour 2", "Cerebral oedema", "Headache, confusion, seizures.", "Stop dialysis.", "case", {bun:90}],
    ["Prevention", "Slow start", "Short, low-flow first sessions.", "Avoids recurrence.", null, null]],
  citrate:[
    ["Hours", "Citrate builds up", "Liver failure cannot metabolise citrate.", "Ionised Ca falls, total Ca rises.", "demo:fem", {ca:10.6}],
    ["Treatment", "Reduce citrate", "Lower citrate dose; more calcium; switch anticoagulation.", "Ratio falls.", "case", null]],
  reject:[
    ["Month 3", "Creatinine rises", "Rejection or calcineurin toxicity.", "Biopsy decides.", "case", {cr:2.1}],
    ["Biopsy", "Tubulitis", "T-cell mediated rejection.", "Steroid pulse.", null, null],
    ["Treatment", "Pulse steroids", "Creatinine falls.", "Adjust immunosuppression.", null, {cr:1.4}]],
  avfthromb:[
    ["Day 0", "No thrill", "Stenosis slows flow, then clot.", "Fistula lost if not opened soon.", "demo:avf", null],
    ["Treatment", "Declot", "Thrombectomy and angioplasty within 24-48 h.", "Bridge with a line if needed.", "case", null]],
  bk:[
    ["Months", "BK reactivates", "Immunosuppression lets BK virus reactivate in tubular cells.", "Tubulointerstitial nephritis.", "case", {cr:1.9}],
    ["Treatment", "Reduce immunosuppression", "Lower mycophenolate first.", "Risk of rejection balanced.", null, null]],
  graftrvt:[
    ["Day 3", "Sudden pain and anuria", "Renal vein clots.", "Graft swells.", "case", {uo:0}],
    ["Action", "Emergency surgery", "Thrombectomy or graft loss.", "Doppler confirms.", null, null]],
  tacro:[
    ["Day 0", "Clarithromycin", "CYP3A4 inhibited: tacrolimus level rises.", "Afferent constriction.", "drug:cni", {cr:1.9}],
    ["Treatment", "Reduce dose", "Hold tacrolimus, switch antibiotic.", "Creatinine falls.", "case", {cr:1.4}]],
  hdline:[
    ["Months", "Biofilm on the catheter", "Bacteria from the skin or hub grow inside the lumen.", "Biofilm sheds into blood during dialysis.", "demo:hd", null],
    ["Minute 20", "Rigors", "Line flushed and blood pumped: bacteraemia.", "Septic shock.", "case", {temp:39.2, sbp:84}],
    ["Treatment", "Cultures, antibiotics, line out", "Remove line for S. aureus.", "New line after cultures clear.", null, null]],
  avfsteal:[
    ["Week 0", "Fistula made", "High-flow fistula diverts blood away from the hand.", "Steal.", "demo:avf", null],
    ["Week 3", "Cold hand", "Pain on dialysis.", "Ischaemia.", "case", null],
    ["Treatment", "Surgery", "Banding or DRIL.", "Hand recovers.", null, null]],
  crrtclot:[
    ["Hours", "Filter clots", "No anticoagulation, high filtration fraction.", "TMP rises.", "demo:fem", null],
    ["Day 1", "Dose falls", "Circuits lost.", "Underdialysis.", "case", null],
    ["Treatment", "Citrate", "Regional citrate anticoagulation.", "Filters last longer.", null, null]],
  calciphyl:[
    ["Years", "Calcium and phosphate high", "Arterioles calcify.", "Skin ischaemia.", "case", {phos:7.8}],
    ["Treatment", "Stop warfarin and calcium", "More dialysis, thiosulfate.", "Wound care.", null, null]],
  ras:[
    ["Years", "Atherosclerotic stenosis", "Low pressure beyond stenosis: renin high.", "Angiotensin II keeps GFR.", "stop:aff", null],
    ["Day 0", "ACEi started", "Efferent relaxes: GFR falls.", "AKI.", "drug:acei", {cr:2.8}],
    ["Flash oedema", "Salt retention", "Sudden pulmonary oedema.", "Stenting in selected.", "case", null]],
  infarct:[
    ["Day 0", "Embolus from AF", "Renal artery branch occluded.", "Wedge infarct.", "case", null],
    ["Labs", "LDH high", "Flank pain, haematuria, very high LDH.", "Anticoagulate.", null, null]],
  trauma:[
    ["Hour 0", "Blunt flank trauma", "Laceration of the kidney.", "Haematoma.", "case", {hgb:10.2}],
    ["Management", "Mostly conservative", "Bed rest, embolisation if bleeding.", "Surgery rare.", null, null]],
  bladrup:[
    ["Hour 0", "Pelvic fracture", "Bladder or urethra torn.", "Blood at meatus.", "case", null],
    ["Action", "No urethral catheter", "Retrograde urethrogram first; suprapubic catheter.", "Avoid completing the tear.", "demo:spc", null]],
  adpkd:[
    ["Years", "Cysts grow", "PKD1/2 mutation; cysts enlarge kidneys.", "Hypertension, pain.", "case", null],
    ["Day 0", "Cyst bleed", "Sudden pain, haematuria.", "Settles with rest.", null, null],
    ["Treatment", "Tolvaptan", "Slows cyst growth.", "BP control.", "drug:tolvaptan", null]],
  rcc:[
    ["Months", "Tumour grows", "Left RCC invades renal vein.", "Left gonadal vein blocked: varicocele.", "case", null],
    ["Treatment", "Nephrectomy", "Surgery.", "Follow-up.", null, null]],
  sclero:[
    ["Weeks", "Arteriolar intimal thickening", "Scleroderma narrows interlobular arteries.", "Renin surge.", "case", {sbp:190}],
    ["Treatment", "ACE inhibitor", "Captopril.", "BP falls.", "drug:acei", {sbp:140}]],
  malhtn:[
    ["Days", "BP very high", "Fibrinoid necrosis of arterioles.", "AKI, haematuria.", "case", {sbp:230}],
    ["Treatment", "Controlled lowering", "Lower by 25% over hours.", "Kidney recovers partly.", null, {sbp:170}]],
  nrvt:[
    ["Weeks", "Nephrotic", "Antithrombin lost.", "Clot.", "case", null],
    ["Day 0", "Renal vein clot", "Flank pain, haematuria.", "Anticoagulate.", null, null]],
  clot:[
    ["Hours", "Clots in the bladder", "Haematuria clots.", "Catheter blocks.", "case", null],
    ["Action", "Three-way catheter", "Washout and CBI.", "Outflow rosé.", "demo:cbi", null]],
  cauti:[
    ["Days", "Biofilm", "Bacteria climb the catheter.", "Infection.", "demo:foley", null],
    ["Day 0", "Sepsis", "Fever, hypotension.", "Cultures.", "case", {temp:38.9}],
    ["Treatment", "Change catheter, antibiotics", "Replace catheter then culture.", "Remove if not needed.", null, null]],
  dysref:[
    ["Minutes", "Blocked catheter", "Full bladder below a T6 injury.", "Massive sympathetic reflex.", "case", {sbp:210, hr:50}],
    ["Action", "Sit up, unblock", "Sit up, loosen clothing, unblock catheter.", "BP falls.", "demo:foley", {sbp:130}]],
  bladca:[
    ["Years", "Smoking", "Urothelial carcinoma.", "Painless haematuria.", "case", null],
    ["Treatment", "TURBT", "Resection.", "Surveillance.", null, null]],
  pca:[
    ["Years", "Peripheral zone tumour", "Prostate cancer.", "PSA rise.", "case", null],
    ["Treatment", "Depends on risk", "Surveillance, surgery, radiation.", "Follow PSA.", null, null]],
  cbiblock:[
    ["Hour 0", "Irrigation running", "Saline runs in through the 3-way catheter.", "Clot blocks the outflow eyes.", "demo:cbi", null],
    ["40 min", "Bladder fills", "Inflow continues with no outflow: bladder distends.", "Pain, spasm, bypassing.", "case", {hr:112, sbp:168}],
    ["Action", "Stop inflow, hand irrigate", "Stop irrigation, washout with bladder syringe.", "Outflow restored.", null, {hr:90, sbp:140}]],
  spcfall:[
    ["Minute 0", "Catheter out", "Track starts to close.", "Bladder fills.", "demo:spc", null],
    ["Action", "Replace within the hour", "Same or smaller catheter through the track.", "Drains.", "case", null]],
});
