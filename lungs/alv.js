// Alveoli close-up: one acinus (a terminal bronchiole, its alveoli and their capillaries) drawn live for the chosen lobe.
// It breathes with the simulation and shows what the disease is doing at the level of gas exchange:
// fluid, pus, collapse, hyaline membranes, broken walls, thick walls, overstretching, empty capillaries, CO on haemoglobin.
import {Sx, onVent} from './phys.js?v=175';
import {current} from './path.js?v=175';
import {VQ} from './vq.js?v=175';
import {LOBES} from './path.js?v=175';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let pop = null, lobe = 2, cv = null, info = null, t0 = performance.now();
// fixed layout of 9 alveoli around an alveolar duct (unit coordinates)
const ALV = [[0.36, 0.30, 0.10], [0.50, 0.22, 0.11], [0.64, 0.28, 0.10], [0.74, 0.42, 0.105], [0.70, 0.60, 0.11], [0.56, 0.70, 0.105], [0.41, 0.66, 0.11], [0.31, 0.50, 0.1], [0.52, 0.47, 0.105]];
const RBC = Array.from({length:70}, (_, i) => ({a:i / 70, lane:i % 3, sp:0.6 + ((i * 37) % 10) / 25}));
const GAS = Array.from({length:60}, (_, i) => ({i, a:Math.random(), al:i % ALV.length, k:i % 2}));

export function initAlveoli(p) {
  pop = p;
  (function loop() { requestAnimationFrame(loop); if (pop.el.classList.contains('on') && !pop.el.classList.contains('min')) draw(); })();
}
export function openAlveoli(k) {
  if (k !== undefined) lobe = k;
  const c = current();
  if (k === undefined) { let best = -1; for (let i = 0; i < 5; i++) { const s = c.cons[i] + c.lob[i] + (1 - (VQ.Q[i] ?? 1)) + c.col[i < 3 ? 0 : 1]; if (s > best + 0.05) { best = s; lobe = i; } } }
  pop.open('🔬 Alveoli close-up', `<div class="al-chips">${LOBES.map((n, i) => `<button data-l="${i}" aria-pressed="${i === lobe}">${n.replace(' lobe', '').replace('Right ', 'R ').replace('Left ', 'L ')}</button>`).join('')}</div>
<div class="al-cv"><canvas></canvas></div><div class="al-info"></div>
<div class="al-key"><span><i style="background:#ff4d4d"></i>red cells with O₂</span><span><i style="background:#7a4cc2"></i>red cells without O₂</span><span><i style="background:#5fd4ff"></i>O₂</span><span><i style="background:#c8c8c8"></i>CO₂</span></div>`);
  cv = pop.body.querySelector('canvas'); info = pop.body.querySelector('.al-info');
  pop.body.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { lobe = +b.dataset.l; pop.body.querySelectorAll('[data-l]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
}

function state() {
  const c = current(), side = lobe < 3 ? 0 : 1;
  const s = {
    pus:clamp(c.cons[lobe] * 1.1, 0, 1), collapse:clamp(Math.max(c.lob[lobe], c.col[side] * 0.9), 0, 1), fluid:clamp(c.edema * 0.9, 0, 1),
    ards:clamp(c.ards, 0, 1), emph:clamp(c.emph, 0, 1), fib:clamp(c.fib, 0, 1), ggo:clamp(c.ggo, 0, 1),
    q:clamp(VQ.Q[lobe] ?? 1, 0, 2), v:clamp(VQ.V[lobe] ?? 1, 0, 1.5), spasm:clamp(c.spasm, 0, 1), muc:clamp(c.muc[lobe] || 0, 0, 1),
    over:onVent() ? clamp(((Sx.pplatEst || 0) - 28) / 12, 0, 1) : 0, co:clamp((Sx.pat.COHb || 0) * 2.5, 0, 1), sat:clamp((Sx.SpO2 || 95) / 100, 0.4, 1),
  };
  // compressed lung above a big effusion
  if (c.flu[side] > 400 && (lobe === 2 || lobe === 4)) s.collapse = Math.max(s.collapse, clamp(c.flu[side] / 2000, 0, 0.8));
  return s;
}

function draw() {
  if (!cv) return;
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), W = Math.max(50, Math.round(r.width * d)), H = Math.max(50, Math.round(r.height * d));
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const g = cv.getContext('2d'), s = state(), t = (performance.now() - t0) / 1000, S = Math.min(W, H * 1.25);
  const ox = (W - S) / 2, oy = (H - S * 0.8) / 2, X = u => ox + u * S, Y = v => oy + v * S * 0.8, R = r0 => r0 * S;
  // breathing: alveoli grow with lung volume above FRC
  const vol = clamp((Sx.V - (Sx.pat.C || 0.07) * 5) / 0.6, -0.2, 1.4), breath = 0.92 + 0.1 * vol * (1 - s.fib * 0.6);
  g.fillStyle = '#1a0e10'; g.fillRect(0, 0, W, H);
  // interstitium background
  const bg = g.createRadialGradient(W / 2, H / 2, S * 0.1, W / 2, H / 2, S * 0.7); bg.addColorStop(0, s.fib > 0.3 ? '#4a3430' : '#3a1c20'); bg.addColorStop(1, '#160a0c'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // terminal bronchiole coming in from the top left
  const bw = R(0.06) * (1 - 0.55 * s.spasm);
  g.lineCap = 'round'; g.strokeStyle = '#e8cfc4'; g.lineWidth = bw + R(0.03); g.beginPath(); g.moveTo(X(0.02), Y(0.02)); g.quadraticCurveTo(X(0.2), Y(0.12), X(0.45), Y(0.44)); g.stroke();
  g.strokeStyle = s.spasm > 0.2 ? '#c96a5e' : '#f7e9e2'; g.lineWidth = bw; g.stroke();
  if (s.spasm > 0.2) { g.strokeStyle = 'rgba(200,60,60,.9)'; g.lineWidth = R(0.008); for (let i = 0; i < 6; i++) { const u = 0.08 + i * 0.06, v = 0.05 + i * 0.065; g.beginPath(); g.arc(X(u), Y(v), bw * 0.65, 0, Math.PI * 2); g.stroke(); } }
  if (s.muc > 0.2) { g.fillStyle = 'rgba(214,200,90,.9)'; g.beginPath(); g.ellipse(X(0.25), Y(0.2), bw * 0.5 * s.muc + 2, bw * 0.9 * s.muc + 2, 0.7, 0, 7); g.fill(); }
  // capillaries round each alveolus (drawn first so alveoli sit on top)
  const flow = clamp(s.q, 0, 1.6);
  ALV.forEach(([u, v, r0], i) => {
    const ri = R(r0) * breath * (1 - 0.55 * s.collapse) * (1 + 0.25 * s.emph * (i % 3 === 0 ? 1 : 0)) * (1 + 0.12 * s.over);
    g.strokeStyle = flow < 0.15 ? 'rgba(110,90,95,.8)' : `rgba(${Math.round(150 + 60 * s.sat)},40,${Math.round(70 - 30 * s.sat)},.85)`;
    g.lineWidth = R(0.012) * (1 - 0.5 * s.over) * (1 - 0.6 * s.emph);
    g.beginPath(); g.arc(X(u), Y(v), ri + R(0.012), 0, Math.PI * 2); g.stroke();
  });
  // alveoli
  ALV.forEach(([u, v, r0], i) => {
    const broken = s.emph > 0.3 && (i === 1 || i === 2 || i === 8);
    const ri = R(r0) * breath * (1 - 0.55 * s.collapse) * (1 + 0.25 * s.emph * (i % 3 === 0 ? 1 : 0)) * (1 + 0.12 * s.over);
    const cx = X(u), cy = Y(v);
    // air space
    const air = g.createRadialGradient(cx - ri * 0.3, cy - ri * 0.3, ri * 0.1, cx, cy, ri);
    air.addColorStop(0, '#fff6f2'); air.addColorStop(1, s.collapse > 0.6 ? '#b07a80' : '#f4d6d0');
    g.fillStyle = air; g.beginPath(); g.arc(cx, cy, ri, 0, Math.PI * 2); g.fill();
    // contents: oedema fluid fills from the bottom, pus fills the whole space, ground glass partly
    const fl = clamp(s.fluid * (0.6 + 0.4 * Math.sin(i * 1.7) ** 2) + s.ards * (i % 2 ? 0.8 : 0.3) + s.ggo * 0.35 * (i % 3 === 1 ? 1 : 0.3), 0, 1);
    if (fl > 0.02) { g.save(); g.beginPath(); g.arc(cx, cy, ri, 0, Math.PI * 2); g.clip(); g.fillStyle = 'rgba(240,150,150,.75)'; const lv = cy + ri - 2 * ri * fl; g.fillRect(cx - ri, lv, ri * 2, ri * 2);
      g.fillStyle = 'rgba(255,255,255,.6)'; for (let b = 0; b < 5; b++) { g.beginPath(); g.arc(cx - ri * 0.6 + b * ri * 0.3, lv + 3 + (b % 2) * 3, R(0.006), 0, 7); g.fill(); } g.restore(); }
    if (s.pus > 0.05) { g.save(); g.beginPath(); g.arc(cx, cy, ri, 0, Math.PI * 2); g.clip(); g.fillStyle = `rgba(226,206,140,${0.25 + 0.7 * s.pus})`; g.fill();
      g.fillStyle = 'rgba(120,80,160,.8)'; for (let b = 0; b < Math.round(10 * s.pus); b++) { const a = b * 2.4 + i, rr = ri * (0.2 + 0.6 * ((b * 7) % 10) / 10); g.beginPath(); g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, R(0.007), 0, 7); g.fill(); } g.restore(); }
    // wall: thicker in fibrosis, hyaline membrane in ARDS, thin and broken in emphysema, stretched when overdistended
    g.lineWidth = R(0.009) * (1 + 3 * s.fib) * (1 - 0.4 * s.over);
    g.strokeStyle = s.fib > 0.3 ? '#c9a89a' : '#d79a95';
    if (broken) { g.setLineDash([R(0.04), R(0.03)]); } g.beginPath(); g.arc(cx, cy, ri, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    if (s.ards > 0.2) { g.strokeStyle = `rgba(255,120,170,${0.4 + 0.5 * s.ards})`; g.lineWidth = R(0.008); g.beginPath(); g.arc(cx, cy, ri - R(0.008), 0, Math.PI * 2); g.stroke(); }
  });
  // red cells flowing through the capillary bed from the pulmonary artery (left) to the vein (right)
  const lanes = [0.15, 0.5, 0.85];
  RBC.forEach(b => {
    if (flow > 0.12) b.a = (b.a + 0.0025 * b.sp * flow) % 1;
    const y = Y(lanes[b.lane] * 0.85 + 0.075 + 0.03 * Math.sin(b.a * 12 + b.lane)), x = X(0.04 + 0.92 * b.a);
    const ox2 = clamp((b.a - 0.15) / 0.5, 0, 1) * (flow < 0.12 ? 0 : 1) * (s.v < 0.15 ? 0.15 : 1) * clamp(1 - s.pus * 0.8 - s.collapse * 0.8 - s.fluid * 0.4, 0.1, 1);
    const sat = 0.6 + 0.4 * ox2 * s.sat;
    g.fillStyle = s.co > 0.2 ? `rgb(255,${Math.round(70 + 40 * s.co)},${Math.round(90 + 30 * s.co)})` : `rgb(${Math.round(120 + 135 * sat)},${Math.round(40 + 20 * sat)},${Math.round(200 - 130 * sat)})`;
    g.beginPath(); g.ellipse(x, y, R(0.011), R(0.007), 0.3, 0, 7); g.fill();
  });
  // gas: O2 from the air into the blood, CO2 the other way (slower when walls are thick or full)
  const diff = clamp(1 - 0.7 * s.fib - 0.6 * s.fluid - 0.8 * s.pus - 0.7 * s.collapse - 0.4 * s.ards, 0.05, 1);
  GAS.forEach(m => {
    const [u, v, r0] = ALV[m.al]; m.a += 0.004 * diff * (m.k ? 1 : 0.8) * (flow < 0.12 && m.k === 0 ? 0.1 : 1);
    if (m.a > 1) { m.a = 0; m.al = (m.al + 3) % ALV.length; }
    const ang = m.i * 2.1 + t * 0.3, rr = R(r0) * breath * (m.k === 0 ? 0.3 + 0.9 * m.a : 1.25 - 0.9 * m.a);
    g.fillStyle = m.k === 0 ? '#5fd4ff' : '#c8c8c8';
    g.beginPath(); g.arc(X(u) + Math.cos(ang) * rr, Y(v) + Math.sin(ang) * rr, R(0.0065), 0, 7); g.fill();
  });
  // labels
  g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `${Math.round(11 * d)}px system-ui`;
  g.fillText('terminal bronchiole', X(0.03), Y(0.0) + 12 * d); g.fillText('from pulmonary artery →', X(0.02), Y(0.96)); g.textAlign = 'right'; g.fillText('→ to pulmonary vein', X(0.98), Y(0.96)); g.textAlign = 'left';
  // what is happening
  if (info && (!info._t || t - info._t > 0.5)) { info._t = t; info.innerHTML = describe(s); }
}

function describe(s) {
  const L = [];
  if (s.pus > 0.3) L.push('<b>Pus fills the alveoli</b> (neutrophils, bacteria, fibrin). Blood still flows past but cannot pick up oxygen: <b>shunt</b>, so extra oxygen helps less.');
  if (s.collapse > 0.4) L.push('<b>Alveoli have collapsed</b> (atelectasis or compression). No air reaches them: shunt. PEEP, recruitment, re-expansion or draining the pleura opens them.');
  if (s.fluid > 0.3) L.push('<b>Oedema fluid</b> floods the alveoli from the capillaries (high pressure in heart failure). Froth blocks gas exchange; PEEP pushes fluid back.');
  if (s.ards > 0.3) L.push('<b>ARDS:</b> leaky capillaries flood some alveoli with protein-rich fluid; <b>hyaline membranes</b> (pink lining) form, others collapse. Only part of the lung is open: the "baby lung".');
  if (s.ggo > 0.3) L.push('<b>Ground glass:</b> alveoli partly filled and walls inflamed (viral pneumonia), so air spaces are hazy rather than solid.');
  if (s.emph > 0.3) L.push('<b>Emphysema:</b> alveolar walls are destroyed (dashed) and merge into big floppy spaces with fewer capillaries: less surface for gas exchange and air trapping.');
  if (s.fib > 0.3) L.push('<b>Fibrosis:</b> thick scarred walls slow diffusion and make the lung stiff and small.');
  if (s.q < 0.25) L.push('<b>No blood flow</b> in these capillaries (clot upstream): the air here is wasted (<b>dead space</b>). Oxygen piles up in the alveoli; CO2 is not delivered, so EtCO2 falls.');
  else if (s.q > 1.3) L.push('<b>Extra blood flow</b> is being diverted here from blocked or collapsed areas.');
  if (s.over > 0.2) L.push('<b>Overdistension</b> (plateau above 30): alveoli are stretched thin and their capillaries flattened: volutrauma, more dead space, higher right-heart load.');
  if (s.spasm > 0.3) L.push('<b>Bronchospasm:</b> smooth muscle squeezes the bronchiole; air gets in but struggles to get out (air trapping).');
  if (s.co > 0.2) L.push('<b>Carbon monoxide</b> grabs haemoglobin 200× more tightly than O2: the blood looks cherry red and the pulse oximeter reads normal, but little oxygen is carried.');
  if (!L.length) L.push('<b>Healthy acinus:</b> thin walls (0.5 µm), O2 diffuses into the red cells in about a third of the time they spend in the capillary, and CO2 leaves the other way.');
  return L.map(x => '<p>' + x + '</p>').join('');
}
