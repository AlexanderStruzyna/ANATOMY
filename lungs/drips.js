// Active medicines: boluses given (induction, paralytic, push-dose pressors) and running infusions (sedation, analgesia,
// pressors, paralytic). Each drug adds to sedation depth, blood pressure and heart rate; the panel also breaks the
// blood pressure down into its causes so a drop after intubation can be explained.
import {Sx, GT, onVent} from './phys.js?v=746';

const h = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v); } if (html) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const P = () => Sx.pat;

// how little reserve the circulation has: 0 = healthy, 1 = some, 2+ = shocked (dry, septic, failing RV)
export function reserve() {
  const p = P(), d = Sx.dx || {};
  return clamp((p.MAP0 < 70 ? 0.8 : 0) + clamp((p.preload - 0.35) * 2.5, 0, 1.2) + (d.sepsis ? 0.6 : 0) + (d.pe && d.massive ? 0.8 : d.pe ? 0.3 : 0) + (d.hemothorax ? 0.6 : 0) + (p.contract < 0.8 ? 0.5 : 0), 0, 3);
}

// on / off: how fast the effect builds and wears off (physiological seconds, about 3 time constants).
// resp: share of the sedation that also depresses breathing. rate: opioid slowing of the breathing rate. anK: analgesia.
// rate = the infusion setting. sed: share of "deep sedation" it gives; map/hr: mmHg and beats/min it adds (r = reserve)
export const DRIPS = {
  propofol:{on:90, off:420, resp:1, n:'Propofol', u:'mcg/kg/min', min:5, max:80, st:5, start:20, grp:'Sedation', sed:x => x / 30, map:(x, r) => -0.2 * x * (1 + 0.6 * r), t:'Sedative (GABA). Fast on and off, so easy to titrate and good for daily awakening. Vasodilates: lowers BP, more so in shock. Watch triglycerides and, at high doses for days, propofol infusion syndrome.'},
  fentanyl:{on:240, off:1800, resp:0.7, rate:x => Math.min(1, x / 150), anK:x => Math.min(1, x / 120), n:'Fentanyl', u:'mcg/h', min:25, max:300, st:25, start:50, grp:'Analgesia', sed:x => x / 300, map:x => -0.015 * x, an:true, t:'Opioid. Analgesia first ("analgosedation"): the tube hurts. Little effect on BP; accumulates in fat over days.'},
  hydromorphone:{on:600, off:3600, resp:0.7, rate:x => Math.min(1, x / 2), anK:x => Math.min(1, x / 1.5), n:'Hydromorphone', u:'mg/h', min:0.5, max:4, st:0.5, start:0.5, grp:'Analgesia', sed:x => x / 4, map:x => -0.8 * x, an:true, t:'Opioid alternative to fentanyl; avoid in severe kidney failure if possible (metabolite).'},
  midazolam:{on:600, off:5400, resp:1, n:'Midazolam', u:'mg/h', min:1, max:10, st:1, start:2, grp:'Sedation', sed:x => x / 4, map:(x, r) => -0.8 * x * (1 + 0.3 * r), t:'Benzodiazepine. Less BP drop than propofol but accumulates (kidney, liver failure) and raises delirium risk: guidelines prefer propofol or dexmedetomidine.'},
  ketamine:{on:60, off:900, resp:0.2, anK:x => Math.min(1, x / 1), n:'Ketamine', u:'mg/kg/h', min:0.1, max:2, st:0.1, start:0.5, grp:'Sedation', sed:x => x / 1.2, map:(x, r) => (2.5 - 2 * r) * x, hr:x => 6 * x, t:'Dissociative sedative and analgesic. Releases catecholamines, so it usually holds the BP (useful in shock and asthma: bronchodilates). In catecholamine-depleted shock it can still lower BP.'},
  dexmed:{on:1200, off:2400, resp:0.05, n:'Dexmedetomidine', u:'mcg/kg/h', min:0.2, max:1.5, st:0.1, start:0.4, grp:'Sedation', sed:x => x / 2.2, map:x => -6 * x, hr:x => -14 * x, t:'Alpha-2 agonist: light, rousable sedation without stopping breathing; less delirium. Causes bradycardia and hypotension. Too light alone for paralysis or deep sedation.'},
  norepi:{on:90, off:150, n:'Norepinephrine', u:'mcg/kg/min', min:0.02, max:1, st:0.02, start:0.05, grp:'Pressor', map:x => 45 * (1 - Math.exp(-x / 0.18)), hr:x => 8 * x, t:'First-line pressor (alpha more than beta). Usual range 0.02–0.5 mcg/kg/min; can start through a good peripheral IV short-term. Target MAP 65; 60 to 65 is the suggested first target in septic shock from age 65.'},
  vaso:{on:600, off:900, n:'Vasopressin', u:'units/min', min:0.03, max:0.04, st:0.01, start:0.03, grp:'Pressor', map:() => 8, t:'Added at a fixed 0.03–0.04 units/min when norepinephrine passes about 0.25 mcg/kg/min (spares catecholamines). Not titrated.'},
  epi:{on:90, off:150, n:'Epinephrine', u:'mcg/kg/min', min:0.02, max:0.5, st:0.02, start:0.05, grp:'Pressor', map:x => 40 * (1 - Math.exp(-x / 0.15)), hr:x => 70 * x, t:'Alpha and strong beta: raises heart rate and contractility as well as tone. Second line in septic shock; first in anaphylaxis. Raises lactate.'},
  phenyl:{on:60, off:300, n:'Phenylephrine', u:'mcg/min', min:20, max:200, st:10, start:50, grp:'Pressor', map:x => 25 * (1 - Math.exp(-x / 90)), hr:x => -0.05 * x, t:'Pure alpha: squeezes vessels, reflex slowing of the heart. Useful when tachycardic or for short-term BP support; can lower cardiac output in a weak heart.'},
  cis:{on:180, off:2400, n:'Cisatracurium', u:'mcg/kg/min', min:1, max:5, st:0.5, start:2, grp:'Paralytic', t:'Non-depolarizing paralytic cleared by the blood (Hofmann), so fine in kidney and liver failure. Only with deep sedation; check train-of-four.'},
};
// one-off doses: map effect decays over tau (physiological seconds)
export const BOLUS = {
  pushPhenyl:{n:'Push-dose phenylephrine 100 mcg', map:12, hr:-6, tau:600, t:'Short bridge (about 10 min) while a drip is started.'},
  pushEpi:{n:'Push-dose epinephrine 10 mcg', map:12, hr:12, tau:300, t:'Short bridge (about 5 min); also raises heart rate and contractility.'},
  fentBolus:{n:'Fentanyl 50 mcg IV', map:-2, tau:900, an:true, t:'For pain or coughing on the tube. Treat pain before adding more sedative.'},
  naloxone:{n:'Naloxone 0.04-0.4 mg IV', map:6, hr:8, tau:1800, t:'Reverses opioids in 1-2 min for 30-90 min (shorter than most opioids: watch for re-sedation). Small doses so pain and withdrawal do not surge.'},
};
// induction agents: fall in MAP for a healthy circulation and how it scales with low reserve
const IND = {
  ketamine:{n:'Ketamine', dose:1.5, map:r => -1 + 4 * r, tau:900},
  etomidate:{n:'Etomidate', dose:0.3, map:r => 2 + 3 * r, tau:600},
  propofol:{n:'Propofol', dose:1.5, map:r => 10 + 9 * r, tau:600},
};
const PARA = {roc:{n:'Rocuronium', dose:1.2}, sux:{n:'Succinylcholine', dose:1.5}};

export function resetMeds() { Sx.meds = {clock:0, given:[], drips:{}, eff:{}, hold:false}; Sx.medMAP = 0; Sx.medHR = 0; Sx.medRate = 1; Sx.medAn = 0; Sx.medSed = 0; delete P().respSed; }
// how far each running drug has built up (0..1 of its steady state), for the panel
export const effFrac = k => { const M = Sx.meds, x = M?.drips[k]; return x ? clamp((M.eff?.[k] || 0) / x, 0, 1) : 0; };
const physNow = () => (Sx.meds?.clock || 0) * GT;
const wt = () => P().wt || 75;
export function giveBolus(k, label, extra = {}) {
  const B = BOLUS[k] || {}; Sx.meds.given.push({k, n:label || B.n, t:physNow(), map:extra.map ?? B.map ?? 0, hr:extra.hr ?? B.hr ?? 0, tau:extra.tau ?? B.tau ?? 600, onset:extra.onset ?? 45});
  if (B.an) P().pain = 0;
}
export function setDrip(k, rate) {
  const D = DRIPS[k]; if (!D) return;
  if (!rate) delete Sx.meds.drips[k]; else Sx.meds.drips[k] = Math.round(clamp(rate, D.min, D.max) / D.st) * D.st;
  Sx.meds.managed = true;
}
export function bump(k, dir) { const D = DRIPS[k], cur = Sx.meds.drips[k]; setDrip(k, cur ? +(cur + dir * D.st).toFixed(3) : dir > 0 ? D.start : 0); }

// Called from the intubation: logs the drugs, returns the expected MAP fall and a plain explanation of its parts.
export function inductionGiven(drug, para) {
  const I = IND[drug] || IND.etomidate, A = PARA[para] || PARA.roc, r = reserve(), w = wt();
  let fall = I.map(r);
  giveBolus('ind', `${I.n} ${Math.round(I.dose * w)} mg IV (induction)`, {map:-fall, tau:I.tau, onset:30});
  giveBolus('para', `${A.n} ${Math.round(A.dose * w)} mg IV (paralytic)`, {map:0, tau:60});
  let rv = 0;
  if (Sx.dx.pe || Sx.dx.pah) { rv = Sx.dx.massive || Sx.dx.pah ? 10 : 5; giveBolus('rv', 'Positive pressure on a failing right ventricle', {map:-rv, tau:1800, onset:20}); }
  // post-intubation sedation starts straight away: analgesia first, then a sedative that suits the blood pressure
  setDrip('fentanyl', 50);
  if (r >= 1 || Sx.MAP < 70) setDrip('ketamine', 1); else setDrip('propofol', 20);
  return {fall:Math.round(fall + rv), r, parts:[[I.n + ' (induction)', fall], ...(rv ? [['Positive pressure on the failing right heart', rv]] : [])]};
}
export function startCaseMeds() {
  resetMeds();
  if (Sx.intubated && (P().sedation > 0.5 || P().light)) { setDrip('fentanyl', 50); setDrip('propofol', P().light ? 10 : 25); Sx.meds.managed = true; }   // light: the usual goal, RASS -2 to 0 (SCCM 2018: -2 to +1 is light sedation)
}

// every frame (dt in real seconds × speed)
export function medsTick(dt) {
  const M = Sx.meds; if (!M) return;
  M.clock += dt;
  const now = physNow(), r = reserve();
  let map = 0, hr = 0, sedKeep = 1, an = false;
  for (const g of M.given) {
    const age = now - g.t; if (age < 0) continue;
    const f = Math.min(1, age / g.onset) * Math.exp(-Math.max(0, age - g.onset) / g.tau);
    map += g.map * f; hr += g.hr * f;
  }
  M.given = M.given.filter(g => now - g.t < 6 * 3600);
  // effect-site levels: each drug's effect builds toward its rate with its own onset, and fades with its own offset
  M.eff ||= {};
  const dP = dt * GT;
  for (const k of new Set([...Object.keys(M.drips), ...Object.keys(M.eff)])) {
    const D = DRIPS[k], tgt = (M.hold && D.grp !== 'Pressor') ? 0 : (M.drips[k] || 0), cur = M.eff[k] || 0;
    const tau = (tgt >= cur ? D.on : D.off) / 3;
    M.eff[k] = cur + (tgt - cur) * (1 - Math.exp(-dP / tau));
    if (!M.drips[k] && M.eff[k] < D.min * 0.05) delete M.eff[k];
  }
  let respKeep = 1, rateK = 0, anK = 0;
  for (const [k, x] of Object.entries(M.eff)) {
    const D = DRIPS[k];
    if (D.map) map += D.map(x, r); if (D.hr) hr += D.hr(x);
    if (D.sed) { const sd = clamp(D.sed(x), 0, 0.97); sedKeep *= 1 - sd; respKeep *= 1 - sd * (D.resp ?? 1); }
    if (D.rate) rateK = Math.max(rateK, D.rate(x));
    if (D.anK) anK = 1 - (1 - anK) * (1 - D.anK(x));
    if (D.an && M.drips[k]) an = true;
  }
  // a fentanyl bolus gives about 30-60 min of analgesia; naloxone reverses opioids for 30-90 min
  for (const g of M.given) { const age = now - g.t; if (age < 0) continue;
    if (g.k === 'fentBolus') anK = 1 - (1 - anK) * (1 - 0.8 * Math.exp(-age / 1800));
    if (g.k === 'naloxone') { const f = Math.exp(-age / 2700); anK *= 1 - f; rateK *= 1 - f; respKeep = 1 - (1 - respKeep) * (1 - 0.6 * f); } }
  Sx.medMAP = map; Sx.medHR = hr;
  Sx.medRate = 1 - 0.45 * rateK; Sx.medAn = anK; Sx.medSed = 1 - sedKeep;
  if (M.managed && !Sx.arrest) {
    const tgt = 1 - sedKeep, rs = P().respSed ?? P().sedation;
    P().sedation += (tgt - P().sedation) * (1 - Math.exp(-dt / 6));
    P().respSed = rs + ((1 - respKeep) - rs) * (1 - Math.exp(-dt / 6));
    if (an && Sx.intubated) P().pain = Math.max(0, P().pain - dt * 0.05 * Math.max(0.3, anK));
  }
  // paralysis follows the cisatracurium effect (about 3 min to full block, 30-60 min to wear off)
  if (M.drips.cis || M.eff.cis) P().paralysed = (M.eff.cis || 0) >= 0.9;
  else if (M.cisWas) P().paralysed = false;
  M.cisWas = !!(M.drips.cis || M.eff.cis);
}

// ---------------------------------------------------------------- the panel
let pop = null, deps = null, tmr = 0;
export function initMeds(p, d) {
  pop = p; deps = d;
  document.head.append(h('style', {}, `
.md-sum{display:flex;flex-wrap:wrap;gap:5px;margin:2px 0 6px}.md-sum span{background:#0b141a;border:1px solid #1a2c36;border-radius:8px;padding:3px 7px;font-size:12.5px;color:#9fb8c4}.md-sum b{color:#eafcff}
.md-row{display:grid;grid-template-columns:1fr auto;gap:2px 8px;align-items:center;background:#0e1820;border:1px solid #1f3a46;border-radius:9px;padding:6px 8px;margin:5px 0}
.md-row .nm{font-weight:700;font-size:14px}.md-row .nm small{font-weight:500;color:#93aebb;margin-left:4px}.md-row .ef{grid-column:1/-1;font-size:12px;color:#9fb8c4;line-height:1.35}
.md-row .ct{display:flex;gap:4px;align-items:center}.md-row .ct button{background:#16303b;border:1px solid #2a5566;border-radius:7px;min-width:34px;min-height:32px;color:#dff;font-size:16px;cursor:pointer}
.md-row .ct .rt{font-variant-numeric:tabular-nums;font-weight:700;min-width:62px;text-align:center;font-size:13.5px}
.md-row.pz{opacity:.55}.md-g{font-size:12.5px;color:#cfe7ef;margin:2px 0;line-height:1.4}
table.md-bp{border-collapse:collapse;width:100%;font-size:12.5px;margin:4px 0}table.md-bp td{border-bottom:1px solid #1f3a46;padding:2px 4px}table.md-bp td:last-child{text-align:right;font-variant-numeric:tabular-nums;font-weight:700}
.md-add{display:flex;flex-wrap:wrap;gap:5px;margin:5px 0}.md-add select{background:#0a1116;border:1px solid #2a4a58;border-radius:7px;color:#e8f6fb;padding:5px;font-size:13px;max-width:100%}
#popM h4{margin:10px 0 3px;font-size:14px}
@media (max-width:480px){.md-row{grid-template-columns:1fr}.md-row .ct{justify-content:flex-start}}`));
}
export function openMeds() { draw(); pop.open('💉 Active meds and drips'); clearInterval(tmr); tmr = setInterval(() => { if (!pop.el.classList.contains('on')) return clearInterval(tmr); if (!pop.el.classList.contains('min') && !pop.el.contains(document.activeElement?.tagName === 'SELECT' ? document.activeElement : null)) draw(true); }, 1500); }

const RASS = s => s < 0.15 ? '0 (alert, calm)' : s < 0.35 ? '−1 (drowsy)' : s < 0.55 ? '−2 (light sedation)' : s < 0.72 ? '−3 (moderate)' : s < 0.9 ? '−4 (deep)' : '−5 (unrousable)';
const sgn = x => (x >= 0 ? '+' : '−') + Math.abs(Math.round(x));
export function bpBreakdown() {
  const p = P(), meanP = Sx.Pmean || 0, autoP = Sx.PEEPi || 0, rows = [];
  rows.push(['Patient’s own baseline (tone × reserve)', p.MAP0 * p.vasoTone]);
  const pp = onVent() || Sx.dev === 'niv' ? -p.preload * 1.1 * Math.max(0, meanP - 7) : 0; if (Math.abs(pp) >= 0.5) rows.push([`Positive pressure squeezing venous return (mean airway pressure ${meanP.toFixed(0)})`, pp]);
  if (autoP > 0.5) rows.push([`Air trapping (auto-PEEP ${autoP.toFixed(1)})`, -p.preload * 3.2 * autoP]);
  if (p.tension) rows.push(['Tension pneumothorax', -45 * p.tension]);
  if (Sx.distress > 0.05) rows.push(['Stress response from hard breathing (epinephrine)', 6 * Sx.distress]);
  if (p.pain > 0.05 || p.anxiety > 0.05) rows.push(['Pain and agitation (epinephrine)', 8 * p.pain + 4 * p.anxiety]);
  if (p.sedation > 0.05) rows.push(['Loss of arousal (sedated)', -2 * p.sedation]);
  const M = Sx.meds, now = physNow(), r = reserve();
  for (const g of M?.given || []) { const age = now - g.t; if (age < 0 || !g.map) continue; const f = Math.min(1, age / g.onset) * Math.exp(-Math.max(0, age - g.onset) / g.tau); if (Math.abs(g.map * f) >= 0.5) rows.push([g.n, g.map * f]); }
  for (const [k, x] of Object.entries(M?.eff || {})) { const D = DRIPS[k]; if (!D.map) continue; const v = D.map(x, r); if (Math.abs(v) >= 0.5) rows.push([`${D.n} ${M.drips[k] ? M.drips[k] + ' ' + D.u : '(stopped, wearing off)'}`, v]); }
  if (Sx.mapDrug && Math.abs(Sx.mapDrug) >= 0.5) rows.push(['Other treatments (fluids, blood, drainage, other drugs)', Sx.mapDrug]);
  if (Sx.SpO2 < 60) rows.push(['Severe hypoxia', -(60 - Sx.SpO2) * 1.5]);
  return rows;
}
function draw(soft) {
  const b = pop.body, sc = b.scrollTop, M = Sx.meds; if (!M) return;
  b.innerHTML = '';
  const p = P(), r = reserve();
  b.append(h('div', {class:'md-sum'}, `<span>Sedation <b>RASS ${RASS(p.sedation)}</b></span><span>${p.paralysed ? '<b style="color:#f0b35a">Paralyzed</b>' : 'Not paralyzed'}</span><span>MAP <b>${Math.round(Sx.MAP)}</b></span><span>HR <b>${Math.round(Sx.HR)}</b></span><span>Reserve <b>${r < 0.5 ? 'good' : r < 1.3 ? 'reduced' : 'poor (shock)'}</b></span><span>Weight ${Math.round(wt())} kg</span>`));
  if (M.hold) b.append(h('div', {class:'note'}, '⏸ Sedation hold: sedatives and opioids paused. <button class="btn sm" id="md-res">Restart sedation</button>'));
  // infusions
  b.append(h('h4', {}, 'Infusions running'));
  const ks = Object.keys(M.drips);
  if (!ks.length) b.append(h('div', {class:'small'}, 'None.'));
  for (const k of ks) {
    const D = DRIPS[k], x = M.drips[k], paused = M.hold && D.grp !== 'Pressor';
    const row = h('div', {class:'md-row' + (paused ? ' pz' : '')});
    const ef = effFrac(k), eff = [ef < 0.95 ? `effect building ${Math.round(ef * 100)}%` : '', D.map ? `BP ${sgn(D.map(x, r))}` : '', D.hr ? `HR ${sgn(D.hr(x))}` : '', D.sed ? `sedation ${Math.round(D.sed(x) * 100)}%` : '', k === 'cis' ? 'paralysed' : ''].filter(Boolean).join(' · ');
    row.innerHTML = `<div class="nm">${esc(D.n)}<small>${esc(D.grp)}${paused ? ' (paused)' : ''}</small></div><div class="ct"><button aria-label="Lower">−</button><span class="rt">${x} <small>${esc(D.u)}</small></span><button aria-label="Raise">+</button><button aria-label="Stop" title="Stop">✕</button></div><div class="ef">${eff ? '<b>' + eff + '</b>. ' : ''}${esc(D.t)}</div>`;
    const [dn, up, st] = row.querySelectorAll('button');
    dn.onclick = () => { bump(k, -1); changed(D.n + ' down'); }; up.onclick = () => { bump(k, 1); changed(D.n + ' up'); }; st.onclick = () => { setDrip(k, 0); changed(D.n + ' stopped'); };
    b.append(row);
  }
  const add = h('div', {class:'md-add'}), sel = h('select', {'aria-label':'Start an infusion'});
  sel.append(new Option('Start an infusion…', ''));
  for (const [k, D] of Object.entries(DRIPS)) if (!M.drips[k]) sel.append(new Option(`${D.n} (${D.grp}) ${D.start} ${D.u}`, k));
  sel.onchange = () => { if (!sel.value) return; const k = sel.value; if (DRIPS[k].grp === 'Paralytic' && !Sx.intubated) { deps.note('Paralysis without a secured airway is fatal.', 'bad'); return draw(); } if (DRIPS[k].grp !== 'Pressor' && DRIPS[k].grp !== 'Analgesia' && !Sx.intubated) deps.note('Sedative infusion without a secured airway: watch breathing closely (dexmedetomidine is the only one that spares the drive).', 'mid'); setDrip(k, DRIPS[k].start); changed(DRIPS[k].n + ' started'); };
  add.append(sel);
  for (const k of ['pushPhenyl', 'pushEpi', 'fentBolus', 'naloxone']) add.append(h('button', {class:'btn sm', onclick:() => { giveBolus(k); changed(BOLUS[k].n); }}, esc(BOLUS[k].n)));
  b.append(add);
  // boluses given
  b.append(h('h4', {}, 'Given (one-off doses)'));
  const now = physNow(), gv = M.given.filter(g => g.n).slice(-10).reverse();
  b.append(h('div', {}, gv.length ? gv.map(g => `<div class="md-g">${esc(g.n)} <span class="small">· ${Math.max(0, Math.round((now - g.t) / 60))} min ago</span></div>`).join('') : '<div class="small">None yet.</div>'));
  // blood pressure explained
  const rows = bpBreakdown();
  b.append(h('h4', {}, 'Why the blood pressure is what it is'));
  b.append(h('table', {class:'md-bp'}, rows.map(([n, v], i) => `<tr><td>${esc(n)}</td><td>${i ? sgn(v) : Math.round(v)}</td></tr>`).join('') + `<tr><td><b>Target MAP (settles over a minute or two)</b></td><td>${Math.round(rows.reduce((a, r) => a + r[1], 0))}</td></tr>`));
  b.append(h('details', {class:'vp-ref'}, `<summary>Why BP falls after intubation</summary><ul style="margin:4px 0 4px 18px;padding:0">
<li><b>Induction drug:</b> propofol vasodilates and depresses the heart (biggest fall); etomidate is nearly neutral; ketamine usually holds the BP by releasing catecholamines, unless they are used up.</li>
<li><b>Loss of the stress response:</b> a patient fighting to breathe runs on epinephrine; sedation and paralysis switch it off.</li>
<li><b>Positive pressure:</b> pressure in the chest squeezes the great veins, so less blood returns to the heart; worse with high PEEP, air trapping, dehydration, tension pneumothorax or a failing right ventricle.</li>
<li><b>How big:</b> a fall of 10–20% is common; post-intubation hypotension (SBP < 90) happens in roughly a quarter to a half of critically ill patients and predicts worse outcomes. Shock index (HR ÷ SBP) above 0.9 before intubation predicts it.</li>
<li><b>Prevent and treat:</b> resuscitate first (fluid if responsive, pressor running), choose ketamine or etomidate at reduced dose, push-dose pressor ready, start with lower PEEP and rate in air trapping, analgesia before more sedative.</li></ul>`));
  b.querySelector('#md-res')?.addEventListener('click', () => { M.hold = false; changed('sedation restarted'); });
  if (soft) b.scrollTop = sc;
}
function changed(what) { window.dispatchEvent(new CustomEvent('sim-action', {detail:{id:'knob-' + what}})); draw(true); }
