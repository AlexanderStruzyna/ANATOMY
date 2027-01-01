// Region close-ups: fly to one joint or area, show only that part of the body, and list every structure there
// (the real 3D bones and muscles plus the drawn cartilage, menisci, ligaments, bursae, glands, ear and nerves) to tap.
import {upright} from '../fitview.js?v=1';
import {names} from '../names.js?v=2';
import * as C from './core.js?v=1223';
import * as FX from './fx.js?v=1223';
import {STRUCT} from './struct.js?v=1223';
import {LIGS, NVS} from './fx.js?v=1223';
import {moreRegions, EXTRA} from './regmore.js?v=1223';
const {THREE} = C;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[c]);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const lmk = (b, spec) => side => C.landmark(b, side, spec);
// a point given in resting-body cm for the right side, mirrored for the left
const abs = (b, x, y, z) => side => { const pR = C.find1(b, 'R'), p = C.find1(b, side) || pR; if (!pR) return V(x, y, z); const off = V(x, y, z).sub(pR.box.getCenter(V())); if (side === 'L') off.x = -off.x; return p.box.getCenter(V()).add(off); };

// groups: [title, [items]]. An item is a drawn structure key, or the name of 3D parts (matched loosely).
export const REGIONS = {
  knee:{n:'Knee', c:lmk('tibia', {sl:[0.97, 1], f:[0.5, 0.5, 0.5]}), up:1, R:12, d:30, dir:[0.45, 0.12, 1], groups:[
    ['Bones', ['femur', 'tibia', 'fibula', 'patella']],
    ['Cartilage and menisci', ['MENMED', 'MENLAT', 'CAPFEM', 'CAPTIB', 'CAPPAT']],
    ['Ligaments', ['ACL', 'PCL', 'MCL', 'LCL', 'MPFL', 'ALLK', 'OPL', 'TML', 'MFL', 'LPR', 'MPR']],
    ['Tendons', ['PT', 'QT', 'POPT', 'iliotibial tract']],
    ['Bursae and fat pads', ['PREPAT', 'SIPB', 'DIPB', 'SUPRAPB', 'HOFFA', 'PESB', 'BAKER']],
    ['Muscles', ['vastus medialis', 'vastus lateralis', 'vastus intermedius', 'ARTG', 'sartorius', 'gracilis', 'semitendinosus', 'semimembranosus', 'biceps femoris', 'gastrocnemius', 'plantaris', 'popliteus']],
    ['Nerves and vessels', ['n_tib', 'n_cfn', 'n_saph', 'a_pop', 'v_gsv']]]},
  hip:{n:'Hip', c:lmk('femur', {sl:[0.93, 0.97], f:[0.8, 0.5, 0.5]}), R:16, d:40, dir:[0.15, 0.1, 1], groups:[
    ['Bones', ['hip bone', 'femur', 'sacrum']],
    ['Cartilage and labrum', ['CAPFH', 'CAPACET', 'HIPLAB']],
    ['Capsule and ligaments', ['HIPCAP', 'ILIOFEM', 'PUBOFEM', 'ISCHFEM', 'LIGTERES', 'SACSP', 'SACTUB', 'inguinal ligament']],
    ['Bursae and fat pads', ['GTB', 'ILIOPB', 'ISCHB', 'PULV']],
    ['Muscles', ['gluteus maximus', 'gluteus medius', 'gluteus minimus', 'tensor fasciae latae', 'piriformis', 'obturator internus', 'obturator externus', 'quadratus femoris', 'iliacus', 'psoas major', 'PSOASMIN', 'rectus femoris', 'sartorius']],
    ['Nerves and vessels', ['n_sci', 'n_fem', 'n_obt', 'n_lfcn', 'a_iliac', 'a_fem', 'a_prof', 'v_fem']]]},
  shoulder:{n:'Shoulder', c:lmk('humerus', {sl:[0.95, 1], f:[0.5, 0.5, 0.5]}), R:15, d:34, dir:[-0.55, 0.15, 1], groups:[
    ['Bones', ['humerus', 'scapula', 'clavicle']],
    ['Cartilage and labrum', ['CAPHH', 'CAPGLEN', 'GLAB']],
    ['Capsule and ligaments', ['SHCAP', 'SGHL', 'IGHL', 'CORHUM', 'CORACR', 'AC', 'CC', 'THL', 'STSL', 'SCJL']],
    ['Bursae', ['SASD', 'SUBSCB']],
    ['Rotator cuff and muscles', ['supraspinatus', 'infraspinatus', 'teres minor', 'subscapularis', 'deltoid', 'biceps brachii', 'pectoralis major', 'teres major', 'latissimus dorsi']],
    ['Nerves and vessels', ['n_bp', 'n_ax', 'n_musc', 'a_sub', 'v_sub', 'v_ceph']]]},
  elbow:{n:'Elbow', c:lmk('humerus', {sl:[0, 0.05], f:[0.5, 0.5, 0.5]}), R:11, d:26, dir:[0, 0.1, 1], groups:[
    ['Bones', ['humerus', 'radius', 'ulna']],
    ['Cartilage', ['CAPELB']],
    ['Ligaments', ['UCLE', 'RCL', 'ANNUL']],
    ['Bursae', ['OLECB']],
    ['Muscles and tendons', ['biceps brachii', 'brachialis', 'triceps brachii', 'anconeus', 'brachioradialis', 'pronator teres', 'supinator']],
    ['Nerves and vessels', ['n_uln', 'n_med', 'n_rad', 'n_pin', 'a_brach', 'v_mcv', 'v_ceph', 'v_bas']]]},
  hand:{n:'Wrist and hand', c:lmk('capitate', {f:[0.5, 0.5, 0.5]}), up:-2, R:11, d:24, dir:[0, 0.05, 1], groups:[
    ['Bones', ['radius', 'ulna', 'scaphoid', 'lunate', 'triquetral', 'pisiform', 'trapezium', 'trapezoid', 'capitate', 'hamate', 'metacarpal', 'phalanx', 'SESTH']],
    ['Ligaments and retinacula', ['TFCC', 'SL', 'LT', 'RSC', 'DRC', 'WUCL', 'WRCL', 'UCLT', 'PISOH', 'flexor retinaculum of wrist', 'EXTRET', 'PULLEYS']],
    ['Muscles', ['PALMB', 'abductor pollicis brevis', 'flexor pollicis brevis', 'opponens pollicis', 'adductor pollicis', 'abductor digiti minimi', 'interosse', 'lumbrical']],
    ['Nerves and vessels', ['n_med', 'n_med1', 'n_uln', 'a_rad', 'a_uln']]]},
  ankle:{n:'Ankle and foot', c:lmk('talus', {f:[0.5, 0.5, 0.5]}), R:13, d:30, dir:[-0.6, 0.2, 1], groups:[
    ['Bones', ['tibia', 'fibula', 'talus', 'calcaneus', 'navicular bone of foot', 'cuboid bone', 'cuneiform', 'metatarsal']],
    ['Cartilage', ['CAPTAL']],
    ['Ligaments', ['ATFL', 'CFL', 'PTFL', 'DELT', 'SYND', 'PITFL', 'BIFUR', 'SPRING', 'LISF', 'long plantar ligament', 'DTML', 'PF']],
    ['Retinacula', ['SUPEXR', 'TARSRET', 'PERRET']],
    ['Bursae', ['RETROCB', 'RETROACH']],
    ['Tendons and muscles', ['calcaneal tendon', 'tibialis anterior', 'tibialis posterior', 'fibularis longus', 'fibularis brevis', 'flexor hallucis longus', 'extensor hallucis longus']],
    ['Nerves and vessels', ['n_tib', 'n_dfn', 'n_sfn', 'n_sur', 'a_ata', 'a_pta', 'v_gsv', 'v_ssv']]]},
  ear:{n:'Ear', c:abs('temporal bone', -4.1, 151.3, 9.3), R:6, d:9, dir:[-1, 0.25, 0.45], ghost:/^temporal bone$/, deep:1, groups:[
    ['Bones', ['temporal bone', 'MALL', 'INCUS', 'STAPES']],
    ['Outer and middle ear', ['EAM', 'TM', 'TYMPC', 'AUDT', 'MASTC']],
    ['Inner ear', ['COCH', 'VESTIB', 'SCC']],
    ['Muscles', ['STAPM', 'TTYMP', 'TVP', 'LVP', 'AUR_S', 'AUR_A', 'AUR_P']],
    ['Nerves', ['CN78', 'CN7F']]]},
  face:{n:'Face and jaw', c:abs('mandible', -2.6, 149.2, 13.6), R:11, d:24, dir:[-0.6, 0.1, 1], ghost:/^(maxilla|zygomatic bone|frontal bone|ethmoid|sphenoid bone)$/, groups:[
    ['Bones and teeth', ['mandible', 'maxilla', 'zygomatic bone', 'nasal bone', 'frontal bone', 'sphenoid bone', 'temporal bone', 'incisor', 'canine', 'premolar', 'molar']],
    ['Jaw joint', ['TMJD', 'TMLIG', 'SPHMAN', 'STYMAN']],
    ['Glands and sinuses', ['PAROTID', 'PARDUCT', 'SUBMAN', 'LACRG', 'NLDUCT', 'SINMAX', 'SINFRON', 'SINETH', 'SINSPH']],
    ['Eye', ['eyeball', 'EOM_SR', 'EOM_IR', 'EOM_MR', 'EOM_LR', 'EOM_SO', 'EOM_IO', 'LPS']],
    ['Muscles', ['masseter', 'temporalis', 'medial pterygoid', 'lateral pterygoid', 'buccinator', 'orbicularis oris', 'orbicularis oculi', 'zygomaticus major', 'frontalis']],
    ['Nerves and vessels', ['CN7F', 'CN5F', 'a_cca']]]},
  throat:{n:'Mouth, throat and larynx (cut down the middle)', c:abs('hyoid bone', 0, 145.2, 13.8), side:'M', R:10, d:22, dir:[1, 0.05, 0.12], clip:-0.25, groups:[
    ['Bones and cartilage', ['hyoid bone', 'thyroid cartilage', 'CRICOID', 'mandible']],
    ['Tongue and palate', ['TONGUE', 'GENIOGL', 'HYOGL', 'STYGL', 'PALGL', 'UVULAE', 'LVP', 'TVP', 'PALPH']],
    ['Pharynx', ['SPC', 'MPC', 'IPC', 'CRICPH', 'STYPH']],
    ['Larynx', ['CRTHY', 'PCA', 'LCA', 'THAR', 'INTAR']],
    ['Neck muscles', ['mylohyoid', 'geniohyoid', 'digastric', 'stylohyoid', 'sternohyoid', 'omohyoid', 'thyrohyoid', 'sternothyroid']]]},
  pelvicfloor:{n:'Pelvic floor and perineum', c:abs('sacrum', 0, 78.5, 7), side:'M', R:10, d:24, dir:[0, -1, 0.25], hide:/glute|adductor|gracilis|obturator externus|quadratus femoris|piriformis|biceps femoris|semitendinosus|semimembranosus|gemellus|pectineus|psoas|iliacus|sartorius|tensor fasciae|rectus femoris|vastus/, groups:[
    ['Bones', ['hip bone', 'sacrum', 'COCCYX']],
    ['Pelvic floor', ['PUBREC', 'pubococcygeus', 'iliococcygeus', 'coccygeus', 'tendinous arch of levator ani', 'obturator internus']],
    ['Perineum', ['STP', 'DTP', 'ISCHC', 'BULBS', 'EUS', 'external anal sphincter', 'CREM']],
    ['Ligaments', ['SACSP', 'SACTUB']]]},
};

// the original ten get a menu group, views and a guided tour; then the dense-area close-ups are added
for (const [k, x] of Object.entries(EXTRA)) if (REGIONS[k]) Object.assign(REGIONS[k], x);
Object.assign(REGIONS, moreRegions({C, V}));
const GROUPS = ['Head and neck', 'Spine and trunk', 'Upper limb', 'Lower limb'];

const DRAWN = k => STRUCT[k] || LIGS[k] || NVS[k];
let cur = null, curId = '', side = 'R', ghosted = [], clipped = false, extraHidden = [], step = -1, viewIx = 0, hiKeys = [], exTimer = 0;
function drawnFor(k) { return FX.state.amb.find(l => l.key === k && (l.side === side || l.side === 'M')) || FX.state.ligs.find(l => l.key === k && (l.side === side || l.side === 'M')); }
function partsFor(name) { const s = cur && cur.side === 'M' ? 'R' : side; let ps = C.find(name, s); if (!ps.length) ps = C.find(name, s, {loose:true});
  if (cur && cur.side === 'M') ps = [...new Set([...ps, ...C.find(name, 'L'), ...C.find(name, 'L', {loose:true})])];
  const c = cur && cur._c; return c ? ps.filter(p => p.box.distanceToPoint(c) < cur.R * 1.6) : ps; }
const label = k => { const d = DRAWN(k); return d ? d.n.replace(/ \(drawn path\)/, '') : cap(k); };
const partName = p => cap(p.base.replace(/^set of /, ''));

function setClipAt(spec) {
  if (clipped) { C.setClip(false); clipped = false; capAll(false); $('#bCut')?.setAttribute('aria-pressed', false); }
  clipAbs = null; if (!spec || !cur) return;
  const axis = Object.keys(spec)[0]; let off = spec[axis]; if (axis === 'x' && side === 'L' && cur.side !== 'M') off = -off;
  let lo = 1e9, hi = -1e9; for (const p of C.S.parts) { lo = Math.min(lo, p.box.min[axis]); hi = Math.max(hi, p.box.max[axis]); }
  const abs = cur._c[axis] + off; clipAbs = {axis, v:abs};
  C.setClip(true, axis, (abs - (lo + hi) / 2) / ((hi - lo) / 2)); clipped = true; capAll(true); $('#bCut')?.setAttribute('aria-pressed', true);
}
let clipAbs = null;
// solid cut faces: where a cut opens a structure you see its inside (back faces); paint those flat in the tissue's own
// colour, a little darker, so a cross-section reads as solid bone and muscle instead of hollow shells
const CAPU = {value:0};
function capify(m) {
  if (!m || m.userData.capped || !m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial && !m.isMeshLambertMaterial && !m.isMeshPhongMaterial) return;
  m.userData.capped = 1; const ob = m.onBeforeCompile, ck = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh, r) { if (ob) ob.call(this, sh, r); sh.uniforms.uCap = CAPU;
    const i = sh.fragmentShader.lastIndexOf('}');
    sh.fragmentShader = 'uniform float uCap;\n' + sh.fragmentShader.slice(0, i) + '  if (uCap > 0.5 && !gl_FrontFacing) gl_FragColor = linearToOutputTexel(vec4(diffuseColor.rgb * 0.62, gl_FragColor.a));\n}' + sh.fragmentShader.slice(i + 1); };
  m.customProgramCacheKey = function () { return (ck ? ck.call(this) : '') + '|cap'; };
  m.needsUpdate = true;
}
function capAll(on) {
  if (on) { for (const o of C.S.meshes) capify(o.userData.mat || o.material); C.get().fxGroup.traverse(o => { if (o.isMesh) capify(o.material); }); }
  CAPU.value = on ? 1 : 0; C.redraw();
}
function unghost() { for (const p of ghosted) delete p.opOverride; ghosted = []; setClipAt(null); }
function setGhost(re) { for (const p of ghosted) delete p.opOverride; ghosted = []; if (!re) return;
  for (const p of C.S.parts) if (re.test(p.base) && (cur.side === 'M' || p.side === side || p.side === 'M')) { p.opOverride = 0.22; ghosted.push(p); } }
function setDepth(mode) {
  const L = C.S.layer, set = (k, v) => { if (L[k]) L[k].on = v; };
  if (C.S.xray) C.setXray(false);
  for (const k of Object.keys(L)) if (k !== 'fx') set(k, true);
  set('vein', false); L.skin.op = 0.3;
  if (mode === 'skin') {}
  else if (mode === 'muscle') set('skin', false);
  else if (mode === 'deep') { set('skin', false); set('muscle', false); }
  else if (mode === 'bone') for (const k of ['skin', 'muscle', 'connective', 'lig', 'nerve', 'artery', 'bursa']) set(k, false);
  if (mode !== 'skin') L.skin.op = 0.32;
  C.applyLayers(); window.MSK?.UI?.renderLayers?.(); $$('[data-tl]').forEach(b => b.setAttribute('aria-pressed', !!L[b.dataset.tl]?.on));
  $$('[data-rgd]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rgd === mode));
  labelsDirty = true;
}
function setExplode(k) {
  clearTimeout(exTimer); if (!k && !C.S.explode) return;
  const ex = $('#tEx'); if (ex) ex.value = Math.round(k * 100); const ev = $('#tExV'); if (ev) ev.textContent = k ? Math.round(k * 100) + '%' : 'off';
  const rg = $('#rgEx'); if (rg) rg.value = Math.round(k * 100);
  C.setExplode(k); labelsDirty = true;
}

// views: an index into the region's list or a view object {dir, d, depth, hide, ghost, clip, explode, up, out}
function viewsOf(R) { return R.views && R.views.length ? R.views : [['Main view', {}], ['Front', {dir:[0, 0.06, 1]}], ['Back', {dir:[0, 0.08, -1]}], ['Outer side', {dir:[-1, 0.06, 0.05]}], ['Inner side', {dir:[1, 0.06, 0.05]}], ['From above', {dir:[0, 1, 0.12]}]]; }
function applyView(v, keepExplode) {
  const R = cur; if (!R) return; if (typeof v === 'number') { viewIx = v; v = viewsOf(R)[v]?.[1] || {}; }
  for (const id of extraHidden) C.S.hidden.delete(id); extraHidden = [];
  if (v.hide) for (const p of C.S.parts) if (v.hide.test(p.base) && !C.S.hidden.has(p.id)) { C.S.hidden.add(p.id); extraHidden.push(p.id); }
  setGhost('ghost' in v ? v.ghost : R.ghost);
  const clip = 'clip' in v ? v.clip : R.clip; setClipAt(typeof clip === 'number' ? {x:clip} : clip);
  if (C.S.explode && !v.explode) setExplode(0);
  const depth = v.depth || R.depth || (R.deep ? 'deep' : 'muscle'); setDepth(depth); x3d(depth);
  const dir = V(...(v.dir || R.dir)); if (side === 'L' && R.side !== 'M') dir.x = -dir.x;
  const c = R._c.clone(); if (v.up) c.y += v.up; if (v.out) c.x += (side === 'L' && R.side !== 'M' ? 1 : -1) * v.out; if (v.fwd) c.z += v.fwd;
  C.flyTo(c, upright(R.d * (v.d || 1), C.get().camera), dir);
  if (v.explode && !keepExplode) exTimer = setTimeout(() => setExplode(v.explode), 720);
  $$('#rgCard [data-rgv]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.rgv === viewIx));
  labelsDirty = true;
}
// the extra drawn nerves and vessels (../anat3d.js) ignore the close-up's isolation: hide the ones outside this area,
// and all of them in a bones-only view; put them back when the close-up ends
let x3dSaved = null;
function x3d(depth) {
  const A = window.Anat3D?.items?.(); if (!A || !A.length) return;
  if (!x3dSaved) x3dSaved = A.map(x => [x, x.on]);
  for (const [x, on] of x3dSaved) {
    let show = on;
    if (show && cur) { const b = new THREE.Box3().setFromObject(x.mesh); show = !b.isEmpty() && b.distanceToPoint(cur._c) < cur.R * 1.2 && !(depth === 'bone' && /nerve|artery|vein|vessel/.test(x.it?.kind || '')) && !(depth === 'skin'); }
    x.on = show; x.mesh.visible = show;
  }
  C.redraw();
}
function x3dRestore() { if (!x3dSaved) return; for (const [x, on] of x3dSaved) { x.on = on; x.mesh.visible = on; } x3dSaved = null; C.redraw(); }
function meshesFor(k) {
  if (DRAWN(k)) { const L = drawnFor(k); return L && L.mesh ? [{m:L.mesh, n:label(k)}] : []; }
  return partsFor(k).map(p => ({m:p.mesh, n:partName(p), p}));
}
function lightUp(keys) {
  hiKeys = keys || [];
  const list = []; for (const k of hiKeys) for (const x of meshesFor(k)) if (x.m) list.push(x.m);
  // a softer glow than a single tap, so several large muscles lit together still look like muscle
  C.glow(list.length ? list : null, {fill:list.length > 2 ? 0.1 : 0.3, xray:clipped || list.length > 2 ? false : 0.1}); labelsDirty = true;
}
function goStep(i) {
  const R = cur; if (!R || !R.tour) return; const n = R.tour.length; step = Math.max(0, Math.min(n - 1, i)); const st = R.tour[step];
  // a highlighted drawn structure needs its layer on even in a bone-only view
  applyView(st.v ?? 0);
  for (const k of st.hi || []) { const d = DRAWN(k); if (!d) continue; const L = drawnFor(k); const lay = L?.mesh?.userData.layer; if (lay && C.S.layer[lay] && !C.S.layer[lay].on) { C.S.layer[lay].on = true; C.applyLayers(); } }
  lightUp(st.hi);
  renderCard();
}

// ---------- floating card: views, guided steps, labels, pull apart ----------
const st0 = document.createElement('style');
st0.textContent = `#rgCard{position:absolute;left:10px;bottom:10px;z-index:5;width:min(340px,calc(100% - 84px));max-height:min(56%,460px);display:flex;flex-direction:column;background:rgba(9,13,18,.93);color:#e6ebf1;border:1px solid #2f4252;border-radius:12px;box-shadow:0 6px 22px #0008;font-size:13.5px;line-height:1.4}
#rgCard[hidden]{display:none}#rgCard .rg-grip{height:14px;cursor:grab;touch-action:none;border-radius:12px 12px 0 0;background:repeating-linear-gradient(90deg,transparent 0 6px,#ffffff14 6px 8px);flex:none}
#rgCard .rg-hd{display:flex;gap:6px;align-items:flex-start;padding:2px 10px 4px}#rgCard .rg-hd b{flex:1;font-size:14px;color:#9fe3f2}
#rgCard .rg-hd button,#rgCard .rg-nav button{background:#1a2733;color:#e6ebf1;border:1px solid #33495b;border-radius:8px;min-width:30px;min-height:28px;padding:2px 8px;cursor:pointer;font-size:13px}
#rgCard .rg-sc{overflow:auto;padding:0 10px 8px;flex:1;min-height:0}
#rgCard .rg-lbl{color:#9aa7b4;font-size:12px;margin:6px 0 3px}
#rgCard .rg-chips{display:flex;flex-wrap:wrap;gap:4px}#rgCard .rg-chips button{background:#16212b;color:#dbe6ee;border:1px solid #2f3d4b;border-radius:14px;padding:3px 9px;min-height:28px;font-size:12.5px;cursor:pointer}
#rgCard .rg-chips button[aria-pressed=true]{background:#0f4f61;border-color:#1fb6d6;color:#fff}
#rgCard .rg-nav{display:flex;align-items:center;gap:6px;margin-top:6px}#rgCard .rg-nav span{flex:1;text-align:center;color:#9aa7b4;font-size:12.5px}
#rgCard .rg-st{margin-top:5px;background:#101a22;border:1px solid #23394a;border-radius:9px;padding:7px 9px}#rgCard .rg-st .rg-t{margin:0 0 3px;font-size:14px;font-weight:700;color:#fff}#rgCard .rg-st p{margin:0}
#rgCard .rg-ft{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:7px}#rgCard .rg-ft input{flex:1;min-width:90px;accent-color:#1fb6d6}
#rgCard.fold .rg-sc{display:none}#rgCard .rg-rs{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none}
#rgCard .rg-rs::before{content:"";position:absolute;right:4px;bottom:4px;width:9px;height:9px;border-right:2px solid #8fb3c4;border-bottom:2px solid #8fb3c4}
#rgCard.flow{position:relative;left:auto;right:auto;bottom:auto;top:auto;width:auto;max-height:none;margin:6px 0;box-shadow:none}#rgCard.flow .rg-grip,#rgCard.flow .rg-rs{display:none}#rgCard.flow .rg-hd{padding-top:8px}
#rgLabels{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden}
#rgLabels .lbl{font:600 12.5px/1.16 Inter,system-ui,sans-serif;color:#f2f7fa;border-color:#5f8296}#rgLabels .lbl.h{border-color:#3ff0ff;color:#bff7ff}
#pickbar select#rgSel2{max-width:230px}
@media (max-width:700px){#rgLabels .lbl{font-size:13px}}`;
document.head.appendChild(st0);

let LABMODE = localStorage.getItem('msk:rglab') || 'key';
function card() {
  let el = $('#rgCard'); if (el) return el; const stage = $('#stage'); if (!stage) return null;
  el = document.createElement('div'); el.id = 'rgCard'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Close-up guide');
  stage.appendChild(el); movable(el); return el;
}
function movable(el) {
  el.addEventListener('pointerdown', e => {
    const g = e.target.closest('.rg-grip'), rs = e.target.closest('.rg-rs'); if (!g && !rs) return;
    e.preventDefault(); const par = el.offsetParent.getBoundingClientRect(), r = el.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
    el.setPointerCapture(e.pointerId);
    const mv = ev => { if (g) { el.style.right = 'auto'; el.style.bottom = 'auto';
        el.style.left = Math.max(0, Math.min(par.width - 60, r.left - par.left + ev.clientX - sx)) + 'px';
        el.style.top = Math.max(0, Math.min(par.height - 30, r.top - par.top + ev.clientY - sy)) + 'px'; }
      else { el.style.width = Math.max(220, r.width + ev.clientX - sx) + 'px'; el.style.maxHeight = 'none'; el.style.height = Math.max(120, r.height + ev.clientY - sy) + 'px'; } };
    const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
  el.addEventListener('dblclick', e => { if (e.target.closest('.rg-grip,.rg-rs')) ['left', 'top', 'right', 'bottom', 'width', 'height', 'maxHeight'].forEach(k => el.style[k] = ''); });
}
function renderCard() {
  const el = card(); if (!el) return; const R = cur; if (!R) { el.hidden = true; return; }
  // phones: the card sits under the 3D view instead of covering it
  const stage = $('#stage'), flow = stage && stage.clientWidth < 600;
  if (flow && el.parentNode === stage) { stage.after(el); el.classList.add('flow'); }
  else if (!flow && stage && el.parentNode !== stage) { stage.appendChild(el); el.classList.remove('flow'); }
  const vs = viewsOf(R), T = R.tour || [], s = T[step];
  el.hidden = false;
  el.innerHTML = `<div class="rg-grip" title="Drag to move (double-click to put back)"></div>
  <div class="rg-hd"><b>${esc(R.n)}${R.side === 'M' ? '' : side === 'R' ? ' (right)' : ' (left)'}</b><button data-rgf title="Fold or open">${el.classList.contains('fold') ? '▸' : '▾'}</button><button data-rgx title="Leave the close-up" aria-label="Close">✕</button></div>
  <div class="rg-sc">
    <div class="rg-lbl">Views</div><div class="rg-chips">${vs.map(([n], i) => `<button data-rgv="${i}" aria-pressed="${i === viewIx && step < 0}">${esc(n)}</button>`).join('')}</div>
    ${T.length ? `<div class="rg-lbl">Step by step</div>
    <div class="rg-nav"><button data-rgp aria-label="Previous step" ${step <= 0 ? 'disabled' : ''}>◀</button><span>${step < 0 ? `${T.length} steps` : `Step ${step + 1} of ${T.length}`}</span><button data-rgn aria-label="Next step" ${step >= T.length - 1 ? 'disabled' : ''}>${step < 0 ? 'Start ▶' : '▶'}</button></div>
    ${s ? `<div class="rg-st" aria-live="polite"><div class="rg-t">${esc(s.t)}</div><p>${esc(s.x)}</p></div>` : ''}` : ''}
    <div class="rg-ft"><span class="rg-lbl" style="margin:0">Labels</span><span class="rg-chips">${[['key', 'Key parts'], ['all', 'All'], ['off', 'Off']].map(([k, n]) => `<button data-rgl="${k}" aria-pressed="${LABMODE === k}">${n}</button>`).join('')}</span></div>
    <div class="rg-ft"><label class="rg-lbl" style="margin:0" for="rgEx">Pull apart</label><input type="range" id="rgEx" min="0" max="100" value="${Math.round((C.S.explode || 0) * 100)}" aria-label="Pull the parts of this close-up apart"></div>
  </div><div class="rg-rs" title="Drag to resize"></div>`;
  el.querySelectorAll('[data-rgv]').forEach(b => b.onclick = () => { step = -1; lightUp([]); applyView(+b.dataset.rgv); renderCard(); });
  el.querySelector('[data-rgp]')?.addEventListener('click', () => goStep(step - 1));
  el.querySelector('[data-rgn]')?.addEventListener('click', () => goStep(step + 1));
  el.querySelectorAll('[data-rgl]').forEach(b => b.onclick = () => { LABMODE = b.dataset.rgl; localStorage.setItem('msk:rglab', LABMODE); labelsDirty = true; renderCard(); });
  el.querySelector('[data-rgf]').onclick = () => { el.classList.toggle('fold'); renderCard(); };
  el.querySelector('[data-rgx]').onclick = () => closeRegion();
  const ex = el.querySelector('#rgEx'); ex.oninput = () => { clearTimeout(exTimer); setExplode(ex.value / 100); };
}

// ---------- the whole body with nothing picked: named like the plate of an atlas, front and back, muscles or (X-ray, muscles off) bones ----------
// [part, side, name if not its own, a place on it that is seen from there (cm)]; the first ones stay when there is not room for all
const PLATE = {
  muscleF:[['Sternocostal part of pectoralis major', 'R', 'Pectoralis major', [-8.3, 126.1, 19.9]], ['Acromial part of deltoid', 'L', 'Deltoid', [20.3, 130.3, 9.6]], ['Long head of biceps brachii', 'R', 'Biceps brachii', [-21, 116, 10.2]], ['external oblique', 'L', 'Rectus sheath (over rectus abdominis)', [4.8, 104, 19.4]], ['external oblique', 'R', '', [-13, 106, 13]], ['rectus femoris', 'R', '', [-8.9, 54.9, 14.2]], ['sartorius', 'L', '', [5.3, 59.2, 12.4]],
    ['tibialis anterior', 'R', '', [-9.3, 19.8, 8.7]], ['Medial head of gastrocnemius', 'L', 'Gastrocnemius', [3.6, 30.6, 5.2]], ['sternocleidomastoid', 'R', '', [-1.8, 134, 15.4]], ['brachioradialis', 'R', '', [-25.6, 97.9, 10.5]], ['flexor carpi radialis', 'L', '', [22.8, 93.2, 11.8]], ['vastus lateralis', 'R', '', [-12.1, 52.2, 12.9]], ['vastus medialis', 'L', '', [6, 52.3, 13.4]], ['adductor longus', 'L', '', [3.6, 74, 14.1]],
    ['serratus anterior', 'L', '', [13.6, 118.7, 10.9]], ['tensor fasciae latae', 'R', '', [-13.7, 83.5, 13.6]], ['Orbital part of orbicularis oculi', 'L', 'Orbicularis oculi', [3.9, 153, 16.9]], ['fibularis longus', 'R', '', [-12.2, 25.7, 6]], ['frontalis', 'R', '', [-3.2, 157.7, 17.9]], ['Orbicularis oris', 'L', '', [0.6, 145.8, 18.1]]],
  muscleB:[['Transverse part of trapezius', 'L', 'Trapezius', [5.6, 135.8, 0.1]], ['latissimus dorsi', 'R', '', [-7.5, 111, 0.4]], ['Spinal part of deltoid', 'R', 'Deltoid', [-17.7, 129.6, 0.5]], ['Long head of triceps brachii', 'L', 'Triceps brachii', [17.9, 116, 1.8]], ['gluteus maximus', 'R', '', [-7.9, 82.4, -0.4]], ['Long head of biceps femoris', 'R', 'Biceps femoris', [-9.9, 57.5, 3]], ['semitendinosus', 'L', '', [4.4, 57.5, 2.7]], ['Lateral head of gastrocnemius', 'L', 'Gastrocnemius', [9.6, 34.8, 0]], ['calcaneal tendon', 'R', 'Achilles (calcaneal) tendon', [-7.8, 14.6, 2.5]],
    ['infraspinatus', 'L', '', [10.8, 127.3, -1.4]], ['teres major', 'R', '', [-12, 125.2, 0.5]], ['gluteus medius', 'L', '', [10.8, 92.1, 5.5]], ['extensor digitorum', 'R', '', [-25.2, 87, 8.6]], ['external oblique', 'L', '', [9.9, 100.2, 6.4]], ['iliotibial tract', 'R', '', [-13.6, 73.9, 7.6]], ['soleus', 'R', '', [-10.4, 18.1, 3]], ['semimembranosus', 'L', '', [3.5, 52.7, 4.2]], ['splenius capitis', 'R', '', [-3.8, 148.3, 5.3]], ['Humeral head of flexor carpi ulnaris', 'L', 'Flexor carpi ulnaris', [18.7, 98.3, 6.9]]],
  boneF:[['clavicle', 'R', '', [-8.5, 135.4, 11.3]], ['humerus', 'L', '', [18.6, 118.7, 6.6]], ['Body of sternum', 'M', 'Sternum', [0.3, 124.4, 19.6]], ['radius', 'R', '', [-24.2, 92.8, 8.7]], ['ulna', 'L', '', [22.9, 94.8, 8.4]], ['hip bone', 'R', '', [-10.5, 91, 9.6]], ['Sacrum', 'M', '', [0.3, 87.3, 4.1]], ['femur', 'L', '', [9.5, 61.3, 10.9]], ['patella', 'R', '', [-8.1, 41.8, 11.5]], ['tibia', 'L', '', [6.9, 28, 7.3]], ['fibula', 'R', '', [-10.8, 22.6, 5.8]], ['scapula', 'L', '', [12.3, 132, 5.6]],
    ['mandible', 'M', '', [0.4, 145.8, 17.8]], ['Third lumbar vertebra', 'M', 'Lumbar spine (L3)', [-0.3, 100.4, 11.5]], ['fifth rib', 'R', 'Ribs', [-11.3, 122.8, 14.4]], ['talus', 'L', '', [7.2, 6.1, 8.2]], ['frontal bone', 'M', '', [-1.8, 158.6, 17.7]], ['third metacarpal bone', 'R', 'Metacarpals', [-26, 76.7, 12.2]]],
  boneB:[['scapula', 'L', '', [10.4, 129.2, 2.4]], ['humerus', 'R', '', [-19.6, 119.7, 5.5]], ['Sacrum', 'M', '', [0.8, 85.2, 0.7]], ['hip bone', 'R', '', [-8.5, 90, 6.4]], ['radius', 'R', '', [-25.4, 91.8, 7.9]], ['ulna', 'L', '', [22.3, 95.1, 6.9]], ['femur', 'L', '', [9, 60.7, 8.1]], ['tibia', 'R', '', [-7.1, 28, 7]], ['fibula', 'L', '', [10.2, 21.8, 5]], ['calcaneus', 'R', '', [-8.6, 2.4, 1.4]], ['Sixth thoracic vertebra', 'M', 'Thoracic spine (T6)', [-0.2, 126.4, 0.9]],
    ['Third lumbar vertebra', 'M', 'Lumbar spine (L3)', [0.2, 100, 5.6]], ['ninth rib', 'L', 'Ribs', [7.8, 114.7, 1.6]], ['occipital bone', 'M', '', [1.1, 153.7, 0.6]], ['Fifth cervical vertebra', 'M', 'Cervical spine (C5)', [0.1, 141.9, 5.9]]],
};
let plate = '', face = 'F', plateOn = localStorage.getItem('msk:plate') !== '0';
// which plate fits the picture ('' = none: a case, a region, a single part or the skin is shown)
function plateOf(camera) {
  if (!plateOn || cur || C.S.iso || C.S.zone || C.S.explode || C.S.clip.on || window.__simBuild?.cur?.()) return ''; const L = C.S.layer; if (L.skin.on && L.skin.op > 0.5) return '';
  const e = camera.matrixWorld.elements; if (e[10] > 0.25) face = 'F'; else if (e[10] < -0.25) face = 'B'; return (L.muscle.on && L.muscle.op > 0.45 && !C.S.xray ? 'muscle' : L.bone.on ? 'bone' : '') + face;
}
function buildPlate() {
  const host = labHost(); if (!host) return; host.innerHTML = ''; labs = []; lastKey = place.at = ''; (PLATE[plate] || []).forEach(([b, s, n, at], i) => {
    const p = C.find(b, s === 'M' ? 'R' : s)[0]; if (!p || !p.mesh.visible) return;
    const t = document.createElement('div'); t.textContent = n || partName(p); t.className = 'lbl'; t.style.display = 'none'; host.append(t); labs.push({m:p.mesh, base:V(...at).sub(p.mesh.position), t, pri:1 + i * 0.01, to:s === 'M' ? undefined : (s === 'R') === plate.endsWith('F') ? 0 : 1});
  });
}
export function setPlate(on) {
  plateOn = on; localStorage.setItem('msk:plate', on ? '1' : '0'); plate = '-'; $('#bNames')?.setAttribute('aria-pressed', on);
  if (cur) { LABMODE = on ? 'key' : 'off'; localStorage.setItem('msk:rglab', LABMODE); labelsDirty = true; renderCard(); } C.redraw();
}
{ const b = $('#bNames'); if (b) { b.setAttribute('aria-pressed', plateOn); b.onclick = () => setPlate(!plateOn); } }

// ---------- labels: leader-dot tags on the structures, decluttered so they never pile on top of each other ----------
let labelsDirty = true, labs = [], lastKey = '', NM = null;
function buildLabels() {
  labelsDirty = false; const host = labHost(); if (!host) return; host.innerHTML = ''; labs = [];
  if (!cur || LABMODE === 'off') return;
  let keys = hiKeys.length ? hiKeys : (cur.groups[0] || [, []])[1];
  const hiSet = new Set(hiKeys);
  if (LABMODE === 'all') keys = [...new Set([...hiKeys, ...cur.groups.flatMap(g => g[1])])];
  const seen = new Set();
  for (const k of keys) for (const x of meshesFor(k)) {
    if (!x.m || seen.has(x.m)) continue; seen.add(x.m);
    let base; if (x.p) base = x.p.center.clone(); else { x.m.updateMatrixWorld(); base = new THREE.Box3().setFromObject(x.m).getCenter(V()).sub(x.m.position); }
    const t = document.createElement('div'); t.textContent = x.n; t.className = hiSet.has(k) ? 'lbl h' : 'lbl'; t.style.display = 'none'; host.append(t);
    labs.push({m:x.m, base, t, pri:hiSet.has(k) ? 0 : 1});
  }
  labs.sort((a, b) => a.pri - b.pri);
  lastKey = place.at = '';
}
function labHost() { let h = $('#rgLabels'); if (!h) { const s = $('#stage'); if (!s) return null; h = document.createElement('div'); h.id = 'rgLabels'; s.appendChild(h); } return h; }
const P3 = new THREE.Vector3(), BODY = [-28, 0, -8, 28, 172, 18];
// slide the picture over so the close-up sits in the part of the view the guide card does not cover
let shifted = null; const sizeOf = e => window.__lite?.size ? __lite.size(e) : {w:e.clientWidth, h:e.clientHeight};      // (../lite.js: without a new layout of the page)
function shiftView(camera, W, H) {
  const el = cur ? $('#rgCard') : $('#inset.over:not(.big)'); let sx = 0, sy = 0;   // the guide card, or the picture box of an open case
  if (el && !el.hidden && W > 0 && el.parentNode === $('#stage')) { const pr = el.offsetParent?.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (pr) { const L = r.left - pr.left, Rr = r.right - pr.left, T = r.top - pr.top, B = r.bottom - pr.top;
      if (r.width > W * 0.7) { if (B > H * 0.6) sy = (B - T) / 2; else if (T < H * 0.4) sy = -(B - T) / 2; }
      else if (Rr < W * 0.6) sx = -Rr / 2; else if (L > W * 0.4) sx = (W - L) / 2; } }
  sx = Math.round(sx); sy = Math.round(sy * 0.8);
  const k = sx + ',' + sy + ',' + W + ',' + H; if (k === shifted) return; shifted = k;
  if (!sx && !sy) camera.clearViewOffset(); else camera.setViewOffset(W, H, sx, sy, W, H);
  C.redraw();
}
function tick() {
  requestAnimationFrame(tick);
  if (!C.get().renderer) return;      // the program can be here before the model
  const {camera, renderer} = C.get(), {w:W, h:H} = sizeOf(renderer.domElement);
  shiftView(camera, W, H); const pl = plateOf(camera); if (pl !== plate || !cur && labelsDirty) { plate = pl; if (!cur) { labelsDirty = false; buildPlate(); } if (!labs.length && NM) { NM.clear(); C.redraw(); } }
  if (cur && labelsDirty) buildLabels(); place(camera);
}
// also right before each picture (S.pre), with the view of that picture: placed in their own turn the names were a step behind the model
function place(camera) {
  if (!labs.length || !cur && !plate) return; const {w:W, h:H} = sizeOf(C.get().renderer.domElement);
  const key = camera.matrixWorld.elements.map(v => v.toFixed(3)).join() + W + 'x' + H + (C.S.explode || 0) + '|' + Math.floor(performance.now() / 1500) + (camera.view ? camera.view.offsetX + ',' + camera.view.offsetY : '');
  if (!NM) NM = names(labHost()); if (key === lastKey && !NM.go) return; const at = camera.matrixWorld.elements.join(); if (at !== place.at) { place.at = at; clearTimeout(occT); occT = setTimeout(occlusion, 260); } lastKey = key;
  NM.begin();                                            // left and right of the part, each with a thin line to its place (../names.js)
  for (const l of labs) {
    let ok = l.m.visible; let o = l.m; while (ok && o.parent) { o = o.parent; if (!o.visible) ok = false; }
    P3.copy(l.base).add(l.m.position);
    if (ok && clipAbs && P3[clipAbs.axis] > clipAbs.v + 0.3) ok = false;
    if (ok) { P3.project(camera); ok = P3.z < 1 && Math.abs(P3.x) < 0.98 && Math.abs(P3.y) < 0.98; }
    l.ndc = ok ? [P3.x, P3.y] : null; if (ok) NM.add(l.t, (P3.x + 1) / 2 * W, (1 - P3.y) / 2 * H, {pri:l.pri || 0.5, to:l.to});
  }
  NM.go = NM.end(cur ? {} : {box:BODY, proj:(x, y, z) => { P3.set(x, y, z).project(camera); return P3.z < 1 ? [(P3.x + 1) / 2 * W, (1 - P3.y) / 2 * H] : null; }});
}
// labels whose structure is hidden behind something else fade, checked once the camera settles
let occT = 0; const RC = new THREE.Raycaster();
function occlusion() {
  if (!cur && !plate || !labs.length) return; const {camera, fxGroup} = C.get();
  const objs = C.S.meshes.filter(m => m.visible && m.userData.part?.c !== 'skin'); fxGroup.traverse(o => { if (o.isMesh && o.visible) objs.push(o); });
  for (const l of labs) { if (!l.ndc) continue; RC.setFromCamera({x:l.ndc[0], y:l.ndc[1]}, camera);
    const hits = RC.intersectObjects(objs, false).filter(h => !clipAbs || h.point[clipAbs.axis] <= clipAbs.v + 0.05);
    let o = hits[0]?.object, own = false; while (o) { if (o === l.m) { own = true; break; } o = o.parent; }
    const behind = hits.length && !own; l.t.style.opacity = behind ? 0.6 : '';
    l.t.title = behind ? 'Behind other structures' : ''; }
}
requestAnimationFrame(tick); C.S.pre.push(place);
C.on && C.on('layers', () => { labelsDirty = true; });

export function openRegion(id, sd) {
  unghost(); window.MSK?.UI?.plain?.(); if (sd) side = sd; setExplode(0);
  for (const i of extraHidden) C.S.hidden.delete(i); extraHidden = [];
  const R = REGIONS[id]; cur = R || null; curId = R ? id : ''; step = -1; viewIx = 0; hiKeys = []; C.glow(null); labelsDirty = true;
  const body = $('#rgBody');
  for (const s of $$('#rgSel,#rgSel2')) s.value = curId;
  if (!R) { if (body) body.innerHTML = ''; renderCard(); C.showAll(); return; }
  const s = R.side === 'M' ? 'R' : side, c = R.c(s).clone(); if (R.up) c.y += R.up; R._c = c;
  C.S.hidden.clear(); C.S.zone = null;
  C.isolate(C.S.parts.filter(p => p.c !== 'skin' && p.box.distanceToPoint(c) < R.R).map(p => p.id).concat(C.S.parts.filter(p => p.c === 'skin').map(p => p.id)));
  if (R.hide) for (const p of C.S.parts) if (R.hide.test(p.base)) C.S.hidden.add(p.id);
  applyView(0);
  $('#chip') && ($('#chip').innerHTML = `Close-up: <b>${esc(R.n)}</b>${R.side === 'M' ? '' : side === 'R' ? ' (right)' : ' (left)'}. Tap a name to find it.`);
  renderCard();
  if (!body) return;
  body.innerHTML = `${R.side === 'M' ? '' : `<div class="t-chips"><button data-rgs="R" aria-pressed="${side === 'R'}">Right</button><button data-rgs="L" aria-pressed="${side === 'L'}">Left</button></div>`}
    <div class="t-lbl">Depth</div><div class="t-chips"><button data-rgd="skin">Skin</button><button data-rgd="muscle">Muscles</button><button data-rgd="deep">Deep</button><button data-rgd="bone">Bones</button></div>
    ${R.groups.map(([t, items]) => { const ok = items.filter(k => DRAWN(k) ? drawnFor(k) : partsFor(k).length);
      return ok.length ? `<details class="rg-g"${/Bones/.test(t) ? '' : ' open'}><summary>${esc(t)} (${ok.length})</summary><div class="t-chips">${ok.map(k => `<button data-rgi="${esc(k)}">${esc(label(k))}</button>`).join('')}</div></details>` : ''; }).join('')}`;
  body.querySelectorAll('[data-rgs]').forEach(b => b.onclick = () => openRegion(id, b.dataset.rgs));
  body.querySelectorAll('[data-rgd]').forEach(b => b.onclick = () => setDepth(b.dataset.rgd));
  $$('[data-rgd]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rgd === (R.depth || (R.deep ? 'deep' : 'muscle'))));
  body.querySelectorAll('[data-rgi]').forEach(b => b.onclick = () => showItem(b.dataset.rgi));
}
function closeRegion() {
  unghost(); setExplode(0); for (const i of extraHidden) C.S.hidden.delete(i); extraHidden = [];
  cur = null; curId = ''; step = -1; hiKeys = []; C.glow(null); x3dRestore();
  for (const s of $$('#rgSel,#rgSel2')) s.value = ''; const b = $('#rgBody'); if (b) b.innerHTML = '';
  renderCard(); C.showAll();
}
function showItem(k) {
  let obj = null;
  if (DRAWN(k)) { const L = drawnFor(k); if (!L) return; obj = L.mesh; const lay = obj.userData.layer; if (C.S.layer[lay]) C.S.layer[lay].on = true; if (lay !== 'muscle' && lay !== 'skin') { C.S.layer.skin.on = false; } }
  else { const ps = partsFor(k); if (!ps.length) return; for (const p of ps) { C.S.hidden.delete(p.id); if (C.S.iso) C.S.iso.add(p.id); } C.S.layer[ps[0].c].on = true; obj = ps[0].mesh; }
  C.applyLayers(); window.MSK?.UI?.renderLayers?.(); $$('[data-tl]').forEach(b => b.setAttribute('aria-pressed', !!C.S.layer[b.dataset.tl]?.on));
  const box = new THREE.Box3().setFromObject(obj), c = box.getCenter(V()), size = box.getSize(V()).length();
  const {camera, controls} = C.get(), dir = camera.position.clone().sub(controls.target).normalize();
  C.flyTo(c, Math.max(6, Math.min(cur ? cur.d : 30, size * 3.2)), dir);
  C.pick(obj); hiKeys = [k]; labelsDirty = true;
  $$('[data-rgi]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rgi === k));
  const stg = $('#stage'); if (stg) { const r = stg.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 60) stg.scrollIntoView({behavior: 'smooth', block: 'start'}); }
}

function options() {
  const by = {}; for (const [k, r] of Object.entries(REGIONS)) (by[r.g || 'More'] ||= []).push([k, r]);
  return `<option value="">Choose a region...</option>` + [...GROUPS, ...Object.keys(by).filter(g => !GROUPS.includes(g))].filter(g => by[g])
    .map(g => `<optgroup label="${esc(g)}">${by[g].map(([k, r]) => `<option value="${k}">${esc(r.n)}</option>`).join('')}</optgroup>`).join('');
}
function mount() {
  const body = document.querySelector('#tools .t-body'); if (!body) return setTimeout(mount, 400); if ($('#rgSel')) return;
  const st = document.createElement('style');
  st.textContent = `#tools .rg-g summary{cursor:pointer;color:#c9d4de;font-size:12.5px;margin:6px 0 3px}#tools .rg-g .t-chips button{font-size:12px;min-height:28px;padding:3px 8px}
#rgSel{width:100%;margin-bottom:4px;background:#1a232d;color:#e6ebf1;border:1px solid #2f3d4b;border-radius:8px;padding:5px}`;
  document.head.appendChild(st);
  const w = document.createElement('div');
  w.innerHTML = `<div class="t-lbl">Region close-up</div><select id="rgSel" aria-label="Open a detailed close-up of a body region">${options()}</select><div id="rgBody"></div>`;
  const ex = $('#exSel')?.closest('div'); ex && ex.parentNode === body ? body.insertBefore(w, ex) : body.appendChild(w);
  // a second picker beside "Show only" so the close-ups are one tap away without opening Explore
  const pb = $('#pickbar'); if (pb && !$('#rgSel2')) { const l = document.createElement('label'); l.innerHTML = `Close-up <select id="rgSel2" aria-label="Detailed close-up of a body region">${options()}</select>`; pb.prepend(l); }
  for (const s of $$('#rgSel,#rgSel2')) s.onchange = e => e.target.value ? openRegion(e.target.value) : closeRegion();
  for (const id of ['tAll', 'tReset', 'tIso', 'bReset', 'bWhole']) $('#' + id)?.addEventListener('click', () => { if (cur) closeRegion(); });
  window.MSK && (window.MSK.REG = {openRegion, closeRegion, goStep, applyView, REGIONS, miss:() => { const out = []; for (const [id, R] of Object.entries(REGIONS)) { openRegion(id); for (const t of R.tour || []) for (const k of t.hi || []) if (!meshesFor(k).length) out.push(id + ':' + k); } closeRegion(); return [...new Set(out)]; }, state:() => ({id:curId, step, viewIx, side})});
  const q = new URLSearchParams(location.search).get('region'); if (q && REGIONS[q]) setTimeout(() => openRegion(q), 300);
}
let rzT = 0; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (cur) renderCard(); }, 200); });
mount();
