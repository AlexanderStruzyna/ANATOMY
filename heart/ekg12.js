// The 12 leads on paper, as large as the frame, for the EKG lessons (institution/live.js). Everything is drawn from the heart vector of the engine
// (rhythm.js), so each pattern of the simulator has its own 12 leads, and the leads always fit each other.
// ref: a case of this simulator ("antstemi") or "r_" and a rhythm of the EKG section ("r_vt"), then words joined by "-":
//   inf sep ant lat avr rv back   these leads are lit in the color of their wall (rv: V4R, back: V7 to V9, recorded instead of V4 or V4 to V6)
//   II V1 aVL …                   single leads are lit
//   st                            how far each ST segment is off the line, in mm
import {Engine, EXTRA, RHYTHMS, LEADS, ST_SETS} from './rhythm.js?v=752';
import {SCEN} from './scen.js?v=752';
import {BY} from './ekgrhythms.js?v=752';

const D2R = Math.PI / 180, unit = a => { const n = Math.hypot(...a); return a.map(x => x / n); };
// leads that are not part of the standard twelve: direction in the horizontal plane (degrees from the patient's left), tilt, gain
const MORE = Object.fromEntries(Object.entries({V4R:[150, -0.1, 0.9], V7:[-15, -0.12, 0.85], V8:[-38, -0.12, 0.75], V9:[-60, -0.12, 0.65]}).map(([k, [a, e, g]]) => [k, {u:unit([Math.cos(a * D2R), e, Math.sin(a * D2R)]), g}]));
export const WALL = {inf:['Bottom wall', '#d9730d', ['II', 'III', 'aVF']], sep:['Septum', '#1f7fd1', ['V1', 'V2']], ant:['Front wall', '#8a4fd6', ['V3', 'V4']], lat:['Side wall', '#1b9a59', ['I', 'aVL', 'V5', 'V6']], avr:['Looks into the heart', '#5f6b76', ['aVR']], rv:['Right ventricle', '#c23b6b', ['V4R']], back:['Back wall', '#0f8f9c', ['V7', 'V8', 'V9']]};
const wallOf = L => Object.keys(WALL).find(k => WALL[k][2].includes(L));

const made = new Map();
/** The engine that runs a case or a rhythm, a few seconds in. */
export function engineOf(id) {
  if (made.has(id)) return made.get(id); const E = new Engine(); E.t = 20;
  if (id.startsWith('r_')) { const x = BY[id.slice(2)]; if (!x) throw Error('no rhythm ' + id); const [s, d] = x.bp || [118, 72]; E.setVitals({hr:x.hr, sbp:s, dbp:d}); E.set({rhythm:x.r, hr:x.hr, mods:x.m || {}, st:{}, prefill:true}); }
  else { const c = SCEN.find(s => s.id === id); if (!c) throw Error('no case ' + id); E.setVitals(Object.assign({}, c.vit)); E.set({rhythm:c.rhythm, hr:c.hr ?? (EXTRA[c.rhythm] || RHYTHMS[c.rhythm]).hr, st:c.st ? ST_SETS[c.st] : {}, mods:Object.assign({}, c.mods || {}), prefill:true}); }
  for (let i = 0; i < 700; i++) E.step(0.02); made.set(id, E); return E;
}
const volt = (E, t, L) => { const m = MORE[L]; if (!m) return E.ecg(t, L); const D = E.dip(t); return m.g * (m.u[0] * D[0] + m.u[1] * D[1] + m.u[2] * D[2]); };
/** How far the ST segment of a beat is off the line before the QRS, in mm (10 mm = 1 mV), measured 60 ms after the end of the QRS. */
const stOf = (E, b, L) => { const j = b.q + (b.wide ? 0.17 : E.mods.lbbb || E.mods.rbbb ? 0.15 : 0.1); return 10 * (volt(E, j + 0.04, L) - volt(E, b.q - 0.035, L)); };

let box = null, cv = null, at = '', from = 0;
/** Shows the leads over the heart, or takes them away (null). */
export function twelve(ref, host) {
  if (!ref) { at = ''; document.body.classList.remove('ek12'); return; }
  if (!box) { box = document.createElement('div'); box.id = 'ek12'; cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); box.append(cv); host.append(box); new ResizeObserver(() => at && draw(1)).observe(box); }
  document.body.classList.add('ek12'); if (ref === at) return; at = ref; const [id] = ref.split('-');
  cv.setAttribute('aria-label', '12-lead EKG: ' + (id.startsWith('r_') ? BY[id.slice(2)].name : SCEN.find(s => s.id === id).title)); engineOf(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; from = performance.now(); const me = ref, go = () => { if (at !== me) return; const k = still ? 1 : Math.min(1, (performance.now() - from) / 1500); draw(k); if (k < 1) requestAnimationFrame(go); }; go();
}
export const twelveAt = () => at;

function draw(k) {
  const r = box.getBoundingClientRect(), W = r.width, H = r.height, dpr = Math.min(devicePixelRatio || 1, 2); if (W < 60 || H < 60) return;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const [id, ...w] = at.split('-'), E = engineOf(id), rv = w.includes('rv'), back = w.includes('back'), lit = new Set(w.flatMap(x => WALL[x]?.[2] || (LEADS.includes(x) || MORE[x] ? [x] : []))), wide = W > 620, low = H < 300;
  const chest = back ? ['V1', 'V2', 'V3', 'V7', 'V8', 'V9'] : rv ? ['V1', 'V2', 'V3', 'V4R', 'V5', 'V6'] : ['V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
  const grid = wide ? [['I', 'aVR', chest[0], chest[3]], ['II', 'aVL', chest[1], chest[4]], ['III', 'aVF', chest[2], chest[5]]] : [['I', chest[0]], ['II', chest[1]], ['III', chest[2]], ['aVR', chest[3]], ['aVL', chest[4]], ['aVF', chest[5]]];
  const cols = grid[0].length, foot = 20, strip = wide && !low, rows = grid.length + (strip ? 0.86 : 0), cw = W / cols, rh = (H - foot) / rows, slow = E.hr > 0 && E.hr < 55;
  const secs = wide ? (slow ? 2.5 : 1.9) : (slow ? 2.3 : 1.55), mm = cw / (25 * secs), mv = Math.min(mm * 10, rh * 0.52);
  // paper: warm white, thin lines at 1 mm, strong lines at 5 mm
  c.fillStyle = '#fbf1ec'; c.fillRect(0, 0, W, H);
  for (const [s, col, lw] of [[1, 'rgba(226,120,108,.26)', 0.7], [5, 'rgba(214,84,74,.5)', 1]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let x = 0; x <= W; x += mm * s) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y <= H; y += mm * s) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); }
  const t1 = E.t - 0.3, t0 = t1 - secs * cols, beats = E.beats.filter(b => b.q != null && !b.mute).sort((a, b) => a.q - b.q), fs = Math.max(13, Math.min(17, rh * 0.13)), tags = [];
  const trace = (L, x0, y0, ts, te, X) => {
    c.save(); c.beginPath(); c.rect(x0, 0, (te - ts) * 25 * mm, H); c.clip(); c.strokeStyle = '#17171d'; c.lineWidth = lit.size && !lit.has(L) ? 1.35 : 1.9; c.globalAlpha = lit.size && !lit.has(L) ? 0.72 : 1; c.lineJoin = 'round'; c.beginPath();
    const end = Math.min(te, ts + (X - x0) / (25 * mm)); for (let t = ts; t <= end; t += 0.0025) { const x = x0 + (t - ts) * 25 * mm, y = y0 - volt(E, t, L) * mv; t === ts ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); c.restore();
  };
  const cell = (L, x0, y, h, ts, te) => {
    const y0 = y + h * (/^(aVR|V1|V2)$/.test(L) ? 0.42 : 0.6), col = WALL[wallOf(L)]?.[1] || '#5f6b76', on = lit.has(L), X = Math.max(x0, Math.min(x0 + (te - ts) * 25 * mm, k * W));
    if (on) { c.fillStyle = col + '24'; c.fillRect(x0 + 2, y + 2, (te - ts) * 25 * mm - 4, h - 4); c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(x0 + 2, y + 2, (te - ts) * 25 * mm - 4, h - 4); }
    if (X > x0) trace(L, x0, y0, ts, te, X);
    c.font = `800 ${fs}px system-ui,sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle'; const tw = c.measureText(L).width; c.fillStyle = on ? col : 'rgba(251,241,236,.88)'; c.beginPath(); c.roundRect(x0 + 6, y + 6, tw + 12, fs + 7, 6); c.fill(); c.fillStyle = on ? '#fff' : '#2b2b33'; c.fillText(L, x0 + 12, y + 6 + (fs + 7) / 2 + 0.5);
    if (w.includes('st') && k >= 1 && (!lit.size || on)) { const b = beats.find(b => b.q > ts + 0.12 && b.q + 0.45 < te) || beats.find(b => b.q > ts + 0.05 && b.q + 0.2 < te); if (!b) return; const s = stOf(E, b, L); if (Math.abs(s) < 0.6) return;
      const xb = x0 + (b.q - ts) * 25 * mm, yb = y0 - volt(E, b.q - 0.035, L) * mv, xj = xb + 0.14 * 25 * mm, yj = yb - s / 10 * mv, red = s > 0, cc = red ? '#c8102e' : '#1457b8'; c.strokeStyle = cc; c.lineWidth = 1.6; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(xb - 0.05 * 25 * mm, yb); c.lineTo(xb + 0.36 * 25 * mm, yb); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(xj, yb); c.lineTo(xj, yj); c.stroke(); c.beginPath(); c.arc(xj, yj, 3.4, 0, 7); c.fillStyle = cc; c.fill(); tags.push([`${red ? '+' : '−'}${Math.abs(s) < 1 ? '½' : Math.round(Math.abs(s) * 2) / 2} mm`, Math.min(xj + 9, x0 + (te - ts) * 25 * mm - 58), red ? Math.max(y + fs + 22, Math.min(yj, yb) - 12) : Math.min(y + h - 10, Math.max(yj, yb) + 14), cc]); }
  };
  grid.forEach((row, i) => row.forEach((L, j) => cell(L, j * cw, i * rh, rh, wide ? t0 + j * secs : t0 + j * secs, wide ? t0 + (j + 1) * secs : t0 + (j + 1) * secs)));
  if (strip) cell('II', 0, grid.length * rh, 0.86 * rh, t0, t0 + secs * cols);
  c.font = `800 ${Math.max(13, fs - 1)}px system-ui,sans-serif`; c.textBaseline = 'middle'; for (const [s, x, y, col] of tags) { const tw = c.measureText(s).width; c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.roundRect(x - 4, y - 10, tw + 8, 20, 5); c.fill(); c.fillStyle = col; c.fillText(s, x, y + 0.5); }
  c.fillStyle = 'rgba(251,241,236,.92)'; c.fillRect(0, H - foot, W, foot); c.fillStyle = '#4a4a54'; c.font = '600 13px system-ui,sans-serif'; c.fillText('25 mm/s · 10 mm/mV · 1 large box = 0.2 s', 8, H - foot / 2);
}
