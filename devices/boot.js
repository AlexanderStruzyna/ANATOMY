// 🧰 Devices in every simulator (except the brain, which has its own files): a list in the Explore tab, and each device in the 🎬 Step by step window.
// <script src="../devices/boot.js?v=N" data-sim="lungs" data-list="ett,trach" defer></script>, data-map="old id:new id" links the simulator's own device views; placed right AFTER casewalk.js and before the simulator's own walk files.
// Nothing else loads until a device is opened. All files below take this file's ?v= stamp: raise it when any of them changes (also brain-sim/devwalk.js, devpics.js, surgery/tissue.js).
//   stage.js   the 3D patient (one real body for all simulators)      kit.js   small 3D and drawing helpers
//   <file>.js  the devices themselves, one file per group (CAT below); pattern: airway.js
(() => {
  'use strict'; if (window.DEVBOOT) return;
  const me = document.currentScript, base = me.src.replace(/boot\.js.*/, ''), V = (me.src.match(/v=(\w+)/) || [0, '1'])[1], SIM = me.dataset.sim, MAP = Object.fromEntries((me.dataset.map || '').split(',').filter(Boolean).map(x => x.trim().split(':'))), LIST = me.dataset.list.split(',').map(s => s.trim()).filter(Boolean);
  const CAT = {   // id: [file, group, icon, name, one line]
    ett: ['airway', 'Airway and breathing', '🫁', 'Breathing tube', 'Through the mouth into the windpipe, joined to a ventilator'],
    trach: ['trach', 'Airway and breathing', '🫁', 'Tracheostomy tube', 'Through the front of the neck straight into the windpipe'],
    cdrain: ['chest', 'Chest', '🩺', 'Chest drain', 'Lets air, blood or fluid out from around the lung'],
    needle: ['chest', 'Chest', '📍', 'Needle decompression', 'Lets trapped air out in seconds when the chest is under pressure'],
    lowo2: ['gut oxy', 'Oxygen and breathing support', '💨', 'Nasal prongs and oxygen masks', 'From 1 liter a minute to a mask with a bag'],
    hfnc: ['gut oxy', 'Oxygen and breathing support', '🌬️', 'High flow oxygen through the nose', 'Up to 60 liters a minute, warm and moist'],
    bvm: ['gut oxy', 'Oxygen and breathing support', '🫧', 'Bag and mask', 'Breathing for someone by hand'],
    niv: ['gut oxy oxy2', 'Oxygen and breathing support', '😷', 'BiPAP and CPAP mask', 'A tight mask and a machine that helps each breath'],
    vent: ['gut oxy oxy2', 'Oxygen and breathing support', '🖥️', 'Ventilator', 'The machine that breathes through the tube'],
    ngt: ['gut', 'Stomach and bowel', '👃', 'Stomach tube through the nose', 'Food in, or air and fluid out'],
    scv: ['lines lines2', 'Lines into blood vessels', '💉', 'Central line under the collarbone', 'Clean and comfortable, but close to the lung'],
    fem: ['lines lines2', 'Lines into blood vessels', '💉', 'Groin central line', 'Quick in an emergency, for a short time'],
    picc: ['lines lines2', 'Lines into blood vessels', '💪', 'PICC (long line from the arm)', 'For weeks of treatment, at home too'],
    tdc: ['lines lines2', 'Lines into blood vessels', '🩺', 'Tunneled dialysis catheter', 'Two channels, under the skin to the heart'],
    fdc: ['lines lines2', 'Lines into blood vessels', '🩺', 'Groin dialysis catheter', 'Dialysis at once, for a short time'],
    pac: ['lines lines2 lines3', 'Lines into blood vessels', '🎈', 'Lung artery catheter', 'Floats through the right heart and measures its pressures'],
    aline: ['lines lines2 lines3', 'Lines into blood vessels', '📈', 'Wrist artery line', 'Shows the blood pressure beat by beat'],
    afem: ['lines lines2 lines3', 'Lines into blood vessels', '📈', 'Groin artery line', 'Blood pressure from the large leg artery'],
    sheath: ['lines lines2 lines3', 'Lines into blood vessels', '🚪', 'Groin sheath', 'The door for heart and vessel procedures'],
    ecmovv: ['ecmo', 'Machines for heart and lungs', '🫁', 'ECMO for the lungs', 'From vein to vein, while the lungs rest'],
    ecmova: ['ecmo', 'Machines for heart and lungs', '❤️', 'ECMO for the heart', 'From vein to artery, carries the circulation'],
    iabp: ['ecmo pumps', 'Machines for heart and lungs', '🎈', 'Balloon pump', 'Fills and empties in the aorta with each beat'],
    impella: ['ecmo pumps', 'Machines for heart and lungs', '🌀', 'Impella', 'A small screw pump through the aortic valve'],
    pacer: ['pace pace1', 'Pacing and shocks', '⚡', 'Pacing wire through a vein', 'Temporary: a box at the bed drives a heart that is too slow'],
    epi: ['pace pace1', 'Pacing and shocks', '🧵', 'Pacing wires on the heart', 'Sewn on during surgery, pulled out after some days'],
    ppm: ['pace pace2', 'Pacing and shocks', '🔋', 'Permanent pacemaker', 'A small box under the skin with wires in the heart'],
    icd: ['pace pace2', 'Pacing and shocks', '🛡️', 'ICD, also with a third wire (CRT)', 'Watches every beat and shocks a deadly rhythm'],
    pads: ['pace pads', 'Pacing and shocks', '🔆', 'Shock and pacing pads', 'Two sticky pads that send current through the chest'],
    lvad: ['ecmo lvad', 'Machines for heart and lungs', '🔋', 'LVAD (long-term heart pump)', 'Sewn to the tip of the heart, worn at home for months or years'],
    cpb: ['ecmo cpb', 'Machines for heart and lungs', '🫀', 'Heart-lung machine', 'Carries the body while the heart is stopped and opened'],
    tavr: ['ecmo pumps tavr', 'Heart surgery', '🔩', 'New aortic valve through the groin (TAVR)', 'A folded valve travels up the aorta and opens inside the old one'],
    cabg: ['ecmo pace cabg', 'Heart surgery', '🫀', 'Bypass grafts on the heart (CABG)', 'New roads around blocked heart arteries, from the chest artery and a leg vein'],
    swires: ['ecmo stern', 'Heart surgery', '🔗', 'Wires in the breastbone', 'Steel loops that hold the sawn bone until it has grown together'],
    mdrain: ['ecmo chest stern mdrain', 'Heart surgery', '🧃', 'Drains behind the breastbone', 'Tubes that keep blood from squeezing the heart after surgery'],
    pdrain: ['ecmo chest stern mdrain', 'Heart surgery', '🪝', 'Drain in the heart sac', 'A thin curled tube that lets fluid out from around the heart'],
    ivcf: ['pace vkit vfilt', 'Filters, stents and grafts', '🕸️', 'Filter in the large vein (IVC filter)', 'Catches clots from the legs before they reach the lungs'],
    evar: ['vkit vgraft', 'Filters, stents and grafts', '🩹', 'Stent graft in the belly aorta (EVAR)', 'A cloth tube with a metal frame that lines a widened main artery'],
    tevar: ['vkit vtevar', 'Filters, stents and grafts', '🌉', 'Stent graft in the chest aorta (TEVAR)', 'Covers a tear in the main artery without opening the chest'],
    reboa: ['vkit vgraft vreboa', 'Filters, stents and grafts', '🎈', 'Balloon in the main artery (REBOA)', 'Stops deadly bleeding from inside for some minutes'],
    legst: ['vkit vgraft vlegst', 'Filters, stents and grafts', '🦵', 'Stent in the thigh artery', 'Holds the narrow leg artery open'],
    carst: ['vkit vcarot', 'Filters, stents and grafts', '🧠', 'Stent in the neck artery (carotid)', 'Keeps the main artery to the brain open'],
    avf: ['vkit vfist', 'Filters, stents and grafts', '💪', 'Dialysis fistula in the arm', 'Artery and vein joined for dialysis'],
    tq: ['vkit vtq', 'Bleeding control and bone access', '🩹', 'Tourniquet', 'Stops deadly bleeding from an arm or leg'],
    pbind: ['vkit vbind', 'Bleeding control and bone access', '🩻', 'Pelvic binder', 'Holds a broken pelvis together'],
    io: ['vkit vio', 'Bleeding control and bone access', '🦴', 'Needle into the bone', 'Fluid and drugs when no vein can be found'],
    foley: ['vkit urine', 'Tubes for urine', '💧', 'Bladder catheter (Foley)', 'Drains the bladder through the urethra'],
    coude: ['vkit urine urine2', 'Tubes for urine', '🪝', 'Curved-tip catheter (coudé)', 'Gets past an enlarged prostate'],
    cbi: ['vkit urine urine2', 'Tubes for urine', '🔄', 'Three-way catheter with rinsing', 'Washes blood out before it clots'],
    spc: ['vkit urine urine3', 'Tubes for urine', '📍', 'Catheter through the belly wall', 'When the urethra is no way in'],
    neph: ['vkit urine upurine upneph', 'Tubes for urine', '🫘', 'Kidney tube through the back (nephrostomy)', 'Drains a blocked kidney into a bag'],
    dj: ['vkit urine upurine updj', 'Tubes for urine', '〰️', 'Stent in the ureter (double J)', 'Keeps the ureter open from inside'],
    pd: ['vkit urine pdial', 'Dialysis', '💠', 'Catheter for belly dialysis (Tenckhoff)', 'The belly works as the filter'],
    mtube: ['vkit btt', 'Stomach and bowel', '🎈', 'Balloon tube for bleeding veins (Minnesota tube)', 'Presses on burst veins in the esophagus'],
    para: ['vkit bdrain bpara', 'Drains in the belly', '💛', 'Belly tap (paracentesis)', 'Takes fluid out of the belly'],
    ldrain: ['vkit bdrain bdl', 'Drains in the belly', '💧', 'Drain in a liver abscess', 'Lets pus out of the liver'],
    chcy: ['vkit bdrain bdl', 'Drains in the belly', '💚', 'Gallbladder drain (cholecystostomy)', 'Relieves an infected gallbladder'],
    pancd: ['vkit bdrain bdl', 'Drains in the belly', '🟤', 'Drain for an infected pancreas', 'First step before any surgery'],
    epid: ['vkit nspine nspin1', 'Needles at the spine', '🧵', 'Epidural catheter', 'Numbs a band of the body for days'],
    spin: ['vkit nspine nspin1', 'Needles at the spine', '💤', 'Spinal anesthesia', 'Numbs the lower body with one small dose'],
    lpun: ['vkit nspine nspin1', 'Needles at the spine', '💉', 'Lumbar puncture (spinal tap)', 'Measures pressure and takes brain fluid'],
    isb: ['vkit nspine nblock', 'Nerve blocks', '💪', 'Shoulder block (interscalene)', 'Numbs shoulder and upper arm'],
    fnb: ['vkit nspine nblock', 'Nerve blocks', '🦵', 'Thigh block (femoral, fascia iliaca)', 'Takes the pain out of a broken hip'],
    exfix: ['vkit nspine bonepin extfix', 'Pins in the bone', '🔩', 'External fixator', 'Holds a broken shin from outside'],
    trac: ['vkit nspine bonepin trac', 'Pins in the bone', '🏋️', 'Traction pin', 'A weight pulls a broken thigh straight'],
    pumpset: ['vkit nspine glukit gluset', 'Diabetes devices', '💧', 'Insulin pump and infusion set', 'Sends insulin into the fat all day'],
    cgm: ['vkit nspine glukit gluset', 'Diabetes devices', '📈', 'Glucose sensor (CGM)', 'Reads sugar under the skin'],
    iud: ['vkit fpelv riud', 'Devices in the uterus', '🛡️', 'Intrauterine device (IUD)', 'A small T that prevents pregnancy for years'],
    cballoon: ['vkit fpelv rcbal', 'Devices in the uterus', '🎈', 'Cervical ripening balloon', 'Opens the cervix before labor'],
    ppballoon: ['vkit fpelv rpbal', 'Devices in the uterus', '🩸', 'Balloon after birth', 'Presses on bleeding vessels in the uterus'],
    lepid: ['vkit nspine fpelv rlep', 'Pain relief in labor', '🤰', 'Labor epidural', 'Numbs the pain, lets her push'],
    cvc: ['lines', 'Lines into blood vessels', '💉', 'Neck central line', 'Through the large neck vein to just above the heart']
  };
  const ids = LIST.filter(id => CAT[id]), dev = id => /^dev:/.test(id || ''), files = {};
  const js = u => files[u] = files[u] || new Promise((ok, no) => { const s = document.createElement('script'); s.src = u + '?v=' + V; s.onload = ok; s.onerror = () => { delete files[u]; no(new Error('Could not load ' + u)); }; document.head.appendChild(s); });

  // ---------------------------------------------------------------- the Step by step window learns the device walks
  const S3 = () => window.STAGE3D && window.STAGE3D.body ? window.STAGE3D : null;
  function mix(c) {
    const o = Object.assign({}, c);
    o.build = id => dev(id) ? window.DEVWALK && window.DEVWALK.build(id) : c.build ? c.build(id) : null;
    o.sync = (s, i, w) => { if (w && dev(w.id)) { window.DEVWALK.sync(s[i]); return; } S3() && S3().stop(); c.sync && c.sync(s, i, w); };
    o.reset = w => { if (!(w && dev(w.id))) c.reset && c.reset(w); };
    o.closed = () => { S3() && S3().stop(); c.closed && c.closed(); };
    o.unfollow = () => { S3() && S3().stop(); c.unfollow && c.unfollow(); };
    return o;
  }
  let reg = false;
  function hook() { const C = window.CaseWalk; if (!C || C.__dev) return !!C; C.__dev = 1; const r = C.register; C.register = c => { reg = true; return r(mix(c)); }; return true; }
  hook();
  // the simulators' own 3D helper must not move the model for a device step
  const w3 = setInterval(() => { hook(); const W = window.Walk3D; if (W && W.step && !W.__dev) { W.__dev = 1; const s = W.step; W.step = function () { if (window.CaseWalk && window.CaseWalk.cur && dev(window.CaseWalk.cur.id)) return; return s.apply(this, arguments); }; clearInterval(w3); } }, 700);

  // ---------------------------------------------------------------- loading and opening
  const card = (i, d) => ({id: i, get t() { return (window.DEVWALK && window.DEVWALK.DV[i] || {}).tag || d[4]; }, get s() { return (window.DEVWALK && window.DEVWALK.DV[i] || {}).about || []; }});
  window.DEVINFO = window.DEVINFO || {devices: ids.map(i => card(i, CAT[i])), close() {}, show() {}, open: id => open(id)};
  let wait = null;
  function note(t) { if (!wait) { wait = document.createElement('div'); wait.id = 'dvwait'; wait.setAttribute('role', 'status'); document.body.appendChild(wait); } wait.textContent = t || ''; wait.hidden = !t; }
  async function need(id) {
    if (!window.CaseWalk) { if (!window.CellView) await js(base + '../cellview.js'); await js(base + '../casewalk.js'); hook(); }
    if (!reg) window.CaseWalk.register({sim: SIM, current: () => null, anims: {}, own3d: true});
    await Promise.all([js(base + '../brain-sim/devwalk.js'), import(base + 'stage.js?v=' + V)]); await js(base + '../brain-sim/devpics.js'); await js(base + 'kit.js'); await window.STAGE3D.loadLines(); for (const f of CAT[id][0].split(' ')) await js(base + f + '.js');
  }
  async function open(id, tab, p) {
    if (!CAT[id]) return; note('Loading ' + CAT[id][3].toLowerCase() + '…');
    try { await need(id); note(''); window.DEVWALK.open(id, tab || 'in', p); } catch (e) { console.warn('devices', e); note('This device could not be loaded. Check the connection and tap it again.'); setTimeout(() => note(''), 5000); }
  }

  // ---------------------------------------------------------------- the list in the Explore tab
  const css = document.createElement('style'); css.textContent = `#devsec{border:1px solid #2f6278;border-radius:12px;background:#0f1d27;margin:0 0 12px;padding:0 10px}#devsec>summary{cursor:pointer;font-weight:700;font-size:16px;padding:11px 2px;color:#eaf7fc}#devsec p{margin:0 0 8px;color:#b9c9d6;font-size:14px;line-height:1.4}#devsec h4{margin:10px 0 6px;font-size:13.5px;color:#7fd6e8}
#devsec .dl{display:grid;gap:6px;margin-bottom:10px}#devsec .dl button{display:flex;gap:9px;align-items:flex-start;text-align:left;white-space:normal;width:100%;padding:9px 10px;border-radius:10px;border:1px solid #2b4656;background:#13242f;color:#eaf2f7;font:inherit;line-height:1.3;cursor:pointer}#devsec .dl button.on{border-color:#1fb6d6;background:#16394a}#devsec .dl button i{font-style:normal;flex:none;width:22px;text-align:center}#devsec .dl button b{display:block;font-size:14.5px}#devsec .dl button small{display:block;color:#a9bcc8;font-size:13px}
#dvwait{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:10050;background:#0f1d27;color:#eaf7fc;border:1px solid #2f6278;border-radius:10px;padding:10px 16px;font:600 15px/1.35 system-ui,sans-serif;max-width:88vw}#dvwait[hidden]{display:none}`;
  document.head.appendChild(css);
  let sec = null;
  function build() {
    sec = document.createElement('details'); sec.id = 'devsec'; sec.open = true; const G = {}; ids.forEach(id => (G[CAT[id][1]] = G[CAT[id][1]] || []).push(id));
    sec.innerHTML = '<summary>🧰 Devices, step by step</summary><p>How each one goes in on a 3D patient, then everything that can go wrong with it and the fix.</p>' + Object.entries(G).map(([g, l]) => `<h4>${g}</h4><div class="dl">${l.map(id => `<button type="button" data-dv="${id}"><i>${CAT[id][2]}</i><span><b>${CAT[id][3]}</b><small>${CAT[id][4]}</small></span></button>`).join('')}</div>`).join('');
    sec.addEventListener('click', e => { const b = e.target.closest('button[data-dv]'); if (b) open(b.dataset.dv); });
  }
  function place() { if (!ids.length) return; if (!sec) build(); if (sec.isConnected) return; const p = document.querySelector('#p-exp') || document.querySelector('aside .pane') || document.querySelector('aside'); if (p) p.prepend(sec); }
  // the simulator's own rows of devices (kidneys) get a button to the new page
  setInterval(() => document.querySelectorAll('.devrow[data-row]:not([data-dvw])').forEach(r => { r.dataset.dvw = 1; const id = MAP[r.dataset.row]; if (!id || !CAT[id]) return; const b = document.createElement('button'); b.className = 'btn sm'; b.textContent = '🧰'; b.title = 'Step by step, problems and fixes'; b.setAttribute('aria-label', b.title); b.onclick = e => { e.stopPropagation(); open(id); }; r.append(b); }), 1500);
  place(); setInterval(place, 1500);
  { let q = new URLSearchParams(location.search).get('device'); if (!q) try { q = new URL(performance.getEntriesByType('navigation')[0].name).searchParams.get('device'); } catch (e) {} if (q) { const [id, p] = q.split(':'); const t = setInterval(() => { if (document.querySelector('#load')) { const l = document.querySelector('#load'); if (l.getClientRects().length) return; } clearInterval(t); open(id, p ? 'prob' : 'in', p); }, 500); } }
  window.DEVBOOT = {CAT, ids, old: k => MAP[String(k).split(':')[0]], open, need, has: id => ids.includes(id)};
})();
