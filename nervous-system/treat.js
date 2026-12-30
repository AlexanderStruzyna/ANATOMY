// Treat tab: pick a case and a level, then choose the right tests and treatments in the right order.
// Easy: the next step is shown on request, no time pressure. Medium: the patient slowly worsens until the next key
// step is done, harmful choices cost points. Extreme: faster decline, surprise events that need the right response,
// a time limit and hints cost points. The 💡 Hint button works at every level.
import {TX, CASES, GROUPS, byId} from './cases.js?v=780';
import {popup} from './xsec.js?v=780';
import {whyTx} from './casefit.js?v=780';

const $ = s => document.querySelector(s);
const el = (t, a = {}, ...kids) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v); } for (const k of kids) if (k != null && k !== false) e.append(k); return e; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// why each action is right (shown by Hint and in the debrief)
const WHY = {
  smr:'Protect the spine until injury is excluded: collar or blocks, flat, log roll. Prevents a second injury.',
  mri:'MRI shows the cord, discs, hematoma, abscess and ligaments; it is the test for any cord or cauda equina picture.',
  ctP:'Shows the retroperitoneal hematoma, its size and whether it is still bleeding.', ctHip:'Shows a concentric joint, loose fragments and an acetabular fracture after the hip is back in.', ct:'Fast CT of the spine shows fractures and alignment; done first in trauma.',
  map:'Keep MAP at least 75 to 80 and no higher than 90 to 95 mmHg for 3 to 7 days: the injured cord loses autoregulation and hypotension extends the injury.',
  atro:'High cord injury removes sympathetic tone (T1-T4 cardiac): vagal bradycardia, worst with suctioning. Atropine ready.',
  vc:'Measure vital capacity and negative inspiratory force every few hours: below 20 mL/kg (or NIF weaker than -30) means the diaphragm is failing.',
  intub:'C3-C5 keeps the diaphragm alive. A lesion at or above C5 often needs early, controlled intubation before failure.',
  decomp:'Early decompression (within 24 h) of a compressed cord improves recovery.',
  dex:'Steroids shrink the vasogenic edema around a tumor; give before definitive treatment.',
  rt:'Radiotherapy treats radiosensitive tumors or patients who cannot have surgery.',
  abx:'Epidural abscess: cultures, then broad IV cover for Staphylococcus aureus (including MRSA) and Gram negatives.',
  rev:'Bleeding into the spinal canal or around a nerve keeps expanding while anticoagulated: stop and reverse it.',
  cath:'Spinal lesions cause urinary retention: scan the bladder and drain it, or the bladder overstretches and can trigger dysreflexia.',
  ivig:'IVIG speeds recovery in GBS (equal to plasma exchange) when the patient cannot walk unaided.',
  plex:'Plasma exchange removes antibodies (GBS, myasthenic crisis, severe transverse myelitis).',
  dvt:'Paralyzed legs clot easily: LMWH and compression once bleeding risk allows.',
  turn:'Insensate skin breaks down within hours: turn every 2 hours.',
  bowel:'Neurogenic bowel needs a daily routine to avoid impaction (a dysreflexia trigger).',
  sit:'Dysreflexia: sit the patient up and lower the legs to pool blood; loosen anything tight.',
  trig:'Dysreflexia is caused by a stimulus below the injury: a full bladder (blocked catheter) first, then bowel, then skin.',
  ntg:'If the BP stays high after removing the trigger, use a short-acting antihypertensive.',
  ana:'Most radiculopathies settle in 6 to 12 weeks with analgesia and staying active.',
  flag:'Always screen for red flags: saddle numbness, bladder or bowel change, progressive weakness, fever, cancer history, trauma.',
  esi:'An epidural steroid injection can help radicular pain that persists beyond about 6 weeks.',
  splint:'A splint rests the nerve (wrist neutral at night for carpal tunnel; cock-up splint for wrist drop to prevent contracture).',
  ncs:'Nerve conduction and EMG show where the lesion is and whether axons are lost (best after about 3 weeks, when denervation appears).',
  pad:'Remove the pressure: pad the elbow, keep the fibular neck free, avoid leg crossing.',
  afo:'An ankle-foot orthosis stops tripping from foot drop.',
  ctr:'Surgical release when carpal tunnel syndrome is severe (wasting, constant numbness) or fails splinting.',
  reduce:'Reduce the dislocation first, then re-check the nerve; most neurapraxias recover.',
  explore:'Explore and repair or graft when the nerve is likely cut or does not recover by 3 to 6 months.',
  b12:'IM hydroxocobalamin straight away: B12 deficiency myelopathy recovers best when treated early.',
  stopN2O:'Nitrous oxide inactivates B12: stop it and replace B12.',
  pred:'Prednisone within 72 hours improves complete recovery in Bell palsy.',
  eye:'Incomplete eye closure risks corneal ulcer: lubricate and tape at night.',
  valac:'Antiviral within 72 hours for shingles (and herpes zoster ophthalmicus).',
  ctH:'Any sudden focal deficit is a stroke until proven otherwise: urgent CT and CT angiogram.',
  lysis:'Eligible ischemic strokes get thrombolysis or thrombectomy as fast as possible.',
  cta:'A painful third nerve palsy with a blown pupil is a posterior communicating artery aneurysm until proven otherwise.',
  coil:'Secure the aneurysm before it ruptures.',
  glu:'Pupil-sparing third nerve palsy in a vasculopath is usually microvascular: check glucose and BP, observe, it recovers in weeks.',
  icp:'A sixth nerve palsy can be a false localizing sign of raised intracranial pressure.',
  avoid:'Many drugs worsen myasthenic weakness: avoid them.',
  mob:'Critical illness weakness: early mobilization, light sedation and glucose control reduce it.',
  wean:'Wean with daily spontaneous breathing trials; treat the sepsis driving the weakness.',
  gaba:'Neuropathic pain responds to gabapentinoids or duloxetine, not standard analgesics.',
  foot:'Numb feet ulcerate: daily inspection, podiatry, glucose control.',
  us:'Diaphragm ultrasound or a fluoroscopic sniff test shows paradoxical movement of a paralyzed hemidiaphragm.',
  lary:'Hoarseness after neck or chest surgery: look at the cords (recurrent laryngeal nerve).',
  hipR:'Posterior hip dislocation stretches the sciatic nerve: reduce it urgently (within 6 h).',
  lp:'CSF shows the typical raised protein with normal cells in GBS (cytoalbuminologic dissociation) or inflammation in myelitis.',
  abG:'Anti-GQ1b antibodies support Miller Fisher syndrome.',
  hold:'In myasthenic crisis on a ventilator, hold pyridostigmine (secretions); steroids are started after IVIG or plasma exchange.',
  ophth:'Shingles on the tip of the nose (Hutchinson sign, nasociliary branch) predicts eye involvement: same-day ophthalmology.',
  physio:'Physiotherapy keeps joints moving and builds strength while the nerve recovers.',
  ecg:'Cardiac monitoring for arrhythmia (autonomic instability in high cord injury or GBS).',
  rehab:'Specialist spinal rehabilitation improves function and prevents complications.',
  sling:'Rest the shoulder briefly, then rehabilitate.',
  imaging:'MRI of the plexus and CT myelography look for root avulsion (pseudomeningocele).',
  chest:'Lower plexus signs with Horner syndrome in a smoker: look for an apical (Pancoast) tumor.',
  fasc:'Compartment syndrome needs fasciotomy.',
};
// why a wrong action is wrong
const whyOf = k => whyTx(T.id, k, WHY[k]);
const HARM = {
  mp:'High-dose methylprednisolone is not recommended for acute spinal cord injury or radiculopathy: no proven benefit, more infections and GI bleeding.',
  bed:'Strict bed rest delays recovery and risks clots and pressure sores.',
  nsaidLT:'Long-term opioids do not help radicular pain and cause dependence.',
  sux:'Succinylcholine after 48 hours of denervation (cord injury, GBS, critical illness) causes a dangerous hyperkalemic cardiac arrest.',
  steroidG:'Corticosteroids do not help Guillain-Barré syndrome.',
  folate:'Folate alone in B12 deficiency corrects the anemia while the cord damage gets worse.',
  ctr:'This is not carpal tunnel syndrome: surgery at the wrist will not help.',
  lp:'A lumbar puncture through or near an epidural abscess can spread infection into the CSF.',
  esi:'An epidural injection does nothing for cauda equina compression: it needs surgery now.',
  dvt:'Anticoagulant in a patient who is bleeding into the canal makes the hematoma grow.',
  atro:'Bradycardia is not the main problem here: the hypertension is.',
  pred:'Steroids for a stroke delay the time-critical treatment.',
  coil:'Not needed: this is a microvascular palsy, not an aneurysm.',
  glu:'Waiting is dangerous: a pupil-involving painful third nerve palsy needs an angiogram now.',
  explore:'Surgery is premature: most of these lesions recover on their own.',
};
// surprise events for Extreme: [action that answers it, message]
const EVENTS = {
  atro:'HR falls to 38 during suctioning, BP 78/40.', map:'MAP drops to 62 mmHg, warm pink feet, HR 52: neurogenic shock.', vc:'The patient is breathless and can only count to 10 in one breath.',
  intub:'SpO2 88%, paradoxical breathing, weak cough.', cath:'The lower abdomen is distended: no urine for 6 hours.', trig:'BP 210/110, pounding headache, flushed above the injury.',
  turn:'Red, non-blanching skin over the sacrum.', ecg:'Irregular pulse with swings in blood pressure.', dvt:'The left calf is swollen.', eye:'The right eye is red and gritty, and will not fully close.',
};
const LEVELS = {easy:{n:'Easy', decay:0, limit:0, hintCost:0}, medium:{n:'Medium', decay:2, limit:0, hintCost:5}, extreme:{n:'Extreme', decay:4, limit:480, hintCost:10}};

let T = null;   // running game
const pane = () => $('#p-chal');

export function renderTreat(APP) {
  const p = pane(); p.innerHTML = '';
  p.append(el('p', {class:'small'}, 'Manage a patient: choose the right tests and treatments, in order. Wrong or harmful choices cost points. The 💡 Hint button shows the next step and why.'));
  // case picker
  const sel = el('select', {'aria-label':'Case', style:'width:100%;margin:4px 0 8px'});
  sel.append(el('option', {value:''}, 'Choose a case…'));
  for (const [g, n] of GROUPS) { const og = el('optgroup', {label:n}); for (const c of CASES.filter(c => c.g === g && c.tx)) og.append(el('option', {value:c.id}, c.t)); sel.append(og); }
  sel.value = APP.case?.id || '';
  sel.onchange = () => { if (sel.value) window.__ui.loadCase(sel.value, {keepTab:1}); };
  p.append(sel);
  const lv = el('div', {class:'seg', style:'margin-bottom:8px'}); for (const [k, L] of Object.entries(LEVELS)) lv.append(el('button', {class:'btn', 'aria-pressed':(APP.tlevel || 'easy') === k, on:{click:() => { APP.tlevel = k; renderTreat(APP); }}}, L.n));
  p.append(lv);
  p.append(el('p', {class:'small'}, {easy:'Easy: no time pressure; the patient does not get worse.', medium:'Medium: the patient slowly worsens until you do the next key step; harmful choices cost points.', extreme:'Extreme: faster decline, an 8-minute limit, surprise events that need the right response, and hints cost points.'}[APP.tlevel || 'easy']));
  const c = APP.case;
  if (!c) { p.append(el('p', {}, 'Pick a case above, or random: '), el('button', {class:'btn', on:{click:() => { const list = CASES.filter(x => x.tx); window.__ui.loadCase(list[Math.floor(Math.random() * list.length)].id, {keepTab:1}); }}}, '🎲 Random case')); return; }
  p.append(el('div', {class:'note'}, el('b', {}, c.t + '. '), c.story));
  p.append(el('button', {class:'btn go', style:'margin:8px 0', on:{click:() => start(APP)}}, T && T.id === c.id && !T.done ? '↺ Restart' : '▶ Start'));
  if (T && T.id === c.id) { p.append(el('h4', {}, 'Log')); const lg = el('div', {id:'tlogP', class:'small'}); for (const l of T.log) lg.append(logLine(l)); p.append(lg); if (T.done) p.append(debrief(APP)); }
}
export function treatNow(APP) { if (APP.case?.tx) start(APP); }   // the case card's 🎯 Jump to treat button
function start(APP) {
  const c = APP.case, L = LEVELS[APP.tlevel || 'easy'];
  stop();
  const pool = new Set([...c.tx.steps, ...c.tx.ok, ...c.tx.harm]);
  const others = shuffle(Object.keys(TX).filter(k => !pool.has(k))).slice(0, Math.max(3, 12 - pool.size));
  T = {id:c.id, lvl:APP.tlevel || 'easy', L, steps:[...c.tx.steps], ok:new Set(c.tx.ok), harm:new Set(c.tx.harm), done:false, did:new Set(), next:0, score:100, status:100, t0:Date.now(), last:Date.now(), log:[], hints:0, ev:null, evAt:0, evDone:new Set(),
    actions:shuffle([...pool, ...others])};
  log('info', `Started (${L.n}). ${c.sum}.`);
  if (T.lvl === 'extreme') T.evAt = Date.now() + 25000 + Math.random() * 30000;
  T.timer = setInterval(() => tick(APP), 1000);
  const pp = popup('popT'); pp.classList.add('on'); pp.classList.remove('min'); pp.querySelector('.et').textContent = 'Treat: ' + c.t;
  if (!pp.dataset.tw) { pp.dataset.tw = 1; pp.addEventListener('closed', () => { if (T && !T.done) { log('info', 'Paused (panel closed). Press Start to restart.'); stop(); renderTreat(APP); } }); }
  drawPop(APP); renderTreat(APP);
}
function stop() { if (T?.timer) clearInterval(T.timer); if (T) T.timer = null; }
function log(kind, msg) { T.log.push({kind, msg, t:Math.round((Date.now() - T.t0) / 1000)}); }
const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function logLine(l) { const col = {good:'#7ee3a1', bad:'#ff8a7a', ok:'#cfe3ee', info:'#9fb3bf', ev:'#ffd27f', hint:'#ffe39a'}[l.kind]; return el('div', {style:`color:${col};margin:2px 0`}, el('span', {style:'opacity:.6'}, fmt(l.t) + ' '), l.msg); }
function tick(APP) {
  if (!T || T.done) return;
  const now = Date.now(), el2 = (now - T.t0) / 1000;
  if (T.L.decay && now - T.last > 15000) { T.status = Math.max(0, T.status - T.L.decay); T.last = now - 10000; if (T.status % 10 < T.L.decay) log('bad', 'The patient is getting worse while the next key step waits.'); }
  if (T.lvl === 'extreme' && !T.ev && now > T.evAt) {
    const cands = Object.keys(EVENTS).filter(k => (T.ok.has(k) || T.steps.includes(k)) && !T.evDone.has(k));
    if (cands.length) { const k = cands[Math.floor(Math.random() * cands.length)]; T.ev = {k, at:now}; log('ev', '⚠ ' + EVENTS[k]); }
    T.evAt = now + 60000 + Math.random() * 40000;
  }
  if (T.ev && now - T.ev.at > 30000) { T.status = Math.max(0, T.status - 15); T.score -= 10; log('bad', `Event not handled in time (needed: ${TX[T.ev.k]}).`); T.evDone.add(T.ev.k); T.ev = null; }
  if (T.L.limit && el2 > T.L.limit) finish(APP, 'Time is up.');
  if (T.status <= 0) finish(APP, 'The patient deteriorated: neurological deficit worsened.');
  drawPop(APP, true);
}
function choose(APP, k) {
  if (!T || T.done) return;
  if (T.ev && T.ev.k === k) { log('good', `✓ ${TX[k]}. ${whyOf(k)}`); T.evDone.add(k); T.ev = null; T.did.add(k); T.status = Math.min(100, T.status + 8); return after(APP); }
  if (T.did.has(k)) { log('info', `Already done: ${TX[k]}.`); return after(APP); }
  if (T.harm.has(k)) { T.score -= 15; T.status = Math.max(0, T.status - (T.lvl === 'easy' ? 0 : 12)); log('bad', `✗ ${TX[k]}: ${HARM[k] || 'Not appropriate here and may cause harm.'}`); T.did.add(k); return after(APP); }
  const i = T.steps.indexOf(k);
  if (i >= 0) {
    if (i === T.next) { log('good', `✓ ${TX[k]}. ${whyOf(k)}`); }
    else if (i > T.next) { T.score -= T.lvl === 'easy' ? 0 : 5; log('ok', `✓ ${TX[k]}, but something should come first (${T.steps.slice(T.next, i).filter(s => !T.did.has(s)).length} step${T.steps.slice(T.next, i).length > 1 ? 's' : ''} earlier).`); }
    T.did.add(k); while (T.next < T.steps.length && T.did.has(T.steps[T.next])) T.next++;
    T.status = Math.min(100, T.status + 6); T.last = Date.now();
    if (T.next >= T.steps.length) return finish(APP, 'All key steps done.');
    return after(APP);
  }
  if (T.ok.has(k)) { log('ok', `✓ Reasonable: ${TX[k]}. ${whyOf(k)}`); T.did.add(k); return after(APP); }
  T.score -= 5; log('bad', `✗ ${TX[k]}: not indicated in this case.`); T.did.add(k); after(APP);
}
function after(APP) { drawPop(APP); const lg = $('#tlogP'); if (lg) { lg.innerHTML = ''; for (const l of T.log) lg.append(logLine(l)); } }
function hint(APP) {
  if (!T || T.done) return;
  T.hints++; if (T.L.hintCost) T.score -= T.L.hintCost;
  const k = T.ev ? T.ev.k : T.steps[T.next];
  log('hint', `💡 Next: ${TX[k]}. ${whyOf(k)}${T.L.hintCost ? ` (−${T.L.hintCost} points)` : ''}`);
  T.hintK = k; after(APP);
}
function finish(APP, why) {
  if (!T || T.done) return; T.done = true; stop();
  const missed = T.steps.filter(s => !T.did.has(s)); T.score -= missed.length * 10; T.score = Math.max(0, Math.min(100, T.score));
  log(missed.length ? 'bad' : 'good', why + (missed.length ? ` Missed: ${missed.map(s => TX[s]).join('; ')}.` : ''));
  drawPop(APP); renderTreat(APP);
}
function debrief(APP) {
  const c = APP.case; const b = el('div', {class:'note', style:'margin-top:8px'});
  b.append(el('h4', {}, `Score ${T.score}/100 ${T.score >= 85 ? '🏆' : T.score >= 60 ? '👍' : '📚'}`));
  b.append(el('p', {}, el('b', {}, 'Ideal order: '), T.steps.map(s => TX[s]).join(' → ')));
  if (c.tx.ok.length) b.append(el('p', {}, el('b', {}, 'Also reasonable: '), c.tx.ok.map(s => TX[s]).join('; ')));
  if (c.tx.harm.length) b.append(el('p', {}, el('b', {}, 'Avoid: '), c.tx.harm.map(s => `${TX[s]} (${HARM[s] || 'harmful here'})`).join(' ')));
  if (c.tx.extra) b.append(el('p', {}, el('b', {}, 'Note: '), c.tx.extra));
  b.append(el('ul', {}, ...(c.key || []).map(k => el('li', {}, k))));
  b.append(el('button', {class:'btn', on:{click:() => start(APP)}}, '↺ Try again'));
  return b;
}
function drawPop(APP, light) {
  const p = $('#popT'), b = p.querySelector('.eb'); if (!T) return;
  const elapsed = Math.round((Date.now() - T.t0) / 1000);
  const col = T.status > 70 ? '#7ee3a1' : T.status > 40 ? '#ffd27f' : '#ff6b5e';
  const bar = el('div', {style:'display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:4px 0 8px'},
    el('span', {}, '⏱ ' + (T.L.limit ? fmt(Math.max(0, T.L.limit - elapsed)) + ' left' : fmt(elapsed))),
    el('span', {}, 'Score ', el('b', {}, String(Math.max(0, T.score)))),
    el('span', {style:'flex:1;min-width:120px'}, el('span', {class:'small'}, 'Patient '), el('span', {style:'display:inline-block;width:70%;height:9px;border-radius:5px;background:#22303b;vertical-align:middle'}, el('span', {style:`display:block;height:100%;width:${T.status}%;background:${col};border-radius:5px`}))));
  if (light && b.firstChild) { b.firstChild.replaceWith(bar); const evb = b.querySelector('#tev'); if (evb) evb.replaceWith(evBox()); return; }
  b.innerHTML = ''; b.append(bar, evBox());
  if (T.done) { b.append(el('p', {}, el('b', {}, `Finished. Score ${T.score}/100.`), ' The full debrief is in the Treat tab.')); b.append(el('button', {class:'btn', on:{click:() => window.__ui.openTab('chal')}}, 'Open debrief')); return; }
  b.append(el('p', {class:'small', style:'margin:0 0 6px'}, `Step ${Math.min(T.next + 1, T.steps.length)} of ${T.steps.length}. Choose the next action:`));
  const g = el('div', {style:'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px'});
  for (const k of T.actions) { const done = T.did.has(k), good = done && (T.steps.includes(k) || T.ok.has(k)), bad = done && !good;
    g.append(el('button', {class:'btn sm', style:`text-align:left;white-space:normal;line-height:1.25;${good ? 'border-color:#3c8f5a;opacity:.7' : bad ? 'border-color:#a33;opacity:.6' : ''}${T.hintK === k && !done ? ';box-shadow:0 0 0 2px #ffe39a' : ''}`, on:{click:() => choose(APP, k)}}, (good ? '✓ ' : bad ? '✗ ' : '') + TX[k])); }
  b.append(g);
  b.append(el('div', {style:'display:flex;gap:6px;margin-top:8px;flex-wrap:wrap'}, el('button', {class:'btn', on:{click:() => hint(APP)}}, '💡 Hint'), el('button', {class:'btn', on:{click:() => finish(APP, 'Stopped.')}}, 'Finish')));
  const last = T.log.slice(-10).reverse(); if (last.length) b.append(el('div', {class:'small chhead', style:'margin-top:8px'}, 'Your choices so far (newest first)'), el('div', {class:'small'}, ...last.map(logLine)));
}
function evBox() { return el('div', {id:'tev'}, T?.ev ? el('div', {class:'note', style:'border-color:#ffb347;color:#ffd27f;margin-bottom:6px'}, '⚠ ' + EVENTS[T.ev.k] + ` Respond within ${Math.max(0, 30 - Math.round((Date.now() - T.ev.at) / 1000))} s.`) : ''); }
