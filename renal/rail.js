// Up-and-down travel rail on the right edge of the 3D view.
// Body level: jump between regions (adrenals to urethra) or hold ▲/▼ to glide. Other levels: ▲/▼ pan the view up or down.
import * as C from './core.js?v=380';
const {THREE, S} = C;
const STOPS = [
  {n:'Adrenals', s:'Adr', y:110.5, d:26, k:'adrR'},
  {n:'Kidneys', s:'Kid', y:105, d:32, k:'kidR'},
  {n:'Renal vessels', s:'Ves', y:104.5, d:22, k:'raL'},
  {n:'Upper ureters', s:'Ur↑', y:98, d:30, k:'ureR'},
  {n:'Pelvic brim', s:'Brim', y:91, d:30, k:'ciaR'},
  {n:'Bladder', s:'Bl', y:81, d:24, k:'bladder'},
  {n:'Prostate and urethra', s:'Ure', y:75, d:22, k:'urethra'}];
const LIM = {body:[64, 128]};
let hold = 0, el, stopsEl;
function lim() {
  if (LIM[S.level]) return LIM[S.level];
  const g = {kidney:S.hydroView ? C.G.kidneyH : C.G.kidney, bladder:C.G.bladder, lobule:C.G.lobule, nephron:C.G.nephron}[S.level];
  if (!g) return [-1e3, 1e3]; const b = new THREE.Box3().setFromObject(g); return b.isEmpty() ? [-1e3, 1e3] : [b.min.y, b.max.y];
}
export function pan(dy) {
  const {camera, controls} = C.get(); C.stopFly();
  const [lo, hi] = lim(); const ny = Math.min(hi, Math.max(lo, controls.target.y + dy)); const d = ny - controls.target.y;
  controls.target.y += d; camera.position.y += d; controls.update(); mark();
}
export function goRegion(i) {
  const st = STOPS[i]; if (!st) return;
  if (S.level !== 'body') C.setLevel('body', true);
  const {camera, controls} = C.get();
  const dir = camera.position.clone().sub(controls.target); if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1);
  dir.y = Math.max(-0.3, Math.min(0.4, dir.y / dir.length())) * Math.hypot(dir.x, dir.z); dir.normalize();
  let d = st.d * (camera.aspect < 0.8 ? 1.4 : 1);
  const m = C.findMesh(st.k); let x = 0, z = 6;
  if (m) { const b = new THREE.Box3().setFromObject(m); if (!b.isEmpty()) { z = b.getCenter(new THREE.Vector3()).z; } }
  const t = new THREE.Vector3(x, st.y, z); C.flyTo(t, t.clone().add(dir.multiplyScalar(d)));
  cur = i; mark(true);
}
let cur = -1;
function mark(fixed) {
  if (!stopsEl) return;
  if (!fixed) { const y = C.get().controls.target.y; let bi = -1, bd = 4; STOPS.forEach((s, i) => { const dd = Math.abs(s.y - y); if (dd < bd) { bd = dd; bi = i; } }); cur = bi; }
  [...stopsEl.children].forEach((b, i) => b.classList.toggle('on', i === cur));
}
export function initRail(stage) {
  el = document.createElement('div'); el.id = 'rail';
  el.innerHTML = `<button class="rb up" aria-label="Move up the body" title="Move up (hold, or Page Up)">▲</button><div class="rs"></div><button class="rb dn" aria-label="Move down the body" title="Move down (hold, or Page Down)">▼</button><button class="rb rt" aria-label="Show or hide the region list" title="Region list">⇕</button>`;
  stage.appendChild(el); stopsEl = el.querySelector('.rs');
  STOPS.forEach((s, i) => { const b = document.createElement('button'); b.className = 'rst'; b.innerHTML = `<span class="full">${s.n}</span><span class="sh">${s.s}</span>`; b.title = 'Go to ' + s.n; b.onclick = () => goRegion(i); stopsEl.appendChild(b); });
  const hdl = (btn, sgn) => {
    btn.addEventListener('pointerdown', e => { e.preventDefault(); hold = sgn; btn.setPointerCapture(e.pointerId); pan(sgn * step() * 0.6); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(ev, () => { hold = 0; });
  };
  hdl(el.querySelector('.up'), 1); hdl(el.querySelector('.dn'), -1);
  const compact = localStorage.getItem('renal.railList') === '0' || (innerWidth < 640 && localStorage.getItem('renal.railList') == null);
  el.classList.toggle('nolist', compact);
  el.querySelector('.rt').onclick = () => { const v = el.classList.toggle('nolist'); localStorage.setItem('renal.railList', v ? '0' : '1'); };
  // short window: tighten the list, then keep it clear of the Full view button at the bottom right
  const fitRail = () => {
    el.classList.remove('tight'); el.style.top = ''; const big = document.getElementById('bbig'), sr = stage.getBoundingClientRect();
    const lim = big && big.offsetParent ? big.getBoundingClientRect().top - 6 : sr.bottom - 6;
    const box = () => { const ks = [...el.children].filter(k => k.offsetParent !== null).map(k => k.getBoundingClientRect()); return ks.length ? {top: Math.min(...ks.map(k => k.top)), bottom: Math.max(...ks.map(k => k.bottom))} : el.getBoundingClientRect(); };
    if (box().bottom > lim) el.classList.add('tight');
    const r = box(); if (r.bottom > lim) el.style.top = `calc(50% - 18px - ${Math.ceil(Math.min(r.bottom - lim, Math.max(0, r.top - sr.top - 6)))}px)`;
  };
  if (window.ResizeObserver) new ResizeObserver(() => fitRail()).observe(stage); setTimeout(fitRail, 300);
  el.querySelector('.rt').addEventListener('click', () => setTimeout(fitRail, 30)); C.on('level', () => setTimeout(fitRail, 30));
  C.on('frame', dt => { if (hold) pan(hold * step() * Math.min(dt, 0.05) * 2.2); });
  C.on('level', l => { el.classList.toggle('body', l === 'body'); mark(); });
  el.classList.toggle('body', S.level === 'body');
  addEventListener('keydown', e => {
    if (e.target.closest('input,textarea,select,[contenteditable]')) return;
    if (e.key === 'PageUp' || (e.key === 'ArrowUp' && e.shiftKey)) { pan(step() * 1.5); e.preventDefault(); }
    if (e.key === 'PageDown' || (e.key === 'ArrowDown' && e.shiftKey)) { pan(-step() * 1.5); e.preventDefault(); }
  });
  let mt = 0; C.on('frame', dt => { if ((mt += dt) > 0.4) { mt = 0; if (!hold) mark(); } });
}
// how far one step moves: proportional to how far the camera is from what it looks at
function step() { const {camera, controls} = C.get(); return Math.max(0.05, camera.position.distanceTo(controls.target) * 0.12); }
