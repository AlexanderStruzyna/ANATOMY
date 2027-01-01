// More scenes for the 🧬 3D molecules player: heart, nerves and brain, lungs, blood, vessels, gut, hormones, muscle,
// reproduction. Same format as mol3dscn.js; helpers come from mol3dscn2.js.
import {clamp, ease, TAU, COL, along, win, epi, rocker, channel, drug, hexa, water, cloud, vesicle, sevenTM} from './mol3dscn2.js?v=1223';

// a synapse: two membranes facing across a cleft (top: nerve terminal, bottom: the target cell)
function synapse(K, sc, o) {
  const top = K.membrane(92, 44, {th: 2.2, hole: o.top}); top.position.y = 16; sc.add(top);
  const bot = K.membrane(92, 44, {th: 2.2, hole: o.bot, out: 0xd9a84a}); bot.position.y = -16; sc.add(bot);
  return {top, bot, wob: t => { top.userData.wob(t); bot.userData.wob(t); }};
}
const holes = list => (x, z) => list.some(([hx, hz, r]) => (x - hx) ** 2 + (z - hz) ** 2 < r * r);

export const SCENES3 = [
// ------------------------------------------------------------------------------------------------ heart: calcium-induced calcium release
{id: 'cicr', title: 'Heart muscle: calcium-induced calcium release', scale: 'Scale: nanometers (the gap between the membranes is about 15 nm). Slowed about 100 times.', fog: .0055,
  cam: {pos: [0, 6, 112], at: [2, 2, 0]},
  steps: [
    {t: 'Where the beat starts inside the cell', d: 'Deep in a heart muscle cell, the outer membrane (a <b>T-tubule</b>, top) lies just above the <b>sarcoplasmic reticulum (SR)</b>, the cell\'s calcium store (bottom, full of Ca²⁺ held by calsequestrin).'},
    {t: 'The action potential opens L-type calcium channels', d: 'Depolarization opens <b>L-type Ca²⁺ channels</b> (blue). A small puff of Ca²⁺ enters: this is the plateau of the cardiac action potential.', cam: {pos: [-14, 14, 52], at: [-6, 8, 0]}, dur: 10},
    {t: 'That calcium opens the ryanodine receptor', d: 'The puff of Ca²⁺ opens the huge <b>ryanodine receptor (RyR2)</b> (orange) in the SR, which releases a flood of calcium (a calcium spark). The calcium binds <b>troponin C</b> on the filaments (to the right) and the cell contracts.', cam: {pos: [-4, -2, 66], at: [-4, -4, 0]}, dur: 12},
    {t: 'Relaxation: pumping calcium away', d: '<b>SERCA</b> (green) pumps calcium back into the SR; <b>phospholamban</b> (yellow) is its brake, released by epinephrine. The <b>Na⁺/Ca²⁺ exchanger</b> (purple) sends some out of the cell. Relaxation (diastole) needs energy too.', cam: {pos: [26, 4, 70], at: [22, 2, 0]}, dur: 12},
    {t: 'At the bedside', d: 'Most drugs that change contraction strength act on this loop.', cl: '<b>Verapamil and diltiazem</b> block L-type channels: slower rate, weaker squeeze (avoid in heart failure with reduced EF and in shock). <b>Epinephrine, dobutamine</b> and milrinone raise cAMP: more calcium in and faster SERCA (stronger beat, faster relaxation). <b>Digoxin</b> slows the exchanger indirectly so more calcium is stored. Leaky RyR2 causes <b>CPVT</b>. In skeletal muscle, RyR1 defects cause <b>malignant hyperthermia</b> (dantrolene).', cam: {pos: [0, 6, 124], at: [2, 2, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, top = K.membrane(92, 44, {th: 2.2, hole: holes([[-6, 0, 5], [22, 0, 8]])}); top.position.y = 18; sc.add(top);
    const sr = K.membrane(92, 44, {th: 2.2, hole: holes([[-6, 0, 9], [26, 0, 8]]), out: 0xd9a84a}); sr.position.y = -10; sc.add(sr);
    const ltc = channel(K, top, -6, 0, 0x5aa8ff, {col2: 0x7ac0ff});
    const ryr = channel(K, sr, -6, 0, 0xff9a5a, {k: 4, size: [3.6, 6, 3.6], rp: 4, n: 70, col2: 0xffb07a}); ryr.position.y = 2.5;
    const serca = rocker(K, sr, 26, 0, 0x7ae0a0, {size: [3, 7.8, 4]}), plb = K.blob(26, [1.4, 2.4, 1.4], 0xffd27a); plb.position.set(31, -6, 3); sc.add(plb);
    const ncx = rocker(K, top, 22, 0, 0xb48cff, {size: [3, 7.8, 4]});
    const csq = []; for (let i = 0; i < 16; i++) { const b = K.blob(24, [2, 1.6, 1.6], 0x8a6ad0); b.position.set(-40 + K.rnd() * 80, -22 - K.rnd() * 10, -16 + K.rnd() * 32); sc.add(b); csq.push(b); }
    // a piece of thin filament off to the right, lit when calcium arrives
    const fil = []; for (let i = 0; i < 24; i++) fil.push(V(36 + i * .0, 4 + Math.cos(i * .6) * 1.1, -20 + i * 1.8)); const thin = K.beads(fil, 1.05, 0xe06a9a); sc.add(thin);
    K.label('T-tubule membrane', V(-34, 23, 0)); K.label('SR (calcium store)', V(-34, -26, 0)); K.label('L-type Ca²⁺ channel', V(-6, 27, 0)); K.label('RyR2', V(-6, -1, 8)); K.label('SERCA', V(26, -18, 0), {when: s => s >= 3}); K.label('Phospholamban', V(32, -4, 4), {when: s => s >= 3});
    K.label('Na⁺/Ca²⁺ exchanger', V(22, 27, 0), {when: s => s >= 3}); K.label('Troponin on thin filament', V(36, 9, 0), {when: s => s >= 2});
    const ext = cloud(K, sc, 14, () => K.ion(1, COL.ca, {glowI: .35}), [-44, 44, 24, 42, -18, 18]);
    const trig = [...Array(6)].map(() => K.ion(1, COL.ca)), burst = [...Array(30)].map(() => K.ion(1, COL.ca)); [...trig, ...burst].forEach(m => sc.add(m));
    const dest = burst.map((_, i) => V(-30 + K.rnd() * 66, -4 + K.rnd() * 18, -16 + K.rnd() * 32)), src = burst.map(() => V(-6 + (K.rnd() - .5) * 20, -20 - K.rnd() * 10, (K.rnd() - .5) * 20));
    return {update(t, step, lt) {
      top.userData.wob(t); sr.userData.wob(t); ext.update(t);
      const P = 8, ph = step === 0 ? (t % P) / P : (t % P) / P;
      ltc.userData.set(win(ph, .02, .08) * (1 - win(ph, .4, .5))); ryr.userData.set(win(ph, .1, .16) * (1 - win(ph, .42, .52)) * .8);
      serca.userData.set(Math.sin(t * (ph > .45 ? 4 : 1.5))); ncx.userData.set(Math.sin(t * (ph > .45 ? 3 : 1)) * .8); plb.position.x = 31 + (ph > .45 ? 1.2 : 0);
      trig.forEach((m, i) => { m.position.copy(along([V(-10 + i * 1.6, 36, (i % 2) * 3), V(-6, 20, 0), V(-6, 14, 0), V(-8 + i * 1.2, 6, (i % 3) - 1)], win(ph, .02 + i * .01, .12))); m.visible = ph < .5; });
      const lit = ph > .16 && ph < .75; thin.material.emissive?.setHex(lit ? 0x401020 : 0);
      burst.forEach((m, i) => { const d = dest[i], back = i % 6 === 0;
        let p; if (ph < .14) p = src[i]; else if (ph < .42) p = along([src[i], V(-6, -10, 0), V(-6, -4, 0), d], win(ph, .14 + (i % 10) * .006, .42)); else if (ph < .55) p = d.clone().add(V(Math.sin(t * 3 + i) * .8, Math.cos(t * 2.5 + i), 0));
        else p = back ? along([d, V(22, 14, 0), V(22, 20, 0), V(22 + (i % 3), 34, 4)], win(ph, .55, .95)) : along([d, V(26, -6, 0), V(26, -10, 0), V(26 + (i % 5) * 2 - 4, -24, (i % 4) * 3 - 5)], win(ph, .55 + (i % 7) * .01, .95));
        m.position.copy(p); m.visible = !(back && ph > .93); });
    }};
  }},
// ------------------------------------------------------------------------------------------------ voltage-gated sodium channel
{id: 'nav', title: 'The voltage-gated sodium channel and the action potential', scale: 'Scale: nanometers. One opening lasts about 1 ms; slowed about 5,000 times.', fog: .006,
  cam: {pos: [0, 10, 82], at: [0, 0, 0]},
  steps: [
    {t: 'At rest: closed', d: 'The inside of a nerve or heart cell sits at about <b>−70 to −90 mV</b>. The <b>voltage-gated sodium channel</b> is closed. Its four <b>voltage sensors</b> (yellow, with + charges) are held down by the negative inside.'},
    {t: 'Depolarization: the sensors move and the gate opens', d: 'When the membrane depolarizes, the + charged sensors slide up and pull the <b>activation gate</b> open. Na⁺ rushes in down its gradient, driving the upstroke of the action potential (phase 0 in heart muscle).', cam: {pos: [-10, 4, 46], at: [0, 0, 0]}, dur: 11},
    {t: 'Inactivation: the ball plugs the pore', d: 'Within about a millisecond, a loop inside the cell (the <b>inactivation gate</b>, pink) swings into the pore and blocks it even though the membrane is still depolarized. The channel cannot reopen until the cell repolarizes: the <b>refractory period</b>.', cam: {pos: [6, -16, 42], at: [0, -4, 0]}, dur: 11},
    {t: 'Lidocaine blocks from the inside', d: '<b>Lidocaine</b> (magenta) enters from the inside when the channel opens and lodges in the pore, so the busier the channel, the more block (use dependence). The same idea works for local anesthetics on nerves and class I antiarrhythmics in the heart.', cam: {pos: [0, -8, 44], at: [0, -2, 0]}, dur: 12},
    {t: 'At the bedside', d: 'Many emergencies come down to this channel.', cl: '<b>Hyperkalemia</b> keeps the membrane partly depolarized, so many channels sit inactivated: wide QRS, slow conduction. <b>Calcium</b> stabilizes the membrane while you shift potassium. <b>Tricyclic overdose</b> blocks these channels (wide QRS): give <b>sodium bicarbonate</b>. <b>Local anesthetic toxicity</b> (seizures, arrhythmia): stop the drug, give <b>lipid emulsion</b>. Flecainide is a strong blocker; avoid it after a heart attack.', cam: {pos: [0, 10, 90], at: [0, 0, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, mem = K.membrane(80, 50, {th: 2.3, hole: (x, z) => x * x + z * z < 120}); sc.add(mem);
    const ch = channel(K, mem, 0, 0, 0x5aa8ff, {k: 4, size: [2.8, 6.2, 2.8], rp: 3.3, n: 70, col2: 0x4f8fe6, widen: 1.1});
    const sens = [...Array(4)].map((_, i) => { const a = i / 4 * TAU + .4 + Math.PI / 4, g = new T.Group(), b = K.blob(30, [1.4, 3.4, 1.4], 0xffd27a); g.add(b); for (let k = 0; k < 3; k++) { const p = K.ion(.36, 0xffffff, {glow: 0xffffff, glowI: .8}); p.position.set(1.2, -1.6 + k * 1.6, 0); g.add(p); } g.userData.a = a; g.position.set(Math.cos(a) * 8, 0, Math.sin(a) * 8); g.rotation.y = -a; sc.add(g); return g; });
    const ball = K.blob(22, [1.5, 1.4, 1.4], 0xff7ab0); sc.add(ball); let tether = null;
    const lido = drug(K, .9); sc.add(lido);
    let mv = 0;
    K.label(() => mv > 0 ? `Inside +${Math.round(mv)} mV` : `Inside ${Math.round(mv)} mV`, V(-26, -12, 0)); K.label('Outside: Na⁺ high', V(-26, 16, 0)); K.label('Na⁺ channel', V(0, 10, 0)); K.label('Voltage sensors', V(8, 6, 6), {when: s => s <= 1});
    K.label('Inactivation gate', () => ball.position.clone().add(V(0, -2, 0)), {when: s => s === 2}); K.label('Lidocaine', () => lido.position.clone().add(V(0, -2.5, 0)), {when: s => s >= 3});
    const out = cloud(K, sc, 34, () => K.ion(1.05, COL.na, {glowI: .3}), [-36, 36, 7, 26, -22, 22]);
    const inK = cloud(K, sc, 16, () => K.ion(1.3, COL.k, {glowI: .3}), [-36, 36, -26, -8, -22, 22]);
    const flow = [...Array(10)].map(() => K.ion(1.05, COL.na)); flow.forEach(m => sc.add(m));
    return {update(t, step, lt) {
      mem.userData.wob(t); out.update(t); inK.update(t);
      const P = 7, ph = step === 0 ? 0 : (t % P) / P, blk = step >= 3 && (step > 3 || lt > 3);
      const up = win(ph, .1, .18) * (1 - win(ph, .6, .72)), open = blk ? 0 : win(ph, .16, .22) * (1 - win(ph, .34, .4)), inact = win(ph, .36, .44) * (1 - win(ph, .82, .95));
      sens.forEach(g => { g.position.y = up * 2.4; g.rotation.z = up * .25; });
      ch.userData.set(blk ? win(ph, .16, .22) * (1 - win(ph, .6, .7)) : open + inact * .5);
      mv = step === 0 ? -80 : -80 + 110 * win(ph, .16, .24) * (blk ? .25 : 1) - 110 * win(ph, .5, .72) * (blk ? .25 : 1);
      const bp = V(6, -11, 3).lerp(V(0, -5, 0), inact); ball.position.copy(bp);
      if (tether) { sc.remove(tether); tether.geometry.dispose(); } tether = K.tube([V(3.5, -3.5, 2.5), V(6, -8, 4), bp], .35, 0xff7ab0); sc.add(tether);
      lido.visible = step >= 3; lido.position.copy(V(-6, -22, 4).lerp(V(0, -1, 0), step >= 3 ? win(lt, .5, 3) : 0)); lido.rotation.y = t * .4;
      flow.forEach((m, i) => { const u = clamp((ph - .18 - i * .012) / .2); m.visible = !blk && u > 0 && u < 1; m.position.copy(along([V(Math.cos(i * 2.3) * 8, 14, Math.sin(i * 2.3) * 8), V(0, 4, 0), V(0, -4, 0), V(Math.cos(i * 1.7) * 12, -20, Math.sin(i * 1.7) * 12)], u)); });
    }};
  }},
// ------------------------------------------------------------------------------------------------ hemoglobin
{id: 'hgb', title: 'Hemoglobin loading and unloading oxygen', scale: 'Scale: nanometers (hemoglobin is about 6.5 nm across). Slowed a great deal.', fog: .006,
  cam: {pos: [10, 8, 62], at: [0, 0, 0]},
  steps: [
    {t: 'Four chains, four hemes', d: 'Hemoglobin is <b>two α</b> (red) and <b>two β</b> (pink) globin chains, each holding a <b>heme</b> with an iron atom (Fe²⁺) that can carry one O₂. In the tissues it sits in the tense <b>T state</b>, with <b>2,3-BPG</b> (yellow) wedged between the β chains.'},
    {t: 'In the lungs: cooperative loading', d: 'The first O₂ binds slowly. Each one that binds pulls the iron into the heme plane and makes the next bind more easily, until the molecule <b>rotates 15° into the relaxed R state</b> and BPG falls out. That cooperation is why the oxygen dissociation curve is S-shaped.', cam: {pos: [-8, 12, 46], at: [0, 0, 0]}, dur: 12},
    {t: 'In the tissues: letting go', d: 'Where tissue is working, <b>CO₂, acid (H⁺), heat and BPG</b> push hemoglobin back to the T state, so it releases O₂ where it is needed: the <b>Bohr effect</b>, a right shift of the curve.', cam: {pos: [14, -4, 50], at: [0, 0, 0]}, dur: 12},
    {t: 'Carbon monoxide', d: '<b>CO</b> (black and red) binds heme about <b>200 to 250 times</b> more tightly than oxygen and also stops the other hemes from letting go (left shift). Blood looks cherry red and the <b>pulse oximeter reads falsely normal</b>.', cam: {pos: [-10, 6, 44], at: [0, 0, 0]}, dur: 12},
    {t: 'At the bedside', d: 'Oxygen content depends on hemoglobin amount, not just saturation.', cl: 'For suspected <b>CO poisoning</b>, check a <b>co-oximetry</b> COHb level and give <b>100% oxygen</b> (hyperbaric in severe cases). <b>Methemoglobin</b> (Fe³⁺, from dapsone, benzocaine, nitrates) cannot carry O₂; SpO₂ sits near 85%; treat with <b>methylene blue</b>. In <b>sickle cell disease</b>, deoxygenated HbS chains stick together into long fibers. Severe <b>anemia</b> lowers delivery even when SpO₂ is 100%.', cam: {pos: [10, 8, 66], at: [0, 0, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, D1 = new T.Group(), D2 = new T.Group(); sc.add(D1, D2);
    const sub = (g, x, y, z, col) => { const b = K.blob(130, [5.2, 4.8, 4.6], col); b.position.set(x, y, z); g.add(b);
      const out = V(x, y, z).normalize(), heme = new T.Group(), disc = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, .35, 16), K.mat(0x5a1a40, {rough: .35, coat: .8})), fe = K.ion(.5, 0xffa040);
      heme.add(disc, fe); heme.position.copy(out.clone().multiplyScalar(4.4)); heme.lookAt(out.clone().multiplyScalar(10)); disc.rotation.x = Math.PI / 2; b.add(heme); return {b, heme, disc}; };
    const S = [sub(D1, -5, 3.2, 3.5, 0xe0505a), sub(D1, 5, -3.2, 3.5, 0xf0a0b8), sub(D2, 5, 3.2, -3.5, 0xe0505a), sub(D2, -5, -3.2, -3.5, 0xf0a0b8)];
    const bpg = K.blob(18, [1.6, .9, 1.1], 0xffe08a, {glow: 0x302000}); sc.add(bpg);
    const o2 = S.map(() => { const g = new T.Group(), a = K.ion(.55, 0xff4848), b = K.ion(.55, 0xff4848); a.position.x = -.5; b.position.x = .5; g.add(a, b); sc.add(g); return g; });
    const co = S.map(() => { const g = new T.Group(), a = K.ion(.5, 0x303030, {glow: 0x000000}), b = K.ion(.5, 0xff4848); a.position.x = -.45; b.position.x = .45; g.add(a, b); sc.add(g); return g; });
    const hs = [...Array(8)].map(() => K.ion(.5, COL.h)); hs.forEach(m => sc.add(m));
    K.label('α chain', V(-8, 9, 4)); K.label('β chain', V(9, -8, 4)); K.label('2,3-BPG', () => bpg.position.clone().add(V(0, 1.6, 0)), {when: s => s <= 2}); K.label('O₂', () => o2[0].position.clone().add(V(0, 1.2, 0)), {when: s => s === 1 || s === 2});
    K.label(() => `O₂ bound: ${occ.toFixed(0)} of 4`, V(0, 16, 0), {when: s => s >= 1 && s <= 2}); K.label('CO', () => co[0].position.clone().add(V(0, 1.2, 0)), {when: s => s === 3}); K.label('H⁺ and CO₂', V(14, 8, 8), {when: s => s === 2});
    let occ = 0, r = 0; const wp = V(), far = S.map((_, i) => V(Math.cos(i * 1.7) * 26, Math.sin(i * 2.3) * 16, Math.sin(i * 1.1) * 20));
    const deoxy = new T.Color(0x5a1a40), oxy = new T.Color(0xff2a3a), cherry = new T.Color(0xff3050);
    return {update(t, step, lt) {
      // when each heme is occupied (0..1)
      let f = [0, 0, 0, 0];
      if (step === 1) { const tt = (lt % 14); f = [win(tt, 1, 3.5), win(tt, 4, 5.5), win(tt, 5.8, 6.6), win(tt, 6.8, 7.4)]; }
      else if (step === 2) { const tt = (lt % 12); f = [1 - win(tt, 2, 3.5), 1 - win(tt, 3.6, 4.6), 1 - win(tt, 4.8, 5.6), 1 - win(tt, 5.8, 6.6)].map(v => tt > 10 ? win(tt, 10, 12) : v); }
      else if (step >= 4) { const tt = (t % 16); f = tt < 8 ? [win(tt, 1, 2.5), win(tt, 2.8, 3.6), win(tt, 3.8, 4.3), win(tt, 4.5, 5)] : [1 - win(tt, 9, 10), 1 - win(tt, 10.2, 11), 1 - win(tt, 11.2, 11.8), 1 - win(tt, 12, 12.5)]; }
      const isCO = step === 3; occ = f.reduce((a, b) => a + b, 0);
      const tgtR = isCO ? 1 : clamp((occ - 1.2) / 1.6); r += (tgtR - r) * .06;
      D1.rotation.z = .13 * r; D2.rotation.z = -.13 * r; D1.rotation.y = Math.sin(t * .3) * .05; D2.rotation.y = Math.sin(t * .3) * .05;
      bpg.position.set(0, -1 - r * 14, r * 8); bpg.visible = r < .9;
      S.forEach((s, i) => { s.heme.getWorldPosition(wp);
        const k = isCO ? win(lt, .5 + i * .6, 2 + i * .6) : f[i];
        o2[i].visible = !isCO && k > 0; o2[i].position.copy(far[i].clone().lerp(wp.clone().add(wp.clone().normalize().multiplyScalar(.9)), k)); o2[i].rotation.set(t + i, t * .7, 0);
        co[i].visible = isCO; co[i].position.copy(far[i].clone().lerp(wp.clone().add(wp.clone().normalize().multiplyScalar(.9)), k)); co[i].lookAt(wp);
        s.disc.material.color.copy(deoxy).lerp(isCO ? cherry : oxy, k); });
      hs.forEach((m, i) => { m.visible = step === 2; const a = i / 8 * TAU + t * .2; m.position.set(Math.cos(a) * (14 + Math.sin(t + i) * 3), Math.sin(a * 1.3) * 9, Math.sin(a) * 14); });
    }};
  }},
// ------------------------------------------------------------------------------------------------ surfactant
{id: 'surfactant', title: 'Surfactant keeping the alveoli open', scale: 'Scale: nanometers (lipid molecules about 3 nm long). One breath slowed to 5 seconds.', fog: .005,
  cam: {pos: [0, 30, 86], at: [0, 0, 0]},
  steps: [
    {t: 'A thin layer of water lines every alveolus', d: 'The inside of each alveolus is coated with a very thin film of water. Water molecules pull on each other (<b>surface tension</b>), which tries to shrink the alveolus like a soap bubble.'},
    {t: 'Type II cells make surfactant', d: '<b>Type II alveolar cells</b> (pink) pack surfactant into layered <b>lamellar bodies</b> and release them into the lining fluid, where they unroll into a film.', cam: {pos: [34, -2, 60], at: [22, -8, 0]}, dur: 12},
    {t: 'The film tightens as you breathe out', d: '<b>Surfactant</b> (mostly dipalmitoyl-phosphatidylcholine plus surfactant proteins) sits at the air-water surface, heads in the water and tails in the air. As the alveolus shrinks on expiration, the film packs tighter and surface tension falls toward zero, so <b>small alveoli do not collapse</b> into big ones (Laplace: P = 2T / r).', cam: {pos: [-10, 14, 50], at: [0, 2, 0]}, dur: 12},
    {t: 'Without surfactant', d: 'Too little surfactant (<b>premature babies</b>) or surfactant washed out and inactivated by protein-rich edema (<b>ARDS</b>, drowning): surface tension stays high, alveoli collapse at the end of every breath (<b>atelectasis</b>) and the lungs become stiff.', cam: {pos: [0, 26, 70], at: [0, 0, 0]}, dur: 12},
    {t: 'At the bedside', d: 'Surfactant explains why collapsed lungs are hard to reopen and easy to keep open.', cl: 'Before an expected preterm birth, <b>antenatal corticosteroids</b> speed up surfactant production. Premature infants can be given surfactant (poractant, beractant) down the <b>endotracheal tube</b>. In ARDS, <b>PEEP</b> keeps alveoli from collapsing at end-expiration, and low tidal volumes protect the remaining surfactant.', cam: {pos: [0, 30, 92], at: [0, 0, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, NX = 26, NZ = 14, N = NX * NZ;
    const wat = new T.Mesh(new T.BoxGeometry(80, 7, 46), K.mat(0x2f6aa8, {op: .4, rough: .2, coat: .9})); wat.position.y = -3.6; sc.add(wat);
    const wall = K.membrane(84, 48, {th: 2, out: 0xe0a0a0, in: 0xd08890}); wall.position.y = -12; sc.add(wall);
    const t2 = K.blob(160, [14, 7, 12], 0xe8a0b8); t2.position.set(24, -18, 0); sc.add(t2);
    const lam = [0, 1].map(k => { const g = new T.Group(); for (let i = 0; i < 4; i++) g.add(new T.Mesh(new T.SphereGeometry(3.4 - i * .75, 24, 16), K.mat([0xffe0a0, 0xffc870, 0xffe0a0, 0xffb050][i], {op: .45 + i * .12, rough: .5, side: T.DoubleSide}))); sc.add(g); return g; });
    const hIM = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), K.mat(0xd9c8ff, {rough: .4}), N), tIM = new T.InstancedMesh(new T.CylinderGeometry(.22, .22, 2.6, 6), K.mat(0xffe08a, {rough: .5}), N * 2); sc.add(hIM, tIM);
    const base = []; for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) base.push([-38 + i * 3 + (k % 2) * 1.5, -20 + k * 3.1, K.rnd()]);
    const o2 = cloud(K, sc, 10, () => { const g = new T.Group(), a = K.ion(.55, 0xff6060), b = K.ion(.55, 0xff6060); a.position.x = -.5; b.position.x = .5; g.add(a, b); return g; }, [-36, 36, 8, 26, -18, 18], 2);
    K.label('Air in the alveolus', V(-28, 22, 0)); K.label('Surfactant film', V(-10, 4, 18)); K.label('Lining fluid (water)', V(30, -4, 22)); K.label('Type II cell', V(24, -10, 12), {when: s => s === 1});
    K.label('Lamellar body', () => lam[0].position.clone().add(V(0, 4, 0)), {when: s => s === 1}); K.label(() => `Surface tension: ${tension}`, V(0, 16, 0), {when: s => s >= 2 && s <= 3});
    const m4 = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), one = V(1, 1, 1), hs = V(.75, .75, .75), zero = V(0, 0, 0); let tension = 'low', have = 1;
    return {update(t, step, lt) {
      wall.userData.wob(t); o2.update(t);
      const without = step === 3; have += ((without ? .14 : 1) - have) * .05;
      const br = .5 - .5 * Math.cos(t / 5 * TAU), c = 1 - br * (without ? .5 : .22);   // c: how much the surface has shrunk
      tension = without ? (br > .5 ? 'very high' : 'high') : (br > .5 ? 'near zero' : 'low');
      [wat, wall].forEach(o => o.scale.set(c, 1, c)); t2.position.x = 24 * c; wat.position.y = -3.6 - (without ? br * 3 : 0);
      let n = 0; base.forEach(([x, z, rr], i) => { const on = rr < have; const px = x * c, pz = z * c, tilt = (1 - c) * (without ? 0 : 1.2);
        q.setFromEuler(new T.Euler((rr - .5) * .3 + Math.sin(t + i) * .08, 0, (rr - .5) * .3 + tilt * (rr - .5)));
        m4.compose(V(px, on ? 0 : -50, pz), q2.identity(), on ? hs : zero); hIM.setMatrixAt(i, m4);
        for (let s = 0; s < 2; s++) { m4.compose(V(px + (s - .5) * .7, on ? 2 : -50, pz), q, on ? one : zero); tIM.setMatrixAt(i * 2 + s, m4); } n++; });
      hIM.instanceMatrix.needsUpdate = true; tIM.instanceMatrix.needsUpdate = true;
      lam.forEach((g, k) => { const u = ((t * .08 + k * .5) % 1); g.position.copy(along([V(20 + k * 6, -16, -4 + k * 6), V(18 + k * 6, -9, -2 + k * 4), V(14 + k * 8, -3, k * 4)], win(u, 0, .6))); g.scale.setScalar(Math.max(.01, 1 - win(u, .6, .95))); g.visible = step === 1 || step === 2 || step >= 4; });
    }};
  }},
// ------------------------------------------------------------------------------------------------ glutamate synapse
{id: 'nmda', title: 'A glutamate synapse: AMPA and NMDA receptors', scale: 'Scale: nanometers (the cleft is about 20 nm wide). Slowed about 1,000 times.', fog: .0055,
  cam: {pos: [0, 6, 110], at: [0, 0, 0]},
  steps: [
    {t: 'The nerve terminal fires', d: 'An action potential reaches the terminal (top) and opens <b>voltage-gated Ca²⁺ channels</b>. Calcium triggers the <b>SNARE</b> proteins to zip a vesicle into the membrane, spilling <b>glutamate</b> (green) into the cleft.', dur: 10},
    {t: 'AMPA receptors open first', d: 'Glutamate opens <b>AMPA receptors</b> (teal) on the next neuron. Na⁺ flows in and depolarizes it.', cam: {pos: [-18, -8, 54], at: [-14, -12, 0]}, dur: 11},
    {t: 'NMDA receptors need two keys', d: 'The <b>NMDA receptor</b> (blue) needs glutamate <i>and</i> a depolarized membrane, which pops out the <b>Mg²⁺</b> plug. Then Ca²⁺ and Na⁺ pour in. This calcium signal strengthens the synapse: the basis of <b>learning and memory</b>.', cam: {pos: [12, -6, 52], at: [8, -12, 0]}, dur: 12},
    {t: 'Cleanup', d: 'Glutamate is pulled out of the cleft by <b>transporters (EAAT)</b>, mostly on astrocytes (right), and the receptors close. Without fast cleanup neurons are overexcited.', cam: {pos: [28, 4, 70], at: [30, 0, 0]}, dur: 11},
    {t: 'At the bedside', d: 'Too much glutamate kills neurons; blocking NMDA changes consciousness.', cl: 'In <b>stroke</b>, energy failure stops glutamate cleanup: NMDA receptors flood neurons with calcium (<b>excitotoxicity</b>) and the penumbra dies over hours, one reason time matters. <b>Ketamine</b> (magenta) plugs the open NMDA pore: dissociative anesthesia, analgesia, and help in refractory status epilepticus. <b>Memantine</b> blocks it gently in Alzheimer disease. Prolonged <b>seizures</b> are glutamate-driven too.', cam: {pos: [0, 6, 116], at: [0, 0, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, S = synapse(K, sc, {top: holes([[6, 0, 5], [-8, 0, 6]]), bot: holes([[-14, 0, 6], [8, 0, 6]])});
    const cav = channel(K, S.top, 6, 0, 0xc8ff4a, {n: 35, size: [1.8, 5, 1.8], rp: 2.2}), ampa = channel(K, S.bot, -14, 0, 0x5fe0d0, {size: [2.2, 6, 2.2], col2: 0x7ff0e0}), nmda = channel(K, S.bot, 8, 0, 0x5aa8ff, {size: [2.4, 6.6, 2.4], col2: 0x7ac0ff});
    ampa.position.y = 2; nmda.position.y = 2.5;
    const astro = K.membrane(30, 40, {th: 2, out: 0xb0c8e0, in: 0xa0b8d0}); astro.rotation.z = Math.PI / 2; astro.position.set(38, 0, 0); sc.add(astro); const eaat = rocker(K, astro, 0, 0, 0xffb07a, {size: [2.6, 5, 3.4]});
    const ves = [V(-8, 25, 0), V(-22, 30, -6), V(-30, 26, 6), V(14, 30, -5)].map(p => { const g = vesicle(K, 4, 0xe8d0a0); g.position.copy(p); g.userData.home = p; sc.add(g); return g; });
    let snare = null; const glu = [...Array(14)].map(() => K.ion(.6, 0x8dff6a)); glu.forEach(m => sc.add(m));
    const mg = K.ion(1, COL.mg); sc.add(mg); const ket = drug(K, .9); sc.add(ket);
    const cas = [...Array(4)].map(() => K.ion(1, COL.ca)), nas = [...Array(6)].map(() => K.ion(1.05, COL.na)), nca = [...Array(6)].map((_, i) => K.ion(1, i % 2 ? COL.na : COL.ca)); [...cas, ...nas, ...nca].forEach(m => sc.add(m));
    K.label('Nerve terminal', V(-32, 38, 0)); K.label('Next neuron', V(-32, -30, 0)); K.label('Ca²⁺ channel', V(6, 24, 6), {when: s => s === 0}); K.label('Vesicle', V(-22, 36, -6), {when: s => s === 0});
    K.label('AMPA receptor', V(-14, -8, 6), {when: s => s >= 1}); K.label('NMDA receptor', V(8, -7, 6), {when: s => s >= 1}); K.label('Mg²⁺ plug', () => mg.position.clone().add(V(0, -1.5, 0)), {when: s => s === 2}); K.label('Astrocyte EAAT', V(38, 8, 0), {when: s => s >= 3}); K.label('Ketamine', () => ket.position.clone().add(V(0, -2.2, 0)), {when: s => s >= 4});
    const gtgt = glu.map((_, i) => i < 4 ? V(-14 + (i % 2 ? 2 : -2), -10, (i < 2 ? 2 : -2)) : i < 8 ? V(8 + (i % 2 ? 2.4 : -2.4), -9.5, (i < 6 ? 2 : -2)) : V(-20 + K.rnd() * 40, -6 + K.rnd() * 14, -16 + K.rnd() * 32));
    return {update(t, step, lt) {
      S.wob(t); astro.userData.wob(t);
      const P = 9, ph = (t % P) / P, ketOn = step >= 4;
      cav.userData.set(win(ph, 0, .05) * (1 - win(ph, .15, .2)));
      cas.forEach((m, i) => { m.visible = ph < .2; m.position.copy(along([V(4 + i * 1.5, 6, (i % 2) * 3), V(6, 14, 0), V(6, 20, 0), V(2 + i, 25, 0)], win(ph, .01 + i * .01, .12))); });
      // vesicle fusion
      const fu = win(ph, .1, .2), back = win(ph, .9, 1); ves[0].position.copy(V(-8, 25, 0).lerp(V(-8, 19.5, 0), fu * (1 - back))); ves[0].scale.setScalar(Math.max(.01, 1 - win(ph, .18, .26) + back)); ves.slice(1).forEach((g, i) => g.position.copy(g.userData.home.clone().add(V(Math.sin(t + i) * .6, Math.cos(t * .8 + i) * .5, 0))));
      if (snare) { sc.remove(snare); snare.geometry.dispose(); } snare = K.tube([V(-11, 18, 0), V(-11, 21 - fu * 2, 1), ves[0].position.clone().add(V(-3, -1, 0))], .3, 0xff9a5a); snare.visible = ph < .26; sc.add(snare);
      glu.forEach((m, i) => { const out = i >= 8 || ph > .6, st = V(-8, 18, 0); m.visible = ph > .2 && ph < .98;
        m.position.copy(ph < .4 ? st.clone().lerp(gtgt[i], win(ph, .2, .4)) : ph < .6 ? gtgt[i].clone().add(V(Math.sin(t * 3 + i) * .2, 0, 0)) : gtgt[i].clone().lerp(V(36, -2 + (i % 5) * 2, -4 + (i % 3) * 3), win(ph, .6 + (i % 4) * .03, .92))); void out; });
      const aO = win(ph, .3, .36) * (1 - win(ph, .62, .7)), nO = win(ph, .38, .44) * (1 - win(ph, .7, .78)); ampa.userData.set(aO); nmda.userData.set(nO); eaat.userData.set(Math.sin(t * 3) * .8);
      mg.position.copy(V(8, -14.5, 0).lerp(V(14, -4, 6), win(ph, .38, .44) * (1 - win(ph, .85, .95)))); ket.visible = ketOn; ket.position.copy(V(4, -4, 8).lerp(V(8, -14, 0), ketOn ? win(lt, .5, 3) : 0));
      nas.forEach((m, i) => { const u = clamp((ph - .34 - i * .02) / .25); m.visible = u > 0 && u < 1; m.position.copy(along([V(-18 + i * 1.6, 2, (i % 2) * 4 - 2), V(-14, -8, 0), V(-14, -20, 0), V(-16 + i * 2, -34, (i % 3) * 3 - 3)], u)); });
      nca.forEach((m, i) => { const u = clamp((ph - .44 - i * .02) / .25); m.visible = !ketOn && u > 0 && u < 1; m.position.copy(along([V(4 + i * 1.6, 2, (i % 2) * 4 - 2), V(8, -8, 0), V(8, -20, 0), V(6 + i * 2, -34, (i % 3) * 3 - 3)], u)); });
    }};
  }},
// ------------------------------------------------------------------------------------------------ neuromuscular junction
{id: 'nmj', title: 'The neuromuscular junction, paralytics and reversal', scale: 'Scale: nanometers (the cleft is about 50 nm wide, drawn narrower). Slowed about 1,000 times.', fog: .0055,
  cam: {pos: [0, 6, 110], at: [0, 0, 0]},
  steps: [
    {t: 'The motor nerve releases acetylcholine', d: 'The nerve impulse opens Ca²⁺ channels in the motor nerve terminal (top), and vesicles release <b>acetylcholine (ACh)</b> (mint) into the cleft above the muscle end plate.', dur: 10},
    {t: 'Two ACh open each nicotinic receptor', d: 'Each <b>nicotinic receptor</b> (orange, five subunits) needs <b>two ACh</b> to open. Na⁺ rushes in, producing the end-plate potential that fires the muscle action potential.', cam: {pos: [-6, -4, 52], at: [0, -10, 0]}, dur: 11},
    {t: 'Acetylcholinesterase ends the signal', d: '<b>Acetylcholinesterase</b> (green) anchored in the cleft splits ACh into acetate and choline in under a millisecond, so each nerve impulse gives just one twitch.', cam: {pos: [10, 2, 56], at: [8, -4, 0]}, dur: 11},
    {t: 'Rocuronium blocks the receptor', d: '<b>Rocuronium</b> (magenta), a nondepolarizing paralytic, sits in the ACh binding sites without opening the channel. ACh is released but nothing happens: <b>flaccid paralysis</b>.', cam: {pos: [0, 0, 66], at: [0, -10, 0]}, dur: 11},
    {t: 'Reversal: sugammadex and neostigmine', d: '<b>Sugammadex</b> (clear rings) wraps each rocuronium molecule and pulls it off the receptor. <b>Neostigmine</b> instead blocks acetylcholinesterase so ACh builds up and outcompetes the drug (give glycopyrrolate with it).', cl: '<b>Succinylcholine</b> opens the receptor and keeps it open (depolarizing block): avoid in burns, crush injury, denervation or prolonged immobility (dangerous <b>hyperkalemia</b>) and in malignant hyperthermia risk. Paralytics have <b>no sedation</b>: always sedate first. <b>Myasthenia gravis</b> antibodies destroy receptors (pyridostigmine). <b>Organophosphates</b> block acetylcholinesterase (atropine and pralidoxime).', cam: {pos: [0, 6, 110], at: [0, 0, 0]}, dur: 14},
  ],
  build(K, sc) {
    const {T, V} = K, XR = [-18, 0, 18], S = synapse(K, sc, {top: holes([[-30, 0, 4]]), bot: holes(XR.map(x => [x, 0, 6]))});
    const cav = channel(K, S.top, -30, 0, 0xc8ff4a, {n: 35, size: [1.8, 5, 1.8], rp: 2.2});
    const rec = XR.map(x => { const c = channel(K, S.bot, x, 0, 0xff9a5a, {k: 5, size: [1.8, 7, 1.8], rp: 2.7, n: 40, col2: 0xffb57a}); c.position.y = 3; return c; });
    const ache = [-8, 9, 28].map((x, i) => { const b = K.blob(70, [3.4, 2.6, 2.6], 0x7ae0a0); b.position.set(x, -3, (i - 1) * 6); sc.add(b); sc.add(K.tube([V(x, -5, (i - 1) * 6), V(x + 1, -10, (i - 1) * 6), V(x, -14, (i - 1) * 6)], .35, 0xcfc4ff)); return b; });
    const ves = [V(-10, 25, 0), V(-24, 30, -6), V(8, 28, 5), V(22, 30, -4)].map(p => { const g = vesicle(K, 4, 0xe8d0a0); g.position.copy(p); g.userData.home = p; sc.add(g); return g; });
    const ach = [...Array(16)].map(() => K.ion(.6, 0x8dffd0)); ach.forEach(m => sc.add(m));
    const roc = XR.flatMap(x => [V(x - 2.3, -9, 2), V(x + 2.3, -9, -2)]).map(p => { const d = drug(K, .8); d.userData.p = p; sc.add(d); return d; });
    const sug = roc.map(() => { const m = new T.Mesh(new T.TorusGeometry(1.5, .6, 10, 20), K.mat(0xc8fff0, {op: .55, rough: .2, coat: 1})); sc.add(m); return m; });
    const nas = [...Array(9)].map(() => K.ion(1.05, COL.na)); nas.forEach(m => sc.add(m));
    K.label('Motor nerve terminal', V(-32, 38, 0)); K.label('Muscle end plate', V(-32, -30, 0)); K.label('Nicotinic ACh receptor', V(0, -4, 8), {when: s => s <= 1 || s === 3}); K.label('Acetylcholinesterase', V(9, 0, 4), {when: s => s === 2});
    K.label('Rocuronium', () => roc[2].position.clone().add(V(0, 2.2, 0)), {when: s => s >= 3}); K.label('Sugammadex', () => sug[3].position.clone().add(V(0, 2.4, 0)), {when: s => s === 4}); K.label('ACh', () => ach[0].position.clone().add(V(0, 1.2, 0)), {when: s => s <= 1});
    const site = i => V(XR[i >> 1] + (i % 2 ? 2.3 : -2.3), -9, i % 2 ? -2 : 2);
    return {update(t, step, lt) {
      S.wob(t); const P = 8, ph = (t % P) / P;
      // paralytic present? reversal pulls it away over the step
      const rocOn = step === 3 ? win(lt, .3, 3) : step === 4 ? 1 : 0, rev = step === 4 ? win(lt, 2, 8) : 0, blocked = rocOn > .5 && rev < .7;
      cav.userData.set(win(ph, 0, .05) * (1 - win(ph, .15, .2)));
      const fu = win(ph, .1, .2), back = win(ph, .9, 1); ves[0].position.copy(V(-10, 25, 0).lerp(V(-10, 19.5, 0), fu * (1 - back))); ves[0].scale.setScalar(Math.max(.01, 1 - win(ph, .18, .26) + back));
      ves.slice(1).forEach((g, i) => g.position.copy(g.userData.home.clone().add(V(Math.sin(t + i) * .6, Math.cos(t * .8 + i) * .5, 0))));
      ach.forEach((m, i) => { const st = V(-10, 18, 0), bind = i < 6, tgt = bind ? site(i) : ache[i % 3].position.clone().add(V(0, 2.6, 0)), en = ache[i % 3].position.clone().add(V(0, 2.6, 0));
        const bounce = bind && blocked; m.visible = ph > .2 && ph < .9;
        m.position.copy(ph < .38 ? st.clone().lerp(bounce ? tgt.clone().add(V(0, 5, 0)) : tgt, win(ph, .2, .38)) : (!bind || ph > .62) ? (bind ? tgt.clone().lerp(en, win(ph, .62, .78)) : tgt) : tgt);
        const split = bind ? ph > .78 : ph > .45; m.scale.setScalar(split ? .6 : 1); m.material.emissive?.setHex(split ? 0x103020 : 0x8dffd0); });
      const open = blocked ? 0 : win(ph, .36, .42) * (1 - win(ph, .62, .7)); rec.forEach(c => c.userData.set(open * .8));
      nas.forEach((m, i) => { const x = XR[i % 3], u = clamp((ph - .4 - (i / 3 | 0) * .03) / .22); m.visible = open > .1 && u > 0 && u < 1; m.position.copy(along([V(x + 3, 2, 3), V(x, -6, 0), V(x, -18, 0), V(x - 3, -32, 2)], u)); });
      roc.forEach((d, i) => { const p = d.userData.p, far = V(-40 + i * 12, 8, 14); d.visible = rocOn > 0; d.position.copy(far.clone().lerp(p, rocOn).lerp(V(-30 + i * 14, 12, 16), win(rev, 0, 1))); d.rotation.y = t * .3;
        const s = sug[i]; s.visible = step === 4; s.position.copy(V(-30 + i * 14, 14, 18).lerp(p, win(lt, 0, 2)).lerp(V(-30 + i * 14, 12, 16), win(rev, 0, 1))); s.lookAt(s.position.clone().add(V(0, 1, 0))); });
    }};
  }},
// ------------------------------------------------------------------------------------------------ nitric oxide
{id: 'no', title: 'Nitric oxide: how vessels relax (nitroglycerin, sildenafil)', scale: 'Scale: nanometers (cells far apart squeezed together). Slowed a great deal.', fog: .0055,
  cam: {pos: [0, 4, 112], at: [0, 0, 0]},
  steps: [
    {t: 'The endothelium senses flow', d: 'Blood flowing over the <b>endothelial cell</b> (top), plus acetylcholine, bradykinin or histamine, raises its calcium. Calcium-calmodulin switches on <b>endothelial nitric oxide synthase (eNOS)</b>, which makes <b>NO</b> from the amino acid arginine.'},
    {t: 'NO diffuses into the smooth muscle', d: 'NO is a small gas: it crosses membranes freely and reaches the <b>smooth muscle cell</b> below within milliseconds. It lasts only seconds, so it acts locally.', cam: {pos: [-14, 0, 64], at: [-8, 0, 0]}, dur: 11},
    {t: 'cGMP relaxes the muscle', d: 'NO binds the heme in <b>soluble guanylyl cyclase</b> (green), which makes <b>cGMP</b>. cGMP lowers calcium and activates myosin light chain phosphatase: the muscle <b>relaxes and the vessel widens</b>. <b>PDE5</b> (orange) breaks cGMP down to end the signal.', cam: {pos: [8, -14, 62], at: [6, -20, 0]}, dur: 12},
    {t: 'Nitroglycerin and sildenafil', d: '<b>Nitroglycerin</b> (red) is turned into NO inside smooth muscle, bypassing the endothelium. <b>Sildenafil</b> (magenta) blocks PDE5, so cGMP builds up. Each widens vessels on its own.', cam: {pos: [0, -8, 80], at: [4, -16, 0]}, dur: 12},
    {t: 'At the bedside', d: 'This pathway explains several dangerous drug combinations.', cl: '<b>Never combine nitrates with PDE5 inhibitors</b> (sildenafil within 24 hours, tadalafil within 48): profound hypotension. Avoid nitrates in <b>right ventricular infarction</b> and severe aortic stenosis (preload dependent). <b>Nitroprusside</b> releases NO and cyanide (watch long infusions). <b>Inhaled NO</b> widens only ventilated lung vessels (pulmonary hypertension). Too much NO contributes to vasodilation in <b>septic shock</b>.', cam: {pos: [0, 4, 118], at: [0, 0, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, en = K.membrane(92, 40, {th: 2, out: 0xe0a0a0, in: 0xd09090}); en.position.y = 8; sc.add(en);
    const sm = K.membrane(92, 40, {th: 2, out: 0xd9a84a}); sm.position.y = -8; sc.add(sm);
    const enos = K.blob(110, [5, 3.5, 3.8], 0x5aa8ff); enos.position.set(-14, 20, 0); sc.add(enos); const cam = K.blob(30, [1.8, 1.6, 1.6], 0xffd27a); cam.position.set(-19, 23, 2); sc.add(cam);
    const sgc = K.blob(110, [5, 4, 4], 0x7ae0a0); sgc.position.set(0, -20, 0); sc.add(sgc); const heme = K.ion(.8, 0xc02040); heme.position.set(-2, -16.5, 2.5); sc.add(heme);
    const pde = K.blob(90, [4.2, 3.4, 3.4], 0xff9a5a); pde.position.set(20, -24, -2); sc.add(pde);
    // a smooth muscle bundle that shortens and lengthens
    const fib = new T.Mesh(new T.CapsuleGeometry(3, 60, 8, 24), K.mat(0xc8506a, {rough: .45, coat: .5})); fib.rotation.z = Math.PI / 2; fib.position.set(0, -36, -6); sc.add(fib);
    const no = [...Array(10)].map(() => { const g = new T.Group(), n = K.ion(.55, 0x6a8dff), o = K.ion(.55, 0xff5050); n.position.x = -.45; o.position.x = .45; g.add(n, o); sc.add(g); return g; });
    const cg = [...Array(14)].map(() => K.ion(.5, COL.camp)); cg.forEach(m => sc.add(m)); const ntg = [...Array(4)].map(() => drug(K, .7, 0xff6a3d)); ntg.forEach(m => sc.add(m)); const sil = drug(K, 1); sc.add(sil);
    const rbc = (window.AnimLook?.blood3 && K.real) ? null : null; void rbc;
    K.label('Blood flow', V(-30, 32, 0)); K.label('Endothelial cell', V(-34, 14, 10)); K.label('eNOS', V(-14, 25, 0)); K.label('NO', () => no[0].position.clone().add(V(0, 1.4, 0)), {when: s => s === 1});
    K.label('Guanylyl cyclase', V(0, -14, 0)); K.label('cGMP', V(10, -18, 4), {when: s => s >= 2}); K.label('PDE5', V(20, -19, -2), {when: s => s >= 2}); K.label('Smooth muscle', V(-24, -32, 0));
    K.label('Nitroglycerin', () => ntg[0].position.clone().add(V(0, 2, 0)), {when: s => s >= 3}); K.label('Sildenafil', () => sil.position.clone().add(V(0, 2.4, 0)), {when: s => s >= 3});
    const flow = cloud(K, sc, 10, () => K.ion(1, 0xff6070, {glowI: .2}), [-44, 44, 22, 40, -16, 16], 0);
    return {update(t, step, lt) {
      en.userData.wob(t); sm.userData.wob(t); flow.list.forEach((m, i) => { m.position.x = ((m.userData.p.x + 44 + t * 6) % 88) - 44; });
      const drugs = step >= 3, P = 6, ph = (t % P) / P;
      enos.userData.mesh.material.emissive?.setHex(ph < .3 ? 0x10203a : 0);
      no.forEach((g, i) => { const u = ((t * .17 + i / 10) % 1), d = V((i - 5) * 2.4, 0, (i % 3) * 3 - 3); g.position.copy(along([V(-14, 20, 0).add(d.clone().multiplyScalar(.3)), V(-10 + d.x, 8, d.z), V(-4 + d.x * .5, -8, d.z), V(-2, -16, 2)], u)); g.rotation.set(t * 2 + i, t, 0); });
      ntg.forEach((m, i) => { m.visible = drugs; const u = ((t * .12 + i / 4) % 1); m.position.copy(along([V(-30 + i * 6, 34, 6), V(-24 + i * 6, 8, 6), V(-10 + i * 3, -10, 4), V(-3, -16, 3)], u)); });
      const relax = clamp((step >= 2 ? .6 : step === 1 ? .3 : .1) + (drugs ? .4 : 0)); fib.scale.set(1, 1 + relax * .12 + Math.sin(t * .8) * .01, 1 - relax * .25);
      heme.material.emissive?.setHex(Math.sin(t * 6) > 0 ? 0x601020 : 0x200008);
      sil.visible = drugs; sil.position.copy(V(32, -30, 6).lerp(V(20, -20.5, 0), drugs ? win(lt, .4, 3) : 0));
      cg.forEach((m, i) => { const u = ((t * .2 + i / 14) % 1), eat = !drugs && i % 2 === 0; m.visible = step >= 2;
        m.position.copy(eat ? along([V(2, -20, 0), V(12, -16 + Math.sin(i) * 3, 3), V(20, -22, 0)], u) : V(2 + Math.cos(i * 2.2) * (6 + u * 12), -20 + Math.sin(i * 1.3) * 6, Math.sin(i * 2.2) * 8)); m.scale.setScalar(eat && u > .9 ? .4 : 1); });
    }};
  }},
// ------------------------------------------------------------------------------------------------ proton pump
{id: 'ppi', title: 'Stomach acid: the proton pump and PPIs', scale: 'Scale: nanometers. Slowed a great deal.', fog: .0055,
  cam: {pos: [0, 12, 102], at: [0, 3, 0]},
  steps: [
    {t: 'The parietal cell at rest', d: 'Parietal cells in the stomach lining make <b>hydrochloric acid</b>. At rest, most of their <b>H⁺/K⁺-ATPase</b> proton pumps are stored inside the cell in <b>tubulovesicles</b>.'},
    {t: 'A meal turns it on', d: '<b>Histamine</b> (H2 receptors), <b>acetylcholine</b> (M3, from the vagus) and <b>gastrin</b> act on the blood side. The vesicles fuse with the membrane facing the stomach, and <b>pumps pour into the surface</b>.', cam: {pos: [-10, -6, 88], at: [-10, -4, 0]}, dur: 12},
    {t: 'The pump swaps H⁺ for K⁺', d: 'Each pump uses ATP to push <b>H⁺ out</b> (pink) in exchange for K⁺ in, against a <b>million-fold</b> gradient (stomach pH about 1). K⁺ and Cl⁻ leak out through channels, giving HCl. Bicarbonate leaves to the blood (the alkaline tide after meals).', cam: {pos: [-12, 26, 54], at: [-10, 16, 0]}, dur: 12},
    {t: 'A PPI shuts the pumps', d: '<b>Omeprazole, pantoprazole</b> and other PPIs (magenta) are inactive until they meet acid in the stomach-side channels. Activated, they <b>bind permanently</b> to the pumps. Acid stops until the cell makes new pumps (a day or more).', cam: {pos: [0, 24, 80], at: [-6, 16, 0]}, dur: 12},
    {t: 'At the bedside', d: 'PPIs only hit pumps that are active, which is why timing matters.', cl: 'Give oral PPIs <b>30 to 60 minutes before breakfast</b>. High-dose <b>IV pantoprazole</b> after endoscopy for a bleeding ulcer. Stress ulcer prophylaxis only for ICU patients at real risk (shock, coagulopathy, long ventilation). Long-term use is linked to <b>C. difficile</b>, low magnesium, low B12 and fractures; deprescribe when no longer needed. <b>Famotidine</b> (H2 blocker) is weaker and wears off with tolerance.', cam: {pos: [0, 10, 130], at: [0, 2, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, PX = [-28, -10, 8], E = epi(K, sc, {top: [...PX.map(x => [x, 0, 9]), [24, 0, 5], [36, 6, 5]], bot: [[-24, 0, 4], [-14, 0, 4], [-4, 0, 4], [16, 0, 8]]});
    const pumps = PX.map(x => { const r = rocker(K, E.top, x, 0, 0x5aa8ff, {col2: 0x4f8fe6}); const b = K.blob(30, [3, 2, 3], 0xa48aff); b.position.set(1, 7.5, 2); r.add(b); return r; });
    const kch = channel(K, E.top, 24, 0, 0xb48cff, {v: .7, n: 35}), clch = channel(K, E.top, 36, 6, 0x5fe0d0, {v: .7, n: 35}), ae = rocker(K, E.bot, 16, 0, 0xffb07a, {size: [3, 7.8, 4]});
    const recs = [[-24, 0x6fb2ff], [-14, 0x7ae0a0], [-4, 0xffd27a]].map(([x, c]) => { const b = K.blob(40, [2.2, 4.4, 2.2], c); b.position.set(x, 0, 0); E.bot.add(b); return b; });
    const ves = PX.map((x, i) => { const g = vesicle(K, 4.4); const p = K.blob(30, [2.4, 2.4, 2.4], 0x5aa8ff); p.position.y = 3.6; g.add(p); g.userData.home = V(x + 4, -4 + (i % 2) * 4, i % 2 ? -5 : 5); sc.add(g); return g; });
    const hist = [...Array(6)].map(() => K.ion(.7, 0xffd27a)); hist.forEach(m => sc.add(m)); const ppi = PX.map(() => drug(K, .9)); ppi.forEach(d => sc.add(d));
    const hs = [...Array(12)].map(() => K.ion(.7, COL.h)), ks = [...Array(6)].map(() => K.ion(1.4, COL.k)), cls = [...Array(4)].map(() => K.ion(1.6, COL.cl)), hco = [...Array(4)].map(() => K.ion(1.2, 0x9ef0ff)); [...hs, ...ks, ...cls, ...hco].forEach(m => sc.add(m));
    const lumH = cloud(K, sc, 30, () => K.ion(.6, COL.h, {glowI: .35}), [-44, 44, 26, 46, -18, 18]);
    K.label('Stomach side (acid)', V(-36, 44, 0)); K.label('Blood side', V(-36, -34, 0)); K.label('H⁺/K⁺-ATPase', V(-10, 31, 0)); K.label('Tubulovesicles', V(-10, 4, 6), {when: s => s <= 1}); K.label('H2, M3, gastrin receptors', V(-14, -28, 0), {when: s => s === 1});
    K.label('K⁺ channel', V(24, 27, 0), {when: s => s === 2}); K.label('Cl⁻ channel', V(36, 27, 6), {when: s => s === 2}); K.label('HCO₃⁻ out, Cl⁻ in', V(16, -29, 0), {when: s => s === 2}); K.label('PPI (bound for good)', () => ppi[1].position.clone().add(V(0, 2.4, 0)), {when: s => s >= 3});
    let ins = 0;
    return {update(t, step, lt) {
      E.wob(t); lumH.update(t);
      const tgt = step === 1 ? win(lt, 2, 8) : step >= 2 ? 1 : 0; ins += (tgt - ins) * .05; const blk = step >= 3 ? win(step === 3 ? lt : 9, 3, 7) : 0;
      lumH.list.forEach((m, i) => m.visible = i < 6 + ins * 24);
      hist.forEach((m, i) => { m.visible = step === 1; const u = ((t * .25 + i / 6) % 1); m.position.copy(along([V(-30 + i * 5, -40, (i % 2) * 6 - 3), V(-24 + (i % 3) * 10, -24, 0)], u)); });
      recs.forEach((b, i) => b.userData.mesh.material.emissive?.setHex(step === 1 ? 0x202a10 : 0));
      ves.forEach((g, i) => { const k = clamp(ins * 1.3 - i * .1), top = V(PX[i], 15.5, 0); g.position.copy(g.userData.home.clone().lerp(top, ease(k / .8))); const f = clamp((k - .8) / .2); g.scale.setScalar(Math.max(.001, 1 - f)); g.visible = f < .99; });
      pumps.forEach((p, i) => { const f = clamp((clamp(ins * 1.3 - i * .1) - .8) / .2); p.scale.setScalar(Math.max(.001, f)); p.visible = f > .02; p.userData.set(blk > .9 ? 1 : Math.sin(t * 2.4 + i)); });
      ppi.forEach((d, i) => { d.visible = step >= 3; const k = step >= 3 ? win(step === 3 ? lt : 9, .5 + i * .5, 3.5 + i * .5) : 0; d.position.copy(V(PX[i] + 6, 44, 6).lerp(V(PX[i], 24, 0), k)); d.userData.mesh.material.emissive?.setHex(k > .3 ? 0x601030 : 0x200810); });
      const act = ins > .5 && blk < .9;
      hs.forEach((m, i) => { const x = PX[i % 3], u = ((t * .14 + i / 12) % 1); m.visible = act; m.position.copy(along([V(x + 4, 4, i % 2 ? 3 : -3), V(x, 18, 0), V(x, 24, 0), V(x + Math.sin(i) * 8, 40, Math.cos(i) * 8)], u)); });
      ks.forEach((m, i) => { const x = PX[i % 3], u = ((t * .1 + i / 6) % 1); m.visible = act; m.position.copy(along([V(x - 3, 36, 2), V(x, 22, 0), V(x, 16, 0), V(12, 6, 0), V(24, 17, 0), V(24, 24, 0), V(22, 38, 2)], u)); });
      cls.forEach((m, i) => { const u = ((t * .1 + i / 4) % 1); m.visible = act; m.position.copy(along([V(14, -38, i * 2), V(16, -20, 0), V(26, 0, 3), V(36, 17, 6), V(36, 24, 6), V(34, 40, 6)], u)); });
      hco.forEach((m, i) => { const u = ((t * .12 + i / 4) % 1); m.visible = ins > .5; m.position.copy(along([V(10, 2, i * 2), V(16, -18, 0), V(16, -24, 0), V(18, -40, 2)], u)); }); ae.userData.set(Math.sin(t * 2.6) * .8);
      kch.userData.set(.6); clch.userData.set(.6);
    }};
  }},
// ------------------------------------------------------------------------------------------------ insulin
{id: 'insulin', title: 'Insulin, its receptor and GLUT4', scale: 'Scale: nanometers. Slowed a great deal.', fog: .0055,
  cam: {pos: [0, 4, 108], at: [4, -4, 0]},
  steps: [
    {t: 'Fasting: GLUT4 is parked inside', d: 'In muscle and fat cells, the glucose carrier <b>GLUT4</b> waits in vesicles inside the cell. With little insulin, glucose barely gets in. The <b>insulin receptor</b> (left) sits in the membrane, its two halves apart.'},
    {t: 'Insulin binds', d: '<b>Insulin</b> (yellow, two short chains joined by disulfide bonds) settles into the receptor\'s outer arms and pulls the two halves together.', cam: {pos: [-18, 10, 50], at: [-12, 4, 0]}, dur: 11},
    {t: 'The kinase domains switch on', d: 'Inside the cell the receptor\'s <b>tyrosine kinase</b> domains (green) <b>phosphorylate each other</b> (yellow sparks), then the IRS proteins. The signal runs through <b>PI3 kinase and Akt</b>.', cam: {pos: [-8, -16, 50], at: [-6, -12, 0]}, dur: 11},
    {t: 'GLUT4 moves to the surface; glucose and potassium come in', d: 'Akt sends the <b>GLUT4 vesicles</b> to fuse with the membrane. Glucose (hexagons) floods in. Insulin also speeds the <b>Na⁺/K⁺ pump</b>, pulling <b>K⁺ into cells</b>.', cam: {pos: [12, 6, 80], at: [14, -2, 0]}, dur: 13},
    {t: 'At the bedside', d: 'Insulin moves glucose and potassium; both can fall fast.', cl: 'In <b>DKA</b>, check potassium first: if <b>K⁺ is under 3.5 mEq/L, hold insulin</b> and replace potassium, because insulin will drive it lower. Add dextrose when glucose falls below about 250 mg/dL and keep insulin running until the ketones clear. For <b>hyperkalemia</b>, regular insulin 5 to 10 units IV with dextrose shifts K⁺ into cells within 15 to 30 minutes. In type 2 diabetes the signal after the receptor is blunted (insulin resistance).', cam: {pos: [0, 4, 112], at: [4, -4, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, GX = [6, 20, 34], mem = K.membrane(96, 44, {th: 2.3, hole: (x, z) => GX.some(g => (x - g) ** 2 + z * z < 60) || (x + 12) ** 2 + z * z < 60 || (x + 34) ** 2 + z * z < 70}); sc.add(mem);
    const aL = K.blob(80, [3, 6, 3.4], 0x6fb2ff), aR = K.blob(80, [3, 6, 3.4], 0x5a9ae8); sc.add(aL, aR);
    const kL = K.blob(60, [2.8, 2.8, 2.8], 0x7ae0a0), kR = K.blob(60, [2.8, 2.8, 2.8], 0x5ac890); sc.add(kL, kR); let stalks = null;
    const ins = new T.Group(); { const a = K.blob(20, [1.4, 1, 1], 0xffd27a, {glow: 0x302000}), b = K.blob(24, [1.8, 1, 1], 0xffb84a, {glow: 0x302000}); a.position.y = .8; ins.add(a, b); } sc.add(ins);
    const sig = [V(-6, -18, 0), V(4, -22, 2), V(14, -18, -2)].map((p, i) => { const b = K.blob(45, [2.6, 2.2, 2.2], [0xffb0d0, 0xc9a0ff, 0x8fd0ff][i]); b.position.copy(p); sc.add(b); return b; });
    const phos = [...Array(6)].map(() => K.ion(.45, 0xffe07a)); phos.forEach(m => sc.add(m));
    const gl = GX.map(x => rocker(K, mem, x, 0, 0x5aa8ff, {size: [2.6, 5.4, 3.6], n: 50})), ves = GX.map((x, i) => { const g = vesicle(K, 4); const c = K.blob(24, [2, 2, 2], 0x5aa8ff); c.position.y = 3.4; g.add(c); g.userData.home = V(x + 2, -16 - (i % 2) * 6, i % 2 ? -6 : 6); sc.add(g); return g; });
    const pump = rocker(K, mem, -34, 0, 0x4f8fe6, {size: [3, 7.8, 4]});
    const glu = [...Array(15)].map(() => { const h = hexa(K, 1.1); sc.add(h); return h; }), ks = [...Array(5)].map(() => K.ion(1.3, COL.k)); ks.forEach(m => sc.add(m));
    K.label('Outside the cell (blood glucose)', V(-30, 26, 0)); K.label('Insulin receptor', V(-12, 18, 0)); K.label('Insulin', () => ins.position.clone().add(V(0, 2, 0)), {when: s => s >= 1 && s <= 2}); K.label('Tyrosine kinase', V(-12, -14, 4), {when: s => s === 2});
    K.label('IRS, PI3K, Akt', V(4, -27, 2), {when: s => s === 2}); K.label('GLUT4 vesicles', V(20, -12, 0), {when: s => s <= 2}); K.label('GLUT4', V(20, 10, 0), {when: s => s >= 3}); K.label('Na⁺/K⁺ pump', V(-34, -10, 0), {when: s => s >= 3});
    const pp = [...Array(6)].map((_, i) => V(i % 2 ? -10.5 : -13.5, -9 - (i >> 1) * 1.6, 2.2));
    return {update(t, step, lt) {
      mem.userData.wob(t);
      const bound = step === 1 ? win(lt, .5, 4) : step >= 2 ? 1 : 0, kin = step === 2 ? win(lt, 1, 5) : step >= 3 ? 1 : 0, glut = step === 3 ? win(lt, 1, 7) : step >= 4 ? 1 : 0;
      const sep = 1 - bound; aL.position.set(-15 - sep * 2, 8, 0); aR.position.set(-9 + sep * 2, 8, 0); aL.rotation.z = -.25 - sep * .2; aR.rotation.z = .25 + sep * .2;
      kL.position.set(-13.5 - sep * 3.5, -9, 0); kR.position.set(-10.5 + sep * 3.5, -9, 0);
      if (stalks) { sc.remove(stalks[0], stalks[1]); stalks.forEach(s => s.geometry.dispose()); } stalks = [K.tube([aL.position.clone().add(V(0, -5, 0)), V(-13 - sep * 2.5, 0, 0), kL.position.clone().add(V(0, 2, 0))], .55, 0x6fb2ff), K.tube([aR.position.clone().add(V(0, -5, 0)), V(-11 + sep * 2.5, 0, 0), kR.position.clone().add(V(0, 2, 0))], .55, 0x5a9ae8)]; sc.add(...stalks);
      ins.visible = step >= 1; ins.position.copy(V(-4, 30, 6).lerp(V(-12, 11, 0), bound)); ins.rotation.y = t * .5;
      phos.forEach((m, i) => { m.visible = kin > i / 6; m.position.copy(pp[i]); m.scale.setScalar(.8 + Math.sin(t * 6 + i) * .2); });
      sig.forEach((b, i) => b.userData.mesh.material.emissive?.setHex(kin > .5 && Math.sin(t * 3 - i * 1.2) > .3 ? 0x302040 : 0));
      ves.forEach((g, i) => { const k = clamp(glut * 1.3 - i * .1), top = V(GX[i], -3.5, 0); g.position.copy(g.userData.home.clone().lerp(top, ease(k / .8))); const f = clamp((k - .8) / .2); g.scale.setScalar(Math.max(.001, 1 - f)); g.visible = f < .99; });
      gl.forEach((r, i) => { const f = clamp((clamp(glut * 1.3 - i * .1) - .8) / .2); r.scale.setScalar(Math.max(.001, f)); r.visible = f > .02; r.userData.set(Math.sin(t * 2.6 + i * 1.3)); });
      glu.forEach((h, i) => { const gi = i % 3, open = clamp((clamp(glut * 1.3 - gi * .1) - .8) / .2) > .9, x = GX[gi], u = ((t * .1 + i / 15 * 2) % 1);
        h.position.copy(open ? along([V(x + Math.sin(i) * 7, 28, Math.cos(i) * 7), V(x, 4, 0), V(x, -4, 0), V(x + Math.sin(i * 2) * 8, -26, Math.cos(i * 3) * 8)], u) : V(-30 + (i * 13) % 76, 14 + (i % 4) * 4 + Math.sin(t + i), -14 + (i * 7) % 28)); h.rotation.z = t + i; });
      pump.userData.set(Math.sin(t * (step >= 3 ? 4 : 1.5)) * .8);
      ks.forEach((m, i) => { m.visible = step >= 3; const u = ((t * .16 + i / 5) % 1); m.position.copy(along([V(-38 + i * 2, 24, (i % 2) * 4), V(-34, 4, 0), V(-34, -4, 0), V(-30 + i * 2, -22, (i % 3) * 3)], u)); });
    }};
  }},
// ------------------------------------------------------------------------------------------------ fertilization
{id: 'fert', title: 'Fertilization: sperm meets egg', scale: 'Scale: micrometers (the egg is about 120 µm, a sperm head about 5 µm). Slowed down.', fog: .0035,
  cam: {pos: [40, 40, 120], at: [0, 6, 0]},
  steps: [
    {t: 'Sperm swim to the egg', d: 'A sperm swims by beating its tail; <b>dynein motors</b> in the tail\'s axoneme bend it, and the <b>mitochondria</b> wound around the midpiece supply the ATP. The egg is wrapped in a glycoprotein shell, the <b>zona pellucida</b>.', dur: 11},
    {t: 'Binding and the acrosome reaction', d: 'The sperm binds <b>ZP glycoproteins</b> of the zona. Its cap, the <b>acrosome</b> (blue), releases enzymes that digest a path through the zona.', cam: {pos: [14, 22, 40], at: [0, 8, 0]}, dur: 11},
    {t: 'Through the zona and fusion', d: 'The sperm pushes through the zona and its membrane <b>fuses</b> with the egg\'s (the sperm protein IZUMO1 binds JUNO on the egg). The sperm nucleus enters the egg.', cam: {pos: [16, 8, 36], at: [0, 2, 0]}, dur: 12},
    {t: 'The cortical reaction blocks other sperm', d: 'Fusion triggers a calcium wave in the egg. <b>Cortical granules</b> just under the membrane release their contents and the zona <b>hardens</b>, so no other sperm can enter (no polyspermy).', cam: {pos: [36, 30, 90], at: [0, 2, 0]}, dur: 12},
    {t: 'At the bedside', d: 'Fertilization normally happens in the outer third of the fallopian tube.', cl: '<b>Infertility</b> evaluation includes semen analysis (count, motility, shape). <b>ICSI</b> injects one sperm straight into the egg during IVF. Dynein defects (primary ciliary dyskinesia, Kartagener syndrome) cause immotile sperm and sinus and lung infections. Implantation in the tube is an <b>ectopic pregnancy</b>: suspect it with a positive hCG, pain or bleeding and no intrauterine pregnancy on ultrasound.', cam: {pos: [40, 40, 124], at: [0, 6, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, R0 = 60, C0 = V(0, -R0, 0);
    const egg = new T.Mesh(new T.SphereGeometry(R0, 96, 64), K.mat(0xf2c8a8, {rough: .55, sheen: .8, sheenCol: 0xffe8d8})); egg.position.copy(C0); sc.add(egg);
    const zona = new T.Mesh(new T.SphereGeometry(R0 + 7, 96, 64), K.mat(0xd0d8ff, {op: .22, rough: .3, coat: .8, side: T.DoubleSide})); zona.position.copy(C0); sc.add(zona);
    const onCap = (r, spread = .9) => { let d; do { d = V(K.rnd() - .5, K.rnd() * .6 + .4, K.rnd() - .5).normalize(); } while (d.y < 1 - spread); return C0.clone().add(d.multiplyScalar(r)); };
    for (let i = 0; i < 90; i++) { const a = onCap(R0 + 1 + K.rnd() * 5.5, .6), b = a.clone().add(V((K.rnd() - .5) * 6, (K.rnd() - .5) * 3, (K.rnd() - .5) * 6)); sc.add(K.tube([a, a.clone().lerp(b, .5).add(V(0, .6, 0)), b], .14, 0xb8c4ff, {op: .7})); }
    const gran = []; for (let i = 0; i < 70; i++) gran.push(onCap(R0 - 1.6, .55)); const gim = K.beads(gran, .9, 0xffe08a, {glow: 0x302000}); sc.add(gim);
    for (let i = 0; i < 7; i++) { const b = K.blob(50, [5, 3.5, 5], 0xe8b0a0); b.position.copy(onCap(R0 + 13, .7)); b.lookAt(C0); sc.add(b); }
    const sperm = () => { const g = new T.Group(), head = new T.Mesh(new T.SphereGeometry(1, 28, 20), K.mat(0xe8e0f0, {rough: .4, coat: .6})); head.scale.set(1.6, .8, 2.6); g.add(head);
      const acro = new T.Mesh(new T.SphereGeometry(1, 24, 16, 0, TAU, 0, Math.PI / 2), K.mat(0x7fc0ff, {op: .75, rough: .3})); acro.scale.set(1.75, .95, 2.4); acro.rotation.x = Math.PI / 2; acro.position.z = .6; g.add(acro);
      const mid = new T.Mesh(new T.CylinderGeometry(.55, .55, 5, 12), K.mat(0xc8b8d8)); mid.rotation.x = Math.PI / 2; mid.position.z = -5; g.add(mid);
      const hel = []; for (let i = 0; i < 60; i++) { const a = i * .55; hel.push(V(Math.cos(a) * .75, Math.sin(a) * .75, -2.6 - i * .082)); } g.add(K.tube(hel, .3, 0xff8a5a));
      g.userData = {acro, tail: null}; sc.add(g); return g; };
    const S = [sperm(), sperm(), sperm(), sperm()];
    const tail = (g, t, ph) => { if (g.userData.tail) { g.remove(g.userData.tail); g.userData.tail.geometry.dispose(); } const p = []; for (let i = 0; i <= 26; i++) { const s = i / 26; p.push(V(Math.sin(s * 9 - t * 14 + ph) * 2.6 * s, 0, -7.5 - s * 40)); } g.userData.tail = K.tube(p, .3, 0xd8d0e8); g.add(g.userData.tail); };
    const enz = [...Array(16)].map(() => K.ion(.4, 0x7fc0ff)); enz.forEach(m => sc.add(m));
    K.label('Egg', V(-30, -20, 30)); K.label('Zona pellucida', V(-36, 0, 20)); K.label('Sperm', () => S[0].position.clone().add(V(0, 3, 0)), {when: s => s <= 2}); K.label('Midpiece mitochondria', () => S[0].localToWorld(V(0, 1, -5)), {when: s => s === 0});
    K.label('Acrosome', () => S[0].localToWorld(V(0, 1.4, 1)), {when: s => s === 1}); K.label('Cortical granules', V(20, -2, 10), {when: s => s === 3}); K.label('Corona cells', V(30, 10, -20), {when: s => s === 0});
    const top = V(0, 7.6, 0), mem = V(0, .4, 0), others = [V(50, 40, -30), V(-50, 34, 30), V(30, 20, 50)];
    let hard = 0; const z0 = zona.material.color.clone(), zh = new T.Color(0xffe0a0);
    return {update(t, step, lt) {
      // main sperm position by step
      let p, look = V(0, 0, 0); const far = V(-60, 50, 30);
      if (step === 0) { const u = (lt % 11) / 11; p = far.clone().lerp(top.clone().add(V(-4, 4, 2)), ease(u)); look = top; }
      else if (step === 1) { p = top.clone().add(V(-3, 3, 1.5)).lerp(top, win(lt, 0, 2)); look = V(0, -10, 0); }
      else if (step === 2) { p = top.clone().lerp(mem, win(lt, 1, 5)); look = V(0, -10, 0); }
      else { p = mem.clone().add(V(0, -2, 0)); look = V(0, -10, 0); }
      const s0 = S[0]; s0.position.copy(p); s0.lookAt(look.clone().add(V(Math.sin(t * 7) * .3, 0, 0))); tail(s0, t, 0);
      s0.userData.acro.visible = step === 0 || (step === 1 && lt < 3); s0.userData.acro.material.opacity = step === 1 ? .75 * (1 - win(lt, 1, 3)) : .75;
      s0.scale.setScalar(step >= 3 ? Math.max(.01, 1 - win(step === 3 ? lt : 9, 0, 3)) : step === 2 ? 1 - win(lt, 5, 8) * .5 : 1); s0.visible = s0.scale.x > .02;
      enz.forEach((m, i) => { m.visible = step === 1 && lt > 1; const a = i / 16 * TAU, r = win(lt, 1, 4) * 6; m.position.set(Math.cos(a) * r, 8 - win(lt, 1, 4) * 1.5 + Math.sin(i) * .6, Math.sin(a) * r); });
      // cortical reaction
      hard += ((step >= 3 ? 1 : 0) - hard) * .03; gim.visible = hard < .6; gim.scale.setScalar(1 + hard * .1); gim.position.copy(C0.clone().multiplyScalar(hard * .1));
      zona.material.color.copy(z0).lerp(zh, hard); zona.material.opacity = .22 + hard * .18;
      // other sperm: circle near the zona; after the block they bounce off
      S.slice(1).forEach((g, i) => { const o = others[i], u = (t * .07 + i * .3) % 1, near = onCapPt(i, C0, R0 + 8.5); const tgt = near.clone().add(near.clone().sub(C0).normalize().multiplyScalar(hard > .5 ? 6 + Math.sin(t * 3 + i) * 3 : Math.sin(t * 2 + i) * 1.5));
        g.position.copy(o.clone().lerp(tgt, ease(Math.min(1, u * 1.4)))); g.lookAt(near.clone().sub(near.clone().sub(C0).normalize().multiplyScalar(8))); tail(g, t, i * 2); });
    }};
  }},
];
// fixed points on the zona for the other sperm
function onCapPt(i, C0, r) { const d = [[.5, .75, -.4], [-.55, .7, .45], [.35, .6, .7]][i]; const v = C0.clone(); v.x += d[0] * r / Math.hypot(...d); v.y += d[1] * r / Math.hypot(...d); v.z += d[2] * r / Math.hypot(...d); return v; }
