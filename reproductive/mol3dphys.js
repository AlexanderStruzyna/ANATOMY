// Physiology scenes built from several real structures in one membrane (engine: mol3dreal.js; structures: tools/mol3d/specs.py).
// 'ap': the ventricular action potential, channel by channel, with a live voltage trace and the EKG underneath.
import {realScene, ION, win, clamp} from './mol3dreal.js?v=1111';
const over = (c, o, dy) => o && o.visible ? o.position.clone().add(c.V(0, dy, 0)) : null;

// ---- one beat on a 0..1 clock (ventricular muscle cell) ----
const PH = {rest: [0, .12], p0: [.12, .2], p1: [.2, .26], p2: [.26, .55], p3: [.55, .8]};
const lerp = (a, b, k) => a + (b - a) * clamp(k);
function volts(u) {   // membrane potential in mV
  if (u < .12) return -90; if (u < .15) return lerp(-90, 32, (u - .12) / .03); if (u < .2) return lerp(32, 28, (u - .15) / .05);
  if (u < .26) return lerp(28, 8, (u - .2) / .06); if (u < .55) return lerp(8, -8, (u - .26) / .29);
  if (u < .8) { const k = (u - .55) / .25; return lerp(-8, -90, k * k * (3 - 2 * k)); } return -90;
}
function ekg(u) {   // lead II-like trace, arbitrary units; the P wave belongs to the atria and comes before
  const g = (c, w, h) => h * Math.exp(-((u - c) ** 2) / (2 * w * w));
  return g(.045, .014, .12) - g(.118, .004, .12) + g(.135, .006, 1) - g(.153, .005, .22) + g(.68, .045, .3);
}
// which part of the beat a step plays: single-phase steps loop inside their own window
const WIN = {1: [0, .12], 2: [.1, .22], 3: [.2, .56], 4: [.53, .86]};
const eff = (step, u) => WIN[step] ? WIN[step][0] + u * (WIN[step][1] - WIN[step][0]) : u;

function hud(el, {step, u}) {
  if (step >= 7) { if (el.dataset.k) { el.innerHTML = ''; delete el.dataset.k; } return; }   // the drug steps need the room for labels
  const W = 300, H = 176, x = v => 14 + v * (W - 24), yv = v => 86 - (v + 95) * .56, ye = v => 152 - v * 40;
  if (el.dataset.k !== 'ap') { el.dataset.k = 'ap';
    let a = '', e = ''; for (let i = 0; i <= 300; i++) { const v = i / 300; a += (i ? 'L' : 'M') + x(v).toFixed(1) + ' ' + yv(volts(v)).toFixed(1); e += (i ? 'L' : 'M') + x(v).toFixed(1) + ' ' + ye(ekg(v)).toFixed(1); }
    const tag = (t, v, y, c = '#cfd8e6') => `<text x="${x(v)}" y="${y}" fill="${c}" font-size="10" font-weight="700" text-anchor="middle">${t}</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" font-family="system-ui,sans-serif">
      <text x="8" y="13" fill="#c9a0ff" font-size="10.5" font-weight="700">Ventricular cell voltage (mV)</text><text x="8" y="112" fill="#c9a0ff" font-size="10.5" font-weight="700">EKG (surface)</text>
      <line x1="14" x2="${W - 10}" y1="${yv(0)}" y2="${yv(0)}" stroke="#44506a" stroke-dasharray="3 3"/><text x="${W - 8}" y="${yv(0) - 2}" fill="#7f8aa3" font-size="8.5" text-anchor="end">0</text><text x="${W - 8}" y="${yv(-90) - 2}" fill="#7f8aa3" font-size="8.5" text-anchor="end">−90</text>
      <rect class="band" y="16" height="${H - 22}" fill="#c9a0ff" opacity=".13"/>
      <path d="${a}" fill="none" stroke="#ffd27a" stroke-width="2"/><path d="${e}" fill="none" stroke="#7fe0a0" stroke-width="1.8"/>
      ${tag('4', .06, 80)}${tag('0', .125, 40)}${tag('1', .235, 24)}${tag('2', .4, 30)}${tag('3', .7, 52)}${tag('4', .9, 80)}
      ${tag('P', .045, 138, '#7fe0a0')}${tag('QRS', .135, 124, '#7fe0a0')}${tag('ST', .38, 146, '#7fe0a0')}${tag('T', .68, 134, '#7fe0a0')}
      <line x1="${x(.118)}" x2="${x(.79)}" y1="168" y2="168" stroke="#7fe0a0" stroke-width="1.2"/><text x="${x(.45)}" y="165" fill="#7fe0a0" font-size="8.5" text-anchor="middle">QT interval = how long the cells stay depolarized</text>
      <line class="cur" y1="16" y2="${H - 6}" stroke="#fff" stroke-width="1.4"/><circle class="dot" r="3.4" fill="#fff"/><circle class="dot2" r="3" fill="#fff"/></svg>`; }
  const v = eff(step, u), q = s => el.querySelector(s), X = x(v);
  q('.cur').setAttribute('x1', X); q('.cur').setAttribute('x2', X); q('.dot').setAttribute('cx', X); q('.dot').setAttribute('cy', yv(volts(v))); q('.dot2').setAttribute('cx', X); q('.dot2').setAttribute('cy', ye(ekg(v)));
  const w = WIN[step], b = q('.band'); b.style.display = w ? '' : 'none'; if (w) { b.setAttribute('x', x(w[0])); b.setAttribute('width', x(w[1]) - x(w[0])); }
}

const NAV = 'Sodium channel (Nav1.5)', CAV = 'Calcium channel (L-type)', KV = 'Potassium channel (hERG)';
export const AP = realScene({id: 'ap', title: 'The cardiac action potential and the EKG: three real channels, one heartbeat', file: 'ap', v: 260,
  scale: 'Real structures from the Protein Data Bank: Nav1.5 (6UZ0), the L-type calcium channel pore (6JPA) and hERG (5VA1), side by side in one membrane. In a real cell they are much further apart. One beat lasts about 0.3 s; slowed about 50 times.',
  cam: {pos: [8, 75, 420], at: [8, -12, 0]}, rainbow: [], lipidBox: {x: [-215, 235], z: [-70, 62]},
  env: [{col: ION.Na, r: 1.6, n: 110, y: [48, 130], x: [-230, 240]}, {col: ION.Ca, r: 1.7, n: 26, y: [48, 130], x: [-230, 240]}, {col: ION.K, r: 1.9, n: 110, y: [-150, -70], x: [-230, 240]}],
  about: {what: 'The action potential is the voltage change across a heart muscle cell\'s membrane during one beat: about −90 mV at rest, +30 mV at the peak, and back in about 0.3 seconds. It is made by ion channels opening and closing in a fixed order.',
    where: 'Every working heart muscle cell. Three of the main channels are shown: the sodium channel Nav1.5, the L-type calcium channel and the potassium channel hERG. Others (the resting channel Kir2.1, the transient outward channel, the slow potassium channel KCNQ1) are named in the text.',
    why: 'The upstroke spreads the beat from cell to cell. The long plateau lets calcium in to trigger contraction and makes the cell unexcitable long enough to prevent a second, premature beat. The EKG is the sum of these voltages across the whole heart.',
    how: 'Na⁺ and Ca²⁺ are high outside the cell and K⁺ is high inside (kept that way by the Na⁺/K⁺ pump). Whichever channel is open pulls the voltage toward its own ion: Na⁺ and Ca²⁺ entering make the inside positive; K⁺ leaving makes it negative again.',
    wrong: 'Sodium channel faults slow conduction (wide QRS, Brugada syndrome). Too little hERG current, from genes or drugs, delays repolarization: long QT and torsades de pointes. Potassium, calcium and magnesium levels shift every phase.',
    drugs: 'Class I block the sodium channel (lidocaine, flecainide, procainamide). Class II are beta blockers. Class III block potassium channels (amiodarone, sotalol, dofetilide). Class IV block the calcium channel (verapamil, diltiazem).'},
  labels: [{t: 'Sodium channel (Nav1.5)', a: NAV, p: 0, s: [0, 1, 2, 5, 6, 7]}, {t: 'Calcium channel (L-type)', a: CAV, p: 1, s: [0, 1, 3, 5, 6, 7]}, {t: 'Potassium channel (hERG)', a: KV, p: 2, s: [0, 1, 4, 5, 6, 7]},
    {t: 'Outside the cell: Na⁺ 140, Ca²⁺ 1.2, K⁺ 4', at: [-170, 78, 60], s: [0, 1]}, {t: 'Inside the cell: K⁺ 140, Na⁺ 10', at: [-170, -100, 60], s: [0, 1]},
    {t: 'Na⁺ in', at: (c, S) => over(c, S.na[0], 4), s: [2, 5, 6]}, {t: 'Ca²⁺ in', at: (c, S) => over(c, S.ca[0], 4), s: [3, 5, 6]}, {t: 'K⁺ out', at: (c, S) => over(c, S.k[0], 4), s: [4, 5, 6]},
    {t: 'Flecainide (class I)', at: (c, S) => over(c, S.dNa, 7), s: [7, 8]}, {t: 'Verapamil (class IV)', at: (c, S) => over(c, S.dCa, 7), s: [7, 8]}, {t: 'Class III drugs and QT-prolonging drugs bind here', at: (c, S) => S.kp.clone().add(c.V(0, 6, 0)), s: [7, 8]}],
  steps: [
    {t: 'Three channels, one membrane', loop: 0, d: 'A patch of the membrane of a <b>ventricular muscle cell</b>, built from real structures. Left to right: the <b>sodium channel Nav1.5</b> (gold), the pore of the <b>L-type calcium channel</b> (blue) and the potassium channel <b>hERG</b> (purple), which carries the current called I<sub>Kr</sub>. Each is a ring of four similar parts around a central pore with a gate that senses voltage. The box at the top right follows the cell\'s voltage and the EKG.', dur: 20},
    {t: 'Phase 4: at rest, −90 mV', loop: 8, cap: 'All three gates are shut. The cell sits near the potassium voltage, about <b>−90 mV</b>.', d: 'At rest the only channels open are the inward rectifier potassium channels (<b>Kir2.1</b>, current I<sub>K1</sub>, not drawn). K⁺ leaking out through them leaves the inside negative. The Na⁺/K⁺ pump keeps the gradients topped up. Raising blood potassium makes this resting voltage less negative, which is the first step of every hyperkalemia EKG change.', dur: 18},
    {t: 'Phase 0: the upstroke', loop: 7, hl: NAV, cap: 'A neighbor cell pushes the voltage to about −70 mV: <b>sodium channels snap open</b> and Na⁺ pours in.', d: 'Each open channel lets in thousands of Na⁺ per millisecond and the voltage shoots to about <b>+30 mV in 1 to 2 ms</b>. Within another millisecond a plug on the inside of the channel swings shut (<b>inactivation</b>), and it cannot reopen until the cell has repolarized: the refractory period. The speed of this upstroke sets how fast the beat conducts: on the EKG, the <b>width of the QRS</b>.', dur: 20},
    {t: 'Phases 1 and 2: the notch and the plateau', loop: 10, hl: CAV, cap: '<b>Calcium channels</b> open and stay open: Ca²⁺ entering balances K⁺ leaving, so the voltage hovers near 0.', d: 'First a brief K⁺ current (I<sub>to</sub>) makes the small notch. Then the <b>L-type calcium channel</b> holds the plateau for about 200 ms. The calcium that enters triggers a much larger release from the sarcoplasmic reticulum (through the ryanodine receptor), and that calcium makes the muscle contract. On the EKG the plateau is the flat <b>ST segment</b>: all ventricular cells are at the same voltage, so no current flows between them.', dur: 22},
    {t: 'Phase 3: repolarization', loop: 9, hl: KV, cap: 'Calcium channels close; <b>potassium channels</b> take over and K⁺ leaving brings the voltage back down.', d: 'Two delayed potassium currents do this: the rapid one, I<sub>Kr</sub>, through <b>hERG</b> (shown), and the slow one, I<sub>Ks</sub>, through KCNQ1. As the voltage falls, Kir2.1 reopens and finishes the job. On the EKG this is the <b>T wave</b>. hERG has an unusually roomy inner cavity lined with aromatic amino acids, which is why so many unrelated drugs get stuck in it.', dur: 20},
    {t: 'One whole beat', loop: 16, cyc: [['4 Rest', 0, .12], ['0 Upstroke', .12, .2], ['1 Notch', .2, .26], ['2 Plateau', .26, .55], ['3 Repolarization', .55, .8], ['4 Rest', .8, 1]],
      ph: [[0, .12, '<b>Phase 4</b>: resting at −90 mV, all three gates shut.'], [.12, .2, '<b>Phase 0</b>: sodium channels open for a millisecond. Na⁺ in.', NAV], [.2, .26, '<b>Phase 1</b>: sodium channels inactivate; a brief K⁺ current makes the notch.'], [.26, .55, '<b>Phase 2</b>: calcium channels hold the plateau. Ca²⁺ in: the cell contracts.', CAV], [.55, .8, '<b>Phase 3</b>: potassium channels open. K⁺ out: back to −90 mV.', KV], [.8, 1, '<b>Phase 4</b>: at rest again, pumps restoring the gradients.']],
      d: 'Watch the white cursor in the box and the channels below it. The order never changes: <b>sodium, then calcium, then potassium</b>. Pacemaker cells in the SA and AV nodes are different: they have almost no fast sodium current, their upstroke is carried by calcium, and a slow inward "funny" current (HCN channels) makes them drift up to threshold on their own.', dur: 34},
    {t: 'From one cell to the EKG', loop: 16, ph: [[0, .1, 'The <b>P wave</b> is the atria depolarizing, before the ventricular cell shown here does anything.'], [.1, .2, '<b>QRS</b>: phase 0 sweeping through the ventricles. Its width is conduction speed (sodium channels).', NAV], [.2, .55, '<b>ST segment</b>: the plateau. Every cell is at about the same voltage, so the trace is flat.', CAV], [.55, .8, '<b>T wave</b>: phase 3. Cells repolarize at slightly different times.', KV], [.8, 1, 'Baseline: all cells at rest until the next beat.']],
      d: 'The EKG does not see single cells; it sees <b>differences in voltage between regions</b> of the heart. So it moves only when cells are changing (QRS, T wave) and is flat when they are all alike (ST segment, baseline). The <b>QT interval</b> runs from the first upstroke to the last repolarization: it is the action potential duration read from the skin. In ischemia, injured cells have a shorter, smaller action potential than their neighbors, so current flows during the plateau and the ST segment shifts.', dur: 34},
    {t: 'Where the antiarrhythmic drugs act', loop: 0, cap: 'Class I plugs the sodium pore, class IV the calcium pore, class III the potassium pore. Class II (beta blockers) lower the cAMP that boosts the calcium current.', d: '<b>Class I</b> (lidocaine, flecainide, procainamide) sit inside the sodium pore: slower upstroke, wider QRS at fast rates. <b>Class IV</b> (verapamil, diltiazem) block the calcium channel: their main effect is on the SA and AV nodes, whose upstroke is calcium. <b>Class III</b> (amiodarone, sotalol, dofetilide, ibutilide) block hERG: longer action potential, longer QT. <b>Class II</b> beta blockers and <b>adenosine</b> act through receptors rather than plugging a pore. Flecainide and verapamil are drawn from their real structures; no drug is in this hERG structure.', dur: 24},
    {xr: true, t: 'At the bedside', loop: 0, cam: {pos: [8, 170, 300], at: [8, -5, 0]}, d: 'Looking through the three channels from above the cell, with flecainide and verapamil in their pores.',
      cl: '<b>Hyperkalemia</b>: peaked T, then wide QRS and sine wave as sodium channels stay inactivated; <b>IV calcium</b> restores excitability within minutes while insulin with dextrose and albuterol move potassium into cells and dialysis removes it. <b>Hypokalemia</b>: flat T, U waves, longer QT. <b>Long QT</b> (ondansetron, haloperidol, macrolides, fluoroquinolones, methadone, amiodarone, sotalol; low K⁺, Mg²⁺ or Ca²⁺): risk of <b>torsades de pointes</b>; give magnesium 2 g IV, correct potassium, stop the drug, overdrive pace if needed. <b>Sodium channel blocker overdose</b> (tricyclics, flecainide): wide QRS; sodium bicarbonate. Hypercalcemia shortens the QT; hypocalcemia lengthens the ST segment.'},
  ],
  hud,
  setup(c) {
    const S = {na: [], ca: [], k: []}; for (let i = 0; i < 7; i++) { S.na.push(c.ion(2.3, ION.Na)); S.ca.push(c.ion(2.4, ION.Ca)); S.k.push(c.ion(2.7, ION.K)); }
    S.np = c.ligC('navp'); S.cp = c.ligC('cavp'); S.kp = c.V(140, -4, 0);
    S.dNa = c.stick(c.lig('navp'), 1.3, {carbon: 0xffd166}); S.dCa = c.stick(c.lig('cavp'), 1.3, {carbon: 0xffd166}); return S; },
  tick(c, S, {u, step, t}) {
    const V = c.V, v = eff(step, u), live = step >= 1 && step <= 6, drugs = step >= 7;
    const flow = (ions, p, dir, a, b, speed) => { const on = live && v >= a && v < b, k0 = on ? (v - a) / (b - a) : 0, amp = on ? Math.min(1, k0 * 8, (1 - k0) * 8) : 0;
      ions.forEach((g, i) => { g.visible = on || (drugs && i < 3); if (!g.visible) return; const n = ions.length, ang = i * 2.4;
        const path = [V(p.x + Math.cos(ang) * 30, dir * 78, p.z + Math.sin(ang) * 30), V(p.x + Math.cos(ang) * 7, dir * 30, p.z + Math.sin(ang) * 7), V(p.x, dir * 10, p.z), V(p.x, -dir * 16, p.z), V(p.x + Math.cos(ang) * 12, -dir * 46, p.z + Math.sin(ang) * 12), V(p.x + Math.cos(ang) * 34, -dir * 84, p.z + Math.sin(ang) * 34)];
        if (drugs) { g.scale.setScalar(1); g.position.copy(c.along(path.slice(0, 2), .7)).add(V(Math.sin(t * 3 + i) * 1.5, dir * Math.abs(Math.sin(t * 2 + i)) * 4, 0)); return; }   // blocked: ions wait at the mouth
        const k = ((t * speed) + i / n) % 1; g.position.copy(c.along(path, k)); g.scale.setScalar(.35 + .65 * amp); }); };
    flow(S.na, S.np, 1, PH.p0[0], PH.p0[1], .9); flow(S.ca, S.cp, 1, PH.p1[0], PH.p2[1], .35); flow(S.k, S.kp, -1, PH.p3[0], PH.p3[1], .5);
    if (drugs) S.k.forEach(g => g.visible = false);
    S.dNa.visible = S.dCa.visible = drugs;
  }});

export const PHYS = [AP];
export const SUGGEST_PHYS = {heart: ['ap'], vascular: ['ap'], blood: ['ap'], renal: ['ap']};
