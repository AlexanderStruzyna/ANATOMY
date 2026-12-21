// Shared "Realistic / Simple" look for every animation in the ANATOMY simulators.
// Realistic (the default) draws cells with organelles that move, membranes whose lipids jostle, blood cells that tumble
// and roll, tissue cut faces with their real microscopic make-up (fat cells, muscle fibers, osteons, collagen), wet
// light on 3D cutaways and microscope-style lighting on the 2D scenes. Simple keeps the earlier flat, clear drawings.
// The choice is one setting for the whole app (localStorage anim:look) and every engine listens for changes:
//   window.AnimLook = {real(), set(bool), toggle(), on(fn), button(className), tex(kind) -> 512px canvas,
//                      env3(THREE, renderer), blood3(THREE), bloodCanvas(venous), VESSEL}
// Used by cellview.js (What's happening), casewalk.js (Step by step), cutaway.js (Insertion cutaways, root + renal).
(() => {
  if (window.AnimLook) return;
  const KEY = 'anim:look', fns = new Set();
  let real = true;
  try { real = localStorage.getItem(KEY) !== 'simple'; } catch (e) {}
  const set = v => {
    real = !!v; try { localStorage.setItem(KEY, real ? 'real' : 'simple'); } catch (e) {}
    for (const f of fns) try { f(real); } catch (e) { console.warn('animlook', e); }
    for (const b of document.querySelectorAll('button.alook')) paint(b);
  };
  const paint = b => {
    b.textContent = real ? '🎞 Realistic' : '◻ Simple diagram';
    b.title = real ? 'Realistic look: real cell and tissue detail, moving organelles, wet light. Tap for the simple look.' : 'Simple look: a flat textbook diagram (flat colors, crisp outlines, no shading or texture). Tap for the realistic look.';
    b.setAttribute('aria-pressed', String(real)); b.classList.toggle('on', real);
  };
  const button = (cls = '') => {
    const b = document.createElement('button'); b.type = 'button'; b.className = ('alook ' + cls).trim();
    b.addEventListener('click', e => { e.stopPropagation(); set(!real); }); paint(b); return b;
  };
  addEventListener('storage', e => { if (e.key === KEY) set(e.newValue !== 'simple'); });

  // ---------------------------------------------------------------- tissue textures (cut faces)
  // 512 x 512, tile left-right (and top-bottom unless the tissue is layered), gross colour with the microscopic make-up visible
  const N = 512, TAU = Math.PI * 2, CACHE = {};
  let seed = 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const R = (a, b) => a + rnd() * (b - a);
  const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
  // jittered-grid Voronoi on a torus: returns per-pixel {id, f1, f2} arrays and the seed points
  function voronoi(cells) {
    const g = Math.max(2, Math.round(Math.sqrt(cells))), s = N / g, pts = [];
    for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) pts.push([(i + R(.12, .88)) * s, (j + R(.12, .88)) * s]);
    const id = new Int32Array(N * N), f1 = new Float32Array(N * N), f2 = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const ci = Math.floor(x / s), cj = Math.floor(y / s); let b1 = 1e9, b2 = 1e9, bi = 0;
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
        const ii = ((ci + di) % g + g) % g, jj = ((cj + dj) % g + g) % g, p = pts[jj * g + ii];
        let dx = p[0] - x, dy = p[1] - y; dx -= Math.round(dx / N) * N; dy -= Math.round(dy / N) * N;
        const d = dx * dx + dy * dy; if (d < b1) { b2 = b1; b1 = d; bi = jj * g + ii; } else if (d < b2) b2 = d;
      }
      const k = y * N + x; id[k] = bi; f1[k] = Math.sqrt(b1); f2[k] = Math.sqrt(b2);
    }
    return {id, f1, f2, pts, s};
  }
  // paint pixels from a function (x, y, k) -> [r, g, b]
  function pix(g, fn) {
    const im = g.getImageData(0, 0, N, N), d = im.data;
    for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++, k++) { const c = fn(x, y, k); if (!c) continue; d[k * 4] = c[0]; d[k * 4 + 1] = c[1]; d[k * 4 + 2] = c[2]; d[k * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
  }
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mixc = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  // soft mottling so no surface is a flat colour
  function mottle(g, col, n = 90, a = .1, rmin = 20, rmax = 70) {
    for (let i = 0; i < n; i++) {
      const x = R(0, N), y = R(0, N), r = R(rmin, rmax), dark = rnd() < .5;
      for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        gr.addColorStop(0, dark ? `rgba(40,10,10,${a})` : `rgba(255,240,230,${a * .8})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r);
      }
    }
  }
  // wrap-around drawing helper (draw the same thing shifted so tiles meet)
  const wrap = (fn, x, y, r) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) if (x + ox > -r && x + ox < N + r && y + oy > -r && y + oy < N + r) fn(x + ox, y + oy); };
  // a small blood vessel cut across (wall, a few red cells)
  function vesselX(g, x, y, r, open = true) {
    wrap((X, Y) => {
      g.fillStyle = '#c88a86'; g.beginPath(); g.ellipse(X, Y, r * 1.35, r * 1.2, 0, 0, TAU); g.fill();
      g.fillStyle = open ? '#6e0f16' : '#b0505a'; g.beginPath(); g.ellipse(X, Y, r, r * .85, 0, 0, TAU); g.fill();
      g.fillStyle = '#b8232d'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(X + R(-r, r) * .5, Y + R(-r, r) * .4, r * .32, r * .26, R(0, 3), 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(70,40,110,.8)'; for (let i = 0; i < 3; i++) { const a = R(0, TAU); g.beginPath(); g.ellipse(X + Math.cos(a) * r * 1.1, Y + Math.sin(a) * r, 2.2, 1.2, a + 1.57, 0, TAU); g.fill(); }
    }, x, y, r * 2);
  }
  // a wandering capillary along the surface
  function capillary(g, w = 1.6, col = 'rgba(150,20,30,.55)') {
    let x = R(0, N), y = R(0, N), a = R(0, TAU); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round';
    for (let i = 0; i < 40; i++) { const nx = x + Math.cos(a) * 9, ny = y + Math.sin(a) * 9; wrap((X, Y) => { g.beginPath(); g.moveTo(X, Y); g.lineTo(X + nx - x, Y + ny - y); g.stroke(); }, x, y, 12); x = nx; y = ny; a += R(-.5, .5); }
  }
  // crimped (wavy) collagen fibers running along x
  function collagen(g, col, n, amp = 2.5, per = 26, lw = 1.3, alpha = .55, y0 = 0, y1 = N) {
    g.lineWidth = lw;
    for (let i = 0; i < n; i++) {
      const y = R(y0, y1), ph = R(0, TAU), a = amp * R(.6, 1.3); g.strokeStyle = col.replace('A', (alpha * R(.6, 1.2)).toFixed(2));
      g.beginPath(); for (let x = -4; x <= N + 4; x += 4) { const yy = y + Math.sin(x / per * TAU / 4 + ph) * a; x < 0 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke();
    }
  }
  // flattened fibroblast / fibrocyte nuclei along the fibers
  function flatNuclei(g, n, col = 'rgba(80,50,120,.75)', len = 7, y0 = 0, y1 = N) { g.fillStyle = col; for (let i = 0; i < n; i++) { const x = R(0, N), y = R(y0, y1); wrap((X, Y) => { g.beginPath(); g.ellipse(X, Y, len, 1.6, R(-.08, .08), 0, TAU); g.fill(); }, x, y, len); } }

  const MAKE = {
    // skin: stratum corneum, living epidermis with rete ridges, papillary then reticular dermis, follicle, sweat coil, capillary loops
    skin(g) {
      g.fillStyle = '#e3ad98'; g.fillRect(0, 0, N, N);
      const ridge = x => 64 + Math.sin(x / N * TAU * 8) * 9 + Math.sin(x / N * TAU * 19) * 3;
      // dermis below the ridge line
      collagen(g, 'rgba(170,95,80,A)', 220, 3, 30, 1.6, .45, 70, N);
      collagen(g, 'rgba(250,215,200,A)', 120, 2, 22, 1, .5, 70, N);
      flatNuclei(g, 70, 'rgba(90,50,110,.6)', 6, 80, N);
      for (let i = 0; i < 6; i++) vesselX(g, R(0, N), R(150, N - 20), R(4, 8));
      // hair follicle and sweat gland coil
      const fx = R(60, N - 60); g.fillStyle = '#c98a72'; g.beginPath(); g.moveTo(fx - 9, 20); g.bezierCurveTo(fx - 12, 200, fx - 20, 330, fx - 16, 380); g.lineTo(fx + 16, 380); g.bezierCurveTo(fx + 20, 330, fx + 12, 200, fx + 9, 20); g.fill();
      g.fillStyle = '#4a2a20'; g.fillRect(fx - 3, 0, 6, 370); g.fillStyle = '#e8c4a0'; g.beginPath(); g.ellipse(fx, 385, 22, 16, 0, 0, TAU); g.fill();
      const sx = (fx + N / 2) % N; g.strokeStyle = '#d9a08a'; g.lineWidth = 6; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(sx + R(-18, 18), 420 + R(-14, 14), 9, 6, R(0, 3), 0, TAU); g.stroke(); }
      g.lineWidth = 2; g.strokeStyle = '#d9a08a'; g.beginPath(); g.moveTo(sx, 410); for (let y = 410; y > 20; y -= 12) g.lineTo(sx + Math.sin(y / 9) * 5, y); g.stroke();
      // living epidermis: packed keratinocytes, basal row darker
      for (let x = 0; x < N; x += 7) for (let y = 14; y < ridge(x); y += 7) {
        const deep = (y - 14) / (ridge(x) - 14), col = deep > .82 ? [150, 90, 80] : mixc([226, 170, 150], [200, 140, 125], deep);
        g.fillStyle = `rgb(${col.map(Math.round)})`; g.beginPath(); g.ellipse(x + R(-1, 1) + (y % 14 ? 3.5 : 0), y, 3.6, 3.1, 0, 0, TAU); g.fill();
        g.fillStyle = deep > .82 ? 'rgba(60,30,60,.8)' : 'rgba(110,60,90,.45)'; g.beginPath(); g.arc(x + (y % 14 ? 3.5 : 0), y, 1.2, 0, TAU); g.fill();
      }
      // melanin in the basal layer, papillary capillary loops
      g.fillStyle = 'rgba(90,50,30,.55)'; for (let x = 0; x < N; x += 3) if (rnd() < .5) g.fillRect(x, ridge(x) - 3, 2, 2);
      g.strokeStyle = 'rgba(170,25,35,.7)'; g.lineWidth = 1.6; for (let i = 0; i < 8; i++) { const x = (i + .5) * N / 8; g.beginPath(); g.moveTo(x - 4, ridge(x) + 26); g.quadraticCurveTo(x, ridge(x) - 6, x + 4, ridge(x) + 26); g.stroke(); }
      // stratum corneum flakes on top
      for (let y = 0; y < 14; y += 2.5) { g.strokeStyle = `rgba(${200 + y * 3},${150 + y * 3},${110 + y * 2},.9)`; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= N; x += 6) { const yy = y + Math.sin(x / 13 + y) * .8; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
      g.fillStyle = 'rgba(120,70,50,.85)'; g.fillRect(0, 0, N, 2.5);
    },
    // fat: polygonal adipocytes (one big droplet each), thin septa, nucleus squashed at the edge, capillaries in the septa
    fat(g) {
      const v = voronoi(110), cols = v.pts.map(() => [R(238, 248), R(198, 214), R(100, 130)]);
      pix(g, (x, y, k) => { const e = v.f2[k] - v.f1[k]; if (e < 2.2) return [214, 160, 120]; const c = cols[v.id[k]], sh = Math.min(1, v.f1[k] / (v.s * .7)); return mixc(c, [222, 170, 80], sh * .35); });
      g.fillStyle = 'rgba(80,50,110,.8)'; for (const p of v.pts) if (rnd() < .45) { const a = R(0, TAU); wrap((X, Y) => { g.beginPath(); g.ellipse(X + Math.cos(a) * v.s * .42, Y + Math.sin(a) * v.s * .42, 4, 1.8, a + 1.57, 0, TAU); g.fill(); }, p[0], p[1], v.s); }
      for (let i = 0; i < 4; i++) capillary(g, 1.4, 'rgba(165,30,40,.5)');
      g.fillStyle = 'rgba(255,255,240,.35)'; for (const p of v.pts) wrap((X, Y) => { g.beginPath(); g.ellipse(X - v.s * .15, Y - v.s * .18, v.s * .16, v.s * .08, -.5, 0, TAU); g.fill(); }, p[0], p[1], v.s);
      for (let i = 0; i < 3; i++) vesselX(g, R(0, N), R(0, N), R(5, 9));
    },
    // skeletal muscle, long section: fibers with cross-striations, nuclei at the edge, perimysium between fascicles
    muscle(g) {
      g.fillStyle = '#8f2430'; g.fillRect(0, 0, N, N);
      let y = 0; while (y < N) {
        const h = R(9, 15), fasc = rnd() < .12;
        const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#7a1c26'); gr.addColorStop(.3, '#b43a44'); gr.addColorStop(.7, '#a8323d'); gr.addColorStop(1, '#6e1820');
        g.fillStyle = gr; g.fillRect(0, y + .7, N, h - 1.4);
        g.strokeStyle = 'rgba(60,8,16,.45)'; g.lineWidth = 1; for (let x = R(0, 3); x < N; x += 3.2) { g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x + .4, y + h - 1); g.stroke(); }
        g.fillStyle = 'rgba(70,40,110,.85)'; for (let x = R(0, 40); x < N; x += R(30, 70)) { g.beginPath(); g.ellipse(x, y + (rnd() < .5 ? 2 : h - 2), 6, 1.6, 0, 0, TAU); g.fill(); }
        if (fasc) { g.fillStyle = 'rgba(240,215,205,.8)'; g.fillRect(0, y + h - 1, N, 3); y += 3; }
        y += h;
      }
      collagen(g, 'rgba(245,220,210,A)', 14, 1.2, 40, 1.2, .5);
      for (let i = 0; i < 3; i++) capillary(g, 1.6, 'rgba(90,5,15,.6)');
      mottle(g, '', 50, .08);
    },
    fascia(g) {
      g.fillStyle = '#e4e9ee'; g.fillRect(0, 0, N, N);
      collagen(g, 'rgba(180,192,204,A)', 260, 2.2, 18, 1.4, .7); collagen(g, 'rgba(255,255,255,A)', 120, 2.2, 18, 1, .6);
      flatNuclei(g, 90, 'rgba(90,70,130,.55)', 6); mottle(g, '', 30, .05);
    },
    tendon(g) {
      g.fillStyle = '#eceee8'; g.fillRect(0, 0, N, N);
      collagen(g, 'rgba(196,202,190,A)', 300, 3, 14, 1.5, .7); collagen(g, 'rgba(255,255,250,A)', 160, 3, 14, 1, .7);
      g.fillStyle = 'rgba(80,60,120,.6)'; for (let r = 0; r < 26; r++) { const y = R(0, N); for (let x = R(0, 30); x < N; x += R(18, 30)) { g.beginPath(); g.ellipse(x, y, 5, 1.3, 0, 0, TAU); g.fill(); } }
    },
    lig(g) {
      g.fillStyle = '#e6cb6a'; g.fillRect(0, 0, N, N);
      g.save(); g.translate(N / 2, N / 2); g.rotate(Math.PI / 2); g.translate(-N / 2, -N / 2);
      collagen(g, 'rgba(190,150,50,A)', 260, 2.5, 16, 1.6, .65); collagen(g, 'rgba(255,240,170,A)', 150, 2.5, 16, 1.1, .6); flatNuclei(g, 70, 'rgba(90,60,120,.5)', 5);
      g.restore();
    },
    // smooth muscle (bladder, gut): interlacing bundles in long and cross section with cigar nuclei
    detrusor(g) {
      g.fillStyle = '#b85a5c'; g.fillRect(0, 0, N, N);
      for (let i = 0; i < 46; i++) {
        const x = R(0, N), y = R(0, N), a = R(0, Math.PI), L = R(60, 140), w = R(14, 26);
        wrap((X, Y) => { g.save(); g.translate(X, Y); g.rotate(a);
          const gr = g.createLinearGradient(0, -w, 0, w); gr.addColorStop(0, 'rgba(150,60,66,.0)'); gr.addColorStop(.5, 'rgba(205,110,110,.85)'); gr.addColorStop(1, 'rgba(150,60,66,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, L / 2, w, 0, 0, TAU); g.fill();
          g.fillStyle = 'rgba(80,40,110,.7)'; for (let j = 0; j < 9; j++) { g.beginPath(); g.ellipse(R(-L / 3, L / 3), R(-w * .6, w * .6), 6, 1.3, 0, 0, TAU); g.fill(); }
          g.restore(); }, x, y, L);
      }
      g.fillStyle = 'rgba(245,215,205,.4)'; for (let i = 0; i < 30; i++) capillary(g, 1, 'rgba(240,210,200,.35)');
      for (let i = 0; i < 3; i++) vesselX(g, R(0, N), R(0, N), R(4, 7));
      g.fillStyle = '#efb7b0'; g.fillRect(0, N - 22, N, 22); g.fillStyle = 'rgba(160,90,120,.7)'; for (let x = 0; x < N; x += 6) { g.beginPath(); g.arc(x + 3, N - 11 + R(-3, 3), 2.4, 0, TAU); g.fill(); }
    },
    // cardiac muscle: branching fibers, central nuclei, intercalated discs
    myo(g) {
      g.fillStyle = '#a9545c'; g.fillRect(0, 0, N, N);
      let y = 0; while (y < N) { const h = R(12, 18);
        g.fillStyle = 'rgba(205,120,124,.9)'; g.beginPath(); for (let x = 0; x <= N; x += 16) g.lineTo(x, y + 1 + Math.sin(x / 50 + y) * 1.5); for (let x = N; x >= 0; x -= 16) g.lineTo(x, y + h - 1 + Math.sin(x / 47 + y * 2) * 1.5); g.fill();
        g.strokeStyle = 'rgba(110,30,40,.35)'; g.lineWidth = .9; for (let x = R(0, 3); x < N; x += 3) { g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x, y + h - 2); g.stroke(); }
        g.strokeStyle = 'rgba(70,10,20,.85)'; g.lineWidth = 2; for (let x = R(0, 60); x < N; x += R(50, 90)) { g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + 2, y + h * .5); g.lineTo(x - 1, y + h - 2); g.stroke(); }
        g.fillStyle = 'rgba(70,40,110,.85)'; for (let x = R(0, 40); x < N; x += R(45, 80)) { g.beginPath(); g.ellipse(x, y + h / 2, 5.5, 2.4, 0, 0, TAU); g.fill(); }
        if (rnd() < .4) { const x = R(0, N); g.fillStyle = 'rgba(205,120,124,.9)'; g.beginPath(); g.moveTo(x, y + h - 2); g.lineTo(x + 26, y + h + 10); g.lineTo(x + 38, y + h + 10); g.lineTo(x + 12, y + h - 2); g.fill(); }
        y += h; }
      for (let i = 0; i < 4; i++) capillary(g, 1.6, 'rgba(110,10,20,.55)');
    },
    // kidney cortex: glomeruli in Bowman's capsules among tubules cut across
    cortex(g) {
      const v = voronoi(160);
      pix(g, (x, y, k) => { const d = v.f1[k] / (v.s * .5), e = v.f2[k] - v.f1[k]; if (e < 1.8) return [170, 80, 70]; if (d < .32) return [240, 205, 195]; if (d < .38) return [110, 50, 60]; return mixc([168, 66, 58], [140, 50, 44], Math.min(1, d)); });
      g.fillStyle = 'rgba(80,40,100,.8)'; for (const p of v.pts) for (let j = 0; j < 7; j++) { const a = j / 7 * TAU; wrap((X, Y) => { g.beginPath(); g.arc(X + Math.cos(a) * v.s * .27, Y + Math.sin(a) * v.s * .27, 1.6, 0, TAU); g.fill(); }, p[0], p[1], v.s); }
      for (let i = 0; i < 12; i++) { const x = R(30, N - 30), y = R(30, N - 30); wrap((X, Y) => {
        g.fillStyle = '#f0d8d0'; g.beginPath(); g.arc(X, Y, 19, 0, TAU); g.fill(); g.fillStyle = '#9c3044'; for (let j = 0; j < 9; j++) { g.beginPath(); g.arc(X + R(-8, 8), Y + R(-8, 8), R(4, 6), 0, TAU); g.fill(); }
        g.fillStyle = 'rgba(70,30,90,.8)'; for (let j = 0; j < 14; j++) { g.beginPath(); g.arc(X + R(-11, 11), Y + R(-11, 11), 1.3, 0, TAU); g.fill(); } }, x, y, 22); }
    },
    // kidney medulla: straight collecting ducts and loops of Henle with vasa recta, converging to the papilla
    medulla(g) {
      g.fillStyle = '#a24c40'; g.fillRect(0, 0, N, N);
      for (let x = 0; x < N; x += 10) { const w = R(5, 8), col = rnd() < .3 ? 'rgba(120,20,30,.85)' : 'rgba(205,140,120,.9)';
        g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + R(-2, 2), N); g.stroke();
        g.strokeStyle = 'rgba(250,220,200,.7)'; g.lineWidth = w * .35; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, N); g.stroke(); }
      g.fillStyle = 'rgba(80,40,100,.6)'; for (let i = 0; i < 300; i++) { const x = Math.round(R(0, N) / 10) * 10 + 3, y = R(0, N); g.beginPath(); g.arc(x, y, 1.4, 0, TAU); g.fill(); }
    },
    periren(g) { MAKE.fat(g); g.fillStyle = 'rgba(232,238,242,.9)'; g.fillRect(0, 0, N, 10); g.fillRect(0, N - 10, N, 10); },
    // compact bone: osteons (Haversian canal, concentric lamellae, lacunae), cement lines; periosteum and endosteum at the edges
    bone(g) {
      g.fillStyle = '#ece2c9'; g.fillRect(0, 0, N, N);
      const v = voronoi(56);
      pix(g, (x, y, k) => { const e = v.f2[k] - v.f1[k], d = v.f1[k]; if (e < 1.5) return [196, 176, 140]; const ring = Math.sin(d * .75) * .5 + .5; if (d < 4.5) return [120, 50, 40]; if (d < 6) return [250, 244, 228]; return mixc([243, 233, 210], [205, 188, 152], ring * ring * .9); });
      g.fillStyle = 'rgba(90,70,50,.75)'; for (const p of v.pts) for (let j = 0; j < 22; j++) { const a = R(0, TAU), r = R(8, v.s * .55); wrap((X, Y) => { g.beginPath(); g.ellipse(X + Math.cos(a) * r, Y + Math.sin(a) * r, 2.4, 1, a + 1.57, 0, TAU); g.fill(); }, p[0], p[1], v.s); }
      g.fillStyle = 'rgba(244,236,214,.95)'; g.fillRect(0, 0, N, 18); g.fillStyle = 'rgba(214,150,120,.9)'; g.fillRect(0, 0, N, 6);
    },
    // cancellous bone: trabecular struts with red marrow and fat between
    cancel(g) {
      const v = voronoi(190);
      pix(g, (x, y, k) => { const e = v.f2[k] - v.f1[k]; if (e < 3.2) return [242, 232, 208]; if (e < 4.4) return [206, 186, 150]; return (v.id[k] * 7 % 5) < 2 ? [236, 206, 128] : mixc([172, 58, 52], [118, 30, 34], (v.f1[k] / v.s) * .9); });
      g.fillStyle = 'rgba(250,230,160,.85)'; for (let i = 0; i < 260; i++) { g.beginPath(); g.arc(R(0, N), R(0, N), R(2, 4.5), 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(90,40,90,.55)'; for (let i = 0; i < 1400; i++) { const x = R(0, N), y = R(0, N); g.fillRect(x, y, 1.6, 1.6); }
    },
    // prostate: branching glands with pale folded epithelium and corpora amylacea in a fibromuscular stroma
    prostate(g) {
      g.fillStyle = '#c3887a'; g.fillRect(0, 0, N, N); mottle(g, '', 40, .08);
      for (let i = 0; i < 22; i++) { const x = R(0, N), y = R(0, N), r = R(16, 34); wrap((X, Y) => {
        g.fillStyle = '#f2d8c6'; g.beginPath(); for (let j = 0; j <= 30; j++) { const a = j / 30 * TAU, k = 1 + Math.sin(a * 6 + i) * .18; j ? g.lineTo(X + Math.cos(a) * r * k, Y + Math.sin(a) * r * k * .8) : g.moveTo(X + Math.cos(a) * r * k, Y + Math.sin(a) * r * k * .8); } g.fill();
        g.strokeStyle = 'rgba(150,90,130,.8)'; g.lineWidth = 3; g.stroke(); if (rnd() < .4) { g.fillStyle = '#e8a080'; g.beginPath(); g.arc(X, Y, r * .25, 0, TAU); g.fill(); } }, x, y, r * 1.3); }
    },
    // corpus spongiosum / cavernosum: blood-filled sinusoids separated by trabeculae
    spongy(g) {
      const v = voronoi(130);
      pix(g, (x, y, k) => { const e = v.f2[k] - v.f1[k]; if (e < 3.5) return [214, 150, 150]; return mixc([120, 18, 30], [80, 8, 18], Math.min(1, v.f1[k] / v.s)); });
      g.fillStyle = 'rgba(200,40,50,.7)'; for (let i = 0; i < 400; i++) { g.beginPath(); g.ellipse(R(0, N), R(0, N), 2.6, 2, R(0, 3), 0, TAU); g.fill(); }
    },
    // grey matter: neurons (pyramidal bodies with apical dendrites), glial nuclei, neuropil, capillaries
    grey(g) {
      g.fillStyle = '#b48682'; g.fillRect(0, 0, N, N);
      g.fillStyle = 'rgba(140,90,96,.35)'; for (let i = 0; i < 5000; i++) g.fillRect(R(0, N), R(0, N), 1.4, 1.4);
      for (let i = 0; i < 70; i++) { const x = R(0, N), y = R(0, N), s = R(5, 9); wrap((X, Y) => {
        g.strokeStyle = 'rgba(110,60,80,.45)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X, Y - s); g.lineTo(X + R(-4, 4), Y - s - R(20, 45)); g.moveTo(X - s * .7, Y + s * .5); g.lineTo(X - s * 2.4, Y + s * 1.8); g.moveTo(X + s * .7, Y + s * .5); g.lineTo(X + s * 2.4, Y + s * 1.9); g.stroke();
        g.fillStyle = '#8e5c74'; g.beginPath(); g.moveTo(X, Y - s * 1.3); g.lineTo(X + s, Y + s * .7); g.lineTo(X - s, Y + s * .7); g.closePath(); g.fill();
        g.fillStyle = '#d7b6c0'; g.beginPath(); g.arc(X, Y + s * .1, s * .38, 0, TAU); g.fill(); g.fillStyle = '#4a2a5a'; g.beginPath(); g.arc(X, Y + s * .1, s * .14, 0, TAU); g.fill(); }, x, y, 50); }
      g.fillStyle = 'rgba(70,40,100,.7)'; for (let i = 0; i < 260; i++) { g.beginPath(); g.arc(R(0, N), R(0, N), R(1.5, 2.5), 0, TAU); g.fill(); }
      for (let i = 0; i < 5; i++) capillary(g, 1.6, 'rgba(160,30,40,.55)');
    },
    // white matter: bundles of myelinated axons with rows of oligodendrocyte nuclei
    white(g) {
      g.fillStyle = '#ece2d8'; g.fillRect(0, 0, N, N);
      g.save(); g.translate(N / 2, N / 2); g.rotate(Math.PI / 2); g.translate(-N / 2, -N / 2);
      collagen(g, 'rgba(210,195,180,A)', 340, 1.6, 40, 1.4, .7); collagen(g, 'rgba(255,255,250,A)', 160, 1.6, 40, 1.2, .8);
      g.fillStyle = 'rgba(80,60,120,.7)'; for (let r = 0; r < 20; r++) { const y = R(0, N); for (let x = R(0, 20); x < N; x += R(10, 18)) { g.beginPath(); g.arc(x, y + R(-1, 1), 2.2, 0, TAU); g.fill(); } }
      g.restore(); for (let i = 0; i < 3; i++) capillary(g, 1.4, 'rgba(170,40,50,.45)');
    },
    csf(g) {
      const gr = g.createLinearGradient(0, 0, 0, N); gr.addColorStop(0, '#a8dcf2'); gr.addColorStop(1, '#86c4e4'); g.fillStyle = gr; g.fillRect(0, 0, N, N);
      g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = R(0, N), y = R(0, N); g.beginPath(); g.ellipse(x, y, R(20, 50), R(6, 14), R(0, 3), 0, TAU); g.stroke(); }
      for (let i = 0; i < 12; i++) { const x = R(0, N), y = R(0, N); g.fillStyle = 'rgba(240,236,250,.8)'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.fillStyle = 'rgba(90,70,140,.8)'; g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); }
    },
    // mucosa: surface epithelium with crypts/glands and goblet cells over lamina propria
    mucosa(g) {
      g.fillStyle = '#d98894'; g.fillRect(0, 0, N, N); mottle(g, '', 40, .08);
      for (let i = 0; i < 26; i++) { const x = (i + .5) * N / 26 + R(-4, 4);
        g.fillStyle = '#f3c8cc'; g.beginPath(); g.ellipse(x, 140, 7, 140, 0, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.75)'; for (let y = 20; y < 270; y += 18) { g.beginPath(); g.ellipse(x + (y % 36 ? -3 : 3), y, 2.4, 4, 0, 0, TAU); g.fill(); }
        g.fillStyle = 'rgba(100,50,110,.85)'; for (let y = 10; y < 275; y += 7) { g.beginPath(); g.arc(x + (y % 14 ? -5 : 5), y, 1.5, 0, TAU); g.fill(); }
        g.fillStyle = '#8f2f40'; g.beginPath(); g.ellipse(x, 140, 1.6, 120, 0, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(80,40,100,.5)'; for (let i = 0; i < 400; i++) g.fillRect(R(0, N), R(280, N), 2, 2);
      for (let i = 0; i < 4; i++) vesselX(g, R(0, N), R(320, N - 20), R(5, 8));
      g.fillStyle = 'rgba(180,90,100,.9)'; g.fillRect(0, 300, N, 8);
    },
    derm(g) {
      g.fillStyle = '#e4b29c'; g.fillRect(0, 0, N, N);
      collagen(g, 'rgba(190,120,100,A)', 240, 4, 34, 2.2, .45); collagen(g, 'rgba(250,215,200,A)', 140, 3, 26, 1.2, .5);
      flatNuclei(g, 80, 'rgba(90,50,110,.6)', 6); for (let i = 0; i < 7; i++) vesselX(g, R(0, N), R(0, N), R(3, 7)); for (let i = 0; i < 3; i++) capillary(g);
    },
    peri(g) {
      g.fillStyle = '#f2d8d2'; g.fillRect(0, 0, N, N);
      collagen(g, 'rgba(220,180,170,A)', 120, 3, 30, 1.2, .5); flatNuclei(g, 60, 'rgba(90,60,120,.5)', 7); for (let i = 0; i < 3; i++) capillary(g, 1.2, 'rgba(180,40,50,.4)');
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, 0, N, 4); g.fillStyle = 'rgba(110,70,130,.7)'; for (let x = 0; x < N; x += 14) { g.beginPath(); g.ellipse(x, 3, 5, 1.4, 0, 0, TAU); g.fill(); }
    },
  };
  const ALIAS = {};
  function tex(kind) {
    if (CACHE[kind]) return CACHE[kind];
    const f = MAKE[ALIAS[kind] || kind]; if (!f) return null;
    const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', {willReadFrequently: true});
    seed = 7 + [...kind].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 0) % 100000;
    try { f(g); } catch (e) { console.warn('animlook tex', kind, e); return null; }
    if (!/csf/.test(kind)) mottle(g, '', 26, .06, 40, 110);
    return CACHE[kind] = c;
  }

  // ---------------------------------------------------------------- 3D helpers (three.js passed in)
  // soft studio light for reflections: wet tissue gets highlights, metal looks like metal
  const ENV = new WeakMap();
  function env3(THREE, renderer) {
    if (ENV.has(renderer)) return ENV.get(renderer);
    const sc = new THREE.Scene(), geo = new THREE.SphereGeometry(10, 32, 16), col = [];
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, v = y > 0 ? .25 + .45 * y : .25 + .2 * y; col.push(v * 1.0, v * .97, v * .93); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    sc.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide})));
    for (const [x, y, z, w, h, k] of [[4, 7, 6, 6, 3, 3.2], [-7, 3, 4, 3, 5, 1.4], [0, -6, -6, 8, 2, .5]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(k, k * .98, k * .95), side: THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); }
    const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(sc, .02).texture; pm.dispose(); ENV.set(renderer, t); return t;
  }
  // blood cells: biconcave red cell (lathe), knobbly white cell, small platelet disc
  let B3 = null;
  function blood3(THREE) {
    if (B3) return B3;
    const prof = []; for (let i = 0; i <= 14; i++) { const u = i / 14, r = u * .15, x = u, th = .5 * Math.sqrt(Math.max(0, 1 - x * x)) * (.16 + 2.0 * x * x - 1.12 * x ** 4) * .16; prof.push(new THREE.Vector2(r, th)); }
    for (let i = 14; i >= 0; i--) { const v = prof[i]; prof.push(new THREE.Vector2(v.x, -v.y)); }
    const rbc = new THREE.LatheGeometry(prof.map(v => new THREE.Vector2(Math.max(.0005, v.x), v.y)), 22); rbc.computeVertexNormals();
    const wbc = new THREE.IcosahedronGeometry(.2, 3); const wp = wbc.attributes.position;
    for (let i = 0; i < wp.count; i++) { const x = wp.getX(i), y = wp.getY(i), z = wp.getZ(i), k = 1 + .09 * Math.sin(x * 60) * Math.sin(y * 55) * Math.sin(z * 50); wp.setXYZ(i, x * k, y * k, z * k); } wbc.computeVertexNormals();
    const plt = new THREE.SphereGeometry(.045, 10, 6); plt.scale(1, .45, 1);
    B3 = {rbc, wbc, plt,
      mRbc: c => new THREE.MeshPhysicalMaterial({color: c ?? 0xb0141e, roughness: .38, clearcoat: .55, clearcoatRoughness: .3, sheen: .6, sheenColor: new THREE.Color(0xff6060)}),
      mWbc: new THREE.MeshPhysicalMaterial({color: 0xf2eef8, roughness: .6, transmission: 0, sheen: .4, sheenColor: new THREE.Color(0xd8c8ff)}),
      mPlt: new THREE.MeshStandardMaterial({color: 0xe8c46a, roughness: .5})};
    return B3;
  }
  // animated cross-section of blood flowing through a cut vessel (cells drifting, tumbling and passing through the plane)
  const BC = {};
  function bloodCanvas(venous) {
    const k = venous ? 'v' : 'a'; if (BC[k]) return BC[k];
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    let sd = venous ? 5 : 3; const rr = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    const cells = Array.from({length: 64}, (_, i) => ({x: rr() * S, y: rr() * S, a: rr() * TAU, s: .7 + rr() * .5, ph: rr() * TAU, sp: .5 + rr(), w: i < 2 ? 'w' : i < 8 ? 'p' : 'r'}));
    const base = venous ? ['#4a0c1c', '#6a1424'] : ['#7a0a12', '#a01620'], cell = venous ? '#8a1c2c' : '#c41e28';
    let last = -1;
    const draw = t => {
      if (t - last < .045) return false; last = t;
      const gr = g.createRadialGradient(S / 2, S / 2, 10, S / 2, S / 2, S * .7); gr.addColorStop(0, base[1]); gr.addColorStop(1, base[0]); g.fillStyle = gr; g.fillRect(0, 0, S, S);
      for (const q of cells) {
        const z = Math.sin(t * q.sp + q.ph), al = .45 + .55 * (z * .5 + .5), x = (q.x + Math.sin(t * .6 + q.ph) * 8 + t * 10 * q.sp) % (S + 30) - 15, y = (q.y + Math.cos(t * .5 + q.ph) * 8) % S;
        g.save(); g.translate(x, y); g.rotate(q.a + t * .4 * q.sp); g.globalAlpha = al;
        if (q.w === 'w') { g.fillStyle = '#efe8f4'; g.beginPath(); g.arc(0, 0, 17 * q.s, 0, TAU); g.fill(); g.fillStyle = '#6a4aa0'; for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(-5 + j * 5, Math.sin(j * 2) * 4, 4.5, 0, TAU); g.fill(); } }
        else if (q.w === 'p') { g.fillStyle = '#e8c46a'; g.beginPath(); g.ellipse(0, 0, 4, 2.4, 0, 0, TAU); g.fill(); }
        else { const sq = .45 + .55 * Math.abs(Math.cos(t * .7 * q.sp + q.ph)); g.scale(1, sq); const r = 11 * q.s, rg = g.createRadialGradient(0, 0, r * .1, 0, 0, r);
          rg.addColorStop(0, venous ? '#5e1020' : '#8a1018'); rg.addColorStop(.5, cell); rg.addColorStop(.85, venous ? '#a0303c' : '#e0404a'); rg.addColorStop(1, venous ? '#4a0c18' : '#6a0a10');
          g.fillStyle = rg; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); }
        g.restore();
      }
      g.globalAlpha = 1; return true;
    };
    draw(0); return BC[k] = {canvas: c, draw};
  }
  // device best views in the main 3D models: while a device is framed, its parts get real materials
  // (polished steel for needles, wires, stents and leads; glossy translucent polyurethane or silicone for tubes,
  // catheters and balloons, with a clear-coat sheen) and come back unchanged on exit or when Simple is chosen.
  // A part is a device part when it (or a parent) has userData.dev or userData.cat === 'dev'.
  const METAL = /needle|wire|stent|lead|electrode|clip|coil|trocar|screw|pin|plate|rod|spring|staple|probe tip|blade|stylet|introducer/i;
  function isDev(o) { for (let p = o; p; p = p.parent) { const u = p.userData || {}; if (u.dev != null || u.cat === 'dev') return true; } return false; }
  function devName(o) { for (let p = o; p; p = p.parent) { const u = p.userData || {}; const n = u.name || u.info?.n || (typeof u.dev === 'string' ? u.dev : '') || p.name; if (n) return String(n); } return ''; }
  function devReal() {
    let saved = null, scene = null, THREE = null, off = null;
    const apply = () => {
      restore(true); if (!real || !scene) return; saved = new Map();
      scene.traverse(o => {
        if (!o.isMesh || !o.material || Array.isArray(o.material) || !isDev(o)) return;
        const m = o.material;
        // blood flow beads become real red cells (biconcave discs) that tumble as they travel
        if (m.isMeshBasicMaterial && o.geometry?.type === 'SphereGeometry' && m.color && m.color.r > .45 && m.color.g < .3 && m.color.b < .35) {
          const r = o.geometry.parameters.radius || .1, B = blood3(THREE), n = B.mRbc(m.color.getHex()); n.transparent = m.transparent; n.opacity = m.opacity; n.depthTest = m.depthTest; n.depthWrite = m.depthWrite;
          n.userData = {alOrig: m, alGeo: o.geometry, alObr: o.onBeforeRender}; const g = B.rbc.clone(); g.scale(r / .15 * 1.3, r / .15 * 1.3, r / .15 * 1.3);
          const ph = Math.random() * 6.28; o.onBeforeRender = function (...a) { const t = performance.now() / 1000; this.rotation.set(ph + t * 1.3, t * .7, ph); n.userData.alObr && n.userData.alObr.apply(this, a); };
          saved.set(o, m); o.geometry = g; o.material = n; return;
        }
        if (m.isMeshBasicMaterial || m.isShaderMaterial || m.isLineBasicMaterial || m.isPointsMaterial) return;   // glows, highlights and labels stay as they are
        const metal = METAL.test(devName(o)) || (m.metalness > .5);
        const n = new THREE.MeshPhysicalMaterial({color: m.color ? m.color.clone() : 0xffffff, map: m.map || null, transparent: m.transparent, opacity: m.opacity, side: m.side,
          depthTest: m.depthTest, depthWrite: m.depthWrite, emissive: m.emissive ? m.emissive.clone() : 0x000000, emissiveIntensity: m.emissiveIntensity ?? 1,
          metalness: metal ? 1 : 0, roughness: metal ? .16 : Math.min(m.roughness ?? .4, .26), clearcoat: metal ? .5 : 1, clearcoatRoughness: metal ? .12 : .08,
          sheen: metal ? 0 : .35, sheenColor: new THREE.Color(0xffffff), envMapIntensity: metal ? 1.4 : 1.1, specularIntensity: 1});
        if (metal && m.color) n.color.lerp(new THREE.Color(0xe8edf2), .5);
        if (!metal && m.transparent && m.opacity < 1) n.opacity = Math.max(.55, m.opacity * .9);   // frosted plastic shows what flows inside
        if (m.clippingPlanes) n.clippingPlanes = m.clippingPlanes;   // a part with its own shader hooks keeps its own material
        if (m.onBeforeCompile && String(m.onBeforeCompile) !== String(THREE.Material.prototype.onBeforeCompile)) { n.dispose(); return; }
        n.userData = {...m.userData, alOrig: m}; saved.set(o, m); o.material = n;
      });
    };
    function restore(keep) { if (saved) for (const [o, m] of saved) { const u = o.material?.userData; if (u?.alOrig === m) { if (u.alGeo) { o.geometry.dispose(); o.geometry = u.alGeo; o.onBeforeRender = u.alObr || THREE.Object3D.prototype.onBeforeRender; } o.material.dispose(); o.material = m; } } saved = null; if (!keep) { off && off(); off = null; } }
    return {
      start(sc, T) { scene = sc; THREE = T; apply(); if (!off) off = window.AnimLook.on(apply); },
      refresh: apply, stop() { restore(false); scene = null; }
    };
  }
  const VESSEL = /arter|vein|vena|aorta|cava|jugular|carotid|femoral|subclavian|iliac|brachial|radial a|ulnar a|basilic|cephalic|sinus|vessel|axillary|portal|splenic|renal a|renal v|saphenous|popliteal|epigastric|uterine a|ovarian v|plexus/i;

  window.AnimLook = {devReal, isDev, env3, blood3, bloodCanvas, VESSEL,real: () => real, set, toggle: () => set(!real), on: f => (fns.add(f), () => fns.delete(f)), button, tex, kinds: Object.keys(MAKE)};
})();
