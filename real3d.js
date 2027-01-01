/* real3d.js: real tissue surfaces for the 3D simulators. One shared file, loaded right after lite.js:
     <script src="../real3d.js?v=N" data-three="three.module.min.js"></script>

   The simulators draw their anatomy with plain three.js materials: one flat color per part. This file finds every
   lit tissue material in a simulator's main scene and adds, in the material's own shader:

   1. Surface   a tiling picture of the tissue (color changes, relief, small vessels or fat) from ../tex/<tissue>_c.webp
                and _r.webp, laid on by position, so no mesh needs texture coordinates. Three projections are blended by
                the direction the surface faces. A second, coarser copy keeps the part alive when seen from a distance.
                Muscles, tendons and nerves get their fibers along the long axis of each belly (worked out per mesh).
   2. Light     flesh lets light soak in: the edge of every shadow gets a soft warm band instead of a hard gray line.
                A thin wet film adds small bright highlights (two soft lamps that stay with the camera).
   3. Speed     the simulators create most parts "see-through capable" so they can be faded later. three.js then draws
                them last, back to front, both faces, with nothing hidden early. A part that is fully solid right now is
                handed to three.js as solid for that one picture. Faded parts skip the surface pictures altogether.
                The older speckle (anat3d.js), sheen and clearcoat layers are replaced by the above.

   Nothing in a simulator has to change: the tissue is recognized from the part's category and name (see CATS and
   NAMES), then from its color. Parts that are not tissue (devices, fluids, drawn markers, glowing overlays) are left
   exactly as they were. Works with three r160 (modules) and with the brain's older build.

   Switches: localStorage anat.r3d = "off" (Settings on the home page), or ?r3d=0 in the address for one visit.
   Phones are drawn at their full sharpness (3 points for each step of the page) as soon as the model rests, see section 10.
   In light mode (lite.js) only the speed part runs. If a patched shader fails to build on some device, everything is
   put back and stays off for that visit.

   window.Real3D = {on, look, set(on), stats(), rescan()}
   The pictures are made by tools/tex/gen.py. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.Real3D) return;
  var me = D.currentScript, BASE = W.REAL3D_BASE || (me && me.src ? me.src.replace(/[^/]*$/, '') : '../');
  var TEXV = '8', TENV = '2';                          // bump when the pictures in ../tex or the tendon files (fine/*.ten) change
  var SIM = (location.pathname.replace(/[^/]*$/, '').match(/([a-z0-9-]+)\/$/i) || [])[1] || '';
  var Q = location.search || '';
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; }
  var ON = /[?&]r3d=1\b/.test(Q) ? true : !(/[?&]r3d=0\b/.test(Q) || ls('anat.r3d') === 'off' || ss('anat.r3d.err'));
  var TOUCH = false; try { TOUCH = matchMedia('(pointer: coarse)').matches; } catch (e) {}
  // A way back. The mark anat.r3d.try stands while the first pictures are drawn with windows and bundles (sections 8 and 9)
  // and goes after a few good seconds, or when the page is left in the normal way. If it still stands when the same tab opens
  // the simulator again, the graphics have died over it: for three days this device then does without those two (?r3d=1 ends that).
  var TRY = 'anat.r3d.try:' + SIM, SAFE = (function () {
    try {
      var now = Date.now(), t = +sessionStorage.getItem(TRY) || 0; sessionStorage.removeItem(TRY);
      if (/[?&]r3d=1\b/.test(Q)) localStorage.removeItem('anat.r3d.safe'); else if (t && now - t < 6e5) localStorage.setItem('anat.r3d.safe', String(now));
      return now - (+localStorage.getItem('anat.r3d.safe') || 0) < 2592e5;
    } catch (e) { return false; }
  })();
  function trial(r) {                                    // with the first picture; not in frames, where a page may end several simulators at once
    if (trial.on && r || SAFE || W !== W.top || SH.mark) return; var off = function () { try { sessionStorage.removeItem(TRY); } catch (e) {} };
    try { sessionStorage.setItem(TRY, String(Date.now())); } catch (e) { return; }
    if (!trial.on) W.addEventListener('pagehide', off); trial.on = true; clearTimeout(trial.t); trial.t = setTimeout(off, 12000);       // without r: once more, for the detailed shapes of section 11
  }
  var SH = {up: false, no: false, mark: false, t0: 0, n: 0, acc: 0, last: 0, news: 0, sig: 0, area: 0, tm: 0, v: null};      // section 10
  function lite() { return !!(W.__lite && W.__lite.on); }
  function look() { return ON && !lite(); }

  // ---------------------------------------------------------------- 1. tissues
  // t   picture name in ../tex            cm   size of one tile of the picture in centimeters (the models are in cm)
  // n   strength of the relief            c    strength of the color changes      o   strength of the second color
  // c2  second color (vessels, fat, fascia), where the picture's mask says so     r   how much the relief roughens
  // f   wet film strength                 fs   softness of its highlights         w   how far light wraps into shadow
  // s   strength of the soaked-in light   st   its tint                           cr, cs  coarse copy: scale and strength
  // fib fibers run along one axis (the face across the fibers is left out)        ax  find that axis for each mesh
  // g   color of the bottom of a groove (times the color of the part), and how much lighter a ridge is (detailed shapes only, section 11)
  // pale takes that much of the simulator's own color out: cartilage is drawn light blue in books, in a body it is pearly white
  // map  a picture of the whole part in ../tex instead of a tile: lips, cheeks and hairline of the head, the iris (section 12)
  // d    strength of the finer grain that steps in from close by (1 where nothing is said)
  // thin tubes thinner than about this radius (cm) lose the second color and most of the color changes: a sheath on a fine vessel reads as stripes
  // ring the trachea and bronchi: one ring every this many cm along the tube, the share of it that is cartilage, how deep the
  //      gap between rings looks, and how pink the soft wall between the rings is; the back wall of the tube has no rings (section 4)
  var KIND = {
    muscle:    {t: 'muscle',    cm: 5.0, n: 0.95, c: 1.0,  o: 0.4,  c2: 0xd9b3a6, r: 0.5,  f: 0.55, fs: 0.10, w: 0.45, s: 0.8,  st: [1, 0.28, 0.2],   cr: 0.27, cs: 0.28, fib: 1, ax: 1, g: [0.55, 0.45, 0.46, 0.12]},
    tendon:    {t: 'tendon',    cm: 3.5, n: 0.7,  c: 0.9,  o: 0.45, c2: 0xc9ab9c, r: 0.4,  f: 0.5,  fs: 0.12, w: 0.3,  s: 0.5,  st: [1, 0.6, 0.45],   cr: 0.3,  cs: 0.35, fib: 1, ax: 1, g: [0.76, 0.64, 0.52, 0.05]},
    bone:      {t: 'bone',      cm: 8.0, n: 0.75, c: 1.0,  o: 0.8,  c2: 0x5a3d2a, r: 0.5,  f: 0.16, fs: 0.28, w: 0.15, s: 0.12, st: [1, 0.7, 0.5],    cr: 0.21, cs: 0.5, g: [0.74, 0.62, 0.48, 0.06]},
    tooth:     {t: 'cartilage', cm: 2.0, n: 0.15, c: 0.3,  o: 0.0,  c2: 0xffffff, r: 0.1,  f: 0.8,  fs: 0.06, w: 0.3,  s: 0.3,  st: [1, 0.9, 0.8],    cr: 0.3,  cs: 0.2, d: 0.3},
    cartilage: {t: 'cartilage', cm: 4.0, n: 0.4,  c: 0.8,  o: 0.5,  c2: 0xe9d9c9, r: 0.3,  f: 0.5,  fs: 0.12, w: 0.5,  s: 0.6,  st: [0.95, 0.8, 0.75], cr: 0.3, cs: 0.4, pale: 0.58},
    airway:    {t: 'cartilage', cm: 4.0, n: 0.4,  c: 0.8,  o: 0.45, c2: 0xe3c9bd, r: 0.35, f: 0.45, fs: 0.12, w: 0.5,  s: 0.6,  st: [0.95, 0.8, 0.75], cr: 0.3, cs: 0.4, pale: 0.5, fib: 1, ax: 1, ring: [0.6, 0.74, 0.16, 0.55]},
    fat:       {t: 'fat',       cm: 3.2, d: 0.5, n: 1.0,  c: 1.0,  o: 0.9,  c2: 0xb32a1e, r: 0.4,  f: 0.6,  fs: 0.10, w: 0.6,  s: 0.9,  st: [1, 0.6, 0.25],   cr: 0.22, cs: 0.5},
    organ:     {t: 'organ',     cm: 6.0, d: 0.45, n: 0.4,  c: 0.6,  o: 0.5,  c2: 0x3f0f14, r: 0.3,  f: 0.9,  fs: 0.07, w: 0.35, s: 0.7,  st: [1, 0.2, 0.15],   cr: 0.2,  cs: 0.35},
    gland:     {t: 'gland',     cm: 3.8, n: 0.75, c: 1.0,  o: 0.7,  c2: 0xe2b878, r: 0.3,  f: 0.75, fs: 0.09, w: 0.5,  s: 0.8,  st: [1, 0.45, 0.3],   cr: 0.25, cs: 0.45},
    thyroid:   {t: 'gland',     cm: 1.6, n: 0.3,  c: 0.5,  o: 0.3,  c2: 0xcf8a74, r: 0.2,  f: 0.9,  fs: 0.07, w: 0.5,  s: 0.8,  st: [1, 0.45, 0.3],   cr: 0.2,  cs: 0.3, d: 0.6},   // thyroid, parathyroids, pituitary: a smooth glistening capsule over fine lobules
    gut:       {t: 'gut',       cm: 7.0, n: 0.5,  c: 1.0,  o: 0.85, c2: 0x8f1a1c, r: 0.3,  f: 0.8,  fs: 0.08, w: 0.5,  s: 0.9,  st: [1, 0.3, 0.22],   cr: 0.23, cs: 0.5, thin: 0.45, ax: 1, g: [0.72, 0.48, 0.44, 0.08]},
    mucosa:    {t: 'mucosa',    cm: 3.5, n: 0.6,  c: 1.0,  o: 0.7,  c2: 0x8f1c22, r: 0.3,  f: 0.9,  fs: 0.07, w: 0.5,  s: 0.9,  st: [1, 0.3, 0.25],   cr: 0.27, cs: 0.4},
    brain:     {t: 'brain',     cm: 5.0, n: 0.5,  c: 0.9,  o: 0.9,  c2: 0x9e1a1f, r: 0.3,  f: 0.7,  fs: 0.08, w: 0.5,  s: 0.8,  st: [1, 0.4, 0.4],    cr: 0.22, cs: 0.4, g: [0.74, 0.44, 0.44, 0.06]},
    pia:       {t: 'pia',       cm: 4.0, n: 0.55, c: 1.0,  o: 0.0,  c2: 0x9e1a1f, r: 0.2,  f: 0.75, fs: 0.055, w: 0.5, s: 0.8,  st: [1, 0.4, 0.4],    cr: 0.19, cs: 0.35, g: [0.74, 0.44, 0.44, 0.06]},
    vessel:    {t: 'wall',      cm: 4.0, n: 0.55,  c: 1.0,  o: 0.9,  c2: 0xd9a798, r: 0.6,  f: 0.55, fs: 0.13, w: 0.45, s: 0.8,  st: [1, 0.3, 0.25],   cr: 0.3,  cs: 0.6, thin: 0.45, fib: 1, ax: 1, ves: 1},
    nerve:     {t: 'nerve',     cm: 1.6, n: 1.0,  c: 1.0,  o: 0.6,  c2: 0xf3e6c4, r: 0.4,  f: 0.6,  fs: 0.11, w: 0.5,  s: 0.6,  st: [1, 0.75, 0.4],   cr: 0.3,  cs: 0.35, fib: 1, ax: 1},
    skin:      {t: 'skin',      cm: 3.6, n: 0.34, c: 0.9,  o: 0.5,  c2: 0xc97a70, r: 0.3,  f: 0.26, fs: 0.26, w: 0.45, s: 0.8,  st: [1, 0.33, 0.22],  cr: 0.2,  cs: 0.5, g: [0.8, 0.6, 0.54, 0.04], map: 'face'},
    lung:      {t: 'lung',      cm: 7.0, n: 0.6,  c: 1.0,  o: 0.8,  c2: 0x3a3a44, r: 0.3,  f: 0.7,  fs: 0.08, w: 0.5,  s: 0.8,  st: [1, 0.4, 0.35],   cr: 0.2,  cs: 0.45},
    membrane:  {t: 'membrane',  cm: 5.0, n: 0.5,  c: 0.9,  o: 0.7,  c2: 0xa32a26, r: 0.3,  f: 0.85, fs: 0.07, w: 0.5,  s: 0.6,  st: [1, 0.6, 0.5],    cr: 0.25, cs: 0.35},
    valve:     {t: 'membrane',  cm: 3.0, n: 0.3,  c: 0.6,  o: 0.2,  c2: 0xa32a26, r: 0.2,  f: 0.7,  fs: 0.08, w: 0.6,  s: 0.8,  st: [1, 0.7, 0.55],   cr: 0.3,  cs: 0.3},
    node:      {t: 'organ',     cm: 3.0, d: 0.45, n: 0.3,  c: 0.5,  o: 0.4,  c2: 0x8a3a34, r: 0.3,  f: 0.6,  fs: 0.10, w: 0.4,  s: 0.8,  st: [1, 0.4, 0.3],    cr: 0.2,  cs: 0.3},
    eye:       {t: 'gut',       cm: 2.4, n: 0.04, c: 0.4,  o: 0.3,  c2: 0x9a2c26, r: 0.0,  f: 1.0,  fs: 0.05, w: 0.25, s: 0.5,  st: [1, 0.55, 0.45], cr: 0.2,  cs: 0.15, d: 0, eye: 1, ax: 1, map: 'eye'},
    heart:     {t: 'heart',     cm: 6.0, n: 0.7,  c: 1.0,  o: 0.4,  c2: 0xe8d29c, r: 0.4,  f: 0.8,  fs: 0.08, w: 0.4,  s: 0.8,  st: [1, 0.25, 0.18],  cr: 0.23, cs: 0.45},
    clot:      {t: 'clot',      cm: 3.0, n: 0.8,  c: 1.0,  o: 0.5,  c2: 0x2a0508, r: 0.3,  f: 1.0,  fs: 0.06, w: 0.2,  s: 0.4,  st: [1, 0.1, 0.1],    cr: 0.3,  cs: 0.4}
  };

  // How rough the relief of each picture is (the spread of its slopes), at which distance half of that is finer than a point of the
  // screen, how quickly it goes, and whether the picture has 512 points instead of 1024 (tools/tex/rough.py). A highlight on a
  // surface that is rough below a point has to be wider and softer, or it glitters.
  var ROUGH = {muscle: [0.5074, 0.78, 2.35, 0], tendon: [0.2576, 1.87, 2.13, 1], bone: [0.0994, 1.17, 1.67, 0], cartilage: [0.0092, 1.72, 2.9, 1], fat: [0.2079, 3.3, 1.4, 1], organ: [0.0433, 1.13, 3.64, 1],
    gland: [0.0339, 3.1, 1.77, 0], thyroid: [0.0339, 3.1, 1.77, 0], gut: [0.0329, 2.1, 2.04, 0], mucosa: [0.2132, 1.63, 2.91, 1], brain: [0.0566, 1.39, 2.88, 1], pia: [0.0073, 3.93, 1.17, 1], vessel: [0.0107, 2.7, 1.54, 1], wall: [0.0201, 1.87, 1.78, 1], nerve: [0.0803, 2.16, 2.02, 1],
    skin: [0.4665, 0.91, 4.78, 1], lung: [0.0327, 0.56, 2.91, 0], membrane: [0.0372, 2.61, 2.01, 1], heart: [0.0149, 1.82, 1.66, 0], clot: [0.0113, 3.81, 1.19, 1]};

  // exact category words the simulators already carry (userData.cat, part.c, cls ...). null = not tissue, leave alone.
  var CATS = {
    bone: 'bone', rib: 'bone', vert: 'bone', tooth: 'tooth',
    cart: 'cartilage', cart_l: 'cartilage', cart2: 'cartilage', cartilage: 'cartilage', trach: 'airway', air: 'airway',
    muscle: 'muscle', acc: 'muscle', abd: 'muscle', icm: 'muscle', diaph: 'muscle', pap: 'muscle', mouthm: 'muscle', floor: 'muscle', bsph: 'muscle', bneck: 'muscle',
    lig: 'tendon', fibro: 'tendon', valve: 'valve', avx: 'valve',
    pfat: 'fat', kfat: 'fat', breast: 'fat',
    liver: 'organ', spleen: 'organ', kid: 'organ', kidney: 'organ', kcortex: 'organ', kmed: 'organ', kpap: 'organ', kcaps: 'organ',
    gland: 'gland', gland2: 'gland', thymus: 'gland', adr: 'gland', adrenal: 'gland', para: 'gland', panc: 'gland', prostate: 'gland', ptz: 'gland', pcz: 'gland', ppz: 'gland',
    testis: 'gland', ovary: 'gland', bsv: 'gland', sv: 'gland', epid: 'gland', node: 'node',
    eso: 'gut', bowel: 'gut', blad: 'gut', bladder: 'gut', bwall: 'gut', ureter: 'gut', urethra: 'gut', tube: 'gut', vas: 'gut', duct: 'gut', pduct: 'gut', gb: 'gut',
    kcalw: 'gut', bejd: 'gut', cord: 'gut', erectile: 'gut', rete: 'gut',
    vulva: 'mucosa', vulva2: 'mucosa', kcal: 'mucosa', btrig: 'mucosa', bveru: 'mucosa', glans: 'mucosa',
    skin: 'skin', areola: 'skin',
    brain: 'brain', gyr: 'brain', bs: 'brain', wm: 'brain', cbl: 'brain',
    lung: 'lung', lobe: 'lung', heart: 'heart',
    a: 'vessel', v: 'vessel', p: 'vessel', art: 'vessel', artery: 'vessel', vein: 'vessel', aorta: 'vessel', cava: 'vessel', cor: 'vessel', cv: 'vessel',
    pa: 'vessel', pv: 'vessel', patree: 'vessel', pvtree: 'vessel', kart: 'vessel', kvein: 'vessel', pvein: 'vessel', portal: 'vessel',
    nerve: 'nerve', n: 'nerve', cn2: 'nerve',
    peri: 'membrane', gerota: 'membrane', broad: 'membrane', tunica: 'membrane', bursa: 'membrane',
    dev: null, cond: null, nucleus: null, csf: null, vent: null, space: null, pleura: null, kurine: null, burine: null, eye: 'eye', neph: null, lob: null, perit: null
  };
  // broad category words: the name decides first, this is the fallback
  var BROAD = {organ: 'organ', gut: 'gut', uro: 'gut', male: 'gland', repro: 'gut', deep: 'brain', mouth: 'mucosa', wall: 'muscle', connective: 'tendon', preg: 'gut',
    vessel: 'vessel', chest: 'muscle'};
  // per simulator: other meanings of a word, and parts that keep their own surface
  var SIMS = {
    heart: {cats: {wall: 'heart', pap: 'heart', node: null}},
    lungs: {cats: {lobe: 'lung', pleura: null, trach: 'cartilage', air: 'cartilage'}},                  // the lobes draw their lobules themselves (R3D_BARE) and take the wet film and the light
    'brain-sim': {def: 'brain', film: 0.7, kinds: {nerve: {c2: 0xb08f7c, o: 0.4, s: 0.45}, gland: {c2: 0xb07868, o: 0.3}}},
    // see-through parts that may be drawn together (section 9), from the inside out
    musculoskeletal: {see: {cartilage: 1, tendon: 2, nerve: 2, vessel: 2, organ: 3, node: 3, membrane: 4}, win: {muscle: [0.3, 2], bone: [0.3, 2], tendon: [0.3, 2], cartilage: [0.3, 2], airway: [0.3, 2]}},
    // the body around the organs, see section 8: [lowest opacity that still counts as the normal look, layer from the inside out]
    renal: {win: {bone: [0.3, 2], cartilage: [0.3, 2], airway: [0.3, 2], muscle: [0.4, 2], tendon: [0.4, 2], organ: [0.25, 1], gut: [0.25, 1], gland: [0.25, 1]}},
    digestive: {win: {bone: [0.3, 2], cartilage: [0.3, 2], airway: [0.3, 2], muscle: [0.25, 2], tendon: [0.4, 2], lung: [0.15, 1], organ: [0.25, 1], gut: [0.25, 1], gland: [0.25, 1]}},
    vascular: {win: {bone: [0.25, 2], tooth: [0.25, 2], cartilage: [0.25, 2], airway: [0.25, 2], organ: [0.3, 1], gut: [0.3, 1], gland: [0.3, 1], brain: [0.5, 1]}},
    endocrine: {own: true, win: {bone: [0.2, 2], cartilage: [0.2, 2], airway: [0.2, 2], muscle: [0.4, 2], tendon: [0.4, 2], organ: [0.4, 1], gut: [0.2, 1], gland: [0.4, 1], thyroid: [0.4, 1], brain: [0.2, 1], heart: [0.4, 1], vessel: [0.6, 1], lung: [0.1, 1], fat: [0.4, 2]}}
  };
  var CFG = SIMS[SIM] || {}, WIN = !SAFE && CFG.win || null, SEE = !SAFE && CFG.see || null;
  if (CFG.cats) for (var ck in CFG.cats) { CATS[ck] = CFG.cats[ck]; delete BROAD[ck]; }

  // names. PRE is asked before the category words: things that are never tissue, whatever category they sit in.
  var PRE = [
    [SIM === 'lungs' ? /$^/ : /trachea|\bbronch(us|i)\b|bronchial tree|(main|lobar|segmental|stem) bronch/, 'airway'],      // (the lungs draw their own rings on the airway)
    [/uterine tube|fallopian|auditory tube|bile duct/, 'gut'],
    [/tendinous|aponeuros|central tendon/, 'tendon'],
    [/(rectus|tendon|synovial|carotid|femoral|axillary|fascial|dural|nerve|optic nerve) sheath/, 'membrane'],
    [/catheter|\btubes?\b|\bcuff\b|flange|\bwires?\b|pacing|pacemaker|\bleads?\b|needle|stent|\bpump|cannula|\bdrains?\b|balloon|device|\bclips?\b|suture|staple|implant|screw|\bplate\b|\brod\b|electrode|sensor\b|\bprobe|towel|drape|\bpads?\b|ventilator|circuit|sheath|\bcoil|filter|graft|prosthe|\bmesh\b|\bbag\b|monitor|\bbolt\b|\bshunt|mechanical|oxygenator|scope\b|trocar|\bport\b|occluder/, null],
    [/urine|fluid|\bcsf\b|effusion|ascites|\bbile\b|\bair\b|\bgas\b|\bpus\b|edema|\bwater|lumen|cavity|\bspace\b|lateral ventricle|third ventricle|fourth ventricle|cistern|aqueduct|\bstones?\b|calcul|contents|inguinal ring|\bpouch\b|\bfossa\b(?! fat)/, null],
    [/eyeball/, 'eye'], [/\beyes?\b|cornea|sclera|\blens\b|\biris\b|\bretina\b|vitreous|pupil/, null]
  ];
  // NAMES is asked after them, first match wins.
  var NAMES = [
    [/clot|thromb|hematoma|hemorrhage|\bbleed|embol|\bblood\b/, 'clot'],
    [/tooth|teeth|incisor|\bmolar|canine|premolar|enamel/, 'tooth'],
    [/\bnodes?\b|lymph/, 'node'],
    [/cartilage|\bdis[ck]s?\b|meniscus|labrum|bronch|larynx|epiglott|cricoid|arytenoid/, 'cartilage'],
    [/choroid plexus/, 'brain'],
    [/arter(y|ies|ial)\b|\bveins?\b|\bvena\b|aorta|venous plexus|pampiniform|hemorrhoid/, 'vessel'],
    [/nerves?\b|plexus|ganglion|\bvag(us|al)\b/, 'nerve'],
    [/pericard|pleura|peritone|mesenter|\bdura\b|falx|tentorium|arachnoid|\bpia\b|mening|fascia|membrane|aponeurosis|retinaculum|galea|broad ligament|bursa|synovi/, 'membrane'],
    [/\bfat\b|fatty|adipose|omentum|epiploic/, 'fat'],
    [/renal pelvis|caly[cx]|trigone|verumontanum/, 'mucosa'],
    [/\bbones?\b|vertebra|\bribs?\b|skull|calvari/, 'bone'],
    [/liver|spleen|kidney|placenta/, 'organ'],
    [/pancrea|thyroid|adrenal|thymus|prostate|testis|testes|\bovar|mammary|breast|pituitary|pineal|salivary|parotid|submandibular gland|sublingual gland|lymph node|tonsil|\bglands?\b|seminal|epididym/, 'gland'],
    [/cerebr|cerebell|\bbrain|gyrus|gyri\b|sulcus|thalam|caudate|putamen|pallid|hippocamp|amygdal|\bpons\b|medulla oblongata|midbrain|peduncle|callosum|fornix|insula|claustrum|(internal|external|extreme) capsule|white matter|gr[ae]y matter|cortex|collicul|vermis|tegmentum|basal gangl|substantia|\bnucle|(frontal|parietal|temporal|occipital|limbic) lobe|hemisphere|uncus|cingul|mammillary|\bolive\b|medullary pyramid/, 'brain'],
    [/\blungs?\b|\blobe\b|lingula/, 'lung'],
    [/heart|myocard|ventricle|\batri(um|al|a)\b|auricle|interventricular septum|interatrial septum/, 'heart'],
    [/valve|leaflet|\bcusp|chordae/, 'valve'],
    [/capsule/, 'membrane'],
    [/tendon|ligament|linea alba|iliotibial|raphe/, 'tendon'],
    [/venous|capillar|\bportal\b|carotid|jugular|\bvasa\b|vessel/, 'vessel'],
    [/\bramus\b|\brami\b|\broots?\b|chiasm|\btracts?\b|sympathetic|spinal cord|cauda equina|\bfilum\b|lumbosacral trunk/, 'nerve'],
    [/\btrunk\b|\bsinus\b/, 'vessel'],
    [/muscle|muscul|pyramidalis|rectus|oblique|biceps|triceps|deltoid|glute|psoas|iliacus|diaphragm|sphincter|levator|detrusor|papillary|pectoral|latissimus|serratus|intercostal|sternocleido|scalen|digastric|hyoid|masseter|temporalis|pterygoid|brachi|flexor|extensor|abductor|adductor|quadri|vastus|gastrocnem|soleus|supinator|pronator|\bteres\b|spinatus|trapezius|rhomboid|erector|multifid|piriformis|obturator|gemell|sartorius|gracilis|tensor|peroneus|fibularis|tibialis|popliteus|plantaris|lumbrical|inteross|opponens|platysma|buccinator|orbicularis|zygomaticus|risorius|mentalis|frontalis|occipitalis|\bgenio|\bstylo|\bmylo|constrictor|longus|longissimus|iliocostalis|spinalis|splenius|subclavius|anconeus|palmaris|transversus|pubococcyg|puborectal|coccygeus|bulbospong|ischiocavern/, 'muscle'],
    [/sternum|manubrium|xiphoid|clavicle|\bscapula\b|humerus|\bradius\b|\bulna\b|femur|\btibia\b|\bfibula\b|patella|pelvis|sacrum|coccyx|phalan|carpal|tarsal|metacarp|metatars|\btalus\b|calcaneus|cuneiform|cuboid|navicular|scaphoid|lunate|triquetr|pisiform|trapezium|trapezoid|capitate|hamate|mandible|maxilla|\batlas\b|\baxis\b|\bfrontal\b|\bparietal\b|\boccipital\b|\btemporal\b|sphenoid|ethmoid|vomer|zygomatic\b|\bnasal\b|lacrimal|palatine|concha|sesamoid|\bilium\b|ischium|\bpubis\b/, 'bone'],
    [/\bskin\b|areola|nipple|scrot/, 'skin'],
    [/tongue|palate|gingiva|\blips?\b|pharynx|mucosa|uvula|vulva|labia|\bglans\b|cervix|endometri/, 'mucosa'],
    [/esophag|stomach|duoden|jejun|\bileum\b|colon|cecum|rectum|appendix|intestin|bowel|bladder|ureter|urethra|\buter|vagina|\bducts?\b|deferens|fallopian|\banus\b|anal canal/, 'gut']
  ];

  function str(x) { return typeof x === 'string' && x ? x : ''; }
  function obj(u) { var k = ['part', 'p', 'ves', 'nerve', 'info', 'x3d'], i; for (i = 0; i < k.length; i++) if (u[k[i]] && typeof u[k[i]] === 'object') return u[k[i]]; return null; }
  function nameOf(o) {
    var u = o.userData || {}, c = obj(u);
    return str(u.name) || (c && (str(c.n) || str(c.name))) || str(u.n) || str(o.name) || (SIM === 'digestive' && str(u.key)) || (o.parent ? str(o.parent.name) : '');
  }
  function clean(nm) { return nm.toLowerCase().replace(/\([^)]*\)?/g, ' ').replace(/[:;].*$/, '').replace(/\s+/g, ' ').trim(); }
  function words(o, m) {                   // [exact words, layer words]
    var u = o.userData || {}, mu = m.userData || {}, c = obj(u), a = [], b = [];
    [u.cat, c && c.c, mu.cat, u.cls, mu.cls, c && c.kind, u.nerve ? 'nerve' : ''].forEach(function (x) { if (typeof x === 'string' && x) a.push(x); });
    [u.layer, c && c.layer, mu.layer, c && c.g].forEach(function (x) { if (typeof x === 'string' && x) b.push(x); });
    return [a, b];
  }
  function byColor(m) {                    // last resort: the simulators color tissue in a consistent way
    var c = m.color; if (!c) return null;
    var r = c.r, g = c.g, b = c.b, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
    if (mx <= 0 || d / mx < 0.25) return null;                                   // grays and whites: devices, bone-like, unknown
    var h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60;
    if (h >= 345 || h < 22) return mx > 0.55 && mn > 0.25 ? (CFG.def || 'gut') : l < 0.16 ? 'organ' : d / mx > 0.75 ? 'vessel' : 'muscle';
    if (h >= 22 && h < 62) return 'nerve';
    if (h >= 200 && h < 300 && mx < 0.6) return 'vessel';
    if (h >= 300 && h < 345) return CFG.def || 'gut';
    return null;
  }
  function kindOf(o, m) {
    if (o.userData && o.userData.look) return o.userData.look === 'none' ? null : o.userData.look;               // a part of a device group that is tissue says so itself, and 'none' says that something is no tissue
    var nm = clean(nameOf(o)), i, w = words(o, m);
    if (nm) for (i = 0; i < PRE.length; i++) if (PRE[i][0].test(nm)) return PRE[i][1];
    for (i = 0; i < w[0].length; i++) if (own(CATS, w[0][i])) return CATS[w[0][i]];
    if (nm) for (i = 0; i < NAMES.length; i++) if (NAMES[i][0].test(nm)) return NAMES[i][1];
    var all = w[0].concat(w[1]);
    for (i = 0; i < all.length; i++) { if (BROAD[all[i]]) return BROAD[all[i]]; if (own(CATS, all[i])) return CATS[all[i]]; }
    return byColor(m);
  }

  // ---------------------------------------------------------------- 2. the 3D library and the pictures
  var T = null;
  function gotT(t) { if (!T && t && t.Texture && t.ShaderChunk) { T = t; dirty = true; quickNormals(t); } }
  // Every simulator works out the surface directions of its parts while it opens. Three.js does that through small objects for each
  // corner of each triangle; here are the same sums in the same order on the plain lists of numbers, several times faster (2027-01-01).
  function quickNormals(t) {
    var P = t && t.BufferGeometry && t.BufferGeometry.prototype, slow = P && P.computeVertexNormals; if (!slow || P.__r3dQN) return; P.__r3dQN = true;
    var flat = function (a, k) { return !!a && !a.isInterleavedBufferAttribute && !a.isGLBufferAttribute && !a.normalized && a.itemSize === k && a.array instanceof Float32Array && a.array.length >= a.count * k; };
    P.computeVertexNormals = function () {
      var pa = this.attributes.position, na = this.attributes.normal, ix = this.index, i, n;
      if (!flat(pa, 3) || na && (!flat(na, 3) || na.count < pa.count) || ix && (!(ix.array instanceof Uint32Array || ix.array instanceof Uint16Array) || ix.itemSize !== 1 || ix.array.length < ix.count)) return slow.apply(this, arguments);
      if (!na) this.setAttribute('normal', na = new t.BufferAttribute(new Float32Array(pa.count * 3), 3)); else na.array.fill(0, 0, na.count * 3);
      var p = pa.array, o = na.array, f = ix ? ix.array : null, a, b, c, x, y, z, ux, uy, uz, vx, vy, vz, l;
      for (i = 0, n = f ? ix.count : pa.count; i < n; i += 3) {
        if (f) { a = f[i] * 3; b = f[i + 1] * 3; c = f[i + 2] * 3; } else { a = i * 3; b = a + 3; c = a + 6; }
        x = p[b]; y = p[b + 1]; z = p[b + 2]; ux = p[c] - x; uy = p[c + 1] - y; uz = p[c + 2] - z; vx = p[a] - x; vy = p[a + 1] - y; vz = p[a + 2] - z;
        x = uy * vz - uz * vy; y = uz * vx - ux * vz; z = ux * vy - uy * vx;
        if (f) {
          if (a === b || b === c || a === c) continue;      // (no area, nothing to add)
          o[a] += x; o[a + 1] += y; o[a + 2] += z; o[b] += x; o[b + 1] += y; o[b + 2] += z; o[c] += x; o[c + 1] += y; o[c + 2] += z;
        } else { o[a] = o[b] = o[c] = x; o[a + 1] = o[b + 1] = o[c + 1] = y; o[a + 2] = o[b + 2] = o[c + 2] = z; }
      }
      for (i = 0, n = na.count * 3; i < n; i += 3) { x = o[i]; y = o[i + 1]; z = o[i + 2]; l = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); o[i] = x * l; o[i + 1] = y * l; o[i + 2] = z * l; }
      na.needsUpdate = true;
    };
  }
  function findT() {
    if (T) return T;
    if (W.__X3D && W.__X3D.THREE) gotT(W.__X3D.THREE);
    if (!T && W.THREE) gotT(W.THREE);
    return T;
  }
  var threeUrl = me && me.getAttribute('data-three');
  if (threeUrl && ON) { try { import(new URL(threeUrl, location.href).href).then(gotT, function () {}); } catch (e) {} }

  var blankC = null, blankN = null, blankF = null, blankE = null;
  function blanks() {
    if (blankC) return;
    blankC = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); blankC.needsUpdate = true;
    blankN = new T.DataTexture(new Uint8Array([128, 128, 0, 255]), 1, 1); blankN.needsUpdate = true;
    blankF = new T.DataTexture(new Uint8Array([0, 128, 0, 255]), 1, 1); blankF.needsUpdate = true; blankE = new T.DataTexture(new Uint8Array([120, 80, 50, 255]), 1, 1); blankE.needsUpdate = true;
  }
  var aniso = 4;
  // The relief of a tissue arrives as three gray pictures one above the other, each with a rim of 16 points (tools/tex/gen.py says
  // why). They become the red, green and blue of one picture; with full and empty colors both ways of mixing are exact.
  function weave(im) {
    var s = im.width, n = s - 32, a = D.createElement('canvas'), b = D.createElement('canvas'), x, y, i; a.width = a.height = b.width = b.height = n; x = a.getContext('2d'); y = b.getContext('2d');
    for (i = 0; i < 3; i++) {
      y.globalCompositeOperation = 'copy'; y.drawImage(im, 16, i * s + 16, n, n, 0, 0, n, n);
      y.globalCompositeOperation = 'multiply'; y.fillStyle = ['#f00', '#0f0', '#00f'][i]; y.fillRect(0, 0, n, n);
      x.globalCompositeOperation = i ? 'lighter' : 'copy'; x.drawImage(b, 0, 0);
    }
    b.width = b.height = 0; if (im.close) im.close(); return a;
  }
  function picture(url, cb) {
    function mk(src) {
      if (/_r\.webp/.test(url)) src = weave(src); var t = new T.Texture(src); t.wrapS = t.wrapT = T.RepeatWrapping; t.flipY = false; t.generateMipmaps = true;
      t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = aniso; t.needsUpdate = true; cb(t);
    }
    function plain() { var im = new Image(); im.onload = function () { mk(im); }; im.onerror = function () {}; im.src = url; }
    if (W.createImageBitmap && W.fetch) {
      fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
        .then(function (b) { return createImageBitmap(b, {imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none'}); })
        .then(mk).catch(plain);
    } else plain();
  }
  function lin(h) { return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255].map(function (v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); }
  var STATE = {};                                      // per tissue: the shader values shared by all its materials
  function tissue(key) {
    var K = STATE[key]; if (K) return K;
    var d = KIND[key]; if (CFG.kinds && CFG.kinds[key]) d = Object.assign({}, d, CFG.kinds[key]);      // a simulator's own shade of a tissue
    var c2 = lin(d.c2), film = CFG.film === undefined ? 1 : CFG.film;
    K = STATE[key] = {key: key, d: d, n: 0,
      uC: {value: blankC}, uN: {value: blankN},
      uA: {value: [1 / d.cm, d.n, d.c, d.o]}, uB: {value: [c2[0], c2[1], c2[2], d.r]},
      uF: {value: [d.f * film, d.fs, d.w, d.s]}, uS: {value: [d.st[0], d.st[1], d.st[2], d.pale || 0]}, uM: {value: [d.cr, d.cs, d.thin || 0, d.eye ? -1 : d.fib ? 0 : 1]}, uR: {value: d.ring || [0, 0, 0, 0]}, uT: {value: key === 'muscle' ? 0 : THIN}, uG: {value: d.g || [0.66, 0.54, 0.5, 0.1]}, uV: {value: ROUGH[d.t]}, uD: {value: d.d === undefined ? 1 : d.d}};
    var T2 = PICS[d.t] || (PICS[d.t] = {users: [], c: null, n: null});
    if (d.map) { K.uH = {value: d.eye ? blankE : blankF}; K.uU = {value: [0, 0, 1, 0]}; if (d.eye) mapFor(K); else { K.uP = {value: new Float32Array(SPOTS * 4)}; K.uQ = {value: new Float32Array(SPOTS * 2)}; } }      // uP, uQ: places of the body that are redder or browner (section 12)
    T2.users.push(K);
    if (T2.c) K.uC.value = T2.c; if (T2.n) K.uN.value = T2.n;
    return K;
  }
  var PICS = {};
  // The pictures of a tissue are fetched when a part of that tissue is first drawn, not when its material is made: a simulator makes
  // every part at start, also those of layers that are off (lungs in the kidney simulator, the brain in the hormone one), and that
  // was 1 to 2 MB of pictures per simulator before the first picture. want() is called from a part's onBeforeRender (set in take(),
  // and set again by the scan in one() when the simulator put its own onBeforeRender over it).
  function want(K) {
    var d = K.d, T2 = PICS[d.t]; if (!T2 || T2.req) return; T2.req = true; if (T2.timer) { clearTimeout(T2.timer); T2.timer = 0; }
    picture(BASE + 'tex/' + d.t + '_c.webp?v=' + TEXV, function (t) { T2.c = t; T2.users.forEach(function (k) { k.uC.value = t; }); poke(); });
    picture(BASE + 'tex/' + d.t + '_r.webp?v=' + TEXV, function (t) { T2.n = t; T2.users.forEach(function (k) { k.uN.value = t; }); poke(); });
  }
  function shownNow(o) { for (var p = o; p; p = p.parent) if (p.visible === false) return false; return true; }
  function onDraw(o, K) {                              // a drawing of this part asks for the pictures of its tissue, once a part of it stays shown
    var T2 = PICS[K.d.t]; if (!T2 || T2.req || (o.onBeforeRender && o.onBeforeRender.__r3dw)) return;
    var had = own(o, 'onBeforeRender') ? o.onBeforeRender : null;
    var w = function () {
      if (T2.req) { if (had) o.onBeforeRender = had; else delete o.onBeforeRender; }
      else { T2.who = o; if (!T2.timer) T2.timer = setTimeout(function () { T2.timer = 0; if (!T2.req && T2.who && shownNow(T2.who)) want(K); }, 350); }
      if (had) return had.apply(this, arguments);      // (every part is drawn once at start before a simulator hides its layers: that does not count)
    };
    w.__r3dw = true; o.onBeforeRender = w;
  }
  var SPOTS = 36;
  function mapFor(K) { if (K.mapped) return; K.mapped = true; picture(BASE + 'tex/' + K.d.map + '.webp?v=' + TEXV, function (t) { K.uH.value = t; K.uU.value[0] = 1; poke(); }); }
  function poke() { try { if (W.__X3D && typeof W.__X3D.redraw === 'function') W.__X3D.redraw(); } catch (e) {} }

  // ---------------------------------------------------------------- 3. the shader
  var TAG = 'r3d9', GEN = 0;      // GEN: one more each time the look is switched. three.js keeps the shaders of a material by name; found again under the old name they came back without our pictures (brown organs)
  var V_DECL = '\nvarying vec3 vR3dP;\nvarying vec3 vR3dN;\nvarying vec3 vR3dT;\nvarying vec3 vR3dA;\nvarying vec3 vR3dB;\nattribute vec4 r3dAx;\nattribute vec3 r3dQ;\nattribute vec4 r3dK;' + (CFG.own ? '\nattribute vec3 r3dO;' : '') + '\nattribute float r3dT;\nuniform float r3dTh;\nuniform float r3dPx;\nvarying float vR3dW;\nvarying float vR3dS;\nvarying vec3 vR3dK;\nvarying float vR3dL;\nvarying float vR3dR;\nvarying float vR3dE;\nuniform float r3dBk;\n#ifdef R3D_VES\nvarying float vR3dO;\n#endif\n#ifdef R3D_BODY\nuniform vec4 r3dSp[ ' + SPOTS + ' ];\nuniform vec2 r3dSq[ ' + SPOTS + ' ];\nvarying vec2 vR3dH;\n#endif\n';     // r3dK: section 9
  // Under the skin: thin face muscles and nerves lie so close to it that bits of them came through. While the skin of the body
  // is shown, everything else counts as r3dBk cm deeper than it is (only for what covers what; its place in the picture stays).
  // Thin lines. A nerve, a small artery or a tendon seen from far away is thinner than one point of the screen. The graphics chip then
  // meets it at some points and misses it at others: a dotted line whose dots crawl along it while the model turns. So a tube is never
  // drawn thinner than r3dPx (about one point) and becomes see-through by as much as it was widened: an even, quiet line that is as
  // strong as the tube is thick. How thick a tube is at each point comes from the followed course (section 5) as r3dT; a simulator that
  // knows better says so in its shader with #define R3D_RAD.
  var THIN = 0.35, PXU = {value: 0}, WIDE = 1.15, V_THIN = '\n#ifdef R3D_VES\n#ifdef R3D_RAD\nvR3dO = R3D_RAD;\n#else\nvR3dO = r3dT > 0.0 ? r3dT * r3dTh : r3dAx.w < -0.1 ? length( r3dQ.xz ) : 0.6;\n#endif\n#endif\nvR3dW = 1.0; if ( r3dPx != 0.0 ) {\n#ifdef R3D_RAD\n  float r3w = R3D_RAD;\n#else\n  float r3w = r3dT * r3dTh;\n#endif\n' +
    '  if ( r3w > 0.0 ) { float r3m = ( r3dPx > 0.0 ? - ( modelViewMatrix * vec4( transformed, 1.0 ) ).z * r3dPx : - r3dPx ) / length( modelMatrix[ 0 ].xyz );\n' +
    '    if ( r3w < r3m ) { transformed += objectNormal * ( r3m - r3w ); vR3dW = clamp( pow( r3w / r3m, 0.8 ), 0.3, 1.0 ); } }\n}\n';
  var BACK = {value: 0}, NONE = {value: 0}, A_VIEW = '#include <project_vertex>', V_BACK = V_THIN + A_VIEW + '\nif ( r3dBk > 0.0 ) { vec4 r3n = projectionMatrix * vec4( mvPosition.xyz * ( 1.0 + r3dBk / max( length( mvPosition.xyz ), 0.5 ) ), 1.0 ); gl_Position.z = r3n.z / r3n.w * gl_Position.w; }\n';
  var V_MAIN = '\nvR3dS = r3dTh > 0.0 ? 0.0 : r3dT; vR3dK = r3dK.a < 0.5 ? r3dK.rgb : vec3( -1.0 );\n{ float r3s = length( modelMatrix[ 0 ].xyz );\n' +
    '  vec3 r3a = r3dAx.xyz; float r3l = dot( r3a, r3a );\n' +
    '  r3a = r3l > 0.1 ? r3a * inversesqrt( r3l ) : vec3( 0.0, 1.0, 0.0 );\n' +
    // the frame across the fibers; along a followed course it is built from the axis that course never runs along (section 5)
    '  bool r3f = r3l > 0.1 && r3dAx.w < -0.1, r3m = r3dAx.w > 0.15 && r3dAx.w < 0.9; vR3dL = r3m && r3l > 0.1 ? 1.0 : 0.0; vR3dR = r3m ? ( r3dAx.w - 0.5 ) / 0.3 : 0.0; vR3dE = ( 0.76 - sqrt( r3l ) ) / 0.12;\n' +
    '  vec3 r3r = r3f ? ( r3dAx.w > -0.5 ? vec3( 1.0, 0.0, 0.0 ) : r3dAx.w > -0.8 ? vec3( 0.0, 1.0, 0.0 ) : vec3( 0.0, 0.0, 1.0 ) ) : ( abs( r3a.z ) < 0.9 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 ) );\n' +
    '  vec3 r3t = normalize( cross( r3a, r3r ) + vec3( 1e-6, 0.0, 1e-6 ) );\n' +
    '  vec3 r3b = cross( r3t, r3a ); vec3 r3p = ' + (CFG.own ? '( position - r3dO )' : 'position') + ' * r3s;\n' +
    '  vR3dP = r3f ? r3dQ * r3s : vec3( dot( r3p, r3t ), dot( r3p, r3a ), dot( r3p, r3b ) );\n' +
    '  #ifdef R3D_TUBE\n  { vec4 r3o = R3D_TUBE; vec3 r3c = ( position - r3o.xyz ) * r3s; vR3dP = vec3( dot( r3c, r3t ), r3o.w, dot( r3c, r3b ) ); }\n  #endif\n' +      // a simulator that knows the middle line itself: its nearest place and the way along it
    '  vR3dN = vec3( dot( normal, r3t ), dot( normal, r3a ), dot( normal, r3b ) );\n' +
    '  if ( vR3dL > 0.5 ) { r3t = cross( r3a, normal ) * r3dQ.z; r3b = normal; vR3dP = vec3( r3dQ.xy * r3s, 0.0 ); vR3dN = vec3( 0.0, 0.0, 1.0 ); }\n' +      // laid fibers: the picture lies on the surface itself
    '  vR3dT = normalize( normalMatrix * r3t ); vR3dA = normalize( normalMatrix * r3a ); vR3dB = normalize( normalMatrix * r3b );\n' +
    // the skin of the body: how much redder (x) and browner (y) it is here: knuckles, elbows, knees, heels; palms and soles
    '  #ifdef R3D_BODY\n  vR3dH = vec2( 0.0 ); if ( r3p.y < 141.0 ) { vec3 q = vec3( abs( r3p.x ), r3p.yz ); for ( int i = 0; i < ' + SPOTS + '; i ++ ) { vec3 d = q - r3dSp[ i ].xyz; vR3dH += r3dSq[ i ] * exp( - dot( d, d ) * r3dSp[ i ].w ); }\n' +
    '    float o = smoothstep( 0.0, 0.7, dot( vec3( normal.x * sign( r3p.x ), normal.yz ), vec3( 0.03, 0.5, 0.866 ) ) ) * smoothstep( 16.0, 18.0, q.x ) * smoothstep( 85.0, 81.0, q.y ) + smoothstep( 0.1, 0.8, - normal.y ) * smoothstep( 6.0, 3.0, q.y ); vR3dH += o * vec2( 0.20, -0.30 ); }\n    if ( r3dT > 1.5 ) vR3dH = r3dQ.xy;\n  #endif\n }\n';
  var F_DECL = '\nuniform sampler2D r3dC;\nuniform sampler2D r3dN;\nuniform vec4 r3dA;\nuniform vec4 r3dB;\nuniform vec4 r3dF;\nuniform vec4 r3dS;\nuniform vec4 r3dM;\nuniform vec4 r3dR;\nuniform vec4 r3dV;\nuniform float r3dD;\n' +
    'varying vec3 vR3dP;\nvarying vec3 vR3dN;\nvarying vec3 vR3dT;\nvarying vec3 vR3dA;\nvarying vec3 vR3dB;\nvarying vec3 vR3dK;\nvarying float vR3dW;\nvarying float vR3dS;\nvarying float vR3dL;\nvarying float vR3dR;\nvarying float vR3dE;\nuniform vec4 r3dG;\n' +
    '#if __VERSION__ >= 300\n#define R3G( s, u, x, y ) textureGrad( s, u, x, y )\n#else\n#define R3G( s, u, x, y ) texture2D( s, u )\n#endif\n' +
    'vec3 r3dNs = vec3( 0.0, 0.0, 1.0 );\nvec3 r3dNf = vec3( 0.0, 0.0, 1.0 );\nfloat r3dOn = 0.0;\nfloat r3dFd = 1.0;\nfloat r3dFs = 0.0;\nfloat r3dLd = 0.0;\nfloat r3dLe = 0.0;\nfloat r3dRg = 0.0;\nfloat r3dRm = 0.0;\nvec3 r3dTt, r3dTa, r3dTb;\nfloat r3dVar = 0.0;\nfloat r3dSo = 0.0;\nfloat r3dHr = 0.0;\nvec3 r3dCg = vec3( 0.0 );\n#ifdef R3D_BODY\nfloat r3hG( float s, float w ) { return exp( -0.5 * s * s / ( w * w ) ); }\nvoid r3hL( float s, vec3 g, float w, float d, float k, float px, inout float dk, inout vec3 gr ) { float we = max( w, 0.7 * px ), f = w / we, e = r3hG( s, we ); dk += k * f * r3hG( s, we * 1.5 ); gr += d * f * ( s / ( we * we ) ) * e * g; }\nvoid r3hJ( vec3 q, vec3 n, vec3 J, vec3 A, vec3 P, float rr, vec2 c, float dors, float px, inout float dk, inout vec3 gr ) { vec3 o = q - J; float d = dot( o, A ); if ( abs( d ) > 2.6 ) return; vec3 p = o - A * d; float r = length( p ); if ( r > rr ) return; float s = dot( n, P ), f = smoothstep( rr, rr * 0.75, r ), wp = f * smoothstep( -0.3, 0.35, s );\n  r3hL( d - c.x, A, 0.03, 0.02 * wp, 0.26 * wp, px, dk, gr ); if ( c.y < 9.0 ) r3hL( d - c.y, A, 0.03, 0.017 * wp, 0.22 * wp, px, dk, gr );\n  float wd = f * smoothstep( -0.1, -0.6, s ) * dors * smoothstep( 0.07, 0.025, px ); if ( wd > 0.001 ) { float u = d / 0.16 + 0.35 * sin( 3.0 * dot( p, vec3( 0.3, 0.5, 0.8 ) ) ), e = exp( - d * d / 0.3 ) * wd * ( 0.65 + 0.35 * sin( 2.7 * u + 3.0 * dot( p, vec3( 0.8, 0.2, 0.5 ) ) ) ); dk += 0.06 * e * ( 0.5 - 0.5 * cos( 6.2832 * u ) ); gr += A * ( 0.004 * e * 39.3 * sin( 6.2832 * u ) ); } }\nvoid r3hC( float a, float b, vec3 U, vec3 V, vec3 k, vec2 lim, vec2 fade, float w, float d, float dk0, float wp, float px, inout float dk, inout vec3 gr ) { if ( b < lim.x - 0.3 || b > lim.y + 0.3 ) return; float ab = k.x + k.y * b + k.z * b * b + 0.03 * sin( 3.1 * b + 0.7 ) + 0.012 * sin( 9.7 * b ), sl = k.y + 2.0 * k.z * b + 0.093 * cos( 3.1 * b + 0.7 ) + 0.116 * cos( 9.7 * b ); float ns = inversesqrt( 1.0 + sl * sl ), s = ( a - ab ) * ns; vec3 g = ( U - V * sl ) * ns; float t = min( smoothstep( lim.x, lim.x + fade.x, b ), smoothstep( lim.y, lim.y - fade.y, b ) ) * wp; if ( t < 0.001 ) return; r3hL( s, g, w * ( 0.6 + 0.4 * t ), d * t, dk0 * t, px, dk, gr ); }\n#endif\n#ifdef R3D_MAP\nuniform sampler2D r3dH;\nuniform vec4 r3dU;\n#endif\n#ifdef R3D_BODY\nvarying vec2 vR3dH;\n#endif\n#ifdef R3D_VES\nvarying float vR3dO;\nfloat r3vf = 0.0; vec3 r3vp = vec3( 0.0 );\n#ifdef R3D_NZ\n#define R3VN( p ) texture( r3dNz, ( p ) * 0.03125 ).x\n#else\n#define R3VN( p ) 0.5\n#endif\n#endif\n' +
    // two soft lamps that stay with the camera (view space): a large one up and to the left, a small one to the right
    'vec3 r3dLamp( vec3 d, float k, float g ) {\n' +
    '  float a = dot( d, vec3( -0.45, 0.72, 0.53 ) ), b = dot( d, vec3( 0.74, 0.28, 0.61 ) );\n' +
    '  return vec3( 1.0, 0.97, 0.92 ) * ( ( exp( ( a - 1.0 ) * k ) * 16.0 + exp( ( b - 1.0 ) * k * 2.2 ) * 7.0 ) * g ) + vec3( 0.8, 0.88, 1.0 ) * ( 0.03 + 0.09 * smoothstep( -0.3, 0.9, d.y ) );\n' +
    '}\n';
  // The wall of a vessel, after photographs of operations and dissections. Blood shines through it, and where one looks along the wall instead of straight at it more of the milky
  // outer coat lies in between: pale edges, a darker middle. Large arteries have a thick pale coat with flecks of fat, small ones let the red through; veins are thin and show the dark
  // blood as blue-violet. Arteries and veins keep a part of the simulator's own color, so that they are told apart at a glance; any other color (a mark, a clot, bile) stays as it is.
  var F_COAT = '\n#ifdef R3D_VES\n  {\n' +
    '    vec3 c = diffuseColor.rgb; float h = max( c.r, max( c.g, c.b ) ) + 1e-4, v = smoothstep( 0.35, 0.70, c.b / ( c.r + 1e-4 ) ), g = c.g / h;\n' +
    '    float k = mix( smoothstep( 0.42, 0.26, g ), smoothstep( 0.85, 0.60, g ) * smoothstep( 1.0, 0.8, c.r / h * step( c.b, c.r ) * 0.95 ), v ), big = smoothstep( 0.05, 0.45, vR3dO );\n' +
    '    vec3 q = vR3dP * vec3( 1.0, 0.4, 1.0 ); float n1 = R3VN( q * 1.9 ), n2 = R3VN( q * 6.3 + 7.0 ), n0 = R3VN( q * 0.55 + 3.0 );\n' +
    '    float mu = abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) );\n' +
    '    float sm = smoothstep( 0.03, 0.12, vR3dO ), m = 1.0 - exp( - mix( mix( mix( 0.27, 0.95, sm ), 1.85, big ), mix( 0.44, 0.56, big ), v ) * ( 0.62 + 0.5 * n1 + 0.26 * n2 ) / max( mu, 0.13 ) );\n' +
    '    vec3 blood = mix( mix( R3S( 0.660, 0.045, 0.070 ), R3S( 0.590, 0.115, 0.105 ), sm ), mix( R3S( 0.285, 0.245, 0.395 ), R3S( 0.235, 0.195, 0.345 ), big ), v );\n' +
    '    vec3 coat = mix( mix( mix( R3S( 0.790, 0.440, 0.450 ), R3S( 0.835, 0.560, 0.500 ), sm ), R3S( 0.900, 0.760, 0.675 ), big ), mix( R3S( 0.590, 0.540, 0.640 ), R3S( 0.670, 0.610, 0.680 ), big ), v );\n' +
    '    vec3 w = mix( blood, coat, m ) * ( 0.90 + 0.20 * n0 ) * pow( clamp( h / mix( 0.62, 0.24, v ), 0.35, 1.5 ), 0.3 );\n' +
    '    float fat = smoothstep( 0.60, mix( 0.74, 0.86, v ), 0.62 * n0 + 0.38 * n1 ) * smoothstep( 0.2, 0.6, vR3dO ) * mix( 0.85, 0.30, v ); r3vf = fat * k;\n' +
    '    w = mix( w, R3S( 0.900, 0.765, 0.500 ) * ( 0.82 + 0.3 * n2 ), fat );\n' +
    '    diffuseColor.rgb = mix( c, w, 0.86 * k ); r3vp = mix( diffuseColor.rgb * 1.15, mix( R3S( 0.950, 0.870, 0.800 ), R3S( 0.800, 0.770, 0.840 ), v ), 0.65 * k );\n' +
    '  }\n#endif\n';
  // the same in light mode, without a picture and without noise: the coat paler toward the edges, never plain red and blue
  var A_TINT = '#include <color_fragment>', F_PALE = '\n  {\n' +
    '    vec3 c = diffuseColor.rgb; float h = max( c.r, max( c.g, c.b ) ) + 1e-4, v = smoothstep( 0.35, 0.70, c.b / ( c.r + 1e-4 ) ), g = c.g / h, mu = abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) );\n' +
    '    float k = mix( smoothstep( 0.42, 0.26, g ), smoothstep( 0.85, 0.60, g ) * smoothstep( 1.0, 0.8, c.r / h * step( c.b, c.r ) * 0.95 ), v );\n' +
    '    vec3 w = mix( mix( vec3( 0.900, 0.740, 0.660 ), vec3( 0.800, 0.470, 0.430 ), mu ), mix( vec3( 0.660, 0.600, 0.680 ), vec3( 0.440, 0.370, 0.520 ), mu ), v );\n' +
    '    #ifndef R3D_GAMMA\n    w = pow( w, vec3( 2.2 ) );\n    #endif\n' +
    '    diffuseColor.rgb = mix( c, w * pow( clamp( h / mix( 0.62, 0.24, v ), 0.35, 1.5 ), 0.3 ), 0.8 * k );\n' +
    '  }\n';
  // color, second color and roughness: placed after the roughness is known and before the lights are worked out
  var F_COLOR = '\nvec3 r3nx = vec3( 0.5, 0.5, 0.0 ), r3ny = r3nx, r3nz = r3nx; vec3 r3w = vec3( 0.0 );\n#ifdef R3D_NOT\nvec3 r3dC0 = diffuseColor.rgb; float r3dR0 = roughnessFactor;\n#endif\n' +      // R3D_NOT: a simulator says where a part is something else than its tissue (shorts painted on the skin)
    'if ( opacity > 0.55 ) {\n' +
    '  r3dOn = 1.0;\n' +
    '  r3w = abs( normalize( vR3dN ) ); r3w *= r3w; r3w *= r3w; r3w.y *= abs( r3dM.w ); r3w.xz += 1e-5; r3w /= ( r3w.x + r3w.y + r3w.z );\n' +      // (never all zero: where the surface looks along the fibers, a black dot came out)
    '  vec3 r3p = vR3dP * r3dA.x;\n' +
    '  vec3 r3dx = dFdx( r3p ), r3dy = dFdy( r3p ); r3dLd = vR3dL; r3dLe = vR3dE; r3dTt = vR3dT; r3dTa = vR3dA; r3dTb = vR3dB;\n' +
    // R3D_LAID: a simulator knows the course of the fibers itself and works it out at every point (the spiral of the heart muscle). It
    // sets r3p, r3dx, r3dy (the place on the picture in tiles and how it changes from point to point), r3dLe and the directions
    '  #ifdef R3D_LAID\n  r3dLd = 1.0; r3w = vec3( 0.0, 0.0, 1.0 ); R3D_LAID\n  #endif\n' +
    '  if ( r3dLd > 0.5 ) { r3dx.x *= exp2( r3dLe ); r3dy.x *= exp2( r3dLe ); }\n' +
    '  float r3lv = 0.5 * log2( max( dot( r3dx, r3dx ), dot( r3dy, r3dy ) ) + 1e-12 ) + 10.0, r3nr = 1.0; r3dFd = 1.0 - 0.7 * smoothstep( 2.0, 6.5, r3lv );\n' +
    // from close by a point of the picture is wider than a point of the screen, and the surface would go soft there. The same picture
    // four times finer steps in (r3de): thinner fibers in the fibers, smaller lobules in the lobules
    '  float r3de = 0.0; r3dFs = r3dV.x / ( 1.0 + exp2( ( r3dV.y - r3lv ) * r3dV.z ) );\n' +
    '  #if __VERSION__ >= 300\n  r3de = 0.6 * r3dD * ( 1.0 - smoothstep( 0.0, 1.7, r3lv - r3dV.w ) ); r3dFs += r3de * r3de * r3dV.x / ( 1.0 + exp2( ( r3dV.y - r3lv - 2.04 ) * r3dV.z ) );\n  #endif\n' +
    // from far away the fine marks are smaller than a point of the screen, and on thin glass nobody sees them: not looked up there
    '  #if __VERSION__ >= 300\n  r3nr = opacity > 2.5 ? 0.0 : 1.0 - smoothstep( 4.6, 5.6, r3lv );\n  #endif\n' +
    '  vec2 r3ux = r3p.zy + vec2( 0.37, 0.11 ), r3uy = r3p.xz + vec2( 0.71, 0.53 ), r3uz = r3p.xy;\n' +
    '  vec3 r3q = r3p * r3dM.x, r3c; float r3g;\n' +
    // laid fibers: one picture on the surface instead of three from the sides. Where the fibers draw together or spread the
    // picture is taken twice or half as fine across them (vR3dE), so that they are equally thick everywhere
    // R3D_BARE: where a simulator draws the detail itself (the ridges inside the heart), the pictures are not looked up; wet film and light stay
    '  #ifdef R3D_BARE\n  if ( R3D_BARE ) { r3g = 1.0; r3c = vec3( 1.0 ); r3nx = r3ny = r3nz = vec3( 0.5, 0.5, 0.0 ); r3dFs = 0.0; } else\n  #endif\n' +
    '  if ( r3dLd > 0.5 ) {\n' +
    '    float r3k = clamp( r3dLe, -2.0, 3.0 ) + 8.0, r3kf = smoothstep( 0.3, 0.7, fract( r3k ) ), r3k0 = exp2( floor( r3k ) - 8.0 + step( 1.0, r3kf ) - r3dLe );\n' +
    '    vec2 r3e = vec2( r3k0 * exp2( r3dLe ), 1.0 ), r3ex = r3dx.xy * vec2( r3k0, 1.0 ), r3ey = r3dy.xy * vec2( r3k0, 1.0 );\n' +
    '    r3nz = R3G( r3dN, r3uz * r3e, r3ex, r3ey ).rgb; r3c = R3G( r3dC, r3uz * r3e, r3ex, r3ey ).rgb * 2.0; r3g = R3G( r3dC, r3q.xy * r3e + 0.41, r3ex * r3dM.x, r3ey * r3dM.x ).g * 2.0;\n' +
    '    if ( r3de > 0.0 ) { vec2 u = r3uz * r3e * 4.1 + 0.17, a = r3ex * 4.1, b = r3ey * 4.1; r3nz.rg += ( R3G( r3dN, u, a, b ).rg - 0.5 ) * r3de; r3c *= mix( vec3( 1.0 ), R3G( r3dC, u, a, b ).rgb * 2.0, r3de ); }\n' +
    '    if ( r3kf > 0.0 && r3kf < 1.0 ) {\n' +
    '      r3e.x *= 2.0; r3ex.x *= 2.0; r3ey.x *= 2.0;\n' +
    '      r3nz = mix( r3nz, R3G( r3dN, r3uz * r3e, r3ex, r3ey ).rgb, r3kf ); r3c = mix( r3c, R3G( r3dC, r3uz * r3e, r3ex, r3ey ).rgb * 2.0, r3kf ); r3g = mix( r3g, R3G( r3dC, r3q.xy * r3e + 0.41, r3ex * r3dM.x, r3ey * r3dM.x ).g * 2.0, r3kf );\n' +
    '    }\n' +
    '  } else {\n' +
    '    r3g = 1.0; r3c = vec3( 1.0 );\n' +
    '    if ( opacity < 2.5 ) r3c = ( texture2D( r3dC, r3ux ).rgb * r3w.x + texture2D( r3dC, r3uy ).rgb * r3w.y + texture2D( r3dC, r3uz ).rgb * r3w.z ) * 2.0;\n' +
    '    if ( r3nr > 0.0 ) {\n' +
    '      r3nx = texture2D( r3dN, r3ux ).rgb; r3ny = texture2D( r3dN, r3uy ).rgb; r3nz = texture2D( r3dN, r3uz ).rgb;\n' +
    '      r3g = mix( 1.0, ( texture2D( r3dC, r3q.zy + 0.19 ).g * r3w.x + texture2D( r3dC, r3q.xz + 0.63 ).g * r3w.y + texture2D( r3dC, r3q.xy + 0.41 ).g * r3w.z ) * 2.0, r3nr );\n' +
    '    }\n' +
    '    if ( r3de > 0.0 && opacity < 2.5 ) {\n' +
    '      vec3 a = r3dx * 4.1, b = r3dy * 4.1, c = vec3( 0.0 ); vec2 u;\n' +
    '      if ( r3w.x > 0.02 ) { u = r3ux * 4.1; r3nx.rg += ( R3G( r3dN, u, a.zy, b.zy ).rg - 0.5 ) * r3de; c += ( R3G( r3dC, u, a.zy, b.zy ).rgb * 2.0 - 1.0 ) * r3w.x; }\n' +
    '      if ( r3w.y > 0.02 ) { u = r3uy * 4.1; r3ny.rg += ( R3G( r3dN, u, a.xz, b.xz ).rg - 0.5 ) * r3de; c += ( R3G( r3dC, u, a.xz, b.xz ).rgb * 2.0 - 1.0 ) * r3w.y; }\n' +
    '      if ( r3w.z > 0.02 ) { u = r3uz * 4.1; r3nz.rg += ( R3G( r3dN, u, a.xy, b.xy ).rg - 0.5 ) * r3de; c += ( R3G( r3dC, u, a.xy, b.xy ).rgb * 2.0 - 1.0 ) * r3w.z; }\n' +
    '      r3c *= 1.0 + c * r3de;\n' +
    '    }\n' +
    '    #if __VERSION__ >= 300\n    if ( r3nr < 1.0 ) { vec3 r3m = vec3( 0.5, 0.5, textureLod( r3dN, vec2( 0.5 ), 10.0 ).b ); r3nx = mix( r3m, r3nx, r3nr ); r3ny = mix( r3m, r3ny, r3nr ); r3nz = mix( r3m, r3nz, r3nr ); }\n    #endif\n' +
    '  }\n' +
    '  float r3th = 1.0, r3so = 1.0;\n' +
    // tendon in a muscle: a simulator's own share of it, or the one from section 5, where strands of red run out into the white
    '  #ifdef R3D_MAP\n    r3dSo = 0.0;\n  #elif defined( R3D_SOFT )\n    r3dSo = R3D_SOFT;\n  #else\n    if ( vR3dS > 0.02 ) { r3dSo = smoothstep( 0.3, 0.6, vR3dS + ( r3g - 1.0 ) * 0.7 + ( r3c.g - 1.0 ) * 0.25 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.76, 0.70, 0.58 ), r3dSo ); }\n  #endif\n' +
    '  r3so = 1.0 - ( r3dLd > 0.5 ? 0.72 : 0.6 ) * r3dSo; roughnessFactor *= 1.0 - 0.3 * r3dSo;\n' +
    '  if ( r3dM.z > 0.0 ) {\n' +                        // how sharply the surface curves here, about 1 / radius of a tube, in 1 / cm
    '    vec3 r3nn = normalize( vR3dN ), r3ka = dFdx( r3nn ), r3kb = dFdy( r3nn ), r3pa = dFdx( vR3dP ), r3pb = dFdy( vR3dP );\n' +
    '    r3th = 1.0 - smoothstep( 0.6 / r3dM.z, 1.2 / r3dM.z, sqrt( ( dot( r3ka, r3ka ) + dot( r3kb, r3kb ) ) / ( dot( r3pa, r3pa ) + dot( r3pb, r3pb ) + 1e-9 ) ) );\n' +
    '  }\n' +
    F_COAT +
    // the trachea and bronchi (r3dR.x: the length of one ring and its gap, cm): rounded cartilage rings along the tube (vR3dP.y runs along
    // it), a sunken, pinker and duller soft wall between them, and a back wall (toward the spine, -z) that is all soft wall, as the rings
    // are open there. The relief is the slope of the ring's edge, added to the normal in F_NORMAL (r3dRg)
    '  if ( r3dR.x > 0.0 ) {\n' +
    '    float r3ru = vR3dP.y / r3dR.x, r3re = 0.2, r3rd = 0.02; r3ru += 0.05 * sin( 2.1 * vR3dP.x + 3.7 * floor( r3ru ) + 0.8 * vR3dP.z ); float r3rf = fract( r3ru );\n' +      // (no two rings quite alike)
    '    float r3rh = smoothstep( 0.0, r3re, r3rf ) * ( 1.0 - smoothstep( r3dR.y - r3re, r3dR.y, r3rf ) ), r3rf2 = fract( r3ru + r3rd );\n' +
    '    float r3rh2 = smoothstep( 0.0, r3re, r3rf2 ) * ( 1.0 - smoothstep( r3dR.y - r3re, r3dR.y, r3rf2 ) );\n' +
    '    float r3rc = 1.0 - smoothstep( 0.0, 0.07, r3rf ) * ( 1.0 - smoothstep( r3dR.y - 0.07, r3dR.y, r3rf ) );\n' +      // the soft wall itself, narrower than the rounded edges of the rings
    '    float r3bk = smoothstep( -0.15, -0.6, dot( normalize( vNormal ), normalize( ( viewMatrix * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz ) ) );\n' +
    '    float r3rs = 1.0 - smoothstep( 1.5, 4.0, fwidth( r3ru ) * 60.0 );\n' +      // from far away the rings are thinner than a point of the screen
    '    r3rh = mix( r3rh, 0.0, r3bk ); r3rh2 = mix( r3rh2, 0.0, r3bk ); r3dRm = max( r3rc, r3bk ); r3dRg = - ( r3rh2 - r3rh ) / r3rd * r3dR.z * r3rs / r3dR.x * 0.1;\n' +
    '    r3c *= mix( 1.0, 0.86, r3dRm * r3rs ); r3so *= 1.0 - 0.3 * r3dRm; roughnessFactor = mix( roughnessFactor, min( roughnessFactor + 0.3, 1.0 ), r3dRm );\n' +
    '  }\n' +
    '  r3c = mix( vec3( 1.0 ), r3c, r3dA.z * r3so * ( 0.4 + 0.6 * r3th ) ) * mix( 1.0, r3g, r3dM.y * r3so );\n' +
    '  if ( r3dS.w > 0.0 ) diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.03, 1.0, 0.95 ) * dot( diffuseColor.rgb, vec3( 0.25, 0.6, 0.15 ) ), r3dS.w * ( 1.0 - 0.8 * r3dRm ) );\n' +
    '  if ( r3dRm > 0.0 ) diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.95, 0.62, 0.58 ), r3dRm * r3dR.w );\n' +
    '  diffuseColor.rgb *= R3D_TONE( r3c );\n' +
    '  float r3o = r3nx.b * r3w.x + r3ny.b * r3w.y + r3nz.b * r3w.z;\n' +
    '  #ifdef R3D_VES\n  diffuseColor.rgb = mix( diffuseColor.rgb, r3vp, saturate( r3o * r3dA.w * r3so ) );\n  #else\n  diffuseColor.rgb = mix( diffuseColor.rgb, r3dB.rgb, saturate( r3o * r3dA.w * r3th * r3so ) );\n  #endif\n' +
    '  diffuseColor.rgb *= mix( vec3( 1.0 ), r3dG.rgb, saturate( vR3dR ) * r3so * ( 1.0 - 0.5 * r3dSo ) ) * ( 1.0 + r3dG.a * saturate( - vR3dR ) );\n' +       // grooves and ridges of a detailed shape
    '  roughnessFactor = clamp( roughnessFactor * ( 1.0 + r3dB.w * ( 1.0 - r3c.g ) * 3.0 ), 0.05, 1.0 );\n' +
    '  #ifdef R3D_MAP\n' +
    '  if ( r3dM.w < -0.5 ) {\n' +                       // an eyeball (r3hb: degrees off the direction of gaze). The iris lies a little behind the clear front, so it shifts with the view
    '    vec3 q = normalize( vR3dP ), v = normalize( vViewPosition ); float e = degrees( acos( clamp( q.y, -1.0, 1.0 ) ) );\n' +
    '    vec2 r3hv = vec2( - q.x, - q.z ) / max( length( q.xz ), 1e-4 ) * min( e / 60.0, 0.985 ), r3hp = vec2( - dot( v, normalize( vR3dT ) ), - dot( v, normalize( vR3dB ) ) );\n' +
    '    r3hv -= r3hp * ( 0.95 * max( q.y - 0.883, 0.0 ) / max( dot( v, normalize( vR3dA ) ), 0.35 ) );\n' +
    '    vec3 r3k = texture2D( r3dH, r3hv * 0.5 + 0.5 ).rgb; r3k *= r3k * ( 0.7 + 0.3 * r3k );\n' +
    '    diffuseColor.rgb = mix( r3k, diffuseColor.rgb * vec3( 0.72, 0.47, 0.40 ), smoothstep( 50.0, 72.0, e ) );\n' +
    '    diffuseColor.rgb *= 1.0 - r3dU.w * ( 0.62 * smoothstep( 0.10, 0.52, q.z ) + 0.25 * smoothstep( 0.45, 0.85, abs( q.x ) ) + 0.2 * smoothstep( -0.3, -0.6, q.z ) );\n' +      // in the shade of the lids
    '    roughnessFactor = 0.15;\n' +
    '  } else if ( vR3dP.y > 139.0 && r3dU.x > 0.5 ) {\n' +   // the head: what a face has in red and brown. All body simulators share one space, so the map is laid on by place
    '    vec2 r3hv = vec2( vR3dP.x, 149.0 - vR3dP.y ) / 16.0 + 0.5, r3hz = abs( r3hv - 0.5 );\n' +
    '    float r3hf = smoothstep( 7.0, 10.0, vR3dP.z ) * step( max( r3hz.x, r3hz.y ), 0.498 ), r3he = step( 0.5, vR3dS );\n' +      // r3he: the ears
    '    vec3 r3h = mix( vec3( 0.0, 0.5, 0.0 ), R3G( r3dH, r3hv * vec2( 0.5, 1.0 ), dFdx( vR3dP.xy ) / vec2( 32.0, -16.0 ), dFdy( vR3dP.xy ) / vec2( 32.0, -16.0 ) ).rgb, r3hf * ( 1.0 - r3he ) );\n' +
    '    float r3hw = 1.0; if ( r3dU.z > 1.5 ) { r3h.b *= max( step( 150.6, vR3dP.y ) * step( abs( vR3dP.x ), 5.2 ), step( abs( vR3dP.x ), 1.4 ) * step( 148.5, vR3dP.y ) ); r3hw = mix( 1.0, smoothstep( 151.9, 153.3, vR3dP.y ), smoothstep( 7.6, 8.4, vR3dP.z ) ); }\n' +      // a woman: no beard, no sideburns

    '    vec3 r3hd = normalize( vR3dP - vec3( 0.0, 156.0, 8.0 ) ); vec2 r3hs = vec2( r3hd.x, dot( r3hd.yz, vec2( 0.7684, 0.64 ) ) ) / ( 1.0001 + dot( r3hd.yz, vec2( 0.64, -0.7684 ) ) ) / 3.0;\n' +
    '    vec2 r3hx = vec2( 0.25, 0.5 ), r3hc = 0.5 + 0.5 * clamp( r3hs, -0.99, 0.99 ); float r3hh = R3G( r3dH, vec2( 0.5 + 0.5 * r3hc.x, r3hc.y ), dFdx( r3hs ) * r3hx, dFdy( r3hs ) * r3hx ).r * step( max( abs( r3hs.x ), abs( r3hs.y ) ), 0.98 ) * r3dU.y * ( 1.0 - r3he ) * smoothstep( 145.2, 147.0, vR3dP.y - ( r3dU.z > 1.5 ? 1.0 : 0.0 ) ) * r3hw;\n' +
    '    float r3hb = ( r3h.g * 2.0 - 1.0 ) + r3he * ( 0.30 + 0.35 * smoothstep( 7.0, 9.0, abs( vR3dP.x ) ) );\n' +
    '    diffuseColor.rgb *= exp2( r3hb * vec3( 0.03, -0.72, -0.60 ) );\n' +
    '    diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.60, 0.345, 0.43 ), r3h.r );\n' +
    '    diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.30, 0.31, 0.36 ), r3h.b );\n' +
    '    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.020, 0.0125, 0.0092 ), r3hh * 0.92 );\n' +
    '    roughnessFactor *= mix( 1.0, 0.62, r3h.r ); roughnessFactor = mix( roughnessFactor, 1.0, r3hh ); r3dHr = r3h.r - 0.62 * r3hh;\n' +
    '  }\n' +
    '  #ifdef R3D_BODY\n  if ( r3dU.x > 0.5 ) {\n' +
    '    if ( vR3dS > 1.5 ) {\n' +                        // a nail: pink bed, pale moon (x), free edge (y), darker where it runs under the skin
    '      vec3 b = mix( mix( mix( diffuse, vec3( 0.70, 0.30, 0.225 ), 0.6 ), vec3( 0.80, 0.55, 0.46 ), 0.65 * vR3dH.x ), vec3( 0.80, 0.66, 0.50 ), vR3dH.y );\n' +
    '      diffuseColor.rgb = b * mix( vec3( 1.0 ), vec3( 0.62, 0.40, 0.36 ), saturate( vR3dR ) ); roughnessFactor = 0.24;\n' +
    '    } else diffuseColor.rgb *= exp2( vR3dH.x * vec3( 0.03, -0.72, -0.60 ) - vR3dH.y * vec3( 0.42, 0.72, 1.0 ) );\n' +
    // the hands: the creases of the palm (distal, proximal, thenar, two at the wrist), the flexion creases of the fingers and the folds over the
    // knuckles. Both hands are alike (x mirrored). The palm's frame and the joints come from the model's own bones (tools/skin/head.py prints
    // them; the finger joints lie 1 cm and 0.7 cm under the knuckle spots of fine/head.bin; tools/skin/hands.py prints these lines): origin O at the middle of the palm, U toward the
    // middle finger, V toward the thumb, W out of the palm. A crease is a narrow groove: darker, and the surface tilts into it (r3dCg, in the
    // body's frame, is added to the relief in F_NORMAL). px is the size of a point in cm: a groove narrower than a point is widened and faded
    '    if ( vR3dS < 1.5 && vR3dP.y < 86.0 && vR3dP.y > 60.0 && abs( vR3dP.x ) > 18.0 ) {\n' +
    '      vec3 q = vec3( abs( vR3dP.x ), vR3dP.yz ), nb = normalize( vR3dN ); nb.x *= sign( vR3dP.x ); float px = max( length( dFdx( vR3dP ) ), length( dFdy( vR3dP ) ) ), dk = 0.0; vec3 gr = vec3( 0.0 );\n' +
    '      const vec3 r3hO = vec3( 25.970, 77.780, 13.380 ), r3hU = vec3( 0.124, -0.987, -0.099 ), r3hV = vec3( 0.992, 0.124, 0.001 ), r3hW = vec3( 0.011, -0.099, 0.995 );\n' +
    '      vec3 o = q - r3hO; float a = dot( o, r3hU ), b = dot( o, r3hV ), wp = smoothstep( 0.05, 0.4, dot( nb, r3hW ) ) * smoothstep( 4.6, 4.0, a );\n' +
    '      if ( wp > 0.001 ) {\n' +
    '        r3hC( a, b, r3hU, r3hV, vec3( 3.6, 0.22, -0.06 ), vec2( -5.2, 1.5 ), vec2( 0.3, 0.7 ), 0.035, 0.022, 0.30, wp, px, dk, gr );\n' +      // distal palmar crease: from the ulnar edge to between the index and middle fingers
    '        r3hC( a, b, r3hU, r3hV, vec3( 1.5, 0.5, 0.02 ), vec2( -3.0, 4.2 ), vec2( 0.9, 0.3 ), 0.035, 0.022, 0.30, wp, px, dk, gr );\n' +       // proximal palmar crease: from the radial edge, fading out toward the ulnar side
    '        r3hC( b, a, r3hV, r3hU, vec3( 1.338, 0.492, 0.058 ), vec2( -3.9, 3.4 ), vec2( 0.8, 0.8 ), 0.04, 0.022, 0.28, wp, px, dk, gr );\n' +      // thenar crease: around the ball of the thumb, from the wrist up to the proximal crease
    '        r3hC( a, b, r3hU, r3hV, vec3( -3.9, 0.0, -0.02 ), vec2( -2.9, 2.9 ), vec2( 0.6, 0.6 ), 0.035, 0.016, 0.20, wp, px, dk, gr );\n' +      // wrist creases
    '        r3hC( a, b, r3hU, r3hV, vec3( -4.9, 0.0, -0.02 ), vec2( -2.7, 2.7 ), vec2( 0.8, 0.8 ), 0.035, 0.012, 0.14, wp, px, dk, gr );\n' +
    '      }\n' +
    '      r3hJ( q, nb, vec3( 28.429, 72.784, 13.655 ), vec3( 0.314, -0.807, 0.500 ), vec3( -0.211, 0.454, 0.865 ), 1.60, vec2( 1.7, 9.0 ), 0.3, px, dk, gr );\n' +
    '      r3hJ( q, nb, vec3( 29.472, 69.754, 15.017 ), vec3( 0.281, -0.628, 0.726 ), vec3( -0.341, 0.642, 0.687 ), 1.60, vec2( -0.2, 0.2 ), 0.6, px, dk, gr );\n' +
    '      r3hJ( q, nb, vec3( 29.987, 68.840, 17.064 ), vec3( 0.224, -0.397, 0.890 ), vec3( -0.525, 0.720, 0.453 ), 1.44, vec2( 0.0, 0.32 ), 0.35, px, dk, gr );\n' +
    '      r3hJ( q, nb, vec3( 26.505, 73.085, 13.659 ), vec3( 0.157, -0.793, 0.588 ), vec3( -0.125, 0.575, 0.809 ), 1.60, vec2( 1.7, 9.0 ), 0.3, px, dk, gr );\n' +
    '      r3hJ( q, nb, vec3( 27.213, 69.657, 15.768 ), vec3( 0.121, -0.669, 0.733 ), vec3( -0.141, 0.719, 0.680 ), 1.60, vec2( -0.2, 0.2 ), 0.6, px, dk, gr );\n' +
    '      r3hJ( q, nb, vec3( 27.405, 68.409, 17.809 ), vec3( 0.080, -0.520, 0.850 ), vec3( -0.139, 0.839, 0.526 ), 1.44, vec2( 0.0, 0.32 ), 0.35, px, dk, gr );\n' +
    '      r3hJ( q, nb, vec3( 24.423, 73.416, 13.793 ), vec3( 0.084, -0.818, 0.569 ), vec3( -0.057, 0.566, 0.823 ), 1.50, vec2( 1.7, 9.0 ), 0.3, px, dk, gr );\n' +
    '      r3hJ( q, nb, vec3( 24.772, 70.179, 15.551 ), vec3( 0.061, -0.633, 0.771 ), vec3( -0.072, 0.768, 0.636 ), 1.50, vec2( -0.2, 0.2 ), 0.6, px, dk, gr );\n' +
    '      r3hJ( q, nb, vec3( 24.848, 69.278, 17.612 ), vec3( 0.034, -0.401, 0.916 ), vec3( -0.069, 0.913, 0.402 ), 1.35, vec2( 0.0, 0.32 ), 0.35, px, dk, gr );\n' +
    '      r3hJ( q, nb, vec3( 22.984, 74.283, 13.802 ), vec3( -0.114, -0.804, 0.583 ), vec3( 0.114, 0.573, 0.812 ), 1.35, vec2( 1.7, 9.0 ), 0.3, px, dk, gr );\n' +
    '      r3hJ( q, nb, vec3( 22.638, 71.589, 15.319 ), vec3( -0.108, -0.681, 0.724 ), vec3( 0.155, 0.708, 0.689 ), 1.35, vec2( -0.2, 0.2 ), 0.6, px, dk, gr );\n' +
    '      r3hJ( q, nb, vec3( 22.452, 70.574, 16.915 ), vec3( -0.098, -0.534, 0.840 ), vec3( 0.211, 0.813, 0.542 ), 1.22, vec2( 0.0, 0.32 ), 0.35, px, dk, gr );\n' +
    '      r3hJ( q, nb, vec3( 30.494, 77.680, 14.650 ), vec3( 0.210, -0.900, 0.381 ), vec3( -0.866, 0.010, 0.500 ), 2.0, vec2( 0.5, 9.0 ), 0.3, px, dk, gr );\n' +
    '      r3hJ( q, nb, vec3( 31.354, 75.128, 15.493 ), vec3( -0.050, -0.760, 0.648 ), vec3( -0.923, 0.283, 0.261 ), 1.8, vec2( -0.15, 0.15 ), 0.8, px, dk, gr );\n' +
    '      diffuseColor.rgb *= 1.0 - min( dk, 0.6 ); r3dCg = vec3( gr.x * sign( vR3dP.x ), gr.yz );\n' +
    '    }\n' +
    '    float a = length( vec3( abs( vR3dP.x ) - 10.72, vR3dP.y - 122.5, ( vR3dP.z - 21.4 ) * 0.8 ) ) + ( r3g - 1.0 ) * 1.5; diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.66, 0.43, 0.41 ), smoothstep( 1.42, 1.12, a ) * ( 0.8 + 0.2 * smoothstep( 0.6, 0.4, a ) ) );\n' +
    '  }\n  #endif\n' +
    '  #endif\n' +
    '}\n#ifdef R3D_NOT\nif ( R3D_NOT ) { diffuseColor.rgb = r3dC0; roughnessFactor = r3dR0; r3dOn = 0.0; r3dHr = 0.0; }\n#endif\n';
  // relief: the three projected slopes are turned into one change of the surface direction, in view space
  var F_NORMAL = '\nr3dNs = normal; r3dNf = normal;\n' +
    'if ( r3dOn > 0.5 ) {\n' +
    '  if ( r3dM.w < -0.5 ) { vec3 q = normalize( vR3dP ); normal = normalize( vR3dT * q.x + vR3dA * q.y + vR3dB * q.z ); r3dNs = normal; }\n' +      // the eyeball is a ball
    '  vec2 r3tx = r3nx.rg * 2.0 - 1.0, r3ty = r3ny.rg * 2.0 - 1.0, r3tz = r3nz.rg * 2.0 - 1.0;\n' +
    '  vec3 r3d = vec3( 0.0, r3tx.y, r3tx.x ) * r3w.x + vec3( r3ty.x, 0.0, r3ty.y ) * r3w.y + vec3( r3tz.x, r3tz.y, 0.0 ) * r3w.z;\n' +
    '  r3d.y += r3dRg / max( r3dA.y, 0.05 );\n' +      // the edges of the rings of an airway
    '  float r3s = r3dA.y * r3dFd;\n  #ifdef R3D_BODY\n  if ( vR3dS > 1.5 ) r3s = 0.0;\n  #endif\n' +
    '  r3s *= 1.0 - ( r3dLd > 0.5 ? 0.55 : 0.35 ) * r3dSo;\n' +
    '  #ifdef DOUBLE_SIDED\n    r3s *= gl_FrontFacing ? 1.0 : -1.0;\n  #endif\n' +
    '  #ifdef FLIP_SIDED\n    r3s = -r3s;\n  #endif\n' +
    '  vec3 r3v = ( normalize( r3dTt ) * r3d.x + normalize( r3dTa ) * r3d.y + normalize( r3dTb ) * r3d.z ) * r3s;\n' +
    '  #ifdef R3D_BODY\n  r3v += normalize( r3dTt ) * r3dCg.x + normalize( r3dTa ) * r3dCg.y + normalize( r3dTb ) * r3dCg.z;\n  #endif\n' +      // the creases of the hands (above)
    // a wall of living tissue is never quite round: the light runs over it in broken streaks instead of one straight line
    '  #if defined( R3D_VES ) && defined( R3D_NZ )\n  { vec3 q = vR3dP * vec3( 1.0, 0.5, 1.0 ), u = ( texture( r3dNz, q * 0.034 + 0.13 ).yzw - 0.5 ) * 0.50 + ( texture( r3dNz, q * 0.098 + 0.41 ).yzw - 0.5 ) * 0.36 + ( texture( r3dNz, q * 0.31 + 0.77 ).yzw - 0.5 ) * 0.20 * r3dFd;\n' +
    '    r3v += normalize( r3dTt ) * u.x + normalize( r3dTa ) * u.y + normalize( r3dTb ) * u.z; }\n  #endif\n' +
    '  normal = normalize( r3dNs + r3v ); r3dNf = normalize( r3dNs + r3v * 0.55 );\n  #ifdef R3D_WET\n  r3dNf = R3D_WET( r3dNf );\n  #endif\n' +      // a simulator with an uneven wet skin (heart)
    '  vec3 r3gx = dFdx( r3dNs ), r3gy = dFdy( r3dNs ); r3dVar = min( dot( r3gx, r3gx ) + dot( r3gy, r3gy ) + 0.2 * r3dFs * r3s * r3s, 0.6 );\n' +      // (taken from the smooth surface: of the relief itself it would come out in blocks of 2 x 2 points)
    '  roughnessFactor = min( 1.0, sqrt( roughnessFactor * roughnessFactor + min( r3dVar * 0.5, 0.25 ) ) );\n' +
    '}\n';
  // wet film: reflections of the two lamps, strongest at a glancing angle
  var F_FILM = '\nif ( r3dOn > 0.5 ) {\n' +
    '  vec3 r3e = isOrthographic ? vec3( 0.0, 0.0, 1.0 ) : normalize( vViewPosition );\n' +
    '  float r3k = 1.0 - saturate( dot( r3dNf, r3e ) ); float r3k2 = r3k * r3k;\n' +
    '  float r3lk = 1.0 / ( r3dF.y * r3dF.y ), r3lw = 1.0 / ( 1.0 / r3lk + r3dVar * 0.6 );\n' +
    '  reflectedLight.indirectSpecular += r3dLamp( reflect( - r3e, r3dNf ), r3lw, r3lw / r3lk ) * ( ( 0.04 + 0.96 * r3k2 * r3k2 * r3k ) * r3dF.x * ( 1.0 + 1.6 * r3dHr ) );\n' +
    '}\n';
  // the window in a solid part where an organ lies behind it (section 8). An opacity of 2 says: the solid share of the part,
  // an opacity of 3: its glass share, which are the points with an organ right behind them. An opacity of 4 is the solid share
  // once more, drawn first and only for its depth: then the costly surface is worked out for the front of a rib cage or a
  // skull alone, not for every bone behind it
  var A_OUT = '#include <opaque_fragment>', A_OUT0 = '#include <output_fragment>', T_OUT = '\ndiffuseColor.a *= vR3dW;\n';
  var W_DECL = '\nuniform highp sampler2D r3dW;\nuniform vec4 r3dWp;\nfloat r3dWin = 0.0;\n';
  var WTAPS = TOUCH ? 10 : 16, W_MAIN = '\nif ( opacity > 1.5 ) {\n' +
    '  vec2 r3wu = gl_FragCoord.xy * r3dWp.xy; float r3wz = gl_FragCoord.z, r3wd = texture2D( r3dW, r3wu ).x;\n' +
    '  if ( ( opacity > 2.5 && opacity < 3.5 ) != ( r3wd > r3wz && r3wd < 0.999999 ) ) discard;\n' +
    '  if ( opacity > 3.5 ) { gl_FragColor = vec4( 0.0 ); return; }\n' +
    '  float r3ws = 0.0, r3wk = 0.001, r3wn = opacity > 2.5 ? 1.0 : 0.0, r3wm = 1.0;\n' +
    '  for ( int i = 0; i < ' + WTAPS + '; i ++ ) {\n' +
    '    float a = ( float( i ) + 0.5 ) / r3dWp.w, th = float( i ) * 2.39996, k = 1.0 - 0.7 * a; if ( a > 1.0 ) break;\n' +
    '    float t = texture2D( r3dW, r3wu + vec2( cos( th ), sin( th ) ) * ( sqrt( a ) * r3dWp.z ) * r3dWp.xy ).x;\n' +
    '    if ( t > r3wz ) { float b = t < 0.999999 ? 1.0 : 0.0; r3wk += k; r3ws += b * k; if ( a < 0.3 ) { r3wn += b; r3wm += 1.0; } }\n' +      // where the organ comes through to the front it has no say

    '  }\n' +
    '  r3dWin = max( 0.3 * smoothstep( 0.02, 0.4, r3ws / r3wk ), smoothstep( 0.08, 0.92, r3wn / r3wm ) );\n' +      // clear over the organ, half clear just around it
    '}\n';
  var W_OUT = '\nif ( opacity > 1.5 ) {\n' +
    '  float r3wr = 1.0 - abs( dot( r3dNs, normalize( vViewPosition ) ) );\n' +
    '  diffuseColor.a = mix( 1.0, min( 0.14 + 0.75 * r3wr * r3wr, 1.0 ), r3dWin );\n' +
    '}\n';
  var hookCache = null;
  function lightHook() {                   // soaked-in light, added to three's own direct light function (its form differs by version)
    if (hookCache !== null) return hookCache;
    var src = T.ShaderChunk.lights_physical_pars_fragment || '', m = src.match(/void RE_Direct_Physical\(([^)]*)\)/);
    if (!m) return (hookCache = '');
    var args = m[1], old = /GeometricContext/.test(args);
    var call = args.split(',').map(function (a) { return a.trim().split(/\s+/).pop(); }).join(', ');
    var lam = /BRDF_Lambert\s*\(/.test(src) ? 'BRDF_Lambert' : 'BRDF_Diffuse_Lambert';
    hookCache = '\nvoid RE_Direct_R3d( ' + args + ' ) {\n  RE_Direct_Physical( ' + call + ' );\n' +
      '  float r3n = dot( r3dNs, directLight.direction );\n' +
      '  float r3k = saturate( ( r3n + r3dF.z ) / ( 1.0 + r3dF.z ) ) - saturate( r3n );\n' +
      '  vec3 r3i = directLight.color * ( r3k * r3dF.w * r3dOn );\n' +
      (old ? '  #ifndef PHYSICALLY_CORRECT_LIGHTS\n    r3i *= PI;\n  #endif\n' : '') +
      '  reflectedLight.directDiffuse += r3i * mix( r3dS.rgb, vec3( 1.0, 0.76, 0.55 ), r3dSo ) * ' + lam + '( material.diffuseColor );\n}\n' +
      '#undef RE_Direct\n#define RE_Direct RE_Direct_R3d\n';
    return hookCache;
  }
  var A_COMMON = '#include <common>', A_COLOR = '#include <metalnessmap_fragment>', A_NORMAL = '#include <clearcoat_normal_fragment_begin>',
    A_LIGHT = '#include <lights_physical_pars_fragment>', A_FILM = '#include <aomap_fragment>', RE_MAIN = /void\s+main\s*\(\s*\)\s*\{/;
  // Quick noise. The simulators mix their own speckle into many surfaces: each lookup of that noise works out 8 random numbers, up to
  // 24 lookups for every point of the picture. The same kind of noise comes from one look into a small 3D picture full of random
  // numbers (32 x 32 x 32, blended by the graphics card). A simulator can read the picture itself inside #ifdef R3D_NZ: r3dNz.
  var NZ = {value: null}, RE_NZ = /float\s+(\w+)\s*\(\s*vec3\s+(\w+)\s*\)\s*\{\s*vec3\s+i\s*=\s*floor\(\s*\2\s*\)\s*,\s*f\s*=\s*fract\(\s*\2\s*\)\s*;\s*f\s*=\s*f\s*\*\s*f\s*\*\s*\(\s*3\.0?\s*-\s*2\.0?\s*\*\s*f\s*\)\s*;\s*return\s+mix\(\s*mix\(\s*mix\([^;{}]*;\s*\}/g;
  function noiseBox() {
    var n = 32, a = new Uint8Array(n * n * n * 4), i, s = 40503, C = T.Data3DTexture || T.DataTexture3D;
    for (i = 0; i < a.length; i++) { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; a[i] = (s >> 16) & 255; }
    var t = new C(a, n, n, n); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter;
    t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
  }
  function noise(r) {                                    // the picture, for a shader that a simulator writes itself (Real3D.noise); null where there is none
    if (!ON || /[?&]nz=0/.test(Q) || !T || !(T.Data3DTexture || T.DataTexture3D) || !(r && r.capabilities && r.capabilities.isWebGL2)) return null;
    if (!NZ.value) NZ.value = noiseBox(); return NZ;
  }
  function quick(sh, r, on) {                            // on: the tissue surface comes with it, so a part of the shader under #ifndef R3D_TONE is out
    var fs = sh.fragmentShader, at, n = 0;
    if (typeof fs !== 'string' || !noise(r)) return;
    at = fs.indexOf(A_COMMON); if (at < 0 || fs.indexOf('r3dNz;') >= 0) return;
    fs = fs.replace(RE_NZ, function (x, name, p, pos) { if (pos < at || !(on ? /#ifndef R3D_TONE[^#]*dFdx\(\s*hgt/ : /$^/).test(fs) && /dFdx\(\s*hgt/.test(fs)) return x; n++; return 'float ' + name + '( vec3 p ) { vec3 i = floor( p ), f = p - i; return texture( r3dNz, ( i + f * f * ( 3.0 - 2.0 * f ) + 0.5 ) * 0.03125 ).x; }'; });
    if (!n && fs.indexOf('R3D_NZ') < 0) return;
    sh.uniforms.r3dNz = NZ; sh.fragmentShader = fs.replace(A_COMMON, A_COMMON + '\n#define R3D_NZ 1\nuniform highp sampler3D r3dNz;\n');
  }
  function inject(sh, s, m) {
    var vs = sh.vertexShader, fs = sh.fragmentShader;
    if (typeof vs !== 'string' || typeof fs !== 'string' || fs.indexOf('r3dOpq') >= 0) return;
    s.alpha = /diffuseColor\.a\s*[*\/+\-]?=(?!=)|gl_FragColor\.a\b|\bdiscard\b/.test(fs); s.known = true;
    if (fs.indexOf(A_COMMON) < 0) return;
    // a see-through capable part keeps writing its own opacity, so it can be faded later without a new shader
    fs = fs.replace(A_COMMON, A_COMMON + '\n#define r3dOpq 1\n' + (s.alpha ? '' : '#ifdef OPAQUE\n#undef OPAQUE\n#endif\n'));
    s.drawn = false;
    if (look() && s.K && T && RE_MAIN.test(vs) && vs.indexOf(A_COMMON) >= 0 && fs.indexOf(A_COLOR) >= 0 && fs.indexOf(A_NORMAL) >= 0 && fs.indexOf(A_FILM) >= 0) {
      var K = s.K, u = sh.uniforms;
      if (K.d.ves && NZ.value) u.r3dNz = NZ;
      if (K.uH) { u.r3dH = K.uH; u.r3dU = K.uU; } if (K.uP) { u.r3dSp = K.uP; u.r3dSq = K.uQ; }
      u.r3dC = K.uC; u.r3dN = K.uN; u.r3dA = K.uA; u.r3dB = K.uB; u.r3dF = K.uF; u.r3dS = K.uS; u.r3dM = K.uM; u.r3dR = K.uR; u.r3dG = K.uG; u.r3dV = K.uV; u.r3dD = K.uD; u.r3dTh = K.uT; u.r3dPx = PXU;
      vs = vs.replace(A_COMMON, A_COMMON + (K.uP ? '\n#define R3D_BODY 1' : '') + (K.d.ves ? '\n#define R3D_VES 1' : '') + V_DECL).replace(RE_MAIN, function (x) { return x + V_MAIN; }).replace(A_VIEW, V_BACK); u.r3dBk = K.key === 'skin' ? NONE : BACK;
      fs = fs.replace('#define r3dOpq 1\n', '#define r3dOpq 1\n' + (K.uH ? '#define R3D_MAP 1\n' : '') + (K.uP ? '#define R3D_BODY 1\n' : '') + (K.d.ves ? '#define R3D_VES 1\n#define R3S( r, g, b ) ' + (GAMMA ? 'vec3( r, g, b )' : 'pow( vec3( r, g, b ), vec3( 2.2 ) )') + '\n' + (fs.indexOf('r3dNz;') < 0 && NZ.value ? '#define R3D_NZ 1\nuniform highp sampler3D r3dNz;\n' : '') : '') + '#undef USE_CLEARCOAT\n#undef USE_SHEEN\n#define R3D_TONE( c ) ' + (GAMMA ? '( c )' : '( ( c ) * ( c ) )') + '\n' + F_DECL)
        .replace(A_COLOR, F_COLOR + A_COLOR).replace(A_NORMAL, F_NORMAL + A_NORMAL).replace(A_FILM, F_FILM + A_FILM);
      fs = fs.replace(/vec4 diffuseColor = vec4\(\s*diffuse,\s*opacity\s*\);/, 'vec4 diffuseColor = vec4( vR3dK.x < -0.5 ? diffuse : vR3dK * vR3dK, opacity );');
      var hk = lightHook(); if (hk && fs.indexOf(A_LIGHT) >= 0) fs = fs.replace(A_LIGHT, A_LIGHT + hk);
      fs = fs.replace(fs.indexOf(A_OUT) >= 0 ? A_OUT : A_OUT0, function (x) { return T_OUT + x; });
      sh.vertexShader = vs; s.drawn = true;
    } else if (!look() && !BU.off && RE_MAIN.test(vs) && vs.indexOf(A_COMMON) >= 0) {      // light mode: only the color that a bundle (section 9) carries on its points
      sh.vertexShader = vs.replace(A_COMMON, A_COMMON + '\nattribute vec4 r3dK;\nvarying vec3 vR3dK;\n').replace(RE_MAIN, function (x) { return x + '\nvR3dK = r3dK.a < 0.5 ? r3dK.rgb : vec3( -1.0 );\n'; });
      fs = fs.replace(A_COMMON, A_COMMON + '\nvarying vec3 vR3dK;\n').replace(/vec4 diffuseColor = vec4\(\s*diffuse,\s*opacity\s*\);/, 'vec4 diffuseColor = vec4( vR3dK.x < -0.5 ? diffuse : vR3dK * vR3dK, opacity );');
      if (s.K && s.K.d.ves && /varying vec3 vViewPosition;/.test(fs) && fs.indexOf('<normal_pars_fragment>') >= 0) fs = fs.replace(A_TINT, A_TINT + (GAMMA ? '\n#define R3D_GAMMA 1' : '') + F_PALE);      // and a vessel the color of its wall
    }
    if (s.drawn && WIN && WIN[s.K.key] !== undefined && fs.indexOf(A_OUT) >= 0) {
      sh.uniforms.r3dW = winU.d; sh.uniforms.r3dWp = winU.p;
      fs = fs.replace(A_COMMON, A_COMMON + W_DECL).replace(RE_MAIN, function (x) { return x + W_MAIN; }).replace(A_OUT, W_OUT + A_OUT);
    }
    sh.fragmentShader = fs;
  }
  var GAMMA = false;                                   // true when a simulator works in display colors (the brain's older build)

  // ---------------------------------------------------------------- 4. taking a material, and giving it back
  function take(o, m) {
    if (!m || !m.isMeshStandardMaterial || m.isShaderMaterial) return null;
    if (m.map || m.alphaMap || m.wireframe || m.transmission > 0 || (m.blending !== undefined && m.blending !== 1) || m.depthTest === false) return null;
    if (o.isInstancedMesh || o.isSkinnedMesh) return null;
    if (o.userData && o.userData.ghost || o.name === 'device overlay') return null;   // drawn on top on purpose (heart devices)
    // what the simulator itself gave this material, under the older speckle from anat3d.js if that is on
    var b = m.userData && m.userData.x3b, bumped = !!(b && typeof b.ob === 'function');
    var f = bumped ? b.ob : m.onBeforeCompile, ck = bumped ? (b.hadKey ? b.ok : null) : own(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
    if (f && f.__r3d) {                                // a copy that was handed our hook: same tissue, same shader
      if (bumped) unbump(m);
      var s0 = f.__r3d; m.customProgramCacheKey = s0.kf; s0.K && s0.K.n++; return {K: s0.K, shared: f, known: s0.known, alpha: s0.alpha};
    }
    if (ck && ck.__r3d) {                              // a copy that was handed our shader name and calls our hook from inside its own
      if (bumped) unbump(m);                           // (a selected part, a part with its own motion): it already gets the surface
      var s1 = ck.__r3d; s1.K && s1.K.n++; return {K: s1.K, shared: m.onBeforeCompile, known: false, alpha: false};   // through that hook
    }
    var key = kindOf(o, m); if (!key) return null;
    unbump(m);                                         // the older speckle from anat3d.js steps aside
    var s = {K: tissue(key), known: false, alpha: false, drawn: false}, busy = false; onDraw(o, s.K);
    s.orig = m.onBeforeCompile; s.hadKey = own(m, 'customProgramCacheKey'); s.keyFn = s.hadKey ? m.customProgramCacheKey : null;
    var w = function (sh, r) { s.orig.call(this, sh, r); if (ON) { try { noise(r); quick(sh, r, look() && !!s.K); inject(sh, s, this); } catch (e) { fail(e); } } };
    w.__r3d = s;
    // The shader's name. It never asks the material it sits on: a copy may carry this name together with another hook, and
    // the two would then ask each other forever ("Maximum call stack size exceeded" on every picture).
    w.toString = function () {
      if (busy) return String(s.orig); busy = true;    // asked from inside its own answer (a name that reads the hook): the hook underneath
      try { return (s.keyFn ? s.keyFn.call(m) : String(s.orig)) + '|' + (ON ? TAG + (GEN || '') + (look() ? 'L' : 'S') + (GAMMA ? 'g' : '') + (s.K && s.K.uH ? s.K.uP ? 'b' : 'm' : '') + (s.K && s.K.d.ves ? 'v' : '') + (s.K && WIN && WIN[s.K.key] !== undefined ? 'w' : '') : ''); }
      finally { busy = false; }
    };
    s.kf = function () { return w.toString(); }; s.kf.__r3d = s;
    m.onBeforeCompile = w; m.customProgramCacheKey = s.kf;
    s.K.n++; m.needsUpdate = true; if (/^(nerve|vessel|tendon|gut|node)$/.test(key)) thinly(m);
    return s;
  }
  // a solid part has no see-through: a widened line covers only a share of the 4 samples in each point of the picture
  function thinly(m) { Object.defineProperty(m, 'alphaToCoverage', {get: function () { return this.transparent !== true && !(this.opacity > 1.5) && PXU.value !== 0; }, set: function () {}, configurable: true, enumerable: true}); }
  function unbump(m) {
    var b = m.userData && m.userData.x3b; if (!b || typeof b.ob !== 'function') return false;
    m.onBeforeCompile = b.ob; if (b.hadKey && typeof b.ok === 'function') m.customProgramCacheKey = b.ok; else delete m.customProgramCacheKey;
    delete m.userData.x3b; m.needsUpdate = true; return true;
  }
  function giveBack(m) {
    var s = m.__r3d; if (!s) return;
    if (!s.shared) {
      m.onBeforeCompile = s.orig; if (s.hadKey) m.customProgramCacheKey = s.keyFn; else delete m.customProgramCacheKey;
    }
    delete m.__r3d; m.needsUpdate = true; if (own(m, 'alphaToCoverage') && Object.getOwnPropertyDescriptor(m, 'alphaToCoverage').get) Object.defineProperty(m, 'alphaToCoverage', {value: false, writable: true, configurable: true, enumerable: true});
  }

  // ---------------------------------------------------------------- 5. fiber direction of each belly
  // Muscle, tendon and nerve have fibers along their length. Every connected piece of a mesh gets its own fiber course:
  // - a long piece (most muscles, all tendons and nerves) is followed from end to end: rings of equal distance from one tip
  //   give a center line that bends and forks with it, and the fibers run along that line and draw together where it narrows
  // - a broad piece gets one direction, the way it is longest
  // - the broad and ring-shaped muscles are known by name (FIBERS); a simulator can say more in geometry.userData.fiber:
  //   {dir: [x, y, z]} straight; {tip: [x, y, z]} a fan from the end of the part that lies in this direction; {from: [x, y, z]}
  //   a fan from a point; {trunk: pitch} around the trunk, rising by pitch degrees toward the back (above 0: down and forward);
  //   {around: 1} in rings about the middle of the part (axis 0 = x, 1 = y, 2 = z); {dome: 1} from the top down its sides
  // Result: r3dAx = fiber direction, its fourth value tells the shader what it holds (1 nothing, 0 straight, below 0 the
  // place along and across the fibers is in r3dQ, and which axis the frame was built from).
  // The detailed shapes of section 11 bring their own (tools/fine/fibers.py laid the fibers along the bundles that the
  // original scans show; these courses here are 6 to 28 degrees off them): a fourth value of 0.2 to 0.8 says how deep the
  // point lies (0.2 on a ridge, 0.8 down in a groove), the length of the direction how close the fibers are, and r3dQ holds
  // the place across, the place along (cm) and on which side the frame turns. Bones, gut and skin bring only the depth.
  var FIBERS = [                          // dir and tip are for the right side (negative x) and are turned over for the left
    [/external oblique|external intercostal/, {trunk: 48}], [/internal oblique/, {trunk: -42}], [/(internal|innermost) intercostal/, {trunk: -48}],
    [/transversus abdominis/, {trunk: 0}], [/transversus thoracis/, {trunk: -55}], [/serratus anterior/, {trunk: 18}], [/diaphragm/, {dome: 1}],
    [/deltoid/, {tip: [0, -1, 0]}], [/pectoralis major/, {tip: [-1, 0.2, 0]}], [/pectoralis minor/, {tip: [-0.6, 1, 0]}], [/latissimus/, {tip: [-0.8, 1, 0.3]}],
    [/descending part of trapezius/, {tip: [-1, -0.4, 0]}], [/transverse part of trapezius/, {dir: [-1, -0.08, 0.35]}], [/ascending part of trapezius/, {tip: [-0.5, 1, 0]}],
    [/(supra|infra)spinatus|subscapularis/, {tip: [-1, 0.35, 0.3]}], [/rhomboid/, {dir: [-1, -0.7, 0]}],
    [/serratus posterior superior/, {dir: [-1, -0.75, 0]}], [/serratus posterior inferior/, {dir: [-1, 0.5, 0.1]}],
    [/gluteus maximus/, {dir: [-0.78, -0.62, 0.05]}], [/gluteus (medius|minimus)/, {tip: [-0.5, -1, 0]}], [/iliacus/, {tip: [0, -1, 0]}],
    [/adductor magnus/, {tip: [0.6, 1, 0]}], [/obturator externus/, {tip: [-1, 0, 0]}], [/quadratus femoris|pronator quadratus/, {dir: [1, 0, 0.15]}],
    [/quadratus lumborum|platysma|frontalis|occipitalis/, {dir: [0, 1, 0.05]}], [/masseter/, {dir: [0, 1, 0.35]}], [/temporalis/, {tip: [0, -1, 0.25]}],
    [/mylohyoid/, {dir: [1, -0.25, -0.2]}], [/buccinator/, {dir: [0.4, 0, 1]}], [/orbicularis/, {around: 2}], [/anal sphincter/, {around: 1}]
  ];
  var TRUNK = [0, 0, SIM === 'lungs' ? -4.6 : 6];          // the upright axis of the trunk in the simulator's own space
  function hint(name) {
    var nm = clean(name || '').replace(/\b(right|left)\b ?/g, ''), i, k, r = null;
    for (i = 0; i < FIBERS.length; i++) if (FIBERS[i][0].test(nm)) { r = {side: 1}; for (k in FIBERS[i][1]) r[k] = FIBERS[i][1][k]; break; }
    return r;
  }
  // White tendons for the muscles of the simulators that have none of their own: fine/<sim>.ten (made by tools/fine/build.mjs) holds
  // the share of tendon at every point of a muscle's light shape. It is fetched right away, so that it is there with the muscles.
  var TEN = {on: /^(digestive|renal|endocrine|reproductive|lungs)$/.test(SIM) && look() && typeof DecompressionStream !== 'undefined' && !!W.fetch, map: null, wait: []};
  if (TEN.on) fetch(BASE + 'fine/' + SIM + '.ten?v=' + TENV).then(function (r) { if (!r.ok) throw 0; return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then(function (b) {
    var u = new Uint32Array(b, 0, b.byteLength >> 2), f = new Float32Array(b, 0, b.byteLength >> 2), n = u[0], o = 4 + n * 20, i, k; TEN.map = {};
    for (i = 0; i < n; i++) { k = u[1 + i * 5] + '/' + u[2 + i * 5]; (TEN.map[k] = TEN.map[k] || []).push({lo: [f[3 + i * 5], f[4 + i * 5], f[5 + i * 5]], w: new Uint8Array(b, o, u[1 + i * 5])}); o += u[1 + i * 5]; }
    TEN.wait.forEach(tendon); TEN.wait = []; dirty = true; poke();
  }).catch(function () { TEN.on = false; TEN.wait = []; });
  function tendon(g) {
    if (!TEN.on) return; if (!TEN.map) { TEN.wait.push(g); return; } var P = g.attributes.position, L = TEN.map[P.count + '/' + (g.index ? g.index.count / 3 : 0)], b, best = null;
    if (L) { if (!g.boundingBox) g.computeBoundingBox(); b = g.boundingBox.min; L.forEach(function (x) { if (Math.abs(b.x - x.lo[0]) + Math.abs(b.y - x.lo[1]) + Math.abs(b.z - x.lo[2]) < 0.05) best = x; }); }
    g.setAttribute('r3dT', new T.BufferAttribute(best ? best.w : new Uint8Array(P.count), 1, true));
  }
  var axQueue = [], axBusy = false;
  function wantAxis(g, name, kind) {                     // kind 'rad': only how thick the tube is (vessels)
    if (g.__r3dAx || !g.attributes || !g.attributes.position) return; g.__r3dAx = kind === 'rad' ? 3 : kind === 'muscle' ? 2 : 1;
    if (kind === 'muscle') tendon(g);
    if (kind === 'muscle' && !g.userData.fiber) g.userData.fiber = hint(name); else if (kind === 'eye') g.userData.fiber = {eye: 1};
    axQueue.push(g); if (!axBusy) { axBusy = true; setTimeout(axRun, 0); }
  }
  // The courses are worked out beside the page (a worker made from the functions below), so that a simulator with 1,600
  // muscles and nerves turns smoothly from its first second. Where a worker is not allowed the page does it in small bites.
  var axW = null, axWait = {}, axId = 0, axOpen = 0, axIn = [];
  function axWorker() {
    try {
      var src = 'var TRUNK = ' + JSON.stringify(TRUNK) + ';\n' + [fiberData, walk, dist, course, frame, across, put, given].map(String).join('\n') +
        '\nonmessage = function (e) { var d = e.data, r = null; try { r = fiberData(d.a, d.n, d.ix, d.H, d.o); } catch (x) {} postMessage({id: d.id, r: r}, r ? r.filter(Boolean).map(function (v) { return v.buffer; }) : []); };';
      var u = URL.createObjectURL(new Blob([src], {type: 'text/javascript'})), w = new Worker(u), up = false;
      w.onmessage = function (e) {
        if (!up) { up = true; URL.revokeObjectURL(u); }
        var g = axWait[e.data.id]; delete axWait[e.data.id]; axOpen--; if (g && e.data.r) axIn.push([g, e.data.r]);
        if (axIn.length === 1 || !axOpen) setTimeout(axTake, axOpen ? 150 : 0); if (axQueue.length) axRun();
      };
      w.onerror = function (e) { e.preventDefault && e.preventDefault(); axW = false; for (var k in axWait) axQueue.push(axWait[k]); axWait = {}; axOpen = 0; axBusy = true; setTimeout(axRun, 0); };
      return w;
    } catch (e) { return false; }
  }
  function axTake() {                                    // finished courses go to their parts, many at once
    for (var i = 0, n = axIn.length; i < n; i++) give(axIn[i][0], axIn[i][1]);
    axIn.length = 0; axBusy = !!(axOpen || axQueue.length); if (n) poke();
    if (axQueue.length && !axOpen) setTimeout(axRun, 0);  // parts that came in the meantime
  }
  function axRun() {
    var t0 = performance.now(), did = false, g, s; if (axW === null) axW = axWorker();
    while (axQueue.length && performance.now() - t0 < 8 && !(axW && axOpen > 499)) {
      g = axQueue.shift(); if (!(s = source(g))) continue;
      if (axW) { s.id = ++axId; axWait[s.id] = g; axOpen++; s.a = s.a.slice(0, s.n * 3); if (s.ix) s.ix = s.ix.slice(); axW.postMessage(s, s.ix ? [s.a.buffer, s.ix.buffer] : [s.a.buffer]); continue; }
      try { s = fiberData(s.a, s.n, s.ix, s.H, s.o); if (s) { give(g, s); did = true; } } catch (e) { try { console.warn('real3d: fibers', e); } catch (x) {} }
    }
    if (did) poke();
    if (axW ? axQueue.length && axOpen < 500 : axQueue.length) setTimeout(axRun, 10); else if (!axOpen) axTake();
  }
  function source(g) {
    var pos = g.attributes.position; if (!pos || pos.isInterleavedBufferAttribute || !pos.array || pos.itemSize !== 3 || !T || pos.count < 12 || pos.count > 400000) return null;
    return {a: pos.array, n: pos.count, ix: g.index ? g.index.array : null, H: g.userData && g.userData.fiber || null, o: g.__r3dAx === 3};
  }
  function give(g, r) { if (r[0]) g.setAttribute('r3dAx', new T.BufferAttribute(r[0], 4, true)); if (r[1]) g.setAttribute('r3dQ', new T.BufferAttribute(r[1], 3)); if (r[2] && g.__r3dAx !== 2 && !g.attributes.r3dT) g.setAttribute('r3dT', new T.BufferAttribute(r[2], 1, true)); }
  function fiberData(a, n, ix, H, only) {
    var i, j, k, AX = new Int8Array(n * 4), Q = null, RR = null, any = false, slim = false;
    if (H) { Q = H.dir ? null : new Float32Array(n * 3); given(a, n, H, AX, Q); any = true; }
    else {
      // join points that share a place
      var rep = new Int32Array(n), size = 1; while (size < n * 2) size <<= 1;
      var tab = new Int32Array(size).fill(-1), mask = size - 1, m = 0, vid = new Int32Array(n);
      for (i = 0; i < n; i++) {
        var x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2];
        var h = (Math.imul(Math.round(x * 400), 73856093) ^ Math.imul(Math.round(y * 400), 19349663) ^ Math.imul(Math.round(z * 400), 83492791)) & mask;
        for (;;) { j = tab[h]; if (j < 0) { tab[h] = i; rep[i] = i; vid[i] = m++; break; } if (Math.abs(a[j * 3] - x) < 2e-3 && Math.abs(a[j * 3 + 1] - y) < 2e-3 && Math.abs(a[j * 3 + 2] - z) < 2e-3) { rep[i] = j; vid[i] = vid[j]; break; } h = (h + 1) & mask; }
      }
      var P = new Float64Array(m * 3); for (i = 0; i < n; i++) if (rep[i] === i) { P[vid[i] * 3] = a[i * 3]; P[vid[i] * 3 + 1] = a[i * 3 + 1]; P[vid[i] * 3 + 2] = a[i * 3 + 2]; }
      // neighbors of each point, and the skin area it stands for
      var nt = Math.floor((ix ? ix.length : n) / 3), deg = new Int32Array(m + 1), ar = new Float64Array(m), tri = new Int32Array(nt * 3), t, u0, u1, u2;
      for (t = 0; t < nt; t++) {
        u0 = vid[ix ? ix[t * 3] : t * 3]; u1 = vid[ix ? ix[t * 3 + 1] : t * 3 + 1]; u2 = vid[ix ? ix[t * 3 + 2] : t * 3 + 2];
        if (u0 === u1 || u1 === u2 || u0 === u2) { tri[t * 3] = -1; continue; }
        tri[t * 3] = u0; tri[t * 3 + 1] = u1; tri[t * 3 + 2] = u2; deg[u0] += 2; deg[u1] += 2; deg[u2] += 2;
        var ax = P[u1 * 3] - P[u0 * 3], ay = P[u1 * 3 + 1] - P[u0 * 3 + 1], az = P[u1 * 3 + 2] - P[u0 * 3 + 2], bx = P[u2 * 3] - P[u0 * 3], by = P[u2 * 3 + 1] - P[u0 * 3 + 1], bz = P[u2 * 3 + 2] - P[u0 * 3 + 2];
        var cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, S = Math.sqrt(cx * cx + cy * cy + cz * cz) / 6; ar[u0] += S; ar[u1] += S; ar[u2] += S;
      }
      var st = new Int32Array(m + 1); for (i = 0; i < m; i++) st[i + 1] = st[i] + deg[i];
      var nb = new Int32Array(st[m]), fill = st.slice(); 
      for (t = 0; t < nt; t++) { u0 = tri[t * 3]; if (u0 < 0) continue; u1 = tri[t * 3 + 1]; u2 = tri[t * 3 + 2]; nb[fill[u0]++] = u1; nb[fill[u0]++] = u2; nb[fill[u1]++] = u0; nb[fill[u1]++] = u2; nb[fill[u2]++] = u0; nb[fill[u2]++] = u1; }
      var G = {m: m, P: P, st: st, nb: nb, ar: ar, d: new Float64Array(m).fill(-1), AX: new Float32Array(m * 4), Q: new Float32Array(m * 3), R: new Float32Array(m)}, seenV = new Uint8Array(m);
      for (i = 0; i < m; i++) if (!seenV[i]) { var list = walk(G, i, seenV); if (list.length >= 8 && course(G, list)) any = true; }
      if (!any) return null;
      RR = new Uint8Array(n); for (i = 0; i < n; i++) { x = G.R[vid[i]]; if (x > 0 && x < 0.35) { RR[i] = Math.max(1, Math.round(x / 0.35 * 255)); slim = true; } } if (!slim) RR = null;      // (0.35 = THIN)
      if (only) return RR ? [null, null, RR] : null;
      Q = new Float32Array(n * 3);
      for (i = 0; i < n; i++) { j = vid[i]; for (k = 0; k < 4; k++) AX[i * 4 + k] = Math.round(G.AX[j * 4 + k] * 127); for (k = 0; k < 3; k++) Q[i * 3 + k] = G.Q[j * 3 + k]; }
    }
    return [AX, Q, RR];
  }
  function walk(G, s, seenV) { var L = [s], q = 0; seenV[s] = 1; while (q < L.length) { var v = L[q++]; for (var e = G.st[v]; e < G.st[v + 1]; e++) { var w = G.nb[e]; if (!seenV[w]) { seenV[w] = 1; L.push(w); } } } return L; }
  function dist(G, list, s) {              // shortest way over the surface from s to every point of the piece (binary heap); returns the farthest point
    var d = G.d, P = G.P, st = G.st, nb = G.nb, hv = [s], hd = [0], i, far = s; for (i = 0; i < list.length; i++) d[list[i]] = 1e30; d[s] = 0;
    while (hv.length) {
      var v = hv[0], dv = hd[0], lv = hv.pop(), ld = hd.pop(), len = hv.length;
      if (len) { i = 0; for (;;) { var c = i * 2 + 1; if (c >= len) break; if (c + 1 < len && hd[c + 1] < hd[c]) c++; if (hd[c] >= ld) break; hd[i] = hd[c]; hv[i] = hv[c]; i = c; } hd[i] = ld; hv[i] = lv; }
      if (dv > d[v]) continue; if (dv > d[far]) far = v;
      for (var e = st[v]; e < st[v + 1]; e++) {
        var w = nb[e], x = P[w * 3] - P[v * 3], y = P[w * 3 + 1] - P[v * 3 + 1], z = P[w * 3 + 2] - P[v * 3 + 2], nd = dv + Math.sqrt(x * x + y * y + z * z);
        if (nd < d[w] - 1e-9) { d[w] = nd; i = hv.length; hv.push(w); hd.push(nd); while (i > 0) { var p = (i - 1) >> 1; if (hd[p] <= nd) break; hd[i] = hd[p]; hv[i] = hv[p]; i = p; } hd[i] = nd; hv[i] = w; }
      }
    }
    return far;
  }
  function course(G, L) {
    var P = G.P, ar = G.ar, d = G.d, i, j, k, v, e, w;
    // middle, long axis and skin area of the piece
    var W0 = 0, mx = 0, my = 0, mz = 0; for (i = 0; i < L.length; i++) { v = L[i]; w = ar[v]; W0 += w; mx += w * P[v * 3]; my += w * P[v * 3 + 1]; mz += w * P[v * 3 + 2]; }
    if (!(W0 > 0)) return false; mx /= W0; my /= W0; mz /= W0;
    var xx = 0, yy = 0, zz = 0, xy = 0, xz = 0, yz = 0, far = L[0], fd = -1;
    for (i = 0; i < L.length; i++) { v = L[i]; w = ar[v] / W0; var px = P[v * 3] - mx, py = P[v * 3 + 1] - my, pz = P[v * 3 + 2] - mz; xx += w * px * px; yy += w * py * py; zz += w * pz * pz; xy += w * px * py; xz += w * px * pz; yz += w * py * pz; var q = px * px + py * py + pz * pz; if (q > fd) { fd = q; far = v; } }
    var vx = 0.3, vy = 1, vz = 0.2, lam = 0;
    for (var it = 0; it < 24; it++) { var nx = xx * vx + xy * vy + xz * vz, ny = xy * vx + yy * vy + yz * vz, nz = xz * vx + yz * vy + zz * vz; lam = Math.sqrt(nx * nx + ny * ny + nz * nz); if (lam < 1e-12) break; vx = nx / lam; vy = ny / lam; vz = nz / lam; }
    var clear = lam > 1e-9 && lam > (xx + yy + zz - lam) * 1.15;
    // from one tip to the other; a piece much longer than it is around is followed, any other gets its long axis
    far = dist(G, L, far); far = dist(G, L, far); far = dist(G, L, far); var top = 0; for (i = 0; i < L.length; i++) if (d[L[i]] > top) top = d[L[i]];
    if (!(top > 0) || W0 / top > 0.72 * top) {
      if (!clear) return false;
      for (i = 0; i < L.length; i++) { v = L[i]; G.AX[v * 4] = vx; G.AX[v * 4 + 1] = vy; G.AX[v * 4 + 2] = vz; G.AX[v * 4 + 3] = -0.33 * (1 + frame([vx, vy, vz])); put(G, v, [0, 0, 0], [vx, vy, vz], 0, 1, frame([vx, vy, vz])); }
      return true;
    }
    // rings: points at the same distance that touch each other
    var edge = 0, ne = 0; for (i = 0; i < L.length; i++) { v = L[i]; for (e = G.st[v]; e < G.st[v + 1]; e++) { w = G.nb[e]; edge += Math.abs(d[v] - d[w]); ne++; } }
    var h = Math.max(top / 60, 2.4 * edge / Math.max(ne, 1)), node = G.node || (G.node = new Int32Array(G.m).fill(-1)), N = [], stack = [];
    for (i = 0; i < L.length; i++) node[L[i]] = -1;
    for (i = 0; i < L.length; i++) {
      if (node[L[i]] >= 0) continue; var b = Math.floor(d[L[i]] / h), id = N.length, R = {b: b, w: 0, c: [0, 0, 0], a: null, r: 0, s: 0, up: {}, dn: {}}; N.push(R); node[L[i]] = id; stack.push(L[i]);
      while (stack.length) { v = stack.pop(); w = ar[v] + 1e-9; R.w += w; R.c[0] += w * P[v * 3]; R.c[1] += w * P[v * 3 + 1]; R.c[2] += w * P[v * 3 + 2]; for (e = G.st[v]; e < G.st[v + 1]; e++) { j = G.nb[e]; if (node[j] < 0 && Math.floor(d[j] / h) === b) { node[j] = id; stack.push(j); } } }
      R.c[0] /= R.w; R.c[1] /= R.w; R.c[2] /= R.w;
    }
    for (i = 0; i < L.length; i++) { v = L[i]; var nv = node[v]; for (e = G.st[v]; e < G.st[v + 1]; e++) { j = node[G.nb[e]]; if (j !== nv) { if (N[j].b > N[nv].b) N[nv].up[j] = 1; else N[nv].dn[j] = 1; } } }
    for (i = 0; i < N.length; i++) { N[i].up = Object.keys(N[i].up).map(Number); N[i].dn = Object.keys(N[i].dn).map(Number); }
    var order = N.map(function (_, q) { return q; }).sort(function (p, q) { return N[p].b - N[q].b; });
    // a small side ring that leads nowhere is a bump on the surface: it goes with the ring it sits on
    for (i = order.length - 1; i >= 0; i--) { var R1 = N[order[i]]; R1.len = 1; for (j = 0; j < R1.up.length; j++) R1.len = Math.max(R1.len, 1 + N[R1.up[j]].len); }
    for (i = 0; i < order.length; i++) { R = N[order[i]]; if (R.dn.length) { var big = R.dn[0]; for (j = 1; j < R.dn.length; j++) if (N[R.dn[j]].w > N[big].w) big = R.dn[j]; R.on = big; var sib = 0; for (j = 0; j < N[big].up.length; j++) { var o = N[N[big].up[j]]; if (o !== R && o.w * o.len > sib) sib = o.w * o.len; } R.bump = N[big].bump || (R.len < 4 && R.w * R.len < 0.35 * sib); } }
    var live = function (z) { return !N[z].bump; }, mean = function (l, f) { var r = [0, 0, 0], ww = 0; for (var z = 0; z < l.length; z++) { var o = N[l[z]], q = o.w; ww += q; var c = f(o); r[0] += q * c[0]; r[1] += q * c[1]; r[2] += q * c[2]; } return [r[0] / ww, r[1] / ww, r[2] / ww]; };
    for (i = 0; i < N.length; i++) { N[i].U = N[i].up.filter(live); N[i].D = N[i].dn.filter(live); }
    var getC = function (o) { return o.c; };
    for (k = 0; k < 4; k++) { var nc = N.map(function (R) { if (R.bump || !R.U.length || !R.D.length) return R.c; var p = mean(R.U, getC), q = mean(R.D, getC); return [R.c[0] * 0.4 + (p[0] + q[0]) * 0.3, R.c[1] * 0.4 + (p[1] + q[1]) * 0.3, R.c[2] * 0.4 + (p[2] + q[2]) * 0.3]; }); for (i = 0; i < N.length; i++) N[i].c = nc[i]; }
    for (i = 0; i < order.length; i++) {
      R = N[order[i]]; if (R.bump) continue; var p1 = R.U.length ? mean(R.U, getC) : R.c, p0 = R.D.length ? mean(R.D, getC) : R.c, dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2], dl = Math.sqrt(dx * dx + dy * dy + dz * dz);
      R.a = dl > 1e-6 ? [dx / dl, dy / dl, dz / dl] : [vx, vy, vz]; if (R.D.length) { var s0 = mean(R.D, function (o) { return [o.s, 0, 0]; })[0]; R.s = s0 + Math.sqrt(Math.pow(R.c[0] - p0[0], 2) + Math.pow(R.c[1] - p0[1], 2) + Math.pow(R.c[2] - p0[2], 2)); }
    }
    for (k = 0; k < 2; k++) { var na = N.map(function (R) { if (R.bump) return null; var l = R.U.concat(R.D); if (!l.length) return R.a; var q = mean(l, function (o) { return o.a; }), r = [R.a[0] + q[0], R.a[1] + q[1], R.a[2] + q[2]], z = Math.sqrt(r[0] * r[0] + r[1] * r[1] + r[2] * r[2]); return z > 1e-3 ? [r[0] / z, r[1] / z, r[2] / z] : R.a; }); for (i = 0; i < N.length; i++) N[i].a = na[i]; }
    for (i = 0; i < order.length; i++) { R = N[order[i]]; if (R.bump) { var B = N[R.on]; while (B.bump) B = N[B.on]; R.c = B.c; R.a = B.a; R.s = B.s; R.src = B; } }
    // how thick each ring is, and the reference axis that no part of the course runs along
    var worst = [0, 0, 0];
    for (i = 0; i < L.length; i++) { v = L[i]; R = N[node[v]]; var ex = P[v * 3] - R.c[0], ey = P[v * 3 + 1] - R.c[1], ez = P[v * 3 + 2] - R.c[2], al = ex * R.a[0] + ey * R.a[1] + ez * R.a[2]; R.r += ar[v] * Math.max(ex * ex + ey * ey + ez * ez - al * al, 0); }
    var rmax = 1e-6; for (i = 0; i < N.length; i++) { R = N[i]; R.r = Math.sqrt(R.r / R.w); if (!R.bump) { if (R.r > rmax) rmax = R.r; for (k = 0; k < 3; k++) worst[k] += R.w * Math.pow(Math.abs(R.a[k]), 6); } }
    for (i = 0; i < N.length; i++) if (N[i].bump) N[i].r = N[i].src.r;
    for (k = 0; k < 3; k++) { var nr = N.map(function (R) { var l = R.U.concat(R.D); if (R.bump || !l.length) return R.r; return 0.5 * R.r + 0.5 * mean(l, function (o) { return [o.r, 0, 0]; })[0]; }); for (i = 0; i < N.length; i++) N[i].r = nr[i]; }
    var ref = worst[0] <= worst[1] && worst[0] <= worst[2] ? 0 : worst[2] <= worst[1] ? 2 : 1;
    for (i = 0; i < L.length; i++) {
      v = L[i]; R = N[node[v]]; var f = d[v] / h - R.b - 0.5, l2 = R.bump ? [] : f > 0 ? R.U : R.D, c1 = R.c, a1 = R.a, r1 = R.r, s1 = R.s; f = Math.min(Math.abs(f), 0.5);
      if (l2.length && f > 0) { var c2 = mean(l2, getC), a2 = mean(l2, function (o) { return o.a; }), rs = mean(l2, function (o) { return [o.r, o.s, 0]; }), g1 = 1 - f; c1 = [c1[0] * g1 + c2[0] * f, c1[1] * g1 + c2[1] * f, c1[2] * g1 + c2[2] * f]; a1 = [a1[0] * g1 + a2[0] * f, a1[1] * g1 + a2[1] * f, a1[2] * g1 + a2[2] * f]; r1 = r1 * g1 + rs[0] * f; s1 = s1 * g1 + rs[1] * f; var al1 = Math.sqrt(a1[0] * a1[0] + a1[1] * a1[1] + a1[2] * a1[2]) || 1; a1 = [a1[0] / al1, a1[1] / al1, a1[2] / al1]; }
      G.AX[v * 4] = a1[0]; G.AX[v * 4 + 1] = a1[1]; G.AX[v * 4 + 2] = a1[2]; G.AX[v * 4 + 3] = -0.33 * (1 + ref);
      put(G, v, c1, a1, s1, Math.sqrt(rmax / Math.max(r1, rmax * 0.12)), ref);
      // how far from the middle line: for a flat band at least 0.6 of its mean, so that only what is thin all around counts as thin
      var ox = P[v * 3] - c1[0], oy = P[v * 3 + 1] - c1[1], oz = P[v * 3 + 2] - c1[2], oa = ox * a1[0] + oy * a1[1] + oz * a1[2]; G.R[v] = Math.max(Math.sqrt(Math.max(ox * ox + oy * oy + oz * oz - oa * oa, 0)), 0.6 * r1);
    }
    return true;
  }
  function frame(a) { var x = Math.abs(a[0]), y = Math.abs(a[1]), z = Math.abs(a[2]); return x <= y && x <= z ? 0 : z <= y ? 2 : 1; }
  // the frame across the fibers, as the shader builds it: t = a x R, b = t x a (R = the reference axis)
  function across(a, ref) { var t = ref === 0 ? [0, a[2], -a[1]] : ref === 1 ? [-a[2], 0, a[0]] : [a[1], -a[0], 0], l = Math.sqrt(t[0] * t[0] + t[1] * t[1] + t[2] * t[2]) || 1; t = [t[0] / l, t[1] / l, t[2] / l]; return [t, [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]]]; }
  function put(G, v, c, a, s, k, ref) {
    var x = G.P[v * 3] - c[0], y = G.P[v * 3 + 1] - c[1], z = G.P[v * 3 + 2] - c[2], F = across(a, ref), t = F[0], b = F[1];
    G.Q[v * 3] = (x * t[0] + y * t[1] + z * t[2]) * k; G.Q[v * 3 + 1] = s + x * a[0] + y * a[1] + z * a[2]; G.Q[v * 3 + 2] = (x * b[0] + y * b[1] + z * b[2]) * k;
  }
  function given(a, n, H, AX, Q) {         // a course that is known: by name, or from the simulator
    var i, k, x, y, z, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], m = [0, 0, 0];
    for (i = 0; i < n; i++) for (k = 0; k < 3; k++) { x = a[i * 3 + k]; m[k] += x / n; if (x < lo[k]) lo[k] = x; if (x > hi[k]) hi[k] = x; }
    var over = function (d) { return H.side && m[0] > TRUNK[0] ? [-d[0], d[1], d[2]] : d; };
    var set = function (i, d, ref) { var l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) || 1; AX[i * 4] = Math.round(d[0] / l * 127); AX[i * 4 + 1] = Math.round(d[1] / l * 127); AX[i * 4 + 2] = Math.round(d[2] / l * 127); AX[i * 4 + 3] = ref === undefined ? 0 : Math.round(-42 * (1 + ref)); };
    if (H.eye) {                                         // eyeballs, one or both in a mesh: where each one has its center; they look straight ahead
      var two = hi[0] - lo[0] > 5, md = (lo[0] + hi[0]) / 2, B = [[1e9, -1e9, 1e9, -1e9, 1e9, -1e9], [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]], b1;
      for (i = 0; i < n; i++) for (b1 = B[two && a[i * 3] > md ? 1 : 0], k = 0; k < 3; k++) { x = a[i * 3 + k]; if (x < b1[k * 2]) b1[k * 2] = x; if (x > b1[k * 2 + 1]) b1[k * 2 + 1] = x; }
      for (i = 0; i < n; i++) { b1 = B[two && a[i * 3] > md ? 1 : 0]; set(i, [0, 0, 1], 1); Q[i * 3] = (b1[0] + b1[1]) / 2 - a[i * 3]; Q[i * 3 + 1] = a[i * 3 + 2] - (b1[4] + b1[5]) / 2; Q[i * 3 + 2] = a[i * 3 + 1] - (b1[2] + b1[3]) / 2; }
      return;
    }
    if (H.dir) { var dr = over(H.dir); for (i = 0; i < n; i++) set(i, dr); return; }
    if (H.trunk !== undefined || H.around !== undefined) {
      var tr = H.trunk !== undefined, A = tr ? 1 : H.around, c = tr ? TRUNK : m, U = (A + 1) % 3, V = (A + 2) % 3, ph = (tr ? H.trunk : 0) * Math.PI / 180, C = Math.cos(ph), S = Math.sin(ph), r0 = 0;
      for (i = 0; i < n; i++) r0 += Math.sqrt(Math.pow(a[i * 3 + U] - c[U], 2) + Math.pow(a[i * 3 + V] - c[V], 2)) / n;
      for (i = 0; i < n; i++) {
        x = a[i * 3 + U] - c[U]; y = a[i * 3 + V] - c[V]; var r = Math.sqrt(x * x + y * y) || 1e-6, sg = tr && a[i * 3] < c[0] ? -1 : 1, th = Math.atan2(y, x), d = [0, 0, 0]; d[U] = -y / r * C * sg; d[V] = x / r * C * sg; d[A] = S; set(i, d, A);
        var arc = th * r0 * sg, up = a[i * 3 + A] - c[A]; Q[i * 3] = r; Q[i * 3 + 1] = arc * C + up * S; Q[i * 3 + 2] = up * C - arc * S;
      }
      return;
    }
    var F = H.from || [(lo[0] + hi[0]) / 2, hi[1] + 0.12 * (hi[1] - lo[1]), (lo[2] + hi[2]) / 2], q = 0, D;
    if (H.dome) {                                       // from the top of a dome down its sides, all around
      for (i = 0; i < n; i++) q += Math.sqrt(Math.pow(a[i * 3] - F[0], 2) + Math.pow(a[i * 3 + 2] - F[2], 2)) / n;
      for (i = 0; i < n; i++) { x = a[i * 3] - F[0]; y = a[i * 3 + 1] - F[1]; z = a[i * 3 + 2] - F[2]; set(i, [x, y * 1.4, z], 1); Q[i * 3] = Math.atan2(z, x) * q; Q[i * 3 + 1] = Math.sqrt(x * x + y * y + z * z); Q[i * 3 + 2] = Q[i * 3 + 1] * 0.5; }
      return;
    }
    if (H.tip) { var tp = over(H.tip), bv = -1e30, bi = 0; for (i = 0; i < n; i++) { x = a[i * 3] * tp[0] + a[i * 3 + 1] * tp[1] + a[i * 3 + 2] * tp[2]; if (x > bv) { bv = x; bi = i; } } F = [0, 1, 2].map(function (k) { return a[bi * 3 + k] * 1.06 - m[k] * 0.06; }); }
    D = [m[0] - F[0], m[1] - F[1], m[2] - F[2]]; q = Math.sqrt(D[0] * D[0] + D[1] * D[1] + D[2] * D[2]) || 1; D = [D[0] / q, D[1] / q, D[2] / q]; k = frame(D); var E = across(D, k), t = E[0], b = E[1];
    for (i = 0; i < n; i++) { x = a[i * 3] - F[0]; y = a[i * 3 + 1] - F[1]; z = a[i * 3 + 2] - F[2]; var al = Math.max(x * D[0] + y * D[1] + z * D[2], q * 0.05); set(i, [x, y, z], k); Q[i * 3] = Math.atan2(x * t[0] + y * t[1] + z * t[2], al) * q; Q[i * 3 + 1] = Math.sqrt(x * x + y * y + z * z); Q[i * 3 + 2] = Math.atan2(x * b[0] + y * b[1] + z * b[2], al) * q; }
  }

  // ---------------------------------------------------------------- 6. watching the main scene
  var dirty = true, scanT = -1e9, ALLM = [], SOL = [], SKN = [], EYES = [], TMP = [], checkUntil = 0, wasLook = null, seen = 0, taken = 0, UNK = {};
  function mainScene() {
    try {
      if (W.__X3D && W.__X3D.scene) return W.__X3D.scene;
      if (W.__stage && W.__stage.scene) return W.__stage.scene;
      if (SIM === 'brain-sim' && typeof scene !== 'undefined' && scene && scene.isScene) return scene;   // the brain keeps its scene as a page-wide name
    } catch (e) {}
    return null;
  }
  function scan(sc, r) {
    var lk = look(), flip = wasLook !== null && wasLook !== lk; wasLook = lk;
    if (flip) GEN++;
    SOL.length = SKN.length = EYES.length = 0; CTX.length = SUB.length = BU.all.length = 0; seen = 0; taken = 0;
    if (lk) blanks(); if (FI) FI.begin(); if (FA) FA.begin();
    PTS.length = ALLM.length = 0;
    sc.traverse(function (o) {
      if (!o.isMesh || !o.geometry) { if (o.isPoints && o.material) PTS.push(o); return; } if (o.frustumCulled && !o.isInstancedMesh) ALLM.push(o);
      var mm = o.material; if (!mm) return; if (FI && lk) FI.see(o); if (FA) FA.see(o); if (mm.side === 2 && mm.transparent === true) twoSides(mm, r);
      if (Array.isArray(mm)) for (var i = 0; i < mm.length; i++) one(o, mm[i], flip); else one(o, mm, flip);
    });
    if (T && !BU.off) try { bunchSort(r); } catch (e) { bunchDrop(e); }
  }
  function one(o, m, flip) {
    if (!m) return; seen++;
    var s = m.__r3d;
    if (s === undefined) {
      s = take(o, m); m.__r3d = s;
      if (s) checkUntil = performance.now() + 4000; else if (m.isMeshStandardMaterial) { var nm = nameOf(o) || '?'; if (!UNK[nm]) UNK[nm] = 1; }
    } else if (s) {
      if (flip) m.needsUpdate = true;
      if (!s.shared && m.userData && m.userData.x3b && look()) unbump(m);
      if (s.K) onDraw(o, s.K);
    }
    if (WIN && o.material === m) { if (s && s.K && WIN[s.K.key] !== undefined) CTX.push(o); else if (!(s && s.K && COVER[s.K.key]) && !(o.userData && (o.userData.ghost || o.userData.selglowOv)) && o.name !== 'r3d mark') SUB.push(o); }
    if (!s) return; taken++;
    SOL.push(m); if (o.material === m) BU.all.push(o);
    if (s.K && s.K.key === 'eye' && !(o.userData && o.userData.head)) EYES.push(o);
    if (s.K && s.K.key === 'skin' && FSIM.test(SIM) && !(o.userData && o.userData.head)) { var bs = o.geometry.boundingSphere; if (!bs) { o.geometry.computeBoundingSphere(); bs = o.geometry.boundingSphere; } if (bs.radius > 20) SKN.push(o); }
    if (s.K && s.K.d.ax && look() && !o.geometry.attributes.aC) wantAxis(o.geometry, nameOf(o), s.K.key);
  }
  // A see-through part with two sides is drawn in two steps by three.js, the far side first, and for each of them it looks for the
  // right shader anew: a long text of some 200 settings is put together and compared, up to 20 times a picture in the lungs and the
  // bones. Here both shaders are remembered as they were in the last picture and handed over, as long as nothing else has changed.
  var DRAWS = false;
  function twoSides(m, r) {
    if (m.__r3dTwo || m.forceSinglePass !== false || !r || !r.properties) return; m.__r3dTwo = 1; var S = [null, null], last = -1, P = r.properties;
    Object.defineProperty(m, 'needsUpdate', {configurable: true, set: function (v) {
      if (v !== true) return; var s = this.side, p, q;
      if (!DRAWS || s > 1 || !(p = P.get(this)).currentProgram) { this.version++; S[0] = S[1] = null; last = -1; return; }
      if (last >= 0 && last !== s && p.__version === this.version && p.uniformsList) { q = S[last] || (S[last] = {}); q.p = p.currentProgram; q.u = p.uniformsList; q.a = p.numClippingPlanes; q.b = p.numIntersection; q.c = p.toneMapping; q.d = p.outputColorSpace; q.e = p.envMap; q.f = p.fog; q.g = p.lightsStateVersion; q.h = p.vertexAlphas; q.i = p.uniforms; q.j = p.receiveShadow; }
      last = s; q = S[s];
      if (q && q.i === p.uniforms && q.a === p.numClippingPlanes && q.b === p.numIntersection && q.c === p.toneMapping && q.d === p.outputColorSpace && q.e === p.envMap && q.f === p.fog && q.g === p.lightsStateVersion && q.h === p.vertexAlphas && p.__version === this.version) { p.currentProgram = q.p; p.uniformsList = q.u; }
      else this.version++;
    }});
  }
  var SOLID = WIN ? 0.79 : 0.995;                      // around organs that are drawn as windows, a nearly solid part is solid
  function solidNow(m) { return !!(m.userData && typeof m.userData.solid === 'function' && m.userData.solid()); }      // a simulator's own word on it
  // glass in the simulator's own look, solid in this one (section 8). cutcap.js asks too: then the part gets a real cut face
  function solidly(m) { var s = m && m.__r3d; return !!(ON && WIN && look() && s && s.K && WIN[s.K.key] && m.opacity >= WIN[s.K.key][0]); }
  function pre(r, sc, cam) {
    if (!ON || sc !== mainScene() || (r.getRenderTarget && r.getRenderTarget())) return false;
    if (!findT() && look()) return false;
    var t = performance.now();
    if ((dirty && t - scanT > 90) || t - scanT > (PC.going ? 4000 : 700) || wasLook !== look()) {      // (while the model is moved only when there is something new: a look at 1,500 parts is a hitch on a phone)
      dirty = false; scanT = t;
      try { if (r.capabilities && r.capabilities.getMaxAnisotropy) aniso = Math.min(TOUCH ? 4 : 8, r.capabilities.getMaxAnisotropy() || 1); GAMMA = !!(T && +T.REVISION < 140 && r.outputEncoding !== undefined && r.outputEncoding !== 3001); } catch (e) {}
      scan(sc, r);
    }
    // parts that are fully solid right now are handed over as solid, for this picture only. So is a body that has been cut
    // open: it needs no windows, its organs lie open on the cut
    var open = !!(WIN && r.clippingPlanes && r.clippingPlanes.length);
    var sk = false; BACK.value = 0; for (var h = 0; h < SKN.length; h++) { var kn = SKN[h].material; if (kn.opacity > 0.05 && kn.colorWrite !== false && shown(SKN[h])) { BACK.value = Math.max(BACK.value, kn.opacity > 0.9 ? 0.6 : 0.2); sk = true; } }
    if (sk || HD) headStart(r, cam); if (!sk && STATE.eye) STATE.eye.uU.value[3] = 0;
    for (var i = 0; i < SOL.length; i++) {
      var m = SOL[i], s = m.__r3d;
      if (m.transparent === true && (m.opacity >= (s && s.K && COVER[s.K.key] ? 0.995 : SOLID) || open && solidly(m)) && s && s.known && (!s.alpha || solidNow(m))) { TMP.push(m, m.depthWrite, m.opacity); m.transparent = false; m.depthWrite = true; m.opacity = 1; }
    }
    if (FI && look()) try { FI.aim(r, cam); FI.on(true); } catch (e) { fineDrop(e); }
    return true;
  }
  function post(r) {
    if (FI) FI.off();
    for (var i = 0; i < TMP.length; i += 3) { TMP[i].transparent = true; TMP[i].depthWrite = TMP[i + 1]; TMP[i].opacity = TMP[i + 2]; }
    TMP.length = 0;
    if (checkUntil && r.info && r.info.programs) {       // did every changed shader build? if not, put everything back
      var p = r.info.programs;
      for (var j = 0; j < p.length; j++) if (p[j].diagnostics && p[j].diagnostics.runnable === false && /r3d/.test(p[j].cacheKey || '')) { fail(p[j].diagnostics.programLog || 'shader'); break; }
      if (performance.now() > checkUntil) checkUntil = 0;
    }
  }
  function fail(e) {
    if (!ON) return; ON = false; ss('anat.r3d.err', '1');
    try { console.warn('real3d: switched off for this visit', e); } catch (x) {}
    restore(); poke();
  }
  function restore() {
    var sc = mainScene(); if (!sc) return;
    sc.traverse(function (o) { if (!o.isMesh) return; var mm = o.material; (Array.isArray(mm) ? mm : [mm]).forEach(function (m) { if (m && m.__r3d !== undefined) { if (m.__r3d) giveBack(m); else delete m.__r3d; } }); });
    SOL.length = 0; dirty = true; wasLook = null;
  }
  // ---------------------------------------------------------------- 7. depth: soft shade in creases and where parts touch
  // The main picture is drawn into an off-screen copy of the screen (same colors, same smooth edges). From its depth
  // a second, half-size picture says how enclosed each point is: a crease, the gap between two muscles, the underside of
  // a rib. That shade is smoothed and multiplied into the picture, warm rather than gray, because the light that reaches
  // the bottom of a crease in flesh has passed through tissue. Left out in light mode, on WebGL 1, and for any picture a
  // simulator builds up in several passes (those pass straight through).
  // See-through parts must neither cast this shade nor be dirtied by it. So the solid part of the picture is copied (color
  // and depth) at the moment three.js has finished the solid surfaces and is about to start the see-through ones: an
  // invisible marker object, sorted to the very front of the see-through list, makes that copy. The shade is worked out
  // from the copied depth, and it fades wherever the finished picture differs from the copy, which is exactly where
  // something was painted over the solid surface afterwards (a see-through rib cage, a lung drawn without depth, a glow).
  // Switches: localStorage anat.r3d.ao = "off", or ?ao=0 in the address.
  var AO = {off: /[?&]ao=0\b/.test(Q) || ls('anat.r3d.ao') === 'off' || CFG.ao === 0, bad: false, rt: null, w: 0, h: 0, fresh: false, n: 0, show: /[?&]ao=show\b/.test(Q) ? 1 : 0, plain: false};
  var OLD = false;                                     // three.js before its color management (r152): the brain's r128
  var FS_V = 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
  var G_UP = 'float r3up( vec3 e ) { return dot( e, vec3( 1.0, 0.00392156863, 0.0000153787005 ) ); }\n';
  var AO_F = 'uniform highp sampler2D tD;\nuniform mat4 uPI;\nuniform vec4 uA;\nuniform vec4 uR;\nuniform vec2 uPx;\nuniform vec4 uSc;\nvarying vec2 vUv;\n' +
    'float dep( vec2 u ) { return texture2D( tD, u * uSc.xy ).x; }\n' +
    'vec2 mid( vec2 u ) { return ( floor( u / uPx ) + 0.5 ) * uPx; }\n' +
    'vec3 vpos( vec2 u, float d ) { vec4 v = uPI * vec4( u * 2.0 - 1.0, d * 2.0 - 1.0, 1.0 ); return v.xyz / v.w; }\n' +
    'vec3 pk( float v ) { vec3 e = fract( v * vec3( 1.0, 255.0, 65025.0 ) ); e.xy -= e.yz * 0.00392156863; return e; }\n' +
    'void main() {\n' +
    // the picture this pass draws is half the size, so its points fall exactly between two points of the depth picture, and
    // rounding picked the left or the right one column by column: dark upright bars on slanted parts. Start from a real point.
    '  vec2 uv = mid( vUv + uPx * 0.25 );\n' +
    '  float d0 = dep( uv );\n' +
    '  if ( d0 >= 0.999999 || d0 < 0.05 ) { gl_FragColor = vec4( 1.0 ); return; }\n' +   // background, and overlays drawn into the very front of the depth range

    '  vec3 P = vpos( uv, d0 );\n' +
    '  vec2 ex = vec2( uPx.x, 0.0 ), ey = vec2( 0.0, uPx.y );\n' +
    '  float dl = dep( uv - ex ), dr = dep( uv + ex ), db = dep( uv - ey ), du = dep( uv + ey );\n' +
    '  vec3 gx = abs( dl - d0 ) < abs( dr - d0 ) ? P - vpos( uv - ex, dl ) : vpos( uv + ex, dr ) - P;\n' +
    '  vec3 gy = abs( db - d0 ) < abs( du - d0 ) ? P - vpos( uv - ey, db ) : vpos( uv + ey, du ) - P;\n' +
    '  vec3 N = normalize( cross( gx, gy ) );\n' +
    '  float z = - P.z, span = uA.y > 0.5 ? uA.x : uA.x * z;\n' +
    '  float R = clamp( span * uR.x, uR.y, uR.z ), R2 = R * R, ruv = R / span;\n' +
    '  float ang = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) * 6.2831853, sum = 0.0;\n' +
    '  for ( int i = 0; i < TAPS; i ++ ) {\n' +
    '    float a = ( float( i ) + 0.5 ) / float( TAPS ), th = a * 6.2831853 * TURNS + ang;\n' +
    '    vec2 u = mid( uv + vec2( cos( th ) * uA.w, sin( th ) ) * ( a * ruv ) );\n' +
    '    vec3 v = vpos( u, dep( u ) ) - P; float vv = dot( v, v ), vn = dot( v, N ), f = max( R2 - vv, 0.0 );\n' +
    '    if ( u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0 ) continue;\n' +          // beyond the picture nothing is known: no smudge along its rim
    '    sum += f * f * f * max( ( vn - 0.03 * R ) / ( vv + 0.0009 * R2 ), 0.0 );\n' +
    '  }\n' +
    '  float A = max( 0.0, 1.0 - sum * R * uR.w / ( R2 * R2 * R2 * float( TAPS ) ) );\n' +
    // a point on a front edge (the surface drops away steeply within two pixels on some side) is a thread-thin part, such
    // as a nerve, or the rim of a part: nothing in front of it can be judged at this size, so it stays unshaded, not speckled
    '  vec2 e2 = ex * 2.0, f2 = ey * 2.0;\n' +
    '  float zf = max( max( - vpos( uv - e2, dep( uv - e2 ) ).z, - vpos( uv + e2, dep( uv + e2 ) ).z ), max( - vpos( uv - f2, dep( uv - f2 ) ).z, - vpos( uv + f2, dep( uv + f2 ) ).z ) );\n' +
    '  A = mix( 1.0, A, 1.0 - smoothstep( 2.0, 4.0, ( zf - z ) / ( span * 2.0 * uPx.y ) ) );\n' +
    '  gl_FragColor = vec4( A, pk( min( z / uA.z, 0.99999 ) ) );\n' +
    '}\n';
  var BL_F = 'uniform sampler2D tA;\nuniform vec2 uDir;\nuniform vec2 uHf;\nuniform vec4 uSc;\nvarying vec2 vUv;\n' + G_UP +
    'vec4 at( vec2 u ) { return texture2D( tA, clamp( u, uHf, 1.0 - uHf ) * uSc.zw ); }\n' +
    'void main() {\n' +
    '  vec4 c = at( vUv ); float k = r3up( c.gba ), s = c.r, w = 1.0;\n' +
    '  for ( int i = 1; i <= 4; i ++ ) {\n' +
    '    float fi = float( i ), g = exp( - fi * fi * 0.09 ), tol = k * ( 0.004 + 0.0025 * fi );\n' +
    '    vec4 t = at( vUv + uDir * fi ); float q = g * max( 0.0, 1.0 - abs( r3up( t.gba ) - k ) / tol ); s += t.r * q; w += q;\n' +
    '    t = at( vUv - uDir * fi ); q = g * max( 0.0, 1.0 - abs( r3up( t.gba ) - k ) / tol ); s += t.r * q; w += q;\n' +
    '  }\n' +
    '  gl_FragColor = vec4( s / w, c.gba );\n' +
    '}\n';
  var OUT_F = 'uniform float uOp;\nuniform sampler2D tC;\nuniform highp sampler2D tD;\nuniform highp sampler2D tD2;\nuniform sampler2D tS;\nuniform float uK;\nuniform sampler2D tA;\nuniform mat4 uPI;\nuniform vec4 uA;\nuniform vec2 uAp;\nuniform vec4 uS;\nuniform vec4 uSc;\nuniform vec4 uN;\nvarying vec2 vUv;\n' + G_UP +
    // drawn smaller than the screen (section 14): brought to full size by a curve through 16 points instead of 4, which keeps edges crisp
    'vec3 crisp( vec2 p ) {\n' +
    '  vec2 c = floor( p - 0.5 ) + 0.5, f = p - c, a = f * ( -0.5 + f * ( 1.0 - 0.5 * f ) ), b = f * ( 0.5 + f * ( 2.0 - 1.5 * f ) ), e = f * f * ( 0.5 * f - 0.5 ), m = 1.0 - a - e;\n' +
    '  vec2 hi = uN.xy - 0.5, tm = min( c + b / m, hi ) * uN.zw, t0 = max( c - 1.0, 0.5 ) * uN.zw, t3 = min( c + 2.0, hi ) * uN.zw;\n' +
    '  vec4 r = vec4( texture2D( tC, tm ).rgb, 1.0 ) * ( m.x * m.y ) + vec4( texture2D( tC, vec2( tm.x, t0.y ) ).rgb, 1.0 ) * ( m.x * a.y ) + vec4( texture2D( tC, vec2( t0.x, tm.y ) ).rgb, 1.0 ) * ( a.x * m.y )\n' +
    '    + vec4( texture2D( tC, vec2( t3.x, tm.y ) ).rgb, 1.0 ) * ( e.x * m.y ) + vec4( texture2D( tC, vec2( tm.x, t3.y ) ).rgb, 1.0 ) * ( m.x * e.y );\n' +
    '  return clamp( r.rgb / r.a, 0.0, 1.0 );\n' +
    '}\n' +
    'void main() {\n' +
    '  vec2 pt = uSc.x < 1.0 ? ( floor( vUv * uN.xy ) + 0.5 ) * uN.zw : vUv;\n' +
    '  vec4 c = texture2D( tC, pt ), sh = c; if ( uSc.x < 1.0 ) sh.rgb = crisp( vUv * uN.xy ); gl_FragDepth = texture2D( tD, pt ).x;\n' +
    '  float ao = 1.0, d = texture2D( tD2, pt ).x;\n' +
    '  if ( d < 0.999999 && d >= 0.05 ) {\n' +
    '    vec4 v = uPI * vec4( vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0 ); float k = min( - v.z / v.w / uA.z, 0.99999 );\n' +
    '    vec2 f = vUv / uAp - 0.5, b = ( floor( f ) + 0.5 ) * uAp; f = fract( f );\n' +
    '    vec2 b1 = min( b + uAp, 1.0 - 0.5 * uAp ) * uSc.zw; b = max( b, 0.5 * uAp ) * uSc.zw;\n' +
    '    vec4 t00 = texture2D( tA, b ), t10 = texture2D( tA, vec2( b1.x, b.y ) ), t01 = texture2D( tA, vec2( b.x, b1.y ) ), t11 = texture2D( tA, b1 );\n' +
    '    vec4 wq = vec4( ( 1.0 - f.x ) * ( 1.0 - f.y ), f.x * ( 1.0 - f.y ), ( 1.0 - f.x ) * f.y, f.x * f.y ) + 0.01;\n' +
    '    wq *= max( vec4( 0.0 ), 1.0 - abs( vec4( r3up( t00.gba ), r3up( t10.gba ), r3up( t01.gba ), r3up( t11.gba ) ) - k ) / ( k * 0.005 ) );\n' +
    '    float sw = wq.x + wq.y + wq.z + wq.w;\n' +
    '    ao = mix( 1.0, dot( wq, vec4( t00.r, t10.r, t01.r, t11.r ) ) / max( sw, 0.00001 ), smoothstep( 0.0, 0.04, sw ) );\n' +
    '    if ( uK > 0.5 ) ao = mix( ao, 1.0, smoothstep( 0.03, 0.2, distance( c.rgb, texture2D( tS, pt ).rgb ) ) );\n' +
    '  }\n' +
    // on pale tissue (tendon, bone, fat) light is thrown to and fro in a crease, so it stays lighter there
    '  vec3 e = uS.xyz * ( 1.0 - 0.5 * smoothstep( 0.35, 0.72, dot( c.rgb, vec3( 0.3, 0.6, 0.1 ) ) ) );\n' +
    '  gl_FragColor = uS.w > 0.5 ? vec4( vec3( ao ), 1.0 ) : vec4( sh.rgb * pow( vec3( ao ), e ), max( c.a, uOp ) );\n' +
    '}\n';
  function aoDrop() {
    if (AO.rt) { try { AO.rt.dispose(); if (AO.rt.depthTexture) AO.rt.depthTexture.dispose(); AO.a.dispose(); AO.b.dispose(); if (AO.snap) { AO.snap.dispose(); AO.snap.depthTexture.dispose(); } } catch (e) {} }
    AO.rt = AO.a = AO.b = AO.snap = AO.snapFb = AO.mainFb = AO.resFb = null;
  }
  function aoMake(r, w, h) {
    aoDrop(); OLD = +T.REVISION < 152;
    var ca = r.getContext().getContextAttributes() || {}, aa = ca.antialias || r.domElement.__r3dAA, st = !!ca.stencil, hw = Math.max(1, w >> 1), hh = Math.max(1, h >> 1);
    var dt = new T.DepthTexture(w, h); dt.type = st ? T.UnsignedInt248Type : T.UnsignedIntType; dt.format = st ? T.DepthStencilFormat : T.DepthFormat;
    var ro = {depthBuffer: true, stencilBuffer: st, depthTexture: dt, format: T.RGBAFormat, type: T.UnsignedByteType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false}, rt;      // (smooth lookups only matter when it is brought to size, section 14)
    if (OLD) {                         // the brain's older three.js: its own kind of smooth-edged target, and colors are written as they are
      rt = aa && T.WebGLMultisampleRenderTarget ? new T.WebGLMultisampleRenderTarget(w, h, ro) : new T.WebGLRenderTarget(w, h, ro);
      if (rt.isWebGLMultisampleRenderTarget) rt.samples = 4;
      if (r.outputEncoding !== undefined) rt.texture.encoding = r.outputEncoding;
    } else {
      ro.samples = aa ? 4 : 0; ro.colorSpace = r.outputColorSpace; ro.internalFormat = 'RGBA8';
      rt = new T.WebGLRenderTarget(w, h, ro);
      rt.isXRRenderTarget = true;      // three.js then writes the same finished screen colors into it as it does on the screen itself
    }
    try { r.properties.get(rt).__useRenderToTexture = false; } catch (e) {}
    // the copy of the solid picture: same formats as the main target, so a plain copy between the two is allowed
    try {
      var dt2 = new T.DepthTexture(w, h); dt2.type = dt.type; dt2.format = dt.format;
      var so = {depthBuffer: true, stencilBuffer: st, depthTexture: dt2, format: T.RGBAFormat, type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false};
      if (!OLD) { so.colorSpace = r.outputColorSpace; so.internalFormat = 'RGBA8'; }
      var sn = new T.WebGLRenderTarget(w, h, so); if (OLD && r.outputEncoding !== undefined) sn.texture.encoding = r.outputEncoding;
      var was = r.getRenderTarget(); r.setRenderTarget(sn); r.setRenderTarget(rt); r.setRenderTarget(was);      // three.js builds both now
      var pm = r.properties.get(rt), ps = r.properties.get(sn);
      AO.mainFb = pm.__webglMultisampledFramebuffer || pm.__webglFramebuffer || null; AO.snapFb = ps.__webglFramebuffer || null; AO.resFb = pm.__webglFramebuffer; AO.snap = sn;
      if (!AO.mainFb || !AO.snapFb || typeof WebGLFramebuffer === 'undefined' || !(AO.mainFb instanceof WebGLFramebuffer) || !(AO.snapFb instanceof WebGLFramebuffer)) AO.mainFb = AO.snapFb = null;
    } catch (e) { AO.mainFb = AO.snapFb = null; }
    var o = {format: T.RGBAFormat, type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false};
    AO.rt = rt; AO.a = new T.WebGLRenderTarget(hw, hh, o); AO.b = new T.WebGLRenderTarget(hw, hh, o); AO.w = w; AO.h = h; AO.fresh = true;
    if (AO.mesh) return;
    var touch = TOUCH;
    function mat(name, fs, u, depth) {
      var m = new T.ShaderMaterial({name: name, vertexShader: FS_V, fragmentShader: fs, uniforms: u, depthTest: !!depth, depthWrite: !!depth, toneMapped: false});
      m.blending = T.NoBlending; if (depth) m.depthFunc = T.AlwaysDepth; return m;
    }
    AO.uPI = {value: new T.Matrix4()}; AO.uA = {value: new T.Vector4()}; AO.uSc = {value: new T.Vector4(1, 1, 1, 1)}; AO.uN = {value: new T.Vector4(1, 1, 1, 1)};
    AO.mAO = mat('r3dAO', '#define TAPS ' + (touch ? 9 : 13) + '\n#define TURNS ' + (touch ? '5.0' : '7.0') + '\n' + AO_F,
      {tD: {value: null}, uPI: AO.uPI, uA: AO.uA, uSc: AO.uSc, uR: {value: new T.Vector4(0.035, 0.15, 5.0, (CFG.aoK || 1.0) * 1.8)}, uPx: {value: new T.Vector2()}});
    AO.mBl = mat('r3dBlur', BL_F, {tA: {value: null}, uDir: {value: new T.Vector2()}, uHf: {value: new T.Vector2()}, uSc: AO.uSc});
    AO.mOut = mat('r3dOut', OUT_F, {tC: {value: null}, tD: {value: null}, tD2: {value: null}, tS: {value: null}, uK: {value: 0}, tA: {value: null}, uOp: {value: 1}, uPI: AO.uPI, uA: AO.uA, uSc: AO.uSc, uN: AO.uN, uAp: {value: new T.Vector2()}, uS: {value: new T.Vector4()}}, true);
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
    AO.mesh = new T.Mesh(g, AO.mAO); AO.mesh.frustumCulled = false; AO.scene = new T.Scene(); AO.scene.add(AO.mesh); AO.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    AO.v2 = new T.Vector2(); AO.v2b = new T.Vector2(); AO.v4 = new T.Vector4(); AO.col = new T.Color(); AO.col2 = new T.Color();
    // the marker: draws nothing, and is the first thing in the see-through list
    var g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3));
    var sm = new T.MeshBasicMaterial({transparent: true, depthTest: false, depthWrite: false}); sm.colorWrite = false; sm.name = 'r3dMark';
    AO.sen = new T.Mesh(g0, sm); AO.sen.name = 'r3d mark'; AO.sen.userData.ghost = true; AO.sen.frustumCulled = false; AO.sen.renderOrder = -1e30; AO.sen.layers.mask = -1; AO.sen.matrixAutoUpdate = false;
    AO.sen.onBeforeRender = function (rr) { aoSnap(rr); };
    AO.senG = new T.Group(); AO.senG.renderOrder = -1e30; AO.senG.matrixAutoUpdate = false; AO.senG.add(AO.sen);
  }
  function aoSnap(r) { if (!AO.snapped) { var gl = r.getContext(); AO.snapped = snap(r, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); } }
  function snap(r, bits, to) {                           // copy the picture so far, leaving every binding as three.js believes it to be
    if (!AO.snapFb || AO.noSnap) return false;
    var gl = r.getContext(), rd = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), dr = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
    if (dr !== AO.mainFb) return false;                  // not our target (a simulator drawing into its own from a callback)
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, dr); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to || AO.snapFb);
    gl.blitFramebuffer(0, 0, AO.bw, AO.bh, 0, 0, AO.bw, AO.bh, bits, gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, rd); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, dr);
    return true;
  }
  function point(cam, h) { return /[?&]line=0\b/.test(Q) ? 0 : WIDE * (cam.isPerspectiveCamera ? 1 : -1) / Math.abs(cam.projectionMatrix.elements[5]) / h; }      // half the width of the thinnest line, one unit in front of the camera (below 0: at any distance)
  function aoOk(r, sc, cam) {
    AO.plain = AO.off || !look();                         // without the shading, only for the smooth edges the canvas does not have (section 10)
    if (AO.plain && !(r.domElement && r.domElement.__r3dAA) || AO.bad || !T || +T.REVISION < 120 || !T.DepthTexture) return false;
    if (!r.capabilities || !r.capabilities.isWebGL2 || r.autoClear === false || sc.overrideMaterial) return false;
    if (!cam || !(cam.isPerspectiveCamera || cam.isOrthographicCamera) || (r.xr && r.xr.isPresenting)) return false;
    if (!AO.v4) { AO.v4 = new T.Vector4(); AO.v2b = new T.Vector2(); }
    if (r.getScissorTest()) return false;
    var v = r.getViewport(AO.v4), s = r.getSize(AO.v2b);
    return v.x === 0 && v.y === 0 && Math.abs(v.z - s.x) < 1 && Math.abs(v.w - s.y) < 1;
  }
  function aoDraw(r, self, inner, args, sc, cam) {
    var sz = r.getDrawingBufferSize(AO.v2 || new T.Vector2()), w = sz.x | 0, h = sz.y | 0;
    if (w < 32 || h < 32) return inner.apply(self, args);
    if (!AO.rt || AO.w !== w || AO.h !== h) aoMake(r, w, h);
    var raw = inner, info = r.info, ar = info.autoReset, out, k = pace(r, cam, w, h), gs = r.getDrawingBufferSize, dots = null;
    // the part of the drawing space this picture uses (section 14), and a rim of empty points around it for whoever looks beside it
    var ws = k < 1 ? Math.max(32, Math.round(w * k / 2) * 2) : w, hs = k < 1 ? Math.max(32, Math.round(h * k / 2) * 2) : h, aw = Math.max(1, ws >> 1), ah = Math.max(1, hs >> 1);
    AO.bw = AO.rt.width = Math.min(w, ws + 24); AO.bh = AO.rt.height = Math.min(h, hs + 24); AO.rt.viewport.set(0, 0, ws, hs); AO.snap && AO.snap.viewport.set(0, 0, ws, hs); AO.a.viewport.set(0, 0, aw, ah); AO.b.viewport.set(0, 0, aw, ah);
    AO.uSc.value.set(ws / w, hs / h, aw / AO.a.width, ah / AO.a.height); AO.uN.value.set(ws, hs, 1 / w, 1 / h); AO.k = ws / w;
    // a plain background color has to arrive in the off-screen copy as the screen color it is
    var bg = sc.background, cc = null, ca = 1;
    var fix = !OLD && r.outputColorSpace === 'srgb';
    if (fix && bg && bg.isColor) sc.background = AO.col.copy(bg).convertLinearToSRGB();
    else if (fix && !bg) { cc = r.getClearColor(AO.col2).clone(); ca = r.getClearAlpha(); r.setClearColor(AO.col.copy(cc).convertLinearToSRGB(), ca); }
    var plain = AO.plain, mark = AO.snapFb && !AO.noSnap && sc.children && !plain ? AO.senG : null, wn = mark && WIN && winOn(r, self, inner, sc, cam, w, h, hs);
    AO.snapped = false; if (mark) { sc.children.push(mark); mark.parent = sc; }
    if (AO.fresh) { var gl0 = r.getContext(), ne = 0; while (gl0.getError() && ++ne < 20); }      // old errors of something else must not count against the new buffers
    r.setRenderTarget(AO.rt); PXU.value = point(cam, hs) * Math.max(1, r.getPixelRatio() * AO.k / 2);      // (as wide on the screen with 3 points for each step of the page as with 2)
    if (ws < w) { r.getDrawingBufferSize = function (v) { return v.set(ws, hs); }; dots = dotsTo(AO.k); }
    try { out = inner.apply(self, args); }
    finally {
      if (ws < w) { r.getDrawingBufferSize = gs; dotsBack(dots); }
      if (mark) { var mi = sc.children.lastIndexOf(mark); if (mi >= 0) sc.children.splice(mi, 1); mark.parent = null; }
      if (wn) winOff(sc);
      r.setRenderTarget(null); if (fix && bg && bg.isColor) sc.background = bg; else if (cc) r.setClearColor(cc, ca);
    }
    var sd = AO.snapped ? AO.snap.depthTexture : AO.rt.depthTexture;
    info.autoReset = false;
    try {
      var P = cam.projectionMatrix.elements, far = cam.far || 1000;
      AO.uPI.value.copy(cam.projectionMatrixInverse); AO.uA.value.set(2 / P[5], cam.isOrthographicCamera ? 1 : 0, far, hs / ws);
      var u = AO.mAO.uniforms; u.tD.value = sd; u.uPx.value.set(1 / ws, 1 / hs);
      if (!plain) {
      AO.mesh.material = AO.mAO; r.setRenderTarget(AO.a); raw.call(r, AO.scene, AO.cam);
      u = AO.mBl.uniforms; AO.mesh.material = AO.mBl; u.uHf.value.set(0.5 / aw, 0.5 / ah);
      u.tA.value = AO.a.texture; u.uDir.value.set(1 / aw, 0); r.setRenderTarget(AO.b); raw.call(r, AO.scene, AO.cam);
      u.tA.value = AO.b.texture; u.uDir.value.set(0, 1 / ah); r.setRenderTarget(AO.a); raw.call(r, AO.scene, AO.cam);
      }
      u = AO.mOut.uniforms; if (plain) u.uS.value.set(0, 0, 0, 0); else u.uS.value.set(1.0, 1.3, 1.45, AO.show); u.tC.value = AO.rt.texture; u.tD.value = AO.rt.depthTexture; u.tD2.value = sd; u.tS.value = AO.snapped ? AO.snap.texture : AO.rt.texture; u.uK.value = AO.snapped ? 1 : 0; u.uOp.value = bg || r.getClearAlpha() >= 1 ? 1 : 0; u.tA.value = AO.a.texture; u.uAp.value.set(1 / aw, 1 / ah);
      AO.mesh.material = AO.mOut; r.setRenderTarget(null); raw.call(r, AO.scene, AO.cam);
      AO.n++;
      if (AO.fresh) {                                      // first picture with new buffers: did everything build and draw?
        AO.fresh = false; var gl = r.getContext(), bad = gl.getError() !== 0, pr = info.programs || [];
        if (bad && AO.snapFb && !AO.noSnap) { AO.noSnap = true; bad = false; AO.fresh = true; try { console.warn('real3d: the solid-picture copy is not possible here'); } catch (x) {} }
        for (var i = 0; i < pr.length; i++) if (/^r3d/.test(pr[i].name || '') && pr[i].diagnostics && pr[i].diagnostics.runnable === false) bad = true;
        if (bad) throw new Error('depth shading could not be drawn');
      }
    } catch (e) {
      if (SH.up) sharpEnd(r, true); else AO.bad = true;    // (with full sharpness: first again without that)
      try { console.warn('real3d: depth shading ' + (AO.bad ? 'switched off' : 'back to 2 points'), e); } catch (x) {}
      r.setRenderTarget(null); info.autoReset = ar; aoDrop();
      return inner.apply(self, args);
    } finally { info.autoReset = ar; }
    return out;
  }
  // ---------------------------------------------------------------- 14. as sharp as the device can keep up with
  // A phone that has become warm, an old tablet, a big window: the picture is drawn off screen anyway, so it can take a smaller
  // part of that space, and the last step brings it to full size. Nothing is built anew for that, so the sharpness can follow
  // the speed of the device from one picture to the next. (Before, the whole canvas was made smaller with the finger still
  // down and larger again after it: blur, a stall, now and then an empty view, sharp again.) While the model is moving the
  // picture goes down as far as it must for about 55 pictures a second; as soon as it stands still it is drawn at full
  // sharpness. If a softer picture does not come faster, something else is slow, and it stays sharp.
  // A weak graphics chip may go below the usual floor (PC.lo) down to PC.lo2, one point for each step of the page or half of that,
  // as long as it stays under 30 pictures a second: that keeps the full look, which light mode would take away (2027-01-01).
  // Switches: ?pace=0 always full, ?pace=0.6 always this share.
  var PTS = [], PQ = (/[?&]pace=([\d.]+)/.exec(Q) || [])[1], PC = {fix: PQ === undefined ? 0 : +PQ || 1, t: -1e9, t0: 0, last: -1e9, going: false, L: [], R: 0, k: 1, ms: 0, go: null, calm: null, p: null};
  function now14() { var t = D.timeline && D.timeline.currentTime; return typeof t === 'number' ? t : performance.now(); }      // the same for everything drawn in one picture
  function level14(k) { return {k: k, ms: 0, no: 0, from: k, up: 0, good: 0, lock: 0, hold: 0, wait: 12000}; }
  function judge(L, ms, t, lo, hi, slow) {
    var was = L.ms, up = L.up, k = L.k; L.ms = L.up = 0;
    if (was && ms > was * 0.95) { if (++L.no > 1) { L.k = L.from; L.no = 0; L.lock = t + L.wait; L.wait = Math.min(2e5, L.wait * 2); return; } } else L.no = 0;      // two steps down brought nothing
    if (ms > slow) {
      L.good = 0; if (t < L.lock) return;
      if (up) { L.k = up; L.hold = t + 3e4; return; }                              // the last step up was one too many
      if (k > lo + 0.005) { if (!L.no) L.from = k; L.ms = ms; L.k = Math.max(lo, k * Math.max(ms > 45 ? 0.62 : 0.78, Math.min(0.94, Math.sqrt(17 / ms)))); }
    } else if (ms < 17.9 && k < hi - 0.005 && t > L.hold) { if (++L.good > 5) { L.good = 0; L.up = k; L.k = Math.min(hi, k * 1.1); } } else L.good = 0;
  }
  function r14() { return AO.n > 0 && !AO.bad && !AO.off; }      // is it this file that draws?
  function goal14() { var o = W.__X3D && W.__X3D.controls || W.__stage && W.__stage.ctl; if (o && o.target) return o.target; try { if (typeof ORB !== 'undefined' && ORB.tg) return ORB.tg; } catch (e) {} return null; }
  function moving(r, cam) {                              // is the model being moved? Asked before every picture, in light mode too
    var t = now14(), R = r.getPixelRatio(), H = tall(r) / R, f = cam.isPerspectiveCamera ? cam.fov * Math.PI / 360 : 0.3, p = cam.position, q = cam.quaternion, px = 0, g;
    var o = goal14() || {x: p.x * 0.5, y: p.y * 0.5, z: p.z * 0.5}, far = Math.max(0.1, Math.sqrt(Math.pow(p.x - o.x, 2) + Math.pow(p.y - o.y, 2) + Math.pow(p.z - o.z, 2))), was = PC.p;
    if (was) px = Math.max(                              // by how many points has the picture turned, come closer or slid since the last one?
      Math.acos(Math.min(1, Math.abs(q.x * was[0] + q.y * was[1] + q.z * was[2] + q.w * was[3]))) * H, Math.abs(far - was[7]) / far * H * 0.5,
      Math.sqrt(Math.pow(o.x - was[4], 2) + Math.pow(o.y - was[5], 2) + Math.pow(o.z - was[6], 2)) / far * H * 0.5 / Math.tan(f));
    PC.p = [q.x, q.y, q.z, q.w, o.x, o.y, o.z, far];
    if (px > 0.3) PC.last = t; q = t - (PC.seen || t); PC.seen = t; if (q > 0 && q < 900) PC.d = PC.d ? PC.d * 0.7 + q * 0.3 : q;      // (on a slow device two pictures are farther apart than the 0.16 s that tell a movement from a rest: until 2027-01-01 every second picture counted as a rest there, and the sharpness never followed)
    g = t - PC.last < Math.max(160, Math.min(900, (PC.d || 0) * 2.5)); if (g !== PC.going) { PC.going = g; PC.L.length = 0; } if (g && SIM === 'musculoskeletal') rest14();
  }
  function pace(r, cam, w, h) {
    r.__r3dPace = performance.now(); if (PC.fix) return PC.k = Math.min(1, PC.fix);
    var t = now14(), d = t - PC.t, R = r.getPixelRatio(), L, g = PC.going; PC.t = t; if (!PC.t0) PC.t0 = t;
    if (R !== PC.R) {                                    // how far each level may go, in screen points: 2 are as sharp as before, a phone can show 3
      PC.R = R; PC.lo = R >= 1.9 ? 1.25 / R : R > 1 ? Math.max(0.7, 1.05 / R) : 0.72; PC.lo2 = Math.min(PC.lo, R >= 1.9 ? 1 / R : R > 1 ? 0.7 / R : 0.5); PC.hi = R > 2.05 ? 2 / R : 1; PC.clo = R > 2.05 ? 1.8 / R : R >= 1.9 ? 0.8 : 1;
      PC.go = level14(Math.max(PC.lo2, Math.min(PC.hi, +ss('anat.pace') / R || PC.hi))); PC.calm = level14(1);
    }
    L = g ? PC.go : PC.calm;
    if (d > 0 && d < (g ? 600 : 260) && !D.hidden && t - PC.t0 > (g ? 1500 : 5000)) {
      PC.L.push(d);
      if (PC.L.length >= (g ? d > 60 ? 5 : 10 : 30)) {                // the two or three longest do not count: a hiccup is not a slow device
        var a = PC.L.sort(function (x, y) { return x - y; }), n = a.length - (g ? a.length < 8 ? 1 : 2 : 4), m = 0, i; for (i = 0; i < n; i++) m += a[i]; PC.ms = m /= n; PC.L = [];
        i = L.k; if (g) judge(L, m, t, m > 33 || L.k < PC.lo - 0.005 ? PC.lo2 : PC.lo, PC.hi, L.k > PC.lo + 0.005 ? 20.5 : 33); else judge(L, m, t, PC.clo, 1, 26); if (g && L.k !== i) ss('anat.pace', String(Math.round(L.k * R * 100) / 100));
      }
    }
    r.__r3dLow = g && L.k <= PC.lo2 + 0.01;              // as small as it gets (lite.js asks)
    if (g && L.k < PC.calm.k) rest14();
    return PC.k = L.k;
  }
  // simulators that only draw when something changes would keep the last moving picture: they are asked for one at rest
  function rest14() { if (!PC.tm) PC.tm = setTimeout(function () { PC.tm = 0; if (now14() - PC.last < 170) rest14(); else if (PC.going) poke(); }, 190); }
  // points (blood cells, smoke) are sized in points of the screen: in a smaller picture they have to be smaller as well
  function dotsTo(k) {
    var a = []; for (var i = 0; i < PTS.length; i++) { var m = PTS[i].material, u = m.uniforms; if (!shown(PTS[i])) continue; if (m.isPointsMaterial) { a.push(m, null, m.size); m.size *= k; } else if (u && u.uPx && typeof u.uPx.value === 'number') { a.push(u.uPx, 1, u.uPx.value); u.uPx.value *= k; } }
    return a;
  }
  function dotsBack(a) { for (var i = a.length - 3; i >= 0; i -= 3) if (a[i + 1]) a[i].value = a[i + 2]; else a[i].size = a[i + 2]; }
  // ---------------------------------------------------------------- 8. the body around the organs
  // Kidney, digestive, vessels and hormones show what they are about inside a body that they draw as gray glass, so that it
  // hides nothing. Here that body is solid, with its real surface, and opens like a window only where a part of it lies in
  // front of something the simulator is about: there it turns to thin glass with clear edges.
  // It has two layers (SIMS.win): organs that are only there for orientation, and bones, cartilage and muscles around them.
  // Order of drawing: everything solid; then for each layer a marker that copies the depth of what has been drawn so far, the
  // solid share of its parts, and their glass share. The shader looks up in that copy, all around its point, whether
  // something lies behind it. The glass share is drawn by twins of the parts: same shape, same surface, no depth of its own,
  // so that nothing behind the glass is hidden and the crease shading falls on the organ.
  // The simulator does not notice: its materials are switched for one picture and put back. A part that it fades more than
  // usual (below the value in SIMS.win) keeps the simulator's own see-through look.
  var CTX = [], SUB = [], WM = [], WO = [], WP = [], winN = 0, winU = {d: {value: null}, p: {value: [0, 0, 0, 0]}};
  var winM1 = null, winM2 = null, winMg = null, winSc = null, winTw = null, winWall = null, winGo = null, winNo = null, winV = null, COVER = {skin: 1, fat: 1};      // skin and fat never open a window
  function shown(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
  function blend(m) { m.transparent = false; m.blending = T.CustomBlending; m.blendSrc = T.SrcAlphaFactor; m.blendDst = T.OneMinusSrcAlphaFactor; m.blendSrcAlpha = T.OneFactor; m.blendDstAlpha = T.OneMinusSrcAlphaFactor; }
  function winOn(r, self, inner, sc, cam, w, h, hs) {
    var i, o, m, s, u, g, w1 = 0, k, L = []; if (!cam.isPerspectiveCamera) return false; winN++; if (!winV) winV = new T.Vector3();
    for (i = 0; i < CTX.length + BU.on.length; i++) {
      o = i < CTX.length ? CTX[i] : BU.on[i - CTX.length]; m = o.material; s = m && m.__r3d; if (!s || !s.K || o.__r3dH === BU.mark || !shown(o)) continue; k = WIN[s.K.key]; if (!k) continue;
      if (s.win !== winN) {                                // the first part with this material in this picture
        if (m.transparent !== true || !(m.opacity >= k[0]) || m.opacity >= (k[1] > 1 ? 0.995 : 0.79)) continue;
        u = r.properties.get(m).uniforms; if (!u || !u.r3dW) continue;         // not drawn yet, or by a shader without the window
        if (!s.twin) { s.twin = Object.create(m); Object.defineProperty(s.twin, 'id', {value: 1e6 + m.id}); s.twin.opacity = 3; s.twin.depthWrite = false; blend(s.twin); s.deep = Object.create(m); Object.defineProperty(s.deep, 'id', {value: 2e6 + m.id}); s.deep.opacity = 4; s.deep.transparent = false; s.deep.depthWrite = true; s.deep.colorWrite = false; s.deep.blending = T.NoBlending; }
        u = r.properties.get(m).currentProgram; s.pr = u && u.id || 0; WM.push(m, m.opacity, m.depthWrite, m.blending, m.blendSrc, m.blendDst, m.blendSrcAlpha, m.blendDstAlpha); s.win = winN;
        m.opacity = 2; m.depthWrite = false; blend(m);
      }
      g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (k[1] < 2) w1++;
      WO.push({o: o, n: o.renderOrder, l: k[1], s: s, d: winV.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse).z});
    }
    if (!WO.length) return false;
    WO.sort(function (a, b) { return a.l - b.l || a.d - b.d; });        // from the inside out, and the far ones first, so that glass shows what is behind it
    for (i = 0; i < WO.length; i++) {
      o = WO[i].o; o.renderOrder = WO[i].l * 1e7 + 2e5 + i;
      if (!own(o, '__r3dT')) { o.__r3dT = Object.create(o); o.__r3dT.children = []; }
      g = o.__r3dT; g.material = WO[i].s.twin; g.renderOrder = o.renderOrder + 5e5; L.push(g);
      if (!own(o, '__r3dD')) { o.__r3dD = Object.create(o); o.__r3dD.children = []; } g = o.__r3dD; g.material = WO[i].s.deep; g.renderOrder = WO[i].l * 1e7 + WO[i].s.pr; L.push(g);      // (leaves only a depth: in the order of the shaders)
    }
    // organs that are see-through themselves leave no depth behind: a plain stand-in of each goes into the copy
    for (i = 0; i < SUB.length + BU.on.length; i++) {
      o = i < SUB.length ? SUB[i] : BU.on[i - SUB.length]; m = o.material; if (o.__r3dH === BU.mark || i >= SUB.length && m.__r3d.win === winN) continue;
      if (!(m && m.transparent === true && m.opacity >= 0.5 && m.depthTest !== false && m.colorWrite !== false && !m.wireframe && o.layers.test(cam.layers) && shown(o))) continue;
      if (!solidNow(m)) { WP.push(o); continue; }
      // a see-through vessel full of blood: its far wall is drawn solid and dark, so that the bones behind it do not shine through
      L.push(wall(o));
    }
    if (!winM1) {
      winM1 = marker(1e7 - 1, function (rr) { if (snap(rr, rr.getContext().DEPTH_BUFFER_BIT) && winGo) winGo(rr); });
      winM2 = marker(2e7 - 1, function (rr) { if (winMg.go) winMg.go(rr); else snap(rr, rr.getContext().DEPTH_BUFFER_BIT); });
      winTw = new T.Object3D(); winTw.name = 'r3d glass'; winTw.updateMatrixWorld = function () {};       // the twins use the places of their originals
      winSc = new T.Scene(); winSc.matrixWorldAutoUpdate = winSc.autoUpdate = false;
      m = winSc.overrideMaterial = new T.MeshBasicMaterial({side: T.DoubleSide}); m.colorWrite = false; m.name = 'r3dStand';
      // vessels of the vessel simulator are drawn around their center line with the width they have right now (tube)
      m.onBeforeCompile = tube;
      winMg = new T.ShaderMaterial({name: 'r3dMerge', vertexShader: FS_V, fragmentShader: 'uniform highp sampler2D tD;\nvarying vec2 vUv;\nuniform vec4 uSc;\nvoid main() { gl_FragDepth = texture2D( tD, vUv * uSc.xy ).x; gl_FragColor = vec4( 0.0 ); }\n', uniforms: {tD: {value: null}, uSc: AO.uSc}, toneMapped: false}); winMg.blending = T.NoBlending; winMg.colorWrite = false;
    }
    function inside(rr, scene, c) {                      // draw into the copy, in the middle of the main picture
      var was = rr.getRenderTarget(), ac = rr.autoClear, ar = rr.info.autoReset; rr.autoClear = false; rr.info.autoReset = false;
      try {
        rr.setRenderTarget(AO.snap); inner.call(self, scene, c);
        // a body that is cut open: three.js keeps the cutting planes as this last camera saw them, so it has to see them again as ours
        if (c !== cam && rr.clippingPlanes && rr.clippingPlanes.length) inner.call(self, winNo || (winNo = new T.Scene()), cam);
      } finally { rr.autoClear = ac; rr.info.autoReset = ar; rr.setRenderTarget(was); }
    }
    winGo = !WP.length ? null : function (rr) {
      winSc.children = WP; winSc.overrideMaterial.clippingPlanes = WP[0].material.clippingPlanes || null;
      try { inside(rr, winSc, cam); } finally { winSc.children = []; }
    };
    // before the outer layer: what the inner one has just drawn joins the copy, keeping the stand-ins
    winMg.go = !WP.length || !w1 ? null : function (rr) {
      if (AO.resFb !== AO.mainFb && !snap(rr, rr.getContext().DEPTH_BUFFER_BIT, AO.resFb)) return;
      winMg.uniforms.tD.value = AO.rt.depthTexture; var mm = AO.mesh.material; AO.mesh.material = winMg;
      try { inside(rr, AO.scene, AO.cam); } finally { AO.mesh.material = mm; }
    };
    winU.d.value = AO.snap.depthTexture; var rw = Math.max(4, hs * 0.009); winU.p.value = [1 / w, 1 / h, rw, Math.min(WTAPS, Math.max(8, Math.round(rw)))];       // how wide the soft rim of a window is, and with how many looks around it is found
    winTw.children = L; sc.children.push(winM1, winM2, winTw); winM1.parent = winM2.parent = winTw.parent = sc; return true;
  }
  function wall(o) {
    if (!winWall) { winWall = new T.MeshBasicMaterial({vertexColors: true, side: T.BackSide, color: 0x8a6a6a}); winWall.name = 'r3dWall'; winWall.onBeforeCompile = tube; thinly(winWall); }
    if (!own(o, '__r3dW')) { o.__r3dW = Object.create(o); o.__r3dW.children = []; o.__r3dW.material = winWall; }
    return o.__r3dW;
  }
  function tube(sh) {
    sh.uniforms.r3dPx = PXU;
    sh.vertexShader = sh.vertexShader.replace(A_COMMON, A_COMMON + '\nattribute vec3 aC; attribute float aG;\nuniform float r3dPx;\nvarying float vR3dW;\n').replace('#include <begin_vertex>', '#include <begin_vertex>\nif ( aG > 0.0 ) transformed = aC + ( transformed - aC ) * aG;\n#define R3D_RAD ( aG > 0.0 ? length( transformed - aC ) : 0.0 )\n')
      .replace(A_VIEW, V_THIN.replace('objectNormal', 'normalize( normal )') + A_VIEW);
    sh.fragmentShader = sh.fragmentShader.replace(A_COMMON, A_COMMON + '\n#undef OPAQUE\nvarying float vR3dW;\n').replace(sh.fragmentShader.indexOf(A_OUT) >= 0 ? A_OUT : A_OUT0, function (x) { return T_OUT + x; });
  }
  function marker(order, f) {                            // draws nothing; it is there to do something at its place in the drawing order
    var g = new T.BufferGeometry(), m = new T.MeshBasicMaterial({depthTest: false, depthWrite: false}); g.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)); m.colorWrite = false; m.name = 'r3dMark';
    var o = new T.Mesh(g, m); o.name = 'r3d mark'; o.userData.ghost = true; o.frustumCulled = false; o.renderOrder = order; o.layers.mask = -1; o.matrixAutoUpdate = false; o.onBeforeRender = f; return o;
  }
  function winOff(sc) {
    var i = sc.children.lastIndexOf(winM1), m; if (i >= 0) sc.children.splice(i, 3); winM1.parent = winM2.parent = winTw.parent = null; winTw.children = []; winGo = winMg.go = null;
    for (i = 0; i < WM.length; i += 8) { m = WM[i]; m.opacity = WM[i + 1]; m.transparent = true; m.depthWrite = WM[i + 2]; m.blending = WM[i + 3]; m.blendSrc = WM[i + 4]; m.blendDst = WM[i + 5]; m.blendSrcAlpha = WM[i + 6]; m.blendDstAlpha = WM[i + 7]; }
    for (i = 0; i < WO.length; i++) WO[i].o.renderOrder = WO[i].n;
    WM.length = WO.length = 0; WP = [];
  }
  // ---------------------------------------------------------------- 9. hundreds of parts in a few drawing steps
  // A skeleton is over 200 parts, the muscles 400 and the vessel or nerve tree over 500 more, each a drawing step of its own,
  // and those steps take the processor longer than the shapes take the graphics chip. Parts that look alike (one material, or
  // materials with the same shader and finish; their colors may differ), stand in one place and have one kind of geometry are
  // therefore copied together into bundles, sorted by height so that a close-up still skips what is out of view.
  // For the picture the parts step aside (their layer mask) and the bundles are drawn; everything else (picking, highlights,
  // hiding a part, a new color or width of a vessel) keeps working on the parts themselves. Before every picture a bundle
  // looks at its parts: one that is hidden, looks different or has moved is left out of the bundle and drawn by itself.
  // Hormones: each gland swells and shrinks around its own middle and therefore has a place of its own. There the places are added
  // to the copied points, r3dO keeps them for the tissue picture, and a gland that has changed its size is drawn by itself.
  // See-through parts have to be drawn one by one, far to near, so only solid ones and those of section 8 are bundled.
  // Bundles are put together in the pauses between pictures, a few at a time, and only when a picture asked for them.
  // Switch: ?bunch=0 in the address.
  var BU = W.__BU = {all: [], list: [], on: [], held: 0, n: 0, off: SAFE || /[?&]bunch=0\b/.test(Q) || typeof WeakMap !== 'function', box: null, wait: 0, tick: 0, t: 0, run: 0, turn: 0, K: 3, mark: 1, chg: true, par: null, keep: [], out: null, now: []};
  var UIDS = BU.off ? null : new WeakMap(), uidN = 0, KINDS = {}, kindN = 0, sortN = 0;
  // the shader values that three keeps for every material; any other one belongs to a simulator or to this file and is compared by
  // itself (a simulator marks a value that this look does not use with r3dOwn: true)
  var STDU = /^(diffuse|emissive|specular\w*|opacity|\w*[mM]ap\w*|roughness|metalness|ior|clearcoat\w*|sheen\w*|iridescence\w*|transmission\w*|thickness|attenuation\w*|anisotropy\w*|fog\w*|ambientLight\w*|lightProbe|directional\w*|spot\w*|point\w*|rect\w*|hemi\w*|ltc\w*|reflectivity|refractionRatio|bump\w*|normal\w*|displacement\w*|receiveShadow|toneMapping\w*|alphaTest|shininess|clippingPlanes|uvTransform|uv2Transform)$/;
  function uid(o) { if (!o) return 0; var i = UIDS.get(o); if (!i) UIDS.set(o, i = ++uidN); return i; }
  function kind(t) { return KINDS[t] || (KINDS[t] = ++kindN); }
  function kindOfGeo(g) {                                // which geometries can be joined: same attributes of the same types
    var A = g.attributes, k, a, n = '', t, f = g.index && g.index.of ? '__r3dF' : '__r3dL', L = g[f]; for (k in A) n += k;             // remembered for the light and the detailed shape (section 11)
    if (L && L.n === n && L.i === (g.index && g.index.of || g.index)) return L.t;
    t = g.index && !g.groups.length && g.drawRange.start === 0 && g.drawRange.count === Infinity && !Object.keys(g.morphAttributes || {}).length ? 'g' : '';
    if (t) for (k in A) { a = A[k]; if (!a.array || a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute) { t = ''; break; } }
    if (t) t = Object.keys(A).sort().map(function (k) { return k + A[k].array.constructor.name + A[k].itemSize + (A[k].normalized ? 'n' : ''); }).join('|');
    g[f] = {n: n, i: g.index && g.index.of || g.index, t: t ? kind(t) : 0}; return g[f].t;
  }
  function kindOfMat(m, props) {                         // which materials can stand in for each other: same shader, same extra values, same finish
    var c = m.__r3dS, p, u, k, t, i; if (c && c.n === sortN) return c.t;
    p = props.get(m); u = p.uniforms; if (!p.currentProgram || !u) return 'm' + m.id;       // not drawn yet
    if (!c || c.v !== m.version || c.u !== u) { c = m.__r3dS = {v: m.version, u: u, L: [], n: 0, t: 0}; for (k in u) if (u[k] && typeof u[k] === 'object' && !STDU.test(k)) { c.L.push(u[k]); if (!u[k].__r3dM) u[k].__r3dM = m.id; else if (u[k].__r3dM !== m.id) u[k].__r3dM = -1; } }
    t = 'p' + uid(p.currentProgram); for (i = 0; i < c.L.length; i++) if (!c.L[i].r3dOwn) t += '.' + (c.L[i].__r3dM === -1 ? 'u' + uid(c.L[i]) : says(c.L[i].value));      // -1: one value for many materials (a clock)
    t += '/' + [m.side, m.roughness, m.metalness, uid(m.normalMap), uid(m.roughnessMap), uid(m.envMap), m.envMapIntensity, m.clearcoat, m.clearcoatRoughness, m.sheen, m.sheenRoughness, m.sheenColor && m.sheenColor.getHex(), m.ior, m.specularIntensity, m.specularColor && m.specularColor.getHex(), m.stencilWrite, m.stencilRef, m.polygonOffset, m.polygonOffsetFactor].join();
    c.n = sortN; return c.t = kind(t);
  }
  function says(v) {                                     // what a shader value says, as text
    if (!v || typeof v !== 'object') return String(v); if (v.isTexture) return 't' + uid(v); if (v.isColor) return v.r + ',' + v.g + ',' + v.b; if (v.elements) return Array.prototype.join.call(v.elements);
    if (v.x !== undefined) return v.x + ',' + v.y + ',' + v.z + ',' + v.w; if (v.length !== undefined && v.length < 65) { for (var i = 0, t = ''; i < v.length; i++) t += says(v[i]) + ';'; return t; } return 'o' + uid(v);
  }
  function alike(a, b) {                                 // the same question for two values, without making anything
    if (a === b) return true; if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || a.isTexture || b.isTexture) return false; var i;
    if (a.isColor) return a.r === b.r && a.g === b.g && a.b === b.b; if (a.elements) { a = a.elements; b = b.elements; if (!b) return false; } else if (a.x !== undefined) return a.x === b.x && a.y === b.y && a.z === b.z && a.w === b.w;
    if (a.length === undefined || a.length !== b.length || a.length > 64) return false; for (i = 0; i < a.length; i++) if (!alike(a[i], b[i])) return false; return true;
  }
  function glance(a, b) {                                // the same in short, for a part that has just been compared: what a highlight, a fading or a cut changes
    return a.opacity === b.opacity && a.transparent === b.transparent && a.visible === b.visible && a.depthWrite === b.depthWrite && a.colorWrite === b.colorWrite && a.emissiveIntensity === b.emissiveIntensity && a.emissive.r === b.emissive.r && a.emissive.g === b.emissive.g && planes(a.clippingPlanes, b.clippingPlanes);
  }
  function planes(a, b) { if (a === b) return true; var n = a ? a.length : 0, i; if (n !== (b ? b.length : 0)) return false; for (i = 0; i < n; i++) if (a[i] !== b[i]) return false; return true; }
  function looks(a, b) {                                 // do two materials look alike right now, but for the color?
    return a.opacity === b.opacity && a.transparent === b.transparent && a.visible === b.visible && a.side === b.side && a.depthWrite === b.depthWrite && a.depthTest === b.depthTest && a.depthFunc === b.depthFunc &&
      a.colorWrite === b.colorWrite && a.blending === b.blending && a.wireframe === b.wireframe && a.roughness === b.roughness && a.metalness === b.metalness && a.emissiveIntensity === b.emissiveIntensity &&
      a.emissive.r === b.emissive.r && a.emissive.g === b.emissive.g && a.emissive.b === b.emissive.b && a.map === b.map && a.normalMap === b.normalMap && a.envMap === b.envMap && a.envMapIntensity === b.envMapIntensity &&
      a.clearcoat === b.clearcoat && a.clearcoatRoughness === b.clearcoatRoughness && a.sheen === b.sheen && a.sheenRoughness === b.sheenRoughness && a.stencilWrite === b.stencilWrite && a.stencilRef === b.stencilRef && a.stencilFunc === b.stencilFunc && a.stencilZPass === b.stencilZPass &&
      a.polygonOffset === b.polygonOffset && a.polygonOffsetFactor === b.polygonOffsetFactor && a.polygonOffsetUnits === b.polygonOffsetUnits && a.alphaTest === b.alphaTest && a.vertexColors === b.vertexColors && a.flatShading === b.flatShading && planes(a.clippingPlanes, b.clippingPlanes);
  }
  // The same shader (asked again only after a change) with extra values that say the same right now: a bone that breaks, a part
  // that gets a tint or a cut has values of its own from that moment on and is drawn by itself.
  function sameShader(e, m, R, props) {
    if (!(e.m === m && e.R === R && e.mv === m.version && e.Rv === R.version)) {
      var p = props.get(m), q = props.get(R), u = p.uniforms, w = q.uniforms, k, ok = !!(p.currentProgram && u && w) && p.__version === m.version && q.__version === R.version;
      if (!ok) { e.m = null; return false; }             // three has not seen the change yet: by itself once more
      e.W = null; ok = p.currentProgram === q.currentProgram; if (ok) for (k in u) if (u[k] !== w[k] && !STDU.test(k) && !(u[k] && u[k].r3dOwn)) { if (!u[k] || !w[k]) { ok = false; break; } (e.W || (e.W = [])).push(u[k], w[k]); }
      e.m = m; e.R = R; e.mv = m.version; e.Rv = R.version; e.ok = ok;
    }
    if (e.ok && e.W) for (var i = 0; i < e.W.length; i += 2) if (!alike(e.W[i].value, e.W[i + 1].value)) return false;
    return e.ok;
  }
  function bunchSort(r) {                                // after every look through the scene: which parts belong together
    var M = new Map(), out = [], i, o, t, k, q, old = {}, fresh = false; sortN++;
    for (i = 0; i < BU.all.length; i++) {
      o = BU.all[i]; if (o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || own(o, 'onBeforeRender') || own(o, 'onAfterRender') || !(t = kindOfGeo(o.geometry))) continue;
      k = kindOfMat(o.material, r.properties) + '/' + t + '/' + o.renderOrder + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : '');
      if (seen9(o.material)) k += '/see' + o.material.opacity;
      if (!look() && o.material.transparent === true && !walled(o.material)) { t = o.geometry; if (!t.boundingSphere) t.computeBoundingSphere(); t = t.boundingSphere.center; k += '/' + Math.round(t.x / 22) + ',' + Math.round(t.y / 22) + ',' + Math.round(t.z / 11); }      // light mode, glass: only neighbors, so that front and back ribs keep their places among the organs
      if (!(q = M.get(k))) M.set(k, q = {L: [], h: 0}); q.L.push(o); q.h = (q.h * 31 + o.id * 7 + o.geometry.id) | 0;
    }
    BU.list.forEach(function (c) { old[c.key] = (old[c.key] || []).concat(c); });
    M.forEach(function (q, k) {
      var L = q.L, key = k + '/' + L.length + '/' + q.h, c = null, i, n = 0; if (L.length < (look() ? 5 : 4)) return;
      if (old[key]) { out = out.concat(old[key]); delete old[key]; return; }
      L = L.map(function (o) { var g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); return {o: o, y: (g.boundingBox.min.y + g.boundingBox.max.y) / 2}; }).sort(function (a, b) { return a.y - b.y; });
      for (i = 0; i < L.length; i++) {
        if (!c || n > 1.8e5) { fresh = true; c = {key: key, geo: kindOfGeo(L[i].o.geometry), P: [], G: [], mesh: null, r: 0, same: true, ro: L[i].o.renderOrder}; out.push(c); n = 0; }
        o = L[i].o; c.P.push(o); if (o.material !== c.P[0].material) c.same = false; n += o.geometry.index.count;
      }
    });
    for (k in old) if (k !== 'fine') old[k].forEach(function (c) { if (c.mesh) c.mesh.geometry.dispose(); });
    if (fresh) BU.wait = performance.now() + 700; BU.list = FI ? out.concat(bunchFine(r, old.fine || [])) : out; bunchTurns();
  }
  // Detailed shapes (section 11) come a few at a time. Each is drawn by itself first; once nothing new has come for a second,
  // those that are not in a bundle yet make new ones. A bundle that has lost most of its parts is given up.
  function bunchFine(r, L) {
    var M = new Map(), inn = new Set(), out = [], i, o, t, k, c, j, n;
    L.forEach(function (c) { n = c.P.filter(function (o, j) { return FI.fine(o.geometry) && (!c.mesh || o.geometry.__fine.at === c.G[j].at); }).length; if (n * 2 < c.P.length || n < 4) { if (c.mesh) c.mesh.geometry.dispose(); return; } out.push(c); c.P.forEach(function (o) { inn.add(o); }); });
    if (!FI.calm()) return out;
    for (i = 0; i < BU.all.length; i++) {
      o = BU.all[i]; if (inn.has(o) || !FI.fine(o.geometry) || FI.tri(o.geometry) > 4e4 || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || own(o, 'onBeforeRender') || own(o, 'onAfterRender') || !(t = kindOfGeo(o.geometry))) continue;
      k = kindOfMat(o.material, r.properties) + '/' + t + '/' + o.renderOrder + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : ''); if (!M.has(k)) M.set(k, []); M.get(k).push(o);
    }
    M.forEach(function (L) {
      if (L.length < 4) return; L = L.map(function (o) { var b = o.geometry.boundingSphere; return {o: o, y: b ? b.center.y : 0}; }).sort(function (a, b) { return a.y - b.y; }); c = null; n = 0;
      for (i = 0; i < L.length; i++) { o = L[i].o; if (!c || n > 7e4) { c = {key: 'fine', fine: true, geo: kindOfGeo(o.geometry), P: [], G: [], mesh: null, r: 0, same: true, ro: o.renderOrder}; out.push(c); n = 0; } c.P.push(o); if (o.material !== c.P[0].material) c.same = false; n += FI.tri(o.geometry); }
    });
    return out;
  }
  function bunchLater() { if (!BU.tick && !BU.off) BU.tick = setTimeout(bunchIdle, 60); }
  function bunchIdle() {
    BU.tick = 0; var t = performance.now(), i, c; if (BU.off) return;
    if (!axBusy && t > BU.wait && !PC.going) for (i = 0; i < BU.list.length && performance.now() - t < 6; i++)      // (not under the finger: a new bundle is up to 5 MB for the graphics chip)
      if ((c = BU.list[i]).want && !c.mesh) try { if (c.fine) FI.on(); bunchMake(c); } catch (e) { return bunchDrop(e); } finally { if (c.fine && FI) FI.off(); }
    for (i = 0; i < BU.list.length; i++) if (BU.list[i].want && !BU.list[i].mesh) return bunchLater();
  }
  function bunchMake(c) {                                // copy the parts of one bundle together
    var nv = 0, ni = 0, g = new T.BufferGeometry(), A = c.P[0].geometry.attributes, box = new T.Box3();
    if (c.P.some(function (o) { return kindOfGeo(o.geometry) !== c.geo || !!o.geometry.index.of !== !!c.fine; })) { c.want = false; dirty = true; return; }       // changed since (new fiber courses): sorted again first
    var par = c.P[0].parent, own9 = !!CFG.own && !A.aC && c.P.every(function (o) { return o.parent === par; }) && c.P.some(function (o) { return !o.position.equals(c.P[0].position); }); c.base = own9 ? par : null;
    c.G = c.P.map(function (o) { var q = o.geometry; if (!q.boundingBox) q.computeBoundingBox(); box.union(own9 ? q.boundingBox.clone().translate(o.position) : q.boundingBox); var e = {p: own9 ? o.position.clone() : null, g: q, ix: q.index, at: q.attributes, v: nv, n: q.attributes.position.count, A: [], ver: [], cr: -1, cg: -1, cb: -1, m: null, R: null, mv: 0, Rv: 0, ok: false}; nv += e.n; ni += c.fine ? FI.most(q) : q.index.count; return e; });
    c.K = Object.keys(A);
    c.K.forEach(function (k) {
      var a = A[k], b = new T.BufferAttribute(new a.array.constructor(nv * a.itemSize), a.itemSize, a.normalized);
      c.G.forEach(function (e) { var q = e.g.attributes[k]; b.array.set(q.array.length === q.count * q.itemSize ? q.array : q.array.subarray(0, q.count * q.itemSize), e.v * a.itemSize); e.A.push(q); e.ver.push(q.version); if (own9 && k === 'position') shift(b.array, e.v * 3, e.n, e.p); });
      g.setAttribute(k, b);
    });
    if (own9) { var O = new T.BufferAttribute(new Float32Array(nv * 3), 3); c.G.forEach(function (e) { shift(O.array, e.v * 3, e.n, e.p); }); g.setAttribute('r3dO', O); }
    if (!c.same) g.setAttribute('r3dK', new T.BufferAttribute(new Uint8Array(nv * 4), 4, true));
    g.setIndex(new T.BufferAttribute(new Uint32Array(3), 1)); g.boundingBox = box; c.X = []; c.l = 0; c.most = ni; g.boundingSphere = box.getBoundingSphere(new T.Sphere());
    var o = c.P[0], b = c.mesh = new T.Mesh(g, o.material); c.see = seen9(o.material); b.name = 'r3d bundle'; b.userData.ghost = true; b.matrixAutoUpdate = false; b.raycast = function () {}; b.renderOrder = c.ro + c.see * 1e-3; b.frustumCulled = o.frustumCulled; b.castShadow = o.castShadow; b.receiveShadow = o.receiveShadow;
    c.V = new Uint8Array(c.P.length);
  }
  function shift(a, i, n, p) { for (n = i + n * 3; i < n; i += 3) { a[i] += p.x; a[i + 1] += p.y; a[i + 2] += p.z; } }
  function placed(o, p) { var a = o.position, q = o.quaternion, s = o.scale; return a.x === p.x && a.y === p.y && a.z === p.z && q._x === 0 && q._y === 0 && q._z === 0 && s.x === 1 && s.y === 1 && s.z === 1; }
  function paint(c, e, k) {                              // the color of a part, on its points (the root of it, which keeps dark colors fine in 8 bits)
    var b = c.mesh.geometry.attributes.r3dK, a = b.array, i = e.v * 4, z = i + e.n * 4, r = Math.round(Math.sqrt(Math.min(Math.max(k.r, 0), 1)) * 255), g = Math.round(Math.sqrt(Math.min(Math.max(k.g, 0), 1)) * 255), q = Math.round(Math.sqrt(Math.min(Math.max(k.b, 0), 1)) * 255);
    for (; i < z; i += 4) { a[i] = r; a[i + 1] = g; a[i + 2] = q; }
    if (c.used && b.addUpdateRange) b.addUpdateRange(e.v * 4, e.n * 4); b.needsUpdate = true; e.cr = k.r; e.cg = k.g; e.cb = k.b;
  }
  function samePlace(a, b) { if (a === b) return true; a = a.elements; b = b.elements; for (var i = 14; i >= 0; i--) if (a[i] !== b[i]) return false; return true; }
  function samePose(a, b) { var p = a.position, q = b.position, u = a.quaternion, v = b.quaternion, s = a.scale, t = b.scale; return p.x === q.x && p.y === q.y && p.z === q.z && u._x === v._x && u._y === v._y && u._z === v._z && u._w === v._w && s.x === t.x && s.y === t.y && s.z === t.z; }
  function members(c, props) {                           // which parts of a bundle go together in this picture: their number
    var P = c.P, G = c.G, V = c.V, tries = 0, was = c.was, R0 = was ? c.R : null, W = c.V0 || (c.V0 = new Uint8Array(P.length)), R, j, o, e, m, n, q, bad, miss, par, pv, at, L, chg = false; W.set(V); c.deep = ((c.deep || 0) + 1) % 4;
    for (;;) {
      R = P[c.r].material; par = at = L = null; pv = false; n = bad = 0; miss = -1;
      for (j = 0; j < P.length; j++) {
        o = P[j]; e = G[j]; if (o.parent !== par) { par = o.parent; pv = !!par && shown(par); }
        q = pv && o.visible && o.geometry === e.g && (c.fine ? e.g.attributes === e.at : e.g.index === e.ix) && o.layers.mask === 1 && o.renderOrder === c.ro && e.g.drawRange.count === Infinity;
        if (q && (m = o.material) !== R && (c.same || !m || !m.__r3d || !(W[j] && R === R0 && c.deep ? glance(m, R) : looks(m, R)) || !sameShader(e, m, R, props))) { q = false; bad++; if (miss < 0) miss = j; }
        if (q && c.base) {                               // still at the place that was added to its points?
          if (par !== c.base || !o.matrixAutoUpdate || !placed(o, e.p)) q = false; else { at = par.matrixWorld; c.at0 = -1; if (was) o.updateWorldMatrix(false, false); }
        } else if (q) {                                  // where does it stand? three.js has not walked past the parts of a bundle (aside)
          if (!at) { at = o.matrixWorld; L = o; c.at0 = j; }
          else if (o.parent === L.parent && o.matrixAutoUpdate && L.matrixAutoUpdate) { if (!samePose(o, L)) q = false; else if (!samePlace(o.matrixWorld, at)) o.matrixWorld.copy(at); }
          else { if (was) o.updateWorldMatrix(false, false); if (!samePlace(o.matrixWorld, at)) q = false; }
        }
        if (q) n++; V[j] = q ? 1 : 0;
      }
      if (bad <= n || ++tries > 2) break; c.r = miss;    // most of them look like another one: that one leads
    }
    for (j = 0; j < V.length; j++) if (V[j] !== W[j]) { chg = true; break; } if (chg || c.at !== at) { BU.chg = true; if (was) c.live = 30; }
    c.R = R; c.at = at; return n;
  }
  function old(c) {                                      // has a part got a new kind of value on its points (tendon, fibers) since it was copied? (a part that shows its other shape right now has nothing to say)
    for (var j = c.o9 || 0, z = Math.min(c.P.length, j + (c.used ? 16 : 1e4)), k, n, g; j < z; j++) { g = c.P[j].geometry; if (!!g.index.of !== !!c.fine) continue; n = 0; for (k in g.attributes) n++; if (n !== c.K.length) return true; }
    c.o9 = j < c.P.length ? j : 0; return false;           // (16 parts at a time)
  }
  // Asking 1,500 parts for every picture whether they are still the same takes a phone several milliseconds. While the model is
  // being moved, or in a simulator that draws all the time anyway, only every third to sixth bundle is asked in a picture, so a part
  // that is hidden or changes its look follows within a tenth of a second. A bundle in which something is going on is asked every
  // time. (Bones draws only when something has changed, so there the last picture has to be right: it asks all of them unless a
  // finger is moving the model.)
  function bunchTurn() {
    var t = performance.now(), d = t - BU.t; BU.t = t; BU.run = d < 80 ? BU.run + 1 : 0; BU.turn = (BU.turn + 1) % BU.K;
    return BU.run > 6 && (PC.going || SIM !== 'musculoskeletal' && look());
  }
  function bunchTurns() {                                // the same number of parts for each turn
    var n = 0, B = [], L = BU.list.slice(), i, k; L.forEach(function (c) { n += c.P.length; }); BU.K = Math.max(3, Math.min(6, Math.round(n / 220))); for (i = 0; i < BU.K; i++) B.push(0); BU.chg = true;
    L.sort(function (a, b) { return b.P.length - a.P.length; }).forEach(function (c) { k = B.indexOf(Math.min.apply(null, B)); c.turn = k; B[k] += c.P.length; });
  }
  function bunchOn(r, sc, ok, cam) {
    var i, j, k, c, m, s, e, a, h, V, first = 0, some = bunchTurn(), D = BU.now; D.length = 0;
    for (i = 0; i < BU.list.length; i++) {
      c = BU.list[i]; if (c.P.length < 4 || !c.P[c.r].material) continue;
      if (some && c.used && c.ok === ok && !(c.live > 0) && c.turn !== BU.turn) { if (c.in) { D.push(c); BU.on.push(c.mesh); } continue; }      // as in the last picture
      c.was = c.in; c.in = false; c.ok = ok; if (c.live > 0) c.live--;
      if (c.mesh && old(c)) { c.mesh.geometry.dispose(); BU.list.splice(i--, 1); dirty = BU.chg = true; continue; }
      if (!c.mesh) {                                     // asked for as soon as a few of its parts are on screen
        for (j = k = 0; j < c.P.length && k < 4; j++) if (shown(c.P[j]) && fit(c.P[j].material, ok) && !!c.P[j].geometry.index.of === !!c.fine) k++;
        if (k > 3) { c.want = true; bunchLater(); } continue;
      }
      if (!c.used && first > 2) continue;                // the graphics chip gets at most three new ones in a picture
      if (members(c, r.properties) < 4 || !fit(c.R, ok)) { if (c.was) BU.chg = true; continue; } if (!c.was) BU.chg = true;
      var l = FA && !c.fine ? c.l = FA.level(c.mesh.geometry.boundingBox, c.at, r, cam, c.l || 0) : 0;
      if (c.see) inOrder(c, cam);
      for (h = (l ? FA.ver : 0) + (c.og || 0) * 977, j = 0, V = c.V; j < V.length; j++) {
        h = (h * 33 + (V[j] ? 2 + c.G[j].g.index.version + (c.fine ? c.G[j].g.index.count : 0) : 1)) | 0; if (!V[j]) continue; e = c.G[j];
        for (k = 0; k < c.K.length; k++) { a = e.g.attributes[c.K[k]]; if (a !== e.A[k] || a.version !== e.ver[k]) { fresh(c, e, k, a); e.A[k] = a; e.ver[k] = a.version; if (c.used) c.live = 30; } }
        if (!c.same) { m = c.P[j].material.color; if (m.r !== e.cr || m.g !== e.cg || m.b !== e.cb) { paint(c, e, m); if (c.used) c.live = 30; } }
      }
      var X = c.X[l], g = c.mesh.geometry, w = 0, y, v, q;  // the triangles of the visible parts, one list for each level of far3d.js
      if (!X || X.h !== h) {                             // another choice of visible parts
        for (j = 0; j < V.length; j++) if (V[j]) { q = l && FA.list(c.G[j].g, l); w += q ? q.length : c.G[j].g.index.count; }
        if (!X || X.at.array.length < w) X = c.X[l] = {at: new T.BufferAttribute(new Uint32Array(l ? Math.ceil(w * 1.1) : Math.max(w, c.most)), 1)}; X.h = h; X.n = w; w = 0; var x = X.at.array;
        for (var z = 0; z < V.length; z++) if (V[j = c.ord ? c.ord[z] : z]) { y = c.G[j].g.index; v = c.G[j].v; q = l && FA.list(c.G[j].g, l); if (q) for (k = 0; k < q.length; k++) x[w++] = q[k] + v; else for (q = y.array, k = 0; k < y.count; k++) x[w++] = q[k] + v; }
        X.at.needsUpdate = true;
      }
      if (g.index !== X.at) g.index = X.at; if (g.drawRange.count !== X.n) g.setDrawRange(0, X.n);
      if (!c.used) { c.used = true; first++; } c.mesh.matrixWorld = c.at; c.mesh.material = c.R; c.in = true; D.push(c); BU.on.push(c.mesh);
    }
    if (!BU.on.length) { BU.mark++; BU.held = 0; BU.chg = true; return; }
    aside(D);
    if (WIN && !look()) {                                // light mode: the far walls of the vessels, one drawing step for a bundle
      for (i = 0, j = BU.on.length; i < j; i++) if (walled(BU.on[i].material)) BU.on.push(wall(BU.on[i]));
      if (BU.on.length > j) for (i = 0; i < SUB.length; i++) if ((c = SUB[i]).__r3dH !== BU.mark && c.material && c.geometry.attributes.aC && walled(c.material) && shown(c)) BU.on.push(wall(c));
    }
    if (!BU.box) { BU.box = new T.Object3D(); BU.box.name = 'r3d bundles'; BU.box.updateMatrixWorld = function () {}; }
    BU.box.children = BU.on; sc.children.push(BU.box); BU.box.parent = sc;
  }
  // The parts in the bundles are taken out of the lists that three.js walks through (place of each part, is it in view?): for
  // this picture their parents have only the other children. The short lists are kept until something changes. One part of each
  // bundle stays, with an empty layer mask: its place, which three.js works out before it draws, is the place of the bundle.
  function aside(D) {
    var L = BU.par, i, j, c, q, o, a, n = BU.mark, ok = !!L && !BU.chg;
    if (ok) for (i = 0; ok && i < L.length; i++) { q = L[i]; a = q.p.children; if (a.length !== q.n) ok = false; else for (j = 0; j < a.length; j++) if (a[j] !== q.a[j]) { ok = false; break; } }
    if (!ok) {
      n = ++BU.mark; L = BU.par = []; BU.keep.length = BU.held = 0; BU.chg = false;
      for (i = 0; i < D.length; i++) for (c = D[i], j = 0; j < c.P.length; j++) if (c.V[j]) {
        o = c.P[j]; o.__r3dH = n; BU.held++; q = o.parent; if (j === c.at0 || o.children.length || !q || q.isScene) { o.__r3dJ = n; BU.keep.push(o); continue; }
        if (q.__r3dP !== n) { q.__r3dP = n; L.push({p: q, n: 0, a: null, rest: null, was: null}); }
      }
      for (i = 0; i < L.length; i++) { q = L[i]; q.a = q.p.children.slice(); q.n = q.a.length; q.rest = q.a.filter(function (o) { return o.__r3dH !== n || o.__r3dJ === n; }); }
    }
    for (i = 0; i < L.length; i++) { q = L[i]; q.was = q.p.children; q.p.children = q.rest; } BU.out = L;
    for (i = 0; i < BU.keep.length; i++) BU.keep[i].layers.mask = 0;
  }
  // Light mode has no windows. Glass bones are all of one color, so their order among each other does not show; vessels get their
  // far wall, as in section 8, which hides whatever lies behind them. Other see-through parts are drawn one by one there.
  var GLASS = {bone: 1, cartilage: 1, airway: 1};
  // Full look: small see-through parts of the joints (SIMS.see). They are drawn far to near inside their bundle, as three.js
  // does it with single parts, and put in order again after each 10 degrees of a turn.
  function seen9(m) { var s = m && m.__r3d; return SEE && look() && s && s.K && m.transparent === true && m.opacity < 0.995 && SEE[s.K.key] || 0; }
  function inOrder(c, cam) {
    var e = cam.matrixWorld.elements, l = 1 / (Math.sqrt(e[8] * e[8] + e[9] * e[9] + e[10] * e[10]) || 1), x = e[8] * l, y = e[9] * l, z = e[10] * l, d = c.ax, i, n = c.P.length, was;
    if (d && d[0] * x + d[1] * y + d[2] * z > 0.985) return; c.ax = [x, y, z]; was = c.ord; if (!c.far) c.far = new Float32Array(n);
    for (i = 0; i < n; i++) { var q = c.G[i].g.boundingBox; c.far[i] = (q.min.x + q.max.x) * x + (q.min.y + q.max.y) * y + (q.min.z + q.max.z) * z; }
    c.ord = Array.from(c.far.keys()).sort(function (a, b) { return c.far[a] - c.far[b]; }); if (was && c.ord.some(function (v, i) { return v !== was[i]; })) c.og = (c.og || 0) + 1;
  }
  function walled(m) { return !!WIN && m.transparent === true && m.opacity >= 0.5 && solidNow(m); }
  function fit(m, ok) {                                  // solid right now, or drawn as a window or with a far wall by section 8.
    var s = m && m.__r3d; return !!s && m.visible && (m.transparent === false || seen9(m) > 0 || !look() && !!s.K && (GLASS[s.K.key] === 1 || walled(m)) || !!(ok && AO.snapFb && !AO.noSnap && WIN && s.K && (WIN[s.K.key] ? m.opacity >= WIN[s.K.key][0] : solidNow(m))));
  }
  function fresh(c, e, k, a) {                           // a part has a new color, width ...: the same in the bundle
    var g = c.mesh.geometry, b = g.attributes[c.K[k]], o = e.v * a.itemSize, n = Math.min(a.count, e.n) * a.itemSize; b.array.set(a.array.length === n ? a.array : a.array.subarray(0, n), o); if (e.p && c.K[k] === 'position') shift(b.array, o, n / 3, e.p);
    if (c.used && b.addUpdateRange) b.addUpdateRange(o, n); b.needsUpdate = true; if (c.K[k] === 'position') c.mesh.frustumCulled = false; if (FA && !c.fine) FA.touch(e.g, c.K[k]);
  }
  function bunchOff(sc) {
    if (BU.out) { for (var k = 0; k < BU.out.length; k++) BU.out[k].p.children = BU.out[k].was; BU.out = null; }
    for (var i = 0; i < BU.keep.length; i++) BU.keep[i].layers.mask = 1;
    if (BU.box) { i = sc.children.lastIndexOf(BU.box); if (i >= 0) sc.children.splice(i, 1); BU.box.parent = null; }
    BU.on = [];
  }
  function bunchDrop(e) { BU.off = true; BU.mark++; BU.err = String(e && e.stack || e); BU.list = []; BU.all.length = 0; try { console.warn('real3d: parts are drawn one by one', e); } catch (x) {} }
  // ---------------------------------------------------------------- 11. detailed shapes for what is seen up close
  // The work is in fine3d.js, which is loaded after the first pictures, so that opening a simulator takes no longer for it.
  // Not in light mode, on a device that has shown trouble, or when the visitor asked the browser to save data. Switch: ?fine=0
  var FI = null, FQ = (/[?&]fine=([01])\b/.exec(Q) || [])[1], FSIM = /^(digestive|renal|vascular|endocrine|musculoskeletal|nervous-system|reproductive|lungs|heart)$/;
  function fineStart() {
    if (fineStart.on || !look() || SAFE || FQ === '0' || !FSIM.test(SIM) || typeof Worker === 'undefined' || typeof DecompressionStream === 'undefined' || typeof WebAssembly === 'undefined') return; fineStart.on = true;
    var c = navigator.connection; if (FQ !== '1' && (c && (c.saveData || /2g/.test(c.effectiveType || '')) || W.__lite && W.__lite.soft)) return;
    W.__r3dFine = {tall: tall, base: BASE, sim: SIM, touch: TOUCH, going: function () { return PC.going; }, soft: function () { var L = PC.go; return !!(L && !PC.fix && r14() && L.k > PC.lo + 0.02 && now14() >= L.lock); },      // the picture itself can still be drawn softer
      three: function () { return T; }, poke: function () { trial(); poke(); }, changed: function () { dirty = true; poke(); }, ready: function (f) { FI = f; dirty = true; poke(); }};
    var e = D.createElement('script'); e.src = BASE + 'fine3d.js?v=8'; e.async = true; (D.head || D.documentElement).appendChild(e);
  }
  function fineDrop(e) { var f = FI; FI = null; try { f.off(); } catch (x) {} BU.list = BU.list.filter(function (c) { return !c.fine; }); try { console.warn('real3d: light shapes only', e); } catch (x) {} }
  // ---------------------------------------------------------------- 13. simpler shapes for what is far away
  // The work is in far3d.js: half of the time of a picture of the whole body went into triangles smaller than a point of the
  // screen. In light mode too. Switch: ?far=0
  var FA = null;
  function farStart() {
    if (farStart.on || /[?&]far=0\b/.test(Q) || typeof Worker === 'undefined' || typeof WebAssembly === 'undefined') return; farStart.on = true;
    W.__r3dFar = {tall: tall, base: BASE, k: CFG.far, wide: /[?&]line=0\b/.test(Q) ? 0 : WIDE, thin: THIN, three: function () { return T || findT() && T; }, held: function (o) { return o.__r3dH === BU.mark; }, busy: function () { return look() && axBusy && performance.now() < 15000; }, poke: poke, ready: function (f) { FA = f; dirty = true; poke(); }};
    var e = D.createElement('script'); e.src = BASE + 'far3d.js?v=3'; e.async = true; (D.head || D.documentElement).appendChild(e);
  }
  function farDrop(e) { var f = FA; FA = null; try { f.off(); } catch (x) {} BU.list = []; dirty = true; try { console.warn('real3d: full shapes everywhere', e); } catch (x) {} }
  // ---------------------------------------------------------------- 12. the head: ears, hair, brows, lashes
  // The skin of the simulators ends at a bald head without ears. The original scan has ears, hair and brows as parts of their
  // own. head3d.js puts them on the skin when it is first shown, and they follow it: seen, see-through, cut, painted, moved.
  var HD = null, headUp = false;
  function headStart(r, cam) {
    if (!headUp) {
      headUp = true; if (typeof DecompressionStream === 'undefined') return;
      W.__r3dHead = {tall: tall, base: BASE, touch: TOUCH, three: function () { return T; }, poke: poke, look: look, spots: SPOTS, skin: function () { return STATE.skin; }, eye: function () { return STATE.eye; }, eyes: function () { return EYES.some(shown); }, ready: function (h) { HD = h; dirty = true; poke(); }};
      var e = D.createElement('script'); e.src = BASE + 'head3d.js?v=7'; e.async = true; (D.head || D.documentElement).appendChild(e);
      if (STATE.skin && look()) mapFor(STATE.skin);
    }
    if (HD) try { HD.pre(r, SKN, cam); } catch (e) { HD = null; try { console.warn('real3d: head left as it is', e); } catch (x) {} }
  }
  // ---------------------------------------------------------------- 10. full sharpness on phones
  // A phone has 3 points for each step of the page, and the simulators draw 2 at most. Once the model is there and stands still,
  // the canvas gets the phone's own number. Section 14 says how much of it a picture uses: at most the former 2 while the
  // model moves, all of it at rest, less where the phone cannot keep up. What it costs is memory, therefore
  //   1. where a simulator puts nothing but the finished picture on its canvas, the canvas has no smooth edges of its own: they
  //      are made off screen anyway (section 7). That gives back about as much as the third point takes;
  //   2. the number of points has a limit, and nothing happens before the model has loaded;
  //   3. a mark stands in the tab during the first seconds. If the page comes back and the mark still stands, the phone has given
  //      up over it, and it stays at 2 points for a month. The same if it loses its graphics in that time.
  // Detail, distances, hair and thin lines go on being measured with 2 points (tall): the same shapes, only sharper.
  // Switches: ?sharp=0 never, ?sharp=3 even after such a failure, ?sharp=1 automatic again (kept in localStorage anat.sharp).
  var BAD10 = 'anat.sharp.bad', TRY10 = 'anat.sharp.try', SHARP = (function () {
    var q = (/[?&]sharp=([\d.]+)/.exec(Q) || [])[1], v;
    try {
      if (q !== undefined) { if (+q > 2 || +q === 0) localStorage.setItem('anat.sharp', String(Math.min(3, +q))); else localStorage.removeItem('anat.sharp'); if (+q) localStorage.removeItem(BAD10); }
      var t = +sessionStorage.getItem(TRY10) || 0, now = Date.now(); sessionStorage.removeItem(TRY10); if (t && now - t < 6e5) localStorage.setItem(BAD10, String(now));
      v = localStorage.getItem('anat.sharp'); if (v !== null && (+v > 2 || +v === 0)) return +v;
      if (now - (+localStorage.getItem(BAD10) || 0) < 2592e6) return 0;
    } catch (e) {}
    return TOUCH && W === W.top ? 3 : 0;                 // (not in frames, where a page may end several simulators at once)
  })();
  function tall(r) { var p = r.getPixelRatio(); return r.domElement.height * (p > 2 ? 2 / p : 1); }      // the height of the picture, with at most 2 points for each step of the page
  function sharpTop(r) {                                 // the most this screen can show, within the limit
    var d = W.devicePixelRatio || 1; if (!SHARP || SH.no || d < 2.05 || !T) return 0;
    var s = r.getSize(SH.v || (SH.v = new T.Vector2())); return Math.min(d, SHARP, Math.sqrt(2.4e6 / Math.max(1, s.x * s.y)));
  }
  function sharpSet(r, st) {                             // st.asked is what the simulator wants; full sharpness is 2 there
    var top = SH.up && st.asked >= 1.99 && look() ? sharpTop(r) : 0, want = top > st.asked + 0.2 ? top : st.asked;
    if (Math.abs(want - r.getPixelRatio()) >= 0.01) st.set.call(r, want);
  }
  function sharpTick(r, st) {                            // before each main picture
    if (!SHARP || SH.no || lite()) return;
    var t = performance.now(), dt = t - SH.last, s; SH.last = t;
    if (SH.up) { s = r.getSize(SH.v); if (s.x * s.y !== SH.area) { SH.area = s.x * s.y; sharpSet(r, st); } return; }      // the phone was turned: as many points as fit
    if (!SH.t0) { SH.t0 = t; if (sharpTop(r) < 2.2) { SH.no = true; return; } sharpAsk(); }
    s = r.info.memory.textures + (r.info.programs ? r.info.programs.length : 0) * 1e4; if (s !== SH.sig) { SH.sig = s; SH.news = t; }      // still loading
    if (dt < 250) { SH.acc += dt; if (++SH.n > 40) { SH.acc *= 0.5; SH.n *= 0.5; } }
    if (t - SH.t0 < 4000 || t - SH.news < 1200 || PC.going || now14() - PC.last < 400 || dt < 250 && (SH.n < 20 || SH.acc / SH.n > 40)) return;
    SH.up = true; s = r.getSize(SH.v); SH.area = s.x * s.y; sharpMark(r); sharpSet(r, st);
  }
  function sharpAsk() {                                  // simulators that only draw when something changes: one picture for it, when it is time
    var n = 0; (function ask() { if (SH.up || SH.no || ++n > 60) return; if (n > 4 && !D.hidden && performance.now() - SH.last > 600) poke(); setTimeout(ask, 1000); })();
  }
  function sharpMark(r) {
    var off = function () { clearTimeout(SH.tm); SH.mark = false; try { sessionStorage.removeItem(TRY10); } catch (e) {} };
    try { sessionStorage.removeItem(TRY); sessionStorage.setItem(TRY10, String(Date.now())); } catch (e) { return; }
    SH.mark = true; SH.tm = setTimeout(off, 15000); W.addEventListener('pagehide', off); D.addEventListener('visibilitychange', off);
    r.domElement.addEventListener('webglcontextlost', function () { if (SH.mark) sharpEnd(r, true); });
  }
  function sharpEnd(r, bad) {                            // back to what the simulator asks for
    SH.no = true; SH.up = SH.mark = false; clearTimeout(SH.tm); try { sessionStorage.removeItem(TRY10); if (bad) localStorage.setItem(BAD10, String(Date.now())); } catch (e) {}
    if (r.__r3dSh) sharpSet(r, r.__r3dSh);
  }
  // the canvas of a simulator that puts nothing but the finished picture on it
  if (TOUCH && ON && !AO.off && !lite() && /^(musculoskeletal|digestive|endocrine|renal|vascular|lungs|heart|whole)$/.test(SIM)) (function () {
    var P = HTMLCanvasElement.prototype, get = P.getContext, done = false;
    P.getContext = function (type, a) {
      if (done || !a || !a.antialias || type !== 'webgl2') return get.apply(this, arguments);
      var b = {}, k, gl; for (k in a) b[k] = a[k]; b.antialias = false; gl = get.call(this, type, b); if (gl) { done = true; this.__r3dAA = true; } return gl;
    };
  })();
  // ---------------------------------------------------------------- 15. surfaces that lie close together must not flicker
  // The depth of a point is kept in steps, and the steps are wide far from the camera and fine near its front plane. The
  // simulators put that plane 0.05 to 1 cm in front of the eye, for close-ups. With the whole body in view, on a phone 3 to 4 m
  // away, one step was up to 1.5 mm, and a vein on a muscle or a cut face on its organ took turns in front while the model moved.
  // So for each picture the front plane goes to just before the nearest part that can be seen, and back after it.
  // A third of the parts is measured in each picture. For the others counts what was measured last, less the way the camera has
  // come since and what its turn can bring closer.
  var N15 = [], n15 = 0;
  function nearest(cam) {
    var e = cam.matrixWorld.elements, l = Math.sqrt(e[8] * e[8] + e[9] * e[9] + e[10] * e[10]) || 1, fx = -e[8] / l, fy = -e[9] / l, fz = -e[10] / l, x = e[12], y = e[13], z = e[14], best, all = cam.far, stop = cam.near / 0.6, i, k, o, b, m, c, R, d, q;
    n15 = (n15 + 1) % 3;
    for (k = 0; k < 3; k++) {
      q = N15[k]; if (q && k !== n15 && q.n === ALLM.length && q.cam === cam && BU.run > 6) { all = Math.min(all, q.best - Math.sqrt((q.x - x) * (q.x - x) + (q.y - y) * (q.y - y) + (q.z - z) * (q.z - z)) - 320 * Math.sqrt((q.fx - fx) * (q.fx - fx) + (q.fy - fy) * (q.fy - fy) + (q.fz - fz) * (q.fz - fz))); if (!(all > stop)) return 0; continue; }
      if (!q) q = N15[k] = {}; best = cam.far; q.n = -1;
      for (i = k; i < ALLM.length; i += 3) {
        o = ALLM[i]; b = o.geometry.boundingSphere; if (!b) { o.geometry.computeBoundingSphere(); b = o.geometry.boundingSphere; if (!b) return 0; } m = o.matrixWorld.elements; c = b.center;
        R = b.radius * Math.sqrt(Math.max(m[0] * m[0] + m[1] * m[1] + m[2] * m[2], m[4] * m[4] + m[5] * m[5] + m[6] * m[6], m[8] * m[8] + m[9] * m[9] + m[10] * m[10]));
        d = (m[0] * c.x + m[4] * c.y + m[8] * c.z + m[12] - x) * fx + (m[1] * c.x + m[5] * c.y + m[9] * c.z + m[13] - y) * fy + (m[2] * c.x + m[6] * c.y + m[10] * c.z + m[14] - z) * fz;
        if (!(d + R > 0)) { if (d !== d || R !== R) return 0; continue; } d -= R; if (d < best && shown(o)) { best = d; if (d <= stop) return 0; }      // (a part without a size: no guess)
      }
      q.n = ALLM.length; q.cam = cam; q.best = best; q.x = x; q.y = y; q.z = z; q.fx = fx; q.fy = fy; q.fz = fz; all = Math.min(all, best);
    }
    return all * 0.6;
  }
  function draw(r, self, inner, args, sc, cam) {
    if (!ON) return aoOk(r, sc, cam) ? aoDraw(r, self, inner, args, sc, cam) : inner.apply(self, args);
    var nr = 0, n0 = cam && cam.near;
    if (cam && cam.isPerspectiveCamera && (!cam.parent || cam.parent === sc) && NEARER) { cam.updateMatrixWorld(); nr = nearest(cam); if (nr > n0 * 1.2 && nr < cam.far * 0.5) { cam.near = nr; cam.updateProjectionMatrix(); } else nr = 0; }
    try { return draw1(r, self, inner, args, sc, cam); } finally { if (nr) { cam.near = n0; cam.updateProjectionMatrix(); } }
  }
  var NEARER = !/[?&]near=0\b/.test(Q), TWO = null;
  function draw1(r, self, inner, args, sc, cam) {
    var ok = aoOk(r, sc, cam); if (!BU.n++ && (WIN || !BU.off)) trial(r); if (BU.n === 3) { setTimeout(farStart, 250); setTimeout(fineStart, 900); }
    if (cam && cam.position) try { moving(r, cam); } catch (e) {}
    if (!BU.off) try { bunchOn(r, sc, ok && !AO.plain, cam); } catch (e) { bunchOff(sc); bunchDrop(e); }
    if (FA) try { FA.on(r, cam); } catch (e) { farDrop(e); }
    if (!ok) PXU.value = T && cam && r.getDrawingBufferSize && look() ? point(cam, Math.max(1, r.getDrawingBufferSize(TWO || (TWO = new T.Vector2())).y)) * Math.max(1, r.getPixelRatio() / 2) : 0;
    DRAWS = true; try { return ok ? aoDraw(r, self, inner, args, sc, cam) : inner.apply(self, args); }
    finally { DRAWS = false; if (FA) FA.off(); BU.last = BU.on.length ? BU.held : 0; if (BU.on.length) bunchOff(sc); }
  }
  function attach(r) {
    if (!r || r.__r3d || typeof r.render !== 'function' || !r.domElement) return;
    r.__r3d = 1; var inner = r.render, armed = null;
    // lite.js keeps three's own drawing call as st._r and decides when it runs: the depth shading goes around that call,
    // so lite.js still counts, times and prepares every picture exactly as before
    var st = r.__lite && typeof r.__lite._r === 'function' ? r.__lite : null;
    if (st) {
      var core = st._r;
      st._r = function (sc, cam) {
        return armed !== sc || st.dry || r.getRenderTarget() ? core.apply(this, arguments) : draw(r, this, core, arguments, sc, cam);
      };
    }
    var sh = null;
    if (SHARP && typeof r.setPixelRatio === 'function' && typeof r.getPixelRatio === 'function') {
      sh = r.__r3dSh = {set: r.setPixelRatio, asked: r.getPixelRatio()};
      r.setPixelRatio = function (v) {
        if (typeof v !== 'number' || !(v > 0)) return sh.set.apply(this, arguments);
        sh.asked = v; if (lite() || !SH.up) return sh.set.apply(this, arguments);      // light mode sets its own sharpness
        try { sharpSet(r, sh); } catch (e) { return sh.set.apply(this, arguments); }
      };
    }
    r.render = function (sc, cam) {
      if (W.__lite && W.__lite.unseen && W.__lite.unseen(r)) return inner.apply(this, arguments);      // a lesson shows only its picture (lite.js, section 8)
      var go = false; try { go = pre(r, sc, cam); } catch (e) { fail(e); }
      if (!go && !(!ON && r.domElement.__r3dAA && T && sc === mainScene() && !r.getRenderTarget())) return inner.apply(this, arguments);
      if (go && sh) try { sharpTick(r, sh); } catch (e) {}
      armed = sc;
      try { return st ? inner.apply(this, arguments) : draw(r, this, inner, arguments, sc, cam); }
      finally { armed = null; try { post(r); } catch (e) {} }
    };
  }
  var DT = W.__THREE_DEVTOOLS__; if (!DT) DT = W.__THREE_DEVTOOLS__ = new EventTarget();
  DT.addEventListener('observe', function (e) {
    var d = e.detail; if (!d) return;
    try {
      if (d.isScene || d.isObject3D) {                   // new parts mark the scene for a fresh look before the next picture
        var P = Object.getPrototypeOf(d); while (P && !own(P, 'add')) P = Object.getPrototypeOf(P);
        if (P && !P.__r3dAdd) { P.__r3dAdd = 1; var add = P.add; P.add = function () { dirty = true; return add.apply(this, arguments); }; }
      } else attach(d);
    } catch (err) {}
  });
  if (W.__lite && W.__lite.all) W.__lite.all.forEach(function (st) { try { attach(st.r); } catch (e) {} });

  W.Real3D = {
    quickNormals: quickNormals,       // for a page that has three.js before this file finds it (the brain)
    get on() { return ON; }, get look() { return look(); },
    set: function (v) {
      v = !!v; try { if (v) localStorage.removeItem('anat.r3d'); else localStorage.setItem('anat.r3d', 'off'); } catch (e) {}
      if (v === ON) return; if (!v) { ON = false; restore(); } else { ON = true; GEN++; dirty = true; wasLook = null; }
      poke();
    },
    rescan: function () { dirty = true; scanT = -1e9; },
    solid: solidly, noise: function (t, r) { if (t) gotT(t); return noise(r); },
    depth: function (v) { if (v === undefined) return !AO.off && !AO.bad; AO.off = !v; try { if (v) localStorage.removeItem('anat.r3d.ao'); else localStorage.setItem('anat.r3d.ao', 'off'); } catch (e) {} if (!v) aoDrop(); poke(); },
    stats: function () {
      var k = {}, o; for (o in STATE) k[o] = STATE[o].n;
      return {on: ON, look: look(), safe: SAFE, sim: SIM, three: T ? T.REVISION : null, sharp: !SHARP ? 'off' : SH.up ? 'full' : SH.no ? 'not here' : 'waiting', seen: seen, taken: taken, depth: AO.off ? 'off' : AO.bad ? 'failed' : AO.n, solidCopy: AO.noSnap ? 'off' : !!AO.snapped, pace: {share: PC.k, moving: PC.go && PC.go.k, still: PC.calm && PC.calm.k, ms: Math.round(PC.ms * 10) / 10}, fibersLeft: axQueue.length + axOpen, fiberJobs: [axQueue.length, axOpen, axBusy, !!axW], detail: FI ? FI.stats() : null, bundles: BU.off ? 'off' : [BU.list.filter(function (c) { return c.mesh; }).length, BU.last], kinds: k, pictures: Object.keys(PICS).filter(function (p) { return PICS[p].c && PICS[p].n; }), left: Object.keys(UNK)};
    },
    kindOf: kindOf, nameOf: nameOf
  };
})();
