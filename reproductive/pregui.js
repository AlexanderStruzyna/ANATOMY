// Cycle & pregnancy tab extras: mother's position (aortocaval compression), blood-flow view, and the body changes of
// pregnancy at the chosen week, each with a button that shows the change on the model.
import * as C from './core.js?v=170';
import {POS, setPos, setFlow, physio, pregVitals, compression} from './preg2.js?v=170';
const {S} = C;
const $ = s => document.querySelector(s);
const NORMAL = {hr:78, sbp:118, dbp:72, spo2:98, rr:16, t:37.0};
let UI = null;

const sgn = x => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x);
function rows(w) {
  const f = physio(w), FH = C.fundalHeight(w);
  const lvl = w < 12 ? 'still inside the pelvis' : w < 16 ? 'just above the symphysis' : w < 20 ? 'between the symphysis and the umbilicus' : w < 22 ? 'at the umbilicus' : w < 36 ? 'between the umbilicus and the xiphoid' : 'near the xiphoid';
  return [
    ['uterus', 'Uterus', `Fundus ≈ ${FH.toFixed(0)} cm above the symphysis, ${lvl}. Weight ~70 g → ~1,100 g at term; capacity ~10 mL → ~5 L. Uterine blood flow ~50 → 500–700 mL/min.`, 'belly'],
    ['vessels', 'IVC and aorta', w < 20 ? 'Not compressed yet in most women: the uterus is still small.' : `Lying flat, the uterus presses the IVC against the spine (venous return and cardiac output fall up to ~25–30% near term) and partly compresses the aorta. Tilt left to lift it off.`, 'vessels'],
    ['heart', 'Heart and circulation', `Cardiac output ${sgn(Math.round(f.co))}% (peaks ~28–32 wk), heart rate ${sgn(f.hr)}/min, stroke volume ${sgn(f.sv)}%, SVR ${sgn(f.svr)}%, diastolic BP ${sgn(f.dbp)} mmHg (lowest mid-pregnancy, back to baseline by term). The heart is pushed up and rotated left as the diaphragm rises (left axis shift on ECG, louder S1, a soft systolic flow murmur is normal).`, null],
    ['blood', 'Blood', `Plasma volume ${sgn(f.pv)}%, red cell mass ${sgn(f.rbc)}%: dilutional "anaemia" (normal Hb ≥ 11 g/dL in the 1st and 3rd trimesters, ≥ 10.5 in the 2nd). WBC up to ~15,000. Fibrinogen and factors VII, VIII, X rise, protein S falls: VTE risk ~4–5× (highest postpartum).`, null],
    ['lungs', 'Breathing', `Minute ventilation ${sgn(f.mv)}% (progesterone drives deeper breaths): PaCO₂ 28–32 mmHg with compensated respiratory alkalosis (HCO₃⁻ ~18–21). Diaphragm up ~${f.diaph} cm, ribs flare out; FRC ${sgn(f.frc)}%, so she desaturates fast when apnoeic. Upper airway oedema: smaller tube for intubation.`, null],
    ['kidney', 'Kidneys and ureters', `GFR and renal plasma flow ${sgn(f.gfr)}%: creatinine 0.4–0.8 mg/dL is normal (1.0 is already high). Ureters dilate above the pelvic brim, right more than left (physiological hydronephrosis in up to ~90% by the third trimester); kidneys grow ~1 cm. Glycosuria can be normal.`, 'kidney'],
    ['bladder', 'Bladder', 'Pressed by the uterus early (frequency in the 1st trimester) and by the engaged head late (frequency, stress leakage). Progesterone relaxes the detrusor and ureters, so UTIs climb into the kidneys more easily (screen and treat asymptomatic bacteriuria).', 'bladder'],
    ['bowel', 'Bowel and appendix', `Small bowel and colon are pushed up and out to the flanks. The appendix rises ${w < 16 ? 'little so far' : w < 28 ? 'above the iliac crest' : 'toward the right flank and liver'}, so appendicitis pain sits higher. Progesterone slows transit (constipation) and relaxes the lower oesophageal sphincter (reflux, aspiration risk).`, 'bowel'],
    ['breast', 'Breasts', 'Ducts grow under oestrogen, lobules under progesterone, with prolactin and placental lactogen; colostrum from ~16 weeks. Milk "comes in" 2–4 days after the placenta is delivered and progesterone falls.', 'breast'],
  ];
}
function show(k) {
  const pg = C.pregGroup(); const ids = {vessels:['FMA10951', 'FMA3784', 'FMA21387', 'FMA21388'], kidney:['FMA7204', 'FMA7205', 'FMA15571', 'FMA15572'], bladder:['bladder_f'], bowel:['FMA7208', 'FMA7207', 'FMA14543nsn', 'FMA14542'], breast:['breast_L', 'breast_R']}[k];
  if (k === 'uterus' || !ids) { C.view('belly'); return; }
  if (k === 'bowel') { S.layer.bowel = true; C.applyLayers(); }
  if (k === 'vessels' || k === 'kidney') { S.layer.vessels = true; S.layer.urinary = true; C.applyLayers(); }
  const objs = ids.map(i => S.byId[i]?.mesh).filter(Boolean);
  C.frameObjs(objs.concat(k === 'breast' ? [] : [pg.wall]), k === 'breast' ? 'breast' : k === 'vessels' ? 'side' : 'front', 18);
  C.glow(objs);
}
function note() {
  const el = $('#pgxnote'); if (!el) return; const P = S.preg, c = compression();
  if (!P || P.pp) { el.textContent = 'Turn on Pregnant above to see how the uterus presses on the great vessels.'; el.className = 'note'; return; }
  const w = P.week, pos = POS[S.pos];
  if (w < 20) el.innerHTML = `<b>${w} weeks, ${pos.n.toLowerCase()}:</b> the uterus is still too small to press on the IVC or aorta. Compression matters from about 20 weeks (fundus at the umbilicus).`;
  else if (c > 0.5) el.innerHTML = `<b>${w} weeks, lying flat:</b> the uterus squashes the IVC flat against the lumbar spine (watch the blue flow slow and detour up the paravertebral and azygos veins) and narrows the aorta. Preload falls, cardiac output drops up to ~25–30% near term, HR rises; most compensate by vasoconstriction, but ~8–10% become hypotensive (supine hypotensive syndrome: pallor, sweating, nausea, faintness). Placental perfusion falls too: the fetal heart can decelerate. <b>Fix:</b> tilt her left or push the uterus left.`;
  else if (c > 0.1) el.innerHTML = `<b>${w} weeks, ${pos.n.toLowerCase()}:</b> the uterus falls to the left and comes partly off the IVC. ${S.pos === 'lud' ? 'Manual displacement (up and to the left, from her right side) is preferred during CPR because the chest stays flat for compressions.' : 'A 15–30° wedge under the right hip helps but only partly relieves the IVC; full left lateral is best when she is not being resuscitated.'}`;
  else el.innerHTML = `<b>${w} weeks, ${pos.n.toLowerCase()}:</b> the uterus lies off the IVC and aorta: full venous return and cardiac output.`;
  el.className = 'note' + (c > 0.5 && w >= 20 ? ' bad' : c <= 0.1 ? ' ok' : '');
}
function table() {
  const el = $('#pgxtab'); if (!el) return; const P = S.preg;
  if (!P || P.pp) { el.innerHTML = ''; return; }
  el.innerHTML = `<h3>Body changes at ${P.week} weeks</h3>` + rows(P.week).map(([k, n, t, s]) => `<div class="dev"><h4>${n}${s ? `<button class="btn sm" data-pgs="${s}">👁 Show</button>` : ''}</h4><p>${t}</p></div>`).join('');
  el.querySelectorAll('[data-pgs]').forEach(b => b.onclick = () => show(b.dataset.pgs));
}
function vitals() {
  if (!UI || UI.caseId) return; const P = S.preg;
  if (!P || P.pp) { UI.vit = {...NORMAL}; return; }
  const v = pregVitals(P.week), c = compression() * (P.week >= 20 ? 1 : 0);
  UI.vit = {...v, sbp:Math.round(v.sbp - 12 * c), dbp:Math.round(v.dbp - 6 * c), hr:Math.round(v.hr + 10 * c)};
}
C.on('pregfx', () => { note(); table(); vitals(); cs(); });

export function render(host, ui) {
  UI = ui; if (!host) return;
  host.innerHTML = `<h3>Mother's position</h3><div class="seg" style="flex-wrap:wrap">${Object.entries(POS).map(([k, p]) => `<button class="btn sm" data-pos="${k}" aria-pressed="${S.pos === k}" title="${p.n}" style="flex:1 1 40%;white-space:normal">${p.s}</button>`).join('')}</div>
    <label class="chk"><input type="checkbox" id="pgflow" ${S.flow ? 'checked' : ''}> 🩸 Show blood flow in the aorta and IVC</label>
    <canvas id="pgxcs" class="hormone" style="height:210px" aria-label="Cross-section at L4 showing the uterus, IVC and aorta"></canvas><div class="note" id="pgxnote"></div><div id="pgxtab"></div>`;
  host.querySelectorAll('[data-pos]').forEach(b => b.onclick = () => { host.querySelectorAll('[data-pos]').forEach(x => x.setAttribute('aria-pressed', x === b)); setPos(b.dataset.pos); });
  $('#pgflow').onchange = e => { setFlow(e.target.checked); if (e.target.checked) { S.layer.vessels = true; C.applyLayers(); show('vessels'); } };
  note(); table(); requestAnimationFrame(cs);
}

// cross-section at L4 seen from the feet (radiological convention: her right on the viewer's left)
function cs() {
  const cv = $('#pgxcs'); if (!cv || !cv.clientWidth) return; const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio); cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#0b1014'; g.fillRect(0, 0, W, H);
  const P = S.preg, w = P && !P.pp ? P.week : 0, c = compression(), grow = Math.max(0, Math.min(1, (w - 12) / 24));
  const rot = {supine:0, tilt:0.33, lud:0, left:1.2}[S.pos] * (w ? 1 : 0), shift = {supine:0, tilt:10, lud:22, left:16}[S.pos] * grow;
  const sc = Math.min(W / 380, (H - 44) / 250), cx = W / 2, cy = 40 + 165 * sc;
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc);
  const ell = (x, y, rx, ry, fill, stroke) => { g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, 6.283); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); } };
  // body outline and back muscles
  ell(0, 10 - 55 * grow, 150 + 20 * grow, 82 + 62 * grow, '#2a1e1c', '#5a4038');
  ell(-62, 62, 42, 24, '#6a2a26'); ell(62, 62, 42, 24, '#6a2a26');
  ell(-40, 20, 20, 15, '#8a3a32'); ell(40, 20, 20, 15, '#8a3a32');   // psoas
  ell(0, 28, 30, 24, '#e6dcc6', '#b8ab90'); g.fillStyle = '#e6dcc6'; g.fillRect(-5, 48, 10, 30);   // vertebral body + spinous process
  const ivr = 13 * (1 + 0.45 * c), ivy = 10 * (1 - 0.78 * c), aor = 10.5, aoy = 10.5 * (1 - 0.28 * c);
  ell(-20, -6 + (10 - ivy) * 0.9, ivr, ivy, '#3d5fd0', '#8aa6ff');   // IVC on her right
  ell(17, -7 + (10.5 - aoy) * 0.9, aor, aoy, '#d0302a', '#ff8a7a');   // aorta on her left
  if (w >= 10) { const ury = 18 + 52 * grow, urx = 30 + 80 * grow, uy = -8 - ury - 1 + (S.pos === 'supine' ? 3 * grow : -4 * grow);
    ell(shift, uy, urx, ury, '#c4646f', '#f0a0aa');
    if (w >= 14) ell(shift + 4, uy + 4, urx * 0.62, ury * 0.6, '#e8b9a0');   // fetus
    if (S.pos === 'lud') { g.fillStyle = '#ffd166'; g.font = 'bold 22px system-ui'; g.textAlign = 'center'; g.fillText('✋→', shift - urx - 6, uy + 6); }
  }
  g.restore();
  g.font = '11.5px system-ui'; g.fillStyle = '#cfd8e1'; g.textAlign = 'left'; g.fillText("Her right", 8, H - 8); g.textAlign = 'right'; g.fillText("Her left", W - 8, H - 8);
  g.textAlign = 'center'; g.fillStyle = '#94a3b2'; g.fillText('Cross-section at L4, seen from her feet (like a CT)', W / 2, 14);
  g.fillStyle = c > 0.5 && w >= 20 ? '#ff8a7a' : '#9fe6f4';
  g.fillText(w >= 20 ? `IVC ${Math.round(78 * c)}% flattened · aorta ${Math.round(28 * c)}% narrowed` : w ? 'Uterus too small to press on the great vessels' : 'Not pregnant', W / 2, 30);
}
