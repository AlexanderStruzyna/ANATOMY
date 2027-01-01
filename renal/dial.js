// Dialysis tab: indications, haemodialysis, CRRT with a live circuit (settings, dose, filtration fraction, pressures and
// alarm troubleshooting, anticoagulation), and peritoneal dialysis. "Apply to the patient" starts it in the physiology.
import * as C from './core.js?v=995';
import {P} from './phys.js?v=1032';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const st = {mode:'cvvhdf', qb:200, qd:1000, qrPre:1000, qrPost:0, uf:100, wt:80, hct:30, ac:'citrate', alarm:null};
const MODES = {cvvh:'CVVH: convection only (replacement fluid), good for larger molecules', cvvhd:'CVVHD: diffusion only (dialysate), small solutes', cvvhdf:'CVVHDF: both diffusion and convection', scuf:'SCUF: slow continuous ultrafiltration, fluid removal only'};
const ALARMS = {
  access:{n:'Access pressure very negative', t:'The catheter can not supply the blood flow: kinked or clotted arterial limb, catheter against the vessel wall, patient position, hypovolemia. Reposition, flush, reverse lines if needed, lower Qb.'},
  ret:{n:'Return (venous) pressure high', t:'Resistance returning blood: kinked or clotted venous limb, clot in the venous drip chamber or catheter. Check lines, flush the return limb.'},
  tmp:{n:'Transmembrane pressure rising', t:'The filter is clotting or its pores are fouling. Check anticoagulation, filtration fraction (keep under 20-25%), use more pre-dilution; change the filter if it keeps rising.'},
  blood:{n:'Blood leak detector', t:'Possible filter membrane rupture (pink effluent): stop and do not return blood if confirmed; change the set.'},
  air:{n:'Air in the return line', t:'Stops the blood pump to prevent air embolism. Find the source (loose connection), remove air per protocol.'},
};
export function initDial(UI) {
  const host = $('#p-dial');
  host.innerHTML = `<h2>Dialysis</h2>
  <details class="grp" open><summary>When to start: AEIOU</summary><ul>
    <li><b>A</b>cidosis: severe metabolic acidosis (pH under 7.15-7.2) not responding to treatment</li><li><b>E</b>lectrolytes: refractory hyperkalemia (usually over 6.5, or EKG changes despite treatment)</li>
    <li><b>I</b>ntoxications: methanol, ethylene glycol, lithium, salicylate, metformin, valproate, theophylline (small, water-soluble, low protein binding)</li><li><b>O</b>verload: fluid overload with oxygen failure not responding to diuretics</li>
    <li><b>U</b>remia: pericarditis, encephalopathy, bleeding from uremic platelets (usually BUN over 100, but symptoms matter more)</li></ul>
    <p class="small">Starting earlier without these (STARRT-AKI, AKIKI) did not improve survival.</p></details>
  <details class="grp"><summary>Hemodialysis (intermittent)</summary><ul><li>3-4 h sessions, blood flow 300-450 mL/min, dialysate 500-800 mL/min, about 3 times a week</li><li>Diffusion across a semipermeable membrane down concentration gradients (K bath 2-3, bicarbonate 35)</li><li>Adequacy: Kt/V at least 1.2 per session; urea reduction ratio over 65%</li><li>Intradialytic hypotension: cool dialysate, lower UF rate, sodium profiling; hold antihypertensives before</li>
    <li>Access: AV fistula (best), AV graft, tunneled catheter (most infections)</li><li>Disequilibrium: slow first sessions when urea is very high</li></ul></details>
  <details class="grp" open><summary>CRRT: build and run a circuit</summary>
    <p class="small">For unstable patients: slow, continuous solute and fluid removal over 24 h.</p>
    <select id="dmode">${Object.entries(MODES).map(([k, v]) => `<option value="${k}" ${k === st.mode ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>
    <canvas id="crrtc" aria-label="CRRT circuit"></canvas>
    <div id="dsl"></div><div id="dout" class="why"></div>
    <h3>Anticoagulation</h3><div class="seg" id="dac">${['citrate', 'heparin', 'none'].map(k => `<button class="btn sm" data-a="${k}" aria-pressed="${k === st.ac}">${k === 'citrate' ? 'Regional citrate' : k === 'heparin' ? 'Systemic heparin' : 'None'}</button>`).join('')}</div><div id="dacn" class="small"></div>
    <h3>Alarms: tap one</h3><div class="bar" id="dal">${Object.entries(ALARMS).map(([k, a]) => `<button class="btn sm" data-al="${k}">${esc(a.n)}</button>`).join('')}</div><div id="dalt" class="note"></div>
    <button class="btn go" id="dapply" style="margin-top:8px">Apply these settings to the current patient</button><div id="dapn" class="small"></div></details>
  <details class="grp"><summary>Peritoneal dialysis</summary><ul><li>Dialysate (dextrose 1.5%, 2.5%, 4.25% or icodextrin) dwells in the peritoneum; ultrafiltration by osmosis, solutes by diffusion</li><li>CAPD: 4 manual exchanges a day; APD: a cycler overnight</li>
    <li>Peritonitis: cloudy effluent, pain; effluent WBC over 100 with over 50% neutrophils; intraperitoneal antibiotics</li><li>Preserves residual kidney function; gentle on BP; needs an intact abdomen</li></ul></details>`;
  const sliders = [['qb', 'Blood flow Qb', 80, 300, 10, 'mL/min'], ['qd', 'Dialysate', 0, 3000, 100, 'mL/h'], ['qrPre', 'Replacement pre-filter', 0, 3000, 100, 'mL/h'], ['qrPost', 'Replacement post-filter', 0, 3000, 100, 'mL/h'], ['uf', 'Net fluid removal', 0, 400, 10, 'mL/h'], ['wt', 'Weight', 40, 160, 1, 'kg'], ['hct', 'Hematocrit', 18, 45, 1, '%']];
  $('#dsl').innerHTML = sliders.map(([k, n, a, b, s, u]) => `<div class="rowr"><span>${n}</span><input type="range" min="${a}" max="${b}" step="${s}" value="${st[k]}" data-k="${k}" aria-label="${n}"><b id="dv_${k}">${st[k]} ${u}</b></div>`).join('');
  $('#dsl').oninput = e => { const k = e.target.dataset.k; st[k] = +e.target.value; $('#dv_' + k).textContent = st[k] + ' ' + sliders.find(s => s[0] === k)[5]; calc(); };
  $('#dmode').onchange = e => { st.mode = e.target.value; if (st.mode === 'cvvh') st.qd = 0; if (st.mode === 'cvvhd') { st.qrPre = 0; st.qrPost = 0; } if (st.mode === 'scuf') { st.qd = 0; st.qrPre = 0; st.qrPost = 0; } for (const i of document.querySelectorAll('#dsl input')) { i.value = st[i.dataset.k]; } calc(); };
  $('#dac').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; st.ac = b.dataset.a; $('#dac').querySelectorAll('.btn').forEach(x => x.setAttribute('aria-pressed', x === b)); calc(); };
  $('#dal').onclick = e => { const b = e.target.closest('[data-al]'); if (!b) return; st.alarm = b.dataset.al; $('#dalt').innerHTML = `<b>${esc(ALARMS[st.alarm].n)}.</b> ${esc(ALARMS[st.alarm].t)}`; };
  $('#dapply').onclick = () => {
    const eff = (st.qd + st.qrPre + st.qrPost + st.uf) / 1000 * (st.qrPre ? 1 - st.qrPre / (st.qrPre + st.qb * 60 * (1 - st.hct / 100)) * 0.6 : 1);
    P.dial = {mode:'crrt', eff:st.mode === 'scuf' ? 0.1 : eff, bk:4, bh:32, uf:st.uf};
    if (!C.S.devs?.includes('fem')) C.setDevices([...(C.S.devs || []), 'fem']);
    $('#dapn').textContent = UI.caseId ? `CRRT running on ${UI.case.n}: watch K, bicarbonate, urea and the fluid balance.` : 'No case loaded: pick one in Cases first.';
  };
  calc(); requestAnimationFrame(draw);
}
function calc() {
  const qp = st.qb * 60 * (1 - st.hct / 100);           // plasma flow mL/h
  const quf = st.qrPre + st.qrPost + st.uf;              // ultrafiltrate across the membrane
  const ff = quf / (qp + st.qrPre) * 100;
  const effl = st.qd + quf;
  const predil = st.qrPre ? qp / (qp + st.qrPre) : 1;   // pre-dilution lowers efficiency
  const dose = effl * predil / st.wt;
  const warn = [];
  if (ff > 25) warn.push(`<b style="color:#ff8a7a">Filtration fraction ${ff.toFixed(0)}%: high, the filter will clot.</b> Increase Qb, move replacement pre-filter, or lower convective flow.`);
  if (dose < 20) warn.push(`<b style="color:#ffd166">Dose ${dose.toFixed(0)} mL/kg/h: under the 20-25 target</b> (prescribe about 25-30 to deliver 20-25 after downtime).`);
  if (dose > 35) warn.push(`Dose ${dose.toFixed(0)} mL/kg/h: higher doses (RENAL, ATN trials) did not improve survival and remove more phosphate, drugs and nutrients.`);
  $('#dout').innerHTML = `Effluent <b>${effl} mL/h</b> · delivered dose <b>${dose.toFixed(1)} mL/kg/h</b> (target 20-25) · filtration fraction <b>${ff.toFixed(0)}%</b> (keep under 20-25%) · net removal <b>${st.uf * 24 / 1000} L/day</b>${warn.length ? '<br>' + warn.join('<br>') : ''}`;
  $('#dacn').innerHTML = {citrate:'Citrate infused before the filter binds calcium (no clotting in the circuit); calcium is replaced after. Longer filter life and less bleeding than heparin. Watch for citrate accumulation in liver failure (total/ionized Ca over 2.5) and for alkalosis.', heparin:'Systemic heparin: risks bleeding and HIT; monitor aPTT or anti-Xa.', none:'No anticoagulation: for bleeding patients; expect shorter filter life; maximize pre-dilution and Qb.'}[st.ac];
}
// animated circuit: catheter -> pump -> (citrate, pre-dilution) -> filter -> (post-dilution, calcium) -> air trap -> back
function draw(t) {
  const cv = $('#crrtc'); if (!cv) return; requestAnimationFrame(draw);
  const {w:W, h:H} = window.__lite?.size ? __lite.size(cv) : {w:cv.clientWidth, h:cv.clientHeight}; if (!W) return;      // (0 while its tab is closed; ../lite.js knows the size without a new layout of the page)
  const r = devicePixelRatio || 1; if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
  const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
  const X = f => f * W, Y = f => f * H;
  const path = [[0.08, 0.5], [0.08, 0.18], [0.3, 0.18], [0.55, 0.18], [0.55, 0.82], [0.3, 0.82], [0.08, 0.82], [0.08, 0.5]];
  g.lineWidth = 5; g.strokeStyle = '#7a1a1a'; g.beginPath(); path.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke();
  // moving cells
  const L = path.slice(1).map((p, i) => Math.hypot((p[0] - path[i][0]) * W, (p[1] - path[i][1]) * H)), tot = L.reduce((a, b) => a + b, 0);
  g.fillStyle = '#ff4a3a';
  for (let k = 0; k < 26; k++) {
    let d = ((t / 1000 * st.qb * 0.6 + k * tot / 26) % tot), i = 0; while (d > L[i]) { d -= L[i]; i++; }
    const a = path[i], b = path[i + 1], f = d / L[i]; g.beginPath(); g.arc(X(a[0] + (b[0] - a[0]) * f), Y(a[1] + (b[1] - a[1]) * f), 3, 0, 7); g.fill();
  }
  // filter
  g.fillStyle = '#1d3a4a'; g.strokeStyle = '#7fd3e6'; g.lineWidth = 2; g.fillRect(X(0.5), Y(0.36), X(0.1), Y(0.3)); g.strokeRect(X(0.5), Y(0.36), X(0.1), Y(0.3));
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(X(0.51 + i * 0.016), Y(0.37)); g.lineTo(X(0.51 + i * 0.016), Y(0.65)); g.strokeStyle = '#356a7a'; g.stroke(); }
  // pump
  g.save(); g.translate(X(0.3), Y(0.18)); g.rotate(t / 1000 * st.qb / 40); g.strokeStyle = '#e7edf3'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-13, 0); g.lineTo(13, 0); g.stroke(); g.restore();
  const lab = (x, y, s, c = '#cfe3ee') => { g.fillStyle = c; g.font = '600 11px system-ui'; const w = g.measureText(s).width; g.fillText(s, Math.max(3, Math.min(X(x), W - w - 4)), Y(y)); };   // never past the edge
  lab(0.01, 0.46, 'Catheter'); lab(0.24, 0.1, `Blood pump ${st.qb} mL/min`); lab(0.62, 0.5, 'Filter');
  if (st.ac === 'citrate') lab(0.12, 0.27, '+ citrate', '#b7e4a0');
  if (st.qrPre) lab(0.38, 0.27, `+ pre ${st.qrPre}`, '#7fd3e6');
  if (st.qrPost) lab(0.38, 0.92, `+ post ${st.qrPost}`, '#7fd3e6');
  if (st.ac === 'citrate') lab(0.12, 0.92, '+ calcium', '#b7e4a0');
  if (st.qd) { g.strokeStyle = '#ffd166'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(0.9), Y(0.6)); g.lineTo(X(0.6), Y(0.6)); g.stroke(); lab(0.7, 0.66, `Dialysate ${st.qd} mL/h`, '#ffd166'); }
  g.strokeStyle = '#e8c84a'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(0.6), Y(0.42)); g.lineTo(X(0.9), Y(0.42)); g.lineTo(X(0.9), Y(0.25)); g.stroke(); lab(0.68, 0.36, `Effluent ${st.qd + st.qrPre + st.qrPost + st.uf} mL/h`, '#e8c84a');
  g.fillStyle = '#e8c84a'; g.fillRect(X(0.86), Y(0.06), X(0.08), Y(0.18)); lab(0.83, 0.05, 'Bag', '#e8c84a');
  lab(0.24, 0.78, 'Air trap / return');
}
