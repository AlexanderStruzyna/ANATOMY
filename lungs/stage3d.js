// lungs/stage3d.js: the 3D chest acts out every step of 🎬 Step by step (Alex, 2026-12-30: "the 3d model needs way more
// animations of whats going on"). walklung.js calls LungStage.step(steps, i, walk) after it has given the step's treatment
// and moved the view; this adds what the model should DO at the step and a caption over the 3D view that says what is
// being shown, with a key to the colors. The acts use the simulator's own visual state (VS targets in path.js, which the
// shader eases toward), so nothing is painted on that the simulator does not know about:
//   the patient      breathing shown larger than life for a few breaths, the tube named
//   the cause        the disease is replayed from a clear chest: the flooding, collapse, clot or air appears and grows
//   air and blood    the V/Q colors (the simulator's own map)
//   the body reacts  bigger, faster breaths and the racing heart
//   the X-ray / CT   the simulator's focus slice (unchanged)
//   a treatment      the slice is put away so the chest shows again; smaller breaths, PEEP opening the back of the lung,
//                    the patient turned face down (the whole chest turns over and the dependent lung swaps sides), the
//                    arteries flushing with a pressor, paralysis letting the ventilator breathe alone, a drain or tube
//                    appearing, a clot shrinking, edema or spasm easing
//   the course       the chest at rest, breathing with the ventilator
// LungStage.stop() puts everything back (breathing size, the turned chest, the caption).
(() => {
  if (window.LungStage) return;
  const LS = window.LungStage = {}, $ = s => document.querySelector(s);
  const sim = () => window.__sim, X = () => window.__X3D;
  let acts = [], raf = 0, turn = {k: 0, to: 0, t: 0}, bigWas = null, flush = null, capEl = null, stepKey = '';
  const ease = u => (u = Math.max(0, Math.min(1, u)), u * u * (3 - 2 * u));
  function css() {
    if ($('#lscss')) return; const s = document.createElement('style'); s.id = 'lscss';
    s.textContent = '#lsCap{position:absolute;left:10px;top:50px;z-index:4;max-width:min(520px,calc(100% - 20px));background:rgba(8,14,20,.94);border:1px solid #2f6f80;border-radius:10px;padding:7px 11px;font-size:14px;line-height:1.4;color:#d9e3ea;pointer-events:none}' +
      '#lsCap[hidden]{display:none}#lsCap b{color:#7fd6e8;display:block}#lsCap .ky{display:flex;flex-wrap:wrap;gap:3px 14px;margin-top:5px;font-size:13px}#lsCap .ky i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;border:1px solid rgba(255,255,255,.35);vertical-align:-1px}' +
      'body.lson #chip{display:none!important}' +
      '@media(max-width:620px){#lsCap{font-size:13px;padding:5px 9px;top:46px}#lsCap>div:not(.ky){display:none}}';
    document.head.appendChild(s);
  }
  function caption(o) {
    css(); if (!capEl) { capEl = document.createElement('div'); capEl.id = 'lsCap'; ($('#stage') || document.body).appendChild(capEl); }
    document.body.classList.toggle('lson', !!o); capEl.hidden = !o; if (!o) return; capEl.innerHTML = '';
    const b = document.createElement('b'); b.textContent = o.head; capEl.appendChild(b);
    if (o.cap) { const d = document.createElement('div'); d.textContent = o.cap; capEl.appendChild(d); }
    if (o.keys && o.keys.length) { const k = document.createElement('div'); k.className = 'ky'; for (const [col, t] of o.keys) { const sp = document.createElement('span'), i = document.createElement('i'); i.style.background = col; sp.appendChild(i); sp.appendChild(document.createTextNode(t)); k.appendChild(sp); } capEl.appendChild(k); }
  }
  // ---------------------------------------------------------------- acts: small timed functions run by one frame loop
  function act(dur, fn, done) { acts.push({t0: performance.now(), dur, fn, done}); loop(); }
  function loop() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0; const now = performance.now();
    for (const a of acts) { const u = Math.min(1, (now - a.t0) / a.dur); try { a.fn(u, now); } catch (e) { console.warn('lung stage', e); } if (u >= 1 && !a.over) { a.over = 1; try { a.done && a.done(); } catch (e) {} } }
    acts = acts.filter(a => !a.over);
    turnFrame(now); flushFrame(now);
    if (acts.length || Math.abs(turn.k - turn.to) > 1e-3 || flush) raf = requestAnimationFrame(frame);
  }
  // the chest turns over (prone) and back: the whole model, so every part and device goes with it
  function root() { const s = sim(); return s && s.C && s.C.get ? s.C.get().root : null; }
  function turnFrame(now) { const r = root(); if (!r) return; const d = turn.to - turn.k; if (Math.abs(d) < 1e-3) { turn.k = turn.to; } else { const dt = Math.min(0.5, (now - (turn.t || now)) / 1000); turn.k += Math.sign(d) * Math.min(Math.abs(d), dt / 2.5); } turn.t = now; r.rotation.y = Math.PI * ease(turn.k); if (X() && X().redraw) X().redraw(); }
  // the arteries flush with each beat for a while (a pressor): the heart's beat uniform drives it
  function flushFrame(now) {
    if (!flush) return; const s = sim(), U = s && s.C && s.C.U; const b = U && U.uBt ? Math.max(0, Math.min(1, U.uBt.value)) : 0.5 + 0.5 * Math.sin(now / 160);
    const w = Math.min(1, (now - flush.t0) / 600) * (flush.end ? Math.max(0, 1 - (now - flush.end) / 600) : 1);
    for (const m of flush.m) { const e = m.material.emissive; if (!e) continue; e.setRGB(0.42 * b * w, 0.06 * b * w, 0.03 * b * w); }
    if (flush.end && now > flush.end + 600) { for (const m of flush.m) if (m.material.emissive) m.material.emissive.setRGB(0, 0, 0); flush = null; }
  }
  function flushVessels(secs) {
    const s = sim(); if (!s || !s.C || !s.C.S) return; const S = s.C.S;
    const m = S.meshes.filter(o => ['aorta', 'pa'].includes(o.userData.cat) && o.material && o.material.emissive);
    const seen = new Set(), list = []; for (const o of m) if (!seen.has(o.material)) { seen.add(o.material); list.push(o); }
    flush = {m: list, t0: performance.now(), end: performance.now() + secs * 1000}; loop();
  }
  // breathing shown larger than life for a while (the patient, the body's reaction), then back to the case's own size
  function breatheBig(k, secs) { const VS = sim().VS; if (bigWas == null) bigWas = VS.big; VS.big = k; act(secs * 1000, () => { VS.big = k; }, () => { if (bigWas != null) { VS.big = bigWas; bigWas = null; } }); }
  // the disease replayed from a clear chest: the targets go to zero and the current values snap to them, then the targets
  // come back, and the shader eases toward them (about three seconds)
  const DIS = ['ards', 'edema', 'fib', 'emph', 'ggo', 'spasm', 'pah', 'shift', 'hyp'], DISA = ['lob', 'col', 'ten', 'flu', 'cons', 'muc'];
  function replay() {
    const s = sim(), VS = s.VS; if (!s.snapVS) return;
    const keep = {}; for (const k of DIS) { keep[k] = VS[k]; VS[k] = 0; } for (const k of DISA) { keep[k] = VS[k].slice(); VS[k] = VS[k].map(() => 0); }
    keep.les = VS.les; VS.les = []; keep.clots = VS.clots; VS.clots = VS.clots.map(c => Object.assign({}, c, {k: 0}));
    s.snapVS();
    act(350, () => {}, () => { for (const k of DIS) VS[k] = keep[k]; for (const k of DISA) VS[k] = keep[k]; VS.les = keep.les; VS.clots = keep.clots; });
  }
  function view(k) { const s = sim(); if (s && s.APP && s.APP.view) s.APP.view(k); }
  // a slice left on by an earlier step (and the CT colors that an axial slice switches on) is put away: the chest shows again
  // CT colors go off through the simulator's own button, so that the button shows the state
  function ctOff() { const s = sim(), S = s && s.C && s.C.S; if (!S || !S.ct) return; const b = [...document.querySelectorAll('#cuts button')].find(x => x.textContent.trim() === 'CT colors'); if (b) b.click(); else if (s.C.setCT) s.C.setCT(false); }
  function putAway(k) { const s = sim(), S = s && s.C && s.C.S; if (!S) return false; const on = S.cut.on || S.ct; if (S.cut.on) view(k); ctOff(); return on; }
  // ---------------------------------------------------------------- what each kind of step shows
  const LUNG = '#d9a19c', WET = '#7a1f24', AIRC = '#1d3240', ART = '#6d7fb8', VEIN = '#b24c4c', CLOT = '#4a1016', FLU = '#c9b25a', AIR = '#9fd0ff';
  const CAUSE = {
    ards: {head: 'Flooded, airless lung at the back', cap: 'Leaky capillaries flood the alveoli. The wet, heavy lung collapses where it lies lowest: the back of a patient lying on his back. Only the front, the "baby lung", still holds air.', keys: [[WET, 'flooded, airless lung'], [LUNG, 'open lung']], view: 'back'},
    edema: {head: 'Water in the alveoli', cap: 'High pressure in the lung veins pushes fluid out of the capillaries into the alveoli, first in the lowest parts of the lung.', keys: [[WET, 'wet lung'], [LUNG, 'open lung']], view: 'back'},
    pna: {head: 'An infected, solid lobe', cap: 'Pus and cells fill the alveoli of the infected part, so no air gets in there and blood passing through stays blue.', keys: [[WET, 'consolidated lung'], [LUNG, 'open lung']]},
    aspir: {head: 'Stomach contents in the lowest airways', cap: 'What was inhaled runs to the dependent parts: the lower lobes, or the back of the upper lobes when lying flat.', keys: [[WET, 'consolidated lung']]},
    abscess: {head: 'A cavity of pus', cap: 'The infection has melted a hole in the lung and filled it with pus.', keys: [[WET, 'abscess and the lung around it']]},
    viral: {head: 'Patchy ground glass in both lungs', cap: 'The virus inflames the alveolar walls everywhere: thickened walls and some fluid, so oxygen crosses slowly.', keys: [[WET, 'inflamed, hazy lung']]},
    pcp: {head: 'Hazy lungs from the hilum outward', cap: 'The fungus fills the alveoli with a foamy material; the lungs look hazy from the center outward.', keys: [[WET, 'hazy lung']]},
    tb: {head: 'Granulomas and a cavity in the upper lobe', cap: 'The bacteria live best where the air is richest, high in the lung.', keys: [[WET, 'diseased lung']]},
    blood: {head: 'Blood in the alveoli', cap: 'Bleeding into the air spaces: the lung looks like pneumonia but fills with blood.', keys: [[WET, 'blood-filled lung']]},
    asthma: {head: 'Airways squeezed shut', cap: 'The bronchi narrow: muscle squeezes, the lining swells and mucus plugs. Air gets in more easily than out, so the lungs over-inflate.', keys: [[AIR, 'trapped air, over-inflated lung']]},
    copd: {head: 'Over-inflated, floppy lungs', cap: 'Destroyed alveolar walls and narrowed airways trap air: the chest is big, the diaphragm flat and low.', keys: [[AIR, 'over-inflated lung']]},
    plug: {head: 'A blocked airway and the lung beyond it', cap: 'Beyond the block the air is absorbed and the lung collapses; blood still flows through it and stays blue.', keys: [[WET, 'collapsed lung']]},
    fb: {head: 'A foreign body in the airway', cap: 'The object sits in a bronchus; the lung beyond it is cut off from air.', keys: [[WET, 'collapsed lung']]},
    tumour: {head: 'A tumor narrowing the airway', cap: 'The mass closes the bronchus; the lung beyond it collapses.', keys: [[WET, 'collapsed lung']]},
    atel: {head: 'Collapsed lung', cap: 'Shallow breaths and a plug let the air drain out of a lobe; it shrinks and goes airless.', keys: [[WET, 'collapsed lung']]},
    mainstem: {head: 'The tube in one main bronchus', cap: 'The tube has gone too deep, into the right main bronchus: only that lung is ventilated, the other collapses.', keys: [[WET, 'collapsed lung']]},
    ptx: {head: 'Air in the pleural space', cap: 'Air leaks between the lung and the chest wall; the lung falls away from the wall and shrinks.', keys: [[AIR, 'air in the pleural space'], [WET, 'collapsed lung']]},
    tension: {head: 'Air under pressure pushes everything across', cap: 'Each breath pumps more air into the pleural space and none gets out. The lung collapses, the heart and the great veins are pushed across and squeezed.', keys: [[AIR, 'air under pressure'], [WET, 'collapsed lung']]},
    eff: {head: 'Fluid at the bottom of the pleural space', cap: 'Fluid collects between the lung and the chest wall, lowest first, and squeezes the lung above it.', keys: [[FLU, 'pleural fluid'], [WET, 'squeezed lung']]},
    flail: {head: 'A loose segment of chest wall', cap: 'Several ribs broken in two places: the segment sinks in when the chest expands and bulges out when it empties.', keys: [[WET, 'bruised lung beneath']]},
    pe: {head: 'A clot in the pulmonary artery', cap: 'The clot came up from a leg vein and lodged where the artery branches. The lung beyond it is ventilated but gets no blood (dead space); the right ventricle strains against the block.', keys: [[CLOT, 'clot'], [ART, 'pulmonary artery']]},
    fat: {head: 'Fat droplets in the lung vessels', cap: 'Marrow fat from the broken bone showers the small lung arteries.', keys: [[CLOT, 'blocked vessels']]},
    air: {head: 'Air in the heart and lung vessels', cap: 'Air entered a vein and sits as a foam in the right ventricle and pulmonary arteries, blocking flow.', keys: [[AIR, 'air lock']]},
    septicemb: {head: 'Infected clots shower the lungs', cap: 'Pieces of an infected clot lodge in the small lung arteries and make abscesses.', keys: [[CLOT, 'septic emboli']]},
    ph: {head: 'Thick, narrowed lung arteries', cap: 'The small pulmonary arteries have thickened walls; the right ventricle pumps against high pressure and swells.', keys: [[ART, 'pulmonary arteries']]},
    hps: {head: 'Dilated lung vessels', cap: 'Liver disease dilates the small lung vessels: blood rushes past the alveoli too fast to pick up oxygen.', keys: [[ART, 'dilated vessels']]},
    opioid: {head: 'Breathing slows and shallows', cap: 'The brainstem\'s drive to breathe is suppressed: slow, small breaths, and CO₂ climbs.', keys: []},
    ohs: {head: 'Shallow breathing against a heavy chest', cap: 'The weight on the chest and a blunted drive leave the breaths small; CO₂ climbs, worst in sleep.', keys: []},
    nm: {head: 'Weak breathing muscles', cap: 'The diaphragm and chest muscles cannot pull a full breath: small volumes, a weak cough, and the lung bases collapse.', keys: [[WET, 'collapsing lung bases']]},
    acid: {head: 'Breathing off an acid', cap: 'The blood is acid; the brainstem drives deep, fast breaths to blow off CO₂. The lungs themselves are clear.', keys: [[LUNG, 'clear lung, breathing hard']]},
    co: {head: 'Carbon monoxide on the red cells', cap: 'The gas sits on hemoglobin where oxygen should be; the lungs are clear but the blood carries little oxygen.', keys: [[LUNG, 'clear lung']]},
    methb: {head: 'Hemoglobin that cannot carry oxygen', cap: 'The iron in hemoglobin is oxidized; the blood turns chocolate brown and the saturation reads 85% whatever the oxygen.', keys: [[LUNG, 'clear lung']]},
    mold: {head: 'Fungus growing in the lung', cap: 'The mold invades the airways and vessels, making nodules with a halo of bleeding around them.', keys: [[WET, 'nodules and bleeding']]},
    diaph: {head: 'The diaphragm out of action', cap: 'A weak or torn diaphragm lets the belly push up into the chest; the lung above it is squeezed.', keys: [[WET, 'squeezed lung base']]},
    upper: {head: 'The upper airway swelling shut', cap: 'Above the trachea the swollen lining narrows the only path for air; resistance rises with the fourth power of the narrowing.', keys: [['#d8dde3', 'the narrowed airway']]},
    fib: {head: 'Stiff, scarred lungs', cap: 'Scar tissue thickens the alveolar walls, worst at the bases and the edges; the lungs are small and hard to inflate.', keys: [[WET, 'scarred lung']]},
    dope: {head: 'Sedation slows the breathing', cap: 'The drugs blunt the drive to breathe: slow, small breaths and a rising CO₂.', keys: []},
    wean: {head: 'Ready to come off the ventilator', cap: 'The lungs are clear again; the question is whether the muscles and the drive can carry the breathing alone.', keys: [[LUNG, 'clear lung']]},
    press: {head: 'Pressure on the lungs from outside', cap: 'Weight on the chest or belly squeezes the lung bases; the lowest alveoli collapse.', keys: [[WET, 'squeezed lung base']]},
    oral: {head: 'Infection from the mouth', cap: 'Mouth bacteria reach the lung and make a slow, smelly infection that melts tissue.', keys: [[WET, 'infected lung']]},
    acs: {head: 'Sickled cells block the lung vessels', cap: 'Sickled red cells and fat plug the small lung vessels; the lung beyond fills with fluid and infarcts.', keys: [[WET, 'infarcted, wet lung']]},
    normal: {head: 'Healthy lungs', cap: 'Air reaches every part and blood flows past it, most of both at the bottom when upright.', keys: [[LUNG, 'lung']]},
  };
  const TX = {   // view: where to look from; see: what happens on the model
    vt6: {head: 'Smaller breaths, 6 mL/kg', cap: 'The chest now rises less with each breath. The small open "baby lung" is no longer stretched by a big breath; the rate is raised to keep the CO₂ in check.', keys: [[LUNG, 'open lung'], [WET, 'airless lung']]},
    peep: {head: 'PEEP holds the back of the lung open', cap: 'The pressure that stays at the end of every breath props open the alveoli that collapse where the lung lies lowest. Watch the dark, airless part at the back shrink.', keys: [[WET, 'airless lung'], [LUNG, 're-opened lung']]},
    peepup: {head: 'More PEEP', cap: 'More of the collapsed lung is held open, at the cost of higher pressures and less blood return to the heart.', keys: [[WET, 'airless lung'], [LUNG, 're-opened lung']]},
    prone: {head: 'Turned face down', cap: 'The whole chest turns over. The back of the lung, most of it, is now on top and free of the heart\'s weight: it re-opens, and air and blood spread more evenly.', keys: [[WET, 'airless lung'], [LUNG, 're-opened lung']], turn: 1},
    supine: {head: 'Back on the back', cap: 'The chest turns back; the dependent lung is at the back again.', keys: [], turn: 0},
    situp: {head: 'Sitting up', cap: 'The diaphragm drops away from the lungs and the fluid settles to the bases.', keys: []},
    gooddown: {head: 'Good lung down', cap: 'Blood runs to the lowest lung: the healthy one now gets most of the flow, and oxygen rises.', keys: [[WET, 'sick lung, now on top']]},
    paralyse: {head: 'The ventilator breathes alone', cap: 'With the muscles paralysed there is no fighting the ventilator: smooth, even breaths, less oxygen burned by struggling muscles.', keys: []},
    sedate: {head: 'Sedation', cap: 'The patient settles and lets the ventilator do the work; breathing becomes regular.', keys: []},
    norepi: {head: 'Arteries squeeze, pressure rises', cap: 'Norepinephrine tightens the small arteries everywhere: resistance and blood pressure rise, and the heart beats a little harder. The great vessels flush with each beat.', keys: [['#d44a3a', 'arteries flushing with each beat']], flush: 8},
    epi: {head: 'Epinephrine', cap: 'The heart beats harder and faster, the airways open, and the blood vessels tighten.', keys: [['#d44a3a', 'arteries flushing with each beat']], flush: 8},
    fluids: {head: 'Fluid into the veins', cap: 'More blood returns to the heart. In a leaky lung extra fluid also ends up in the alveoli: watch the lung get wetter.', keys: [[WET, 'wet lung']]},
    lasix: {head: 'Water leaves the lungs', cap: 'The diuretic pulls water into the urine; the pressure in the lung veins falls and the alveoli dry out over hours.', keys: [[WET, 'wet lung, drying']]},
    ntg: {head: 'Veins widen, the heart unloads', cap: 'Nitroglycerin pools blood in the veins: less reaches the overloaded heart and the lung veins, and the edema eases.', keys: [[WET, 'wet lung, drying']]},
    abx: {head: 'Antibiotics (days, in time-lapse)', cap: 'The drug kills the bacteria; the consolidation clears over days as the cells and pus are cleared away.', keys: [[WET, 'consolidated lung, clearing']]},
    steroid: {head: 'Steroids', cap: 'Inflammation in the airway walls and alveoli settles over hours.', keys: []},
    alb: {head: 'Bronchodilator', cap: 'The airway muscle relaxes and the bronchi widen; trapped air escapes and the chest deflates.', keys: [[AIR, 'trapped air, escaping']]},
    ipra: {head: 'Ipratropium', cap: 'Another route to relaxing the airway muscle; the bronchi widen further.', keys: [[AIR, 'trapped air, escaping']]},
    mag: {head: 'Magnesium', cap: 'Relaxes the airway smooth muscle when inhaled drugs are not enough.', keys: []},
    nebepi: {head: 'Nebulized epinephrine', cap: 'Shrinks the swollen lining of the upper airway.', keys: []},
    niv: {head: 'Pressure through a mask', cap: 'The mask pushes air in and holds the alveoli open at the end of the breath; the breathing muscles rest.', keys: [[LUNG, 'lung held open']]},
    hfnc: {head: 'High-flow oxygen', cap: 'Warm, humid oxygen at high flow washes the dead space and gives a little pressure.', keys: []},
    intubate: {head: 'The tube goes in', cap: 'The tube passes the cords into the trachea; the ventilator now gives every breath.', keys: [['#d8dde3', 'endotracheal tube']]},
    reintubate: {head: 'The tube goes back in', cap: 'The airway is secured again.', keys: [['#d8dde3', 'endotracheal tube']]},
    extubate: {head: 'The tube comes out', cap: 'The patient breathes on his own again.', keys: []},
    ettback: {head: 'The tube pulled back', cap: 'Out of the right main bronchus: both lungs fill again.', keys: [[LUNG, 're-opened lung']]},
    trach: {head: 'Tracheostomy', cap: 'The tube now enters the trachea through the neck: more comfortable, easier weaning.', keys: [['#d8dde3', 'tracheostomy tube']]},
    suction: {head: 'Suctioning the airway', cap: 'The catheter clears the secretions and the plug; the lung beyond re-expands.', keys: [[LUNG, 're-opened lung']]},
    bronch: {head: 'Bronchoscopy', cap: 'The scope goes down the airway to the block and clears it.', keys: [[LUNG, 're-opened lung']]},
    ctube: {head: 'A chest drain', cap: 'The tube enters the pleural space; air or fluid leaves through an underwater seal and the lung re-expands.', keys: [['#d8dde3', 'chest drain'], [LUNG, 're-expanding lung']]},
    ctubeR: {head: 'A chest drain on the right', cap: 'The tube enters the pleural space; air or fluid leaves through an underwater seal and the lung re-expands.', keys: [['#d8dde3', 'chest drain'], [LUNG, 're-expanding lung']]},
    ctubeL: {head: 'A chest drain on the left', cap: 'The tube enters the pleural space; air or fluid leaves through an underwater seal and the lung re-expands.', keys: [['#d8dde3', 'chest drain'], [LUNG, 're-expanding lung']]},
    needleR: {head: 'Needle decompression', cap: 'The needle lets the trapped air out with a hiss; the pressure is off the heart. A drain follows.', keys: [['#d8dde3', 'needle']]},
    needleL: {head: 'Needle decompression', cap: 'The needle lets the trapped air out with a hiss; the pressure is off the heart. A drain follows.', keys: [['#d8dde3', 'needle']]},
    heparin: {head: 'Anticoagulation', cap: 'The clot stops growing; the body\'s own enzymes dissolve it over days.', keys: [[CLOT, 'clot']]},
    tpa: {head: 'Clot-busting drug', cap: 'The enzyme dissolves the clot over the next hours; blood flows again and the right ventricle unloads.', keys: [[CLOT, 'clot, dissolving']]},
    cdt: {head: 'Catheter into the clot', cap: 'The catheter sits in the clot and delivers the drug or breaks it up.', keys: [[CLOT, 'clot, breaking up']]},
    ecmo: {head: 'ECMO takes over the gas exchange', cap: 'Blood leaves through a big vein, is oxygenated outside the body and returned. The lungs can rest at gentle settings.', keys: []},
    o2goal: {head: 'Oxygen turned down to a goal', cap: 'As the lung re-opens, the oxygen in each breath is lowered to keep the saturation at 92 to 96%: enough for the tissues, not so much that it injures the lung.', keys: []},
    fio2max: {head: 'Oxygen turned up', cap: 'More oxygen in each breath: the blood leaving the open lung carries more, the shunted blood still carries none.', keys: []},
    ventslow: {head: 'Long time to breathe out', cap: 'A slow rate and a fast breath in leave the lungs time to empty; the trapped air escapes and the chest deflates.', keys: [[AIR, 'trapped air, escaping']]},
    inspHold: {head: 'Inspiratory hold', cap: 'Flow stops at the end of a breath in; the pressure settles to what the alveoli feel.', keys: []},
    expHold: {head: 'Expiratory hold', cap: 'The valve closes at the end of a breath out; the trapped pressure shows itself.', keys: []},
    sbt: {head: 'Breathing trial', cap: 'The ventilator steps back to a little support: the patient\'s own muscles do the work. Watch the rate and the size of the breaths.', keys: []},
    wake: {head: 'Sedation off', cap: 'The patient wakes and starts to breathe for himself.', keys: []},
    restsupport: {head: 'Back on full support', cap: 'The ventilator does the work again; the tired muscles rest.', keys: []},
    cpr: {head: 'Chest compressions', cap: 'The chest is pressed 5 to 6 cm, 100 to 120 times a minute, to push blood around.', keys: []},
    blood: {head: 'Blood transfusion', cap: 'Red cells replace what was lost; more oxygen is carried.', keys: []},
    txa: {head: 'Tranexamic acid', cap: 'Slows the breakdown of clots so the bleeding stops.', keys: []},
    descent: {head: 'Going down the mountain', cap: 'With more pressure in the air, oxygen rises and the lung vessels relax; the fluid clears.', keys: [[WET, 'wet lung, drying']]},
    hbo: {head: 'Oxygen under pressure', cap: 'The gas bubbles shrink and dissolve.', keys: []},
    nc: {head: 'Oxygen by nasal prongs', cap: 'A little extra oxygen in each breath; the open part of the lung carries more of it.', keys: []},
    nrb: {head: 'Oxygen by reservoir mask', cap: 'Close to pure oxygen with each breath; the open alveoli load their blood fully.', keys: []},
    venturi: {head: 'Oxygen at a set percentage', cap: 'The valve mixes a fixed amount of room air, so the oxygen given does not depend on how the patient breathes.', keys: []},
    bvm: {head: 'Breaths by bag and mask', cap: 'Each squeeze pushes air past the tongue into the lungs; the chest should rise with every squeeze.', keys: [[LUNG, 'lung filling with each squeeze']]},
    pain: {head: 'Pain relief', cap: 'With the pain controlled the patient takes full breaths again and coughs; the bases re-open.', keys: [[LUNG, 're-opened lung base']]},
    o2down: {head: 'Less oxygen', cap: 'The oxygen is turned down toward what the blood needs; too much for too long injures the lung.', keys: []},
    thoraR: {head: 'A needle into the fluid', cap: 'The needle enters the pleural space above a rib; the fluid is drawn off and the lung re-expands.', keys: [[FLU, 'pleural fluid'], [LUNG, 're-expanding lung']]},
    thoraL: {head: 'A needle into the fluid', cap: 'The needle enters the pleural space above a rib; the fluid is drawn off and the lung re-expands.', keys: [[FLU, 'pleural fluid'], [LUNG, 're-expanding lung']]},
    lmwh: {head: 'Anticoagulation', cap: 'The clot stops growing; the body\'s own enzymes dissolve it over days.', keys: [[CLOT, 'clot']]},
    doac: {head: 'Anticoagulation by mouth', cap: 'The clot stops growing; the body\'s own enzymes dissolve it over weeks.', keys: [[CLOT, 'clot']]},
    naloxone: {head: 'The opioid reversed', cap: 'The drive to breathe comes back within a minute: deeper, faster breaths.', keys: []},
    heliox: {head: 'Helium and oxygen', cap: 'The lighter gas flows more easily through the narrow airway, so each breath costs less work.', keys: []},
    cuff: {head: 'The cuff re-inflated', cap: 'The seal around the tube holds again: every breath the ventilator gives reaches the lungs.', keys: [['#d8dde3', 'endotracheal tube']]},
    surf: {head: 'Surfactant into the airway', cap: 'The surfactant spreads over the alveoli and lowers the surface tension; they stay open at the end of the breath.', keys: [[LUNG, 'opening lung']]},
    racepi: {head: 'Nebulized epinephrine', cap: 'Shrinks the swollen lining of the upper airway.', keys: []},
    peepdown: {head: 'Less PEEP', cap: 'The pressure held at the end of the breath comes down; blood returns to the heart more easily.', keys: []},
    inhaled: {head: 'Inhaled pulmonary vasodilator', cap: 'The gas relaxes only the vessels of the ventilated alveoli, so blood is steered to where the air is.', keys: [[ART, 'pulmonary arteries']]},
    semi: {head: 'Head of the bed up', cap: 'The abdomen falls away from the diaphragm; the lung bases open a little.', keys: []},
  };
  const BODY = {hypox: 'Low oxygen drives faster, deeper breaths and a racing heart; the lung arteries tighten where there is no air.', hypercap: 'CO₂ climbs: breathing is driven harder, until the muscles tire.', sepsis: 'Fever, a fast heart and wide-open blood vessels: the body fights the infection.', shockobs: 'The blocked circulation drops the pressure; the heart races to make up for it.'};
  // ---------------------------------------------------------------- a step
  LS.step = function (steps, i, w) {
    const s = steps[i]; if (!s || !sim()) return; const c = sim().APP.case; if (!c) return;
    const key = (w && w.id) + '|' + i + '|' + (s.tx || s.anim || ''); const again = key === stepKey; stepKey = key;
    for (const a of acts) a.over = 1; acts = []; if (bigWas != null) { sim().VS.big = bigWas; bigWas = null; }
    const anim = s.anim || '';
    if (anim === 'patient') { if (!again) putAway(c.view || 'front'); caption({head: sim().Sx && sim().Sx.intubated ? 'Breathing on the ventilator' : 'Breathing', cap: 'Each breath the diaphragm drops and the chest wall lifts; the lungs fill from the top of the chest down to the bases. Shown larger than life for a moment.', keys: [[LUNG, 'lung'], ['#a04838', 'diaphragm and chest wall muscles']]}); breatheBig(1.7, 8); return; }
    if (s.mech || /^alv_|^pleura_|^pe_clot|^plug|^airway_|^emphysema|^granuloma|^vasc_|^drive_|^nm_|^flail|^normal_/.test(anim)) {
      const m = s.mech || 'normal', o = CAUSE[m] || {head: s.t, cap: s.three || '', keys: []};
      // the slice of the simulator's own focus hides the chest: it is put away here and shown at the test step instead
      const f = sim().lookFor ? sim().lookFor(c.id) : null, S = sim().C && sim().C.S;
      if (f && f.cut && !f.airway && S && S.cut.on) { view(o.view || f.view || c.view || 'front'); ctOff(); } else if (o.view && !(f && !f.cut)) view(o.view);
      caption(o); replay(); return;
    }
    if (anim === 'vq') { caption({head: 'Where air and blood meet', cap: 'The simulator\'s V/Q map: each part of the lung colored by how much air it gets for the blood that flows through it.', keys: [['#3fc96a', 'air and blood matched'], ['#d9342b', 'blood past airless lung (shunt)'], ['#3a7bd5', 'air but no blood (dead space)']]}); return; }
    if (anim === 'reflex') { caption({head: 'The body fights back', cap: BODY[s.comp || ''] || 'Faster, deeper breaths pull on the chest wall and diaphragm; the heart races to push more oxygen around.', keys: [['#a04838', 'working breathing muscles']]}); breatheBig(1.6, 8); return; }
    if (anim === 'cxr' || anim === 'tests') { const f = window.__sim && window.__sim.lookFor ? window.__sim.lookFor(c.id) : null; caption({head: 'The same finding on the 3D chest', cap: (f && f.look) || s.three || '', keys: []}); return; }
    if (s.tx) {
      const k = s.tx, o = TX[k] || TX[k.replace(/[RL]$/, '')] || {head: (s.t || '').replace(/^Treatment \d+ of \d+:\s*/, ''), cap: 'Watch the lungs and the live numbers change as this treatment takes effect.', keys: []};
      // the slice of the X-ray step is put away: the chest shows again. The case's own best view, unless the treatment has one
      const sm = sim(); if (!again) putAway(c.view || 'front');
      caption(o);
      if (o.turn != null) { turn.to = o.turn; turn.t = 0; loop(); } else if (sm.VS && sm.VS.posture === 'prone') { turn.to = 1; turn.t = 0; loop(); }
      if (o.flush) flushVessels(o.flush);
      if (k === 'paralyse' || k === 'sedate') { const VS = sm.VS; if (VS) { VS.acc = 0; VS.abd = 0; } }
      return;
    }
    if (anim === 'trend') { if (!again) putAway(c.view || 'front'); caption({head: 'The chest at rest', cap: 'Breathing with the ventilator, the numbers moving the right way over hours. Re-check after every change.', keys: []}); return; }
    caption({head: s.t || '', cap: s.three || '', keys: []});
  };
  LS.dbg = () => ({acts: acts.map(a => [a.dur, Math.round(performance.now() - a.t0)]), bigWas, raf, turn: Object.assign({}, turn), key: stepKey});
  LS.stop = function () {
    for (const a of acts) a.over = 1; acts = []; stepKey = '';
    const s = sim(); if (s && s.VS && bigWas != null) { s.VS.big = bigWas; bigWas = null; }
    if (flush) { for (const m of flush.m) if (m.material.emissive) m.material.emissive.setRGB(0, 0, 0); flush = null; }
    if (s && s.C && s.C.U && s.C.U.uHi) for (let i = 0; i < 5; i++) s.C.U.uHi.value[i] = 0;
    turn.to = 0; turn.t = 0; loop(); caption(null);
  };
})();
