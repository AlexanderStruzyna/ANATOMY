// Scenes for the 🧬 3D molecules player (mol3d.js). Each scene: {id, title, scale, cam:{pos, at}, fog, steps:[{t, d, cl, cam, dur}],
// build(K, scene) -> {update(t, step, lt)}}. K is the building kit in mol3d.js (blob, beads, tube, ball, ion, membrane, label).
// Sizes are true to scale within a scene (nanometers, or micrometers for the clot) unless a step says otherwise; motion is
// slowed down a great deal so it can be followed.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
const TAU = Math.PI * 2;

// which scenes each simulator shows first
export const SUGGEST = {
  'nervous-system': ['nak', 'kinesin', 'gpcr'], 'brain-sim': ['nak', 'kinesin', 'atpsyn'], heart: ['nak', 'actomyosin', 'nkcc', 'sglt2', 'gpcr', 'clot'],
  lungs: ['gpcr', 'nak', 'atpsyn', 'clot'], vascular: ['clot', 'gpcr', 'nak'], blood: ['clot', 'nak', 'atpsyn'], renal: ['sglt2', 'nkcc', 'ncc', 'enac', 'aqp2', 'v2r', 'nak', 'at1r', 'ace'],
  digestive: ['nak', 'atpsyn', 'clot'], endocrine: ['v2r', 'aqp2', 'sglt2', 'nak', 'gpcr', 'atpsyn'], musculoskeletal: ['actomyosin', 'nak', 'atpsyn', 'kinesin'], reproductive: ['actomyosin', 'gpcr', 'nak'],
};

export const SCENES = [
// ------------------------------------------------------------------------------------------------ kinesin
{id: 'kinesin', title: 'Kinesin walking a mitochondrion along a microtubule', scale: 'Scale: nanometers (a microtubule is 25 nm wide). Slowed about 100 times.', fog: .0045,
  cam: {pos: [-70, 60, 170], at: [0, 40, 0]},
  steps: [
    {t: 'The track: a microtubule', cam: {pos: [-40, 14, 95], at: [10, 8, 0]}, d: 'Microtubules are hollow tubes of <b>α- and β-tubulin</b> (light and dark beads) lined up in 13 strands. They run the length of every axon, with their <b>plus end</b> pointing away from the cell body. Kinesin always walks toward the plus end, out to the synapse.', speed: .35},
    {t: 'Kinesin: two feet, a long leg and a cargo hook', d: 'Kinesin-1 is a pair of motor <b>heads</b> (blue) joined by a coiled-coil stalk about 60 nm long. Its tail grabs the cargo, here a <b>mitochondrion</b> heading to a synapse that needs ATP.', cam: {pos: [-70, 60, 170], at: [0, 40, 0]}, speed: .5},
    {t: 'ATP binds, the back foot swings forward', d: 'When <b>ATP</b> (glowing green) binds the front head, its <b>neck linker</b> zips forward and throws the back head 16 nm past it. That head lands on the next tubulin, lets go of its ADP and grips tight. Hydrolysis (ATP → ADP + phosphate) then loosens the other head.', cam: {pos: [-20, 18, 55], at: [0, 6, 0]}, speed: .18, dur: 12},
    {t: 'Hand over hand, 8 nm per ATP', d: 'The heads take turns leading, like walking: the body moves <b>8 nm for every ATP</b>, about 100 steps a second (800 nm/s). One head is always attached, so the cargo is not dropped. A mitochondrion can travel the meter-long sciatic axon in about a week.', cam: {pos: [-90, 50, 140], at: [0, 30, 0]}, speed: 1},
    {t: 'Why this matters at the bedside', d: 'Neurons depend on this delivery service for mitochondria, synaptic vesicles and proteins. <b>Dynein</b> walks the other way, bringing material back to the cell body.', cl: 'Drugs that wreck microtubules (<b>vincristine</b>, <b>paclitaxel</b> and other taxanes) cause a length-dependent <b>peripheral neuropathy</b>: the longest axons (feet first, then hands) starve first. Kinesin and transport defects also feature in hereditary neuropathies (Charcot-Marie-Tooth) and ALS, and loss of tau, which stabilizes microtubules, is part of Alzheimer disease.', cam: {pos: [-160, 90, 220], at: [0, 40, 0]}, speed: 1},
  ],
  build(K, sc) {
    const {T, V} = K, mt = new T.Group(); sc.add(mt);
    // 13 protofilaments of alternating α/β tubulin, each monomer drawn as a small cluster of beads
    const pts = [], cols = [], rs = [];
    for (let k = 0; k < 13; k++) { const a = k / 13 * TAU; for (let i = -44; i < 44; i++) { const x = i * 4 + k * .92, alpha = i % 2 === 0, cy = Math.cos(a) * 11.5, cz = Math.sin(a) * 11.5;
      for (let b = 0; b < 3; b++) { pts.push(V(x + (K.rnd() - .5) * 1.6, cy + Math.cos(a) * (K.rnd() - .3) * 1.4, cz + Math.sin(a) * (K.rnd() - .3) * 1.4)); cols.push(alpha ? 0xa8e0b8 : 0x4aa880); rs.push(1.55 + K.rnd() * .5); } } }
    mt.add(K.beads(pts, rs, 0x8fd0a8, {cols, var: .06}));
    mt.rotation.x = -Math.PI / 2 + 13 / 13 * 0;   // protofilament 0 points straight up (+y)
    K.label('Microtubule (α/β tubulin)', V(-60, -14, 0)); K.label('Plus end →', V(150, 0, 0));
    // kinesin heads, neck linkers and stalk
    const head = () => K.blob(150, [6.2, 3.8, 3.6], 0x5ac8f5, {var: .1, sheenCol: 0xbfefff});
    const A = head(), B = head(); sc.add(A, B);
    const atp = K.ion(1.2, 0x8dff6a); sc.add(atp); const adp = K.ion(1, 0xffd34a); sc.add(adp);
    let stalk = null, link = null;
    const cargo = new T.Group(); sc.add(cargo);
    const outer = new T.Mesh(new T.CapsuleGeometry(26, 70, 12, 32), K.mat(0xf09a7a, {op: K.real ? .42 : .55, rough: .35, coat: .6, side: T.DoubleSide})); outer.rotation.z = Math.PI / 2; cargo.add(outer);
    const inner = new T.Mesh(new T.CapsuleGeometry(22, 64, 10, 28), K.mat(0xd8604a, {op: .5, rough: .5})); inner.rotation.z = Math.PI / 2; cargo.add(inner);
    for (let i = 0; i < 9; i++) { const c = new T.Mesh(new T.BoxGeometry(3, 30, 34, 1, 6, 6), K.mat(0xffb48a, {rough: .5})); const p = c.geometry.attributes.position;
      for (let j = 0; j < p.count; j++) p.setX(j, p.getX(j) + Math.sin(p.getY(j) * .25 + i) * 2.2); c.geometry.computeVertexNormals(); c.position.x = -48 + i * 12; cargo.add(c); }   // cristae
    cargo.position.set(0, 92, 0); K.label('Mitochondrion (cargo)', V(0, 125, 0)); K.label('Coiled-coil stalk', () => V(4, 50, 0));
    K.label('Motor heads', () => A.position.clone().add(V(0, 5, 0)), {when: s => s < 4}); K.label('ATP', () => atp.position.clone().add(V(0, 2, 0)), {when: s => s === 2});
    let last = 0, tt = 0, pos = 0, cyc = 0, lag = V(0, 92, 0);
    return {update(t, step, lt) {
      const dt = Math.min(.05, t - last); last = t; tt += dt * (this.sp ?? 1); this.sp += ((KSPD[step] ?? 1) - this.sp) * Math.min(1, dt * 2);
      const P = 1, k = Math.floor(tt / P), u = tt / P - k;
      // hand over hand: the trailing head arcs 16 nm to land 8 nm ahead of the leading one
      const center = k * 8 + 8 * ease(u), y0 = 16.5;
      const back = k % 2 ? A : B, front = k % 2 ? B : A, fx = k * 8 + 4 - center, bx = (k * 8 - 4) + 16 * ease(clamp((u - .15) / .7)) - center, lift = Math.sin(Math.PI * clamp((u - .15) / .7)) * 7;
      front.position.set(fx, y0, 0); front.rotation.set(0, 0, -.25);
      back.position.set(bx, y0 + lift, Math.sin(Math.PI * clamp((u - .15) / .7)) * 4); back.rotation.set(Math.sin(Math.PI * u) * .6, 0, -.25 - Math.sin(Math.PI * u) * .5);
      mt.position.x = -(center % 8) - 4;
      atp.position.set(fx + 1, y0 + 4.5 - (u < .12 ? 0 : 99), 2); adp.position.set(bx + 2 + u * 6, y0 + 3 + u * 10 + (u > .9 ? 99 : 0), 3 + u * 4); adp.visible = u > .25 && u < .9;
      // neck linkers and the stalk up to the cargo, swaying a little
      const top = V(Math.sin(tt * 1.3) * 2, 62, Math.cos(tt * .9) * 1.5), mid = V((fx + bx) / 2, y0 + 7 + lift * .4, 0);
      lag.lerp(V(top.x - 6, 92, top.z), Math.min(1, dt * 1.5)); cargo.position.copy(lag); cargo.rotation.z = Math.sin(tt * .7) * .04;
      if (stalk) { sc.remove(stalk); stalk.geometry.dispose(); } if (link) { sc.remove(link); link.geometry.dispose(); }
      stalk = K.tube([mid, V(mid.x * .5, 32, .5), V(top.x * .6, 48, -.5), top, V(top.x, lag.y - 27, top.z)], 1.25, 0x7ab6ff); sc.add(stalk);
      link = K.tube([V(fx, y0 + 2, 0), mid, V(bx, y0 + lift + 2, back.position.z)], .8, 0xffe07a); sc.add(link);
    }, sp: .35};
  }},
// ------------------------------------------------------------------------------------------------ Na/K pump
{id: 'nak', title: 'The sodium-potassium pump (Na⁺/K⁺-ATPase)', scale: 'Scale: nanometers (the membrane is about 4 nm thick). Slowed about 300 times.', fog: .006,
  cam: {pos: [0, 12, 85], at: [0, 0, 0]},
  steps: [
    {t: 'Two gradients the cell keeps up', d: 'Outside the cell (top) sodium is high (<b>Na⁺</b>, orange, about 140 mmol/L) and potassium low; inside (bottom) potassium is high (<b>K⁺</b>, purple, about 140 mmol/L). The pump, embedded in the membrane, keeps it that way and uses about a quarter of the body\'s ATP at rest, much more in the brain and kidney.'},
    {t: '3 Na⁺ bind from the inside', d: 'With its gate open to the cytoplasm, the pump has room for <b>three sodium ions</b>.', cam: {pos: [10, -10, 60], at: [0, -2, 0]}},
    {t: 'ATP phosphorylates the pump and it flips outward', d: '<b>ATP</b> hands its phosphate to the pump (glow). The protein changes shape, closing the inner gate and opening to the outside, and its sodium sites lose their grip: <b>3 Na⁺ are released outside</b>.'},
    {t: '2 K⁺ bind from outside, the pump flips back', d: '<b>Two potassium ions</b> bind. The phosphate falls off, the pump opens to the inside again and releases them. Net per cycle: 3 Na⁺ out, 2 K⁺ in, one ATP used. Because more positive charge leaves than enters, the pump also makes the inside slightly negative (electrogenic).', cam: {pos: [-10, 18, 60], at: [0, 2, 0]}},
    {t: 'At the bedside', d: 'This gradient powers nerve and muscle firing, and the kidney uses it to reabsorb sodium and almost everything that travels with it.', cl: '<b>Digoxin</b> blocks the pump: sodium builds up inside the heart cell, the Na⁺/Ca²⁺ exchanger removes less calcium and contraction strengthens. <b>Hypokalemia</b> lets digoxin bind more (toxicity), and digoxin toxicity causes <b>hyperkalemia</b>. Insulin and β2-agonists switch the pump on, which is why they shift K⁺ into cells in hyperkalemia.', cam: {pos: [0, 30, 110], at: [0, 0, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, mem = K.membrane(90, 60, {th: 2.6, hole: (x, z) => x * x + z * z < 70}); sc.add(mem);
    const L = K.blob(220, [4.6, 10, 6.5], 0x6fb2ff), Rr = K.blob(220, [4.6, 10, 6.5], 0x4f8fe6); L.position.x = -4.3; Rr.position.x = 4.3; sc.add(L, Rr);
    const beta = K.blob(80, [5, 3, 4], 0xa48aff); beta.position.set(2, 12.5, 2); sc.add(beta);
    const nd = K.blob(160, [7, 4, 6], 0x5a86d6); nd.position.set(0, -13, 1); sc.add(nd);
    K.label('Na⁺/K⁺-ATPase', V(0, 15, 0)); K.label('Outside the cell', V(-30, 14, 0)); K.label('Cytoplasm', V(-30, -12, 0)); K.label('Membrane', V(30, 3, 0));
    const na = [0, 1, 2].map(() => K.ion(1.15, 0xffa23a)), k2 = [0, 1].map(() => K.ion(1.45, 0xb87bff)); na.forEach(m => sc.add(m)); k2.forEach(m => sc.add(m));
    const atp = K.ion(1.4, 0x8dff6a), pi = K.ion(.9, 0xffe46a); sc.add(atp, pi);
    // background ions show the gradients
    const bg = []; for (let i = 0; i < 70; i++) { const out = i < 44, isNa = out ? i < 36 : i > 60; const m = K.ion(isNa ? 1 : 1.3, isNa ? 0xffa23a : 0xb87bff, {glowI: .3}); m.userData.p = V((K.rnd() - .5) * 80, out ? 8 + K.rnd() * 22 : -8 - K.rnd() * 22, (K.rnd() - .5) * 50); sc.add(m); bg.push(m); }
    const site = i => V(-1.5 + i * 1.5, -1 + (i % 2) * 1.4, 1), ksite = i => V(-1 + i * 2, 1.5, 1);
    return {update(t, step, lt) {
      mem.userData.wob(t); bg.forEach((m, i) => m.position.copy(m.userData.p).add(V(Math.sin(t * 1.3 + i) * 1.2, Math.sin(t * 1.7 + i * 2) * .8, Math.cos(t * 1.1 + i) * 1.2)));
      // the pump cycles continuously; the step only sets the camera and the text. Phase 0..6 per cycle (slower on the detail steps)
      const P = step === 1 || step === 2 || step === 3 ? 10 : 7, ph = (t % P) / P * 6;
      const inOpen = ph < 1.6 ? 1 : ph < 2.2 ? 1 - ease((ph - 1.6) / .6) : ph > 5.2 ? ease((ph - 5.2) / .8) : 0;
      const outOpen = ph > 2.2 && ph < 4.6 ? ease((ph - 2.2) / .5) * (1 - ease((ph - 4.2) / .4)) : 0;
      L.rotation.z = -.22 * inOpen + .22 * outOpen; Rr.rotation.z = .22 * inOpen - .22 * outOpen;
      const phos = ph > 1.4 && ph < 4.6 ? 1 : 0; nd.userData.mesh.material.emissive?.setHex(phos ? 0x2a3a10 : 0);
      atp.visible = ph > .9 && ph < 1.9; atp.position.set(0, -20 + ease((ph - .9) / .5) * 6, 4); pi.visible = ph > 1.6 && ph < 4.6; pi.position.set(3, -9.5, 3);
      na.forEach((m, i) => { // from the cytoplasm into the sites, then out
        const a = V(-10 + i * 6, -24, 6), s = site(i), o = V(-12 + i * 8, 26, 4);
        if (ph < 1) m.position.lerpVectors(a, s, ease(ph - i * .15)); else if (ph < 2.4) m.position.copy(s); else m.position.lerpVectors(s, o, ease((ph - 2.4) / 1.2));
        m.visible = ph < 3.8; });
      k2.forEach((m, i) => { const a = V(-8 + i * 14, 26, -3), s = ksite(i), o = V(-6 + i * 12, -26, 5);
        m.visible = ph > 3.2; if (ph < 4.3) m.position.lerpVectors(a, s, ease((ph - 3.2) / 1)); else if (ph < 5.4) m.position.copy(s); else m.position.lerpVectors(s, o, ease((ph - 5.4) / .6)); });
    }};
  }},
// ------------------------------------------------------------------------------------------------ actin-myosin
{id: 'actomyosin', title: 'Muscle contraction: the actin-myosin power stroke', scale: 'Scale: nanometers. Slowed about 50 times.', fog: .005,
  cam: {pos: [10, 8, 110], at: [0, 0, 0]},
  steps: [
    {t: 'Resting: the binding sites are covered', d: 'The <b>thin filament</b> (top) is a double string of <b>actin</b> beads with <b>tropomyosin</b> (green cable) lying over the myosin-binding sites, held by <b>troponin</b> (gold). The <b>thick filament</b> (bottom) bristles with myosin heads already cocked with ADP and phosphate.'},
    {t: 'Calcium arrives', d: 'An action potential releases <b>Ca²⁺</b> (bright green) from the sarcoplasmic reticulum. Calcium binds <b>troponin C</b>, which rolls tropomyosin deeper into the groove and uncovers the binding sites.', cam: {pos: [-10, 20, 60], at: [0, 8, 0]}},
    {t: 'Cross-bridges form and pull', d: 'Myosin heads grab actin and release phosphate, then ADP: the <b>lever arm swings</b> about 45 degrees (the <b>power stroke</b>), sliding the thin filament roughly 10 nm toward the middle of the sarcomere.', cam: {pos: [20, -4, 55], at: [0, 0, 0]}},
    {t: 'ATP lets go and re-cocks', d: 'A fresh <b>ATP</b> binds and releases the head from actin; splitting it re-cocks the lever for the next stroke. Hundreds of heads cycling out of step give a smooth pull. With no ATP, heads stay locked on (rigor, as in <b>rigor mortis</b>).', cam: {pos: [-20, 10, 70], at: [0, 0, 0]}},
    {t: 'At the bedside', d: 'Force depends on how much calcium reaches troponin and how many heads are cycling.', cl: '<b>Hypocalcemia</b> weakens the heart and causes tetany in skeletal muscle (nerve excitability). <b>Mavacamten</b> slows myosin to treat obstructive hypertrophic cardiomyopathy; <b>omecamtiv mecarbil</b> keeps more heads on actin in systolic heart failure. <b>Dantrolene</b> blocks calcium release in malignant hyperthermia. Troponin leaks from damaged heart muscle, which is why it is the marker of myocardial injury.', cam: {pos: [0, 40, 140], at: [0, 0, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, thin = new T.Group(); sc.add(thin);
    const yA = 9, pts = [], cols = [], rs = [];
    for (let i = -30; i < 30; i++) for (const s of [0, 1]) { const x = i * 2.75 + s * 1.37, a = x / 37 * Math.PI + s * Math.PI, c = V(x, yA + Math.cos(a) * 2.6, Math.sin(a) * 2.6);
      for (let b = 0; b < 4; b++) { pts.push(c.clone().add(V((K.rnd() - .5) * 1.8, (K.rnd() - .5) * 1.8, (K.rnd() - .5) * 1.8))); cols.push(s ? 0xe8a3c0 : 0xd98bb0); rs.push(1.05 + K.rnd() * .35); } }
    thin.add(K.beads(pts, rs, 0xe0a0c0, {cols}));
    const tropo = (off) => { const p = []; for (let x = -84; x <= 84; x += 3) { const a = x / 37 * Math.PI + .9 + off; p.push(V(x, yA + Math.cos(a) * 4.1, Math.sin(a) * 4.1)); } return p; };
    let tm = K.tube(tropo(0), .55, 0x46c27a); thin.add(tm);
    for (let x = -77; x <= 80; x += 38.5) { const b = K.blob(40, [2.4, 2.2, 2.2], 0xe6c040); const a = x / 37 * Math.PI + .9; b.position.set(x, yA + Math.cos(a) * 5.2, Math.sin(a) * 5.2); thin.add(b); }
    const thick = K.tube([V(-90, -12, 0), V(90, -12, 0)], 3.2, 0xb04a4a); sc.add(thick);
    const heads = [];
    for (let i = -5; i <= 5; i++) { const g = new T.Group(), lever = K.tube([V(0, 0, 0), V(0, 5, 0), V(1.5, 9, 0)], .7, 0xd86060), m = K.blob(70, [3.6, 2.4, 2.4], 0xff7a6a); m.position.set(2.5, 11, 0); g.add(lever, m);
      g.position.set(i * 14.3, -9, (i % 2) * 2); sc.add(g); heads.push({g, m, ph: (i * .37 % 1 + 1) % 1}); }
    const ca = [0, 1, 2, 3, 4].map(() => K.ion(.9, 0x7dff9a)); ca.forEach(c => sc.add(c));
    K.label('Actin (thin filament)', V(-50, 16, 0)); K.label('Tropomyosin', V(30, 14, 4)); K.label('Troponin', V(-0.5, 15, 3)); K.label('Myosin heads', V(-28, 5, 0)); K.label('Thick filament', V(40, -16, 0));
    K.label('Ca²⁺', () => ca[0].position.clone().add(V(0, 2, 0)), {when: s => s >= 1});
    let last = 0, slide = 0, shift = 0;
    return {update(t, step, lt) {
      const dt = Math.min(.05, t - last); last = t;
      const on = step >= 1 ? ease(step === 1 ? lt / 3 : 1) : 0;
      shift += (on - shift) * Math.min(1, dt * 2);
      thin.remove(tm); tm.geometry.dispose(); tm = K.tube(tropo(-shift * .5), .55, 0x46c27a); thin.add(tm);
      ca.forEach((c, i) => { const tx = -77 + (i % 5) * 38.5, tgt = V(tx, yA + 6, 3); const from = V(tx - 10, 35, 10); c.visible = step >= 1; c.position.lerpVectors(from, tgt, ease(step === 1 ? lt / 2.5 - i * .1 : 1)); });
      const cyc = step >= 2 ? 1 : 0, speed = step === 2 ? .35 : .6;
      heads.forEach(h => {
        const u = ((t * speed + h.ph) % 1 + 1) % 1;
        // cocked (forward) -> attach -> power stroke -> detach (ATP) -> re-cock
        let tilt = .55, up = 0;
        if (cyc && shift > .6) { if (u < .2) { tilt = .55; up = ease(u / .2); } else if (u < .55) { tilt = .55 - 1.1 * ease((u - .2) / .35); up = 1; } else if (u < .7) { tilt = -.55; up = 1 - ease((u - .55) / .15); } else { tilt = -.55 + 1.1 * ease((u - .7) / .3); up = 0; } }
        h.g.rotation.z = -tilt; h.g.position.y = -9 + up * 1.8; h.m.userData.mesh.material.emissive?.setHex(up > .9 ? 0x301010 : 0);
      });
      if (cyc && shift > .6) slide += dt * speed * 6; thin.position.x = -(slide % 38.5);
    }};
  }},
// ------------------------------------------------------------------------------------------------ ATP synthase
{id: 'atpsyn', title: 'ATP synthase: the rotary engine in every mitochondrion', scale: 'Scale: nanometers. Real speed is over 100 turns a second; shown about 400 times slower.', fog: .006,
  cam: {pos: [30, 14, 85], at: [0, 8, 0]},
  steps: [
    {t: 'A proton gradient across the inner membrane', d: 'The electron transport chain (fed by oxygen) has pumped <b>protons (H⁺, pink)</b> into the space between the mitochondrial membranes (bottom). They are crowded there and want to flow back into the <b>matrix</b> (top).'},
    {t: 'Protons turn the rotor', d: 'The only way back is through <b>ATP synthase</b>. Each proton steps onto the membrane <b>c-ring</b> (blue) and rides it round before stepping off on the matrix side, so the ring and the attached central stalk <b>spin</b>.', cam: {pos: [10, -6, 55], at: [0, 0, 0]}},
    {t: 'The spinning stalk squeezes out ATP', d: 'The off-center stalk turns inside a ring of three α (orange) and three β (red) subunits held still by the stator. Each β cycles through loose, tight and open shapes: it binds ADP and phosphate, presses them into <b>ATP</b> (glowing) and lets it go. <b>Three ATP per turn</b>, about 2.7 protons per ATP with a 8-10 subunit c-ring.', cam: {pos: [25, 30, 50], at: [0, 20, 0]}},
    {t: 'At the bedside', d: 'Almost all the ATP that keeps you alive is made here, roughly your own body weight every day.', cl: '<b>Cyanide</b>, <b>carbon monoxide</b> and <b>hydrogen sulfide</b> stop the electron transport chain, so the gradient collapses and ATP synthase stalls: lactic acidosis with a high venous oxygen. Uncouplers (<b>salicylate overdose</b>, dinitrophenol) let protons leak back without turning the rotor: energy is lost as heat (hyperthermia). Shock and hypoxia starve it of oxygen upstream.', cam: {pos: [40, 30, 120], at: [0, 8, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, mem = K.membrane(90, 60, {th: 2.6, hole: (x, z) => (x * x + z * z < 40) || ((x - 9) ** 2 + z * z < 14)}); sc.add(mem);
    const rot = new T.Group(); sc.add(rot);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, c = K.blob(40, [1.3, 4, 1.3], i ? 0x5ab0ff : 0x3a8ae0); c.position.set(Math.cos(a) * 4.6, 0, Math.sin(a) * 4.6); rot.add(c); }
    const gam = K.tube([V(0, 2, 0), V(.6, 8, 0), V(-.3, 14, .3), V(.8, 21, 0)], 1.4, 0x9a7af0); rot.add(gam); const eps = K.blob(40, [2.6, 1.8, 2.4], 0xb79aff); eps.position.y = 5; rot.add(eps);
    const head = new T.Group(); head.position.y = 22; sc.add(head);
    const betas = [];
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = K.blob(110, [3.2, 5.2, 3.2], i % 2 ? 0xe8a04a : 0xd0583a); b.position.set(Math.cos(a) * 5.2, 0, Math.sin(a) * 5.2); head.add(b); if (!(i % 2)) betas.push(b); }
    const asub = K.blob(90, [2.4, 4, 3.2], 0x4fd0c0); asub.position.set(9, 0, 0); sc.add(asub);
    sc.add(K.tube([V(10, 3, 0), V(11.5, 12, 0), V(10, 22, 0), V(4, 28.5, 0)], .9, 0x4fd0c0)); const del = K.blob(40, [2.2, 1.6, 2.2], 0x4fd0c0); del.position.set(2, 28.5, 0); sc.add(del);
    K.label('Matrix', V(-30, 14, 0)); K.label('Intermembrane space', V(-30, -12, 0)); K.label('Inner membrane', V(32, 3, 0)); K.label('c-ring (rotor)', V(-5, -3, 6)); K.label('α/β head (F₁)', V(0, 30, 6)); K.label('Stator', V(12.5, 14, 0));
    const H = []; for (let i = 0; i < 26; i++) { const m = K.ion(.75, 0xff6a9a); m.userData.o = V((K.rnd() - .5) * 70, -7 - K.rnd() * 18, (K.rnd() - .5) * 46); sc.add(m); H.push(m); }
    const atps = [0, 1, 2].map(() => K.ion(1.1, 0x8dff6a)); atps.forEach(a => sc.add(a));
    let last = 0, ang = 0;
    return {update(t, step, lt) {
      const dt = Math.min(.05, t - last); last = t; mem.userData.wob(t);
      const w = step === 0 ? .25 : step === 2 ? .55 : .8; ang += dt * w; rot.rotation.y = ang;
      betas.forEach((b, i) => { const s = Math.sin(ang * 1 + i * TAU / 3); b.scale.set(1 - .08 * s, 1 + .05 * s, 1 - .08 * s); });
      // a few protons ride through the a-subunit and ring; the rest wait below
      H.forEach((m, i) => { if (i < 6) { const u = ((t * .25 + i / 6) % 1); const a = ang + i; m.position.set(u < .3 ? 9 - u * 10 : u < .7 ? Math.cos(a) * 5 : 6 + (u - .7) * 20, u < .3 ? -12 + u * 35 : u < .7 ? -1 + (u - .3) * 4 : 1 + (u - .7) * 40, u < .7 && u >= .3 ? Math.sin(a) * 5 : 2); m.visible = step >= 1; }
        else m.position.copy(m.userData.o).add(V(Math.sin(t + i) * 1.5, Math.sin(t * 1.3 + i) * .8, Math.cos(t * .8 + i) * 1.5)); });
      atps.forEach((a, i) => { const u = ((ang / TAU * 3 + i / 3) % 1 + 1) % 1, bi = betas[i], p = head.position.clone().add(bi.position.clone().multiplyScalar(1.4)); a.visible = step >= 2; a.position.copy(p).add(V(0, u * 14, 0).add(bi.position.clone().multiplyScalar(u * 2))); a.scale.setScalar(1.1 * (u < .1 ? u * 10 : 1)); });
    }};
  }},
// ------------------------------------------------------------------------------------------------ clot
{id: 'clot', title: 'A clot forming: platelets, fibrin and trapped red cells', scale: 'Scale: micrometers (a red cell is 7.5 µm across). Slowed down.', fog: .008,
  cam: {pos: [0, 30, 70], at: [0, 4, 0]},
  steps: [
    {t: 'The vessel wall is torn', d: 'Healthy <b>endothelial cells</b> (pink cobblestones) hide the <b>collagen</b> underneath. Here they are torn away and collagen fibers (cream) are exposed to flowing blood: <b>red cells</b> and small disc-shaped <b>platelets</b>.'},
    {t: 'Platelets stick', d: 'Platelets brushing past snag on <b>von Willebrand factor</b> stuck to the collagen (through their GPIb receptor), slow down and grip the collagen directly.', cam: {pos: [-14, 16, 34], at: [0, 2, 0]}},
    {t: 'They switch on and clump', d: 'Activated platelets change shape, throwing out <b>spiky arms</b>, and release ADP and thromboxane A₂ that call in more. Their <b>GPIIb/IIIa</b> receptors grab fibrinogen, linking platelet to platelet into a plug.', cl: '<b>Aspirin</b> blocks thromboxane, <b>clopidogrel</b> and <b>ticagrelor</b> block the ADP receptor, <b>eptifibatide</b> blocks GPIIb/IIIa.', cam: {pos: [12, 14, 30], at: [0, 3, 0]}},
    {t: 'Thrombin weaves fibrin', d: 'Tissue factor starts the clotting cascade on the platelet surface; <b>thrombin</b> cuts fibrinogen into <b>fibrin</b>, which polymerizes into a mesh of strands (white) that traps red cells: a red, stable clot.', cl: '<b>Heparin</b> (via antithrombin) and the <b>DOACs</b> (apixaban, rivaroxaban on factor Xa; dabigatran on thrombin) stop this step. <b>Warfarin</b> lowers factors II, VII, IX and X.', cam: {pos: [-6, 24, 40], at: [0, 4, 0]}},
    {t: 'Clot busting', d: 'Plasmin, made from plasminogen by <b>tissue plasminogen activator</b>, cuts fibrin; the mesh dissolves and trapped cells wash away.', cl: '<b>Alteplase</b> or <b>tenecteplase</b> in stroke, massive pulmonary embolism and STEMI when PCI is not available. <b>Tranexamic acid</b> does the opposite: it blocks plasmin to save clots in trauma and postpartum hemorrhage. D-dimer is a fragment of cut fibrin.', cam: {pos: [0, 30, 60], at: [0, 4, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K;
    // cobblestone endothelium with a torn patch, collagen fibers in the gap
    for (let x = -60; x <= 60; x += 9) for (let z = -30; z <= 30; z += 7) { if (x * x / 360 + z * z / 160 < 1) continue; const c = K.blob(14, [4.3, .9, 3.4], 0xe39aa0, {var: .1}); c.position.set(x + (z % 14 ? 4.5 : 0), -.4, z); sc.add(c); }
    const floor = new T.Mesh(new T.PlaneGeometry(160, 90), K.mat(0xb06a60, {rough: .8})); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.3; sc.add(floor);
    for (let i = 0; i < 14; i++) { const z = -10 + i * 1.5 + (K.rnd() - .5), p = []; for (let x = -18; x <= 18; x += 4) p.push(V(x, -.6 + Math.sin(x * .3 + i) * .3, z + Math.sin(x * .2 + i) * 1.2)); sc.add(K.tube(p, .45, 0xf2e2c4, {rough: .7})); }
    K.label('Exposed collagen', V(0, 0, 12)); K.label('Endothelium', V(-40, 1, -20));
    // red cells: biconcave discs drawn as a lathe
    const prof = []; for (let i = 0; i <= 14; i++) { const u = i / 14, th = .5 * Math.sqrt(Math.max(0, 1 - u * u)) * (.16 + 2 * u * u - 1.12 * u ** 4) * 7.8; prof.push(new T.Vector2(Math.max(.01, u * 3.9), th)); }
    for (let i = 14; i >= 0; i--) prof.push(new T.Vector2(prof[i].x, -prof[i].y));
    const rbcG = new T.LatheGeometry(prof, 28); rbcG.computeVertexNormals(); const rbcM = K.mat(0xb3121e, {rough: .35, coat: .5, sheenCol: 0xff7070});
    const rbcs = []; for (let i = 0; i < 26; i++) { const m = new T.Mesh(rbcG, rbcM); m.userData = {x: (K.rnd() - .5) * 160, y: 6 + K.rnd() * 22, z: (K.rnd() - .5) * 50, s: .6 + K.rnd() * .5, r: K.rnd() * 6, trap: i < 7 ? V((K.rnd() - .5) * 18, 3 + K.rnd() * 5, (K.rnd() - .5) * 12) : null}; sc.add(m); rbcs.push(m); }
    // platelets: discs that sprout arms when activated
    const plats = [];
    for (let i = 0; i < 22; i++) { const g = new T.Group(), d = K.ball(1.3, 0xe8c46a, {rough: .5}); d.scale.set(1.4, .5, 1.4); g.add(d); const arms = new T.Group();
      for (let j = 0; j < 9; j++) { const a = j / 9 * TAU, arm = K.tube([V(0, 0, 0), V(Math.cos(a) * 1.8, (K.rnd() - .5) * .8, Math.sin(a) * 1.8), V(Math.cos(a + .3) * 3, (K.rnd() - .5) * 1.2, Math.sin(a + .3) * 3)], .18, 0xe8c46a); arms.add(arm); }
      g.add(arms); g.userData = {arms, x: (K.rnd() - .5) * 160, y: 3 + K.rnd() * 16, z: (K.rnd() - .5) * 40, stick: i < 12 ? V((K.rnd() - .5) * 26, 1 + (i > 6 ? 2.4 : 0) + K.rnd(), (K.rnd() - .5) * 14) : null, k: i};
      sc.add(g); plats.push(g); }
    K.label('Platelet', () => plats[14].position.clone().add(V(0, 2, 0)), {when: s => s < 2}); K.label('Red cell', () => rbcs[12].position.clone().add(V(0, 3, 0)), {when: s => s < 3});
    // fibrin strands, revealed one by one
    const fib = []; for (let i = 0; i < 46; i++) { const a = V((K.rnd() - .5) * 30, K.rnd() * 10, (K.rnd() - .5) * 20), b = a.clone().add(V((K.rnd() - .5) * 22, (K.rnd() - .3) * 8, (K.rnd() - .5) * 16)); const f = K.tube([a, a.clone().lerp(b, .5).add(V(0, 1, 0)), b], .16, 0xf4f0ea, {rough: .4, coat: .6}); f.userData.k = K.rnd(); sc.add(f); fib.push(f); }
    K.label('Fibrin mesh', V(8, 11, 0), {when: s => s >= 3 && s < 4});
    let last = 0;
    return {update(t, step, lt) {
      const dt = Math.min(.05, t - last); last = t;
      const act = step >= 2 ? ease(step === 2 ? lt / 3 : 1) : 0, fibr = step >= 3 ? (step === 3 ? ease(lt / 5) : step === 4 ? 1 - ease(lt / 6) : 1) : 0, stuck = step >= 1 ? ease(step === 1 ? lt / 4 : 1) : 0, lysis = step === 4 ? ease(lt / 6) : 0;
      rbcs.forEach((m, i) => { const u = m.userData, flowX = ((u.x + t * 9 * (u.y / 20 + .4)) % 180 + 270) % 180 - 90;
        const free = V(flowX, u.y, u.z); if (u.trap && fibr > 0) m.position.lerpVectors(free, u.trap, Math.min(1, fibr * 1.3)); else m.position.copy(free);
        m.rotation.set(u.r + t * .9 * (1 - fibr * (u.trap ? 1 : 0)), u.r, t * .5); m.scale.setScalar(u.s * .9 + .1); });
      plats.forEach(g => { const u = g.userData, fx = ((u.x + t * 7) % 180 + 270) % 180 - 90, free = V(fx, u.y, u.z);
        const k = u.stick ? Math.max(0, Math.min(1, stuck * 1.4 - u.k * .04)) * (1 - lysis * .8) : 0; g.position.lerpVectors(free, u.stick || free, k); g.rotation.set(t * .7 + u.k, t * .3, 0);
        const a = u.stick ? act * (1 - lysis) : 0; u.arms.scale.setScalar(.05 + a); u.arms.visible = a > .02; g.children[0].scale.set(1.4 - .3 * a, .5 + .5 * a, 1.4 - .3 * a); });
      fib.forEach(f => { f.visible = f.userData.k < fibr; });
    }};
  }},
// ------------------------------------------------------------------------------------------------ GPCR
{id: 'gpcr', title: 'A beta receptor switching on: epinephrine, G protein, cAMP', scale: 'Scale: nanometers. Slowed a great deal.', fog: .006,
  cam: {pos: [-10, 6, 95], at: [6, -2, 0]},
  steps: [
    {t: 'The receptor at rest', d: 'A <b>β-adrenergic receptor</b> is one protein chain that crosses the membrane <b>seven times</b> (blue helices). On the inside its <b>G protein</b> waits: three subunits, α (pink, holding GDP), β and γ. Nearby sits <b>adenylyl cyclase</b> (teal).'},
    {t: 'Epinephrine docks', d: 'An <b>epinephrine</b> molecule (gold) from the blood fits into a pocket between the helices. Helix 6 swings outward and opens a cleft on the inside of the cell.', cam: {pos: [-6, 18, 40], at: [0, 4, 0]}},
    {t: 'The G protein swaps GDP for GTP and splits', d: 'The opened receptor makes Gα let go of <b>GDP</b> and pick up <b>GTP</b> (green). Gα-GTP falls away from βγ and slides along the membrane to adenylyl cyclase. One receptor can switch on many G proteins: the first step of amplification.', cam: {pos: [6, -16, 55], at: [8, -6, 0]}},
    {t: 'cAMP pours out', d: 'Adenylyl cyclase turns ATP into <b>cyclic AMP</b> (mint). cAMP activates protein kinase A: in heart cells that opens calcium channels and speeds relaxation (faster, stronger beats, β1); in airway smooth muscle it relaxes (β2). Gα then splits its GTP and the signal switches off.', cam: {pos: [24, -10, 60], at: [16, -8, 0]}},
    {t: 'At the bedside', d: 'The same machinery serves dozens of hormones and drugs (about a third of all medicines act on G-protein-coupled receptors).', cl: '<b>Beta-blockers</b> (metoprolol, propranolol) sit in the pocket without switching the receptor on. <b>Albuterol</b> is a β2 agonist (bronchodilation, and it shifts K⁺ into cells), <b>dobutamine</b> mainly β1. Long exposure to agonists makes receptors withdraw (tolerance), one reason high-dose catecholamines lose effect in prolonged shock. Glucagon raises cAMP through its own receptor, which is why it helps in beta-blocker overdose.', cam: {pos: [-10, 20, 110], at: [6, -2, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, mem = K.membrane(100, 60, {th: 2.6, hole: (x, z) => (x * x + z * z < 30) || ((x - 24) ** 2 + z * z < 26)}); sc.add(mem);
    const hel = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, x = Math.cos(a) * 3.4, z = Math.sin(a) * 3.4, p = []; for (let y = -6; y <= 6; y += 1) p.push(V(x + Math.sin(y * 1.8 + i) * .5 + y * .06, y, z + Math.cos(y * 1.8 + i) * .5));
      const h = K.tube(p, 1.05, i === 5 ? 0x4a92f0 : 0x6ab0ff, {rough: .45}); h.userData.a = a; sc.add(h); hel.push(h); }
    const lig = K.blob(12, [1.4, 1, 1], 0xffc94a, {glow: 0x3a2a00, bead: .6}); sc.add(lig);
    const ga = K.blob(150, [4, 3.4, 3.4], 0xf07ab0), gb = K.blob(140, [3.8, 3, 3.6], 0x9a7af0), gg = K.blob(40, [2.2, 1.2, 1.4], 0x7af0d0); sc.add(ga, gb, gg);
    const gdp = K.ion(.9, 0xff9a4a), gtp = K.ion(1, 0x8dff6a); sc.add(gdp, gtp);
    const ac = K.blob(180, [4, 8, 4.4], 0x3ac0b0); ac.position.set(24, -3, 0); sc.add(ac);
    const camp = []; for (let i = 0; i < 24; i++) { const m = K.ion(.6, 0x9affd8); sc.add(m); camp.push(m); }
    K.label('β receptor (7 helices)', V(0, 9, 0)); K.label('Gα', () => ga.position.clone().add(V(0, 4, 0))); K.label('Gβγ', () => gb.position.clone().add(V(-2, -4, 0)));
    K.label('Adenylyl cyclase', V(24, 7, 0)); K.label('Epinephrine', () => lig.position.clone().add(V(0, 2, 0)), {when: s => s <= 1}); K.label('cAMP', V(28, -14, 4), {when: s => s === 3});
    K.label('Outside the cell', V(-34, 12, 0)); K.label('Cytoplasm', V(-34, -12, 0));
    return {update(t, step, lt) {
      mem.userData.wob(t);
      const dock = step >= 1 ? ease(step === 1 ? lt / 3 : 1) : 0, split = step >= 2 ? ease(step === 2 ? lt / 4 : 1) : 0, prod = step >= 3 ? 1 : 0;
      lig.position.lerpVectors(V(-6 + Math.sin(t) * 2, 20 + Math.sin(t * 1.3) * 2, 4), V(0, 3, 0), dock); lig.rotation.set(t, t * .7, 0);
      hel[5].position.set(Math.cos(hel[5].userData.a) * 1.6 * dock, 0, Math.sin(hel[5].userData.a) * 1.6 * dock); hel[5].rotation.z = -.15 * dock;
      const gaHome = V(0, -9, 1), gaAc = V(19, -8.5, 1);
      ga.position.lerpVectors(gaHome, gaAc, split); gb.position.set(-4.5, -9.5 - split * 2, -1); gg.position.set(-7, -6.5 - split * 2, 0);
      gdp.visible = split < .5; gdp.position.copy(ga.position).add(V(1.5, -2.8 - split * 8, 2)); gtp.visible = split > .3; gtp.position.copy(ga.position).add(V(1.5, -2.8, 2));
      camp.forEach((m, i) => { const u = ((t * .35 + i / camp.length) % 1); m.visible = prod > 0; m.position.set(24 + Math.cos(i * 2.4) * u * 18, -10 - u * 14, Math.sin(i * 2.4) * u * 14); });
    }};
  }},
];
const KSPD = [.35, .5, .18, 1, 1];
