import * as C from './core.js';
const {THREE, U, S} = C;
const stage = document.getElementById('stage');
C.on('error', m => { const e = document.getElementById('err'); e.style.display = 'block'; e.textContent = m; });
await C.init(stage, p => document.getElementById('lbar').style.width = (p * 100) + '%');
document.getElementById('load').remove();
const q = new URLSearchParams(location.search);
let t = 0, last = performance.now();
let lastR=0; const minGap = q.has('fps') ? 1000 / +q.get('fps') : 0;
function frame(now) { if (now - lastR < minGap) { requestAnimationFrame(frame); return; } lastR = now; const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!q.has('still')) t += dt;
  const b = q.has('b') ? +q.get('b') : (0.5 - 0.5 * Math.cos(t * 2 * Math.PI / 4)) * 0.5; U.uBr.value.set(b, b); U.uT.value = t;
  C.tick(dt); requestAnimationFrame(frame); }
window.__C = C;
if (q.get('view')) C.setView(q.get('view'), true);
requestAnimationFrame(frame);
