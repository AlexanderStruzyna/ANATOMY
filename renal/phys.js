// Renal physiology engine and bedside monitor. Time runs in simulated minutes (P.rate minutes per real second).
// Mass balance in a 70 kg adult (TBW 42 L): creatinine and urea (production vs GFR and dialysis clearance), potassium
// (intake and cell release vs renal, gut and dialysis removal, with insulin / beta-agonist / acidosis shifts),
// bicarbonate (renal regeneration vs acid loads, losses and therapy), unmeasured anions (lactate, ketones, toxic
// alcohols, uraemic anions) so chloride and the anion gap follow, sodium from Edelman (exchangeable Na+K over TBW),
// water balance with urine electrolyte content, PaCO2 by Winter's compensation (or set by a ventilator), pH by
// Henderson-Hasselbalch. Simplified for teaching: shapes and directions are right, exact numbers are not predictions.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const NORMAL = {na:140, k:4.2, cl:104, hco3:24, bun:14, cr:0.9, glu:100, ca:9.4, mg:2.0, phos:3.5, alb:4.0, lac:1.0, ck:120, hgb:13.5, wbc:8,
  hr:78, sbp:122, dbp:74, rr:15, spo2:98, temp:37.0, cvp:7, gfr:100};
export const P = {};
const D0 = {gfrT:1, gfrB:100, prod:58, gu:420, fu:0.55, kIn:3, kLoad:0, aldo:1, acid:0, acidT:'lact', giLoss:0, uE:120, frac:0.012, uoFix:null, obstr:0, lacGen:0, ketoGen:0, toxGen:0,
  naDrift:0, caDrift:0, phosLoad:0, gluDrift:0, sepsis:0, bleed:0, pco2Off:0, vent:null, kSec:1, dial:null, binder:0, membrane:0, shifts:[], ins:0, uOsm:null, uNa:null, dx:'normal', pigment:0};
export function reset(c = {}) {
  for (const k of Object.keys(P)) delete P[k];
  Object.assign(P, D0, {shifts:[]}, NORMAL, c.p || {}, c.lab || {}, c.v || {});
  P.t = 0; P.rate = P.rate || 6;
  P.gfr = c.lab?.gfr ?? c.p?.gfr ?? (c.p?.gfrB ?? 100) * (c.p?.gfrT ?? 1);
  P.tbw = 42 + (c.p?.vol ?? 0); P.vol = c.p?.vol ?? 0;
  P.nae = P.na * P.tbw;
  // unmeasured anions behind the starting gap: ketones, toxic alcohol acids, lactate, uraemic anions, or other
  const raw = c.lab && 'cl' in c.lab ? Math.max(0, P.na - P.cl - P.hco3 - 2.5 * P.alb) : null, urem = Math.max(0, (P.bun - 30) / 18);
  P.ketone = 0; P.tox = 0; P.uaX = P.uaX || 0;
  const rest = raw == null ? 0 : Math.max(0, raw - Math.max(0, P.lac - 1) - urem - P.uaX);
  if (P.ketoGen > 0) P.ketone = raw == null ? 12 : rest; else if (P.toxGen > 0) P.tox = raw == null ? 14 : rest; else P.uaX += rest;
  P.ua = Math.max(0, P.lac - 1) + P.ketone + P.tox + urem + P.uaX;
  P.kb = P.k; P.pco2 = c.lab?.pco2 ?? (P.vent?.pco2 ?? (P.hco3 < 24 ? Math.min(40, 1.5 * P.hco3 + 8) : 40 + 0.7 * (P.hco3 - 24)) + P.pco2Off);
  P.uoH = []; P.cum = 0; P.fluidIn = 0; P.log = [];
  // starting GFR from the case's targets unless given, and baselines so the first step reproduces the case vitals
  const map0 = (P.sbp + 2 * P.dbp) / 3, perf0 = clamp((map0 - 45) / 25, 0.15, 1.05);
  if (c.lab?.gfr == null) P.gfr = P.gfrB * P.gfrT * perf0 * (1 - 0.85 * P.obstr);
  const bpVol = clamp(P.vol * 7, -45, 22);
  P.sbp0 = P.sbp - bpVol + P.sepsis * 30 + P.bleed * 25; P.dbp0 = P.dbp - bpVol * 0.6 + P.sepsis * 22 + P.bleed * 15;
  P.hr0 = P.hr + bpVol * 0.6 - P.sepsis * 18 - (P.k > 7.5 ? -28 : 0); P.spo20 = P.spo2 + Math.max(0, P.vol - 3) * 2.2;
  P.rr0 = P.rr - Math.max(0, 22 - P.hco3) * 0.7 * (P.vent ? 0 : 1) - Math.max(0, P.vol - 3) * 1.5;
  P.frac0 = P.frac; P.uE0 = P.uE;
  P.uo = uoNow(); P.uo0 = P.uo;
  // usual intake (drinking, feeds, maintenance) matches the starting losses unless the case says otherwise
  if (P.wIn == null) P.wIn = 0.04 + P.uo0 / 1000; if (P.nIn == null) P.nIn = P.uo0 / 1000 * P.uE; derive(); return P;
}
function uoNow() {
  if (P.uoFix != null) return P.uoFix;
  if (P.obstr >= 1) return 0;
  return clamp(P.gfr * 60 * P.frac * (1 - P.obstr), 0, 900);
}
// one simulated minute
export function step(dtMin = 1) {
  const h = dtMin / 60; P.t += dtMin;
  // treatment-driven recovery: sepsis settles with antibiotics/source control, tubules recover, toxins clear
  if (P.abx) P.sepsis = Math.max(0, P.sepsis - h * 0.12 * (P.source === false ? 0.3 : 1));
  if (P.heal) P.gfrT += (P.heal - P.gfrT) * Math.min(1, h / 6);
  if (P.pod > 0) { P.pod -= dtMin; if (P.pod <= 0) { P.frac = P.frac0 ?? 0.012; P.uE = P.uE0 ?? P.uE; } }
  // haemodynamics: volume and vasoplegia set the MAP; MAP below ~65 lowers GFR (autoregulation fails)
  P.vol = P.tbw - 42;
  const map = (P.sbp + 2 * P.dbp) / 3;
  const perf = clamp((map - 45) / 25, 0.15, 1.05);
  const tgt = P.gfrB * P.gfrT * perf * (1 - 0.85 * P.obstr);
  P.gfr += (tgt - P.gfr) * Math.min(1, h / 2.5);
  P.gfr = clamp(P.gfr, 0, 160);
  // dialysis / CRRT clearances (L/h of plasma water cleared for small solutes)
  const dl = P.dial; let cl = 0, bath = {k:4, hco3:30, na:140}, uf = 0;
  if (dl && dl.left != null) { dl.left -= dtMin; if (dl.left <= 0) P.dial = null; }
  if (dl) { P.uaX = Math.max(0, (P.uaX || 0) * (1 - h * 0.25)); cl = dl.mode === 'hd' ? 12 : dl.mode === 'pd' ? 0.4 : (dl.eff || 2.0); bath = {k:dl.bk ?? (dl.mode === 'hd' ? 2 : 4), hco3:dl.bh ?? (dl.mode === 'hd' ? 35 : 32), na:dl.bn ?? 140}; uf = (dl.uf || 0) / 1000; }
  // creatinine and urea (mg/dL; distribution 420 dL)
  P.cr += (P.prod * (1 + P.pigment * 0.5) - P.gfr * 0.6 * P.cr - cl * 10 * P.cr) / 420 * h;
  P.bun += (P.gu + P.bleed * 150 - P.gfr * 0.6 * P.fu * P.bun - cl * 10 * P.bun) / 420 * h;
  // potassium (mEq; effective distribution about 40 L because cells buffer)
  const renK = 3 * Math.pow(P.gfr / 100, 0.7) * P.aldo * P.kSec * Math.pow(P.kb / 4.2, 2) * (P.uoFix === 0 || P.obstr >= 1 ? 0 : 1);
  const gutK = P.binder * 6 + P.giLoss * 0.04;
  P.kb += (P.kIn + P.kLoad - renK - gutK - cl * (P.kb - bath.k)) / 40 * h;
  P.kb = clamp(P.kb, 1.2, 11);
  // shifts: insulin, beta-agonist, bicarbonate (each fades over hours)
  let sh = 0; P.shifts = P.shifts.filter(s => (s.t -= dtMin) > 0); for (const s of P.shifts) sh += s.d * Math.min(1, (s.dur - s.t) / 20) * Math.min(1, s.t / 60);
  // bicarbonate (mEq/L, distribution 20 L)
  const regen = 3 * Math.min(1.3, P.gfr / 100) * (1 + Math.max(0, 24 - P.hco3) / 6) * (P.rta ? 0.25 : 1);
  const lacGen = P.lacGen * (1 + P.sepsis * 0.3) * (perf < 0.7 ? 1.5 : 1);
  const lacClr = P.lac * 1.2 * perf * (P.liver ?? 1);
  const ketoClr = (P.ketone || 0) * (P.ins > 0 ? 3 : 0.1);
  const uaGen = lacGen + P.ketoGen * (P.ins > 0 ? 0 : 1) + P.toxGen;
  P.lac = Math.max(0.4, P.lac + (lacGen - lacClr) / 20 * h);
  P.ketone = Math.max(0, (P.ketone || 0) + (P.ketoGen * (P.ins > 0 ? 0 : 1) - ketoClr) / 20 * h);
  P.tox = Math.max(0, (P.tox || 0) + (P.toxGen - (P.tox || 0) * (cl ? cl / 6 : 0.05)) / 20 * h);
  const uremic = Math.max(0, (P.bun - 30) / 18) * (cl ? 0.7 : 1);
  P.ua = Math.max(0, P.lac - 1 + P.ketone + P.tox + uremic + (P.uaX || 0));
  if (P.clResp) P.acid = -1.4 * clamp(-P.vol / 1.5, 0, 1) - (P.kb < 3.2 ? 0.3 : 0);
  const hco3Ex = P.hco3 > 26 && P.vol > -1 && P.kb > 3.2 && P.gfr > 30 ? 1.2 * (P.hco3 - 26) : 0;
  const hcl = hco3Ex + P.acid + P.giLoss * 0.03 + (P.rta ? 0.4 : 0);
  P.hco3 += (regen - 3 - hcl - (lacGen - lacClr) - (P.ketoGen * (P.ins > 0 ? 0 : 1) - ketoClr) - (P.toxGen) + cl * (bath.hco3 - P.hco3) * 0.6 + (P.alk || 0)) / 20 * h;
  P.hco3 = clamp(P.hco3, 3, 50);
  // water and sodium (Edelman): urine removes water with (Na+K) at uE mEq/L
  if (P.dx === 'prerenal' && !P.hold) { const r = clamp((P.vol + 2) / 2, 0, 1); P.frac = P.frac0 + (0.012 - P.frac0) * r; }
  P.uo = uoNow();
  const uoL = P.uo / 1000 * h;
  P.tbw += (P.wIn * h - uoL - 0.04 * h - uf * h - P.giLoss / 1000 * h);
  P.nae += (P.nIn * h - uoL * P.uE - P.giLoss / 1000 * h * 60 - uf * h * P.na) + P.naDrift * P.tbw * h;
  if (cl) P.nae += (bath.na - P.na) * Math.min(1, cl * h / 42) * P.tbw;
  P.na = clamp(P.nae / P.tbw, 100, 185);
  // calcium, magnesium, phosphate
  P.phos += (P.phosLoad + 0.08 * Math.max(0, 1 - P.gfr / 60) - 0.05 * Math.max(0, P.phos - 3.5) * (P.gfr / 100) - cl * 0.02 * (P.phos - 3)) * h;
  P.ca += (P.caDrift - (P.phosLoad > 0 ? 0.06 * P.phosLoad : 0) + cl * 0.01 * (9.0 - P.ca)) * h;
  P.phos = clamp(P.phos, 0.8, 14); P.ca = clamp(P.ca, 4.5, 17);
  P.glu = clamp(P.glu + (P.gluDrift - (P.ins > 0 ? 60 : 0)) * h, 25, 1400);
  if (P.ins > 0 && P.glu < 200) P.glu += (180 - P.glu) * Math.min(1, h);   // dextrose added per protocol
  if (P.ins > 0) P.ins -= dtMin;
  // PaCO2: ventilator or Winter's compensation (+ any primary respiratory problem)
  const pc = P.vent ? P.vent.pco2 : clamp((P.hco3 < 24 ? Math.min(40, 1.5 * P.hco3 + 8) : 40 + 0.7 * (P.hco3 - 24)) + P.pco2Off, 15, 110);
  P.pco2 += (pc - P.pco2) * Math.min(1, h / 0.3);
  // membrane stabilisation from calcium lasts 30-60 minutes
  if (P.membrane > 0) P.membrane -= dtMin;
  P.k = clamp(P.kb + sh + 0.6 * (7.4 - ph0()) / 0.1 * (P.acidT === 'lact' || P.acidT === 'keto' ? 0.15 : 0.5), 1.2, 11);
  // fluid removal raises BP only to a point; vasoplegia and bleeding lower it
  const bpVol = clamp(P.vol * 7, -45, 22);
  P.sbp = clamp((P.sbp0 ?? 122) + bpVol - P.sepsis * 30 - P.bleed * 25 + (P.press || 0) * 22, 0, 240); P.dbp = clamp((P.dbp0 ?? 74) + bpVol * 0.6 - P.sepsis * 22 - P.bleed * 15 + (P.press || 0) * 12, 0, 140);
  P.cvp = clamp(7 + P.vol * 2.2, 0, 26);
  P.hr = clamp((P.hr0 ?? 78) - bpVol * 0.6 + P.sepsis * 18 + (P.k > 7.5 && P.membrane <= 0 ? -28 : 0), 30, 170);
  // oedema and SpO2 with volume overload
  P.spo2 = clamp((P.spo20 ?? 98) - Math.max(0, P.vol - 3) * 2.2, 70, 100);
  P.rr = clamp((P.rr0 ?? 15) + Math.max(0, 22 - P.hco3) * 0.7 * (P.vent ? 0 : 1) + Math.max(0, P.vol - 3) * 1.5, 8, 70);
  P.uoH.push(P.uo); if (P.uoH.length > 120) P.uoH.shift(); P.cum += uoL * 1000;
  derive();
}
function ph0() { return 6.1 + Math.log10(P.hco3 / (0.03 * P.pco2)); }
export function derive() {
  P.ph = ph0();
  P.cl = clamp(P.na - P.hco3 - 2.5 * P.alb - P.ua, 70, 135);
  P.ag = P.na - P.cl - P.hco3; P.agc = P.ag + 2.5 * (4 - P.alb);
  P.osm = 2 * P.na + P.glu / 18 + P.bun / 2.8 + (P.tox || 0) * 3;
  P.map = (P.sbp + 2 * P.dbp) / 3;
  P.egfr = P.gfr;
  // urine indices by the case's tubular state
  const dx = P.dx;
  P.una = P.uNa ?? ({prerenal:12, hrs:8, atn:58, ain:45, obstr:40, siadh:70, di:20, gn:18, normal:60, diuretic:90, cin:18, rhab:35, saltwaste:110}[dx] ?? 50);
  P.ucr = {prerenal:110, hrs:120, atn:35, normal:90, siadh:80, di:15}[dx] ?? 60;
  P.uosm = P.uOsm ?? ({prerenal:620, hrs:550, atn:300, siadh:520, di:90, normal:550, obstr:300, gn:500, ain:350}[dx] ?? 400);
  P.fena = (P.una * P.cr) / (P.na * P.ucr) * 100;
  P.kdigo = P.cr0 ? (P.cr >= 3 * P.cr0 || P.cr >= 4 ? 3 : P.cr >= 2 * P.cr0 ? 2 : P.cr >= 1.5 * P.cr0 || P.cr - P.cr0 >= 0.3 ? 1 : 0) : 0;
}
export const EKG = {
  // which pattern the monitor shows
  state() {
    if (P.arrest) return 'arrest';
    if (P.k >= 9 && P.membrane <= 0) return 'sine';
    if (P.k >= 7.5) return P.membrane > 0 ? 'peaked' : 'wide';
    if (P.k >= 6.0) return 'peaked';
    if (P.k <= 2.6) return 'u';
    if (P.k <= 3.2) return 'flat';
    if (P.ca < 7.5) return 'longqt';
    if (P.ca > 12.5) return 'shortqt';
    return P.af ? 'af' : 'sinus';
  },
  label: {arrest:'Arrest', sine:'Sine wave: pre-arrest', wide:'Wide QRS, flattened P', peaked:'Peaked T waves', u:'U waves, flat T', flat:'Flat T waves', longqt:'Long QT (low calcium)', shortqt:'Short QT (high calcium)', sinus:'Sinus rhythm', af:'Atrial fibrillation'}
};
// one EKG sample at phase f (0..1 of a beat)
const afAt = k => { const s = Math.sin(k * 12.9898) * 43758.5453; return k + (s - Math.floor(s) - 0.5) * 0.42; };
export const beatPh = x => { if (!P.af || P.arrest) return ((x % 1) + 1) % 1; let k = Math.floor(x) + 1; while (afAt(k) > x) k--; return Math.min(0.999, x - afAt(k)); };   // atrial fibrillation: the beats come unevenly
export function ecgAt(f, st) {
  const g = (x, m, w, a) => a * Math.exp(-(((x - m) / w) ** 2));
  let wq = 0.012, ta = 0.22, tw = 0.05, pa = 0.12, qt = 0.42, ua = 0;
  if (st === 'peaked') { ta = 0.6; tw = 0.03; pa = 0.08; }
  if (st === 'wide') { wq = 0.035; ta = 0.55; tw = 0.045; pa = 0.02; }
  if (st === 'flat') { ta = 0.06; ua = 0.06; }
  if (st === 'u') { ta = 0.03; ua = 0.12; }
  if (st === 'longqt') qt = 0.55; if (st === 'shortqt') qt = 0.33;
  if (P.af) pa = 0;
  if (st === 'sine') return 0.55 * Math.sin(f * Math.PI * 2);
  if (st === 'arrest') return 0.02 * Math.sin(f * 40);
  return g(f, 0.12, 0.025, pa) + g(f, 0.235, wq * 0.7, -0.12) + g(f, 0.25, wq, 1.0) + g(f, 0.27, wq * 0.8, -0.22) + g(f, 0.25 + qt * 0.62, tw * (st === 'peaked' ? 1 : 1.6), ta) + g(f, 0.25 + qt * 0.62 + 0.12, 0.04, ua);
}
// bedside monitor: scrolling EKG with the K-driven pattern, and the numbers that matter for the kidney
export function drawMonitor(cv, t) {
  const r = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
  if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
  const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = '#05080a'; g.fillRect(0, 0, W, H);
  const narrow = W < 520, ew = narrow ? W : W * 0.5, eh = narrow ? H * 0.42 : H;
  const st = EKG.state(), hr = P.hr || 70, sec = 4;
  g.strokeStyle = '#13261a'; g.lineWidth = 1; for (let x = 0; x < ew; x += 20) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, eh); g.stroke(); }
  g.strokeStyle = st === 'sine' || st === 'wide' || st === 'arrest' ? '#ff5a4a' : '#45e07a'; g.lineWidth = 1.6; g.beginPath();
  for (let x = 0; x < ew; x++) { const ts = t - (ew - x) / ew * sec, f = beatPh(ts * hr / 60); const y = eh * 0.62 - (ecgAt(f, st) + (P.af && st !== 'sine' && st !== 'arrest' ? 0.03 * Math.sin(ts * 41) + 0.025 * Math.sin(ts * 57) : 0)) * eh * 0.42; x ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
  g.fillStyle = '#9fe6b0'; g.font = '600 11px system-ui'; g.fillText('II  ' + EKG.label[st], 6, 13);
  const box = (x, y, w, lab, val, unit, col, warn) => { g.fillStyle = warn ? '#ff8a7a' : col; g.font = '600 10.5px system-ui'; g.fillText(lab, x, y); g.font = `700 ${narrow ? 17 : 20}px system-ui`; g.fillText(val, x, y + (narrow ? 18 : 21)); if (unit) { g.font = '10px system-ui'; g.fillStyle = '#8aa'; g.fillText(unit, x, y + (narrow ? 29 : 33)); } };
  const items = [['HR', Math.round(P.hr), '', '#45e07a', P.hr < 50 || P.hr > 120], ['BP', `${Math.round(P.sbp)}/${Math.round(P.dbp)}`, `MAP ${Math.round(P.map)}`, '#ff6a6a', P.map < 65],
    ['SpO₂', Math.round(P.spo2), '', '#5ad0ff', P.spo2 < 90], ['RR', Math.round(P.rr), '', '#ffe066', P.rr > 26], ['Urine', Math.round(P.uo), 'mL/h', '#ffd34a', P.uo < 30], ['CVP', Math.round(P.cvp), '', '#d0a0ff', P.cvp > 14 || P.cvp < 3]];
  const cols = narrow ? 6 : 3, x0 = narrow ? 4 : ew + 10, y0 = narrow ? eh + 14 : 14, cw = (narrow ? W - 8 : W - ew - 14) / cols, rh = narrow ? 44 : (H - 10) / 2;
  items.forEach((it, i) => box(x0 + (i % cols) * cw, y0 + Math.floor(i / cols) * rh, cw, ...it));
}
