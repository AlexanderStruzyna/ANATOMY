// Brain simulator: the 3D model acts out each 🎬 Step by step step (loaded after walkbrain.js).
// STAGE3D.sync(steps, i) is called when a step opens with "3D follows" on. It picks an "act" for the step:
//   {view, segs, labels, arrows, fx}  view: camera and cut,  segs: stretches of case time with a caption,
//   labels and arrows: drawn over the model,  fx: moving parts (red cells, embolus, blood jet).
// The case itself is never changed. While an act runs, paint() and applyMass() see a copy of the open case (the "ghost")
// with its own clock and treatments, so the same physiology engine draws the growing clot, the shift and the effect of a
// treatment. Closing the player, pressing Play, moving the time slider or giving a real treatment puts the case back.
(() => {
  'use strict';
  if (typeof SC === 'undefined' || typeof ORB === 'undefined' || typeof THREE === 'undefined') return;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ez = k => { k = cl(k, 0, 1); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
  const safe = (f, d) => { try { return f(); } catch (e) { if (window.__s3dbg) window.__s3dbg.push(String(e && e.stack || e).slice(0, 260)); return d; } };
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, stageEl = document.querySelector('.stage');
  const phone = () => innerWidth <= 600;
  const st = {on: false, act: null, g: null, amp: 1, t0: 0, snap: null, drawn: 0, cam: null, free: false, W: 0, H: 0, off: [0, 0], key: ''};

  // ---------------------------------------------------------------- the ghost case
  const withG = f => { const real = SC; SC = st.g; try { return f(); } finally { SC = real; } };
  function ghost(S, ev) {
    const g = Object.assign({}, S, {events: [], log: [], reopen: {}, cache: new Map(), t: 0, dev: undefined, _mk: null, _mo: null, _icp: null, ghost: true});
    const r = SC; SC = g; try { simulate(); (ev || []).forEach(e => give(g, e[0], e[1])); if (ev && ev.length) simulate(); } catch (e) { console.warn('stage3d ghost', e); } finally { SC = r; }
    return g;
  }
  // a treatment given to the ghost at time t, without the messages and buttons that intervene() updates
  function give(g, k, t) {
    const side = g.type === 'diffuse' ? 0 : g.side || (g.site && /^[LR]_/.test(g.site) ? g.site[0] : 'R');
    g.dev = g.dev || {};
    if (k === 'evd') g.dev.evd = {t, level: 10, open: true, vol: 0};
    if (k === 'icp') g.dev.bolt = {t};
    if (k === 'ld') g.dev.ld = {t};
    if (k === 'burr') g.dev.sdd = {t, side: g.side || 'L'};
    if (k === 'dhc') g.dev.dhc = {t, side};
    if (k === 'evt' || k === 'tpa') for (const id of g.occl || []) g.reopen[id] = t + (k === 'evt' ? 35 : 45) / g.unitMin;
    g.events.push({t, type: k}); if (/^(coil|clip|fd|web|sac)$/.test(k)) g.events.push({t, type: 'secure'});
  }
  const MASSK = ['V', 'E', 'hydro', 'shift', 'T', 'uncal', 'central', 'tonsil', 'upward', 'effac', 'duret', 'edh'];
  // a large infarct swells over days 2 to 4; the running case stops at 24 hours, so the pressure step adds that swelling here
  const X7 = S => S && S.x7 && window.CASES7 && window.CASES7.X[S.x7] || null;   // details of the cases in cases7.js
  const bigInf = S => !X7(S) && S.kind === 'ischemic' && /malignant|large core|swell|carotid T/i.test(S.title || '');
  { const _m = massNow; massNow = function () { if (st.demo && SC === st.g) return Object.assign({V: 0, E: 0, hydro: 0, icp: 10, shift: 0, side: 0, T: 0, uncal: 0, central: 0, tonsil: 0, upward: 0, effac: 0, duret: 0, supra: 1}, st.mass); let o = _m(); if (SC === st.g && SC && SC.swell) { const a = st.amp, sd = /^R/.test((SC.occl || [])[0] || '') ? -1 : 1; return Object.assign({}, o, {side: sd, V: 0, E: 90 * a, effac: .5 * a, shift: 1.05 * a, uncal: cl((a - .45) / .5, 0, 1) * .8, central: cl((a - .75) / .25, 0, 1) * .4, icp: 10 + 24 * a * a, supra: 1}); }
      if (!st.on || SC !== st.g || st.amp >= 1) return o;
      const a = Math.max(.001, st.amp), r = Object.assign({}, o); for (const k of MASSK) if (typeof r[k] === 'number') r[k] *= a; r.icp = 10 + (r.icp - 10) * a;
      if (r.lm) r.lm = r.lm.map(L => Object.assign({}, L, {r: L.r * Math.cbrt(a)})); return r; }; }
  // the stroke colors on a cut face are a picture that is redrawn only when the open case changes. An act repaints the brain from the ghost, which the open case
  // never sees, so that picture stayed as it was when the slice opened (often before any tissue had died): tell it to redraw after every repaint.
  const seciStale = () => { if (typeof SECI !== 'undefined') SECI.tk = ''; };
  { const _p = paint; paint = function () { if (!st.on) return _p(); withG(() => { _p(); if (SC.kind === 'sah') PM.sahMat.opacity *= st.amp; }); seciStale(); }; }
  { const _a = applyMass; applyMass = function (f) { if (!st.on) return _a(f); const sw = st.g && st.g.swell; if (sw) MASSKINDS.add('ischemic'); try { withG(() => _a(f)); } finally { if (sw) MASSKINDS.delete('ischemic'); } }; }
  // ---------------------------------------------------------------- the side menu follows the step
  // The side menu sits beside the walkthrough so the vitals, ICP and CPP can be watched. While an act plays a moment of the case (the strip under the brain
  // shows its time and numbers), the Vitals boxes and the pupils line show that same moment. A still act (the patient, a treatment shown without the clock)
  // leaves the open case's own numbers in place.
  // How the numbers are read: the panel's own drawing code runs once on the ghost, into an empty stand-in for the panel, the way the trend chart reads its
  // look-ahead (TRD.busy keeps that pass out of the trend). The real panel is lifted out for that moment and put back untouched, so nothing else in the side
  // menu is redrawn (redrawing it made the chips under the case name blink off while a step played).
  const VF = {sig: '', at: 0, n: 0, got: null, key: '', shown: false, chain: null};
  const vfOn = () => st.on && !!st.g && !!st.act && !st.act.still && innerWidth > 900 && typeof TRD !== 'undefined' && !TRD.busy;
  const vfSig = () => [VF.n, st.g.t.toFixed(4), st.amp.toFixed(2), st.g.swell ? 1 : 0].join();
  function vfClear() { const el = $('#clin'); VF.shown = false; VF.key = ''; if (!el) return; el.querySelectorAll('.s3v,.s3vt').forEach(n => n.remove()); el.querySelectorAll('.s3h').forEach(n => n.classList.remove('s3h')); }
  function vfRead() {
    const el = $('#clin'); if (!el || !VF.chain) return;
    const side = el.closest('aside') || el.parentNode, before = new Map(); side.querySelectorAll('*').forEach(n => before.set(n, [n.parentNode, n.nextSibling]));
    const scr = []; for (let p = el.parentElement; p; p = p.parentElement) if (p.scrollTop) scr.push([p, p.scrollTop]);
    // the drawing code also writes the case line on the Cases tab (#scSum) and the small vitals bar (#cmini): they get a stand-in too
    const act = document.activeElement, also = ['#scSum', '#cmini'].map(q => $(q)).filter(n => n && n.parentNode).map(n => [n, n.cloneNode(false)]), tmp = el.cloneNode(false);
    VF.got = null; el.replaceWith(tmp); for (const [n, c] of also) n.replaceWith(c); TRD.busy = true;
    try { withG(() => VF.chain()); const v = tmp.querySelector('.vit'), p = tmp.querySelector('.pup'), nt = tmp.querySelector('.bvnote');
      if (v) VF.got = {v: v.innerHTML, p: p ? p.innerHTML : null, n: nt ? nt.outerHTML : '', t: st.g.swell ? 'Day ' + Math.round(1 + st.amp * 3) : withG(() => fmtT(Math.max(0, st.g.t)))}; }
    catch (e) { if (window.__s3dbg) window.__s3dbg.push('vitals: ' + String(e && e.stack || e).slice(0, 240)); }
    finally { TRD.busy = false;
      // anything the pass borrowed from the page (the panel keeps a few buttons and moves them into each new drawing) goes back where it was
      const took = []; for (const c of [tmp, ...also.map(x => x[1])]) c.querySelectorAll('*').forEach(n => { if (before.has(n) && !took.some(x => x.contains(n))) took.push(n); });
      tmp.replaceWith(el); for (const [n, c] of also) if (c.parentNode) c.replaceWith(n);
      for (const n of took) { const [par, nx] = before.get(n); try { par.insertBefore(n, nx && nx.parentNode === par ? nx : null); } catch (e) {} }
      for (const [p, y] of scr) if (p.scrollTop !== y) p.scrollTop = y;
      if (act && act !== document.activeElement && el.contains(act)) try { act.focus({preventScroll: true}); } catch (e) {} }
  }
  // The step's numbers go in a twin of the Vitals boxes placed after the real ones, which are only hidden: the tools that read the open case's vitals from the
  // panel (the Neuro ICU readings, the trend chart) take the first match and so still get the real patient.
  function vfShow() {
    const g = VF.got, el = $('#clin'); if (!el) return; if (!g) { if (VF.shown) vfClear(); return; }
    const key = g.v + '|' + g.p + '|' + g.n + '|' + g.t; if (VF.shown && key === VF.key && el.querySelector('.vit.s3v')) return;
    vfClear(); const v = el.querySelector('.vit'); if (!v) return;
    const twin = (real, html) => { const n = document.createElement('div'); n.className = real.className + ' s3v'; n.innerHTML = html; real.classList.add('s3h'); real.after(n); return n; };
    const nt = el.querySelector('.bvnote'); if (nt) nt.classList.add('s3h'); const p = el.querySelector('.pup'); if (p && g.p != null) twin(p, g.p);
    const gv = twin(v, g.v); if (g.n) { gv.insertAdjacentHTML('afterend', g.n); gv.nextElementSibling.classList.add('s3v'); }
    // the note goes in the Vitals heading, not above the boxes: a line of its own would push the first row of numbers off the bottom of a laptop window
    let h = v.previousElementSibling; while (h && h.tagName !== 'H2') h = h.previousElementSibling;
    const tag = document.createElement(h ? 'span' : 'p'); tag.className = 's3vt'; tag.textContent = '🎬 at this step' + (g.t ? ' · ' + g.t : ''); tag.title = 'These numbers follow the step that Step by step is playing. Close Step by step to see the patient as they are now.';
    if (h) h.appendChild(tag); else gv.insertBefore(tag, gv.firstChild);
    VF.shown = true; VF.key = key;
  }
  const vfTick = now => { if (!vfOn()) { if (VF.shown || VF.got) { VF.got = null; safe(vfClear); } return; }
    const sig = vfSig(); if (sig !== VF.sig && now - VF.at > 500) { VF.at = now; VF.sig = sig; safe(vfRead); safe(vfShow); } };
  // when the panel is redrawn for its own reasons while an act plays, the twin goes back in
  { const _c = VF.chain = clinical; clinical = function () { const r = _c.apply(this, arguments); VF.shown = false; if (vfOn() && VF.got) safe(vfShow); return r; }; }
  const coreMl = () => safe(() => REG.reduce((a, r, i) => a + (RT[i] ? r.vol * RC[i] / RT[i] : 0), 0), 0);
  const penMl = () => safe(() => REG.reduce((a, r, i) => a + (RT[i] ? r.vol * RP[i] / RT[i] : 0), 0), 0);

  // ---------------------------------------------------------------- where things are
  const find = n => safe(() => XE.find(x => x.name === n || x.name.toLowerCase().startsWith(n.toLowerCase())), null);
  const partOf = n => /falx|tentori|foramen magnum|skull|dura|petrous|clivus/i.test(n) ? 3 : /cerebell|vermis|tonsil|flocc|fourth|dentate/i.test(n) ? 2 : /midbrain|pons|pontine|medull|peduncle|substantia|red nucleus|coeruleus|aqueduct|cn |nerve/i.test(n) ? 1 : 0;
  function at(n) { const x = find(n); if (!x) return null; const p = v3(x.c.x, x.c.y, x.c.z), d = safe(() => dfV(p, partOf(n)), null); if (d && isFinite(d.x)) p.add(d); return p; }
  const regC = {};
  function regAt(r) {
    if (regC[r]) return regC[r]; let x = 0, y = 0, z = 0, n = 0; const p = v3(0, 0, 0);
    for (const s of SIM) { if (!s.reg || !s.reg.length) continue; const a = s.mesh.geometry.attributes.position; for (let i = 0; i < a.count; i += 2) if (s.reg[i] === r) { p.fromBufferAttribute(a, i).add(s.mesh.position); x += p.x; y += p.y; z += p.z; n++; } }
    return n ? (regC[r] = v3(x / n, y / n, z / n)) : null;
  }
  const SN2 = s => s > 0 ? 'Left' : 'Right';
  const WHERE = {   // structures behind each diagnosis whose damage is not one lump: [name, what goes wrong there]
    ad: [['Left hippocampus', 'Memory fails first'], ['Left parahippocampal gyrus', 'Tangles start here'], ['Left precuneus', 'Shrinks early'], ['Left temporal lobe', 'Naming and faces']],
    eoad: [['Left precuneus', 'Shrinks early'], ['Left hippocampus', 'Memory']],
    ftd: [['Left orbital gyri', 'Judgment and behavior'], ['Left temporal pole', 'Meaning of words'], ['Left frontal lobe', 'Planning, drive'], ['Left nucleus accumbens', 'Craving, overeating']],
    vad: [['Left periventricular white matter', 'Small-vessel damage'], ['Left thalamus', 'Lacunes slow thinking'], ['Left putamen', 'Lacunes, stiff walk']],
    nph: [['Left lateral ventricle', 'Enlarged by CSF'], ['Left periventricular white matter', 'Leg and bladder fibers stretched'], ['Corpus callosum', 'Bowed upward']],
    pd: [['Left substantia nigra', 'Dopamine cells die'], ['Left putamen', 'Loses its dopamine'], ['Left subthalamic nucleus', 'Overactive; DBS target'], ['Left locus coeruleus', 'Sleep, blood pressure']],
    dlb: [['Left lateral occipital gyri', 'Visual hallucinations'], ['Left substantia nigra', 'Parkinsonism'], ['Left cingulate gyrus', 'Attention comes and goes']],
    ms: [['Left periventricular white matter', 'Typical plaques'], ['Corpus callosum', 'Plaques at right angles'], ['Optic nerves and chiasm', 'Painful visual loss'], ['Left middle cerebellar peduncle', 'Double vision, unsteady']],
    hd: [['Left caudate nucleus', 'Shrinks first: chorea'], ['Left putamen', 'Movement control'], ['Left frontal lobe', 'Irritable, impulsive']],
    se: [['Left hippocampus', 'Most easily injured by seizures'], ['Left temporal lobe', 'Common seizure focus'], ['Left thalamus', 'Spreads it to both sides']],
    bmen: [['Subarachnoid space', 'Pus and inflamed CSF'], ['Left lateral ventricle', 'CSF outflow can block'], ['Left vestibulocochlear nerve', 'Hearing loss'], ['Pons', 'Pus collects at the base']],
    hsv: [['Left temporal pole', 'Virus enters here'], ['Left insula', 'Swells early'], ['Left hippocampus', 'Memory loss'], ['Left orbital gyri', 'Behavior change']],
    hyd: [['Left lateral ventricle', 'Swells with CSF'], ['Third ventricle', 'Bulges'], ['Cerebral aqueduct', 'Narrowest point'], ['Midbrain', 'Upgaze lost']],
    pres: [['Left occipital lobe', 'Leaky vessels: visual loss'], ['Left parietal lobe', 'Swelling'], ['Left occipital pole', 'Fewest sympathetic nerves']],
    ods: [['Pons', 'Myelin stripped in the center'], ['Left thalamus', 'Outside the pons in 1 in 10'], ['Left medullary pyramid', 'Motor fibers: locked-in']],
    bd: [['Pons', 'No brainstem reflexes'], ['Medulla oblongata', 'No drive to breathe'], ['Midbrain', 'Pupils fixed']],
    awd: [['Left hippocampus', 'Glutamate overactive'], ['Left locus coeruleus', 'Norepinephrine surge'], ['Left amygdala', 'Fear, agitation']],
    del: [['Left frontal lobe', 'Attention fails'], ['Left thalamus', 'Gate for alertness'], ['Left locus coeruleus', 'Arousal swings']],
    nmda: [['Left hippocampus', 'Most NMDA receptors'], ['Left frontal lobe', 'Psychosis, agitation'], ['Left putamen', 'Face and limb movements'], ['Medulla oblongata', 'Under-breathing']],
    wern: [['Mammillary body', 'Memory: Korsakoff'], ['Third ventricle', 'Damage lines its walls'], ['Periaqueductal gray', 'Eye movements'], ['Vermis', 'Unsteady walk']],
    he: [['Left globus pallidus', 'Manganese builds up'], ['Left frontal lobe', 'Astrocytes swell'], ['Left thalamus', 'Alertness fades']],
    nms: [['Hypothalamus', 'Temperature control lost'], ['Left putamen', 'Rigid muscles'], ['Left substantia nigra', 'Dopamine blocked']],
    ss: [['Pons', 'Serotonin nuclei overdriven'], ['Hypothalamus', 'Fever, sweating'], ['Medulla oblongata', 'Pulse and pressure']],
    psh: [['Hypothalamus', 'Storm center, no brake'], ['Left insula', 'The brake that was lost'], ['Medulla oblongata', 'Pulse, BP, sweat']],
    mg: [['Left oculomotor nerve', 'Nerve is normal'], ['Left superior rectus', 'Tires: double vision'], ['Left levator palpebrae', 'Tires: drooping lid']],
    gbs: [['Left facial nerve', 'Myelin stripped: weak face'], ['Left vagus nerve', 'Swallow, unstable pulse'], ['Left glossopharyngeal nerve', 'Gag weak']],
    co: [['Left globus pallidus', 'Injured first'], ['Left hippocampus', 'Memory problems later'], ['Left centrum semiovale', 'White matter, weeks later']],
    abs: [['Right frontal lobe', 'Abscess'], ['Right lateral ventricle', 'Rupture here is the danger']],
    conc: [['Corpus callosum', 'Fibers stretched'], ['Midbrain', 'Brief loss of consciousness'], ['Left frontal lobe', 'Slow thinking']],
    dai: [['Corpus callosum', 'Sheared fibers'], ['Midbrain', 'Deep coma'], ['Left centrum semiovale', 'Gray-white junction']],
    bsf: [['Left petrous ridge', 'Fracture line'], ['Left facial nerve', 'Facial palsy'], ['Left vestibulocochlear nerve', 'Hearing loss'], ['Left middle meningeal artery', 'Can tear']],
    vs: [['Left vestibulocochlear nerve', 'Tumor grows on it'], ['Left facial nerve', 'Stretched'], ['Left trigeminal nerve', 'Numb face'], ['Fourth ventricle', 'Can be blocked']],
    pit: [['Optic nerves and chiasm', 'Pressed: outer fields lost'], ['Pituitary gland', 'Hormones fail'], ['Left abducens nerve', 'Double vision']],
    pf: [['Fourth ventricle', 'Blocked'], ['Vermis', 'Unsteady trunk'], ['Pons', 'Pressed forward'], ['Left cerebellar tonsil', 'Pushed down']],
  };
  Object.assign(WHERE, window.CASES8 ? window.CASES8.where : {});   // cases8.js
  const typeOf = S => S.type || S.kind;

  // the time course worth watching, in the units of the case
  function span(S) {
    const m = S.tmax || 1, c7 = X7(S); if (c7 && c7.mm) return [0, Math.min(m, Math.max(c7.mm.t[1], (c7.mm.te || [0, 0])[1]) * 1.05)];
    if (S.kind === 'ischemic') return [0, 360]; if (S.kind === 'watershed') return [0, 240];
    if (S.kind === 'ich') return [0, 30]; if (S.kind === 'sah') return [0, .3];
    if (S.kind === 'venous') return [0, 30];
    if (S.kind === 'hern') return S.type === 'edh' ? [0, 105] : S.type === 'csdh' ? [0, .8 * m] : S.type === 'diffuse' ? [0, 34] : [0, 125];
    if (S.kind === 'tbi') return [0, Math.min(m, 40)];
    if (S.kind === 'emerg' && S.type === 'hyg') return [0, 6];   // the fluid as found; later it shrinks by itself, which would not match the 9 mm in the text
    return [0, .6 * m];
  }
  // everything about the open case that the acts need: lesion position at its worst, side, mass effect
  let IC = {};
  function info(S) {
    if (IC.S === S) return IC;
    const sp = span(S), o = {S, sp, g: ghost(S)}; const was = [st.on, st.g, st.amp];
    st.on = true; st.g = o.g; st.amp = 1; o.g.t = sp[1];
    safe(() => { paint(); applyMass(true); paint(); });
    o.m = withG(() => safe(() => Object.assign({}, massNow()), {}));
    ROOT.updateMatrixWorld(true);
    o.L = withG(() => safe(() => focusPt(), v3(0, -1, 0))).clone();
    // a stroke: the middle of the damaged tissue. focusPt() takes the clot marker instead whenever that marker happens to be showing, and the clot sits at the base
    // of the brain, so the same step cut the brain at the basal ganglia on one visit and through the midbrain on the next.
    if (/ischemic|watershed|venous/.test(S.kind)) { const c = safe(() => { let x = 0, y = 0, z = 0, n = 0; const v = v3(0, 0, 0); for (const q of SIM) { const col = q.col, src = MODE === 'lobe' ? q.lobe : MODE === 'terr' ? q.terr : q.nat; if (!col || !src) continue; const a = q.mesh.geometry.attributes.position, mw = q.mesh.matrixWorld; for (let i = 0; i < a.count; i += 3) { const j = 3 * i; if (Math.abs(col[j] - src[j]) + Math.abs(col[j + 1] - src[j + 1]) + Math.abs(col[j + 2] - src[j + 2]) < .14) continue; v.fromBufferAttribute(a, i).applyMatrix4(mw); x += v.x; y += v.y; z += v.z; n++; } } return n > 30 ? v3(x / n, y / n, z / n).lerp(v3(0, -1, 0), .18) : null; }, null); if (c) o.L = c; }
    if (S.kind === 'sah' || S.kind === 'aneu') o.L = safe(() => aneuPos(S.site).clone(), o.L);
    if (S.kind === 'ich') { const s = ICHSITE[S.site]; o.L = warp(v3(s[0], s[1], s[2])); o.L.add(safe(() => dfV(o.L, s[4] ? 0 : 2), v3(0, 0, 0))); }
    o.r = S.kind === 'ich' ? Math.cbrt(3 * o.m.V / (4 * PI)) : 1.3;
    o.side = S.kind === 'ich' || S.kind === 'hern' ? o.m.side || 0 : S.side === 'L' ? 1 : S.side === 'R' ? -1 : S.occl && S.occl[0] && /^[LR]_/.test(S.occl[0]) ? (S.occl[0][0] === 'L' ? 1 : -1) : Math.abs(o.L.x) > .5 ? Math.sign(o.L.x) : 0;
    if (S.type === 'mix') o.side = o.m.side || Math.sign(Math.abs(o.L.x) > .5 ? o.L.x : 0);
    o.infra = S.type === 'mix' ? o.m.supra === 0 : S.kind === 'ich' ? !o.m.supra : X7(S) && X7(S).pf ? true : S.type === 'pf' || S.type === 'vs' || (S.kind === 'ischemic' && /BA|SCA|PICA|AICA|VA|pon/.test((S.occl || []).join()));
    o.defs = withG(() => safe(() => deficits(symNow()), [])).slice(0, 6);
    o.icp = o.m.icp || 10; o.pup = withG(() => safe(() => pupils(), null));
    [st.on, st.g, st.amp] = was; return IC = o;
  }

  // ---------------------------------------------------------------- views
  const CUTR = {cor: .7, sag: .68};
  const out = p => { const d = p.clone().sub(v3(0, -1, 0)), n = d.length() || 1; return n < 1.2 ? [.7, 1.25] : [Math.atan2(d.x, d.z), cl(Math.acos(cl(d.y / n, -1, 1)), .4, PI - .5)]; };
  const LAYERS = ['cortex', 'cbl', 'bs', 'deep', 'vent', 'art', 'vein', 'flow', 'skull', 'men', 'dura', 'land', 'labels', 'dev', 'hern', 'path'];
  // a clot over the surface hides the brain under it: steps that point at the brain make it see-through
  function clotOp(o) { for (const P of [PM.sdhL, PM.sdhR]) if (P && P.material) { P.material.opacity = o; P.material.depthWrite = o > .5; } }
  // a view borrowed from the case's guide: its own code sets the layers and the cut, and where it wanted to fly becomes the camera of the act
  function lookRaw(v) {
    safe(() => hideHemi(null)); clipFlip = null; clotOp(.92); safe(() => v.raw()); safe(() => cortVessels(!!v.cortv)); safe(() => setSlice('off')); safe(() => setAngio(false)); if (v.no) setLayer(v.no, false);
    if (FLY) { v.th = FLY.th1; v.ph = FLY.ph1; v.tg = FLY.t1.clone(); v.half = FLY.r1 * Math.tan(17 * PI / 180) * .96; FLY = null; }
    v.on = LAYERS.filter(k => G[k] && G[k].visible).join(' ');
  }
  function look(v) {
    if (v.raw) return lookRaw(v);
    const L = v.on || ''; const has = k => L.includes(k + ' ') || L.endsWith(k);
    safe(() => setSlice('off')); safe(() => setAngio(false)); safe(() => hideHemi(null));
    if (CUT !== 'none' && !v.cut) setCut('none');
    for (const k of LAYERS) if (G[k]) { const base = /cortex|cbl|bs|path/.test(k) || (v.cut && /deep|vent/.test(k)); setLayer(k, k === 'dev' ? true : base ? !has('no' + k) : has(k)); }
    if (!v.cut) safe(() => cortVessels(!!v.cortv));
    setOpacity(v.op == null ? 1 : v.op);
    clotOp(v.clot == null ? .92 : v.clot);
    if (v.cut === 'cor') setCut('cor', cl(v.z / 8.5, -1, 1));
    else if (v.cut === 'sag') { let x = v.x; if (Math.abs(x) < .64) x = x < 0 ? -.66 : .66; setCut('sag', cl(x / 7, -1, 1)); if (x < 0) clipFlip = [v3(1, 0, 0), -x]; else clipFlip = null; if (clipFlip) clipPlane.set(...clipFlip); }
    else if (v.cut === 'ax') { setCut('ax', cl((v.y - 1) / 5, -1, 1)); clipFlip = [v3(0, 1, 0), -v.y]; clipPlane.set(...clipFlip); }
    if (v.cut !== 'ax' && v.cut !== 'sag') clipFlip = null;
    if (v.cut) safe(() => secUpdate());
    if (v.skullOp != null) safe(() => {});
  }
  let clipFlip = null;
  // half = half-height of what must fit in the free part of the screen, in model units
  const V = {
    cor: (z, half = 7.4, tg) => ({cut: 'cor', z, th: .1, ph: 1.47, half, tg: tg || v3(0, -1.9, z), on: 'dura'}),
    sag: (x, half = 5.4, tg) => ({cut: 'sag', x, th: Math.sign(x) * PI / 2 - .06 * Math.sign(x), ph: 1.5, half, tg: tg || v3(x, -3.4, -2.2), on: 'dura'}),
    ax: (y, half = 8, tg) => ({cut: 'ax', y, th: 0, ph: PI - .035, half, tg: tg || v3(0, y, -.4), on: ''}),
    close: (p, half = 5, op = .16, on = '') => { const [th, ph] = out(p); return {th, ph, half, tg: p.clone(), op, on}; },
    base: (p, half = 3.4, th = .35, ph = 2.1) => ({th, ph, half, tg: p.clone(), op: .07, on: 'art flow'}),
    whole: (th = .8, ph = 1.2, on = '', op = 1) => ({th, ph, half: 8.6, tg: v3(0, -1.4, -.3), op, on}),
  };
  const cutX = L => { const x = Math.abs(L.x) < .66 ? .68 * (L.x < 0 ? -1 : 1) : L.x; return x; };

  // free part of the 3D stage: what the step box does not cover
  function freeRect() {
    const s = stageEl.getBoundingClientRect(), p = document.getElementById('cwpan'), r = {l: 0, t: 0, r: s.width, b: s.height};
    if (p && p.classList.contains('on')) { const q = p.getBoundingClientRect(); const ox = Math.min(q.right, s.right) - Math.max(q.left, s.left), oy = Math.min(q.bottom, s.bottom) - Math.max(q.top, s.top);
      if (ox > 40 && oy > 40) { if (phone() || ox > s.width * .75) { if (q.top - s.top > s.bottom - q.bottom) r.b = Math.max(80, q.top - s.top); else r.t = Math.min(s.height - 80, q.bottom - s.top); } else if (q.left - s.left > s.right - q.right) r.r = Math.max(160, q.left - s.left); else r.l = Math.min(s.width - 160, q.right - s.left); } }
    const tt = document.getElementById('ttl'); if (tt && tt.offsetHeight) { const q = tt.getBoundingClientRect(); if (q.bottom - s.top < s.height * .3 && q.bottom - s.top > r.t) r.t = q.bottom - s.top + 4; }
    if (st.on) r.b -= bar.offsetHeight + 6;
    // the "Hide panel" tab hangs over the right edge of the stage: labels of the right column stop before it (they ran under it and lost their last letters)
    { const tb = document.getElementById('pnlTab'); if (tb && tb.offsetWidth && !phone()) { const q = tb.getBoundingClientRect(), x0 = q.left - s.left; if (x0 < r.r && q.right - s.left > r.r - 60 && q.bottom - s.top > r.t && q.top - s.top < r.b) r.rl = x0 - 2; } }
    r.w = r.r - r.l; r.h = r.b - r.t; r.W = s.width; r.H = s.height; return r;
  }
  // hw = half-width of a tall, narrow subject (a spine, a whole body): it may then use the full height of the screen
  const radius = (half, f, hw) => { const w = f.w * (phone() ? .92 : .8), h = f.h * .94, k = hw ? Math.max(half / Math.max(90, h), hw / Math.max(90, w)) : half / Math.max(90, Math.min(h, w)); return k * f.H / Math.tan(17 * PI / 180); };
  function camTo(v, d) {
    if (st.free) return; const f = freeRect(), r1 = radius(v.half, f, v.hw); FLY = null; safe(() => { ORB.spin = false; $('#spin').classList.remove('on'); });
    let dth = v.th - ORB.th; while (dth > PI) dth -= 2 * PI; while (dth < -PI) dth += 2 * PI;
    st.cam = {v, k: 0, d: calm ? .01 : d || 1.5, a: [ORB.th, ORB.ph, ORB.r], b: [ORB.th + dth, cl(v.ph, .03, PI - .03), r1], t0: ORB.tg.clone(), t1: v.tg.clone()};
  }
  function camTick(dt) {
    const f = freeRect(), dx = Math.round(f.W / 2 - (f.l + f.r) / 2), dy = Math.round(f.H / 2 - (f.t + f.b) / 2);
    const k = calm ? 1 : Math.min(1, dt * 5); st.off[0] += (dx - st.off[0]) * k; st.off[1] += (dy - st.off[1]) * k; if (Math.abs(st.off[0] - dx) < .6) st.off[0] = dx; if (Math.abs(st.off[1] - dy) < .6) st.off[1] = dy;
    const key = [f.W, f.H, st.off[0].toFixed(1), st.off[1].toFixed(1)].join(); if (key !== st.key) { st.key = key; camera.setViewOffset(f.W, f.H, st.off[0], st.off[1], f.W, f.H); }
    st.f = f; st.dt = dt; const c = st.cam; if (!c || st.free) return;
    if (c.k < 1) { c.k = Math.min(1, c.k + dt / c.d); const e = ez(c.k); ORB.th = mix(c.a[0], c.b[0], e); ORB.ph = mix(c.a[1], c.b[1], e); ORB.r = mix(c.a[2], c.b[2], e); ORB.tg.lerpVectors(c.t0, c.t1, e); }
    else { const r = radius(c.v.half, f, c.v.hw); ORB.r += (r - ORB.r) * k; if (c.v.drift && !calm) { c.dr = (c.dr || 0) + dt; ORB.th = c.b[0] + Math.sin(c.dr * .35) * c.v.drift; } }
  }

  // ---------------------------------------------------------------- moving parts
  const FX = new THREE.Group(); FX.name = 'stage3d'; scene.add(FX);
  let B3 = null; const blood = () => B3 || (B3 = {rbc: (safe(() => window.AnimLook.blood3(THREE).rbc, null)) || new THREE.SphereGeometry(1, 12, 8), mRbc: c => new THREE.MeshPhysicalMaterial({color: c, roughness: .38, clearcoat: .6, clearcoatRoughness: .3, emissive: c, emissiveIntensity: .12})});
  const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), SV = v3(1, 1, 1), EU = new THREE.Euler();
  let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  function cells(n, col) { const b = blood(), g = b.rbc; g.computeBoundingSphere && g.computeBoundingSphere(); const m = b.mRbc(col); m.clippingPlanes = null; const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.userData.u = 1 / ((g.boundingSphere && g.boundingSphere.radius) || 1); o.renderOrder = 1300; FX.add(o); return o; }
  function put(o, i, p, r, spin) { EU.set(spin, spin * 1.7 + i, i * .7); QT.setFromEuler(EU); const s = r * o.userData.u; SV.set(s, s, s); M4.compose(p, QT, SV); o.setMatrixAt(i, M4); }
  const HID = v3(0, -500, 0);
  // blood spraying from a torn artery and swirling into the clot, kept in front of a cut face when there is one
  function jet(o) {
    const n = phone() ? 46 : 90, m = cells(n, o.col || 0xd01828), P = []; for (let i = 0; i < n; i++) P.push({u: rnd(), a: rnd() * 6.28, b: rnd() * 2 - 1, k: .35 + .65 * rnd(), s: .5 + rnd() * .7});
    const p = v3(0, 0, 0), q = v3(0, 0, 0), nrm = v3(0, 0, 0);
    return (lt, dt) => { const run = o.on(lt), c = o.to(), R = o.r(), f = o.from(); nrm.copy(clipPlane.normal).negate();
      const beat = calm ? 1 : .55 + .9 * Math.pow(Math.max(0, Math.sin(lt * 7.5)), 3);
      P.forEach((a, i) => { if (run > .02 || a.u > .02) a.u += dt * .55 * a.s * beat; if (a.u >= 1) a.u = run > .02 ? 0 : 1; if (a.u >= 1 || (a.u < .04 && run < .02)) { put(m, i, HID, .001, 0); return; }
        const s = Math.sqrt(1 - a.b * a.b); q.set(Math.cos(a.a) * s, a.b, Math.sin(a.a) * s).multiplyScalar(R * a.k * .92).add(c); const e = 1 - Math.pow(1 - a.u, 1.8); p.lerpVectors(f, q, e); const w = Math.sin(a.u * PI) * R * .18; p.x += Math.sin(a.a * 3 + lt * 2) * w; p.y += Math.cos(a.a * 2 + lt * 2.3) * w;
        if (CUT !== 'none') { const d = clipPlane.distanceToPoint(p); p.addScaledVector(clipPlane.normal, -d - .07); }
        put(m, i, p, (o.size || .085) * (1 - .55 * Math.max(0, a.u - .6) / .4), lt * 4 + i); }); m.instanceMatrix.needsUpdate = true; };
  }
  const defP = (e, p) => { const d = safe(() => dfV(p, e.dpart), null); return d && isFinite(d.x) ? p.add(d) : p; };
  const artAt = p => { let b = null, bd = 1e9; const q = v3(0, 0, 0); for (const e of ART) { if (!e.curve) continue; for (let i = 0; i <= 8; i++) { e.curve.getPointAt(i / 8, q); const d = q.distanceToSquared(p); if (d < bd) { bd = d; b = q.clone(); } } } return b; };
  // the route blood takes to an artery or vein: the edges upstream of it, joined end to end
  function route(id, up = 3) {
    const list = [EI[id]]; let e = EI[id]; if (!e) return null;
    for (let i = 0; i < up; i++) { const q = E.find(x => x.kind === e.kind && x.b === e.a && !list.includes(x)); if (!q) break; list.unshift(q); e = q; }
    const pts = []; list.forEach(x => { for (let i = 0; i <= 14; i++) if (i || !pts.length) pts.push(x.curve.getPointAt(i / 14)); });
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = 300; const lens = list.map(x => x.curve.getLength()), tot = lens.reduce((a, b) => a + b, 0);
    // w(u): how wide the vessel really is at the share u of the route (brainlook.js), with soft steps where one vessel goes over into the next
    const end = []; lens.reduce((a, b) => { end.push((a + b) / tot); return a + b; }, 0); const w1 = u => { let k = 0; while (k < list.length - 1 && u > end[k]) k++; const a = k ? end[k - 1] : 0, e = list[k]; return e.r * BL.taper(e)(cl((u - a) / Math.max(1e-6, end[k] - a), 0, 1)); }, h = Math.min(.04, .18 / tot);
    const w = u => (w1(cl(u - h, 0, 1)) + 2 * w1(cl(u, 0, 1)) + w1(cl(u + h, 0, 1))) / 4;
    return {c, list, tot, w, stop: (tot - lens[lens.length - 1] * (1 - (EI[id].len > 2 ? .12 : .4))) / tot, r: EI[id].r};
  }
  // red cells streaming along a route, slowing and stacking up behind a blockage
  function stream(R, o) {
    const n = phone() ? 70 : 130, m = cells(n, o.col || 0xa01322), P = []; for (let i = 0; i < n; i++) P.push({u: rnd(), a: rnd() * 6.28, k: Math.sqrt(rnd()), s: .8 + .4 * rnd()}); const p = v3(0, 0, 0), t = v3(0, 0, 0), s1 = v3(0, 0, 0), s2 = v3(0, 0, 0);
    return (lt, dt) => { const bl = o.block(lt), beat = o.col ? .5 : calm ? 1 : .6 + .9 * Math.pow(Math.max(0, Math.sin(lt * 7.5)), 3), v = 1.9 / R.tot * (o.speed || 1);
      P.forEach((a, i) => { let sp = v * a.s * beat; if (bl > .5) { const d = R.stop - .02 - a.u; if (d < 0) sp = 0; else sp *= cl(d * 5, 0, 1) * .55; } a.u += dt * sp; if (a.u > 1) a.u -= 1;
        const gone = bl > .5 && a.u > R.stop + .005; if (gone) { put(m, i, HID, .001, 0); if (o.block(lt + 1) < .5) a.u = rnd(); return; }
        R.c.getPointAt(cl(a.u, 0, .999), p); R.c.getTangentAt(cl(a.u, 0, .999), t); s1.set(0, 1, 0).cross(t).normalize(); s2.crossVectors(t, s1); const wd = R.w(cl(a.u, 0, 1)), rr = wd * .74 * a.k; p.addScaledVector(s1, Math.cos(a.a + lt * .4) * rr).addScaledVector(s2, Math.sin(a.a + lt * .4) * rr); put(m, i, p, Math.min(.07, wd * .36), lt * 3 + i); }); m.instanceMatrix.needsUpdate = true; };
  }
  // the wall as wet glass so the cells inside can be seen; the solid vessels of the route are away meanwhile
  let GLASS = null;
  const glassy = on => { if (GLASS) for (const e of GLASS) e.mesh.visible = !on; };
  function glass(R, col) { const g = BL.tube(R.c, u => R.w(u) * 1.03, {sides: phone() ? 16 : 24, fine: .07}), m = new THREE.MeshPhysicalMaterial({color: col || 0xb04a56, roughness: .3, clearcoat: .7, clearcoatRoughness: .15, transparent: true, opacity: .36, side: THREE.DoubleSide, depthWrite: false}); const o = new THREE.Mesh(g, m); o.userData.look = 'none'; o.renderOrder = 1310; o.frustumCulled = false; FX.add(o); GLASS = R.list; glassy(1); return o; }
  function lumpGeo(r, sd) { const g = new THREE.IcosahedronGeometry(r, 4), a = g.attributes.position, p = v3(0, 0, 0); for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); const n = p.clone().normalize(), k = 1 + .14 * Math.sin(n.x * 5 + sd) * Math.cos(n.y * 6 + sd) + .07 * Math.sin(n.z * 13 + n.x * 9); a.setXYZ(i, p.x * k, p.y * k, p.z * k); } g.computeVertexNormals(); { const N = g.attributes.normal, M = new Map(), K = []; for (let i = 0; i < a.count; i++) { const k = [a.getX(i), a.getY(i), a.getZ(i)].map(v => Math.round(v / r * 1e4)).join(); let s = M.get(k); if (!s) M.set(k, s = [0, 0, 0]); K.push(s); s[0] += N.getX(i); s[1] += N.getY(i); s[2] += N.getZ(i); } for (let i = 0; i < a.count; i++) { const q = K[i], l = Math.hypot(...q) || 1; N.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); } } return g; }
  // a clot that rides the stream and lodges at the blockage (dark red with paler fibrin)
  function embolus(R, o) {
    const m = new THREE.Mesh(lumpGeo(R.r * .98, 3), new THREE.MeshPhysicalMaterial({color: 0x5c1019, roughness: .42, clearcoat: .7, clearcoatRoughness: .25})); m.renderOrder = 1305; FX.add(m); const p = v3(0, 0, 0), t = v3(0, 0, 0);
    return lt => { const u = o.at(lt); if (u == null) { m.visible = false; return; } m.visible = true; const k = o.size ? o.size(lt) : 1; R.c.getPointAt(cl(u, 0, .995), p); R.c.getTangentAt(cl(u, 0, .995), t); m.position.copy(p); m.quaternion.setFromUnitVectors(v3(0, 0, 1), t); const q = k * Math.min(1, R.w(u) / R.r); m.scale.set(q, q, 1.7 * q); if (u < R.stop - .01) m.rotateZ(lt * 2); };
  }
  function stent(R, o) { const pts = [], n = 6; const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({color: 0xcfd6dc, metalness: .9, roughness: .25}); const L = Math.min(.12, .9 / R.tot);
    for (let k = 0; k < n; k++) for (const dir of [1, -1]) { const q = []; for (let i = 0; i <= 30; i++) { const u = cl(R.stop - L + 2 * L * i / 30, .001, .999), p = R.c.getPointAt(u), t = R.c.getTangentAt(u), s1 = v3(0, 1, 0).cross(t).normalize(), s2 = v3(0, 0, 0).crossVectors(t, s1), a = k / n * 6.283 + dir * i * .34; const rs = R.w(u) * .94; q.push(p.addScaledVector(s1, Math.cos(a) * rs).addScaledVector(s2, Math.sin(a) * rs)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 60, .012, 5), m)); }
    FX.add(g); return lt => { const k = o.at(lt); g.visible = k > 0; g.traverse(x => { if (x.isMesh) { x.geometry.setDrawRange(0, Math.floor(x.geometry.index.count * cl(k, 0, 1))); } }); }; }
  // a soft halo that marks a target
  function halo(p, r, col = 0x7fe3ff) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: .16, depthWrite: false, depthTest: false})); m.renderOrder = 1295; m.position.copy(p); FX.add(m); return lt => { const k = (lt * .7) % 1; m.scale.setScalar(r * (1 + (calm ? 0 : .35 * k))); m.material.opacity = calm ? .16 : .24 * (1 - k); }; }
  function clearFx() { glassy(0); GLASS = null; for (const o of [...FX.children]) { FX.remove(o); o.traverse(x => { if (x.geometry && !(B3 && x.geometry === B3.rbc)) x.geometry.dispose(); if (x.material) x.material.dispose(); }); } }

  // ---------------------------------------------------------------- labels, arrows and the status strip
  const css = document.createElement('style'); css.textContent = `
#s3lay{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:hidden;font-family:"Source Sans 3",system-ui,sans-serif}
#s3lay svg{position:absolute;inset:0;width:100%;height:100%}
#clin .s3h{display:none!important}
#clin .s3vt{padding:1px 8px;border-radius:12px;background:#11303f;border:1px solid #2c6a86;color:#bfe6f7;font-size:13px;font-weight:500;line-height:1.5;white-space:normal;min-width:0}
#clin h2 .s3vt{order:1;margin-left:6px}#clin h2 .bcv-ctl{order:2}#clin .vit>.s3vt{grid-column:1/-1;margin:0;justify-self:start}
#clin .vit.s3v{outline:1px solid #2c6a86;outline-offset:5px;border-radius:9px}
#s3lay .s3l{position:absolute;left:0;top:0;max-width:190px;background:rgba(8,14,20,.86);border:1px solid #35566a;border-radius:8px;padding:4px 8px;color:#dfe9f1;font-size:13px;line-height:1.25;opacity:0;transition:opacity .45s;box-sizing:border-box}
#s3lay .s3l b{display:block;color:#fff;font-size:13.5px}#s3lay .s3l.key{border-color:#ff8a5a}#s3lay .s3l.key b{color:#ffc2a3}#s3lay .s3l.good{border-color:#4fbf86}#s3lay .s3l.good b{color:#a9f0c8}
#s3lay .s3l.anat{padding:2px 7px;font-size:12.5px;line-height:1.15;background:rgba(8,14,20,.78)}#s3lay .s3l.anat b{font-size:13px}#s3lay .s3l.anat span{font-size:12px;opacity:.85}
#s3bar{position:absolute;pointer-events:auto;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;justify-content:center;background:rgba(8,14,20,.9);border:1px solid #35566a;border-radius:10px;padding:6px 10px;color:#e6eef5;font-size:14px;line-height:1.25;box-sizing:border-box}
#s3bar .sy{flex:1 1 100%;text-align:center;font-weight:700;color:#fff}#s3bar .n{white-space:nowrap;color:#b9c9d6}#s3bar .n b{color:#ffd08a}#s3bar .n.bad b{color:#ff8a7a}
#s3bar button{font:600 13px "Source Sans 3",sans-serif;min-height:28px;padding:3px 10px;border-radius:8px;border:1px solid #2f6278;background:#143442;color:#eaf7fc;cursor:pointer}
body.s3on .tline,body.s3on #play,body.s3on #time,body.s3on #tlabel,body.s3on #speed,body.s3on #tour,body.s3on #fxBan,body.s3on #h2open,body.s3on #evdbox,body.s3on #evdpill,body.s3on #slbox,body.s3on #trav,body.s3on #bvrow,body.s3on #legend,body.s3on #calls,body.s3on #views,body.s3on #bctrav,body.s3on .hud>*:not(#ttl){display:none!important}
@media(max-width:600px){#s3lay .s3l{max-width:44%;padding:3px 6px;font-size:13px;line-height:1.15}#s3lay .s3l b{font-size:13px}#s3lay .s3l span{display:none}#s3bar{padding:4px 8px;font-size:13px}}`;
  document.head.appendChild(css);
  const lay = document.createElement('div'); lay.id = 's3lay'; lay.style.display = 'none'; lay.innerHTML = '<svg aria-hidden="true"><defs><marker id="s3ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffd34a"/></marker></defs><g class="ar"></g><g class="ln"></g></svg><div class="bx"></div><div id="s3bar" role="status" aria-live="off"><span class="sy"></span><span class="nums" style="display:contents"></span><button type="button" class="rp">↻ Replay</button></div>';
  stageEl.appendChild(lay); const bar = lay.querySelector('#s3bar'); bar.querySelector('.rp').onclick = () => { if (window.CaseWalk && window.CaseWalk.replay) window.CaseWalk.replay(); else if (st.last) run(...st.last); };
  const pj = v3(0, 0, 0); function scr(p) { pj.copy(p).project(camera); return [(pj.x + 1) / 2 * st.f.W, (1 - pj.y) / 2 * st.f.H, pj.z]; }
  const onCut = p => { if (CUT === 'none') return p; const d = clipPlane.distanceToPoint(p); return p.clone().addScaledVector(clipPlane.normal, -d); };
  // A named deep part on a slice: where the cut picture itself shows it. The label used to point at the middle of the whole 3D part pushed onto the slice,
  // which for a C-shaped ventricle or a part the slice misses lands on some other tissue. undefined = not a deep part (use the old way), null = not on this slice.
  const DPART = [[/lateral ventricle/i, 5], [/third ventricle/i, 6], [/thalamus/i, 4], [/putamen/i, 2], [/caudate/i, 1], [/globus pallidus|pallidum/i, 3], [/corpus callosum/i, 7], [/hippocamp/i, 8], [/amygdala/i, 9]];
  function cutPart(n) {
    const D = window.DEEPCUT; if (CUT === 'none' || !D || !D.on || !D.cent || !n) return undefined; const m = DPART.find(x => x[0].test(n)); if (!m) return undefined;
    const sd = /\bleft\b/i.test(n) ? 1 : /\bright\b/i.test(n) ? 0 : -1, C = D.cent, x = sd < 0 ? (C[m[1] * 2 + 1] || C[m[1] * 2]) : C[m[1] * 2 + sd]; return x && x.n > 40 ? x.p : null;
  }
  // Where the dead core and the tissue at risk sit on the slice, read from the same picture that colors the cut face
  const INF = {tt: -1, core: null, pen: null};
  function infPt(k) {
    if (typeof SECI === 'undefined' || !SECI.on || CUT === 'none') return null;
    if (INF.tt !== SECI.tt) { INF.tt = SECI.tt; const N = SECI.N, R = SECI.R, D = SECI.data, c = STC.core, e = STC.pen, A = {core: [0, 0, 0], pen: [0, 0, 0]}, cls = new Uint8Array(N * N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const t = 4 * (j * N + i); if (D[t + 3] < 110) continue; const r = D[t] / 255, g = D[t + 1] / 255, b = D[t + 2] / 255, dc = Math.abs(r - c[0]) + Math.abs(g - c[1]) + Math.abs(b - c[2]), dp = Math.abs(r - e[0]) + Math.abs(g - e[1]) + Math.abs(b - e[2]);
        if (Math.min(dc, dp) > .5) continue; const w = dc < dp ? 'core' : 'pen'; cls[j * N + i] = dc < dp ? 1 : 2; A[w][0] += i; A[w][1] += j; A[w][2]++; }
      const n = clipPlane.normal, q = new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), n), ax = v3(1, 0, 0).applyQuaternion(q), ay = v3(0, 1, 0).applyQuaternion(q), c0 = n.clone().multiplyScalar(-clipPlane.constant);
      for (const [w, id] of [['core', 1], ['pen', 2]]) { const a = A[w]; INF[w] = null; if (a[2] < 14) continue; const mx = a[0] / a[2], my = a[1] / a[2]; let best = null, bd = 1e9;
        // the point of that color nearest the middle of its patch, a little way in from the edge
        for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const u = j * N + i; if (cls[u] !== id || cls[u - 1] !== id || cls[u + 1] !== id || cls[u - N] !== id || cls[u + N] !== id) continue; const d = (i - mx) ** 2 + (j - my) ** 2; if (d < bd) { bd = d; best = [i, j]; } }
        if (best) INF[w] = c0.clone().addScaledVector(ax, -R + (best[0] + .5) / N * 2 * R).addScaledVector(ay, -R + (best[1] + .5) / N * 2 * R); } }
    return INF[k];
  }
  const NS = 'http://www.w3.org/2000/svg';
  function mkLabels(a) {
    const bx = lay.querySelector('.bx'), ln = lay.querySelector('.ln'), ar = lay.querySelector('.ar'); bx.innerHTML = ''; ln.innerHTML = ''; ar.innerHTML = '';
    const max = phone() ? 5 : 15;
    // on a slice, each deep part that the cut passes through gets its own dot-and-line label (found on the cut picture itself, so it follows the shift)
    if (!a._an && !a.noanat) { a._an = 1; const have = (a.labels || []).filter(Boolean).map(l => (l.title || l.n || '').toLowerCase()).join('|'), sd = IC.side ? (IC.side > 0 ? 0 : 1) : 1;
      const cen = k => { const C = window.DEEPCUT && window.DEEPCUT.on && window.DEEPCUT.cent; if (!C || CUT === 'none') return null; const x = C[k * 2 + sd] || C[k * 2 + 1 - sd]; return x && x.n > 60 ? x : null; };
      const AN = [[4, 'Thalamus', 'Relay station to the cortex'], [2, 'Putamen', 'Movement control'], [1, 'Caudate', 'Movement and habits'], [3, 'Globus pallidus', 'Output of the basal ganglia'], [7, 'Corpus callosum', 'Joins the two halves'], [8, 'Hippocampus', 'Memory'], [6, 'Third ventricle', 'CSF']];
      const extra = AN.filter(x => !have.includes(x[1].toLowerCase())).map((x, i) => ({n: x[1], title: x[1], t: x[2], anat: 1, cut: false, at: 2.2 + i * .25, if: () => !!cen(x[0]), p: () => { const c = cen(x[0]); return c ? c.p : v3(0, 0, 0); }}));
      if (!/capsule/.test(have)) extra.splice(3, 0, {n: 'Internal capsule', title: 'Internal capsule', t: 'Motor and sensory wires', anat: 1, cut: false, at: 3, if: () => !!(cen(3) && cen(4)), p: () => { const g = cen(3), t = cen(4); return g && t ? g.p.clone().lerp(t.p, .5) : v3(0, 0, 0); }});
      a.labels = (a.labels || []).filter(Boolean).concat(extra); }
    a._l = (a.labels || []).filter(Boolean).filter(l => typeof l.p === 'function' || at(l.n)).slice(0, max).map(l => { const d = document.createElement('div'); d.className = 's3l' + (l.key ? ' key' : l.good ? ' good' : l.anat ? ' anat' : ''); const b = document.createElement('b'); b.textContent = l.title || l.n; d.appendChild(b); if (l.t) { const s = document.createElement('span'); s.textContent = l.t; d.appendChild(s); } bx.appendChild(d);
      const c = document.createElementNS(NS, 'path'); c.setAttribute('fill', 'none'); c.setAttribute('stroke', l.key ? '#ff9a6a' : l.good ? '#6fe0a4' : '#a9c6d6'); c.setAttribute('stroke-width', '1.6'); const o = document.createElementNS(NS, 'circle'); o.setAttribute('r', '3.4'); o.setAttribute('fill', l.key ? '#ff9a6a' : l.good ? '#6fe0a4' : '#dff3ff'); ln.append(c, o); return {l, d, c, o}; });
    a._a = (a.arrows || []).filter(Boolean).map(l => { const c = document.createElementNS(NS, 'path'); c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#ffd34a'); c.setAttribute('stroke-width', phone() ? '4' : '6'); c.setAttribute('stroke-linecap', 'round'); c.setAttribute('marker-end', 'url(#s3ar)'); c.style.filter = 'drop-shadow(0 0 3px #000)'; ar.appendChild(c); return {l, c}; });
  }
  function drawLabels(a, lt, seg) {
    const f = st.f, L = [], R = []; if (!f) return;
    const cand = [];
    for (const x of a._l) { const ok = (x.l.until == null || lt < x.l.until) && (x.l.if ? x.l.if() : true), on = ok && lt >= (x.l.at || .9); let p = typeof x.l.p === 'function' ? x.l.p() : null; if (!p && typeof x.l.p !== 'function') { const cp = x.l.cut !== false ? cutPart(x.l.n) : undefined; p = cp === undefined ? at(x.l.n) : cp; } if (!p) { x.vis = false; x.d.style.opacity = 0; x.c.style.opacity = x.o.style.opacity = 0; continue; } if (x.l.cut !== false) p = onCut(p); x.s = scr(p); const inF = x.s[0] > f.l - 4 && x.s[0] < f.r + 4 && x.s[1] > f.t && x.s[1] < f.b; if (ok && inF) cand.push(x); x.vis = on && inF; x.d.style.opacity = x.vis ? 1 : 0; x.c.style.opacity = x.o.style.opacity = x.vis ? 1 : 0; }
    // Which side each label goes on is settled for every label of this view at once, before the first one shows. It used to be settled as each label faded in,
    // so the first few (all on the damaged side) were pushed across to the far column, their lines crossed the whole brain, and labels jumped sides as more arrived.
    { const sig = a._l.map(x => cand.includes(x) ? 1 : 0).join('') + (st.cam && st.cam.k < 1 ? 'f' : ''); if (sig !== a._sig) { a._sig = sig; const mid = (f.l + f.r) / 2, A = [], B = [], M = [];
        for (const x of cand) (Math.abs(x.s[0] - mid) < 14 ? M : x.s[0] < mid ? A : B).push(x); for (const x of M) (A.length <= B.length ? A : B).push(x);
        while (A.length > B.length + 2) { A.sort((p, q) => p.s[0] - q.s[0]); B.push(A.pop()); } while (B.length > A.length + 2) { B.sort((p, q) => q.s[0] - p.s[0]); A.push(B.pop()); }
        for (const x of A) { if (x.side !== 0) x.y = null; x.side = 0; } for (const x of B) { if (x.side !== 1) x.y = null; x.side = 1; } } }
    for (const x of a._l) if (x.vis) { if (x.side == null) x.side = x.s[0] < (f.l + f.r) / 2 ? 0 : 1; (x.side ? R : L).push(x); }
    const bb = 4;
    for (const [col, right] of [[L, 0], [R, 1]]) {
      // top to bottom by the height of the dot. Two dots at almost the same height keep last frame's order, or their labels would swap places with every small move of the view
      col.sort((p, q) => p.s[1] - q.s[1]);
      for (let i = 0; i < col.length - 1; i++) { const u = col[i], w = col[i + 1]; if (w.s[1] - u.s[1] < 5 && u.rk != null && w.rk != null && u.rs === right && w.rs === right && u.rk > w.rk) { col[i] = w; col[i + 1] = u; } }
      col.forEach((x, i) => { x.rk = i; x.rs = right; });
      // on a phone the picture is small and the label columns reach into it: a label ends before the outermost dot of its column, so it wraps instead of covering the finding
      // the same on a computer when the Step by step window sits beside the brain (three across) and the room for the brain is narrow
      const slim = !phone() && f.r - f.l < 640;
      if ((phone() || slim) && col.length) { const ed = right ? Math.max(...col.map(x => x.s[0])) : Math.min(...col.map(x => x.s[0])), room = right ? (f.rl || f.r) - 8 - ed - 14 : ed - 14 - f.l - 8, mw = slim ? Math.max(118, Math.min(190, Math.floor(room / 12) * 12)) : Math.max(96, Math.min((f.r - f.l) * .44, Math.floor(room / 12) * 12)); for (const x of col) if (x.mw !== mw) { x.mw = mw; x.d.style.maxWidth = mw + 'px'; } }
      else for (const x of col) if (x.mw) { x.mw = 0; x.d.style.maxWidth = ''; }
      const h = col.map(x => x.d.offsetHeight + 7), tot = h.reduce((p, q) => p + q, 0); let y = f.t + 8; const lim = f.b - bb; const ys = []; col.forEach((x, i) => { const w = Math.max(y, x.s[1] - h[i] / 2); ys[i] = w; y = w + h[i]; }); let over = y - lim; for (let i = col.length - 1; i >= 0 && over > 0; i--) { const max = (i === col.length - 1 ? lim : ys[i + 1]) - h[i]; if (ys[i] > max) ys[i] = max; }
      col.forEach((x, i) => { const w = x.d.offsetWidth, X = right ? (f.rl || f.r) - w - 8 : f.l + 8, Y = Math.max(f.t + 4, ys[i]); x.y = x.y == null ? Y : x.y + (Y - x.y) * Math.min(1, st.dt * 7); x.d.style.transform = `translate(${X}px,${x.y}px)`; const ex = right ? X : X + w, ey = x.y + h[i] / 2 - 3; const mx = ex + (right ? -12 : 12); x.c.setAttribute('d', `M${ex} ${ey}L${mx} ${ey}L${x.s[0]} ${x.s[1]}`); x.o.setAttribute('cx', x.s[0]); x.o.setAttribute('cy', x.s[1]); }); }
    for (const x of a._a) { const on = lt >= (x.l.at || 0) && (x.l.until == null || lt < x.l.until), k = calm ? 1 : ez(((lt - (x.l.at || 0)) % 2.2) / 1.3); if (!on) { x.c.style.opacity = 0; continue; } const A = scr(onCut(x.l.a())), B = scr(onCut(x.l.b())); const X = mix(A[0], B[0], k), Y = mix(A[1], B[1], k); x.c.style.opacity = Math.hypot(X - A[0], Y - A[1]) < 8 ? 0 : .95; x.c.setAttribute('d', `M${A[0]} ${A[1]}L${X} ${Y}`); }
    const w = Math.min(f.w - 12, 520); bar.style.maxWidth = w + 'px'; bar.style.transform = `translate(${f.l + (f.w - bar.offsetWidth) / 2}px,${f.b}px)`;
  }
  let lastBar = '';
  function strip(a, seg, lt) {
    const S = st.g, n = []; const m = withG(() => safe(() => massNow(), {})), icp = Math.round(m.icp || 10);
    if (a.nums) n.push(...(safe(() => a.nums(lt), null) || []));
    if (!a.still) { const mass = /ich|hern|tbi|tumor/.test(S.kind);
      n.push(['Time', S.swell ? 'Day ' + Math.round(1 + st.amp * 3) : withG(() => safe(() => fmtT(S.t), ''))]);
      if (mass && m.V > .5) n.push([S.kind === 'tumor' ? 'Tumor' : 'Blood', Math.round(m.V) + ' mL']);
      if (S.kind === 'ischemic' || S.kind === 'watershed') { n.push(['Infarct', Math.round(coreMl()) + ' mL', coreMl() > 5]); n.push(['At risk', Math.round(penMl()) + ' mL']); }
      if (mass || S.swell || /sah|venous/.test(S.kind)) n.push(['ICP', icp + ' mmHg', icp > 22]);
      if (Math.abs(m.shift || 0) > .1) n.push(['Midline shift', Math.round(m.shift * 10) + ' mm', m.shift > .5]); }
    const h = (seg && seg.say || '') + '|' + n.map(x => x.join()).join(); if (h === lastBar) return; lastBar = h;
    bar.querySelector('.sy').textContent = seg && seg.say || ''; bar.querySelector('.nums').innerHTML = n.map(x => `<span class="n${x[2] ? ' bad' : ''}">${x[0]} <b>${x[1]}</b></span>`).join(''); if (typeof CUT !== 'undefined' && CUT !== 'none' && window.DEEPCUT && window.DEEPCUT.ghost) bar.querySelector('.nums').insertAdjacentHTML('beforeend', '<span class="n" style="color:#9fc0ff">┄ blue dashes: where it was before</span>');
  }

  // ---------------------------------------------------------------- the acts
  const tissue = (I, k) => I.L.clone().add(k || v3(0, 0, 0));
  const hemP = () => PM.hem.visible ? PM.hem.getWorldPosition(v3(0, 0, 0)) : null, hemR = () => PM.hem.scale.x;
// a clot over the surface: point at the clot itself where the cut crosses it, not at the brain under it
  function clotP(I) { const P = [PM.sdhL, PM.sdhR].find(m => m.visible && m.geometry.userData.sdh); if (!P || typeof SDHC === 'undefined') return null; const U = P.geometry.userData.sdh, C = v3(SDHC[0], SDHC[1], SDHC[2]), q = (I.L ? I.L.clone() : v3(I.side * 5, 2, .5));
      if (typeof secActive === 'function' && SEC.on && secActive()) q.addScaledVector(clipPlane.normal, -(clipPlane.normal.dot(q) + clipPlane.constant)); const d = q.sub(C); d.x = I.side * Math.max(Math.abs(d.x), 2.5); d.y = Math.max(d.y, 1.5); if (typeof secActive === 'function' && SEC.on && secActive()) { const n = clipPlane.normal, c = C.clone().addScaledVector(n, -(n.dot(C) + clipPlane.constant)); d.addScaledVector(n, -n.dot(d)); const L = d.length() || 1; d.multiplyScalar(1 / L); let r = 9; for (let k = 0; k < 40 && r > 1; k++, r -= .2) { const x = c.x + d.x * r, y = c.y + d.y * r, z = c.z + d.z * r; if (Math.hypot(x - C.x, y - C.y, z - C.z) < U.env(x, y, z) - .12) return v3(x, y, z); } return null; }
      d.normalize(); const e = C.clone().addScaledVector(d, 5); return C.addScaledVector(d, U.env(e.x, e.y, e.z) - .1); }
  function lesionLabel(I) { const S = I.S, n = {ich: 'Clot', hern: S.type === 'sink' ? 'Sunken flap' : S.type === 'edh' ? 'Epidural clot' : S.type === 'csdh' ? 'Old subdural blood' : 'Subdural clot', tumor: 'Tumor', tbi: S.type === 'mix' && window.MIX && MIX.mainQ(S) ? MIX.nameOf(MIX.mainQ(S).it) : ({cont: 'Bruised brain (contusion)', bsf: 'Skull base fracture', dai: 'Sheared nerve fibers', dep: 'Depressed fracture', tsah: 'Blood in the grooves of the brain'})[S.type] || 'Injury', venous: 'Congested brain', sah: 'Aneurysm', aneu: 'Aneurysm'}[S.kind]; 
    return n && S.type !== 'diffuse' ? {n, p: () => hemP() || (S.kind === 'hern' && clotP(I)) || (S.kind === 'hern' && !X7(S) ? v3(I.side * 6.0, 1.7, .7) : I.L), key: 1, t: ''} : null; }
  // the slice through the lesion that shows most: coronal above the tentorium, beside the midline below it
  function cutFor(I, half) {
    if (I.infra) return V.sag(CUTR.sag * (I.side || 1), half || 5.6, v3(0, -3.6, -2.4));
    return V.cor(X7(I.S) ? cl(I.L.z, -6.6, 5) : cl(I.L.z, -3.2, 2.4), half || 7.2);
  }
  const grow = (I, a, b, say, d = 7, amp) => ({d, t: [mix(I.sp[0], I.sp[1], a), mix(I.sp[0], I.sp[1], b)], amp: amp || [Math.max(.03, a), 1], say});

  function pressLabels(I) {
    const m = I.m, s = I.side, sn = s ? SN2(s) : 'Left', l = [], a = [];
    if (I.infra) {
      l.push(lesionLabel(I), {n: 'Fourth ventricle', t: m.hydro > .1 ? 'Squeezed: CSF cannot leave' : 'CSF outflow, close to the mass', key: m.hydro > .1}, {n: 'Pons', t: 'Pushed forward against the bone'},
        {n: sn + ' cerebellar tonsil', title: 'Cerebellar tonsil', t: m.tonsil > .08 ? 'Pushed down through the foramen magnum' : 'Would be pushed down next', key: m.tonsil > .08}, {n: 'Vermis', t: m.upward > .08 ? 'Pushed up through the tentorial notch' : 'Sits under the tentorium'}, m.hydro > .1 ? {n: 'Third ventricle', t: 'Backs up and widens'} : null, {n: 'Medulla oblongata', t: 'Breathing and heart rate'});
      const ls = () => hemP() || I.L; a.push({at: 2.5, a: () => ls().clone().add(v3(0, .3, 1.2)), b: () => ls().clone().add(v3(0, .4, 3.1))}, m.tonsil > .08 && {at: 3.5, a: () => at(sn + ' cerebellar tonsil').add(v3(0, .9, -.2)), b: () => at(sn + ' cerebellar tonsil').add(v3(0, -.9, .1))}, m.upward > .08 && {at: 3, a: () => at('Vermis').add(v3(0, -.2, .3)), b: () => at('Vermis').add(v3(0, 1.7, .7))});
    } else if (s && I.S.type !== 'diffuse') {
      l.push(lesionLabel(I), {n: 'Falx cerebri', p: () => v3(0, 3.1, 0), t: 'Stiff sheet in the midline'}, {n: sn + ' cingulate gyrus', title: 'Cingulate gyrus', t: m.shift > .25 ? 'Slides under the falx' : 'First to slide under the falx', key: m.shift > .25}, {n: sn + ' lateral ventricle', title: sn + ' lateral ventricle', t: X7(I.S) && m.shift < .15 ? 'Keeps its shape' : 'Squeezed flat'},
        {n: sn + ' uncus', title: 'Uncus', t: m.uncal > .12 ? 'Slips over the edge of the tentorium' : 'Not displaced yet', key: m.uncal > .12}, m.uncal > .12 ? {n: 'Midbrain', t: 'Pressed: pupil blows, coma'} : null);
      a.push({at: 2.5, a: () => I.L.clone().lerp(v3(0, I.L.y, I.L.z), .42).setY(1), b: () => v3(-s * .9, 1, 0)}, m.uncal > .12 && {at: 3.6, a: () => at(sn + ' uncus').add(v3(s * 1.1, .7, 0)), b: () => at(sn + ' uncus').add(v3(-s * .55, -.7, 0))}, m.central > .3 && {at: 4.4, a: () => v3(0, -.6, 0), b: () => v3(0, -2.6, 0)});
    } else {
      l.push({n: 'Left lateral ventricle', title: 'Ventricles', t: m.hydro > .1 ? 'Swollen with trapped CSF' : m.effac > .2 ? 'Squeezed to slits' : 'CSF spaces', key: 1}, {n: 'Diencephalon', title: 'Diencephalon', t: m.central > .1 ? 'Pushed straight down' : 'Sits above the tentorial opening', key: m.central > .1}, {n: 'Midbrain', t: 'Consciousness, pupils'}, {n: 'Pons', t: 'Stretched as it moves down'}, {n: 'Left cerebellar tonsil', title: 'Cerebellar tonsils', t: m.tonsil > .08 ? 'Pushed through the foramen magnum' : 'Last to go', key: m.tonsil > .08});
      if (m.central > .1 || I.icp > 22) a.push({at: 2.5, a: () => v3(0, .2, 0), b: () => v3(0, -2.4, 0)}, {at: 3, a: () => v3(2.6, -.6, 0), b: () => v3(1.2, -2.1, 0)}, {at: 3, a: () => v3(-2.6, -.6, 0), b: () => v3(-1.2, -2.1, 0)});
    }
    return {labels: l.filter(Boolean), arrows: a.filter(Boolean)};
  }
  function targets(I) { const w = WHERE[typeOf(I.S)] || WHERE[I.S.kind]; if (!w) return null; const s = I.side < 0; return w.map(([n, t]) => ({n: s ? n.replace(/^Left/, 'Right') : n, title: n.replace(/^(Left|Right) /, '').replace(/^./, c => c.toUpperCase()), t, cut: false})); }
  // A case with one place of its own (a narrowed artery, a clot, a bleed, a dead patch of brain): show and name that place.
  // Before, these steps fell back to one label "Affected area" on a see-through brain full of deep parts, which showed nothing in particular.
  const STEN = S => S.kind === 'ischemic' && !(S.occl || []).length && S.sten ? Object.keys(S.sten).filter(k => EI[k]).sort((a, b) => S.sten[b] - S.sten[a]) : [];
  function fedBy(id) { const s = id[1] === '_' ? (id[0] === 'L' ? 1 : -1) : 0, sn = SN2(s || 1);
    return /BA|VA|PICA|AICA|SCA|pon/.test(id) ? ['Pons', 'Brainstem fed by this artery'] : /P1|P2/.test(id) ? [sn + ' occipital lobe', 'Visual brain fed by this artery'] : /A1|A2/.test(id) ? [sn + ' superior frontal gyrus', 'Leg area fed by this artery'] : [sn + ' precentral gyrus', /ICA/.test(id) ? 'Hand and face area: the far end of this artery\'s supply' : 'Hand and face area fed by this artery']; }
  function stenAct(I, say, extra) {
    const S = I.S, ids = STEN(S); if (!ids.length) return null;
    const nm = id => { const e = EI[id]; return String(e.label || e.name || id).replace(/\s*\([^)]*\)/g, '').replace(/ICA communicating segment and terminus|ICA terminus/, 'internal carotid artery, top end').replace(/^./, c => c.toUpperCase()); }, mid = id => EI[id].curve.getPointAt(.5), pct = id => Math.round(S.sten[id] * 100);
    const l = ids.slice(0, phone() ? 2 : 3).map((id, i) => ({n: nm(id), p: () => mid(id), t: ids.length === 1 ? 'Narrowed by about ' + pct(id) + '%' : 'Narrowed here: less blood gets past', key: 1, cut: false, at: .6 + i * .7}));
    const f = fedBy(ids[0]), fp = at(f[0]); if (fp) l.push({n: f[0], title: 'Brain at risk', p: () => fp, t: f[1], cut: false, at: .6 + l.length * .7});
    const ps = l.map(x => x.p()), c = ps.reduce((a, q) => a.add(q), v3(0, 0, 0)).multiplyScalar(1 / ps.length), sp = Math.max(2.4, ...ps.map(q => q.distanceTo(c))), w = ids[0][1] === '_' ? (ids[0][0] === 'L' ? 1 : -1) : 1;
    return Object.assign({still: 1, view: {th: .62 * w, ph: 1.72, half: cl(sp + 2.2, 4.6, 7.6), tg: c, op: .1, on: 'art flow', drift: .14}, segs: [{d: 7, t: [I.sp[1], I.sp[1]], amp: [1, 1], say: say || 'Where the artery is narrowed'}], labels: l,
      fx: () => ids.slice(0, 3).map(id => halo(mid(id), .38, 0xffb14a)).concat(fp ? [halo(fp, .7)] : [])}, extra);
  }
  function spotAct(I, say, extra) {
    const S = I.S; if (STEN(S).length) return stenAct(I, say, extra);
    if (/ischemic|watershed|venous/.test(S.kind) && I.L) { const occ = S.kind === 'ischemic' && (S.occl || []).find(x => EI[x]), R = occ && safe(() => route(occ, 1), null);
      const eye = /OA|oph/i.test(occ || '');
      const l = [{n: S.kind === 'venous' ? 'Congested brain' : eye ? 'Area without blood flow' : 'Brain without blood flow', p: () => I.L, t: S.kind === 'venous' ? 'Blood cannot drain: swelling and small bleeds' : 'Magenta has died, amber can still be saved', key: 1, cut: false, at: .6}];
      if (R) l.push({n: 'Clot', p: () => R.c.getPointAt(R.stop), t: EI[occ].label ? 'Blocks the ' + String(EI[occ].label).replace(/\s*\([^)]*\)/g, '').replace(/^./, c => c.toLowerCase()) : 'Blocks the artery', cut: false, at: 1.4});
      return Object.assign({still: 1, view: Object.assign(V.close(I.L, 6.8, 1, S.kind === 'venous' ? 'vein' : 'art'), {cortv: 1, drift: .12}), segs: [{d: 7, t: [I.sp[1], I.sp[1]], amp: [1, 1], say}], labels: l, fx: () => [halo(I.L, .6)]}, extra); }
    if (S.type === 'mix' && window.MIX) { const c = causeAct(I); c.still = 1; c.segs = [{d: 7, t: [I.sp[1], I.sp[1]], amp: [1, 1], say}]; c.labels.forEach((x, i) => { x.at = .6 + i * .5; }); return Object.assign(c, extra); }
    const ll = lesionLabel(I); if (!ll || ll.n === 'Injury') return null;
    const v = V.close(I.L, cl(I.r * 2 + 3.4, 4.6, 6.4), .14, 'deep vent'); v.drift = .2;
    return Object.assign({still: 1, view: v, segs: [{d: 7, t: [I.sp[1], I.sp[1]], amp: [1, 1], say}], labels: [Object.assign(ll, {cut: false, key: 1, at: .6})], fx: () => [halo((ll.p && ll.p()) || I.L, Math.max(.5, I.r * 1.15))]}, extra);
  }
  function whereAct(I, say, extra) {
    const l = targets(I) || I.defs.slice(0, 4).map(d => ({n: d.name, p: () => regAt(REG.findIndex(r => ((r.side === 'M' ? '' : SN[r.side] + ' ') + r.name.charAt(0).toLowerCase() + r.name.slice(1)) === d.name)), t: d.list[0], cut: false}));
    if (!l.some(x => typeof x.p === 'function' ? x.p() : at(x.n))) { const sa = safe(() => spotAct(I, say, extra), null); if (sa) return sa; l.push({n: 'Affected area', p: () => I.L, key: 1, cut: false}); }
    const ps = l.map(x => typeof x.p === 'function' ? x.p() : at(x.n)).filter(Boolean); const c = ps.reduce((a, p) => a.add(p), v3(0, 0, 0)).multiplyScalar(1 / Math.max(1, ps.length)); if (!ps.length) c.set(0, -1.4, -.3);
    const sp = Math.max(3.2, ...ps.map(p => p.distanceTo(c))), sd = I.side || (c.x < -.4 ? -1 : 1), nerves = /mg|gbs|vs|pit|bsf/.test(typeOf(I.S));
    return Object.assign({view: {th: sd * .95, ph: 1.32, half: cl(sp + 2.4, 5, 8), tg: c, op: .13, clot: .14, on: 'deep vent' + (nerves ? ' land' : ''), drift: .22}, segs: [grow(I, .55, 1, say, 5, [1, 1])], labels: l.slice(0, 5), fx: () => ps.slice(0, 5).map(p => halo(p, .42))}, extra);
  }

  const KITS = {V, jet, grow, halo, v3};   // building blocks for the acts in cases7.js
  function causeAct(I) {
    const S = I.S, sp = I.sp; const own = X7(S) && window.CASES7.act(I, KITS); if (own) return own;
    if (S.kind === 'ischemic' && (S.occl || []).length) {
      const id = S.occl.find(x => /M1|ICA$|ICAt|BA/.test(x)) || S.occl[0], R = route(id, 3), P = R.c.getPointAt(R.stop), up = R.c.getPointAt(Math.max(0, R.stop - .16)), arr = .45 * 6, thr = /LM1s|lac|lsa|th0|pon/.test(id);
      const w = id[1] === '_' ? (id[0] === 'L' ? 1 : -1) : 0, post = /BA|VA|PICA|AICA|SCA|P1|P2|pon|th/.test(id);
      return {view: {th: post ? .5 * (w || 1) : .45 * (w || 1), ph: post ? 1.75 : 2.0, half: Math.max(1.9, R.r * 9), tg: P.clone().lerp(up, .35), op: .05, on: 'art'}, segs: [
        {d: 6, t: [0, 0], amp: [0, 0], pre: 1, say: thr ? 'Blood flows through the small artery until a clot closes it' : 'A clot travels up the artery and lodges where it narrows'}, {d: 2.5, t: [0, 12], amp: [1, 1], say: 'Flow stops at the clot. Nothing gets past it'},
        {d: 8, t: [12, sp[1]], amp: [1, 1], say: 'The brain it feeds starves: gold is at risk, magenta has died', view: Object.assign(V.close(I.L, 6.6, 1, 'art'), {cortv: 1, drift: .12})}],
        labels: [{n: EI[id].label.replace(/^./, c => c.toUpperCase()), p: () => R.c.getPointAt(Math.max(0, R.stop - .1)), t: 'Pulsing blood', until: 8.5, cut: false}, {n: 'Clot', p: () => P, t: 'Blocks the artery', key: 1, at: 5.5, until: 8.5, cut: false}, ...I.defs.slice(0, 3).map(d => ({n: d.name.replace(/^./, c => c.toUpperCase()), p: () => regAt(REG.findIndex(r => (r.side === 'M' ? '' : SN[r.side] + ' ') + r.name.charAt(0).toLowerCase() + r.name.slice(1) === d.name)), t: d.list[0], at: 11.5, cut: false}))],
        fx: () => { glass(R); return [stream(R, {block: lt => lt > 5.4 ? 1 : 0}), embolus(R, {at: lt => thr ? R.stop : lt < 1 ? null : mix(.02, R.stop, Math.pow(cl((lt - 1) / 4.4, 0, 1), .8)), size: thr ? lt => cl(lt / 5, .15, 1) : null})]; }, noflow: 1};
    }
    if (S.kind === 'ich') {
      const v = I.infra ? V.sag(cl(Math.abs(I.L.x), .68, 2.4) * (I.side || 1), 3.6, v3(0, I.L.y + .3, I.L.z + .4)) : V.cor(I.L.z, 3.7, I.L.clone().setX(I.L.x * .8)); const fr = safe(() => artAt(I.L), null) || I.L; const from = I.L.clone().add(fr.clone().sub(I.L).setLength(Math.min(I.r * .92, fr.distanceTo(I.L) + .01)));
      return {view: v, segs: [{d: 1.6, t: [0, 0], amp: [.01, .02], say: 'A small artery deep in the brain, worn out by ' + (/amyloid|caa/i.test((S.title || '') + (S.ai && S.ai.summary || '')) ? 'amyloid' : S.anticoag && S.anticoag !== 'none' ? 'age, with a blood thinner on board' : 'pressure or disease')}, {d: 7, t: [0, 6], amp: [.02, 1], say: 'It tears. Each heartbeat pumps blood into the brain and the clot grows'}, {d: 5, t: [6, sp[1]], amp: [1, 1], say: 'Bleeding slows. The brain around the clot swells'}],
        labels: [{n: 'Clot', p: () => hemP() || I.L, t: 'Pushes the brain apart, tearing more small vessels', key: 1, at: 3}, {n: 'Torn artery', p: () => from, t: 'Where it started', until: 9, at: .8}, {n: 'Swelling', p: () => (hemP() || I.L).clone().add(v3(0, PM.ede.scale.x * .93, 0)), t: 'Straw-colored fluid leaks into the brain around the clot', at: 9.5}],
        fx: () => [jet({from: () => from, to: () => hemP() || I.L, r: () => Math.max(.2, hemR()), on: lt => lt > 1.6 && lt < 9 ? 1 : 0})]};
    }
    if (S.kind === 'sah' || S.kind === 'aneu') {
      const P = I.L, post = /BA|PICA/.test(S.site || ''), rup = S.kind === 'sah'; const sd = P.x < -.2 ? -1 : 1;
      return {view: {th: post ? .25 : .5 * sd, ph: post ? 1.9 : 2.12, half: 2.1, tg: P.clone(), op: .05, on: 'art flow', drift: .15}, segs: rup ? [{d: 3, t: [0, 0], amp: [.02, .02], say: 'A thin-walled bulge sits at a branch point of the artery'}, {d: 4, t: [0, .02], amp: [.02, .5], say: 'It bursts: blood jets into the space around the brain'}, {d: 6, t: [.02, .3], amp: [.5, 1], say: 'Blood floods the cisterns at the base of the brain in seconds', view: {th: .45 * sd, ph: 2.25, half: 7.6, tg: v3(0, -2.4, 0), op: .5, on: 'art', drift: .1}}] : [{d: 8, t: [0, 0], amp: [1, 1], say: 'Each heartbeat pushes blood into the thin-walled sac'}],
        labels: [{n: 'Aneurysm', p: () => P, t: rup ? 'Bursts at the dome, where the wall is thinnest' : 'Not ruptured', key: 1, cut: false, until: rup ? 7.4 : null}, rup ? {n: 'Suprasellar cistern', t: 'Fills with blood', at: 9, cut: false} : null, rup ? {n: 'Interpeduncular cistern', t: 'Fills with blood', at: 9.6, cut: false} : null],
        fx: () => rup ? [jet({from: () => P, to: () => P.clone().add(v3(sd * .2, .1, .9)), r: () => 1.15, on: lt => lt > 3 && lt < 7.5 ? 1 : 0, size: .055})] : []};
    }
    if (S.kind === 'hern' && S.type !== 'diffuse') {
      const s = I.side, edh = S.type === 'edh', ch = S.type === 'csdh', sn = s > 0 ? 'L' : 'R'; const mma = EI[sn + '_MMAa'] || EI[sn + '_MMA'], src = edh && mma ? mma.curve.getPointAt(.35) : v3(s * 1.6, 5.2, .6);
      return {view: {th: s * 1.05, ph: 1.12, half: 7.4, tg: v3(s * 1.4, .1, 0), op: 1, on: edh ? 'art' : 'vein', cortv: edh ? 0 : 1, drift: .1}, segs: [{d: 2, t: [0, 0], amp: [.02, .02], say: edh ? 'The middle meningeal artery runs in a groove inside the skull' : 'Bridging veins cross the subdural space to reach the sinus'}, grow(I, .02, 1, edh ? 'The torn artery pumps blood between bone and dura, peeling them apart' : ch ? 'Slow leaks over weeks: old, thin blood spreads over the brain' : 'Torn veins bleed under the dura and the clot spreads over the hemisphere', 8, [.02, 1])],
        labels: [{n: edh ? 'Middle meningeal artery' : 'Bridging veins', p: () => src, t: edh ? 'Torn by the skull fracture' : 'Torn by the jolt', cut: false, at: .8}, Object.assign(lesionLabel(I), {cut: false, at: 4, t: edh ? 'Lens-shaped: held by the skull sutures' : 'Crescent: free to spread over the surface'})], fx: () => ch ? [] : [jet({from: () => src, to: () => I.L.clone().lerp(src, .4), r: () => 1.6, on: lt => lt > 2 && lt < 9 ? 1 : 0, col: edh ? 0xd01828 : 0x8a1626, size: .1})]};
    }
    if (S.kind === 'venous') {
      const id = S.thromb[Math.floor(S.thromb.length / 2)], R = route(id, 2), P = R.c.getPointAt(R.stop); const [th, ph] = out(P);
      return {view: {th, ph: cl(ph, .5, 2), half: 3.4, tg: P.clone(), op: .3, on: 'vein', cortv: 1}, noflow: 1, segs: [{d: 5, t: [0, 0], amp: [1, 1], say: 'Slow, dark blood drains from the brain through the sinus'}, {d: 3, t: [0, 4], amp: [1, 1], say: 'A clot forms and blocks the way out'}, {d: 7, t: [4, I.sp[1]], amp: [1, 1], say: 'Blood backs up behind it: the brain swells and can bleed', view: Object.assign(V.whole(th, cl(ph, .6, 1.3), 'vein', 1), {cortv: 1, drift: .1})}],
        labels: [{n: EI[id].label.replace(/^./, c => c.toUpperCase()), p: () => R.c.getPointAt(.2), t: 'Drains the brain', cut: false, until: 8}, {n: 'Clot', p: () => P, key: 1, t: 'Blocks the drainage', at: 4.5, cut: false}, {n: 'Congested brain', p: () => I.L, t: 'Pressure rises in the veins', at: 10, cut: false}], fx: () => [glass(R, 0x7a6596) && stream(R, {block: lt => lt > 4.6 ? 1 : 0, col: 0x3f1c4c, speed: .35}), embolus(R, {at: () => R.stop, size: lt => cl((lt - 1.5) / 3.2, .02, 1)})]};
    }
    if (S.kind === 'watershed') return {view: Object.assign(V.whole(I.L.x < 0 ? -.75 : .75, .95, 'art', 1), {cortv: 1, drift: .15}), segs: [{d: 2, t: [0, 0], amp: [1, 1], say: 'Blood pressure falls everywhere at once'}, {d: 8, t: [0, I.sp[1]], amp: [1, 1], say: 'The border zones between two arteries lie furthest downstream and fail first'}], labels: I.defs.slice(0, 3).map((d, i) => ({n: d.name.replace(/^./, c => c.toUpperCase()), p: () => regAt(REG.findIndex(r => (r.side === 'M' ? '' : SN[r.side] + ' ') + r.name.charAt(0).toLowerCase() + r.name.slice(1) === d.name)), t: d.list[0], at: 5 + i * .5, cut: false}))};
    if (S.kind === 'hern' || (S.kind === 'tbi' && S.type === 'dai')) return pressAct(I, 'The whole brain swells inside a closed skull');
    if (S.type === 'mix' && window.MIX) {   // several injuries: name each one at its own place, one after the other
      const L = [], seen = new Set(); for (const q of MIX.parts(S)) { if (!q.c || seen.has(q.i)) continue; seen.add(q.i); L.push(q); }
      const v = Object.assign(V.whole(I.L.x < -.5 ? -.7 : .7, 1.15, 'deep', .45), {drift: .3});
      return {view: v, segs: [grow(I, 0, 1, L.length > 1 ? L.length + ' injuries from one blow, each growing at its own pace' : 'The injury develops over hours', 10)],
        labels: L.slice(0, 7).map((q, i) => ({n: MIX.nameOf(q.it), p: () => q.c, t: MIX.sizeTxt(q.it) + (/^(vas|inf)$/.test(q.it.k) || q.it.v === 'del' ? '' : ' on the first CT'), key: i === 0 ? 1 : 0, cut: false, at: .8 + i * .9}))};
    }
    if (WHERE[typeOf(S)] && !/tumor|tbi/.test(S.kind)) return whereAct(I, 'Where it happens');
    if (STEN(S).length) return stenAct(I, 'The artery is narrowed: flow beyond it depends on blood pressure');
    const v = V.close(I.L, 4.6, .14, WHERE[typeOf(S)] ? 'land deep' : 'deep'); v.drift = .25;
    return {view: v, segs: [grow(I, 0, 1, S.kind === 'tumor' ? 'The tumor grows and swelling spreads around it' : 'The injury develops over hours', 9)], labels: [Object.assign(lesionLabel(I) || {n: 'Lesion', p: () => I.L, key: 1}, {cut: false}), ...(targets(I) || []).slice(0, 3).map((x, i) => Object.assign(x, {at: 3 + i}))]};
  }
  // one injury of a mix: fly to it, ring it, name it, and name its neighbors more quietly
  function mixOne(I, i) {
    const S = I.S, L = MIX.parts(S).filter(q => q.c), Q = L.filter(q => q.i === i); if (!Q.length) return whereAct(I, 'Where it is', {still: 1});
    const q = Q[0], k = q.it.k, big = /sdh|dai|swell|ivh|pen|inf/.test(k) || q.it.s === 'B', mid = Q.length > 1 ? Q[0].c.clone().add(Q[1].c).multiplyScalar(.5) : q.c.clone(), bone = /^(fx|scalp)$/.test(k), base = /^(basal|base|sinus|cliv|orb|ica|va|ccf)$/.test(q.it.p);
    const v = base ? {th: (q.sg || 1) * .4, ph: q.it.p === 'sinus' ? 1.5 : 2.05, half: 6, tg: mid, op: bone ? 1 : .14, on: bone ? 'skull' : 'art'}
      : Q.length > 1 ? Object.assign(V.whole(q.it.p === 'occ' || q.it.p === 'post' ? 2.6 : .35, .95, bone ? 'skull' : '', bone || k === 'sah' ? 1 : .35), {half: 8.4})
      : big ? Object.assign(V.whole((q.sg || 1) * (q.it.p === 'post' ? 2.2 : .95), 1.15, k === 'ivh' ? 'vent' : k === 'dai' ? 'deep' : k === 'pen' ? 'art' : '', k === 'sdh' || k === 'inf' ? 1 : .2), {half: 8})
      : V.close(mid, 5.6, bone || k === 'edh' || k === 'sah' ? 1 : .22, bone ? 'skull' : '');
    v.drift = .22; const nb = L.filter(p => p.i !== i && p.c.distanceTo(q.c) < 9).slice(0, 3);
    // one clot on one side: cut the head through its thickest part, so the step shows how thick it is and what it presses on
    if (Q.length === 1 && !bone && !base && q.it.s !== 'B' && /^(sdh|edh|ich|cont)$/.test(k) && q.it.p !== 'tent') {
      const c = q.c, surf = /sdh|edh/.test(k), cv = surf ? V.cor(c.z, 6.6, v3(c.x * .35, cl(c.y * .5, -2.4, 1.2), c.z)) : V.ax(cl(c.y, -6.2, 3.2), 6.8, v3(c.x * .35, c.y, c.z * .35));
      const shift = Math.abs(I.m.shift) > .2;
      return {view: cv, segs: [{d: 8, t: [S.t, S.t], amp: [1, 1], say: surf ? 'Cut from ear to ear through the clot, seen from the front' : 'Cut through the clot, seen from the feet like a CT'}, {d: 3, t: [S.t, S.t], amp: [1, 1], say: MIX.nameOf(q.it) + ': ' + MIX.sizeTxt(q.it)}],
        labels: [{n: MIX.nameOf(q.it), p: () => c, key: 1, t: MIX.sizeTxt(q.it), at: .6}, {n: 'Falx cerebri', p: () => surf ? v3(0, 3.2, c.z) : v3(0, cv.y, 3.6), t: shift ? 'Midline pushed across' : 'Midline', key: 1, at: 1.4}, ...nb.filter(p => Math.abs(surf ? p.c.z - c.z : p.c.y - c.y) < 1.6).map((p, j) => ({n: MIX.nameOf(p.it), p: () => p.c, key: 1, at: 2.2 + j * .6}))],
        arrows: shift && Math.abs(c.x) > 1 ? [{at: 4, a: () => c.clone().multiplyScalar(.55), b: () => v3(-Math.sign(c.x), surf ? c.y * .5 : c.y, surf ? c.z : 0)}] : null};
    }
    return {still: 1, view: v, segs: [{d: 8, t: [S.t, S.t], amp: [1, 1], say: MIX.nameOf(q.it)}], labels: [...Q.map(p => ({n: MIX.nameOf(Object.assign({}, p.it, {s: p.s})), p: () => p.c, key: 1, t: MIX.sizeTxt(p.it), cut: false, at: .4})), ...nb.map((p, j) => ({n: MIX.nameOf(p.it), p: () => p.c, cut: false, at: 2 + j * .6}))], fx: () => Q.map(p => halo(p.c, .7))};
  }
  function organAct(I) {
    const S = I.S, y = S.type === 'edh' && !X7(S) ? -.7 /* through the thick middle of the clot under the temple, not its thin upper rim */ : cl(S.kind === 'sah' && !(X7(S) && X7(S).sah) ? -3.2 : I.L.y, -6.2, 3.2), v = V.ax(y), l = [lesionLabel(I)], sn = I.side ? SN2(I.side) : 'Left';
    if (S.kind === 'sah') l.push({n: 'Suprasellar cistern', t: 'White star on CT'}, {n: 'Left Sylvian', title: 'Sylvian fissure', t: 'Blood tracks along it'});
    else if (y < -2.4) l.push({n: 'Fourth ventricle', t: I.m.hydro > .1 ? 'Squeezed' : 'CSF outflow'}, {n: 'Pons'}, {n: sn + ' temporal lobe'});
    else l.push({n: sn + ' lateral ventricle', t: Math.abs(I.m.shift) > .2 ? 'Squeezed' : ''}, {n: (I.side < 0 ? 'Left' : 'Right') + ' lateral ventricle'}, {n: sn + ' thalamus'}, {n: 'Falx cerebri', p: () => v3(0, y, 3.6), t: Math.abs(I.m.shift) > .2 ? 'Midline pushed across' : 'Midline'});
    if (S.kind === 'ich' && typeof PM !== 'undefined' && PM.ede && PM.ede.scale.x > .05) l.push({n: 'Swelling', title: 'Swelling (edema)', p: () => (hemP() || I.L).clone().add(v3(0, 0, -PM.ede.scale.x * .9)), t: 'Tan ring: fluid leaking into the brain around the clot', key: 1});
    if (y < -2.4 && I.infra) l.push({n: (I.side < 0 ? 'Left' : 'Right') + ' cerebellar hemisphere', title: 'Cerebellum', t: 'Folded gray and white layers'});
    if (/ischemic|watershed/.test(S.kind)) l.unshift({n: 'Core', title: 'Infarct core', t: 'Magenta: dead tissue', key: 1, cut: false, if: () => !!infPt('core'), p: () => infPt('core') || v3(0, 0, 0)}, {n: 'Penumbra', title: 'Penumbra', t: 'Amber: alive but at risk', key: 1, cut: false, if: () => !!infPt('pen'), p: () => infPt('pen') || v3(0, 0, 0)});
    if (/ischemic|watershed|venous/.test(S.kind)) l.splice(/ischemic|watershed/.test(S.kind) ? 2 : 0, 0, ...I.defs.slice(0, phone() ? 1 : 2).map(d => ({n: d.name.replace(/^./, c => c.toUpperCase()), p: () => regAt(REG.findIndex(r => (r.side === 'M' ? '' : SN[r.side] + ' ') + r.name.charAt(0).toLowerCase() + r.name.slice(1) === d.name)), key: 1})));
    const near = l.filter(Boolean).filter(x => { const p = typeof x.p === 'function' ? x.p() : at(x.n); return p && (x.key || Math.abs(p.y - y) < 1.5); });
    return {view: v, segs: [grow(I, .02, 1, 'The same slice as the picture, seen from the feet like a CT', 7), {d: 3, t: [I.sp[1], I.sp[1]], amp: [1, 1], say: 'Patient\'s left is on your right'}], labels: near.map((x, i) => Object.assign(x, {at: 1.6 + i * .5})), arrows: I.side && Math.abs(I.m.shift) > .3 && !I.infra ? [{at: 4, a: () => I.L.clone().multiplyScalar(.55).setZ(0), b: () => v3(-I.side * 1, 0, 0)}] : null};
  }
  function pressAct(I, say) {
    if (bigInf(I.S)) { I.g.swell = 1; const w = [st.on, st.g, st.amp]; st.on = true; st.g = I.g; st.amp = 1; I.m = withG(() => massNow()); [st.on, st.g, st.amp] = w; I.icp = I.m.icp; I.side = I.m.side; }
    const c7 = X7(I.S), p = pressLabels(I), v = c7 && c7.loc && !I.infra ? V.cor(cl(I.L.z, -6.6, 5), 7.1) : I.infra ? V.sag(CUTR.sag * (I.side || 1), 6.3, v3(0, -3.0, -1.7)) : V.cor(CUTR.cor, 7.1);
    // the herniation slice runs through the midbrain; a mass well in front of or behind it is not on the cut, so its label says so
    if (!(c7 && c7.loc) && !I.infra && Math.abs(I.L.z - CUTR.cor) > 1.2) { const ln = (lesionLabel(I) || {}).n; for (const x of p.labels) if (x && x.n === ln) { x.t = (I.L.z > CUTR.cor ? 'In front of' : 'Behind') + ' this slice, not on the cut'; x.cut = false; } }
    if (c7 && c7.sink) return {view: v, segs: [{d: 3, t: [0, 0], amp: [.05, .3], say: 'The pressure inside is lower than the air outside'}, {d: 8, t: [0, I.S.tmax * .5], amp: [.3, 1], say: 'The brain is pushed inward and the midline moves away from the hole'}], labels: p.labels.filter(x => !/uncus|ventricle/i.test(x.n)).map((x, i) => Object.assign(x, {at: 1.5 + i * .55})), arrows: p.arrows};
    return {view: v, segs: [grow(I, 0, .35, say || 'At first CSF and venous blood are squeezed out and the pressure barely moves', 4.5, [.02, .5]), grow(I, .35, 1, I.icp > 22 ? 'Reserve used up: the pressure climbs and brain is pushed through the gaps' : 'The mass takes up space, but the reserve still holds the pressure down', 6.5, [.5, 1])], labels: p.labels.map((x, i) => Object.assign(x, {at: 1.5 + i * .55})), arrows: p.arrows, swell: bigInf(I.S)};
  }
  function examAct(I) {
    const S = I.S, l = []; const m = I.m, nm = d => d.name.replace(/^./, c => c.toUpperCase());
    if (I.infra && S.site === 'V_cbl') l.push({n: 'Vermis', t: 'Cannot sit or walk', key: 1}, {n: 'Fourth ventricle', t: 'Pressed: vomiting, then drowsy'}, {n: 'Medulla oblongata', t: 'Vomiting; breathing fails late'});
    else if (I.infra && S.kind === 'ich' && !/pons|midb|medul/.test(S.site)) l.push({n: SN2(I.side) + ' cerebellar hemisphere', t: 'Clumsy arm and leg on the same side'}, {n: 'Vermis', t: 'Cannot sit or walk straight'}, {n: SN2(I.side) + ' abducens nerve', title: 'Abducens nerve (CN VI)', t: 'Gaze palsy'}, {n: 'Medulla oblongata', t: 'Vomiting; breathing fails late'});
    else for (const d of I.defs.slice(0, 5)) { const r = REG.findIndex(r => (r.side === 'M' ? '' : SN[r.side] + ' ') + r.name.charAt(0).toLowerCase() + r.name.slice(1) === d.name); if (regAt(r)) l.push({n: nm(d), p: () => regAt(r), t: d.list[0]}); }
    if (m.uncal > .12 && I.side) l.unshift({n: SN2(I.side) + ' oculomotor nerve', title: 'Oculomotor nerve (CN III)', t: SN2(I.side) + ' pupil widens', key: 1});
    if (/^(sah)$/.test(S.kind) && /PCom/.test(S.site)) l.unshift({n: (S.site[0] === 'L' ? 'Left' : 'Right') + ' oculomotor nerve', title: 'Oculomotor nerve (CN III)', t: 'Pressed by the aneurysm: pupil widens, lid droops', key: 1});
    if (S.kind === 'sah' && l.length < 2) l.push({n: 'Subarachnoid space', t: 'Blood here: worst headache, stiff neck'}, {n: 'Hypothalamus', t: 'Stress surge: ECG and heart changes'}, {n: 'Third ventricle', t: 'Hydrocephalus: sleepy'});
    const w = targets(I); if (w && (l.length < 2 || /degen|emerg/.test(S.kind))) return whereAct(I, 'Which part causes which finding');
    if (!l.length) return whereAct(I, 'Which part causes which finding');
    const ps = l.map(x => typeof x.p === 'function' ? x.p() : at(x.n)).filter(Boolean), c = ps.reduce((a, p) => a.add(p), v3(0, 0, 0)).multiplyScalar(1 / Math.max(1, ps.length)), surf = /ischemic|watershed|venous/.test(S.kind) && ps.filter(p => p.distanceTo(v3(0, -1, 0)) > 3.6).length > ps.length / 2;
    const v = I.infra ? {th: (I.side || 1) * 2.35, ph: 1.62, half: 5.6, tg: v3(0, -4, -2.4), op: .3, on: 'land vent'} : Object.assign(V.close(c, 7, surf ? 1 : .2, m.uncal > .12 || /PCom/.test(S.site || '') ? 'land' : ''), {}); v.drift = .15; v.clot = .14;
    return {view: v, segs: [{d: 6, t: [I.sp[1], I.sp[1]], amp: [1, 1], say: 'Which part causes which finding'}], labels: l.slice(0, 5).map((x, i) => Object.assign(x, {at: 1 + i * .7, cut: false})), fx: () => ps.slice(0, 5).map(p => halo(p, .5))};
  }
  const BEFORE = d => ({d, say: 'Before treatment'});
  function txAct(I, k, lab) {
    const S = I.S, u = S.unitMin, tw = I.sp[1], pre = {d: 2.6, t: [tw, tw], amp: [1, 1], say: 'Before'}; const name = lab.replace(/^(Treatment|If needed): /, '');
    const after = (min, say, d = 6.5) => ({d, t: [tw, Math.min(S.tmax, tw + min / u)], amp: [1, 1], say, ev: 1});
    const p = () => pressLabels(I);
    if ((k === 'tpa' || k === 'evt') && S.kind === 'ischemic' && (S.occl || []).length) {
      const id = S.occl.find(x => /M1|ICA$|ICAt|BA/.test(x)) || S.occl[0], R = route(id, 3), P = R.c.getPointAt(R.stop), w = id[1] === '_' ? (id[0] === 'L' ? 1 : -1) : 1, post = /BA|VA|PICA|AICA|SCA|P1|P2|pon|th/.test(id), t0 = 90, evt = k === 'evt';
      return {ev: [[k, t0]], noflow: 1, view: {th: .45 * w, ph: post ? 1.75 : 2.0, half: Math.max(1.8, R.r * 8), tg: P.clone(), op: .05, on: 'art'}, segs: [{d: 2.4, t: [t0, t0], amp: [1, 1], say: 'The clot blocks the artery'}, {d: 5, t: [t0, t0 + 35], amp: [1, 1], say: evt ? 'The stent opens inside the clot, grips it and pulls it out' : 'The drug turns on plasmin, which cuts the fibrin net: the clot shrinks'}, {d: 2.6, t: [t0 + 35, t0 + 60], amp: [1, 1], say: 'Blood flows again'}, {d: 6, t: [t0 + 60, 360], amp: [1, 1], say: 'Brain that was only starving recovers (green)', view: Object.assign(V.close(I.L, 6.6, 1, 'art'), {cortv: 1, drift: .12})}],
        labels: [{n: 'Clot', p: () => P, key: 1, until: evt ? 6 : 6.6, cut: false, t: evt ? 'Caught in the stent' : 'Dissolving'}, {n: 'Flow restored', p: () => R.c.getPointAt(Math.min(1, R.stop + .08)), good: 1, at: 7.8, until: 10, cut: false}, {n: 'Saved', p: () => I.L, good: 1, at: 12, t: 'Earlier treatment saves more', cut: false}],
        fx: () => { glass(R); return [stream(R, {block: lt => lt < 7.3 ? 1 : 0}), embolus(R, {at: lt => evt ? (lt < 5 ? R.stop : lt < 7.3 ? mix(R.stop, .02, ez((lt - 5) / 2.3)) : null) : lt < 7.4 ? R.stop : null, size: evt ? null : lt => 1 - .9 * cl((lt - 2.4) / 5, 0, 1)})].concat(evt ? [stent(R, {at: lt => lt < 2.4 || lt > 5.6 ? 0 : cl((lt - 2.4) / 1.6, 0, 1)})] : []); }};
    }
    if ((S.kind === 'sah' || S.kind === 'aneu') && /^(coil|clip|fd|web|sac|secure)$/.test(k)) return {ev: [[k === 'secure' ? 'coil' : k, .3]], view: {th: /BA/.test(S.site) ? .25 : .5 * (I.L.x < -.2 ? -1 : 1), ph: /BA/.test(S.site) ? 1.9 : 2.12, half: 1.9, tg: I.L.clone(), op: .05, on: 'art flow', drift: .2}, segs: [{d: 2.5, t: [.29, .29], amp: [1, 1], say: 'Blood still enters the sac with every beat'}, {d: 8, t: [.3, .3 + (S.kind === 'aneu' ? Math.min(6, S.tmax * .3) : 1)], amp: [1, 1], say: k === 'clip' ? 'The clip closes across the neck' : k === 'fd' ? 'Flow stays in the artery; the sac clots over months' : 'The sac is packed and blood stops entering'}], labels: [{n: 'Aneurysm', p: () => I.L, key: 1, cut: false, until: 5}, {n: 'Closed off', p: () => I.L, good: 1, cut: false, at: 7, t: 'It cannot bleed again from here'}]};
    if (S.kind === 'sah' && /^(nimo|htn|ia)$/.test(k)) return {ev: k === 'ia' ? [['ia', 7]] : [], view: {th: .5 * (I.L.x < -.2 ? -1 : 1), ph: 2.05, half: 4.4, tg: v3(0, -2.4, 1), op: .05, on: 'art flow', drift: .12}, segs: [{d: 5, t: [2, 7], amp: [.6, .6], say: 'Days 3 to 14: blood around the arteries makes them clamp down'}, {d: 6, t: k === 'ia' ? [7, 7.6] : [7, 13], amp: [.5, .5], say: k === 'ia' ? 'Drug or balloon opens the narrowed artery' : k === 'nimo' ? 'Nimodipine protects the brain while the spasm passes' : 'Higher pressure pushes blood through the narrow arteries'}], labels: [{n: 'Left MCA M1', title: 'Middle cerebral artery', t: 'Narrowed by spasm', cut: false, key: 1, until: k === 'ia' ? 6 : null}, {n: 'Left ACA A1', title: 'Anterior cerebral artery', cut: false}, {n: 'Basilar artery (upper)', title: 'Basilar artery', cut: false}]};
    const base = pressAct(I), lb = f => p().labels.filter(f || (() => true)).slice(0, 4);
    if (k === 'surg' || k === 'burr') { if (S.kind === 'ich' || S.kind === 'hern' || S.kind === 'tbi') { const v = I.infra ? cutFor(I) : V.cor(X7(S) && (S.kind === 'ich' || X7(S).loc) ? cl(I.L.z, -6.6, 5) : S.kind === 'ich' ? cl(I.L.z, -3, 2.4) : CUTR.cor, 7.1); return {ev: [[k, tw]], view: v, segs: [pre, after(k === 'burr' ? 60 * 30 : S.kind === 'ich' ? 60 * 8 : 60, k === 'burr' ? 'Old blood is washed out through two burr holes and the brain opens up again' : 'The clot comes out: the pressure falls and the brain moves back')], labels: lb(x => x.n !== 'Tentorium cerebelli').map((x, i) => Object.assign(x, {at: .8 + i * .3, until: 4})).concat({n: 'More room', p: () => I.L, good: 1, at: 6.5, t: 'Brain moves back toward the middle'})}; } }
    if (/^(evd|icp|vps|ld)$/.test(k) && k !== 'ld') { const devd = I.g; return {ev: [[k, tw]], view: {th: -.75, ph: 1.05, half: 7.8, tg: v3(-.6, .6, .8), op: .2, on: 'vent skull', drift: .12}, segs: [Object.assign({}, pre, {say: I.m.hydro > .1 ? 'CSF cannot leave: the ventricles swell' : 'Before'}), after(60 * 12, k === 'evd' ? 'The drain sits in the frontal horn: CSF flows out and the pressure falls' : k === 'vps' ? 'CSF is led away through the shunt' : 'The probe tip rests in the brain and reads the pressure')], labels: [{n: 'Right lateral ventricle', title: 'Ventricle', t: I.m.hydro > .1 ? 'Wide before, smaller after' : 'CSF space', cut: false}, {n: 'Third ventricle', cut: false}, {n: I.infra ? 'Fourth ventricle' : 'Septum pellucidum', cut: false, t: I.infra ? 'Still pressed by the clot' : ''}]}; }
    if (k === 'dhc') { const s = I.side || 1; return {ev: [['dhc', tw]], view: {th: s * 1.0, ph: 1.15, half: 8.8, tg: v3(s * .6, -.8, 0), op: 1, on: 'skull', cortv: 0, drift: .15}, segs: [Object.assign({}, pre, {say: 'The skull is closed: swelling has nowhere to go'}), after(60, 'A large bone flap comes off and the brain swells outward instead of down')], labels: [{n: 'Bone removed', p: () => v3(s * 5.2, 1.6, .6), at: 4, good: 1, t: 'Usually 12 cm or more', cut: false}]}; }
    const iv = (KIND[S.kind].iv || []).some(x => x[0] === k), press = /^(osm|hts|hv|hob|dex)$/.test(k) && (I.icp > 14 || S.kind === 'tumor');
    // each of these works on a different thing, so each gets its own view: veins for the bed, arteries for the breathing rate, the slice for the water
    const pv = k === 'hob' && !I.infra ? {view: {th: -(I.side || 1) * 1.3, ph: 1.4, half: 8.6, tg: v3(0, -1.9, -.8), op: .14, clot: .35, on: 'vein', drift: .1}, labels: [{n: 'Superior sagittal sinus', t: 'Collects blood from the top of the brain', cut: false, at: 1}, {n: 'Straight sinus', t: 'Deep veins drain here', cut: false, at: 1.5}, {n: 'Sigmoid sinus', t: 'Runs down into the jugular vein', cut: false, key: 1, at: 2}].filter(x => at(x.n))}
      : k === 'hv' ? {view: {th: .55 * (I.side || 1), ph: 2.0, half: 6.2, tg: v3(0, -2.2, .6), op: .1, clot: .2, on: 'art flow', drift: .12}, labels: [{n: 'Left MCA M1', title: 'Middle cerebral artery', t: 'Narrows as CO2 falls', cut: false, key: 1, at: 1}, {n: 'Basilar artery (upper)', title: 'Basilar artery', t: 'Less blood volume, but also less flow', cut: false, at: 1.6}].filter(x => at(x.n))} : null;
    if (iv && press && pv && pv.labels.length) return Object.assign(base, {ev: [[k, tw]], view: pv.view, segs: [pre, after(40, k === 'hv' ? 'Arteries tighten, so less blood sits in the skull' : 'Veins drain better with the head up')], labels: pv.labels, arrows: null});
    if (iv && press) return Object.assign(base, {ev: [[k, tw]], segs: [pre, after(k === 'dex' ? 60 * 72 : 40, {osm: 'Water moves out of the brain into the blood: a little more room', hts: 'Salt pulls water out of the brain: a little more room', hv: 'Arteries tighten, so less blood sits in the skull', hob: 'Veins drain better with the head up', dex: 'Swelling around the tumor settles over days'}[k])], labels: base.labels.map((x, i) => Object.assign(x, {at: 1 + i * .4})), arrows: null});
    if (S.kind === 'ich' && /^(bp|rev)$/.test(k)) { const c = causeAct(I); return Object.assign(c, {ev: [[k, .8]], segs: [{d: 3, t: [0, .8], amp: [.05, .6], say: 'The artery is still leaking'}, {d: 7, t: [.8, 24], amp: [.6, 1], say: k === 'bp' ? 'Lower, steady pressure: less blood is pushed into the clot' : 'Clotting works again: the leak seals and the clot stops growing'}], labels: c.labels.map(x => Object.assign(x, {until: null})), fx: () => { const r = safe(() => artAt(I.L), I.L); const from = I.L.clone().add(r.clone().sub(I.L).setLength(I.r * .92)); return [jet({from: () => from, to: () => hemP() || I.L, r: () => Math.max(.2, hemR()), on: lt => lt < 4.5 ? 1 : 0})]; }}); }
    if (/^(resect|tss|srs|rt|wbrt|sys|vora)$/.test(k)) { const o = organAct(I); return Object.assign(o, {ev: iv ? [[k, tw]] : [], segs: [pre, after(60 * 24 * 30, /resect|tss/.test(k) ? 'The tumor is taken out and the brain relaxes back' : 'Growth slows or stops over weeks')]}); }
    if (k === 'ld' || k === 'lp' || k === 'tap') return {view: {th: 1.1, ph: 1.45, half: 7.4, tg: v3(0, -2.6, -1), op: .13, on: 'vent bs', drift: .15}, segs: [{d: 6, t: [tw, tw], amp: [1, 1], say: 'CSF is one connected space, from the ventricles down to the lower back'}], labels: [{n: 'Left lateral ventricle', title: 'Lateral ventricle', cut: false}, {n: 'Third ventricle', cut: false}, {n: 'Fourth ventricle', cut: false}, {n: 'Cisterna magna', t: 'Way down to the spine', cut: false, key: 1}]};
    if (iv && (S.kind === 'venous' && k === 'ac')) return {ev: [['ac', 10]], view: Object.assign(V.whole(out(I.L)[0], .85, 'vein', 1), {cortv: 1, drift: .1}), segs: [{d: 3, t: [6, 10], amp: [1, 1], say: 'The clot is growing back along the sinus'}, {d: 8, t: [10, S.tmax], amp: [1, 1], say: 'Heparin stops new clot; drainage and swelling recover over days'}], labels: [{n: 'Congested brain', p: () => I.L, t: 'Recovers as the veins drain', cut: false}]};
    if (S.kind === 'watershed' || (S.kind === 'ischemic' && /^(restore|stent|bpl)$/.test(k))) return {ev: iv ? [[k, 60]] : [], view: Object.assign(V.close(I.L, 6.8, 1, 'art'), {cortv: 1, drift: .12}), segs: [{d: 3, t: [10, 60], amp: [1, 1], say: 'Too little pressure: the brain is starving'}, {d: 7, t: [60, 300], amp: [1, 1], say: 'With flow restored, less brain is lost'}], labels: [{n: 'Brain at risk', p: () => I.L, cut: false, key: 1}]};
    return null;
  }

  // a treatment without an acted-out scene of its own: the parts where it works (table in tx3d.js), each labeled with what changes there
  function tx3d(I, k) {
    let e = window.TX3D && window.TX3D[k]; if (typeof e === 'function') e = safe(() => e(I.S, I), null); if (!e) return null;
    const sd = I.side || 1, nm = n => n[0] === '$' ? SN2(sd) + n.slice(1) : n[0] === '~' ? SN2(-sd) + n.slice(1) : n, short = n => { const x = find(n); return (x ? x.name : n).replace(/\s*\((?!CN )[^)]*\)/g, '').replace(/,.*$/, ''); };
    const l = (e.L || []).map(x => x[0] === '@' ? {n: x[2] || 'Affected area', p: () => I.L, t: x[1], key: 1, cut: false} : {n: nm(x[0]), title: x[2] ? x[2] : short(nm(x[0])), t: x[1], cut: false}).filter(x => typeof x.p === 'function' ? !!I.L : !!at(x.n));
    if (!l.length) { if (!I.L) return null; l.push({n: 'Affected area', p: () => I.L, key: 1, cut: false}); }
    const ps = l.map(x => typeof x.p === 'function' ? x.p() : at(x.n)).filter(Boolean), c = ps.reduce((a, p) => a.add(p), v3(0, 0, 0)).multiplyScalar(1 / Math.max(1, ps.length)), sp = Math.max(2.6, ...ps.map(p => p.distanceTo(c))), tw = I.sp[1];
    const cat = x => { const f = typeof x.p === 'function' ? null : find(x.n); return f ? String(f.cat || '') : ''; }, land = l.some(x => /landmark|Cranial nerves/i.test(cat(x))), stem = l.every(x => /Cranial nerves|Brainstem|Cisterns|Cortex/i.test(cat(x)) || /^(Medulla|Pons|Midbrain)/.test(x.n)), v = e.v || 'g';
    const view = v === 'a' ? {th: .5 * sd, ph: 2.0, half: cl(sp + 2.4, 4.4, 7.4), tg: c, op: .07, clot: .2, on: 'art flow', drift: .14}
      : v === 'v' ? {th: -sd * 1.3, ph: 1.4, half: 8.6, tg: v3(0, -1.9, -.8), op: .14, clot: .35, on: 'vein', drift: .1}
      : v === 'w' ? Object.assign(V.whole(sd * 1.15, 1.2, '', 1), {cortv: 1, drift: .14})
      : v === 'b' ? {th: sd * .7, ph: 1.74, half: cl(sp + 2.6, 5, 7.6), tg: c, op: .16, clot: .14, on: (stem ? '' : 'deep vent ') + 'land', drift: .18}
      : {th: sd * .95, ph: 1.32, half: cl(sp + 3, 5.8, 8.4), tg: c, op: .13, clot: .14, on: 'deep vent' + (land ? ' land' : '') + (e.art ? ' art' : ''), drift: .22};
    return {still: 1, view, segs: [{d: 7, t: [tw, tw], amp: [1, 1], say: e.say || 'Where this treatment works'}], labels: l.slice(0, 5).map((x, i) => Object.assign(x, {at: .7 + i * .7})), fx: () => ps.slice(0, 5).map(p => halo(p, .42))};
  }

  // steps that came from the old suggested views have their own 3D view (walkviews.js)
  function direct(I, s, i, n) { const W = window.WALKVIEWS; return W && s.vw && safe(() => W.act(I, s, {V, halo, at}, () => direct0(I, s, i, n)), null) || direct0(I, s, i, n); }
  function direct0(I, s, i, n) {
    const S = I.S;
    if (i === 0) return {still: 1, real: 1, view: Object.assign(V.whole(.85, 1.25, 'art', 1), {cortv: 1, drift: .35}), segs: [{d: 6, t: [0, 0], amp: [.01, .01], say: 'The brain before it happened'}]};
    if (s.tx) return txAct(I, s.tx, s.t) || tx3d(I, s.tx) || whereAct(I, 'Where this treatment works', {still: 1});
    if (s.role === 'more') return whereAct(I, 'Where the problem is', {still: 1});
    if (s.role === 'cause') return causeAct(I);
    if (s.role === 'mixone' && window.MIX) return mixOne(I, s.mi);
    if (s.role === 'organ') return organAct(I);
    if (s.role === 'press') return pressAct(I);
    if (s.role === 'exam') return examAct(I);
    if (s.role === 'cell') { if (/degen|emerg/.test(S.kind) || !lesionLabel(I) && !/ischemic|watershed/.test(S.kind)) return whereAct(I, 'The picture shows cells from these places', {still: 1});
      const edge = I.L.clone(); const sah = S.kind === 'sah' || S.kind === 'aneu'; if (sah) { const c = causeAct(I); c.segs = [{d: 6, t: [.3, .3], amp: [1, 1], say: 'The picture shows cells from here'}]; c.fx = () => [halo(I.L, .4)]; c.still = 1; c.labels = [{n: 'You are here', p: () => I.L, key: 1, cut: false}]; return c; }
      if (/ischemic|watershed|venous/.test(S.kind)) return {view: Object.assign(V.close(I.L, 4.4, 1, 'art'), {cortv: 1, drift: .1}), segs: [grow(I, .1, 1, 'The picture shows cells from this edge, between dead and living brain', 8, [1, 1])], labels: [{n: 'You are here', p: () => I.L, key: 1, cut: false, t: 'Zoom of the picture'}], fx: () => [halo(I.L, .5)]};
      const sub = S.kind === 'hern' && S.type !== 'diffuse'; const v = cutFor(I, sub ? 4.6 : 3.1); const e = () => { const q = sub && clotP(I); if (q) return q; const h = hemP() || I.L; return h.clone().add(v3(0, (hemP() ? hemR() : 1) * 1.02, 0)); }; v.tg = I.L.clone(); v.tg.y += .7; if (sub && !I.infra) v.tg = v3(I.side * 3.4, 1.2, v.z == null ? I.L.z : v.z); if (I.infra) { v.x = cl(Math.abs(I.L.x), .68, 2.4) * (I.side || 1); }
      return {view: v, segs: [grow(I, .15, 1, 'The picture shows cells from this edge, where blood meets brain', 8, [1, 1])]   /* the clot as found, full size: this step is about its edge, not its growth, and the blood volume must not fall below the earlier steps' */, labels: [{n: 'You are here', p: e, key: 1, t: 'Zoom of the picture'}], fx: () => [lt => 0]}; }
    // what to watch next: the untreated course, start to finish
    const a = S.kind === 'sah' ? {view: {th: .5, ph: 2.05, half: 5, tg: v3(0, -2.2, .6), op: .06, on: 'art flow', drift: .12}, segs: [{d: 10, t: [0, Math.min(S.tmax, 14)], amp: [1, .5], say: 'Days 0 to 14: rebleeding first, then spasm of the arteries'}], labels: [{n: 'Left MCA M1', title: 'Middle cerebral artery', t: 'Watch for spasm, days 3 to 14', cut: false}]} : /ischemic|watershed|venous/.test(S.kind) ? {view: Object.assign(V.close(I.L, 7.4, 1, S.kind === 'venous' ? 'vein' : 'art'), {cortv: 1, drift: .15}), segs: [{d: 10, t: [0, S.tmax], amp: [1, 1], say: 'The whole course if nothing is done'}], labels: []} : /degen|emerg|aneu/.test(S.kind) ? whereAct(I, 'The areas to keep watching') : null;
    const own = X7(S) && window.CASES7.later(I, KITS); if (own) return own;
    if (a) return a; const p = pressAct(I); p.segs = [{d: 10, t: [0, S.tmax], amp: [.05, 1], say: 'The whole course if nothing is done'}]; return p;
  }

  // the pressure step as numbers over its own clock, for the drawing beside the model (b_icp in walkbrain.js)
  let TR = {};
  function track(S) {
    if (TR.S === S) return TR.f; const I = info(S), a = pressAct(I), g = ghost(S); if (a.swell) g.swell = 1; const D = a.segs.reduce((x, s) => x + s.d, 0), N = 44, R = [];
    const was = [st.on, st.g, st.amp]; st.on = true; st.g = g;
    for (let i = 0; i <= N; i++) { const [s, k] = segAt(a, D * i / N - 1e-6), q = clock(s, k); g.t = q[0]; st.amp = q[1]; R.push(withG(() => ({m: Object.assign({}, massNow()), time: a.swell ? 'Day ' + Math.round(1 + st.amp * 3) : safe(() => fmtT(g.t), ''), pup: safe(() => pupils(), null)}))); }
    [st.on, st.g, st.amp] = was; const f = lt => R[Math.round(cl(lt / D, 0, 1) * N)]; f.infra = I.infra; f.g = g; f.peak = R[N]; TR = {S, f}; return f;
  }
  // case time and size of the lesion at a point k (0 to 1) of a stretch
  function clock(s, k) { k = cl(k, 0, 1);   /* the first frame can carry a time stamp from just before the act began: the case clock must not run backward */ const e = k < 1 ? k * (2 - k) : 1; return [mix(s.t[0], s.t[1], s.d > 5 ? ez(k) * .5 + e * .5 : k), mix(s.amp[0], s.amp[1], e)]; }

  // ---------------------------------------------------------------- running an act
  const snapGet = () => ({lay: Object.fromEntries(LAYERS.filter(k => G[k]).map(k => [k, G[k].visible])), op: +$('#op').value, cut: CUT, cv: $('#cutv').value, orb: [ORB.th, ORB.ph, ORB.r, ORB.tg.clone()], cort: safe(() => E.filter(e => e.vor || e.deco).some(e => e.mesh.visible), true)});
  function segAt(a, lt) { let t = 0; for (const s of a.segs) { if (lt < t + s.d) return [s, (lt - t) / s.d, t]; t += s.d; } const s = a.segs[a.segs.length - 1]; return [s, 1, t - s.d]; }
  function run(steps, i) {
    const S = SC; if (!S || !steps[i]) return; st.last = [steps, i];
    if (PLAY) { PLAY = false; $('#play').textContent = '▶'; }
    if (!st.on) st.snap = snapGet(); if (st.demo) { st.demo = false; st.mass = null; setVent(1); }
    if (typeof FLY !== 'undefined') FLY = null; if (typeof anim !== 'undefined') anim = null;
    const I = info(S); let a = safe(() => direct(I, steps[i], i, steps.length), null) || {view: V.whole(), segs: [{d: 5, t: [I.sp[1], I.sp[1]], amp: [1, 1], say: ''}], still: 1};
    clearFx(); rs = 7; st.on = true; st.act = a; st.free = false; st.g = ghost(S, a.ev); if (a.swell) st.g.swell = 1; st.t0 = performance.now(); st.drawn = 0; st.seg = null; st.prev = 0; lastBar = '';
    const s0 = a.segs[0]; st.g.t = s0.t[0]; st.amp = s0.amp[0]; LASTSIG = '?'; VF.n++; VF.sig = '';
    document.body.classList.add('s3on'); lay.style.display = '';
    look(a.view); redo(true); if (a.noflow && G.flow) setLayer('flow', false); look2(a.view); if (window.CUTREAL) window.CUTREAL.on(true);
    st.fx = safe(() => a.fx ? a.fx() : [], []) || []; mkLabels(a); st.f = freeRect(); camTo(a.view, 1.6);
  }
  // devices and herniation arrows switch layers on by themselves: put the act's own choice back
  function look2(v) { const L = ' ' + (v.on || '') + ' '; for (const k of ['skull', 'dura', 'hern', 'labels', 'land']) if (G[k]) { const w = L.includes(' ' + k + ' '); if (G[k].visible !== w) setLayer(k, w); } if (G.dev) G.dev.visible = true; glassy(1); }
  function redo(force) { try { paint(); applyMass(!!force); if (st.demo) setVent(st.mass && st.mass.vent || 1); if (force) paint(); if (clipFlip) clipPlane.set(...clipFlip); } catch (e) { console.warn('stage3d', e); } st.drawn = performance.now(); }
  // An act that belongs to no case (devwalk.js: the brain devices). The engine sees a stand-in patient; act.mass(lt) gives the state of the brain at each moment:
  // the fields of massNow() plus vent (size of the ventricles, 1 = normal). act.S changes the stand-in (kind, type, side).
  function demo(a) { MASSKINDS.add('device');
    if (PLAY) { PLAY = false; $('#play').textContent = '▶'; } if (!st.on) st.snap = snapGet(); if (typeof FLY !== 'undefined') FLY = null; if (typeof anim !== 'undefined') anim = null;
    const S = Object.assign({kind: 'device', type: 'device', title: '', t: 0, tmax: 1, unitMin: 60, unitLbl: 'Hour', events: [], log: [], occl: [], thromb: [], pid: 'device'}, a.S);
    clearFx(); rs = 7; Object.assign(st, {last: null, on: true, demo: true, act: a, free: false, mass: a.mass ? a.mass(0) : {}, msig: '', t0: performance.now(), drawn: 0, seg: null, prev: 0, amp: 1, rough: 0}); lastBar = ''; a.still = 1; a.segs.forEach(s => { s.t = s.t || [0, 0]; s.amp = s.amp || [1, 1]; });
    IC = {S, side: a.side || 0}; st.g = Object.assign({}, S, {cache: new Map(), reopen: {}, dev: undefined, ghost: true}); LASTSIG = '?'; VF.n++; VF.sig = '';
    document.body.classList.add('s3on'); lay.style.display = ''; look(a.view); redo(true); if (G.flow) setLayer('flow', false); look2(a.view); if (window.CUTREAL) window.CUTREAL.on(true);
    st.fx = safe(() => a.fx ? a.fx() : [], []) || []; mkLabels(a); st.f = freeRect(); camTo(a.view, 1.6);
  }
  function stop(o = {}) {
    if (!st.on) return; st.on = false; if (st.demo) { st.demo = false; st.mass = null; setVent(1); } st.act = null; st.g = null; st.amp = 1; st.fx = []; clearFx(); IC = {}; VF.got = null; safe(vfClear); clipFlip = null; document.body.classList.remove('s3on'); lay.style.display = 'none';
    camera.clearViewOffset(); st.key = ''; st.off = [0, 0]; const s = st.snap; st.snap = null; if (window.CUTREAL) window.CUTREAL.on(false);
    for (const e of E) if (e.kind === 'art') e.mesh.visible = true;
    LASTSIG = '?'; safe(() => { applyMass(true); paint(); }); seciStale(); DIRTY = CLDIRTY = true;
    if (s) { for (const k in s.lay) if (G[k]) setLayer(k, s.lay[k]); safe(() => cortVessels(s.cort)); safe(() => hideHemi(null)); setOpacity(s.op); clotOp(.92); setCut(s.cut, s.cv); if (o.cam !== false && !st.free) fly(s.orb[0], s.orb[1], s.orb[2], s.orb[3]); }
  }
  let pv = performance.now();
  (function tick(now) {
    requestAnimationFrame(tick); now = now || performance.now(); const dt = Math.min(.25, (now - pv) / 1000); pv = now; if (!st.on) return;
    const a = st.act; if (!st.demo && (!SC || SC.pid !== IC.S?.pid)) { stop({cam: false}); return; } if (PLAY) { stop(); return; }
    const lt = (now - st.t0) / 1000, [s, k, from] = segAt(a, lt);
    if (s !== st.seg) { if (st.seg && s.view) { look(s.view); if (a.noflow && G.flow) setLayer('flow', false); camTo(s.view, 2); clearFx(); st.fx = []; st.vw = s.view; } else if (!st.seg) st.vw = a.view; st.seg = s; st.force = 1; }
    const [t, amp] = st.demo ? [0, 1] : clock(s, k);
    if (st.demo && a.mass) { const m = a.mass(lt), sig = JSON.stringify(m, (q, v) => typeof v === 'number' ? Math.round(v * 40) / 40 : v); st.mass = m; if (sig !== st.msig && now - st.drawn > Math.max(60, (st.cost || 0) * 1.6)) { st.msig = sig; st.force = 1; } }
    const moved = Math.abs(t - st.g.t) > 1e-6 || Math.abs(amp - st.amp) > 1e-4, gap = phone() ? 60 : 33;
    // while things are moving, redraw without rebuilding the shading (four times cheaper), then one full redraw when they come to rest
    if (!moved && !st.force && st.rough && now - st.drawn > 120) st.force = 1;
    if ((moved || st.force) && (st.force || now - st.drawn > Math.min(300, Math.max(gap, (st.cost || 0) * 1.6)))) { st.g.t = t; st.amp = amp; const c0 = performance.now(), fast = moved && !st.force; window.__massFast = fast ? 1 : 0; st.rough = fast; try { redo(!!st.force); } finally { window.__massFast = 0; } st.cost = performance.now() - c0; st.force = 0; look2(st.vw || a.view); if (st.act.noflow && G.flow) G.flow.visible = false; }
    if (clipFlip && !clipPlane.normal.equals(clipFlip[0])) clipPlane.set(...clipFlip);
    glassy(1); camTick(dt); camUpdate(); camera.updateMatrixWorld(); for (const f of st.fx) safe(() => f(lt, dt)); strip(a, s, lt); drawLabels(a, lt, s); vfTick(now);
  })();
  const loose = () => { if (st.on) { st.free = true; st.cam = null; } };
  canvas.addEventListener('pointerdown', loose); canvas.addEventListener('wheel', loose, {passive: true});
  document.getElementById('time')?.addEventListener('input', () => stop({cam: false}), true);
  { const _i = intervene; intervene = function (k) { stop({cam: false}); return _i(k); }; }
  { const _s = start; start = function (o) { stop({cam: false}); IC = {}; return _s(o); }; }
  document.addEventListener('click', e => { if (st.on && e.target.closest && e.target.closest('#views button,#cut .chip,#slice .chip,#ivs .iv,.vb,#lay input')) { if (!e.target.closest('#s3lay')) stop({cam: false}); } }, true);
  window.STAGE3D = {demo, kit: {FX, V, jet, stream, route, halo, cells, put, HID, lumpGeo, out, rnd, scr}, vitals: {read: vfRead, show: vfShow, state: VF}, track, sync: (steps, i) => { try { const tp = document.getElementById('tip'); if (tp) tp.style.display = 'none';   /* the camera is about to move: a hover note left on the screen would point at the wrong part */
    run(steps, i); return st.on; } catch (e) { console.warn('stage3d', e); stop(); return false; } }, stop, get on() { return st.on; }, st, info, direct, find: at, halo, seek: s => { st.t0 = performance.now() - s * 1000; st.force = 1; if (st.cam) { st.cam.k = .999; } }};
})();
