// Whole-patient simulator: what a test step shows beyond one line. How to read the test, this patient's numbers as a
// table, and the pictures (scan.js) made from this patient's own body at this step.
import {xray, ct} from './scan.js?v=472';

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
// build the pictures for a test step into host. Returns how many were made.
export function pictures(id, st, S, sc, host) {
  const s = st.s, M = marksOf(S, sc, s), xm = M.filter(m => m.bone || (m.coll && !/abdomen/i.test(m.n))), figs = [], probs = (st.res || []).map(r => r.p).filter(Boolean);
  const lvl = pid => { const m = M.find(m => m.own === pid); return m ? m.at : null; };
  const axial = (y, name, o) => { const head = y > 143, cv = ct(S, {axis: 'y', at: y, cx: 0, cz: head ? 9 : 9.5, half: head ? 11.5 : y > 136 ? 13 : 19}, M, o); figs.push(fig(cv, `Cut across the body ${name}, seen from the feet.`, o && o.plain ? 'CT, no contrast' : 'CT')); };
  if (id === 'cxr') figs.push(fig(xray(S, {x0: -21, x1: 21, y0: 99, y1: 143}, xm), 'Front view, lying down.', 'Chest X-ray'));
  else if (id === 'pxr') figs.push(fig(xray(S, {x0: -21, x1: 21, y0: 66, y1: 102}, xm), 'Front view.', 'Pelvis X-ray'));
  else if (id === 'xr') { const done = []; for (const m of M.filter(m => m.bone && (m.at[1] < 96 || Math.abs(m.at[0]) > 14))) { if (done.some(d => Math.abs(d[0] - m.at[0]) < 12 && Math.abs(d[1] - m.at[1]) < 20)) continue; done.push(m.at); if (done.length > 3) break; figs.push(fig(xray(S, {x0: m.at[0] - 12, x1: m.at[0] + 12, y0: m.at[1] - 21, y1: m.at[1] + 21}, xm), 'Front view of the injured limb.', 'X-ray')); } }
  else if (id === 'cthead' || id === 'cthead2') { const a = HEADP.map(lvl).find(Boolean), y = a ? Math.max(148, Math.min(161, a[1])) : 156; axial(y, 'through the injury', {plain: 1}); axial(y >= 157 ? y - 5 : y + 4, y >= 157 ? 'lower, at the fluid spaces' : 'higher, toward the top of the head', {plain: 1}); const cv = ct(S, {axis: 'z', at: a ? Math.max(2, Math.min(16, a[2])) : 9, x0: -11.5, x1: 11.5, y0: 142, y1: 166}, M.map(m => ({...m, tol: 4})), {plain: 1}); figs.push(fig(cv, 'Cut from ear to ear, seen from the front.', 'CT, no contrast')); }
  else if (id === 'ctpan' || id === 'cta') {
    const z = (probs.map(lvl).find(a => a && a[1] < 143) || [0, 0, 9.5])[2]; figs.push(fig(ct(S, {axis: 'z', at: Math.max(4, Math.min(14, z)), ...TORSO}, M.map(m => ({...m, tol: 5}))), 'Cut from side to side through the whole trunk, seen from the front.', 'CT with contrast'));
    const lv = []; for (const pid of [...probs, ...s.probs.filter(p => !p.gone).map(p => p.id)]) { const a = lvl(pid); if (!a || a[1] < 66 || lv.some(y => Math.abs(y - a[1]) < 4)) continue; lv.push(a[1]); if (lv.length >= 4) break; }
    for (const y of lv) axial(y, y > 143 ? 'through the head' : y > 136 ? 'through the neck' : y > 113 ? 'through the chest' : y > 92 ? 'through the upper abdomen' : y > 84 ? 'through the lower abdomen' : 'through the pelvis');
    if (!lv.length) axial(109, 'through the upper abdomen');
  }
  host.replaceChildren(...figs); return figs.length;
}
export const hasPictures = id => ['cxr', 'pxr', 'xr', 'cthead', 'cthead2', 'ctpan', 'cta'].includes(id);
