// "🎬 Step by step": an in-depth walkthrough of the open case, one step at a time, each step with its own animation
// (the patient at the bedside, the cause at cell level, what it does to the organ, how the body reacts, what you find,
// each treatment and how it works, then what to watch). Each step can also move the 3D model (view, cut, treatment).
// Shared by the simulators; each one registers its own step builder and animations:
//   CaseWalk.register({sim, host:'css selector of the case title', current:() => caseId, build:id => {title, steps},
//                      anims:{key:(G, p) => void}, sync:(steps, i) => void, reset:() => void})
//   step = {t:'title', lv:'The patient'|'Cell level'|..., d:'html', li:['bullet'], anim:'key', p:{params}, tip:'html'}
// Animations draw on a 1000 x 600 virtual canvas with the drawing kit from cellview.js (window.CellView.kit) plus:
//   G.lt  seconds since this step started, G.k(a, b) eased 0..1 between a and b seconds, G.p the step's params.
(() => {
  if (window.CaseWalk) return;
  const W = 1000, H = 600, TAU = Math.PI * 2;

  // Phones: keep the 3D model on the top part of the screen while something below it is being read or changed
  // (Step by step on the lower half; the brain builders use pin(owner) so the model stays in view while the form scrolls).
  const SPLIT = (() => {
    let host = null, ph = null, old = '', owner = null, tm = 0, mode = '', btn = null;
    const phone = () => innerWidth <= 600 && innerHeight > innerWidth && !document.documentElement.classList.contains('winside');
    const find = () => {
      if (window.CW_SPLIT_HOST) { const h = document.querySelector(window.CW_SPLIT_HOST); if (h) return h; }
      let best = null, ba = 0;
      for (const c of document.querySelectorAll('canvas')) {
        if (c.closest('#cwpan,aside,[role=dialog]')) continue; const r = c.getBoundingClientRect(), a = r.width * r.height;
        if (r.width < innerWidth * .6 || r.height < 150 || getComputedStyle(c).visibility === 'hidden') continue;
        if (a > ba) { ba = a; best = c; }
      }
      return best && best.parentElement;
    };
    const fit = () => { try { dispatchEvent(new Event('resize')); } catch (e) {} };
    function pin(own, o) {
      o = o || {}; if (!phone()) return false;
      if (host) { owner = own || owner; mode = o.mode || mode; return true; }
      const h = find(); if (!h) return false;
      host = h; owner = own || null; mode = o.mode || 'pin'; old = h.getAttribute('style') || '';
      const r = h.getBoundingClientRect(); ph = document.createElement('div'); ph.className = 'cwsph'; ph.style.cssText = 'height:' + Math.round(r.height) + 'px;flex:none';
      h.parentNode.insertBefore(ph, h);
      const hh = o.h || (mode === 'walk' ? 46 : 38);
      h.style.cssText = old + ';position:fixed!important;left:0!important;top:0!important;right:0!important;width:100vw!important;max-width:none!important;height:' + hh + 'vh!important;height:' + hh + 'dvh!important;min-height:0!important;margin:0!important;z-index:9990!important;border-radius:0!important;background:#05090d;box-shadow:0 4px 14px rgba(0,0,0,.6)';
      const R = document.documentElement; R.classList.add('cwpin'); R.classList.toggle('cwsplit', mode === 'walk'); R.style.setProperty('--cwtop', hh + 'dvh'); R.style.scrollPaddingTop = hh + 'vh';
      if (mode !== 'walk') {
        btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cwunpin'; btn.textContent = '✕ Unpin 3D'; btn.title = 'Put the 3D model back in its place on the page';
        btn.onclick = e => { e.stopPropagation(); SPLIT.off = 1; unpin(); }; h.appendChild(btn);
      }
      clearInterval(tm); tm = setInterval(() => { if (!host) return; if (!phone() || (owner && (!owner.isConnected || !owner.getClientRects().length))) unpin(); }, 500);
      fit(); setTimeout(fit, 120); return true;
    }
    function unpin(onlyMode) {
      if (!host || (onlyMode && mode !== onlyMode)) return; clearInterval(tm);
      if (old) host.setAttribute('style', old); else host.removeAttribute('style'); btn && btn.remove(); btn = null; ph && ph.remove(); ph = null; host = null; owner = null;
      const R = document.documentElement; R.classList.remove('cwpin', 'cwsplit', 'cwpt'); R.style.scrollPaddingTop = ''; fit(); setTimeout(fit, 120);
    }
    return {phone, pin, unpin, get on() { return !!host; }, get mode() { return host ? mode : ''; }, off: 0};
  })();
  window.CWSPLIT = SPLIT;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
  const here = (location.pathname.match(/\/([^/]+)\/(index\.html)?$/) || [])[1] || 'sim';
  const REG = {anims: {}};
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem('cw:' + k); localStorage.setItem('cw:' + k, v); } catch (e) {} return null; };

  // ---------------------------------------------------------------- shared animations
  const A = REG.anims;
  // The age of the patient, read from the story of the case (first "x-day/week/month/year-old"). Used for the drawn body, the alarm limits and the healthy numbers.
  function ageOf(w) { const t = [w.title, ...(w.steps || []).slice(0, 2).map(s => (s.d || '') + ' ' + (s.li || []).join(' '))].join(' ').replace(/<[^>]*>/g, ' '), U = {day: 1 / 365, week: 1 / 52, month: 1 / 12, year: 1}, m = /(\d+(?:\.\d+)?)[- ](day|week|month|year)s?[- ]old|\bnewborn (?:boy|girl|baby)\b/i.exec(t); return !m ? 40 : m[1] ? +m[1] * U[m[2].toLowerCase()] : 0; }
  // Does this patient have atrial fibrillation? Read from the title and the first two steps of the case. Then every strip shows uneven beats without P waves.
  function afOf(w) { const t = [w.title, ...(w.steps || []).slice(0, 2).map(s => (s.d || '') + ' ' + (s.li || []).join(' ') + ' ' + ((s.p || {}).signs || []).join(' '))].join(' ').replace(/<[^>]*>/g, ' ').replace(/(arrhythmia \(new|monitor for|risk of|watch for|look for|no) (AF|atrial fibrillation)\b/gi, ' '); return /\b([Aa]trial fibrillation|AF)\b/.test(t); }
  const afAt = k => { const s = Math.sin(k * 12.9898) * 43758.5453; return k + (s - Math.floor(s) - .5) * .42; };   // when beat k comes, counted in average beats
  const afEcg = (G, t, hr, o) => { const rr = 60 / Math.max(20, hr), n = Math.floor(t / rr); let v = .035 * Math.sin(t * 41) + .028 * Math.sin(t * 57 + 1); for (let k = n - 1; k <= n + 1; k++) v += G.pqrst(t - afAt(k) * rr, Object.assign({}, o, {p: 0, qt: Math.min(.26, .3 * Math.sqrt(rr))})); return v; };
  const afSince = x => { let k = Math.floor(x) + 1; while (afAt(k) > x) k--; return x - afAt(k); };   // how long ago the last beat came, in average beats
  // middle of the healthy range by age: heart rate, systolic pressure, breaths; then the alarm limits of the monitor
  const NORM = y => y < .1 ? {hr: 135, sbp: 72, rr: 42, al: [90, 180, 28, 65, 58, 95]} : y < 1 ? {hr: 128, sbp: 88, rr: 34, al: [90, 175, 22, 55, 68, 110]} : y < 3 ? {hr: 112, sbp: 92, rr: 27, al: [75, 150, 18, 40, 72, 115]} : y < 6 ? {hr: 100, sbp: 96, rr: 23, al: [65, 135, 16, 34, 76, 120]} : y < 12 ? {hr: 88, sbp: 104, rr: 19, al: [60, 120, 12, 30, 82, 130]} : {hr: 84, sbp: 118, rr: 16, al: [50, 120, 8, 26, 90, 180]};
  // what the patient looks like, read from the first lines of the case: woman or man, age (gray hair), and skin and hair tone. Where the case names no background the tone comes from its id, so patients differ and each stays the same.
  function lookOf(txt, id, yrs) {
    const t = String(txt || '').replace(/<[^>]*>/g, ' ').slice(0, 260), h = [...String(id)].reduce((a, q) => (a * 31 + q.charCodeAt(0)) >>> 0, 7), f = /\b(woman|girl|female|mother|wife|widow|she|her)\b/i.test(t.split('.')[0]) && !/^\W*\S*\s*(\d+\S*\s+)?(man|boy)\b/i.test(t);
    const tone = /\b(black|african|kenyan|nigerian|haitian|ethiopian|jamaican)\b/i.test(t) ? 3 + h % 2 : /south asian|indian|pakistan|filipin|guatemal|hondur|mexic|latin|hispanic|navajo|native/i.test(t) ? 2 : /\bwhite\b|irish|norweg|polish/i.test(t) ? 0 : /japanese|chinese|korean|thai|vietnam|leban|iran/i.test(t) ? 1 : [0, 1, 2, 0, 3, 1, 4, 0][h % 8];
    const hair = yrs > 74 ? '#e4e2de' : yrs > 60 ? '#a9a6a2' : tone > 2 ? '#1c1614' : ['#4b3a2e', '#2a201a', '#7a4f2c', '#1f1916', '#a8783e'][tone === 0 ? h % 5 : h % 2 ? 1 : 3];
    return {f, skin: ['#edc4a8', '#e0b090', '#c08a62', '#8a5a3c', '#6a4430'][tone], hair, bald: !f && yrs > 48 && h % 3 === 0, beard: !f && yrs > 24 && h % 4 === 1, gown: ['#7fa6c8', '#86b3a6', '#9a9cc8', '#b7a78e'][(h >> 3) % 4]};
  }
  // every walkthrough passes here: the patient's age goes to the pictures, and a child's numbers settle at a child's values, not an adult's
  function made(id) {
    const w = REG.build && REG.build(id); if (!w || !w.steps) return w; const y = ageOf(w); w.yrs = y; w.af = afOf(w); const s0 = w.steps[0], look = lookOf(s0 && s0.d || w.title, id, y); for (const s of w.steps) if (s.p && (s.anim === 'patient' || s.anim === 'tx_assess') && !s.p.look) s.p = Object.assign({}, s.p, {look}); if (y >= 12) return w; const N = NORM(y);
    for (const s of w.steps) { if (!s.p) continue; if (s.anim === 'patient' || s.anim === 'tx_assess') s.p = Object.assign({}, s.p, {yrs: y});
      if (s.anim === 'trend') s.p = Object.assign({}, s.p, {series: (s.p.series || []).map(q => q.n === 'HR' && [84, 100, 80].includes(q.b) || q.n === 'HR' && q.b < N.al[0] ? Object.assign({}, q, {b: N.hr, hi: Math.max(q.hi, q.a + 10)}) : q.n === 'SBP' && [118, 100].includes(q.b) ? Object.assign({}, q, {b: N.sbp}) : q.n === 'RR' && q.b < N.al[2] ? Object.assign({}, q, {b: Math.min(N.rr, Math.max(q.a, N.al[2])), hi: Math.max(q.hi, q.a + 6)}) : q)}); }
    return w;
  }
  // a patient in bed, side view, breathing at the case's rate, with the oxygen device on the face
  function bed(G, x, y, s, p) {
    const yrs = p.yrs ?? cur?.yrs ?? 40, baby = yrs < 1.6, prone = p.posture === 'prone', [bk, hk] = baby ? [.5, 1.75] : yrs < 3 ? [.55, 1.5] : yrs < 6 ? [.66, 1.32] : yrs < 12 ? [.79, 1.16] : [1, 1];   // body size and head size of a child
    const c = G.ctx, br = Math.sin(G.t * TAU * (p.rr ?? 14) / 60), up = baby ? 0 : p.posture === 'upright' ? .55 : p.posture === 'semi' ? .3 : p.posture === 'prone' ? 0 : .05;
    const rr = (x0, y0, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x0, y0, w, h, r) : c.rect(x0, y0, w, h); };
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    if (baby) { c.scale(1.5, 1.5); c.translate(10, -24); }
    if (baby) crib(c, rr, 0); else {
    // hospital bed: wheels, frame, head and foot boards, mattress
    c.fillStyle = '#1c2630'; for (const wx of [-325, 225]) { c.beginPath(); c.arc(wx, 122, 11, 0, TAU); c.fill(); } c.fillStyle = '#55687a'; for (const wx of [-325, 225]) { c.beginPath(); c.arc(wx, 122, 4, 0, TAU); c.fill(); }
    c.fillStyle = '#33424f'; c.fillRect(-329, 56, 8, 58); c.fillRect(221, 56, 8, 58); c.fillStyle = '#2b3846'; rr(-354, 42, 606, 16, 5); c.fill(); c.fillStyle = '#3b4c5b'; rr(-240, 58, 420, 10, 4); c.fill();
    c.fillStyle = '#44586a'; rr(-372, -34, 14, 92, 6); c.fill(); rr(254, -6, 12, 64, 6); c.fill();
    c.fillStyle = '#d9e2ea'; rr(-354, 10, 604, 34, 10); c.fill(); c.fillStyle = '#c3cfda'; rr(-354, 32, 604, 12, 6); c.fill(); }
    const lk = p.look || {}, skin = G.mix(lk.skin || '#e0b090', '#9aa6d0', clamp(((p.spo2 ?? 97) < 90 ? (90 - p.spo2) / 18 : 0))), shade = G.mix(skin, '#7a4a38', .32), sweat = p.distress || 0;
    c.save(); if (bk !== 1) { c.translate(-22, 12); c.scale(bk * (baby ? .66 : 1), bk); c.translate(22, -12); }
    if (prone) { c.fillStyle = '#3f5468'; rr(-52, -44, 62, 56, 14); c.fill(); c.translate(0, -46); }   // belly down: the hips lie on a pad
    // legs under the blanket, with the knees and the feet showing through
    c.fillStyle = '#5f86ab'; c.beginPath(); c.moveTo(-40, 14); c.lineTo(244, 14); c.lineTo(244, -6); c.quadraticCurveTo(240, -44, 222, -40); c.quadraticCurveTo(212, -22, 190, -20); c.quadraticCurveTo(130, -20, 96, -34); c.quadraticCurveTo(50, -36, -24, -26); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(20,40,60,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-20, -8); c.quadraticCurveTo(70, -20, 200, -8); c.moveTo(60, 6); c.quadraticCurveTo(130, -2, 236, 6); c.stroke();
    c.fillStyle = '#7fa3c4'; c.beginPath(); c.moveTo(-40, 14); c.quadraticCurveTo(-36, -14, -24, -26); c.lineTo(-6, -25); c.quadraticCurveTo(-18, -8, -20, 14); c.closePath(); c.fill();   // folded top edge of the blanket
    c.restore();
    // the raised back section, then the patient on it (head end at negative x)
    c.save(); c.translate(-22, 12); c.rotate(up); c.translate(-80, 0);   // the back section hinges at the hips, so the trunk always meets the legs
    if (up > .1) { c.fillStyle = '#c9d4de'; rr(-204, -3, 286, 14, 6); c.fill(); c.fillStyle = '#2b3846'; rr(-200, 10, 278, 6, 3); c.fill(); }
    if (bk !== 1) { c.translate(80, 0); c.scale(bk, bk); c.translate(-80, 0); }
    if (prone) { c.fillStyle = '#3f5468'; rr(-134, -44, 96, 46, 13); c.fill(); c.fillStyle = '#9fb4c6'; rr(-226, -14, 78, 16, 7); c.fill(); c.translate(0, -100); c.scale(1, -1); }   // chest pad and face cradle, the body turned over
    const chest = 6 + br * (p.vt ? 7 : 4) * (p.shallow ? .4 : 1);
    // pillow
    if (!prone && !baby) { c.fillStyle = '#eef2f6'; c.beginPath(); c.ellipse(-196, -9, 52, 15, -.04, 0, TAU); c.fill(); c.strokeStyle = '#cdd6de'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-236, -8); c.quadraticCurveTo(-196, -2, -152, -8); c.stroke(); }
    // neck
    c.fillStyle = shade; c.beginPath(); c.moveTo(-158, -60); c.lineTo(-126, -46); c.lineTo(-126, -16); c.lineTo(-160, -22); c.closePath(); c.fill();
    // torso in a gown: the chest rises with each breath
    c.fillStyle = lk.gown || '#7fa6c8'; c.beginPath(); c.moveTo(-134, -2); c.lineTo(-136, -40); c.quadraticCurveTo(-96, -62 - chest, -50, -54 - chest * .8); c.quadraticCurveTo(10, -44 - chest * .3, 78, -34); c.lineTo(80, 0); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { c.beginPath(); c.arc(-110 + i * 21 + j * 10, -34 + j * 15, 1.6, 0, TAU); c.fill(); }
    c.strokeStyle = '#5c82a6'; c.lineWidth = 3; c.beginPath(); c.moveTo(-136, -40); c.quadraticCurveTo(-128, -30, -132, -14); c.stroke();
    // arm on the bed beside the body: sleeve, forearm, hand with fingers, IV line
    if (prone) { c.strokeStyle = '#6a92b6'; c.lineWidth = 22; c.beginPath(); c.moveTo(-108, -30); c.lineTo(-58, -34); c.stroke(); c.strokeStyle = skin; c.lineWidth = 15; c.beginPath(); c.moveTo(-54, -34); c.lineTo(20, -32); c.stroke(); c.fillStyle = skin; c.beginPath(); c.ellipse(32, -31, 12, 7, 0, 0, TAU); c.fill(); } else {
    c.strokeStyle = lk.gown ? G.mix(lk.gown, '#20405a', .22) : '#6a92b6'; c.lineWidth = 24; c.beginPath(); c.moveTo(-112, -22); c.lineTo(-62, -9); c.stroke();
    c.strokeStyle = skin; c.lineWidth = 17; c.beginPath(); c.moveTo(-60, -9); c.lineTo(22, -11); c.stroke();
    c.fillStyle = skin; c.beginPath(); c.ellipse(36, -12, 13, 8, 0, 0, TAU); c.fill(); c.strokeStyle = shade; c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(38, -16 + i * 4); c.lineTo(48, -15 + i * 4); c.stroke(); }
    c.fillStyle = '#f4f7fa'; c.fillRect(-18, -20, 12, 9); c.strokeStyle = 'rgba(200,230,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, -20); c.quadraticCurveTo(-30, -70, -8, -120); c.stroke(); }
    if (hk !== 1) { c.translate(-150, -6); c.scale(hk, hk); c.translate(150, 6); }
    if (lk.f && !baby && yrs > 4) { c.fillStyle = lk.hair; c.beginPath(); c.moveTo(-206, -66); c.quadraticCurveTo(-238, -56, -236, -26); c.quadraticCurveTo(-240, -4, -214, -4); c.quadraticCurveTo(-176, 2, -146, -10); c.quadraticCurveTo(-138, -18, -150, -24); c.quadraticCurveTo(-176, -14, -196, -30); c.closePath(); c.fill(); }   // longer hair on the pillow
    // head in profile, face up: hair, ear, brow, eye, nose, lips, chin
    c.fillStyle = skin; c.beginPath(); c.moveTo(-152, -70); c.quadraticCurveTo(-146, -56, -152, -40); c.quadraticCurveTo(-160, -14, -188, -10); c.quadraticCurveTo(-222, -12, -222, -44); c.quadraticCurveTo(-220, -68, -202, -72);
    c.lineTo(-190, -75); c.lineTo(-186, -76); c.quadraticCurveTo(-180, -86, -175, -86); c.lineTo(-172, -77); c.lineTo(-167, -78); c.lineTo(-164, -75); c.lineTo(-161, -77); c.quadraticCurveTo(-153, -79, -152, -70); c.closePath(); c.fill();
    if (lk.beard && yrs > 24) { c.fillStyle = G.rgba(lk.hair, .75); c.beginPath(); c.moveTo(-152, -70); c.quadraticCurveTo(-146, -56, -152, -40); c.quadraticCurveTo(-160, -18, -176, -14); c.quadraticCurveTo(-172, -34, -163, -46); c.quadraticCurveTo(-158, -56, -161, -66); c.closePath(); c.fill(); }
    c.fillStyle = lk.hair || '#4b3a2e'; if (lk.bald) { c.beginPath(); c.moveTo(-216, -30); c.quadraticCurveTo(-218, -10, -190, -8); c.quadraticCurveTo(-176, -10, -172, -20); c.quadraticCurveTo(-190, -22, -198, -36); c.closePath(); c.fill(); } else {c.beginPath(); c.moveTo(-200, -73); c.quadraticCurveTo(-226, -70, -225, -42); c.quadraticCurveTo(-224, -12, -190, -8); c.quadraticCurveTo(-176, -10, -172, -20); c.quadraticCurveTo(-196, -24, -200, -46); c.quadraticCurveTo(-202, -60, -192, -68); c.closePath(); c.fill(); }
    c.fillStyle = shade; c.beginPath(); c.ellipse(-180, -40, 6, 9, .2, 0, TAU); c.fill(); c.strokeStyle = G.mix(skin, '#7a4a38', .55); c.lineWidth = 1.5; c.beginPath(); c.arc(-180, -40, 3.5, -1, 2); c.stroke();
    c.strokeStyle = lk.hair ? G.mix(lk.hair, '#2a1c14', .35) : '#3a2c22'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-193, -70); c.lineTo(-185, -71); c.stroke();
    const shut = p.eyes === 'closed' || (G.t % 4.2) < .14; c.lineWidth = 2; c.beginPath(); if (shut) { c.moveTo(-191, -65); c.lineTo(-184, -65); c.stroke(); } else { c.fillStyle = '#f4f1ec'; c.ellipse(-188, -65, 4.5, 3, 0, 0, TAU); c.fill(); c.fillStyle = '#2a2a2a'; c.beginPath(); c.arc(-187.5, -66, 2, 0, TAU); c.fill(); }
    c.strokeStyle = '#a2565a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-166, -76); c.lineTo(-163, -70); c.stroke();
    // oxygen devices on the face
    if (p.o2 === 'nc' || p.o2 === 'hfnc') { c.strokeStyle = '#bfe6ff'; c.lineWidth = p.o2 === 'hfnc' ? 5 : 3; c.beginPath(); c.moveTo(-172, -80); c.quadraticCurveTo(-176, -58, -182, -44); c.quadraticCurveTo(-170, -20, -110, -8); c.lineTo(-60, 14); c.stroke(); c.lineWidth = p.o2 === 'hfnc' ? 6 : 4; c.beginPath(); c.moveTo(-174, -84); c.lineTo(-170, -78); c.stroke(); }
    if (p.o2 === 'mask' || p.o2 === 'nrb' || p.o2 === 'niv' || p.o2 === 'bvm') { c.fillStyle = 'rgba(200,235,255,.5)'; c.strokeStyle = '#9fd8ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-188, -76); c.quadraticCurveTo(-178, -104, -160, -92); c.quadraticCurveTo(-150, -84, -154, -70); c.quadraticCurveTo(-170, -72, -188, -76); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(190,220,240,.8)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-186, -76); c.quadraticCurveTo(-200, -50, -212, -30); c.stroke();
      if (p.o2 === 'nrb') { c.fillStyle = 'rgba(190,230,255,.5)'; c.beginPath(); c.ellipse(-140, -92 - Math.max(0, br) * 2, 12 - Math.max(0, br) * 3, 20, .5, 0, TAU); c.fill(); c.stroke(); }
      c.strokeStyle = '#bfe6ff'; c.lineWidth = p.o2 === 'niv' ? 7 : 4; c.beginPath(); c.moveTo(-166, -98); c.quadraticCurveTo(-150, -150, -90, -130); c.stroke(); }
    if (p.o2 === 'ett' && prone) { c.strokeStyle = '#cfe6f8'; c.lineWidth = 7; c.beginPath(); c.moveTo(-164, -76); c.quadraticCurveTo(-176, -96, -250, -92); c.stroke(); } else if (p.o2 === 'ett') { c.strokeStyle = '#e8f4ff'; c.lineWidth = 6; c.beginPath(); c.moveTo(-164, -74); c.lineTo(-160, -98); c.stroke(); c.fillStyle = '#7fb8e8'; c.fillRect(-166, -108, 12, 10); c.strokeStyle = '#cfe6f8'; c.lineWidth = 7; c.beginPath(); c.moveTo(-160, -108); c.quadraticCurveTo(-158, -140, -100, -136); c.stroke();
      c.strokeStyle = '#f4f7fa'; c.lineWidth = 3; c.beginPath(); c.moveTo(-170, -78); c.quadraticCurveTo(-176, -58, -184, -46); c.stroke(); }
    if (sweat > .3) for (let i = 0; i < 4; i++) G.dot(-214 + ((G.t * 14 + i * 9) % 22), -68 + i * 7, 2.2, '#bfe8ff', 0, .8);
    c.restore();
    // side rail in front
    if (baby) crib(c, rr, 1); else c.strokeStyle = 'rgba(150,170,190,.5)', c.lineWidth = 4, rr(60, -22, 150, 34, 10), c.stroke(), c.beginPath(), c.moveTo(110, -22), c.lineTo(110, 12), c.moveTo(160, -22), c.lineTo(160, 12), c.stroke();
    c.restore();
  }
  // a baby's cot: a firm flat mattress on a stand, clear walls on both sides
  function crib(c, rr, front) {
    if (!front) { c.fillStyle = '#1c2630'; for (const wx of [-190, 90]) { c.beginPath(); c.arc(wx, 102, 9, 0, TAU); c.fill(); } c.fillStyle = '#3b4c5b'; c.fillRect(-194, 44, 8, 54); c.fillRect(86, 44, 8, 54); rr(-226, 34, 352, 14, 5); c.fill(); c.fillStyle = 'rgba(170,205,230,.13)'; rr(-226, -84, 352, 120, 12); c.fill(); c.fillStyle = '#d9e2ea'; rr(-218, 10, 336, 25, 8); c.fill(); c.fillStyle = '#f0f4f7'; rr(-214, 8, 328, 8, 4); c.fill(); }
    else { c.fillStyle = 'rgba(190,220,240,.07)'; rr(-226, -84, 352, 120, 12); c.fill(); c.strokeStyle = 'rgba(190,220,240,.55)'; c.lineWidth = 3; c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(-222, -84); c.lineTo(122, -84); c.stroke(); }
  }
  // a bedside monitor with scrolling traces
  function monitor(G, x, y, w, h, v) { if (G.fx && G._rw) return G.later(() => monitor(G, x, y, w, h, v));
    const fk0 = G.fk, rw = G._rw; G.fk = 1; G._rw = false;   // the monitor stays a flat screen   // the monitor sizes its own numbers from its box
    const c = G.ctx; c.save(); c.fillStyle = '#05080b'; c.strokeStyle = '#3a4a58'; c.lineWidth = 3; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, 10) : c.rect(x, y, w, h); c.fill(); c.stroke();
    const tw = w * .62, row = h / 4, hr = Math.max(1, v.hr ?? 80), rr = v.rr ?? 14;
    const own = !v.flat && !v.vf && REG.strip && cur ? REG.strip(G, hr, cur.id) : null;   // the heart simulator hands over this patient's own rhythm
    const ecg = own ? own.ecg : u => v.flat ? Math.sin(u * 30) * .02 : v.vf ? Math.sin(u * 47 + G.t * 9) * .35 + Math.sin(u * 23 - G.t * 5) * .25 : cur?.af ? afEcg(G, u * 3 + G.t, hr, {st: v.st || 0}) : G.beats(u * 3 + G.t - .2 * 60 / hr, hr, {st: v.st || 0});
    const pl = own ? u => own.pleth(u) * .8 * (v.pleth ?? 1) : u => { if (v.flat || v.vf) return 0; const ph = cur?.af ? afSince((u * 3 + G.t) * hr / 60 - .2) : ((u * 3 * hr / 60 + G.t * hr / 60 - .1) % 1 + 1) % 1; return Math.max(0, Math.sin(ph * Math.PI * 1.6)) * (ph < .62 ? 1 : 0) * .8 * (v.pleth ?? 1); };
    const rs = u => Math.sin((u * 3 * rr / 60 + G.t * rr / 60) * TAU) * .5;
    G.wave(x + 12, y + row * .75, tw, row * .5, ecg, '#5fe08a', 2.2);
    G.wave(x + 12, y + row * 1.9, tw, row * .6, pl, '#5fd0ff', 2.2);
    G.wave(x + 12, y + row * 2.75, tw, row * .4, rs, '#ffe066', 2);
    const nx = x + tw + 24, fs = Math.round(h / 8.5);
    const AL = NORM(v.yrs ?? cur?.yrs ?? 40).al, bad = (val, lo, hi) => val != null && (val < lo || val > hi) && Math.sin(G.t * 6) > 0;
    const num = (yy, lab, val, col, lo, hi) => { G.text(nx, yy - fs * (fk0 > 1.2 ? .68 : .55), lab, {fs: fk0 > 1.2 ? Math.max(18, fs * .42) : fs * .42, col: '#8aa0b0', al: 'left', w: 600}); const vt = val == null ? '--' : String(val); let vf = fs; c.font = `800 ${vf}px system-ui,sans-serif`; const vw = c.measureText(vt).width, vr = x + w - 8 - nx; if (vw > vr) vf = Math.floor(vf * vr / vw); G.text(nx, yy + fs * .2, vt, {raw: 1, fs: vf, col: bad(+String(val).split('/')[0], lo, hi) ? '#ff5a5a' : col, al: 'left', w: 800}); };
    num(y + row * .55, 'HR', v.flat || v.vf ? '--' : v.hr, '#5fe08a', AL[0], AL[1]); num(y + row * 1.6, 'SpO₂', v.spo2 == null ? null : v.spo2 + '%', '#5fd0ff', 92, 101);
    num(y + row * 2.6, 'RR', v.rr, '#ffe066', AL[2], AL[3]); num(y + row * 3.55, 'BP', v.bp || null, '#ff9ab0', AL[4], AL[5]);
    G.text(x + 12, y + h - 14, typeof v.temp === 'string' ? 'T ' + v.temp.split(' /')[0] : v.temp ? 'T ' + (v.temp * 1.8 + 32).toFixed(1) + ' °F' : '', {fs: fk0 > 1.2 ? Math.max(18, fs * .45) : fs * .45, col: '#c8d4de', al: 'left'});
    c.restore(); G.fk = fk0; G._rw = rw;
  }
  A.patient = (G, p) => {
    G.bg('#16222c', '#070b10');
    const c = G.ctx; c.fillStyle = '#101820'; c.fillRect(0, 470, W, 130);
    bed(G, 412, 400, 1.05, p);
    monitor(G, 640, 60, 330, 250, p);
    if (G.lab) {
      // every sign in full: long ones take two or three lines, and the words get a little smaller before the boxes reach the patient
      const items = (p.signs || []).slice(0, 4).map(String), c = G.ctx, bw = 590; let fs = Math.round(15 * G.fk), L, tot;
      const lay = () => { c.font = `600 ${fs}px system-ui,sans-serif`; L = items.map(s => { const o = []; let ln = ''; for (const w of s.split(' ')) { const t = ln ? ln + ' ' + w : w; if (ln && c.measureText(t).width > bw - 26) { o.push(ln); ln = w; } else ln = t; } o.push(ln); return o; }); tot = L.reduce((q, l) => q + l.length * fs * 1.22 + fs * .75 + 7, 0); };
      c.save(); const ph = G.fk > 1.3, f0 = fs; const most = p.posture === 'upright' ? 165 : p.posture === 'semi' ? 185 : 236;   // room above the head, which is higher when the bed is raised
      for (lay(); tot > most && fs > 14; fs--, lay()) if (ph && fs < 19 && items.length > 2) { items.pop(); fs = f0 + 1; }   // on a phone fewer signs in readable letters: all of them are in the text below
      let y = 50;
      L.forEach((ls, i) => { const a = G.k(.4 + i * .5, 1 + i * .5), lh = fs * 1.22, bh = ls.length * lh + fs * .75, tw = Math.min(bw, Math.max(...ls.map(l => c.measureText(l).width)) + 26);
        c.globalAlpha = a; c.fillStyle = 'rgba(10,20,28,.85)'; c.strokeStyle = '#3a5566'; c.lineWidth = 1.5; c.fillRect(24, y, tw, bh); c.strokeRect(24, y, tw, bh);
        ls.forEach((l, j) => G.text(37, y + bh / 2 + (j - (ls.length - 1) / 2) * lh + 1, l, {fs, al: 'left', col: '#e6eef4', raw: 1})); y += bh + 7; });
      c.restore();
    }
  };
  // trend of the numbers after treatment: lines drawn over time with the treatment markers
  A.trend = (G, p) => {
    G.bg('#111c25', '#05090d');
    const c = G.ctx, x0 = 90, long = Math.max(0, ...(p.marks || []).map(m => m.n.length)), Z = long > 18 && G.fk > 1.3 ? 206 : long > 44 ? 172 : 112, y0 = p.marks && p.marks.length && G.lab ? Z + 12 : 70, w = 820, h = 470 - y0, u = G.k(.2, 5.5);
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(x0, y0 + h * i / 4); c.lineTo(x0 + w, y0 + h * i / 4); c.stroke(); }
    G.text(x0 + w / 2, y0 + h + 32, p.xlab || 'Time after treatment starts', {fs: 15, col: '#9fb3c2'});
    const marks = p.marks || [], xs = marks.map((m, i) => x0 + w * (m.at ?? (i + 1) / (marks.length + 1))), rows = Math.min(3, Math.max(G.fk > 1.3 && marks.length > 1 && long > 18 ? 2 : 1, ...marks.map((m, i) => i ? Math.ceil((G.fk > 1.3 && long > 18 ? 270 : 175) / (xs[i] - xs[i - 1])) : 1))), least = rows > 1 && G.fk > 1.3 ? 290 : 150;   // treatments given close together: their names take turns on two or three rows
    marks.forEach((m, i) => { const mx = x0 + w * (m.at ?? (i + 1) / (marks.length + 1)); if ((mx - x0) / w > u) return; c.strokeStyle = 'rgba(95,208,138,.6)'; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(mx, G.lab ? y0 - Z - 4 + (i % rows) * (Z - 2) / rows : y0); c.lineTo(mx, y0 + h); c.stroke(); c.setLineDash([]); if (G.lab) { const at = xs[i], next = xs[i + rows] ?? x0 + w + 80, y1 = y0 - Z - 4 + (i % rows) * (Z - 2) / rows; let l = at + 3, r = next - 4; if (r - l < least) { r = Math.min(x0 + w + 80, l + least, i + rows < xs.length ? next - 4 : 1e4); l = Math.min(l, r - 150); } G.text(l, y1 + 10, '💊\u00a0' + m.n, {fs: 13, al: 'left', col: '#8fe0a8', ln: 7, box: [l - 1, y1, r, y1 + (Z - 2) / rows - 2]}); } });
    const ends = [];
    for (const s of p.series || []) {
      c.strokeStyle = s.col; c.lineWidth = 4; c.beginPath();
      const N = 80; let lx = 0, ly = 0;
      for (let i = 0; i <= N * u; i++) { const f = i / N, v = s.f ? s.f(f) : s.a + (s.b - s.a) * ease(f * 1.3), yy = y0 + h * (1 - (v - s.lo) / (s.hi - s.lo)), xx = x0 + w * f; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); lx = xx; ly = yy; }
      c.stroke(); G.dot(lx, ly, 6, s.col, 10);
      if (G.lab) { const val = s.f ? s.f(u) : s.a + (s.b - s.a) * ease(u * 1.3); ends.push({x: lx, y: ly - 14, far: lx > x0 + w * .55, col: s.col, t: s.n + ' ' + (Math.abs(val) < 10 && (s.hi - s.lo) < 20 ? val.toFixed(1) : Math.round(val)) + (s.unit || '')}); }
    }
    // labels: near the right edge they sit to the left of the point so they are never cut off; lines that end close together get their labels spread apart
    ends.sort((a, b) => a.y - b.y); const gap = 22 * Math.max(1, G.fk || 1); for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < gap) ends[i].y = Math.max(ends[i - 1].y + gap, ends[i].y + 14 + gap * .7);   // pushed below its own line, not onto it
    const over = ends.length ? ends[ends.length - 1].y - (y0 + h + 4) : 0; if (over > 0) for (const e of ends) e.y -= over;
    for (const e of ends) G.text(e.x + (e.far ? -10 : 10), e.y, e.t, {fs: 15, al: e.far ? 'right' : 'left', col: e.col, w: 700});
  };
  // antibiotics killing bacteria, neutrophils clearing the debris
  A.tx_abx = (G, p) => {
    G.bg('#1d1418', '#08060a');
    const kill = G.k(1.2, 6.5), c = G.ctx, viral = /vir\b|vir[ ,(]|antivir|oseltam|valacyc|famcyc/i.test((p.drug || '') + ' ' + (p.n || '') + ' ' + (p.title || '')), round = p.gram === 'pos'; G.tissue(0, 0, 1000, 600, '#8a5a5c', 11, 90, .55); c.fillStyle = 'rgba(40,10,14,.35)'; c.fillRect(0, 0, 1000, 600);
    if (viral) { // the virus is caught while the cell copies it, so fewer new ones leave
      G.cell(480, 330, 390, 230, {fill: '#c99a92', edge: '#6a3a4a', seed: 6, wob: .03}); G.swarm(20, 4, 190, 170, 580, 320, (x, y, i) => { const d = Math.max(0, Math.min(1, kill * 1.5 - i / 20)); G.virus(x, y, 21, d > .5 ? '#8a7a86' : '#d8567e', i, 1 - .75 * d); if (d > .1 && d < .95) G.mol(x + 20, y - 16, 11, '#ffd34a', i); }, 7); G.flow(Math.round(10 * (1 - kill)) + 1, 6, u => [740 + u * 260, 220 - u * 160 + Math.sin(u * 8) * 20], .12, (x, y, i) => G.virus(x, y, 18, '#d8567e', i)); G.flow(14, 9, u => [20 + u * 460, 90 + u * 180 + Math.sin(u * 9) * 40], .1, (x, y, i) => G.mol(x, y, 12, '#ffd34a', G.t * .5 + i));
      if (G.lab) { G.label(300, 300, 'New copies are cut short', 170, 560, {}); G.title(p.vt || 'Antiviral: the virus cannot finish copying itself, so fewer new ones leave the cell'); } return; }
    G.swarm(17, 3, 110, 90, 760, 420, (x, y, i) => { const d = Math.max(0, Math.min(1, kill * 1.5 - i / 17)), r = round ? 19 : 21; G.germ(x, y, r, i * 1.3 + Math.sin(G.t * .4 + i) * .2, round ? '#7a4fd0' : '#d0507a', d, round);
      if (d > .25) for (let k = 0; k < 9; k++) { const a = k * .7 + i, q = r * (1 + 2.4 * d); G.dot(x + Math.cos(a) * q * 1.3, y + Math.sin(a) * q, 3 + k % 3, k % 2 ? '#e8a0c0' : '#a86a90', 0, .9 - .5 * d); }
      if (d > 0 && d < .8) G.mol(x + 26, y - 18, 11, '#ffd34a', i); }, 9);
    G.flow(16, 9, u => [40 + u * 920, 300 + Math.sin(u * 9 + 1) * 200], .07, (x, y, i) => G.mol(x, y, 12, '#ffd34a', G.t * .5 + i));
    G.wbc(170 + Math.sin(G.t * .5) * 40 + 90 * kill, 440, 64, G.k(2.5, 4.5)); G.wbc(830 + Math.cos(G.t * .4) * 40 - 70 * kill, 170, 60, G.k(3, 5));
    if (G.lab) { G.label(230, 440, 'White cells clear what is left', 250, 560, {a: G.k(4, 5)}); G.title(p.title || 'Antibiotics break the bacterial wall: the bacteria burst and white cells clear the debris'); }
  };
  // IV fluid or blood filling the circulation
  A.tx_fluids = (G, p) => {
    G.bg('#121a24', '#06090d');
    const c = G.ctx, f = G.k(.5, 6), col = p.blood ? '#a8141e' : '#8fd0f4', hb = Math.sin(G.turn('fl', 1.5) * TAU);
    // bag with a scale, drip chamber, tube
    c.fillStyle = '#9fb0be'; c.fillRect(128, 0, 6, 34); const g = c.createLinearGradient(58, 0, 206, 0); g.addColorStop(0, 'rgba(230,244,252,.55)'); g.addColorStop(.3, 'rgba(200,224,240,.2)'); g.addColorStop(1, 'rgba(230,244,252,.45)'); c.fillStyle = g; c.strokeStyle = '#cfe4f2'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(58, 32, 146, 196, 22); c.fill(); const lvl = 170 * (1 - f * .72); c.save(); c.clip(); c.fillStyle = G.rgba(col, p.blood ? .95 : .55); c.beginPath(); c.moveTo(58, 228 - lvl); c.quadraticCurveTo(131, 233 - lvl + 3 * Math.sin(G.t * 2), 204, 228 - lvl); c.lineTo(204, 230); c.lineTo(58, 230); c.fill(); c.restore(); c.strokeStyle = 'rgba(30,50,66,.65)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(196, 62 + i * 18); c.lineTo(196 - (i % 2 ? 12 : 22), 62 + i * 18); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(70, 52, 9, 150);
    c.fillStyle = 'rgba(210,232,246,.35)'; c.strokeStyle = '#cfe4f2'; c.beginPath(); c.roundRect(119, 236, 24, 62, 8); c.fill(); c.stroke(); c.fillStyle = G.rgba(col, .8); c.fillRect(121, 276, 20, 20); c.beginPath(); c.roundRect(58, 32, 146, 196, 22); c.stroke(); G.dot(131, 246 + (G.t * 60) % 28, 4.5, col, 0); for (const [w, q] of [[13, '#b9cfdd'], [8, col]]) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(131, 298); c.bezierCurveTo(120, 420, 170, 410, 268, 410); c.stroke(); } G.text(156, 330, p.blood ? 'Blood' : 'Crystalloid', {fs: 16, al: 'left', col: '#cfe0ec'});
    // the vein fills and carries more blood to the heart
    const r = 40 + 44 * f; G.tube(250, 800, 410, r, {wall: '#8a5a86', lum: '#3a0f1c', wt: 13}); G.flow(Math.round(22 + 34 * f), 4, u => [250 + u * 550, 410 + (Math.sin(u * 40 + 3) * .7) * r * .8], .1 + .16 * f, (x, y, i) => G.rbc(x, y, 15, G.t + i, '#b0222c'));
    if (!p.blood) G.flow(36, 7, u => [250 + u * 550, 410 + Math.cos(u * 33) * r * .75], .12 + .2 * f, (x, y) => G.dot(x, y, 5, '#a8dcff', 4, .85)); c.save(); c.fillStyle = '#d5dfe8'; c.beginPath(); c.moveTo(250, 404); c.lineTo(380, 408); c.lineTo(250, 416); c.fill(); c.restore();
    G.art('heart', 850, 330, 300 * (.9 + .1 * f) * (1 + .025 * hb)); G.bar(560, 84, 34, 180, .3 + .5 * f, f > .5 ? '#5fe08a' : '#ffb04a', 'MAP');
    if (G.lab) { G.label(520, 410, 'Fuller veins, more return to the heart', 420, 560, {}); G.title(p.title || 'Volume refills the veins: more blood returns to the heart, so stroke volume and pressure rise'); }
  };
  // vasopressor: alpha-1 receptors make the arteriole smooth muscle contract
  A.tx_pressor = (G, p) => {
    G.bg('#1a1418', '#08060a');
    const c = G.ctx, f = G.k(1.6, 5.5), dock = G.k(.6, 2.6), R = 138, xa = 190, xb = 560, y = 322, drug = p.drug || 'Norepinephrine', vaso = /vasopressin/i.test(drug), rec = vaso ? 'V1' : 'alpha-1';
    G.tissue(0, 0, 1000, 600, '#5c2c36', 6, 240, .45);
    // before: the arteriole is slack and wide, so blood runs off easily and the pressure behind it is low
    G.artery(xa, y, R, .04, {cells: 16, seed: 5});
    // with the drug: the same arteriole, its muscle ring tightening as the receptors are taken
    const ri = G.artery(xb, y, R, .04 + .86 * f, {cells: 16});
    // receptors on the outer muscle cells; each drug molecule travels in and docks on one, and the docked receptor lights up
    const n = 12; for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU, d = clamp(dock * 1.6 - i / n * .6), rx = xb + Math.cos(a) * (R + 4), ry = y + Math.sin(a) * (R + 4);
      c.save(); c.translate(rx, ry); c.rotate(a + Math.PI / 2); c.strokeStyle = d >= 1 ? '#7df0ff' : '#4aa6c4'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -5); c.moveTo(0, -5); c.lineTo(-7, -14); c.moveTo(0, -5); c.lineTo(7, -14); c.stroke(); c.restore();
      const far = R + 70 + 26 * Math.sin(i * 2.1), q = far + (R + 17 - far) * d, wob = (1 - d) * Math.sin(G.t * 2 + i) * 10; if (d >= 1) G.glow(rx, ry, 20, '#7df0ff', .35); G.dot(xb + Math.cos(a) * q + wob, y + Math.sin(a) * q + wob * .6, 6.5, '#ffd34a', 8); }
    // MAP gauge with a scale: 40 to 100 mmHg, the goal line at 65
    const bx = 880, by = 130, bw = 40, bh = 330, m0 = p.map0 || 54, m1 = p.map1 || 70, m = m0 + (m1 - m0) * f, Y = v => by + bh * (1 - (v - 40) / 60);
    c.save(); c.fillStyle = 'rgba(8,14,20,.85)'; c.fillRect(bx, by, bw, bh); c.fillStyle = m >= 65 ? '#5fe08a' : '#ffb04a'; c.fillRect(bx, Y(m), bw, by + bh - Y(m)); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; c.strokeRect(bx, by, bw, bh);
    c.strokeStyle = '#5fe08a'; c.lineWidth = 3; c.setLineDash([7, 5]); c.beginPath(); c.moveTo(bx - 14, Y(65)); c.lineTo(bx + bw + 14, Y(65)); c.stroke(); c.setLineDash([]); c.restore(); G.taken(bx - 60, by - 30, bw + 120, bh + 70);
    if (G.lab) {
      for (const v of [40, 80, 100]) G.text(bx - 10, Y(v), String(v), {fs: 13, col: '#9fb0be', al: 'right', raw: 1}); G.text(bx - 18, Y(65), '65', {fs: 15, col: '#5fe08a', w: 800, al: 'right', raw: 1});
      G.text(bx + bw / 2, by - 16, 'MAP mmHg', {fs: 14, col: '#e6eef4', w: 700, raw: 1}); if (p.map0 || p.map1) G.text(bx + bw / 2, Y(m) - 12, String(Math.round(m)), {fs: 16, col: '#fff', w: 800, raw: 1}); G.text(bx + bw / 2, by + bh + 16, m >= 65 ? 'at goal' : 'below goal', {fs: 14, col: m >= 65 ? '#5fe08a' : '#ffb04a', w: 800, raw: 1});
      G.text(xa, y - R * 1.2 - 34, 'Before', {fs: 19, col: '#ffb04a', w: 800}); G.text(xa, y + R * 1.2 + 26, 'Slack muscle, wide opening', {fs: 15, col: '#e6eef4'}); G.text(xa, y + R * 1.2 + 48, 'blood runs off, pressure stays low', {fs: 14, col: '#9fb0be'});
      G.text(xb, y - R * 1.2 - 34, 'With ' + drug.toLowerCase(), {fs: 19, col: '#5fe08a', w: 800}); G.text(xb, y + R * 1.2 + 26, 'Muscle ring tightens, opening narrows', {fs: 15, col: '#e6eef4'}); G.text(xb, y + R * 1.2 + 48, 'more resistance, so arterial pressure rises', {fs: 14, col: '#9fb0be'});
      G.label(xb + Math.cos(-.9) * (R + 6), y + Math.sin(-.9) * (R + 6), drug + ' on ' + rec + ' receptors', 742, 96, {}); G.label(xb + R * .78, y + R * .3, 'Muscle cells squeeze', 770, 520, {}); }
    G.title(p.title || drug + ': ' + rec + ' receptors squeeze the arterioles, resistance and blood pressure rise');
  };
  // loop diuretic in the nephron: water follows the salt into the urine
  A.tx_diuretic = (G, p) => {
    G.bg('#1b1a1c', '#080708');
    const c = G.ctx, f = G.k(1, 6); G.tissue(0, 0, 1000, 600, '#7a4640', 21, 110, .5); const mg = c.createLinearGradient(0, 0, 0, 600); mg.addColorStop(0, 'rgba(20,6,6,.1)'); mg.addColorStop(1, 'rgba(60,10,8,.5)'); c.fillStyle = mg; c.fillRect(0, 0, 1000, 600);
    const pts = [[-20, 130], [230, 130], [290, 160], [310, 240], [315, 400], [335, 500], [410, 545], [485, 500], [505, 400], [510, 240], [530, 160], [590, 130], [700, 130], [740, 170], [745, 300], [745, 620]]; G.tubule(pts, 27, {wt: 25});
    // the salt pump the drug plugs: the thick rising limb for a loop diuretic, the distal tubule for a thiazide (p.dct)
    const DCT = !!p.dct, PN = DCT ? 5 : 6, PX = DCT ? 745 : 508, PY0 = DCT ? 188 : 230, PDY = DCT ? 26 : 40;
    for (let i = 0; i < PN; i++) for (const s of [-1, 1]) { const y = PY0 + i * PDY, x = PX + s * 29, b = Math.max(0, Math.min(1, f * 8 - i)); c.save(); c.translate(x, y); c.fillStyle = G.mix('#57d98a', '#d8584a', b); c.strokeStyle = 'rgba(20,20,30,.6)'; c.lineWidth = 1.5; for (const q of [-6, 6]) { c.beginPath(); c.ellipse(0, q, 13, 5.5, 0, 0, TAU); c.fill(); c.stroke(); } c.restore(); if (b > .4) G.mol(x - s * 17, y, 10, '#40e0ff', i); else G.ion(x + s * (24 + (G.t * 40 + i * 13) % 44), y, 'Na', '#ffd34a', 9); }
    G.flow(22, 3, u => G.along(pts, u), .075, (x, y, i) => G.ion(x + (i % 3 - 1) * 9, y, i % 3 ? 'Na' : 'Cl', i % 3 ? '#ffd34a' : '#7fd0ff', 10)); G.flow(22 + Math.round(40 * f), 8, u => G.along(pts, u), .1, (x, y, i) => G.dot(x + (i % 5 - 2) * 7, y + (i % 3 - 1) * 6, 5, '#9fd8ff', 3, .85));
    if (!G.art('kidney', 124, 330, 128)) 0; c.fillStyle = 'rgba(220,236,246,.18)'; c.strokeStyle = '#cfe4f2'; c.lineWidth = 3; c.beginPath(); c.roundRect(838, 150, 118, 330, 18); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(236,206,92,.9)'; c.fillRect(838, 480 - 290 * f, 118, 300); c.fillStyle = 'rgba(255,240,170,.7)'; c.fillRect(838, 480 - 290 * f, 118, 5); c.restore(); c.stroke(); c.strokeStyle = 'rgba(230,240,248,.6)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(950, 190 + i * 34); c.lineTo(928, 190 + i * 34); c.stroke(); } G.text(897, 504, 'Urine', {fs: 16});
    if (G.lab) { if (DCT) G.label(774, 250, 'The salt pump blocked in the distal tubule', 560, 70, {}); else G.label(537, 350, 'NKCC2 blocked in the thick ascending limb', 420, 60, {});
      G.title(p.title || (DCT ? 'Chlorthalidone blocks the salt pump further along, in the distal tubule: a little less salt and water, and over weeks the artery wall relaxes'
        : 'Furosemide blocks salt reabsorption in the loop of Henle: water follows the salt out, so the lungs and legs dry')); }
  };
  // corticosteroid switching off inflammatory genes
  A.tx_steroid = (G, p) => {
    G.bg('#171622', '#07060c');
    const f = G.k(1, 6);
    G.tissue(0, 0, 1000, 600, '#7a4a50', 8, 70, .45); G.cell(500, 330, 400, 232, {fill: '#d29a94', edge: '#7a3a4a', nr: .4, org: 10, seed: 7, wob: .03});
    G.flow(10, 2, u => [100 + u * 330, 120 + u * 180], .12, (x, y) => G.mol(x, y, 13, '#c9a0ff', G.t * .4));
    G.flow(8, 6, u => [430 + u * 70 * f, 300 + u * 20], .2, (x, y) => G.mol(x, y, 12, '#c9a0ff', G.t * .4));
    const infl = 1 - f; G.swarm(Math.round(18 * infl) + 2, 4, 320, 180, 360, 280, (x, y) => G.dot(x, y, 5, '#ff7a3a', 6, .8), 10);
    G.swarm(Math.round(30 * infl), 9, 60, 60, 880, 120, (x, y) => G.dot(x, y, 4, '#ff9a5a', 4, .7));
    if (G.lab) { G.label(500, 320, 'Nucleus: inflammatory genes switched off', 760, 540, {}); G.label(140, 140, 'Steroid crosses the membrane', 190, 100, {}); G.title(p.title || 'Steroids bind receptors inside the cell and turn down the genes that make inflammatory signals (takes hours)'); }
  };
  // chest compressions
  A.tx_cpr = (G, p) => {
    G.bg('#1a1216', '#06050a');
    const c = G.ctx, ph = (G.t * 110 / 60) % 1, d = Math.sin(Math.min(ph, .5) * TAU) * (ph < .5 ? 1 : 0), dy = d * 34;
    // chest cut across: skin and fat, muscle, ribs, lungs, the heart between breastbone and spine
    const oval = (rx, ry, col, yy = 0) => { c.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, up = Math.sin(a) < 0, dent = up ? Math.exp(-((Math.cos(a) / .42) ** 2)) * dy : 0; c.lineTo(500 + Math.cos(a) * rx, 400 + yy + Math.sin(a) * ry + dent); } c.closePath(); c.fillStyle = col; c.fill(); };
    oval(372, 168, '#e2b391'); oval(362, 159, '#efd08a'); oval(346, 146, '#a8434b'); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .22, up = Math.sin(a) < 0, dent = up ? Math.exp(-((Math.cos(a) / .42) ** 2)) * dy : 0; c.save(); c.translate(500 + Math.cos(a) * 334, 400 + Math.sin(a) * 135 + dent); c.rotate(a + Math.PI / 2); c.beginPath(); c.ellipse(0, 0, 30, 10, 0, 0, TAU); c.fillStyle = '#eadcc0'; c.fill(); c.restore(); }
    oval(318, 120, '#40141b'); for (const q of [-1, 1]) { G.blobPath(500 + q * 200, 402, 104, 100 - d * 8, 3 + q, .03); c.fillStyle = '#cf8d92'; c.fill(); }
    c.fillStyle = '#eadcc0'; c.beginPath(); c.roundRect(444, 484, 112, 62, 22); c.fill(); c.beginPath(); c.moveTo(478, 546); c.lineTo(500, 584); c.lineTo(522, 546); c.fill(); c.beginPath(); c.arc(500, 553, 11, 0, TAU); c.fillStyle = '#e9c9b0'; c.fill();
    if (!G.art('heartsax', 508, 388 + dy * .55, 186 + d * 26, {sy: 1 - d * .34})) G.cell(500, 400 + d * 14, 90, 70, {fill: '#a83a3a', edge: '#5a1418', nuc: false});
    c.beginPath(); c.roundRect(440, 262 + dy, 120, 26, 12); c.fillStyle = '#eadcc0'; c.fill();
    // two hands, heel on the breastbone, arms straight
    c.save(); c.translate(500, 206 + dy); for (const [y, col, w] of [[0, '#d9a07c', 74], [-24, '#e5b08d', 66]]) { c.beginPath(); c.roundRect(-w, y, w * 2, 26, 13); c.fillStyle = col; c.fill(); for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(w - 26, y + 1 + i * 6, 40, 6.5, 3); c.fill(); } } for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 6, -20); c.lineTo(q * 48, -24); c.lineTo(q * 120, -250); c.lineTo(q * 66, -250); c.closePath(); c.fillStyle = q < 0 ? '#e0a985' : '#e8b692'; c.fill(); } c.restore();
    if (d > .3) G.flow(10, 4, u => [560 + u * 380, 380 - u * 220], .9, (x, y, i) => G.rbc(x, y, 10, i));
    G.text(140, 90, '100–120 / min', {fs: 22, w: 800, col: '#ffd34a', al: 'left'}); G.text(140, 124, '5–6 cm deep, full recoil', {fs: 17, al: 'left'});
    if (G.lab) { G.text(200, 172, 'Hands off: no blood flow to brain or heart', {fs: 14.5, col: '#ffb04a', w: 700, box: [30, 152, 370, 198], top: 1}); G.text(200, 226, 'Good compressions: about a quarter to a third of normal output', {fs: 14.5, col: '#5fe08a', w: 700, box: [30, 204, 370, 256], top: 1}); }
    if (G.lab) G.title(p.title || 'Compressions squeeze the heart between sternum and spine and push blood to the brain and heart');
  };
  // any other drug: molecules reach their target and the effect bar rises
  // what the drug's target is and what changes, for treatments without a picture of their own: [name pattern, cell, before, with the drug, gauge, 1 = gauge rises]
  const GEN = [
    [/metformin/i, 'Liver cell', 'The liver releases glucose even when blood glucose is already high', 'The liver makes less glucose. On its own this does not cause low glucose', 'Glucose made by the liver'],
    [/sglt2/i, 'Kidney tubule cell', 'SGLT2 carries filtered glucose and sodium back into the blood', 'Glucose and sodium leave in the urine, and the pressure inside the filter falls', 'Pressure in the filter'],
    [/sulfonylurea|glipizide|glimepiride/i, 'Beta cell of the pancreas', 'Potassium channel open: little insulin is released', 'Channel closed: insulin is released whatever the glucose is, so low glucose can happen', 'Insulin release', 1],
    [/glp-?1/i, 'Beta cell and appetite center', 'Hunger returns soon after meals and the stomach empties fast', 'Full for longer, and insulin is released only while glucose is high', 'Appetite'],
    [/fenofibrate|omega|triglyceride/i, 'Liver cell', 'The liver ships out particles full of triglyceride', 'More fat is burned and fewer particles are shipped out', 'Triglycerides in the blood'],
    [/burosumab|fgf23/i, 'Kidney tubule cell', 'FGF23 from the tumor makes the kidney waste phosphate', 'The antibody catches FGF23: the kidney keeps phosphate again', 'Phosphate lost in the urine'],
    [/iodine|sski|lugol/i, 'Thyroid cell', 'The gland keeps releasing its stored hormone', 'A large iodine load blocks release within hours. Given after the thionamide, so it is not built into new hormone', 'Hormone release'],
    [/vegf/i, 'Cell of a retinal vessel', 'VEGF makes fragile new vessels grow and leak', 'VEGF is caught: the vessels stop leaking and shrink back', 'Leak into the retina'],
    [/g-csf|filgrastim/i, 'Marrow cell that becomes a neutrophil', 'Few neutrophils leave the marrow', 'The cells divide and mature faster: the count recovers sooner', 'Neutrophils', 1],
    [/luspatercept|erythropoietin/i, 'Marrow cell that becomes a red cell', 'Many of these cells die before they mature', 'More of them mature into red cells: fewer transfusions', 'Hemoglobin', 1],
    [/aspirin/i, 'Platelet', 'COX-1 makes thromboxane and platelets clump', 'COX-1 is blocked for the whole life of the platelet', 'Thromboxane'],
    [/benzodiazepine/i, 'Nerve cell', 'Without alcohol the GABA brake is weak: tremor, fast pulse, seizures', 'The GABA-A channel opens more often: the brake is back', 'Excitability of the nerves'],
    [/inflammation/i, 'Liver cell', 'IL-6 raises hepcidin, and iron stays locked in its stores', 'Less IL-6, less hepcidin: iron reaches the marrow again', 'Hepcidin'],
    [/offload|reposition/i, 'Skin cell over a bone', 'Pressure above the pressure in the capillaries: no blood reaches the skin', 'Pressure taken off: blood flow returns before the skin dies', 'Pressure on the skin'],
    [/lactulose/i, 'Lining of the colon', 'Gut bacteria make ammonia and it is absorbed', 'Acid stool holds ammonia as ammonium and carries it out', 'Ammonia in the blood'],
    [/neostigmine/i, 'Muscle cell of the colon', 'Too little acetylcholine: the colon lies still and swells', 'Acetylcholine lasts longer and the colon contracts. The heart can slow: atropine at the bedside', 'Movement of the colon', 1],
    [/sedation and position/i, 'Muscle of the abdominal wall', 'A tense wall and a raised head squeeze the abdomen', 'Relaxed wall and a flatter position: more room, lower pressure', 'Pressure in the abdomen'],
    [/loperamide/i, 'Muscle cell of the gut', 'Contents rush through with no time to be absorbed', 'Opioid receptors in the gut wall slow the passage. The drug does not reach the brain', 'Stool output'],
    [/metoclopramide/i, 'Muscle cell of the stomach', 'Dopamine holds the stomach still', 'Dopamine receptor blocked: the stomach empties. Long use can cause movement disorders', 'Stomach emptying', 1],
    [/urso/i, 'Bile duct cell', 'Harsh bile acids injure the duct cells', 'A gentler bile acid dilutes them and more bile flows', 'Bile flow', 1],
    [/teduglutide|glp-2/i, 'Lining cell of the gut', 'Short villi: little surface to absorb with', 'The villi grow taller: more fluid and food are absorbed', 'Absorbing surface', 1],
    [/antitrypsin/i, 'Wall of an air sac', 'Elastase from neutrophils cuts the wall unopposed', 'Elastase is caught before it cuts', 'Elastase activity'],
    [/dantrolene/i, 'Muscle cell', 'A calcium channel is stuck open: the muscle stiffens, burns fuel and heats up', 'Dantrolene closes the channel: the muscle relaxes and heat production falls', 'Calcium in the muscle cell'],
    [/mirabegron|vibegron|beta-3/i, 'Muscle cell of the bladder', 'The bladder squeezes while it is still filling', 'The beta-3 receptor relaxes it: it holds more before the urge comes', 'Urgency'],
    [/amitriptyline/i, 'Pain nerve from the bladder', 'Pain signals pass to the brain unchecked', 'More norepinephrine and serotonin at the brake in the spinal cord: fewer signals pass', 'Pain signals'],
    [/finerenone/i, 'Kidney cell', 'Aldosterone drives inflammation and scarring', 'Its receptor is blocked: less scarring. Potassium can rise', 'Scarring signal']];
  A.tx_generic = (G, p) => {
    G.bg('#141a22', '#06090d');
    const f = G.k(1, 6.5), c = G.ctx, Y = 352, RX = 195, RY = 132, col = p.col || '#ffd34a', M = GEN.find(r => r[0].test(p.drug || '')) || [0, '', 'Target free: nothing changes in the cell', 'Drug on its target: the effect builds', 'Effect', 1], up = !!M[5];
    G.tube(0, 1000, 150, 34, {wall: '#b5555f', lum: '#3a1218', wt: 9}); G.flow(16, 2, u => [u * 1000, 150 + Math.sin(u * 30) * 16], .08, (x, y, i) => G.rbc(x, y, 11, i)); G.flow(8, 6, u => [500 + u * 500, 150 + Math.cos(u * 22) * 18], .08, (x, y, i) => G.mol(x, y, 10, col, i));
    // the same cell twice: its target free, and with the drug on it and the named gauge moving
    [[240, 0], [740, f]].forEach(([X, v]) => { G.cell(X, Y, RX, RY, {fill: p.cell || '#c0958a', edge: '#6a3a3a', org: 6, seed: 5, wob: .03}); if (v) G.flow(6, 5, u => [X - 150 + (u * 37 % 1) * 300, 185 + u * 40], .25, (x, y, i) => G.mol(x, y, 10, col, i));
      for (let i = 0; i < 5; i++) { const a = -2.3 + i * .38, on = Math.max(0, Math.min(1, v * 6 - i)); G.recep(X + Math.cos(a) * (RX + 2), Y + Math.sin(a) * (RY + 2), Math.atan2(Math.sin(a) / RY, Math.cos(a) / RX), on, '#8fa8e8', on > .5 ? col : null); if (on > .9) for (let k = 0; k < 2; k++) { const u = (G.t * .3 + i * .19 + k * .5) % 1; G.dot(X + Math.cos(a) * (RX - 24) * (1 - u * .7), Y + Math.sin(a) * (RY - 22) * (1 - u * .7), 6, '#5fe08a', 6, 1 - u * .6); } }
      G.bar(X + RX + 22, Y - 80, 24, 150, up ? .15 + .75 * v : .9 - .72 * v, v > .5 ? '#5fe08a' : '#ffb04a', ''); });
    c.save(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(500, 190); c.lineTo(500, 585); c.stroke(); c.restore();
    if (G.lab) { G.text(240, 92, 'Before', {fs: 18, col: '#ffb04a', w: 800}); G.text(740, 92, 'With ' + (p.drug && p.drug.length < 40 && !/,/.test(p.drug) ? (/^[A-Z][a-z]/.test(p.drug) ? p.drug.charAt(0).toLowerCase() + p.drug.slice(1) : p.drug) : 'the treatment'), {fs: 18, col: '#5fe08a', w: 800, box: [520, 70, 980, 116], top: 1});
      [240, 740].forEach((X, i) => { if (M[1]) G.text(X, Y + 84, M[1], {fs: 14, col: '#2a1410', w: 800, box: [X - 130, Y + 66, X + 130, Y + 104], top: 1}); G.text(X + RX + 34, Y + 94, M[4], {fs: 12.5, col: '#cfe0ec', box: [X + RX - 20, Y + 76, X + RX + 88, Y + 130], top: 1}); G.text(X, 540, M[2 + i], {fs: 14.5, col: i ? '#5fe08a' : '#ffb04a', w: 700, box: [X - 232, 506, X + 232, 590], top: 1}); });
      G.title(p.title || (p.drug || 'The drug') + ' reaches its target'); }
  };
  // baroreflex and chemoreflex: the sensor on the carotid artery, the brainstem, and the nerves out to heart, vessels, kidney and lungs (shared by every simulator)
  A.reflex = (G, p) => {
    G.bg('#1a1416', '#070506'); const c = G.ctx, f = G.k(.5, 5), hr = p.hr || 90, slow = hr < 60, kid = p.kidney !== false, B = [512, 222];
    // nerves: a pale sheath around a yellow bundle, with the signal running along it
    const at = (P, u) => { const [a, b, d, e] = P, v = 1 - u; return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * d[i] + u * u * u * e[i]); };
    const nerve = (P, w = 11) => { for (const [q, z] of [['#3a2a12', w + 5], ['#efe0a8', w], ['#b99a4a', w * .5], ['#fff6d0', w * .16]]) { c.strokeStyle = q; c.lineWidth = z; c.lineCap = 'round'; c.beginPath(); c.moveTo(...P[0]); c.bezierCurveTo(...P[1], ...P[2], ...P[3]); c.stroke(); } };
    const sig = (P, col, n, sp, a = 1) => G.flow(n, P[3][0] + P[3][1], u => at(P, u), sp, (x, y) => { G.glow(x, y, 20, col, .75 * a); G.dot(x, y, 5.5, '#ffffff', 0, a); });
    const S = [236, 128], nS = [[S[0] + 14, S[1] + 6], [310, 190], [420, 250], B], nH = [B, [520, 270], [492, 290], [498, 330]], nV = [B, [600, 262], [660, 210], [742, 206]], nK = [B, [600, 330], [690, 400], [812, 448]], nL = [B, [450, 300], [330, 290], [230, 340]];
    // carotid artery with its fork: the sensors sit in the wall there
    G.pipe([[70, 320], [120, 270], [180, 200], [222, 150]], 27, '#c4505a', '#4a0e16'); G.pipe([[212, 162], [236, 118], [220, 60], [226, -20]], 19, '#c4505a', '#4a0e16'); G.pipe([[212, 162], [262, 126], [300, 70], [306, -20]], 15, '#c4505a', '#4a0e16');
    G.flow(15, 4, u => u < .55 ? at([[70, 320], [120, 270], [180, 200], [220, 154]], u / .55) : at([[220, 154], [236, 118], [222, 60], [226, -20]], (u - .55) / .45), .12 + hr / 900, (x, y, i) => G.rbc(x, y, 8.5, i + G.t, '#d83038'));
    nerve(nS); nerve(nH); nerve(nV); if (kid) nerve(nK, 9); if (p.breath) nerve(nL, 9);
    for (let i = 0; i < 9; i++) { const a = -1.2 + i * .34; c.strokeStyle = '#ffe9a0'; c.lineWidth = 3; c.beginPath(); c.moveTo(S[0] + 14, S[1] + 6); c.quadraticCurveTo(S[0], S[1] - 4 + i * 3, S[0] - 34 * Math.cos(a) * .8, S[1] + 34 * Math.sin(a)); c.stroke(); } G.glow(S[0], S[1], 46 + 8 * G.pulse(1), '#5fd0ff', .8);
    if (!G.art('brain', 500, 116, 262)) G.cell(500, 116, 130, 90, {fill: '#d89aa8', edge: '#7a4a5a', nuc: false}); G.glow(B[0], B[1] - 14, 40, '#ffb060', .55 * f);
    sig(nS, '#5fd0ff', 5, .5); const out = p.vagal ? .25 : 1; if (f > .2) { sig(nH, slow ? '#7ab8ff' : '#ff8a3a', 4, .7); sig(nV, '#ff8a3a', p.vagal ? 1 : 5, .55, out); if (kid) sig(nK, '#ff8a3a', 4, .45); if (p.breath) sig(nL, '#ffe066', 5, .6); }
    const bt = G.turn('hb', hr / 60) % 1, sys = Math.exp(-Math.pow((bt - .18) / .1, 2)); if (!G.art('heart', 500, 442, 196 - 12 * sys)) G.cell(500, 440, 90, 100, {fill: '#b04040', edge: '#5a1418', nuc: false});
    const br = p.breath ? .5 + .5 * Math.sin(G.turn('br', .45) * TAU) : .5 + .5 * Math.sin(G.turn('br', .24) * TAU); if (!G.art('lungs', 168, 446, 222 + (p.breath ? 24 : 9) * br * f)) G.cell(168, 446, 100, 90, {fill: '#d8a0a8', edge: '#8a4a5a', nuc: false});
    G.artery(824, 176, 88, p.vaso ? .85 * f : p.vagal ? 0 : .28, {n: 22}); if (kid && !G.art('kidney', 868, 476, 112)) G.cell(868, 476, 60, 90, {fill: '#9a4a40', edge: '#5a2420', nuc: false});
    if (G.rows) G.rows.push(...(p.lines || []).map(l => [l, '#ffd7a8']));
    if (G.lab) {
      G.label(S[0] - 6, S[1], p.sensor || 'Pressure sensors in the carotid', 120, 40, {col: '#9fe0ff'}); G.label(B[0] + 6, B[1] - 12, 'Brainstem', 664, 40, {});
      G.label(560, 440, slow ? (p.vagal ? 'Heart slows down' : 'Heart cannot speed up') : hr > 95 ? 'Heart: faster, stronger' : 'Heart', 500, 578, {col: '#ffb0a0'});
      G.label(824, 220, p.vaso ? 'Small arteries squeeze' : p.vagal ? 'Small arteries open wide' : 'Small arteries', 840, 314, {col: '#ffb0a0'});
      if (kid) G.label(868, 500, 'Kidney keeps salt and water', 838, 578, {col: '#ffb0a0'}); if (p.breath) G.label(150, 440, 'Breathing: faster, deeper', 150, 578, {col: '#ffe9a0'});
      G.title(p.title || 'The body defends oxygen delivery and blood pressure');
    }
  };

  // ---------------------------------------------------------------- panel
  const css = `#cwpan{position:fixed;z-index:9995;right:12px;top:54px;width:min(560px,calc(100vw - 24px));height:min(680px,calc(100vh - 66px));height:min(680px,calc(100dvh - 66px));
min-width:300px;min-height:200px;max-width:calc(100vw - 8px);max-height:calc(100vh - 8px);display:none;flex-direction:column;background:#0a0f15;color:#e6eef4;
border:1px solid #3a5566;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.6);font:14px/1.45 system-ui,-apple-system,sans-serif;overflow:hidden}
#cwpan.on{display:flex}
#cwpan .hd{display:flex;align-items:center;gap:6px;padding:7px 9px;background:#13222d;border-bottom:1px solid #253542;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}
#cwpan .hd .tt{flex:1;min-width:0;font:700 14.5px/1.2 system-ui,sans-serif;overflow-wrap:anywhere}
#cwpan button{background:#1c2c38;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:5px 10px;font:13.5px system-ui,sans-serif;cursor:pointer;white-space:nowrap}
#cwpan button:hover{background:#24404f}#cwpan button.on{background:#14394a;border-color:#2bc4e0}#cwpan button:disabled{opacity:.4;cursor:default}
#cwpan .cww{position:relative;flex:0 1 auto;width:100%;aspect-ratio:var(--cwa,5/3);max-height:64%;min-height:140px;background:#05090d}
#cwpan canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y}
#cwpan .lv.fade{animation:cwlv 4.5s forwards}@keyframes cwlv{0%,55%{opacity:1}100%{opacity:0}}
#cwpan .lv{position:absolute;left:8px;top:8px;font:700 11px system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#0a1218;background:#7fd6e8;border-radius:6px;padding:2px 7px}
#cwpan .ctl{display:flex;gap:6px;align-items:center;padding:7px 9px;border-top:1px solid #1e2d38;flex-wrap:wrap}
#cwpan .ctl .dots{display:flex;gap:4px;flex:1;justify-content:center;min-width:60px;flex-wrap:wrap}
#cwpan .ctl .dots i{width:10px;height:10px;border-radius:50%;background:#2a3d4a;cursor:pointer}#cwpan .ctl .dots i.on{background:#7fd6e8}#cwpan .ctl .dots i.done{background:#3f7f90}#cwpan .ctl .dots i.tx{box-shadow:0 0 0 2px #2f6a45}
@media(min-width:601px){#cwpan .ctl>*{order:5}#cwpan .ctl::before{content:"";order:4;flex:0 0 100%;height:0;margin-top:-6px}#cwpan .ctl .bk{order:1}#cwpan .ctl .dots{order:2}#cwpan .ctl .nx{order:3;border-color:#2bc4e0}
#cwpan .ctl .dots{align-items:center;gap:7px}#cwpan .ctl .m3b{flex:0 1 auto;white-space:normal;text-align:left}#cwpan .ctl .alhost:empty{display:none}}
#cwpan .nar{padding:8px 12px 12px;overflow-y:auto;flex:1 1 0;min-height:64px;border-top:1px solid #1e2d38;overscroll-behavior:contain}
#cwpan .nar b.st{color:#7fd6e8;font-size:15.5px}#cwpan .nar p{margin:5px 0 0}#cwpan .nar ul{margin:5px 0 0;padding-left:20px}#cwpan .nar li{margin:2px 0}
#cwpan .nar .tip{margin-top:7px;background:#12301e;border-left:3px solid #5fd08a;padding:5px 8px;border-radius:4px}
#cwpan .nar .warn{margin-top:7px;background:#341818;border-left:3px solid #ff7a6a;padding:5px 8px;border-radius:4px}
#cwpan .nar .did{margin-top:7px;background:#10232c;border-left:3px solid #2bc4e0;padding:5px 8px;border-radius:4px}#cwpan .nar .did b:first-child{color:#9fe6f4}
#cwpan .nar .three{margin-top:7px;font-size:12.5px;color:#9fd8e8}
#cwpan .grip{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#3a5566 50%,#3a5566 60%,transparent 60%,transparent 70%,#3a5566 70%,#3a5566 80%,transparent 80%)}
#cwpan .vm{display:none}#cwpan.fold .cww,#cwpan.fold .nar{display:none}#cwpan.fold{height:auto!important;min-height:0}
.cwbtn{margin:0 6px 8px 0!important;padding:.3em .75em!important;font-size:.85em!important;border-color:#2bc4e0!important}
@media(max-width:600px){#cwpan{left:4px!important;right:4px;width:auto!important;top:auto!important;bottom:4px;height:auto!important;max-height:min(66vh,620px)!important;max-height:min(66dvh,620px)!important}
#cwpan .vm{display:flex;gap:5px;padding:5px 7px 0}#cwpan .vm button{flex:1;padding:5px 6px}#cwpan.fold .vm{display:none}
#cwpan.nopic .cww{display:none}#cwpan.nopic .nar{max-height:30vh;max-height:30dvh}html.winside #cwpan .vm{display:none}html.winside #cwpan.nopic .cww{display:block}
#cwpan .cww{flex:none;max-height:none;min-height:0}#cwpan button{padding:6px 9px}#cwpan .ctl .lb,#cwpan.nopic .ctl .bf{display:none}html.winside #cwpan.nopic .ctl .bf:not([hidden]){display:inline-block}
#cwpan .hd .tt{font-size:13.5px}
#cwpan .ctl{gap:5px;padding:5px 7px}#cwpan .ctl .w{display:none}#cwpan .ctl .bk,#cwpan .ctl .fw,#cwpan .ctl .rp{min-width:38px}#cwpan .ctl .dots{order:7;flex:1 1 calc(100% - 90px)}#cwpan .ctl .bf{order:7;flex:none}#cwpan .ctl .m3b{order:8;flex:1 1 100%}
#cwpan .ctl .alhost:empty{display:none}#cwpan .ctl .alhost{order:9;flex:1 1 100%}#cwpan .nar{min-height:96px}}
.cwunpin{position:absolute;left:6px;top:70px;z-index:60;background:rgba(10,15,21,.86);color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:5px 9px;font:13px system-ui,sans-serif}
#cwpan .nar .cap:empty{display:none}#cwpan .nar .cap .ch{font-weight:600;color:#fff;margin:4px 0 5px}#cwpan .nar .cap .cr{display:flex;flex-direction:column;gap:2px;font-weight:600;background:rgba(5,10,14,.7);border-left:3px solid #3a5566;border-radius:4px;padding:6px 9px;margin:0 0 8px}
#cwpan .vm .vt{display:none}
html.cwsplit #cwpan{min-height:0!important;left:0!important;right:0!important;top:var(--cwtop)!important;bottom:0!important;height:auto!important;max-height:none!important;border-radius:0;border-width:1px 0 0}
html.cwsplit #cwpan .vm .vt{display:block}html.cwsplit #cwpan .grip,html.cwsplit #cwpan .fd{display:none}
html.cwsplit #cwpan .nar{flex:1 1 0;max-height:none!important}html.cwsplit #cwpan .cww{max-height:46%}
html.cwsplit.cwpt #cwpan{bottom:auto!important}html.cwsplit.cwpt #cwpan .cww,html.cwsplit.cwpt #cwpan .ctl,html.cwsplit.cwpt #cwpan .nar{display:none}
html.cwsplit.cwpt aside{position:fixed!important;left:0!important;right:0!important;top:calc(var(--cwtop) + var(--cwhd,84px))!important;bottom:0!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important;z-index:9994!important;overflow-y:auto!important;background:#0a0f15;transform:none!important;display:block!important}
html.cwsplit body{overflow:hidden}`;

  let pan, cv, ctx, G, cur = null, step = 0, t0 = 0, stepT0 = 0, prev = null, fadeT = 1, play = false, playT = 0, raf = 0, tPrev = 0, syncTimer = 0;
  let follow = store('follow') !== '0';
  function build() {
    if (pan) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    pan = document.createElement('div'); pan.id = 'cwpan'; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', 'Case step by step');
    pan.innerHTML = `<div class="hd"><span class="tt">🎬 Step by step</span><button type="button" class="fd" title="Fold the box so you can see the 3D model">–</button><button type="button" class="x" aria-label="Close" title="Close">✕</button></div>
<div class="vm" role="group" aria-label="What to watch"><button type="button" class="v3" title="Small box: watch the 3D model act out the step">🧊 3D model</button><button type="button" class="vp" title="Show the animated picture of this step">🎞 Picture</button><button type="button" class="vt" title="Show the patient, the vital signs and the rest of the case menu on this half of the screen">📋 Patient, vitals</button></div>
<div class="cww"><canvas></canvas><span class="lv"></span></div>
<div class="ctl"><button type="button" class="bk" aria-label="Back">◀<span class="w"> Back</span></button><button type="button" class="pl" title="Play the steps automatically">▶ Auto</button><span class="dots"></span>
<button type="button" class="lb lbx on" title="Show or hide the labels in the animation">Labels</button><button type="button" class="bf lbx" hidden aria-pressed="false" title="Show this picture as it was before the treatment">Before</button><span class="alhost"></span><button type="button" class="fw" title="Move the 3D model with each step (view, cut and treatment)" aria-label="3D follows">🧊<span class="w"> 3D follows</span></button><button type="button" class="slo" aria-pressed="false" title="Slow motion: the picture and the beating heart run at about a third of the real speed">Slow<span class="w"> motion</span></button><button type="button" class="rp" title="Play this step again, picture and 3D model together" aria-label="Replay">↻<span class="w"> Replay</span></button><button type="button" class="nx">Next ▶</button></div>
<div class="nar" aria-live="polite"></div><div class="grip" aria-hidden="true"></div>`;
    document.body.appendChild(pan);
    cv = pan.querySelector('canvas'); ctx = cv.getContext('2d');
    G = window.CellView.kit(ctx);
    if (window.AnimLook) pan.querySelector('.alhost').appendChild(window.AnimLook.button());
    G.k = (a, b) => ease((G.lt - a) / (b - a));
    // on a narrow canvas (phones) the words in the drawing are scaled up so they stay readable
    G.fk = 1; const tx0 = G.text, lb0 = G.label, rd0 = G.readout;
    G.text = (x, y, s, o = {}) => tx0(x, y, s, G.fk === 1 || o.raw ? o : Object.assign({}, o, {k: G.fk}));
    G.label = (x, y, s, tx, ty, o = {}) => lb0(x, y, s, tx, ty, G.fk === 1 ? o : Object.assign({}, o, {k: G.fk}));
    G.readout = (x, y, w, lines, fs = 16) => { if (G.rows) G.rows.push(...lines.map(r => [].concat(r))); if (G.clean) return; const k = G.fk, keep = G.rows; G.rows = null; G.fk = 1;
      // the box grows with the words, moves left rather than off the edge, and long lines wrap
      try {
        const c = G.ctx, f = Math.round(fs * k), bw = w <= 420 ? Math.min(w * k, 430) : Math.min(w * k, 980); x = Math.max(8, Math.min(x, 992 - bw)); const out = [];
        c.save(); c.font = `600 ${f}px system-ui,sans-serif`;
        for (const [t, col] of lines) { let ln = ''; const ws = String(t).split(/ {2,}/).map(r => c.measureText(r).width <= bw - 30 ? [r] : r.split(' ')).flatMap((r, n) => n ? ['', ...r] : r);   // a value never leaves its name
          for (const q of ws) { const n = ln ? ln + ' ' + q : q; if (ln && c.measureText(n).width > bw - 30) { out.push([ln, col]); ln = q; } else ln = n; } out.push([ln, col]); }
        c.restore(); y = Math.max(4, Math.min(y, 596 - (G.foot || 0) - 16 - out.length * (f + 12))); rd0(x, y, bw, out, f);
      } finally { G.fk = k; G.rows = keep; } };
    // a heading across the top, wrapped onto two lines and shrunk to fit, on a dark band so it never clashes with the drawing
    G.title = (s, y = 8) => { if (!s) return; G.head = String(s); if (G.clean || !G.lab) return; G.later(() => title(s, y)); };
    const title = (s, y) => { const c = G.ctx; let fs = Math.round(18 * G.fk), lines;
      for (; fs >= 13; fs--) { c.font = `700 ${fs}px system-ui,sans-serif`; lines = []; let ln = ''; for (const w of String(s).split(' ')) { const t = ln ? ln + ' ' + w : w; if (c.measureText(t).width > 930 && ln) { lines.push(ln); ln = w; } else ln = t; } lines.push(ln); if (lines.length <= 2) break; }
      c.save(); c.fillStyle = 'rgba(5,9,13,.72)'; c.fillRect(0, y - 4, W, lines.length * (fs + 6) + 10); c.restore();
      lines.slice(0, 3).forEach((l, i) => G.text(W / 2, y + 4 + (fs + 6) * (i + .5), l, {fs, w: 700, raw: 1})); };
    const q = s => pan.querySelector(s);
    q('.x').onclick = close;
    // phones: the box is either small (words only, so the 3D model above stays in view) or shows the picture
    const ptab = on => { const R = document.documentElement; R.classList.toggle('cwpt', !!on && SPLIT.mode === 'walk'); if (on) { const m = () => R.style.setProperty('--cwhd', pan.offsetHeight + 'px'); m(); requestAnimationFrame(m); setTimeout(m, 150); } const b = q('.vt'); b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', String(!!on)); if (on) { q('.v3').classList.remove('on'); q('.vp').classList.remove('on'); const a = document.querySelector('aside'); if (a) a.scrollTop = 0; } };
    q('.vt').onclick = () => ptab(true); pan._ptab = ptab;
    const pmode = on => { ptab(false); pan.classList.toggle('nopic', !on); q('.v3').classList.toggle('on', !on); q('.vp').classList.toggle('on', on); q('.v3').setAttribute('aria-pressed', String(!on)); q('.vp').setAttribute('aria-pressed', String(on)); if (on) setTimeout(size, 30); };
    q('.v3').onclick = () => { store('pmode', '3d'); pmode(false); show3d(); }; q('.vp').onclick = () => { store('pmode', 'pic'); pmode(true); };
    pan._pmode = () => { const m = store('pmode'); pmode(innerWidth > 600 || (m ? m === 'pic' : !(follow && window.__X3D))); };
    // tell the 3D labels how tall the box is, so they sit just above it
    if (window.ResizeObserver) new ResizeObserver(() => document.documentElement.style.setProperty('--cwh', (pan.classList.contains('on') ? pan.offsetHeight : 0) + 'px')).observe(pan);
    q('.fd').onclick = () => { pan.classList.toggle('fold'); q('.fd').textContent = pan.classList.contains('fold') ? '▢' : '–'; if (!pan.classList.contains('fold')) setTimeout(size, 30); };
    q('.bk').onclick = () => go(step - 1);
    q('.nx').onclick = () => go(step + 1);
    q('.rp').onclick = replay; q('.slo').onclick = () => speed(rate === 1, true);
    q('.pl').onclick = () => { play = !play; playT = 0; q('.pl').classList.toggle('on', play); q('.pl').textContent = play ? '⏸ Pause' : '▶ Auto'; };
    q('.lb').onclick = () => { G.lab = !G.lab; q('.lb').classList.toggle('on', G.lab); };
    q('.bf').onclick = () => { befOn = !befOn; q('.bf').classList.toggle('on', befOn); q('.bf').setAttribute('aria-pressed', befOn); };
    q('.fw').onclick = () => { follow = !follow; store('follow', follow ? '1' : '0'); q('.fw').classList.toggle('on', follow); if (follow) doSync(); else { REG.unfollow && REG.unfollow(); window.Walk3D && window.Walk3D.stop(); } ui(); };
    q('.fw').classList.toggle('on', follow);
    pan.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(step + 1); else if (e.key === 'ArrowLeft') go(step - 1); else if (e.key === 'Escape') close(); });
    if (window.DrawView) { zoom = window.DrawView.attach(cv, W, H); window.DrawView.on.push(size); }
    cv.addEventListener('click', () => { if (!zoom || zoom.tap()) go(step + 1); });
    drag(); new ResizeObserver(size).observe(q('.cww'));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && pan.classList.contains('on')) loop(); });
  }
  // the canvas is only resized when its box really changed, and drawn again at once: setting its size wipes it, and on a slow
  // phone the next frame can be a while away (that was the black picture)
  // on a phone the values stand under the picture, so a drawing that leaves its right side empty gets a narrower frame and shows larger:
  // {animation: width in picture units}, in REG.frame of a simulator (measured with every real step)
  let VW = W; const frame = s => { const w = fk1 > 1 && !document.documentElement.classList.contains('winside') && s && REG.frame && [REG.frame[s.anim]].map(f => typeof f === 'function' ? f(s.p || {}) : f)[0] || W; if (w === VW) return; VW = w; if (zoom) zoom.width(w); cv.parentElement.style.setProperty('--cwa', w + '/' + H); };
  let zoom = null, fk1 = 1;
  // the time of the pictures. In slow motion it runs at SLOW of the real time; the simulator's own hook (REG.speed) slows its 3D model as well.
  // A heart of 120 or more opens in slow motion (REG.fast) until the user has chosen.
  const SLOW = .35; let vt = 0, vl = 0, rate = 1, chose = false;
  const clock = () => { const n = performance.now(); if (vl) vt += (n - vl) * rate; else vt = n; vl = n; return vt; };
  function speed(on, own) { clock(); if (own) chose = true; rate = on ? SLOW : 1; const b = pan && pan.querySelector('.slo'); if (b) { b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', !!on); } try { REG.speed && REG.speed(on ? SLOW : 1); } catch (e) { console.warn('speed', e); } window.dispatchEvent(new CustomEvent('cwspeed', {detail: !!on})); }
  function size() {
    if (!cv) return; const r = {width: cv.parentElement.clientWidth, height: cv.parentElement.clientHeight}; if (r.width < 2 || r.height < 2) return;   // layout size: the box is turned sideways on phones when made bigger
    const shown = Math.min(r.width, r.height / .6), d = window.DrawView ? window.DrawView.ratio(r.width, r.height) : Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
    fk1 = shown < 720 ? Math.min(1.75, (document.documentElement.classList.contains('winside') ? 1.15 : 0.95) * 720 / shown) : 1;
    if (cv.width === w && cv.height === h) return;
    cv.width = w; cv.height = h; if (cur) try { draw(clock()); } catch (e) {}
  }
  function load(id) {
    const w = made(id); if (!w || !w.steps?.length) return false;
    if (zoom) zoom.reset(); cur = Object.assign({id}, w); try { window.Angio && window.Angio.addStep(cur); } catch (e) { console.warn('angiogram step', e); } step = 0; prev = null; fadeT = 1; t0 = stepT0 = clock(); playT = 0;
    pan.querySelector('.tt').textContent = '🎬 ' + (w.title || 'Step by step');
    REG.reset && REG.reset(cur);
    ui(); doSync(); speed(chose ? rate < 1 : !!(REG.fast && REG.fast(id))); return true;
  }
  function show3d() {
    if (SPLIT.on || innerWidth > 600 || !follow || !window.__X3D) return; const c = window.__X3D.renderer.domElement, r = c.getBoundingClientRect();
    if (r.top < -30 || r.top > innerHeight * .25) c.scrollIntoView({block: 'start'});
  }
  function go(i) {
    if (!cur) return; i = clamp(i, 0, cur.steps.length - 1); if (i === step) return;
    prev = cur.steps[step]; snapOn = false; fadeT = 0; step = i; stepT0 = clock(); playT = 0;
    ui(); show3d(); clearTimeout(syncTimer); window.Walk3D && window.Walk3D.hide && window.Walk3D.hide(); syncTimer = setTimeout(doSync, 60);
  }
  // play the step again from its start, in the picture and in the 3D model together
  function replay() { if (!cur) return; prev = null; fadeT = 1; stepT0 = clock(); playT = 0; clearTimeout(syncTimer); doSync(); }
  function doSync() { if (!follow || !cur || !REG.sync) return; try { REG.sync(cur.steps, step, cur); } catch (e) { console.warn('casewalk sync', e); } if (REG.own3d) return; try { window.Walk3D && window.Walk3D.step(cur.steps[step], step, cur.steps.length, cur.title); } catch (e) {} }
  function ui() {
    const q = s => pan.querySelector(s), s = cur.steps[step];
    { const lv = q('.lv'); lv.textContent = s.lv || ''; lv.classList.remove('fade'); void lv.offsetWidth; lv.classList.add('fade'); }   // the level tag fades so it never hides the heading
    q('.dots').innerHTML = cur.steps.map((x, i) => `<i class="${i === step ? 'on' : i < step ? 'done' : ''}${x.tx ? ' tx' : ''}" title="Step ${i + 1}: ${esc(x.t)}"></i>`).join('');
    q('.dots').querySelectorAll('i').forEach((el, i) => el.onclick = () => go(i));
    q('.bk').disabled = step === 0; q('.nx').disabled = step === cur.steps.length - 1;
    q('.nar').innerHTML = `<b class="st">${step + 1}/${cur.steps.length} · ${esc(s.t)}</b><div class="cap"></div>` + (cur.said?.[step]?.own || '') + (s.d ? `<p>${s.d}</p>` : '') + (s.li?.length ? `<ul>${s.li.map(x => `<li>${x}</li>`).join('')}</ul>` : '') +
      (s.tip ? `<div class="tip">${s.tip}</div>` : '') + (s.warn ? `<div class="warn">${s.warn}</div>` : '') + (s.three && follow ? `<div class="three">🧊 ${s.three}</div>` : '') + (cur.said?.[step]?.auto || '');
    q('.nar').scrollTop = 0;
  }
  // What a treatment did, told by the simulator. It is written in the step itself, so no second window takes room from the picture.
  // auto: the step gave the treatment (under the step's text); else the user tapped it in the menu (at the top, in place of the last one).
  // Returns false when the player is closed or folded, and the simulator then opens its own box.
  function say(title, html, auto) {
    if (!cur || !pan || !pan.classList.contains('on') || pan.classList.contains('fold')) return false;
    const all = cur.said = cur.said || {}, o = all[step] = all[step] || {}, box = `<div class="did"><b>${title}</b> ${html}</div>`;
    if (auto) o.auto = box; else o.own = box;
    ui(); return true;
  }
  function loop() {
    cancelAnimationFrame(raf);
    const fr = now => {
      if (!pan.classList.contains('on') || document.hidden) return;
      const dt = Math.min(.05, (now - (tPrev || now)) / 1000); tPrev = now;
      fadeT = Math.min(1, fadeT + dt / .55);
      if (play) { playT += dt; if (playT > 10) { if (step < cur.steps.length - 1) go(step + 1); else { play = false; const b = pan.querySelector('.pl'); b.classList.remove('on'); b.textContent = '▶ Auto'; } } }
      const R = document.documentElement.classList; if (!(R.contains('gd') && R.contains('g-3d'))) draw(clock());   // a lesson that shows only the 3D model keeps this window out of sight: no drawing there, so the model moves smoothly
      raf = requestAnimationFrame(fr);
    };
    tPrev = 0; raf = requestAnimationFrame(fr);
  }
  // one step: the drawing, then the lifelike finish on it (tissuefx.js), then its words
  // In a small window the picture keeps only the drawing and its labels: the heading and the values are written as text right under it (cap), so the
  // drawing gets the room and the words are never tiny.
  let snap = null, snapOn = false, small = false, capT = '';
  function cap() {
    const el = pan.querySelector('.nar .cap'); if (!el) return; const on = small && !window.CaseWalk.clean && G.lab, rows = on ? (G.rows || []).filter(r => String(r[0] || '').trim()) : [];
    const h = on ? (G.head && G.head !== cur.steps[step].t ? `<div class="ch">${esc(G.head)}</div>` : '') + (rows.length ? `<div class="cr">${rows.map(r => `<span style="color:${esc(r[1] || '#e8eef5')}">${esc(String(r[0]).replace(/ {2,}/g, ' · '))}</span>`).join('')}</div>` : '') : '';
    if (h !== capT || (h && !el.firstChild)) { capT = h; el.innerHTML = h; }
  }
  function drawStep(s, lt, now, box) {
    const f = REG.anims[s.anim] || REG.anims.tx_generic; if (!f) return;
    const k = cur.id + '|' + cur.steps.indexOf(s);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, H); ctx.clip();
    G.fx = !!(window.TissueFX && window.TissueFX.on); G.clean = !!window.CaseWalk.clean || small; G.rows = []; G.head = '';
    G.scene = k; G.begin(k + '|' + G.fk.toFixed(2)); G.t = (now - t0) / 1000; G.lt = lt; G.p = s.p || {}; G.foot = 0; G.step = 0; G.on = () => 1; G.only = () => 1; G.tx = 0; G.n = 1;
    if (zoom && zoom.k === 1 && G.taken) { const q = 46 / (Math.min(cv.width / VW, cv.height / H) * cv.clientWidth / cv.width); G.taken(VW - q, H - q, q, q); }   // words keep clear of the + button
    if (G._bef && G.taken) G.taken(G._bef[0], G._bef[1], G._bef[2], G._bef[3]);   // words keep clear of the small Before picture
    G._rw = true; try { f(G, s.p || {}, s); } catch (e) { console.warn('casewalk anim', s.anim, e); } G._rw = false;
    if (G.fx) { ctx.restore(); ctx.save(); try { G.finish(box); } catch (e) { console.warn('casewalk finish', e); } } else try { G.post && G.post(); } catch (e) {}
    try { G.done(); } catch (e) {}
    ctx.restore();
  }
  // a small "Before" picture in one corner of a treatment step: the same drawing at its first moment, so the change stays visible once it has played.
  // {animation: corner 'tl' | 'tr' | 'bl' | 'br' or a function of the step's settings}; a simulator adds its own with `before` when it registers
  const SCB = {}, BEF = {tx_abx: 'tr', tx_fluids: 'bl', tx_diuretic: 'bl', tx_steroid: 'x', scene: p => p.tx ? (p.id in SCB ? SCB[p.id] : 'x') : null}; let bcv = null, bkey = '', befOn = false, befBtn = null;   // SCB: close-ups whose Before picture sits in another corner, or 0 for none
  const befOf = s => { const q = s && (REG.before && s.anim in REG.before ? REG.before[s.anim] : BEF[s.anim]), c = typeof q === 'function' ? q(s.p || {}) : q; if (!c) return null; if (c === 'x') return [0, 0, 0, 0];   // 'x': no small picture, only the Before button
    const w = Math.min(300, VW * .32), h = w * H / W * (W / VW < 1 ? 1 : 1), top = G.clean ? 8 : 62; return [c[1] === 'l' ? 8 : VW - w - 8, c[0] === 't' ? top : H - h - (c === 'br' ? 56 : 8), w, h]; };
  function draw(now) {
    const cw = cv.width, ch = cv.height; if (!cur || cw < 2) return;
    // a new step fades in over the last picture of the step before it
    if (prev && fadeT < 1 && !snapOn) { snap = snap || document.createElement('canvas'); snap.width = cw; snap.height = ch; snap.getContext('2d').drawImage(cv, 0, 0); snapOn = true; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#05090d'; ctx.fillRect(0, 0, cw, ch);
    frame(cur.steps[step]); const sc = Math.min(cw / VW, ch / H), box = {x: (cw - VW * sc) / 2, y: (ch - H * sc) / 2, w: VW * sc, h: H * sc}; if (zoom) zoom.set(ctx, sc, box.x, box.y); else ctx.setTransform(sc, 0, 0, sc, box.x, box.y);
    small = fk1 > 1; G.zw = zoom ? 1 / zoom.words() : 1; G.fk = (VW < W ? Math.max(1.32, fk1 * 1.1 * VW / W) : fk1) * G.zw; const back = G.frame && G.frame(VW);
    const S0 = cur.steps[step], lt = (now - stepT0) / 1000; G.clean = !!window.CaseWalk.clean || small; const bef = befOf(S0), key = bef ? cur.id + '|' + step + '|' + cw + '|' + ch + '|' + VW : '';
    { const b = pan && pan.querySelector('.bf'); if (b && befBtn !== key) { if (befBtn !== null && !key !== !befBtn || key !== befBtn) { befOn = false; b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); } b.hidden = !bef; befBtn = key; } }
    if (bef && key !== bkey && (!zoom || zoom.k === 1)) { const lab = G.lab; if (bef[2]) G.lab = false; G._bef = null; try { drawStep(S0, .02, now, box); } finally { G.lab = lab; }
      bcv = bcv || document.createElement('canvas'); bcv.width = Math.max(2, Math.round(box.w)); bcv.height = Math.max(2, Math.round(box.h)); bcv.getContext('2d').drawImage(cv, box.x, box.y, box.w, box.h, 0, 0, bcv.width, bcv.height); bkey = key;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05090d'; ctx.fillRect(0, 0, cw, ch); ctx.restore(); }
    const showB = bef && bef[2] && key === bkey && lt > 1.2 && !befOn; G._bef = showB ? bef : null;
    drawStep(S0, lt, now, zoom ? zoom.box(box) : box);
    if (showB) { const [x, y, w, h] = bef; ctx.save(); ctx.globalAlpha = Math.min(1, (lt - 1.2) / .6); ctx.fillStyle = '#05090d'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); ctx.drawImage(bcv, x, y, w, h); ctx.strokeStyle = '#ffb04a'; ctx.lineWidth = 2.5; ctx.strokeRect(x, y, w, h);
      const fs = Math.round(15 * Math.min(1.5, G.fk)); ctx.font = '800 ' + fs + 'px system-ui,sans-serif'; const tw = ctx.measureText('Before').width + 14; ctx.fillStyle = 'rgba(6,12,18,.9)'; ctx.fillRect(x, y, tw, fs + 8); ctx.fillStyle = '#ffb04a'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText('Before', x + 7, y + fs / 2 + 4); ctx.restore(); }
    if (befOn && bef && key === bkey) { ctx.save(); ctx.drawImage(bcv, 0, 0, VW, H); ctx.strokeStyle = '#ffb04a'; ctx.lineWidth = 5; ctx.strokeRect(2.5, 2.5, VW - 5, H - 5);
      const fs = Math.round(17 * Math.min(1.5, G.fk)); ctx.font = '800 ' + fs + 'px system-ui,sans-serif'; const tw = ctx.measureText('Before treatment').width + 18; ctx.fillStyle = 'rgba(6,12,18,.92)'; ctx.fillRect(0, 0, tw, fs + 12); ctx.fillStyle = '#ffb04a'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText('Before treatment', 9, fs / 2 + 6); ctx.restore(); }
    if (G.frame) G.frame(back); cap();
    if (snapOn) { if (prev && fadeT < 1) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - ease(fadeT); ctx.drawImage(snap, 0, 0, cw, ch); ctx.restore(); } else snapOn = false; }
  }
  // Where the window stands when it opens on a computer, until the user moves it.
  // - a simulator that registers `beside: '<3D stage selector>'` (brain) gets three across: 3D view, this window, side panel. The panel's vitals stay in
  //   view while the steps play, and the simulator fits its model into the part of the stage that is left.
  // - otherwise exactly over the side panel, so the 3D view stays free.
  let userPos = false;
  function home() {
    if (!pan || userPos || innerWidth <= 900 || pan.classList.contains('winbig')) return;
    const st = pan.style, a = document.querySelector('aside'), r = a && a.getBoundingClientRect(), side = r && r.width >= 330 && r.left > innerWidth * .45;
    const sg = REG.beside && document.querySelector(REG.beside), s = sg && sg.getBoundingClientRect();
    // the stage changes size as the simulator makes room for the walkthrough (the brain hides its timeline): the window follows it
    if (sg && !sg.__cwRO && window.ResizeObserver) { sg.__cwRO = 1; new ResizeObserver(() => { if (pan.classList.contains('on')) home(); }).observe(sg); }
    if (s && s.width >= 700 && s.height >= 420) {
      const w = clamp(Math.round(s.width * .5), 350, 640), h = Math.min(680, Math.round(s.height - 20));
      // a control on that edge of the stage (the brain's Hide panel tab) stays in reach
      const tb = REG.clear && document.querySelector(REG.clear), q = tb && tb.offsetWidth ? tb.getBoundingClientRect() : null, x1 = q && q.right > s.right - 60 && q.left < s.right ? q.left : s.right;
      Object.assign(st, {left: Math.round(x1 - w - 4) + 'px', top: Math.round(s.top + 10) + 'px', right: 'auto', bottom: 'auto', width: w + 'px', height: h + 'px'}); return;
    }
    Object.assign(st, {left: '', top: '', right: '', height: ''});
    // a little wider than the panel on a computer, so the picture is large enough to read
    if (side) st.width = Math.max(Math.min(560, Math.round(innerWidth - r.left - 12)), clamp(Math.round(innerWidth * .36), 420, 640)) + 'px';
  }
  function drag() {
    const hd = pan.querySelector('.hd'), grip = pan.querySelector('.grip');
    let sx, sy, ox, oy, ow, oh, mode = '', moved = false;
    // The window opens in the same place on every visit (see home()). A spot it was once dragged to used to be remembered for good, so it opened
    // differently from one computer and one day to the next. A move or resize now lasts until the page is reloaded.
    try { localStorage.removeItem('cw:pos:' + here); } catch (e) {}
    addEventListener('resize', () => { if (pan.classList.contains('on')) home(); });
    const down = (e, m) => { if (innerWidth <= 600 && m === 'move') return; if (e.target.closest('button')) return; mode = m; moved = false; const r = pan.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; ow = r.width; oh = r.height; e.target.setPointerCapture?.(e.pointerId); e.preventDefault(); };
    const mv = e => {
      if (!mode) return; const dx = e.clientX - sx, dy = e.clientY - sy;
      // a plain click on the title bar is not a move: the window lets go of its place only once it is really dragged
      if (!moved) { if (Math.abs(dx) + Math.abs(dy) < 4) return; moved = userPos = true; pan.style.left = ox + 'px'; pan.style.top = oy + 'px'; pan.style.right = 'auto'; }
      if (mode === 'move') { pan.style.left = clamp(ox + dx, 4 - ow + 80, innerWidth - 80) + 'px'; pan.style.top = clamp(oy + dy, 0, innerHeight - 40) + 'px'; }
      else { pan.style.width = Math.max(300, ow + dx) + 'px'; pan.style.height = Math.max(200, oh + dy) + 'px'; }
    };
    const up = () => { mode = ''; };
    hd.addEventListener('pointerdown', e => down(e, 'move')); grip.addEventListener('pointerdown', e => down(e, 'size'));
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  function open(id) {
    if (!window.CellView?.kit) { setTimeout(() => open(id), 300); return; }
    build(); id = id || (REG.current && REG.current()); if (!id) return;
    pan.classList.add('on'); pan.classList.remove('fold'); pan.querySelector('.fd').textContent = '–'; pan._pmode(); home();
    // phones held upright: the 3D model takes the top half, this box the lower half
    if (SPLIT.phone()) { SPLIT.unpin(); if (SPLIT.pin(pan, {mode: 'walk'})) { pan.style.left = pan.style.top = ''; pan.querySelector('.v3').textContent = '🎬 Steps'; } }
    if (!cur || cur.id !== id) { if (!load(id)) { close(); return; } } else { ui(); doSync(); speed(rate < 1); }
    // on a phone the 3D view comes to the top, above this box, so both can be seen
    show3d();
    size(); loop(); pan.querySelector('.nx').focus({preventScroll: true});
  }
  function close() { SPLIT.unpin('walk'); pan?.classList.remove('on'); cancelAnimationFrame(raf); play = false; const b = pan?.querySelector('.pl'); if (b) { b.classList.remove('on'); b.textContent = '▶ Auto'; } if (rate < 1) try { REG.speed && REG.speed(1); } catch (e) {} REG.closed && REG.closed(); window.Walk3D && window.Walk3D.stop(); }
  // the button sits under the case title, beside "🎯 Jump to treat"
  function addBtn() {
    if (!REG.host) return;
    for (const h of document.querySelectorAll(REG.host)) {
      if (!h.offsetParent && h.getClientRects().length === 0) continue;
      // same place in every simulator: straight under the case name, with "🎯 Jump to treat" beside it
      const nx = h, jt = h.parentElement.querySelector(':scope > .jumptx'), had = nx.parentElement.querySelector(':scope > .cwbtn');
      if (had) { if (jt && had.nextElementSibling !== jt && had.previousElementSibling === h) had.after(jt); continue; }
      const id = REG.current && REG.current(); if (!id || !REG.build(id)) continue;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm cwbtn'; b.textContent = '🎬 Step by step';
      b.title = 'Walk through this case one step at a time: what is happening inside, with an animation for every step, and each treatment and how it works';
      b.onclick = () => open(REG.current());
      nx.insertAdjacentElement('afterend', b); if (jt) b.after(jt);
    }
  }
  function register(cfg) {
    Object.assign(REG.anims, cfg.anims || {}); delete cfg.anims; Object.assign(REG, cfg);
    setInterval(addBtn, 900);
    if (/[?&]walk=/.test(location.search)) { const q = new URLSearchParams(location.search), st = +q.get('wstep') || 0; const t = setInterval(() => { const id = REG.current && REG.current(); if (id && window.CellView?.kit) { clearInterval(t); open(id); if (st) setTimeout(() => go(st), 50); } }, 400); }
  }
  // the case changed underneath us: close the box so it never shows the old patient
  function caseChanged(id) { if (cur && cur.id !== id && pan?.classList.contains('on')) { cur = null; close(); } }
  // the strip of a test step: this patient's own rate, and atrial fibrillation where the story has it
  const strip = (G, o) => { const hr = cur?.steps?.[0]?.p?.hr || 75; return cur?.af ? t => afEcg(G, t, hr, o) : t => G.beats(t - .25, hr, o); };
  window.CaseWalk = {clean: false, strip, steps: id => REG.build ? made(id) : null, lookOf, say, words: () => cur && G ? {title: G.head || cur.steps[step].t, rows: G.rows || []} : null, register, open, close, go, caseChanged, get step() { return step; }, get cur() { return cur; }, anims: REG.anims, bed, monitor, replay, slow: on => speed(!!on, true), get slowed() { return rate < 1; }, SLOW, get lt() { return (clock() - stepT0) / 1000; }, follow: () => follow};
})();
