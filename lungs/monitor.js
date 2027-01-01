// Bedside monitor (ECG, pleth, capnogram, numbers) and ventilator screen (pressure, flow, volume, loops, numbers).
import {Sx, measure, onVent, MODES} from './phys.js?v=931';

function fit(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  const w = Math.max(10, Math.round(r.width * d)), h = Math.max(10, Math.round(r.height * d));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  return {w, h, d};
}
// ---------------------------------------------------------------- ECG and pleth synthesis
const ECG = {buf:[], pl:[], co:[], br:[], n:0, ph:0, last:0, sweep:0, beatT:0, k:1};
function ecgAt(t, rr, af) {   // t seconds since the beat; a sinus complex, without its P wave in atrial fibrillation
  const g = (m, s, a) => a * Math.exp(-((t - m) ** 2) / (2 * s * s));
  const k = Math.min(1, rr / 0.8);
  return (af ? 0.03 * Math.sin(Sx.t * 41) + 0.025 * Math.sin(Sx.t * 57) : g(0.08 * k, 0.025, 0.12)) + g(0.2, 0.009, -0.12) + g(0.22, 0.011, 1.05) + g(0.245, 0.01, -0.28) + g(0.42 * Math.sqrt(k), 0.05, 0.28);
}
export function monitorStep(dt) {
  const hr = Sx.arrest ? 0 : Sx.HR, rr = hr > 0 ? 60 / hr * (Sx.af ? ECG.k : 1) : 99;   // ECG.k: each beat of atrial fibrillation has another length
  ECG.beatT += dt;
  if (hr > 0 && ECG.beatT > rr) { ECG.beatT -= rr; ECG.k = 0.7 + Math.random() * 0.6; }
  let e = hr > 0 ? ecgAt(ECG.beatT, 60 / hr, Sx.af) : 0;
  if (Sx.arrest) e = Sx.pea ? ecgAt((Sx.t % 1.4), 1.4) * 0.6 : 0.02 * Math.sin(Sx.t * 3);
  if (Sx.cpr) e += 0.45 * Math.sin(Sx.t * 2 * Math.PI * 1.8);
  e += (Math.random() - 0.5) * 0.02;
  // pleth: pulse wave after each beat; amplitude falls with low pressure and swings with breathing when preload is low
  const pt = ECG.beatT - 0.18;
  let pl = hr > 0 && pt > 0 ? Math.exp(-((pt - 0.12) ** 2) / 0.005) * 0.9 + Math.exp(-((pt - 0.36) ** 2) / 0.006) * 0.3 + Math.max(0, 0.25 - pt * 0.2) : 0;
  const amp = Math.max(0, Math.min(1, (Sx.MAP - 35) / 50)) * (isNaN(Sx.SpO2) ? 0 : 1);
  const swing = 1 - Math.min(0.45, (Sx.pat.preload * 0.6 + Sx.pat.tension * 0.6 + (Sx.PEEPi > 4 ? 0.3 : 0)) * Math.max(0, (Sx.Paw - 5) / 25) + (Sx.pat.R > 15 && !onVent() ? 0.2 * (Sx.Pmus / 20) : 0));
  pl *= amp * swing;
  ECG.buf.push(e); ECG.pl.push(pl); ECG.co.push(Sx.capno || 0); ECG.br.push(Sx.wave.V[Sx.wave.V.length - 1] || 0); ECG.n++;
  const N = 700; if (ECG.buf.length > N) { ECG.buf.shift(); ECG.pl.shift(); ECG.co.shift(); ECG.br.shift(); }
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
  const nm = 13 * d;   // each curve starts under its name
  const names = () => [['II', '#41e07a'], ['Pleth', '#3fd5f0'], ['CO₂', '#ffd84a']].forEach(([n, col], i) => { c.font = `600 ${10.5 * d}px system-ui`; c.textBaseline = 'top'; c.fillStyle = 'rgba(6,16,22,.82)'; c.fillRect(2 * d, i * rh + 2 * d, c.measureText(n).width + 8 * d, 14 * d); c.fillStyle = col; c.fillText(n, 6 * d, i * rh + 4 * d); });
  trace(c, ECG.buf, 4 * d, 4 * d + nm, tw, rh - 8 * d - nm, -0.45, 1.15, '#41e07a', 1.6 * d);
  trace(c, ECG.pl, 4 * d, rh + 4 * d + nm, tw, rh - 8 * d - nm, -0.05, 1.1, '#3fd5f0', 1.6 * d);
  const coMax = Math.max(50, Math.ceil((Math.max(...ECG.co, 10) + 5) / 25) * 25);
  c.strokeStyle = 'rgba(255,216,74,.18)'; c.lineWidth = d; c.beginPath(); c.moveTo(4 * d, rh * 3 - 6 * d); c.lineTo(4 * d + tw, rh * 3 - 6 * d); c.stroke();
  trace(c, ECG.co, 4 * d, rh * 2 + 4 * d + nm, tw, rh - 10 * d - nm, 0, coMax, '#ffd84a', 1.6 * d);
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
// plain: the guided lessons name the curves and the numbers in full words and mark the parts of one breath
// vit: a lesson adds blood pressure, heart rate and oxygen from the monitor beside the bed, where the settings of the ventilator decide them
export const VSCR = {loops:false, frozen:false, plain:false, vit:false};
// a patient who has no ventilator, in a lesson: the monitor beside the bed, with its names in full words
const GIVEN = {ra:'Room air: no oxygen is given', nc:'Oxygen through soft prongs in the nose', venturi:'Oxygen through a mask with a fixed share', nrb:'Oxygen through a mask with a bag', hfnc:'Warm oxygen at high flow through the nose', bvm:'The breaths come from the bag and the mask'};
function drawBed(c, w, h, d) {
  const z = Math.max(1.14, Math.min(1.7, h / d / 250, w / d / 400)), th = 14.5 * d * z, lg = 20 * d * z, nh = h < 235 * d ? 0 : Math.min(h * 0.34, 118 * d * Math.min(z, 1.2)), ch = h - nh - lg, rh = ch / 3, tw = w - 8 * d;
  const N = Math.round(Math.min(650, Math.max(260, tw / d * 0.9))), len = Math.min(ECG.buf.length, N - 12), at = a => ((a % N) + N) % N, base = ECG.n - len;   // the curves stand still, and new values run over the old ones, as on the monitor
  const lane = (i, src, lo, hi, col, name) => { const arr = src.slice(-len), y0 = i * rh + 4 * d + th, hh = rh - 8 * d - th; c.strokeStyle = col; c.lineWidth = 2.2 * d; c.lineJoin = 'round'; c.beginPath();
    arr.forEach((v, k) => { const x = 4 * d + tw * at(base + k) / N, y = y0 + hh - (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * hh; k && at(base + k) ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
    c.fillStyle = col; c.font = `600 ${10.5 * d * z}px system-ui`; c.textBaseline = 'top'; c.fillText(name, 6 * d, y0 - th); };
  lane(0, ECG.buf, -0.45, 1.15, '#41e07a', 'Heartbeat (EKG)'); lane(1, ECG.pl, -0.05, 1.1, '#3fd5f0', 'Pulse at the finger'); lane(2, ECG.br, 0, Math.max(600, Math.ceil(Math.max(...ECG.br, 0) / 200) * 200), '#ffd84a', 'Breathing');
  c.fillStyle = '#b9d3dd'; c.font = `${11.5 * d * z}px system-ui`; c.textBaseline = 'middle'; c.fillText(GIVEN[Sx.dev] || '', 6 * d, ch + lg / 2, tw); if (!nh) return;
  c.fillStyle = '#0a1820'; c.fillRect(0, h - nh, w, nh);
  const f = v => isNaN(v) ? '--' : Math.round(v) + '', ok = '#8ff0b0', bad = '#ff8a7a', none = Sx.arrest && !Sx.cpr;
  [['Finger, oxygen', isNaN(Sx.SpO2) ? '--' : Sx.SpO2 + '%', Sx.SpO2 < 88 ? bad : ok], ['Breaths a minute', f(Sx.RRtot), Sx.RRtot > 30 ? bad : ok], ['Heart rate', Sx.arrest ? '--' : f(Sx.HR), Sx.HR > 130 ? bad : ok], ['Blood pressure', none ? '--/--' : `${f(Sx.SBP)}/${f(Sx.DBP)}`, none || Sx.MAP < 65 ? bad : ok], ['Share of oxygen', Math.round((Sx.dev === 'hfnc' ? Sx.devSet.F / 100 : Sx.FiO2) * 100) + '%', '#e9fbff'], ...(Sx.devSet?.L && /^(hfnc|nc|nrb)$/.test(Sx.dev) ? [['Liters of gas a minute', Sx.devSet.L + '', '#e9fbff']] : [])].forEach(([t, v, col], j) => {
    const x0 = (j % 3) * w / 3 + 8 * d, bh = nh / 2, y0 = h - nh + Math.floor(j / 3) * bh + 5 * d; c.textBaseline = 'top'; c.fillStyle = '#7fb6c6'; c.font = `${Math.min(13, 11.5 * z) * d}px system-ui`; c.fillText(t, x0, y0, w / 3 - 12 * d); c.fillStyle = col; c.font = `700 ${Math.min(24 * d, bh * 0.44)}px system-ui`; c.fillText(v, x0, y0 + bh * 0.36); });
}
export function drawVent(cv) {
  const f0 = fit(cv), {w, h} = f0, d = f0.d, plain = VSCR.plain && onVent(), vit = plain && VSCR.vit, z = plain ? Math.max(1.14, Math.min(1.7, h / d / 250, w / d / 400)) : Math.max(1, Math.min(1.7, h / d / 240)), c = cv.getContext('2d');   // z: words grow with the screen
  c.fillStyle = '#061016'; c.fillRect(0, 0, w, h);
  if (VSCR.plain && !onVent() && Sx.dev !== 'niv') { drawBed(c, w, h, d); return; }
  if (!onVent()) {
    c.fillStyle = '#7fa3b2'; c.font = `600 ${14 * d}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(Sx.dev === 'niv' ? 'BiPAP running (see the Ventilator tab)' : 'Ventilator on standby', w / 2, h / 2 - 10 * d);
    c.font = `${12 * d}px system-ui`; c.fillStyle = '#5d7f8e'; c.fillText(Sx.dev === 'niv' ? 'Waveforms below are from the mask' : 'Intubate from the Ventilator tab to start', w / 2, h / 2 + 12 * d); c.textAlign = 'left';
    if (Sx.dev !== 'niv') return;
  }
  const W = Sx.wave, below = plain && (w < h * 1.3 || w < 560 * d), nh = below ? h < (VSCR.only?.length ? 400 : 235) * d ? 0 : Math.min(h * 0.27, 104 * d * Math.min(z, 1.2)) * (vit ? 1.36 : 1) : 0, nw = below ? 0 : Math.max(Math.min(w * 0.3, (plain ? 205 : 190) * d), 120 * d), tw = w - nw - (below ? 8 : 6) * d, lg = plain && !VSCR.loops ? 17 * d * z : 0, ch = h - nh - lg, rh = ch / 3, th = (plain ? 14.5 : 12.5) * d * z;   // below: on a tall screen the numbers stand under the curves; lg: the key to the two colors; th: the name above each curve
  const vs = Sx.vent, n = plain ? Math.min(780, Math.max(320, Math.ceil(Math.max(tw / d * 0.9, 110 * 60 / (MODES[vs.mode]?.k.includes('RR') && vs.mode !== 'SIMV' ? vs.RR : 14)) / 40) * 40)) : 600;   // on a small screen fewer seconds, so that a breath stays wide, but always two breaths
  const cnt = W.n || W.P.length, at = a => ((a % n) + n) % n, X = a => 4 * d + tw * at(a) / n, seen = a => cnt - a <= Math.min(n - 14, W.P.length);   // as on a real ventilator the curve stands still, and new values run over the old ones from left to right
  if (!VSCR.loops) {
    const P = W.P, F = W.F, Vv = W.V, I = W.I || [], base = cnt - P.length, ends = [];
    // breaths in, as [first, last]: they are shaded, so that in and out can be told apart in all three curves
    for (let k = 0, s = -1; k < I.length; k++) { if (I[k] && s < 0) s = k; if (s >= 0 && (!I[k] || k === I.length - 1)) { ends.push([base + s, base + k, I[s]]); s = -1; } }
    if (plain) for (const [a, b, who] of ends) if (seen(a)) { c.fillStyle = who === 2 ? 'rgba(126,240,160,.13)' : 'rgba(120,200,255,.10)'; for (const [p, q] of at(b) >= at(a) ? [[X(a), X(b)]] : [[X(a), 4 * d + tw], [4 * d, X(b)]]) c.fillRect(p, 0, Math.max(d, q - p), ch); }
    const pMax = Math.max(30, Math.ceil((Math.max(...P, 10) + 3) / 10) * 10), fMax = Math.max(60, Math.ceil(Math.max(...F.map(Math.abs), 10) / 30) * 30), vMax = Math.max(600, Math.ceil(Math.max(...Vv, 100) / 200) * 200);
    const lane = (i, arr, lo, hi, col, lab, zero) => {
      const y0 = i * rh + 4 * d + th, hh = rh - 8 * d - th;
      c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = d; c.beginPath(); const zy = y0 + hh - (zero - lo) / (hi - lo) * hh; c.moveTo(4 * d, zy); c.lineTo(4 * d + tw, zy); c.stroke();
      c.strokeStyle = col; c.lineWidth = (plain ? 2.2 : 1.7) * d; c.lineJoin = 'round'; c.beginPath(); let pen = false;
      for (let k = 0; k < arr.length; k++) { const a = base + k; if (!seen(a)) { pen = false; continue; } const x = X(a), y = y0 + hh - (arr[k] - lo) / (hi - lo) * hh; pen && at(a) ? c.lineTo(x, y) : c.moveTo(x, y); pen = true; }
      c.stroke();
      c.fillStyle = col; c.font = `600 ${10.5 * d * z}px system-ui`; c.textBaseline = 'top'; c.fillText(lab, 6 * d, y0 - th);
      c.fillStyle = 'rgba(255,255,255,.4)'; c.font = `${9.5 * d * z}px system-ui`; c.textAlign = 'right'; c.fillText(hi + '', 2 * d + tw, y0 - th); c.textBaseline = 'bottom'; c.fillText(lo + '', 2 * d + tw, y0 + hh); c.textAlign = 'left';
      return v => y0 + hh - (v - lo) / (hi - lo) * hh;
    };
    const yP = lane(0, P, 0, pMax, '#ffd84a', plain ? 'Pressure in the tube, cmH₂O' : 'Paw cmH₂O', 0),
      yF = lane(1, F, -fMax, fMax, '#5ff08a', plain ? 'Flow, L/min' : 'Flow L/min', 0),
      yV = lane(2, Vv, 0, vMax, '#58c8ff', plain ? 'Air in the lungs, mL' : 'Volume mL', 0);
    if (plain) {   // one breath that is whole on the screen carries the names of its parts
      const fs = 11.5 * d * z, used = [], tag = (t, x, ys, col, al = 'left') => { c.font = `600 ${fs}px system-ui`; const tw1 = c.measureText(t).width; x = Math.max(6 * d, Math.min(x - (al === 'center' ? tw1 / 2 : 0), tw - tw1)); const y = [].concat(ys).find(y => !used.some(([l, r, v]) => x - 3 * d < r && x + tw1 + 3 * d > l && Math.abs(v - y) < fs * 1.2)); if (y === undefined) return; used.push([x - 3 * d, x + tw1 + 3 * d, y]); c.fillStyle = 'rgba(6,16,22,.78)'; c.fillRect(x - 3 * d, y - fs * 0.62, tw1 + 6 * d, fs * 1.24); c.fillStyle = col; c.textBaseline = 'middle'; c.fillText(t, x, y); };
      // each name stands on the first breath that shows its part whole, so that names stay on the screen while new values run over the old ones; a breath that was held shows the most
      const vis = (p, q) => seen(p) && q < cnt - 3 && at(q) > at(p), held = x => x.b - x.a > 75 ? 1 : 0, all = ends.map(([a, b], i) => ({a, b, e:ends[i + 1]?.[0]})), first = f => all.filter(f).sort((p, q) => held(q) - held(p) || at(p.a) - at(q.a))[0];
      const whole = first(x => x.e && vis(x.a, x.e)), I1 = whole || first(x => vis(x.a, x.b + 25)), O1 = whole || first(x => x.e && vis(x.b, x.e)), v = (arr, i) => arr[i - base];
      if (I1) {
        const {a, b} = I1, seg = P.slice(a - base, b - base + 1), top = Math.max(...seg), pk = a + seg.indexOf(top), flat = b - 2 > pk && Math.abs(v(F, b - 2)) < 1 ? v(P, b - 2) : null, vt = Math.max(...Vv.slice(a - base, b - base + 4)), two = flat !== null && top - flat > 1.5;
        let y1 = Math.max(yP(top), th + fs * 0.7), y2 = two ? yP(flat) : 0; if (two && y2 - y1 < fs * 1.3) { y1 = Math.max(th + fs * 0.7, y2 - fs * 1.3); y2 = Math.max(y2, y1 + fs * 1.3); }   // the names never cover each other
        tag(`Peak ${Math.round(top)}`, X(held(I1) ? pk : b) + 7 * d, y1, '#ffd84a'); if (two) tag(`Plateau ${Math.round(flat)}`, X(b) + 7 * d, y2, '#ffe9a0');
        tag('in', (X(a) + X(b)) / 2, (yF(0) + yF(Math.max(...F.slice(a - base, b - base + 1)))) / 2, '#9dfbb8', 'center'); tag(`${Math.round(vt / 10) * 10} mL`, X(b) + 7 * d, Math.max(yV(vt), rh * 2 + th + fs * 0.7), '#8fd9ff');
      }
      if (O1) {
        const {b, e} = O1, stay = Math.round(v(Vv, e - 2) / 10) * 10, out = v(F, e - 2), lo = yP(v(P, e - 3)), mid = (X(b) + X(e)) / 2;
        tag(`PEEP ${Math.round(v(P, e - 3))}`, mid, lo + fs * 1.5 < rh ? [lo + fs * 0.95, lo - fs * 0.95] : lo - fs * 0.95, '#ffd84a', 'center'); tag(out < -5 ? 'not back at zero yet' : 'out', mid, rh * 2 - fs * 0.9, out < -5 ? '#ff9c8c' : '#9dfbb8', 'center');
        if (stay > 60) tag(`${stay} mL still inside`, X(e), [Math.min(yV(stay) + fs * 1.2, rh * 3 - fs * 0.8), rh * 3 - fs * 0.8, yV(stay) - fs * 1.4], '#ff9c8c', 'center');
      }
    }
    if (plain) { const ms = (W.miss || []).filter(seen).sort((p, q) => at(p) - at(q)), s = 5 * d * z, y = yF(0) + 7 * d * z; c.fillStyle = '#ffb35c'; for (const m of ms) { c.beginPath(); c.moveTo(X(m), y); c.lineTo(X(m) - s, y + s * 1.7); c.lineTo(X(m) + s, y + s * 1.7); c.fill(); }   // an effort that the ventilator did not answer
      if (ms.length) { const t = (Sx.pat.sex === 'F' ? 'she' : 'he') + ' pulls, no breath comes', fs = 11.5 * d * z; c.font = `600 ${fs}px system-ui`; const tw1 = c.measureText(t).width, x = Math.max(6 * d, Math.min(X(ms[0]) - tw1 / 2, tw - tw1)), y1 = y + s * 1.7 + fs * 0.9; c.fillStyle = 'rgba(6,16,22,.85)'; c.fillRect(x - 3 * d, y1 - fs * 0.62, tw1 + 6 * d, fs * 1.3); c.fillStyle = '#ffb35c'; c.textBaseline = 'middle'; c.fillText(t, x, y1); } }
    if (lg) { c.font = `${11.5 * d * z}px system-ui`; c.textBaseline = 'middle'; let x = 6 * d; for (const [t, col] of [['the ventilator starts the breath', 'rgba(120,200,255,.55)'], ['he starts it', 'rgba(126,240,160,.6)']]) { const s = 11 * d * z, t1 = Sx.pat.sex === 'F' ? t.replace(/^he /, 'she ') : t; c.fillStyle = col; c.fillRect(x, ch + lg / 2 - s / 2, s, s); c.fillStyle = '#b9d3dd'; c.fillText(t1, x + s + 5 * d, ch + lg / 2 + d); x += s + 20 * d + c.measureText(t1).width; } }
    // mark the end-expiratory flow if it does not return to zero (auto-PEEP)
    if (Sx.PEEPi > 2 && !plain) { c.fillStyle = '#ff8a7a'; c.font = `700 ${10.5 * d}px system-ui`; c.textBaseline = 'top'; c.fillText('flow not back to 0 → auto-PEEP', 6 * d, rh + rh - 22 * d); }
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
  c.fillStyle = '#0a1820'; if (below) c.fillRect(0, h - nh, w, nh); else c.fillRect(x - 2 * d, 0, nw + 2 * d, h);
  const long = plain && nw > 150 * d, NAME = long ? {'Ppeak':'Peak pressure', 'Pplat (hold)':'Plateau (hold)', 'PEEP / total':'PEEP / measured', 'VTe mL':'Each breath, mL', 'RR total':'Breaths a minute', 'VE L/min':'Liters a minute'} : {};
  const v = Sx.vent, row = (i, lab, val, col = '#e9fbff') => {
    if (below) { const j = i - 1, bw = w / 3, bh = nh / (vit ? 3 : 2), x0 = (j % 3) * bw + 8 * d, y0 = h - nh + Math.floor(j / 3) * bh + 5 * d; if (j < 0 || !nh) return; c.textBaseline = 'top'; c.fillStyle = '#7fb6c6'; c.font = `${Math.min(13, 11.5 * z) * d}px system-ui`; c.fillText({'Ppeak':'Peak pressure', 'Pplat (hold)':'Plateau (hold)', 'PEEP / total':'PEEP / measured', 'VTe mL':'Each breath, mL', 'RR total':'Breaths a minute', 'VE L/min':'Liters a minute'}[lab] || lab, x0, y0); c.fillStyle = col; c.font = `700 ${Math.min(24 * d, bh * 0.44)}px system-ui`; c.fillText(val, x0, y0 + bh * 0.36); return; }
    const top = (plain ? 8 : 38) * d, y = top + i * (h - top - 4 * d) / (vit ? 9 : 7); c.fillStyle = '#7fb6c6'; c.font = `${(long ? 11 * z : 10 * Math.min(z, 1.25)) * d}px system-ui`; c.textBaseline = 'top'; c.fillText(NAME[lab] || lab, x + 4 * d, y);
    c.fillStyle = col; c.font = `700 ${Math.min(17 * d * z, ((h - (plain ? 34 : 42) * d) / (vit ? 9 : 7)) * 0.7)}px system-ui`; c.textAlign = 'right'; c.fillText(val, x + nw - 6 * d, y + (long ? 13 * d * z : 0)); c.textAlign = 'left'; };
  const modeName = onVent() ? v.mode : Sx.devSet.IPAP === Sx.devSet.EPAP ? 'CPAP' : 'BiPAP';
  row(0, 'Mode', modeName, '#2bc4e0');
  row(1, 'Ppeak', f1(M.Ppeak), M.Ppeak > 35 ? '#ff8a7a' : '#ffd84a');
  if (VSCR.gas) { const o = Sx.o2fail ? 21 : v.FiO2; row(2, 'Oxygen in the gas', Math.round(o) + '%', o < v.FiO2 - 5 ? '#ff8a7a' : '#8ff0b0'); }   // a lesson on the gas supply: what the machine really gives
  else row(2, 'Pplat (hold)', M.Pplat ? f1(M.Pplat) : '--', M.Pplat > 30 ? '#ff8a7a' : '#ffd84a');
  row(3, 'PEEP / total', onVent() ? `${v.mode === 'APRV' ? v.Plow : v.PEEP} / ${M.PEEPtot ? f1(M.PEEPtot) : '--'}` : Sx.devSet.EPAP + '');
  row(4, 'VTe mL', Sx.pat.kid ? f1(M.VTe * Sx.pat.kid.sz) : M.VTe + '', M.VTe < 250 ? '#ff8a7a' : '#58c8ff');
  row(5, 'RR total', M.RR + '');
  row(6, 'VE L/min', Sx.pat.kid ? (Sx.VE * Sx.pat.kid.sz).toFixed(2) : f1(Sx.VE), Sx.VE < 4 ? '#ff8a7a' : '#e9fbff');
  if (vit) { row(7, 'Blood pressure', `${Math.round(Sx.SBP)}/${Math.round(Sx.DBP)}`, Sx.MAP < 65 ? '#ff8a7a' : '#8ff0b0'); row(8, below ? 'Heart rate' : 'Finger, oxygen', below ? Math.round(Sx.HR) + '' : Sx.SpO2 + '%', (below ? Sx.HR > 130 : Sx.SpO2 < 88) ? '#ff8a7a' : '#8ff0b0'); if (below) row(9, 'Finger, oxygen', Sx.SpO2 + '%', Sx.SpO2 < 88 ? '#ff8a7a' : '#8ff0b0'); }
}
export {MODES};
