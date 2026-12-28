/* real3d.js: real tissue surfaces for the 3D simulators. One shared file, loaded right after lite.js:
     <script src="../real3d.js?v=N" data-three="three.module.min.js"></script>

   The simulators draw their anatomy with plain three.js materials: one flat color per part. This file finds every
   lit tissue material in a simulator's main scene and adds, in the material's own shader:

   1. Surface   a tiling picture of the tissue (color changes, relief, small vessels or fat) from ../tex/<tissue>_c.webp
                and _n.webp, laid on by position, so no mesh needs texture coordinates. Three projections are blended by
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
   Phones can try full sharpness (3 pixels per point) with ?sharp=3, see section 9.
   In light mode (lite.js) only the speed part runs. If a patched shader fails to build on some device, everything is
   put back and stays off for that visit.

   window.Real3D = {on, look, set(on), stats(), rescan()}
   The pictures are made by tools/tex/gen.py. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.Real3D) return;
  var me = D.currentScript, BASE = W.REAL3D_BASE || (me && me.src ? me.src.replace(/[^/]*$/, '') : '../');
  var TEXV = '6';                                      // bump when the pictures in ../tex change
  var SIM = (location.pathname.replace(/[^/]*$/, '').match(/([a-z0-9-]+)\/$/i) || [])[1] || '';
  var Q = location.search || '';
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; }
  var ON = /[?&]r3d=1\b/.test(Q) ? true : !(/[?&]r3d=0\b/.test(Q) || ls('anat.r3d') === 'off' || ss('anat.r3d.err'));
  function lite() { return !!(W.__lite && W.__lite.on); }
  function look() { return ON && !lite(); }

  // ---------------------------------------------------------------- 1. tissues
  // t   picture name in ../tex            cm   size of one tile of the picture in centimeters (the models are in cm)
  // n   strength of the relief            c    strength of the color changes      o   strength of the second color
  // c2  second color (vessels, fat, fascia), where the picture's mask says so     r   how much the relief roughens
  // f   wet film strength                 fs   softness of its highlights         w   how far light wraps into shadow
  // s   strength of the soaked-in light   st   its tint                           cr, cs  coarse copy: scale and strength
  // fib fibers run along one axis (the face across the fibers is left out)        ax  find that axis for each mesh
  // thin tubes thinner than about this radius (cm) lose the second color and most of the color changes: a sheath on a fine vessel reads as stripes
  var KIND = {
    muscle:    {t: 'muscle',    cm: 5.0, n: 0.95, c: 1.0,  o: 0.4,  c2: 0xd9b3a6, r: 0.5,  f: 0.55, fs: 0.10, w: 0.45, s: 0.8,  st: [1, 0.28, 0.2],   cr: 0.27, cs: 0.28, fib: 1, ax: 1},
    tendon:    {t: 'tendon',    cm: 3.5, n: 0.7,  c: 0.9,  o: 0.45, c2: 0xc9ab9c, r: 0.4,  f: 0.5,  fs: 0.12, w: 0.3,  s: 0.5,  st: [1, 0.6, 0.45],   cr: 0.3,  cs: 0.35, fib: 1, ax: 1},
    bone:      {t: 'bone',      cm: 8.0, n: 0.75, c: 1.0,  o: 0.8,  c2: 0x5a3d2a, r: 0.5,  f: 0.16, fs: 0.28, w: 0.15, s: 0.12, st: [1, 0.7, 0.5],    cr: 0.21, cs: 0.5},
    tooth:     {t: 'cartilage', cm: 2.0, n: 0.15, c: 0.3,  o: 0.0,  c2: 0xffffff, r: 0.1,  f: 0.8,  fs: 0.06, w: 0.3,  s: 0.3,  st: [1, 0.9, 0.8],    cr: 0.3,  cs: 0.2},
    cartilage: {t: 'cartilage', cm: 4.0, n: 0.4,  c: 0.8,  o: 0.5,  c2: 0xe9d9c9, r: 0.3,  f: 0.6,  fs: 0.10, w: 0.5,  s: 0.6,  st: [0.95, 0.8, 0.75], cr: 0.3, cs: 0.4},
    fat:       {t: 'fat',       cm: 3.2, n: 1.0,  c: 1.0,  o: 0.9,  c2: 0xb32a1e, r: 0.4,  f: 0.6,  fs: 0.10, w: 0.6,  s: 0.9,  st: [1, 0.6, 0.25],   cr: 0.22, cs: 0.5},
    organ:     {t: 'organ',     cm: 6.0, n: 0.4,  c: 0.6,  o: 0.5,  c2: 0x3f0f14, r: 0.3,  f: 0.9,  fs: 0.07, w: 0.35, s: 0.7,  st: [1, 0.2, 0.15],   cr: 0.2,  cs: 0.35},
    gland:     {t: 'gland',     cm: 2.6, n: 0.9,  c: 1.0,  o: 0.8,  c2: 0xf0cf8a, r: 0.4,  f: 0.55, fs: 0.10, w: 0.5,  s: 0.8,  st: [1, 0.45, 0.3],   cr: 0.25, cs: 0.45},
    gut:       {t: 'gut',       cm: 7.0, n: 0.5,  c: 1.0,  o: 1.0,  c2: 0x991a1a, r: 0.3,  f: 0.8,  fs: 0.08, w: 0.5,  s: 0.9,  st: [1, 0.3, 0.22],   cr: 0.23, cs: 0.5},
    mucosa:    {t: 'mucosa',    cm: 3.5, n: 0.6,  c: 1.0,  o: 0.7,  c2: 0x8f1c22, r: 0.3,  f: 0.9,  fs: 0.07, w: 0.5,  s: 0.9,  st: [1, 0.3, 0.25],   cr: 0.27, cs: 0.4},
    brain:     {t: 'brain',     cm: 5.0, n: 0.5,  c: 0.9,  o: 0.9,  c2: 0x9e1a1f, r: 0.3,  f: 0.7,  fs: 0.08, w: 0.5,  s: 0.8,  st: [1, 0.4, 0.4],    cr: 0.22, cs: 0.4},
    vessel:    {t: 'vessel',    cm: 3.0, n: 0.8,  c: 1.0,  o: 0.3,  c2: 0xd9a798, r: 0.6,  f: 0.55, fs: 0.13, w: 0.45, s: 0.8,  st: [1, 0.3, 0.25],   cr: 0.3,  cs: 0.6, thin: 0.45},
    nerve:     {t: 'nerve',     cm: 1.6, n: 1.0,  c: 1.0,  o: 0.6,  c2: 0xf3e6c4, r: 0.4,  f: 0.6,  fs: 0.11, w: 0.5,  s: 0.6,  st: [1, 0.75, 0.4],   cr: 0.3,  cs: 0.35, fib: 1, ax: 1},
    skin:      {t: 'skin',      cm: 3.0, n: 0.55, c: 0.9,  o: 0.5,  c2: 0xc97a70, r: 0.3,  f: 0.22, fs: 0.30, w: 0.4,  s: 0.7,  st: [1, 0.35, 0.25],  cr: 0.2,  cs: 0.4},
    lung:      {t: 'lung',      cm: 5.0, n: 0.6,  c: 1.0,  o: 0.8,  c2: 0x3a3a44, r: 0.3,  f: 0.7,  fs: 0.08, w: 0.5,  s: 0.8,  st: [1, 0.4, 0.35],   cr: 0.2,  cs: 0.45},
    membrane:  {t: 'membrane',  cm: 5.0, n: 0.5,  c: 0.9,  o: 0.7,  c2: 0xa32a26, r: 0.3,  f: 0.85, fs: 0.07, w: 0.5,  s: 0.6,  st: [1, 0.6, 0.5],    cr: 0.25, cs: 0.35},
    valve:     {t: 'membrane',  cm: 3.0, n: 0.3,  c: 0.6,  o: 0.2,  c2: 0xa32a26, r: 0.2,  f: 0.7,  fs: 0.08, w: 0.6,  s: 0.8,  st: [1, 0.7, 0.55],   cr: 0.3,  cs: 0.3},
    heart:     {t: 'heart',     cm: 6.0, n: 0.7,  c: 1.0,  o: 0.55, c2: 0xe8d29c, r: 0.4,  f: 0.8,  fs: 0.08, w: 0.4,  s: 0.8,  st: [1, 0.25, 0.18],  cr: 0.23, cs: 0.45},
    clot:      {t: 'clot',      cm: 3.0, n: 0.8,  c: 1.0,  o: 0.5,  c2: 0x2a0508, r: 0.3,  f: 1.0,  fs: 0.06, w: 0.2,  s: 0.4,  st: [1, 0.1, 0.1],    cr: 0.3,  cs: 0.4}
  };

  // exact category words the simulators already carry (userData.cat, part.c, cls ...). null = not tissue, leave alone.
  var CATS = {
    bone: 'bone', rib: 'bone', vert: 'bone', tooth: 'tooth',
    cart: 'cartilage', cart_l: 'cartilage', cart2: 'cartilage', cartilage: 'cartilage', trach: 'cartilage', air: 'cartilage',
    muscle: 'muscle', acc: 'muscle', abd: 'muscle', icm: 'muscle', diaph: 'muscle', pap: 'muscle', mouthm: 'muscle', floor: 'muscle', bsph: 'muscle', bneck: 'muscle',
    lig: 'tendon', fibro: 'tendon', valve: 'valve', avx: 'valve',
    pfat: 'fat', kfat: 'fat', breast: 'fat',
    liver: 'organ', spleen: 'organ', kid: 'organ', kidney: 'organ', kcortex: 'organ', kmed: 'organ', kpap: 'organ', kcaps: 'organ',
    gland: 'gland', gland2: 'gland', thymus: 'gland', adr: 'gland', adrenal: 'gland', para: 'gland', panc: 'gland', prostate: 'gland', ptz: 'gland', pcz: 'gland', ppz: 'gland',
    testis: 'gland', ovary: 'gland', bsv: 'gland', sv: 'gland', epid: 'gland', node: 'gland',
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
    dev: null, cond: null, nucleus: null, csf: null, vent: null, space: null, pleura: null, kurine: null, burine: null, eye: null, neph: null, lob: null, perit: null
  };
  // broad category words: the name decides first, this is the fallback
  var BROAD = {organ: 'organ', gut: 'gut', uro: 'gut', male: 'gland', repro: 'gut', deep: 'brain', mouth: 'mucosa', wall: 'muscle', connective: 'tendon', preg: 'gut',
    vessel: 'vessel', chest: 'muscle'};
  // per simulator: other meanings of a word, and parts that keep their own surface
  var SIMS = {
    heart: {cats: {wall: null, pap: null, node: null}},
    lungs: {cats: {lobe: null, pleura: null}},                    // the lobes keep their own breathing surface
    'brain-sim': {def: 'brain', film: 0.7},
    // the body around the organs, see section 8: [lowest opacity that still counts as the normal look, layer from the inside out]
    renal: {win: {bone: [0.3, 2], cartilage: [0.3, 2], muscle: [0.4, 2], tendon: [0.4, 2], organ: [0.25, 1], gut: [0.25, 1], gland: [0.25, 1]}},
    digestive: {win: {bone: [0.3, 2], cartilage: [0.3, 2], muscle: [0.25, 2], tendon: [0.4, 2], lung: [0.15, 1]}},
    vascular: {win: {bone: [0.25, 2], cartilage: [0.25, 2], organ: [0.3, 1], gut: [0.3, 1], gland: [0.3, 1], brain: [0.5, 1]}},
    endocrine: {win: {bone: [0.2, 2], cartilage: [0.2, 2], muscle: [0.4, 2], tendon: [0.4, 2], organ: [0.4, 1], gut: [0.2, 1], gland: [0.4, 1], brain: [0.2, 1], heart: [0.4, 1], vessel: [0.6, 1], lung: [0.1, 1], fat: [0.4, 2]}}
  };
  var CFG = SIMS[SIM] || {}, WIN = CFG.win || null;
  if (CFG.cats) for (var ck in CFG.cats) { CATS[ck] = CFG.cats[ck]; delete BROAD[ck]; }

  // names. PRE is asked before the category words: things that are never tissue, whatever category they sit in.
  var PRE = [
    [/uterine tube|fallopian|auditory tube|bile duct/, 'gut'],
    [/tendinous|aponeuros|central tendon/, 'tendon'],
    [/(rectus|tendon|synovial|carotid|femoral|axillary|fascial|dural|nerve|optic nerve) sheath/, 'membrane'],
    [/catheter|\btubes?\b|\bcuff\b|flange|\bwires?\b|pacing|pacemaker|\bleads?\b|needle|stent|\bpump|cannula|\bdrains?\b|balloon|device|\bclips?\b|suture|staple|implant|screw|\bplate\b|\brod\b|electrode|sensor\b|\bprobe|towel|drape|\bpads?\b|ventilator|circuit|sheath|\bcoil|filter|graft|prosthe|\bmesh\b|\bbag\b|monitor|\bbolt\b|\bshunt|mechanical|oxygenator|scope\b|trocar|\bport\b|occluder/, null],
    [/urine|fluid|\bcsf\b|effusion|ascites|\bbile\b|\bair\b|\bgas\b|\bpus\b|edema|\bwater|lumen|cavity|\bspace\b|lateral ventricle|third ventricle|fourth ventricle|cistern|aqueduct|\bstones?\b|calcul|contents|inguinal ring|\bpouch\b|\bfossa\b(?! fat)/, null],
    [/eyeball|\beyes?\b|cornea|sclera|\blens\b|\biris\b|\bretina\b|vitreous|pupil/, null]
  ];
  // NAMES is asked after them, first match wins.
  var NAMES = [
    [/clot|thromb|hematoma|hemorrhage|\bbleed|embol|\bblood\b/, 'clot'],
    [/tooth|teeth|incisor|\bmolar|canine|premolar|enamel/, 'tooth'],
    [/\bnodes?\b|lymph/, 'gland'],
    [/cartilage|\bdis[ck]s?\b|meniscus|labrum|trachea|bronch|larynx|epiglott|cricoid|arytenoid/, 'cartilage'],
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
    return str(u.name) || (c && (str(c.n) || str(c.name))) || str(u.n) || str(o.name) || (o.parent ? str(o.parent.name) : '');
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
  function gotT(t) { if (!T && t && t.Texture && t.ShaderChunk) { T = t; dirty = true; } }
  function findT() {
    if (T) return T;
    if (W.__X3D && W.__X3D.THREE) gotT(W.__X3D.THREE);
    if (!T && W.THREE) gotT(W.THREE);
    return T;
  }
  var threeUrl = me && me.getAttribute('data-three');
  if (threeUrl && ON) { try { import(new URL(threeUrl, location.href).href).then(gotT, function () {}); } catch (e) {} }

  var blankC = null, blankN = null;
  function blanks() {
    if (blankC) return;
    blankC = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); blankC.needsUpdate = true;
    blankN = new T.DataTexture(new Uint8Array([128, 128, 0, 255]), 1, 1); blankN.needsUpdate = true;
  }
  var aniso = 4;
  function picture(url, cb) {
    function mk(src) {
      var t = new T.Texture(src); t.wrapS = t.wrapT = T.RepeatWrapping; t.flipY = false; t.generateMipmaps = true;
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
    var d = KIND[key], c2 = lin(d.c2), film = CFG.film === undefined ? 1 : CFG.film;
    K = STATE[key] = {key: key, d: d, n: 0,
      uC: {value: blankC}, uN: {value: blankN},
      uA: {value: [1 / d.cm, d.n, d.c, d.o]}, uB: {value: [c2[0], c2[1], c2[2], d.r]},
      uF: {value: [d.f * film, d.fs, d.w, d.s]}, uS: {value: [d.st[0], d.st[1], d.st[2], 0]}, uM: {value: [d.cr, d.cs, d.thin || 0, d.fib ? 0 : 1]}};
    var T2 = PICS[d.t] || (PICS[d.t] = {users: [], c: null, n: null});
    T2.users.push(K);
    if (T2.c) K.uC.value = T2.c; if (T2.n) K.uN.value = T2.n;
    if (!T2.req) {
      T2.req = true;
      picture(BASE + 'tex/' + d.t + '_c.webp?v=' + TEXV, function (t) { T2.c = t; T2.users.forEach(function (k) { k.uC.value = t; }); poke(); });
      picture(BASE + 'tex/' + d.t + '_n.webp?v=' + TEXV, function (t) { T2.n = t; T2.users.forEach(function (k) { k.uN.value = t; }); poke(); });
    }
    return K;
  }
  var PICS = {};
  function poke() { try { if (W.__X3D && typeof W.__X3D.redraw === 'function') W.__X3D.redraw(); } catch (e) {} }

  // ---------------------------------------------------------------- 3. the shader
  var TAG = 'r3d4';
  var V_DECL = '\nvarying vec3 vR3dP;\nvarying vec3 vR3dN;\nvarying vec3 vR3dT;\nvarying vec3 vR3dA;\nvarying vec3 vR3dB;\nattribute vec4 r3dAx;\nattribute vec3 r3dQ;\n';
  var V_MAIN = '\n{ float r3s = length( modelMatrix[ 0 ].xyz );\n' +
    '  vec3 r3a = r3dAx.xyz; float r3l = dot( r3a, r3a );\n' +
    '  r3a = r3l > 0.1 ? r3a * inversesqrt( r3l ) : vec3( 0.0, 1.0, 0.0 );\n' +
    // the frame across the fibers; along a followed course it is built from the axis that course never runs along (section 5)
    '  bool r3f = r3l > 0.1 && r3dAx.w < -0.1;\n' +
    '  vec3 r3r = r3f ? ( r3dAx.w > -0.5 ? vec3( 1.0, 0.0, 0.0 ) : r3dAx.w > -0.8 ? vec3( 0.0, 1.0, 0.0 ) : vec3( 0.0, 0.0, 1.0 ) ) : ( abs( r3a.z ) < 0.9 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 ) );\n' +
    '  vec3 r3t = normalize( cross( r3a, r3r ) + vec3( 1e-6, 0.0, 1e-6 ) );\n' +
    '  vec3 r3b = cross( r3t, r3a ); vec3 r3p = position * r3s;\n' +
    '  vR3dP = r3f ? r3dQ * r3s : vec3( dot( r3p, r3t ), dot( r3p, r3a ), dot( r3p, r3b ) );\n' +
    '  vR3dN = vec3( dot( normal, r3t ), dot( normal, r3a ), dot( normal, r3b ) );\n' +
    '  vR3dT = normalize( normalMatrix * r3t ); vR3dA = normalize( normalMatrix * r3a ); vR3dB = normalize( normalMatrix * r3b ); }\n';
  var F_DECL = '\nuniform sampler2D r3dC;\nuniform sampler2D r3dN;\nuniform vec4 r3dA;\nuniform vec4 r3dB;\nuniform vec4 r3dF;\nuniform vec4 r3dS;\nuniform vec4 r3dM;\n' +
    'varying vec3 vR3dP;\nvarying vec3 vR3dN;\nvarying vec3 vR3dT;\nvarying vec3 vR3dA;\nvarying vec3 vR3dB;\n' +
    'vec3 r3dNs = vec3( 0.0, 0.0, 1.0 );\nvec3 r3dNf = vec3( 0.0, 0.0, 1.0 );\nfloat r3dOn = 0.0;\nfloat r3dFd = 1.0;\nfloat r3dVar = 0.0;\nfloat r3dSo = 0.0;\n' +
    // two soft lamps that stay with the camera (view space): a large one up and to the left, a small one to the right
    'vec3 r3dLamp( vec3 d, float k, float g ) {\n' +
    '  float a = dot( d, vec3( -0.45, 0.72, 0.53 ) ), b = dot( d, vec3( 0.74, 0.28, 0.61 ) );\n' +
    '  return vec3( 1.0, 0.97, 0.92 ) * ( ( exp( ( a - 1.0 ) * k ) * 16.0 + exp( ( b - 1.0 ) * k * 2.2 ) * 7.0 ) * g ) + vec3( 0.8, 0.88, 1.0 ) * ( 0.03 + 0.09 * smoothstep( -0.3, 0.9, d.y ) );\n' +
    '}\n';
  // color, second color and roughness: placed after the roughness is known and before the lights are worked out
  var F_COLOR = '\nvec3 r3nx = vec3( 0.5, 0.5, 0.0 ), r3ny = r3nx, r3nz = r3nx; vec3 r3w = vec3( 0.0 );\n' +
    'if ( opacity > 0.55 ) {\n' +
    '  r3dOn = 1.0;\n' +
    '  r3w = abs( normalize( vR3dN ) ); r3w *= r3w; r3w *= r3w; r3w.y *= r3dM.w; r3w /= ( r3w.x + r3w.y + r3w.z + 1e-5 );\n' +
    '  vec3 r3p = vR3dP * r3dA.x;\n' +
    '  vec3 r3dx = dFdx( r3p ), r3dy = dFdy( r3p );\n' +
    '  r3dFd = 1.0 - 0.7 * smoothstep( 2.0, 6.5, 0.5 * log2( max( dot( r3dx, r3dx ), dot( r3dy, r3dy ) ) + 1e-12 ) + 10.0 );\n' +
    '  vec2 r3ux = r3p.zy + vec2( 0.37, 0.11 ), r3uy = r3p.xz + vec2( 0.71, 0.53 ), r3uz = r3p.xy;\n' +
    '  r3nx = texture2D( r3dN, r3ux ).rgb; r3ny = texture2D( r3dN, r3uy ).rgb; r3nz = texture2D( r3dN, r3uz ).rgb;\n' +
    '  vec3 r3c = ( texture2D( r3dC, r3ux ).rgb * r3w.x + texture2D( r3dC, r3uy ).rgb * r3w.y + texture2D( r3dC, r3uz ).rgb * r3w.z ) * 2.0;\n' +
    '  vec3 r3q = r3p * r3dM.x;\n' +
    '  float r3g = ( texture2D( r3dC, r3q.zy + 0.19 ).g * r3w.x + texture2D( r3dC, r3q.xz + 0.63 ).g * r3w.y + texture2D( r3dC, r3q.xy + 0.41 ).g * r3w.z ) * 2.0;\n' +
    '  float r3th = 1.0, r3so = 1.0;\n' +
    '  #ifdef R3D_SOFT\n    r3dSo = R3D_SOFT; r3so = 1.0 - 0.6 * R3D_SOFT; roughnessFactor *= 1.0 - 0.25 * R3D_SOFT;\n  #endif\n' +          // a simulator's own share of tendon in a muscle
    '  if ( r3dM.z > 0.0 ) {\n' +                        // how sharply the surface curves here, about 1 / radius of a tube, in 1 / cm
    '    vec3 r3nn = normalize( vR3dN ), r3ka = dFdx( r3nn ), r3kb = dFdy( r3nn ), r3pa = dFdx( vR3dP ), r3pb = dFdy( vR3dP );\n' +
    '    r3th = 1.0 - smoothstep( 0.6 / r3dM.z, 1.2 / r3dM.z, sqrt( ( dot( r3ka, r3ka ) + dot( r3kb, r3kb ) ) / ( dot( r3pa, r3pa ) + dot( r3pb, r3pb ) + 1e-9 ) ) );\n' +
    '  }\n' +
    '  r3c = mix( vec3( 1.0 ), r3c, r3dA.z * r3so * ( 0.4 + 0.6 * r3th ) ) * mix( 1.0, r3g, r3dM.y * r3so );\n' +
    '  diffuseColor.rgb *= R3D_TONE( r3c );\n' +
    '  float r3o = r3nx.b * r3w.x + r3ny.b * r3w.y + r3nz.b * r3w.z;\n' +
    '  diffuseColor.rgb = mix( diffuseColor.rgb, r3dB.rgb, saturate( r3o * r3dA.w * r3th * r3so ) );\n' +
    '  roughnessFactor = clamp( roughnessFactor * ( 1.0 + r3dB.w * ( 1.0 - r3c.g ) * 3.0 ), 0.05, 1.0 );\n' +
    '}\n';
  // relief: the three projected slopes are turned into one change of the surface direction, in view space
  var F_NORMAL = '\nr3dNs = normal; r3dNf = normal;\n' +
    'if ( r3dOn > 0.5 ) {\n' +
    '  vec2 r3tx = r3nx.rg * 2.0 - 1.0, r3ty = r3ny.rg * 2.0 - 1.0, r3tz = r3nz.rg * 2.0 - 1.0;\n' +
    '  vec3 r3d = vec3( 0.0, r3tx.y, r3tx.x ) * r3w.x + vec3( r3ty.x, 0.0, r3ty.y ) * r3w.y + vec3( r3tz.x, r3tz.y, 0.0 ) * r3w.z;\n' +
    '  float r3s = r3dA.y * r3dFd;\n' +
    '  #ifdef R3D_SOFT\n    r3s *= 1.0 - 0.35 * R3D_SOFT;\n  #endif\n' +
    '  #ifdef DOUBLE_SIDED\n    r3s *= gl_FrontFacing ? 1.0 : -1.0;\n  #endif\n' +
    '  #ifdef FLIP_SIDED\n    r3s = -r3s;\n  #endif\n' +
    '  vec3 r3v = ( normalize( vR3dT ) * r3d.x + normalize( vR3dA ) * r3d.y + normalize( vR3dB ) * r3d.z ) * r3s;\n' +
    '  normal = normalize( r3dNs + r3v ); r3dNf = normalize( r3dNs + r3v * 0.55 );\n' +
    '  vec3 r3gx = dFdx( normal ), r3gy = dFdy( normal ); r3dVar = min( dot( r3gx, r3gx ) + dot( r3gy, r3gy ), 0.6 );\n' +
    '  roughnessFactor = min( 1.0, sqrt( roughnessFactor * roughnessFactor + min( r3dVar * 0.5, 0.25 ) ) );\n' +
    '}\n';
  // wet film: reflections of the two lamps, strongest at a glancing angle
  var F_FILM = '\nif ( r3dOn > 0.5 ) {\n' +
    '  vec3 r3e = isOrthographic ? vec3( 0.0, 0.0, 1.0 ) : normalize( vViewPosition );\n' +
    '  float r3k = 1.0 - saturate( dot( r3dNf, r3e ) ); float r3k2 = r3k * r3k;\n' +
    '  float r3lk = 1.0 / ( r3dF.y * r3dF.y ), r3lw = 1.0 / ( 1.0 / r3lk + r3dVar * 0.6 );\n' +
    '  reflectedLight.indirectSpecular += r3dLamp( reflect( - r3e, r3dNf ), r3lw, r3lw / r3lk ) * ( ( 0.04 + 0.96 * r3k2 * r3k2 * r3k ) * r3dF.x );\n' +
    '}\n';
  // the window in a solid part where an organ lies behind it (section 8). An opacity of 2 says: the solid share of the part,
  // an opacity of 3: its glass share, which are the points with an organ right behind them
  var A_OUT = '#include <opaque_fragment>';
  var W_DECL = '\nuniform highp sampler2D r3dW;\nuniform vec4 r3dWp;\nfloat r3dWin = 0.0;\n';
  var W_MAIN = '\nif ( opacity > 1.5 ) {\n' +
    '  vec2 r3wu = gl_FragCoord.xy * r3dWp.xy; float r3wz = gl_FragCoord.z, r3wd = texture2D( r3dW, r3wu ).x;\n' +
    '  if ( ( opacity > 2.5 ) != ( r3wd > r3wz && r3wd < 0.999999 ) ) discard;\n' +
    '  float r3ws = 0.0, r3wk = 0.001, r3wn = opacity > 2.5 ? 1.0 : 0.0, r3wm = 1.0;\n' +
    '  for ( int i = 0; i < 16; i ++ ) {\n' +
    '    float a = ( float( i ) + 0.5 ) / 16.0, th = float( i ) * 2.39996, k = 1.0 - 0.7 * a;\n' +
    '    float t = texture2D( r3dW, r3wu + vec2( cos( th ), sin( th ) ) * ( sqrt( a ) * r3dWp.z ) * r3dWp.xy ).x;\n' +
    '    if ( t > r3wz ) { float b = t < 0.999999 ? 1.0 : 0.0; r3wk += k; r3ws += b * k; if ( i < 5 ) { r3wn += b; r3wm += 1.0; } }\n' +      // where the organ comes through to the front it has no say

    '  }\n' +
    '  r3dWin = max( 0.5 * smoothstep( 0.02, 0.4, r3ws / r3wk ), smoothstep( 0.08, 0.92, r3wn / r3wm ) );\n' +      // clear over the organ, half clear just around it
    '}\n';
  var W_OUT = '\nif ( opacity > 1.5 ) {\n' +
    '  float r3wr = 1.0 - abs( dot( r3dNs, normalize( vViewPosition ) ) );\n' +
    '  diffuseColor.a = mix( 1.0, min( r3dWp.w + 0.75 * r3wr * r3wr, 1.0 ), r3dWin );\n' +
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
      u.r3dC = K.uC; u.r3dN = K.uN; u.r3dA = K.uA; u.r3dB = K.uB; u.r3dF = K.uF; u.r3dS = K.uS; u.r3dM = K.uM;
      vs = vs.replace(A_COMMON, A_COMMON + V_DECL).replace(RE_MAIN, function (x) { return x + V_MAIN; });
      fs = fs.replace('#define r3dOpq 1\n', '#define r3dOpq 1\n#undef USE_CLEARCOAT\n#undef USE_SHEEN\n#define R3D_TONE( c ) ' + (GAMMA ? '( c )' : '( ( c ) * ( c ) )') + '\n' + F_DECL)
        .replace(A_COLOR, F_COLOR + A_COLOR).replace(A_NORMAL, F_NORMAL + A_NORMAL).replace(A_FILM, F_FILM + A_FILM);
      var hk = lightHook(); if (hk && fs.indexOf(A_LIGHT) >= 0) fs = fs.replace(A_LIGHT, A_LIGHT + hk);
      sh.vertexShader = vs; s.drawn = true;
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
    var s = {K: tissue(key), known: false, alpha: false, drawn: false}, busy = false;
    s.orig = m.onBeforeCompile; s.hadKey = own(m, 'customProgramCacheKey'); s.keyFn = s.hadKey ? m.customProgramCacheKey : null;
    var w = function (sh, r) { s.orig.call(this, sh, r); if (ON) { try { inject(sh, s, this); } catch (e) { fail(e); } } };
    w.__r3d = s;
    // The shader's name. It never asks the material it sits on: a copy may carry this name together with another hook, and
    // the two would then ask each other forever ("Maximum call stack size exceeded" on every picture).
    w.toString = function () {
      if (busy) return String(s.orig); busy = true;    // asked from inside its own answer (a name that reads the hook): the hook underneath
      try { return (s.keyFn ? s.keyFn.call(m) : String(s.orig)) + '|' + (ON ? TAG + (look() ? 'L' : 'S') + (GAMMA ? 'g' : '') : ''); }
      finally { busy = false; }
    };
    s.kf = function () { return w.toString(); }; s.kf.__r3d = s;
    m.onBeforeCompile = w; m.customProgramCacheKey = s.kf;
    s.K.n++; m.needsUpdate = true;
    return s;
  }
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
    delete m.__r3d; m.needsUpdate = true;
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
  var axQueue = [], axBusy = false;
  function wantAxis(g, name, kind) {
    if (g.__r3dAx || !g.attributes || !g.attributes.position) return; g.__r3dAx = 1;
    if (kind === 'muscle' && !g.userData.fiber) g.userData.fiber = hint(name);
    axQueue.push(g); if (!axBusy) { axBusy = true; setTimeout(axRun, 0); }
  }
  function axRun() {
    var t0 = performance.now(), did = false;
    while (axQueue.length && performance.now() - t0 < 8) { var g = axQueue.shift(); try { did = fibers(g) || did; } catch (e) { try { console.warn('real3d: fibers', e); } catch (x) {} } }
    if (did) poke();
    if (axQueue.length) setTimeout(axRun, 10); else axBusy = false;
  }
  function fibers(g) {
    var pos = g.attributes.position; if (!pos || pos.isInterleavedBufferAttribute || !pos.array || pos.itemSize !== 3 || !T) return false;
    var a = pos.array, n = pos.count, i, j, k; if (n < 12 || n > 400000) return false;
    var AX = new Int8Array(n * 4), Q = null, any = false, H = g.userData && g.userData.fiber;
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
      var ix = g.index ? g.index.array : null, nt = Math.floor((ix ? ix.length : n) / 3), deg = new Int32Array(m + 1), ar = new Float64Array(m), tri = new Int32Array(nt * 3), t, u0, u1, u2;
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
      var G = {m: m, P: P, st: st, nb: nb, ar: ar, d: new Float64Array(m).fill(-1), AX: new Float32Array(m * 4), Q: new Float32Array(m * 3)}, seenV = new Uint8Array(m);
      for (i = 0; i < m; i++) if (!seenV[i]) { var list = walk(G, i, seenV); if (list.length >= 8 && course(G, list)) any = true; }
      if (!any) return false;
      Q = new Float32Array(n * 3);
      for (i = 0; i < n; i++) { j = vid[i]; for (k = 0; k < 4; k++) AX[i * 4 + k] = Math.round(G.AX[j * 4 + k] * 127); for (k = 0; k < 3; k++) Q[i * 3 + k] = G.Q[j * 3 + k]; }
    }
    g.setAttribute('r3dAx', new T.BufferAttribute(AX, 4, true)); if (Q) g.setAttribute('r3dQ', new T.BufferAttribute(Q, 3));
    return true;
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
  var dirty = true, scanT = -1e9, SOL = [], TMP = [], checkUntil = 0, wasLook = null, seen = 0, taken = 0, UNK = {};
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
    SOL.length = 0; CTX.length = SUB.length = 0; seen = 0; taken = 0;
    if (lk) blanks();
    sc.traverse(function (o) {
      if (!o.isMesh || !o.geometry) return;
      var mm = o.material; if (!mm) return;
      if (Array.isArray(mm)) for (var i = 0; i < mm.length; i++) one(o, mm[i], flip); else one(o, mm, flip);
    });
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
    }
    if (WIN && o.material === m) { if (s && s.K && WIN[s.K.key] !== undefined) CTX.push(o); else if (!(s && s.K && COVER[s.K.key]) && !(o.userData && (o.userData.ghost || o.userData.selglowOv)) && o.name !== 'r3d mark') SUB.push(o); }
    if (!s) return; taken++;
    SOL.push(m);
    if (s.K && s.K.d.ax && look()) wantAxis(o.geometry, nameOf(o), s.K.key);
  }
  var SOLID = WIN ? 0.79 : 0.995;                      // around organs that are drawn as windows, a nearly solid part is solid
  function solidNow(m) { return !!(m.userData && typeof m.userData.solid === 'function' && m.userData.solid()); }      // a simulator's own word on it
  function pre(r, sc) {
    if (!ON || sc !== mainScene() || (r.getRenderTarget && r.getRenderTarget())) return false;
    if (!findT() && look()) return false;
    var t = performance.now();
    if ((dirty && t - scanT > 90) || t - scanT > 700 || wasLook !== look()) {
      dirty = false; scanT = t;
      try { if (r.capabilities && r.capabilities.getMaxAnisotropy) aniso = Math.min(4, r.capabilities.getMaxAnisotropy() || 1); GAMMA = !!(T && +T.REVISION < 140 && r.outputEncoding !== undefined && r.outputEncoding !== 3001); } catch (e) {}
      scan(sc, r);
    }
    // parts that are fully solid right now are handed over as solid, for this picture only
    for (var i = 0; i < SOL.length; i++) {
      var m = SOL[i], s = m.__r3d;
      if (m.transparent === true && m.opacity >= SOLID && s && s.known && (!s.alpha || solidNow(m)) && !(s.K && COVER[s.K.key])) { TMP.push(m, m.depthWrite, m.opacity); m.transparent = false; m.depthWrite = true; m.opacity = 1; }
    }
    return true;
  }
  function post(r) {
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
  var AO = {off: /[?&]ao=0\b/.test(Q) || ls('anat.r3d.ao') === 'off' || CFG.ao === 0, bad: false, rt: null, w: 0, h: 0, fresh: false, n: 0};
  var OLD = false;                                     // three.js before its color management (r152): the brain's r128
  var FS_V = 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
  var G_UP = 'float r3up( vec3 e ) { return dot( e, vec3( 1.0, 0.00392156863, 0.0000153787005 ) ); }\n';
  var AO_F = 'uniform highp sampler2D tD;\nuniform mat4 uPI;\nuniform vec4 uA;\nuniform vec4 uR;\nuniform vec2 uPx;\nvarying vec2 vUv;\n' +
    'float dep( vec2 u ) { return texture2D( tD, u ).x; }\n' +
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
  var BL_F = 'uniform sampler2D tA;\nuniform vec2 uDir;\nvarying vec2 vUv;\n' + G_UP +
    'void main() {\n' +
    '  vec4 c = texture2D( tA, vUv ); float k = r3up( c.gba ), s = c.r, w = 1.0;\n' +
    '  for ( int i = 1; i <= 4; i ++ ) {\n' +
    '    float fi = float( i ), g = exp( - fi * fi * 0.09 ), tol = k * ( 0.004 + 0.0025 * fi );\n' +
    '    vec4 t = texture2D( tA, vUv + uDir * fi ); float q = g * max( 0.0, 1.0 - abs( r3up( t.gba ) - k ) / tol ); s += t.r * q; w += q;\n' +
    '    t = texture2D( tA, vUv - uDir * fi ); q = g * max( 0.0, 1.0 - abs( r3up( t.gba ) - k ) / tol ); s += t.r * q; w += q;\n' +
    '  }\n' +
    '  gl_FragColor = vec4( s / w, c.gba );\n' +
    '}\n';
  var OUT_F = 'uniform sampler2D tC;\nuniform highp sampler2D tD;\nuniform highp sampler2D tD2;\nuniform sampler2D tS;\nuniform float uK;\nuniform sampler2D tA;\nuniform mat4 uPI;\nuniform vec4 uA;\nuniform vec2 uAp;\nuniform vec4 uS;\nvarying vec2 vUv;\n' + G_UP +
    'void main() {\n' +
    '  vec4 c = texture2D( tC, vUv ); gl_FragDepth = texture2D( tD, vUv ).x;\n' +
    '  float ao = 1.0, d = texture2D( tD2, vUv ).x;\n' +
    '  if ( d < 0.999999 && d >= 0.05 ) {\n' +
    '    vec4 v = uPI * vec4( vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0 ); float k = min( - v.z / v.w / uA.z, 0.99999 );\n' +
    '    vec2 f = vUv / uAp - 0.5, b = ( floor( f ) + 0.5 ) * uAp; f = fract( f );\n' +
    '    vec4 t00 = texture2D( tA, b ), t10 = texture2D( tA, b + vec2( uAp.x, 0.0 ) ), t01 = texture2D( tA, b + vec2( 0.0, uAp.y ) ), t11 = texture2D( tA, b + uAp );\n' +
    '    vec4 wq = vec4( ( 1.0 - f.x ) * ( 1.0 - f.y ), f.x * ( 1.0 - f.y ), ( 1.0 - f.x ) * f.y, f.x * f.y ) + 0.01;\n' +
    '    wq *= max( vec4( 0.0 ), 1.0 - abs( vec4( r3up( t00.gba ), r3up( t10.gba ), r3up( t01.gba ), r3up( t11.gba ) ) - k ) / ( k * 0.005 ) );\n' +
    '    float sw = wq.x + wq.y + wq.z + wq.w;\n' +
    '    ao = mix( 1.0, dot( wq, vec4( t00.r, t10.r, t01.r, t11.r ) ) / max( sw, 0.00001 ), smoothstep( 0.0, 0.04, sw ) );\n' +
    '    if ( uK > 0.5 ) ao = mix( ao, 1.0, smoothstep( 0.03, 0.2, distance( c.rgb, texture2D( tS, vUv ).rgb ) ) );\n' +
    '  }\n' +
    '  gl_FragColor = uS.w > 0.5 ? vec4( vec3( ao ), 1.0 ) : vec4( c.rgb * pow( vec3( ao ), uS.xyz ), c.a );\n' +
    '}\n';
  function aoDrop() {
    if (AO.rt) { try { AO.rt.dispose(); if (AO.rt.depthTexture) AO.rt.depthTexture.dispose(); AO.a.dispose(); AO.b.dispose(); if (AO.snap) { AO.snap.dispose(); AO.snap.depthTexture.dispose(); } } catch (e) {} }
    AO.rt = AO.a = AO.b = AO.snap = AO.snapFb = AO.mainFb = AO.resFb = null;
  }
  function aoMake(r, w, h) {
    aoDrop(); OLD = +T.REVISION < 152;
    var ca = r.getContext().getContextAttributes() || {}, st = !!ca.stencil, hw = Math.max(1, w >> 1), hh = Math.max(1, h >> 1);
    var dt = new T.DepthTexture(w, h); dt.type = st ? T.UnsignedInt248Type : T.UnsignedIntType; dt.format = st ? T.DepthStencilFormat : T.DepthFormat;
    var ro = {depthBuffer: true, stencilBuffer: st, depthTexture: dt, format: T.RGBAFormat, type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false}, rt;
    if (OLD) {                         // the brain's older three.js: its own kind of smooth-edged target, and colors are written as they are
      rt = ca.antialias && T.WebGLMultisampleRenderTarget ? new T.WebGLMultisampleRenderTarget(w, h, ro) : new T.WebGLRenderTarget(w, h, ro);
      if (rt.isWebGLMultisampleRenderTarget) rt.samples = 4;
      if (r.outputEncoding !== undefined) rt.texture.encoding = r.outputEncoding;
    } else {
      ro.samples = ca.antialias ? 4 : 0; ro.colorSpace = r.outputColorSpace; ro.internalFormat = 'RGBA8';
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
    var touch = false; try { touch = matchMedia('(pointer: coarse)').matches; } catch (e) {}
    function mat(name, fs, u, depth) {
      var m = new T.ShaderMaterial({name: name, vertexShader: FS_V, fragmentShader: fs, uniforms: u, depthTest: !!depth, depthWrite: !!depth, toneMapped: false});
      m.blending = T.NoBlending; if (depth) m.depthFunc = T.AlwaysDepth; return m;
    }
    AO.uPI = {value: new T.Matrix4()}; AO.uA = {value: new T.Vector4()};
    AO.mAO = mat('r3dAO', '#define TAPS ' + (touch ? 9 : 13) + '\n#define TURNS ' + (touch ? '5.0' : '7.0') + '\n' + AO_F,
      {tD: {value: null}, uPI: AO.uPI, uA: AO.uA, uR: {value: new T.Vector4(0.035, 0.15, 5.0, (CFG.aoK || 1.0) * 1.8)}, uPx: {value: new T.Vector2()}});
    AO.mBl = mat('r3dBlur', BL_F, {tA: {value: null}, uDir: {value: new T.Vector2()}});
    AO.mOut = mat('r3dOut', OUT_F, {tC: {value: null}, tD: {value: null}, tD2: {value: null}, tS: {value: null}, uK: {value: 0}, tA: {value: null}, uPI: AO.uPI, uA: AO.uA, uAp: {value: new T.Vector2()}, uS: {value: new T.Vector4(1.0, 1.3, 1.45, /[?&]ao=show\b/.test(Q) ? 1 : 0)}}, true);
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
    gl.blitFramebuffer(0, 0, AO.w, AO.h, 0, 0, AO.w, AO.h, bits, gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, rd); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, dr);
    return true;
  }
  function aoOk(r, sc, cam) {
    if (AO.off || AO.bad || !T || +T.REVISION < 120 || !look() || !T.DepthTexture) return false;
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
    var raw = inner, info = r.info, ar = info.autoReset, out;
    // a plain background color has to arrive in the off-screen copy as the screen color it is
    var bg = sc.background, cc = null, ca = 1;
    var fix = !OLD && r.outputColorSpace === 'srgb';
    if (fix && bg && bg.isColor) sc.background = AO.col.copy(bg).convertLinearToSRGB();
    else if (fix && !bg) { cc = r.getClearColor(AO.col2).clone(); ca = r.getClearAlpha(); r.setClearColor(AO.col.copy(cc).convertLinearToSRGB(), ca); }
    var mark = AO.snapFb && !AO.noSnap && sc.children ? AO.senG : null, wn = mark && WIN && winOn(r, self, inner, sc, cam, w, h);
    AO.snapped = false; if (mark) { sc.children.push(mark); mark.parent = sc; }
    r.setRenderTarget(AO.rt);
    try { out = inner.apply(self, args); }
    finally {
      if (mark) { var mi = sc.children.lastIndexOf(mark); if (mi >= 0) sc.children.splice(mi, 1); mark.parent = null; }
      if (wn) winOff(sc);
      r.setRenderTarget(null); if (fix && bg && bg.isColor) sc.background = bg; else if (cc) r.setClearColor(cc, ca);
    }
    var sd = AO.snapped ? AO.snap.depthTexture : AO.rt.depthTexture;
    info.autoReset = false;
    try {
      var P = cam.projectionMatrix.elements, far = cam.far || 1000;
      AO.uPI.value.copy(cam.projectionMatrixInverse); AO.uA.value.set(2 / P[5], cam.isOrthographicCamera ? 1 : 0, far, h / w);
      var u = AO.mAO.uniforms; u.tD.value = sd; u.uPx.value.set(1 / w, 1 / h);
      AO.mesh.material = AO.mAO; r.setRenderTarget(AO.a); raw.call(r, AO.scene, AO.cam);
      u = AO.mBl.uniforms; AO.mesh.material = AO.mBl;
      u.tA.value = AO.a.texture; u.uDir.value.set(1 / AO.a.width, 0); r.setRenderTarget(AO.b); raw.call(r, AO.scene, AO.cam);
      u.tA.value = AO.b.texture; u.uDir.value.set(0, 1 / AO.a.height); r.setRenderTarget(AO.a); raw.call(r, AO.scene, AO.cam);
      u = AO.mOut.uniforms; u.tC.value = AO.rt.texture; u.tD.value = AO.rt.depthTexture; u.tD2.value = sd; u.tS.value = AO.snapped ? AO.snap.texture : AO.rt.texture; u.uK.value = AO.snapped ? 1 : 0; u.tA.value = AO.a.texture; u.uAp.value.set(1 / AO.a.width, 1 / AO.a.height);
      AO.mesh.material = AO.mOut; r.setRenderTarget(null); raw.call(r, AO.scene, AO.cam);
      AO.n++;
      if (AO.fresh) {                                      // first picture with new buffers: did everything build and draw?
        AO.fresh = false; var gl = r.getContext(), bad = gl.getError() !== 0, pr = info.programs || [];
        if (bad && AO.snapFb && !AO.noSnap) { AO.noSnap = true; bad = false; AO.fresh = true; try { console.warn('real3d: the solid-picture copy is not possible here'); } catch (x) {} }
        for (var i = 0; i < pr.length; i++) if (/^r3d/.test(pr[i].name || '') && pr[i].diagnostics && pr[i].diagnostics.runnable === false) bad = true;
        if (bad) throw new Error('depth shading could not be drawn');
      }
    } catch (e) {
      AO.bad = true; try { console.warn('real3d: depth shading switched off', e); } catch (x) {}
      r.setRenderTarget(null); info.autoReset = ar; aoDrop();
      return inner.apply(self, args);
    } finally { info.autoReset = ar; }
    return out;
  }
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
  var winM1 = null, winM2 = null, winMg = null, winSc = null, winTw = null, winWall = null, winGo = null, winV = null, COVER = {skin: 1, fat: 1};      // skin and fat never open a window
  function shown(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
  function blend(m) { m.transparent = false; m.blending = T.CustomBlending; m.blendSrc = T.SrcAlphaFactor; m.blendDst = T.OneMinusSrcAlphaFactor; m.blendSrcAlpha = T.OneFactor; m.blendDstAlpha = T.OneMinusSrcAlphaFactor; }
  function winOn(r, self, inner, sc, cam, w, h) {
    var i, o, m, s, u, g, w1 = 0, k, L = []; if (!cam.isPerspectiveCamera) return false; winN++; if (!winV) winV = new T.Vector3();
    for (i = 0; i < CTX.length; i++) {
      o = CTX[i]; m = o.material; s = m && m.__r3d; if (!s || !s.K || !shown(o)) continue; k = WIN[s.K.key];
      if (s.win !== winN) {                                // the first part with this material in this picture
        if (m.transparent !== true || !(m.opacity >= k[0]) || m.opacity >= (k[1] > 1 ? 0.995 : 0.79)) continue;
        u = r.properties.get(m).uniforms; if (!u || !u.r3dW) continue;         // not drawn yet, or by a shader without the window
        if (!s.twin) { s.twin = Object.create(m); Object.defineProperty(s.twin, 'id', {value: 1e6 + m.id}); s.twin.opacity = 3; s.twin.depthWrite = false; blend(s.twin); }
        WM.push(m, m.opacity, m.depthWrite, m.blending, m.blendSrc, m.blendDst, m.blendSrcAlpha, m.blendDstAlpha); s.win = winN;
        m.opacity = 2; m.depthWrite = true; blend(m);
      }
      g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (k[1] < 2) w1++;
      WO.push({o: o, n: o.renderOrder, l: k[1], s: s, d: winV.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse).z});
    }
    if (!WO.length) return false;
    WO.sort(function (a, b) { return a.l - b.l || a.d - b.d; });        // from the inside out, and the far ones first, so that glass shows what is behind it
    for (i = 0; i < WO.length; i++) {
      o = WO[i].o; o.renderOrder = WO[i].l * 1e7 + i;
      if (!own(o, '__r3dT')) { o.__r3dT = Object.create(o); o.__r3dT.children = []; }
      g = o.__r3dT; g.material = WO[i].s.twin; g.renderOrder = o.renderOrder + 5e5; L.push(g);
    }
    // organs that are see-through themselves leave no depth behind: a plain stand-in of each goes into the copy
    for (i = 0; i < SUB.length; i++) {
      o = SUB[i]; m = o.material;
      if (!(m && m.transparent === true && m.opacity >= 0.5 && m.depthTest !== false && m.colorWrite !== false && !m.wireframe && o.layers.test(cam.layers) && shown(o))) continue;
      if (!solidNow(m)) { WP.push(o); continue; }
      // a see-through vessel full of blood: its far wall is drawn solid and dark, so that the bones behind it do not shine through
      if (!winWall) { winWall = new T.MeshBasicMaterial({vertexColors: true, side: T.BackSide, color: 0x8a6a6a}); winWall.name = 'r3dWall'; winWall.onBeforeCompile = tube; }
      if (!own(o, '__r3dW')) { o.__r3dW = Object.create(o); o.__r3dW.children = []; o.__r3dW.material = winWall; }
      L.push(o.__r3dW);
    }
    if (!winM1) {
      winM1 = marker(1e7 - 1, function (rr) { if (snap(rr, rr.getContext().DEPTH_BUFFER_BIT) && winGo) winGo(rr); });
      winM2 = marker(2e7 - 1, function (rr) { if (winMg.go) winMg.go(rr); else snap(rr, rr.getContext().DEPTH_BUFFER_BIT); });
      winTw = new T.Object3D(); winTw.name = 'r3d glass'; winTw.updateMatrixWorld = function () {};       // the twins use the places of their originals
      winSc = new T.Scene(); winSc.matrixWorldAutoUpdate = winSc.autoUpdate = false;
      m = winSc.overrideMaterial = new T.MeshBasicMaterial({side: T.DoubleSide}); m.colorWrite = false; m.name = 'r3dStand';
      // vessels of the vessel simulator are drawn around their center line with the width they have right now (tube)
      m.onBeforeCompile = tube;
      winMg = new T.ShaderMaterial({name: 'r3dMerge', vertexShader: FS_V, fragmentShader: 'uniform highp sampler2D tD;\nvarying vec2 vUv;\nvoid main() { gl_FragDepth = texture2D( tD, vUv ).x; gl_FragColor = vec4( 0.0 ); }\n', uniforms: {tD: {value: null}}, toneMapped: false}); winMg.blending = T.NoBlending; winMg.colorWrite = false;
    }
    function inside(rr, scene, c) {                      // draw into the copy, in the middle of the main picture
      var was = rr.getRenderTarget(), ac = rr.autoClear, ar = rr.info.autoReset; rr.autoClear = false; rr.info.autoReset = false;
      try { rr.setRenderTarget(AO.snap); inner.call(self, scene, c); } finally { rr.autoClear = ac; rr.info.autoReset = ar; rr.setRenderTarget(was); }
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
    winU.d.value = AO.snap.depthTexture; winU.p.value = [1 / w, 1 / h, Math.max(4, h * 0.009), 0.14];
    winTw.children = L; sc.children.push(winM1, winM2, winTw); winM1.parent = winM2.parent = winTw.parent = sc; return true;
  }
  function tube(sh) { sh.vertexShader = sh.vertexShader.replace(A_COMMON, A_COMMON + '\nattribute vec3 aC; attribute float aG;\n').replace('#include <begin_vertex>', '#include <begin_vertex>\nif ( aG > 0.0 ) transformed = aC + ( transformed - aC ) * aG;\n'); }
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
  // ---------------------------------------------------------------- 9. full sharpness on phones (a switch for now)
  // Phones have 3 pixels per point and the simulators draw 2 at most. With the switch on, a renderer that asks for its full
  // sharpness gets the phone's own, as long as the phone keeps up: under about 45 pictures a second it goes back to what the
  // simulator asked for, and stays there for this visit. Off by default until it has been tried on real phones.
  // Switch: ?sharp=3 in the address (remembered as localStorage anat.sharp), ?sharp=0 to end it.
  var SHARP = (function () {
    try {
      var q = /[?&]sharp=([\d.]+)/.exec(Q);
      if (q) { if (+q[1] > 2) localStorage.setItem('anat.sharp', String(Math.min(3, +q[1]))); else localStorage.removeItem('anat.sharp'); }
    } catch (e) {}
    var v = +ls('anat.sharp') || 0; return v > 2 ? Math.min(3, v) : 0;
  })();
  var SH = {slow: !!ss('anat.sharp.slow'), n: 0, acc: 0, last: 0};
  function sharpTop() {                                  // the most this screen can show, within a memory limit
    if (!SHARP || SH.slow || !look()) return 0;
    var d = W.devicePixelRatio || 1; if (d < 2.05) return 0;
    return Math.min(d, SHARP, Math.sqrt(3.4e6 / Math.max(1, W.innerWidth * W.innerHeight)));
  }
  function sharpSet(r, st) {                             // st.asked is what the simulator wants; full sharpness is 2 there
    var top = st.asked >= 1.99 ? sharpTop() : 0, want = top > st.asked ? top : st.asked;
    if (Math.abs(want - r.getPixelRatio()) >= 0.01) st.set.call(r, want);
  }
  function sharpTick(r, st) {                            // one main picture was drawn: is the phone keeping up?
    if (lite()) return;
    var t = performance.now(), dt = t - SH.last; SH.last = t;
    if (r.getPixelRatio() <= st.asked + 0.01) { SH.n = SH.acc = 0; if (t - (st.t || 0) > 1000) { st.t = t; sharpSet(r, st); } return; }
    if (dt > 250 || D.hidden) return;                    // pictures on demand, or the page was away: no measure
    SH.acc += dt;
    if (++SH.n >= 60) { var slow = SH.acc / SH.n > 22; SH.n = SH.acc = 0; if (slow) { SH.slow = true; ss('anat.sharp.slow', '1'); sharpSet(r, st); } }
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
        if (armed !== sc || st.dry || r.getRenderTarget() || !aoOk(r, sc, cam)) return core.apply(this, arguments);
        return aoDraw(r, this, core, arguments, sc, cam);
      };
    }
    var sh = null;
    if (SHARP && typeof r.setPixelRatio === 'function' && typeof r.getPixelRatio === 'function') {
      sh = {set: r.setPixelRatio, asked: r.getPixelRatio(), t: 0};
      r.setPixelRatio = function (v) {
        if (typeof v !== 'number' || !(v > 0)) return sh.set.apply(this, arguments);
        sh.asked = v; if (lite()) return sh.set.apply(this, arguments);   // light mode sets its own sharpness
        try { sharpSet(r, sh); } catch (e) { return sh.set.apply(this, arguments); }
      };
    }
    r.render = function (sc, cam) {
      var go = false; try { go = pre(r, sc); } catch (e) { fail(e); }
      if (!go) return inner.apply(this, arguments);
      if (sh) try { sharpTick(r, sh); } catch (e) {}
      armed = sc;
      try { return st || !aoOk(r, sc, cam) ? inner.apply(this, arguments) : aoDraw(r, this, inner, arguments, sc, cam); }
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
    get on() { return ON; }, get look() { return look(); },
    set: function (v) {
      v = !!v; try { if (v) localStorage.removeItem('anat.r3d'); else localStorage.setItem('anat.r3d', 'off'); } catch (e) {}
      if (v === ON) return; if (!v) { ON = false; restore(); } else { ON = true; dirty = true; wasLook = null; }
      poke();
    },
    rescan: function () { dirty = true; scanT = -1e9; },
    depth: function (v) { if (v === undefined) return !AO.off && !AO.bad; AO.off = !v; try { if (v) localStorage.removeItem('anat.r3d.ao'); else localStorage.setItem('anat.r3d.ao', 'off'); } catch (e) {} if (!v) aoDrop(); poke(); },
    stats: function () {
      var k = {}, o; for (o in STATE) k[o] = STATE[o].n;
      return {on: ON, look: look(), sim: SIM, three: T ? T.REVISION : null, sharp: SHARP ? (SH.slow ? 'too slow here' : SHARP) : 'off', seen: seen, taken: taken, depth: AO.off ? 'off' : AO.bad ? 'failed' : AO.n, solidCopy: AO.noSnap ? 'off' : !!AO.snapped, kinds: k, pictures: Object.keys(PICS).filter(function (p) { return PICS[p].c && PICS[p].n; }), left: Object.keys(UNK)};
    },
    kindOf: kindOf, nameOf: nameOf
  };
})();
