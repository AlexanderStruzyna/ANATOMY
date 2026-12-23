// ▶ How it works: step-by-step animated demonstrations of every line, catheter and dialysis access in the kidney
// simulator. Each device has a sequence of steps (Back / Next / Play). Every step animates a cut-away drawing of the
// real anatomy (sagittal pelvis, coronal kidney, neck and chest, groin, forearm, abdomen) and says what is happening
// and why. The 3D body can be flown to the device from the card. Teaching drawings: proportions simplified.
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const lerp = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = t => { t = cl(t); return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; };

// ---------- tiny 2D curve kit (units: 100 wide, 75 high) ----------
function curve(pts, n = 220) {
  const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return [0, 1].map(i => 0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3)); };
  const s = []; const P = [pts[0], ...pts, pts.at(-1)];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n / (pts.length - 1); j++) s.push(cr(P[i], P[i + 1], P[i + 2], P[i + 3], j / (n / (pts.length - 1))));
  s.push(pts.at(-1));
  const L = [0]; for (let i = 1; i < s.length; i++) L.push(L[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
  const tot = L.at(-1);
  const at = u => { const d = cl(u) * tot; let lo = 0, hi = L.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] < d) lo = m; else hi = m; } const f = (d - L[lo]) / ((L[hi] - L[lo]) || 1); return [lerp(s[lo][0], s[hi][0], f), lerp(s[lo][1], s[hi][1], f)]; };
  const dir = u => { const a = at(u - 0.004), b = at(u + 0.004); const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  return {s, L, tot, at, dir};
}
let ctx, K = 1;   // K = pixels per unit
const X = v => v * K;
function line(c, u0, u1, w, col, cap = 'round') { if (u1 <= u0) return; ctx.beginPath(); const n = 80; for (let i = 0; i <= n; i++) { const p = c.at(lerp(u0, u1, i / n)); i ? ctx.lineTo(X(p[0]), X(p[1])) : ctx.moveTo(X(p[0]), X(p[1])); } ctx.lineWidth = X(w); ctx.strokeStyle = col; ctx.lineCap = cap; ctx.lineJoin = 'round'; ctx.stroke(); }
function tubeC(c, u0, u1, w, col, hi = 'rgba(255,255,255,.45)') { line(c, u0, u1, w + 0.35, 'rgba(0,0,0,.55)'); line(c, u0, u1, w, col); line(c, u0, u1, w * 0.3, hi); }
function blob(pts, fill, stroke, lw = 0.4) { const c = curve([...pts, pts[0], pts[1]], 160); ctx.beginPath(); c.s.forEach((p, i) => i ? ctx.lineTo(X(p[0]), X(p[1])) : ctx.moveTo(X(p[0]), X(p[1]))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = X(lw); ctx.strokeStyle = stroke; ctx.stroke(); } }
function ell(x, y, rx, ry, fill, stroke, rot = 0, lw = 0.4) { ctx.beginPath(); ctx.ellipse(X(x), X(y), X(rx), X(ry), rot, 0, 7); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = X(lw); ctx.strokeStyle = stroke; ctx.stroke(); } }
function dot(x, y, r, col) { ctx.beginPath(); ctx.arc(X(x), X(y), X(r), 0, 7); ctx.fillStyle = col; ctx.fill(); }
// Words are collected while a scene draws and placed together at the end (words()): long ones take two or three lines, and
// one that would land on another moves up or down to free space, so nothing overlaps or leaves the picture on a phone.
let WQ = [], WY = {};
function txt(s, x, y, col = '#e7edf3', sz = 2.4, al = 'center', b = false, o = {}) { if (s) WQ.push({s:String(s).replace(/ (?=(mm|cm|mL|kg|min)\b)/g, '\u00a0'), x, y, col, sz, al, b, a:ctx.globalAlpha, ...o}); }
function words(key) {
  const done = [], q = WQ; WQ = []; q.sort((m, n) => (n.top || 0) - (m.top || 0));
  for (const w of q) {
    const fs = Math.max(10.5, X(w.sz)), u = fs / K; ctx.font = `${w.b ? 700 : 500} ${fs}px system-ui,sans-serif`; const mw = q => ctx.measureText(q).width / K, max = w.bg ? 90 : w.top ? 86 : 46;
    let L = [w.s]; if (mw(w.s) > max) { L = ['']; for (const p of w.s.split(' ')) { const l = L[L.length - 1], n = l ? l + ' ' + p : p; if (l && mw(n) > max) L.push(p); else L[L.length - 1] = n; } }
    const W = Math.max(...L.map(mw)), pad = w.bg ? 2 : 0.4, lh = u * 1.18, h = lh * (L.length - 1) + u * (w.bg ? 1.7 : 1.05);
    let x0 = w.al === 'right' ? w.x - W : w.al === 'left' ? w.x : w.x - W / 2; x0 = cl(x0, pad + 0.4, Math.max(pad + 0.4, 99.6 - pad - W));
    const c0 = w.y - u * 0.36 + (w.y < 12 ? 1 : w.y > 63 ? -1 : 0) * lh * (L.length - 1) / 2, id = key + w.s, hit = c => done.some(d => x0 - pad < d[2] && x0 + W + pad > d[0] && c - h / 2 < d[3] && c + h / 2 > d[1]);
    let dy = 0; const tries = [WY[id] || 0]; for (let i = 0; i < 34; i++) tries.push((i % 2 ? -1 : 1) * Math.ceil(i / 2) * u * 0.5);
    for (const d of tries) { const c = c0 + d; if (c - h / 2 < 0.3 || c + h / 2 > 74.7) continue; if (!hit(c)) { dy = d; break; } }
    WY[id] = dy; const c = cl(c0 + dy, h / 2 + 0.3, 74.7 - h / 2); done.push([x0 - pad, c - h / 2, x0 + W + pad, c + h / 2]);
    ctx.save(); ctx.globalAlpha = w.a; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    if (w.bg) { ctx.fillStyle = w.bg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X(x0 - pad), X(c - h / 2), X(W + 2 * pad), X(h), X(1)) : ctx.rect(X(x0 - pad), X(c - h / 2), X(W + 2 * pad), X(h)); ctx.fill(); }
    L.forEach((l, i) => { const lx = x0 + (w.al === 'left' ? 0 : w.al === 'right' ? W - mw(l) : (W - mw(l)) / 2), ly = c + (i - (L.length - 1) / 2) * lh + u * 0.36; if (!w.bg) { ctx.lineWidth = X(0.6); ctx.strokeStyle = 'rgba(5,9,13,.85)'; ctx.lineJoin = 'round'; ctx.strokeText(l, X(lx), X(ly)); } ctx.fillStyle = w.col; ctx.fillText(l, X(lx), X(ly)); });
    ctx.restore();
  }
}
function tag(s, x, y, tx, ty, col = '#cfe3ee') { ctx.beginPath(); ctx.moveTo(X(x), X(y)); ctx.lineTo(X(tx), X(ty)); ctx.lineWidth = X(0.18); ctx.strokeStyle = 'rgba(207,227,238,.6)'; ctx.stroke(); dot(x, y, 0.4, col); txt(s, tx, ty + (ty < y ? -0.6 : 2), col, 2.1, tx < x ? 'right' : tx > x ? 'left' : 'center'); }
function flowDots(c, t, n, speed, col, r = 0.45, u0 = 0, u1 = 1, rev = false) { for (let i = 0; i < n; i++) { let f = (i / n + t * speed) % 1; if (rev) f = 1 - f; const p = c.at(lerp(u0, u1, f)); dot(p[0], p[1], r, col); } }
function arrow(x0, y0, x1, y1, col, w = 0.45) { ctx.beginPath(); ctx.moveTo(X(x0), X(y0)); ctx.lineTo(X(x1), X(y1)); ctx.strokeStyle = col; ctx.lineWidth = X(w); ctx.lineCap = 'round'; ctx.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); ctx.beginPath(); ctx.moveTo(X(x1), X(y1)); ctx.lineTo(X(x1 - 1.6 * Math.cos(a - 0.45)), X(y1 - 1.6 * Math.sin(a - 0.45))); ctx.lineTo(X(x1 - 1.6 * Math.cos(a + 0.45)), X(y1 - 1.6 * Math.sin(a + 0.45))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function warn(s, x = 50, y = 6) { txt(s, x, y, '#fff', 2.5, 'center', true, {top:2, bg:'rgba(160,20,20,.88)'}); }
function note(s, x = 50, y = 72, col = '#9fe6f4') { txt(s, x, y, col, 2.3, 'center', true, {top:1}); }
function clock(label, x = 90, y = 6) { txt(label, x, y, '#ffd166', 2.6, 'right', true, {top:1}); }
function bagD(x, y, fill, col, label = 'Bag') { ctx.fillStyle = 'rgba(220,235,245,.18)'; ctx.strokeStyle = '#9fb3c0'; ctx.lineWidth = X(0.3); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X(x - 5), X(y - 7), X(10), X(14), X(1.5)) : ctx.rect(X(x - 5), X(y - 7), X(10), X(14)); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(X(x - 4.4), X(y + 6.4 - 13 * fill), X(8.8), X(13 * fill)); for (let i = 1; i < 5; i++) { ctx.fillStyle = '#cfd8e1'; ctx.fillRect(X(x - 4.4), X(y - 7 + i * 2.8), X(1.6), X(0.15)); } txt(label, x, y + 9.5, '#cfd8e1', 2); }
function bg(title) { ctx.fillStyle = '#0b141a'; ctx.fillRect(0, 0, X(100), X(75)); if (title) txt(title, 2, 4, '#7fa3b8', 2.2, 'left', true); }

// ---------- shared anatomy ----------
const UR_M = curve([[50, 30], [50, 36], [49.5, 41], [52, 46.5], [59, 48.5], [66, 48.5], [71, 50], [73, 56], [73.5, 64]]);   // male urethra: bladder neck -> meatus
const UR_LIFT = curve([[50, 30], [50, 36], [49.5, 41], [52, 46.5], [59, 48.5], [66, 47.5], [72, 44], [77, 39], [81, 34.5]]);   // penis held up: one curve less
function pelvisM(p, t) {
  // pubic symphysis, rectum and sacrum behind, bladder, prostate round the first part of the urethra, scrotum
  blob([[60, 22], [66, 24], [67, 33], [63, 40], [58, 38], [57, 28]], '#c9c3b0', '#8d877a');   txt('Pubis', 62, 32, '#3a352a', 1.9, 'center', true);
  blob([[24, 6], [32, 10], [33, 30], [30, 52], [22, 62], [16, 50], [18, 22]], '#3a2d28', '#5a4a40'); txt('Sacrum', 22, 30, '#a09080', 2);
  blob([[37, 20], [42, 26], [42, 45], [40, 56], [35, 58], [33, 44], [34, 26]], '#5a3030', '#7a4a4a'); txt('Rectum', 37.5, 40, '#d0a0a0', 1.9);
  const f = p.full ?? 0.5, bw = 8 + 6 * f, bh = 7 + 9 * f;
  blob([[50 - bw, 30 - bh * 0.4], [50 - bw * 0.5, 30 - bh * 1.2], [50 + bw * 0.6, 30 - bh * 1.25], [50 + bw, 30 - bh * 0.5], [53, 29], [50, 30], [47, 29.5]], p.blood ? '#6a2a30' : '#4a3a3e', '#d0a0a8', 0.5);
  ctx.globalAlpha = 0.5; blob([[50 - bw + 1.2, 30 - bh * 0.4], [50 - bw * 0.5, 30 - bh * 1.1], [50 + bw * 0.6 - 1, 30 - bh * 1.15], [50 + bw - 1.2, 30 - bh * 0.5], [52, 29], [48, 29.5]], p.urineCol || '#c8a83a'); ctx.globalAlpha = 1;
  txt('Bladder', 50 + bw * 0.1, 30 - bh * 0.95, '#f0d0d8', 2.2, 'center', true);
  const pr = p.bph ? 1.45 : 1; blob([[50 - 4 * pr, 31], [50, 29.5 - (p.bph ? 2.5 : 0)], [50 + 4 * pr, 31.5], [50 + 3.6 * pr, 37.5], [50, 39.5], [46.5 - pr, 37]], '#c88a6a', '#e0a888'); txt(p.bph ? 'Enlarged prostate' : 'Prostate', 50 - 7 * pr, 35.5, '#f0c8a8', 2, 'right');
  if (p.bph) { blob([[47.6, 30.6], [50, 26.8], [52.6, 30.4], [50, 31.6]], '#c88a6a', '#e0a888'); }
  blob([[63, 56], [70, 55], [72, 62], [67, 69], [61, 67], [60, 60]], '#6a4a52', '#8a6a72'); txt('Scrotum', 63, 72, '#c0a0a8', 1.9);
  ctx.globalAlpha = 0.35; line(p.lift ? UR_LIFT : UR_M, 0, 1, 2.6, '#f0b8a8'); ctx.globalAlpha = 1;
  if (!p.lift) { blob([[66, 46], [72, 46.6], [75.6, 52], [76, 65], [71, 66], [70.4, 54], [66, 51.5]], 'rgba(200,150,140,.25)', 'rgba(220,170,160,.5)', 0.3); }
  else { blob([[66, 45.2], [71, 41.5], [78, 33], [83.5, 35.5], [75, 46], [68, 50.5]], 'rgba(200,150,140,.25)', 'rgba(220,170,160,.5)', 0.3); }
}
function kidneyCor(p) {
  // coronal right kidney: cortex, pyramids, calyces and pelvis (dilated when hydro), ureter to the bladder
  const h = p.hydro ?? 0;
  blob([[18, 8], [30, 6], [38, 14], [37, 22], [33, 26], [37, 32], [36, 42], [26, 48], [16, 44], [11, 28], [12, 14]], '#7a2a26', '#b04a40', 0.6);
  for (const [x, y, a] of [[19, 13, 0.6], [14.5, 22, 1.5], [14.5, 33, 1.7], [20, 42, 2.4], [28, 43, 2.9], [29, 11, 0.1]]) { ctx.save(); ctx.translate(X(x), X(y)); ctx.rotate(a); blob([[-2.6, -2], [2.6, -2], [0, 3.4]], h > 0.5 ? '#6a3030' : '#9a3c36', '#c0605a', 0.25); ctx.restore(); }
  const pel = 3.2 + h * 4.5; blob([[28, 26 - pel], [33 + h * 2, 24], [34 + h * 2.5, 30], [30, 32 + pel * 0.6], [24, 30], [22 - h * 2, 26]], p.pus ? '#c8c070' : '#e8d070', '#f0e0a0', 0.3);
  for (const [x, y] of [[21.5, 16], [18.5, 23], [18.5, 32], [23, 39], [27, 38], [27, 15]]) { blob([[x - 1.3 - h, y - 1.3 - h * 0.6], [x + 1.3 + h, y - 1.3 - h * 0.6], [x + 1.2 + h * 0.5, y + 1.4 + h], [x - 1.2 - h * 0.5, y + 1.4 + h]], p.pus ? '#c8c070' : '#e8d070'); line(curve([[x, y], [(x + 28) / 2, (y + 28) / 2], [28, 28]]), 0, 1, 1.2 + h * 1.2, p.pus ? '#c8c070' : '#e8d070'); }
  txt('Renal pelvis', 41, 27, '#f0e0a0', 2.1, 'left'); txt('Cortex', 9, 10, '#e0a098', 2, 'left');
}
const URETER = curve([[32, 31], [40, 36], [44, 46], [44, 56], [47, 64], [53, 67]]);
function bladderCor(x = 60, y = 66, full = 0.5, col = '#c8a83a') { blob([[x - 9 - full * 3, y - 2], [x - 6, y - 7 - full * 4], [x + 6, y - 7 - full * 4], [x + 9 + full * 3, y - 2], [x + 5, y + 5], [x - 5, y + 5]], '#4a3a3e', '#d0a0a8', 0.5); ctx.globalAlpha = 0.5; blob([[x - 8 - full * 3, y - 1.5], [x - 5.5, y - 6 - full * 4], [x + 5.5, y - 6 - full * 4], [x + 8 + full * 3, y - 1.5], [x + 4.5, y + 4.4], [x - 4.5, y + 4.4]], col); ctx.globalAlpha = 1; txt('Bladder', x, y + 1, '#f0d0d8', 2.1, 'center', true); }

// ---------- device demos: steps {t:title, x:text, p:params for the scene, d:seconds} ----------
const FOLEY = [
  {t:'The path: why a male catheter bends', x:'The male urethra is about 18-22 cm and S-shaped: straight down through the prostate, through the external sphincter (membranous part), a sharp forward bend at the bulb under the pubic symphysis, then down the hanging penile urethra. A soft catheter has to follow those bends, so yes: inside a man a Foley really does curve. In a woman the urethra is 3-4 cm and almost straight.', p:{labels:true}},
  {t:'Insertion: straighten the first bend', x:'Clean technique, sterile gloves, lidocaine gel instilled and left a few minutes. Holding the penis up at about 60-90 degrees to the body takes out the penoscrotal bend, leaving only the bulbar curve. The catheter slides through the membranous urethra (resistance from the sphincter: ask the patient to breathe out slowly), then the prostatic urethra.', p:{lift:1, adv:[0, 0.92]}},
  {t:'Urine returns: advance to the hub anyway', x:'Urine appears once the eyes of the catheter reach the bladder. The balloon sits 3-4 cm behind the tip, still in the prostatic urethra, so keep advancing to the Y-junction (hub) before inflating.', p:{lift:1, adv:[0.92, 1], flowBack:1}},
  {t:'Balloon inflated with 10 mL sterile water', x:'Inflate the balloon slowly with the volume printed on the port (usually 10 mL sterile water; saline can crystallize and block the channel). It should be painless. Then pull back gently until the balloon rests on the bladder neck. Replace the foreskin over the glans to prevent paraphimosis.', p:{lift:0, adv:1, bal:[0, 1], seat:1}},
  {t:'Closed drainage below the bladder', x:'A closed system drains by gravity: bag below bladder level and off the floor, no loops hanging below the bag inlet, tube secured to the thigh so the balloon is not pulled against the bladder neck. An hourly urometer gives urine output (aim at least 0.5 mL/kg/h).', p:{adv:1, bal:1, drain:1}},
  {t:'Wrong: balloon blown up in the urethra', x:'Inflating before the balloon reaches the bladder (in the prostatic or bulbar urethra) causes severe pain, no urine and bleeding, and can tear the urethra. Deflate at once, check the position, advance or stop and call urology. Never force against resistance (false passage). Blood at the meatus after trauma: no catheter until a retrograde urethrogram.', p:{adv:0.84, bal:[0, 0.8], wrong:1}},
  {t:'Day by day: the catheter infection risk', x:'Bacteria climb the outside of the catheter from the meatus (extraluminal, most common) and inside it from an opened system or a refluxing bag (intraluminal), forming biofilm within days. Bacteriuria rises about 3-7% for each catheter day. Only treat symptoms (fever, flank pain, delirium with no other cause), change the catheter before the culture, and remove catheters as soon as they are no longer needed.', p:{adv:1, bal:1, drain:1, bio:1}},
  {t:'Blocked catheter', x:'No urine plus lower abdominal pain or bypassing around the catheter means a block (clot, debris, encrustation) or a kink, not oliguria. Check for kinks and that the bag is lower than the bladder, scan the bladder, gently flush, and change the catheter if it stays blocked.', p:{adv:1, bal:1, block:1}},
  {t:'Female urethra for comparison', x:'Short (3-4 cm) and nearly straight, opening just above the vagina. Insert about 5-7 cm until urine flows, then a little further before inflating. A catheter in the vagina by mistake stays there as a landmark until a new sterile one goes into the urethra.', p:{female:1}},
];
const COUDE = [
  {t:'The problem: a big prostate at the bladder neck', x:'Benign prostatic enlargement (especially a median lobe) makes the prostatic urethra longer and angles it up into a ridge at the bladder neck. A straight-tipped catheter runs into the floor of the urethra and stops.', p:{bph:1, adv:[0, 0.78], stuck:1}},
  {t:'A coudé tip is bent upward', x:'The coudé ("elbowed") catheter has a short firm tip angled about 30-45 degrees. Inserted with the tip pointing at 12 o\'clock (anterior, towards the patient\'s head and the pubic bone; the bump or ridge on the funnel lines up with the tip), it rides up and over the ridge.', p:{bph:1, adv:[0, 1], coude:1}},
  {t:'Inflate only in the bladder', x:'Same rules: urine first, advance fully, inflate with the printed volume, then seat the balloon. If a coudé also fails, stop and call urology (flexible cystoscopy, guide wire, or a suprapubic catheter). Repeated forcing makes false passages and strictures.', p:{bph:1, adv:1, coude:1, bal:[0, 1], drain:1}},
];
const SPC = [
  {t:'A full bladder lifts above the pubic bone', x:'A distended bladder rises out of the pelvis and pushes the peritoneum and bowel up, opening a safe window just above the symphysis. Used when a urethral catheter cannot pass (stricture, trauma with blood at the meatus, huge prostate) or for long-term drainage.', p:{full:1, spc:0}},
  {t:'Ultrasound: no bowel in the way', x:'The site is the midline about 2 finger-breadths (2-3 cm) above the pubic symphysis. Ultrasound confirms a full bladder directly under the skin with no bowel loop between; previous lower abdominal surgery raises the risk of stuck bowel.', p:{full:1, us:1}},
  {t:'Needle, then catheter into the dome', x:'Local anesthetic down to the bladder; a needle aspirates urine to prove the track, then a trocar or Seldinger kit places the catheter and the balloon is inflated in the bladder.', p:{full:1, spc:[0, 1]}},
  {t:'Drainage and a maturing track', x:'The bladder empties and drops back. The track through the wall takes about 4-6 weeks to mature, so the first change is usually done by urology. If an established catheter falls out, replace it within about 30-60 minutes or the track closes. Lower infection and urethral injury than a long-term urethral catheter.', p:{full:[1, 0.35], spc:1, drain:1}},
];
const CBI = [
  {t:'Why: blood clots in the bladder', x:'After TURP or bladder tumor resection, or with heavy hematuria, clots form and block an ordinary catheter (clot retention: severe pain, distended bladder).', p:{clots:1}},
  {t:'Three lumens', x:'A 3-way catheter (usually 20-24 Fr) has one channel for the balloon, one to run irrigation in and a wide one to drain out. Saline (never water) hangs high and runs in continuously.', p:{clots:1, lumens:1}},
  {t:'Washing out: titrate to rosé', x:'Saline runs in, mixes with blood and drains out. Adjust the rate to keep the outflow light pink ("rosé"): faster if it darkens or clots appear, slower once it clears.', p:{run:1, clear:[0, 0.7]}},
  {t:'True urine output = out minus in', x:'Record volumes: urine output = total drained minus irrigant run in. Example: 4,000 mL out, 3,200 mL irrigation in = 800 mL urine.', p:{run:1, clear:0.7, calc:1}},
  {t:'Blocked outflow: stop the inflow', x:'If drainage stops while irrigation keeps running the bladder fills fast: pain, spasms, bypassing, and a risk of rupture. Stop the irrigation, check kinks, then hand-irrigate with a 50 mL bladder syringe to suck out the clot; change the catheter if it will not clear.', p:{block:1}},
];
const NEPH = [
  {t:'An obstructed, infected kidney', x:'A stone blocks the ureter; urine and pus build up under pressure in a dilated pelvis and calyces (hydronephrosis, pyonephrosis). Antibiotics cannot sterilize a closed space: it needs urgent decompression, by nephrostomy or a stent.', p:{hydro:1, pus:1, stone:1}},
  {t:'Needle through a posterior lower-pole calyx', x:'Patient prone. Under ultrasound and X-ray, the needle enters through the flank below the 12th rib into a posterior calyx end-on through the papilla. This path crosses the relatively bloodless plane between the front and back arterial branches (Brödel\'s line) and avoids the big vessels around the infundibulum and pelvis.', p:{hydro:1, pus:1, stone:1, needle:[0, 1]}},
  {t:'Wire, dilate, pigtail', x:'A guide wire coils in the pelvis, the track is dilated, and an 8-10 Fr pigtail catheter is passed over it. Pulling the locking string curls the tip so it cannot slip out.', p:{hydro:1, pus:1, stone:1, needle:1, pig:[0, 1]}},
  {t:'Decompressed', x:'Pus and urine drain into the bag and the pelvis shrinks. Send the urine for culture (it can differ from bladder urine). Watch for bleeding, fever spikes after placement, and dislodgement. The stone is dealt with later once infection is controlled.', p:{hydro:[1, 0.2], pus:1, stone:1, needle:1, pig:1, drain:1}},
];
const STENT = [
  {t:'Stone blocking the ureter', x:'An obstructing stone causes colic and a backed-up kidney. A double-J stent placed from below by cystoscopy bypasses it.', p:{hydro:0.7, stone:1}},
  {t:'Two curls hold it in place', x:'The stent is a thin tube with a pigtail ("J") at each end: one curls in the renal pelvis and one in the bladder, so it cannot migrate. It has side holes along its length.', p:{hydro:0.7, stone:1, stent:[0, 1]}},
  {t:'Urine flows through and around it', x:'Urine runs through the lumen and along the outside past the stone. The kidney drains and the pelvis shrinks. Stents also let the ureter dilate, which helps later stone surgery.', p:{hydro:[0.7, 0.15], stone:1, stent:1, flow:1}},
  {t:'Reflux on voiding: flank pain', x:'The stent props the ureterovesical junction open, so bladder pressure pushes urine back up when the patient voids: flank ache while passing urine. The bladder curl also causes frequency, urgency and blood in the urine. Alpha-blockers and antimuscarinics ease symptoms.', p:{hydro:0.15, stone:1, stent:1, reflux:1}},
  {t:'Never forget the stent', x:'Stents encrust and block, and a forgotten one can calcify and destroy the kidney. Every stent needs a removal or exchange date (usually within 3-6 months, sooner if infected) recorded and tracked.', p:{hydro:0.15, stent:1, encrust:1}},
];
const HD = [
  {t:'Route: right internal jugular to the right atrium', x:'The right IJ gives the straightest path to the heart. The catheter tip sits in the upper right atrium (cavoatrial junction for non-tunneled lines) for high flows of 300-450 mL/min.', p:{route:1}},
  {t:'Tunnel and cuff', x:'The catheter runs under the skin of the chest from the exit site to the vein entry. Tissue grows into a Dacron cuff in the tunnel over 2-3 weeks: it anchors the line and blocks skin bacteria from tracking in. Tunneled lines last weeks to months while a fistula matures.', p:{route:1, tunnel:1}},
  {t:'Two lumens: out through the side holes, back at the tip', x:'The "arterial" (red) lumen draws blood out through side holes a little higher up; the "venous" (blue) lumen returns cleaned blood at the tip, further downstream. Because blood returns past where it was drawn, very little goes round again.', p:{route:1, flow:1}},
  {t:'Lines reversed: recirculation', x:'If the lines are swapped (often done to fix poor flow), the clean blood returned upstream gets drawn straight back in: recirculation rises to 10-20% or more and the dialysis dose falls.', p:{route:1, flow:1, rev:1}},
  {t:'Locks and infection', x:'Between sessions each lumen is filled with a lock (heparin or citrate) that must be drawn off before use, never flushed into the patient. Only dialysis staff should use it. Fever or rigors at the start of dialysis suggest a line infection: blood cultures from the line and a peripheral vein, then antibiotics.', p:{route:1, lock:1}},
];
const FEM = [
  {t:'Landmarks below the inguinal ligament', x:'From lateral to medial: nerve, artery, vein (NAVEL). The common femoral vein lies medial to the pulse, 1-2 cm below the inguinal ligament. Ultrasound guidance is standard. Too high risks a retroperitoneal bleed.', p:{}},
  {t:'Seldinger technique', x:'Needle into the vein (dark, non-pulsatile blood), guide wire through it, small skin nick, dilator over the wire, then the double-lumen catheter over the wire; wire out, both lumens aspirate and flush. A femoral line needs to be long (20-24 cm) for good flow from the IVC.', p:{seld:[0, 1]}},
  {t:'CRRT circuit', x:'Blood pump draws from the access lumen through the filter. Waste crosses the membrane into the effluent by diffusion (dialysate) and convection (replacement fluid); blood returns through the other lumen. Regional citrate anticoagulates only the circuit: calcium is replaced into the patient.', p:{seld:1, crrt:1}},
  {t:'Risks', x:'Infection risk is higher at the groin in obese patients; DVT; the patient must not sit up past about 30-40 degrees or the line kinks (access alarms). Remove as soon as it is no longer needed.', p:{seld:1, kink:1}},
];
const AVF = [
  {t:'An artery joined to a vein', x:'Surgeons join the cephalic vein to the radial artery at the wrist (radiocephalic, Brescia-Cimino). High-pressure arterial blood flows straight into the vein.', p:{grow:0}},
  {t:'Maturation: the vein gets big', x:'Over 6-12 weeks the vein dilates and its wall thickens. Rule of 6s: by 6 weeks at least 6 mm wide, less than 6 mm deep, flow over 600 mL/min. That is why access is planned months before dialysis is needed.', p:{grow:[0, 1]}},
  {t:'Feel the thrill, hear the bruit', x:'A healthy fistula has a continuous buzz (thrill) and a continuous machinery bruit. Only a strong pulse with no thrill suggests a stenosis downstream; no thrill and no bruit means it has clotted (urgent: call the access team).', p:{grow:1, thrill:1}},
  {t:'Two needles', x:'The arterial needle (nearer the anastomosis) takes blood to the machine; the venous needle, further towards the heart, returns it. Rotate needle sites (rope-ladder) to avoid aneurysms.', p:{grow:1, needles:1}},
  {t:'Protect the arm', x:'No blood pressure cuffs, IV lines or blood draws on the fistula arm. Watch for steal (cold, pale, painful hand on dialysis) and bleeding from needle sites.', p:{grow:1, steal:1}},
];
const PD = [
  {t:'The catheter', x:'A soft silicone (Tenckhoff) catheter is tunneled with two cuffs and its coiled tip sits low in the pelvis, in the rectovesical pouch. The exit site faces down or sideways so it drains and stays clean.', p:{fill:0}},
  {t:'Fill: about 2 L of dialysate', x:'Warm dialysate runs in by gravity over about 10 minutes. It contains glucose (or icodextrin) to pull water, plus lactate or bicarbonate as buffer.', p:{fill:[0, 1], inflow:1}},
  {t:'Dwell: the peritoneum is the filter', x:'For 4-6 hours, urea, creatinine and potassium diffuse from the peritoneal capillaries into the fluid (diffusion); water follows the glucose osmotic gradient (ultrafiltration). Glucose is slowly absorbed, so the pull fades with long dwells.', p:{fill:1, dwell:1}},
  {t:'Drain: more out than went in', x:'The fluid drains out carrying waste and the extra water. CAPD: about 4 manual exchanges a day; APD: a cycler at night.', p:{fill:[1, 0], outflow:1}},
  {t:'Cloudy bag: peritonitis', x:'Cloudy effluent, abdominal pain or fever = PD peritonitis until proven otherwise: effluent cell count over 100 white cells/µL with over 50% neutrophils, Gram stain and culture. Treat with intraperitoneal antibiotics covering Gram-positive and Gram-negative organisms.', p:{fill:1, cloudy:1}},
];
export const DEMOS = {foley:{n:'Urethral (Foley) catheter', steps:FOLEY, draw:drawFoley}, coude:{n:'Coudé-tip catheter', steps:COUDE, draw:drawFoley}, spc:{n:'Suprapubic catheter', steps:SPC, draw:drawSPC},
  cbi:{n:'Continuous bladder irrigation', steps:CBI, draw:drawCBI}, nephR:{n:'Percutaneous nephrostomy', steps:NEPH, draw:drawNeph}, stentR:{n:'Ureteral (double-J) stent', steps:STENT, draw:drawStent},
  hd:{n:'Tunneled dialysis catheter', steps:HD, draw:drawHD}, fem:{n:'Femoral dialysis catheter and CRRT', steps:FEM, draw:drawFem}, avf:{n:'Arteriovenous fistula', steps:AVF, draw:drawAVF}, pd:{n:'Peritoneal dialysis', steps:PD, draw:drawPD}};

// ---------- params: [a, b] animates from a to b over the step ----------
const pv = (p, k, f, d = 0) => { const v = p[k]; if (v == null) return d; return Array.isArray(v) ? lerp(v[0], v[1], ease(f)) : v; };

function drawFoley(p, t, f) {
  bg('Side view (sagittal) of the male pelvis');
  if (p.female) return drawFemale(t, f);
  const full = p.block ? 0.5 + 0.5 * cl(t / 6) : p.drain ? 0.35 : 0.6;
  pelvisM({lift:pv(p, 'lift', f) > 0.5, bph:p.bph, full, urineCol:p.bio ? '#b8a84a' : '#c8a83a'}, t);
  const U = pv(p, 'lift', f) > 0.5 ? UR_LIFT : UR_M;
  if (p.labels) {
    tag('Bladder neck', 50, 30, 30, 22); tag('Prostatic urethra', 50, 35, 31, 33); tag('Membranous (external sphincter)', 49.6, 41, 28, 44); tag('Bulbar urethra: the bend', 54, 47.6, 47, 60);
    tag('Penile (pendulous) urethra', 73, 56, 84, 52); tag('Meatus', 73.5, 64, 84, 66); line(U, 0, 1, 1.2, '#ffd166');
    note('A soft catheter follows these curves, so the bend you see in a man is real', 50, 72.5);
    return;
  }
  // catheter advances from the meatus: a = fraction of the urethra (from the meatus) covered; tip goes on into the bladder
  let a = pv(p, 'adv', f, 1); if (p.stuck) a = Math.min(a, 0.9) + (a >= 0.9 ? Math.sin(t * 9) * 0.006 : 0);
  const inB = Math.max(0, (a - 0.9) / 0.1), tipU = Math.min(1, a / 0.9);
  const cat = p.coude ? '#ffb347' : '#ffd24a';
  // inside the urethra (drawn meatus -> tip), then the part in the bladder
  tubeC(U, 1 - tipU, 1, 1.0, cat);
  const seat = p.seat || p.drain || p.bio || p.block ? 1 : 0;
  const neck = U.at(0), up = [0, -1];
  let tip = U.at(1 - tipU);
  if (inB > 0) { const L = 6 * inB - seat * 1.2; tip = [neck[0] + (p.coude ? 1.6 : 0.3) * inB, neck[1] - L]; ctx.beginPath(); ctx.moveTo(X(neck[0]), X(neck[1])); ctx.lineTo(X(tip[0]), X(tip[1])); ctx.lineWidth = X(1); ctx.strokeStyle = cat; ctx.stroke(); }
  if (p.coude && tipU > 0.2) { const d = inB > 0 ? [0.6, -1] : U.dir(1 - tipU).map(v => -v); dot(tip[0] + d[0] * 0.6 + 0.6, tip[1] + d[1] * 0.6 - 0.4, 0.7, '#ff7a3a'); txt('coudé tip up', tip[0] + 3, tip[1] - 1.5, '#ffb37a', 2, 'left'); }
  if (p.stuck && a >= 0.88) { warn('Straight tip jams against the prostate ridge', 50, 8); dot(tip[0], tip[1], 1.4, 'rgba(255,60,60,.5)'); }
  // balloon
  const bal = pv(p, 'bal', f, 0);
  if (bal > 0) {
    let bc;
    if (p.wrong) { bc = U.at(0.33); ell(bc[0], bc[1], 1 + 2.2 * bal, 0.8 + 1.4 * bal, 'rgba(255,90,90,.75)', '#ff4040'); warn('Balloon in the urethra: STOP and deflate', 50, 8); for (let i = 0; i < 8; i++) dot(bc[0] + Math.sin(i * 2.3 + t) * 3, bc[1] + 2 + (t * 3 + i) % 6, 0.35, '#c01818'); }
    else { bc = [neck[0] + 0.2, neck[1] - 2.2 + seat * 0.6]; ell(bc[0], bc[1], 2.6 * bal, 2.1 * bal, 'rgba(200,230,255,.55)', '#cfe9ff'); if (f < 0.6 && !seat) txt('10 mL sterile water', bc[0] - 4, bc[1] - 3.5, '#cfe9ff', 2, 'right'); }
  }
  // outside: the drainage tube (to the bag) once the catheter is in
  const mea = U.at(1);
  if (a >= 1 || p.drain || p.bio || p.block) {
    const T = curve([mea, [mea[0] + 1, mea[1] + 3.5], [82, 69], [89, 63], [92, 57.4]]); tubeC(T, 0, 1, 0.9, cat);
    bagD(92, 64, p.block ? 0.12 : 0.15 + (p.drain ? cl(t / 30) * 0.4 : 0), p.bio ? '#b8a84a' : '#d8b840', 'Below the bladder');
    if ((p.drain || p.bio) && !p.block) { const full = curve([tip, neck, ...U.s.filter((_, i) => i % 10 === 0), ...T.s.filter((_, i) => i % 10 === 0)]); flowDots(full, t, 30, 0.05, '#ffe27a', 0.38); }
    if (p.drain) { txt('Secured to thigh', 86, 55, '#cfd8e1', 1.9, 'center'); }
  }
  if (p.flowBack && a > 0.9) { const fb = curve([[neck[0], neck[1] - 1], neck, ...U.s.filter((_, i) => i % 10 === 0)]); flowDots(fb, t, 14, 0.08, '#ffe27a', 0.35, 0, Math.min(1, t / 2)); note('Urine in the tubing: keep pushing to the hub before inflating', 50, 72.5, '#ffd166'); }
  if (p.bio) { const days = 1 + Math.floor(cl(t / 12) * 13); clock(`Catheter day ${days}`); const n = 6 + days * 5; for (let i = 0; i < n; i++) { const u = 1 - (i / n) * cl(t / 12 + 0.1); const q = U.at(u); dot(q[0] + Math.sin(i * 7.1) * 0.9, q[1] + Math.cos(i * 3.3) * 0.9, 0.42, i % 3 ? 'rgba(120,220,120,.85)' : 'rgba(80,180,90,.85)'); }
    txt('Bacteria climb the outside (biofilm)', 76, 46, '#8fe88f', 2, 'left'); note('Risk of bacteriuria rises ~3-7% per catheter day: remove it early', 50, 72.5, '#8fe88f'); }
  if (p.block) { warn('No urine + pain/bypassing = blocked, not oliguria', 50, 8); dot(neck[0], neck[1] - 2, 1.3, '#5a0a0a'); txt('clot', neck[0] - 3, neck[1] - 3, '#ff9a9a', 2, 'right'); }
  if (!p.labels && !p.bio && !p.block && !p.flowBack) note(p.coude ? 'Tip at 12 o\'clock rides over the ridge' : a < 1 ? 'Advancing…' : '', 50, 72.5);
}
function drawFemale(t, f) {
  blob([[58, 22], [64, 24], [65, 33], [61, 38], [56, 36], [55, 28]], '#c9c3b0', '#8d877a'); txt('Pubic bone', 60, 30, '#3a352a', 1.9, 'center', true);
  blob([[34, 14], [44, 10], [52, 14], [54, 24], [50, 31], [40, 30], [33, 24]], '#4a3a3e', '#d0a0a8', 0.5); txt('Bladder', 43, 20, '#f0d0d8', 2.2, 'center', true);
  blob([[30, 24], [37, 26], [38, 34], [36, 40], [31, 38]], '#7a4a62', '#a07090'); txt('Uterus', 30, 22, '#e0b0d0', 2);
  const U = curve([[49, 31], [51, 35], [53, 39.5]]); line(U, 0, 1, 2.4, 'rgba(240,184,168,.5)');
  blob([[44, 33], [47, 34], [50, 46], [47, 52], [43, 42]], '#6a3a4a', '#8a5a6a'); txt('Vagina', 41, 48, '#e0b0c0', 2, 'right');
  tag('Urethra 3-4 cm, almost straight', 52, 36, 66, 42); tag('Meatus (above the vagina)', 53, 39.5, 66, 48);
  const a = cl(t / 4); tubeC(curve([[60, 50], [55, 42], [53, 39.5], [51, 35], [49, 31], [48, 26]]), 1 - a, 1, 1, '#ffd24a');
  if (a >= 1) ell(48.4, 27, 2.4, 1.9, 'rgba(200,230,255,.55)', '#cfe9ff');
  note('Short straight path: no bend to follow', 50, 72.5);
}
function drawSPC(p, t, f) {
  bg('Side view of the lower abdomen');
  const full = pv(p, 'full', f, 0.5);
  pelvisM({full: full, urineCol:'#c8a83a'}, t);
  // abdominal wall and bowel pushed up by a full bladder
  ctx.fillStyle = 'rgba(200,160,140,.35)'; ctx.fillRect(X(66), X(0), X(4), X(24)); txt('Abdominal wall', 71, 5, '#e0c0b0', 1.9, 'left');
  for (let i = 0; i < 5; i++) ell(48 + i * 3.4, 6 - full * 3 + (i % 2) * 2, 2.4, 1.8, '#8a5a40', '#b07a5a', 0, 0.3); txt('Bowel', 44, 4, '#d0a080', 2, 'right');
  ctx.setLineDash([X(0.6), X(0.6)]); line(curve([[40, 14 - full * 6], [54, 12 - full * 7], [66, 14 - full * 4]]), 0, 1, 0.25, '#b08070'); ctx.setLineDash([]); txt('Peritoneum lifted', 52, 9 - full * 7 + 6, '#c09080', 1.8);
  if (p.us) { blob([[74, 12], [80, 12], [80, 20], [74, 20]], '#3a4a58', '#8aa'); txt('Ultrasound', 82, 16, '#cfe', 2, 'left'); ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(X(74), X(16)); ctx.lineTo(X(52), X(8)); ctx.lineTo(X(52), X(26)); ctx.closePath(); ctx.fillStyle = '#9fe6f4'; ctx.fill(); ctx.globalAlpha = 1; note('Bladder right under the skin, no bowel between', 50, 72.5, '#9fe6f4'); }
  const s = pv(p, 'spc', f, 0);
  if (s > 0) {
    const path = curve([[86, 12], [70, 17], [60, 22], [55, 24]]); tubeC(path, 1 - s, 1, 0.9, '#ffd24a'); if (s >= 0.98) { ell(54, 24, 2.3, 1.9, 'rgba(200,230,255,.55)', '#cfe9ff'); }
    tag('2 finger-breadths above the symphysis, midline', 69, 17.4, 78, 28);
    if (p.drain) { flowDots(curve([[55, 24], [60, 22], [70, 17], [86, 12], [92, 20], [92, 56]]), t, 24, 0.06, '#ffe27a', 0.38); line(curve([[86, 12], [92, 20], [92, 56]]), 0, 1, 0.9, '#ffd24a'); bagD(92, 62, 0.2 + cl(t / 20) * 0.4, '#d8b840'); clock('Track matures in 4-6 weeks'); }
  }
}
function drawCBI(p, t, f) {
  bg('Bladder seen from the front, with a 3-way catheter');
  const blockT = p.block ? cl(t / 6) : 0, full = p.block ? 0.4 + 0.6 * blockT : 0.4;
  const clear = pv(p, 'clear', f, 0); const col = p.run ? `rgb(${Math.round(lerp(140, 230, clear))},${Math.round(lerp(30, 150, clear))},${Math.round(lerp(40, 140, clear))})` : '#7a1a1e';
  bladderCor(46, 36, full + 0.8, col);
  blob([[40, 43], [52, 43], [53, 50], [46, 52], [39, 50]], '#c88a6a', '#e0a888'); txt('Prostate (resected bed)', 56, 49, '#f0c8a8', 2, 'left');
  const cath = curve([[46, 70], [46, 52], [46, 42], [46, 35.5]]); tubeC(cath, 0, 1, 1.4, '#58b7ff'); ell(46, 39, 2.6, 2, 'rgba(200,230,255,.55)', '#cfe9ff');
  if (p.clots || (p.run && clear < 0.5)) for (let i = 0; i < (p.clots ? 7 : Math.round(6 * (1 - clear * 2))); i++) ell(38 + (i * 37) % 17, 30 + (i * 13) % 8 + Math.sin(t + i) * 0.4, 1.4, 1, '#3a0508', '#5a1010');
  // inflow from high bags, outflow to a low bag
  const inl = curve([[13, 15], [22, 28], [36, 60], [45, 66], [45.4, 52], [45.4, 36]]), out = curve([[46.6, 36], [46.6, 52], [47, 66], [62, 66], [80, 60]]);
  ctx.fillStyle = 'rgba(220,240,255,.35)'; ctx.fillRect(X(8), X(6.5), X(10), X(8.5)); txt('Saline 3 L (hung high)', 4, 18.5, '#cfe9ff', 2, 'left');
  line(curve([[13, 15], [22, 28], [36, 60], [45, 66]]), 0, 1, 0.6, 'rgba(220,240,255,.8)');
  line(curve([[47, 66], [62, 66], [80, 60]]), 0, 1, 0.9, col);
  bagD(86, 60, p.block ? 0.2 : 0.2 + (p.run ? cl(t / 25) * 0.5 : 0), col, 'Outflow');
  if (p.lumens) { ell(18, 48, 9, 9, '#58b7ff', '#cfe9ff'); ell(18, 49.5, 5.2, 5, '#122', null); ell(13.5, 43.5, 1.6, 1.6, '#e8f6ff'); ell(22.5, 43.5, 1.3, 1.3, '#cfe9ff'); txt('Drainage (big)', 18, 50, '#cfd8e1', 1.9); txt('Inflow', 12.4, 40.4, '#e8f6ff', 1.8); txt('Balloon', 24, 40.4, '#cfe9ff', 1.8); txt('Cross-section', 18, 60.5, '#9fb3c0', 1.9); }
  if (p.run || p.block) flowDots(inl, t, 22, 0.08, '#e8f6ff', 0.4, 0.15, 1);
  if (p.run && !p.block) flowDots(out, t, 22, 0.08, col, 0.45);
  if (p.run) note(clear > 0.5 ? 'Outflow light pink (rosé): rate is right' : 'Dark with clots: run it faster', 50, 72.5, '#ffb0b8');
  if (p.calc) { txt('Out 4,000 mL − irrigation in 3,200 mL = urine 800 mL', 50, 6, '#ffd166', 2.4, 'center', true); }
  if (p.block) { warn('Outflow blocked while inflow runs: STOP IRRIGATION', 50, 6); txt(`Bladder pressure rising${blockT > 0.6 ? ': pain, spasm, bypassing' : ''}`, 50, 10.5, '#ff9a9a', 2.2); }
}
function drawNeph(p, t, f) {
  bg('Right kidney from behind (patient prone)');
  const h = pv(p, 'hydro', f, 0); kidneyCor({hydro:h, pus:p.pus}); line(URETER, 0, 1, 1.6 + h, '#e8d070'); bladderCor(60, 66, 0.3);
  if (p.stone) { ell(44, 47, 1.6, 1.2, '#c8b070', '#8a7040'); tag('Stone', 44, 47, 52, 44, '#e0d0a0'); }
  if (p.pus) for (let i = 0; i < 10; i++) dot(24 + (i * 7) % 10, 26 + (i * 5) % 6, 0.5, 'rgba(240,240,200,.8)');
  ctx.setLineDash([X(0.8), X(0.8)]); line(curve([[22, 6], [20, 26], [23, 48]]), 0, 1, 0.2, 'rgba(255,255,255,.4)'); ctx.setLineDash([]); txt('Brödel\'s line (less vascular)', 6, 6, '#cfd8e1', 1.9, 'left');
  const nd = pv(p, 'needle', f, 0), ndl = curve([[2, 62], [12, 50], [19, 39], [26, 30]]);
  if (nd > 0) { line(ndl, 0, nd, 0.5, '#e8eef3'); tag('Posterior lower-pole calyx', 19, 39, 24, 52); if (!p.pig) note('Needle end-on through the papilla, not the infundibulum', 50, 72.5); }
  const pg = pv(p, 'pig', f, 0);
  if (pg > 0) { tubeC(ndl, 0, 1, 0.9, '#f3f6f8'); ctx.beginPath(); ctx.arc(X(28), X(28.5), X(2.2), 0, Math.PI * 2 * pg * 0.9); ctx.lineWidth = X(0.9); ctx.strokeStyle = '#f3f6f8'; ctx.stroke(); if (pg > 0.9) txt('Locking pigtail', 28, 23.5, '#e8eef3', 2); }
  if (p.drain) { const out = curve([[26, 30], [19, 39], [12, 50], [2, 62]]); flowDots(out, t, 18, 0.08, p.pus ? '#e8e0a0' : '#ffe27a', 0.45); bagD(8, 66, 0.15 + cl(t / 20) * 0.4, '#c8c070', ''); note('Pressure off: pelvis and calyces shrink, sepsis can settle', 50, 72.5, '#9fe6f4'); }
}
function drawStent(p, t, f) {
  bg('Right kidney, ureter and bladder from the front');
  const h = pv(p, 'hydro', f, 0); kidneyCor({hydro:h}); line(URETER, 0, 1, 1.6 + h * 0.8, '#e8d070'); const full = p.reflux ? 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.2)) : 0.45; bladderCor(60, 66, full);
  if (p.stone) { ell(44, 47, 1.6, 1.2, '#c8b070', '#8a7040'); tag('Stone', 44, 47, 52, 44, '#e0d0a0'); }
  const s = pv(p, 'stent', f, 0), ST = curve([[32, 31], [40, 36], [43.6, 46], [43.6, 56], [47, 64], [55, 66]]);
  if (s > 0) {
    line(ST, 1 - s, 1, 0.55, '#58b7ff');
    if (s > 0.98) { for (const [x, y] of [[29, 30], [57, 64.6]]) { ctx.beginPath(); ctx.arc(X(x), X(y), X(1.8), 0, Math.PI * 1.8); ctx.lineWidth = X(0.55); ctx.strokeStyle = p.encrust ? '#c8b890' : '#58b7ff'; ctx.stroke(); } tag('Renal curl', 29, 30, 38, 18); tag('Bladder curl', 57, 64.6, 70, 56); }
    if (p.encrust) { for (let i = 0; i < 30; i++) { const q = ST.at(i / 30); dot(q[0] + Math.sin(i) * 0.3, q[1], 0.5, '#d8c8a0'); } warn('Forgotten stent: encrusted and blocked', 50, 8); clock('Month 9'); }
  }
  if (p.flow) { flowDots(ST, t, 26, 0.07, '#ffe27a', 0.4); note('Urine passes through and around the stent', 50, 72.5); }
  if (p.reflux) { const up = Math.sin(t * 1.2) > 0.2; flowDots(ST, t, 20, 0.07, up ? '#ff9a6a' : '#ffe27a', 0.4, 0, 1, up); txt(up ? 'Voiding: bladder squeezes, urine pushed UP the stent' : 'Filling', 60, 54, up ? '#ff9a6a' : '#cfd8e1', 2.1); if (up) txt('Flank ache on voiding', 10, 50, '#ff9a6a', 2.2, 'left', true); }
}
function drawHD(p, t, f) {
  bg('Neck and chest from the front');
  blob([[18, 16], [44, 12], [60, 14], [62, 17], [44, 16], [20, 20]], '#d8d0bc', '#9a947f'); txt('Clavicle', 22, 15, '#3a352a', 1.9, 'left', true);
  line(curve([[38, 0], [40, 14], [44, 26], [46, 34]]), 0, 1, 3.2, '#4a3c9a'); txt('Right IJ', 34, 6, '#b0a8ff', 2.1, 'right');
  line(curve([[46, 34], [47, 42], [48, 48]]), 0, 1, 4.6, '#4a3c9a'); txt('SVC', 52, 40, '#b0a8ff', 2.1, 'left');
  blob([[42, 48], [52, 46], [56, 54], [52, 62], [42, 62], [38, 55]], '#5a3c8a', '#8a6ad0'); txt('Right atrium', 47, 66, '#c0a8ff', 2.1);
  const path = curve([[24, 38], [30, 30], [36, 20], [40, 14], [43, 24], [46, 34], [47.5, 45], [48, 50]]);
  tubeC(path, 0, 1, 1.4, p.rev ? '#4a6aff' : '#ff5b4a');
  if (p.tunnel) { ctx.globalAlpha = 0.25; line(path, 0, 0.45, 3.4, '#e0c0b0'); ctx.globalAlpha = 1; dot(31.5, 28, 1.1, '#f2efe6'); tag('Dacron cuff', 31.5, 28, 14, 30); tag('Exit site', 24, 38, 10, 44); tag('Subcutaneous tunnel', 36, 20, 12, 24); }
  line(curve([[24, 38], [18, 48], [14, 60]]), 0, 1, 1, '#ff5b4a'); line(curve([[24, 38], [22, 50], [22, 62]]), 0, 1, 1, '#4a6aff'); txt('Red: from patient', 12, 64, '#ff8a7a', 1.9, 'center'); txt('Blue: back to patient', 24, 66, '#8aa0ff', 1.9, 'center');
  const side = path.at(0.86), tip = path.at(1);
  if (p.route && !p.flow && !p.lock && !p.tunnel) { tag('Tip in the upper right atrium', tip[0], tip[1], 62, 52); }
  if (p.flow) {
    for (let i = 0; i < 8; i++) { const a = (t * 0.6 + i / 8) % 1; dot(lerp(side[0] + 4, side[0] + 0.8, a), lerp(side[1] - 2, side[1], a), 0.45, '#ff4030'); }
    for (let i = 0; i < 8; i++) { const a = (t * 0.6 + i / 8) % 1; dot(lerp(tip[0], tip[0] + 2, a), lerp(tip[1], tip[1] + 8, a), 0.45, p.rev ? '#4a6aff' : '#4a6aff'); }
    flowDots(path, t, 18, 0.08, '#ff6a5a', 0.4, 0, 0.86, true);
    tag(p.rev ? 'Side holes now RETURN clean blood' : 'Side holes: blood drawn out', side[0], side[1], 64, 30);
    tag(p.rev ? 'Tip now DRAWS it straight back' : 'Tip: clean blood returned downstream', tip[0], tip[1], 62, 56);
    if (p.rev) { warn('Recirculation: same blood cleaned twice, dose falls', 50, 6); for (let i = 0; i < 6; i++) { const a = (t * 0.7 + i / 6) % 1; dot(lerp(side[0], tip[0], a), lerp(side[1], tip[1], a), 0.45, '#a060ff'); } }
  }
  if (p.lock) { txt('Lock: heparin or citrate fills each lumen', 50, 6, '#ffd166', 2.3, 'center', true); txt('ASPIRATE the lock before use; never flush it in', 50, 10, '#ffd166', 2.1); for (let i = 0; i < 20; i++) { const q = path.at(i / 20); dot(q[0], q[1], 0.35, '#ffe9a0'); } }
}
function drawFem(p, t, f) {
  bg('Right groin from the front');
  line(curve([[10, 18], [40, 24], [62, 34]]), 0, 1, 1.2, '#d8d0bc'); txt('Inguinal ligament', 12, 15, '#d8d0bc', 2, 'left');
  line(curve([[28, 8], [30, 30], [30, 72]]), 0, 1, 1.6, '#e8d060'); txt('N', 28, 74, '#e8d060', 2.4, 'center', true);
  line(curve([[36, 8], [38, 30], [38, 72]]), 0, 1, 3, '#d0302a'); txt('A', 38, 74, '#ff8a7a', 2.4, 'center', true);
  line(curve([[44, 8], [46, 30], [46, 72]]), 0, 1, 4, '#4a3c9a'); txt('V', 46, 74, '#b0a8ff', 2.4, 'center', true);
  txt('Lateral → medial: Nerve, Artery, Vein (NAVEL)', 70, 8, '#cfd8e1', 2, 'center');
  for (let i = 0; i < 6; i++) ell(38, 32 + i * 6, 1.6 + 0.4 * Math.sin(t * 7 + i), 0.5, 'rgba(255,80,60,.25)');
  const s = pv(p, 'seld', f, 0);
  const path = curve([[70, 60], [56, 46], [46.2, 36], [45.6, 20]]);
  const stage = s * 4;
  if (stage > 0 && stage < 1) { line(path, 0, stage * 0.55, 0.5, '#e8eef3'); note('1. Needle: dark, non-pulsatile blood', 50, 72.5); }
  else if (stage >= 1 && stage < 2) { line(path, 0, 0.55, 0.5, '#e8eef3'); line(path, 0.45, 0.45 + (stage - 1) * 0.55, 0.25, '#c0f0ff'); note('2. Guide wire through the needle', 50, 72.5); }
  else if (stage >= 2 && stage < 3) { line(path, 0, 1, 0.25, '#c0f0ff'); line(path, 0, (stage - 2) * 0.6, 1.2, '#b0b8c0'); note('3. Skin nick, dilator over the wire', 50, 72.5); }
  else if (stage >= 3) { tubeC(path, 0, 1, 1.3, '#ff5b4a'); if (stage < 4) note('4. Catheter over the wire, wire out, flush both lumens', 50, 72.5); }
  if (p.crrt) {
    const c = curve([[70, 60], [80, 66], [90, 56], [92, 40], [90, 28]]), r = curve([[90, 28], [84, 20], [76, 30], [70, 60]]);
    ctx.fillStyle = '#2a3a48'; ctx.fillRect(X(86), X(26), X(8), X(16)); txt('Filter', 90, 24, '#cfe9ff', 2); line(c, 0, 1, 0.8, '#ff5b4a'); line(r, 0, 1, 0.8, '#4a6aff');
    flowDots(c, t, 14, 0.1, '#ff6a5a', 0.4); flowDots(r, t, 14, 0.1, '#7a8aff', 0.4);
    for (let i = 0; i < 6; i++) { const a = (t * 0.5 + i / 6) % 1; dot(94 + a * 4, 30 + i * 2, 0.35, '#e8d870'); } txt('Effluent', 96, 46, '#e8d870', 1.9);
    txt('Citrate in before the filter, calcium back into the patient', 50, 6, '#ffd166', 2.1, 'center', true); txt('Pump', 80, 70, '#cfd8e1', 1.9);
  }
  if (p.kink) { warn('Sitting up past ~30-40°: catheter kinks, access alarms', 50, 6); }
}
function drawAVF(p, t, f) {
  bg('Left forearm (palm up)');
  const g = pv(p, 'grow', f, 0);
  blob([[4, 26], [96, 18], [98, 50], [4, 56]], 'rgba(200,150,130,.22)', 'rgba(220,170,150,.4)'); txt('Wrist', 92, 15, '#e0c0b0', 2); txt('Elbow', 8, 22, '#e0c0b0', 2);
  const art = curve([[96, 44], [70, 44], [40, 46], [6, 46]]); line(art, 0, 1, 1.6, '#d0302a'); txt('Radial artery', 72, 49, '#ff8a7a', 2);
  const vein = curve([[84, 42], [80, 36], [60, 32], [30, 30], [4, 30]]); line(vein, 0, 1, 1.2 + g * 2.6, g > 0.5 ? '#6a3c8a' : '#4a3c9a'); txt(g > 0.6 ? 'Arterialized cephalic vein (6+ mm)' : 'Cephalic vein', 40, 27 - g * 1.5, '#c0a8ff', 2);
  ell(84, 42.5, 1.6, 1.6, '#ff5b4a', '#fff', 0, 0.2); tag('Anastomosis', 84, 42.5, 88, 32);
  flowDots(curve([[96, 44], [86, 44], [84, 42], [80, 36], [60, 32], [30, 30], [4, 30]]), t, 30, 0.08 + g * 0.12, '#ff4030', 0.45 + g * 0.2, 0, 1);
  if (p.grow != null && Array.isArray(p.grow)) clock(`Week ${Math.round(g * 8)}`);
  if (p.thrill) { for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(X(84), X(42.5), X(3 + i * 2 + (t * 6) % 2), -1.2, 1.2); ctx.lineWidth = X(0.2); ctx.strokeStyle = `rgba(255,209,102,${0.7 - i * 0.15})`; ctx.stroke(); } txt('Continuous thrill and bruit: whoosh-whoosh-whoosh', 50, 63, '#ffd166', 2.2, 'center', true); const w = curve(Array.from({length:30}, (_, i) => [20 + i * 2, 68 + Math.sin(i * 1.7 + t * 12) * (1 + (i % 6 === 0 ? 1.5 : 0))])); line(w, 0, 1, 0.3, '#ffd166'); }
  if (p.needles) { for (const [x, lab, col] of [[70, 'Arterial needle: to machine', '#ff8a7a'], [40, 'Venous needle: back to patient', '#8aa0ff']]) { const vp = [x, 33 - (x - 40) * 0.05]; line(curve([[x + 6, 14], vp]), 0, 1, 0.5, '#e8eef3'); txt(lab, x + 7, 12, col, 2, 'center'); } arrow(70, 20, 78, 6, '#ff8a7a'); arrow(52, 6, 44, 20, '#8aa0ff'); }
  if (p.steal) { warn('No BP cuff, IV or blood draws on this arm', 50, 6); ell(96, 40, 3, 6, 'rgba(200,220,255,.35)'); txt('Steal: cold, pale, painful hand', 70, 60, '#cfe9ff', 2.1, 'center', true); }
}
function drawPD(p, t, f) {
  bg('Abdomen from the front');
  blob([[14, 6], [86, 6], [92, 40], [80, 70], [20, 70], [8, 40]], 'rgba(120,80,70,.25)', '#a07a6a', 0.5); txt('Peritoneal cavity', 50, 10, '#d0b0a0', 2.1);
  const fill = pv(p, 'fill', f, 0);
  ctx.save(); ctx.beginPath(); ctx.rect(0, X(70 - fill * 46), X(100), X(fill * 46)); ctx.clip(); blob([[14, 6], [86, 6], [92, 40], [80, 70], [20, 70], [8, 40]], p.cloudy ? 'rgba(220,220,200,.65)' : 'rgba(170,220,255,.35)'); ctx.restore();
  for (let i = 0; i < 6; i++) blob([[22 + i * 10, 34 + (i % 2) * 6], [28 + i * 10, 32], [30 + i * 10, 38 + (i % 2) * 6], [24 + i * 10, 40]], 'rgba(170,100,80,.55)', '#c08070', 0.3); txt('Bowel loops', 50, 47, '#e0b0a0', 2);
  const cat = curve([[88, 30], [80, 34], [70, 38], [60, 52], [52, 64]]); tubeC(cat, 0, 1, 0.9, '#f3f6f8'); ctx.beginPath(); ctx.arc(X(50), X(64), X(2), 0, 5.6); ctx.lineWidth = X(0.9); ctx.strokeStyle = '#f3f6f8'; ctx.stroke();
  dot(80, 34, 0.9, '#ffd24a'); dot(72, 37.4, 0.9, '#ffd24a'); if (!fill) { tag('Two cuffs in the tunnel', 76, 35.6, 84, 22); tag('Coiled tip in the pelvis', 50, 64, 30, 60); tag('Exit site points down', 88, 30, 92, 46); }
  if (p.inflow) flowDots(cat, t, 16, 0.1, '#bfe8ff', 0.45);
  if (p.outflow) flowDots(cat, t, 16, 0.1, '#e8e0a0', 0.45, 0, 1, true);
  if (p.dwell) {
    for (let i = 0; i < 12; i++) { const x = 18 + i * 6, y = 28 + (i % 3) * 8, a = (t * 0.6 + i * 0.13) % 1; line(curve([[x - 3, y], [x, y - 1], [x + 3, y]]), 0, 1, 0.8, '#c0302a'); dot(x, y + a * 6, 0.45, i % 3 === 0 ? '#ffb000' : i % 3 === 1 ? '#80e0ff' : '#ff6a9a'); }
    txt('Urea, creatinine, K⁺ diffuse out of capillaries into the fluid', 50, 66, '#9fe6f4', 2.1, 'center', true); txt('Water follows the glucose (ultrafiltration)', 50, 69.8, '#9fe6f4', 2.1, 'center');
    clock(`Dwell ${Math.floor(cl(t / 12) * 6)} h`);
  }
  if (p.fill != null && Array.isArray(p.fill) && p.inflow) note('2 L warm dialysate runs in', 50, 72.5);
  if (p.outflow) { bagD(92, 62, 0.2 + (1 - fill) * 0.55, '#e8e0a0', 'Drain bag'); note('2.4 L drains: 400 mL ultrafiltration removed', 50, 72.5, '#ffd166'); }
  if (p.cloudy) { bagD(92, 62, 0.7, 'rgba(230,230,210,.95)', 'Cloudy'); warn('Cloudy effluent = peritonitis until proven otherwise', 50, 6); }
}

// ---------- the card ----------
let st = null, raf = 0;
export function openDemo(k, popup, onShow) {
  const D = DEMOS[k]; if (!D) return;
  st = {k, i:0, t0:performance.now(), play:false, D, onShow};
  const host = popup('popX', '▶ How it works: ' + D.n);
  host.innerHTML = `<div class="cellwrap"><canvas id="dxcv"></canvas></div>
    <div class="bar dxnav" style="margin:6px 0;align-items:center"><button class="btn sm" data-dx="prev">◀ Back</button><span id="dxn" class="small" style="min-width:56px;text-align:center"></span><button class="btn sm go" data-dx="next">Next ▶</button><button class="btn sm" data-dx="play" aria-pressed="false">⏯ Play all</button><button class="btn sm" data-dx="again">↻ Replay step</button>${onShow ? '<button class="btn sm" data-dx="show">📍 Show in the body</button>' : ''}</div>
    <div class="dxdots" id="dxdots"></div><h3 id="dxt" style="margin:6px 0 2px"></h3><p id="dxx" style="margin:4px 0"></p>
    <details class="grp" style="margin-top:6px"><summary>All steps</summary><ol id="dxall" style="margin:4px 0 6px;padding-left:20px;font-size:13.5px"></ol></details>`;
  host.querySelector('.dxnav').onclick = e => { const b = e.target.closest('[data-dx]'); if (!b) return; const a = b.dataset.dx;
    if (a === 'prev') go(st.i - 1); else if (a === 'next') go(st.i + 1); else if (a === 'again') go(st.i); else if (a === 'show') st.onShow?.(); else if (a === 'play') { st.play = !st.play; b.setAttribute('aria-pressed', st.play); if (st.play) go(st.i); } };
  host.querySelector('#dxall').innerHTML = D.steps.map((s, i) => `<li><a href="#" data-i="${i}">${esc(s.t)}</a></li>`).join('');
  host.querySelector('#dxall').onclick = e => { const a = e.target.closest('[data-i]'); if (!a) return; e.preventDefault(); go(+a.dataset.i); };
  host.querySelector('#dxdots').onclick = e => { const a = e.target.closest('[data-i]'); if (a) go(+a.dataset.i); };
  st.host = host; go(0);
  cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
}
function go(i) {
  const D = st.D; const ni = cl(i, 0, D.steps.length - 1); if (st.host?.isConnected && ni !== st.i) st.prev = {i:st.i, t0:st.t0, at:performance.now()}; st.i = ni; st.t0 = performance.now(); const s = D.steps[st.i];
  st.host.querySelector('#dxt').textContent = `${st.i + 1}. ${s.t}`; st.host.querySelector('#dxx').textContent = s.x; st.host.querySelector('#dxn').textContent = `${st.i + 1} / ${D.steps.length}`;
  st.host.querySelector('#dxdots').innerHTML = D.steps.map((_, j) => `<button class="dxd${j === st.i ? ' on' : ''}${j < st.i ? ' done' : ''}" data-i="${j}" aria-label="Step ${j + 1}"></button>`).join('');
}
function loop(now) {
  const host = st?.host; if (!host || !host.isConnected || !host.closest('.pop')?.classList.contains('on')) { raf = 0; return; }
  const cv = host.querySelector('#dxcv'); if (!cv) { raf = 0; return; }
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  if (r.width > 0) {
    if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
    ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); K = Math.min(r.width / 100, r.height / 75);
    ctx.save(); ctx.translate((r.width - 100 * K) / 2, (r.height - 75 * K) / 2);
    const t = (now - st.t0) / 1000, s = st.D.steps[st.i], f = cl(t / (s.d || 4));
    // smooth hand-over between steps: the old scene keeps moving while the new one fades in over it
    const pv = st.prev, fade = pv ? cl((now - pv.at) / 550) : 1;
    if (pv && fade < 1) {
      const ps = st.D.steps[pv.i], pt = (now - pv.t0) / 1000; WQ = []; try { st.D.draw(ps.p || {}, pt, cl(pt / (ps.d || 4))); } catch (e) {} words(st.k + pv.i);
      const off = st.off ||= document.createElement('canvas'); if (off.width !== cv.width || off.height !== cv.height) { off.width = cv.width; off.height = cv.height; }
      const main = ctx; ctx = off.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, off.width, off.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.translate((r.width - 100 * K) / 2, (r.height - 75 * K) / 2);
      WQ = []; try { st.D.draw(s.p || {}, t, f); } catch (e) { console.warn(e); } words(st.k + st.i);
      ctx = main; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = ease(fade); ctx.drawImage(off, 0, 0); ctx.restore();
    } else { st.prev = null; WQ = []; try { st.D.draw(s.p || {}, t, f); } catch (e) { console.warn(e); } words(st.k + st.i); }
    ctx.globalAlpha = 1;
    // step timer while playing all
    if (st.play) { const need = Math.max(8, s.x.length / 22); ctx.fillStyle = 'rgba(159,230,244,.75)'; ctx.fillRect(0, X(75) - 3, X(100) * cl(t / need), 3); }
    ctx.restore();
    if (st.play && t > Math.max(8, s.x.length / 22)) { if (st.i < st.D.steps.length - 1) go(st.i + 1); else { st.play = false; host.querySelector('[data-dx=play]')?.setAttribute('aria-pressed', 'false'); } }
  }
  raf = requestAnimationFrame(loop);
}
