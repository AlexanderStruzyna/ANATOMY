// Ventilator planning: the patient's body size (sex, height, weight -> predicted body weight), the reason for intubation
// (which sets the starting ventilator settings and what to watch), and a live "how to adjust" guide that reads the
// gas, pressures and monitor and says what to change and why, with one-tap adjustments.
import {Sx, pbw, KNOBS, onVent, measure, estPplat} from './phys.js?v=931';

const h = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v); } if (html) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const r10 = x => Math.round(x / 10) * 10;

// ---------------------------------------------------------------- body size
export const body = () => {
  const p = Sx.pat, w = Math.max(30, pbw(p.sex, p.ht)), wt = p.wt || (p.sex === 'F' ? 68 : 80);
  return {w, wt, bmi:wt / Math.pow(p.ht / 100, 2), ett:p.sex === 'F' ? '7.0–7.5' : '7.5–8.0', depth:p.sex === 'F' ? 21 : 23, depthHt:Math.round(p.ht / 10 + 4)};
};
// guess sex, age and a typical height from the case summary when the case does not give them
export function patientFromCase(c, pat) {
  const s = c.sum || '', given = c.pat || {};
  if (!given.sex) { if (/\b(woman|female|girl|mother|pregnan)/i.test(s)) pat.sex = 'F'; else if (/\b(man|male|boy|father)\b/i.test(s)) pat.sex = 'M'; }
  if (!given.age) { const m = s.match(/(\d{1,3})-year-old/); if (m) pat.age = +m[1]; }
  if (!given.ht) { const m = s.match(/(\d{3})\s*cm/); pat.ht = m ? +m[1] : pat.sex === 'F' ? 163 : 176; }
  if (!given.wt) pat.wt = /\bobes|BMI (3|4)\d/i.test(s) ? (pat.sex === 'F' ? 112 : 128) : pat.sex === 'F' ? 68 : 82;
  return pat;
}

// A small form: sex, height (cm or ft/in), weight (kg or lb), age. Shows PBW, BMI, tidal volumes by mL/kg and tube size.
let imperial = false;
export function patientBox(onChange, opts = {}) {
  const box = h('div', {class:'vp-pt'});
  const draw = () => {
    const p = Sx.pat, b = body(), ft = Math.floor(p.ht / 30.48), inch = Math.round((p.ht / 2.54) % 12);
    box.innerHTML = `<div class="vp-row">
<span class="vp-seg" role="group" aria-label="Sex"><button data-sex="M" aria-pressed="${p.sex !== 'F'}">Male</button><button data-sex="F" aria-pressed="${p.sex === 'F'}">Female</button></span>
<label>Height ${imperial ? `<input type="number" data-k="ft" min="4" max="7" value="${ft}" inputmode="numeric">ft <input type="number" data-k="in" min="0" max="11" value="${inch}" inputmode="numeric">in` : `<input type="number" data-k="ht" min="120" max="215" value="${Math.round(p.ht)}" inputmode="numeric">cm`}</label>
<label>Weight <input type="number" data-k="wt" min="30" max="300" value="${Math.round(imperial ? b.wt * 2.2046 : b.wt)}" inputmode="numeric">${imperial ? 'lb' : 'kg'}</label>
<label>Age <input type="number" data-k="age" min="16" max="105" value="${p.age || 55}" inputmode="numeric"></label>
<button class="vp-units" title="Switch units">${imperial ? 'Use cm / kg' : 'Use ft / lb'}</button></div>
<div class="vp-calc"><span><b>PBW ${Math.round(b.w)} kg</b> (from height and sex)</span><span>BMI ${b.bmi.toFixed(0)}${b.bmi >= 30 ? ' (obese)' : b.bmi < 18.5 ? ' (underweight)' : ''}</span>
<span>4 mL/kg <b>${r10(b.w * 4)}</b></span><span>6 mL/kg <b>${r10(b.w * 6)}</b></span><span>8 mL/kg <b>${r10(b.w * 8)}</b> mL</span>
${opts.tube ? `<span>Tube ${b.ett}, about ${b.depth} cm at the teeth</span>` : ''}</div>
${opts.teach !== false ? `<div class="small">Tidal volume is set from <b>predicted</b> body weight (PBW = ${p.sex === 'F' ? '45.5' : '50'} + 0.91 × (height cm − 152.4)), never actual weight: lungs grow with height, not with fat. ${b.wt > b.w * 1.4 ? `Using the actual ${Math.round(b.wt)} kg would give ${r10(b.wt * 6)} mL at "6 mL/kg", a volutrauma dose.` : ''}</div>` : ''}`;
    box.querySelectorAll('[data-sex]').forEach(x => x.onclick = () => { p.sex = x.dataset.sex; draw(); onChange?.(); });
    box.querySelector('.vp-units').onclick = () => { imperial = !imperial; draw(); };
    box.querySelectorAll('input').forEach(i => i.onchange = () => {
      const v = +i.value; if (!isFinite(v) || v <= 0) return draw();
      if (i.dataset.k === 'ht') p.ht = clamp(v, 120, 215);
      if (i.dataset.k === 'ft' || i.dataset.k === 'in') { const f = +box.querySelector('[data-k=ft]').value || 5, n = +box.querySelector('[data-k=in]').value || 0; p.ht = clamp(Math.round((f * 12 + n) * 2.54), 120, 215); }
      if (i.dataset.k === 'wt') p.wt = clamp(imperial ? v / 2.2046 : v, 30, 300);
      if (i.dataset.k === 'age') p.age = clamp(v, 16, 105);
      draw(); onChange?.(); });
  };
  draw(); box.redraw = draw;
  return box;
}

// ---------------------------------------------------------------- reasons for intubation
// vent(w) gives the starting settings from PBW. Settings follow ARDSnet for hypoxaemic failure and common critical care
// practice for the rest; every set is a starting point to adjust from the first gas at 20–30 minutes.
export const REASONS = {
  hypox:{n:'Can’t oxygenate', ex:'Pneumonia, ARDS, pulmonary edema, contusion, drowning', ml:6,
    vent:w => ({mode:'VC', VT:r10(w * 6), RR:20, PEEP:10, FiO2:100, Flow:60, Plim:45}),
    why:'Hypoxemic (type 1) failure: SpO2 below 90% (PaO2 under 60) despite high-flow oxygen or BiPAP, a rising oxygen need, or exhaustion. The lungs are full of fluid, pus or collapse (shunt).',
    set:'Lung-protective from the first breath: VT 6 mL/kg PBW, rate 20 (raise up to 35 for CO2), PEEP 10 or by the PEEP/FiO2 table, FiO2 100% then wean.',
    tgt:'SpO2 88–95% (PaO2 55–80), plateau ≤ 30, driving pressure < 15, pH ≥ 7.30.',
    watch:'Inspiratory hold for the plateau; P/F ratio on the first gas (≤ 300 with bilateral opacities = ARDS); prone if P/F < 150. Hypotension as PEEP cuts venous return.'},
  obstr:{n:'Can’t ventilate: narrowed airways', ex:'Severe asthma, COPD exacerbation failing BiPAP', ml:7,
    vent:w => ({mode:'VC', VT:r10(w * 7), RR:12, PEEP:5, FiO2:60, Flow:90, Plim:80}),
    why:'Hypercapnic (type 2) failure from airflow obstruction: rising CO2 with acidosis despite treatment and BiPAP, exhaustion, falling consciousness, or a silent chest.',
    set:'Give time to breathe out: rate 10 to 12, high flow 80–100 L/min (short inspiration), VT 6–8 mL/kg, I:E 1:4 or longer. PEEP 5 (in COPD, up to 80% of measured auto-PEEP can ease triggering).',
    tgt:'Plateau < 30, auto-PEEP < 5, accept high CO2 (pH ≥ 7.20 is fine if oxygenated). SpO2 88–92% in COPD, 92–96% in asthma.',
    watch:'Expiratory flow must reach zero before the next breath. Expiratory hold for auto-PEEP. Falling blood pressure = air trapping or tension pneumothorax: disconnect and press on the chest.'},
  hypovent:{n:'Can’t ventilate: weak or absent breathing', ex:'Myasthenic crisis, Guillain–Barré, opioid or sedative overdose, high spinal injury', ml:7,
    vent:w => ({mode:'VC', VT:r10(w * 7), RR:14, PEEP:5, FiO2:40, Flow:60, Plim:40}),
    why:'The lungs are normal but the pump fails: vital capacity < 20 mL/kg, NIF weaker than −30 cmH2O, rising CO2, weak cough and pooling secretions. Gas values stay normal until very late.',
    set:'Normal lungs: VT 6–8 mL/kg, rate 12–16, PEEP 5, FiO2 to SpO2 92–96%. Full support while the muscles recover.',
    tgt:'PaCO2 35–45 (or the patient’s usual if chronically high), SpO2 92–96%.',
    watch:'Atelectasis and secretions: suction, chest physical therapy, turn. Daily vital capacity and NIF to judge weaning. Avoid succinylcholine (GBS: hyperkalemia; myasthenia: unpredictable).'},
  protect:{n:'Can’t protect the airway', ex:'GCS ≤ 8, vomiting or aspiration, massive hemoptysis, bleeding into the airway', ml:7,
    vent:w => ({mode:'VC', VT:r10(w * 7), RR:14, PEEP:5, FiO2:50, Flow:60, Plim:40}),
    why:'Gag, cough and swallow fail, so vomit, blood or secretions go into the lungs. Low GCS alone is a guide, not a rule: the question is whether the patient can keep the airway clear.',
    set:'Usually near-normal lungs: VT 6–8 mL/kg, rate 14, PEEP 5, FiO2 100% then wean to SpO2 92–96%. If already aspirated, treat as can’t oxygenate.',
    tgt:'SpO2 92–96%, PaCO2 35–45, plateau ≤ 30.',
    watch:'Suction before and after the tube; NG tube to empty the stomach; head of bed 30°. In hemoptysis: big tube (≥ 8) for bronchoscopy, bleeding side down.'},
  upper:{n:'Airway is closing', ex:'Anaphylaxis or angioedema, epiglottitis, airway burns or smoke, expanding neck hematoma', ml:7,
    vent:w => ({mode:'VC', VT:r10(w * 7), RR:14, PEEP:5, FiO2:100, Flow:60, Plim:40}),
    why:'Expected course: stridor, voice change, drooling, soot or facial burns mean swelling will make the airway impossible later. Secure it early, ideally awake fiberoptic with a surgical airway ready.',
    set:'Lungs usually normal: VT 6–8 mL/kg, rate 14, PEEP 5, FiO2 100% then wean (in carbon monoxide poisoning keep 100%).',
    tgt:'SpO2 92–96% (but CO poisoning: 100% O2 regardless of SpO2), PaCO2 35–45.',
    watch:'Tube secured well: losing it may be unrecoverable. Cuff leak test before any extubation. Bronchospasm in anaphylaxis behaves like asthma.'},
  metab:{n:'Severe metabolic acidosis', ex:'DKA, salicylate poisoning, sepsis with high lactate, toxic alcohols', ml:8,
    vent:w => ({mode:'VC', VT:r10(w * 8), RR:28, PEEP:5, FiO2:40, Flow:70, Plim:40}),
    why:'Usually the reason to AVOID intubation: the patient is surviving by breathing hard (Kussmaul). Intubate only for exhaustion, coma or a separate airway reason, and then copy that minute ventilation.',
    set:'Match the patient: VT 8 mL/kg (if the plateau allows) and rate 28–30, giving the 12–20 L/min they were breathing. A "normal" rate 14 doubles the CO2 and the pH can crash below 7.0.',
    tgt:'PaCO2 near Winter’s formula (1.5 × HCO3 + 8 ± 2), plateau ≤ 30.',
    watch:'Gas within 20 minutes. Keep the apnea time very short (bag during RSI). Treat the cause (insulin and fluids, bicarbonate and dialysis for salicylates).'},
  shock:{n:'Shock or exhaustion', ex:'Septic or cardiogenic shock, high work of breathing, agitation preventing care', ml:7,
    vent:w => ({mode:'VC', VT:r10(w * 7), RR:18, PEEP:5, FiO2:100, Flow:60, Plim:40}),
    why:'Breathing muscles can take 20% or more of the cardiac output in shock; taking over the work lets that blood go to the organs. Induction and positive pressure, though, are the most dangerous moment.',
    set:'VT 6–8 mL/kg, rate 18, PEEP 5 (raise carefully), FiO2 100% then wean. Resuscitate before you intubate: fluids or pressor running, push-dose pressor drawn up.',
    tgt:'MAP ≥ 65, SpO2 92–96%, pH ≥ 7.30, lactate falling.',
    watch:'Post-intubation hypotension (common): less sedation, fluids, norepinephrine. Shock index (HR/SBP) above 0.9 predicts it. In massive PE or severe pulmonary hypertension avoid if at all possible.'},
  neuro:{n:'Brain injury, raised pressure', ex:'Head injury, large stroke or bleed, status epilepticus', ml:7,
    vent:w => ({mode:'VC', VT:r10(w * 7), RR:16, PEEP:5, FiO2:50, Flow:60, Plim:40}),
    why:'GCS ≤ 8, seizures that will not stop, or a need to control CO2 and oxygen tightly to protect the brain.',
    set:'VT 6–8 mL/kg, rate 14–18 for normocapnia, PEEP 5–8 (moderate PEEP does not raise ICP meaningfully), head of bed 30°.',
    tgt:'PaCO2 35–45 (brief hyperventilation to 30–35 only as a bridge for signs of herniation), PaO2 > 60–80, SpO2 > 94%, MAP for CPP 60–70.',
    watch:'Both low and high CO2 hurt: low narrows cerebral vessels (ischemia), high swells them (ICP). Avoid hypotension at induction.'},
};
// which reason fits this case best (first) and which are also reasonable
export function suggestReasons(dx = Sx.dx, p = Sx.pat) {
  const r = [];
  if (dx.acidosis) r.push('metab');
  if (dx.angio || dx.epig || dx.burnAirway || dx.anaph || (dx.stridorRisk && !Sx.intubated && !dx.wean)) r.push('upper');
  if (dx.nm || dx.opioid || dx.ohs) r.push('hypovent');
  if (dx.asthma || dx.copd) r.push('obstr');
  if (dx.ards || dx.covid || dx.edema || dx.contusion || dx.flail || dx.trali || dx.dah || dx.hape || dx.pcp) r.push('hypox');
  if (dx.vomit || dx.hemoptysis || dx.aspiration || p.gcs < 9) r.push('protect');
  if (dx.co) r.push('upper');
  if (dx.infection || dx.pna || dx.vap || p.shunt > 0.15) r.push('hypox');
  if (dx.sepsis || dx.pe || dx.massive || p.fatigue > 0.4) r.push('shock');
  if (!r.length) r.push(p.shunt > 0.1 ? 'hypox' : 'protect');
  return [...new Set(r)];
}
// starting settings for a reason: the case's own tuned settings when the reason matches the case, otherwise the generic set
export function startSettings(id) {
  const R = REASONS[id] || REASONS.hypox, w = body().w, v = R.vent(w), sug = suggestReasons();
  if (Sx.dx.ventStart && sug[0] === id) Object.assign(v, Sx.dx.ventStart);
  if (Sx.dx.ventStart && sug[0] === id && Sx.dx.ventStart.VT) v.VT = r10(clamp(Sx.dx.ventStart.VT / w, 4, 8) * w);
  return v;
}
export const INDUCTION = {
  ketamine:{n:'Ketamine 1–2 mg/kg', d:1.5, bp:0.7, t:'Keeps blood pressure and breathing drive best; bronchodilates (good in asthma). Can still drop BP in catecholamine-depleted shock.'},
  etomidate:{n:'Etomidate 0.3 mg/kg', d:0.3, bp:0.85, t:'Hemodynamically neutral; one dose briefly suppresses cortisol (debated in sepsis).'},
  propofol:{n:'Propofol 1–2 mg/kg', d:1.5, bp:1.5, t:'Vasodilates and depresses the heart: large BP drop in shock or hypovolemia. Use a smaller dose if at all.'},
};
export const PARALYTIC = {
  roc:{n:'Rocuronium 1.2 mg/kg', d:1.2, t:'Onset about 60 s, lasts 45–70 min; reversed by sugammadex 16 mg/kg. Safe in hyperkalemia and neuromuscular disease (smaller dose in myasthenia).'},
  sux:{n:'Succinylcholine 1.5 mg/kg', d:1.5, t:'Fastest onset and offset (about 8 min). Avoid with hyperkalemia, burns or crush over 24 h old, denervation (GBS, stroke, spinal injury), myopathy, malignant hyperthermia history.'},
};

// ---------------------------------------------------------------- intubation chooser
let deps = null, popI = null, popG = null, gTimer = 0;
export function initVentPlan(pI, pG, d) {
  popI = pI; popG = pG; deps = d;
  document.head.append(h('style', {}, `
.vp-pt{background:#0e1820;border:1px solid #1f3a46;border-radius:10px;padding:7px 8px;margin:6px 0}
.vp-row{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-size:13px}
.vp-row input{width:58px;background:#0a1116;border:1px solid #2a4a58;border-radius:6px;color:#e8f6fb;padding:4px 5px;font-size:14px;margin:0 3px}
.vp-seg{display:inline-flex;border:1px solid #2a4a58;border-radius:8px;overflow:hidden}.vp-seg button{background:#12222b;border:0;color:#dff;padding:5px 10px;min-height:32px;cursor:pointer}
.vp-seg button[aria-pressed=true]{background:#2bc4e0;color:#04161c;font-weight:700}
.vp-units{background:none;border:1px solid #2a4a58;border-radius:7px;color:#9fc6d2;font-size:12px;padding:4px 7px;cursor:pointer}
.vp-calc{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;margin:6px 0 3px;color:#cfe7ef}
.vp-rs{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;margin:6px 0}
.vp-r{background:#111d24;border:1px solid #24414d;border-radius:10px;padding:7px 9px;text-align:left;color:#e6f3f7;cursor:pointer;font-size:13px;line-height:1.3}
.vp-r b{display:block;font-size:14px;margin-bottom:2px}.vp-r span{color:#93aebb}
.vp-r[aria-pressed=true]{border-color:#2bc4e0;background:#0f2d36;box-shadow:0 0 0 1px #2bc4e0 inset}
.vp-r .tag{display:inline-block;color:#04222b;background:#f0b35a;border-radius:5px;font-size:11px;padding:0 5px;margin-left:4px;font-weight:700}
.vp-det{background:#0c161c;border:1px solid #1f3a46;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13.5px;line-height:1.45}
.vp-det p{margin:4px 0}.vp-set{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}.vp-set span{background:#13303b;border:1px solid #2a5566;border-radius:7px;padding:3px 7px;font-variant-numeric:tabular-nums}
.vp-drugs{display:grid;grid-template-columns:1fr 1fr;gap:8px}.vp-drugs select{width:100%;background:#0a1116;border:1px solid #2a4a58;border-radius:7px;color:#e8f6fb;padding:6px;font-size:13.5px}
.vp-go{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 2px;position:sticky;bottom:-14px;background:inherit;padding:6px 0}
.vp-p{border-radius:10px;padding:7px 9px;margin:6px 0;font-size:13.5px;line-height:1.42;border:1px solid #29434f;background:#101c22}
.vp-p.hi{border-color:#c0503f;background:#2a1513}.vp-p.med{border-color:#b98a2f;background:#251f10}.vp-p.ok{border-color:#2f8a5c;background:#11261b}
.vp-p h4{margin:0 0 3px;font-size:14.5px}.vp-p ol{margin:4px 0 4px 18px;padding:0}.vp-p li{margin:2px 0}
.vp-q{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}
.vp-live{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:5px;margin:4px 0 8px}
.vp-live div{background:#0b141a;border:1px solid #1a2c36;border-radius:8px;padding:3px 6px;font-size:12px;color:#9fb8c4}.vp-live b{display:block;font-size:16px;color:#eafcff;font-variant-numeric:tabular-nums}
.vp-live .lo b,.vp-live .hi b{color:#ff9b8a}.vp-live .good b{color:#8be0b0}
table.vp-t{border-collapse:collapse;font-size:12.5px;margin:4px 0;width:100%}table.vp-t td,table.vp-t th{border:1px solid #23404b;padding:2px 5px;text-align:center}
details.vp-ref{margin:6px 0;font-size:13.5px;line-height:1.45}details.vp-ref summary{cursor:pointer;font-weight:700;padding:4px 0}`));
}

export function openIntubate(onGo) {
  if (Sx.intubated) return false;
  const sug = suggestReasons();
  let pick = null, ind = Sx.pat.MAP0 < 70 || Sx.dx.asthma || Sx.dx.sepsis || Sx.dx.pe ? 'ketamine' : 'etomidate', par = 'roc';
  const b = popI.body; b.innerHTML = '';
  b.append(h('p', {class:'small', style:'margin:0 0 4px'}, 'Before the tube goes in, decide <b>why</b>. The reason sets the starting ventilator settings, the targets, and what goes wrong first.'));
  const pt = patientBox(() => showDet(), {tube:true, teach:false}); b.append(h('div', {class:'small', style:'margin-top:4px'}, '<b>1. Check the patient’s size</b> (sets tidal volume and drug doses)'), pt);
  b.append(h('div', {class:'small', style:'margin-top:8px'}, '<b>2. Why are you intubating?</b>'));
  const rs = h('div', {class:'vp-rs'});
  for (const [id, R] of Object.entries(REASONS)) { const x = h('button', {class:'vp-r', 'data-r':id, 'aria-pressed':'false'}, `<b>${esc(R.n)}</b><span>${esc(R.ex)}</span>`); x.onclick = () => { pick = id; rs.querySelectorAll('.vp-r').forEach(y => y.setAttribute('aria-pressed', y === x)); showDet(); }; rs.append(x); }
  b.append(rs);
  const det = h('div', {class:'vp-det'}, '<span class="small">Pick a reason to see the starting settings and what to watch.</span>'); b.append(det);
  b.append(h('div', {class:'small', style:'margin-top:8px'}, '<b>3. Drugs for rapid sequence intubation</b>'));
  const dr = h('div', {class:'vp-drugs'});
  const s1 = h('select', {'aria-label':'Induction drug'}), s2 = h('select', {'aria-label':'Paralytic'});
  for (const [k, D] of Object.entries(INDUCTION)) s1.append(new Option(D.n, k, false, k === ind));
  for (const [k, D] of Object.entries(PARALYTIC)) s2.append(new Option(D.n, k, false, k === par));
  const dn = h('div', {class:'small', style:'grid-column:1/-1'});
  s1.onchange = () => { ind = s1.value; drugNote(); }; s2.onchange = () => { par = s2.value; drugNote(); };
  dr.append(s1, s2, dn); b.append(dr);
  b.append(h('details', {class:'vp-ref'}, `<summary>Preparation checklist</summary><ol style="margin:4px 0 4px 18px;padding:0">
<li><b>Resuscitate first:</b> fluids or pressor running if BP is low (shock index HR/SBP > 0.9 predicts post-intubation hypotension); push-dose pressor drawn up.</li>
<li><b>Pre-oxygenate</b> 3–5 minutes (non-rebreather plus nasal cannula at 15 L/min, or BiPAP / HFNC if hypoxemic); keep the nasal cannula on for apneic oxygenation.</li>
<li><b>Position:</b> ear level with the sternal notch, head of bed up 20–30° (ramp if obese).</li>
<li><b>Equipment:</b> suction on, bag-valve-mask with PEEP valve, video and direct laryngoscope, bougie, two tube sizes, supraglottic airway (plan B), scalpel-bougie-tube kit (plan C), waveform capnography.</li>
<li><b>Confirm</b> with a sustained EtCO2 waveform, both sides rising and breath sounds, then a chest X-ray (tip 3–5 cm above the carina).</li></ol>`));
  const go = h('button', {class:'btn go', disabled:''}, 'Intubate now'), cancel = h('button', {class:'btn'}, 'Not yet');
  const bar = h('div', {class:'vp-go'}); bar.append(go, cancel); b.append(bar);
  cancel.onclick = () => popI.el.classList.remove('on');
  go.onclick = () => { if (!pick) return; Sx.intubReason = pick; Sx.induction = {drug:ind, para:par}; popI.el.classList.remove('on'); onGo(); };
  function drugNote() {
    const wt = body().wt, I = INDUCTION[ind], P = PARALYTIC[par];
    let warn = '';
    if (par === 'sux' && Sx.dx.nm) warn = ' <b style="color:#ff9b8a">Neuromuscular disease: avoid succinylcholine.</b>';
    if (ind === 'propofol' && (Sx.MAP < 70 || Sx.pat.preload < 0.35 || Sx.dx.pe || Sx.dx.sepsis)) warn += ' <b style="color:#ff9b8a">Low reserve: propofol will drop the blood pressure.</b>';
    dn.innerHTML = `For ${Math.round(wt)} kg: ${esc(I.n.split(' ')[0])} ≈ <b>${Math.round(I.d * wt)} mg</b>, ${esc(P.n.split(' ')[0])} ≈ <b>${Math.round(P.d * wt)} mg</b>. ${esc(I.t)} ${esc(P.t)}${warn}`;
  }
  function showDet() {
    pt.redraw?.(); drugNote();
    if (!pick) return;
    const R = REASONS[pick], v = startSettings(pick), w = body().w;
    const fit = !deps.hints?.() ? '' : sug[0] === pick ? '<p style="color:#8be0b0"><b>✓ Fits this patient.</b></p>' : sug.includes(pick) ? `<p style="color:#f0b35a"><b>Reasonable, but the main problem here is “${esc(REASONS[sug[0]].n)}”.</b></p>` : '';
    det.innerHTML = `${fit}<p><b>When:</b> ${esc(R.why)}</p>
<p><b>Starting settings for ${Math.round(w)} kg PBW:</b></p><div class="vp-set"><span>${v.mode}</span><span>VT ${v.VT} mL (${(v.VT / w).toFixed(1)} mL/kg)</span><span>Rate ${v.RR}</span><span>PEEP ${v.PEEP}</span><span>FiO2 ${v.FiO2}%</span>${v.Flow ? `<span>Flow ${v.Flow} L/min</span>` : ''}<span>VE ≈ ${(v.VT * v.RR / 1000).toFixed(1)} L/min</span></div>
<p>${esc(R.set)}</p><p><b>Targets:</b> ${esc(R.tgt)}</p><p><b>Watch for:</b> ${esc(R.watch)}</p>`;
    go.removeAttribute('disabled');
  }
  // mark the reasons that fit
  rs.querySelectorAll('.vp-r').forEach(x => { if (Sx.dx && sug[0] === x.dataset.r && deps.hints?.()) x.querySelector('b').insertAdjacentHTML('beforeend', '<span class="tag">likely</span>'); });
  drugNote();
  popI.open('🫁 Intubation: why and how');
  return true;
}

// ---------------------------------------------------------------- live adjustment guide
function target() {
  const d = Sx.dx;
  if (d.copd || d.ohs || Sx.pat.co2set > 46) return {lo:88, hi:92, t:'88–92% (CO2 retainer)'};
  if (d.co) return {lo:100, hi:100, t:'100% O2 regardless of SpO2 (CO poisoning)'};
  if (d.ards || Sx.intubReason === 'hypox') return {lo:88, hi:95, t:'88–95% (ARDS / lung-protective)'};
  return {lo:92, hi:96, t:'92–96%'};
}
const PEEP_LO = [[30, 5], [40, 5, 8], [50, 8, 10], [60, 10], [70, 10, 14], [80, 14], [90, 14, 18], [100, 18, 24]];
const PEEP_HI = [[30, 5, 14], [40, 14, 16], [50, 16, 18], [60, 20], [70, 20], [80, 20, 22], [90, 22], [100, 22, 24]];
function tablePEEP(fio2, hi) { const T = hi ? PEEP_HI : PEEP_LO, row = T.find(r => r[0] >= fio2) || T[T.length - 1]; return row[1]; }

function adj(k, delta, abs) {
  const v = Sx.vent, K = KNOBS[k]; if (!K) return;
  const nv = clamp(abs !== undefined ? abs : v[k] + delta, K.min, K.max); v[k] = clamp(Math.round(nv / K.st) * K.st, K.min, K.max); v[k] = Math.round(v[k] * 100) / 100;
  deps.changed(K.l);
}
function qb(label, fn, cls = '') { const b = h('button', {class:'btn sm ' + cls}, esc(label)); b.onclick = () => { fn(); setTimeout(drawGuide, 50); }; return b; }

export function openGuide() { drawGuide(); popG.open('🧭 How to adjust the ventilator'); clearInterval(gTimer); gTimer = setInterval(() => { if (!popG.el.classList.contains('on')) return clearInterval(gTimer); if (!popG.el.classList.contains('min') && !popG.el.contains(document.activeElement)) drawGuide(true); }, 2500); }

function drawGuide(soft) {
  const b = popG.body, sc = b.scrollTop; b.innerHTML = '';
  if (!onVent()) {
    b.append(h('div', {class:'vp-p'}, `<h4>Not on the ventilator</h4>Escalate from nasal cannula → Venturi / non-rebreather → high-flow (oxygen problem) or BiPAP (CO2 problem or pulmonary edema). Intubate when that support fails, or the patient cannot protect the airway. Choosing why sets the starting settings.`));
    const q = h('div', {class:'vp-q'}); q.append(qb('Intubate…', () => deps.applyAction('intubate'), 'warn')); b.append(q);
    b.append(patientBox(() => deps.changed('patient')));
    b.append(reference()); return;
  }
  const v = Sx.vent, M = measure(), B = body(), w = B.w, T = target(), vc = ['VC', 'SIMV'].includes(v.mode);
  const pplatM = M.Pplat, pplat = pplatM || estPplat(), peepTot = M.PEEPtot || (v.PEEP + (M.PEEPi || 0));
  const dp = pplat - peepTot, vtE = M.VTe, vtKg = (vc || v.mode === 'PRVC' ? v.VT : vtE) / w;
  const pH = Sx.pH, co2 = Sx.PaCO2, pf = Sx.PaO2 / Sx.FiO2, spo2 = Sx.SpO2, hco3 = Sx.HCO3;
  const reason = REASONS[Sx.intubReason];
  b.append(h('div', {class:'small'}, `${reason ? 'Intubated for: <b>' + esc(reason.n) + '</b>. ' : ''}SpO2 target ${T.t}. PBW ${Math.round(w)} kg.`));
  const L = h('div', {class:'vp-live'});
  const cell = (n, val, cls) => L.append(h('div', {class:cls || ''}, `${n}<b>${val}</b>`));
  cell('SpO2', spo2 + '%', spo2 < T.lo ? 'lo' : spo2 > T.hi + 1 && Sx.FiO2 > 0.4 ? 'hi' : 'good');
  cell('pH', pH.toFixed(2), pH < 7.3 ? 'lo' : pH > 7.45 ? 'hi' : 'good'); cell('PaCO2', co2.toFixed(0), co2 > 45 ? 'hi' : co2 < 35 ? 'lo' : 'good');
  cell('P/F', pf.toFixed(0), pf < 200 ? 'lo' : pf < 300 ? '' : 'good'); cell('VT', (vtKg).toFixed(1) + ' mL/kg', vtKg > 8.5 ? 'hi' : vtKg < 4 ? 'lo' : 'good');
  cell(pplatM ? 'Plateau' : 'Plateau (est.)', pplat.toFixed(0), Math.round(pplat) > 30 ? 'hi' : 'good'); cell('Driving P', dp.toFixed(0), dp > 15 ? 'hi' : 'good');
  cell('Peak', (M.Ppeak || 0).toFixed(0), M.Ppeak > 35 ? 'hi' : ''); cell('Auto-PEEP', (M.PEEPi || 0).toFixed(1), M.PEEPi > 2.5 ? 'hi' : 'good'); cell('MAP', Math.round(Sx.MAP), Sx.MAP < 65 ? 'lo' : 'good');
  b.append(L);
  const probs = [];
  const P = (lvl, title, body, quick) => probs.push({lvl, title, body, quick});
  const obstr = Sx.dx.asthma || Sx.dx.copd || Sx.pat.Rexp > 15;
  // sudden trouble first
  if (Sx.alarms.some(a => /disconnect|EtCO2 lost|Low exhaled/.test(a.m)) || (spo2 < 85 && Sx.MAP < 65))
    P('hi', 'Alarm: rule out DOPE first', 'Before turning dials, take the patient off and bag with 100% O2. <b>D</b>isplaced tube (EtCO2 gone, one side not rising), <b>O</b>bstruction (suction, kinks, biting), <b>P</b>neumothorax (one side silent, high plateau, low BP), <b>E</b>quipment (circuit, oxygen supply), <b>S</b>tacked breaths (auto-PEEP: disconnect and press the chest).',
      [['Bag with 100% O2', () => deps.applyAction('bvm')], ['Suction', () => deps.applyAction('suction')], ['Expiratory hold', () => deps.applyAction('expHold')]]);
  if (spo2 < T.lo && !Sx.dx.co) {
    const tp = tablePEEP(v.FiO2, Sx.dx.ards && pf < 200);
    P('hi', `Low oxygen (SpO2 ${spo2}%, target ${T.t})`, `Oxygenation is set by <b>FiO2</b> and <b>mean airway pressure</b> (mostly PEEP). <ol><li>Raise FiO2 (fast, but it only helps V/Q mismatch, not true shunt).</li><li>Raise PEEP in steps of 2 to open collapsed alveoli: the ${Sx.dx.ards && pf < 200 ? 'higher' : 'lower'}-PEEP ARDSnet table suggests <b>${tp}</b> for FiO2 ${v.FiO2}%. Stop if the plateau goes above 30 or the BP falls.</li><li>P/F under 150 despite this: prone 16 hours a day, deeper sedation, consider a paralytic; then ECMO referral.</li><li>Always ask why: secretions, mainstem tube, pneumothorax, fluid, worsening pneumonia.</li></ol>`,
      [['FiO2 +10%', () => adj('FiO2', 10)], ['PEEP +2', () => adj('PEEP', 2)], [`PEEP ${tp} (table)`, () => adj('PEEP', 0, Math.max(v.PEEP, tp))], ['Prone', () => deps.applyAction('prone')], ['Suction', () => deps.applyAction('suction')]]);
  } else if (spo2 > T.hi + 1 && v.FiO2 > 40 && !Sx.dx.co) {
    P('med', `More oxygen than needed (SpO2 ${spo2}%, FiO2 ${v.FiO2}%)`, `Too much oxygen harms (absorption atelectasis, oxidative injury; in CO2 retainers it raises CO2). Wean <b>FiO2 first</b> in steps of 5–10% toward 40%, then PEEP by 2 every few hours once FiO2 ≤ 40–50% and the patient is stable.`,
      [['FiO2 −10%', () => adj('FiO2', -10)], ...(v.FiO2 <= 50 && v.PEEP > 5 ? [['PEEP −2', () => adj('PEEP', -2)]] : [])]);
  } else if (spo2 >= T.lo && v.FiO2 <= 50 && v.PEEP > 8 && !Sx.dx.ards) {
    P('med', 'Ready to come down on PEEP', `Oxygenation is fine on FiO2 ${v.FiO2}%: reduce PEEP by 2 and recheck SpO2 after a few minutes.`, [['PEEP −2', () => adj('PEEP', -2)]]);
  }
  if (spo2 >= T.lo && pf < 150 && v.FiO2 >= 50) {
    const tp = tablePEEP(v.FiO2, true);
    P('med', `Severe oxygenation failure (P/F ${pf.toFixed(0)} on FiO2 ${v.FiO2}%)`, `SpO2 is in range only because of a lot of oxygen. With P/F under 150: <ol><li>Lung-protective VT 6 mL/kg and plateau ≤ 30 first.</li><li>Higher PEEP (table suggests ${tp} for FiO2 ${v.FiO2}%) so FiO2 can come down.</li><li>Prone positioning at least 16 hours a day (PROSEVA: lower mortality).</li><li>Deep sedation, a neuromuscular blocker for dyssynchrony; conservative fluids once out of shock.</li><li>Still failing: refer for ECMO.</li></ol>`,
      [[`PEEP ${tp} (table)`, () => adj('PEEP', 0, Math.max(v.PEEP, tp))], ...(vc && vtKg > 6.4 ? [['VT 6 mL/kg', () => adj('VT', 0, r10(w * 6))]] : []), ['Prone', () => deps.applyAction('prone')], ['Paralyze', () => deps.applyAction('paralyse')]]);
  }
  const winters = 1.5 * hco3 + 8;
  if (hco3 < 18 && co2 > winters + 2) {
    const want = Math.round(winters), nRR = clamp(Math.round(v.RR * co2 / want), v.RR, 35);
    P('hi', `Not breathing off enough CO2 for the metabolic acidosis (PaCO2 ${co2.toFixed(0)}, expected ${want} ± 2)`, `This patient needs a big minute ventilation to compensate (Winter’s formula 1.5 × HCO3 + 8). New rate ≈ current rate × measured PaCO2 ÷ target = ${v.RR} × ${co2.toFixed(0)} ÷ ${want} ≈ <b>${nRR}</b>. Raise VT toward 8 mL/kg if the plateau stays ≤ 30.`,
      [[`Rate ${nRR}`, () => adj('RR', 0, nRR)], ...(vc && vtKg < 7.9 ? [['VT +1 mL/kg', () => adj('VT', 0, r10(Math.min(8, vtKg + 1) * w))]] : [])]);
  } else if (pH < 7.30 && co2 > 45) {
    const want = Sx.pat.co2set > 46 ? Sx.pat.co2set : 40, nRR = clamp(Math.round(v.RR * co2 / want), 6, 35);
    if (obstr) P('hi', `Respiratory acidosis with obstruction (pH ${pH.toFixed(2)}, PaCO2 ${co2.toFixed(0)})`, `In asthma and COPD a faster rate shortens expiration, traps air and can make CO2 <b>worse</b> and drop the BP. <ol><li>Check auto-PEEP (expiratory hold) and whether expiratory flow reaches zero.</li><li>If there is little trapping, raise VT (up to 8 mL/kg, plateau < 30) rather than the rate.</li><li>Accept permissive hypercapnia: pH ≥ 7.20 is fine if oxygenated.</li><li>Treat the airways: albuterol, ipratropium, steroids, magnesium; ketamine for sedation.</li></ol>`,
      [['Expiratory hold', () => deps.applyAction('expHold')], ...(vc && vtKg < 7.9 ? [['VT +1 mL/kg', () => adj('VT', 0, r10(Math.min(8, vtKg + 1) * w))]] : []), ['Albuterol', () => deps.applyAction('alb')]]);
    else P('hi', `Respiratory acidosis (pH ${pH.toFixed(2)}, PaCO2 ${co2.toFixed(0)})`, `CO2 is cleared by <b>minute ventilation</b> (rate × VT, minus dead space). <ol><li>Raise the rate first: new rate ≈ ${v.RR} × ${co2.toFixed(0)} ÷ ${want} ≈ <b>${nRR}</b> (max about 35; watch for auto-PEEP at high rates).</li><li>If the rate is maxed and the plateau is under 30, raise VT by 1 mL/kg (up to 8).</li><li>In ARDS accept pH ≥ 7.30 (permissive hypercapnia) rather than raise VT above 6–8 mL/kg; below 7.15 consider bicarbonate.</li><li>Reduce dead space: remove extra tubing (HME, extensions); rule out PE or low cardiac output if the EtCO2 gap is wide.</li></ol>`,
      [[`Rate ${nRR}`, () => adj('RR', 0, nRR)], ['Rate +2', () => adj('RR', 2)], ...(vc && vtKg < 7.9 && pplat < 28 ? [['VT +1 mL/kg', () => adj('VT', 0, r10(Math.min(8, vtKg + 1) * w))]] : [])]);
  } else if (pH > 7.47 && co2 < 35) {
    const trig = Sx.RRtot > v.RR + 3, nRR = clamp(Math.round(v.RR * co2 / 40), 6, 35);
    P('med', `Over-ventilated (pH ${pH.toFixed(2)}, PaCO2 ${co2.toFixed(0)})`, trig ? `The patient is breathing ${Math.round(Sx.RRtot)}/min, above the set ${v.RR}: lowering the set rate will not help. Look for pain, anxiety, delirium, fever, hypoxia or a metabolic acidosis they are compensating for, and treat that (analgesia first, then sedation).` : `Lower the rate: new rate ≈ ${v.RR} × ${co2.toFixed(0)} ÷ 40 ≈ <b>${nRR}</b>. Low CO2 narrows cerebral vessels and lowers potassium and ionized calcium. (Brain injury: keep PaCO2 35–45.)`,
      trig ? [['Analgesia', () => deps.applyAction('pain')], ['Sedation', () => deps.applyAction('sedate')]] : [[`Rate ${nRR}`, () => adj('RR', 0, nRR)], ['Rate −2', () => adj('RR', -2)]]);
  }
  if (Math.round(pplat) > 30) P('hi', `Plateau pressure ${pplat.toFixed(0)} (keep ≤ 30)`, `The plateau is the pressure the alveoli feel: above 30 means overdistension (volutrauma, barotrauma). <ol><li>Lower VT by 1 mL/kg at a time, down to 4 mL/kg, and raise the rate to keep minute ventilation.</li><li>Look for causes of stiff lungs or chest: mainstem tube, pneumothorax, worsening ARDS or edema, tense abdomen, auto-PEEP.</li><li>A very stiff chest wall (obesity, abdominal compartment) may tolerate a little higher; an esophageal balloon tells you.</li></ol>`,
    [...(vc || v.mode === 'PRVC' ? [['VT −1 mL/kg, rate +2', () => { adj('VT', 0, r10(Math.max(4, vtKg - 1) * w)); adj('RR', 2); }]] : [['Pinsp −2', () => adj('Pinsp', -2)]]), ['Inspiratory hold', () => deps.applyAction('inspHold')]]);
  else if (dp > 15 && pplat > 0) P('med', `Driving pressure ${dp.toFixed(0)} (aim < 15)`, `Driving pressure = plateau − total PEEP = VT ÷ compliance. It predicts survival in ARDS better than VT alone. Lower VT toward 4–6 mL/kg; or try PEEP +2: if the driving pressure falls, alveoli were recruited; if it rises, you are overdistending.`,
    [...(vc && vtKg > 4.5 ? [['VT −1 mL/kg', () => adj('VT', 0, r10(Math.max(4, vtKg - 1) * w))]] : []), ['PEEP +2 (test)', () => adj('PEEP', 2)], ['Inspiratory hold', () => deps.applyAction('inspHold')]]);
  if (vc && vtKg > 8.5) P('med', `Tidal volume ${vtKg.toFixed(1)} mL/kg PBW`, `Above 8 mL/kg PBW raises the risk of lung injury even in normal lungs. Set ${r10(w * 6)}–${r10(w * 8)} mL for this ${Math.round(w)} kg PBW patient and raise the rate to keep minute ventilation.`, [['VT 7 mL/kg', () => adj('VT', 0, r10(w * 7))], ['VT 6 mL/kg', () => adj('VT', 0, r10(w * 6))]]);
  if (pplatM && M.Ppeak - pplatM > 10) P('med', `Peak ${M.Ppeak.toFixed(0)} but plateau ${pplatM.toFixed(0)}: airway resistance`, `A big gap between peak and plateau means the problem is in the tubes, not the alveoli: secretions or mucus plug, biting, a kinked or small tube, bronchospasm. Suction, bite block, bronchodilators; a high peak with a normal plateau is not itself harmful to the alveoli.`,
    [['Suction', () => deps.applyAction('suction')], ['Bite block', () => deps.applyAction('biteblock')], ['Albuterol', () => deps.applyAction('alb')]]);
  if (M.PEEPi > 2.5 || M.eeFlow < -8) {
    const ti = vc ? v.VT / 1000 / (v.Flow / 60) + v.Pause : v.Ti, te = 60 / Math.max(v.RR, Sx.RRtot || v.RR) - ti;
    P(Sx.MAP < 65 ? 'hi' : 'med', `Air trapping (auto-PEEP ${(M.PEEPi || 0).toFixed(1)} cmH2O)`, `Expiratory flow does not reach zero before the next breath: inspiration ${ti.toFixed(1)} s, expiration ${Math.max(0, te).toFixed(1)} s (I:E 1:${(te / ti).toFixed(1)}). <ol><li>Lower the rate (biggest effect on expiratory time).</li><li>Shorten inspiration: higher peak flow, no pause, square flow; lower VT.</li><li>Treat bronchospasm.</li><li>If the BP is falling: disconnect the tube for 30–60 s and press on the chest.</li></ol>`,
      [['Rate −2', () => adj('RR', -2)], ...(vc ? [['Flow +20', () => adj('Flow', 20)]] : [['Ti −0.2 s', () => adj('Ti', -0.2)]]), ['Slow rate, high flow', () => deps.applyAction('ventslow')], ['Expiratory hold', () => deps.applyAction('expHold')]]);
  }
  if (Sx.MAP < 65 && !Sx.arrest) P('hi', `Low blood pressure on the ventilator (MAP ${Math.round(Sx.MAP)})`, `Positive pressure squeezes venous return. Check: auto-PEEP (disconnect test), tension pneumothorax, high PEEP, too much sedation, hypovolemia, a failing right ventricle. Then fluids if they respond, norepinephrine, less sedation.`,
    [['Fluid bolus', () => deps.applyAction('fluids')], ['Norepinephrine', () => deps.applyAction('norepi')], ['Expiratory hold', () => deps.applyAction('expHold')]]);
  if (M.missed > 0 || Sx.RRtot > v.RR + 8 && Sx.pat.sedation < 0.6) P('med', 'Fighting the ventilator (dyssynchrony)', `Missed triggers usually mean auto-PEEP: the patient must first overcome trapped pressure (lower the rate, treat bronchospasm, or set PEEP near 80% of auto-PEEP in COPD). Double triggering means the breath is too small or short for the patient’s demand: raise VT or inspiratory time, or treat pain, then sedate. Make the trigger more sensitive (flow trigger 1–2 L/min) if effort is wasted.`,
    [['Trigger 1 L/min', () => adj('Trig', 0, 1)], ['Analgesia', () => deps.applyAction('pain')], ['Sedation', () => deps.applyAction('sedate')]]);
  if (!probs.length) {
    const wean = v.FiO2 <= 40 && v.PEEP <= 8 && Sx.MAP >= 65 && spo2 >= T.lo;
    P('ok', 'Settings are on target', wean ? `FiO2 ≤ 40%, PEEP ≤ 8, stable blood pressure: screen daily for weaning. Lighten sedation (awakening trial), then a spontaneous breathing trial on PS 5 / PEEP 5 for 30–120 minutes; pass = RSBI < 105, SpO2 ≥ 90%, comfortable. Then extubate if awake, coughing, and secretions are manageable.` : `Keep checking: gas 20–30 minutes after each change, plateau with an inspiratory hold after VT or PEEP changes, and daily: can FiO2, PEEP and sedation come down?`,
      wean ? [['Spontaneous breathing trial', () => deps.applyAction('sbt')], ['Lighten sedation', () => deps.applyAction('wake')]] : [['Draw ABG', () => deps.showABG()], ['Inspiratory hold', () => deps.applyAction('inspHold')]]);
  }
  probs.sort((x, y) => ({hi:0, med:1, ok:2})[x.lvl] - ({hi:0, med:1, ok:2})[y.lvl]);
  for (const p of probs) {
    const el = h('div', {class:'vp-p ' + p.lvl}, `<h4>${p.lvl === 'hi' ? '⚠️ ' : p.lvl === 'ok' ? '✅ ' : '💡 '}${p.title}</h4>${p.body}`);
    if (p.quick?.length) { const q = h('div', {class:'vp-q'}); for (const [l, fn] of p.quick) q.append(qb(l, fn, p.lvl === 'hi' ? 'go' : '')); el.append(q); }
    b.append(el);
  }
  const q = h('div', {class:'vp-q', style:'margin-top:4px'}); q.append(qb('Draw ABG', () => deps.showABG()), qb('Inspiratory hold', () => deps.applyAction('inspHold')), qb('Expiratory hold', () => deps.applyAction('expHold')));
  b.append(h('div', {class:'small', style:'margin-top:6px'}, 'Gases settle a few minutes after a change (seconds here). Re-draw a gas before the next change.'), q);
  b.append(reference());
  if (soft) b.scrollTop = sc;
}

function reference() {
  const d = h('div');
  const row = (T, i) => T.map(r => `<td>${r[i] === undefined ? '' : r.length > 2 && i === 1 ? r[1] + '–' + r[2] : r[i]}</td>`).join('');
  d.append(h('details', {class:'vp-ref'}, `<summary>What each setting does</summary>
<table class="vp-t"><tr><th>To change</th><th>Turn</th><th>Notes</th></tr>
<tr><td>Oxygen (PaO2)</td><td>FiO2, PEEP (mean airway pressure), inspiratory time</td><td>PEEP opens and holds alveoli; too much overdistends and drops BP</td></tr>
<tr><td>CO2 (pH)</td><td>Rate, tidal volume</td><td>Minute ventilation = rate × VT; new rate = rate × PaCO2 now ÷ PaCO2 wanted</td></tr>
<tr><td>Plateau / driving pressure</td><td>Tidal volume (and PEEP)</td><td>Plateau ≤ 30, driving pressure < 15</td></tr>
<tr><td>Air trapping</td><td>Rate ↓, flow ↑, Ti ↓, VT ↓</td><td>Longer expiration</td></tr>
<tr><td>Comfort / synchrony</td><td>Trigger, flow, rise time, Ti, cycle-off (PS)</td><td>Match the patient’s demand</td></tr></table>`));
  d.append(h('details', {class:'vp-ref'}, `<summary>ARDSnet PEEP / FiO2 tables</summary>
<table class="vp-t"><tr><th>FiO2 %</th>${PEEP_LO.map(r => `<td>${r[0]}</td>`).join('')}</tr><tr><th>Lower PEEP</th>${row(PEEP_LO, 1)}</tr><tr><th>Higher PEEP</th>${row(PEEP_HI, 1)}</tr></table>
<div class="small">Pick the lowest FiO2 / PEEP pair that keeps SpO2 88–95%. The higher-PEEP table is often used for moderate to severe ARDS (P/F < 200).</div>`));
  d.append(h('details', {class:'vp-ref'}, `<summary>Formulas</summary><ul style="margin:4px 0 4px 18px;padding:0">
<li>PBW (kg): men 50 + 0.91 × (height cm − 152.4); women 45.5 + 0.91 × (height cm − 152.4).</li>
<li>Minute ventilation = rate × VT (normal 5–8 L/min; sepsis or acidosis often 12–20).</li>
<li>Static compliance = VT ÷ (plateau − PEEP) (normal 50–100 mL/cmH2O; ARDS often < 40).</li>
<li>Driving pressure = plateau − PEEP. Resistance ≈ (peak − plateau) ÷ flow.</li>
<li>P/F = PaO2 ÷ FiO2 (ARDS: mild 200–300, moderate 100–200, severe ≤ 100, on PEEP ≥ 5).</li>
<li>Oxygenation index = mean airway pressure × FiO2 × 100 ÷ PaO2.</li>
<li>RSBI = rate ÷ VT in liters during a breathing trial (< 105 predicts success).</li></ul>`));
  d.append(h('details', {class:'vp-ref'}, `<summary>Choosing a mode</summary><ul style="margin:4px 0 4px 18px;padding:0">
<li><b>Volume control:</b> guaranteed VT and minute ventilation; watch peak and plateau. The usual start.</li>
<li><b>Pressure control:</b> capped pressure, decelerating flow (comfortable); VT falls if the lungs stiffen, so watch VTe.</li>
<li><b>PRVC:</b> pressure breaths adjusted to a target VT; can over-assist a patient breathing hard.</li>
<li><b>Pressure support / CPAP:</b> patient sets the rate; for weaning and breathing trials. No backup rate beyond apnea ventilation.</li>
<li><b>APRV:</b> long high pressure with brief releases; a rescue for refractory hypoxemia in some centers.</li></ul>`));
  return d;
}
