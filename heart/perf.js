// Sharpness of the 3D view (shared by every simulator; copy of tools/perf.js).
// The view is drawn at the screen's full sharpness (up to 2 pixels per CSS pixel, the same as before 2026-12-05).
// While a finger or mouse is moving the model and the device falls under ~30 fps, the drawing is made a little softer (never
// below 75% of full, never below 1); a moment after the model is let go it is sharp again, so still pictures, CT and slice
// views are always drawn at full quality.
// Where real3d.js draws the picture it does this itself, from picture to picture and without a new canvas (its section 14):
// then this file only looks after the size of the window. Everywhere else the size of the canvas changes right before the
// next picture is drawn: at any other moment the view would be empty until then (a black flash, seen until 2026-12-29).
// Big tablets keep a safety cap of ~5 megapixels (a 2x iPad Pro canvas can run Safari out of memory).
// Software graphics (no GPU) draws at 1. tune(renderer, onChange): onChange is called when a new sharpness is due,
// for views that only redraw on demand.
export function tune(renderer, onChange) {
  if (!renderer || renderer.__tuned) return; renderer.__tuned = true;
  const dpr = window.devicePixelRatio || 1, coarse = matchMedia('(pointer: coarse)').matches;
  let soft = false;
  try { const gl = renderer.getContext(), ri = gl.getExtension('WEBGL_debug_renderer_info');
    soft = /swiftshader|llvmpipe|software|basic render/i.test(ri ? gl.getParameter(ri.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); } catch (e) {}
  const full = () => {
    const area = Math.max(1, innerWidth * innerHeight), cap = coarse ? Math.sqrt(5e6 / area) : 9;
    return Math.max(1, Math.min(dpr, 2, soft ? 1 : 9, cap));
  };
  let max = full(), pr = max, due = 0;
  const draw = renderer.render;
  renderer.render = function () {
    if (due && !renderer.getRenderTarget()) { const v = due; due = 0; if (Math.abs(v - renderer.getPixelRatio()) >= 0.01) renderer.setPixelRatio(v); }
    return draw.apply(this, arguments);
  };
  const set = v => { due = v; if (onChange && Math.abs(v - renderer.getPixelRatio()) >= 0.01) try { onChange(v); } catch (e) {} };
  const own = () => renderer.__r3dPace && performance.now() - renderer.__r3dPace < 1500;      // real3d.js looks after it
  set(pr);
  addEventListener('resize', () => { max = full(); if (!moving || own()) { pr = max; set(pr); } });
  // interaction tracking: lower only while the model is being moved
  const el = renderer.domElement; let moving = false, idleT = 0;
  const start = () => { moving = true; clearTimeout(idleT); };
  const stop = () => { clearTimeout(idleT); idleT = setTimeout(() => { moving = false; acc = n = 0; if (pr !== max) { pr = max; set(pr); } }, 500); };
  el.addEventListener('pointerdown', start, {passive: true});
  addEventListener('pointerup', stop, {passive: true}); addEventListener('pointercancel', stop, {passive: true});
  el.addEventListener('wheel', () => { start(); stop(); }, {passive: true});
  const min = Math.max(1, max * 0.75);
  let last = 0, n = 0, acc = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (document.hidden || !moving || own()) { last = 0; return; }
    if (last) { const dt = t - last; if (dt < 1000) { acc += dt; n++; } }
    last = t;
    if (acc < 800) return;
    const fps = n * 1000 / acc; acc = n = 0;
    if (fps < 30 && pr > min) { pr = Math.max(min, pr * 0.85); set(pr); }
  }
  requestAnimationFrame(frame);
  window.__perf = { get pr() { return pr; }, get max() { return max; }, min, soft };
}
