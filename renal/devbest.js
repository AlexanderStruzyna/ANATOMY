// 🎯 Device best views for the kidney simulator. Every line, catheter and dialysis access gets:
//  - the body parts it touches drawn round it (context anatomy): neck and chest veins, carotids and the heart for the tunnelled
//    dialysis line; brachial, radial and ulnar arteries with the cephalic and basilic veins for the fistula; femoral vessels,
//    inguinal ligament and nerve for the groin line; small bowel and the peritoneal space for peritoneal dialysis.
//  - a best view: camera angle chosen for that device, skin and muscle off, everything unrelated turned to faint glass,
//    the related organs and bones kept solid with a glowing rim, and floating labels on the parts that matter.
//  - live animation: comet-like flow in the lines (pulsing with each heartbeat in arteries and the fistula), the
//    dialysis machine circuit, and the peritoneal dialysis exchange cycle (fill, dwell, drain) with the fluid rising and falling.
// Context vessels come from vascular/vessels.json (devves.js) and context organs from the vascular model (devctx.js).
import * as C from './core.js?v=175';
import {VES} from './devves.js?v=175';
import {P} from './phys.js?v=175';
const {THREE, S, G} = C;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));

// ---------- context anatomy ----------
const MATS = {
  a: new THREE.MeshStandardMaterial({color:0xc8323a, roughness:0.45, emissive:0x300000}),
  v: new THREE.MeshStandardMaterial({color:0x3a4ea8, roughness:0.45, emissive:0x05082a}),
  heart: new THREE.MeshStandardMaterial({color:0xb04a4a, roughness:0.55, transparent:true, opacity:0.55, depthWrite:false}),
  bowel: new THREE.MeshStandardMaterial({color:0xd99a86, roughness:0.6, transparent:true, opacity:0.5, depthWrite:false}),
  cart: new THREE.MeshStandardMaterial({color:0xcfd8c8, roughness:0.6, transparent:true, opacity:0.7}),
  nerve: new THREE.MeshStandardMaterial({color:0xf2d24a, roughness:0.5, emissive:0x2a2000}),
  lig: new THREE.MeshStandardMaterial({color:0xe8e2d0, roughness:0.7}),
  perit: new THREE.MeshPhysicalMaterial({color:0x6fc4ff, emissive:0x0a3050, roughness:0.1, transparent:true, opacity:0.0, depthWrite:false, side:THREE.DoubleSide}),
  sac: new THREE.MeshBasicMaterial({color:0x9fc8e8, transparent:true, opacity:0.08, wireframe:true}),
};
const info = (n, txt) => ({n, txt});
const VINFO = {
  iju_R:'The right internal jugular is the preferred site for a tunnelled dialysis line: short, straight path into the SVC and right atrium. It runs lateral to the carotid inside the carotid sheath.',
  ij_R:'Lower right internal jugular: the catheter enters here (ultrasound guided) and runs straight down.', bcv_R:'Right brachiocephalic vein: short and vertical, so the catheter passes straight through.',
  bcv_L:'Left brachiocephalic vein crosses the chest: lines from the left side have to bend here, so they work less well and need to be longer.',
  svc:'Superior vena cava: the catheter tip passes through it to sit in the upper right atrium.', scv_R:'Subclavian veins are avoided for dialysis lines: stenosis here ruins the arm for a future fistula.', scv_L:'Subclavian veins are avoided for dialysis lines: stenosis here ruins the arm for a future fistula.',
  cca_R:'Common carotid artery: lies medial to the internal jugular. Accidental puncture is why ultrasound is used; never dilate an artery.',
  rad_L:'Radial artery: joined side-to-end to the cephalic vein at the wrist. Its flow (600+ mL/min once mature) is what makes the vein big enough to needle.',
  uln_L:'Ulnar artery and the palmar arches keep the hand perfused after the radial artery is diverted into the fistula. Check the Allen test before surgery.',
  brach_L:'Brachial artery: feeds the fistula. If the radial fistula fails, the next site is often brachiocephalic at the elbow.',
  ceph_L:'Cephalic vein: arterialised by the fistula, it thickens and widens over 6-12 weeks (rule of 6s). This is the vein that is needled.',
  bas_L:'Basilic vein: deeper; can be moved up to the surface (transposed) for a fistula if the cephalic vein is not usable.',
  sfa_R:'Femoral artery: lateral to the vein. Remember NAVEL from outside in: nerve, artery, vein, empty space, lymphatics.', fv_R:'Femoral vein: the dialysis catheter goes in here, medial to the pulse, below the inguinal ligament.', gsv_R:'Great saphenous vein joins the femoral vein just below the groin.',
};
function vesTube(k, mat) {
  const d = VES[k]; if (!d) return null;
  const pts = d.p.map(p => V(...p)), r = Math.max(...d.r) * 0.85;
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), Math.max(16, pts.length * 8), Math.max(0.08, r), 10), mat || (d.a ? MATS.a : MATS.v));
  m.userData.info = info(d.n, VINFO[k] || (d.a ? 'Artery shown to place the device in context.' : 'Vein shown to place the device in context.')); m.userData.ctx = 1;
  return m;
}
let MESHES = null;   // decoded context organs
async function ctxMeshes() {
  if (MESHES) return MESHES;
  const {HDR, B64} = await import('./devctx.js?v=175');
  const raw = Uint8Array.from(atob(B64), c => c.charCodeAt(0));
  const buf = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  MESHES = {};
  for (const h of HDR) {
    const q = new Uint16Array(buf, h.o, h.v * 3), pos = new Float32Array(h.v * 3);
    for (let i = 0; i < h.v * 3; i++) { const k = i % 3; pos[i] = h.lo[k] + q[i] / 65535 * (h.hi[k] - h.lo[k]); }
    let o = h.o + h.v * 6; o += (4 - o % 4) % 4;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, o, h.t * 3).slice(), 1)); g.computeVertexNormals();
    MESHES[h.n] = g;
  }
  return MESHES;
}
const CTX = {};   // device -> context group
const tubeP = (pts, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p)), false, 'centripetal'), 40, r, 10), mat);
async function buildCtx(k) {
  if (CTX[k]) return CTX[k];
  const g = new THREE.Group(); g.userData.ctxFor = k; g.visible = false; G.body.add(g); CTX[k] = g;
  const add = (m, i) => { if (!m) return; if (i) m.userData.info = i; m.userData.ctx = 1; g.add(m); return m; };
  if (k === 'hd') {
    for (const v of ['iju_R', 'ij_R', 'iju_L', 'ij_L', 'bcv_R', 'bcv_L', 'svc', 'scv_R', 'scv_L', 'axv_R', 'azygos']) add(vesTube(v));
    for (const a of ['cca_R', 'cca_L', 'asc', 'arch', 'bct', 'sub_R', 'sub_L']) add(vesTube(a));
    const M = await ctxMeshes();
    add(new THREE.Mesh(M.Heart, MATS.heart), info('Heart (right atrium at the catheter tip)', 'The tip of a tunnelled dialysis catheter sits in the upper right atrium (a non-tunnelled line at the cavo-atrial junction): high flow there lets the machine draw 300-450 mL/min without the line sucking against the vein wall.'));
    add(new THREE.Mesh(M['Thyroid cartilage'], MATS.cart), info('Thyroid cartilage', 'Landmark at the front of the neck. The internal jugular runs down the side of the neck, beside the carotid, under sternocleidomastoid.'));
    // sternocleidomastoid outline, the muscle that the triangle-of-Sedillot approach uses
    const scm = new THREE.MeshStandardMaterial({color:0xb06a5a, roughness:0.6, transparent:true, opacity:0.32, depthWrite:false});
    add(tubeP([[-5.2, 149, 6.5], [-4.2, 143, 10.6], [-2.6, 137.8, 13.4], [-1.4, 135.6, 14.6]], 0.75, scm), info('Sternocleidomastoid (sternal head)', 'The internal jugular is entered at the apex of the triangle between the two heads of sternocleidomastoid and the clavicle, lateral to the carotid pulse, under ultrasound.'));
    add(tubeP([[-5.2, 149, 6.5], [-4.8, 143, 9.6], [-4.6, 138, 12.0], [-4.4, 136.2, 13.0]], 0.6, scm), info('Sternocleidomastoid (clavicular head)', 'The two heads and the clavicle make a small triangle: the internal jugular lies under its apex.'));
  } else if (k === 'avf') {
    for (const a of ['ax_L', 'brach_L', 'rad_L', 'uln_L', 'spa_arch_L', 'dpa_arch_L', 'radsn_L']) add(vesTube(a));
    for (const v of ['ceph_L', 'bas_L', 'mcv_L', 'brv_L', 'axv_L']) add(vesTube(v));
  } else if (k === 'fem') {
    for (const a of ['sfa_R', 'lcfa_R', 'mcfa_R']) add(vesTube(a));
    for (const v of ['fv_R', 'dfv_R', 'gsv_R']) add(vesTube(v));
    add(tubeP([[-11.2, 90.2, 15.2], [-8.6, 87.5, 16.0], [-5.2, 84.2, 16.4], [-1.6, 81.1, 15.1]], 0.16, MATS.lig), info('Inguinal ligament', 'From the anterior superior iliac spine to the pubic tubercle. Puncture the femoral vein BELOW it: above it a bleed goes into the retroperitoneum, where it cannot be compressed and is easily missed.'));
    add(tubeP([[-8.4, 90, 12.6], [-8.8, 85, 15.2], [-9.6, 81.5, 16.2], [-11, 78, 14.6], [-12, 72, 13]], 0.13, MATS.nerve), info('Femoral nerve', 'Most lateral in the femoral triangle (NAVEL: nerve, artery, vein, empty space, lymphatics). Feel the femoral pulse and go about 1 cm medial for the vein.'));
    for (const [p, n] of [[V(-11.2, 90.2, 15.2), 'Anterior superior iliac spine'], [V(-1.6, 81.1, 15.1), 'Pubic tubercle']]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), MATS.lig); s.position.copy(p); add(s, info(n, 'Bony landmark for the inguinal ligament.')); }
  } else if (k === 'pd') {
    const M = await ctxMeshes();
    add(new THREE.Mesh(M.Jejunum, MATS.bowel), info('Small bowel (jejunum)', 'Bowel loops float in the peritoneal cavity. The peritoneum covering them and lining the abdominal wall (about 1-2 m², rich in capillaries) is the dialysis membrane.'));
    add(new THREE.Mesh(M.Ileum, MATS.bowel), info('Small bowel (ileum)', 'Constipation or a full rectum pushes bowel against the catheter tip: the commonest cause of poor drainage (outflow failure). Treat with laxatives first.'));
    // the peritoneal cavity: a thin glass sac and the dialysate pool inside it (grows during fill, shrinks during drain)
    const sac = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), MATS.sac); sac.scale.set(10.5, 13, 5.5); sac.position.set(0, 94, 12.5); sac.raycast = () => {}; g.add(sac);
    const pool = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), MATS.perit); pool.position.set(0, 86, 12); pool.renderOrder = 8; pool.userData.info = info('Dialysate in the peritoneal cavity', 'About 2 L of warm dialysate fills the space round the bowel. During the dwell, urea, creatinine, potassium and phosphate diffuse from peritoneal capillaries into it, and glucose (or icodextrin) pulls water across: ultrafiltration.'); g.add(pool); g.userData.pool = pool;
    const sol = new THREE.Group(); g.add(sol); g.userData.sol = sol;
    const cols = [0xffb000, 0x80e0ff, 0xff6a9a];
    for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({color:cols[i % 3], transparent:true, opacity:0.9, depthTest:false})); m.renderOrder = 14; m.userData.seed = Math.random(); m.raycast = () => {}; sol.add(m); }
  } else if (k === 'nephR' || k === 'stentR') {
    // nothing extra: kidney, ureter, ribs and bladder are part of the model; labels and the posterior view do the work
  } else if (k === 'spc') {
    // peritoneal reflection over the bladder dome: the catheter must go below it (bladder full, in the midline)
    const pr = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), new THREE.MeshStandardMaterial({color:0x9fd8ff, transparent:true, opacity:0.28, side:THREE.DoubleSide, depthWrite:false}));
    pr.scale.set(6.5, 4, 6); pr.position.set(0, 83.5, 9.5); add(pr, info('Peritoneal reflection', 'The peritoneum drapes over the top of the bladder. A full bladder pushes it up and out of the way, so the suprapubic needle passes through the abdominal wall straight into bladder without crossing bowel. Prior pelvic surgery or an empty bladder raises the risk of bowel injury: use ultrasound.'));
  }
  g.traverse(o => { if (o.isMesh && !o.userData.info && o.material !== MATS.sac) o.raycast = () => {}; });
  return g;
}
function syncCtx() {
  const on = new Set(S.devs || []);
  for (const [k, g] of Object.entries(CTX)) g.visible = on.has(k) && S.level === 'body' && !!S.layer.dev;
}

// ---------- best views ----------
const ur = i => (S.urPath || [])[Math.max(0, Math.min((S.urPath || []).length - 1, i))]?.clone() || V(0, 78, 9);
const bc = k => { const p = S.byK[k]; if (!p?.mesh) return null; return new THREE.Box3().setFromObject(p.mesh).getCenter(V()); };
const vp = (k, u) => { const d = VES[k]; if (!d) return V(); const i = Math.round(u * (d.p.length - 1)); return V(...d.p[i]); };
const SPEC = {
  foley:{dir:[-1, 0.14, 0.42], re:/hip bone|Sacrum|Fifth lumbar/, keep:['uro', 'bladder', 'urethra', 'prostate', 'svR', 'svL', 'tesR', 'tesL'], out:['bladder', 'urethra', 'prostate'], fit:() => [V(0, 85, 10), V(0, 69.5, 18.5), V(0, 75.5, 5.5), V(0, 82.5, 15.5), V(-3, 66, 17)],
    lab:() => [['Bladder', bc('bladder').add(V(0, 1.6, 0))], ['Balloon on the bladder neck', ur(0).add(V(0, 1.15, 0.25))], ['Prostate', bc('prostate')], ['Bulbar bend (under the pubic bone)', ur(5)], ['Penile urethra', ur(12)], ['Meatus', ur(17)], ['Strapped to the thigh', V(-6.5, 60, 15.8)], ['Pubic symphysis', V(0, 82.5, 14.5)]]},
  coude:{same:'foley', lab:() => [['Coudé tip rides over the prostate', ur(0).add(V(0, 2.3, 1.0))], ['Enlarged prostate (where a straight tip sticks)', bc('prostate')], ['Bladder', bc('bladder').add(V(0, 1.6, 0))], ['Bulbar bend', ur(5)], ['Meatus', ur(17)]]},
  cbi:{same:'foley', lab:() => [['3-way catheter: big balloon tamponades the prostatic bed', ur(0).add(V(0, 1.15, 0.25))], ['Saline in (third lumen)', V(7, 90, 20)], ['Pink outflow to the bag', V(-10, 52, 16)], ['Bladder', bc('bladder').add(V(0, 1.6, 0))], ['Prostate (resected bed bleeds)', bc('prostate')]]},
  spc:{dir:[-1, 0.18, 0.55], re:/hip bone|Sacrum/, keep:['uro', 'bladder', 'urethra', 'prostate', 'mus_rectus_abdominis'], out:['bladder'], fit:() => [bc('bladder').add(V(0, 6, 0)), bc('bladder').add(V(0, 3, 14)), V(0, 75, 5), V(0, 72, 15)],
    lab:() => [['Bladder dome', bc('bladder').add(V(0, 2.4, 0))], ['2 finger-breadths above the pubis, midline', bc('bladder').add(V(0, 3.6, 11.4))], ['Balloon inside the bladder', bc('bladder').add(V(0, 1.0, 0.7))], ['Peritoneal reflection (stay below it)', V(0, 87, 10)], ['Pubic symphysis', V(0, 82.5, 14.5)], ['Rectus abdominis', V(-2.5, 90, 15.5)]]},
  nephR:{dir:[-0.55, 0.25, -1], re:/Right (eleventh|twelfth|tenth) rib|Twelfth thoracic|First lumbar|Second lumbar|Right hip bone/, keep:['kidR', 'ureR', 'adrR', 'raR', 'rvR', 'mus_quadratus_lumborum', 'mus_psoas_major'], out:['kidR'], fit:() => { const k = S.byK.kidR.c0; return [k.clone().add(V(0, 7, 0)), k.clone().add(V(-9, -7, -10)), k.clone().add(V(4, -6, 2)), k.clone().add(V(-11, -16, -9))]; },
    lab:() => { const k = S.byK.kidR.c0; return [['Right kidney (seen from behind)', k.clone().add(V(-2, 4, -1))], ['Pigtail curled in the renal pelvis', k.clone().add(V(1.1, -0.3, 0.4))], ['Posterior lower-pole calyx (least vascular route)', k.clone().add(V(-0.6, -3.2, -1.6))], ['Skin exit below the 12th rib', V(k.x - 7, k.y - 5, k.z - 9)], ['12th rib (stay below: pleura)', V(-6, 104, 4.2)], ['Ureter', V(-3.4, 96, 10.9)], ['Nephrostomy bag', V(k.x - 11, k.y - 19, k.z - 9)]]; }},
  stentR:{devFit:1, dir:[-0.6, 0.05, 1], re:/Right hip bone|Sacrum/, keep:['kidR', 'ureR', 'bladder', 'urethra', 'prostate', 'iiaR', 'eiaR', 'ciaR'], out:['kidR', 'ureR', 'bladder'], fit:() => [S.byK.kidR.c0.clone().add(V(0, 6, 0)), bc('bladder'), V(-8, 92, 10)],
    lab:() => { const k = S.byK.kidR.c0, L = S.ureLine.R; return [['Upper J curl in the renal pelvis', k.clone().add(V(1.0, -0.2, 0.3))], ['Stent runs inside the ureter', L[Math.floor(L.length * 0.45)]], ['Crosses the iliac vessels', L[Math.floor(L.length * 0.7)]], ['Lower J curl in the bladder', C.along(L, 1).add(V(0.8, 0.2, 0.4))], ['Bladder (urine can reflux up a stent)', bc('bladder').add(V(0, 2, 0))]]; }},
  hd:{dir:[-0.45, 0.12, 1], re:/Right clavicle|Left clavicle|Manubrium|Body of sternum|first rib|second rib|Right third rib|Left third rib|First thoracic/, keep:['ivc'], out:[], fit:() => [V(-4.5, 146, 8), V(2, 119, 14), V(-22, 109, 24), V(-19, 124, 24)],
    lab:() => [['Right internal jugular (entry)', vp('ij_R', 0.3)], ['Common carotid (stay medial)', vp('cca_R', 0.55)], ['Tunnel under the skin', V(-4.2, 133, 14.2)], ['Dacron cuff', V(-3.9, 128, 13.8)], ['Exit site on the chest', V(-3.6, 124, 13.5)], ['SVC', vp('svc', 0.4)], ['Tip in the right atrium', V(-1.6, 126.5, 10.5)], ['Heart', V(3.5, 121, 15)], ['Clavicle', V(-7, 135.4, 12.5)], ['Dialyser', V(-17.8, 120, 24.6)], ['Blood pump', V(-21.5, 113.4, 23.8)]]},
  fem:{dir:[-0.55, 0.15, 1], re:/Right hip bone|Right femur|Sacrum/, keep:['ivc', 'cfv_R', 'cfa_R', 'eivR', 'eiaR', 'civR', 'ciaR', 'bladder'], out:[], fit:() => [V(-1, 91, 12), V(-13, 70, 16), V(-27, 63, 24), V(-25, 78, 24)],
    lab:() => [['Inguinal ligament (go below it)', V(-6.9, 85.8, 16.3)], ['Femoral nerve (lateral)', V(-10.4, 79.5, 15.6)], ['Femoral artery (pulse)', vp('sfa_R', 0.1)], ['Femoral vein (catheter here)', V(-7.4, 79.5, 13.5)], ['Catheter tip in the iliac vein / IVC', V(-2.0, 88, 11.6)], ['Anterior superior iliac spine', V(-11.2, 90.2, 15.2)], ['CRRT filter', V(-22.8, 74, 24.6)]]},
  avf:{devFit:1, dir:[0.25, 0.2, 1], re:/Left radius|Left ulna|Left humerus|Left (scaphoid|lunate|trapezium)/, keep:[], out:[], fit:() => [V(24, 108, 9), V(29, 77, 13), V(19, 100, 7)],
    lab:() => [['Anastomosis: feel the thrill', V(27.4, 82, 12.2)], ['Radial artery (inflow)', vp('rad_L', 0.55)], ['Arterialised cephalic vein (needled)', V(25.4, 97, 9.2)], ['Ulnar artery keeps the hand perfused', vp('uln_L', 0.55)], ['Palmar arches', vp('spa_arch_L', 0.5)], ['Brachial artery', vp('brach_L', 0.5)], ['Basilic vein', vp('bas_L', 0.4)], ['Radius', V(25.5, 92, 9)]]},
  pd:{dir:[-0.25, 0.12, 1], re:/hip bone|Sacrum|Fifth lumbar|Fourth lumbar/, keep:['bladder', 'org_colon', 'org_rectum'], out:[], fit:() => [V(0, 106, 12), V(-10, 80, 12), V(10, 80, 12), V(5, 92, 20)],
    lab:() => [['Exit site (points down)', V(3, 92, 18.5)], ['Two Dacron cuffs in the tunnel', V(4.6, 88.5, 18)], ['Coiled tip deep in the pelvis', V(-1.6, 79.6, 10.2)], ['Peritoneal cavity', V(-7, 100, 13)], ['Small bowel', V(3, 99, 17)], ['Colon', V(-9, 96, 12)], ['Bladder', bc('bladder').add(V(0, 1.6, 0))]]},
};
const sp = k => { const s = SPEC[k]; return s?.same ? {...SPEC[s.same], ...s, same:undefined} : s; };

// ---------- labels overlay ----------
let LAB = null, labEl = null, capEl = null, SAVE = null;
function overlay() {
  if (labEl) return;
  const st = C.get().renderer.domElement.parentElement;
  labEl = document.createElement('div'); labEl.id = 'dbLab'; labEl.setAttribute('aria-hidden', 'true'); st.appendChild(labEl);
  capEl = document.createElement('div'); capEl.id = 'dbCap'; st.appendChild(capEl);
  const css = document.createElement('style'); css.textContent = `
#dbLab{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:hidden}
#dbLab .dl{position:absolute;transform:translate(-50%,-100%);font:600 12px/1.15 system-ui,sans-serif;color:#eaf6ff;background:rgba(8,18,26,.82);border:1px solid rgba(110,200,240,.55);border-radius:6px;padding:2px 6px;white-space:nowrap;max-width:46%;overflow:hidden;text-overflow:ellipsis}
#dbLab .dl::after{content:'';position:absolute;left:50%;bottom:-7px;width:1px;height:7px;background:rgba(110,200,240,.75)}
#dbLab .dd{position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:#6fd6ff;box-shadow:0 0 6px #6fd6ff}
#dbCap{position:absolute;left:8px;right:8px;bottom:8px;z-index:7;display:none;gap:6px;align-items:center;flex-wrap:wrap;background:rgba(8,16,22,.86);border:1px solid rgba(110,200,240,.4);border-radius:10px;padding:6px 8px;font:13px/1.3 system-ui,sans-serif;color:#dfeaf2}
#dbCap.on{display:flex}#dbCap b{color:#9fe6f4}#dbCap .ph{color:#ffd166;font-weight:700}#dbCap .sp{flex:1 1 120px;min-width:0}
#dbCap button{font:600 12.5px system-ui;color:#dfeaf2;background:#16242e;border:1px solid #2c4452;border-radius:8px;padding:4px 9px;cursor:pointer}
#dbCap button[aria-pressed=true]{background:#1d4a5a;border-color:#4fb6d8}
@media (max-width:700px){#dbLab .dl{font-size:11px;padding:1px 5px}#dbCap{font-size:12px;padding:4px 6px;gap:4px;left:4px;right:4px;bottom:4px}#dbCap button{padding:3px 7px;font-size:12px}#dbCap .ph.lng{display:none}body.dbest #key{display:none}}`;
  document.head.appendChild(css);
}
function drawLabels() {
  if (!labEl) return;
  if (!LAB || S.level !== 'body' || !LAB.show) { if (labEl.childElementCount) labEl.innerHTML = ''; labEl.dataset.k = ''; return; }
  const W = labEl.clientWidth, H = labEl.clientHeight, used = [];
  if (labEl.dataset.k !== LAB.key || labEl.childElementCount !== LAB.items.length * 2) labEl.dataset.k = LAB.key, labEl.innerHTML = LAB.items.map(([t]) => `<div class="dd"></div><div class="dl">${esc(t)}</div>`).join('');
  const kids = labEl.children;
  LAB.items.forEach(([t, p], i) => {
    const dd = kids[i * 2], dl = kids[i * 2 + 1]; if (!dd || !dl) return; if (!p) { dd.style.display = dl.style.display = 'none'; return; }
    const [x, y, ok] = C.project(p);
    if (!ok || x < 4 || y < 4 || x > W - 4 || y > H - 4) { dd.style.display = dl.style.display = 'none'; return; }
    dd.style.display = dl.style.display = ''; dd.style.left = x + 'px'; dd.style.top = y + 'px';
    const w = Math.min(W * 0.46, t.length * 6.6 + 14), h = 19; let ly = y - 8;
    const lx = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x));
    const clash = yy => used.find(r => Math.abs(r[0] - lx) < (r[2] + w) / 2 + 3 && Math.abs(r[1] - yy) < h + 1);
    let n = 0; while (n < 3 && clash(ly)) { const c = clash(ly); ly = n === 1 ? y + 26 : c[1] - h - 3; n++; }
    if (clash(ly) || ly - h < 44 || ly > H - (capEl?.offsetHeight || 50) - 10) { dl.style.display = 'none'; return; }
    used.push([lx, ly, w]);
    dl.style.left = lx + 'px'; dl.style.top = ly + 'px';
  });
}

// ---------- peritoneal dialysis exchange cycle ----------
const PD = {t0:0, period:24};
function pdPhase() { const u = ((S.t - PD.t0) % PD.period) / PD.period; return u < 0.3 ? ['fill', u / 0.3] : u < 0.62 ? ['dwell', (u - 0.3) / 0.32] : ['drain', (u - 0.62) / 0.38]; }
function pdFrame() {
  const g = CTX.pd; if (!g?.visible) { S.pdDir = 1; return; }
  const [ph, f] = pdPhase(), pool = g.userData.pool, sol = g.userData.sol; if (!pool) return;
  const vol = ph === 'fill' ? f : ph === 'dwell' ? 1 + 0.12 * f : 1.12 * (1 - f);   // dwell gains ~400 mL ultrafiltrate
  S.pdDir = ph === 'fill' ? 1 : ph === 'drain' ? -1 : 0;
  const s = Math.cbrt(Math.max(0.001, vol));
  pool.scale.set(8.4 * s, 4 + 7 * vol, 4.2 * s); pool.position.set(0, 80.5 + (4 + 7 * vol) * 0.72, 12);
  pool.material.opacity = vol > 0.02 ? 0.3 + 0.15 * Math.min(1, vol) : 0;
  pool.material.color.set(ph === 'drain' ? 0xe8e0a0 : ph === 'dwell' ? new THREE.Color(0x6fc4ff).lerp(new THREE.Color(0xe8e0a0), f).getHex() : 0x6fc4ff);
  sol.visible = ph === 'dwell';
  if (sol.visible) sol.children.forEach((m, i) => { const a = m.userData.seed * 6.283, r = 1 - ((S.t * 0.25 + m.userData.seed) % 1); m.position.set(Math.cos(a + i) * 7.5 * r, 86 + Math.sin(a * 2.3) * 6, 12 + Math.sin(a) * 4 * r); });
  if (capEl && LAB?.k === 'pd') { const el = capEl.querySelector('.ph'); if (el && innerWidth <= 700) el.textContent = ph === 'fill' ? `PD fill: 2 L in ${Math.round(f * 100)}%` : ph === 'dwell' ? `PD dwell: toxins move in, hour ${Math.round(f * 5 + 1)}` : `PD drain: ~2.4 L out ${Math.round(f * 100)}%`; else if (el) el.textContent = ph === 'fill' ? `Fill: 2 L warm dialysate runs in (10 min) ${Math.round(f * 100)}%` : ph === 'dwell' ? `Dwell (4-6 h): urea, K⁺ and phosphate move into the fluid; water follows the glucose. Hour ${Math.round(f * 5 + 1)}` : `Drain (20 min): about 2.4 L out, cloudy = peritonitis ${Math.round(f * 100)}%`; }
}

// ---------- entering and leaving a best view ----------
let H = {};   // hooks from ui.js
export function initDevBest(hooks) {
  H = hooks; overlay();
  C.on('devices', async list => { for (const k of list) await buildCtx(k); syncCtx(); if (LAB && !list.includes(LAB.k)) exitBest(true); });
  C.on('layers', syncCtx);
  C.on('level', l => { syncCtx(); if (l !== 'body' && LAB) exitBest(true); });
  C.on('focus', f => { if (LAB && f !== LAB.focus && !LAB.setting) exitBest(true, true); });
  C.on('frame', () => { S.hr = P.hr || 78; pdFrame(); drawLabels(); });
  window.__devBest = k => devBest(k);
}
export async function devBest(k) {
  const s = sp(k); if (!s) return false;
  if (!(S.devs || []).includes(k)) { C.setDevices([...(S.devs || []), k]); }
  if (S.level !== 'body') C.setLevel('body', true);
  await buildCtx(k); syncCtx();
  // layers: no skin or muscle in the way; organs only where they matter (PD)
  C.setLayer('skin', false); C.setLayer('muscle', false); C.setLayer('fat', false); C.setLayer('dev', true); C.setLayer('bone', true); C.setLayer('uro', true);
  C.setLayer('organ', false); C.setLayer('art', true); C.setLayer('vein', true);
  if (!LAB) SAVE = {labels:H.labels?.(), novit:document.body.classList.contains('novit')};
  H.labels?.(false);
  const stg = C.get().renderer.domElement.getBoundingClientRect();
  if (stg.height < 470 && innerWidth > 700 && !document.body.classList.contains('novit')) { document.body.classList.add('novit'); dispatchEvent(new Event('resize')); await new Promise(r => setTimeout(r, 60)); }
  LAB = {k, key:k + ':' + Date.now(), items:s.lab(), show:true, setting:true};
  C.setFocus([...(s.keep || [])], {mode:'ghost', outline:s.out || [], re:s.re});
  LAB.focus = S.focus; LAB.setting = false;
  H.buildTools?.();
  // frame the device, its context and the listed points from the device's best angle
  const box = new THREE.Box3(); for (const p of s.fit()) box.expandByPoint(p);
  const dev = s.devFit ? C.devMesh(k) : null; if (dev) dev.traverse(x => { if (x.isMesh && !x.userData.fx && x.geometry && !/bag/i.test(x.userData.info?.n || '')) { x.updateWorldMatrix(true, false); x.geometry.computeBoundingBox(); const b = x.geometry.boundingBox.clone().applyMatrix4(x.matrixWorld); box.union(b); } });
  const {camera} = C.get(), c = box.getCenter(V()), size = box.getSize(V());
  const dir = V(...s.dir).normalize(), up = V(0, 1, 0), right = up.clone().cross(dir).normalize();
  const cv = C.get().renderer.domElement, effH = Math.max(0.5, (cv.clientHeight - 112) / cv.clientHeight);
  const vfov = 2 * Math.atan(Math.tan(camera.fov * Math.PI / 360) * effH), hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
  const halfH = Math.abs(size.y) / 2 + 1.5, halfW = (Math.abs(size.x * right.x) + Math.abs(size.z * right.z)) / 2 + 1.5;
  let d = Math.max(halfH / Math.tan(vfov / 2), halfW / Math.tan(hfov / 2)) * 1.12 + (Math.abs(size.x * dir.x) + Math.abs(size.z * dir.z)) / 2;
  d = Math.max(d, 12);
  // the info card is folded on phones; on wider screens shift the view so the device sits clear of the card
  const card = H.card?.(); let shift = 0;
  if (card) { const r = C.get().renderer.domElement.getBoundingClientRect(), cr = card.getBoundingClientRect();
    const cover = Math.max(0, Math.min(r.right, cr.right) - Math.max(r.left, cr.left)) * Math.max(0, Math.min(r.bottom, cr.bottom) - Math.max(r.top, cr.top));
    if (cover > r.width * r.height * 0.18) { if (innerWidth <= 700) { card.classList.remove('on'); LAB.cardHidden = card; } else if (cr.width > r.width * 0.55) card.classList.add('min'); else if (cr.left > r.left + r.width / 2) shift = (r.right - cr.left) / r.width * 0.5; else if (cr.right < r.left + r.width / 2) shift = -(cr.right - r.left) / r.width * 0.5; } }
  const visW = 2 * d * Math.tan(hfov / 2);
  if (shift) d *= 1 + Math.abs(shift) * 0.6;
  const t = c.clone().add(right.clone().multiplyScalar(shift * visW));
  C.flyTo(t, t.clone().add(dir.multiplyScalar(d)));
  caption(k);
  if (window.AnimLook && window.__X3D) { RL = RL || window.AnimLook.devReal(); setTimeout(() => LAB && RL.start(window.__X3D.scene, THREE), 80); }   // realistic device materials
  return true;
}
let RL = null;
function caption(k) {
  const n = C.DEVICES[k] || k;
  const ph = innerWidth <= 700;
  capEl.innerHTML = `<span class="sp"><b class="${ph && k !== 'pd' ? '' : ''}">${ph ? (k === 'pd' ? '' : '🎯 ' + esc(n.replace(/\s*\(.*\)/, ''))) : '🎯 ' + esc(n)}</b>${k === 'pd' ? (ph ? '<span class="ph"></span>' : ' · <span class="ph"></span>') : k === 'hd' || k === 'fem' ? ' · <span class="ph lng">Blood out (red) → pump → dialyser → air trap → back (blue)</span>' : k === 'avf' ? ' · <span class="ph lng">Flow pulses with each heartbeat; the vein swells with arterial pressure</span>' : ''}</span>
    ${LAB.cardHidden ? '<button data-db="info">ℹ Info</button>' : ''}<button data-db="lab" aria-pressed="true">Labels</button><button data-db="slow" aria-pressed="${(S.devFlow ?? 1) < 1}">🐢 ${ph ? 'Slow' : 'Slow flow'}</button>${H.cut ? `<button data-db="cut">🔍 ${ph ? 'Cutaway' : 'Insertion cutaway'}</button>` : ''}${H.demo ? `<button data-db="demo">▶ ${ph ? 'Steps' : 'How it works'}</button>` : ''}<button data-db="x">✕ ${ph ? 'Exit' : 'Exit view'}</button>`;
  capEl.classList.add('on'); document.body.classList.add('dbest');
  capEl.onclick = e => { const b = e.target.closest('[data-db]'); if (!b) return; const a = b.dataset.db;
    if (a === 'lab') { LAB.show = !LAB.show; b.setAttribute('aria-pressed', LAB.show); }
    else if (a === 'slow') { S.devFlow = (S.devFlow ?? 1) < 1 ? 1 : 0.35; b.setAttribute('aria-pressed', S.devFlow < 1); }
    else if (a === 'demo') H.demo?.(k);
    else if (a === 'cut') H.cut?.(k);
    else if (a === 'info') { LAB.cardHidden?.classList.add('on'); LAB.cardHidden?.classList.remove('min'); }
    else if (a === 'x') exitBest(); };
  if (k === 'pd') PD.t0 = S.t;
}
export function exitBest(quiet, keepFocus) {
  if (!LAB) return; LAB = null; RL && RL.stop(); capEl?.classList.remove('on'); document.body.classList.remove('dbest'); if (labEl) { labEl.innerHTML = ''; labEl.dataset.k = ''; }
  if (SAVE) { H.labels?.(SAVE.labels); if (!SAVE.novit && document.body.classList.contains('novit')) { document.body.classList.remove('novit'); dispatchEvent(new Event('resize')); } SAVE = null; }
  if (!keepFocus && S.focus) { C.setFocus(null); H.buildTools?.(); }
  if (!quiet) C.home();
}
export const hasBest = k => !!SPEC[k];
