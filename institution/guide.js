// Builds a guided lesson for one case of a simulator, in the format case.js plays: the patient, how it happens (animated close-ups),
// what it does here (the 3D model), what you find, the look-alikes, every treatment, each device going in, and what to remember, with questions
// on the way. Everything said comes from what the simulators already teach: their Step by step (drive.js), their close-ups and cutaways (scenes.js),
// their look-alikes (ddxdata.js) and the notes in know.js. The questions are made from the same material, always the same for the same case.
window.GuideCase = (() => {
  const NAMES = { heart: 'Heart', lungs: 'Lungs', renal: 'Kidneys', 'brain-sim': 'Brain', 'nervous-system': 'Nerves and spine', vascular: 'Blood vessels', blood: 'Blood and labs', endocrine: 'Hormones', digestive: 'Digestive', reproductive: 'Reproductive', musculoskeletal: 'Bones and joints', senses: 'Eyes, ears and skin', surgery: 'Surgery', whole: 'Whole patient' };
  /** A source inside a sentence, [code] in the notes, becomes a link with its short name. */
  const cited = t => String(t ?? '').replace(/ ?\[([a-z]+\d\d)\]/g, (m, c) => { const s = K().src?.[c]; return s ? ` (<a href="${s[1]}">${s[0]}</a>)` : ''; });
  const plain = h => { const d = new DOMParser().parseFromString(String(h || '').replace(/<(\/?(p|div|li|h\d|tr|br|section|details|summary|dt|dd))\b/gi, ' <$1'), 'text/html'); return d.body.textContent.replace(/\s+/g, ' ').trim(); };
  const seeded = word => { let h = 2166136261; for (const c of word) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const shuffle = (list, rnd) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s, dot = s => /[.!?]$/.test(s) ? s : s + '.';
  const S = () => window.GUIDE_SCENES, K = () => window.GUIDE_KNOW || { tx: [], seq: {} };
  const name = t => t.replace(/^(treatment|treat) \d+ of \d+: /i, '').replace(/^(treatment|if needed): /i, '');

  // ---------- which animated close-up explains this case ----------
  // tools/institution/scene-map.txt names them for every diagnosis; otherwise the simulator's own cell step names its scene in its title
  function closeups(C) {
    const M = S().map, mine = M[`${C.sim}:${C.id}`], own = mine || M[`${C.sim}/${C.key}`] || M[C.key]; if (own) return mine ? own : own.slice(0, 2);   // a case with a line of its own shows every close-up named there
    const out = []; for (const s of C.steps) for (const c of S().cells) if (c.ref.startsWith(C.sim + '/') && s.t.includes(c.t) && !out.includes(c.ref)) out.push(c.ref);
    return out.slice(0, 2);
  }
  const me = C => [`${C.sim}:${C.id}`, `${C.sim}/${C.key}`, C.key];
  // how many steps of a close-up belong to this case ("steps" lines in scene-map.txt)
  function upTo(ref, C) { const r = S().short?.[ref]; return r && r.keys.some(k => me(C).includes(k)) ? r.n : 99; }
  // is the close-up's treatment this patient's treatment? ("only" and "not" lines in scene-map.txt)
  function mine(ref, C) { const r = S().treat?.[ref], w = me(C); return !r || (r.only ? r.only.some(k => w.includes(k)) : !r.not.some(k => w.includes(k))); }
  // ---------- which device goes in with this treatment ----------
  const DEVICE = [[/chest (tube|drain)|tube thoracostomy|pleural drain/i, (t) => /hemothorax|blood|effusion|empyema|pus|fluid/i.test(t) ? 'c:chestfluid' : 'c:chest'], [/needle (chest )?decompress|decompress.{0,20}needle|finger thoracostomy/i, 'c:needle'], [/tracheostomy(?! care)/i, 'c:trach'],
    [/\bintubat(e|ion)\b|endotracheal tube|rapid sequence/i, 'c:ett'], [/pericardiocentesis|pericardial drain/i, 'c:pericard'], [/transvenous pac|temporary pac.{0,12}wire/i, 'c:ijpace'], [/\b(permanent )?pacemaker\b(?!.{0,20}(check|interrog))|\bICD\b.{0,14}(implant|placement|insert)|dual.chamber pac/i, 'c:pacer'],
    [/balloon pump|\bIABP\b/i, 'c:iabp'], [/impella/i, 'c:impella'], [/\bECMO\b/i, 'c:ecmo'], [/pulmonary artery catheter|swan/i, 'c:ijswan'], [/arterial line/i, 'c:art'], [/\bPICC\b/i, 'c:picc'], [/intraosseous|\bIO access/i, 'c:io'], [/central (venous )?(line|catheter|access)/i, 'c:ij'],
    [/external ventricular drain|\bEVD\b|ventriculostomy/i, 'c:evd'], [/ICP (monitor|bolt)|intracranial pressure monitor/i, 'c:bolt'], [/lumbar drain/i, 'c:lumbardrain'], [/lumbar puncture|spinal tap/i, 'c:lp'], [/blood patch/i, 'c:bloodpatch'], [/labor epidural|epidural.{0,20}labor/i, 'c:labourepi'], [/epidural (analges|catheter|anesth)/i, 'c:epidural'], [/spinal anesth/i, 'c:spinal'],
    [/interscalene/i, 'c:isb'], [/femoral nerve block|fascia iliaca/i, 'c:femblock'], [/paracentesis/i, 'c:para'], [/balloon tamponade.{0,30}(varic|esoph)|minnesota|blakemore/i, 'c:minnesota'], [/cholecystostomy/i, 'c:chcy'], [/nasogastric|\bNG tube|feeding tube/i, 'c:ng'],
    [/skeletal traction|traction through the femur|^weights on the leg/i, 'c:traction'], [/external fix/i, 'c:exfix'], [/insulin pump/i, 'c:pump'], [/continuous glucose monitor|\bCGM\b/i, 'c:cgm'], [/\bIUD\b|intrauterine device/i, 'c:iud'], [/bakri|uterine balloon|intrauterine balloon/i, 'c:bakri'], [/cervical (ripening )?balloon/i, 'c:cervballoon'],
    [/suprapubic (catheter|tube)/i, 'k:spc'], [/nephrostomy/i, 'k:nephR'], [/ureter(al|ic) stent|JJ stent|double.J/i, 'k:stentR'], [/bladder irrigation|three.way catheter/i, 'k:cbi'], [/coud[eé]/i, 'k:coude'], [/peritoneal dialysis catheter/i, 'k:pd'], [/tunneled dialysis catheter/i, 'k:hd'], [/(temporary|urgent) dialysis (catheter|access)|dialysis catheter/i, 'k:hd'], [/(bladder|urinary|foley) catheter(?!-)|catheterize the bladder/i, 'k:foley']];
  const NOTDEV = /avoid|remove|removal|no need|not needed|stop |without|do not|don.t |hold /i;

  // ---------- the reason behind every pick ----------
  // A wrong pick is told why it is not the best answer here, never which one is. A right pick is told why it is right.
  const short = (t, n = 230) => { const l = plain(t).split(/(?<=[.!?])\s+(?=[A-Z0-9])/); let o = l[0]; for (const x of l.slice(1)) { if (o.length + x.length >= n) break; o += ' ' + x; } return o; };
  const sure = (opt, full, why) => { const o = plain(opt), f = plain(full), rest = (f.startsWith(o) ? f.slice(o.length) : f).trim(), t = [rest.length > 8 && dot(cap(rest)), why && short(why, 260)].filter(Boolean); return `Yes. ${t.join(' ') || dot(cap(f))}`; };
  const say = s => plain(String(s.html || '').replace(/<p class="small">.*?<\/p>/, '')).split(/ (?:How|How to read it|Watch for|What you find|Here|What changed|In this patient|Systems acting on each other now): ?/)[0].trim();   // what a step does, without the headings of the whole patient
  const fitsIn = (C, text) => K().tx.find(x => x.re.test(text) && (!x.sim || x.sim.includes(C.sim)) && (!x.on || x.on.test(C.name + ' ' + (C.key || ''))) && !x.not?.test(x.on ? C.name + ' ' + text : text));
  // where the clue of a look-alike comes from: the hint after a wrong tap
  const PLACE = [[/\b(EKG|ECG|QRS|QT|PR interval|ST[- ](elevation|depression|change)|[TP] waves?|delta wave|rhythm strip|(wide|narrow)[- ](complex|QRS)|heart block)\b/, 'the EKG'], [/\b(CT|MRI|X-?rays?|[Uu]ltrasound|[Ee]cho\w*|[Dd]oppler|[Aa]ngiogra\w*|[Ss]can|[Ii]maging|[Ff]ilms?|\w*scop(y|e|ic)|[Bb]iops\w+|effusion|[Dd]ilated|RV|LV|calcifi\w+|erosions?|fracture line)\b/, 'a picture, a scope or a biopsy'],
    [/\b(troponin|lipase|amylase|sodium|potassium|calcium|glucose|creatinine|hemoglobin|Hgb|Hb|MCV|ferritin|platelets?|lactate|bilirubin|ALT|AST|INR|aPTT|D-dimer|cultures?|antibod\w+|TSH|T4|cortisol|ACTH|renin|aldosterone|urine (?!output)|CSF|white cells|WBC|levels?|gap|osmol\w+|ketones?|smear|CK|CRP|ESR|BNP|PTH|titers?|PCR|cells|sample|stippling|marrow|sideroblasts?|protein|albumin|electrophoresis|counts?|eosinophil\w*|IgE|IgM|IgG)\b/i, 'the lab'],
    [/\b(after|days?|weeks?|months?|years?|history|travel|drugs?|medicines?|exposure|family|pregnan\w+|child|began|starts?|sudden\w*|slow\w*|gradual\w*)\b/i, 'the story of the patient']], place = t => PLACE.find(([re]) => re.test(t))?.[1] || 'what the patient feels and what you find when you examine';

  // ---------- questions ----------
  // the right answer must not stand out by its length
  const fair = opts => { const len = x => plain(x[0]).length, right = opts.find(o => o[2]); return len(right) <= 1.7 * Math.max(...opts.filter(o => o !== right).map(len)); };
  const nearest = (list, len, rnd) => shuffle(list, rnd).sort((a, b) => Math.abs(a[0].length - len) - Math.abs(b[0].length - len)).slice(0, 3);
  const first = t => { const x = String(t || '').split(/(?<=[.!?])\s+(?=[A-Z])/); return x[0].length < 45 && x[1] ? x[0] + ' ' + x[1] : x[0] || ''; };
  /** A question with one right text and three taken from other steps: [text, why it is not this one]. */
  const pickOne = (topic, q, text, right, others, rnd, few = 3) => { const pool = [...new Map(others.filter(o => o[0] && o[0] !== text).map(o => [o[0], o])).values()]; if (!text || pool.length < few) return null;
    const opts = shuffle([[text, right, 1], ...nearest(pool, text.length, rnd)], rnd); return fair(opts) ? { kind: 'ask', topic, q, options: opts.map(o => [o[0], o[1]]), answer: opts.findIndex(o => o[2]) } : null; };
  /** The parts of a step that start with a bold label: { 'Watch for': '...', 'How': '...' }, the first of each. */
  const labels = html => { const d = new DOMParser().parseFromString(html || '', 'text/html'), o = {}; for (const b of d.querySelectorAll('p > b:first-child')) { const k = b.textContent.trim(); if (k.endsWith(':') && !(k.slice(0, -1) in o)) o[k.slice(0, -1)] = b.parentElement.textContent.slice(b.parentElement.textContent.indexOf(k) + k.length).trim(); } return o; };
  /** The look-alikes of this patient: without the patient's own illness, which a shared list may name too (tools/institution/own-map.txt). */
  function fit(C) {
    const D = C.ddx, L = S().own?.[`${C.sim}:${C.id}`]; if (!D || !L) return D; if (L[0] === '-') return null;
    const at = n => D.dx.find(([x]) => x.startsWith(n.replace(/^=/, ''))), out = L.map(at), me = L.find(n => n[0] === '='), x = me && at(me);
    return { ...D, dx: D.dx.filter(d => !out.includes(d)), ...(x ? { t: x[0], k: x[1] } : L[0] === '~' ? { k: '' } : {}), ...(L.includes('no tip') ? { p: '' } : {}) };
  }
  function lookalikes(C, rnd, D = fit(C)) {
    if (!D || !D.dx?.length) return { asks: [], match: null, settle: null };
    const all = D.dx.map(([n, c, bad, why]) => ({ n, c, bad, why })), asks = [], near = (list, len) => shuffle(list, rnd).sort((a, b) => Math.abs(a[0].length - len) - Math.abs(b[0].length - len)).slice(0, 3);   // wrong answers of about the same length
    const clue = (x, topic) => {
      const others = all.filter(o => o !== x).map(o => [o.c, `This one points to ${low(o.n)}.`]); if (others.length < 3 && D.k) others.push([D.k, `This is what settles this patient's own diagnosis: ${low(D.t)}.`]); if (others.length < 3) return null;
      const opts = shuffle([[x.c, `Yes. You would find this in ${low(x.n)}, not in this patient.${x.bad ? ' It is dangerous, so rule it out even when it seems unlikely.' : ''}${D.k ? ` What settles it here: ${dot(lowFirst(D.k))}` : ''}`, 1], ...near(others, x.c.length)], rnd); if (!fair(opts)) return null;
      return { kind: 'ask', topic, q: `Which finding would make you think of ${low(x.n)} instead?`, options: opts.map(o => [o[0], o[1]]), answer: opts.findIndex(o => o[2]) };
    };
    const danger = all.filter(x => x.bad), calm = all.filter(x => !x.bad);
    if (danger.length === 1 && calm.length >= 3) {
      const opts = shuffle([danger[0], ...shuffle(calm, rnd).slice(0, 3)], rnd);
      asks.push({ kind: 'ask', topic: 'Danger first', q: 'One of these look-alikes must be ruled out before you settle on the diagnosis. Which one?', answer: opts.indexOf(danger[0]), options: opts.map(o => [cap(o.n), o.bad ? `Yes. This is the one that must not be missed, so look for it in every patient like this. You would find: ${dot(lowFirst(o.c))}` : `It is on the list as well, but another one gets dangerous faster or is missed more often. You would know this one by: ${dot(lowFirst(o.c))}`]) });
    }
    let settle = null;
    if (D.k && all.length >= 3) {
      const cut = D.k.split(/(?<=[.;])\s/)[0].replace(/;$/, '.'), k = cut.length > 40 ? cut : D.k;
      const opts = shuffle([[k, `Yes. No other problem on the list explains this finding. ${k !== D.k ? dot(cap(D.k)) : ''}${D.p ? ` <b>Easy to get wrong:</b> ${dot(D.p)}` : ''}`, 1], ...near(all.map(o => [o.c, `That would point to ${low(o.n)}.`]), k.length)], rnd);
      if (fair(opts)) settle = { kind: 'ask', topic: 'Diagnosis', q: 'Before you compare: what settles the diagnosis in this patient?', options: opts.map(o => [o[0], o[1]]), answer: opts.findIndex(o => o[2]) };
    }
    for (const x of [...shuffle(danger, rnd), ...shuffle(calm, rnd)].filter(x => !/ (vs\.?|or|and) /.test(x.n))) { if (asks.filter(q => q.topic === 'Look-alikes').length > 1) break; const q = clue(x, 'Look-alikes'); if (q) asks.push(q); }
    const four = shuffle(all, rnd).slice(0, 4), m = all.length >= 4 ? { kind: 'match', topic: 'Look-alikes', q: 'Match each look-alike to the clue that gives it away', pairs: four.map((x, i) => [cap(x.n), x.c,
      `You would find this in ${low(x.n)}, not in this patient.${x.why ? ` ${dot(x.why)}` : ''}${x.bad ? ' It is dangerous, so rule it out even when it seems unlikely.' : ''}${i === 3 && D.k ? ` What settles it here: ${dot(lowFirst(D.k))}` : ''}`,
      Object.fromEntries(four.map((y, j) => [j + 1, `You would not expect this in ${low(y.n)}. ${place(y.c) === place(x.c) ? `Its clue comes from ${place(y.c)} as well, but it says something else.` : `Look for a clue that comes from ${place(y.c)}.`}`]).filter(([j]) => j !== i + 1))]) } : null;
    return { asks, match: m, settle };
  }
  const KEEPCAP = /^[A-Z0-9]{2,}|^[A-Z][a-z]?\d|^(?:Addison|Alport|Alzheimer|Asherman|Bacterial v|Barrett|Becker|Behçet|Bell|Berger|Brown|Brugada|Budd|Buerger|Burkitt|Charcot|Chagas|Conn|Creutz|Crohn|Cushing|Down|Dressler|Dupuytren|Ebstein|Ehlers|Eisenmenger|Epstein|Escherichia|Ewing|Fabry|Fanconi|Fournier|Gilbert|Goodpasture|Graves|Guillain|Hashimoto|Henoch|Hirschsprung|Hodgkin|Horner|Huntington|Kawasaki|Klinefelter|Lambert|Legionella|Lewy|Lyme|Mallory|Marfan|Meckel|Meniere|Ménière|Miller|Mobitz|Morton|Osgood|Paget|Parkinson|Perthes|Pott|Prinzmetal|Raynaud|Reye|Reiter|Rett|Salmonella|Sheehan|Sjögren|Staphyl|Strep|Stevens|Takayasu|Takotsubo|Tourette|Turner|Wegener|Wernicke|Whipple|Wilson|Wolff|Zollinger|Achilles|Baker|Bartter|Colles|Gitelman|Jones|Lisfranc|Maisonneuve|Monteggia|Galeazzi|Smith|Von|T[- ]|B[- ]|C[- ]|X[- ]|Type [AB])/;
  const low = s => KEEPCAP.test(s) ? s : s[0].toLowerCase() + s.slice(1), lowFirst = low;
  const DOES = /\b(lower|raise|block|stop|open|close|remove|relieve|keep|hold|pull|push|bring|give|take|make|let|prevent|protect|slow|speed|calm|kill|replace|restore|support|reduce|improve|drain|find|show|treat|shift|move|bind|relax|widen|narrow|increase|decrease|shrink|dissolve|clear|cool|warm|fix|stabilize|correct|buy|allow|help|work|dilate|constrict|suppress|inhibit|thin|cut|seal|spread|break|bridge|unload|settle|save|stimulate|soften|empt(y|ie)|rest|end|cure|heal|act|control|fill|spare|carry|expand|preserve|exclude|guide|add|draw|quiet|trap)(s|es|ing|d|ed)?\b/i;
  // what each treatment is for: only treatments whose own words do not give the answer away
  function purpose(C, list, rnd) {
    const good = [], seen = new Set();
    for (const s of list) {
      const n = name(s.t), first = plain(s.html.replace(/<p class="small">.*?<\/p>/, '')).split(/(?<=[.!?])\s+(?=[A-Z])/)[0]; if (!first || first.length < 28 || first.length > 190 || n.length > 90) continue;
      const words = n.toLowerCase().match(/[a-z]{5,}/g) || []; if (words.some(w => first.toLowerCase().includes(w.slice(0, 6))) || seen.has(first)) continue;
      if (/^inside /i.test(n) || !(C.sim === 'whole' ? /^(?!This|Always|Pads)[A-Z][a-z]+s\b/ : DOES).test(first)) continue;   // it has to say what the treatment does, not only its name or dose; in the whole patient tests stand among the treatments
      seen.add(first); good.push([n, first, s]);
    }
    return shuffle(good, rnd).map(([n, first, s]) => pickOne('Treatment', `What does this do for the patient: ${low(cap(n))}?`, first, sure(first, s.why || fitsIn(C, n)?.why || say(s)), good.filter(o => o[0] !== n).map(o => [o[1], `This is what something else does here: ${low(cap(o[0]))}.`]), rnd, 2)).filter(Boolean).slice(0, 2);
  }
  // the usual mistake with this treatment or test, among the mistakes of others that belong to the same kind of patient, but not to the same problem (fam: file * 100 + heading in tools/institution/notes; the older entries: their neighbors)
  function mistake(k, title, rnd) {
    if (Array.isArray(k.err[0])) return null; const T = K().tx, at = T.indexOf(k), text = first(plain(k.err[0])), from = test => T.filter((x, i) => x !== k && x.err?.length && test(x, i)), book = x => Math.floor(x.fam / 100);
    let L = k.fam === undefined ? from((x, i) => x.fam === undefined && Math.abs(i - at) < 14) : from(x => x.fam !== undefined && x.fam !== k.fam && book(x) === book(k)); if (k.fam !== undefined && L.length < 3) L = from(x => x.fam !== undefined && x.fam !== k.fam);
    const others = L.map(x => [first(plain([].concat(x.err[0])[0])), `That mistake is real, but it happens with ${x.name}.`]);
    return pickOne('Easy mistakes', `Which mistake is easy to make here: ${low(cap(title)).replace(/,? \((?!.*\().*$|, (?=within|if|about|\d|for|then|when|not|best|once|as|up|only|first|most|with|worn|which).*$/, '')}?`, text, sure(text, k.err[0], k.why).replace(/^Yes\. (.*)$/, (m, t) => k.why && t === short(k.why, 260) ? `Yes. Keep in mind how it works. ${t}` : m), others, rnd);
  }
  /** Steps to put in order: [title, what happens]. A step tapped too early says what it is, so that one can see what is still missing. */
  const orderOf = (steps, q, topic, n = 5, late = 'Something has to lead up to that first.') => { const l = steps.slice(0, n); return { kind: 'order', topic, q, items: l.map(x => x[0]), yes: l.map(x => short(x[1])), no: l.map(x => `${short(x[1], 180)} ${late}`) }; };

  /** Is there room for the 3D model and the animated picture side by side, each of them large? On a laptop there is not: then one of them gets the whole frame. */
  const roomy = () => { const f = document.querySelector('#screen'); return !!f && f.clientWidth >= 1240 && f.clientHeight >= 600; };
  /** The pictures of one step of the simulator, the one to open on first. first: 'pic' the animated picture, '3d' or 'tx' the model; with room for both, 'pic' and 'tx' open on the two together. */
  function views(C, i, s, first) {
    const both = ['Both', { g: i, m: 'both' }], td = [C.view, { g: i, m: '3d' }], pic = ['Step picture', { g: i, m: 'pic' }]; if (!s.pic) return [td];
    if (C.sim === 'blood') return !['find', 'test'].includes(s.kind) ? [pic, td] : roomy() ? [both, td, pic] : [td, pic];   // no body there: its lab view says the same on most pages
    if (roomy()) return first === '3d' ? [td, both, pic] : [both, td, pic];
    return first === 'pic' ? [pic, td] : [td, pic];
  }
  /** The page before a device goes in: the whole body with the device in place, or null when no simulator shows it. */
  function inBody(C, ref, tag) {
    const k = ref === 'c:ecmo' && /\bV-?A\b|arterial|shock|arrest|myocard|heart/i.test(C.name) ? ref + '+va' : ref, o = window.liveCut?.(C.sim, k), c = S().cuts[ref]; if (!o || !c) return null;
    return { kind: 'step', tag, title: 'See it in the body first', html: `<p>${window.LIVE_CUT[k][2]}</p>`, tip: 'Turn the model with a finger or the mouse. Find where it goes in and where it ends before you go on.', show: [[window.LIVE.dev.name, o], ['Cutaway', { s: ref, step: c.steps.length - 1 }]] };
  }

  // ---------- the patient ----------
  // The first measurements beside their normal range for this age: PALS (AHA 2020) for children, the 2025 AHA/ACC limits for the blood pressure of adults.
  const KIDS = [[1 / 13, [100, 205], [30, 60], [60, 84]], [1, [100, 180], [30, 53], [72, 104]], [3, [98, 140], [22, 37], [86, 106]], [6, [80, 120], [20, 28], [89, 112]], [12, [75, 118], [18, 25], [97, 115]], [16, [60, 100], [12, 20], [110, 131]]];
  const years = who => { const m = /([\d.]+)-(year|month|week|day|hour)-old/i.exec(who || ''); return m ? m[1] / { year: 1, month: 12, week: 52, day: 365, hour: 8760 }[m[2].toLowerCase()] : /newborn/i.test(who || '') ? 0.01 : undefined; };
  const figure = x => { const v = parseFloat(String(x ?? '').replace(/^[^\d-]*/, '')); return Number.isFinite(v) ? v : undefined; }, warmth = t => { const v = figure(t); return v === undefined ? v : v < 60 ? Math.round((v * 1.8 + 32) * 10) / 10 : v; };
  function gauge(v, age, glu) {
    const kid = age === undefined ? null : KIDS.find(k => age < k[0]), out = [], put = (name, value, flag, normal) => out.push({ name, value, flag, normal, cls: !flag || flag === 'Normal' ? '' : /very|danger|fever|no /i.test(flag) ? 'far' : 'off' });
    const by = (x, [lo, hi], w) => x === undefined ? '' : x > hi ? w[x > hi * 1.4 ? 3 : 2] : x < lo ? w[x < lo * .7 ? 0 : 1] : 'Normal', HL = ['Very low', 'Low', 'High', 'Very high'];
    if (v?.hr !== null && v?.hr !== undefined) { const r = kid?.[1] || [60, 100], x = figure(v.hr); put('Heart rate', String(v.hr), x === 0 ? 'No heartbeat' : by(x, r, HL), `${r[0]} to ${r[1]} beats a minute`); }
    if (v?.bp) { const m = /(\d+)\s*\/\s*(\d+)/.exec(v.bp), s = m && +m[1], d = m && +m[2], r = kid?.[3];
      put('Blood pressure', String(v.bp), !m ? '' : r ? by(s, r, HL) : !s ? 'No pressure' : s < 70 ? 'Very low' : s < 90 ? 'Low' : s < 100 ? 'A little low' : s >= 180 || d >= 120 ? 'Very high' : s >= 140 || d >= 90 ? 'High' : s >= 130 || d >= 80 ? 'A little high' : 'Normal', r ? `upper number ${r[0]} to ${r[1]}` : 'about 120/80 or lower, but not under 90'); }
    if (v?.spo2 !== null && v?.spo2 !== undefined) { const x = figure(v.spo2); put('Oxygen in the blood', String(v.spo2).replace(/%$/, '') + '%', x === undefined ? '' : x >= 95 ? 'Normal' : x >= 92 ? 'A little low' : x >= 85 ? 'Low' : 'Very low', '95 to 100%'); }
    if (v?.rr !== null && v?.rr !== undefined) { const r = kid?.[2] || [12, 20], x = figure(v.rr); put('Breaths a minute', String(v.rr), x === 0 ? 'No breathing' : by(x, r, ['Very slow', 'Slow', 'Fast', 'Very fast']), `${r[0]} to ${r[1]}`); }
    if (v?.temp !== null && v?.temp !== undefined) { const x = warmth(v.temp); put('Temperature', x === undefined ? String(v.temp) : x.toFixed(1) + ' °F', x === undefined ? '' : x >= 104 ? 'Very high fever' : x >= 100.4 ? 'Fever' : x > 99.1 ? 'A little high' : x >= 97 ? 'Normal' : x >= 95 ? 'A little low' : x >= 90 ? 'Low (hypothermia)' : 'Dangerously low', '97 to 99 °F'); }
    if (glu) put('Blood sugar', glu + ' mg/dL', glu < 54 ? 'Dangerously low' : glu < 70 ? 'Low' : glu <= 140 ? 'Normal' : glu < 180 ? 'A little high' : glu < 300 ? 'High' : 'Very high', '70 to 140 mg/dL');
    return out;
  }
  const sugar = s => +(/\b(?:glucose|blood sugar)(?: of| is|:)? (\d{2,4})(?: mg|\b(?!\.))/i.exec(plain([s.html, ...(s.li || [])].join(' ; ')))?.[1] || 0) || undefined;
  /** What the lines "pt:" of the notes can ask about this patient: numbers, and is(/words/) about the story and the name of the case. */
  function values(C, s) {
    const b = /(\d+)\s*\/\s*(\d+)/.exec(String(s.vit?.bp || '')), words = [C.name, C.key, ...(C.pt?.slice(0, 5) || [s.html, ...(s.li || [])])].map(plain).join(' ; '), sbp = b ? +b[1] : undefined, dbp = b ? +b[2] : undefined, score = re => { const m = re.exec(words); return m ? +m.slice(1).find(Boolean) : undefined; };
    return { sbp, dbp, map: b ? Math.round((sbp + 2 * dbp) / 3) : undefined, hr: figure(s.vit?.hr), rr: figure(s.vit?.rr), spo2: figure(s.vit?.spo2), temp: warmth(s.vit?.temp), glu: sugar(s), gcs: score(/coma scale[^.\d]{0,60}(\d+)|\bGCS (?:score )?(?:of |is )?(\d+)/i), nih: score(/stroke scale[^.\d]{0,40}(\d+)|\bNIHSS (?:score )?(?:of |is )?(\d+)/i), age: years(C.pt?.[0] || words), is: re => re.test(words) };
  }

  /** The page that introduces the patient (tools/institution/patients). */
  const meet = C => ({ tag: null, title: 'Meet your patient', html: '', li: null, pt: { who: C.pt[0][0].toUpperCase() + C.pt[0].slice(1), parts: [['What happened', C.pt[1]], ['Medical history', C.pt[2]], ['At the bedside', C.pt[3]]], say: C.pt[4] } });

  /** Measurements that patients/*.txt gives for this patient (the line "@ hr 124, bp 84/52") stand in for those the simulator starts with. */
  const measured = C => { const s = C.steps.find(s => s.kind === 'patient') || C.steps[0], m = C.pt?.[7]; if (!m || !s) return;
    // A simulator that has no numbers of its own for a patient repeats the ones it starts with on later pages: before the treatment the patient's own stand there too, afterwards none.
    const was = s.vit, two = b => String(b || '').split('/').map(Number), near = v => v?.hr && v.bp && was?.hr && was.bp && Math.abs(v.hr - was.hr) < 4 && two(v.bp).every((x, i) => Math.abs(x - two(was.bp)[i]) < 5), other = was && ['hr', 'bp'].some(k => k in m && String(m[k]) !== String(was[k]));
    if (other) for (const x of C.steps) if (x !== s && near(x.vit)) x.vit = ['patient', 'cause', 'organ', 'body', 'find', 'test'].includes(x.kind) ? { ...x.vit, ...m } : null;
    s.vit = { ...was, ...m }; };

  // ---------- the lesson ----------
  function build(C) {
    measured(C);
    const rnd = seeded(C.sim + ':' + C.id), out = [], recap = [];
    const Q = [];
    const view = (i, s, first) => views(C, i, s, first);
    const push = (s, stage) => { if (stage) s.stage = stage; out.push(s); return s; };
    const where = C.steps.map((s, i) => i).filter(i => ['cause', 'organ', 'body', 'find'].includes(C.steps[i].kind)), spot = i => where.length ? where[i % where.length] : 0;   // 3D views to show beside a close-up
    const used = new Set(), told = new Set();
    const cutSteps = ref => {
      const c = S().cuts[ref]; if (!c || used.has(ref) || used.size > 1) return; used.add(ref);
      const label = c.n.replace(/ \(.*\)$/, '').replace(/^[A-Z][a-z]/, m => /^(Impella|Foley|Minnesota|Bakri|Coud)/.test(c.n) ? m : m.toLowerCase());
      const at = inBody(C, ref, `How it goes in: ${label}`); if (at) push(at);
      c.steps.forEach(([t, x, phys], i) => push({ kind: 'step', tag: `How it goes in: ${label}, step ${i + 1} of ${c.steps.length}`, title: t, html: x, why: phys, whyName: 'Why', src: c.src, detail: i === 0 && c.layers.length ? { name: 'Layers it passes through', list: c.layers.map(l => `<b>${l[0]}</b>: ${l[1]}`) } : i === c.steps.length - 1 && c.more.length ? { name: 'Device facts and checks', html: c.more.map(([h, m]) => `<b>${h}</b><br>${m.replace(/\n/g, '<br>')}`).join('<br><br>') } : null, show: [['Cutaway', { s: ref, step: i }]] }));
      if (c.steps.length >= 4) push({ ...orderOf(c.steps, `Put the steps in order: ${label}`, 'Device skill', 6, 'The way for this step is not ready yet.'), shows: c.steps.map((_, i) => ({ s: ref, step: i })), show: at ? [at.show[0]] : [['Cutaway', { s: ref, step: 0 }]] });
    };

    // the case, stage by stage
    const steps = C.steps, V = values(C, steps.find(s => s.kind === 'patient') || steps[0]), by = k => steps.map((s, i) => [s, i]).filter(([s]) => k.includes(s.kind));
    const here = h => h && String(h).replace(/\s*\b(Open|Tap|Press|Use the|See) [^.]*(🩻|🎞|🧬|🔬|🎯|\b(button|tab|panel|window)\b)[^.]*\./g, '');
    const read = new Set();   // the whole patient repeats the background of a problem at every step: say it once
    const once = h => { if (C.sim !== 'whole' || !h) return h; const d = new DOMParser().parseFromString(h, 'text/html');
      for (const x of d.querySelectorAll('.nxb')) { for (const q of x.querySelectorAll('p')) { const t = q.textContent; if (read.has(t)) q.remove(); else read.add(t); } for (const q of x.querySelectorAll('h3')) if (q.nextElementSibling?.tagName !== 'P') q.remove(); }
      return d.body.innerHTML; };
    const card = (s, i, first) => ({ kind: 'step', tag: s.tag, title: name(s.t), html: once(here(s.html)), li: s.li, why: s.why, warn: s.warn, tip: here(s.tip), watch: s.watch, table: s.table && { head: ['Test', 'Result'], rows: s.table }, detail: s.detail && { name: 'In detail', html: s.detail }, tools: s.tools, vit: s.vit && gauge(s.vit, V.age), facts: s.facts, no: s.no, show: view(i, s, first) });
    const fits = text => fitsIn(C, text), inside = t => /^inside /i.test(t);
    // each explanation is shown once; a close-up ("Inside the cells: ...") leaves it to the page of the treatment itself
    const note = (c, text, all = [], sort = '') => { const k = fits(text) || (sort && !inside(text) ? fits(sort) : null); if (!k || told.has(k) || inside(text) && all.some(t => !inside(t) && fits(t) === k)) return; told.add(k); c.note = k; c.src ||= k.src; c.how = { why: c.why ? '' : cited(k.why), steps: k.steps?.map(cited), ...(deep(k) ? {} : { num: k.num, err: k.err }) }; };
    // a full note has a page of its own: what this patient's own numbers say about the treatment, the numbers that matter with their reason and source, and the common mistakes with what to do instead
    const deep = k => [...(k.num || []), ...(k.err || [])].some(Array.isArray) || k.pt, fill = t => t.replace(/\{(\w+)([+-]\d+)?\}/g, (m, x, d) => x === 'bp' ? `${V.sbp}/${V.dbp}` : V[x] === undefined ? m : d ? V[x] + +d : V[x]);
    const more = (c, s, i) => { const k = c.note; if (!k || !deep(k)) return; const you = (k.pt || []).filter(([f]) => { try { return f(V); } catch { return false; } }).map(x => cited(fill(x[1])));
      push({ kind: 'step', tag: c.title, title: k.num?.length && k.err?.length ? 'The numbers, and the common mistakes' : k.err?.length ? 'The common mistakes' : 'The numbers', html: '', you, nums: k.num?.map(x => Array.isArray(x) ? [...x.slice(0, 3).map(cited), x[3]] : cited(x)), errs: k.err?.map(x => Array.isArray(x) ? x.map(cited) : cited(x)), show: view(i, s, 'pic') }); };
    const asked = (q, o, topic, show) => { const opts = shuffle(o.map((x, i) => [x[0], i ? x[1] : `Yes. ${x[1]}`, !i]), rnd); push({ kind: 'ask', topic, q, options: opts.map(x => [x[0], cited(x[1])]), answer: opts.findIndex(x => x[2]), show }); };
    let quiz = 0; const test = (k, show) => { if (!k?.ask || quiz > 5) return false; quiz++; asked(k.ask.q, k.ask.o, 'Treatment', show); return true; };

    // the simulator's own guide to this treatment (bones: txguide.js, txfit.js): how it is done where no explanation says so, then recovery, care and risks
    const care = (c, g) => { if (!g) return; if (!c.how?.steps?.length && g.steps?.length) c.how = { ...c.how, steps: g.steps };
      const l = [g.recovery && `<b>Recovery:</b> ${g.recovery}`, ...(g.care || []).map((x, i) => i ? x : `<b>At the bedside:</b> ${x}`), g.risks?.length && `<b>What can go wrong:</b> ${dot(low(g.risks.join('; ')))}`].filter(Boolean); if (l.length && !c.detail) c.detail = { name: 'Recovery, care and what can go wrong', list: l }; };

    const [pt, pi] = by(['patient'])[0] || [steps[0], 0];
    const p0 = push(card(pt, pi, '3d'), 'The patient'); if (!p0.li?.length && pt.signs?.length) p0.li = pt.signs.filter(x => x !== C.name);
    if (pt.vit) p0.vit = gauge(pt.vit, V.age, sugar(pt));
    if (C.pt) Object.assign(p0, meet(C));
    for (const [s, i] of by(['patient']).slice(1)) push(card(s, i));
    // what was found, one by one with the reason behind it, two questions about it, then what it adds up to (tools/institution/findings)
    const F = C.finds || [], at = k => by([k])[0] || [pt, pi], parts = Math.ceil(F.length / 3);
    for (let p = 0, k = 0; p < parts; p++) {
      const n = Math.ceil((F.length - k) / (parts - p)), [s, i] = at(p === 2 ? 'organ' : 'find');
      push({ kind: 'step', tag: parts > 1 ? `The findings, ${p + 1} of ${parts}` : 'The findings', title: 'What was found, and what it means', html: p ? '' : 'Each finding is a clue. Read what it shows, and why the body does this.', finds: F.slice(k, k + n).map(f => [f.name, f.said, cited(f.why)]), show: view(i, s, p === 1 ? 'pic' : '3d') }); k += n;
    }
    for (const f of shuffle(F.filter(f => f.q), rnd).slice(0, 2)) asked(f.q, f.o, 'Findings', view(at('find')[1], at('find')[0], '3d'));
    if (C.sum) push({ kind: 'step', tag: 'The findings together', title: C.sum.name, html: cited(C.sum.why), show: view(at('cause')[1], at('cause')[0], '3d') });

    const ups = closeups(C); let stage = 'How it happens';
    for (const ref of ups) {
      const c0 = S().cells.find(x => x.ref === ref), c = { ...c0, steps: c0.steps.slice(0, upTo(ref, C)) }, tail = c.tx && mine(ref, C) && c.tx[2];
      c.steps.forEach(([t, d], i) => push({ kind: 'step', tag: `${c.lv === 'Cell' ? 'Inside the cells' : c.lv === 'Tissue' ? 'Inside the tissue' : 'The organ, cut open'}, step ${i + 1} of ${c.steps.length}`, title: t, html: d.replace(/<br>/g, '<br><br>'), src: c.src, show: [['Close-up', { s: ref, step: i }], [C.view, { g: spot(i), m: '3d' }]] }, i === 0 ? stage : null)); stage = null;
      if (tail) push({ kind: 'step', tag: 'What treatment changes here', title: c.tx[0], html: tail, show: [['With treatment', { s: ref, step: c.steps.length - 1, tx: 1 }], ['Without', { s: ref, step: c.steps.length - 1 }]] });
      const n = Math.min(K().seq[ref] || 0, c.steps.length); if (n > 2) push({ ...orderOf(c.steps.map(x => [cap(x[0].replace(/\s*\([^)]*\)/, '').replace(/^(day|week|month|next week|in some|phase)[^:]*: /i, '')), x[1]]), `Put what you just saw in order: ${low(cap(c.t))}`, 'How it happens', n), shows: c.steps.slice(0, n).map((_, i) => ({ s: ref, step: i })), show: [['Close-up', { s: ref, step: tail ? c.steps.length - 1 : 1 }]] });
    }
    let st2 = 'In this patient';
    for (const [s, i] of by(['cause', 'organ', 'body'])) { push(card(s, i, s.kind === 'body' ? 'pic' : '3d'), st2); st2 = null; }

    let st3 = 'Exam and tests';
    for (const [s, i] of by(['find', 'test'])) { if (s.kind === 'find' && C.sum && F.length > 1 && !s.table && !s.labs?.length) continue; const c = push(card(s, i, 'pic'), st3); st3 = null; if (s.labs?.length && !c.table) c.table = { head: ['Test', 'Result'], rows: s.labs.map(l => [l[0], `${l[1]}${l[2] === 'hi' ? ' (high)' : l[2] === 'lo' ? ' (low)' : ''}`]) }; note(c, c.title); more(c, s, i); test(c.note, view(i, s, 'pic')); const dev = DEVICE.find(([re]) => re.test(s.t)); if (dev && !NOTDEV.test(s.t)) cutSteps(typeof dev[1] === 'string' ? dev[1] : dev[1](s.t + C.name)); }

    const D = fit(C), L = lookalikes(C, rnd);
    if (D) {
      if (L.settle) push(L.settle, 'Tell it apart');
      push({ kind: 'step', tag: 'Look-alikes', title: 'What else could it be?', html: `Several problems can look like this one. Read what gives each of them away before you answer the questions.`, table: { head: ['Could be', 'What gives it away'], rows: D.dx.map(([n, c, bad]) => [cap(n) + (bad ? ' (do not miss)' : ''), c]) }, tip: D.k && `<b>What settles it here:</b> ${D.k}`, warn: D.p && `<b>Easy to get wrong:</b> ${D.p}`, show: null }, L.settle ? undefined : 'Tell it apart');
      if (L.match) push(L.match); for (const q of L.asks) push(q);
    }
    const extra = own(C, rnd);
    let st4 = C.sim === 'surgery' ? 'The operation' : 'Treatment';
    const txs = by(['tx', 'op']); let mist = 0;
    // a medicine: the picture of it at work on its real protein, and what can be seen in it. A simulator without the 3D molecules borrows them from the blood.
    const medicine = (c, s) => {
      const L = s.kind === 'tx' && !s.no ? window.LIVE.mol.find(name(s.t), `${C.name} @${C.sim}`) : []; if (!L.length) return;
      const far = window.LIVE.mol.ok(C.sim, L[0].ref) ? {} : { sim: 'blood' }, base = m => m.ref.split('~')[0], one = L.filter((m, i) => L.findIndex(x => base(x) === base(m)) === i), views = one.map(m => [m.name, { x: 'mol', n: m.ref, ...far }]);
      c.show = /^inside /i.test(name(s.t)) ? [...(c.show || []), ...views] : [...views, ...(c.show || [])]; c.mol = one.map(m => [m.ref, m.name, L.filter(x => base(x) === base(m)).map((x, i) => (i ? `<br><b>${x.name}.</b> ` : '') + cited([x.see, ...x.like].join(' '))).join('')]);   // two medicines at the same place: one picture, both explained
    };
    for (const [k, [s, i]] of txs.entries()) {
      const c = push(card(s, i, 'tx'), st4); st4 = null; note(c, c.title, txs.map(([x]) => name(x.t)), s.sort); care(c, s.guide); const seen = s.kind === 'tx' && window.liveOf?.(C.sim, s.t); medicine(c, s); if (seen) c.show = [[window.LIVE.dev.name, seen], ...c.show]; more(c, s, i);
      const dev = s.kind === 'tx' && DEVICE.find(([re]) => re.test(s.t) || s.sort && re.test(s.sort)); if (dev && !NOTDEV.test(s.t)) cutSteps(typeof dev[1] === 'string' ? dev[1] : dev[1](s.t + ' ' + C.name + ' ' + (C.ddx?.t || '')));
      for (const q of extra.at[k] || []) push(q);
      if (test(c.note, view(i, s, 'tx'))) continue;
      if (c.note?.err?.length && mist < 2 && C.sim !== 'whole' && !/^inside /i.test(name(s.t))) { const q = mistake(c.note, name(s.t), rnd); if (q) { push(q); mist++; } }
    }
    for (const q of purpose(C, txs.filter(([s]) => s.kind === 'tx' && !s.no).map(x => x[0]), rnd)) push(q);
    for (const q of extra.end) push(q);
    let st5 = 'Without treatment'; for (const [s, i] of by(['harm'])) { push(card(s, i), st5); st5 = null; }
    let st6 = 'Afterward'; for (const [s, i] of by(['watch'])) { push(card(s, i, 'pic'), st6); st6 = null; }
    for (const q of bank(C, rnd)) { push(q, st6); st6 = null; }

    const M = C.more || {}, sum = [];
    if (D?.k) sum.push(`<b>What settles the diagnosis:</b> ${D.k}`); if (D?.p) sum.push(`<b>Easy to get wrong:</b> ${D.p}`);
    for (const x of [...(M.key || []), ...(M.num || [])]) sum.push(x); if (M.flags) sum.push(...M.flags.map(x => `<b>Danger sign:</b> ${x}`)); if (M.home) sum.push(...M.home.map(x => `<b>Going home:</b> ${x}`));
    if (M.risk) sum.push(...M.risk.map(r => `<b>${r[0]}:</b> ${r[1]} <i>What to do:</i> ${r[2]}`));
    const last = by(['watch']).at(-1);
    if (sum.length) push({ kind: 'step', tag: 'Remember', title: 'What to take with you', html: '', li: sum, show: null }, 'Remember');
    // every question opens on a view of its own: the 3D model at another step of the case than the page before and after it shows
    const all = C.steps.map((s, i) => i).filter(i => i && C.steps[i].kind !== 'harm'); let turn = 0;
    out.forEach((s, k) => { if (s.show !== undefined && s.show !== null || !all.length) return; const near = [out[k - 1], out[k + 1]].map(x => x?.show?.[0]?.[1]?.g); let i = all[turn++ % all.length]; for (let n = 0; near.includes(i) && n < all.length; n++) i = all[turn++ % all.length]; s.show = view(i, C.steps[i], '3d'); });
    const nsteps = out.filter(s => s.kind === 'step').length;
    return { guide: true, sim: C.sim, home: C.id, category: NAMES[C.sim], module: 'Guided case', name: C.name, diagnosis: C.name, who: C.pt?.[0], slow: false, steps: out, nsteps, again: [['Open this case in the simulator', C.sim === 'musculoskeletal' ? `../${C.sim}/#${C.id}` : `../${C.sim}/?case=${C.id}`]] };
  }

  // questions from a simulator's own extra material
  // ---------- skill lessons (skills/<id>.json, written in tools/institution/skills/*.txt) and cases with pages of their own (lessons/<simulator>/<case>.json, written in tools/institution/cases/*.txt) ----------
  /** Turns a written lesson into the steps the player knows. Pictures: g3 (a step of the case, 3D), g3p (its animated picture), g3b (both), "c:chest/2" or "heart/hf-neuro/1+" (close-ups, + is with treatment), and "x:evdin/3" (a view of LIVE in live.js). "@vascular" or "@lungs:covid" after a picture takes it from another simulator. */
  function skill(C, D) {
    measured(C);
    const out = [], rnd = seeded(C.sim + ':' + C.id); let turn = 0;
    const pic = ref0 => { const [ref, label] = ref0.split('='), v = seen1(ref); return label ? [label, v[1]] : v; };   // "x:ekg/mob2-lad=Mobitz II": its own name on the button
    const seen1 = ref => { const [x, far] = ref.split('@'), [sim, home] = (far || '').split(':'); if (far) { const [t, o] = near(x, sim); return [t, { ...o, sim, home }]; } return near(x); };
    const near = (x, far) => { const g = /^g(\d+)([pb]?)$/.exec(x); if (g && far) return [far !== C.sim ? 'Another part of the body' : g[2] === 'p' ? 'Step picture' : C.view, { g: +g[1], m: g[2] === 'p' ? 'pic' : '3d' }]; if (g) { const i = Math.min(+g[1], C.steps.length - 1), m = !C.steps[i].pic ? '3d' : g[2] === 'p' ? 'pic' : g[2] === 'b' ? 'both' : '3d'; return [m === 'pic' ? 'Step picture' : m === 'both' ? 'Both' : C.view, { g: i, m }]; }
      const v = /^x:(\w+)\/([\w~-]+)$/.exec(x); if (v) { const X = window.LIVE[v[1]]; return [X.called?.(v[2]) || X.name, { x: v[1], n: v[2] }]; }
      const c = /^(.+)\/(\d+)(\+?)$/.exec(x); return [c[3] ? 'With treatment' : /^[ck]:/.test(x) ? 'Cutaway' : 'Close-up', { s: c[1], step: +c[2], ...(c[3] ? { tx: 1 } : {}) }]; };
    const pics = l => { if (!l?.length) return null; const v = l.flatMap(x => /^g\d+b$/.test(x) && !roomy() ? [x.slice(0, -1), x.slice(0, -1) + 'p'] : [x]).map(pic), seen = {}; for (const x of v) { seen[x[0]] = (seen[x[0]] || 0) + 1; } const n = {}; return v.map(([t, o]) => [seen[t] > 1 ? `${t} ${n[t] = (n[t] || 0) + 1}` : t, o]); };
    const nth = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth']; let met = 0;
    let guest = null; const push = (s, stage) => { if (stage) { s.stage = stage; if (stage === 'Remember') guest = null; } if (guest) s.who = guest; out.push(s); };   // guest: a second patient, from the page that introduces him to the next one, to a chapter that names somebody else (# Stage | who), or to the last chapter
    const live = new Set(D.steps.flatMap(s => [...(s.pics || []), ...Object.values(s.add || {}).flatMap(a => a.pics || [])]).filter(x => x.startsWith('x:')).map(x => x.slice(2).split(/[@=]/)[0].replace(/^ins\/(\w+)-\d$/, 'dev/$1')));   // devices this lesson shows on the body itself
    const all = l => l?.map(x => Array.isArray(x) ? all(x) : cited(x)), figs = s => ({ nums: s.nums?.map(x => [...all(x.slice(0, 3)), x[3]]), errs: all(s.errs), sums: all(s.sums) }), known = C.pt && D.steps.some(s => s.k === 'patient' && !s.of);
    const mols = l => { const M = window.GUIDE_KNOW?.mol || {}, L = (l || []).map(x => /^x:mol\/([\w~-]+)(?:=(.+))?/.exec(x)).filter(x => M[x?.[1]]?.see).map(([, r, own]) => [r, own || M[r].n, cited(M[r].see)]); return L.length ? L : undefined; };
    const card = s => ({ kind: 'step', tag: s.tag, title: s.t, mol: mols(s.pics), html: s.h && cited(s.h), li: all(s.li), finds: all(s.finds), ...figs(s), why: s.why && cited(s.why), watch: s.watch && cited(s.watch), tip: s.tip && cited(s.tip), warn: s.warn && cited(s.warn), table: s.table && { head: s.table.head, rows: all(s.table.rows) }, src: s.src, how: s.num || s.err || s.how ? { num: s.num, err: s.err, steps: all(s.how) } : null, show: pics(s.pics) });
    for (const s of D.steps) {
      if (s.guest !== undefined) guest = s.guest;
      if (s.k === 'patient') met++;
      if (s.k === 'p' && s.finds?.length > 4) {   // many findings: three or four to a page, each page with the next picture first
        const n = Math.ceil(s.finds.length / 4), c = card(s), size = Math.ceil(s.finds.length / n), P = c.show || [];
        for (let i = 0; i < n; i++) push({ ...(i ? { kind: 'step', tag: c.tag } : c), title: `${s.t}, ${i + 1} of ${n}`, finds: c.finds.slice(i * size, (i + 1) * size), show: P.length ? [...P.slice(i % P.length), ...P.slice(0, i % P.length)] : null }, i ? null : s.stage);
      }
      else if (s.k === 'p') push(card(s), s.stage);
      else if (s.k === 'alike') {   // what else it could be, in the words of this lesson: the table, then the match
        const X = { t: C.name, dx: s.dx, k: s.settle, p: s.trap }, m = lookalikes(C, rnd, X).match;
        push({ kind: 'step', tag: 'Look-alikes', title: s.t, html: s.h && cited(s.h), table: { head: ['Could be', 'What gives it away', ...(s.dx.some(x => x[3]) ? ['Why'] : [])], rows: s.dx.map(([n, c, bad, why]) => [cap(n) + (bad ? ' (do not miss)' : ''), cited(c), ...(why ? [cited(why)] : [])]) }, tip: s.settle && `<b>What settles it here:</b> ${cited(s.settle)}`, warn: s.trap && `<b>Easy to get wrong:</b> ${cited(s.trap)}`, show: pics(s.pics) }, s.stage);
        if (m) push({ ...m, show: pics(s.pics) });
      }
      else if (s.k === 'bank') { const P = pics(s.pics) || []; bank(C, rnd).forEach((q, i) => push(P.length ? { ...q, show: [...P.slice(i % P.length), ...P.slice(0, i % P.length)] } : q, i ? null : s.stage)); }
      else if (s.k === 'patient' && s.of) { guest = s.pt[0]; push({ kind: 'step', ...meet(s), title: `Meet your ${nth[met - 1]} patient`, vit: gauge(s.vit, years(s.pt[0])), show: pics([`g0@${C.sim}:${s.of}`]).map(([, o]) => [C.view, o]) }, s.stage); }
      else if (s.k === 'patient') { if (known) push({ kind: 'step', ...meet(C), vit: C.steps[0].vit && gauge(C.steps[0].vit, years(C.pt[0]), sugar(C.steps[0])), show: [[C.view, { g: 0, m: '3d' }]] }, s.stage); }
      else if (s.k === 'cut' || s.k === 'cell') {
        const c = s.k === 'cut' ? S().cuts[s.ref] : S().cells.find(x => x.ref === s.ref), from = s.from || 0, l = c.steps.slice(from, s.to === undefined ? undefined : s.to + 1);
        const at = s.k === 'cut' && !live.has('dev/' + window.LIVE_CUT[s.ref]?.[0]) && inBody(C, s.ref, s.name || 'Step by step'); if (at) { live.add('dev/' + window.LIVE_CUT[s.ref][0]); push(at, s.stage); }
        l.forEach(([t, h, phys], j) => { const i = j + from, x = s.add?.[i] || {};
          push({ kind: 'step', tag: `${s.name || (s.k === 'cut' ? 'Step by step' : c.t)}, ${j + 1} of ${l.length}`, title: t, mol: mols(x.pics), html: h + cited(x.h || ''), li: all(x.li), ...figs(x), why: x.why ? cited(x.why) : phys, whyName: x.why || s.k === 'cut' ? 'Why' : 'What is happening in the body', watch: x.watch && cited(x.watch), tip: x.tip && cited(x.tip), warn: x.warn && cited(x.warn), how: x.num || x.err ? { num: x.num, err: x.err } : null, src: c.src,
            detail: j === 0 && c.layers?.length ? { name: 'Layers it passes through', list: c.layers.map(y => `<b>${y[0]}</b>: ${y[1]}`) } : null, show: [[s.k === 'cut' ? 'Cutaway' : 'Close-up', { s: s.ref, step: i }], ...(pics(x.pics) || []), [C.view, { g: 1 + (turn++ % Math.max(1, C.steps.length - 1)), m: '3d' }]] }, j || at ? null : s.stage); });
      } else if (s.k === 'walk') s.list.forEach((i, j) => { const x = C.steps[i], seen = x?.kind === 'tx' && window.liveOf?.(C.sim, x.t); if (x) push({ kind: 'step', tag: x.tag, title: x.t, html: x.html, li: x.li, why: x.why, warn: x.warn, tip: x.tip, watch: x.watch, vit: x.vit, facts: x.facts, show: [...(seen && !live.has('dev/' + seen.n) ? [[window.LIVE.dev.name, seen]] : []), ...views(C, i, x, ['cause', 'organ'].includes(x.kind) ? '3d' : 'tx')] }, j ? null : s.stage); });
      else if (s.k === 'ask') push({ kind: 'ask', q: s.q, topic: s.topic, options: all(s.o), answer: s.a, show: pics(s.pics) }, s.stage);
      else if (s.k === 'match') push({ kind: 'match', q: s.q, topic: s.topic, pairs: s.pairs.map(p => [p[0], p[1], cited(p[2]), p[3] && Object.fromEntries(Object.entries(p[3]).map(([k, x]) => [k, cited(x)]))]), show: pics(s.pics) }, s.stage);
      else if (s.k === 'order') push({ kind: 'order', q: s.q, topic: s.topic, items: s.items, yes: all(s.yes), no: s.no?.map(x => x ? cited(x) : x), shows: s.ref ? s.items.map((_, i) => ({ s: s.ref, step: i })) : undefined, show: pics(s.pics) }, s.stage);
      else if (s.k === 'do') push({ kind: 'do', q: s.t, title: s.t, html: s.h, ex: s.ex, topic: s.topic || 'Hands on', show: null }, s.stage);
    }
    // a page without a picture of its own opens on the 3D model at a step its neighbors do not show
    out.forEach((s, k) => { if (s.show || s.kind === 'do') return; const near = [out[k - 1], out[k + 1]].map(x => x?.show?.[0]?.[1]?.g); let i; do i = turn++ % C.steps.length; while (near.includes(i) && C.steps.length > 3); s.show = pics([C.steps[i].pic && k % 2 ? `g${i}p` : `g${i}`]); });
    if (D.written) Object.assign(D, { category: NAMES[C.sim], group: 'Guided case', name: C.name });
    return { guide: true, skill: true, sim: C.sim, home: C.id, category: D.category, module: D.group, name: D.name, diagnosis: D.name, who: known ? C.pt[0] : undefined, slow: false, steps: out, nsteps: out.filter(s => s.kind === 'step').length, again: [...(D.rhythm ? [['This rhythm in the heart simulator', `../heart/?ekg=${D.rhythm}`]] : []), [D.written ? 'Open this case in the simulator' : 'Open the simulator', C.sim === 'musculoskeletal' ? `../${C.sim}/#${C.id}` : `../${C.sim}/?case=${C.id}`]] };
  }

  function own(C, rnd) {
    const at = {}, end = [], M = C.more || {}, tx = C.steps.filter(s => s.kind === 'tx'), op = C.steps.filter(s => s.kind === 'op');
    if (C.sim === 'senses' && M.wrong?.length >= 3) for (const s of shuffle(tx, rnd).slice(0, 2)) {
      const opts = shuffle([[s.t, `Yes. ${s.why || plain(s.html)}`, 1], ...shuffle(M.wrong, rnd).slice(0, 3)], rnd); if (end.some(q => q.options.some(o => o[0] === s.t))) continue;
      end.push({ kind: 'ask', topic: 'Treatment', q: 'Which of these belongs in the care of this patient?', options: opts.map(o => [o[0], o[1]]), answer: opts.findIndex(o => o[2]) });
    }
    if (C.sim === 'surgery') {
      const pick = op.map((s, i) => [s, i]).filter(([s, i]) => i > 1 && i < op.length - 1 && s.why && s.why.length < 190);
      for (const [s, i] of shuffle(pick, rnd).slice(0, 3)) { const w = shuffle(pick.filter(x => x[0] !== s), rnd).slice(0, 3); if (w.length < 3) break;
        const opts = shuffle([[s.why, `Yes. ${s.detail || plain(s.html)}`, 1], ...w.map(([o]) => [o.why, `That is the reason for another step: ${low(o.t)}.`])], rnd); (at[i] = at[i] || []).push({ kind: 'ask', topic: 'Why this step', q: `Why is this step done: ${low(s.t)}?`, options: opts.map(o => [o[0], o[1]]), answer: opts.findIndex(o => o[2]) }); }
      const nx = op.map((s, i) => i).filter(i => i > 0 && i < op.length - 4); for (const i of shuffle(nx, rnd).slice(0, 2)) { const w = shuffle(op.slice(i + 2), rnd).slice(0, 3); if (w.length < 3) continue;
        const opts = shuffle([[op[i + 1].t, `Yes. ${plain(op[i + 1].html)}`, 1], ...w.map(o => [o.t, `That comes later. ${o.why || ''}`.trim()])], rnd); (at[i] = at[i] || []).push({ kind: 'ask', topic: 'What comes next', q: 'What comes next in this operation?', options: opts.map(o => [o[0], o[1]]), answer: opts.findIndex(o => o[2]) }); }
    }
    if (C.sim === 'whole') {
      const L = tx.map(s => [s, labels(s.html)]), ask = [['Watch for', 'What to watch', n => `What do you watch for: ${n}?`], ['Easy mistakes', 'Easy mistakes', n => `Which mistake is easy to make here: ${n}?`], ['Numbers to know', 'Numbers', n => `Which numbers belong here: ${n}?`]]; let last = 0, turn = 0;
      L.forEach(([s, l], i) => { if (i < 2 || i - last < 3 || turn > 5 || s.no) return;
        for (let k = 0; k < 3; k++) { const [key, topic, ask1] = ask[(turn + k) % 3]; if (!l[key]) continue; const q = pickOne(topic, ask1(low(cap(s.t))), first(l[key]), sure(first(l[key]), l[key], fitsIn(C, name(s.t))?.why || say(s)), L.filter(x => x[0] !== s && x[1][key]).map(x => [first(x[1][key]), `This belongs to another step: ${low(cap(x[0].t))}.`]), rnd); if (q) { (at[i] = at[i] || []).push(q); last = i; turn++; return; } } });
      const early = tx.filter(s => !s.no).slice(0, 5); if (early.length === 5) (at[tx.indexOf(early[4]) + 1] = at[tx.indexOf(early[4]) + 1] || []).unshift(orderOf(early.map(s => [cap(s.t), `${dot(say(s))} ${plain(fitsIn(C, name(s.t))?.why || '')}`]), 'Put the first five things in the order they were done', 'What comes first', 5, 'Something else could not wait.'));
      const found = C.steps.filter(s => s.kind === 'cause').map(s => [cap(s.t.replace(/\s*\([^)]*\)/g, '')), first(labels(s.html)['What you find']), s]).filter(x => x[1]);
      for (const [n, f, s] of shuffle(found, rnd).slice(0, 2)) { const q = pickOne('Findings', `What do you find in this patient because of this: ${low(n)}?`, f, sure(f, say(s)), found.filter(o => o[2] !== s).map(o => [o[1], `This comes from something else: ${low(o[0])}.`]), rnd, 2); if (q) end.push(q); }
      const cl = t => cap(t.replace(/^🚫\s*/, '').replace(/^(avoid|hold|do not give|no)\s+/i, '')), yes = tx.filter(s => !s.no), help = new Set(yes.map(s => cl(s.t))), about = s => plain(s.html).split(/ Systems acting| Numbers to know| Easy to miss| How it helps/)[0].slice(0, 420);
      for (const s of shuffle(tx.filter(s => s.no && !help.has(cl(s.t))), rnd).slice(0, 2)) { const w = shuffle([...new Map(yes.map(o => [cl(o.t), o])).values()], rnd).slice(0, 3); if (w.length < 3) break;
        const opts = shuffle([[cl(s.t), `Yes. ${about(s)}`, 1], ...w.map(o => [cl(o.t), `This one helps. ${dot(about(o).split(/(?<=[.!?])\s/)[0])}`])], rnd);
        end.push({ kind: 'ask', topic: 'What to avoid', q: 'Which of these should wait or be avoided in this patient?', options: opts.map(o => [o[0], o[1]]), answer: opts.findIndex(o => o[2]) }); }
    }
    return { at, end };
  }
  // up to three questions from the simulator's exam bank that are about this same problem: tools/institution/bank-map.txt names them
  function bank(C, rnd) {
    const B = C.win?.EXAMX_Q, own = S().bank?.[`${C.sim}:${C.id}`]; if (!Array.isArray(B) || !own) return [];
    return own.map(i => B[i]).filter(q => Array.isArray(q?.[2]) && q[2].length === 4 && !q[5]).map(q => { const opts = shuffle(q[2].map((t, i) => [t, i ? (q[4]?.[i - 1] || 'Not this one.') : `Yes. ${q[3]}`, !i]), rnd); return { kind: 'ask', topic: q[0], q: q[1], options: opts.map(o => [o[0], o[1]]), answer: opts.findIndex(o => o[2]) }; });
  }
  return { build, skill, NAMES, plain };
})();
