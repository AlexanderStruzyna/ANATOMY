// Resize the floating boxes (part card, close-up, Explore panel) by pulling the corner at the bottom right.
// The text and pictures scale to fill the new size: the largest zoom whose content still fits is chosen.
// Double-click (or double-tap) the corner to put the box back to its normal size.
const IDS = ['pick', 'inset', 'tools'];
const st = document.createElement('style');
st.textContent = `.drsz{position:absolute;right:0;bottom:0;width:24px;height:24px;cursor:nwse-resize;touch-action:none;z-index:6;border-radius:0 0 10px 0}
.drsz::before{content:"";position:absolute;right:4px;bottom:4px;width:10px;height:10px;border-right:2px solid #8fb3c4;border-bottom:2px solid #8fb3c4;opacity:.85}
.drsz::after{content:"";position:absolute;right:8px;bottom:8px;width:4px;height:4px;border-right:2px solid #8fb3c4;border-bottom:2px solid #8fb3c4;opacity:.85}
.drsz:hover::before,.drsz:hover::after{border-color:#d6eef8}[data-rw]{overflow:hidden!important}
#inset:not(.over)>.drsz,#tools.below>.drsz,#tools.shut>.drsz{display:none}`;
document.head.appendChild(st);
let busy = false;
const set = (el, k, v) => el.style.setProperty(k, v, 'important');

function fit(el) {
  const W = +el.dataset.rw, H = +el.dataset.rh; if (!W || !H) return;
  // the Explore menu keeps its text size and scrolls inside; only the box changes size
  if (el.id === 'tools') { busy = true; set(el, 'zoom', 1); set(el, 'width', W + 'px'); set(el, 'height', H + 'px'); set(el, 'max-height', 'none'); set(el, 'max-width', 'none'); setTimeout(() => busy = false, 0); return; }
  busy = true; set(el, 'max-width', 'none'); set(el, 'max-height', 'none'); set(el, 'overflow', 'hidden');
  const fits = z => { set(el, 'zoom', z); set(el, 'width', (W / z) + 'px'); set(el, 'height', 'auto'); return el.scrollHeight * z <= H + 1; };
  let lo = 0.5, hi = 2.6;
  if (!fits(lo)) hi = lo; else for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (fits(m)) lo = m; else hi = m; }
  const z = Math.min(lo, hi); set(el, 'zoom', z); set(el, 'width', (W / z) + 'px'); set(el, 'height', (H / z) + 'px');
  setTimeout(() => busy = false, 0);
}
function reset(el) { for (const k of ['zoom', 'width', 'height', 'max-width', 'max-height', 'overflow']) el.style.removeProperty(k); delete el.dataset.rw; delete el.dataset.rh; }
const floating = el => { const p = getComputedStyle(el).position; return (p === 'absolute' || p === 'fixed') && el.offsetParent && getComputedStyle(el).display !== 'none'; };

function bind(el) {
  if (el.__rsz) return; el.__rsz = 1;
  el.addEventListener('pointerdown', e => {
    if (!e.target.closest('.drsz') || e.button > 0) return; e.preventDefault(); e.stopPropagation();
    const r = el.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, par = el.offsetParent.getBoundingClientRect(); let raf = 0, last = null;
    // pin the top-left corner where it is, so the box grows to the right and down
    el.style.left = (r.left - par.left) + 'px'; el.style.top = (r.top - par.top) + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto';
    const mv = ev => { last = ev; ev.preventDefault(); if (raf) return; raf = requestAnimationFrame(() => { raf = 0;
      const W = Math.max(140, Math.min(par.right - r.left - 4, r.width + last.clientX - sx)), H = Math.max(80, Math.min(par.bottom - r.top - 4, r.height + last.clientY - sy));
      el.dataset.rw = Math.round(W); el.dataset.rh = Math.round(H); fit(el); }); };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    addEventListener('pointermove', mv, {passive:false}); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }, true);
  el.addEventListener('dblclick', e => { if (e.target.closest('.drsz')) reset(el); });
  let lt = 0; el.addEventListener('pointerup', e => { if (!e.target.closest('.drsz') || e.pointerType === 'mouse') return; const n = Date.now(); if (n - lt < 320) reset(el); lt = n; });
  // new content (another part, next close-up, injury slider): refit so it still fills the box
  new MutationObserver(() => { if (busy || !el.dataset.rw) return; clearTimeout(el.__rt); el.__rt = setTimeout(() => fit(el), 30); })
    .observe(el, {childList:true, subtree:true, characterData:true});
}
function scan() {
  for (const id of IDS) {
    const el = document.getElementById(id); if (!el) continue;
    if (!floating(el) || el.classList.contains('below') || el.classList.contains('shut') || (id === 'inset' && !el.classList.contains('over'))) { if (el.dataset.rw) reset(el); continue; }
    if (!el.querySelector(':scope > .drsz')) { busy = true; const c = document.createElement('div'); c.className = 'drsz'; c.title = 'Drag to resize (double-click to reset)'; c.setAttribute('aria-hidden', 'true'); el.appendChild(c); setTimeout(() => busy = false, 0); }
    bind(el);
  }
}
setInterval(scan, 400); scan();
