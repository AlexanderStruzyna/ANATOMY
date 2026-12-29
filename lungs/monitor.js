// Bedside monitor (ECG, pleth, capnogram, numbers) and ventilator screen (pressure, flow, volume, loops, numbers).
import {Sx, measure, onVent, MODES} from './phys.js?v=741';

function fit(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  const w = Math.max(10, Math.round(r.width * d)), h = Math.max(10, Math.round(r.height * d));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  return {w, h, d};
}
// ---------------------------------------------------------------- ECG and pleth synthesis
const ECG = {buf:[], pl:[], co:[], ph:0, last:0, sweep:0, beatT:0};
function ecgAt(t, rr) {   // t seconds since the beat; a sinus complex
  const g = (m, s, a) => a * Math.exp(-((t - m) ** 2) / (2 * s * s));
  const k = Math.min(1, rr / 0.8);
  return g(0.08 * k, 0.025, 0.12) + g(0.2, 0.009, -0.12) + g(0.22, 0.011, 1.05) + g(0.245, 0.01, -0.28) + g(0.42 * Math.sqrt(k), 0.05, 0.28);
}
export function monitorStep(dt) {
  const hr = Sx.arrest ? 0 : Sx.HR, rr = hr > 0 ? 60 / hr : 99;
  ECG.beatT += dt;
  if (hr > 0 && ECG.beatT > rr) ECG.beatT -= rr;
  let e = hr > 0 ? ecgAt(ECG.beatT, rr) : 0;
  if (Sx.arrest) e = Sx.pea ? ecgAt((Sx.t % 1.4), 1.4) * 0.6 : 0.02 * Math.sin(Sx.t * 3);
  if (Sx.cpr) e += 0.45 * Math.sin(Sx.t * 2 * Math.PI * 1.8);
  e += (Math.random() - 0.5) * 0.02;
  // pleth: pulse wave after each beat; amplitude falls with low pressure and swings with breathing when preload is low
  const pt = ECG.beatT - 0.18;
  let pl = hr > 0 && pt > 0 ? Math.exp(-((pt - 0.12) ** 2) / 0.005) * 0.9 + Math.exp(-((pt - 0.36) ** 2) / 0.006) * 0.3 + Math.max(0, 0.25 - pt * 0.2) : 0;
  const amp = Math.max(0, Math.min(1, (Sx.MAP - 35) / 50)) * (isNaN(Sx.SpO2) ? 0 : 1);
  const swing = 1 - Math.min(0.45, (Sx.pat.preload * 0.6 + Sx.pat.tension * 0.6 + (Sx.PEEPi > 4 ? 0.3 : 0)) * Math.max(0, (Sx.Paw - 5) / 25) + (Sx.pat.R > 15 && !onVent() ? 0.2 * (Sx.Pmus / 20) : 0));
  pl *= amp * swing;
  ECG.buf.push(e); ECG.pl.push(pl); ECG.co.push(Sx.capno || 0);
  const N = 700; if (ECG.buf.length > N) { ECG.buf.shift(); ECG.pl.shift(); ECG.co.shift(); }
}
function trace(c, arr, x0, y0, w, h, lo, hi, col, lw = 1.6) {
  c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
  const n = arr.length; if (!n) return;
  for (let i = 0; i < n; i++) { const x = x0 + w * i / 700, y = y0 + h - (arr[i] - lo) / (hi - lo) * h; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke();
}
function num(c, x, y, lab, val, unit, col, big, w) {
  const lf = Math.max(Math.round(big * 0.34), Math.round(9.5 * Math.min(devicePixelRatio || 1, 2))), vy = Math.max(big * 0.36, lf * 1.02);   // small names stay readable
  c.fillStyle = col; c.font = `600 ${lf}px system-ui`; c.textBaseline = 'top'; c.fillText(lab, x, y);
  const lw = c.measureText(lab).width;
  c.font = `700 ${big}px system-ui`; c.fillText(val, x, y + vy);
  const vw = c.measureText(val).width;
  if (unit) {
    c.font = `500 ${Math.round(big * 0.3)}px system-ui`; c.globalAlpha = 0.8; const uw = c.measureText(unit).width;
    if (vw + 5 + uw <= w - 4) c.fillText(unit, x + vw + 5, y + vy + big * 0.55);   // beside the number
    else c.fillText(unit, x + lw + 5, y + (lf - big * 0.3) / 2);                            // beside the label when narrow
    c.globalAlpha = 1;
  }
}
export function drawMonitor(cv) {
  const {w, h, d} = fit(cv), c = cv.getContext('2d');
  c.fillStyle = '#04070a'; c.fillRect(0, 0, w, h);
  const nw = Math.max(Math.min(w * 0.36, 230 * d), 150 * d), tw = w - nw - 8 * d, rh = h / 3;
  c.font = `600 ${11 * d}px system-ui`; c.textBaseline = 'top';
  const names = () => [['II', '#41e07a'], ['Pleth', '#3fd5f0'], ['CO₂', '#ffd84a']].forEach(([n, col], i) => { c.font = `600 ${10.5 * d}px system-ui`; c.textBaseline = 'top'; c.fillStyle = 'rgba(6,16,22,.82)'; c.fillRect(2 * d, i * rh + 2 * d, c.measureText(n).width + 8 * d, 14 * d); c.fillStyle = col; c.fillText(n, 6 * d, i * rh + 4 * d); });
  trace(c, ECG.buf, 4 * d, 6 * d, tw, rh - 12 * d, -0.45, 1.15, '#41e07a', 1.6 * d);
  trace(c, ECG.pl, 4 * d, rh + 8 * d, tw, rh - 14 * d, -0.05, 1.1, '#3fd5f0', 1.6 * d);
  const coMax = Math.max(50, Math.ceil((Math.max(...ECG.co, 10) + 5) / 25) * 25);
  c.strokeStyle = 'rgba(255,216,74,.18)'; c.lineWidth = d; c.beginPath(); c.moveTo(4 * d, rh * 3 - 6 * d); c.lineTo(4 * d + tw, rh * 3 - 6 * d); c.stroke();
  trace(c, ECG.co, 4 * d, rh * 2 + 6 * d, tw, rh - 12 * d, 0, coMax, '#ffd84a', 1.6 * d);
  c.fillStyle = 'rgba(255,216,74,.6)'; c.font = `${10 * d}px system-ui`; c.fillText(coMax + '', tw - 18 * d, rh * 2 + 4 * d);
  names();   // on top of the waves, so they stay readable
  // numbers
  const x = w - nw + 2 * d, big = Math.min(rh * 0.58, 34 * d), col2 = x + nw * 0.52;
  c.fillStyle = '#0a1015'; c.fillRect(w - nw - 2 * d, 0, nw + 2 * d, h);
  const f = v => isNaN(v) ? '--' : Math.round(v);
  num(c, x + 4 * d, 4 * d, 'HR', Sx.arrest ? '--' : f(Sx.HR), '', '#41e07a', big, nw / 2);
  num(c, col2, 4 * d, 'SpO₂', f(Sx.SpO2), '%', '#3fd5f0', big, nw / 2);
  const bp = Sx.arrest && !Sx.cpr ? '--/--' : `${f(Sx.SBP)}/${f(Sx.DBP)}`;
  num(c, x + 4 * d, rh + 2 * d, 'ABP (' + f(Sx.MAP) + ')', bp, '', '#ff6b6b', big * 0.72, nw);
  num(c, x + 4 * d, rh * 2 + 2 * d, 'RR', f(Sx.RRtot), '', '#ffffff', big * 0.85, nw / 2);
  num(c, col2, rh * 2 + 2 * d, 'EtCO₂', f(Sx.EtCO2), 'mmHg', '#ffd84a', big * 0.85, nw / 2);
  c.fillStyle = '#9fb3c2'; c.font = `${10.5 * d}px system-ui`; c.fillText(`T ${(Sx.Tc * 1.8 + 32).toFixed(1)}°F   FiO₂ ${Math.round(Sx.FiO2 * 100)}%`, x + 4 * d, h - 14 * d);
}
// ---------------------------------------------------------------- ventilator screen
export const VSCR = {loops:false, frozen:false};
export function drawVent(cv) {
  const {w, h, d} = fit(cv), c = cv.getContext('2d');
  c.fillStyle = '#061016'; c.fillRect(0, 0, w, h);
  if (!onVent()) {
    c.fillStyle = '#7fa3b2'; c.font = `600 ${14 * d}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(Sx.dev === 'niv' ? 'BiPAP running (see the Ventilator tab)' : 'Ventilator on standby', w / 2, h / 2 - 10 * d);
    c.font = `${12 * d}px system-ui`; c.fillStyle = '#5d7f8e'; c.fillText(Sx.dev === 'niv' ? 'Waveforms below are from the mask' : 'Intubate from the Ventilator tab to start', w / 2, h / 2 + 12 * d); c.textAlign = 'left';
    if (Sx.dev !== 'niv') return;
  }
  const W = Sx.wave, nw = Math.max(Math.min(w * 0.3, 190 * d), 120 * d), tw = w - nw - 6 * d, rh = h / 3;
  if (!VSCR.loops) {
    const P = W.P, F = W.F, Vv = W.V, n = 600;
    const pMax = Math.max(30, Math.ceil((Math.max(...P, 10) + 3) / 10) * 10), fMax = Math.max(60, Math.ceil(Math.max(...F.map(Math.abs), 10) / 30) * 30), vMax = Math.max(600, Math.ceil(Math.max(...Vv, 100) / 200) * 200);
    const lane = (i, arr, lo, hi, col, lab, zero) => {
      const y0 = i * rh + 4 * d, hh = rh - 8 * d;
      c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = d; c.beginPath(); const zy = y0 + hh - (zero - lo) / (hi - lo) * hh; c.moveTo(4 * d, zy); c.lineTo(4 * d + tw, zy); c.stroke();
      c.strokeStyle = col; c.lineWidth = 1.7 * d; c.beginPath();
      for (let k = 0; k < arr.length; k++) { const x = 4 * d + tw * k / n, y = y0 + hh - (arr[k] - lo) / (hi - lo) * hh; k ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
      c.fillStyle = col; c.font = `600 ${10.5 * d}px system-ui`; c.textBaseline = 'top'; c.fillText(lab, 6 * d, y0);
      c.fillStyle = 'rgba(255,255,255,.4)'; c.font = `${9.5 * d}px system-ui`; c.fillText(hi + '', tw - 16 * d, y0); c.textBaseline = 'bottom'; c.fillText(lo + '', tw - 16 * d, y0 + hh);
    };
    lane(0, P, 0, pMax, '#ffd84a', 'Paw cmH₂O', 0);
    lane(1, F, -fMax, fMax, '#5ff08a', 'Flow L/min', 0);
    lane(2, Vv, 0, vMax, '#58c8ff', 'Volume mL', 0);
    // mark the end-expiratory flow if it does not return to zero (auto-PEEP)
    if (Sx.PEEPi > 2) { c.fillStyle = '#ff8a7a'; c.font = `700 ${10.5 * d}px system-ui`; c.textBaseline = 'top'; c.fillText('flow not back to 0 → auto-PEEP', 6 * d, rh + rh - 22 * d); }
  } else {
    const L = W.loopPrev.length > 10 ? W.loopPrev : W.loop;
    const half = tw / 2;
    const box = (x0, title) => { c.strokeStyle = 'rgba(255,255,255,.12)'; c.strokeRect(x0 + 4 * d, 4 * d, half - 10 * d, h - 10 * d); c.fillStyle = '#9fc6d2'; c.font = `600 ${10.5 * d}px system-ui`; c.textBaseline = 'top'; c.fillText(title, x0 + 8 * d, 6 * d); };
    box(0, 'Pressure–volume'); box(half, 'Flow–volume');
    const pMax = 45, vMax = Math.max(700, ...L.map(p => p[2])) * 1.1, fMax = Math.max(60, ...L.map(p => Math.abs(p[1]))) * 1.1;
    c.strokeStyle = '#ffd84a'; c.lineWidth = 2 * d; c.beginPath();
    L.forEach((p, i) => { const x = 8 * d + (p[0] / pMax) * (half - 18 * d), y = h - 8 * d - (p[2] / vMax) * (h - 24 * d); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
    c.strokeStyle = '#5ff08a'; c.beginPath();
    const cy = h / 2 + 6 * d;
    L.forEach((p, i) => { const x = half + 8 * d + (p[2] / vMax) * (half - 18 * d), y = cy - (p[1] / fMax) * (h / 2 - 18 * d); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.moveTo(half + 8 * d, cy); c.lineTo(tw, cy); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.font = `${9.5 * d}px system-ui`; c.fillText('P →', half - 32 * d, h - 20 * d); c.fillText('V →', tw - 26 * d, cy + 2 * d);
    c.fillText('insp', half + 10 * d, 20 * d); c.fillText('exp', half + 10 * d, h - 22 * d);
  }
  // numbers
  const M = measure(), x = w - nw, f1 = v => (v === undefined || v === null || isNaN(v)) ? '--' : (Math.round(v * 10) / 10).toString();
  c.fillStyle = '#0a1820'; c.fillRect(x - 2 * d, 0, nw + 2 * d, h);
  const v = Sx.vent, row = (i, lab, val, col = '#e9fbff') => { const top = 30 * d, y = top + i * (h - top - 4 * d) / 7; c.fillStyle = '#7fb6c6'; c.font = `${10 * d}px system-ui`; c.textBaseline = 'top'; c.fillText(lab, x + 4 * d, y);
    c.fillStyle = col; c.font = `700 ${Math.min(17 * d, ((h - 34 * d) / 7) * 0.7)}px system-ui`; c.textAlign = 'right'; c.fillText(val, x + nw - 6 * d, y); c.textAlign = 'left'; };
  const modeName = onVent() ? v.mode : Sx.devSet.IPAP === Sx.devSet.EPAP ? 'CPAP' : 'BiPAP';
  row(0, 'Mode', modeName, '#2bc4e0');
  row(1, 'Ppeak', f1(M.Ppeak), M.Ppeak > 35 ? '#ff8a7a' : '#ffd84a');
  row(2, 'Pplat (hold)', M.Pplat ? f1(M.Pplat) : '--', M.Pplat > 30 ? '#ff8a7a' : '#ffd84a');
  row(3, 'PEEP / total', onVent() ? `${v.mode === 'APRV' ? v.Plow : v.PEEP} / ${M.PEEPtot ? f1(M.PEEPtot) : '--'}` : Sx.devSet.EPAP + '');
  row(4, 'VTe mL', Sx.pat.kid ? f1(M.VTe * Sx.pat.kid.sz) : M.VTe + '', M.VTe < 250 ? '#ff8a7a' : '#58c8ff');
  row(5, 'RR total', M.RR + '');
  row(6, 'VE L/min', Sx.pat.kid ? (Sx.VE * Sx.pat.kid.sz).toFixed(2) : f1(Sx.VE), Sx.VE < 4 ? '#ff8a7a' : '#e9fbff');
}
export {MODES};
