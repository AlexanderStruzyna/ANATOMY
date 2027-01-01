// Treatments: every action changes the physiology (numbers) and the visual state (anatomy). Effects that take hours
// in real life run as a time-lapse (compressed to tens of seconds) and say so.
import {Sx, pbw, baseVent} from './phys.js?v=931';
import {REASONS, INDUCTION, suggestReasons, startSettings} from './ventplan.js?v=1036';
import {inductionGiven, setDrip, bump, giveBolus, DRIPS} from './drips.js?v=931';
import {makeTX7} from './cases7.js?v=1185';
import {makeTX8} from './cases8.js?v=1185';
import {makeTX9} from './cases9.js?v=1185';
import {VS} from './path.js?v=931';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------------------------------------------------------------- ramps and timers (real seconds)
const RAMPS = []; const TIMERS = [];
export function ramp(obj, key, to, secs, idx) {
  if (idx !== undefined && typeof obj[key] !== 'object') idx = undefined;   // ramp(arr, i, to, secs) and ramp(obj, 'arr', to, secs, i) both work
  for (let i = RAMPS.length - 1; i >= 0; i--) if (RAMPS[i].obj === obj && RAMPS[i].key === key && RAMPS[i].idx === idx) RAMPS.splice(i, 1);
  const from = idx === undefined ? obj[key] : obj[key][idx];
  RAMPS.push({obj, key, idx, from, to, t:0, secs:Math.max(0.01, secs)});
}
export function after(secs, fn) { TIMERS.push({t:secs, fn}); }
export function clearFx() { RAMPS.length = 0; TIMERS.length = 0; }
export function fxStep(dt) {
  for (let i = RAMPS.length - 1; i >= 0; i--) { const r = RAMPS[i]; r.t += dt; const e = clamp(r.t / r.secs, 0, 1), v = r.from + (r.to - r.from) * (1 - Math.pow(1 - e, 2));
    if (r.idx === undefined) r.obj[r.key] = v; else r.obj[r.key][r.idx] = v; if (e >= 1) RAMPS.splice(i, 1); }
  for (let i = TIMERS.length - 1; i >= 0; i--) { TIMERS[i].t -= dt; if (TIMERS[i].t <= 0) { const f = TIMERS[i].fn; TIMERS.splice(i, 1); f(); } }
}
const P = () => Sx.pat, DX = () => Sx.dx || {};
const side = s => s ? 'left' : 'right';
function fixLung(s, secs = 6) { ramp(VS.col, s, s, 0); ramp(VS.col, s, 0, secs, s); ramp(VS.ten, s, 0, 2, s); if (Math.sign(VS.shift) === (s ? -1 : 1) || P().tension) ramp(VS, 'shift', 0, 3); }

// ---------------------------------------------------------------- the catalogue
// grp: Oxygen, Airway, Ventilator, Procedure, Position, Medication, Test
export const TX = {
  // ---- oxygen and non-invasive support
  nc:{n:'Nasal cannula 2–4 L/min', grp:'Oxygen', fx() { setDev('nc', {L:3}); return 'Nasal cannula at 3 L/min gives roughly 30–35% FiO2, less when breathing fast.'; }},
  venturi:{n:'Venturi mask 28%', grp:'Oxygen', fx() { setDev('venturi', {F:28}); return 'A Venturi mask delivers a fixed FiO2 (28% here): the controlled choice when CO2 retention is a worry.'; }},
  nrb:{n:'Non-rebreather 15 L/min', grp:'Oxygen', fx() { setDev('nrb', {L:15}); return 'Non-rebreather: about 60–80% FiO2. A bridge, not a destination.'; }},
  hfnc:{n:'High-flow nasal cannula 50 L/min, 60%', grp:'Oxygen', fx() { setDev('hfnc', {L:50, F:60}); P().A0 *= 0.93; return 'HFNC: precise FiO2, washes out dead space in the upper airway and adds a little PEEP (about 1 cmH2O per 10 L/min with the mouth closed).'; }},
  niv:{n:'BiPAP 12/5, 50%', grp:'Oxygen', fx() { if (DX().vomit || P().gcs < 9) return {harm:'BiPAP with a low GCS or vomiting risks aspiration: protect the airway instead.'}; setDev('niv', {IPAP:12, EPAP:5, F:50}); if (DX().edema) ramp(VS, 'edema', VS.edema * 0.55, 25); P().fatigue = Math.max(0, P().fatigue - 0.3); return 'BiPAP: IPAP helps each breath (lowers CO2), EPAP holds alveoli open (raises PaO2) and, in pulmonary edema, lowers preload and afterload.'; }},
  o2down:{n:'Titrate O2 to SpO2 88–92%', grp:'Oxygen', fx() { if (Sx.dev === 'nrb' || Sx.dev === 'ra') setDev('venturi', {F:28}); else if (Sx.dev === 'hfnc') Sx.devSet.F = 35; else if (Sx.dev === 'vent') Sx.vent.FiO2 = 35; else if (Sx.dev === 'niv') Sx.devSet.F = 30; else if (Sx.dev === 'nc') Sx.devSet.L = 1.5; Sx.o2tgt = [88, 92]; return 'Oxygen titrated to a target of 88–92%: in CO2 retainers, too much oxygen raises CO2 (lost hypoxic vasoconstriction and the Haldane effect).'; }},
  bvm:{n:'Bag-valve-mask with 100% O2', grp:'Airway', fx() { if (Sx.intubated) { Sx.disconnected = false; Sx.dev = 'bvm'; Sx.bagging = true; Sx.o2fail = false; after(15, () => { if (Sx.dev === 'bvm') { Sx.dev = 'vent'; Sx.bagging = false; } }); return 'Off the ventilator and bagging by hand with 100% O2: the first step of DOPE. It takes the ventilator and circuit out of the problem, and lets you feel how stiff the lungs are.'; }
    Sx.dev = 'bvm'; P().upper = Math.max(0, P().upper - 0.3); return 'Two-person bag-mask ventilation with an airway adjunct, 100% O2, about 10 breaths a minute.'; }},
  // ---- airway
  intubate:{n:'Rapid sequence intubation', grp:'Airway', fx() {
    if (Sx.intubated) return 'Already intubated.';
    if (P().kid) { const K = P().kid; Sx.intubated = true; Sx.dev = 'vent'; Sx.trach = false; Sx.ett = {pos:'trach', depth:K.depth, cuff:1, size:7.5, obst:0, kink:0}; VS.dev.ett = 'trach'; Sx.vent = Object.assign(baseVent(), {mode:'PC', Pinsp:14, Ti:0.45, RR:40, PEEP:5, FiO2:60, Rise:0.05, Trig:1, Plim:35}); P().sedation = 0.7; P().upper = 0;
      return `Child-size tube ${K.tube} mm, about ${K.depth} cm at the lips, for ${K.wt} kg. Pressure control, 5 to 6 mL/kg. Confirm with exhaled CO2 and a chest X-ray.`; }
    Sx.intubated = true; Sx.dev = 'vent'; Sx.trach = false; Sx.ett = {pos:'trach', depth:P().sex === 'F' ? 21 : 23, cuff:1, size:P().sex === 'F' ? 7.0 : 7.5, obst:0, kink:0};
    VS.dev.ett = 'trach'; const w = pbw(P().sex, P().ht);
    const sug = suggestReasons(), rid = REASONS[Sx.intubReason] ? Sx.intubReason : sug[0], R = REASONS[rid]; Sx.intubReason = rid;
    const ind = INDUCTION[Sx.induction?.drug] || INDUCTION.etomidate, par = Sx.induction?.para || 'roc';
    Sx.vent = Object.assign(baseVent(), startSettings(rid));
    P().sedation = 0.85; P().paralysed = true; after(par === 'sux' ? 25 : 70, () => { P().paralysed = false; });
    P().upper = 0; P().fatigue = 0; P().pain = Math.max(0, P().pain - 0.5);
    // induction drug, loss of the stress response and positive pressure all lower the BP; drips.js logs the drugs and starts sedation
    const ig = inductionGiven(Sx.induction?.drug || 'etomidate', par);
    const v = Sx.vent;
    let msg = `Intubated for <b>${R.n.toLowerCase()}</b> (tube ${Sx.ett.size}, ${Sx.ett.depth} cm at the teeth; ${ind.n.split(' ')[0].toLowerCase()} + ${par === 'sux' ? 'succinylcholine' : 'rocuronium'}). Starting settings: ${v.mode} VT ${v.VT} mL (${(v.VT / w).toFixed(1)} mL/kg PBW), rate ${v.RR}, PEEP ${v.PEEP}, FiO2 ${v.FiO2}%. Confirm with waveform capnography, then a chest X-ray. Targets: ${R.tgt} Open 🧭 How to adjust after the first gas.`;
    msg += ` <br><b>Blood pressure:</b> expect it to fall about ${ig.fall + Math.round(6 * Sx.distress)} mmHg over the next few minutes (${ig.parts.map(x => x[0].toLowerCase() + ' ' + Math.round(x[1])).join(', ')}${Sx.distress > 0.1 ? ', loss of the stress response ' + Math.round(6 * Sx.distress) : ''}, plus whatever positive pressure takes from venous return${ig.r >= 1 ? ': this patient has little reserve' : ''}). Fentanyl and ${Sx.meds.drips.ketamine ? 'ketamine (holds the BP)' : 'propofol'} infusions started for sedation: see 💉 Drips.`;
    if ((Sx.induction?.drug === 'propofol') && ig.r >= 1) msg += ' Propofol in a patient with little reserve: expect a large fall in blood pressure.';
    if (DX().pe) msg += ' Careful: induction and positive pressure in massive PE can collapse the failing RV. Pressors ready, smallest effective doses.';
    if (DX().acidosis && v.RR < 26) msg += ` Danger: this patient was compensating with a huge minute ventilation (Kussmaul). Rate ${v.RR} will let the CO2 climb and the pH crash: match it (rate 28–30, VT up to 8 mL/kg).`;
    if (par === 'sux' && DX().nm) return {harm:msg + ' Succinylcholine in neuromuscular disease: unpredictable (resistance in myasthenia, hyperkalemic arrest in Guillain–Barré or denervation). Rocuronium is safer.'};
    if (rid !== sug[0]) return {mid:msg + `<br><b>Think again about why:</b> the main problem here is “${REASONS[sug[0]].n.toLowerCase()}”. ${REASONS[sug[0]].why} Suggested start: ${REASONS[sug[0]].set}`};
    return msg; }},
  extubate:{n:'Extubate', grp:'Airway', fx() {
    if (!Sx.intubated) return 'Not intubated.';
    for (const k of Object.keys(Sx.meds.drips)) if (DRIPS[k].grp !== 'Pressor') setDrip(k, 0); Sx.meds.managed = false; Sx.intubated = false; Sx.intubReason = null; Sx.trach = false; VS.dev.ett = null; VS.dev.trach = false; Sx.dev = 'nc'; Sx.devSet.L = 3; P().sedation = 0; P().paralysed = false;
    const ready = (Sx.readyToWean ?? 0);
    if (ready < 0.5) { P().fatigue = 0.6; P().drive *= 1.2; return {harm:'Extubated before passing an SBT: watch for rapid shallow breathing, rising CO2 and re-intubation (failed extubation raises mortality).'}; }
    if (DX().stridorRisk) { P().upper = 0.5; return {mid:'Extubated. Post-extubation stridor: nebulized epinephrine and steroids, consider a cuff-leak test next time.'}; }
    return 'Extubated to nasal cannula after a successful breathing trial.'; }},
  suction:{n:'Suction the tube / airway', grp:'Airway', fx() {
    let m = 'Suctioned: ';
    if (Sx.ett.obst > 0) { ramp(Sx.ett, 'obst', 0, 2); m += 'thick plug cleared from the tube, peak pressure falls. '; }
    for (const i of [5, 6, 7]) ramp(VS.muc, i, 0, 2, i);
    if (DX().secretions) { P().secretions = Math.max(0, P().secretions - 0.5); P().R = Math.max(5, P().R - 4); }
    if (DX().plugShunt) { ramp(P(), 'shunt', Math.max(0.05, P().shunt - DX().plugShunt), 20); DX().plugShunt = 0; }   // air reaches the parts behind the mucus again
    return m + 'Pre-oxygenate and keep each pass under 15 seconds.'; }},
  ettback:{n:'Pull the tube back 2–3 cm', grp:'Airway', fx() {
    if (!Sx.intubated) return 'Not intubated.';
    if (Sx.ett.pos === 'R') { Sx.ett.pos = 'trach'; Sx.ett.depth -= 3; VS.dev.ett = 'trach'; ramp(VS.lob, 3, 0, 6, 3); ramp(VS.lob, 4, 0, 6, 4); return 'Tube withdrawn into the trachea: both lungs ventilate again, the left lung re-expands. Tip should sit 3–5 cm above the carina (about T2–T4).'; }
    Sx.ett.depth -= 2; if (Sx.ett.depth < 19) { Sx.ett.pos = 'high'; VS.dev.ett = 'high'; Sx.ett.cuff = 0.4; return {harm:'Pulled too far: the cuff is now at the vocal cords. Leak, low VTe and a high risk of accidental extubation.'}; }
    return 'Tube withdrawn 2 cm.'; }},
  reintubate:{n:'Re-intubate (tube out or in the esophagus)', grp:'Airway', fx() {
    if (!Sx.intubated) return TX.intubate.fx();
    if (Sx.ett.pos === 'out' || Sx.ett.pos === 'eso' || Sx.ett.pos === 'high') { Sx.ett.pos = 'trach'; Sx.ett.cuff = 1; VS.dev.ett = 'trach'; return 'Re-intubated: capnography waveform is back, both sides rise.'; }
    return {mid:'The tube was in the right place. Re-intubation carries its own risk.'}; }},
  cuff:{n:'Re-inflate the cuff (20–30 cmH2O)', grp:'Airway', fx() { Sx.ett.cuff = 1; if (DX().tif) return 'Cuff overinflated on purpose, up to 50 mL of air: it presses on the artery and the bleeding slows. This buys minutes. Surgeon and massive transfusion now.'; if (Sx.ett.pos === 'high') return {mid:'The cuff leak persists because the tube is too high: advance it.'}; return 'Cuff pressure 25 cmH2O: VTe matches VTi again.'; }},
  advance:{n:'Advance the tube 2 cm', grp:'Airway', fx() { if (Sx.ett.pos === 'high') { Sx.ett.pos = 'trach'; Sx.ett.depth += 3; Sx.ett.cuff = 1; VS.dev.ett = 'trach'; return 'Tube advanced: cuff now below the cords.'; } if (Sx.ett.pos === 'trach') { Sx.ett.pos = 'R'; VS.dev.ett = 'R'; ramp(VS.lob, 3, 0.85, 8, 3); ramp(VS.lob, 4, 0.9, 8, 4); return {harm:'Too deep: the tube is now in the right main bronchus and the left lung collapses.'}; } return 'No change.'; }},
  biteblock:{n:'Bite block and more sedation', grp:'Airway', fx() { ramp(Sx.ett, 'kink', 0, 1); P().sedation = Math.min(1, P().sedation + 0.15); return 'Bite block in: the patient can no longer occlude the tube.'; }},
  trach:{n:'Tracheostomy', grp:'Airway', fx() { if (!Sx.intubated) return 'Needs an airway first.'; Sx.trach = true; VS.dev.trach = true; VS.dev.ett = null; Sx.ett.size = 8; P().R = Math.max(4, P().R - 2); return 'Tracheostomy: less dead space and resistance, less sedation needed, easier weaning. Usually considered after 1–2 weeks of ventilation.'; }},
  naloxone:{n:'Naloxone 0.04–0.4 mg IV, titrated', grp:'Medication', fx() { if (DX().opioid) { ramp(P(), 'drive', 1, 3); P().gcs = 14; if (Sx.dev === 'bvm' && !Sx.intubated) setDev('nc', {L:2}); return 'Naloxone: breathing returns within a minute. Titrate small doses to breathing, not to full wakefulness (avoids violent withdrawal). It can wear off before the opioid: watch for re-sedation.'; } return {mid:'No opioid on board: naloxone does nothing here.'}; }},
  // ---- procedures
  needleR:{n:'Needle decompression (right)', grp:'Procedure', fx() { return needle(0); }},
  needleL:{n:'Needle decompression (left)', grp:'Procedure', fx() { return needle(1); }},
  ctubeR:{n:'Chest drain (right)', grp:'Procedure', fx() { return chestTube(0); }},
  ctubeL:{n:'Chest drain (left)', grp:'Procedure', fx() { return chestTube(1); }},
  thoraR:{n:'Thoracentesis (right), up to 1.5 L', grp:'Procedure', fx() { return thora(0); }},
  thoraL:{n:'Thoracentesis (left), up to 1.5 L', grp:'Procedure', fx() { return thora(1); }},
  eschar:{n:'Escharotomy (chest wall, bedside)', grp:'Procedure', fx() {
    if (!DX().eschar) return {harm:'There is no constricting burn eschar here: cutting the chest wall would only cause bleeding and infection.'};
    DX().eschar = false; ramp(P(), 'C', Math.min(0.06, (P().C || 0.03) * 1.9), 8); ramp(P(), 'shunt', Math.max(0.05, (P().shunt || 0.1) - 0.05), 20);
    [0, 1, 2, 3, 4].forEach(i => ramp(VS.lob, i, Math.max(0, (VS.lob[i] || 0) - 0.2), 20, i));
    return 'Escharotomy: incisions down both mid-axillary lines and across the chest wall, through the insensate eschar only. The corset is released, the chest rises again and the peak and plateau pressures fall within seconds. Expect oozing from the cut edges; keep the patient warm and dress the incisions.'; }},
  bronch:{n:'Bronchoscopy', grp:'Procedure', fx() {
    VS.dev.bronch = true; after(12, () => { VS.dev.bronch = false; });
    const d = DX(); let m = 'Bronchoscopy: ';
    if (d.plug !== undefined) { ramp(VS.muc, d.plug, 0, 3, d.plug); for (const k of d.plugLobes || [d.plug]) ramp(VS.lob, k, 0, 10, k); P().shunt = Math.max(0.04, P().shunt - (d.plugShunt || 0.15)); P().C += 0.012; m += 'thick mucus plug suctioned out; the collapsed lobe re-expands over minutes.'; }
    else if (d.bronchTear) { m += 'a tear in the right main bronchus 1.5 cm below the carina, with blood around it. The scope also guides the tube: the cuff must sit beyond the tear or in the left main bronchus.'; P().secretions = 0.1; }
    else if (d.hemoptysis) { m += 'bleeding localized to the ' + side(d.hemoptysis.side) + ' side; cold saline and epinephrine, then bronchial artery embolization.'; P().secretions = 0.3; }
    else if (d.tumour !== undefined) { m += 'a tumor grows into and blocks the right upper lobe bronchus; biopsies and lymph node sampling (EBUS) taken for type and staging. Laser, debulking or a stent can reopen the airway for symptoms while definitive treatment is planned.'; ramp(VS.lob, d.tumour, VS.lob[d.tumour] * 0.5, 10, d.tumour); ramp(VS.muc, 0, 0.2, 5, 0); P().shunt = Math.max(0.06, P().shunt - 0.06); }
    else if (d.bpf) { m += 'one segment at a time is blocked with a balloon until the bubbling in the drain falls: that finds the leaking bronchus. One-way endobronchial valves are placed there, so air can leave the dead segment but no more can enter.'; ramp(Sx.ett, 'cuff', 1, 12); }
    else if (d.fungal) m += 'lavage fluid sent for galactomannan, fungal culture and PCR. No biopsy: platelets are too low.';
    else if (d.dah) m += 'serial lavage returns are increasingly bloody: diffuse alveolar hemorrhage confirmed, infection excluded on the samples.';
    else if (d.fb) { m += 'foreign body retrieved.'; ramp(VS.lob, d.fb, 0, 8, d.fb); P().shunt = 0.05; }
    else m += 'airways look normal, samples (BAL) sent.';
    return m; }},
  cvc:{n:'Central line (right IJ, ultrasound)', grp:'Procedure', fx() { VS.dev.cvc = 'RIJ'; Sx.hasCVC = true; return 'Right internal jugular line under ultrasound. Tip at the cavo-atrial junction. Get a chest X-ray: pneumothorax is the classic complication (more with subclavian lines).'; }},
  ngt:{n:'Nasogastric tube', grp:'Procedure', fx() { VS.dev.ngt = true; P().abdo = 0; if (DX().vomit) DX().vomit = false; return 'NG tube decompresses the stomach (helps diaphragm movement, lowers aspiration risk). Confirm position on X-ray before feeding.'; }},
  ecmo:{n:'VV-ECMO referral', grp:'Procedure', fx() { if (!DX().ards) return {mid:'ECMO is a rescue for refractory ARDS (EOLIA criteria) and not indicated here.'}; Sx.ecmo = true; P().shunt *= 0.4; P().VCO2 *= 0.45; return 'VV-ECMO: blood is oxygenated and CO2 removed outside the body, so the ventilator can be turned down to "lung rest" settings. Rescue for severe ARDS despite optimal care (P/F < 80 or pH < 7.25 with PaCO2 ≥ 60).'; }},
  // ---- position
  situp:{n:'Sit upright (head of bed up)', grp:'Position', fx() { VS.posture = 'upright'; P().C *= 1.06; if (DX().phrenic) { ramp(P(), 'RR0', 24, 10); ramp(P(), 'A0', P().A0 * 1.75, 10); ramp(P(), 'HR0', 92, 14); ramp(P(), 'MAP0', 98, 14); ramp(P(), 'VCO2', 255, 10); ramp(VS, 'abd', 0.1, 8); return 'Sitting up: the weight of the belly no longer pushes the paralyzed left half of the diaphragm up into the chest. The breaths get larger and slower. Do his next breathing trial in this position.'; } if (DX().edema) P().preload = Math.max(0.1, P().preload - 0.1); return 'Sitting up: the diaphragm drops, FRC rises and breathing is easier. Fluid in the pleura falls to the bases.'; }},
  semi:{n:'Head of bed 30–45°', grp:'Position', fx() { VS.posture = 'semi'; return 'Head of bed 30–45°: standard for ventilated patients (reduces aspiration and ventilator-associated pneumonia).'; }},
  supine:{n:'Lie flat', grp:'Position', fx() { VS.posture = 'supine'; if (DX().edema || DX().copd) { P().fatigue += 0.1; return {mid:'Flat makes orthopnea worse: the abdomen pushes the diaphragm up and venous return rises.'}; } return 'Supine: fluid layers posteriorly (a hazy veil on a supine X-ray).'; }},
  prone:{n:'Prone positioning (16 h/day)', grp:'Position', fx() {
    VS.posture = 'prone'; Sx.prone = true; Sx.proneK = 0; ramp(Sx, 'proneK', 1, 25);
    if (DX().acp) { const low = Sx.vent.PEEP <= 14; ramp(P(), 'alveolarDead', 0.2, 25); ramp(P(), 'C', low ? 0.0323 : 0.0302, 25); ramp(P(), 'HR0', 93, 25); ramp(P(), 'MAP0', low ? 98 : 92, 25); ramp(VS, 'pah', 0.4, 25); return 'Prone: the back of the lungs opens, air spreads more evenly, dead space and CO₂ fall, and the right side of the heart pumps against less.'; }
    if (DX().ards) { return 'Prone: the dorsal lung (most of it) re-opens and ventilation becomes more even, so oxygenation improves. PROSEVA: P/F < 150 on FiO2 ≥ 60% and PEEP ≥ 5, at least 16 hours a day, lowered mortality.'; }
    if (!Sx.intubated && DX().covid) { ramp(P(), 'shunt', P().shunt * 0.8, 20); return 'Awake prone positioning on HFNC: may reduce the need for intubation in COVID-19 pneumonia.'; }
    return {mid:'Proning is a treatment for moderate to severe ARDS. Here it adds risk (tube displacement, pressure injury) without clear benefit.'}; }},
  gooddown:{n:'Good lung down (lateral)', grp:'Position', fx() {
    const d = DX(), bad = d.badSide ?? (d.pna !== undefined ? (d.pna < 3 ? 0 : 1) : null);
    if (bad === null) return {mid:'No clearly one-sided problem to position for.'};
    if (d.hemoptysis) { VS.posture = bad ? 'left-down' : 'right-down'; return 'With massive hemoptysis it is the opposite: BLEEDING lung DOWN, so blood does not spill into the good lung.'; }
    VS.posture = bad ? 'right-down' : 'left-down'; ramp(P(), 'shunt', P().shunt * 0.82, 10); return 'Good lung down: gravity sends more blood to the healthy lung, matching ventilation and perfusion better. (Exception: hemoptysis and lung abscess, where bad side goes down.)'; }},
  // ---- medications
  alb:{n:'Albuterol nebulizer (continuous)', grp:'Medication', fx() {
    Sx.hrDrug = (Sx.hrDrug || 0) + 12; after(40, () => { Sx.hrDrug -= 8; });
    if (DX().bronchospasm) { const k = DX().steroid ? 0.5 : 0.6; ramp(P(), 'R', Math.max(6, P().R * k), 12); ramp(P(), 'Rexp', Math.max(7, P().Rexp * k), 12); ramp(VS, 'spasm', VS.spasm * 0.55, 10); P().wheeze *= 0.6; return 'Beta-2 agonist relaxes airway smooth muscle: airways widen (see the bronchi), resistance and auto-PEEP fall. Side effects: tachycardia, tremor, low potassium, lactate.'; }
    return {mid:'No bronchospasm: only side effects (heart rate up).'}; }},
  ipra:{n:'Ipratropium nebulizer', grp:'Medication', fx() { if (DX().bronchospasm) { ramp(P(), 'Rexp', Math.max(7, P().Rexp * 0.85), 12); ramp(VS, 'spasm', VS.spasm * 0.85, 10); return 'Anticholinergic: adds to the beta-agonist in severe asthma and COPD, also dries secretions.'; } return {mid:'Little to gain without bronchospasm.'}; }},
  steroid:{n:'Systemic steroid (methylprednisolone 40–125 mg IV / prednisone 40 mg)', grp:'Medication', fx() {
    const d = DX(); d.steroid = true;
    if (d.bronchospasm) { after(15, () => { ramp(P(), 'R', Math.max(6, P().R * 0.75), 30); ramp(P(), 'Rexp', Math.max(7, P().Rexp * 0.75), 30); ramp(VS, 'spasm', VS.spasm * 0.6, 25); }); return 'Steroids take hours to work (time-lapse): they reduce airway inflammation and relapse. Give early.'; }
    if (d.pcp) { ramp(P(), 'shunt', P().shunt * 0.9, 30); return 'Prednisone 40 mg twice daily, tapered over 21 days, when PaO2 is under 70 or the A–a gradient is 35 or more: lowers mortality in moderate to severe PCP.'; }
    if (d.covid) { ramp(VS, 'ggo', VS.ggo * 0.75, 40); ramp(P(), 'shunt', P().shunt * 0.85, 40); return 'Dexamethasone 6 mg daily for 10 days lowers mortality in COVID-19 patients needing oxygen (RECOVERY).'; }
    if (d.flu) return {harm:'Not in influenza pneumonia: steroids are linked with more deaths and more secondary infection. The ATS 2025 pneumonia guideline leaves influenza out of its steroid advice.'};
    if (d.acei) return {mid:'Steroids do little in bradykinin angioedema.'};
    if (d.fungal) return {harm:'Steroids switch off the macrophages that are holding back the mold.'};
    if (d.angio) { return 'Steroids help the late phase of anaphylaxis a little; they do not treat airway swelling now. Epinephrine first.'; }
    if (d.dah) { after(8, () => { [0, 1, 2, 3, 4].forEach(i => ramp(VS.cons, i, VS.cons[i] * 0.3, 40, i)); ramp(VS, 'ggo', VS.ggo * 0.5, 40); ramp(P(), 'shunt', Math.max(0.08, P().shunt * 0.6), 40); }); return 'Pulse methylprednisolone 1 g IV daily for 3 days (time-lapse), with plasma exchange and cyclophosphamide or rituximab: stops the immune attack on the alveolar capillaries.'; }
    if (d.ipf) { return {mid:'Commonly given for IPF exacerbation, but the evidence is weak. Goals-of-care conversation matters as much.'}; }
    if (d.infection && d.pna != null && !d.aspiration && !d.bpf) {
      if (Sx.intubated || Sx.meds.drips.norepi || ['hfnc', 'niv'].includes(Sx.dev)) { ramp(P(), 'shunt', P().shunt * 0.9, 40); return 'Severe community-acquired pneumonia (needs a ventilator, high-flow oxygen or a vasopressor): the ATS 2025 guideline suggests a steroid. The trial dose was hydrocortisone 200 mg a day, started early (CAPE COD). Watch the glucose.'; }
      return {mid:'Non-severe community-acquired pneumonia: the ATS 2025 guideline recommends against steroids. They are suggested only when it is severe (ventilator, high-flow oxygen or vasopressors), and not in influenza.'}; }
    if (d.stridorRisk) return 'Steroids before extubation can reduce post-extubation stridor in high-risk patients.';
    return {mid:'No clear indication for steroids here.'}; }},
  mag:{n:'Magnesium sulfate 2 g IV over 20 min', grp:'Medication', fx() { if (DX().asthma) { ramp(P(), 'R', Math.max(6, P().R * 0.85), 10); ramp(P(), 'Rexp', Math.max(7, P().Rexp * 0.85), 10); ramp(VS, 'spasm', VS.spasm * 0.8, 10); Sx.mapDrug = (Sx.mapDrug || 0) - 5; after(30, () => Sx.mapDrug += 5); return 'IV magnesium relaxes bronchial smooth muscle: a guideline add-on in severe asthma not responding to nebulizers. Watch for hypotension and flushing.'; } return {mid:'Not indicated here.'}; }},
  epi:{n:'Epinephrine 0.5 mg IM (thigh)', grp:'Medication', fx() {
    Sx.hrDrug = (Sx.hrDrug || 0) + 18; Sx.mapDrug = (Sx.mapDrug || 0) + 15; after(25, () => { Sx.hrDrug -= 18; Sx.mapDrug -= 15; });
    const d = DX();
    if (d.angio) { ramp(P(), 'upper', 0.1, 6); ramp(P(), 'R', 6, 8); ramp(VS, 'spasm', 0, 8); P().vasoTone = 1; P().stridor = 0; return 'IM epinephrine: the first and most important drug in anaphylaxis. Airway swelling and wheeze settle, blood pressure recovers. Repeat every 5–15 minutes if needed.'; }
    if (d.asthma) { ramp(P(), 'R', Math.max(6, P().R * 0.8), 8); ramp(P(), 'Rexp', Math.max(7, P().Rexp * 0.8), 8); ramp(VS, 'spasm', VS.spasm * 0.7, 8); return 'Epinephrine is used in life-threatening asthma not responding to nebulizers (or if nebulizers cannot be given).'; }
    if (d.postExtStridor) { ramp(P(), 'upper', 0.15, 6); return 'Nebulized epinephrine shrinks swollen laryngeal mucosa after extubation.'; }
    if (d.acei) return {mid:'Little change: this swelling is driven by bradykinin, not histamine. Giving it is reasonable whenever anaphylaxis is possible, but the airway plan must not wait for it.'};
    return {harm:'Epinephrine without an indication: tachycardia, hypertension, ischemia.'}; }},
  nebepi:{n:'Nebulized epinephrine (1 mg/mL, 5 mL)', grp:'Medication', fx() { const d = DX(); Sx.hrDrug = (Sx.hrDrug || 0) + 8; after(25, () => { Sx.hrDrug -= 8; });
    if (d.postExtStridor) { ramp(P(), 'RR0', 17, 14); ramp(P(), 'A0', 7.5, 14); ramp(P(), 'HR0', 84, 16); ramp(P(), 'MAP0', 94, 16); ramp(P(), 'anxiety', 0.2, 10); ramp(P(), 'shunt', 0.2, 20); }
    if (d.postExtStridor || d.stridorRisk || P().upper > 0.3) { ramp(P(), 'upper', 0.15, 6); return 'Nebulized epinephrine shrinks the swollen lining of the larynx within minutes. It wears off in 1 to 2 hours: watch for the stridor to return.'; }
    return {mid:'No swelling of the upper airway to treat.'}; }},
  aspR:{n:'Needle aspiration (right), small cannula and syringe', grp:'Procedure', fx() { const d = DX();
    if (d.ptx && d.ptx.side === 0 && !d.ptx.tension) { ramp(VS.col, 0, VS.col[0] * 0.35, 5, 0); return 'Needle aspiration of a simple pneumothorax: the first step for a symptomatic primary pneumothorax, with a small drain or valve device if it fails (BTS 2023). Repeat the chest film.'; }
    if (d.ptx && d.ptx.tension) return {mid:'This is a tension pneumothorax: decompress with a long cannula at once, then a chest drain.'};
    return {harm:'No pneumothorax on the right: a needle here can cause one.'}; }},
  bicarb:{n:'Sodium bicarbonate infusion (urine pH 7.5–8)', grp:'Medication', fx() { if (DX().salicylate) { ramp(P(), 'HCO3', Math.min(22, (P().HCO3 || 15) + 5), 20); return 'Alkaline blood keeps salicylate out of the brain, and alkaline urine traps it for excretion. Keep potassium at 4 or above and aim for a urine pH of 7.5 to 8.'; }
    return {mid:'Bicarbonate is not a routine treatment for acidosis: treat the cause. It has a place at a pH of 7.2 or below with acute kidney injury, and in a few poisonings.'}; }},
  ketamine:{n:'Ketamine', grp:'Medication', fx() { if (DX().asthma) { ramp(P(), 'R', Math.max(6, P().R * 0.9), 8); P().anxiety = 0; return 'Ketamine: the induction agent of choice in severe asthma (bronchodilator, keeps blood pressure).'; } P().sedation = Math.min(1, P().sedation + 0.2); return 'Ketamine: sedation and analgesia with preserved airway reflexes and blood pressure.'; }},
  abx:{n:'Antibiotics (after cultures)', grp:'Medication', fx() {
    const d = DX();
    if (d.pcp) { after(4, () => { ramp(VS, 'ggo', VS.ggo * 0.45, 45); ramp(P(), 'shunt', Math.max(0.06, P().shunt * 0.5), 45); ramp(P(), 'temp', 37.4, 40); P().drive = Math.max(1, P().drive * 0.85); }); return 'Trimethoprim–sulfamethoxazole for 21 days (time-lapse): the ground glass clears over a week or more. Early on oxygenation can dip as the organisms die, which the steroid blunts.'; }
    if (d.epig) { return 'Ceftriaxone (plus vancomycin if MRSA risk) covers H. influenzae, streptococci and staphylococci. Antibiotics take a day to shrink the swelling: secure the airway first.'; }
    if (d.infection) { const lobes = [0, 1, 2, 3, 4]; after(4, () => { lobes.forEach(i => ramp(VS.cons, i, VS.cons[i] * 0.35, 45, i)); ramp(VS, 'ards', VS.ards * 0.8, 45); ramp(P(), 'shunt', Math.max(0.05, P().shunt * 0.55), 45); ramp(P(), 'temp', 37.6, 40); P().drive = Math.max(1, P().drive * 0.85); });
      return 'Antibiotics within the hour for sepsis (time-lapse over the next days). Community-acquired: e.g. ceftriaxone plus azithromycin; ventilator-associated: cover resistant organisms per local data. Consolidation on X-ray lags behind clinical improvement by weeks.'; }
    return {mid:'No bacterial infection here: antibiotics add side effects and resistance.'}; }},
  lasix:{n:'Furosemide 40–80 mg IV', grp:'Medication', fx() {
    const d = DX();
    if (d.edema || d.overload) { ramp(VS, 'edema', VS.edema * 0.3, 30); ramp(P(), 'shunt', Math.max(0.05, P().shunt * 0.5), 30); ramp(P(), 'C', P().C * 1.35, 30); ramp(P(), 'preload', Math.max(0.1, P().preload - 0.1), 20); for (const s of [0, 1]) ramp(VS.flu, s, VS.flu[s] * 0.6, 40, s); return 'IV furosemide: venodilates within minutes, then diuresis. Edema clears from the lungs (time-lapse).'; }
    if (d.pah) { ramp(P(), 'preload', 0.55, 30); return 'Careful diuresis offloads the overfilled RV: the septum moves back and LV filling improves. Watch kidney function and blood pressure.'; }
    if (d.ards) { ramp(P(), 'shunt', P().shunt * 0.95, 20); return 'Conservative fluid strategy (FACTT) once shock has resolved shortens ventilation in ARDS.'; }
    Sx.mapDrug = (Sx.mapDrug || 0) - 8; return {harm:'Diuretic without fluid overload: drops blood pressure and kidney perfusion.'}; }},
  ntg:{n:'Nitroglycerin infusion (high dose)', grp:'Medication', fx() { if (DX().edema && Sx.MAP > 75) { ramp(VS, 'edema', VS.edema * 0.6, 15); ramp(P(), 'shunt', Math.max(0.05, P().shunt * 0.7), 15); Sx.mapDrug = (Sx.mapDrug || 0) - 15; return 'High-dose nitrates in hypertensive acute pulmonary edema (SCAPE): fast preload and afterload reduction, often with BiPAP.'; } Sx.mapDrug = (Sx.mapDrug || 0) - 18; return {harm:'Nitrates with a low or normal blood pressure (or RV failure) cause hypotension.'}; }},
  insulin:{n:'Insulin infusion 0.1 units/kg/h (+ potassium)', grp:'Medication', fx() { if (!DX().acidosis) return {mid:'No ketoacidosis: insulin is not a respiratory treatment.'}; ramp(P(), 'HCO3', 16, 60); ramp(P(), 'drive', 1.5, 60); return 'Fixed-rate insulin (after K ≥ 3.5) stops ketone production. Over hours (time-lapse here) bicarbonate rises and the Kussmaul breathing slows: the lungs were compensating, not failing.'; }},
  fluids:{n:'IV fluid bolus 500 mL', grp:'Medication', fx() {
    const d = DX();
    if (d.edema || d.overload) { ramp(VS, 'edema', Math.min(1, VS.edema + 0.2), 10); P().shunt += 0.05; return {harm:'Fluid on top of pulmonary edema floods the lungs further.'}; }
    if (d.pe) { Sx.mapDrug = (Sx.mapDrug || 0) + 4; return {mid:'In massive PE a small bolus (≤ 500 mL) may help; more overdistends the RV and worsens shock. Pressors and reperfusion instead.'}; }
    if (d.ards) { Sx.mapDrug = (Sx.mapDrug || 0) + 6; ramp(VS, 'ards', Math.min(1, VS.ards + 0.05), 10); return {mid:'Fluids if shocked, but every extra liter worsens ARDS lung water: reassess each bolus.'}; }
    P().preload = Math.max(0, P().preload - 0.2); Sx.mapDrug = (Sx.mapDrug || 0) + 10; return 'Fluid bolus: better venous return, so positive pressure ventilation drops the blood pressure less.'; }},
  norepi:{n:'Norepinephrine infusion', grp:'Medication', fx() { if (Sx.meds.drips.norepi) bump('norepi', 3); else setDrip('norepi', 0.08); P().vasoTone = Math.max(P().vasoTone, 1); return 'Norepinephrine now ' + Sx.meds.drips.norepi + ' mcg/kg/min (adjust in 💉 Drips). ' + 'Norepinephrine raises vascular tone (and RV perfusion pressure in PE). Target MAP 65; in septic shock 60 to 65 is the suggested first target from age 65.'; }},
  sedate:{n:'Deeper sedation (propofol + fentanyl)', grp:'Medication', fx() { if (!Sx.intubated) return {harm:'Deep sedation without a secured airway stops breathing.'}; Sx.meds.hold = false; if (!Sx.meds.drips.fentanyl) setDrip('fentanyl', 50); else bump('fentanyl', 1); if (Sx.meds.drips.propofol) bump('propofol', 2); else if (Sx.meds.drips.ketamine) bump('ketamine', 3); else setDrip('propofol', 25); return 'Deeper sedation (analgesia first, then sedative; see 💉 Drips): less effort, less dyssynchrony, less oxygen use. Lowers blood pressure. Aim for the lightest sedation that works once stable.'; }},
  paralyse:{n:'Neuromuscular blocker (cisatracurium)', grp:'Medication', fx() { if (!Sx.intubated) return {harm:'Paralysis without a secured airway is fatal.'}; Sx.meds.hold = false; if (P().sedation < 0.8) { if (Sx.meds.drips.propofol) setDrip('propofol', Math.max(40, Sx.meds.drips.propofol)); else setDrip('propofol', 40); setDrip('fentanyl', Math.max(100, Sx.meds.drips.fentanyl || 0)); } giveBolus('none', 'Cisatracurium 0.15 mg/kg IV', {map:0}); setDrip('cis', 2); P().VO2 *= 0.92; if (DX().ards) return 'Paralysis (with deep sedation): stops double triggering and big effort-driven tidal volumes. Consider early in severe ARDS (P/F < 150) with dyssynchrony; not routine (ROSE).'; return 'Paralyzed: the ventilator does all the breathing. Must be deeply sedated.'; }},
  wake:{n:'Sedation hold (spontaneous awakening trial)', grp:'Medication', fx() { Sx.meds.hold = true; if (Sx.meds.drips.cis) setDrip('cis', 0); P().sedation = 0.1; P().paralysed = false; if (DX().wean && !DX().failing) { ramp(P(), 'RR0', 20.5, 10); ramp(P(), 'drive', 1, 10); } return 'Sedation off: is the patient awake, following commands, coughing? Daily awakening plus breathing trials ("wake up and breathe") shorten ventilation.'; }},
  heparin:{n:'Heparin (unfractionated) infusion', grp:'Medication', fx() { if (DX().pe) { for (const c of VS.clots) c.k = Math.max(0.6, c.k - 0.1); return 'Anticoagulation stops the clot growing; your own fibrinolysis slowly dissolves it. It does not quickly relieve a massive PE.'; } if (DX().hemoptysis || DX().hemothorax) return {harm:'Anticoagulation with active bleeding.'}; return {mid:'No indication for treatment-dose heparin here (prophylaxis only).'}; }},
  tpa:{n:'Systemic thrombolysis (alteplase 100 mg over 2 h)', grp:'Medication', fx() {
    const d = DX();
    if (d.pe && d.noLysis) return {harm:'Thrombolysis is contraindicated here (' + d.noLysis + '): risk of fatal bleeding. Use catheter-directed or surgical embolectomy, or ECMO.'};
    if (d.pe && Sx.arrest) { for (const c of VS.clots) ramp(c, 'k', 0.1, 20); ramp(P(), 'alveolarDead', 0.05, 20); ramp(P(), 'CO0', 4.8, 20); ramp(P(), 'MAP0', 85, 20); ramp(VS, 'pah', 0.15, 20); d.lysed = true;
      return 'Alteplase 50 mg bolus during CPR for suspected PE arrest. Keep doing CPR for 60–90 minutes after lysis: it needs time and circulation to work. Then check for ROSC.'; }
    if (d.pe && d.massive) { d.lysed = true; for (const c of VS.clots) ramp(c, 'k', 0.08, 25); ramp(P(), 'alveolarDead', 0.05, 25); ramp(P(), 'CO0', 5.0, 25); ramp(P(), 'MAP0', 88, 25); ramp(P(), 'HR0', 95, 25); ramp(VS, 'pah', 0.1, 25); return 'Alteplase for massive (high-risk, category E) PE with shock, after checking for recent surgery, stroke, brain bleed or active bleeding: the clot dissolves, the RV unloads, blood pressure and EtCO2 rise. Bleeding risk about 10% major, 1–2% intracranial.'; }
    if (d.pe) return {harm:'Systemic lysis for a PE without shock: bleeding risk outweighs benefit (consider only if deteriorating).'};
    return {harm:'Thrombolysis without an indication: dangerous bleeding risk.'}; }},
  doac:{n:'Oral anticoagulant (apixaban / rivaroxaban)', grp:'Medication', fx() { const d = DX();
    if (d.pregnant) return {harm:'DOACs and warfarin cross the placenta: use low-molecular-weight heparin in pregnancy.'};
    if (d.pe && !d.massive) { for (const c of VS.clots) ramp(c, 'k', Math.max(0.3, c.k - 0.3), 40); return 'Low-risk PE (sPESI 0, no RV strain): a DOAC can be started at home (Hestia/sPESI). At least 3 months; longer if unprovoked or with ongoing risk.'; }
    if (d.massive) return {harm:'Tablets do nothing quickly for a PE in shock: reperfuse.'};
    return {mid:'No indication for full anticoagulation here.'}; }},
  lmwh:{n:'Low-molecular-weight heparin (enoxaparin 1 mg/kg twice daily)', grp:'Medication', fx() { const d = DX();
    if (d.pe) { for (const c of VS.clots) ramp(c, 'k', Math.max(0.35, c.k - 0.25), 40); return 'LMWH: preferred over unfractionated heparin for most PE (AHA/ACC 2026), and the choice in pregnancy; no monitoring needed for most. If lysis or a procedure is likely soon, or the kidneys are failing, unfractionated heparin is easier to stop and reverse.'; }
    return {mid:'Prophylactic dose only here.'}; }},
  cdt:{n:'Catheter-directed or surgical embolectomy', grp:'Procedure', fx() { const d = DX();
    if (d.pe && (d.massive || d.noLysis)) { for (const c of VS.clots) ramp(c, 'k', 0.06, 15); ramp(P(), 'alveolarDead', 0.05, 15); ramp(P(), 'CO0', 5.0, 15); ramp(P(), 'MAP0', 86, 15); ramp(P(), 'HR0', 98, 15); ramp(VS, 'pah', 0.1, 15); d.lysed = true;
      return 'Clot pulled out through a catheter (or at surgery): the pulmonary arteries open, the RV unloads and the pressure recovers. The choice when lysis is contraindicated or has failed (PERT decision).'; }
    if (d.pe) return {mid:'Not needed: this PE is not causing shock. Anticoagulate and watch.'};
    return {harm:'No clot to remove.'}; }},
  airpos:{n:'Left side down, head down; aspirate air via CVC', grp:'Position', fx() { const d = DX();
    if (d.air) { const c = VS.clots.find(x => x.at === 'RV'); if (c) ramp(c, 'k', 0.05, 8); ramp(P(), 'CO0', 5.0, 10); ramp(P(), 'MAP0', 85, 10); ramp(P(), 'alveolarDead', 0.06, 15); VS.posture = 'left-down'; d.lysed = true;
      return 'Left lateral decubitus and Trendelenburg (Durant maneuver) trap the air in the apex of the right ventricle, away from the outflow tract, so blood can flow again. Aspirate through the central line, give 100% oxygen (shrinks bubbles); consider hyperbaric oxygen.'; }
    return {mid:'There is no air embolism: this position just makes breathing harder.'}; }},
  endart:{n:'Refer for pulmonary endarterectomy', grp:'Procedure', fx() { const d = DX();
    if (d.cteph) { for (const c of VS.clots) ramp(c, 'k', 0.08, 30); ramp(VS, 'pah', 0.2, 30); ramp(P(), 'alveolarDead', 0.06, 30); return 'Pulmonary endarterectomy removes the organized, scarred clot from the artery walls (with deep hypothermic circulatory arrest): potentially curative for CTEPH. Balloon angioplasty or riociguat if inoperable.'; }
    return {mid:'Endarterectomy is only for chronic organized clot (CTEPH).'}; }},
  inhaled:{n:'Inhaled pulmonary vasodilator (NO / epoprostenol)', grp:'Medication', fx() { if (DX().pah) { ramp(VS, 'pah', VS.pah * 0.75, 15); ramp(P(), 'alveolarDead', P().alveolarDead * 0.8, 15); P().CO0 = Math.min(4.6, (P().CO0 || 3.3) + 0.6); return 'Pulmonary vasodilators lower PA pressure and the load on the RV. Long term: endothelin receptor antagonist plus PDE5 inhibitor, and IV epoprostenol in high-risk patients. Never stop an epoprostenol infusion suddenly (rebound crisis).'; } if (DX().ards || DX().pe) { ramp(P(), 'shunt', P().shunt * 0.85, 10); ramp(VS, 'pah', VS.pah * 0.7, 10); return 'Inhaled vasodilators open vessels only in ventilated lung, improving V/Q matching and lowering PA pressure: a rescue that improves oxygenation but not survival.'; } return {mid:'Not indicated here.'}; }},
  hydroxo:{n:'Hydroxocobalamin 5 g IV', grp:'Medication', fx() { if (DX().cyanide) { ramp(Sx.pat, 'lact', 2, 20); P().VO2 = 250; return 'Hydroxocobalamin binds cyanide (smoke from burning plastics): lactate falls. Urine and skin turn red for days.'; } return {mid:'No cyanide exposure.'}; }},
  hbo:{n:'100% oxygen, consider hyperbaric O2', grp:'Oxygen', fx() { setDev(Sx.intubated ? 'vent' : 'nrb', {L:15}); if (Sx.intubated) Sx.vent.FiO2 = 100; if (DX().co) { ramp(P(), 'COHb', 0.05, 30); return 'High-flow oxygen shortens CO half-life from about 300 minutes to about 75 (and to about 20 with hyperbaric O2). SpO2 cannot be trusted: follow COHb on co-oximetry.'; } return 'High FiO2.'; }},
  descent:{n:'Descend (or portable hyperbaric bag) + nifedipine', grp:'Procedure', fx() { if (DX().hape) { [0, 1, 2, 3, 4].forEach(i => ramp(VS.cons, i, 0, 30, i)); ramp(VS, 'edema', 0, 30); ramp(VS, 'ggo', 0, 30); ramp(VS, 'pah', 0.1, 25); ramp(P(), 'shunt', 0.05, 30); P().drive = 1.2; return 'Going down even 300 to 1,000 m raises the inspired oxygen, relaxes the pulmonary arteries and the leak stops (time-lapse). Nifedipine lowers PA pressure if descent is delayed.'; } return {mid:'Only for altitude illness.'}; }},
  ivig:{n:'IVIG or plasma exchange', grp:'Medication', fx() { if (DX().dah) { after(8, () => { ramp(VS, 'ggo', VS.ggo * 0.6, 40); ramp(P(), 'shunt', Math.max(0.08, P().shunt * 0.7), 40); }); return 'Plasma exchange daily removes circulating anti-GBM antibody: with steroids and cyclophosphamide it is the standard treatment for anti-GBM disease with lung hemorrhage.'; } if (DX().nm) { after(10, () => ramp(P(), 'weak', 0.25, 50)); return 'Immunotherapy for myasthenic crisis or Guillain–Barré: takes days to weeks (time-lapse). Avoid drugs that worsen weakness (aminoglycosides, magnesium, some beta-blockers).'; } return {mid:'Not indicated.'}; }},
  txa:{n:'Tranexamic acid', grp:'Medication', fx() { if (DX().hemoptysis || DX().hemothorax) { P().secretions = Math.max(0, P().secretions - 0.2); return 'TXA reduces bleeding; nebulized TXA is used for hemoptysis. A bridge to bronchoscopy or bronchial artery embolization.'; } return {mid:'No bleeding to treat.'}; }},
  blood:{n:'Blood transfusion', grp:'Medication', fx() { if (P().Hb < 8 || DX().hemothorax || (DX().hemoptysis && Sx.MAP < 70)) { ramp(P(), 'Hb', Math.min(13, P().Hb + 2.5), 10); Sx.mapDrug = (Sx.mapDrug || 0) + 12; P().preload = Math.max(0, P().preload - 0.2); return 'Blood restores oxygen-carrying capacity and volume.'; } return {mid:'Hb is adequate (threshold usually 7 g/dL).'}; }},
  pain:{n:'Analgesia (regional block / opioid)', grp:'Medication', fx() { P().pain = 0; if (DX().flail || DX().ribs) { ramp(P(), 'A0', P().A0 * 1.25, 6); P().secretions = Math.max(0, P().secretions - 0.3); ramp(VS, 'lob', VS.lob[2] * 0.5, 15, 2); return 'Good analgesia (epidural / serratus anterior block) lets the patient breathe deeply and cough: the main treatment for rib fractures.'; } return 'Pain controlled.'; }},
  // ---- added 2026-12-22 with cases6.js
  ventleak:{n:'Lower the pressure across the leak (low PEEP, VT and rate; drain to water seal)', grp:'Airway', fx() { if (!Sx.intubated) return 'Not on a ventilator.'; if (!DX().bpf) return {mid:'There is no air leak to reduce here. Low PEEP may only collapse alveoli.'};
    const w = pbw(P().sex, P().ht); Object.assign(Sx.vent, {VT:Math.round(w * 6 / 10) * 10, RR:18, PEEP:5}); ramp(Sx.ett, 'cuff', 0.88, 10); ramp(VS.col, 0, 0.05, 25, 0); ramp(P(), 'shunt', Math.max(0.1, P().shunt - 0.05), 30);
    return 'PEEP 5, tidal volume 6 mL/kg and a lower rate, with the drain on water seal: less gas is driven through the hole, so the bubbling falls and the exhaled volume climbs back toward the set volume. A somewhat higher PaCO2 is accepted while it seals.'; }},
  icat:{n:'Icatibant 30 mg SC (off label), stop the ACE inhibitor', grp:'Medication', fx() { if (!DX().acei) return {mid:'Icatibant blocks bradykinin B2 receptors: only useful in bradykinin angioedema (hereditary; uncertain benefit with ACE inhibitors).'}; after(12, () => { ramp(P(), 'upper', Math.max(0.1, P().upper * 0.6), 50); ramp(P(), 'stridor', 0.2, 50); });
    return 'Icatibant blocks the bradykinin B2 receptor. Trials in ACE inhibitor angioedema are mixed, so it is an add-on, never a reason to delay the airway. Stopping the drug for life is the real treatment: swelling settles over 24 to 72 hours (time-lapse).'; }},
  methblue:{n:'Methylene blue 1–2 mg/kg IV over 5 min', grp:'Medication', fx() { if (!DX().methb) return {harm:'No methemoglobinemia: methylene blue interferes with the pulse oximeter and can cause serotonin syndrome.'}; ramp(P(), 'metHb', 0.02, 30); ramp(Sx.pat, 'lact', 1.2, 40); after(20, () => { P().drive = 1; });
    return 'Methylene blue is turned into leucomethylene blue by NADPH (made by G6PD), which hands an electron to the ferric iron: Fe³⁺ becomes Fe²⁺ and the hemoglobin carries oxygen again. Color improves within 30 to 60 minutes (time-lapse). Check G6PD risk and serotonergic drugs first.'; }},
  vori:{n:'Voriconazole (or isavuconazole)', grp:'Medication', fx() { if (!DX().fungal) return {mid:'No mold infection here: an azole only adds drug interactions and a longer QT.'}; after(5, () => { ramp(P(), 'shunt', Math.max(0.05, P().shunt * 0.55), 45); ramp(P(), 'temp', 37.4, 40); for (const l of VS.les || []) ramp(l, 'k', 0.45, 45); });
    return 'Voriconazole 6 mg/kg IV twice on day 1, then 4 mg/kg twice daily, guided by levels (time-lapse). It blocks ergosterol, the fungal membrane fat. The CT often looks bigger in the first week even when treatment is working. Neutrophil recovery is what finally clears it.'; }},
  airrepair:{n:'Surgical repair of the torn airway', grp:'Procedure', fx() { if (!DX().bronchTear) return {harm:'No airway tear to repair.'}; if (!Sx.intubated) return {mid:'Secure the airway first: scope-guided tube with the cuff beyond the tear or in the left main bronchus.'}; DX().bronchTear = false; ramp(VS.col, 0, 0, 14, 0); ramp(P(), 'shunt', 0.07, 20); ramp(P(), 'fracR', 0.55, 14); P().secretions = 0;
    return 'Right thoracotomy: the edges are trimmed and sewn, often covered with a muscle flap. The bubbling stops and the right lung fills at last. Extubate early if possible, so that no positive pressure stresses the stitches.'; }},
  diaphrepair:{n:'Laparotomy and diaphragm repair', grp:'Procedure', fx() { if (!DX().diaphRup) return {harm:'No diaphragm injury to repair.'}; if (!Sx.intubated) return {mid:'She needs a secured airway and resuscitation before the operation.'}; DX().diaphRup = false; ramp(VS.lob, 4, 0, 14, 4); ramp(VS.lob, 3, 0, 14, 3); ramp(VS, 'shift', 0, 8); ramp(P(), 'shunt', 0.06, 20); ramp(P(), 'C', 0.06, 15); ramp(P(), 'fracR', 0.55, 14); ramp(P(), 'preload', 0.4, 15);
    return 'The stomach is brought back into the abdomen, other injuries are looked for, and the tear is closed with strong permanent stitches. The left lower lobe opens up again. A chest drain is placed under direct vision.'; }},
  neckdrain:{n:'Surgical drainage of the neck and removal of the tooth', grp:'Procedure', fx() { if (!DX().neckInf) return {harm:'No neck abscess to drain.'}; if (!Sx.intubated) return {harm:'Airway first: cutting or anesthetizing this neck without a secured airway can close it.'}; ramp(P(), 'temp', 37.6, 40); ramp(P(), 'upper', 0, 20); ramp(P(), 'HR0', 92, 40);
    return 'The submandibular and sublingual spaces are opened and washed out, drains are left in, and the infected molar is removed. The tube stays until there is an air leak around a deflated cuff.'; }},
  comfort:{n:'Opioid and benzodiazepine for comfort (bolus, then infusion)', grp:'Medication', fx() { if (!DX().comfort) return {harm:'These doses are for comfort-focused care. Here they would slow breathing in a patient being treated for recovery.'}; P().pain = 0; P().anxiety = 0; ramp(P(), 'drive', 1, 12); ramp(P(), 'sedation', 0.7, 10); DX().comfortReady = true;
    return 'Morphine or fentanyl bolus with an infusion, plus midazolam or lorazepam for anxiety. Wait until she looks comfortable at rest and with gentle movement before reducing support. The dose follows signs of distress, not a number.'; }},
  glyco:{n:'Glycopyrrolate 0.2 mg IV', grp:'Medication', fx() { P().secretions = Math.max(0, P().secretions - 0.3); if (!DX().comfort) return {mid:'Dries secretions, but thick dry mucus can block small airways and tubes.'}; return 'Dries new secretions and softens the rattle, which distresses families more than patients. It does not cross into the brain, so it does not cause confusion.'; }},
  palext:{n:'Step down support, then palliative extubation', grp:'Airway', fx() { if (!DX().comfort) return {harm:'This is only for a patient whose agreed goal is comfort.'}; if (!DX().comfortReady) return {harm:'Not yet: treat pain and air hunger first, and wait for the medicines to work. Withdrawal without them causes severe breathlessness.'};
    for (const k of Object.keys(Sx.vent)) { if (k === 'FiO2') Sx.vent.FiO2 = 21; if (k === 'PEEP') Sx.vent.PEEP = 0; } Sx.intubated = false; Sx.intubReason = null; VS.dev.ett = null; Sx.dev = 'nc'; Sx.devSet.L = 2; P().paralysed = false; ramp(P(), 'drive', 0.6, 40);
    return 'FiO2 and PEEP come down over a few minutes with a pause to treat any distress, then the tube is removed. Monitors are off in the room. The family is close, can hold her hand and speak to her. Breathing becomes slower and irregular: this is expected and is not suffering when she looks peaceful.'; }},
  cpr:{n:'CPR (start compressions)', grp:'Airway', fx() { if (!Sx.arrest) return {harm:'Patient has a pulse.'}; Sx.cpr = true; return 'CPR: high-quality compressions. EtCO2 during CPR shows quality (aim > 10–20 mmHg); a sudden jump suggests ROSC. Treat the cause: in respiratory arrests that is oxygen and ventilation.'; }},
  rosc:{n:'ROSC check / treat cause', grp:'Airway', fx() { if (!Sx.arrest) return 'Pulse present.'; if ((DX().pe || DX().air) && !DX().lysed) return {mid:DX().air ? 'No pulse: an air lock fills the right ventricle. Left side down, head down, aspirate the air.' : 'No pulse: the clot still blocks the pulmonary arteries. Give alteplase during CPR.'}; if (Sx.SpO2 > 70 || Sx.dev === 'bvm' || Sx.intubated) { Sx.arrest = false; Sx.cpr = false; Sx.HR = 110; Sx.MAP = 70; return 'Return of spontaneous circulation.'; } return {mid:'No pulse: the cause (hypoxia) is not fixed yet. Ventilate with oxygen.'}; }},
};
Object.assign(TX, makeTX7({Sx, VS, P, DX, ramp, after, setDev}));
Object.assign(TX, makeTX8({Sx, VS, P, DX, ramp, after, setDev}));
Object.assign(TX, makeTX9({Sx, VS, P, DX, ramp, after, setDev}));
function setDev(dev, set) { if (Sx.intubated && dev !== 'vent') { return; } Sx.o2tgt = null; Sx.dev = dev; Object.assign(Sx.devSet, set || {}); }
function needle(s) {
  const d = DX(); VS.dev.needle[s] = 1;
  if (d.ptx && d.ptx.side === s) {
    if (d.ptx.tension) { P().tension = 0.15; ramp(VS.ten, s, 0.1, 2, s); ramp(VS, 'shift', 0, 3); ramp(VS.col, s, Math.min(VS.col[s], 0.55), 4, s); Sx.mapDrug = (Sx.mapDrug || 0) + 5;
      return 'Rush of air: tension relieved, blood pressure recovers and the mediastinum swings back. The lung is still partly down: a chest drain must follow. (ATLS 10th ed.: 4th/5th space just in front of the mid-axillary line in adults; 2nd space mid-clavicular is the alternative.)'; }
    ramp(VS.col, s, VS.col[s] * 0.5, 5, s); return 'Needle aspiration of a simple pneumothorax: an option for symptomatic primary pneumothorax (BTS 2023).';
  }
  VS.dev.needle[s] = 1; P().shunt += 0.05; ramp(VS.col, s, 0.25, 4, s); d.iatroPtx = s; return {harm:'No pneumothorax on this side: the needle has just caused one.'};
}
function chestTube(s) {
  const d = DX(); VS.dev.ctube[s] = 1; VS.dev.needle[s] = 0;
  let m = 'Chest drain in the ' + side(s) + ' "safe triangle" (5th space, in front of the mid-axillary line): ';
  let did = false;
  if ((d.ptx && d.ptx.side === s) || d.iatroPtx === s) { fixLung(s, 6); P().tension = 0; P().shunt = Math.max(0.03, P().shunt - (d.ptxShunt || 0.12)); if (d.ptx) d.ptx.done = true; m += 'air bubbles out, the lung re-expands. '; did = true; }
  if (VS.flu[s] > 50) { const ml = VS.flu[s]; ramp(VS.flu, s, 0, 12, s); ramp(VS.lob, s ? 4 : 2, 0, 12, s ? 4 : 2); P().shunt = Math.max(0.03, P().shunt - 0.1); P().C += 0.01;
    m += Math.round(ml) + ' mL of ' + (VS.fluT[s] > 1.5 ? 'blood' : VS.fluT[s] > 2.5 ? 'pus' : 'fluid') + ' drains. ';
    if (d.hemothorax && ml > 1400) m += 'More than 1500 mL at once (or over 200 mL/h for 2–4 h) means massive hemothorax: call the surgeon for thoracotomy. ';
    if (d.empyema) m += 'Empyema needs drainage plus antibiotics; intrapleural tPA/DNase if loculated (MIST-2). ';
    did = true; }
  if (!did) { P().pain += 0.3; return {harm:'A chest drain on a side with no air or fluid: pain, bleeding and lung injury risk for no benefit.'}; }
  return m;
}
function thora(s) {
  const d = DX(); if (VS.flu[s] < 100) return {harm:'Not enough fluid on this side to tap safely.'};
  const take = Math.min(1500, VS.flu[s]); ramp(VS.flu, s, VS.flu[s] - take, 10, s); ramp(VS.lob, s ? 4 : 2, Math.max(0, VS.lob[s ? 4 : 2] - 0.7), 10, s ? 4 : 2); P().shunt = Math.max(0.03, P().shunt - 0.08); P().C += 0.008;
  d.tapped = true;
  if (d.hemothorax) return {mid:'A hemothorax needs a chest drain (to drain fully and to measure ongoing bleeding), not a tap.'};
  return 'Ultrasound-guided thoracentesis: ' + Math.round(take) + ' mL removed. Stop at 1.5 L or if the patient coughs or gets chest tightness (re-expansion pulmonary edema). Send fluid for protein, LDH, pH, glucose, cells, culture (Light’s criteria).';
}
// ventilator changes the Treat tab can recognise
export function ventCheck() {
  const v = Sx.vent, w = pbw(Sx.pat.sex, Sx.pat.ht);
  return {vtPerKg:v.VT / w, pbw:w};
}
export function applyTx(id) {
  const t = TX[id]; if (!t) return {msg:'Unknown action'};
  const r = t.fx(); const res = typeof r === 'string' ? {msg:r, kind:'ok'} : {msg:r.harm || r.mid, kind:r.harm ? 'bad' : 'mid'};
  Sx.log.push({t:Sx.t, id, n:t.n, ...res});
  return res;
}
