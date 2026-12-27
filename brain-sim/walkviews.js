/* walkviews.js: the best of the old "Suggested views", now part of Step by step (loaded before walkbrain.js; stage3d.js asks it for the 3D view).
   Two kinds of change to the steps that walkbrain.js builds:
   1. new steps the walkthrough did not have: a moving angiogram, hydrocephalus, vasospasm, uncal, central, tonsillar and upward herniation, and for a
      narrowed artery why it stays silent and what happens when the pressure drops
   2. steps whose 3D view was plainer than the suggested one: the suggested view plays there instead (SWAP), with the fact it carried
   Which case gets what is read from the case's own tourSteps(), so a new case with the same views gets the same steps. */
(() => {
  'use strict';
  const PI = Math.PI, safe = (f, d) => { try { return f(); } catch (e) { console.warn('walkviews', e); return d; } }, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), v3 = (x, y, z) => new THREE.Vector3(x, y, z), ez = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const SIDE = s => s < 0 ? 'Right' : 'Left', T3 = 'The 3D brain plays this step along with the picture.';

  // ---------------------------------------------------------------- 1. steps that get the suggested 3D view
  // type: {role: [which suggested view, what the 3D brain says, a fact to add to the step, labels (none: the labels of the step's own 3D view stay)]}
  const ATR = 'Tan cortex has shrunk: thin folds, wide gaps between them';
  const NIGRA = [/nigra/i, 'Dark crescents: the substantia nigra. Purple: its dopamine fibers to the putamen', 'By the time of diagnosis about 60% of these neurons are already gone.', [['Left substantia nigra', 'Dopamine cells die here'], ['Left putamen', 'Loses its dopamine']]];
  const SWAP = {
    ad: {cause: [/Hippocampus/, 'The hippocampus shrinks first and the ventricle beside it opens up', 'That is why recent memory goes first.'],
      exam: [/atrophy/, ATR, null, [['Left temporal lobe', 'Naming and faces'], ['Left parietal lobe', 'Finding the way'], ['Left precentral gyrus', 'Movement: spared until late']]],
      watch: [/Medial surface/, 'The inner surface: the areas that thin early', 'On the inner surface the parahippocampal gyrus, precuneus and posterior cingulate thin early. Movement and vision areas are spared until late.', [['Left precuneus', 'Thins early'], ['Left parahippocampal gyrus', 'Tangles start here'], ['Left cingulate gyrus', 'The back part thins early']]]},
    ftd: {cause: [/atrophy/, ATR, null, [['Right frontal lobe', 'Shrinks first'], ['Right temporal pole', 'Shrinks early'], ['Right occipital lobe', 'Spared']]],
      exam: [/Medial surface/, 'The inner surface: the front is hit hard, the back is spared', 'The shrinking is often worse on one side. Behavior changes before memory does.', [['Right cingulate gyrus', 'Drive and empathy'], ['Right orbital gyri', 'Judgment and behavior'], ['Right precuneus', 'Spared: finds the way']]]},
    hd: {cause: [/Caudate/, 'The caudate wastes away and the front horns of the ventricles turn box-shaped', 'The caudate heads normally bulge into the frontal horns. When they waste away the horns look square on a scan.'],
      exam: [/atrophy/, ATR, null, [['Left frontal lobe', 'Irritable, impulsive, poor planning'], ['Left precentral gyrus', 'Movement']]]},
    dlb: {cause: NIGRA, exam: [/atrophy/, ATR, null, [['Left lateral occipital gyri', 'Visual hallucinations'], ['Left temporal lobe', 'Memory'], ['Left parietal lobe', 'Copying and drawing fail early']]]},
    pd: {cause: NIGRA},
    ms: {exam: [/first attack/, 'From below: the inflamed left optic nerve', 'Optic neuritis hurts when the eye moves, dims color and leaves a pupil that reacts poorly to direct light.', [['Optic nerves and chiasm', 'Painful loss of vision']]]},
    nph: {organ: [null, null, 'The folds over the top are tight, not wide, while the Sylvian fissures are wide. This pattern (DESH) points to NPH; wide folds everywhere would mean shrinkage.']},
    se: {cause: [/starts/, 'Purple: cortex that is seizing. It starts on the left and spreads to both sides', 'It starts in the left temporal lobe and reaches both sides within minutes.', [['Left temporal lobe', 'Where it starts', 1]]],
      watch: [/Time is brain/, 'After about 30 minutes, neurons in the hippocampus start to die (red)', 'After about 30 minutes of seizing, neurons in the hippocampus start to die.', [['Left hippocampus', 'Injured first', 1]]]},
    pres: {cause: [/Back of the brain/, 'Edema at the back of the brain, on both sides', null]},
    hsv: {cause: [/Temporal lobe/, 'The inner temporal lobe and the insula are hit first', null, [['Left temporal pole', 'Virus enters here'], ['Left insula', 'Swells early']]],
      exam: [/below/, 'From below: the limbic areas at the base of the brain', null, [['Left orbital gyri', 'Behavior change'], ['Left parahippocampal gyrus', 'Memory'], ['Left temporal pole', 'Smells or tastes that are not there']]]},
    bmen: {cause: [/Pus/, 'Yellow: pus over the surface and in the grooves', null, [['Left frontal lobe', 'Pus lies in the grooves between the folds']]]},
    ods: {cause: [/Cut through the pons/, 'A cut beside the midline: the lesion sits in the center of the pons', null, [['Pons', 'Myelin stripped in the center', 1], ['Medulla oblongata', 'Spared']]]},
    bd: {cause: [/No flow/, 'Pressure passes the arterial pressure. Flow stops and the brain turns gray', null, []]},
    dai: {cause: [/Corpus callosum/, 'Midline cut: tears in the corpus callosum (grade 2) and the midbrain (grade 3)', 'Tears between gray and white matter are grade 1, in the corpus callosum grade 2, in the upper brainstem grade 3. Brainstem tears predict a long coma.', [['Corpus callosum', 'Grade 2', 1], ['Midbrain', 'Grade 3', 1]]],
      organ: [null, null, 'CT often shows only a few dots, or nothing. MRI with SWI shows many more. A coma deeper than the CT explains is the clue.'],
      watch: [null, null, 'From about day 2, touch or suctioning can set off storming: bursts of fast pulse, high pressure, fever, sweating and posturing.']},
    bsf: {cause: [/fracture from below/, 'From below: the crack crosses the front of the skull base and the left petrous bone', 'It runs through the thin bone above the nose and eyes and back into the bone around the left ear.', [['Left petrous ridge', 'Fracture line', 1], ['Left olfactory bulb', 'Smell can be lost']]],
      exam: [/Signs that appear later/, 'Raccoon eyes and the Battle sign appear over a day or two', 'Raccoon eyes and the Battle sign are not there on arrival, so a normal early look does not rule out a fracture.', []],
      watch: [/CSF leak/, 'Blue drops: CSF from the nose and the left ear. White bubbles: air that got in', 'Clear fluid from the nose or ear is CSF, and air can get in the same way. The torn dura is an open door for bacteria.', []]},
    tsah: {cause: [/blood in the sulci/, 'Thin streaks of blood in the grooves over the surface', null, [['Left temporal lobe', 'Small bruise beside it']]],
      organ: [null, null, 'The spaces around the circle of Willis at the base stay clear. Blood there instead points to a burst aneurysm: get a CT angiogram.'],
      watch: [/clears over days/, 'CSF washes the blood out over days', null, []]},
    dep: {cause: [/depressed fragment/, 'A piece of the left parietal bone (cream) is driven in onto the brain', null, []]},
    pit: {exam: [/chiasm/, 'From below: the tumor lifts the optic chiasm (yellow)', 'The crossing fibers from the inner half of each retina are hit first. They carry the outer half of each field, so both outer fields are lost.', [['Optic nerves and chiasm', 'Lifted from below: outer fields lost', 1]]]},
  };

  // ---------------------------------------------------------------- 2. new steps
  const HERN = {
    unc: S => ({t: 'The uncus slips over the tentorium', d: 'The inner edge of the temporal lobe (the <b>uncus</b>) is pushed over the edge of the tentorium, onto the third nerve and the midbrain. The fibers that shrink the pupil run on the outside of the nerve, so <b>the pupil on the side of the mass widens first</b>. Pressure on the midbrain then weakens the opposite side.', li: ['Wide, slow pupil on the side of the mass, then a drooping lid', 'Weakness on the other side. If the midbrain is pushed against the far edge, the weakness can be on the same side (Kernohan notch)', 'The posterior cerebral artery can be pinched too: occipital infarct']}),
    cen: S => ({t: 'The brain is pushed straight down', d: 'With enough pressure from above, the thalamus and midbrain are forced down through the opening in the tentorium (<b>central herniation</b>). Small arteries to the brainstem stretch and tear, which causes bleeding inside it (Duret hemorrhages).', li: ['First drowsy, with small pupils that still react', 'Then pupils fixed in mid-position, and arms that bend, later straighten, to pain', 'Breathing that waxes and wanes (Cheyne-Stokes), then fast and deep']}),
    ton: S => ({t: 'The tonsils enter the foramen magnum', d: 'Last, the <b>cerebellar tonsils</b> are forced through the hole at the base of the skull and crush the medulla, which runs breathing and circulation.', li: ['Cushing triad: high blood pressure, slow pulse, irregular breathing', 'Then breathing stops', 'Never do a lumbar puncture with a mass like this: draining from below pulls the tonsils down']}),
    upw: S => ({t: 'The cerebellum has two ways out', d: 'A mass under the tentorium can push the cerebellum <b>up</b> through the opening in the tentorium, or the tonsils <b>down</b> through the foramen magnum. Both squeeze the brainstem.', li: ['Upward: eyes that cannot look up, falling alertness', 'Downward: slow pulse, irregular breathing, then none', 'A ventricular drain without removing the mass can make upward herniation worse, so it is used with surgery and drained slowly']}),
  };
  const names = S => { const id = (S.occl || [])[0] || Object.keys(S.sten || {})[0]; return id && typeof EI !== 'undefined' && EI[id] ? EI[id].label.replace(/ \([^)]*\)/g, '').replace(/^(Left|Right|Basilar|Pontine|Anterior|Midbrain)/, m => m.toLowerCase()) : 'artery'; };
  const small = id => /lsa|_th\d|pon\d|AChA|AChc|MIDB|_oph|HEU/.test(id || '');

  function dsaStep(S, spasm) {
    const K = S.kind, oc = S.occl || [], id = oc[0] || Object.keys(S.sten || {})[0] || '', nm = names(S), post = typeof POSTRE !== 'undefined' && POSTRE.test(id);
    const nmv = K === 'venous' && EI[S.thromb[0]] ? EI[S.thromb[0]].label : '';
    const o = (t, d, li, p) => ({t, d, li, p});
    let x;
    if (K === 'ischemic' && oc.length) x = small(id) ? o('What an angiogram shows', 'Dye is injected into the ' + (post ? 'vertebral' : 'carotid') + ' artery and filmed as it runs through. The large arteries fill <b>normally</b>. The blocked one here (' + nm + ') is ' + (/oph/.test(id) ? 'a small side branch' : 'as thin as a hair') + ' and easy to miss, so this stroke is found with MRI, not with an angiogram.', ['CT can look normal for hours. MRI diffusion shows the dead area within minutes'], {})
      : o('What an angiogram shows', 'Dye is injected into the ' + (post ? 'vertebral' : 'internal carotid') + ' artery and filmed as it runs through. It <b>stops dead at the ' + (/dissect/i.test(S.title || '') ? 'blockage' : 'clot') + '</b> in the ' + nm + ' (the cutoff sign). Branches beyond it stay empty, or fill late and backward from neighboring arteries: the collaterals that keep the penumbra alive.', ['CT can look normal for hours. MRI diffusion shows the core within minutes, and CT perfusion separates core from penumbra', 'A CT angiogram shows the same cutoff and is the usual first test'], {});
    else if (K === 'ischemic') x = o('What an angiogram shows', /RCVS/i.test(S.title || '') ? 'The dye shows arteries that narrow and widen again like beads on a string. Weeks later the same arteries look normal, which confirms spasm rather than plaque or vasculitis.' : 'The dye column has a <b>narrow waist</b> in the ' + nm + '. The branches beyond it still fill, a little late.', /ICA/.test(id) && !/ICAt/.test(id) && !/moyamoya|RCVS|sickle/i.test(S.title || '') ? ['Narrowing is graded against the normal artery beyond it (NASCET)', '70 to 99% with symptoms is the usual threshold for surgery or a stent'] : null, {});
    else if (K === 'watershed') x = o('What an angiogram shows', 'The angiogram is <b>normal</b>: nothing is blocked. The problem is pressure, not a clot, so there is nothing to pull out. Raising the pressure is the treatment.', null, {});
    else if (K === 'sah' && spasm) x = o('Days 3 to 14: arteries in spasm', 'Blood around the arteries breaks down and irritates their walls. From about day 3, with a peak near day 7, the arteries clamp down. In 3D the arteries in spasm turn yellow; on the angiogram they are <b>thin and beaded</b>, and the branches beyond fill slowly. If too little blood gets through, a new stroke follows: delayed cerebral ischemia.', ['Watch for new confusion or weakness, and rising speeds on the transcranial Doppler', 'Thick blood on the first CT predicts it'], {spasm: 1});
    else if (K === 'sah') x = o('What an angiogram shows', 'Dye injected into a vertebral artery fills a <b>normal</b> basilar artery with no aneurysm. With the blood lying only in front of the brainstem, this points to a small vein as the source, and the outlook is good.', null, {inj: 'post'});
    else if (K === 'aneu') x = o('What an angiogram shows', 'The dye runs into the sac and shows its size, its neck and which branches leave beside it. That decides between a coil, a stent and a clip.', null, {aneu: S.site});
    else if (K === 'venous') x = o('The veins on an angiogram', 'A few seconds after the arteries, the dye should fill the veins and sinuses. ' + (/sinus/i.test(nmv) ? 'The <b>blocked sinus stays empty</b>, and the veins that drain into it empty late.' : 'The <b>blocked vein stays empty</b>, and its neighbors carry the extra blood.'), [...(/sagittal|torcul|sinus/i.test(nmv) ? ['On CT with contrast the clot can show as a dark triangle inside the bright sinus wall: the empty delta sign'] : []), 'CT or MR venography is the usual test'], {ven: 1});
    else x = o('No blood flow on the angiogram', 'Dye rises in the neck and <b>stops at the base of the skull</b>. The pressure inside is higher than the blood pressure, so none enters. The arteries of the scalp and face still fill, which proves the injection worked.', ['This is an extra test, used when the bedside exam or the apnea test cannot be completed'], {bd: 1});
    return {t: x.t, lv: spasm ? 'Days 3 to 14' : 'Angiogram', role: 'view', vw: {k: spasm ? 'spasm' : 'dsa'}, anim: 'b_dsa', p: x.p, d: x.d, li: x.li};
  }
  function add(S, steps) {
    const tour = safe(() => tourSteps(), []) || [], has = re => tour.find(x => re.test(x.t)), out = steps.slice();
    const idx = r => out.findIndex(s => s.role === r), before = () => { const i = out.findIndex(s => s.tx || s.role === 'more' || s.lv === 'Treatment'); return i < 0 ? out.length - 1 : i; };
    const put = (i, s) => out.splice(i, 0, Object.assign({sync: {best: 1}, three: T3}, s));
    const after = (...r) => Math.max(...r.map(idx), 0) + 1;
    // the last step has no role; name it here so it can take a suggested view as well
    const last = out[out.length - 1];
    const W = SWAP[S.type] || null;
    if (W && !S.x7) for (const role in W) {
      const [re, say, more, lab] = W[role], s = role === 'watch' ? last : out[idx(role)]; if (!s) continue;
      if (more && !String(s.d).includes(more) && !(/60%/.test(more) && /more than half/.test(s.d))) s.d = (s.d ? s.d + ' ' : '') + more;
      const t = re && has(re); if (t && t.go) s.vw = {k: 'tour', go: t.go, at: t.at, say, lab, no: /^(ms|pit|bsf)$/.test(S.type) ? '' : 'land'};   // the nerves only where they are the point
    }
    // a narrowed artery: show the narrowing itself, then why it is silent and what tips it over
    const nar = has(/the narrowing$/), sil = has(/stay silent/);
    if (nar && idx('cause') > 0) out[idx('cause')].vw = {k: 'tour', go: nar.go, at: nar.at, say: 'The channel narrows to a waist inside the thick wall', lab: [], id: Object.keys(S.sten)[0]};
    if (sil && !/RCVS/i.test(S.title || '')) {
      const id = Object.keys(S.sten)[0], ica = /ICA/.test(id), ba = /BA/.test(id);
      put(after('cause'), {t: ica ? 'Why it can stay silent' : 'What still feeds the brain', lv: 'Detours', role: 'view', vw: {k: 'cow'}, anim: 'b_cow', p: {id},
        d: ica ? 'Blood has two detours at the base of the brain: across the front from the other carotid, and forward from the back. With a complete <b>circle of Willis</b> the area still gets enough blood to work, so even a tight narrowing can cause no symptoms. Many people have a circle with a thin or missing link.' : ba ? 'The posterior communicating arteries can feed the <b>top</b> of the basilar artery from the carotids. The tiny branches into the brainstem below the narrowing have no backup.' : 'This narrowing sits beyond the circle of Willis, so the circle cannot help. Only small surface arteries from the neighbors (the leptomeningeal <b>collaterals</b>) keep the area going, and their flow depends on blood pressure.'});
      put(after('cause') + 1, {t: 'When the blood pressure drops', lv: 'Pressure', role: 'view', vw: {k: 'hypo'}, anim: 'b_vessel', p: {mode: 'lowflow'},
        d: 'Detours only work while the pressure pushes blood through them. Drop it to 100/60 and ' + (ba ? 'the brainstem branches fail.' : 'the <b>border zones</b> fail first: the strips between two arteries, furthest from both.') + ' Symptoms can come and go with the blood pressure. This is why it is not lowered hard in the first days after a stroke.'});
    }
    // herniation, in the order it happens
    const H = [['unc', /Uncal herniation|uncus reaches/], ['cen', /^Central herniation|^Then downward/], ['ton', /^Tonsillar|fourth ventricle closes/], [S.kind === 'ich' && typeof ICHSITE !== 'undefined' && ICHSITE[S.site] && ICHSITE[S.site][4] === 0 ? 'upw' : 'unc', /^Herniation$/]];
    let at = after('organ', 'press');
    const hyd = has(/^Hydrocephalus|outlets block/);
    if (hyd) {
      const pf = S.kind === 'tumor' || /cbl|pons/.test(S.site || '') || S.x7 === 'edhpf', ivh = S.kind === 'ich' && !pf;
      put(at++, {t: 'CSF backs up: hydrocephalus', lv: S.kind === 'sah' ? 'Day 1' : 'CSF', role: 'view', vw: {k: 'hyd', at: hyd.at}, anim: 'b_slice', p: {les: 'hydro', hyd: 1, cap: 'Ventricles swell with trapped CSF', title: 'The ventricles on CT'},
        d: (S.kind === 'sah' ? 'Blood clogs the places where CSF drains, often within the first day.' : pf ? 'The mass closes the fourth ventricle, the last way out for CSF.' : 'Clot in the ventricles plugs the narrow outlets.') + ' About 20 mL of new CSF is still made every hour, so the <b>ventricles above stretch</b> and the pressure climbs. The patient grows sleepy, vomits and may lose upward gaze.',
        li: [pf && S.kind !== 'tumor' ? 'A drain alone is not enough here: with the mass still in place it can pull the cerebellum upward. Remove the mass as well' : 'An external ventricular drain (EVD) lets the CSF out and shows the pressure']});
    }
    for (const [k, re] of H) { const t = has(re); if (t) put(at++, Object.assign({lv: 'Herniation', role: 'view', vw: {k: 'hern', h: k, at: t.at}, anim: 'b_hern', p: {k}}, HERN[k](S))); }
    // how thick a clot is, measured on this patient
    const th = has(/^How thick/); if (th && idx('organ') > 0) { const s = out[idx('organ')], x = safe(() => th.x(), '') || '', m = x.match(/^Cut through the thickest part: about [^.]*\./); if (m || /surgery/.test(x)) s.li = [...(s.li || []), (m ? m[0].replace('Cut through the thickest part: about', 'Thickest part: about') + ' ' : '') + 'For an acute subdural the usual lines for surgery are more than 10 mm thick or more than 5 mm of midline shift']; if (S.type === 'csdh' || S.type === 'edh') s.li = s.li.map(q => m && /acute subdural/.test(q) ? m[0].replace('Cut through the thickest part: about', 'Thickest part: about') : q); }
    // the angiogram comes after the exam, as it does for the patient
    if (has(/ngiogram$|^Seen on the vessels/) || has(/are open$/)) put(before(), dsaStep(S, S.kind === 'sah' && !!has(/^Vasospasm/)));
    realAngio(S, out);
    return out;
  }

  // ../angio.js has a picture made from a real head (large arteries only). Where its blockage is the one in this case, that picture takes the place of the drawn one
  // and there is one angiogram step, not two. A clot in a branch or a perforator keeps the drawing, which can show the right spot.
  function realAngio(S, out) {
    const A = window.Angio; if (!A || !A.addStep) return; const id = (S.occl || [])[0] || Object.keys(S.sten || {})[0] || '', T = S.title || '';
    const own = out.find(s => s.anim === 'b_dsa'); if (own && own.p.inj) return;   // a normal angiogram stays normal
    if (own && S.kind === 'ischemic' && (!/_M1[pd]$|^BA_|_ICA$|_A2$|_P[12]$/.test(id) && !/moyamoya/i.test(T) || /sickle|RCVS/i.test(T))) return;
    const n = out.length, c = {title: T, steps: out}; A.addStep(c); if (out.length === n) return;
    const r = out.find(s => s.anim === 'angio'), i = out.findIndex(s => s.anim === 'b_dsa'), m = out[i]; if (!m || (m.vw.k === 'spasm' && !/spasm/i.test(r.t))) return;
    Object.assign(m, {anim: 'angio', p: r.p, tip: r.tip, d: m.d + (r.p.m.open ? ' The second run shows the vessel after treatment.' : '')}); out.splice(out.indexOf(r), 1);
  }

  // ---------------------------------------------------------------- the 3D view of these steps (asked for by stage3d.js)
  // K: building blocks from stage3d.js; base(): the act the step had before
  function act(I, s, K, base) {
    const S = I.S, w = s.vw, V = K.V, hold = (t, say, d = 8) => [{d, t: [t, t], amp: [1, 1], say}], sd = I.side || 1, sn = SIDE(sd);
    const L = (l, t0 = 1.2) => l.map((x, i) => ({n: x[0], title: x[3], t: x[1], key: x[2] || 0, at: t0 + i * .7, cut: false})).filter(x => K.at(x.n));
    const mid = id => EI[id] ? EI[id].curve.getPointAt(.5) : null, nm = id => EI[id].label.replace(/^./, c => c.toUpperCase()).replace(/ \(.*\)/, '');
    if (w.k === 'tour') {
      const b = w.lab ? null : safe(base, null), t = w.at == null ? I.sp[1] : w.at, lab = w.id ? [{n: nm(w.id), p: () => mid(w.id), t: 'Narrowed here', key: 1, at: 1, cut: false}] : w.lab ? L(w.lab) : b ? b.labels.map(x => Object.assign({}, x, {cut: false})) : [];
      return {view: {raw: w.go, no: w.no, half: 8, drift: .1}, segs: t > 0 ? [{d: 7, t: [0, t], amp: [.05, 1], say: w.say}, {d: 3, t: [t, t], amp: [1, 1], say: w.say}] : hold(0, w.say), labels: lab};
    }
    if (w.k === 'hern') {
      const t = w.at == null ? I.sp[1] : w.at, up = {d: 6, t: [0, t], amp: [.05, 1]}, end = {d: 3, t: [t, t], amp: [1, 1]};
      const sg = say => [Object.assign({say}, up), Object.assign({say}, end)];
      if (w.h === 'unc') return {view: {th: 0, ph: PI - .5, half: 5.2, tg: v3(sd * 1.6, -4.2, 1.2), op: 1, clot: .5, on: 'land dura'}, arrows: [{at: 2.5, a: () => K.at(sn + ' uncus').add(v3(sd * 1.5, -.5, 0)), b: () => K.at(sn + ' uncus').add(v3(-sd * .3, -.5, 0))}], segs: sg('From below: the uncus slides inward over the edge and presses the third nerve'), labels: L([[sn + ' uncus', 'Slips over the edge', 1, 'Uncus'], [sn + ' oculomotor nerve', 'Pressed: that pupil widens', 1, 'Oculomotor nerve (CN III)'], ['Midbrain', 'Pushed aside']])};
      if (w.h === 'cen') return {view: Object.assign(V.cor(1, 7.1), {on: 'dura'}), arrows: [{at: 2.5, a: () => v3(0, .2, 1), b: () => v3(0, -2.6, 1)}, {at: 3, a: () => v3(2.6, -.6, 1), b: () => v3(1.1, -2.2, 1)}, {at: 3, a: () => v3(-2.6, -.6, 1), b: () => v3(-1.1, -2.2, 1)}], segs: sg('The thalamus and midbrain are forced down through the opening'), labels: L([['Diencephalon', 'Pushed down', 1], ['Midbrain', 'Coma, pupils fixed', 1], ['Pons', 'Its arteries stretch and tear']])};
      const x = .68 * sd;
      return {view: Object.assign(V.sag(x, 5.6, v3(0, -3.8, -1.9)), {on: 'dura'}), arrows: [{at: 2.5, a: () => K.at(sn + ' cerebellar tonsil').add(v3(0, 1, -.2)), b: () => K.at(sn + ' cerebellar tonsil').add(v3(0, -1, .1))}, w.h === 'upw' && {at: 3, a: () => K.at('Vermis').add(v3(0, -.2, .3)), b: () => K.at('Vermis').add(v3(0, 1.7, .7))}].filter(Boolean), segs: sg(w.h === 'upw' ? 'The cerebellum is pushed up and down out of its tight space' : 'The tonsils are forced down into the foramen magnum'),
        labels: L(w.h === 'upw' ? [['Vermis', 'Pushed up through the opening', 1], [sn + ' cerebellar tonsil', 'Pushed down', 1, 'Cerebellar tonsil'], ['Midbrain', 'Squeezed from behind'], ['Medulla oblongata', 'Breathing and heart rate']] : [[sn + ' cerebellar tonsil', 'Wedged in the opening', 1, 'Cerebellar tonsil'], ['Medulla oblongata', 'Crushed: breathing stops', 1], ['Pons', 'Pushed down']])};
    }
    if (w.k === 'hyd') { const t = w.at == null ? I.sp[1] : w.at;
      return {view: {th: .75, ph: 1.3, half: 6.2, tg: v3(0, -.9, -.4), op: .13, clot: .3, on: 'vent', drift: .2}, segs: [{d: 7, t: [0, t], amp: [.02, 1], say: 'CSF cannot get out and the ventricles stretch'}, {d: 3, t: [t, t], amp: [1, 1], say: 'The ventricles stay stretched until the CSF is drained'}], labels: L([['Left lateral ventricle', 'Swells', 1], ['Third ventricle', 'Bulges'], ['Fourth ventricle', S.kind === 'sah' ? 'CSF leaves here' : 'The way out is blocked']])}; }
    if (w.k === 'spasm') { const a = S.start || 0;
      return {view: {th: 0, ph: PI - .55, half: 5.4, tg: v3(0, -2.4, 1), op: .1, on: 'art flow', drift: .1}, segs: [{d: 8, t: [Math.min(a, 2) || 1, 7], amp: [1, 1], say: 'From below, day 1 to day 7: the arteries turn yellow as they clamp down'}, {d: 3, t: [7, 7], amp: [1, 1], say: 'Near the peak: less blood gets past them'}], labels: [['L_M1p', 'In spasm'], ['R_A1', 'In spasm']].map(([id, t], i) => ({n: nm(id), p: () => mid(id), t, key: 1, at: 5 + i, cut: false}))}; }
    if (w.k === 'cow') { const id = Object.keys(S.sten)[0], ica = /ICA/.test(id), o = id[0] === 'L' ? 'R' : 'L';
      return {view: {th: 0, ph: PI - .42, half: 4.4, tg: v3(0, -3.6, .9), op: .16, on: 'art flow', drift: .1}, segs: hold(I.sp[0], 'From below: the ring of arteries at the base of the brain'), labels: [[id, 'Narrowed', 1], ...(ica ? [['ACom', 'Blood crosses from the other side'], [id[0] + '_PCom', 'Blood comes from the back']] : /BA/.test(id) ? [['L_PCom', 'Can feed the top of the basilar']] : [[o + '_M1p', 'Normal side']])].map(([e, t, k], i) => ({n: nm(e), p: () => mid(e), t, key: k || 0, at: 1 + i * .8, cut: false}))}; }
    if (w.k === 'hypo') { const id = Object.keys(S.sten)[0], ba = /BA/.test(id), q = id[0] === 'R' ? -1 : 1;
      return {ev: [['hypo', 20]], view: Object.assign(V.whole(ba ? 0 : q * 1.2, ba ? PI - .5 : 1.05, 'art', 1), {cortv: 1, drift: .12}), segs: [{d: 2.5, t: [10, 20], amp: [1, 1], say: 'Normal pressure: the detours keep the brain alive'}, {d: 7, t: [20, 200], amp: [1, 1], say: 'The pressure drops to 100/60: the areas furthest downstream fail first'}], labels: []}; }
    // the angiogram: the same arteries, or veins, on the 3D brain
    const oc = S.occl || [], id = oc[0] || Object.keys(S.sten || {})[0];
    if (S.kind === 'venous') { const c = S.thromb[0]; return {view: {th: PI * .8, ph: .95, half: 8.2, tg: v3(0, -1.4, -.8), op: .13, on: 'vein flow', cortv: 1, drift: .15}, segs: hold(6, 'The veins and sinuses that the dye should fill'), labels: [{n: nm(c), p: () => mid(c), t: 'Blocked: stays empty', key: 1, at: 1, cut: false}]}; }
    if (S.kind === 'watershed') return {view: Object.assign(V.whole(0, 1.45, 'art flow', 1), {cortv: 1, drift: .15}), segs: hold(120, 'Every artery is open. The strips between them have died from low pressure'), labels: []};
    if (S.type === 'bd') return {view: {th: .4, ph: 1.5, half: 9, tg: v3(0, -2.6, 0), op: .12, on: 'art'}, segs: hold(20, 'No blood gets past the base of the skull'), labels: L([['Pons', 'No flow, no reflexes']])};
    if (S.kind === 'aneu' || S.kind === 'sah') return {view: {th: 0, ph: 1.6, half: 5, tg: v3(0, -2.8, 1), op: .1, on: 'art flow', drift: .2}, segs: hold(S.kind === 'sah' ? 1 : 0, S.kind === 'sah' ? 'The basilar artery and its branches look normal' : 'The same arteries in 3D, from the front'), labels: S.kind === 'aneu' ? [{n: 'Aneurysm', p: () => I.L, key: 1, at: 1, cut: false}] : [{n: 'Basilar artery', p: () => mid('BA_up'), t: 'Normal: no aneurysm', at: 1, cut: false}]};
    const P = mid(id), q = id[1] === '_' ? (id[0] === 'L' ? 1 : -1) : 0, st = !oc.length;
    return {view: {th: q * .3, ph: 1.55, half: 6.6, tg: v3(P.x * .4, -2.4, .8), op: .1, on: 'art flow', cortv: 1, drift: .18}, segs: hold(st ? 20 : 15, st ? 'The same arteries in 3D, from the front' : 'The arteries beyond the clot have lost their flow'), labels: [{n: nm(id), p: () => P, t: st ? 'Narrowed here' : 'Clot: the dye stops here', key: 1, at: 1, cut: false}], fx: () => [K.halo(P, .3)]};
  }

  // ---------------------------------------------------------------- pictures
  // the vessel tree of the simulator, drawn flat from the front, from the side or from below
  const NECK = /_(CCA|ECA|MAX|MMA|MMAa|MMAp|STA)$/, PROJ = {ap: p => [p.x, p.y], lat: p => [-p.z, p.y], base: p => [p.x, p.z * .93 + (p.y + 3) * .35]};
  let GEO = null;
  function geo() {
    if (GEO) return GEO; const g = {e: [], hull: {}};
    for (const e of E) { const n = Math.max(5, Math.min(26, Math.ceil(e.len * 2.2))), pts = []; for (let i = 0; i <= n; i++) pts.push(e.curve.getPointAt(i / n)); g.e.push({e, n, ap: pts.map(PROJ.ap), lat: pts.map(PROJ.lat), base: pts.map(PROJ.base)}); }
    // outline of the brain, from the surface itself
    for (const k of ['ap', 'lat']) { const B = new Float32Array(72), v = v3(0, 0, 0), c = k === 'ap' ? [0, .2] : [.4, .2]; for (const q of SIM) { const a = q.mesh.geometry.attributes.position; for (let i = 0; i < a.count; i += 5) { v.fromBufferAttribute(a, i).applyMatrix4(q.mesh.matrixWorld); const p = PROJ[k](v), x = p[0] - c[0], y = p[1] - c[1], j = Math.floor((Math.atan2(y, x) + PI) / (2 * PI) * 72) % 72; B[j] = Math.max(B[j], Math.hypot(x, y)); } } g.hull[k] = {c, B}; }
    return GEO = g;
  }
  // when the dye reaches each vessel: along the tree from the injected artery, never past a clot
  function fillPlan(S, p) {
    const key = (S.pid || '') + '|' + JSON.stringify(p); if (fillPlan.k === key) return fillPlan.v;
    const oc = new Set(p.spasm || p.bd ? [] : S.occl || []), id = [...oc][0] || Object.keys(S.sten || {})[0] || p.aneu || (p.spasm && S.site) || '', all = p.bd || p.ven || S.kind === 'watershed';
    const inj = p.inj || (all ? 'all' : POSTRE.test(id) || /^BA|PICA/.test(id) ? 'post' : /^[LR]_/.test(id) ? id[0] : 'all');
    const post = e => POSTRE.test(e.id) || /_VA[23]$/.test(e.id), ok = e => inj === 'all' ? (p.bd || !NECK.test(e.id)) : inj === 'post' ? post(e) && !NECK.test(e.id) : !post(e) && !NECK.test(e.id) && !/PCom|TTh/.test(e.id) && (e.id === 'ACom' || e.id[0] === inj);
    const src = inj === 'post' ? ['LVA2b', 'RVA2b'] : inj === 'all' ? ['LCCA0', 'RCCA0', 'LVA2b', 'RVA2b', ...(p.bd ? [] : ['LBIF', 'RBIF'])] : [inj + 'BIF'], D = {}, tin = new Map(); src.forEach(n => { D[n] = 0; });
    const A = ART.filter(ok); for (let k = 0, ch = true; ch && k < 60; k++) { ch = false; for (const e of A) { if (oc.has(e.id)) continue; for (const [a, b] of e.und ? [[e.a, e.b], [e.b, e.a]] : [[e.a, e.b]]) if (D[a] != null && D[a] + e.len < (D[b] == null ? 1e9 : D[b]) - 1e-6) { D[b] = D[a] + e.len; ch = true; } } }
    const cut = e => p.bd && !NECK.test(e.id) && !/_ICAc$|_ICA$|_VA[23]$|_VAp$/.test(e.id);
    let mx = 1; const R = safe(() => flowCalc([...oc], p.spasm ? 1 : 0, false).R, null), rows = [];
    for (const q of geo().e) { const e = q.e; if (e.kind !== 'art' || !ok(e) || cut(e)) continue; const da = D[e.a], db = D[e.b], rev = da == null || (db != null && e.und && db < da); const s = rev ? db : da; rows.push({q, s, rev, stop: oc.has(e.id) ? (e.len > 5 ? .62 : .5) : p.bd && /_ICA$/.test(e.id) ? .3 : p.bd && /_VAp$/.test(e.id) ? .4 : 1, late: s == null, r: R ? R[e.idx] : 1}); if (s != null) mx = Math.max(mx, s + e.len); }
    const open = rows.some(r => !r.late && r.q.e.vor);
    const v = {inj, rows: rows.filter(r => !r.late || (open && r.r > .12 && !oc.has(r.q.e.id))), mx, clots: [...oc].filter(x => EI[x] && ok(EI[x])), sten: Object.keys(S.sten || {}).filter(x => EI[x] && ok(EI[x])), id, ven: []};
    // veins: the small ones on the surface first, the outlets last; a sinus with a clot, and what can only drain through it, stays empty
    const th = new Set(S.kind === 'venous' ? S.thromb || [] : []), VR = th.size ? safe(() => flowCalc([...th], 0, true).R, null) : null;
    for (const q of geo().e) { const e = q.e; if (e.kind !== 'vein') continue; const big = /SSS|STR|TORC|_TS|SIG|IJV/.test(e.id), ord = {SSS0: .25, SSS1: .35, SSS2: .45, SSS3: .55, SSS4: .65, STR: .6}[e.id] ?? (/_TS/.test(e.id) ? .8 : /SIG/.test(e.id) ? .9 : /IJV/.test(e.id) ? 1 : .05); v.ven.push({q, ord, big, no: th.has(e.id), r: VR ? VR[e.idx] : 1}); }
    v.th = th; fillPlan.k = key; return fillPlan.v = v;
  }
  function trace(c, P, a, b, X, Y) { const n = P.length - 1, i0 = Math.max(0, a * n), i1 = Math.min(n, b * n); if (i1 <= i0) return; const at = i => { const k = Math.min(n - 1, Math.floor(i)), f = i - k; return [X(P[k][0] + (P[k + 1][0] - P[k][0]) * f), Y(P[k][1] + (P[k + 1][1] - P[k][1]) * f)]; }; c.beginPath(); c.moveTo(...at(i0)); for (let i = Math.floor(i0) + 1; i < i1; i++) c.lineTo(X(P[i][0]), Y(P[i][1])); c.lineTo(...at(i1)); c.stroke(); }
  const thin = (S, p, e) => p.spasm && e.spasm ? 1 - .5 * safe(() => spW(e), .6) : 1;

  const A = {};
  A.b_dsa = (G, p) => {
    const S = SC, c = G.ctx, F = fillPlan(S, p), g = geo(), T = 9, lt = G.lt % T, artD = 3, big = G.fk > 1.2, ph = lt < 3.4 ? 'Arteries' : lt < 4.6 ? 'Capillaries' : 'Veins';
    c.fillStyle = '#0b1016'; c.fillRect(0, 0, 1000, 600);
    const wash = lt < 3.4 ? 1 : cl(1 - (lt - 3.4) / 1.5), vt = cl((lt - 4.3) / 2.6), vo = p.ven ? cl((9 - lt) / .8) : cl((8.6 - lt) / 1);
    const pan = (k, x0, lab, mark) => {
      const w = 484, h = 500, y0 = 58, cx = k === 'ap' ? 0 : 1, sc = k === 'ap' ? 25.5 : 23, X = x => x0 + w / 2 + (x - cx) * sc, Y = y => y0 + 218 - (y + .4) * sc;
      c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
      const bg = c.createRadialGradient(x0 + w / 2, y0 + h * .42, 60, x0 + w / 2, y0 + h * .42, 330); bg.addColorStop(0, '#d9dcdc'); bg.addColorStop(1, '#a9aeb0'); c.fillStyle = bg; c.fillRect(x0, y0, w, h);
      // brain outline, and the gray blush while the dye is in the capillaries
      const H = g.hull[k], path = m => { c.beginPath(); for (let i = 0; i <= 72; i++) { const a = -PI + (i + .5) / 72 * 2 * PI, r = (H.B[i % 72] + H.B[(i + 1) % 72] + H.B[(i + 71) % 72]) / 3 * m; c[i ? 'lineTo' : 'moveTo'](X(H.c[0] + Math.cos(a) * r), Y(H.c[1] + Math.sin(a) * r)); } c.closePath(); };
      path(1.07); c.strokeStyle = 'rgba(70,78,84,.28)'; c.lineWidth = 7; c.stroke();
      const bl = p.bd ? 0 : cl((lt - 2.4) / 1.2) * cl((5.6 - lt) / 1.4);
      if (bl > 0) { c.save(); path(1); c.clip(); c.fillStyle = 'rgba(60,64,68,' + (.05 * bl).toFixed(3) + ')'; for (const r of F.rows) if (r.q.e.vor || r.q.e.deco) { if (r.late) continue; const P = r.q[k], u = P[P.length - 1]; c.beginPath(); c.arc(X(u[0]), Y(u[1]), 42, 0, 7); c.fill(); c.beginPath(); c.arc(X(P[P.length >> 1][0]), Y(P[P.length >> 1][1]), 34, 0, 7); c.fill(); } c.restore(); }
      c.lineCap = 'round'; c.lineJoin = 'round';
      if (wash > 0) for (const r of F.rows) {
        const e = r.q.e, P = r.q[k], slow = p.spasm ? 1.25 : 1, t0 = r.late ? 2.1 : .15 + r.s / F.mx * (artD - .5) * slow, dt = Math.max(.08, e.len / F.mx * (artD - .5) * (r.late ? 1.6 : slow)), u = Math.min(r.stop, (lt - t0) / dt); if (u <= 0) continue;
        c.strokeStyle = r.late ? 'rgba(70,72,74,' + (.42 * wash).toFixed(3) + ')' : 'rgba(18,20,22,' + ((e.deco ? .5 : .88) * wash).toFixed(3) + ')';
        const wd = Math.max(.9, e.r * 2 * sc * .92 * thin(S, p, e)), back = r.rev || r.late;
        if (F.sten.includes(e.id) && !p.spasm) { const sv = cl(S.sten[e.id], .5, .95), n = 24; for (let i = 0; i < n * u; i++) { const m = (i + .5) / n, d = Math.exp(-Math.pow((m - .5) / .13, 2)); c.lineWidth = Math.max(1, wd * (1 - sv * d)); trace(c, P, i / n, (i + 1.15) / n, X, Y); } continue; }
        if (p.spasm && e.spasm) { const n = 14; for (let i = 0; i < n * u; i++) { const m = back ? 1 - (i + 1) / n : i / n; c.lineWidth = wd * (.72 + .5 * Math.abs(Math.sin(i * 1.3 + e.idx))); trace(c, P, m, m + 1.15 / n, X, Y); } continue; }
        c.lineWidth = wd; back ? trace(c, P, 1 - u, 1, X, Y) : trace(c, P, 0, u, X, Y);
      }
      if (p.aneu && lt > .9) { const q = PROJ[k](aneuPos(p.aneu)), r = cl((lt - .9) / .7); c.fillStyle = 'rgba(14,16,18,' + (.95 * Math.max(wash, .35 * cl((7 - lt) / 2))).toFixed(3) + ')'; c.beginPath(); c.arc(X(q[0]), Y(q[1]), 10 * r, 0, 7); c.fill(); }
      if (vt > 0 && !p.bd) for (const q of F.ven) { const e = q.q.e, P = q.q[k], u = cl((vt - q.ord * .75) / .22); if (q.no) continue; if (u <= 0) continue; const slow = q.r < .5; c.strokeStyle = 'rgba(28,30,34,' + ((slow ? .28 : .74) * vo).toFixed(3) + ')'; c.lineWidth = Math.max(1.1, e.r * 2 * sc * .85); trace(c, P, 0, u, X, Y); }
      if (p.ven && vt > .5) { c.setLineDash([7, 6]); c.strokeStyle = 'rgba(214,92,20,' + (.95 * cl((vt - .5) * 4)).toFixed(3) + ')'; c.lineWidth = 3; for (const q of F.ven) if (q.no) trace(c, q.q[k], 0, 1, X, Y); c.setLineDash([]); }
      const M = mark && mark(k); if (M && G.lab) { const x = X(M[0]), y = Y(M[1]), pu = 15 + 3 * Math.sin(G.t * 5); c.strokeStyle = '#d65c14'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, pu, 0, 7); c.stroke(); const ry = cl(y + (M[3] || 86), y0 + 60, y0 + h - 60); c.beginPath(); c.moveTo(x, y + (ry > y ? pu : -pu)); c.lineTo(x, ry - (ry > y ? 14 : -14)); c.stroke(); const fs = 16, ly = ry + (ry > y ? 2 : -2); c.font = '700 ' + fs * (G.fk || 1) + 'px system-ui,sans-serif'; const tw = c.measureText(M[2]).width / 2 + 9, lx = cl(x, x0 + tw + 4, x0 + w - tw - 4), hh = 13 * (G.fk || 1); c.fillStyle = 'rgba(236,240,240,.94)'; c.fillRect(lx - tw, ly - hh, tw * 2, hh * 2); G.text(lx, ly, M[2], {fs, w: 700, col: '#8a2f00'}); }
      c.restore(); G.text(x0 + 10, y0 + h - 16, lab, {fs: 14, al: 'left', col: '#20282e', w: 700}); if (k === 'ap' && !big) { G.text(x0 + 10, y0 + 18, 'R', {fs: 16, al: 'left', col: '#30383e', w: 700}); G.text(x0 + w - 10, y0 + 18, 'L', {fs: 16, al: 'right', col: '#30383e', w: 700}); }
    };
    const mk = k => {
      const e = id => { const P = geo().e.find(q => q.e.id === id)[k]; return P[P.length >> 1]; };
      if (p.bd) return lt > 1.6 ? [...PROJ[k](EI.L_ICA.curve.getPointAt(.3)), 'Stops at the skull base', 60] : null;
      if (p.ven) { const id = (S.thromb || [])[0]; return id && vt > .7 ? [...e(id), 'Stays empty', 70] : null; }
      if (p.aneu) return lt > 1.8 && lt < 5 ? [...PROJ[k](aneuPos(p.aneu)), 'Aneurysm', 90] : null;
      if (p.spasm) { const id = F.inj === 'post' ? 'BA_up' : (F.inj === 'R' ? 'R' : 'L') + '_M1p'; return lt > 1.8 && lt < 5 ? [...e(id), 'Thin, beaded', 90] : null; }
      if (F.clots.length) { const id = F.clots[0], q = PROJ[k](EI[id].curve.getPointAt(EI[id].len > 5 ? .62 : .5)); return lt > 1.8 && lt < 5.5 ? [...q, small(id) ? 'Blocked, but too thin to see' : 'Dye stops here', 86] : null; }
      if (F.sten.length) return lt > 1.8 && lt < 5.5 ? [...e(F.sten[0]), 'Narrow waist', 86] : null; return null;
    };
    pan('ap', 8, 'From the front', mk); pan('lat', 508, 'From the side, face to the left', mk);
    // clock of the run
    const X0 = 200, W = 600; c.fillStyle = '#26323c'; c.fillRect(X0, 580, W, 5); c.fillStyle = '#7fd6e8'; c.fillRect(X0, 580, W * lt / T, 5); G.text(X0 - 12, 583, ph, {fs: 15, al: 'right', col: '#cfe3ee', w: 700}); G.text(X0 + W + 12, 583, {all: big ? 'All arteries' : 'All arteries injected', L: 'Left carotid', R: 'Right carotid', post: 'Vertebral'}[F.inj], {fs: 14, al: 'left', col: '#9fb0c0'});
    G.title(p.bd ? 'Angiogram: no dye enters the skull' : p.ven ? 'Angiogram: watch the veins fill' : p.spasm ? 'Angiogram near day 7: thin, beaded arteries' : F.clots.length ? small(F.clots[0]) ? 'Angiogram: the large arteries are open' : 'Angiogram: the dye stops at the clot' : F.sten.length ? 'Angiogram: a waist in the artery' : p.aneu ? 'Angiogram: the sac fills with dye' : 'Angiogram: every artery is open');
  };

  // the ring of arteries at the base of the brain, seen from below, with blood moving the way it really goes in this case
  A.b_cow = (G, p) => {
    const S = SC, c = G.ctx, key = S.pid + p.id, f = A.b_cow.k === key ? A.b_cow.f : (A.b_cow.k = key, A.b_cow.f = flowCalc([], 0, false)), id = p.id, sc = 62, X = x => 500 + x * sc, Y = y => 330 - (y - .6) * sc; G.bg('#0b1016', '#07090c');
    c.save(); c.beginPath(); c.rect(0, 50, 1000, 550); c.clip(); c.lineCap = 'round';
    const L = geo().e.filter(q => q.e.kind === 'art' && !q.e.vor && !q.e.deco && !NECK.test(q.e.id) && !/_ICAc|_VA[23]|LABY|ASA|PSA|PCh|AICA|PICA|SHA|medl/.test(q.e.id));
    for (const pass of [0, 1]) for (const q of L) { const e = q.e, w = Math.max(1.6, e.r * 2 * sc * 1.05), r = cl(f.R[e.idx]); c.strokeStyle = pass ? r > .8 ? '#c8323e' : r > .4 ? '#b8604a' : '#7d6a70' : '#3a0f16'; const P = q.base;
      if (e.id === id) { const n = 24, sv = cl(S.sten[id], .5, .95); c.strokeStyle = pass ? '#c8323e' : '#d9c79a'; for (let i = 0; i < n; i++) { const d = Math.exp(-Math.pow(((i + .5) / n - .5) / .16, 2)); c.lineWidth = pass ? Math.max(2, w * (1 - sv * d)) : w + 5; trace(c, P, i / n, (i + 1.1) / n, X, Y); } } else { c.lineWidth = pass ? w : w + 4; trace(c, P, 0, 1, X, Y); } }
    // blood
    for (const q of L) { const e = q.e, r = cl(f.R[e.idx], 0, 1.2); if (e.r < .06 || r < .08) continue; const n = Math.max(1, Math.round(e.len * 1.6)), dir = f.D[e.idx] || (e.und ? 0 : 1), P = q.base, m = P.length - 1; if (!dir) continue;
      for (let i = 0; i < n; i++) { let u = (i / n + G.t * (.25 + .5 * r) / Math.max(1, e.len)) % 1; if (dir < 0) u = 1 - u; const k = Math.min(m - 1, Math.floor(u * m)), v = u * m - k, x = X(P[k][0] + (P[k + 1][0] - P[k][0]) * v), y = Y(P[k][1] + (P[k + 1][1] - P[k][1]) * v); c.fillStyle = e.und && /Com/.test(e.id) ? '#ffe39a' : '#ffd0cc'; c.beginPath(); c.arc(x, y, Math.max(2.4, e.r * sc * .42), 0, 7); c.fill(); } }
    c.restore();
    const m = i => { const P = geo().e.find(q => q.e.id === i).base; return [X(P[P.length >> 1][0]), Y(P[P.length >> 1][1])]; }, sd = id[0] === 'R' ? -1 : 1, ica = /ICA/.test(id), ba = /BA/.test(id);
    if (G.lab) { const lb = (i, t, x, y, k) => { const q = m(i); G.label(q[0], q[1], t, x, y, k ? {col: '#ffb040'} : {}); };
      lb(id, 'Narrowed', 500 + sd * 330, ba ? 520 : 300, 1); if (ica) { lb('ACom', 'Blood crosses here', 500 - sd * 250, 110); lb(id[0] + '_PCom', 'And comes forward here', 500 + sd * 310, 420); } else if (ba) { lb('L_PCom', 'Detour from the carotid', 800, 400); } else lb(id[0] + '_A2', 'Neighbor: feeds the edge over the surface', 500 - sd * 240, 110); }
    G.text(20, 575, 'Seen from below, front at the top', {fs: 14, al: 'left', col: '#9fb0c0'}); G.text(980, 575, "Patient's left is on your right", {fs: 14, al: 'right', col: '#9fb0c0'});
    G.title(ica ? 'The circle of Willis: a ring with detours' : ba ? 'Only the top of the basilar has a detour' : 'Beyond the circle: no detour at the base');
  };

  // one kind of herniation on the section that shows it best, with the pupils and the signs beside it
  let hv = null;
  A.b_hern = (G, p) => {
    const S = SC, c = G.ctx, k = p.k, I = window.STAGE3D && safe(() => window.STAGE3D.info(S), null), H = window.HERN2D; G.bg('#0b1016', '#07090c'); if (!I || !H) return;
    const m = I.m, side = I.side || 1, plane = k === 'unc' ? 'cor' : k === 'cen' ? 'cor' : 'sag', g = ez((G.lt - .8) / 3.6), P0 = Object.assign({}, H.from(m, I.g, m), {sub: 0, unc: 0, cen: 0, upw: 0, ton: 0, ext: 0, ede: 0, hyd: 0, duret: 0, mass: null}), Q = H.from(m, I.g, m);
    const w8 = {unc: {unc: .95, sub: 1, cen: .12, ton: 0, upw: 0}, cen: {cen: .95, sub: 1, unc: .5, ton: .15, upw: 0}, ton: {ton: .95, cen: I.infra ? 0 : .8, upw: I.infra ? .4 : 0}, upw: {upw: .9, ton: .8, cen: 0}}[k];
    for (const q of ['sub', 'unc', 'cen', 'ton', 'upw']) Q[q] = (q === 'sub' ? Q.sub * (w8.sub ?? 1) : w8[q] == null ? 0 : w8[q]) * g; if (I.S.type === 'diffuse') Q.unc = 0; Q.ede *= g; Q.hyd *= g; Q.duret = k === 'cen' ? .5 * cl((G.lt - 5) / 2) : 0; Q.side = side; if (Q.mass) for (const q of ['T', 'r']) if (Q.mass[q] != null) Q.mass = Object.assign({}, Q.mass, {[q]: Q.mass[q] * (.35 + .65 * g)});
    const tr = c.getTransform(), z = Math.max(1, Math.min(2.4, tr.a || 1)), d = window.devicePixelRatio || 1, w = 660, h = 540, cv = hv || (hv = document.createElement('canvas')), fake = {getContext: () => cv.getContext('2d'), clientWidth: Math.round(w * z / d), clientHeight: Math.round(h * z / d), get width() { return cv.width; }, set width(v) { cv.width = v; }, get height() { return cv.height; }, set height(v) { cv.height = v; }};
    safe(() => { cv.width = 1; H.scene(fake, Q, {plane, look: 'anat', lab: G.lab && G.fk < 1.3, type: k, key: new Set(['ar_' + k, ...(k === 'upw' ? ['ar_ton'] : [])]), arrows: G.lt > 1.5, out: {}, title: '', ghost: P0}); c.drawImage(cv, 4, 54, w, h); });
    // pupils: the eyes as you face the patient, so the patient's left eye is on your right
    const wide = k === 'unc' ? 1 : 0, sz = {unc: [3.5, 3.5 + 4 * g], cen: g < .55 ? [2, 2] : [5, 5], ton: I.infra ? [2.5, 2.5] : [6, 6], upw: [2.5, 2.5]}[k], x0 = 738, x1 = 900, ey = 150;
    [[x0, side < 0 ? sz[wide] : sz[0]], [x1, side > 0 ? sz[wide] : sz[0]]].forEach(([x, s]) => { c.fillStyle = '#e9e4dc'; c.beginPath(); c.ellipse(x, ey, 56, 30, 0, 0, 7); c.fill(); c.fillStyle = '#6d8a72'; c.beginPath(); c.arc(x, ey, 26, 0, 7); c.fill(); c.fillStyle = '#07080a'; c.beginPath(); c.arc(x, ey, s * 3.1, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(x - 8, ey - 9, 4, 0, 7); c.fill(); c.strokeStyle = '#8f6a5c'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, ey, 58, 32, 0, PI, 2 * PI); c.stroke(); });
    G.text(x0, 200, 'Right eye', {fs: 14, col: '#9fb0c0'}); G.text(x1, 200, 'Left eye', {fs: 14, col: '#9fb0c0'});
    const say = {unc: ['Pupil on the side', 'of the mass is wide'], cen: g < .55 ? ['Small pupils', 'that still react'] : ['Mid-size pupils,', 'fixed'], ton: I.infra ? ['Small pupils,', 'breathing irregular'] : ['Wide pupils,', 'fixed'], upw: ['Small pupils,', 'cannot look up']}[k];
    say.forEach((t, i) => G.text(819, 240 + i * 26, t, {fs: 18, w: 700, col: '#ffd08a'}));
    const li = {unc: ['Weak on the', 'opposite side', 'Falling alertness'], cen: ['Arms bend, then', 'straighten, to pain', 'Coma'], ton: ['BP up, pulse down', 'Breathing irregular,', 'then stops'], upw: ['Falling alertness', 'Slow pulse,', 'irregular breathing']}[k];
    li.forEach((t, i) => G.text(819, 330 + i * 28, t, {fs: 16, col: '#dfe8ee'})); if (G.fk <= 1.2) G.text(819, 560, 'Dashed: normal position', {fs: 13, col: '#9fb0c0'});
    G.title(k === 'unc' ? 'Front view: the uncus slips over the edge' : k === 'cen' ? 'Front view: pushed straight down' : k === 'ton' ? 'Side view: the tonsils wedge in the opening' : 'Side view: up and down out of a tight space');
  };

  window.WALKVIEWS = {anims: A, add, act};
})();
