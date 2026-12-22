// Ventilation (V) and perfusion (Q) of each lobe, and how the lungs are loading the heart.
// V/Q drives the "V/Q map" colours in 3D; heartLung() drives the Heart–lung panel and the right ventricle size.
import {Sx, onVent} from './phys.js?v=360';
import {current} from './path.js?v=360';
import {U} from './core.js?v=360';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const RIGHT = [0, 1, 2], LEFT = [3, 4];
export const VQ = {V:[1, 1, 1, 1, 1], Q:[1, 1, 1, 1, 1], on:false};

// clot sites and which lobes they starve: k is how much of the clot is left (0..1)
export const CLOT_LOBES = {saddle:[0, 1, 2, 3, 4], R:RIGHT, L:LEFT, RLL:[2], RUL:[0], RML:[1], LUL:[3], LLL:[4],
  sR:[0, 1, 2], sL:[3, 4], RV:[0, 1, 2, 3, 4]};
const CLOT_BLOCK = {saddle:0.7, R:0.9, L:0.9, RLL:0.92, RUL:0.9, RML:0.9, LUL:0.9, LLL:0.92, sR:0.45, sL:0.45, RV:0.6};

export function computeVQ() {
  const c = current(); const V = [1, 1, 1, 1, 1], Q = [1, 1, 1, 1, 1];
  for (let k = 0; k < 5; k++) {
    const side = k < 3 ? 0 : 1;
    V[k] *= 1 - 0.95 * clamp(c.lob[k], 0, 1);
    V[k] *= 1 - 0.95 * clamp(c.col[side], 0, 1);
    V[k] *= 1 - 0.85 * clamp(c.cons[k], 0, 1);
    V[k] *= 1 - 0.8 * clamp(c.muc[k] || 0, 0, 1);
    V[k] *= 1 - 0.55 * clamp(c.edema || 0, 0, 1) - 0.45 * clamp(c.ards || 0, 0, 1);
    if (c.flu[side] > 200) V[k] *= k === 2 || k === 4 ? 1 - clamp(c.flu[side] / 2500, 0, 0.8) : 1;
    V[k] *= 1 - 0.4 * clamp(c.spasm || 0, 0, 1) * (1 + 0.5 * Math.sin(k * 2.3));           // patchy in bronchospasm
  }
  if (Sx.intubated && Sx.ett.pos === 'R') for (const k of LEFT) V[k] *= 0.05;              // right mainstem tube: left lung gets nothing
  if (Sx.intubated && (Sx.ett.pos === 'out' || Sx.ett.pos === 'eso')) for (let k = 0; k < 5; k++) V[k] *= 0.05;
  // perfusion: clots block flow to the lobes downstream
  for (const cl of c.clots || []) { const ls = CLOT_LOBES[cl.at] || []; const b = (CLOT_BLOCK[cl.at] ?? 0.8) * clamp(cl.k, 0, 1); for (const k of ls) Q[k] *= 1 - b; }
  // hypoxic pulmonary vasoconstriction diverts blood away from badly ventilated lobes (weaker in sepsis/ARDS)
  const hpv = Sx.dx?.ards || Sx.dx?.sepsis ? 0.25 : 0.55;
  for (let k = 0; k < 5; k++) Q[k] *= 1 - hpv * (1 - V[k]);
  // the whole cardiac output still has to go somewhere: share it out over the open vessels
  const tot = Q.reduce((a, b) => a + b, 0), keep = clamp(tot / 5, 0.2, 1);
  for (let k = 0; k < 5; k++) Q[k] = clamp(Q[k] / Math.max(tot / 5, 0.05) * keep, 0, 2.2);
  // high airway pressure squashes capillaries in the non-dependent lung (zone 1): more dead space
  if (onVent() && Sx.Pmean > 18) for (let k = 0; k < 5; k++) Q[k] *= 1 - clamp((Sx.Pmean - 18) / 30, 0, 0.35);
  for (let k = 0; k < 5; k++) { VQ.V[k] = V[k]; VQ.Q[k] = Q[k]; U.uV.value[k] = V[k]; U.uQ.value[k] = Q[k]; }
  U.uVQon.value = VQ.on ? 1 : 0;
  const hl = heartLung(); U.uRV.value += (hl.rv - U.uRV.value) * 0.05;
  return VQ;
}

// how the lungs are affecting the heart right now (0..1 scales and plain-language reasons)
export function heartLung() {
  const c = current(), p = Sx.pat, d = Sx.dx || {};
  const pmean = onVent() || Sx.dev === 'niv' ? Sx.Pmean || 0 : 0, autoP = Sx.PEEPi || 0;
  const clotLoad = (c.clots || []).reduce((a, cl) => a + (CLOT_BLOCK[cl.at] ?? 0.5) * cl.k * ((CLOT_LOBES[cl.at] || []).length / 5), 0);
  const hypox = clamp((88 - Sx.SpO2) / 25, 0, 1), acid = clamp((7.3 - Sx.pH) / 0.25, 0, 1);
  const overd = onVent() ? clamp((Sx.pplatEst || 0) - 28, 0, 15) / 15 : 0;
  const pvr = clamp(0.15 + (c.pah || 0) * 0.6 + clotLoad * 0.8 + hypox * 0.3 + acid * 0.15 + overd * 0.3 + clamp(c.hyp || 0, 0, 1) * 0.15 + (c.fib || 0) * 0.25, 0, 1);
  const venous = clamp(1 - clamp(pmean - 6, 0, 25) / 35 - 0.6 * (p.tension || 0) - 0.06 * autoP - clamp(c.hyp || 0, 0, 1) * 0.1 + (Sx.distress > 0.4 && !Sx.intubated ? 0.08 : 0), 0.05, 1.1);
  const rv = clamp((pvr - 0.25) * 1.3, 0, 1);
  const septum = clamp(rv * 0.9 + (p.tension || 0) * 0.3, 0, 1);
  const lvFill = clamp(venous * (1 - 0.45 * septum), 0.05, 1.1);
  const swing = !Sx.intubated ? clamp(((p.R || 5) - 6) / 25 + Sx.distress * 0.4, 0, 1) : 0;     // big negative pleural swings
  const lvAfter = clamp(0.5 + swing * 0.4 - clamp(pmean - 5, 0, 15) / 40, 0, 1);
  const pulsus = Math.round(4 + swing * 22 + autoP * 1.2 + (p.tension || 0) * 12);
  const R = [];
  if (clotLoad > 0.05) R.push('Clot blocks pulmonary arteries: the right ventricle pumps against a high resistance, dilates and bows the septum into the left ventricle (D-sign). Less blood reaches the left heart, so the blood pressure falls.');
  if ((c.pah || 0) > 0.3 && clotLoad < 0.05) R.push('Pulmonary hypertension loads the right ventricle (cor pulmonale).');
  if (hypox > 0.2) R.push('Low oxygen constricts pulmonary arteries everywhere (hypoxic vasoconstriction), raising the load on the right ventricle.');
  if (acid > 0.2) R.push('Acidosis adds to pulmonary vasoconstriction and weakens contraction.');
  if (pmean > 12) R.push(`Mean airway pressure ${Math.round(pmean)} cmH2O squeezes the great veins: less venous return (preload). Patients who are dry or vasodilated drop their blood pressure; fluids or less PEEP help.`);
  if (overd > 0.2) R.push('Overdistended alveoli stretch and flatten their capillaries: pulmonary vascular resistance rises and dead space grows.');
  if (autoP > 4) R.push(`Auto-PEEP ${autoP.toFixed(0)} cmH2O traps air: like a tension pneumothorax in slow motion, venous return falls. Disconnect briefly to let the air out.`);
  if ((p.tension || 0) > 0.2) R.push('Tension pneumothorax: rising pleural pressure kinks and compresses the great veins and the heart (obstructive shock). Decompress now.');
  if (swing > 0.35) R.push(`Large negative pleural swings (hard breathing in): more left ventricular afterload and pulsus paradoxus (about ${pulsus} mmHg), which can push fluid into the lungs.`);
  if (d.edema && pmean > 4) R.push('In left heart failure positive pressure helps: it lowers preload and LV afterload, so the flooded lungs dry out.');
  if (!R.length) R.push('Little heart–lung interaction right now: normal pulmonary resistance and low intrathoracic pressure.');
  return {pvr, venous, rv, septum, lvFill, lvAfter, pulsus, pmean, R};
}

export function setVQ(on) { VQ.on = on; U.uVQon.value = on ? 1 : 0; }
