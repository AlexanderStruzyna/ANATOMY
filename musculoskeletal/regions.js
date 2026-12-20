// Region close-ups: fly to one joint or area, show only that part of the body, and list every structure there
// (the real 3D bones and muscles plus the drawn cartilage, menisci, ligaments, bursae, glands, ear and nerves) to tap.
import * as C from './core.js?v=170';
import * as FX from './fx.js?v=170';
import {STRUCT} from './struct.js?v=170';
import {LIGS, NVS} from './fx.js?v=170';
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

const DRAWN = k => STRUCT[k] || LIGS[k] || NVS[k];
let cur = null, side = 'R', ghosted = [], clipped = false;
function drawnFor(k) { return FX.state.amb.find(l => l.key === k && (l.side === side || l.side === 'M')) || FX.state.ligs.find(l => l.key === k && (l.side === side || l.side === 'M')); }
function partsFor(name) { const s = cur && cur.side === 'M' ? 'R' : side; let ps = C.find(name, s); if (!ps.length) ps = C.find(name, s, {loose:true});
  if (cur && cur.side === 'M') ps = [...new Set([...ps, ...C.find(name, 'L')])];
  const c = cur && cur._c; return c ? ps.filter(p => p.box.distanceToPoint(c) < cur.R * 1.6) : ps; }
const label = k => { const d = DRAWN(k); return d ? d.n.replace(/ \(drawn path\)/, '') : cap(k); };

function unghost() { for (const p of ghosted) delete p.opOverride; ghosted = []; if (clipped) { C.setClip(false); clipped = false; $('#bCut')?.setAttribute('aria-pressed', false); } }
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
}

export function openRegion(id, sd) {
  unghost(); if (sd) side = sd;
  const R = REGIONS[id]; cur = R || null; const body = $('#rgBody');
  if (!R) { if (body) body.innerHTML = ''; C.showAll(); return; }
  const s = R.side === 'M' ? 'R' : side, c = R.c(s).clone(); if (R.up) c.y += R.up; R._c = c;
  C.S.hidden.clear(); C.S.zone = null;
  C.isolate(C.S.parts.filter(p => p.c !== 'skin' && p.box.distanceToPoint(c) < R.R).map(p => p.id).concat(C.S.parts.filter(p => p.c === 'skin').map(p => p.id)));
  if (R.hide) for (const p of C.S.parts) if (R.hide.test(p.base)) C.S.hidden.add(p.id);
  if (R.clip != null) { let lo = 1e9, hi = -1e9; for (const p of C.S.parts) { lo = Math.min(lo, p.box.min.x); hi = Math.max(hi, p.box.max.x); } C.setClip(true, 'x', (c.x + R.clip - (lo + hi) / 2) / ((hi - lo) / 2)); clipped = true; $('#bCut')?.setAttribute('aria-pressed', true); }
  if (R.ghost) for (const p of C.S.parts) if (R.ghost.test(p.base) && (R.side === 'M' || p.side === side || p.side === 'M')) { p.opOverride = 0.22; ghosted.push(p); }
  setDepth(R.deep ? 'deep' : 'muscle');
  const dir = V(...R.dir); if (side === 'L' && R.side !== 'M') dir.x = -dir.x;
  C.flyTo(c, R.d, dir);
  $('#chip') && ($('#chip').innerHTML = `Close-up: <b>${esc(R.n)}</b>${R.side === 'M' ? '' : side === 'R' ? ' (right)' : ' (left)'}. Tap a name to find it.`);
  if (!body) return;
  body.innerHTML = `${R.side === 'M' ? '' : `<div class="t-chips"><button data-rgs="R" aria-pressed="${side === 'R'}">Right</button><button data-rgs="L" aria-pressed="${side === 'L'}">Left</button></div>`}
    <div class="t-lbl">Depth</div><div class="t-chips"><button data-rgd="skin">Skin</button><button data-rgd="muscle">Muscles</button><button data-rgd="deep">Deep</button><button data-rgd="bone">Bones</button></div>
    ${R.groups.map(([t, items]) => { const ok = items.filter(k => DRAWN(k) ? drawnFor(k) : partsFor(k).length);
      return ok.length ? `<details class="rg-g"${/Bones/.test(t) ? '' : ' open'}><summary>${esc(t)} (${ok.length})</summary><div class="t-chips">${ok.map(k => `<button data-rgi="${esc(k)}">${esc(label(k))}</button>`).join('')}</div></details>` : ''; }).join('')}`;
  body.querySelectorAll('[data-rgs]').forEach(b => b.onclick = () => openRegion(id, b.dataset.rgs));
  body.querySelectorAll('[data-rgd]').forEach(b => b.onclick = () => setDepth(b.dataset.rgd));
  $$('[data-rgd]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rgd === (R.deep ? 'deep' : 'muscle')));
  body.querySelectorAll('[data-rgi]').forEach(b => b.onclick = () => showItem(b.dataset.rgi));
}
function showItem(k) {
  let obj = null;
  if (DRAWN(k)) { const L = drawnFor(k); if (!L) return; obj = L.mesh; const lay = obj.userData.layer; if (C.S.layer[lay]) C.S.layer[lay].on = true; if (lay !== 'muscle' && lay !== 'skin') { C.S.layer.skin.on = false; } }
  else { const ps = partsFor(k); if (!ps.length) return; for (const p of ps) { C.S.hidden.delete(p.id); if (C.S.iso) C.S.iso.add(p.id); } C.S.layer[ps[0].c].on = true; obj = ps[0].mesh; }
  C.applyLayers(); window.MSK?.UI?.renderLayers?.(); $$('[data-tl]').forEach(b => b.setAttribute('aria-pressed', !!C.S.layer[b.dataset.tl]?.on));
  const box = new THREE.Box3().setFromObject(obj), c = box.getCenter(V()), size = box.getSize(V()).length();
  const {camera, controls} = C.get(), dir = camera.position.clone().sub(controls.target).normalize();
  C.flyTo(c, Math.max(6, Math.min(cur ? cur.d : 30, size * 3.2)), dir);
  C.pick(obj);
  $$('[data-rgi]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rgi === k));
  const stg = $('#stage'); if (stg) { const r = stg.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 60) stg.scrollIntoView({behavior: 'smooth', block: 'start'}); }
}

function mount() {
  const body = document.querySelector('#tools .t-body'); if (!body) return setTimeout(mount, 400); if ($('#rgSel')) return;
  const st = document.createElement('style');
  st.textContent = `#tools .rg-g summary{cursor:pointer;color:#c9d4de;font-size:12.5px;margin:6px 0 3px}#tools .rg-g .t-chips button{font-size:12px;min-height:28px;padding:3px 8px}
#rgSel{width:100%;margin-bottom:4px;background:#1a232d;color:#e6ebf1;border:1px solid #2f3d4b;border-radius:8px;padding:5px}`;
  document.head.appendChild(st);
  const w = document.createElement('div');
  w.innerHTML = `<div class="t-lbl">Region close-up</div><select id="rgSel" aria-label="Open a detailed close-up of a body region"><option value="">Choose a region...</option>${Object.entries(REGIONS).map(([k, r]) => `<option value="${k}">${esc(r.n)}</option>`).join('')}</select><div id="rgBody"></div>`;
  const ex = $('#exSel')?.closest('div'); ex && ex.parentNode === body ? body.insertBefore(w, ex) : body.appendChild(w);
  $('#rgSel').onchange = e => openRegion(e.target.value);
  for (const id of ['tAll', 'tReset', 'tIso']) $('#' + id)?.addEventListener('click', () => { unghost(); cur = null; $('#rgSel').value = ''; $('#rgBody').innerHTML = ''; C.applyLayers(); });
  window.MSK && (window.MSK.REG = {openRegion, REGIONS});
}
mount();
