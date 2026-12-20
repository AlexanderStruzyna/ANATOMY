import {FX3} from './cases3.js?v=175';
// Case views: what each case changes on the model beyond the gland itself, what to isolate, and the labels that point
// at each finding. Merged into the case's state (st) when it loads. hl = other structures the disease reaches
// (outlined in red, labelled from hlLab); lesions = masses on any structure; lab on a mass = its label on the model.
const KID = ['Right kidney', 'Left kidney'], CHIASM = ['Optic chiasm', 'Right optic tract', 'Left optic tract'];
export const FX = {
  dka:{st:{hl:KID, hlLab:{'Right kidney':'Kidneys: glucose and ketones in the urine pull water, Na and K out (osmotic diuresis)'}}, find:{pancreas:'Islets: beta cells destroyed (no insulin)'}},
  edka:{st:{hl:KID, hlLab:{'Right kidney':'SGLT2 inhibitor: kidneys pour glucose into the urine, so blood glucose looks near normal'}}, find:{pancreas:'Too little insulin for the stress, glucagon unopposed'}},
  hhs:{st:{hl:[...KID, 'Cerebrum'], hlLab:{'Right kidney':'Weeks of osmotic diuresis: 8 to 12 L water lost', Cerebrum:'Brain cells shrink from very high osmolality (confusion, coma)'}}, find:{pancreas:'Some insulin left (enough to stop ketosis, not hyperglycaemia)'}},
  hypo:{st:{hl:['Cerebrum'], hlLab:{Cerebrum:'Brain runs out of glucose (neuroglycopenia): confusion, fits, coma'}}, view:{g:['pancreas', 'liver']}, find:{pancreas:'Injected insulin, not the pancreas, is driving the low glucose'}},
  su:{find:{pancreas:'Sulfonylurea forces beta cells to keep releasing insulin (lasts 24 to 72 h)'}},
  acrisis:{find:{adrenal:'Atrophic cortex (autoimmune Addison): no cortisol or aldosterone'}},
  adrhem:{st:{adrenal:{clot:{r:0.35, lab:'Bilateral adrenal haemorrhage'}}}, find:{adrenal:'Swollen with blood on both sides'}},
  waterhouse:{st:{adrenal:{clot:{r:0.4, lab:'Haemorrhagic infarction (meningococcal sepsis, DIC)'}}, hl:['Skin'], hlLab:{Skin:'Purpuric, non-blanching rash'}}, find:{adrenal:'Both adrenals destroyed by bleeding'}},
  pheocrisis:{st:{adrenal:{mass:{lab:'Pheochromocytoma 4.8 cm (catecholamine surge)'}}, hl:['Heart'], hlLab:{Heart:'Catecholamine storm: tachycardia, ischaemia, Takotsubo-like cardiomyopathy'}}},
  storm:{st:{hl:['Heart'], hlLab:{Heart:'High-output state, AF, heart failure'}}, find:{thyroid:'Diffusely enlarged and overactive'}},
  myx:{st:{hl:['Heart'], hlLab:{Heart:'Bradycardia, low output, pericardial effusion'}}, find:{thyroid:'Small, burnt-out gland (late Hashimoto)'}},
  neckhaem:{dir:[0.15, 0.05, 1], frame:'lesion', st:{lesions:[{part:'Trachea', f:[0.5, 0.75, 1.05], r:1.5, col:0x4a0508, lab:'Expanding haematoma in the thyroid bed'}], hl:['Trachea'], hlLab:{Trachea:'Airway compressed (and laryngeal oedema from venous congestion)'}}, view:{g:['thyroid', 'parathyroid']}, find:{parathyroid:'Thyroid removed; blood collecting under the strap muscles'}},
  posttx_ca:{view:{g:['thyroid', 'parathyroid']}, find:{parathyroid:'Parathyroids bruised, devascularised or removed: PTH falls'}},
  apoplexy:{st:{pituitary:{clot:{r:0.4, lab:'Haemorrhage into a macroadenoma'}}, hl:[...CHIASM, 'cn3R'], hlLab:{'Optic chiasm':'Optic chiasm pressed from below: bitemporal field loss', cn3R:'Swelling into the cavernous sinus: CN III palsy (ptosis, down-and-out eye)'}}, find:{pituitary:'Sudden swelling of the gland'}},
  siadh:{frame:'lesion', dir:[0, 0.1, 1], st:{lesions:[{part:'Right upper lobe', f:[0.82, 0.3, 0.5], r:1.6, col:0x8a8478, lab:'Small cell lung cancer making ADH (ectopic)'}]}, view:{g:['pituitary', 'hypothal', 'lung'], n:['Right upper lobe', 'Right middle lobe', 'Right lower lobe', 'Left upper lobe', 'Left lower lobe']}, find:{pituitary:'Pituitary ADH is actually suppressed: the tumour makes it'}},
  cdi:{find:{pituitary:'Stalk and posterior lobe injured at surgery: no ADH'}},
  csw:{frame:'lesion', st:{lesions:[{part:'Optic chiasm', f:[0.5, 0.2, 0.3], r:0.9, col:0x5a0a0c, lab:'Subarachnoid blood in the basal cisterns'}], hl:KID, hlLab:{'Right kidney':'Kidneys waste salt (natriuretic peptides): low Na with low volume'}}, view:{g:['hypothal', 'pituitary', 'kidney']}},
  sheehan:{view:{g:['pituitary', 'hypothal', 'uterus']}, find:{pituitary:'Infarcted after postpartum haemorrhage, now small (empty sella)'}},
  hypercal:{frame:'lesion', dir:[0, 0.1, 1], st:{lesions:[{part:'Left upper lobe', f:[0.2, 0.35, 0.5], r:1.8, col:0x8a8478, lab:'Squamous cell lung cancer making PTHrP'}], hl:KID, hlLab:{'Right kidney':'Calcium blocks ADH action (polyuria) and drops GFR'}}, view:{g:['parathyroid', 'thyroid', 'lung', 'kidney']}, find:{parathyroid:'Normal parathyroids, PTH suppressed'}},
  circi:{st:{hl:['Right upper lobe', 'Right middle lobe', 'Right lower lobe'], hlLab:{'Right lower lobe':'Source of sepsis (pneumonia)'}}, find:{adrenal:'Not enough cortisol effect for the stress (relative)'}},
  donor:{st:{hl:['Cerebrum'], hlLab:{Cerebrum:'Brain death: no blood flow'}}, find:{pituitary:'Posterior pituitary fails first: diabetes insipidus', hypothal:'Hypothalamus dead: temperature control lost'}},
  refeed:{st:{hl:['Heart'], hlLab:{Heart:'Low phosphate, K and Mg: arrhythmia and heart failure'}}, find:{pancreas:'Insulin surge drives phosphate, K and Mg into cells'}},
  periop:{find:{adrenal:'Cortex atrophied after years of prednisolone (ACTH suppressed)'}},
  cah:{find:{adrenal:'Hyperplastic, cerebriform adrenals (21-hydroxylase deficiency)'}},
  t2dm:{st:{hl:['Liver'], hlLab:{Liver:'Fatty liver: insulin resistance, high glucose output'}}, find:{pancreas:'Beta cells failing against insulin resistance'}},
  gdm:{find:{uterus:'Placenta makes hPL, progesterone and cortisol-like hormones: insulin resistance'}},
  insulinoma:{st:{pancreas:{mass:{lab:'Insulinoma 1 cm (90% benign, solitary)'}}}},
  graves:{st:{hl:['Eyeball'], hlLab:{Eyeball:'Graves orbitopathy: swollen muscles and fat push the eye forward'}}, find:{thyroid:'Diffuse, smooth, vascular goitre (TSH-receptor antibodies)'}},
  hashi:{find:{thyroid:'Firm, lumpy, pale (lymphocytes and fibrosis)'}},
  nodule:{st:{thyroid:{nodules:[{lab:'Solitary nodule 9 mm'}]}}},
  subacute:{find:{thyroid:'Tender, inflamed: follicles leak stored hormone'}},
  men2:{st:{thyroid:{nodules:[{lab:'Medullary carcinoma (C cells)'}]}, adrenal:{mass:{lab:'Pheochromocytoma'}}}},
  cushing:{st:{pituitary:{mass:{lab:'Corticotroph microadenoma 3.6 mm'}}}, find:{adrenal:'Both adrenals enlarged (ACTH-driven)'}},
  conn:{st:{adrenal:{mass:{lab:'Aldosterone-producing adenoma 1.4 cm'}}}},
  incid:{st:{adrenal:{mass:{lab:'Lipid-rich adenoma 2.3 cm'}}}},
  prolactinoma:{st:{pituitary:{mass:{lab:'Microprolactinoma 5 to 7 mm'}}}},
  acro:{st:{pituitary:{mass:{lab:'GH-secreting macroadenoma 1.6 cm'}}, hl:CHIASM, hlLab:{'Optic chiasm':'Close to the chiasm: check visual fields'}}},
  phpt:{dir:[0.1, 0.05, 1], st:{lesions:[{part:'Right kidney', f:[0.6, 0.5, 0.5], r:0.35, col:0xf4f0d8, lab:'Kidney stone (hypercalciuria)'}]}, view:{g:['parathyroid', 'thyroid', 'kidney']}, find:{parathyroid:'Right inferior parathyroid adenoma'}},
  osteop:{st:{hl:['Twelfth thoracic vertebra', 'First lumbar vertebra'], hlLab:{'First lumbar vertebra':'Vertebral compression fractures (often silent)'}}, view:{g:['ovary'], n:['Twelfth thoracic vertebra', 'First lumbar vertebra', 'Eleventh thoracic vertebra', 'Second lumbar vertebra']}, find:{ovary:'Postmenopausal ovaries: no oestrogen, faster bone loss'}},
  pcos:{st:{ovary:{follicles:12}}, find:{ovary:'Enlarged with many small follicles round the edge (string of pearls)'}},
  hypog:{find:{testis:'Small testes'}},
  meno:{find:{ovary:'Small ovaries, no follicles left'}},
};
Object.assign(FX, FX3);
// deep merge (objects merge, arrays of objects merge item by item, everything else replaces)
export function mergeFX(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => b[i] && typeof x === 'object' && typeof b[i] === 'object' ? mergeFX(x, b[i]) : x).concat(b.slice(a.length));
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(b)) { const o = {...a}; for (const [k, v] of Object.entries(b)) o[k] = k in a ? mergeFX(a[k], v) : v; return o; }
  return b ?? a;
}
