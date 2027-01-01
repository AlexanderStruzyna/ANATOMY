// Page wiring: views, maps, tools, the Cases / Exam / Explore / About tabs, picking, labels, impulses and lesions in 3D.
import {upright, wholeBody} from '../fitview.js?v=1';
import {names} from '../names.js?v=2';
import * as C from './core.js?v=977';
window.__simC = C;   // shared bodyctl.js (travel bar, skin double-tap, vitals size) reads the camera through this
import {ROOTS, ri, ROOT_INFO, DERM_COL, CUT_COL, CUT_NERVE, MUSC, NERVES, REFLEX, RX_ORDER, KEY_MUSCLES, EXTRA_MUSCLES, CRANIAL, motorRoute, sensRoute} from './data.js?v=977';
import {evaluate, MOD, GRADE, rxText, sensWord, family, siteU} from './lesion.js?v=1191';
import {GROUPS, CASES, byId, TX as NTX} from './cases.js?v=1191';
import {TID} from './tidbits.js?v=977';
import {IMG, imgsFor} from './images.js?v=977';
import {popup} from './xsec.js?v=977';
import {CASEMORE} from './casemore.js?v=977';
import {vitals, hasVitals, whyTx} from './casefit.js?v=1191';
import {XCATS, XP} from './examdata.js?v=977';
import * as STG from './stage3d.js?v=1191';
import {ACT} from './stagecases.js?v=977';
const {THREE, S} = C;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (t, a = {}, ...kids) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v); } for (const k of kids) if (k != null) e.append(k); return e; };
const Q = new URLSearchParams(location.search);
export const APP = {case:null, st:evaluate([]), map:'none', tool:'pin', labels:true, mod:'pt', xcat:'ks', xdots:true, xsel:null};
let XPOS = null; fetch('points.json?v=977').then(r => r.json()).then(j => { XPOS = j; showDots(); }).catch(() => {});
window.__APP = APP;
C.init($('#stage'));

// ---------------- views ----------------
export const VIEWS = {
  body:{n:'Whole body', t:[0, 86, 8], d:300, dir:[0, 0.05, 1], w:0},
  back:{n:'Back', t:[0, 100, 4], d:230, dir:[0, 0.08, -1], w:0.55},
  spine:{n:'Spine and cord', t:[0, 118, 4], d:125, dir:[0.45, 0.05, -1], w:0.6},
  bp:{n:'Brachial plexus', t:[-7, 135, 9], d:58, dir:[-0.25, 0.12, 1]},
  lsp:{n:'Lumbosacral plexus', t:[-4, 90, 8], d:70, dir:[-0.3, 0.05, 1]},
  head:{n:'Head and cranial nerves', t:[-1, 150, 10], d:42, dir:[-0.85, 0.12, 0.55]},
  arm:{n:'Arm', t:[-20, 104, 8], d:95, dir:[-0.15, 0, 1], w:0.6},
  hand:{n:'Hand', t:[-27, 75, 13], d:30, dir:[-0.2, 0, 1]},
  leg:{n:'Leg', t:[-7, 46, 7], d:150, dir:[-0.2, 0, 1], w:0.5},
  foot:{n:'Foot', t:[-8, 4, 10], d:38, dir:[-0.5, 0.7, 0.8]},
};
// on an upright screen: as close as the part allows, the whole body from top to bottom (../fitview.js)
const poseOf = v => { const cam = C.get().camera; return v.w === 0 ? wholeBody(v.dir, cam.fov, cam.aspect) : {t:[...v.t], d:upright(v.d, cam, v.w)}; };
export function view(k, side) {
  const v = VIEWS[k]; if (!v) return; const {t, d} = poseOf(v), dir = [...v.dir];
  if (side === 'L') { t[0] = -t[0]; dir[0] = -dir[0]; }
  C.flyTo(new THREE.Vector3(...t), d, new THREE.Vector3(...dir)); APP.view = k;
}
// a case opens on its lesion: keep the preset's angle, aim at the lesion marks and come close enough to see them
function caseView(c) {
  view(c.view, c.side); const v = VIEWS[c.view]; if (!v) return;
  const ms = C.getMarks(); if (!ms.length || ['head', 'hand', 'foot'].includes(c.view)) return;
  const cen = new THREE.Vector3(); ms.forEach(m => cen.add(m.position)); cen.divideScalar(ms.length);
  let R = 0; ms.forEach(m => { R = Math.max(R, m.position.distanceTo(cen)); });
  const dir = new THREE.Vector3(...v.dir); if (c.side === 'L') dir.x = -dir.x;
  const near = c.view === 'spine' ? 70 : ['bp', 'lsp'].includes(c.view) ? 50 : 58;
  C.flyTo(cen, upright(Math.min(v.d, Math.max(R * 3.2, near)), C.get().camera), dir);
}
for (const [k, v] of Object.entries(VIEWS)) $('#views').append(el('button', {class:'btn', on:{click:() => view(k, APP.case?.side)}}, v.n));

// ---------------- maps ----------------
const MAPS = [['none', 'Plain'], ['derm', 'Dermatomes'], ['cut', 'Cutaneous nerves'], ['myo', 'Myotomes'], ['def', 'Sensory loss'], ['weak', 'Weakness']];
for (const [k, n] of MAPS) $('#maps').append(el('button', {class:'btn', 'data-map':k, 'aria-pressed':k === 'none', on:{click:() => setMap(k)}}, n));
const hex = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const DERMS = () => S.meta.derm, CUTS = () => S.meta.cut;
export function setMap(k) {
  APP.map = k; $$('#maps .btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.map === k));
  const D = DERMS(), CT = CUTS(); paintAll();
  if (['derm', 'cut', 'def'].includes(k)) { if (!S.layer.skin) { C.setLayer('skin', true); seeOn(!APP.case?.zoster && APP.tab !== 'exam'); APP.skinAuto = 1; syncLayerBoxes(); } }
  else if (APP.skinAuto && APP.tab !== 'exam') { C.setLayer('skin', false); APP.skinAuto = 0; syncLayerBoxes(); }
  if (k === 'myo' || k === 'weak') { if (!S.layer.muscle) { C.setLayer('muscle', true); APP.musAuto = 1; } } else if (APP.musAuto) { C.setLayer('muscle', false); APP.musAuto = 0; syncLayerBoxes(); }
  hud(); legend(); import('./keys.js?v=977').then(m => m.refreshKey(APP)).catch(() => {});
}
function paintAll() {
  const k = APP.map, D = DERMS(), CT = CUTS(), st = APP.st, sel = APP.selDerm;
  const zoster = APP.case?.zoster;
  if (k === 'derm') C.paintSkin((i, d, c, dist, side) => { const n = D[d]; const col = hex(DERM_COL[n] || '#888'); return sel ? (sel === n ? [...col, 0.95] : [0.5, 0.5, 0.5, 0.25]) : [...col, 0.85]; });
  else if (k === 'cut') C.paintSkin((i, d, c) => sel ? (sel === CT[c] ? [...hex(CUT_COL[c % CUT_COL.length]), 0.95] : [0.5, 0.5, 0.5, 0.25]) : [...hex(CUT_COL[c % CUT_COL.length]), 0.85]);
  else if (k === 'def') C.paintSkin((i, d, c, dist, side) => { const v = st.sens(D[d], CT[c], side, dist)[APP.mod]; return v === 2 ? null : v === 1 ? [1, 0.62, 0.1, 0.8] : [0.9, 0.1, 0.08, 0.88]; });
  else if (zoster) C.paintSkin((i, d, c, dist, side) => { if (D[d] !== zoster || side !== APP.case.les[0].side) return null; const p = S.skin.geo.attributes.position.array; const n = Math.sin(p[i * 3] * 7.1) * Math.sin(p[i * 3 + 1] * 6.3) * Math.sin(p[i * 3 + 2] * 5.7); return n > 0.25 ? [0.95, 0.85, 0.8, 0.95] : [0.85, 0.25, 0.25, 0.7]; });
  else C.paintSkin(null);
  // muscles
  if (k === 'myo') C.paintMuscles(p => { const m = MUSC[p.base]; if (!m) return 0x555555; const r = m.r[0]; return DERM_COL[r] || (r === 'VII' ? '#dcbeff' : r === 'V' ? '#aaffc3' : 0x555555); });
  else if (k === 'weak' || (APP.case && S.layer.muscle)) C.paintMuscles(p => { const g = st.motor[p.base]?.[p.side === 'M' ? 'R' : p.side]; return g == null || g === 5 ? null : g >= 4 ? 0xe08a2c : g === 3 ? 0xd9c23a : g === 2 ? 0x9b6bd6 : g === 1 ? 0x4a5a78 : 0x2a2f3a; });
  else C.paintMuscles(null);
}
function legend() {
  const box = $('#maplegend'); if (!box) return; box.innerHTML = '';
  if (APP.map === 'derm') {
    box.append(el('p', {class:'small'}, 'Tap a dermatome to see only it. Colors repeat every 10 levels, so read the labels.'));
    const g = el('div', {class:'dmkey'}); for (const d of DERMS()) { const b = el('button', {style:`background:${DERM_COL[d]}`, 'aria-pressed':APP.selDerm === d, on:{click:() => { APP.selDerm = APP.selDerm === d ? null : d; paintAll(); legend(); derLabel(d); }}}, d); g.append(b); } box.append(g);
    if (APP.selDerm && ROOT_INFO[APP.selDerm === 'S4-5' ? 'S4' : APP.selDerm]?.kp) box.append(el('div', {class:'note'}, el('b', {}, APP.selDerm + ' key point: '), ROOT_INFO[APP.selDerm === 'S4-5' ? 'S4' : APP.selDerm].kp));
  } else if (APP.map === 'cut') {
    box.append(el('p', {class:'small'}, 'Peripheral nerve fields. Tap one to isolate it. Compare with the dermatome map: a root and a nerve lesion give different shapes.'));
    const g = el('div', {style:'display:flex;flex-wrap:wrap;gap:4px'}); CUTS().forEach((n, i) => g.append(el('button', {class:'btn sm', style:`border-color:${CUT_COL[i % CUT_COL.length]}`, 'aria-pressed':APP.selDerm === n, on:{click:() => { APP.selDerm = APP.selDerm === n ? null : n; paintAll(); legend(); }}}, n))); box.append(g);
  } else if (APP.map === 'def') {
    box.append(el('div', {class:'seg'}, ...Object.entries({pt:'Pain/temp', lt:'Light touch', vp:'Vibration/position'}).map(([k, n]) => el('button', {class:'btn sm', 'aria-pressed':APP.mod === k, on:{click:() => { APP.mod = k; paintAll(); legend(); hud(); }}}, n))));
    box.append(el('div', {class:'legend'}, el('span', {}, el('i', {style:'background:#e51a14'}), 'absent'), el('span', {}, el('i', {style:'background:#ff9e1a'}), 'reduced'), el('span', {}, el('i', {style:'background:#d9a88c'}), 'normal')));
  } else if (APP.map === 'weak') box.append(el('div', {class:'legend'}, ...[['#2a2f3a', '0'], ['#4a5a78', '1'], ['#9b6bd6', '2'], ['#d9c23a', '3'], ['#e08a2c', '4'], ['#8e3b32', '5 normal']].map(([c, n]) => el('span', {}, el('i', {style:`background:${c}`}), n))));
  else if (APP.map === 'myo') box.append(el('p', {class:'small'}, 'Each muscle is colored by its main root (same colors as the dermatome key). Tap a muscle for its nerve, roots and test.'));
}

// ---------------- tools ----------------
const tools = $('#tools');
function tbtn(label, title, fn, pressed) { const b = el('button', {class:'btn', title, 'aria-pressed':pressed == null ? undefined : String(!!pressed), on:{click:() => fn(b)}}, label); if (pressed == null) b.removeAttribute('aria-pressed'); tools.append(b); return b; }
const bSee = tbtn('See-through skin', 'Make the skin translucent', b => { C.setSee(!S.see); b.setAttribute('aria-pressed', !!S.see); }, false);
function seeOn(v) { C.setSee(v); bSee.setAttribute('aria-pressed', !!v); }
tbtn('Ghost bones', 'Make the skeleton translucent to see the cord and roots', b => { C.setGhost(!S.ghost); b.setAttribute('aria-pressed', !!S.ghost); }, false);
const bCut = tbtn('Open the spine', 'Cut away the back of the spine to show the cord, cauda equina and roots', b => setSpineCut(!APP.cut), false);
tbtn('Labels', 'Show names on highlighted nerves', b => { APP.labels = !APP.labels; b.setAttribute('aria-pressed', APP.labels); }, true);
tbtn('🎨 Key', 'Color key: nerves, lesions, maps, MRC power grades, reflex grades', () => import('./keys.js?v=977').then(m => m.openKey(APP)));
tbtn('⚡ Impulse', 'Send a motor impulse from the cord down every nerve', () => demoImpulse());
tbtn('Cord section', 'Open the spinal cord cross-section', () => import('./xsec.js?v=977').then(m => m.openX(APP)));
tbtn('Plexus map', 'Open the brachial and lumbosacral plexus diagram', () => import('./xsec.js?v=977').then(m => m.openP(APP)));
tbtn('↺ Reset', 'Clear the case, maps and highlights and return to the whole body', () => reset());
function setSpineCut(on) {
  APP.cut = on; bCut.setAttribute('aria-pressed', on);
  // a coronal plane just behind the cord: everything behind it (laminae, back muscles, skin) is removed
  if (on) { C.setCut(true, new THREE.Vector3(0, 0, 1), -3.0); if (!S.ghost) C.setGhost(false); S.noDura = false; }
  else C.setCut(false);
  $('#cutrow').classList.toggle('on', on); C.applyLayers();
}
$('#cutd').addEventListener('input', e => { C.setCut(true, new THREE.Vector3(0, 0, 1), -(+e.target.value)); });
$('#cutd').min = -12; $('#cutd').max = 14; $('#cutd').value = 3; $('#cutname').textContent = 'Cut depth';

// hide panel, full view, drawer (same pattern as the other simulators)
{
  const tab = el('button', {id:'pnlTab', title:'Hide or bring back the side panel'}); $('#stage').append(tab);
  const btn = tbtn('Hide panel', 'Hide or bring back the side panel', () => setPanel(!document.body.classList.contains('pcol')));
  btn.id = 'bPanel';
  function setPanel(hide) {
    document.body.classList.toggle('pcol', hide); try { localStorage.setItem('ns.pcol', hide ? '1' : '0'); } catch (e) {}
    tab.textContent = hide ? '‹ Show panel' : 'Hide panel ›'; btn.textContent = hide ? 'Show panel' : 'Hide panel'; btn.setAttribute('aria-pressed', hide);
    if (hide) document.body.classList.remove('drawer'); setTimeout(() => dispatchEvent(new Event('resize')), 60);
  }
  tab.onclick = () => setPanel(!document.body.classList.contains('pcol'));
  let h0 = false; try { h0 = localStorage.getItem('ns.pcol') === '1'; } catch (e) {} setPanel(h0);
  $('#bbig').onclick = () => { const on = !document.body.classList.contains('full'); document.body.classList.toggle('full', on); $('#bbig').setAttribute('aria-pressed', on); $('#bbig').textContent = on ? '⛶ Exit full view' : '⛶ Full view'; if (!on) document.body.classList.remove('drawer', 'bare'); setTimeout(() => dispatchEvent(new Event('resize')), 60); };
  $('#bmenu').onclick = () => document.body.classList.toggle('drawer');
  $('.dx').onclick = () => document.body.classList.remove('drawer');
  $('#bbare').onclick = () => { const on = document.body.classList.toggle('bare'); $('#bbare').setAttribute('aria-pressed', on); setTimeout(() => dispatchEvent(new Event('resize')), 60); };
  // drag the splitter to resize the panel
  const sp = $('#asplit'); let x0 = null, w0 = 0;
  sp.addEventListener('pointerdown', e => { x0 = e.clientX; w0 = $('aside').offsetWidth; sp.setPointerCapture(e.pointerId); });
  sp.addEventListener('pointermove', e => { if (x0 == null) return; const w = Math.max(300, Math.min(innerWidth * 0.6, w0 + x0 - e.clientX)); document.querySelector('.wrap').style.setProperty('--aw', w + 'px'); });
  sp.addEventListener('pointerup', () => { x0 = null; dispatchEvent(new Event('resize')); });
}

// ---------------- tabs ----------------
$$('.tab').forEach(t => t.onclick = () => { $$('.tab').forEach(x => x.setAttribute('aria-selected', x === t)); $$('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + t.dataset.p)); const was = APP.tab; APP.tab = t.dataset.p; if (APP.tab === 'exam') { const near = STG.active(); stageOff(); if (near) view('body'); } else if (was === 'exam' && APP.case) stageOn(APP.case); showDots(); if (t.dataset.p === 'exam') { if (!S.layer.skin) { C.setLayer('skin', true); APP.skinAuto = 1; syncLayerBoxes(); } seeOn(false); } if (t.dataset.p === 'quiz') import('./quiz.js?v=1191').then(m => m.renderQuiz(APP)); if (t.dataset.p === 'chal') import('./treat.js?v=1191').then(m => m.renderTreat(APP)); hud(); });
export function openTab(p) { $(`.tab[data-p="${p}"]`)?.click(); }

// ---------------- cases tab ----------------
function renderCases() {
  const p = $('#p-cases'); p.innerHTML = '';
  p.append(el('h2', {}, 'Cases'), el('p', {class:'small'}, `${CASES.length} cases. Pick one: the lesion appears on the body, the skin and muscles show the deficit, and the Bedside exam tab lets you test it yourself.`));
  p.append(el('input', {type:'search', placeholder:'Search cases (e.g. foot drop, C6, GBS)', on:{input:e => filterCases(e.target.value)}}));
  const box = el('div', {id:'caselist'}); p.append(box);
  for (const [g, gn] of GROUPS) {
    const list = CASES.filter(c => c.g === g); if (!list.length) continue;
    const d = el('details', {class:'grp', 'data-g':g}, el('summary', {}, gn, el('span', {class:'n'}, String(list.length))));
    const cl = el('div', {class:'cplist'});
    for (const c of list) cl.append(el('button', {class:'btn cbtn', 'data-id':c.id, 'aria-pressed':'false', on:{click:() => loadCase(c.id, {jump:1})}}, c.t, el('small', {}, c.sum)));
    d.append(cl); box.append(d);
  }
  p.append(el('div', {id:'casebox'}));
}
function filterCases(q) {
  q = q.toLowerCase().trim();
  for (const d of $$('#caselist details')) { let any = 0; for (const b of d.querySelectorAll('.cbtn')) { const c = byId[b.dataset.id]; const hit = !q || SMARTFIND.test(q, c.t + ' ' + c.sum + ' ' + c.story + ' ' + c.key.join(' ')); b.style.display = hit ? '' : 'none'; any |= hit; } d.style.display = any ? '' : 'none'; if (q && any) d.open = true; }
}

window.__simCases = () => CASES.map(c => [c.id, (c.n || c.title || c.t || c.name || c.id)]);   // case list for ../crosslink.js (tools/crosslink)
// case builder (../casebuild.js + buildkit*.js): a build rides on one of these cases and replaces its lesion while it is open
let cbReady = false;
window.__simBuild = {ready: () => cbReady, get: id => byId[id], cur: () => APP.case?.id, list: () => CASES.map(c => c.id), load(id) { loadCase(id); }};
export function loadCase(id, opts = {}) {
  window.__cbLeave && window.__cbLeave();
  setTimeout(() => window.CrossSim && window.CrossSim.open(id), 0);
  const c = byId[id]; if (!c) return;
  APP.case = c; c.side = c.les[0]?.side === 'L' ? 'L' : 'R';
  APP.st = evaluate(c.les, {phase:c.phase || 'chronic'});
  $$('#caselist .cbtn').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  const d = $(`#caselist details[data-g="${c.g}"]`); if (d) d.open = true;
  STG.stop(true); show3D(c); renderCaseBox(); renderExam();
  setMap('none'); if (APP.cut && !opts.keepCut) setSpineCut(false);
  if (APP.tab !== 'exam') stageOn(c, {noView:opts.noView}); else if (c.view && !opts.noView) caseView(c);
  import('./xsec.js?v=977').then(m => m.refresh(APP));
  if (APP.tab === 'chal') import('./treat.js?v=1191').then(m => m.renderTreat(APP));
  if (opts.jump) jumpToCase();
  import('./keys.js?v=977').then(m => m.refreshKey(APP)).catch(() => {});
}
// picking a case from the list jumps straight to its details (the box below the list), on phones and computers
function jumpToCase() {
  const b = $('#casebox'); if (!b || !b.firstChild) return;
  requestAnimationFrame(() => { b.scrollIntoView({block:'start', behavior:'smooth'}); b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); });
}
function renderCaseBox() {
  const c = APP.case, st = APP.st, b = $('#casebox'); b.innerHTML = ''; if (!c) return;
  b.append(el('div', {class:'bar cnav'}, el('button', {class:'btn sm', on:{click:() => { $('#caselist').scrollIntoView({block:'start', behavior:'smooth'}); }}}, '↑ All cases'),
    innerWidth <= 960 ? el('button', {class:'btn sm', on:{click:() => $('#stage').scrollIntoView({block:'start', behavior:'smooth'})}}, '👁 See the body') : null,
    el('button', {class:'btn sm', on:{click:() => import('./keys.js?v=977').then(m => m.openKey(APP, 'mrc'))}}, '🎨 Color and MRC key')));
  b.append(el('h2', {}, c.t), el('p', {}, c.story));
  if (c.tx) b.append(el('button', {class:'btn sm jumptx', style:'margin:0 0 8px;padding:.3em .75em;font-size:.85em', title:'Skip the reading and go straight to treating this patient', on:{click:() => { openTab('chal'); import('./treat.js?v=1191').then(m => m.treatNow(APP)); }}}, '🎯 Jump to treat'));
  const row = el('div', {class:'bar'},
    el('button', {class:'btn go', on:{click:() => { stageOn(c); if (innerWidth <= 960) $('#stage').scrollIntoView({block:'start', behavior:'smooth'}); }}}, 'Show the lesion'),
    el('button', {class:'btn', on:{click:() => openTab('exam')}}, '🔨 Examine'),
    el('button', {class:'btn', on:{click:() => openTab('chal')}}, '🎯 Treat'),
    c.les.some(l => l.type === 'cord' || l.type === 'roots') ? el('button', {class:'btn', on:{click:() => import('./xsec.js?v=977').then(m => m.openX(APP))}}, 'Cord section') : null,
    c.les.some(l => l.type === 'plexus' || (l.type === 'root' && /^C|^T1/.test(l.level))) ? el('button', {class:'btn', on:{click:() => import('./xsec.js?v=977').then(m => m.openP(APP))}}, 'Plexus map') : null);
  b.append(row);
  if (imgsFor('case:' + c.id).length) { const pi = el('div', {class:'pimg'}); b.append(el('h3', {}, '🩻 Real imaging'), pi); showImgs(pi, 'case:' + c.id); }
  b.append(el('h3', {}, 'What to know'), el('ul', {}, ...c.key.map(k => el('li', {}, k))));
  const dm = CASEMORE[c.id];
  if (dm) b.append(el('h3', {}, 'How it happens'), el('p', {}, dm.m), el('h3', {}, 'On examination'), el('ul', {}, ...dm.ex.map(k => el('li', {}, k))), el('h3', {}, 'What to expect'), el('p', {}, dm.co));
  b.append(el('h3', {}, 'Findings'), findings());
  if (c.brain) b.append(el('p', {class:'small'}, 'For the brain itself (stroke, bleeds, herniation) open the Brain simulator from the Simulators menu.'));
}
function findings() {
  const st = APP.st, box = el('div');
  const asia = isncsci(); if (asia) box.append(el('div', {class:'note gold'}, el('b', {}, 'ISNCSCI: '), asia.txt));
  // weak muscles grouped by grade
  const weak = Object.entries(st.motor).flatMap(([m, o]) => ['R', 'L'].filter(s => o[s] < 5).map(s => [m, s, o[s], o['umn' + s]])).sort((a, b) => a[2] - b[2]);
  if (weak.length) {
    const t = el('table', {class:'t'}, el('tr', {}, el('th', {}, 'Muscle'), el('th', {}, 'Side'), el('th', {}, 'MRC')));
    for (const [m, s, g, u] of weak.slice(0, 14)) t.append(el('tr', {}, el('td', {}, cap(m) + (u ? ' (UMN)' : '')), el('td', {}, s === 'R' ? 'Right' : 'Left'), el('td', {}, el('span', {class:'grade g' + g}, String(g)))));
    box.append(t, mrcMini()); if (weak.length > 14) box.append(el('p', {class:'small'}, `…and ${weak.length - 14} more. Turn on the Weakness map to see them all.`));
  } else box.append(el('p', {class:'small'}, 'Power normal.'));
  const rx = RX_ORDER.filter(r => st.reflex[r] && (st.reflex[r].R !== 2 || st.reflex[r].L !== 2));
  if (rx.length || st.plantar.R !== 'down' || st.plantar.L !== 'down') box.append(el('p', {}, el('b', {}, 'Reflexes: '), rx.map(r => `${REFLEX[r].n} R ${rxShort(st.reflex[r].R)} L ${rxShort(st.reflex[r].L)}`).join('; ') + (rx.length ? '; ' : '') + `plantars R ${st.plantar.R} L ${st.plantar.L}`));
  if (st.signs.length) box.append(el('ul', {}, ...st.signs.map(s => el('li', {}, s))));
  return box;
}
function mrcMini() {
  return el('div', {class:'legend mrcmini'}, el('b', {}, 'MRC: '), ...[0, 1, 2, 3, 4, 5].map(g => el('span', {title:GRADE[g]}, el('span', {class:'grade g' + g}, String(g)), ' ' + ['none', 'flicker', 'no gravity', 'vs gravity', 'some resistance', 'normal'][g])),
    el('button', {class:'btn sm', style:'min-height:26px', on:{click:() => import('./keys.js?v=977').then(m => m.openKey(APP, 'mrc'))}}, 'Full key'));
}
const rxShort = g => ['0', '1+', '2+', '3+', '4+'][g];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// ---------------- ISNCSCI (sensory, motor and neurological level, AIS grade) ----------------
const ISN_D = ['C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2', 'S3', 'S4-5'];
function dermStatus() {   // majority status per dermatome and side over the skin points of that dermatome
  const st = APP.st, D = DERMS(), CT = CUTS(), a = S.skin.attr, pos = S.skin.geo.attributes.position.array, acc = {};
  for (let i = 0; i < a.length / 3; i += 3) { const d = D[a[i * 3]], side = pos[i * 3] < 0 ? 'R' : 'L'; const s = st.sens(d, CT[a[i * 3 + 1]], side, a[i * 3 + 2]); const k = d + side; const o = acc[k] ||= {n:0, pt:0, lt:0}; o.n++; o.pt += s.pt; o.lt += s.lt; }
  const out = {}; for (const [k, o] of Object.entries(acc)) out[k] = {pt:Math.round(o.pt / o.n), lt:Math.round(o.lt / o.n)}; return out;
}
function isncsci() {
  const c = APP.case; if (!c || !c.les.some(l => l.type === 'cord' || (l.type === 'roots' && (l.saddle || l.bladder)))) return null;   // the score is for the cord and the cauda equina, not for a few sore roots
  const ds = dermStatus(), st = APP.st, lv = {};
  for (const s of ['R', 'L']) {
    let sl = 'S4-5'; for (let i = 0; i < ISN_D.length; i++) { const o = ds[ISN_D[i] + s]; if (!o || o.pt < 2 || o.lt < 2) { sl = ISN_D[Math.max(0, i - 1)]; break; } }
    let ml = null; const km = KEY_MUSCLES.map(([r, n, ms]) => [r, Math.max(...ms.map(m => st.motor[m]?.[s] ?? 5))]);
    // motor level: lowest key muscle >= 3 with all above 5; outside the key muscle ranges use the sensory level
    for (let i = 0; i < km.length; i++) { const [r, g] = km[i]; if (g >= 3 && km.slice(0, i).every(x => x[1] === 5)) ml = r; if (g < 3 || (i > 0 && km[i - 1][1] < 5)) break; }
    if (!ml || (ri(sl) < ri('C5'))) ml = sl; if (km.every(x => x[1] === 5)) ml = ri(sl) >= ri('T1') && ri(sl) < ri('L2') ? sl : ml;
    if (km[4][1] === 5 && ri(sl) > ri('T1') && ri(sl) < ri('L2')) ml = sl;
    lv[s] = {sl, ml};
  }
  const nli = [lv.R.sl, lv.R.ml, lv.L.sl, lv.L.ml].sort((a, b) => ri(a) - ri(b))[0];
  const s45 = ds['S4-5R'] || {pt:2, lt:2}, s45l = ds['S4-5L'] || {pt:2, lt:2}, dap = (st.motor['external anal sphincter']?.R ?? 5) > 0;
  const sacSens = s45.pt + s45.lt + s45l.pt + s45l.lt > 0;
  let ais = 'E';
  const below = KEY_MUSCLES.filter(([r]) => ri(r) > ri(nli)).flatMap(([r, n, ms]) => ['R', 'L'].map(s => Math.min(...ms.map(m => st.motor[m]?.[s] ?? 5))));
  const allNormal = KEY_MUSCLES.every(([r, n, ms]) => ['R', 'L'].every(s => ms.every(m => (st.motor[m]?.[s] ?? 5) === 5))) && Object.values(ds).every(o => o.pt === 2 && o.lt === 2);
  if (allNormal) ais = 'E';
  else if (!sacSens && !dap) ais = 'A';
  else if (!dap && below.every(g => g === 0)) ais = 'B';
  else ais = below.filter(g => g >= 3).length >= below.length / 2 ? 'D' : 'C';
  const shock = st.spinalShock ? ' In the acute phase (spinal shock) reflexes are absent; the grade is provisional until 72 h.' : '';
  return {nli, ais, txt:`Sensory level R ${lv.R.sl}, L ${lv.L.sl}; motor level R ${lv.R.ml}, L ${lv.L.ml}; neurological level ${nli}; AIS ${ais}.` + shock};
}

// ---------------- 3D lesion display ----------------
// branches that leave a damaged nerve below the lesion share its fate (branches above it are spared)
function branchU(pob, p0) { let best = 0, bd = 1e9; for (let i = 0; i <= 40; i++) { const d = pob.curve.getPointAt(i / 40).distanceToSquared(p0); if (d < bd) { bd = d; best = i / 40; } } return best; }
function distalOf(k, side, u, col, spare = []) {
  const pob = S.nerves[k + '_' + side]; if (!pob) return;
  for (const ob of S.nerveList) if (ob.d.par === k && ob.d.side === side && !ob.state && ob.d.k !== pob.d.k) {
    if (u > 0 && branchU(pob, new THREE.Vector3(...ob.d.pts[0])) < u - 0.06 || spare.some(m => ob.d.n.endsWith(m.replace(/^\w+ head of /, '')))) continue;
    C.setNerveState(ob.d.k, [{from:0, to:1, col}]); distalOf(ob.d.k.replace(/_[RL]$/, ''), side, 0, col, spare);
  }
}
// does nerve f leave the sick nerve below its injured place?
function belowSite(f, nv) {
  const u = siteU(nv); let ob = S.nerves[f + '_' + nv.side];
  for (let i = 0; i < 7 && ob; i++) { const p = ob.d.par && (S.nerves[ob.d.par + '_' + nv.side] || S.nerves[ob.d.par]); if (!p) return true; if (p.d.k === nv.k + '_' + nv.side) return branchU(p, new THREE.Vector3(...ob.d.pts[0])) >= u - 0.06; ob = p; }
  return true;
}
function show3D(c) {
  C.clearNerveStates(); C.clearMarks(); C.paintCord(null); C.highlight([]);
  const st = APP.st, hl = new Set(c?.hl || []); (c?.hlx || []).forEach(k => hl.add(k));
  for (const nv of st.nerveVis) {
    const k = nv.k + '_' + nv.side, u = siteU(nv), ob = S.nerves[k]; if (!ob) continue;
    const distal = nv.kind === 'cut' ? C.STATE_COL.dist : nv.kind === 'demy' ? C.STATE_COL.demy : C.STATE_COL.comp;
    C.setNerveState(k, [{from:u - 0.03, to:u + 0.03, col:C.STATE_COL.les}, {from:u + 0.03, to:1, col:distal}]);
    for (const f of family(nv.k)) if (f !== nv.k) { const kk = f + '_' + nv.side; if (!S.nerves[kk] || !belowSite(f, nv)) continue; C.setNerveState(kk, [{from:0, to:1, col:distal}]); }
    C.mark(ob.curve.getPointAt(Math.min(1, Math.max(0, u))), 0xff3b30, 1.0);
    for (const f of family(nv.k)) if (S.nerves[f + '_' + nv.side] && (f === nv.k || belowSite(f, nv))) distalOf(f, nv.side, f === nv.k ? u : 0, distal, nv.spare);
  }
  for (const rv of st.rootVis) for (const sd of ['d', 'v']) { const k = `root_${rv.level}_${sd}_${rv.side}`; if (S.nerves[k]) C.setNerveState(k, [{from:0.55, to:1, col:C.STATE_COL.comp}]); const sn = S.nerves[`sn_${rv.level}_${rv.side}`]; if (sn) C.setNerveState(sn.d.k, [{from:0, to:1, col:C.STATE_COL.comp}]); }
  if (c?.disc) { const [lv, side] = c.disc; const f = S.N.foramina[nextRoot(lv) + side]; if (f) C.mark(new THREE.Vector3(f[0] * 0.55, f[1] + (lv[0] === 'C' ? 0 : 0.2), f[2] + 0.4), 0xff7a1a, 0.75); }
  if (c?.mass) { const seg = S.N.seg; const y = vertY(c.mass); C.mark(new THREE.Vector3(0, y, canalZ(y) - 0.9), 0xff3b30, 1.4); }
  if (c?.ce) { for (const lv of ['L5', 'S1', 'S2', 'S3', 'S4', 'S5']) for (const s of ['R', 'L']) for (const sd of ['d', 'v']) { const k = `root_${lv}_${sd}_${s}`; if (S.nerves[k]) C.setNerveState(k, [{from:0.35, to:0.75, col:C.STATE_COL.les}, {from:0.75, to:1, col:C.STATE_COL.comp}]); }
    const y = vertY('L4') - 1.6; C.mark(new THREE.Vector3(0, y, canalZ(y) + 0.6), 0xff7a1a, 1.2); }
  if (st.cordVis) {
    const cv = st.cordVis, L = ri(cv.level), B = cv.to ? ri(cv.to) : L;
    C.paintCord(seg => { const i = ri(seg); if (i >= L && i <= B) return [1, 0.18, 0.12]; if (i > B && ['complete', 'anterior', 'incomplete'].includes(cv.syn)) return [0.72, 0.62, 0.6]; return null; });
    const y = S.N.seg[cv.level]?.y; if (y) C.mark(new THREE.Vector3(0, y, canalZ(y)), 0xff3b30, 1.1);
  }
  if (st.plexVis) { const pv = st.plexVis; const parts = {upper:['bp_root_C5', 'bp_root_C6', 'bp_ut', 'bp_ut_a', 'bp_ut_p'], middle:['bp_root_C7', 'bp_mt', 'bp_mt_a', 'bp_mt_p'], lower:['bp_root_C8', 'bp_root_T1', 'bp_lt', 'bp_lt_a', 'bp_lt_p', 'bp_mc']}[pv.part] || [];
    for (const k of parts) C.setNerveState(k + '_' + pv.side, [{from:0, to:1, col:C.STATE_COL.les}]);
    const down = {upper:['n_musc', 'n_ax', 'n_ss'], lower:['n_uln', 'n_med1', 'n_mcf'], middle:[]}[pv.part] || []; for (const k of down) { C.setNerveState(k + '_' + pv.side, [{from:0, to:1, col:C.STATE_COL.dist}]); distalOf(k, pv.side, 0, C.STATE_COL.dist); } }
  if (c?.gbs || c?.les.some(l => l.type === 'poly')) { const kind = c.les[0].kind; for (const ob of S.nerveList) { if (!['nerve', 'plexus', 'root', 'spinal', 'cranial'].includes(ob.d.g)) continue; if (kind === 'length' && !/n_(tib|cfn|dfn|sfn|sur|mpl|lpl|saph|med1|uln|pdig|pldig|ddig|mcal|srdd|dfnw|udcb|udb|lsc|scb)/.test(ob.d.k)) continue;
    const seg = []; for (let u = 0; u < 1; u += 0.12) seg.push({from:u + 0.02, to:u + 0.07, col:kind === 'length' ? C.STATE_COL.dist : C.STATE_COL.demy}); C.setNerveState(ob.d.k, kind === 'length' ? [{from:0.45, to:1, col:C.STATE_COL.dist}] : seg); } }
  if (c?.les.some(l => l.type === 'cn')) { const l = c.les.find(l => l.type === 'cn'); for (const ob of S.nerveList) if (ob.d.cn === l.cn && ob.d.side === l.side) C.setNerveState(ob.d.k, [{from:0, to:1, col:l.umn ? C.STATE_COL.ok || ob.base : C.STATE_COL.les}]); }
  C.highlight([...hl]);
  S.showParts = new Set(); if (c) for (const [m, o] of Object.entries(st.motor)) for (const s of ['R', 'L']) if (o[s] < 5) { const p = S.parts.find(p => p.c === 'muscle' && p.base === m && (p.side === s || p.side === 'M')); if (p) S.showParts.add(p); }
  if (!c || S.showParts.size > 60) S.showParts = new Set();
  C.applyLayers();
}
const nextRoot = lv => { const i = ri(lv); return lv[0] === 'C' ? ROOTS[i + 1] : ROOTS[i]; };   // disc below vertebra lv hits this root (posterolateral)
function vertY(v) { const i = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5'].indexOf(v); const pts = S.N.canal; return i < 0 ? 100 : interpY(i); }
function interpY(i) { // vertebral centres measured in the pack (see tools/canal.py): approximate from the canal table
  const Y = [148.1, 146.2, 144.6, 143.2, 142.0, 140.6, 139.2, 137.8, 136.0, 134.0, 131.8, 129.2, 126.6, 123.7, 120.8, 117.8, 115.0, 111.9, 108.6, 105.6, 102.8, 99.7, 96.8, 93.9]; return Y[i]; }
function canalZ(y) { const c = S.N.canal; for (let i = 0; i < c.length - 1; i++) if (y <= c[i][1] && y >= c[i + 1][1]) { const t = (c[i][1] - y) / (c[i][1] - c[i + 1][1]); return c[i][2] + (c[i + 1][2] - c[i][2]) * t; } return 5; }

// ---------------- the case on the body (stage3d.js) ----------------
// builds the real problem in 3D. The Exam tab needs a plain body to tap on, so the stage closes there and comes back on the other tabs
const stageHooks = {
  map:m => {   // m: the kind of feeling to draw on glass skin, null: back to the plain case
    const rash = STG.state()?.rash; if (m) APP.mod = m; APP.map = m ? 'def' : 'none';
    const on = !!m || !!rash; if (on !== S.layer.skin) { C.setLayer('skin', on); APP.skinAuto = on ? 1 : 0; syncLayerBoxes(); }
    C.skinGlass(on ? 1 : 0); if (on) C.setSee(true); if (m) paintAll(); else if (rash) paintRash(rash); else paintAll(); hud(); legend();
  },
  key:() => import('./keys.js?v=977').then(m => m.openKey(APP, '3d')),
  top:() => { const h = $('#hud'), c = $('#chip'); return Math.max(h.offsetHeight ? h.offsetTop + h.offsetHeight : 0, c.offsetTop + c.offsetHeight); }
};
function paintRash([root, side, old]) {
  const D = DERMS(), p = S.skin.geo.attributes.position.array;
  C.paintSkin((i, d, c, dist, s) => { if (D[d] !== root || s !== side) return null; const n = Math.sin(p[i * 3] * 7.1) * Math.sin(p[i * 3 + 1] * 6.3) * Math.sin(p[i * 3 + 2] * 5.7); return old ? [0.72, 0.5, 0.46, n > 0 ? 0.8 : 0.55] : n > 0.25 ? [0.95, 0.85, 0.8, 1] : [0.85, 0.2, 0.2, 0.85]; });
}
function stageOn(c, opts = {}) { show3D(c); C.clearMarks(); S.showParts = new Set(); C.setSee(false); STG.start(APP, c, stageHooks, {...opts, ready:() => stageHooks.map(null)}); if (STG.active()) stageHooks.map(null); hud(); }
function stageOff() { if (!STG.active()) return; STG.stop(); C.skinGlass(0); APP.map = 'none'; if (APP.case) show3D(APP.case); paintAll(); hud(); }

// ---------------- HUD (top-left chip and bottom notes) ----------------
function hud() {
  const c = APP.case;
  $('#chip').textContent = c ? c.t : '';
  const map = {none:'', derm:'Dermatomes: one color per spinal root', cut:'Cutaneous nerves: one color per peripheral nerve', myo:'Myotomes: muscles colored by main root', def:`Sensory loss: ${MOD[APP.mod]}`, weak:'Weakness: muscles colored by MRC grade'}[APP.map];
  $('#hud1').innerHTML = map ? `<b>Map</b> ${map}` : '';
  const v = c ? hudVitals(c) : ''; $('#hud2').innerHTML = v;
}
function hudVitals(c) {
  if (!hasVitals(c)) return /Neurogenic shock/.test(APP.st.signs.join(' ')) ? '<b>BP 82/44</b> · HR 46 · warm, dry feet' : '';   // a built case has no row of its own
  const v = vitals(c), more = {sci_t4:'flushed and sweating above T4', sci_t6:'warm, dry feet', gbs:'VC 1.4 L (20 mL/kg) · NIF -22', mg:'VC 1.2 L · NIF -18'}[c.id];
  const small = innerWidth < 600, o2 = !small || v.spo2 < 94, t = !small || v.tempF >= 100.4 || v.tempF < 96.5;   // a phone shows the last two only when they are off
  return `<b>BP ${v.bp}</b> · HR ${v.hr} · RR ${v.rr}` + (o2 ? ` · SpO₂ ${v.spo2}%` : '') + (t ? ` · ${v.tempF.toFixed(1)} °F` : '') + (more && !small ? ' · ' + more : '');
}

// ---------------- picking ----------------
// selection glow (shared selglow.js): the tapped nerve or part pulses cyan with an outline ring and a see-through ghost
let GLOW = null;
function glow(x, o) { if (!GLOW && window.SelGlow) GLOW = window.SelGlow(THREE); if (!GLOW) return; if (x) GLOW.show(x, o); else GLOW.clear(); }
C.on('pick', h => {
  if (!h) return glow(null);
  if (h.nerve) { const d = h.nerve; glow(S.nerveList.filter(o => o.d.n === d.n && o.d.side === d.side && o.mesh.visible).map(o => o.mesh), {px:4.5}); }
  else if (h.cord) glow(h.hit?.object || S.cord, {xray:0.15});
  else if (h.part && h.part.c !== 'skin' && h.hit) glow(h.hit.object);
  else glow(null);
});
{ const pb = $('#pick'); if (pb) new MutationObserver(() => { if (!pb.classList.contains('on')) glow(null); }).observe(pb, {attributes:true, attributeFilter:['class']}); }
C.on('pick', h => {
  const box = $('#pick'); if (!h) { box.classList.remove('on'); return; }
  let imgKey = null, tid = null, fly = null;
  if (APP.tab === 'exam' && h.part?.c === 'skin') return examSkin(h);
  let title = '', html = '', btns = [];
  if (h.nerve) {
    const d = h.nerve, base = d.k.replace(/_(R|L)$/, ''), info = NERVES[base];
    title = d.n + (d.side !== 'M' ? (d.side === 'R' ? ' (right)' : ' (left)') : '');
    if (d.roots) html += `<p><b>Roots:</b> ${d.roots.join(', ')}</p>`;
    if (d.g === 'root') html += `<p>${d.strand === 'd' ? 'Dorsal root: sensory fibers, cell bodies in the dorsal root ganglion.' : 'Ventral root: motor axons from anterior horn cells.'} ${ROOT_INFO[d.seg]?.kp ? 'Dermatome key point: ' + ROOT_INFO[d.seg].kp + '.' : ''}</p>`;
    if (d.g === 'spinal') html += `<p>Mixed spinal nerve in the intervertebral foramen, with its dorsal root ganglion. ${foramenText(d.seg)}</p>`;
    if (info) { html += `<p><b>Test:</b> ${info.test}</p>` + (info.inj ? `<p><b>Injured by:</b> ${info.inj}</p>` : ''); const ms = Object.entries(MUSC).filter(([m, x]) => family(base).has(x.n)).map(([m]) => m); if (ms.length) html += `<p class="small"><b>Supplies:</b> ${ms.slice(0, 16).join(', ')}${ms.length > 16 ? '…' : ''}</p>`; }
    if (d.cn) html += `<p>${CRANIAL[d.cn]?.f || ''}. <b>Test:</b> ${CRANIAL[d.cn]?.test || ''}</p>`;
    imgKey = base; tid = tidFor(base, d);
    if (!imgKey || !IMG[imgKey]) imgKey = d.cn ? 'cn' + d.cn : d.g === 'plexus' && /^bp_/.test(base) ? 'n_bp' : /^(lp_|sp_)/.test(base) ? (base[0] === 'l' ? 'n_lp' : 'n_sp') : d.g === 'auto' ? 'symp' : base;
    fly = () => { const b = C.centerOf([d.k]); return b.isEmpty() ? null : b; };
    btns.push(['⚡ Send impulse', () => pulseNerve(d)]); btns.push(['Highlight', () => C.highlight([d.k])]);
  } else if (h.cord) {
    const y = h.point.y; const seg = Object.entries(S.N.seg).reduce((b, [k, v]) => Math.abs(v.y - y) < Math.abs(b[1] - y) ? [k, v.y] : b, ['', 999])[0];
    title = 'Spinal cord: ' + seg + ' segment'; html = `<p>At this height the cord segment is <b>${seg}</b>, which lies about ${segVsVert(seg)}. The cord ends at the conus (about L1-L2); below that only roots (cauda equina).</p>`;
    btns.push(['Cross-section here', () => import('./xsec.js?v=977').then(m => { APP.xlevel = seg; m.openX(APP); })]);
    tid = TID._cord; imgKey = 'cord';
    fly = () => new THREE.Box3().setFromCenterAndSize(h.point, new THREE.Vector3(8, 14, 8));
  } else if (h.part) {
    const p = h.part;
    if (p.c === 'skin') { const a = C.skinAttrAt(h.face); const dn = DERMS()[a.derm], cn = CUTS()[a.cut]; title = 'Skin: ' + dn + ' dermatome'; html = `<p><b>Dermatome:</b> ${dn} ${ROOT_INFO[dn === 'S4-5' ? 'S4' : dn]?.kp ? '(key point: ' + ROOT_INFO[dn === 'S4-5' ? 'S4' : dn].kp + ')' : ''}</p><p><b>Cutaneous nerve:</b> ${cn}</p>`;
      if (APP.case) { const s = APP.st.sens(dn, cn, a.side, a.dist); html += `<p><b>In this case:</b> pain ${['absent', 'reduced', 'normal'][s.pt]}, touch ${['absent', 'reduced', 'normal'][s.lt]}, vibration ${['absent', 'reduced', 'normal'][s.vp]}.</p>`; }
      btns.push(['Show this dermatome', () => { setMap('derm'); APP.selDerm = dn; paintAll(); legend(); }]); btns.push(['Show this nerve field', () => { setMap('cut'); APP.selDerm = cn; paintAll(); legend(); }]);
    } else if (p.c === 'muscle') { const m = MUSC[p.base]; title = cap(p.name); html = m ? `<p><b>Nerve:</b> ${NERVES[m.n]?.n || S.nerves[m.n + '_R']?.d.n || m.n} · <b>Roots:</b> ${m.r.join(', ')}</p><p><b>Test:</b> ${m.a}</p>` : '';
      if (APP.case && m) { const g = APP.st.motor[p.base]?.[p.side === 'M' ? 'R' : p.side] ?? 5; html += `<p><b>In this case:</b> MRC ${GRADE[g]}</p>`; }
      if (m) btns.push(['Test it', () => testMuscle(p.base, p.side === 'M' ? 'R' : p.side)]);
      if (m) { tid = TID[m.n] ? `${cap(p.base)} is supplied by the ${NERVES[m.n]?.n || m.n}. ` + TID[m.n] : null; imgKey = m.n; }
    } else { title = cap(p.name); const pi = partInfo(p); html = `<p>${pi[0]}</p>`; tid = pi[1]; imgKey = pi[2]; }
    if (p.c !== 'skin') fly = () => { const mm = S.meshes.find(x => x.userData.part === p); return mm ? new THREE.Box3().setFromObject(mm) : null; };
    else { tid = TID._skin; imgKey = APP.map === 'cut' ? 'cutaneous' : 'derm'; }
  }
  box.querySelector('.et').textContent = title; box.querySelector('.d').innerHTML = html;
  box.querySelector('.tid').innerHTML = tid ? `<b>💡 Tidbit:</b> ${tid}` : '';
  showImgs(box.querySelector('.pimg'), imgKey);
  const row = box.querySelector('.row'); row.innerHTML = ''; for (const [n, f] of btns) row.append(el('button', {class:'btn sm', on:{click:f}}, n));
  openInfo(box);
  if (fly && !h.noFly && APP.tab !== 'exam') { const b = fly(); if (b) flyToBox(b); }
});
function tidFor(b, d) {
  for (const k of [b, b.replace(/_[A-Z]\d+$/, ''), b.replace(/_\d+[a-z]?$/, ''), b.replace(/\d+$/, ''), b.replace(/_[a-z]+$/, '')]) if (TID[k]) return TID[k];
  if (d.mb) return TID._mb; if (d.ganglion) return TID._gang; if (d.cn) return TID['cn' + d.cn];
  return TID['_' + d.g] || null;
}
// the info box: placed at the top right of the 3D view until the user drags it somewhere else
function openInfo(box) {
  popup('pick'); const was = box.classList.contains('on'); box.classList.add('on'); box.classList.remove('min');
  if (!was && !box.dataset.moved && innerWidth > 640) { const r = $('#stage').getBoundingClientRect(), w = box.offsetWidth; box.style.left = Math.max(8, r.right - w - 10) + 'px'; box.style.top = (r.top + 10) + 'px'; }
}
// best view of a structure: frame its bounding box, looking from the side it is nearest to the surface
function flyToBox(b) {
  const c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()), L = Math.max(sz.x, sz.y, sz.z);
  const back = c.z < 2.6 && Math.abs(c.x) < 9 || (c.z < 0);
  const dir = new THREE.Vector3(Math.sign(c.x) * Math.min(0.9, Math.abs(c.x) / 14), 0.12, back ? -1 : 1).normalize();
  C.flyTo(c, upright(Math.min(160, Math.max(14, L * 1.7)), C.get().camera), dir);
}
function showImgs(box, key) {
  box.innerHTML = ''; const list = imgsFor(key); if (!list.length) return;
  const fig = el('figure'); const im = el('img', {alt:'', loading:'lazy'}); const cap = el('figcaption'); fig.append(im, cap); box.append(fig);
  const set = i => { const g = list[i]; im.src = g.src; im.alt = g.cap; cap.innerHTML = ''; cap.append(g.cap + ' ', el('a', {href:g.page, target:'_blank', rel:'noopener'}, g.credit)); th.querySelectorAll('img').forEach((t, j) => t.classList.toggle('on', i === j)); };
  const th = el('div', {class:'thumbs'}); if (list.length > 1) { list.forEach((g, i) => th.append(el('img', {src:g.src, alt:g.cap, on:{click:() => set(i)}}))); box.append(th); }
  im.onclick = () => window.open(list.find(g => g.src === im.getAttribute('src'))?.page, '_blank');
  set(0);
}
const BRAIN_PART = [
  [/inferior frontal/, 'Inferior frontal gyrus. In most people the left one holds Broca area, which plans speech: damage there gives slow, effortful, broken speech while understanding stays fairly good. The right one helps to stop an action and gives speech its melody.'],
  [/occipital lobe/, 'Occipital lobe with the primary visual cortex along the calcarine sulcus. A lesion takes the opposite half of the visual field in both eyes (homonymous hemianopia), often with the center spared. Its blood comes from the posterior cerebral artery.'],
  [/hippocampus/, 'Hippocampus: turns new experiences into lasting memories. It is among the first places to suffer when oxygen is short, and many temporal lobe seizures start here.'],
  [/amygdala/, 'Amygdala: the alarm center. It links what is seen and heard with fear and gives memories their emotional weight.'],
  [/pallid/, 'Globus pallidus: the output gate of the basal ganglia. Its inner part is a target of deep brain stimulation in Parkinson disease and dystonia.'],
  [/fornix/, 'Fornix: the main cable from the hippocampus to the mammillary bodies. Damage on both sides blocks new memories.'],
  [/anterior commissure/, 'Anterior commissure: a small cable that links the two temporal lobes and the smell pathways.'],
  [/posterior commissure/, 'Posterior commissure: fibers of the pupillary light reflex and of upgaze cross here. Pressure on it, for example from a pineal tumor, causes the dorsal midbrain (Parinaud) syndrome.'],
  [/septum pellucidum/, 'Septum pellucidum: the thin double wall between the front parts of the two lateral ventricles. Midline shift on a CT is usually measured here.'],
  [/stria terminalis/, 'Stria terminalis: a fiber bundle from the amygdala to the hypothalamus, in the groove between thalamus and caudate nucleus.'],
  [/stria medullaris/, 'Stria medullaris of the thalamus: a fine bundle along the top of the thalamus that ends in the habenula.'],
  [/habenula/, 'Habenula: a tiny relay that turns the reward system down when something disappoints.'],
  [/pineal/, 'Pineal gland: makes melatonin at night. A mass here presses on the midbrain and on the aqueduct: upgaze fails and CSF backs up.'],
  [/mammillary/, 'Mammillary bodies: a relay of the memory loop (hippocampus, fornix, thalamus). They are damaged in Wernicke encephalopathy, which comes from too little thiamine.'],
  [/tuber cinereum/, 'Tuber cinereum: the floor of the hypothalamus, from which the pituitary stalk hangs.'],
  [/lamina terminalis/, 'Lamina terminalis: the thin front wall of the third ventricle. Sensors in it measure how concentrated the blood is and set off thirst and ADH.'],
  [/pituitary/, 'Pituitary gland, in the sella below the optic chiasm. A growing tumor presses on the crossing fibers and takes the outer halves of both visual fields (bitemporal hemianopia).'],
  [/brachium.*superior/, 'Fiber bundle from the optic tract to the superior colliculus and the pretectal area. It carries the pupillary light reflex.'],
  [/brachium.*inferior/, 'Fiber bundle that carries hearing from the inferior colliculus to the medial geniculate body.'],
  [/superior colliculus/, 'Superior colliculus: turns the eyes quickly toward something seen or heard.'],
  [/inferior colliculus/, 'Inferior colliculus: the main hearing relay of the midbrain.'],
  [/lateral geniculate/, 'Lateral geniculate body: the relay of vision between the optic tract and the visual cortex.'],
  [/medial geniculate/, 'Medial geniculate body: the relay of hearing between the inferior colliculus and the auditory cortex.'],
  [/choroid plexus/, 'Choroid plexus: makes most of the CSF, about 500 mL a day (roughly 20 mL an hour).'],
  [/aqueduct/, 'Cerebral aqueduct: the narrowest point on the way of the CSF. A blockage here makes the lateral and third ventricles swell (obstructive hydrocephalus).'],
  [/interventricular/, 'Interventricular foramina (of Monro): the openings from the two lateral ventricles into the third ventricle. The tip of an external ventricular drain is aimed here.'],
  [/third ventricle/, 'Third ventricle: a narrow slit of CSF between the two thalami.'],
  [/fourth ventricle/, 'Fourth ventricle: CSF between the brainstem and the cerebellum. From here it leaves through three openings (Luschka and Magendie) into the space around the brain and cord.'],
];
function partInfo(p) {
  const n = p.name.toLowerCase();
  if (p.c === 'bone') return ['Bone (BodyParts3D).', TID._bone, null];
  if (/precentral/.test(n)) return ['Primary motor cortex (Brodmann area 4). The body is mapped upside down along it: leg medially, face laterally (motor homunculus).', TID._motor, 'homunculus'];
  if (/postcentral/.test(n)) return ['Primary somatosensory cortex (areas 3, 1, 2): touch, position and pain from the opposite side of the body.', TID._sensory, 'homunculus'];
  const own = BRAIN_PART.find(([k]) => k.test(n)); if (own && p.layer === 'brain') return [own[1], null, null];
  if (/cerebell/.test(n)) return ['Cerebellum: coordination. Lesions cause ataxia on the SAME side.', TID._cbl, null];
  if (/pons|medulla|midbrain|brainstem|mesencephal/.test(n)) return ['Brainstem: cranial nerve nuclei III to XII and every long tract pass through here.', TID._stem, 'cnbase'];
  if (/ventricle/.test(n)) return ['Ventricular system: CSF made by the choroid plexus flows from the lateral ventricles to the fourth ventricle, then into the subarachnoid space around the brain and cord.', null, null];
  if (/thalam|caud|putamen|pallid|lentiform|basal/.test(n)) return ['Deep gray matter: the thalamus relays every sensation except smell to the cortex; the basal ganglia shape movement.', TID._deep, null];
  if (p.c === 'gyr' || p.c === 'wm') return ['Cerebral hemisphere (BodyParts3D).', TID._cortex, 'homunculus'];
  if (p.c === 'cn2') return ['Optic nerve, chiasm and tract (CN II).', TID.cn2, 'cn2'];
  return [p.c, null, null];
}
function foramenText(seg) { if (!seg) return ''; if (seg[0] === 'C') return `Cervical roots exit ABOVE the vertebra of the same number (${seg} exits above ${seg === 'C8' ? 'T1' : seg}).`; if (seg[0] === 'S') return 'Sacral roots exit through the sacral foramina.'; return `Thoracic and lumbar roots exit BELOW the vertebra of the same number (${seg} exits below ${seg}).`; }
function segVsVert(seg) { const t = {C: 'the same vertebral level (one higher in the lower neck)', T: 'two vertebrae higher than its number in the mid thorax', L: 'the T10 to T12 vertebrae', S: 'the T12 to L1 vertebrae'}; return 'opposite ' + (t[seg[0]] || 'its vertebra'); }

// ---------------- impulses ----------------
function cordFrac(seg) { const y = S.N.seg[seg]?.y ?? 120, top = S.N.cord[0].p[1], bot = S.N.conusY; return Math.min(1, Math.max(0, (top - y) / (top - bot))); }
function blockFor(route, side) {   // first lesion along a route
  for (const nv of APP.st.nerveVis) if (nv.side === side) { const k = nv.k + '_' + side; if (route.some(r => r.k === k)) return {k, u:siteU(nv)}; for (const f of family(nv.k)) if (f !== nv.k && belowSite(f, nv) && route.some(r => r.k === f + '_' + side)) return {k:route.find(r => r.k === f + '_' + side).k, u:0.02}; }
  for (const rv of APP.st.rootVis) if (rv.side === side) { const r = route.find(r => r.k.startsWith(`root_${rv.level}_`)); if (r) return {k:r.k, u:0.75}; }
  return null;
}
// the real way of a signal: from a branch back to the main nerve it comes from (written from the main nerve outward)
function branchWay(ob, main, upto = 1) {
  const way = [{k:ob.d.k, from:0, upto}]; let d = ob.d;
  for (let n = 0; n < 7 && d.k !== main; n++) { const p = d.par && (S.nerves[d.par + '_' + d.side] || S.nerves[d.par]); if (!p) return null; way.unshift({k:p.d.k, from:0, upto:Math.max(0.03, branchU(p, new THREE.Vector3(...d.pts[0])))}); d = p.d; }
  return d.k === main ? way : null;
}
// a touch on the skin starts in the skin branch nearest to it, a muscle gets its order through its own branch
function skinWay(main, side, point) {
  let best = null, bd = 1e9; const q = new THREE.Vector3();
  for (const ob of S.nerveList) { if (ob.d.side !== side || /^(mb_|gn_|n_pin|n_ain|n_udb|n_rmb|n_lpld|n_obt_(hip|p)|n_fem_hip)/.test(ob.d.k) || !branchWay(ob, main)) continue; for (let j = 1; j <= 16; j++) { const d = ob.curve.getPointAt(j / 16, q).distanceToSquared(point); if (d < bd) { bd = d; best = [ob, j / 16]; } } }
  return best && branchWay(best[0], main, best[1]);
}
function muscleWay(main, side, part) {
  let best = null, bd = 6; const a = part.geo.attributes.position, box = part.geo.boundingBox || (part.geo.computeBoundingBox(), part.geo.boundingBox), v = new THREE.Vector3();
  for (const ob of S.nerveList) { if (ob.d.side !== side || !/^(mb_|n_phr_|cn)/.test(ob.d.k)) continue; const e = ob.curve.getPointAt(1); if (box.distanceToPoint(e) > 2.4) continue; const w = branchWay(ob, main); if (!w) continue; let d = 1e9; for (let i = 0; i < a.count; i++) d = Math.min(d, v.fromBufferAttribute(a, i).distanceToSquared(e)); if (d < bd) { bd = d; best = w; } }
  return best;
}
const back = way => way.map(w => ({...w, rev:true})).reverse();
function pulseNerve(d) { C.impulse([{k:d.k}], 'm', 60); }
function demoImpulse() {
  const roots = ['C5', 'C7', 'C8', 'L3', 'L5', 'S1']; let n = 0;
  for (const s of ['R', 'L']) for (const [k, r] of Object.entries({n_musc:'C5', n_rad:'C7', n_med:'C7', n_uln:'C8', n_fem:'L3', n_sci:'L5', n_tib:'S1', n_cfn:'L5'})) {
    const route = [{k:'cordline', from:0, upto:cordFrac(r)}, ...motorRoute(k, s)]; const b = blockFor(route, s) || cordBlock(r, s);
    C.impulse(route, 'm', 75, {delay:n++ * 140, block:b});
  }
}
function cordBlock(seg, side) {  // descending motor impulse stops at a cord lesion above the segment
  const cv = APP.st.cordVis; if (!cv) return null; if (ri(cv.level) >= ri(seg)) return null;
  if (cv.syn === 'brown' && cv.side !== side) return null; if (['posterior', 'syrinx', 'conus', 'scd'].includes(cv.syn)) return null;
  return {k:'cordline', u:cordFrac(cv.level)};
}
export function testMuscle(m, side, quiet) {
  const d = MUSC[m]; if (!d) return; const g = APP.st.motor[m]?.[side] ?? 5;
  const p = S.parts.find(p => p.c === 'muscle' && p.base === m && (p.side === side || p.side === 'M'));
  if (p) { S.showParts = new Set([...(S.showParts || []), p]); C.applyLayers(); flash(p, g); }
  const r0 = d.r[0]; let route = motorRoute(d.n, side);
  const seg = ROOTS.includes(r0) ? r0 : null, own = p && muscleWay(d.n + '_' + side, side, p); if (own && route) route = [...route.slice(0, -1), ...own];
  if (!route && seg) route = [{k:`root_${seg}_v_${side}`}, {k:`sn_${seg}_${side}`}];
  if (!route && d.n.startsWith('cn')) route = own || [{k:d.n + '_' + side}];
  if (route) { if (seg) route = [{k:'cordline', from:0, upto:cordFrac(seg)}, ...route]; C.impulse(route, 'm', 80, {block:blockFor(route, side) || (seg ? cordBlock(seg, side) : null)}); }
  return g;
}
function flash(p, g) {
  const m = p.mesh.material; const base = m.emissive ? m.emissive.clone() : null; if (!m.emissive) return;
  const col = g >= 4 ? 0x2ee6a0 : g >= 2 ? 0xffc94d : 0xff3b30; let t = 0;
  const id = setInterval(() => { t += 0.05; m.emissive.setHex(col); m.emissiveIntensity = 0.6 * Math.abs(Math.sin(t * 6)); if (t > 1.6) { clearInterval(id); m.emissive.copy(base); m.emissiveIntensity = 1; } }, 50);
}
export function runReflex(rk, side) {
  const R = REFLEX[rk], g = rk === 'plantar' ? null : (APP.st.reflex[rk]?.[side] ?? 2); const nerve = R.nerve, root = R.roots[0];
  const sroute = (nerve.startsWith('n_') ? sensRoute(nerve, side, ROOTS.includes(root) ? root : null) : null) || (ROOTS.includes(root) ? [{k:`ic_${root}_${side}`, rev:true}, {k:`root_${root}_d_${side}`, rev:true}] : [{k:nerve + '_' + side, rev:true}]);
  const p = R.part && S.parts.find(p => p.c === 'muscle' && p.base === R.part && (p.side === side || p.side === 'M')), own = p && muscleWay(nerve + '_' + side, side, p); if (own && sroute[0]?.k === own[0].k) sroute.splice(0, 1, ...back(own));
  const b = blockFor(sroute.map(x => ({k:x.k})), side);
  C.impulse(sroute, 's', 90, {block:b, onEnd:() => {
    let mroute = motorRoute(nerve, side) || [{k:`root_${root}_v_${side}`}];
    if (ROOTS.includes(root) && !mroute[0].k.startsWith('root_')) mroute = [{k:`root_${root}_v_${side}`}, ...mroute];
    if (own && mroute.at(-1).k === own[0].k) mroute.splice(-1, 1, ...own);
    C.impulse(mroute, 'm', 90, {block:blockFor(mroute, side)});
    if (p) setTimeout(() => { S.showParts = new Set([...(S.showParts || []), p]); C.applyLayers(); flash(p, g === 0 ? 0 : 5); }, 900);
  }});
  return g;
}

// ---------------- Exam tab ----------------
function renderExam() {
  const p = $('#p-exam'); p.innerHTML = ''; const c = APP.case, st = APP.st;
  p.append(el('h2', {}, c ? 'Examine: ' + c.t : 'Examine a healthy person'), el('p', {class:'small'}, c ? 'Test like at the bedside. Results come from the lesion, so you can work out where it is before reading the answer.' : 'Pick a case in the Cases tab to examine a patient, or explore the normal exam here.'));
  // standard test points, by category
  p.append(el('h3', {}, 'Standard test points'));
  const cs = el('div', {class:'seg xcats'}); for (const c of XCATS) cs.append(el('button', {class:'btn', 'aria-pressed':APP.xcat === c.id, on:{click:() => { APP.xcat = c.id; APP.xsel = null; renderExam(); showDots(); }}}, c.n)); p.append(cs);
  const cat = XCATS.find(c => c.id === APP.xcat); p.append(el('p', {class:'small'}, cat.sub));
  if (APP.xcat === 'ks' || APP.xcat === 'pz') p.append(el('div', {class:'seg'}, ...[['pin', '📍 Pin'], ['cotton', '☁️ Cotton'], ['fork', '🎵 Fork']].map(([k, n]) => el('button', {class:'btn sm', 'aria-pressed':APP.tool === k, on:{click:() => { APP.tool = k; renderExam(); }}}, n))));
  const xl = el('div', {class:'xlist'});
  for (const [k, v] of Object.entries(XP)) {
    if (v.cat !== APP.xcat) continue; const mid = XPOS && XPOS[k] && !XPOS[k + '_R'];
    const sb = sd => el('button', {class:'btn sm' + (APP.xsel === k + (sd || '') ? ' on' : ''), on:{click:() => xpTest(k, sd)}}, sd ? (sd === 'R' ? 'Right' : 'Left') : 'Test');
    xl.append(el('div', {class:'xrow', 'data-k':k}, el('span', {class:'xn', title:v.where}, v.n), el('span', {class:'xb'}, ...(mid ? [sb(null)] : [sb('R'), sb('L')]))));
  }
  p.append(xl, el('div', {class:'note', id:'xpout'}, 'Pick a point to fly there and test it. Each one tells you what it checks, why it matters and a clinical pearl.'));
  p.append(el('label', {class:'chk'}, el('input', {type:'checkbox', ...(APP.xdots ? {checked:''} : {}), on:{change:e => { APP.xdots = e.target.checked; showDots(); }}}), 'Show these points on the body'));
  // sensory tools
  p.append(el('h3', {}, 'Sensation anywhere: pick a tool, then tap the skin'));
  const tl = el('div', {class:'seg'}); for (const [k, n] of [['pin', '📍 Pin (pain)'], ['cotton', '☁️ Cotton (touch)'], ['fork', '🎵 Tuning fork']]) tl.append(el('button', {class:'btn', 'aria-pressed':APP.tool === k, on:{click:() => { APP.tool = k; renderExam(); }}}, n)); p.append(tl);
  p.append(el('div', {class:'note', id:'sensout'}, 'Tap anywhere on the skin. Compare with the same spot on the other side. Work from numb to normal to find a level.'));
  p.append(el('div', {class:'bar'}, el('button', {class:'btn', on:{click:() => sweepLevel()}}, 'Find the sensory level (pin up the body)'), el('button', {class:'btn', on:{click:() => { setMap('def'); }}}, 'Show the whole map')));
  // motor
  p.append(el('h3', {}, 'Power (MRC 0 to 5): ASIA key muscles'));
  const t = el('table', {class:'t'}, el('tr', {}, el('th', {}, 'Root'), el('th', {}, 'Movement'), el('th', {}, 'Right'), el('th', {}, 'Left')));
  for (const [r, n, ms] of KEY_MUSCLES) {
    const cell = s => { const td = el('td'); const b = el('button', {class:'btn sm', on:{click:() => { let g = 5; for (const m of ms) g = Math.min(g, testMuscle(m, s) ?? 5); b.replaceWith(el('span', {class:'grade g' + g, title:GRADE[g]}, String(g))); motorNote(r + ' ' + n, s, g, ms); }}}, 'Test'); td.append(b); return td; };
    t.append(el('tr', {}, el('td', {}, r), el('td', {}, n), cell('R'), cell('L')));
  }
  p.append(t);
  const more = el('details', {class:'grp'}, el('summary', {}, 'More muscle tests (nerve vs root)')); const mt = el('table', {class:'t'});
  for (const [n, ms] of EXTRA_MUSCLES) { const cell = s => { const td = el('td'); const b = el('button', {class:'btn sm', on:{click:() => { let g = 5; for (const m of ms) g = Math.min(g, testMuscle(m, s) ?? 5); b.replaceWith(el('span', {class:'grade g' + g}, String(g))); motorNote(n, s, g, ms); }}}, 'Test'); td.append(b); return td; }; mt.append(el('tr', {}, el('td', {}, n), cell('R'), cell('L'))); }
  more.append(mt); p.append(more);
  p.append(mrcMini(), el('div', {class:'note', id:'motout'}, 'Grade: 0 none, 1 flicker, 2 moves with gravity removed, 3 against gravity, 4 against some resistance, 5 normal.'));
  // reflexes
  p.append(el('h3', {}, 'Reflexes: tap with the hammer'));
  const rt = el('table', {class:'t'}, el('tr', {}, el('th', {}, 'Reflex'), el('th', {}, 'Roots'), el('th', {}, 'Right'), el('th', {}, 'Left')));
  for (const rk of RX_ORDER) {
    const R = REFLEX[rk];
    const cell = s => { const td = el('td'); const b = el('button', {class:'btn sm', on:{click:() => { const g = runReflex(rk, s); setTimeout(() => { const txt = rk === 'plantar' ? plantarTxt(st.plantar[s]) : rxText(g); b.replaceWith(el('span', {class:rk === 'plantar' ? (st.plantar[s] === 'up' ? 'rx3' : '') : 'rx' + g}, txt)); $('#rxout').innerHTML = `<b>${R.n} (${s === 'R' ? 'right' : 'left'}):</b> ${txt}. ${R.how}`; }, 1500); }}}, '🔨'); td.append(b); return td; };
    rt.append(el('tr', {}, el('td', {}, R.n), el('td', {}, R.roots.join(', ')), cell('R'), cell('L')));
  }
  p.append(rt, el('div', {class:'note', id:'rxout'}, 'Watch the gold sensory impulse go up to the cord and the cyan motor impulse come back. A lesion stops it where it is.'));
  // cranial nerves
  const cn = el('details', {class:'grp'}, el('summary', {}, 'Cranial nerves'));
  for (const [n, d] of Object.entries(CRANIAL)) cn.append(el('div', {class:'tid'}, el('b', {}, d.n + ': '), d.test, ' ', cnFinding(+n)));
  p.append(cn);
  // special tests
  const sp = el('details', {class:'grp'}, el('summary', {}, 'Special tests'));
  for (const [n, f] of SPECIAL) sp.append(el('div', {class:'tid'}, el('b', {}, n + ': '), f(APP)));
  p.append(sp);
  if (c) p.append(el('h3', {}, 'Signs in this patient'), st.signs.length ? el('ul', {}, ...st.signs.map(s => el('li', {}, s))) : el('p', {class:'small'}, 'None beyond the findings above.'));
}
const plantarTxt = v => v === 'up' ? 'Up-going (Babinski positive)' : v === 'mute' ? 'No response (spinal shock)' : 'Down-going (normal)';
function cnFinding(n) {
  const c = APP.case; if (!c) return ''; const l = c.les.find(l => l.type === 'cn' && l.cn === n);
  if (l) return el('span', {class:'hi', style:'color:#ff8a7a'}, 'Abnormal: ' + APP.st.signs.filter(s => /eye|face|forehead|corneal|jaw|tongue|uvula|voice|shrug|Shoulder|abduct|vision|Hoarse/i.test(s)).join(' '));
  if (n === 7 && APP.st.face.R === 'umn' || n === 7 && APP.st.face.L === 'umn') return el('span', {style:'color:#ffc27a'}, 'Lower face weak, forehead spared (upper motor neuron).');
  if (n === 7 && c.gbs) return el('span', {style:'color:#ffc27a'}, 'Both sides of the face weak (facial diplegia).');
  if ((n === 3 || n === 4 || n === 6) && c.id === 'mfs') return el('span', {style:'color:#ffc27a'}, 'Ophthalmoplegia.');
  if ((n === 3) && c.id === 'mg') return el('span', {style:'color:#ffc27a'}, 'Ptosis that worsens with sustained upgaze (fatigable); pupils normal.');
  if (c.id === 'wallenberg' && [5, 8, 9, 10].includes(n)) return el('span', {style:'color:#ffc27a'}, {5:'Pain and temperature lost on the right face.', 8:'Vertigo, nystagmus.', 9:'Gag reduced on the right.', 10:'Palate droops on the right, hoarse voice.'}[n]);
  return el('span', {class:'small'}, 'Normal.');
}
const SPECIAL = [
  ['Spurling (cervical root)', a => a.case?.les.some(l => l.type === 'root' && /^C/.test(l.level)) ? 'Positive: neck extension and rotation toward the bad side reproduces the arm pain.' : 'Negative.'],
  ['Straight leg raise (L5, S1)', a => a.case?.les.some(l => (l.type === 'root' || l.type === 'roots') && (l.levels || [l.level]).some(x => ['L5', 'S1'].includes(x))) ? 'Positive below 60°: radiating pain below the knee; worse with ankle dorsiflexion (Bragard).' : 'Negative.'],
  ['Femoral stretch (L2 to L4)', a => a.case?.les.some(l => l.type === 'root' && ['L2', 'L3', 'L4'].includes(l.level)) ? 'Positive: prone knee flexion reproduces anterior thigh pain.' : 'Negative.'],
  ['Tinel and Phalen (carpal tunnel)', a => a.case?.id === 'cts' ? 'Positive: tapping the wrist and holding it flexed for 60 s bring on the tingling.' : 'Negative.'],
  ['Froment (ulnar)', a => (a.st.motor['oblique head of adductor pollicis']?.R ?? 5) < 4 || (a.st.motor['oblique head of adductor pollicis']?.L ?? 5) < 4 ? 'Positive: the thumb tip flexes (FPL) to hold the paper.' : 'Negative.'],
  ['OK sign (AIN)', a => (a.st.motor['flexor pollicis longus']?.R ?? 5) < 3 || (a.st.motor['flexor pollicis longus']?.L ?? 5) < 3 ? 'Abnormal: pulp-to-pulp pinch with straight tips.' : 'Normal round "O".'],
  ['Scapular winging', a => (a.st.motor['serratus anterior']?.R ?? 5) < 4 || (a.st.motor['serratus anterior']?.L ?? 5) < 4 ? 'Medial winging on pushing against a wall (serratus anterior).' : (a.st.motor['descending part of trapezius']?.R ?? 5) < 4 || (a.st.motor['descending part of trapezius']?.L ?? 5) < 4 ? 'Lateral winging and drooping shoulder (trapezius).' : 'None.'],
  ['Trendelenburg', a => ['R', 'L'].some(s => (a.st.motor['gluteus medius']?.[s] ?? 5) < 4) ? 'Positive: pelvis drops on the opposite side in single-leg stance.' : 'Negative.'],
  ['Romberg', a => a.st.signs.some(s => /Romberg/.test(s)) || a.case?.les.some(l => l.type === 'poly' && l.kind === 'length') ? 'Positive: steady with eyes open, sways and falls with eyes closed (proprioceptive loss).' : 'Negative.'],
  ["Beevor sign (T10)", a => a.case?.id === 'sci_t10' ? 'Positive: the umbilicus moves up when the patient lifts the head.' : 'Negative.'],
  ['Hoffmann and clonus', a => ['R', 'L'].some(s => a.st.umn[s]) && a.case?.phase !== 'acute' ? 'Hoffmann positive in cervical cord lesions; sustained ankle clonus (more than 3 beats) below the lesion.' : 'Negative.'],
  ['Anal tone and rectal exam', a => (a.st.motor['external anal sphincter']?.R ?? 5) === 0 ? 'No voluntary anal contraction; tone reduced.' : (a.st.motor['external anal sphincter']?.R ?? 5) < 5 ? 'Weak voluntary squeeze.' : 'Normal squeeze and tone.'],
];
function motorNote(n, s, g, ms) {
  const o = $('#motout'); if (!o) return; const m = MUSC[ms[0]];
  o.innerHTML = `<b>${n}, ${s === 'R' ? 'right' : 'left'}: ${GRADE[g]}.</b> ${m ? `Nerve: ${NERVES[m.n]?.n || m.n}; roots ${m.r.join(', ')}.` : ''} ${APP.st.motor[ms[0]]?.['umn' + s] ? ' Tone increased (upper motor neuron).' : g < 5 && APP.case && !APP.st.umn[s] ? ' Tone reduced or normal, look for wasting and fasciculations (lower motor neuron).' : ''}`;
}
function examSkin(h) {
  const a = C.skinAttrAt(h.face); let dn = DERMS()[a.derm], cn = CUTS()[a.cut];
  // a tap near a standard point is taken as that point
  const xp = nearXP(h.point, a.side); if (xp) { const v = XP[xp.k]; if (v.derm) dn = v.derm; if (v.cut) cn = v.cut; }
  const s = sensRun(dn, cn, a.side, a.dist, h.point);
  if (xp) xpBox(xp.k, XPOS[xp.k + '_' + a.side] ? a.side : null, `<b>${sensWord(s, toolMod())}.</b><br><span class="small">${dn} dermatome · ${cn}</span>`);
  const o = $('#sensout'); if (o) o.innerHTML = `<b>${sensWord(s, toolMod())}.</b><br><span class="small">${dn} dermatome · ${cn} · ${a.side === 'R' ? 'right' : 'left'}</span>` + (xp ? `<br><b>${XP[xp.k].n}</b>` + xpTid(XP[xp.k]) : `<br><span class="small">Tip: the standard test points above are where this is tested at the bedside.</span>`);
}
const toolMod = () => APP.tool === 'pin' ? 'pt' : APP.tool === 'cotton' ? 'lt' : 'vp';
function sensRun(dn, cn, side, dist, point) {
  const mod = toolMod(), s = APP.st.sens(dn, cn, side, dist)[mod];
  C.mark(point, s === 2 ? 0x2ee6a0 : s === 1 ? 0xffa21a : 0xff3b30, 0.6, false);
  // sensory impulse up the nerve and root
  const nk = CUT_NERVE[cn], root = dn === 'S4-5' ? 'S4' : dn;
  let route = nk && sensRoute(nk, side, ROOTS.includes(root) ? root : null);
  if (!route && ROOTS.includes(root)) route = [{k:`ic_${root}_${side}`, rev:true}, {k:`root_${root}_d_${side}`, rev:true}].filter(r => S.nerves[r.k]);
  if (!route && nk) route = [{k:nk + '_' + side, rev:true}];
  const way = route?.[0]?.k === nk + '_' + side && skinWay(nk + '_' + side, side, point); if (way) route = [...back(way), ...route.slice(1)];
  if (route?.length) { if (ROOTS.includes(root)) route.push({k:'cordline', from:0, upto:cordFrac(root), rev:true}); C.impulse(route, 's', 110, {size:0.22, block:s === 0 ? sensBlock(route, side) : null}); }
  return s;
}
// ---------------- standard test points ----------------
const XCOL = {ks:0xffd54f, pz:0x4fc3f7, rx:0xff8a65, km:0x81c784};
function showDots() {
  if (!XPOS || APP.tab !== 'exam' || !APP.xdots) { C.setDots([]); return; }
  const list = [];
  for (const [key, a] of Object.entries(XPOS)) { const k = key.replace(/_[RL]$/, ''), v = XP[k]; if (!v || v.cat !== APP.xcat) continue; list.push({p:a, col:XCOL[v.cat], sel:APP.xsel === k + (key === k ? '' : key.slice(-1))}); }
  C.setDots(list);
}
function nearXP(p, side) {
  if (!XPOS) return null; let best = null;
  for (const [key, a] of Object.entries(XPOS)) {
    const k = key.replace(/_[RL]$/, ''), v = XP[k]; if (!v || v.kind !== 's') continue; if (key !== k && key.slice(-1) !== side) continue;
    const d = Math.hypot(a[0] - p.x, a[1] - p.y, a[2] - p.z); if (d < 2.2 && (!best || d < best.d)) best = {k, d};
  }
  return best;
}
function xpBox(k, side, head) {
  const v = XP[k], box = $('#pick'), cat = XCATS.find(c => c.id === v.cat);
  box.querySelector('.et').textContent = v.n + (side ? (side === 'R' ? ' (right)' : ' (left)') : '');
  box.querySelector('.d').innerHTML = `<p>${head}</p><p><b>Where:</b> ${v.where}.</p><p><b>What it tests:</b> ${v.why}</p><p class="small">${cat.n}</p>`;
  box.querySelector('.tid').innerHTML = `<b>💡 Pearl:</b> ${v.pearl}`;
  showImgs(box.querySelector('.pimg'), v.cat === 'ks' ? 'derm' : v.cat === 'pz' ? 'cutaneous' : null);
  const keys = Object.keys(XP).filter(x => XP[x].cat === v.cat), i = keys.indexOf(k), row = box.querySelector('.row'); row.innerHTML = '';
  if (side) row.append(el('button', {class:'btn sm', on:{click:() => xpTest(k, side === 'R' ? 'L' : 'R')}}, 'Compare the other side'));
  if (i < keys.length - 1) { const nk = keys[i + 1], ns = XPOS?.[nk + '_R'] ? (side || 'R') : null; row.append(el('button', {class:'btn sm', on:{click:() => xpTest(nk, ns)}}, 'Next: ' + XP[nk].n.split(':')[0] + ' →')); }
  openInfo(box);
}
const xpTid = v => `<div class="tid"><b>Where:</b> ${v.where}.<br><b>What it tests:</b> ${v.why}<br><b>Pearl:</b> ${v.pearl}</div>`;
function xpTest(k, side) {
  const v = XP[k], key = side ? k + '_' + side : k, a = XPOS?.[key]; if (!v || !a) return;
  APP.xsel = k + (side || '');
  for (const b of document.querySelectorAll('#p-exam .xlist .btn')) b.classList.remove('on');
  const row = document.querySelector(`#p-exam .xrow[data-k="${k}"]`); if (row) row.querySelectorAll('.btn')[side === 'L' ? 1 : 0]?.classList.add('on');
  const pos = new THREE.Vector3(a[0], a[1], a[2]), n = new THREE.Vector3(a[3], a[4], a[5]).normalize();
  if (side && n.x * (side === 'R' ? -1 : 1) < -0.5) n.z += 1.1;   // medial surfaces: look from in front, not through the other limb
  n.y += 0.15; n.normalize();
  const hand = /^(ks_C[678]|pz_(med|uln|rad)|rx_finger|km_T1)$/.test(k), foot = /^(ks_(L5|S1|L4)|pz_(dfn|sfn|sur|tib)|rx_(ankle|plantar)|km_L5)$/.test(k), face = /^(ks_(V\d|C2)|pz_ga|rx_jaw)$/.test(k);
  const dist = upright(hand ? 24 : face ? 26 : foot ? 30 : 46, C.get().camera), tgt = pos.clone();
  if (innerWidth > 640) { const right = n.clone().negate().cross(new THREE.Vector3(0, 1, 0)); if (right.lengthSq() > 1e-4) tgt.add(right.normalize().multiplyScalar(dist * 0.2)); }   // keep the point clear of the info box
  C.flyTo(tgt, dist, n);
  const sideW = side === 'L' ? 'left' : side === 'R' ? 'right' : '';
  const out = document.getElementById('xpout'); let head = '';
  if (v.kind === 's') {
    const at = C.skinAttrNear(a), dn = v.derm || DERMS()[at.derm], cn = v.cut || CUTS()[at.cut];
    const s = sensRun(dn, cn, side || at.side, at.dist, pos);
    head = `<b>${v.n}${sideW ? ', ' + sideW : ''}: ${sensWord(s, toolMod())}.</b><br><span class="small">${dn} dermatome · ${cn}</span>`;
  } else if (v.kind === 'r') {
    const R = REFLEX[v.rx], sd = side || 'R', g = runReflex(v.rx, sd); C.mark(pos, 0xff8a65, 0.6, true);
    head = `<b>${v.n}${sideW ? ', ' + sideW : ''}:</b> <span class="small">tapping…</span>`;
    setTimeout(() => { if (APP.xsel !== k + (side || '')) return; const txt = v.rx === 'plantar' ? plantarTxt(APP.st.plantar[sd]) : rxText(g); const h2 = `<b>${v.n}${sideW ? ', ' + sideW : ''}: ${txt}.</b><br><span class="small">Roots ${R.roots.join(', ')}. ${R.how}</span>`; const o = document.getElementById('xpout'); if (o) o.innerHTML = h2 + xpTid(v); xpBox(k, side, h2); }, 1500);
  } else {
    const r = KEY_MUSCLES.find(r => r[0] === v.root); let g = 5; for (const m of r[2]) g = Math.min(g, testMuscle(m, side) ?? 5);
    head = `<b>${v.n}, ${sideW}: ${GRADE[g]}.</b>`;
  }
  if (out) out.innerHTML = head + xpTid(v);
  xpBox(k, side, head);
  showDots();
  if (innerWidth < 760) $('#stage').scrollIntoView({block:'start', behavior:'smooth'});   // phone: show the body; the result is in the box below it
}
function sensBlock(route, side) { const b = blockFor(route.map(r => ({k:r.k})), side); if (b) return b; const cv = APP.st.cordVis; if (cv) return {k:'cordline', u:cordFrac(cv.level)}; return null; }
function sweepLevel() {
  // run a pin from the feet up the front of the body until sensation becomes normal
  setMap('def'); APP.mod = 'pt'; paintAll(); legend(); view('body');
  const ds = dermStatus(); let lvl = null;
  for (const d of [...ISN_D].reverse()) { const o = ds[d + 'R']; if (o && o.pt === 2) { const all = ISN_D.slice(0, ISN_D.indexOf(d) + 1).every(x => (ds[x + 'R']?.pt ?? 2) === 2); if (all) { lvl = d; break; } } }
  const o = $('#sensout'); if (o) o.innerHTML = lvl === 'S4-5' || !lvl ? 'No sensory level: pinprick normal up the front of the body.' : `<b>Sensory level (right): ${lvl}</b>. Pinprick becomes normal at the ${lvl} dermatome (${ROOT_INFO[lvl]?.kp || ''}).`;
}
function derLabel(d) { }

// ---------------- Explore tab ----------------
function syncLayerBoxes() { for (const i of $$('#layers input')) i.checked = !!S.layer[i.dataset.l]; }
function renderExplore() {
  const p = $('#p-exp'); p.innerHTML = '';
  p.append(el('h2', {}, 'Explore the nervous system'), el('p', {class:'small'}, 'Turn layers on and off, search any nerve, or pick a map. Tap anything in 3D for its roots, supply and how to test it.'));
  const lay = el('div', {id:'layers'}); for (const l of C.LAYERS) lay.append(el('label', {class:'chk'}, el('input', {type:'checkbox', 'data-l':l.id, ...(S.layer[l.id] ? {checked:''} : {}), on:{change:e => C.setLayer(l.id, e.target.checked)}}), l.name)); p.append(lay);
  p.append(el('h3', {}, 'Map'), el('div', {id:'maplegend'}));
  p.append(el('h3', {}, 'Find a nerve'), el('input', {type:'search', placeholder:'e.g. ulnar, phrenic, L5, facial', on:{input:e => nerveSearch(e.target.value)}}), el('div', {id:'nlist', class:'cplist'}));
  nerveSearch('');
  p.append(el('h3', {}, 'Roots and levels'));
  const rt = el('table', {class:'t'}, el('tr', {}, el('th', {}, 'Root'), el('th', {}, 'Key sensory point'), el('th', {}, 'Key muscle / reflex')));
  for (const r of ROOTS.slice(1, 30)) { const i = ROOT_INFO[r]; if (!i) continue; rt.append(el('tr', {on:{click:() => { C.highlight([`root_${r}_d_R`, `root_${r}_v_R`, `sn_${r}_R`, `root_${r}_d_L`, `root_${r}_v_L`, `sn_${r}_L`]); setMap('derm'); APP.selDerm = r === 'S4' ? 'S4-5' : r; paintAll(); legend(); }}, style:'cursor:pointer'}, el('td', {}, r), el('td', {}, i.kp || ''), el('td', {}, [i.km, i.rx].filter(Boolean).join('; ')))); }
  p.append(rt);
  legend();
}
function nerveSearch(q) {
  const box = $('#nlist'); if (!box) return; box.innerHTML = ''; q = q.toLowerCase().trim();
  const seen = new Set(), items = [];
  for (const ob of S.nerveList) { const d = ob.d; if (d.side === 'L') continue; if (['root', 'ramus', 'spinal'].includes(d.g) && !q) continue; const key = d.n; if (seen.has(key)) continue; if (q && !(SMARTFIND.test(q, d.n) || SMARTFIND.test(q, (d.roots || []).join(' ')) || (d.seg || '').toLowerCase() === q)) continue; seen.add(key); items.push(d); }
  for (const d of items.slice(0, q ? 60 : 40)) box.append(el('button', {class:'btn cbtn', on:{click:() => focusNerve(d)}}, d.n, el('small', {}, (d.roots ? d.roots.join(', ') : d.seg || '') + ' · ' + d.g)));
  if (!q) box.append(el('p', {class:'small'}, 'Showing 40. Type to search all ' + S.nerveList.length + ' nerve segments, including every root.'));
}
function focusNerve(d) {
  const ks = S.nerveList.filter(o => o.d.n === d.n).map(o => o.d.k); C.highlight(ks);
  if (!S.layer[S.nerves[d.k].layer]) C.setLayer(S.nerves[d.k].layer, true), syncLayerBoxes();
  const b = C.centerOf([d.k]); const c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()).length();
  C.flyTo(c, Math.max(20, sz * 1.6), new THREE.Vector3(d.side === 'L' ? 0.3 : -0.3, 0.1, 1));
  C.emit('pick', {nerve:d, point:c, noFly:1});
}

// ---------------- labels on highlighted nerves and lesions ----------------
// the main nerves of each view, seen from its side; NAT: where on the nerve the line ends (0 = where it starts, middle if not given)
const NAMED = {
  body:['cn10_R', 'n_phr_L', 'n_ax_L', 'n_musc_R', 'n_rad_L', 'n_med_R', 'n_uln_L', 'ic_T7_R', 'n_fem_R', 'n_obt_L', 'n_sci_L', 'n_saph_R', 'n_cfn_R', 'n_tib_L', 'n_dfn_R', 'n_lfcn_L'],
  back:['n_ds_R', 'n_ax_L', 'n_rad_R', 'n_uln_L', 'ic_T6_R', 'ic_T10_L', 'n_sci_R', 'n_pfc_L', 'n_ss_R', 'n_lt_L'],
  spine:['sn_C5_R', 'sn_C8_L', 'sn_T4_R', 'sn_T8_L', 'sn_T12_R', 'sn_L3_L', 'sn_L5_R', 'sn_S1_L'],
  bp:['bp_root_C5_R', 'bp_root_C6_R', 'bp_root_C7_R', 'bp_root_C8_R', 'bp_root_T1_R', 'bp_ut_R', 'bp_mt_R', 'bp_lt_R', 'bp_lc_R', 'bp_pc_R', 'bp_mc_R', 'n_musc_R', 'n_ax_R', 'n_rad_R', 'n_med_R', 'n_uln_R', 'n_ss_R', 'n_lt_R', 'n_phr_R'],
  lsp:['sn_L1_R', 'sn_L2_R', 'sn_L3_R', 'sn_L4_R', 'sn_L5_R', 'sn_S1_R', 'n_fem_R', 'n_obt_R', 'n_lfcn_R', 'n_gf_R', 'n_sci_R', 'n_pud_R', 'n_ihy_R', 'n_iin_R'],
  arm:['n_ax_R', 'n_musc_R', 'n_med_R', 'n_rad_R', 'n_uln_R', 'n_ain_R', 'n_pin_R'],
  hand:['n_med_R', 'n_uln_R', 'n_med1_R', 'n_mpcb_R', 'n_udb_R', 'n_pdig_m_2_R', 'n_pdig_m_3_R', 'n_pdig_u_6_R', 'n_pdig_m_1_R'],
  leg:['n_fem_R', 'n_saph_R', 'n_sci_R', 'n_cfn_R', 'n_dfn_R', 'n_sfn_R', 'n_tib_R', 'n_sur_R', 'n_obt_R', 'n_lfcn_R'],
  foot:['n_dfn_R', 'n_sfn_R', 'n_sur_R', 'n_saph_R', 'n_tib_R', 'n_mpl_R', 'n_lpl_R'],
  head:['cn5_1_R', 'cn5_2_R', 'cn5_3_R', 'cn7_R', 'cn10_R', 'n_acc_c_R', 'cn12_R', 'cn9_R', 'cn3_R', 'cn7_temporal_R', 'cn7_zygomatic_R', 'cn7_buccal_R', 'cn7_marginal_R', 'cn5_ia_R', 'cn5_3l_R'],
}, NAT = {n_med:0.55, n_uln:0.6, n_rad:0.4, n_sci:0.45, n_tib:0.4, n_saph:0.75, cn10:0.35, n_phr:0.6, n_dfn:0.5};
// left and right of the body, each with a thin line to its place (../names.js)
const LB = $('#labels'), pool = new Map(), NM = names(LB), BODY = [-28, 0, -4, 28, 172, 22], _nv = new THREE.Vector3();
C.onFrame(() => {
  const items = [];
  if (APP.labels && !STG.active()) {
    const seen = new Set();
    for (const k of S.hl) { const ob = S.nerves[k]; if (!ob || !ob.mesh.visible || seen.has(ob.d.n)) continue; seen.add(ob.d.n); items.push([ob.curve.getPointAt(0.55), ob.d.n.replace(/ \(.*\)$/, ''), 'k']); }
    // nothing picked, no case: the main nerves of the view, each named once
    if (!items.length && !APP.case && !APP.st.nerveVis.length && !APP.st.cordVis) for (const k of NAMED[APP.view] || NAMED.body) { const ob = S.nerves[k]; if (ob && ob.mesh.visible) items.push([ob.curve.getPointAt(NAT[k.replace(/_[RL]$/, '')] ?? 0.5), ob.d.n.replace(/ \(.*\)$/, ''), '']); }
    for (const nv of APP.st.nerveVis) { const ob = S.nerves[nv.k + '_' + nv.side]; if (ob) items.push([ob.curve.getPointAt(Math.min(1, siteU(nv))), 'Lesion: ' + (NERVES[nv.k]?.sites?.find(s => s[0] === nv.site)?.[1] || NERVES[nv.k]?.n || ''), 'les']); }
    if (APP.st.cordVis) { const y = S.N.seg[APP.st.cordVis.level]?.y; if (y) items.push([new THREE.Vector3(0, y, canalZ(y)), `${APP.st.cordVis.level} cord lesion`, 'les']); }
  }
  NM.begin(); const now = new Set();
  items.slice(0, 20).forEach(([p, t, cls], i) => {
    const pr = C.project(p); if (pr.behind || now.has(t)) return; now.add(t); let e = pool.get(t); if (!e) { e = el('div', {class:'lbl ' + cls}); e.textContent = t; LB.append(e); pool.set(t, e); }
    NM.add(e, pr.x, pr.y, {pri:cls === 'les' ? 0.1 : 1 + i * 0.01});
  });
  for (const [t, e] of pool) if (!now.has(t)) { e.remove(); pool.delete(t); }
  NM.end({box:BODY, proj:(x, y, z) => { const q = C.project(_nv.set(x, y, z)); return q.behind ? null : [q.x, q.y]; }});
});

// ---------------- about ----------------
function renderAbout() {
  $('#p-about').innerHTML = `<h2>About this simulator</h2>
  <p>A teaching model of the nervous system for exam review and general medicine study. <b>Not for clinical decisions.</b></p>
  <h3>What is real and what is drawn</h3>
  <ul><li>Body, skeleton, muscles, brain, brainstem, cerebellum and optic pathway: BodyParts3D 3.0 (Database Center for Life Science, CC BY-SA 2.1 Japan).</li>
  <li>Spinal canal: traced from the real vertebrae by ray casting. The cord, its cervical and lumbar enlargements, the conus at L1-L2, dura ending at S2 and the cauda equina are built inside it to adult proportions.</li>
  <li>Roots exit at the correct foramina (cervical above, thoracic and lumbar below their vertebra). Peripheral and cranial nerve courses are drawn along their textbook paths, anchored to bones: anatomically ordered but approximate.</li>
  <li>Dermatomes follow the ASIA/ISNCSCI key points with Keegan and Garrett / Foerster style limb bands; cutaneous fields follow Gray's. Real maps overlap and vary by a level between people.</li>
  <li>Muscle roots and nerves follow the MRC "Aids to the examination of the peripheral nervous system" and standard texts.</li></ul>
  <h3>How the findings are made</h3><p>Each case is a list of lesions. A small rules engine works out which muscles, reflexes and skin areas each lesion affects (by root, tract, nerve branch order and side), and every test in the Exam tab reads from it. Impulses travel along the drawn nerves and stop at a lesion.</p>
  <h3>Guidance used</h3><p>ISNCSCI 2019; AANS/CNS 2013 and AO Spine 2017 and 2024 acute spinal cord injury guidance (MAP 85 to 90 for up to 7 days; the 2024 update accepts 75 to 80 as the floor and 90 to 95 as the ceiling, early decompression, no routine high-dose methylprednisolone); NICE NG234 spinal metastases; GIRFT cauda equina pathway; EAN/PNS 2023 GBS guideline; AAO-HNS Bell palsy guideline.</p>`;
}

// ---------------- reset and start ----------------
export function reset() {
  STG.stop(); C.skinGlass(0);
  APP.case = null; APP.st = evaluate([]); APP.selDerm = null; C.clearPulses(); C.clearMarks(); C.clearNerveStates(); C.paintCord(null); C.highlight([]);
  S.showParts = new Set(); setMap('none'); C.setLayer('skin', false); APP.skinAuto = 0; syncLayerBoxes(); if (APP.cut) setSpineCut(false); C.setSee(false); C.setGhost(false); $$('#tools .btn[aria-pressed]').forEach(b => { if (b.textContent === 'Labels') return; if (b.id !== 'bPanel') b.setAttribute('aria-pressed', 'false'); });
  $$('#caselist .cbtn').forEach(b => b.setAttribute('aria-pressed', 'false')); $('#casebox').innerHTML = ''; renderExam(); hud(); view('body'); $('#pick').classList.remove('on');
  import('./xsec.js?v=977').then(m => m.refresh(APP));
}
renderCases(); renderAbout();
C.load(p => $('#lbar').style.width = (p * 100) + '%').then(() => {
  $('#load').style.display = 'none';
  renderExplore(); renderExam();
  if (Q.get('layers')) for (const kv of Q.get('layers').split(',')) { const [k, v] = kv.split(':'); C.setLayer(k, v === '1'); }
  if (Q.get('see')) C.setSee(1); if (Q.get('ghost')) C.setGhost(1);
  cbReady = true;
  if (Q.get('case')) loadCase(Q.get('case'), {noView:!!Q.get('view')});
  if (Q.get('map')) setMap(Q.get('map'));
  if (Q.get('cut')) setSpineCut(true);
  if (Q.get('tab')) openTab(Q.get('tab'));
  const v = Q.get('view') ? VIEWS[Q.get('view')] : VIEWS.body; const {t, d} = poseOf(v), dir = [...v.dir]; if (Q.get('side') === 'L') { t[0] = -t[0]; dir[0] = -dir[0]; }
  C.get().controls.target.set(...t); C.get().camera.position.copy(new THREE.Vector3(...t).add(new THREE.Vector3(...dir).normalize().multiplyScalar(d))); if (Q.get('view') && VIEWS[Q.get('view')]) APP.view = Q.get('view');
  if (Q.get('only')) { const g = Q.get('only').split(','); for (const ob of S.nerveList) ob.mesh.visible = g.some(x => ob.d.k.startsWith(x)); }
  window.__ready = 1;
}).catch(e => { $('#err').style.display = 'block'; $('#err').textContent = 'Load error: ' + e.message; console.error(e); });
window.__C = C; window.__ui = {loadCase, setMap, view, testMuscle, runReflex, reset, openTab};

// ---------------- 🎬 Step by step (shared walkgen.js + casewalk.js): every step animates and moves the 3D view ----------------
{
  // real tests only (a treatment such as "elective intubation" is not a test); the right ones for this case come first
  const isTest = k => /^(scan|ncs|lp|us|angio|blood|biopsy|monitor|vc|pressure|exam)$/.test(ACT[k] || '');
  // teaching points mix what the disease does with how it is treated: treatment sentences belong at the end of the walkthrough, not under "Where it shows up"
  const CARE = /\b(treat(ed|ment|ing)?|splint|surger(y|ies)|surgical|decompress(ion)?|inject(ion|ions)?|steroids?|prednisone|methylprednisolone|IVIG|plasma exchange|antivirals?|antibiotics?|physiotherapy|physical therapy|reassure|relocate|repair|pad and|avoid|give|start|image|intubate|recover(s|y)?|prevent|MAP goal|raise MAP|reverse|first line|options:|monitor|radiotherapy|watch for|stop|replace(ment)?|orthosis|carbamazepine)\b/i;
  const splitCare = key => { const say = [], care = []; for (const s of key.flatMap(k => k.split(/(?<=[.!?])\s+(?=[A-Z"0-9])/))) (CARE.test(s) ? care : say).push(s); return say.length ? [say, care] : [key, []]; };
  // the part of the body figure that lights up: from the lesion itself, never guessed from words in the text
  const NWH = {n_lt:['shoulder'], n_ax:['shoulder', 'arm'], n_ss:['shoulder'], n_musc:['arm', 'forearm'], n_rad:['arm', 'forearm'], n_pin:['elbow', 'forearm'], n_srad:['forearm'], n_ain:['elbow', 'forearm'], n_med:['elbow', 'forearm'], n_med1:['forearm'], n_uln:['elbow', 'forearm'],
    n_cfn:['knee', 'leg'], n_dfn:['leg'], n_sfn:['leg'], n_tib:['leg'], n_saph:['leg'], n_sci:['hip', 'thigh', 'leg'], n_fem:['hip', 'thigh'], n_lfcn:['hip', 'thigh'], n_sgl:['hip'], n_obt:['hip', 'thigh'], n_pud:['pelvis'], n_iin:['hip']};
  const NWI = {rln:['neck'], acdfrln:['neck'], cn11:['neck', 'shoulder'], phrenic:['neck', 'lungs'], bell:['brain'], cn3c:['eye', 'brain'], cn3d:['eye'], cn4:['eye'], cn6:['eye', 'brain'], optn:['eye'], cavs:['eye', 'brain'], ino:['eye', 'brain'], zostV1:['eye', 'brain'], x4_crps:['forearm'], x5_morton:['leg'], x5_rls:['leg'], x4_sfn:['leg'], dpn:['leg', 'forearm'], cipn:['leg', 'forearm'], x5_alcneur:['leg', 'forearm'], x4_cmt:['leg', 'forearm'], dlrpn:['spine', 'hip', 'thigh'], lyme:['brain', 'spine'], x7_iron:['stomach', 'liver'], als:['brain', 'spine', 'forearm']};
  const nWhere = c => { const l = c.les[0] || {}, v = String(l.level || ''); if (NWI[c.id]) return NWI[c.id]; if (l.k && NWH[l.k]) return NWH[l.k]; if (l.nerves) return NWH[l.nerves[0]];
    if (c.g === 'cn' || c.g === 'umn' || c.g === 'tox' || c.g === 'psych') return ['brain']; if (c.g === 'ce') return ['spine', 'pelvis']; if (c.g === 'plex') return l.roots || l.part === 'lumbar' ? ['pelvis', 'leg'] : ['shoulder', 'arm', 'forearm'];
    if (l.type === 'cord') return /^C/.test(v) ? ['neck'] : ['spine']; if (/^C5/.test(v)) return ['neck', 'shoulder']; if (/^C/.test(v)) return ['neck', 'forearm']; if (/^L[1-3]/.test(v)) return ['spine', 'thigh']; if (/^(L|S)/.test(v)) return ['spine', 'leg']; if (/^T/.test(v) || l.type === 'roots') return ['spine'];
    return ['arm', 'thigh', 'leg']; };
  const tests = c => [...new Set([...(c.tx?.steps || []), ...(c.tx?.ok || [])])].filter(isTest).map(k => NTX[k] || k);
  // the step box shows the same magnified 3D view as the model, not a stock picture of another disease
  const mag = (G, p) => {
    const c = G.ctx, u = d => Math.min(1, Math.max(0, (G.lt - d) / 4)), T0 = p.T0 || 0, T = T0 + ((p.T1 ?? T0) - T0) * u(1), g = u(.8), L = p.full ? 1 : g * g * (3 - 2 * g);
    const pic = STG.picture(p.id, c.canvas.clientWidth || 600, (c.canvas.clientWidth || 600) * .6, L, T, G.t); G.bg('#0c141b', '#0c141b');
    if (!pic) return; c.drawImage(pic.cv, 0, 0, 1000, 600);
    if (G.lab) { const spots = [[250, 110], [750, 500], [250, 500]]; (pic.labs || []).forEach((l, i) => { const x = l.x * 1000, y = l.y * 600; if (x > 0 && x < 1000 && y > 0 && y < 600) G.label(x, y, l.t, spots[i][0], spots[i][1], {}); }); G.title(p.title); }
  };
  // this patient's own numbers on the monitor, with the temperature in °F and °C
  const ownVitals = (steps, c) => {
    const v = vitals(c), m = {hr:v.hr, rr:v.rr, spo2:v.spo2, bp:v.bp, temp:v.tempF.toFixed(1) + ' °F / ' + v.temp.toFixed(1)}, sick = v.hr > 115 || v.sbp < 92 || v.rr > 24 || v.spo2 < 92;
    for (const s of steps) { if (s.anim === 'patient') Object.assign(s.p, m, {distress:sick && !/^(x6_opioid|x7_benzo|x4_hmg)$/.test(c.id) ? .6 : 0, o2:v.spo2 < 92 ? 'nc' : null, posture:v.rr > 24 && !c.les.some(l => l.type === 'cord') ? 'semi' : null}); else if (s.p?.v?.bp) s.p.v = m; }
  };
  const cut3d = (G, p) => { const c = G.ctx, pic = STG.cutPicture(p.id); G.bg('#0c141b', '#0c141b'); if (pic) c.drawImage(pic, 0, 0, 1000, 600); if (G.lab) G.title(pic || STG.cutOn(p.id) ? p.title : 'Switch on 3D follows to see the cut on the body'); };
  const tune = (steps, n, c) => {
    ownVitals(steps, c);
    const m = STG.magInfo(c); if (!m) return; const at = steps.findIndex(s => s.sy.k === 'cause'); if (at < 0) return;
    Object.assign(steps[at], {t:'What goes wrong' + (/cut across/.test(m.title) ? '' : ': ' + m.title), lv:'Magnified', anim:'mag', p:{id:c.id, title:m.title}});
    const isT = s => s.sy.k === 'tx' && s.sy.tx && !isTest(s.sy.tx), tx = steps.map(isT).lastIndexOf(true);
    // tests: the right picture for this test and this part of the body; anything without one shows the problem itself, magnified
    const reg = STG.isHead(c) || c.les.some(l => /^(brain|stem|cn)$/.test(l.type)) ? 'head' : null, full = (s, name, x) => Object.assign(s, {anim:'mag', p:{id:c.id, title:name, full:1, ...x}});
    const testPic = (s, k) => {
      const name = NTX[k] || k, a = ACT[k], w = name.toLowerCase(); if (a === 'ncs') return Object.assign(s, {anim:'tests', p:{kind:'nerve', title:name}}); if (a === 'blood') return Object.assign(s, {anim:'tests', p:{kind:'lab', title:name}});
      if (a === 'monitor' && /ecg/.test(w)) return Object.assign(s, {anim:'tests', p:{kind:'ecg', title:name}}); const kind = a === 'us' || /duplex|ultrasound/.test(w) ? 'us' : a !== 'scan' ? null : /\bmri\b/.test(w) && !/^ct/.test(w) ? 'mri' : /x-ray/.test(w) ? 'xray' : /^ct|\bct\b/.test(w) && !/^mri/.test(w) ? 'ct' : 'mri'; if (!kind || !window.WalkScan) return full(s, name);
      const chest = /ct chest/.test(w) && !/mri/.test(w), f = reg && !chest ? {reg:'head', fnd:''} : window.WalkScan.of('nervous-system', kind, c.t, name); if (chest) Object.assign(f, {reg:'chest', fnd:''}); if (k === 'echoV') Object.assign(f, {reg:'heart', fnd:''}); if (f.fnd === 'disc' && c.les.some(l => l.type === 'cord')) f.fnd = 'cord'; Object.assign(s, {anim:'tests', p:{kind, title:name, ...f}});
    };
    const first = [...(c.tx?.steps || []), ...(c.tx?.ok || [])].find(isTest), heals = (c.tx?.steps || []).filter(k => !isTest(k));
    for (const s of steps) {
      if (s.sy.k === 'test' && first) testPic(s, first); if (s.sy.k !== 'tx' || !s.sy.tx) continue; const k = s.sy.tx, a = ACT[k] || 'drug', name = NTX[k] || k; if (isTest(k)) { testPic(s, k); s.lv = 'Tests'; s.three = 'What the test looks at'; continue; }
      const i = heals.indexOf(k), T0 = i / heals.length * m.rec, T1 = (i + 1) / heals.length * m.rec;
      if (a === 'decomp' && !/^(rt|onc)$/.test(k)) Object.assign(s, {anim:'tx_surgery', p:{title:name}}); else if (k === 'lysis') Object.assign(s, {anim:'tx_anticoag', p:{lysis:1, title:name}});
      else if (/^tx_(assess|generic|surgery|drain|fluids|splint)$/.test(s.anim) && !(s.anim === 'tx_splint' && c.les.some(l => l.type === 'cord')) || /^(turn|sit|eye|bedrest|foot|swim|coil|orth|mortT|vRehab|mdt|ttbRx|pud2|mob|hemin|pam|naRe|reduce|hipR|sling|plex)$/.test(k) || /^(stop|exam|care|gas|cool|inj)$/.test(a)) full(s, name, {T0, T1});
    }
    // a real cut through the body at the problem, right after the close-up
    steps.splice(at + 1, 0, {t:'Cut through at the problem', lv:'Gross anatomy', anim:'cut3d', p:{id:c.id, title:'The body cut open at the problem'}, d:'The 3D body is cut at the level of the problem, so you see what lies around it: skin, the fat under it, each muscle in cross-section, bone with its marrow, and the nerves that run through. Turn it with the ↺ ↻ buttons.', three:'A real cut through the body', sy:{k:'cut'}});
    const tx2 = steps.map(isT).lastIndexOf(true);
    if (m.heal && tx2 > 0) steps.splice(tx2 + 1, 0, {t:'Up close: what treatment changes', lv:'Magnified', anim:'mag', p:{id:c.id, title:m.title, full:1, T0:0, T1:Math.max(m.rec, .55)}, d:m.heal + '.', tx:true, sy:{k:'heal'}});
  };
  const setup = () => {
    if (!window.WalkGen) return setTimeout(setup, 300);
    window.WalkGen.anims.mag = mag; window.WalkGen.anims.cut3d = cut3d;
    window.WalkGen.setup({sim:'nervous-system', host:'#casebox > h2', current:() => APP.case?.id, get:id => byId[id], pics:c => window.StepScan?.pics(imgsFor('case:' + c.id)),
      norm:c => { const m = CASEMORE[c.id], [say, care] = splitCare(c.key || []);
        return {title:c.t, where:nWhere(c), side:c.les[0]?.side, story:c.story, mech:[c.sum + '.', m?.m, ...say].filter(Boolean).join(' '), find:m ? m.ex : say, signs:[c.sum, ...(m ? m.ex : say).slice(0, 2)],
        watch:[...care, m?.co].filter(Boolean).join(' '), dx:tests(c),
        tx:(c.tx?.steps || []).map(k => ({n:NTX[k] || k, why:whyTx(c.id, k), k})), pearl:(c.key || [])[0] || '', heal:false, noScene:true, sc:/^(c[5-8]|l[3-5]|s1)rad$|^redisc$|^x4_farlat$/.test(c.id) ? {s:['disc-root'], tx:0} : /^(cts|ulnar|guyon|tarsal|meralgia|saph|fibular|radial|crutch|x4_pronsyn)$/.test(c.id) ? {s:['nerve-squeeze']} : c.id === 'msmy' ? {s:['ms-plaque']} : /^(ino|optn)$/.test(c.id) ? {s:['ms-plaque'], tx:0} : c.id === 'sci_t4' ? {s:['dysreflexia']} : /^sci_c[34567]$/.test(c.id) ? {s:['spastic'], r:[[0, 1]], tx:0} : /^(x4_hsp|x8_cp|x7_baclofen)$/.test(c.id) ? {s:['spastic'], r:[[3, 3]], tx:0} : c.id === 'x5_phn' ? {s:['pain-sens']} : c.id === 'x4_crps' ? {s:['pain-sens'], tx:0} : undefined,
        stages:['Day 1', 'Week 1', 'Week 4', 'Month 3', 'Month 6']}; },
      sync:(sy, c, i, step) => { if (APP.case?.id !== c.id) return; if (!STG.active()) stageOn(c, {noView:true}); STG.act(sy, step, c); },
      tune:(steps, n, c) => { tune(steps, n, c); window.SpineScan?.tune(steps, c); }, unfollow:() => STG.rest(), close:() => STG.rest()});
  };
  setup();
}
