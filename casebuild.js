// casebuild.js: "🧱 Build a case" in every simulator's Cases tab (a fold-out section, not a pop-up).
// The person picks or simply DESCRIBES a patient in loose words ("72M 2 days after L carotid endart, staples, neck
// swelling, on eliquis"); the reader fills the form, marks what it understood and what it had to assume, and offers
// "did you mean" choices for words it could not place. Build then makes a case in the simulator's own case format and
// opens it like any other case, so the 3D model, Step by step, the monitor and the treatments all follow it.
// Under the case name a box shows what was worked out FROM the build: imaging reports (CT, X-ray, MRI, ultrasound...),
// a cutaway drawing of exactly this build, and what this particular patient changes.
//
// Each simulator supplies two things:
//   1. <sim>/buildkit.js, a plain script that sets window.CASEBUILD_KIT = {
//        title, intro, examples: ['loose description', ...],
//        fields(spec) -> [{k, n, type: 'pick' | 'multi' | 'range' | 'find', opts: [{v, n, al: [...], d, not}], min, max, step,
//                          fmt(v), rx: [RegExp], words: [[value, 'a|b|c']], hint, def, when}]   (may depend on spec)
//        name(spec, pt) -> case title,
//        make(spec, pt, H) -> the case object in that simulator's format (H = helpers: who(pt), has(pt, k), seed...),
//        reports(spec, pt, H) -> [{k, n, tech, find: [...], imp: [...], draw(ctx, W, H)}],
//        cut(spec, pt, H) -> {n, draw(ctx, W, H), marks: [{x, y, n, d}], note},
//        notes(spec, pt, H) -> [[label, text]] extra "this patient" lines }
//   2. in its ui.js: window.__simBuild = {put(caseObject), load(id)}   (put replaces an earlier built case)
// Load: <script src="buildkit.js?v=1" defer></script><script src="../casebuild.js?v=1" data-sim="vascular" data-pane="#p-cases" defer></script>
// Links: ?build=<k:v~k:v> rebuilds the same case (🔗 Copy link). window.CaseBuild = {parse, build, open, spec}.
(() => {
  if (window.CaseBuild) return;
  const me = document.currentScript || {dataset: {}};
  const SIM = me.dataset.sim || '', PANE = me.dataset.pane || '#p-cases', BEFORE = me.dataset.before || '';
  const SF = window.SMARTFIND;
  const KIT = () => window.CASEBUILD_KIT;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const $ = (s, r) => (r || document).querySelector(s);

  // ------------------------------------------------------------------ the patient (the same in every simulator)
  const COND = [
    {k: 'htn', n: 'High blood pressure', t: 'high blood pressure', al: ['hypertension', 'htn', 'hypertensive']},
    {k: 'dm', n: 'Diabetes', t: 'diabetes', al: ['diabetic', 'dm', 't2dm', 'dm2', 'type 2 diabetes', 'iddm', 'niddm'],
      d: 'Wounds heal more slowly and infect more often. Nerve damage can hide pain, so a quiet exam reassures less. Keep glucose 140 to 180 mg/dL in hospital.'},
    {k: 'ckd', n: 'Chronic kidney disease', t: 'chronic kidney disease', al: ['ckd', 'kidney disease', 'renal insufficiency', 'renal failure', 'bad kidneys', 'ckd3', 'ckd4'],
      d: 'Iodinated contrast is weighed against the need: never delay a life-saving scan for the creatinine. Gadolinium only with a group II agent when eGFR is under 30. Renally cleared drugs need new doses (enoxaparin, many antibiotics, gabapentin).'},
    {k: 'hd', n: 'On dialysis', t: 'kidney failure on dialysis', al: ['dialysis', 'esrd', 'eskd', 'hemodialysis', 'hd patient', 'peritoneal dialysis'],
      d: 'Protect the fistula arm: no blood pressure cuff, no needles. Uremia makes platelets work poorly, so wounds ooze. Potassium and fluid have no way out between sessions.'},
    {k: 'doac', n: 'On apixaban or rivaroxaban', t: 'on apixaban', on: 1, al: ['apixaban', 'eliquis', 'rivaroxaban', 'xarelto', 'doac', 'noac', 'blood thinner', 'blood thinners', 'anticoagulated', 'anticoagulation', 'anticoagulant'],
      d: 'The time of the last dose matters more than any lab test. For life-threatening bleeding give 4-factor prothrombin complex concentrate. Before an operation the drug is usually held 1 to 2 days, longer with poor kidneys.'},
    {k: 'warf', n: 'On warfarin', t: 'on warfarin', on: 1, al: ['warfarin', 'coumadin', 'jantoven'],
      d: 'Check the INR first. For major bleeding give vitamin K 10 mg IV and 4-factor prothrombin complex concentrate; vitamin K alone takes hours.'},
    {k: 'ap', n: 'On aspirin and clopidogrel', t: 'on aspirin and clopidogrel', on: 1, al: ['clopidogrel', 'plavix', 'dual antiplatelet', 'dapt', 'ticagrelor', 'brilinta', 'prasugrel', 'antiplatelets'],
      d: 'More bleeding from wounds and puncture sites, and no drug reverses it quickly. After a recent stent do not stop both drugs without the cardiologist.'},
    {k: 'smoke', n: 'Smoker', t: 'a heavy smoker', al: ['smoker', 'smokes', 'smoking', 'tobacco', 'pack year', 'pack years', 'ppd'],
      d: 'Smoking narrows small vessels and starves wounds of oxygen: more wound breakdown, graft failure and chest infection. Stopping is the single most useful treatment for artery disease.'},
    {k: 'obese', n: 'Obesity', t: 'obesity', al: ['obese', 'obesity', 'morbidly obese', 'high bmi', 'bmi 35', 'bmi 40', 'bmi 45'],
      d: 'Thick fat has a poor blood supply: more wound infection, fluid collections and wound separation. Ultrasound sees less; weight-based doses need care.'},
    {k: 'preg', n: 'Pregnant', t: 'pregnant', sex: 'F', al: ['pregnant', 'pregnancy', 'gravid', 'weeks gestation', 'weeks pregnant', 'g2p1', 'g1p0'],
      d: 'Ultrasound first, then MRI without gadolinium; CT when life is at risk. Tilt to the left after 20 weeks. Low molecular weight heparin is the blood thinner of choice: warfarin and the newer tablets cross the placenta.'},
    {k: 'asthma', n: 'Asthma', t: 'asthma', al: ['asthma', 'asthmatic', 'reactive airways', 'uses an inhaler'],
      d: 'Avoid drugs that tighten the airways: non-selective beta blockers (labetalol, propranolol), carboprost, and aspirin or anti-inflammatory painkillers in those sensitive to them. Ask about inhaler use and recent attacks before sedation or an operation.'},
    {k: 'copd', n: 'COPD', t: 'COPD', al: ['copd', 'emphysema', 'chronic bronchitis', 'home oxygen'],
      d: 'Less breathing reserve under sedation and after an operation. Oxygen target 88 to 92% when carbon dioxide is retained.'},
    {k: 'hf', n: 'Heart failure', t: 'heart failure', al: ['heart failure', 'chf', 'hfref', 'low ef', 'cardiomyopathy', 'ef 20', 'ef 25', 'ef 30'],
      d: 'Fluid is given in small tested amounts. Low output makes every wound and graft heal worse, and swelling may be the heart, not the limb.'},
    {k: 'cad', n: 'Coronary artery disease', t: 'coronary artery disease', al: ['cad', 'coronary disease', 'prior mi', 'previous heart attack', 'cabg', 'stents'],
      d: 'Artery disease in one bed means artery disease in the others: heart attack is the commonest cause of death after vascular surgery.'},
    {k: 'af', n: 'Atrial fibrillation', t: 'atrial fibrillation', al: ['atrial fibrillation', 'afib', 'a fib', 'af', 'a-fib', 'irregular heartbeat'],
      d: 'A clot from the left atrial appendage is the usual source of a sudden blocked artery in the brain, gut or limb.'},
    {k: 'immuno', n: 'Immunosuppressed', t: 'immunosuppressed (long-term prednisone)', al: ['immunosuppressed', 'immunocompromised', 'steroids', 'prednisone', 'transplant', 'chemotherapy', 'chemo', 'neutropenic'],
      d: 'Infection shows fewer signs: little fever, little pus, a normal white count. Steroids thin the skin and slow healing; a long course needs stress-dose cover in serious illness.'},
    {k: 'cirr', n: 'Cirrhosis', t: 'cirrhosis', al: ['cirrhosis', 'cirrhotic', 'liver disease', 'liver failure', 'alcoholic liver'],
      d: 'The INR does not tell the bleeding risk here: clotting and bleeding are both disturbed. Low platelets, low albumin and fluid in the belly complicate every procedure.'},
    {k: 'ca', n: 'Active cancer', t: 'active cancer', al: ['cancer', 'malignancy', 'metastatic', 'mets', 'oncology'],
      d: 'Cancer makes blood clot: several times the risk of vein clots, and clots that return on treatment.'},
    {k: 'frail', n: 'Frail', t: 'frailty (needs help with daily tasks)', al: ['frail', 'frailty', 'nursing home', 'bedbound', 'bed bound', 'dementia', 'debilitated'],
      d: 'Frailty predicts death and loss of independence after surgery better than age. Delirium is common: glasses, hearing aids, sleep, family, few sedatives.'},
  ];
  const CK = Object.fromEntries(COND.map(c => [c.k, c]));
  const JOBS = {M: ['retired bus driver', 'electrician', 'farmer', 'accountant', 'long-haul truck driver', 'chef', 'retired teacher', 'warehouse worker', 'barber', 'software tester', 'fisherman', 'retired machinist', 'taxi driver', 'landscaper'],
    F: ['retired nurse', 'librarian', 'school cook', 'bank teller', 'hairdresser', 'retired seamstress', 'shop owner', 'bus driver', 'florist', 'office cleaner', 'retired postal worker', 'pharmacist', 'child care worker', 'baker'],
    K: ['in grade school', 'in middle school', 'in high school']};
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const listAnd = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
  function who(pt, seed) {
    const a = pt.age, f = pt.sex === 'F';
    const noun = a < 13 ? (f ? 'girl' : 'boy') : a < 18 ? (f ? 'girl' : 'boy') : f ? 'woman' : 'man';
    const jl = a < 18 ? JOBS.K : JOBS[pt.sex], job = a < 6 ? '' : a < 18 ? jl[a < 11 ? 0 : a < 14 ? 1 : 2] : jl[(hash(String(seed || '') + a + pt.sex)) % jl.length];
    const jb = job && a >= 67 && !/^retired/.test(job) ? 'retired ' + job : job;
    const dz = pt.cond.filter(k => CK[k] && !CK[k].on).map(k => CK[k].t), on = pt.cond.filter(k => CK[k] && CK[k].on).map(k => CK[k].t.replace(/^on /, ''));
    return `${a}-year-old ${noun}${jb ? ' (' + jb + ')' : ''}` + (dz.length ? (dz[0] === 'pregnant' && dz.length === 1 ? ', pregnant' : ' with ' + listAnd(dz.map(x => x === 'a heavy smoker' ? 'heavy smoking' : x))) : '') + (on.length ? (dz.length ? ', on ' : ' on ') + listAnd(on) : '');
  }
  const H = {who, listAnd, hash, has: (pt, ...ks) => ks.some(k => pt.cond.includes(k)), bleeder: pt => ['doac', 'warf', 'ap', 'cirr', 'hd'].some(k => pt.cond.includes(k)),
    slowHeal: pt => ['dm', 'smoke', 'obese', 'immuno', 'hd', 'frail'].filter(k => pt.cond.includes(k)), he: pt => pt.sex === 'F' ? 'she' : 'he', his: pt => pt.sex === 'F' ? 'her' : 'his', He: pt => pt.sex === 'F' ? 'She' : 'He', His: pt => pt.sex === 'F' ? 'Her' : 'His',
    cap: s => s.charAt(0).toUpperCase() + s.slice(1), clamp: (x, a, b) => Math.max(a, Math.min(b, x)), lerp: (a, b, t) => a + (b - a) * t, r1: x => Math.round(x * 10) / 10,
    rnd: seed => { let s = hash(String(seed)) || 1; return () => (s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), ((s ^= s >>> 16) >>> 0) / 4294967296); }};

  // drawing helpers shared by every kit's computed pictures (canvas is 640 wide; text on it stays at 20 px or more so that it
  // can still be read when the picture is shown at phone width; names go in the numbered list under the picture)
  const G = {
    bg(c, W, Hh, col) { c.fillStyle = col || '#000'; c.fillRect(0, 0, W, Hh); },
    // grey grain inside a box (ultrasound speckle, X-ray and CT noise); the same seed gives the same picture
    noise(c, x, y, w, h, seed, amp = 40, base = 0, grain = 2) { const r = H.rnd(seed); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
      for (let j = 0; j < h; j += grain) for (let i = 0; i < w; i += grain) { const v = base + r() * amp; c.fillStyle = `rgba(${v | 0},${v | 0},${v | 0},1)`; c.fillRect(x + i, y + j, grain, grain); } c.restore(); },
    grain(c, x, y, w, h, seed, n = 900, a = 0.08) { const r = H.rnd(seed); c.save(); for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${a * r()})`; c.fillRect(x + r() * w, y + r() * h, 2, 2); } c.restore(); },
    text(c, t, x, y, o = {}) { o = {...o, size: (o.size || 20) * (window.innerWidth < 600 ? 1.4 : 1)}; c.save(); c.font = `${o.w || 600} ${o.size || 20}px system-ui,-apple-system,sans-serif`; c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic';
      if (o.plate) { const m = c.measureText(t), pw = m.width + 12, px = o.align === 'center' ? x - pw / 2 : o.align === 'right' ? x - pw + 6 : x - 6; c.fillStyle = o.plate === 1 ? 'rgba(0,0,0,.62)' : o.plate; c.fillRect(px, y - (o.size || 20) - 2, pw, (o.size || 20) + 10); }
      c.fillStyle = o.color || '#e8f1f8'; c.fillText(t, x, y); c.restore(); },
    tag(c, W, t, sub) { G.text(c, t, 12, 28, {size: 21, w: 700, color: '#dff3ff', plate: 1}); if (sub) G.text(c, sub, W - 12, 28, {size: 20, align: 'right', color: '#ffe08a', plate: 1}); },
    ruler(c, x, y, cm, px, col) { c.save(); c.strokeStyle = c.fillStyle = col || '#9fd6ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cm * px, y); for (let i = 0; i <= cm; i++) { c.moveTo(x + i * px, y - (i % 5 ? 5 : 9)); c.lineTo(x + i * px, y + (i % 5 ? 5 : 9)); } c.stroke(); G.text(c, cm + ' cm', x + cm * px + 8, y + 7, {size: 20, color: col || '#9fd6ff'}); c.restore(); },
    calip(c, x1, y1, x2, y2, t) { c.save(); c.strokeStyle = '#7dffb0'; c.setLineDash([5, 4]); c.lineWidth = 2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]);
      for (const [x, y] of [[x1, y1], [x2, y2]]) { c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.moveTo(x, y - 6); c.lineTo(x, y + 6); c.stroke(); } if (t) G.text(c, t, (x1 + x2) / 2 + 10, (y1 + y2) / 2 - 8, {size: 20, color: '#7dffb0', plate: 1}); c.restore(); },
    blob(c, x, y, rx, ry, col, seed, wob = 0.12, rot = 0) { const r = H.rnd(seed || 1), n = 22, ph = [r() * 6, r() * 6, r() * 6]; c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, k = 1 + wob * (Math.sin(a * 2 + ph[0]) * 0.5 + Math.sin(a * 3 + ph[1]) * 0.3 + Math.sin(a * 5 + ph[2]) * 0.2); const px = Math.cos(a) * rx * k, py = Math.sin(a) * ry * k; if (i) c.lineTo(px, py); else c.moveTo(px, py); }
      c.closePath(); if (col) { c.fillStyle = col; c.fill(); } c.restore(); },
    // spectral Doppler strip: kind 'tri' (normal limb artery), 'low' (low resistance, carotid or kidney), 'mono' (damped, beyond a block),
    // 'jet' (fast and turbulent, in a narrowing), 'ven' (vein, moves with breathing), 'none'
    wave(c, x, y, w, h, kind, label) { c.save(); c.fillStyle = '#05080b'; c.fillRect(x, y, w, h); c.strokeStyle = '#2b3d4a'; c.lineWidth = 1; const base = y + h * (kind === 'tri' ? 0.68 : 0.86); c.beginPath(); c.moveTo(x, base); c.lineTo(x + w, base); c.stroke();
      c.strokeStyle = '#f3f6f8'; c.fillStyle = 'rgba(230,236,240,.5)'; c.lineWidth = 2; const beats = 4, bw = w / beats, top = h * (kind === 'tri' ? 0.6 : 0.78);
      const f = t => kind === 'tri' ? (t < 0.16 ? Math.sin(t / 0.16 * Math.PI) : t < 0.3 ? -0.28 * Math.sin((t - 0.16) / 0.14 * Math.PI) : t < 0.46 ? 0.13 * Math.sin((t - 0.3) / 0.16 * Math.PI) : 0)
        : kind === 'low' ? (t < 0.14 ? 0.3 + 0.7 * Math.sin(t / 0.14 * Math.PI / 2) : 0.3 + 0.7 * Math.exp(-(t - 0.14) * 4.2) * (1 - 0.12 * Math.sin((t - 0.14) * 30) * Math.exp(-(t - 0.14) * 12)))
        : kind === 'mono' ? 0.16 + 0.2 * Math.pow(Math.sin(Math.min(1, t / 0.55) * Math.PI), 1.2)
        : kind === 'jet' ? (t < 0.12 ? 0.45 + 0.55 * Math.sin(t / 0.12 * Math.PI / 2) : 0.45 + 0.55 * Math.exp(-(t - 0.12) * 3))
        : kind === 'ven' ? 0.22 + 0.1 * Math.sin(t * Math.PI * 2 / beats) : 0;
      if (kind !== 'none') { c.beginPath(); c.moveTo(x, base); for (let i = 0; i <= w; i += 2) { const t = (i % bw) / bw, tt = kind === 'ven' ? i / w * beats : t; c.lineTo(x + i, base - f(tt) * top); } c.lineTo(x + w, base); if (kind !== 'tri') c.fill(); c.stroke();
        if (kind === 'jet') { const r = H.rnd(7); c.fillStyle = 'rgba(240,244,247,.55)'; for (let i = 0; i < w; i += 3) { const t = (i % bw) / bw; const v = f(t) * top; for (let k = 0; k < 4; k++) c.fillRect(x + i, base - v * r(), 2, 2); } } }
      if (label) G.text(c, label, x + 8, y + 24, {size: 20, color: '#ffe08a', plate: 1}); c.restore(); },
  };
  H.g = G;

  // ------------------------------------------------------------------ reading a loose description
  const NEG = new Set(['no', 'not', 'without', 'denies', 'denied', 'never', 'negative', 'wo', 'w/o', 'non', 'none', 'neither', 'nor', 'absent', 'free']);
  const FILL = new Set(('a an the of and or in on at to for with by from is are was were be been has had have he she his her they their it its this that who which whose ' +
    'patient pt presents presenting presented present came comes brought seen found noted reports complains complaining c/o hx history known now today yesterday since ago when then also but still very quite some ' +
    'day days hour hours hr hrs week weeks month months year years old yo y/o after post op postop status s/p sp pod about around approximately approx over under into onto up out off per his/her new acute ' +
    'mr mrs ms male female man woman boy girl gentleman lady m f age aged side sided done got went underwent having feels feeling looks looking there here just only more less than like due because so ' +
    'closed closure fast slow quickly suddenly sudden getting became become started starting gets worse worsening better bad badly big small little lot much many really pretty still again back home hospital admitted icu ward bed nurse doctor surgeon surgery operation procedure wound incision site area place around near over since during before earlier later last first second two three one').split(' '));
  const toks = s => { const out = []; const re = /[a-z0-9][a-z0-9./%+'-]*/g; let m; const t = String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, ''); let end = 0, tail = false; while ((m = re.exec(t))) { out.push({w: m[0].replace(/[.,']+$/, '').replace(/'s$/, 's'), i: m.index, p: tail || /[,;:.!?]/.test(t.slice(end, m.index))}); tail = /[.,]$/.test(m[0]); end = m.index + m[0].length; } return out; };   // p: punctuation stands before this word
  const stem = w => w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/(es|s|ed|ing)$/, '') : w;
  const dist = (a, b, cap) => { if (Math.abs(a.length - b.length) > cap) return 9; const d = []; for (let i = 0; i <= a.length; i++) { d[i] = [i]; } for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : 9); return d[a.length][b.length]; };
  // one word of an alias against one word of the text: 3 exact, 2 same stem or a clear start of the word, 1 a typo, 0 no
  function wordHit(a, t) {
    if (a === t) return 3; if (a.length < 3 || t.length < 3) return 0;
    if (stem(a) === stem(t)) return 2;
    if (a.length >= 5 && t.length >= 4 && (a.startsWith(t) || (t.startsWith(a) && t.length - a.length <= 4))) return 2;
    if (a.length >= 5 && t.length >= 5 && a[0] === t[0] && dist(a, t, a.length >= 9 ? 2 : 1) <= (a.length >= 9 ? 2 : 1)) return 1;
    return 0;
  }
  // find an alias (one or more words) in the text words; its words may come in any order within a short stretch
  function findAlias(alias, T) {
    const A = toks(alias).map(x => x.w).filter(w => !['of', 'the', 'and', 'or', 'a', 'to', 'in'].includes(w)); if (!A.length) return null;
    let best = null;
    for (let s = 0; s < T.length; s++) {
      const h0 = wordHit(A[0], T[s].w); if (!h0 && A.length === 1) continue;
      const span = A.length + (A.length > 1 ? 2 : 0), used = new Set(); let sc = 0, fuzzy = false, ok = true, lo = 1e9, hi = -1;
      for (const a of A) { let bi = -1, bh = 0; for (let j = Math.max(0, s - 1); j < Math.min(T.length, s + span); j++) { if (used.has(j)) continue; const h = wordHit(a, T[j].w); if (h > bh) { bh = h; bi = j; } }
        if (!bh) { ok = false; break; } used.add(bi); sc += a.length * (bh === 3 ? 1 : bh === 2 ? 0.9 : 0.7); if (bh === 1) fuzzy = true; lo = Math.min(lo, bi); hi = Math.max(hi, bi); }
      if (!ok || !used.has(s)) continue;
      if (!best || sc > best.sc) best = {sc, fuzzy, lo, hi, at: [...used]};
    }
    if (!best) return null;
    let neg = false; for (let j = best.lo - 1; j >= Math.max(0, best.lo - 3); j--) { if (T[j + 1].p) break; if (NEG.has(T[j].w)) neg = true; }   // "no cough, penicillin allergy": a negation does not reach across a comma
    if (best.lo > 0 && /^(wo|w\/o)$/.test(T[best.lo - 1].w)) neg = true;
    return {...best, neg};
  }
  const optNames = o => [...(/^\s*(yes|no|none|neither)\b/i.test(o.n) ? [] : [o.n.replace(/\(.*?\)/g, ' ').replace(/[:,].*$/, '')]), ...(o.al || [])];   // a bare Yes or No is not a word to look for
  function bestOpt(f, T) {
    const hits = [];
    for (const o of f.opts) { let b = null; for (const a of optNames(o)) { const h = findAlias(a, T); if (h && (!b || h.neg < b.neg || (h.neg === b.neg && (!h.fuzzy && b.fuzzy || !!h.fuzzy === !!b.fuzzy && h.sc > b.sc)))) b = h; } if (b) hits.push({o, ...b}); }   // an exact alias beats a near miss; an alias that itself says "no pulse" beats a negated "pulseless"
    hits.sort((a, b) => (a.neg - b.neg) || (b.sc - a.sc));
    return hits;
  }
  function parse(text) {
    // number words become digits first, so "a week ago", "two days after" and "a couple of hours" read like "1 week", "2 days", "2 hours"
    const NUMW = {one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fourteen: 14, twenty: 20, thirty: 30};
    const kit = KIT(), T = toks(text), raw = (' ' + String(text || '').toLowerCase().replace(/\s+/g, ' ') + ' ').replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fourteen|twenty|thirty)\b(?=\s*(?:-|\s)?\s*(?:day|week|hour|hr|month|cm|mm|year|percent|min))/g, w => NUMW[w])
      .replace(/\ba couple(?: of)?\b/g, '2').replace(/\ba few\b/g, '3').replace(/\b(?:a|an)\s+(?=(?:day|week|hour|month)\b)/g, '1 ').replace(/\bhalf an hour\b/g, '30 min');
    const pt = {age: null, sex: null, cond: []}, spec = {}, got = {}, maybe = [], claimed = new Set();
    const claim = h => h && h.at && h.at.forEach(i => claimed.add(i));
    // who
    let m;
    if ((m = raw.match(/\b(\d{1,3})\s*-?\s*(?:y\/?o|yo|yrs?|years?)[\s-]*(?:old)?\s*(m|f|male|female|man|woman|boy|girl)?\b/)) && +m[1] <= 110) { pt.age = +m[1]; if (m[2]) pt.sex = /^(f|w|g)/.test(m[2]) ? 'F' : 'M'; }
    if (pt.age == null && (m = raw.match(/\b(\d{1,3})\s*(m|f|yom|yof)\b/)) && +m[1] <= 110 && +m[1] > 0) { pt.age = +m[1]; pt.sex = /f$/.test(m[2]) ? 'F' : 'M'; }
    if (pt.age == null && (m = raw.match(/\bage[d:]?\s*(\d{1,3})\b/)) && +m[1] <= 110) pt.age = +m[1];
    if (pt.age == null && (m = raw.match(/\b(?:man|woman|male|female|lady|gentleman|boy|girl|patient|pt)\s*,?\s*(?:of |aged? )?(\d{1,3})\b(?!\s*(?:%|percent|cm|mm|days?|weeks?|hours?|hrs?|h\b|mg|kg|x\b))/)) && +m[1] <= 110 && +m[1] > 0) pt.age = +m[1];
    if (pt.age == null && (m = raw.match(/\b(\d{1,3})\s*,?\s*(?:man|woman|male|female|lady|gentleman)\b/)) && +m[1] <= 110 && +m[1] > 0) pt.age = +m[1];
    if (pt.age == null && (m = raw.match(/\bin (?:his|her|their) (?:(early|mid|late)[\s-])?(\d)0s\b/))) pt.age = +m[2] * 10 + (m[1] === 'early' ? 2 : m[1] === 'late' ? 8 : 5);
    if (pt.age == null && /\b(elderly|frail|old (?:man|woman|lady))\b/.test(raw)) pt.age = 82;
    if (pt.age == null && /\b(teen|teenager|adolescent)\b/.test(raw)) pt.age = 16;
    if (pt.age == null && /\b(newborn|neonate)\b/.test(raw)) pt.age = 0;
    if (pt.age == null && (m = raw.match(/\b(\d{1,2})\s*(?:month|mo)s?[\s-]*old\b/))) pt.age = 0;
    if (!pt.sex) { if (/\b(woman|female|lady|girl|she|her|mrs|ms|mother|wife|daughter|grandmother)\b/.test(raw)) pt.sex = 'F'; else if (/\b(man|male|gentleman|boy|he|his|him|mr|father|husband|son|grandfather)\b/.test(raw)) pt.sex = 'M'; }
    for (const c of COND) { let b = null; for (const a of [c.n, ...c.al]) { const h = findAlias(a, T); if (h && !h.fuzzy && (!b || h.sc > b.sc)) b = h; } if (b) { claim(b); if (!b.neg) pt.cond.push(c.k); } }
    if (pt.cond.includes('preg')) pt.sex = 'F';
    // the simulator's own fields; later fields can depend on earlier ones, so go round until nothing new turns up
    // no problem named ("31 weeks, BP 178/112, headache"): take the problem whose own details the text mentions most
    const wf = kit.fields({...defaults(), ...spec}).find(f => f.k === 'what' && f.opts);
    if (wf && !bestOpt(wf, T).some(h => !h.neg && !h.fuzzy)) {
      let bv = null, bn = 0;
      for (const o of wf.opts) { let n = 0;
        for (const f of kit.fields({...defaults(), what: o.v})) { if (f.k === 'what' || f.k === 'side' || f.noRead) continue;
          if (f.type === 'range') { if ((f.rx || []).some(rx => rx.test(raw))) n++; } else if (f.opts && bestOpt(f, T).some(h => !h.neg && !h.fuzzy)) n++; }
        if (n > bn) { bn = n; bv = o.v; } }
      if (wf.opts.some(o => o.v === 'ready') && window.SMARTFIND) {   // nothing the builder can compute: one of the simulator's ready-made cases by name
        const cf = kit.fields({...defaults(), what: 'ready'}).find(f => f.k === 'case'), q = raw.replace(/\b\d{1,3}\s*-?\s*(?:y\/?o|yo|yrs?|years?)[\s-]*(?:old)?\b/g, ' ').replace(/\b(?:a|an|the|with|and|who|has|had|have|is|in|of|for|on|man|woman|male|female|lady|gentleman|boy|girl|patient|pt|year|old|case|his|her|he|she)\b/g, ' ').replace(/\s+/g, ' ').trim();
        if (cf && q.length > 2) { let r = []; try { r = window.SMARTFIND.rank(q, cf.opts, o => o.n) || []; } catch (e) {} const nm0 = r.length ? ' ' + String(r[0].n).toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ' : '', strong = !bv || T.some(t => t.w.length >= 6 && nm0.includes(' ' + t.w) && cf.opts.filter(o => (' ' + String(o.n).toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ').includes(' ' + t.w)).length <= 3);   // over a guess from the details, a ready-made case wins only on a rare term of its name
          if (r.length && !r.partial && strong) { spec.what = 'ready'; spec.case = r[0].v; got.what = got.case = 1; T.forEach((t, i) => claimed.add(i)); } else if (r.length && !bv) maybe.push({f: {...cf, k: 'case', ready: 1}, o: r[0]}); } }
      if (bv && !spec.what) { spec.what = bv; got.what = 1; }
    }
    for (let pass = 0; pass < 4; pass++) {
      let news = false;
      for (const f of kit.fields({...defaults(), ...spec})) {
        if (f.k in spec || f.noRead) continue;
        if (f.type === 'range') {
          let v = null;
          for (const rx of f.rx || []) { const mm = raw.match(rx); if (mm) { v = parseFloat(mm.slice(1).find(x => x != null && x !== '' && !isNaN(parseFloat(x)))); if (f.rxMul) v *= f.rxMul(mm); break; } }
          if (v == null) for (const [val, words] of f.words || []) { for (const a of words.split('|')) { const h = findAlias(a, T); if (h && !h.neg && !h.fuzzy && h.at.every(i => !claimed.has(i))) { v = val; claim(h); break; } } if (v != null) break; }
          if (v != null && !isNaN(v)) { spec[f.k] = Math.max(f.min, Math.min(f.max, v)); got[f.k] = 1; news = true; }
          continue;
        }
        if (!f.opts) continue;
        let hits = bestOpt(f, T);
        if (f.stack || f.sub) { hits = []; for (const o of f.opts) { let b = null; for (const a of optNames(o)) { const h = findAlias(a, T); if (h && !h.fuzzy && !h.neg && h.at.every(i => !claimed.has(i)) && (!b || h.sc > b.sc)) b = h; } if (b) hits.push({o, ...b}); } hits.sort((a, b) => b.sc - a.sc); }   // stacked problems read only words that nothing else used
        if (f.type === 'multi') {
          const on = hits.filter(h => !h.neg && !h.fuzzy && !(f.stack && h.at.some(i => claimed.has(i)))); if (!f.stack) hits.forEach(claim);   // a stacked problem must be named in words the main problem did not use
          if (on.length) { spec[f.k] = on.map(h => h.o.v); got[f.k] = 1; news = true; }
          for (const h of hits.filter(h => h.fuzzy && !h.neg)) maybe.push({f, o: h.o});
          continue;
        }
        const sure = hits.find(h => !h.neg && !h.fuzzy && !(f.sub && h.at.some(i => claimed.has(i)))), neg = hits.find(h => h.neg), fz = hits.find(h => !h.neg && h.fuzzy && !f.sub);   // a stacked problem's own choice is read only from words nothing else used
        if (sure) { spec[f.k] = sure.o.v; got[f.k] = 1; claim(sure); news = true; if (f.k === 'what') break; }   // the other fields depend on the problem: read them on the next round
        else if (neg && f.opts.find(o => o.not === neg.o.v)) { spec[f.k] = f.opts.find(o => o.not === neg.o.v).v; got[f.k] = 1; claim(neg); news = true; }
        else if (fz) { claim(fz); if (!maybe.some(x => x.f.k === f.k)) maybe.push({f, o: fz.o}); }
        if (neg) claim(neg);
      }
      if (!news) break;
    }
    // words nobody used: look them up everywhere (synonyms and lay words included) and offer the closest choices
    const left = T.filter((t, i) => !claimed.has(i) && !FILL.has(t.w) && !NEG.has(t.w) && !/^\d/.test(t.w) && t.w.length > 2 && !COND.some(c => c.al.includes(t.w))).map(t => t.w);
    // a problem the builder computes plus words it does not know ("takotsubo with a massive PE"): if those words name a ready-made case, start from that case and stack the computed problem on it
    if (SF && left.length && spec.what && spec.what !== 'ready' && wf && wf.opts.some(o => o.v === 'ready')) { const cf = kit.fields({...defaults(), what: 'ready'}).find(f => f.k === 'case'), vocab = new Set(); for (const f of [wf, ...kit.fields({...defaults(), ...spec})]) for (const o of f.opts || []) for (const nm of optNames(o)) for (const w of String(nm).toLowerCase().split(/[^a-z0-9]+/)) vocab.add(w);
      const names = cf ? cf.opts.map(o => ' ' + String(o.n).toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ') : [], SYMP = /^(headache|weakness|numbness|vomiting|confusion|fever|breathless|swelling|swollen|bleeding|dizziness|dizzy|fatigue|tired|collapse|collapsed|sudden|severe|painful|unsteady|drowsy|droopy|blurred|double|vision|after|before|during|woman|patient|elderly|child)/, rare = w => w.length >= 6 && !SYMP.test(w) && !vocab.has(w) && names.filter(nm => nm.includes(' ' + w)).length <= 2, lw = [...new Set(left)].filter(w => w.length > 3 && !vocab.has(w));
      // strict on purpose: the leftover words must be ones the builder has no choice for, all must stand in the case's own name, and a rare one must be the first longer word of that name (names lead with the diagnosis) (6 letters or more, in at most two case names)
      const r = cf && lw.length && lw.some(rare) ? cf.opts.filter(o => { const nm = ' ' + String(o.n).toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' '; const big = nm.trim().split(' ').filter(w => w.length > 3); return lw.every(w => nm.includes(' ' + w)) && big.slice(0, 1).some(w => lw.some(l => rare(l) && w.startsWith(l))); }).sort((a, b) => a.n.length - b.n.length) : [];
      if (r.length) { const old = spec.what, al = spec.also || [], moved = {what: 'ready', case: r[0].v, also: [old, ...al].slice(0, 3)}; for (const k in spec) if (k !== 'what' && k !== 'also') moved[al.some(a => k.startsWith(a + '_')) ? k : old + '_' + k] = spec[k]; for (const k in spec) delete spec[k]; Object.assign(spec, moved); got.case = 1; left.length = 0; } }
    const full = {...defaults(), ...spec};
    if (SF && left.length) {
      const pool = []; for (const f of kit.fields(full)) if (f.opts && !f.noRead) for (const o of f.opts) pool.push({f, o, text: optNames(o).join(' ')});
      const seen = new Set(maybe.map(x => x.f.k + ':' + x.o.v));
      for (const w of [...new Set(left)]) { const r = SF.rank(w, pool, x => x.text, x => x.o.n); if (r.partial || r.fuzzy) continue;
        for (const x of r.slice(0, 2)) { const key = x.f.k + ':' + x.o.v; if (seen.has(key) || full[x.f.k] === x.o.v || (Array.isArray(full[x.f.k]) && full[x.f.k].includes(x.o.v))) continue; seen.add(key); maybe.push({f: x.f, o: x.o, w}); } }
    }
    const placed = new Set(maybe.map(x => x.w).filter(Boolean));
    let ready = [];
    if (SF && window.__simCases && T.length) { try { const r = SF.rank(String(text), window.__simCases(), x => x[1], x => x[1]); if (!r.partial) ready = r.slice(0, 4); } catch (e) {} }
    return {spec, pt, got, maybe: maybe.slice(0, 8), unknown: [...new Set(left)].filter(w => !placed.has(w)).slice(0, 10), ready};
  }

  // ------------------------------------------------------------------ state
  const defaults = () => { const kit = KIT(), s = {}; for (let i = 0; i < 4; i++) for (const f of kit.fields(s)) if (!(f.k in s)) s[f.k] = typeof f.def === 'function' ? f.def(s) : f.def !== undefined ? f.def : f.type === 'multi' ? [] : f.type === 'range' ? f.min : f.opts && f.opts[0] ? f.opts[0].v : ''; return s; };
  const clean = (s, pt) => { const kit = KIT(), o = {}; let fs;                // keep only the fields that apply, with allowed values
    for (let i = 0; i < 3; i++) { fs = kit.fields({...s, ...o}); for (const f of fs) { let v = f.k in o ? o[f.k] : s[f.k]; const d = typeof f.def === 'function' ? f.def({...s, ...o}) : f.def;
      if (f.type === 'multi') { v = (Array.isArray(v) ? v : []).filter(x => f.opts.some(q => q.v === x && !(q.sex && pt && q.sex !== pt.sex))); if (f.max && v.length > f.max) v = v.slice(0, f.max); }
      else if (f.type === 'range') { v = +v; if (isNaN(v)) v = d !== undefined ? d : f.min; v = Math.max(f.min, Math.min(f.max, v)); }
      else if (!f.opts.some(q => q.v === v)) v = d !== undefined && f.opts.some(q => q.v === d) ? d : f.opts[0].v;
      o[f.k] = v; } }
    return o; };
  let S = null;   // {spec, pt, got: {k: 1 understood, 2 assumed}, said, read}
  const fresh = () => ({spec: defaults(), pt: {age: 64, sex: 'M', cond: []}, got: {}, said: '', read: null});
  const save = () => LS('cb:' + SIM, JSON.stringify({spec: S.spec, pt: S.pt, said: S.said}));
  const enc = (spec, pt) => Object.entries(spec).map(([k, v]) => k + ':' + (Array.isArray(v) ? v.join('.') || '-' : v)).concat(['age:' + pt.age, 'sex:' + pt.sex, 'c:' + (pt.cond.join('.') || '-')]).join('~');
  function dec(str) { const spec = {}, pt = {age: 64, sex: 'M', cond: []}, kit = KIT(); const raw = {};
    for (const part of String(str).split('~')) { const i = part.indexOf(':'); if (i > 0) raw[part.slice(0, i)] = part.slice(i + 1); }
    if (raw.age) pt.age = Math.max(0, Math.min(105, +raw.age || 64)); if (raw.sex === 'F') pt.sex = 'F'; if (raw.c && raw.c !== '-') pt.cond = raw.c.split('.').filter(k => CK[k]);
    for (let i = 0; i < 4; i++) for (const f of kit.fields({...defaults(), ...spec})) if (f.k in raw && !(f.k in spec)) spec[f.k] = f.type === 'multi' ? (raw[f.k] === '-' ? [] : raw[f.k].split('.')) : f.type === 'range' ? +raw[f.k] : raw[f.k];
    return {spec: clean({...defaults(), ...spec}, pt), pt}; }

  // ------------------------------------------------------------------ the look
  const CSS = `.cbx{margin:0 0 12px;border:1px solid #3f5f7a;border-radius:12px;background:#0f1822;font:14px/1.42 system-ui,-apple-system,sans-serif;color:#e4edf5;overflow:hidden}
.cbx *{box-sizing:border-box}.cbx>button.cbh{display:flex;width:100%;gap:8px;align-items:center;text-align:left;background:#14222f;border:0;color:#eaf3fb;padding:10px 12px;font:600 15px/1.25 inherit;cursor:pointer;white-space:normal}
.cbx>button.cbh small{display:block;font-weight:400;color:#9fb3c4;font-size:13px;margin-top:2px}.cbx>button.cbh i{margin-left:auto;font-style:normal;color:#8fd0ff}
.cbb{padding:10px 12px 12px;display:none}.cbx.open .cbb{display:block}
.cbb h4{margin:14px 0 6px;font:600 13.5px/1.2 inherit;color:#8fd0ff;letter-spacing:.02em}.cbb h4:first-child{margin-top:2px}
.cbb textarea{width:100%;min-height:74px;resize:vertical;background:#0a121a;color:#eef5fb;border:1px solid #35506a;border-radius:9px;padding:8px 10px;font:14px/1.4 inherit}
.cbb textarea:focus,.cbb input:focus,.cbb select:focus{outline:2px solid #4aa3e0;outline-offset:1px}
.cbrow{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px;align-items:center}
.cbb button{font:inherit;cursor:pointer}.cbbtn{background:#1d5d8f;border:1px solid #58a6dd;color:#fff;border-radius:9px;padding:7px 13px;font-weight:600;white-space:normal}
.cbbtn.go{background:#1d7a4f;border-color:#55c08c;font-size:15px;padding:9px 16px}.cbbtn.q{background:#182634;border-color:#35506a;color:#dbe8f3;font-weight:500}
.cbex{background:#121d29;border:1px dashed #3a5670;color:#b9cbdb;border-radius:9px;padding:5px 9px;font-size:13px;text-align:left;white-space:normal;max-width:100%}
.cbsay{margin-top:8px;padding:8px 10px;border-radius:9px;background:#122130;border:1px solid #2c4760;font-size:13.5px}.cbsay b{color:#bfe3ff}
.cbsay .ok{color:#8fe0b0}.cbsay .as{color:#f2c879}.cbsay .un{color:#ffb3a7}
.cbchip{display:inline-flex;align-items:center;gap:4px;max-width:100%;background:#182634;border:1px solid #35506a;color:#e4edf5;border-radius:14px;padding:4px 10px;font-size:13.5px;white-space:normal;text-align:left;overflow-wrap:anywhere}
.cbchip.on{background:#1f4d73;border-color:#6fb7ef;color:#fff;font-weight:600}.cbchip.may{border-style:dashed;border-color:#c9a04a;color:#f6dfae}
.cbf{margin-top:10px;padding-top:9px;border-top:1px solid #1f3346}.cbf:first-of-type{border-top:0;padding-top:0}
.cbf>label,.cbf>.fl{display:flex;flex-wrap:wrap;gap:6px;align-items:baseline;font-weight:600;color:#dce9f5;margin-bottom:5px}
.cbf .bd{font:500 11.5px/1 inherit;border-radius:8px;padding:3px 6px}.cbf .bd.ok{background:#143a2a;color:#8fe0b0}.cbf .bd.as{background:#3a2e12;color:#f2c879}
.cbf .hint{font-weight:400;color:#9fb3c4;font-size:13px;flex-basis:100%}
.cbf select,.cbf input[type=search],.cbf input[type=number]{width:100%;background:#0a121a;color:#eef5fb;border:1px solid #35506a;border-radius:9px;padding:7px 9px;font:14px inherit}
.cbf input[type=number]{width:84px}.cbf input[type=range]{flex:1 1 140px;min-width:120px;accent-color:#58a6dd}
.cbf .val{font-weight:600;color:#bfe3ff;min-width:74px}
.cbf .od{margin-top:6px;padding:6px 9px;border-left:3px solid #4aa3e0;background:#111e2b;border-radius:0 8px 8px 0;color:#cfdeea;font-size:13.5px}
.cbpre{margin-top:12px;padding:9px 11px;border-radius:10px;background:#13251c;border:1px solid #2f6a4b;color:#e2f5ea}.cbpre b{display:block;color:#a8ecc6;margin-bottom:2px}
.cbr{margin:8px 0 12px;border:1px solid #3f6a5a;border-radius:12px;background:#0f1a18;font:14px/1.42 system-ui,-apple-system,sans-serif;color:#e4edf5;overflow:hidden;clear:both}
.cbr *{box-sizing:border-box}.cbr .rh{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 10px;background:#12261f}.cbr .rh b{color:#a8ecc6;flex:1 1 150px}
.cbr .rt{display:flex;flex-wrap:wrap;gap:5px;padding:8px 10px 0}.cbr .rp{padding:8px 10px 11px}
.cbr canvas{display:block;width:100%;height:auto;border-radius:9px;background:#05080b;border:1px solid #223746}
.cbr h5{margin:9px 0 3px;font:600 12.5px/1.2 inherit;color:#9fc9e8;text-transform:uppercase;letter-spacing:.05em}
.cbr ul,.cbr ol{margin:0;padding-left:19px}.cbr li{margin:2px 0;overflow-wrap:anywhere}.cbr .imp li{font-weight:600;color:#f3f7fa}
.cbr .tech{color:#9fb3c4;font-size:13px}.cbr .note{margin-top:8px;color:#9fb3c4;font-size:12.5px}
.cbr .mk{display:grid;grid-template-columns:auto 1fr;gap:3px 8px;margin-top:8px}.cbr .mk i{font-style:normal;display:inline-grid;place-items:center;min-width:22px;height:22px;border-radius:11px;background:#ffd24a;color:#14110a;font-weight:700;font-size:12.5px}
.cbr .mk span b{color:#fff}.cbr .mk span{color:#cfdeea}
.cbr .pn{display:grid;gap:5px}.cbr .pn div{border:1px solid #273c50;border-radius:8px;padding:6px 9px;background:#132130}.cbr .pn b{color:#bfe3ff}`;
  const chip = (cls, attrs, html) => `<button type="button" class="cbchip ${cls}" ${attrs}>${html}</button>`;

  // ------------------------------------------------------------------ the builder section
  let box = null, open = false;
  function fieldHtml(f) {
    const v = S.spec[f.k], g = S.got[f.k], bd = g === 1 ? '<span class="bd ok">✓ from your words</span>' : g === 2 ? '<span class="bd as">assumed, check</span>' : '';
    let h = `<div class="cbf" data-f="${esc(f.k)}"><div class="fl"><span>${esc(f.n)}</span>${bd}${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ''}</div>`;
    if (f.type === 'range') h += `<div class="cbrow" style="margin-top:0"><input type="range" min="${f.min}" max="${f.max}" step="${f.step || 1}" value="${v}" aria-label="${esc(f.n)}"><span class="val">${esc(f.fmt ? f.fmt(v, S.spec) : v)}</span></div>` + (f.d ? `<div class="od">${esc(f.d(v, S.spec))}</div>` : '');
    else if (f.type === 'multi') h += `<div class="cbrow" style="margin-top:0">${f.opts.filter(o => !(o.sex && o.sex !== S.pt.sex)).map(o => chip(v.includes(o.v) ? 'on' : '', `data-v="${esc(o.v)}" aria-pressed="${v.includes(o.v)}"`, esc(o.n))).join('')}</div>` +
      f.opts.filter(o => v.includes(o.v) && o.d).map(o => `<div class="od"><b>${esc(o.n)}:</b> ${esc(o.d)}</div>`).join('');
    else {
      const cur = f.opts.find(o => o.v === v);
      if (f.type === 'find' || f.opts.length > 7) {
        const groups = [...new Set(f.opts.map(o => o.g || ''))];
        h += (f.opts.length > 14 ? `<input type="search" placeholder="Search ${esc(f.n.toLowerCase())} (any words)" aria-label="Search ${esc(f.n)}" autocomplete="off"><div class="cbrow fr" hidden></div>` : '') +
          `<select aria-label="${esc(f.n)}" style="margin-top:6px">` + groups.map(g2 => (g2 ? `<optgroup label="${esc(g2)}">` : '') + f.opts.filter(o => (o.g || '') === g2).map(o => `<option value="${esc(o.v)}"${o.v === v ? ' selected' : ''}>${esc(o.n)}</option>`).join('') + (g2 ? '</optgroup>' : '')).join('') + '</select>';
      } else h += `<div class="cbrow" style="margin-top:0">${f.opts.map(o => chip(o.v === v ? 'on' : '', `data-v="${esc(o.v)}" aria-pressed="${o.v === v}"`, esc(o.n))).join('')}</div>`;
      if (cur && cur.d) h += `<div class="od">${esc(cur.d)}</div>`;
    }
    return h + '</div>';
  }
  function sayHtml() {
    const r = S.read; if (!r) return '';
    const kit = KIT(), fs = kit.fields(S.spec), nOk = Object.values(S.got).filter(x => x === 1).length + (r.pt.age != null) + (r.pt.sex != null) + r.pt.cond.length, as = fs.filter(f => S.got[f.k] === 2 && f.ask !== false);
    let h = '<div class="cbsay">';
    h += nOk ? `<div><span class="ok">✓ Understood ${nOk} thing${nOk > 1 ? 's' : ''}</span> from your words` + (as.length ? `, and <span class="as">assumed ${as.length}</span> you did not say (marked below: ${esc(listAnd(as.slice(0, 5).map(f => f.n.toLowerCase())))}).` : '.') + '</div>'
      : '<div><span class="un">I could not match that to anything this simulator can build.</span> Try naming the problem, the place and the side, or pick from the lists below.</div>';
    if (r.maybe.length) h += `<div class="cbrow"><b>Did you mean:</b>${r.maybe.map((x, i) => chip('may', `data-may="${i}"`, (x.w ? `“${esc(x.w)}” → ` : '') + esc(x.f.n) + ': ' + esc(x.o.n))).join('')}</div>`;
    if (r.unknown.length) h += `<div style="margin-top:6px"><span class="un">Not used:</span> ${esc(r.unknown.join(', '))}. Say it another way, or set it below.</div>`;
    if (r.ready.length) h += `<div class="cbrow"><b>Ready-made cases that sound like this:</b>${r.ready.map(c => chip('', `data-case="${esc(c[0])}"`, '📋 ' + esc(c[1]))).join('')}</div>`;
    return h + '</div>';
  }
  function draw(keep) {
    if (!box) return; const kit = KIT();
    S.spec = clean(S.spec, S.pt);
    const fs = kit.fields(S.spec), body = $('.cbb', box), st = keep ? body.scrollTop : 0, foc = keep && document.activeElement && document.activeElement.closest && document.activeElement.closest('.cbf');
    const ta = $('textarea', body), said = ta ? ta.value : S.said;
    body.innerHTML = `<h4>1. Describe the patient in your own words</h4><textarea placeholder="${esc(kit.examples[0])}" aria-label="Describe the patient">${esc(said)}</textarea>` +
      `<div class="cbrow"><button type="button" class="cbbtn" data-a="read">🪄 Read my description</button><button type="button" class="cbbtn q" data-a="ex">Show an example</button><button type="button" class="cbbtn q" data-a="rand">🎲 Surprise me</button></div>` +
      `<div class="small" style="color:#9fb3c4;font-size:13px;margin-top:5px">Short forms, misspellings and everyday words are fine. Nothing is sent anywhere: the reading happens on this device.</div>` + sayHtml() +
      `<h4>2. Check or change each choice</h4>` + fs.map(fieldHtml).join('') +
      `<h4>3. The patient</h4><div class="cbf" data-f="_pt"><div class="cbrow" style="margin-top:0"><label style="display:flex;gap:6px;align-items:center;font-weight:600">Age <input type="number" min="0" max="105" value="${S.pt.age}" aria-label="Age"></label>` +
      chip(S.pt.sex === 'M' ? 'on' : '', 'data-sex="M"', 'Man') + chip(S.pt.sex === 'F' ? 'on' : '', 'data-sex="F"', 'Woman') + '</div>' +
      `<div class="cbrow">${COND.filter(c => !(c.sex && c.sex !== S.pt.sex) && !(kit.noCond || []).includes(c.k)).map(c => chip(S.pt.cond.includes(c.k) ? 'on' : '', `data-cond="${c.k}" aria-pressed="${S.pt.cond.includes(c.k)}"`, esc(c.n))).join('')}</div></div>` +
      `<div class="cbpre"><b>${esc(kit.name(S.spec, S.pt, H))}</b>${esc(H.cap(who(S.pt, enc(S.spec, S.pt))))}.</div>` +
      `<div class="cbrow"><button type="button" class="cbbtn go" data-a="build">▶ Build this case</button><button type="button" class="cbbtn q" data-a="link">🔗 Copy link</button><button type="button" class="cbbtn q" data-a="reset">↺ Start over</button></div><div class="cbmsg" style="margin-top:6px;color:#f2c879;font-size:13px" role="status"></div>`;
    if (keep) body.scrollTop = st;
    if (foc) { const f2 = body.querySelector(`.cbf[data-f="${foc.dataset.f}"] input,.cbf[data-f="${foc.dataset.f}"] select`); if (f2 && foc.querySelector('input[type=range],select,input[type=number]')) { try { f2.focus({preventScroll: true}); } catch (e) {} } }
  }
  const setField = (k, v) => { S.spec[k] = v; S.got[k] = 0; save(); draw(true); };
  function readNow() {
    const ta = $('textarea', box); S.said = ta.value.trim(); if (!S.said) { msg('Type a few words about the patient first, or tap Show an example.'); return; }
    const r = parse(S.said), d = defaults();
    S.spec = clean({...d, ...r.spec}, {...S.pt, sex: r.pt.sex || S.pt.sex}); S.got = {};
    for (const f of KIT().fields(S.spec)) S.got[f.k] = r.got[f.k] ? 1 : 2;
    if (r.pt.age != null) S.pt.age = r.pt.age; if (r.pt.sex) S.pt.sex = r.pt.sex; S.pt.cond = r.pt.cond;
    if (KIT().fit) KIT().fit(S.spec, S.pt, S.got);
    S.read = r; save(); draw();
  }
  const msg = t => { const m = $('.cbmsg', box); if (m) m.textContent = t; };
  function randomSpec() {
    const kit = KIT(), R = Math.random, pick = a => a[Math.floor(R() * a.length)];
    let s = {}; for (let i = 0; i < 3; i++) for (const f of kit.fields({...defaults(), ...s})) { if (f.k in s) continue;
      s[f.k] = f.type === 'range' ? Math.round((f.min + R() * (f.max - f.min)) / (f.step || 1)) * (f.step || 1) : f.type === 'multi' ? f.opts.filter(() => R() < 1.2 / f.opts.length).map(o => o.v) : pick(f.opts.filter(o => !o.rare || R() < 0.3)).v; }
    const pt = {age: 22 + Math.floor(R() * 66), sex: R() < 0.5 ? 'F' : 'M', cond: COND.filter(c => !c.sex && !(kit.noCond || []).includes(c.k) && R() < 0.14).map(c => c.k)};
    if (kit.fit) kit.fit(s, pt, {});
    return {spec: clean(s, pt), pt};
  }
  function onClick(e) {
    const b = e.target.closest('button'); if (!b || !box.contains(b)) return;
    if (b.classList.contains('cbh')) { open = !open; box.classList.toggle('open', open); b.setAttribute('aria-expanded', open); $('i', b).textContent = open ? '▾' : '▸'; LS('cb:open:' + SIM, open ? '1' : '0'); if (open) draw(); return; }
    const a = b.dataset.a, fEl = b.closest('.cbf'), fk = fEl && fEl.dataset.f;
    if (a === 'read') return readNow();
    if (a === 'ex') { const ex = KIT().examples, ta = $('textarea', box), i = (ex.indexOf(ta.value) + 1) % ex.length; ta.value = ex[i]; return readNow(); }
    if (a === 'rand') { const r = randomSpec(); S = {spec: r.spec, pt: r.pt, got: {}, said: '', read: null}; $('textarea', box).value = ''; save(); draw(); msg('A random patient. Change anything, then Build.'); return; }
    if (a === 'reset') { S = fresh(); $('textarea', box).value = ''; save(); draw(); return; }
    if (a === 'link') { const u = location.origin + location.pathname + '?build=' + encodeURIComponent(enc(S.spec, S.pt)); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => msg('Link copied.'), () => msg(u)); return; }
    if (a === 'build') return build();
    if (b.dataset.may != null) { const x = S.read.maybe[+b.dataset.may]; if (!x) return; if (x.f.type === 'multi') { const cur = new Set(S.spec[x.f.k] || []); cur.add(x.o.v); S.spec[x.f.k] = [...cur]; } else { if (x.f.ready) S.spec.what = 'ready'; S.spec[x.f.k] = x.o.v; } S.got[x.f.k] = 1; S.read.maybe.splice(+b.dataset.may, 1); S.spec = clean(S.spec, S.pt); save(); draw(true); return; }
    if (b.dataset.case) { const id = b.dataset.case; if (window.__simBuild && window.__simBuild.load) window.__simBuild.load(id); return; }
    if (b.dataset.sex) { S.pt.sex = b.dataset.sex; if (S.pt.sex !== 'F') S.pt.cond = S.pt.cond.filter(k => k !== 'preg'); save(); draw(true); return; }
    if (b.dataset.cond) { const k = b.dataset.cond, i = S.pt.cond.indexOf(k); if (i < 0) S.pt.cond.push(k); else S.pt.cond.splice(i, 1); save(); draw(true); return; }
    if (fk && b.dataset.v != null) { const f = KIT().fields(S.spec).find(x => x.k === fk); if (!f) return;
      if (f.type === 'multi') { const cur = new Set(S.spec[fk]); if (cur.has(b.dataset.v)) cur.delete(b.dataset.v); else { cur.add(b.dataset.v); const o = f.opts.find(q => q.v === b.dataset.v); for (const x of (o && o.x) || []) cur.delete(x); if (f.max && cur.size > f.max) cur.delete([...cur][0]); } setField(fk, [...cur]); }
      else setField(fk, b.dataset.v); }
  }
  function onInput(e) {
    const t = e.target, fEl = t.closest('.cbf'), fk = fEl && fEl.dataset.f; if (!fk) return;
    if (fk === '_pt' && t.type === 'number') { if (e.type !== 'change') return; S.pt.age = Math.max(0, Math.min(105, Math.round(+t.value || 0))); save(); draw(true); return; }
    const f = KIT().fields(S.spec).find(x => x.k === fk); if (!f) return;
    if (t.type === 'range') { S.spec[fk] = +t.value; S.got[fk] = 0; $('.val', fEl).textContent = f.fmt ? f.fmt(+t.value, S.spec) : t.value; if (e.type === 'change') { save(); draw(true); } else { const od = $('.od', fEl); if (od && f.d) od.textContent = f.d(+t.value, S.spec); } return; }
    if (t.tagName === 'SELECT') { if (e.type === 'change') setField(fk, t.value); return; }
    if (t.type === 'search') { const out = $('.fr', fEl), q = t.value.trim(); if (!q) { out.hidden = true; return; }
      const r = SF ? SF.rank(q, f.opts, o => optNames(o).join(' ') + ' ' + (o.g || '') + ' ' + (o.d || ''), o => o.n) : f.opts.filter(o => o.n.toLowerCase().includes(q.toLowerCase()));
      out.hidden = false; out.innerHTML = r.length ? r.slice(0, 10).map(o => chip(o.v === S.spec[fk] ? 'on' : '', `data-v="${esc(o.v)}"`, esc(o.n))).join('') : '<span style="color:#9fb3c4">Nothing close. Try another word.</span>'; }
  }
  function mount() {
    const pane = $(PANE); if (!pane || !KIT()) return false;
    if (box && box.isConnected) return true;
    if (!$('#cbcss')) { const st = document.createElement('style'); st.id = 'cbcss'; st.textContent = CSS; document.head.appendChild(st); }
    if (!box) {
      box = document.createElement('div'); box.className = 'cbx'; box.dataset.ct = 'list';
      box.innerHTML = `<button type="button" class="cbh" aria-expanded="false"><span>🧱 ${esc(KIT().title)}<small>${esc(KIT().intro)}</small></span><i>▸</i></button><div class="cbb"></div>`;
      box.addEventListener('click', onClick); box.addEventListener('input', onInput); box.addEventListener('change', onInput);
      box.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && e.target.tagName === 'TEXTAREA') readNow(); });
      try { const sv = JSON.parse(LS('cb:' + SIM) || 'null'); S = fresh(); if (sv && sv.spec) { S.spec = clean({...S.spec, ...sv.spec}, sv.pt || S.pt); S.pt = {...S.pt, ...(sv.pt || {})}; S.pt.cond = (S.pt.cond || []).filter(k => CK[k]); S.said = sv.said || ''; } } catch (e) { S = fresh(); }
    }
    const anchor = (BEFORE && pane.querySelector(BEFORE)) || [...pane.children].find(k => !k.matches('.sdock,.studyrow,.cxwrap,.cbr'));
    if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(box, anchor); else pane.prepend(box);
    return true;
  }

  // ------------------------------------------------------------------ building, and the box under the case name
  let built = null;   // {id, spec, pt, kit results}
  function build(quiet) {
    const kit = KIT(), sb = window.__simBuild;
    if (!sb) { msg('The 3D model is still loading. Try again in a moment.'); return null; }
    S.spec = clean(S.spec, S.pt); if (kit.fit) kit.fit(S.spec, S.pt, S.got);
    const code = enc(S.spec, S.pt), id = 'cb' + hash(code).toString(36);
    let c;
    restore();
    try { c = kit.make(JSON.parse(JSON.stringify(S.spec)), JSON.parse(JSON.stringify(S.pt)), {...H, seed: code, id}); } catch (e) { console.error(e); msg('This mix could not be built: ' + e.message); return null; }
    if (c.base) {
      // overlay kits: the build rides on one of the simulator's own cases, so that the 3D model, Step by step, the differential
      // and everything else keyed to that case keep working. Its fields are changed in place and put back when the case is left.
      const obj = sb.get && sb.get(c.base); if (!obj) { msg('This simulator could not find the case to build on (' + c.base + ').'); return null; }
      patchOn = {obj, keep: {}, had: {}}; for (const k in (c.patch || {})) { patchOn.had[k] = k in obj; patchOn.keep[k] = obj[k]; obj[k] = c.patch[k]; } if (!('cbuilt' in obj)) { patchOn.had.cbuilt = false; patchOn.keep.cbuilt = undefined; obj.cbuilt = 1; }   // lets a simulator hide the base case's own photos
      built = {id: c.base, spec: {...S.spec}, pt: {...S.pt, cond: [...S.pt.cond]}, code, tab: 0, over: c};
      save();
    } else {
      c.id = id; c.built = 1;
      built = {id, spec: {...S.spec}, pt: {...S.pt, cond: [...S.pt.cond]}, code, tab: 0};
      save(); sb.put(c);
    }
    try { history.replaceState(null, '', location.pathname + '?build=' + encodeURIComponent(code)); } catch (e) {}
    own = 1; try { sb.load(built.id); } finally { own = 0; }
    if (c.after) try { c.after(sb); } catch (e) { console.error(e); }
    try { history.replaceState(null, '', location.pathname + '?build=' + encodeURIComponent(code)); } catch (e) {}
    if (rbox) renderResult();   // a second build: the box under the case name must show the new case, not the last one
    for (const ms of [60, 400, 1200]) setTimeout(placeResult, ms);
    if (!quiet) msg('');
    return c;
  }
  let rbox = null, rmo = null, patchOn = null;
  function restore() { if (!patchOn) return; const {obj, keep, had} = patchOn; for (const k in keep) { if (had[k]) obj[k] = keep[k]; else delete obj[k]; } patchOn = null; }
  // leaving a built overlay: the simulator's loadCase calls window.__cbLeave(), so that any case picked from the list (also
  // the same one) shows the simulator's own case again
  let own = 0; window.__cbLeave = () => { if (!own && patchOn) { restore(); setTimeout(placeResult, 300); } };
  const curId = () => (window.__simBuild && window.__simBuild.cur) ? window.__simBuild.cur() : (built && built.id);
  function placeResult() {
    const pane = $(me.dataset.casepane || PANE); if (!pane) return;
    if (built && built.over && patchOn && curId() !== built.id) restore();
    if (!built || curId() !== built.id || (built.over && !patchOn)) { if (rbox) { rbox.remove(); } return; }
    if (!rbox) { rbox = document.createElement('div'); rbox.className = 'cbr'; rbox.addEventListener('click', onResult); renderResult(); }
    const w = pane.querySelector('.cxwrap'), h = w || [...pane.querySelectorAll(me.dataset.title || 'h2')].find(x => !x.closest('.cbx,.cbr,.sdock,.ddxb,.pvb') && x.getClientRects().length);
    if (h) { let a = h, n; const BTN = '.cwbtn,.jumptx,#jumptx,#stepgo,.stepgo,#tlgo,.tlstart,.opfold,.sub,.tags,.meta,button,.btn,.cxwrap';
      while ((n = a.nextElementSibling) && n !== rbox && n.matches(BTN) && !n.matches('.sdock,.studyrow')) a = n;
      if (a.nextElementSibling !== rbox) a.after(rbox); } else if (!rbox.isConnected) pane.prepend(rbox);
    if (!rmo) { rmo = new MutationObserver(() => { clearTimeout(placeResult._t); placeResult._t = setTimeout(placeResult, 120); }); rmo.observe(pane, {childList: true, subtree: true}); }
  }
  function canvasFor(drawFn, ratio) {
    const cv = document.createElement('canvas'), W = 640, Hh = Math.round(W * (ratio || 0.6)), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = Hh * dpr; const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    try { drawFn(ctx, W, Hh); } catch (e) { console.error(e); }
    return {cv, ctx, W, Hh};
  }
  function marks(ctx, W, Hh, list) {
    const k = window.innerWidth < 600 ? 1.45 : 1;   // bigger number badges where the picture is shown small
    ctx.save(); ctx.font = `700 ${17 * k}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const put = []; list.forEach((m, i) => { let x = m.x * W, y = m.y * Hh; if (m.to) { for (let q = 0; q < 8 && put.some(o => Math.hypot(o[0] - x, o[1] - y) < 31 * k); q++) y += y < Hh / 2 ? -22 * k * (q % 2 ? -1 : 1) * (q + 1) / 1.5 : 22 * k * (q % 2 ? -1 : 1) * (q + 1) / 1.5; y = Math.max(16 * k, Math.min(Hh - 16 * k, y)); } put.push([x, y]);
      if (m.to && window.SCANMARK) window.SCANMARK.arrow(ctx, x, y, m.to[0] * W, m.to[1] * Hh, {lw: 2.2 * k, head: 11 * k, col: '#ffd24a'}); else if (m.to) { ctx.strokeStyle = 'rgba(255,210,74,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(m.to[0] * W, m.to[1] * Hh); ctx.stroke(); ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(m.to[0] * W, m.to[1] * Hh, 3.5, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#ffd24a'; ctx.strokeStyle = '#14110a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14 * k, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#14110a'; ctx.fillText(String(i + 1), x, y + 1); });
    ctx.restore();
  }
  G.marksOn = marks;
  const markList = list => list && list.length ? '<div class="mk">' + list.map((m, i) => `<i>${i + 1}</i><span><b>${esc(m.n)}</b>${m.d ? ': ' + esc(m.d) : ''}</span>`).join('') + '</div>' : '';
  function renderResult() {
    if (!rbox || !built) return; const kit = KIT(), hp = {...H, seed: built.code, id: built.id};
    const reps = (kit.reports ? kit.reports(built.spec, built.pt, hp) : []) || [], cut = kit.cut ? kit.cut(built.spec, built.pt, hp) : null;
    const notes = [...(kit.notes ? kit.notes(built.spec, built.pt, hp) || [] : []), ...built.pt.cond.filter(k => CK[k] && CK[k].d).map(k => [CK[k].n, CK[k].d])];
    const ov = built.over && built.over.sum;
    const tabs = [...(ov ? [['🧱 This build', 'ov']] : []), ...reps.map(r => [(r.isCut ? '🔪 ' : '🩻 ') + r.n, 'rep']), ...(cut ? [['🔪 Cutaway', 'cut']] : []), ...(notes.length ? [['👤 This patient', 'pt']] : [])];
    if (built.tab >= tabs.length) built.tab = 0;
    rbox.innerHTML = `<div class="rh"><b>🧱 Built case: worked out from your choices</b><button type="button" class="cbbtn q" data-a="edit">✏️ Change the build</button><button type="button" class="cbbtn q" data-a="link">🔗 Link</button></div>` +
      `<div class="rt" role="tablist">${tabs.map((t, i) => chip(i === built.tab ? 'on' : '', `data-tab="${i}" role="tab" aria-selected="${i === built.tab}"`, esc(t[0]))).join('')}</div><div class="rp"></div>`;
    const rp = $('.rp', rbox), t = tabs[built.tab]; if (!t) return;
    if (t[1] === 'ov') { rp.innerHTML = `<div class="pn"><div><b>${esc(ov.n)}</b></div>${ov.story ? `<div>${esc(ov.story)}</div>` : ''}${(ov.lines || []).map(([a, b]) => `<div><b>${esc(a)}:</b> ${esc(b)}</div>`).join('')}</div>` +
      (ov.mech ? `<h5>What is happening</h5><div>${esc(ov.mech)}</div>` : '') + (ov.find && ov.find.length ? `<h5>What you would find</h5><ul>${ov.find.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') + (ov.plan && ov.plan.length ? `<h5>What to do</h5><ol class="imp">${ov.plan.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '') +
      (ov.pearl ? `<div class="note">${esc(ov.pearl)}</div>` : '') + `<div class="note">Built on the simulator's case "${esc(ov.baseName || '')}": the 3D model and Step by step are that case's, and this box shows what your choices change.</div>`;
    } else if (t[1] === 'rep') { const r = reps[built.tab - (ov ? 1 : 0)];
      let mk = r.marks || [];
      if (r.isCut) { const c = canvasFor((ctx, W, Hh) => { r.draw(ctx, W, Hh); marks(ctx, W, Hh, mk); }, r.ratio); c.cv.setAttribute('role', 'img'); c.cv.setAttribute('aria-label', r.title || r.n); rp.appendChild(c.cv); rp.insertAdjacentHTML('beforeend', `<h5>${esc(r.title || r.n)}</h5>` + markList(mk) + (r.note ? `<div class="note">${esc(r.note)}</div>` : '')); return; }
      if (r.draw) { const c = canvasFor((ctx, W, Hh) => { r.draw(ctx, W, Hh); marks(ctx, W, Hh, mk); }, r.ratio); c.cv.setAttribute('role', 'img'); c.cv.setAttribute('aria-label', r.n + ' picture worked out from the build'); rp.appendChild(c.cv); }
      rp.insertAdjacentHTML('beforeend', markList(mk) + (r.tech ? `<h5>How it was done</h5><div class="tech">${esc(r.tech)}</div>` : '') + `<h5>Findings</h5><ul>${r.find.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h5>Impression</h5><ol class="imp">${r.imp.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` +
        (r.next ? `<h5>What the report should make you do</h5><ul>${r.next.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') + `<div class="note">${r.draw ? 'The picture is a drawing computed from this build, not a real scan. ' : ''}The report is written from the same numbers as the 3D model, so the two always agree.</div>`);
    } else if (t[1] === 'cut') {
      const c = canvasFor((ctx, W, Hh) => { cut.draw(ctx, W, Hh); marks(ctx, W, Hh, cut.marks || []); }, cut.ratio); c.cv.setAttribute('role', 'img'); c.cv.setAttribute('aria-label', cut.n); rp.appendChild(c.cv);
      rp.insertAdjacentHTML('beforeend', `<h5>${esc(cut.n)}</h5>` + markList(cut.marks) + (cut.note ? `<div class="note">${esc(cut.note)}</div>` : ''));
    } else rp.innerHTML = `<div class="pn">${notes.map(([a, b]) => `<div><b>${esc(a)}:</b> ${esc(b)}</div>`).join('')}</div>`;
  }
  function onResult(e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tab != null) { built.tab = +b.dataset.tab; renderResult(); return; }
    if (b.dataset.a === 'link') { const u = location.origin + location.pathname + '?build=' + encodeURIComponent(built.code); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => { b.textContent = '✓ Copied'; }, () => { prompt('Link to this built case', u); }); return; }
    if (b.dataset.a === 'edit') openBuilder();
  }
  function openBuilder() {
    if (window.__simBuild && window.__simBuild.list) window.__simBuild.list();
    else { const tab = [...document.querySelectorAll('.tabs .tab,.tabs button,[role=tab]')].find(x => /^\s*Cases\s*$/.test(x.textContent)); if (tab) tab.click(); }
    setTimeout(() => { if (!mount()) return; if (!open) $('.cbh', box).click(); box.scrollIntoView({block: 'start', behavior: 'smooth'}); }, 80);
  }

  // ------------------------------------------------------------------ start
  let tries = 0;
  (function start() {
    if (!KIT() || !mount()) { if (tries++ < 120) setTimeout(start, 250); return; }
    if (LS('cb:open:' + SIM) === '1' && !new URLSearchParams(location.search).get('case')) { open = true; box.classList.add('open'); $('.cbh', box).setAttribute('aria-expanded', 'true'); $('.cbh i', box).textContent = '▾'; draw(); }
    new MutationObserver(() => { if (!box.isConnected) mount(); }).observe($(PANE), {childList: true});
    const q = new URLSearchParams(location.search).get('build');
    if (q) { const wait = () => { if (!window.__simBuild || (window.__simBuild.ready && !window.__simBuild.ready())) { if (tries++ < 400) setTimeout(wait, 250); return; } try { const d = dec(q); S.spec = d.spec; S.pt = d.pt; S.got = {}; build(true); } catch (e) { console.error(e); } }; wait(); }
  })();
  window.CaseBuild = {parse, build, open: openBuilder, get state() { return S; }, set(spec, pt) { S.spec = clean({...defaults(), ...spec}, pt || S.pt); if (pt) S.pt = pt; S.got = {}; if (box) draw(); }, get built() { return built; }, COND, H, enc, dec, random: randomSpec, refresh: () => { renderResult(); placeResult(); }};
})();
