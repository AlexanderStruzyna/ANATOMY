// EKG pictures for the post test: a rhythm strip that is written across the paper like on a monitor (lead II, 25 mm/s, 10 mm/mV),
// and the 12 leads on paper. Both come from the heart simulator's own engine (heart/ekg12.js → rhythm.js), so they are the same
// strips the lessons teach with. window.STRIP.draw(host, pic) with pic = {ekg: rhythm} or {leads: ref}; it answers a function that stops it.
window.STRIP = (() => {
  let lib = null, box12 = null;
  const load = () => lib || (lib = import('/heart/ekg12.js'));
  const SECS = 6, HZ = 250, HOLD = 5;   // seconds on the paper, samples a second, seconds a finished strip stays before the next one is written
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  async function strip(host, rhythm, alive) {
    const { engineOf } = await load(); if (!alive()) return () => {};
    const E = engineOf('r_' + rhythm), cv = document.createElement('canvas'), note = document.createElement('p'), btn = document.createElement('button');
    cv.className = 'ekgstrip'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Rhythm strip, lead II, 6 seconds');
    note.className = 'muted small'; note.textContent = 'Lead II, 6 seconds. One large box is 0.2 seconds across and 0.5 mV high.';
    btn.type = 'button'; btn.className = 'quiet small'; btn.textContent = 'Hold the strip still';
    const row = document.createElement('div'); row.className = 'row'; row.append(note, btn); host.replaceChildren(cv, row);
    let buf = [], shown = 0, held = 0, paused = still(), raf = 0, last = performance.now(), on = true;
    const fill = () => { buf = []; for (let i = 0; i < SECS * HZ; i++) { E.step(1 / HZ); buf.push(E.ecg(E.t - 0.3, 'II')); } };
    const paint = () => {
      const W = cv.clientWidth, mm = W / (SECS * 25), H = Math.round(mm * 34), dpr = Math.min(devicePixelRatio || 1, 2); if (W < 40) return;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#fbf1ec'; c.fillRect(0, 0, W, H);
      for (const [s, col, lw] of [[1, 'rgba(226,120,108,.26)', 0.7], [5, 'rgba(214,84,74,.5)', 1]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let x = 0; x <= W; x += mm * s) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y <= H; y += mm * s) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); }
      const lo = Math.min(...buf), hi = Math.max(...buf), y0 = H / 2 + (hi + lo) / 2 * mm * 10, k = Math.min(1, (H * 0.42) / Math.max(0.2, (hi - lo) / 2 * mm * 10));   // 10 mm/mV unless the waves would leave the paper
      c.strokeStyle = '#17171d'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.beginPath();
      for (let i = 0; i < Math.min(shown, buf.length); i++) { const x = i / HZ * 25 * mm, y = y0 - buf[i] * mm * 10 * k; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    };
    const tick = now => {
      if (!on) return; const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (!paused) { if (shown < buf.length) shown += dt * HZ; else if ((held += dt) > HOLD) { fill(); shown = 0; held = 0; } }
      paint(); raf = requestAnimationFrame(tick);
    };
    fill(); if (paused) { shown = buf.length; btn.textContent = 'Write the next 6 seconds'; }
    btn.addEventListener('click', () => { if (still()) { fill(); shown = buf.length; paint(); return; } paused = !paused; if (paused) shown = buf.length; btn.textContent = paused ? 'Let the strip run' : 'Hold the strip still'; });
    const ro = new ResizeObserver(paint); ro.observe(cv); raf = requestAnimationFrame(tick);
    return () => { on = false; cancelAnimationFrame(raf); ro.disconnect(); };
  }

  async function leads(host, ref, alive) {
    const { twelve } = await load(); if (!alive()) return () => {};
    const frame = document.createElement('div'); frame.className = 'ekg12'; host.replaceChildren(frame);
    twelve(null); twelve(ref, frame); box12 = box12 || frame.querySelector('#ek12'); if (box12 && box12.parentNode !== frame) frame.append(box12);
    return () => twelve(null);
  }

  /** Draws the picture of a question into host. Answers a function that stops it. */
  function draw(host, pic) {
    let stop = () => {}, live = true; const alive = () => live;
    (pic.ekg ? strip(host, pic.ekg, alive) : leads(host, pic.leads, alive)).then(f => { live ? (stop = f) : f(); }).catch(() => { if (live) host.textContent = 'The EKG did not load. Check your internet and reload the page.'; });
    return () => { live = false; stop(); };
  }
  return { draw };
})();
