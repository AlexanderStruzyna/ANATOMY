// Move the floating boxes (part card, close-up, Explore panel) by pulling them.
// Mouse: drag any empty part of the box. Touch and mouse: drag the grip bar at the top. Double-click the grip to put the box back.
const BOXES = ['#pick', '#inset', '#tools'];
const $ = s => document.querySelector(s);
const floating = el => el && getComputedStyle(el).position === 'absolute' && el.offsetParent;
const SKIP = 'button,a,input,select,textarea,label,summary,[contenteditable],.x';

function grip(el) {
  if (el.firstElementChild?.classList.contains('dgrip')) return;
  const g = document.createElement('div'); g.className = 'dgrip'; g.title = 'Drag to move (double-click to put back)'; g.setAttribute('aria-hidden', 'true');
  g.ondblclick = () => reset(el); el.prepend(g);
}
function reset(el) { ['left', 'top', 'right', 'bottom'].forEach(k => el.style[k] = ''); delete el.dataset.moved; }
function place(el, x, y) {
  const par = el.offsetParent; if (!par) return;
  const W = par.clientWidth, H = par.clientHeight, w = Math.min(el.offsetWidth, W);
  el.style.left = Math.round(Math.max(0, Math.min(x, W - w))) + 'px';
  el.style.top = Math.round(Math.max(0, Math.min(y, H - 44))) + 'px';
}
function start(e, el) {
  if (e.button > 0 || !floating(el)) return;
  const onGrip = e.target.classList?.contains('dgrip');
  if (!onGrip && (e.pointerType !== 'mouse' || e.target.closest(SKIP))) return;
  const pr = el.offsetParent.getBoundingClientRect(), r = el.getBoundingClientRect();
  const ox = e.clientX - r.left, oy = e.clientY - r.top, sx = e.clientX, sy = e.clientY; let moved = false;
  const mv = ev => {
    if (ev.pointerId !== e.pointerId) return;
    if (!moved) { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return; moved = true; el.classList.add('dragging'); el.style.right = 'auto'; el.style.bottom = 'auto'; }
    ev.preventDefault(); place(el, ev.clientX - pr.left - ox, ev.clientY - pr.top - oy);
  };
  const up = ev => {
    if (ev.pointerId !== e.pointerId) return;
    removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    el.classList.remove('dragging');
    if (moved) { el.dataset.moved = 1; const stop = c => { c.stopPropagation(); c.preventDefault(); }; addEventListener('click', stop, true); setTimeout(() => removeEventListener('click', stop, true), 0); }
  };
  addEventListener('pointermove', mv, {passive: false}); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  if (onGrip) e.preventDefault();
}
function setup(el) {
  if (!el || el.dataset.drag) return; el.dataset.drag = 1;
  grip(el); new MutationObserver(() => grip(el)).observe(el, {childList: true});
  el.addEventListener('pointerdown', e => start(e, el));
}
function tidy() { BOXES.forEach(s => { const el = $(s); if (!el) return; if (!floating(el)) reset(el); else if (el.dataset.moved) place(el, el.offsetLeft, el.offsetTop); }); }
BOXES.forEach(s => setup($(s)));
addEventListener('resize', () => requestAnimationFrame(tidy));
new MutationObserver(() => requestAnimationFrame(tidy)).observe($('#stage'), {attributes: true, attributeFilter: ['class']});
