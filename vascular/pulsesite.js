// Anatomy around each pulse point (2026-12-20). Tapping a pulse (or the bedside step of a case walkthrough) shows:
//  - in 3D: the structures next to the artery at that spot (nerves, veins, tendons, muscles, ligaments, cartilage,
//    lymph nodes) built from the same cross-section spec, with name tags, so the pulse is not just a ring;
//  - in the pulse card: a labelled cross-section of the site with the artery beating under a fingertip.
// Cross-section spec: millimetres, artery at (0,0), x = lateral (or posterior where ax:'post'), y = deeper.
(() => {
'use strict';
const SITES = {
  carotid:{ax:'lat', skin:-18, bone:'C6 vertebra', it:[
    ['muscle', 15, -9, 12, 5, 'Sternocleidomastoid', 60], ['vein', 10, 2, 7, 6, 'Internal jugular vein', 60], ['nerve', 4, 7, 2, 2, 'Vagus nerve (behind, between)', 60],
    ['cart', -22, -4, 9, 7, 'Thyroid cartilage (level)', 0], ['bone', -6, 24, 11, 8, 'Vertebra (C6)', 0], ['muscle', -12, 12, 7, 4, 'Longus colli', 40]],
    how:'Two fingers medial to sternocleidomastoid at the level of the thyroid cartilage, pressing back toward the vertebra.'},
  temporal:{ax:'post', skin:-3, it:[['cart', 10, -1, 5, 5, 'Tragus of the ear', 0], ['nerve', 4, 1, 1.2, 1.2, 'Auriculotemporal nerve', 40], ['vein', -3, 1, 2, 2, 'Superficial temporal vein', 40], ['bone', 0, 8, 15, 4, 'Root of the zygomatic arch', 0]],
    how:'Just in front of the tragus, over the root of the zygomatic arch.'},
  facial:{ax:'post', skin:-4, it:[['bone', 0, 10, 16, 6, 'Lower border of the mandible', 0], ['muscle', 13, 1, 8, 6, 'Masseter (front edge)', 40], ['vein', 6, 0, 2.5, 2.5, 'Facial vein (behind the artery)', 40]],
    how:'Where the artery hooks over the lower border of the mandible, just in front of masseter (clench the teeth to find it).'},
  axillary:{ax:'lat', skin:-12, it:[['bone', 18, 9, 11, 11, 'Humerus: press against it', 0], ['vein', -9, 0, 6, 5, 'Axillary vein (medial)', 60], ['nerve', 5, -4, 2, 2, 'Median nerve', 60], ['nerve', -3, 5, 2, 2, 'Ulnar nerve', 60], ['muscle', 13, -7, 8, 5, 'Coracobrachialis', 50]],
    how:'High in the axilla with the arm abducted, pressing the artery against the humerus.'},
  brachial:{ax:'lat', skin:-8, it:[['tendon', 10, -5, 5, 3, 'Biceps tendon (lateral)', 50], ['nerve', -7, 0, 2.2, 2.2, 'Median nerve (medial)', 60], ['vein', 3, 3, 2, 2, 'Brachial veins', 50], ['lig', 0, -6, 13, 1.3, 'Bicipital aponeurosis', 0], ['muscle', 0, 11, 18, 5, 'Brachialis', 50], ['bone', 4, 22, 14, 6, 'Humerus', 0]],
    how:'In the cubital fossa just medial to the biceps tendon; the median nerve lies medial to it.'},
  radial:{ax:'lat', skin:-4, it:[['tendon', -7, -1, 3, 2, 'Flexor carpi radialis tendon (medial)', 50], ['bone', 0, 8, 16, 5, 'Radius: press against it', 0], ['vein', 2.6, 1.2, 1.3, 1.3, 'Radial venae comitantes', 40], ['tendon', 9, 0, 3, 2, 'Brachioradialis tendon', 40], ['nerve', -13, 1, 2, 2, 'Median nerve', 50]],
    how:'Lateral side of the wrist, between the flexor carpi radialis tendon and the radius.'},
  ulnar:{ax:'lat', skin:-5, it:[['tendon', -7, -1, 3.5, 2.5, 'Flexor carpi ulnaris (medial)', 50], ['nerve', -3.5, 1.5, 2, 2, 'Ulnar nerve (medial to artery)', 50], ['bone', -4, 10, 10, 5, 'Ulna', 0], ['tendon', 7, 2, 4, 2.5, 'Flexor digitorum superficialis', 40]],
    how:'Medial wrist, just lateral to flexor carpi ulnaris, with the ulnar nerve beside it: often hard to feel.'},
  femoral:{ax:'lat', skin:-15, it:[['nerve', 13, 1, 3, 3, 'Femoral nerve (lateral)', 60], ['vein', -11, 0, 6, 6, 'Femoral vein (medial)', 60], ['node', -22, -2, 2.6, 2.6, 'Lymph nodes (femoral canal)', 0], ['lig', 0, -4, 34, 2, 'Inguinal ligament (just above)', 0],
    ['muscle', 13, 13, 14, 8, 'Iliopsoas', 50], ['muscle', -15, 13, 12, 7, 'Pectineus', 50], ['bone', 5, 32, 14, 13, 'Femoral head: press against it', 0]],
    how:'Mid-inguinal point (halfway between the anterior superior iliac spine and the pubic symphysis), just below the inguinal ligament. NAVEL lateral to medial: Nerve, Artery, Vein, Empty space, Lymphatics.'},
  popliteal:{ax:'lat', skin:-30, it:[['vein', 2, -6, 5, 5, 'Popliteal vein (more superficial)', 60], ['nerve', 3, -14, 3, 3, 'Tibial nerve (most superficial)', 60], ['bone', 0, 14, 22, 8, 'Femur (back of)', 0], ['muscle', -19, -14, 8, 11, 'Gastrocnemius medial head', 50], ['muscle', 19, -14, 8, 11, 'Gastrocnemius lateral head', 50]],
    how:'Deepest pulse: knee slightly bent, fingertips of both hands pressing deep into the popliteal fossa against the femur.'},
  pt:{ax:'post', skin:-5, it:[['tendon', -11, 1, 3, 2, 'Tibialis posterior (Tom)', 50], ['tendon', -6, 0, 2.5, 2, 'Flexor digitorum longus (Dick)', 50], ['vein', 2.4, 1.2, 1.2, 1.2, 'Posterior tibial veins', 40], ['nerve', 4, 1, 2, 2, 'Tibial nerve (Nervous)', 50], ['tendon', 9, 2, 3, 2.5, 'Flexor hallucis longus (Harry)', 50],
    ['bone', -19, 4, 7, 6, 'Medial malleolus', 0], ['tendon', 22, -1, 4, 3, 'Achilles tendon', 50], ['lig', 0, -3, 18, 1, 'Flexor retinaculum', 0]],
    how:'Behind the medial malleolus, halfway to the Achilles tendon. Order front to back: Tom, Dick, And Nervous Harry.'},
  dp:{ax:'lat', skin:-3, it:[['tendon', -6, 0, 2.5, 1.5, 'Extensor hallucis longus tendon (medial)', 50], ['nerve', 3, 0, 1.2, 1.2, 'Deep fibular nerve (lateral)', 50], ['tendon', 9, 0, 2, 1.5, 'Extensor digitorum longus', 50], ['bone', 0, 7, 15, 4, 'Cuneiform and 2nd metatarsal base', 0]],
    how:'On the top of the foot, just lateral to the extensor hallucis longus tendon, over the cuneiform and 2nd metatarsal base.'},
};
const COL = {nerve:'#f1dc93', vein:'#4a62c8', tendon:'#ece6d6', muscle:'#a8433d', bone:'#e3d6b8', cart:'#b9cbd8', node:'#c89a78', lig:'#e9e2cf'};
const C3 = {nerve:0xf1dc93, vein:0x34489e, tendon:0xe9e2cf, muscle:0xa8433d, cart:0xc7d5df, node:0xc89a78, lig:0xe9e2cf};
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));

// ---------- 2D cross-section for the pulse card ----------
function svg(k, side, grade) {
  const s = SITES[k]; if (!s) return '';
  const xs = s.it.map(i => [i[1] - i[3], i[1] + i[3]]).flat().concat([-10, 10]), ys = s.it.map(i => [i[2] - i[4], i[2] + i[4]]).flat().concat([s.skin - 8, 8]);
  const x0 = Math.min(...xs) - 4, x1 = Math.max(...xs) + 4, y0 = Math.min(...ys) - 4, y1 = Math.max(...ys) + 4;
  const ar = 0.7 + 0.15 * (grade || 0), gcol = ['#ff4b3a', '#ffc04a', '#ff3b3b', '#ff5aa0'][grade ?? 2];
  const lab = s.ax === 'post' ? ['Front', 'Back'] : ['Medial', 'Lateral'];
  let b = `<rect x="${x0}" y="${s.skin}" width="${x1 - x0}" height="${y1 - s.skin}" fill="#3a2226"/><rect x="${x0}" y="${s.skin}" width="${x1 - x0}" height="2.2" fill="#d9a48e"/>`;
  b += `<rect x="${x0}" y="${s.skin + 2.2}" width="${x1 - x0}" height="${Math.min(6, -s.skin - 3)}" fill="rgba(233,194,90,.22)"/>`;
  const order = ['bone', 'muscle', 'cart', 'lig', 'node', 'vein', 'tendon', 'nerve'];
  for (const ty of order) for (const i of s.it.filter(z => z[0] === ty)) b += `<ellipse cx="${i[1]}" cy="${i[2]}" rx="${i[3]}" ry="${i[4]}" fill="${COL[ty]}" ${ty === 'muscle' ? 'fill-opacity=".75"' : ''} stroke="rgba(0,0,0,.35)" stroke-width=".4"/>`;
  b += `<g class="psa"><circle cx="0" cy="0" r="${ar * 4}" fill="${gcol}" stroke="#fff" stroke-width=".5"/></g>`;
  // fingertip pressing down on the skin above the artery
  b += `<path d="M-6 ${s.skin - 12} Q-6 ${s.skin - 1} 0 ${s.skin - 1} Q6 ${s.skin - 1} 6 ${s.skin - 12} Z" fill="#e8b49a" stroke="#8a5a48" stroke-width=".5" class="psf"/>`;
  const fs = Math.max(2.4, (x1 - x0) / 16);
  // numbers on the shapes, names in a legend below (readable at any size)
  s.it.forEach((i, n) => { b += `<text x="${i[1]}" y="${i[2] + fs * 0.35}" font-size="${fs}" font-weight="700" fill="#08131a" stroke="#fff" stroke-width="${fs * 0.12}" paint-order="stroke" text-anchor="middle">${n + 1}</text>`; });
  b += `<text x="0" y="${s.skin - 13}" font-size="${fs * 0.8}" fill="#ffd166" text-anchor="middle">Fingers</text><text x="${x0 + 1}" y="${y1 - 1}" font-size="${fs * 0.7}" fill="#9fb3bf">${lab[0]}</text><text x="${x1 - 1}" y="${y1 - 1}" font-size="${fs * 0.7}" fill="#9fb3bf" text-anchor="end">${lab[1]}</text>`;
  const leg = `<ol class="psl"><li class="pa"><i style="background:${gcol}"></i>Artery (the pulse)</li>${s.it.map(i => `<li><i style="background:${COL[i[0]]}"></i>${esc(i[5])}</li>`).join('')}</ol>`;
  return `<div class="psite"><div class="psh">What is around this pulse</div><svg viewBox="${x0} ${s.skin - 20} ${x1 - x0} ${y1 - s.skin + 24}" role="img" aria-label="Cross-section of the ${esc(k)} pulse site">${b}</svg>${leg}<p class="small">${esc(s.how)}</p><button class="btn sm psw">🔎 Show it in 3D, close up</button></div>`;
}

// ---------- 3D structures around the pulse ----------
let grp = null, tags = [], cur = null;
function sim() { return window.__sim && window.__sim.C; }
function hide() {
  const C = sim(); if (grp && C) { grp.parent && grp.parent.remove(grp); grp.traverse(o => { o.geometry && o.geometry.dispose(); }); }
  grp = null; cur = null; tags.forEach(t => t.el.remove()); tags = [];
}
function show(k, side, fly) {
  const C = sim(); const s = SITES[k]; if (!C || !s) return; hide();
  const {THREE, S} = C; const ring = S.pulseMarks.find(r => r.userData.pulse.k === k && r.userData.pulse.side === side); if (!ring) return;
  const pl = ring.userData.pulse, ob = S.vk[pl.vk]; if (!ob) return;
  const P = C.vPoint(pl.vk, pl.u), i0 = Math.max(0, Math.round(pl.u * (ob.n - 1)) - 1), i1 = Math.min(ob.n - 1, i0 + 2);
  const T = new THREE.Vector3(ob.P[i1 * 3] - ob.P[i0 * 3], ob.P[i1 * 3 + 1] - ob.P[i0 * 3 + 1], ob.P[i1 * 3 + 2] - ob.P[i0 * 3 + 2]).normalize();
  const sp = ring.position.clone(); const O = sp.clone().sub(P); const depth = Math.max(0.3, O.length()); O.normalize();
  const Ot = O.clone().sub(T.clone().multiplyScalar(O.dot(T))).normalize();
  const L = new THREE.Vector3().crossVectors(T, Ot).normalize();
  if (s.ax === 'post') { if (L.z > 0) L.negate(); } else { const sg = side === 'R' ? -1 : 1; if (L.x * sg < 0) L.negate(); }
  const ky = Math.max(0.6, Math.min(2.5, depth / (-s.skin * 0.1))), kx = Math.max(0.7, Math.min(1.8, ky * 0.85));
  const at = (x, y) => P.clone().add(L.clone().multiplyScalar(x * 0.1 * kx)).add(Ot.clone().multiplyScalar(-y * 0.1 * ky));
  grp = new THREE.Group(); grp.name = 'pulse site anatomy';
  const mat = (ty) => new THREE.MeshStandardMaterial({color:C3[ty], roughness:0.5, transparent:ty === 'muscle', opacity:ty === 'muscle' ? 0.55 : 1, depthWrite:ty !== 'muscle'});
  for (const it of s.it) {
    const [ty, x, y, rx, ry, name, len] = it; if (ty === 'bone' || ty === 'vein') continue;   // bones and veins are real meshes already
    const c = at(x, y); let mesh;
    if (ty === 'lig') { const a = at(-rx, y), b = at(rx, y); const g = new THREE.TubeGeometry(new THREE.LineCurve3(a.clone().add(T.clone().multiplyScalar(ty === 'lig' && k === 'femoral' ? -1.6 : 0)), b.clone().add(T.clone().multiplyScalar(k === 'femoral' ? -1.6 : 0))), 4, Math.max(0.06, ry * 0.1 * kx), 8, false); mesh = new THREE.Mesh(g, mat('lig')); }
    else if (!len) { const g = new THREE.SphereGeometry(1, 16, 12); mesh = new THREE.Mesh(g, mat(ty)); mesh.position.copy(c); mesh.scale.set(rx * 0.06 * kx, ry * 0.06 * ky, rx * 0.06 * kx); }
    else { const h = len * 0.1 / 2; const a = c.clone().add(T.clone().multiplyScalar(-h)), b = c.clone().add(T.clone().multiplyScalar(h)); const r = Math.max(0.04, (rx + ry) / 2 * (ty === 'muscle' ? 0.08 : 0.06) * kx); mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 6, r, 12, false), mat(ty)); }
    mesh.renderOrder = 4; grp.add(mesh);
    tags.push({p:c, name, ty});
  }
  // bones are real meshes already: tag the landmark only
  for (const it of s.it.filter(z => z[0] === 'bone' || z[0] === 'vein')) tags.push({p:at(it[1], it[2]), name:it[5], ty:it[0]});
  const root = S.parts[0]?.mesh?.parent || window.__X3D?.scene; root.add(grp);
  const host = document.getElementById('labels') || document.body;
  tags.forEach(t => { t.el = document.createElement('div'); t.el.className = 'lbl pst ' + t.ty; t.el.textContent = t.name.replace(/ \(.*\)$/, '').replace(/:.*/, ''); host.appendChild(t.el); });
  cur = {k, side};
  if (fly !== false) { const X = window.__X3D; if (X) { const d = X.camera.position.clone().sub(X.controls.target).normalize().multiplyScalar(0.35).add(Ot.clone().multiplyScalar(0.65)).normalize(); const dist = Math.max(9, depth * 4 + 8);
    // aim into the part of the 3D view not covered by the card or the walkthrough panel
    let f = 0; const sg = document.getElementById('stage'); if (sg && innerWidth > 640) { const a = sg.getBoundingClientRect(); let l = a.left, r = a.right; for (const id of ['popI', 'vstp']) { const e = document.getElementById(id); if (!e || !e.classList.contains('on')) continue; const b = e.getBoundingClientRect(); if (b.left > a.left + a.width * 0.45) r = Math.min(r, b.left); else if (b.right < a.left + a.width * 0.55) l = Math.max(l, b.right); } f = ((l + r) / 2 - (a.left + a.width / 2)) / a.width; }
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), d).normalize(); const halfW = Math.tan((X.camera.fov || 40) * Math.PI / 360) * dist * (X.camera.aspect || 1.5);
    const tg = sp.clone().sub(right.multiplyScalar(f * 2 * halfW)); C.flyTo(tg.toArray(), tg.clone().add(d.multiplyScalar(dist)).toArray(), 900); } }
}
function frame() {
  requestAnimationFrame(frame); if (!tags.length) return; const C = sim(); if (!C) return; const placed = [];
  for (const t of tags) { const p = C.project(t.p); if (!p) { t.el.style.display = 'none'; continue; } const w = t.el.offsetWidth || 90, bx = [p[0] - w / 2, p[1] - 26, p[0] + w / 2, p[1] - 4];
    if (placed.some(q => bx[0] < q[2] && bx[2] > q[0] && bx[1] < q[3] && bx[3] > q[1])) { t.el.style.display = 'none'; continue; } placed.push(bx); t.el.style.display = ''; t.el.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-120%)`; }
}
requestAnimationFrame(frame);
function css() {
  const s = document.createElement('style');
  s.textContent = `.psite{margin:8px 0;padding:8px;border:1px solid #2a3c48;border-radius:10px;background:#0b151c}.psite .psh{font-weight:700;color:#9fe6f5;margin-bottom:4px}.psite svg{width:100%;height:auto;max-height:260px;display:block}
.psite .psa{animation:psb var(--pdur,.8s) infinite ease-out;transform-box:fill-box;transform-origin:center}@keyframes psb{0%{transform:scale(1)}12%{transform:scale(1.25)}40%{transform:scale(1)}}
.psite .psf{animation:psf var(--pdur,.8s) infinite ease-out}@keyframes psf{0%{transform:translateY(0)}12%{transform:translateY(-1px)}40%{transform:translateY(0)}}
.psite .psl{list-style:none;margin:6px 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:2px 10px;counter-reset:n}.psite .psl li{counter-increment:n;display:flex;gap:6px;align-items:baseline;font-size:13px}.psite .psl li:not(.pa)::before{content:counter(n)'.';font-weight:700;color:#9fe6f5;min-width:1.4em}.psite .psl li.pa{counter-increment:none}.psite .psl i{display:inline-block;width:10px;height:10px;border-radius:50%;flex:none}
.lbl.pst{font-size:11.5px;border-style:dashed;opacity:.95}.lbl.pst.nerve{border-color:#f1dc93;color:#fff3c4}.lbl.pst.tendon,.lbl.pst.lig{border-color:#e9e2cf}.lbl.pst.muscle{border-color:#d0645c}.lbl.pst.bone{border-color:#e3d6b8;color:#f3ead6}.lbl.pst.vein{border-color:#7a8ae0}`;
  document.head.appendChild(s);
}
css();
document.addEventListener('pulsecard', e => {
  const {pl, eb, grade} = e.detail; const C = sim(); const hr = C ? C.S.hr : 76;
  eb.insertAdjacentHTML('beforeend', svg(pl.k, pl.side, grade));
  const box = eb.querySelector('.psite'); if (box) { box.style.setProperty('--pdur', (60 / Math.max(30, hr || 76)).toFixed(2) + 's'); if (!grade) box.querySelectorAll('.psa,.psf').forEach(x => x.style.animation = 'none'); }
  const b = eb.querySelector('.psw'); if (b) b.onclick = () => show(pl.k, pl.side);
  setTimeout(() => show(pl.k, pl.side, false), 0);
});
document.addEventListener('popclose', e => { if (e.detail === 'popI') hide(); });
document.addEventListener('case', () => hide());
window.PulseSite = {show, hide, sites:SITES, current:() => cur};
(function hook() { const C = sim(); if (!C || !C.on) return setTimeout(hook, 400); C.on('pick', hit => { if (!hit || !hit.pulse) hide(); }); })();
})();
