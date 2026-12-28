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
  // pictures of organs, taken from the simulators' own 3D models by tools/art, loaded when a scene first asks for one
  const ART = {}, TINT = new Map(), ROOT = (() => { const e = document.currentScript; return new URL(/\/(blood|brain-sim|digestive|endocrine|heart|lungs|musculoskeletal|nervous-system|renal|reproductive|senses|surgery|vascular|whole|institution)\/[^/]*$/.test(e && e.src || '') ? '../' : './', e && e.src || location.href).href; })();
  const artPic = n => { let i = ART[n]; if (!i) { i = ART[n] = new Image(); i.decoding = 'async'; i.src = ROOT + 'art/' + n + '.webp?v=1'; } return i.complete && i.naturalWidth ? i : null; };
  const artTint = (n, im, col) => { const k = n + col; let c = TINT.get(k); if (!c) { c = document.createElement('canvas'); c.width = im.naturalWidth >> 1; c.height = im.naturalHeight >> 1; const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); if (TINT.size > 40) TINT.clear(); TINT.set(k, c); } return c; };
  function kit(ctx) {
    const G = {ctx, W, H, TAU, hash, clamp, lerp, ease, t: 0, step: 0, lab: true};
    // realistic look (shared switch in animlook.js): the helpers below add organelles that move, jostling lipids,
    // tumbling blood cells, cellular tissue texture and microscope lighting; scenes need no change
    Object.defineProperty(G, 'real', {get: () => !!(window.AnimLook && window.AnimLook.real()), enumerable: true});
    // realistic organs: every solid-colored shape a scene fills (organs, walls, masses) is lit from the top left, darkens
    // towards its rim like a rounded body and takes on a fine tissue grain. Works by watching the path as it is built.
    // G._rw switches it on only while a scene draws (labels, readouts and panels are left flat).
    G._rw = false;
    // simple look (2026-12-21, Alex: Simple looked the same as Realistic apart from grayer light): a flat textbook
    // diagram. While a scene draws, shaded fills (gradients) become one flat color, big solid shapes get a crisp dark
    // outline and soft shadows are dropped, so Simple is clearly a clean diagram and Realistic the lifelike view.
    {
      const flat = g => { const st = g && g.__st; if (!st || !st.length) return null;
        if (st.some(x => /rgba?\(/.test(x[1]) && /,\s*0(\.0+)?\s*\)$/.test(x[1]))) return null;   // glows that fade out keep their fade
        let b = st[0]; for (const x of st) if (Math.abs(x[0] - .55) < Math.abs(b[0] - .55)) b = x; return b[1]; };
      for (const k of ['createRadialGradient', 'createLinearGradient', 'createConicGradient']) {
        const o = ctx[k]; if (typeof o !== 'function') continue;
        ctx[k] = function (...a) { const g = o.apply(this, a), add = g.addColorStop; g.__st = []; g.addColorStop = function (off, col) { g.__st.push([off, String(col)]); return add.call(this, off, col); }; return g; };
      }
      const P = Object.getPrototypeOf(ctx), dF = Object.getOwnPropertyDescriptor(P, 'fillStyle'), dS = Object.getOwnPropertyDescriptor(P, 'strokeStyle'), dB = Object.getOwnPropertyDescriptor(P, 'shadowBlur');
      const simple = () => G._rw && !G.real;
      if (dF && dS && dB) {
        Object.defineProperty(ctx, 'fillStyle', {configurable: true, get() { return dF.get.call(this); }, set(v) { const f = simple() && typeof v === 'object' ? flat(v) : null; dF.set.call(this, f || v); }});
        Object.defineProperty(ctx, 'strokeStyle', {configurable: true, get() { return dS.get.call(this); }, set(v) { const f = simple() && typeof v === 'object' ? flat(v) : null; dS.set.call(this, f || v); }});
        Object.defineProperty(ctx, 'shadowBlur', {configurable: true, get() { return dB.get.call(this); }, set(v) { dB.set.call(this, simple() ? 0 : v); }});
      }
      G._outline = true;
    }
    {
      let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9, tex = null;
      const B = (x, y, r = 0) => { if (x - r < bx0) bx0 = x - r; if (y - r < by0) by0 = y - r; if (x + r > bx1) bx1 = x + r; if (y + r > by1) by1 = y + r; };
      const wrap = (k, f) => { const o = ctx[k]; if (typeof o !== 'function') return; ctx[k] = function (...a) { f(...a); return o.apply(this, a); }; };
      wrap('beginPath', () => { bx0 = by0 = 1e9; bx1 = by1 = -1e9; });
      wrap('moveTo', (x, y) => B(x, y)); wrap('lineTo', (x, y) => B(x, y));
      wrap('quadraticCurveTo', (a, b, x, y) => { B(a, b); B(x, y); }); wrap('bezierCurveTo', (a, b, c, d, x, y) => { B(a, b); B(c, d); B(x, y); });
      wrap('arc', (x, y, r) => B(x, y, r)); wrap('ellipse', (x, y, rx, ry) => B(x, y, Math.max(rx, ry)));
      wrap('rect', (x, y, w, h) => { B(x, y); B(x + w, y + h); G.sawBox && G.sawBox(x, y, w, h); }); wrap('roundRect', (x, y, w, h) => { B(x, y); B(x + w, y + h); G.sawBox && G.sawBox(x, y, w, h); });
      wrap('fillRect', (x, y, w, h) => { G.sawBox && G.sawBox(x, y, w, h); }); wrap('strokeRect', (x, y, w, h) => { G.sawBox && G.sawBox(x, y, w, h); });
      const grain = () => { if (tex) return tex; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 260; i++) { const x = hash(i * 1.7) * 256, y = hash(i * 2.3) * 256, r = 6 + hash(i * 3.1) * 16;
          for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { g.strokeStyle = `rgba(${i % 2 ? 40 : 230},${i % 2 ? 40 : 230},${i % 2 ? 40 : 230},.22)`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x + ox, y + oy, r, r * .8, i, 0, TAU); g.stroke();
            g.fillStyle = 'rgba(60,60,60,.35)'; g.beginPath(); g.arc(x + ox + 1, y + oy, 1.8, 0, TAU); g.fill(); } }
        return tex = ctx.createPattern(c, 'repeat'); };
      const of = ctx.fill;
      ctx.fill = function (...a) {
        const r = of.apply(this, a);
        try {
          const fs = this.fillStyle, w = bx1 - bx0, h = by1 - by0;
          if (G._rw && !G.real && G._outline && !(a[0] instanceof Path2D) && typeof fs === 'string' && this.globalAlpha >= .5 && w * h > 500 && w * h < W * H * .4) {
            this.save(); this.globalAlpha = Math.min(1, this.globalAlpha); this.strokeStyle = 'rgba(8,12,18,.6)'; this.lineWidth = 1.6; this.setLineDash([]); this.stroke(); this.restore(); return r; }
          if (!G._rw || !G.real || a[0] instanceof Path2D || typeof fs !== 'string' || fs[0] !== '#' || fs.length !== 7 || this.globalAlpha < .3 || this.globalCompositeOperation !== 'source-over') return r;
          if (w * h < 2200 || w < 30 || h < 22 || w * h > W * H * .55) return r;
          const n = parseInt(fs.slice(1), 16), lum = ((n >> 16 & 255) * .3 + (n >> 8 & 255) * .55 + (n & 255) * .15) / 255; if (lum < .1) return r;
          this.save(); this.clip(...a);
          const cx = bx0 + w * .32, cy = by0 + h * .26, R = Math.max(w, h) * .85, g = this.createRadialGradient(cx, cy, R * .05, bx0 + w / 2, by0 + h / 2, R);
          g.addColorStop(0, 'rgba(255,250,240,.2)'); g.addColorStop(.45, 'rgba(255,250,240,0)'); g.addColorStop(.8, 'rgba(20,0,10,.12)'); g.addColorStop(1, 'rgba(20,0,10,.34)');
          this.fillStyle = g; this.fillRect(bx0, by0, w, h);
          this.globalCompositeOperation = 'overlay'; this.globalAlpha *= .5; this.fillStyle = grain(); this.fillRect(bx0, by0, w, h);
          this.restore();
        } catch (e) {}
        return r;
      };
    }
    G.rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
    G.bg = (c1, c2) => { const g = ctx.createRadialGradient(W / 2, H * .45, 40, W / 2, H / 2, 620); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); if (G.real) G.depth(); };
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
      if (G.real && rx > 9) G.cyto(x, y, rx, ry, o);
      ctx.lineWidth = o.lw || 3; ctx.strokeStyle = edge; ctx.stroke();
      if (G.real && rx > 9) { ctx.save(); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,.28)'; G.blobPath(x, y, rx - 2.5, ry - 2.5, o.seed || x * .01 + y * .02, o.wob ?? .05); ctx.stroke(); ctx.restore(); }
      if (o.nuc !== false && G.real && rx > 9) G.nucleus(x + (o.nx || 0) * rx, y + (o.ny || 0) * ry, Math.min(rx, ry) * (o.nr || .32), o);
      else if (o.nuc !== false) {
        const nx = x + (o.nx || 0) * rx, ny = y + (o.ny || 0) * ry, nr = Math.min(rx, ry) * (o.nr || .32);
        const gn = ctx.createRadialGradient(nx - nr * .3, ny - nr * .3, 1, nx, ny, nr);
        gn.addColorStop(0, o.nhi || '#9a7fc8'); gn.addColorStop(1, o.nuc || '#5a3f8a');
        ctx.beginPath(); ctx.ellipse(nx, ny, nr * 1.1, nr, .3, 0, TAU); ctx.fillStyle = gn; ctx.fill();
        ctx.fillStyle = 'rgba(40,20,70,.6)'; ctx.beginPath(); ctx.arc(nx + nr * .2, ny - nr * .1, nr * .28, 0, TAU); ctx.fill();
      }
      if (o.org && !(G.real && rx > 9)) { // organelles: mitochondria specks
        for (let i = 0; i < o.org; i++) {
          const a = hash(i + x) * TAU, r = .45 + hash(i * 3 + y) * .4, px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r;
          ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.fillStyle = o.mito || '#c0603a'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.2, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
      }
      ctx.restore();
    };
    // ---- realistic-look helpers ----
    // cytoplasm: granules streaming slowly, rough ER and Golgi near the nucleus, mitochondria with cristae, all clipped to the cell
    G.cyto = (x, y, rx, ry, o = {}) => {
      const sd = o.seed || x * .01 + y * .02, a = o.alpha ?? 1, big = rx * ry > 900, fill = o.fill || '#d98a8a';
      ctx.save(); ctx.globalAlpha *= a; G.blobPath(x, y, rx, ry, sd, o.wob ?? .05); ctx.clip();
      // inner shadow towards the edge gives a rounded, translucent body
      const sh = ctx.createRadialGradient(x, y, Math.min(rx, ry) * .55, x, y, Math.max(rx, ry) * 1.02); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(20,0,10,.18)'); ctx.fillStyle = sh; ctx.fillRect(x - rx, y - ry, 2 * rx, 2 * ry);
      const n = Math.min(46, Math.round(rx * ry / 55)), gc = G.mix(fill, '#3a1020', .35);
      for (let i = 0; i < n; i++) { const an = hash(i * 3 + sd) * TAU + G.t * (.08 + hash(i + sd) * .12), r = Math.sqrt(hash(i * 7 + sd)) * .92;
        ctx.fillStyle = G.rgba(gc, .35 + hash(i * 5) * .3); ctx.beginPath(); ctx.arc(x + Math.cos(an) * rx * r + Math.sin(G.t * 1.7 + i) * .8, y + Math.sin(an) * ry * r + Math.cos(G.t * 1.3 + i) * .8, 1 + hash(i * 11 + sd) * 1.4, 0, TAU); ctx.fill(); }
      if (big && o.nuc !== false) { // rough ER sheets and Golgi stack
        const nx = x + (o.nx || 0) * rx, ny = y + (o.ny || 0) * ry, nr = Math.min(rx, ry) * (o.nr || .32);
        ctx.strokeStyle = G.rgba(G.mix(fill, '#5a1a3a', .45), .55); ctx.lineWidth = 1.4;
        for (let k = 0; k < 3; k++) { const rr = nr * (1.35 + k * .22), a0 = hash(k + sd) * TAU; ctx.beginPath(); ctx.ellipse(nx, ny, rr * 1.1, rr, .3, a0, a0 + 1.9 + Math.sin(G.t * .4 + k) * .15); ctx.stroke();
          ctx.fillStyle = 'rgba(60,20,60,.55)'; for (let j = 0; j < 7; j++) { const aa = a0 + j * .28; ctx.beginPath(); ctx.arc(nx + Math.cos(aa) * rr * 1.1, ny + Math.sin(aa) * rr, 1.1, 0, TAU); ctx.fill(); } }
        const ga = hash(sd * 9) * TAU + Math.PI, gx = nx + Math.cos(ga) * nr * 1.9, gy = ny + Math.sin(ga) * nr * 1.7;
        ctx.strokeStyle = 'rgba(230,190,120,.7)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(gx, gy + k * 3.2, nr * .55 - k * 1.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
      }
      const nm = o.org ?? (big ? Math.min(7, Math.round(rx * ry / 500)) : 0);
      for (let i = 0; i < nm; i++) { const an = hash(i + x) * TAU + Math.sin(G.t * .3 + i) * .25, r = .5 + hash(i * 3 + y) * .35, px = x + Math.cos(an) * rx * r, py = y + Math.sin(an) * ry * r;
        ctx.save(); ctx.translate(px, py); ctx.rotate(an + Math.sin(G.t * .5 + i) * .3); const mc = o.mito || '#c0603a';
        ctx.fillStyle = mc; ctx.beginPath(); ctx.ellipse(0, 0, 8, 3.8, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = G.mix(mc, '#000000', .35); ctx.lineWidth = 1; ctx.stroke();
        ctx.strokeStyle = G.rgba(G.mix(mc, '#ffffff', .5), .8); ctx.lineWidth = .9; for (let c = -5; c <= 5; c += 2.5) { ctx.beginPath(); ctx.moveTo(c, -2.8); ctx.lineTo(c + .8, c % 5 ? .6 : -.6); ctx.stroke(); }
        ctx.restore(); }
      ctx.restore();
    };
    // nucleus: envelope with pores, chromatin texture, nucleolus
    G.nucleus = (nx, ny, nr, o = {}) => {
      ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
      const gn = ctx.createRadialGradient(nx - nr * .3, ny - nr * .3, 1, nx, ny, nr * 1.1); gn.addColorStop(0, o.nhi || '#a48ad0'); gn.addColorStop(1, o.nuc || '#5a3f8a');
      ctx.beginPath(); ctx.ellipse(nx, ny, nr * 1.1, nr, .3, 0, TAU); ctx.fillStyle = gn; ctx.fill();
      ctx.save(); ctx.clip(); const sd = nx * .07 + ny * .13;
      for (let i = 0; i < 26; i++) { const an = hash(i + sd) * TAU, r = Math.sqrt(hash(i * 3 + sd)) * nr; ctx.fillStyle = `rgba(40,15,70,${.25 + hash(i * 7) * .35})`; ctx.beginPath(); ctx.ellipse(nx + Math.cos(an) * r * 1.1, ny + Math.sin(an) * r, 1.5 + hash(i * 5 + sd) * 2.5, 1.2 + hash(i) * 1.6, an, 0, TAU); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = 'rgba(35,12,60,.85)'; ctx.beginPath(); ctx.arc(nx + nr * .2, ny - nr * .1, nr * .26, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(30,10,50,.75)'; ctx.lineWidth = 2.2; ctx.setLineDash([7, 2.5]); ctx.beginPath(); ctx.ellipse(nx, ny, nr * 1.1, nr, .3, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    };
    // gentle random (Brownian) jiggle for small particles; stable per particle via its seed
    G.jig = (sd, amp = 1.6) => [Math.sin(G.t * 6.3 + sd * 12.9) * amp + Math.sin(G.t * 9.7 + sd * 3.1) * amp * .5, Math.cos(G.t * 5.9 + sd * 7.3) * amp + Math.cos(G.t * 11.3 + sd * 1.7) * amp * .5];
    // same, keyed on position (continuous, so moving particles never jump)
    G.jxy = (x, y, amp = 1.4) => [Math.sin(G.t * 6.3 + y * .21) * amp + Math.sin(G.t * 9.7 + x * .17) * amp * .5, Math.cos(G.t * 5.9 + x * .19) * amp + Math.cos(G.t * 11.3 + y * .13) * amp * .5];
    // background depth: out-of-focus particles and faint fibers drifting behind the scene
    G.depth = (col = '#ffffff') => {
      ctx.save();
      for (let i = 0; i < 22; i++) { const px = (hash(i * 3.1) * W + G.t * (4 + hash(i) * 8)) % (W + 80) - 40, py = hash(i * 7.7) * H + Math.sin(G.t * .3 + i) * 10, r = 8 + hash(i * 5.3) * 26;
        const g = ctx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, G.rgba(col, .07)); g.addColorStop(1, G.rgba(col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = G.rgba(col, .05); ctx.lineWidth = 1.5;
      for (let i = 0; i < 7; i++) { const y0 = hash(i * 13.3) * H; ctx.beginPath(); for (let x = 0; x <= W; x += 25) { const y = y0 + Math.sin(x / 90 + i + G.t * .15) * 14; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
      ctx.restore();
    };
    // microscope / endoscope finish: soft key light from the top left, vignette, fine grain
    let grain = null;
    G.post = () => {
      if (!G.real) return;
      ctx.save();
      const k = ctx.createRadialGradient(W * .3, H * .2, 20, W * .3, H * .2, W * .8); k.addColorStop(0, 'rgba(255,248,235,.07)'); k.addColorStop(1, 'rgba(255,248,235,0)'); ctx.fillStyle = k; ctx.fillRect(0, 0, W, H);
      const v = ctx.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, W * .62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.38)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
      if (!grain) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), im = g.createImageData(128, 128);
        for (let i = 0; i < im.data.length; i += 4) { const n = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = n; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); grain = ctx.createPattern(c, 'repeat'); }
      ctx.globalAlpha = .05; ctx.globalCompositeOperation = 'overlay'; ctx.translate((G.t * 37) % 128, (G.t * 53) % 128); ctx.fillStyle = grain; ctx.fillRect(-128, -128, W + 256, H + 256);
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
      if (G.real) { const [jx, jy] = G.jxy(x, y, 1.4); x += jx; y += jy;
        ctx.save(); ctx.globalAlpha *= a * .5; ctx.strokeStyle = 'rgba(150,210,255,.35)'; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.arc(x, y, r + 4, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
      G.dot(x, y, r, col, 6, a);
      if (r >= 8 && G.lab) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#10141a'; ctx.font = `700 ${Math.round(r * .95)}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sym, x, y + .5); ctx.restore(); }
    };
    // red blood cell (biconcave)
    G.rbc = (x, y, r = 14, ang = 0, col = '#c8242c', a = 1) => {
      if (G.real) { // biconcave disc that tumbles as it flows: central pallor, bright rim, soft shadow underneath
        const tum = .55 + .45 * Math.abs(Math.cos(G.t * 1.1 + ang * 2.3 + r));
        ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang);
        ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(2, 3, r, r * tum * .9, 0, 0, TAU); ctx.fill();
        ctx.scale(1, tum);
        const g = ctx.createRadialGradient(0, 0, r * .05, 0, 0, r);
        g.addColorStop(0, G.mix(col, '#ffffff', tum > .8 ? .22 : .05)); g.addColorStop(.32, G.mix(col, '#000000', .12)); g.addColorStop(.62, col); g.addColorStop(.8, G.mix(col, '#ffffff', .2)); g.addColorStop(.95, G.mix(col, '#000000', .2)); g.addColorStop(1, G.mix(col, '#000000', .45));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
        ctx.strokeStyle = G.rgba(G.mix(col, '#ffffff', .55), .55); ctx.lineWidth = r * .1; ctx.beginPath(); ctx.arc(0, 0, r * .78, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
        ctx.restore(); return;
      }
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang); ctx.scale(1, .82);
      const g = ctx.createRadialGradient(0, 0, r * .15, 0, 0, r);
      g.addColorStop(0, G.mix(col, '#000000', .25)); g.addColorStop(.45, G.mix(col, '#000000', .1)); g.addColorStop(.75, G.mix(col, '#ffffff', .15)); g.addColorStop(1, G.mix(col, '#000000', .3));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore();
    };
    G.platelet = (x, y, r = 6, act = 0, a = 1) => {
      if (G.real) { const [jx, jy] = G.jxy(x, y, .8); x += jx; y += jy; }
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.fillStyle = '#e9c46a'; ctx.strokeStyle = '#b08a2a'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      const n = 10; for (let i = 0; i <= n; i++) { const an = i / n * TAU, k = 1 + act * (i % 2 ? .9 : -.1); ctx.lineTo(Math.cos(an) * r * k, Math.sin(an) * r * .7 * k); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (G.real) { ctx.fillStyle = 'rgba(150,80,140,.75)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(Math.cos(i * 1.7) * r * .4, Math.sin(i * 2.3) * r * .25, r * .16, 0, TAU); ctx.fill(); } }
      ctx.restore();
    };
    G.wbc = (x, y, r = 22, a = 1, col = '#e8e2f2') => {
      G.cell(x, y, r, r * .92, {fill: col, edge: '#9a8ab8', nuc: false, alpha: a, wob: G.real ? .14 : .09, seed: x, org: 0});
      ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#6a4aa0';
      if (G.real) { // multilobed nucleus joined by thin strands, lilac granules
        ctx.strokeStyle = '#5a3a90'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 3; i++) { const px = x - r * .3 + i * r * .3, py = y + Math.sin(i * 2) * r * .2; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
        for (let i = 0; i < 3; i++) { const px = x - r * .3 + i * r * .3, py = y + Math.sin(i * 2) * r * .2, g = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, r * .24); g.addColorStop(0, '#9a7ad0'); g.addColorStop(1, '#4a2a80'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, py, r * .24, r * .2, i, 0, TAU); ctx.fill(); }
        ctx.fillStyle = 'rgba(200,150,220,.6)'; for (let i = 0; i < 14; i++) { const an = hash(i + x * .1) * TAU + G.t * .2, rr = (.3 + hash(i * 3) * .55) * r; ctx.beginPath(); ctx.arc(x + Math.cos(an) * rr, y + Math.sin(an) * rr * .9, 1.3, 0, TAU); ctx.fill(); }
      } else for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x - r * .3 + i * r * .3, y + Math.sin(i * 2) * r * .2, r * .22, 0, TAU); ctx.fill(); }
      ctx.restore();
    };
    // phospholipid bilayer from (x1,y1) to (x2,y2)
    G.membrane = (x1, y1, x2, y2, o = {}) => {
      const len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1), th = o.th || 26, sp = o.sp || 9;
      ctx.save(); ctx.translate(x1, y1); ctx.rotate(ang); ctx.globalAlpha *= o.alpha ?? 1;
      ctx.fillStyle = o.core || 'rgba(240,210,150,.35)'; ctx.fillRect(0, -th / 2 + 4, len, th - 8);
      if (G.real) { // fluid mosaic: lipids jostle, wavy tails, cholesterol wedged in, sugar chains (glycocalyx) on the outer face
        const wig = s => Math.sin(G.t * 3 + s * .7) * 1.3;
        ctx.strokeStyle = 'rgba(205,175,115,.75)'; ctx.lineWidth = 1.1;
        for (let s = sp / 2; s < len; s += sp) for (const side of [-1, 1]) { const hx = s + wig(s + side * 5), hy = side * (th / 2 - 3);
          for (const d of [-1.6, 1.6]) { ctx.beginPath(); ctx.moveTo(hx + d, hy); ctx.quadraticCurveTo(hx + d + wig(s * 2 + d) * 1.2, hy - side * th * .2, hx + d + wig(s + d), -side * 1.5); ctx.stroke(); } }
        ctx.fillStyle = 'rgba(250,240,200,.65)'; for (let s = sp * 2.3; s < len; s += sp * 3.7) { ctx.fillRect(s + wig(s), -th / 2 + 6, 2.4, th / 2 - 7); ctx.fillRect(s + sp * 1.5 + wig(s + 3), 1, 2.4, th / 2 - 7); }
        for (let s = sp / 2; s < len; s += sp) for (const side of [-1, 1]) G.dot(s + wig(s + side * 5), side * (th / 2 - 3) + Math.sin(G.t * 4 + s) * .6, 4, o.head || '#e4b04a');
        if (o.glyco !== false) { ctx.strokeStyle = 'rgba(150,220,170,.45)'; ctx.lineWidth = 1.3; for (let s = sp * 1.7; s < len; s += sp * 4.3) { ctx.beginPath(); let px = s, py = -th / 2 - 1; ctx.moveTo(px, py); for (let k = 1; k < 5; k++) { px += Math.sin(G.t * 1.2 + s + k) * 2.5; py -= 3.5; ctx.lineTo(px, py); } ctx.stroke(); } }
        ctx.restore(); return;
      }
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
      const rw = G._rw; G._rw = false; try { G._label(x, y, text, tx, ty, o); } finally { G._rw = rw; }
    };
    // Small screens: the 1000 x 600 picture is drawn at well under half size on a phone, so the player can grow the words
    // (G.ts, set from the real canvas size). Words never run past the edge of the picture.
    G.ts = 1;
    // Words that fit (2026-12-22, Alex: "a lot of text boxes that text wasn't fitting in perfectly"). The words grow on small
    // pictures (o.k in Step by step, G.ts in What's happening), and grown words used to run out of the boxes drawn for them,
    // over each other and off the picture. Every caption and label now takes the largest size at which it fits: whole size
    // first, then on two or three lines, then a little higher or lower, and only then smaller. The choice is kept for the
    // rest of the step (G.begin(key) starts a new one), so nothing jumps while the picture moves. A symbol of a few letters
    // on a moving particle is left alone. Boxes count only once they stand still, so growing bars never squeeze a caption.
    const fresh = key => ({on: true, key, pick: new Map(), put: [], box: [], was: new Set(), fixed: [], fixedNow: [], al: new Map(), hard: new Map(), free: new Set(), late: [], hush: false, m0: null, n: {}, at: 0});
    let FIT = {on: false}, tick = 0; const FITS = new Map(), WIDE = new Map();
    G.begin = key => {   // called before each picture is drawn; while one step fades into the next, both keep their own choices
      FIT = FITS.get(key); if (!FIT) { FITS.set(key, FIT = fresh(key)); if (FITS.size > 3) { let old = null; for (const f of FITS.values()) if (f !== FIT && (!old || f.at < old.at)) old = f; FITS.delete(old.key); } }
      FIT.at = ++tick; FIT.was = new Set(FIT.box.map(b => b.id)); FIT.box = []; FIT.put = []; FIT.late = []; FIT.fixed = FIT.fixedNow; FIT.fixedNow = []; FIT.n = {}; FIT.m0 = ctx.getTransform ? ctx.getTransform() : null;
      if (WIDE.size > 3000) WIDE.clear();
    };
    // a point of the current drawing (which may be moved or scaled) in picture units; null when the drawing is turned
    const toPic = () => { const m = ctx.getTransform(), a = FIT.m0; return Math.abs(m.b) > .01 || Math.abs(m.c) > .01 || !a || !a.a ? null : {x: (m.e - a.e) / a.a, y: (m.f - a.f) / a.d, kx: m.a / a.a, ky: m.d / a.d}; };
    G.sawBox = (x, y, w, h) => {
      if (!FIT.on || FIT.hush || FIT.box.length > 160 || Math.abs(w) < 24 || Math.abs(h) < 13 || !ctx.getTransform) return;
      const q = toPic(); if (!q) return; let x0 = q.x + x * q.kx, y0 = q.y + y * q.ky, x1 = x0 + w * q.kx, y1 = y0 + h * q.ky; if (x1 < x0) [x0, x1] = [x1, x0]; if (y1 < y0) [y0, y1] = [y1, y0];
      if (x1 - x0 < 24 || x1 - x0 > 560 || y1 - y0 < 13) return;
      FIT.box.push({x0, y0, x1, y1, id: [x0, y0, x1, y1].map(Math.round).join()});
    };
    const wide = (font, t) => { const k = font + t; let v = WIDE.get(k); if (v == null) { ctx.font = font; v = ctx.measureText(t).width; WIDE.set(k, v); } return v; };
    // words split into n lines of about the same length
    const split = (t, n) => { if (n < 2) return [t]; const ws = t.split(' '), out = []; let left = t.length;
      for (let i = n; i > 1 && ws.length > 1; i--) { const want = left / i; let ln = ws.shift(); while (ws.length > i - 1 && (ln + ' ' + ws[0]).length <= want + Math.min(5, ws[0].length / 2)) ln += ' ' + ws.shift(); out.push(ln); left -= ln.length + 1; }
      if (ws.length) out.push(ws.join(' ')); return out; };
    const CANDS = new Map(), FAR = [[2.6, 0], [-2.6, 0], [0, .55], [0, -.55], [1.6, .55], [1.6, -.55], [-1.6, .55], [-1.6, -.55], [3.8, 0], [-3.8, 0], [0, 1.05], [0, -1.05], [3, .7], [3, -.7], [-3, .7], [-3, -.7], [5.2, 0], [-5.2, 0], [5, .8], [5, -.8], [-5, .8], [-5, -.8], [7, 0], [-7, 0], [0, 1.6], [0, -1.6], [7, 1], [7, -1], [-7, 1], [-7, -1]];   // [lines down, label widths to the right]
    const cands = K => { const id = K.toFixed(2); let C = CANDS.get(id); if (C) return C; C = []; const big = [], small = [.92, .85, .78, .7];
      for (let k = K; k > 1.04; k -= .1) big.push(k); big.push(Math.min(1, K));
      for (const k of big) if (k >= K * .75) for (const n of [1, 2, 3, 4, 5, 6, 7]) C.push([k, n, 0]);
      for (const k of big) if (k >= K * .75) for (const d of [.8, -.8, 1.5, -1.5]) for (const n of [1, 2]) C.push([k, n, d]);
      // labels with a pointer line can move further, also sideways, so they do that at a readable size before they shrink
      const read = [...new Set([K, K * .86, K * .72].map(k => Math.max(k, Math.min(1, K))))];
      for (const k of read) for (const [d, e] of FAR) for (const n of [1, 2, 3]) C.push([k, n, d, e]);
      for (const k of big) if (k < K * .75) for (const n of [1, 2, 3, 4, 5, 6, 7]) C.push([k, n, 0]);
      for (const k of small) for (const n of [1, 2, 3, 4, 5, 6, 7]) C.push([k, n, 0]);
      for (const k of [1, .85]) for (const d of [.8, -.8, 1.5, -1.5, 2.2, -2.2]) for (const n of [1, 2, 3]) C.push([k, n, d]);
      CANDS.set(id, C); return C; };
    // where the words go: {ls lines, fs size, lh line step, x0 y0 x1 y1 the room they take}. pad = the frame of a label around its words
    function fitWords(x, y, s, o, pad) {
      const K = (o.k || 1) * G.ts, fs0 = o.fs || (pad ? 15 : 16), wt = o.w || (pad ? (o.b ? 700 : 600) : 600), al = pad ? 'center' : o.al || 'center', px = pad ? 7 : 0, py = pad ? 4.5 : 0;
      const make = ([k, n, d, e = 0]) => { const fs = Math.round(fs0 * k), font = `${wt} ${fs}px system-ui,sans-serif`, ls = split(s, n), lh = fs * 1.2, w = Math.max(...ls.map(l => wide(font, l))) + 2 * px, h = (ls.length - 1) * lh + fs * (pad ? 1 : 1.14) + (pad ? 9 : 0);
        let x0 = al === 'center' ? x - w / 2 : al === 'right' || al === 'end' ? x - w : x, y0 = y + d * lh - h / 2; x0 += e * w;
        if (w <= W - 8) x0 = clamp(x0, 4, W - w - 4); if (o.box) y0 = clamp(y0, o.box[1], Math.max(o.box[1], o.box[3] - h)); if (FIT.on || pad) y0 = clamp(y0, pad ? 4 : 1, H - h - (pad ? 4 : 1));
        return {ls, fs, font, lh, w, h, x0, y0, x1: x0 + w, y1: y0 + h, al, px, n: ls.length, far: e || Math.abs(d) > 2.3}; };
      const first = [K, 1, 0];
      if (!FIT.on || o.raw || (s.length < 6 && !pad) || !ctx.getTransform) { const r = make(first); if (FIT.on && s.length > 5) keep(r, '', 1); return r; }
      const q = toPic(); if (!q || Math.abs(q.kx - 1) > .01) return make(first);
      const al1 = ctx.globalAlpha * (o.a ?? 1); let key = s.replace(/[\d.,]+/g, '#'); const nth = FIT.n[key] = (FIT.n[key] || 0) + 1; key += nth;
      const before = FIT.al.get(key) ?? 0, going = al1 < before - .002; FIT.al.set(key, al1);
      const P = r => ({x0: r.x0 + q.x, x1: r.x1 + q.x, y0: r.y0 + q.y, y1: r.y1 + q.y});
      const base = P(make([1, 1, 0])), cx = (base.x0 + base.x1) / 2, cy = (base.y0 + base.y1) / 2, bw = base.x1 - base.x0, bh = base.y1 - base.y0; let home = o.box ? {x0: o.box[0] + q.x, y0: o.box[1] + q.y, x1: o.box[2] + q.x, y1: o.box[3] + q.y} : null;   // o.box = [left, top, right, bottom] names the box outright
      if (!pad && !home && !FIT.free.has(key)) for (const b of FIT.box) { const w = b.x1 - b.x0, h = b.y1 - b.y0; if (!FIT.was.has(b.id) || cy < b.y0 || cy > b.y1 || h < bh * .85 || w < bw * .5) continue;
        if (!((cx > b.x0 && cx < b.x1) || (al === 'left' && x + q.x >= b.x0 && x + q.x < b.x1 - 6))) continue; if (!home || w * h < (home.x1 - home.x0) * (home.y1 - home.y0)) home = b; }
      const tall = o.box || home && base.y0 >= home.y0 - 1 && base.y1 <= home.y1 + 1;
      const bad = r => { const p = P(r); let v = 0; if (r.w > W - 8) v += (r.w - W + 8) * 40;
        if (home) { v += Math.max(0, home.x0 + 2 - p.x0) * 30 + Math.max(0, p.x1 - home.x1 + 2) * 30; if (tall) v += Math.max(0, home.y0 - p.y0) * 30 + Math.max(0, p.y1 - home.y1) * 30; }
        const hit = u => { if (o.top || u.key === key) return; const ox = Math.min(u.x1, p.x1) - Math.max(u.x0, p.x0), oy = Math.min(u.y1, p.y1) - Math.max(u.y0, p.y0); if (ox > 2 && oy > Math.min(u.lh || 16, r.fs) * .06) v += ox * oy; };
        FIT.put.forEach(hit); FIT.fixed.forEach(hit); FIT.hard.forEach(hit); return v; };
      const C = cands(K); let c = FIT.pick.get(key), r = make(c ? C[c.i] : first);
      if (!going && !(c && c.stuck && ++c.n % 45) && bad(r) > 0) {
        let best = null; const seek = i0 => { for (let i = i0; i < C.length; i++) { const [, n, d, e] = C[i]; if ((n > 1 && s.length < 14 * n - 4) || n > (o.ln || 3) || (e != null && !pad && !(s.length > 28 && e === 0 && Math.abs(d) < 4)) || ((d || e) && home)) continue; const t = make(C[i]); if (n > 1 && t.n < n) continue; const v = bad(t); if (home && !o.box && C[i][0] < .85) break; if (!best || v < best.v - 1) best = {v, i, t}; if (v <= 0) break; } };
        seek(c && !c.stuck ? c.i : 0); if ((!best || best.v > 0) && home && !o.box) { home = null; best = null; FIT.free.add(key); seek(0); }   // no readable size fits that shape: it was not a text box
        if (best) { r = best.t; c = {i: best.i, stuck: best.v > 0, n: 0}; FIT.pick.set(key, c); if (c.stuck && al1 > .5) FIT.hard.set(key, Object.assign(P(r), {key, lh: r.lh})); }
      }
      if (al1 > .2 && !going) keep(P(r), key, o.top, r.lh); return r;
    }
    function keep(p, key, fixed, lh) { const u = {x0: p.x0, x1: p.x1, y0: p.y0, y1: p.y1, key, lh}; FIT.put.push(u); if (fixed) FIT.fixedNow.push(u); }
    // The lifelike finish (tissuefx.js) lights the finished drawing as if it were real tissue. Words, curves and value boxes must
    // stay crisp, so while a scene draws with the finish on they wait in a queue and are written on top afterwards (G.finish).
    const LATER = []; G.fx = false;
    const later = f => { const m = ctx.getTransform(), a = ctx.globalAlpha; LATER.push(() => { ctx.save(); ctx.setTransform(m); ctx.globalAlpha = a; f(); ctx.restore(); }); };
    G.later = f => { if (G.fx && G._rw) later(() => { const rw = G._rw; G._rw = false; try { f(); } finally { G._rw = rw; } }); else f(); };
    // Pictures of the real 3D organs (/art, and the heart's own set) already carry their light and surface. Where one is drawn, a small
    // mask tells the finish to leave it as it is.
    let art = null, artOn = false; { const di = ctx.drawImage; ctx.drawImage = function (im, ...a) {
      if (G.fx && G._rw && im instanceof HTMLImageElement && this.globalAlpha > .3) {
        const cw = ctx.canvas.width, ch = ctx.canvas.height, w = Math.max(2, cw >> 2), h = Math.max(2, ch >> 2);
        if (!art) art = document.createElement('canvas'); if (art.width !== w || art.height !== h) { art.width = w; art.height = h; }
        const g = art.getContext('2d'); if (!artOn) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); artOn = true; }
        const m = ctx.getTransform(); g.setTransform(m.a * w / cw, m.b * h / ch, m.c * w / cw, m.d * h / ch, m.e * w / cw, m.f * h / ch); g.globalAlpha = this.globalAlpha; g.drawImage(im, ...a); }
      return di.call(this, im, ...a); }; }
    // G.art('kidney', x, y, w, {a, rot, sx, sy, tint, k}): the organ's picture centered on x, y and w wide. False while it is still loading, so a scene can
    // draw its old shape instead. tint = [color, strength]: the color is laid over the organ only (pale, blue, inflamed).
    G.art = (name, x, y, w, o = {}) => {
      const im = artPic(name); if (!im) return false; const h = w * im.naturalHeight / im.naturalWidth;
      ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale((o.flip ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1);
      if (o.shadow !== false && !G.fx) { ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; }
      ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
      for (const [col, v, mode] of o.tint ? (Array.isArray(o.tint[0]) ? o.tint : [o.tint]) : []) if (v > .01) { const s = artTint(name, im, col); ctx.save(); ctx.globalAlpha *= Math.min(1, v); ctx.globalCompositeOperation = mode || 'source-over'; ctx.drawImage(s, -w / 2, -h / 2, w, h); ctx.restore(); }
      ctx.restore(); return h;
    };
    { const nat = ctx.fillText; ctx.fillText = function (...a) { if (!(G.fx && G._rw)) return nat.apply(this, a); const {font, fillStyle, textAlign, textBaseline} = this; later(() => { Object.assign(ctx, {font, fillStyle, textAlign, textBaseline}); nat.apply(ctx, a); }); }; }
    // call before G.done(): puts the finish on what has been drawn so far, then writes the waiting words
    G.finish = box => {
      const q = LATER.splice(0); if (G.fx) { const r = window.TissueFX && window.TissueFX.frame(ctx.canvas, box, artOn ? art : null); artOn = false; if (r) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'copy'; ctx.drawImage(r, 0, 0); ctx.restore(); } }
      for (const f of q) try { f(); } catch (e) {} };
    // words a scene writes itself, straight onto the picture, are kept clear too
    { const ft = ctx.fillText; ctx.fillText = function (t, x, y, mw) {
      if (FIT.on && !FIT.hush && this.globalAlpha > .15 && String(t).length > 3 && ctx.getTransform) { const q = toPic(); if (q) { let w = this.measureText(t).width; if (mw != null) w = Math.min(w, mw); const fs = parseFloat((/([\d.]+)px/.exec(this.font) || [0, 14])[1]), al = this.textAlign, l = al === 'center' ? x - w / 2 : al === 'right' || al === 'end' ? x - w : x, b = this.textBaseline === 'middle' ? y + fs / 2 : y + fs * .2;
        keep({x0: q.x + l * q.kx, x1: q.x + (l + w) * q.kx, y0: q.y + (b - fs) * q.ky, y1: q.y + b * q.ky}, '', 1, fs); } }
      return mw == null ? ft.call(this, t, x, y) : ft.call(this, t, x, y, mw); }; }
    // a panel a scene draws for its own words: captions keep clear of it
    G.taken = (x, y, w, h) => { if (FIT.on) keep({x0: x, y0: y, x1: x + w, y1: y + h}, '', 1); };
    const drawWords = (r, col) => { const hu = FIT.hush; FIT.hush = true; ctx.font = r.font; ctx.fillStyle = col; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; const top = r.y0 + (r.h - (r.ls.length - 1) * r.lh) / 2, iw = r.w - 2 * r.px;
      r.ls.forEach((l, i) => { const lw = wide(r.font, l), lx = r.x0 + r.px + (r.al === 'left' || r.al === 'start' ? 0 : r.al === 'center' ? (iw - lw) / 2 : iw - lw); ctx.font = r.font; if (lw > W - 8) ctx.fillText(l, 4, top + i * r.lh, W - 8); else ctx.fillText(l, lx, top + i * r.lh + (r.px ? .5 : 0)); }); FIT.hush = hu; };
    // labels are drawn last (G.done), so nothing in the drawing covers their words
    G._label = (x, y, text, tx, ty, o = {}) => {
      if (FIT.on && !FIT.hush && ctx.getTransform) FIT.late.push([ctx.getTransform(), ctx.globalAlpha, [x, y, text, tx, ty, o]]); else drawLabel(x, y, text, tx, ty, o);
    };
    G.done = () => { const L = FIT.late || []; FIT.late = []; for (const [m, a, v] of L) { ctx.save(); ctx.setTransform(m); ctx.globalAlpha = a; drawLabel(...v); ctx.restore(); } };
    const drawLabel = (x, y, text, tx, ty, o) => {
      ctx.save(); ctx.globalAlpha *= o.a ?? 1; text = String(text);
      tx = tx ?? x; ty = ty ?? y; const r = fitWords(tx, ty, text, Object.assign({}, o, {a: 1}), true); FIT.hush = true;
      if (tx !== x || ty !== y || r.far) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(clamp(tx, r.x0 + 6, r.x1 - 6), clamp(ty, r.y0, r.y1)); ctx.stroke(); G.dot(x, y, 2.5, '#ffffff'); }
      ctx.fillStyle = o.bg || 'rgba(8,14,20,.82)'; ctx.strokeStyle = o.col || 'rgba(127,214,232,.8)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(r.x0, r.y0, r.w, r.h, 7) : ctx.rect(r.x0, r.y0, r.w, r.h); ctx.fill(); ctx.stroke(); FIT.hush = false;
      drawWords(r, o.col || '#e8f6fa'); ctx.restore();
    };
    G.text = (x, y, s, o = {}) => {
      s = String(s ?? ''); if (!s) return;
      ctx.save(); ctx.globalAlpha *= o.a ?? 1; drawWords(fitWords(x, y, s, Object.assign({}, o, {a: 1}), false), o.col || '#e8eef5'); ctx.restore();
    };
    // How many turns something has made: a heartbeat, a breath, a particle on its path. key names it within the picture, rate is
    // turns per second and may change while the picture plays. (G.t * rate) must not be used for that: when a treatment slowed the
    // heart from 120 to 90 it rewound through every beat since the window opened, so the heart raced for a few seconds.
    const TURN = new Map(); let scene = '', seen = {};
    G.turn = (key, rate) => {
      key = scene + '|' + key; let s = TURN.get(key);
      if (!s) { if (TURN.size > 600) TURN.clear(); TURN.set(key, s = {v: G.t * rate, t: G.t}); }
      const d = G.t - s.t; if (d > 0 && d < 1) s.v += d * rate; s.t = G.t; return s.v;
    };
    // G.scene names the picture being drawn; the player sets it
    { const begin = G.begin; G.begin = key => { scene = G.scene || ''; seen = {}; begin(key); }; }
    // particles flowing along a path f(u)->[x,y]; draw(x,y,i,u)
    G.flow = (n, seed, f, speed, draw) => { const k = seen[seed] = (seen[seed] || 0) + 1, run = G.turn('flow' + seed + '.' + k, speed); for (let i = 0; i < n; i++) { const u = ((hash(i + seed) + run) % 1 + 1) % 1; const [x, y] = f(u, i); draw(x, y, i, u); } };
    // particles drifting inside a box
    G.swarm = (n, seed, x, y, w, h, draw, j = 6) => { for (let i = 0; i < n; i++) { const px = x + hash(i * 2 + seed) * w + Math.sin(G.t * (.7 + hash(i + seed * 3)) + i) * j, py = y + hash(i * 2 + 1 + seed) * h + Math.cos(G.t * (.6 + hash(i * 5 + seed)) + i * 1.7) * j; draw(px, py, i); } };
    // longitudinal vessel / tube between x1 and x2 at y with radius r
    G.tube = (x1, x2, y, r, o = {}) => {
      const g = ctx.createLinearGradient(0, y - r, 0, y + r);
      g.addColorStop(0, o.wall || '#b5555f'); g.addColorStop(.12, o.lum || '#4a1218'); g.addColorStop(.5, G.mix(o.lum || '#4a1218', '#ffffff', .08)); g.addColorStop(.88, o.lum || '#4a1218'); g.addColorStop(1, o.wall || '#b5555f');
      ctx.fillStyle = g; ctx.fillRect(x1, y - r, x2 - x1, 2 * r);
      ctx.fillStyle = o.wall || '#b5555f'; ctx.fillRect(x1, y - r - (o.wt || 10), x2 - x1, o.wt || 10); ctx.fillRect(x1, y + r, x2 - x1, o.wt || 10);
      if (G.real) { // layered wall (smooth muscle bands), endothelial nuclei lining the lumen, a wet highlight
        const wt = o.wt || 10, wl = o.wall || '#b5555f';
        ctx.save(); ctx.strokeStyle = G.rgba(G.mix(wl, '#000000', .3), .5); ctx.lineWidth = 1;
        for (const sy of [-1, 1]) { for (let k = 1; k < 3; k++) { const yy = y + sy * (r + wt * k / 3); ctx.beginPath(); for (let xx = x1; xx <= x2; xx += 12) ctx.lineTo(xx, yy + Math.sin(xx / 17 + k) * 1.2); ctx.stroke(); }
          ctx.fillStyle = 'rgba(70,40,110,.7)'; for (let xx = x1 + 8; xx < x2; xx += 26) { ctx.beginPath(); ctx.ellipse(xx + (sy > 0 ? 13 : 0), y + sy * (r - 1.5), 6, 1.6, 0, 0, TAU); ctx.fill(); }
          ctx.fillStyle = 'rgba(60,30,80,.45)'; for (let xx = x1 + 4; xx < x2; xx += 15) { ctx.beginPath(); ctx.ellipse(xx, y + sy * (r + wt * .5), 4, 1.1, .2 * sy, 0, TAU); ctx.fill(); } }
        const hl = ctx.createLinearGradient(0, y - r - wt, 0, y - r); hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(.6, 'rgba(255,255,255,.18)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = hl; ctx.fillRect(x1, y - r - wt, x2 - x1, wt);
        ctx.restore();
      }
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
      if (G.real) { // cells in the wall and a wet sheen along it
        path(); ctx.setLineDash([3, 11]); ctx.lineDashOffset = 0; ctx.strokeStyle = G.rgba(G.mix(wall, '#2a0a40', .6), .5); ctx.lineWidth = 2 * r + (o.wt || 10) * 1.2; ctx.stroke(); ctx.setLineDash([]);
        if (!o.solid) { path(); ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = r * .35; ctx.stroke(); }
      }
      ctx.restore();
    };
    // speckled tissue texture inside a rectangle (looks like parenchyma under a lens)
    const TC = new Map();
    G.tissue = (x, y, w, h, col, seed = 1, n = 160, a = 1) => {
      if (G.real && w > 20 && h > 20) { // packed cells with membranes and nuclei, threaded by a capillary with moving red cells (drawn once, cached)
        const key = [Math.round(w), Math.round(h), col, seed].join('|'); let c = TC.get(key);
        if (!c) { c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, w, h);
          const cs = Math.max(14, Math.sqrt(w * h / Math.max(20, n * .8))); let i = 0;
          for (let yy = 0; yy < h + cs; yy += cs * .86) for (let xx = (Math.round(yy / cs) % 2) * cs / 2; xx < w + cs; xx += cs, i++) {
            const px = xx + (hash(i * 3 + seed) - .5) * cs * .35, py = yy + (hash(i * 7 + seed) - .5) * cs * .35, rr = cs * .55;
            const gr = g.createRadialGradient(px - rr * .3, py - rr * .3, 1, px, py, rr); gr.addColorStop(0, G.mix(col, '#ffffff', .16)); gr.addColorStop(1, G.mix(col, '#000000', .12));
            g.fillStyle = gr; g.beginPath(); g.ellipse(px, py, rr, rr * .9, hash(i) * 3, 0, TAU); g.fill(); g.strokeStyle = G.rgba(G.mix(col, '#000000', .45), .55); g.lineWidth = 1.2; g.stroke();
            g.fillStyle = 'rgba(70,35,100,.7)'; g.beginPath(); g.ellipse(px + (hash(i * 5) - .5) * rr * .4, py + (hash(i * 9) - .5) * rr * .4, rr * .26, rr * .22, 0, 0, TAU); g.fill(); }
          TC.set(key, c); if (TC.size > 60) TC.delete(TC.keys().next().value); }
        ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(c, x, y, w, h);
        const cy = y + h * (.3 + hash(seed) * .4); ctx.strokeStyle = 'rgba(130,20,30,.55)'; ctx.lineWidth = 6; ctx.beginPath(); for (let xx = 0; xx <= w; xx += 10) ctx.lineTo(x + xx, cy + Math.sin(xx / 40 + seed) * 12); ctx.stroke();
        for (let i = 0; i < Math.max(3, w / 60); i++) { const u = ((hash(i + seed) + G.t * .06) % 1), xx = u * w; G.dot(x + xx, cy + Math.sin(xx / 40 + seed) * 12, 2.6, '#c8242c'); }
        ctx.restore(); return;
      }
      ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
      for (let i = 0; i < n; i++) { const px = x + hash(i * 3 + seed) * w, py = y + hash(i * 7 + seed * 2) * h, r = 3 + hash(i + seed * 5) * 9; ctx.fillStyle = G.rgba(G.mix(col, i % 3 ? '#000000' : '#ffffff', .25), .35); ctx.beginPath(); ctx.ellipse(px, py, r, r * .7, hash(i) * 3, 0, TAU); ctx.fill(); }
      ctx.restore();
    };
    // dark readout box with lines [[text, colour], ...]
    G.readout = (x, y, w, lines, fs = 16) => { const rw = G._rw; G._rw = false;
      const ts = G.ts || 1; let f = Math.min(fs, fs * 1.25 / ts);
      if (ts > 1) { const need = Math.max(...lines.map(([t]) => wide(`600 ${Math.round(f * ts)}px system-ui,sans-serif`, String(t)))) + 28; w = Math.max(w, Math.min(need, w * 1.4)); x = Math.min(x, W - 8 - w); }   // on a phone the box widens for its words
      y = Math.max(2, Math.min(y, H - 4 - 16 - lines.length * (fs + 12)));
      for (const [t] of lines) { const lw = wide(`600 ${Math.round(f * ts)}px system-ui,sans-serif`, String(t)); if (lw > w - 24) f *= (w - 24) / lw; }   // the longest line sets the size, so none runs past the box
      ctx.fillStyle = 'rgba(5,10,14,.86)'; ctx.fillRect(x, y, w, 16 + lines.length * (fs + 12)); G.taken(x, y, w, 16 + lines.length * (fs + 12));
      lines.forEach(([t, c], i) => G.text(x + 14, y + 22 + i * (fs + 12), t, {al: 'left', fs: f, col: c || '#e8eef5', raw: 1})); G._rw = rw;
    };
    G.wave = (x, y, w, h, fn, col = '#5fe08a', lw = 2.5, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const u = i / 120, v = fn(u); i ? ctx.lineTo(x + u * w, y - v * h) : ctx.moveTo(x + u * w, y - v * h); } ctx.stroke(); ctx.restore(); };
    // an EKG strip made from the beats a scene has just produced, so the curve always fits the picture. beats = [{t: when, p: with a P wave before it,
    // only: size of a P wave without a beat, wide: wide beat}], af = fibrillation waves on the baseline
    G.ecg = (x, y, w, h, beats, name, af = 0) => G.later(() => {
      ctx.fillStyle = 'rgba(4,10,12,.92)'; ctx.fillRect(x, y, w, h); G.taken(x, y, w, h); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = 'rgba(95,224,138,.11)'; ctx.lineWidth = 1; const sec = w / 105, now = G.t; ctx.beginPath(); for (let k = 0; k < sec * 5 + 1; k++) { const px = x + w - ((now * 5) % 1 + k) * 21; ctx.moveTo(px, y); ctx.lineTo(px, y + h); } for (let yy = y + 16; yy < y + h; yy += 21) { ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); } ctx.stroke();
      const g = (d, c, s) => Math.exp(-((d - c) * (d - c)) / (2 * s * s)), base = y + h * .7, A = h * .42; ctx.strokeStyle = '#6cf09a'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.beginPath();
      for (let px = 0; px <= w; px += 1.5) { const t = now - (w - px) / 105; let v = af ? .05 * Math.sin(t * 41) + .04 * Math.sin(t * 57 + Math.sin(t * 7) * 2) + .03 * Math.sin(t * 33 + 1) : 0; for (const b of beats) { const d = t - b.t; if (d < -.3 || d > .6) continue; if (b.spike && d >= 0 && d < .016) v += 1.15; if (b.only) { v += .17 * b.only * g(d, .05, .026); continue; } const k = b.wide ? 1.5 : 1; if (b.p) v += .16 * g(d, -.17, .024); v += -.1 * g(d, -.028 * k, .008 * k) + g(d, 0, .011 * k) - .24 * g(d, .03 * k, .011 * k) + .24 * g(d, .25, .042); } const yy = base - v * A; px ? ctx.lineTo(x + px, yy) : ctx.moveTo(x, yy); }
      ctx.stroke(); ctx.restore(); if (name) G.text(x + 10, y + 15, name, {al: 'left', fs: 15, w: 700, col: '#a8f0c0', raw: 1}); });
    // a curve on its own dark screen
    G.screen = (x, y, w, h, fn, name, col = '#6cf09a') => G.later(() => { ctx.fillStyle = 'rgba(4,10,12,.92)'; ctx.fillRect(x, y, w, h); G.taken(x, y, w, h); G.wave(x + 8, y + h * .68, w - 16, h * .42, fn, col, 2.6); if (name) G.text(x + 10, y + 15, name, {al: 'left', fs: 15, w: 700, col: '#a8f0c0', raw: 1}); });
    // a small artery cut across: outer coat, ring of muscle cells, wavy elastic layer, lining cells, blood. sq 0..1 = how hard the muscle squeezes
    G.artery = (x, y, r, sq = 0, o = {}) => {
      const ri = r * (.62 - .34 * sq), n = o.n || 20, rings = 3, seed = o.seed || 3; ctx.save(); ctx.translate(x, y);
      G.blobPath(0, 0, r * 1.2, r * 1.2, seed, .02); ctx.fillStyle = '#d9b59a'; ctx.fill(); ctx.strokeStyle = 'rgba(140,90,70,.5)'; ctx.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const a = hash(i) * TAU, q = r * (1.04 + hash(i + 9) * .13); ctx.beginPath(); ctx.arc(0, 0, q, a, a + .5); ctx.stroke(); }
      ctx.fillStyle = '#8d2f3c'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
      for (let q = 0; q < rings; q++) { const w = (r - ri) / rings, m = ri + w * (q + .5); for (let i = 0; i < n; i++) { const a = (i + (q % 2) * .5) / n * TAU, l = m * TAU / n * .56; ctx.save(); ctx.rotate(a); ctx.translate(m, 0); ctx.rotate(Math.PI / 2); ctx.fillStyle = G.mix(o.col || '#c4636c', '#e0525c', sq); ctx.beginPath(); ctx.ellipse(0, 0, l, w * .46, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#51306f'; ctx.beginPath(); ctx.ellipse(0, 0, l * (.42 - .12 * sq), w * .15, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
      const wav = (R, am, lw, col) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 180; i++) { const a = i / 180 * TAU, k = R + Math.sin(a * 26) * am; ctx.lineTo(Math.cos(a) * k, Math.sin(a) * k); } ctx.closePath(); }; const am = r * (.012 + .035 * sq);
      wav(ri, am, r * .05, '#f0dcc0'); ctx.fillStyle = '#4a0f18'; ctx.fill(); ctx.stroke(); for (let i = 0; i < 26; i++) { const a = (i + .5) / 26 * TAU, k = ri - r * .035 - am * .4; ctx.save(); ctx.rotate(a); ctx.translate(k, 0); ctx.fillStyle = '#e39a92'; ctx.beginPath(); ctx.ellipse(0, 0, r * .03, ri * .11, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#5b3a7c'; ctx.beginPath(); ctx.ellipse(0, 0, r * .016, ri * .05, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      const nb = o.cells ?? 13; for (let i = 0; i < nb; i++) { const a = hash(i + seed) * TAU + G.t * .25, k = Math.sqrt(hash(i * 3 + seed)) * Math.max(0, ri - r * .16); G.rbc(Math.cos(a) * k, Math.sin(a) * k * .96, r * .085, a + i); } ctx.restore(); return ri; };
    G.bar = (x, y, w, h, v, col, lab) => { ctx.save(); ctx.fillStyle = 'rgba(8,14,20,.8)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = col; ctx.fillRect(x, y + h * (1 - clamp(v)), w, h * clamp(v)); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.strokeRect(x, y, w, h); ctx.restore(); G.taken(x, y, w, h); if (lab) G.text(x + w / 2, y + h + 14, lab, {fs: 12}); };
    for (const k of ['readout', 'wave', 'bar']) { const f = G[k]; G[k] = (...a) => { if (k === 'readout' && G.rows) { G.rows.push(...a[3].map(r => [].concat(r))); if (G.clean) return; } G.later(() => f(...a)); }; }   // flat screens and curves, never lit like tissue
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
#cvpan .nar .cap.on{display:flex;flex-direction:column;gap:2px;font-weight:600;background:rgba(5,10,14,.7);border-left:3px solid #3a5566;border-radius:4px;padding:6px 9px;margin:0 0 8px}
#cvpan .nar b{color:#7fd6e8;font-size:15px}#cvpan .nar p{margin:4px 0 0}
#cvpan .nar .txd{margin-top:6px;background:#12301e;border-left:3px solid #5fd08a;padding:5px 8px;border-radius:4px}
#cvpan .nar .ctx{font-size:12px;color:#9fb3c2;margin-top:6px}
#cvpan .grip{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#3a5566 50%,#3a5566 60%,transparent 60%,transparent 70%,#3a5566 70%,#3a5566 80%,transparent 80%)}
.cvchip{display:block;width:max-content;max-width:100%;margin:4px 4px 2px 0;background:#10202a;color:#e6eef4;border:1px solid #5fd08a;border-radius:14px;padding:3px 10px;font:600 12.5px system-ui,sans-serif;cursor:pointer}
.cvchip:hover{background:#173d26}
.sdock button.cv,.studyrow button.cv{border-color:#5fd08a}.sdock button.cv:hover,.studyrow button.cv:hover{background:#173d26}
@media(max-width:600px){#cvpan{left:4px!important;right:4px;width:auto!important;top:auto!important;bottom:4px;height:min(80vh,640px)!important;height:min(80dvh,640px)!important;resize:none}
#cvpan .cvw{flex:none;aspect-ratio:5/3;min-height:0}#cvpan>.zm{position:static;flex-wrap:wrap;padding:7px 9px 0;flex:none}#cvpan>.zm:empty{display:none}#cvpan:not(.winbig) .hd{flex-wrap:wrap}#cvpan:not(.winbig) .hd select{order:9;flex:1 1 100%}#cvpan:not(.winbig) .hd .x{margin-left:auto}#cvpan .nar{max-height:none;flex:1 1 auto}#cvpan button{padding:6px 9px}}`;

  let pan, cv, ctx, G, cur = null, step = 0, sv = [], txOn = false, txv = 0, play = false, playT = 0, raf = 0, t0 = performance.now(), tPrev = 0, ctxHit = '';
  const scenes = () => SC.filter(s => !s.sim || s.sim === here);
  const byId = id => scenes().find(s => s.id === id);

  function addCss() { if (document.getElementById('cvcss')) return; const st = document.createElement('style'); st.id = 'cvcss'; st.textContent = css; document.head.appendChild(st); }
  function build() {
    if (pan) return;
    addCss();
    pan = document.createElement('div'); pan.id = 'cvpan'; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', "What's happening close-up");
    pan.innerHTML = `<div class="hd"><span class="lv">Cell</span><select aria-label="Choose a close-up"></select><button type="button" class="x" aria-label="Close" title="Close">✕</button></div>
<div class="cvw"><canvas></canvas><div class="zm"></div></div>
<div class="ctl"><button type="button" class="bk" aria-label="Back">◀ Back</button><button type="button" class="pl" title="Play the steps automatically">▶ Auto</button><span class="dots"></span>
<button type="button" class="lb on" title="Show or hide labels">Labels</button><span class="alhost"></span><button type="button" class="tx" hidden></button><button type="button" class="nx">Next ▶</button></div>
<div class="nar" aria-live="polite"></div><div class="grip" aria-hidden="true"></div>`;
    document.body.appendChild(pan);
    cv = pan.querySelector('canvas'); ctx = cv.getContext('2d'); G = kit(ctx);
    if (window.AnimLook) pan.querySelector('.alhost').appendChild(window.AnimLook.button());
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
    const r = {width: cv.parentElement.clientWidth, height: cv.parentElement.clientHeight}, d = Math.min(2, window.devicePixelRatio || 1);   // layout size: the box can be turned sideways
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
    q('.nar').innerHTML = `<div class="cap"></div><b>${step + 1}/${s.steps.length} · ${esc(st.t)}</b><p>${st.d}</p>` + (s.tx && txOn ? `<div class="txd"><b style="color:#7fe0a0;font-size:13.5px">${esc(s.tx.on)}:</b> ${s.tx.d}</div>` : '') +
      (Array.isArray(s.src) ? `<div class="ctx">Key facts checked against: ${s.src.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener" style="color:#8ad0e8">${esc(n)}</a>`).join('; ')}</div>` : step === 0 && s.src ? `<div class="ctx">${esc(s.src)}</div>` : '');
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
  // the zoom buttons: over the top right corner of the picture when it is wide (words keep clear of them), in their own row
  // under it on an upright phone, where they would cover the words
  function placeZoom() {
    const zm = pan.querySelector('.zm'), row = innerWidth <= 600 && !document.documentElement.classList.contains('winside');
    if (row !== (zm.parentElement === pan)) { if (row) pan.querySelector('.cvw').after(zm); else pan.querySelector('.cvw').appendChild(zm); }
    if (row || !zm.children.length) return null;
    const s = Math.min(cv.clientWidth / W, cv.clientHeight / H) || 1, w = (zm.offsetWidth + 10 - (cv.clientWidth - W * s) / 2) / s, h = (zm.offsetHeight + 10 - (cv.clientHeight - H * s) / 2) / s;
    return w > 0 && h > 0 ? [W - w, 0, w, h] : null;
  }
  function draw(t) {
    const zr = placeZoom(), cw = cv.width, ch = cv.height; if (!cur || cw < 2) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05090d'; ctx.fillRect(0, 0, cw, ch);
    const s = Math.min(cw / W, ch / H); ctx.setTransform(s, 0, 0, s, (cw - W * s) / 2, (ch - H * s) / 2);
    { const css = s / (window.devicePixelRatio || 1); G.ts = css < .66 ? Math.min(1.75, .66 / css) : 1; }
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); G.fx = !!(window.TissueFX && window.TissueFX.on); G.clean = !!window.CellView.clean || G.ts > 1; G.rows = [];
    G.scene = cur.id; G.begin(cur.id + step + (txOn ? 't' : '') + G.ts.toFixed(2)); G.t = t; G.step = step; G.on = i => i < 0 ? 1 : ease(sv[i] ?? 0); G.only = i => ease(sv[i] ?? 0) * (1 - ease(sv[i + 1] ?? 0)); G.tx = ease(txv); G.n = cur.steps.length;
    if (zr) G.taken(...zr);
    G._rw = true; try { cur.draw(G); } catch (e) { console.warn('cellview', cur.id, e); } G._rw = false;
    if (G.fx) { ctx.restore(); ctx.save(); G.finish({x: (cw - W * s) / 2, y: (ch - H * s) / 2, w: W * s, h: H * s}); } else try { G.post(); } catch (e) {}
    G.done(); ctx.restore(); cap();
  }
  // in a small window the values are written as text under the picture, not over the drawing
  let capT = '';
  function cap() { const el = pan.querySelector('.nar .cap'); if (!el) return; const rows = G.ts > 1 && !window.CellView.clean && G.lab ? G.rows.filter(r => String(r[0] || '').trim()) : [], h = rows.map(r => `<span style="color:${esc(r[1] || '#e8eef5')}">${esc(r[0])}</span>`).join(''); if (h !== capT || (h && !el.firstChild)) { capT = h; el.innerHTML = h; el.classList.toggle('on', !!h); } }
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
  window.CellView = {open, close, scenes, suggest, kit, clean: false, art: artPic,   // clean: the values are left out of the picture (a page that writes them beside it reads words())
    words: () => cur ? {title: cur.steps[step] ? cur.steps[step].t : cur.title, rows: G && G.rows || []} : null};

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
      addCss(); const c = document.createElement('button'); c.type = 'button'; c.className = 'cvchip'; c.textContent = "▶ Show me what's happening"; c.title = s.title + ' (animated, ' + s.lv.toLowerCase() + ' level)';
      c.onclick = e => { e.stopPropagation(); open(s.id); };
      host.insertAdjacentElement('afterend', c);
    }
  }
  function tick() { addDockBtn(); try { chips(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setInterval(tick, 1200)); else setInterval(tick, 1200);
  if (/[?&]cell=/.test(location.search)) addEventListener('load', () => setTimeout(() => open(new URLSearchParams(location.search).get('cell')), 600));
})();

// ---------------------------------------------------------------- Sideways full screen on phones
// "⤢ Bigger" on a phone held upright: the Step by step and What's happening boxes turn sideways and fill the screen,
// picture on the left and the words beside it, so the picture is as large as the phone allows. "⤡ Smaller" turns it back.
// Nothing scrolls sideways; a phone that is already turned gets the wide layout from nav.js.
(function () {
  if (window.__winSide) return; window.__winSide = 1;
  var st = document.createElement('style');
  st.textContent = '@media (max-width:600px) and (orientation:portrait){' +
    'html body #cwpan.winbig.on,html body #cvpan.winbig.on{left:100vw!important;top:0!important;right:auto!important;bottom:auto!important;width:100vh!important;width:100dvh!important;height:100vw!important;' +
    'max-width:none!important;max-height:none!important;min-width:0!important;transform:rotate(90deg);transform-origin:0 0;border-radius:0!important;border:0!important;' +
    'display:grid!important;grid-template-columns:minmax(0,1fr) 36%;grid-template-rows:auto minmax(0,1fr) auto;padding:0 env(safe-area-inset-bottom,0px) 0 env(safe-area-inset-top,0px)}' +
    'html body .winbig.on>.hd{grid-column:1/3}' +
    'html body #cwpan.winbig.on>.cww,html body #cvpan.winbig.on>.cvw{grid-column:1;grid-row:2;width:auto!important;height:auto!important;aspect-ratio:auto!important;max-height:none!important;min-height:0!important;flex:none!important}' +
    'html body #cwpan.winbig.on>.ctl,html body #cvpan.winbig.on>.ctl{grid-column:1;grid-row:3}' +
    'html body #cwpan.winbig.on>.nar,html body #cvpan.winbig.on>.nar{grid-column:2;grid-row:2/4;min-height:0!important;max-height:none!important;border-top:0!important;border-left:1px solid #1e2d38;font-size:14.5px;overflow-y:auto}' +
    'html.winside #simnavfl,html.winside #w3lay,html.winside #walay{display:none!important}}';
  document.head.appendChild(st);
  var mq = matchMedia('(max-width:600px) and (orientation:portrait)');
  function sync() { var on = mq.matches && !!document.querySelector('#cwpan.winbig.on,#cvpan.winbig.on'), h = document.documentElement; if (on !== h.classList.contains('winside')) { h.classList.toggle('winside', on); dispatchEvent(new Event('resize')); } }
  addEventListener('click', function () { setTimeout(sync, 0); setTimeout(sync, 250); }, true); addEventListener('resize', sync); setInterval(sync, 1500);
})();
