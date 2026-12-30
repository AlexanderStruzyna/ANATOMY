// The devices on the whole 3D body, live in the simulators and not as pictures. A skill lesson names one as "x:dev/foley" (skills/README.md). A guided
// lesson shows it by itself: before a device goes in (LIVE_CUT, by its insertion cutaway) and with a treatment that is a device (LIVE_TX).
(() => {
  // Views a simulator can show outside its cases: name on the button, how many there are (or their ids in each simulator), go(w, which, d), shut(w, d)
  const press = (d, sel) => d.querySelector(sel)?.click(), LUNG = { ett: ['ett', 'trach'], deep: ['ett', 'R'], high: ['ett', 'high'], eso: ['ett', 'eso'], trach: ['trach', 1], drainR: ['ctube', 0], drainL: ['ctube', 1], needleR: ['needle', 0], needleL: ['needle', 1], cvc: ['cvc', 'RIJ'], ngt: ['ngt', 1], bronch: ['bronch', 1] };
  // the rhythms of the EKG section (heart/ekgrhythms.js)
  const RHY = 'nsr sbrady stach sarr spause saexit sss pac pacnc wap mat af afrvr flutter flut4 flutv svt avrt atach svtab wpw preaf pjc junc ajr jtach avb1 mob1 mob2 avb21 hgavb chb chbn afchb rbbb lbbb pvc bigem trigem multipvc nsvt ivr aivr vt vtcap bidir tdp pmvt vf vffine asys pstand agonal pea apace vpace ddd biv vpacefail undersense oversense tcp hyperk sine artifact'.split(' ');
  // the screen of the ventilator beside the breathing lungs, on the man after bowel surgery (lungs:normal-vent) in one given state: [what is different in his lungs, what is set, how the model is shown, hold]
  // A fifth entry is another patient: the man with ARDS (his chest is cut across, the baby lung in front), the woman with asthma, and the man with emphysema after his intubation.
  const still = { paralysed: true, VCO2: 190 }, tube = 'airway', stiffMan = { paralysed: true, alveolarDead: 0.35, MAP0: 80, HR0: 104 }, man = (set, hold, pat, look, act) => [{ ...stiffMan, ...pat }, { VT: 420, RR: 28, PEEP: 5, FiO2: 80, Pause: 0, ...set }, look || 'ax', hold, 'ards', act];
  const slowly = { VT: 400, RR: 12, Flow: 90 }, her = (set, hold, look, pat, act) => [{ ...pat }, { VT: 500, RR: 22, PEEP: 5, FiO2: 60, Flow: 50, Pause: 0, Plim: 80, ...set }, look || 'front', hold, 'asthma-vent', act];
  const smoker = { R: 16, Rexp: 34, fall: 9, C: 0.085, VCO2: 230, alveolarDead: 0.22, MAP0: 92, HR0: 92, shunt: 0.18, secretions: 0.2 }, him = (set, hold, look, pat) => [{ ...smoker, paralysed: true, sedation: 0.85, ...pat }, { VT: 500, RR: 12, PEEP: 5, FiO2: 30, Flow: 80, Pause: 0, Plim: 60, ...set }, look || 'front', hold, 'copd', 'tube'];
  // the patients of the lesson on alarms: as they were brought in (their own case and settings), or after a treatment from lungs/tx.js. The last entry: seconds that have passed
  const bed = (cs, hold, act, look, set, pat, secs) => [{ paralysed: true, ...(cs === 'dope-ptx' ? 0 : { MAP0: 101 }), ...pat }, { Pause: 0, ...set }, look || 'front', hold, cs, act, secs];
  // the patients of the lesson on coming off the ventilator, who breathe by themselves: the tax adviser (wean), the carpenter (wean-fail), the bus mechanic (phrenic), the teacher (postext-stridor) and the bricklayer (self-extub)
  const free = (cs, set, pat, act, secs, look, hold) => [{ ...pat }, { Pause: 0, ...set }, look || 'front', hold, cs, act, secs], sup = (PS, PEEP) => ({ mode: 'PS', PS, PEEP }), awake = { sedation: 0.1, HR0: 96, MAP0: 95, shunt: 0.17, RR0: 20.5, drive: 1 };
  const pulls = { paralysed: false, sedation: 0.2, drive: 1.2 }, VENT = {
    tax: free('wean'), taxps: free('wean', sup(5, 5), awake, 0, 50), taxtee: free('wean', sup(0, 0), { ...awake, RR0: 19.5, A0: 11, HR0: 100, MAP0: 98, shunt: 0.18 }, 0, 50), taxmuch: free('wean', sup(13, 5), awake, 0, 50), leaktest: free('wean', 0, 0, 'nocuff', 30, tube), leakno: free('wean', 0, { upper: 0.65 }, 'nocuff', 30, tube),
    car: free('wean-fail', { mode: 'VC', VT: 480, RR: 14, PEEP: 5 }, { RR0: 14, HR0: 93, MAP0: 101, anxiety: 0.1, A0: 7, VCO2: 290, shunt: 0.24, fatigue: 0, now: null }, 0, 50), carfail: free('wean-fail', sup(5, 5)), carlater: free('wean-fail', sup(5, 5), { RR0: 20, HR0: 93, MAP0: 96, anxiety: 0.1, A0: 11, weak: 0.15, fatigue: 0.1, R: 9, Rexp: 13, VCO2: 335, shunt: 0.24, now: null }, 0, 50),
    bus: free('phrenic', sup(5, 5)), bushelp: free('phrenic', sup(10, 6), { RR0: 20, A0: 6, HR0: 96, MAP0: 100, VCO2: 330, now: null }), bussit: free('phrenic', sup(5, 5), 0, 'situp', 55), throat: free('self-extub'), swell: free('postext-stridor'), mist: free('postext-stridor', 0, 0, 'nebepi', 50), wet: free('cardiogenic'),
    vc: [still], big: [still, { VT: 900 }], small: [still, { VT: 300 }], slow: [still, { RR: 8 }], fast: [still, { RR: 24 }], hold: [still, 0, 'front', 'insp'], exphold: [still, 0, 'front', 'exp'],
    pc: [still, { mode: 'PC', Pinsp: 9, Ti: 1 }], prvc: [still, { mode: 'PRVC', Ti: 1 }], assist: [{ sedation: 0.3 }], ps: [{ sedation: 0.3 }, { mode: 'PS', PS: 8 }], cpap: [{ sedation: 0.15 }, { mode: 'CPAP' }], simv: [{ sedation: 0.3 }, { mode: 'SIMV', RR: 6, PS: 6 }], aprv: [{ sedation: 0.3, C: 0.03 }, { mode: 'APRV', Phigh: 25, Plow: 0, Thigh: 4, Tlow: 0.5 }],
    stiff: [{ ...still, C: 0.022, shunt: 0.3 }, 0, 'cor'], stiffhold: [{ ...still, C: 0.022, shunt: 0.3 }, { Pause: 0 }, 'cor', 'insp'], tight: [{ ...still, R: 22, Rexp: 18 }, 0, tube], tighthold: [{ ...still, R: 22, Rexp: 18 }, { Pause: 0 }, tube, 'insp'],
    trap: [{ ...still, R: 14, Rexp: 26, flowLim: 0.5 }, { RR: 24, Pause: 0 }, 'back'], trapfix: [{ ...still, R: 14, Rexp: 26, flowLim: 0.5 }, { RR: 10, Pause: 0 }, 'back'],
    ards: man({ VT: 600, RR: 18 }), ardsin: man({ VT: 600, RR: 18 }, 'insp'), ardssmall: man({ RR: 18 }), ardsrate: man(), ardsratein: man(0, 'insp'), ardspeep: man({ PEEP: 10 }), ardspeepin: man({ PEEP: 12 }, 'insp'), ardspeep12: man({ PEEP: 12 }), ardsover: man({ VT: 350, RR: 30, PEEP: 20 }, 'insp'), ardssafe: man({ VT: 350, RR: 30, PEEP: 12, FiO2: 60 }), ardssafein: man({ VT: 350, RR: 30, PEEP: 12, FiO2: 60 }, 'insp'), ardsprone: man({ VT: 350, RR: 30, PEEP: 12, FiO2: 60 }, 0, 0, 0, 'prone'),
    asth: her(), asthin: her(0, 'insp', tube), asthex: her(0, 'exp'), asthlim: her({ Plim: 40 }), asthfast: her({ RR: 24 }), asthoff: her(0, 0, 0, 0, 'off'), asthrate: her({ RR: 12 }), asthvt: her({ VT: 400, RR: 12 }), asthflow: her({ RR: 12, Flow: 90 }, 0, tube), asthpeep: her({ PEEP: 10 }),
    asthsafe: her(slowly), asthsafein: her(slowly, 'insp', tube), asthsafeex: her(slowly, 'exp'), asthslow: her({ ...slowly, RR: 6 }), asthair: her({ ...slowly, FiO2: 25 }), asthopen: her(slowly, 'exp', 0, { R: 10, Rexp: 18, HR0: 100 }),
    copdfast: him({ RR: 20, FiO2: 60 }), copdex: him({ RR: 20, FiO2: 60 }, 'exp'), copdok: him(), copdokex: him(0, 'exp'), copdmiss: him(0, 0, 0, pulls), copdpeep: him({ PEEP: 8 }, 0, 0, pulls), copdpeepex: him({ PEEP: 8 }, 'exp'), copdhigh: him({ PEEP: 12 }, 'exp'),
    plug: bed('dope-obst', 0, 0, tube), plugin: bed('dope-obst', 'insp', 0, tube), plugok: bed('dope-obst', 0, 'suction', tube), plugpc: bed('dope-obst', 0, 0, tube, { mode: 'PC', Pinsp: 13, Ti: 1 }), air: bed('dope-ptx', 0, 0, 0, { Plim: 60 }), airin: bed('dope-ptx', 'insp', 0, 0, { Plim: 60 }), airneedle: bed('dope-ptx', 0, 'needleR', 0, { Plim: 60 }), airdrain: bed('dope-ptx', 0, 'needleR ctubeR', 0, { Plim: 60 }), airdrainin: bed('dope-ptx', 'insp', 'needleR ctubeR', 0, { Plim: 60 }),
    leak: bed('cuffleak', 0, 0, tube), leakok: bed('cuffleak', 0, 'advance', tube), empty: bed('dope-equip', 0, 0, 0, 0, 0, 45), deep: bed('mainstem'), deepok: bed('mainstem', 0, 'ettback'), out: bed('dope-disp', 0, 0, tube, 0, { paralysed: false }, 2), hose: bed('normal-vent', 0, 'hose', 0, { VT: 450, RR: 14, PEEP: 5, FiO2: 40 }, 0, 5),
    calm: bed('normal-vent', 0, 0, 0, { VT: 450, RR: 14, PEEP: 5, FiO2: 40 }), eso: bed('normal-vent', 0, 'eso', 0, { VT: 450, RR: 14, PEEP: 5, FiO2: 40 }, 0, 8), apnea: bed('normal-vent', 0, 0, 0, { mode: 'PS', PS: 8, VT: 450, RR: 14, PEEP: 5, FiO2: 40 }, { paralysed: false, sedation: 1, drive: 0 }, 4), afraid: bed('normal-vent', 0, 0, 0, { mode: 'PS', PS: 6, VT: 450, RR: 14, PEEP: 5, FiO2: 40 }, { paralysed: false, sedation: 0.05, pain: 1, anxiety: 1, RR0: 68, VCO2: 300, C: 0.03, HR0: 108, MAP0: 108 }),
    nopeep: [{ ...still, shunt: 0.36, recruit: 0.8, preload: 1.6 }, { PEEP: 0 }, 'back'], peep: [{ ...still, shunt: 0.36, recruit: 0.8, preload: 1.6 }, { PEEP: 10 }, 'back'],
  };
  // the slice alone, as large as the place allows, with names on it: [name, across (his left is +), from his back (-) to his front (+)]
  // cor: cut from side to side and seen from the front, so that the heart and the domes of the diaphragm show: [name, across (the patient's left is +), height]
  const cor = (...a) => Object.assign(a, { cor: 1 }), HEART = ['Heart', 2.4, 3.4], SPINE = ['Spine', 0, -6.3], SCAN = {
    chest: cor('vc', ['Lung', -7.6, 3], ['Lung', 8.6, 3], ['Heart', 3, -1.4], ['Diaphragm: a high dome', -6.6, -6.4]), chestfull: cor('asth', ['Overfull lung', -7.6, 3], ['Overfull lung', 9.2, 3], ['Narrow heart', 2.8, -2.4], ['Diaphragm: pressed flat', -6.6, -9.9]), chestok: cor('asthsafe', ['Lung', -7.6, 3], ['Lung', 8.6, 3], ['Heart: room to fill', 3.2, -1.8], ['Diaphragm: a dome again', -6.6, -7.6]), chestcopd: cor('copdok', ['Holes: the walls are gone', -6.4, 8.6], ['Fine sponge, still healthy', 7.6, -5.4], ['Heart', 2.8, -1.8], ['Diaphragm: low and flat', -6.6, -9.4]),
    chestwet: Object.assign(cor('wet', ['Wet lung', -7.6, 2], ['Wet lung', 8.8, 2], ['Left heart: falls behind', 3.4, -1.6], ['Water around the lung', -9, -6.6]), { cor: 'Dark red: lung with water in it. It is heavy, and less air gets in.' }),
    healthy: ['vc', ['Open lung', -8.4, -0.5], ['Open lung', 8.4, -2.6], HEART, SPINE], ards: ['ards', ['Open lung', -6, 4.4], ['Closed lung', -8, -3.6], ['Closed lung', 8.4, -4.2], HEART, SPINE], ards12: ['ardspeep12', ['Open lung', -8, 2.6], ['Still closed', -8, -4.6], ['Still closed', 8.4, -4.8], HEART, SPINE],
    supine: ['ardssafe', ['Open lung', -8, 2.6], ['Still closed', -8, -4.6], ['Still closed', 8.4, -4.8], HEART, SPINE], prone: ['ardsprone', ['Open lung', -8.2, -2.6], ['Open lung', 9.4, -2.6], ['Closed lung', -5.2, 5.6], HEART, SPINE] };
  // a patient of the ventilator lessons in one state, some time after the settings were made
  const begin = (w, [pat, set, , , cs, act, secs]) => { const S = w.__sim; S.APP.loadCase(cs || 'normal-vent'); if (act === 'tube') { Object.assign(S.Sx, { intubated: true, dev: 'vent', ett: { pos: 'trach', depth: 23, cuff: 1, size: 7.5, obst: 0, kink: 0 } }); S.VS.dev.ett = 'trach'; S.VS.posture = 'semi'; S.VS.acc = S.VS.abd = 0; } if (act === 'nocuff') S.Sx.ett.cuff = 0; Object.assign(S.Sx.pat, pat); Object.assign(S.Sx.vent, cs ? { mode: 'VC' } : { mode: 'VC', VT: 450, RR: 14, PEEP: 5, FiO2: 40, Flow: 60, Pause: 0.3 }, set || {}); Object.assign(S.VSCR, { plain: true, only: [], frozen: false, loops: false, vit: !!cs, gas: cs === 'dope-equip' }); if (act === 'eso') { S.Sx.ett.pos = S.VS.dev.ett = 'eso'; } if (act && !/^(tube|off|hose|eso|nocuff)$/.test(act)) act.split(' ').forEach(k => S.APP.act(k)); S.run(secs || (cs === 'asthma-vent' || cs === 'copd' ? 240 : act ? 60 : 30)); if (act === 'hose') S.Sx.disconnected = true; return S; };
  // what is front and back on the slice through the chest, and the names on it
  const caption = (w, d, on, prone, names, front) => { d.querySelectorAll('.vcap,.vnm').forEach(e => e.remove()); clearInterval(w.__nameT); const at = on && d.querySelector('[data-gs]'); if (!at) return; const line = (c, h) => { const e = d.createElement('div'); e.className = c; e.innerHTML = h; at.append(e); return e; };
    if (front) line('vcap b', `<i>Cut from side to side and seen from the front. ${front === 1 ? 'The pink sponge is lung with air.' : front}</i>`); else line('vcap t', prone ? 'His back, now on top' : 'Front of his chest'); if (!front) line('vcap b', `${prone ? 'Front of his chest: he lies on it' : 'His back: he lies on it'}<i>Black: open lung with air. Gray: lung without air.</i>`);
    const C = w.__sim.C, V = (x, y, z) => C.get().camera.position.clone().set(x, y, z), l = (names || []).map(([t, x, z]) => [line('vnm', t), x, z]); let was = 0;
    const put = () => { const a = at.clientWidth / at.clientHeight; if (a && Math.abs(a - was) > 0.02) { was = a; if (front) C.flyTo(V(0, -2.2, 0), V(0, 0, 1), Math.max(35, 31 / a) / 0.808, true); else C.flyTo(V(0, 0, 0), V(0, -1, prone ? -0.001 : 0.001), Math.max(31, (names ? 36 : 31) / a) / 0.808, true); }   // the whole slice, whatever the shape of the place
      for (const [e, x, z] of l) { const p = C.project(front ? V(x, z, 0) : V(x, -1, z)); e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; } }; put(); w.__nameT = setInterval(put, 400); };
  // the scenes of mol3d.js, the same in these simulators, and how many steps each has
  const RE = {}, NOTGIVEN = /^(stop(?! and reverse| anticoagulation \/ reverse)|hold|avoid|pause|check(?! and replace)|review|look for|restrict|taper|wean|limit|minimi[sz]e|no)\b/i;
  const MOLSIM = 'heart lungs brain-sim renal blood nervous-system vascular digestive endocrine musculoskeletal reproductive'.split(' '), MOL = Object.fromEntries('kinesin5 nak7 actomyosin5 atpsyn4 clot5 gpcr5 sglt2:8 nkcc8 ncc8 enac8 aqp2:8 v2r7 b1ar6 cav7 nav15:7 b2ar6 mor6 gabaa7 nmda7 nachr7 ache5 hgb5 fxa5 thrombin5 ace5 at1r6 hmgcr5 hkatp7 glp1r6 insr6 otr6 er4 cox2:5 p2y12:6 myosin4 pde5:5 m3r6 cftr7 at3:4 gp2b3a4 vkor4 d2r6 sert7 ht3:7 h2r6 renin5 mr4 ca2:5 gr4 dpp4:5 pparg4 glut4:7 pr4 ar4 arom4 fpps5 xo5 vdr4 kpc5 pbp2a5 na5 katp7 ttr4 tr4 h1r4 cyslt1:4 a2d4 dhfr5 txa4 nep5 tubulin4 cn4 cyp3a4:5 ap9'.split(' ').map(x => { const i = x.indexOf(':'); return i > 0 ? [x.slice(0, i), +x.slice(i + 1)] : [x.slice(0, -1), +x.slice(-1)]; }));
  // the breathing muscles (lungs/pumpview.js): each picture with the patient and the setting that it belongs to
  const PUMP = { rest: 'tax', work: 'taxps', free: 'throat', help: 'taxmuch', swing: 'taxps', tired: 'carfail', flat: 'carfail', seesaw: 'carfail', nerve: 'bus', nervehelp: 'bushelp', nervesit: 'bussit' };
  window.LIVE = {
    pump: { name: 'Breathing muscles, 3D', ids: { lungs: Object.keys(PUMP) }, go(w, ref) { if (w.__pumpWas === ref && w.__pump.on()) return; w.__pumpWas = ref; const S = begin(w, VENT[PUMP[ref]]); S.APP.view('front'); w.__pump.show(ref); },
      on: d => !!d.querySelector('#pumpline.on'), shut(w) { w.__pumpWas = null; w.__pump.close(); Object.assign(w.__sim.VSCR, { plain: false, only: null, vit: false, gas: false }); } },
    // the airways alone, as glass, with the tube in them and the moving air (lungs/airview.js), on a patient in one of the states above
    air: { name: 'Where the air goes, 3D', ids: { lungs: Object.keys(VENT) },
      go(w, ref) { if (w.__air === ref && w.__airview.on()) return; w.__air = ref; const S = begin(w, VENT[ref]), hold = VENT[ref][3]; S.APP.view('front'); S.APP.setFlow('air', true).then(() => w.__air === ref && w.__airview.show()); clearInterval(w.__ventT); if (hold) { S.Ph.hold(hold); w.__ventT = setInterval(() => S.Ph.hold(hold), 9000); } },
      on: d => !!d.querySelector('#airline.on'), shut(w) { clearInterval(w.__ventT); w.__air = null; w.__airview.close(); Object.assign(w.__sim.VSCR, { plain: false, only: null, vit: false, gas: false }); w.__sim.APP.setFlow('air', false); } },
    scan: { name: 'Slice through the chest', ids: { lungs: Object.keys(SCAN) }, called: ref => /^(healthy|chest)$/.test(ref) ? 'Healthy lungs' : ref === 'chestcopd' ? 'His chest' : /^chest/.test(ref) ? 'Her chest' : 'His lungs',
      go(w, ref, d) { const S = begin(w, VENT[SCAN[ref][0]]); d.documentElement.classList.add('g-scan'); const { cor } = SCAN[ref]; S.APP.focus({ cbfocus: cor ? { cut: 'cor', d: 0 } : { cut: 'ax', d: -1, far: 0.6 } }); caption(w, d, true, ref === 'prone', SCAN[ref].slice(1), cor); },
      on: d => !!d.querySelector('.vnm'), shut(w, d) { caption(w, d); d.documentElement.classList.remove('g-scan'); Object.assign(w.__sim.VSCR, { plain: false, only: null, vit: false, gas: false }); } },
    vent: { name: 'Lungs and screen', panel: '#popV', cls: 'g-vent', ids: { lungs: Object.keys(VENT) },
      go(w, ref, d) {
        const [, , look, hold, , act] = VENT[ref]; if (w.__vent === ref && this.on(d)) return; w.__vent = ref; clearInterval(w.__ventT); const S = begin(w, VENT[ref]);
        const cut = look === 'cor' || look === 'ax'; if (cut) S.APP.focus({ cbfocus: look === 'ax' ? { cut: 'ax', d: -1, far: 0.98 } : { cut: 'cor' } }); else { S.APP.view(look || 'front'); S.APP.setFlow('air', true); } S.openVent(); this.cap(w, d, look === 'ax', act === 'prone'); if (hold) { S.Ph.hold(hold); w.__ventT = setInterval(() => S.Ph.hold(hold), 9000); }
        if (act === 'off') w.__ventT = setTimeout(() => { S.Sx.disconnected = true; w.__ventT = setTimeout(() => { S.Sx.disconnected = false; Object.assign(S.Sx.vent, slowly); }, 45000); }, 3000);   // taken off the ventilator, and after 45 seconds put back on with slow, small breaths
      },
      cap: caption,
      on: d => !!d.querySelector('#popV.on .vc-scr.big'),
      shut(w, d) { clearInterval(w.__ventT); w.__vent = null; caption(w, d); Object.assign(w.__sim.VSCR, { plain: false, only: null, vit: false, gas: false }); w.__sim.APP.setFlow('air', false); d.querySelector('#popV')?.classList.remove('on'); } },
    evdin: { name: 'Going in, 3D', sims: ['brain-sim'], n: 9, go: (w, n) => w.EVDREAL.insGo(+n), shut: w => { w.eval('SC&&(SC.dev={})'); } },
    evdtip: { name: 'Tip in 3D', sims: ['brain-sim'], n: 8, go: (w, n) => w.EVDREAL.placeSet(['ok', 'third', 'contra', 'short', 'lat', 'deep', 'left', 'both'][+n]) },
    // the device on the body, with the simulator's own best view and labels
    dev: { name: 'In the body, 3D', ids: { heart: 'cvc pacer ppm icd iabp impella ecmo pleural chest pdrain epi lvad tavr cabg swires pads cpb'.split(' '), lungs: Object.keys(LUNG), renal: 'foley coude cbi spc nephR stentR hd fem avf pd'.split(' '),
      vascular: 'ij_cvc sc_cvc fem_cvc picc dial swan art_rad art_fem sheath io iabp ecmo_va ecmo_vv ivc_filter evar tevar reboa stent_sfa stent_ica avf tourniquet binder'.split(' '), digestive: 'ngt ngtlung mtube tips ercpstent chcy para rtube pdrain ldrain scope'.split(' '), 'brain-sim': 'evd icp vps omm sdd pbto2'.split(' ') },
      go(w, id, d) {   // one device at a time: the ones before it are taken away first
        if (w.__heartBest) { d.querySelectorAll('#p-dev [data-dev][aria-pressed=true]').forEach(b => b.dataset.dev !== id && b.click()); w.__heartBest(id); }
        else if (w.__devBest) { w.__sim.C.setDevices([id]); w.__devBest(id); }
        else if (w.__vasBest) { w.__sim.C.clearDevices(); w.__vasBest(id); }
        else if (w.DEVINFO) w.DEVINFO.show(id);
        else if (w.__digBest) { const { C, UI } = w.__sim; C.clearDevices(); C.addDevice(id, UI.DEV[id]); w.__digBest.show(id); }
        else if (w.__lungBest) { const [k, v] = LUNG[id], D = w.__sim.VS.dev, two = k === 'ctube' || k === 'needle'; Object.assign(D, { ett: null, trach: false, cvc: null, ngt: false, bronch: false, ctube: [0, 0], needle: [0, 0] }); if (two) D[k][v] = 1; else D[k] = v; w.__lungBest.show(two || k === 'ett' ? `${k}:${v}` : k); }
      }, on: d => !!d.querySelector('.dvCap.on,#dbCap.on') || !!d.defaultView.DEVINFO,
      shut(w, d) { press(d, '.dvCap.on [data-dv=x]'); press(d, '#dbCap.on [data-db=x]'); w.DEVINFO?.hide(); } },
    // a rhythm on the strip and on the beating heart, in one given state: "mob1-odd-lad" (the words: heart/ekg.js, view)
    ekg: { name: 'Heart and strip', ok: (sim, ref) => { const [id, ...w] = ref.split('-'); if (/^step\d+$/.test(w[0])) return sim === 'heart' && RHY.includes(id) && w.length === 1 && (!this.steps || +w[0].slice(4) <= this.steps[id]); return sim === 'heart' && RHY.includes(id) && w.every(x => /^(hide|bare|near|heart|ask|lad|meas|pulse|v1|half|slow|sa|p|pr|q|t|beat|odd|still|cal|even|march|crr|cpp|cpr|cqrs|cqt)$/.test(x)); }, ids: RHY,
      called: ref => /-(heart|step\d+)\b/.test(ref) ? 'Heart, large' : /-(near|cpr|cqrs|cqt)\b/.test(ref) ? 'Strip, large' : 'Heart and strip',
      go: (w, ref) => w.__ekg.view(ref), on: d => !!d.defaultView.__ekg?.at, shut: w => w.__ekg.leave() },
    // all 12 leads on paper: a case of the heart ("antstemi-ant-st") or a rhythm ("r_vt"), with leads lit (the words: heart/ekg12.js)
    leads: { name: '12 leads', ok: (sim, ref) => { const [id, ...w] = ref.split('-'); return sim === 'heart' && (id.startsWith('r_') ? RHY.includes(id.slice(2)) : (window.CASEINDEX?.heart || [[id]]).some(c => c[0] === id)) && w.every(x => /^(inf|sep|ant|lat|avr|rv|back|st|I|II|III|aVR|aVL|aVF|V[1-9]|V4R)$/.test(x)); },
      go: (w, ref) => w.__ekg.twelve(ref), on: d => !!d.defaultView.__ekg?.twelveAt, shut: w => w.__ekg.twelve(null) },
    // a medicine at work on its real protein, from the molecule window of the simulator: "b2ar-3" is step 3 of the scene of that receptor
    mol: { name: 'The medicine at work, 3D', panel: '#m3pan', cls: 'g-mol', ok: (sim, ref) => { const [id, n] = ref.split('~')[0].split('-'); return MOLSIM.includes(sim) && +n < MOL[id]; }, called: ref => window.GUIDE_KNOW?.mol?.[ref]?.n,
      // the medicines that the title of a treatment page names, in their order (tools/institution/molecules.txt). What comes after "stop", "hold", "avoid" ... is not given, so it gets no picture.
      find(title, about = '') {
        const M = window.GUIDE_KNOW?.mol || {}, all = `${title} ${about}`, is = (p, t) => !!p && (RE[p] ||= new RegExp(p, 'i')).test(t); let t = String(title).replace(/^inside [^:]+: /i, '');
        if (NOTGIVEN.test(t)) t = /[;:]/.test(t) ? t.replace(/^[^;:]*[;:]/, '') : (/(?:,|;| and| then| \/) (?:start|give|add|then|consider|IV|dantrolene|epinephrine) .*/i.exec(t)?.[0] || '');
        return !t ? [] : Object.entries(M).filter(([, m]) => is(m.on, t) && !is(m.not, title) && (!m.for || is(m.for, all)) && !is(m.but, about)).map(([ref, m]) => ({ ref, name: m.n, at: RE[m.on].exec(t).index, see: m.see, like: (m.like || []).filter(([p]) => is(p, all)).slice(0, 2).map(x => x[1]) })).sort((a, b) => a.at - b.at).slice(0, 3);
      },
      async go(w, ref, d) { const [id, n] = ref.split('~')[0].split('-'), words = window.GUIDE_KNOW?.mol?.[ref]?.cap || ''; w.__want = ref; await w.__opening?.catch(() => {});   // the window loads its parts once: a second call too early would find only half of them
        if (w.__want !== ref) return; if (w.__mol !== id || !d.querySelector('#m3pan.on')) { w.__mol = id; await (w.__opening = w.Mol3D.open(id)); } if (w.__want !== ref) return; d.querySelectorAll('#m3pan .dots i')[+n]?.click(); const pan = d.querySelector('#m3pan'), line = pan.querySelector('.mcap') || d.createElement('p'); line.className = 'mcap'; line.textContent = words; pan.querySelector('.vw').after(line); },
      on: d => !!d.querySelector('#m3pan.on[data-gp] .dots i.on'), shut(w) { w.__mol = w.__want = null; w.Mol3D.close(); w.__opening?.then(() => w.__want || w.Mol3D.close(), () => {}); } },
    // the heart simulator lets its devices grow in from the skin: "iabp-2" is step 2, and it holds there
    ins: { name: 'Going in, 3D', ids: { heart: ['cvc-3', 'pacer-3', 'ppm-3', 'iabp-3', 'impella-3', 'ecmo-3', 'pleural-3', 'pdrain-3'].flatMap(x => [0, 1, 2, 3].map(i => x.slice(0, -1) + i)) },
      go(w, ref, d) { const [id, i] = ref.split('-'); clearTimeout(w.__insT); if (w.__insK !== id || !d.querySelector('#dins')) { w.__heartBest(id); w.__insK = id; press(d, '.dvCap [data-dv=x0]'); } d.querySelector(`#dins [data-i="${i}"]`)?.click(); w.__insT = setTimeout(() => press(d, '#dins [data-a=play]'), 5000); },
      shut(w, d) { clearTimeout(w.__insT); w.__insK = null; press(d, '#dins [data-a=x]'); press(d, '.dvCap.on [data-dv=x]'); } },
  };
  // insertion cutaway: [the device on the body, the simulator that has it, where it goes in and where it ends]
  const V = 'vascular', H = 'heart', L = 'lungs', D = 'digestive', R = 'renal', B = 'brain-sim';
  const LINE = 'ends where the superior vena cava meets the right atrium', GROIN = 'A long catheter (20 to 25 cm) enters the femoral vein in the groin, so that its tip reaches the inferior vena cava. The machine takes the blood out through one channel and gives it back through the other.';
  window.LIVE_CUT = {
    'c:ij': ['ij_cvc', V, `A soft catheter enters the internal jugular vein on the right side of the neck. It runs straight down and ${LINE}.`],
    'c:ijdial': ['dial', V, `A thick catheter with two channels enters the internal jugular vein on the right side of the neck and ${LINE}. Up to 400 mL of blood leave and come back every minute.`],
    'c:ijswan': ['swan', V, 'A long catheter with a small balloon at the tip enters the neck vein. The blood carries it through the right atrium, the right ventricle and the pulmonary valve into a branch of the pulmonary artery.'],
    'c:ijpace': ['pacer', H, 'A thin wire enters a large vein and ends with its tip against the wall of the right ventricle. The box that sends the beats stays outside.'],
    'c:sc': ['sc_cvc', V, `The needle passes under the collarbone into the subclavian vein. The catheter then turns down and ${LINE}. The top of the lung lies just behind the vein.`],
    'c:fem': ['fem_cvc', V, 'The catheter enters the femoral vein just below the groin crease, on the inner side of the artery, and ends in the large vein of the pelvis or the belly.'],
    'c:femdial': ['fem', R, GROIN], 'k:fem': ['fem', R, GROIN],
    'c:ecmo': ['ecmo_vv', V, 'One thick tube takes dark blood from the large vein near the heart. The pump pushes it through an artificial lung, and the second tube gives it back bright red, into a vein again.'],
    'c:ecmo+va': ['ecmo_va', V, 'One thick tube takes dark blood from the large vein near the heart. The pump pushes it through an artificial lung and back into the femoral artery, up against the stream that comes from the heart.'],
    'c:art': ['art_rad', V, 'A short, thin catheter lies in the radial artery at the wrist. The ulnar artery on the other side keeps the hand supplied.'],
    'c:artfem': ['art_fem', V, 'A longer catheter lies in the femoral artery in the groin and reaches up into the pelvis.'],
    'c:sheath': ['sheath', V, 'A short, wide tube with a valve stays in the femoral artery. Catheters for the heart, the brain or the legs go through it.'],
    'c:impella': ['impella', H, 'The pump goes in through the femoral artery, up the aorta and across the aortic valve. It takes blood out of the left ventricle and lets it go in the aorta.'],
    'c:iabp': ['iabp', V, 'A long balloon goes up from the femoral artery. It lies in the aorta of the chest, below the branch to the left arm and above the arteries of the kidneys.'],
    'c:picc': ['picc', V, `A thin line enters a vein on the inner side of the upper arm, runs past the shoulder and ${LINE}.`],
    'c:io': ['io', V, 'A short steel needle goes through the flat inner side of the shin bone, just below the knee. What is given there passes from the marrow into the blood at once.'],
    'c:chest': ['drainR', L, 'The tube enters between the ribs, in front of the middle of the armpit. It lies between the lung and the chest wall and points up, where air collects.'],
    'c:chestfluid': ['drainR', L, 'The tube enters between the ribs, in front of the middle of the armpit. It lies between the lung and the chest wall. For blood and fluid the tip points down and back, where they collect.'],
    'c:needle': ['needleR', L, 'A needle with a soft cannula goes in just over the upper edge of a rib. It lets the air out that presses on the lung and on the heart.'],
    'c:pericard': ['pdrain', H, 'A thin drain enters below the breastbone and ends in the sac around the heart.'],
    'c:para': ['para', D, 'The needle enters low on the left side of the belly, away from the artery in the belly wall, and ends in the free fluid.'],
    'c:pacer': ['ppm', H, 'The battery with the electronics lies under the skin below the left collarbone. Its wires run through the vein to the right side of the heart.'],
    'c:ett': ['ett', L, 'The tube goes through the mouth and between the vocal cords. Its tip ends 3 to 5 cm above the place where the windpipe divides.'],
    'c:trach': ['trach', L, 'A short, curved tube enters the front of the neck between two rings of the windpipe, below the voice box.'],
    'c:ng': ['ngt', L, 'A soft tube runs from the nose, behind the voice box, down the esophagus and ends in the stomach.'],
    'c:minnesota': ['mtube', D, 'A tube with two balloons goes down the esophagus. The balloon in the stomach is pulled up against the veins that bleed.'],
    'c:liverabs': ['ldrain', D, 'A thin drain with a curl at its end goes through the skin on the right side into the pus in the liver.'],
    'c:chcy': ['chcy', D, 'A thin drain goes through the skin and a little liver into the gallbladder.'],
    'c:pancdrain': ['pdrain', D, 'A drain goes through the skin of the flank into the collection beside the pancreas.'],
    'c:evd': ['evd', B, 'A thin catheter goes through a small hole in the front of the skull. It ends in the fluid space in the middle of the brain, the ventricle, and drains into a chamber beside the bed.'],
    'c:bolt': ['icp', B, 'A small bolt in the skull holds a hair-thin pressure sensor. Its tip lies in the white matter, not in a ventricle.'],
    'k:foley': ['foley', R, 'The catheter follows the urethra, which bends twice in a man, through the prostate. The balloon holds it in the bladder.'],
    'k:coude': ['coude', R, 'The catheter takes the same way as a straight one, but its tip bends upward and rides over a large prostate.'],
    'k:cbi': ['cbi', R, 'A thick catheter with three channels: one lets saline in, one lets it out again, and one fills the balloon.'],
    'k:spc': ['spc', R, 'The tube goes through the belly wall just above the pubic bone, straight into the bladder. The urethra stays free.'],
    'k:nephR': ['nephR', R, 'A thin drain goes through the back, below the last rib, and curls up in the pelvis of the right kidney.'],
    'k:stentR': ['stentR', R, 'A soft tube lies inside the ureter. One end curls in the kidney, the other in the bladder.'],
    'k:hd': ['hd', R, 'The catheter enters the jugular vein in the neck. Its outer part runs under the skin of the chest before it comes out, and its tip lies in the right atrium.'],
    'k:avf': ['avf', R, 'A vein in the arm is sewn to an artery. The fast blood makes the vein wide enough for two needles.'],
    'k:pd': ['pd', R, 'A soft tube goes through the belly wall below the navel. Its coiled end lies at the lowest place of the belly.'] };
  // treatments that are a device but have no cutaway, by their title
  window.LIVE_TX = [[/defibrillat|cardioversion|\bshock \d+ J|pacing pads|transcutaneous pac/i, 'pads', H], [/\bTAVR\b|transcatheter valve/i, 'tavr', H], [/\bTEVAR\b/i, 'tevar', V], [/\bEVAR\b/i, 'evar', V], [/^(?!.*(draw|no fist)).*\btourniquet\b/i, 'tourniquet', V], [/pelvic binder/i, 'binder', V], [/\bREBOA\b/i, 'reboa', V],
    [/\bTIPS\b(?!.*inside)/i, 'tips', D], [/ERCP.{0,12}stent/i, 'ercpstent', D], [/\bVP shunt|part of the shunt/i, 'vps', B], [/burr hole/i, 'sdd', B], [/carotid.{0,24}stent|stent \/ endarterectomy/i, 'stent_ica', V], [/\bCRRT\b/i, 'fem', R], [/hemodialysis|(urgent|daily|emergency) dialysis/i, 'hd', R]];
  /** The device on the body that belongs to a treatment, as a picture for the player, or null. */
  window.liveOf = (sim, title) => { const x = !/avoid|stop |instead of|next time|plan |remove|^inside /i.test(title) && window.LIVE_TX.find(([re]) => re.test(title)); return x ? { x: 'dev', n: x[1], ...(x[2] === sim ? {} : { sim: x[2] }) } : null; };
  window.liveCut = (sim, ref) => { const x = window.LIVE_CUT[ref]; return x ? { x: 'dev', n: x[0], ...(x[1] === sim ? {} : { sim: x[1] }) } : null; };
})();
