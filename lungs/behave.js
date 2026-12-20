// Patient behaviour on the ventilator. The user picks how the patient is acting (calm, in pain, over-breathing, fighting,
// coughing, biting, weak efforts, reverse triggering, auto-triggering, apnoeic...). Each scenario changes the patient's
// own breathing muscles in phys.js (Sx.bx), so the waveforms, alarms, blood gas and vital signs come out of the model.
// Each has a cause, and only the right fix makes it settle: analgesia for pain, sedation for agitation, a bigger or
// longer breath for air hunger, a less sensitive trigger for auto-triggering, a matched minute ventilation for acidosis.
import {Sx, onVent, pbw, BX0} from './phys.js?v=205';
import {setDrip, giveBolus, DRIPS} from './drips.js?v=205';

const h = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v); } if (html) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const P = () => Sx.pat;
const an = () => Sx.medAn || 0, sed = () => Sx.medSed || 0, rsed = () => P().respSed ?? P().sedation ?? 0;
const recentGiven = (k, s) => (Sx.meds?.given || []).some(g => g.k === k && (Sx.meds.clock * 10 - g.t) < s);

// start the scenario from a believable sedation level: under-treated patients have had their drips stopped or turned
// down (the effect is set straight away so the scenario shows at once; from then on drugs build up at their real speed)
function lighten(prop, fent) {
  const M = Sx.meds; if (!M) return;
  for (const [k, x] of [['propofol', prop], ['midazolam', 0], ['fentanyl', fent], ['hydromorphone', 0], ['dexmed', 0]]) { setDrip(k, x); if (x) M.eff[k] = M.drips[k]; else delete M.eff[k]; }
  M.hold = false; M.managed = true;
  if (!M.drips.cis) P().paralysed = false;   // the intubating paralytic has worn off
}
// I(): how strongly the behaviour is happening now (0..1), after the treatments given. fx(I): what it does to the muscles.
export const BEH = {
  calm:{n:'Calm and in sync', ic:'😌', I:() => 0, fx:() => ({}),
    see:'Every effort triggers a breath, flow returns to zero before the next breath, pressure curve smooth.', why:'Comfortable, adequately treated pain, and settings that match the patient.', fix:['Nothing to fix: check the waveforms each time you change anything.']},
  pain:{n:'In pain / under-treated', ic:'😣', ent:() => { lighten(10, 0); P().pain = 1; },
    I:() => clamp(1 - 0.9 * an() - 0.25 * sed(), 0, 1),
    fx:I => ({drive:1 + 0.7 * I, rr:1 + 0.3 * I, amp:1 + 0.2 * I, cough:0.25 * I}), side:I => { P().pain = I; P().anxiety = 0.4 * I; },
    see:'Rate well above the set rate (all extra breaths patient-triggered), heart rate and blood pressure up, grimacing, occasional coughs.',
    why:'The tube, lines, wounds and turning hurt. Pain drives breathing through the brainstem and adrenaline.',
    fix:['Analgesia first ("analgosedation"): fentanyl 25-50 mcg bolus or start/raise the infusion.', 'Then sedation only if still needed (target RASS 0 to −2).', 'Do not paralyse a patient in pain.'], tx:['fentBolus', 'fentUp']},
  overbreath:{n:'Over-breathing the vent (air hunger)', ic:'😮‍💨', ent:() => lighten(10, 25),
    I:() => { const v = Sx.vent, w = pbw(P().sex, P().ht), vt = (Sx.VTavg || 0) * 1000 / w; let i = 1;
      if (vt >= 8) i -= 0.35; if (['PC', 'PS', 'PRVC'].includes(v.mode) || (v.mode === 'VC' && v.Flow >= 80)) i -= 0.25; if (v.mode !== 'VC' && v.mode !== 'SIMV' && v.Ti >= 1.0) i -= 0.1;
      return clamp(i * (1 - 0.55 * sed()) * (1 - 0.3 * an()), 0, 1); },
    fx:I => ({drive:1 + 1.1 * I, rr:1 + 0.4 * I, amp:1 + 0.6 * I, ti:0.38 + 0.18 * I}), side:I => { P().anxiety = 0.6 * I; },
    see:'Rate 30+, a scooped pressure curve in volume control (flow starvation), double-triggered stacked breaths (two breaths with no exhalation between), big tidal volumes, low PaCO2, auto-PEEP.',
    why:'The patient wants more flow or a longer breath than the ventilator gives (high drive from anxiety, acidosis, sepsis, ARDS). Their breath is still going when the machine breath ends, so it triggers a second one.',
    fix:['Give more flow (VC peak flow 80-100 L/min) or switch to a pressure mode (PC / PRVC) so flow follows demand.', 'If the plateau allows, raise VT toward 8 mL/kg or lengthen inspiration; a longer Ti stops double triggering.', 'Treat the cause (pain, fever, acidosis, anxiety), then sedate; paralyse only in severe ARDS with dangerous stacking.'], tx:['flowUp', 'toPC', 'fentBolus']},
  acidosis:{n:'Metabolic acidosis (Kussmaul, compensating)', ic:'🧪',
    ent:() => { lighten(10, 25); const p = P(); if (p._hco3 == null) { p._hco3 = p.HCO3; p._co2set = p.co2set; } p.HCO3 = 12; p.co2set = Math.round(1.5 * 12 + 8); },
    ex:() => { const p = P(); if (p._hco3 != null) { p.HCO3 = p._hco3; p.co2set = p._co2set; delete p._hco3; delete p._co2set; } },
    I:() => 1, fx:() => ({}),
    see:'Deep, fast breathing; the patient triggers far above the set rate to blow off CO2 (Winter\'s formula: expected PaCO2 = 1.5 × HCO3 + 8 ± 2 = 24-28). Sedate or paralyse them with a "normal" rate 14 and the pH crashes.',
    why:'Bicarbonate 12 (DKA, lactic acidosis, renal failure, toxins). The brainstem drives ventilation to keep the pH up. The ventilator must match their minute ventilation.',
    fix:['Match the minute ventilation: rate 28-30 with VT 6-8 mL/kg (about 12-20 L/min). Check a gas 15-20 min after intubation.', 'Do not suppress the drive with heavy sedation unless the rate is set to match.', 'Treat the cause (insulin and fluids in DKA, source control, dialysis).'], tx:['rateUp']},
  fighting:{n:'Agitated, fighting the vent', ic:'😡', ent:() => lighten(0, 25),
    I:() => clamp(1 - 0.95 * Math.pow(sed(), 0.8) - 0.25 * an(), 0, 1),
    fx:I => ({drive:1 + 0.7 * I, rr:1 + 0.3 * I, irr:0.8 * I, pexp:7 * I, fight:I, cough:0.4 * I, bite:0.7 * I}), side:I => { P().anxiety = I; },
    see:'Irregular efforts, active pushing against breaths (sharp pressure spikes, high-pressure alarms, breaths cut short), variable tidal volumes, coughing and biting, SpO2 falling, HR and BP up.',
    why:'Delirium, hypoxia, pain, a full bladder, withdrawal, or settings that do not fit. First rule out a problem with the patient or the tube (DOPE: Displacement, Obstruction, Pneumothorax, Equipment).',
    fix:['Check the patient: SpO2, tube position, breath sounds, pain. If unsure, take them off the vent and bag.', 'Analgesia, then a sedative: propofol for quick control, dexmedetomidine for delirium (does not stop breathing).', 'Bite block if biting; paralysis is last resort and needs deep sedation.'], tx:['fentBolus', 'propUp', 'dexStart', 'biteBlock']},
  cough:{n:'Coughing, secretions', ic:'🤧', ent:() => { lighten(10, 25); Sx.secrClear = 0; },
    I:() => clamp(1 - 0.75 * clamp((Sx.secrClear || 0), 0, 1) - 0.25 * an() - 0.2 * sed(), 0, 1),
    fx:I => ({secr:I, cough:0.9 * I + 0.1}), side:() => { Sx.secrClear = Math.max(0, (Sx.secrClear || 0) - 0.0006); },
    see:'Saw-tooth ripples on the flow and pressure curves (secretions moving in the tube), rising peak pressure with a normal plateau (resistance), coarse sounds, cough spikes, falling VTe.',
    why:'Mucus in the tube and large airways; the tube itself triggers the cough reflex.',
    fix:['Suction the tube (closed in-line suction, pre-oxygenate).', 'Humidify; chest physiotherapy; treat infection if the sputum changes.', 'A little opioid calms the cough reflex; do not sedate deeply just for coughing.'], tx:['suction', 'fentBolus']},
  biting:{n:'Biting the tube', ic:'😬', ent:() => lighten(5, 25),
    I:() => Sx.biteBlock ? 0.05 : clamp(1 - 0.85 * sed(), 0, 1),
    fx:I => ({bite:I}),
    see:'Peak pressure suddenly very high with a normal plateau, flow drops to almost nothing, low exhaled VT and minute volume alarms, SpO2 falling.',
    why:'Biting closes the tube between the teeth (common as sedation lightens, or during seizures).',
    fix:['Bite block (oral airway) beside the tube.', 'Treat agitation or pain; check for seizures.', 'Rule out a kinked or blocked tube: pass a suction catheter.'], tx:['biteBlock', 'propUp']},
  weak:{n:'Weak efforts / missed triggers (air trapping)', ic:'😩',
    ent:() => { lighten(10, 25); const p = P(); if (p._rexp == null) { p._rexp = p.Rexp; p._fl = p.flowLim; } p.Rexp = Math.max(p.Rexp, 22); p.flowLim = Math.max(p.flowLim, 0.6); },
    ex:() => { const p = P(); if (p._rexp != null) { p.Rexp = p._rexp; p.flowLim = p._fl; delete p._rexp; delete p._fl; } },
    I:() => 1, fx:() => ({amp:0.55}),
    see:'Small dips in the pressure and flow curves that do not start a breath (ineffective efforts), the ventilator rate equals the set rate while the chest moves more often, expiratory flow not reaching zero (auto-PEEP).',
    why:'COPD with air trapping: each effort must first overcome the trapped pressure (auto-PEEP) before any flow reaches the trigger. Over-assistance (too much VT, rate or support) and weak muscles make it worse.',
    fix:['Lower the rate and shorten inspiration (more time to breathe out); reduce over-assistance (lower VT or pressure support).', 'Add PEEP to about 80% of the measured auto-PEEP (expiratory hold): it cancels the trapped load so efforts trigger.', 'Treat bronchospasm; lighten sedation.'], tx:['peepUp', 'rateDown', 'expHold']},
  reverse:{n:'Reverse triggering (deep sedation)', ic:'🔁',
    I:() => { const s = rsed(); return P().paralysed ? 0 : s > 0.55 ? 1 : clamp((s - 0.35) / 0.2, 0, 1); },
    ent:() => { if (rsed() < 0.6) { setDrip('propofol', Math.max(40, Sx.meds?.drips?.propofol || 0)); setDrip('fentanyl', Math.max(100, Sx.meds?.drips?.fentanyl || 0)); } },
    fx:I => ({rev:I}),
    see:'In a deeply sedated patient, a machine breath sets off a diaphragm contraction part-way through it (entrainment, often 1:1). If it outlasts the breath it triggers a second, stacked breath: tidal volume nearly doubles.',
    why:'A brainstem reflex to the passive breath, seen in ARDS under deep sedation. It looks like double triggering but the first breath is time-triggered, not patient-triggered.',
    fix:['Lighten sedation (the patient then breathes on their own and it stops).', 'Change the rate so the reflex does not lock on, or switch to a pressure mode.', 'In severe ARDS with harmful stacking: short-term paralysis.'], tx:['propDown', 'toPC']},
  autotrig:{n:'Auto-triggering (leak or water in circuit)', ic:'💧', ent:() => { Sx.leakFixed = false; },
    I:() => Sx.leakFixed ? 0.25 : 1, fx:I => ({auto:I}),
    see:'Rate high with NO visible effort (the patient may even be paralysed), every breath "patient-triggered", PaCO2 falls (respiratory alkalosis), ripples on the flow line in time with the heartbeat.',
    why:'A sensitive flow trigger sees a leak (cuff, chest drain air leak, circuit) or water sloshing in the tubing, or the heart shaking the lungs, as an effort.',
    fix:['Look for a leak and water: drain the circuit, check the cuff, fix connections.', 'Make the trigger less sensitive (flow trigger 3-5 L/min): watch whether the extra breaths stop.', 'Do not sedate it away: the patient is not the problem.'], tx:['fixLeak', 'trigUp']},
  apnoea:{n:'Over-sedated / apnoeic', ic:'😴',
    I:() => (Sx.meds?.hold || recentGiven('naloxone', 2700)) ? 0.1 : 1,
    fx:I => ({drive:Math.max(0.02, 1 - 0.98 * I)}),
    see:'No spontaneous efforts. In pressure support or CPAP: no breaths, then the apnoea alarm and backup ventilation after 20 s. In assist-control: rate exactly the set rate, CO2 rises if the set rate is low.',
    why:'Too much opioid or sedative (accumulating midazolam or fentanyl, kidney or liver failure), or a brain injury.',
    fix:['Never leave an apnoeic patient on PS or CPAP: use assist-control with an adequate rate.', 'Daily sedation hold (spontaneous awakening trial); reduce the infusions.', 'Opioid overdose: small doses of naloxone (0.04 mg steps).'], tx:['toVC', 'hold', 'naloxone']},
  latecycle:{n:'Pushing at the end of a breath (late cycling)', ic:'💨',
    ent:() => { lighten(5, 25); const p = P(); if (p._rexp2 == null) p._rexp2 = p.Rexp; p.Rexp = Math.max(p.Rexp, 16); },
    ex:() => { const p = P(); if (p._rexp2 != null) { p.Rexp = p._rexp2; delete p._rexp2; } },
    I:() => { const v = Sx.vent; return v.mode === 'PS' ? clamp((40 - v.Esens) / 30, 0.1, 1) : (v.mode === 'PC' || v.mode === 'PRVC') ? clamp((v.Ti - 0.8) / 0.6, 0.15, 1) : 0.3; },
    fx:I => ({ti:0.3, pexp:8 * I}),
    see:'In pressure support: a spike at the end of each breath as the patient tries to breathe out while the ventilator is still giving pressure; long breaths; flow cycling late.',
    why:'In COPD the flow falls slowly, so a 25% cycle-off ends the breath long after the patient wants to exhale. Their expiratory muscles push against it.',
    fix:['Raise the cycle-off (expiratory trigger) to 40-50% in COPD so the breath ends earlier.', 'In PC, shorten the inspiratory time.', 'Lower the pressure support if tidal volumes are large.'], tx:['esensUp']},
};

// quick fixes used by the panel buttons
const FIXES = {
  fentBolus:['Fentanyl 50 mcg IV', () => { giveBolus('fentBolus'); return 'Fentanyl 50 mcg given: analgesia within 2-3 minutes.'; }],
  fentUp:['Fentanyl drip +25', () => { const x = Sx.meds.drips.fentanyl || 0; setDrip('fentanyl', x ? x + 25 : 50); return 'Fentanyl infusion ' + Sx.meds.drips.fentanyl + ' mcg/h.'; }],
  propUp:['Propofol drip +10', () => { const x = Sx.meds.drips.propofol || 0; if (!Sx.intubated) return 'Not without a secured airway.'; setDrip('propofol', x ? x + 10 : 20); return 'Propofol ' + Sx.meds.drips.propofol + ' mcg/kg/min: effect over 1-2 minutes; watch the BP.'; }],
  propDown:['Lighten sedation', () => { for (const k of ['propofol', 'midazolam']) if (Sx.meds.drips[k]) setDrip(k, Math.max(DRIPS[k].min, Sx.meds.drips[k] / 2)); if (Sx.meds.drips.fentanyl > 50) setDrip('fentanyl', 50); return 'Sedation halved: wears off over several minutes.'; }],
  dexStart:['Start dexmedetomidine', () => { setDrip('dexmed', 0.5); return 'Dexmedetomidine 0.5 mcg/kg/h: calm, rousable, keeps breathing; slow onset (about 15-20 min without a bolus); watch for bradycardia.'; }],
  biteBlock:['Bite block', () => { Sx.biteBlock = true; return 'Bite block placed: the teeth can no longer close the tube.'; }],
  suction:['Suction the tube', () => { Sx.secrClear = 1; return 'Suctioned: thick secretions out, the saw-tooth and peak pressure fall. They build up again over time.'; }],
  fixLeak:['Drain water / fix leak', () => { Sx.leakFixed = true; return 'Circuit drained and leak fixed. Only the small heartbeat ripple remains: a less sensitive trigger stops that.'; }],
  trigUp:['Trigger less sensitive', () => { Sx.vent.Trig = Math.min(10, Math.max(4, Sx.vent.Trig + 2)); return 'Flow trigger ' + Sx.vent.Trig + ' L/min. Too insensitive and real efforts get missed.'; }],
  flowUp:['Peak flow 90', () => { Sx.vent.Flow = 90; return 'Peak flow 90 L/min: inspiration is shorter and faster. Note: a shorter breath can make double triggering worse; a pressure mode lets flow follow demand.'; }],
  toPC:['Switch to PRVC', () => { const v = Sx.vent; if (v.mode === 'PRVC') return 'Already PRVC.'; v.mode = 'PRVC'; v.Ti = Math.max(v.Ti, 1.0); return 'PRVC: pressure-shaped breaths, flow follows the patient, volume target kept. Ti ' + v.Ti.toFixed(1) + ' s.'; }],
  toVC:['Switch to assist-control', () => { const v = Sx.vent; v.mode = 'VC'; v.RR = Math.max(v.RR, 14); return 'Assist-control VC, rate ' + v.RR + ': every minute is covered even without effort.'; }],
  rateUp:['Rate 28', () => { Sx.vent.RR = 28; return 'Rate 28: minute ventilation now closer to what the acidosis needs. Check auto-PEEP and a gas.'; }],
  rateDown:['Rate −4', () => { Sx.vent.RR = Math.max(8, Sx.vent.RR - 4); return 'Rate ' + Sx.vent.RR + ': longer expiration, less trapping.'; }],
  peepUp:['PEEP +3', () => { Sx.vent.PEEP = Math.min(20, Sx.vent.PEEP + 3); return 'PEEP ' + Sx.vent.PEEP + ': the trapped pressure is now partly cancelled, so less effort is needed to trigger.'; }],
  expHold:['Expiratory hold', null],
  esensUp:['Cycle-off 45%', () => { const v = Sx.vent; if (v.mode !== 'PS') { v.mode = 'PS'; } v.Esens = 45; return 'Pressure support with cycle-off 45%: the breath ends when flow falls to 45% of its peak, in step with the patient.'; }],
  hold:['Sedation hold', () => { Sx.meds.hold = true; return 'Sedatives and opioids paused (spontaneous awakening trial). Drive returns over minutes.'; }],
  naloxone:['Naloxone 0.04 mg', () => { giveBolus('naloxone'); return 'Naloxone given: opioid effect reversed in 1-2 min; may wear off before the opioid does.'; }],
};

export function behReset() { const B = Sx.beh && BEH[Sx.beh]; if (B?.ex) B.ex(); Sx.beh = null; Sx.bx = null; Sx.behI = 0; Sx.biteBlock = false; }
export function setBeh(k) {
  const old = Sx.beh && BEH[Sx.beh]; if (old?.ex) old.ex();
  if (Sx.beh === 'fighting' || Sx.beh === 'biting') Sx.biteBlock = false;
  Sx.beh = k === 'calm' ? null : k; Sx.bx = null;
  const B = BEH[k]; if (B?.ent) B.ent();
  window.dispatchEvent(new CustomEvent('sim-action', {detail:{id:'beh-' + k}}));
}
let biteNext = 0;
export function behTick(dt) {
  const B = Sx.beh && BEH[Sx.beh];
  if (!B) { Sx.bx = null; Sx.behI = 0; return; }
  const I = Sx.behI = B.I();
  const fx = Object.assign({}, BX0, B.fx(I));
  // biting comes and goes: clamps down for a few seconds at a time
  if (fx.bite > 0) { if (Sx.t > biteNext) { Sx.biteOnUntil = Sx.t + 1.5 + 2.5 * Math.random(); biteNext = Sx.biteOnUntil + 3 + 6 * Math.random() / Math.max(0.3, fx.bite); } fx.biteOn = Sx.t < (Sx.biteOnUntil || 0) ? 1 : 0; }
  if (B.side) B.side(I);
  Sx.bx = fx;
}

// ---------------------------------------------------------------- panel
let pop = null, deps = null, tmr = 0, lastSay = '';
export function initBehave(p, d) {
  pop = p; deps = d;
  document.head.append(h('style', {}, `
.bh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(9.5em,1fr));gap:4px;margin:4px 0 8px}
.bh-grid button{display:flex;gap:6px;align-items:center;text-align:left;background:#0e1820;border:1px solid #1f3a46;border-radius:9px;color:#dff;padding:4px 7px;font-size:.8em;line-height:1.2;cursor:pointer;min-height:34px}
.bh-grid button[aria-pressed=true]{background:#123a48;border-color:#2bc4e0;box-shadow:0 0 0 1px #2bc4e0 inset}
.bh-grid .ic{font-size:1.3em}
.bh-live{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}.bh-live span{background:#0b141a;border:1px solid #1a2c36;border-radius:8px;padding:3px 7px;font-size:.82em;color:#9fb8c4}.bh-live b{color:#eafcff}.bh-live .bad b{color:#ff8a7a}
.bh-bar{height:8px;background:#0b141a;border:1px solid #1f3a46;border-radius:5px;overflow:hidden;margin:3px 0 6px}.bh-bar i{display:block;height:100%;background:linear-gradient(90deg,#3fbf7f,#e0a53a,#e05a4a)}
.bh-sec{margin:6px 0;font-size:.9em;line-height:1.4}.bh-sec h4{margin:6px 0 2px;font-size:.95em;color:#9fe3f4}.bh-sec ul{margin:2px 0 2px 18px;padding:0}
.bh-fix{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}
.bh-msg{font-size:.86em;background:#0e2a1e;border:1px solid #2f8f62;border-radius:7px;padding:4px 8px;margin:4px 0;display:none}.bh-msg.on{display:block}`));
}
export function openBehave() { draw(); pop.open('🧍 Patient behaviour on the ventilator'); clearInterval(tmr); tmr = setInterval(() => { if (!pop.el.classList.contains('on')) return clearInterval(tmr); if (!pop.el.classList.contains('min')) live(); }, 700); }
function draw() {
  const b = pop.body; b.innerHTML = '';
  b.append(h('div', {class:'small'}, 'Choose how the patient is acting. The breathing muscles in the model change, so the waveforms, alarms, gas and vitals show what really happens, and only the right fix settles it.'));
  if (!onVent()) b.append(h('div', {class:'note'}, 'Not on the ventilator yet: most of these show best after intubation (Intubate in the ventilator console), but pain, acidosis and apnoea also act on spontaneous breathing.'));
  const g = h('div', {class:'bh-grid'}), cur = Sx.beh || 'calm';
  for (const [k, B] of Object.entries(BEH)) g.append(h('button', {'aria-pressed':k === cur, onclick:() => { setBeh(k); lastSay = ''; draw(); }}, `<span class="ic">${B.ic}</span><span>${esc(B.n)}</span>`));
  b.append(g);
  const B = BEH[cur];
  b.append(h('div', {class:'bh-live'}), h('div', {class:'bh-bar'}, '<i style="width:0"></i>'), h('div', {class:'bh-msg'}));
  const fx = h('div', {class:'bh-fix'});
  for (const t of B.tx || []) { const F = FIXES[t]; if (!F) continue; fx.append(h('button', {class:'btn sm', onclick:() => { const m = F[1] ? F[1]() : (deps.applyAction('expHold'), 'Expiratory hold: read the total PEEP; auto-PEEP = total − set PEEP.'); say(m); deps.changed(t); }}, esc(F[0]))); }
  fx.append(h('button', {class:'btn sm', onclick:() => deps.openVent()}, '🎛 Ventilator'), h('button', {class:'btn sm', onclick:() => deps.openMeds()}, '💉 Drips'));
  b.append(fx);
  b.append(h('div', {class:'bh-sec'}, `<h4>What you see</h4>${esc(B.see)}<h4>Why</h4>${esc(B.why)}<h4>What to do</h4><ul>${B.fix.map(x => '<li>' + esc(x) + '</li>').join('')}</ul>`));
  b.append(h('details', {class:'vp-ref'}, `<summary>Reading dyssynchrony on the waveforms</summary><ul style="margin:4px 0 4px 18px;padding:0">
<li><b>Ineffective effort:</b> a small dip in pressure and a bump in expiratory flow with no breath. Usually auto-PEEP or over-assistance.</li>
<li><b>Double trigger / breath stacking:</b> two breaths back to back with little or no exhalation; the second is patient-triggered. Neural time longer than the ventilator's.</li>
<li><b>Reverse triggering:</b> like a double trigger, but the first breath is time-triggered and the effort starts during it.</li>
<li><b>Flow starvation:</b> volume control pressure curve scooped inward during inspiration.</li>
<li><b>Auto-triggering:</b> breaths with no effort dip before them; rate high; often a leak or water.</li>
<li><b>Late cycling:</b> pressure spike at the end of a pressure-support breath.</li></ul>`));
  if (lastSay) say(lastSay);
  live();
}
function say(m) { lastSay = m; const e = pop.body.querySelector('.bh-msg'); if (e) { e.textContent = m; e.classList.add('on'); } }
function live() {
  const L = pop.body.querySelector('.bh-live'), bar = pop.body.querySelector('.bh-bar i'); if (!L) return;
  const M = deps.measure(), f = (v, d = 0) => isNaN(v) ? '--' : (+v).toFixed(d), cur = Sx.beh || 'calm';
  const set = onVent() ? (Sx.backup ? 12 : Sx.vent.RR) : 0;
  L.innerHTML = [[cur === 'calm' ? 'Calm' : 'Happening', cur === 'calm' ? '—' : Math.round((Sx.behI || 0) * 100) + '%', (Sx.behI || 0) > 0.6],
    ['RR', f(Sx.RRtot) + (onVent() ? ' (set ' + set + ')' : ''), Sx.RRtot > 30], ['VTe', f(M.VTe) + ' mL'], ['Ppeak', f(M.Ppeak), M.Ppeak > 35], ['Auto-PEEP', f(M.PEEPi, 1), M.PEEPi > 3],
    ['Missed/min', M.missed, M.missed > 2], ['Double/min', M.double, M.double > 2], ['Auto/min', M.auto, M.auto > 2],
    ['pH', f(Sx.pH, 2), Sx.pH < 7.3 || Sx.pH > 7.5], ['PaCO2', f(Sx.PaCO2), Sx.PaCO2 > 50 || Sx.PaCO2 < 30], ['SpO2', f(Sx.SpO2) + '%', Sx.SpO2 < 90], ['HR', f(Sx.HR), Sx.HR > 120], ['MAP', f(Sx.MAP), Sx.MAP < 65],
    ['Sedation', Math.round((Sx.medSed || 0) * 100) + '%'], ['Analgesia', Math.round((Sx.medAn || 0) * 100) + '%']]
    .map(([n, v, bad]) => `<span class="${bad ? 'bad' : ''}">${n} <b>${v}</b></span>`).join('') + (Sx.backup ? '<span class="bad"><b>Apnoea backup on</b></span>' : '');
  if (bar) bar.style.width = Math.round((Sx.behI || 0) * 100) + '%';
}
