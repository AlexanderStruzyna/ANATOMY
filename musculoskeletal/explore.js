// Explore tools on the 3D view: layer switches, pull apart, isolate the injured area, full window.
import * as C from './core.js?v=1223';
import * as FX from './fx.js?v=1223';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const LAY = [['skin', 'Skin'], ['muscle', 'Muscles'], ['connective', 'Tendons'], ['cartilage', 'Cartilage'], ['bone', 'Bones'], ['lig', 'Ligaments'], ['nerve', 'Nerves'], ['artery', 'Arteries'], ['vein', 'Veins'], ['bursa', 'Bursae'], ['organ', 'Organs']];

const box = document.createElement('div'); box.id = 'tools';
box.innerHTML = `<div class="t-top"><button class="t-head" id="tHead" aria-expanded="true" title="Show or hide the menu">Explore</button><button class="t-hide" id="tHide" title="Hide the menu">Hide</button></div>
<div class="t-body">
  <div class="t-lbl">Layers</div>
  <div class="t-chips">${LAY.map(([k, n]) => `<button data-tl="${k}">${n}</button>`).join('')}</div>
  <label class="t-lbl" for="tEx">Pull apart <span id="tExV">off</span></label>
  <input type="range" id="tEx" min="0" max="100" value="0" aria-label="Pull the muscles and tendons away from the bones">
  <div class="t-lbl">Focus</div>
  <div class="t-chips"><button id="tIso">Injured area only</button><button id="tAll">Show everything</button></div>
  <div class="t-chips"><button id="tFull">Full window</button><button id="tReset">Reset body</button></div>
</div>`;
$('#stage').appendChild(box);

function syncLayers() { $$('[data-tl]').forEach(b => b.setAttribute('aria-pressed', !!C.S.layer[b.dataset.tl]?.on)); }
$$('[data-tl]').forEach(b => b.onclick = () => {
  const L = C.S.layer[b.dataset.tl]; L.on = !L.on; if (L.on && L.op < 0.15) L.op = 0.35;
  if (C.S.xray && b.dataset.tl !== 'bone') { C.setXray(false); $('#bX')?.setAttribute('aria-pressed', false); }
  C.applyLayers(); const cb = $('#ly-' + b.dataset.tl); if (cb) cb.checked = L.on; syncLayers();
});
const ex = $('#tEx');
ex.oninput = () => { const k = ex.value / 100; C.setExplode(k); $('#tExV').textContent = k ? Math.round(k * 100) + '%' : 'off'; syncLayers(); };

$('#tIso').onclick = () => {
  const c = FX.injuryCenter && FX.injuryCenter() || C.target(); if (!c) return;
  const R = /hand|wrist|foot|ankle|cspine|head/.test(window.MSK?.UI?.scn?.r || '') ? 10 : 16;
  C.isolate(C.S.parts.filter(p => p.box.distanceToPoint(c) < R).map(p => p.id));
  $('#chip').innerHTML = 'Showing only the <b>injured area</b>'; C.flyTo && C.flyTo(c, R * 3.2);
};
// reset: every layer back to its start, nothing hidden or pulled apart, no X-ray or cutaway, whole body from the front
function resetBody() {
  window.MSK?.UI?.plain?.();
  for (const l of C.LAYERS) C.S.layer[l.id] = {on:l.on, op:l.op};
  if (C.S.moveMode) { C.setMoveMode(false); $('#bMove')?.setAttribute('aria-pressed', false); }
  if (C.S.xray) C.setXray(false); if (C.S.clip.on) C.setClip(false);
  $('#bX')?.setAttribute('aria-pressed', false); $('#bCut')?.setAttribute('aria-pressed', false);
  ex.value = 0; ex.oninput(); window.MSK?.UI?.setZone?.(''); C.showAll(); C.pick && C.pick(null);
  C.applyLayers(); window.MSK?.UI?.renderLayers?.(); syncLayers();
  C.focus('whole', 'R', 'front');
  $('#chip').innerHTML = 'Body reset: all layers on, whole body from the front';
}
// hide the side panel so the 3D view gets the whole width (button in the view bar, tab on the right edge of the view)
const tab = document.createElement('button'); tab.id = 'pnlTab'; tab.title = 'Hide or bring back the side panel'; $('#stage').appendChild(tab);
function setPanel(hide) {
  document.body.classList.toggle('pcol', hide); try { localStorage.setItem('msk.pcol', hide ? '1' : '0'); } catch (e) {}
  tab.textContent = hide ? '‹ Show panel' : 'Hide panel ›';
  const b = $('#bPanel'); if (b) { b.textContent = hide ? 'Show panel' : 'Hide panel'; b.setAttribute('aria-pressed', hide); }
  requestAnimationFrame(() => { if (C.get().renderer) C.resizeNow(); });
}
const togglePanel = () => setPanel(!document.body.classList.contains('pcol'));
tab.onclick = togglePanel; if ($('#bPanel')) $('#bPanel').onclick = togglePanel;
let pc0 = false; try { pc0 = localStorage.getItem('msk.pcol') === '1'; } catch (e) {} setPanel(pc0);
const mv = $('#bMove'); if (mv) mv.onclick = () => { const on = !C.S.moveMode; C.setMoveMode(on); mv.setAttribute('aria-pressed', on);
  $('#chip').innerHTML = on ? '<b>Move mode:</b> drag to slide around the body. Tap Move again to turn.' : 'Drag to turn. Right-drag or two fingers to move. Double-tap a spot to zoom there.'; };
$('#tReset').onclick = resetBody; if ($('#bReset')) $('#bReset').onclick = resetBody;
(function ligsWhenReady() { if (C.get().fxGroup && C.S.meshes.length) { if (!FX.state?.scn) FX.addAllLigs(); } else setTimeout(ligsWhenReady, 300); })();
$('#tAll').onclick = () => { C.showAll(); ex.value = 0; ex.oninput(); window.MSK?.UI?.setZone?.(''); };

// full window: the 3D view fills the screen, with the views and the injury slider floating over it
const bar = document.createElement('div'); bar.id = 'fullbar';
function setFull(on) {
  const st = $('#stage'); st.classList.toggle('full', on); document.body.classList.toggle('isfull', on);
  const vb = $('#viewbar'), tl = $('.timeline'), ph = $('#phases');
  if (on) { st.appendChild(bar); bar.append(tl, ph, vb); vb.style.cssText = ''; }
  else { const col = $('.stagecol'); col.insertBefore(vb, $('#pickbar')); col.insertBefore(tl, $('#ckey')); col.insertBefore(ph, $('#ckey')); bar.remove(); }
  $('#tFull').textContent = on ? 'Exit full window' : 'Full window'; const bf = $('#bFull'); if (bf) bf.textContent = on ? 'Exit full window' : 'Full window';
  C.resizeNow();
}
const toggleFull = () => setFull(!$('#stage').classList.contains('full'));
$('#tFull').onclick = toggleFull; if ($('#bFull')) $('#bFull').onclick = toggleFull;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#stage').classList.contains('full')) setFull(false); });

// collapse; the panel always floats at the side of the 3D view (phones too), scrolls inside, and can be hidden, moved and resized
const setShut = on => { box.classList.toggle('shut', on); $('#tHead').setAttribute('aria-expanded', !on); fitH(); };
$('#tHead').onclick = () => setShut(!box.classList.contains('shut'));
$('#tHide').onclick = () => setShut(true);
// keep the whole panel inside the 3D view, so its list scrolls instead of running off the bottom
function fitH() { const st = $('#stage'); if (!st || box.dataset.rw) return; box.style.maxHeight = Math.max(120, st.clientHeight - box.offsetTop - 10) + 'px'; }
function place() {
  if (box.parentElement.id !== 'stage') $('#stage').appendChild(box);
  box.classList.remove('below'); fitH(); }
setInterval(fitH, 700);
window.addEventListener('resize', place); place();
if (window.innerWidth < 1500) box.classList.add('shut');   // start folded on laptops and phones: the injury needs the space (one tap on Explore opens it)
C.on && C.on('layers', syncLayers);
setInterval(syncLayers, 1500); syncLayers();
