// Cardiac and ICU medications: what each does to rate, contractility, vascular tone and preload, and so to
// BP, CO, SVR and filling pressures. Effects are typical directions and rough sizes for a teaching model.
// hr, con (contractility), svr, pre (preload / venous tone) and pvr are fractional changes; rx gives rhythm effects.
export const MED_GROUPS = ['Vasopressors', 'Inotropes', 'Vasodilators', 'Rate control', 'Antiarrhythmics', 'Slow heart rate', 'Volume', 'Other ICU drugs'];

export const MEDS = [
  // ---- vasopressors
  {id:'norepi', g:'Vasopressors', name:'Norepinephrine', dose:'0.05 to 0.5 mcg/kg/min (start 0.05 to 0.1)', rec:'α1 strong, β1 moderate',
    hr:0.03, con:0.08, svr:0.32, pre:0.08, use:'First-line pressor for septic shock and most vasodilatory shock.', watch:'Peripheral extravasation (phentolamine), digital and gut ischaemia, arrhythmias. Give via a central line when possible.'},
  {id:'epi', g:'Vasopressors', name:'Epinephrine (infusion)', dose:'0.02 to 0.5 mcg/kg/min', rec:'β1, β2 at low dose; α1 at higher dose',
    hr:0.18, con:0.3, svr:0.25, pre:0.08, use:'Second pressor in septic shock, cardiogenic shock with hypotension, anaphylaxis, post-cardiac surgery.', watch:'Tachyarrhythmias, raised lactate (from β2 metabolism, not always hypoperfusion), hyperglycaemia, myocardial oxygen demand.'},
  {id:'vaso', g:'Vasopressors', name:'Vasopressin', dose:'0.03 to 0.04 units/min (fixed, not titrated)', rec:'V1 receptors on vascular smooth muscle',
    hr:-0.04, con:0, svr:0.3, pre:0.05, use:'Added to norepinephrine in septic shock to spare catecholamine dose. No effect on heart rate.', watch:'Digital, skin and mesenteric ischaemia; hyponatraemia. Does not depend on adrenergic receptors, so it works in acidosis.'},
  {id:'phenyl', g:'Vasopressors', name:'Phenylephrine', dose:'0.5 to 5 mcg/kg/min, or 50 to 200 mcg bolus', rec:'Pure α1',
    hr:-0.12, con:-0.04, svr:0.5, pre:0.1, use:'Hypotension from vasodilation with a fast heart rate (e.g. after anaesthesia induction), hypertrophic cardiomyopathy, aortic stenosis.', watch:'Reflex bradycardia; can drop cardiac output in a weak heart (raises afterload with no inotropy).'},
  {id:'dopa', g:'Vasopressors', name:'Dopamine', dose:'5 to 20 mcg/kg/min (higher doses = α effect)', rec:'Dose dependent: D1, then β1, then α1',
    hr:0.22, con:0.2, svr:0.2, pre:0.05, use:'Now second-line; sometimes for symptomatic bradycardia.', watch:'More arrhythmias than norepinephrine (SOAP II trial). Extravasation injury.'},
  // ---- inotropes
  {id:'dobut', g:'Inotropes', name:'Dobutamine', dose:'2.5 to 20 mcg/kg/min', rec:'β1 strong, mild β2',
    hr:0.12, con:0.4, svr:-0.15, pre:-0.12, use:'Low-output heart failure and cardiogenic shock with adequate BP. Raises contractility, lowers wedge.', watch:'Tachycardia, arrhythmias, hypotension from β2 vasodilation; raises myocardial oxygen demand.'},
  {id:'milri', g:'Inotropes', name:'Milrinone', dose:'0.125 to 0.75 mcg/kg/min (no bolus usually)', rec:'PDE-3 inhibitor: more cAMP in heart and vessels ("inodilator")',
    hr:0.06, con:0.32, svr:-0.25, pre:-0.15, pvr:-0.25, use:'Low output with high SVR or pulmonary hypertension and RV failure; works with beta blockers on board.', watch:'Hypotension, arrhythmias; renally cleared so it accumulates in kidney failure; long half-life (about 2.5 h).'},
  // ---- vasodilators
  {id:'ntg', g:'Vasodilators', name:'Nitroglycerin', dose:'5 to 200 mcg/min infusion, or 0.4 mg SL', rec:'Nitric oxide donor: veins more than arteries',
    hr:0.06, con:0, svr:-0.15, pre:-0.3, use:'Ischaemic chest pain, acute pulmonary oedema (SCAPE), hypertensive emergency with heart failure.', watch:'Avoid with phosphodiesterase-5 inhibitors (sildenafil), RV infarction or severe aortic stenosis (preload dependent). Headache, tolerance after 24 h.'},
  {id:'ntp', g:'Vasodilators', name:'Nitroprusside', dose:'0.3 to 10 mcg/kg/min', rec:'Nitric oxide donor: arteries and veins equally',
    hr:0.08, con:0, svr:-0.4, pre:-0.2, use:'Hypertensive emergency, acute severe mitral or aortic regurgitation, afterload reduction in cardiogenic shock with high SVR. Needs an arterial line.', watch:'Cyanide and thiocyanate toxicity (high dose, long use, renal failure); light sensitive; coronary steal.'},
  {id:'nicard', g:'Vasodilators', name:'Nicardipine', dose:'5 to 15 mg/h', rec:'Dihydropyridine calcium channel blocker: arterial',
    hr:0.05, con:0, svr:-0.3, pre:0, use:'Hypertensive emergency, BP control in stroke, intracranial haemorrhage and aortic dissection (after a beta blocker).', watch:'Reflex tachycardia, large fluid volume. Little effect on contractility.'},
  {id:'hydral', g:'Vasodilators', name:'Hydralazine', dose:'10 to 20 mg IV', rec:'Direct arterial vasodilator',
    hr:0.12, con:0, svr:-0.25, pre:0, use:'Hypertension in pregnancy, afterload reduction (with nitrates in heart failure).', watch:'Unpredictable, delayed drop in BP; reflex tachycardia; drug-induced lupus with long use.'},
  // ---- rate control
  {id:'meto', g:'Rate control', name:'Metoprolol', dose:'2.5 to 5 mg IV every 5 min, up to 15 mg', rec:'β1-selective blocker',
    hr:-0.2, con:-0.12, svr:0.03, pre:0.04, rx:{af:'slow', flutter:'slow', stach:'slow', svt:'convert?'}, use:'Rate control in AF and flutter, ACS (without heart failure or shock), hypertension.', watch:'Hypotension, bradycardia, heart failure, bronchospasm. Avoid in cocaine chest pain with hypertension (debated), decompensated HF and shock.'},
  {id:'esmolol', g:'Rate control', name:'Esmolol', dose:'500 mcg/kg bolus, then 50 to 300 mcg/kg/min', rec:'β1-selective, half-life about 9 minutes',
    hr:-0.22, con:-0.12, svr:0.02, pre:0.04, rx:{af:'slow', flutter:'slow', stach:'slow'}, use:'Rapid titratable heart rate control, aortic dissection (target HR under 60 and SBP under 120), post-op hypertension.', watch:'Hypotension (wears off within 10 to 20 minutes of stopping), bradycardia.'},
  {id:'labet', g:'Rate control', name:'Labetalol', dose:'10 to 20 mg IV, repeat or 1 to 2 mg/min', rec:'α1 and non-selective β blocker',
    hr:-0.12, con:-0.08, svr:-0.18, pre:0, use:'Hypertensive emergency, stroke BP control, pregnancy, aortic dissection.', watch:'Bradycardia, heart block, bronchospasm, orthostasis.'},
  {id:'dilt', g:'Rate control', name:'Diltiazem', dose:'0.25 mg/kg IV over 2 min, then 5 to 15 mg/h', rec:'Non-dihydropyridine calcium channel blocker: slows the AV node',
    hr:-0.22, con:-0.08, svr:-0.08, pre:0, rx:{af:'slow', flutter:'slow', svt:'convert?'}, use:'Rate control in AF and flutter, SVT after adenosine.', watch:'Avoid in decompensated HFrEF and in WPW with AF (can cause VF). Hypotension.'},
  {id:'dig', g:'Rate control', name:'Digoxin', dose:'0.25 to 0.5 mg IV load, total about 1 mg over 24 h', rec:'Na/K-ATPase inhibitor; vagal effect on the AV node',
    hr:-0.12, con:0.08, svr:0, pre:-0.03, rx:{af:'slow', flutter:'slow'}, use:'Rate control in AF with heart failure or low BP (slow onset, hours).', watch:'Toxicity with hypokalaemia, renal failure, amiodarone: nausea, visual changes, any arrhythmia (classic: atrial tachycardia with block, bidirectional VT). Antidote: DigiFab.'},
  // ---- antiarrhythmics
  {id:'adeno', g:'Antiarrhythmics', name:'Adenosine', dose:'6 mg rapid push and flush, then 12 mg', rec:'A1 receptor: blocks the AV node for seconds',
    hr:0, con:0, svr:0, pre:0, rx:{svt:'adenosine', flutter:'unmask', af:'unmask', stach:'unmask'}, use:'Terminates AV-nodal re-entry (SVT). Briefly slows the ventricle to unmask flutter waves.', watch:'Expect a few seconds of asystole, flushing, chest tightness. Halve the dose via a central line or with dipyridamole; avoid in WPW with AF and in severe asthma.'},
  {id:'amio', g:'Antiarrhythmics', name:'Amiodarone', dose:'Arrest: 300 mg then 150 mg. With a pulse: 150 mg over 10 min, then 1 mg/min for 6 h', rec:'Class III (blocks K, Na, Ca channels and β receptors)',
    hr:-0.1, con:-0.04, svr:-0.06, pre:0, rx:{af:'slow-convert', flutter:'slow', vt:'convert', vf:'help', wpwaf:'convert'}, use:'VF and pulseless VT after shocks, stable VT, AF rate or rhythm control in heart failure.', watch:'Hypotension and bradycardia on loading, QT prolongation, raises digoxin and warfarin levels. Long term: thyroid, lung, liver toxicity.'},
  {id:'lido', g:'Antiarrhythmics', name:'Lidocaine', dose:'1 to 1.5 mg/kg IV, then 1 to 4 mg/min', rec:'Class IB sodium channel blocker',
    hr:0, con:-0.03, svr:0, pre:0, rx:{vt:'convert', vf:'help'}, use:'VF and pulseless VT (alternative to amiodarone), stable monomorphic VT.', watch:'Toxicity: perioral numbness, confusion, seizures; lower doses in liver failure and the elderly.'},
  {id:'procain', g:'Antiarrhythmics', name:'Procainamide', dose:'20 to 50 mg/min until arrhythmia stops, QRS widens 50%, or 17 mg/kg', rec:'Class IA sodium channel blocker',
    hr:0, con:-0.08, svr:-0.1, pre:0, rx:{vt:'convert', wpwaf:'convert', af:'convert?'}, use:'Stable wide-complex tachycardia, AF with WPW (pre-excited AF).', watch:'Hypotension, QRS widening, QT prolongation and torsades. Avoid in long QT and heart failure.'},
  {id:'mag', g:'Antiarrhythmics', name:'Magnesium sulfate', dose:'1 to 2 g IV over 5 to 15 min (bolus if pulseless)', rec:'Stabilises the cell membrane, shortens early afterdepolarisations',
    hr:-0.03, con:0, svr:-0.05, pre:0, rx:{tdp:'convert'}, use:'Torsades de pointes, hypomagnesaemia, digoxin-induced arrhythmias, pre-eclampsia.', watch:'Flushing, hypotension; loss of reflexes and respiratory depression with toxicity (antidote: calcium).'},
  // ---- slow heart rate
  {id:'atropine', g:'Slow heart rate', name:'Atropine', dose:'1 mg IV every 3 to 5 min, maximum 3 mg', rec:'Muscarinic blocker: removes vagal tone at the SA and AV nodes',
    hr:0, con:0, svr:0, pre:0, rx:{sbrady:'speed', avb1:'speed', mob1:'speed', junc:'speed', mob2:'little', chb:'little', vpacefail:'little'}, use:'Symptomatic sinus bradycardia and AV-nodal block.', watch:'Often fails in Mobitz II and complete block below the AV node, and in heart transplant (denervated heart). Doses under 0.5 mg can paradoxically slow the rate.'},
  {id:'iso', g:'Slow heart rate', name:'Isoproterenol', dose:'2 to 10 mcg/min', rec:'Pure β1 and β2 agonist',
    hr:0.35, con:0.25, svr:-0.25, pre:0, rx:{chb:'escape-up', sbrady:'speed', tdp:'convert?'}, use:'Bradycardia unresponsive to atropine as a bridge to pacing, torsades from bradycardia, heart transplant.', watch:'Tachyarrhythmias, hypotension (β2 vasodilation), myocardial ischaemia.'},
  // ---- volume
  {id:'fluid', g:'Volume', name:'Crystalloid bolus (500 mL)', dose:'Lactated Ringer or 0.9% saline, 250 to 500 mL over 15 min, then reassess', rec:'Raises preload (Frank-Starling)',
    hr:-0.05, con:0, svr:0, pre:0.35, vol:true, use:'Hypovolaemia, sepsis (30 mL/kg in the first 3 h if hypoperfused), preload-dependent states (RV infarction, tamponade as a bridge).', watch:'Only helps if the patient is fluid responsive (stroke volume rises 10 to 15% with a bolus or passive leg raise). Too much: pulmonary oedema, worse RV failure.'},
  {id:'blood', g:'Volume', name:'Packed red cells (1 unit)', dose:'1 unit over 1 to 2 h (faster in haemorrhage); massive transfusion 1:1:1 with plasma and platelets', rec:'Raises oxygen-carrying capacity and volume',
    hr:-0.06, con:0, svr:0.03, pre:0.25, vol:true, o2:true, use:'Haemorrhage, haemoglobin under 7 g/dL (under 8 in cardiac surgery or ACS per some guidelines).', watch:'Transfusion reactions, TACO (overload), TRALI, hypocalcaemia and hyperkalaemia with massive transfusion.'},
  {id:'furo', g:'Volume', name:'Furosemide', dose:'40 to 80 mg IV (or 1 to 2.5 times the home oral dose)', rec:'Loop diuretic; early venodilation',
    hr:0.02, con:0, svr:0, pre:-0.3, use:'Volume overload, pulmonary oedema, acute decompensated heart failure.', watch:'Hypokalaemia and hypomagnesaemia (arrhythmias), hypotension, kidney injury, ototoxicity with fast high doses.'},
  // ---- other
  {id:'calcium', g:'Other ICU drugs', name:'Calcium chloride', dose:'1 g IV (10 mL of 10%) via a central line; calcium gluconate 3 g peripherally', rec:'Stabilises the cardiac membrane; supports contractility',
    hr:0, con:0.12, svr:0.08, pre:0, rx:{hyperk:'stabilise'}, use:'Hyperkalaemia with ECG changes, calcium channel blocker overdose, hypocalcaemia after massive transfusion.', watch:'Tissue necrosis if it extravasates (chloride), worsens digoxin toxicity (debated).'},
  {id:'propofol', g:'Other ICU drugs', name:'Propofol', dose:'5 to 50 mcg/kg/min', rec:'GABA-A sedative; venodilation and myocardial depression',
    hr:-0.05, con:-0.12, svr:-0.25, pre:-0.15, use:'Sedation in ventilated patients.', watch:'Hypotension (especially in hypovolaemia), propofol infusion syndrome (acidosis, rising triglycerides and CK, arrhythmia), lipid calories.'},
  {id:'morphine', g:'Other ICU drugs', name:'Morphine', dose:'2 to 4 mg IV', rec:'Opioid; histamine release causes venodilation',
    hr:-0.06, con:0, svr:-0.1, pre:-0.15, use:'Pain. No longer routine in ACS (linked with worse outcomes and slower P2Y12 absorption).', watch:'Hypotension, respiratory depression, nausea. Reversal: naloxone.'},
];

// combine the active drugs into one set of effects
export function combine(ids) {
  const e = {hr:0, con:0, svr:0, pre:0, pvr:0, rx:[], vol:0, o2:false};
  for (const id of ids) { const m = MEDS.find(x => x.id === id); if (!m) continue;
    e.hr += m.hr; e.con += m.con; e.svr += m.svr; e.pre += m.pre; e.pvr += m.pvr || 0; if (m.rx) e.rx.push([m.id, m.rx]); if (m.o2) e.o2 = true; }
  return e;
}

// a simple circulation: CO = HR x SV; MAP = CO x SVR / 80 + CVP; SV depends on contractility, preload and afterload
export function applyMeds(base, ids, rhythmHr, hrFixed) {
  const v = Object.assign({}, base); if (!ids.length || !base.sbp) return v;
  const e = combine(ids);
  const co0 = base.co || (base.ci ? base.ci * 1.8 : 5), hr0 = rhythmHr || base.hr || 75, map0 = (base.sbp + 2 * base.dbp) / 3, cvp0 = base.cvp ?? 6;
  const svr0 = +base.svr || Math.max(300, (map0 - cvp0) * 80 / co0), sv0 = co0 * 1000 / Math.max(hr0, 20);
  const hr = hrFixed || Math.max(30, Math.min(170, hr0 * (1 + e.hr)));
  const preF = 1 + 0.45 * Math.tanh(e.pre * 1.6) * (base.paop > 20 && e.pre > 0 ? 0.25 : 1);   // a full heart gains little from more volume
  const svr = Math.max(350, svr0 * (1 + e.svr));
  const afterF = Math.pow(svr0 / svr, 0.25);                                                   // the weaker the heart, the more afterload matters
  const fill = Math.min(1, Math.pow(75 / hr, 0.9));                                             // fast rates leave less time to fill
  const fill0 = Math.min(1, Math.pow(75 / hr0, 0.9));
  const sv = sv0 * (1 + e.con) * preF * afterF * fill / fill0;
  const co = sv * hr / 1000, cvp = Math.max(1, cvp0 * (1 + 0.8 * e.pre - 0.3 * e.con));
  const map = Math.max(20, co * svr / 80 + cvp);
  const pp0 = base.sbp - base.dbp, pp = Math.max(8, pp0 * Math.pow(sv / sv0, 0.9) * (1 + 0.15 * e.svr));
  v.hr = Math.round(hr); v.co = Math.round(co * 10) / 10; v.ci = Math.round(co / 1.8 * 10) / 10; v.svr = Math.round(svr / 10) * 10;
  v.dbp = Math.round(map - pp / 3); v.sbp = Math.round(v.dbp + pp); v.cvp = Math.round(cvp);
  if (base.paop) v.paop = Math.max(3, Math.round(base.paop * (1 + 0.7 * e.pre - 0.35 * e.con + 0.1 * e.svr)));
  if (base.pas) { const k = 1 + 0.4 * e.pre - 0.15 * e.con + 0.6 * e.pvr; v.pas = Math.round(base.pas * k); v.pad = Math.round((base.pad || 10) * k); }
  if (base.svo2) v.svo2 = Math.max(30, Math.min(85, Math.round(base.svo2 + 14 * Math.log(co / co0) / Math.log(1.5) + (e.o2 ? 4 : 0))));
  return v;
}

// how each drug changes the current rhythm (returns null for no change)
export function rhythmEffect(rhythm, hr, ids) {
  const e = combine(ids); let out = null, note = [];
  for (const [id, rx] of e.rx) {
    const r = rx[rhythm]; if (!r) continue;
    const m = MEDS.find(x => x.id === id);
    if (r === 'slow') { out = {rhythm, hr:Math.round(Math.max(70, hr * 0.72))}; note.push(m.name + ' slows AV-node conduction: the ventricular rate falls.'); }
    if (r === 'slow-convert') { out = {rhythm:'nsr', hr:82}; note.push(m.name + ' slowed the rate and restored sinus rhythm (this happens in some patients, often after hours).'); }
    if (r === 'convert') { out = {rhythm:'nsr', hr:84}; note.push(m.name + ' terminated the arrhythmia: sinus rhythm.'); }
    if (r === 'convert?') { out = {rhythm, hr:Math.round(Math.max(80, hr * 0.8))}; note.push(m.name + ' slowed the rate; it may or may not convert this rhythm.'); }
    if (r === 'adenosine') { out = {rhythm:'nsr', hr:88, pause:true}; note.push('Adenosine blocked the AV node for a few seconds, breaking the re-entry circuit: brief pause, then sinus rhythm.'); }
    if (r === 'unmask') { out = {rhythm, hr, pause:true}; note.push('Adenosine paused the ventricle for a few seconds, then the rhythm came back. It does not convert ' + rhythm + ' but helps you see the atrial activity.'); }
    if (r === 'speed') { out = {rhythm:rhythm === 'sbrady' ? 'nsr' : rhythm, hr:Math.max(hr + 25, 72)}; note.push(m.name + ' sped the sinus node and AV conduction.'); }
    if (r === 'escape-up') { out = {rhythm, hr:Math.round(hr * 1.4)}; note.push(m.name + ' sped up the escape rhythm (a bridge to pacing).'); }
    if (r === 'little') { note.push(m.name + ' has little effect here: the block is below the AV node. Prepare to pace.'); }
    if (r === 'help') { note.push(m.name + ' makes the next shock more likely to work; it does not convert VF on its own. Keep doing CPR and shocking.'); }
    if (r === 'stabilise') { note.push(m.name + ' stabilises the heart muscle membrane within minutes; it does not lower potassium. Give insulin with glucose, salbutamol, and remove potassium.'); }
  }
  return out || note.length ? {out, note} : null;
}
