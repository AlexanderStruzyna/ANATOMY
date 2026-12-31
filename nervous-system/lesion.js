// Lesion engine: turns a list of lesions (root, cord syndrome, plexus, peripheral nerve, polyneuropathy, cranial nerve,
// brain or brainstem) into the bedside findings: sensation per skin point and modality, MRC power per muscle and side,
// reflex grades, plantar responses and named signs. The same rules drive the 3D colours, the Exam tab and the quiz.
import {ROOTS, ri, MUSC, NERVES, REFLEX} from './data.js?v=961';

export const MOD = {pt:'Pain and temperature (spinothalamic)', lt:'Light touch', vp:'Vibration and joint position (dorsal columns)'};
const DERM_ROOT = d => d === 'S4-5' ? 'S4' : d;                   // dermatome name -> root
const isFace = d => d === 'V1' || d === 'V2' || d === 'V3';
const other = s => s === 'R' ? 'L' : 'R';
// family of a nerve key: itself and its branches
export const KIDS = {n_med:['n_ain', 'n_med1'], n_rad:['n_pin'], n_sci:['n_tib', 'n_cfn', 'n_dfn', 'n_sfn', 'n_sur', 'n_mpl', 'n_lpl', 'n_pfc'], n_tib:['n_mpl', 'n_lpl', 'n_sur'], n_cfn:['n_dfn', 'n_sfn'], n_fem:['n_saph'],
  bp_ut:['n_musc', 'n_ax', 'n_ss', 'n_lp'], n_gf:['n_gf_g', 'n_gf_f']};
export function family(k) { const out = new Set([k]); const go = x => (KIDS[x] || []).forEach(c => { out.add(c); go(c); }); go(k); return out; }
// where along each nerve a named site sits (fraction 0 = start, 1 = end); used to draw the lesion. Measured on the paths against the bones:
// spiral groove, carpal tunnel, Guyon canal, inguinal ligament, neck of the fibula, tarsal tunnel. What leaves the nerve above the site stays healthy,
// so a site must lie above the branches that the case loses and below those it spares (see distalOf in ui.js)
export const SITE_U = {n_rad:{ax:0.17, spiral:0.64, elbow:0.985}, n_pin:{pin:0.18, elbow:0.05}, n_med:{elbow:0.48, ain:0.63, wrist:0.965}, n_ain:{ain:0.12}, n_med1:{wrist:0.05}, n_uln:{elbow:0.5, wrist:0.98},
  n_ax:{ax:0.55}, n_musc:{musc:0.4}, n_ss:{ss:0.45}, n_lt:{lt:0.6}, n_ds:{ds:0.4}, n_td:{td:0.4}, n_ssc:{ssc:0.4}, n_phr:{phr:0.55}, n_acc_c:{xi:0.66}, n_fem:{fem:0.62}, n_obt:{obt:0.38}, n_lfcn:{lfcn:0.345},
  n_sci:{thigh:0.12}, n_tib:{knee:0.1, ankle:0.935}, n_cfn:{dfn:0.93}, n_dfn:{dfn:0.2}, n_sfn:{sfn:0.2}, n_sur:{sur:0.5}, n_saph:{saph:0.5}, n_sgl:{sgl:0.4}, n_igl:{igl:0.4}, n_pud:{pud:0.35}, n_srad:{srad:0.57}, n_iin:{iin:0.8}, n_ihy:{ihy:0.7}, n_gf:{gf:0.5}};
export const siteU = nv => nv.u ?? SITE_U[nv.k]?.[nv.site] ?? 0.5;      // a case may give its own place (u) on the nerve

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// ----------------------------------------------------------------------------------------------------------------
export function evaluate(lesions = [], opts = {}) {
  const st = {lesions, motor:{}, reflex:{}, plantar:{R:'down', L:'down'}, signs:[], sensRules:[], nerveVis:[], rootVis:[], cordVis:null, umn:{R:0, L:0}, painMap:[], face:{}, phase:opts.phase || 'acute'};
  const setM = (m, side, g, umn) => { const o = st.motor[m] ||= {R:5, L:5, umnR:0, umnL:0}; if (g < o[side]) o[side] = g; if (umn) o['umn' + side] = 1; };
  const rv = {};   // reflex votes: any reduced value wins (lower motor neuron at that level), otherwise the brisker one
  const setR = (r, side, g) => { ((rv[r] ||= {R:[], L:[]})[side]).push(g); };
  const sign = s => { if (!st.signs.includes(s)) st.signs.push(s); };
  const rule = (f) => st.sensRules.push(f);   // f(derm, cut, side, dist) -> {pt, lt, vp} partial overrides (lower wins)
  for (const L of lesions) {
    const sev = L.sev ?? 1;
    if (L.type === 'root' || L.type === 'roots') {
      const levels = L.levels || [L.level], sides = L.side === 'B' ? ['R', 'L'] : [L.side || 'R'];
      for (const side of sides) for (const lv of levels) {
        const g = sev > 0.85 ? 2 : sev > 0.5 ? 3 : 4, gs = sev > 0.85 ? 3 : 4;
        for (const [m, d] of Object.entries(MUSC)) { if (d.r[0] === lv) setM(m, side, g); else if (d.r.includes(lv) && d.r.length <= 3) setM(m, side, gs); }
        for (const [rk, rd] of Object.entries(REFLEX)) { if (rd.roots[0] === lv) setR(rk, side, sev > 0.85 ? 0 : 1); else if (rd.roots.includes(lv)) setR(rk, side, 1); }
        const lvl = sev > 0.9 && L.dense ? 0 : 1;
        rule((d, c, s) => (s === side && DERM_ROOT(d) === lv) ? {pt:lvl, lt:lvl, vp:L.vp === false ? 2 : 1} : null);
        st.rootVis.push({level:lv, side, kind:L.kind || 'comp'});
        if (L.pain !== false) st.painMap.push({level:lv, side});
      }
      if (L.saddle) { sign('Saddle anesthesia (S2 to S5)'); }
      if (L.bladder) sign(L.bladder);
    }
    else if (L.type === 'cord') cord(L, st, setM, setR, sign, rule);
    else if (L.type === 'nerve') {
      const sides = L.side === 'B' ? ['R', 'L'] : [L.side || 'R'];
      for (const side of sides) nerve(L.k, L.site, side, sev, st, setM, setR, rule, L);
    }
    else if (L.type === 'cordp') {   // brachial plexus cords and other multi-nerve lesions
      for (const k of L.nerves) for (const side of (L.side === 'B' ? ['R', 'L'] : [L.side || 'R'])) nerve(k, NERVES[k]?.sites?.[0]?.[0], side, sev, st, setM, setR, rule, L);
    }
    else if (L.type === 'plexus') plexus(L, st, setM, setR, sign, rule);
    else if (L.type === 'poly') poly(L, st, setM, setR, sign, rule);
    else if (L.type === 'cn') cranial(L, st, setM, setR, sign, rule);
    else if (L.type === 'brain') brain(L, st, setM, setR, sign, rule);
    else if (L.type === 'stem') stem(L, st, setM, setR, sign, rule);
    else if (L.type === 'nmj' && L.kind === 'botulism') { for (const m of Object.keys(MUSC)) for (const s of ['R', 'L']) { const d = MUSC[m]; const bulb = /VII|V$/.test(d.r[0]) || d.n === 'n_phr'; const arm = /^(C5|C6|C7|C8|T1)$/.test(d.r[0]); setM(m, s, bulb ? 1 : arm ? 3 : /^C[1-4]/.test(d.r[0]) ? 2 : 4); }
      for (const s of ['R', 'L']) for (const rk of ['biceps', 'brachiorad', 'triceps', 'finger', 'knee', 'ankle']) setR(rk, s, 1);
      for (const x of ['Descending symmetric flaccid paralysis: eyes and face first, then throat, arms, breathing, legs', 'Dilated, poorly reacting pupils, ptosis, double vision (unlike myasthenia, the pupils are involved)', 'Dry mouth, constipation, urinary retention (cholinergic autonomic block)', 'Alert, no fever, sensation normal', 'Vital capacity falls: same 20/30/40 rule as GBS']) sign(x); }
    else if (L.type === 'pat') pattern(L, st, setM, setR, sign, rule);
    else if (L.type === 'mnd') {   // ALS: upper AND lower motor neurons, sensation spared
      const sev = L.sev ?? 0.6;
      for (const [m, d] of Object.entries(MUSC)) for (const s of ['R', 'L']) {
        const r0 = d.r[0]; let g = 5; const hand = /inteross|digiti|pollicis|lumbrical/.test(m);
        if (/^(C5|C6|C7|C8|T1)$/.test(r0)) g = hand ? (s === 'R' ? 1 : 3) : (s === 'R' ? 3 : 4);
        else if (/^(L|S)/.test(r0)) g = s === 'R' ? 4 : 5; else if (r0 === 'XII' || r0 === 'X') g = 4; else if (d.n === 'n_phr') g = sev > 0.7 ? 3 : 4;
        if (g < 5) setM(m, s, g, 1);
      }
      for (const s of ['R', 'L']) { for (const rk of ['biceps', 'brachiorad', 'triceps', 'finger', 'knee', 'ankle', 'jaw']) setR(rk, s, 3); st.plantar[s] = s === 'R' ? 'up' : 'down'; st.umn[s] = 1; }
      for (const x of ['Wasted weak hand (split hand: thenar and first dorsal interosseous worse than hypothenar) with BRISK reflexes in the same limb', 'Fasciculations in the arms, thighs and tongue', 'Brisk jaw jerk, spastic dysarthria, emotional lability (pseudobulbar affect)', 'Sensation, eye movements and sphincters spared', 'Up-going plantar on the right; Hoffmann sign positive']) sign(x); }
    else if (L.type === 'nmj' && L.kind === 'lems') {   // Lambert-Eaton: presynaptic, proximal legs first, reflexes reduced but facilitate
      for (const m of Object.keys(MUSC)) for (const s of ['R', 'L']) { const d = MUSC[m]; const prox = /iliacus|psoas|glute|quadriceps|rectus femoris|vastus|adductor|deltoid|spinatus|biceps brachii|triceps/.test(m); if (prox) setM(m, s, /^(L|S)/.test(d.r[0]) ? 3 : 4); }
      for (const s of ['R', 'L']) for (const rk of ['biceps', 'brachiorad', 'triceps', 'finger', 'knee', 'ankle']) setR(rk, s, 1);
      for (const x of ['Proximal leg weakness first: trouble rising from a chair and climbing stairs', 'Reflexes reduced or absent, but they return briefly after 10 s of maximal contraction (post-exercise facilitation)', 'Autonomic: dry mouth, constipation, erectile dysfunction', 'Eye and bulbar muscles mild or spared (unlike myasthenia)']) sign(x); }
    else if (L.type === 'nmj' && L.kind === 'op') {   // organophosphate: cholinergic crisis, then intermediate syndrome
      for (const m of Object.keys(MUSC)) for (const s of ['R', 'L']) { const d = MUSC[m]; const neck = /sternocleid|longus|trapezius/.test(m); const prox = /deltoid|spinatus|iliacus|psoas|glute|quadriceps|rectus femoris|vastus|biceps brachii/.test(m); if (neck || d.n === 'n_phr') setM(m, s, 2); else if (prox) setM(m, s, 3); }
      for (const x of ['Muscarinic: pinpoint pupils, salivation, lacrimation, sweating, bronchorrhea and bronchospasm, bradycardia, vomiting, diarrhea (the "killer Bs": bradycardia, bronchorrhea, bronchospasm)', 'Nicotinic: fasciculations, then weakness and paralysis; tachycardia and hypertension can occur', 'Intermediate syndrome 24 to 96 h later: neck flexion, proximal limb and respiratory muscle weakness with cranial nerve palsies', 'Sensation normal']) sign(x); }
    else if (L.type === 'nmj' && L.kind === 'hpp') {   // hypokalaemic periodic paralysis: muscle membrane, not NMJ
      for (const m of Object.keys(MUSC)) for (const s of ['R', 'L']) { const d = MUSC[m]; if (/^(C5|C6|C7|C8|T1|L|S)/.test(d.r[0])) setM(m, s, /iliacus|psoas|glute|quadriceps|rectus femoris|vastus|deltoid|spinatus|biceps brachii|triceps/.test(m) ? 1 : 3); }
      for (const s of ['R', 'L']) for (const rk of ['biceps', 'brachiorad', 'triceps', 'finger', 'knee', 'ankle']) setR(rk, s, 0);
      for (const x of ['Flaccid weakness of all four limbs, proximal worse, waking up paralyzed after a carbohydrate-rich meal or rest after exercise', 'Reflexes reduced or absent during the attack', 'Face, swallowing and breathing usually spared; sensation normal', 'Serum potassium low during the attack (often 1.5 to 2.5 mEq/L); ECG U waves']) sign(x); }
    else if (L.type === 'nmj') { for (const m of Object.keys(MUSC)) for (const s of ['R', 'L']) { const d = MUSC[m]; const bulb = /VII|V$/.test(d.r[0]) || d.n === 'n_phr'; const prox = /deltoid|spinatus|iliacus|psoas|glute|biceps brachii|triceps|neck|longus colli|sternocleid|trapezius/.test(m); setM(m, s, bulb ? 3 : prox ? 3 : 4); }
      for (const x of ['Fatigable ptosis and diplopia', 'Bulbar weakness (dysarthria, dysphagia)', 'Neck flexion weakness (a marker of impending respiratory failure)', 'Reflexes and sensation normal']) sign(x); }
    if (L.signs) L.signs.forEach(sign);
  }
  for (const L of lesions) if (L.pw) ownPower(st, L.pw);
  for (const [r, o] of Object.entries(rv)) { const f = a => !a.length ? 2 : a.some(x => x < 2) ? Math.min(...a) : Math.max(...a); st.reflex[r] = {R:f(o.R), L:f(o.L)}; }
  // sensory function per skin point: worst of all rules
  st.sens = (d, c, s, dist) => { let o = {pt:2, lt:2, vp:2}; for (const f of st.sensRules) { const r = f(d, c, s, dist); if (r) for (const k of ['pt', 'lt', 'vp']) if (r[k] != null && r[k] < o[k]) o[k] = r[k]; } return o; };
  // plantar: upgoing with any UMN lesion affecting that leg (unless absent from total paralysis in shock)
  return st;
}
// ---------------- the patient's own grades ----------------
// A case whose exam text gives numbers ("Legs 2/5, arms 3/5") carries them on its first lesion: pw:{arms:3, legs:2}. They replace what the general
// pattern worked out, on the weak side only and in muscles that are weak already; all:1 also makes the named muscles weak where the pattern left them out.
const ARMR = /^(C5|C6|C7|C8|T1)$/, LEGR = /^(L|S)\d/;
const REGION = {sh:/deltoid|supraspinatus/, er:/spinatus|teres minor/, el:/biceps brachii|brachialis|brachioradialis/, et:/triceps brachii/, wx:/extensor carpi/, wr:/extensor carpi|extensor digitorum$|extensor indicis|extensor digiti minimi$|extensor pollicis/,
  fi:/flexor digitorum (superficialis|profundus)|flexor pollicis longus/, ha:/of hand|abductor pollicis brevis|adductor pollicis|opponens|flexor pollicis brevis|lumbrical/, hf:/psoas|iliacus/, ad:/adductor (longus|magnus|brevis|minimus)|gracilis|obturator externus/, kn:/rectus femoris|vastus/, kf:/biceps femoris|semitend|semimemb/,
  df:/tibialis anterior/, to:/extensor hallucis longus|extensor digitorum longus/, inv:/tibialis posterior/, pf:/gastrocnemius|soleus/};
function ownPower(st, pw) {
  const weak = s => Object.values(st.motor).some(o => o[s] < 5), sides = ['R', 'L'].filter(weak);
  for (const [k, g] of Object.entries(pw)) { if (k === 'all') continue; const re = REGION[k], rt = k === 'arms' ? ARMR : k === 'legs' ? LEGR : null;
    for (const [m, d] of Object.entries(MUSC)) if (rt ? rt.test(d.r[0]) : re.test(m) && !(k !== 'ha' && / of (hand|foot)$/.test(m))) for (const s of sides) { const o = st.motor[m]; if (o && o[s] < 5) o[s] = g; else if (pw.all && g < 5) (st.motor[m] ||= {R:5, L:5, umnR:0, umnL:0})[s] = g; } }
}
// ---------------- spinal cord syndromes ----------------
function cord(L, st, setM, setR, sign, rule) {
  const lvl = ri(L.level), syn = L.syn || 'complete', side = L.side || 'R', sev = L.sev ?? 1, heavy = syn === 'complete' || syn === 'anterior' || (syn === 'incomplete' && sev >= .6),   // heavy: enough of the cord is out for shock, breathing and bladder failure
    shock = st.phase === 'acute' && L.shock !== false && !L.lmn && (heavy || syn === 'brown' || syn === 'conus'), bot = L.to ? ri(L.to) : 99;
  const below = r => { const i = ri(r); return i > lvl && i <= bot; };
  const atLevel = r => ri(r) === lvl;
  st.cordVis = {level:L.level, syn, side, to:L.to}; if (shock && heavy) st.spinalShock = 1;
  const umnRx = (sides) => { for (const s of sides) { for (const [rk, rd] of Object.entries(REFLEX)) if (below(rd.roots[0]) && !['abd', 'crem', 'anal', 'bc', 'plantar'].includes(rk)) setR(rk, s, shock || L.lmn ? 0 : 3); st.plantar[s] = shock || L.lmn ? 'mute' : 'up'; if (!L.lmn) st.umn[s] = 1; } };
  const upper = m => ['C5', 'C6', 'C7', 'C8', 'T1'].includes(MUSC[m].r[0]);
  for (const [m, d] of Object.entries(MUSC)) {
    const r0 = d.r[0]; if (!ROOTS.includes(r0)) continue;
    for (const s of ['R', 'L']) {
      let g = 5;
      if (syn === 'complete') g = below(r0) ? 0 : atLevel(r0) ? 4 : 5;   // the level is the lowest segment that still works
      else if (syn === 'incomplete') g = below(r0) ? Math.round(5 - 4 * sev) : atLevel(r0) ? 4 : 5;
      else if (syn === 'central') g = below(r0) || atLevel(r0) ? (upper(m) ? (/inteross|digiti|pollicis|lumbrical|digitorum|carpi/.test(m) ? 1 : 2) : 4) : 5;
      else if (syn === 'anterior') g = below(r0) ? 0 : atLevel(r0) ? 4 : 5;
      else if (syn === 'brown') g = s === side && below(r0) ? 1 : s === side && atLevel(r0) ? 2 : 5;
      else if (syn === 'posterior') g = 5;
      else if (syn === 'syrinx') g = (atLevel(r0) || (below(r0) && ['C8', 'T1'].includes(r0))) && upper(m) && /inteross|digiti|pollicis|lumbrical/.test(m) ? 3 : 5;
      else if (syn === 'scd') g = ['L2', 'L3', 'L4', 'L5', 'S1', 'S2'].includes(r0) ? 4 : 5;
      else if (syn === 'conus') g = ['S1', 'S2', 'S3', 'S4'].includes(r0) ? 3 : 5;
      if (g < 5) setM(m, s, g, !['syrinx', 'conus'].includes(syn) && !atLevel(r0) && !L.lmn);
    }
  }
  if (syn === 'complete' || syn === 'incomplete' || syn === 'anterior') {
    const keepLt = syn === 'anterior', inc = syn === 'incomplete';
    rule((d, c, s) => isFace(d) ? null : below(DERM_ROOT(d)) ? {pt:inc ? (L.sacral ? (['S3', 'S4'].includes(DERM_ROOT(d)) ? 1 : 0) : 1) : 0, lt:keepLt ? 2 : inc ? 1 : 0, vp:keepLt ? 2 : inc ? 1 : 0} : null);
    umnRx(['R', 'L']);
    if (syn === 'complete') { sign('No sacral sparing: no S4-5 sensation, no anal squeeze (ASIA A)'); }
    if (inc && L.sacral) sign('Sacral sparing: perianal sensation preserved (incomplete injury, better prognosis)');
    if (syn === 'anterior') sign('Dorsal columns spared: vibration and joint position intact below the level');
  }
  if (syn === 'central') {
    rule((d, c, s) => { const r = DERM_ROOT(d); return (ri(r) >= lvl && ri(r) <= ri('T1')) ? {pt:1, lt:2, vp:2} : null; });
    for (const s of ['R', 'L']) { st.plantar[s] = shock ? 'mute' : 'up'; for (const rk of ['knee', 'ankle']) setR(rk, s, shock ? 1 : 3); for (const rk of ['biceps', 'triceps', 'brachiorad']) setR(rk, s, 1); }
    sign('Arms much weaker than legs, hands worst'); sign('Sacral sparing; usually after hyperextension in an older neck with spondylosis');
  }
  if (syn === 'brown') {
    const oth = other(side);
    rule((d, c, s) => { if (isFace(d)) return null; const r = DERM_ROOT(d), i = ri(r);
      if (s === side && i > lvl) return {vp:0, lt:1};
      if (s === side && i === lvl) return {pt:0, lt:0, vp:0};
      if (s === oth && i >= lvl + 2) return {pt:0};
      return null; });
    umnRx([side]); sign('Same side: weakness and loss of vibration/position below the lesion'); sign('Opposite side: pain and temperature lost from 1 to 2 levels below');
    if (lvl <= ri('T1')) sign('Horner syndrome on the side of the lesion (descending sympathetic fibers)');
  }
  if (syn === 'posterior') { rule((d, c, s) => !isFace(d) && ri(DERM_ROOT(d)) > lvl ? {vp:0, lt:1} : null); sign('Romberg positive: sensory ataxia, worse in the dark'); sign('Power normal'); }
  if (syn === 'syrinx') {
    rule((d, c, s) => { const i = ri(DERM_ROOT(d)); return !isFace(d) && i >= lvl && i <= bot ? {pt:0} : null; });
    sign('Cape-like ("suspended") loss of pain and temperature, light touch preserved (dissociated sensory loss)'); sign('Painless burns and wasting of the small hand muscles');
    for (const s of ['R', 'L']) for (const rk of ['biceps', 'brachiorad', 'triceps']) setR(rk, s, 1);
  }
  if (syn === 'scd') {
    rule((d, c, s, dist) => dist >= 128 ? {vp:dist > 200 ? 0 : 1, lt:dist > 220 ? 1 : 2} : dist > 0 && dist > 110 ? {vp:1} : null);
    for (const s of ['R', 'L']) { setR('ankle', s, 0); setR('knee', s, 3); st.plantar[s] = 'up'; }
    sign('Romberg positive'); sign('Absent ankle jerks with up-going plantars (dorsal columns + corticospinal tracts + neuropathy)');
  }
  if (syn === 'conus') {
    rule((d) => ['S3', 'S4'].includes(DERM_ROOT(d)) ? {pt:0, lt:0, vp:0} : null);
    for (const s of ['R', 'L']) { setR('ankle', s, 1); setR('anal', s, 0); setR('bc', s, 0); st.plantar[s] = 'down'; }
    sign('Early, symmetric bladder and bowel failure with saddle anesthesia'); sign('Leg weakness mild; mixed upper and lower motor neuron signs');
  }
  // autonomic and breathing consequences of the level
  if (['complete', 'incomplete', 'anterior', 'central'].includes(syn)) {
    const acute = st.phase === 'acute', full = syn === 'complete';
    if (lvl <= ri('C4') && heavy) sign(full ? 'Diaphragm weak or paralyzed (C3-5): ventilatory failure, needs early intubation' : 'Close to the diaphragm roots (C3-5): follow the vital capacity');
    else if (lvl <= ri('T1') && heavy) sign(acute ? 'Intercostals paralyzed: paradoxical breathing, VC falls; watch for fatigue in the first days' : 'Intercostals paralyzed: weak cough, chest infections');
    if (lvl <= ri('T6') && shock) sign(full ? 'Neurogenic shock: hypotension with bradycardia, warm dry skin (loss of sympathetic outflow T1-L2)' : 'Watch for low blood pressure with a slow pulse (neurogenic shock)');
    if (lvl <= ri('T6') && !acute && heavy) sign('Risk of autonomic dysreflexia (lesion at or above T6)');
    if (shock) sign('Spinal shock: flaccid, areflexic, absent bulbocavernosus reflex below the lesion');
    if (heavy) sign(acute ? 'Urinary retention: catheterize' : 'Bladder does not empty by itself: regular catheters'); else if (syn === 'central' || sev >= .35) sign('Bladder: urgency, hesitancy or incomplete emptying; scan it after voiding');
    if (full && acute && lvl <= ri('T12')) sign('Priapism can occur in men with a complete injury');
    for (const s of ['R', 'L']) { setR('anal', s, syn === 'complete' || syn === 'anterior' ? (shock ? 0 : 3) : L.lmn ? 0 : 2); setR('bc', s, shock || L.lmn ? 0 : heavy ? 3 : 2); }
  }
}
// ---------------- peripheral nerve ----------------
function siteIdx(k, site) { const s = NERVES[k]?.sites?.map(x => x[0]) || []; return s.indexOf(site); }
const ORDER = {n_rad:['ax', 'spiral', 'elbow', 'pin'], n_med:['elbow', 'ain', 'wrist'], n_uln:['elbow', 'wrist'], n_sci:['thigh', 'knee', 'dfn', 'sfn', 'ankle'], n_tib:['knee', 'ankle'], n_cfn:['dfn', 'sfn'], n_pin:['elbow', 'pin']};
function nerve(k, site, side, sev, st, setM, setR, rule, L) {
  const fam = family(k), ord = ORDER[k], si = ord ? ord.indexOf(site) : -1;
  const g = sev >= 0.95 ? 0 : sev > 0.7 ? 1 : sev > 0.45 ? 3 : 4, gs = sev >= 0.95 ? 0 : sev > 0.6 ? 1 : 1;
  const hit = new Set();
  for (const [m, d] of Object.entries(MUSC)) {
    if (!fam.has(d.n)) continue;
    if (ord && si >= 0) { const mi = ord.indexOf(d.s); if (mi >= 0 && mi < si) continue; if (mi < 0 && d.s === 'thigh' && site !== 'thigh') continue; }
    if (L.spare && L.spare.includes(m)) continue;
    setM(m, side, g); hit.add(m);
  }
  for (const [rk, rd] of Object.entries(REFLEX)) if (rd.part && hit.has(rd.part)) setR(rk, side, sev > 0.6 ? 0 : 1);
  // sensory fields
  const fields = new Set();
  for (const f of fam) for (const c of (NERVES[f]?.sens || [])) {
    const from = NERVES[f]?.sensFrom?.[c];
    if (from && ord && ord.indexOf(from) >= 0 && si >= 0 && ord.indexOf(from) < si) continue;
    fields.add(c);
  }
  if (L.sensOnly) for (const c of L.sensOnly) fields.add(c);
  if (L.noSens) fields.clear();   // pure motor lesions (multifocal motor neuropathy, motor branches)
  if (fields.size) {
    const lvl = sev >= 0.95 ? 0 : 1;
    st.sensRules.push((d, c, s) => s === side && fields.has(c) ? {pt:lvl, lt:lvl, vp:L.kind === 'demy' ? 1 : lvl} : null);
    st.fieldsHit = (st.fieldsHit || []).concat([...fields].map(f => [f, side]));
  }
  st.nerveVis.push({k, site, side, sev, kind:L.kind || (sev >= 0.95 ? 'cut' : 'comp'), u:L.u, spare:L.spare});
}
// ---------------- brachial / lumbosacral plexus ----------------
const PLEX = {upper:['C5', 'C6'], middle:['C7'], lower:['C8', 'T1'], pan:['C5', 'C6', 'C7', 'C8', 'T1'], lumbar:['L2', 'L3', 'L4'], sacral:['L5', 'S1', 'S2']};
function plexus(L, st, setM, setR, sign, rule) {
  const roots = L.roots || PLEX[L.part], side = L.side || 'R', sev = L.sev ?? 1, pre = L.avulsion;
  const plexusNerves = /^(n_(musc|ax|rad|pin|med|ain|med1|uln|ss|td|ssc|lp|mp|mcf|mca|fem|obt|sci|tib|cfn|dfn|sfn|sgl|igl|mpl|lpl|saph|lfcn|pud))|bp_ut|sp_/;
  for (const [m, d] of Object.entries(MUSC)) {
    const preOnly = d.n === 'n_lt' || d.n === 'n_ds';     // branches from the roots themselves: only hit by root avulsion
    if (!plexusNerves.test(d.n) && !(pre && preOnly)) continue;
    let w = 0, tot = 0; d.r.forEach((r, i) => { const wt = i === 0 ? 2 : 1; tot += wt; if (roots.includes(r)) w += wt; });
    if (!w) continue; const frac = w / tot; setM(m, side, clamp(Math.round(5 - 5 * frac * sev - (frac > 0.6 ? 0.5 : 0)), 0, 5));
  }
  for (const [rk, rd] of Object.entries(REFLEX)) if (roots.includes(rd.roots[0]) && !['abd', 'crem', 'anal', 'bc', 'plantar', 'jaw'].includes(rk)) setR(rk, side, sev > 0.7 ? 0 : 1);
  rule((d, c, s, dist) => s === side && roots.includes(DERM_ROOT(d)) && (dist > 0) ? {pt:sev > 0.8 ? 0 : 1, lt:sev > 0.8 ? 0 : 1, vp:1} : null);
  if (pre && roots.includes('T1')) sign('Horner syndrome (T1 root avulsion: preganglionic, poor prognosis)');
  if (pre) sign('Root avulsion: ' + (roots.includes('C5') ? 'serratus and rhomboids weak too, and ' : '') + 'sensory nerve action potentials are preserved despite numbness (lesion proximal to the ganglion)');
  st.plexVis = {roots, side, part:L.part};
}
// ---------------- polyneuropathies ----------------
function poly(L, st, setM, setR, sign, rule) {
  const sev = L.sev ?? 0.6, kind = L.kind;
  if (kind === 'length' || kind === 'cip') {
    const cutL = 1 - 0.45 * sev, cutA = 1 - 0.3 * sev;
    rule((d, c, s, dist) => { if (dist >= 128) { const t = (dist - 128) / 127; if (t > cutL) return {pt:t > cutL + 0.15 ? 0 : 1, lt:1, vp:0}; } else if (dist > 0 && sev > 0.5) { const t = dist / 127; if (t > cutA) return {pt:1, lt:1, vp:1}; } return null; });
    for (const s of ['R', 'L']) { setR('ankle', s, 0); if (sev > 0.6) setR('knee', s, 1); }
    for (const [m, d] of Object.entries(MUSC)) if (['ankle', 'dfn'].includes(d.s) && (d.s === 'ankle' || sev > 0.5)) for (const s of ['R', 'L']) setM(m, s, kind === 'cip' ? 2 : d.s === 'ankle' ? 3 : 4);
    if (kind === 'cip') { for (const [m, d] of Object.entries(MUSC)) if (/wrist|pin/.test(d.s)) for (const s of ['R', 'L']) setM(m, s, 3); sign('Failure to wean from the ventilator; distal flaccid weakness with reduced reflexes'); sign('Face usually spared'); }
    else sign('Stocking (and later glove) loss: vibration first, ankle jerks absent');
  }
  if (kind === 'cidp') {
    for (const [m, d] of Object.entries(MUSC)) { const r0 = d.r[0]; const distal = /^(ankle|dfn|sfn|wrist|pin)$/.test(d.s) || /inteross|digiti|pollicis|hallucis|digitorum brevis/.test(m); const prox = /deltoid|spinatus|iliacus|psoas|glute|quadriceps|rectus femoris|vastus|biceps brachii/.test(m);
      if (/^(C5|C6|C7|C8|T1|L|S)/.test(r0) && (distal || prox)) for (const s of ['R', 'L']) setM(m, s, sev > 0.6 ? 3 : 4); }
    for (const s of ['R', 'L']) for (const rk of ['biceps', 'brachiorad', 'triceps', 'finger', 'knee', 'ankle']) setR(rk, s, 0);
    rule((d, c, s, dist) => (dist >= 128 && (dist - 128) / 127 > 0.55) || (dist > 0 && dist < 128 && dist / 127 > 0.7) ? {vp:0, lt:1, pt:1} : null);
    for (const x of ['Symmetric weakness of BOTH proximal and distal muscles, progressing for more than 8 weeks', 'Areflexia everywhere', 'Large-fiber sensory loss: vibration and joint position, sensory ataxia, Romberg positive', 'Nerve conduction: demyelination (slow velocities, conduction block); CSF protein high']) sign(x);
  }
  if (kind === 'gbs' || kind === 'mfs') {
    const legs = kind === 'mfs' ? 5 : Math.round(5 - 4.6 * sev), arms = kind === 'mfs' ? 5 : Math.round(5 - 4.6 * clamp((sev - 0.2) / 0.8, 0, 1));
    for (const [m, d] of Object.entries(MUSC)) {
      const r0 = d.r[0]; let g = 5;
      if (/^(L|S)/.test(r0)) g = legs; else if (/^(C5|C6|C7|C8|T1)$/.test(r0)) g = arms; else if (/^(T)/.test(r0)) g = Math.round((legs + arms) / 2);
      else if (r0 === 'VII') g = sev > 0.55 ? 2 : 5; else if (d.n === 'n_phr') g = sev > 0.7 ? 2 : sev > 0.5 ? 4 : 5; else if (/C[1-4]/.test(r0)) g = sev > 0.6 ? 3 : 5;
      if (g < 5) for (const s of ['R', 'L']) setM(m, s, clamp(g, 0, 5));
    }
    for (const s of ['R', 'L']) for (const rk of ['biceps', 'brachiorad', 'triceps', 'finger', 'knee', 'ankle']) setR(rk, s, kind === 'mfs' || sev > 0.3 ? 0 : 1);
    rule((d, c, s, dist) => (dist >= 128 && (dist - 128) / 127 > 0.7) || (dist > 0 && dist < 128 && dist / 127 > 0.8) ? {vp:1, lt:sev > 0.5 ? 1 : 2} : null);
    if (kind === 'mfs') { sign('Ophthalmoplegia, ataxia and areflexia (anti-GQ1b)'); }
    else {
      sign('Ascending, symmetric, flaccid weakness with absent reflexes'); sign('Sensory symptoms mild; back and limb pain common');
      if (sev > 0.5) sign('Bilateral facial weakness'); if (sev > 0.6) sign('Bulbar weakness: watch secretions and swallow');
      if (sev > 0.6) sign('Autonomic instability: swings in BP and HR, arrhythmia'); if (sev > 0.65) sign('Falling vital capacity: 20/30/40 rule (VC < 20 mL/kg, NIF weaker than -30, PEF/MEP < 40) means intubate');
    }
  }
}
// ---------------- generic weakness pattern (muscle, metabolic, toxic, anterior horn, functional) ----------------
// w: grades by region: prox (shoulder and hip girdle), dist (hands and feet), arms, legs, neck, bulb (face, jaw, tongue), resp (diaphragm),
// and RA, LA, RL, LL for one limb. rx: grade for all limb reflexes (or {reflex:grade}); rxSide limits it to one side. sens: {pt,lt,vp} everywhere
// below the face (sensFace: true includes the face). umn: mark weakness as upper motor neuron.
const PROX = /deltoid|spinatus|subscap|teres|iliacus|psoas|glute|biceps brachii|triceps|neck|longus colli|sternocleid|trapezius|adductor (longus|brevis|magnus)|rectus femoris|vastus|sartorius|pectineus|rhomboid|serratus|latissimus|pectoralis/;
const DIST = /inteross|digiti|pollicis|hallucis|digitorum|lumbrical|carpi|tibialis|fibularis|gastrocnemius|soleus|extensor indicis|supinator|pronator|palmaris|plantaris|flexor accessorius/;
function pattern(L, st, setM, setR, sign, rule) {
  const w = L.w || {}, sides = L.side && L.side !== 'B' ? [L.side] : ['R', 'L'];
  for (const [m, d] of Object.entries(MUSC)) for (const s of sides) {
    const r0 = d.r[0], arm = /^(C5|C6|C7|C8|T1)$/.test(r0), leg = /^(L|S)/.test(r0) && d.n !== 'n_pud';
    const gs = [];
    if (w.prox != null && PROX.test(m)) gs.push(w.prox); if (w.dist != null && DIST.test(m)) gs.push(w.dist);
    if (w.arms != null && arm) gs.push(w.arms); if (w.legs != null && leg) gs.push(w.legs);
    if (w.neck != null && /sternocleid|trapezius|longus colli|neck/.test(m)) gs.push(w.neck);
    if (w.bulb != null && /^(VII|V|XII|X)$/.test(r0)) gs.push(w.bulb); if (w.resp != null && d.n === 'n_phr') gs.push(w.resp);
    const lim = (arm ? 'A' : leg ? 'L' : ''); if (lim && w[s + lim] != null) gs.push(w[s + lim]);
    if (gs.length) setM(m, s, Math.min(...gs), L.umn);
  }
  const RXL = ['biceps', 'brachiorad', 'triceps', 'finger', 'knee', 'ankle'];
  const rs = L.rxSide ? [L.rxSide] : ['R', 'L'];
  if (typeof L.rx === 'number') for (const s of rs) for (const rk of RXL) setR(rk, s, L.rx);
  else if (L.rx) for (const s of rs) for (const [rk, g] of Object.entries(L.rx)) setR(rk, s, g);
  if (L.plantar) for (const s of rs) { st.plantar[s] = L.plantar; if (L.plantar === 'up') st.umn[s] = 1; }
  if (L.sensDist) { const q = L.sensDist; rule((d, c, s, dist) => (dist >= 128 ? (dist - 128) / 127 > q.leg : dist > 0 && dist / 127 > (q.arm ?? 2)) ? q.v : null); }
  if (L.sens) rule((d, c, s) => (L.sensFace || !isFace(d)) && (!L.sensSide || s === L.sensSide) ? L.sens : null);
}
// ---------------- cranial nerves ----------------
function cranial(L, st, setM, setR, sign, rule) {
  const side = L.side || 'R', n = L.cn;
  if (n === 7) {
    for (const [m, d] of Object.entries(MUSC)) if (d.r[0] === 'VII') { if (L.umn && /frontalis|corrugator|procerus|orbital part|occipitalis|temporoparietalis/.test(m)) continue; setM(m, side, L.umn ? 3 : 1); }
    if (L.umn) sign('Forehead spared (bilateral cortical supply to the upper face): upper motor neuron facial weakness');
    else { sign('Whole half of the face weak including the forehead (lower motor neuron): Bell palsy pattern'); sign('Cannot close the eye: protect the cornea'); sign('Hyperacusis and loss of taste on the front of the tongue'); }
    st.face[side] = L.umn ? 'umn' : 'lmn';
  }
  if (n === 5 && L.tn) { sign('Seconds-long electric-shock pains in V2 or V3, triggered by light touch, chewing, talking, brushing teeth or wind'); sign('Examination NORMAL between attacks: sensation, corneal reflex and chewing intact (a deficit suggests a secondary cause such as MS or a tumor)'); st.painMap.push({level:'V' + (L.div || 2), side}); return; }
  if (n === 5) { rule((d, c, s) => s === side && isFace(d) ? {pt:0, lt:0, vp:1} : null); for (const [m, d] of Object.entries(MUSC)) if (d.r[0] === 'V') setM(m, side, 2); sign('Corneal reflex absent on that side (afferent)'); sign('Jaw deviates toward the weak side on opening'); }
  if (n === 11) { for (const m of ['descending part of trapezius', 'transverse part of trapezius', 'ascending part of trapezius', 'sternocleidomastoid']) setM(m, side, 2); sign('Shoulder droops; weak shrug; weak head turn to the opposite side'); }
  if (n === 3) sign(L.pupil === false ? 'Eye down and out with ptosis; PUPIL SPARED (microvascular: diabetes, hypertension)' : 'Eye down and out, ptosis, FIXED DILATED PUPIL: compressive (posterior communicating aneurysm or uncal herniation) until proven otherwise');
  if (n === 6) sign('Cannot abduct the eye; horizontal double vision worse looking to that side');
  if (n === 4) sign('Vertical double vision, worse looking down and in; head tilts away from the lesion');
  if (n === 12) sign('Tongue deviates toward the weak side');
  if (n === 10) sign(L.rln ? 'Hoarse voice, weak cough, aspiration risk (recurrent laryngeal nerve)' : 'Uvula deviates away from the weak side, nasal speech, dysphagia');
}
// ---------------- brain (upper motor neuron) and brainstem ----------------
function brain(L, st, setM, setR, sign, rule) {
  const side = L.side || 'R';   // body side affected
  if (L.motor === false) { rule((d, c, s) => s === side ? {lt:1, vp:1, pt:L.pt ?? 0} : null); sign('Pure sensory stroke: all modalities reduced on the face, arm and leg of one side; power, reflexes and plantar normal'); return; }
  for (const [m, d] of Object.entries(MUSC)) {
    const r0 = d.r[0]; let g = 5;
    if (/^(C5|C6|C7|C8|T1)$/.test(r0)) g = /triceps|extensor|supinator|deltoid|inteross|digiti|pollicis/.test(m) ? 1 : 2;
    else if (/^(L|S)/.test(r0)) g = L.pattern === 'aca' ? 1 : /tibialis anterior|extensor|glute|iliacus|psoas|biceps femoris|semi/.test(m) ? 3 : 4;
    else if (r0 === 'VII' && !/frontalis|corrugator|procerus|orbital part|occipitalis|temporoparietalis/.test(m)) g = 3;
    if (L.pattern === 'aca' && /^(C5|C6|C7|C8|T1)$/.test(r0)) g = 4;
    if (g < 5) setM(m, side, g, 1);
  }
  for (const rk of ['biceps', 'brachiorad', 'triceps', 'finger', 'knee', 'ankle']) setR(rk, side, st.phase === 'acute' ? 2 : 3);
  setR('abd', side, 0); st.plantar[side] = 'up'; st.umn[side] = 1; st.face[side] = 'umn';
  if (L.sensory !== false) rule((d, c, s) => s === side ? {lt:1, vp:1, pt:1} : null);
  sign('Upper motor neuron pattern: pyramidal weakness (arm extensors and leg flexors weakest), forehead spared, Babinski up-going');
}
function stem(L, st, setM, setR, sign, rule) {
  const side = L.side || 'R', oth = other(side);
  if (L.kind === 'wallenberg') {
    rule((d, c, s) => (s === side && isFace(d)) ? {pt:0} : (s === oth && !isFace(d)) ? {pt:0} : null);
    for (const x of ['Ipsilateral face: pain and temperature lost (spinal trigeminal nucleus)', 'Contralateral body: pain and temperature lost (spinothalamic tract)', 'Ipsilateral Horner syndrome', 'Dysphagia, hoarseness, absent gag (nucleus ambiguus IX, X)', 'Vertigo, nystagmus, ipsilateral ataxia', 'Power normal (pyramids are medial)']) sign(x);
  }
  if (L.kind === 'weber') { brain({side:oth, sensory:false}, st, setM, setR, sign, rule); sign('Ipsilateral oculomotor palsy (eye down and out, dilated pupil) with contralateral hemiparesis'); }
}
// ---------------- text helpers ----------------
export const GRADE = ['0 no contraction', '1 flicker', '2 moves with gravity removed', '3 against gravity', '4 against some resistance', '5 normal'];
export const RXTXT = ['0 absent', '1+ reduced (needs reinforcement)', '2+ normal', '3+ brisk, spreads', '4+ clonus'];
export function rxText(g) { return ['Absent (0)', 'Reduced (1+)', 'Normal (2+)', 'Brisk (3+)', 'Clonus (4+)'][g]; }
export function sensWord(v, mod) {
  if (v === 2) return mod === 'vp' ? 'Normal: feels the buzz and stops it the moment you damp it' : mod === 'lt' ? 'Normal: feels the cotton, same as the other side' : 'Normal: sharp, same as the other side';
  if (v === 1) return mod === 'vp' ? 'Reduced: buzz felt briefly or only as touch' : mod === 'lt' ? 'Reduced: feels it, but less than elsewhere' : 'Reduced: dull, not as sharp as the other side';
  return mod === 'vp' ? 'Absent: no vibration felt' : mod === 'lt' ? 'Absent: does not feel the cotton' : 'Absent: cannot feel the pin (or cannot tell sharp from blunt)';
}
