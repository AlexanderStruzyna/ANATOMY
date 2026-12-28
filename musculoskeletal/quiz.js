// Quiz mode: questions in four tracks (anatomy, pathophysiology, bedside care, acute care), built from the 212 scenarios, the
// muscle cards, the drawn nerves, vessels and ligaments, and a hand-written core bank. One question at a time with
// instant feedback, a rationale for every option, scores by track and body region, and retry of missed questions.
import * as C from './core.js?v=661';
import * as FX from './fx.js?v=661';
import {SCENARIOS, REGION_NAMES} from './scenarios.js?v=661';
import {INFO} from './anatomy.js?v=661';
import {STRUCT} from './struct.js?v=661';
import {BANK} from './quizbank.js?v=661';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[c]);
export const TRACKS = {anat:'Anatomy (med school)', patho:'Pathophysiology', nurse:'Bedside care', crit:'Acute care and management'};

// ---------- seeded randomness, so a question looks the same every time (needed for "retry missed") ----------
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = hash(String(seed)); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const shuffle = (arr, r = Math.random) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// the same few hundred texts are compared with each other many thousands of times, so each is split into words (and tidied) once
const WORDS = new Map(), CLEAN = new Map();
const words = s => { s = String(s); let w = WORDS.get(s); if (!w) { w = new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 3).map(w => w.slice(0, 6))); WORDS.set(s, w); } return w; };
function overlap(a, b) { const A = words(a), B = words(b); if (!A.size || !B.size) return 0; let n = 0; for (const w of A) if (B.has(w)) n++; return n / Math.min(A.size, B.size); }
const clean = s => { s = String(s); let c = CLEAN.get(s); if (c === undefined) { c = s.trim().replace(/\s+/g, ' ').replace(/([^.?!])$/, '$1.'); CLEAN.set(s, c); } return c; };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const lc = s => /^[A-Z][a-z]/.test(s) && !/^(ACL|PCL|MCL|LCL|TFCC|SLAP|Achilles|Lisfranc|Jones|Colles|Smith|Bennett|Monteggia|Galeazzi|Maisonneuve|Chance|Jefferson|Perthes|Paget|Ewing|Charcot|Kienb|Osgood|Sever|Baker|Morton|Dupuytren|De Quervain|Salter|Le Fort|Down|Marfan|Ehlers|Duchenne|Erb|Gout|Weber|Pilon|Hangman|Clay|Boxer|Gamekeeper|Mallet|Jersey|Turf)/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;

// pick k distractors from a pool of {text, why} that are not too close to the answer or to each other
function pickWrong(pool, answer, k, r, maxOv = 0.5) {
  const out = [], sh = shuffle(pool, r).sort((a, b) => (a.tier || 0) - (b.tier || 0));
  for (const c of sh) {
    if (out.length >= k) break;
    if (!c.text || c.text === answer || overlap(c.text, answer) > maxOv) continue;
    if (out.some(o => o.text === c.text || overlap(o.text, c.text) > 0.7)) continue;
    out.push(c);
  }
  return out.length === k ? out : null;
}

// ---------- questions from the scenarios ----------
const GENERIC = /weak|fall|infection|stiff|thrombo|\bdvt\b|embol|non-?union|malunion|arthritis|\bpain\b|recur|compartment|nerve|vessel|vascular|neurovascular|pressure|delirium|death|mortal|pulse|sensation|capillary|skin|vital|swelling|deformity/i;
const usableImg = s => s.img && s.img.length > 40 && !/^only\b/i.test(s.img) && !/^(usually )?clinical\b/i.test(s.img) && !/^not needed/i.test(s.img);
const LIMB = r => /shoulder|arm|elbow|forearm|wrist|hand|chest/.test(r) ? 'up' : /hip|thigh|knee|leg|ankle|foot|pelvis/.test(r) ? 'low' : 'ax';
function scenarioQuestions() {
  const out = [], S = SCENARIOS;
  const byR = r => S.filter(x => x.r === r), byK = k => S.filter(x => x.k === k);
  const notRel = (s, x) => x.id !== s.id && !(s.related || []).includes(x.id) && !(x.related || []).includes(s.id) && overlap(x.t, s.t) < 0.5;
  for (const s of S) {
    const link = 'scn:' + s.id, R = s.r, rs = 'Read the full scenario card for ' + s.t + ' to see the 3D injury, imaging and treatment.';
    // 1. presentation to diagnosis (acute care / NP)
    { const r = rng(s.id + 'dx');
      let pool = byR(R).filter(x => notRel(s, x)); if (pool.length < 3) pool = pool.concat(byK(s.k).filter(x => notRel(s, x) && x.r !== R));
      const w = pickWrong(pool.map(x => ({text:x.t, why:`${x.t}: ${clean(x.sum)}`})), s.t, 3, r, 0.6);
      if (w && s.pres?.length) out.push({key:s.id + ':dx', tr:'crit', r:R, link,
        q:`${clean(s.mech)} On assessment: ${s.pres.map(p => lc(p)).join('; ')}. What is the most likely diagnosis?`,
        a:[s.t, clean(s.sum) + (s.pearl ? ' Pearl: ' + clean(s.pearl) : '')], w:w.map(o => [o.text, o.why])}); }
    // 2. mechanism (pathophysiology)
    { const r = rng(s.id + 'mech');
      const pool = S.filter(x => notRel(s, x) && x.mech && (x.k === s.k || x.r === R)).map(x => ({text:clean(x.mech), why:`This is the typical cause of ${x.t}.`, tier:x.k === s.k && LIMB(x.r) === LIMB(R) ? 0 : 1}));
      const w = pickWrong(pool, clean(s.mech), 3, r, 0.45);
      if (w) out.push({key:s.id + ':mech', tr:'patho', r:R, link, q:`What is the typical mechanism or cause of ${lc(s.t)}?`,
        a:[clean(s.mech), clean(s.sum)], w:w.map(o => [o.text, o.why])}); }
    // 3. description to condition (pathophysiology)
    { const r = rng(s.id + 'sum');
      let pool = byK(s.k).filter(x => notRel(s, x)); if (pool.length < 3) pool = pool.concat(byR(R).filter(x => notRel(s, x)));
      const w = pickWrong(pool.map(x => ({text:x.t, why:`${x.t}: ${clean(x.sum)}`})), s.t, 3, r, 0.6);
      const stem = clean(s.sum).replace(new RegExp(s.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), 'this condition');
      if (w) out.push({key:s.id + ':sum', tr:'patho', r:R, link, q:`Which condition is described? "${stem}"`, a:[s.t, `${clean(s.sum)} Typical cause: ${lc(clean(s.mech))}`], w:w.map(o => [o.text, o.why])}); }
    // 4. first imaging (NP)
    if (usableImg(s)) { const r = rng(s.id + 'img');
      const pool = S.filter(x => notRel(s, x) && usableImg(x) && x.r !== R).map(x => ({text:clean(x.img), why:`This is the investigation plan for ${x.t}.`}));
      const w = pickWrong(pool, clean(s.img), 3, r, 0.35);
      if (w) out.push({key:s.id + ':img', tr:'crit', r:R, link, q:`Which investigation plan fits suspected ${lc(s.t)}?`, a:[clean(s.img), `For ${lc(s.t)}: ${clean(s.img)}`], w:w.map(o => [o.text, o.why])}); }
    // 5. assessment priority (nursing)
    { const r = rng(s.id + 'exam'), right = (s.exam || []).find(e => !GENERIC.test(e)) || (s.exam || [])[0];
      if (right) { const pool = S.filter(x => LIMB(x.r) !== LIMB(R) && x.k !== s.k).flatMap(x => (x.exam || []).filter(e => !GENERIC.test(e) && e.length > 24).map(e => ({text:clean(cap(e)), why:`This check belongs to ${x.t} (${(REGION_NAMES[x.r] || '').toLowerCase()}), not to ${lc(s.t)}.`})));
        const w = pickWrong(pool, right, 3, r, 0.3);
        if (w) out.push({key:s.id + ':exam', tr:'nurse', r:R, link, q:`A patient has ${lc(s.t)}. Which assessment is a priority?`, a:[clean(cap(right)), `Key checks for ${lc(s.t)}: ${s.exam.map(e => lc(clean(e))).join(' ')}`], w:w.map(o => [o.text, o.why])}); } }
    // 6. complication to watch for (nursing)
    { const r = rng(s.id + 'comp'), right = (s.comp || []).find(e => !GENERIC.test(e)) || (s.comp || [])[0];
      if (right) { const pool = S.filter(x => LIMB(x.r) !== LIMB(R) && x.k !== s.k).flatMap(x => (x.comp || []).filter(e => !GENERIC.test(e)).map(e => ({text:clean(cap(e)), why:`This is a complication of ${x.t}, not typical of ${lc(s.t)}.`})))
          .filter(o => !(s.comp || []).some(c => overlap(c, o.text) > 0.4));
        const w = pickWrong(pool, right, 3, r, 0.3);
        if (w) out.push({key:s.id + ':comp', tr:'nurse', r:R, link, q:`Which complication should be monitored for after ${lc(s.t)}?`, a:[clean(cap(right)), `Complications of ${lc(s.t)}: ${s.comp.map(e => lc(clean(e))).join(' ')}`], w:w.map(o => [o.text, o.why])}); } }
    // 7. management (acute care / NP)
    { const r = rng(s.id + 'mgmt'), right = (s.mgmt || [])[0];
      if (right) { const pool = S.filter(x => LIMB(x.r) !== LIMB(R) && x.k !== s.k).map(x => ({text:clean(cap((x.mgmt || [])[0] || '')), why:`This is the management of ${x.t}.`}))
          .filter(o => !(s.mgmt || []).some(c => overlap(c, o.text) > 0.4));
        const w = pickWrong(pool, right, 3, r, 0.3);
        if (w) out.push({key:s.id + ':mgmt', tr:'crit', r:R, link, q:`Which is part of the first-line management of ${lc(s.t)}?`, a:[clean(cap(right)), `Management of ${lc(s.t)}: ${s.mgmt.map(e => lc(clean(e))).join(' ')}`], w:w.map(o => [o.text, o.why])}); } }
    // 8. classification (NP)
    if (s.cls && s.cls.length > 40) { const r = rng(s.id + 'cls');
      const pool = S.filter(x => notRel(s, x) && x.cls && x.cls.length > 40 && x.k === s.k).map(x => ({text:clean(x.cls), why:`This classification is used for ${x.t}.`}));
      const w = pickWrong(pool, clean(s.cls), 3, r, 0.35);
      if (w) out.push({key:s.id + ':cls', tr:'crit', r:R, link, q:`Which classification or grading is used for ${lc(s.t)}?`, a:[clean(s.cls), clean(s.cls)], w:w.map(o => [o.text, o.why])}); }
  }
  return out;
}

// ---------- questions from the muscle cards and the drawn nerves, vessels and ligaments ----------
const MREG = [[/deltoid|supraspinatus|infraspinatus|teres|subscapularis|trapezius|latissimus|rhomboid|levator scapulae/, 'shoulder'], [/pectoralis|serratus|diaphragm/, 'chest'],
  [/biceps brachii|brachialis|coracobrachialis|triceps/, 'arm'], [/anconeus|brachioradialis|pronator teres|supinator/, 'elbow'], [/pollicis|opponens/, 'hand'],
  [/carpi|palmaris|digitorum superficialis|digitorum profundus|pronator quadratus|extensor digitorum$/, 'forearm'], [/glute|\btensor|piriformis|iliacus|psoas/, 'hip'],
  [/sartorius|rectus femoris|vastus|adductor|gracilis|pectineus|biceps femoris|semi/, 'thigh'], [/popliteus/, 'knee'], [/gastrocnemius|soleus|plantaris|tibialis|hallucis|digitorum longus|fibularis/, 'leg'],
  [/sternocleidomastoid|scalen/, 'cspine'], [/rectus abdominis|oblique|transversus|quadratus lumborum/, 'tlspine'], [/masseter|temporalis/, 'head']];
const SREG = {n_bp:'cspine', n_musc:'arm', n_ax:'shoulder', n_rad:'arm', n_pin:'forearm', n_med:'forearm', n_med1:'hand', n_uln:'elbow', n_phr:'cspine', n_cauda:'tlspine', n_fem:'thigh', n_saph:'leg', n_obt:'thigh', n_lfcn:'thigh', n_sci:'hip', n_tib:'leg', n_cfn:'knee', n_dfn:'leg', n_sfn:'leg', n_sur:'leg',
  a_aorta:'chest', a_sub:'shoulder', a_brach:'arm', a_rad:'forearm', a_uln:'forearm', a_cca:'cspine', a_vert:'cspine', a_iliac:'pelvis', a_fem:'thigh', a_prof:'thigh', a_pop:'knee', a_ata:'leg', a_pta:'ankle', a_fib:'leg',
  v_ij:'cspine', v_sub:'shoulder', v_svc:'chest', v_ivc:'tlspine', v_fem:'thigh', v_gsv:'leg', v_ssv:'leg', v_ceph:'arm', v_bas:'arm', v_mcv:'elbow',
  HIPLAB:'hip', HIPCAP:'hip', ILIOFEM:'hip', PUBOFEM:'hip', ISCHFEM:'hip', SACSP:'pelvis', SACTUB:'pelvis', PSIL:'pelvis', ILIOLUMB:'pelvis', ALL:'tlspine', PLL:'tlspine', FLAV:'tlspine', SUPRASP:'tlspine',
  GLAB:'shoulder', SHCAP:'shoulder', IGHL:'shoulder', SGHL:'shoulder', CORACR:'shoulder', CORHUM:'shoulder', ANNUL:'elbow', TFCC:'wrist', WUCL:'wrist', WRCL:'wrist', RSC:'wrist', DRC:'wrist', LT:'wrist', LISF:'foot', SPRING:'foot'};
const NT = s => [...words(s.replace(/\(.*?\)/g, ''))].filter(w => !/^(nerve|branch|upper|lower|divisi|part)/.test(w));
const nerveRoot = s => s.replace(/\(.*?\)/g, '').replace(/\b(upper|lower|and|branches?|of|the)\b/gi, '').trim().toLowerCase();
function anatomyQuestions() {
  // muscle cards: the 3D muscles, plus the small drawn muscles (eye, ear, tongue, throat, perineum...)
  const DM = Object.entries(STRUCT).filter(([, v]) => v.card).map(([k, v]) => [v.n.replace(/\s*\(.*?\)/g, '').toLowerCase(), v.card, k, v.reg]);
  const DK = Object.fromEntries(DM.map(([n, , k, r]) => [n, [k, r]]));
  const out = [], M = [...Object.entries(INFO).filter(([k, v]) => v.Nerve && !STRUCT[k]), ...DM.map(([n, c]) => [n, c])];
  const reg = n => DK[n] ? DK[n][1] || 'whole' : (MREG.find(([re]) => re.test(n)) || [0, 'whole'])[1];
  for (const [m, v] of M) {
    const r0 = reg(m), link = DK[m] ? 'struct:' + DK[m][0] : 'part:' + m;
    const add = (f, q, tr, why, maxOv = 0.5) => { const r = rng(m + f), right = v[f];
      const pool = M.filter(([n, x]) => n !== m && x[f] && (f !== 'Nerve' || (nerveRoot(x[f]) !== nerveRoot(right) && !NT(x[f]).some(w => NT(right).includes(w))))).map(([n, x]) => ({tier:reg(n) === r0 ? 0 : LIMB(reg(n)) === LIMB(r0) ? 1 : 2, text:x[f], why:`${x[f]}: ${f === 'Nerve' ? 'supplies' : f === 'Action' ? 'the action of' : f === 'Insertion' ? 'the insertion of' : 'the origin of'} ${n}.`}));
      const w = pickWrong(pool, right, 3, r, maxOv);
      if (w) out.push({key:'m:' + m + ':' + f, tr, r:r0, link, q, a:[right, why], w:w.map(o => [o.text, o.why])}); };
    const card = `${cap(m)}: origin ${lc(v.Origin)}; insertion ${lc(v.Insertion)}; action ${lc(v.Action)}; nerve ${v.Nerve}.`;
    add('Nerve', `Which nerve supplies ${m}?`, 'anat', card);
    add('Action', `What is the main action of ${m}?`, 'anat', card, 0.4);
    add('Insertion', `Where does ${m} insert?`, 'anat', card, 0.4);
    add('Origin', `Where does ${m} arise (origin)?`, 'anat', card, 0.4);
  }
  // nerves, arteries, veins and ligaments: "which structure is described?"
  const E = Object.entries(STRUCT);
  for (const [k, v] of E) {
    const kind = v.kind, same = E.filter(([k2, v2]) => k2 !== k && v2.kind === kind);
    const strip = v.n.replace(/\(.*?\)/g, '').split(/[\s,]+/).filter(w => w.length > 3 && !/^(nerve|nerves|artery|arteries|vein|veins|and|ligament|ligaments|joint|branches|with|deep)$/i.test(w));
    let stem = v.info; for (const w of strip) stem = stem.replace(new RegExp('\\b' + w.replace(/[^A-Za-z]/g, '') + '\\w*', 'gi'), '___');
    if (stem.length < 50) continue;
    const r = rng('s' + k), w = pickWrong(same.map(([k2, v2]) => ({text:v2.n, why:`${v2.n}: ${v2.info}`, tier:LIMB(SREG[k2] || v2.reg || '') === LIMB(SREG[k] || v.reg || '') ? 0 : 1})), v.n, 3, r, 0.6);
    const tr = kind === 'vein' ? 'nurse' : 'anat', noun = {nerve:'nerve', artery:'artery', vein:'vein', lig:'ligament or joint structure', muscle:'muscle', bone:'bone', bursa:'bursa or fat pad', cartilage:'cartilage structure'}[kind] || 'structure';
    if (w) out.push({key:'s:' + k, tr, r:SREG[k] || v.reg || 'whole', link:'struct:' + k, q:`Which ${noun} is described? "${stem}"`, a:[v.n, v.info], w:w.map(o => [o.text, o.why])});
  }
  return out;
}

let ALL = null;
export function allQuestions() {
  if (ALL) return ALL;
  ALL = [...BANK.map((b, i) => ({...b, key:'c' + i})), ...anatomyQuestions(), ...scenarioQuestions()];
  return ALL;
}

// ---------- session ----------
const Z = {qs:[], i:0, ans:[], tracks:new Set(Object.keys(TRACKS)), region:'', n:20, src:'mix'};
const LS = 'msk.quiz';
const store = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } };
const save = o => { try { localStorage.setItem(LS, JSON.stringify(Object.assign(store(), o))); } catch (e) {} };
function pool() { return allQuestions().filter(q => Z.tracks.has(q.tr) && (!Z.region || q.r === Z.region) && (Z.src === 'mix' || (Z.src === 'core' ? q.src === 'core' : q.src !== 'core'))); }
// options: the right answer is spread evenly over A to D with no pattern (../deal.js)
function build(list) {
  const next = DEAL();
  return list.map(q => { const slot = next(4);
    const wrong = shuffle(q.w), opts = []; let wi = 0;
    for (let j = 0; j < 4; j++) opts.push(j === slot ? {t:q.a[0], why:q.a[1], ok:true} : {t:wrong[wi][0], why:wrong[wi++][1], ok:false});
    return {...q, opts, slot}; });
}
function start(list) {
  // core questions first in the mix so each quiz has a good share of hand-written ones, then shuffle together
  if (!list) { const p = pool(), core = shuffle(p.filter(q => q.src === 'core')), gen = shuffle(p.filter(q => q.src !== 'core'));
    const n = Z.n === 'all' ? p.length : Math.min(+Z.n, p.length), nc = Math.min(core.length, Z.src === 'mix' ? Math.ceil(n * 0.4) : n);
    const g = gen.slice(0, n - nc); list = shuffle([...core.slice(0, n - g.length), ...g]); }
  Z.qs = build(list); Z.i = 0; Z.ans = [];
  renderQ();
}

// ---------- rendering ----------
const L = 'ABCD';
let pane;
function renderSetup() {
  const st = store(), missed = (st.missed || []).filter(k => allQuestions().some(q => q.key === k)), n = pool().length, all = allQuestions();
  const tot = st.tot || {};
  const hist = Object.keys(TRACKS).filter(t => tot[t]?.n).map(t => `<span class="qz-pill">${esc(TRACKS[t])}: ${Math.round(100 * tot[t].ok / tot[t].n)}% of ${tot[t].n}</span>`).join('');
  pane.innerHTML = `<div class="qz">
    <h2 style="margin:0 0 4px">Questions</h2>
    <p class="note" style="margin:0 0 10px">${all.length.toLocaleString()} questions for medical school anatomy, pathophysiology, bedside care and acute care review, built from the ${SCENARIOS.length} injury scenarios, the 3D muscle, nerve, vessel and ligament cards, and a core bank. Every answer has a rationale.</p>
    <div class="sec">Tracks</div><div class="qz-chips">${Object.entries(TRACKS).map(([k, v]) => `<button class="btn" data-qt="${k}" aria-pressed="${Z.tracks.has(k)}">${esc(v)}</button>`).join('')}</div>
    <div class="sec">Body region</div><select id="qzReg" class="qz-sel"><option value="">All regions</option>${Object.entries(REGION_NAMES).map(([k, v]) => `<option value="${k}"${Z.region === k ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select>
    <div class="sec">Questions</div><div class="qz-row"><select id="qzN" class="qz-sel">${[10, 20, 40, 80, 'all'].map(v => `<option value="${v}"${String(Z.n) === String(v) ? ' selected' : ''}>${v === 'all' ? 'All matching' : v + ' questions'}</option>`).join('')}</select>
      <select id="qzSrc" class="qz-sel"><option value="mix"${Z.src === 'mix' ? ' selected' : ''}>All sources</option><option value="core"${Z.src === 'core' ? ' selected' : ''}>Core bank only</option><option value="gen"${Z.src === 'gen' ? ' selected' : ''}>Scenario and 3D cards only</option></select></div>
    <p class="count" id="qzCnt">${n.toLocaleString()} matching questions</p>
    <div class="qz-row"><button class="btn qz-go" id="qzStart"${n ? '' : ' disabled'}>Start quiz</button>${missed.length ? `<button class="btn" id="qzMissed">Retry my missed (${missed.length})</button>` : ''}</div>
    ${hist ? `<div class="sec">Your scores so far</div><div class="qz-chips">${hist}</div><button class="btn" id="qzClear" style="margin-top:6px">Clear history</button>` : ''}
  </div>`;
  pane.querySelectorAll('[data-qt]').forEach(b => b.onclick = () => { const k = b.dataset.qt; if (Z.tracks.has(k) && Z.tracks.size > 1) Z.tracks.delete(k); else Z.tracks.add(k); renderSetup(); });
  $('#qzReg').onchange = e => { Z.region = e.target.value; renderSetup(); };
  $('#qzN').onchange = e => { Z.n = e.target.value; };
  $('#qzSrc').onchange = e => { Z.src = e.target.value; renderSetup(); };
  $('#qzStart').onclick = () => start();
  if ($('#qzMissed')) $('#qzMissed').onclick = () => start(shuffle(allQuestions().filter(q => missed.includes(q.key))));
  if ($('#qzClear')) $('#qzClear').onclick = () => { save({tot:{}, missed:[]}); renderSetup(); };
}
function renderQ() {
  const q = Z.qs[Z.i]; if (!q) return renderEnd();
  const ok = Z.ans.filter(a => a.ok).length;
  pane.innerHTML = `<div class="qz">
    <div class="qz-top"><span>Question ${Z.i + 1} of ${Z.qs.length}</span><span>${esc(REGION_NAMES[q.r] || 'General')} · ${esc(TRACKS[q.tr])}</span><span>Score ${ok}/${Z.ans.length}</span></div>
    <div class="qz-bar"><i style="width:${100 * Z.i / Z.qs.length}%"></i></div>
    <p class="qz-q">${esc(q.q)}</p>
    <div class="qz-opts">${q.opts.map((o, j) => `<button class="qz-opt" data-qo="${j}"><b>${L[j]}</b><span>${esc(o.t)}</span></button>`).join('')}</div>
    <div id="qzFb" aria-live="polite"></div>
    <div class="qz-row" style="margin-top:10px"><button class="btn" id="qzQuit">End quiz</button></div>
  </div>`;
  pane.querySelectorAll('[data-qo]').forEach(b => b.onclick = () => answer(+b.dataset.qo));
  $('#qzQuit').onclick = () => renderEnd();
  pane.scrollTop = 0;
}
function answer(j) {
  const q = Z.qs[Z.i]; if (Z.ans[Z.i]) return;
  const ok = q.opts[j].ok; Z.ans[Z.i] = {ok, pick:j, key:q.key, tr:q.tr, r:q.r};
  pane.querySelectorAll('[data-qo]').forEach((b, k) => { b.disabled = true; if (q.opts[k].ok) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); });
  const right = q.slot, others = q.opts.map((o, k) => [o, k]).filter(([o, k]) => !o.ok && k !== j);
  $('#qzFb').innerHTML = `<div class="qz-fb ${ok ? 'ok' : 'bad'}">
    <p class="qz-v">${ok ? 'Correct.' : `Not quite. The answer is ${L[right]}.`}</p>
    ${ok ? '' : `<p><b>Why ${L[j]} is wrong:</b> ${esc(q.opts[j].why)}</p>`}
    <p><b>Why ${L[right]} is right:</b> ${esc(q.opts[right].why)}</p>
    <details><summary>Why the other options are wrong</summary>${others.map(([o, k]) => `<p><b>${L[k]}.</b> ${esc(o.why)}</p>`).join('')}</details>
    <div class="qz-row" style="margin-top:8px">${q.link ? `<button class="btn" id="qzShow">Show in 3D</button>` : ''}<button class="btn qz-go" id="qzNext">${Z.i + 1 < Z.qs.length ? 'Next question' : 'See results'}</button></div></div>`;
  $('#qzNext').onclick = () => { Z.i++; renderQ(); };
  if ($('#qzShow')) $('#qzShow').onclick = () => show(q.link);
  // running totals and missed list, kept between visits
  const st = store(), tot = st.tot || {}, t = tot[q.tr] || {ok:0, n:0}; t.n++; if (ok) t.ok++; tot[q.tr] = t;
  const missed = new Set(st.missed || []); if (ok) missed.delete(q.key); else missed.add(q.key);
  save({tot, missed:[...missed].slice(-400)});
  $('#qzNext').focus({preventScroll:true});
  $('#qzFb').scrollIntoView({block:'nearest', behavior:'smooth'});
}
function table(by, names) {
  const g = {}; for (const a of Z.ans) { const k = a[by]; g[k] = g[k] || {ok:0, n:0}; g[k].n++; if (a.ok) g[k].ok++; }
  return Object.entries(g).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([k, v]) => { const p = Math.round(100 * v.ok / v.n);
    return `<div class="qz-trow"><span>${esc(names[k] || k)}</span><span class="qz-m"><i style="width:${p}%;background:${p >= 80 ? 'var(--ok)' : p >= 60 ? 'var(--warn)' : 'var(--bad)'}"></i></span><b>${v.ok}/${v.n}</b></div>`; }).join('');
}
function renderEnd() {
  const n = Z.ans.filter(Boolean).length, ok = Z.ans.filter(a => a?.ok).length, miss = Z.qs.filter((q, i) => Z.ans[i] && !Z.ans[i].ok);
  const p = n ? Math.round(100 * ok / n) : 0;
  pane.innerHTML = `<div class="qz">
    <h2 style="margin:0 0 4px">Results</h2>
    <p class="qz-score"><b>${ok}</b> of ${n} correct (${p}%)</p>
    ${n ? `<div class="sec">By track</div>${table('tr', TRACKS)}<div class="sec">By body region (weakest first)</div>${table('r', REGION_NAMES)}` : '<p class="note">No questions answered.</p>'}
    <div class="qz-row" style="margin-top:12px">${miss.length ? `<button class="btn qz-go" id="qzRetry">Retry the ${miss.length} missed</button>` : ''}<button class="btn" id="qzNew">New quiz</button></div>
    ${miss.length ? `<div class="sec">Review missed questions</div>${miss.map(q => `<div class="qz-rev"><p>${esc(q.q)}</p><p><b>Answer:</b> ${esc(q.a[0])}</p><p class="note">${esc(q.a[1])}</p></div>`).join('')}` : ''}
  </div>`;
  if ($('#qzRetry')) $('#qzRetry').onclick = () => start(shuffle(miss.map(({opts, slot, ...q}) => q)));
  $('#qzNew').onclick = renderSetup;
  pane.scrollTop = 0;
}
// "Show in 3D": open the scenario, or find the structure on the body
export function show(link) {
  const [kind, id] = [link.slice(0, link.indexOf(':')), link.slice(link.indexOf(':') + 1)];
  if (kind === 'scn') { const s = SCENARIOS.find(x => x.id === id); if (s && window.MSK?.UI?.open) { window.MSK.UI.open(s); document.querySelector('.tab[data-p="pD"]')?.click(); } return; }
  if (kind === 'part') { const p = C.find1(id, 'R') || C.find1(id, 'M'); if (!p) return; C.S.layer[p.c].on = true; C.S.hidden.delete(p.id); C.applyLayers(); window.MSK?.UI?.renderLayers?.();
    C.flyTo(p.center, Math.max(30, p.geo.boundingSphere.radius * 5), new C.THREE.Vector3(0, 0.1, 1)); C.pick(p.mesh); }
  if (kind === 'struct') { const Ls = FX.state.amb.filter(L => L.key === id && L.side !== 'L'); const L0 = Ls[0]; if (!L0) return;
    const lay = L0.mesh.userData.layer; if (C.S.layer[lay]) C.S.layer[lay].on = true; if (lay !== 'muscle') C.S.layer.muscle.on = false; C.S.layer.skin.on = false; C.applyLayers(); window.MSK?.UI?.renderLayers?.();
    const box = new C.THREE.Box3().setFromObject(L0.mesh), c = box.getCenter(new C.THREE.Vector3()), r = box.getSize(new C.THREE.Vector3()).length();
    C.flyTo(c, Math.max(25, r * 1.4), new C.THREE.Vector3(0, 0.1, 1)); C.pick(L0.mesh); }
  if (window.innerWidth < 900) document.querySelector('#stage')?.scrollIntoView({behavior:'smooth', block:'start'});
}

// ---------- mount: a Quiz tab in the side panel ----------
function mount() {
  if ($('#pQ')) return;
  const tabs = document.querySelector('.tabs'), aside = tabs?.parentElement; if (!tabs) return;
  const b = document.createElement('button'); b.className = 'tab'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false'); b.dataset.p = 'pQ'; b.textContent = 'Questions';
  tabs.insertBefore(b, tabs.querySelector('[data-p="pAb"]'));   // Questions sits before About, as in every simulator
  pane = document.createElement('div'); pane.className = 'pane'; pane.id = 'pQ'; aside.appendChild(pane);
  const st = document.createElement('style');
  st.textContent = `.qz-chips{display:flex;flex-wrap:wrap;gap:6px}.qz-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.qz-sel{font-size:15px;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--chip);color:var(--ink);min-height:40px;max-width:100%}
.qz-go{background:var(--acc)!important;border-color:var(--acc)!important;color:#04222b!important;font-weight:700}
.qz-pill{font-size:13px;padding:3px 9px;border-radius:999px;background:var(--chip);border:1px solid var(--line)}
.qz-top{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 10px;font-size:13px;color:var(--mute)}
.qz-bar{height:5px;border-radius:3px;background:var(--line);margin:6px 0 10px;overflow:hidden}.qz-bar i{display:block;height:100%;background:var(--acc)}
.qz-q{font-size:16.5px;line-height:1.4;font-weight:600;margin:0 0 10px}
.qz-opts{display:grid;gap:7px}.qz-opt{display:grid;grid-template-columns:28px 1fr;gap:8px;align-items:start;text-align:left;background:var(--chip);border:1px solid var(--line);border-radius:10px;padding:10px 11px;cursor:pointer;font:inherit;font-size:15px;line-height:1.35;color:var(--ink)}
.qz-opt b{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--line);font-size:13px}
.qz-opt:hover:not(:disabled){border-color:var(--acc)}.qz-opt:disabled{cursor:default}
.qz-opt.ok{border-color:var(--ok);box-shadow:0 0 0 1px var(--ok) inset}.qz-opt.ok b{background:var(--ok);color:#06210f}
.qz-opt.bad{border-color:var(--bad);box-shadow:0 0 0 1px var(--bad) inset}.qz-opt.bad b{background:var(--bad);color:#fff}
.qz-fb{margin-top:10px;padding:10px 12px;border-radius:10px;background:var(--chip);border-left:4px solid var(--ok);font-size:15px;line-height:1.4}.qz-fb.bad{border-left-color:var(--bad)}
.qz-fb p{margin:4px 0}.qz-v{font-weight:700;font-size:16px}.qz-fb details{margin-top:6px}.qz-fb summary{cursor:pointer;color:var(--acc)}
.qz-score{font-size:18px;margin:4px 0 6px}.qz-score b{font-size:30px}
.qz-trow{display:grid;grid-template-columns:minmax(0,1fr) 90px 48px;gap:8px;align-items:center;font-size:14.5px;margin:3px 0}.qz-trow b{text-align:right;font-variant-numeric:tabular-nums}
.qz-m{height:8px;border-radius:4px;background:var(--line);overflow:hidden}.qz-m i{display:block;height:100%}
.qz-rev{border-top:1px solid var(--line);padding:6px 0;font-size:14.5px}.qz-rev p{margin:3px 0}
@media (max-width:420px){.tabs .tab{font-size:14px;padding:10px 2px}}`;
  document.head.appendChild(st);
  // tab switching (ui.js wires the existing tabs; this one joins them)
  let drawn = false;
  b.onclick = () => { if (!drawn) { drawn = true; renderSetup(); } document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-selected', t === b)); document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p === pane)); try { localStorage.setItem('msk.tab', 'pQ'); } catch (e) {} };
  tabs.querySelectorAll('.tab').forEach(t => { if (t !== b) t.addEventListener('click', () => { b.setAttribute('aria-selected', 'false'); pane.classList.remove('on'); }); });
  // keyboard: 1 to 4 or A to D answers, Enter moves on
  addEventListener('keydown', e => { if (!pane.classList.contains('on') || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key.toUpperCase(), i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'ABCD'.indexOf(k);
    if (i >= 0 && k.length === 1 && pane.querySelector(`[data-qo="${i}"]:not(:disabled)`)) { e.preventDefault(); answer(i); }
    else if (e.key === 'Enter' && $('#qzNext') && document.activeElement?.id !== 'qzNext') { e.preventDefault(); $('#qzNext').click(); } });
  let t0 = null; try { t0 = localStorage.getItem('msk.tab'); } catch (e) {}
  if (t0 === 'pQ') b.click();
}
mount();
