// Vascular copy of digestive/bodymap.js. Body map: a small skeleton outline in the corner of the 3D view with a frame showing what is on screen.
// Tap or drag on it to slide the view up and down (and across) the body without zooming out.
// Arrow keys do the same: Up and Down move along the body, Left and Right move across, + and - zoom.
import * as C from './core.js?v=1032';
const {THREE} = C;
const $ = s => document.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
let box = null, svg, frame, W = 0, H = 0, X0 = 0, Y1 = 0, pad = 2;

function build() {
  const stage = $('#stage'); if (!stage || $('#bmap')) return true;
  const bones = C.S.parts.filter(p => p.c === 'bone' && p.geo);
  if (bones.length < 50) return false;
  const all = new THREE.Box3(); const rects = [];  // the digestive model's skeleton
  for (const p of bones) { if (!p.geo.boundingBox) p.geo.computeBoundingBox(); const b = p.geo.boundingBox; all.union(b); rects.push(b); }
  X0 = all.min.x - pad; Y1 = all.max.y + pad; W = all.max.x - all.min.x + 2 * pad; H = all.max.y - all.min.y + 2 * pad;
  const st = document.createElement('style');
  st.textContent = `#bmap{position:absolute;right:10px;bottom:58px;z-index:3;width:58px;height:${Math.round(58 * H / W)}px;max-height:44%;aspect-ratio:${W}/${H};background:rgba(10,15,21,.72);border:1px solid #2b3a48;border-radius:10px;padding:5px 4px;touch-action:none;cursor:pointer;box-sizing:content-box}
#bmap svg{display:block;width:100%;height:100%}#bmap:hover{border-color:#1fb6d6}
#bmap .bmlbl{position:absolute;left:auto;right:0;top:-16px;text-align:right;white-space:nowrap;margin:0;font:600 11px/1 system-ui,sans-serif;color:#9fb3c2;text-shadow:0 1px 2px #000;pointer-events:none}
#bmap .ud{position:absolute;left:-30px;width:26px;height:26px;border-radius:7px;border:1px solid #2b3a48;background:rgba(10,15,21,.85);color:#e6eef4;font-size:13px;cursor:pointer;padding:0}#bmap .ud.u{top:0}#bmap .ud.d{bottom:0}
@media(max-width:700px){#bmap{width:44px;right:8px;bottom:52px}#bmap.all{display:none}}
body.pcol #bmap{right:10px}`;
  document.head.appendChild(st);
  box = document.createElement('div'); box.id = 'bmap'; box.title = 'Body map: tap or drag to move up and down the body (arrow keys work too)';
  box.setAttribute('role', 'slider'); box.setAttribute('aria-label', 'Move the view up and down the body'); box.tabIndex = 0;
  svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  const g = document.createElementNS(NS, 'g'); g.setAttribute('fill', '#cfd8e0'); g.setAttribute('fill-opacity', '0.55');
  for (const b of rects) { const r = document.createElementNS(NS, 'rect'); r.setAttribute('x', b.min.x - X0); r.setAttribute('y', Y1 - b.max.y); r.setAttribute('width', Math.max(0.6, b.max.x - b.min.x)); r.setAttribute('height', Math.max(0.6, b.max.y - b.min.y)); r.setAttribute('rx', 0.8); g.appendChild(r); }
  svg.appendChild(g);
  frame = document.createElementNS(NS, 'rect'); frame.setAttribute('fill', 'rgba(31,182,214,.18)'); frame.setAttribute('stroke', '#1fb6d6'); frame.setAttribute('stroke-width', W / 40); frame.setAttribute('rx', 2);
  svg.appendChild(frame); box.appendChild(svg);
  const l = document.createElement('div'); l.className = 'bmlbl'; l.textContent = 'Body map'; box.appendChild(l);
  for (const [cls, dy, t] of [['u', 0.25, '▲'], ['d', -0.25, '▼']]) { const b = document.createElement('button'); b.className = 'ud ' + cls; b.textContent = t; b.setAttribute('aria-label', dy > 0 ? 'Move up the body' : 'Move down the body');
    b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); nudge(0, dy); }); box.appendChild(b); }
  stage.appendChild(box);
  // dragging on the map moves the view; the frame follows the camera
  let drag = false;
  const toWorld = e => { const r = svg.getBoundingClientRect(), s = Math.min(r.width / W, r.height / H), ox = r.left + (r.width - W * s) / 2, oy = r.top + (r.height - H * s) / 2;
    return {x:X0 + (e.clientX - ox) / s, y:Y1 - (e.clientY - oy) / s}; };
  box.addEventListener('pointerdown', e => { if (e.target.closest('.ud')) return; drag = true; box.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); go(toWorld(e)); });
  box.addEventListener('pointermove', e => { if (drag) go(toWorld(e)); });
  box.addEventListener('pointerup', () => drag = false); box.addEventListener('pointercancel', () => drag = false);
  box.addEventListener('wheel', e => { e.preventDefault(); nudge(0, -Math.sign(e.deltaY) * 0.12); }, {passive:false});
  box.addEventListener('dblclick', e => e.stopPropagation());
  C.get().controls.addEventListener('change', () => { if (!upd) upd = requestAnimationFrame(update); });
  update();
  return true;
}
let upd = 0;
// what the camera sees, in the body map's front-view coordinates
function view() {
  const {camera, controls} = C.get(), t = controls.target, d = camera.position.distanceTo(t);
  const hh = d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), hw = hh * camera.aspect;
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  return {t, hh, hw, side:Math.abs(right.x) < 0.5, flip:right.x < 0};
}
function update() {
  upd = 0; if (!frame) return;
  const v = view();
  const y0 = Math.max(0, Y1 - v.t.y - v.hh), y1 = Math.min(H, Y1 - v.t.y + v.hh);
  let x0 = 0, x1 = W;
  if (!v.side) { x0 = Math.max(0, v.t.x - v.hw - X0); x1 = Math.min(W, v.t.x + v.hw - X0); }
  box.classList.toggle('all', y1 - y0 > H * 0.93);      // a phone shows the map only once the view is closer than the whole body
  frame.setAttribute('x', x0); frame.setAttribute('width', Math.max(0, x1 - x0)); frame.setAttribute('y', y0); frame.setAttribute('height', Math.max(0, y1 - y0));
  box.setAttribute('aria-valuenow', Math.round(100 * (Y1 - v.t.y) / H)); box.setAttribute('aria-valuemin', 0); box.setAttribute('aria-valuemax', 100);
}
// slide the camera and its target together, so the angle and zoom stay the same
function shift(dx, dy) {
  if (C.setAimY) C.setAimY(C.aimY());   // stop any camera flight so the slide is not undone
  const {camera, controls} = C.get(); const d = new THREE.Vector3(dx, dy, 0);
  controls.target.add(d); camera.position.add(d); controls.update(); C.redraw?.();
}
function go(p) { const v = view(), t = v.t; const ny = Math.max(Y1 - H, Math.min(Y1, p.y)); shift(v.side ? 0 : p.x - t.x, ny - t.y); }
// move by a fraction of the visible height (fy) or width (fx)
function nudge(fx, fy) { const v = view(); shift(v.side ? 0 : (v.flip ? -1 : 1) * fx * 2 * v.hw, fy * 2 * v.hh); }
function zoom(k) { const {camera, controls} = C.get(); const o = camera.position.clone().sub(controls.target); const n = Math.max(controls.minDistance, Math.min(controls.maxDistance, o.length() * k)); camera.position.copy(controls.target).add(o.setLength(n)); controls.update(); C.redraw?.(); }
export {nudge, zoom};

addEventListener('keydown', e => {
  if (!overStage && !e.target.closest?.('#stage')) return;
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.target.isContentEditable) return;
  if (document.querySelector('.pane.on .qopt, #p-quiz.on') && /^[1-4a-dA-D]$/.test(e.key)) return;
  const k = e.key, m = {ArrowUp:[0, 0.15], ArrowDown:[0, -0.15], ArrowLeft:[-0.15, 0], ArrowRight:[0.15, 0]}[k];
  if (m) { e.preventDefault(); nudge(m[0], m[1]); }
  else if (k === '+' || k === '=') { e.preventDefault(); zoom(0.8); }
  else if (k === '-' || k === '_') { e.preventDefault(); zoom(1.25); }
});
let overStage = false;
(function hook() { const st = $('#stage'); if (!st) return setTimeout(hook, 500); st.addEventListener('pointerenter', () => overStage = true); st.addEventListener('pointerleave', () => overStage = false); })();
(function wait() { if (!build()) setTimeout(wait, 500); })();
