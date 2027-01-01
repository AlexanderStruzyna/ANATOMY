// 12-lead EKG shown on the 3D heart. Each lead is drawn as the direction it "looks" from, coloured by the wall it faces.
// A live arrow shows the heart's electrical vector (the same vector the EKG is calculated from), with a trail
// that draws the P, QRS and T loops. Leads that face injury light red (ST elevation) or blue (ST depression).
import {THREE, get, project, S as CS} from './core.js?v=1041';
import {LEADDIR, LEADS, leadOf} from './rhythm.js?v=1183';

export const WALL = {
  inferior:{col:0xffb347, css:'#ffb347', leads:['II', 'III', 'aVF'], art:'RCA in about 80% of people (circumflex in the rest)'},
  septal:{col:0x58a6ff, css:'#58a6ff', leads:['V1', 'V2'], art:'LAD septal branches'},
  anterior:{col:0xc792ea, css:'#c792ea', leads:['V3', 'V4'], art:'LAD'},
  lateral:{col:0x5cff9d, css:'#5cff9d', leads:['I', 'aVL', 'V5', 'V6'], art:'circumflex and LAD diagonal branches'},
  avr:{col:0xb0b8c4, css:'#b0b8c4', leads:['aVR'], art:'looks into the cavity from the right shoulder: ST elevation here with diffuse depression suggests left main or three-vessel ischemia'},
};
export const WALLOF = {}; for (const [w, o] of Object.entries(WALL)) for (const l of o.leads) WALLOF[l] = w;
// what each lead sees, in plain words
export const LEADINFO = {
  I:'Lead I: right arm (−) to left arm (+), pointing at 0°. Looks at the high lateral wall.',
  II:'Lead II: right arm (−) to left leg (+), +60°. Parallel to normal atrial and ventricular activation, so P waves and QRS are tallest here: the best rhythm lead.',
  III:'Lead III: left arm (−) to left leg (+), +120°. Inferior wall. In an inferior STEMI, more elevation in III than II points to the RCA.',
  aVR:'aVR: from the right shoulder, −150°. Everything normally moves away from it, so P, QRS and T are all negative. A positive QRS here suggests lead reversal or VT.',
  aVL:'aVL: from the left shoulder, −30°. High lateral wall. ST depression in aVL can be the earliest reciprocal sign of an inferior MI.',
  aVF:'aVF: from the feet, +90°. Inferior wall. With lead I it gives the quick axis check: both positive is a normal axis.',
  V1:'V1: 4th intercostal space, right of the sternum. Looks at the septum and right ventricle. Small r, deep S normally; tall R in RBBB, posterior MI, RVH.',
  V2:'V2: 4th intercostal space, left of the sternum. Septum. Deepest S wave normally. ST depression in V1 to V3 can be a posterior STEMI: get V7 to V9.',
  V3:'V3: halfway between V2 and V4. Anterior wall. R and S are about equal here or in V4 (the transition zone).',
  V4:'V4: 5th intercostal space, mid-clavicular line. Anterior wall and apex. Place V4R in the same spot on the right chest to look for RV infarction.',
  V5:'V5: anterior axillary line at the level of V4. Low lateral wall.',
  V6:'V6: mid-axillary line at the level of V4. Low lateral wall. Tall R, small septal q normally.',
};

let G = null, on = false, centre = new THREE.Vector3(), R = 9, sel = null;
const arrows = {}, labels = {}, TRAIL_N = 400;
let vecShaft, vecHead, trailLine, box, hud, hudCap, hudCv, hudLead = 'II', beam, patch, ring, hit = null, glowT = 0;
export let onPick = null; export function setOnPick(f) { onPick = f; }
// slow replay of one recorded beat: samples of the heart vector, played back at a fraction of real time
let rec = null, rp = 0, rate = 0.12, paused = false, recKey = '', hold = 0, curMech = null, follow = true;
try { follow = localStorage.getItem('heart.vfollow') !== '0'; } catch (e) {}
// while the slowed-down vector panel is showing, the 3D heart can replay the same beat at the same slow speed, so each
// squeeze lines up with the arrow and the trace in the panel. Returns null when the heart should run in real time.
export function mechNow() { return on && follow && hud && !hud.classList.contains('min') && curMech ? curMech : null; }
export function build(heartCentre, radius) {
  const {root} = get(); centre.copy(heartCentre); R = radius || R;
  G = new THREE.Group(); G.visible = false; G.renderOrder = 40; root.add(G);
  const mat = c => new THREE.LineBasicMaterial({color:c, transparent:true, opacity:0.9, depthTest:false, toneMapped:false});
  for (const L of LEADS) {
    const d = new THREE.Vector3(...LEADDIR[L]).normalize(), col = WALL[WALLOF[L]].col, len = L[0] === 'V' ? R * 1.0 : R * 0.95;
    const g = new THREE.Group();
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([centre.clone().addScaledVector(d, R * 0.25), centre.clone().addScaledVector(d, len)]), mat(col)); line.renderOrder = 41;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 12), new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.95, depthTest:false, toneMapped:false}));
    cone.position.copy(centre).addScaledVector(d, len); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); cone.renderOrder = 41;
    // electrode disc for the chest leads, a plain tip for the limb leads
    const disc = new THREE.Mesh(new THREE.SphereGeometry(L[0] === 'V' ? 0.3 : 0.22, 16, 12), new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.95, depthTest:false, toneMapped:false}));
    disc.position.copy(centre).addScaledVector(d, len + 0.45); disc.renderOrder = 42;
    g.add(line, cone, disc); G.add(g);
    arrows[L] = {g, line, cone, disc, tip:disc.position.clone(), col};
  }
  // the heart vector (a thick arrow) and the loop it draws, coloured by phase
  const vm = new THREE.MeshBasicMaterial({color:0xffffff, depthTest:false, toneMapped:false});
  vecShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 10), vm); vecHead = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.1, 14), vm);
  vecShaft.renderOrder = vecHead.renderOrder = 45;
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL_N * 3), 3)); tg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(TRAIL_N * 3), 3));
  trailLine = new THREE.Line(tg, new THREE.LineBasicMaterial({vertexColors:true, depthTest:false, toneMapped:false})); trailLine.renderOrder = 44; trailLine.frustumCulled = false;
  G.add(vecShaft, vecHead, trailLine);
  // the selected lead: a beam from its electrode to the exact patch of heart wall it looks at, which glows
  beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.9, 1, 24, 1, true), new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.22, depthTest:false, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending, toneMapped:false}));
  beam.renderOrder = 43; beam.visible = false; G.add(beam);
  const pc = document.createElement('canvas'); pc.width = pc.height = 128; const px = pc.getContext('2d'), gr = px.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.55)'); gr.addColorStop(0.8, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); px.fillStyle = gr; px.fillRect(0, 0, 128, 128);
  patch = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 5.5), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(pc), color:0xffffff, transparent:true, opacity:0.9, depthTest:false, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false}));
  patch.renderOrder = 46; patch.visible = false; G.add(patch);
  ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.75, 48), new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.9, depthTest:false, side:THREE.DoubleSide, toneMapped:false}));
  ring.renderOrder = 47; ring.visible = false; G.add(ring);
  box = document.getElementById('labels');
  for (const L of LEADS) { const e = document.createElement('div'); e.className = 'lbl lead12'; e.textContent = L; e.style.display = 'none'; e.style.borderColor = WALL[WALLOF[L]].css; e.style.color = WALL[WALLOF[L]].css; e.style.pointerEvents = 'auto'; e.style.cursor = 'pointer'; e.title = 'Show where ' + L + ' looks'; e.onclick = ev => { ev.stopPropagation(); onPick?.(L); }; box.appendChild(e); labels[L] = e; }
  buildHud();
}
export function setOn(v) { on = v; if (G) G.visible = v; if (hud) hud.style.display = v ? '' : 'none'; if (!v) for (const e of Object.values(labels)) e.style.display = 'none'; rec = null; }
export const isOn = () => on;
export function select(L) { sel = L; if (L) hudLead = L; hit = null; glowT = 0;
  if (!L || !G) { if (beam) beam.visible = patch.visible = ring.visible = false; return; }
  const a = arrows[L], from = a.tip.clone(), dir = centre.clone().sub(from).normalize();
  const rc = new THREE.Raycaster(from, dir, 0, 40), walls = CS.meshes.filter(m => m.userData.cat === 'wall' && m.visible);
  const h = rc.intersectObjects(walls, false)[0];
  const p = h ? h.point.clone() : centre.clone().addScaledVector(dir, -R * 0.45), n = h?.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : dir.clone().negate();
  if (n.dot(dir) > 0) n.negate();
  hit = {p, n, from, col:a.col};
  const len = from.distanceTo(p); beam.scale.set(1, len, 1); beam.position.copy(from).add(p).multiplyScalar(0.5); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  for (const o of [beam, patch, ring]) { o.material.color.setHex(a.col); o.visible = true; }
  patch.position.copy(p).addScaledVector(n, 0.08); patch.lookAt(p.clone().add(n)); ring.position.copy(patch.position); ring.quaternion.copy(patch.quaternion);
}

// phase names, from the beat's timing
const COLS = {p:[1, 0.85, 0.3], pr:[0.6, 0.6, 0.6], q:[0.35, 0.9, 1], st:[1, 0.35, 0.35], t:[1, 0.5, 0.8], d:[0.5, 0.5, 0.5]};
function phaseOf(r, t) {
  const b = r.b; if (!b) return {k:'q', txt:r.chaos};
  const x = t - b.q, qe = r.wide ? 0.15 : 0.095;
  if (b.p != null && t >= b.p - 0.005 && t < b.p + 0.11 && t < b.q - 0.005) return {k:'p', txt:'P wave: the atria depolarize from the sinus node, spreading down and to the left, so the arrow points toward lead II.'};
  if (b.p != null && t >= b.p + 0.11 && t < b.q) return {k:'pr', txt:'PR segment: the impulse is held up in the AV node. Almost no vector, so the EKG is flat.'};
  if (x >= 0 && x < qe) {
    if (r.wide) return {k:'q', txt:r.paced ? 'Paced QRS: the impulse starts at the lead tip and spreads slowly muscle to muscle, so the arrow is big and slow and points away from the pacing site.' : 'Wide QRS: activation does not use the fast Purkinje network, so it spreads slowly muscle to muscle away from where it starts.'};
    if (x < 0.022) return {k:'q', txt:'QRS starts: the septum depolarizes from left to right, a small arrow toward V1 (small r in V1, small q in I and V6).'};
    if (x < 0.058) return {k:'q', txt:'QRS peak: the apex and the thick LV wall depolarize. The big arrow points down and to the left, toward II and V4 to V6: tall R waves there, deep S in V1.'};
    return {k:'q', txt:'QRS ends: the base of the ventricles depolarizes last, a small arrow up and back (small S waves).'};
  }
  if (x >= qe && x < r.tOn) return {k:'st', txt:r.st ? 'ST segment: normally flat, but an injury current points the arrow toward the injured wall. Leads facing it show ST elevation, opposite leads ST depression.' : 'ST segment: the whole ventricle is depolarized at once, so there is no vector and the line is flat.'};
  if (x >= r.tOn && x < r.tOff) return {k:'t', txt:'T wave: the ventricles recover. Recovery runs from the outside in, so the T arrow points the same way as the QRS and the T waves are upright where the QRS is.'};
  return {k:'d', txt:'Diastole: the heart is electrically quiet while it fills.'};
}
function capture(eng, stVec) {
  const r = eng.rhythm, chaos = r === 'vf' ? 'VF: no organized activation. The arrow swings randomly, so no lead shows a repeating shape.' : r === 'asys' ? 'Asystole: no electrical activity, no vector.' : r === 'pmvt' ? 'Polymorphic VT: the arrow swings in a new direction with every beat, so each lead shows complexes that keep changing shape.' : r === 'tdp' ? 'Torsades: the arrow twists round, so the QRS axis rotates and the complexes grow and shrink.' : null;
  let t0, t1, b = null;
  if (chaos) { t1 = eng.t - 0.1; t0 = t1 - (r === 'tdp' || r === 'pmvt' ? 2.4 : 1.2); }
  else {
    b = [...eng.beats].reverse().find(x => x.q !== null && x.q < eng.t - 0.75 && (r !== 'chb' || true)); if (!b) return null;
    const pOk = b.p != null && b.p < b.q && b.q - b.p < 0.4; if (!pOk) b = Object.assign({}, b, {p:null});
    t0 = (b.p ?? b.q - 0.06) - 0.03; t1 = b.q + Math.min(0.62, 0.32 + 0.25 * Math.sqrt(60 / Math.max(eng.hr, 30)));
  }
  const n = Math.min(TRAIL_N, Math.round((t1 - t0) / 0.003)), S = [];
  for (let i = 0; i < n; i++) { const t = t0 + (t1 - t0) * i / (n - 1); S.push({t, D:[...eng.dip(t)], M:eng.mech(t)}); }
  const rr = 60 / Math.max(eng.hr, 30), qt = Math.min(0.48, 0.4 * Math.sqrt(rr));
  return {S, t0, t1, b, chaos, wide:!!(b && (b.wide || eng.mods.wideQRS || eng.mods.lbbb || eng.mods.rbbb)), paced:!!(b && b.pace), st:!!stVec, tOn:qt * 0.5, tOff:qt * 1.05, eng};
}
export function setRate(v) { rate = v; } export function setPaused(v) { paused = v; }
function buildHud() {
  hud = document.createElement('div'); hud.id = 'vhud'; hud.style.display = 'none';
  hud.innerHTML = '<div class="vh1"><b>Heart vector, slowed down</b><span class="vctl"><button data-r="0.05">Very slow</button><button data-r="0.12" aria-pressed="true">Slow</button><button data-r="0.4">Faster</button><button data-p="1">⏸</button><button data-f="1" title="Make the 3D heart beat in step with this slowed-down replay, or in real time">Heart: in step</button><button data-h="1" title="Hide this panel" aria-label="Hide the heart vector panel">Hide ▾</button></span><button class="vshow" title="Show the heart vector panel">Heart vector ▴</button></div><canvas></canvas><div class="vcap"></div>';
  document.getElementById('stage').appendChild(hud);
  hudCap = hud.querySelector('.vcap'); hudCv = hud.querySelector('canvas');
  hud.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { rate = +b.dataset.r; paused = false; hud.querySelectorAll('[data-r]').forEach(x => x.setAttribute('aria-pressed', x === b)); hud.querySelector('[data-p]').textContent = '⏸'; });
  // hide the panel down to a small pill (remembered); the 3D vector arrow keeps running
  const setMin = m => { hud.classList.toggle('min', m); try { localStorage.setItem('heart.vhudmin', m ? '1' : ''); } catch (e) {} };
  hud.querySelector('[data-h]').onclick = () => setMin(true); hud.querySelector('.vshow').onclick = () => setMin(false);
  try { if (localStorage.getItem('heart.vhudmin')) hud.classList.add('min'); } catch (e) {}
  const fb = hud.querySelector('[data-f]'), fset = () => { fb.setAttribute('aria-pressed', follow); fb.textContent = follow ? 'Heart: in step' : 'Heart: real time'; };
  fb.onclick = () => { follow = !follow; fset(); try { localStorage.setItem('heart.vfollow', follow ? '1' : '0'); } catch (e) {} }; fset();
  const pb = hud.querySelector('[data-p]'); pb.onclick = () => { paused = !paused; pb.textContent = paused ? '▶' : '⏸'; };
}
function drawHud(r, tc) {
  const cv = hudCv, w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
  const dpr = Math.min(devicePixelRatio, 2); if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
  const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
  const vals = r.S.map(s => leadOf(s.D, hudLead)), mx = Math.max(0.6, ...vals.map(Math.abs)), y0 = h * 0.55, k = h * 0.42 / mx;
  x.strokeStyle = 'rgba(255,255,255,.15)'; x.beginPath(); x.moveTo(0, y0); x.lineTo(w, y0); x.stroke();
  x.lineWidth = 2;
  for (let i = 1; i < r.S.length; i++) { const ph = phaseOf(r, r.S[i].t).k, c = COLS[ph]; x.strokeStyle = r.S[i].t <= tc ? `rgb(${c.map(v => v * 255 | 0)})` : 'rgba(255,255,255,.25)';
    x.beginPath(); x.moveTo((i - 1) / (r.S.length - 1) * w, y0 - vals[i - 1] * k); x.lineTo(i / (r.S.length - 1) * w, y0 - vals[i] * k); x.stroke(); }
  const cx = (tc - r.t0) / (r.t1 - r.t0) * w; x.strokeStyle = '#fff'; x.lineWidth = 1; x.beginPath(); x.moveTo(cx, 2); x.lineTo(cx, h - 2); x.stroke();
  x.fillStyle = '#cfe'; x.font = '600 12px system-ui,sans-serif'; x.fillText('Lead ' + hudLead + ' (tap a lead to change)', 6, 13);
}
const tmp = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
export function update(eng, stVec, dt) {
  if (!on || !G) return;
  const key = eng.rhythm + '|' + JSON.stringify(eng.mods) + '|' + (stVec ? stVec.join() : '') + '|' + Math.round(eng.hr / 5);
  if (!rec || (key !== recKey && rp === 0)) { rec = capture(eng, stVec); recKey = key; rp = 0; hold = 0; if (!rec) { curMech = null; return; } }
  if (!paused) { if (rp < 1) rp = Math.min(1, rp + (dt || 0) * rate / Math.max(0.2, rec.t1 - rec.t0)); else { hold += dt || 0; if (hold > 1.4) { rp = 0; hold = 0; if (key !== recKey || rec.chaos || eng.rhythm === 'af') { rec = capture(eng, stVec) || rec; recKey = key; } } } }
  const r = rec, n = r.S.length, fi = rp * (n - 1), idx = Math.min(n - 1, Math.floor(fi)), fr = fi - idx, nx = Math.min(n - 1, idx + 1);
  curMech = r.S[fr < 0.5 ? idx : nx].M || null;
  const tc = r.S[idx].t + (r.S[nx].t - r.S[idx].t) * fr, D = r.S[idx].D.map((v, k) => v + (r.S[nx].D[k] - v) * fr), ph = phaseOf(r, tc), kk = R * 0.42;
  const tip = tmp.set(D[0], D[1], D[2]).multiplyScalar(kk).add(centre), len = tip.distanceTo(centre), dir = tip.clone().sub(centre).normalize();
  const col = COLS[ph.k]; vecShaft.material.color.setRGB(...col);
  vecShaft.visible = vecHead.visible = len > 0.35;
  if (len > 0.35) { const sl = Math.max(0.01, len - 1.0); vecShaft.scale.set(1, sl, 1); vecShaft.position.copy(centre).addScaledVector(dir, sl / 2); vecShaft.quaternion.setFromUnitVectors(up, dir);
    vecHead.position.copy(centre).addScaledVector(dir, sl + 0.5); vecHead.quaternion.setFromUnitVectors(up, dir); }
  const pos = trailLine.geometry.attributes.position, cc = trailLine.geometry.attributes.color;
  for (let i = 0; i < TRAIL_N; i++) { const j = Math.min(i, idx), s = r.S[Math.min(j, n - 1)], c = COLS[phaseOf(r, s.t).k];
    pos.setXYZ(i, centre.x + s.D[0] * kk, centre.y + s.D[1] * kk, centre.z + s.D[2] * kk); cc.setXYZ(i, ...c); }
  pos.setXYZ(Math.min(TRAIL_N - 1, idx + 1), centre.x + D[0] * kk, centre.y + D[1] * kk, centre.z + D[2] * kk);
  trailLine.geometry.setDrawRange(0, Math.max(1, idx + 2)); pos.needsUpdate = cc.needsUpdate = true;
  if (hit) { glowT += dt || 0.016; const v = sel ? leadOf(D, sel) : 0, pulse = 0.55 + 0.45 * Math.sin(glowT * 3.2);
    patch.material.opacity = 0.45 + 0.35 * pulse + Math.min(0.4, Math.abs(v) * 0.4); patch.scale.setScalar(0.85 + 0.25 * pulse);
    ring.scale.setScalar(0.9 + ((glowT * 0.6) % 1) * 0.9); ring.material.opacity = 0.9 * (1 - ((glowT * 0.6) % 1)); beam.material.opacity = 0.12 + 0.12 * pulse; }
  if (!hud.classList.contains('min')) { hudCap.textContent = ph.txt; drawHud(r, tc); }
  for (const L of LEADS) {
    const a = arrows[L], val = leadOf(D, L), st = stVec ? leadOf(stVec, L) : 0;
    const dim = sel && sel !== L ? 0.25 : 1, glow = Math.min(1, Math.max(0, val) * 0.9);
    a.line.material.opacity = 0.85 * dim; a.cone.material.opacity = 0.95 * dim;
    a.disc.material.opacity = dim; a.gs = (a.gs ?? 1) + ((sel === L ? 1.8 : 1 + 1.2 * glow) - (a.gs ?? 1)) * Math.min(1, (dt || 0.016) * 10); a.disc.scale.setScalar(a.gs);
    const e = labels[L], p = project(a.tip.clone().addScaledVector(a.tip.clone().sub(centre).normalize(), 0.9));
    if (p.behind) { e.style.display = 'none'; continue; }
    e.style.display = ''; e.style.transform = `translate(${p.x}px,${p.y}px)`; e.style.opacity = dim;
    e.classList.toggle('ste', st > 0.07); e.classList.toggle('std', st < -0.07); e.classList.toggle('up', val > 0.25);
  }
}
