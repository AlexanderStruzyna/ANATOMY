// crosslink.js: "🔗 This patient in other simulators". When a case opens, links appear at the top of the simulator's
// clinical tab to the same condition in the other simulators: a DKA case opens its labs in the blood simulator and the
// endocrine and kidney versions, a sepsis case its lactate and clotting in blood, its lungs and its shock physiology.
// Load after caseindex.js (every simulator's [id, name], built by tools/crosslink/build-index.js):
//   <script src="../caseindex.js?v=360" defer></script><script src="../crosslink.js?v=360" data-sim="heart" defer></script>
// Each simulator calls window.CrossSim.open(caseId) when a case loads (its loadCase / setCase / openScenario).
// Links are found by condition: each CONCEPT is a pattern matched against case names in every simulator; two cases that
// share a concept are linked, best first (most shared concepts), at most 2 per simulator and 8 in all.
// A linked case opens with ?case=<id> (skeletal: #<id>), which every simulator reads on load.
(() => {
  if (window.CrossSim) return;
  const me = document.currentScript || [...document.scripts].find(s => /crosslink\.js/.test(s.src)) || {dataset: {}};
  const HERE = (me.dataset && me.dataset.sim) || (location.pathname.match(/\/([^/]+)\/(index\.html)?$/) || [])[1] || '';
  const SIMS = {'brain-sim': ['🧠', 'Brain'], heart: ['🫀', 'Heart'], lungs: ['🫁', 'Lungs'], renal: ['🫘', 'Kidneys'], blood: ['🧪', 'Blood and labs'],
    'nervous-system': ['⚡', 'Nerves'], vascular: ['🩸', 'Vessels'], digestive: ['🍽️', 'Digestive'], endocrine: ['🦋', 'Endocrine'], musculoskeletal: ['🦴', 'Skeletal'], reproductive: ['🤰', 'Reproductive'], surgery: ['🔪', 'Surgery'], senses: ['👁️', 'Skin, eyes, ENT'], whole: ['🧍', 'Whole patient']};
  // where the links go: the clinical tab, just under the 🔬 / 📝 study buttons
  const PANEL = {'brain-sim': '#p-clin', musculoskeletal: '#pD'};
  const C = (label, re) => [label, re];
  const CONCEPTS = [
    C('DKA', /\bDKA\b|diabetic ketoacidosis/i), C('HHS', /\bHHS\b|hyperosmolar|glucose 1100/i), C('Low glucose', /hypoglyc|insulinoma|sulfonylurea/i),
    C('Septic shock', /septic shock|septic \(|distributive|lactate [59]|oozing from every line|waterhouse|meningococcal sepsis/i),
    C('Sepsis', /sepsis|septic|urosepsis|waterhouse|overwhelming infection|cholangitis|necrotizing fasciitis|neutropenic|empyema|peritonitis|meningococc/i),
    C('High potassium', /hyperkal|potassium [67]\.\d|missed dialysis/i), C('Low potassium', /hypokal|potassium that will not|\bu waves\b|periodic paralysis|gitelman/i),
    C('Low sodium', /hyponat|sodium 1[01]\d|sodium 12[0-9]|\bSIADH\b|potomania|salt wasting|falling sodium/i), C('High sodium', /hypernat|sodium 16\d/i),
    C('Diabetes insipidus', /diabetes insipidus/i), C('High calcium', /hypercalc|calcium 3\.\d|hyperparathyroid|milk-alkali/i), C('Low calcium', /hypocalc|after thyroidectomy/i),
    C('Magnesium', /magnes/i), C('Kidney injury', /\bAKI\b|kidney injury|tubular necrosis|\bATN\b|renal failure|no urine|muddy brown|contrast-associated|cardiorenal|nephropathy/i),
    C('Rhabdomyolysis', /rhabdo|long lie|crush/i), C('Tumor lysis', /tumou?r lysis|first dose/i), C('Refeeding', /refeeding|day 3 of feeding/i),
    C('Thyroid storm', /thyroid storm|thyrotox|atrial fibrillation and agitation/i), C('Myxedema', /myxo?edema|cold, slow/i),
    C('Adrenal crisis', /adrenal (crisis|ha?emorrhage|failure)|addison|missed steroid|sodium 122 and potassium/i), C('Pheochromocytoma', /pha?eochromocytoma/i),
    C('Heart attack', /\bN?STEMI\b|\bACS\b|myocardial infarction|unstable angina|acute coronary|troponin|wellens|de winter|after (large )?(anterior )?MI\b|after MI/i),
    C('Cardiogenic shock', /cardiogenic shock/i), C('Bleeding shock', /ha?emorrhagic shock|massive transfusion|hypovola?emic shock|pelvic fracture ha?emorrhage|class III/i),
    C('Pulmonary embolism', /pulmonary embol|\bPE\b|long flight|normal chest film/i), C('DVT', /\bDVT\b|deep vein thrombosis|iliofemoral|phlegmasia|effort thrombosis|may.thurner/i),
    C('Aortic dissection', /aortic dissection|type [AB] (aortic )?dissection|intramural ha?ematoma/i), C('Aortic aneurysm', /\bAAA\b|aortic aneurysm/i),
    C('Ischemic stroke', /stroke|\bM[12]\b.*occlusion|MCA|\bLVO\b|basilar artery occlusion|carotid T occlusion|lacunar|wallenberg|lateral medullary/i),
    C('Subarachnoid bleed', /subarachnoid|\bSAH\b|(acom|pcom|mca|basilar tip|berry) aneurysm|(cerebral|brain|posterior) vasospasm|vasospasm,? day|delayed cerebral isch/i),
    C('Brain bleed', /\bICH\b|intracerebral|putaminal|lobar (ICH|ha?emorrhage)|thalamic ich|cerebellar (ich|ha?emorrhage)|pontine ha?emorrhage/i),
    C('Subdural or epidural', /subdural|^(?!.*(spinal|spine|lumbar)).*epidural ha?ematoma|middle meningeal|lucid interval/i), C('Venous sinus thrombosis', /sinus thrombosis|cerebral venous|cortical vein thrombosis/i),
    C('Head injury', /head injury|\bTBI\b|diffuse axonal|skull fracture|contusion.*apixaban|coup and contrecoup|INR 6/i),
    C('Front-of-brain stroke', /\b(M1|M2|MCA|ICA|ACA|A2|carotid (T|occlusion|stenosis|dissection|web|endarterectomy)|anterior choroidal|lenticulostriate|broca|gerstmann|neglect|tandem)\b/i), C('Back-of-brain stroke', /\b(basilar|vertebral|PCA|P1|P2|PICA|AICA|SCA|wallenberg|lateral medullary|thalam\w*|percheron|locked-in|cerebell\w*|calcarine|pons|pontine|midbrain|weber)\b/i),
    C('Raised ICP', /^(?!.*dis[ck] herniation).*herniation|raised ICP|cerebral o?edema|hydrocephalus/i),
    C('Spinal cord injury', /spinal cord injury|cord syndrome|complete injury|neurogenic shock|autonomic dysreflexia|spinal cord isch/i), C('Cauda equina', /cauda equina|conus medullaris/i),
    C('Guillain-Barré', /guillain|miller fisher/i), C('Myasthenia', /myasthen/i), C('Anaphylaxis', /anaphyla/i), C('Tamponade', /tamponade|pericardial effusion/i),
    C('Endocarditis', /endocarditis|new murmur|septic emboli|mycotic/i), C('Atrial fibrillation', /atrial fibrillation|\bAF\b|embolic showers/i),
    C('Heart failure', /heart failure|pulmonary o?edema|cardiomyopathy|\bSCAPE\b|swollen ankles|lying flat/i), C('Pneumonia', /pneumonia|chest infection|legionella/i),
    C('ARDS', /\bARDS\b|acute lung injury|TRALI/i), C('COPD', /\bCOPD\b|retainer|high-flow oxygen/i), C('Asthma', /asthma/i), C('Pneumothorax', /pneumothorax/i), C('Hemothorax', /ha?emothorax/i),
    C('GI bleed', /GI bleed|variceal|ulcer bleed|bleeding .*ulcer|black stools|mela?ena|mallory|dieulafoy|diverticular bleed|ha?ematemesis|slow GI blood loss|aorto-?enteric|herald bleed/i),
    C('Liver failure', /cirrhosis|liver failure|hepatic encephalopathy|hepatorenal|ascites|transaminases in the thousands|shock liver|ischa?emic hepatitis|alcohol(ic|-associated) hepatitis|acetaminophen|acetaminophen/i),
    C('Pancreatitis', /pancreatitis/i), C('Biliary', /cholangitis|cholecyst|gallstone|bile duct stone|biliary colic/i), C('Mesenteric ischemia', /mesenteric isch|SMA embol/i),
    C('Abdominal compartment', /abdominal compartment/i), C('Limb compartment', /^(?!.*abdominal).*compartment syndrome/i), C('Pelvic fracture', /pelvic fracture|pelvis fracture|bladder rupture/i),
    C('Fat embolism', /fat embol|femur fracture|femoral shaft/i), C('Pre-eclampsia', /eclampsia|\bHELLP\b|epigastric pain at|34 weeks pregnant with epigastric/i),
    C('Postpartum bleeding', /postpartum ha?emorrhage|\bPPH\b/i), C('Pregnancy', /pregnan|peripartum|postpartum|fatty liver of pregnancy|\d\d weeks\b/i), C('Ectopic', /ectopic/i),
    C('HIT', /\bHIT\b|heparin-induced|platelets halved/i), C('DIC', /\bDIC\b|disseminated intravascular|oozing from every line|coagulopathy/i),
    C('TTP or HUS', /\bTTP\b|\bHUS\b|ha?emolytic ura?emic|thrombotic thrombocytopenic|anemia and confusion|then no urine|O157/i), C('Sickle cell', /sickle/i),
    C('Transfusion reaction', /transfusion|\bTRALI\b|\bTACO\b|two units|after plasma/i), C('Anticoagulant bleeding', /warfarin|apixaban|dabigatran|rivaroxaban|\bINR\b|thrombolysis/i),
    C('Lactic acidosis', /lactic|lactate|metformin/i), C('Toxic alcohol', /ethylene glycol|methanol|osmolar gap/i), C('Salicylate', /salicylate/i), C('Lithium', /lithium/i), C('Digoxin', /digoxin/i),
    C('Hypothermia', /hypotherm|frostbite/i), C('Cardiac arrest', /cardiac arrest|after ROSC|return of circulation|\barrest\b|asystole|pulseless/i), C('Meningitis', /meningitis|meningococc/i),
    C('Myeloma', /myeloma|paraprotein|protein gap/i), C('Leukemia', /leuka?emia|blasts|white count 180|lymphocytes of 95/i), C('Iron deficiency', /iron deficiency|slow GI blood loss/i),
    C('B12 deficiency', /\bB12\b|macrocytic|subacute combined|numb feet/i), C('Lupus', /lupus/i), C('Vasculitis', /vasculitis|\bANCA\b|anti-GBM|goodpasture|giant cell|takayasu|alveolar ha?emorrhage/i),
    C('Smoke and CO', /smoke inhalation|carbon monoxide|cyanide/i), C('Hypertensive emergency', /hypertensive emergency|malignant hypertension|scleroderma renal/i),
    C('Pituitary', /pituitary|sheehan|prolactinoma|acromegaly|hypophysitis/i), C('Cushing', /cushing/i), C('ALS', /amyotrophic|\bALS\b/i), C('Botulism', /botulism/i),
    C('Spinal epidural', /spinal epidural/i), C('Artery dissection', /carotid (artery )?dissection|vertebral (artery )?dissection/i),
    C('Kidney stone', /kidney stone|renal colic|ureteric stone|staghorn|calculus|uric acid stone/i), C('Urine infection', /pyelonephritis|\bUTI\b|urosepsis|prostatitis/i),
    C('Hemolysis', /ha?emoly|dark urine|G6PD|jaundice and ana?emia/i), C('Thrombocytopenia', /platelets of|platelet count of|\bITP\b|petechiae/i),
    C('Vomiting and alkalosis', /metabolic alkalosis|vomiting for a week|pyloric|gastric outlet/i), C('Burns', /\bburns?\b/i), C('Opioid', /opioid/i),
    C('Hyperthyroid', /graves|hyperthyroid/i), C('Hypothyroid', /hashimoto|hypothyroid/i), C('Diabetes', /diabet(es|ic)(?! insipidus)/i)
  ];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const conceptsOf = name => CONCEPTS.filter(([, re]) => re.test(name)).map(c => c[0]);
  let CC = null;   // concepts of every case, worked out once
  function all() {
    if (CC) return CC;
    CC = []; const I = window.CASEINDEX || {};
    for (const s in I) for (const [id, n] of I[s]) { const c = conceptsOf(n); if (c.length) CC.push({s, id, n, c}); }
    return CC;
  }
  function links(id, name) {
    const I = window.CASEINDEX || {}, mine = I[HERE] || [];
    if (!name) { const e = mine.find(x => x[0] === String(id)); name = e && e[1]; }
    if (!name) return {name: '', items: [], cs: []};
    const cs = conceptsOf(name); if (!cs.length) return {name, items: [], cs};
    // weight: rarer concepts count more than broad ones (pregnancy, sepsis, anticoagulant)
    const BROAD = new Set(['Pregnancy', 'Sepsis', 'Anticoagulant bleeding', 'Diabetes', 'Kidney injury', 'Heart failure', 'Cardiac arrest', 'Raised ICP']);
    const words = t => new Set((String(t).toLowerCase().match(/[a-z0-9]{4,}/g) || []).filter(x => !/^(with|from|after|that|this|into|left|right|acute|severe|patient|case)$/.test(x)));
    const nw = words(name), hits = [];
    for (const e of all()) {
      if (e.s === HERE) continue;
      const sh = e.c.filter(c => cs.includes(c)); if (!sh.length) continue;
      if ((cs.includes('Front-of-brain stroke') && e.c.includes('Back-of-brain stroke') && !e.c.includes('Front-of-brain stroke')) || (cs.includes('Back-of-brain stroke') && e.c.includes('Front-of-brain stroke') && !e.c.includes('Back-of-brain stroke'))) continue;   // a left MCA stroke is not a basilar one
      let w = sh.reduce((a, c) => a + (BROAD.has(c) ? 1 : 3), 0) - 0.15 * Math.max(0, e.c.length - sh.length);
      if (cs.includes('Sepsis') && e.c.includes('Septic shock')) w += 0.5;
      const ew = words(e.n); for (const x of nw) if (ew.has(x)) w += 0.3;   // shared words (warfarin, MCA, LAD) break ties
      hits.push(Object.assign({w, sh}, e));
    }
    hits.sort((a, b) => b.w - a.w || a.n.length - b.n.length);
    // a specific match (DKA, PE, thyroid storm) beats one that only shares a broad word (diabetes, sepsis)
    const strong = hits.filter(h => h.sh.some(c => !BROAD.has(c)));
    if (strong.length >= 3) hits.splice(0, hits.length, ...strong);
    // best per simulator first so the list spans simulators, then second-best ones; blood (labs) leads its tier
    const per = {}, out = [];
    for (const h of hits) { per[h.s] = per[h.s] || []; if (per[h.s].length < 2) per[h.s].push(h); }
    const tier = i => Object.values(per).map(l => l[i]).filter(Boolean).sort((a, b) => (b.s === 'blood') - (a.s === 'blood') || b.w - a.w);
    out.push(...tier(0), ...tier(1));
    return {name, cs, items: out.slice(0, 8)};
  }
  const url = h => h.s === 'musculoskeletal' ? `../${h.s}/index.html#${encodeURIComponent(h.id)}` : `../${h.s}/index.html?case=${encodeURIComponent(h.id)}`;

  const css = `.xsim{margin:0 0 10px;padding:8px 10px 6px;border:1px solid #3a5566;border-radius:10px;background:#0e1a22;font:13.5px/1.35 system-ui,-apple-system,sans-serif;color:#e6eef4}
.xsim>b{display:block;font-size:13px;color:#7fd6e8;margin-bottom:4px}.xsim>b small{color:#9fb3c2;font-weight:400}
.xsim .xl{display:flex;flex-wrap:wrap;gap:5px}.xsim a{display:inline-flex;gap:5px;align-items:center;max-width:100%;padding:5px 9px;border-radius:14px;border:1px solid #2bc4e0;background:#10202a;color:#e6eef4;text-decoration:none;font-size:13px;line-height:1.3}
.xsim a:hover{background:#163244}.xsim a.lab{border-color:#f0b54a;background:#2a2212}.xsim a span{overflow-wrap:anywhere}.xsim a em{font-style:normal;color:#9fb3c2}
.xsim .xh{display:flex;align-items:center;gap:6px}.xsim .xh b{flex:1;font-size:13px;color:#7fd6e8}.xsim .xh button{background:none;border:0;color:#9fb3c2;font-size:15px;cursor:pointer;padding:2px 6px}`;
  let box = null, cur = null, panel = null, mo = null;
  function place() {
    if (!box) return;
    panel = document.querySelector(PANEL[HERE] || '#p-cases'); if (!panel) return;
    if (window.__cxHome) { const home = window.__cxHome(panel); if (box.parentElement !== home) home.appendChild(box); }   // one row under the case name (ddx.js)
    else { const dock = panel.querySelector(':scope > .sdock'), after = dock || null;
      if (box.parentElement !== panel || (after ? box.previousElementSibling !== after : panel.firstElementChild !== box)) { if (after) after.after(box); else panel.prepend(box); } }
    if (!mo) { mo = new MutationObserver(() => { clearTimeout(place._t); place._t = setTimeout(place, 60); }); mo.observe(panel, {childList: true, subtree: true}); }
  }
  function render(r) {
    if (!document.getElementById('xsimcss')) { const st = document.createElement('style'); st.id = 'xsimcss'; st.textContent = css; document.head.appendChild(st); }
    if (!r.items.length) { if (box) box.remove(); box = null; return; }
    if (!box) { box = document.createElement('div'); box.className = 'xsim'; box.setAttribute('aria-label', 'This patient in other simulators'); }
    box.innerHTML = `<div class="xh"><b>🔗 <span class="lg">This patient in other simulators</span><span class="sh" hidden>Other simulators</span> <small>(${esc(r.cs.slice(0, 3).join(', '))})</small></b><button type="button" aria-label="Hide these links" title="Hide">✕</button></div><div class="xl">` +
      r.items.map(h => { const [ic, nm] = SIMS[h.s] || ['', h.s];
        return `<a href="${esc(url(h))}" class="${h.s === 'blood' ? 'lab' : ''}" title="Open this case in the ${esc(nm)} simulator"><span>${ic} <em>${esc(h.s === 'blood' ? 'Labs' : nm)}:</em> ${esc(h.n)}</span></a>`; }).join('') + '</div>';
    box.querySelector('.xh button').onclick = () => { box.remove(); box = null; };
    place();
  }
  window.CrossSim = {
    open(id, name) { cur = id; if (id == null) { if (box) box.remove(); box = null; return; } if (window.RealScan && !window.RealScan.ready) try { window.RealScan.load(); } catch (e) {}   // a case may show a real scan: fetch it now
      try { render(links(id, name)); } catch (e) { console.warn('[crosslink]', e); } },
    links, conceptsOf, CONCEPTS
  };
})();
