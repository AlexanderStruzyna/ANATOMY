// Hands on, part two: small working models of devices that the simulators only show as a picture, such as a bladder irrigation or the clamps of a
// dialysis exchange. Each is a panel that this file draws beside the simulator's 3D model. The exercises have the shape described in hands.js.
//   start: the numbers it begins with     step(m, s): what s seconds do to them     draw(g, m, t): the picture, on a stage of 400 by 260
//   ctl: [[key or function, words, how it looks]] buttons, or [key, words, {min, max, step, unit}] a slider     scene: the device on the 3D body
window.HANDS = Object.assign(window.HANDS || {}, (() => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), M = w => w.__m, lerp = (a, b, f) => a + (b - a) * f;
  const CSS = `#hxbox{color:#e8eef2;font:15px/1.4 system-ui,sans-serif;gap:10px;padding:10px 12px;box-sizing:border-box}#hxbox canvas{flex:1 1 150px;min-height:130px;width:100%;display:block}
#hxbox .hxc{display:flex;flex-wrap:wrap;gap:8px;flex:none}#hxbox .hxc button{min-height:42px;padding:8px 13px;border:1px solid #8b9aa5;border-radius:8px;background:#1a242c;color:#fff;font:600 14px/1.25 system-ui,sans-serif;cursor:pointer}
#hxbox .hxc button:hover{border-color:#5cc8de}#hxbox .hxc button[aria-pressed=true]{background:#e8eef2;color:#0c1217}#hxbox .hxc button.stop{border-color:#ff8a7a}
#hxbox label{display:flex;align-items:center;gap:10px;flex:1 1 100%;font-weight:600;font-size:14px}#hxbox input[type=range]{flex:1;min-width:0;height:34px;accent-color:#5cc8de}#hxbox label b{min-width:86px;text-align:right;font-variant-numeric:tabular-nums}
#hxbox .hxt{flex:none;margin:0;min-height:21px;color:#ffe08a;font-size:14px}
@media(max-width:640px){#hxbox{gap:6px;padding:6px 10px}#hxbox canvas{min-height:170px}#hxbox .hxc{display:grid;grid-template-columns:1fr 1fr;gap:6px}#hxbox .hxc button{padding:5px 8px;font-size:13px}#hxbox label{grid-column:1/-1}#hxbox .hxt:empty{display:none}}`;

  // ---------- drawing ----------
  const mix = (a, b, f) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(f, 0, 1))).toString(16).padStart(2, '0')).join(''); };
  const ramp = (stops, v) => { for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], (v - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])); return stops.at(-1)[1]; };
  const text = (g, s, x, y, c = '#c9d5dc', size = 12, al = 'left', w = 600) => { g.font = `${w} ${size}px system-ui,sans-serif`; g.textAlign = al; g.fillStyle = c; g.fillText(s, x, y); };
  const line = (g, p) => { g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) g.arcTo(...p[i], ...p[i + 1], 14); g.lineTo(...p.at(-1)); };
  /** A soft tube along points. c: color of what is in it, null when empty. v: how fast it moves (0 stands still). */
  const tube = (g, p, c, v, t, wide = 7) => {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; line(g, p); g.lineWidth = wide + 3.5; g.strokeStyle = '#9fb3bf66'; g.stroke(); g.lineWidth = wide; g.strokeStyle = c || '#101a21'; g.stroke();
    if (c && v) { g.setLineDash([3, 22]); g.lineDashOffset = -t * v; g.lineWidth = wide * 0.45; g.strokeStyle = '#ffffff70'; g.stroke(); g.setLineDash([]); }
    g.translate(-wide * 0.22, -wide * 0.22); line(g, p); g.lineWidth = 1.4; g.strokeStyle = '#ffffff55'; g.stroke(); g.restore();
  };
  /** A plastic bag. f: how full (0 to 1). */
  const bag = (g, x, y, w, h, f, c, name, sub) => {
    g.save(); g.beginPath(); g.roundRect(x, y, w, h, [7, 7, 14, 14]); g.fillStyle = '#dbe8ef14'; g.fill(); g.save(); g.clip(); const top = y + h - (h - 10) * clamp(f, 0, 1), s = g.createLinearGradient(x, 0, x + w, 0); s.addColorStop(0, mix(c, '#ffffff', 0.25)); s.addColorStop(0.35, c); s.addColorStop(1, mix(c, '#000000', 0.25)); g.fillStyle = s; g.globalAlpha = 0.86; if (f > 0.004) g.fillRect(x, top, w, h); g.globalAlpha = 1; if (f > 0.004) { g.fillStyle = '#ffffff55'; g.fillRect(x, top, w, 1.5); }
    g.strokeStyle = '#ffffff40'; g.lineWidth = 1; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x + w - 9, y + 8 + i * (h - 10) / 6); g.lineTo(x + w - 2, y + 8 + i * (h - 10) / 6); g.stroke(); } g.restore();
    g.strokeStyle = '#c3d3dc99'; g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.roundRect(x + w * 0.38, y - 7, w * 0.24, 8, 3); g.stroke(); g.restore(); if (name) text(g, name, x + w / 2, y + h * 0.42, '#fff', 11.5, 'center', 700); if (sub) text(g, sub, x + w / 2, y + h * 0.42 + 14, '#dfe8ed', 11, 'center');
  };
  /** A clamp on a tube at x, y: open or shut. side: where its words stand (1 right, -1 left, 0 above and below). */
  const pinch = (g, x, y, open, name, side = 1) => { g.save(); g.translate(x, y); g.fillStyle = open ? '#4fc08d' : '#ff7a66'; g.strokeStyle = '#0c1217'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(-13, open ? -5 : -9, 26, open ? 10 : 18, 4); g.fill(); g.stroke(); g.restore(); const al = side > 0 ? 'left' : side < 0 ? 'right' : 'center'; text(g, name, x + side * 19, side ? y - 1 : y - 15, '#fff', 12, al, 700); text(g, open ? 'open' : 'closed', x + side * 19, side ? y + 12 : y + 23, open ? '#7fe0b3' : '#ffab9d', 11, al); };
  /** An upright pressure gauge with its limits. */
  const gauge = (g, x, y, h, v, lo, hi, a, b, name, c) => { const Y = n => y + h - (clamp(n, lo, hi) - lo) / (hi - lo) * h, bad = v < a || v > b; g.fillStyle = '#0a1015'; g.beginPath(); g.roundRect(x, y, 20, h, 4); g.fill(); g.fillStyle = '#2f7d5b55'; g.fillRect(x, Y(b), 20, Y(a) - Y(b)); g.fillStyle = bad ? '#ff7a66' : c; const z = Y(0); g.fillRect(x + 4, Math.min(z, Y(v)), 12, Math.abs(Y(v) - z) || 1); g.strokeStyle = '#51626d'; g.lineWidth = 1; g.beginPath(); g.roundRect(x, y, 20, h, 4); g.stroke(); text(g, name, x + 10, y - 8, '#c9d5dc', 11, 'center'); text(g, String(Math.round(v)), x + 10, y + h + 16, bad ? '#ff9a8a' : '#fff', 15, 'center', 700); };

  // ---------- one panel ----------
  const model = o => ({ panel: '#hxbox', ...o, live: w => o.live(M(w)),
    async open(w, d) {
      const m = w.__m = { ...o.start, t: 0, say: '' }; for (let i = 0; i < 9 && o.scene; i++) { try { window.LIVE.dev.go(w, o.scene, d); } catch { /* the simulator is still starting */ } await wait(500); if (window.LIVE.dev.on(d)) break; }
      d.querySelector('#hxbox')?.remove(); const b = Object.assign(d.createElement('div'), { id: 'hxbox' }), cv = d.createElement('canvas'), say = Object.assign(d.createElement('p'), { className: 'hxt' }), row = Object.assign(d.createElement('div'), { className: 'hxc' }), sync = [];
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', o.alt); say.setAttribute('role', 'status'); b.append(Object.assign(d.createElement('style'), { textContent: CSS }), cv, say, row); d.body.append(b);
      for (const [key, words, look] of o.ctl) {
        if (look?.max) { const l = d.createElement('label'), r = Object.assign(d.createElement('input'), { type: 'range', min: look.min, max: look.max, step: look.step, value: m[key] }), v = d.createElement('b'); r.dataset.k = key; r.oninput = () => { m[key] = +r.value; }; l.append(words, r, v); row.append(l); sync.push(() => { v.textContent = m[key] + look.unit; if (+r.value !== m[key]) r.value = m[key]; }); continue; }
        const k = d.createElement('button'); k.type = 'button'; if (look) k.className = look; row.append(k); if (typeof key === 'function') { k.textContent = words; k.onclick = () => key(m); } else { k.dataset.k = key; k.onclick = () => { m[key] = !m[key]; }; sync.push(() => { k.textContent = `${words}: ${m[key] ? 'open' : 'closed'}`; k.setAttribute('aria-pressed', !!m[key]); }); }
      }
      let last = w.performance.now(); const g = cv.getContext('2d'), turn = now => {
        if (!b.isConnected || w.__m !== m) return; w.requestAnimationFrame(turn); const s = Math.min(0.1, (now - last) / 1000); last = now; m.t += s; o.step(m, s);
        const r = Math.min(3, w.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return; if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
        const f = Math.min(W / 400, H / 260); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(r * f, 0, 0, r * f, r * (W - 400 * f) / 2, r * (H - 260 * f) / 2); o.draw(g, m, m.t); for (const x of sync) x(); if (say.textContent !== m.say) say.textContent = m.say;
      }; w.requestAnimationFrame(turn);
    },
    shut(w, d) { w.__m = null; d.querySelector('#hxbox')?.remove(); if (o.scene) window.LIVE.dev.shut(w, d); } });
  const at = words => (w, d) => [...d.querySelectorAll('#hxbox button,#hxbox label')].find(x => x.textContent.startsWith(words));
  /** True once f has been true without a break for so many seconds. */
  const held = (f, s = 3) => { let t0 = null; return w => { const m = M(w); if (!m || !f(m)) { t0 = null; return false; } if (t0 === null || t0 > m.t) t0 = m.t; return m.t - t0 > s; }; };
  const once = (k, v = 1) => w => { const m = M(w); if (m?.bad !== k) return false; m.bad = ''; return v; };

  const X = {};

  // ---------- bladder irrigation ----------
  const RED = [[0, '#ece6bf'], [0.022, '#f6c9c0'], [0.045, '#f0a3a2'], [0.075, '#cf4a54'], [0.15, '#9c1b28'], [0.35, '#560a12']];
  const tint = m => m.mix < 0.022 ? 'clear' : m.mix < 0.066 ? 'light pink' : m.mix < 0.15 ? 'red like wine' : 'dark red', rate = m => m.open * 12;
  X['cbi-run'] = model({ scene: 'cbi', alt: 'A bag of saline with a clamp, the bladder, and the bag that collects the fluid',
    start: { open: 12, mix: 0.3, bleed: 70, ves: 80, inn: 600, out: 700, clot: false, pulled: 0, looked: false },
    step(m, s) { const h = s * 2 / 60, q = rate(m), all = q + 80 + m.bleed; m.mix += (m.bleed / all - m.mix) * Math.min(1, s / 1.6); m.inn += q * h; if (m.clot) m.ves = Math.min(1500, m.ves + all * h); else { m.ves += (80 - m.ves) * Math.min(1, s); m.out += all * h; } },
    ctl: [['open', 'Clamp', { min: 0, max: 100, step: 2, unit: '%' }], [m => { m.looked = true; m.say = m.clot ? 'No kink. The bag hangs low. The belly is hard, and the scan shows a full bladder.' : 'The tube is free, the bag hangs below the bladder.'; }, 'Follow the tube, feel the belly'],
      [m => { if (!m.clot) { m.say = 'Fluid goes in and comes back. Nothing blocks it.'; return; } if (m.open > 0) { m.bad = 'rush'; return; } if (++m.pulled > 2) { m.clot = false; m.ves = 90; m.say = 'A long dark clot comes out, then the fluid runs freely.'; } else { m.ves = Math.max(300, m.ves - 350); m.say = m.pulled === 1 ? '50 mL in, pulled back firmly: the first clots are in the syringe. Again.' : 'More clots. Again, until it runs freely.'; } }, 'Push 50 mL in, pull back'],
      [m => { m.bad = 'pump'; }, 'Put the bag on a pump']],
    live: m => [['Color in the tube', m.clot ? 'Stands still' : tint(m)[0].toUpperCase() + tint(m).slice(1), !m.clot && m.mix > 0.15], ['Runs in', rate(m) + ' mL/h'], ['In the bladder', Math.round(m.ves / 10) * 10 + ' mL', m.ves > 500], ['Pain', m.ves > 900 ? 'Severe' : m.ves > 450 ? 'Strong' : 'None', m.ves > 450]],
    draw(g, m, t) {
      const c = ramp(RED, m.mix), q = rate(m), r = 30 + Math.min(34, m.ves / 1500 * 40);
      bag(g, 26, 14, 62, 78, 1 - (m.inn % 3000) / 3000, '#bfe3ee', 'Saline', '3 L'); tube(g, [[57, 92], [57, 150], [168, 150]], '#cfeaf2', q / 14, t, 6); g.fillStyle = '#dbe8ef22'; g.strokeStyle = '#c3d3dc99'; g.lineWidth = 1.4; g.beginPath(); g.roundRect(49, 98, 16, 26, 5); g.fill(); g.stroke();
      if (q) { const n = Math.min(6, 1 + q / 200); g.fillStyle = '#e8f7fb'; g.beginPath(); g.ellipse(57, 101 + (t * n * 12) % 20, 1.8, 3, 0, 0, 7); g.fill(); } pinch(g, 57, 138, q > 0, q > 0 ? `${m.open}%` : 'Clamp', -1);
      // bladder
      g.save(); const s = g.createRadialGradient(188, 138, 6, 200, 150, r + 12); s.addColorStop(0, mix(c, '#ffffff', 0.2)); s.addColorStop(0.75, c); s.addColorStop(1, mix(c, '#000000', 0.35)); g.beginPath(); g.ellipse(200, 150, r + 7, r + 5, 0, 0, 7); g.fillStyle = m.ves > 900 ? '#e0533f' : '#c97a78'; g.fill(); g.beginPath(); g.ellipse(200, 150, r, r - 2, 0, 0, 7); g.fillStyle = s; g.fill();
      if (m.clot || m.mix > 0.15) { g.fillStyle = '#4a0810'; for (let i = 0; i < 5 - m.pulled; i++) { g.beginPath(); g.ellipse(186 + i * 8, 150 + r * 0.55 + Math.sin(t + i) * 1.5, 7, 4.5, i, 0, 7); g.fill(); } } g.restore(); text(g, 'Bladder', 200, 150 - r - 12, '#dfe8ed', 12, 'center');
      // way out
      tube(g, [[200 + r * 0.8, 160], [322, 160], [322, 174]], c, m.clot ? 0 : q / 12 + 6, t, 9); bag(g, 288, 178, 68, 78, (m.out % 2000) / 2000, c, `${Math.round(m.out / 50) * 50} mL`, 'came out');
      // the tube seen close up
      g.save(); g.beginPath(); g.arc(322, 78, 46, 0, 7); g.fillStyle = '#0a1015'; g.fill(); g.clip(); const z = g.createLinearGradient(276, 0, 368, 0); z.addColorStop(0, mix(c, '#000000', 0.3)); z.addColorStop(0.35, mix(c, '#ffffff', 0.28)); z.addColorStop(1, mix(c, '#000000', 0.28)); g.fillStyle = z; g.fillRect(290, 30, 64, 100); const v = m.clot ? 0 : t * (20 + q / 14);
      for (let i = 0; i < 9; i++) { g.fillStyle = i % 3 ? '#ffffff30' : mix(c, '#4a0810', 0.55) + '90'; g.beginPath(); g.ellipse(298 + (i * 37) % 50, 28 + (i * 31 + v) % 104, 3 + i % 3, 6 + i % 4, 0.3, 0, 7); g.fill(); } if (m.clot) { g.fillStyle = '#42070e'; g.beginPath(); g.ellipse(322, 88, 27, 34, 0.2, 0, 7); g.fill(); g.fillStyle = '#6d1420'; g.beginPath(); g.ellipse(314, 78, 12, 15, 0.4, 0, 7); g.fill(); } g.restore(); g.strokeStyle = '#8b9aa5'; g.lineWidth = 2; g.beginPath(); g.arc(322, 78, 46, 0, 7); g.stroke();
      text(g, m.clot ? 'Nothing moves' : tint(m), 322, 141, '#fff', 13, 'center', 700); text(g, 'The tube, close up', 322, 24, '#9fb0bb', 11, 'center');
    },
    tasks: [
      { t: 'Open the clamp until the tube is light pink, and let it settle', ok: held(m => !m.clot && m.mix >= 0.022 && m.mix < 0.066), hint: 'Move the slider to the right. The color follows after a few seconds. Light pink like rosé is the goal.', at: at('Clamp'), say: 'Light pink. Blood is thin enough now not to clot. Two hours later the saline still runs, but nothing drips into the lower bag, and the patient grips the sheet.', then: w => { Object.assign(M(w), { clot: true, pulled: 0, looked: false, ves: 620, say: '' }); } },
      { t: 'Nothing comes out. Do the first thing', ok: w => M(w).open === 0, hint: 'Move the clamp down to 0. Every minute adds to a bladder that has no way out.', at: at('Clamp'), say: 'Closed. The bladder does not fill any further.' },
      { t: 'Look for a simple cause', ok: w => M(w).looked, hint: 'A kink under the leg or a bag that hangs too high is fixed in seconds.', at: at('Follow the tube'), say: 'No kink. A clot sits in the holes of the catheter.' },
      { t: 'Bring the clots out by hand', ok: w => !M(w).clot, hint: 'Push 50 mL in and pull back firmly. It takes more than one try.', at: at('Push 50'), say: 'Free again. Only now may saline run in.' },
      { t: 'Start the irrigation again, back to light pink', ok: held(m => !m.clot && m.open > 0 && m.mix >= 0.022 && m.mix < 0.066), hint: 'Open the clamp as far as before.', at: at('Clamp'), say: 'The next morning the bleeding has slowed down, and the tube is clear.', then: w => { M(w).bleed = 7; } },
      { t: 'The tube stays clear: slow it down to 300 mL an hour or less', ok: held(m => rate(m) > 0 && rate(m) <= 300 && m.mix < 0.066, 4), hint: 'Move the clamp down in steps and look if the tube stays clear or light pink.', at: at('Clamp') }],
    slips: [[w => M(w).clot && M(w).ves > 1150, 'The bladder holds more than a liter and can tear. Close the clamp first.'], [once('rush'), 'Close the clamp before you wash out by hand. Otherwise saline runs in against your syringe.'], [once('pump'), 'Never. A pump keeps pushing when the way out is blocked, and the bladder tears. Irrigation runs by gravity.']],
    done: 'Color sets the speed. No outflow: clamp first, then kink, then clots by hand. Write down every bag that goes in, because urine is what comes out minus what went in.' });

  // ---------- alarms during hemodialysis ----------
  const HD = [{ a: -285, v: 96, w: 'The arm is bent. The red needle sits against the wall of the vein.' }, { a: -150, v: 296, w: 'The patient lies on the blue line. It has a sharp kink.' }, { a: -150, v: 22, w: 'The blue needle hangs loose. Blood runs onto the floor under the blanket.' }];
  X['hd-alarm'] = model({ scene: 'avf', alt: 'A dialysis machine with two pressure gauges, the filter, and an arm with a red and a blue needle',
    start: { n: 0, a: -150, v: 130, run: true, looked: false, fixed: 0, lost: 0 },
    step(m, s) { const p = m.fixed > m.n ? { a: -155, v: 135 } : HD[m.n], a = m.run ? p.a : 0, v = m.run ? p.v : 8; m.a += (a - m.a) * Math.min(1, s * 1.6); m.v += (v - m.v) * Math.min(1, s * 1.6); if (m.n === 2 && m.run && !(m.fixed > 2)) m.lost += s * 25; },
    ctl: [[m => { m.looked = true; m.say = m.fixed > m.n ? 'Both needles are in place, the lines are free.' : HD[m.n].w; }, 'Look at the arm and both lines'],
      [m => { if (!m.looked) { m.bad = 'blind'; return; } if (m.n === 0) m.fixed = 1; else m.bad = 'side'; }, 'Straighten the arm, turn the red needle'], [m => { if (!m.looked) { m.bad = 'blind'; return; } if (m.n === 1) m.fixed = 2; else m.bad = 'side'; }, 'Free the blue line'],
      [m => { if (m.n === 2) { m.run = false; m.fixed = 3; m.say = 'The pump stands still, both lines are clamped.'; } else m.bad = 'halt'; }, 'Stop the pump and clamp both lines', 'stop'], [m => { m.bad = 'mute'; }, 'Silence it and widen the limits'], [m => { m.bad = 'fast'; }, 'Raise the blood flow']],
    live: m => [['Red side, before the pump', Math.round(m.a) + ' mmHg', m.a < -250], ['Blue side, back to the arm', Math.round(m.v) + ' mmHg', m.v > 250 || (m.run && m.v < 50)], ['Blood flow', (m.run ? 400 : 0) + ' mL/min'], ['Blood lost', m.lost > 5 ? Math.round(m.lost / 10) * 10 + ' mL' : 'None', m.lost > 5]],
    draw(g, m, t) {
      const ok = m.fixed > m.n, ring = !ok && Math.floor(t * 2) % 2, v = m.run ? 46 : 0, B = '#b3202c', R = '#d8323c';
      g.fillStyle = '#18222a'; g.strokeStyle = ring ? '#ff7a66' : '#3c4b55'; g.lineWidth = 2; g.beginPath(); g.roundRect(150, 6, 244, 132, 10); g.fill(); g.stroke(); text(g, !ok && m.n < 3 ? ['PRESSURE BEFORE THE PUMP TOO LOW', 'RETURN PRESSURE TOO HIGH', 'RETURN PRESSURE TOO LOW'][m.n] : m.run ? 'Running' : 'Stopped', 272, 24, ok ? '#7fe0b3' : '#ffab9d', 11, 'center', 700);
      gauge(g, 168, 48, 66, m.a, -320, 60, -250, -20, 'Red', R); gauge(g, 214, 48, 66, m.v, -20, 340, 50, 250, 'Blue', '#4f8fe0');
      // pump and filter
      g.save(); g.translate(282, 80); g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fillStyle = '#0a1015'; g.fill(); g.strokeStyle = B; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 21, 0, 7); g.stroke(); g.rotate(m.run ? t * 3.4 : 0.4); g.fillStyle = '#c3d3dc'; g.beginPath(); g.roundRect(-23, -5, 46, 10, 5); g.fill(); g.restore(); text(g, 'Pump', 282, 50, '#c9d5dc', 11, 'center');
      g.beginPath(); g.roundRect(334, 40, 30, 78, 6); g.fillStyle = '#e9f0f414'; g.fill(); for (let i = 0; i < 7; i++) { g.strokeStyle = i % 2 ? '#c8303c' : '#e07a80'; g.lineWidth = 2; g.beginPath(); g.moveTo(338 + i * 3.7, 44); g.lineTo(338 + i * 3.7, 114); g.stroke(); } g.strokeStyle = '#c3d3dc99'; g.lineWidth = 1.6; g.beginPath(); g.roundRect(334, 40, 30, 78, 6); g.stroke(); text(g, 'Filter', 349, 35, '#c9d5dc', 11, 'center');
      // arm, lines, needles
      const arm = g.createLinearGradient(0, 176, 0, 236); arm.addColorStop(0, '#8d6a56'); arm.addColorStop(0.4, '#c39a80'); arm.addColorStop(1, '#6f5242'); g.fillStyle = arm; g.beginPath(); g.moveTo(-6, 180); g.bezierCurveTo(90, 168, 190, 172, 262, 186); g.bezierCurveTo(300, 186, 330, 188, 344, 200); g.bezierCurveTo(350, 212, 330, 222, 300, 222); g.bezierCurveTo(200, 236, 90, 244, -6, 242); g.fill();
      g.strokeStyle = '#7a4a5a'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(14, 204); g.bezierCurveTo(90, 192, 170, 214, 250, 204); g.stroke(); g.strokeStyle = '#a26a78'; g.lineWidth = 4; g.stroke();
      const out = m.n === 2 && !(m.fixed > 2) || m.n === 2 && m.looked, red = [[222, 200], [236, 164], [258, 150], [282, 150], [282, 104]], blue = out ? [[349, 118], [349, 152], [120, 152], [96, 172], [70, 250]] : [[349, 118], [349, 152], [120, 152], [104, 166], [92, 198]];
      tube(g, red, R, v, t, 6); tube(g, blue, '#a5202c', v, t, 6); for (const [x, y, c] of [[222, 200, '#ff4c4c'], [out ? 70 : 92, out ? 246 : 198, '#4f8fe0']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + 4, y - 8, 9, 5, -0.9, 0, 7); g.fill(); g.strokeStyle = '#dfe8ed'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 1, y - 4); g.lineTo(x - 7, y + 6); g.stroke(); }
      if (m.n === 0 && !ok) { g.strokeStyle = '#ffd24a'; g.lineWidth = 2; g.beginPath(); g.arc(221, 198, 17 + Math.sin(t * 4) * 2, 0, 7); if (m.looked) g.stroke(); } if (m.n === 1 && !ok) { g.strokeStyle = '#101a21'; g.lineWidth = 9; g.beginPath(); g.moveTo(200, 143); g.lineTo(208, 161); g.stroke(); g.strokeStyle = '#ffd24a'; g.lineWidth = 2; if (m.looked) { g.beginPath(); g.arc(204, 152, 16 + Math.sin(t * 4) * 2, 0, 7); g.stroke(); } }
      if (m.lost > 5) { g.fillStyle = '#8f0f1a'; g.beginPath(); g.ellipse(70, 254, Math.min(66, 12 + m.lost / 9), 5, 0, 0, 7); g.fill(); }
      text(g, 'Red needle', 246, 186, '#ffc2bd', 11); text(g, 'Blue needle', out ? 84 : 26, out ? 236 : 176, '#bcd6fb', 11);
    },
    tasks: [
      { t: 'Alarm. Look first', ok: w => M(w).looked, hint: 'Always look at the patient and the needles before you touch the machine.', at: at('Look at the arm') },
      { t: 'The pump sucks at a very low pressure. Fix the cause', ok: w => M(w).fixed > 0, hint: 'The red side takes blood out. Too little comes through this needle.', at: at('Straighten'), say: 'Blood comes freely again. Twenty minutes later the machine rings once more.', then: w => { Object.assign(M(w), { n: 1, looked: false, say: '' }); } },
      { t: 'Now the return pressure is too high. Look, then fix it', ok: w => M(w).fixed > 1, hint: 'The blue side gives blood back. Something stands in the way behind the filter: a kink, a clot, a needle in the wall.', at: at('Free the blue'), say: 'The kink is gone. Later the pressure on the blue side falls to almost nothing.', then: w => { Object.assign(M(w), { n: 2, looked: false, say: '', v: 60 }); } },
      { t: 'The return pressure has collapsed. Look at the arm', ok: w => M(w).n === 2 && (M(w).looked || !M(w).run), hint: 'No resistance on the way back can mean that the way back ends in the air.', at: at('Look at the arm') },
      { t: 'Act', ok: w => !M(w).run, hint: 'Every second counts. The pump throws 400 mL a minute onto the floor.', at: at('Stop the pump') }],
    slips: [[once('blind'), 'Look first. The pressures tell you which side it is, the arm tells you why.'], [once('side'), 'Wrong side. Red is on the way out of the patient, before the pump. Blue is on the way back.'], [once('halt'), 'Not needed here. A pump that stands still for long lets the filter clot. Find the cause.'], [once('mute'), 'The alarm is right. A silenced alarm for a loose needle can cost a life.'], [once('fast'), 'More flow makes both pressures worse.'], [w => M(w).lost > 500, 'Half a liter of blood is on the floor. Stop the pump now.']],
    done: 'Red low: too little comes out, so look at the arm, the needle and the blood pressure. Blue high: something stands in the way back. Blue very low: look for blood at once, and stop the pump. Now press on the hole, check the blood pressure, and call for help.' });

  // ---------- an exchange of peritoneal dialysis ----------
  X['pd-ex'] = model({ scene: 'pd', alt: 'A bag of new fluid above, the belly in the middle, a drain bag below, and three clamps',
    start: { pat: false, fill: false, drain: false, belly: 2350, top: 2000, bot: 0, rinse: 0, line: 1, cap: false },
    step(m, s) {
      if (m.pat && m.drain && !m.fill) { const f = Math.min(m.belly - 40, s * 330 * clamp(m.belly / 900, 0.25, 1)); if (f > 0) { m.belly -= f; m.bot += f; } }
      if (m.fill && m.drain && !m.pat) { const f = Math.min(m.top, s * 24); m.top -= f; m.bot += f; m.rinse += s; if (m.rinse > 3.5) m.line = 0; }
      if (m.fill && m.pat && !m.drain) { if (m.line) m.bad = 'air'; else { const f = Math.min(m.top, s * 260); m.top -= f; m.belly += f; } }
      if (m.fill && m.pat && m.drain) { const f = Math.min(m.top, s * 200); m.top -= f; m.bot += f; m.bad = 'three'; } },
    ctl: [['fill', 'New bag'], ['pat', 'Belly'], ['drain', 'Drain bag'], [m => { if (m.pat || m.fill || m.drain) m.bad = 'open'; else if (m.belly < 1500) m.bad = 'early'; else { m.cap = true; m.say = 'New cap with disinfectant on. Finished.'; } }, 'Close with a new cap']],
    live: m => [['In the belly', Math.round(m.belly / 50) * 50 + ' mL'], ['New bag', Math.round(m.top / 50) * 50 + ' mL'], ['Drain bag', Math.round(m.bot / 50) * 50 + ' mL'], ['Line', m.line ? 'Not rinsed' : 'Rinsed', !!m.line]],
    draw(g, m, t) {
      const N = '#a9dbe9', O = '#e3cf74', out = m.pat && m.drain && !m.fill && m.belly > 45, rin = m.fill && m.drain && !m.pat, inn = m.fill && m.pat && !m.drain && !m.line;
      bag(g, 168, 12, 70, 72, m.top / 2000, N, 'New fluid', '2 L'); bag(g, 296, 176, 74, 78, m.bot / 2700, O, 'Drain bag', m.bot > 20 ? Math.round(m.bot / 50) * 50 + ' mL' : '');
      tube(g, [[203, 84], [203, 142]], m.fill || !m.line ? N : null, rin || inn ? 60 : 0, t); tube(g, [[203, 142], [333, 142], [333, 168]], m.bot > 5 ? mix(O, N, clamp(m.rinse / 3, 0, 1)) : null, out || rin ? 60 : 0, t); tube(g, [[203, 142], [118, 142], [104, 164]], out ? O : inn || !m.line ? N : O, out ? -60 : inn ? 60 : 0, t);
      g.fillStyle = '#dfe8ed'; g.strokeStyle = '#0c1217'; g.lineWidth = 1.5; g.beginPath(); g.arc(203, 142, 8, 0, 7); g.fill(); g.stroke();
      // belly
      const f = clamp(m.belly / 2400, 0, 1.05), r = 34 + 12 * f; g.save(); const sk = g.createRadialGradient(74, 190, 10, 84, 200, 74); sk.addColorStop(0, '#d8ad92'); sk.addColorStop(1, '#8a6451'); g.fillStyle = sk; g.beginPath(); g.ellipse(84, 200, 72, r + 14, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(84, 202, 58, r, 0, 0, 7); g.fillStyle = '#5d3a34'; g.fill(); g.clip(); const y = 202 + r - 2 * r * clamp(f * 0.82, 0, 0.9); g.fillStyle = mix(O, N, m.line ? 0 : clamp(1 - m.belly / 2600 + 0.5, 0, 1)); g.globalAlpha = 0.85; g.fillRect(20, y + Math.sin(t * 1.4) * 0.8, 130, 100); g.globalAlpha = 1; g.fillStyle = '#c98f88'; for (const [a, b] of [[60, 188], [80, 182], [100, 190], [70, 202], [92, 204]]) { g.beginPath(); g.ellipse(a, b + Math.sin(t * 0.8 + a) * 1.5, 13, 8, 0.3, 0, 7); g.fill(); } g.restore(); text(g, 'Belly', 84, 252, '#dfe8ed', 12, 'center');
      pinch(g, 203, 102, m.fill, 'New bag'); pinch(g, 154, 142, m.pat, 'Belly', 0); pinch(g, 264, 142, m.drain, 'Drain bag', 0); if (m.line) text(g, 'air and germs may sit here', 212, 186, '#ffab9d', 11, 'center'); if (m.cap) text(g, '✓ capped', 92, 112, '#7fe0b3', 12, 'center', 700);
    },
    tasks: [
      { t: 'Let the old fluid out', ok: w => M(w).belly < 120, hint: 'Open the clamps to the belly and to the drain bag. The new bag stays closed.', at: at('Belly'), say: 'Light yellow and clear, and more than went in: the extra is the water that was pulled out. Look through the bag at a printed page. If you cannot read it, the fluid is cloudy.' },
      { t: 'Close the belly side', ok: w => !M(w).pat, hint: 'Before new fluid moves, the way to the belly has to be shut.', at: at('Belly') },
      { t: 'Rinse the line from the new bag into the drain bag for about 5 seconds', ok: w => !M(w).line, hint: 'Open New bag and Drain bag together, with the belly closed.', at: at('New bag'), say: 'Air and germs from the moment of connecting are now in the drain bag, not in the belly.' },
      { t: 'Fill the belly', ok: w => M(w).belly > 1500 && !M(w).drain, hint: 'Close the drain bag first, then open the belly.', at: at('Drain bag'), say: 'It should not hurt. Pain on filling: slow down, and check that the bag is warm.' },
      { t: 'Close all clamps and put a new cap on', ok: w => M(w).cap, hint: 'Close everything when the new bag is empty, then tap Close with a new cap.', at: at('Close with') }],
    slips: [[once('air'), 'The line was not rinsed. Air and germs from the connection go straight into the belly. Start over.', true], [once('three'), 'All three are open: the new fluid runs past the belly into the drain bag. Close one.'], [once('open'), 'Close all three clamps first.'], [once('early'), 'The belly is still empty. An empty belly does not clean the blood.']],
    done: 'Out, rinse, in. The rinse of a few seconds has cut infections in half. Write down how much came out, the weight, and how the fluid looked.' });

  return X;
})());
