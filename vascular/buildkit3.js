// buildkit3.js: cutaway drawings for every built vascular case (buildkit.js), drawn from the same choices as the 3D body:
// the wound in layers with the closure that was used and what has gone wrong in it, the lower leg and forearm compartments
// with the fasciotomy cuts, the vessel cut lengthwise (clot, plaque, aneurysm, tear, injury, vein clot), the aortic repair
// and the dialysis fistula. Used by the "🔪 Cutaway" tab under the case name and as a step in Step by step.
// Drawn in 640 x 360 with the helpers of buildkit2.js; names go in the numbered list, not on the picture.
(() => {
  const K = window.CASEBUILD_KIT; if (!K || !K._img) return;
  const {OPS, CLOSED, SITE, isOp, sn} = K, {plain, el, ln, sm, poly, blob, txt, M, rng, r1} = K._img, TAU = Math.PI * 2;
  const P = {bg: '#0d1317', skin: '#d8a283', skinD: '#b97f66', fat: '#e2bd58', fatD: '#c79e3c', fascia: '#f3efe2', mus: '#a53b36', musD: '#7c2824', art: '#d6362e', artW: '#f08a7a', vein: '#3a5cc0', veinW: '#7f9be6', nerve: '#f2dc4e', bone: '#ece4cc', boneD: '#bfb392',
    blood: '#6d0e12', clot: '#3d0709', pus: '#cdd07a', lymph: 'rgba(244,230,150,.82)', metal: '#e6edf2', nylon: '#1b2c74', glue: 'rgba(206,186,226,.75)', foam: '#141417', drape: 'rgba(196,230,255,.35)', graft: '#f4f1e6', dusky: '#5a3946', plaque: '#e8cf7a', calc: '#fbf7e6', loop: '#2f86dc', gut: '#d9938c'};
  const fibers = (c, x0, y0, x1, y1, seed, col = P.musD, n = 60) => { const r = rng(seed); c.save(); c.globalAlpha = 0.55; for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); ln(c, [[x, y], [x + 14 + r() * 22, y + (r() - 0.5) * 3]], col, 1.6); } c.restore(); };
  const lobules = (c, x0, y0, x1, y1, seed, skip) => { const r = rng(seed); for (let i = 0; i < 150; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (skip && skip(x, y)) continue; el(c, x, y, 7 + r() * 6, 5 + r() * 4, null, r() * 3, P.fatD, 1.2); } };
  const arrow = (c, x0, y0, x1, y1, col = '#fff', lw = 3) => { const a = Math.atan2(y1 - y0, x1 - x0); ln(c, [[x0, y0], [x1, y1]], col, lw); poly(c, [[x1, y1], [x1 - 11 * Math.cos(a - 0.45), y1 - 11 * Math.sin(a - 0.45)], [x1 - 11 * Math.cos(a + 0.45), y1 - 11 * Math.sin(a + 0.45)]], col); };
  const vessel = (c, x, y, r, kind, o = {}) => { el(c, x, y, r + (kind === 'a' ? 4 : 2.5), r + (kind === 'a' ? 4 : 2.5), kind === 'a' ? P.artW : P.veinW); el(c, x, y, r, r * (o.flat || 1), o.clot ? P.clot : kind === 'a' ? P.art : P.vein); if (o.patch) { c.save(); c.beginPath(); c.arc(x, y, r + 2, -2.4, -0.74); c.strokeStyle = P.graft; c.lineWidth = 6; c.stroke(); c.restore(); } if (o.graft) el(c, x, y, r + 3, r + 3, null, 0, P.graft, 5); };

  // ------------------------------------------------------------------ the wound in layers
  // o: {site: 'neck' | 'groin' | 'belly' | 'leg' | 'arm', clo, comp, pod, repair: 'patch' | 'graft' | 'none' | 'gone' | 'avf', open: closure leaves it open}
  function woundCut(c, o) {
    const mk = [], site = o.site, comp = o.comp, closed = CLOSED.includes(o.clo), yF0 = site === 'neck' ? 150 : site === 'belly' ? 190 : 176;
    const bul = comp === 'hematoma' ? 30 : comp === 'ssi' || comp === 'deep' ? 14 : comp === 'lymph' ? 16 : 0;
    const yS = x => 64 - bul * Math.exp(-Math.pow((x - 320) / 130, 2)), yF = x => yF0 - (comp === 'hematoma' && site === 'neck' ? 0 : 0) + 4 * Math.sin(x / 90);
    const gapTop = !closed ? (o.clo === 'graft' ? 150 : 170) : comp === 'dehisc' ? 74 : 0, gapDeep = !closed || (comp === 'dehisc' && site === 'belly' && o.deepGap);
    // deep bed
    c.fillStyle = site === 'belly' ? '#3a2326' : P.mus; c.fillRect(0, yF0 - 6, 640, 366 - yF0); if (site !== 'belly') fibers(c, 0, yF0 + 6, 640, 356, 'f' + site);
    // fat
    c.beginPath(); for (let x = 0; x <= 640; x += 10) c.lineTo(x, yS(x) + 15); for (let x = 640; x >= 0; x -= 10) c.lineTo(x, yF(x)); c.closePath(); c.fillStyle = P.fat; c.fill();
    lobules(c, 0, 82, 640, yF0 - 4, 'l' + site, (x, y) => y < yS(x) + 22 || y > yF(x) - 8);
    if (site === 'neck') { sm(c, [[0, 112], [160, 108 - bul * 0.3], [320, 106 - bul * 0.7], [480, 108 - bul * 0.3], [640, 112]], P.mus, 7); mk.push(M(92, 110, 'Platysma', 'A paper-thin muscle in the fat of the neck. It is stitched as its own layer; blood collecting under it is held tight against the windpipe.')); }
    // fascia: the strength layer
    sm(c, Array.from({length: 33}, (_, i) => [i * 20, yF(i * 20)]), P.fascia, site === 'belly' ? 9 : 5);
    // skin
    c.beginPath(); for (let x = 0; x <= 640; x += 10) c.lineTo(x, yS(x)); for (let x = 640; x >= 0; x -= 10) c.lineTo(x, yS(x) + 16); c.closePath(); c.fillStyle = P.skin; c.fill(); sm(c, Array.from({length: 33}, (_, i) => [i * 20, yS(i * 20) + 1]), P.skinD, 2.5);
    if (comp === 'ssi' || comp === 'deep') { c.save(); c.globalAlpha = 0.55; c.beginPath(); for (let x = 180; x <= 460; x += 10) c.lineTo(x, yS(x)); for (let x = 460; x >= 180; x -= 10) c.lineTo(x, yS(x) + 16); c.closePath(); c.fillStyle = '#d2342c'; c.fill(); c.restore(); }
    if (comp === 'hematoma') { c.save(); c.globalAlpha = 0.5; c.beginPath(); for (let x = 150; x <= 490; x += 10) c.lineTo(x, yS(x)); for (let x = 490; x >= 150; x -= 10) c.lineTo(x, yS(x) + 16); c.closePath(); c.fillStyle = '#5b2a66'; c.fill(); c.restore(); }
    // ---- what lies under the fascia
    const dy = yF0 + 70;
    if (site === 'neck') {
      blob(c, 468, dy - 26, 96, 34, P.musD, 'scm', 0.08, 0.12); fibers(c, 380, dy - 52, 560, dy, 'scmf', '#5e1d1a', 26); mk.push(M(520, dy - 28, 'Sternocleidomastoid muscle', 'Pulled back to reach the artery; the cut runs along its front edge.'));
      vessel(c, 300, dy, 22, 'a', {patch: o.repair === 'patch', clot: comp === 'stroke'}); vessel(c, 372, dy + 4, 27, 'v', {flat: comp === 'hematoma' ? 0.5 : 0.82}); el(c, 340, dy + 34, 6, 6, P.nerve);
      mk.push(M(262, dy + 10, 'Carotid artery' + (o.repair === 'patch' ? ' with its patch' : ''), comp === 'stroke' ? 'Clot has formed on the raw inner surface where the plaque was removed: nothing passes to the brain on this side.' : 'The plaque has been peeled out and the opening closed with a patch (white), which keeps it from narrowing.', [296, dy - 22]));
      mk.push(M(420, dy + 22, 'Internal jugular vein', comp === 'hematoma' ? 'Squashed flat by the blood: the veins and lymph of the voice box cannot drain, so its lining swells. That swelling, more than the push on the windpipe, closes the airway.' : 'Lies just outside the artery in the same sheath.'));
      mk.push(M(340, dy + 64, 'Vagus nerve', 'Between and behind the artery and vein. Its branch to the voice box is why a hoarse voice can follow this operation. The tongue nerve (hypoglossal) crosses the artery higher up.', [340, dy + 36]));
      el(c, 150, dy + 14, 54, 44, '#10181d', 0, '#c7d3da', 5); mk.push(M(150, dy + 14, 'Windpipe', comp === 'hematoma' ? 'Pushed across and narrowed. Noisy breathing, a changed voice or trouble swallowing mean the wound is opened now, at the bedside.' : 'Next door to the wound: any swelling here is an airway problem first.'));
    } else if (site === 'groin') {
      for (const [x, y] of [[196, 132], [452, 126], [250, 148]]) { el(c, x, y, 17, 10, '#b98a94', 0.2, '#8d6470', 2); } mk.push(M(196, 110, 'Lymph nodes and channels', 'The groin fat is full of them. They are cut in every groin wound, which is why clear fluid leaks and why groin wounds infect more than any other in vascular surgery.', [196, 130]));
      el(c, 250, dy, 9, 9, P.nerve); vessel(c, 316, dy, 21, 'a', {patch: o.repair === 'patch', graft: o.repair === 'graft', clot: comp === 'thromb'}); vessel(c, 384, dy + 3, 24, 'v');
      mk.push(M(250, dy + 30, 'Femoral nerve', 'Outermost. From outside in: Nerve, Artery, Vein, then lymph.', [250, dy + 6]));
      mk.push(M(316, dy + 46, 'Femoral artery' + (o.repair === 'patch' ? ' with its patch' : o.repair === 'graft' ? ' with the bypass sewn on' : ''), comp === 'thromb' ? 'Filled with fresh clot: no flow passes into the leg.' : comp === 'deep' ? 'The infection has reached the stitch line. Bacteria digest the artery wall next to the stitches, and the repair can burst.' : o.repair === 'none' ? 'Opened to pass the clot-removal balloon, then stitched closed.' : 'Only 2 to 4 cm under the skin here, covered by fat and one thin layer of fascia.', [316, dy + 22]));
      mk.push(M(432, dy + 30, 'Femoral vein', 'On the inner side of the artery.'));
    } else if (site === 'belly') {
      sm(c, Array.from({length: 33}, (_, i) => [i * 20, yF(i * 20) + 12]), '#e6b7b0', 3);
      const r = rng('bw'); for (let i = 0; i < 9; i++) { const x = 40 + i * 70 + r() * 20, y = yF0 + 62 + r() * 50; el(c, x, y, 40, 30, P.gut, r(), '#b56f69', 3); el(c, x, y, 24, 16, '#7d4a48', r()); }
      mk.push(M(110, yF0 + 2, 'Linea alba (the midline fascia)', 'The white band where the belly muscles join. ALL the strength of this wound is here, held by one long running stitch. Skin staples only hold skin.', [150, yF0]));
      mk.push(M(520, yF0 + 80, 'Bowel', 'Lies directly under the fascia and its thin lining (peritoneum).'));
    } else {
      // leg (vein harvest) or arm (fistula)
      if (o.repair === 'avf') { vessel(c, 300, 150, 12, 'a'); vessel(c, 344, 140, 16, 'v'); ln(c, [[310, 146], [332, 142]], P.art, 9); mk.push(M(300, 186, 'Brachial artery', 'Feeds the fistula through an opening about 5 mm long.', [300, 162])); mk.push(M(380, 120, 'Vein joined to the artery', 'Artery pressure now fills it. Over 6 weeks or more its wall thickens and it widens enough to take two dialysis needles.', [348, 138])); }
      else { el(c, 320, 136, 20, 13, '#5a3a22', 0, P.fatD, 2); el(c, 352, 150, 4.5, 4.5, P.nerve); mk.push(M(262, 136, 'Tunnel where the vein was', 'An empty space the length of the cut. Blood or clear fluid collects in it, and the long skin flap over it has a poor blood supply.', [304, 136])); mk.push(M(392, 168, 'Saphenous nerve', 'Runs against the vein below the knee: bruised or cut it leaves a numb or burning strip down the inner shin.', [354, 152])); }
      el(c, 320, 300, 70, 40, P.bone, 0, P.boneD, 4);
    }
    // ---- the cut itself and what is in it
    const cutBottom = site === 'neck' ? dy - 30 : site === 'belly' ? yF0 + 4 : site === 'groin' ? dy - 26 : 150;
    if (gapTop) {   // open: a V through skin and fat
      const hw = gapTop / 2, base = gapDeep ? yF0 + 26 : yF0 - 6;
      poly(c, [[320 - hw, yS(320 - hw) - 2], [320 + hw, yS(320 + hw) - 2], [320 + hw * 0.5, base], [320 - hw * 0.5, base]], !closed && site !== 'belly' && site !== 'groin' && site !== 'neck' ? P.mus : P.bg);
      if (gapDeep && site === 'belly') { el(c, 320, yF0 + 6, hw * 0.62, 26, P.gut, 0, '#b56f69', 3); mk.push(M(320, yF0 + 8, 'Bowel in the gap', 'The fascia stitch has given way and bowel lies under, or through, the skin. Cover with a wet sterile dressing, nothing by mouth, operating room.')); }
      for (const k of [-1, 1]) ln(c, [[320 + k * hw, yS(320 + k * hw)], [320 + k * hw * 0.5, base]], P.fatD, 3);
      if (o.clo === 'vac') { poly(c, [[320 - hw + 6, yS(320) - 14], [320 + hw - 6, yS(320) - 14], [320 + hw * 0.5, base - 4], [320 - hw * 0.5, base - 4]], P.foam); sm(c, [[320 - hw - 70, yS(320 - hw - 70) - 3], [320 - hw, yS(320) - 20], [320, yS(320) - 24], [320 + hw, yS(320) - 20], [320 + hw + 70, yS(320 + hw + 70) - 3]], P.drape, 7); el(c, 320, yS(320) - 30, 26, 8, '#eef2f4'); sm(c, [[320, yS(320) - 36], [380, 20], [520, 14], [640, 20]], '#eef2f4', 7);
        mk.push(M(320, 130, 'Black foam', 'Cut to the shape of the wound and laid on the muscle, never on a bare artery, vein graft or nerve (those are covered first). Suction of about 125 mmHg pulls fluid out, draws the edges in and brings blood flow to the surface.')); mk.push(M(208, 36, 'Clear drape and suction pad', 'The seal. A leak alarm means the drape has lifted; a blocked tube means fluid is building under the foam.', [300, yS(320) - 22])); }
      else if (o.clo === 'shoelace') { for (const k of [-1, 1]) { ln(c, [[320 + k * (hw + 16), yS(320 + k * hw) - 4], [320 + k * (hw + 2), yS(320 + k * hw) - 9], [320 + k * (hw + 2), yS(320 + k * hw) + 6]], P.metal, 3.5); } ln(c, [[320 - hw - 6, yS(320 - hw) - 8], [320 + hw + 6, yS(320 + hw) - 8]], P.loop, 5);
        mk.push(M(320, yS(320) - 30, 'Elastic vessel loop', 'Laced from side to side through skin staples like a bootlace. It is tightened a little every day or two as the swelling falls, until the edges meet and can be stitched.', [320, yS(320) - 10])); mk.push(M(320 + hw + 40, yS(320) - 30, 'Anchoring staple', 'One at every turn of the lace.', [320 + hw + 10, yS(320) - 6])); }
      else if (o.clo === 'graft') { sm(c, [[320 - hw, yS(320 - hw) + 4], [320 - hw * 0.5, base - 8], [320 + hw * 0.5, base - 8], [320 + hw, yS(320 + hw) + 4]], '#dba695', 7); for (const k of [-1, 1]) ln(c, [[320 + k * (hw + 12), yS(320) - 3], [320 + k * hw, yS(320) - 8], [320 + k * (hw - 12), yS(320) + 4]], P.metal, 3.5);
        mk.push(M(320, base - 30, 'Split-thickness skin graft', 'A thin sheet of skin from the thigh, cut into a mesh so that it can stretch and fluid can escape. For 5 days it lives on fluid soaking up from the muscle, then tiny vessels grow in. Shearing, blood or fluid under it kills it.', [320, base - 10])); }
      else if (!closed) { blob(c, 320, base - 24, hw * 0.6, 22, '#f4f4ef', 'gz', 0.1); mk.push(M(320, base - 26, 'Moist gauze', 'Laid in loosely, not packed tight, and kept moist so the muscle surface does not dry out and die.')); }
      else mk.push(M(320, 120, 'The wound has come apart', site === 'belly' ? 'Skin and fat have separated.' + (gapDeep ? '' : ' The fascia below is still closed: check it by feeling the base with a gloved finger.') : 'Skin and fat have separated down to the fascia. The repair lies only a layer below, so it must be kept covered and moist.'));
    } else {
      ln(c, [[320, yS(320) + 2], [320, cutBottom]], '#8a3b36', 2.5);
      for (const y of site === 'belly' ? [yF0] : [yF0, Math.min(cutBottom - 6, yF0 + 22)]) { c.save(); c.strokeStyle = '#7d4fb0'; c.lineWidth = 3; c.beginPath(); c.ellipse(320, y, 10, 7, 0, 0, TAU); c.stroke(); c.restore(); }
      mk.push(M(256, yF0 - 16, 'Deep stitches', site === 'belly' ? 'One running loop stitch through the fascia: the layer that keeps the belly closed.' : 'Dissolving stitches close the fascia and the fat in layers. They take the tension, so the skin closure only has to line the edges up.', [312, yF0]));
      const ys = yS(320);
      if (o.clo === 'staples') { ln(c, [[320 - 15, ys + 11], [320 - 17, ys - 5], [320 + 17, ys - 5], [320 + 15, ys + 11]], P.metal, 4); mk.push(M(372, ys - 22, 'Skin staple', `Bridges the two skin edges and turns them slightly outward. The legs reach only into the skin. Out at ${site === 'neck' ? '5 to 7' : site === 'belly' || site === 'arm' ? '7 to 10' : '10 to 14'} days here, with a staple remover that bends the bridge so the legs open.`, [334, ys - 5])); }
      else if (o.clo === 'nylon') { c.save(); c.strokeStyle = P.nylon; c.lineWidth = 3; c.beginPath(); c.ellipse(320, ys + 10, 17, 15, 0, 0, TAU); c.stroke(); c.restore(); el(c, 336, ys - 3, 4, 4, P.nylon); ln(c, [[336, ys - 3], [348, ys - 13]], P.nylon, 2); ln(c, [[336, ys - 3], [350, ys - 4]], P.nylon, 2); mk.push(M(384, ys - 22, 'Nylon stitch', `A separate loop through the full thickness of the skin, knot to one side of the cut. Out at ${site === 'neck' ? '5 to 7' : site === 'belly' || site === 'arm' ? '7 to 10' : '10 to 14'} days here: cut under the knot and pull so that no outside thread is dragged through.`, [340, ys - 4])); }
      else { ln(c, [[308, ys + 9], [316, ys + 13], [324, ys + 9], [332, ys + 13]], '#7d4fb0', 2.5); c.save(); c.beginPath(); c.ellipse(320, ys, 26, 5, 0, Math.PI, 0); c.fillStyle = P.glue; c.fill(); c.restore(); mk.push(M(384, ys - 20, 'Buried stitch and skin glue', 'A dissolving stitch runs inside the skin itself; nothing to remove. The glue film is a waterproof dressing that peels off by itself in 5 to 10 days. No ointment on it: ointment dissolves glue.', [336, ys])); }
    }
    // ---- what has gone wrong
    if (comp === 'hematoma') { const hy = site === 'neck' ? 132 : (yF0 + ys0(yS)) / 2 + 26; blob(c, 320, hy, site === 'neck' ? 120 : 110, site === 'neck' ? 20 : 30, P.blood, 'hm', 0.12); blob(c, 300, hy - 3, 50, 9, P.clot, 'hm2', 0.2); mk.push(M(200, hy, 'Blood collecting under the closed skin', site === 'neck' ? 'Trapped under the platysma, it has nowhere to go but inward.' : 'It stretches the skin from below. Tight, shiny skin over it loses its own blood supply; a pulsing swelling means the artery repair is leaking.')); }
    if (comp === 'ssi' || comp === 'deep') { blob(c, 330, 118 + (site === 'neck' ? -14 : 0), 54, 20, P.pus, 'ps', 0.18); mk.push(M(416, 112, 'Pus in the fat', 'A closed space of pus does not respond to antibiotics. A few staples or stitches are taken out over it so it can drain, then the wound is packed open.', [370, 116]));
      if (comp === 'deep') { sm(c, [[330, 132], [324, yF0], [318, dy - 24]], P.pus, 10); blob(c, 316, dy - 6, 40, 30, 'rgba(205,208,122,.55)', 'ps2', 0.2); mk.push(M(214, yF0 + 30, 'Track down to the repair', 'The infection has crossed the fascia and bathes the artery repair. This is no longer a wound problem: the repair itself may have to come out and the blood be re-routed through clean tissue.', [314, yF0 + 12])); } }
    if (comp === 'lymph') { blob(c, 322, 128, 62, 20, P.lymph, 'ly', 0.14); mk.push(M(430, 110, 'Clear lymph fluid', 'From cut lymph channels. Not red, not hot, no fever. It keeps the wound wet and gives bacteria a path down to the repair.', [376, 124])); }
    if (comp === 'dehisc' && closed && site !== 'belly') { /* marked above */ }
    return mk;
  }
  const ys0 = yS => yS(320);

  // ------------------------------------------------------------------ lower leg across the middle of the calf
  // o: {side, cuts: 0 | 1, clo, comp, press: {a, l, s, d}}; seen from the foot, front of the shin at the top
  function legCut(c, o) {
    const mk = [], m = o.side === 'L' ? 1 : -1, X = d => 320 + m * d;       // outer side of a LEFT leg is on the right of the picture
    blob(c, 320, 186, 176, 158, P.fat, 'leg', 0.03); blob(c, 320, 186, 166, 148, P.skin, 'leg', 0.03, 0, P.skinD, 3); blob(c, 320, 186, 158, 140, P.fat, 'leg', 0.03);
    const tight = o.comp === 'comp' || o.comp === 'rhabdo', C = {a: P.mus, l: '#b4433c', s: '#9a3531', d: '#8f2f2c'};
    if (o.comp === 'necro') C.a = P.dusky; if (o.comp === 'missed') C.d = '#c0564c'; if (tight) for (const k in C) C[k] = '#bb4b43';
    // compartments
    const comp = {a: [[X(-8), 70], [X(60), 52], [X(104), 96], [X(84), 150], [X(30), 168], [X(4), 140]], l: [[X(104), 96], [X(138), 150], [X(134), 214], [X(92), 222], [X(84), 150]],
      d: [[X(-46), 166], [X(4), 140], [X(30), 168], [X(84), 150], [X(92), 222], [X(40), 236], [X(-30), 226]], s: [[X(-112), 160], [X(-46), 166], [X(-30), 226], [X(40), 236], [X(92), 222], [X(134), 214], [X(104), 286], [X(20), 322], [X(-70), 306], [X(-126), 244]]};
    for (const k of ['s', 'd', 'l', 'a']) { c.beginPath(); comp[k].forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = C[k]; c.fill(); c.strokeStyle = P.fascia; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(); }
    fibers(c, X(-100), 240, X(100), 300, 'ls', P.musD, 30);
    // bones and the membrane between them
    poly(c, [[X(-62), 62], [X(-8), 70], [X(4), 140], [X(-46), 166], [X(-84), 120]], P.bone); ln(c, [[X(-62), 62], [X(-8), 70], [X(4), 140], [X(-46), 166], [X(-84), 120]], P.boneD, 4, 1); el(c, X(-34), 112, 18, 22, '#d9c9a4');
    el(c, X(96), 178, 17, 19, P.bone, 0, P.boneD, 4); ln(c, [[X(4), 142], [X(82), 166]], P.fascia, 5);
    // vessels and nerves
    vessel(c, X(34), 146, 6, 'a'); el(c, X(46), 138, 4, 4, P.nerve); vessel(c, X(-14), 190, 6, 'a'); el(c, X(-2), 198, 5, 5, P.nerve); vessel(c, X(62), 198, 5, 'a'); el(c, X(116), 128, 4, 4, P.nerve);
    vessel(c, X(-120), 150, 5, 'v'); el(c, X(-128), 162, 3, 3, P.nerve);
    const pr = o.press || {}, pl = (k, x, y) => { if (pr[k] != null) txt(c, pr[k] + '', x, y, {align: 'center', color: pr[k] >= 30 ? '#ffb1a6' : '#baf5c9', size: 22, w: 800}); };
    pl('a', X(40), 132); pl('l', X(112), 200); pl('d', X(34), 218); pl('s', X(40), 284);
    mk.push(M(X(52), 86, 'Anterior compartment', (o.comp === 'necro' ? 'Dusky, soft, does not twitch when pinched and does not bleed when cut: dead. ' : '') + 'Lifts the foot and toes. Holds the anterior tibial artery and the deep peroneal nerve: first sign of trouble is numbness between the first two toes, then foot drop. The compartment most often affected.'));
    mk.push(M(X(124), 160, 'Lateral compartment', 'Turns the foot outward. Holds the superficial peroneal nerve (feeling on the top of the foot), which lies right under the outer cut and is easily cut with the fascia.'));
    mk.push(M(X(26), 180, 'Deep posterior compartment', (o.comp === 'missed' ? 'STILL TIGHT. ' : '') + 'Bends the toes and holds the posterior tibial and peroneal arteries and the tibial nerve (feeling on the sole). It hides behind the shin bone under the soleus and is the compartment most often left unopened.'));
    mk.push(M(X(-20), 270, 'Superficial posterior compartment', 'The calf muscles (gastrocnemius and soleus). Pain on pulling the foot up stretches it.'));
    mk.push(M(X(-40), 108, 'Tibia (shin bone)', 'Its inner face lies directly under the skin.')); mk.push(M(X(96), 178, 'Fibula'));
    if (o.cuts) {
      // outer cut: over the septum between the anterior and lateral compartments; inner cut: 2 cm behind the edge of the tibia
      const cut = (x, y, ang, tag) => { c.save(); c.translate(x, y); c.rotate(ang); const w = 46; c.fillStyle = P.bg; c.fillRect(-w / 2, -34, w, 30);
        if (o.clo === 'vac') { c.fillStyle = P.foam; c.fillRect(-w / 2 + 3, -30, w - 6, 22); ln(c, [[-w / 2 - 22, -30], [-w / 2, -36], [w / 2, -36], [w / 2 + 22, -30]], P.drape, 6); }
        else if (o.clo === 'shoelace') { ln(c, [[-w / 2 - 4, -30], [w / 2 + 4, -30]], P.loop, 5); for (const k of [-1, 1]) ln(c, [[k * (w / 2 + 10), -26], [k * (w / 2), -33], [k * (w / 2), -20]], P.metal, 3); }
        else if (o.clo === 'graft') { ln(c, [[-w / 2, -24], [0, -8], [w / 2, -24]], '#dba695', 6); }
        else { c.fillStyle = '#f4f4ef'; c.fillRect(-w / 2 + 5, -26, w - 10, 14); }
        c.restore(); };
      cut(X(100), 92, m * 0.86, 'o'); cut(X(-84), 196, m * -1.35, 'i');
      if (o.comp === 'bleed') { for (const [x, y] of [[X(128), 66], [X(140), 82], [X(118), 56]]) el(c, x, y, 6, 4, P.blood); }
      mk.push(M(X(150), 62, 'Outer cut', 'Halfway between the shin bone and the fibula, 15 to 20 cm long. The fascia is opened in front of and behind the wall between the two compartments (an H-shaped cut), so both the anterior and the lateral compartment bulge out.', [X(110), 84]));
      mk.push(M(X(-148), 214, 'Inner cut', '2 cm behind the inner edge of the shin bone. Opens the calf muscles, then the soleus is taken off the bone to reach and open the deep posterior compartment. The great saphenous vein and nerve lie in this cut.', [X(-100), 196]));
    } else if (tight) mk.push(M(X(-150), 90, 'Fascia', 'A tough sleeve that cannot stretch. Muscle that swells inside it after its blood returns raises the pressure until the small vessels are squeezed shut, although the big artery through it still has a pulse.', [X(-112), 160]));
    return mk;
  }
  // ------------------------------------------------------------------ forearm across its middle, palm side at the top
  function armCut(c, o) {
    const mk = [], m = o.side === 'L' ? -1 : 1, X = d => 320 + m * d;       // thumb side
    blob(c, 320, 186, 200, 132, P.skin, 'arm', 0.03, 0, P.skinD, 3); blob(c, 320, 186, 190, 122, P.fat, 'arm', 0.03);
    const necro = o.comp === 'necro';
    blob(c, X(-10), 142, 150, 62, necro ? P.dusky : P.mus, 'vol', 0.05); blob(c, X(-20), 250, 130, 46, '#9a3531', 'dor', 0.05); blob(c, X(140), 170, 44, 60, '#b4433c', 'mob', 0.06);
    for (const p of [[X(-160), 190, X(160), 214], [X(100), 110, X(110), 240]]) ln(c, [[p[0], p[1]], [p[2], p[3]]], P.fascia, 4);
    el(c, X(74), 204, 26, 22, P.bone, 0, P.boneD, 4); el(c, X(-74), 206, 22, 20, P.bone, 0, P.boneD, 4); ln(c, [[X(-52), 206], [X(48), 204]], P.fascia, 5);
    vessel(c, X(96), 132, 6, 'a'); vessel(c, X(-92), 150, 6, 'a'); el(c, X(-104), 158, 4.5, 4.5, P.nerve); el(c, X(-4), 150, 6, 6, P.nerve); vessel(c, X(6), 190, 4, 'a');
    mk.push(M(X(-30), 110, 'Palm-side (volar) compartment', (necro ? 'Dusky and lifeless: dead muscle. ' : '') + 'The muscles that bend the wrist and fingers, in a superficial and a deep layer. The deep layer (the long thumb and finger flexors) lies against the bones and dies first: it must be looked at, not just the surface.'));
    mk.push(M(X(-4), 172, 'Median nerve', 'Runs down the middle between the two flexor layers and on through the carpal tunnel, which is opened as part of the same cut.', [X(-4), 152]));
    mk.push(M(X(-134), 130, 'Ulnar artery and nerve', null, [X(-96), 150])); mk.push(M(X(128), 106, 'Radial artery', null, [X(98), 130]));
    mk.push(M(X(-20), 256, 'Back-of-forearm (dorsal) compartment', 'Straightens the wrist and fingers. Often relaxes once the palm side is opened: it is checked on the table and given its own straight cut if still tight.'));
    mk.push(M(X(150), 190, 'Mobile wad', 'Three muscles on the thumb side that are freed through the palm-side cut.'));
    mk.push(M(X(74), 204, 'Radius')); mk.push(M(X(-74), 206, 'Ulna'));
    const w = 60; c.fillStyle = P.bg; c.fillRect(X(-10) - w / 2, 52, w, 34); if (o.clo === 'vac') { c.fillStyle = P.foam; c.fillRect(X(-10) - w / 2 + 4, 56, w - 8, 26); ln(c, [[X(-10) - w / 2 - 26, 62], [X(-10) - w / 2, 50], [X(-10) + w / 2, 50], [X(-10) + w / 2 + 26, 62]], P.drape, 6); } else if (o.clo === 'shoelace') { ln(c, [[X(-10) - w / 2 - 4, 58], [X(-10) + w / 2 + 4, 58]], P.loop, 5); } else if (o.clo === 'graft') ln(c, [[X(-10) - w / 2, 62], [X(-10), 82], [X(-10) + w / 2, 62]], '#dba695', 6); else { c.fillStyle = '#f4f4ef'; c.fillRect(X(-10) - w / 2 + 6, 60, w - 12, 16); }
    mk.push(M(X(-10), 34, 'Palm-side cut', 'A long lazy-S from the inner elbow to the palm, curving so that it does not cross the wrist crease straight and leaves a flap of skin over the median nerve.', [X(-10), 54]));
    c.fillStyle = P.bg; c.fillRect(X(-30) - 20, 296, 40, 24); mk.push(M(X(-30), 334, 'Back cut', 'A straight cut over the back of the forearm, made only if that side stays tight.', [X(-30), 310]));
    return mk;
  }

  // ------------------------------------------------------------------ a vessel cut lengthwise
  // kind: 'emb' | 'thr' | 'sten' | 'aneur' | 'dissect' | 'bleed' | 'dvt' | 'cea' | 'avf'
  function vesCut(c, kind, o = {}) {
    const mk = [], vein = kind === 'dvt', cy = 190, r = 46, wall = vein ? 7 : 13, colW = vein ? P.veinW : P.artW, colL = vein ? '#2c489e' : '#b82a24';
    const bulge = x => kind === 'aneur' ? 1 + ((o.ratio || 2) - 1) * Math.exp(-Math.pow((x - 320) / 105, 2)) : 1;
    c.fillStyle = '#2a1a1c'; c.fillRect(0, 0, 640, 360); fibers(c, 0, 40, 640, 340, 'bedv', '#3a2426', 50);
    const top = [], bot = []; for (let x = 0; x <= 640; x += 10) { const k = Math.min(bulge(x), 2.9); top.push([x, cy - r * k]); bot.push([x, cy + r * k]); }
    const band = (a, b, col) => { c.beginPath(); a.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); b.slice().reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = col; c.fill(); };
    band(top.map(p => [p[0], p[1] - wall]), bot.map(p => [p[0], p[1] + wall]), colW); band(top, bot, colL);
    if (!vein) { ln(c, top.map(p => [p[0], p[1] - wall * 0.45]), '#c96a5c', 2); ln(c, bot.map(p => [p[0], p[1] + wall * 0.45]), '#c96a5c', 2); }
    const flow = (x0, x1, y, col = 'rgba(255,255,255,.75)') => arrow(c, x0, y, x1, y, col, 3);
    if (kind === 'emb') {
      // a branch point, with the clot riding on it
      poly(c, [[430, cy + r], [520, cy + r], [600, 360], [500, 360]], colW); poly(c, [[444, cy + r - 4], [508, cy + r - 4], [586, 360], [516, 360]], colL);
      blob(c, 402, cy + 4, 78, r - 3, P.clot, 'em', 0.06); blob(c, 470, cy + 30, 30, 22, P.clot, 'em2', 0.1, 0.8); el(c, 340, cy, 16, r - 6, '#5a0c10');
      flow(40, 150, cy); flow(180, 290, cy);
      mk.push(M(402, cy, 'Embolus', 'A clot that formed somewhere else, usually in the heart, and was carried here. It sticks where the artery divides and suddenly narrows.')); mk.push(M(120, cy - r - 30, 'Healthy artery wall', 'No plaque and no time to grow collateral branches: the tissue beyond gets nothing. The same smooth wall is why a balloon catheter can pull the clot out cleanly.', [150, cy - r - 4]));
      mk.push(M(560, cy, 'No flow beyond', 'Still blood clots too: fresh clot grows downstream by the hour, which is why heparin is given at once.'));
    } else if (kind === 'thr' || kind === 'sten') {
      const pct = o.pct || (kind === 'thr' ? 80 : 70), h = (2 * r - 6) * pct / 100;
      const pl = (sgn, f) => { c.beginPath(); for (let x = 190; x <= 450; x += 6) c.lineTo(x, cy + sgn * r); for (let x = 450; x >= 190; x -= 6) c.lineTo(x, cy + sgn * (r - h * f * Math.exp(-Math.pow((x - 320) / 62, 2)))); c.closePath(); c.fillStyle = P.plaque; c.fill(); };
      pl(1, 0.62); pl(-1, 0.38); blob(c, 318, cy + r - h * 0.28, 44, Math.max(5, h * 0.17), '#f6e7a2', 'core', 0.1); for (const [x, y] of [[270, cy + r - 6], [352, cy + r - 5], [330, cy - r + 5]]) el(c, x, y, 12, 3.5, P.calc);
      mk.push(M(250, cy + r + 34, 'Plaque', 'Fat, scar and calcium built up inside the wall over decades. A soft fatty core under a thin cap is the dangerous kind.', [280, cy + r - 8]));
      if (kind === 'thr') { blob(c, 330, cy - h * 0.1, 80, Math.max(8, r - h * 0.45), P.clot, 'th', 0.1); el(c, 400, cy, 60, r - 5, P.clot); c.fillStyle = P.clot; c.fillRect(400, cy - r + 4, 240, 2 * r - 8);
        flow(30, 140, cy); mk.push(M(360, cy - 4, 'Clot on a cracked plaque', 'The cap has split and blood has clotted on the raw surface, closing what was left of the channel. Pulling the clot out is not enough: the plaque under it must be stented or bypassed.')); mk.push(M(110, cy - r - 30, 'Collateral branches', 'Because the narrowing grew slowly, side branches have had years to enlarge. They keep some blood reaching the limb, so the picture is often less dramatic than with an embolus.', [150, cy - r - 6])); sm(c, [[150, cy - r - 8], [210, cy - r - 44], [420, cy - r - 46], [500, cy - r - 10]], P.art, 6); }
      else { flow(30, 150, cy); flow(256, 384, cy + (0.62 - 0.38) * -h / 2, '#ffe45c'); flow(470, 610, cy - 12, 'rgba(255,255,255,.5)'); sm(c, [[440, cy + 8], [470, cy + 22], [450, cy + 30], [476, cy + 34]], 'rgba(255,255,255,.5)', 2.5);
        mk.push(M(320, cy - r - 30, `Channel left: about ${100 - pct}% of the width`, `Blood has to speed up to get the same volume through (yellow arrow). That jet is what the ultrasound measures. Pressure beyond falls only once about ${pct >= 70 ? '70%, as here' : '70%'} of the width is lost, because flow depends on the fourth power of the radius.`, [320, cy + (0.62 - 0.38) * -h / 2 - 6])); mk.push(M(530, cy + 44, 'Swirling flow beyond', 'Slower, disturbed flow: the pulse wave arrives late and rounded. Bits of clot or plaque that form here can break off and travel on.', [470, cy + 24])); }
    } else if (kind === 'aneur') {
      const k = Math.min(o.ratio || 2, 2.9), R = r * k;
      if (o.clot !== 0) { c.beginPath(); for (let x = 150; x <= 490; x += 8) c.lineTo(x, cy + r * Math.min(bulge(x), 2.9)); for (let x = 490; x >= 150; x -= 8) c.lineTo(x, cy + r * (1 + (Math.min(bulge(x), 2.9) - 1) * 0.35)); c.closePath(); c.fillStyle = '#7a4a3a'; c.fill(); for (let i = 1; i < 4; i++) sm(c, [[190, cy + r + 4], [320, cy + r + (R - r) * (0.35 + i * 0.16)], [450, cy + r + 4]], '#5e3528', 1.6);
        mk.push(M(320, cy + r + (R - r) * 0.72, 'Old layered clot', 'Lines the sac. It does not protect the wall, and pieces can break off and block arteries downstream.')); }
      flow(30, 140, cy); sm(c, [[250, cy - 20], [330, cy - R * 0.5], [390, cy - 10], [320, cy + 14], [270, cy - 6]], 'rgba(255,255,255,.55)', 2.5);
      mk.push(M(320, cy - R - wall - 20 < 30 ? 44 : cy - R - wall - 20, `Thin, stretched wall: ${o.cm} cm across`, `About ${r1(o.cm / o.norm)} times the normal ${o.norm} cm. Wall tension rises with the width (Laplace's law), so the wider it gets, the faster it grows and the more likely it is to burst.`, [320, cy - R - 4]));
      if (o.rupt) { const x = 392, y = cy + r * Math.min(bulge(x), 2.9); poly(c, [[x - 12, y - 6], [x + 12, y - 4], [x + 8, y + wall + 6], [x - 8, y + wall + 6]], P.blood); blob(c, x + 26, Math.min(338, y + 40), 110, 30, P.blood, 'rp', 0.2); mk.push(M(x + 70, Math.min(330, y + 40), o.leg ? 'Clot filling the sac' : 'Tear with blood outside the artery', o.leg ? '' : 'At the back and left it is held for a while by the tissues round the spine (a contained rupture): that is the window for surgery. Free rupture into the belly is fatal in minutes.')); }
    } else if (kind === 'dissect') {
      c.fillStyle = '#7b1420'; c.fillRect(150, cy - r, 490, 30); ln(c, [[150, cy - r + 30], [640, cy - r + 30]], '#f2b4a8', 4); poly(c, [[150, cy - r + 30], [176, cy - r + 4], [150, cy - r]], colL); ln(c, [[150, cy - r + 30], [178, cy - r + 6]], '#f2b4a8', 4);
      flow(30, 130, cy + 10); arrow(c, 132, cy - 6, 196, cy - r + 14, '#ffe45c', 3); flow(260, 420, cy + 22); flow(250, 380, cy - r + 15, 'rgba(255,220,220,.6)');
      mk.push(M(150, cy - r - 30, 'Entry tear', 'Blood under pressure gets through a split in the inner lining and peels it away from the rest of the wall.', [168, cy - r + 14])); mk.push(M(430, cy - r + 15, 'False channel', 'Inside the wall itself. Its outer wall is only a third as thick as normal, so it can burst; and as it fills it can squash the true channel or shear off the opening of a branch.'));
      mk.push(M(470, cy + 24, 'True channel', 'Usually the smaller one, squeezed by the false channel.')); mk.push(M(300, cy - r + 46, 'Flap', 'The peeled-off inner lining, seen moving with each beat on ultrasound and as a thin dark line on CT.', [300, cy - r + 30]));
      if (o.branch) { poly(c, [[380, cy + r], [430, cy + r], [470, 360], [410, 360]], colW); poly(c, [[392, cy + r - 2], [420, cy + r - 2], [454, 360], [422, 360]], o.mal ? '#5a2a30' : colL); mk.push(M(470, cy + r + 50, 'Branch artery', o.mal ? 'Cut off by the flap: the organ or limb it feeds is short of blood (malperfusion). This is what turns a dissection treated with medicines into one that needs a procedure.' : 'Still fed from the true channel.', [432, cy + r + 30])); }
    } else if (kind === 'bleed') {
      const x = 330; poly(c, [[x - 14, cy - r - wall - 1], [x + 14, cy - r - wall - 1], [x + 10, cy - r + 2], [x - 10, cy - r + 2]], colL);
      if (o.type === 'pseudo') { el(c, x, 66, 74, 40, P.clot); el(c, x, 66, 52, 26, colL); ln(c, [[x, cy - r], [x, 92]], colL, 16); arrow(c, x - 4, cy - r - 4, x - 4, 76, '#ffe45c', 3); arrow(c, x + 22, 60, x + 8, cy - r - 10, 'rgba(160,190,255,.9)', 3);
        mk.push(M(x - 110, 60, 'False aneurysm', 'A pocket of moving blood outside the artery, walled in only by clot and squashed tissue, not by artery wall. Blood jets in with each beat and swirls back out: the to-and-fro signal at the neck is the proof on ultrasound.', [x - 60, 66])); mk.push(M(x + 60, cy - r - 30, 'Neck', 'The hole in the artery. A long narrow neck can be sealed by injecting thrombin into the sac under ultrasound; a short wide one needs a stitch.', [x + 8, cy - r - 12])); }
      else if (o.type === 'held') { blob(c, x, 78, 150, 44, P.clot, 'hh', 0.12); mk.push(M(x, 76, 'Contained hematoma', 'Clot has plugged the hole for now and the tissues press on it. It can let go at any time: a rising pulse, a bigger swelling or a new numb, cold limb means it has.')); }
      else { const q = rng('jet'); for (let i = 0; i < 26; i++) el(c, x + (q() - 0.5) * 120, 20 + q() * 100, 6 + q() * 8, 4 + q() * 5, P.art); arrow(c, x, cy - r, x, 30, '#ffe45c', 4); mk.push(M(x + 80, 56, 'Blood escaping under artery pressure', 'A hard sign. Direct pressure with a gloved finger on the exact spot, a tourniquet above it if on a limb, and the operating room. No scan first.')); }
      flow(30, 150, cy); flow(470, 610, cy, o.type === 'active' ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.7)');
      mk.push(M(110, cy + r + 34, 'Artery', o.how === 'blunt' ? 'Stretched over a dislocated joint, the inner lining tears and curls up even when the outside looks whole: the pulse can be normal for hours, then the artery clots.' : 'A cut right through goes into spasm and may stop bleeding; a cut part-way through is held open by the intact part and keeps bleeding.', [150, cy + r + 6]));
    } else if (kind === 'dvt') {
      for (const x of [170, 430]) { sm(c, [[x, cy - r], [x + 40, cy - 6], [x + 52, cy - 2]], P.veinW, 4); sm(c, [[x, cy + r], [x + 40, cy + 6], [x + 52, cy + 2]], P.veinW, 4); }
      const L = o.ext === 'small' ? 120 : o.ext === 'big' ? 420 : 250; blob(c, 200 + L / 2, cy + 6, L / 2, r - 8, P.clot, 'dv', 0.06); blob(c, 190, cy + r - 16, 30, 12, '#22040a', 'dv2', 0.1);
      if (o.tail) { sm(c, [[200 + L, cy], [230 + L, cy - 10], [262 + L, cy + 4], [284 + L, cy - 4]], P.clot, 12); mk.push(M(Math.min(600, 260 + L), cy - 40, 'Loose tail', 'The newest clot at the top floats free in the stream. This is the part that breaks off and travels to the lungs.', [Math.min(610, 250 + L), cy - 8])); }
      flow(20, 120, cy, 'rgba(200,215,255,.7)');
      mk.push(M(190, cy + r + 34, 'Valve pocket', 'Where vein clots start: blood sits still behind the valve leaflet, is short of oxygen, and the lining turns sticky. Slow flow, a damaged wall and thick blood (Virchow) all add up here.', [190, cy + r - 12]));
      mk.push(M(200 + L / 2, cy, 'Clot filling the vein', 'Red clot (fibrin and red cells), unlike the white platelet clot of an artery: this is why blood thinners, not aspirin, treat it. The vein cannot be squashed flat with the probe.'));
      mk.push(M(560, cy + r + 34, 'Vein wall', 'Thin and stretchy. Clot left for weeks scars to the wall and destroys the valves: the leg then swells for life (post-thrombotic syndrome).', [540, cy + r + 4]));
    } else if (kind === 'cea') {
      // the endarterectomy zone: smooth media, the step where the plaque was cut across, the patch
      ln(c, top.filter(p => p[0] >= 180 && p[0] <= 460).map(p => [p[0], p[1] - wall]), P.graft, 7);
      for (const sgn of [-1, 1]) { c.fillStyle = P.plaque; c.fillRect(0, sgn === 1 ? cy + r - 9 : cy - r, 180, 9); poly(c, [[460, cy + sgn * r], [640, cy + sgn * r], [640, cy + sgn * (r - 7)], [470, cy + sgn * (r - 7)]], '#e9a092'); }
      if (o.clot) { blob(c, 420, cy, 90, r - 6, P.clot, 'cc', 0.08); c.fillStyle = P.clot; c.fillRect(470, cy - r + 6, 170, 2 * r - 12); ln(c, [[462, cy + r - 2], [440, cy + r - 22]], '#e9a092', 5); mk.push(M(420, cy, 'Fresh clot', 'Platelets stick to the raw surface or to a lifted flap at the far end, and the artery blocks within hours of the operation. A new weakness in the recovery room means back to the operating room, not a wait for a scan.')); mk.push(M(500, cy + r + 34, 'Lifted flap at the far step', 'Where the plaque was cut across, the remaining lining can lift into the stream. Surgeons tack it down with stitches for this reason.', [448, cy + r - 16])); flow(30, 150, cy); }
      else { flow(30, 150, cy); flow(250, 400, cy); flow(480, 610, cy); mk.push(M(470, cy + r + 34, 'Far step', 'The edge where the plaque was cut across. It must lie flat, or it lifts like a trapdoor.', [464, cy + r - 4])); }
      mk.push(M(320, cy - r - 36, 'Patch', 'A strip of treated cow pericardium or fabric widens the closure, so that scar tissue does not narrow the artery again.', [320, cy - r - 12]));
      mk.push(M(300, cy + r + 34, 'Bare muscle layer', 'The plaque came out together with the inner lining. For the first days this surface attracts platelets, which is why aspirin is never stopped; a new lining grows over it in weeks.', [300, cy + r - 3]));
      mk.push(M(80, cy + r + 34, 'Plaque left at the near end', 'In the common carotid, where it is thinner.', [90, cy + r - 5]));
      if (o.sinus) { el(c, 240, cy - r - 30, 8, 8, P.nerve); mk.push(M(190, cy - r - 44, 'Pressure sensor (carotid sinus)', 'Sits in the wall at the fork. With the stiff plaque gone it feels each pulse more strongly, or it is stunned: blood pressure swings both low and high in the first day. Pressure that stays high through the first week feeds hyperperfusion.', [234, cy - r - 30])); }
    } else if (kind === 'avf') {
      c.fillStyle = '#2a1a1c'; c.fillRect(0, 0, 640, 360);
      sm(c, [[40, 250], [320, 240], [600, 252]], P.artW, 34); sm(c, [[40, 250], [320, 240], [600, 252]], o.clot ? '#7a1b1a' : P.art, 22);
      sm(c, [[320, 232], [330, 170], [300, 110], [180, 70], [40, 60]], P.veinW, 44); sm(c, [[320, 232], [330, 170], [300, 110], [180, 70], [40, 60]], o.clot ? P.clot : '#a02c48', 32);
      sm(c, [[330, 150], [420, 120], [600, 110]], P.veinW, 20); sm(c, [[330, 150], [420, 120], [600, 110]], '#2c489e', 12);
      arrow(c, 60, 250, 250, 244, '#fff', 3.5);
      if (!o.clot) { arrow(c, 326, 220, 318, 130, '#ffe45c', 3.5); arrow(c, 250, 92, 90, 62, '#ffe45c', 3.5); }
      if (o.steal) arrow(c, 590, 252, 370, 244, '#8fd0ff', 3.5); else if (!o.clot) arrow(c, 380, 244, 580, 250, 'rgba(255,255,255,.6)', 3);
      mk.push(M(110, 292, 'Brachial artery from the heart', o.clot ? '' : 'Flow through it rises about tenfold once the fistula is open.', [130, 256])); mk.push(M(372, 200, 'Join (anastomosis)', o.clot ? 'Early clotting nearly always means a technical problem here (a narrow or twisted join) or a vein too small or scarred from old needles.' : 'Kept to 4 to 6 mm at the elbow: a wide join takes so much blood that the hand goes short.', [330, 226]));
      mk.push(M(150, 36, o.clot ? 'Vein full of clot' : 'Fistula vein', o.clot ? 'No buzz and no whoosh. A fresh clot can sometimes be removed and the join revised if it is caught within a day or two.' : 'The buzz (thrill) is felt here and the whoosh (bruit) heard through both phases of the beat. Rule of sixes for use: at 6 weeks, 6 mm wide, less than 6 mm deep, flow 600 mL a minute.', [190, 72]));
      mk.push(M(540, 300, 'Artery to the hand', o.steal ? 'Blood runs BACKWARD up it (blue arrow) into the fistula, the path of least resistance, fed round through the palm from the ulnar artery. The fingers lose out.' : 'Still running forward.', [540, 254]));
      mk.push(M(540, 84, 'Other arm veins', 'Deep veins that still take blood back the normal way.', [520, 112]));
    }
    return mk;
  }
  // ------------------------------------------------------------------ the aorta below the kidneys from the front, after repair
  // o: {mode: 'open' | 'evar', leak: 0 | 1 | 2 | 3, bleed, colon}
  function aortaCut(c, o) {
    const mk = []; c.fillStyle = '#2a1a1c'; c.fillRect(0, 0, 640, 360);
    // left colon and its supply
    sm(c, [[560, 30], [572, 150], [556, 260], [470, 330]], o.colon ? '#7b5560' : P.gut, 40); sm(c, [[560, 30], [572, 150], [556, 260], [470, 330]], o.colon ? '#5a3a46' : '#b56f69', 3);
    sm(c, [[352, 52], [440, 44], [520, 70], [530, 200], [500, 280]], P.art, 4);   // marginal artery from the SMA
    const aw = 30; sm(c, [[320, 0], [320, 80]], P.artW, aw * 2 + 10); sm(c, [[320, 0], [320, 80]], P.art, aw * 2 - 6);
    for (const k of [-1, 1]) { sm(c, [[320 + k * 30, 40], [320 + k * 110, 30]], P.art, 14); blob(c, 320 + k * 150, 34, 40, 26, '#8b4b3e', 'kd' + k, 0.08); }
    sm(c, [[330, 56], [352, 52]], P.art, 9);
    if (o.mode === 'open') {
      sm(c, [[320, 84], [320, 230]], P.graft, aw * 2 + 2); for (let y = 92; y < 228; y += 9) ln(c, [[320 - aw, y], [320 + aw, y]], '#cfcab8', 1.5);
      for (const k of [-1, 1]) { sm(c, [[320 + k * 14, 236], [320 + k * 60, 300], [320 + k * 90, 360]], P.artW, 34); sm(c, [[320 + k * 14, 236], [320 + k * 60, 300], [320 + k * 90, 360]], P.art, 22); }
      for (const y of [84, 232]) { for (let x = 320 - aw; x <= 320 + aw; x += 8) ln(c, [[x, y - 4], [x + 4, y + 4]], '#2b55c4', 2.2); }
      sm(c, [[352, 190], [420, 200], [500, 230]], '#6b4a4a', 5); ln(c, [[362, 184], [362, 200]], '#111', 4);
      mk.push(M(250, 150, 'Fabric tube graft', 'Sewn inside the opened aneurysm, whose wall is then wrapped back over it to keep it away from the bowel.', [300, 150]));
      mk.push(M(250, 84, 'Upper stitch line', o.bleed ? 'Bleeding from a stitch line or from a small back-wall (lumbar) artery in the first hours: falling pressure, rising pulse, a tightening belly, drains filling.' : 'Just below the kidney arteries. The clamp sat above it during the repair: the kidneys, bowel and legs all felt that.', [300, 86]));
      mk.push(M(440, 180, 'Inferior mesenteric artery, tied off', 'It rose from the front of the aneurysm. The left colon now lives on the marginal artery from above and on the pelvic arteries from below.', [372, 192]));
      if (o.bleed) { blob(c, 250, 110, 60, 40, P.blood, 'bl', 0.2); blob(c, 200, 220, 70, 60, 'rgba(109,14,18,.7)', 'bl2', 0.2); }
    } else {
      const sw = 78; blob(c, 320, 160, sw, 92, '#6a4034', 'sac', 0.04, 0, P.artW, 7);
      for (const k of [-1, 1]) { sm(c, [[320 + k * 16, 250], [320 + k * 60, 310], [320 + k * 86, 360]], P.artW, 34); sm(c, [[320 + k * 16, 250], [320 + k * 60, 310], [320 + k * 86, 360]], P.art, 22); }
      sm(c, [[320, 40], [320, 150]], P.graft, 44); for (const k of [-1, 1]) sm(c, [[320 + k * 10, 150], [320 + k * 16, 240], [320 + k * 52, 300]], P.graft, 20);
      c.save(); c.globalAlpha = 0.8; for (let y = 46; y < 150; y += 12) ln(c, [[298, y], [309, y + 7], [320, y], [331, y + 7], [342, y]], '#8d99a3', 2); c.restore();
      mk.push(M(206, 150, 'Old aneurysm sac', 'Left in place. With no blood entering, it clots and slowly shrinks. A sac that grows on follow-up scans is still under pressure.', [256, 156]));
      mk.push(M(320, 100, 'Stent graft', 'Fabric on a metal frame, slid up through the groin arteries and opened inside. It seals against healthy artery above (the neck) and in each iliac artery below.'));
      sm(c, [[398, 170], [440, 190], [500, 230]], P.art, 5); for (const y of [130, 200]) sm(c, [[244, y], [200, y + 6]], P.art, 5);
      if (o.leak === 2) { arrow(c, 440, 190, 392, 172, '#ffe45c', 3.5); arrow(c, 204, 204, 250, 200, '#ffe45c', 3.5); blob(c, 370, 180, 20, 30, P.art, 'lk', 0.2); mk.push(M(470, 150, 'Type II endoleak', 'Blood runs backward into the sac from small branches that used to leave it (the inferior mesenteric artery in front, lumbar arteries behind). Low pressure: most seal by themselves. Treated only if the sac grows 5 mm or more.', [392, 176])); }
      if (o.leak === 1) { arrow(c, 352, 30, 366, 100, '#ffe45c', 3.5); blob(c, 366, 120, 16, 34, P.art, 'lk', 0.2); mk.push(M(450, 80, 'Type I endoleak', 'Blood gets past the seal at the top (Ia) or at an iliac limb (Ib). The sac is at full artery pressure, as if nothing had been done: fixed promptly with a balloon, a cuff or an extension.', [366, 110])); }
      if (o.leak === 3) { blob(c, 352, 170, 18, 26, P.art, 'lk', 0.2); arrow(c, 336, 152, 352, 170, '#ffe45c', 3.5); mk.push(M(450, 150, 'Type III endoleak', 'A gap between two parts of the graft or a hole in the fabric. Full artery pressure in the sac: relined promptly.', [352, 172])); }
      mk.push(M(206, 226, 'Lumbar arteries', 'Small branches at the back of the sac.', [214, 206]));
    }
    mk.push(M(566, 120, 'Left colon', o.colon ? 'Dusky: its inner lining, the layer furthest from the blood supply, dies first and sheds, hence bloody diarrhea in the first three days. If the full wall dies the bowel perforates.' : 'The part of the bowel at risk after any aortic repair.'));
    mk.push(M(470, 30, 'Marginal artery', 'The arcade along the colon that carries blood down from the superior mesenteric artery.', [440, 46]));
    return mk;
  }

  // =================================================================== which cutaway for which build
  K.cut = (spec, pt, H) => {
    let mk = [], n = '', note = '', fn = null;
    const mkDraw = f => (ctx, W, Hh) => plain(ctx, W, Hh, P.bg, c => { mk = f(c) || []; });
    if (isOp(spec.what)) {
      const O = OPS[spec.what], s = spec.side || 'L', comp = spec.comp, clo = spec.clo, w = spec.what;
      if (w === 'fasc_leg') { n = `Across the ${sn(s)} lower leg: four compartments, two cuts`; const press = comp === 'missed' ? {a: 9, l: 8, s: 11, d: 42} : comp === 'none' || comp === 'bleed' ? {a: 8, l: 7, s: 10, d: 12} : null; fn = c => legCut(c, {side: s, cuts: 1, clo, comp, press}); note = press ? 'Numbers are compartment pressures in mmHg, measured with a needle. Seen from the foot end, front of the shin at the top.' : 'Seen from the foot end, front of the shin at the top.'; }
      else if (w === 'fasc_arm') { n = `Across the ${sn(s)} forearm: the compartments and the cuts`; fn = c => armCut(c, {side: s, clo, comp}); note = 'Seen from the hand end, palm side at the top.'; }
      else if (comp === 'comp' || comp === 'rhabdo') { const dia = comp === 'comp' ? 46 : 38; n = `Across the ${sn(s)} lower leg: swollen muscle in a sleeve that cannot stretch`; fn = c => legCut(c, {side: s, cuts: 0, comp, press: {a: dia, l: 38, s: 30, d: 41}}); note = 'Numbers are compartment pressures in mmHg. Normal is under 10. When the pressure comes within 30 mmHg of the diastolic blood pressure, the muscle is no longer being fed.'; }
      else if (comp === 'stroke') { n = 'The carotid artery cut lengthwise after endarterectomy: clot at the repair'; fn = c => vesCut(c, 'cea', {clot: 1}); }
      else if (comp === 'hyperperf') { n = 'The carotid artery cut lengthwise after endarterectomy'; fn = c => vesCut(c, 'cea', {sinus: 1}); note = 'The artery is wide open. The trouble is downstream: brain vessels that spent years fully widened behind the narrowing cannot tighten again for days, so normal pressure floods them.'; }
      else if (comp === 'thromb' && w !== 'avf') { n = 'The repaired artery cut lengthwise: clotted'; fn = c => vesCut(c, 'thr', {pct: 60}); note = 'An early block (first days) is a technical problem at the repair until proven otherwise: a flap, a narrow stitch line, a kinked graft, or clot left downstream.'; }
      else if (w === 'avf') { n = comp === 'steal' ? 'The fistula from the side: blood stolen from the hand' : comp === 'avfthr' ? 'The fistula from the side: clotted' : 'The fistula from the side'; if (comp === 'steal' || comp === 'avfthr' || comp === 'none') fn = c => vesCut(c, 'avf', {steal: comp === 'steal', clot: comp === 'avfthr'}); else fn = c => woundCut(c, {site: 'arm', clo, comp, repair: 'avf'}); }
      else if (w === 'aaa' && (comp === 'colon' || comp === 'bleed2')) { n = 'The repair from the front'; fn = c => aortaCut(c, {mode: 'open', colon: comp === 'colon', bleed: comp === 'bleed2'}); }
      else if (w === 'evar' && (comp === 'endoleak' || comp === 'none')) { n = comp === 'endoleak' ? 'The stent graft from the front: where the leak comes from' : 'The stent graft from the front'; fn = c => aortaCut(c, {mode: 'evar', leak: comp === 'endoleak' ? 2 : 0}); }
      else { const site = O.site === 'neck' ? 'neck' : O.site === 'groin' ? 'groin' : w === 'aaa' ? 'belly' : 'leg';
        n = `Across the ${w === 'aaa' ? 'midline belly' : O.noSide ? 'groin' : sn(s) + ' ' + (site === 'leg' ? 'leg' : site)} wound, in layers`; fn = c => woundCut(c, {site, clo, comp, pod: spec.pod, repair: w === 'cea' || w === 'femend' ? 'patch' : w === 'fempop' ? 'graft' : w === 'svh' ? 'gone' : 'none', deepGap: w === 'aaa' && comp === 'dehisc' && (spec.pod >= 5)});
        note = 'Skin at the top. ' + (w === 'aaa' && comp === 'dehisc' ? (spec.pod >= 5 ? 'Pink watery fluid soaking the dressing a day or two before is the warning that the deep layer is giving way.' : 'This early, only the skin and fat have parted.') : ''); }
    } else {
      const Z = SITE[spec.site], w = spec.what, vn = Z.n.replace(/ \(.*\)/, '').toLowerCase();
      if (w === 'occl') { const thr = spec.cause === 'thr'; n = `The ${vn} cut lengthwise: ${thr ? 'clot on a plaque' : 'an embolus'}`; fn = c => vesCut(c, thr ? 'thr' : 'emb', {pct: 80}); }
      else if (w === 'sten') { n = `The ${vn} cut lengthwise: ${spec.pct || 75}% narrowing`; fn = c => vesCut(c, 'sten', {pct: spec.pct || 75}); }
      else if (w === 'aneur') { const cm = +(spec.size || 5.5), norm = Z.mm / 10; n = `The ${vn} cut lengthwise: a ${cm.toFixed(1)} cm aneurysm`; fn = c => vesCut(c, 'aneur', {cm, norm, ratio: cm / norm, rupt: spec.state === 'rupt', leg: Z.reg === 'leg'}); note = 'Drawn to scale against the normal width of this artery.'; }
      else if (w === 'dissect') { n = `The ${vn} cut lengthwise: two channels`; fn = c => vesCut(c, 'dissect', {branch: 1, mal: spec.mal === 'mal'}); }
      else if (w === 'bleed') { n = `The ${vn} cut lengthwise: the injury`; fn = c => vesCut(c, 'bleed', {type: spec.btype || 'active', how: spec.how}); }
      else if (w === 'dvt') { n = `The ${vn.replace(/ \(.*/, '')} cut lengthwise: clot`; fn = c => vesCut(c, 'dvt', {ext: spec.ext || 'mod', tail: spec.pe && spec.pe !== 'no' || spec.ext === 'big'}); }
    }
    if (!fn) return null;
    // run once off screen so that the numbered list is known before the picture is shown
    try { const t = document.createElement('canvas'); t.width = 640; t.height = 360; fn(t.getContext('2d')); mk = fn(t.getContext('2d')) || []; } catch (e) { console.error(e); return null; }
    return {n, note, ratio: 0.5625, marks: mk.filter(m => m && m.n), draw: mkDraw(fn)};
  };
  K._cut = {woundCut, legCut, armCut, vesCut, aortaCut, P};
})();
