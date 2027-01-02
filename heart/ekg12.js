// The 12 leads on paper, as large as the frame, for the EKG lessons (institution/live.js). Everything is drawn from the heart vector of the engine
// (rhythm.js), so each pattern of the simulator has its own 12 leads, and the leads always fit each other.
// ref: a case of this simulator ("antstemi") or "r_" and a rhythm of the EKG section ("r_vt"), then words joined by "-":
//   inf sep ant lat avr rv back   these leads are lit in the color of their wall (rv: V4R, back: V7 to V9, recorded instead of V4 or V4 to V6)
//   II V1 aVL …                   single leads are lit
//   st                            how far each ST segment is off the line, in mm
//   tq                            the height of the T wave and the size of the QRS of each lit lead in mm, and the one divided by the other
//   big                           one beat of the first lit lead, enlarged, with its epsilon wave named
//   qt                            together with big: the flat ST segment and the whole QT interval of this beat, measured in seconds
// "lvaneur~after": the patient of this case after the first treatment that the case names
import {Engine, EXTRA, RHYTHMS, LEADS, ST_SETS, leadOf} from './rhythm.js?v=1224';
import {SCEN} from './scen.js?v=1287';
import {BY} from './ekgrhythms.js?v=1224';

const D2R = Math.PI / 180, unit = a => { const n = Math.hypot(...a); return a.map(x => x / n); };
// leads that are not part of the standard twelve: direction in the horizontal plane (degrees from the patient's left), tilt, gain
const MORE = Object.fromEntries(Object.entries({V4R:[150, -0.1, 0.9], V7:[-15, -0.12, 0.85], V8:[-38, -0.12, 0.75], V9:[-60, -0.12, 0.65]}).map(([k, [a, e, g]]) => [k, {u:unit([Math.cos(a * D2R), e, Math.sin(a * D2R)]), g}]));
export const WALL = {inf:['Bottom wall', '#d9730d', ['II', 'III', 'aVF']], sep:['Septum', '#1f7fd1', ['V1', 'V2']], ant:['Front wall', '#8a4fd6', ['V3', 'V4']], lat:['Side wall', '#1b9a59', ['I', 'aVL', 'V5', 'V6']], avr:['Looks into the heart', '#5f6b76', ['aVR']], rv:['Right ventricle', '#c23b6b', ['V4R']], back:['Back wall', '#0f8f9c', ['V7', 'V8', 'V9']]};
const wallOf = L => Object.keys(WALL).find(k => WALL[k][2].includes(L));

// What an old heart attack leaves in the leads once the rhythm is normal again, as vectors on top of the engine: the dead front wall pulls no R wave toward V1 to V4 (r),
// the T wave stays flat (t), and a part of the lifted ST segment never goes away (st: share of the first day).
// arvc: the right wall full of fat and scar recovers late, so the T waves over it turn over (t), and its last strands are reached so late that they leave a small notch
// of their own behind the QRS, the epsilon wave (e).
// mrpap: four days after an attack of the lower wall that was opened late: a deep Q wave and a T wave that has turned over in II, III and aVF, with about 1 mm of the lifted line left (now: it is there from the first moment, not only after treatment).
// htnnew: a wall that has begun to thicken: R waves of about 2 cm in V4 and V5, at the upper limit of normal (q: the moment and the width of the added R wave).
// cases whose ST segment differs from the usual one of their artery: 4 mm in V2 (antstemi), 1.5 mm in V4R and 1 mm in V1 (infstemi, with the right ventricle), a line that sinks by 1 to 2 mm in I, II and V4 to V6 (nstemi), 2 to 3 mm left on day four (rupture), 1.5 mm in V2 to V4 behind a split artery (scad), the old left bundle branch block of the farmer, with 2 mm in I, aVL and V6 (sgarb), a line that sinks by about 1 mm in I, II and V4 to V6 when the blood is too thin (type2mi), a flat line 2 mm low in V4 to V6 on the treadmill (stableangina), about 3 mm in V2 to V4 above a closed stent (stentthromb), a line that sinks by 1 to 2 mm in I, II, aVF and V3 to V6 and rises by 1.5 mm in aVR (lmain), a line that sinks by 1.5 to 2 mm in I, II and V4 to V6 and rises by 1.4 mm in aVR after a run (aaoca), a rise of about 1.5 mm in V2 to V4 (cocaine), and the back wall, seen best in V7 to V9 and upside down in V1 to V3 (latstemi)
const OWNST = {takotsubo:{v:[0.13, -0.05, 0.125], m:1}, antstemi:{m:0.265}, infstemi:{v:[-0.11, -0.283, 0.1], m:1}, nstemi:{v:[-0.17, 0.11, -0.04], m:1}, latstemi:{v:[0.48, 0.0, -0.845], m:0.15}, rupture:{m:0.1}, sgarb:{v:[0.415, 0.051, -0.043], m:1}, scad:{m:0.1}, type2mi:{v:[-0.196, 0.144, -0.05], m:1}, stableangina:{v:[-0.21, 0.16, -0.045], m:1}, stentthromb:{v:[0.01, 0.03, 0.125], m:1}, mrpap:{m:0.12}, lmain:{v:[-0.2, 0.18, -0.1], m:1}, aaoca:{v:[ -0.21, 0.14, -0.08], m:1}, cocaine:{m:0.065}};
const OLD = {lvaneur:{low:1, r:[-0.6, 0.08, -0.88], t:[-0.32, 0.02, -0.17], st:0.36}, arvc:{r:[0, 0, 0], t:[0.13, 0, -0.43], e:[-0.05, 0, 0.08]}, mrpap:{now:1, r:[0.25, 1.0, 0], t:[0.1, 0.62, 0.02], st:0.12}, htnnew:{now:1, r:[0.38, -0.2, 1.15], q:[0.046, 0.0115], t:[0, 0, 0]}};
const hump = (x, c, w) => Math.exp(-((x - c) * (x - c)) / (2 * w * w));
const scar = (E, t, L) => { const o = E.old; if (!o) return 0; let v = 0; for (const b of E.beats) { if (b.q == null) continue; const x = t - b.q; if (x < -0.05 || x > 0.6) continue; const q = o.q ? hump(x, o.q[0], o.q[1]) : hump(x, 0.031, 0.014), w = hump(x, E.oldT, 0.055); const n = o.e ? hump(x, 0.113, 0.0055) - 0.35 * hump(x, 0.127, 0.005) : 0; v += leadOf([0, 1, 2].map(i => o.r[i] * q + o.t[i] * w + (o.e ? o.e[i] * n : 0)), L); } return v; };

const made = new Map();
/** The engine that runs a case or a rhythm, a few seconds in. */
export function engineOf(id) {
  if (made.has(id)) return made.get(id); const E = new Engine(); E.t = 20;
  if (id.startsWith('r_')) { const x = BY[id.slice(2)]; if (!x) throw Error('no rhythm ' + id); const [s, d] = x.bp || [118, 72]; E.setVitals({hr:x.hr, sbp:s, dbp:d}); E.set({rhythm:x.r, hr:x.hr, mods:x.m || {}, st:{}, prefill:true}); }
  else if (id.endsWith('~after')) { const k = id.slice(0, -6), c = SCEN.find(s => s.id === k); if (!c) throw Error('no case ' + id); const a = c.tx[0].set, o = OLD[k], st = c.st && o ? Object.assign({}, ST_SETS[c.st], {m:ST_SETS[c.st].m * o.st}) : {};
    E.setVitals(Object.assign({}, c.vit, a.vit)); E.set({rhythm:a.rhythm || c.rhythm, hr:a.hr || c.hr, st, mods:o ? {} : Object.assign({}, a.mods || c.mods || {}), prefill:true}); E.old = o; E.oldT = 0.78 * Math.min(0.48, 0.4 * Math.sqrt(60 / (a.hr || 75))); }
  else { const c = SCEN.find(s => s.id === id); if (!c) throw Error('no case ' + id); E.setVitals(Object.assign({}, c.vit)); E.set({rhythm:c.rhythm, hr:c.hr ?? (EXTRA[c.rhythm] || RHYTHMS[c.rhythm]).hr, st:c.st ? Object.assign({}, ST_SETS[c.st], OWNST[id]) : {}, mods:Object.assign({}, c.mods || {}), prefill:true}); const o = OLD[id]; if (o && o.now) { E.old = o; E.oldT = 0.78 * Math.min(0.48, 0.4 * Math.sqrt(60 / (c.hr || 75))); } }
  for (let i = 0; i < 700; i++) E.step(0.02); made.set(id, E); return E;
}
const volt = (E, t, L) => { const m = MORE[L]; if (!m) return E.ecg(t, L) + scar(E, t, L); const D = E.dip(t); return m.g * (m.u[0] * D[0] + m.u[1] * D[1] + m.u[2] * D[2]); };
/** How far the ST segment of a beat is off the line before the QRS, in mm (10 mm = 1 mV), measured 60 ms after the end of the QRS. */
const stOf = (E, b, L) => { const j = b.q + (b.wide ? 0.17 : E.mods.lbbb || E.mods.rbbb ? 0.15 : 0.1); return 10 * (volt(E, j + 0.04, L) - volt(E, b.q - 0.035, L)); };

/** The T wave (height over the line before the QRS) and the QRS (highest to lowest point) of a beat, in mm. */
export const tqOf = (E, b, L) => { const y0 = volt(E, b.q - 0.035, L); let hi = y0, lo = y0, tx = 0, ty = -9, qx = 0; for (let x = -0.02; x <= 0.085; x += 0.0025) { const v = volt(E, b.q + x, L); if (v > hi) hi = v; if (v < lo) { lo = v; qx = x; } } for (let x = 0.2; x <= 0.44; x += 0.005) { const v = volt(E, b.q + x, L); if (v > ty) { ty = v; tx = x; } } return {t:10 * (ty - y0), q:10 * (hi - lo), tx, ty, y0, hi, lo, qx}; };

let box = null, cv = null, at = '', from = 0;
/** A picture name in its parts: the case (its id may hold a hyphen, as in brady-drugs) and the words. */
const partsOf = ref => { const a = ref.split('-'), two = a.slice(0, 2).join('-'); const id = two.split('~')[0]; return id.includes('-') && SCEN.some(s => s.id === id) ? [two, ...a.slice(2)] : a; };
/** Shows the leads over the heart, or takes them away (null). */
export function twelve(ref, host) {
  if (!ref) { at = ''; document.body.classList.remove('ek12'); return; }
  if (!box) { box = document.createElement('div'); box.id = 'ek12'; cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); box.append(cv); host.append(box); new ResizeObserver(() => at && draw(1)).observe(box); }
  document.body.classList.add('ek12'); if (ref === at) return; at = ref; const [id] = partsOf(ref);
  cv.setAttribute('aria-label', '12-lead EKG: ' + (id.startsWith('r_') ? BY[id.slice(2)].name : SCEN.find(s => s.id === id.split('~')[0]).title)); engineOf(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; from = performance.now(); const me = ref, go = () => { if (at !== me) return; const k = still ? 1 : Math.min(1, (performance.now() - from) / 1500); draw(k); if (k < 1) requestAnimationFrame(go); }; go();
}
export const twelveAt = () => at;

function draw(k) {
  const r = box.getBoundingClientRect(), W = r.width, H = r.height, dpr = Math.min(devicePixelRatio || 1, 2); if (W < 60 || H < 60) return;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const [id, ...w] = partsOf(at), E = engineOf(id), rv = w.includes('rv'), back = w.includes('back'), lit = new Set(w.flatMap(x => WALL[x]?.[2] || (LEADS.includes(x) || MORE[x] ? [x] : []))), wide = W > 620, low = H < 300;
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
    const low = E.old?.low && /^V[1-4]$/.test(L), y0 = y + h * (low ? 0.32 : /^(aVR|V1|V2)$/.test(L) ? 0.42 : 0.6), col = WALL[wallOf(L)]?.[1] || '#5f6b76', on = lit.has(L), X = Math.max(x0, Math.min(x0 + (te - ts) * 25 * mm, k * W));
    if (on) { c.fillStyle = col + '24'; c.fillRect(x0 + 2, y + 2, (te - ts) * 25 * mm - 4, h - 4); c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(x0 + 2, y + 2, (te - ts) * 25 * mm - 4, h - 4); }
    if (X > x0) trace(L, x0, y0, ts, te, X);
    c.font = `800 ${fs}px system-ui,sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle'; const tw = c.measureText(L).width; c.fillStyle = on ? col : 'rgba(251,241,236,.88)'; c.beginPath(); c.roundRect(x0 + 6, y + 6, tw + 12, fs + 7, 6); c.fill(); c.fillStyle = on ? '#fff' : '#2b2b33'; c.fillText(L, x0 + 12, y + 6 + (fs + 7) / 2 + 0.5);
    if (w.includes('tq') && k >= 1 && on) { const b = beats.find(b => b.q > ts + 0.12 && b.q + 0.45 < te) || beats.find(b => b.q > ts + 0.05 && b.q + 0.3 < te); if (!b) return; const m = tqOf(E, b, L), X = t => x0 + (t - ts) * 25 * mm, Y = v => y0 - v * mv, T = Math.round(m.t), Q = Math.round(m.q);
      c.lineWidth = 2; for (const [x, a, z, cc] of [[X(b.q - 0.05), m.hi, m.lo, '#1457b8'], [X(b.q + m.tx), m.y0, m.ty, '#c8102e']]) { c.strokeStyle = cc; c.beginPath(); c.moveTo(x, Y(a)); c.lineTo(x, Y(z)); for (const y of [Y(a), Y(z)]) { c.moveTo(x - 4, y); c.lineTo(x + 4, y); } c.stroke(); }
      const flat = h < 90, s = flat ? `${T} ÷ ${Q} = ${(T / Q).toFixed(2)}` : `T ${T} ÷ QRS ${Q} = ${(T / Q).toFixed(2)}`; c.font = `800 ${Math.max(13, fs - 1)}px system-ui,sans-serif`; tags.push([s, flat ? Math.min(X(b.q + 0.06) + 6, x0 + cw - 12 - c.measureText(s).width) : x0 + 12, y + h - 14, '#2b2b33']); return; }
    if (w.includes('st') && k >= 1 && (!lit.size || on)) { const b = beats.find(b => b.q > ts + 0.12 && b.q + 0.45 < te) || beats.find(b => b.q > ts + 0.05 && b.q + 0.2 < te); if (!b) return; const s = stOf(E, b, L); if (Math.abs(s) < 0.6) return;
      const xb = x0 + (b.q - ts) * 25 * mm, yb = y0 - volt(E, b.q - 0.035, L) * mv, xj = xb + 0.14 * 25 * mm, yj = yb - s / 10 * mv, red = s > 0, cc = red ? '#c8102e' : '#1457b8'; c.strokeStyle = cc; c.lineWidth = 1.6; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(xb - 0.05 * 25 * mm, yb); c.lineTo(xb + 0.36 * 25 * mm, yb); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(xj, yb); c.lineTo(xj, yj); c.stroke(); c.beginPath(); c.arc(xj, yj, 3.4, 0, 7); c.fillStyle = cc; c.fill(); tags.push([`${red ? '+' : '−'}${Math.abs(s) < 1 ? '½' : Math.round(Math.abs(s) * 2) / 2} mm`, Math.min(xj + 9, x0 + (te - ts) * 25 * mm - 58), red ? Math.max(y + fs + 22, Math.min(yj, yb) - 12) : Math.min(y + h - 10, Math.max(yj, yb) + 14), cc]); }
  };
  grid.forEach((row, i) => row.forEach((L, j) => cell(L, j * cw, i * rh, rh, wide ? t0 + j * secs : t0 + j * secs, wide ? t0 + (j + 1) * secs : t0 + (j + 1) * secs)));
  if (strip) cell('II', 0, grid.length * rh, 0.86 * rh, t0, t0 + secs * cols);
  c.font = `800 ${Math.max(13, fs - 1)}px system-ui,sans-serif`; c.textBaseline = 'middle'; for (const [s, x, y, col] of tags) { const tw = c.measureText(s).width; c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.roundRect(x - 4, y - 10, tw + 8, 20, 5); c.fill(); c.fillStyle = col; c.fillText(s, x, y + 0.5); }
  if (w.includes('big') && lit.size) enlarge([...lit][0]);
  c.fillStyle = 'rgba(251,241,236,.92)'; c.fillRect(0, H - foot, W, foot); c.fillStyle = '#4a4a54'; c.font = '600 13px system-ui,sans-serif'; c.fillText('25 mm/s · 10 mm/mV · 1 large box = 0.2 s', 8, H - foot / 2);

  // one beat as under a magnifying glass, on its own piece of paper over the lower part of the sheet
  function enlarge(L) {
    const bw = Math.min(W - 16, wide ? W * 0.62 : W), bh = Math.min(H * 0.56, 330), x0 = 8, y0 = H - foot - bh - 8, qt = w.includes('qt'), m = Math.min(bw / (qt ? 17 : 18), bh / (qt ? 15.5 : 17)), b = beats.find(b => b.q > t0 + 0.4) || beats[0]; if (!b) return;
    const from = b.q - 0.2, X = t => x0 + (t - from) * 25 * m, Y = v => y0 + m * (qt ? 9.4 : 4.2) - v * m * 10, end = from + bw / (25 * m) * Math.min(1, Math.max(0, k * 2 - 1)), col = WALL[wallOf(L)]?.[1] || '#5f6b76';
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 14; c.fillStyle = '#fbf1ec'; c.beginPath(); c.roundRect(x0, y0, bw, bh, 8); c.fill(); c.shadowBlur = 0; c.clip();
    for (const [s, cc, lw] of [[1, 'rgba(226,120,108,.3)', 0.8], [5, 'rgba(214,84,74,.55)', 1.3]]) { c.strokeStyle = cc; c.lineWidth = lw; c.beginPath(); for (let x = x0; x <= x0 + bw; x += m * s) { c.moveTo(x, y0); c.lineTo(x, y0 + bh); } for (let y = y0; y <= y0 + bh; y += m * s) { c.moveTo(x0, y); c.lineTo(x0 + bw, y); } c.stroke(); }
    c.strokeStyle = '#17171d'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); for (let t = from; t <= end; t += 0.0015) t === from ? c.moveTo(X(t), Y(volt(E, t, L))) : c.lineTo(X(t), Y(volt(E, t, L))); c.stroke(); c.restore();
    c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x0, y0, bw, bh, 8); c.stroke(); const f = Math.max(13, Math.min(16, m * 0.95)); c.font = `800 ${f}px system-ui,sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle';
    const tag = (s, x, y, cc) => { const tw = c.measureText(s).width; x = Math.min(x, x0 + bw - tw - 16); c.fillStyle = cc; c.beginPath(); c.roundRect(x, y - f * 0.75, tw + 12, f * 1.5, 6); c.fill(); c.fillStyle = '#fff'; c.fillText(s, x + 6, y + 0.5); };
    tag(`${L}, enlarged`, x0 + bw, qt ? y0 + f + 2 : y0 + bh - f - 4, col);
    if (qt && k >= 1) {   // the T wave is as wide as it is drawn in rhythm.js: 0.106 s on either side of its peak
      let tx = 0.2; for (let x = 0.2; x < 0.5; x += 0.001) if (volt(E, b.q + x, L) > volt(E, b.q + tx, L)) tx = x; const bars = [['ST', 0.09, tx - 0.106, 1.5, '#c8102e'], ['QT', 0, tx + 0.106, 3.9, '#1457b8']], y = Y(volt(E, b.q - 0.035, L));
      for (const [n, a, z, d, cc] of bars) { const xa = X(b.q + a), xz = X(b.q + z), yb = y + d * m; c.strokeStyle = cc; c.lineWidth = 1.2; c.setLineDash([4, 4]); c.beginPath(); for (const x of [xa, xz]) { c.moveTo(x, y - m * 0.5); c.lineTo(x, yb); } c.stroke(); c.setLineDash([]); c.lineWidth = 3; c.beginPath(); c.moveTo(xa, yb); c.lineTo(xz, yb); for (const x of [xa, xz]) { c.moveTo(x, yb - 5); c.lineTo(x, yb + 5); } c.stroke(); tag(`${n} ${(z - a).toFixed(2)} s`, xz + 8, yb, cc); }
      return;
    }
    if (k < 1 || !E.old?.e) return;
    const xe = X(b.q + 0.113), ye = Y(volt(E, b.q + 0.113, L)), xt = X(b.q + 0.27), yt = Y(volt(E, b.q + 0.27, L)); c.strokeStyle = '#c8102e'; c.fillStyle = '#c8102e'; c.lineWidth = 2; c.beginPath(); c.moveTo(xe + m * 1.9, y0 + f * 1.3); c.lineTo(xe + m * 0.35, ye - m * 0.55); c.stroke(); c.beginPath(); c.arc(xe, ye - m * 0.1, m * 0.62, 0, 7); c.stroke();
    tag('Epsilon wave', xe + m * 1.6, y0 + f * 1.2, '#c8102e'); tag('T wave, upside down', xt + m * 1.2, yt + m * 1.1, '#2b2b33');
  }
}
