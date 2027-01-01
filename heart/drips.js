// Titratable drips for the heart simulator. Each infusion has a real dose range, a dose-response (receptor effects change
// with the dose, e.g. low-dose epinephrine is mostly beta, high-dose mostly alpha), an onset and an offset. The same dose
// does different things in different patients: choose the patient type (or let the case decide) and watch the
// circulation answer. Model: CO = HR x SV; SV from contractility, preload and afterload; MAP = CO x SVR / 80 + CVP.
// A baroreflex speeds the heart when the pressure falls (blunted by beta blockers). Teaching model, not for dosing.

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sat = (x, k) => 1 - Math.exp(-Math.max(0, x) / k);

// dose -> fractional effects. hr, con (contractility), svr, pre (venous tone / preload), pvr. beta marks beta-receptor parts.
export const DR = {
  norepi:{n:'Norepinephrine', u:'mcg/kg/min', min:0.02, max:1, st:0.02, start:0.05, on:90, off:120, g:'Vasopressor',
    fx:x => ({svr:0.85 * sat(x, 0.18), pre:0.12 * sat(x, 0.2), con:0.14 * sat(x, 0.15), hr:0.05 * sat(x, 0.3), betaCon:0.14 * sat(x, 0.15)}),
    note:'α1 more than β1. First-line in septic and most vasodilatory shock. Doses above about 0.25 mcg/kg/min: add vasopressin.'},
  vaso:{n:'Vasopressin', u:'units/min', min:0.01, max:0.06, st:0.01, start:0.03, on:300, off:600, g:'Vasopressor', noAcid:true,
    fx:x => ({svr:0.4 * clamp(x / 0.04, 0, 1.4), hr:-0.03}), note:'V1 receptors, not adrenergic: still works in acidosis and with beta blockers. Fixed 0.03-0.04 units/min.'},
  epi:{n:'Epinephrine', u:'mcg/kg/min', min:0.01, max:0.5, st:0.01, start:0.03, on:60, off:120, g:'Vasopressor',
    fx:x => ({con:0.5 * sat(x, 0.05), hr:0.32 * sat(x, 0.08), svr:-0.1 * sat(x, 0.03) + 0.8 * sat(x - 0.06, 0.15), pre:0.1 * sat(x, 0.1), betaCon:0.5 * sat(x, 0.05), betaHr:0.32 * sat(x, 0.08)}),
    note:'Low dose (under about 0.05): mostly β (stronger, faster heart, some vasodilation). Higher: α joins in and squeezes vessels. Raises lactate and glucose; arrhythmias.'},
  phenyl:{n:'Phenylephrine', u:'mcg/min', min:10, max:300, st:10, start:40, on:60, off:300, g:'Vasopressor',
    fx:x => ({svr:0.75 * sat(x, 90), pre:0.12 * sat(x, 100), hr:-0.06 * sat(x, 80)}), note:'Pure α1: raises SVR and BP, reflex slowing of the heart. Lowers cardiac output if the LV is weak.'},
  dopa:{n:'Dopamine', u:'mcg/kg/min', min:2, max:20, st:1, start:5, on:120, off:180, g:'Vasopressor',
    fx:x => ({con:0.35 * sat(x - 2, 4), hr:0.3 * sat(x - 3, 6), svr:-0.06 * sat(x, 2) + 0.5 * sat(x - 9, 6), betaCon:0.35 * sat(x - 2, 4), betaHr:0.3 * sat(x - 3, 6)}),
    note:'Dose dependent: under 5 dopamine receptors, 5-10 β1 (inotrope, faster), over 10 α (vasoconstriction). More arrhythmias than norepinephrine (SOAP II).'},
  dobut:{n:'Dobutamine', u:'mcg/kg/min', min:2.5, max:20, st:2.5, start:2.5, on:300, off:300, g:'Inotrope',
    fx:x => ({con:0.55 * sat(x, 6), hr:0.08 * sat(x, 5) + 0.2 * sat(x - 8, 8), svr:-0.22 * sat(x, 5), pre:-0.1 * sat(x, 6), betaCon:0.55 * sat(x, 6), betaHr:0.28 * sat(x, 8)}),
    note:'β1 inotrope with some β2 vasodilation. Raises cardiac output, lowers wedge; BP may fall, especially if the patient is dry. Tachycardia and arrhythmias at higher doses.'},
  milri:{n:'Milrinone', u:'mcg/kg/min', min:0.125, max:0.75, st:0.125, start:0.25, on:1200, off:9000, g:'Inotrope',
    fx:x => ({con:0.42 * sat(x, 0.3), svr:-0.35 * sat(x, 0.3), pvr:-0.35 * sat(x, 0.3), pre:-0.12 * sat(x, 0.3), hr:0.07 * sat(x, 0.4)}),
    note:'PDE-3 inhibitor ("inodilator"): works with beta blockers on board. Lowers PVR (RV failure, pulmonary hypertension). Slow on without a bolus, long half-life (about 2.5 h, longer in kidney failure).'},
  ntg:{n:'Nitroglycerin', u:'mcg/min', min:5, max:200, st:5, start:10, on:60, off:180, g:'Vasodilator',
    fx:x => ({pre:-0.45 * sat(x, 40), svr:-0.3 * sat(x - 40, 70), hr:0.04 * sat(x, 50)}), note:'Venous first (lowers preload and wedge), arterial at higher doses. Avoid in RV infarct, severe aortic stenosis or after PDE-5 inhibitors.'},
  ntp:{n:'Nitroprusside', u:'mcg/kg/min', min:0.3, max:10, st:0.3, start:0.3, on:30, off:90, g:'Vasodilator',
    fx:x => ({svr:-0.6 * sat(x, 1.6), pre:-0.3 * sat(x, 2), hr:0.04 * sat(x, 2)}), note:'Arteries and veins equally, works in seconds. Arterial line. Cyanide risk at high doses or for long (over about 2 mcg/kg/min, renal failure).'},
  nicard:{n:'Nicardipine', u:'mg/h', min:2.5, max:15, st:2.5, start:5, on:600, off:2400, g:'Vasodilator',
    fx:x => ({svr:-0.42 * sat(x, 5), hr:0.06 * sat(x, 6)}), note:'Arterial calcium channel blocker: steady BP control (stroke, ICH, dissection after a beta blocker). Slow to wear off (30 min to hours).'},
  esmolol:{n:'Esmolol', u:'mcg/kg/min', min:25, max:300, st:25, start:50, on:120, off:600, g:'Rate control',
    fx:x => ({hr:-0.32 * sat(x, 90), con:-0.2 * sat(x, 120), block:sat(x, 100)}), note:'β1 blocker, half-life about 9 min: off within 10-20 min of stopping. Dissection: HR 60 to 80 before vasodilators.'},
  dilt:{n:'Diltiazem', u:'mg/h', min:5, max:15, st:2.5, start:5, on:400, off:3600, g:'Rate control',
    fx:x => ({hr:-0.24 * sat(x, 6), con:-0.12 * sat(x, 8), svr:-0.16 * sat(x, 8), avn:sat(x, 6)}), note:'Slows AV conduction (AF rate control) and dilates arteries. Avoid in decompensated HFrEF and WPW.'},
};

// patient types: how the same drug lands in different circulations
export const PT = {
  normal:{n:'Normal circulation', d:'Healthy heart, normal volume and tone.'},
  septic:{n:'Septic / vasodilated', d:'Low SVR, high output, leaky vessels. Catecholamines work less well (acidosis, receptor down-regulation); vasodilators drop the BP a lot.', svrK:0.7, vdK:1.4, preVd:1.25},
  hypovol:{n:'Dry / bleeding (preload dependent)', d:'Empty heart: stroke volume depends on venous return. Anything that lowers preload or tone drops the BP; inotropes only speed an empty heart. Give volume.', preK:2.4, conK:0.45, vdK:1.4},
  cardio:{n:'Cardiogenic (weak LV)', d:'Weak ventricle: very sensitive to afterload. Squeezing vessels lowers output; inotropes and careful afterload reduction raise it. Wedge high.', afterExp:0.75, conK:1.15},
  rv:{n:'RV failure / RV infarct', d:'Preload dependent right heart that hates high PVR. Nitrates and diuretics can crash the BP; milrinone lowers PVR; keep the systemic pressure up to perfuse the RV.', preK:2.8, pvrK:1, conK:0.8},
  as:{n:'Severe aortic stenosis', d:'Fixed outflow: output cannot rise much, and vasodilators drop the BP and coronary flow. Phenylephrine is relatively safe; avoid nitrates.', afterExp:0.05, conK:0.3, preK:1.8},
  beta:{n:'On beta blockers (or overdose)', d:'Beta receptors blocked: dobutamine, low-dose epinephrine and dopamine do little. Milrinone, glucagon, high-dose insulin and pure pressors still work.', betaK:0.35, baroK:0.3},
};
export function guessType(v, sc) {
  if (!v || !v.sbp) return 'normal';
  const id = sc?.id || '';
  if (/sepsis|septic|anaph|vasopleg|distrib/.test(id)) return 'septic';
  if (/rvmi|rvinf|rv|pe|pah/.test(id) && (v.cvp || 0) >= 12) return 'rv';
  if (/^as$|aortic.?sten|astenosis/.test(id)) return 'as';
  if (/hypovol|bleed|hemorr|hemorr/.test(id)) return 'hypovol';
  if (/beta|bbccb|ccb|tox/.test(id)) return 'beta';
  const ci = v.ci ?? (v.co ? v.co / 1.8 : 2.8), svr = +v.svr || 1100;
  if (ci < 2.2 && (v.paop || 10) >= 18) return 'cardio';
  if (ci < 2.2 && (v.cvp || 6) >= 12 && (v.paop || 10) < 15) return 'rv';
  if (ci < 2.4 && (v.cvp || 6) <= 3) return 'hypovol';
  if (svr < 750 && ci >= 2.8) return 'septic';
  return 'normal';
}

// ---------------------------------------------------------------- state and circulation
export const DS = {on:{}, eff:{}, t:0, type:'auto', hist:[], last:null};
export function dripsReset() { DS.on = {}; DS.eff = {}; DS.t = 0; DS.hist = []; DS.last = null; }
export const active = () => Object.keys(DS.eff).length > 0 || Object.keys(DS.on).length > 0;
function typeNow(base, sc) { return DS.type === 'auto' ? guessType(base, sc) : DS.type; }

// combine effects at the current effect-site levels, with the patient's modifiers
function effects(type) {
  const T = PT[type] || {}, e = {hr:0, con:0, svr:0, pre:0, pvr:0, block:0, avn:0, parts:[]};
  for (const [k, x] of Object.entries(DS.eff)) {
    const D = DR[k], f = D.fx(x), bk = T.betaK ?? 1;
    let con = f.con || 0, hr = f.hr || 0;
    if (f.betaCon) con -= f.betaCon * (1 - bk); if (f.betaHr) hr -= f.betaHr * (1 - bk);
    let svr = f.svr || 0; if (svr > 0 && !D.noAcid) svr *= T.svrK ?? 1; if (svr < 0) svr *= T.vdK ?? 1;
    const pre = (f.pre || 0) * (f.pre < 0 ? (T.preVd ?? 1) : 1);
    e.hr += hr; e.con += con * (T.conK ?? 1); e.svr += svr; e.pre += pre; e.pvr += f.pvr || 0; e.block = Math.max(e.block, f.block || 0); e.avn = Math.max(e.avn, f.avn || 0);
    e.parts.push({k, n:D.n, x, hr, con, svr, pre, pvr:f.pvr || 0});
  }
  return e;
}
// base: the vitals the case (and any one-off drugs) give; rhythm decides whether rate can change
export function circulate(base, rhythm, sc) {
  const type = typeNow(base, sc), T = PT[type] || {}, e = effects(type);
  const v = Object.assign({}, base);
  if (!base.sbp || ['vf', 'asys', 'pea'].includes(rhythm)) return {v, type, e};
  const bsa = (+base.co > 0 && +base.ci > 0) ? +base.co / +base.ci : 1.8;   // this patient's own body surface, from the case's own pair of numbers
  const co0 = +base.co || (base.ci ? base.ci * bsa : 5), hr0 = base.hr || 75, map0 = (base.sbp + 2 * base.dbp) / 3, cvp0 = base.cvp ?? 6;
  const svr0 = +base.svr || Math.max(300, (map0 - cvp0) * 80 / co0), sv0 = co0 * 1000 / Math.max(hr0, 20);
  const fixedRate = ['chb', 'tcp', 'vpace', 'sss', 'avb21'].includes(rhythm);
  let hr = fixedRate ? hr0 : hr0 * (1 + e.hr * (rhythm === 'af' || rhythm === 'flutter' ? 0.6 : 1) - (rhythm === 'af' || rhythm === 'flutter' ? 0.28 * e.avn : 0));
  const preF = Math.max(0.4, 1 + 0.4 * Math.tanh(e.pre * 1.6 * (T.preK ?? 1)) * (base.paop > 20 && e.pre > 0 ? 0.25 : 1));
  const svr = Math.max(300, svr0 * (1 + e.svr));
  const afterF = Math.pow(svr0 / svr, T.afterExp ?? 0.25);
  const pvrF = T.pvrK ? 1 + 0.4 * Math.max(0, -e.pvr) * T.pvrK - 0.3 * Math.max(0, e.pvr) : 1;
  // baroreflex: the heart speeds up when MAP falls below where it started (blunted by beta blockade or rate drugs)
  const estMap = (hr / hr0) * (1 + e.con) * preF * afterF * pvrF * co0 * svr / 80 + cvp0;
  if (!fixedRate) hr *= 1 + clamp((map0 - estMap) / map0, -0.25, 0.4) * 0.45 * (T.baroK ?? 1) * (1 - e.block);
  hr = clamp(hr, 30, 175);
  const fill = Math.min(1, Math.pow(75 / hr, 0.9)), fill0 = Math.min(1, Math.pow(75 / hr0, 0.9));
  const sv = sv0 * Math.max(0.2, 1 + e.con) * preF * afterF * pvrF * fill / fill0;
  const co = sv * hr / 1000, cvp = Math.max(1, cvp0 * (1 + 0.8 * e.pre - 0.3 * e.con + (type === 'rv' ? 0.2 * e.pvr : 0)));
  const map = Math.max(20, co * svr / 80 + cvp);
  const pp0 = base.sbp - base.dbp, pp = Math.max(8, pp0 * Math.pow(sv / sv0, 0.9) * (1 + 0.15 * e.svr));
  v.hr = Math.round(hr); v.co = Math.round(co * 10) / 10; v.ci = Math.round(co / bsa * 10) / 10; v.svr = Math.round(svr / 10) * 10;
  v.dbp = Math.round(map - pp / 3); v.sbp = Math.round(v.dbp + pp); v.cvp = Math.round(cvp);
  if (base.paop) v.paop = Math.max(3, Math.round(base.paop * (1 + 0.7 * e.pre - 0.35 * e.con + 0.1 * e.svr)));
  if (base.pas) { const k = 1 + 0.4 * e.pre - 0.15 * e.con + 0.6 * e.pvr; v.pas = Math.round(base.pas * k); v.pad = Math.round((base.pad || 10) * k); }
  if (base.svo2) v.svo2 = Math.max(30, Math.min(85, Math.round(base.svo2 + 14 * Math.log(co / co0) / Math.log(1.5))));
  return {v, type, e, base:{map0, co0, svr0, hr0}};
}
// advance the effect sites (dtPhys in physiological seconds)
export function tick(dtPhys) {
  DS.t += dtPhys;
  for (const k of new Set([...Object.keys(DS.on), ...Object.keys(DS.eff)])) {
    const D = DR[k], tgt = DS.on[k] || 0, cur = DS.eff[k] || 0, tau = (tgt >= cur ? D.on : D.off) / 3;
    DS.eff[k] = cur + (tgt - cur) * (1 - Math.exp(-dtPhys / tau));
    if (!DS.on[k] && DS.eff[k] < D.min * 0.04) delete DS.eff[k];
  }
}
export function setRate(k, x) { const D = DR[k]; if (!x) delete DS.on[k]; else DS.on[k] = +(Math.round(clamp(x, D.min, D.max) / D.st) * D.st).toFixed(3); }

// plain-language reading of what the drugs are doing to this patient
export function explainNow(r, rhythm) {
  const out = [], {v, type, e, base} = r; if (!base) return out;
  const map = (v.sbp + 2 * v.dbp) / 3, dMap = map - base.map0, dCo = v.co - base.co0, on = DS.on, eff = DS.eff;
  const pct = x => (x > 0 ? '+' : '') + Math.round(x * 100) + '%';
  for (const p of e.parts) { const frac = DS.on[p.k] ? clamp(eff[p.k] / DS.on[p.k], 0, 1) : 0; if (DS.on[p.k] && frac < 0.9) out.push(`⏳ ${p.n} still building up (${Math.round(frac * 100)}% of its effect at this rate).`); if (!DS.on[p.k]) out.push(`↘ ${p.n} stopped: wearing off.`); }
  if (e.svr > 0.15 && dCo < -0.3) out.push(`SVR ${pct(e.svr)} raised the BP but cardiac output fell ${Math.abs(dCo).toFixed(1)} L/min: the ${type === 'cardio' ? 'weak ventricle' : 'heart'} is pumping against more resistance.`);
  if (e.con > 0.15 && dCo > 0.3) out.push(`Contractility ${pct(e.con)}: cardiac output up ${dCo.toFixed(1)} L/min.`);
  if (e.con > 0.15 && dCo < 0.3 && (type === 'hypovol' || type === 'as')) out.push(`The inotrope barely raised output: ${type === 'as' ? 'the narrowed valve fixes the output' : 'an empty heart cannot pump what does not come back to it (give volume first)'}.`);
  if ((e.pre < -0.15 || e.svr < -0.15) && dMap < -8) out.push(`BP fell ${Math.round(-dMap)} mmHg: ${type === 'rv' ? 'the right ventricle depends on preload, so venodilation crashes it' : type === 'hypovol' ? 'a dry patient cannot fill the heart once the veins relax' : type === 'as' ? 'with fixed aortic stenosis vasodilation drops the pressure and coronary flow' : type === 'septic' ? 'vessels already dilated by sepsis dilate further' : 'vasodilation'}.`);
  if (v.hr - base.hr0 > 12 && dMap < -5 && !e.block) out.push(`Heart rate up ${Math.round(v.hr - base.hr0)}: baroreflex answering the lower pressure.`);
  if (type === 'beta' && (on.dobut || on.epi || on.dopa)) out.push('Beta receptors are blocked: the beta part of this drug does little. Milrinone, glucagon, high-dose insulin or a pure pressor work better.');
  if (type === 'septic' && Object.keys(on).some(k => DR[k].g === 'Vasopressor' && k !== 'vaso')) out.push('Septic: catecholamines work less well (acidosis, receptor down-regulation). Vasopressin is non-adrenergic and still works.');
  if (on.norepi > 0.25 && !on.vaso) out.push('Norepinephrine over about 0.25 mcg/kg/min: add vasopressin 0.03-0.04 units/min.');
  if ((on.epi > 0.1 || on.dopa > 10 || on.dobut > 10) && v.hr > 120) out.push('⚠ High-dose beta agonist with a fast rate: ectopy, AF and ischemia risk; lactate rises with epinephrine.');
  if (on.ntp > 2) out.push('⚠ Nitroprusside above 2 mcg/kg/min: cyanide and thiocyanate risk if continued (watch lactate, acidosis, high venous O2).');
  if (on.ntg && type === 'rv') out.push('⚠ Nitrates in RV failure or RV infarct: preload falls, the RV output falls with it. Stop and give a fluid bolus.');
  if ((on.ntg || on.ntp) && type === 'as') out.push('⚠ Vasodilators in severe aortic stenosis: profound hypotension and coronary hypoperfusion.');
  if (on.phenyl && type === 'cardio') out.push('⚠ Phenylephrine in a weak LV: more afterload, less output. Norepinephrine (some β1) or an inotrope is usually better.');
  if ((on.esmolol || on.dilt) && type === 'cardio') out.push('⚠ Rate-slowing negative inotrope in cardiogenic shock: output falls further. If AF needs control here, amiodarone or cardioversion.');
  if (on.dilt && rhythm === 'af') out.push('Diltiazem slows AV-node conduction: the AF ventricular rate falls.');
  if (map < 65) out.push(`MAP ${Math.round(map)}: below the usual target of 65.`);
  else if (map > 110 && !['ntp', 'nicard', 'ntg'].some(k => on[k])) out.push(`MAP ${Math.round(map)}: high; titrate the pressor down.`);
  return out;
}
