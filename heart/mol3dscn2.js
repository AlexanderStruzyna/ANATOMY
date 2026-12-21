// Kidney scenes for the 🧬 3D molecules player (mol3d.js), plus small building helpers that mol3dscn3.js reuses.
// Same scene format as mol3dscn.js. Layout for epithelial cells: tubule lumen (urine) on top, apical membrane at y=+20,
// the cell between, basolateral membrane at y=-20, blood below. Ions: Na⁺ orange, K⁺ purple, Cl⁻ teal, Ca²⁺ lime,
// glucose white hexagons, water blue, drugs magenta-red.
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
export const TAU = Math.PI * 2;
export const COL = {na: 0xffa23a, k: 0xb87bff, cl: 0x5fe0d0, ca: 0xc8ff4a, mg: 0x9ef0ff, h: 0xff7ab0, glu: 0xfff2c0, water: 0x7fc6ff, drug: 0xff3d6e, atp: 0x8dff6a, camp: 0xaaffee};
// position along a polyline, u 0..1
export const along = (pts, u) => { u = clamp(u); const n = pts.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)); return pts[i].clone().lerp(pts[i + 1], f - i); };
// phase window: 0 before a, 1 after b, eased between
export const win = (ph, a, b) => ease((ph - a) / (b - a));

// two membranes of an epithelial cell; holes leave room for the transport proteins
export function epi(K, sc, o = {}) {
  const w = o.w ?? 92, d = o.d ?? 44, gy = o.gy ?? 20, hole = list => list ? (x, z) => list.some(([hx, hz, r]) => (x - hx) ** 2 + (z - hz) ** 2 < r * r) : null;
  const top = K.membrane(w, d, {th: 2.4, hole: hole(o.top)}); top.position.y = gy; sc.add(top);
  const bot = K.membrane(w, d, {th: 2.4, hole: hole(o.bot), out: 0xd9a84a, in: 0xd9b45a}); bot.position.y = -gy; sc.add(bot);
  return {top, bot, wob: t => { top.userData.wob(t); bot.userData.wob(t); }};
}
// a carrier that rocks open to one side, then the other (alternating access). set(v): +1 open toward +y, -1 toward -y.
export function rocker(K, par, x, z, col, o = {}) {
  const {T} = K, g = new T.Group(), sz = o.size ?? [3.3, 8.6, 4.6], n = o.n ?? 70; g.position.set(x, o.y ?? 0, z); par.add(g);
  const L = K.blob(n, sz, col), R = K.blob(n, sz, o.col2 ?? col); L.position.x = -sz[0] * .95; R.position.x = sz[0] * .95; g.add(L, R);
  g.userData.set = v => { L.rotation.z = .22 * v; R.rotation.z = -.22 * v; }; g.userData.halves = [L, R]; g.userData.set(o.v ?? 1);
  return g;
}
// a channel: k subunits around a central pore along y. set(v) 0 closed .. 1 open (subunits move apart)
export function channel(K, par, x, z, col, o = {}) {
  const {T} = K, g = new T.Group(), k = o.k ?? 4, rp = o.rp ?? 2.5, sz = o.size ?? [2.1, 7.6, 2.1], subs = [];
  g.position.set(x, o.y ?? 0, z); par.add(g);
  for (let i = 0; i < k; i++) { const a = i / k * TAU + (o.a0 ?? .4), b = K.blob(o.n ?? 45, sz, o.col2 && i % 2 ? o.col2 : col); b.userData.a = a; b.rotation.y = -a; g.add(b); subs.push(b); }
  g.userData.set = v => subs.forEach(b => { const r = rp + v * (o.widen ?? .9); b.position.set(Math.cos(b.userData.a) * r, 0, Math.sin(b.userData.a) * r); b.rotation.z = v * .08; });
  g.userData.subs = subs; g.userData.set(o.v ?? 0);
  return g;
}
// small molecules
export const drug = (K, size = 1, col = COL.drug) => K.blob(26, [2 * size, 1.25 * size, 1.25 * size], col, {glow: 0x40081a, glowI: 1});
export function hexa(K, r = 1.25, col = COL.glu) { const m = new K.T.Mesh(new K.T.CylinderGeometry(r, r, r * .38, 6), K.mat(col, {glow: col, glowI: .25, rough: .35})); m.rotation.x = Math.PI / 2; return m; }
export function water(K) { const {T, V} = K, g = new T.Group(), o = K.ion(.62, COL.water, {glowI: .35}), h1 = K.ball(.36, 0xf2f6ff), h2 = K.ball(.36, 0xf2f6ff); h1.position.set(.55, .42, 0); h2.position.set(-.55, .42, 0); g.add(o, h1, h2); return g; }
// a drifting cloud of small things in a box; returns {list, update(t)}
export function cloud(K, sc, n, make, box, amp = 1.2) {
  const list = []; for (let i = 0; i < n; i++) { const m = make(i); m.userData.p = K.V(box[0] + K.rnd() * (box[1] - box[0]), box[2] + K.rnd() * (box[3] - box[2]), box[4] + K.rnd() * (box[5] - box[4])); m.position.copy(m.userData.p); sc.add(m); list.push(m); }
  return {list, update(t) { list.forEach((m, i) => { m.position.set(m.userData.p.x + Math.sin(t * 1.3 + i) * amp, m.userData.p.y + Math.sin(t * 1.7 + i * 2) * amp * .7, m.userData.p.z + Math.cos(t * 1.1 + i) * amp); m.rotation.y = t * .7 + i; }); }};
}
// a membrane vesicle (translucent sphere) that can carry proteins
export function vesicle(K, r, col = 0xe8c87a) { const {T} = K, g = new T.Group(), s = new T.Mesh(new T.SphereGeometry(r, 28, 20), K.mat(col, {op: .4, rough: .4, coat: .6, side: T.DoubleSide})); g.add(s); g.userData.shell = s; return g; }
// a seven-helix receptor (GPCR) as a ring of helices
export function sevenTM(K, par, x, z, col, o = {}) {
  const {T, V} = K, g = new T.Group(); g.position.set(x, o.y ?? 0, z); par.add(g);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, h = K.tube([V(Math.cos(a) * 2.6, -4.2, Math.sin(a) * 2.6), V(Math.cos(a + .3) * 2.9, 0, Math.sin(a + .3) * 2.9), V(Math.cos(a + .6) * 2.6, 4.2, Math.sin(a + .6) * 2.6)], .95, i % 2 ? col : (o.col2 ?? col)); g.add(h); }
  return g;
}
const lab = (s, a, b) => s >= a && s <= (b ?? 99);

export const SCENES2 = [
// ------------------------------------------------------------------------------------------------ NKCC2, loop of Henle
{id: 'nkcc2', title: 'Loop of Henle: NKCC2 and how furosemide works', scale: 'Scale: nanometers (proteins about 10 nm). Slowed a great deal.', fog: .0055,
  cam: {pos: [0, 12, 102], at: [0, 3, 0]},
  steps: [
    {t: 'The thick ascending limb', d: 'This cell lines the <b>thick ascending limb</b> of the loop of Henle. Urine flows past the top; blood is below. The limb takes back about <b>25% of filtered sodium</b> but lets no water follow, which is what lets the kidney concentrate urine later.'},
    {t: 'NKCC2 carries 1 Na⁺, 1 K⁺ and 2 Cl⁻ in together', d: 'The <b>NKCC2</b> carrier (blue) on the urine side loads <b>one Na⁺, one K⁺ and two Cl⁻</b>, rocks shut, and opens to the inside of the cell. The low sodium inside, kept low by the Na⁺/K⁺ pump below, powers it.', cam: {pos: [-14, 26, 52], at: [-16, 16, 0]}, dur: 12},
    {t: 'K⁺ leaks back, and Ca²⁺ and Mg²⁺ slip between cells', d: 'Most K⁺ goes back into the urine through <b>ROMK</b>. Cl⁻ exits to the blood through <b>ClC-Kb</b> and Na⁺ through the <b>pump</b>. The K⁺ leak makes the urine side positive, which pushes <b>Ca²⁺ and Mg²⁺</b> back into the blood between the cells (left edge).', cam: {pos: [10, 4, 96], at: [0, 0, 0]}, dur: 12},
    {t: 'Furosemide plugs NKCC2', d: '<b>Furosemide</b> (magenta) reaches the urine side (it is secreted by the proximal tubule) and sits in NKCC2\'s chloride site. Sodium, potassium and chloride stay in the urine and take water with them. The positive charge collapses, so Ca²⁺ and Mg²⁺ are lost too.', cam: {pos: [-20, 30, 60], at: [-14, 18, 0]}, dur: 12},
    {t: 'At the bedside', d: 'Loop diuretics are the strongest diuretics: the furosemide, bumetanide and torsemide family.', cl: 'Expect <b>hypokalemia</b>, metabolic alkalosis, <b>hypomagnesemia</b> and more calcium in the urine (furosemide is used in hypercalcemia after fluids). High IV doses can cause <b>ototoxicity</b> (NKCC1 in the inner ear). They must reach the tubule lumen, so in <b>CKD</b> or low albumin bigger doses are needed. Bartter syndrome is an inherited loss of this same machinery.', cam: {pos: [0, 10, 130], at: [0, 2, 0]}},
  ],
  build(K, sc) {
    const {V} = K, E = epi(K, sc, {top: [[-16, 0, 9], [16, 0, 5]], bot: [[-14, 0, 9], [16, 0, 5]]});
    const nk = rocker(K, E.top, -16, 0, 0x5ac8f5, {col2: 0x48a8e0}), romk = channel(K, E.top, 16, 0, 0xb48cff, {v: .7}), pump = rocker(K, E.bot, -14, 0, 0x4f8fe6, {size: [3, 7.8, 4]}), clc = channel(K, E.bot, 16, 0, 0x5fe0d0, {v: .7});
    const fu = drug(K, 1.1); sc.add(fu);
    K.label('Tubule lumen (urine)', V(-36, 36, 0)); K.label('Tubule cell', V(-36, 2, 0)); K.label('Blood side', V(-36, -34, 0));
    K.label('NKCC2', V(-16, 29, 0)); K.label('ROMK (K⁺ back out)', V(16, 29, 0), {when: s => s >= 2}); K.label('Na⁺/K⁺ pump', V(-14, -29, 0), {when: s => s >= 2}); K.label('ClC-Kb (Cl⁻ out)', V(16, -29, 0), {when: s => s >= 2});
    K.label('Furosemide', () => fu.position.clone().add(V(0, 2.5, 0)), {when: s => s >= 3}); K.label('Ca²⁺, Mg²⁺ between cells', V(-43, 6, 0), {when: s => s === 2 || s === 4});
    const mk = (r, c) => { const m = K.ion(r, c); sc.add(m); return m; };
    const load = [mk(1.1, COL.na), mk(1.4, COL.k), mk(1.6, COL.cl), mk(1.6, COL.cl)];
    const start = [V(-30, 40, 8), V(-6, 42, -6), V(-26, 36, -8), V(-4, 38, 9)], site = [V(-17.5, 21.5, 1.5), V(-14.5, 21, -1.5), V(-17, 19.5, -1.8), V(-15, 19, 1.8)];
    const inside = [V(-18, 9, 3), V(-12, 10, -3), V(-20, 7, -3), V(-10, 8, 4)];
    const after = [[V(-14, -14, 0), V(-14, -20, 0), V(-14, -36, 2)], [V(14, 12, 0), V(16, 20, 0), V(16, 38, 3)], [V(16, -12, 0), V(16, -20, 0), V(17, -36, -2)], [V(16, -12, 2), V(16, -20, 0), V(15, -38, 3)]];
    const para = [mk(1, COL.ca), mk(.85, COL.mg), mk(1, COL.ca)];
    const bg = cloud(K, sc, 18, i => K.ion(i % 3 ? 1.1 : 1.6, i % 3 ? COL.na : COL.cl, {glowI: .3}), [-44, 44, 26, 46, -18, 18]);
    let blocked = 0;
    return {update(t, step, lt) {
      E.wob(t); bg.update(t);
      blocked += ((step >= 3 ? 1 : 0) - blocked) * .05;
      const P = step === 1 || step === 2 ? 9 : 7, ph = (t % P) / P, b = blocked > .5;
      // carrier rocks: open up while loading, flips, open down to release, flips back
      const v = b ? 1 : ph < .3 ? 1 : ph < .42 ? 1 - 2 * win(ph, .3, .42) : ph < .62 ? -1 : ph < .78 ? -1 + 2 * win(ph, .62, .78) : 1;
      nk.userData.set(v); pump.userData.set(Math.sin(t * 2.2) * .6); romk.userData.set(.6 + Math.sin(t * 3) * .15);
      fu.position.copy(V(-16, 46, 0).lerp(V(-16, 23.5, 0), win(lt, .5, 3.5) * blocked)); fu.visible = blocked > .05; fu.rotation.y = t * .3;
      load.forEach((m, i) => {
        if (b) { m.position.copy(start[i].clone().lerp(site[i], .55)).add(V(Math.sin(t * 2 + i) * 1.5, 3 + Math.sin(t * 1.6 + i * 2), Math.cos(t * 1.8 + i) * 1.5)); m.visible = true; return; }
        let p; if (ph < .28) p = start[i].clone().lerp(site[i], win(ph, i * .03, .28)); else if (ph < .45) p = site[i].clone(); else if (ph < .6) p = site[i].clone().lerp(inside[i], win(ph, .45, .6)); else p = along([inside[i], ...after[i]], win(ph, .6, 1));
        m.position.copy(p); m.visible = true; });
      // calcium and magnesium squeeze between the cells while the lumen is positive
      para.forEach((m, i) => { const u = ((t * .16 + i / 3) % 1); m.position.set(-43 + Math.sin(u * 9) * .8, 40 - u * 80, -6 + i * 6); m.visible = blocked < .5; });
    }};
  }},
// ------------------------------------------------------------------------------------------------ NCC, distal tubule
{id: 'ncc', title: 'Distal tubule: NCC, calcium and how thiazides work', scale: 'Scale: nanometers. Slowed a great deal.', fog: .0055,
  cam: {pos: [0, 12, 102], at: [0, 3, 0]},
  steps: [
    {t: 'The distal convoluted tubule', d: 'This cell takes back about <b>5 to 10% of filtered sodium</b>. It is also where the kidney fine tunes <b>calcium</b>, under parathyroid hormone.'},
    {t: 'NCC carries Na⁺ and Cl⁻ in together', d: 'The <b>Na⁺-Cl⁻ cotransporter (NCC)</b> loads one Na⁺ and one Cl⁻ from the urine and releases them inside. The pump below moves Na⁺ on to the blood.', cam: {pos: [-14, 26, 52], at: [-16, 16, 0]}, dur: 11},
    {t: 'Calcium comes in through TRPV5', d: 'Ca²⁺ enters through the <b>TRPV5</b> channel (right) and leaves to the blood through the <b>Na⁺/Ca²⁺ exchanger (NCX)</b>, which swaps 3 Na⁺ in for each Ca²⁺ out. The lower the sodium inside the cell, the faster NCX works.', cam: {pos: [22, 4, 80], at: [14, 0, 0]}, dur: 11},
    {t: 'A thiazide blocks NCC', d: '<b>Hydrochlorothiazide</b> or <b>chlorthalidone</b> (magenta) sits in NCC. Na⁺ and Cl⁻ stay in the urine. Sodium inside the cell falls, NCX speeds up and <b>more calcium is kept</b>. Volume loss also makes the proximal tubule take back more calcium.', cam: {pos: [0, 18, 96], at: [0, 6, 0]}, dur: 12},
    {t: 'At the bedside', d: 'Thiazides are weaker diuretics than loop diuretics but good first-line drugs for blood pressure.', cl: 'Watch for <b>hyponatremia</b> (especially older women, often in the first weeks), <b>hypokalemia</b>, <b>hypercalcemia</b> (they can unmask hyperparathyroidism), high uric acid (gout) and high glucose. Their calcium-sparing effect helps prevent calcium kidney stones. Gitelman syndrome is an inherited loss of NCC.', cam: {pos: [0, 10, 130], at: [0, 2, 0]}},
  ],
  build(K, sc) {
    const {V} = K, E = epi(K, sc, {top: [[-16, 0, 9], [16, 0, 5]], bot: [[-14, 0, 9], [16, 0, 9]]});
    const ncc = rocker(K, E.top, -16, 0, 0x6fe0b0, {col2: 0x58c898}), trp = channel(K, E.top, 16, 0, 0xc8ff4a, {v: .7, n: 40}), pump = rocker(K, E.bot, -14, 0, 0x4f8fe6, {size: [3, 7.8, 4]}), ncx = rocker(K, E.bot, 16, 0, 0xb48cff, {size: [3, 7.8, 4]});
    const th = drug(K, 1.1); sc.add(th);
    K.label('Tubule lumen (urine)', V(-36, 36, 0)); K.label('Tubule cell', V(-36, 2, 0)); K.label('Blood side', V(-36, -34, 0));
    K.label('NCC', V(-16, 29, 0)); K.label('TRPV5 (Ca²⁺ in)', V(16, 29, 0), {when: s => s >= 2}); K.label('Na⁺/K⁺ pump', V(-14, -29, 0), {when: s => s >= 1}); K.label('NCX (Ca²⁺ out, Na⁺ in)', V(16, -29, 0), {when: s => s >= 2});
    K.label('Thiazide', () => th.position.clone().add(V(0, 2.5, 0)), {when: s => s >= 3});
    const mk = (r, c) => { const m = K.ion(r, c); sc.add(m); return m; };
    const na = mk(1.1, COL.na), cl = mk(1.6, COL.cl), cas = [0, 1, 2].map(() => mk(1, COL.ca)), nxNa = [0, 1, 2].map(() => mk(1.1, COL.na));
    const bg = cloud(K, sc, 16, i => K.ion(i % 2 ? 1.1 : 1.6, i % 2 ? COL.na : COL.cl, {glowI: .3}), [-44, 44, 26, 46, -18, 18]);
    let blocked = 0;
    return {update(t, step, lt) {
      E.wob(t); bg.update(t); blocked += ((step >= 3 ? 1 : 0) - blocked) * .05; const b = blocked > .5;
      const P = 8, ph = (t % P) / P;
      const v = b ? 1 : ph < .3 ? 1 : ph < .42 ? 1 - 2 * win(ph, .3, .42) : ph < .62 ? -1 : ph < .78 ? -1 + 2 * win(ph, .62, .78) : 1; ncc.userData.set(v); pump.userData.set(Math.sin(t * 2.2) * .6);
      th.position.copy(V(-16, 46, 0).lerp(V(-16, 23.5, 0), win(lt, .5, 3.5) * blocked)); th.visible = blocked > .05;
      [[na, V(-28, 40, 6), V(-17, 20.5, 1), [V(-15, 6, 0), V(-14, -20, 0), V(-14, -36, 3)]], [cl, V(-6, 40, -6), V(-15, 20, -1), [V(-8, 4, -4), V(-2, -20, -6), V(-2, -36, -6)]]].forEach(([m, a, s, out]) => {
        if (b) { m.position.copy(a.clone().lerp(s, .5)).add(V(Math.sin(t * 2) * 1.5, 4 + Math.sin(t * 1.6), Math.cos(t * 1.8) * 1.5)); return; }
        m.position.copy(ph < .28 ? a.clone().lerp(s, win(ph, 0, .28)) : ph < .5 ? s : along([s, ...out], win(ph, .5, 1))); });
      // calcium: through TRPV5, across the cell, out by NCX; faster when a thiazide lowers cell sodium
      const sp = 1 + blocked * .9; ncx.userData.set(Math.sin(t * 2.5 * sp) * .8); trp.userData.set(.6 + Math.sin(t * 3) * .12);
      cas.forEach((m, i) => { const u = ((t * .11 * sp + i / 3) % 1); m.position.copy(along([V(18, 40, -4 + i * 4), V(16, 20, 0), V(12, 2, i * 3 - 3), V(16, -20, 0), V(18, -38, i * 2)], u)); });
      nxNa.forEach((m, i) => { const u = ((t * .11 * sp + i / 3 + .5) % 1); m.position.copy(along([V(14, -38, 4 - i * 3), V(16, -20, 0), V(10, -8, i * 3)], u)); m.visible = u < .95; });
    }};
  }},
// ------------------------------------------------------------------------------------------------ ENaC, aldosterone
{id: 'enac', title: 'Collecting duct: ENaC, aldosterone and potassium', scale: 'Scale: nanometers. Slowed a great deal.', fog: .0055,
  cam: {pos: [0, 12, 102], at: [0, 3, 0]},
  steps: [
    {t: 'The principal cell', d: 'The last stretch of the tubule, the <b>collecting duct</b>, sets the final sodium and potassium in the urine. Its <b>principal cells</b> take in Na⁺ and hand out K⁺.'},
    {t: 'ENaC lets Na⁺ in, ROMK lets K⁺ out', d: 'Na⁺ flows in through the <b>epithelial sodium channel (ENaC)</b>. That leaves the urine side negative, which pulls K⁺ out through <b>ROMK</b>. The Na⁺/K⁺ pump below keeps both going. More sodium reaching here means more potassium lost.', cam: {pos: [0, 24, 70], at: [0, 12, 0]}, dur: 12},
    {t: 'Aldosterone turns the cell up', d: '<b>Aldosterone</b> (yellow) crosses from the blood, binds the <b>mineralocorticoid receptor</b>, and the pair switches on genes in the nucleus. Within hours the cell has <b>more ENaC channels and more pumps</b>, so it keeps more Na⁺ (and water) and loses more K⁺.', cam: {pos: [-10, 0, 100], at: [-4, 0, 0]}, dur: 14},
    {t: 'Amiloride and spironolactone', d: '<b>Amiloride</b> (and triamterene) plug ENaC from the urine side. <b>Spironolactone</b> and eplerenone sit in the mineralocorticoid receptor so aldosterone cannot use it. Either way Na⁺ stays in the urine and <b>K⁺ stays in the body</b>.', cam: {pos: [-6, 16, 96], at: [-6, 6, 0]}, dur: 12},
    {t: 'At the bedside', d: 'This is why these drugs are called potassium-sparing.', cl: 'Watch <b>potassium</b>: <b>hyperkalemia</b> risk rises with ACE inhibitors or ARBs, CKD, and <b>trimethoprim</b> (which also blocks ENaC). Too much aldosterone (primary aldosteronism) gives high blood pressure with low potassium; too little (Addison disease) gives low sodium and high potassium. <b>Lithium</b> enters through ENaC and causes nephrogenic diabetes insipidus; amiloride helps.', cam: {pos: [0, 10, 130], at: [0, 2, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, E = epi(K, sc, {top: [[-14, 0, 5], [-30, 8, 5], [0, -10, 5], [18, 0, 5]], bot: [[-12, 0, 8], [10, 8, 8]]});
    const en = [channel(K, E.top, -14, 0, 0x6fb2ff, {k: 3, col2: 0x8fc8ff, v: .6, rp: 2.2}), channel(K, E.top, -30, 8, 0x6fb2ff, {k: 3, col2: 0x8fc8ff, v: .6, rp: 2.2}), channel(K, E.top, 0, -10, 0x6fb2ff, {k: 3, col2: 0x8fc8ff, v: .6, rp: 2.2})];
    const romk = channel(K, E.top, 18, 0, 0xb48cff, {v: .7}), pumps = [rocker(K, E.bot, -12, 0, 0x4f8fe6, {size: [3, 7.8, 4]}), rocker(K, E.bot, 10, 8, 0x4f8fe6, {size: [3, 7.8, 4]})];
    const nuc = new T.Mesh(new T.SphereGeometry(11, 40, 28), K.mat(0x7a5ab0, {op: .45, rough: .6})); nuc.position.set(30, -2, -16); sc.add(nuc);
    const mr = K.blob(60, [3.2, 2.6, 2.6], 0x9a7bff); sc.add(mr); const ald = K.blob(22, [1.8, .8, 1.2], 0xffe08a, {glow: 0x302000}); sc.add(ald);
    const ami = drug(K, 1), spi = drug(K, 1, 0xff5a9a); sc.add(ami, spi);
    K.label('Tubule lumen (urine)', V(-36, 36, 0)); K.label('Blood side', V(-36, -34, 0)); K.label('ENaC', V(-14, 28, 0)); K.label('ROMK', V(18, 28, 0)); K.label('Na⁺/K⁺ pump', V(-12, -29, 0), {when: s => s >= 1});
    K.label('Nucleus', V(30, 10, -16), {when: s => s === 2}); K.label('Aldosterone', () => ald.position.clone().add(V(0, 2, 0)), {when: s => s === 2}); K.label('Mineralocorticoid receptor', () => mr.position.clone().add(V(0, 3, 0)), {when: s => s >= 2 && s <= 3});
    K.label('Amiloride', () => ami.position.clone().add(V(0, 2.4, 0)), {when: s => s >= 3}); K.label('Spironolactone', () => spi.position.clone().add(V(0, 2.4, 0)), {when: s => s >= 3});
    const mk = (r, c) => { const m = K.ion(r, c); sc.add(m); return m; };
    const nas = en.map(() => [0, 1, 2].map(() => mk(1.1, COL.na))), ks = [0, 1, 2].map(() => mk(1.4, COL.k));
    const bg = cloud(K, sc, 14, () => K.ion(1.1, COL.na, {glowI: .3}), [-44, 44, 26, 46, -18, 18]);
    let more = 0, blk = 0;
    return {update(t, step, lt) {
      E.wob(t); bg.update(t);
      // extra channels appear after aldosterone; blockers from step 3
      const tgt = step === 2 ? win(lt, 6, 10) : step >= 3 ? 1 : 0; more += (tgt - more) * .04; blk += ((step >= 3 ? 1 : 0) - blk) * .05;
      [en[1], en[2]].forEach(c => { c.scale.setScalar(Math.max(.001, more)); c.visible = more > .02; }); pumps[1].scale.setScalar(Math.max(.001, more)); pumps[1].visible = more > .02;
      en.forEach(c => c.userData.set(.55 + Math.sin(t * 3) * .1)); romk.userData.set(.6 + Math.sin(t * 2.6) * .1); pumps.forEach((p, i) => p.userData.set(Math.sin(t * 2.2 + i) * .6));
      // aldosterone path: blood → receptor → nucleus (step 2 only); with spironolactone it bounces off
      const ph = step === 2 ? clamp(lt / 7) : step >= 3 ? (t % 8) / 8 : 0;
      const mrHome = V(-28, -6, 4), nucIn = V(24, -2, -10);
      ald.visible = step >= 2; mr.visible = true;
      if (step === 2) { ald.position.copy(along([V(-30, -40, 6), V(-30, -20, 6), mrHome.clone().add(V(0, -2.5, 0))], win(ph, 0, .45))); mr.position.copy(mrHome.clone().lerp(nucIn, win(ph, .55, 1))); if (ph > .45) ald.position.copy(mr.position.clone().add(V(0, -2.5, 0))); }
      else { mr.position.copy(mrHome); ald.position.copy(along([V(-30, -40, 6), V(-30, -20, 6), V(-29, -10, 5), V(-34, -16, 8)], ph)); }
      spi.visible = blk > .05; spi.position.copy(mrHome.clone().add(V(0, -3, 0)).lerp(mrHome.clone().add(V(0, -2.6, 1.5)), blk)); spi.rotation.y = t * .4;
      ami.visible = blk > .05; ami.position.copy(V(-14, 44, 0).lerp(V(-14, 23.5, 0), blk)); ami.rotation.y = t * .3;
      // Na⁺ through each open channel, K⁺ out through ROMK
      const cnt = 1 + more * 2;
      nas.forEach((row, c) => row.forEach((m, i) => { const ch = en[c], x = ch.position.x, z = ch.position.z, u = ((t * .16 + i / 3 + c * .21) % 1);
        m.visible = c === 0 || more > .5; const stop = c === 0 && blk > .5;
        m.position.copy(stop ? V(x + Math.sin(t + i) * 3, 30 + i * 3, z + Math.cos(t + i) * 2) : along([V(x - 4 + i * 3, 40, z), V(x, 23, z), V(x, 17, z), V(x * .6, 2, z + i * 2), V(-12, -20, 0), V(-12, -36, i * 2)], u)); }));
      ks.forEach((m, i) => { const u = ((t * .13 * (1 + more * .6) * (blk > .5 ? .25 : 1) + i / 3) % 1); m.position.copy(along([V(-6, -36, 2 + i), V(-12, -20, 0), V(6, 4, -2 + i * 2), V(18, 17, 0), V(18, 23, 0), V(20 + i * 3, 40, -2)], u)); });
      void cnt;
    }};
  }},
// ------------------------------------------------------------------------------------------------ AQP2, ADH
{id: 'aqp2', title: 'ADH and aquaporin water channels', scale: 'Scale: nanometers (a water molecule is 0.3 nm, drawn larger). Slowed a great deal.', fog: .0055,
  cam: {pos: [0, 12, 102], at: [0, 3, 0]},
  steps: [
    {t: 'No ADH: the duct is waterproof', d: 'Without <b>antidiuretic hormone (ADH, vasopressin)</b>, the urine side of the collecting duct has <b>no water channels</b>. Water stays in the urine, which comes out large and dilute.'},
    {t: 'ADH binds the V2 receptor', d: 'When blood gets concentrated (or volume falls), the pituitary releases <b>ADH</b> (yellow). It binds the <b>V2 receptor</b> on the blood side, which switches on a G protein and floods the cell with <b>cAMP</b>.', cam: {pos: [-26, -8, 70], at: [-20, -12, 0]}, dur: 11},
    {t: 'Aquaporin-2 channels are inserted', d: 'cAMP activates protein kinase A, which sends <b>vesicles</b> packed with <b>aquaporin-2</b> to the urine side, where they fuse with the membrane.', cam: {pos: [0, 10, 96], at: [0, 6, 0]}, dur: 12},
    {t: 'Water crosses in single file', d: 'Water molecules now pass <b>single file</b> through each aquaporin, into the cell and out to the blood through <b>aquaporin-3 and -4</b>, which are always there. The pore lets water through but not protons or ions.', cam: {pos: [-4, 22, 46], at: [-6, 16, 0]}, dur: 12},
    {t: 'At the bedside', d: 'Too little ADH action makes huge volumes of dilute urine; too much keeps water and dilutes the blood.', cl: '<b>Central diabetes insipidus</b> (no ADH: pituitary surgery, head injury) responds to <b>desmopressin</b>. <b>Nephrogenic DI</b> (receptor does not respond: <b>lithium</b>, hypercalcemia, hypokalemia) does not. <b>SIADH</b> causes <b>hyponatremia</b>; treat with fluid restriction, salt tablets or a V2 blocker such as tolvaptan, and correct sodium slowly. Alcohol blocks ADH release.', cam: {pos: [0, 10, 130], at: [0, 2, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, XS = [-26, -8, 10, 28], E = epi(K, sc, {top: XS.map(x => [x, 0, 5]), bot: [[-20, 0, 6], [6, 0, 5], [30, 0, 5], [-6, 0, 5]]});
    const v2 = sevenTM(K, E.bot, -20, 0, 0x6fb2ff, {col2: 0x4f8fe6}), ac = K.blob(60, [3.2, 2.4, 2.6], 0x7ae0a0); ac.position.set(-6, -15.5, 0); sc.add(ac);
    const gs = K.blob(40, [2.4, 2, 2], 0xff7aa8); sc.add(gs); const adh = K.blob(24, [1.8, 1, 1.2], 0xffd27a, {glow: 0x302000}); sc.add(adh);
    const aq3 = [channel(K, E.bot, 6, 0, 0x7fc6ff, {v: .5, n: 35}), channel(K, E.bot, 30, 0, 0x7fc6ff, {v: .5, n: 35})];
    const aq2 = XS.map(x => channel(K, E.top, x, 0, 0x5aa8ff, {col2: 0x8fd0ff, v: .5, n: 35}));
    const ves = XS.map((x, i) => { const g = vesicle(K, 4.2); const c = K.blob(30, [2.2, 2.2, 2.2], 0x5aa8ff); c.position.y = 3.6; g.add(c); g.userData.home = V(x + 2, -2 - (i % 2) * 5, (i % 2 ? -4 : 4)); sc.add(g); return g; });
    const camp = [...Array(16)].map(() => K.ion(.45, COL.camp)); camp.forEach(m => sc.add(m));
    K.label('Tubule lumen (urine)', V(-36, 36, 0)); K.label('Blood side', V(-36, -34, 0)); K.label('V2 receptor', V(-20, -28, 0)); K.label('ADH', () => adh.position.clone().add(V(0, 2, 0)), {when: s => s >= 1 && s <= 2});
    K.label('Aquaporin-2 vesicles', V(-8, 2, 4), {when: s => s <= 2}); K.label('Aquaporin-2', V(-8, 28, 0), {when: s => s >= 3}); K.label('Aquaporin-3/4', V(30, -28, 0), {when: s => s >= 3}); K.label('cAMP', V(0, -8, 4), {when: s => s === 1});
    const waters = [...Array(26)].map(() => { const w = water(K); sc.add(w); return w; });
    const lw = cloud(K, sc, 22, () => water(K), [-44, 44, 25, 46, -18, 18], 1.6);
    let ins = 0;
    return {update(t, step, lt) {
      E.wob(t); lw.update(t);
      const tgt = step === 2 ? win(lt, 2, 8) : step >= 3 ? 1 : 0; ins += (tgt - ins) * .05;
      // ADH arrives (step 1 on), G protein and cAMP
      const on = step >= 1; adh.visible = on; adh.position.copy(V(-20, -42, 0).lerp(V(-20, -25.5, 0), step === 1 ? win(lt, .3, 3) : on ? 1 : 0)); adh.rotation.y = t * .5;
      gs.position.copy(V(-16, -12, 2).lerp(V(-8, -12.5, 1), on ? win(step === 1 ? lt : 9, 3, 5) : 0));
      camp.forEach((m, i) => { const u = ((t * .2 + i / 16) % 1); m.visible = on && (step > 1 || lt > 5); m.position.set(-6 + Math.cos(i * 2.4) * u * 26, -13 + u * 22 * Math.abs(Math.sin(i * 1.7)), Math.sin(i * 2.4) * u * 14); });
      // vesicles travel up and fuse; channels appear
      ves.forEach((g, i) => { const k = clamp(ins * 1.4 - i * .1); const top = V(XS[i], 15.5, 0); g.position.copy(g.userData.home.clone().lerp(top, ease(k / .8))); const f = clamp((k - .8) / .2); g.scale.setScalar(Math.max(.001, 1 - f)); g.visible = f < .99; });
      aq2.forEach((c, i) => { const f = clamp((clamp(ins * 1.4 - i * .1) - .8) / .2); c.scale.setScalar(Math.max(.001, f)); c.visible = f > .02; c.userData.set(.5); });
      // water single file through open channels, then out through aquaporin-3/4
      waters.forEach((w, i) => { const ch = i % 4, open = clamp((clamp(ins * 1.4 - ch * .1) - .8) / .2) > .9; const x = XS[ch], ax = i % 2 ? 6 : 30, u = ((t * .1 + i / 26 * 3) % 1);
        w.visible = open; if (!open) return; w.position.copy(along([V(x + Math.sin(i) * 6, 40, Math.cos(i) * 6), V(x, 24, 0), V(x, 16, 0), V((x + ax) / 2 + Math.sin(i * 3) * 5, 0, Math.cos(i * 2) * 6), V(ax, -16, 0), V(ax, -24, 0), V(ax + Math.sin(i) * 5, -40, Math.cos(i) * 5)], u)); w.rotation.set(t + i, t * .7, 0); });
    }};
  }},
// ------------------------------------------------------------------------------------------------ glomerular filter
{id: 'podocyte', title: 'The glomerular filter: podocytes and the slit diaphragm', scale: 'Scale: nanometers, layers squeezed together (the real barrier is about 0.3 µm thick). Slowed a great deal.', fog: .005,
  cam: {pos: [30, 26, 100], at: [0, 6, 0]},
  steps: [
    {t: 'Three layers between blood and urine', d: 'Blood in the glomerular capillary (top) is filtered through three layers: a <b>fenestrated endothelium</b> full of holes, the <b>glomerular basement membrane (GBM)</b>, a gel of collagen IV with negative charges, and the interlocking <b>foot processes of podocytes</b>.'},
    {t: 'Water and small solutes pass', d: 'Water, sodium, glucose, urea and creatinine pass all three layers easily and become the filtrate in Bowman space (bottom), about <b>180 liters a day</b>.', cam: {pos: [8, 6, 60], at: [0, 6, 0]}, dur: 11},
    {t: 'Albumin is held back', d: 'Albumin (orange) is just big enough and negatively charged, so the GBM and the <b>slit diaphragm</b> (a zipper of <b>nephrin</b> between foot processes, gold) turn it back. Healthy urine has almost none.', cam: {pos: [-16, 2, 54], at: [0, 2, 0]}, dur: 12},
    {t: 'Nephrotic syndrome: the foot processes flatten', d: 'When podocytes are injured the foot processes <b>flatten and fuse</b> (effacement) and the slit diaphragms are lost. Albumin pours through.', cam: {pos: [24, 12, 76], at: [0, 2, 0]}, dur: 12},
    {t: 'At the bedside', d: 'Protein in the urine is a sign of glomerular injury and of higher kidney and heart risk.', cl: '<b>Nephrotic syndrome</b>: protein over 3.5 g/day, low albumin, <b>edema</b>, high lipids and a tendency to <b>clot</b> (renal vein thrombosis). Causes: minimal change disease (children, responds to steroids), FSGS, membranous nephropathy, <b>diabetic kidney disease</b>. Measure the urine albumin-to-creatinine ratio. <b>ACE inhibitors or ARBs</b> and <b>SGLT2 inhibitors</b> lower glomerular pressure and slow the damage.', cam: {pos: [30, 26, 110], at: [0, 6, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K;
    // fenestrated endothelium: a slab with round holes
    const sh = new T.Shape(); sh.moveTo(-46, -24); sh.lineTo(46, -24); sh.lineTo(46, 24); sh.lineTo(-46, 24); sh.lineTo(-46, -24);
    for (let x = -38; x <= 38; x += 12) for (let z = -18; z <= 18; z += 12) { const h = new T.Path(); h.absarc(x + ((z / 12) % 2 ? 6 : 0), z, 3.2, 0, TAU, true); sh.holes.push(h); }
    const endo = new T.Mesh(new T.ExtrudeGeometry(sh, {depth: 2.4, bevelEnabled: true, bevelSize: .8, bevelThickness: .8, bevelSegments: 3, curveSegments: 16}), K.mat(0xe08a8a, {rough: .5, coat: .4})); endo.rotation.x = -Math.PI / 2; endo.position.y = 22; sc.add(endo);
    // GBM: translucent gel with a collagen IV mesh and negative charges
    const gbm = new T.Mesh(new T.BoxGeometry(92, 9, 48), K.mat(0x9d8fc4, {op: .32, rough: .9, sheen: .3})); gbm.position.y = 14; sc.add(gbm);
    for (let i = 0; i < 46; i++) { const a = V(-44 + K.rnd() * 88, 10 + K.rnd() * 8, -22 + K.rnd() * 44), b = a.clone().add(V((K.rnd() - .5) * 20, (K.rnd() - .5) * 4, (K.rnd() - .5) * 20)); sc.add(K.tube([a, a.clone().lerp(b, .5).add(V(0, 1, 0)), b], .32, 0xcfc4ff, {rough: .6})); }
    const neg = []; for (let i = 0; i < 60; i++) neg.push(V(-44 + K.rnd() * 88, 10 + K.rnd() * 8, -22 + K.rnd() * 44)); sc.add(K.beads(neg, .35, 0x5a9dff, {glow: 0x203a80}));
    // podocyte foot processes (alternating from two cells) and their cell bodies
    const feet = []; for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.CapsuleGeometry(3, 42, 10, 20), K.mat(i % 2 ? 0xc58bff : 0x9f6bf0, {rough: .45, coat: .4})); m.rotation.x = Math.PI / 2; m.position.set(-40 + i * 10, 6.5, 0); sc.add(m); feet.push(m); }
    const pa = K.blob(110, [16, 6, 14], 0x9f6bf0), pb = K.blob(110, [16, 6, 14], 0xc58bff); pa.position.set(-22, -12, -6); pb.position.set(22, -12, 6); sc.add(pa, pb);
    [-35, -15, 5, 25].forEach(x => sc.add(K.tube([V(x, 4, -6), V(x - 3, -2, -6), V(-22, -8, -6)], 1.6, 0x9f6bf0))); [-25, -5, 15, 35].forEach(x => sc.add(K.tube([V(x, 4, 6), V(x + 3, -2, 6), V(22, -8, 6)], 1.6, 0xc58bff)));
    // slit diaphragm zipper in each gap
    const sd = []; for (let g = 0; g < 8; g++) for (let z = -22; z <= 22; z += 1.1) sd.push(V(-35 + g * 10 + ((Math.round(z / 1.1) % 2) ? 1.2 : -1.2), 4.2, z)); const zip = K.beads(sd, .42, 0xffd060, {glow: 0x302000}); sc.add(zip);
    K.label('Blood in the capillary', V(-30, 34, 0)); K.label('Fenestrated endothelium', V(30, 25, 10)); K.label('Basement membrane (GBM)', V(34, 17, 14)); K.label('Podocyte foot processes', V(-30, 8, 20)); K.label('Slit diaphragm (nephrin)', V(-5, 4, 22), {when: s => s >= 2 && s <= 2});
    K.label('Albumin', V(0, 28, 8), {when: s => s === 2 || s === 3}); K.label('Bowman space (filtrate)', V(32, -16, 18));
    const small = [...Array(30)].map((_, i) => { const m = i % 5 === 0 ? hexa(K, .9) : K.ion(.5, i % 3 ? COL.water : COL.na, {glowI: .4}); sc.add(m); return m; });
    const alb = [...Array(7)].map(() => { const b = K.blob(40, [3, 2.2, 2.2], 0xffb04a); sc.add(b); return b; });
    let eff = 0;
    return {update(t, step, lt) {
      eff += ((step >= 3 ? 1 : 0) - eff) * .03;
      feet.forEach(m => { m.scale.set(1 + eff * .72, 1, 1 - eff * .35); m.position.y = 6.5 + eff * .6; }); zip.visible = eff < .5;
      small.forEach((m, i) => { const g = i % 8, x = -35 + g * 10, u = ((t * .09 + i / 30) % 1), fx = -38 + Math.round((x + 38) / 12) * 12;
        m.position.copy(along([V(fx + Math.sin(i) * 2, 38, ((i % 4) - 1.5) * 10), V(fx, 22, ((i % 4) - 1.5) * 10), V(x, 12, ((i % 4) - 1.5) * 8), V(x, 4, ((i % 4) - 1.5) * 8), V(x + Math.sin(i * 2) * 4, -26, ((i % 4) - 1.5) * 9)], u)); });
      alb.forEach((b, i) => { const u = ((t * .07 + i / 7) % 1), x = -30 + i * 10, z = ((i % 3) - 1) * 9, leak = eff > .5 && i % 2 === 0;
        b.position.copy(leak ? along([V(x, 38, z), V(x - 2, 22, z), V(x, 12, z), V(x + 1, 6, z), V(x, -24, z)], u) : along([V(x, 38, z), V(x - 2, 25, z), V(x, 19.5, z), V(x + 3, 30, z), V(x + 1, 40, z)], u)); b.rotation.set(t * .3 + i, t * .2, 0); });
    }};
  }},
// ------------------------------------------------------------------------------------------------ SGLT2
{id: 'sglt2', title: 'Proximal tubule: SGLT2 and the gliflozins', scale: 'Scale: nanometers (brush border microvilli shortened). Slowed a great deal.', fog: .0055,
  cam: {pos: [0, 12, 118], at: [0, 4, 0]},
  steps: [
    {t: 'The proximal tubule brush border', d: 'The first part of the tubule takes back about <b>two-thirds of the filtrate</b> and normally <b>all of the glucose</b>. Its urine side is a dense <b>brush border</b> of microvilli to give it more surface.'},
    {t: 'SGLT2 brings in sodium and glucose together', d: '<b>SGLT2</b> (blue) uses sodium flowing into the cell to drag a <b>glucose</b> molecule (hexagon) in with it. Glucose leaves to the blood through <b>GLUT2</b>; sodium through the pump. SGLT2 does about 90% of glucose reabsorption.', cam: {pos: [-12, 24, 54], at: [-14, 14, 0]}, dur: 12},
    {t: 'Too much glucose: the carriers saturate', d: 'When blood glucose rises above about <b>180 mg/dL</b>, the carriers are all busy (the transport maximum). Extra glucose stays in the urine and pulls water with it: <b>glucosuria and polyuria</b> in uncontrolled diabetes.', cam: {pos: [0, 30, 90], at: [0, 16, 0]}, dur: 11},
    {t: 'A gliflozin blocks SGLT2', d: '<b>Empagliflozin, dapagliflozin</b> and other gliflozins (magenta) sit in SGLT2. Glucose and sodium stay in the urine. More sodium reaching the macula densa makes the afferent arteriole tighten, which <b>lowers pressure in the glomerulus</b> and protects it.', cam: {pos: [-6, 26, 70], at: [-4, 16, 0]}, dur: 12},
    {t: 'At the bedside', d: 'Gliflozins lower glucose modestly but protect the heart and kidneys, even without diabetes.', cl: 'Used in <b>heart failure</b> and <b>CKD</b>. Watch for <b>euglycemic DKA</b> (ketoacidosis with glucose under 250 mg/dL): hold them for 3 days before surgery (4 for ertugliflozin) and when not eating. Expect genital yeast infections, volume loss, and a small early creatinine rise.', cam: {pos: [0, 12, 130], at: [0, 4, 0]}},
  ],
  build(K, sc) {
    const {T, V} = K, SG = [[-14, 6], [8, -8]], E = epi(K, sc, {top: SG.map(([x, z]) => [x, z, 9]), bot: [[-14, 0, 8], [16, 0, 9]]});
    const sg = SG.map(([x, z]) => rocker(K, E.top, x, z, 0x5ac8f5, {col2: 0x48a8e0}));
    const glut = rocker(K, E.bot, 16, 0, 0x7ae0a0, {size: [3, 8, 4]}), pump = rocker(K, E.bot, -14, 0, 0x4f8fe6, {size: [3, 7.8, 4]});
    // microvilli (brush border), clear of the carriers
    const cap = new T.CapsuleGeometry(2, 14, 6, 14), mv = []; for (let x = -42; x <= 42; x += 8) for (let z = -18; z <= 18; z += 8) { if (SG.some(([a, b]) => Math.hypot(x - a, z - b) < 10)) continue; mv.push([x + (K.rnd() - .5) * 2, z + (K.rnd() - .5) * 2]); }
    const im = new T.InstancedMesh(cap, K.mat(0xe9c98a, {rough: .5, sheen: .4}), mv.length), m4 = new T.Matrix4(), q = new T.Quaternion();
    mv.forEach(([x, z], i) => { m4.compose(V(x, 31, z), q, V(1, 1, 1)); im.setMatrixAt(i, m4); }); sc.add(im);
    const gl = [drug(K, 1.1), drug(K, 1.1)]; gl.forEach(d => sc.add(d));
    K.label('Tubule lumen (urine)', V(-36, 44, 0)); K.label('Brush border', V(30, 40, 10)); K.label('Blood side', V(-36, -34, 0)); K.label('SGLT2', V(-14, 27, 6)); K.label('GLUT2', V(16, -29, 0), {when: s => s >= 1}); K.label('Na⁺/K⁺ pump', V(-14, -29, 0), {when: s => s >= 1});
    K.label('Gliflozin', () => gl[0].position.clone().add(V(0, 2.4, 0)), {when: s => s >= 3}); K.label('Glucose left in the urine', V(30, 26, -6), {when: s => s === 2 || s === 3});
    const carried = SG.map(() => ({g: hexa(K), na: K.ion(1.1, COL.na)})); carried.forEach(c => sc.add(c.g, c.na));
    const extra = [...Array(14)].map(() => { const h = hexa(K); sc.add(h); return h; });
    let blk = 0;
    return {update(t, step, lt) {
      E.wob(t); blk += ((step >= 3 ? 1 : 0) - blk) * .05; const b = blk > .5;
      const P = 7, ph = (t % P) / P; glut.userData.set(Math.sin(t * 2.4) * .8); pump.userData.set(Math.sin(t * 2.2) * .6);
      sg.forEach((r, k) => { const p2 = (ph + k * .37) % 1, v = b ? 1 : p2 < .3 ? 1 : p2 < .42 ? 1 - 2 * win(p2, .3, .42) : p2 < .62 ? -1 : p2 < .78 ? -1 + 2 * win(p2, .62, .78) : 1; r.userData.set(v);
        const [x, z] = SG[k], c = carried[k], site = V(x, 20, z), st = V(x + 6, 40, z + 3), stN = V(x - 6, 40, z - 3);
        gl[k].visible = blk > .05; gl[k].position.copy(V(x, 44, z).lerp(V(x, 23.5, z), blk)); gl[k].rotation.y = t * .3;
        if (b) { c.g.position.copy(st.clone().add(V(Math.sin(t + k) * 2, Math.sin(t * 1.3), 0))); c.na.position.copy(stN.clone().add(V(0, Math.sin(t * 1.5 + k), Math.cos(t) * 2))); return; }
        c.g.position.copy(p2 < .28 ? st.clone().lerp(site.clone().add(V(1, 0, 0)), win(p2, 0, .28)) : p2 < .5 ? site.clone().add(V(1, -1.2 * win(p2, .42, .5), 0)) : along([site, V(x * .5, 4, z), V(16, -20, 0), V(16, -38, z)], win(p2, .5, 1)));
        c.na.position.copy(p2 < .28 ? stN.clone().lerp(site.clone().add(V(-1.2, 0, 0)), win(p2, 0, .28)) : p2 < .5 ? site.clone().add(V(-1.2, 0, 0)) : along([site, V(-10, 2, 0), V(-14, -20, 0), V(-14, -38, 0)], win(p2, .5, 1))); });
      // glucose that the carriers cannot catch flows on down the tubule
      const n = step === 2 ? 8 : step >= 3 ? 14 : 0; extra.forEach((h, i) => { h.visible = i < n; const u = ((t * .05 + i / 14) % 1); h.position.set(-48 + u * 96, 40 + Math.sin(i * 2.1) * 4, -16 + (i * 7) % 32); h.rotation.z = t + i; });
    }};
  }},
// ------------------------------------------------------------------------------------------------ RAAS
{id: 'raas', title: 'Renin, angiotensin and ACE: the RAAS molecules', scale: 'Scale: nanometers. Peptides drawn as beads, one per amino acid. Slowed a great deal.', fog: .005,
  cam: {pos: [0, 6, 110], at: [0, 2, 0]},
  steps: [
    {t: 'Renin is released', d: 'When the kidney senses <b>low pressure</b>, low sodium at the macula densa, or sympathetic (β1) drive, the juxtaglomerular cells release the enzyme <b>renin</b> (green) into the blood. The liver keeps the blood full of <b>angiotensinogen</b> (large peach protein).'},
    {t: 'Renin snips off angiotensin I', d: 'Renin cuts the first <b>10 amino acids</b> off angiotensinogen. This short peptide is <b>angiotensin I</b>, which does very little by itself.', cam: {pos: [-28, 20, 56], at: [-22, 16, 0]}, dur: 12},
    {t: 'ACE trims it to angiotensin II', d: '<b>Angiotensin-converting enzyme (ACE)</b>, mostly on the lining of lung capillaries (bottom), clips off two more amino acids. The 8 amino acid <b>angiotensin II</b> is the active hormone. ACE also breaks down <b>bradykinin</b>.', cam: {pos: [-6, 0, 58], at: [-6, -8, 0]}, dur: 12},
    {t: 'Angiotensin II acts on AT1 receptors', d: 'Angiotensin II binds <b>AT1 receptors</b> (purple): arterioles constrict, the adrenal makes <b>aldosterone</b> (salt and water kept), ADH and thirst rise, and the <b>efferent arteriole</b> tightens to hold up the filtration rate.', cam: {pos: [22, 0, 56], at: [24, -10, 0]}, dur: 11},
    {t: 'ACE inhibitors and ARBs', d: 'An <b>ACE inhibitor</b> (lisinopril, magenta) blocks ACE: no angiotensin II, and <b>bradykinin builds up</b> (blue chains). An <b>ARB</b> (losartan, pink) blocks the AT1 receptor instead and leaves bradykinin alone.', cl: 'Expect a small creatinine rise (up to about 30% is accepted) and watch <b>potassium</b>. Avoid in <b>pregnancy</b> and in bilateral renal artery stenosis. Bradykinin causes the ACE inhibitor <b>dry cough</b> and <b>angioedema</b> (switching to an ARB fixes the cough). Do not combine ACE inhibitors, ARBs or aliskiren.', cam: {pos: [0, 6, 112], at: [0, 2, 0]}, dur: 12},
  ],
  build(K, sc) {
    const {T, V} = K, mem = K.membrane(96, 40, {th: 2.2, hole: (x, z) => (x + 8) ** 2 + z * z < 30 || (x - 26) ** 2 + z * z < 28}); mem.position.y = -24; sc.add(mem);
    const ace = K.blob(140, [6.5, 5, 5], 0x5ac8f5); ace.position.set(-8, -14, 0); sc.add(ace); sc.add(K.tube([V(-8, -18, 0), V(-8, -24, 0)], 1, 0x5ac8f5));
    const at1 = sevenTM(K, mem, 26, 0, 0xb48cff, {col2: 0x9a6bf0});
    const ren = K.blob(90, [4.4, 4, 4], 0x7ae0a0); sc.add(ren);
    const agt = K.blob(180, [7.5, 6.2, 6.5], 0xffb48a); agt.position.set(-8, 18, 0); sc.add(agt);
    const AA = [0xff8a6a, 0xffd27a, 0x8fd0ff, 0xc9a0ff, 0x7ae0a0, 0xffb0d0, 0xa8e0ff, 0xffe08a, 0xff9a5a, 0xb8ffb0];
    const pep = AA.map(c => { const m = K.ball(1, c, {rough: .4}); sc.add(m); return m; });
    const aceI = drug(K, 1.1), arb = drug(K, 1.1, 0xff7ab0); sc.add(aceI, arb);
    const brady = [...Array(4)].map(() => { const g = new T.Group(); for (let i = 0; i < 9; i++) { const b = K.ball(.75, 0x8fc8ff); b.position.set(i * 1.3 - 5, Math.sin(i) * .6, 0); g.add(b); } sc.add(g); return g; });
    const spark = K.ion(1.6, 0xffffff, {glow: 0xffffff, glowI: 1.5}); sc.add(spark);
    K.label('Angiotensinogen', V(-8, 27, 0)); K.label('Renin', () => ren.position.clone().add(V(0, 4.5, 0))); K.label('ACE (lung capillary lining)', V(-8, -6, 0)); K.label('AT1 receptor', V(26, -14, 0));
    K.label('Angiotensin I', () => pep[4].position.clone().add(V(0, 2, 0)), {when: s => s === 1 || s === 2}); K.label('Angiotensin II', () => pep[3].position.clone().add(V(0, 2, 0)), {when: s => s === 2 || s === 3});
    K.label('ACE inhibitor', () => aceI.position.clone().add(V(0, 2.4, 0)), {when: s => s === 4}); K.label('ARB', () => arb.position.clone().add(V(0, 2.4, 0)), {when: s => s === 4}); K.label('Bradykinin builds up', () => brady[0].position.clone().add(V(0, 2, 0)), {when: s => s === 4});
    // chain shapes: on the protein (tail), as Ang I, as Ang II on the receptor
    const tail = i => V(-15.5 - (9 - i) * 1.9, 19 + Math.sin(i * .9) * 1.2, Math.cos(i * .7) * 1.2);
    const free = (c, i, t) => c.clone().add(V((i - 4.5) * 1.75, Math.sin(i * 1.3 + t * 2) * .7, Math.cos(i * .9 + t * 1.7) * .7));
    return {update(t, step, lt) {
      mem.userData.wob(t); const blk = step === 4, P = 12, ph = (t % P) / P;
      // renin drifts in to the cut site
      const cutAt = V(-15, 20, 0); ren.position.copy(V(-34, 32, 6).lerp(cutAt.clone().add(V(-1, 4.2, 1)), win(ph, 0, .15)).lerp(V(-36, 34, -8), win(ph, .3, .45))); ren.rotation.y = t * .2;
      spark.visible = (ph > .14 && ph < .2) || (ph > .55 && ph < .6 && !blk); spark.position.copy(ph < .3 ? cutAt : V(-7.5, -6.5, 0)); spark.scale.setScalar(1.2 + Math.sin(t * 30) * .4);
      const c1 = along([V(-22, 20, 0), V(-24, 10, 4), V(-12, -2, 2), V(-9, -6, 0)], win(ph, .2, .5));
      const c2 = along([V(-9, -6, 0), V(6, 0, 2), V(20, -4, 1), V(26, -10, 0)], win(ph, .62, .85));
      pep.forEach((m, i) => {
        if (ph < .18) m.position.copy(tail(i));
        else if (ph < .52 || (blk && ph < 1)) m.position.copy(free(c1, i, t));
        else if (i >= 8) m.position.copy(V(-6 + (i - 8) * 2, -6, 0).lerp(V(4 + i * 2, 10 + i, 8), win(ph, .58, .8)));   // His-Leu clipped off
        else m.position.copy(free(c2, i, t).lerp(V(26 + Math.cos(i) * 2, -14 + i * .55, Math.sin(i) * 2), win(ph, .85, .9)));
        m.visible = !(i >= 8 && ph > .8); });
      at1.children.forEach(h => h.material.emissive?.setHex(ph > .88 && !blk ? 0x301040 : 0));
      aceI.visible = blk; aceI.position.set(-8, -8.2, 1); aceI.rotation.y = t * .3;
      arb.visible = blk; arb.position.set(26, -18.5, 0); arb.rotation.y = t * .3;
      brady.forEach((g, i) => { g.visible = blk; g.position.set(-30 + i * 18 + Math.sin(t * .4 + i) * 4, 4 + Math.sin(t * .5 + i * 2) * 6, -6 + i * 3); g.rotation.set(t * .2 + i, t * .3, 0); });
    }};
  }},
];
