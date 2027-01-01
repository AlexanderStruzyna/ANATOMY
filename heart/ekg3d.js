// What a rhythm looks like on the 3D heart, for the EKG section (ekg.js): where each beat starts, the re-entry loop it runs in,
// where it is blocked, and a wave of light that crosses the muscle with every P wave and QRS.
import {THREE, S, U, get, project} from './core.js?v=1221';
import {EXTRA, PACED} from './rhythm.js?v=1221';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
let G = null, P = null, tex = null, xTex = null, marks = [], loop = null, chaos = null, cfg = null, labels = [], hidden = false;

function dot(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  if (kind === 'x') { g.lineCap = 'round'; for (const [col, w] of [['rgba(20,4,4,.9)', 17], ['#ff4b3e', 10]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(16, 16); g.lineTo(48, 48); g.moveTo(48, 16); g.lineTo(16, 48); g.stroke(); } }
  else { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.85)'); r.addColorStop(0.55, 'rgba(255,255,255,.28)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
  return new THREE.CanvasTexture(c);
}
const sprite = (col, size, map) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map:map || tex, color:col, transparent:true, depthTest:false, depthWrite:false, toneMapped:false})); s.scale.setScalar(size); s.renderOrder = 30; s.userData.size = size; s.raycast = () => {}; G.add(s); return s; };

function places() {
  const L = k => V(...S.lmk[k]), apex = L('apex'), aR = L('aR'), aL = L('aL'), sn = L('sn');
  const avn = aR.clone().lerp(aL, 0.33).addScaledVector(L('avn'), 0.15).add(V(0.2, -0.1, 0.4)), his = avn.clone().lerp(apex, 0.12), mid = his.clone().lerp(apex, 0.45);
  const latLV = L('cLV').add(V(1.5, 0.5, 0.2)), ap = aL.clone().add(V(2.0, -0.3, 0.6));   // ap: accessory pathway on the left side of the AV groove
  return {sa:V(-3.75, 4.0, 0.1), avn, his, ra:aR.clone().add(V(-0.9, -0.5, 0.1)), la:L('cLA').add(V(0.8, 0.6, -0.4)), hiRA:V(-3.0, 1.8, 0.7), rvot:V(0.35, 1.7, 2.5), lv:latLV, apex, mid,
    rbb:his.clone().lerp(apex, 0.3).addScaledVector(sn, -0.6), lbb:his.clone().lerp(apex, 0.3).addScaledVector(sn, 0.65), ap, cRA:L('cRA'), cLA:L('cLA'), cLV:L('cLV'), cRV:L('cRV'), aR, nR:L('nR'), sept:his.clone().lerp(apex, 0.2), rvs:his.clone().lerp(apex, 0.55).addScaledVector(sn, -0.75)};
}
const ring = (c, n, r) => { const a = V(0, 1, 0).cross(n).normalize(), b = n.clone().cross(a).normalize(), pts = []; for (let i = 0; i < 28; i++) { const q = i / 28 * 2 * Math.PI; pts.push(c.clone().addScaledVector(a, Math.cos(q) * r).addScaledVector(b, Math.sin(q) * r)); } return pts; };
function loopPts(k) {
  if (k === 'flutter') return ring(P.aR.clone().addScaledVector(P.nR.clone().normalize(), -0.7), P.nR.clone().normalize(), 1.75);
  if (k === 'avnrt') return ring(P.avn.clone().add(V(-0.35, 0.1, 0.1)), V(0.2, 0.1, 1).normalize(), 0.6);
  if (k === 'vt') return ring(P.lv.clone(), V(0.4, 0, 1).normalize(), 1.0);
  return [P.avn, P.his, P.mid, P.mid.clone().lerp(P.lv, 0.6).add(V(0, -0.6, 0)), P.lv, P.ap.clone().add(V(0.1, -0.7, 0.1)), P.ap.clone().add(V(-0.1, 0.8, -0.1)), P.la, P.cLA.clone().add(V(-0.7, 0.5, 0.4))];
}
function clear() {
  if (G) { G.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); G.removeFromParent(); }
  for (const l of labels) l.e.remove(); labels = []; marks = []; loop = chaos = null; G = null; cfg = null;
}
const label = (p, text, cls) => { const box = document.getElementById('labels'); if (!box) return; const e = document.createElement('div'); e.className = 'lbl ekglbl ' + (cls || ''); e.textContent = text; box.append(e); labels.push({p, e}); };

/** A named place of the wiring, for the camera: sa, avn, mid, lv, ra, la, rvot, apex. */
export const spot = k => (P ||= places())[k];

// x: an entry of the rhythm library; hide: draw only the waves, not the answer
export function show(x, hide) {
  clear(); if (!x) return; tex ||= dot(); xTex ||= dot('x'); P ||= places(); hidden = !!hide; cfg = x; G = new THREE.Group(); get().scene.add(G); if (hide) return;
  const f = x.f || {}, add = (k, p, col, size, text, map, cls) => { const s = sprite(col, size, map); s.position.copy(p); marks.push({k, s, last:-9}); if (text) label(p, text, cls); return s; };
  if (f.src === 'sa') add('sa', P.sa, 0xffe07a, 1.5, f.block === 'sa' ? '' : 'Sinus node');
  if (f.src === 'ra') add('ect', P.ra, 0xff9f43, 1.7, f.ect ? 'Early beat starts here' : 'Fast atrial focus');
  if (f.src === 'wander') { add('w0', P.sa, 0xffe07a, 1.5, 'Sinus node'); add('w1', P.ra, 0xff9f43, 1.5, 'Atrial focus'); add('w2', P.la, 0xff9f43, 1.5); add('w3', P.hiRA, 0xff9f43, 1.5, 'Atrial focus'); }
  if (f.src === 'avn') add(f.ect ? 'ect' : 'q', P.his, 0xff9f43, 1.6, f.ect ? 'Early beat starts here' : 'AV junction sets the pace');
  if (f.src === 'rvot') add('ect', P.rvot, 0xff9f43, 1.9, 'Early beat starts here');
  if (f.src === 'lv') add(f.ect ? 'ect' : 'q', P.lv, 0xff9f43, 1.9, f.ect ? 'The run starts here' : 'Ventricular focus');
  if (f.src === 'multi') { add('mA', P.rvot, 0xff9f43, 1.8, 'Focus 1'); add('mB', P.lv, 0xff6fa3, 1.8, 'Focus 2'); }
  if (f.src === 'spin') add('spin', P.lv, 0xff9f43, 2.2, 'The source keeps moving');
  if (f.esc) add('esc', f.esc === 'his' ? P.his.clone().lerp(P.apex, 0.08) : P.rvs, 0x5fe08a, 1.7, f.esc === 'his' ? 'Backup beat (junction)' : 'Backup beat (ventricle)');
  if (f.block) { const at = f.block === 'his' ? P.his : P[f.block], t = {sa:'Sinus node fails', avn:'Blocked in the AV node', his:'Blocked below the AV node', lbb:'Left bundle blocked', rbb:'Right bundle blocked'}[f.block];
    add('block', at.clone(), 0xffffff, 0.95, f.loop === 'flutter' ? 'AV node filters the waves' : t, f.loop === 'flutter' ? tex : xTex, 'bad'); }
  if (f.slow) add('slow', P.avn, 0xffc83a, 1.5, 'Slow through the AV node');
  if (f.path) { const c = new THREE.CatmullRomCurve3([P.ap.clone().add(V(-0.1, 0.9, -0.1)), P.ap, P.ap.clone().add(V(0.15, -0.9, 0.2))]); tube(c, 0.13, 0xff6fa3, 0.95, false); label(P.ap, 'Accessory pathway'); }
  if (f.loop) { const c = new THREE.CatmullRomCurve3(loopPts(f.loop), true); tube(c, 0.06, 0xffb14a, 0.55, true);
    loop = {c, beads:[0, 1, 2, 3, 4].map(i => { const s = sprite(i ? 0xffb14a : 0xffffff, 1.15 - i * 0.17); s.material.opacity = 1 - i * 0.17; return s; })};
    label(c.getPoint(f.loop === 'avrt' ? 0.55 : 0.1), {flutter:'Flutter loop', avnrt:'Re-entry loop at the AV node', vt:'Re-entry loop around scar', avrt:'Loop through an extra pathway'}[f.loop]); }
  if (f.chaos) { const cs = f.chaos === 'a' ? [[P.cRA, 1.9], [P.cLA, 1.7]] : [[P.cLV, 2.0], [P.cRV, 1.9], [P.apex, 1.2]]; chaos = {cs, pts:[]};
    for (let i = 0; i < 16; i++) chaos.pts.push({s:sprite(0xffb14a, 0.9), t0:-9, d:0}); label(cs[0][0], f.chaos === 'a' ? 'Atria fibrillating' : 'Ventricles fibrillating'); }
}
function tube(c, r, col, op, closed) { const m = new THREE.Mesh(new THREE.TubeGeometry(c, 90, r, 8, closed), new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:op, depthTest:false, depthWrite:false, toneMapped:false})); m.renderOrder = 29; m.raycast = () => {}; G.add(m); return m; }

const fade = (age, len) => age >= 0 && age < len ? 1 - age / len : 0;
export function frame(eng, t) {
  if (!cfg || !P) return; const f = cfg.f || {};
  // the last events before t
  let p = null, q = null, ect = null, esc = null, blk = null, prevQ = null;
  for (const b of eng.beats) {
    if (b.p != null && b.p <= t && (!p || b.p > p.p)) p = b;
    if (b.q != null && !b.mute && b.q <= t) { if (!q || b.q > q.q) { prevQ = q; q = b; } if (b.esc || (f.esc && b.wide && !b.pace) || (cfg.id === 'chb' && b.wide)) if (!esc || b.q > esc.q) esc = b; }
    const e = b.ect || (cfg.id === 'pac' && b.pv) || (cfg.id === 'pvc' && b.wide); if (e && (b.q ?? b.p) <= t && (!ect || (b.q ?? b.p) > (ect.q ?? ect.p))) ect = b;
    if (b.p != null && b.q == null && b.p + 0.09 <= t && (!blk || b.p > blk.p)) blk = b;
  }
  // waves of light through the muscle (the pacing code already does this for paced beats)
  if (!PACED[eng.rhythm]) {
    const aAt = !p ? null : p.pv === 1 ? P.ra : p.pv === 2 ? P.la : p.pv === 3 ? P.hiRA : P.sa;
    if (aAt) U.uPaceA.value.set(aAt.x, aAt.y, aAt.z, t - p.p);
    if (q && !['vf', 'asys'].includes(eng.kind)) { const w = q.wide ? (q.u === 'pvc' || cfg.id === 'pvc' ? P.rvot : q.u === 'wpw' ? P.ap : cfg.f?.src === 'spin' ? spinAt(q.q) : q.esc || cfg.f?.esc ? P.rvs : P.lv) : P.sept; U.uPaceV.value.set(w.x, w.y, w.z, t - q.q); }
  }
  if (!G || hidden) return;
  for (const m of marks) {
    let a = 0; const L = 0.28;
    if (m.k === 'sa') a = p && !p.pv ? fade(t - p.p, L) : 0;
    else if (m.k === 'ect') a = ect ? fade(t - (ect.p ?? ect.q), L) : cfg.id === 'atach' && p ? fade(t - p.p, L) : 0;
    else if (m.k[0] === 'w') a = p && (p.pv || 0) === +m.k[1] ? fade(t - p.p, L) : 0;
    else if (m.k === 'q') a = q ? fade(t - q.q, L) : 0;
    else if (m.k === 'mA') a = q?.wide && q.u === 'pvc' ? fade(t - q.q, L) : 0;
    else if (m.k === 'mB') a = q?.wide && q.u !== 'pvc' ? fade(t - q.q, L) : 0;
    else if (m.k === 'spin') { m.s.position.copy(spinAt(t)); a = 0.8; }
    else if (m.k === 'esc') a = esc ? fade(t - esc.q, 0.35) : 0;
    else if (m.k === 'slow') a = p ? fade(t - p.p - 0.05, 0.3) : 0;
    else if (m.k === 'block') { const steady = ['lbb', 'rbb'].includes(f.block) || (f.block === 'sa' && !p); a = steady ? 0.85 : f.block === 'sa' ? (p && t - p.p > 1.3 * 60 / Math.max(eng.hr, 40) ? 1 : 0) : blk ? fade(t - blk.p - 0.09, 0.45) : 0; m.s.scale.setScalar(m.s.userData.size * (0.75 + 0.45 * a)); m.s.material.opacity = 0.3 + 0.7 * a; continue; }
    m.s.scale.setScalar(m.s.userData.size * (0.55 + 0.75 * a)); m.s.material.opacity = 0.35 + 0.65 * a;
  }
  if (loop) { const rr = 60 / Math.max(60, eng.hr), ph = f.loop === 'flutter' ? (t - (eng.flOff || 0)) * (EXTRA[eng.rhythm]?.fr || 300) / 60 : q ? (t - q.q) / rr : 0;
    loop.beads.forEach((s, i) => { const u = ph - i * 0.045; s.position.copy(loop.c.getPoint(((u % 1) + 1) % 1)); }); }
  if (chaos) for (const o of chaos.pts) { if (t - o.t0 > o.d || t < o.t0) { const [c, r] = chaos.cs[Math.floor(Math.random() * chaos.cs.length)]; o.s.position.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(r * (0.8 + 0.3 * Math.random())).add(c); o.t0 = t - Math.random() * 0.05; o.d = 0.09 + Math.random() * 0.16; }
    const a = Math.sin(Math.PI * Math.max(0, Math.min(1, (t - o.t0) / o.d))); o.s.material.opacity = 0.9 * a; o.s.scale.setScalar(0.4 + 0.9 * a); }
  // labels: keep inside the view and off each other
  const cv = get().renderer.domElement, W = cv.clientWidth, H = cv.clientHeight, used = [];
  for (const l of labels) { const s = project(l.p), w = l.w ||= l.e.offsetWidth, h = 26; let x = Math.max(4, Math.min(W - w - 4, s.x + 14)), y = Math.max(44, Math.min(H - 60, s.y - 13));
    for (let k = 0; k < 6; k++) { const hit = used.find(u => x < u.x + u.w && x + w > u.x && y < u.y + h && y + h > u.y); if (!hit) break; y = hit.y + h + 2; }
    used.push({x, y, w}); l.e.style.display = s.behind ? 'none' : ''; l.e.style.left = x + 'px'; l.e.style.top = y + 'px'; }
}
const spinAt = t => { const a = t * 1.7; return P.mid.clone().add(V(Math.cos(a) * 1.9, Math.sin(a) * 1.7, 0.6 * Math.sin(a * 0.7))); };
