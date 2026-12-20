// Floating diagrams: spinal cord cross-section (tracts, somatotopy, lesion overlay by syndrome) and the
// brachial / lumbosacral plexus map (roots, trunks, divisions, cords, branches; affected parts lit up).
// Both live in draggable, resizable popups and follow the loaded case.
import {ROOTS, ri, NERVES} from './data.js?v=170';

const $ = s => document.querySelector(s);
const el = (t, a = {}, ...kids) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v); } for (const k of kids) if (k != null && k !== false) e.append(k); return e; };

// ---------------- popup behaviour (shared with treat.js) ----------------
export function popup(id) {
  const p = $('#' + id); if (p.dataset.wired) return p; p.dataset.wired = 1;
  const head = p.querySelector('.eh'), rsz = p.querySelector('.rsz');
  p.querySelector('.ex').onclick = () => { p.classList.remove('on'); p.dispatchEvent(new Event('closed')); };
  p.querySelector('.emin').onclick = () => p.classList.toggle('min');
  const small = () => innerWidth <= 640;
  let d = null;
  head.addEventListener('pointerdown', e => { if (e.target.closest('button') || small()) return; const r = p.getBoundingClientRect(); d = {x:e.clientX - r.left, y:e.clientY - r.top}; head.setPointerCapture(e.pointerId); head.style.cursor = 'grabbing'; });
  head.addEventListener('pointermove', e => { if (!d) return; p.dataset.moved = 1; p.style.left = Math.max(0, Math.min(innerWidth - 80, e.clientX - d.x)) + 'px'; p.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - d.y)) + 'px'; p.style.right = 'auto'; p.style.bottom = 'auto'; });
  head.addEventListener('pointerup', () => { d = null; head.style.cursor = ''; });
  if (rsz) {
    let r = null;
    rsz.addEventListener('pointerdown', e => { if (small()) return; const b = p.getBoundingClientRect(); r = {x:e.clientX, y:e.clientY, w:b.width, h:b.height}; rsz.setPointerCapture(e.pointerId); e.preventDefault(); });
    rsz.addEventListener('pointermove', e => { if (!r) return; p.style.width = Math.max(260, r.w + e.clientX - r.x) + 'px'; p.style.maxHeight = 'none'; p.style.height = Math.max(160, r.h + e.clientY - r.y) + 'px'; p.dispatchEvent(new Event('resized')); });
    rsz.addEventListener('pointerup', () => { r = null; });
  }
  return p;
}
const show = id => { const p = popup(id); p.classList.add('on'); p.classList.remove('min'); return p; };

// ---------------- spinal cord cross-section ----------------
export const TRACTS = {
  grac:{n:'Fasciculus gracilis (dorsal column)', col:'#4fa3ff', f:'Fine touch, vibration and joint position from the leg and lower trunk (below T6). Ascends on the SAME side and crosses in the medulla (internal arcuate fibres to the medial lemniscus).', les:'Same-side loss of vibration and position below the lesion: sensory ataxia, positive Romberg.'},
  cun:{n:'Fasciculus cuneatus (dorsal column)', col:'#7cc0ff', f:'Fine touch, vibration and position from the arm and upper trunk (T6 and above). Only present above T6. Same side, crosses in the medulla.', les:'Same-side loss of vibration and position in the arm.'},
  lcst:{n:'Lateral corticospinal tract', col:'#ff6b5e', f:'Voluntary movement. Crossed at the pyramidal decussation in the lower medulla, so it runs on the SAME side as the muscles it supplies. Arm fibres lie medially, leg and sacral fibres laterally.', les:'Same-side weakness below the lesion with upper motor neuron signs: spasticity, brisk reflexes, upgoing plantar (after spinal shock).'},
  acst:{n:'Anterior corticospinal tract', col:'#ff9a8f', f:'About 10% of corticospinal fibres that did not cross in the medulla. Supply axial and proximal muscles; most cross at their segment.', les:'Little isolated deficit (axial weakness).'},
  stt:{n:'Spinothalamic tract (anterolateral system)', col:'#ffb347', f:'Pain, temperature and crude touch. Fibres enter, rise 1 to 2 segments (Lissauer tract), synapse in the dorsal horn and CROSS in the anterior white commissure. Sacral fibres lie most lateral, cervical most medial.', les:'Opposite-side loss of pain and temperature starting 1 to 2 segments below the lesion.'},
  dsct:{n:'Dorsal spinocerebellar tract', col:'#b38cff', f:'Unconscious proprioception from the leg (Clarke nucleus, C8 to L2) to the cerebellum via the inferior cerebellar peduncle. Same side.', les:'Ataxia on the same side (usually masked by other deficits).'},
  vsct:{n:'Ventral spinocerebellar tract', col:'#d4b8ff', f:'Leg proprioception and spinal interneuron activity, crosses twice, enters the cerebellum via the superior peduncle.', les:'Contributes to ataxia.'},
  vst:{n:'Vestibulospinal and reticulospinal tracts', col:'#8fd18f', f:'Posture and antigravity tone from the brainstem (uncrossed). Unopposed after higher lesions: decerebrate posturing.', les:'Loss of postural control; part of the spasticity picture.'},
  ah:{n:'Anterior (ventral) horn', col:'#d9a1a8', f:'Lower motor neurons (alpha and gamma). Medial cells supply axial muscles, lateral cells the limbs (biggest at C5-T1 and L2-S2).', les:'Lower motor neuron signs AT the level: flaccid weakness, wasting, fasciculations, lost reflex at that segment.'},
  dh:{n:'Dorsal (posterior) horn', col:'#c9b0a4', f:'Second-order neurons for pain and temperature (substantia gelatinosa, nucleus proprius). Dorsal root fibres enter at the dorsolateral sulcus.', les:'Segmental loss of pain at the level (both sides when central).'},
  lh:{n:'Lateral horn (intermediolateral column, T1-L2)', col:'#e2c48f', f:'Preganglionic sympathetic neurons. T1 supplies the eye (Horner when damaged), T1-T5 the heart, T5-L2 the gut and blood vessels. S2-S4 has the parasympathetic nucleus for bladder, bowel and erection.', les:'Loss of sympathetic tone below the lesion: neurogenic shock if above T6, autonomic dysreflexia later.'},
  awc:{n:'Anterior white commissure', col:'#ffd27f', f:'Crossing spinothalamic fibres. The first thing a central cavity (syrinx) damages.', les:'Bilateral pain and temperature loss in a cape over the involved segments, touch spared (dissociated loss).'},
};
// polygons in normalised cord units: x -1..1 (screen left = patient right), y -1 (posterior, top) .. 1 (anterior)
const HALF = {
  grac:[[0, -1.1], [0, -0.14], [-0.08, -0.2], [-0.13, -1.1]],
  cun:[[-0.13, -1.1], [-0.08, -0.2], [-0.2, -0.36], [-0.34, -0.9], [-0.32, -1.1]],
  lcst:[[-0.42, -0.76], [-0.36, -0.36], [-0.4, -0.06], [-0.62, 0.02], [-0.8, -0.24], [-0.72, -0.6]],
  dsct:[[-0.42, -0.76], [-0.72, -0.6], [-0.8, -0.24], [-1.2, -0.3], [-1.2, -0.9], [-0.5, -1.1]],
  vsct:[[-0.8, -0.24], [-0.62, 0.02], [-0.78, 0.36], [-1.2, 0.45], [-1.2, -0.3]],
  stt:[[-0.62, 0.02], [-0.5, 0.05], [-0.62, 0.3], [-0.5, 0.62], [-0.6, 0.85], [-0.86, 0.5], [-0.78, 0.36]],
  vst:[[-0.5, 0.62], [-0.34, 0.66], [-0.16, 0.9], [-0.25, 1.2], [-0.7, 1.1], [-0.6, 0.85]],
  acst:[[-0.03, 0.3], [-0.16, 0.38], [-0.34, 0.66], [-0.16, 0.9], [-0.12, 1.2], [-0.03, 1.2]],
};
const REGION = l => l[0] === 'C' ? (ri(l) >= ri('C5') ? 'cerv' : 'hcerv') : l[0] === 'T' ? (ri(l) <= ri('T1') ? 'cerv' : 'thor') : l[0] === 'L' ? (ri(l) <= ri('L1') ? 'thor' : 'lumb') : 'sac';
// grey matter half outline per region (dorsal horn tip -> ventral horn -> midline)
function greyHalf(reg) {
  const th = reg === 'thor', vh = reg === 'cerv' || reg === 'lumb' ? 1.18 : th ? 0.72 : reg === 'sac' ? 1.05 : 0.9, dh = reg === 'lumb' || reg === 'sac' ? 1.3 : th ? 0.8 : 1;
  const D = (x, y) => [x * dh, y], V = (x, y) => [x * vh, y * (0.75 + 0.25 * vh)];
  const pts = [[0, -0.06], [-0.06, -0.1], D(-0.1, -0.28), D(-0.16, -0.52), D(-0.22, -0.74), D(-0.28, -0.86), D(-0.36, -0.84), D(-0.37, -0.76), D(-0.3, -0.56), D(-0.25, -0.34), [-0.27, -0.16], [-0.36, -0.08]];
  if (th || reg === 'sac') pts.push([-0.47, -0.05], [-0.5, 0.0], [-0.44, 0.06]);   // lateral horn
  pts.push(V(-0.44, 0.14), V(-0.52, 0.26), V(-0.56, 0.4), V(-0.5, 0.52), V(-0.38, 0.58), V(-0.25, 0.52), V(-0.16, 0.38), [-0.09, 0.24], [-0.04, 0.17], [0, 0.15]);
  return pts;
}
const SHAPE = {hcerv:[1.25, 0.95], cerv:[1.42, 0.95], thor:[1.08, 0.92], lumb:[1.12, 1.0], sac:[0.95, 0.92]};   // rx, ry multipliers
const SYN = {
  complete:'Complete transection: everything below is lost on both sides, including sacral sensation (AIS A).',
  incomplete:'Incomplete injury: a patchy lesion, sacral sparing keeps it incomplete (AIS B to D).',
  central:'Central cord: centre of the cord, where the arm fibres (medial in the corticospinal tract) run. Arms weaker than legs, sacral sparing.',
  anterior:'Anterior cord (anterior spinal artery territory, anterior two thirds): paralysis and pain/temperature loss below; dorsal columns (vibration, position) spared.',
  brown:'Brown-Séquard: one half of the cord. Same-side weakness and vibration/position loss, opposite-side pain/temperature loss 1 to 2 levels down.',
  posterior:'Posterior cord: dorsal columns only (posterior spinal arteries, tabes, B12, copper). Ataxia, Romberg positive, power preserved.',
  syrinx:'Syringomyelia: a fluid cavity in the centre first cuts the crossing spinothalamic fibres in the anterior white commissure, giving a cape of pain/temperature loss with touch spared. Expansion hits the anterior horns (wasting at that level) and then the long tracts.',
  scd:'Subacute combined degeneration (B12): dorsal columns plus lateral corticospinal tracts on both sides.',
  conus:'Conus medullaris: the lowest segments (S2-S5) and their roots: saddle anaesthesia, early bladder and bowel failure, mixed upper and lower motor neuron signs.',
};

let X = {level:null, som:true, tract:null};
function cordLevel(APP) {
  if (APP.xlevel) return APP.xlevel;
  const cv = APP.st?.cordVis; if (cv) return cv.level === 'S2' && cv.syn === 'conus' ? 'S3' : cv.level;
  const rv = APP.st?.rootVis?.[0]; if (rv) return rv.level;
  return 'C6';
}
const LEVELS = ROOTS.filter(r => r !== 'C1' && r !== 'Co1' && r !== 'S5');

export function openX(APP) {
  const p = show('popX'); X.level = cordLevel(APP); APP.xlevel = null; renderX(APP); if (!p.dataset.rs) { p.dataset.rs = 1; p.addEventListener('resized', () => drawX(APP)); }
}
export function refresh(APP) {
  if ($('#popX')?.classList.contains('on')) { X.level = cordLevel(APP); renderX(APP); }
  if ($('#popP')?.classList.contains('on')) renderP(APP);
}
function renderX(APP) {
  const b = $('#popX .eb'); b.innerHTML = '';
  $('#popX .et').textContent = `Spinal cord cross-section at ${X.level}`;
  const idx = LEVELS.indexOf(X.level);
  const slider = el('input', {type:'range', min:0, max:LEVELS.length - 1, value:Math.max(0, idx), 'aria-label':'Cord level', style:'flex:1', on:{input:e => { X.level = LEVELS[+e.target.value]; $('#popX .et').textContent = `Spinal cord cross-section at ${X.level}`; lvl.textContent = X.level; drawX(APP); info(APP); }}});
  const lvl = el('b', {style:'min-width:34px;text-align:right'}, X.level);
  b.append(el('div', {style:'display:flex;align-items:center;gap:8px;margin:4px 0'}, el('span', {class:'small'}, 'Level'), slider, lvl));
  const cv = el('canvas', {id:'xcv', 'aria-label':'Cord cross-section, tap a tract'}); b.append(cv);
  cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(); const hit = hitTest(APP, (e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height); X.tract = hit; drawX(APP); info(APP); });
  b.append(el('div', {style:'display:flex;gap:6px;flex-wrap:wrap;margin:6px 0'},
    el('button', {class:'btn sm', 'aria-pressed':X.som, on:{click:e => { X.som = !X.som; e.target.setAttribute('aria-pressed', X.som); drawX(APP); }}}, 'Somatotopy letters'),
    el('button', {class:'btn sm', on:{click:() => { X.tract = null; drawX(APP); info(APP); }}}, 'Clear selection')));
  b.append(el('div', {id:'xinfo'}));
  drawX(APP); info(APP);
}
let geom = null;
function drawX(APP) {
  const cv = $('#xcv'); if (!cv) return;
  const W = Math.max(280, Math.round(cv.parentElement.clientWidth - 2)), H = Math.round(W * 0.8), dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const reg = REGION(X.level), [mx, my] = SHAPE[reg], below = ri(X.level) > ri('L1');
  const cx = W / 2, cy = H * 0.52, s = Math.min(W / 4.1, H / 2.75);
  const rx = s * mx, ry = s * my * 0.92;
  geom = {cx, cy, rx, ry, dpr};
  const P = (x, y) => [cx + x * rx, cy + y * ry];
  const poly = (pts, mirror) => { const p = new Path2D(); pts.forEach(([x, y], i) => { const [a, b] = P(mirror ? -x : x, y); i ? p.lineTo(a, b) : p.moveTo(a, b); }); p.closePath(); return p; };
  const smooth = (pts, mirror) => { const q = pts.map(([x, y]) => P(mirror ? -x : x, y)); const p = new Path2D(); p.moveTo((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2); for (let i = 1; i <= q.length; i++) { const a = q[i % q.length], b = q[(i + 1) % q.length]; p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } p.closePath(); return p; };
  // dura and CSF
  g.fillStyle = '#0d1a22'; g.beginPath(); g.ellipse(cx, cy, rx * 1.38, ry * 1.42, 0, 0, 7); g.fill();
  g.strokeStyle = '#5f7f8c'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#7d8b8f'; g.font = '11px system-ui'; g.textAlign = 'center';
  g.fillText('Posterior (back)', cx, cy - ry * 1.42 - 6); g.fillText('Anterior (front)', cx, cy + ry * 1.42 + 14);
  g.font = 'bold 13px system-ui'; g.fillStyle = '#cfd8e1'; g.fillText('R', 12, cy + 4); g.fillText('L', W - 12, cy + 4);
  geom.paths = {};
  const cord = new Path2D(); cord.ellipse(cx, cy, rx, ry, 0, 0, 7);
  // fissures
  g.save(); g.clip(cord);
  // white matter base
  const wg = g.createRadialGradient(cx - rx * 0.2, cy - ry * 0.3, 2, cx, cy, rx * 1.1); wg.addColorStop(0, '#f4efe4'); wg.addColorStop(1, '#d8d0bf'); g.fillStyle = wg; g.fillRect(0, 0, W, H);
  // tracts
  const cervical = ri(X.level) <= ri('T6');
  for (const [k, pts] of Object.entries(HALF)) {
    if (k === 'cun' && !cervical) continue;
    for (const m of [false, true]) {
      let pp = pts; if (k === 'grac' && !cervical) pp = [[0, -1.1], [0, -0.14], [-0.08, -0.2], [-0.2, -0.36], [-0.34, -0.9], [-0.32, -1.1]];
      const path = poly(pp, m); (geom.paths[k] ||= []).push([path, m ? 'L' : 'R']);
      g.globalAlpha = X.tract && X.tract !== k ? 0.28 : 0.62; g.fillStyle = TRACTS[k].col; g.fill(path);
      g.globalAlpha = 1; g.strokeStyle = 'rgba(40,30,20,.25)'; g.lineWidth = 1; g.stroke(path);
    }
  }
  // grey matter
  const gh = greyHalf(reg);
  const greyR = smooth(gh, false), greyL = smooth(gh, true);
  for (const gp of [greyR, greyL]) { g.globalAlpha = 1; g.fillStyle = '#a58a86'; g.fill(gp); g.strokeStyle = '#7d625e'; g.lineWidth = 1.2; g.stroke(gp); }
  geom.paths.grey = [[greyR, 'R'], [greyL, 'L']];
  // horn hit regions
  const hornV = m => poly([[-0.12, 0.2], [-0.62, 0.12], [-0.7, 0.5], [-0.2, 0.68]], m), hornD = m => poly([[-0.05, -0.15], [-0.45, -0.95], [-0.2, -1], [-0.02, -0.4]], m);
  geom.paths.ah = [[hornV(false), 'R'], [hornV(true), 'L']]; geom.paths.dh = [[hornD(false), 'R'], [hornD(true), 'L']];
  if (reg === 'thor' || reg === 'sac') { const lh = m => poly([[-0.3, -0.12], [-0.55, -0.12], [-0.55, 0.1], [-0.3, 0.1]], m); geom.paths.lh = [[lh(false), 'R'], [lh(true), 'L']]; }
  if (X.tract && ['ah', 'dh', 'lh'].includes(X.tract)) for (const [pp] of geom.paths[X.tract]) { g.fillStyle = 'rgba(255,255,255,.35)'; g.save(); g.clip(pp); g.fillRect(0, 0, W, H); g.restore(); }
  // central canal and commissure
  const awc = poly([[-0.12, 0.12], [0.12, 0.12], [0.1, 0.24], [-0.1, 0.24]]); geom.paths.awc = [[awc, 'B']];
  g.fillStyle = TRACTS.awc.col; g.globalAlpha = X.tract && X.tract !== 'awc' ? 0.3 : 0.75; g.fill(awc); g.globalAlpha = 1;
  g.fillStyle = '#26323a'; g.beginPath(); g.arc(cx, cy + ry * 0.04, Math.max(2, rx * 0.025), 0, 7); g.fill();
  // anterior median fissure and posterior median sulcus
  g.strokeStyle = '#3a3a3a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx, cy + ry); g.lineTo(cx, cy + ry * 0.3); g.stroke();
  g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy - ry); g.lineTo(cx, cy - ry * 0.16); g.stroke();
  // lesion overlay
  lesionOverlay(g, APP, P, poly, cord, W, H);
  g.restore();
  g.strokeStyle = '#8f8775'; g.lineWidth = 1.5; g.stroke(cord);
  // roots: dorsal (with ganglion) and ventral leaving each side
  const rootLes = (APP.st?.rootVis || []).filter(r => r.level === X.level || (APP.st?.cordVis?.syn === 'conus' && ri(X.level) >= ri('S2')));
  for (const sd of ['R', 'L']) {
    const m = sd === 'L' ? -1 : 1, hurt = rootLes.some(r => r.side === sd || r.side === 'B');
    const col = hurt ? '#ff4b3a' : '#f2c94c';
    g.strokeStyle = col; g.lineWidth = 4; g.lineCap = 'round';
    const [dx0, dy0] = P(-0.32 * m, -0.92), [dx1, dy1] = P(-1.3 * m, -0.55);
    g.beginPath(); g.moveTo(dx0, dy0); g.quadraticCurveTo(...P(-0.9 * m, -1.05), dx1, dy1); g.stroke();
    g.fillStyle = col; g.beginPath(); g.ellipse(dx1, dy1, 9, 6, -0.4 * m, 0, 7); g.fill();
    const [vx0, vy0] = P(-0.52 * m, 0.55), [vx1, vy1] = P(-1.3 * m, 0.15);
    g.beginPath(); g.moveTo(vx0, vy0); g.quadraticCurveTo(...P(-1.0 * m, 0.5), vx1, vy1); g.stroke();
      }
  // somatotopy letters
  if (X.som) {
    g.font = 'bold 10px system-ui'; g.textAlign = 'center'; g.fillStyle = '#1b2228';
    const put = (x, y, t) => { for (const m of [1, -1]) { const [a, b] = P(x * m, y); g.fillText(t, a, b + 3); } };
    // dorsal columns: sacral medial -> cervical lateral; lateral CST: C medial -> S lateral; STT: C anteromedial -> S posterolateral
    put(-0.04, -0.85, 'S'); put(-0.1, -0.6, 'L'); if (cervical) { put(-0.2, -0.75, 'T'); put(-0.28, -0.55, 'C'); } else put(-0.24, -0.72, 'T');
    put(-0.45, -0.3, 'C'); put(-0.55, -0.4, 'T'); put(-0.63, -0.25, 'L'); put(-0.7, -0.4, 'S');
    put(-0.56, 0.42, 'C'); put(-0.66, 0.3, 'T'); put(-0.72, 0.18, 'L'); put(-0.78, 0.08, 'S');
  }
  // leader label for selected tract
  if (X.tract && TRACTS[X.tract]) { g.font = 'bold 12px system-ui'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(TRACTS[X.tract].n, cx, 14); }
}
function lesionOverlay(g, APP, P, poly, cord, W, H) {
  const cv = APP.st?.cordVis; if (!cv) return;
  const lv = ri(X.level), top = ri(cv.level), bot = cv.to ? ri(cv.to) : top;
  const conusHit = cv.syn === 'conus' && lv >= ri('S2');
  let inside = conusHit || (lv >= top && lv <= bot);
  const belowLes = !inside && lv > bot && cv.syn !== 'syrinx' && cv.syn !== 'conus';
  const hatch = (path, alpha = 0.55) => { g.save(); g.clip(path); g.fillStyle = `rgba(214,32,24,${alpha})`; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; for (let i = -H; i < W; i += 7) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + H, H); g.stroke(); } g.restore(); };
  const halfPath = sd => { const p = new Path2D(); const x = sd === 'R' ? 0 : W / 2; p.rect(x, 0, W / 2, H); return p; };
  const tractPaths = (k, sides = 'RL') => (geom.paths[k] || []).filter(([, s]) => sides.includes(s)).map(([p]) => p);
  // below a lesion: show which descending/ascending tracts are degenerating (Wallerian): descending tracts below, ascending above
  if (!inside) {
    if (lv < top || cv.syn === 'conus' || cv.syn === 'syrinx') { // above the lesion: ascending tracts degenerate
      if (lv < top && ['complete', 'posterior', 'scd', 'incomplete', 'brown', 'anterior', 'central'].includes(cv.syn)) {
        const sides = cv.syn === 'brown' ? cv.side : 'RL';
        const asc = cv.syn === 'anterior' ? ['stt', 'vsct'] : cv.syn === 'posterior' ? ['grac', 'cun'] : cv.syn === 'scd' ? ['grac', 'cun'] : cv.syn === 'central' ? [] : ['grac', 'cun', 'dsct', 'vsct', 'stt'];
        for (const k of asc) for (const p of tractPaths(k, k === 'stt' && cv.syn === 'brown' ? (cv.side === 'R' ? 'L' : 'R') : sides)) hatch(p, 0.25);
        note(g, W, H, 'Above the lesion: faint red = ascending tracts carrying signals that are blocked lower down.');
      } else note(g, W, H, '');
      return;
    }
    if (belowLes) {
      const sides = cv.syn === 'brown' ? cv.side : 'RL';
      const desc = cv.syn === 'posterior' ? [] : cv.syn === 'anterior' ? ['lcst', 'acst', 'vst'] : cv.syn === 'central' ? [] : ['lcst', 'acst', 'vst'];
      for (const k of desc) for (const p of tractPaths(k, sides)) hatch(p, 0.25);
      if (cv.syn === 'scd') for (const k of ['lcst', 'grac', 'cun']) for (const p of tractPaths(k)) hatch(p, 0.4);
      note(g, W, H, cv.syn === 'scd' ? 'B12 deficiency affects these tracts along the whole cord.' : 'Below the lesion: faint red = descending motor tracts cut off from the brain (upper motor neuron signs here).');
      return;
    }
  }
  const s = cv.syn;
  if (s === 'complete' || s === 'conus') hatch(cord, 0.6);
  else if (s === 'brown') hatch(halfPath(cv.side));
  else if (s === 'anterior') { const p = new Path2D(); p.rect(0, geom.cy - geom.ry * 0.3, W, H); hatch(p); }
  else if (s === 'posterior') { for (const k of ['grac', 'cun']) for (const p of tractPaths(k)) hatch(p); }
  else if (s === 'scd') { for (const k of ['grac', 'cun', 'lcst']) for (const p of tractPaths(k)) hatch(p); }
  else if (s === 'central') { const p = new Path2D(); p.ellipse(geom.cx, geom.cy, geom.rx * 0.6, geom.ry * 0.55, 0, 0, 7); hatch(p); }
  else if (s === 'syrinx') {
    const f = Math.min(1, 0.45 + 0.1 * (lv - top)); const p = new Path2D(); p.ellipse(geom.cx, geom.cy + geom.ry * 0.05, geom.rx * 0.22 * (1.4 - Math.abs(lv - (top + bot) / 2) / Math.max(1, bot - top)), geom.ry * 0.2, 0, 0, 7);
    hatch(geom.paths.awc[0][0]); g.fillStyle = '#1a3550'; g.fill(p); g.strokeStyle = '#7fb6e6'; g.lineWidth = 2; g.stroke(p);
    if (f) note(g, W, H, 'Fluid cavity (syrinx) cutting the crossing pain fibres.');
    return;
  } else { // incomplete: patchy, centred anteriorly with sacral (lateral) fibres often spared
    const sev = APP.st.lesions.find(l => l.type === 'cord')?.sev ?? 0.6; const p = new Path2D();
    const n = 18; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = (0.45 + 0.35 * sev) * (1 + 0.18 * Math.sin(a * 3 + 1) + 0.1 * Math.cos(a * 5)); const x = geom.cx + Math.cos(a) * geom.rx * r, y = geom.cy + geom.ry * 0.12 + Math.sin(a) * geom.ry * r * 0.9; i ? p.lineTo(x, y) : p.moveTo(x, y); }
    hatch(p, 0.45);
  }
  note(g, W, H, '');
}
function note(g, W, H, t) { if (!t) return; g.restore(); g.save(); g.font = '11px system-ui'; g.fillStyle = '#ffb4a8'; g.textAlign = 'center'; g.fillText(t.length > 70 ? t.slice(0, 68) + '…' : t, W / 2, H - 4); g.restore(); g.save(); }
function hitTest(APP, x, y) {   // x, y in device pixels
  const g = $('#xcv').getContext('2d'); g.setTransform(geom.dpr, 0, 0, geom.dpr, 0, 0);
  const e = new Path2D(); e.ellipse(geom.cx, geom.cy, geom.rx, geom.ry, 0, 0, 7); if (!g.isPointInPath(e, x, y)) return null;
  for (const k of ['awc', 'lh', 'ah', 'dh', 'cun', 'grac', 'lcst', 'acst', 'stt', 'dsct', 'vsct', 'vst']) for (const [p] of geom.paths[k] || []) if (g.isPointInPath(p, x, y)) return k;
  return null;
}
function info(APP) {
  const b = $('#xinfo'); if (!b) return; b.innerHTML = '';
  const cv = APP.st?.cordVis, c = APP.case;
  if (X.tract) { const t = TRACTS[X.tract]; b.append(el('p', {}, el('b', {style:`color:${t.col}`}, t.n + '. '), t.f), el('p', {}, el('b', {}, 'If damaged: '), t.les)); }
  if (cv) b.append(el('p', {}, el('b', {style:'color:#ff8a7a'}, `${c?.t || 'Lesion'}: `), SYN[cv.syn] || SYN.incomplete));
  else if (APP.st?.rootVis?.length) b.append(el('p', {}, el('b', {style:'color:#ff8a7a'}, 'Root lesion: '), `The ${APP.st.rootVis.map(r => r.level).join(', ')} root is compressed outside the cord, so there are NO long-tract signs: lower motor neuron weakness in its myotome, reduced reflex, and sensory loss in one dermatome.`));
  const reg = REGION(X.level);
  b.append(el('p', {class:'small'}, {hcerv:'Upper cervical cord: phrenic nucleus at C3-C5 in the anterior horn ("C3, 4, 5 keeps the diaphragm alive"); spinal accessory nucleus C1-C5.', cerv:'Cervical enlargement (C5-T1): big anterior horns for the arm, both dorsal column fascicles present (gracilis and cuneatus).', thor:'Thoracic cord: thin horns, the lateral horn (sympathetic outflow T1-L2) and Clarke nucleus. Watershed blood supply at T4-T6 makes it vulnerable to ischaemia.', lumb:'Lumbar enlargement (L2-S2): big anterior horns for the leg. At the vertebral level L1-L2 the cord ends (conus), below that only the cauda equina.', sac:'Sacral segments (conus): parasympathetic nucleus S2-S4 for bladder, bowel and erection; Onuf nucleus for the external sphincters.'}[reg]));
  b.append(el('p', {class:'small'}, 'Yellow lines: the dorsal (sensory) root with its ganglion above, the ventral (motor) root below; red when the root is damaged. Tap a coloured region to learn what it carries. Letters show where each body part runs inside the tract (C cervical, T thoracic, L lumbar, S sacral). Viewed from above: the patient\'s right is on the left.'));
}

// ---------------- plexus diagram ----------------
let PX = {which:null};
// brachial plexus layout. columns: roots, trunks, divisions, cords, branches
const BP = {
  nodes:{C5:[40, 40], C6:[40, 95], C7:[40, 150], C8:[40, 205], T1:[40, 260],
    UT:[140, 68], MT:[140, 150], LT:[140, 232],
    UTa:[205, 55], UTp:[205, 85], MTa:[205, 135], MTp:[205, 165], LTa:[205, 218], LTp:[205, 248],
    LC:[290, 70], PC:[290, 150], MC:[290, 230],
    musc:[420, 40], medL:[380, 110], med:[420, 130], uln:[420, 250], ax:[420, 175], rad:[420, 200]},
  // edges [from, to, key, label]
  edges:[['C5', 'UT', 'C5'], ['C6', 'UT', 'C6'], ['C7', 'MT', 'C7'], ['C8', 'LT', 'C8'], ['T1', 'LT', 'T1'],
    ['UT', 'UTa', 'UT'], ['UT', 'UTp', 'UT'], ['MT', 'MTa', 'MT'], ['MT', 'MTp', 'MT'], ['LT', 'LTa', 'LT'], ['LT', 'LTp', 'LT'],
    ['UTa', 'LC', 'UTa'], ['MTa', 'LC', 'MTa'], ['UTp', 'PC', 'UTp'], ['MTp', 'PC', 'MTp'], ['LTp', 'PC', 'LTp'], ['LTa', 'MC', 'LTa'],
    ['LC', 'musc', 'n_musc'], ['LC', 'medL', 'n_med'], ['MC', 'medL', 'n_med'], ['medL', 'med', 'n_med'], ['MC', 'uln', 'n_uln'], ['PC', 'ax', 'n_ax'], ['PC', 'rad', 'n_rad']],
  // small branches drawn as stubs [node, dx, dy, key, label]
  stubs:[['C5', 60, -26, 'n_ds', 'Dorsal scapular (C5): rhomboids'], ['C6', 70, 20, 'n_lt', 'Long thoracic (C5-7): serratus anterior'], ['UT', 34, -46, 'n_ss', 'Suprascapular (C5-6): supra/infraspinatus'],
    ['LC', 40, -40, 'n_lp', 'Lateral pectoral'], ['MC', 30, 50, 'n_mp', 'Medial pectoral'], ['MC', 70, 40, 'n_mca', 'Medial cutaneous of arm and forearm'],
    ['PC', -34, 40, 'n_ssc', 'Subscapular'], ['PC', 52, 30, 'n_td', 'Thoracodorsal (C6-8): latissimus dorsi']],
  label:{C5:'C5', C6:'C6', C7:'C7', C8:'C8', T1:'T1', UT:'Upper trunk', MT:'Middle trunk', LT:'Lower trunk', LC:'Lateral cord', PC:'Posterior cord', MC:'Medial cord', musc:'Musculocutaneous', med:'Median', uln:'Ulnar', ax:'Axillary', rad:'Radial'},
  cols:[[40, 'Roots'], [140, 'Trunks'], [205, 'Divisions'], [290, 'Cords'], [420, 'Branches']],
  // which roots run in each edge key
  roots:{UT:['C5', 'C6'], MT:['C7'], LT:['C8', 'T1'], UTa:['C5', 'C6'], UTp:['C5', 'C6'], MTa:['C7'], MTp:['C7'], LTa:['C8', 'T1'], LTp:['C8', 'T1'],
    n_musc:['C5', 'C6', 'C7'], n_med:['C5', 'C6', 'C7', 'C8', 'T1'], n_uln:['C8', 'T1'], n_ax:['C5', 'C6'], n_rad:['C5', 'C6', 'C7', 'C8', 'T1'],
    n_ds:['C5'], n_lt:['C5', 'C6', 'C7'], n_ss:['C5', 'C6'], n_lp:['C5', 'C6', 'C7'], n_mp:['C8', 'T1'], n_mca:['C8', 'T1'], n_ssc:['C5', 'C6'], n_td:['C6', 'C7', 'C8']},
  part:{upper:['C5', 'C6', 'UT', 'UTa', 'UTp'], lower:['C8', 'T1', 'LT', 'LTa', 'LTp'], middle:['C7', 'MT', 'MTa', 'MTp'], pan:['C5', 'C6', 'C7', 'C8', 'T1', 'UT', 'MT', 'LT']},
  w:580, h:300,
};
const LS = {
  nodes:{T12:[40, 25], L1:[40, 60], L2:[40, 95], L3:[40, 130], L4:[40, 165], L5:[40, 205], S1:[40, 240], S2:[40, 275], S3:[40, 305], S4:[40, 335],
    LST:[150, 190], SCI:[300, 255], PUD:[300, 330], FEMj:[170, 125], OBTj:[170, 150],
    ih:[420, 22], ii:[420, 48], gf:[420, 74], lfcn:[420, 100], fem:[420, 128], obt:[420, 156], sgl:[420, 190], igl:[420, 220], tib:[420, 248], cfn:[420, 274], pfc:[420, 302], pud:[420, 330]},
  edges:[['T12', 'ih', 'n_ihy'], ['L1', 'ih', 'n_ihy'], ['L1', 'ii', 'n_iin'], ['L1', 'gf', 'n_gf'], ['L2', 'gf', 'n_gf'], ['L2', 'lfcn', 'n_lfcn'], ['L3', 'lfcn', 'n_lfcn'],
    ['L2', 'FEMj', 'L2'], ['L3', 'FEMj', 'L3'], ['L4', 'FEMj', 'L4'], ['FEMj', 'fem', 'n_fem'], ['L2', 'OBTj', 'L2'], ['L3', 'OBTj', 'L3'], ['L4', 'OBTj', 'L4'], ['OBTj', 'obt', 'n_obt'],
    ['L4', 'LST', 'L4'], ['L5', 'LST', 'L5'], ['LST', 'sgl', 'n_sgl'], ['S1', 'sgl', 'n_sgl'], ['LST', 'igl', 'n_igl'], ['S1', 'igl', 'n_igl'], ['S2', 'igl', 'n_igl'],
    ['LST', 'SCI', 'n_sci'], ['S1', 'SCI', 'n_sci'], ['S2', 'SCI', 'n_sci'], ['S3', 'SCI', 'n_sci'], ['SCI', 'tib', 'n_tib'], ['SCI', 'cfn', 'n_cfn'],
    ['S1', 'pfc', 'n_pfc'], ['S2', 'pfc', 'n_pfc'], ['S3', 'pfc', 'n_pfc'], ['S2', 'PUD', 'n_pud'], ['S3', 'PUD', 'n_pud'], ['S4', 'PUD', 'n_pud'], ['PUD', 'pud', 'n_pud']],
  stubs:[],
  label:{T12:'T12', L1:'L1', L2:'L2', L3:'L3', L4:'L4', L5:'L5', S1:'S1', S2:'S2', S3:'S3', S4:'S4', LST:'Lumbosacral trunk', SCI:'Sciatic', ih:'Iliohypogastric', ii:'Ilioinguinal', gf:'Genitofemoral', lfcn:'Lateral femoral cutaneous', fem:'Femoral (posterior div.)', obt:'Obturator (anterior div.)', sgl:'Superior gluteal', igl:'Inferior gluteal', tib:'Tibial', cfn:'Common fibular', pfc:'Posterior femoral cutaneous', pud:'Pudendal'},
  cols:[[40, 'Roots'], [160, 'Plexus'], [420, 'Nerves']],
  roots:{n_ihy:['T12', 'L1'], n_iin:['L1'], n_gf:['L1', 'L2'], n_lfcn:['L2', 'L3'], n_fem:['L2', 'L3', 'L4'], n_obt:['L2', 'L3', 'L4'], n_sgl:['L4', 'L5', 'S1'], n_igl:['L5', 'S1', 'S2'], n_sci:['L4', 'L5', 'S1', 'S2', 'S3'], n_tib:['L4', 'L5', 'S1', 'S2', 'S3'], n_cfn:['L4', 'L5', 'S1', 'S2'], n_pfc:['S1', 'S2', 'S3'], n_pud:['S2', 'S3', 'S4']},
  part:{lumbar:['L2', 'L3', 'L4'], sacral:['L5', 'S1', 'S2']},
  w:600, h:350,
};
const NODE_NERVE = {musc:'n_musc', med:'n_med', uln:'n_uln', ax:'n_ax', rad:'n_rad', ih:'n_ihy', ii:'n_iin', gf:'n_gf', lfcn:'n_lfcn', fem:'n_fem', obt:'n_obt', sgl:'n_sgl', igl:'n_igl', tib:'n_tib', cfn:'n_cfn', pfc:'n_pfc', pud:'n_pud', SCI:'n_sci'};
const CHILD = {n_sci:['n_tib', 'n_cfn'], n_med:[], n_rad:[]};

export function openP(APP) {
  const p = show('popP');
  const rv = APP.st?.rootVis || [], pv = APP.st?.plexVis, nv = APP.st?.nerveVis || [];
  const lower = (pv && ['lumbar', 'sacral'].includes(pv.part)) || rv.some(r => /^[LS]|^T12/.test(r.level)) || nv.some(n => LS.roots[n.k] || /tib|cfn|dfn|sfn|sur|fem|obt|sci|saph|lfcn|pud|gl/.test(n.k));
  PX.which = PX.forced || (lower ? 'ls' : 'bp'); renderP(APP);
}
function damaged(APP, D) {
  const out = {edges:new Set(), nodes:new Set(), marks:[]}; const st = APP.st; if (!st) return out;
  const rootsHit = new Set();
  for (const r of st.rootVis || []) rootsHit.add(r.level);
  if (st.cordVis?.syn === 'conus') ['S2', 'S3', 'S4'].forEach(r => rootsHit.add(r));
  for (const l of st.lesions || []) if (l.type === 'roots') (l.levels || []).forEach(r => rootsHit.add(r));
  if (st.plexVis) { const pp = D.part[st.plexVis.part]; if (pp) pp.forEach(k => { if (D.nodes[k] && !ROOTS.includes(k)) out.nodes.add(k); }); st.plexVis.roots.forEach(r => out.marks.push(st.plexVis.part === 'upper' ? 'UT' : st.plexVis.part === 'lower' ? 'LT' : st.plexVis.part === 'middle' ? 'MT' : r));
    if (st.plexVis.part === 'upper') out.marks = ['UT']; if (st.plexVis.part === 'lower') out.marks = ['LT'];
    for (const [k, roots] of Object.entries(D.roots)) { const share = roots.filter(r => st.plexVis.roots.includes(r)).length / roots.length; if (share > 0) out.edges.add(k + (share >= 0.6 ? '' : '~')); }
    for (const r of st.plexVis.roots) out.edges.add(r);
  }
  for (const r of rootsHit) { if (D.nodes[r]) { out.edges.add(r); out.marks.push(r); for (const [k, roots] of Object.entries(D.roots)) if (roots.includes(r)) out.edges.add(k + '~'); } }
  for (const n of st.nerveVis || []) { const k = n.k === 'n_med1' || n.k === 'n_ain' ? 'n_med' : n.k === 'n_pin' ? 'n_rad' : ['n_dfn', 'n_sfn'].includes(n.k) ? 'n_cfn' : ['n_mpl', 'n_lpl'].includes(n.k) ? 'n_tib' : n.k; if (D.roots[k]) { out.edges.add(k); out.marks.push(Object.entries(NODE_NERVE).find(([, v]) => v === k)?.[0] || k); (CHILD[k] || []).forEach(c => out.edges.add(c)); } }
  return out;
}
function renderP(APP) {
  const D = PX.which === 'ls' ? LS : BP, b = $('#popP .eb'); b.innerHTML = '';
  $('#popP .et').textContent = PX.which === 'ls' ? 'Lumbosacral plexus' : 'Brachial plexus';
  b.append(el('div', {class:'seg', style:'margin:4px 0 6px'}, ...[['bp', 'Brachial'], ['ls', 'Lumbosacral']].map(([k, n]) => el('button', {class:'btn sm', 'aria-pressed':PX.which === k, on:{click:() => { PX.which = k; PX.forced = k; renderP(APP); }}}, n))));
  const dmg = damaged(APP, D);
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${D.w} ${D.h + 20}`); svg.setAttribute('width', '100%'); svg.style.background = '#06090c'; svg.style.borderRadius = '8px'; svg.style.touchAction = 'manipulation';
  const mk = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); if (txt) e.textContent = txt; svg.append(e); return e; };
  for (const [x, n] of D.cols) mk('text', {x, y:D.h + 16, fill:'#6e8592', 'font-size':11, 'text-anchor':'middle'}, n);
  const state = key => dmg.edges.has(key) ? 'les' : dmg.edges.has(key + '~') ? 'part' : 'ok';
  const colr = s => s === 'les' ? '#ff4b3a' : s === 'part' ? '#ff9f43' : '#e8c35a';
  const sel = PX.sel;
  for (const [a, z, key] of D.edges) {
    const [x1, y1] = D.nodes[a], [x2, y2] = D.nodes[z], s = state(key), mx = (x1 + x2) / 2;
    const e = mk('path', {d:`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`, stroke:colr(s), 'stroke-width':sel && sel === key ? 7 : s === 'ok' ? 4 : 5.5, fill:'none', 'stroke-linecap':'round', opacity:sel && sel !== key ? 0.45 : 1, style:'cursor:pointer'});
    e.addEventListener('click', () => pick(APP, key));
  }
  for (const [n, dx, dy, key, lab] of D.stubs) {
    const [x, y] = D.nodes[n], s = state(key); const e = mk('line', {x1:x, y1:y, x2:x + dx, y2:y + dy, stroke:colr(s), 'stroke-width':3, 'stroke-dasharray':'5 3', style:'cursor:pointer'});
    e.addEventListener('click', () => pick(APP, key)); const t = mk('text', {x:x + dx + (dx > 0 ? 3 : -3), y:y + dy + (dy > 0 ? 11 : -3), fill:'#9fb3bf', 'font-size':9.5, 'text-anchor':dx < 0 ? 'end' : 'start', style:'cursor:pointer'}, lab.split(':')[0]); t.addEventListener('click', () => pick(APP, key));
  }
  for (const [k, [x, y]] of Object.entries(D.nodes)) {
    const lab = D.label[k]; const isRoot = ROOTS.includes(k), isEnd = !!NODE_NERVE[k] && x > 400;
    const hit = dmg.nodes.has(k) || dmg.edges.has(k) || (NODE_NERVE[k] && dmg.edges.has(NODE_NERVE[k]));
    const c = mk('circle', {cx:x, cy:y, r:isRoot ? 11 : lab ? 6 : 3.5, fill:hit ? '#ff4b3a' : isRoot ? '#2a3a44' : '#e8c35a', stroke:isRoot ? (hit ? '#ff4b3a' : '#e8c35a') : 'none', 'stroke-width':2, style:'cursor:pointer'});
    c.addEventListener('click', () => pick(APP, isRoot ? k : NODE_NERVE[k] || k));
    if (isRoot) mk('text', {x, y:y + 4, fill:'#fff', 'font-size':10, 'font-weight':700, 'text-anchor':'middle', 'pointer-events':'none'}, lab);
    else if (lab) { const t = mk('text', {x:isEnd ? x + 10 : x, y:isEnd ? y + 4 : y - 10, fill:hit ? '#ff8a7a' : '#dfe7ec', 'font-size':11, 'text-anchor':isEnd ? 'start' : 'middle', style:'cursor:pointer'}, lab); t.addEventListener('click', () => pick(APP, NODE_NERVE[k] || k)); }
  }
  for (const m of new Set(dmg.marks)) { const p = D.nodes[m]; if (!p) continue; const [x, y] = p; const o = ROOTS.includes(m) ? -22 : 0; mk('path', {d:`M${x + o - 7},${y - 7} L${x + o + 7},${y + 7} M${x + o + 7},${y - 7} L${x + o - 7},${y + 7}`, stroke:'#fff', 'stroke-width':3.5, 'pointer-events':'none'}); }
  b.append(svg);
  b.append(el('div', {class:'legend', style:'margin-top:6px'}, ...[['#ff4b3a', 'Lesion / fully affected'], ['#ff9f43', 'Partly affected'], ['#e8c35a', 'Normal']].map(([c, n]) => el('span', {}, el('i', {style:`background:${c}`}), n))));
  const inf = el('div', {id:'pinfo'}); b.append(inf); pinfo(APP, D);
}
function pick(APP, key) {
  PX.sel = PX.sel === key ? null : key; renderP(APP);
  // light the matching nerve in 3D
  const C = window.__C; if (C && key.startsWith('n_')) { const k = key + '_' + (APP.case?.side || 'R'); if (C.S.nerves[k]) C.highlight([k]); }
}
function pinfo(APP, D) {
  const b = $('#pinfo'); if (!b) return; b.innerHTML = '';
  const k = PX.sel;
  if (k) {
    const N = NERVES[k], roots = D.roots[k] || (ROOTS.includes(k) ? [k] : null);
    if (N) b.append(el('p', {}, el('b', {}, N.n + ' '), roots ? `(${roots.join(', ')}). ` : '', N.test ? el('span', {}, el('b', {}, 'Test: '), N.test + ' ') : '', N.sens ? el('span', {}, el('b', {}, 'Skin: '), N.sens + ' ') : '', N.inj ? el('span', {}, el('b', {}, 'Injured by: '), N.inj) : ''));
    else if (roots) b.append(el('p', {}, el('b', {}, `${k} root. `), 'Tap a branch to see what it supplies. Each root contributes to several nerves, which is why a root lesion gives patchy weakness across nerve territories.'));
    else { const s = D.stubs.find(x => x[3] === k); b.append(el('p', {}, s ? s[4] : (D.label[k] || k))); }
  }
  const st = APP.st;
  if (PX.which !== 'ls') b.append(el('p', {class:'small'}, 'Rule of the brachial plexus: Roots, Trunks, Divisions, Cords, Branches ("Read That Damn Cadaver Book"). Branches from the ROOTS (dorsal scapular, long thoracic) are spared in a trunk lesion: weak rhomboids or a winged scapula mean the lesion is at the root (avulsion). Erb (C5-6, upper trunk): waiter\'s tip. Klumpke (C8-T1, lower trunk): claw hand, ± Horner.'));
  else b.append(el('p', {class:'small'}, 'Lumbar plexus (L1-L4) forms in psoas: femoral from the posterior divisions of L2-4, obturator from the anterior divisions. Sacral plexus (L4-S4) on the piriformis: sciatic (tibial + common fibular parts), gluteal nerves, pudendal (S2-4, "keeps the poo off the floor").'));
  if (st?.plexVis || st?.rootVis?.length || st?.nerveVis?.length) b.append(el('p', {class:'small', style:'color:#ffb4a8'}, 'Red X marks the lesion in this case. Orange = nerves that carry some fibres from the damaged roots.'));
}
