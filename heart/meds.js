// Cardiac and ICU medications: what each does to rate, contractility, vascular tone and preload, and so to
// BP, CO, SVR and filling pressures. Effects are typical directions and rough sizes for a teaching model.
// hr, con (contractility), svr, pre (preload / venous tone) and pvr are fractional changes; rx gives rhythm effects.
export const MED_GROUPS = ['Vasopressors', 'Inotropes', 'Vasodilators', 'Rate control', 'Antiarrhythmics', 'Slow heart rate', 'Volume', 'Antithrombotics', 'Antidotes', 'Other ICU drugs'];

export const MEDS = [
  // ---- vasopressors
  {id:'norepi', g:'Vasopressors', name:'Norepinephrine', dose:'0.05 to 0.5 mcg/kg/min (start 0.05 to 0.1)', rec:'α1 strong, β1 moderate',
    hr:0.03, con:0.08, svr:0.32, pre:0.08, use:'First-line pressor for septic shock and most vasodilatory shock.', watch:'Peripheral extravasation (phentolamine), digital and gut ischemia, arrhythmias. Give via a central line when possible.'},
  {id:'epi', g:'Vasopressors', name:'Epinephrine (infusion)', dose:'0.02 to 0.5 mcg/kg/min', rec:'β1, β2 at low dose; α1 at higher dose',
    hr:0.18, con:0.3, svr:0.25, pre:0.08, use:'Second pressor in septic shock, cardiogenic shock with hypotension, anaphylaxis, post-cardiac surgery.', watch:'Tachyarrhythmias, raised lactate (from β2 metabolism, not always hypoperfusion), hyperglycemia, myocardial oxygen demand.'},
  {id:'vaso', g:'Vasopressors', name:'Vasopressin', dose:'0.03 to 0.04 units/min (fixed, not titrated)', rec:'V1 receptors on vascular smooth muscle',
    hr:-0.04, con:0, svr:0.3, pre:0.05, use:'Added to norepinephrine in septic shock to spare catecholamine dose. No effect on heart rate.', watch:'Digital, skin and mesenteric ischemia; hyponatremia. Does not depend on adrenergic receptors, so it works in acidosis.'},
  {id:'phenyl', g:'Vasopressors', name:'Phenylephrine', dose:'0.5 to 5 mcg/kg/min, or 50 to 200 mcg bolus', rec:'Pure α1',
    hr:-0.12, con:-0.04, svr:0.5, pre:0.1, use:'Hypotension from vasodilation with a fast heart rate (e.g. after anesthesia induction), hypertrophic cardiomyopathy, aortic stenosis.', watch:'Reflex bradycardia; can drop cardiac output in a weak heart (raises afterload with no inotropy).'},
  {id:'dopa', g:'Vasopressors', name:'Dopamine', dose:'5 to 20 mcg/kg/min (higher doses = α effect)', rec:'Dose dependent: D1, then β1, then α1',
    hr:0.22, con:0.2, svr:0.2, pre:0.05, use:'Now second-line; sometimes for symptomatic bradycardia.', watch:'More arrhythmias than norepinephrine (SOAP II trial). Extravasation injury.'},
  {id:'ang2', g:'Vasopressors', name:'Angiotensin II', dose:'20 ng/kg/min, titrate to 40 ng/kg/min in the first 3 h (max 80)', rec:'AT1 receptors on vascular smooth muscle',
    hr:0.02, con:0, svr:0.36, pre:0.06, use:'Vasodilatory (septic) shock still hypotensive on high-dose norepinephrine plus vasopressin (ATHOS-3).', watch:'Thrombosis (give VTE prophylaxis), tachycardia, digital ischemia. Expensive; a third-line agent.'},
  {id:'mblue', g:'Vasopressors', name:'Methylene blue', dose:'1 to 2 mg/kg IV over 20 to 60 min', rec:'Blocks nitric oxide synthase and guanylate cyclase (vasodilator pathway)',
    hr:0, con:0.02, svr:0.22, pre:0.04, use:'Refractory vasoplegia after cardiopulmonary bypass, rescue in septic shock or calcium channel blocker poisoning; methemoglobinemia.', watch:'Serotonin syndrome with SSRIs and other serotonergic drugs; falsely low pulse oximetry; hemolysis in G6PD deficiency; blue-green urine.'},
  // ---- inotropes
  {id:'dobut', g:'Inotropes', name:'Dobutamine', dose:'2.5 to 20 mcg/kg/min', rec:'β1 strong, mild β2',
    hr:0.12, con:0.4, svr:-0.15, pre:-0.12, use:'Low-output heart failure and cardiogenic shock with adequate BP. Raises contractility, lowers wedge.', watch:'Tachycardia, arrhythmias, hypotension from β2 vasodilation; raises myocardial oxygen demand.'},
  {id:'milri', g:'Inotropes', name:'Milrinone', dose:'0.125 to 0.75 mcg/kg/min (no bolus usually)', rec:'PDE-3 inhibitor: more cAMP in heart and vessels ("inodilator")',
    hr:0.06, con:0.32, svr:-0.25, pre:-0.15, pvr:-0.25, use:'Low output with high SVR or pulmonary hypertension and RV failure; works with beta blockers on board.', watch:'Hypotension, arrhythmias; renally cleared so it accumulates in kidney failure; long half-life (about 2.5 h).'},
  // ---- vasodilators
  {id:'ntg', g:'Vasodilators', name:'Nitroglycerin', dose:'5 to 200 mcg/min infusion, or 0.4 mg SL', rec:'Nitric oxide donor: veins more than arteries',
    hr:0.06, con:0, svr:-0.15, pre:-0.3, use:'Ischemic chest pain, acute pulmonary edema (SCAPE), hypertensive emergency with heart failure.', watch:'Avoid with phosphodiesterase-5 inhibitors (sildenafil), RV infarction or severe aortic stenosis (preload dependent). Headache, tolerance after 24 h.'},
  {id:'ntp', g:'Vasodilators', name:'Nitroprusside', dose:'0.3 to 10 mcg/kg/min', rec:'Nitric oxide donor: arteries and veins equally',
    hr:0.08, con:0, svr:-0.4, pre:-0.2, use:'Hypertensive emergency, acute severe mitral or aortic regurgitation, afterload reduction in cardiogenic shock with high SVR. Needs an arterial line.', watch:'Cyanide and thiocyanate toxicity (high dose, long use, renal failure); light sensitive; coronary steal.'},
  {id:'nicard', g:'Vasodilators', name:'Nicardipine', dose:'5 to 15 mg/h', rec:'Dihydropyridine calcium channel blocker: arterial',
    hr:0.05, con:0, svr:-0.3, pre:0, use:'Hypertensive emergency, BP control in stroke, intracranial hemorrhage and aortic dissection (after a beta blocker).', watch:'Reflex tachycardia, large fluid volume. Little effect on contractility.'},
  {id:'hydral', g:'Vasodilators', name:'Hydralazine', dose:'10 to 20 mg IV', rec:'Direct arterial vasodilator',
    hr:0.12, con:0, svr:-0.25, pre:0, use:'Hypertension in pregnancy, afterload reduction (with nitrates in heart failure).', watch:'Unpredictable, delayed drop in BP; reflex tachycardia; drug-induced lupus with long use.'},
  // ---- rate control
  {id:'meto', g:'Rate control', name:'Metoprolol', dose:'2.5 to 5 mg IV every 5 min, up to 15 mg', rec:'β1-selective blocker',
    hr:-0.2, con:-0.12, svr:0.03, pre:0.04, rx:{af:'slow', flutter:'slow', stach:'slow', svt:'convert?'}, use:'Rate control in AF and flutter, ACS (without heart failure or shock), hypertension.', watch:'Hypotension, bradycardia, heart failure, bronchospasm. Avoid in cocaine chest pain with hypertension (debated), decompensated HF and shock.'},
  {id:'esmolol', g:'Rate control', name:'Esmolol', dose:'500 mcg/kg bolus, then 50 to 300 mcg/kg/min', rec:'β1-selective, half-life about 9 minutes',
    hr:-0.22, con:-0.12, svr:0.02, pre:0.04, rx:{af:'slow', flutter:'slow', stach:'slow'}, use:'Rapid titratable heart rate control, aortic dissection (target HR 60 to 80 and SBP under 120), post-op hypertension.', watch:'Hypotension (wears off within 10 to 20 minutes of stopping), bradycardia.'},
  {id:'labet', g:'Rate control', name:'Labetalol', dose:'10 to 20 mg IV, repeat or 1 to 2 mg/min', rec:'α1 and non-selective β blocker',
    hr:-0.12, con:-0.08, svr:-0.18, pre:0, use:'Hypertensive emergency, stroke BP control, pregnancy, aortic dissection.', watch:'Bradycardia, heart block, bronchospasm, orthostasis.'},
  {id:'dilt', g:'Rate control', name:'Diltiazem', dose:'0.25 mg/kg IV over 2 min, then 5 to 15 mg/h', rec:'Non-dihydropyridine calcium channel blocker: slows the AV node',
    hr:-0.22, con:-0.08, svr:-0.08, pre:0, rx:{af:'slow', flutter:'slow', svt:'convert?'}, use:'Rate control in AF and flutter, SVT after adenosine.', watch:'Avoid in decompensated HFrEF and in WPW with AF (can cause VF). Hypotension.'},
  {id:'verap', g:'Rate control', name:'Verapamil', dose:'2.5 to 5 mg IV over 2 min, repeat 5 to 10 mg after 15 to 30 min', rec:'Non-dihydropyridine calcium channel blocker (AV node, myocardium)',
    hr:-0.22, con:-0.15, svr:-0.1, pre:0, rx:{af:'slow', flutter:'slow', svt:'convert?', mat:'slow'}, use:'Rate control in AF, flutter and MAT; SVT after adenosine; vasospasm (including cocaine).', watch:'More negative inotropy than diltiazem: avoid in HFrEF, hypotension, WPW with AF and wide-complex tachycardia of unknown cause. Reversal: calcium.'},
  {id:'dig', g:'Rate control', name:'Digoxin', dose:'0.25 to 0.5 mg IV load, total about 1 mg over 24 h', rec:'Na/K-ATPase inhibitor; vagal effect on the AV node',
    hr:-0.12, con:0.08, svr:0, pre:-0.03, rx:{af:'slow', flutter:'slow'}, use:'Rate control in AF with heart failure or low BP (slow onset, hours).', watch:'Toxicity with hypokalemia, renal failure, amiodarone: nausea, visual changes, any arrhythmia (classic: atrial tachycardia with block, bidirectional VT). Antidote: DigiFab.'},
  // ---- antiarrhythmics
  {id:'adeno', g:'Antiarrhythmics', name:'Adenosine', dose:'6 mg rapid push and flush, then 12 mg', rec:'A1 receptor: blocks the AV node for seconds',
    hr:0, con:0, svr:0, pre:0, rx:{svt:'adenosine', flutter:'unmask', af:'unmask', stach:'unmask'}, use:'Terminates AV-nodal re-entry (SVT). Briefly slows the ventricle to unmask flutter waves.', watch:'Expect a few seconds of asystole, flushing, chest tightness. Halve the dose via a central line or with dipyridamole; avoid in WPW with AF and in severe asthma.'},
  {id:'amio', g:'Antiarrhythmics', name:'Amiodarone', dose:'Arrest: 300 mg then 150 mg. With a pulse: 150 mg over 10 min, then 1 mg/min for 6 h', rec:'Class III (blocks K, Na, Ca channels and β receptors)',
    hr:-0.1, con:-0.04, svr:-0.06, pre:0, rx:{af:'slow-convert', flutter:'slow', vt:'convert', vf:'help', pmvt:'help'}, use:'VF and pulseless VT after shocks, stable VT, AF rate or rhythm control in heart failure.', watch:'Hypotension and bradycardia on loading, QT prolongation, raises digoxin and warfarin levels. Long term: thyroid, lung, liver toxicity.'},
  {id:'lido', g:'Antiarrhythmics', name:'Lidocaine', dose:'1 to 1.5 mg/kg IV, then 1 to 4 mg/min', rec:'Class IB sodium channel blocker',
    hr:0, con:-0.03, svr:0, pre:0, rx:{vt:'convert', vf:'help', pmvt:'help'}, use:'VF and pulseless VT (alternative to amiodarone), stable monomorphic VT.', watch:'Toxicity: perioral numbness, confusion, seizures; lower doses in liver failure and the elderly.'},
  {id:'procain', g:'Antiarrhythmics', name:'Procainamide', dose:'20 to 50 mg/min until arrhythmia stops, QRS widens 50%, or 17 mg/kg', rec:'Class IA sodium channel blocker',
    hr:0, con:-0.08, svr:-0.1, pre:0, rx:{vt:'convert', wpwaf:'convert', af:'convert?'}, use:'Stable wide-complex tachycardia, AF with WPW (pre-excited AF).', watch:'Hypotension, QRS widening, QT prolongation and torsades. Avoid in long QT and heart failure.'},
  {id:'mag', g:'Antiarrhythmics', name:'Magnesium sulfate', dose:'1 to 2 g IV over 5 to 15 min (bolus if pulseless)', rec:'Stabilizes the cell membrane, shortens early afterdepolarizations',
    hr:-0.03, con:0, svr:-0.05, pre:0, rx:{tdp:'convert', mat:'slow', pmvt:'little-mag'}, use:'Torsades de pointes, hypomagnesemia, digoxin-induced arrhythmias, pre-eclampsia.', watch:'Flushing, hypotension; loss of reflexes and respiratory depression with toxicity (antidote: calcium).'},
  {id:'ibutilide', g:'Antiarrhythmics', name:'Ibutilide', dose:'1 mg IV over 10 min (0.01 mg/kg if under 60 kg); may repeat once', rec:'Class III: prolongs atrial repolarization',
    hr:0, con:0, svr:0, pre:0, rx:{flutter:'convert', af:'ibut-af'}, use:'Chemical cardioversion of recent-onset atrial flutter (about 60 to 70%) and AF (about 30 to 50%), or before electrical cardioversion to raise success.', watch:'Torsades in up to 4%: correct K and Mg first, monitor the QT for 4 hours, avoid if QTc is long or EF is very low.'},
  // ---- slow heart rate
  {id:'atropine', g:'Slow heart rate', name:'Atropine', dose:'1 mg IV every 3 to 5 min, maximum 3 mg', rec:'Muscarinic blocker: removes vagal tone at the SA and AV nodes',
    hr:0, con:0, svr:0, pre:0, rx:{sbrady:'speed', avb1:'speed', mob1:'speed', junc:'speed', mob2:'little', chb:'little', vpacefail:'little'}, use:'Symptomatic sinus bradycardia and AV-nodal block.', watch:'Often fails in Mobitz II and complete block below the AV node, and in heart transplant (denervated heart). Doses under 0.5 mg can paradoxically slow the rate.'},
  {id:'iso', g:'Slow heart rate', name:'Isoproterenol', dose:'2 to 10 mcg/min', rec:'Pure β1 and β2 agonist',
    hr:0.35, con:0.25, svr:-0.25, pre:0, rx:{chb:'escape-up', sbrady:'speed', tdp:'convert?'}, use:'Bradycardia unresponsive to atropine as a bridge to pacing, torsades from bradycardia, heart transplant.', watch:'Tachyarrhythmias, hypotension (β2 vasodilation), myocardial ischemia.'},
  // ---- volume
  {id:'fluid', g:'Volume', name:'Crystalloid bolus (500 mL)', dose:'Lactated Ringer or 0.9% saline, 250 to 500 mL over 15 min, then reassess', rec:'Raises preload (Frank-Starling)',
    hr:-0.05, con:0, svr:0, pre:0.35, vol:true, use:'Hypovolemia, sepsis (30 mL/kg in the first 3 h if hypoperfused), preload-dependent states (RV infarction, tamponade as a bridge).', watch:'Only helps if the patient is fluid responsive (stroke volume rises 10 to 15% with a bolus or passive leg raise). Too much: pulmonary edema, worse RV failure.'},
  {id:'blood', g:'Volume', name:'Packed red cells (1 unit)', dose:'1 unit over 1 to 2 h (faster in hemorrhage); massive transfusion 1:1:1 with plasma and platelets', rec:'Raises oxygen-carrying capacity and volume',
    hr:-0.06, con:0, svr:0.03, pre:0.25, vol:true, o2:true, use:'Hemorrhage, hemoglobin under 7 g/dL (under 7.5 in cardiac surgery, under 8 with known heart disease, under 10 in an acute heart attack: AABB 2023 and 2025).', watch:'Transfusion reactions, TACO (overload), TRALI, hypocalcemia and hyperkalemia with massive transfusion.'},
  {id:'furo', g:'Volume', name:'Furosemide', dose:'40 to 80 mg IV (or 1 to 2.5 times the home oral dose)', rec:'Loop diuretic; early venodilation',
    hr:0.02, con:0, svr:0, pre:-0.3, use:'Volume overload, pulmonary edema, acute decompensated heart failure.', watch:'Hypokalemia and hypomagnesemia (arrhythmias), hypotension, kidney injury, ototoxicity with fast high doses.'},
  // ---- antithrombotics
  {id:'heparin', g:'Antithrombotics', name:'Unfractionated heparin', dose:'ACS: 60 units/kg bolus (max 4000) then 12 units/kg/h; VTE: 80 units/kg then 18 units/kg/h; titrate to aPTT or anti-Xa', rec:'Potentiates antithrombin: inhibits thrombin and factor Xa',
    hr:0, con:0, svr:0, pre:0, use:'ACS, PE and DVT, AF around cardioversion, ECMO, IABP and bypass circuits. Short half-life and reversible, so preferred when procedures or bleeding are likely.', watch:'Bleeding; heparin-induced thrombocytopenia (platelets fall by over 50% at day 5 to 10, with clots: stop all heparin, start argatroban or bivalirudin). Reversal: protamine 1 mg per 100 units.'},
  {id:'dapt', g:'Antithrombotics', name:'Aspirin plus a P2Y12 inhibitor', dose:'Aspirin 162 to 325 mg chewed; ticagrelor 180 mg, clopidogrel 300 to 600 mg or prasugrel 60 mg loading', rec:'Blocks platelet thromboxane (aspirin) and ADP P2Y12 receptors',
    hr:0, con:0, svr:0, pre:0, use:'Acute coronary syndromes and after coronary stents (dual antiplatelet therapy, usually 12 months after ACS).', watch:'Bleeding. Prasugrel is avoided after stroke or TIA. Ticagrelor causes breathlessness and should not be combined with aspirin over 100 mg daily. Stop before surgery (clopidogrel and ticagrelor 5 days, prasugrel 7).'},
  {id:'tpa', g:'Antithrombotics', name:'Alteplase (tPA) or tenecteplase', dose:'Massive PE: alteplase 100 mg over 2 h (or 50 mg bolus in arrest). STEMI: tenecteplase single weight-based bolus (30 to 50 mg)', rec:'Converts plasminogen to plasmin, which dissolves fibrin clot',
    hr:0, con:0, svr:0, pre:0, use:'Massive PE with shock or arrest; STEMI when PCI cannot happen within 120 minutes; acute ischemic stroke within the time window.', watch:'Major bleeding and intracranial hemorrhage (about 1 to 2%). Absolute contraindications include prior hemorrhagic stroke, recent ischemic stroke, brain tumor, major surgery, trauma or head injury in the last 3 weeks, active bleeding and suspected aortic dissection.'},
  // ---- antidotes
  {id:'glucagon', g:'Antidotes', name:'Glucagon', dose:'5 to 10 mg IV over a few minutes, then 1 to 10 mg/h', rec:'Glucagon receptor raises cAMP, bypassing blocked beta receptors',
    hr:0.15, con:0.15, svr:0, pre:0, use:'Beta-blocker overdose with bradycardia and hypotension (also calcium channel blocker overdose, less reliably).', watch:'Vomiting (protect the airway), hyperglycemia, hypokalemia. Effect often wanes; high-dose insulin is more effective.'},
  {id:'hdi', g:'Antidotes', name:'High-dose insulin (euglycemic)', dose:'1 unit/kg IV bolus, then 1 to 10 units/kg/h with dextrose and potassium', rec:'Improves myocardial glucose use and contractility in a starving, poisoned heart',
    hr:0.02, con:0.22, svr:-0.04, pre:0, use:'Calcium channel blocker and beta-blocker overdose with shock. Takes 15 to 45 minutes to work.', watch:'Hypoglycemia (check glucose every 15 to 30 min), hypokalemia. Continue dextrose for hours after stopping.'},
  {id:'lipid', g:'Antidotes', name:'Lipid emulsion 20%', dose:'1.5 mL/kg bolus over 2 to 3 min, then 0.25 mL/kg/min (repeat bolus up to twice)', rec:'"Lipid sink" for fat-soluble drugs, plus a direct energy source for the heart',
    hr:0, con:0.12, svr:0.04, pre:0.05, use:'Local anesthetic systemic toxicity (bupivacaine): first-line. Rescue for other fat-soluble drugs in arrest (verapamil, TCAs, beta blockers).', watch:'Interferes with lab tests, pancreatitis, fat overload; reduce epinephrine doses in LAST (under 1 mcg/kg).'},
  {id:'bicarb', g:'Antidotes', name:'Sodium bicarbonate', dose:'1 to 2 mEq/kg IV bolus, repeat until QRS narrows; infusion to keep pH 7.45 to 7.55', rec:'Sodium load plus alkalosis overcome sodium channel block',
    hr:0, con:0.05, svr:0, pre:0.04, use:'Tricyclic, cocaine and other sodium channel blocker poisoning with QRS over 100 ms; severe metabolic acidosis with hyperkalemia.', watch:'Hypernatremia, hypokalemia, alkalosis, fluid load; not for routine use in cardiac arrest.'},
  // ---- other
  {id:'calcium', g:'Other ICU drugs', name:'Calcium chloride', dose:'1 g IV (10 mL of 10%) via a central line; calcium gluconate 3 g peripherally', rec:'Stabilizes the cardiac membrane; supports contractility',
    hr:0, con:0.12, svr:0.08, pre:0, rx:{hyperk:'stabilise'}, use:'Hyperkalemia with ECG changes, calcium channel blocker overdose, hypocalcemia after massive transfusion.', watch:'Tissue necrosis if it extravasates (chloride), worsens digoxin toxicity (debated).'},
  {id:'propofol', g:'Other ICU drugs', name:'Propofol', dose:'5 to 50 mcg/kg/min', rec:'GABA-A sedative; venodilation and myocardial depression',
    hr:-0.05, con:-0.12, svr:-0.25, pre:-0.15, use:'Sedation in ventilated patients.', watch:'Hypotension (especially in hypovolemia), propofol infusion syndrome (acidosis, rising triglycerides and CK, arrhythmia), lipid calories.'},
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
  const bsa = (+base.co > 0 && +base.ci > 0) ? +base.co / +base.ci : 1.8;   // this patient's own body surface, from the case's own pair of numbers
  const co0 = base.co || (base.ci ? base.ci * bsa : 5), hr0 = rhythmHr || base.hr || 75, map0 = (base.sbp + 2 * base.dbp) / 3, cvp0 = base.cvp ?? 6;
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
  v.hr = Math.round(hr); v.co = Math.round(co * 10) / 10; v.ci = Math.round(co / bsa * 10) / 10; v.svr = Math.round(svr / 10) * 10;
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
    if (r === 'ibut-af') { note.push(m.name + ' converts recent-onset AF in only about 30 to 50% of patients, and not this time. It does not slow the rate. Next: electrical cardioversion (ibutilide pretreatment raises its success); watch the QT for 4 hours.'); }
    if (r === 'little-mag') { note.push(m.name + ' is first-line for torsades (long QT), but this polymorphic VT has a normal QT: it is ischemic. Defibrillate, give amiodarone and open the artery.'); }
    if (r === 'little') { note.push(m.name + ' has little effect here: the block is below the AV node. Prepare to pace.'); }
    if (r === 'help') { note.push(m.name + ' makes the next shock more likely to work; it does not convert VF on its own. Keep doing CPR and shocking.'); }
    if (r === 'stabilise') { note.push(m.name + ' stabilizes the heart muscle membrane within minutes; it does not lower potassium. Give insulin with glucose, albuterol, and remove potassium.'); }
  }
  return out || note.length ? {out, note} : null;
}
