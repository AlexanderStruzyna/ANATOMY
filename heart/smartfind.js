// Shared forgiving search for the ANATOMY simulators (window.SMARTFIND).
// Load it before any script that searches: <script src="smartfind.js?v=1028"></script> (no defer needed, it only defines helpers).
// Every search box in every simulator calls SMARTFIND so that people do not have to type perfect words:
//  - typos are forgiven (one wrong, missing, extra or swapped letter in 4+ letter words, two in 8+ letter words);
//  - partial words work ("pneumo", "subarach", "hyperkal") and so does the middle of a word ("kalemia" finds hyperkalaemia);
//  - British and American spellings match each other (haemorrhage = hemorrhage, oedema = edema, tumour = tumor);
//  - abbreviations, lay words and synonyms match each other both ways (SAH = subarachnoid, heart attack = MI = STEMI,
//    AKI = acute kidney injury, kidney = renal, clot = thrombus), and drug classes find their drugs (pressor -> norepinephrine);
//  - small words such as "the", "of", "with" are ignored; word order does not matter;
//  - results are ranked: whole-word matches in the name first, then starts-of-words, then summaries, then typo matches;
//  - when no result has every word, the results with the most words are shown instead of nothing.
// API
//   SMARTFIND.score(query, text, name?) -> number, 0 = no match (name, if given, scores higher than the rest of the text)
//   SMARTFIND.test(query, text)        -> true / false
//   SMARTFIND.rank(query, items, textOf, nameOf?) -> matching items, best first. The array has .partial = true when
//                                        nothing matched every word and the closest results were returned instead.
//   SMARTFIND.words(query)              -> the query words that count (for highlighting)
//   SMARTFIND.norm(text)                -> the normalised text used for matching
//   SMARTFIND.more({key: 'a|b|c'})      -> add one-way shorthands for a page (words split on | or, with no |, on spaces)
(() => {
  if (window.SMARTFIND) return;
  const STOP = new Set('a an the of and or in on at to for with without by from is are was my me i show find search patient pt case cases'.split(' '));
  // British -> American and accents away, applied to the query and the text alike
  const norm = s => ' ' + String(s == null ? '' : s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/'s\b/g, 's').replace(/[^a-z0-9]+/g, ' ').replace(/ae/g, 'e').replace(/oe(?=[a-z])/g, 'e')
    .replace(/our\b/g, 'or').replace(/([a-z])isation/g, '$1ization').replace(/\s+/g, ' ').trim() + ' ';

  // Groups of words that mean the same thing (each matches all the others, both ways).
  const SYN = `
mi|myocardial infarction|heart attack|stemi|nstemi|acs|acute coronary syndrome|coronary occlusion
stemi|st elevation myocardial infarction|st elevation mi|st elevation
nstemi|non st elevation
cad|coronary artery disease|coronary disease|ischemic heart disease|ihd
chf|hf|heart failure|cardiac failure|hfref|hfpef|cardiomyopathy
af|afib|a fib|atrial fibrillation
aflutter|atrial flutter|flutter
vf|vfib|v fib|ventricular fibrillation
vt|vtach|v tach|ventricular tachycardia
svt|supraventricular tachycardia|avnrt|avrt
pea|pulseless electrical activity
rosc|return of spontaneous circulation
cpr|cardiopulmonary resuscitation|chest compressions|resuscitation
acls|advanced cardiac life support|code blue|cardiac arrest|arrest
ecg|ekg|electrocardiogram|12 lead|rhythm strip
echo|echocardiogram|tte|tee|ultrasound of the heart
cabg|coronary artery bypass|bypass graft
pci|percutaneous coronary intervention|angioplasty|stent|cath lab|cardiac catheterization
iabp|intra aortic balloon pump|balloon pump
ecmo|extracorporeal membrane oxygenation|va ecmo|vv ecmo
lvad|left ventricular assist device|impella|assist device
tavr|tavi|transcatheter aortic valve
as|aortic stenosis
ar|aortic regurgitation|aortic insufficiency
ms|mitral stenosis
mr|mitral regurgitation|mitral insufficiency
mvp|mitral valve prolapse
hocm|hcm|hypertrophic cardiomyopathy|hypertrophic obstructive
dcm|dilated cardiomyopathy
tamponade|cardiac tamponade|pericardial effusion|pericardial tamponade
pericarditis|pericardial inflammation
endocarditis|ie|infective endocarditis|vegetation
pda|patent ductus arteriosus|ductus
asd|atrial septal defect
vsd|ventricular septal defect
pfo|patent foramen ovale
tof|tetralogy of fallot|tetralogy
htn|hypertension|high blood pressure|high bp|hypertensive
hypotension|low blood pressure|low bp|hypotensive
bp|blood pressure
hr|heart rate|pulse
rr|resp rate|respiratory rate|breathing rate
spo2|sats|saturation|oxygen saturation|pulse ox|pulse oximetry
map|mean arterial pressure
cvp|central venous pressure
pa catheter|swan|swan ganz|pulmonary artery catheter|pac
art line|arterial line|a line
cvc|central line|central venous catheter|picc
io|intraosseous
iv|intravenous|peripheral iv|piv
pe|pulmonary embolism|pulmonary embolus|pulmonary emboli|clot in the lung|saddle embolus
dvt|deep vein thrombosis|deep venous thrombosis|leg clot
vte|venous thromboembolism|venous thrombosis
clot|thrombus|thrombosis|embolus|embolism|occlusion|thrombi
aaa|abdominal aortic aneurysm
dissection|aortic dissection|type a|type b
pad|pvd|peripheral arterial disease|peripheral vascular disease|claudication
ali|acute limb ischemia|cold leg|cold limb|limb ischemia
compartment syndrome|compartment|fasciotomy
cas|carotid stenosis|carotid disease
avm|arteriovenous malformation
avf|arteriovenous fistula|fistula
copd|chronic obstructive pulmonary disease|chronic obstructive|emphysema|chronic bronchitis
ards|acute respiratory distress syndrome|respiratory distress
ptx|pneumothorax|collapsed lung|tension pneumothorax|tension
htx|hemothorax|haemothorax|blood in the chest
pna|pneumonia|cap|hap|vap|lung infection|chest infection
asthma|status asthmaticus|bronchospasm|wheeze|wheezing
osa|obstructive sleep apnea|sleep apnea
pleural effusion|effusion|fluid on the lung|thoracentesis
chest tube|thoracostomy|pleural drain|intercostal drain|chest drain
ett|endotracheal tube|breathing tube|intubation|intubate|intubated|airway|rsi|rapid sequence
trach|tracheostomy|tracheotomy
niv|bipap|cpap|non invasive ventilation|noninvasive
hfnc|high flow nasal cannula|high flow|optiflow
vent|ventilator|mechanical ventilation|ventilated|vented
peep|positive end expiratory pressure
fio2|oxygen|o2|inspired oxygen
tv|vt ml|tidal volume
abg|arterial blood gas|blood gas|vbg
co2|carbon dioxide|hypercapnia|hypercarbia|pco2|etco2|end tidal
sob|shortness of breath|dyspnea|breathless|breathlessness|difficulty breathing
cp|chest pain|angina
stroke|cva|cerebrovascular accident|brain attack|infarct|ischemic stroke|cerebral infarction|brain infarct
tia|transient ischemic attack|mini stroke
lvo|large vessel occlusion|m1|m1 occlusion|ica occlusion|basilar occlusion
mca|middle cerebral artery
aca|anterior cerebral artery
pca|posterior cerebral artery
ica|internal carotid artery|internal carotid
eca|external carotid artery|external carotid
cca|common carotid artery|common carotid
pica|posterior inferior cerebellar
aica|anterior inferior cerebellar
sca|superior cerebellar artery
acom|acomm|anterior communicating
pcom|pcomm|posterior communicating
coW|circle of willis
sah|subarachnoid hemorrhage|subarachnoid bleed|subarachnoid|aneurysm rupture|ruptured aneurysm|thunderclap
ich|intracerebral hemorrhage|intraparenchymal hemorrhage|iph|hemorrhagic stroke
ivh|intraventricular hemorrhage|intraventricular
sdh|subdural hematoma|subdural hemorrhage|subdural|subdural bleed
edh|epidural hematoma|extradural hematoma|epidural|extradural
hematoma|hemorrhage|bleed|bleeding|blood collection|hemorrhaging|haemorrhage|haematoma
tbi|traumatic brain injury|head injury|head trauma|concussion
dai|diffuse axonal injury|shear injury
icp|intracranial pressure|raised icp|intracranial hypertension
herniation|brain herniation|uncal|transtentorial|tonsillar|subfalcine|midline shift
evd|external ventricular drain|ventriculostomy|ventricular drain
vp shunt|ventriculoperitoneal shunt|shunt
nph|normal pressure hydrocephalus
hydrocephalus|enlarged ventricles|ventriculomegaly
lp|lumbar puncture|spinal tap|csf sample
csf|cerebrospinal fluid|spinal fluid
eeg|electroencephalogram|brain waves
tcd|transcranial doppler
nihss|nih stroke scale|stroke scale
gcs|glasgow coma scale|coma scale
loc|loss of consciousness|unconscious|unresponsive|coma|comatose|obtunded
ams|altered mental status|confusion|confused|delirium|encephalopathy
seizure|sz|convulsion|fit|epilepsy|status epilepticus|seizures
cn|cranial nerve|cranial nerves
cn3|cn iii|oculomotor|third nerve|3rd nerve
cn6|cn vi|abducens|sixth nerve|6th nerve
cn7|cn vii|facial nerve|bell palsy|bells palsy
ptosis|droopy eyelid|eyelid droop
blown pupil|dilated pupil|fixed pupil|mydriasis|anisocoria
pinpoint pupil|miosis|small pupil
aphasia|dysphasia|cant speak|can t speak|speech problem|word finding
dysarthria|slurred speech|slurring
hemiparesis|weakness one side|one sided weakness|hemiplegia|arm weakness|leg weakness
neglect|hemineglect|inattention
diplopia|double vision
vertigo|dizzy|dizziness|room spinning
ataxia|unsteady|incoordination|clumsy
ms disease|multiple sclerosis|demyelination
gbs|guillain barre|guillain barre syndrome|aidp
mg|myasthenia|myasthenia gravis
als|amyotrophic lateral sclerosis|motor neuron disease|mnd
sci|spinal cord injury|cord injury|cord compression|paraplegia|quadriplegia|tetraplegia
cauda equina|ces|cauda equina syndrome
sciatica|radiculopathy|pinched nerve|nerve root
laminectomy|decompression|spinal decompression|back surgery|spine surgery|discectomy|microdiscectomy
fusion|spinal fusion|acdf|alif|plif|tlif|arthrodesis|instrumentation|pedicle screw
hnp|herniated disc|disc herniation|slipped disc|bulging disc|disc prolapse|herniated disk
dka|diabetic ketoacidosis|ketoacidosis
hhs|hyperosmolar hyperglycemic|hyperosmolar|hhns
dm|diabetes|diabetes mellitus|t1dm|t2dm|type 1 diabetes|type 2 diabetes|diabetic
hypoglycemia|low sugar|low blood sugar|low glucose
hyperglycemia|high sugar|high blood sugar|high glucose
glucose|sugar|blood sugar|bgl|bsl|glycemia
insulin|insulin drip|insulin infusion
siadh|syndrome of inappropriate adh|inappropriate antidiuretic
di|diabetes insipidus
adh|antidiuretic hormone|vasopressin|avp
thyroid storm|thyrotoxicosis|hyperthyroid|hyperthyroidism|graves
myxedema|hypothyroid|hypothyroidism|myxedema coma
addison|adrenal insufficiency|adrenal crisis|addisonian
cushing|cushings|hypercortisolism|cortisol excess
pheo|pheochromocytoma
k|potassium|serum potassium
hyperkalemia|high potassium|high k|raised potassium
hypokalemia|low potassium|low k
na|sodium|serum sodium
hyponatremia|low sodium|low na
hypernatremia|high sodium|high na
ca|calcium|serum calcium
hypercalcemia|high calcium
hypocalcemia|low calcium
magnesium|mag level|serum magnesium
hypomagnesemia|low magnesium|low mag
hypermagnesemia|high magnesium
phos|phosphate|phosphorus
hypophosphatemia|low phosphate|low phos
hyperphosphatemia|high phosphate|high phos
cl|chloride|chloremia
hco3|bicarbonate|bicarb|bic
bun|urea|blood urea nitrogen
cr|creatinine|creat
gfr|egfr|glomerular filtration rate
lft|lfts|liver function|liver enzymes|alt|ast|transaminases
inr|pt inr|prothrombin time|coagulation|coags
ptt|aptt|partial thromboplastin
cbc|fbc|full blood count|complete blood count|blood count
hb|hgb|hemoglobin|haemoglobin
wbc|white cell count|white count|leukocytes|white blood cells
plt|platelets|platelet count|thrombocytopenia
lactate|lactic acid|lactic acidosis
trop|troponin|hs trop|cardiac enzymes
bnp|nt probnp|natriuretic peptide
bmp|chem7|chem 7|basic metabolic panel|electrolytes|lytes|u e|uec|renal panel
cmp|chem14|comprehensive metabolic panel|chemistry panel|chem panel
aki|acute kidney injury|acute renal failure|arf|kidney injury|kidney failure
ckd|chronic kidney disease|chronic renal failure|crf|esrd|end stage renal
atn|acute tubular necrosis
uti|urinary tract infection|bladder infection|cystitis
pyelo|pyelonephritis|kidney infection
stone|kidney stone|renal stone|nephrolithiasis|urolithiasis|calculus|calculi|renal colic|ureteric colic
rrt|dialysis|hd|hemodialysis|crrt|cvvh|cvvhdf|kidney machine|pd|peritoneal dialysis
foley|urinary catheter|indwelling catheter|idc|bladder catheter
bph|benign prostatic hyperplasia|enlarged prostate|prostatic hypertrophy
retention|urinary retention|cant pee|can t pee|bladder retention
rta|renal tubular acidosis
nephrotic|nephrotic syndrome|proteinuria
nephritic|nephritic syndrome|glomerulonephritis|gn
rhabdo|rhabdomyolysis|crush injury|muscle breakdown
gib|gi bleed|gastrointestinal bleed|gastrointestinal hemorrhage|gi hemorrhage
ugib|upper gi bleed|upper gi|hematemesis|vomiting blood|coffee ground
lgib|lower gi bleed|lower gi|hematochezia|melena|blood in stool|rectal bleeding
varices|varix|variceal|esophageal varices|variceal bleed
pud|peptic ulcer|peptic ulcer disease|ulcer|gastric ulcer|duodenal ulcer
gerd|reflux|gastroesophageal reflux|heartburn
sbo|small bowel obstruction|bowel obstruction|obstruction
lbo|large bowel obstruction|volvulus
ileus|paralytic ileus|pseudo obstruction|ogilvie
appy|appendicitis|appendix|appendectomy
chole|cholecystitis|gallbladder|gallstones|cholelithiasis|biliary colic|cholecystectomy
cholangitis|ascending cholangitis|biliary infection
ercp|endoscopic retrograde cholangiopancreatography
egd|endoscopy|upper endoscopy|gastroscopy|ogd|scope
colonoscopy|lower endoscopy|colonoscope
pancreatitis|pancreas inflammation|acute pancreatitis
cirrhosis|liver cirrhosis|end stage liver|esld|chronic liver disease
alf|acute liver failure|fulminant hepatic|liver failure|hepatic failure
he|hepatic encephalopathy|ammonia|nh3
sbp|spontaneous bacterial peritonitis
ascites|abdominal fluid|paracentesis
ibd|inflammatory bowel disease|crohn|crohns|ulcerative colitis|uc|colitis
c diff|c difficile|clostridioides|clostridium difficile|cdiff
ngt|ng tube|nasogastric tube|nasogastric|og tube|ogt|feeding tube|peg
tpn|parenteral nutrition|total parenteral
ab|abdomen|abdominal|belly|tummy|stomach area
stomach|gastric|gastro
bowel|intestine|intestinal|gut|small bowel|large bowel|colon
liver|hepatic|hepato
kidney|renal|nephro|nephron
lung|pulmonary|respiratory|pulmonic|chest
heart|cardiac|cardio|coronary
brain|cerebral|cerebrum|intracranial|neuro
spine|spinal|vertebral|vertebra|vertebrae|back
bladder|vesical|urinary bladder
blood vessel|vessel|artery|vein|vascular
sepsis|septic|septic shock|infection|bacteremia
shock|hypoperfusion|circulatory failure
anaphylaxis|anaphylactic|allergic reaction|allergy
dic|disseminated intravascular coagulation|consumptive coagulopathy
hit|heparin induced thrombocytopenia
ttp|thrombotic thrombocytopenic purpura
hus|hemolytic uremic syndrome
ob|obstetric|obstetrics|pregnancy|pregnant|antenatal|prenatal|gestation
pph|postpartum hemorrhage|postpartum bleed
pre eclampsia|preeclampsia|pih|pregnancy hypertension
eclampsia|eclamptic seizure
hellp|hellp syndrome
ectopic|ectopic pregnancy|tubal pregnancy
abruption|placental abruption|abruptio
previa|placenta previa|praevia
c section|cesarean|caesarean|lscs|c sect
iud|intrauterine device|coil
pid|pelvic inflammatory disease
torsion|ovarian torsion|testicular torsion|twisted
std|sti|sexually transmitted
fx|fracture|broken|break|broke|fractured
orif|open reduction internal fixation|fixation|plate and screws
im nail|intramedullary nail|nailing|rod
dislocation|dislocated|subluxation|popped out
acl|anterior cruciate ligament|anterior cruciate
pcl|posterior cruciate ligament
mcl|medial collateral ligament
lcl|lateral collateral ligament
meniscus|meniscal tear|torn meniscus|cartilage tear
rotator cuff|supraspinatus|rotator cuff tear
achilles|achilles tendon|achilles rupture
tka|total knee replacement|knee replacement|tkr|knee arthroplasty
tha|total hip replacement|hip replacement|thr|hip arthroplasty
hip fracture|nof|neck of femur|femoral neck|intertrochanteric
boxer fracture|5th metacarpal|fifth metacarpal
colles|distal radius fracture|wrist fracture
oa|osteoarthritis|arthritis|degenerative joint
ra|rheumatoid arthritis|rheumatoid
gout|uric acid|urate
dvt prophylaxis|vte prophylaxis|clot prevention
ct|cat scan|ct scan|computed tomography|cta|ct angiogram
mri|mr|magnetic resonance|mra|mr angiogram|dwi
xr|x ray|xray|radiograph|cxr|chest x ray|plain film
us|ultrasound|sonogram|pocus|doppler
angio|angiogram|angiography|dsa
ir|interventional radiology
or|operating room|theatre|theater|surgery|operation|operative|surgical
icu|intensive care|critical care|itu|ccu
ed|er|emergency|emergency department|a e
abx|antibiotic|antibiotics|antimicrobial
nsaid|nsaids|ibuprofen|naproxen|ketorolac|anti inflammatory
apap|acetaminophen|paracetamol|tylenol|panadol
asa|aspirin
tpa|alteplase|rtpa|activase|thrombolysis|thrombolytic|lytic|lytics|clot buster|tnk|tenecteplase
txa|tranexamic acid
ffp|fresh frozen plasma|plasma
prbc|packed red blood cells|red cells|blood transfusion|transfusion|rbc
pcc|kcentra|prothrombin complex|beriplex|octaplex
vit k|vitamin k|phytonadione
norepi|norepinephrine|noradrenaline|levophed|norad
epi|epinephrine|adrenaline|epipen
vaso|vasopressin
neo|phenylephrine|neosynephrine
dobutamine|dobut
milrinone|primacor
nitro|ntg|nitroglycerin|glyceryl trinitrate|gtn
nipride|nitroprusside|sodium nitroprusside
cardene|nicardipine
cleviprex|clevidipine
amio|amiodarone
dilt|diltiazem|cardizem
metop|metoprolol|lopressor
lasix|furosemide|frusemide|loop diuretic
bumex|bumetanide
hctz|hydrochlorothiazide|thiazide
spiro|spironolactone|aldactone
heparin|ufh|unfractionated heparin|heparin drip
lmwh|enoxaparin|lovenox|clexane|dalteparin
warfarin|coumadin
doac|noac|apixaban|eliquis|rivaroxaban|xarelto|dabigatran|pradaxa|edoxaban
ppi|pantoprazole|protonix|omeprazole|esomeprazole|proton pump
octreotide|sandostatin
lactulose|enulose
mannitol|osmotherapy|osmotic
hts|hypertonic saline|3 saline|3 percent saline|23 4 saline|hypertonic
ns|normal saline|0 9 saline|saline|sodium chloride
lr|lactated ringers|ringers|hartmanns|hartmann
d50|dextrose|d10|glucose infusion
dex|dexamethasone|decadron
solumedrol|methylprednisolone|methylpred
hydrocort|hydrocortisone|solucortef
pred|prednisone|prednisolone
keppra|levetiracetam
dilantin|phenytoin|fosphenytoin|cerebyx
ativan|lorazepam
versed|midazolam
valium|diazepam
precedex|dexmedetomidine|dex drip
diprivan|propofol
fent|fentanyl
morph|morphine
dilaudid|hydromorphone
narcan|naloxone
flumazenil|romazicon
roc|rocuronium
sux|succinylcholine|suxamethonium
vec|vecuronium
nimbex|cisatracurium
sugammadex|bridion
ketamine|ketalar
etomidate|amidate
haldol|haloperidol
zofran|ondansetron
reglan|metoclopramide
nimodipine|nimotop
labetalol|trandate
hydralazine|apresoline
esmolol|brevibloc
atropine|atropen
adenosine|adenocard
digoxin|dig|lanoxin
calcium gluconate|calcium chloride|cacl|ca gluc
kayexalate|sodium polystyrene|lokelma|patiromer|potassium binder
bicarb drip|sodium bicarbonate|nahco3
vanc|vancomycin
zosyn|pip tazo|piperacillin|tazobactam|tazocin
cefepime|maxipime
ceftriaxone|rocephin
mero|meropenem|merrem
oxytocin|pitocin|syntocinon
mag sulfate|magnesium sulfate|mgso4|mag
methergine|methylergonovine|ergometrine
hemabate|carboprost
miso|misoprostol|cytotec
mtx|methotrexate
`;
  // One-way: typing the key also finds these (classes find their members; members do not find the class).
  const MORE = {
    pressor: 'norepinephrine|vasopressin|epinephrine|phenylephrine|dopamine|angiotensin|vasopressor',
    vasopressor: 'norepinephrine|vasopressin|epinephrine|phenylephrine|dopamine|angiotensin|pressor',
    inotrope: 'dobutamine|milrinone|epinephrine|dopamine|levosimendan|inotropic',
    antibiotic: 'vancomycin|cefepime|ceftriaxone|piperacillin|meropenem|ampicillin|cefazolin|metronidazole|azithromycin',
    abx: 'vancomycin|cefepime|ceftriaxone|piperacillin|meropenem|ampicillin|cefazolin|metronidazole|azithromycin',
    antiviral: 'acyclovir|oseltamivir|remdesivir', blood: 'transfusion|prbc|packed|plasma|ffp|platelet|cryo|whole blood|mtp|massive transfusion',
    fluid: 'bolus|crystalloid|saline|lactated|albumin|ringer|plasmalyte', fluids: 'bolus|crystalloid|saline|lactated|albumin|ringer|plasmalyte',
    sedation: 'propofol|dexmedetomidine|midazolam|ketamine|fentanyl|lorazepam|sedative', sedative: 'propofol|dexmedetomidine|midazolam|ketamine|lorazepam',
    paralytic: 'rocuronium|vecuronium|cisatracurium|succinylcholine|neuromuscular block', nmb: 'rocuronium|vecuronium|cisatracurium|succinylcholine|paralytic',
    analgesia: 'fentanyl|morphine|hydromorphone|acetaminophen|ketamine|opioid|nsaid', pain: 'fentanyl|morphine|hydromorphone|acetaminophen|ketorolac|analgesi|opioid',
    opioid: 'fentanyl|morphine|hydromorphone|oxycodone|methadone', benzo: 'lorazepam|midazolam|diazepam|benzodiazepine', benzodiazepine: 'lorazepam|midazolam|diazepam',
    steroid: 'dexamethasone|methylprednisolone|hydrocortisone|prednisone|prednisolone|corticosteroid|fludrocortisone',
    anticoagulant: 'heparin|enoxaparin|warfarin|apixaban|rivaroxaban|dabigatran|argatroban|bivalirudin|anticoagulation', anticoag: 'heparin|enoxaparin|warfarin|apixaban|rivaroxaban|dabigatran|argatroban|bivalirudin|anticoagulation',
    antiplatelet: 'aspirin|clopidogrel|ticagrelor|prasugrel|eptifibatide|tirofiban|abciximab|dapt', dapt: 'aspirin|clopidogrel|ticagrelor|prasugrel',
    reversal: 'protamine|idarucizumab|andexanet|vitamin k|pcc|kcentra|naloxone|flumazenil|sugammadex|reverse', reverse: 'protamine|idarucizumab|andexanet|vitamin k|pcc|naloxone|flumazenil|sugammadex',
    antiseizure: 'lorazepam|levetiracetam|fosphenytoin|phenytoin|valproate|midazolam|phenobarbital|lacosamide', aed: 'levetiracetam|fosphenytoin|phenytoin|valproate|lacosamide|phenobarbital',
    antihypertensive: 'labetalol|nicardipine|clevidipine|hydralazine|esmolol|nitroprusside|nitroglycerin|enalaprilat',
    'beta blocker': 'metoprolol|esmolol|labetalol|propranolol|carvedilol|atenolol|bisoprolol', 'calcium channel blocker': 'diltiazem|verapamil|nicardipine|clevidipine|amlodipine|nimodipine',
    antiarrhythmic: 'amiodarone|lidocaine|procainamide|adenosine|diltiazem|esmolol|digoxin|ibutilide|sotalol', diuretic: 'furosemide|bumetanide|torsemide|chlorothiazide|metolazone|spironolactone|acetazolamide|mannitol|hydrochlorothiazide',
    antiemetic: 'ondansetron|metoclopramide|prochlorperazine|promethazine|droperidol', bronchodilator: 'albuterol|salbutamol|ipratropium|terbutaline|levalbuterol',
    tocolytic: 'nifedipine|terbutaline|indomethacin|magnesium', uterotonic: 'oxytocin|methylergonovine|carboprost|misoprostol',
    surgery: 'surgical|operative|repair|fixation|decompression|craniectomy|craniotomy|evacuation|laparotomy|fusion|laminectomy|resection|ectomy',
    ortho: 'splint|cast|reduction|fixation|traction|orif|nail|arthroplasty|arthroscopy', spine: 'laminectomy|fusion|discectomy|vertebra|lumbar|cervical|thoracic|cord',
    bleed: 'hemorrhage|hematoma|hemothorax|hematemesis|melena|hemoptysis|epistaxis', infection: 'sepsis|abscess|pneumonia|cellulitis|meningitis|uti|pyelonephritis|osteomyelitis|endocarditis|itis',
    electrolyte: 'potassium|sodium|calcium|magnesium|phosphate|chloride|bicarbonate', electrolytes: 'potassium|sodium|calcium|magnesium|phosphate|chloride|bicarbonate',
    labs: 'cbc|bmp|cmp|troponin|lactate|abg|inr|creatinine|electrolyte|panel', lab: 'cbc|bmp|cmp|troponin|lactate|abg|inr|creatinine|electrolyte|panel',
    arrhythmia: 'fibrillation|tachycardia|bradycardia|flutter|block|asystole|torsades|rhythm', dysrhythmia: 'fibrillation|tachycardia|bradycardia|flutter|block|asystole|torsades|rhythm',
    trauma: 'fracture|injury|laceration|contusion|hematoma|crush|gunshot|stab|mva|mvc|fall', imaging: 'ct|mri|x ray|ultrasound|angiogram|radiograph|echo',
    'brain bleed': 'sah|subarachnoid|ich|intracerebral|intraparenchymal|sdh|subdural|edh|epidural|extradural|ivh|intraventricular|hemorrhagic stroke|hematoma|hemorrhage',
    'bleed in the brain': 'sah|subarachnoid|ich|intracerebral|sdh|subdural|edh|epidural|ivh|hemorrhagic stroke|hemorrhage',
    'head bleed': 'sah|subarachnoid|ich|intracerebral|sdh|subdural|edh|epidural|ivh|hemorrhage',
    potassium: 'hyperkalemia|hypokalemia|kalemia', k: 'hyperkalemia|hypokalemia|kalemia', sodium: 'hyponatremia|hypernatremia|natremia', na: 'hyponatremia|hypernatremia|natremia',
    calcium: 'hypercalcemia|hypocalcemia|calcemia', magnesium: 'hypomagnesemia|hypermagnesemia|magnesemia', phosphate: 'hypophosphatemia|hyperphosphatemia|phosphatemia',
    glucose: 'hypoglycemia|hyperglycemia|glycemia|dka|hhs', sugar: 'hypoglycemia|hyperglycemia|glycemia|glucose',
    hormone: 'cortisol|insulin|thyroxine|tsh|adh|aldosterone|estrogen|progesterone|testosterone|glucagon|pth|growth hormone|prolactin|oxytocin',
  };
  const ALIAS = new Map();   // word or phrase -> Set of alternatives (normalised, without the outer spaces)
  const add = (k, v) => { if (!k || !v || k === v) return; let s = ALIAS.get(k); if (!s) ALIAS.set(k, s = new Set()); s.add(v); };
  for (const line of SYN.trim().split('\n')) { const g = [...new Set(line.split('|').map(x => norm(x).trim()).filter(Boolean))]; for (const a of g) for (const b of g) add(a, b); }
  for (const [k, v] of Object.entries(MORE)) { const kk = norm(k).trim(); for (const x of v.split('|')) add(kk, norm(x).trim()); }
  let PHRASE = 1; for (const k of ALIAS.keys()) PHRASE = Math.max(PHRASE, k.split(' ').length);

  // Damerau (optimal string alignment) distance, gives up past max
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const n = a.length, m = b.length; let p2 = null, p = Array.from({length: m + 1}, (_, j) => j);
    for (let i = 1; i <= n; i++) {
      const c = [i]; let low = i;
      for (let j = 1; j <= m; j++) {
        let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        c[j] = v; if (v < low) low = v;
      }
      if (low > max) return max + 1;
      p2 = p; p = c;
    }
    return p[m];
  }
  const allow = (w, loose) => w.length >= 8 ? 2 : w.length >= 5 ? 1 : (loose && w.length === 4) ? 1 : 0;

  // query -> list of units {w, alts:[], f}, cached
  const QC = new Map();
  function prep(q) {
    q = String(q == null ? '' : q); if (QC.has(q)) return QC.get(q);
    const raw = q.toLowerCase().split(/[^a-z0-9\u00c0-\u024f]+/).filter(Boolean);
    let toks = raw.filter(w => !STOP.has(w)); if (!toks.length) toks = raw;
    toks = norm(toks.join(' ')).trim().split(' ').filter(Boolean);
    const units = [];
    for (let i = 0; i < toks.length;) {
      let took = 0;
      for (let n = Math.min(PHRASE, toks.length - i); n >= 2 && !took; n--) {
        const part = toks.slice(i, i + n), ph = part.join(' ');
        if (ALIAS.has(ph)) { units.push(unit(ph)); took = n; break; }
        // a typo inside a known phrase ("heart atack", "subdural hematom") still counts as that phrase
        for (const k of ALIAS.keys()) { const kw = k.split(' '); if (kw.length !== n) continue;
          if (kw.every((x, j) => x === part[j] || (part[j].length >= 4 && dist(part[j], x, allow(part[j], true)) <= allow(part[j], true)))) { units.push(unit(k)); took = n; break; } }
      }
      if (!took) { units.push(unit(toks[i])); took = 1; }
      i += took;
    }
    if (QC.size > 300) QC.clear(); QC.set(q, units); return units;
  }
  function unit(w) {
    const alts = new Set(ALIAS.get(w) || []);
    // a typo in a known abbreviation or term still finds its synonyms ("subarachniod" -> sah)
    if (!alts.size && w.length >= 5) { let best = null, bd = 9; for (const k of ALIAS.keys()) { if (k.includes(' ') || Math.abs(k.length - w.length) > 2) continue; const d = dist(w, k, allow(w)); if (d <= allow(w) && d < bd) { bd = d; best = k; } } if (best) { alts.add(best); for (const a of ALIAS.get(best)) alts.add(a); } }
    alts.delete(w);
    return {w, alts: [...alts], fz: new Map(), fzl: new Map()};
  }

  // text -> {t: ' normalised text ', words:[unique words]}, cached
  const TC = new Map();
  function tprep(s) {
    s = String(s == null ? '' : s); let r = TC.get(s); if (r) return r;
    const t = norm(s); r = {t, words: [...new Set(t.trim().split(' '))]};
    if (TC.size > 20000) TC.clear(); TC.set(s, r); return r;
  }
  // how well one query word (or phrase) matches a text: 0 none ... 10 whole word
  function hit(u, tp, loose) {
    const {w} = u, t = tp.t;
    if (t.includes(' ' + w + ' ')) return 10;
    if (t.includes(' ' + w) && (w.length >= 3 || !u.alts.length)) return 8;   // start of a word ("pneumo", "subarach")
    let best = 0;
    for (const a of u.alts) {                                        // synonyms and abbreviations
      if (t.includes(' ' + a + ' ')) { best = 9; break; }
      if (a.length >= 5 && t.includes(' ' + a)) best = Math.max(best, 7);
      else if (a.length >= 6 && t.includes(a)) best = Math.max(best, 5);
    }
    if (best) return best;
    if (w.length >= 4 && t.includes(w)) return 5;                    // inside a word ("kalemia", "thorax")
    if (w.length >= 6 && !w.includes(' ')) for (let i = 3; i <= w.length - 3; i++) if (t.includes(' ' + w.slice(0, i) + ' ' + w.slice(i))) return 7;   // "footdrop" = "foot drop"
    if (w.includes(' ') || w.length < 4 || /^\d+$/.test(w)) return 0;
    const max = allow(w, loose); if (!max) return 0;                 // typos: whole word, or start of a longer word
    const fz = loose ? u.fzl : u.fz;
    for (const x of tp.words) {
      let f = fz.get(x);
      if (f === undefined) {
        f = 0;
        if (x.length >= 3 && Math.abs(x.length - w.length) <= max) { const d = dist(w, x, max); if (d <= max) f = d ? 4 - d : 4; }
        if (!f && x.length > w.length && w.length >= 5) { const d = Math.min(dist(w, x.slice(0, w.length), 1), dist(w, x.slice(0, w.length + 1), 1), dist(w, x.slice(0, w.length - 1), 1)); if (d <= 1) f = 2.5; }
        if (fz.size > 5000) fz.clear(); fz.set(x, f);
      }
      if (f > best) best = f;
      if (best >= 4) break;
    }
    return best;
  }
  // per word: [score in the whole text, matched in the name]
  function parts(q, text, name, loose) {
    const us = prep(q); if (!us.length) return null;
    const tp = tprep(name == null ? text : name + ' ' + text), np = name == null ? null : tprep(name);
    return us.map(u => { const h = hit(u, tp, loose); if (!h) return 0; if (np) { const hn = hit(u, np, loose); if (hn) return h + hn * 0.8 + (np.t.startsWith(' ' + u.w) ? 2 : 0); } return h; });
  }
  function score(q, text, name) { const p = parts(q, text, name); if (!p) return 1; return p.every(x => x > 0) ? p.reduce((a, b) => a + b, 0) / p.length + 0.001 : 0; }
  function rank(q, items, textOf, nameOf, loose) {
    const us = prep(q); if (!us.length) { const all = items.slice(); all.partial = false; return all; }
    const full = [], some = [];
    items.forEach((it, i) => {
      let tx, nm; try { tx = textOf ? textOf(it) : it; nm = nameOf ? nameOf(it) : null; } catch (e) { return; }
      const p = parts(q, tx, nm, loose); const got = p.filter(x => x > 0).length; if (!got) return;
      const s = p.reduce((a, b) => a + b, 0) / p.length;
      (got === p.length ? full : some).push([s, got, i, it]);
    });
    let out;
    if (full.length) { full.sort((a, b) => b[0] - a[0] || a[2] - b[2]); out = full.map(x => x[3]); out.partial = false; out.fuzzy = !!loose; }
    else if (!some.length && !loose) return rank(q, items, textOf, nameOf, true);
    else { some.sort((a, b) => b[1] - a[1] || b[0] - a[0] || a[2] - b[2]); const top = some.length ? some[0][1] : 0; out = some.filter(x => x[1] === top).map(x => x[3]); out.partial = out.length > 0; }
    return out;
  }
  const test = (q, text) => score(q, text) > 0;
  const words = q => prep(q).map(u => u.w);
  // a page can add its own one-way shorthands: SMARTFIND.more({pressor: 'norepinephrine|vasopressin'}) (spaces also separate)
  function more(obj) { for (const [k, v] of Object.entries(obj || {})) { const kk = norm(k).trim(); for (const x of String(v).split(String(v).includes('|') ? '|' : ' ')) add(kk, norm(x).trim()); PHRASE = Math.max(PHRASE, kk.split(' ').length); } QC.clear(); }
  window.SMARTFIND = {norm: s => norm(s).trim(), score, test, rank, words, prep, dist, more, ALIAS};
})();
