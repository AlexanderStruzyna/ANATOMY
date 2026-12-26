// Whole-patient simulator: what a test step shows beyond one line. How to read the test, this patient's numbers as a
// table, and the pictures (scan.js) made from this patient's own body at this step.
import {xray, ct, us} from './scan.js?v=484';
import {film, limb, trunk, bodyReady} from './realpix.js?v=485';

const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
export const READ = {
  cxr: 'Read it in the same order every time: tubes and lines, the windpipe in the middle, both lung fields out to the edge, the width of the heart and the upper chest, both domes of the diaphragm, then every rib and collarbone. A film taken lying down hides up to a liter of blood as a faint haze and hides air at the front of the chest.',
  pxr: 'Follow the three rings: the pelvic brim and the two openings below it. A ring cannot break in one place, so one break means look for the second. A pubic joint wider than 2.5 cm means the ligaments at the back are torn as well, and that is where the bleeding is.',
  xr: 'Two views at right angles, with the joint above and the joint below. Look for the break, how far the ends have moved, whether the joint surface is involved, and air or dirt in the soft tissue of an open fracture.',
  ctpan: 'One pass from the top of the head to the hips after contrast in a vein. Read it by region: blood inside the skull, the spine, air or blood around the lungs, the outline of the aorta, then each solid organ for a tear, blood around it and contrast leaking out. A bright spot of contrast outside a vessel is bleeding that is happening now.',
  cthead: 'No contrast. Fresh blood is white. Check the midline, the fluid spaces around the brainstem, the size of the ventricles, the line between gray and white matter, then the bone on its own setting.',
  cthead2: 'Compared slice for slice with the first scan: is the blood thicker, has the midline moved further, are the fluid spaces smaller? Any of these changes the plan.',
  cta: 'Contrast timed for the arteries. A vessel that stops short or has a dark filling defect is blocked; contrast outside a vessel is bleeding.',
  fast: 'Four windows for free fluid, which is black: between the liver and right kidney, around the spleen, behind the bladder, and around the heart. Then the front of each lung: no sliding means air outside the lung. It needs about 200 mL to turn positive and cannot see behind the abdominal lining, where the kidneys and the pelvis bleed.',
  echo: 'Three questions answer most of shock at the bedside. Is the left ventricle squeezing? Is the right ventricle larger than it should be? Is the great vein full and fixed, or small and collapsing?',
  ecg: 'Rate, rhythm, then the shape: ST segments for a blocked artery, tall peaked T waves and wide beats for potassium, a long QT for drugs and low magnesium or calcium.',
  abg: 'The pH says which way the patient is pushed. The CO2 says whether the lungs are the cause or the rescue. The lactate and the base deficit measure how much tissue is short of oxygen: they fall when the resuscitation is working.',
  labs: 'The first hemoglobin in a bleeding patient is falsely reassuring: whole blood has been lost and nothing has diluted it yet. The trend, the clotting numbers and the lactate carry more information than any single value.',
  teg: 'A curve of how strong the clot becomes over time. A slow start means clotting factors (plasma), a weak clot means fibrinogen or platelets, and a clot that shrinks again means it is being dissolved (tranexamic acid).'
};
// [key in o, name, digits, unit, low, high]
const ROWS = {
  labs: [['hb', 'Hemoglobin', 1, 'g/dL', 12, 17], ['plt', 'Platelets', 0, 'thousand', 150, 400], ['inr', 'INR', 1, '', .8, 1.2], ['fib', 'Fibrinogen', 0, 'mg/dL', 200, 400], ['na', 'Sodium', 0, 'mEq/L', 135, 145], ['k', 'Potassium', 1, 'mEq/L', 3.5, 5], ['cr', 'Creatinine', 1, 'mg/dL', .6, 1.3], ['gluc', 'Glucose', 0, 'mg/dL', 70, 180], ['lact', 'Lactate', 1, 'mmol/L', 0, 2], ['ck', 'CK', 0, 'units/L', 0, 300]],
  abg: [['ph', 'pH', 2, '', 7.35, 7.45], ['paco2', 'PaCO2', 0, 'mmHg', 35, 45], ['pao2', 'PaO2', 0, 'mmHg', 80, 500], ['hco3', 'Bicarbonate', 0, 'mEq/L', 22, 26], ['be', 'Base excess', 0, 'mEq/L', -2, 2], ['lact', 'Lactate', 1, 'mmol/L', 0, 2], ['hb', 'Hemoglobin', 1, 'g/dL', 12, 17], ['k', 'Potassium', 1, 'mEq/L', 3.5, 5], ['ca', 'Ionized calcium', 2, 'mmol/L', 1.12, 1.32]]
};
export function table(id, o) {
  const R = ROWS[id]; if (!R) return '';
  return `<table class="labs"><tr><th>Test</th><th>This patient</th><th>Usual range</th></tr>${R.filter(r => typeof o[r[0]] === 'number' && isFinite(o[r[0]])).map(([k, n, d, u, lo, hi]) => { const v = o[k], f = v < lo ? 'lo' : v > hi ? 'hi' : ''; return `<tr class="${f}"><td>${n}</td><td><b>${d ? v.toFixed(d) : Math.round(v).toLocaleString('en-US')}</b> ${u}${f ? (f === 'lo' ? ' ↓' : ' ↑') : ''}</td><td>${hi >= 500 ? 'over ' + lo : (lo ? lo + ' to ' : 'under ') + hi}</td></tr>`; }).join('')}</table>`;
}
// volumes computed to the milliliter read as false precision: round them the way a report would
export const tidy = t => String(t).replace(/about \d{1,2} mL of blood/g, 'almost no blood left').replace(/\b(\d{1,2}),?(\d{3}) mL\b/g, (m, a, b) => { const v = +(a + b); return v >= 1000 ? (v / 1000).toFixed(1) + ' liters' : m; }).replace(/\b(\d{3}) mL\b/g, (m, a) => (+a >= 150 ? Math.round(+a / 50) * 50 : +a) + ' mL');

const HEADP = ['sdh', 'edh', 'ich', 'sah', 'tsah', 'contusion', 'dai', 'stroke'];
// the things in this patient worth a number on a picture
function marksOf(S, sc, s) {
  const out = [], seen = new Set();
  for (const x of sc.fx) {
    const p = s.probs.find(q => q.id === x.own), bleeding = p && (p.rate || 0) > 0 && !p.ctrl;
    if (x.k === 'les' && x.at) { const bone = x.on && x.on.includes('bone'), organ = x.on && x.on.includes('organ'); if (!bone && !organ) continue; const key = (x.own || '') + (bone ? 'b' : 'o'); if (seen.has(key)) continue; seen.add(key); out.push({at: x.at, n: x.n || '', own: x.own, frac: bone, bone, lac: organ && x.kind === 'blood', blush: bleeding}); }
    else if (['htx', 'hperit', 'tamp', 'ptx', 'sdh', 'edh', 'ich', 'sah', 'fx', 'pelvis', 'flail'].includes(x.k)) { let at = null; try { const v = S.point(x.id || x.k); if (v) at = [v.x, v.y, v.z]; } catch (e) { } if (at && x.n) out.push({at, n: tidy(x.n + (x.ml >= 50 ? ', about ' + Math.round(x.ml) + ' mL' : '')), own: x.own, coll: 1, bone: ['fx', 'pelvis', 'flail'].includes(x.k), frac: ['fx', 'flail'].includes(x.k), tol: 7}); }
  }
  return out;
}
const fig = (cv, cap, tag) => { const f = document.createElement('figure'); f.className = 'scan'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', cap); f.append(cv); const c = document.createElement('figcaption'); c.innerHTML = `<b>${esc(tag)}</b> ${esc(cap)}` + (cv.marks && cv.marks.length ? `<ol>${cv.marks.map(n => `<li>${esc(n)}</li>`).join('')}</ol>` : ''); f.append(c); return f; };
const TORSO = {x0: -24, x1: 24, y0: 68, y1: 168};
// Head CT on a real scan. The injury is painted at the size this patient has now. With two or more head injuries at once
// the cut through this patient's own 3D body is used instead, because the painted slice holds one finding at a time.
const headProbs = s => s.probs.filter(p => !p.gone && HEADP.includes(p.id));
const RS = () => window.RealScan, headReady = () => RS() && window.BRAINMR && window.BRAINMR.ready && window.SCANMARK;
function headReal(sc, s) {
  const L = headProbs(s), p = L[0]; if (L.length > 1 || !headReady()) return null;
  const fx = p && sc.fx.find(x => x.own === p.id && x.k === p.id), side = p && p.side || 'L', cv = document.createElement('canvas'), Z = .95; cv.width = cv.height = 560;
  const c = cv.getContext('2d'), SM = window.SCANMARK, ends = []; c.fillStyle = '#000'; c.fillRect(0, 0, 560, 560); c.save();
  if (p && /^(tsah|sah|stroke)$/.test(p.id)) {
    const r = window.BRAINMR.scan(p.id === 'stroke' ? {ty: 'isch', side: 'L', terr: 'MCA'} : {ty: 'sah', sah: 'cvx', side}, 'CT', p.id === 'stroke' ? Math.max(1, p.age / 60) : 3), k = 560 / 520, x = q => 280 + (q - 220) * k, y = q => q * k; c.imageSmoothingQuality = 'high'; c.drawImage(r.cv, x(0), 0, 440 * k, 560);
    const m = r.marks.find(m => m.k === 'core') || r.marks[0]; if (m) { if (m.paths) SM.outline(c, m.paths, x, y, {col: SM.COL.main, lw: 2}); ends.push([x(m.at[0]), y(m.at[1])]); }
  } else {
    const mm = !p ? 0 : p.id === 'sdh' ? 4 + p.ml / 9 : 4 + p.ml * .43, sh = fx && fx.shift || 0, q = !p ? {les: 'none'} : p.id === 'sdh' ? {les: 'sdh', side, th: mm / 11, shift: sh / 10} : p.id === 'edh' ? {les: 'edh', side, th: Math.min(1.9, mm / 19), shift: sh / 10} : p.id === 'contusion' ? {les: 'cont', side: 'L'} : p.id === 'dai' ? {les: 'dai'} : null; if (!q) return null;
    c.setTransform(Z, 0, 0, Z, 280 - 500 * Z, -14); const m = window.BRAINSLICE.draw(c, q, {g: 1, grow: 1, txk: 0, sh: sh * 4.6 * .73, hyd: 0}); if (!m) return null;
    if (m.ol) for (const [, l] of m.ol) SM.outline(c, l, m.U, m.V, {col: SM.COL.main, lw: 2.1});
    const sx = side === 'L' ? 1 : -1, T = (x, y) => [280 + (m.X(x) - 500) * Z, m.Y(y) * Z - 14]; if (p && /dh$/.test(p.id)) ends.push(T(sx * (206 - mm * 1.6), -10)); if (p && p.id === 'contusion') ends.push(T(146, -158)); 
  }
  c.restore(); cv.marks = [];
  for (const [x, y] of ends) { const sd = x < 280 ? -1 : 1, lx = x + sd * (Math.abs(x - 280) > 120 ? 70 : 190), ly = Math.max(30, y - 60); SM.arrow(c, Math.max(24, Math.min(536, lx)), ly, x, y, {lw: 2.6, head: 13}); c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(Math.max(24, Math.min(536, lx)), ly, 14, 0, 7); c.fill(); c.fillStyle = '#10151a'; c.font = '700 17px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(cv.marks.length + 1), Math.max(24, Math.min(536, lx)), ly + 1); cv.marks.push(tidy({sdh: 'Subdural hematoma', edh: 'Epidural hematoma', tsah: 'Blood in the subarachnoid space', sah: 'Blood in the subarachnoid space', stroke: 'Brain without blood flow', contusion: 'Bruised brain with small bleeds'}[p.id] + (/dh$/.test(p.id) ? ', about ' + Math.round(p.ml) + ' mL' : ''))); }
  SM.letter(c, 'R', 18, 280, 18); SM.letter(c, 'L', 542, 280, 18); return cv;
}
// build the pictures for a test step into host. Returns how many were made.
export function pictures(id, st, S, sc, host) {
  const s = st.s, M = marksOf(S, sc, s), xm = M.filter(m => m.bone || (m.coll && !/abdomen/i.test(m.n))), figs = [], probs = (st.res || []).map(r => r.p).filter(Boolean);
  const lvl = pid => { const m = M.find(m => m.own === pid); return m ? m.at : null; };
  const axial = (y, name, o) => { const head = y > 143, cv = ct(S, {axis: 'y', at: y, cx: 0, cz: head ? 9 : 9.5, half: head ? 11.5 : y > 136 ? 13 : 19}, M, o); figs.push(fig(cv, `Cut across the body ${name}, seen from the feet.`, o && o.plain ? 'CT, no contrast' : 'CT')); };
  const T = cv => cv.added ? ' Real scan, finding added.' : ' Real scan.', f0 = film(id, s, sc);
  if (f0) figs.push(fig(f0, (id === 'cxr' ? 'Front view, lying down.' : 'Front view.') + T(f0), id === 'cxr' ? 'Chest X-ray' : 'Pelvis X-ray'));
  else if (id === 'cxr') figs.push(fig(xray(S, {x0: -21, x1: 21, y0: 99, y1: 143}, xm), 'Front view, lying down.', 'Chest X-ray'));
  else if (id === 'pxr') figs.push(fig(xray(S, {x0: -21, x1: 21, y0: 66, y1: 102}, xm), 'Front view.', 'Pelvis X-ray'));
  else if (id === 'xr') { const done = [], own = [], bones = M.filter(m => m.bone && (m.at[1] < 96 || Math.abs(m.at[0]) > 14)); for (const m of bones) { if (own.includes(m.own)) continue; const rl = limb(m, s, sc); if (!rl) continue; own.push(m.own); done.push(m.at); figs.push(fig(rl, `Front view of the ${rl.side === 'R' ? 'right' : 'left'} ${/shin/.test(rl.marks[0]) ? 'lower leg' : 'thigh'}.` + T(rl), 'X-ray')); }
    for (const m of bones) { if (own.includes(m.own) || own.length && m.own === 'pelvis') continue; if (done.some(d => Math.abs(d[0] - m.at[0]) < 12 && Math.abs(d[1] - m.at[1]) < 20)) continue; done.push(m.at); if (done.length > 3) break; figs.push(fig(xray(S, {x0: m.at[0] - 12, x1: m.at[0] + 12, y0: m.at[1] - 21, y1: m.at[1] + 21}, xm), 'Front view of the injured limb.', 'X-ray')); } }
  else if (id === 'cthead' || id === 'cthead2') { const a = HEADP.map(lvl).find(Boolean), y = a ? Math.max(148, Math.min(161, a[1])) : 156, rl = headReal(sc, s); if (rl) figs.push(fig(rl, 'Axial slice, seen from the feet. ' + (headProbs(s).length ? 'Real scan, finding added.' : 'Real scan.'), 'CT, no contrast')); else axial(y, 'through the injury', {plain: 1}); if (!rl) axial(y >= 157 ? y - 5 : y + 4, y >= 157 ? 'lower, at the fluid spaces' : 'higher, toward the top of the head', {plain: 1}); const cv = ct(S, {axis: 'z', at: a ? Math.max(2, Math.min(16, a[2])) : 9, x0: -11.5, x1: 11.5, y0: 142, y1: 166}, M.map(m => ({...m, tol: 4})), {plain: 1}); figs.push(fig(cv, 'Cut from ear to ear through this patient’s own 3D body, seen from the front.', 'CT, no contrast')); }
  else if (id === 'ctpan' || id === 'cta') {
    // real slices first, one for each region that is hurt; the cut through the 3D body then maps them on this patient
    const rl = trunk(s, sc, id) || [], hd = headProbs(s), hr = hd.length && headReal(sc, s); if (hr) figs.push(fig(hr, 'Slice through the head, seen from the feet. Real scan, finding added.', 'CT, no contrast')); for (const [cv, cap] of rl) figs.push(fig(cv, cap.replace(/^(Slice through [^,.]*)/, '$1, seen from the feet') + T(cv), 'CT with contrast'));
    const z = (probs.map(lvl).find(a => a && a[1] < 143) || [0, 0, 9.5])[2]; figs.push(fig(ct(S, {axis: 'z', at: Math.max(4, Math.min(14, z)), ...TORSO}, M.map(m => ({...m, tol: 5}))), 'Cut from side to side through the whole trunk of this patient’s own 3D body, seen from the front.', 'CT with contrast'));
    const lv = []; for (const pid of [...probs, ...s.probs.filter(p => !p.gone).map(p => p.id)]) { const a = lvl(pid); if (rl.length && a && a[1] < 134 && a[1] > 66 && !s.probs.some(p => p.id === pid && /^(preg|abruption|ur)$/.test(p.id)) || hr && a && a[1] > 143) continue; if (!a || a[1] < 66 || lv.some(y => Math.abs(y - a[1]) < 4)) continue; lv.push(a[1]); if (lv.length >= 4) break; }
    for (const y of lv) axial(y, y > 143 ? 'through the head' : y > 136 ? 'through the neck' : y > 113 ? 'through the chest' : y > 92 ? 'through the upper abdomen' : y > 84 ? 'through the lower abdomen' : 'through the pelvis');
    if (!lv.length && !rl.length && !hr) axial(109, 'through the upper abdomen');
  }
  else if (id === 'fast' || id === 'echo') {
    const wins = id === 'fast' ? [['Right upper abdomen: liver and right kidney', {axis: 'z', at: 6.5, cx: -10.5, cy: 107, half: 11, rot: 1}], ['Left upper abdomen: spleen and left kidney', {axis: 'z', at: 6.5, cx: 10.5, cy: 109, half: 11, rot: -1}], ['Pelvis: just above the bladder', {axis: 'y', at: 85, cx: 0, cz: 8, half: 10}], ['Heart and the sac around it', {axis: 'y', at: 123, cx: 2, cz: 11, half: 10}]] : [['Heart, cut across', {axis: 'y', at: 123, cx: 2, cz: 11, half: 10}], ['Heart, cut front to back', {axis: 'z', at: 12, cx: 2, cy: 123, half: 10}]];
    for (const [name, w] of wins) { const cv = us(S, w), wet = cv.fluid > .012; figs.push(fig(cv, name + '. ' + (wet ? 'Black stripe of free fluid: this window is positive.' : ''), 'Ultrasound')); }
  }
  else if (id === 'ecg') figs.push(fig(ecgStrip(st.o), 'Lead II on top, chest lead V2 below. Small squares are 0.04 seconds.', 'ECG'));
  host.replaceChildren(...figs);
  // the real scans load on first use: draw again once they are here
  const need = []; if (/^ct/.test(id) && headProbs(s).length < 2 && (/^cthead/.test(id) || headProbs(s).length) && !headReady() && RS() && RS().loadHead) need.push(RS().loadHead()); if (/^(cxr|pxr|xr|ctpan|cta)$/.test(id) && !bodyReady() && RS() && RS().trunk) need.push(RS().load());
  if (need.length && !host._wait) { host._wait = 1; Promise.all(need).then(() => { host._wait = 0; if ((headReady() || bodyReady()) && host.isConnected && host.firstChild === figs[0]) pictures(id, st, S, sc, host); }).catch(() => { host._wait = 0; }); }
  return figs.length;
}
export const hasPictures = id => ['cxr', 'pxr', 'xr', 'cthead', 'cthead2', 'ctpan', 'cta', 'fast', 'echo', 'ecg'].includes(id);
// two leads, 6 seconds, drawn from this patient's rhythm, rate, potassium and temperature
const G = (x, m, s) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));
export function ecgStrip(o) {
  const W = 720, H = 300, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), r = String(o.rhythm || ''), sec = 6, px = W / sec, sm = px * .04;
  c.fillStyle = '#fff6f2'; c.fillRect(0, 0, W, H); for (let i = 0, x = 0; x < W; x += sm, i++) { c.strokeStyle = i % 5 ? 'rgba(230,120,110,.28)' : 'rgba(215,80,70,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let i = 0, y = 0; y < H; y += sm, i++) { c.strokeStyle = i % 5 ? 'rgba(230,120,110,.28)' : 'rgba(215,80,70,.6)'; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  const hr = Math.max(20, o.hr || 60), af = /fibrillation|^af$/.test(r), vt = /ventricular tachycardia/.test(r), chb = /heart block/.test(r), paced = /^paced/.test(r), sine = /sine wave/.test(r), wide = /wide/.test(r) || o.k > 6.3 || vt || chb || paced ? 2.4 : 1, peak = /peaked/.test(r) || o.k > 5.9 ? 2.3 : o.k < 3.2 ? .45 : 1, inf = /inferior ST elevation/.test(r), ant = /anterior ST elevation/.test(r), dep = /ST depression/.test(r), j = /Osborn/.test(r) ? .3 : 0, ect = /ectopic/.test(r);
  let seed = 11; const rn = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const beats = []; for (let t = .25; t < sec + 1;) { beats.push(t); t += 60 / hr * (af ? .68 + rn() * .64 : 1); }
  const lead = (t, k) => { if (sine) return .7 * Math.sin(t * hr / 60 * 6.283); let y = 0; const st = k ? (ant ? .3 : inf ? -.08 : dep ? -.2 : 0) : (inf ? .28 : ant ? .04 : dep ? -.15 : 0);
    if (af) y += .03 * Math.sin(t * 41) + .025 * Math.sin(t * 57); if (chb) for (let p = .1; p < sec + 1; p += .72) y += .1 * G(t, p, .028);
    beats.forEach((b, i) => { const d = t - b, per = 60 / hr, e = ect && i % 5 === 4; if (d < -.3 || d > per + .2) return; if (vt || e) { y += (k ? -1 : 1) * (.9 * G(d, .06, .05) - .55 * G(d, .2, .075)); return; } if (!af && !chb && !paced) y += .11 * G(d, -.16, .025); if (paced && Math.abs(d + .03) < .004) y += 1.1;
      y += (-.1 * G(d, -.028 * wide, .008 * wide) + (k ? .45 : 1) * G(d, 0, .011 * wide) - (k ? .9 : .25) * G(d, .028 * wide, .012 * wide)) * (paced && !k ? -1 : 1) + j * G(d, .06, .018) + st * (d > .03 && d < .24 ? Math.min(1, (d - .03) * 30) * Math.min(1, (.24 - d) * 12) : 0) + .22 * peak * G(d, .27, .045 / Math.sqrt(Math.max(1, peak))) + (o.k < 3.2 ? .08 * G(d, .42, .04) : 0); });
    return y; };
  [0, 1].forEach(k => { const y0 = H * (k ? .74 : .3), amp = H * .2; c.strokeStyle = '#111'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.beginPath(); for (let x = 0; x <= W; x++) { const y = y0 - amp * lead(x / px, k); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.fillStyle = '#333'; c.font = '600 15px system-ui,sans-serif'; c.fillText(k ? 'V2' : 'II', 8, y0 - amp * 1.05); });
  c.fillStyle = '#333'; c.font = '600 14px system-ui,sans-serif'; c.textAlign = 'right'; c.fillText(`${Math.round(hr)}/min · 25 mm/s`, W - 8, H - 8); return cv;
}
