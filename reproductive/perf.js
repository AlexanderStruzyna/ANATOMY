// Adaptive sharpness for the 3D view (shared by every simulator; copy of tools/perf.js).
// Phones and tablets draw at most 1.5 pixels per CSS pixel (2 on computers), and at most ~2.5 (touch) / 4 megapixels. While the page runs, the frame rate is watched:
// below ~40 fps the drawing resolution steps down (to 0.6 at the lowest), above ~55 fps it steps back up.
// Software graphics (no GPU) starts at 1. Nothing else about the scene changes.
export function tune(renderer) {
  if (!renderer || renderer.__tuned) return; renderer.__tuned = true;
  const dpr = window.devicePixelRatio || 1, coarse = matchMedia('(pointer: coarse)').matches;
  let soft = false;
  try { const gl = renderer.getContext(), ri = gl.getExtension('WEBGL_debug_renderer_info');
    soft = /swiftshader|llvmpipe|software|basic render/i.test(ri ? gl.getParameter(ri.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); } catch (e) {}
  // also cap the total drawing size (tablets have big screens and little memory: a 2x iPad canvas with antialiasing
  // can take hundreds of MB of graphics memory and make Safari reload the page)
  const area = Math.max(1, innerWidth * innerHeight), cap = Math.sqrt((coarse ? 2.5e6 : 4e6) / area);
  const max = Math.max(0.75, Math.min(dpr, coarse ? 1.5 : 2, soft ? 1 : 9, cap)), min = Math.min(0.6, max);
  let pr = max; renderer.setPixelRatio(pr);
  let last = 0, n = 0, acc = 0, good = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (document.hidden) { last = 0; return; }
    if (last) { const dt = t - last; if (dt < 2000) { acc += dt; n++; } }
    last = t;
    if (acc < 1500) return;
    const fps = n * 1000 / acc; acc = n = 0;
    if (fps < 40 && pr > min) { pr = Math.max(min, pr * 0.8); renderer.setPixelRatio(pr); good = 0; }
    else if (fps > 55 && pr < max) { if (++good >= 2) { pr = Math.min(max, pr * 1.2); renderer.setPixelRatio(pr); good = 0; } }
    else good = 0;
  }
  requestAnimationFrame(frame);
  window.__perf = { get pr() { return pr; }, max, min, soft };
}
