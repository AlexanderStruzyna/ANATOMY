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
    G.blobPath = (x, y, rx, ry, seed = 1, wob = .05, n = 0) => {
      n = n || (Math.max(rx, ry) > 60 ? 84 : 28); ctx.beginPath();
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
      const large = G.real && rx > 70 && ry > 50; if (large) G.inside(x, y, rx, ry, o); else if (G.real && rx > 9) G.cyto(x, y, rx, ry, o);
      if (large) { G.coat(x, y, rx, ry, o, fill, edge); if (o.nuc !== false) G.bignuc(x + (o.nx || 0) * rx, y + (o.ny || 0) * ry, Math.min(rx, ry) * (o.nr || .32), o); ctx.restore(); return; }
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
    // ---- a cell large enough to look into. Its inside is painted once (cytoplasm, rough and smooth ER, Golgi, mitochondria, vesicles, fibers) and kept
    const CC = new Map(), pick = v => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(v.slice(i, i + 2), 16) / 12) * 12).toString(16).padStart(2, '0')).join('');
    G.inside = (x, y, rx, ry, o = {}) => {
      const fill = pick(o.fill || '#d98a8a'), bare = o.nuc === false, sd = Math.round((o.seed || 1) * 10) / 10, q = 20, w = Math.max(80, Math.round(rx / q) * q), h = Math.max(60, Math.round(ry / q) * q), S = 1.6;
      const key = [fill, w, h, bare, sd, o.mito || '', o.nr || .32, o.nx || 0, o.ny || 0].join('|'); let cv = CC.get(key);
      if (!cv) { cv = document.createElement('canvas'); cv.width = 2.2 * w * S; cv.height = 2.2 * h * S; const c = cv.getContext('2d'); c.scale(S, S); c.translate(w * 1.1, h * 1.1); let r0 = sd * 77 + 5; const R = () => { r0 = (r0 * 16807 + 11) % 2147483647; return r0 / 2147483647; };
        const dk = G.mix(fill, '#3a1020', .5), lt = G.mix(fill, '#ffffff', .4), nr = Math.min(w, h) * (o.nr || .32), nx = (o.nx || 0) * w, ny = (o.ny || 0) * h, spot = (m = .9, near = 1.5) => { for (let k = 0; k < 40; k++) { const a = R() * TAU, u = Math.sqrt(R()) * m, px = Math.cos(a) * w * u, py = Math.sin(a) * h * u; if (bare || Math.hypot((px - nx) / 1.1, py - ny) > nr * near) return [px, py]; } return [w * .7, h * .3]; };
        // mottled cytoplasm and the fiber skeleton
        for (let i = 0; i < 260; i++) { const a = R() * TAU, u = Math.sqrt(R()) * 1.05, r = 6 + R() * 26; const g = c.createRadialGradient(0, 0, 0, 0, 0, r); c.save(); c.translate(Math.cos(a) * w * u, Math.sin(a) * h * u); g.addColorStop(0, G.rgba(R() < .5 ? dk : lt, .13)); g.addColorStop(1, G.rgba(fill, 0)); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); }
        c.lineCap = 'round'; for (let i = 0; i < 70; i++) { const a = R() * TAU, b = a + (R() - .5) * 1.1, u = bare ? R() * .5 : .4; c.strokeStyle = G.rgba(R() < .5 ? lt : dk, .13); c.lineWidth = .8 + R(); c.beginPath(); c.moveTo(nx + Math.cos(a) * w * u, ny + Math.sin(a) * h * u); c.quadraticCurveTo(Math.cos((a + b) / 2) * w * .7, Math.sin((a + b) / 2) * h * .7, Math.cos(b) * w, Math.sin(b) * h); c.stroke(); }
        if (!bare) {
          // rough ER: folded sheets wrapped round the nucleus, studded with ribosomes
          for (const [a0, span, n] of [[2.2 + R(), 2.1, 6], [5.3 + R() * .6, 1.5, 5], [.6 + R() * .4, .9, 4]]) for (let k = 0; k < n; k++) { const rr = nr * (1.2 + k * .115), s0 = a0 + R() * .3, s1 = a0 + span - R() * .4, pt = a => [nx + Math.cos(a) * rr * (1.1 + .02 * Math.sin(a * 9 + k)), ny + Math.sin(a) * rr * (1 + .035 * Math.sin(a * 7 + k))];
            for (const [col, lw] of [[G.rgba(G.mix(fill, '#4a1838', .62), .85), nr * .072], [G.rgba(G.mix(fill, '#ffffff', .5), .8), nr * .03]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let a = s0; a <= s1; a += .05) c.lineTo(...pt(a)); c.stroke(); }
            c.fillStyle = 'rgba(58,18,58,.8)'; for (let a = s0; a <= s1; a += 3.6 / rr) { const [px, py] = pt(a), e = R() < .5 ? 1.045 : .955; c.beginPath(); c.arc(nx + (px - nx) * e, ny + (py - ny) * e, 1.15, 0, TAU); c.fill(); } }
          // smooth ER tubules
          for (let i = 0; i < 16; i++) { const [px, py] = spot(.8, 1.9); c.strokeStyle = G.rgba(dk, .5); c.lineWidth = 3; c.beginPath(); let a = R() * TAU, qx = px, qy = py; c.moveTo(qx, qy); for (let k = 0; k < 6; k++) { a += (R() - .5) * 2; qx += Math.cos(a) * 9; qy += Math.sin(a) * 9; c.lineTo(qx, qy); } c.stroke(); c.strokeStyle = G.rgba(lt, .55); c.lineWidth = 1.1; c.stroke(); }
          // Golgi: a stack of curved sacs with budding vesicles
          const ga = 1.2 + R() * .8, gx = nx + Math.cos(ga) * nr * 2.25, gy = ny + Math.sin(ga) * Math.min(nr * 1.95, h * .68), gr = nr * .62; c.save(); c.translate(gx, gy); c.rotate(ga - Math.PI / 2 + Math.PI); for (let k = 0; k < 6; k++) { const L = gr * (1 - k * .07), yy = (k - 2.5) * gr * .15; for (const [col, lw] of [['#8a5a2a', gr * .12], [k % 2 ? '#f0c987' : '#e3ae62', gr * .075]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(-L, yy + gr * .22); c.quadraticCurveTo(0, yy - gr * .3, L, yy + gr * .22); c.stroke(); } } for (let i = 0; i < 16; i++) { const px = (R() - .5) * gr * 2.6, py = (R() < .5 ? -1 : 1) * gr * (.6 + R() * .35), r = 2 + R() * 3; c.fillStyle = '#e9bd78'; c.strokeStyle = '#8a5a2a'; c.lineWidth = 1; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); c.stroke(); } c.restore();
        }
        // mitochondria with folded inner membranes, lysosomes, vesicles, free ribosomes
        const mc = o.mito || '#c0603a', ml = Math.max(11, Math.min(w, h) * .085), nm = Math.round(Math.min(34, w * h / (ml * ml * 13))); for (let i = 0; i < (bare ? 0 : nm); i++) { const [px, py] = spot(.88, 1.75), L = ml * (.8 + R() * .7), T = ml * .42; c.save(); c.translate(px, py); c.rotate(R() * TAU); const g = c.createLinearGradient(0, -T, 0, T); g.addColorStop(0, G.mix(mc, '#ffffff', .35)); g.addColorStop(.5, mc); g.addColorStop(1, G.mix(mc, '#200808', .45)); c.fillStyle = g; c.strokeStyle = G.mix(mc, '#200808', .55); c.lineWidth = 1.6; c.beginPath(); c.roundRect(-L, -T, 2 * L, 2 * T, T); c.fill(); c.stroke(); c.strokeStyle = G.mix(mc, '#ffe0c0', .55); c.lineWidth = 1.3; for (let k = -L + T * .7, j = 0; k < L - T * .5; k += T * .42, j++) { const m = j % 2 ? 1 : -1; c.beginPath(); c.moveTo(k, m * T * .82); c.quadraticCurveTo(k + T * .16, 0, k + (R() - .5) * 2, -m * T * .35); c.stroke(); } c.restore(); }
        for (let i = 0; i < Math.min(46, w * h / 900); i++) { const [px, py] = spot(.93, 1.35), r = 2 + R() * R() * ml * .5, k = R(), col = k < .25 ? '#7a4a9a' : k < .5 ? '#e8c46a' : lt; const g = c.createRadialGradient(px - r * .3, py - r * .3, .5, px, py, r); g.addColorStop(0, G.mix(col, '#ffffff', .5)); g.addColorStop(1, G.rgba(col, .75)); c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); c.strokeStyle = G.rgba(dk, .5); c.lineWidth = .8; c.stroke(); }
        c.fillStyle = G.rgba(dk, .5); for (let i = 0; i < Math.min(700, w * h / 70); i++) { const a = R() * TAU, u = Math.sqrt(R()); c.fillRect(Math.cos(a) * w * u, Math.sin(a) * h * u, 1.5, 1.5); }
        CC.set(key, cv); if (CC.size > 40) CC.delete(CC.keys().next().value); }
      ctx.save(); G.blobPath(x, y, rx, ry, o.seed || x * .01 + y * .02, o.wob ?? .05); ctx.clip(); ctx.drawImage(cv, x - rx * 1.1 + Math.sin(G.t * .5) * 1.5, y - ry * 1.1 + Math.cos(G.t * .4) * 1.5, rx * 2.2, ry * 2.2);
      // streaming granules on top keep it alive, and the rounded edge darkens
      for (let i = 0; i < 26; i++) { const an = hash(i * 3 + 2) * TAU + G.t * (.05 + hash(i) * .08), r = .45 + hash(i * 7) * .48; ctx.fillStyle = G.rgba(lerp2(fill, i), .75); ctx.beginPath(); ctx.arc(x + Math.cos(an) * rx * r, y + Math.sin(an) * ry * r, 1.6 + hash(i * 11) * 1.8, 0, TAU); ctx.fill(); }
      const sh = ctx.createRadialGradient(0, 0, .72, 0, 0, 1.04); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(24,2,14,.42)'); ctx.translate(x, y); ctx.scale(rx, ry); ctx.fillStyle = sh; ctx.fillRect(-1.1, -1.1, 2.2, 2.2); ctx.restore();
    };
    const lerp2 = (f, i) => G.mix(f, i % 2 ? '#ffffff' : '#3a1020', .4);
    // the double membrane of a large cell: two rows of lipid heads, proteins, and the sugar coat outside
    G.coat = (x, y, rx, ry, o, fill, edge) => {
      const sd = o.seed || x * .01 + y * .02, wob = o.wob ?? .05, P = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2), n = Math.round(P / 7.5), at = (a, d) => { const k = 1 + wob * (Math.sin(a * 3 + sd + G.t * .7) * .6 + Math.sin(a * 5 + sd * 2 - G.t * .5) * .4); return [x + Math.cos(a) * (rx * k + d), y + Math.sin(a) * (ry * k + d)]; };
      ctx.save(); ctx.lineJoin = 'round'; const ring = (d, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 120; i++) ctx.lineTo(...at(i / 120 * TAU, d)); ctx.closePath(); ctx.stroke(); };
      ctx.strokeStyle = G.rgba(G.mix(fill, '#ffffff', .45), .5); ctx.lineWidth = 1.3; ctx.beginPath(); for (let i = 0; i < n; i += 2) { const a = i / n * TAU, L = 6 + hash(i) * 9, [px, py] = at(a, 4), [qx, qy] = at(a + (hash(i * 3) - .5) * .03, 4 + L); ctx.moveTo(px, py); ctx.lineTo(qx, qy); } ctx.stroke();
      ring(-3, G.mix(edge, '#000000', .25), 11); ring(-3, G.mix(fill, '#ffe9b8', .45), 6);
      const head = G.mix(fill, '#ffffff', .3), hk = G.mix(edge, '#000000', .1); for (const d of [2, -8]) { ctx.fillStyle = d > 0 ? head : hk; ctx.beginPath(); for (let i = 0; i < n; i++) { const [px, py] = at(i / n * TAU, d); ctx.moveTo(px + 2.9, py); ctx.arc(px, py, 2.9, 0, TAU); } ctx.fill(); }
      for (let i = 0; i < 11; i++) { const a = (i + hash(i + sd)) / 11 * TAU, [px, py] = at(a, -3); ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(Math.sin(a) / ry, Math.cos(a) / rx)); ctx.fillStyle = i % 3 ? '#9a86c8' : '#79a98c'; ctx.strokeStyle = 'rgba(20,10,30,.5)'; ctx.lineWidth = 1; for (const q of [-3.4, 3.4]) { ctx.beginPath(); ctx.ellipse(0, q, 10, 4, 0, 0, TAU); ctx.fill(); ctx.stroke(); } ctx.restore(); }
      ctx.restore();
    };
    // nucleus with a double envelope and pores, clumped chromatin at its rim, a dense nucleolus
    const NC = new Map(); G.bignuc = (nx, ny, nr, o = {}) => {
      const r = Math.max(14, Math.round(nr / 6) * 6), key = [r, o.nhi, o.nuc].join('|'); let cv = NC.get(key);
      if (!cv) { const S = 1.7, R = r * 1.3; cv = document.createElement('canvas'); cv.width = cv.height = 2 * R * S; const c = cv.getContext('2d'); c.scale(S, S); c.translate(R, R); c.rotate(.3); c.scale(1.1, 1); let r0 = r * 91 + 7; const Q = () => (r0 = (r0 * 16807 + 11) % 2147483647) / 2147483647, base = o.nuc || '#5a3f8a', hi = o.nhi || '#a48ad0';
        const g = c.createRadialGradient(-r * .3, -r * .35, 1, 0, 0, r * 1.05); g.addColorStop(0, G.mix(hi, '#ffffff', .15)); g.addColorStop(.6, G.mix(hi, base, .6)); g.addColorStop(1, G.mix(base, '#000000', .25)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.save(); c.clip();
        for (let i = 0; i < 90; i++) { const rim = i < 50, a = Q() * TAU, d = rim ? r * (.86 + Q() * .12) : r * Math.sqrt(Q()) * .8; c.fillStyle = `rgba(38,12,72,${rim ? .4 : .2 + Q() * .2})`; c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * (.05 + Q() * .1), r * (.03 + Q() * .05), a + Math.PI / 2 + (Q() - .5), 0, TAU); c.fill(); }
        c.lineCap = 'round'; for (let i = 0; i < 34; i++) { let a = Q() * TAU, px = (Q() - .5) * 1.3 * r, py = (Q() - .5) * 1.3 * r; c.strokeStyle = i % 2 ? 'rgba(220,200,250,.3)' : 'rgba(40,14,80,.42)'; c.lineWidth = r * .03; c.beginPath(); c.moveTo(px, py); for (let k = 0; k < 7; k++) { a += (Q() - .5) * 2.4; px += Math.cos(a) * r * .09; py += Math.sin(a) * r * .09; c.lineTo(px, py); } c.stroke(); }
        const g2 = c.createRadialGradient(r * .17, -r * .16, 1, r * .22, -r * .1, r * .27); g2.addColorStop(0, '#6a3a80'); g2.addColorStop(1, '#260a3c'); c.fillStyle = g2; c.beginPath(); c.arc(r * .22, -r * .1, r * .26, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,160,220,.35)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(r * .22 + (Q() - .5) * r * .36, -r * .1 + (Q() - .5) * r * .36, r * .025, 0, TAU); c.fill(); } c.restore();
        c.strokeStyle = G.mix(base, '#120420', .5); c.lineWidth = r * .1; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.strokeStyle = G.mix(hi, '#ffffff', .3); c.lineWidth = r * .035; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); const np = Math.round(r / 2.6); for (let i = 0; i < np; i++) { const a = i / np * TAU; c.save(); c.rotate(a); c.translate(r, 0); c.fillStyle = '#e6c8a0'; c.strokeStyle = '#2a1040'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, r * .06, r * .035, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
        NC.set(key, cv); if (NC.size > 30) NC.delete(NC.keys().next().value); }
      ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; const k = nr * 1.3; ctx.drawImage(cv, nx - k, ny - k, 2 * k, 2 * k); ctx.restore();
    };
    // ---- larger pieces shared by the step pictures
    const KC = new Map(), keepCv = (key, w, h, draw, S = 1.6) => { let cv = KC.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = Math.ceil(w * S); cv.height = Math.ceil(h * S); const c = cv.getContext('2d'); c.scale(S, S); draw(c); KC.set(key, cv); if (KC.size > 40) KC.delete(KC.keys().next().value); } return cv; };
    // a kidney cut open, hollow side to the right. k = scale (about 320 units tall at 1), o.dil 0..1 = swollen pelvis, o.tint = [hex, amount], o.sick = pale scarring 0..1, o.ur = urine color, o.pipes === false hides the vessels, o.over(c) draws inside the outline. Returns at(x, y); the ureter leaves at (64, 96)
    // the pituitary in its bony cup, cut from ear to ear: sphenoid bone and sinus below, cavernous sinuses with the carotids and eye nerves at the sides, chiasm and brain above. g = tumor 0 to 1
    G.sella = (x, y, k = 1, o = {}) => { const c = ctx, g = o.g || 0, up = Math.max(0, g - .4) * 60, col = o.col || '#c87ad0'; c.save(); c.translate(x, y); c.scale(k, k);
      if (o.brain !== false) { c.save(); c.beginPath(); c.rect(-240, -260, 480, 150 - up * .6); c.clip(); for (const m of [-1, 1]) { const g0 = c.createRadialGradient(m * 120, -250, 20, m * 120, -230, 190); g0.addColorStop(0, '#e6bcae'); g0.addColorStop(.62, '#e2b0a6'); g0.addColorStop(.7, '#c8808a'); g0.addColorStop(1, '#d88e9c'); c.fillStyle = g0; c.beginPath(); c.moveTo(m * 6, -270); for (let i = 0; i <= 26; i++) { const a = i / 26; c.lineTo(m * (8 + a * 240), -150 - Math.abs(Math.sin(a * 13 + m)) * 14 + (1 - a) * 10 - a * 24); } c.lineTo(m * 250, -270); c.closePath(); c.fill(); c.strokeStyle = '#7a3a48'; c.lineWidth = 2.5; c.stroke(); for (let i = 1; i < 6; i++) { c.lineWidth = 3; c.strokeStyle = 'rgba(110,44,60,.7)'; const X = m * (i * 40), Y = -152 - i * 4; c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X + 10, Y - 16, X - 12, Y - 26, X + 4, Y - 44); c.stroke(); } } c.fillStyle = '#1c2a40'; c.beginPath(); c.moveTo(-9, -265); c.lineTo(9, -265); c.lineTo(5, -150); c.lineTo(-5, -150); c.closePath(); c.fill(); c.restore(); }
      // bone with its spongy inside and the air sinus
      const cup = () => { c.beginPath(); c.moveTo(-240, 30); c.lineTo(-196, 34); c.quadraticCurveTo(-112, 66, -106, 34); c.bezierCurveTo(-100, 104, 100, 104, 106, 34); c.quadraticCurveTo(112, 66, 196, 34); c.lineTo(240, 30); c.lineTo(240, 176); c.lineTo(-240, 176); c.closePath(); }; cup(); c.fillStyle = '#7a3e34'; c.fill(); c.save(); cup(); c.clip(); c.lineCap = 'round'; for (let i = 0; i < 230; i++) { const X = -236 + hash(i * 3 + 1) * 472, Y = 40 + hash(i * 5 + 2) * 140, a = hash(i) * 3.1; c.strokeStyle = i % 3 ? '#d8c49c' : '#eedfbc'; c.lineWidth = 3 + hash(i * 7) * 3; c.beginPath(); c.moveTo(X - Math.cos(a) * 13, Y - Math.sin(a) * 9); c.lineTo(X + Math.cos(a) * 13, Y + Math.sin(a) * 9); c.stroke(); } cup(); c.strokeStyle = '#efe2c2'; c.lineWidth = 17; c.stroke(); c.restore(); cup(); c.strokeStyle = '#8a7048'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#0c0a10'; for (const [m, w] of [[-1, 84], [1, 96]]) { c.beginPath(); c.moveTo(m * 5, 112); c.quadraticCurveTo(m * w * .7, 106, m * w, 128); c.quadraticCurveTo(m * w, 172, m * w * .6, 176); c.lineTo(m * 5, 176); c.closePath(); c.fill(); c.strokeStyle = '#d88a94'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#f0dcc0'; c.lineWidth = 2; c.stroke(); }
      for (const m of [-1, 1]) { const X = m * 152, sq = Math.max(0, g - .55) * 30; c.save(); c.beginPath(); c.ellipse(X + m * sq * .5, 0, 47 - sq * .3, 50, 0, 0, TAU); const v = c.createRadialGradient(X, -12, 6, X, 0, 52); v.addColorStop(0, '#5a4a9a'); v.addColorStop(1, '#2a1e54'); c.fillStyle = v; c.fill(); c.strokeStyle = '#d8c8c0'; c.lineWidth = 4; c.stroke(); c.clip(); c.strokeStyle = 'rgba(200,180,220,.35)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(X - 50, -44 + i * 11); c.quadraticCurveTo(X, -50 + i * 13 + (i % 2) * 14, X + 50, -40 + i * 10); c.stroke(); } c.restore();
        for (const [r, q] of [[21, '#f0b0a4'], [18, '#c8343c'], [13, '#f4c8b8'], [11.5, '#7a0c18']]) { c.fillStyle = q; c.beginPath(); c.arc(X - m * 6, 4, r, 0, TAU); c.fill(); } for (const [nx, ny, r] of [[30, -30, 7], [35, -12, 5.5], [33, 8, 7], [28, 27, 8], [12, -22, 5]]) { c.fillStyle = '#8a6a30'; c.beginPath(); c.arc(X + m * (nx + sq * .3), ny, r + 1.6, 0, TAU); c.fill(); c.fillStyle = '#f2e0a0'; c.beginPath(); c.arc(X + m * (nx + sq * .3), ny, r, 0, TAU); c.fill(); } }
      // stalk
      { const st = c.createLinearGradient(-12, 0, 12, 0); st.addColorStop(0, '#9a5066'); st.addColorStop(.4, '#eab0bc'); st.addColorStop(1, '#8a4458'); c.fillStyle = st; c.beginPath(); c.moveTo(-16, -172); c.quadraticCurveTo(-7, -110, -7, -14); c.lineTo(7, -14); c.quadraticCurveTo(7, -110, 16, -172); c.fill(); }
      // gland: tiny nests of cells, back lobe paler
      const gl = () => { c.beginPath(); c.moveTo(-98, 22); c.bezierCurveTo(-96, -22, -30, -26, 0, -14); c.bezierCurveTo(30, -26, 96, -22, 98, 22); c.bezierCurveTo(96, 72, 40, 82, 0, 78); c.bezierCurveTo(-40, 82, -96, 72, -98, 22); c.closePath(); }; gl(); const pg = c.createRadialGradient(-20, 0, 6, 0, 28, 104); pg.addColorStop(0, '#f0b4bc'); pg.addColorStop(1, '#b05c70'); c.fillStyle = pg; c.fill(); c.save(); gl(); c.clip(); for (let i = 0; i < 150; i++) { const X = -96 + hash(i * 3) * 192, Y = -22 + hash(i * 7 + 1) * 104; c.fillStyle = ['rgba(150,60,90,.55)', 'rgba(240,180,150,.6)', 'rgba(110,70,150,.5)'][i % 3]; c.beginPath(); c.ellipse(X, Y, 3.4 + hash(i) * 2.6, 2.8, hash(i * 9) * 3, 0, TAU); c.fill(); } c.restore(); gl(); c.strokeStyle = '#f2d8d0'; c.lineWidth = 3.5; c.stroke(); c.strokeStyle = '#7a3a4a'; c.lineWidth = 1.4; c.stroke();
      if (g > .02) { const r = 16 + g * 72, X = 18 - g * 14, Y = 26 - g * 34; G.blobPath(X, Y, r * .98, r, 3, .06, 50); const tg = c.createRadialGradient(X - r * .3, Y - r * .3, 2, X, Y, r * 1.05); tg.addColorStop(0, G.mix(col, '#ffffff', .4)); tg.addColorStop(1, G.mix(col, '#3a1030', .35)); c.fillStyle = tg; c.fill(); c.save(); c.clip(); const n = Math.round(24 + g * 90); for (let i = 0; i < n; i++) { const a = i * 2.4, q = r * Math.sqrt((i + .5) / n) * .96, X1 = X + Math.cos(a) * q, Y1 = Y + Math.sin(a) * q; c.fillStyle = G.mix(col, '#ffffff', .3); c.beginPath(); c.arc(X1, Y1, 5.6, 0, TAU); c.fill(); c.strokeStyle = 'rgba(70,20,60,.55)'; c.lineWidth = .9; c.stroke(); c.fillStyle = '#5a2a6a'; c.beginPath(); c.arc(X1 + .8, Y1, 2.5, 0, TAU); c.fill(); } c.strokeStyle = 'rgba(190,30,50,.6)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(X, Y + r * .9); c.quadraticCurveTo(X + (i - 1.5) * r * .7, Y + r * .2, X + (i - 1.5) * r * .42, Y - r * .6); c.stroke(); } c.restore(); G.blobPath(X, Y, r * .98, r, 3, .06, 50); c.strokeStyle = 'rgba(250,226,220,.8)'; c.lineWidth = 2.4; c.stroke(); }
      // crossing of the eye nerves
      { const by = -92 - up * 1.35, hurt = Math.min(1, up / 30), pth = () => { c.beginPath(); c.moveTo(-134, -100); c.quadraticCurveTo(-60, -98, -40, by); c.quadraticCurveTo(0, by + 7, 40, by); c.quadraticCurveTo(60, -98, 134, -100); }; c.lineCap = 'round'; for (const [w, q] of [[24, '#7a6030'], [20, G.mix('#e8d08c', '#d87a60', hurt)], [9, G.mix('#fdf0c4', '#f0a890', hurt)]]) { pth(); c.strokeStyle = q; c.lineWidth = w - hurt * 4; c.stroke(); } c.strokeStyle = 'rgba(120,90,40,.45)'; c.lineWidth = 1; for (let i = -3; i < 4; i++) { c.save(); c.translate(0, i * 2.5); pth(); c.stroke(); c.restore(); } }
      c.restore(); };
    // a pancreas islet among the enzyme-making cells: beta cells in the middle, alpha cells at the rim, a capillary through it
    G.islet = (x, y, r, o = {}) => { const c = ctx, n = 30; c.save(); c.beginPath(); c.arc(x, y, r * 1.06, 0, TAU); c.fillStyle = o.col || '#c8d4e8'; c.fill(); for (let i = 0; i < n; i++) { const a = i * 2.4, q = r * Math.sqrt((i + .5) / n), al = q > r * .8 && i % 2; G.cell(x + Math.cos(a) * q, y + Math.sin(a) * q, r * .2, r * .185, {fill: al ? '#e8a07a' : '#94b4e8', edge: al ? '#8a4020' : '#3a5a98', nr: .42, seed: i, org: 0}); } G.pipe([[x - r * 1.3, y + r * .5], [x - r * .3, y + r * .1], [x + r * .3, y + r * .24], [x + r * 1.3, y - r * .5]], r * .1, '#c8444a', '#6a1018'); c.restore(); };
    // the womb cut open from the front, fundus at y -170 and cervix at y 170: muscle in whorled bundles, lining, cavity. cw = how wide the cavity is, lin = lining 0 to 1, pale = floppy muscle 0 to 1
    G.womb = (x, y, k = 1, o = {}) => { const c = ctx, cw = o.cw || 1, li = o.lin ?? .5, pa = o.pale || 0, O = [-46, 172, -62, 118, -172, 60, -162, -60, -152, -178, 152, -178, 162, -60, 172, 60, 62, 118, 46, 172], I = [-7, 172, -14, 84, -110 * cw, 20, -105 * cw, -60, -95 * cw, -122, 95 * cw, -122, 105 * cw, -60, 110 * cw, 20, 14, 84, 7, 172], M = t => O.map((v, i) => v + (I[i] - v) * t), P = (q, cl) => { c.beginPath(); c.moveTo(q[0], q[1]); c.bezierCurveTo(...q.slice(2, 8)); c.bezierCurveTo(...q.slice(8, 14)); c.bezierCurveTo(...q.slice(14, 20)); if (cl) c.closePath(); };
      c.save(); c.translate(x, y); c.scale(k, k); const g = c.createRadialGradient(-40, -80, 20, 0, -20, 210); g.addColorStop(0, G.mix('#d4727a', '#ecb8bc', pa)); g.addColorStop(1, G.mix('#8e3040', '#b8707c', pa)); P(O, 1); c.fillStyle = g; c.fill();
      c.save(); P(O, 1); c.clip(); c.lineCap = 'round'; for (let j = 0; j < 9; j++) { const t = (j + .5) / 9.5; for (let q = 0; q < 2; q++) { P(M(t + q * .045)); c.setLineDash([24 + hash(j * 3) * 30, 6 + hash(j) * 9]); c.lineDashOffset = hash(j * 7 + q) * 80; c.strokeStyle = q ? 'rgba(255,205,200,.34)' : 'rgba(96,18,36,.42)'; c.lineWidth = q ? 2.4 : 4.2; c.stroke(); } } c.setLineDash([]); for (let i = 0; i < 26; i++) { const a = -3.4 + i / 25 * 3.66, r = 126 + (i % 3) * 13, X = Math.cos(a) * r * (a > -.2 || a < -2.95 ? .9 : 1), Y = -52 + Math.sin(a) * r * .84; c.fillStyle = i % 2 ? '#c8303c' : '#5a4aa0'; c.beginPath(); c.ellipse(X, Y, 4.2, 3, a, 0, TAU); c.fill(); c.strokeStyle = 'rgba(250,210,200,.6)'; c.lineWidth = 1; c.stroke(); } c.restore();
      P(O, 1); c.strokeStyle = '#f0c4c0'; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(70,16,30,.8)'; c.lineWidth = 1.4; c.stroke();
      P(I, 1); c.fillStyle = '#e8949a'; c.strokeStyle = '#e8949a'; c.lineWidth = 6 + li * 22; c.lineJoin = 'round'; c.stroke(); c.fill(); if (li > .15) { P(I, 1); c.setLineDash([2.5, 5]); c.strokeStyle = 'rgba(150,30,60,.5)'; c.lineWidth = 4 + li * 20; c.stroke(); c.setLineDash([]); } P(I, 1); const v = c.createLinearGradient(0, -120, 0, 170); v.addColorStop(0, o.cav || '#5a1c2a'); v.addColorStop(1, '#2a0a12'); c.fillStyle = v; c.fill(); c.strokeStyle = '#f8c4bc'; c.lineWidth = 2; c.stroke(); c.restore(); };
    // a uterine tube with its folded lining and finger-like end
    G.fallop = (pts, r, o = {}) => { const c = ctx; G.duct(pts, r, {wall: o.wall || '#c8707c', lum: '#5a1c2a', wt: o.wt || 8}); c.save(); c.lineCap = 'round'; for (const q of [-.5, 0, .5]) { c.beginPath(); for (let i = 0; i <= 50; i++) { const u = i / 50, [a, b] = G.along(pts, u), [a2, b2] = G.along(pts, Math.min(1, u + .02)), n = Math.atan2(b2 - b, a2 - a) + 1.57, w = r * (q + Math.sin(i * 1.7 + q * 9) * .2); c.lineTo(a + Math.cos(n) * w, b + Math.sin(n) * w); } c.strokeStyle = 'rgba(240,168,164,.75)'; c.lineWidth = r * .16; c.stroke(); }
      if (o.end !== false) { const [x, y] = pts[pts.length - 1], [x0, y0] = G.along(pts, .93), a = Math.atan2(y - y0, x - x0), sway = Math.sin(G.t * .8) * .06; for (let i = 0; i < 11; i++) { const q = a + (i - 5) * .2 + sway, L = r * (3.1 + hash(i * 3) * 1.2), bx = x + Math.cos(a + 1.57) * (i - 5) * r * .24, by = y + Math.sin(a + 1.57) * (i - 5) * r * .24; for (const [w, col] of [[r * .52, '#8e3448'], [r * .4, '#e88e96'], [r * .14, '#fbc8c0']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + Math.cos(q) * L * .5 + Math.sin(i * 2) * r * .3, by + Math.sin(q) * L * .5, bx + Math.cos(q + (i % 2 - .5) * .3) * L, by + Math.sin(q + (i % 2 - .5) * .3) * L); c.stroke(); } } } c.restore(); };
    // one follicle: granulosa ring, fluid, egg in its zona
    G.follicle = (x, y, r, o = {}) => { const c = ctx, th = o.theca || 0, g = c.createRadialGradient(x - r * .3, y - r * .3, r * .05, x, y, r); c.save(); c.fillStyle = G.mix('#c87a78', '#d8702a', th); c.beginPath(); c.arc(x, y, r * (1.1 + th * .16), 0, TAU); c.fill(); c.fillStyle = '#8a4a9a'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); const n = Math.min(44, Math.max(10, Math.round(r * 1.5))); for (let q = 0; q < 2; q++) for (let i = 0; i < n; i++) { const a = (i + q * .5) / n * TAU, R = r * (.93 - q * .11); c.fillStyle = i % 2 ? '#d8a8d8' : '#c088c8'; c.beginPath(); c.arc(x + Math.cos(a) * R, y + Math.sin(a) * R, Math.min(5.5, r * .085 + 1), 0, TAU); c.fill(); }
      if (r > 12) { g.addColorStop(0, '#f6e6c8'); g.addColorStop(1, '#b8905a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * .76, 0, TAU); c.fill(); } if (o.egg !== false) { const e = Math.max(3.5, Math.min(13, r * .24)), a = o.at ?? 2.6, q = r > 12 ? r * .5 : 0, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; for (const [R, col] of [[e * 1.75, '#c890cc'], [e * 1.22, '#fbeef6'], [e, '#f0b8a8'], [e * .42, '#8a3a70']]) { c.fillStyle = col; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fill(); } } c.restore(); };
    // the ovary cut open: white capsule, outer zone with resting eggs, inner zone with vessels. The scene adds its follicles
    G.ovary = (x, y, rx, ry, o = {}) => { const c = ctx, e = (k, dy = 0) => { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, w = 1 + .025 * Math.sin(a * 3 + 1) + .018 * Math.sin(a * 7); c.lineTo(x + Math.cos(a) * rx * k * w, y + dy + Math.sin(a) * ry * k * w); } c.closePath(); }; c.save(); const cap = o.cap || 0, g = c.createRadialGradient(x - rx * .3, y - ry * .4, 4, x, y, rx); g.addColorStop(0, '#f4c8bc'); g.addColorStop(1, '#c07a78'); e(1); c.fillStyle = '#f6eee6'; c.fill(); e(1 - Math.min(.09, (3 + cap * 7) / ry)); c.fillStyle = g; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(150,70,80,.35)'; c.lineWidth = 1.3; for (let i = 0; i < rx * ry / 130; i++) { const a = i * 2.4, q = Math.sqrt(hash(i * 3)) * .95, X = x + Math.cos(a) * rx * q, Y = y + Math.sin(a) * ry * q; c.beginPath(); c.moveTo(X - 7, Y - 3); c.quadraticCurveTo(X, Y + (hash(i) - .5) * 9, X + 7, Y + 2); c.stroke(); } e(.45); c.fillStyle = 'rgba(178,72,84,.45)'; c.fill(); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .12 + hash(i) * .3; c.fillStyle = i % 2 ? '#c8303c' : '#5a4aa0'; c.beginPath(); c.arc(x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q, Math.max(1.8, ry * .035), 0, TAU); c.fill(); } const n = o.eggs ?? 22, es = Math.max(1.8, ry * .035); for (let i = 0; i < n; i++) { const a = i / n * TAU + hash(i) * .2, q = .84 + hash(i * 5) * .06; for (const [R, col] of [[es * 1.6, '#a86aa0'], [es, '#fbe8e0'], [es * .4, '#8a3a70']]) { c.fillStyle = col; c.beginPath(); c.arc(x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q, R, 0, TAU); c.fill(); } } c.restore(); e(1); c.strokeStyle = 'rgba(110,60,60,.7)'; c.lineWidth = 1.5; c.stroke(); c.restore(); };
    // a baby curled up, head at the top, facing left; about 210 high at k 1
    G.baby = (x, y, k = 1, o = {}) => { const c = ctx; c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(k * (o.flip ? -1 : 1), k); const br = 1 + Math.sin(G.t * 1.5) * .008; c.scale(br, br); const sk = (X, Y, r) => { const g = c.createRadialGradient(X - r * .35, Y - r * .4, r * .1, X, Y, r); g.addColorStop(0, o.col ? G.mix(o.col, '#ffffff', .45) : '#fbdcc8'); g.addColorStop(.6, o.col || '#eab39a'); g.addColorStop(1, '#b0705c'); return g; }, st = (w = 1.8) => { c.strokeStyle = 'rgba(120,58,48,.75)'; c.lineWidth = w; c.stroke(); };
      if (o.cord !== false) { for (const [w, q] of [[13, '#a08a9a'], [10, '#e6dce4'], [3, '#8a5ab0']]) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(-22, 30); c.bezierCurveTo(-70, 18, -84, 60, -60, 84); c.bezierCurveTo(-40, 104, -64, 116, -86, 104); c.stroke(); } }
      // back and bottom
      c.beginPath(); c.moveTo(8, -34); c.bezierCurveTo(58, -26, 70, 40, 52, 78); c.bezierCurveTo(38, 106, -4, 106, -14, 84); c.bezierCurveTo(-24, 58, -30, 10, -20, -28); c.closePath(); c.fillStyle = sk(22, 22, 88); c.fill(); st(); c.strokeStyle = 'rgba(150,80,66,.35)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(26 + i, -2 + i * 9); c.quadraticCurveTo(14, 2 + i * 9, 2, -2 + i * 9); c.stroke(); }
      // far and near leg
      const limb = (p, w0, w1, dim) => { for (const [d, q] of [[3, '#a4644f'], [0, G.mix(o.col || '#eab39a', '#7a4030', dim)], [-.55, G.mix(o.col || '#f8d4c0', '#8a5040', dim)]]) { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = q; c.lineWidth = d < 0 ? w0 * .4 : w0 + d; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); c.lineWidth = d < 0 ? w1 * .35 : w1 + d; c.beginPath(); c.moveTo(p[4], p[5]); c.quadraticCurveTo(p[6], p[7], p[8], p[9]); c.stroke(); } };
      limb([22, 78, -14, 70, -46, 42, -48, 66, -18, 96], 25, 17, .28); limb([30, 82, -6, 84, -40, 58, -36, 84, 2, 104], 30, 20, 0); c.beginPath(); c.ellipse(-6, 107, 19, 8, .18, 0, TAU); c.fillStyle = sk(-10, 104, 20); c.fill(); st(1.4); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-24 + i * 2.6, 101 - i * 1.2, 2.6, 0, TAU); c.fill(); st(.8); }
      // head
      c.beginPath(); c.moveTo(12, -34); c.bezierCurveTo(62, -52, 62, -122, 2, -124); c.bezierCurveTo(-32, -124, -48, -104, -46, -86); c.quadraticCurveTo(-46, -78, -50, -74); c.quadraticCurveTo(-58, -66, -52, -63); c.quadraticCurveTo(-48, -62, -49, -58); c.quadraticCurveTo(-54, -54, -48, -51); c.quadraticCurveTo(-51, -46, -46, -44); c.quadraticCurveTo(-44, -34, -30, -33); c.quadraticCurveTo(-14, -30, 12, -34); c.closePath(); c.fillStyle = sk(-2, -84, 62); c.fill(); st(); c.save(); c.clip(); c.strokeStyle = 'rgba(110,70,50,.3)'; c.lineWidth = 1.4; for (let i = 0; i < 26; i++) { const a = -2.2 + i / 26 * 2.7; c.beginPath(); c.moveTo(2 + Math.cos(a) * 36, -80 + Math.sin(a) * 34); c.lineTo(4 + Math.cos(a) * 54, -80 + Math.sin(a) * 50); c.stroke(); } c.restore();
      c.strokeStyle = '#7a4034'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-41, -76); c.quadraticCurveTo(-34, -71, -26, -76); c.stroke(); c.lineWidth = 1.4; c.beginPath(); c.moveTo(-43, -86); c.quadraticCurveTo(-34, -91, -25, -87); c.stroke(); c.beginPath(); c.moveTo(-48, -55); c.lineTo(-38, -54); c.stroke(); c.beginPath(); c.ellipse(12, -70, 8, 12, .2, 0, TAU); c.fillStyle = '#e0a28c'; c.fill(); st(1.6); c.beginPath(); c.ellipse(11, -69, 3.5, 7, .2, 0, TAU); st(1.2); c.fillStyle = 'rgba(230,110,100,.28)'; c.beginPath(); c.arc(-28, -60, 10, 0, TAU); c.fill();
      limb([12, -20, 10, 14, -18, 22, -38, 12, -34, -18], 19, 14, 0); c.beginPath(); c.arc(-34, -24, 10, 0, TAU); c.fillStyle = sk(-36, -26, 11); c.fill(); st(1.4); c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-43, -28 + i * 4.5); c.lineTo(-35, -27 + i * 4.5); c.stroke(); } c.restore(); };
    // the placenta from the side: lobes toward the womb, smooth skin and vessels toward the baby (below)
    G.placenta = (x, y, w, h, rot = 0, o = {}) => { const c = ctx; c.save(); c.translate(x, y); c.rotate(rot); const n = Math.max(5, Math.round(w / 26)), p = () => { c.beginPath(); c.moveTo(-w / 2, h * .1); for (let i = 0; i < n; i++) { const a = -w / 2 + w * i / n, b = a + w / n, up = u => -h * .62 * Math.sqrt(Math.max(0, 1 - (u / (w / 2)) ** 2 * .9)); c.quadraticCurveTo((a + b) / 2, up((a + b) / 2) * 1.35, b, i === n - 1 ? h * .1 : up(b)); } c.quadraticCurveTo(0, h * .62, -w / 2, h * .1); c.closePath(); }; p(); const g = c.createLinearGradient(0, -h * .7, 0, h * .4); g.addColorStop(0, '#6a1424'); g.addColorStop(.7, '#a83448'); g.addColorStop(1, '#d88a98'); c.fillStyle = g; c.fill(); c.save(); c.clip(); for (let i = 0; i < w * h / 45; i++) { c.strokeStyle = i % 2 ? 'rgba(240,130,140,.4)' : 'rgba(60,6,18,.45)'; c.lineWidth = 2; const X = (hash(i * 3) - .5) * w, Y = -h * .7 + hash(i * 7) * h * .95; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + 5, Y + 4, X + (hash(i) - .5) * 14, Y + 9); c.stroke(); } c.restore(); p(); c.strokeStyle = '#3a0812'; c.lineWidth = 1.5; c.stroke(); c.strokeStyle = '#d8c0d8'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-w / 2, h * .1); c.quadraticCurveTo(0, h * .62, w / 2, h * .1); c.stroke(); for (let i = 0; i < 6; i++) { c.strokeStyle = i % 2 ? '#c8303c' : '#4a4aa8'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, h * .36); c.quadraticCurveTo((i - 2.5) * w * .06, h * .24, (i - 2.5) * w * .15, h * .16); c.stroke(); } c.restore(); };
    // a branch of the placenta (chorionic villus): cell layer outside, the baby's vessels inside
    G.chorion = (x, y, len, a, w = 26, d = 0, max = 3) => { const c = ctx, segs = [], go = (X, Y, L, A, W, D) => { const x2 = X + Math.cos(A) * L, y2 = Y + Math.sin(A) * L; segs.push([X, Y, X + Math.cos(A + .14) * L * .5, Y + Math.sin(A + .14) * L * .5, x2, y2, W]); if (D < max) for (const s of [-1, 1]) go(x2, y2, L * (.66 + hash(D * 3 + s + X) * .14), A + s * (.42 + hash(D + s * 2 + Y) * .22), W * .76, D + 1); }; go(x, y, len, a, w, d); c.save(); c.lineCap = 'round'; const draw = (f, col, off = 0) => { c.strokeStyle = col; for (const q of segs) { const n = Math.atan2(q[5] - q[1], q[4] - q[0]) + 1.57, X = Math.cos(n) * off * q[6], Y = Math.sin(n) * off * q[6]; c.lineWidth = Math.max(1, q[6] * f); c.beginPath(); c.moveTo(q[0] + X, q[1] + Y); c.quadraticCurveTo(q[2] + X, q[3] + Y, q[4] + X, q[5] + Y); c.stroke(); } };
      draw(1.18, '#6a2440'); draw(1.06, '#d8809a'); for (const q of segs) for (const s of [-1, 1]) for (let i = 0; i < q[6] * .32 + 2; i++) { const u = (i + .5) / (q[6] * .32 + 2), n = Math.atan2(q[5] - q[1], q[4] - q[0]) + 1.57, X = q[0] + (q[4] - q[0]) * u + Math.cos(n) * s * q[6] * .44, Y = q[1] + (q[5] - q[1]) * u + Math.sin(n) * s * q[6] * .44; c.fillStyle = '#5a2a80'; c.beginPath(); c.arc(X, Y, Math.max(1.3, q[6] * .075), 0, TAU); c.fill(); } draw(.72, '#f4c4c8'); draw(.2, '#c8303c', -.17); draw(.2, '#5a50b0', .17); c.restore(); };
    // one smooth muscle cell, lying flat: tapered, cigar nucleus, filaments; sq = 0 relaxed to 1 squeezed
    G.spindle = (x, y, l, h, o = {}) => { const c = ctx, sq = o.sq || 0, L = l * (1 - sq * .22), H = h * (1 + sq * .3), p = () => { c.beginPath(); c.moveTo(-L, 0); c.bezierCurveTo(-L * .55, -H * .2, -L * .45, -H, 0, -H); c.bezierCurveTo(L * .45, -H, L * .55, -H * .2, L, 0); c.bezierCurveTo(L * .55, H * .2, L * .45, H, 0, H); c.bezierCurveTo(-L * .45, H, -L * .55, H * .2, -L, 0); }; c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); if (o.rot) c.rotate(o.rot); const g = c.createLinearGradient(0, -H, 0, H), f = o.fill || '#d06a72'; g.addColorStop(0, G.mix(f, '#ffffff', .35)); g.addColorStop(.5, f); g.addColorStop(1, G.mix(f, '#3a0818', .5)); p(); c.fillStyle = g; c.fill(); c.save(); c.clip(); c.lineWidth = 1.2; for (let i = -4; i <= 4; i++) { c.strokeStyle = i % 2 ? 'rgba(90,14,36,.4)' : 'rgba(255,214,208,.4)'; c.beginPath(); c.moveTo(-L, 0); c.quadraticCurveTo(0, i * H * .5, L, 0); c.stroke(); } c.restore(); p(); c.strokeStyle = '#6a1a2c'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#4a2a78'; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, X = Math.cos(a) * L * .2; c.lineTo(X, Math.sin(a) * H * .3 + Math.sin(X * .35) * sq * H * .2); } c.closePath(); c.fill(); c.strokeStyle = '#a888d8'; c.lineWidth = 1.3; c.stroke(); c.restore(); };
    // the pituitary on its stalk, alone
    G.pitu = (x, y, r = 30) => { const c = ctx; c.save(); c.translate(x, y); c.scale(r / 30, r / 30); c.fillStyle = '#c87a90'; c.beginPath(); c.moveTo(-9, -46); c.quadraticCurveTo(-4, -28, -4, -10); c.lineTo(5, -10); c.quadraticCurveTo(5, -28, 11, -46); c.fill(); for (const [X, Y, a, b, q, w] of [[-9, 4, 26, 19, '#f0a8b4', '#a04860'], [19, 6, 14, 15, '#f4d0c4', '#b07870']]) { const g = c.createRadialGradient(X - a * .4, Y - b * .5, 1, X, Y, a); g.addColorStop(0, G.mix(q, '#ffffff', .3)); g.addColorStop(1, w); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, a, b, 0, 0, TAU); c.fill(); c.strokeStyle = '#7a3448'; c.lineWidth = 1.3; c.stroke(); } for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? 'rgba(150,50,90,.45)' : 'rgba(250,210,190,.5)'; c.beginPath(); c.arc(-9 + (hash(i) - .5) * 42, 4 + (hash(i * 3) - .5) * 26, 1.8, 0, TAU); c.fill(); } c.restore(); };
    // an artery wall cut lengthwise, lumen on top. f(x) = y of its inner face; iel, eel, bot = where the inner elastic sheet, outer elastic sheet and outer edge lie
    G.artwall = (f, iel, eel, bot, o = {}) => { const c = ctx, H = Math.round(bot - iel), M = Math.round(eel - iel), key = ['aw', H, M, o.lam || 0].join('|'), cv = keepCv(key, 1000, H, d => { d.fillStyle = '#9a3440'; d.fillRect(0, 0, 1000, M); const n = Math.max(2, Math.round(M / 24)), h = M / n; for (let j = 0; j < n; j++) { for (let i = 0; i < 11; i++) { const x = -40 + i * 104 + (j % 2) * 52 + hash(i + j * 9) * 14, y = h * (j + .5), L = 62, W = h * .46, g = d.createLinearGradient(0, y - W, 0, y + W); g.addColorStop(0, '#e08a8c'); g.addColorStop(.5, '#c25862'); g.addColorStop(1, '#7a2230'); d.fillStyle = g; d.beginPath(); d.moveTo(x - L, y); d.bezierCurveTo(x - L * .5, y - W * .3, x - L * .4, y - W, x, y - W); d.bezierCurveTo(x + L * .4, y - W, x + L * .5, y - W * .3, x + L, y); d.bezierCurveTo(x + L * .5, y + W * .3, x + L * .4, y + W, x, y + W); d.bezierCurveTo(x - L * .4, y + W, x - L * .5, y + W * .3, x - L, y); d.fill(); d.strokeStyle = 'rgba(80,14,30,.7)'; d.lineWidth = 1; d.stroke(); d.fillStyle = '#4a2a78'; d.beginPath(); d.ellipse(x, y, 15, W * .32, 0, 0, TAU); d.fill(); d.strokeStyle = '#a084d0'; d.stroke(); } if (j) for (const [w, q] of [[4, '#7a4a20'], [2.4, '#f0cc80']]) { d.strokeStyle = q; d.lineWidth = w; d.beginPath(); for (let x = -5; x <= 1005; x += 6) d.lineTo(x, h * j + Math.sin(x * .07 + j * 2) * 2.4); d.stroke(); } }
        const g = d.createLinearGradient(0, M, 0, H); g.addColorStop(0, '#e6c4a8'); g.addColorStop(1, '#c89a7c'); d.fillStyle = g; d.fillRect(0, M, 1000, H - M); for (let k = 0; k < (H - M) * 1.1; k++) { const y = M + 4 + hash(k * 3) * (H - M - 4), x = hash(k * 7) * 1040 - 20, L = 40 + hash(k) * 60; d.strokeStyle = k % 3 ? 'rgba(255,240,220,.55)' : 'rgba(140,86,60,.45)'; d.lineWidth = 1.2 + hash(k * 5) * 2; d.beginPath(); d.moveTo(x, y); d.bezierCurveTo(x + L * .3, y - 5, x + L * .6, y + 5, x + L, y); d.stroke(); } for (let k = 0; k < 14; k++) { const x = 30 + k * 72 + hash(k) * 20, y = M + 14 + hash(k * 9) * Math.max(4, H - M - 28); d.fillStyle = '#6a4a90'; d.beginPath(); d.ellipse(x, y, 9, 3, hash(k) - .5, 0, TAU); d.fill(); } for (const x of [170, 520, 830]) { const y = M + (H - M) * .55, r = Math.min(10, (H - M) * .22); d.fillStyle = '#e08a88'; d.beginPath(); d.arc(x, y, r, 0, TAU); d.fill(); d.fillStyle = '#7a0c18'; d.beginPath(); d.arc(x, y, r * .6, 0, TAU); d.fill(); } });
      c.drawImage(cv, 0, iel, 1000, H); for (const [y, w] of [[eel, 3]]) for (const [k, q] of [[w + 2, '#7a4a20'], [w, '#f0cc80']]) { c.strokeStyle = q; c.lineWidth = k; c.beginPath(); for (let x = -5; x <= 1005; x += 8) c.lineTo(x, y + Math.sin(x * .06) * 2.5); c.stroke(); }
      c.save(); c.beginPath(); c.moveTo(-5, iel); for (let x = -5; x <= 1005; x += 10) c.lineTo(x, f(x)); c.lineTo(1005, iel); c.closePath(); const g = c.createLinearGradient(0, iel - 130, 0, iel); g.addColorStop(0, o.in1 || '#f2d6c4'); g.addColorStop(1, o.in2 || '#dcae98'); c.fillStyle = g; c.fill(); c.clip(); for (let k = 0; k < 90; k++) { const x = hash(k * 7) * 1040 - 20, y = f(x) + hash(k * 3) * (iel - f(x)), L = 34 + hash(k) * 40; c.strokeStyle = k % 2 ? 'rgba(255,246,236,.6)' : 'rgba(170,110,90,.35)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y - 5 + hash(k * 9) * 8, x + L, f(x + L) + (y - f(x)) * .98); c.stroke(); } c.restore();
      for (const [k, q] of [[8, '#7a4a20'], [5.5, '#e8b860'], [2, '#fff0c0']]) { c.strokeStyle = q; c.lineWidth = k; c.beginPath(); for (let x = -5; x <= 1005; x += 6) c.lineTo(x, iel + Math.sin(x * .09) * 3.2); c.stroke(); } };
    // endothelial cells lying along y = f(x)
    G.endo = (f, o = {}) => { const c = ctx, n = o.n || 15, w = 1000 / n, gap = o.gap || 0; for (let i = 0; i < n; i++) { const x = (i + .5) * w; if (o.skip && o.skip(x)) continue; const y = f(x), a = Math.atan2(f(x + 6) - f(x - 6), 12), L = w * (.52 - gap * .16), h = o.h || 8, m = o.up === false ? -1 : 1; c.save(); c.translate(x, y); c.rotate(a); const g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, G.mix(o.col || '#f4c0bc', '#ffffff', .4)); g.addColorStop(1, G.mix(o.col || '#d88890', '#5a1020', .35)); c.fillStyle = g; c.beginPath(); c.moveTo(-L, 2 * m); c.bezierCurveTo(-L * .5, 0, -L * .35, -h * m, 0, -h * m); c.bezierCurveTo(L * .35, -h * m, L * .5, 0, L, 2 * m); c.bezierCurveTo(L * .5, h * .6 * m, -L * .5, h * .6 * m, -L, 2 * m); c.fill(); c.strokeStyle = 'rgba(110,30,50,.75)'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#5a3490'; c.beginPath(); c.ellipse(0, -h * .28 * m, L * .28, h * .36, 0, 0, TAU); c.fill(); c.strokeStyle = '#b8a0e0'; c.lineWidth = 1; c.stroke(); c.restore(); } };
    // the two ventricles cut across: rv = how stretched the right one is (0 to 1), sq = beat (0 to 1)
    G.sax = (x, y, k = 1, o = {}) => { const c = ctx, rv = o.rv || 0, sq = o.sq || 0; c.save(); c.translate(x, y); c.scale(k, k); const flat = rv * 38, lvr = 66 - sq * 20 - rv * 8, R = 118;
      const rvO = () => { const w = 150 + rv * 62; c.beginPath(); c.moveTo(30, -R - 4); c.bezierCurveTo(-60, -R - 40 - rv * 26, -w - 40, -90 - rv * 24, -w - 24, 10); c.bezierCurveTo(-w - 10, 96 + rv * 26, -70, R + 34 + rv * 18, 30, R + 4); c.closePath(); }, lvO = q => { c.beginPath(); c.moveTo(26, -q); c.bezierCurveTo(26 + q * .8, -q, 26 + q * 1.25, -q * .5, 26 + q * 1.25, 0); c.bezierCurveTo(26 + q * 1.25, q * .5, 26 + q * .8, q, 26, q); c.bezierCurveTo(26 - q * .8, q, 26 - q * 1.1 + flat * q / R, q * .55, 26 - q * 1.1 + flat * q / R * 1.6, 0); c.bezierCurveTo(26 - q * 1.1 + flat * q / R, -q * .55, 26 - q * .8, -q, 26, -q); c.closePath(); };
      const mus = (X, Y, r) => { const g = c.createRadialGradient(X - 30, Y - 50, 10, X, Y, r); g.addColorStop(0, '#d06a62'); g.addColorStop(1, '#7a2028'); return g; };
      rvO(); c.fillStyle = '#e8c074'; c.lineJoin = 'round'; c.strokeStyle = '#e8c074'; c.lineWidth = 14; c.stroke(); lvO(R); c.stroke(); rvO(); c.fillStyle = mus(-90, 0, 200); c.fill(); c.save(); rvO(); c.clip(); c.save(); c.translate(-46, 0); c.scale(.86 + rv * .06, .86 + rv * .06); c.translate(46, 0); rvO(); c.fillStyle = '#4a1430'; c.fill(); c.clip(); for (let i = 0; i < 24; i++) { const a = 1.5 + i / 23 * 3.3, w = 168 + rv * 60; c.fillStyle = '#b04a4c'; G.blobPath(Math.cos(a) * w - 10, Math.sin(a) * (R + 12 + rv * 20), 15, 11, i, .2); c.fill(); } G.flow(8, 71, (u, i) => [-60 - hash(i) * (70 + rv * 50) + Math.sin(u * 6 + i) * 12, -70 + hash(i * 3) * 140 + Math.cos(u * 6 + i) * 12], .12, (X, Y, i) => G.rbc(X, Y, 8, i, '#7a3a80')); c.restore(); c.restore();
      lvO(R); c.fillStyle = mus(26, 0, 170); c.fill(); c.save(); lvO(R); c.clip(); c.lineCap = 'round'; for (let j = 0; j < 8; j++) { const q = 72 + j * 6.4; lvO(q); c.setLineDash([16 + hash(j) * 16, 6]); c.lineDashOffset = hash(j * 3) * 60; c.strokeStyle = j % 2 ? 'rgba(255,190,176,.4)' : 'rgba(80,10,18,.42)'; c.lineWidth = 2.6; c.stroke(); } c.setLineDash([]); c.restore(); lvO(R); c.strokeStyle = '#5a1018'; c.lineWidth = 2; c.stroke(); lvO(lvr); c.fillStyle = '#6a0c16'; c.fill(); c.strokeStyle = '#e8a098'; c.lineWidth = 3; c.stroke(); for (const [X, Y] of [[.62, .52], [.62, -.52]]) { c.fillStyle = '#b84a4c'; G.blobPath(26 + X * lvr, Y * lvr, 15, 13, 4, .1); c.fill(); c.strokeStyle = '#6a1820'; c.lineWidth = 1.4; c.stroke(); } G.flow(6, 72, (u, i) => [22 + Math.cos(i * 2 + u * 6) * lvr * .4, Math.sin(i * 2 + u * 6) * lvr * .4], .14, (X, Y, i) => G.rbc(X, Y, 8, i, '#d0303a')); c.restore(); };
    // muscle cut across: bundles of fibers in their sleeves, fascia around
    G.muscut = (x, y, rx, ry, rot = 0, o = {}) => { const c = ctx, col = o.col || '#b84a48'; c.save(); c.translate(x, y); c.rotate(rot); G.blobPath(0, 0, rx, ry, o.seed || 3, .05); c.fillStyle = G.mix(col, '#f0d0b8', .45); c.fill(); c.save(); c.clip(); const n = Math.round(rx * ry / 190); for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / n), X = Math.cos(a) * rx * q, Y = Math.sin(a) * ry * q; c.fillStyle = G.mix(col, i % 3 ? '#7a1c24' : '#e08a80', .22); G.blobPath(X, Y, 11.5, 10, i, .14, 9); c.fill(); for (let k = 0; k < 7; k++) { c.fillStyle = 'rgba(255,190,176,.35)'; c.beginPath(); c.arc(X + Math.cos(k * .9) * 5.4 * (k ? 1 : 0), Y + Math.sin(k * .9) * 4.8 * (k ? 1 : 0), 1.7, 0, TAU); c.fill(); } } c.restore(); G.blobPath(0, 0, rx, ry, o.seed || 3, .05); c.strokeStyle = '#f4ecdc'; c.lineWidth = o.lw || 4; c.stroke(); c.strokeStyle = 'rgba(120,80,70,.5)'; c.lineWidth = 1; c.stroke(); c.restore(); };
    // a long bone cut across: hard ring with osteons, fatty marrow
    G.bonering = (x, y, r, sy = .85) => { const c = ctx; c.save(); c.translate(x, y); c.scale(1, sy); G.blobPath(0, 0, r, r, 2, .06); const g = c.createRadialGradient(-r * .3, -r * .3, 2, 0, 0, r); g.addColorStop(0, '#fbf0d6'); g.addColorStop(1, '#cdb48a'); c.fillStyle = g; c.fill(); c.strokeStyle = '#8a7048'; c.lineWidth = 1.6; c.stroke(); for (let i = 0; i < 40; i++) { const a = i * 2.4, q = r * (.62 + hash(i) * .3), R = r * .07; c.strokeStyle = 'rgba(140,110,70,.6)'; c.lineWidth = .8; c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, R, 0, TAU); c.stroke(); c.fillStyle = '#7a4a30'; c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, R * .3, 0, TAU); c.fill(); } G.blobPath(0, 0, r * .52, r * .5, 5, .08); c.fillStyle = '#e8b860'; c.fill(); c.save(); c.clip(); for (let i = 0; i < 40; i++) { const a = i * 2.4, q = r * .5 * Math.sqrt(i / 40); c.fillStyle = i % 5 ? '#f6dc98' : '#b8343c'; c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, r * .062, 0, TAU); c.fill(); c.strokeStyle = 'rgba(150,100,40,.5)'; c.stroke(); } c.restore(); c.restore(); };
    const KD = new Map(); G.kidcut = (x, y, k = 1, o = {}) => { const c0 = ctx, dil = o.dil || 0, sick = Math.round((o.sick || 0) * 8) / 8, S = 2, key = 'k' + sick; let cv = KD.get(key);
      const outline = c => { c.beginPath(); c.moveTo(38, -146); c.bezierCurveTo(-30, -178, -112, -120, -116, -8); c.bezierCurveTo(-118, 108, -44, 176, 30, 148); c.bezierCurveTo(84, 124, 62, 74, 40, 44); c.bezierCurveTo(24, 20, 24, -14, 40, -40); c.bezierCurveTo(66, -78, 90, -122, 38, -146); c.closePath(); };
      if (!cv) { cv = document.createElement('canvas'); cv.width = 260 * S; cv.height = 360 * S; const c = cv.getContext('2d'); c.scale(S, S); c.translate(140, 180); let r0 = 77; const R = () => (r0 = (r0 * 16807 + 11) % 2147483647) / 2147483647;
        outline(c); const g = c.createRadialGradient(20, 0, 40, -10, 0, 170); g.addColorStop(0, G.mix('#a8483f', '#a08070', sick)); g.addColorStop(.75, G.mix('#b85a4c', '#b0988a', sick)); g.addColorStop(1, G.mix('#8a3430', '#8a7468', sick)); c.fillStyle = g; c.fill(); c.save(); c.clip();
        for (let i = 0; i < 520; i++) { const a = 1.1 + R() * 4.1, q = .74 + R() * .27, X = 4 + Math.cos(a) * 118 * q, Y = Math.sin(a) * 160 * q, l = 5 + R() * 9; c.strokeStyle = R() > .5 ? 'rgba(255,196,170,.2)' : 'rgba(80,16,20,.22)'; c.lineWidth = .8; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l * 1.2); c.stroke(); }
        for (let i = 0; i < 210; i++) { const a = 1.05 + R() * 4.2, q = .78 + R() * .17; if (R() < sick * .75) continue; c.fillStyle = '#7a1420'; c.beginPath(); c.arc(4 + Math.cos(a) * 118 * q, Math.sin(a) * 160 * q, 1.5, 0, TAU); c.fill(); }
        for (let i = 0; i < 8; i++) { const a = 1.42 + i * .49, bx = 6 + Math.cos(a) * 88, by = Math.sin(a) * 122, tx = 10 + Math.cos(a) * 38, ty = Math.sin(a) * 58, nx = -(by - ty), ny = bx - tx, L = Math.hypot(nx, ny), u = nx / L * 21, v = ny / L * 21, pyr = () => { c.beginPath(); c.moveTo(tx - u * .16, ty - v * .16); c.lineTo(bx - u, by - v); c.quadraticCurveTo(bx + Math.cos(a) * 9, by + Math.sin(a) * 9, bx + u, by + v); c.lineTo(tx + u * .16, ty + v * .16); c.closePath(); };
          pyr(); const p = c.createLinearGradient(bx, by, tx, ty); p.addColorStop(0, G.mix('#6a1a22', '#6a4a44', sick)); p.addColorStop(1, G.mix('#c07a68', '#a8948a', sick)); c.fillStyle = p; c.fill(); c.save(); c.clip(); for (let j = -7; j < 8; j++) { c.strokeStyle = j % 2 ? 'rgba(255,190,170,.3)' : 'rgba(50,6,14,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(bx + u * j / 6, by + v * j / 6); c.lineTo(tx + u * j / 34, ty + v * j / 34); c.stroke(); } c.restore(); c.strokeStyle = 'rgba(60,8,16,.4)'; c.lineWidth = 1; pyr(); c.stroke(); c.strokeStyle = '#a8202a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(tx + u * .8, ty + v * .8); c.quadraticCurveTo(bx + u * 1.25, by + v * 1.25, bx + Math.cos(a) * 7, by + Math.sin(a) * 7); c.stroke(); }
        for (let i = 0; i < 60; i++) { const a = R() * TAU, q = Math.sqrt(R()); c.fillStyle = ['#e8c878', '#dcb868', '#f0d890'][i % 3]; c.beginPath(); c.arc(32 + Math.cos(a) * 34 * q, Math.sin(a) * 66 * q, 6 + R() * 4, 0, TAU); c.fill(); c.strokeStyle = 'rgba(150,110,50,.35)'; c.lineWidth = .7; c.stroke(); }
        if (sick) for (let i = 0; i < 22 * sick; i++) { const a = 1.2 + R() * 3.9; c.fillStyle = 'rgba(226,206,188,.5)'; c.beginPath(); c.ellipse(4 + Math.cos(a) * 112, Math.sin(a) * 154, 5 + R() * 9, 4 + R() * 6, a, 0, TAU); c.fill(); }
        c.restore(); outline(c); c.strokeStyle = '#e8c4b0'; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = 'rgba(90,30,30,.7)'; c.lineWidth = 1; c.stroke(); KD.set(key, cv); }
      const c = c0; c.save(); c.translate(x, y); c.scale(k, k);
      if (o.pipes !== false) { G.pipe([[46, -14], [96, -20], [190, -26]], 8, '#c04a48', '#9a1420'); G.pipe([[46, 12], [100, 12], [190, 8]], 10.5, '#5a68b8', '#2a3478'); }
      c.save(); c.scale(1 + dil * .1, 1 + dil * .06); c.drawImage(cv, -140, -180, 260, 360); if (o.tint && o.tint[1] > .01) { outline(c); c.fillStyle = G.rgba(o.tint[0], o.tint[1]); c.fill(); }
      const ur = o.ur || '#e6cf7a', W = 1 + dil * 1.25, cup = [[-12, -78], [-30, -42], [-36, 0], [-29, 42], [-10, 80]]; for (const pass of [0, 1, 2]) { const w = [5, 2.4, 0][pass]; c.strokeStyle = c.fillStyle = ['#a8806a', '#f2dcc6', ur][pass]; c.lineCap = c.lineJoin = 'round'; for (const [px, py] of cup) { c.lineWidth = 7 * W + w * 2; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px * .1 + 12, py * .75, 36, py * .16 + 14); c.stroke(); c.beginPath(); c.ellipse(px, py, 7 * W + w, 10 * W + w, Math.atan2(py, px - 40), 0, TAU); c.fill(); } c.beginPath(); c.ellipse(40, 14, 17 * W + w, 27 * (1 + dil * .7) + w, -.1, 0, TAU); c.fill(); c.lineWidth = 9 + dil * 9 + w * 2; c.lineCap = 'butt'; c.beginPath(); c.moveTo(44, 26); c.quadraticCurveTo(62, 50, 64, 98); c.stroke(); }
      if (o.over) { c.save(); outline(c); c.clip(); o.over(c); c.restore(); } c.restore(); c.restore(); return (a, b) => [x + a * k * (1 + dil * .1), y + b * k * (1 + dil * .06)]; };
    // a thigh or shin bone sawn lengthwise is drawn with G.bonecut: hard shell, spongy lattice, marrow. por 0..1 = thinned
    G.bonecut = (x, y, w, h, o = {}) => { const por = Math.round((o.por || 0) * 5) / 5, key = ['bone', w, h, por, o.mar || ''].join('|'); const cv = keepCv(key, w, h, c => { c.fillStyle = G.mix(o.mar || '#8a2a30', '#d8a850', por * .55); c.fillRect(0, 0, w, h); let r0 = 91; const R = () => (r0 = (r0 * 16807 + 11) % 2147483647) / 2147483647; for (let i = 0; i < w * h / 160; i++) { c.fillStyle = R() < .3 + por * .4 ? 'rgba(246,220,150,.75)' : 'rgba(190,60,66,.6)'; c.beginPath(); c.arc(R() * w, R() * h, 2 + R() * 3, 0, TAU); c.fill(); }
      const st = 25, P = []; for (let j = 0; j * st < h + st; j++) for (let i = 0; i * st < w + st; i++) P.push([i * st + (R() - .5) * 17, j * st + (R() - .5) * 17, i, j]); const n = Math.floor((w + st) / st) + ((w + st) % st ? 1 : 0); for (const [lw, col] of [[7, '#a8906a'], [5, '#ecdfc0'], [2, '#fbf4e0']]) { let q = 5; const Q = () => (q = (q * 16807 + 11) % 2147483647) / 2147483647; for (let a = 0; a < P.length; a++) for (const b of [a + 1, a + n, a + n + 1]) { const v = Q(); if (!P[b] || Math.abs(P[b][2] - P[a][2]) > 1 || v < .22 + por * .42) continue; c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = Math.max(.6, lw * (1 - por * .45)); c.beginPath(); c.moveTo(P[a][0], P[a][1]); c.quadraticCurveTo((P[a][0] + P[b][0]) / 2 + 3, (P[a][1] + P[b][1]) / 2 - 3, P[b][0], P[b][1]); c.stroke(); } }
      const sh = 20 * (1 - por * .5); for (const yy of [0, h - sh]) { const g = c.createLinearGradient(0, yy, 0, yy + sh); g.addColorStop(0, '#d8c8a0'); g.addColorStop(.5, '#f2e8cc'); g.addColorStop(1, '#c8b488'); c.fillStyle = g; c.fillRect(0, yy, w, sh); c.fillStyle = 'rgba(110,80,50,.5)'; for (let i = 0; i < w / 15; i++) { c.beginPath(); c.arc(i * 15 + 6 + R() * 4, yy + sh * (.3 + R() * .4), .8 + por * 2.2 * R(), 0, TAU); c.fill(); } } }); ctx.save(); ctx.drawImage(cv, x, y, w, h); ctx.restore(); };
    // a row of tall lining cells shoulder to shoulder on their base membrane. y = free surface, s = 1 cells hang below it, -1 above. o.w cell width, o.brush 0..1, o.fill, o.sick(i) 0..1, o.gone(i) true leaves a gap, o.goblet every nth cell holds mucus, o.blood false hides the capillary under the row
    G.columnar = (x1, x2, y, h, s = 1, o = {}) => { const w = o.w || 62, n = Math.ceil((x2 - x1) / w), fill = o.fill || '#dc9a8e', br = Math.round((o.brush ?? 1) * 4) / 4; const spr = (v, q, gob) => keepCv(['col', w, h, fill, v, q, gob].join('|'), w + 4, h + 4, c => { c.translate(2, 2); let r0 = v * 991 + 17; const R = () => (r0 = (r0 * 16807 + 11) % 2147483647) / 2147483647, col = G.mix(fill, '#8a7a78', q * .6), body = () => { c.beginPath(); c.moveTo(1, 5); c.quadraticCurveTo(w * .5, -2 + q * 9, w - 1, 5); c.bezierCurveTo(w + 1, h * .3, w - 2.5, h * .7, w - 1, h - 3); c.quadraticCurveTo(w * .5, h + 2, 1, h - 3); c.bezierCurveTo(-1, h * .7, 2.5, h * .3, 1, 5); c.closePath(); };
        body(); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, G.mix(col, '#ffffff', .22)); g.addColorStop(.5, col); g.addColorStop(1, G.mix(col, '#6a2430', .35)); c.fillStyle = g; c.fill(); c.save(); body(); c.clip(); const sg = c.createLinearGradient(0, 0, w, 0); sg.addColorStop(0, 'rgba(70,10,20,.35)'); sg.addColorStop(.25, 'rgba(255,240,230,.22)'); sg.addColorStop(.7, 'rgba(255,255,255,0)'); sg.addColorStop(1, 'rgba(70,10,20,.42)'); c.fillStyle = sg; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(110,40,80,.28)'; c.beginPath(); c.arc(R() * w, R() * h, .7 + R(), 0, TAU); c.fill(); } const ny = h * .66, nr = Math.min(w * .27, h * .17); if (gob) { c.save(); c.beginPath(); c.ellipse(w / 2, h * .28, w * .4, h * .28, 0, 0, TAU); c.clip(); c.fillStyle = '#bcd8d0'; c.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { const x = R() * w, y = R() * h * .56, r = w * (.05 + R() * .06), gg = c.createRadialGradient(x - r * .3, y - r * .4, .3, x, y, r); gg.addColorStop(0, '#f4fffb'); gg.addColorStop(1, '#8ab8b0'); c.fillStyle = gg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.restore(); }
        else for (let i = 0; i < Math.round((h / 13) * (1 - q * .6)); i++) { const x = w * (.18 + R() * .64), y = h * (.1 + R() * .84); if (Math.hypot((x - w / 2) / (nr * 1.5), (y - ny) / (nr * 1.6)) < 1) continue; c.save(); c.translate(x, y); c.rotate(1.57 + (R() - .5) * .8); const L = 4 + w * .09; c.fillStyle = q > .5 ? '#8a6458' : '#b8563a'; c.strokeStyle = 'rgba(80,20,10,.75)'; c.lineWidth = .8; c.beginPath(); c.ellipse(0, 0, L * (1 + q * .1), L * (.42 + q * .3), 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,206,160,.8)'; c.lineWidth = .9; c.beginPath(); for (let j = -2; j < 3; j++) { c.moveTo(j * L * .32, -L * .26); c.lineTo(j * L * .32 + L * .1, L * .26); } c.stroke(); c.restore(); }
        const g2 = c.createRadialGradient(w / 2 - nr * .3, ny - nr * .4, 1, w / 2, ny, nr * 1.25); g2.addColorStop(0, G.mix('#a890d4', '#8a8090', q)); g2.addColorStop(.75, G.mix('#5c4192', '#4a4058', q)); g2.addColorStop(1, '#34225e'); c.fillStyle = g2; c.beginPath(); c.ellipse(w / 2, ny, nr * (1 - q * .2), nr * 1.18 * (1 - q * .2), 0, 0, TAU); c.fill(); c.fillStyle = '#2a1650'; c.beginPath(); c.arc(w / 2 + nr * .25, ny + nr * .1, nr * .26, 0, TAU); c.fill(); for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(40,20,80,.5)'; const a = R() * TAU, qv = Math.sqrt(R()) * nr * .85; c.beginPath(); c.arc(w / 2 + Math.cos(a) * qv, ny + Math.sin(a) * qv, 1.1, 0, TAU); c.fill(); }
        c.restore(); body(); c.strokeStyle = 'rgba(120,44,54,.65)'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = 'rgba(70,30,60,.8)'; for (const X of [1.5, w - 1.5]) { c.beginPath(); c.ellipse(X, h * .09, 1.6, 5, 0, 0, TAU); c.fill(); } });
      ctx.save(); if (o.blood !== false) { const by = y + s * (h + 22); ctx.fillStyle = '#7a1c26'; ctx.fillRect(x1, by - 14, x2 - x1, 28); ctx.fillStyle = '#e0a094'; ctx.fillRect(x1, by - 16, x2 - x1, 3); ctx.fillRect(x1, by + 13, x2 - x1, 3); G.flow(Math.round((x2 - x1) / 75), 90 + s, u => [x1 + u * (x2 - x1), by + Math.sin(u * 30) * 3], .05, (x, yy, i) => G.rbc(x, yy, 9, i)); } ctx.fillStyle = '#ecd2b4'; ctx.fillRect(x1, y + s * (h + 3) - 2, x2 - x1, 4);
      for (let i = 0; i < n; i++) { if (o.gone && o.gone(i)) continue; const q = Math.round(clamp(o.sick ? o.sick(i) : 0) * 4) / 4, x = x1 + i * w, cv = spr(i % 4, q, o.goblet ? i % o.goblet === (o.goblet >> 1) : false); ctx.save(); ctx.translate(x, y); ctx.scale(1, s); ctx.drawImage(cv, -2, -2, w + 4, h + 4); const b = br * (1 - q); if (b > .1) { ctx.strokeStyle = G.mix(fill, '#fff4ec', .62); ctx.lineWidth = 2.1; ctx.lineCap = 'round'; const bl = 13 * b; ctx.beginPath(); for (let j = 1; j < w - 1; j += 3.4) { const top = 5 - 6.5 * (1 - ((j / w - .5) * 2) ** 2); ctx.moveTo(x1 * 0 + j, top + 1); ctx.lineTo(j + Math.sin(G.t * 1.6 + (x + j) * .05) * 1.2, top - bl); } ctx.stroke(); } ctx.restore(); }
      ctx.restore(); };
    // one villus of the small bowel cut lengthwise: tall lining cells with brush border, core with capillary loop (red up, blue down) and milky lymph vessel. x = middle, y = foot, h tall, w wide, o.sick 0..1 = pale dying tip, o.fat 0..1 = full lymph vessel
    G.villus = (x, y, h, w, o = {}) => { const H = Math.max(30, Math.round(h / 12) * 12), sick = Math.round(clamp(o.sick || 0) * 4) / 4, tone = o.tone || '#e09a90', fat = Math.round((o.fat || 0) * 2) / 2, th = Math.min(w * .25, 24), key = ['vil', H, w, sick, tone, fat].join('|'), P = 22;
      const cv = keepCv(key, w + 2 * P, H + P, c => { c.translate(P + w / 2, P); const W = w / 2, k = Math.min(H * .5, W * 1.15), out = d => { const R = W - d; c.beginPath(); c.moveTo(-R, H + 2); c.lineTo(-R, k); c.bezierCurveTo(-R, k * .1 + d * .5, -R * .5, d, 0, d); c.bezierCurveTo(R * .5, d, R, k * .1 + d * .5, R, k); c.lineTo(R, H + 2); c.closePath(); }, col = G.mix(tone, '#6e5458', sick * .8);
        const edge = []; { const n = Math.round((H - k) / 2.4); for (let i = 0; i < n; i++) edge.push([-W, H - i * 2.4, Math.PI]); const B = (a, b, cc, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * cc + t * t * t * d; }; let lx = -W, ly = k; for (const [a, b, cc, d] of [[[-W, k], [-W, k * .1], [-W * .5, 0], [0, 0]], [[0, 0], [W * .5, 0], [W, k * .1], [W, k]]]) for (let t = .02; t <= 1; t += .02) { const X = B(a[0], b[0], cc[0], d[0], t), Y = B(a[1], b[1], cc[1], d[1], t), an = Math.atan2(Y - ly, X - lx) - Math.PI / 2; edge.push([X, Y, an]); lx = X; ly = Y; } for (let i = 1; i < n; i++) edge.push([W, k + i * 2.4, 0]); }
        c.strokeStyle = G.mix(col, '#fff2ea', .6); c.lineWidth = 1.5; const bl = 8 * (1 - sick); if (bl > 1) { c.beginPath(); let acc = 0; edge.forEach((e, i) => { const q = edge[i - 1] || e; acc += Math.hypot(e[0] - q[0], e[1] - q[1]); if (acc < 2.6) return; acc = 0; c.moveTo(e[0], e[1]); c.lineTo(e[0] + Math.cos(e[2]) * bl, e[1] + Math.sin(e[2]) * bl); }); c.stroke(); }
        out(0); const g = c.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, G.mix(col, '#5a1c28', .3)); g.addColorStop(.12, G.mix(col, '#ffffff', .25)); g.addColorStop(.88, G.mix(col, '#ffffff', .12)); g.addColorStop(1, G.mix(col, '#5a1c28', .4)); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(110,40,50,.7)'; c.lineWidth = 1.1; c.stroke();
        c.save(); out(0); c.clip(); let acc = 9, n = 0; edge.forEach((e, i) => { const q = edge[i - 1] || e; acc += Math.hypot(e[0] - q[0], e[1] - q[1]); if (acc < 11.5) return; acc = 0; n++; const ax = -Math.cos(e[2]), ay = -Math.sin(e[2]); c.strokeStyle = 'rgba(120,46,56,.6)'; c.lineWidth = .9; c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[0] + ax * th, e[1] + ay * th); c.stroke(); const tx = -ay * 5.7, ty = ax * 5.7; if (n % 7 === 4) { c.fillStyle = 'rgba(206,232,226,.95)'; c.beginPath(); c.ellipse(e[0] + ax * th * .3 + tx, e[1] + ay * th * .3 + ty, th * .34, 4.6, e[2], 0, TAU); c.fill(); } c.fillStyle = sick > .6 ? '#4a3c54' : '#5c3f94'; c.beginPath(); c.ellipse(e[0] + ax * th * .68 + tx, e[1] + ay * th * .68 + ty, th * .2, 3.2, e[2], 0, TAU); c.fill(); }); c.restore();
        out(th); c.fillStyle = G.mix('#c87a78', '#5a464c', sick * .8); c.fill(); c.strokeStyle = '#f0d4b8'; c.lineWidth = 1.6; c.stroke(); c.save(); out(th); c.clip(); let r0 = 31; const R = () => (r0 = (r0 * 16807 + 11) % 2147483647) / 2147483647; for (let i = 0; i < H / 9; i++) { c.fillStyle = 'rgba(84,52,130,.75)'; c.beginPath(); c.ellipse((R() - .5) * w, R() * H, 3, 2, R() * 3, 0, TAU); c.fill(); } const iw = W - th, loop = (lw, a, b) => { const gg = c.createLinearGradient(-iw * .6, 0, iw * .6, 0); gg.addColorStop(0, a); gg.addColorStop(.42, a); gg.addColorStop(.58, b); gg.addColorStop(1, b); c.strokeStyle = gg; c.lineWidth = lw; const t = th + 7, X = iw * .6; c.beginPath(); c.moveTo(-X, H + 4); c.lineTo(-X, t + k * .55); c.bezierCurveTo(-X, t, X, t, X, t + k * .55); c.lineTo(X, H + 4); c.stroke(); }; const lw = Math.max(4, iw * .26); loop(lw + 3, '#7a1c24', '#343c80'); loop(lw, G.mix('#d8383c', '#5a3038', sick * .7), G.mix('#6a78d0', '#4a4258', sick * .7)); loop(lw * .35, 'rgba(255,170,160,.6)', 'rgba(190,200,255,.5)');
        c.lineCap = 'round'; for (const [q, cl] of [[lw * .9 + 3, '#8a8250'], [lw * .9 + 1, fat ? '#fff4c0' : '#e4dcae'], [lw * .4, fat ? '#ffffff' : '#c8bf8c']]) { c.strokeStyle = cl; c.lineWidth = q; c.beginPath(); c.moveTo(0, th + k * .75); c.lineTo(0, H + 6); c.stroke(); } c.restore(); });
      ctx.save(); ctx.translate(x, y - h); ctx.scale(1, h / H); ctx.drawImage(cv, -w / 2 - P, -P, w + 2 * P, H + P); ctx.restore(); return y - h; };
    // the wall of the gut below its lining, from y down: loose layer with vessels, muscle rings cut across, long muscle, smooth outer skin. o.h total height, o.tone, o.dead 0..1
    G.gutwall = (x, y, w, o = {}) => { const h = o.h || 200, dead = Math.round((o.dead || 0) * 5) / 5, key = ['gw', w, h, dead, o.hot || ''].join('|'), cv = keepCv(key, w, h, c => { const D = q => G.mix(o.hot ? G.mix(q, '#d02a30', .3) : q, '#33262e', dead * .75); let r0 = 53; const R = () => (r0 = (r0 * 16807 + 11) % 2147483647) / 2147483647, a = h * .06, b = h * .4, m = h * .7, n = h * .93;
        c.fillStyle = D('#a03c42'); c.fillRect(0, 0, w, a); c.strokeStyle = D('#d87a72'); c.lineWidth = 1.4; for (let i = 0; i < 4; i++) { c.beginPath(); for (let X = 0; X <= w; X += 14) c.lineTo(X, a * (i + .5) / 4 + Math.sin(X / 19 + i) * 1.3); c.stroke(); }
        c.fillStyle = D('#e0b49a'); c.fillRect(0, a, w, b - a); for (let i = 0; i < w / 4; i++) { const X = R() * w, Y = a + R() * (b - a), L = 30 + R() * 60; c.strokeStyle = R() > .5 ? 'rgba(255,238,214,.4)' : 'rgba(150,84,70,.3)'; c.lineWidth = 1 + R() * 1.6; c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X + L * .3, Y + 8, X + L * .6, Y - 8, X + L, Y + 3); c.stroke(); } for (let i = 0; i < w / 130; i++) { const X = 50 + i * 130 + R() * 30, Y = (a + b) / 2 + (R() - .5) * 10, r = (b - a) * .17; for (const [dx, col, rr] of [[0, '#c83840', r], [r * 2.6, '#5a66b4', r * 1.25]]) { c.fillStyle = D(G.mix(col, '#ffd8cc', .45)); c.beginPath(); c.arc(X + dx, Y, rr * 1.4, 0, TAU); c.fill(); c.fillStyle = D(G.mix(col, '#200408', .25)); c.beginPath(); c.arc(X + dx, Y, rr, 0, TAU); c.fill(); } } for (let i = 0; i < w / 40; i++) { c.fillStyle = 'rgba(84,52,130,.6)'; c.beginPath(); c.ellipse(R() * w, a + R() * (b - a), 4, 1.8, R(), 0, TAU); c.fill(); }
        c.fillStyle = D('#8a2c34'); c.fillRect(0, b, w, m - b); const bw = 34; for (let i = -1; i < w / bw + 1; i++) { const X = i * bw, g = c.createRadialGradient(X + bw * .4, (b + m) / 2 - 8, 2, X + bw / 2, (b + m) / 2, (m - b) * .6); g.addColorStop(0, D('#e07a70')); g.addColorStop(1, D('#9c3a40')); c.fillStyle = g; c.beginPath(); c.roundRect(X + 1, b + 3, bw - 2, m - b - 6, 13); c.fill(); for (let j = 0; j < 16; j++) { c.fillStyle = j % 4 ? 'rgba(110,24,34,.35)' : 'rgba(74,44,120,.75)'; c.beginPath(); c.arc(X + 6 + R() * (bw - 12), b + 9 + R() * (m - b - 18), j % 4 ? 2.4 : 1.8, 0, TAU); c.fill(); } }
        c.fillStyle = D('#a8444a'); c.fillRect(0, m, w, n - m); for (let i = 0; i < (n - m) / 4.5; i++) { c.strokeStyle = i % 2 ? D('#d87c74') : D('#7a262e'); c.lineWidth = 2; c.beginPath(); for (let X = 0; X <= w; X += 24) c.lineTo(X, m + 3 + i * 4.5 + Math.sin(X / 50 + i) * 1.5); c.stroke(); } for (let i = 0; i < w / 34; i++) { c.fillStyle = 'rgba(74,44,120,.8)'; c.beginPath(); c.ellipse(R() * w, m + 5 + R() * (n - m - 9), 8, 1.8, 0, 0, TAU); c.fill(); }
        c.fillStyle = D('#ecd4c0'); c.fillRect(0, n, w, h - n); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(0, n + 2, w, 2); }); ctx.drawImage(cv, x, y, w, h); return {sub: y + h * .23, ring: y + h * .55, long: y + h * .82}; };
    // a colon pit (crypt) cut lengthwise in the lining: goblet cells round a narrow hollow. x middle, y mouth, h deep
    G.crypt = (x, y, h, w = 74, o = {}) => { const sick = Math.round(clamp(o.sick || 0) * 4) / 4, cv = keepCv(['cry', h, w, sick, o.lum || ''].join('|'), w, h + 10, c => { const W = w / 2 - 1, th = w * .3, sh = d => { const q = W - d; c.beginPath(); c.moveTo(w / 2 - q, 0); c.lineTo(w / 2 - q, h - W); c.bezierCurveTo(w / 2 - q, h + 4 - d * 1.3, w / 2 + q, h + 4 - d * 1.3, w / 2 + q, h - W); c.lineTo(w / 2 + q, 0); c.closePath(); }, col = G.mix('#e4a294', '#7a5450', sick); sh(0); c.fillStyle = col; c.fill(); c.strokeStyle = '#f2d8bc'; c.lineWidth = 2; c.stroke(); c.save(); sh(0); c.clip(); const n = Math.floor((h - W * .7) / 11.5); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const Y = i * 11.5 + 6, X = w / 2 + s * (W - th * .5), gob = (i + (s > 0 ? 1 : 0)) % 2 && i < n - 3; c.strokeStyle = 'rgba(120,46,56,.55)'; c.lineWidth = .9; c.beginPath(); c.moveTo(w / 2 + s * W, Y - 5.7); c.lineTo(w / 2 + s * (W - th), Y - 5.7); c.stroke(); if (gob) { c.fillStyle = sick > .5 ? 'rgba(170,160,140,.8)' : 'rgba(200,228,222,.95)'; c.beginPath(); c.ellipse(w / 2 + s * (W - th * .66), Y, th * .32, 4.8, 0, 0, TAU); c.fill(); } c.fillStyle = sick > .5 ? '#4a3c54' : '#5c3f94'; c.beginPath(); c.ellipse(w / 2 + s * (W - th * .22), Y, th * .17, 3.4, 0, 0, TAU); c.fill(); } for (let i = 0; i < 6; i++) { const a = .5 + i * .43; c.fillStyle = '#5c3f94'; c.beginPath(); c.arc(w / 2 + Math.cos(a) * W * .72, h - W * .95 + Math.sin(a) * W * .72, 3.6, 0, TAU); c.fill(); } c.restore(); sh(th); c.fillStyle = o.lum || '#2c1812'; c.fill(); c.strokeStyle = 'rgba(255,232,218,.7)'; c.lineWidth = 1.6; c.stroke(); }); ctx.drawImage(cv, x - w / 2, y, w, h + 10); };
    // a liver lobule cut across: cords of liver cells running to the central vein, blood channels between them, a portal triad at each corner. scar 0..1
    G.lobule = (x, y, R, scar = 0) => { const q = Math.round(clamp(scar) * 5) / 5, cv = keepCv(['lob', R, q].join('|'), 2.2 * R, 2.2 * R, c => { c.translate(R * 1.1, R * 1.1); let r0 = 71; const rn = () => (r0 = (r0 * 16807 + 11) % 2147483647) / 2147483647, hex = r => { c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(Math.cos(k * TAU / 6) * r, Math.sin(k * TAU / 6) * r); c.closePath(); }; hex(R); c.fillStyle = '#7a1e26'; c.fill(); c.save(); c.clip();
        for (let r = R * .13; r < R * 1.02; r += R * .066) { const n = Math.max(8, Math.round(r / R * 58 / 2) * 2); for (let i = 0; i < n; i++) { const a = (i + rn() * .3) / n * TAU + r * .004, X = Math.cos(a) * r, Y = Math.sin(a) * r, sz = R * .036, col = G.mix(rn() > .5 ? '#c8785c' : '#b8644c', '#c89a58', q * .5); c.save(); c.translate(X, Y); c.rotate(a + (rn() - .5) * .3); const g = c.createRadialGradient(-sz * .3, -sz * .3, .5, 0, 0, sz * 1.2); g.addColorStop(0, G.mix(col, '#ffe6d4', .45)); g.addColorStop(1, G.mix(col, '#5a1c18', .35)); c.fillStyle = g; c.beginPath(); c.roundRect(-sz * .98, -sz * .78, sz * 1.96, sz * 1.56, sz * .4); c.fill(); if (q > .3 && rn() < q * .3) { c.fillStyle = '#f6e2a0'; c.beginPath(); c.arc(0, 0, sz * .5, 0, TAU); c.fill(); } else { c.fillStyle = '#54388a'; c.beginPath(); c.arc(0, 0, sz * .33, 0, TAU); c.fill(); } c.restore(); } }
        if (q) { c.lineCap = 'round'; for (let k = 0; k < 6; k++) { const a = k * TAU / 6, b = a + TAU / 6, A = [Math.cos(a) * R, Math.sin(a) * R], B = [Math.cos(b) * R, Math.sin(b) * R], I = 1 - .3 * q - .55 * Math.max(0, q - .3); for (const [P0, P1] of [[A, B], [A, [A[0] * I, A[1] * I]]]) { c.strokeStyle = 'rgba(214,196,170,.95)'; c.lineWidth = R * (.03 + .15 * q); c.beginPath(); c.moveTo(...P0); c.quadraticCurveTo((P0[0] + P1[0]) / 2 + 6, (P0[1] + P1[1]) / 2 - 6, ...P1); c.stroke(); for (let j = 0; j < 12 * q; j++) { c.strokeStyle = j % 2 ? 'rgba(250,240,222,.8)' : 'rgba(150,120,100,.6)'; c.lineWidth = 1.4; const o1 = (rn() - .5) * R * .15 * q, o2 = (rn() - .5) * R * .15 * q; c.beginPath(); c.moveTo(P0[0] + o1, P0[1] + o1); c.quadraticCurveTo((P0[0] + P1[0]) / 2 + o2 * 2, (P0[1] + P1[1]) / 2 - o1, P1[0] + o2, P1[1] + o2); c.stroke(); } } } }
        c.restore(); hex(R); c.strokeStyle = G.mix('#d8a890', '#f0e4cc', q); c.lineWidth = 2 + 5 * q; c.stroke(); const ves = (X, Y, r, col) => { c.fillStyle = G.mix(col, '#ffe0d4', .5); c.beginPath(); c.arc(X, Y, r * 1.35, 0, TAU); c.fill(); const g = c.createRadialGradient(X, Y - r * .3, 1, X, Y, r); g.addColorStop(0, G.mix(col, '#100408', .5)); g.addColorStop(1, G.mix(col, '#100408', .15)); c.fillStyle = g; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill(); }; ves(0, 0, R * .085, '#4a58b0'); for (let k = 0; k < 6; k++) { const a = k * TAU / 6, X = Math.cos(a) * R * .985, Y = Math.sin(a) * R * .985; c.fillStyle = '#e2bfa4'; c.beginPath(); c.arc(X, Y, R * .1, 0, TAU); c.fill(); ves(X - R * .02, Y + R * .02, R * .042, '#4a58b0'); ves(X + R * .05, Y - R * .03, R * .02, '#d03038'); ves(X - R * .03, Y - R * .055, R * .018, '#3a8a40'); } }); ctx.drawImage(cv, x - 1.1 * R, y - 1.1 * R, 2.2 * R, 2.2 * R); };
    // a folded protein seen whole: many side chains as shaded balls, a groove across it. r = half width, o.ry half height, o.seed
    G.protein = (x, y, r, col = '#7a9ad8', o = {}) => { const ry = o.ry || r * .8, sd = o.seed || 1, R = Math.max(10, Math.round(r / 4) * 4), Y = Math.max(8, Math.round(ry / 4) * 4), cv = keepCv(['prot', R, Y, col, sd].join('|'), 2.5 * R, 2.5 * Y, c => { c.translate(1.25 * R, 1.25 * Y); let r0 = sd * 613 + 29; const Q = () => (r0 = (r0 * 16807 + 11) % 2147483647) / 2147483647, L = [], b = Math.max(4, Math.min(R, Y) * .24), n = Math.round(R * Y / (b * b) * 3.4); for (let i = 0; i < n; i++) { const a = Q() * TAU, q = Math.sqrt(Q()) * .97, lob = 1 + .09 * Math.sin(a * 3 + sd) + .06 * Math.sin(a * 5 + sd * 2), X = Math.cos(a) * q * R * lob, Yy = Math.sin(a) * q * Y * lob; L.push([X, Yy, Math.sqrt(Math.max(0, 1 - q * q)) + Q() * .25, b * (.75 + Q() * .5), Q()]); } L.sort((a, d) => a[2] - d[2]); for (const [X, Yy, z, br, h] of L) { const lit = clamp(.28 + z * .5 - (X / R) * .14 - (Yy / Y) * .22), base = G.mix(h > .82 ? G.mix(col, '#f0e0a0', .4) : h < .15 ? G.mix(col, '#e08a8a', .35) : col, '#0a1020', .62 * (1 - lit)), g = c.createRadialGradient(X - br * .35, Yy - br * .4, .5, X, Yy, br); g.addColorStop(0, G.mix(base, '#ffffff', .2 + lit * .32)); g.addColorStop(.65, base); g.addColorStop(1, G.mix(base, '#04080f', .5)); c.fillStyle = g; c.beginPath(); c.arc(X, Yy, br, 0, TAU); c.fill(); } }); ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.drawImage(cv, -1.25 * r, -1.25 * ry, 2.5 * r, 2.5 * ry); ctx.restore(); };
    // hemoglobin: four folded chains, each holding a flat heme ring with its iron. n = oxygens on board (0 to 4)
    G.hemo = (x, y, R, n = 0, a = 1) => { ctx.save(); ctx.globalAlpha *= a; const d = R * (.5 + .035 * (4 - n)); [[-1, -1, '#c0484e'], [1, -1, '#b06a8a'], [1, 1, '#c0484e'], [-1, 1, '#b06a8a']].forEach(([sx, sy, col], i) => { const on = clamp(n - i), X = x + sx * d, Y = y + sy * d * .92; G.protein(X, Y, R * .54, G.mix('#6a3a6a', col, .45 + .55 * on), {ry: R * .5, seed: i + 3}); ctx.save(); ctx.translate(X + sx * R * .1, Y + sy * R * .06); ctx.rotate(sx * sy * .5); ctx.scale(1, .62); for (const [q, c] of [[.25, '#3a0610'], [.22, G.mix('#7a2a4a', '#f03a30', on)]]) { ctx.fillStyle = c; ctx.beginPath(); for (let k = 0; k < 8; k++) ctx.lineTo(Math.cos(k * TAU / 8 + .39) * R * q, Math.sin(k * TAU / 8 + .39) * R * q); ctx.closePath(); ctx.fill(); } ctx.strokeStyle = 'rgba(255,210,190,.7)'; ctx.lineWidth = Math.max(1, R * .02); ctx.beginPath(); for (let k = 0; k < 4; k++) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(k * 1.571) * R * .18, Math.sin(k * 1.571) * R * .18); } ctx.stroke(); ctx.restore(); G.dot(X + sx * R * .1, Y + sy * R * .06, R * .06, '#ffb050', 0); if (on > .05) for (const q of [-1, 1]) G.dot(X + sx * R * .1 + q * R * .055, Y + sy * R * .06 - R * .13, R * .085, '#ff4a40', 5, on); }); ctx.restore(); };
    // small molecules as balls and sticks: H, HCO3, H2CO3, H2O, CO2, O2
    const MOLS = {H: [['H', 0, 0]], H2O: [['O', 0, 0], ['H', -.8, .6], ['H', .8, .6]], CO2: [['C', 0, 0], ['O', -1.15, 0], ['O', 1.15, 0]], O2: [['O', -.55, 0], ['O', .55, 0]], HCO3: [['C', 0, 0], ['O', 0, -1.1], ['O', -1, .65], ['O', 1, .65], ['H', 1.75, .2]], H2CO3: [['C', 0, 0], ['O', 0, -1.1], ['O', -1, .65], ['O', 1, .65], ['H', 1.75, .2], ['H', -1.75, .2]]}, ATOM = {H: ['#f2f4f8', .42], C: ['#5a6470', .66], O: ['#e8443c', .62]};
    G.atoms = (x, y, r, name, a = 1, rot = 0) => { const M = MOLS[name]; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = r * .22; M.slice(1).forEach(([el, X, Y]) => { const from = el === 'H' && M.length > 3 ? M.slice(1).filter(q => q[0] === 'O').reduce((b, q) => Math.hypot(q[1] - X, q[2] - Y) < Math.hypot(b[1] - X, b[2] - Y) ? q : b) : M[0]; ctx.beginPath(); ctx.moveTo(from[1] * r, from[2] * r); ctx.lineTo(X * r, Y * r); ctx.stroke(); }); for (const [el, X, Y] of M) { const [col, q] = ATOM[el], R = r * q * (M.length === 1 ? 1.5 : 1), c2 = M.length === 1 ? '#ff6a6a' : col, g = ctx.createRadialGradient(X * r - R * .35, Y * r - R * .4, .5, X * r, Y * r, R); g.addColorStop(0, G.mix(c2, '#ffffff', .75)); g.addColorStop(.55, c2); g.addColorStop(1, G.mix(c2, '#000000', .5)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X * r, Y * r, R, 0, TAU); ctx.fill(); } ctx.restore(); };
    // the whole picture is the inside of a blood vessel: wall along both edges, dim cells drifting far behind
    G.inblood = (o = {}) => { const y = o.y ?? 300, r = o.r ?? 284; G.tube(-10, 1010, y, r, {wall: o.wall || '#a04a50', lum: o.lum || '#26070d', wt: o.wt || 18}); ctx.save(); ctx.globalAlpha *= o.a ?? .34; G.flow(o.n || 26, 171, (u, i) => [u * 1080 - 40, y + (hash(i * 3) - .5) * r * 1.8], .03, (x, yy, i) => G.rbc(x, yy, 15 + hash(i) * 17, i + G.t * .1, '#a82832')); ctx.restore(); };
    // skin cut through: horny layer, epidermis with its ridges, dermis with collagen, hair and vessels, fat lobules, fascia, muscle. y = skin surface
    G.skin = (y, h = 600 - y, o = {}) => {
      const cv = keepCv(['skin', Math.round(h), o.tone || ''].join('|'), W, h, c => { const R = i => hash(i * 1.37 + 4), ridge = (x, a) => Math.sin(x / 21) * a + Math.sin(x / 9 + 2) * a * .3, y1 = h * .1, y2 = h * .4, y3 = h * .72;
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d99a86'); g.addColorStop(.4, '#e2ab98'); g.addColorStop(1, '#d99a86'); c.fillStyle = g; c.fillRect(0, 0, W, h); c.lineCap = 'round';
        for (let i = 0; i < 420; i++) { const x = R(i) * W, yy = y1 + 12 + R(i + 900) * (y2 - y1), L = 14 + R(i * 3) * 40; c.strokeStyle = i % 3 ? 'rgba(255,226,214,.4)' : 'rgba(160,80,84,.28)'; c.lineWidth = 1 + R(i * 5) * 2.4; c.beginPath(); c.moveTo(x, yy); c.bezierCurveTo(x + L * .3, yy - 7, x + L * .7, yy + 7, x + L, yy + (R(i * 7) - .5) * 12); c.stroke(); }
        c.fillStyle = '#c98a5e'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, y1); for (let x = W; x >= 0; x -= 4) c.lineTo(x, y1 + ridge(x, 7)); c.fill(); for (let q = 0; q < 5; q++) for (let x = 0; x < W; x += 11) { const px = x + (q % 2) * 5 + R(x + q) * 3, py = 9 + (y1 - 6) * (q + .4) / 5 + ridge(px, 7) * q / 5; c.fillStyle = q > 3 ? '#8a4a52' : '#d9a273'; c.beginPath(); c.ellipse(px, py, 5.2, 3.6 + q * .3, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(80,36,86,.75)'; c.beginPath(); c.arc(px, py, 1.7, 0, TAU); c.fill(); }
        c.fillStyle = '#f0d2b2'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= W; x += 6) c.lineTo(x, R(x) * 2); for (let x = W; x >= 0; x -= 6) c.lineTo(x, 8 + R(x + 3) * 2); c.fill();
        c.save(); c.beginPath(); c.moveTo(0, y2); for (let x = 0; x <= W; x += 5) c.lineTo(x, y2 + ridge(x * .45, 10)); c.lineTo(W, y3); c.lineTo(0, y3); c.clip(); c.fillStyle = '#d3a748'; c.fillRect(0, 0, W, h); const fr = Math.max(11, h * .042); for (let yy = y2 - 20, j = 0; yy < y3 + 20; yy += fr * 1.45, j++) for (let x = -20; x < W + 20; x += fr * 1.75) { const i = j * 97 + x, px = x + (j % 2) * fr * .87 + (R(i) - .5) * fr * .5, py = yy + (R(i + 5) - .5) * fr * .4, r = fr * (.85 + R(i + 9) * .25), q = c.createRadialGradient(px - r * .35, py - r * .4, 1, px, py, r); q.addColorStop(0, '#fff2bf'); q.addColorStop(.7, '#f2cf78'); q.addColorStop(1, '#d9a94a'); c.fillStyle = q; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(150,100,30,.4)'; c.lineWidth = 1; c.stroke(); } c.restore();
        c.fillStyle = '#8d2f2b'; c.fillRect(0, y3, W, h - y3); for (let yy = y3; yy < h; yy += 9) { const q = c.createLinearGradient(0, yy, 0, yy + 9); q.addColorStop(0, '#6e201f'); q.addColorStop(.45, '#bb5046'); q.addColorStop(1, '#6e201f'); c.fillStyle = q; c.fillRect(0, yy, W, 9); } c.fillStyle = 'rgba(40,5,5,.16)'; for (let x = 0; x < W; x += 7) c.fillRect(x, y3, 2.5, h); c.fillStyle = '#f0e4d2'; c.fillRect(0, y3 - 3, W, 7);
        for (let i = 0; i < 6; i++) { const x0 = 70 + i * 172 + R(i) * 40; for (const [col, dx, lw] of [['#b8232c', 0, 5], ['#3f4f9a', 9, 6]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x0 + dx, y2 + 8); c.bezierCurveTo(x0 + dx + 20, y2 - 30, x0 + dx - 26, y1 + 50, x0 + dx + 4, y1 + 16); c.stroke(); c.lineWidth = lw * .5; c.beginPath(); c.moveTo(x0 + dx, y1 + 52); c.quadraticCurveTo(x0 + dx + 40, y1 + 40, x0 + dx + 48, y1 + 14); c.stroke(); } }
        if (o.hair !== 0) for (let i = 0; i < 4; i++) { const x = 160 + i * 235; c.strokeStyle = '#a8654e'; c.lineWidth = 13; c.beginPath(); c.moveTo(x, 6); c.quadraticCurveTo(x + 8, y2 * .6, x + 26, y2 - 6); c.stroke(); c.fillStyle = '#8a4a40'; c.beginPath(); c.ellipse(x + 27, y2 - 4, 11, 14, -.3, 0, TAU); c.fill(); c.strokeStyle = '#2a1a12'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 4, 0); c.quadraticCurveTo(x + 8, y2 * .6, x + 26, y2 - 4); c.stroke(); }
      });
      ctx.drawImage(cv, 0, y, W, h);
    };
    // bacterium: wall, membrane, coiled DNA, hairs; round ones come in chains
    G.germ = (x, y, r, ang = 0, col = '#c8508a', dead = 0, round = false) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha *= 1 - dead * .45; const L = round ? r : r * 2, one = (px, rx) => { ctx.strokeStyle = G.rgba(G.mix(col, '#ffffff', .35), .55); ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; ctx.moveTo(px + Math.cos(a) * rx, Math.sin(a) * r); ctx.lineTo(px + Math.cos(a) * (rx + r * .45), Math.sin(a) * r * 1.5 + Math.sin(G.t * 6 + i) * 1.5); } ctx.stroke(); const g = ctx.createRadialGradient(px - rx * .3, -r * .4, 1, px, 0, rx); g.addColorStop(0, G.mix(col, '#ffffff', .5)); g.addColorStop(.6, col); g.addColorStop(1, G.mix(col, '#200818', .4)); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(px - rx, -r, rx * 2, r * 2, r); if (dead) ctx.setLineDash([r * .5, r * .5 * dead]); ctx.fill(); ctx.strokeStyle = G.mix(col, '#200818', .55); ctx.lineWidth = Math.max(1.5, r * .16); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = G.rgba(G.mix(col, '#ffffff', .75), .8); ctx.lineWidth = Math.max(1, r * .08); ctx.beginPath(); for (let i = 0; i <= 26; i++) { const u = i / 26 * 2 - 1; ctx.lineTo(px + u * rx * .62, Math.sin(i * 1.7) * r * .34); } ctx.stroke(); }; if (round) for (const q of [-1, 0, 1]) one(q * r * 1.8, r); else { ctx.strokeStyle = G.rgba(G.mix(col, '#ffffff', .4), .7); ctx.lineWidth = 1.6; if (!dead) { ctx.beginPath(); for (let i = 0; i <= 20; i++) ctx.lineTo(L + i * r * .16, Math.sin(i * .7 - G.t * 9) * r * .3 * Math.min(1, i / 5)); ctx.stroke(); } one(0, L); } ctx.restore(); };
    // virus: spiky envelope round a protein shell with its strand of genes
    G.virus = (x, y, r, col = '#d86a8a', ang = 0, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang); for (let i = 0; i < 14; i++) { ctx.save(); ctx.rotate(i / 14 * TAU); ctx.strokeStyle = G.mix(col, '#200818', .3); ctx.lineWidth = r * .09; ctx.beginPath(); ctx.moveTo(r * .9, 0); ctx.lineTo(r * 1.28, 0); ctx.stroke(); ctx.fillStyle = G.mix(col, '#ffe0a0', .5); ctx.beginPath(); ctx.ellipse(r * 1.32, 0, r * .1, r * .17, 0, 0, TAU); ctx.fill(); ctx.restore(); } const g = ctx.createRadialGradient(-r * .35, -r * .4, 1, 0, 0, r); g.addColorStop(0, G.mix(col, '#ffffff', .55)); g.addColorStop(.7, col); g.addColorStop(1, G.mix(col, '#200818', .45)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(60,16,50,.55)'; ctx.strokeStyle = 'rgba(255,220,230,.55)'; ctx.lineWidth = r * .06; ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(Math.cos(i * TAU / 6) * r * .6, Math.sin(i * TAU / 6) * r * .6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = r * .08; ctx.beginPath(); for (let i = 0; i <= 24; i++) ctx.lineTo((i / 24 - .5) * r * .8, Math.sin(i * 1.4) * r * .22); ctx.stroke(); ctx.restore(); };
    // a small drug molecule: joined rings with side atoms
    G.mol = (x, y, r = 9, col = '#ffd34a', ang = 0, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang); const P = []; for (let i = 0; i < 6; i++) P.push([Math.cos(i * TAU / 6) * r * .62 - r * .5, Math.sin(i * TAU / 6) * r * .62]); P.push([r * .75, -r * .5], [r * .95, r * .35], [r * 1.5, -r * .75]); ctx.strokeStyle = '#d6dee6'; ctx.lineWidth = Math.max(1.6, r * .2); ctx.beginPath(); for (let i = 0; i < 6; i++) { ctx.moveTo(...P[i]); ctx.lineTo(...P[(i + 1) % 6]); } ctx.moveTo(...P[0]); ctx.lineTo(...P[6]); ctx.lineTo(...P[7]); ctx.moveTo(...P[6]); ctx.lineTo(...P[8]); ctx.stroke(); P.forEach(([px, py], i) => { const c1 = i === 8 ? '#ff6a5a' : i === 7 ? '#5aa8ff' : col, q = r * (i > 5 ? .32 : .27), g = ctx.createRadialGradient(px - q * .4, py - q * .4, .3, px, py, q); g.addColorStop(0, G.mix(c1, '#ffffff', .7)); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, q, 0, TAU); ctx.fill(); }); ctx.restore(); };
    // receptor standing in a membrane: seven rods through it, a pocket outside, the messenger protein inside. a = direction pointing out of the cell
    G.recep = (x, y, a, on = 0, col = '#7a9ad8', lig = null) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); for (let i = 0; i < 5; i++) { const px = (i - 2) * 6.4, g = ctx.createLinearGradient(px - 3, 0, px + 4, 0); g.addColorStop(0, G.mix(col, '#ffffff', .45)); g.addColorStop(1, G.mix(col, '#101830', .3)); ctx.fillStyle = g; ctx.strokeStyle = 'rgba(16,20,44,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(px - 3.6, -13 - (Math.abs(i - 2) === 2 ? 7 : 0), 7.2, 28 + (Math.abs(i - 2) === 2 ? 7 : 0), 3.6); ctx.fill(); ctx.stroke(); } ctx.strokeStyle = G.mix(col, '#ffffff', .3); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-9.6, 15, 3.2, 0, Math.PI); ctx.arc(3.2, 15, 3.2, 0, Math.PI); ctx.stroke(); if (on) { G.glow(0, -20, 24, '#5fe08a', .6 * on); G.dot(8, 25 + 2 * Math.sin(G.t * 5), 7, '#5fe08a', 6, on); } if (lig) G.mol(0, -21, 9, lig, .4); ctx.restore(); };
    // a small airway cut across: cartilage-free wall, wrapped muscle, folded lining with cilia, slime. sq = squeeze, sw = swelling, mu = slime
    G.airway = (x, y, r, sq = 0, o = {}) => { const sw = o.sw || 0, mu = o.mu || 0, ro = r * (1 - .1 * sq), rm = r * (.84 - .1 * sq), n = 26, rl = r * (.66 - .24 * sq - .16 * sw), fold = (a, k = 1) => 1 + k * (.035 + .15 * sq) * Math.sin(a * 9 + 1) + .02 * Math.sin(a * 4 + G.t * .6), ring = (R, k) => { ctx.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU; ctx.lineTo(Math.cos(a) * R * fold(a, k), Math.sin(a) * R * fold(a, k)); } ctx.closePath(); }; ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = '#d9b3a2'; ctx.beginPath(); ctx.arc(0, 0, r * 1.14, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(150,90,80,.45)'; ctx.lineWidth = 1.4; for (let i = 0; i < 44; i++) { const a = hash(i) * TAU; ctx.beginPath(); ctx.arc(0, 0, r * (1.0 + hash(i + 7) * .13), a, a + .45); ctx.stroke(); } for (let i = 0; i < 4; i++) { const a = .7 + i * TAU / 4; ctx.fillStyle = i % 2 ? '#5863a8' : '#b8323a'; ctx.strokeStyle = '#efc9b8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 1.06, Math.sin(a) * r * 1.06, r * .045, 0, TAU); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#7d2c38'; ctx.beginPath(); ctx.arc(0, 0, ro, 0, TAU); ctx.fill(); for (let q = 0; q < 2; q++) for (let i = 0; i < n; i++) { const a = (i + q * .5) / n * TAU, m = rm + (ro - rm) * (.28 + q * .46), l = m * TAU / n * .58; ctx.save(); ctx.rotate(a); ctx.translate(m, 0); ctx.rotate(Math.PI / 2); ctx.fillStyle = G.mix('#b8606a', '#e8484e', sq); ctx.beginPath(); ctx.ellipse(0, 0, l, (ro - rm) * (.24 + .06 * sq), .18, 0, TAU); ctx.fill(); ctx.fillStyle = '#51306f'; ctx.beginPath(); ctx.ellipse(0, 0, l * .36, (ro - rm) * .08, .18, 0, TAU); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = G.mix('#e6b3a8', '#ef8f88', Math.max(sw, sq * .5)); ctx.beginPath(); ctx.arc(0, 0, rm, 0, TAU); ctx.fill(); for (let i = 0; i < 34; i++) { const a = hash(i * 3) * TAU, q = rl * 1.22 + hash(i * 5) * Math.max(2, rm - rl * 1.3); G.dot(Math.cos(a) * q, Math.sin(a) * q, r * .014 + hash(i) * r * .012, i % 4 ? '#b06a78' : '#7a5ab0'); }
      if (sw > .1) for (let i = 0; i < 12 * sw; i++) { const a = i * 2.4, q = (rl * 1.15 + rm) / 2; ctx.save(); ctx.translate(Math.cos(a) * q, Math.sin(a) * q); ctx.fillStyle = i % 3 ? '#f08a6a' : '#c8a0e0'; ctx.beginPath(); ctx.arc(0, 0, r * .042, 0, TAU); ctx.fill(); ctx.fillStyle = '#5a2f7a'; ctx.beginPath(); ctx.arc(-r * .012, 0, r * .016, 0, TAU); ctx.arc(r * .014, 0, r * .016, 0, TAU); ctx.fill(); ctx.restore(); }
      const nc = 58; for (let i = 0; i < nc; i++) { const a = i / nc * TAU, R1 = rl * fold(a), hgt = r * .1, w = R1 * TAU / nc; ctx.save(); ctx.rotate(a); ctx.translate(R1, 0); const gob = i % 7 === 3; ctx.fillStyle = gob ? '#e6dca0' : '#eaa39a'; ctx.strokeStyle = 'rgba(130,60,70,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(0, -w * .52, hgt, w * 1.04, 3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5b3a86'; ctx.beginPath(); ctx.ellipse(hgt * .66, 0, hgt * .17, w * .28, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      ring(rl, 1); const g = ctx.createRadialGradient(0, 0, 1, 0, 0, rl); g.addColorStop(0, '#0c161e'); g.addColorStop(1, '#22323c'); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,220,206,.75)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 230; i++) { const a = i / 230 * TAU, R1 = rl * fold(a), sway = Math.sin(G.t * 7 + a * 12) * .012; ctx.moveTo(Math.cos(a) * R1, Math.sin(a) * R1); ctx.lineTo(Math.cos(a + sway) * (R1 - r * .035), Math.sin(a + sway) * (R1 - r * .035)); } ctx.stroke();
      if (mu > .02) for (let i = 0; i < 5; i++) { const a = i * 1.9 + .6, q = rl * (.95 - .32 * mu * (i % 2)); ctx.globalAlpha = .92; G.blobPath(Math.cos(a) * q, Math.sin(a) * q, rl * (.24 + .36 * mu), rl * (.18 + .28 * mu), i + 2, .14); const m = ctx.createRadialGradient(Math.cos(a) * q - rl * .1, Math.sin(a) * q - rl * .12, 1, Math.cos(a) * q, Math.sin(a) * q, rl * .6); m.addColorStop(0, '#fbf8d8'); m.addColorStop(1, '#c9c07a'); ctx.fillStyle = m; ctx.fill(); } ctx.restore(); ctx.restore(); return rl; };
    // a cluster of air sacs cut open: thin shared walls with red cells squeezing through their capillaries. v 0..1 = how full of air, o.fill = fluid, o.fc its color
    G.sacs = (x, y, R, o = {}) => { const v = o.v ?? 1, C = o.at || [[0, 0, .62], [-.78, -.42, .42], [-.7, .5, .44], [.02, .92, .4], [.74, .5, .45], [.8, -.36, .43], [.08, -.88, .42]], ox = o.ox ?? 1, wall = R * (.075 + .06 * (o.thick || 0)); ctx.save(); ctx.translate(x, y); const br = 1 + (o.amp ?? .04) * Math.sin(G.turn('sac', (o.rr || 14) / 60) * TAU);
      const P = C.map(([a, b, r], i) => [a * R, b * R, r * R * br * (.55 + .45 * v), i]); for (const [px, py, r, i] of P) { G.blobPath(px, py, r + wall * 1.5, r + wall * 1.5, i, .02); ctx.fillStyle = o.wall || '#d98f92'; ctx.fill(); }
      for (const [px, py, r, i] of P) { const n = Math.max(8, Math.round(r / 7)); for (let k = 0; k < n; k++) { const a = k / n * TAU + G.t * .16 * (i % 2 ? 1 : -1), u = (Math.sin(a) + 1) / 2; ctx.save(); ctx.translate(px + Math.cos(a) * (r + wall * .72), py + Math.sin(a) * (r + wall * .72)); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = G.mix('#5a62c0', '#d8262e', clamp(u * 1.3 * ox)); ctx.beginPath(); ctx.ellipse(0, 0, wall * .62, wall * .34, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
      for (const [px, py, r, i] of P) { G.blobPath(px, py, r, r, i, .02); const g = ctx.createRadialGradient(px - r * .3, py - r * .35, r * .05, px, py, r); g.addColorStop(0, '#5c7484'); g.addColorStop(.65, '#2c4150'); g.addColorStop(1, '#1a2934'); ctx.fillStyle = g; ctx.fill(); if (o.fill) { ctx.save(); ctx.clip(); const lv = py + r - 2 * r * clamp(o.fill * (.8 + .3 * hash(i))); ctx.fillStyle = o.fc || 'rgba(230,200,150,.85)'; ctx.beginPath(); ctx.moveTo(px - r, py + r); for (let k = 0; k <= 12; k++) ctx.lineTo(px - r + k * r / 6, lv + Math.sin(k + G.t * 1.6 + i) * 2.5); ctx.lineTo(px + r, py + r); ctx.fill(); if (o.speck) for (let k = 0; k < 10; k++) { const qx = px + (hash(k + i * 9) - .5) * 1.7 * r, qy = lv + hash(k * 3 + i) * (py + r - lv); if (o.speck === 'pmn') G.wbc(qx, qy, r * .14); else if (o.speck === 'rbc') G.rbc(qx, qy, r * .11, k); else G.dot(qx, qy, r * .05, o.speck); } ctx.restore(); } ctx.strokeStyle = '#f0b9b4'; ctx.lineWidth = Math.max(2, wall * .3); G.blobPath(px, py, r, r, i, .02); ctx.stroke(); for (let k = 0; k < 5; k++) { const a = k * 1.35 + i; ctx.save(); ctx.translate(px + Math.cos(a) * r, py + Math.sin(a) * r); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = k % 3 ? '#eab0ae' : '#f3d3b0'; ctx.beginPath(); ctx.ellipse(0, 0, wall * (k % 3 ? .95 : .7), wall * (k % 3 ? .3 : .52), 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#5e3c88'; ctx.beginPath(); ctx.ellipse(0, 0, wall * .34, wall * .2, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
      ctx.restore(); };
    // a kidney tubule cut lengthwise: cells with nuclei and a brush border on both sides of the stream
    G.tubule = (pts, r, o = {}) => { const wt = o.wt || r * .75; ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'butt'; const Q = []; let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const N = Math.round(L / 6), S = []; for (let i = 0; i <= N; i++) S.push(G.along(pts, i / N)); for (let k = 0; k < 4; k++) for (let i = 1; i < N; i++) S[i] = [(S[i - 1][0] + 2 * S[i][0] + S[i + 1][0]) / 4, (S[i - 1][1] + 2 * S[i][1] + S[i + 1][1]) / 4]; for (let k = 0; k < 10; k++) for (let i = 1; i < N; i++) S[i] = [(S[i - 1][0] + S[i][0] + S[i + 1][0]) / 3, (S[i - 1][1] + S[i][1] + S[i + 1][1]) / 3];
      const path = () => { ctx.beginPath(); S.forEach(p => ctx.lineTo(...p)); }; for (const [w, col] of [[r + wt + 4, '#7a4a48'], [r + wt, o.wall || '#d9a08e'], [r + 3, '#f0cdb8'], [r, o.lum || '#ead9a4']]) { path(); ctx.strokeStyle = col; ctx.lineWidth = 2 * w; ctx.stroke(); }
      let acc = 0; for (let i = 2; i < N - 1; i++) { acc += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); if (acc < wt * 1.05) continue; acc = 0; const a = Math.atan2(S[i + 1][1] - S[i - 1][1], S[i + 1][0] - S[i - 1][0]); for (const s of [-1, 1]) { ctx.save(); ctx.translate(S[i][0], S[i][1]); ctx.rotate(a); ctx.strokeStyle = 'rgba(120,60,60,.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, s * (r + 2)); ctx.lineTo(0, s * (r + wt)); ctx.stroke(); const nx = wt * .5, ny = s * (r + wt * .56), g = ctx.createRadialGradient(nx - 2, ny - 2, .5, nx, ny, wt * .26); g.addColorStop(0, '#a987c8'); g.addColorStop(1, '#55357f'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(nx, ny, wt * .24, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,238,220,.8)'; ctx.lineWidth = 1; ctx.beginPath(); for (let k = 0; k < wt; k += 3.2) { ctx.moveTo(k, s * r); ctx.lineTo(k, s * (r - 5)); } ctx.stroke(); ctx.restore(); } } ctx.restore(); return S; };
    // lung tissue under the lens: hundreds of small air sacs with thin walls and red cells in them (painted once)
    G.lungfield = (x, y, w, h, o = {}) => { const col = o.col || '#c98288', sz = o.sz || 46, cv = keepCv(['lf', Math.round(w), Math.round(h), col, sz, o.hole || ''].join('|'), w, h, c => { c.fillStyle = col; c.fillRect(0, 0, w, h); let i = 0; for (let yy = 0, r = 0; yy < h + sz; yy += sz * .82, r++) for (let xx = (r % 2) * sz / 2; xx < w + sz; xx += sz, i++) { const px = xx + (hash(i * 3) - .5) * sz * .3, py = yy + (hash(i * 7) - .5) * sz * .3, q = sz * (.38 + hash(i * 5) * .1), n = 14, path = k => { c.beginPath(); for (let a = 0; a < n; a++) { const t = a / n * TAU, rr = q * k * (1 + .12 * Math.sin(t * 3 + i) + .06 * Math.sin(t * 5 + i * 2)); c.lineTo(px + Math.cos(t) * rr * 1.08, py + Math.sin(t) * rr); } c.closePath(); }; path(1.12); c.fillStyle = G.mix(col, '#ffffff', .22); c.fill(); path(1); const g = c.createRadialGradient(px - q * .3, py - q * .4, 1, px, py, q * 1.1); g.addColorStop(0, G.mix(o.hole || '#2c3d49', '#ffffff', .16)); g.addColorStop(1, G.mix(o.hole || '#1d2b35', '#000000', .25)); c.fillStyle = g; c.fill(); for (let k = 0; k < 6; k++) { const t = k * 1.05 + i; c.fillStyle = k % 2 ? '#c2303a' : '#6a4490'; c.beginPath(); c.ellipse(px + Math.cos(t) * q * 1.17, py + Math.sin(t) * q * 1.1, sz * .05, sz * .028, t + 1.57, 0, TAU); c.fill(); } } }); ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.drawImage(cv, x, y, w, h); ctx.restore(); };
    // the chest seen from the front with the real lungs, heart and airways in it. o.r / o.l (screen left / right): {k: size of the lung 0..1, fill 0..1, fc, speck, tint, up: pushed up}, o.shift: how far the middle is pushed
    const cavity = (s, m = 0) => { const x = v => 500 + s * v; ctx.beginPath(); ctx.moveTo(x(60), 92 - m); ctx.bezierCurveTo(x(130), 60 - m, x(212 + m), 150, x(246 + m), 330); ctx.bezierCurveTo(x(262 + m), 430, x(262 + m), 500, x(254 + m), 552 + m); ctx.quadraticCurveTo(x(150), 452 + m * .5, x(38 - m * .3), 520 + m); ctx.bezierCurveTo(x(30), 400, x(26), 200, x(60), 92 - m); ctx.closePath(); };
    G.halfLung = (s, x, y, w, o = {}) => { ctx.save(); ctx.translate(x, y); ctx.scale(o.kx ?? 1, o.ky ?? 1); ctx.beginPath(); ctx.rect(s < 0 ? -w : 0, -w, w, w * 2); ctx.clip(); const r = G.art('lungs', w * .0, 0, w, {tint: o.tint, a: o.a}); ctx.restore(); return r; };
    G.chest = (o = {}) => { const c = ctx, br = o.br ?? Math.sin(G.turn('chest', (o.rr || 16) / 60) * TAU), sh = (o.shift || 0) * 62, bone = '#e6dcc4';
      // soft tissue of the trunk
      c.beginPath(); c.moveTo(420, -10); c.bezierCurveTo(420, 40, 330, 46, 232, 66); c.bezierCurveTo(180, 84, 172, 220, 190, 620); c.lineTo(810, 620); c.bezierCurveTo(828, 220, 820, 84, 768, 66); c.bezierCurveTo(670, 46, 580, 40, 580, -10); c.closePath(); const g = c.createLinearGradient(180, 0, 820, 0); g.addColorStop(0, '#e0ab8b'); g.addColorStop(.06, '#a8564c'); g.addColorStop(.5, '#6a2b2c'); g.addColorStop(.94, '#a8564c'); g.addColorStop(1, '#e0ab8b'); c.fillStyle = g; c.fill();
      for (const s of [-1, 1]) { const q = s < 0 ? o.r || {} : o.l || {}, k = q.k ?? 1; cavity(s, 9); c.fillStyle = '#dc9c94'; c.fill(); cavity(s); c.fillStyle = '#1b1518'; c.fill(); c.save(); cavity(s); c.clip();
        // back ribs behind the lung
        for (let i = 0; i < 9; i++) { const y = 92 + i * 52; c.strokeStyle = 'rgba(150,120,100,.35)'; c.lineWidth = 18; c.beginPath(); c.moveTo(500 + s * 20, y); c.quadraticCurveTo(500 + s * 150, y - 14, 500 + s * 270, y + 54); c.stroke(); }
        const kk = k * (1 + .018 * br * (q.still ? 0 : 1)), hx = 500 + s * 46 + sh * .7, hy = 300 - (q.up || 0) * 90; if (k > .05) { c.save(); c.translate(hx, hy); c.scale(kk * (1 + (1 - k) * .12), kk); c.translate(-(500 + s * 46), -300); if (!G.halfLung(s, 505, 322, 508, {tint: q.tint})) { G.blobPath(500 + s * 150, 310, 95, 200, 2, .04); c.fillStyle = '#d89aa0'; c.fill(); } c.restore(); }
        if (q.fill) { const lv = 566 - 470 * q.fill, sl = s * (q.flat ? 0 : 26); c.fillStyle = q.fc || 'rgba(160,210,255,.6)'; c.beginPath(); c.moveTo(500, 620); c.lineTo(500, lv + 14); c.quadraticCurveTo(500 + s * 130, lv + 26, 500 + s * 270, lv - (q.flat ? 0 : 46)); c.lineTo(500 + s * 270, 620); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(500, lv + 14); c.quadraticCurveTo(500 + s * 130, lv + 26, 500 + s * 270, lv - (q.flat ? 0 : 46)); c.stroke(); if (q.speck) G.swarm(22, 3 + s, s < 0 ? 262 : 520, lv + 20, 218, Math.max(10, 520 - lv), (x, y, i) => q.speck === 'pmn' ? G.wbc(x, y, 12) : G.rbc(x, y, 11, i), 5); }
        c.restore(); c.strokeStyle = 'rgba(255,205,196,.6)'; c.lineWidth = 2.5; cavity(s); c.stroke();
        // front ribs, pale and thin so the lung shows; cut ends at the side wall
        if (o.ribs !== 0) for (let i = 0; i < 7; i++) { const y = 118 + i * 54, up = -br * 3; c.lineCap = 'round'; c.strokeStyle = 'rgba(238,228,206,.2)'; c.lineWidth = 13; c.beginPath(); c.moveTo(500 + s * (206 + Math.min(52, i * 14)), y + 26 + up); c.quadraticCurveTo(500 + s * 150, y + 62 + up, 500 + s * 62, y + 34 + up); c.stroke(); const ex = 500 + s * (232 + Math.min(40, i * 11)), ey = y + 22 + up; c.fillStyle = bone; c.strokeStyle = '#a8946e'; c.lineWidth = 2; c.beginPath(); c.ellipse(ex + s * 8, ey, 9, 15, s * .3, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#c9704e'; c.beginPath(); c.ellipse(ex + s * 8, ey, 4.5, 9, s * .3, 0, TAU); c.fill(); } }
      // diaphragm
      if (o.dia !== 0) for (const s of [-1, 1]) { if (o.gap && s === 1) { for (const [a, b] of [[38, 90], [205, 262]]) { c.strokeStyle = '#a63c34'; c.lineWidth = 17; c.beginPath(); c.moveTo(500 + s * a, a < 60 ? 528 : 522); c.lineTo(500 + s * b, a < 60 ? 506 : 562); c.stroke(); } continue; } c.strokeStyle = '#7d2723'; c.lineWidth = 20; c.lineCap = 'butt'; c.beginPath(); c.moveTo(500 + s * 262, 566); c.quadraticCurveTo(500 + s * 150, 464 + br * 7, 500 + s * 22, 532); c.stroke(); c.strokeStyle = '#c25a4c'; c.lineWidth = 11; c.stroke(); }
      // windpipe and the heart in the middle
      if (o.trachea !== 0) { const tx = sh * .55; c.lineCap = 'butt'; const P = [[500, -10], [500 + tx * .5, 90], [500 + tx, 196]]; for (const [w, q] of [[46, '#8a4a48'], [40, '#e3aaa0'], [27, '#20313d']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(...P[0]); c.quadraticCurveTo(...P[1], ...P[2]); c.stroke(); for (const s of [-1, 1]) { c.lineWidth = w * .72; c.beginPath(); c.moveTo(P[2][0], P[2][1] - 8); c.lineTo(P[2][0] + s * 66, P[2][1] + 62); c.stroke(); } } c.lineWidth = 7; c.strokeStyle = 'rgba(232,238,236,.85)'; for (let i = 0; i < 9; i++) { const u = i / 9, x = 500 + tx * u * u, y = 4 + i * 21; c.beginPath(); c.moveTo(x - 20, y); c.quadraticCurveTo(x, y + 9, x + 20, y); c.stroke(); } }
      if (o.heart !== 0) { const b = Math.max(0, Math.sin(G.turn('chb', (o.hr || 84) / 60) * TAU)); G.art('heart', 522 + sh, 392 + (o.hy || 0), 172 * (1 - .03 * b) * (o.hk || 1), {tint: o.ht}); }
    };
    // head and neck cut down the middle, facing left. o: back = tongue falls back 0..1, epi = swollen lid, cords, ton = swollen tongue, soft
    G.throat = (o = {}) => { const c = ctx, bk = o.back || 0, ep = o.epi || 0, cd = o.cords || 0, tg = o.ton || 0, fl = (col, f, st, lw = 2) => { c.beginPath(); f(); c.fillStyle = col; c.fill(); if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke(); } }; c.save(); c.lineJoin = 'round';
      const face = () => { c.moveTo(196, -10); c.bezierCurveTo(168, 50, 178, 90, 172, 118); c.bezierCurveTo(150, 160, 112, 186, 96, 208); c.bezierCurveTo(92, 222, 118, 226, 138, 226); c.bezierCurveTo(132, 240, 112, 246, 118, 260); c.bezierCurveTo(124, 268, 140, 268, 142, 272); c.bezierCurveTo(122, 278, 118, 294, 134, 300); c.bezierCurveTo(140, 316, 118, 330, 138, 356); c.bezierCurveTo(160, 384, 232, 384, 286, 404); c.bezierCurveTo(310, 450, 300, 520, 296, 610); c.lineTo(640, 610); c.bezierCurveTo(620, 480, 650, 330, 664, -10); c.closePath(); };
      const sg = c.createLinearGradient(90, 0, 660, 0); sg.addColorStop(0, '#edbd9d'); sg.addColorStop(1, '#c98d72'); fl(sg, face, '#8a5542', 3); c.save(); c.beginPath(); face(); c.clip();
      // muscle and fat under the skin
      fl('#b8554c', () => { c.moveTo(214, -10); c.lineTo(214, 110); c.bezierCurveTo(200, 170, 160, 200, 150, 214); c.lineTo(150, 340); c.bezierCurveTo(180, 366, 260, 376, 312, 400); c.lineTo(322, 610); c.lineTo(612, 610); c.lineTo(634, -10); }); c.strokeStyle = 'rgba(240,170,150,.25)'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo(560 + (i % 5) * 16, 60 + i * 21); c.lineTo(640, 40 + i * 21); c.stroke(); }
      // brain floor, skull base, sinus
      fl('#e9dcc0', () => { c.moveTo(180, -10); c.lineTo(180, 96); c.quadraticCurveTo(300, 70, 380, 92); c.quadraticCurveTo(440, 128, 520, 128); c.lineTo(620, 100); c.lineTo(620, -10); }, '#a8946e'); G.blobPath(400, 0, 206, 70, 3, .04); c.fillStyle = '#eaa9ae'; c.fill(); c.strokeStyle = '#a85a6a'; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(240 + i * 46, 30, 22, .3, 2.7); c.stroke(); } fl('#3a2a2c', () => c.ellipse(206, 62, 13, 26, .1, 0, TAU)); fl('#3a2a2c', () => c.ellipse(384, 108, 26, 12, .1, 0, TAU));
      // spine: vertebrae with discs, cord behind
      fl('#f0dfae', () => c.rect(566, 110, 24, 500), '#b89a5a'); for (let i = 0; i < 8; i++) { const y = 138 + i * 62; fl('#e6d6b2', () => c.roundRect(488 - i * 2, y, 66, 46, 9), '#a08a5e'); c.fillStyle = 'rgba(190,110,70,.5)'; for (let k = 0; k < 26; k++) { c.beginPath(); c.arc(494 - i * 2 + hash(k + i * 30) * 54, y + 6 + hash(k * 3 + i) * 34, 2.4, 0, TAU); c.fill(); } fl('#9cc3cf', () => c.roundRect(492 - i * 2, y + 48, 58, 12, 5)); fl('#e6d6b2', () => c.roundRect(600, y + 10, 44, 24, 10), '#a08a5e'); }
      // the hollow way of the air: nose, throat, voice box, windpipe
      const wall = 456, tb = 396 + 48 * bk; fl('#7a2c30', () => { c.moveTo(108, 214); c.bezierCurveTo(150, 130, 260, 108, 380, 122); c.bezierCurveTo(440, 134, 470, 170, 470, 240); c.lineTo(474, 610); c.lineTo(322, 610); c.lineTo(330, 420); c.lineTo(400, 300); c.lineTo(330, 226); c.lineTo(140, 230); c.closePath(); });
      const air = '#122029'; fl(air, () => { c.moveTo(116, 214); c.bezierCurveTo(158, 142, 262, 120, 376, 134); c.bezierCurveTo(430, 144, wall, 176, wall, 240); c.lineTo(wall - 2, 372); c.bezierCurveTo(446, 400, 420, 412, 412, 430); c.lineTo(406, 610); c.lineTo(346, 610); c.lineTo(350, 440); c.bezierCurveTo(356, 400, 384, 380, tb, 352); c.bezierCurveTo(tb + 6, 320, tb - 4, 290, 398, 250); c.lineTo(330, 216); c.lineTo(140, 222); c.closePath(); });
      for (const [x, y, rx, ry] of [[250, 150, 74, 9], [262, 176, 92, 12], [256, 204, 100, 12]]) { G.blobPath(x, y, rx, ry, y, .05); c.fillStyle = '#e08a86'; c.fill(); c.strokeStyle = '#9a4448'; c.lineWidth = 2; c.stroke(); }
      // palate, teeth, jaw, tongue
      fl('#e9dcc0', () => c.roundRect(150, 222, 180, 14, 6), '#a08a5e'); fl('#e2918c', () => { c.moveTo(146, 234); c.lineTo(332, 234); c.bezierCurveTo(372, 240, 398 + 24 * bk, 262, 404 + 34 * bk, 300); c.bezierCurveTo(398 + 30 * bk, 312, 390 + 26 * bk, 304, 386 + 20 * bk, 290); c.bezierCurveTo(360, 262, 320, 252, 146, 248); }, '#9a4448'); for (const [y, h] of [[244, 24], [290, 26]]) fl('#fbf6e8', () => c.roundRect(148, y, 15, h, 5), '#b8a988'); fl('#e6d6b2', () => { c.moveTo(142, 312); c.bezierCurveTo(140, 350, 156, 362, 184, 360); c.bezierCurveTo(196, 344, 180, 322, 168, 312); }, '#a08a5e');
      const T = () => { c.moveTo(168, 288); c.bezierCurveTo(176, 250 - 16 * tg, 262, 244 - 14 * tg, 326, 262 - 8 * tg); c.bezierCurveTo(386 + 20 * bk, 278, tb + 2, 312, tb - 2, 352); c.bezierCurveTo(tb - 14, 382, 356, 390, 336, 388); c.bezierCurveTo(270, 370, 210, 366, 186, 352); c.bezierCurveTo(196, 330, 166, 312, 168, 288); c.closePath(); }; const tgc = c.createLinearGradient(0, 240, 0, 390); tgc.addColorStop(0, G.mix('#e58880', '#f0665e', tg)); tgc.addColorStop(1, '#a83c3c'); fl(tgc, T, '#8a3034', 2.5); c.save(); c.beginPath(); T(); c.clip(); c.strokeStyle = 'rgba(255,200,186,.35)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(200 + i * 4, 356); c.bezierCurveTo(210 + i * 12, 320, 200 + i * 14, 280, 180 + i * 18, 246); c.stroke(); } c.restore(); fl('#e6d6b2', () => c.ellipse(326, 402, 20, 11, .3, 0, TAU), '#a08a5e');
      // lid of the voice box, cords, cartilages, windpipe rings, gullet behind
      c.save(); c.translate(372, 396); c.rotate((o.lift || 0) * -.7 + .5 + .25 * bk); G.blobPath(0, -34 - 5 * ep, 11 + 21 * ep, 40 + 13 * ep, 2, .03); c.fillStyle = G.mix('#eab2a4', '#e8413c', ep); c.fill(); c.strokeStyle = '#8a3034'; c.lineWidth = 2; c.stroke(); if (ep > .2) { c.fillStyle = 'rgba(255,220,210,.6)'; c.beginPath(); c.ellipse(-8, -48, 5, 18, .1, 0, TAU); c.fill(); } c.restore();
      for (const [x, s] of [[350, 1], [410, -1]]) { const w = 9 + 17 * cd; G.blobPath(x, 462, w, 10 + 12 * cd, x, .04); c.fillStyle = G.mix('#f6e9da', '#ea5a52', cd); c.fill(); c.strokeStyle = '#9a4448'; c.stroke(); } fl('#a9c6cd', () => c.roundRect(318, 418, 22, 66, 9), '#5f8089'); fl('#a9c6cd', () => c.roundRect(414, 440, 20, 52, 8), '#5f8089'); for (let i = 0; i < 5; i++) { fl('#a9c6cd', () => c.roundRect(328, 498 + i * 25, 17, 15, 6), '#5f8089'); } fl('#c9766c', () => c.roundRect(428, 500, 28, 120, 8), '#8a3034'); c.strokeStyle = '#5a1c20'; c.lineWidth = 4; c.beginPath(); c.moveTo(442, 470); c.lineTo(442, 610); c.stroke(); c.restore(); c.restore(); };
    G.throatway = (b = 0) => [[104, 214], [190, 162], [360, 152], [432, 210], [432 + 6 * b, 300], [430, 356], [384, 424], [378, 500], [376, 610]];
    // a branching airway or vessel: all walls first, then all hollows, so the branches open into each other. list = [[points, radius], ...]
    G.tree = (list, o = {}) => { const wl = o.wall || '#dc9d96', lu = o.lum || '#1b2d3a', path = pts => { ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); ctx.lineTo(...pts[pts.length - 1]); }; ctx.save(); ctx.lineCap = o.cap || 'butt'; ctx.lineJoin = 'round'; for (const [f, col] of [[r => 2 * r * 1.62 + 5, G.mix(wl, '#3a1018', .55)], [r => 2 * r * 1.62, wl], [r => 2 * r * 1.44, G.mix(wl, '#7a2c38', .45)], [r => 2 * r * 1.26, G.mix(wl, '#ffffff', .22)]]) for (const [pts, r] of list) { path(pts); ctx.strokeStyle = col; ctx.lineWidth = f(r); ctx.stroke(); }
      ctx.setLineDash([4, 9]); for (const [pts, r] of list) { path(pts); ctx.strokeStyle = 'rgba(86,44,110,.75)'; ctx.lineWidth = 2 * r * 1.16; ctx.stroke(); } ctx.setLineDash([]); for (const [f, col] of [[1.1, G.mix(wl, '#ffe8dc', .55)], [1, G.mix(lu, '#000000', .25)], [.72, lu], [.36, G.mix(lu, '#ffffff', .1)]]) for (const [pts, r] of list) { path(pts); ctx.strokeStyle = col; ctx.lineWidth = 2 * r * f; ctx.stroke(); } ctx.restore(); };
    // a vessel laid open along a curve: outer coat, muscle, smooth lining, blood darker at the edges
    G.pipe = (P, r, col = '#b5515a', lum = '#3a0c12') => { const c = ctx, ln = (w, q, a = 1) => { c.save(); c.globalAlpha *= a; c.strokeStyle = q; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(P[0][0], P[0][1]); if (P.length > 14 || P.length < 3) P.forEach(p => c.lineTo(p[0], p[1])); else { for (let i = 1; i < P.length - 1; i++) { const e = i === P.length - 2 ? P[i + 1] : [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; c.quadraticCurveTo(P[i][0], P[i][1], e[0], e[1]); } } c.stroke(); c.restore(); }, t = Math.max(Math.min(3, r * .5), r * .34); ln(2 * r + 2 * t + Math.min(5, r * .7), G.mix(col, '#200808', .55)); ln(2 * r + 2 * t + 1, G.mix(col, '#e8cdb4', .5)); ln(2 * r + 1.5 * t, col); ln(2 * r + 1.1 * t, G.mix(col, '#5a0c18', .35)); ln(2 * r + .7 * t, col); ln(2 * r + Math.min(3, r * .5), G.mix(col, '#ffe6dc', .6)); ln(2 * r, G.mix(lum, '#000000', .35)); ln(1.7 * r, lum); ln(r, G.mix(lum, col, .28)); c.save(); c.setLineDash([Math.max(4, r * .5), Math.max(5, r * .7)]); ln(2 * r + 1.1 * t, 'rgba(60,6,20,.0)'); c.restore(); };
    // a fresh clot: red cells caught in a net of fibrin, platelet-rich pale bands. k = how much is left
    G.clot = (x, y, rx, ry, k = 1, seed = 3) => { if (k < .03) return; const c = ctx, X = rx * k, Y = ry * k; c.save(); c.translate(x, y); const sh = () => G.blobPath(0, 0, X, Y, seed, .13); sh(); const g = c.createRadialGradient(-X * .3, -Y * .4, 2, 0, 0, X); g.addColorStop(0, '#9c2630'); g.addColorStop(.7, '#5c0c16'); g.addColorStop(1, '#30040a'); c.fillStyle = g; c.fill(); c.save(); c.clip(); for (let i = -3; i < 4; i++) { c.strokeStyle = 'rgba(232,206,184,.28)'; c.lineWidth = Y * .1; c.beginPath(); c.moveTo(-X, i * Y * .34); c.bezierCurveTo(-X * .3, i * Y * .34 + Y * .2, X * .3, i * Y * .34 - Y * .24, X, i * Y * .34 + 4); c.stroke(); } const n = Math.min(60, X * Y / 130); for (let i = 0; i < n; i++) { const a = hash(i + seed) * TAU, q = Math.sqrt(hash(i * 3 + seed)); G.rbc(Math.cos(a) * X * q, Math.sin(a) * Y * q, Math.min(10, Y * .26), i); } c.strokeStyle = 'rgba(255,236,210,.5)'; for (let i = 0; i < Math.min(26, 5 + X * Y / 160); i++) { c.lineWidth = .5 + hash(i) * Math.min(1.1, Y / 40); const a = hash(i * 7 + seed) * TAU, b = a + 2 + hash(i) * 2; c.beginPath(); c.moveTo(Math.cos(a) * X, Math.sin(a) * Y); c.quadraticCurveTo((hash(i + 9) - .5) * X, (hash(i + 5) - .5) * Y, Math.cos(b) * X, Math.sin(b) * Y); c.stroke(); } c.restore(); c.strokeStyle = 'rgba(255,214,200,.55)'; c.lineWidth = 2; sh(); c.stroke(); c.restore(); };
    // a glassy person seen from the front with real organs inside. k = scale (488 units from crown to sole), o.org = {name: [alpha, tint]}, returns at(x, y)
    const MANORG = {brain: [['brainfront', 0, -232, 34]], heart: [['heart', 6, -132, 34]], lungs: [['lungs', 0, -132, 88]], liver: [['liver', -15, -78, 58]], stomach: [['stomach', 18, -72, 40]], kidneys: [['kidney', 24, -52, 17], ['kidney', -24, -50, 17, 1]], spleen: [['spleen', 34, -78, 18]], bowel: [['gut', 0, -22, 60]], spine: [['spine', 0, -60, 30]]};
    G.man = (X, Y, k, o = {}) => { const c = ctx; c.save(); c.translate(X, Y); if (o.rot) c.rotate(o.rot); c.scale(k, k); const w = o.wide || 0, half = m => { const q = (cx, cy, x, y) => c.quadraticCurveTo(m * cx, cy, m * x, y), l = (x, y) => c.lineTo(m * x, y), lg = o.legs || 0; l(9, -203); q(10, -192, 14, -188); q(40, -184, 50, -174); q(62, -166, 63, -146); q(66, -110, 70, -84); q(76, -50, 80, -22); q(84, -8, 84, 6); q(84, 20, 76, 24); q(70, 22, 69, 8); q(66, -4, 66, -20); q(60, -52, 56, -84); q(52, -110, 49, -128); q(46 + 6 * w, -100, 42 + 9 * w, -72); q(38 + 12 * w, -46, 43 + 5 * w, -14); q(50, 30, 44 + 2 * lg, 76); q(40 + 4 * lg, 110, 38 + 4 * lg, 122); q(42 + 5 * lg, 150, 36 + 6 * lg, 186); q(33 + 6 * lg, 208, 33 + 4 * lg, 220); q(40, 226, 42, 232); q(30, 238, 14, 234); q(12 - 3 * lg, 226, 14 - 4 * lg, 214); q(10 - 3 * lg, 180, 12 - 3 * lg, 150); q(14, 132, 11, 120); q(8, 80, 3, 34); l(0, 30); };
      const sh = () => { c.beginPath(); c.moveTo(0, -203); half(1); c.moveTo(0, -203); half(-1); c.moveTo(21, -226); c.ellipse(0, -226, 21, 25, 0, 0, TAU); }; const col = o.skin || '222,168,142', g = c.createLinearGradient(-84, 0, 84, 0); for (const [u, a] of [[0, .62], [.2, .4], [.5, .24], [.8, .4], [1, .62]]) g.addColorStop(u, `rgba(${col},${a})`); sh(); c.fillStyle = g; c.fill(); c.save(); c.clip(); c.lineWidth = 9; c.strokeStyle = 'rgba(255,214,190,.35)'; sh(); c.stroke(); c.lineWidth = 4; sh(); c.stroke(); c.strokeStyle = 'rgba(238,226,204,.32)'; c.lineCap = 'round'; for (const m of [-1, 1]) { c.lineWidth = 3; c.beginPath(); c.moveTo(m * 4, -174); c.quadraticCurveTo(m * 24, -182, m * 46, -172); c.stroke(); c.lineWidth = 2.4; for (let i = 0; i < 9; i++) { const y = -166 + i * 10.4, W = 30 + Math.sin(i / 9 * 2.6 + .5) * 12; c.beginPath(); c.moveTo(m * 5, y + 8); c.bezierCurveTo(m * W * .5, y + 14 + i, m * W, y + 8 + i, m * W, y + 1); c.stroke(); } c.lineWidth = 5; c.beginPath(); c.moveTo(m * 8, 6); c.bezierCurveTo(m * 14, -30, m * 40, -34, m * 39, -14); c.quadraticCurveTo(m * 30, 8, m * 14, 22); c.stroke(); } o.inside && o.inside(c); c.restore();
      for (const n of ['spine', 'kidneys', 'lungs', 'spleen', 'liver', 'stomach', 'bowel', 'heart', 'brain']) { const q = (o.org || {})[n], v = q || (o.rest === 0 ? null : [.3, ['#2a3442', .42]]); if (v) for (const [im, x, y, W, fl] of MANORG[n]) G.art(im, x, y, W * (v[2] || 1), {a: v[0], tint: v[1], flip: !!fl}); } o.over && o.over(c); c.strokeStyle = 'rgba(255,216,196,.75)'; c.lineWidth = 1.2; sh(); c.stroke(); c.restore(); const r = o.rot || 0; return (x, y) => [X + (x * Math.cos(r) - y * Math.sin(r)) * k, Y + (x * Math.sin(r) + y * Math.cos(r)) * k]; };
    // the chest cut across at the level of the heart, lying on the back (spine down). o.dens = how flooded the lowest part is, o.turn = the body turned over by this angle
    G.axial = (o = {}) => { const c = ctx, br = Math.sin(G.turn('ax', (o.rr || 16) / 60) * TAU), oval = (rx, ry, col) => { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, q = 1 - .05 * Math.max(0, Math.sin(a)) * Math.exp(-((Math.cos(a) / .3) ** 2)); c.lineTo(Math.cos(a) * rx, Math.sin(a) * ry * q); } c.closePath(); c.fillStyle = col; c.fill(); }; c.save(); c.translate(o.x ?? 500, o.y ?? 318); c.scale(o.k || 1, o.k || 1); c.rotate(o.turn || 0);
      oval(420, 246, '#e2b391'); oval(409, 236, '#efd08a'); oval(388, 218, '#a8434b'); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + .17; c.save(); c.translate(Math.cos(a) * 372, Math.sin(a) * 202); c.rotate(Math.atan2(Math.cos(a) * 202, -Math.sin(a) * 372)); c.fillStyle = '#eadcc0'; c.strokeStyle = '#a8946e'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 36, 11, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#c9704e'; c.beginPath(); c.ellipse(0, 0, 26, 5, 0, 0, TAU); c.fill(); c.restore(); } oval(352, 184, '#dc9c94'); oval(347, 179, '#3a1218');
      for (const s of [-1, 1]) { const L = () => { c.beginPath(); c.moveTo(s * 58, -150); c.bezierCurveTo(s * 190, -196 - br * 3, s * 344, -110, s * 340, 14); c.bezierCurveTo(s * 336, 130, s * 230, 186, s * 118, 160); c.bezierCurveTo(s * 60, 146, s * 66, 90, s * 84, 60); c.bezierCurveTo(s * (s > 0 ? 170 : 116), 20, s * (s > 0 ? 168 : 110), -60, s * 58, -150); c.closePath(); }; L(); c.save(); c.clip(); const g = c.createRadialGradient(s * 190, -40, 20, s * 190, 0, 210); g.addColorStop(0, '#e6aeb0'); g.addColorStop(1, '#bd767c'); c.fillStyle = g; c.fillRect(-360, -200, 720, 400); for (let i = 0; i < 260; i++) { const a = hash(i) * TAU, q = Math.sqrt(hash(i + 50)) * 200, x = s * 200 + Math.cos(a) * q, y = Math.sin(a) * q * .95; c.strokeStyle = i % 3 ? 'rgba(120,50,60,.35)' : 'rgba(255,226,222,.35)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, 5 + hash(i * 3) * 8, 0, TAU); c.stroke(); }
        const vein = (x, y, a, l, w, d) => { if (d > 4) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; for (const [k, col] of [[w, d % 2 ? '#a02a34' : '#4a58a4'], [w * .35, 'rgba(255,255,255,.3)']]) { c.strokeStyle = col; c.lineWidth = k; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); } vein(x2, y2, a - .5 + hash(d + x) * .2, l * .72, w * .66, d + 1); vein(x2, y2, a + .45 - hash(d + y) * .2, l * .7, w * .62, d + 1); }; for (const a of [-1, -.15, .75]) vein(s * 92, 18, s > 0 ? a : Math.PI - a, 66, 10, 0);
        if (o.dens) { c.save(); c.rotate(-(o.turn || 0)); const y0 = 196 - 210 * o.dens, q = c.createLinearGradient(0, y0 - 40, 0, y0 + 60); q.addColorStop(0, 'rgba(120,20,34,0)'); q.addColorStop(1, 'rgba(110,16,30,.82)'); c.fillStyle = q; c.fillRect(-420, y0 - 40, 840, 500); c.restore(); } c.restore(); L(); c.strokeStyle = 'rgba(255,224,220,.7)'; c.lineWidth = 2.5; c.stroke(); }
      // spine, cord, aorta, gullet, breastbone
      c.fillStyle = '#eadcc0'; c.strokeStyle = '#a8946e'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(-54, 108, 108, 72, 28); c.fill(); c.stroke(); for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(190,110,70,.5)'; c.beginPath(); c.arc(-46 + hash(i) * 92, 116 + hash(i * 3) * 56, 2.6, 0, TAU); c.fill(); } c.fillStyle = '#eadcc0'; c.beginPath(); c.moveTo(-58, 182); c.lineTo(58, 182); c.lineTo(18, 206); c.lineTo(0, 238); c.lineTo(-18, 206); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f4e3ac'; c.beginPath(); c.ellipse(0, 192, 17, 11, 0, 0, TAU); c.fill(); c.strokeStyle = '#a8946e'; c.stroke(); for (const [x, y, r, w, l] of [[62, 92, 25, '#e08a84', '#8a1620'], [8, 84, 13, '#d9a08e', '#4a171b']]) { c.fillStyle = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = l; c.beginPath(); c.arc(x, y, r * .74, 0, TAU); c.fill(); } c.fillStyle = '#eadcc0'; c.strokeStyle = '#a8946e'; c.beginPath(); c.roundRect(-56, -208, 112, 26, 12); c.fill(); c.stroke();
      if (o.heart !== 0) G.art('heartsax', 34, -50, 222, {flip: true}); c.restore(); };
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
      const gap = 2 + open * 7, W = w * .62;
      if (h < 17 || w < 12) for (const s of [-1, 1]) { const g = ctx.createLinearGradient(s * gap, 0, s * (gap + w / 2), 0); g.addColorStop(0, G.mix(col, '#ffffff', .35)); g.addColorStop(1, G.mix(col, '#000000', .3)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(s * (gap + w * .25), 0, w * .27, h * .52, 0, 0, TAU); ctx.fill(); }
      else { // a folded protein: two halves with loops above and below, coiled helices crossing the membrane, a water-filled pore between
        const pore = ctx.createLinearGradient(0, -h / 2, 0, h / 2); pore.addColorStop(0, 'rgba(150,215,240,.5)'); pore.addColorStop(.5, 'rgba(20,50,70,.75)'); pore.addColorStop(1, 'rgba(150,215,240,.4)'); ctx.fillStyle = pore; ctx.fillRect(-gap - 3, -h * .46, 2 * gap + 6, h * .92);
        for (const s of [-1, 1]) { ctx.save(); ctx.scale(s, 1); const i0 = gap, i1 = gap + W;
          const body = () => { ctx.beginPath(); ctx.moveTo(i0 + 5, -h * .5); ctx.bezierCurveTo(i0 + W * .3, -h * .66, i1 + 3, -h * .62, i1 + 2, -h * .36); ctx.bezierCurveTo(i1 - 4, -h * .2, i1 - 4, h * .2, i1 + 2, h * .36); ctx.bezierCurveTo(i1 + 3, h * .6, i0 + W * .3, h * .64, i0 + 5, h * .5); ctx.bezierCurveTo(i0 + 5, h * .3, i0 - open * .5, h * .14, i0, 0); ctx.bezierCurveTo(i0 - open * .5, -h * .14, i0 + 5, -h * .3, i0 + 5, -h * .5); ctx.closePath(); };
          body(); const g = ctx.createLinearGradient(i0, -h * .5, i1 + 4, h * .4); g.addColorStop(0, G.mix(col, '#ffffff', .42)); g.addColorStop(.45, col); g.addColorStop(1, G.mix(col, '#000000', .5)); ctx.fillStyle = g; ctx.fill();
          ctx.save(); ctx.clip(); const nH = W > 15 ? 3 : 2, bw = W / nH;
          for (let k = 0; k < nH; k++) { const cx = i0 + bw * (k + .5) + 1; for (let y = -h * .4; y < h * .4; y += 5.2) { ctx.strokeStyle = G.rgba(G.mix(col, '#000000', .55), .6); ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(cx - bw * .36, y + 2.6); ctx.quadraticCurveTo(cx, y + 3.4, cx + bw * .36, y - 1); ctx.stroke(); ctx.strokeStyle = G.rgba(G.mix(col, '#ffffff', .5), .85); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(cx - bw * .36, y + 1.6); ctx.quadraticCurveTo(cx, y + 2.4, cx + bw * .36, y - 2); ctx.stroke(); } }
          ctx.fillStyle = G.rgba(G.mix(col, '#ffffff', .6), .4); for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(i0 + W * .5, q * h * .5 - 2, W * .3, h * .05, 0, 0, TAU); ctx.fill(); }
          ctx.restore(); body(); ctx.strokeStyle = G.rgba(G.mix(col, '#000000', .6), .75); ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore(); }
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
      r.ls.forEach((l, i) => { const lw = wide(r.font, l), lx = r.x0 + r.px + (r.al === 'left' || r.al === 'start' ? 0 : r.al === 'center' ? (iw - lw) / 2 : iw - lw); ctx.font = r.font; if (r.halo) { const F = r.font, X = lw > W - 8 ? 4 : lx, Y = top + i * r.lh + (r.px ? .5 : 0); G.later(() => { ctx.font = F; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(3,7,12,.5)'; ctx.lineWidth = 6; ctx.strokeText(l, X, Y); ctx.strokeStyle = 'rgba(3,7,12,.8)'; ctx.lineWidth = 3; ctx.strokeText(l, X, Y); }); } if (lw > W - 8) ctx.fillText(l, 4, top + i * r.lh, W - 8); else ctx.fillText(l, lx, top + i * r.lh + (r.px ? .5 : 0)); }); FIT.hush = hu; };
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
      ctx.save(); ctx.globalAlpha *= o.a ?? 1; const col = o.col || '#e8eef5', r = fitWords(x, y, s, Object.assign({}, o, {a: 1}), false), n = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(col); r.halo = !n || parseInt(n[1], 16) * .3 + parseInt(n[2], 16) * .59 + parseInt(n[3], 16) * .11 > 105; drawWords(r, col); ctx.restore();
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
      if (G.real) wallCells(x1, x2, y, r, o.wt || 10, o.wall || '#b5555f', o.lum || '#4a1218');
    };
    // the wall of a vessel seen cut along its length: outer coat with collagen, spindle muscle cells, a wavy elastic sheet, and flat lining cells that bulge at the nucleus
    const wallCells = (x1, x2, y, r, wt, wl, lu) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x1, y - r - wt - 2, x2 - x1, 2 * (r + wt) + 4); ctx.clip(); ctx.lineCap = 'round'; const big = wt > 7;
      for (const s of [-1, 1]) { const Y = f => y + s * (r + wt * f), g = ctx.createLinearGradient(0, Y(0), 0, Y(1));
        g.addColorStop(0, G.mix(wl, '#ffd8cc', .34)); g.addColorStop(.18, G.mix(wl, '#5a0c18', .3)); g.addColorStop(.68, wl); g.addColorStop(.74, G.mix(wl, '#ecd6b8', .5)); g.addColorStop(1, G.mix(wl, '#7a5a48', .55)); ctx.fillStyle = g; ctx.fillRect(x1, Math.min(Y(0), Y(1)), x2 - x1, wt);
        if (big) { const st = Math.max(26, wt * 2.2), rows = wt > 15 ? 2 : 1; for (let q = 0; q < rows; q++) for (let x = x1 - st + (q * st) / 2; x < x2 + st; x += st) { const yy = Y(.3 + (q + .5) * .36 / rows), h = wt * .17 / rows + .6; ctx.fillStyle = G.rgba(G.mix(wl, '#4a0814', .5), .6); ctx.beginPath(); ctx.ellipse(x, yy, st * .47, h * 1.25, 0, 0, TAU); ctx.fill(); ctx.fillStyle = G.rgba(G.mix(wl, '#ffc0b4', .35), .7); ctx.beginPath(); ctx.ellipse(x, yy - h * .25, st * .44, h * .8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(66,34,96,.75)'; ctx.beginPath(); ctx.ellipse(x + 3, yy, st * .13, h * .6, 0, 0, TAU); ctx.fill(); }
          ctx.strokeStyle = 'rgba(248,226,196,.35)'; ctx.lineWidth = 1; for (const f of [.8, .92]) { ctx.beginPath(); for (let x = x1; x <= x2; x += 9) ctx.lineTo(x, Y(f) + Math.sin(x / 11 + f * 30) * wt * .05); ctx.stroke(); }
          ctx.strokeStyle = 'rgba(255,240,216,.75)'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let x = x1; x <= x2; x += 4) ctx.lineTo(x, Y(.17) + Math.sin(x / 3.4) * Math.min(1.4, wt * .06)); ctx.stroke(); }
        const ec = Math.max(24, Math.min(46, r * .8 + 14)), eh = Math.min(5, Math.max(1.6, r * .09)); for (let x = x1 - ec / 2 + (s > 0 ? ec / 2 : 0); x < x2 + ec; x += ec) { const yy = y + s * r; ctx.fillStyle = G.mix(wl, '#ffe4d8', .55); ctx.beginPath(); ctx.moveTo(x - ec * .5, yy + s); ctx.quadraticCurveTo(x - ec * .22, yy - s * eh * .3, x, yy - s * eh * 1.7); ctx.quadraticCurveTo(x + ec * .22, yy - s * eh * .3, x + ec * .5, yy + s); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(88,48,122,.85)'; ctx.beginPath(); ctx.ellipse(x, yy - s * eh * .5, ec * .17, eh * .62, 0, 0, TAU); ctx.fill(); }
      }
      ctx.restore();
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
      ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = o.cap || (o.solid ? 'round' : 'butt'); ctx.lineJoin = 'round';
      const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } const l = pts[pts.length - 1]; ctx.lineTo(l[0], l[1]); };
      path(); ctx.strokeStyle = G.mix(wall, '#000000', .45); ctx.lineWidth = 2 * r + (o.wt || 10) * 2 + 3; ctx.stroke();
      path(); ctx.strokeStyle = wall; ctx.lineWidth = 2 * r + (o.wt || 10) * 2; ctx.stroke();
      path(); ctx.strokeStyle = G.mix(wall, '#ffffff', .18); ctx.lineWidth = 2 * r + (o.wt || 10) * .8; ctx.stroke();
      if (!o.solid) { path(); ctx.strokeStyle = lum; ctx.lineWidth = 2 * r; ctx.stroke(); path(); ctx.strokeStyle = G.mix(lum, '#ffffff', .12); ctx.lineWidth = r * .7; ctx.stroke(); }
      if (G.real) { // coat, muscle and lining of the wall, cells with nuclei in it, and a wet sheen along it
        const wt = o.wt || 10, ln = (w, c, d) => { if (d) ctx.setLineDash(d); path(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); if (d) ctx.setLineDash([]); };
        if (!o.solid) { ln(2 * (r + wt), G.mix(wall, '#e8d2ba', .42)); ln(2 * r + wt * 1.55, wall); ln(2 * r + wt * 1.1, G.mix(wall, '#5a0c18', .3)); ln(2 * r + wt * .62, G.mix(wall, '#ffd8cc', .22)); ln(2 * r + Math.min(5, wt * .4), G.mix(wall, '#ffeae0', .6)); ln(2 * r, G.mix(lum, '#000000', .35)); ln(1.72 * r, lum); ln(r, G.mix(lum, wall, .24));
          if (wt > 5) { const M = [], n0 = pts.length; for (let i = 0; i < n0 - 1; i++) { const A = i ? [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2] : pts[0]; if (!i) M.push(A); if (i < n0 - 2) { const B = pts[i + 1], C = [(pts[i + 1][0] + pts[i + 2][0]) / 2, (pts[i + 1][1] + pts[i + 2][1]) / 2], S = i ? A : pts[0]; for (let q = 1; q < 7; q++) { const u = q / 6, v = 1 - u; M.push([v * v * S[0] + 2 * v * u * B[0] + u * u * C[0], v * v * S[1] + 2 * v * u * B[1] + u * u * C[1]]); } } } M.push(pts[n0 - 1]);
            let run = 6, k = 0; const st = Math.max(17, wt * 1.7); for (let i = 1; i < M.length; i++) { const [ax, ay] = M[i - 1], [bx, by] = M[i], d = Math.hypot(bx - ax, by - ay); if (d < .01) continue; const an = Math.atan2(by - ay, bx - ax), nx = -Math.sin(an), ny = Math.cos(an); while (run < d) { const u = run / d, x = ax + (bx - ax) * u, y = ay + (by - ay) * u; for (const s of [-1, 1]) { const q = r + wt * (k % 2 ? .52 : .62); ctx.fillStyle = 'rgba(66,34,96,.6)'; ctx.beginPath(); ctx.ellipse(x + nx * s * q, y + ny * s * q, st * .19, Math.min(1.9, wt * .13), an, 0, TAU); ctx.fill(); if (k % 2) { ctx.fillStyle = 'rgba(88,48,122,.85)'; ctx.beginPath(); ctx.ellipse(x + nx * s * (r + .6), y + ny * s * (r + .6), Math.min(6, st * .28), Math.min(2.2, wt * .17), an, 0, TAU); ctx.fill(); } } run += st; k++; } run -= d; } } }
        else ln(2 * r + wt * 1.2, G.rgba(G.mix(wall, '#2a0a40', .6), .4), [3, 11]);
        ctx.save(); ctx.translate(-r * .3, -r * .36); ln(Math.max(1.5, r * .2), 'rgba(255,255,255,.1)'); ctx.restore();
      }
      ctx.restore();
    };
    // speckled tissue texture inside a rectangle (looks like parenchyma under a lens)
    const TC = new Map();
    G.tissue = (x, y, w, h, col, seed = 1, n = 160, a = 1) => {
      if (G.real && w > 20 && h > 20) { // packed cells with membranes and nuclei, threaded by a capillary with moving red cells (drawn once, cached)
        const key = [Math.round(w), Math.round(h), col, seed].join('|'); let c = TC.get(key);
        if (!c) { c = document.createElement('canvas'); c.width = Math.round(w * 1.6); c.height = Math.round(h * 1.6); const g = c.getContext('2d'); g.scale(1.6, 1.6); g.fillStyle = col; g.fillRect(0, 0, w, h);
          // cells share their walls, like real packed tissue: a bent honeycomb whose corners are the same for all neighbors
          const cs = Math.max(20, Math.sqrt(w * h / Math.max(20, n * .8))), dy = cs * .87, V = (px, py) => [px + (hash(Math.round(px * 3.1) + Math.round(py * 7.3) * 1.7 + seed) - .5) * cs * .34, py + (hash(Math.round(px * 5.3) + Math.round(py * 2.9) * 1.3 + seed * 2) - .5) * cs * .34]; let i = 0;
          g.fillStyle = G.mix(col, '#5a1a2a', .5); g.fillRect(0, 0, w, h);
          for (let r = -1; r * dy < h + cs; r++) for (let q = -1; q * cs < w + cs; q++, i++) { const px = (q + (r & 1 ? .5 : 0)) * cs, py = r * dy, C = []; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; C.push(V(px + Math.cos(a) * cs * .577, py + Math.sin(a) * cs * .577)); }
            const mx = C.reduce((s, v) => s + v[0], 0) / 6, my = C.reduce((s, v) => s + v[1], 0) / 6, D = C.map(v => [mx + (v[0] - mx) * 1.05, my + (v[1] - my) * 1.05]), tone = G.mix(col, hash(i * 13 + seed) < .5 ? '#ffffff' : '#7a3a4a', hash(i * 17 + seed) * .16); g.beginPath(); for (let k = 0; k < 6; k++) { const A = D[k], B = D[(k + 1) % 6], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if (!k) { const Z = D[5]; g.moveTo((Z[0] + A[0]) / 2, (Z[1] + A[1]) / 2); } g.quadraticCurveTo(A[0], A[1], M[0], M[1]); } g.closePath();
            const gr = g.createRadialGradient(mx - cs * .14, my - cs * .16, 1, mx, my, cs * .6); gr.addColorStop(0, G.mix(tone, '#ffffff', .22)); gr.addColorStop(.7, tone); gr.addColorStop(1, G.mix(tone, '#4a1424', .3)); g.fillStyle = gr; g.fill(); g.strokeStyle = G.rgba(G.mix(col, '#ffffff', .4), .5); g.lineWidth = 1; g.stroke();
            g.fillStyle = G.rgba(G.mix(col, '#4a1424', .6), .4); for (let k = 0; k < Math.min(26, cs * .55); k++) { const a = hash(i * 31 + k) * TAU, u = Math.sqrt(hash(i * 7 + k * 3)) * cs * .4; g.beginPath(); g.arc(mx + Math.cos(a) * u, my + Math.sin(a) * u, Math.max(.6, cs * .016), 0, TAU); g.fill(); }
            const nr = cs * .165, ux = mx + (hash(i * 5) - .5) * cs * .16, uy = my + (hash(i * 9) - .5) * cs * .16, ng = g.createRadialGradient(ux - nr * .3, uy - nr * .3, .5, ux, uy, nr); ng.addColorStop(0, '#a887c4'); ng.addColorStop(1, '#4d2f78'); g.fillStyle = ng; g.beginPath(); g.ellipse(ux, uy, nr * 1.1, nr * .92, hash(i) * 3, 0, TAU); g.fill(); g.strokeStyle = 'rgba(40,16,66,.7)'; g.lineWidth = 1; g.stroke(); g.fillStyle = 'rgba(44,16,72,.8)'; g.beginPath(); g.arc(ux + nr * .2, uy - nr * .1, nr * .26, 0, TAU); g.fill(); }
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
