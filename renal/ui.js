// Page wiring for the kidney simulator: levels, views and tools, tap-anything info cards (movable, resizable),
// cases, the live lab strip and monitor, the labs and gas calculators, and the tabs. Treat, Dialysis and Exam review
// live in their own modules.
import {names} from '../names.js?v=2';
import * as C from './core.js?v=995';
import {woman, female, NAMES_F} from './woman.js?v=995';
window.__simC = C;   // shared bodyctl.js (travel bar, skin double-tap, vitals size) reads the camera through this
import {buildNephron, setNephState, N} from './nephron.js?v=995';
import {buildLobule, L as LOB} from './lobule.js?v=995';
import {initTravel, travelToPoint, stopTravel, goStop, drugList, drugCard, STOPS, T as TRV} from './travel.js?v=1191';
const travelIdx = () => TRV.idx || 0;
// which cell close-up and which travel stop belong to each nephron info key
const CELL_OF = {n_pct:'pct', n_pst:'pct', n_tdl:'tdl', n_tal_thin:'atl', n_tal:'tal', n_md:'md', n_dct:'dct', n_cnt:'pc', n_cd:'pc', n_glom:'glom', n_bc:'glom', n_crescent:'glom', n_aff:'jga', n_eff:'jga', n_jg:'jga', n_mes:'jga', l_glom:'glom', l_aff:'jga', l_cd:'pc', l_bell:'imcd', l_jux_tal:'tal', l_sup_tal:'tal', l_jux_pct:'pct', l_sup_pct:'pct', l_jux_dct:'dct', l_sup_dct:'dct', l_jux_thin:'tdl', l_sup_thin:'tdl', l_jux_pst:'pct', l_sup_pst:'pct'};
const STOP_OF = {n_art:'art', n_aff:'aff', n_jg:'aff', n_glom:'glom', n_bc:'glom', n_pct:'pct', n_pst:'pst', n_tdl:'tdl_o', n_tal_thin:'tal_thin', n_tal:'tal_m', n_md:'md', n_mes:'md', n_dct:'dct', n_cnt:'cnt', n_cd:'ccd'};
import {openCell, CELLS} from './cell.js?v=1191';
import {buildPins, KP} from './kpins.js?v=995';
import {P, reset, step, drawMonitor, EKG, NORMAL, derive} from './phys.js?v=1191';
import {CASES, GROUPS, caseById} from './cases.js?v=1191';
import {INFO, infoKey, cellSVG} from './info.js?v=1036';
import {IMG, imgFig} from './images.js?v=1191';
import {initRail} from './rail.js?v=995';
import {LABINFO} from './labinfo.js?v=1191';
import {initTreat} from './treat.js?v=1191';
import {initQuiz} from './quiz.js?v=1191';
import {initDial} from './dial.js?v=1191';
import {openDemo, DEMOS} from './devdemo.js?v=995';
import {openCut, hasCut} from './cutaway.js?v=1191';
import {initDevBest, devBest} from './devbest.js?v=1191';
import {initSteps, openSteps, closeSteps, TL} from './casestep.js?v=995';
import './casesmore.js?v=1191';
import './cases3.js?v=1191';
import './cases4.js?v=1191'; import './cases5.js?v=1191';
import './tl1.js?v=1036';
import './tl2.js?v=1191';
import './tl3.js?v=995';
import './tl4.js?v=1191';
const {S} = C;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const UI = {caseId:null, running:true, rate:6, labels:true, over:{tx:false, drug:false, horm:false}};
window.__sim = {C, P, UI, step, woman: on => { C.S.sexFixed = on ? 'F' : 'M'; woman(C, on); }, get loadCase() { return loadCase; }, get openSteps() { return openSteps; }, get caseById() { return caseById; }};
const stage = $('#stage');
addEventListener('error', e => { const b = $('#err'); b.style.display = 'block'; b.textContent = 'Error: ' + (e.message || e); });
addEventListener('unhandledrejection', e => { const b = $('#err'); b.style.display = 'block'; b.textContent = 'Load error: ' + (e.reason?.message || e.reason); });

// ---------------- start ----------------
C.init(stage);
reset({});
C.load(f => { $('#lbar').style.width = Math.round(f * 100) + '%'; }).then(() => {
  buildNephron(); buildLobule(); buildPins(); initTravel({popup, showInfo}); initRail(stage); initVitals(); $('#load').remove();
  buildLevels(); buildTools(); buildExplore(); buildCases(); buildLabsPane(); initDial(UI); initTreat(UI); initQuiz(); buildAbout();
  initDevBest({buildTools, labels:v => { if (v === undefined) return UI.labels; UI.labels = v; buildTools(); }, card:() => $('#popI')?.classList.contains('on') ? $('#popI') : null, demo:k => showDemo(k), cut:k => openCut(k, popup)});
  const q = new URLSearchParams(location.search);
  if (q.get('case')) loadCase(q.get('case'));
  if (q.get('level')) C.setLevel(q.get('level'), true);
  if (q.get('tab')) selTab(q.get('tab'));
  if (q.get('info')) showInfo(q.get('info'));
  window.__ready = true;
});

// ---------------- levels, views, tools ----------------
const LVL_ICON = {body:'🧍', kidney:'🫘', lobule:'🔺', nephron:'🔬', bladder:'💧'};
function buildLevels() {
  const bar = $('#lvbar'), tab = $('#lvtab');
  // the level buttons live in a menu that slides out from the left edge, so nothing but one small button covers the 3D view
  const slide = on => { bar.classList.toggle('open', on); tab.setAttribute('aria-expanded', on); };
  tab.onclick = () => slide(!bar.classList.contains('open'));
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#lvbar,#lvtab')) slide(false); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { slide(false); if (bar.contains(document.activeElement)) tab.focus(); } });
  bar.innerHTML = Object.entries(C.LEVELS).map(([k, n]) => `<button class="btn" data-l="${k}" aria-pressed="${k === S.level}">${LVL_ICON[k]} ${n}</button>`).join('');
  bar.onclick = e => { const b = e.target.closest('[data-l]'); if (b) { if (bar.classList.contains('open')) tab.focus(); slide(false); C.setLevel(b.dataset.l); } };
  // phones: the level buttons sit in their own row above the picture instead of on top of the 3D labels
  const mq = matchMedia('(max-width:640px)'), home = () => { const st = $('#stage'), full = document.body.classList.contains('full');
    if (mq.matches && !full) { if (bar.parentElement === st) { slide(false); st.before(bar); bar.classList.add('lvout'); bar.classList.remove('lvslide'); } }
    else if (bar.parentElement !== st) { st.insertBefore(bar, $('#clock')); bar.classList.remove('lvout'); bar.classList.add('lvslide'); }
    tab.hidden = bar.classList.contains('lvout'); };
  home(); mq.addEventListener ? mq.addEventListener('change', home) : mq.addListener(home);
  new MutationObserver(home).observe(document.body, {attributes: true, attributeFilter: ['class']});
}
C.on('focus', () => { if (S.level === 'body') buildTools(); });
C.on('level', l => {
  $$('#lvbar .btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  $('#lvtab').innerHTML = `☰ Views: ${LVL_ICON[l]} ${C.LEVELS[l]}`;
  const v = $('#views'); v.innerHTML = '<span class="lab">View</span>';
  C.VIEWS[l].forEach(w => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = w[0]; b.onclick = () => { stopTravel(); C.view(w); }; v.appendChild(b); });
  buildTools();
  key();
});
function tool(label, on, fn, title) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.setAttribute('aria-pressed', !!on); if (title) b.title = title; b.onclick = () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); fn(v); }; return b; }
function buildTools() {
  const t = $('#tools'); if (!t) return; t.innerHTML = '';
  t.appendChild(tool('❤ Vitals', !document.body.classList.contains('novit'), v => setVitals(v), 'Show or hide the monitor and the lab tiles under the 3D view'));
  t.appendChild(tool('Labels', UI.labels, v => { UI.labels = v; }));
  if (S.level === 'body') {
    t.appendChild(tool('🔍 Isolate', S.isoOn !== false, v => { S.isoOn = v; if (v) C.refocus(); else { S.lastFocus = S.focus?.src; C.setFocus(null, {outline:S.lastFocus?.[1]?.outline || []}); } }, 'Case views and "On its own" show the affected organs by themselves with a glowing outline; turn off to see everything'));
    t.appendChild(tool('Surroundings faint', S.isoMode === 'ghost', v => { S.isoMode = v ? 'ghost' : 'hide'; if (S.focus) C.setFocus(S.focus.src[0], {...S.focus.src[1], mode:S.isoMode}); }, 'When something is isolated, keep everything else as faint glass instead of hiding it'));
    if (S.focus) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Show everything'; b.onclick = () => { S.lastFocus = S.focus?.src; C.setFocus(null); buildTools(); }; t.appendChild(b); }
    t.appendChild(tool('Skin', S.layer.skin, v => C.setLayer('skin', v)));
    t.appendChild(tool('Fat and fascia', S.layer.fat, v => C.setLayer('fat', v)));
    t.appendChild(tool('Muscles', S.layer.muscle, v => C.setLayer('muscle', v)));
    t.appendChild(tool('Bowel and liver', S.layer.organ, v => C.setLayer('organ', v)));
    t.appendChild(tool('Bones', S.layer.bone, v => C.setLayer('bone', v)));
  }
  if (S.level === 'kidney') {
    t.appendChild(tool('Cut open', S.kidCut, v => { S.kidCut = v; C.applyLayers(); }));
    t.appendChild(tool('Vessels', S.kidVes, v => { S.kidVes = v; C.applyLayers(); }));
    t.appendChild(tool('Sinus fat', S.kidFat, v => { S.kidFat = v; C.applyLayers(); }));
    t.appendChild(tool('Hydronephrosis', S.hydroView, v => C.setHydro(v), 'Compare with a hydronephrotic kidney'));
  }
  if (S.level === 'nephron') {
    t.appendChild(tool('Transport', UI.over.tx, v => { UI.over.tx = v; }));
    t.appendChild(tool('Drug sites', UI.over.drug, v => { UI.over.drug = v; }));
    t.appendChild(tool('Hormones', UI.over.horm, v => { UI.over.horm = v; }));
    const cb = document.createElement('button'); cb.className = 'btn'; cb.textContent = '🔎 Cell close-ups'; cb.title = 'The deepest zoom: transporters, drugs and hormones in each cell'; cb.onclick = () => openCell(STOPS[Math.max(0, travelIdx())].cell || 'pct', popup); t.appendChild(cb);
  }
  if (S.level === 'lobule') {
    const b1 = document.createElement('button'); b1.className = 'btn'; b1.textContent = '🔬 Into one nephron'; b1.onclick = () => C.setLevel('nephron'); t.appendChild(b1);
    const b2 = document.createElement('button'); b2.className = 'btn'; b2.textContent = '🫘 Back to the kidney'; b2.onclick = () => C.setLevel('kidney'); t.appendChild(b2);
  }
  if (S.level === 'kidney') { const b3 = document.createElement('button'); b3.className = 'btn'; b3.textContent = '🔺 Zoom into a lobe'; b3.title = 'One pyramid with its cortex, vessels and two kinds of nephron'; b3.onclick = () => C.setLevel('lobule'); t.appendChild(b3); }
}
function key() {
  const k = $('#key');
  const rows = {body:[['#8e3328', 'Kidney'], ['#e8c6a8', 'Ureter'], ['#e5b9a0', 'Bladder'], ['#d9a441', 'Adrenal'], ['#b3170f', 'Artery'], ['#3b2a7a', 'Vein']],
    kidney:[['#9c3a2c', 'Cortex'], ['#7a1f22', 'Outer medulla'], ['#c5736a', 'Papilla'], ['#f0d6c4', 'Calyx/pelvis'], ['#f0cd6a', 'Sinus fat']],
    bladder:[['#e0a990', 'Detrusor'], ['#f2c8b6', 'Trigone'], ['#d9a37e', 'Transition zone'], ['#c8917a', 'Peripheral zone'], ['#a0322c', 'Sphincters']],
    lobule:[['#9a3a30', 'Cortex'], ['#6a1a26', 'Outer medulla'], ['#8a2a3a', 'Inner medulla'], ['#d9c36a', 'Collecting duct'], ['#5fa0d8', 'TAL'], ['#c0201a', 'Artery'], ['#3c3a9a', 'Vein']],
    nephron:[['#e8a06a', 'Proximal tubule'], ['#f0e0b8', 'Thin limbs'], ['#5fa0d8', 'TAL'], ['#7fc08a', 'DCT'], ['#d9c36a', 'Collecting duct'], ['#c0202a', 'Glomerulus']]}[S.level];
  k.innerHTML = rows.filter(([, n]) => !(S.woman && /zone/.test(n) && S.level === 'bladder')).map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join('');
}

// ---------------- labels in the 3D view ----------------
const LBL = {body:[['kidR', 'Right kidney'], ['kidL', 'Left kidney'], ['ureR', 'Ureter'], ['bladder', 'Bladder'], ['adrL', 'Adrenal'], ['aorta', 'Aorta'], ['ivc', 'IVC'], ['prostate', 'Prostate']],
  kidney:[[[1.6, 0.2, 0.1], 'Cortex'], [[0.8, 2.4, 0.1], 'Pyramid'], [[-1.35, 1.6, 0.1], 'Papilla'], [[-1.6, 2.35, 0.1], 'Major calyx'], [[-2.6, -0.35, 0.1], 'Renal pelvis'], [[-3.8, -4, 0.2], 'Ureter'], [[-4.8, 0.55, 0.4], 'Renal artery'], [[-4.8, 0.15, 1.0], 'Renal vein'], [[2.5, 2.2, 0.1], 'Column'], [[-1.6, -2.45, 0.1], 'Minor calyx']],
  bladder:[[[0, -1.2, -2.35], 'Trigone'], [[-1.25, -0.95, -2.4], 'Ureteric orifice'], [[0, -2.9, 0], 'Transition zone'], [[1.6, -3.6, 0], 'Peripheral zone'], [[0, -1.8, 0], 'Bladder neck'], [[0, -5.2, 0.2], 'External sphincter'], [[0, -3.05, -0.3], 'Verumontanum'], [[2.5, -1.2, -2.8], 'Seminal vesicle']]};
const lblEls = new Map(), NM = names($('#labels')), BODY = [-28, 0, -4, 28, 172, 22], _nv = new C.THREE.Vector3();      // names left and right of the body, each with a thin line to its part (../names.js)
C.on('frame', () => {
  const host = $('#labels'); const want = [];
  if (UI.labels && !window.CutStep?.on()) {      // on the cut body the names are those of cutstep.js
    if (S.level === 'nephron') { for (const l of N.labels) if (l.cls === 'zone' || UI.over[l.cls]) want.push([l.p, l.txt, l.cls]); for (const [k, n] of [['glom', 'Glomerulus'], ['pct', 'PCT'], ['tdl', 'Thin descending'], ['tal', 'TAL'], ['dct', 'DCT'], ['cd', 'Collecting duct'], ['md', 'Macula densa']]) { const m = N.segs[k]?.[0]; if (m) { const p = k === 'glom' ? N.glomC.clone().add(new C.THREE.Vector3(0, 1.6, 0)) : posOf(m, k); want.push([p, n, 'p']); } } }
    else if (S.level === 'kidney' && UI.pins !== false) { for (const [k, n] of LBL.kidney) want.push([new C.THREE.Vector3(...k), n, '']); for (const q of KP) want.push([q.p, q.n, 'les']); }
    else if (S.level === 'lobule') { const g = C.get(), far = stage.clientWidth < 700 && g.camera.position.distanceTo(g.controls.target) > 24; for (const l of LOB.labels) if (!(far && l.minor)) want.push([l.p, l.txt, l.cls]); }
    else if (LBL[S.level]) for (const [k, n] of S.woman && S.level === 'bladder' ? NAMES_F : LBL[S.level]) { if (Array.isArray(k)) want.push([new C.THREE.Vector3(...k), n, '']); else { const p = S.byK[k]; if (p?.mesh?.visible) want.push([p.geo.boundingBox.getCenter(new C.THREE.Vector3()), n, '']); } }
  }
  document.body.classList.toggle('nmon', !!UI.labels && S.level === 'body');      // a phone needs no color key while every part carries its name
  const seen = new Set(); NM.begin();
  want.forEach(([p, txt, cls], i) => {
    const id = txt; seen.add(id); let el = lblEls.get(id);
    if (!el) { el = document.createElement('div'); el.className = 'lbl ' + cls; el.textContent = txt; el.style.display = 'none'; host.appendChild(el); lblEls.set(id, el); }
    const [x, y, vis] = C.project(p); if (vis) NM.add(el, x, y, {pri:/les/.test(cls) ? 0.1 : 1 + i * 0.01});
  });
  for (const [id, el] of lblEls) if (!seen.has(id)) { el.remove(); lblEls.delete(id); }
  NM.end({box:S.level === 'body' ? BODY : null, proj:(x, y, z) => { const q = C.project(_nv.set(x, y, z)); return q[2] ? q : null; }});
});
const segMid = {pct:[-0.6, 11.0, 1.3], tdl:[0, -6, 0], tal:[1.5, 4, 0], dct:[0.6, 13.2, -1], cd:[4.1, 8, 0], md:[-1.3, 11.6, -1.2]};
function posOf(m, k) { return new C.THREE.Vector3(...(segMid[k] || [0, 0, 0])); }

// ---------------- info cards ----------------
let popZ = 0;
function popup(id, title) {
  const p = $('#' + id); if (title) p.querySelector('.et').textContent = title;
  p.style.zIndex = 44 + (++popZ % 400);
  if (!p.dataset.moved && !p.classList.contains('on') && innerWidth > 640) {
    const r = stage.getBoundingClientRect(), wide = p.id === 'popC' || p.id === 'popX' || p.id === 'popK', w = wide ? Math.max(320, Math.min(560, r.width * 0.62)) : Math.max(270, Math.min(360, r.width * 0.45));
    const side = p.dataset.side; const left = side === 'left' ? r.left + 10 : side === 'mid' ? r.left + (r.width - w) / 2 : r.right - w - 10;
    p.style.width = w + 'px'; p.style.left = Math.max(8, left) + 'px'; p.style.right = 'auto'; p.style.top = Math.max(8, r.top + 48) + 'px';
    p.style.maxHeight = Math.max(260, Math.min(r.height - 60, innerHeight - r.top - 60)) + 'px';
  }
  p.classList.add('on'); p.classList.remove('min'); return p.querySelector('.eb');
}
export {popup};
for (const p of $$('.pop')) {
  p.querySelector('.ex').onclick = () => { p.classList.remove('on'); if (p.id === 'popI') C.highlight(null); };
  p.querySelector('.emin').onclick = () => p.classList.toggle('min');
  const eh = p.querySelector('.eh'); let d = null;
  eh.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = p.getBoundingClientRect(); d = [e.clientX - r.left, e.clientY - r.top]; eh.setPointerCapture(e.pointerId); });
  eh.addEventListener('pointermove', e => { if (!d) return; p.dataset.moved = 1; p.style.left = clamp(e.clientX - d[0], 0, innerWidth - 60) + 'px'; p.style.top = clamp(e.clientY - d[1], 0, innerHeight - 40) + 'px'; p.style.right = 'auto'; p.style.bottom = 'auto'; });
  eh.addEventListener('pointerup', () => { d = null; });
  const rz = p.querySelector('.rsz'); let r0 = null;
  rz.addEventListener('pointerdown', e => { const r = p.getBoundingClientRect(); r0 = [e.clientX, e.clientY, r.width, r.height]; rz.setPointerCapture(e.pointerId); e.stopPropagation(); });
  rz.addEventListener('pointermove', e => { if (!r0) return; p.dataset.moved = 1; p.style.width = Math.max(240, r0[2] + e.clientX - r0[0]) + 'px'; p.style.maxHeight = 'none'; p.style.height = Math.max(160, r0[3] + e.clientY - r0[1]) + 'px'; });
  rz.addEventListener('pointerup', () => { r0 = null; });
}
C.on('pick', hit => {
  if (!hit) return;
  const o = hit.obj, part = o.userData.part, k = infoKey(part, o);
  C.highlight(o);
  if (S.level === 'nephron' && /^n_(pct|pst|tdl|tal_thin|tal|md|dct|cnt|cd|glom|bc|aff)$/.test(k) && travelToPoint(hit.point)) { showInfo(k, part, o, false); return; }
  showInfo(k, part, o);
});
const LV_OF = k => INFO[k]?.lv || (k?.startsWith('n_') ? 'nephron' : k?.startsWith('l_') ? 'lobule' : k?.startsWith('k_') || k === 'kart' || k === 'kvein' ? 'kidney' : k?.startsWith('b_') ? 'bladder' : null);
export function showInfo(k, part, obj, fly = true) {
  const I = INFO[k] || (obj?.userData?.info ? {n:obj.userData.info.n, t:obj.userData.info.txt || ''} : null);
  const name = part?.n && !['bone', 'muscle', 'organ'].includes(k) && part.c !== 'kart' && part.c !== 'kvein' ? part.n : (I?.n || part?.n || 'Structure');
  const title = part && (part.c === 'bone' || part.c === 'muscle' || part.c === 'kart' || part.c === 'kvein') ? part.n : (I?.n || name);
  const eb = popup('popI', title);
  if (!I) { eb.innerHTML = `<p>${esc(name)}</p>`; return; }
  const sideNote = part?.n && part.n !== I.n && !/^(Renal|Kidney)/.test(title) ? '' : '';
  eb.innerHTML = `${sideNote}<p>${esc(I.t)}</p>${(I.tb || []).map(t => `<div class="tb">💡 ${esc(t)}</div>`).join('')}${I.cell ? cellSVG(I.cell) : ''}${I.img && IMG[I.img] ? imgFig(I.img) : ''}
    <div class="bar" style="margin-top:8px">${LV_OF(k) && LV_OF(k) !== S.level ? `<button class="btn sm" data-go="${LV_OF(k)}">Open ${esc(C.LEVELS[LV_OF(k)])}</button>` : ''}<button class="btn sm" data-best>🎯 Best view</button>${CELL_OF[k] ? `<button class="btn sm go" data-cell="${CELL_OF[k]}">🔎 Cell close-up</button>` : ''}${STOP_OF[k] ? `<button class="btn sm" data-stop="${STOP_OF[k]}">🚀 Travel from here</button>` : ''}${/^l_(glom|jux|sup)/.test(k) ? '<button class="btn sm" data-neph>🔬 Into this nephron</button>' : ''}${part && !part.kz && S.level === 'body' && part.k ? '<button class="btn sm" data-iso>🔍 On its own</button>' : ''}${DEMOS[k] ? `<button class="btn sm go" data-demo="${k}">▶ How it works</button>` : ''}${hasCut(k) ? `<button class="btn sm" data-cut="${k}">🔍 Insertion cutaway</button>` : ''}</div>`;
  if (C.DEVICES[k]) { UI.devSel = k; syncDevUI(); }
  eb.querySelector('[data-go]')?.addEventListener('click', () => { C.setLevel(LV_OF(k)); setTimeout(() => focusKey(k), 50); });
  eb.querySelector('[data-cell]')?.addEventListener('click', e => openCell(e.target.dataset.cell, popup));
  eb.querySelector('[data-stop]')?.addEventListener('click', e => goStop(STOPS.findIndex(x => x.id === e.target.dataset.stop)));
  eb.querySelector('[data-neph]')?.addEventListener('click', () => C.setLevel('nephron'));
  eb.querySelector('[data-demo]')?.addEventListener('click', e => showDemo(e.target.dataset.demo));
  eb.querySelector('[data-cut]')?.addEventListener('click', e => openCut(e.target.dataset.cut, popup));
  eb.querySelector('[data-best]').onclick = () => C.DEVICES[k] ? devBest(k) : obj ? C.focusMesh(obj) : focusKey(k);
  eb.querySelector('[data-iso]')?.addEventListener('click', () => { S.isoOn = true; C.setFocus(isoSet(part.k), {outline:[part.k]}); C.focusMesh(obj); });
  if (fly && obj) C.focusMesh(obj);
}
// find the mesh for an info key and fly to it
const KEYMESH = {kidney:'kidR', ureter:'ureR', adrenal:'adrR', sv:'svR', testis:'tesR', fat:'fatkidR', gerota:'gerkidR', renalA:'raR', renalV:'rvL', gonadal:'gonv_L', psoas:'mus_psoas_major', ql:'mus_quadratus_lumborum', diaphragm:'mus_diaphragm', kart:'kv0', kvein:'kv1', kv_renal:'kv0', kv_div:'kv2', kv_seg:'kv4', kv_interlobar:'kv10', kv_arcuate:'kv26', kv_interlobular:'kv28', kv_vein:'kv1'};
// isolation sets: the urinary tract and its vessels stay as context round whatever is chosen
const URO = ['kidR', 'kidL', 'ureR', 'ureL', 'bladder', 'urethra', 'prostate'];
const VES = ['aorta', 'ivc', 'raR', 'raL', 'rvR', 'rvL', 'ciaR', 'ciaL', 'eiaR', 'eiaL', 'iiaR', 'iiaL', 'civR', 'civL', 'eivR', 'eivL', 'iivR', 'iivL'];
function isoSet(k) {
  if (/^(kid|ure|bladder|urethra|prostate|fatkid|gerkid)/.test(k)) return [...URO, ...VES, 'adrR', 'adrL', k];
  if (/^(adr)/.test(k)) return ['kidR', 'kidL', 'adrR', 'adrL', 'aorta', 'ivc', 'raR', 'raL', 'rvR', 'rvL', 'adrv_R', 'adrv_L', 'msra_R', 'msra_L', 'isra_R', 'isra_L', 'iphr_R', 'iphr_L', k];
  if (/^(sv|tes)/.test(k)) return ['bladder', 'prostate', 'urethra', 'svR', 'svL', 'tesR', 'tesL', 'gona_R', 'gona_L', 'gonv_R', 'gonv_L', k];
  const p = S.byK[k];
  if (p && (p.c === 'art' || p.c === 'vein' || p.c === 'pvein')) return [...URO, 'art', 'vein', 'pvein', k];
  if (p && p.c === 'bone') return [...URO, 'bone', k];
  return [...URO, ...VES, k];
}
// what a case should show on its own, and what gets the glowing outline
function caseFocus(c) {
  const v = c.vis || {}, kv = v.kid || {}, out = new Set(), keys = new Set([...URO, ...VES, 'adrR', 'adrL', ...(c.iso?.add || [])]);
  const sides = s => s === 'both' ? ['R', 'L'] : s ? [s] : [];
  if (Object.keys(kv).some(x => x !== 'side')) for (const s of sides(kv.side || 'both')) out.add('kid' + s);
  for (const st of v.stones || []) { const s = st.side || 'R'; if (['calyx', 'pelvis', 'staghorn', 'upj'].includes(st.at)) out.add('kid' + s); if (st.at !== 'bladder') out.add('ure' + s); else out.add('bladder'); }
  for (const s of sides(v.hydro || c.hydro)) { out.add('kid' + s); out.add('ure' + s); }
  if (v.bladder) { out.add('bladder'); if (v.bladder.bph) out.add('prostate'); }
  if (v.graft) { out.add('graft'); keys.add('graft'); }
  if (c.focus && S.byK[c.focus]) { out.add(c.focus); keys.add(c.focus); }
  for (const k of c.iso?.outline || []) { out.add(k); keys.add(k); }
  if (!out.size) { out.add('kidR'); out.add('kidL'); }
  return {keys:[...keys], outline:c.iso?.outline || [...out]};
}
export function focusKey(k) {
  const lv = LV_OF(k) || 'body';
  if (lv !== S.level) C.setLevel(lv, true);
  if (lv === 'nephron') { stopTravel(); const seg = k.slice(2); C.view(['', seg === 'crescent' ? 'glom' : seg, seg === 'glom' || seg === 'bc' ? [0.2, 0.1, 1] : [0.12, 0.05, 1], 0]); return; }
  if (lv === 'lobule') { const m = C.findMesh(k); if (m) { C.focusMesh(m, [0.1, 0.05, 1]); C.highlight(m); } return; }
  const m = C.findMesh(KEYMESH[k] || k); if (m) { if (S.level === 'body' && !m.visible && !S.focus) { C.setLayer(m.userData.part.layer, true); buildTools(); } if (S.level === 'body' && m.userData.part?.k && !UI.caseFocusLock) C.setFocus(isoSet(m.userData.part.k), {outline:[m.userData.part.k]}); C.focusMesh(m); C.highlight(m); }
}

// ---------------- explore pane ----------------
function buildExplore() {
  const host = $('#p-exp');
  const groups = {'Whole body':['kidney', 'ureter', 'bladder', 'urethra', 'prostate', 'adrenal', 'fat', 'gerota', 'aorta', 'ivc', 'renalA', 'renalV', 'gonadal', 'psoas', 'ql', 'diaphragm', 'sv', 'testis'],
    'Inside the kidney':['k_caps', 'k_cortex', 'k_om', 'k_im', 'k_cal', 'k_fat', 'k_fornix', 'k_cribrosa', 'k_infund', 'k_compound', 'k_ray', 'k_cmj', 'k_lobe', 'k_hilum', 'k_sinus', 'kv_renal', 'kv_div', 'kv_seg', 'kv_interlobar', 'kv_arcuate', 'kv_interlobular', 'kv_vein'],
    'Bladder outlet and prostate':['b_wall', 'b_trig', 'b_neck', 'b_tz', 'b_cz', 'b_pz', 'b_veru', 'b_ejd', 'b_sph'],
    'Lobe and lobule (zoom between kidney and nephron)':Object.keys(INFO).filter(k => k.startsWith('l_')),
    'Nephron':['n_glom', 'n_bc', 'n_aff', 'n_eff', 'n_jg', 'n_md', 'n_pct', 'n_pst', 'n_tdl', 'n_tal_thin', 'n_tal', 'n_dct', 'n_cnt', 'n_cd', 'n_ptc', 'n_vr'],
    'Lines and devices':['foley', 'coude', 'spc', 'cbi', 'nephR', 'stentR', 'hd', 'fem', 'avf', 'pd']};
  host.innerHTML = `<h2>Explore</h2><p class="small">Tap anything in 3D for an info card (drag it by its title bar, resize from the corner). Zoom down level by level with the buttons in the top left: whole body, kidney cut open, one lobe, one nephron, and the cells themselves (🔎). In the nephron, the Travel bar under the view glides stop by stop along the tubule.</p>
    <input type="search" id="xs" placeholder="Search structures (e.g. macula densa, trigone, arcuate)" aria-label="Search structures">
    <div class="bar" style="margin:6px 0"><button class="btn sm go" id="xtravel">🚀 Travel the nephron</button><button class="btn sm" id="xcells">🔎 Cell close-ups</button><button class="btn sm" id="xdrugs">💊 Where drugs act</button></div>
    <div id="xlist"></div>
    <h3>Layers (whole body)</h3><div id="xlay"></div>
    <h3 id="xdevh">Lines and devices</h3><p class="small">Tap a device to put it in the body (lit up here while it is on). ▶ plays a step-by-step animation of how it goes in and how it works.</p><div id="xdev"></div>`;
  const list = $('#xlist');
  const render = q => {
    q = (q || '').toLowerCase();
    list.innerHTML = Object.entries(groups).map(([g, ks]) => {
      const items = ks.filter(k => INFO[k] && (!q || SMARTFIND.test(q, INFO[k].n + ' ' + INFO[k].t)));
      if (!items.length) return '';
      return `<details class="grp" ${q || g === 'Whole body' ? 'open' : ''}><summary>${esc(g)} <span class="small">(${items.length})</span></summary><div class="list">${items.map(k => `<button class="btn" data-k="${k}">${esc(INFO[k].n)}</button>`).join('')}</div></details>`;
    }).join('') || '<p class="small">Nothing matches.</p>';
  };
  render(''); $('#xs').oninput = e => { render(e.target.value); syncDevUI(); };
  $('#xtravel').onclick = () => goStop(0); $('#xcells').onclick = () => openCell('pct', popup); $('#xdrugs').onclick = () => drugList();
  list.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; if (C.DEVICES[k]) { addDev(k); return; } focusKey(k); showInfo(k, null, null, false); };
  $('#xlay').innerHTML = C.LAYERS.map(l => `<label class="chk"><input type="checkbox" data-l="${l.id}" ${S.layer[l.id] ? 'checked' : ''}> ${esc(l.name)}</label>`).join('');
  $('#xlay').onchange = e => { const i = e.target; C.setLayer(i.dataset.l, i.checked); buildTools(); };
  C.on('layers', () => $$('#xlay input').forEach(i => i.checked = !!S.layer[i.dataset.l]));
  $('#xdev').innerHTML = Object.entries(C.DEVICES).map(([k, n]) => `<div class="devrow" data-row="${k}"><button class="btn sm devbtn" data-d="${k}" aria-pressed="false"><span class="devdot"></span>${esc(n)}</button><button class="btn sm go" data-demo="${k}" title="How it works: step-by-step animation">▶</button>${hasCut(k) ? `<button class="btn sm" data-cut="${k}" title="Insertion cutaway: layer by layer in 3D">🔍</button>` : ''}</div>`).join('');
  $('#xdev').onclick = e => { const ct = e.target.closest('[data-cut]'); if (ct) { openCut(ct.dataset.cut, popup); return; } const dm = e.target.closest('[data-demo]'); if (dm) { showDemo(dm.dataset.demo); return; } const b = e.target.closest('[data-d]'); if (b) addDev(b.dataset.d, b); };
  syncDevUI();
}
// devices that are on are lit in the side menu (both lists); the one last tapped also gets a glowing ring
function syncDevUI() {
  const on = new Set(S.devs || []);
  $$('#xdev [data-d]').forEach(x => { const k = x.dataset.d; x.setAttribute('aria-pressed', on.has(k)); x.closest('.devrow')?.classList.toggle('cur', k === UI.devSel && on.has(k)); });
  $$('#xlist [data-k]').forEach(x => { if (C.DEVICES[x.dataset.k]) { x.setAttribute('aria-pressed', on.has(x.dataset.k)); x.classList.toggle('devcur', x.dataset.k === UI.devSel && on.has(x.dataset.k)); } });
  const h = $('#xdevh'); if (h) h.innerHTML = `Lines and devices${on.size ? ` <span class="devcount">${on.size} on</span>` : ''}`;
}
C.on('devices', () => syncDevUI());
function showDemo(k) {
  openDemo(k, popup, () => { $('#popX')?.classList.add('min'); devBest(k); });
}
function addDev(k, b) {
  const cur = new Set(S.devs || []); if (cur.has(k)) cur.delete(k); else cur.add(k);
  C.setDevices([...cur]); C.setLayer('dev', true); if (S.level !== 'body') C.setLevel('body');
  UI.devSel = cur.has(k) ? k : null; syncDevUI();
  if (cur.has(k)) { showInfo(k, null, null, false); devBest(k); }
}

// ---------------- cases ----------------
function buildCases() {
  const host = $('#p-cases');
  host.innerHTML = `<h2>Cases</h2><p class="small">${CASES.length} cases. Pick one: the body, kidney and nephron change, the monitor and labs come alive, and time runs. Use 🎯 Treat to manage it.</p>
    <input type="search" id="cs" placeholder="Search cases (e.g. potassium, stone, DKA)" aria-label="Search cases"><div id="clist"></div><div id="ccard"></div>`;
  const list = $('#clist');
  const render = q => {
    q = (q || '').toLowerCase().trim();
    const R = q ? SMARTFIND.rank(q, CASES, c => c.g + ' ' + c.sum + ' ' + c.story + ' ' + (c.find || []).join(' '), c => c.n) : null;   // best matches first
    list.innerHTML = (R ? [...new Set(R.map(c => c.g))] : GROUPS).map(g => {
      const cs = (R || CASES).filter(c => c.g === g);
      if (!cs.length) return '';
      return `<details class="grp" ${q ? 'open' : ''}><summary>${esc(g)} <span class="small">(${cs.length})</span></summary><div class="list">${cs.map(c => `<button class="btn" data-c="${c.id}" aria-pressed="${c.id === UI.caseId}">${esc(c.n)}<small>${esc(c.sum)}</small></button>`).join('')}</div></details>`;
    }).join('') || '<p class="small">No case matches.</p>';
  };
  render(''); $('#cs').oninput = e => render(e.target.value);
  list.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; loadCase(b.dataset.c); $$('#clist [data-c]').forEach(x => x.setAttribute('aria-pressed', x === b)); };
}

window.__simCases = () => CASES.map(c => [c.id, (c.n || c.title || c.t || c.name || c.id)]);   // case list for ../crosslink.js (tools/crosslink)
// case builder (../casebuild.js + buildkit*.js): a build rides on one of these cases and changes its fields while it is open
window.__simBuild = {ready: () => !!$('#ccard'), get: id => caseById(id), cur: () => UI.caseId, list: () => CASES.map(c => c.id),
  load(id) { selTab('cases'); loadCase(id); }};
export function loadCase(id, opt = {}) {
  window.__cbLeave && window.__cbLeave();
  setTimeout(() => window.CrossSim && window.CrossSim.open(id), 0);
  const c = caseById(id); if (!c) return;
  UI.caseId = id; UI.case = c; document.body.classList.add('case'); closeSteps();
  reset(c); P.cr0 = c.p?.cr0 ?? null; woman(C, female(C, c));
  C.setVis({...(c.vis || {}), hydro:c.vis?.hydro || c.hydro});
  setNephState(c.neph || {});
  C.setLevel(c.level || 'body', true);
  const cf = c.iso === false ? null : caseFocus(c); UI.caseFocus = cf;
  if (cf) C.setFocus(cf.keys, {outline:cf.outline}); else C.setFocus(null);
  UI.caseFocusLock = true;
  if (c.focus && c.level === 'kidney') setTimeout(() => { C.home(); const m = C.findMesh(KEYMESH[c.focus] || c.focus); C.highlight(m && !C.findings().length ? m : null); }, 30);
  else if (c.focus && c.level === 'bladder') setTimeout(() => focusKey(c.focus), 30);
  if (c.cbuilt && (c.level || 'body') === 'body') setTimeout(() => { const all = C.findings(), st = all.filter(o => /stone|clot|mass|tumou?r/i.test(String(o.userData.info && (o.userData.info.n || o.userData.info[0]) || ''))), f = st.length ? st : all; if (f.length) C.frameObjects(f, [0, 0.1, 1], 2.4, 20); }, 1600);   // a built case: bring its stone or clot into view
  else if (c.focus && c.level === 'body' && !cf && (LV_OF(c.focus) || 'body') === 'body') setTimeout(() => focusKey(c.focus), 30);
  setTimeout(() => { UI.caseFocusLock = false; }, 200);
  if (c.level === 'body') setTimeout(() => caseFrame(c, cf), 60);
  if (c.level === 'nephron' && c.focus) setTimeout(() => { C.view(C.VIEWS.nephron.find(v => v[1] === c.focus) || C.VIEWS.nephron[0]); nephFocus(c); }, 60);
  // a stone, clot or mass in this view: fly to it and outline it, so the finding is what you see first
  if (c.level !== 'nephron' && c.level !== 'body') setTimeout(() => { const f = C.findings(); if (f.length) { if (C.S.level === 'body') { const b = new C.THREE.Box3().setFromObject(f[0]), c0 = b.getCenter(new C.THREE.Vector3()), d = Math.max(20, b.getSize(new C.THREE.Vector3()).length() * 3); C.flyTo(c0, c0.clone().add(new C.THREE.Vector3(c0.x > 0 ? 0.35 : -0.35, 0.15, 1).normalize().multiplyScalar(d))); } if (C.S.level === 'kidney' && S.kidFat) { S.kidFat = false; C.applyLayers(); buildTools(); } C.outline(f.length > 6 ? f.slice(0, 4) : f); } }, 80);
  look(`<b>${esc(c.n)}.</b> ${esc(c.sum)}`);
  if (!opt.quiet) { renderCaseCard(c); }
  UI.running = true;
}
// body-level case camera: frame the outlined organs and any findings; device cases frame the device
function caseFrame(c, cf) {
  const f = C.findings(), dev = (c.vis?.dev || []).map(k => C.devMesh(k)).filter(Boolean);
  if (c.iso === false && dev.length) { const near = c.near && S.byK[c.near]?.mesh; C.frameObjects(near ? [near] : dev, c.view || [0.2, 0.1, 1], near ? 3.2 : 2.2, 14); return; }   // near: this organ, not the bag that hangs from the device
  // a small finding (a stone, a clot): frame it closely so it is what you see; larger findings keep their organ in view
  if (f.length) { const fb = new C.THREE.Box3(); for (const o of f) fb.expandByObject(o); if (fb.getSize(new C.THREE.Vector3()).length() < 5) { const x = fb.getCenter(new C.THREE.Vector3()).x;
    C.frameObjects(f, c.view || [x > 0 ? 0.35 : x < 0 ? -0.35 : 0, 0.15, 1], 3.4, 24); C.outline([...(cf?.outline || []), ...f]); return; } }
  const objs = [...f];
  if (cf) for (const k of cf.outline) { if (k === 'graft' && S.graft) objs.push(S.graft); else if (S.byK[k]?.mesh) objs.push(S.byK[k].mesh); }
  if (!objs.length) return;
  const xs = objs.map(o => new C.THREE.Box3().setFromObject(o).getCenter(new C.THREE.Vector3()).x), mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const one = Math.abs(mx) > 3 && objs.length < 4;
  C.frameObjects(objs, c.view || (one ? [mx > 0 ? 0.45 : -0.45, 0.12, 1] : [0, 0.1, 1]), f.length && objs.length <= 2 ? 3.4 : 3.0, 26);
  if (f.length) C.outline([...(cf?.outline || []), ...f]);
}
// nephron-level cases: glow round the segment the case is about
function nephFocus(c) {
  const seg = c.nephSeg || (c.focus === 'glom' ? null : c.focus);
  const ms = seg ? (N.segs[seg] || []) : [];
  if (seg === 'glom' || c.focus === 'glom') { if (N.tuft) ms.push(N.tuft); }
  C.outline(ms);
}
function renderCaseCard(c) {
  const host = $('#ccard');
  const li = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('');
  host.innerHTML = `<hr style="border-color:#24303c"><h2>${esc(c.n)}</h2><p>${esc(c.story)}</p>${c.tx ? `<button class="btn sm jumptx" id="jumptx" style="margin:0 0 8px;padding:.3em .75em;font-size:.85em" title="Skip the reading and go straight to treating this patient">🎯 Jump to treat</button>` : ''}
    <button class="btn go" id="csteps" style="width:100%;margin:2px 0 8px;font-weight:600">⏭ Step through what happens, one Next at a time</button>
    <div class="bar"><button class="btn sm" id="cshow">👁 Show the problem</button><button class="btn sm go" id="ctreat">🎯 Treat this patient</button><button class="btn sm" id="crun" aria-pressed="${UI.running}">⏱ Time running</button></div>
    ${c.img && IMG[c.img] ? imgFig(c.img) : ''}
    <h3>Findings</h3><ul>${li(c.find)}</ul><h3>Tests</h3><ul>${li(c.dx)}</ul><h3>Management</h3><ul>${li(c.mgmt)}</ul>
    <div class="tid"><b>Pearl:</b> ${esc(c.pearl)}</div>`;
  $('#cshow').onclick = () => { C.setLevel(c.level || 'body'); const cf = UI.caseFocus; if (cf) C.setFocus(cf.keys, {outline:cf.outline});
    if ((c.level || 'body') === 'body') setTimeout(() => caseFrame(c, cf), 40); else if (c.level === 'nephron') setTimeout(() => { C.view(C.VIEWS.nephron.find(v => v[1] === c.focus) || C.VIEWS.nephron[0]); nephFocus(c); }, 40); else if (c.focus && c.level === 'kidney') setTimeout(() => { C.home(); const m = C.findMesh(KEYMESH[c.focus] || c.focus); if (m) C.highlight(m); }, 30); else if (c.focus) setTimeout(() => focusKey(c.focus), 30); };
  $('#csteps').onclick = () => openSteps(c);
  $('#ctreat').onclick = () => { selTab('chal'); document.dispatchEvent(new CustomEvent('treatcase', {detail:c.id})); };
  { const jb = $('#jumptx'); if (jb) jb.onclick = () => { selTab('chal'); document.dispatchEvent(new CustomEvent('treatgo', {detail:c.id})); }; }
  $('#crun').onclick = e => { UI.running = !UI.running; e.target.setAttribute('aria-pressed', UI.running); };
  host.scrollIntoView({behavior:'smooth', block:'start'});
}
export function look(html) { const l = $('#look'); l.querySelector('.lt').innerHTML = html; l.classList.add('on'); }
$('#look .x').onclick = () => $('#look').classList.remove('on');

// ---------------- physiology clock, monitor and lab strip ----------------
let acc = 0, labT = 0;
const LABS = [['na', 'Na', 135, 145, 0], ['k', 'K', 3.5, 5.0, 1], ['cl', 'Cl', 98, 107, 0], ['hco3', 'HCO₃', 22, 28, 0], ['bun', 'BUN', 7, 20, 0], ['cr', 'Creat', 0.6, 1.2, 1], ['glu', 'Gluc', 70, 140, 0],
  ['ag', 'Gap', 4, 12, 0], ['ph', 'pH', 7.35, 7.45, 2], ['pco2', 'PaCO₂', 35, 45, 0], ['ca', 'Ca', 8.5, 10.5, 1], ['phos', 'Phos', 2.5, 4.5, 1], ['mg', 'Mg', 1.7, 2.4, 1], ['alb', 'Alb', 3.5, 5.0, 1], ['hgb', 'Hgb', 12, 17.5, 1], ['lac', 'Lact', 0, 2, 1], ['osm', 'Osm', 275, 295, 0], ['uo', 'Urine/h', 30, 400, 0], ['gfr', 'GFR', 60, 200, 0]];
const CRIT = {k:[2.8, 6.5], na:[120, 160], ph:[7.15, 7.6], hco3:[10, 40], ca:[7, 13], glu:[50, 400], lac:[0, 4]};
(S.listeners.frame ||= []).unshift(dt => {               // (before the names: setting a font after they were written makes the browser work out all styles again)
  if (UI.caseId && UI.running && !UI.paused) { acc += dt * UI.rate; while (acc >= 1) { step(1); acc -= 1; } }
  drawMonitor($('#mon'), performance.now() / 1000);
  if ((labT += dt) > 0.5) { labT = 0; labStrip(); clock(); }
});
function labStrip() {
  if (document.body.classList.contains('novit')) return;
  $('#labs').innerHTML = LABS.map(([k, n, lo, hi, d]) => {
    const v = P[k]; if (v == null || isNaN(v)) return '';
    const cls = v > hi ? 'hi' : v < lo ? 'lo' : ''; const cr = CRIT[k] && (v < CRIT[k][0] || v > CRIT[k][1]) ? ' crit' : '';
    const arr = cls === 'hi' ? '▲' : cls === 'lo' ? '▼' : '';
    const rng = k === 'uo' ? '≥30' : k === 'gfr' ? '>60' : k === 'lac' ? '<2' : `${lo}–${hi}`;
    return `<button type="button" class="${cls}${cr}" data-lab="${k}" title="${n}: normal ${rng}. Tap for what it means"><span>${n}</span><b>${v.toFixed(d)}${arr ? `<em>${arr}</em>` : ''}</b><small>${rng}</small></button>`;
  }).join('');
  const al = $('#alarm'); const st = EKG.state();
  const msg = st === 'sine' || st === 'wide' ? 'HYPERKALEMIA: ' + EKG.label[st] : P.k < 2.8 ? 'Low K ' + P.k.toFixed(1) : P.map < 60 ? 'MAP ' + Math.round(P.map) : P.uo < 20 && UI.caseId ? 'Oliguria' : P.ph < 7.15 ? 'pH ' + P.ph.toFixed(2) : P.na < 120 ? 'Na ' + P.na.toFixed(0) : '';
  al.textContent = msg; al.className = msg ? 'on ' + (/HYPERK|MAP|pH/.test(msg) ? 'hi' : 'med') : '';
}
// ---------------- lab cards and vitals toggle ----------------
function labCard(k) {
  const L = LABINFO[k], row = LABS.find(r => r[0] === k); if (!L || !row) return;
  const [, , lo, hi, d] = row, v = P[k];
  const st = v == null || isNaN(v) ? '' : v > hi ? 'high' : v < lo ? 'low' : 'normal';
  const eb = popup('popI', L.n);
  const li = a => `<ul class="lc">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  eb.innerHTML = `<div class="labnow ${st}"><b>${v == null || isNaN(v) ? '–' : v.toFixed(d)}</b> ${esc(L.u)} <span>${st === 'normal' ? 'in range' : st ? (st === 'high' ? '▲ high' : '▼ low') : ''}</span><div class="small">Normal: ${esc(L.r)}${L.u ? ' ' + esc(L.u) : ''}</div></div>
    <p>${esc(L.what)}</p>
    <h4>📥 Where it comes from</h4><p>${esc(L.inn)}</p>
    <h4>🫘 How the kidney handles it</h4><p>${esc(L.out)}</p>
    <details ${st === 'high' ? 'open' : ''}><summary>▲ What pushes it up</summary>${li(L.hi)}</details>
    <details ${st === 'low' ? 'open' : ''}><summary>▼ What pushes it down</summary>${li(L.lo)}</details>
    <h4>🩺 What you see</h4><p>${esc(L.sx)}</p>
    <div class="tb">💡 ${esc(L.tip)}</div>
    <div class="bar" style="margin-top:8px"><button class="btn sm" data-labs>All lab cards</button></div>`;
  eb.querySelector('[data-labs]').onclick = () => labIndex();
  eb.scrollTop = 0;
}
function labIndex() {
  const eb = popup('popI', 'Lab tiles: what each one means');
  eb.innerHTML = `<p class="small">The tiles under the monitor are the current patient's blood results, updating live as a case runs. Each tile shows the normal range underneath. Red ▲ is above normal, blue ▼ below, a red box is dangerous. Tap any one for how it is absorbed, how the kidney handles it and what shifts it.</p><div class="chips">${LABS.filter(r => LABINFO[r[0]]).map(r => `<button class="btn" data-l="${r[0]}">${r[1]}</button>`).join('')}</div>`;
  eb.querySelectorAll('[data-l]').forEach(b => b.onclick = () => labCard(b.dataset.l));
}
$('#labs').addEventListener('click', e => { const b = e.target.closest('[data-lab]'); if (b) labCard(b.dataset.lab); });
function setVitals(v) {
  document.body.classList.toggle('novit', !v); localStorage.setItem('renal.vitals', v ? '1' : '0');
  for (const b of $$('#tools .btn')) if (/Vitals/.test(b.textContent)) b.setAttribute('aria-pressed', v);
  if (v) labStrip(); dispatchEvent(new Event('resize'));
}
function initVitals() {
  const box = $('#monbox'); const x = document.createElement('button'); x.className = 'monx'; x.textContent = '✕ Hide vitals'; x.setAttribute('aria-label', 'Hide the vitals monitor and lab tiles'); x.onclick = () => setVitals(false); box.appendChild(x);
  const lab = document.createElement('button'); lab.className = 'monq'; lab.textContent = 'ⓘ Labs'; lab.title = 'What the lab tiles mean'; lab.onclick = () => labIndex(); box.appendChild(lab);
  if (localStorage.getItem('renal.vitals') === '0') setVitals(false);
}
function clock() { const h = Math.floor(P.t / 60), m = Math.floor(P.t % 60); $('#clock').textContent = `⏱ ${h}h ${String(m).padStart(2, '0')}m · ${Math.round(P.cum)} mL urine`; }

// ---------------- labs and gas pane ----------------
function buildLabsPane() {
  const host = $('#p-labsp');
  host.innerHTML = `<h2>Labs and gas</h2><p class="small">Live interpretation of the current patient, then calculators you can use with any numbers.</p>
    <div id="live"></div>
    <h3>Acid-base step by step</h3>
    <div class="calc"><label>pH<input id="g_ph" type="number" step="0.01" value="7.24"></label><label>PaCO₂<input id="g_pc" type="number" value="22"></label><label>HCO₃<input id="g_h" type="number" value="9"></label><label>Na<input id="g_na" type="number" value="132"></label><label>Cl<input id="g_cl" type="number" value="97"></label><label>Albumin g/dL<input id="g_alb" type="number" step="0.1" value="4"></label></div>
    <button class="btn" id="g_go" style="margin-top:6px">Interpret</button><button class="btn" id="g_live" style="margin-top:6px">Use the current patient</button><div id="g_out" class="why"></div>
    <h3>Sodium correction planner (Adrogue-Madias)</h3>
    <div class="calc"><label>Serum Na<input id="n_na" type="number" value="118"></label><label>Weight kg<input id="n_wt" type="number" value="70"></label><label>Patient<select id="n_sex"><option value="0.6">Adult man</option><option value="0.5">Adult woman / older man</option><option value="0.45">Older woman</option></select></label>
    <label>Fluid<select id="n_fl"><option value="513">3% saline (513)</option><option value="154">0.9% saline (154)</option><option value="130">Lactated Ringer's (130)</option><option value="77">0.45% saline (77)</option><option value="0">D5W (0)</option></select></label></div>
    <div id="n_out" class="why"></div>
    <h3>Kidney numbers</h3>
    <div class="calc"><label>Urine Na<input id="f_una" type="number" value="12"></label><label>Plasma Na<input id="f_pna" type="number" value="134"></label><label>Urine creatinine<input id="f_ucr" type="number" value="110"></label><label>Plasma creatinine<input id="f_pcr" type="number" step="0.1" value="2.1"></label>
    <label>Age<input id="f_age" type="number" value="72"></label><label>Weight kg<input id="f_wt" type="number" value="60"></label><label>Sex<select id="f_sex"><option value="1">Male</option><option value="0.85">Female</option></select></label><label>Baseline creatinine<input id="f_cr0" type="number" step="0.1" value="0.9"></label></div>
    <div id="f_out" class="why"></div>`;
  const num = id => parseFloat($('#' + id).value);
  const gas = () => { $('#g_out').innerHTML = interpret(num('g_ph'), num('g_pc'), num('g_h'), num('g_na'), num('g_cl'), num('g_alb')); };
  $('#g_go').onclick = gas; $('#g_live').onclick = () => { $('#g_ph').value = P.ph.toFixed(2); $('#g_pc').value = Math.round(P.pco2); $('#g_h').value = Math.round(P.hco3); $('#g_na').value = Math.round(P.na); $('#g_cl').value = Math.round(P.cl); $('#g_alb').value = P.alb.toFixed(1); gas(); };
  gas();
  const na = () => {
    const s = num('n_na'), w = num('n_wt') * parseFloat($('#n_sex').value), inf = parseFloat($('#n_fl').value);
    const d = (inf - s) / (w + 1); const tgt = 8;
    const deficit = s > 145 ? w * (s / 140 - 1) : null;
    $('#n_out').innerHTML = `Each liter changes Na by about <b>${d.toFixed(1)} mEq/L</b> (formula: (infusate Na - serum Na) / (TBW + 1); TBW = ${w.toFixed(0)} L).` +
      (s < 135 && d > 0 ? `<br>To raise Na by ${tgt} in 24 h: about <b>${Math.round(tgt / d * 1000)} mL</b> over 24 h, ignoring urine losses. Recheck Na every 2-4 h: a water diuresis can overshoot.` : '') +
      (deficit ? `<br>Free water deficit: <b>${deficit.toFixed(1)} L</b>. Lower chronic hypernatremia by about 10 mEq/L per day.` : '') +
      `<br><span class="small">Limits: hyponatremia 10-12 mEq/L per 24 h (8 if high risk of osmotic demyelination); severe symptoms: 3% saline 100-150 mL boluses aiming for +4-6 mEq/L.</span>`;
  };
  for (const id of ['n_na', 'n_wt', 'n_sex', 'n_fl']) $('#' + id).oninput = na; na();
  const fk = () => {
    const fena = num('f_una') * num('f_pcr') / (num('f_pna') * num('f_ucr')) * 100, cg = (140 - num('f_age')) * num('f_wt') / (72 * num('f_pcr')) * parseFloat($('#f_sex').value);
    const ratio = num('f_pcr') / num('f_cr0'), st = ratio >= 3 || num('f_pcr') >= 4 ? 3 : ratio >= 2 ? 2 : ratio >= 1.5 || num('f_pcr') - num('f_cr0') >= 0.3 ? 1 : 0;
    $('#f_out').innerHTML = `FENa = (UNa x PCr) / (PNa x UCr) x 100 = <b>${fena.toFixed(2)}%</b> ${fena < 1 ? '(under 1%: prerenal, or contrast, HRS, early GN, myoglobin)' : fena > 2 ? '(over 2%: intrinsic, ATN)' : '(indeterminate)'}<br>
      Cockcroft-Gault creatinine clearance: <b>${cg.toFixed(0)} mL/min</b> (used for drug dosing)<br>KDIGO AKI stage by creatinine: <b>${st || 'none'}</b> (stage 1: 1.5-1.9x or +0.3 in 48 h; 2: 2-2.9x; 3: 3x, or 4.0, or dialysis. Urine: under 0.5 mL/kg/h for 6-12 h = 1; 12 h = 2; under 0.3 for 24 h or anuria 12 h = 3)`;
  };
  for (const id of ['f_una', 'f_pna', 'f_ucr', 'f_pcr', 'f_age', 'f_wt', 'f_sex', 'f_cr0']) $('#' + id).oninput = fk; fk();
  setInterval(liveInterp, 1500); liveInterp();
}
function liveInterp() {
  const host = $('#live'); if (!host || !$('#p-labsp').classList.contains('on')) return;
  const corrNa = P.na + 1.6 * Math.max(0, P.glu - 100) / 100;
  host.innerHTML = `<div class="kv">${[['Na', P.na.toFixed(0)], ['K', P.k.toFixed(1)], ['Cl', P.cl.toFixed(0)], ['HCO₃', P.hco3.toFixed(0)], ['BUN', P.bun.toFixed(0)], ['Creat', P.cr.toFixed(1)], ['pH', P.ph.toFixed(2)], ['PaCO₂', P.pco2.toFixed(0)], ['Gap', P.ag.toFixed(0)], ['Osm', P.osm.toFixed(0)], ['Urine Na', P.una.toFixed(0)], ['FENa %', P.fena.toFixed(1)], ['Urine osm', P.uosm.toFixed(0)], ['Urine/h', P.uo.toFixed(0)]].map(([n, v]) => `<div><b>${v}</b><span>${n}</span></div>`).join('')}</div>
    <div class="why">${interpret(P.ph, P.pco2, P.hco3, P.na, P.cl, P.alb)}${P.glu > 150 ? `<br>Sodium corrected for glucose: <b>${corrNa.toFixed(0)}</b>.` : ''}${P.cr0 ? `<br>KDIGO stage now: <b>${P.kdigo || 'none'}</b> (baseline creatinine ${P.cr0}).` : ''}<br>BUN:creatinine ratio <b>${(P.bun / P.cr).toFixed(0)}</b> ${P.bun / P.cr > 20 ? '(over 20: prerenal, GI bleed, steroids, catabolism)' : ''}</div>`;
}
export function interpret(ph, pc, h, na, cl, alb) {
  const out = []; const ag = na - cl - h, agc = ag + 2.5 * (4 - alb);
  let prim;
  if (ph < 7.35) prim = h < 22 ? 'metabolic acidosis' : 'respiratory acidosis';
  else if (ph > 7.45) prim = h > 26 ? 'metabolic alkalosis' : 'respiratory alkalosis';
  else prim = (h < 22 && pc < 35) ? 'compensated metabolic acidosis or mixed' : (h > 26 && pc > 45) ? 'compensated metabolic alkalosis or respiratory acidosis' : 'normal or mixed';
  out.push(`1. pH ${ph.toFixed(2)}: <b>${ph < 7.35 ? 'acidemia' : ph > 7.45 ? 'alkalemia' : 'normal pH'}</b>. Primary: <b>${prim}</b>.`);
  if (/metabolic acidosis/.test(prim)) {
    const exp = 1.5 * h + 8; out.push(`2. Winter's formula: expected PaCO₂ = 1.5 x ${h} + 8 = <b>${exp.toFixed(0)} ± 2</b>. Measured ${pc}: ${pc > exp + 2 ? '<b>also a respiratory acidosis</b> (tiring, sedated, chest problem)' : pc < exp - 2 ? '<b>also a respiratory alkalosis</b> (sepsis, salicylates, liver)' : 'appropriate compensation'}.`);
    out.push(`3. Anion gap = Na - (Cl + HCO₃) = <b>${ag.toFixed(0)}</b>${alb < 3.8 ? `, corrected for albumin ${agc.toFixed(0)}` : ''}: ${agc > 12 ? '<b>high gap</b> (ketones, lactate, toxic alcohols, salicylate, uremia)' : '<b>normal gap</b> (diarrhea, RTA, saline, acetazolamide, ureteral diversion)'}.`);
    if (agc > 12) { const dd = (agc - 12) / Math.max(1, 24 - h); out.push(`4. Delta-delta = (gap - 12) / (24 - HCO₃) = <b>${dd.toFixed(1)}</b>: ${dd < 1 ? 'a non-gap acidosis too' : dd > 2 ? 'a metabolic alkalosis too (vomiting, diuretics)' : 'pure high-gap acidosis'}.`); }
  } else if (/metabolic alkalosis/.test(prim)) {
    const exp = 40 + 0.7 * (h - 24); out.push(`2. Expected PaCO₂ = 40 + 0.7 x (HCO₃ - 24) = <b>${exp.toFixed(0)} ± 5</b>; measured ${pc}.`, '3. Check urine chloride: under 20 = saline-responsive (vomiting, past diuretics); over 40 = saline-resistant (mineralocorticoid excess, active diuretics, Bartter/Gitelman).');
  } else if (/respiratory acidosis/.test(prim)) {
    const d = (pc - 40) / 10; out.push(`2. Acute: HCO₃ up 1 per 10 PaCO₂ (expect ${(24 + d).toFixed(0)}); chronic: up 3.5-4 per 10 (expect ${(24 + 3.5 * d).toFixed(0)}). Measured ${h}.`);
  } else if (/respiratory alkalosis/.test(prim)) {
    const d = (40 - pc) / 10; out.push(`2. Acute: HCO₃ down 2 per 10 PaCO₂ (expect ${(24 - 2 * d).toFixed(0)}); chronic: down 4-5 per 10 (expect ${(24 - 4.5 * d).toFixed(0)}). Measured ${h}.`);
  } else out.push(`Anion gap ${ag.toFixed(0)}${agc > 12 ? ': a hidden high-gap acidosis may be present.' : '.'}`);
  return out.join('<br>');
}

// ---------------- about ----------------
function buildAbout() {
  $('#p-about').innerHTML = `<h2>About</h2><p>An interactive study model of the kidneys and urinary tract for critical care, NP and general medicine learners. Not for clinical decisions: doses and numbers are typical teaching values; follow local protocols.</p>
  <h3>How it works</h3><ul><li>Five levels plus cells: whole body (BodyParts3D anatomy), the kidney cut open in the coronal plane, one renal lobe (cortex, medullary rays, two nephron types, vessels, papilla), one nephron enlarged with its blood supply and the medullary gradient (with a 19-stop travel guide), and live cell close-ups with transporters, drugs and hormones; plus the bladder outlet and prostate.</li>
  <li>A physiology engine runs in simulated time: creatinine and urea follow production and clearance; potassium follows intake, cell shifts and excretion; bicarbonate, unmeasured anions, chloride and the gap follow acid loads; sodium follows exchangeable Na+K and total body water; the EKG follows K and Ca.</li>
  <li>Treatments change the physiology; Treat scores your order and choices.</li></ul>
  <h3>Credits</h3><p class="credit">Anatomy meshes: BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan (Mitsuhashi N et al., Nucleic Acids Res 2009;37:D782-5), decimated and packed for the web. The kidney, bladder and nephron close-ups are modeled from standard anatomy. Clinical images: open-access figures found through NLM Open-i under Creative Commons licenses; each shows its authors, journal and license.</p>`;
}

// ---------------- tabs, full view, drawer ----------------
export function selTab(id) { $$('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.p === id)); $$('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + id)); if (document.body.classList.contains('full')) document.body.classList.add('drawer'); if (id === 'labsp') liveInterp(); if (id === 'chal' && !document.querySelector('#tgame')?.children.length && UI.caseId && caseById(UI.caseId)?.tx) { const sel = document.querySelector('#tcase'); if (sel) sel.value = UI.caseId; } }
UI.selTab = selTab; UI.loadCase = loadCase; UI.popup = popup; UI.look = look; UI.focusKey = focusKey;
$$('.tab').forEach(t => t.onclick = () => selTab(t.dataset.p));
// full view keeps the Simulators menu reachable (it moves into the 3D view)
$('#bbig').onclick = () => {
  const on = document.body.classList.toggle('full'); $('#bbig').setAttribute('aria-pressed', on); document.body.classList.remove('drawer');
  const nav = $('#simnav'); if (nav) { if (on) stage.appendChild(nav); else $('header').appendChild(nav); }
};
$('#bmenu').onclick = () => document.body.classList.add('drawer');
$('.dx').onclick = () => document.body.classList.remove('drawer');

// ⏭ timelines: what each step can point at
initSteps({UI, P, derive, popup, focusKey,
  goStop:id => goStop(STOPS.findIndex(x => x.id === id), {open:false}), setLevel:l => C.setLevel(l),
  openCell:k => openCell(k, popup), showDemo:k => showDemo(k), drug:id => drugCard(id),
  showDev:k => { if (!(S.devs || []).includes(k)) addDev(k); else devBest(k); },
  showCase:c => document.querySelector('#cshow')?.click(),
  treat:c => { selTab('chal'); document.dispatchEvent(new CustomEvent('treatcase', {detail:c.id})); }});

// ---------------- 🎬 Step by step (shared walkgen.js + casewalk.js): every step animates and moves the 3D view ----------------
{
  let RTX = {}; import('./tx.js?v=1191').then(m => { RTX = m.TX; }).catch(() => {});
  const targets = c => (TL[c.id] || []).map(s => Array.isArray(s) ? s[4] : s.go).filter(Boolean).map(String);
  const show = () => document.querySelector('#cshow')?.click();
  const stop = id => { const i = STOPS.findIndex(x => x.id === id); if (i >= 0) { C.setLevel('nephron', true); goStop(i, {open:false}); return true; } return false; };
  // ---- the nephron acts out the case: "what goes wrong" first runs a normal nephron, then switches to this case's own
  // state (c.neph): filtration slows, arterioles narrow or widen, casts form, crescents or white cells appear ----
  const NACT = {id:null, phase:'', timer:0};
  const MICRO = n => n && (n.atn || n.gn || n.ain || n.myo || n.rbc || n.wbc || n.aff != null || n.eff != null || n.glu || n.adh != null);
  const nephPhase = (c, ph) => { NACT.id = c.id; NACT.phase = ph; setNephState(ph === 'normal' ? {} : (c.neph || {})); };
  const nephCause = c => { clearTimeout(NACT.timer); if (!c.neph) { NACT.phase = ''; return; }
    if (S.level !== 'nephron' && MICRO(c.neph)) C.setLevel('nephron', true);
    if (S.level !== 'nephron') { nephPhase(c, 'case'); return; }
    nephPhase(c, 'normal'); NACT.timer = setTimeout(() => { if (UI.caseId === c.id) nephPhase(c, 'case'); }, 3200); };
  const nephHold = c => { clearTimeout(NACT.timer); if (c.neph && (NACT.id !== c.id || NACT.phase !== 'case')) nephPhase(c, 'case'); };
  // ---- the cut step (../cutstep.js): the body cut straight across at the kidney, the stone, the bladder or the prostate, seen from above ----
  let cut0 = null;
  const cutSpot = c => { const v = c.vis || {}, K = k => S.byK[k]?.mesh?.visible !== false && S.byK[k]?.c0, side = v.kid?.side || v.hydro || v.abscess || v.haematoma || v.rvt || v.stones?.[0]?.side, mid = o => new C.THREE.Box3().setFromObject(o).getCenter(new C.THREE.Vector3());
    const f = C.findings().filter(o => !/^(aaa|dev)$/.test(o.userData.info?.k || '')), far = f.length ? mid(f[0]) : null;
    if (v.graft && S.graft) return {p:mid(S.graft), n:'graft', mark:['Transplanted kidney', mid(S.graft)]};
    if (v.stones?.length && far) return {p:far, n:'stone', mark:[f[0].userData.info?.n || 'Stone', far]};
    if (/^b_(tz|pz)$/.test(c.focus || '') && K('prostate')) return {p:far && f[0].userData.info?.k === 'pca' ? far : K('prostate').clone(), n:'prostate'};
    if (c.level === 'bladder' || c.focus === 'bladder' || v.bladder) return {p:far && far.y < 92 ? far : K('bladder').clone(), n:'bladder', mark:far && far.y < 92 ? [f[0].userData.info?.n, far] : null};
    if (v.pelvicMass && far) return {p:far, n:'mass', mark:[f[0].userData.info?.n || 'Mass', far]};
    if ((v.kid?.tumor || v.abscess || v.haematoma) && far) return {p:far, n:'kidney', side, mark:[f[0].userData.info?.n, far]};
    const R = S.byK.kidR.c0, L = S.byK.kidL.c0; if (side === 'R' || side === 'L') return {p:(side === 'R' ? R : L).clone(), n:'kidney', side};
    return {p:R.clone().lerp(L, 0.5), n:'both kidneys', both:1}; };
  let mats0 = null;   // liver, spleen and bowel are thin glass in this simulator: solid while the body is cut
  const glass = on => { if (!on && !mats0) { mats0 = new Map(); for (const p of S.parts) if (p.c === 'organ' && p.mesh && !mats0.has(p.mesh.material)) { const m = p.mesh.material; mats0.set(m, [m.opacity, m.depthWrite]); m.opacity = 1; m.depthWrite = true; } }
    else if (on && mats0) { for (const [m, o] of mats0) [m.opacity, m.depthWrite] = o; mats0 = null; } };
  const cutHere = c => {
    stopTravel(); if (!cut0) cut0 = {layer:{...S.layer}, focus:S.focus && S.focus.src}; C.setLevel('body', true); if (S.focus) C.setFocus(null); C.outline([]); C.highlight(null); C.glow(null);
    for (const k of Object.keys(S.layer)) S.layer[k] = true; C.applyLayers(); glass(false); const q = cutSpot(c), at = q.p.y, T3 = C.THREE; cut0.q = q;
    C.get().renderer.clippingPlanes = [new T3.Plane(new T3.Vector3(0, -1, 0), at)]; for (const q of S.parts) if (q.mesh && /kidney/i.test(q.n || '') && (q.mesh.userData.cysts || false) !== (UI.caseId === 'adpkd')) { q.mesh.userData.cysts = UI.caseId === 'adpkd'; window.CutCap?.forget(q.mesh); }
    window.CutCap?.set(true);
    const low = at < 92, t = new T3.Vector3(q.both || low ? 0 : q.p.x * 0.35, at, low ? 5 : 8), d = (q.both || low ? 48 : 45) * (C.get().camera.aspect < 1.1 ? 1.35 : 1);
    C.flyTo(t, t.clone().add(new T3.Vector3(0, 0.9, 0.52).normalize().multiplyScalar(d)), false);
    window.CutStep.show({id:c.id, ax:'y', at, p:[q.p.x, at, q.p.z], R:q.both ? 15 : 11, marks:q.mark ? [[q.mark[0], new T3.Vector3(q.mark[1].x, at, q.mark[1].z)]] : [], parts:() => S.parts.filter(p => !p.kz && p.c !== 'gerota')});
    window.CutMuscle?.show({unpack:() => import('./meshpack.js?v=995'), root:C.G.body, ax:'y', at, own:/oblique|latissimus|rectus abdominis|iliacus|obturator internus|psoas major|transversus abdominis|quadratus lumborum|multifidus|diaphragm/i}).catch(e => console.warn('muscles', e)); };
  const cutSpot0 = c => { const v = c.vis || {}; return /^b_(tz|pz)$/.test(c.focus || '') ? 'prostate' : c.level === 'bladder' || c.focus === 'bladder' || v.bladder && !v.stones ? 'bladder' : v.graft ? 'graft' : v.stones?.length ? 'stone' : 'kidney'; };
  const cutSay = c => { const w = cutSpot0(c), k = c.vis?.kid || {}, both = !(k.side === 'R' || k.side === 'L');
    return 'The 3D body is cut straight across at the level of the ' + ({prostate:'prostate', bladder:'bladder', graft:'transplanted kidney', stone:'stone', kidney:both ? 'kidneys' : (k.side === 'R' ? 'right' : 'left') + ' kidney'})[w] + ' and seen from above, front of the body at the bottom of the picture. '
      + (/bladder|prostate/.test(w) ? 'You see the pelvis as on a CT slice: the hip bones at the sides, the pubic bone in front, the rectum behind, and the vessels to the legs.' : w === 'graft' ? 'A transplanted kidney lies low in front, in the pelvis, close to the vessels to the leg and just under the abdominal wall, so it is easy to feel and to scan.' : 'The kidneys lie far back, beside the spine, on the big back muscles and wrapped in fat. That is why kidney pain is felt in the flank, and why a biopsy needle goes in from behind.' + (c.neph ? ' The filters of the nephrons (glomeruli) sit in the outer band, the cortex; the loops run down into the darker pyramids.' : ''))
      + (c.id === 'adpkd' ? ' Here both are far too big and packed with cysts: some hold clear fluid, some old blood, and only scraps of working kidney are left between them.' : '') + ' Turn it to look at the cut from other angles.'; };
  const uncut = () => { if (!cut0) return false; const o = cut0; cut0 = null; window.CutStep?.off(); window.CutMuscle?.hide(); C.get().renderer.clippingPlanes = []; window.CutCap?.set(false); glass(true); Object.assign(S.layer, o.layer); C.applyLayers(); if (o.focus) C.setFocus(...o.focus); return true; };
  const cutLeave = () => { if (uncut() && UI.case) show(); };
  { const w = setInterval(() => { if (window.CutCap) { clearInterval(w); if (!cut0) window.CutCap.set(false); } }, 200); }   // the painted cut faces are for this step only: the kidney close-ups have faces of their own
  window.__CUTCAP = {empty:1, kind:m => { const p = m.userData.part; if (!p) return /graft/.test(m.userData.info?.k || '') ? ['kidney', 0x9a4a38, 0x6a2220] : null; if (p.kz) return false; const n = p.n || ''; if (UI.caseId === 'adpkd' && /kidney/i.test(n) && !/fat|fascia/i.test(n)) return ['kidney', 0x9a4a38, 0x222a6a];      // polycystic: cutcap.js draws cysts when the second color is blue
    return p.c === 'uro' ? (/kidney/i.test(n) ? ['kidney', 0x9a4a38, 0x6a2220] : /ureter/i.test(n) ? ['hollow', 0xe0c0a8, 0x7a6a40] : /bladder/i.test(n) ? ['hollow', 0xd8b0a0, 0xd4c58a] : /urethra/i.test(n) ? ['hollow', 0xe0b0a8, 0x6a4a40] : /prostate/i.test(n) ? ['lob', 0xd8b0a0, 0xb08878] : /adrenal/i.test(n) ? ['organ', 0xd8a24a, 0x7a4a2a] : ['organ', 0xd8b89a, 0xb08a70])
      : p.c === 'organ' ? (/liver/i.test(n) ? ['organ', 0x7c2f24, 0x4a1a16] : /spleen/i.test(n) ? ['organ', 0x5a2238, 0x3a1424] : /pancreas/i.test(n) ? ['lob', 0xe0b98c, 0xb98a5a] : /gallbladder/i.test(n) ? ['hollow', 0x7d9a45, 0x33501a] : ['hollow', 0xd9938c, 0x5a2326])
      : p.c === 'pfat' ? ['fat', 0xe8c77a, 0xd9c08a] : p.c === 'gerota' ? false : p.c === 'pvein' ? ['hollow', 0xa98ab8, 0x3a1038] : null; }};
  window.__WALKACT = {
    labels:kind => { if (kind === 'cut') return window.CutStep ? window.CutStep.labels() : []; const c = UI.case, n = c && c.neph, out = []; if (!n || S.level !== 'nephron' || !N.tuft) return out;
      const T3 = window.__X3D.THREE, W = v => () => N.tuft.parent.localToWorld(v.clone()), norm = () => NACT.phase === 'normal';
      const mid = m => { if (!m) return null; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); return m.localToWorld(m.geometry.boundingSphere.center.clone()); };
      const seg = k => { const m = (N.segs[k] || [])[0]; return m ? () => mid(m) : null; };
      const add = (name, say, col, at) => { if (at && out.length < 6) out.push({name, col:() => (norm() ? '#7fe0a8' : col), at, say:() => (norm() ? 'Normal here (how it should be)' : say)}); };
      const g = n.gfr ?? 1;
      add('Glomerulus (the filter)', g < 0.2 ? 'Filtration has almost stopped' : g < 0.75 ? 'Filtering less: fluid moves slowly down the tubule' : g > 1.15 ? 'Filtering more than normal (hyperfiltration)' : 'Filtering at a normal rate', g < 0.75 ? '#ff7a6a' : g > 1.15 ? '#ffb04a' : '#7fe0a8', W(N.glomC));
      if (n.aff != null && n.aff !== 1) add('Afferent arteriole (blood in)', n.aff < 1 ? 'Narrowed: less blood reaches the filter' : 'Widened: more blood reaches the filter', '#ff7a6a', seg('aff'));
      if (n.eff != null && n.eff !== 1) add('Efferent arteriole (blood out)', n.eff < 1 ? 'Constricted: holds the pressure in the filter up' : 'Widened: the pressure in the filter falls', '#ffb04a', seg('eff'));
      if (n.gn) add('Bowman space', 'A crescent of cells grows here and squeezes the filter', '#ff5a4a', W(N.glomC.clone().add(new T3.Vector3(0.9, 0.9, 0))));
      if (n.atn) add('Proximal tubule', 'Tubule cells die and slough off; the debris forms muddy brown casts', '#c9a06a', seg('pct'));
      if (n.myo) add('Tubule', 'Dark pigment (myoglobin) casts block the tubule and injure its cells', '#b8703a', seg('pct'));
      if (n.rbc) add('Tubule', 'Red cell casts: red cells leaked through the damaged filter', '#ff5a4a', seg('dct') || seg('pct'));
      if (n.ain) add('Tissue between the tubules', 'White cells crowd in (interstitial nephritis)', '#e8e8ff', seg('tal') || seg('pct'));
      else if (n.wbc) add('Tubule', 'White cell casts', '#e8e8ff', seg('dct') || seg('pct'));
      if (n.obstruct) add('Collecting duct', 'Urine cannot drain: flow backs up and almost stops', '#ffb04a', seg('cd'));
      if (n.glu) add('Tubule fluid (yellow)', 'Glucose spills into the urine and drags water with it', '#ffe14a', seg('pct'));
      if (n.adh != null && n.adh >= 0.9) add('Collecting duct', 'ADH is high: water is pulled back and the urine is concentrated', '#6aa8ff', seg('cd'));
      else if (n.adh != null && n.adh <= 0.1) add('Collecting duct', 'No ADH effect: water stays in the tubule and dilute urine pours out', '#6aa8ff', seg('cd'));
      return out; },
    stop:() => { clearTimeout(NACT.timer); const c = UI.case; if (c && NACT.phase === 'normal') setNephState(c.neph || {}); NACT.id = null; NACT.phase = ''; }};
  const setup = () => {
    if (!window.WalkGen) return setTimeout(setup, 300);
    window.WalkGen.setup({sim:'renal', host:'#ccard > h2', current:() => UI.caseId, get:id => caseById(id),
      pics:c => window.StepScan?.pics([IMG[c.img]]),
      norm:c => ({sc:c.sc, title:c.n, story:c.story, v:{hr:c.v?.hr, sbp:c.v?.sbp, dbp:c.v?.dbp, rr:c.v?.rr, spo2:c.v?.spo2, temp:c.v?.temp},
        mech:[c.mech || c.sum, ...(TL[c.id] || []).slice(0, 3).map(s => Array.isArray(s) ? s[2] : s.x)].filter(Boolean).join(' '),
        find:c.find || [], signs:c.find || [], dx:c.dx || [], pearl:c.pearl,
        labs:Object.entries(c.lab || {}).map(([k, v]) => [({cr:'Creatinine', bun:'BUN', na:'Sodium', k:'Potassium', hco3:'HCO3', cl:'Chloride', glu:'Glucose', ca:'Calcium', phos:'Phosphate', mg:'Magnesium', hgb:'Hgb', ph:'pH', lac:'Lactate', ck:'CK', alb:'Albumin', wbc:'WBC', osm:'Osm', uo:'Urine mL/h'})[k] || k, v]),
        tx:(c.tx?.steps || []).map(s => s.filter(k => RTX[k])).filter(s => s.length).map(s => ({n:RTX[s[0]].n, why:RTX[s[0]].why || '', k:s[0], more:s.length > 1 ? ' At the same step: ' + s.slice(1).map(k => (window.TXFIT?.[c.id]?.[k]?.[0]) || RTX[k].n).join('; ') + '.' : ''})).map(t => ({...t, why:t.why + t.more}))}),
      tune:(steps, c, raw) => { if (window.CutStep && raw && S.byK.kidR) window.CutStep.add(steps, raw.id, {d:cutSay(raw), key:/bladder|prostate/.test(cutSpot0(raw)) ? ['fat', 'muscle', 'bone', 'gut', 'vein'] : ['kidney', 'fat', 'muscle', 'bone', 'organ', 'vein']}); },
      unfollow:cutLeave, close:cutLeave,
      sync:(sy, c) => {
        if (UI.caseId !== c.id) return; if (sy.k === 'cut') { nephHold(c); cutHere(c); return; } uncut(); const T = targets(c), first = re => T.find(g => re.test(g)); if (sy.k !== 'cause') nephHold(c);
        if (sy.k === 'wide' || sy.k === 'after') { stopTravel(); C.setLevel('body', true); show(); if ((c.level || 'body') !== 'body') C.setLevel('body', true); }
        else if (sy.k === 'cause') { const g = first(/^stop:/); if (!(g && stop(g.split(':')[1])) && !(c.focus && stop(c.focus))) show(); nephCause(c); }
        else if (sy.k === 'organ') { const g = first(/^(k|lv):/); stopTravel(); if (g) { const [k, v] = g.split(':'); if (k === 'k') focusKey(v); else C.setLevel(v); } else { C.setLevel('kidney', true); } }
        else if (sy.k === 'test') { stopTravel(); C.setLevel('kidney', true); }
        else if (sy.k === 'tx') { const gs = T.filter(g => /^stop:/.test(g)); if (gs.length) stop(gs[(sy.i || 0) % gs.length].split(':')[1]); else show(); }
        else show();
      }});
  };
  setup();
}
