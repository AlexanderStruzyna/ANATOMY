// UI for the endocrine simulator: views, layers, tap-anything info boxes (movable, resizable), hormone streams,
// feedback-loop diagrams, cases, the Treat game, review questions and the bedside monitor (EKG shaped by K and Ca).
import {names} from '../names.js?v=2';
import * as C from './core.js?v=1036';
window.__simC = C;   // shared bodyctl.js (travel bar, skin double-tap, vitals size) reads the camera through this
import {GLANDS, GROUPS, HORMONES, MICRO, EXTRA_SRC} from './data.js?v=1036';
import {AXES, axisByKey} from './axes.js?v=1036';
import {CASES, CASE_GROUPS, caseById} from './cases.js?v=1191';
import {TX, TX_CATS} from './tx.js?v=1191';
import {QB} from './qbank.js?v=1191';
import {IMG, GIMG} from './images.js?v=978';
import {FX, mergeFX} from './casefx.js?v=1191';
import {mountScene} from './cellanim.js?v=978';
import {SCENES, SCENE_GROUPS, GLAND_SCENES, HORMONE_SCENES, sceneForCase, txCell} from './cellscenes.js?v=1036';
import {CIMG} from './cellimgs.js?v=978';
const {S} = C;
for (const c of CASES) { const f = FX[c.id] || {}; c.st = mergeFX(c.st || {}, f.st || {}); c.fx = {view:c.view, frame:c.frame, dir:c.dir, ...f}; }
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
const stage = $('#stage');
const Q = new URLSearchParams(location.search);
const UI = {vit:null, caseId:null};
window.__endo = {S, C, UI, loadCase: id => loadCase(id), openGland: g => openGland(g), get G() { return G; }, give: k => give(k), startTreat: (id, l) => { if (l) for (const b of $$('#tlvl .btn')) b.setAttribute('aria-pressed', b.dataset.l === l); startTreat(id); }};

// ---------------- errors ----------------
const err = m => { const e = $('#err'); e.style.display = 'block'; e.textContent = 'Problem: ' + m; };
addEventListener('error', e => err(e.message)); addEventListener('unhandledrejection', e => err(e.reason?.message || e.reason));

// ---------------- tabs, drawer, full view ----------------
for (const t of $$('.tab')) t.onclick = () => showTab(t.dataset.p);
function showTab(p) { for (const t of $$('.tab')) t.setAttribute('aria-selected', t.dataset.p === p); for (const x of $$('.pane')) x.classList.toggle('on', x.id === 'p-' + p); if (p === 'axes' && !AX && !Q.get('axis')) selAxis(AXES[0].k); }
$('#bbig').onclick = () => { const on = document.body.classList.toggle('full'); $('#bbig').setAttribute('aria-pressed', on); if (!on) document.body.classList.remove('drawer'); };
$('#bmenu').onclick = () => document.body.classList.add('drawer');
$('.dx').onclick = () => document.body.classList.remove('drawer');
$('#look .x').onclick = () => $('#look').classList.remove('on');
function look(html) { const l = $('#look'); l.querySelector('.lt').innerHTML = html; l.classList.add('on'); }

// ---------------- popups (drag, resize, minimise) ----------------
function popup(id, title) {
  const p = $('#' + id); if (title) p.querySelector('.et').textContent = title;
  if (id === 'popC' && !p.dataset.moved && !p.classList.contains('on') && innerWidth > 640) {
    const r = stage.getBoundingClientRect(), w = Math.min(760, Math.max(420, r.width * 0.78));
    p.style.width = w + 'px'; p.style.left = Math.max(8, r.left + 10) + 'px'; p.style.right = 'auto'; p.style.top = Math.max(8, r.top + 8) + 'px'; p.style.maxHeight = (innerHeight - Math.max(8, r.top + 8) - 10) + 'px';
  } else if (!p.dataset.moved && !p.classList.contains('on') && innerWidth > 640) {
    const r = stage.getBoundingClientRect(), w = Math.max(270, Math.min(360, r.width * 0.45));
    p.style.width = w + 'px'; p.style.left = (id === 'popT' ? r.left + 10 : Math.max(8, r.right - w - 10)) + 'px'; p.style.right = 'auto'; p.style.top = Math.max(8, r.top + 10) + 'px';
    p.style.maxHeight = Math.max(260, Math.min(r.height - 20, innerHeight - r.top - 20)) + 'px';
  }
  p.classList.add('on'); p.classList.remove('min'); const eb = p.querySelector('.eb'); eb.scrollTop = 0; return eb;
}
for (const p of $$('.pop')) {
  p.querySelector('.ex').onclick = () => { p.classList.remove('on'); if (p.id === 'popI') C.highlight([]); if (p.id === 'popC') { p.querySelector('.eb').innerHTML = ''; UI.cell = null; } };
  p.querySelector('.emin').onclick = () => p.classList.toggle('min');
  const eh = p.querySelector('.eh'); let d = null;
  eh.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = p.getBoundingClientRect(); d = [e.clientX - r.left, e.clientY - r.top]; eh.setPointerCapture(e.pointerId); });
  eh.addEventListener('pointermove', e => { if (!d) return; p.dataset.moved = 1; p.style.left = clamp(e.clientX - d[0], 0, innerWidth - 60) + 'px'; p.style.top = clamp(e.clientY - d[1], 0, innerHeight - 40) + 'px'; p.style.right = 'auto'; p.style.bottom = 'auto'; });
  eh.addEventListener('pointerup', () => { d = null; });
  const rz = p.querySelector('.rsz'); let r0 = null;
  rz.addEventListener('pointerdown', e => { const r = p.getBoundingClientRect(); r0 = [e.clientX, e.clientY, r.width, r.height]; rz.setPointerCapture(e.pointerId); e.stopPropagation(); });
  rz.addEventListener('pointermove', e => { if (!r0) return; p.dataset.moved = 1; p.style.width = Math.max(240, r0[2] + e.clientX - r0[0]) + 'px'; p.style.maxHeight = 'none'; p.style.height = Math.max(160, r0[3] + e.clientY - r0[1]) + 'px'; });
  rz.addEventListener('pointerup', () => { r0 = null; });
}

// ---------------- start ----------------
C.init(stage);
C.on('loaded', () => {
  $('#load').style.display = 'none';
  buildViews(); buildExplore(); buildHormones(); buildAxes(); buildCases(); buildTreat(); buildCells(); buildQuiz(); buildAbout();
  if (Q.get('cell')) openCell(Q.get('cell'), {drug:Q.get('drug') || undefined});
  setView('body', true);
  if (Q.get('sex')) setSex(Q.get('sex'));
  if (Q.get('g')) openGland(Q.get('g'));
  if (Q.get('h')) openHormone(Q.get('h'));
  if (Q.get('axis')) { showTab('axes'); selAxis(Q.get('axis'), Q.get('pat') || 'normal'); }
  if (Q.get('case')) { showTab('cases'); loadCase(Q.get('case')); }
  if (Q.get('tab')) showTab(Q.get('tab'));
});
C.load(p => { $('#lbar').style.width = Math.round(p * 100) + '%'; }).catch(e => err('could not load the model (' + e.message + ')'));

// ---------------- views ----------------
const VIEWS = [
  ['body', 'Whole body'], ['head', 'Hypothalamus + pituitary'], ['neck', 'Thyroid'], ['neckb', 'Parathyroids (back)'], ['chest', 'Thymus'],
  ['adr', 'Adrenals (back)'], ['pan', 'Pancreas'], ['pineal', 'Pineal (back)'], ['para', 'Paraganglia'], ['pelvis', 'Gonads'],
];
// what stays on screen when a gland is shown on its own: the gland, its neighbours and the landmarks around it
const SELLA = ['icaR', 'icaL', 'optR', 'optL', 'cn3R', 'cn3L', 'cn6R', 'cn6L', 'Optic chiasm', 'Right optic tract', 'Left optic tract', 'Sphenoid bone', 'Third ventricle', 'Right thalamus', 'Left thalamus', 'Midbrain', 'Pons', 'Corpus callosum', 'Mammillary bodies'];
const NECK = ['Trachea', 'Thyroid cartilage', 'Esophagus', 'Hyoid bone', 'Right common carotid artery', 'Left common carotid artery', 'Right internal jugular vein', 'Left internal jugular vein', 'rlnR', 'rlnL', 'staR', 'itaR', 'mtvR', 'staL', 'itaL', 'mtvL', 'Fifth cervical vertebra', 'Sixth cervical vertebra', 'Seventh cervical vertebra'];
const RETRO = ['msaR', 'msaL', 'isaR', 'isaL', 'ipaR', 'ipaL', 'Inferior vena cava', 'Descending aorta', 'Right renal artery', 'Left renal artery', 'Right renal vein', 'Left renal vein', 'advR', 'advL', 'Celiac trunk', 'Eleventh thoracic vertebra', 'Twelfth thoracic vertebra', 'First lumbar vertebra'];
const CTX = {
  hypothal:{g:['hypothal', 'pituitary', 'pineal'], n:SELLA}, pituitary:{g:['hypothal', 'pituitary', 'pineal'], n:SELLA}, pineal:{g:['hypothal', 'pituitary', 'pineal'], n:SELLA},
  thyroid:{g:['thyroid', 'parathyroid'], n:NECK}, parathyroid:{g:['thyroid', 'parathyroid'], n:NECK},
  thymus:{g:['thymus', 'heart'], n:['Manubrium', 'Body of sternum', 'Aortic arch', 'Ascending aorta', 'Superior vena cava', 'Right brachiocephalic vein', 'Left brachiocephalic vein', 'Brachiocephalic trunk', 'Trachea']},
  adrenal:{g:['adrenal', 'kidney'], n:RETRO}, kidney:{g:['adrenal', 'kidney'], n:[...RETRO, 'Right ureter', 'Left ureter']},
  pancreas:{g:['pancreas', 'duodenum'], n:['splA', 'cha', 'pha', 'gda', 'chd', 'cystic', 'cbd', 'Spleen', 'Splenic vein', 'Superior mesenteric vein', 'Superior mesenteric artery', 'Celiac trunk', 'Inferior vena cava', 'Descending aorta', 'Gallbladder', 'First lumbar vertebra', 'Second lumbar vertebra', 'Right kidney', 'Left kidney']},
  testis:{g:['testis'], c:['male']}, ovary:{g:['ovary', 'uterus'], n:['Urinary bladder']}, uterus:{g:['ovary', 'uterus'], n:['Urinary bladder']},
  heart:{g:['heart', 'thymus'], n:['Ascending aorta', 'Aortic arch', 'Superior vena cava', 'Descending aorta']}, lung:{g:['lung', 'heart'], n:['Trachea', 'Bronchi']},
  liver:{g:['liver', 'pancreas', 'duodenum', 'stomach'], n:['Gallbladder', 'Inferior vena cava']}, stomach:{g:['stomach', 'duodenum', 'pancreas'], n:['Spleen', 'Esophagus']}, duodenum:{g:['stomach', 'duodenum', 'pancreas']},
  breast:{g:['breast'], n:['Body of sternum', 'Manubrium']},
  paraganglia:{g:['paraganglia', 'adrenal', 'kidney'], n:['Descending aorta', 'Inferior vena cava', 'Right common carotid artery', 'Left common carotid artery', 'Right internal jugular vein', 'Left internal jugular vein', 'Trachea', 'Thyroid cartilage', 'Fourth lumbar vertebra', 'Third lumbar vertebra']},
  bone:{g:['parathyroid', 'kidney'], n:['Right femur', 'Left femur', 'Right hip bone', 'Left hip bone', 'Sacrum', 'Right humerus', 'Left humerus', 'Right tibia', 'Left tibia', 'First lumbar vertebra', 'Second lumbar vertebra', 'Third lumbar vertebra', 'Fourth lumbar vertebra', 'Fifth lumbar vertebra']},
  gut:{g:['stomach', 'duodenum', 'pancreas', 'liver'], n:['Jejunum', 'Ileum', 'Colon', 'Rectum', 'Superior mesenteric artery', 'Superior mesenteric vein']},
};
function isoSpec(glands, extra = {}) {
  const o = {g:new Set(), n:new Set(extra.n || []), c:new Set(extra.c || [])};
  for (const g of glands) { o.g.add(g); const x = CTX[g]; if (!x) continue; for (const k of x.g || []) o.g.add(k); for (const k of x.n || []) o.n.add(k); for (const k of x.c || []) o.c.add(k); }
  for (const k of extra.g || []) o.g.add(k);
  return {g:[...o.g], n:[...o.n], c:[...o.c]};
}
// what the cut face shows, gland by gland (patterns are magnified so microscopic structure is visible)
const CUT_LEG = {
  adrenal:'Cut adrenal, outside in: thin capsule; zona glomerulosa (aldosterone) just under it; broad yellow zona fasciculata in radial cords (cortisol; yellow from lipid); thin brown zona reticularis (androgens); gray-red medulla in the middle (epinephrine and norepinephrine from chromaffin cells). Salt, sugar, sex: the deeper you go, the sweeter it gets.',
  thyroid:'Cut thyroid: follicles everywhere, each a ring of cells round amber colloid (stored thyroglobulin carrying T4 and T3). Parafollicular C cells (calcitonin) sit between follicles. Thin pale capsule. Active glands have small follicles with tall cells; resting glands have big colloid-filled follicles.',
  pituitary:'Cut pituitary: the front two-thirds is the anterior lobe (pink-red glandular cells making GH, prolactin, ACTH, TSH, FSH and LH); the back third is the pale posterior lobe (axon endings from the hypothalamus storing ADH and oxytocin); small colloid cysts of the pars intermedia between them.',
  pancreas:'Cut pancreas: lobules of acinar tissue (digestive enzymes, about 98%) separated by thin septa, with scattered pale islets of Langerhans (1 to 2%): beta cells (insulin) in the center, alpha (glucagon) and delta (somatostatin) round them.',
  kidney:'Cut kidney: outer cortex (glomeruli; renin from juxtaglomerular cells, erythropoietin from interstitial cells, calcitriol from proximal tubules), striped medullary pyramids (loops of Henle and collecting ducts, where ADH acts), and sinus fat round the pelvis in the middle.',
  testis:'Cut testis: white tunica albuginea, about 250 lobules divided by septa, packed with coiled seminiferous tubules (Sertoli cells: sperm support, inhibin, AMH). Leydig cells between the tubules make testosterone under LH.',
  ovary:'Cut ovary: cortex holding follicles (granulosa cells make estradiol, inhibin and AMH) and a yellow corpus luteum (progesterone after ovulation); vascular medulla in the middle.',
  thymus:'Cut thymus: lobules each with a dark cortex (densely packed young T cells) and a pale medulla (Hassall corpuscles); yellow fat replaces it with age.',
  parathyroid:'Cut parathyroid: sheets of chief cells (PTH) with oxyphil cells and fat that increases with age. An adenoma loses the fat.',
  hypothal:'Cut hypothalamus: gray matter nuclei lining the third ventricle (switch on Hypothalamic nuclei to see them).',
  pineal:'Cut pineal: pinealocytes (melatonin) with white calcified brain sand (corpora arenacea), which is why the pineal often shows on CT and X-ray.',
  liver:'Cut liver: hexagonal lobules round pale central veins.', heart:'Cut heart: thick myocardium round the chambers; atrial cells store ANP granules.',
};
const CUT_AX = [['cor', 'front to back'], ['sag', 'side to side'], ['ax', 'across']];
function cutGland(g, ax) {
  if (g && !CUT_LEG[g]) return;   // no gland: close the cut
  C.setCut(g, ax, GLANDS[g]?.view); UI.cutG = ax ? g : null;
  const b = $('#bcut'); if (b) { b.setAttribute('aria-pressed', !!ax); b.textContent = ax ? '✂ Cut: ' + CUT_AX.find(a => a[0] === ax)[1] : '✂ Cut open'; }
  const gb = $('#gcut'); if (gb) gb.textContent = ax ? '✂ Cut: ' + CUT_AX.find(a => a[0] === ax)[1] : '✂ Cut open';
  if (ax) look('<b>✂ ' + esc(CUT_LEG[g]) + '</b><br><span class="small">Tap again for another plane. Microscopic patterns are magnified.</span>'); else $('#look').classList.remove('on');
}
function nextCut(g) {
  if (!g || !CUT_LEG[g]) return look('Pick a gland first (tap it or choose a view), then cut it open.');
  const cur = S.cut && S.cut.g === g ? S.cut.axis : null, i = CUT_AX.findIndex(a => a[0] === cur);
  if (S.isoOn !== false && !UI.caseId && UI.gland !== g) openGlandIso(g);
  cutGland(g, i < CUT_AX.length - 1 ? CUT_AX[i + 1][0] : null);
  if (S.cut) bestView(g);
}
const CYAN = 0x40e8ff, ORANGE = 0xffa53a, RED = 0xff3b4e;
// isolate a set of glands (with context) and outline some parts; obeys the Isolate switch
function isolate(glands, outlineParts = [], extra = {}) {
  if (S.isoOn === false || !glands) { C.setIso(null, outlineParts); return; }
  C.setIso(isoSpec(glands, extra), outlineParts);
}
function glandParts(g) {
  const l = (S.glands[g] || []).filter(p => p.mesh && (!p.sex || p.sex === S.sex));
  return l.length || !GLANDS[g]?.focus ? l : S.parts.filter(p => p.mesh && GLANDS[g].focus.includes(p.n));
}
// atlas-style slice views: the model is sliced through a plane and the cut face labelled with callouts
const SLICEV = {
  sella:{n:'Sella (midline slice)', g:['hypothal', 'pituitary', 'pineal'], x:['Cerebrum', 'Cerebellum', 'Medulla oblongata', 'Frontal bone', 'Occipital bone', 'Ethmoid', 'Vomer', 'Atlas'], ax:'sag', pos:0.05, keep:-1, dir:[1, 0.06, 0.03], box:[[-1, 151.6, 8.2], [1, 156.4, 13.4]], pad:0.95,
    calls:[['Anterior pituitary: GH, PRL, ACTH, TSH, FSH, LH', [0.05, 153.62, 11.66]], ['Posterior pituitary: ADH, oxytocin', [0.05, 153.66, 11.16]], ['Pituitary stalk', 'Pituitary stalk (infundibulum)'], ['Hypothalamus', [0.05, 155.1, 11.05]], ['Optic chiasm', 'Optic chiasm'], ['Mammillary body', 'Mammillary bodies'], ['Third ventricle', 'Third ventricle'], ['Sphenoid sinus (route for surgery)', [0.05, 152.1, 12.5]], ['Sella turcica (bony seat)', [0.05, 152.85, 11.4]], ['Midbrain', 'Midbrain'], ['Pons', 'Pons']],
    info:'Midline (sagittal) slice through the sella turcica, the classic MRI view. The pituitary sits in the bony sella above the air-filled sphenoid sinus, which is how surgeons reach it (transsphenoidal surgery). The stalk climbs to the hypothalamus; the optic chiasm lies just above and in front, so a tumor growing up presses on it (bitemporal field loss). The posterior lobe is normally bright on T1 MRI (the "bright spot"), lost in diabetes insipidus.'},
  pitcor:{n:'Pituitary (coronal slice)', g:['hypothal', 'pituitary'], x:['Cerebrum', 'Right temporal bone', 'Left temporal bone', 'Right lateral ventricle', 'Left lateral ventricle', 'Right superior hypophyseal artery (to the median eminence)', 'Left superior hypophyseal artery (to the median eminence)'], ax:'cor', pos:11.45, keep:-1, dir:[0, 0.06, 1], box:[[-3.2, 151.4, 10], [3.2, 156.2, 12]], pad:0.95,
    calls:[['Pituitary gland', 'g:pituitary'], ['Pituitary stalk', 'Pituitary stalk (infundibulum)'], ['Optic chiasm', 'Optic chiasm'], ['Hypothalamus', 'Hypothalamus'], ['Right internal carotid (cavernous sinus)', 'Right internal carotid artery (cavernous and supraclinoid)'], ['Left internal carotid', 'Left internal carotid artery (cavernous and supraclinoid)'], ['CN III (sinus wall)', 'Right oculomotor nerve (lateral wall of the cavernous sinus)'], ['CN VI (inside the sinus)', 'Left abducens nerve (inside the cavernous sinus, beside the carotid)'], ['Cavernous sinus', [-1.45, 153.2, 11.45]], ['Sphenoid sinus', [0, 152.1, 11.45]], ['Temporal lobe', {p:'Cerebrum', lim:[0, -6, -3]}]],
    info:'Coronal slice through the pituitary, as on a pituitary MRI. On each side lies the cavernous sinus holding the internal carotid artery and CN VI, with CN III, IV, V1 and V2 in its wall. A macroadenoma that invades the sinus (Knosp grade 3 to 4) wraps the carotid and cannot be fully removed; apoplexy can suddenly palsy CN III and VI. The chiasm sits above, separated by the suprasellar cistern.'},
  neckax:{n:'Neck (cross-section)', g:['thyroid', 'parathyroid', 'paraganglia'], x:['Right sternocleidomastoid', 'Left sternocleidomastoid', 'Right sternothyroid', 'Left sternothyroid', 'Right sternohyoid', 'Left sternohyoid', 'First thoracic vertebra', 'Intervertebral disk of seventh cervical vertebra'], ax:'ax', pos:138.4, keep:-1, dir:[0, 1, 0.22], box:[[-4.6, 137.6, 6.5], [4.6, 138.5, 13]], pad:0.95,
    calls:[['Right thyroid lobe', 'Right thyroid lobe'], ['Left thyroid lobe', 'Left thyroid lobe'], ['Isthmus (over rings 2 to 4)', 'Thyroid isthmus'], ['Trachea', 'Trachea'], ['Esophagus', 'Esophagus'], ['Right common carotid', 'Right common carotid artery'], ['Right internal jugular', 'Right internal jugular vein'], ['Left recurrent laryngeal nerve', 'Left recurrent laryngeal nerve (and vagus)'], ['Inferior thyroid artery', 'Inferior thyroid artery'], ['Parathyroids (behind the lobes)', 'g:parathyroid'], ['Left internal jugular', 'Left internal jugular vein'], ['Left common carotid', 'Left common carotid artery']],
    info:'Cross-section of the neck at the thyroid isthmus, as on a neck CT or ultrasound. The lobes wrap round the trachea; the recurrent laryngeal nerves run in the groove between trachea and esophagus (at risk in thyroidectomy: hoarseness, or stridor if both are cut). The carotid sheath (carotid, jugular, vagus) lies just outside each lobe. Parathyroids sit behind the lobes, inside the fascia.'},
  adrcor:{n:'Adrenals and kidneys (slice)', g:['adrenal', 'kidney'], x:['Spleen', 'Liver', 'Right twelfth rib', 'Left twelfth rib', 'Right eleventh rib', 'Left eleventh rib', 'Second lumbar vertebra', 'Tenth thoracic vertebra'], ax:'cor', pos:7.1, keep:-1, dir:[0, 0.05, 1], box:[[-10, 99.5, 4], [9, 115, 9]], pad:0.9,
    calls:[['Right adrenal: cortex round the medulla', 'Right adrenal gland'], ['Left adrenal', 'Left adrenal gland'], ['Right kidney: cortex, pyramids, sinus', 'Right kidney'], ['Left kidney (renin, EPO, calcitriol)', 'Left kidney'], ['Aorta', 'Descending aorta'], ['Liver (bare area)', 'Liver'], ['Spleen', 'Spleen'], ['T12 vertebra', 'Twelfth thoracic vertebra'], ['12th rib', 'Left twelfth rib'], ['Right adrenal vein (to the IVC)', 'Right adrenal vein (to the IVC)']],
    info:'Coronal slice through the back of the abdomen. Each adrenal caps the upper pole of its kidney inside the renal (Gerota) fascia: the right is pyramid-shaped and tucked behind the IVC, the left is crescent-shaped beside the aorta. On the cut face the yellow cortex wraps the gray-red medulla. The kidney shows its cortex, striped pyramids and the fat of the sinus.'},
  panax:{n:'Pancreas (cross-section)', g:['pancreas', 'duodenum', 'kidney'], x:['Liver', 'Gallbladder', 'Right renal artery', 'Left renal artery', 'Left renal vein', 'Superior mesenteric artery', 'Superior mesenteric vein', 'Inferior vena cava', 'Descending aorta', 'First lumbar vertebra'], ax:'ax', pos:106.2, keep:-1, dir:[0, 1, 0.55], box:[[-11, 102, 4], [9, 106.5, 18]], pad:0.9,
    calls:[['Pancreatic head', {p:'Pancreas', lim:[0, -6, -1.8]}], ['Pancreatic body and tail', {p:'Pancreas', lim:[0, 0.5, 7]}], ['Pancreatic duct (Wirsung)', 'Pancreatic duct'], ['Common bile duct', 'Common bile duct (through the pancreatic head to the ampulla of Vater)'], ['Superior mesenteric artery', 'Superior mesenteric artery'], ['Superior mesenteric vein', 'Superior mesenteric vein'], ['Aorta', 'Descending aorta'], ['IVC', 'Inferior vena cava'], ['Left renal vein (under the SMA)', 'Left renal vein'], ['Duodenum', 'Duodenum'], ['Gallbladder', 'Gallbladder'], ['Liver', 'Liver'], ['Right kidney', 'Right kidney'], ['L1 vertebra', 'First lumbar vertebra']],
    info:'Cross-section at the level of the pancreas, as on an abdominal CT. The head sits in the C of the duodenum with the bile duct running through it; the neck lies in front of the superior mesenteric vessels; the body and tail run left towards the spleen. The left renal vein passes between the SMA and the aorta (nutcracker). A head tumor blocks the bile duct (painless jaundice); encasement of the SMA makes it unresectable.'},
};
const VIEWG = {head:'pituitary', neck:'thyroid', neckb:'parathyroid', chest:'thymus', adr:'adrenal', pan:'pancreas', pineal:'pineal', para:'paraganglia', pelvis:null};
function clearSlice() { if (S.slice) C.setSlice(null); UI.calls = null; for (const b of $$('#slices .btn')) b.setAttribute('aria-pressed', false); }
function setSliceView(k, at) {
  const d0 = SLICEV[k]; if (!d0) return; const d = at == null ? d0 : {...d0, pos:at};   // at: the same slice moved onto a lesion
  if (S.cut) cutGland(null);
  for (const b of $$('#views .btn')) b.setAttribute('aria-pressed', false);
  for (const b of $$('#slices .btn')) b.setAttribute('aria-pressed', b.dataset.v === k);
  UI.view = 's:' + k; UI.finds = null; UI.gland = null;
  C.setIso(isoSpec(d.g, {n:d.x}), []);
  C.setSlice(d.ax, d.pos, d.keep);
  UI.calls = d.calls.map(([t, r]) => { const p = Array.isArray(r) ? new C.THREE.Vector3(...r) : C.sliceAnchor(typeof r === 'string' ? r : r.p, d.ax, d.pos, r.lim); return p && {t, p}; }).filter(Boolean);
  C.frameBox(d.box[0], d.box[1], d.dir, d.pad);
  look('<b>' + esc(d.n) + '</b>: ' + esc(d.info) + '<br><span class="small">Drag to turn it; tap a structure for its card. Pick a view or ↺ Normal to close the slice.</span>');
}
function setView(v, instant) {
  if (S.cut) cutGland(null);
  clearSlice();
  for (const b of $$('#views .btn')) b.setAttribute('aria-pressed', b.dataset.v === v);
  UI.view = v; UI.finds = null;
  if (v === 'body') { C.setIso(null); return C.frameBox([-28, 40, -10], [28, 172, 25], [0.15, 0.08, 1], 0.95); }
  const map = {head:['hypothal', [0.55, 0.12, 1], 2.2], neck:['thyroid', [0.12, 0.05, 1], 1.8], neckb:['parathyroid', [0.2, 0.05, -1], 2.2], chest:['thymus', [0, 0.05, 1], 1.6], adr:['adrenal', [0, 0.15, -1], 1.5], pan:['pancreas', [0, 0.35, 1], 1.4], pineal:['pineal', [0.25, 0.35, -1], 4.5], para:['paraganglia', [0.25, 0.1, 1], 6.5], pelvis:[S.sex === 'm' ? 'testis' : 'ovary', [0, 0.25, 1], 2.4]};
  const [g, dir, pad] = map[v]; let parts = glandParts(g);
  if (v === 'head') parts = [...parts, ...glandParts('pituitary')];
  if (v === 'pelvis' && S.sex === 'f') parts = [...parts, ...glandParts('uterus')];
  if (v === 'para') { parts = parts.filter(p => p.n.includes('Zuckerkandl')); UI.calls = [['Organ of Zuckerkandl (paraganglion)', [1.3, 97.6, 12.9]], ['Aorta', [0.9, 99.5, 12.4]], ['Inferior vena cava', [-1.5, 99.5, 12.4]], ['Left kidney', [5.2, 103, 8.5]]].map(([t, q]) => ({t, p:new C.THREE.Vector3(...q)})); }
  isolate([g], parts.filter(p => !p.line).map(p => ({mesh:p.mesh, col:CYAN})));
  C.frameParts(parts, dir, pad);
}
let skinMode = 2;
function buildViews() {
  const vb = $('#views');
  for (const [k, n] of VIEWS) { const b = document.createElement('button'); b.className = 'btn'; b.dataset.v = k; b.textContent = n; b.onclick = () => setView(k); vb.appendChild(b); }
  const sb = $('#slices');
  if (sb) for (const [k, d] of Object.entries(SLICEV)) { const b = document.createElement('button'); b.className = 'btn'; b.dataset.v = k; b.textContent = d.n; b.onclick = () => setSliceView(k); sb.appendChild(b); }
  const tb = $('#tools');
  tb.innerHTML = `<span class="lab">Show</span><button class="btn" id="bskin">Skin: off</button><button class="btn" id="bsex">♂ Male</button><button class="btn" id="blab" aria-pressed="true">Labels</button><button class="btn" id="biso" aria-pressed="true" title="Views, taps and cases show the structure on its own with its neighbors">🔍 Isolate</button><button class="btn" id="bctx" title="When isolated: hide everything else, or keep it as faint glass">Surroundings: hidden</button><button class="btn" id="bnuc" aria-pressed="false">Hypothalamic nuclei</button><button class="btn" id="bcut" aria-pressed="false" title="Slice the gland in view open to see its inside">✂ Cut open</button><button class="btn" id="bclr">Clear streams</button><button class="btn" id="bnorm">↺ Normal</button>`;
  $('#bskin').onclick = () => { skinMode = (skinMode + 2) % 3; C.setSee(skinMode); $('#bskin').textContent = 'Skin: ' + ['on', 'see-through', 'off'][skinMode]; };
  $('#bsex').onclick = () => setSex(S.sex === 'm' ? 'f' : 'm');
  $('#blab').onclick = () => { S.labelsOn = !S.labelsOn; $('#blab').setAttribute('aria-pressed', S.labelsOn); };
  $('#biso').onclick = () => { S.isoOn = S.isoOn === false; $('#biso').setAttribute('aria-pressed', S.isoOn); if (UI.view?.startsWith('s:')) { if (S.isoOn) setSliceView(UI.view.slice(2)); else { C.setIso(null); C.refreshSlice(); } return; } reIso(); };
  $('#bctx').onclick = () => { S.isoMode = S.isoMode === 'ghost' ? 'hide' : 'ghost'; $('#bctx').textContent = 'Surroundings: ' + (S.isoMode === 'ghost' ? 'faint' : 'hidden'); if (S.iso) { S.iso.mode = S.isoMode; C.applyLayers(); C.refreshSlice(); } };
  $('#bnuc').onclick = () => { const v = !S.nucleiOn; C.showNuclei(v); $('#bnuc').setAttribute('aria-pressed', v); if (v) { setView('head'); look('<b>Hypothalamic nuclei</b>: tap a colored bead. The hypothalamus is see-through while they are shown.'); } };
  $('#bcut').onclick = () => nextCut(UI.gland || UI.cutG || (UI.view && (VIEWG[UI.view] || (UI.view === 'pelvis' ? (S.sex === 'm' ? 'testis' : 'ovary') : null))) || (UI.caseId && caseGlands(caseById(UI.caseId)).find(g => CUT_LEG[g])));
  $('#bclr').onclick = () => { C.clearFlows(); C.highlight([]); };
  $('#bnorm').onclick = resetAll;
}
// redo whatever is isolated now (after the Isolate switch or a sex change)
function reIso() {
  if (UI.caseId && UI.caseView) return caseView(caseById(UI.caseId), true);
  if (UI.gland) return openGlandIso(UI.gland, UI.glandPart);
  if (UI.view?.startsWith('s:')) return setSliceView(UI.view.slice(2));
  if (UI.view && UI.view !== 'body') return setView(UI.view);
  C.setIso(null);
}
function setSex(s) { C.setSex(s); $('#bsex').textContent = s === 'm' ? '♂ Male' : '♀ Female'; buildExploreList(); }
function resetAll() { if (S.cut) cutGland(null); clearSlice(); C.clearFlows(); C.highlight([]); C.setState({}); C.setIso(null); UI.finds = null; UI.caseView = false; UI.gland = null; UI.caseId = null; UI.vit = null; document.body.classList.remove('case'); $('#key').innerHTML = ''; for (const b of $$('#cases-list .btn')) b.setAttribute('aria-pressed', false); }

// ---------------- labels ----------------
const LBL = [['hypothal', 'Hypothalamus'], ['pituitary', 'Pituitary'], ['pineal', 'Pineal'], ['thyroid', 'Thyroid'], ['parathyroid', 'Parathyroids'], ['thymus', 'Thymus'], ['adrenal', 'Adrenals'], ['pancreas', 'Pancreas'], ['testis', 'Testes'], ['ovary', 'Ovaries']];
const labEls = {}, findEls = [], NM = names($('#labels')), BODY = [-28, 0, -4, 28, 172, 22], _w = new C.THREE.Vector3();
C.on('frame', () => {                                    // names left and right of the body, each with a line to its gland (../names.js)
  const host = $('#labels'), finds = UI.finds || [], add = (el, pt, pri) => { if (pt) NM.add(el, pt[0], pt[1], {pri}); };
  NM.begin();
  LBL.forEach(([g, n], i) => {
    let el = labEls[g]; if (!el) { el = labEls[g] = document.createElement('div'); el.className = 'lbl'; el.textContent = n; el.style.display = 'none'; host.appendChild(el); }
    if (!S.labelsOn || finds.length || UI.calls) return; const parts = glandParts(g).filter(p => p.mesh.visible && p.c !== 'nucleus' && !p.line); if (!parts.length) return;
    const p = parts[0]; if (!p.ctr) { p.mesh.updateMatrixWorld(); p.ctr = new C.THREE.Box3().setFromObject(p.mesh, true).getCenter(new C.THREE.Vector3()); }
    add(el, C.project(p.ctr), 1 + i * 0.01);
  });
  // findings of the loaded case, pointing at the lesion or the structure it affects
  findEls.forEach((el, i) => { if (i >= finds.length) el.style.display = 'none'; });
  finds.forEach((f, i) => {
    let el = findEls[i]; if (!el) { el = findEls[i] = document.createElement('div'); el.className = 'lbl find'; host.appendChild(el); }
    const kd = f.kind || ''; if (el.dataset.k !== kd) { el.classList.remove(...(el.dataset.k || '').split(' ').filter(Boolean)); el.classList.add(...kd.split(' ').filter(Boolean)); el.dataset.k = kd; } if (el.textContent !== f.t) el.textContent = f.t;
    let vis = S.labelsOn && f.o.visible; for (let q = f.o.parent; vis && q; q = q.parent) if (!q.visible) vis = false;
    if (vis) add(el, C.project(f.o.getWorldPosition(_w)), i * 0.01);
  });
  if (S.labelsOn && UI.calls) UI.calls.forEach((c, i) => {      // slices: a name for every spot on the cut face
    let el = callEls[i]; if (!el) { el = callEls[i] = document.createElement('div'); el.className = 'lbl call'; host.appendChild(el); }
    if (el.textContent !== c.t) el.textContent = c.t; add(el, C.project(c.p), 1 + i * 0.01);
  });
  NM.end({box:UI.calls ? null : BODY, proj:(x, y, z) => C.project([x, y, z])});
});
const callEls = [];


// ---------------- Explore ----------------
const PART_INFO = {
  'Right internal carotid artery (cavernous and supraclinoid)':'The internal carotid runs through the cavernous sinus right beside the pituitary (about 2 to 4 mm away), making the S-shaped carotid siphon. Pituitary tumors can wrap round it (Knosp grade); surgeons must not injure it.',
  'Left internal carotid artery (cavernous and supraclinoid)':'Lies in the cavernous sinus beside the pituitary. A macroadenoma growing sideways invades the sinus and encases the carotid, which makes complete removal impossible.',
  'Right optic nerve':'Runs back from the eye to the optic chiasm above the pituitary. Compression gives loss of acuity; chiasm compression gives bitemporal field loss.', 'Left optic nerve':'From the eye to the optic chiasm. In Graves orbitopathy swollen eye muscles can squeeze it at the orbital apex (an emergency).',
  'Right oculomotor nerve (lateral wall of the cavernous sinus)':'CN III runs in the lateral wall of the cavernous sinus. Pituitary apoplexy can palsy it suddenly: ptosis, a down-and-out eye, a dilated pupil.', 'Left oculomotor nerve (lateral wall of the cavernous sinus)':'CN III in the cavernous sinus wall; often the first cranial nerve hit in pituitary apoplexy.',
  'Right abducens nerve (inside the cavernous sinus, beside the carotid)':'CN VI floats free inside the cavernous sinus next to the carotid, so it is easily compressed: the eye cannot turn outwards.', 'Left abducens nerve (inside the cavernous sinus, beside the carotid)':'CN VI: lateral rectus. Inside the cavernous sinus.',
  'Right middle suprarenal artery (from the aorta, behind the IVC)':'Each adrenal has three arteries (superior from the inferior phrenic, middle from the aorta, inferior from the renal artery) but only one vein: a rich supply that can bleed in sepsis, anticoagulation or stress.',
  'Left middle suprarenal artery (from the aorta)':'One of three arteries to the adrenal; together they make a subcapsular plexus that drains inward through the cortex to the medulla.',
  'Right inferior suprarenal artery (from the renal artery)':'Inferior adrenal artery from the renal artery.', 'Left inferior suprarenal artery (from the renal artery)':'Inferior adrenal artery from the renal artery.',
  'Right inferior phrenic artery and superior suprarenal branches':'Superior adrenal arteries come from the inferior phrenic artery under the diaphragm.', 'Left inferior phrenic artery and superior suprarenal branches':'Superior adrenal arteries from the inferior phrenic artery.',
  'Splenic artery (tortuous, along the top of the pancreas)':'Runs along the upper border of the pancreas and gives the pancreatic branches (dorsal and great pancreatic arteries). Pancreatitis can erode it (pseudoaneurysm).',
  'Common hepatic artery':'From the celiac trunk, along the upper pancreatic head; gives the gastroduodenal and proper hepatic arteries.', 'Proper hepatic artery':'Runs up in the hepatoduodenal ligament with the bile duct and portal vein.',
  'Gastroduodenal artery (behind the first part of the duodenum)':'Behind the first part of the duodenum; a posterior duodenal ulcer can erode it (major bleeding). Supplies the pancreatic head with the SMA via the pancreaticoduodenal arcades.',
  'Common hepatic duct':'Right and left hepatic ducts join to form it; the cystic duct joins it to make the common bile duct.', 'Cystic duct (spiral valves of Heister)':'Drains the gallbladder; a stone here causes biliary colic and cholecystitis.',
  'Common bile duct (through the pancreatic head to the ampulla of Vater)':'Passes behind the duodenum and through the pancreatic head to join the pancreatic duct at the ampulla. A cancer of the pancreatic head blocks it: painless jaundice and a palpable gallbladder (Courvoisier).',
  'Trachea':'Tracheal rings 2 to 4 lie behind the thyroid isthmus. A big goiter can push the trachea aside or narrow it (retrosternal goiter: stridor, Pemberton sign).',
  'Thyroid cartilage':'The "Adam\'s apple". The thyroid lobes reach up to its oblique line. Bigger in men because of testosterone at puberty.',
  'Esophagus':'Behind the trachea; the recurrent laryngeal nerves run in the groove between them. A goiter can cause dysphagia.',
  'Optic chiasm':'Sits about 1 cm above the pituitary. Compression from below: bitemporal hemianopia (upper fields first).',
  'Third ventricle':'Its floor is the hypothalamus. Craniopharyngiomas can grow into it and block CSF flow.',
  'Liver':'Endocrine roles: IGF-1, angiotensinogen, 25-hydroxyvitamin D, hepcidin, binding globulins; clears insulin and aldosterone.',
  'Right kidney':'Renin, erythropoietin and calcitriol. Target of ADH, aldosterone, PTH and ANP.', 'Left kidney':'The left renal vein receives the left adrenal and left gonadal veins.',
  'Heart':'Atria release ANP and ventricles BNP when stretched; thyroid hormone and catecholamines drive heart rate.',
  'Stomach':'Gastrin and ghrelin. Fundus ghrelin rises before meals.', 'Duodenum':'CCK, secretin, GIP and motilin come from its lining.',
  'Inferior vena cava':'The right adrenal vein enters it directly (very short).', 'Left renal vein':'Receives the left adrenal and left gonadal veins.',
  'Skin':'Makes vitamin D3 from 7-dehydrocholesterol with UVB light; shows hormone signs: pigmentation (ACTH), striae (cortisol), acanthosis (insulin), myxedema (thyroid).',
};
function buildExplore() {
  const host = $('#p-exp');
  host.innerHTML = `<h2>Explore the endocrine system</h2>
    <p class="small">Tap any gland, organ, nerve or vessel on the model for an info box (drag it by the title bar, resize from the corner). The camera flies to the best view. Skin starts off; switch it on in the bar under the model.</p>
    <input type="search" id="exs" placeholder="Search glands, hormones, structures…" aria-label="Search">
    <div id="exres"></div><div id="exlist"></div>
    <h3>Layers</h3><div id="layers"></div>
    <h3>Color key</h3><div class="legend"><span><i style="background:#66c8ff"></i>Peptide hormone</span><span><i style="background:#b18aff"></i>Glycoprotein</span><span><i style="background:#ffb347"></i>Steroid</span><span><i style="background:#7fe08a"></i>Amine</span><span><i style="background:#ff6a5a"></i>Negative feedback (dashed)</span></div>`;
  $('#layers').innerHTML = C.LAYERS.map(l => `<label class="chk"><input type="checkbox" data-l="${l.id}" ${S.layer[l.id] ? 'checked' : ''}>${l.name}</label>`).join('');
  for (const i of $$('#layers input')) i.onchange = () => { S.layer[i.dataset.l] = i.checked; C.applyLayers(); };
  $('#exs').oninput = () => search($('#exs').value.trim().toLowerCase());
  buildExploreList();
}
function buildExploreList() {
  const el = $('#exlist'); if (!el) return;
  el.innerHTML = GROUPS.map(g => {
    const list = Object.entries(GLANDS).filter(([k, d]) => d.grp === g && !d.alias && (!d.sex || d.sex === S.sex));
    return `<details class="grp" open><summary>${g}</summary><div class="list">${list.map(([k, d]) => `<button class="btn" data-g="${k}">${d.ic} ${esc(d.n)}<small>${d.h.slice(0, 6).map(h => HORMONES[h]?.a).filter(Boolean).join(', ')}${d.organ ? ' · also an endocrine organ' : ''}</small></button>`).join('')}</div></details>`;
  }).join('') + `<p class="small">${S.sex === 'm' ? 'Switch to ♀ Female to see the ovaries, uterus and breasts.' : 'Switch to ♂ Male to see the testes.'}</p>`;
  for (const b of el.querySelectorAll('[data-g]')) b.onclick = () => openGland(b.dataset.g);
}
function search(q) {
  const out = $('#exres'); if (!q) { out.innerHTML = ''; return; }
  const r = [];
  for (const [k, d] of Object.entries(GLANDS)) if (!d.alias && SMARTFIND.test(q, d.n + ' ' + d.loc)) r.push(`<button class="btn" data-g="${k}">${d.ic} ${esc(d.n)}</button>`);
  for (const [k, h] of Object.entries(HORMONES)) if (SMARTFIND.test(q, h.n + ' ' + h.a + ' ' + h.act)) r.push(`<button class="btn" data-h="${k}">💧 ${esc(h.a)}: ${esc(h.n)}</button>`);
  const seen = new Set();
  for (const p of S.parts) if (p.n && !seen.has(p.n) && SMARTFIND.test(q, p.n) && !p.g) { seen.add(p.n); r.push(`<button class="btn" data-p="${esc(p.id)}">🔎 ${esc(p.n)}</button>`); if (seen.size > 12) break; }
  out.innerHTML = `<div class="list">${r.slice(0, 30).join('') || '<p class="small">Nothing found.</p>'}</div>`;
  for (const b of out.querySelectorAll('[data-g]')) b.onclick = () => openGland(b.dataset.g);
  for (const b of out.querySelectorAll('[data-h]')) b.onclick = () => openHormone(b.dataset.h);
  for (const b of out.querySelectorAll('[data-p]')) b.onclick = () => { const p = S.byId[b.dataset.p]; if (p) { partCard(p); C.frameParts([p], [0.2, 0.1, 1], 2.2); C.highlight([p]); } };
}

// ---------------- pick -> info box ----------------
C.on('pick', hit => {
  if (!hit?.part) return;
  const p = hit.part;
  if (p.c === 'nucleus') return nucleusCard(p);
  if (p.g && GLANDS[p.g]) {
    let sub = p.sub;
    if (p.g === 'pituitary' && hit.region != null && p.attr) sub = hit.region ? 'Posterior lobe (neurohypophysis)' : 'Anterior lobe (adenohypophysis)';
    if (p.g === 'pancreas' && hit.region != null && p.attr) sub = ['Head', 'Neck', 'Body', 'Tail'][hit.region];
    if (hit.mass) sub = (sub ? sub + ': ' : '') + 'abnormal mass / nodule (this case)';
    return openGland(p.g, sub, p, false);
  }
  partCard(p);
  C.highlight([p]);
  if (!UI.caseId && S.iso) C.outline([{mesh:p.mesh, col:CYAN}]);
});
function bestView(g) {
  const d = GLANDS[g]; let parts = glandParts(g);
  if (g === 'paraganglia') parts = parts.filter(p => p.n.includes('Zuckerkandl'));
  C.frameParts(parts, d.view || [0, 0, 1], g === 'paraganglia' ? 8 : d.close ? 3.0 : g === 'liver' || g === 'heart' || g === 'lung' ? 1.2 : 1.6);
}
function imgHTML(keys) {
  return (keys || []).filter(k => IMG[k]).map(k => { const i = IMG[k]; return `<figure class="cimg"><img src="${i.src}" alt="${esc(i.cap)}" loading="lazy"><figcaption>${esc(i.cap)}. <a href="${i.page}" target="_blank" rel="noopener">${esc(i.credit)}</a></figcaption></figure>`; }).join('');
}
function hchips(list) {
  return `<div class="hchips">${list.filter(h => HORMONES[h]).map(h => `<span class="hchip" data-h="${h}" role="button" tabindex="0"><i style="background:#${HORMONES[h].col.toString(16).padStart(6, '0')}"></i>${esc(HORMONES[h].a)}</span>`).join('')}</div>`;
}
function wireChips(el) { for (const c of el.querySelectorAll('.hchip')) { c.onclick = () => openHormone(c.dataset.h); c.onkeydown = e => { if (e.key === 'Enter') openHormone(c.dataset.h); }; } }
function openGland(g, sub, part, fly = true) {
  let d = GLANDS[g]; if (!d) return; if (d.alias) { g = d.alias; d = GLANDS[g]; }
  if (d.sex && d.sex !== S.sex) setSex(d.sex);
  for (const x of $$('#views .btn')) x.setAttribute('aria-pressed', false);
  const eb = popup('popI', d.n);
  const tid = d.tid[Math.floor(Math.random() * d.tid.length)];
  eb.innerHTML = `${sub ? `<p><b>You tapped:</b> ${esc(sub)}</p>` : ''}
    <div class="tb">💡 ${esc(tid)}</div>
    <h3>Hormones</h3>${d.h.length ? hchips(d.h) + '<p class="small">Tap a hormone to see what it does and watch it travel to its targets.</p>' : '<p class="small">A target organ rather than a hormone source.</p>'}
    <p><b>Where:</b> ${esc(d.loc)}</p>${d.size ? `<p><b>Size:</b> ${esc(d.size)}</p>` : ''}
    <p><b>Arteries:</b> ${esc(d.blood)}</p><p><b>Veins:</b> ${esc(d.vein)}</p><p><b>Nerves and relations:</b> ${esc(d.nerve)}</p><p><b>Development:</b> ${esc(d.embryo)}</p>
    ${d.micro ? `<h3>Under the microscope: ${esc(MICRO[d.micro].t)}</h3><canvas class="micro" data-m="${d.micro}"></canvas><p class="small">${esc(MICRO[d.micro].d)}</p>` : ''}
    <h3>More tidbits</h3><ul>${d.tid.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <div class="tb">🩺 <b>Clinical pearl:</b> ${esc(d.pearl)}</div>
    ${imgHTML(GIMG[g])}
    <div class="seg"><button class="btn" id="gflow">▶ Show its hormones flowing</button><button class="btn" id="gview">🎯 Best view</button><button class="btn" id="giso">🔍 On its own</button>${CUT_LEG[g] ? '<button class="btn" id="gcut">✂ Cut open</button>' : ''}<button class="btn" id="gall">🌐 Show everything</button></div>
    ${(GLAND_SCENES[g] || []).length ? `<h3>Cell close-ups</h3><div class="list">${GLAND_SCENES[g].map(k => `<button class="btn" data-cell="${k}">${esc(SCENES[k].n)}<small>Step by step, animated</small></button>`).join('')}</div>` : ''}
    <p class="small">Linked cases: ${CASES.filter(c => JSON.stringify(c.st || {}).includes('"' + g + '"')).slice(0, 8).map(c => `<a href="#" data-c="${c.id}">${esc(c.n)}</a>`).join(' · ') || 'none'}</p>`;
  wireChips(eb); wireCells(eb);
  for (const a of eb.querySelectorAll('[data-c]')) a.onclick = e => { e.preventDefault(); showTab('cases'); loadCase(a.dataset.c); };
  const cv = eb.querySelector('canvas.micro'); if (cv) requestAnimationFrame(() => drawMicro(cv, cv.dataset.m));
  eb.querySelector('#gflow').onclick = () => { C.clearFlows(); for (const h of d.h) flowHormone(h, true); };
  eb.querySelector('#gview').onclick = () => bestView(g);
  eb.querySelector('#giso').onclick = () => { clearSlice(); S.isoOn = true; $('#biso').setAttribute('aria-pressed', true); openGlandIso(g, part); bestView(g); };
  if (eb.querySelector('#gcut')) eb.querySelector('#gcut').onclick = () => nextCut(g);
  if (S.cut && S.cut.g !== g) cutGland(null);
  eb.querySelector('#gall').onclick = () => { UI.gland = null; C.setIso(null); };
  C.highlight(part ? [part] : glandParts(g));
  const inSlice = UI.view?.startsWith('s:');
  if (inSlice && fly) clearSlice();
  if (inSlice && !fly) return;   // tapped on a slice view: show the card, keep the slice
  if (fly || !UI.caseId) { UI.gland = g; UI.glandPart = part; if (!UI.caseId) openGlandIso(g, part); }
  if (fly) bestView(g);
}
function openGlandIso(g, part) {
  if (UI.caseId) return;
  UI.view = null; UI.finds = null;
  if (!glandParts(g).length && !CTX[g]) { C.setIso(null); return; }
  const ps = part && !part.line ? [part] : glandParts(g).filter(p => !p.line);
  isolate([g], ps.map(p => ({mesh:p.mesh, col:CYAN})));
}
function nucleusCard(p) {
  const nu = p.nucleus, eb = popup('popI', nu.n);
  eb.innerHTML = `<p>${esc(nu.h)}</p><p class="small">Part of the hypothalamus. Positions are approximate (nuclei are a few millimeters across).</p>`;
  C.highlight([p]);
}
function partCard(p) {
  if (p.mesh && p.c !== 'skin') C.glow(p.mesh);
  const eb = popup('popI', p.n);
  const info = PART_INFO[p.n] || ({bone:'Bone: a target of PTH, calcitriol, calcitonin, estrogen, testosterone, GH/IGF-1 and cortisol (steroids thin it).', cart:'Cartilage.', art:'Artery carrying hormones to every tissue.', vein:'Vein: hormones leave each gland in its venous blood.',
    brain:'Brain: target of thyroid hormone, cortisol, sex steroids, leptin and ghrelin; the hypothalamus and pituitary sit at its base.', deep:'Deep brain structure near the hypothalamus.', muscle:'Neck strap muscle: the thyroid sits deep to the sternothyroid and sternohyoid; surgeons split them in the midline.',
    nerve:p.n.includes('laryngeal') ? 'Recurrent laryngeal nerve: runs behind the thyroid in the tracheo-esophageal groove. Injury causes hoarseness (one side) or stridor (both sides). The right loops under the subclavian artery, the left under the aortic arch.' : 'Nerve.',
    gut:'Gut: enteroendocrine cells make GLP-1, PYY and other hormones.', uro:'Urinary tract.', lung:'Lungs: ACE in the pulmonary capillaries turns angiotensin I into angiotensin II.', male:'Male reproductive tract: target of testosterone and DHT.', csf:'CSF space.', eye:'Eye: Graves disease inflames the orbital fat and muscles (proptosis).'})[p.c] || '';
  eb.innerHTML = `<p>${esc(info)}</p>${p.line && p.c !== 'nerve' ? '<p class="small">Drawn from standard anatomy (not part of the scanned dataset).</p>' : ''}`;
}

// ---------------- micro diagrams ----------------
function drawMicro(cv, k) {
  const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio); cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'); g.scale(dpr, dpr); g.fillStyle = '#f4e8ee'; g.fillRect(0, 0, W, H);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lbl = (t, x, y, c = '#222') => { g.fillStyle = c; g.font = '600 11px system-ui'; g.fillText(t, x, y); };
  const cell = (x, y, r, fill, nuc = '#4a2a6a') => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = nuc; g.beginPath(); g.arc(x, y, r * 0.45, 0, 7); g.fill(); };
  if (k === 'thyroid') {
    for (let i = 0; i < 9; i++) { const x = 40 + (i % 3) * (W - 80) / 2 + rnd() * 10, y = 40 + Math.floor(i / 3) * (H - 70) / 2 + rnd() * 8, r = Math.min(W, H) * 0.13;
      g.fillStyle = '#e88aa8'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      for (let a = 0; a < 18; a++) { const t = a / 18 * 6.283; cell(x + Math.cos(t) * r, y + Math.sin(t) * r, 4.5, '#c97fa6'); } }
    lbl('colloid (thyroglobulin)', 8, 14); lbl('follicular cells', 8, H - 8); cell(W / 2, H / 2 + 4, 6, '#d7c2e8', '#3a2a5a'); lbl('C cell', W / 2 + 8, H / 2 + 8, '#3a2a5a');
  } else if (k === 'adrenal') {
    const z = [['Capsule', '#c9a48a', 0.05], ['Zona glomerulosa: aldosterone', '#e7a3b4', 0.13], ['Zona fasciculata: cortisol', '#f2d9de', 0.32], ['Zona reticularis: androgens', '#cf8fa8', 0.17], ['Medulla: epinephrine, norepinephrine', '#9d86c4', 0.33]];
    let y = 0; for (const [n, c, f] of z) { const h = f * H; g.fillStyle = c; g.fillRect(0, y, W, h); for (let i = 0; i < W / 9; i++) cell(i * 9 + 4, y + h / 2 + (rnd() - 0.5) * h * 0.5, 2.6, 'rgba(0,0,0,0)'); lbl(n, 8, y + Math.min(h - 3, 14)); y += h; }
  } else if (k === 'islet') {
    for (let i = 0; i < 40; i++) { const x = rnd() * W, y = rnd() * H; g.fillStyle = '#b05a8a'; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); }
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.32; g.fillStyle = '#f6e3ec'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    for (let i = 0; i < 90; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * R * 0.92, t = rnd(); cell(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 4, t < 0.62 ? '#7fb2e6' : t < 0.85 ? '#f0a35a' : t < 0.95 ? '#8ad08a' : '#e0e070'); }
    lbl('acini (exocrine)', 6, 14, '#fff'); lbl('beta = blue (insulin), alpha = orange (glucagon), delta = green (somatostatin), PP = yellow', 6, H - 6, '#fff');
  } else if (k === 'pituitary') {
    g.fillStyle = '#d98aa0'; g.fillRect(0, 0, W * 0.62, H); g.fillStyle = '#efe0e6'; g.fillRect(W * 0.62, 0, W * 0.38, H);
    for (let i = 0; i < 120; i++) { const t = rnd(); cell(rnd() * W * 0.6, rnd() * H, 4, t < 0.5 ? '#e86a8a' : t < 0.8 ? '#8a8ae6' : '#e6d6dc'); }
    g.strokeStyle = '#b9a4b0'; for (let i = 0; i < 30; i++) { g.beginPath(); g.moveTo(W * 0.64 + rnd() * W * 0.34, 0); g.bezierCurveTo(W * 0.7 + rnd() * 30, H * 0.4, W * 0.7 + rnd() * 30, H * 0.6, W * 0.64 + rnd() * W * 0.34, H); g.stroke(); }
    lbl('Anterior: acidophils (pink), basophils (blue)', 6, 14); lbl('Posterior: axons', W * 0.64, 14);
  } else {
    for (let i = 0; i < 160; i++) cell(rnd() * W, rnd() * H, 4, '#d7a0bc');
    lbl(MICRO[k]?.t || '', 8, 14);
  }
}

// ---------------- hormones ----------------
const anchorFor = g => g === 'adrenal' ? 'adrenalR' : g === 'kidney' ? 'kidneyR' : g === 'heart' ? 'heart' : g === 'liver' ? 'liver' : g === 'stomach' ? 'stomach' : g === 'lung' ? 'lung' : g === 'fat' ? 'fat' : g;
function flowHormone(k, keep) {
  const h = HORMONES[k]; if (!h) return;
  if (!keep) C.clearFlows();
  const src = anchorFor(h.rel || h.src);
  for (const t of h.to) { if ((t === 'testis' && S.sex === 'f') || ((t === 'ovary' || t === 'uterus' || t === 'breast') && S.sex === 'm')) continue; C.addFlow(src, t, h.col); }
}
function openHormone(k) {
  const h = HORMONES[k]; if (!h) return;
  const src = GLANDS[h.src] || EXTRA_SRC[h.src];
  const eb = popup('popI', h.a + ': ' + h.n);
  eb.innerHTML = `<p><b>Made by:</b> ${esc(src?.n || h.src)}${h.rel ? ' (released from the posterior pituitary)' : ''}: ${esc(h.cells)}${h.also ? '; also ' + h.also.map(a => esc((GLANDS[a] || EXTRA_SRC[a])?.n || a)).join(', ') : ''}</p>
    <p><b>Chemistry:</b> ${esc(h.cls)}</p><p><b>Actions:</b> ${esc(h.act)}</p><p><b>Control:</b> ${esc(h.ctrl)}</p>
    <p><b>Too much:</b> ${esc(h.hi)}</p><p><b>Too little:</b> ${esc(h.lo)}</p>${h.note ? `<div class="tb">🩺 ${esc(h.note)}</div>` : ''}
    ${HORMONE_SCENES[k] ? `<button class="btn go" data-cell="${HORMONE_SCENES[k]}" style="margin:6px 0;white-space:normal;text-align:left">Watch it in the cell: ${esc(SCENES[HORMONE_SCENES[k]].n)}</button>` : ''}
    <p class="small">The glowing beads on the model travel from the source to the main targets.</p>`;
  wireCells(eb);
  flowHormone(k); C.highlight(glandParts(h.rel ? 'pituitary' : h.src));
  if (GLANDS[h.src]) bestView(h.src === 'hypothal' || h.src === 'pituitary' ? h.src : h.src);
  setTimeout(() => setView('body'), 1600);
}
function buildHormones() {
  const host = $('#p-hor');
  host.innerHTML = `<h2>Hormones</h2><p class="small">${Object.keys(HORMONES).length} hormones. Pick one to see its source, targets, control, and what excess or lack looks like; the model shows it traveling.</p>
    <input type="search" id="hs" placeholder="Search e.g. cortisol, ADH, potassium…" aria-label="Search hormones"><div id="hlist"></div>`;
  const draw = q => {
    const by = {};
    for (const [k, h] of Object.entries(HORMONES)) { if (q && !SMARTFIND.test(q, h.n + ' ' + h.a + ' ' + h.act + ' ' + h.hi + ' ' + h.lo)) continue; (by[h.src] ||= []).push([k, h]); }
    $('#hlist').innerHTML = Object.entries(by).map(([s, l]) => `<details class="grp" open><summary>${esc((GLANDS[s] || EXTRA_SRC[s])?.n || s)}</summary><div class="list">${l.map(([k, h]) => `<button class="btn" data-h="${k}"><b>${esc(h.a)}</b> ${esc(h.n)}<small>${esc(h.cls)}</small></button>`).join('')}</div></details>`).join('') || '<p class="small">No match.</p>';
    for (const b of $$('#hlist [data-h]')) b.onclick = () => openHormone(b.dataset.h);
  };
  $('#hs').oninput = () => draw($('#hs').value.trim().toLowerCase()); draw('');
}

// ---------------- axes ----------------
let AX = null;
function buildAxes() {
  const host = $('#p-axes');
  host.innerHTML = `<h2>Hormone axes and feedback loops</h2><p class="small">Pick an axis, then a pattern. The diagram, the labs and the streams on the model change; find where the lesion is from the labs.</p>
    <select id="axsel" aria-label="Axis">${AXES.map(a => `<option value="${a.k}">${a.ic} ${esc(a.n)}</option>`).join('')}</select><div id="axbody"></div>`;
  $('#axsel').onchange = () => selAxis($('#axsel').value, 'normal');
}
function selAxis(k, pat = 'normal') {
  const a = axisByKey(k); if (!a) return; AX = a; $('#axsel').value = k;
  if (a.sex && a.sex !== S.sex) setSex(a.sex);
  const b = $('#axbody');
  b.innerHTML = `<div class="pgrid2" id="axpats">${Object.entries(a.pats).map(([pk, p]) => `<button class="btn sm" data-p="${pk}" aria-pressed="${pk === pat}">${esc(p.n)}</button>`).join('')}</div>
    <div id="axdia"></div><div id="axinfo"></div><p class="small">${esc(a.tip)}</p>`;
  for (const x of b.querySelectorAll('[data-p]')) x.onclick = () => { for (const y of b.querySelectorAll('[data-p]')) y.setAttribute('aria-pressed', y === x); showPat(x.dataset.p); };
  showPat(pat);
}
function showPat(pk) {
  const a = AX, p = a.pats[pk]; if (!p) return;
  $('#axdia').innerHTML = axisSVG(a, p);
  $('#axinfo').innerHTML = `<table class="hd"><tr><th>Test</th><th>Result</th></tr>${p.lab.map(([t, v, f]) => `<tr><td>${esc(t)}</td><td class="lab f${f}">${esc(v)} ${{H:'↑', HH:'↑↑', L:'↓', LL:'↓↓', N:''}[f]}</td></tr>`).join('')}</table>${p.why ? `<div class="note">${esc(p.why)}</div>` : ''}`;
  // model: gland states and streams with rates
  C.setState(p.st || {}); C.clearFlows();
  const nodes = Object.fromEntries(a.nodes.map(n => [n[0], n]));
  const links = a.links || a.nodes.slice(0, -1).map((n, i) => [n[0], a.nodes[i + 1][0]]);
  const anc = n => S.anchors[n[3]] ? n[3] : anchorFor(n[3]);
  for (const [f, t] of links) { const lv = p.lv[f] ?? 1; if (lv > 0.05) C.addFlow(anc(nodes[f]), anc(nodes[t]), 0x66e0ff, {rate:clamp(lv / 1.5, 0.1, 1), speed:0.6 + 0.4 * lv}); }
  for (const [f, t] of a.fb) { const lv = p.lv[f] ?? 1; if (lv > 0.05) C.addFlow(anc(nodes[f]), anc(nodes[t]), p.fbPos ? 0x8aff8a : 0xff6a5a, {neg:true, rate:clamp(lv / 1.5, 0.1, 1), side:1, bend:-1}); }
  const parts = [...new Set(a.nodes.map(n => n[3]))].flatMap(g => glandParts(g === 'adrenalR' || g === 'adrenalL' ? 'adrenal' : g === 'kidneyR' || g === 'kidneyL' ? 'kidney' : g));
  C.highlight([]); if (pk !== 'normal') look(`<b>${esc(a.n)}: ${esc(p.n)}</b>. Watch the stream sizes on the model: bigger and busier = more hormone.`);
  C.frameBox([-25, 60, -10], [25, 165, 25], [0.15, 0.08, 1], 0.9);
}
function axisSVG(a, p) {
  const W = 360, nodes = a.nodes, H = 70 + nodes.length * 78, x0 = 125, col = lv => lv > 1.3 ? '#ff7a6a' : lv < 0.7 ? '#6aa8ff' : '#7fe0a8';
  const pos = {}; nodes.forEach((n, i) => pos[n[0]] = [x0, 40 + i * 78]);
  const links = a.links || nodes.slice(0, -1).map((n, i) => [n[0], nodes[i + 1][0]]);
  let s = `<svg class="axsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(a.n)} diagram"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0,0L10,5L0,10z" fill="#9fd8e8"/></marker><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0,0L10,5L0,10z" fill="#ff6a5a"/></marker></defs>`;
  for (const [f, t] of links) { const [x1, y1] = pos[f], [x2, y2] = pos[t]; const lv = p.lv[f] ?? 1; s += `<path d="M${x1 - 70},${y1 + 18} C${x1 - 95},${(y1 + y2) / 2} ${x2 - 95},${(y1 + y2) / 2} ${x2 - 70},${y2 - 18}" stroke="#9fd8e8" stroke-width="${1 + 3 * clamp(lv, 0, 2.5) / 2.5 * 2}" fill="none" marker-end="url(#ar)" opacity="${lv < 0.2 ? 0.3 : 1}"/><text x="8" y="${(y1 + y2) / 2 + 4}" fill="#9fd8e8" font-size="11">+</text>`; }
  a.fb.forEach(([f, t], i) => { const [x1, y1] = pos[f], [x2, y2] = pos[t], off = 120 + i * 20; s += `<path d="M${x1 + 70},${y1} C${x1 + off},${y1} ${x2 + off},${y2} ${x2 + 72},${y2}" stroke="${p.fbPos ? '#8aff8a' : '#ff6a5a'}" stroke-dasharray="5 4" stroke-width="1.6" fill="none" marker-end="url(#ar2)"/><text x="${x1 + off - 6}" y="${(y1 + y2) / 2}" fill="${p.fbPos ? '#8aff8a' : '#ff6a5a'}" font-size="12">${p.fbPos ? '+' : '−'}</text>`; });
  for (const n of nodes) { const [x, y] = pos[n[0]], lv = p.lv[n[0]] ?? 1, c = col(lv);
    s += `<rect x="${x - 70}" y="${y - 18}" width="140" height="36" rx="9" fill="#141c26" stroke="${c}" stroke-width="2"/><text x="${x}" y="${y - 3}" fill="#e7edf3" font-size="11.5" font-weight="600" text-anchor="middle">${esc(n[1])}</text><text x="${x}" y="${y + 12}" fill="${c}" font-size="10.5" text-anchor="middle">${esc(n[2])} ${lv > 1.3 ? '↑' : lv < 0.7 ? '↓' : ''}${lv > 2.2 ? '↑' : lv < 0.3 ? '↓' : ''}</text>`; }
  return s + '</svg>';
}

// ---------------- cases ----------------
function buildCases() {
  const host = $('#p-cases');
  host.innerHTML = `<h2>Cases</h2><p class="small">${CASES.length} patients: ICU emergencies and clinic problems. Load one to see it on the model, the monitor and the labs, then treat it.</p>
    <input type="search" id="cs" placeholder="Search cases e.g. potassium, storm, pregnancy…" aria-label="Search cases"><div id="cases-list"></div><div id="cbody"></div>`;
  const draw = q => {
    const R = q ? SMARTFIND.rank(q, CASES, c => c.g + ' ' + c.story + ' ' + c.path + ' ' + c.who, c => c.n) : null;   // best matches first
    $('#cases-list').innerHTML = (R ? [...new Set(R.map(c => c.g))] : CASE_GROUPS).map(g => { const l = (R || CASES).filter(c => c.g === g); return l.length ? `<details class="grp"${q ? ' open' : ''}><summary>${esc(g)} (${l.length})</summary><div class="list">${l.map(c => `<button class="btn" data-c="${c.id}">${esc(c.n)}<small>${esc(c.who)}</small></button>`).join('')}</div></details>` : ''; }).join('');
    for (const b of $$('#cases-list [data-c]')) b.onclick = () => loadCase(b.dataset.c);
  };
  $('#cs').oninput = () => draw($('#cs').value.trim().toLowerCase()); draw('');
}

window.__simSex = woman => { S.sexFixed = woman ? 'f' : 'm'; if (S.sex !== S.sexFixed) setSex(S.sexFixed); };   // a lesson says whose body it is
window.__simCases = () => CASES.map(c => [c.id, (c.n || c.title || c.t || c.name || c.id)]);   // case list for ../crosslink.js (tools/crosslink)
// case builder (../casebuild.js + buildkit*.js): a build rides on one of these cases and changes its fields while it is open
window.__simBuild = {ready: () => !!$('#cbody'), get: id => caseById(id), cur: () => UI.caseId, list: () => CASES.map(c => c.id), load(id) { loadCase(id); }};
// the body is that of the patient: from the case, from a lesson that knows its patient (S.sexFixed), or from the words of the story
const sexOf = c => { const m = /\b(woman|girl|man|boy)\b/i.exec(c.who + ' ' + c.story); return c.sex || S.sexFixed || (m ? (/woman|girl/i.test(m[1]) ? 'f' : 'm') : c.st?.testis ? 'm' : S.sex); };
function loadCase(id, o = {}) { window.__cbLeave && window.__cbLeave(); setTimeout(() => window.CrossSim && window.CrossSim.open(id), 0); $('#look').classList.remove('on'); if (S.cut) cutGland(null); clearSlice();
  const c = caseById(id); if (!c) return; UI.caseId = id;
  S.flat = c.id === 'turner' || (/\bnewborn|\b\d+-(day|week|month)-old|(^|\D)\d-year-old/i.test(c.who + ' ' + c.story) && !/breast/i.test(c.story));
  setSex(sexOf(c));
  C.setState(c.st || {}); C.clearFlows(); UI.vit = {...c.v}; document.body.classList.add('case');
  for (const b of $$('#cases-list [data-c]')) b.setAttribute('aria-pressed', b.dataset.c === id);
  $('#chip').textContent = c.n + ' · ' + c.who;
  UI.gland = null; caseView(c);
  if (o.quiet) return;
  const ax = c.axis ? axisByKey(c.axis[0]) : null;
  $('#cbody').innerHTML = `<h2 style="margin-top:12px">${esc(c.n)}</h2><p class="small">${esc(c.who)}</p><p>${esc(c.story)}</p>${c.tx ? `<button class="btn sm jumptx" id="jumptx" style="margin:0 0 8px;padding:.3em .75em;font-size:.85em" title="Skip the reading and go straight to treating this patient">🎯 Jump to treat</button>` : ''}
    <h3>Look for</h3><ul>${c.signs.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
    ${c.labs.length ? `<h3>Labs</h3><table class="hd">${c.labs.map(([t, v]) => `<tr><td>${esc(t)}</td><td class="lab">${esc(v)}</td></tr>`).join('')}</table>` : ''}
    <h3>What is happening</h3><p>${esc(c.path)}</p><div class="tb">🩺 ${esc(c.pearl)}</div>${imgHTML(c.img)}
    <h3>On the model</h3><ul class="finds">${UI.finds.map((f, i) => `<li class="${f.kind}"><a href="#" data-f="${i}">${esc(f.t)}</a></li>`).join('') || '<li>No visible change in the glands: the problem is in the blood tests.</li>'}</ul>
    <div class="seg"><button class="btn" id="cview">🔍 Case view</button><button class="btn" id="cnorm" aria-pressed="false">⚖ Compare with normal</button><button class="btn" id="cwhole">🌐 Whole body</button></div>
    <div class="seg">${ax ? `<button class="btn" id="cax">📈 See it on the ${esc(ax.n)}</button>` : ''}<button class="btn go" id="ctx">Treat this patient</button></div>
    ${sceneForCase(c) ? `<button class="btn" data-cell="${sceneForCase(c)}" style="width:100%;margin:6px 0;white-space:normal;text-align:left">Watch what is happening inside the cells: ${esc(SCENES[sceneForCase(c)].n)}</button>` : ''}`;
  wireCells($('#cbody'));
  if (ax) $('#cax').onclick = () => { showTab('axes'); selAxis(c.axis[0], c.axis[1]); setTimeout(() => C.setState(c.st || {}), 0); };
  $('#ctx').onclick = () => { showTab('chal'); startTreat(id); };
  { const jb = $('#jumptx'); if (jb) jb.onclick = () => { showTab('chal'); startTreat(id); $('#p-chal')?.scrollTo?.(0, 0); }; }
  for (const a of $$('#cbody [data-f]')) a.onclick = e => { e.preventDefault(); const f = UI.findsCase?.[+a.dataset.f]; if (!f) return; const p = f.o.userData.part; const g = p?.g && GLANDS[p.g] ? p.g : null;
    C.frameParts([{mesh:f.o}], (g && GLANDS[g].view) || c.fx?.dir || [0, 0.1, 1], f.kind === 'les' ? 4 : 2.4); };
  $('#cview').onclick = () => { $('#cnorm').setAttribute('aria-pressed', false); C.setState(c.st || {}); caseView(c); };
  $('#cwhole').onclick = () => { UI.caseView = false; C.setIso(null, UI.outl); setView('body'); UI.finds = UI.findsCase; };
  $('#cnorm').onclick = () => { const on = $('#cnorm').getAttribute('aria-pressed') !== 'true'; $('#cnorm').setAttribute('aria-pressed', on);
    if (on) { C.setState({}); const gl = caseGlands(c); UI.finds = []; C.outline(gl.flatMap(glandParts).filter(p => !p.line).map(p => ({mesh:p.mesh, col:0x7fe0a8}))); look('<b>Normal anatomy</b> for comparison: green outlines are the healthy glands. Tap again to bring the disease back.'); }
    else { C.setState(c.st || {}); caseView(c, true); $('#look').classList.remove('on'); } };
  $('#cbody').scrollIntoView({behavior:'smooth', block:'start'});
}

// ---------------- case view ----------------
// the glands a case changes (plus any it asks to show), then: isolate them with their neighbours, outline the diseased
// gland in orange and each lesion and affected structure in red, label every finding, and frame the affected side
function caseGlands(c) {
  const skip = new Set(['gone', 'hl', 'hlLab', 'lesions']);
  const gl = Object.keys(c.st || {}).filter(k => !skip.has(k) && GLANDS[k]);
  for (const g of c.fx?.view?.g || []) if (!gl.includes(g)) gl.push(g);
  for (const g of c.st?.gone || []) if (GLANDS[g] && !gl.includes(g)) gl.push(g);
  return gl;
}
const sideParts = (g, only) => glandParts(g).filter(p => !p.line && (!only || only.some(o => p.id.includes(o) || (p.sub || '').toLowerCase().includes(o.toLowerCase()) || p.n.toLowerCase().includes(o.toLowerCase()))));
function toneWords(st) {
  const w = []; const sc = st.scale ?? 1;
  if (sc > 1.15) w.push('enlarged'); else if (sc < 0.85) w.push('shrunken');
  const t = {hot:'overactive', cold:'underactive', bleed:'bleeding', pale:'pale, poorly perfused', fibro:'scarred (fibrosis)'}[st.tone]; if (t) w.push(t);
  return w.join(', ');
}
function caseView(c, keepCam) {
  if (!c) return; UI.caseView = true; UI.view = null; C.highlight([]);
  const st = c.st || {}, gl = caseGlands(c), fx = c.fx || {};
  const lesions = C.extrasOf().filter(m => m.userData.lesion);
  const hl = S.hlPath || [];
  const extraN = [...(fx.view?.n || []), ...hl.map(p => p.n), ...(st.lesions || []).map(L => L.part)];
  const sick = gl.filter(g => st[g] && GLANDS[g]);
  const sickParts = sick.flatMap(g => sideParts(g, st[g].only));
  const outl = [...sickParts.map(p => ({mesh:p.mesh, col:ORANGE})), ...lesions.map(m => ({mesh:m, col:RED})), ...hl.filter(p => p.c !== 'skin' && p.n !== 'Cerebrum').map(p => ({mesh:p.mesh, col:RED}))];
  for (const p of hl.filter(p => p.n === 'Cerebrum').slice(0, 1)) outl.push({mesh:p.mesh, col:RED});
  UI.outl = outl;
  if (gl.length || extraN.length) isolate(gl, outl, {n:extraN}); else C.setIso(null, outl);
  // labels for each finding
  const finds = [];
  for (const m of lesions) if (m.userData.mass.lab) finds.push({t:m.userData.mass.lab, o:m, kind:'les'});
  for (const g of sick) { const t = fx.find?.[g] || (toneWords(st[g]) && (g === 'uterus' && !/pregnan|gestation|postpartum|placent/i.test((c.n || '') + ' ' + (c.who || '')) ? 'Uterus' : GLANDS[g].n.split(' (')[0]) + ': ' + toneWords(st[g])); const p = sideParts(g, st[g].only)[0]; if (t && p) finds.push({t, o:p.mesh, kind:'gl'}); }
  for (const [g, t] of Object.entries(fx.find || {})) if (!sick.includes(g)) { const p = glandParts(g).find(q => !q.line); if (p) finds.push({t, o:p.mesh, kind:'gl'}); }
  for (const [n, t] of Object.entries(st.hlLab || {})) { const p = hl.find(q => q.n === n) || S.parts.find(q => q.n === n); if (p?.mesh) finds.push({t, o:p.mesh, kind:'hl'}); }
  if (st.gone?.length) { const p = S.parts.find(q => q.n === 'Trachea'); if (p) finds.push({t:'Thyroid removed (' + st.gone.join(', ') + ')', o:p.mesh, kind:'gl'}); }
  UI.finds = UI.findsCase = finds;
  if (keepCam) return;
  // camera: the affected side up close, else every diseased gland and lesion together
  const lesF = lesions.map(m => ({mesh:m}));
  const g0 = sick[0] || gl[0], dir = fx.dir || (g0 && GLANDS[g0]?.view) || [0, 0, 1];
  // several regions (pituitary and adrenals in Cushing disease, MEN1): start at the first; the findings list jumps to the others
  const first = sick.length ? sideParts(g0, st[g0].only) : [];
  const frameList = fx.frame === 'lesion' ? lesF : fx.frame === 'hl' ? hl : [...first, ...lesF.filter(o => !sick.length || o.mesh.userData.part?.g === g0)];
  if (frameList.length) C.frameParts(frameList, dir, fx.frame === 'lesion' ? 4 : first.length === 1 && !lesions.length ? 2.2 : 1.6);
  else if (g0) bestView(g0);
}

// ---------------- Treat game ----------------
const LV = {easy:{n:'Easy', decay:0, harm:8, hint:0}, medium:{n:'Medium', decay:0.4, harm:14, hint:5}, extreme:{n:'Extreme', decay:0.8, harm:22, hint:8}};
let G = null, timer = 0;
function buildTreat() {
  const host = $('#p-chal');
  host.innerHTML = `<details class="tkset" open><summary></summary><h2>Treat</h2><p class="small">Choose a patient and a level, then pick treatments in a sensible order. Search the treatment list or filter by group. The monitor and labs respond. Easy shows the next step; Medium and Extreme let the patient worsen until you act.</p>
    <input type="search" id="tcs" placeholder="Find a case…" aria-label="Find a case"><select id="tcase" aria-label="Case"></select>
    <div class="seg" id="tlvl">${Object.entries(LV).map(([k, v]) => `<button class="btn" data-l="${k}" aria-pressed="${k === 'medium'}">${v.n}</button>`).join('')}</div>
    <button class="btn go" id="tstart">Start</button><div class="note" id="tmsg"></div></details><div id="tgame"></div>`;
  const fill = q => { $('#tcase').innerHTML = CASES.filter(c => !q || SMARTFIND.test(q, c.n + ' ' + c.g + ' ' + (c.story || ''))).map(c => `<option value="${c.id}">${esc(c.g)}: ${esc(c.n)}</option>`).join(''); };
  fill(''); $('#tcs').oninput = () => fill($('#tcs').value.trim().toLowerCase());
  for (const b of $$('#tlvl .btn')) b.onclick = () => $$('#tlvl .btn').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('#tstart').onclick = () => {
    const id = $('#tcase').value;
    if (!id) { $('#tmsg').className = 'note bad'; $('#tmsg').textContent = 'No case matches that search: clear the search box or pick a case.'; return; }
    try { startTreat(id); } catch (e) { $('#tmsg').className = 'note bad'; $('#tmsg').textContent = 'Could not start this case: ' + e.message; console.error(e); }
  };
  $('#tcs').onkeydown = e => { if (e.key === 'Enter') $('#tstart').click(); };
}
function startTreat(id) {
  clearInterval(timer); const c = caseById(id); if (!c) return; $('#tcase').value = id;
  const lvl = $('#tlvl [aria-pressed=true]')?.dataset.l || 'medium';
  loadCase(id, {quiet:true});
  G = {c, L:LV[lvl], lvl, v:{...c.v}, target:{...c.v}, done:new Set(), step:0, log:[], score:0, harm:0, hints:0, stab:60, t:0, over:false, used:new Set(), mk:new Map(), res:null}; TK.setup(G.L.n);
  renderGame(); timer = setInterval(tick, 1000);
  const m = $('#tmsg'); if (m) { m.className = 'note ok'; m.textContent = `Started: ${c.n} (${G.L.n}). The patient is on the monitor; choose treatments below.`; }
  const sb = $('#tstart'); if (sb) sb.textContent = 'Restart';
  TK.top($('#p-chal'));
}
const isStepTx = (k) => G.c.tx.steps.findIndex((s, i) => !G.done.has(i) && s.tx.includes(k));
function give(k) {
  if (G.over || G.used.has(k)) return; G.used.add(k);
  const c = G.c, t = TX[k], h = c.tx.harm?.[k], tc = txCell(k, c.id), cell = tc && SCENES[tc[0]] ? '<button type="button" class="btn sm go" id="tcell">▶ See it work in the cell</button>' : '';
  const say = (kind, why, more, tag) => { G.mk.set(k, kind); G.lastWhy = t.n + ': ' + why; G.res = TK.res(kind, esc(t.n), esc(why), more, {html:cell, ...(tag ? {tag} : {})}); };
  const doneTx = new Set([...G.used].filter(x => x !== k && !(c.tx.harm?.[x])));
  for (const i of G.done) for (const x of c.tx.steps[i].tx) if (G.used.has(x)) doneTx.add(x);
  if (h && (!h.when || h.when(G.target, doneTx)) && !h.ok) {
    G.harm++; G.score -= G.L.harm; G.stab -= G.L.harm; applyEff(h.eff);
    G.log.unshift(['bad', `✕ ${t.n}: ${h.msg}`]); say('bad', h.msg);
  } else {
    const i = isStepTx(k);
    if (i >= 0) {
      const next = [...Array(c.tx.steps.length).keys()].find(j => !G.done.has(j));
      G.done.add(i); applyEff(c.tx.steps[i].eff); const inOrder = i === next; G.score += inOrder ? 12 : 7; G.stab = Math.min(100, G.stab + 12);
      G.log.unshift([inOrder ? 'ok' : 'mid', `✓ ${t.n}: ${c.tx.steps[i].why}${inOrder ? '' : ' (right idea; something else was more urgent first)'}`]); say('ok', c.tx.steps[i].why, '', inOrder ? '' : 'Right, but something else was more urgent');
    } else if (h?.ok) { G.log.unshift(['ok', `✓ ${t.n}: ${h.msg}`]); say('ok', h.msg); }
    else { G.score -= 2; G.log.unshift(['no', `✕ ${t.n}: not needed for this patient now. ${t.w}`]); say('no', 'This patient does not need it now. Score −2.', `<p>What it is for: ${esc(t.w)}</p>`); }
  }
  if (G.done.size === c.tx.steps.length) finish(true);
  renderGame();
  G.cell = cell ? () => openCell(tc[0], {drug:tc[1], compact:true, from:t.n}) : null; const cb = $('#tcell'); if (cb) cb.onclick = G.cell;
}
function applyEff(e = {}) { for (const [k, d] of Object.entries(e)) if (typeof d === 'number') G.target[k] = (G.target[k] ?? 0) + d; else G.target[k] = d; }
function tick() {
  if (!G || G.over) return; G.t++;
  // the patient drifts worse until stabilised (medium/extreme)
  if (G.L.decay && G.done.size < Math.ceil(G.c.tx.steps.length / 2)) { G.stab -= G.L.decay; if (G.t % 8 === 0) { const v = G.target; if (v.sbp) v.sbp -= G.L.decay * 2; if (v.hr) v.hr += G.L.decay * 2; if (v.gcs > 3) v.gcs -= G.L.decay > 0.5 ? 0.5 : 0; } }
  if (G.stab <= 0) finish(false);
  // move the displayed numbers smoothly toward the target
  for (const k of Object.keys(G.target)) if (typeof G.target[k] === 'number') G.v[k] = mix(G.v[k] ?? G.target[k], G.target[k], 0.35); else G.v[k] = G.target[k];
  G.v.gcs = clamp(Math.round(G.v.gcs ?? 15), 3, 15); UI.vit = {...G.v};
  const st = $('#tstab'); if (st) { st.querySelector('i').style.width = clamp(G.stab, 0, 100) + '%'; st.querySelector('i').style.background = G.stab > 60 ? 'var(--ok)' : G.stab > 30 ? 'var(--warn)' : 'var(--bad)'; }
  const kv = $('#tkv'); if (kv) kv.innerHTML = kvHTML(G.v);
}
function finish(win) {
  G.over = true; clearInterval(timer);
  if (win) { for (const [k, v] of Object.entries(G.c.goal || {})) G.target[k] = v; C.setState({}); timer = setInterval(() => { for (const k of Object.keys(G.target)) if (typeof G.target[k] === 'number') G.v[k] = mix(G.v[k], G.target[k], 0.25); else G.v[k] = G.target[k]; UI.vit = {...G.v}; const kv = $('#tkv'); if (kv) kv.innerHTML = kvHTML(G.v); }, 1000); }
  G.log.unshift([win ? 'ok' : 'bad', win ? `🎉 Stabilized in ${G.t} s. Score ${Math.max(0, G.score - G.hints * G.L.hint)}. Harmful choices: ${G.harm}.` : '💀 The patient deteriorated. Try again: check the order of priorities.']);
  G.res = TK.res(win ? 'ok' : 'bad', win ? 'Patient stabilized' : 'The patient deteriorated', (G.res && win ? 'Last step: ' + esc(G.lastWhy || '') : win ? '' : 'Try again and check the order of priorities.'), '', {tag:win ? `score ${Math.max(0, G.score - G.hints * G.L.hint)}` : ''});
  renderGame();
}
function kvHTML(v) {
  const gl = v.glu, row = [['HR', Math.round(v.hr), v.hr > 110 || v.hr < 50], ['BP', `${Math.round(v.sbp)}/${Math.round(v.dbp)}`, v.sbp < 90 || v.sbp > 180], ['Temp °F', ((v.t ?? 37) * 1.8 + 32).toFixed(1), v.t > 38.3 || v.t < 35], ['RR', Math.round(v.rr), v.rr > 24 || v.rr < 9], ['SpO2', Math.round(v.spo2) + '%', v.spo2 < 92], ['GCS', v.gcs, v.gcs < 13],
    ['Glucose', `${Math.round(gl)} <small>mg/dL</small>`, gl < 70 || gl > 250], ['Na', Math.round(v.na), v.na < 133 || v.na > 147], ['K', v.k.toFixed(1), v.k < 3.5 || v.k > 5.5], ['Ca', `${v.ca.toFixed(1)} <small>mg/dL</small>`, v.ca < 8.4 || v.ca > 10.8], ['pH', v.ph.toFixed(2), v.ph < 7.32 || v.ph > 7.48], ['HCO3', Math.round(v.hco3), v.hco3 < 18 || v.hco3 > 30],
    ['Ketones', v.ket.toFixed(1), v.ket > 1.5], ['Urine', Math.round(v.uop) + ' mL/h', v.uop < 30 || v.uop > 250]];
  return row.map(([n, x, b]) => `<div class="${b ? 'bad' : 'ok'}"><b>${x}</b><span>${n}</span></div>`).join('');
}
function renderGame() {
  if (!G) return; const c = G.c, host = $('#tgame');
  const next = [...Array(c.tx.steps.length).keys()].find(j => !G.done.has(j));
  const offer = new Set(c.tx.steps.flatMap(s => s.tx)); for (const k of Object.keys(c.tx.harm || {})) offer.add(k);
  const nOpen = !!host.querySelector('.tkset2')?.open, keepQ = $('#txq')?.value || '', keepCat = $('#txcat')?.value || '';
  host.innerHTML = `<h3>${esc(c.n)}</h3><p class="tkstory">${esc(c.who)}. ${esc(c.story)}</p>
    <div class="chbar" id="tstab" title="Stability"><i></i></div><details class="tkset2"${nOpen ? ' open' : ''}><summary class="small">All the numbers</summary><div class="kv" id="tkv">${kvHTML(G.v)}</div></details>
    <p class="small">Steps done ${G.done.size}/${c.tx.steps.length} · score ${G.score}${G.over ? '' : ` · ${G.L.n}`}</p>
    ${G.lvl === 'easy' && next != null && !G.over ? `<div class="note">Next: ${esc(c.tx.steps[next].tx.map(k => TX[k].n).join(' or '))}</div>` : ''}
    ${G.lvl !== 'easy' && !G.over ? `<button class="btn sm" id="thint">💡 Hint (−${G.L.hint})</button>` : ''}
    ${G.res || ''}
    <h3>Treatments, tests and actions</h3>
    <input type="search" id="txq" placeholder="Search treatments (e.g. insulin, calcium, hydrocortisone)…" aria-label="Search treatments" value="${esc(keepQ)}">
    <select id="txcat" aria-label="Treatment group"><option value="">All groups</option>${TX_CATS.map(x => `<option ${x === keepCat ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
    <div class="tx" id="txbtns"></div>
    ${G.over ? '<button class="btn go" id="tagain">Play again</button>' : ''}${TK.log(G.log.map(([k, t]) => [k, esc(t)]))}`;
  const draw = () => {
    const q = $('#txq').value.trim().toLowerCase(), cat = $('#txcat').value;
    const list = Object.entries(TX).filter(([k, t]) => (!cat || t.c === cat) && (!q || SMARTFIND.test(q, t.n + ' ' + t.c + ' ' + t.d + ' ' + t.w)));
    list.sort((a, b) => (offer.has(b[0]) - offer.has(a[0])) || 0);
    $('#txbtns').innerHTML = list.slice(0, q || cat ? 120 : 40).map(([k, t]) => `<button class="btn${G.used.has(k) ? TK.mark(G.mk.get(k)) : ''}" data-t="${k}" title="${esc(t.d)}">${esc(t.n)}</button>`).join('') + (!q && !cat ? '<p class="small">Showing 40; search or pick a group to see all ' + Object.keys(TX).length + '.</p>' : '');
    for (const b of $$('#txbtns [data-t]')) b.onclick = () => give(b.dataset.t);
  };
  $('#txq').oninput = draw; $('#txcat').onchange = draw; draw();
  $('#thint')?.addEventListener('click', () => { G.hints++; const n = c.tx.steps[next]; G.log.unshift(['mid', '💡 ' + n.tx.map(k => TX[k].n).join(' or ')]); G.res = TK.res('info', '💡 Next: ' + esc(n.tx.map(k => TX[k].n).join(' or ')), esc(n.why || '')); renderGame(); });
  $('#tagain')?.addEventListener('click', () => startTreat(c.id));
  tick();
}

// ---------------- monitor ----------------
const mon = $('#mon'); const trace = []; let ph = 0, afT = 0, nextBeat = 0;
(S.listeners.frame ||= []).unshift(dt => {               // (before the names: setting a font after they were written makes the browser work out all styles again)
  C.heartBeat(dt, UI.vit?.hr || 76);
  const W = mon.clientWidth, H = mon.clientHeight, dpr = Math.min(2, devicePixelRatio); if (!W) return;
  if (mon.width !== Math.round(W * dpr) || mon.height !== Math.round(H * dpr)) { mon.width = Math.round(W * dpr); mon.height = Math.round(H * dpr); trace.length = 0; }
  const g = mon.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const v = UI.vit || {hr:76, sbp:122, dbp:76, t:36.9, rr:14, spo2:98, gcs:15, glu:97, na:139, k:4.2, ca:9.4, ph:7.4, hco3:24, ket:0.1, uop:60, rh:'sinus'};
  const wide = W > 560, nw = wide ? Math.min(300, W * 0.42) : Math.min(170, W * 0.46), tw = W - nw - 6;
  // EKG morphology from potassium and calcium: high K peaks T and widens QRS, low K flattens T with U waves; low Ca lengthens QT
  const K = v.k ?? 4.2, Ca = (v.ca ?? 9.4) / 4, tA = clamp(0.25 + (K - 4.2) * 0.22, 0.03, 0.95), uA = clamp((3.4 - K) * 0.14, 0, 0.22), qrsW = 1 + clamp((K - 6) * 0.35, 0, 1.2), pA = K > 7 ? 0.02 : 0.1;
  const qt = clamp(0.36 + (2.3 - Ca) * 0.22, 0.24, 0.6), lowV = v.hr < 55 && v.t < 35.5 ? 0.6 : 1;
  const EKG = p => { const q = 0.05 * qrsW; let y = 0;
    if (v.rh !== 'af') y += pA * Math.exp(-(((p - 0.07) / 0.025) ** 2)); else y += 0.04 * Math.sin(p * 90 + afT * 7);
    if (p > 0.14 && p < 0.14 + q) { const r = (p - 0.14) / q; y += r < 0.25 ? -0.15 * r * 4 : r < 0.5 ? -0.15 + 1.25 * (r - 0.25) * 4 : r < 0.75 ? 1.1 - 1.4 * (r - 0.5) * 4 : -0.3 + 0.3 * (r - 0.75) * 4; }
    const tc = 0.14 + qt; y += tA * Math.exp(-(((p - tc) / (K > 5.5 ? 0.035 : 0.055)) ** 2)) + uA * Math.exp(-(((p - tc - 0.13) / 0.04) ** 2));
    return y * lowV; };
  const hr = Math.max(20, v.hr || 76); afT += dt;
  const n = Math.max(1, Math.round(110 * dt));
  for (let i = 0; i < n; i++) { ph += hr / 60 / 110 * (v.rh === 'af' ? 0.75 + 0.5 * Math.abs(Math.sin(afT * 3.1 + ph)) : 1); if (ph >= 1) ph -= 1; trace.push(EKG(ph)); }
  const maxN = Math.floor(tw / 1.3); if (trace.length > maxN) trace.splice(0, trace.length - maxN);
  g.fillStyle = '#05080a'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#3cff7a'; g.lineWidth = 1.5; g.beginPath();
  const mid = H * 0.5; trace.forEach((y, i) => { const x = i * 1.3, yy = mid - y * H * 0.32; i ? g.lineTo(x, yy) : g.moveTo(x, yy); }); g.stroke();
  g.fillStyle = '#3cff7a'; g.font = '600 11px system-ui'; g.fillText('II' + (v.rh === 'af' ? '  AF' : '') + (K > 5.5 ? '  peaked T' : K < 3.3 ? '  U waves' : '') + (Ca < 2.0 ? '  long QT' : Ca > 2.9 ? '  short QT' : ''), 6, 14);
  // numbers
  const x0 = tw + 6, cells = [['HR', Math.round(hr), '#3cff7a', v.hr > 110 || v.hr < 50], ['BP', `${Math.round(v.sbp)}/${Math.round(v.dbp)}`, '#ff6a6a', v.sbp < 90 || v.sbp > 180], ['SpO2', Math.round(v.spo2), '#5ad8ff', v.spo2 < 92], ['T °F', ((v.t ?? 37) * 1.8 + 32).toFixed(1), '#e0e0e0', v.t > 38.3 || v.t < 35],
    ['Glu', Math.round(v.glu), '#ffd166', v.glu < 70 || v.glu > 250], ['Na', Math.round(v.na), '#c9b3ff', v.na < 133 || v.na > 147], ['K', v.k.toFixed(1), '#ffa04a', v.k < 3.5 || v.k > 5.5], ['Ca', v.ca.toFixed(1), '#9fe6f4', v.ca < 8.4 || v.ca > 10.8]];
  const cols = wide ? 4 : 2, rows = Math.ceil(cells.length / cols), cw = nw / cols, ch = H / rows;
  cells.forEach(([nm, val, c, bad], i) => { const cx = x0 + (i % cols) * cw, cy = Math.floor(i / cols) * ch; g.fillStyle = bad && (S.t * 2 % 2 < 1.3) ? '#ff5a46' : c; g.font = '600 10.5px system-ui'; g.fillText(nm, cx + 4, cy + 13); const fs = Math.min(30, ch * 0.42, cw * 0.24); g.font = `700 ${fs}px system-ui`; g.fillText(val, cx + 4, Math.min(cy + ch - 8, cy + 20 + fs)); });
  const al = $('#alarm'), bad = [];
  if (v.k > 6) bad.push('K ' + v.k.toFixed(1)); if (v.k < 3) bad.push('K ' + v.k.toFixed(1)); if (v.glu < 54) bad.push('Glucose ' + Math.round(v.glu)); if (v.sbp < 85) bad.push('BP ' + Math.round(v.sbp)); if (v.na < 125 || v.na > 155) bad.push('Na ' + Math.round(v.na)); if (v.t > 39.5) bad.push('T ' + v.t.toFixed(1));
  const am = bad.join(' · '), ac = bad.length ? 'on hi' : ''; if (al.textContent !== am) al.textContent = am; if (al.className !== ac) al.className = ac;
});

// ---------------- review questions ----------------
function genQs() {
  // lab-pattern questions from every axis pattern: "which diagnosis fits these labs?"
  const out = [];
  for (const a of AXES) { const keys = Object.keys(a.pats).filter(k => k !== 'normal'); for (const k of keys) { const p = a.pats[k]; const wrong = keys.filter(x => x !== k).sort(() => Math.random() - 0.5).slice(0, 3).map(x => [a.pats[x].n, `There you would expect other numbers: ${a.pats[x].lab.map(l => l[0] + ' ' + l[1]).join('; ')}.`]);
    for (const f of [['Normal', 'At least one of these values is outside its normal range.'], ['Lab error', 'The values fit each other and one pattern, which makes a mistake in the lab unlikely.'], ['Assay interference', 'Interference usually gives one odd value that fits neither the others nor the patient. Here they fit each other.']]) if (wrong.length < 3) wrong.push(f);
    out.push({t:'Lab patterns', q:`${a.n}: ${p.lab.map(l => l[0] + ' ' + l[1]).join('; ')}. Which fits best?`, a:[p.n, ...wrong.map(w => w[0])], ww:wrong.map(w => w[1]), why:p.why || ''}); } }
  for (const c of CASES) if (c.tx?.steps?.length > 1) { const s = c.tx.steps[1], right = TX[s.tx[0]].n; const harm = Object.keys(c.tx.harm || {}).filter(k => TX[k] && !c.tx.harm[k].ok); const pool = [...harm, ...Object.keys(TX).sort(() => Math.random() - 0.5)].filter(k => !c.tx.steps.some(st => st.tx.some(x => TX[x].n === TX[k].n))); const seen = new Set(), wrong = pool.filter(k => !seen.has(TX[k].n) && seen.add(TX[k].n)).slice(0, 3);
    if (wrong.length === 3) out.push({t:'Cases', q:`${c.who}: ${c.n}. After the first checks, which is the best next step?`, a:[right, ...wrong.map(k => TX[k].n)], ww:wrong.map(k => c.tx.harm?.[k]?.msg || `It has its place in other patients, not as the next step here. What it does: ${TX[k].w}`), why:s.why}); }
  return out;
}
let QZ = null;
// ---------------- cell close-ups ----------------
const SCENE_RIMG = {beta:['insulinoma'], insact:['acanthosis', 'necrobiosis'], dka:[], alpha:['insulinoma'], thyfol:['ptc_hist', 'scint_toxic', 'goiter', 'hashi_us'], t3act:['myx_echo', 'pretibial'],
  adrcort:['cah', 'adrenal_adenoma', 'cushing_face'], cortact:['addison', 'striae'], aldo:['conn'], adh:['cdi_mri', 'sclc_ct'], chrom:['pheo', 'paraganglioma'], pth:['sestamibi', 'brown_tumor', 'salt_pepper'], pit:['pit_adenoma', 'sheehan_mri', 'apoplexy']};
function cellImgs(k) {
  const sc = SCENES[k], out = [];
  for (const key of sc.img || []) { const i = CIMG[key]; if (i) out.push(`<figure class="cimg"><img src="${i.src}" alt="${esc(i.cap)}" loading="lazy"><figcaption>${esc(i.cap)}. <a href="${i.page}" target="_blank" rel="noopener">${esc(i.credit)}</a></figcaption></figure>`); }
  const rest = imgHTML((SCENE_RIMG[k] || []).filter(x => IMG[x]));
  return [out.length ? '<h3>Under the microscope</h3>' + out.join('') : '', rest ? '<h3>In real patients</h3>' + rest : ''];
}
function openCell(k, o = {}) {
  const sc = SCENES[k]; if (!sc) return;
  const eb = popup('popC', sc.n); document.getElementById('popC').classList.toggle('half', !!o.compact);
  if (UI.cell?.k === k && o.drug && UI.cell.m && eb.querySelector('.ca')) { UI.cell.m.setDrug(o.drug); const f = eb.querySelector('.cafrom'); if (f && o.from) f.textContent = 'Treatment given: ' + o.from + '. Watch the cell react.'; return; }
  eb.innerHTML = `${o.from ? `<div class="note ok cafrom">Treatment given: ${esc(o.from)}. Watch the cell react.</div>` : ''}<p class="small" style="margin:2px 0 6px">${esc(sc.where)}</p><div class="cahost"></div>`;
  const m = mountScene(eb.querySelector('.cahost'), sc, {imgs:cellImgs(k), drug:o.drug, compact:o.compact, autoplay:!o.drug});
  UI.cell = {k, m};
}
function wireCells(el) { for (const b of el.querySelectorAll('[data-cell]')) b.onclick = e => { e.preventDefault(); openCell(b.dataset.cell); }; }
function buildCells() {
  const host = $('#p-cell');
  host.innerHTML = `<h2>Cells</h2><p class="small">Animated close-ups of what the cells are doing, step by step: hormones binding receptors, channels opening, granules releasing, molecules moving. Each one has drugs and diseases you can switch on to watch the cell react, plus key facts and real microscope and patient images.</p>
    <input type="search" id="cls" placeholder="Search e.g. insulin, potassium, iodine, ADH…" aria-label="Search cell close-ups"><div id="cellist"></div>`;
  const draw = q => {
    $('#cellist').innerHTML = SCENE_GROUPS.map(g => {
      const l = Object.entries(SCENES).filter(([k, s]) => s.group === g && (!q || SMARTFIND.test(q, JSON.stringify([s.n, s.where, s.steps.map(x => x.t + x.d), Object.values(s.drugs || {}).map(d => d.n)]))));
      return l.length ? `<details class="grp" open><summary>${esc(g)} (${l.length})</summary><div class="list">${l.map(([k, s]) => `<button class="btn" data-cell="${k}">${esc(s.n)}<small>${esc(s.where)} · ${s.steps.length} steps · ${Object.keys(s.drugs || {}).length} drugs and diseases</small></button>`).join('')}</div></details>` : '';
    }).join('') || '<p class="small">Nothing matches.</p>';
    wireCells($('#cellist'));
  };
  $('#cls').oninput = () => draw($('#cls').value.trim().toLowerCase()); draw('');
}
window.__endo.openCell = (k, o) => openCell(k, o || {});

// ---------------- no emoji in the side panel and info boxes ----------------
const EMO = /(?:[\u{1F000}-\u{1FAFF}]|[☀-➿⭐⭕⌚-⏿])️?\s?/gu;
const KEEP = new Set(['✓', '✗', '✕', '✖', '♀', '♂', '⏸']);
function stripEmoji(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const t = n.nodeValue; if (!t) continue; const u = t.replace(EMO, m => KEEP.has(m[0]) ? m : ''); if (u !== t) n.nodeValue = u; }
}
// 2026-12-21: the side menu keeps its icons (🎯 Treat, 🎬 Step by step, 📋 case tab) so it reads like every other simulator; only the info boxes stay plain
for (const el of $$('.pop')) { if (!el) continue; stripEmoji(el); new MutationObserver(() => stripEmoji(el)).observe(el, {childList:true, subtree:true, characterData:true}); }

function buildQuiz() {
  const host = $('#p-quiz'); const all = [...QB, ...genQs()]; const topics = [...new Set(all.map(q => q.t))];
  host.innerHTML = `<h2>Questions</h2><p class="small">${all.length} exam-style questions, scored by topic. Every choice gets a reason: why it is not the best answer, or why it is right. The first pick counts, and you can choose again.</p>
    <select id="qt" aria-label="Topic"><option value="">All topics</option>${topics.map(t => `<option>${esc(t)}</option>`).join('')}</select>
    <div class="seg"><button class="btn" data-n="10">10 questions</button><button class="btn" data-n="25">25</button><button class="btn" data-n="999">All</button></div><div id="qbox"></div>`;
  for (const b of host.querySelectorAll('[data-n]')) b.onclick = () => { const t = $('#qt').value; startQuiz(all.filter(q => !t || q.t === t), +b.dataset.n); };
}
function startQuiz(pool, n) {
  const qs = pool.slice().sort(() => Math.random() - 0.5).slice(0, n);
  // spread the correct letter evenly over A-D
  const next = DEAL();
  QZ = {qs:qs.map(q => { const w = q.a.map((_, i) => i).slice(1).sort(() => Math.random() - 0.5), r = next(q.a.length), at = [...w]; at.splice(r, 0, 0); return {...q, o:at.map(i => q.a[i]), y:at.map(i => q.ww?.[i - 1]), r, picks:[]}; }), i:0};
  showQ();
}
function showQ() {
  const box = $('#qbox'), z = QZ;
  const done = z.qs.filter(q => q.picks.length), firstOk = q => q.picks[0] === q.r;
  if (z.i >= z.qs.length) {
    const by = {}, missed = done.filter(q => !firstOk(q)); for (const q of done) { const t = (by[q.t] ||= [0, 0]); t[1]++; if (firstOk(q)) t[0]++; }
    box.innerHTML = `<p class="score">${done.length - missed.length} / ${done.length}</p><table class="hd"><tr><th>Topic</th><th>Score</th></tr>${Object.entries(by).map(([t, [r, n]]) => `<tr><td>${esc(t)}</td><td>${r}/${n}</td></tr>`).join('')}</table>${missed.length ? `<button class="btn go" id="qretry">Retry the ${missed.length} missed</button><h3>Look again at what you missed</h3><div id="qmiss"></div>` : done.length ? '<p>All right at the first try.</p>' : '<p>No questions answered.</p>'}`;
    if (missed.length) QREVIEW($('#qmiss'), missed.map(q => ({topic:q.t, q:q.q, opts:q.o, right:q.r, why:q.why, reason:i => q.y[i], picks:q.picks})));
    $('#qretry')?.addEventListener('click', () => startQuiz(missed, 999)); return;
  }
  // a reason after every pick, Next always there (deal.js QPICK)
  const q = z.qs[z.i], count = () => { $('#qcnt').textContent = `${q.t} · ${z.qs.filter(x => x.picks.length && firstOk(x)).length} right at the first try`; };
  box.innerHTML = `<div class="qmeta"><span>Question ${z.i + 1} of ${z.qs.length}</span><span id="qcnt"></span></div><p><b>${esc(q.q)}</b></p>${q.o.map((o, i) => `<button class="btn qopt" data-i="${i}">${'ABCD'[i]}. ${esc(o)}</button>`).join('')}<div id="qwhy"></div><div class="seg" style="margin-top:8px">${z.i ? '<button class="btn" id="qback">Back</button>' : ''}<button class="btn" id="qnext">${z.i + 1 < z.qs.length ? 'Next' : 'See results'}</button></div>`;
  QPICK({opts:box.querySelectorAll('.qopt'), texts:q.o, right:q.r, why:q.why, reason:i => q.y[i], box:$('#qwhy'), next:$('#qnext'), lit:'go', cls:['right', 'wrong'], done:q.picks, first:() => count()});
  $('#qnext').onclick = () => { z.i++; showQ(); }; if (z.i) $('#qback').onclick = () => { z.i--; showQ(); }; count();
}

// ---------------- about ----------------
function buildAbout() {
  $('#p-about').innerHTML = `<h2>About</h2>
    <p>Real 3D anatomy from <b>BodyParts3D</b> (© The Database Center for Life Science, CC BY-SA 2.1 Japan): skin, skeleton, brain, hypothalamus, pituitary, pineal, thymus, adrenals, pancreas, testes and organs. BodyParts3D has no thyroid, parathyroids or female organs, so these are modeled here from the trachea, larynx, carotids and pelvis at real proportions; the hypothalamic nuclei, thyroid vessels, recurrent laryngeal nerves, adrenal veins and pituitary stalk are drawn from standard anatomy.</p>
    <p>Clinical images are from open-access articles (NLM Open-i / PubMed Central, CC BY) with the source under each picture.</p>
    <p>Content checked against standard physiology and endocrinology references and current guidance (ADA/JBDS DKA and HHS, Endocrine Society adrenal insufficiency, primary aldosteronism and incidentaloma, ATA thyroid storm and hyperthyroidism, Surviving Sepsis 2026, European hyponatremia guidance). Doses are typical adult teaching doses: always follow local protocols.</p>
    <h3>How to use</h3><ul><li>Explore: tap anything; info boxes can be dragged and resized.</li><li>Hormones: watch each hormone travel to its targets.</li><li>Cells: animated, step-by-step close-ups of what cells are doing, with drugs and diseases you can switch on; treatments in Treat open the matching cell view.</li><li>Axes: break a feedback loop and read the labs.</li><li>Cases and Treat: manage ICU and clinic patients; search the treatment list.</li><li>Review: exam-style questions with explanations.</li></ul>
    <p class="small">Teaching model only, not for clinical decisions.</p>`;
}

// ---------------- 🎬 Step by step (shared walkgen.js + casewalk.js): every step animates and moves the 3D view ----------------
{
  const frameFind = (c, i) => { const F = UI.findsCase || []; if (!F.length) return caseView(c); const f = F[i % F.length], p = f.o.userData.part, g = p?.g && GLANDS[p.g] ? p.g : null;
    C.frameParts([{mesh:f.o}], (g && GLANDS[g].view) || c.fx?.dir || [0, 0.1, 1], f.kind === 'les' ? 4 : 2.4); };
  // ---- the model acts out the case: hormone streams and gland states go from normal to what this case does ----
  // Every case names its hormone axis and pattern (c.axis). "What goes wrong" first plays the normal streams, then
  // switches to the case: streams thin out or swell with the real hormone levels and the glands change size and color.
  const ACT = {id:null, phase:'', timer:0};
  const patOf = c => { const a = c.axis ? axisByKey(c.axis[0]) : null, p = a?.pats?.[c.axis[1]]; return a && p ? {a, p} : null; };
  const ancOf = n => S.anchors[n[3]] ? n[3] : anchorFor(n[3]);
  const lvWord = lv => lv <= 0.15 ? 'almost none' : lv < 0.7 ? 'low' : lv <= 1.3 ? 'normal' : lv <= 2 ? 'high' : 'very high';
  const streams = (a, lvOf, fbPos) => { C.clearFlows(); const nodes = Object.fromEntries(a.nodes.map(n => [n[0], n])), links = a.links || a.nodes.slice(0, -1).map((n, i) => [n[0], a.nodes[i + 1][0]]);
    for (const [f, t] of links) { const lv = lvOf(f); if (lv > 0.05) C.addFlow(ancOf(nodes[f]), ancOf(nodes[t]), 0x66e0ff, {rate:clamp(lv / 1.5, 0.1, 1), speed:0.6 + 0.4 * lv}); }
    for (const [f, t] of a.fb || []) { const lv = lvOf(f); if (lv > 0.05) C.addFlow(ancOf(nodes[f]), ancOf(nodes[t]), fbPos ? 0x8aff8a : 0xff6a5a, {neg:true, rate:clamp(lv / 1.5, 0.1, 1), side:1, bend:-1}); } };
  const actPhase = (c, ph) => { if (ACT.id === c.id && ACT.phase === ph) return; ACT.id = c.id; ACT.phase = ph; const X = patOf(c);
    if (ph === 'normal') { C.setState({}); if (X) streams(X.a, () => 1, false); }
    else { C.setState(c.st || {}); if (X) streams(X.a, k => X.p.lv[k] ?? 1, X.p.fbPos); }
    caseView(c, true); };
  const gOf = k => k === 'adrenalR' || k === 'adrenalL' ? 'adrenal' : k === 'kidneyR' || k === 'kidneyL' ? 'kidney' : k;
  // only the glands of this hormone loop and the case's own organs stay solid, so the streams are easy to follow
  const actIso = c => { const X = patOf(c); if (!X) return; const gl = [...new Set([...X.a.nodes.map(n => gOf(n[3])).filter(g => S.glands[g]), ...caseGlands(c)])];
    const I = S.iso || {}, arr = v => (v ? Array.from(v) : []);
    UI.caseView = false; if (gl.length && S.isoOn !== false) C.setIso({g:[...new Set([...arr(I.g), ...gl])], n:arr(I.n), c:arr(I.c), ...(I.mode ? {mode:I.mode} : {})}, UI.outl); if (ACT.phase === 'normal') UI.finds = []; };
  const actFrame = c => { const X = patOf(c); actIso(c);
    const ps = X ? [...new Set(X.a.nodes.map(n => n[3]))].flatMap(g => glandParts(g === 'adrenalR' || g === 'adrenalL' ? 'adrenal' : g === 'kidneyR' || g === 'kidneyL' ? 'kidney' : g)).filter(q => q.mesh && !q.line) : [];
    if (ps.length) C.frameParts(ps, [0.15, 0.08, 1], 1.15); else caseView(c); };
  const actCause = c => { clearTimeout(ACT.timer); ACT.phase = ''; actPhase(c, 'normal'); actFrame(c);
    ACT.timer = setTimeout(() => { if (UI.caseId === c.id) { actPhase(c, 'case'); actIso(c); } }, 3200); };
  const actHold = c => { clearTimeout(ACT.timer); actPhase(c, 'case'); };
  // the cut step (../cutstep.js): the slice view of the gland this case is about (names come with it), or the gland itself cut open
  const CUTV = {pituitary:'sella', hypothal:'sella', pineal:'sella', thyroid:'neckax', parathyroid:'neckax', adrenal:'adrcor', kidney:'adrcor', pancreas:'panax'};
  const cutG = c => { const st = c.st || {}, L = caseGlands(c), g = L.filter(k => st[k]).concat(L).find(k => CUTV[k] || CUT_LEG[k]); return g || null; };
  const cutHere = c => { const g = cutG(c), v = CUTV[g]; if (!g) return; const V3 = C.THREE.Vector3, ctr = o => new C.THREE.Box3().setFromObject(o, true).getCenter(new V3());
    clearTimeout(ACT.timer); ACT.id = null; ACT.phase = ''; C.clearFlows(); C.setState(c.st || {}); caseView(c, true);   // no hormone streams in front of the cut face
    const finds = (UI.finds || []).slice(), les = C.extrasOf().filter(m => m.userData.lesion); let labs = [];
    if (v) { const d = SLICEV[v], i = {sag:0, ax:1, cor:2}[d.ax], L = les.map(m => ({m, p:ctr(m)})).filter(q => d.g.includes(q.m.userData.part?.g) && Math.abs(q.p.getComponent(i) - d.pos) < 4)[0];
      setSliceView(v, L ? L.p.getComponent(i) : undefined); if (L) { UI.calls.unshift({t:L.m.userData.mass.lab || 'The tumor', p:L.p}); if (L.p.toArray().some((x, k) => k !== i && (x < d.box[0][k] || x > d.box[1][k]))) C.frameBox([0, 1, 2].map(k => k === i ? d.box[0][k] : Math.min(d.box[0][k], L.p.getComponent(k) - 1)), [0, 1, 2].map(k => k === i ? d.box[1][k] : Math.max(d.box[1][k], L.p.getComponent(k) + 1)), d.dir, d.pad); }
      labs = UI.calls.map(q => ({t:q.t, p:q.p.toArray(), c:'#8fd0ff'})); }
    else { clearSlice(); isolate([g], []); bestView(g); cutGland(g, 'cor'); UI.finds = finds.length ? finds : null; if (!finds.length) { const p = glandParts(g).find(q => !q.line && q.mesh?.visible); if (p) UI.finds = [{t:GLANDS[g].n.split(' (')[0], o:p.mesh, kind:'gl'}]; } labs = (UI.finds || []).map(f => ({t:f.t, p:ctr(f.o).toArray(), c:'#8fd0ff'})); }
    window.CutStep.show({id:c.id, ax:'y', at:0, p:[0, 0, 0], R:0, labs}); };
  const uncut = () => { if (!window.CutStep?.off()) return false; if (S.cut) cutGland(null); clearSlice(); $('#look').classList.remove('on'); return true; };
  const cutLeave = () => { if (uncut() && UI.caseId) caseView(caseById(UI.caseId)); };
  window.__WALKACT = {
    labels:kind => { if (kind === 'cut') return [];   // the slice view names its own cut face
      const c = caseById(UI.caseId), X = c && patOf(c), out = []; if (!X || kind === 'wide') return out;
      const T3 = window.__X3D.THREE, seen = {};
      for (const n of X.a.nodes) { const lvC = X.p.lv[n[0]] ?? 1, k = ancOf(n), a = S.anchors[k]; if (!a) continue; seen[k] = (seen[k] || 0) + 1; if (out.length >= 5) break;
        out.push({name:n[1], col:() => ACT.phase === 'normal' ? '#7fe0a8' : lvC > 1.3 ? '#ff7a6a' : lvC < 0.7 ? '#6aa8ff' : '#7fe0a8',
          say:() => n[2] + ': ' + (ACT.phase === 'normal' ? 'normal (how it should be)' : lvWord(lvC)),
          at:() => { const v = new T3.Vector3(a[0], a[1], a[2]), r = S.flows[0]?.group.parent; return r ? r.localToWorld(v) : v; }}); }
      return out; },
    stop:() => { clearTimeout(ACT.timer); const c = caseById(UI.caseId); ACT.id = null; ACT.phase = ''; C.clearFlows(); if (c) C.setState(c.st || {}); }};
  const setup = () => {
    if (!window.WalkGen) return setTimeout(setup, 300);
    window.WalkGen.setup({sim:'endocrine', host:'#cbody > h2', current:() => UI.caseId, get:id => caseById(id), pics:c => window.StepScan?.pics([].concat(c.img || []).map(k => IMG[k])),
      norm:c => ({sc:c.sc, title:c.n, story:(c.who ? c.who + '. ' : '') + c.story, v:{hr:c.v?.hr, sbp:c.v?.sbp, dbp:c.v?.dbp, rr:c.v?.rr, spo2:c.v?.spo2, temp:c.v?.t},
        signs:c.signs, find:c.signs, mech:c.path, labs:c.labs || [], pearl:c.pearl,
        dx:(c.labs || []).slice(0, 4).map(([n, v]) => n + ': ' + v),
        tx:(c.tx?.steps || []).map(s => ({n:TX[s.tx[0]]?.n || s.tx[0], why:s.why + (s.tx.length > 1 ? ' At the same step: ' + s.tx.slice(1).map(k => TX[k]?.n || k).join('; ') + '.' : ''), k:s.tx[0]})),
        after:{hr:Math.max(70, (c.v?.hr || 80) + (c.tx?.steps || []).reduce((a, s) => a + (s.eff?.hr || 0), 0)), sbp:Math.min(135, (c.v?.sbp || 120) + (c.tx?.steps || []).reduce((a, s) => a + (s.eff?.sbp || 0), 0))}}),
      tune:(steps, c, raw) => { const g = raw && cutG(raw); if (window.CutStep && g) window.CutStep.add(steps, raw.id, {title:'Cut open: ' + GLANDS[g].n.split(' (')[0].toLowerCase(), d:esc(CUTV[g] ? SLICEV[CUTV[g]].info : CUT_LEG[g]), key:CUTV[g] ? ['gland', 'muscle', 'bone', 'vein'] : ['gland']}); },
      unfollow:cutLeave, close:cutLeave,
      sync:(sy, c) => {
        if (UI.caseId !== c.id) return; if (sy.k === 'cut') { cutHere(c); return; } uncut();
        if (sy.k === 'wide') { UI.caseView = false; C.setIso(null, UI.outl); setView('body'); }
        else if (sy.k === 'cause') actCause(c);
        else if (sy.k === 'find' || sy.k === 'organ') { actHold(c); frameFind(c, sy.k === 'organ' ? 0 : sy.i || 0); }
        else { actHold(c); caseView(c); }
      }});
  };
  setup();
}
