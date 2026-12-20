// "▶ What's happening" close-ups, shared by every ANATOMY simulator.
// Animated, step-by-step scenes of what is going on at the cell level, then the tissue and organ level, with a
// treatment switch that shows how the cells and organ react with and without it.
// Each simulator ships cellscn.js, which pushes scene objects into window.CellScenes:
//   {id, title, lv:'Cell'|'Tissue'|'Organ', kw:/regex matched against what is on screen/, zin:'id', zout:'id',
//    steps:[{t:'Step title', d:'What is happening'}], tx:{on:'With X', off:'Without', d:'what the drug does', at:stepIndex},
//    draw(G)}   G = drawing kit below; virtual canvas is 1000 x 600.
// This file adds the panel (movable, resizable, bottom sheet on phones), a button in the clinical tab's study dock,
// and a "▶ Show me" chip on the simulator's own info cards when the card names something a scene covers.
(() => {
  if (window.CellView) return;
  const SC = window.CellScenes = window.CellScenes || [];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const here = (location.pathname.match(/\/([^/]+)\/(index\.html)?$/) || [])[1] || 'sim';
  const W = 1000, H = 600, TAU = Math.PI * 2;

  // ---------- drawing kit ----------
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
  function kit(ctx) {
    const G = {ctx, W, H, TAU, hash, clamp, lerp, ease, t: 0, step: 0, lab: true};
    G.rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
    G.bg = (c1, c2) => { const g = ctx.createRadialGradient(W / 2, H * .45, 40, W / 2, H / 2, 620); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
    // soft organic outline around an ellipse
    G.blobPath = (x, y, rx, ry, seed = 1, wob = .05, n = 28) => {
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = i / n * TAU, k = 1 + wob * (Math.sin(a * 3 + seed + G.t * .7) * .6 + Math.sin(a * 5 + seed * 2 - G.t * .5) * .4);
        const px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
    };
    G.cell = (x, y, rx, ry, o = {}) => {
      const fill = o.fill || '#d98a8a', edge = o.edge || '#8a3e4a', a = o.alpha ?? 1;
      ctx.save(); ctx.globalAlpha *= a;
      G.blobPath(x, y, rx, ry, o.seed || x * .01 + y * .02, o.wob ?? .05);
      const g = ctx.createRadialGradient(x - rx * .3, y - ry * .35, 2, x, y, Math.max(rx, ry) * 1.1);
      g.addColorStop(0, o.hi || G.mix(fill, '#ffffff', .35)); g.addColorStop(.7, fill); g.addColorStop(1, G.mix(fill, '#000000', .25));
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = o.lw || 3; ctx.strokeStyle = edge; ctx.stroke();
      if (o.nuc !== false) {
        const nx = x + (o.nx || 0) * rx, ny = y + (o.ny || 0) * ry, nr = Math.min(rx, ry) * (o.nr || .32);
        const gn = ctx.createRadialGradient(nx - nr * .3, ny - nr * .3, 1, nx, ny, nr);
        gn.addColorStop(0, o.nhi || '#9a7fc8'); gn.addColorStop(1, o.nuc || '#5a3f8a');
        ctx.beginPath(); ctx.ellipse(nx, ny, nr * 1.1, nr, .3, 0, TAU); ctx.fillStyle = gn; ctx.fill();
        ctx.fillStyle = 'rgba(40,20,70,.6)'; ctx.beginPath(); ctx.arc(nx + nr * .2, ny - nr * .1, nr * .28, 0, TAU); ctx.fill();
      }
      if (o.org) { // organelles: mitochondria specks
        for (let i = 0; i < o.org; i++) {
          const a = hash(i + x) * TAU, r = .45 + hash(i * 3 + y) * .4, px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r;
          ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.fillStyle = o.mito || '#c0603a'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.2, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
      }
      ctx.restore();
    };
    G.mix = (a, b, u) => {
      const p = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
      u = clamp(u); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], u)).toString(16).padStart(2, '0')).join('');
    };
    G.dot = (x, y, r, col, glow = 0, a = 1) => {
      ctx.save(); ctx.globalAlpha *= a;
      if (glow) { ctx.shadowColor = col; ctx.shadowBlur = glow; }
      const g = ctx.createRadialGradient(x - r * .35, y - r * .35, .5, x, y, r);
      g.addColorStop(0, G.mix(col, '#ffffff', .55)); g.addColorStop(1, col);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
    };
    G.ion = (x, y, sym, col, r = 9, a = 1) => {
      G.dot(x, y, r, col, 6, a);
      if (r >= 8 && G.lab) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#10141a'; ctx.font = `700 ${Math.round(r * .95)}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sym, x, y + .5); ctx.restore(); }
    };
    // red blood cell (biconcave)
    G.rbc = (x, y, r = 14, ang = 0, col = '#c8242c', a = 1) => {
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang); ctx.scale(1, .82);
      const g = ctx.createRadialGradient(0, 0, r * .15, 0, 0, r);
      g.addColorStop(0, G.mix(col, '#000000', .25)); g.addColorStop(.45, G.mix(col, '#000000', .1)); g.addColorStop(.75, G.mix(col, '#ffffff', .15)); g.addColorStop(1, G.mix(col, '#000000', .3));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore();
    };
    G.platelet = (x, y, r = 6, act = 0, a = 1) => {
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.fillStyle = '#e9c46a'; ctx.strokeStyle = '#b08a2a'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      const n = 10; for (let i = 0; i <= n; i++) { const an = i / n * TAU, k = 1 + act * (i % 2 ? .9 : -.1); ctx.lineTo(Math.cos(an) * r * k, Math.sin(an) * r * .7 * k); }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    };
    G.wbc = (x, y, r = 22, a = 1, col = '#e8e2f2') => {
      G.cell(x, y, r, r * .92, {fill: col, edge: '#9a8ab8', nuc: false, alpha: a, wob: .09, seed: x});
      ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#6a4aa0';
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x - r * .3 + i * r * .3, y + Math.sin(i * 2) * r * .2, r * .22, 0, TAU); ctx.fill(); }
      ctx.restore();
    };
    // phospholipid bilayer from (x1,y1) to (x2,y2)
    G.membrane = (x1, y1, x2, y2, o = {}) => {
      const len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1), th = o.th || 26, sp = o.sp || 9;
      ctx.save(); ctx.translate(x1, y1); ctx.rotate(ang); ctx.globalAlpha *= o.alpha ?? 1;
      ctx.fillStyle = o.core || 'rgba(240,210,150,.35)'; ctx.fillRect(0, -th / 2 + 4, len, th - 8);
      ctx.strokeStyle = 'rgba(200,170,110,.7)'; ctx.lineWidth = 1.2;
      for (let s = sp / 2; s < len; s += sp) { ctx.beginPath(); ctx.moveTo(s, -th / 2 + 4); ctx.lineTo(s + 1, -2); ctx.moveTo(s, th / 2 - 4); ctx.lineTo(s - 1, 2); ctx.stroke(); }
      for (let s = sp / 2; s < len; s += sp) { G.dot(s, -th / 2 + 3, 4, o.head || '#e4b04a'); G.dot(s, th / 2 - 3, 4, o.head || '#e4b04a'); }
      ctx.restore();
    };
    // protein channel / pump embedded in a horizontal membrane at x,y; open 0..1
    G.channel = (x, y, o = {}) => {
      const col = o.col || '#4aa8d8', open = o.open ?? 1, h = o.h || 44, w = o.w || 34;
      ctx.save(); ctx.translate(x, y); ctx.rotate(o.ang || 0); ctx.globalAlpha *= o.alpha ?? 1;
      const gap = 3 + open * 7;
      for (const s of [-1, 1]) {
        const g = ctx.createLinearGradient(s * gap, 0, s * (gap + w / 2), 0); g.addColorStop(0, G.mix(col, '#ffffff', .3)); g.addColorStop(1, G.mix(col, '#000000', .3));
        ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(s > 0 ? gap : -gap - w / 2, -h / 2, w / 2, h, 8) : ctx.rect(s > 0 ? gap : -gap - w / 2, -h / 2, w / 2, h); ctx.fill();
      }
      if (o.x) { ctx.strokeStyle = '#ff4040'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, -14); ctx.lineTo(14, 14); ctx.moveTo(14, -14); ctx.lineTo(-14, 14); ctx.stroke(); }
      ctx.restore();
    };
    G.arrow = (x1, y1, x2, y2, col = '#ffffff', w = 3, a = 1) => {
      ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const an = Math.atan2(y2 - y1, x2 - x1), s = 6 + w * 2;
      ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(an - .45) * s, y2 - Math.sin(an - .45) * s); ctx.lineTo(x2 - Math.cos(an + .45) * s, y2 - Math.sin(an + .45) * s); ctx.closePath(); ctx.fill(); ctx.restore();
    };
    G.label = (x, y, text, tx, ty, o = {}) => {
      if (!G.lab || (o.a ?? 1) < .05) return;
      ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.font = `${o.b ? 700 : 600} ${o.fs || 15}px system-ui,sans-serif`;
      const tw = ctx.measureText(text).width, px = 7, bh = (o.fs || 15) + 9;
      tx = tx ?? x; ty = ty ?? y;
      if (tx !== x || ty !== y) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke(); G.dot(x, y, 2.5, '#ffffff'); }
      const bx = clamp(tx - tw / 2 - px, 4, W - tw - 2 * px - 4), by = clamp(ty - bh / 2, 4, H - bh - 4);
      ctx.fillStyle = o.bg || 'rgba(8,14,20,.82)'; ctx.strokeStyle = o.col || 'rgba(127,214,232,.8)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, tw + 2 * px, bh, 7) : ctx.rect(bx, by, tw + 2 * px, bh); ctx.fill(); ctx.stroke();
      ctx.fillStyle = o.col || '#e8f6fa'; ctx.textBaseline = 'middle'; ctx.fillText(text, bx + px, by + bh / 2 + .5); ctx.restore();
    };
    G.text = (x, y, s, o = {}) => { ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.fillStyle = o.col || '#e8eef5'; ctx.font = `${o.w || 600} ${o.fs || 16}px system-ui,sans-serif`; ctx.textAlign = o.al || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); ctx.restore(); };
    // particles flowing along a path f(u)->[x,y]; draw(x,y,i,u)
    G.flow = (n, seed, f, speed, draw) => { for (let i = 0; i < n; i++) { const u = ((hash(i + seed) + G.t * speed) % 1 + 1) % 1; const [x, y] = f(u, i); draw(x, y, i, u); } };
    // particles drifting inside a box
    G.swarm = (n, seed, x, y, w, h, draw, j = 6) => { for (let i = 0; i < n; i++) { const px = x + hash(i * 2 + seed) * w + Math.sin(G.t * (.7 + hash(i + seed * 3)) + i) * j, py = y + hash(i * 2 + 1 + seed) * h + Math.cos(G.t * (.6 + hash(i * 5 + seed)) + i * 1.7) * j; draw(px, py, i); } };
    // longitudinal vessel / tube between x1 and x2 at y with radius r
    G.tube = (x1, x2, y, r, o = {}) => {
      const g = ctx.createLinearGradient(0, y - r, 0, y + r);
      g.addColorStop(0, o.wall || '#b5555f'); g.addColorStop(.12, o.lum || '#4a1218'); g.addColorStop(.5, G.mix(o.lum || '#4a1218', '#ffffff', .08)); g.addColorStop(.88, o.lum || '#4a1218'); g.addColorStop(1, o.wall || '#b5555f');
      ctx.fillStyle = g; ctx.fillRect(x1, y - r, x2 - x1, 2 * r);
      ctx.fillStyle = o.wall || '#b5555f'; ctx.fillRect(x1, y - r - (o.wt || 10), x2 - x1, o.wt || 10); ctx.fillRect(x1, y + r, x2 - x1, o.wt || 10);
    };
    G.glow = (x, y, r, col, a = .5) => { ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, G.rgba(col, a)); g.addColorStop(1, G.rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); };
    G.pulse = (f = 1, ph = 0) => .5 + .5 * Math.sin(G.t * TAU * f + ph);
    // point at fraction u along a polyline [[x,y],...]
    G.along = (pts, u) => {
      let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
      let s = clamp(u) * L; for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const k = seg[i] ? s / seg[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } s -= seg[i]; }
      return pts[0];
    };
    // smooth shaded tube (vessel, duct, gut loop) along a polyline: wall colour, lumen colour, radius
    G.duct = (pts, r, o = {}) => {
      const wall = o.wall || '#b5555f', lum = o.lum || '#4a1218', a = o.a ?? 1;
      ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } const l = pts[pts.length - 1]; ctx.lineTo(l[0], l[1]); };
      path(); ctx.strokeStyle = G.mix(wall, '#000000', .45); ctx.lineWidth = 2 * r + (o.wt || 10) * 2 + 3; ctx.stroke();
      path(); ctx.strokeStyle = wall; ctx.lineWidth = 2 * r + (o.wt || 10) * 2; ctx.stroke();
      path(); ctx.strokeStyle = G.mix(wall, '#ffffff', .18); ctx.lineWidth = 2 * r + (o.wt || 10) * .8; ctx.stroke();
      if (!o.solid) { path(); ctx.strokeStyle = lum; ctx.lineWidth = 2 * r; ctx.stroke(); path(); ctx.strokeStyle = G.mix(lum, '#ffffff', .12); ctx.lineWidth = r * .7; ctx.stroke(); }
      ctx.restore();
    };
    // speckled tissue texture inside a rectangle (looks like parenchyma under a lens)
    G.tissue = (x, y, w, h, col, seed = 1, n = 160, a = 1) => {
      ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
      for (let i = 0; i < n; i++) { const px = x + hash(i * 3 + seed) * w, py = y + hash(i * 7 + seed * 2) * h, r = 3 + hash(i + seed * 5) * 9; ctx.fillStyle = G.rgba(G.mix(col, i % 3 ? '#000000' : '#ffffff', .25), .35); ctx.beginPath(); ctx.ellipse(px, py, r, r * .7, hash(i) * 3, 0, TAU); ctx.fill(); }
      ctx.restore();
    };
    // dark readout box with lines [[text, colour], ...]
    G.readout = (x, y, w, lines, fs = 16) => {
      ctx.fillStyle = 'rgba(5,10,14,.86)'; ctx.fillRect(x, y, w, 16 + lines.length * (fs + 12));
      lines.forEach(([s, c], i) => G.text(x + 14, y + 22 + i * (fs + 12), s, {al: 'left', fs, col: c || '#e8eef5'}));
    };
    G.wave = (x, y, w, h, fn, col = '#5fe08a', lw = 2.5, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const u = i / 120, v = fn(u); i ? ctx.lineTo(x + u * w, y - v * h) : ctx.moveTo(x + u * w, y - v * h); } ctx.stroke(); ctx.restore(); };
    G.bar = (x, y, w, h, v, col, lab) => { ctx.save(); ctx.fillStyle = 'rgba(8,14,20,.8)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = col; ctx.fillRect(x, y + h * (1 - clamp(v)), w, h * clamp(v)); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.strokeRect(x, y, w, h); ctx.restore(); if (lab) G.text(x + w / 2, y + h + 14, lab, {fs: 12}); };
    return G;
  }

  // ---------- panel ----------
  const css = `#cvpan{position:fixed;z-index:9996;left:70px;top:56px;width:min(760px,calc(100vw - 20px));height:min(640px,calc(100vh - 70px));height:min(640px,calc(100dvh - 70px));
min-width:280px;min-height:300px;max-width:calc(100vw - 8px);max-height:calc(100vh - 8px);display:none;flex-direction:column;background:rgba(9,14,20,.98);color:#e6eef4;
border:1px solid #3a5566;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.6);font:14px/1.45 system-ui,-apple-system,sans-serif;overflow:hidden;resize:both}
#cvpan.on{display:flex}
#cvpan .hd{display:flex;align-items:center;gap:6px;padding:7px 9px;background:#13222d;border-bottom:1px solid #253542;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}
#cvpan .hd select{flex:1;min-width:0;background:#0c151c;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:5px 6px;font:600 14px system-ui,sans-serif}
#cvpan button{background:#1c2c38;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:5px 10px;font:13.5px system-ui,sans-serif;cursor:pointer;white-space:nowrap}
#cvpan button:hover{background:#24404f}#cvpan button.on{background:#14394a;border-color:#2bc4e0}
#cvpan button.tx{border-color:#5fd08a}#cvpan button.tx.on{background:#173d26;border-color:#5fd08a}
#cvpan button:disabled{opacity:.4;cursor:default}
#cvpan .lv{font:700 11px system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#0a1218;background:#7fd6e8;border-radius:6px;padding:2px 6px;flex:none}
#cvpan .cvw{position:relative;flex:1 1 auto;min-height:150px;background:#05090d}
#cvpan canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y}
#cvpan .zm{position:absolute;top:6px;right:6px;display:flex;gap:5px}
#cvpan .zm button{background:rgba(12,22,30,.88);font-size:12.5px;padding:4px 8px}
#cvpan .ctl{display:flex;gap:6px;align-items:center;padding:7px 9px;border-top:1px solid #1e2d38;flex-wrap:wrap}
#cvpan .ctl .dots{display:flex;gap:4px;flex:1;justify-content:center;min-width:60px}
#cvpan .ctl .dots i{width:9px;height:9px;border-radius:50%;background:#2a3d4a;cursor:pointer}#cvpan .ctl .dots i.on{background:#7fd6e8}#cvpan .ctl .dots i.done{background:#3f7f90}
#cvpan .nar{padding:8px 11px 11px;overflow-y:auto;max-height:34%;flex:none;border-top:1px solid #1e2d38;overscroll-behavior:contain}
#cvpan .nar b{color:#7fd6e8;font-size:15px}#cvpan .nar p{margin:4px 0 0}
#cvpan .nar .txd{margin-top:6px;background:#12301e;border-left:3px solid #5fd08a;padding:5px 8px;border-radius:4px}
#cvpan .nar .ctx{font-size:12px;color:#9fb3c2;margin-top:6px}
#cvpan .grip{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#3a5566 50%,#3a5566 60%,transparent 60%,transparent 70%,#3a5566 70%,#3a5566 80%,transparent 80%)}
.cvchip{display:block;width:max-content;max-width:100%;margin:4px 4px 2px 0;background:#10202a;color:#e6eef4;border:1px solid #5fd08a;border-radius:14px;padding:3px 10px;font:600 12.5px system-ui,sans-serif;cursor:pointer}
.cvchip:hover{background:#173d26}
.sdock button.cv,.studyrow button.cv{border-color:#5fd08a}.sdock button.cv:hover,.studyrow button.cv:hover{background:#173d26}
@media(max-width:600px){#cvpan{left:4px!important;right:4px;width:auto!important;top:auto!important;bottom:4px;height:min(80vh,640px)!important;height:min(80dvh,640px)!important;resize:none}
#cvpan .cvw{flex:none;aspect-ratio:5/3;min-height:0}#cvpan .nar{max-height:none;flex:1 1 auto}#cvpan button{padding:6px 9px}}`;

  let pan, cv, ctx, G, cur = null, step = 0, sv = [], txOn = false, txv = 0, play = false, playT = 0, raf = 0, t0 = performance.now(), tPrev = 0, ctxHit = '';
  const scenes = () => SC.filter(s => !s.sim || s.sim === here);
  const byId = id => scenes().find(s => s.id === id);

  function build() {
    if (pan) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    pan = document.createElement('div'); pan.id = 'cvpan'; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', "What's happening close-up");
    pan.innerHTML = `<div class="hd"><span class="lv">Cell</span><select aria-label="Choose a close-up"></select><button type="button" class="x" aria-label="Close" title="Close">✕</button></div>
<div class="cvw"><canvas></canvas><div class="zm"></div></div>
<div class="ctl"><button type="button" class="bk" aria-label="Back">◀ Back</button><button type="button" class="pl" title="Play the steps automatically">▶ Auto</button><span class="dots"></span>
<button type="button" class="lb on" title="Show or hide labels">Labels</button><button type="button" class="tx" hidden></button><button type="button" class="nx">Next ▶</button></div>
<div class="nar" aria-live="polite"></div><div class="grip" aria-hidden="true"></div>`;
    document.body.appendChild(pan);
    cv = pan.querySelector('canvas'); ctx = cv.getContext('2d'); G = kit(ctx);
    const q = s => pan.querySelector(s);
    q('.x').onclick = close;
    q('select').onchange = e => load(e.target.value);
    q('.bk').onclick = () => go(step - 1);
    q('.nx').onclick = () => go(step + 1);
    q('.pl').onclick = () => { play = !play; playT = 0; q('.pl').classList.toggle('on', play); q('.pl').textContent = play ? '⏸ Pause' : '▶ Auto'; };
    q('.lb').onclick = () => { G.lab = !G.lab; q('.lb').classList.toggle('on', G.lab); };
    q('.tx').onclick = () => { txOn = !txOn; ui(); };
    pan.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(step + 1); else if (e.key === 'ArrowLeft') go(step - 1); else if (e.key === 'Escape') close(); });
    cv.addEventListener('click', () => go(step + 1));
    drag(); new ResizeObserver(size).observe(q('.cvw'));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && pan.classList.contains('on')) loop(); });
  }
  function size() {
    const r = cv.parentElement.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d));
  }
  function fill() {
    const sel = pan.querySelector('select'), list = scenes(), g = {};
    for (const s of list) (g[s.group || s.lv] = g[s.group || s.lv] || []).push(s);
    const sug = suggest(), pf = pref ? pref.ids.map(byId).filter(Boolean) : [];
    sel.innerHTML = (pf.length ? `<optgroup label="${esc(pref.label)}">${pf.map(s => `<option value="${s.id}">🩸 ${esc(s.title)}</option>`).join('')}</optgroup>` : '') +
      (sug.length ? `<optgroup label="Matches what's on screen">${sug.map(s => `<option value="${s.id}">★ ${esc(s.title)}</option>`).join('')}</optgroup>` : '') +
      Object.entries(g).map(([k, a]) => `<optgroup label="${esc(k)}${a[0].group ? '' : ' level'}">${a.map(s => `<option value="${s.id}">${esc(s.title)}</option>`).join('')}</optgroup>`).join('');
    if (cur) sel.value = cur.id;
  }
  function load(id) {
    const s = byId(id) || scenes()[0]; if (!s) return;
    cur = s; step = 0; sv = s.steps.map((_, i) => i === 0 ? 1 : 0); txOn = false; txv = 0; t0 = performance.now(); playT = 0;
    if (s.init) s.init(G);
    fill(); ui();
  }
  function go(i) {
    if (!cur) return; i = clamp(i, 0, cur.steps.length - 1); if (i === step) return; step = i; playT = 0;
    if (cur.tx && cur.tx.at != null && step < cur.tx.at) txOn = false;
    ui();
  }
  function ui() {
    const q = s => pan.querySelector(s), s = cur;
    q('.lv').textContent = s.lv;
    q('.dots').innerHTML = s.steps.map((_, i) => `<i class="${i === step ? 'on' : i < step ? 'done' : ''}" title="Step ${i + 1}: ${esc(s.steps[i].t)}"></i>`).join('');
    q('.dots').querySelectorAll('i').forEach((el, i) => el.onclick = () => go(i));
    q('.bk').disabled = step === 0; q('.nx').disabled = step === s.steps.length - 1;
    const tb = q('.tx'), txAvail = s.tx && (s.tx.at == null || step >= s.tx.at);
    tb.hidden = !s.tx; tb.disabled = !txAvail; if (s.tx) { tb.textContent = txOn ? '✓ ' + s.tx.on : s.tx.on; tb.classList.toggle('on', txOn); tb.title = txAvail ? 'Switch the treatment on or off and watch the cells react' : 'Available from step ' + (s.tx.at + 1); }
    const zm = q('.zm'); zm.innerHTML = '';
    for (const [k, lab] of [['zout', '− Zoom out'], ['zin', '+ Zoom in']]) if (s[k] && byId(s[k])) { const b = document.createElement('button'); b.type = 'button'; b.textContent = lab + ': ' + byId(s[k]).lv; b.title = byId(s[k]).title; b.onclick = () => load(s[k]); zm.appendChild(b); }
    const st = s.steps[step];
    q('.nar').innerHTML = `<b>${step + 1}/${s.steps.length} · ${esc(st.t)}</b><p>${st.d}</p>` + (s.tx && txOn ? `<div class="txd"><b style="color:#7fe0a0;font-size:13.5px">${esc(s.tx.on)}:</b> ${s.tx.d}</div>` : '') +
      (step === 0 && s.src ? `<div class="ctx">${esc(s.src)}</div>` : '');
  }
  function loop() {
    cancelAnimationFrame(raf);
    const fr = now => {
      if (!pan.classList.contains('on') || document.hidden) return;
      const dt = Math.min(.05, (now - (tPrev || now)) / 1000); tPrev = now;
      for (let i = 0; i < sv.length; i++) sv[i] += ((i <= step ? 1 : 0) - sv[i]) * Math.min(1, dt * 2.6);
      txv += ((txOn ? 1 : 0) - txv) * Math.min(1, dt * 1.6);
      if (play) { playT += dt; if (playT > 7.5) { if (step < cur.steps.length - 1) go(step + 1); else { play = false; const b = pan.querySelector('.pl'); b.classList.remove('on'); b.textContent = '▶ Auto'; } } }
      draw((now - t0) / 1000); raf = requestAnimationFrame(fr);
    };
    tPrev = 0; raf = requestAnimationFrame(fr);
  }
  function draw(t) {
    const cw = cv.width, ch = cv.height; if (!cur || cw < 2) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05090d'; ctx.fillRect(0, 0, cw, ch);
    const s = Math.min(cw / W, ch / H); ctx.setTransform(s, 0, 0, s, (cw - W * s) / 2, (ch - H * s) / 2);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    G.t = t; G.step = step; G.on = i => i < 0 ? 1 : ease(sv[i] ?? 0); G.only = i => ease(sv[i] ?? 0) * (1 - ease(sv[i + 1] ?? 0)); G.tx = ease(txv); G.n = cur.steps.length;
    try { cur.draw(G); } catch (e) { console.warn('cellview', cur.id, e); }
    ctx.restore();
  }
  function drag() {
    const hd = pan.querySelector('.hd'), grip = pan.querySelector('.grip');
    const key = 'cv:pos:' + here; let sx, sy, ox, oy, ow, oh, mode = '';
    try { const p = JSON.parse(localStorage.getItem(key) || 'null'); if (p && innerWidth > 600) Object.assign(pan.style, {left: p.l + 'px', top: p.t + 'px', width: p.w + 'px', height: p.h + 'px'}); } catch (e) {}
    const save = () => { try { const r = pan.getBoundingClientRect(); localStorage.setItem(key, JSON.stringify({l: r.left, t: r.top, w: r.width, h: r.height})); } catch (e) {} };
    const down = (e, m) => { if (innerWidth <= 600 && m === 'move') return; if (e.target.closest('select,button')) return; mode = m; const r = pan.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; ow = r.width; oh = r.height; e.target.setPointerCapture?.(e.pointerId); e.preventDefault(); };
    const mv = e => {
      if (!mode) return; const dx = e.clientX - sx, dy = e.clientY - sy;
      if (mode === 'move') { pan.style.left = clamp(ox + dx, 4 - ow + 80, innerWidth - 80) + 'px'; pan.style.top = clamp(oy + dy, 0, innerHeight - 40) + 'px'; }
      else { pan.style.width = Math.max(280, ow + dx) + 'px'; pan.style.height = Math.max(300, oh + dy) + 'px'; }
    };
    const up = () => { if (mode) { mode = ''; save(); } };
    hd.addEventListener('pointerdown', e => down(e, 'move')); grip.addEventListener('pointerdown', e => down(e, 'size'));
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  // ---------- what is on screen ----------
  const HEADS = 'h2,h3,h4,.title,.ttl,.hd b,.card-title,b.name,strong.name,.et,[class$="title"],[class*="-title"],[class$="ttl"]';
  function screenText() {
    const bits = [];
    for (const h of document.querySelectorAll(HEADS)) { if (h.closest('#cvpan,#oppanel,#exam-x,.sdock') || !h.offsetParent) continue; const r = h.getBoundingClientRect(); if (r.width && r.height) bits.push(h.textContent); }
    for (const b of document.querySelectorAll('button.on,button.active,button[aria-pressed="true"],.case.on,.on[data-case],[data-p].on,option:checked')) { if (b.closest('#cvpan')) continue; bits.push(b.textContent); }
    if (window.CellViewContext) try { bits.unshift(String(window.CellViewContext() || '')); } catch (e) {}
    return bits.join(' | ').slice(0, 6000);
  }
  function suggest() {
    const txt = screenText(), out = [];
    for (const s of scenes()) { if (!s.kw) continue; const m = txt.match(new RegExp(s.kw.source, 'gi')); if (m) out.push([m.length, s]); }
    return out.sort((a, b) => b[0] - a[0]).slice(0, 4).map(x => x[1]);
  }

  // ---------- open / close ----------
  // opt = {first: [scene ids], label: 'optgroup title'} puts those scenes at the top of the chooser (used by bloodlink.js)
  let pref = null;
  function open(id, opt) {
    pref = opt && opt.first && opt.first.length ? {ids: opt.first, label: opt.label || 'Suggested'} : null;
    build();
    if (!scenes().length) return;
    pan.classList.add('on');
    if (id && byId(id)) load(id); else if (!cur) { const s = suggest(); load((s[0] || scenes()[0]).id); } else fill();
    size(); loop(); pan.querySelector('.nx').focus({preventScroll: true});
  }
  function close() { pan?.classList.remove('on'); cancelAnimationFrame(raf); play = false; }
  window.CellView = {open, close, scenes, suggest, kit};

  // study-dock / heart study-row button
  function addDockBtn() {
    for (const row of document.querySelectorAll('.sdock,.studyrow')) {
      if (row.querySelector('.cv')) continue;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cv'; b.textContent = "▶ What's happening";
      b.title = 'Animated close-ups of what is going on at the cell level, then the organ level, step by step, with and without treatment';
      b.onclick = () => open(); row.appendChild(b);
    }
  }
  // "▶ Show me" chip on the simulator's own info cards
  function floating(el) { for (let p = el; p && p !== document.body; p = p.parentElement) { const ps = getComputedStyle(p).position; if (ps === 'fixed' || ps === 'absolute') return true; } return false; }
  function chips() {
    for (const h of document.querySelectorAll(HEADS)) {
      if (h.closest('#cvpan,#oppanel,#exam-x,#expanel,.sdock,.studyrow,select') || !h.offsetParent) continue;
      const tx = h.textContent.trim();
      if (h.dataset.cvt === tx) continue;
      h.dataset.cvt = tx;
      const par = h.parentElement, ps = par && getComputedStyle(par), row = ps && /flex/.test(ps.display) && !/column/.test(ps.flexDirection) && par.children.length > 1;
      const host = row ? par : h;
      const old = host.nextElementSibling && host.nextElementSibling.classList.contains('cvchip') ? host.nextElementSibling : null; if (old) old.remove();
      if (!tx || tx.length > 120 || !floating(h)) continue;
      const s = scenes().find(s => s.kw && s.kw.test(tx)); if (!s) continue;
      const c = document.createElement('button'); c.type = 'button'; c.className = 'cvchip'; c.textContent = "▶ Show me what's happening"; c.title = s.title + ' (animated, ' + s.lv.toLowerCase() + ' level)';
      c.onclick = e => { e.stopPropagation(); open(s.id); };
      host.insertAdjacentElement('afterend', c);
    }
  }
  function tick() { addDockBtn(); try { chips(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setInterval(tick, 1200)); else setInterval(tick, 1200);
  if (/[?&]cell=/.test(location.search)) addEventListener('load', () => setTimeout(() => open(new URLSearchParams(location.search).get('cell')), 600));
})();
