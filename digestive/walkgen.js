// walkgen.js: "🎬 Step by step" for every case in the simulators that have no hand-written walkthrough (endocrine,
// nerves, bones, blood, digestive, kidney). Built on casewalk.js (the player) and cellview.js (the drawing kit and the
// cell scenes). Every step gets its own animation and, when "🧊 3D follows" is on, its own view of the 3D model.
//
// A case is turned into steps from its own words:
//   1 The patient (bed and monitor with the case's numbers and signs)
//   2 Cell level: what goes wrong (the sim's own animated cell scene that matches the case, else a mechanism animation)
//   3 Tissue or organ level: how it spreads (an organ or tissue scene, else the same mechanism later on)
//   4 How the body reacts (reflexes, when the numbers are off)
//   5 What you find (exam signs and abnormal labs)
//   6 Tests that confirm it
//   7.. each treatment, with an animation of how it works
//   last What to watch afterward (numbers recovering, or healing over weeks)
// Each simulator registers an adapter:
//   WalkGen.setup({sim, host, current:() => id, get:id => case, norm:c => {...}, sync:(sy, c, step) => void, close})
//   norm returns {title, story, v:{hr, sbp, dbp, rr, spo2, temp}, signs:[], find:[], mech:'', dx:[], labs:[[name, value]],
//                 tx:[{n, why, k}], pearl:'', after:{hr, sbp, ...}, text:'all words for matching', heal:true for injuries}
//   sy (what the 3D view should do) = {k:'wide'|'cause'|'organ'|'find'|'test'|'tx'|'after', i, tx}
// Load after casewalk.js (classic script): <script src="walkgen.js?v=795" defer></script>
(() => {
  if (window.WalkGen) return;
  const W = 1000, H = 600, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const A = {};
  // too long for a picture (the whole text is in the panel): stop after a full sentence or clause when there is one, else at a word with "…"
  const short = (s, n = 90) => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length > n) { const t = s.slice(0, n), i = Math.max(t.lastIndexOf('. '), t.lastIndexOf('; ')), j = i > n * .4 ? i : t.lastIndexOf(': ') > n * .55 ? t.lastIndexOf(': ') : -1; if (j > 0) return t.slice(0, j) + (t[j] === '.' && n > 100 ? '.' : ''); } return s.length > n ? s.slice(0, n - 1).replace(/[ ,;:.]+\S*$/, '') + '…' : s; };
  const sentences = s => String(s || '').replace(/->/g, '→').split(/(?<=[.!?])\s+(?=[A-Z0-9(])/).map(x => x.trim()).filter(Boolean);

  // ---------------------------------------------------------------- the sim's own cell scenes
  const scenes = () => { try { const sim = (location.pathname.match(/\/([^/]+)\/(index\.html)?$/) || [])[1]; return (window.CellScenes || []).filter(s => !s.sim || s.sim === sim); } catch (e) { return []; } };
  const sceneById = id => scenes().find(s => s.id === id);
  // scenes whose keywords fit the case: words in the case title count three times; weak matches are dropped
  // Words that show up in many unrelated cases (a symptom, a lab, a habit) never pick a scene on their own.
  const WEAK = /^(confus|vomiting|diarrh|alcohol|distension|distention|lactate|albumin|alt|ast|feeding|absorb|acid|overdose|endoscop|jaundice|bilirubin|shunt|pain|fever|liver|stomach|gastric|embol|af |fluid|swelling|weak|fatigue|nausea|thirst|bleed|infection|sepsis|shock)$/i;
  function matchScenes(title, rest = '') {
    const out = [];
    for (const s of scenes()) { if (!s.kw || s.own) continue; /* own: only for cases that name it */ const re = new RegExp(s.kw.source, 'gi');
      const hits = t => { const all = String(t).match(re) || [], strong = new Set(all.map(w => w.toLowerCase()).filter(w => !WEAK.test(w))); return [all.length, strong.size]; };
      const [a, as] = hits(title), [b, bs] = hits(rest);
      const sc = a * 3 + Math.min(b, 4); if (as || bs >= 2 || (bs && a)) out.push([sc + (s.lv === 'Cell' ? .1 : 0), s]); }
    return out.sort((x, y) => y[0] - x[0]).map(x => x[1]);
  }
  // play a cell scene inside a step: its own steps come in one after another (p.from .. p.to), p.tx switches the treatment on
  A.scene = (G, p, st) => {
    const sc = sceneById(p.id); if (!sc) return A.mech(G, p);
    if (G._scn !== sc.id) { G._scn = sc.id; try { sc.init && sc.init(G); } catch (e) {} }
    const n = sc.steps.length, from = clamp(p.from ?? 0, 0, n - 1), to = clamp(p.to ?? n - 1, from, n - 1), per = p.per || 4.2;
    const cur = Math.min(to, from + Math.floor(G.lt / per));
    const on = i => i < from ? 1 : i > cur ? 0 : ease((G.lt - (i - from) * per) / 1.1);
    G.step = cur; G.on = on; G.only = i => on(i) * (1 - on(i + 1)); G.n = n;
    G.tx = sc.tx && p.tx ? ease((G.lt - (p.txAt ?? 1.2)) / 2.5) : 0;
    G.foot = G.lab ? 42 : 0;   // the caption strip at the bottom
    sc.draw(G);
    if (G.lab) { const t = sc.steps[cur]?.t; if (t) { const c = G.ctx; c.save(); c.fillStyle = 'rgba(5,9,13,.78)'; c.fillRect(0, H - 40, W, 40); c.restore(); G.taken(0, H - 40, W, 40); G.text(W / 2, H - 20, (cur + 1) + '/' + n + ' · ' + t + (G.tx > .5 ? ' · ' + sc.tx.on : ''), {fs: 16, w: 700, col: '#cfe8f2', box: [8, H - 40, W - 8, H], top: 1}); } }
  };

  // ---------------------------------------------------------------- mechanism animations (what goes wrong)
  // p.m = kind, p.late = 1 shows the later, organ-level picture of the same process
  const BG = (G, a = '#16202a', b = '#06090d') => G.bg(a, b);
  const vessel = (G, y, r, o = {}) => { G.tube(0, W, y, r, {wall: o.wall || '#a8505a', lum: o.lum || '#3a0e14', wt: 9}); };
  const tis = (G, x, y, w, h, col, seed) => G.tissue(x, y, w, h, col, seed, 150, 1);
  // ---------- bone, muscle, fat, tendon and cartilage for the bone and joint pictures: each texture is drawn once and then tiled
  const PT = {};
  function pat(c, key) {
    if (!PT[key]) { const S = 256, q = document.createElement('canvas'); q.width = q.height = S; const x = q.getContext('2d'); let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const wrap = (px, py, r, f) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) if (px + ox > -r && px + ox < S + r && py + oy > -r && py + oy < S + r) { x.save(); x.translate(px + ox, py + oy); f(); x.restore(); } };
      const lines = (n, col, w, a, amp) => { x.strokeStyle = col; x.globalAlpha = a; for (let i = 0; i < n; i++) { const y = (i + R() * .7) * S / n, ph = R() * TAU, k = 1 + Math.floor(R() * 2); x.lineWidth = w * (.5 + R()); x.beginPath(); for (let u = 0; u <= S; u += 16) x.lineTo(u, y + Math.sin(u / S * TAU * k + ph) * amp); x.stroke(); } x.globalAlpha = 1; };
      if (key === 'spongy') { x.fillStyle = '#efdfbd'; x.fillRect(0, 0, S, S); const n = 11, d = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const px = (i + .5 + (R() - .5) * .6 + (j % 2) * .5) * d, py = (j + .5 + (R() - .5) * .5) * d, r = d * (.36 + R() * .14), a0 = R() * 3, red = R(), e = .75 + R() * .5; wrap(px % S, py, r * 1.5, () => { x.rotate(a0); x.scale(e, 1 / e); const g = x.createRadialGradient(-r * .3, -r * .3, 1, 0, 0, r); g.addColorStop(0, red > .45 ? '#d9745a' : '#eab273'); g.addColorStop(1, red > .45 ? '#8e3226' : '#b56a36'); x.fillStyle = g; x.beginPath(); for (let k = 0; k < 9; k++) { const t = k / 9 * TAU, rr = r * (.88 + .16 * Math.sin(k * 2.3 + a0)); x.lineTo(Math.cos(t) * rr, Math.sin(t) * rr); } x.closePath(); x.fill(); }); } }
      else if (key === 'cortex') { x.fillStyle = '#f0e5cb'; x.fillRect(0, 0, S, S); lines(26, '#cdb78c', 1.6, .5, 1.5); lines(12, '#fffaf0', 1.6, .8, 1.5); x.fillStyle = '#b08a5a'; x.globalAlpha = .5; for (let i = 0; i < 60; i++) x.fillRect(R() * S, R() * S, 5, 1.4); x.globalAlpha = 1; }
      else if (key === 'marrow') { x.fillStyle = '#d99a4e'; x.fillRect(0, 0, S, S); for (let i = 0; i < 190; i++) { const r = 9 + R() * 6, red = R() > .82; wrap(R() * S, R() * S, r, () => { const g = x.createRadialGradient(-r * .3, -r * .3, 1, 0, 0, r); g.addColorStop(0, red ? '#e08a66' : '#f8dc9c'); g.addColorStop(1, red ? '#a8432c' : '#dfa659'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.strokeStyle = 'rgba(140,80,30,.35)'; x.lineWidth = 1; x.stroke(); }); } }
      else if (key === 'muscle') { x.fillStyle = '#8d2f2b'; x.fillRect(0, 0, S, S); for (let i = 0; i < 16; i++) { const y = i * 16, g = x.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, '#6e201f'); g.addColorStop(.35 + R() * .3, i % 3 ? '#b34a42' : '#c25c50'); g.addColorStop(1, '#6e201f'); x.fillStyle = g; x.fillRect(0, y, S, 16); } lines(46, '#e58d7c', 1, .22, 2); x.fillStyle = 'rgba(40,5,5,.13)'; for (let u = 0; u < S; u += 8) x.fillRect(u, 0, 3, S); }
      else if (key === 'fat') { x.fillStyle = '#d3a748'; x.fillRect(0, 0, S, S); for (let i = 0; i < 230; i++) { const r = 11 + R() * 8; wrap(R() * S, R() * S, r, () => { const g = x.createRadialGradient(-r * .3, -r * .35, 1, 0, 0, r); g.addColorStop(0, '#fff0b8'); g.addColorStop(1, '#e6bd5e'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.strokeStyle = 'rgba(150,100,30,.4)'; x.lineWidth = 1; x.stroke(); }); } }
      else if (key === 'tendon') { x.fillStyle = '#e4dac4'; x.fillRect(0, 0, S, S); lines(30, '#b7a783', 1.7, .55, 3); lines(22, '#fffdf6', 2, .8, 3); }
      else { x.fillStyle = '#c9dfe6'; x.fillRect(0, 0, S, S); for (let i = 0; i < 70; i++) { const r = 4 + R() * 3; wrap(R() * S, R() * S, r, () => { x.fillStyle = 'rgba(120,160,178,.6)'; x.beginPath(); x.ellipse(0, 0, r, r * .7, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(60,90,120,.6)'; x.beginPath(); x.arc(0, 0, r * .3, 0, TAU); x.fill(); }); } }
      PT[key] = q; }
    return c.createPattern(PT[key], 'repeat');
  }
  const shadeV = (c, y0, y1, a = 1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(255,250,235,${.3 * a})`); g.addColorStop(.35, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(30,8,4,${.45 * a})`); return g; };
  // a limb cut open lengthwise: skin, fat, fascia, muscle
  function limb(G, o = {}) {
    const c = G.ctx, t = o.top ?? 96, b = o.bot ?? 504, x0 = o.x0 ?? 0, w = (o.x1 ?? W) - x0;
    c.fillStyle = pat(c, 'muscle'); c.fillRect(x0, t, w, b - t); c.fillStyle = shadeV(c, t, b, .7); c.fillRect(x0, t, w, b - t);
    for (const [y, s] of [[t, 1], [b, -1]]) { const f0 = s > 0 ? y : y - 42, k0 = s > 0 ? y - 12 : y; c.fillStyle = pat(c, 'fat'); c.fillRect(x0, f0, w, 42); c.fillStyle = 'rgba(245,236,220,.85)'; c.fillRect(x0, s > 0 ? y + 41 : y - 45, w, 4); const g = c.createLinearGradient(0, k0, 0, k0 + 13); g.addColorStop(0, s > 0 ? '#efc4a6' : '#c98f70'); g.addColorStop(1, s > 0 ? '#c98f70' : '#e2b294'); c.fillStyle = g; c.fillRect(x0, k0, w, 13); }
  }
  const limbUp = (G, o) => { const c = G.ctx; c.save(); c.translate(W, 0); c.rotate(Math.PI / 2); limb(G, {x0: 0, x1: 620, ...o}); c.restore(); };
  // a long bone cut open lengthwise. o.k0, o.k1: that end is a joint end (wide, spongy, with cartilage); o.j0, o.j1: that end is broken
  function shaft(G, x0, x1, y, r, o = {}) {
    const c = G.ctx, N = 40, ZIG = [0, 15, -7, 19, 3, 23, -3, 13, 0], sm = u => { u = clamp(u); return u * u * (3 - 2 * u); }, L = x1 - x0, cx = o.cx ?? (x0 + x1) / 2;
    const h = (x, thin) => { let v = r; for (const [k, d] of [[o.k0, x - x0], [o.k1, x1 - x]]) if (k) { v = Math.max(v, r * (1 + .75 * sm(1 - d / 130))); } if (thin) { const near = Math.max(o.k0 ? 1 - (x - x0) / 120 : 0, o.k1 ? 1 - (x1 - x) / 120 : 0); v -= r * (.36 - .26 * sm(near * 1.5)); } const cap = 34; for (const [k, d] of [[o.k0, x - x0], [o.k1, x1 - x]]) if (k && d < cap) v *= Math.sqrt(Math.max(0, 1 - ((cap - d) / cap) ** 2)) * .55 + .45; return v; };
    const path = thin => { c.beginPath(); const a = x0 + (thin && !o.j0 ? 8 : 0), b = x1 - (thin && !o.j1 ? 8 : 0); for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N; c.lineTo(x + (i === N && o.j1 ? ZIG[0] : 0), y - h(x, thin)); } if (o.j1) for (let i = 1; i < 8; i++) c.lineTo(b + ZIG[i], y - h(b, thin) * (1 - i / 4)); for (let i = N; i >= 0; i--) { const x = a + (b - a) * i / N; c.lineTo(x, y + h(x, thin)); } if (o.j0) for (let i = 7; i > 0; i--) c.lineTo(a + ZIG[i], y - h(a, thin) * (1 - i / 4)); c.closePath(); };
    c.save(); c.translate(cx + (o.dx || 0), y + (o.dy || 0)); c.rotate(o.rot || 0); c.translate(-cx, -y);
    path(0); c.fillStyle = pat(c, 'cortex'); c.fill(); c.strokeStyle = '#d58d80'; c.lineWidth = 3.5; c.stroke();
    path(1); c.save(); c.clip(); c.fillStyle = pat(c, 'marrow'); c.fillRect(x0 - 30, y - r * 2, L + 60, r * 4);
    for (const [k, xa, xb] of [[o.k0, x0 - 10, x0 + 150], [o.k1, x1 - 150, x1 + 10]]) if (k) { c.fillStyle = pat(c, 'spongy'); c.fillRect(xa, y - r * 2, xb - xa, r * 4); } if (o.all) { c.fillStyle = pat(c, 'spongy'); c.fillRect(x0 - 30, y - r * 2, L + 60, r * 4); } c.restore();
    path(0); c.fillStyle = shadeV(c, y - r * 1.5, y + r * 1.5); c.fill();
    for (const [k, x, s] of [[o.k0, x0, 1], [o.k1, x1, -1]]) if (k && o.cart !== 0) { c.strokeStyle = '#d6eaf0'; c.lineWidth = 11 * (o.cart ?? 1); c.lineCap = 'round'; c.beginPath(); for (let i = -7; i <= 7; i++) { const yy = i / 7 * r * 1.25, q = Math.abs(i / 7); c.lineTo(x + s * (4 + 26 * q ** 3.2), y + yy); } c.stroke(); }
    if (o.over) o.over(c); c.restore();
  }
  // blood that has collected
  function clotIn(G, x, y, rx, ry, a = 1) { const c = G.ctx; if (rx < 2 || a <= 0) return; c.save(); c.globalAlpha = a; const g = c.createRadialGradient(x - rx * .3, y - ry * .3, 4, x, y, Math.max(rx, ry)); g.addColorStop(0, '#a3202a'); g.addColorStop(.6, '#6e0f18'); g.addColorStop(1, '#43070d'); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, k = 1 + .07 * Math.sin(t * 5 + 1) + .05 * Math.sin(t * 9 + G.t * .5); c.lineTo(x + Math.cos(t) * rx * k, y + Math.sin(t) * ry * k); } c.fill(); c.fillStyle = 'rgba(255,190,180,.2)'; c.beginPath(); c.ellipse(x - rx * .3, y - ry * .42, rx * .34, ry * .13, -.3, 0, TAU); c.fill(); c.restore(); }
  const steel = (c, x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#f4f8fb'); g.addColorStop(.35, '#b9c6d1'); g.addColorStop(.7, '#7e8d9a'); g.addColorStop(1, '#c4d0d9'); return g; };
  // a threaded screw from (x, y) along an angle
  function screw(c, x, y, ang, len, w = 13) { if (len < 4) return; c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = steel(c, -w / 2, 0, w / 2, 0); c.fillRect(-w * .36, 0, w * .72, len); c.strokeStyle = 'rgba(60,72,84,.75)'; c.lineWidth = 2; for (let i = 10; i < len - 4; i += 8) { c.beginPath(); c.moveTo(-w / 2, i); c.lineTo(w / 2, i + 4); c.stroke(); } c.beginPath(); c.moveTo(-w * .36, len); c.lineTo(0, len + 9); c.lineTo(w * .36, len); c.fill(); c.beginPath(); c.roundRect(-w * .95, -9, w * 1.9, 11, 4); c.fill(); c.restore(); }
  // a ball and its socket, both cut open. f: 0 in place, 1 out
  function ballJoint(G, f, o = {}) {
    const c = G.ctx; limb(G, {top: 84, bot: 530}); const sx = 330, sy = 300, bx = sx + 84 + 118 * f, by = sy + 104 * f;
    c.save(); c.beginPath(); c.moveTo(-10, 170); c.lineTo(sx - 40, 190); c.quadraticCurveTo(sx + 26, 196, sx + 34, 206); c.arc(sx + 96, sy, 112, -2.18, 2.18, true); c.quadraticCurveTo(sx + 26, 404, sx - 40, 410); c.lineTo(-10, 430); c.closePath(); c.fillStyle = pat(c, 'spongy'); c.fill(); c.strokeStyle = '#f3ead2'; c.lineWidth = 13; c.stroke(); c.restore();
    c.strokeStyle = '#d6eaf0'; c.lineWidth = 12; c.beginPath(); c.arc(sx + 96, sy, 100, Math.PI - .86, Math.PI + .86); c.stroke();
    c.fillStyle = '#e8dcc0'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(sx + 22, sy + s * 98); c.lineTo(sx + 58, sy + s * (s > 0 && o.torn ? 98 : 88)); c.lineTo(sx + 18, sy + s * 70); c.fill(); }
    c.fillStyle = 'rgba(190,215,150,.35)'; c.beginPath(); c.arc(sx + 96, sy, 94, Math.PI - .8, Math.PI + .8); c.arc(bx, by, 92, Math.PI + .7, Math.PI - .7, true); c.fill();
    const col = G.mix('#e7d9b8', '#e8806a', f); for (const s of [-1, 1]) { c.strokeStyle = col; c.lineWidth = 13 - 5 * f; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx + 14, sy + s * 104); c.bezierCurveTo(sx + 90, sy + s * (128 + 10 * f), bx + 20, by + s * 118, bx + 92, by + s * 66); c.stroke(); }
    c.save(); c.translate(bx, by); c.rotate(.1 * f); const g = () => { c.beginPath(); c.arc(0, 0, 88, .62, TAU - .62); c.lineTo(180, -46); c.lineTo(700, -46); c.lineTo(700, 46); c.lineTo(180, 46); c.closePath(); }; g(); c.fillStyle = pat(c, 'cortex'); c.fill(); c.save(); c.beginPath(); c.arc(0, 0, 80, 0, TAU); c.rect(60, -30, 640, 60); c.clip(); c.fillStyle = pat(c, 'marrow'); c.fillRect(-90, -90, 800, 180); c.beginPath(); c.arc(0, 0, 80, 0, TAU); c.rect(40, -30, 150, 60); c.fillStyle = pat(c, 'spongy'); c.fill(); c.restore(); g(); c.fillStyle = shadeV(c, -90, 90); c.fill(); c.strokeStyle = '#d6eaf0'; c.lineWidth = 11; c.beginPath(); c.arc(0, 0, 88, Math.PI * .5, Math.PI * 1.5); c.stroke(); c.restore();
    return [bx, by];
  }
  const M = {};
  M.infect = (G, p) => { BG(G, '#1d1618', '#080506');
    const late = p.late ? 1 : 0, g = clamp(G.k(.3, 6) + late * .6);
    tis(G, 0, 300, W, 300, '#c07a7a', 3); vessel(G, 140, 60);
    G.flow(34, 2, u => [u * W, 140 + Math.sin(u * 40) * 30], .1, (x, y, i) => G.rbc(x, y, 12, G.t + i));
    const nb = Math.round(8 + 40 * g); G.swarm(nb, 5, 120, 330, 760, 230, (x, y, i) => { const c = G.ctx; c.save(); c.translate(x, y); c.rotate(i * 1.3 + G.t * .2); c.fillStyle = '#7a3fa0'; c.beginPath(); c.ellipse(0, 0, 13, 6, 0, 0, TAU); c.fill(); c.strokeStyle = '#2a1030'; c.lineWidth = 1.5; c.stroke(); c.restore(); }, 6);
    // white cells leave the vessel (diapedesis) and move toward the bacteria
    for (let i = 0; i < 6; i++) { const u = clamp((G.lt * .25 + i * .17 + late) % 1.4), x = 160 + i * 130, y = 140 + u * 280; G.wbc(x, y, 22, clamp(u * 3), '#ece6f4'); }
    if (late) { G.glow(500, 450, 180, '#e0b030', .35); G.swarm(30, 9, 380, 380, 240, 140, (x, y) => G.dot(x, y, 5, '#e8c040', 3, .8)); }
    if (G.lab) { G.label(500, 420, late ? 'Pus: dead white cells, bacteria and fluid' : 'Bacteria multiply in the tissue', 640, 540, {}); G.label(300, 200, 'Neutrophils squeeze out of the vessel', 300, 250, {}); G.title(p.title || (late ? 'The infection spreads through the organ: swelling, pus and toxins in the blood' : 'Germs invade and multiply; white cells leave the blood to fight them')); }
  };
  M.inflam = (G, p) => { BG(G, '#1d1716', '#080606');
    const f = clamp(G.k(.5, 5) + (p.late ? .7 : 0));
    tis(G, 0, 250, W, 350, G.mix('#c08a80', '#d0605a', f), 7); vessel(G, 130, 50 + 16 * f);
    G.flow(30, 3, u => [u * W, 130 + Math.sin(u * 37) * 30], .09, (x, y, i) => G.rbc(x, y, 12, G.t + i));
    // gaps open in the capillary wall: fluid and proteins leak out, the tissue swells
    G.flow(Math.round(28 * f), 8, u => [100 + (u * 7 % 1) * 800, 190 + u * 300], .07, (x, y) => G.dot(x, y, 4, '#9fd8ff', 3, .75));
    G.swarm(Math.round(30 * f), 11, 60, 270, 880, 300, (x, y) => G.dot(x, y, 4, '#ffb050', 5, .85), 8);
    G.wbc(300 + Math.sin(G.t * .6) * 40, 380, 24, f); G.wbc(680 + Math.cos(G.t * .5) * 40, 460, 24, f);
    if (G.lab) { G.label(500, 300, 'Leaky capillary: fluid seeps out (swelling)', 640, 220, {}); G.label(700, 480, 'Cytokines call in white cells', 820, 540, {}); G.title(p.title || 'Inflammation: blood vessels widen and leak, the tissue swells, hurts and stops working well'); }
  };
  M.bleed = (G, p) => { BG(G, '#1a1214', '#070405');
    const f = clamp(G.k(.4, 6) + (p.late ? .6 : 0));
    tis(G, 0, 0, W, H, '#b88078', 5); vessel(G, 200, 70, {wall: '#b04050'});
    G.flow(40, 1, u => [u * W, 200 + Math.sin(u * 30) * 40], .14, (x, y, i) => G.rbc(x, y, 13, G.t + i));
    // the wall gives way: blood pours out and pools
    const c = G.ctx; c.save(); c.fillStyle = '#05080b'; c.beginPath(); c.ellipse(520, 270, 26, 12 + 6 * f, 0, 0, TAU); c.fill(); c.restore();
    const r = 40 + 190 * f; G.cell(540, 400, r * 1.3, r * .7, {fill: '#5a0a12', edge: '#2a0408', nuc: false, wob: .1});
    G.flow(Math.round(10 + 30 * f), 4, u => [520 + Math.sin(u * 9) * 30 * u, 280 + u * 120 * (.5 + f)], .5, (x, y, i) => G.rbc(x, y, 11, i));
    G.bar(880, 80, 34, 180, .9 - .6 * f, f > .5 ? '#ff6a5a' : '#ffb04a', 'Volume');
    if (G.lab) { G.label(540, 400, p.late ? 'Blood collects and presses on the tissue' : 'Blood escapes through the torn wall', 720, 540, {}); G.title(p.title || (p.late ? 'The bleeding builds up: the pool of blood grows and the circulation loses volume' : 'A vessel wall gives way and blood leaks out')); }
  };
  M.clot = (G, p) => { BG(G, '#16141c', '#06060a');
    const f = clamp(G.k(.5, 6) + (p.late ? .8 : 0)), r = 90;
    vessel(G, 300, r);
    const cl = 30 + 100 * Math.min(1, f);
    G.flow(48, 2, u => [u * W, 300 + Math.sin(u * 35 + 2) * r * .6], .1 * (1 - .8 * Math.min(1, f)), (x, y, i) => { if (x > 420 && x < 420 + cl * 1.6 && Math.min(1, f) > .9) return; G.rbc(x, y, 14, G.t + i, x > 600 ? G.mix('#c8242c', '#5a3070', Math.min(1, f)) : '#c8242c'); });
    // fibrin mesh and platelets build the clot
    const c = G.ctx; c.save(); c.strokeStyle = 'rgba(240,230,200,.7)'; c.lineWidth = 2; for (let i = 0; i < 18 * Math.min(1, f); i++) { c.beginPath(); c.moveTo(420 + (i * 37 % cl), 300 - r + 8 + (i * 53 % (r * 2 - 16))); c.lineTo(440 + ((i * 71) % cl), 300 - r + 8 + ((i * 29) % (r * 2 - 16))); c.stroke(); } c.restore();
    G.swarm(Math.round(30 * Math.min(1, f)), 6, 420, 300 - r + 10, cl, r * 2 - 20, (x, y, i) => G.platelet(x, y, 7, 1), 2);
    G.swarm(Math.round(14 * Math.min(1, f)), 7, 420, 300 - r + 10, cl, r * 2 - 20, (x, y, i) => G.rbc(x, y, 12, i), 1);
    if (p.late) G.tissue(700, 420, 300, 180, '#4a3a5a', 3, 80, .8);
    if (G.lab) { G.label(440, 300, 'Clot: platelets, fibrin and trapped red cells', 380, 500, {}); if (p.late) G.label(820, 480, 'Tissue beyond it starves of oxygen', 760, 560, {}); G.title(p.title || 'A clot forms inside the vessel and blocks the flow'); }
  };
  M.ischemia = (G, p) => { BG(G, '#151820', '#05070a');
    const f = clamp(G.k(.5, 6) + (p.late ? .7 : 0));
    vessel(G, 110, 50 - 30 * Math.min(1, f));
    G.flow(Math.round(30 * (1 - .7 * f)), 2, u => [u * W, 110 + Math.sin(u * 30) * 20], .08, (x, y, i) => G.rbc(x, y, 11, G.t + i));
    for (let i = 0; i < 12; i++) { const x = 90 + (i % 6) * 160, y = 300 + Math.floor(i / 6) * 160, dead = f > .3 + (i % 6) * .1;
      G.cell(x, y, 62, 52, {fill: dead ? G.mix('#b87878', '#4a3a40', clamp((f - .3) * 2)) : '#c08080', edge: '#6a2a3a', seed: i, wob: dead ? .12 : .05});
      if (!dead) G.dot(x + 20 * Math.sin(G.t + i), y - 10, 5, '#ff4a4a', 4); }
    if (G.lab) { G.label(500, 110, 'Narrowed or blocked artery: little blood gets through', 500, 200, {}); G.label(780, 460, 'Cells run out of oxygen and die', 820, 560, {}); G.title(p.title || 'Too little blood flow: the tissue starves of oxygen, switches to lactate and starts to die'); }
  };
  M.autoimmune = (G, p) => { BG(G, '#18161e', '#06060a');
    const f = clamp(G.k(.5, 6) + (p.late ? .7 : 0));
    for (let i = 0; i < 3; i++) G.cell(250 + i * 250, 380, 100, 80, {fill: G.mix('#c89090', '#806070', f * (i === 1 ? 1 : .6)), edge: '#6a3a4a', seed: i + 2});
    // antibodies (Y shapes) drift in and stick to the cell surfaces
    const Y = (x, y, a, col) => { const c = G.ctx; c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 12); c.lineTo(0, 0); c.lineTo(-8, -10); c.moveTo(0, 0); c.lineTo(8, -10); c.stroke(); c.restore(); };
    for (let i = 0; i < 24; i++) { const k = clamp(G.lt * .3 - i * .05), tx = 250 + (i % 3) * 250 + Math.cos(i) * 100, ty = 380 + Math.sin(i * 2.3) * 80; Y(tx * k + (i * 41 % W) * (1 - k), ty * k + 60 * (1 - k), i, '#ffd34a'); }
    G.swarm(Math.round(6 * f), 4, 120, 200, 760, 300, (x, y) => G.wbc(x, y, 20, f, '#d8e0ff'), 10);
    if (G.lab) { G.label(500, 300, 'Antibodies against the body\'s own cells', 500, 160, {}); G.title(p.title || 'The immune system mistakes the body\'s own tissue for an invader and attacks it'); }
  };
  M.tumor = (G, p) => { BG(G, '#18141a', '#060508');
    const f = clamp(G.k(.4, 7) + (p.late ? .6 : 0));
    tis(G, 0, 0, W, H, '#b89090', 9);
    const n = Math.round(3 + 40 * f);
    for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt(i) * 26, x = 480 + Math.cos(a) * r, y = 300 + Math.sin(a) * r * .8; G.cell(x, y, 22, 19, {fill: '#a05a8a', edge: '#4a1a40', seed: i, nr: .55, wob: .1}); }
    if (p.late) { G.flow(10, 3, u => [480 + u * 480, 300 + Math.sin(u * 4) * 60], .12, (x, y) => G.cell(x, y, 12, 10, {fill: '#a05a8a', edge: '#4a1a40', nr: .5})); }
    if (G.lab) { G.label(480, 300, 'Cells divide without stopping', 220, 520, {}); if (p.late) G.label(800, 320, 'Spread or pressure on neighbors', 820, 520, {}); G.title(p.title || 'Abnormal cells keep dividing: the mass grows, presses on what is around it and may make hormones'); }
  };
  M.compress = (G, p) => { BG(G, '#151a20', '#05080b');
    const f = clamp(G.k(.6, 5.4) + (p.late ? .6 : 0)), q = Math.min(1, f), sq = x => 1 - .6 * q * Math.exp(-(((x - 500) / 105) ** 2)), c = G.ctx; limb(G, {top: 80, bot: 540});
    c.fillStyle = pat(c, 'spongy'); c.beginPath(); c.roundRect(300, 372, 400, 116, 18); c.fill(); c.strokeStyle = '#f0e5cb'; c.lineWidth = 12; c.stroke();
    const edge = (y0, k) => { c.beginPath(); for (let x = 0; x <= W; x += 20) c.lineTo(x, y0 - k * sq(x)); for (let x = W; x >= 0; x -= 20) c.lineTo(x, y0 + k * sq(x)); c.closePath(); };
    edge(306, 58); c.fillStyle = '#c8b06a'; c.fill(); edge(306, 50); c.fillStyle = pat(c, 'tendon'); c.fill(); c.lineWidth = 2; for (let i = -4; i <= 4; i++) { c.strokeStyle = i % 2 ? 'rgba(120,95,40,.55)' : 'rgba(255,246,210,.7)'; c.beginPath(); for (let x = 0; x <= W; x += 20) c.lineTo(x, 306 + i * 10.5 * sq(x)); c.stroke(); } edge(306, 58); c.fillStyle = shadeV(c, 250, 364); c.fill();
    const y = 168 + 62 * q; c.fillStyle = pat(c, 'cartilage'); c.beginPath(); c.moveTo(372, 100); c.bezierCurveTo(352, y - 10, 420, y + 34, 500, y + 36); c.bezierCurveTo(580, y + 34, 648, y - 10, 628, 100); c.closePath(); c.fill(); c.fillStyle = shadeV(c, 100, y + 36); c.fill(); c.strokeStyle = '#9ab4c0'; c.lineWidth = 3; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(372 + i * 12, 100); c.bezierCurveTo(352 + i * 14, y - 10 - i * 7, 420 + i * 8, y + 34 - i * 11, 500, y + 36 - i * 12); c.bezierCurveTo(580 - i * 8, y + 34 - i * 11, 648 - i * 14, y - 10 - i * 7, 628 - i * 12, 100); c.stroke(); }
    G.flow(12, 2, u => [u * W, 306 + Math.sin(u * 40) * 14 * sq(u * W)], .16, (x, yy) => G.dot(x, yy, 7, '#5fd0ff', 11, x > 580 ? 1 - .92 * q : 1)); G.glow(500, 270, 90, '#ff5a3a', .4 * q);
    if (G.lab) { G.label(500, y, p.what || 'Disc, bone spur or swelling presses in', 800, 130, {}); G.label(800, 306, 'Signals weaken beyond the pinch', 820, 510, {}); G.title(p.title || 'Pressure on a nerve or tube: signals or flow get through less and less'); }
  };
  M.obstruct = (G, p) => { BG(G, '#161a1e', '#06080a');
    const f = clamp(G.k(.5, 6) + (p.late ? .7 : 0)), up = 30 + 30 * Math.min(1, f);
    const pts = [[40, 300], [300, 300], [520, 300], [960, 300]];
    G.duct([[40, 300], [480, 300]], up, {wall: '#b08070', lum: p.fluid === 'urine' ? '#e8d870' : p.fluid === 'bile' ? '#7a9a30' : '#d8c0a0'});
    G.duct([[480, 300], [960, 300]], 26, {wall: '#b08070', lum: '#6a5040'});
    G.cell(500, 300, 34, 30, {fill: p.stone ? '#d8c890' : '#8a6a50', edge: '#5a4030', nuc: false, wob: .2});
    G.flow(24, 3, u => [40 + u * 430, 300 + Math.sin(u * 30) * up * .5], .12 * (1 - .6 * f), (x, y) => G.dot(x, y, 6, p.fluid === 'urine' ? '#fff07a' : p.fluid === 'bile' ? '#b0d040' : '#ffe0b0', 4));
    G.bar(80, 90, 34, 150, .2 + .7 * Math.min(1, f), '#ff8a5a', 'Pressure');
    if (G.lab) { G.label(500, 300, p.what || 'Blockage', 560, 450, {}); G.label(260, 300 - up, 'Everything above it backs up and stretches', 320, 160, {}); G.title(p.title || 'A blockage: pressure builds behind it, the tube stretches and the organ upstream suffers'); }
  };
  M.hormone = (G, p) => { BG(G, '#17161f', '#06060a');
    const hi = p.dir !== 'low', f = G.k(.4, 5);
    G.cell(200, 300, 120, 100, {fill: '#d0a080', edge: '#7a4a3a', seed: 2}); G.text(200, 420, p.gland || 'Gland', {fs: 15, col: '#ffd8a8'});
    G.cell(780, 300, 130, 110, {fill: '#a0a8c8', edge: '#4a5a7a', seed: 4}); G.text(780, 430, p.target || 'Target cells', {fs: 15, col: '#c8d8ff'});
    vessel(G, 160, 40);
    const n = hi ? 12 + Math.round(30 * f) : Math.max(1, 12 - Math.round(11 * f));
    G.flow(n, 5, u => [240 + u * 520, 160 + Math.sin(u * 20) * 20], .1, (x, y) => G.dot(x, y, 8, '#ffd34a', 10));
    for (let i = 0; i < 6; i++) { const a = -2.4 + i * .5, x = 780 + Math.cos(a) * 134, y = 300 + Math.sin(a) * 114; G.dot(x, y, 9, hi ? (G.pulse(2, i) > .5 ? '#ff7a3a' : '#ffd34a') : '#4a5a6a', 6); }
    G.bar(952, 80, 34, 160, hi ? .5 + .45 * f : .5 - .4 * f, hi ? '#ff7a3a' : '#5fa0ff', 'Effect');
    if (G.lab) { G.label(500, 160, p.h || 'Hormone in the blood', 500, 80, {}); G.title(p.title || (hi ? 'Too much hormone: every target cell is pushed too hard' : 'Too little hormone: the target cells lose their signal and slow down')); }
  };
  M.metabolic = (G, p) => { BG(G, '#141a20', '#05080b');
    const f = G.k(.5, 5), ion = p.ion || 'H', low = p.low;   // low: the level falls instead of rising
    G.cell(500, 320, 300, 200, {fill: '#c09090', edge: '#7a4a4a', org: 8, seed: 3});
    G.membrane(200, 120, 800, 120, {th: 24});
    G.swarm(low ? Math.round(34 - 28 * f) : 10 + Math.round(30 * f), 3, 60, 20, 880, 80, (x, y, i) => G.ion(x, y, p.sym || (ion === 'H' ? 'H⁺' : ion), ion === 'K' ? '#b07aff' : ion === 'Na' ? '#ffd34a' : ion === 'Ca' ? '#e0e0e0' : '#ff6a5a', 9), 10);
    G.swarm(8, 5, 300, 220, 400, 200, (x, y) => G.ion(x, y, p.sym || (ion === 'H' ? 'H⁺' : ion), ion === 'K' ? '#b07aff' : '#ffd34a', 8), 6);
    G.bar(900, 140, 34, 200, low ? .7 - .55 * f : .3 + .6 * f, low ? '#5fa0ff' : '#ff6a5a', p.gauge || (ion === 'H' ? 'Acid' : ion));
    if (G.lab) { G.title(p.title || 'The chemistry of the blood drifts off: the cells, nerves and heart all feel it'); }
  };
  M.toxin = (G, p) => { BG(G, '#18171a', '#060608');
    const f = G.k(.5, 6);
    for (let i = 0; i < 4; i++) G.cell(170 + i * 220, 340, 90, 80, {fill: G.mix('#c09090', '#6a5a50', clamp(f * 1.3 - i * .15)), edge: '#5a3a3a', seed: i, wob: .05 + .1 * f});
    G.flow(30, 3, u => [u * W, 160 + Math.sin(u * 12) * 50], .1, (x, y, i) => G.dot(x, y, 7, '#a0ff60', 8));
    G.swarm(Math.round(30 * f), 6, 90, 280, 820, 140, (x, y) => G.dot(x, y, 5, '#a0ff60', 6, .9), 8);
    if (G.lab) { G.label(500, 160, p.what || 'Drug or toxin in the blood', 500, 80, {}); G.label(830, 340, 'Cells poisoned from the inside', 830, 480, {}); G.title(p.title || 'A drug or toxin builds up and injures the cells that take it in'); }
  };
  M.nerve = (G, p) => { BG(G, '#131820', '#05070a');
    const f = clamp(G.k(.5, 6) + (p.late ? .6 : 0));
    G.tube(40, 960, 300, 26, {wall: '#e8e0c8', lum: '#3a4a5a', wt: 4});
    for (let i = 0; i < 7; i++) { const x = 80 + i * 130, gone = (i % 2 === 1) && f > .3 + i * .05; G.ctx.save(); G.ctx.globalAlpha = gone ? .15 : 1; G.ctx.fillStyle = '#f2ead2'; G.ctx.beginPath(); G.ctx.ellipse(x + 55, 300, 55, 38, 0, 0, TAU); G.ctx.fill(); G.ctx.restore(); }
    const sp = .2 * (1 - .75 * Math.min(1, f));
    G.flow(3, 2, u => [40 + u * 920, 300], sp, (x, y) => { G.glow(x, y, 40, '#5fd0ff', .6); G.dot(x, y, 9, '#9fe8ff', 12, 1 - .7 * f * (x > 600)); });
    if (G.lab) { G.label(340, 300, 'Myelin (insulation) damaged', 340, 440, {}); G.label(780, 300, 'Signal slows, weakens or stops', 760, 160, {}); G.title(p.title || 'The nerve fiber is damaged: signals travel slowly or not at all, so muscles weaken and feeling fades'); }
  };
  M.fracture = (G, p) => { BG(G, '#151a20', '#05080b');
    const f = G.k(.9, 3.2), d = p.late ? 1 : f; limb(G);
    G.flow(9, 3, u => [u * W, 470 + Math.sin(u * 9) * 5], .06, (x, y, i) => G.rbc(x, y, 8, G.t + i));
    shaft(G, 520 - 26 * d, 1040, 300, 58, {j0: 1, rot: .13 * d, dx: -10 * d, dy: 34 * d, cx: 760}); shaft(G, -40, 494, 300, 58, {j1: 1});
    clotIn(G, 506, 312 + 10 * d, 26 + 66 * d, 40 + 66 * d, .82 * d);
    const pu = clamp(d * 1.4 - .3); if (pu > 0) { G.arrow(900, 190, 780, 190, '#ffd34a', 5, pu); G.arrow(110, 420, 230, 420, '#ffd34a', 5, pu); }
    if (G.lab) { G.label(506, 300 + 10 * d, 'Break: fragments shift, bleeding forms a hematoma', 500, 556, {}); if (pu > .9) G.label(840, 190, 'The muscles pull the pieces past each other', 780, 112, {}); G.title(p.title || 'The bone breaks: the pieces are pulled out of line by the muscles, and blood collects around the break'); }
  };
  M.dislocate = (G, p) => { BG(G, '#151a20', '#05080b');
    const f = p.late ? 1 : G.k(.8, 3), [bx, by] = ballJoint(G, f, {torn: 1});
    if (G.lab) { G.label(bx, by, 'Ball out of its socket', 800, 560, {}); G.label(480, 190, 'Capsule and ligaments stretched or torn', 660, 116, {}); G.title(p.title || 'The joint surfaces lose contact: capsule, ligaments, nerves and vessels around it are stretched'); }
  };
  M.tear = (G, p) => { BG(G, '#18141a', '#060508');
    const f = p.late ? 1 : G.k(.7, 3.6), c = G.ctx, gap = 74 * f; limb(G, {top: 90, bot: 540}); shaft(G, -60, 1060, 446, 40, {});
    clotIn(G, 500, 292, 20 + 74 * f, 40 + 62 * f, .75 * f);
    for (const s of [-1, 1]) { c.save(); c.beginPath(); const e = 500 + s * gap / 2; c.moveTo(s < 0 ? -20 : 1020, 224); c.lineTo(e, 224); for (let i = 1; i < 12; i++) c.lineTo(e - s * f * (i % 2 ? 34 : 4 + 7 * (i % 3)), 224 + i * 12); c.lineTo(e, 368); c.lineTo(s < 0 ? -20 : 1020, 368); c.closePath(); c.fillStyle = pat(c, 'tendon'); c.fill(); c.fillStyle = shadeV(c, 224, 368); c.fill(); c.restore(); }
    if (f < .98) { c.strokeStyle = '#efe6d2'; for (let i = 0; i < 12; i++) if (i / 12 > f) { c.lineWidth = 9; c.beginPath(); c.moveTo(500 - gap / 2 - 30, 230 + i * 12); c.lineTo(500 + gap / 2 + 30, 230 + i * 12); c.stroke(); } }
    G.swarm(Math.round(20 * f), 5, 430, 230, 140, 130, (x, y, i) => G.rbc(x, y, 8, i));
    if (G.lab) { G.label(500, 296, 'Fibers torn, bleeding and swelling', 500, 520, {}); G.title(p.title || 'Collagen fibers of the ligament or tendon pull apart: the joint loses its restraint or the muscle its pull'); }
  };
  M.degen = (G, p) => { BG(G, '#151a20', '#05080b');
    const f = clamp(G.k(.6, 6.5) + (p.late ? .6 : 0)), c = G.ctx, gap = 26, th = 34 * (1 - .82 * f); limbUp(G, {top: 28, bot: 972});
    c.fillStyle = 'rgba(214,220,150,.55)'; c.fillRect(150, 290 - gap, 700, gap * 2);
    const end = s => { const y = v => 300 + s * (gap / 2 + v), sp = 46 * f; c.beginPath(); c.moveTo(210, y(300)); c.lineTo(210, y(150)); c.bezierCurveTo(205, y(90), 150, y(80), 150, y(th + 20)); if (sp > 2) c.lineTo(150 - sp, y(th - 2)); c.quadraticCurveTo(200, y(th), 260, y(th + 4 * Math.sin(1 + f * 5))); for (let i = 1; i < 9; i++) c.lineTo(260 + i * 60, y(th + (i % 2 ? 7 : 0) * f)); if (sp > 2) c.lineTo(850 + sp, y(th - 2)); c.lineTo(850, y(th + 20)); c.bezierCurveTo(850, y(80), 795, y(90), 790, y(150)); c.lineTo(790, y(300)); c.closePath(); c.fillStyle = pat(c, 'spongy'); c.fill(); c.strokeStyle = G.mix('#f0e5cb', '#fffaf0', f); c.lineWidth = 9 + 9 * f; c.stroke(); };
    for (const s of [-1, 1]) { end(s); c.save(); c.beginPath(); c.moveTo(156, 300 + s * gap / 2); for (let i = 0; i <= 14; i++) { const u = i / 14, wear = f * (u > .3 && u < .7 ? 1 : .5); c.lineTo(156 + u * 688, 300 + s * (gap / 2 + (i % 2 ? 9 : 0) * f + th * wear * .6)); } for (let i = 14; i >= 0; i--) c.lineTo(156 + i / 14 * 688, 300 + s * (gap / 2 + th)); c.closePath(); c.fillStyle = pat(c, 'cartilage'); c.fill(); c.restore(); }
    G.swarm(Math.round(14 * f), 3, 200, 288, 600, 24, (x, y) => G.dot(x, y, 4, '#e6f2f6', 2, .9)); G.glow(500, 300, 190, '#ff5a3a', .32 * f);
    if (G.lab) { G.label(500, 300, 'Cartilage thins, bone rubs and spurs grow', 500, 566, {}); G.title(p.title || 'Slow wear and tear: the cushioning wears away and the bone underneath reacts'); }
  };
  A.mech = (G, p) => {
    const f = M[p.m] || M.inflam; if (!p.lb) return f(G, p);   // p.lb: the case's own words for the picture's labels, in drawing order
    const o = G.label; let i = 0; G.label = (x, y, t, ...r) => o.call(G, x, y, p.lb[i++] || t, ...r);
    try { return f(G, p); } finally { G.label = o; }
  };

  // ---------------------------------------------------------------- where it shows up in the body
  // a figure with the organ or region involved glowing, and what it causes coming out of it one by one
  // (positions on the figure: x to the viewer's right is the patient's left)
  const ORG = [['brain', /brain|cerebr|stroke|mening|enceph|seizure|ammonia|confus/i, 0, -228, 26, 18, '#e8a0b0'], ['pituitary', /pituitar|sella|chiasm|prolactin|acromegal|sheehan|\badh\b|insipidus|siadh/i, 0, -222, 8, 6, '#ffd34a'],
    ['eye', /\beye|vision|optic|retina/i, 9, -232, 5, 4, '#9fd8ff'], ['neck', /neck|cervical|c[1-8]\b|thyroid|parathyroid|larynx|trachea|carotid/i, 0, -186, 12, 12, '#d8a070'],
    ['thyroid', /thyro|graves|hashimoto|goiter|parathyroid/i, 0, -180, 14, 7, '#c86a6a'], ['heart', /heart|cardi|coronary|arrhythm|\bmi\b|pericard|valve/i, 10, -122, 20, 18, '#c84040'],
    ['lungs', /lung|pulmon|pneum|pleur|respir|breath|asthma|copd|ards/i, 0, -128, 52, 34, '#d890a0'], ['liver', /liver|hepat|cirrho|bilirubin|jaund|ascites/i, -22, -78, 30, 16, '#8a3a30'],
    ['gallbladder', /gallbladder|biliar|bile|cholecyst|cholang|gallstone/i, -18, -66, 8, 6, '#6a9a30'], ['stomach', /stomach|gastric|ulcer|duoden|esophag|reflux|varice/i, 16, -78, 18, 12, '#d08070'],
    ['pancreas', /pancrea|islet|insulin|diabet|dka|hhs|glucose/i, 6, -64, 24, 6, '#e0b070'], ['adrenal', /adrenal|cortisol|addison|cushing|aldoster|pheo/i, 0, -60, 34, 5, '#e0c040'],
    ['kidneys', /kidney|renal|nephr|glomerul|tubul|aki|ckd|dialys|uremi|creatinine|potassium|sodium|acid/i, 0, -50, 34, 10, '#a04a40'], ['spleen', /spleen|splen/i, 28, -74, 10, 8, '#7a3a5a'],
    ['bowel', /bowel|intestin|colon|ileum|jejun|appendic|diverticul|crohn|colitis|rectum|anal|hernia|obstruct/i, 0, -30, 34, 22, '#d89a80'], ['bladder', /bladder|urin|ureter|urethra|prostat|cystitis/i, 0, -2, 12, 9, '#e0d060'],
    ['pelvis', /uterus|ovar|pregnan|placent|cervix|vagin|testi|scrot|pelvi|sacr|cauda|sacral/i, 0, 2, 30, 14, '#c070a0'], ['spine', /spine|spinal|cord|vertebr|lumbar|thoracic|disc|radicul|l[1-5]\b|t\d+\b|s1\b/i, 0, -90, 5, 80, '#e8e0c0'],
    ['shoulder', /shoulder|clavic|scapul|rotator|acromio|humeral head/i, -46, -160, 14, 12, '#e8e0c0'], ['arm', /humer|biceps|triceps|upper arm|deltoid|axill|brachial|radial nerve/i, -58, -118, 10, 30, '#e8e0c0'],
    ['elbow', /elbow|olecran|ulnar nerve|radial head/i, -62, -84, 10, 10, '#e8e0c0'], ['forearm', /forearm|radius|ulna|wrist|scaphoid|carpal|colles|hand|finger|thumb|metacarp|median/i, -70, -46, 10, 30, '#e8e0c0'],
    ['hip', /hip|femoral neck|acetab|trochant|pelvic fracture|groin/i, -22, 10, 14, 12, '#e8e0c0'], ['thigh', /femur|thigh|quadriceps|hamstring|sciatic/i, -22, 62, 12, 38, '#e8e0c0'],
    ['knee', /knee|patell|menisc|cruciate|\bacl\b|\bpcl\b|\bmcl\b|tibial plateau/i, -22, 108, 12, 12, '#e8e0c0'], ['leg', /tibia|fibula|shin|calf|achilles|ankle|foot|toe|heel|calcane|peroneal|compartment|dvt/i, -22, 170, 10, 46, '#e8e0c0'],
    ['skin', /skin|rash|burn|wound|cellulitis|derm/i, 30, -40, 10, 10, '#f0b090'], ['blood', /blood|anemia|platelet|clot|bleed|transfus|sepsis|leuk|lymph|myeloma|sickle|marrow/i, 34, -118, 8, 8, '#c8242c']];
  // the organ pictures that belong to the body places: [picture, center x, center y, width] at the size of the figure below
  const ORGART = {brain: 'brain', thyroid: 'thyroid', heart: 'heart', lungs: 'lungs', liver: 'liver', gallbladder: 'panc', stomach: 'stomach', pancreas: 'pancreas', adrenal: 'adrenal', kidneys: 'kidney', spleen: 'spleen', bowel: 'gut', pelvis: 'uterus', spine: 'spine', hip: 'femur', thigh: 'femur', shoulder: null};
  const ORGAT = {brain: [['brainfront', 0, -232, 34]], pituitary: [['brainfront', 0, -232, 34]], neck: [['thyroid', 0, -186, 17]], thyroid: [['thyroid', 0, -184, 20]], heart: [['heart', 6, -132, 34]], lungs: [['lungs', 0, -132, 88]], liver: [['liver', -15, -78, 58]], gallbladder: [['panc', 4, -58, 44]], stomach: [['stomach', 18, -72, 40]], pancreas: [['pancreas', 6, -60, 46]], adrenal: [['adrenal', 24, -54, 17], ['adrenal', -24, -52, 17, 1]], kidneys: [['kidney', 24, -52, 17], ['kidney', -24, -50, 17, 1]], spleen: [['spleen', 34, -78, 18]], bowel: [['gut', 0, -22, 60]], pelvis: [['uterus', 0, 18, 32]], spine: [['spine', 0, -60, 30]], hip: [['femur', -20, 56, 28]], thigh: [['femur', -20, 56, 28]]};
  A.body = (G, p) => { BG(G, '#141c26', '#05070b');
    const c = G.ctx, nar = (G.fk || 1) > 1.3, men = /testi|scrot|prostat|penis|priap/i.test((p.title || '') + (p.lines || []).join(' ')), hits = (p.where && p.where.length ? p.where : []).map(n => ORG.find(o => o[0] === n)).filter(Boolean).slice(0, 3), limbs = /elbow|forearm|hip|thigh|knee|leg/, far = hits.some(o => /thigh|knee|leg/.test(o[0])), big = !far && hits.length;
    // the trunk fills the height of the picture unless the leg is what matters
    const k = far ? (nar ? 1.05 : 1.12) : 1.72, X = nar ? 230 : 232, Y = far ? (nar ? 350 : 330) : 466, at = (x, y) => [X + x * k, Y + y * k], side = p.side === 'L' ? -1 : 1;
    c.save(); c.translate(X, Y); c.scale(k, k);
    const half = m => { const q = (cx, cy, x, y) => c.quadraticCurveTo(m * cx, cy, m * x, y), l = (x, y) => c.lineTo(m * x, y);
      l(9, -203); q(10, -192, 14, -188); q(40, -184, 50, -174); q(62, -166, 63, -146); q(66, -110, 70, -84); q(76, -50, 80, -22); q(84, -8, 84, 6); q(84, 20, 76, 24); q(70, 22, 69, 8); q(66, -4, 66, -20);
      q(60, -52, 56, -84); q(52, -110, 49, -128); q(46, -100, 42, -72); q(38, -46, 43, -14); q(50, 30, 44, 76); q(40, 110, 38, 122); q(42, 150, 36, 186); q(33, 208, 33, 220); q(40, 226, 42, 232); q(30, 238, 14, 234); q(12, 226, 14, 214);
      q(10, 180, 12, 150); q(14, 132, 11, 120); q(8, 80, 3, 34); l(0, 30); };
    const sh = () => { c.beginPath(); c.moveTo(0, -203); half(1); c.moveTo(0, -203); half(-1); c.moveTo(21, -226); c.ellipse(0, -226, 21, 25, 0, 0, TAU); };
    // glassy skin: bright at the rim, see-through in the middle
    const sg = c.createLinearGradient(-84, 0, 84, 0); for (const [u, a] of [[0, .62], [.2, .4], [.5, .24], [.8, .4], [1, .62]]) sg.addColorStop(u, `rgba(222,168,142,${a})`); sh(); c.fillStyle = sg; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,214,190,.35)'; c.lineWidth = 9; sh(); c.stroke(); c.strokeStyle = 'rgba(255,226,206,.4)'; c.lineWidth = 4; sh(); c.stroke();
    // ribs, collarbones and hip bones show faintly through
    c.strokeStyle = 'rgba(238,226,204,.32)'; c.lineCap = 'round'; for (const m of [-1, 1]) { c.lineWidth = 3; c.beginPath(); c.moveTo(m * 4, -174); c.quadraticCurveTo(m * 24, -182, m * 46, -172); c.stroke(); c.lineWidth = 2.4; for (let i = 0; i < 9; i++) { const y = -166 + i * 10.4, w = 30 + Math.sin(i / 9 * 2.6 + .5) * 12; c.beginPath(); c.moveTo(m * 5, y + 8); c.bezierCurveTo(m * w * .5, y + 14 + i, m * w, y + 8 + i, m * w, y + 1); c.stroke(); } c.lineWidth = 5; c.beginPath(); c.moveTo(m * 8, 6); c.bezierCurveTo(m * 14, -30, m * 40, -34, m * 39, -14); c.quadraticCurveTo(m * 30, 8, m * 14, 22); c.stroke(); } c.lineWidth = 5; c.beginPath(); c.moveTo(0, -168); c.lineTo(0, -104); c.stroke(); c.restore();
    c.strokeStyle = 'rgba(255,216,196,.75)'; c.lineWidth = 1.2; sh(); c.stroke(); c.restore();
    // every organ at its place, the sick one lit and in full color
    const names = hits.map(o => o[0]), put = (n, a, tint) => { const L = n === 'pelvis' && men ? [['testis', 0, 34, 14]] : ORGAT[n]; if (!L) return false; let ok = true; for (const [im, x, y, w, fl] of L) { const s = (n === 'hip' || n === 'thigh') ? side : 1, [px, py] = at(x * s, y); ok = G.art(im, px, py, w * k, {a, flip: !!fl !== (s < 0), tint}) !== false && ok; } return ok; };
    for (const n of ['spine', 'kidneys', 'lungs', 'spleen', 'liver', 'stomach', 'bowel', 'heart', 'brain']) if (!names.includes(n)) put(n, .42, ['#2a3442', .42]);
    const pos = o => { const L = ORGAT[o[0]], s = limbs.test(o[0]) || /shoulder|arm/.test(o[0]) ? side : 1; return L ? at(L[0][1] * s, L[0][2]) : at(o[2] * s, o[3]); };
    hits.forEach((o, j) => { const [x, y] = pos(o), pu = .5 + .5 * Math.sin(G.t * 3 + j), a = G.k(.2 + j * .3, 1 + j * .3); G.glow(x, y, (Math.max(o[4], o[5]) * k + 34) * (1 + .15 * pu), '#ff5a3a', .6 * a); if (!put(o[0], a)) { G.glow(x, y, 30 * k * .7, '#ff8a5a', .9 * a); c.save(); c.globalAlpha = a; c.strokeStyle = '#ffd0b0'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, (13 + 3 * pu) * k * .8, 0, TAU); c.stroke(); c.restore(); } });
    const [ox, oy] = hits.length ? pos(hits[0]) : at(0, -90);
    // the sick organ again, large
    const main = hits.length && (hits[0][0] === 'pelvis' && men ? 'testis' : ORGART[hits[0][0]]); if (main && !nar) { const a = G.k(.6, 1.6), im = {spine: 74, femur: 60, thyroid: 74, kidney: 96, adrenal: 100, testis: 100, uterus: 112}[main] || 152; c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,190,160,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(ox, oy); c.lineTo(490, 168); c.stroke(); c.beginPath(); c.arc(490, 168, 104, 0, TAU); const g = c.createRadialGradient(490, 150, 10, 490, 168, 104); g.addColorStop(0, '#33424f'); g.addColorStop(1, '#0d141b'); c.fillStyle = g; c.fill(); c.stroke(); c.restore(); G.art(main, 490, 168, im * (1 + .015 * Math.sin(G.t * 2)), {a}); }
    // what it causes, one by one
    const L = (p.lines || []).slice(0, nar ? 4 : 5), bx = nar ? 430 : main ? 615 : 500, bw = 978 - bx, B = stack(G, L.map(t => short(t, 420)), bw - 28, 16, nar ? 100 : 60, 592, 10);
    B.forEach((b, i) => { const a = G.k(1 + i * .9, 1.6 + i * .9), y = b.y, bh = b.bh;
      if (!main || nar) { c.save(); c.globalAlpha = a * .8; c.strokeStyle = '#ff8a6a'; c.lineWidth = 2; c.setLineDash([6, 6]); c.lineDashOffset = -G.t * 20; c.beginPath(); c.moveTo(ox, oy); c.lineTo(bx, y + bh / 2); c.stroke(); c.restore(); }
      c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(30,18,20,.92)'; c.strokeStyle = '#8a4a3a'; c.lineWidth = 2; c.beginPath(); c.roundRect ? c.roundRect(bx, y, bw, bh, 10) : c.rect(bx, y, bw, bh); c.fill(); c.stroke(); c.restore();
      drawLines(G, b.lines, bx + 14, b.ty, bw - 28, b.fs, '#ffe8dc', a, b.n); });
    if (G.lab) G.title(p.title || 'Where it shows up in the body, and what it causes');
  };
  const whereOf = t => { const out = []; for (const o of ORG) if (o[1].test(t) && !out.includes(o[0])) out.push(o[0]); return out; };

  // ---------------------------------------------------------------- what you find, and the tests
  A.findings = (G, p) => { BG(G, '#121a22', '#05080c');
    const fk = G.fk || 1, signs = (p.signs || []).slice(0, fk > 1.3 ? 4 : 5), labs = (p.labs || []).slice(0, fk > 1.3 ? 6 : 7);
    const lw = labs.length ? 520 : 940, B = stack(G, signs.map(t => short(t, 420)), lw - 72, 17, 64, 592, 12);
    B.forEach((b, i) => { const a = G.k(.3 + i * .6, .9 + i * .6), y = b.y, sh = b.bh;
      const c = G.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(20,40,52,.9)'; c.strokeStyle = '#3a6a80'; c.lineWidth = 2; c.beginPath(); c.roundRect ? c.roundRect(30, y, lw, sh, 10) : c.rect(30, y, lw, sh); c.fill(); c.stroke(); c.restore();
      G.dot(58, y + sh / 2, 10, '#7fd6e8', 8, a);
      drawLines(G, b.lines, 84, b.ty, lw - 72, b.fs, '#e6eef4', a, b.n); });
    if (labs.length) { const x = 580, c = G.ctx, val = ([, v, fl]) => short(String(v), 120) + (fl === 'hi' ? ' ↑' : fl === 'lo' ? ' ↓' : ''), base = fk > 1.3 ? 66 : 56;
      let H = labs.map(l => Math.max(base, labFit(G, 354, String(l[0]), val(l)).h + 18)), sum = H.reduce((q, h) => q + h, 0); if (sum > 480) { H = H.map(h => h * 480 / sum); sum = 480; }   // a row is as tall as its words
      c.save(); c.fillStyle = 'rgba(5,10,14,.9)'; c.strokeStyle = '#3a5566'; c.lineWidth = 2; c.fillRect(x, 60, 390, 52 + sum); c.strokeRect(x, 60, 390, 52 + sum); c.restore();
      G.text(x + 195, 84, 'Labs', {fs: 17, w: 800, col: '#9fd8e8'}); let y = 106;
      labs.forEach((l, i) => { const a = G.k(.6 + i * .4, 1.1 + i * .4), fl = l[2]; labRow(G, x + 18, y + H[i] / 2, 354, String(l[0]), val(l), fl === 'hi' ? '#ff8a7a' : fl === 'lo' ? '#7fb8ff' : '#e6eef4', a); y += H[i]; }); }
    if (G.lab) G.title(p.title || p.title || 'What you find at the bedside and in the blood', 2);
  };
  // Words wrapped into a box. The size is measured in the very font the words are then drawn in (same whole-pixel size): measured at a fractional size the
  // lines came out longer than the box on some computers, ran past its edge and were pushed left onto their dot. Each line also has a hard width limit.
  const wfont = (G, fs) => `600 ${Math.round(fs * (G.fk || 1) * (G.ts || 1))}px system-ui,sans-serif`;
  function wrapLines(G, s, w, fs) {
    const c = G.ctx; c.save(); c.font = wfont(G, fs); const lines = []; let ln = '';
    for (const wd of String(s).split(' ')) { const t = ln ? ln + ' ' + wd : wd; if (c.measureText(t).width > w && ln) { lines.push(ln); ln = wd; } else ln = t; } if (ln) lines.push(ln); c.restore(); return lines;
  }
  function drawLines(G, lines, x, y, w, fs, col, a, max = 3) {
    const c = G.ctx, lh = fs * 1.3 * (G.fk || 1); c.save(); c.font = wfont(G, fs); c.globalAlpha *= a ?? 1; c.fillStyle = col || '#e8eef5'; c.textBaseline = 'middle'; c.textAlign = 'left';
    lines.slice(0, max).forEach((l, i) => { if (i === max - 1 && lines.length > max) { while (l.includes(' ') && c.measureText(l + '…').width > w) l = l.slice(0, l.lastIndexOf(' ')); l = l.replace(/[ ,;:.]+$/, '') + '…'; } c.fillText(l, x, y + i * lh, w); });
    c.restore();
  }
  // One lab: the number with its unit is never cut (it used to read "6.5…"). The name takes the room that is left and goes onto two lines when it is long.
  // one result laid out: V its lines, f the letter size, vw how wide it is, h the height the row needs
  function labFit(G, w, n, v) {
    const c = G.ctx, k = (G.fk || 1) * (G.ts || 1); v = String(v).replace(/ ([↑↓])$/, '\u00a0$1'); c.save();
    c.font = `600 ${Math.round(15 * k)}px system-ui,sans-serif`; const nw = c.measureText(n).width, vm = Math.max(w * (n.length > 16 ? .56 : .64), Math.min(w - nw - 16, w * .82)), W = () => Math.max(...V.map(q => c.measureText(q).width));
    let f = Math.round(18 * k), V = [v]; const small = Math.max(12, Math.round(13 * k)); c.font = `800 ${f}px system-ui,sans-serif`;
    if (W() > vm) for (; ; f--) { c.font = `800 ${f}px system-ui,sans-serif`; V = ['']; for (const q of v.split(' ')) { const l = V[V.length - 1], t = l ? l + ' ' + q : q; if (l && c.measureText(t).width > vm) V.push(q); else V[V.length - 1] = t; } if (f <= small || V.length <= (f > 16 * k ? 1 : 2) && W() <= vm) break; }   // a long result gets a little smaller, then takes more lines
    const vw = Math.min(W(), vm); c.restore(); return {V, f, vw, vm, h: V.length * f * 1.12};
  }
  function labRow(G, x, y, w, n, v, col, a) {
    const c = G.ctx, k = (G.fk || 1) * (G.ts || 1), {V, f: vf, vw, vm} = labFit(G, w, n, v); c.save(); c.globalAlpha *= a ?? 1; c.textBaseline = 'middle';
    c.font = `800 ${vf}px system-ui,sans-serif`; c.textAlign = 'right'; c.fillStyle = col; V.forEach((q, i) => c.fillText(q, x + w, y + (i - (V.length - 1) / 2) * vf * 1.12, vm));
    // the name: up to three lines beside the result, its size going down until the longest word fits
    const room = w - vw - 14; let f = Math.round(15 * k), L; c.textAlign = 'left'; c.fillStyle = '#c8d4de';
    for (;; f--) { c.font = `600 ${f}px system-ui,sans-serif`; L = []; let ln = ''; for (const part of n.match(/[^ -]+[ -]*/g) || [n]) { if (ln && c.measureText((ln + part).trim()).width > room) { L.push(ln.trim()); ln = part; } else ln += part; } if (ln.trim()) L.push(ln.trim());
      if (f <= 11 || (L.length * f * 1.12 <= 62 && L.every(l => c.measureText(l).width <= room))) break; }
    L.forEach((l, i) => c.fillText(l, x, y + (i - (L.length - 1) / 2) * f * 1.12, room));
    c.restore();
  }
  function wrapText(G, s, x, y, w, fs, col, a, max = 3) { drawLines(G, wrapLines(G, s, w, fs), x, y, w, fs, col, a, max); }
  // A column of text boxes: each box is as tall as its own words and all of them fit the height there is. Only when they cannot all fit are the longest
  // ones cut to fewer lines (they used to be two lines each, whatever the text, so most sentences ended in "…").
  function stack(G, texts, w, fs, y0, y1, gap) {
    let L, lh, pad; const lay = () => { lh = fs * 1.3 * (G.fk || 1); pad = Math.round((10 + 3 * (G.fk || 1)) * (fs / 17)); L = texts.map(t => wrapLines(G, t, w, fs)); }; let cap = 9; lay();
    const tot = () => L.reduce((q, l) => q + Math.min(l.length, cap) * lh + 2 * pad, 0) + gap * (L.length - 1);
    while (fs * (G.fk || 1) > 14.5 && tot() > y1 - y0) { fs -= .5; lay(); }   // slightly smaller words first, so sentences are shown whole
    while (cap > 1 && tot() > y1 - y0) cap--;
    let y = y0; return L.map(l => { const n = Math.min(l.length, cap), bh = n * lh + 2 * pad, o = {y, bh, lines: l, n, fs, ty: y + pad + lh / 2}; y += bh + gap; return o; });
  }
  // the test that confirms it: a scanner, ultrasound, X-ray, tracing, scope or lab tube, picked from the test's words
  A.tests = (G, p) => { BG(G, '#101820', '#04070a');
    const kind = p.kind || 'lab', c = G.ctx, f = G.k(.3, 4);
    if (/^(ct|mri|us|xray)$/.test(kind)) { try { if (window.StepScan && window.StepScan.draw(G, p)) return; } catch (e) { console.warn('step scan', e); } }   // a real scan on a scanner screen (stepscan.js)
    // only when the real scan could not be loaded: the drawn picture of the same region
    const SC = window.WalkScan && /^(ct|mri|us|xray)$/.test(kind) ? (() => { try { return window.WalkScan.img(kind, p.reg || 'abd', p.fnd || '', p.part); } catch (e) { return null; } })() : null;
    if (SC) { // a monitor with the picture for this case's region and finding
      const ph = (G.fk || 1) > 1.2, S = ph ? 470 : 440, X0 = (W - S) / 2, Y0 = ph ? 84 : 96, k = S / 420;
      c.save(); c.fillStyle = '#0c1117'; c.strokeStyle = '#2b3a47'; c.lineWidth = 3; c.beginPath(); c.roundRect(X0 - 14, Y0 - 14, S + 28, S + 28, 12); c.fill(); c.stroke(); c.fillStyle = '#000'; c.fillRect(X0, Y0, S, S);
      c.beginPath(); c.rect(X0, Y0, S, kind === 'us' ? S : S * clamp(f * 1.25)); c.clip(); c.globalAlpha = kind === 'us' ? clamp(f * 2) : 1;
      if (kind === 'us') { const w = 1 + .004 * Math.sin(G.t * 5); c.drawImage(SC.cv, X0 - (w - 1) * S / 2, Y0, S * w, S * (2 - w)); c.globalAlpha = .05 + .04 * Math.sin(G.t * 31); c.fillStyle = '#fff'; c.fillRect(X0, Y0, S, S); }
      else c.drawImage(SC.cv, X0, Y0, S, S);
      c.restore();
      if (kind !== 'us' && f < .8) { c.fillStyle = 'rgba(95,208,255,.8)'; c.fillRect(X0, Y0 + S * clamp(f * 1.25) - 2, S, 3); }
      if (SC.col && f > .5) { const [a, b, r] = SC.col, pu = .5 + .5 * Math.sin(G.t * 7); c.save(); c.globalAlpha = .55 + .35 * pu; c.fillStyle = '#e8402a'; c.beginPath(); c.arc(X0 + a * k, Y0 + b * k, r * k * (.92 + .08 * pu), 0, TAU); c.fill(); c.restore(); }
      G.text(X0 + 8, Y0 + 20, SC.tag + (SC.view ? ' · ' + SC.view : kind === 'ct' || kind === 'mri' ? (p.reg === 'spine' && kind === 'mri' || p.reg === 'limb' ? ' · side view' : ' · slice seen from the feet') : ''), {fs: 13, al: 'left', col: '#9fd8e8'});
      if (!/side/.test(SC.view || '') && (kind === 'ct' || (kind === 'mri' && p.reg !== 'spine' && p.reg !== 'limb'))) { if (window.SCANMARK) { window.SCANMARK.letter(c, 'R', X0 + 16, Y0 + S / 2, ph ? 26 : 20); window.SCANMARK.letter(c, 'L', X0 + S - 16, Y0 + S / 2, ph ? 26 : 20); } else { G.text(X0 + 12, Y0 + S / 2, 'R', {fs: 15, w: 800, col: '#ffd34a', raw: 1}); G.text(X0 + S - 12, Y0 + S / 2, 'L', {fs: 15, w: 800, col: '#ffd34a', raw: 1}); } }
      const fx = X0 + SC.fx * k, fy = Y0 + SC.fy * k, a = G.k(2.6, 3.4);
      if (a > 0) { const SM = window.SCANMARK, ty0 = Y0 + S + (ph ? 6 : 26); if (SM) { if (SC.ol) SM.outline(c, SC.ol, x => X0 + x * k, y => Y0 + y * k, {a, lw: 2.4, off: -G.t * 10}); if (G.lab) { const e = SC.ol && SC.ol.length ? SM.edge(SC.ol, 210, 460) : null, tx = e ? X0 + e[0] * k : fx, ty = e ? Y0 + e[1] * k : fy, sx = X0 + S / 2 + (tx < X0 + S / 2 ? -1 : 1) * Math.min(120, Math.abs(tx - X0 - S / 2)); SM.arrow(c, sx, ty0, tx, ty, {a, lw: 3, head: 16}); } } else { c.save(); c.globalAlpha = a; c.strokeStyle = '#ffd34a'; c.lineWidth = 3; c.setLineDash([7, 5]); c.lineDashOffset = -G.t * 14; c.beginPath(); c.arc(fx, fy, 30 + 3 * Math.sin(G.t * 3), 0, TAU); c.stroke(); c.restore(); } }
      if (G.lab && a > 0) { const lx = X0 + S / 2, ly = Y0 + S + (ph ? 6 : 26); G.label(window.SCANMARK ? lx : fx, window.SCANMARK ? ly : fy, SC.lab, lx, ly, {}); }
    } else if (kind === 'ecg') { c.fillStyle = '#071008'; c.fillRect(60, 120, 880, 360); c.strokeStyle = 'rgba(255,80,80,.15)'; for (let x = 60; x < 940; x += 22) { c.beginPath(); c.moveTo(x, 120); c.lineTo(x, 480); c.stroke(); }
      G.wave(60, 300, 880 * f, 90, u => { const ph = (u * 6) % 1; return ph > .2 && ph < .24 ? 1 : ph > .24 && ph < .28 ? -.3 : ph > .4 && ph < .55 ? Math.sin((ph - .4) / .15 * Math.PI) * (p.peak ? .7 : .25) : 0; }, '#5fe08a', 3);
    } else if (kind === 'scope') { c.fillStyle = '#2a0a0e'; c.beginPath(); c.arc(500, 300, 250, 0, TAU); c.fill(); const g = c.createRadialGradient(500, 300, 20, 500, 300, 250); g.addColorStop(0, '#f0a0a0'); g.addColorStop(.6, '#c05a60'); g.addColorStop(1, '#3a0a10'); c.fillStyle = g; c.beginPath(); c.arc(500, 300, 245, 0, TAU); c.fill();
      c.fillStyle = '#1a0408'; c.beginPath(); c.ellipse(500 + 20 * Math.sin(G.t * .5), 300, 60 + 20 * f, 50, 0, 0, TAU); c.fill(); G.glow(560, 340, 40, '#ffffff', .4); if (G.lab) G.label(560, 340, 'Seen directly through the scope', 780, 560, {});
    } else if (kind === 'nerve') { c.fillStyle = '#060b10'; c.fillRect(60, 120, 880, 360); G.wave(80, 230, 840, 60, u => u > .15 && u < .3 ? Math.sin((u - .15) / .15 * TAU) : 0, '#5fd0ff', 3); G.wave(80, 380, 840, 60 * (1 - .6 * f), u => u > .15 + .15 * f && u < .3 + .15 * f ? Math.sin((u - .15 - .15 * f) / .15 * TAU) : 0, '#ffb04a', 3);
      if (G.lab) { G.text(120, 160, 'Normal nerve', {fs: 15, al: 'left', col: '#5fd0ff'}); G.text(120, 310, 'This patient: smaller and later', {fs: 15, al: 'left', col: '#ffb04a'}); }
    } else { // blood draw into tubes, then the analyzer reading out
      const cols = ['#c8242c', '#7a3fa0', '#2a7ac8', '#e0ac18', '#4f8f5a'], big = (G.fk || 1) > 1.3, sx = big ? 24 : 70, dx = big ? 70 : 92, tw = big ? 50 : 56, px = big ? 390 : 570, pw = big ? 590 : 380, rh = big ? 82 : 62, rows = (p.lines || ['Results coming']).slice(0, 4);   // on a phone the tubes move closer together and the results get the room
      const grad = (x, y, X, Y, L) => { const g = c.createLinearGradient(x, y, X, Y); L.forEach(([u, q]) => g.addColorStop(u, q)); return g; }, rk = sx + 5 * dx;
      // the bench, then the tubes in their rack: cap, glass, blood that settles into cells and serum
      c.fillStyle = '#22323f'; c.fillRect(0, 500, W, 100); c.fillStyle = 'rgba(190,220,240,.14)'; c.fillRect(0, 500, W, 4);
      c.fillStyle = grad(0, 300, 0, 340, [[0, '#5a6d7d'], [1, '#33434f']]); c.beginPath(); c.roundRect(sx - 14, 282, rk - sx + 8, 22, 6); c.fill();
      cols.forEach((col, i) => { const x = sx + i * dx, fill = clamp(f * 1.7 - i * .15), top = 118, bot = 484, y = bot - 262 * fill, sep = clamp(f * 2 - 1 - i * .1), tube = () => { c.beginPath(); c.moveTo(x, top + 50); c.lineTo(x, bot - tw / 2); c.arc(x + tw / 2, bot - tw / 2, tw / 2, Math.PI, 0, true); c.lineTo(x + tw, top + 50); c.closePath(); };
        tube(); c.fillStyle = 'rgba(205,228,242,.2)'; c.fill(); c.save(); tube(); c.clip(); c.fillStyle = grad(x, 0, x + tw, 0, [[0, '#5a0a10'], [.35, '#b01a22'], [1, '#5c0b11']]); c.fillRect(x, y, tw, bot - y); if (i !== 1 && sep > 0) { c.globalAlpha = sep; c.fillStyle = grad(x, 0, x + tw, 0, [[0, '#a8812a'], [.35, '#f0d27a'], [1, '#a37a24']]); c.fillRect(x, y, tw, 120 * sep); } c.globalAlpha = 1; c.fillStyle = 'rgba(244,247,250,.93)'; c.fillRect(x, 348, tw, 74); c.fillStyle = '#2a3440'; for (let j = 0; j < 9; j++) c.fillRect(x + 7 + j * (tw - 14) / 9, 358, j % 3 ? 2 : 4, 34); c.fillStyle = 'rgba(42,52,64,.6)'; c.fillRect(x + 7, 402, tw - 18, 5); c.restore();
        tube(); c.strokeStyle = 'rgba(225,240,250,.65)'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + 7, top + 58, 5, 210); c.fillStyle = grad(x - 5, 0, x + tw + 5, 0, [[0, G.mix(col, '#000000', .45)], [.35, G.mix(col, '#ffffff', .3)], [1, G.mix(col, '#000000', .4)]]); c.beginPath(); c.roundRect(x - 5, top, tw + 10, 58, 9); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let j = 1; j < 7; j++) { c.beginPath(); c.moveTo(x - 5 + j * (tw + 10) / 7, top + 14); c.lineTo(x - 5 + j * (tw + 10) / 7, top + 54); c.stroke(); } });
      c.fillStyle = grad(0, 300, 0, 340, [[0, '#7b8f9f'], [1, '#46586a']]); c.beginPath(); c.roundRect(sx - 14, 450, rk - sx + 8, 60, 8); c.fill();
      // the analyzer's screen
      const ph = rh * Math.max(3, rows.length) + 34; c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 20; c.fillStyle = grad(0, 100, 0, 100 + ph, [[0, '#4a5b69'], [1, '#24313c']]); c.beginPath(); c.roundRect(px, 118, pw, ph, 14); c.fill(); c.restore(); c.fillStyle = '#081116'; c.fillRect(px + 14, 132, pw - 28, ph - 28); c.fillStyle = 'rgba(120,220,170,.08)'; rows.forEach((l, i) => { if (i % 2 === 0) c.fillRect(px + 14, 136 + i * rh, pw - 28, rh); });
      rows.forEach((l, i) => G.text(px + 30, 136 + rh * (i + .5), short(l, 60), {fs: 17, w: 700, al: 'left', col: '#5fe08a', a: G.k(2 + i * .5, 2.6 + i * .5), box: [px + 24, 137 + i * rh, px + pw - 22, 135 + (i + 1) * rh]}));
    }
    if (G.lab) G.title(p.title || 'The test that confirms it');
  };

  // the tissue round the cell that is shown large: its neighbors, a little darker, and a small vessel with blood along the top or the bottom
  const near = (G, col, y0, r = 46) => { const c = G.ctx; tis(G, 0, 0, W, H, col, 9); c.fillStyle = 'rgba(16,8,14,.5)'; c.fillRect(0, 0, W, H); if (y0 == null) return; G.tube(0, W, y0, r, {wall: '#b5555f', lum: '#3a1218', wt: 10}); G.flow(22, 3, u => [u * W, y0 + Math.sin(u * 30) * r * .5], .08, (x, y, i) => G.rbc(x, y, 13, G.t + i)); };
  // ---------------------------------------------------------------- treatments that casewalk.js does not already draw
  function T_(k, f) { A['tx_' + k] = f; }
  T_('surgery', (G, p) => { BG(G, '#10262c', '#04090c');
    const f = G.k(.6, 7), c = G.ctx, open = Math.min(1, f * 2.4) * (1 - clamp(f * 2 - 1.05)), sew = clamp(f * 2 - .95), organ = p.organ && ORGART[p.organ];
    // green drapes round a window of skin
    c.fillStyle = '#1d6a6c'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(8,40,44,.5)'; c.lineWidth = 16; for (let i = 0; i < 15; i++) { c.beginPath(); c.moveTo(-40 + i * 84, 0); c.bezierCurveTo(20 + i * 74, 200, -60 + i * 84, 380, 10 + i * 76, 600); c.stroke(); } c.strokeStyle = 'rgba(160,220,214,.13)'; c.lineWidth = 7; for (let i = 0; i < 15; i++) { c.beginPath(); c.moveTo(-16 + i * 84, 0); c.bezierCurveTo(44 + i * 74, 200, -36 + i * 84, 380, 34 + i * 76, 600); c.stroke(); }
    c.save(); c.beginPath(); c.roundRect(110, 74, 780, 470, 36); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 22; c.fillStyle = '#d9a382'; c.fill(); c.shadowColor = 'transparent'; c.clip(); const sk = c.createRadialGradient(440, 220, 40, 500, 320, 480); sk.addColorStop(0, '#eec3a4'); sk.addColorStop(1, '#bd7f62'); c.fillStyle = sk; c.fillRect(100, 60, 800, 500); c.fillStyle = 'rgba(120,60,40,.2)'; for (let i = 0; i < 420; i++) { const x = 110 + (i * .61803 % 1) * 780, y = 74 + (i * .75487 % 1) * 470; c.fillRect(x, y, 2.2, 1.6); } c.fillStyle = 'rgba(190,96,30,.16)'; c.beginPath(); c.ellipse(500, 310, 350, 200, 0, 0, TAU); c.fill();
    const hole = (rx, ry) => { c.beginPath(); c.moveTo(500 - rx, 310); c.bezierCurveTo(500 - rx * .55, 310 - ry * 1.3, 500 + rx * .55, 310 - ry * 1.3, 500 + rx, 310); c.bezierCurveTo(500 + rx * .55, 310 + ry * 1.3, 500 - rx * .55, 310 + ry * 1.3, 500 - rx, 310); c.closePath(); };
    const len = 290 * Math.min(1, f * 5), gap = 160 * open; if (gap > 5) { for (const [k, col] of [[1.06, '#a8473e'], [1, '#f3ddc0'], [.96, '#e8bd62'], [.8, '#f4d88c'], [.74, '#efe2cf'], [.71, '#a63a34'], [.6, '#6e1d1e']]) { hole(len * (.86 + k * .14), gap * k); c.fillStyle = col; c.fill(); } hole(len * .945, gap * .6); c.save(); c.clip(); c.fillStyle = '#4a1216'; c.fillRect(180, 100, 640, 420); if (!(organ && G.art(organ, 500, 312, organ === 'spine' ? 190 : 330, {}))) tis(G, 190, 120, 620, 380, '#b85a54', 7); const sh = c.createLinearGradient(0, 310 - gap * .6, 0, 310 + gap * .6); sh.addColorStop(0, 'rgba(20,0,4,.7)'); sh.addColorStop(.3, 'rgba(20,0,4,0)'); c.fillStyle = sh; c.fillRect(180, 100, 640, 420); c.restore();
      c.globalAlpha = clamp((gap - 50) / 50); for (const s of [-1, 1]) { const y = 310 + s * gap * .78; c.fillStyle = steel(c, 440, y, 560, y); c.beginPath(); c.moveTo(456, y - s * 30); c.quadraticCurveTo(500, y - s * 44, 544, y - s * 30); c.lineTo(530, y + s * 26); c.lineTo(520, y + s * 240); c.lineTo(480, y + s * 240); c.lineTo(470, y + s * 26); c.closePath(); c.fill(); c.strokeStyle = 'rgba(40,50,60,.5)'; c.lineWidth = 2; c.stroke(); } c.globalAlpha = 1; }
    else { c.strokeStyle = '#8f2f2c'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(500 - len, 310); c.quadraticCurveTo(500, 306, 500 + len, 310); c.stroke(); }
    if (sew > 0) for (let i = 0; i < 13; i++) { const a = clamp(sew * 13 - i); if (a <= 0) break; const x = 224 + i * 46; c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(60,10,10,.35)'; c.lineWidth = 7; c.beginPath(); c.moveTo(x + 2, 288); c.lineTo(x + 6, 338); c.stroke(); c.strokeStyle = '#1e3f8f'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(x, 284); c.lineTo(x + 4, 336); c.stroke(); c.beginPath(); c.moveTo(x + 1, 292); c.lineTo(x - 9, 278); c.moveTo(x + 1, 292); c.lineTo(x + 12, 280); c.stroke(); c.fillStyle = '#16306e'; c.beginPath(); c.arc(x + 1, 292, 4, 0, TAU); c.fill(); c.fillStyle = '#7a2620'; for (const y of [284, 336]) { c.beginPath(); c.arc(x + (y > 300 ? 4 : 0), y, 2.4, 0, TAU); c.fill(); } c.restore(); }
    c.restore();
    // the instrument in use: scalpel first, then the needle holder
    const cut = f < .2, sx = cut ? 500 - 290 + 580 * Math.min(1, f * 5) : 224 + 46 * 13 * sew; if (cut || (sew > 0 && sew < 1)) { c.save(); c.translate(sx, 306); c.rotate(-.72); c.fillStyle = steel(c, 0, -9, 0, 9); if (cut) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(34, -20, 74, -11); c.lineTo(74, 7); c.lineTo(20, 6); c.closePath(); c.fill(); c.beginPath(); c.roundRect(72, -8, 330, 16, 6); c.fill(); c.fillStyle = 'rgba(40,50,60,.5)'; for (let i = 0; i < 12; i++) c.fillRect(110 + i * 9, -8, 3, 16); } else { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-6, 0); c.lineTo(66, s * 7); c.lineTo(340, s * 32); c.lineTo(340, s * 21); c.lineTo(66, 0); c.closePath(); c.fill(); } c.strokeStyle = '#dfe7ee'; c.lineWidth = 4; c.beginPath(); c.arc(-8, 14, 20, -1.7, 1.3); c.stroke(); } c.restore(); }
    if (G.lab) { if (gap > 60) G.label(350, 310 - gap * .72, 'Skin, fat and muscle held apart', 210, 130, {}); G.title(p.title || (p.n ? p.n + ': the surgeon opens, removes or repairs the problem, then closes' : 'Surgery: open, remove or repair, then close')); }
  });
  T_('scope', (G, p) => { BG(G, '#050608', '#010101');
    const f = G.k(.8, 6), c = G.ctx, br = Math.sin(G.t * .8) * 4; c.save(); c.beginPath(); c.roundRect(150, 6, 700, 588, 130); c.clip(); c.fillStyle = '#d97f78'; c.fillRect(0, 0, W, H);
    // the wet wall of a hollow organ: ring after ring of folds going away from the camera
    for (let i = 0; i < 9; i++) { const u = i / 9, R = 470 * Math.pow(1 - u, 1.35) + 40, x = 500 + 74 * u, y = 300 - 52 * u + br * u, n = 140, w = .045 + .03 * u; const ring = k => { c.beginPath(); for (let j = 0; j <= n; j++) { const a = j / n * TAU, q = R * k * (1 + w * Math.sin(a * 5 + i * 1.3) + .028 * Math.sin(a * 11 + i * 2.1 + G.t * .3)); c.lineTo(x + Math.cos(a) * q * 1.12, y + Math.sin(a) * q); } c.closePath(); }; ring(1); const g = c.createRadialGradient(x, y, R * .55, x, y, R * 1.12); g.addColorStop(0, G.mix('#7c2a2c', '#1d0508', u)); g.addColorStop(.72, G.mix('#cf736b', '#5e1a1e', u)); g.addColorStop(.93, G.mix('#f3b2a4', '#a24a48', u)); g.addColorStop(1, G.mix('#e08e84', '#7c2e30', u)); c.fillStyle = g; c.fill(); }
    c.lineCap = 'round'; const vein = (x, y, a, L, w, d) => { if (d > 4) return; const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; c.strokeStyle = `rgba(150,28,36,${.42 - d * .07})`; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + x2) / 2 + 6, (y + y2) / 2 - 7, x2, y2); c.stroke(); vein(x2, y2, a - .45 + d * .12, L * .72, w * .66, d + 1); vein(x2, y2, a + .5 - d * .1, L * .66, w * .6, d + 1); }; vein(180, 120, .5, 90, 4.5, 0); vein(230, 520, -.6, 80, 4, 0); vein(800, 90, 2.5, 80, 4, 0); vein(560, 580, -1.9, 60, 3.4, 0);
    // the sore: raised rim, yellow floor, a vessel in it
    const ux = 340, uy = 380; G.blobPath(ux, uy, 128, 88, 4, .1); c.fillStyle = '#ee9d90'; c.fill(); G.blobPath(ux + 4, uy + 4, 102, 66, 4, .12); let g = c.createRadialGradient(ux, uy, 6, ux, uy, 100); g.addColorStop(0, '#f1e3b4'); g.addColorStop(.62, '#dcb884'); g.addColorStop(1, '#8c2a28'); c.fillStyle = g; c.fill(); for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? 'rgba(255,248,214,.55)' : 'rgba(150,90,50,.35)'; c.beginPath(); c.arc(ux + Math.cos(i * 2.4) * 11 * Math.sqrt(i) * 1.3, uy + Math.sin(i * 2.4) * 8 * Math.sqrt(i), 3 + i % 4, 0, TAU); c.fill(); } G.dot(ux + 14, uy - 2, 13, '#a5161e');
    const bl = 1 - clamp(f * 2.2); if (bl > .03) { G.flow(26, 2, u => [ux + 14 + u * 120 + Math.sin(u * 12) * 8, uy - u * 170 + u * u * 330], .9, (x, y, i) => G.dot(x, y, 4 + i % 4, '#c4141f', 0, bl)); c.fillStyle = `rgba(150,10,20,${.55 * bl})`; c.beginPath(); c.ellipse(ux + 70, uy + 110, 120, 34, .15, 0, TAU); c.fill(); }
    for (let i = 0; i < 3; i++) { const a = clamp(f * 4 - 1.5 - i * .8); if (a <= 0) continue; c.save(); c.translate(ux - 12 + i * 26, uy - 4 - 60 * (1 - a)); c.rotate(-.35 + i * .3); c.globalAlpha = a; c.fillStyle = steel(c, -8, 0, 10, 0); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2, -34); c.lineTo(s * 9, -30); c.lineTo(s * 8, 8); c.lineTo(s * 1, 18); c.lineTo(s * 2, 4); c.closePath(); c.fill(); } c.fillRect(-6, -46, 12, 18); c.restore(); }
    // the tool coming out of the scope at the lower right
    const go = 1 - .3 * clamp(f * 4 - 3.4) - .5 * (1 - clamp(f * 3)), tx = 700 + (ux + 34 - 700) * go, ty = 640 + (uy - 22 - 640) * go; c.lineWidth = 30; c.strokeStyle = '#2c6fa8'; c.beginPath(); c.moveTo(770, 640); c.lineTo(tx + 60, ty + 40); c.stroke(); c.lineWidth = 9; c.strokeStyle = 'rgba(200,230,255,.55)'; c.beginPath(); c.moveTo(762, 634); c.lineTo(tx + 56, ty + 32); c.stroke(); c.strokeStyle = '#c6d0d8'; c.lineWidth = 15; c.beginPath(); c.moveTo(tx + 56, ty + 37); c.lineTo(tx + 8, ty + 6); c.stroke();
    // wet reflections
    c.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y, a, r] of [[250, 210, .8, 26], [640, 190, -.4, 18], [720, 420, 1.1, 30], [470, 500, .1, 24], [420, 150, .3, 14], [250, 330, 1.2, 12]]) { c.save(); c.translate(x + br, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, r, r * .24, 0, 0, TAU); c.fill(); c.restore(); } c.restore();
    if (G.lab) G.title(p.title || 'Through the scope: the bleeding point is injected, clipped or burned, or the blockage removed, with no cut in the skin');
  });
  T_('analgesia', (G, p) => { BG(G, '#131820', '#05070a');
    const f = G.k(.8, 6), c = G.ctx, dim = 1 - .88 * f; G.skin(330, 270, {hair: 0}); G.glow(170, 430, 170, '#ff3a1a', .75 * (.45 + .55 * dim)); G.art('brain', 850, 170, 250, {});
    // a pain fiber from the sore spot to the brain, its insulation cut open
    const pts = [[170, 440], [250, 330], [420, 250], [610, 258], [735, 225], [800, 190]], node = []; for (let i = 0; i <= 90; i++) node.push(G.along(pts, i / 90)); for (let k = 0; k < 14; k++) for (let i = 1; i < 90; i++) node[i] = [(node[i - 1][0] + node[i][0] + node[i + 1][0]) / 3, (node[i - 1][1] + node[i][1] + node[i + 1][1]) / 3];
    const line = (a, b) => { c.beginPath(); for (let i = a; i <= b; i++) c.lineTo(...node[i]); }; c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, col] of [[20, '#8a7440'], [15, '#f2d98c'], [6, '#fff4c8']]) { line(0, 90); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } for (let s = 0; s < 8; s++) { for (const [w, col] of [[50, '#8d7f58'], [45, '#e9dcb0'], [34, '#f6edcd']]) { line(4 + s * 11, 11 + s * 11); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } for (const [w, col] of [[22, '#c8b06a'], [15, '#f4dc90']]) { line(4 + s * 11, 11 + s * 11); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } const m = node[8 + s * 11]; c.fillStyle = '#6a4a92'; c.beginPath(); c.ellipse(m[0] - 4, m[1] - 19, 9, 4, Math.atan2(node[9 + s * 11][1] - m[1], node[9 + s * 11][0] - m[0]), 0, TAU); c.fill(); }
    G.flow(7, 2, u => { const q = node[Math.min(89, Math.floor(u * 90))]; return q; }, .28, (x, y, i, u) => { const a = u > .52 ? dim : 1; G.glow(x, y, 34, '#ff6a2a', .8 * a); G.dot(x, y, 9, '#ffd08a', 10, a); }); G.glow(850, 160, 130, '#ff5a2a', .5 * dim);
    for (let i = 0; i < 11 * f; i++) { const a = i * 2.4, q = node[Math.min(88, 44 + i)]; G.mol(q[0] + Math.sin(a) * 8 + Math.sin(G.t + i) * 5, q[1] + (i % 2 ? 1 : -1) * (36 + i % 3 * 12) + Math.cos(G.t * .8 + i) * 5, 12, '#5fe0a0', a + G.t * .3); }
    G.bar(56, 60, 32, 180, .92 - .68 * f, '#ff6a3a', 'Pain'); if (G.lab) { G.label(170, 440, 'Where it hurts', 200, 560, {}); G.label(node[49][0], node[49][1] - 40, 'The drug quiets the signal here', 420, 130, {}); G.title(p.title || 'Pain relief: the drug quiets the pain signals on their way to the brain, so the patient can move and breathe'); }
  });
  // receptors on a big cell seen from outside; on = how many have caught something
  const spots = (G, x, y, rx, ry, n, a0, st, fn) => { for (let i = 0; i < n; i++) { const a = a0 + i * st, px = x + Math.cos(a) * (rx + 2), py = y + Math.sin(a) * (ry + 2); fn(i, px, py, Math.atan2(Math.sin(a) / ry, Math.cos(a) / rx)); } };
  T_('hormone', (G, p) => { BG(G, '#17161f', '#06060a');
    const f = G.k(.8, 6); G.tube(0, W, 92, 44, {wall: '#b5555f', lum: '#3a1218', wt: 11}); G.flow(20, 2, u => [u * W, 92 + Math.sin(u * 30) * 24], .08, (x, y, i) => G.rbc(x, y, 13, i)); G.flow(12, 6, u => [u * W, 92 + Math.cos(u * 22) * 26], .08, (x, y, i) => G.mol(x, y, 10, '#ffd34a', i)); G.cell(520, 400, 400, 200, {fill: '#a0a8c8', edge: '#4a5a7a', org: 6, seed: 4, wob: .03});
    G.flow(9, 5, u => [180 + (u * 37 % 1) * 640, 150 + u * 66], .25, (x, y, i) => G.mol(x, y, 10, '#ffd34a', i)); spots(G, 520, 400, 400, 200, 7, -2.62, .35, (i, x, y, a) => G.recep(x, y, a, clamp(f * 8 - i), '#8fa8e8', f * 8 > i ? '#ffd34a' : null)); for (let i = 0; i < 7; i++) if (f * 8 > i + 1) { const u = (G.t * .3 + i * .19) % 1, a = -2.62 + i * .35; G.dot(520 + Math.cos(a) * 372 * (1 - u * .72), 400 + Math.sin(a) * 178 * (1 - u * .72), 6, '#5fe08a', 6, 1 - u * .5); }
    if (G.lab) { G.label(520 + Math.cos(-.52) * 402, 400 + Math.sin(-.52) * 202, 'Bound receptor: the cell gets its order', 800, 560, {}); G.title(p.title || ((p.n || 'The hormone') + ': it binds the receptors again and the cells get their signal back')); }
  });
  T_('block', (G, p) => { BG(G, '#17161f', '#06060a');
    const f = G.k(.8, 6); G.cell(520, 400, 410, 205, {fill: '#c8a090', edge: '#7a4a3a', org: 6, seed: 4, wob: .03});
    G.flow(16, 3, u => [40 + (u * 53 % 1) * 900, 40 + u * 150], .16, (x, y, i) => G.mol(x, y, 11, '#ff9a3a', i)); spots(G, 520, 400, 410, 205, 7, -2.62, .35, (i, x, y, a) => { const b = clamp(f * 8 - i); G.recep(x, y, a, 1 - b, '#c89ae0', b > .5 ? '#40e0ff' : '#ff9a3a'); if (b < .5) { const u = (G.t * .5 + i * .19) % 1, q = -2.62 + i * .35; G.dot(520 + Math.cos(q) * 380 * (1 - u * .7), 400 + Math.sin(q) * 184 * (1 - u * .7), 6, '#ff7a3a', 8, 1 - u * .5); } else if (b < 1.01) G.mol(x + Math.cos(a) * 46 + Math.sin(G.t * 2 + i) * 8, y + Math.sin(a) * 46 - 6 * Math.cos(G.t * 1.6 + i), 10, '#ff9a3a', i); });
    G.flow(Math.round(10 * f), 8, u => [30 + (u * 31 % 1) * 940, 30 + u * 150], .14, (x, y, i) => G.mol(x, y, 11, '#40e0ff', i)); G.bar(930, 380, 32, 170, .9 - .62 * f, '#ff7a3a', 'Effect');
    if (G.lab) { G.label(520 + Math.cos(-1.57) * 410, 174, 'The drug sits in the pocket, so the signal cannot', 250, 566, {}); G.title(p.title || ((p.n || 'The drug') + ' blocks the overactive signal at its receptor or source')); }
  });
  T_('dialysis', (G, p) => { BG(G, '#0e2230', '#04090d');
    const f = G.k(.6, 6), c = G.ctx, y0 = 300, r = 104; // one hollow fiber of the filter, cut lengthwise, with rinsing fluid running the other way around it
    const wg = c.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, '#1b4a66'); wg.addColorStop(.5, '#2f7396'); wg.addColorStop(1, '#1b4a66'); c.fillStyle = wg; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(190,230,250,.2)'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { const y = i < 13 ? 12 + i * 13 : 432 + (i - 13) * 13, x = W - ((G.t * 90 + i * 137) % (W + 240)); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 60, y - 6, x + 120, y + 6, x + 180, y); c.stroke(); }
    c.fillStyle = '#5c1018'; c.fillRect(0, y0 - r, W, 2 * r); const lg = c.createLinearGradient(0, y0 - r, 0, y0 + r); lg.addColorStop(0, 'rgba(10,0,2,.55)'); lg.addColorStop(.5, 'rgba(190,40,40,.3)'); lg.addColorStop(1, 'rgba(10,0,2,.55)'); c.fillStyle = lg; c.fillRect(0, y0 - r, W, 2 * r);
    G.flow(46, 2, u => [u * W, y0 + Math.sin(u * 30 + 1) * r * .62], .09, (x, y, i) => G.rbc(x, y + (i % 5 - 2) * 9, 15, i)); G.flow(Math.round(26 * (1 - .75 * f)) + 3, 4, u => [u * W, y0 + Math.cos(u * 21) * 78], .09, (x, y, i) => i % 3 ? G.dot(x, y, 6, '#ffd34a', 4) : G.ion(x, y, 'K', '#b07aff', 9));
    for (const s of [-1, 1]) { const y = y0 + s * (r + 20); c.fillStyle = '#e8edf0'; c.fillRect(0, y - 21, W, 42); c.fillStyle = 'rgba(120,140,156,.55)'; for (let i = 0; i < 190; i++) { const x = (i * .61803 % 1) * W, v = (i * .75487 % 1) * 38 - 19, k = 1 + (v * s + 19) / 13; c.beginPath(); c.ellipse(x, y + v, 1.6 * k, 1.3 * k, i, 0, TAU); c.fill(); } for (let i = 0; i < 24; i++) { c.fillStyle = '#5c8fae'; c.beginPath(); c.roundRect(20 + i * 42, y - 21, 7, 42, 3); c.fill(); } c.fillStyle = s < 0 ? 'rgba(255,255,255,.6)' : 'rgba(20,40,56,.25)'; c.fillRect(0, y - 21, W, 4); }
    G.flow(34, 6, u => { const s = u * 97 % 1 > .5 ? 1 : -1, k = Math.floor(u * 71 % 23); return [23 + k * 42 - u * 40, y0 + s * (84 + u * 170)]; }, .22, (x, y, i, u) => i % 3 ? G.dot(x, y, 6, '#ffd34a', 5, 1 - u * .6) : G.ion(x, y, 'K', '#b07aff', 9, 1 - u * .6));
    if (G.lab) { G.text(120, y0, 'Blood', {fs: 18, w: 700, col: '#ffd0c8'}); G.text(880, 60, 'Rinsing fluid', {fs: 18, w: 700, col: '#d2f0ff'}); G.label(527, y0 + r + 20, 'Membrane: wastes, potassium, acid and water cross out', 500, 560, {}); G.title(p.title || 'Dialysis: blood runs past a membrane and the waste and extra fluid the kidneys cannot clear are drawn off'); }
  });
  T_('oxygen', (G, p) => { BG(G, '#1c1a22', '#08070a');
    const f = G.k(.6, 5); G.art('lungs', 170, 200, 250, {tint: ['#4a5aa0', .4 * (1 - f)]}); G.sacs(620, 300, 270, {v: .55 + .45 * f, ox: .35 + .65 * f, rr: 16, amp: .05});
    G.swarm(Math.round(8 + 34 * f), 3, 390, 90, 460, 420, (x, y) => G.ion(x, y, 'O₂', '#8fe0ff', 10), 9); G.flow(10, 7, u => [170 + u * 250, 60 + u * 130 + Math.sin(u * 8) * 12], .3, (x, y) => G.ion(x, y, 'O₂', '#8fe0ff', 10, f));
    if (G.lab) { G.label(620 - 270 * .78 - 124, 300 - 270 * .42, 'Red cells turn bright as they load', 190, 420, {}); G.label(620, 300, 'Air sac', 890, 90, {}); G.title(p.title || 'Oxygen: more oxygen in the air sacs, so the red cells leave the lungs fully loaded'); }
  });
  T_('drain', (G, p) => { BG(G, '#161a1e', '#06080a');
    const f = G.k(.8, 6), c = G.ctx, col = p.col || '#d8c25a'; G.skin(96, 300); tis(G, 0, 392, W, 208, '#9a5a52', 6); c.fillStyle = 'rgba(30,4,8,.35)'; c.fillRect(0, 392, W, 10);
    const rx = 270 * (1 - .68 * f) + 16, ry = 96 * (1 - .78 * f) + 10, cy = 492; G.blobPath(470, cy, rx + 14, ry + 14, 5, .06); c.fillStyle = '#d99a8c'; c.fill(); G.blobPath(470, cy, rx, ry, 5, .06); const g = c.createRadialGradient(420, cy - 30, 8, 470, cy, rx); g.addColorStop(0, G.mix(col, '#ffffff', .45)); g.addColorStop(.7, col); g.addColorStop(1, G.mix(col, '#402008', .45)); c.fillStyle = g; c.fill(); c.save(); c.clip(); G.swarm(18, 5, 470 - rx, cy - ry, rx * 2, ry * 2, (x, y, i) => G.dot(x, y, 3 + i % 4, G.mix(col, i % 2 ? '#ffffff' : '#7a5020', .4), 0, .7)); c.restore();
    const a = Math.atan2(cy - 20, -330), L = Math.hypot(330, cy - 20) * G.k(.2, 1.4); c.save(); c.translate(800, -8); c.rotate(a); c.fillStyle = 'rgba(40,0,0,.3)'; c.fillRect(0, 12, L, 7); const tg = c.createLinearGradient(0, -13, 0, 13); tg.addColorStop(0, '#ffffff'); tg.addColorStop(.4, 'rgba(226,240,248,.8)'); tg.addColorStop(1, '#8fa6b6'); c.fillStyle = tg; c.beginPath(); c.roundRect(0, -13, L, 26, 10); c.fill(); c.fillStyle = G.rgba(col, .85); c.fillRect(0, -6, L - 8, 12); c.fillStyle = '#4a5a66'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(L - 18 - i * 22, i % 2 ? 7 : -7, 6, 3, 0, 0, TAU); c.fill(); } c.restore();
    G.flow(16, 4, u => [470 + u * 330, cy - 20 - u * (cy - 12)], .28, (x, y) => G.dot(x, y, 5, G.mix(col, '#ffffff', .5), 0, .9));
    if (G.lab) { G.label(470 - rx * .5, cy + 6, 'The collection empties', 150, 566, {}); G.text(120, 72, 'Skin', {fs: 16, w: 700, col: '#ffe0cc'}); G.title(p.title || 'A needle or tube drains the collection: pressure falls and the tissue recovers'); }
  });
  T_('acid', (G, p) => { BG(G, '#2a2016', '#0c0805');
    const f = G.k(.8, 6), c = G.ctx, on = 1 - f; c.fillStyle = G.mix('#4a3a24', '#c8882a', on * .75); c.fillRect(700, 0, 300, H); tis(G, 0, 0, 740, H, '#d49a94', 9); G.cell(350, 310, 350, 250, {fill: '#dba6a0', edge: '#7a4a4a', org: 6, seed: 2, wob: .025, nx: -.28, mito: '#b8562e'});
    // the acid-making canals open on the stomach side and are lined with pumps
    for (let k = 0; k < 3; k++) { const y = 200 + k * 110; c.strokeStyle = '#8a4a4a'; c.lineWidth = 62; c.lineCap = 'round'; c.beginPath(); c.moveTo(780, y); c.bezierCurveTo(640, y + 6, 560, y - 22, 470, y + 8); c.stroke(); c.strokeStyle = G.mix('#4a3a24', '#c8882a', on * .75); c.lineWidth = 46; c.stroke(); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = 490 + i * 36, u = clamp(f * 1.5 - (i + k * 2) * .06), yy = y + s * 26 + Math.sin(i) * 3; c.save(); c.translate(x, yy); c.fillStyle = G.mix('#ff8a3a', '#6a7a8a', u); c.strokeStyle = 'rgba(40,16,10,.6)'; c.lineWidth = 1.4; for (const q of [-5, 5]) { c.beginPath(); c.ellipse(q, 0, 6, 12, q * .03, 0, TAU); c.fill(); c.stroke(); } if (u > .7) G.mol(0, -s * 14, 8, '#40e0ff', i); c.restore(); } }
    G.flow(Math.round(34 * on) + 2, 3, u => { const k = Math.floor(u * 57 % 3); return [500 + u * 480, 200 + k * 110 + Math.sin(u * 14 + k) * (8 + 60 * Math.max(0, u - .5))]; }, .16, (x, y) => G.ion(x, y, 'H⁺', '#ff6a5a', 10)); if (G.lab) { G.label(526, 226, 'Acid pumps switched off one by one', 330, 566, {}); G.text(880, 560, 'Stomach', {fs: 18, w: 700, col: '#ffe9b0'}); G.title(p.title || 'Proton pump inhibitor: switches off the acid pumps, so the ulcer or inflamed lining can heal and the clot stays put'); }
  });
  T_('immune', (G, p) => { BG(G, '#1c1620', '#07060a');
    const f = G.k(.8, 6.5), c = G.ctx; G.cell(500, 410, 340, 178, {fill: G.mix('#a07078', '#d89a92', f), edge: '#6a3a4a', seed: 6, wob: .03});
    const Y = (x, y, a, al, cap) => { c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(a); for (const [w, col] of [[11, '#7a5a12'], [7.5, '#ffd34a']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, -8); c.moveTo(0, -8); c.lineTo(-13, 11); c.moveTo(0, -8); c.lineTo(13, 11); c.stroke(); } for (const q of [-1, 1]) G.dot(q * 14, 14, 5.5, '#ff9a5a'); if (cap) G.mol(0, 24, 13, '#40e0ff', 0); c.restore(); };
    for (let i = 0; i < 13; i++) { const a = -2.95 + i * .232, off = clamp(f * 1.6 - i * .05), x = 500 + Math.cos(a) * (358 + 110 * off), y = 410 + Math.sin(a) * (196 + 130 * off); Y(x + Math.sin(G.t + i) * 5 * off, y, a + Math.PI / 2 + off * Math.sin(i * 3) * 1.4, 1 - .78 * off, off > .25); }
    for (let i = 0; i < 4; i++) { const s = i < 2 ? -1 : 1, u = clamp(f * 1.4 - i * .12), x = 500 + s * (330 + 40 * (i % 2)) + s * 190 * u, y = 190 + (i % 2) * 210 - 60 * u; G.wbc(x + Math.sin(G.t * .7 + i) * 6, y, 58, 1 - .55 * u); if (u < .6) for (let k = 0; k < 6; k++) G.dot(x - s * (62 + k * 9), y + 20 + Math.sin(k * 2 + G.t * 3) * 12, 4, '#ff7a4a', 5, 1 - u); }
    if (G.lab) { G.label(500, 214 - 60 * f, f > .4 ? 'Antibodies let go and are cleared' : 'Antibodies on the body’s own cell', 500, 92, {}); G.title(p.title || 'Calming or clearing the immune attack: the harmful antibodies and immune cells are removed, blocked or turned down'); }
  });
  T_('reverse', (G, p) => { BG(G, '#16161c', '#06060a');
    const f = G.k(.8, 6), c = G.ctx; near(G, '#94707c', 120, 112); G.cell(500, 640, 660, 250, {fill: '#c79a92', edge: '#7a4a4a', seed: 3, wob: .012, ny: .1}); G.flow(16, 2, u => [u * W, 110 + Math.sin(u * 22) * 50], .06, (x, y, i) => G.rbc(x, y, 18, i, '#c8242c', .75));
    spots(G, 500, 640, 660, 250, 9, -2.42, .212, (i, x, y, a) => { const off = clamp(f * 1.9 - .1 - i * .09); G.recep(x, y, a, 1 - clamp(off * 3), '#8fa8e8', off < .08 ? '#ff6a5a' : null); if (off < .08) return; const px = x + Math.cos(a) * (30 + 190 * off) + 46 * off * Math.sin(i * 2 + G.t * .6), py = y + Math.sin(a) * (30 + 190 * off); c.save(); c.translate(px, py); c.rotate(i + G.t * .2); const cl = clamp(off * 3 - .5); c.globalAlpha = 1; G.mol(0, 0, 12, G.mix('#ff6a5a', '#8a96a4', cl)); if (cl > 0) { c.globalAlpha = cl; for (const [w, col] of [[17, '#0f6f86'], [11, '#48dcf4']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 29 + 14 * (1 - cl), .5, TAU - .5); c.stroke(); } } c.restore(); });
    if (G.lab) { G.label(500, 372, 'Receptor free again', 200, 300, {a: G.k(4, 5)}); G.title(p.title || ((p.n || 'The antidote') + ' binds or reverses the drug so its effect wears off')); }
  });
  T_('relax', (G, p) => { const nm = (p.drug || '') + ' ' + (p.n || '') + ' ' + (p.title || ''), kind = /bronch|albuterol|ipratrop|tiotrop|\bla[bm]a\b|airway/i.test(nm) ? 'air' : /baclofen|tizanidine|botulinum|dantrolene|cyclobenz|spastic|spasm(?! ease)|muscle relax/i.test(nm) ? 'mus' : /tamsulosin|ureter|stone/i.test(nm) ? 'ure' : 'ves'; BG(G, '#1a1418', '#08060a');
    const f = G.k(1, 5.5), c = G.ctx;
    if (kind === 'air') { tis(G, 0, 0, W, H, '#8a5a5c', 5); const rl = G.airway(500, 310, 236, 1 - f, {sw: .6 * (1 - f * .6), mu: .45}); G.flow(12, 3, u => [500 + Math.cos(u * 40) * rl * .5 * u, 310 + Math.sin(u * 40) * rl * .5 * u], .3, (x, y) => G.dot(x, y, 5, '#bfe8ff', 5, .8)); for (let i = 0; i < 10 * f; i++) G.mol(500 + Math.cos(i * .63) * 262, 310 + Math.sin(i * .63) * 262, 12, '#ffd34a', i); }
    else if (kind === 'mus') { const sq = (1 - f) * (.7 + .3 * Math.sin(G.t * 9)), h = 150 + 60 * sq, L = 330 - 70 * sq; c.fillStyle = '#ece3cd'; c.beginPath(); c.moveTo(0, 290); c.quadraticCurveTo(500 - L, 296, 500 - L + 40, 230); c.lineTo(500 - L + 40, 390); c.quadraticCurveTo(500 - L, 322, 0, 328); c.fill(); c.beginPath(); c.moveTo(W, 290); c.quadraticCurveTo(500 + L, 296, 500 + L - 40, 230); c.lineTo(500 + L - 40, 390); c.quadraticCurveTo(500 + L, 322, W, 328); c.fill(); c.save(); c.beginPath(); c.moveTo(500 - L - 30, 309); c.bezierCurveTo(500 - L * .6, 309 - h * 1.35, 500 + L * .6, 309 - h * 1.35, 500 + L + 30, 309); c.bezierCurveTo(500 + L * .6, 309 + h * 1.35, 500 - L * .6, 309 + h * 1.35, 500 - L - 30, 309); c.save(); c.clip(); c.translate(500, 309); c.scale(L / 330, h / 150); c.translate(-500, -309); c.fillStyle = pat(c, 'muscle'); c.fillRect(0, 0, W, H); c.fillStyle = shadeV(c, 120, 500); c.fillRect(0, 0, W, H); c.restore(); c.restore(); c.strokeStyle = '#f2d98c'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(500, 30); c.quadraticCurveTo(520, 110, 500, 175); c.stroke(); c.lineWidth = 7; for (const q of [-120, -50, 40, 120]) { c.beginPath(); c.moveTo(500, 170); c.quadraticCurveTo(500 + q * .5, 180, 500 + q, 236); c.stroke(); } G.flow(6, 3, u => [506, 30 + u * 160], .8, (x, y) => G.dot(x, y, 8, '#ff7a3a', 10, 1 - f * .9)); for (let i = 0; i < 8 * f; i++) G.mol(440 + i * 18, 110 + (i % 3) * 26, 12, '#40e0ff', i); if (G.lab) G.label(500 + 150, 270, f > .5 ? 'The muscle lets go' : 'Tight, overexcited muscle', 760, 540, {}); }
    else if (kind === 'ure') { tis(G, 0, 0, W, H, '#c79a6a', 5); const r = 34 + 40 * f, sx = 220 + 560 * f; G.tube(0, W, 310, r, {wall: '#cf8a80', lum: '#e0c46a', wt: 46}); c.save(); c.translate(sx, 310); c.fillStyle = '#a8824a'; G.blobPath(0, 0, 50, 38, 3, .16); c.fill(); c.strokeStyle = '#5e4420'; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 26; i++) G.dot(Math.cos(i * 2.4) * 8 * Math.sqrt(i), Math.sin(i * 2.4) * 6 * Math.sqrt(i), 5, i % 2 ? '#d8b878' : '#8a6430'); c.restore(); G.flow(16, 3, u => [u * W, 310 + Math.sin(u * 30) * r * .7], .12, (x, y) => G.dot(x, y, 5, '#fff0a0', 2)); if (G.lab) G.label(sx, 310, 'The stone moves on as the wall loosens', 500, 540, {}); }
    else { tis(G, 0, 0, W, H, '#6a3a40', 6); G.artery(500, 318, 215, .95 - .85 * f, {cells: 18}); G.flow(14, 2, u => [500 + Math.cos(u * TAU) * 268, 318 + Math.sin(u * TAU) * 250], .05, (x, y, i) => G.mol(x, y, 12, '#ffd34a', i)); if (G.lab) G.label(500 + 170, 330, f > .5 ? 'The muscle ring lets go' : 'Tight muscle ring', 850, 540, {}); }
    if (kind !== 'ure' && kind !== 'mus') G.bar(890, 90, 34, 190, kind === 'air' ? .2 + .65 * f : .85 - .45 * f, f > .5 ? '#5fe08a' : '#ffb04a', kind === 'air' ? 'Air flow' : 'Pressure');
    if (G.lab) G.title(p.title || ((p.n || 'The drug') + ' relaxes the vessel or the muscle: pressure and spasm ease'));
  });
  T_('chemo', (G, p) => { BG(G, '#17151e', '#06060a');
    const f = G.k(1, 7), c = G.ctx, H2 = i => { const x = Math.sin(i * 78.23) * 43758.5; return x - Math.floor(x); }; tis(G, 0, 0, W, H, '#c89a8a', 12); const pull = 1 - .55 * f; G.blobPath(520, 310, 340 * pull, 250 * pull, 3, .08); c.fillStyle = `rgba(110,50,80,${.75 - .5 * f})`; c.fill();
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 46 * Math.sqrt(i), x = 520 + Math.cos(a) * r * 1.25 * pull, y = 310 + Math.sin(a) * r * .92 * pull, d = clamp(f * 1.7 - H2(i) * .7), R = 48 * (1 - .62 * d); if (d < .9) { c.save(); c.globalAlpha = 1 - .6 * d; G.cell(x, y, R, R * .92, {fill: G.mix('#8a5a9e', '#6a5a62', d), edge: '#3c1f48', wob: .16, seed: i, nr: .5, nuc: G.mix('#3a1a5a', '#2a2028', d)}); if (d > .35) for (let k = 0; k < 6; k++) G.dot(x + Math.cos(k * 1.05 + i) * R * 1.05, y + Math.sin(k * 1.05 + i) * R, 7, '#a88ab0', 0, .9); c.restore(); } }
    if (p.ray) { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .3 + .12 * Math.sin(G.t * 3); for (const [x0, y0] of [[1040, 40], [1040, 580], [420, -60]]) { const g = c.createLinearGradient(x0, y0, 520, 310); g.addColorStop(0, '#9fe8ff'); g.addColorStop(1, '#2a6a9a'); c.fillStyle = g; c.beginPath(); c.moveTo(x0 - 14, y0); c.lineTo(420, 240); c.lineTo(620, 380); c.lineTo(x0 + 14, y0); c.fill(); } c.restore(); }
    else G.flow(18, 3, u => [1000 - u * 420, 90 + u * 190 + Math.sin(u * 9) * 26], .13, (x, y, i) => G.mol(x, y, 13, '#5fe0c0', i)); G.bar(40, 70, 34, 190, .92 - .75 * f, '#b06ad0', 'Tumor');
    if (G.lab) { G.label(130, 500, 'Healthy cells', 170, 566, {}); G.title(p.title || (p.ray ? 'Rays break the DNA of cells that divide too fast: they stop dividing and die' : (p.n || 'The drug') + ': cells that divide too fast stop dividing and die')); }
  });
  T_('insulin', (G, p) => { BG(G, '#151a22', '#06090d');
    const f = G.k(.8, 6); near(G, '#b07a74', 62, 50); G.cell(560, 350, 330, 200, {fill: '#c89a8a', edge: '#7a4a3a', org: 8, seed: 5});
    for (let i = 0; i < 6; i++) { const a = -2.6 + i * .42, x = 560 + Math.cos(a) * 334, y = 350 + Math.sin(a) * 202; G.channel(x, y, {ang: a + Math.PI / 2, col: '#4aa8d8', open: clamp(f * 1.5 - i * .1)}); }
    G.flow(10, 2, u => [40 + u * 280, 78 + u * 150], .12, (x, y) => G.dot(x, y, 10, '#ffd34a', 10)); G.text(120, 210, 'Insulin', {fs: 16, w: 700, col: '#ffd34a'});
    G.swarm(Math.round(30 * (1 - f)) + 6, 4, 60, 380, 200, 180, (x, y) => G.dot(x, y, 7, '#ffffff', 6, .9)); G.swarm(Math.round(26 * f), 7, 400, 260, 300, 140, (x, y) => G.dot(x, y, 7, '#ffffff', 6, .9));
    G.swarm(Math.round(14 * f), 9, 420, 380, 260, 80, (x, y) => G.ion(x, y, 'K', '#b07aff', 9), 6);
    if (G.lab) { G.label(150, 470, 'Glucose in the blood', 260, 560, {}); G.label(700, 400, 'Glucose and potassium move into the cell', 760, 570, {}); G.title(p.title || 'Insulin opens the way for glucose into cells, switches off ketone making, and carries potassium in with it'); }
  });
  T_('splint', (G, p) => { BG(G, '#151a20', '#05080b');
    const f = G.k(.6, 5), c = G.ctx, on = clamp(f * 1.5), shell = () => { for (const s of [-1, 1]) { const y = s < 0 ? 104 : 512, dy = s * 60 * (1 - on); c.save(); c.globalAlpha = on; c.translate(0, dy); c.fillStyle = '#f7f4ec'; c.fillRect(60, s < 0 ? y + 24 : y, 880, 14); const g = c.createLinearGradient(0, y, 0, y + 38); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c4ccd3'); c.fillStyle = g; c.beginPath(); c.roundRect(50, s < 0 ? y - 8 : y + 12, 900, 34, 10); c.fill(); c.strokeStyle = 'rgba(120,132,144,.55)'; c.lineWidth = 2; for (let x = 60; x < 936; x += 22) { c.beginPath(); c.moveTo(x, s < 0 ? y - 6 : y + 14); c.lineTo(x + 14, s < 0 ? y + 24 : y + 44); c.stroke(); } c.restore(); } };
    limb(G, {top: 144, bot: 512, x0: 40, x1: 960});
    if (p.soft) {   // nothing is broken: the sore tendon, ligament or joint is rested, and calms down
      shaft(G, 40, 488, 366, 42, {k1: 1}); shaft(G, 512, 960, 366, 42, {k0: 1}); c.fillStyle = pat(c, 'tendon'); c.beginPath(); c.moveTo(40, 262); c.quadraticCurveTo(500, 222, 960, 262); c.lineTo(960, 292); c.quadraticCurveTo(500, 258, 40, 292); c.fill();
      G.glow(500, 256, 110, '#ff4a2a', .75 * (1 - .85 * f)); G.swarm(Math.round(16 * (1 - f)), 3, 400, 200, 200, 100, (x, y) => G.dot(x, y, 6, '#ffb050', 6)); shell();
      if (G.lab) { G.label(500, 256, 'Sore tissue rests and calms down', 500, 484, {}); G.title(p.title || 'Splint, sling, brace or boot: takes the strain off while the soft tissue heals'); } return; }
    const off = 26 * (1 - f); clotIn(G, 500, 330, 84, 84 - 28 * f, .7 * (1 - .6 * f)); shaft(G, 506, 960, 326, 52, {j0: 1, dy: off, rot: .08 * (1 - f), cx: 740}); shaft(G, 40, 494, 326, 52, {j1: 1});
    const h = clamp(G.k(4, 8)); if (h > 0) { c.save(); c.globalAlpha = h * .85; c.fillStyle = pat(c, 'cartilage'); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(430, 326 + s * 52); c.quadraticCurveTo(500, 326 + s * 108, 570, 326 + s * 52); c.fill(); } c.restore(); }
    shell(); G.glow(500, 326, 70 + 16 * G.pulse(.4), '#5fe08a', .25 * h);
    if (G.lab) { G.label(500, 326, 'Held still in line: callus can bridge the gap', 500, 484, {}); G.title(p.title || 'Splint, sling or cast: keeps the pieces still and in line while they heal over weeks'); }
  });
  T_('fixation', (G, p) => { BG(G, '#151a20', '#05080b');
    const f = G.k(.6, 6), c = G.ctx, kind = p.kind || 'plate';
    if (kind === 'replace') { limbUp(G, {top: 60, bot: 1100});
      c.save(); c.beginPath(); c.moveTo(-10, 90); c.lineTo(760, 90); c.quadraticCurveTo(720, 200, 640, 262); c.arc(500, 250, 132, .1, Math.PI - .1, true); c.quadraticCurveTo(300, 200, -10, 190); c.closePath(); c.fillStyle = pat(c, 'spongy'); c.fill(); c.strokeStyle = '#f0e5cb'; c.lineWidth = 12; c.stroke(); c.restore();
      const cup = clamp(f * 2.4), st = clamp(f * 2 - .5); c.save(); c.globalAlpha = cup; c.strokeStyle = steel(c, 380, 140, 620, 260); c.lineWidth = 17; c.beginPath(); c.arc(500, 250, 116, Math.PI + .08, -.08); c.stroke(); c.strokeStyle = '#f6f3ea'; c.lineWidth = 15; c.beginPath(); c.arc(500, 250, 99, Math.PI + .08, -.08); c.stroke(); c.restore();
      c.save(); c.beginPath(); c.moveTo(412, 610); c.lineTo(404, 470); c.quadraticCurveTo(392, 400, 440, 380); c.lineTo(566, 356); c.quadraticCurveTo(604, 372, 596, 470); c.lineTo(588, 610); c.closePath(); c.fillStyle = pat(c, 'cortex'); c.fill(); c.beginPath(); c.moveTo(440, 610); c.lineTo(436, 470); c.quadraticCurveTo(436, 410, 462, 398); c.lineTo(552, 378); c.quadraticCurveTo(572, 392, 566, 470); c.lineTo(560, 610); c.closePath(); c.fillStyle = pat(c, 'spongy'); c.fill(); c.restore();
      const y = 160 * (1 - st); c.save(); c.translate(0, -y); c.globalAlpha = clamp(st * 3); c.fillStyle = steel(c, 460, 0, 548, 0); c.beginPath(); c.moveTo(488, 620); c.lineTo(462, 420); c.lineTo(486, 330); c.lineTo(516, 330); c.lineTo(546, 404); c.lineTo(520, 620); c.fill(); const g = c.createRadialGradient(470, 216, 8, 500, 250, 90); g.addColorStop(0, '#ffffff'); g.addColorStop(.4, '#d5dde4'); g.addColorStop(1, '#7c8b98'); c.fillStyle = g; c.beginPath(); c.arc(500, 250, 86, 0, TAU); c.fill(); c.restore();
      if (G.lab) { G.label(500, 250 - y, p.what || 'A metal stem and ball replace the broken joint surface', 770, 470, {}); G.title(p.title || 'Joint replacement: the damaged joint is swapped for metal and plastic parts'); }
      return; }
    if (kind === 'fusion') { limbUp(G, {top: 26, bot: 1100}); c.fillStyle = '#e9d9a8'; c.fillRect(674, 0, 54, 600); c.strokeStyle = '#c9ae62'; c.lineWidth = 3; c.strokeRect(674, -10, 54, 620);
      for (let i = 0; i < 3; i++) { const y = 92 + i * 160; c.beginPath(); c.moveTo(352, y); c.lineTo(648, y); c.quadraticCurveTo(622, y + 56, 648, y + 112); c.lineTo(352, y + 112); c.quadraticCurveTo(378, y + 56, 352, y); c.fillStyle = pat(c, 'spongy'); c.fill(); c.strokeStyle = '#f0e5cb'; c.lineWidth = 9; c.stroke(); c.fillStyle = pat(c, 'cortex'); c.beginPath(); c.roundRect(732, y + 26, 150, 58, 20); c.fill();
        if (i < 2) { c.fillStyle = f > .45 ? pat(c, 'spongy') : pat(c, 'cartilage'); c.beginPath(); c.roundRect(364, y + 119, 272, 34, 12); c.fill(); } }
      for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha = clamp(f * 6 - i); screw(c, 846, 148 + i * 160, Math.PI / 2, 380 * clamp(f * 2.2 - i * .25), 17); c.restore(); }
      const h = 322 * clamp(f * 1.7 - .7); c.fillStyle = steel(c, 846, 0, 868, 0); if (h > 2) { c.beginPath(); c.roundRect(846, 146, 22, h, 10); c.fill(); }
      if (G.lab) { G.label(857, 300, p.what || 'Screws and rods lock the bones together while bone graft grows across', 700, 560, {}); G.title(p.title || 'Spinal fusion: the moving segment is held still until it heals into one bone'); }
      return; }
    limb(G); const close = clamp(f * 1.6), gapx = 14 * (1 - close); clotIn(G, 500, 304, 74, 84, .55 * (1 - .5 * f)); shaft(G, 500 + gapx, 1040, 300, 56, {j0: 1, dy: 18 * (1 - close), rot: .05 * (1 - close), cx: 760}); shaft(G, -40, 488, 300, 56, {j1: 1});
    if (kind === 'nail') { const L = 960 * clamp(f * 1.35); c.fillStyle = steel(c, 0, 282, 0, 318); c.beginPath(); c.roundRect(20, 282, L, 36, 16); c.fill(); for (const [i, x] of [120, 180, 830, 890].entries()) screw(c, x, 214, 0, 168 * clamp(f * 2.6 - 1.4 - i * .12), 14);
      if (G.lab) { G.label(500, 300, p.what || 'A rod runs down the middle of the bone, locked with screws at each end', 500, 556, {}); G.title(p.title || 'Intramedullary nail: a rod inside the bone carries the load while it heals'); }
      return; }
    if (kind === 'frame') { const n = [150, 270, 730, 850], top = 62;   // pins through the skin into the bone, joined by a bar outside the body
      n.forEach((x, i) => { const d = clamp(f * 2.6 - i * .22); if (d <= 0) return; const y1 = top - 40 + (368 - top + 40) * d; for (const [q, w] of [['#4a5660', 17], [steel(c, x - 7, 0, x + 7, 0), 13]]) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x, top - 46); c.lineTo(x, y1); c.stroke(); } c.strokeStyle = 'rgba(40,52,62,.8)'; c.lineWidth = 2.4; for (let y = 236; y < y1 - 4; y += 11) { c.beginPath(); c.moveTo(x - 8, y + 4); c.lineTo(x + 8, y - 2); c.stroke(); } c.fillStyle = '#6a4a4a'; if (d > .5) { c.save(); c.globalAlpha = .5; c.beginPath(); c.ellipse(x, 131, 17, 5, 0, 0, TAU); c.fill(); c.restore(); } });
      const b = clamp(f * 3 - 1.5); if (b > 0) { const x0 = 110, L = 780 * b; for (const [y, w] of [[top, 30], [top - 38, 22]]) { const g = c.createLinearGradient(0, y - w / 2, 0, y + w / 2); g.addColorStop(0, '#20262c'); g.addColorStop(.3, '#7c8894'); g.addColorStop(.5, '#39424a'); g.addColorStop(1, '#0c1014'); c.fillStyle = g; c.beginPath(); c.roundRect(x0, y - w / 2, L, w, w / 2); c.fill(); }
        n.forEach(x => { if (x > x0 + L) return; c.fillStyle = steel(c, x - 26, 0, x + 26, 0); c.beginPath(); c.roundRect(x - 25, top - 54, 50, 76, 9); c.fill(); c.strokeStyle = '#33404a'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#2a343c'; c.beginPath(); for (let j = 0; j < 6; j++) c.lineTo(x + Math.cos(j * TAU / 6) * 9, top - 18 + Math.sin(j * TAU / 6) * 9); c.fill(); }); }
      if (G.lab) { G.label(500, top, p.what || 'A bar outside the skin joins the pins', 500, 556, {}); G.label(850, 220, 'Pins go through the skin into the bone', 700, 470, {}); G.title(p.title || 'External fixator: the bone is held from outside while the swelling settles'); }
      return; }
    if (kind === 'screw') { for (let i = 0; i < 3; i++) { const d = clamp(f * 2 - .3 - i * .25); if (d > 0) screw(c, 372 + i * 78, 208 - 40 * (1 - d), -.86, 206 * d, 16); }
      if (G.lab) { G.label(500, 300, p.what || 'Screws cross the break and squeeze the pieces together', 500, 556, {}); G.title(p.title || 'Screw fixation: compression across the fracture so it knits'); }
      return; }
    if (kind === 'wire') { for (let i = 0; i < 3; i++) { const d = clamp(f * 2 - .3 - i * .25), x = 330 + i * 78; c.strokeStyle = steel(c, x, 60, x + 12, 72); c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 62); c.lineTo(x + 236 * d, 62 + 288 * d); c.stroke(); }
      if (G.lab) { G.label(500, 268, p.what || 'Thin wires pin the pieces in line through the skin', 500, 556, {}); G.title(p.title || 'Pinning: wires hold the fragments until they knit'); }
      return; }
    c.save(); c.globalAlpha = clamp(f * 4); c.fillStyle = steel(c, 0, 222, 0, 244); c.beginPath(); c.roundRect(236, 220 - 40 * (1 - clamp(f * 3)), 528, 25, 9); c.fill(); c.restore();
    for (let i = 0; i < 6; i++) screw(c, 280 + i * 88, 222, 0, 136 * clamp(f * 2.2 - .5 - i * .16), 15);
    if (G.lab) { G.label(500, 232, p.what || 'Plate and screws hold the pieces exactly in place', 500, 556, {}); G.title(p.title || 'Surgical fixation: the fragments are lined up and held with metal so the bone heals straight'); }
  });
  T_('reduce', (G, p) => { BG(G, '#151a20', '#05080b');
    const pull = G.k(.6, 3), f = G.k(2.6, 6), hint = 1 - G.k(6.5, 7.5);
    if (p.joint) { const [bx, by] = ballJoint(G, 1 - f); G.arrow(800, by + 80, 800 + 130 * pull, by + 92 - 30 * f, '#ffd34a', 7, hint);
      if (G.lab) { G.label(bx, by, f > .6 ? 'Back in its socket' : 'Out of its socket', 800, 566, {}); G.title(p.title || 'Reduction: a slow, steady pull tires the muscles, then the ball slides back into its socket'); } return; }
    limb(G); clotIn(G, 504, 312, 88 - 16 * f, 100 - 24 * f, .75); const over = 60 * (1 - pull);
    shaft(G, 512 - over, 1040, 300, 56, {j0: 1, dy: 46 * (1 - f), rot: .15 * (1 - f), dx: over * .4, cx: 770}); shaft(G, -40, 494, 300, 56, {j1: 1});
    G.arrow(820, 440, 820 + 130 * pull, 440, '#ffd34a', 7, hint); G.arrow(560, 430, 560, 430 - 60 * f, '#ffd34a', 6, hint * clamp(f * 3));
    if (G.lab) { G.label(504, 304, f > .6 ? 'The ends meet again' : 'First out to length, then in line', 420, 556, {}); G.title(p.title || 'Reduction: gentle traction pulls the pieces back into line, under pain relief or sedation'); }
  });
  T_('anticoag', (G, p) => { BG(G, '#16141c', '#06060a');
    const f = G.k(.8, 7), r = 150, cl = 130 * (1 - (p.lysis ? f : f * .15)); tis(G, 0, 0, W, H, '#8a5a5c', 5); G.tube(0, W, 300, r, {wall: '#a8505a', lum: '#3a0e14', wt: 9});
    G.flow(48, 2, u => [u * W, 300 + Math.sin(u * 35 + 2) * r * .78], .03 + .1 * (p.lysis ? f : .2), (x, y, i) => { if (x > 420 && x < 420 + cl && i % 3) return; G.rbc(x, y, 14, G.t + i); });
    { const w = 110 + cl, h = 96 + cl * .5, c = G.ctx; if (cl > 6) { c.save(); G.blobPath(470, 450 - h * .5, w, h * .62, 6, .13); c.fillStyle = '#5a1018'; c.fill(); c.clip(); for (let i = 0; i < 46; i++) { const x = 470 + (i * .618 % 1 - .5) * 2 * w, y = 450 - (i * .377 % 1) * h * 1.2; G.rbc(x, y, 14, i); } c.strokeStyle = 'rgba(244,226,190,.62)'; c.lineWidth = 2.6; for (let i = 0; i < 34; i++) { const x = 470 + (i * .618 % 1 - .5) * 2 * w, y = 450 - (i * .753 % 1) * h * 1.2; c.beginPath(); c.moveTo(x - 60, y + 24 * Math.sin(i)); c.quadraticCurveTo(x, y + 30 * Math.cos(i * 2), x + 60, y - 24 * Math.sin(i * 3)); c.stroke(); } c.restore(); G.swarm(Math.round(24 * cl / 130), 6, 470 - w * .8, 450 - h, w * 1.6, h * .9, (x, y) => G.platelet(x, y, 9, 1), 2); } }
    G.flow(14, 4, u => [u * 460, 270 + Math.cos(u * 20) * 60], .14, (x, y, i) => G.mol(x, y, 11, '#40e0ff', i));
    if (G.lab) { G.label(470, 400, p.lysis ? 'The drug cuts the fibrin threads' : 'Clot: no new threads are added', 700, 560, {}); G.label(150, 260, 'Drug', 110, 100, {}); }
    if (G.lab) G.title(p.title || (p.lysis ? 'Clot-dissolving drug: plasmin cuts the fibrin and flow returns' : 'Anticoagulant: stops new fibrin forming, so the clot stops growing and the body slowly clears it'));
  });
  T_('electrolyte', (G, p) => { BG(G, '#141a20', '#05080b');
    const f = G.k(.8, 6), ion = p.ion || 'K', ext = /^(Na|Ca|Cl|HCO)/.test(ion); near(G, '#a87078', 62, 50); G.cell(500, 356, 330, 196, {fill: '#c09090', edge: '#7a4a4a', org: 8});
    G.flow(16, 3, u => p.down ? [500 + (u * 31 % 1 - .5) * 300 + 330 * u, 240 - 180 * u] : ext ? [u * W, 62 + Math.sin(u * 40) * 22] : u < .45 ? [u / .45 * 330, 62 + Math.sin(u * 40) * 16] : [330 + (u - .45) * 200, 62 + (u - .45) / .55 * 210], .14, (x, y) => G.ion(x, y, ion, ion === 'K' ? '#b07aff' : ion === 'Ca' ? '#e8e8e8' : ion === 'Mg' ? '#7fe0a0' : '#ffd34a', 9));
    G.swarm(Math.round(p.down ? 26 - 18 * f : 6 + 20 * f), 5, ext ? 20 : 290, ext ? 30 : 270, ext ? 960 : 420, ext ? 64 : 170, (x, y) => G.ion(x, y, ion, ion === 'K' ? '#b07aff' : ion === 'Ca' ? '#e8e8e8' : ion === 'Mg' ? '#7fe0a0' : '#ffd34a', 8), 6);
    G.bar(905, 170, 36, 230, (p.down ? .9 - .55 * f : .2 + .55 * f), '#5fe08a', ion);
    if (G.lab) { G.label(p.down ? 640 : 250, p.down ? 180 : 62, p.down ? 'The extra leaves' : 'Given into the blood', p.down ? 700 : 190, 170, {}); G.label(ext ? 700 : 500, ext ? 62 : 420, p.down ? 'Less is left' : ext ? 'The level in the blood returns' : 'The cell fills up again', ext ? 700 : 330, ext ? 170 : 574, {a: G.k(3, 4)}); }
    if (G.lab) G.title(p.title || (p.down ? 'The level is brought down: shifted into cells or removed from the body' : 'The missing mineral is replaced, slowly and with checks, back toward normal'));
  });
  T_('rehab', (G, p) => { BG(G, '#141c20', '#05080a');
    const f = G.k(.5, 8), c = G.ctx, a = .5 - .5 * Math.cos(G.t * .9), bend = (.25 + .75 * f) * a; const Kx = 520, Ky = 390;
    shaft(G, 40, 505, Ky - 10, 42, {k1: 1}); c.save(); c.translate(Kx, Ky - 10); c.rotate(.9 - 1.25 * bend); c.translate(-Kx, -Ky + 10); shaft(G, 535, 940, Ky - 10, 38, {k0: 1}); c.restore();
    const an = .9 - 1.25 * bend, ix = Kx + Math.cos(an) * 90 + Math.sin(an) * 48, iy = Ky - 10 + Math.sin(an) * 90 - Math.cos(an) * 48, th = (34 + 22 * f) * (1 + .35 * bend);
    c.strokeStyle = '#ece3cd'; c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); c.moveTo(400, 262); c.quadraticCurveTo(500, 262, ix, iy); c.stroke(); c.beginPath(); c.moveTo(60, 312); c.lineTo(110, 288); c.stroke();
    c.save(); c.translate(250, 268); c.fillStyle = pat(c, 'muscle'); c.beginPath(); c.moveTo(-168, 24); c.bezierCurveTo(-110, -th * 1.6, 90, -th * 1.7, 168, -4); c.bezierCurveTo(90, th * .9, -90, th, -168, 24); c.fill(); c.fillStyle = shadeV(c, -th, th); c.fill(); c.restore();
    G.bar(900, 60, 34, 190, .2 + .7 * f, '#5fe08a', 'Strength');
    if (G.lab) { G.label(250, 262, 'The muscle grows and pulls again', 250, 130, {}); G.title(p.title || 'Rehabilitation: guided movement and strengthening bring back motion, strength and function over weeks'); }
  });
  T_('assess', (G, p) => { BG(G, '#111b22', '#05080c');
    const c = G.ctx, ph = (G.fk || 1) > 1.3; c.fillStyle = '#14202a'; c.fillRect(0, 520, W, 80); if (window.CaseWalk && window.CaseWalk.bed) window.CaseWalk.bed(G, 752, 482, .8, Object.assign({posture: 'semi'}, p.v || {hr: 90, rr: 16, spo2: 97})); window.CaseWalk && window.CaseWalk.monitor(G, 548, 34, 424, 262, p.v || {hr: 90, rr: 16, spo2: 97, bp: '120/75'});
    stack(G, (p.items || ['Airway', 'Breathing', 'Circulation', 'Labs drawn']).slice(0, 5).map(t => '✓ ' + t), 436, 17, ph ? 34 : 88, ph ? 566 : 588, 12).forEach((b, i) => { const a = G.k(.3 + i * .6, .8 + i * .6), c = G.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(20,40,52,.9)'; c.beginPath(); c.roundRect ? c.roundRect(30, b.y, 466, b.bh, 10) : c.rect(30, b.y, 466, b.bh); c.fill(); c.restore(); drawLines(G, b.lines, 46, b.ty, 436, b.fs, '#bff0cf', a, b.n); });
    if (G.lab) G.title(p.title || 'First: secure the basics, monitor closely and confirm the diagnosis');
  });
  // a drug that does harm is stopped: it leaves the blood and lets go of the cells
  T_('stop', (G, p) => { BG(G, '#17181f', '#06060a');
    const f = G.k(1, 7), c = G.ctx; near(G, '#94707c'); G.tube(0, W, 440, 70, {wall: '#b5555f', lum: '#3a1218', wt: 10}); G.flow(26, 3, u => [u * W, 440 + Math.sin(u * 30) * 34], .08, (x, y, i) => G.rbc(x, y, 13, G.t + i));
    G.flow(Math.round(26 * (1 - f)) + 1, 6, u => [u * W, 440 + Math.cos(u * 26) * 44], .08, (x, y) => G.dot(x, y, 8, '#ffb04a', 8));
    G.cell(620, 220, 190, 110, {fill: G.mix('#8a6a78', '#c89a8a', f), edge: '#6a3a4a', org: 6});
    for (let i = 0; i < 6; i++) { const a = .5 + i * .42, x = 620 + Math.cos(a) * 192, y = 220 + Math.sin(a) * 112; G.dot(x, y, 9, '#5a6a7a', 4); const off = clamp(f * 1.5 - i * .12) * 60; if (off < 58) G.dot(x + Math.cos(a) * (12 + off), y + Math.sin(a) * (12 + off), 8, '#ffb04a', 6, 1 - off / 60); }
    c.save(); c.translate(200, 200); c.scale(1.3, 1.3); c.fillStyle = 'rgba(210,226,238,.95)'; c.beginPath(); c.roundRect(-52, -70, 104, 128, 14); c.fill(); c.fillStyle = '#e8eef4'; c.fillRect(-40, -92, 80, 24); c.fillStyle = '#ffb04a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-28 + (i % 3) * 28, 40 - Math.floor(i / 3) * 24, 9, 0, TAU); c.fill(); }
    c.globalAlpha = G.k(.4, 1.4); c.strokeStyle = '#ff5a4a'; c.lineWidth = 13; c.beginPath(); c.arc(0, -6, 92, 0, TAU); c.moveTo(-64, -70); c.lineTo(64, 58); c.stroke(); c.restore();
    G.bar(900, 100, 34, 200, .9 - .82 * f, '#ffb04a', 'Drug level');
    if (G.lab) G.title(p.title || 'Stopped or held back: the drug leaves the blood, lets go of the cells, and its harm fades');
  });
  // food: the finger-like folds of the small bowel take it up
  T_('feed', (G, p) => { BG(G, '#1c1714', '#080605');
    const f = G.k(.6, 6), c = G.ctx; c.fillStyle = '#8a4a44'; c.fillRect(0, 470, W, 130);
    for (let i = 0; i < 5; i++) { const x = 110 + i * 170, h = (p.weak ? 130 + 90 * f : 220), y0 = 480; c.fillStyle = '#c98078'; c.beginPath(); c.moveTo(x - 52, y0); c.bezierCurveTo(x - 58, y0 - h * .7, x - 40, y0 - h, x, y0 - h); c.bezierCurveTo(x + 40, y0 - h, x + 58, y0 - h * .7, x + 52, y0); c.fill(); c.strokeStyle = '#efb4a8'; c.lineWidth = 7; c.stroke();
      c.strokeStyle = '#c8303a'; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 20, y0 + 40); c.lineTo(x - 18, y0 - h * .72); c.quadraticCurveTo(x, y0 - h * .92, x + 18, y0 - h * .72); c.lineTo(x + 20, y0 + 40); c.stroke(); }
    G.flow(26, 3, u => [u * W, 150 + Math.sin(u * 22) * 50], .07, (x, y, i) => G.dot(x, y, 10 + (i % 3) * 2, ['#ffd34a', '#ff9a5a', '#9fe0a0'][i % 3], 5));
    G.flow(Math.round(6 + 20 * f), 5, u => { const k = Math.floor(u * 4.99), v = (u * 5) % 1, x = 110 + k * 170; return [x + 60 * (1 - v) * (k % 2 ? 1 : -1), 220 + v * 230]; }, .11, (x, y, i) => G.dot(x, y, 6, ['#ffd34a', '#ff9a5a', '#9fe0a0'][i % 3], 5));
    G.bar(930, 120, 34, 200, .2 + .7 * f, '#5fe08a', 'Energy');
    if (G.lab) { G.label(110, 300, 'Folds of the small bowel', 250, 560, {}); G.title(p.title || 'Food through the bowel: the folds take up sugar, protein and fat, and stay healthy themselves'); }
  });
  // warming or cooling: skin vessels open or close and the core temperature moves back
  T_('temp', (G, p) => { const cool = p.cool; BG(G, cool ? '#12202c' : '#241a14', '#06080a');
    const f = G.k(.8, 7), c = G.ctx; tis(G, 0, 230, W, 370, '#c98f7c', 4); c.fillStyle = cool ? '#bfe4ff' : '#ffb27a'; c.globalAlpha = .35; c.fillRect(0, 214, W, 18); c.globalAlpha = 1;
    G.flow(24, 2, u => [(u * 37 % 1) * 840 + 40, cool ? 232 - u * 190 : 40 + u * 190], .16, (x, y) => G.dot(x, y, 7, cool ? '#ff8a5a' : '#ffb04a', 10, .8));
    const w = cool ? 20 + 26 * f : 14 + 24 * f; G.tube(0, 820, 380, w, {wall: '#b5555f', lum: '#3a1218', wt: 8}); G.flow(18, 6, u => [u * 820, 380 + Math.sin(u * 28) * w * .4], .05 + .05 * f, (x, y, i) => G.rbc(x, y, 12, G.t + i));
    const t = cool ? 40.8 - 2.2 * f : 32.6 + 3.6 * f, x = 900; c.fillStyle = '#dfe8ee'; c.beginPath(); c.roundRect(x - 16, 90, 32, 330, 16); c.fill(); c.beginPath(); c.arc(x, 440, 34, 0, TAU); c.fill(); const hot = G.mix('#5fb8ff', '#ff4a3a', clamp((t - 32) / 9)); c.fillStyle = hot; c.beginPath(); c.arc(x, 440, 24, 0, TAU); c.fill(); const h = 40 + 260 * clamp((t - 31) / 11); c.beginPath(); c.roundRect(x - 8, 430 - h, 16, h, 8); c.fill();
    if (G.lab) { G.text(x, 520, (t * 1.8 + 32).toFixed(1) + ' °F', {fs: 24, w: 800, col: '#fff'}); G.label(400, 224, 'Skin', 180, 180, {}); G.title(p.title || (cool ? 'Cooling: heat leaves through the skin while its vessels are open, and the core comes down' : 'Warming: heat goes in through the skin, and the core comes back up slowly')); }
  });
  // drugs and rays against cells that divide too fast
  // what the blood needs to clot: a fibrin net holds the plug in the hole
  T_('factor', (G, p) => { BG(G, '#1a1216', '#07050a');
    const f = G.k(.8, 7), c = G.ctx; tis(G, 0, 0, W, 170, '#b88070', 3); G.tube(0, W, 330, 150, {wall: '#b5555f', lum: '#4a141a', wt: 16}); c.fillStyle = '#4a141a'; c.fillRect(440, 150, 120, 44);
    G.flow(34, 2, u => [u * W, 340 + Math.sin(u * 26) * 96], .09, (x, y, i) => G.rbc(x, y, 14, G.t + i)); const leak = 1 - clamp(f * 1.25);
    if (leak > .04) G.flow(Math.round(16 * leak) + 1, 5, u => [500 + Math.sin(u * 7) * 26, 220 - u * 190], .22, (x, y, i) => G.rbc(x, y, 12, i));
    for (let i = 0; i < 16; i++) if (i / 16 < f * 1.3) { const x = 448 + (i % 6) * 21 + (i > 11 ? 10 : 0), y = 208 - Math.floor(i / 6) * 17; G.dot(x, y, 10, '#e8c890', 4); }
    c.save(); c.globalAlpha = clamp(f * 1.6 - .5); c.strokeStyle = '#f6e6b8'; c.lineWidth = 2.6; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(430 + i * 12, 214); c.quadraticCurveTo(500 + Math.sin(i * 2.1) * 40, 188 - (i % 4) * 9, 570 - i * 11, 164 + (i % 3) * 14); c.stroke(); } c.restore();
    G.bar(910, 380, 34, 170, .15 + .75 * f, '#5fe08a', 'Clotting');
    if (G.lab) { G.label(500, 186, 'Platelets and a net of fibrin close the hole', 250, 90, {}); G.title(p.title || (p.n || 'The treatment') + ': the blood can build a firm clot again and the leak closes'); }
  });
  // antibodies given or learned: they catch the germ or the poison
  T_('antibody', (G, p) => { BG(G, '#141a22', '#05080c');
    const f = G.k(.8, 7), c = G.ctx; tis(G, 0, 0, W, H, '#8a5a5c', 5); G.tube(0, W, 300, 236, {wall: '#a8505a', lum: '#3a0e14', wt: 12}); G.flow(20, 2, u => [u * W, 300 + Math.sin(u * 41) * 200], .03, (x, y, i) => G.rbc(x, y, 17, G.t + i)); const Y = (x, y, a, al) => { c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(a); c.scale(1.5, 1.5); c.strokeStyle = '#7fe0ff'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 22); c.lineTo(0, 0); c.lineTo(-13, -16); c.moveTo(0, 0); c.lineTo(13, -16); c.stroke(); c.restore(); };
    for (let k = 0; k < 4; k++) { const x = 150 + k * 234, y = 215 + (k % 2) * 170 + Math.sin(G.t * .7 + k) * 8, R = 58, col = G.mix('#d8503a', '#6a5058', clamp(f * 1.4 - k * .1)), rg = c.createRadialGradient(x - 18, y - 22, 4, x, y, R); rg.addColorStop(0, G.mix(col, '#ffffff', .45)); rg.addColorStop(.6, col); rg.addColorStop(1, G.mix(col, '#000000', .45)); c.fillStyle = rg; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; c.strokeStyle = '#d88a70'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a) * (R + 13), y + Math.sin(a) * (R + 13)); c.stroke(); G.dot(x + Math.cos(a) * (R + 15), y + Math.sin(a) * (R + 15), 8, '#ff9a7a', 3); }
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .2, on = clamp(f * 1.8 - i * .13 - k * .08), d = R + 50 + 170 * (1 - on); Y(x + Math.cos(a) * d, y + Math.sin(a) * d, a - Math.PI / 2, on); } }
    if (G.lab) { G.label(150, 215, 'Germ or poison', 150, 66, {}); G.label(384 + 108 * Math.cos(.2), 385 + 108 * Math.sin(.2), 'Antibody', 640, 566, {a: G.k(3, 4)}); }
    if (G.lab) G.title(p.title || (p.vac ? 'Vaccine: the body learns to make its own antibodies, days before the germ arrives' : 'Antibodies catch the germ or the poison before it can reach the cells'));
  });
  // a tube inside a vessel: it opens a narrow place, or plugs a bleeding one
  T_('cath', (G, p) => { BG(G, '#181318', '#07060a');
    const f = G.k(1, 7), c = G.ctx; tis(G, 0, 0, W, H, '#8a5a58', 5);
    if (p.plug) { G.tube(0, W, 380, 62, {wall: '#c0606a', lum: '#4a141a', wt: 11}); c.strokeStyle = '#c0606a'; c.lineWidth = 62; c.beginPath(); c.moveTo(560, 330); c.quadraticCurveTo(620, 200, 760, 130); c.stroke(); c.strokeStyle = '#4a141a'; c.lineWidth = 42; c.stroke();
      G.flow(24, 2, u => [u * W, 380 + Math.sin(u * 30) * 30], .09, (x, y, i) => G.rbc(x, y, 12, G.t + i)); const out = 1 - clamp(f * 1.3 - .2); if (out > .04) G.flow(Math.round(20 * out) + 1, 7, u => [600 + u * 240, 250 - u * 150 + Math.sin(u * 12) * 12], .3, (x, y, i) => G.rbc(x, y, 11, i));
      const t = G.k(.4, 2.4); c.strokeStyle = '#e8f0f6'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, 392); c.quadraticCurveTo(330 * t, 392, 520 * t, 388); if (t > .9) c.quadraticCurveTo(580, 330, 606, 262); c.stroke();
      c.strokeStyle = '#d8dee8'; c.lineWidth = 4; for (let i = 0; i < 7; i++) if (f > .25 + i * .08) { c.beginPath(); c.ellipse(632 + i * 9, 218 - i * 9, 17, 11, i * .9, 0, TAU); c.stroke(); }
      if (G.lab) { G.label(650, 200, 'Plugs or coils in the bleeding branch', 800, 520, {}); G.title(p.title || (p.n || 'Embolization') + ': through a thin tube in the artery, plugs are left in the branch that bleeds'); } return; }
    const o = clamp(f * 1.4 - .35), r0 = 90, neck = 20 + 62 * o; c.fillStyle = '#c0606a'; c.fillRect(0, 300 - r0 - 14, W, 2 * r0 + 28); c.fillStyle = '#4a141a'; c.beginPath(); c.moveTo(0, 300 - r0); c.lineTo(330, 300 - r0); c.bezierCurveTo(420, 300 - r0, 420, 300 - neck, 500, 300 - neck); c.bezierCurveTo(580, 300 - neck, 580, 300 - r0, 670, 300 - r0); c.lineTo(W, 300 - r0); c.lineTo(W, 300 + r0); c.lineTo(670, 300 + r0); c.bezierCurveTo(580, 300 + r0, 580, 300 + neck, 500, 300 + neck); c.bezierCurveTo(420, 300 + neck, 420, 300 + r0, 330, 300 + r0); c.lineTo(0, 300 + r0); c.fill();
    c.fillStyle = '#e8cf90'; for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(360, 300 + sg * r0); c.bezierCurveTo(430, 300 + sg * r0, 430, 300 + sg * (neck + 4), 500, 300 + sg * (neck + 4)); c.bezierCurveTo(570, 300 + sg * (neck + 4), 570, 300 + sg * r0, 640, 300 + sg * r0); c.fill(); }
    G.flow(Math.round(8 + 26 * o), 2, u => [u * W, 300 + Math.sin(u * 30) * (Math.abs(u - .5) < .1 ? neck * .5 : 54)], .05 + .07 * o, (x, y, i) => G.rbc(x, y, 13, G.t + i));
    c.strokeStyle = '#cfd8e0'; c.lineWidth = 3; c.globalAlpha = clamp(o * 1.6); for (let x = 400; x < 600; x += 25) { const h = Math.min(r0, neck + Math.abs(x - 500) * .25); c.beginPath(); c.moveTo(x, 300 - h); c.lineTo(x + 25, 300 + h); c.moveTo(x + 25, 300 - h); c.lineTo(x, 300 + h); c.stroke(); } c.globalAlpha = 1;
    if (G.lab) { G.label(500, 300 - neck, 'The narrow or blocked part is opened from inside', 760, 540, {}); G.title(p.title || (p.n || 'Opened from inside') + ': a tube in the vessel opens the way and the blood runs again'); }
  });
  // the machine that takes the picture (the picture itself is on the page with the tests)
  // the scan room from above: the patient slides through the scanner (or lies under the X-ray tube or the ultrasound probe) and the picture builds up on the screen
  const SPOT = {head: -226, neck: -188, chest: -130, heart: -130, liver: -82, gb: -76, spleen: -78, kidney: -52, adrenal: -60, pancreas: -64, abd: -40, bowel: -24, pelvis: 26, hip: 24, spine: -56, limb: 130};
  T_('scan', (G, p) => { const kd = p.kind || 'ct'; BG(G, '#1b2833', '#080d12');
    const f = G.k(.5, 6), c = G.ctx;
    if (kd === 'eye') { c.fillStyle = '#e0b090'; c.fillRect(0, 60, W, 480); c.fillStyle = '#f4f1ec'; c.beginPath(); c.moveTo(60, 300); c.quadraticCurveTo(290, 110, 520, 300); c.quadraticCurveTo(290, 470, 60, 300); c.fill(); const big = 34 + 34 * f; c.fillStyle = '#6a8a4a'; c.beginPath(); c.arc(290, 296, 92, 0, TAU); c.fill(); c.fillStyle = '#0a0c10'; c.beginPath(); c.arc(290, 296, big, 0, TAU); c.fill(); G.glow(290, 296, 26 + 20 * f, '#ff9a5a', .8 * f);
      c.save(); c.globalAlpha = .28; c.fillStyle = '#fff3c0'; c.beginPath(); c.moveTo(620, 300); c.lineTo(290, 296 - big); c.lineTo(290, 296 + big); c.fill(); c.restore(); c.fillStyle = '#0a0f14'; c.beginPath(); c.arc(760, 300, 196, 0, TAU); c.fill(); const g = c.createRadialGradient(760, 300, 20, 760, 300, 186); g.addColorStop(0, '#e8783a'); g.addColorStop(1, '#8a2c14'); c.fillStyle = g; c.globalAlpha = f; c.beginPath(); c.arc(760, 300, 184, 0, TAU); c.fill(); c.fillStyle = '#ffe0a0'; c.beginPath(); c.arc(820, 292, 30, 0, TAU); c.fill(); c.lineCap = 'round'; for (const [a, l] of [[-1.9, 150], [-2.5, 170], [2.4, 165], [1.8, 140], [-1.1, 110], [1, 105]]) for (const [cl, w, o] of [['#7a1410', 8, .08], ['#d8402a', 5, -.08]]) { c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); c.moveTo(820, 292); c.quadraticCurveTo(820 + Math.cos(a + o + .35) * l * .6, 292 + Math.sin(a + o + .35) * l * .6, 820 + Math.cos(a + o) * l, 292 + Math.sin(a + o) * l); c.stroke(); } c.globalAlpha = 1;
      if (G.lab) G.label(820, 292, 'Optic nerve head', 900, 560, {}); }
    else { const mr = kd === 'mri', us = kd === 'us', xr = kd === 'xray', reg = p.reg || 'abd', ty = 318, k = 1.18;
      // floor tiles, then the table with its pad and pillow
      c.strokeStyle = 'rgba(150,180,200,.09)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 78, 0); c.lineTo(i * 78, H); c.moveTo(0, i * 78); c.lineTo(620, i * 78); c.stroke(); }
      const go = us || xr ? 0 : Math.min(1, f * 1.5), iso = 318, at = SPOT[reg] ?? -40, x0 = us || xr ? 318 : iso - at * k * go - (1 - go) * -70 - (1 - go) * at * k, bx = us || xr ? 306 : 70 + (iso - at * k) * .0 + x0, cx = us || xr ? 330 : x0;
      const slab = (x, y, w, h, r, a, b) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(.5, b); g.addColorStop(1, a); c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
      c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 24; c.shadowOffsetY = 8; slab(cx - 330, ty - 118, 660, 236, 26, '#6f7f8d', '#a9b7c3'); c.restore(); slab(cx - 318, ty - 104, 636, 208, 22, '#26384a', '#3c546b'); slab(cx - 326, ty - 62, 96, 124, 26, '#c9d4dd', '#f3f7fa');
      const P = G.man(cx, ty, k, {rot: -Math.PI / 2, wide: .1, legs: .1, skin: '246,196,170'});
      const [sx, sy] = P(reg === 'limb' ? 26 : reg === 'liver' || reg === 'gb' ? -18 : reg === 'spleen' ? 26 : 0, at);
      if (us) { // gel, the probe with its cable, the fan of sound
        const mx = sx + 16 * Math.sin(G.t * .8), my = sy + 10 * Math.sin(G.t * 1.1); c.fillStyle = 'rgba(150,215,255,.45)'; G.blobPath(sx, sy, 58, 40, 3, .16); c.fill(); for (let i = 0; i < 3; i++) { const u = (G.t * .7 + i / 3) % 1; c.strokeStyle = `rgba(150,225,255,${.7 * (1 - u)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(mx, my, 18 + 52 * u, 14 + 40 * u, 0, 0, TAU); c.stroke(); }
        c.strokeStyle = '#2a343e'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx + 12, my - 60); c.bezierCurveTo(mx + 70, my - 190, 520, 120, 660, 90); c.stroke(); c.save(); c.translate(mx, my); c.rotate(.2); slab(-17, -78, 34, 62, 12, '#aebbc6', '#f4f8fb'); slab(-25, -26, 50, 32, 9, '#566674', '#8b9cab'); c.restore(); }
      else if (xr) { // the lit field of the X-ray tube with its cross
        const w = reg === 'limb' || reg === 'neck' ? 76 : 116, fl = Math.max(0, Math.sin(clamp((G.lt - 2) / .5) * Math.PI)); c.fillStyle = `rgba(255,240,170,${.2 + .5 * fl})`; c.fillRect(sx - w, sy - w, 2 * w, 2 * w); c.strokeStyle = '#ffe88a'; c.lineWidth = 3; c.strokeRect(sx - w, sy - w, 2 * w, 2 * w); c.lineWidth = 2; c.beginPath(); c.moveTo(sx - w, sy); c.lineTo(sx + w, sy); c.moveTo(sx, sy - w); c.lineTo(sx, sy + w); c.stroke();
        slab(sx - 26, 0, 52, 96, 8, '#5d6d7b', '#a7b6c3'); c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 14; slab(sx - 62, 74, 124, 74, 14, '#b7c4cf', '#f2f6f9'); c.restore(); G.dot(sx, 111, 15, fl > .2 ? '#fff6c0' : '#33424f', fl > .2 ? 24 : 0); }
      else { // the ring over the table: the patient goes in under it
        const gw = mr ? 250 : 132, gx = iso - gw / 2; c.save(); c.globalAlpha = mr ? .8 : .84; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 26; const g = c.createLinearGradient(gx, 0, gx + gw, 0); for (const [u, q] of [[0, '#8e9dab'], [.16, '#e4ebf1'], [.5, '#ffffff'], [.84, '#dfe7ee'], [1, '#8796a4']]) g.addColorStop(u, q); c.fillStyle = g; c.beginPath(); c.roundRect(gx, 22, gw, 556, 34); c.fill(); c.restore();
        // see-through window where the patient lies in the ring
        c.save(); c.beginPath(); c.roundRect(gx + 14, ty - 122, gw - 28, 244, 18); c.clip(); c.fillStyle = '#0b131b'; c.fillRect(gx, ty - 130, gw, 260); slab(cx - 318, ty - 104, 636, 208, 22, '#1d2d3c', '#2c4054'); G.man(cx, ty, k, {rot: -Math.PI / 2, wide: .1, legs: .1, skin: '246,196,170'}); c.restore(); c.strokeStyle = 'rgba(60,80,98,.8)'; c.lineWidth = 3; c.beginPath(); c.roundRect(gx + 14, ty - 122, gw - 28, 244, 18); c.stroke();
        if (mr) for (let i = 0; i < 5; i++) { const u = (G.t * .55 + i / 5) % 1; c.strokeStyle = `rgba(120,200,255,${.6 * (1 - u)})`; c.lineWidth = 4; c.beginPath(); c.ellipse(iso, ty, 14 + 96 * u, 20 + 96 * u, 0, 0, TAU); c.stroke(); }
        else { const y = ty + 108 * Math.sin(G.t * 5); c.save(); c.globalCompositeOperation = 'lighter'; const q = c.createLinearGradient(iso - 16, 0, iso + 16, 0); q.addColorStop(0, 'rgba(90,200,255,0)'); q.addColorStop(.5, 'rgba(140,225,255,.75)'); q.addColorStop(1, 'rgba(90,200,255,0)'); c.fillStyle = q; c.fillRect(iso - 16, ty - 118, 32, 236); c.restore(); G.dot(iso, y, 9, '#d8f6ff', 22); }
        c.fillStyle = '#27506a'; c.beginPath(); c.roundRect(iso - 34, 46, 68, 34, 8); c.fill(); G.dot(iso - 14, 63, 6, '#5fe08a', 8); G.dot(iso + 14, 63, 6, f < .9 ? '#ffb04a' : '#5fe08a', 8); }
      // the screen
      const S = 330, X = 652, Y = 96, sh = us ? clamp(f * 3) : xr ? clamp((f - .28) * 6) : clamp(f * 1.6 - .5); c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 22; slab(X - 14, Y - 14, S + 28, S + 28, 14, '#1b242d', '#33414e'); c.restore(); slab(X + S / 2 - 26, Y + S + 14, 52, 60, 4, '#2a3641', '#4a5a68'); slab(X + S / 2 - 96, Y + S + 66, 192, 18, 9, '#2a3641', '#56677a'); c.fillStyle = '#000'; c.fillRect(X, Y, S, S);
      let I = null; try { I = window.WalkScan && window.WalkScan.img(kd, reg, p.fnd || '', p.part); } catch (e) {}
      G.later(() => { const c = G.ctx; if (I && I.cv && sh > 0) { c.save(); c.beginPath(); c.rect(X, Y, S, us || xr ? S : S * sh); c.clip(); c.globalAlpha = us || xr ? sh : 1; c.imageSmoothingQuality = 'high'; const z = us ? 1 + .012 * Math.sin(G.t * 1.4) : 1; c.drawImage(I.cv, X + (1 - z) * S / 2, Y, S * z, S); c.restore(); } if (!us && !xr && sh > 0 && sh < 1) { c.fillStyle = 'rgba(95,208,255,.85)'; c.fillRect(X, Y + S * sh - 2, S, 3); } });
      if (G.lab) G.text(X + S / 2, Y + S + 122, {ct: 'CT', mri: 'MRI', us: 'Ultrasound', xray: 'X-ray'}[kd] + (sh >= 1 ? ': the picture is ready' : ': the picture builds up'), {fs: 15, col: '#cfe6f2'}); }
    if (G.lab) G.title(p.title || p.n || 'The scan');
  });
  // less water in: the watered-down blood gets its salt back
  T_('restrict', (G, p) => { BG(G, '#13202a', '#05080c');
    const f = G.k(.8, 7), c = G.ctx, x = 190; c.save(); c.beginPath(); c.rect(360, 0, W, H); c.clip(); tis(G, 360, 0, W - 360, H, '#8a5a5c', 5); c.restore(); c.fillStyle = '#22333f'; c.fillRect(0, 440, 360, 160); c.fillStyle = 'rgba(200,226,240,.18)'; c.strokeStyle = '#cfe2ee'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 80, 130); c.lineTo(x - 62, 440); c.lineTo(x + 62, 440); c.lineTo(x + 80, 130); c.fill(); c.stroke();
    const lv = 170 + 170 * f; c.fillStyle = 'rgba(90,170,230,.75)'; c.beginPath(); c.moveTo(x - 80 + (lv - 130) * .058 + 5, lv); c.lineTo(x - 59, 436); c.lineTo(x + 59, 436); c.lineTo(x + 80 - (lv - 130) * .058 - 5, lv); c.fill(); c.strokeStyle = '#ffd34a'; c.setLineDash([12, 8]); c.beginPath(); c.moveTo(x - 100, 340); c.lineTo(x + 100, 340); c.stroke(); c.setLineDash([]);
    G.tube(360, W, 320, 170 - 40 * f, {wall: '#b5555f', lum: '#3a1218', wt: 12}); G.flow(18, 2, u => [360 + u * 640, 320 + Math.sin(u * 24) * 96], .07, (px, y, i) => G.rbc(px, y, 14, G.t + i)); G.swarm(18, 4, 380, 220, 580, 200, (px, y) => G.ion(px, y, 'Na', '#ffd34a', 9)); G.swarm(Math.round(46 * (1 - .75 * f)), 9, 370, 210, 600, 220, (px, y) => G.dot(px, y, 6, '#7fc8ff', 3, .7));
    if (G.lab) { G.label(x, 340, 'Limit for the day', x + 20, 520, {}); G.title(p.title || 'Fluid restriction: less water in than out, so the sodium in the blood rises slowly'); }
  });
  // blue light under the skin
  T_('light', (G, p) => { BG(G, '#101c34', '#04070e');
    const f = G.k(.6, 7), c = G.ctx; for (let i = 0; i < 5; i++) { const x = 140 + i * 180; c.fillStyle = '#bfe0ff'; c.beginPath(); c.roundRect(x - 60, 40, 120, 18, 9); c.fill(); c.save(); c.globalAlpha = .18; c.fillStyle = '#4a8aff'; c.beginPath(); c.moveTo(x - 60, 58); c.lineTo(x + 60, 58); c.lineTo(x + 130, 300); c.lineTo(x - 130, 300); c.fill(); c.restore(); }
    tis(G, 0, 290, W, 310, '#d8a890', 4); G.tube(0, W, 440, 36, {wall: '#b5555f', lum: '#3a1218', wt: 8});
    G.swarm(Math.round(34 * (1 - .8 * f)) + 3, 3, 40, 310, 920, 90, (x, y) => G.dot(x, y, 8, '#ffd83a', 7)); G.flow(Math.round(26 * f) + 1, 5, u => [u * W, 440 + Math.sin(u * 24) * 16], .1, (x, y) => G.dot(x, y, 7, '#8fe08a', 6));
    if (G.lab) { G.label(300, 350, 'Bilirubin in the skin', 170, 550, {}); G.title(p.title || 'Blue light changes bilirubin in the skin into a form that leaves with bile and urine'); }
  });
  // what happens afterward when there are no bedside numbers: healing over days and weeks
  A.heal = (G, p) => { BG(G, '#121c18', '#05080a');
    const f = G.k(.3, 7), stages = p.stages || ['Day 1', 'Week 1', 'Week 3', 'Week 6', 'Month 3'], c = G.ctx, main = (p.where || []).map(n => ORGART[n]).find(Boolean), x0 = main ? 400 : 60, w = 960 - x0;
    if (main) { G.glow(200, 240, 210, G.mix('#ff5a3a', '#5fe08a', f), .35); G.art(main, 200, 240, {spine: 130, femur: 100, thyroid: 130, kidney: 190, adrenal: 190, testis: 190, uterus: 220}[main] || 290, {tint: [['#3a1420', .5 * (1 - f)], ['#ff4a3a', .18 * (1 - f) * (.6 + .4 * Math.sin(G.t * 3))]]}); }
    // under the lens: the gap fills with new vessels and young cells until the tissue is whole
    c.save(); c.beginPath(); c.roundRect(x0, 56, w, 380, 26); c.clip(); tis(G, x0, 56, w, 380, '#cf948a', 14); const gap = (w * .36) * (1 - clamp(f * 1.08)), mx = x0 + w / 2; const edge = (s, d) => { for (let i = 0; i <= 24; i++) { const y = 56 + i * 380 / 24; c.lineTo(mx + s * (gap * (1 - .35 * i / 24) + d + 9 * Math.sin(i * 1.7 + s)), y); } };
    if (gap > 6) { c.beginPath(); edge(-1, 0); for (let i = 24; i >= 0; i--) c.lineTo(mx + gap * (1 - .35 * i / 24) + 9 * Math.sin(i * 1.7 + 1), 56 + i * 380 / 24); c.closePath(); const g = c.createLinearGradient(0, 56, 0, 436); g.addColorStop(0, '#5c0f16'); g.addColorStop(1, '#8f2a30'); c.fillStyle = g; c.fill(); c.save(); c.clip(); for (let i = 0; i < 60; i++) { c.strokeStyle = i % 2 ? 'rgba(250,226,190,.4)' : 'rgba(240,180,170,.35)'; c.lineWidth = 2; c.beginPath(); const y = 60 + i * 6.4; c.moveTo(mx - gap - 20, y); c.bezierCurveTo(mx - gap * .3, y + 18 * Math.sin(i), mx + gap * .3, y - 18 * Math.cos(i), mx + gap + 20, y + 8); c.stroke(); } for (let i = 0; i < 9; i++) { const x = mx - gap + 2 * gap * (i + .5) / 9, h = 340 * clamp(f * 2.2); c.strokeStyle = '#e0414a'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, 440); c.bezierCurveTo(x + 16, 440 - h * .4, x - 16, 440 - h * .7, x + 5, 440 - h); c.stroke(); } G.swarm(Math.round(12 * (1 - f)), 6, mx - gap, 90, gap * 2, 320, (x, y) => G.wbc(x, y, 17)); G.swarm(9, 3, mx - gap, 90, gap * 2, 320, (x, y, i) => G.cell(x, y, 34, 12, {fill: '#e8b49a', edge: '#8a4a3a', seed: i})); c.restore(); }
    c.restore(); c.strokeStyle = 'rgba(200,226,214,.4)'; c.lineWidth = 2; c.beginPath(); c.roundRect(x0, 56, w, 380, 26); c.stroke();
    c.strokeStyle = '#3a5566'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(80, 500); c.lineTo(920, 500); c.stroke(); c.strokeStyle = '#5fe08a'; c.beginPath(); c.moveTo(80, 500); c.lineTo(80 + 840 * f, 500); c.stroke();
    stages.forEach((s, i) => { const x = 80 + i * 840 / (stages.length - 1), on = f >= i / (stages.length - 1) - .01; G.dot(x, 500, 13, on ? '#5fe08a' : '#3a4a58', on ? 10 : 0); G.text(x, 542, s, {fs: 17, col: on ? '#cfe' : '#9ab'}); });
    if (G.lab) { G.label(mx, 250, f < .92 ? 'New vessels and young cells fill the gap' : 'Whole again', mx, 400, {}); G.title(p.title || 'Afterward: healing over the following weeks, and what to watch for'); }
  };

  // ---------------------------------------------------------------- picking the right animation from the words
  const MECH = [
    ['fracture', /fractur|broken|\bbreak\b|crack/i], ['dislocate', /dislocat|sublux/i], ['tear', /\btear\b|tears\b|torn|rupture of the (achilles|tendon|ligament|biceps|quadriceps|rotator)|sprain|strain\b|ligament (injury|rupture)|meniscus|labral/i],
    ['bleed', /bleed|hemorrh|haemorrh|hematoma|haematoma|hemothorax|melena|hematemesis|hemoptysis|blood loss/i],
    ['clot', /thromb|embol|\bclot|occlusion|\bdvt\b|infarct/i], ['ischemia', /ischemi|ischaemi|necros|gangren|low flow|shock/i],
    ['autoimmune', /autoimmun|antibod|lupus|graves|hashimoto|myasthen|guillain|vasculitis|type 1 diab|\bitp\b|aiha|sarcoid|celiac|crohn|colitis|multiple sclerosis/i],
    ['tumor', /tumou?r|cancer|carcinoma|adenoma|lymphoma|leuka?emi|myeloma|metasta|neoplas|malignan|pheochromocytoma|insulinoma|\bmass\b|nodule|cyst\b/i],
    ['nerve', /demyelin|neuropath|axon|motor neuron|\bals\b|neuritis/i],
    ['compress', /compress|entrap|radiculopath|stenosis|\bdisc\b|herniat|carpal tunnel|cauda equina|impinge|palsy|pinched/i],
    ['obstruct', /obstruct|\bstone|calcul|stricture|retention|hydroneph|volvulus|hernia|blocked|ileus/i],
    ['infect', /infect|sepsis|septic|abscess|bacteri|pneumonia|cellulitis|osteomyelitis|pyelo|cholangitis|meningitis|tubercul|viral|zoster|herpes|\bhiv\b|fung|appendicitis|diverticulitis|cystitis|endocarditis/i],
    ['hormone', /hormone|thyro|cortisol|adrenal|addison|cushing|insulin|glucagon|pituitar|\badh\b|vasopressin|aldoster|\bpth\b|parathyroid|prolactin|growth hormone|acromegal|testosteron|estrogen|diabetes insipidus|siadh/i],
    ['metabolic', /sodium|potassium|calcium|magnesium|phosph|acidosis|alkalosis|ketoac|glucose|osmol|ammonia|anemia|iron|b12|folate/i],
    ['toxin', /overdose|toxic|poison|drug.induced|alcohol|nsaid|acetaminophen|lithium|digoxin|statin|contrast/i],
    ['degen', /arthritis|osteoarth|degenerat|wear|osteopor|spondyl/i],
  ];
  function mechOf(text) { for (const [k, re] of MECH) if (re.test(text)) return k; return 'inflam'; }
  const ionOf = t => /potassium|\bk\b|hyperkal|hypokal/i.test(t) ? 'K' : /sodium|hyponat|hypernat/i.test(t) ? 'Na' : /calcium|hypercalc|hypocalc/i.test(t) ? 'Ca' : /magnes/i.test(t) ? 'Mg' : /phosph/i.test(t) ? 'PO₄' : 'H';
  const TXC = [
    ['cpr', /\bcpr\b|compressions|cardiac arrest/i], ['dialysis', /dialys|crrt|cvvh|hemodialysis|plasma exchange|plasmapheresis/i],
    ['insulin', /insulin/i], ['abx', /antibiot|cillin|cef[a-z]+|vancomycin|meropenem|piperacillin|metronidazole|doxycycline|azithro|levoflox|cipro|nitrofurantoin|antimicrob|antiviral|acyclovir|antifung|source control/i],
    ['fluids', /fluid|crystalloid|saline|bolus|lactated|ringer|albumin|volume|hydrat/i], ['fluidsB', /transfus|red cells|\bprbc\b|\brbc\b|blood products|platelets|plasma\b|\bffp\b|cryo|massive transfusion|whole blood/i],
    ['pressor', /norepinephrine|vasopressor|pressor|phenylephrine|epinephrine infusion|vasopressin infusion/i],
    ['diuretic', /furosemide|diuretic|bumetanide|thiazide|torsemide|chlorthalidone|spironolactone|acetazolamide|mannitol/i],
    ['steroid', /steroid|hydrocortisone|prednison|methylpred|dexameth|fludrocort|budesonide|cortisone/i],
    ['scope', /endoscop|\begd\b|ercp|colonoscop|banding|clip|sclerother|cystoscop|bronchoscop|arthroscop/i],
    ['fixation', /\borif\b|\bplate\b|\bscrews?\b|intramedullary nail|\bnail\b(?! bed)|fixation|arthroplasty|joint replacement|hip replacement|knee replacement|spinal fusion|\bfusion\b|pinning|k.?wire/i],
    ['reduce', /closed reduction|open reduction|reduc(e|tion)( of)?( the)? (fracture|joint|dislocation|shoulder|hip|elbow|knee|patella|finger|ankle)|realign|relocat|traction/i], ['splint', /splint|cast|sling|brace|boot|immobili|collar|crutch|non.?weight|walker/i],
    ['surgery', /surger|surgical|operat|resect|ectomy|otomy|repair|decompress|laminect|discectomy|fasciotomy|amputat|debride|transplant|bypass|graft|ligation|excision|tips\b/i],
    ['drain', /drain|aspirat|paracentesis|thoracentesis|nephrostomy|catheter|foley|tap\b|chest tube|stent/i],
    ['anticoagL', /alteplase|tenecteplase|thromboly|\btpa\b|\btnk\b/i], ['anticoag', /heparin|enoxaparin|apixaban|rivaroxaban|warfarin|anticoag|dabigatran|argatroban/i],
    ['reverse', /naloxone|antidote|reversal|vitamin k|protamine|idarucizumab|andexanet|prothrombin complex|\bpcc\b|acetylcysteine|\bnac\b|flumazenil|charcoal|fomepizole|octreotide for/i],
    ['acid', /\bppi\b|pantoprazole|omeprazole|esomeprazole|famotidine|proton pump/i],
    ['immune', /ivig|immunoglobulin|rituximab|immunosuppress|infliximab|adalimumab|biologic|cyclophosphamide|azathioprine|mycophenol|tacrolimus|eculizumab/i],
    ['hormoneR', /levothyrox|thyroxine|desmopressin|ddavp|testosterone|estrogen|growth hormone|replacement|calcitriol|vitamin d\b|liothyronine/i],
    ['block', /methimazole|propylthiouracil|\bptu\b|beta.?block|propranolol|metoprolol|esmolol|labetalol|alpha.?block|phenoxybenzamine|doxazosin|cabergoline|bromocriptine|octreotide|ketoconazole|metyrapone|cinacalcet|bisphosph|zoledron|alendron|denosumab|calcitonin|tolvaptan|allopurinol|rasburicase|antiemetic|ondansetron/i],
    ['relax', /nitro|hydralazine|nicardipine|clevidipine|amlodipine|vasodilat|antihypertens|lower the bp|magnesium sulfate|baclofen|tamsulosin|muscle relax|bronchodilat|albuterol/i],
    ['electrolyte', /potassium|kcl|calcium gluconate|calcium chloride|magnesium|phosphate|bicarbonate|hypertonic|3%|sodium|electrolyte|dextrose|glucose|thiamine|iron|b12|folate|zinc/i],
    ['oxygen', /oxygen|o2\b|intubat|ventilat|bipap|cpap|airway|high.?flow/i],
    ['analgesia', /analges|pain relief|morphine|fentanyl|ketamine|acetaminophen|ibuprofen|nsaid|opioid|nerve block|lidocaine|ice\b|rest\b|elevat/i],
    ['rehab', /physio|physical therapy|rehab|exercise|strength|range of motion|mobiliz|occupational|stretch|weight.?bearing|walk/i],
    ['assess', /\babc\b|airway, breathing|monitor|assess|exam|history|labs|imaging|\bct\b|mri|ultrasound|x.?ray|ecg|blood gas|cultures|check|neuro check|screen|consult|refer|educat|counsel|follow.?up|stop the|hold the|avoid/i],
  ];
  const FIRST = [['assess', /^(volume (exam|status)|airway|abc|a-?b-?c|assess|monitor|check|blood gas|labs?\b|history|exam|confirm|look for|stop |hold |avoid |patient education|education|consult|refer|cbc|bmp|cmp|coag|type and|blood culture|cultures|lactate|ecg|ekg|ct\b|mri|ultrasound|x-?ray|imaging|pocus|bladder scan|urinalysis|urine|serial|neuro check|vbg|abg|poc|point-of-care|glasgow|score|stool|biopsy|lp\b|lumbar puncture|eeg|emg|nerve conduction|echo|duplex|doppler|(urgent )?upper gi (contrast|series)|contrast (study|swallow)|barium|npo\b|nothing by mouth)/i],
    ['drain', /^(nasogastric|orogastric|gastric|ng) tube|^ngt\b/i], ['surgery', /^ladd\b/i],
    ['glucose', /dextrose|^glucose infusion|\bd50\b|\bd10\b|glucose gel|oral glucose|glucagon/i]];
  // The picture of a treatment comes from its NAME. Its reason is not read: "no traction", "volume of the pelvis" or "blood pressure"
  // in the reason once gave a pelvic binder an IV bag. NAME is read from top to bottom, then the simulator's own key, then TXC.
  const NAME = [
    ['insulin', /^(iv |low-dose |basal |subcut(aneous)? basal |potassium first, then )?insulin|^\d+ units insulin/i],
    // names that carry a word of another treatment
    ['stop', /^(stop|hold)(?! dialysis; 3%|.*(inflow|dantrolene|reverse$))/i], ['diuretic', /^loop diuretic/i], ['lab', /^calcium, pth/i], ['iron', /^replace iron/i], ['scope', /^barrett/i], ['electrolyte', /^(iv )?(phosphate|potassium) replacement/i], ['feed', /^lactase/i], ['water', /^d5w/i],
    ['steroid', /^stress-dose/i], ['generic', /^ursodiol|^neostigmine/i], ['splint', /splint after the release/i], ['assess', /neurotoxicity \(ice\)|sun protection|^refer|^call a |^plan (the|to)|airway, breathing, circ|hand washing|remove the central line|underlying cause|treat the cause|fewer and smaller|surveillance|manometry|tube out, then|^wash the wound|deworm|bladder diary|catheters$|no more cath|^look at the throat/i],
    ['bloodlet', /phlebotomy|venesection/i], ['drain', /^needling|larger catheter|double-j|radiofrequency/i], ['scope', /encrusted stent/i], ['fixation', /^external frame|\bfusion\b/i], ['restrict', /fluid restriction/i], ['water', /free water/i],
    ['abx', /\bTB treatment|artesunate|HIV treatment|echinocandin|amphotericin|itraconazole|albendazole|rifaximin|carbapenem|tinidazole|pylori eradication|chest infection|vancomycin|antibiotics\b.*culture/i],
    ['immune', /anakinra|tocilizumab|etanercept|hydroxychloroquine|methotrexate once|apremilast|steroid-refractory/i], ['relax', /\bace inhibitor (or|if)|captopril|^treat a bp/i], ['hormoneR', /hormone therapy|contraceptive pill|combined oral|letrozole|\bhcg\b|gnrh|braces rarely|vitamin d3?\b(?!.*(iron|lact|tamin))/i],
    ['vitamin', /thiamine|folic acid \d|hydroxocobalamin|vitamins? b12/i], ['acid', /^ppi\b/i], ['analgesia', /^pain medicine|^rest, ice and elevation/i], ['anticoag', /^vte prophylaxis/i], ['electrolyte', /^phosphate binder|calcium infusion|^urea, salt/i], ['feed', /^fiber/i], ['rehab', /^lifestyle|^weight loss/i],
    ['lab', /^24-h|vein sampling|antiphospholipid|fluid balance every/i], ['fluidsB', /^antigen-negative/i], ['factor', /^platelets(,|$| for| under)(?! liver)/i], ['fluids', /^fluids and electro|^lactated ringer|^sedation and paralysis/i], ['temp', /bowel bag/i], ['antibody', /^vaccinate/i], ['oxygen', /^support breathing/i], ['surgery', /^urology: the def|^ablation|^access surgeon/i],
    ['fluids', /^stop dialysis; 3%/i], ['drain', /^stop the inflow/i], ['generic', /^stop the trigger, dantrolene/i], ['reverse', /^stop (all )?anticoag/i],
    ['splint', /held still|no traction|head padded|flat, log roll|harness|strap below|taping|patellar tap|\bshoe\b|unload|off the area|crutch|collar|halo\b|pelvic binder|positioning$|heel cushions/i],
    ['stop', /^(stop|hold|avoid|no injections|cut the opioid|lower the immuno|lower or stop|review medicines|no throwing|less running|next time:)/i],
    // tests: the machine that takes the picture, or the tubes in the analyzer
    ['temp', /warm(ing)? (the patient|room)|rewarm|keep him warm|^blankets|cooling/i],
    ['drain', /^(aspirate|draw off|draw the fluid|take fluid|needle aspiration|hip aspiration|diagnostic paracentesis|paracentesis|large-volume paracentesis|bone marrow aspirate|fine-needle|incision and drainage|cut and drain|drain\b|pair:|percutaneous (image|nephro|chole)|suprapubic|urethral catheter|three-way|nasogastric|put a catheter|continuous suction|rectal tube|washout of the tendon|warm saline rectal|bladder pressure)/i],
    ['scope', /^(endoscop|upper endoscopy|urgent endoscopy|colonoscop|ercp|cystoscop|bronchoscop|arthroscop|barrett|rubber band)|variceal band|\bpoem\b|small scope|eus-guided/i],
    ['cath', /emboliz|embolectomy|angioplasty|\bstent\b|\btips\b|\btace\b|declot|interventional radiology/i],
    ['scan', /^(non-contrast |contrast |adrenal ct|air or saline enema|ophthalmology|ct\b|mri\b|mrcp|pituitary mri|prostate mri|right upper quadrant|abdominal (ultra|x)|thyroid ultra|renal ultra|kidney ultra|bedside fast|duplex|echo|ultrasound|erect chest|x-ray|belly x-ray|bladder scan|dexa\b|sestamibi|ga-68|barium|upper gi|voiding cysto|gastric emptying scint|formal visual fields|look at the retina|dilated eye)|\bpet\b|elastography|\bflourosc|contrast enema/i],
    ['ecg', /^(12-lead )?ecg\b|cardiac monitor|^look at the ecg/i],
    ['lab', /electrophoresis|cytometry|\bpcr\b|antibody test|antigen|serology|genotyp|gene test|genetic test|karyotyp|chromosome|\bcoombs|antiglobulin|\btests?\b|\b(acetaminophen|erythropoietin|apixaban|antitrypsin) level|\bLFTs\b|\btsh\b|hba1c|random cortisol|^prolactin|\bratio\b|24-?h(our)? urine|blood (film|smear)|^repeat|lipase|triglycerides and|transferrin|bilirubin,|anti-xa|pregnancy ranges|^group, screen|type and (screen|crossmatch)|^crossmatch|red cell typing|blood cultures|cultures?\b|urinalys|urine (electrolytes|na\b|albumin|osmol)|osmolality|^serial|electrolytes(,| every)|sodium every|^cbc|^bmp|blood gas|blood count|^glucose, hba|igf-1|metanephrines|methylmalonic|anti-?body and|^platelets, |mixing study|factor xii|hemoglobin studies|sodium and hemoglobin|draw again|treat no number|trust the repeat|wait for the|check (glucose|cortisol)|bedside glucose|glucose tolerance|breath test|^vital signs|three early morning|biops|fib-4|gastrin|ceruloplasmin|alpha-fetoprotein|\bafp\b|crab:|histoplasma|parasite count|stool |calcium, pth|clumped/i],
    // the rest by what is done
    ['dialysis', /dialys|\bcrrt\b|plasma exchange|lower the ammonia|red cell exchange|exchange transfusion/i],
    ['chemo', /chemo|radiotherap|radiation|radioactive iodine|\bi-131\b|oncolog|treat the cancer|\batra\b|hydroxyurea|imatinib|tyrosine kinase|azacitidine|r-chop|cancer (center|team)|atezolizumab|radiosurgery|denosumab before|ruxolitinib|methotrexate for|total neoadjuvant/i],
    ['light', /phototherapy/i], ['antibody', /vaccine|immune globulin|antivenom|antibody infusion|bezlotoxumab|digoxin.*fab/i],
    ['factor', /cryoprecipitate|fibrinogen|tranexamic|clotting factor|factor (viia|viii|ix)|bypassing agent|von willebrand|emicizumab|caplacizumab|desmopressin (to stop bleed|for bleed)|thrombopoietin|^platelets\b|vitamin k|\bpcc\b|\bffp\b|fresh frozen|plasma only/i],
    ['pressor', /norepinephrine|vasopressor|vasopressin 0|blood pressure support|keep the map|terlipressin/i],
    ['fluidsB', /red cells?|transfus|\b1:1:1\b|irradiated|blood products/i],
    ['feed', /\bfeed|feeding|feeds\b|nutrition|\bdiet\b|\btpn\b|protein and calories|low-fat food|food with|lactose|triple meal|lactase|pancreatic enzymes/i],
    ['surgery', /open the (neck )?wound|remove the (meckel|tumor|kidney|diseased|trapezium)|pyeloplasty|close the fistula|silo or|reattach|tendon transfer|kyphoplasty|release\b|telescoping|appendectomy|pull-through|kasai|\bladd\b|myotomy|whipple|laparo|resect|reconstruct|repair|decompress|debride|excision|thyroidectomy|adrenalectomy|surgical|surgery|operat|transplant|washout/i],
    ['reverse', /acetylcysteine|fomepizole|protamine|succimer|chelat|deferasirox|leucovorin|folinic|charcoal|naloxone|sugammadex|hydroxocobalamin for cyan/i],
    ['fixation', /arthroplast|(shoulder|hip|knee) replacement|fix the (fracture|loose)|two pins|spine to pelvis/i],
    ['reduce', /into the socket|counter-pull|pull (along|on)|jaw down and back|palm down|facets|joint surface exactly|\btongs\b|realign|relocat|closed reduction|open reduction|halter|steady pull/i],
    ['iron', /\biron\b(?!.*(chelat|remov))/i],
    ['rehab', /exercis|stretch|early (movement|walking)|walking from|keep moving|graded|pelvic floor|physical therapy|range of motion|stay active|lifestyle|weight loss program|^weight loss/i],
    ['steroid', /steroid|hydrocortisone|prednisol|prednison|methylpred|dexameth|fludrocort|budesonide|cortisone/i],
    ['oxygen', /oxygen|ventilat|intubat|\bairway\b|proning|breathing$/i],
  ];
  // the keys that several simulators share (the injury simulator names its treatments this way)
  const KEYED = {reduce: 'reduce', traction: 'reduce', plate: 'fixation', nail: 'fixation', screws: 'fixation', kwire: 'fixation', rods: 'fixation', arthro: 'fixation', tkr: 'fixation', exfix: 'fixation', cast: 'splint', splint: 'splint', boot: 'splint', sling: 'splint', brace: 'splint', harness: 'splint', fasciotomy: 'surgery', repair: 'surgery', kypho: 'surgery', arthroscopy: 'scope', drain: 'surgery', factor: 'factor', rest: 'analgesia', inject: 'steroid'};
  function txAnim(name, why, key) {
    const n = name.trim();
    for (const [k, re] of NAME) if (re.test(n)) return k;
    for (const [k, re] of FIRST) if (re.test(n)) return k;
    for (const [k, re] of TXC) if (re.test(n)) return k;
    if (KEYED[key]) return KEYED[key];
    return /\b(explain|reassur|counsel|teach|tell the|send the|plan |find |isolat|catch the|hematology|consult|watch|wait|compare|bundle|\bicu\b|no treatment|call )/i.test(n) ? 'assess' : 'generic';
  }
  const scanKind = t => /retina|visual field|eye|ophthal/i.test(t) ? 'eye' : /\bmri\b|mrcp/i.test(t) ? 'mri' : /ultrasound|\bus\b|echo|duplex|fast\b|bladder scan|elastography|eus/i.test(t) ? 'us' : /x.?ray|barium|enema|contrast study|cysto|dexa|upper gi/i.test(t) ? 'xray' : 'ct';
  const TXMAP = {vitamin: ['tx_electrolyte', {title: 'The missing vitamin is replaced: the cells can use their fuel and divide again'}], bloodlet: ['tx_drain', {col: '#c8242c'}],
    water: ['tx_fluids', {title: 'Free water: the high sodium comes down slowly and the shrunken cells fill again'}], lab: ['tests', {kind: 'lab'}], ecg: ['tests', {kind: 'ecg'}], iron: ['tx_electrolyte', {ion: 'Fe', title: 'Iron is given: the bone marrow can build red cells again'}], fluidsB: ['tx_fluids', {blood: true}], anticoagL: ['tx_anticoag', {lysis: true}], hormoneR: ['tx_hormone', {}], glucose: ['tx_electrolyte', {ion: 'Glc', title: 'Glucose is given: the blood level rises and the brain gets its fuel back'}]};
  function txStep(t, i, ctx) {
    const k = txAnim(t.n, t.why, t.k), m = TXMAP[k], key = m ? m[0] : 'tx_' + k, p = Object.assign({drug: t.n, n: short(t.n, 60)}, m ? m[1] : {});
    if (k === 'vitamin') p.ion = /thiamine/i.test(t.n) ? 'B₁' : /folic/i.test(t.n) ? 'B₉' : 'B₁₂';
    if (k === 'bloodlet') p.title = short(t.n, 60) + ': blood is taken off, so there are fewer cells, or less iron, in the body';
    if (k === 'restrict' || k === 'drain' && !/catheter|nephrostomy|stent/i.test(t.n)) p.title = short(t.n, 110);
    if (/^pelvic binder/i.test(t.n)) p.title = 'Pelvic binder: the open ring closes, and there is less room for blood to collect';
    if (k === 'scan') { p.kind = scanKind(t.n); p.title = short(t.n, 110); if (window.WalkScan && p.kind !== 'eye') { const w = window.WalkScan.of(ctx.sim, p.kind, t.n, ctx.title || ''); p.reg = w.reg; p.fnd = w.fnd; } }
    if (k === 'lab') { p.title = short(t.n, 110); p.lines = [...t.n.replace(/\([^)]*\)/g, '').split(/,\s*(?:and )?|;\s*| and | plus | \+ /).map(x => x.trim()).filter(x => x && x.length < 34).slice(0, 3), 'Result on its way']; }
    if (k === 'stop') p.title = short(t.n, 90);
    if (k === 'temp') p.cool = /cool/i.test(t.n);
    if (k === 'chemo') p.ray = /radio|rays|i-131/i.test(t.n) && !/chemo/i.test(t.n);
    if (k === 'cath') p.plug = /emboliz(?!.*(stent|embolectomy))|\btace\b/i.test(t.n) && !/embolectomy/i.test(t.n);
    if (k === 'antibody') p.vac = /vaccine/i.test(t.n);
    if (k === 'feed') { p.weak = 1; p.title = short(t.n, 90); }
    if (k === 'electrolyte') { p.ion = /bicarb|alkali/i.test(t.n) ? 'HCO₃' : ionOf(t.n) !== 'H' ? ionOf(t.n) : ionOf(t.why || ''); p.down = /binder|lower|remove/i.test(t.n); if (p.ion === 'HCO₃') p.title = 'Bicarbonate is given: it takes up acid in the blood and the pH comes back up'; }
    if (k === 'drain' && /(gastric|ng) tube|ngt\b/i.test(t.n)) { p.title = 'A tube through the nose empties the stomach: the pressure falls and vomiting settles'; p.col = '#8ab04a'; }
    if (k === 'assess') { p.items = [t.n, ...(ctx.dx || []).slice(0, 3)].map(x => short(x, 240)); p.v = ctx.mon; }
    if (k === 'fixation') p.kind = /arthroplast|replacement|hemiarthro/i.test(t.n) ? 'replace' : /fusion/i.test(t.n) ? 'fusion' : /nail|intramedullary|cephalomedullary|\bim\b/i.test(t.n) ? 'nail' : /external (fixat|frame)|\bex.?fix/i.test(t.n) || t.k === 'exfix' ? 'frame' : /pinning|k.?wire|\bpins?\b/i.test(t.n) ? 'wire' : /screw/i.test(t.n) && !/plate/i.test(t.n) ? 'screw' : 'plate';
    if (k === 'splint' && ctx.mt && !/fracture|dislocate/.test(ctx.mt)) p.soft = 1;
    if (k === 'reduce') p.joint = ctx.mt === 'dislocate' && !/realign/i.test(t.n) || /socket|counter-pull|on the finger|jaw|palm down|relocat/i.test(t.n) ? 1 : 0;
    if (/rasburicase/i.test(t.n)) p.title = 'Rasburicase breaks uric acid down into a form that dissolves and leaves with the urine';
    if (k === 'relax' && /bronch|albuterol|ipratrop|tiotrop/i.test(t.n)) p.title = short(t.n, 60) + ': the muscle round the airways lets go and air gets out again';
    if (k === 'surgery') p.organ = [...whereOf(t.n), ...(ctx.org || [])].find(n => ORGART[n]);
    if (k === 'scope' || k === 'surgery' || k === 'fixation') p.title = short(t.n, 60) + ': ' + (k === 'scope' ? 'treated through the scope' : k === 'fixation' ? 'the pieces are held in place with metal' : 'the problem is removed or repaired');
    return {t: short(t.n, 70), lv: k === 'assess' && !/^(stop|hold|avoid|patient education|education)\b/i.test(t.n.trim()) ? 'Checks and tests' : 'Treatment', anim: key in A || (window.CaseWalk && key in window.CaseWalk.anims) ? key : 'tx_generic', p, d: esc(t.why || ''), tx: true, sy: {k: 'tx', i, tx: t.k}};
  }
  // which test to draw from the words
  function testKind(s) { return /\bct\b|ct scan|cta\b|ct angio/i.test(s) ? 'ct' : /\bmri\b|mra\b/i.test(s) ? 'mri' : /ultrasound|\bus\b|echo|doppler|duplex|fast\b|pocus/i.test(s) ? 'us' : /x.?ray|radiograph|(plain|chest|abdominal|spine|skull|hip|pelvis|neck) films?\b|\bkub\b/i.test(s) ? 'xray' : /\becg\b|\bekg\b/i.test(s) ? 'ecg' : /endoscop|\begd\b|colonoscop|ercp|cystoscop|scope/i.test(s) ? 'scope' : /emg|nerve conduction|\bncs\b/i.test(s) ? 'nerve' : 'lab'; }

  // ---------------------------------------------------------------- building the steps for one case
  // reference ranges (US units) to flag a value high or low from its number
  const REF = [[/glucose|^glu/i, 70, 140], [/^ph\b/i, 7.35, 7.45], [/hco3|bicarb|^co2|total co2/i, 22, 28], [/anion gap|^ag\b/i, 4, 12], [/^k\b|potassium/i, 3.5, 5], [/^na\b|sodium/i, 135, 145],
    [/^cl\b|chloride/i, 98, 107], [/creat|^cr\b/i, 0.6, 1.2], [/bun|urea/i, 7, 20], [/^hb\b|hgb|hemoglobin|haemoglobin/i, 12, 17.5], [/wbc|white/i, 4, 11], [/plt|platelet/i, 150, 400],
    [/lact/i, 0, 2], [/^ca\b|calcium/i, 8.5, 10.5], [/^mg\b|magnes/i, 1.7, 2.4], [/phos/i, 2.5, 4.5], [/inr/i, 0.8, 1.2], [/lipase/i, 0, 160], [/bili/i, 0.1, 1.2], [/^alt\b/i, 7, 56], [/^ast\b/i, 10, 40],
    [/album/i, 3.5, 5], [/tsh/i, 0.4, 4.5], [/hydroxybut|ketone|^ket/i, 0, 0.6], [/osm/i, 275, 295], [/^ck\b|creatine kinase/i, 0, 300], [/ammonia/i, 15, 45], [/pco2|paco2/i, 35, 45], [/po2|pao2/i, 80, 100],
    [/troponin/i, 0, 0.04], [/ferritin/i, 30, 300], [/mcv/i, 80, 100], [/fibrinogen/i, 200, 400], [/d-?dimer/i, 0, 0.5], [/crp/i, 0, 10], [/procalc/i, 0, 0.5], [/free t4|ft4|^t4/i, 0.8, 1.8], [/cortisol/i, 5, 25], [/pth/i, 15, 65], [/uric|urate/i, 3.5, 7.2]];
  function flag(v, n = '') { const s = String(v); if (/↑|\bhigh\b|raised|elevated/i.test(s)) return 'hi'; if (/↓|\blow\b/i.test(s)) return 'lo';
    const r = REF.find(([re]) => re.test(String(n).trim())), m = s.match(/-?\d+(\.\d+)?/); if (!r || !m) return ''; const x = +m[0]; return x > r[2] ? 'hi' : x < r[1] ? 'lo' : ''; }
  // a case without a table of vital signs: the numbers its own words give, so that a patient in shock never lies next to a normal monitor
  function spoken(s) {
    const v = {}, set = (k, re) => { const m = s.match(re); if (m) v[k] = +m[1]; return m; };
    const bp = set('sbp', /\b(?:BP|blood pressure)(?: of| is| falls to| was)? (\d{2,3})\/(\d{2,3})\b/i); if (bp) v.dbp = +bp[2];
    set('hr', /\b(?:HR|heart rate|pulse)(?: of| is| only| was)? (\d{2,3})\b(?! ?(?:%|over))/i); set('spo2', /\b(?:SpO2|SpO₂|oxygen saturation)(?: of| is| was)? (\d{2,3}) ?%/i); set('rr', /\b(?:RR|respiratory rate|breathing)(?: of| at| is)? (\d{1,2})\b(?! ?(?:%|times a week))/i);
    const t = s.match(/\btemperature(?: of| is| was)? (\d{2,3}(?:\.\d)?)(?: ?° ?| )?([CF])?/i); if (t) { const x = +t[1], c = /f/i.test(t[2] || '') || x > 60 ? (x - 32) / 1.8 : x; if (c > 24 && c < 44) v.temp = Math.round(c * 10) / 10; }
    return v;
  }
  function build(cfg, id) {
    const raw = cfg.get(id); if (!raw) return null;
    let c; try { c = cfg.norm(raw); } catch (e) { console.warn('walkgen norm', e); return null; }
    if (!c) return null;
    // casescn.js names the scenes of every case; where a simulator has that table, a case without a line gets no scene (never a keyword guess)
    const tbl = (window.CASE_SCN || {})[cfg.sim]; if (tbl && !c.sc) c.sc = tbl[c.id || id] || tbl[raw.base] || {s: [], tx: 0};
    const text = [c.title, c.story, c.mech, (c.find || []).join(' '), (c.signs || []).join(' ')].join(' ');
    const mt = c.mechKind || c.sc?.k || mechOf([c.title, c.mech].join(' ')), said = c.v && (c.v.hr != null || c.v.sbp != null) ? null : spoken([c.story, ...(c.signs || []), ...(c.find || [])].join('. ')), v = {...said, ...c.v}, some = !!said && Object.keys(said).length > 0;
    const hasV = v.hr != null || v.sbp != null;
    // plain: the case says nothing about vital signs, so the monitor in the picture shows ordinary ones and no page may quote them
    const mon = {hr: v.hr ?? (some ? null : 82), rr: v.rr ?? (some ? null : 16), spo2: v.spo2 ?? (some ? null : 97), bp: v.sbp ? v.sbp + '/' + (v.dbp ?? Math.round(v.sbp * .6)) : some ? null : '122/76', temp: v.temp, ...(said && !some ? {plain: 1} : {})};
    const distress = (v.hr > 110 || v.sbp < 95 || v.rr > 24 || v.spo2 < 92) ? .6 : 0;
    const steps = [];
    // 1 the patient
    steps.push({t: 'The patient', lv: 'The patient', anim: 'patient', p: {...mon, signs: (c.signs?.length ? c.signs : c.find || []).slice(0, 4).map(s => short(s, 240)), distress, o2: v.spo2 && v.spo2 < 92 ? 'nc' : null, posture: mon.rr > 24 ? 'semi' : null}, d: esc(c.story || ''), ...(c.signs?.length && c.signs.join('').length > 330 ? {li: c.signs.map(esc)} : {}), sy: {k: 'wide'}});
    // 2-3 what goes wrong: the sim's own scenes first
    const ms = sentences(c.mech), sc = c.noScene ? [] : matchScenes(c.title, [c.mech, c.story].join(' '));
    // healing scenes belong after the treatment, not under "what goes wrong"
    const healS = c.sc ? null : sc.find(s => /heal|remodel|recover/i.test(s.title)), sc2 = c.mechKind ? [] : sc.filter(s => s !== healS);
    // a case can name its own scenes: sc = {s: [cell scene id or null, organ scene id], k: mechanism kind, tx: 0 = leave out the scene's treatment,
    // p: {title, lb: [labels], what, gland, target, h, gauge, dir} = the case's own words on the mechanism picture}
    const own = c.sc && c.sc.s, rng = c.sc?.r || [], cellS = own ? sceneById(own[0]) : sc2.find(s => s.lv === 'Cell') || sc2[0], orgS = own ? sceneById(own[1]) : sc2.find(s => s !== cellS && s.lv !== 'Cell') || (sc2[1] !== cellS ? sc2[1] : null);
    const mp = {m: mt, ion: ionOf(text), dir: /hypo|deficien|insufficien|failure|low |too little|addison|myxedema|destroyed|after (thyroid|adrenal)|removed/i.test(c.title + ' ' + c.mech) ? 'low' : 'high',
      fluid: /urin|ureter|bladder|kidney|renal|prostat/i.test(text) ? 'urine' : /bile|biliar|gallbladder|cholang|jaund/i.test(text) ? 'bile' : null, stone: /stone|calcul/i.test(text), ...(c.sc?.p || {})};
    const half = Math.max(1, Math.ceil(ms.length / 2));
    const cellD = esc(ms.slice(0, half).join(' ') || c.mech || c.title), orgD = esc(ms.slice(half).join(' ') || (c.find || []).slice(0, 2).join('. '));
    if (cellS) { const n = cellS.steps.length; steps.push({t: 'What goes wrong: ' + short(cellS.title, 60), lv: cellS.lv === 'Cell' ? 'Cell level' : cellS.lv + ' level', anim: 'scene', p: {id: cellS.id, from: rng[0]?.[0] ?? 0, to: rng[0]?.[1] ?? Math.max(0, Math.min(n - 1, Math.ceil(n * .6) - 1))}, d: cellD, sy: {k: 'cause'}}); }
    else steps.push({t: 'What goes wrong', lv: 'Cell level', anim: 'mech', p: {...mp}, d: cellD, sy: {k: 'cause'}});
    if (orgS) steps.push({t: 'How it spreads: ' + short(orgS.title, 60), lv: orgS.lv + ' level', anim: 'scene', p: {id: orgS.id, from: rng[1]?.[0] ?? 0, to: rng[1]?.[1]}, d: orgD, sy: {k: 'organ'}});
    else if (cellS && cellS.steps.length > 2 && !rng[0]) steps.push({t: 'How it spreads', lv: 'Tissue level', anim: 'scene', p: {id: cellS.id, from: Math.ceil(cellS.steps.length * .6) - 1}, d: orgD, sy: {k: 'organ'}});
    else steps.push({t: 'Where it shows up', lv: 'Organ level', anim: 'body', p: {where: c.where || whereOf(c.title + ' ' + c.mech), side: c.side, lines: (c.find?.length ? c.find : c.signs || []).slice(0, 4), title: short(c.title, 80) + ': where it is and what it causes'}, d: orgD, sy: {k: 'organ'}});
    // 4 the body's reaction, when the numbers show it
    if (hasV && (distress || v.temp >= 38 || v.hr > 100)) {
      const L = []; if (v.hr > 100) L.push('Heart rate ' + v.hr + ': the heart speeds up to keep output'); if (v.sbp && v.sbp < 100) L.push('BP ' + mon.bp + ': too little pressure, so the vessels squeeze'); if (v.rr > 22) L.push('Breathing ' + v.rr + '/min: blowing off acid or chasing oxygen'); if (v.temp >= 38) L.push('Temperature ' + (v.temp * 1.8 + 32).toFixed(1) + ' °F: the body is fighting infection or inflammation');
      steps.push({t: 'How the body reacts', lv: 'Whole body', anim: 'reflex', p: {hr: v.hr, vaso: v.sbp < 100, breath: v.rr > 22, lines: L.slice(0, 3), title: 'The body fights back: nerves and hormones push the heart, vessels and breathing'}, d: esc(L.join('. ') + (L.length ? '.' : '')), sy: {k: 'find', i: 0}});
    }
    // 5 what you find
    const labs = (c.labs || []).map(([n, val, f]) => [n, String(val).replace(/\s*\(.*$/, ''), f || flag(val, n)]);
    steps.push({t: 'What you find', lv: 'Exam and labs', anim: 'findings', p: {signs: (c.find?.length ? c.find : c.signs || []).slice(0, 5), labs: labs.slice(0, 7)}, li: (c.find?.length ? c.find : c.signs || []).slice(0, 6).map(esc), sy: {k: 'find', i: 1}});
    // 6 tests
    // a diagnosis made from the story and the exam alone: no blood tubes or scan in the picture
    const bed = c.bedside && c.dx?.length && (c.find || c.signs || []).length;
    if (bed) steps.push({t: 'How the diagnosis is made', lv: 'Tests', anim: 'findings', p: {title: 'Made from the story and the exam', signs: (c.find?.length ? c.find : c.signs).slice(0, 4).map(x => short(x, 240)), labs: []}, li: c.dx.map(x => String(x).replace(/^clinical( diagnosis)?\b[.;]?\s*/i, '')).filter(Boolean).map(x => esc(x[0].toUpperCase() + x.slice(1))), d: 'The story and the exam are enough. A test is added only when something does not fit.', sy: {k: 'test'}});
    else if (c.dx?.length) { const k = testKind(c.dx.join(' ')); steps.push({t: 'Tests that confirm it', lv: 'Tests', anim: 'tests', p: {kind: k, ...(window.WalkScan ? window.WalkScan.of(cfg.sim, k, c.title, c.dx.join(' ')) : {}), lines: labs.slice(0, 4).map(([n, val]) => n + ' ' + val), title: short(c.dx.find(l => testKind(l) === k) || c.dx[0], 180)}, li: c.dx.slice(0, 5).map(esc), sy: {k: 'test'}}); }
    // 7.. treatments
    const ctx = {sim: cfg.sim, title: c.title, dx: c.dx, mon, mt};
    // txfit.js of a simulator: the name and the reason of a shared treatment in the words of this patient ({case: {key: [name, reason]}})
    { const fit = (window.TXFIT || {})[id] || {}; for (const t of c.tx || []) { const f = fit[t.k]; if (f) { if (f[0]) t.n = f[0] + (t.also || ''); if (f[1]) t.why = f[1] + (t.more || ''); } } }
    const seenTx = new Set(); (c.tx || []).filter(t => t.n && !seenTx.has(t.n) && seenTx.add(t.n)).slice(0, 7).forEach((t, i) => steps.push(txStep(t, i, ctx)));
    // the whole treatment as an ordered list, when the case has one
    if (c.plan?.length) { const at = steps.findIndex(s => s.tx); steps.splice(at < 0 ? steps.length : at, 0, {t: 'The treatment, in order', lv: 'Treatment', anim: 'findings', p: {title: 'The treatment, in order', signs: c.plan.map((x, i) => (i + 1) + '. ' + x), labs: []}, li: c.plan.map(esc), sy: {k: 'wide'}}); }
    // the scene's treatment switch, when the cell scene has one: show the treatment working at cell level
    if (cellS?.tx && c.sc?.tx !== 0 && (c.tx || []).length) { let at = steps.findIndex(s => s.tx && s.anim !== 'tx_assess'); if (at < 0) at = steps.findIndex(s => s.tx); steps.splice(at + 1, 0, {t: 'Inside the cells: ' + short(cellS.tx.on, 50), lv: 'Cell level', anim: 'scene', p: {id: cellS.id, from: Math.max(0, cellS.tx.at ?? cellS.steps.length - 1), to: cellS.tx.to, tx: 1}, d: cellS.tx.d, tx: true, sy: {k: 'tx', i: 0, tx: c.tx[0]?.k}}); }
    if (healS) steps.push({t: 'Healing: ' + short(healS.title, 60), lv: healS.lv + ' level', anim: 'scene', p: {id: healS.id, from: 0, per: 3.6}, d: esc(healS.steps.map(x => x.t).join(' → ')), sy: {k: 'after'}});
    // last: afterward
    const after = c.after || {};
    if (hasV) {
      const S = []; const a = (n, k, col, lo, hi, unit = '') => { if (v[k] == null) return; const b = after[k] ?? (k === 'hr' ? 84 : k === 'sbp' ? 118 : k === 'rr' ? 16 : k === 'spo2' ? 97 : v[k]); if (Math.abs(b - v[k]) < 1) return; S.push({n, a: v[k], b, col, lo, hi, unit}); };
      a('HR', 'hr', '#5fe08a', 30, 180); a('SBP', 'sbp', '#ff9ab0', 40, 200); a('RR', 'rr', '#ffe066', 0, 50); a('SpO₂', 'spo2', '#5fd0ff', 60, 100, '%');
      steps.push({t: 'What to watch afterward', lv: 'Afterward', anim: S.length ? 'trend' : 'heal', p: {series: S, marks: (c.tx || []).slice(0, 3).map((t, i) => ({at: (i + 1) / 4, n: short(t.n, 150)})), xlab: 'Hours after treatment starts'}, d: esc(c.watch || ''), tip: c.pearl ? '🩺 ' + esc(c.pearl) : '', sy: {k: 'after'}});
    } else steps.push({t: 'Afterward', lv: 'Afterward', anim: 'heal', p: {what: c.heal ? 'Healing' : 'Function', stages: c.stages, where: c.where || whereOf(c.title + ' ' + c.mech)}, d: esc(c.watch || (c.comp?.length ? 'Watch for: ' + c.comp.slice(0, 3).join('; ') + '.' : '')), tip: c.pearl ? '🩺 ' + esc(c.pearl) : '', sy: {k: 'after'}});
    if (cfg.tune) try { cfg.tune(steps, c, raw); } catch (e) { console.warn('walkgen tune', e); }   // a simulator can swap in its own pictures
    if (window.StepScan) try { window.StepScan.fit(cfg.sim, steps, raw, cfg.pics && cfg.pics(raw)); } catch (e) { console.warn('step scans', e); }   // the right scan for this problem
    // every step says which part of the 3D model it moves to
    for (const s of steps) s.three = s.three || ({wide: 'The whole patient', cause: 'Close-up on the problem', organ: 'The organ around it', find: 'Where the findings are', test: 'What the test looks at', tx: 'The treatment on the model', heal: 'The problem as it heals', after: 'Back to the whole view'})[s.sy.k];
    return {title: c.title, steps, _c: c, _raw: raw};
  }

  function setup(cfg) {
    window.WalkGen.cfg = cfg;
    const go = () => {
      if (!window.CaseWalk) return false;
      window.CaseWalk.register({sim: cfg.sim, host: cfg.host, current: cfg.current, anims: A,
        build: id => build(cfg, id),
        sync: (steps, i, cur) => { const s = steps[i]; if (!s || !cfg.sync) return; try { cfg.sync(s.sy || {}, cur._raw, i, s); } catch (e) { console.warn('walkgen sync', e); } },
        reset: cur => { try { cfg.reset && cfg.reset(cur._raw); } catch (e) {} },
        unfollow: () => { try { cfg.unfollow && cfg.unfollow(); } catch (e) {} },
        closed: () => { try { cfg.close && cfg.close(); } catch (e) {} }});
      return true;
    };
    if (!go()) { const t = setInterval(() => { if (go()) clearInterval(t); }, 300); }
  }
  window.WalkGen = {setup, build, anims: A, mechOf, txAnim, txStep, matchScenes, short, sentences};
  // the shared animations are also there for the walkthroughs that are written by hand
  const put = () => { if (window.CaseWalk) { for (const k in A) if (!(k in window.CaseWalk.anims)) window.CaseWalk.anims[k] = A[k]; return true; } return false; };
  if (!put()) { const t = setInterval(() => { if (put()) clearInterval(t); }, 300); }
})();
