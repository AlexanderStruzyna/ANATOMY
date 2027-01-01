// Treat tab: pick a case and a difficulty, then manage the patient with the real physiology running.
// Easy: hints for the next step, the patient does not get worse. Medium: no hints, the patient slowly worsens
// until you act, 8-minute limit. Extreme: faster decline, surprise complications (tube problems, pneumothorax,
// plugs, oxygen failure, vomiting) and harmful choices count against you.
import {WHY7} from './cases7.js?v=1191';
import {Sx, onVent, estPplat} from './phys.js?v=931';
import {VS} from './path.js?v=931';
import {TX, ramp} from './tx.js?v=1191';
import {CASES, VENT_ACTIONS} from './cases.js?v=1191';

const $ = s => document.querySelector(s);
const h = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v); } if (html) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const nameOf = k => (TX[k] || VENT_ACTIONS[k])?.n || k;

// why each step matters (shown as hints in Easy and in the debrief)
const WHY = {
  nc:'Low-flow oxygen for mild hypoxemia; titrate to SpO2 94–98% (88–92% if CO2 retention is a risk).',
  venturi:'Fixed, controlled FiO2 for CO2 retainers.',
  nrb:'High FiO2 quickly while you sort out the cause.',
  hfnc:'Heated high flow: precise FiO2, dead-space washout and a little PEEP. Often avoids intubation in hypoxemic failure.',
  niv:'BiPAP rests tired muscles and blows off CO2 (COPD) or pushes fluid back out of the alveoli (cardiogenic edema).',
  o2down:'Too much oxygen raises CO2 in COPD: target 88–92%.',
  bvm:'DOPE first step: take the patient off the ventilator and bag with 100% O2. If the problem goes away, it was the machine or circuit.',
  intubate:'Secure the airway when oxygenation, ventilation or airway protection fails.',
  extubate:'Extubate once the SBT is passed and the airway is protected.',
  suction:'Clear secretions or a plug from the tube.',
  ettback:'The tube is too deep (right main bronchus): pull back until both sides ventilate.',
  advance:'The tube is too high, cuff at the cords: advance it.',
  reintubate:'The tube is out or in the esophagus (no EtCO2 waveform): re-intubate.',
  cuff:'Re-inflate the cuff to stop the leak.',
  naloxone:'Reverses opioid respiratory depression; titrate to breathing.',
  needleR:'Tension pneumothorax on the right: decompress now, before imaging.',
  needleL:'Tension pneumothorax on the left: decompress now, before imaging.',
  ctubeR:'Definitive drainage of air, blood or pus on the right.',
  ctubeL:'Definitive drainage of air, blood or pus on the left.',
  thoraR:'Drain the large effusion to re-expand the lung.',
  bronch:'Remove a mucus plug, find a bleeding source or retrieve a foreign body.',
  situp:'Sitting up lowers the diaphragm and raises FRC; less venous return in edema.',
  semi:'Head up 30–45° reduces aspiration.',
  prone:'Proning recruits the dorsal lung and evens out ventilation: lowers mortality in moderate–severe ARDS (PROSEVA).',
  gooddown:'Good lung down: blood goes to the dependent, healthy lung.',
  alb:'Beta-2 agonist reverses bronchospasm.',
  ipra:'Antimuscarinic added to albuterol in severe asthma and COPD.',
  steroid:'Steroids reduce airway inflammation (asthma, COPD) and mortality in COVID on oxygen. In pneumonia they are for severe cases only (ATS 2025), not influenza.',
  mag:'IV magnesium for severe asthma not responding to nebulizers.',
  epi:'Epinephrine IM first in anaphylaxis: reverses airway swelling and shock.',
  abx:'Antibiotics within 1 hour when sepsis is likely or there is shock; source control if there is pus.',
  lasix:'Removes fluid in volume overload once the pressure is supported.',
  ntg:'High-dose nitrate drops preload and afterload in hypertensive pulmonary edema (SCAPE).',
  fluids:'Fill a dry, septic circulation (not in edema).',
  norepi:'Vasopressor for MAP < 65 (60 to 65 is acceptable at first from age 65 in septic shock); in PE it keeps the RV perfused.',
  paralyse:'Paralysis briefly in severe ARDS with dyssynchrony.',
  wake:'Lighten sedation each day (SAT) before the breathing trial (SBT).',
  heparin:'Anticoagulate PE as soon as it is suspected.',
  tpa:'Thrombolysis for PE with shock (high risk) once you have checked for recent surgery, stroke or bleeding, or during cardiac arrest from PE: keep CPR going 60–90 minutes after giving it.',
  doac:'Low-risk PE (sPESI 0, normal RV): a DOAC such as apixaban or rivaroxaban, often as an outpatient.',
  lmwh:'Low-molecular-weight heparin is the first-choice injection for most PE. It is also the one for pregnancy: DOACs and warfarin cross the placenta.',
  cdt:'When lysis is contraindicated or has failed: catheter-directed therapy or surgical embolectomy removes the clot.',
  airpos:'Air embolism: left side down and head down keeps the air in the right atrium apex away from the outflow tract; aspirate it via the central line, 100% O2.',
  endart:'CTEPH: pulmonary endarterectomy can cure it; balloon angioplasty or riociguat if inoperable. Lifelong anticoagulation.',
  cpr:'No pulse: start high-quality compressions straight away.',
  rosc:'Check for a pulse every 2 minutes and treat the reversible cause (the 4 Hs and 4 Ts).',
  txa:'Tranexamic acid for bleeding.',
  insulin:'Fixed-rate insulin switches off ketone production; the acidosis and the Kussmaul breathing settle as bicarbonate recovers.',
  ventleak:'Less pressure and less flow across the leak lets it seal.',
  icat:'Stop the ACE inhibitor for life. Icatibant is an uncertain add-on once the airway is safe.',
  methblue:'Methylene blue turns ferric iron back to ferrous iron, so hemoglobin can carry oxygen.',
  vori:'Voriconazole or isavuconazole treats the mold; more antibacterials do not.',
  airrepair:'A torn main bronchus needs surgery, not more drains.',
  diaphrepair:'The tear never heals by itself: put the organs back and close it.',
  neckdrain:'Drain the pus and remove the tooth once the airway is secure.',
  comfort:'Treat pain and air hunger before reducing support.',
  glyco:'Dries secretions before the tube comes out.',
  palext:'Reduce support in steps with distress treated at each one, then remove the tube.',
  blood:'Replace blood loss.',
  pain:'Analgesia lets the patient breathe deeply and cough (rib fractures).',
  hydroxo:'Cyanide antidote in smoke inhalation with high lactate.',
  hbo:'100% oxygen shortens the COHb half-life.',
  ivig:'Immunotherapy for myasthenic crisis or Guillain–Barré.',
  vt6:'Lung-protective ventilation: VT 6 mL/kg predicted body weight, plateau ≤ 30.',
  peep:'Higher PEEP keeps recruited alveoli open (ARDSnet table).',
  ventslow:'Lower rate and faster flow give more time to breathe out and less auto-PEEP.',
  sbt:'Spontaneous breathing trial on low support: the test that decides extubation. Wait for the result (about a minute here) before extubating.',
  restsupport:'Failing the SBT: back to full support, rest and find the cause.',
};
Object.assign(WHY, WHY7);

// surprise complications for Extreme: start() changes the patient, fixed() says when it is solved
const EVENTS = {
  plug:{when:() => onVent(), msg:'High-pressure alarm: Ppeak is climbing but the plateau is not. Something is blocking the tube.', start() { Sx.ett.obst = 0.65; ramp(VS.muc, 7, 0.9, 3, 7); }, fixed:() => Sx.ett.obst < 0.15, fix:['suction', 'bronch', 'bvm']},
  displace:{when:() => onVent() && Sx.ett.pos === 'trach', msg:'The patient coughs violently while being turned. Low-volume alarm and an audible leak from the mouth.', start() { Sx.ett.pos = 'high'; Sx.ett.cuff = 0.4; Sx.ett.depth = 19; VS.dev.ett = 'high'; }, fixed:() => Sx.ett.pos === 'trach', fix:['advance', 'reintubate']},
  ptx:{when:() => onVent() && !Sx.dx.ptx, msg:'Sudden desaturation and hypotension. Peak AND plateau pressures jump. Breath sounds absent on the right.', start() {
    Sx.dx.ptx = {side:0, tension:true}; Sx.dx.ptxShunt = 0.12; Sx.pat.tension = 0.55; Sx.pat.tensionSide = 0; Sx.pat.shunt += 0.1;
    ramp(VS.col, 0, 0.85, 4, 0); ramp(VS.ten, 0, 0.8, 4, 0); ramp(VS, 'shift', 2, 4); }, fixed:() => Sx.pat.tension < 0.3, fix:['needleR', 'ctubeR']},
  o2fail:{when:() => onVent(), msg:'The wall oxygen supply fails. SpO2 is drifting down; FiO2 reads 21% whatever you set.', start() { Sx.o2fail = true; }, fixed:() => !Sx.o2fail, fix:['bvm']},
  vomit:{when:() => !Sx.intubated && !Sx.dx.vomit, msg:'The patient vomits while lying back.', start() { Sx.dx.vomit = true; Sx.dx.secretions = true; Sx.pat.secretions = Math.min(1, (Sx.pat.secretions || 0) + 0.6); Sx.pat.shunt += 0.08; ramp(VS.muc, 7, 0.6, 2, 7); }, fixed:() => Sx.pat.secretions < 0.3 || Sx.intubated, fix:['suction', 'semi', 'intubate']},
  spasm:{when:() => !Sx.dx.bronchospasm, msg:'Wheeze and rising airway pressures: bronchospasm.', start() { Sx.dx.bronchospasm = true; this.R0 = Sx.pat.R * 1.4; Sx.pat.R *= 2.2; Sx.pat.Rexp *= 2.4; ramp(VS, 'spasm', 0.7, 5); }, fixed() { return Sx.pat.R < this.R0; }, fix:['alb', 'ipra']},
  tire:{when:() => !Sx.intubated, msg:'The patient is tiring: paradoxical breathing, can only say single words.', start() { Sx.pat.fatigue = Math.min(1, (Sx.pat.fatigue || 0) + 0.55); }, fixed:() => Sx.intubated || Sx.dev === 'niv', fix:['niv', 'intubate']},
};

const LIMIT = {easy:0, medium:480, extreme:420};
const DECLINE = {easy:0, medium:0.0012, extreme:0.003};
let T = null, APP = null, pane = null;

// a short summary of the running challenge for the floating Treatments box
// hint on demand at any level: the first hint gives the reason, a second one for the same step names the treatment
export function giveHint() {
  if (!T || T.over) return '';
  const keys = T.c.key, nx = T.ev ? T.ev.e.fix[0] : keys.find(k => !T.done.has(k));
  if (!nx) { log('💡 All key steps done: hold the patient stable.'); return 'All key steps done. Keep the patient stable for 15 seconds.'; }
  T.hints = (T.hints || 0) + 1; T.hintFor = T.hintFor === nx ? T.hintFor : (T.hintN = 0, nx); T.hintN++;
  const why = T.ev ? 'Active problem: ' + T.ev.e.msg : (WHY[nx] || '');
  const t = T.hintN > 1 || T.lvl === 'easy' ? `${why} Try: ${nameOf(nx)}.` : why + ' (Tap Hint again to see the treatment.)';
  let box = $('#trhint'); if (!box) { box = h('div', {id:'trhint', class:'tid'}); $('#trev')?.after(box); }
  box.innerHTML = '<b>💡 Hint:</b> ' + esc(t); log('💡 Hint used');
  return t;
}
export function treatState() {
  if (!T || T.over) return null;
  const keys = T.c.key, nx = keys.find(k => !T.done.has(k));
  return {lvl:T.lvl, s:score(), done:T.done.size, n:keys.length, t:fmtT(T.t), lim:LIMIT[T.lvl] ? fmtT(LIMIT[T.lvl]) : '', ev:T.ev?.e.msg || '', hint:T.lvl === 'easy' && nx ? nameOf(nx) + ': ' + (WHY[nx] || '') : '', hints:T.hints || 0, stable:T.stableT > 0 && T.done.size === keys.length ? Math.floor(T.stableT) : 0, doneKeys:[...T.done]};
}
export function score() {
  if (Sx.arrest) return 0;
  let s = 100;
  if (Sx.SpO2 < 92) s -= (92 - Sx.SpO2) * 3.5;
  if (Sx.pH < 7.25) s -= (7.25 - Sx.pH) * 220; if (Sx.pH > 7.55) s -= (Sx.pH - 7.55) * 200;
  if (Sx.MAP < 65) s -= (65 - Sx.MAP) * 2.5;
  if (onVent()) { const pp = estPplat(); if (pp > 30) s -= (pp - 30) * 4; }
  else if (Sx.RRtot > 30) s -= (Sx.RRtot - 30) * 2;
  return clamp(s, 0, 100);
}

export function initTreat(app) {
  APP = app; pane = $('#p-chal');
  window.addEventListener('sim-action', e => onAction(e.detail));
  menu();
}

let lvlSel = 'easy';
// right = a key step of this case; harmful, or without effect on this patient = wrong; the rest is allowed but not what the case turns on
export function verdict(id, r) {
  const keys = APP.case?.key || []; if (!r || r.kind === 'pending') return '';
  return r.kind === 'bad' ? 'bad' : keys.includes(id) || T?.ev?.e.fix.includes(id) ? 'ok' : r.kind === 'mid' ? 'no' : 'mid';
}
// the answer to a treatment, shown in the Treat menu while a patient is being treated (false = not treating, show it the usual way)
export function treatSay(html, kind, id) {
  const box = $('#trres'); if (!T || T.over || !box || !pane.getClientRects().length) return false;
  const v = id ? verdict(id, {kind}) : kind === 'bad' ? 'bad' : 'info';
  box.innerHTML = TK.res(v, id ? esc(nameOf(id)) : kind === 'bad' ? '⚠ Careful' : 'What happened', html, v === 'ok' && WHY[id] ? `<p>${esc(WHY[id])}</p>` : '', v === 'mid' ? {tag:'Allowed, but not a key step here'} : v === 'no' ? {tag:'Does not help this patient now'} : {});
  return true;
}
function menu() {
  T = null; pane.innerHTML = ''; TK.unset();
  pane.append(h('h2', {}, '🎯 Treat the patient'));
  pane.append(h('p', {class:'small'}, 'Pick a case and a level. The physiology keeps running: every choice changes the lungs, the monitor and the blood gas. Use the buttons here, the Ventilator tab and the Cases tab.'));
  const sel = {value:APP.case?.key?.length ? APP.case.id : CASES.find(c => (c.key || []).length).id};
  const chosen = h('p', {class:'small'});
  const show = () => chosen.innerHTML = 'Tap a case below to start it straight away, or press Start. Current: <b>' + esc(CASES.find(c => c.id === sel.value).t) + '</b>';
  const picker = APP.casePicker({cur:sel.value, label:'Cases (tap a group to open it)', filter:c => (c.key || []).length, onPick:id => { sel.value = id; show(); start(id, lvlSel); }});
  const lvlBox = h('div', {class:'seg', role:'group', 'aria-label':'Level'});
  pane.append(h('h3', {}, 'Level'), lvlBox, chosen);
  pane.append(picker); show();
  const lv = [['easy', '🟢 Easy', 'Hints for each step. The patient waits for you.'], ['medium', '🟠 Medium', 'Hints only when you tap 💡 Hint. The patient slowly worsens until you act. 8 minutes.'], ['extreme', '🔴 Extreme', 'Faster decline, surprise complications, and wrong moves count. 💡 Hint still works but is logged. 7 minutes.']];
  for (const [k, n, d] of lv) { const b = h('button', {class:'btn', 'aria-pressed':k === lvlSel, title:d, style:'white-space:normal'}, n); b.onclick = () => { lvlSel = k; lvlBox.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); lvDesc.textContent = d; }; lvlBox.append(b); }
  const lvDesc = h('p', {class:'small'}, lv.find(x => x[0] === lvlSel)[2]); lvlBox.after(lvDesc);
  const go = h('button', {class:'btn go', style:'width:100%;margin:6px 0 4px', onclick:() => start(sel.value, lvlSel)}, '▶ Start this case'); chosen.after(go);
  pane.append(h('div', {class:'tid'}, '<b>How you are scored:</b> the stability bar combines SpO2, pH, blood pressure, plateau pressure (on the ventilator) and breathing rate. Win by doing the key steps and holding stability at 70 or more for 15 seconds.'));
}

export function treatCase(id) { start(id, lvlSel); }   // the case card's 🎯 Jump to treat button
function start(id, lvl) {
  APP.loadCase(id);
  const c = APP.case;
  T = {id, lvl, c, t:0, done:new Set(), harms:[], log:[], stableT:0, ev:null, evT:lvl === 'extreme' ? 60 + Math.random() * 50 : 1e9, evCount:0, fixedEv:[], over:false, low:0, best:score()};
  build(); TK.top(pane);
}

function build() {
  const c = T.c; pane.innerHTML = '';
  const set = h('details', {class:'tkset'}, '<summary></summary>'), sg = h('div', {class:'seg'});
  for (const k of ['easy', 'medium', 'extreme']) sg.append(h('button', {class:'btn', 'aria-pressed':k === T.lvl, onclick:() => { lvlSel = k; start(c.id, k); }}, k[0].toUpperCase() + k.slice(1)));
  set.append(sg, h('button', {class:'btn', style:'margin-top:8px', onclick:menu}, 'Choose another patient'));
  pane.append(set, h('h3', {}, esc(c.t)), h('p', {class:'tkstory'}, esc(c.sum)));
  pane.append(h('div', {id:'trstat', style:'margin:6px 0'}));
  pane.append(h('div', {class:'small tkv1', id:'trvit'}), h('div', {id:'trev'}), h('div', {id:'trres', style:'display:contents'}));
  if (T.lvl === 'easy') pane.append(h('div', {id:'trhint', class:'tid'}));
  pane.append(h('div', {id:'trtop'}));
  pane.append(h('h3', {}, 'Treatments'), h('div', {id:'trbar'}));
  const keys = c.key.filter(k => TX[k] || VENT_ACTIONS[k]);
  let ids = Object.keys({...TX, ...VENT_ACTIONS});
  const groups = {};
  for (const k of ids) (groups[(TX[k] || VENT_ACTIONS[k]).grp] ||= []).push(k);
  for (const [g, ks] of Object.entries(groups)) {
    const d = h('details', {class:'grp'}, `<summary>${esc(g)}</summary>`); d.open = T.lvl === 'easy' && ks.some(k => keys.includes(k));
    const b = h('div', {class:'tx'});
    for (const k of ks) { const x = h('button', {class:'btn', 'data-tk':k}, esc(nameOf(k))); x.onclick = () => APP.applyAction(k); b.append(x); }
    d.append(b); pane.append(d);
  }
  const bar = h('div', {class:'bar', style:'margin-top:10px'});
  bar.append(h('button', {class:'btn', onclick:() => giveHint()}, '💡 Hint'), h('button', {class:'btn', onclick:() => $$tab('vent')}, '🫁 Ventilator tab'), h('button', {class:'btn', onclick:() => window.__sim?.showABG?.()}, '🩸 ABG'), h('button', {class:'btn warn', onclick:() => finish(false, 'You stopped the scenario.')}, 'Stop'));
  // Hint and the choices so far (✓ right, ✗ harmful, with the reason) sit above the action list
  pane.querySelector('#trbar').append(bar); pane.append(h('div', {id:'trlog'}));
  TK.setup(T.lvl); draw();
}
const $$tab = p => [...document.querySelectorAll('.tab')].find(t => t.dataset.p === p)?.click();

function onAction(d) {
  if (!T || T.over) return;
  const id = d.id, r = d.r || {kind:'ok'};
  if (id.startsWith('knob-')) { log('Ventilator: ' + id.slice(5) + ' changed'); return; }
  const keys = T.c.key;
  let txt = nameOf(id);
  const v = verdict(id, r);
  if (r.kind === 'bad') { T.harms.push(id); txt = '⚠️ ' + txt; if (T.lvl === 'extreme') { Sx.pat.shunt += 0.03; Sx.mapDrug = (Sx.mapDrug || 0) - 4; } }
  else if (keys.includes(id) && !T.done.has(id)) { T.done.add(id); txt = '✅ ' + txt; }
  else if (T.ev && T.ev.e.fix.includes(id)) txt = '🛠 ' + txt;
  else txt = '• ' + txt;
  // the reason, so the list under Hint reads like a debrief: ✓ why it helps, ✗ why it harms
  const plain = s => String(s || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const why = v === 'bad' || v === 'no' ? plain(r.msg) : keys.includes(id) ? (WHY[id] || '') : '';
  log(txt.replace(/^⚠️ /, '✕ ').replace(/^✅ /, '✓ ').replace(/^• /, v === 'no' ? '✕ ' : v === 'ok' ? '✓ ' : '• ') + (why ? ': ' + why : ''), v || 'mid');
  const b = pane.querySelector(`[data-tk="${id}"]`); if (b) { b.classList.toggle('tkok', v === 'ok'); b.classList.toggle('tkbad', v === 'bad' || v === 'no'); b.classList.toggle('tkmid', v === 'mid'); }
  if (T.lvl === 'extreme' && T.harms.length >= 4) finish(false, 'Too many harmful interventions.');
}
function log(m, k = 'mid') { T.log.push([k, `${fmtT(T.t)} ${m}`]); const l = $('#trlog'); if (l) l.innerHTML = TK.log(T.log.slice().reverse().map(([k, x]) => [k, esc(x)])); }
const fmtT = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

export function treatTick(dt) {
  if (!T || T.over) return;
  if (APP.case.id !== T.id) { T = null; menu(); return; }   // another case was loaded from the Cases tab
  T.t += dt;
  const keys = T.c.key, progress = keys.length ? T.done.size / keys.length : 1;
  // untreated patients worsen (time-lapse), less as the key steps get done
  const dec = DECLINE[T.lvl] * dt * (1 - progress);
  if (dec > 0) { Sx.pat.shunt = Math.min(0.6, Sx.pat.shunt + dec * 0.6); Sx.pat.fatigue = Math.min(1, (Sx.pat.fatigue || 0) + dec); }
  // complications
  if (T.lvl === 'extreme') {
    if (!T.ev && T.t > T.evT && T.evCount < 2) {
      const opts = Object.entries(EVENTS).filter(([k, e]) => e.when() && !T.fixedEv.includes(k));
      if (opts.length) { const [k, e] = opts[Math.floor(Math.random() * opts.length)]; e.start(); T.ev = {k, e, t:T.t}; T.evCount++; log('🚨 ' + e.msg, 'bad'); APP.note('<b>Complication:</b> ' + esc(e.msg), 'bad'); }
      T.evT = T.t + 70 + Math.random() * 60;
    }
    if (T.ev && T.t - T.ev.t > 6 && T.ev.e.fixed()) { log('🛠 Complication fixed (' + fmtT(T.t - T.ev.t) + ')', 'ok'); T.fixedEv.push(T.ev.k); T.ev = null; }
  }
  const s = score(); T.best = Math.max(T.best, s);
  if (s < 5) T.low += dt; else T.low = 0;
  T.stableT = s >= 70 ? T.stableT + dt : 0;
  if (progress >= 1 && !T.ev && (T.lvl === 'easy' || T.stableT >= 15)) finish(true);
  else if (LIMIT[T.lvl] && T.t > LIMIT[T.lvl]) finish(false, 'Time is up.');
  else if (T.low > 45) finish(false, Sx.arrest ? 'The patient arrested and did not recover.' : 'The patient stayed critically unstable for too long.');
  draw();
}

let lastDraw = 0;
function draw() {
  const now = performance.now(); if (now - lastDraw < 400) return; lastDraw = now;
  const st = $('#trstat'); if (!st || !T) return;
  const s = score(), col = s >= 70 ? '#3fbf7f' : s >= 40 ? '#e0a53a' : '#e05a4a';
  const keys = T.c.key;
  st.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:13px"><span>Stability <b>${Math.round(s)}</b></span><span>Steps ${T.done.size}/${keys.length}</span><span>⏱ ${fmtT(T.t)}${LIMIT[T.lvl] ? ' / ' + fmtT(LIMIT[T.lvl]) : ''}</span></div>
    <div style="height:10px;background:#1a2a33;border-radius:6px;overflow:hidden;margin-top:4px"><div style="height:100%;width:${s}%;background:${col};transition:width .4s"></div></div>
    ${T.stableT > 0 && T.done.size === keys.length ? `<div class="small">Holding stable: ${Math.floor(T.stableT)}/15 s</div>` : ''}`;
  const vl = $('#trvit'); if (vl) vl.textContent = `HR ${Math.round(Sx.HR)} · MAP ${Math.round(Sx.MAP)} · SpO₂ ${Math.round(Sx.SpO2)}% · RR ${Math.round(Sx.RRtot)}`;
  const ev = $('#trev'); if (ev) ev.innerHTML = T.ev ? `<div class="tid" style="border-color:#e05a4a"><b>🚨 Active problem:</b> ${esc(T.ev.e.msg)}${T.lvl !== 'extreme' ? '' : ' <span class="small">(think DOPE: Displacement, Obstruction, Pneumothorax, Equipment)</span>'}</div>` : '';
  const hint = $('#trhint');
  if (hint && T.lvl === 'easy') { const nx = keys.find(k => !T.done.has(k)); hint.innerHTML = nx ? `<b>Next step:</b> ${esc(nameOf(nx))}<br>${esc(WHY[nx] || '')}` : '<b>All key steps done.</b> Watch the numbers settle.'; }
}

function finish(win, why = '') {
  if (!T || T.over) return; T.over = true;
  const keys = T.c.key, missed = keys.filter(k => !T.done.has(k));
  const pts = Math.round(Math.max(0, (T.done.size / Math.max(1, keys.length)) * 60 + score() * 0.3 + (win ? 10 : 0) - T.harms.length * 8));
  pane.innerHTML = '';
  pane.append(h('h2', {}, win ? '🎉 Patient stabilized' : '❌ Scenario over'));
  pane.append(h('p', {}, `${esc(T.c.t)} · ${T.lvl} · ${fmtT(T.t)}${why ? ' · ' + esc(why) : ''}`));
  pane.append(h('div', {class:'tid'}, `<b>Score: ${pts}/100</b><br>Key steps ${T.done.size}/${keys.length} · harmful actions ${T.harms.length} · complications fixed ${T.fixedEv.length}/${T.evCount}`));
  if (T.done.size) pane.append(h('h3', {}, 'What you did well'), h('ul', {}, [...T.done].map(k => `<li><b>${esc(nameOf(k))}</b>: ${esc(WHY[k] || '')}</li>`).join('')));
  if (missed.length) pane.append(h('h3', {}, 'Missed steps'), h('ul', {}, missed.map(k => `<li><b>${esc(nameOf(k))}</b>: ${esc(WHY[k] || '')}</li>`).join('')));
  if (T.harms.length) pane.append(h('h3', {}, 'Harmful choices'), h('ul', {}, T.harms.map(k => `<li><b>${esc(nameOf(k))}</b>${T.c.harm?.[k] ? ': ' + esc(T.c.harm[k]) : ''}</li>`).join('')));
  pane.append(h('h3', {}, 'Teaching points'));
  for (const p of T.c.pearls || []) pane.append(h('div', {class:'tid'}, esc(p)));
  const bar = h('div', {class:'bar', style:'margin-top:10px'});
  const id = T.id, lvl = T.lvl;
  bar.append(h('button', {class:'btn go', onclick:() => start(id, lvl)}, '↻ Try again'), h('button', {class:'btn', onclick:menu}, 'Another case'));
  pane.append(bar);
}
