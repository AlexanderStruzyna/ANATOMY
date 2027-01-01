import * as C from './core.js?v=1223';
window.__simC = C;   // shared bodyctl.js (travel bar, skin double-tap, vitals size) reads the camera through this
import * as FX from './fx.js?v=1223';
import {buildIndex, search, esc, highlight} from './search.js?v=1223';
import {SCENARIOS, REGION_NAMES, TYPE_NAMES} from './scenarios.js?v=1223';
import {MSKPT} from './mskpatients.js?v=1223';
import {INFO, infoFor} from './anatomy.js?v=1223';
import {describe, story, viewsFor, sideDir} from './views.js?v=1223';
import {KINDS, NAMES, insetsFor, tabName, insetKey} from './insets.js?v=1223';
import {IMG, imgKey, imgFits} from './images.js?v=1223';
import {TXG} from './txguide.js?v=1223';
import {txPic} from './txpics.js?v=1223';
import {OIPIC} from './oipics.js?v=1223';
// close-ups for a scenario: real published images first (when we have verified ones), then the diagrams
const insetList = s => [...(!s.cbpt && OIPIC[s.id]?.length ? [{k:'photo', o:{}}] : []), ...insetsFor(s)];
const tabN = x => x.k === 'photo' ? 'Real images' : tabName(x);
const TG = {k:null, p:1};
import {initBuilder} from './builder.js?v=1223';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const UI = {scn:null, side:'R', playing:false};
window.MSK = {C, FX, UI, SC:SCENARIOS};

// ---------- tabs ----------
function tab(id) { $$('.tab').forEach(b => b.setAttribute('aria-selected', b.dataset.p === id)); $$('.pane').forEach(p => p.classList.toggle('on', p.id === id)); try { localStorage.setItem('msk.tab', id); } catch (e) {} }
$$('.tab').forEach(b => b.onclick = () => tab(b.dataset.p));

// ---------- search ----------
const IX = buildIndex(SCENARIOS, [['t', 8], ['syn', 6], [d => REGION_NAMES[d.r], 3], [d => [TYPE_NAMES[d.k], ...(d.k2 || []).map(k => TYPE_NAMES[k])].join(' '), 3], ['sum', 2], [d => [d.mech, d.pres, d.exam, d.img, d.cls, d.mgmt, d.comp, d.pearl, ...(MSKPT[d.id] || [])].join(' '), 0.6]]);
const fR = $('#fR'), fK = $('#fK'), fA = $('#fA');
fR.innerHTML = '<option value="">All regions</option>' + Object.entries(REGION_NAMES).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
fK.innerHTML = '<option value="">All types</option>' + Object.entries(TYPE_NAMES).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
const ACU = {E:'Emergency', U:'Urgent', R:'Routine'};
function runSearch() {
  const q = $('#q').value, r = fR.value, k = fK.value, a = fA.value;
  const res = search(IX, q, d => (!r || d.r === r) && (!k || d.k === k || (d.k2 || []).includes(k)) && (!a || d.a === a));
  if (!q.trim()) res.sort((x, y) => x.d.t.localeCompare(y.d.t));
  $('#cnt').textContent = `${res.length} of ${SCENARIOS.length} scenarios` + (q.trim() ? ` for "${q.trim()}"` : '');
  $('#res').innerHTML = res.map(({d}) => `<li><button data-id="${esc(d.id)}"><span class="t">${highlight(d.t, res.terms)}</span><span class="s"><span class="tag ${d.a}">${ACU[d.a] || ''}</span><span class="tag">${esc(REGION_NAMES[d.r] || '')}</span>${highlight(d.sum, res.terms)}</span></button></li>`).join('') || '<li class="note">No match. Try fewer words, a body part (knee, wrist) or a type (fracture, tear).</li>';
}
$('#q').addEventListener('input', runSearch); [fR, fK, fA].forEach(s => s.onchange = runSearch);
$('#res').onclick = e => { const b = e.target.closest('button[data-id]'); if (b) openScenario(SCENARIOS.find(s => s.id === b.dataset.id)); };

// ---------- scenario view ----------
// implants show best through see-through bone; casts and braces sit on the skin
const INNER = new Set(['plate', 'nail', 'screws', 'kwire', 'exfix', 'arthro', 'rods', 'kypho', 'tkr']);
const OUTER = new Set(['cast', 'splint', 'boot', 'sling', 'brace', 'harness', 'traction', 'rest', 'fasciotomy', 'drain', 'inject', 'arthroscopy', 'abx', 'factor', 'meds', 'meds2']);
const PRESET = {
  implant:{skin:[false], muscle:[true, 0.08], connective:[true, 0.2], cartilage:[true, 0.5], bone:[true, 0.42]},
  skinFull:{skin:[true, 1], muscle:[true, 1], connective:[true, 1], cartilage:[true, 1], bone:[true, 1]},
  frame:{skin:[true, 1], muscle:[true, 0.16], connective:[true, 0.4], cartilage:[true, 1], bone:[true, 1]},   // the patient's own skin with an opening over the injury
  bone:{skin:[false], muscle:[true, 0.16], connective:[true, 0.4], cartilage:[true, 1], bone:[true, 1]},
  muscle:{skin:[false], muscle:[true, 1], connective:[true, 1], cartilage:[true, 1], bone:[true, 1]},
  deep:{skin:[false], muscle:[true, 0.5], connective:[true, 0.9], cartilage:[true, 1], bone:[true, 1]},
  skin:{skin:[true, 0.5], muscle:[true, 1], connective:[true, 1], cartilage:[true, 1], bone:[true, 1]},
  all:{skin:[false], muscle:[true, 1], connective:[true, 1], cartilage:[true, 1], bone:[true, 1]},
  boneOnly:{skin:[false], muscle:[false], connective:[false], cartilage:[true, 1], bone:[true, 1]},
  muscleOnly:{skin:[false], muscle:[true, 1], connective:[true, 1], cartilage:[false], bone:[false]},
  tendon:{skin:[false], muscle:[true, 0.1], connective:[true, 1], cartilage:[true, 1], bone:[true, 0.55]},
};
function setPreset(name) {
  const p = PRESET[name] || PRESET.all, open = /^(bone|implant|frame)$/.test(name) && UI.scn && FX.opening(name !== 'bone');
  const cut = UI.scn?.cut, sc = name === 'implant' && /spine/.test(UI.scn?.r) ? FX.spineCut() : null;   // spine implants lie beside the midline, a bone that is opened itself needs no cut through the whole body
  if (sc != null) C.setClip(true, 'x', sc / (C.bodyBox().getSize(new C.THREE.Vector3()).x / 2)); else if (cut) { const on = !(name === 'implant' && FX.cutOpen()) && !/^(skinFull|frame)$/.test(name); if (C.S.clip.on !== on || C.S.clip.pos !== cut[1]) C.setClip(on, cut[0], cut[1]); } else if (UI.spine) C.setClip(false); UI.spine = sc != null; FX.wholeMetal(UI.spine || C.S.clip.on && FX.cutOpen());   // metal in a bone that is cut open is shown whole
  for (const [k, [on, op]] of Object.entries(p)) { C.S.layer[k].on = on; if (op !== undefined) C.S.layer[k].op = open && /muscle|connective/.test(k) || k === 'bone' && (FX.cutOpen() || sc != null) ? 1 : op; }
  C.S.cover = name === 'skinFull'; C.S.thin = open && name === 'implant' ? 0.3 : 0;   // nerves and vessels step back while an implant is shown
  UI.noExtra = C.S.cover || C.S.thin || name === 'frame' || !!open && open.nv === false; extras();
  C.setWindow(open || null);   // solid muscles with an opening over the injury instead of a stack of see-through ones
  C.applyLayers(); renderLayers();
}

/** The extra drawn nerves and vessels of ../anat3d.js have no opening of their own: they are left out where they would hang in front of it. */
function extras() { for (const x of window.Anat3D?.items?.() || []) if (x.mesh) x.mesh.visible = !UI.noExtra && x.on !== false; }
/** Back to the plain body before another tool takes over the view (a region up close, the reset button): no opening, no whole skin. */
UI.plain = () => { C.S.cover = false; C.S.thin = 0; C.S.quiet = false; UI.noExtra = false; C.setWindow(null); extras(); };
window.__simBuild = {ready: () => !!(C.S.parts && C.S.parts.length && C.get().fxGroup), get: id => SCENARIOS.find(c => c.id === id), cur: () => UI.scn && UI.scn.id, list: () => SCENARIOS.map(c => c.id), load(id) { const c = SCENARIOS.find(q => q.id === id); if (c) openScenario(c); }};   // ../casebuild.js
window.__simCases = () => SCENARIOS.map(c => [c.id, (c.n || c.label || c.title || c.t || c.name || c.id)]);   // case list for ../crosslink.js (tools/crosslink)
export function openScenario(s, opts = {}) {
  if (!s) return;
  window.__cbLeave && window.__cbLeave();
  setTimeout(() => window.CrossSim && window.CrossSim.open(s.id), 0);
  UI.scn = s; UI.side = s.side || 'R';
  C.showAll(); C.pick(null); stopPlay(); $('#zoneSel').value = '';
  FX.state.t = 0; $('#tt').value = 0;
  $('#tlab').textContent = 'Preparing the injury on the 3D body...';
  $('#chip').innerHTML = `<b>${esc(s.t)}</b> · ${sideless(s) ? '' : UI.side === 'L' ? 'left ' : 'right '}${esc(REGION_NAMES[s.r] || '').toLowerCase()}`;
  UI.inset.list = insetList(s); UI.inset.i = 0; UI.inset.pi = 0;
  renderDetail(s); $('#viewcap').hidden = true; $('#txbar').innerHTML = ''; $('#mon').innerHTML = '';
  if (!opts.stay) tab('pD');
  const token = UI.token = (UI.token || 0) + 1;
  if (!opts.sync) { setTimeout(() => { if (token === UI.token) finishOpen(s, opts); }, 40); return; }
  finishOpen(s, opts);
}
// the spine, head and whole body have no left or right version; a chest or pelvis case only when it changes a one-sided part
function sideless(s) { return /^(cspine|tlspine|head|whole)$/.test(s.r) || (/^(chest|pelvis)$/.test(s.r) && !(s.fx || []).some(f => /rib|clavicle|scapula|hip bone|femur|costal/.test(String(f.fr || f.dis || f.mark || '')))); }
function finishOpen(s, opts) {
  FX.load(s, UI.side);
  setPreset(s.layers || (s.k === 'fracture' || s.k === 'dislocation' ? 'bone' : 'muscle'));
  if ((s.layers === 'xray') !== C.S.xray) { C.setXray(s.layers === 'xray'); $('#bX').setAttribute('aria-pressed', C.S.xray); }
  if (s.hideZones && C.S.zoneMap) { const tg = new Set(s.hideZones.map(z => z + '.' + UI.side)); for (const p of C.S.parts) if ((C.S.zoneMap[p.id] || []).some(t => tg.has(t))) C.S.hidden.add(p.id); }
  if (s.hide) for (const nm of s.hide) for (const p of C.S.parts.filter(q => q.base === nm && (s.hideBoth || q.side === UI.side || q.side === 'M'))) C.S.hidden.add(p.id);
  C.WAIST.value = s.waist || 96; C.S.quiet = !/burs|baker|shoulder impinge|pes-anserine/i.test(s.id + ' ' + s.t);   // bursae only where they matter
  clearWay(s); extras();
  if (s.cut) { C.setClip(true, s.cut[0], s.cut[1]); $('#bCut').setAttribute('aria-pressed', true); } else if (C.S.clip.on) { C.setClip(false); $('#bCut').setAttribute('aria-pressed', false); }
  C.applyLayers();
  if (s.isolate) C.isolate(C.S.parts.filter(p => new RegExp(s.isolate).test(p.base)).map(p => p.id));
  focusScn(s, eyeDir(s), s.zoom || 1);
  renderTx(s); renderInset();
  $('#tlab').textContent = 'Uninjured. Drag the slider or press Play.';
  try { if (s.id && !s.custom) history.replaceState(null, '', '#' + s.id); } catch (e) {}
  if (opts.play !== false) setTimeout(() => play(), 250);
}
UI.open = openScenario;
// Take the parts of the body that only get in the way off the picture: the thigh behind a wrist, the hand in front of a thigh.
// A limb case keeps its own limb and every body part the case itself changes; "Show the whole body" brings the rest back.
const TRUNK = ['chest', 'abdomen', 'back', 'pelvis', 'neck', 'head', 'skull', 'face', 'shoulder', 'hip', 'thigh', 'leg', 'foot'];   // the arms hang over the ribs, spine and pelvis
const WAY = {hand:['arm', 'forearm', 'hand'], wrist:['arm', 'forearm', 'hand'], forearm:['arm', 'forearm', 'hand'], elbow:['shoulder', 'arm', 'forearm', 'hand'], arm:['shoulder', 'arm', 'forearm', 'hand'],
  thigh:['pelvis', 'abdomen', 'hip', 'thigh', 'leg', 'foot'], hip:['pelvis', 'abdomen', 'back', 'hip', 'thigh', 'leg', 'foot'], knee:['thigh', 'leg', 'foot'], leg:['thigh', 'leg', 'foot'], ankle:['leg', 'foot'], foot:['leg', 'foot'],
  chest:TRUNK, pelvis:TRUNK, tlspine:TRUNK};
const WAY2 = new Set(['hip', 'thigh', 'chest', 'pelvis', 'tlspine']);   // both legs stay for these, so the two sides can be compared
const UPPER = /axillary|brachi|ulnar|subclavian|radial|median nerve/i, ARMR = /^(hand|wrist|forearm|elbow|arm)$/;
let wayX = null;   // the extra drawn nerves and vessels of ../anat3d.js follow the same rule
function wayExtras(on) {
  if (!on) { if (wayX) for (const [x, was] of wayX) { x.on = was; x.mesh.visible = was; } wayX = null; return; }
  const A = window.Anat3D?.items?.(); if (!A || !A.length || wayX) return;
  const s = UI.scn, r = s.view && WAY[s.view] ? s.view : s.r, up = ARMR.test(r), trunk = /chest|spine/.test(r), sd = UI.side === 'L' ? /^left /i : /^right /i; wayX = [];
  for (const x of A) { const n = x.n || x.mesh.name || '', cut = s.stump && /popliteal|tibial|fibular|saphenous|sural|pedis|plantar/i.test(n); if (!cut && (UPPER.test(n) && !(trunk && /subclavian/i.test(n))) === up && (sd.test(n) || WAY2.has(r))) continue; wayX.push([x, x.on]); x.on = false; x.mesh.visible = false; }
  C.redraw();
}
function clearWay(s) {
  UI.way = null; C.S.way = null; wayExtras(false); const wr = s.view && WAY[s.view] ? s.view : s.r, keep = wr === 'foot' && s.dir === 'top' ? ['foot'] : WAY[wr]; const zm = C.S.zoneMap;
  if (!keep || !zm || s.view === 'whole' || s.r === 'whole') return;
  const sd = UI.side === 'L' ? 'L' : 'R', two = WAY2.has(s.view && WAY[s.view] ? s.view : s.r), tags = new Set();
  for (const z of keep) { tags.add(z); tags.add(z + '.' + sd); if (two) tags.add(z + '.' + (sd === 'R' ? 'L' : 'R')); }
  for (const e of FX.state.effects || []) for (const t of (e.p && zm[e.p.id]) || []) tags.add(t);
  UI.way = C.S.parts.filter(p => p.c !== 'skin' && zm[p.id] && zm[p.id].length && (!zm[p.id].some(t => tags.has(t)) || keep === TRUNK && /pronator teres/.test(p.base)) && !C.S.hidden.has(p.id)).map(p => p.id);
  if (!UI.way.length) { UI.way = null; return; }
  for (const id of UI.way) C.S.hidden.add(id); waySet();
  wayExtras(true); if (!wayX) setTimeout(() => { if (UI.scn === s && UI.way && !UI.wayOff) { wayExtras(true); extras(); C.redraw(); } }, 2500);   // still loading
}
// a drawn nerve or vessel that mostly runs over hidden bones goes as well, so no loose ends hang in the air
function waySet() { const s = UI.scn; C.S.way = new Set([...UI.way, ...(s.hideZones ? C.S.hidden : [])]); C.S.way.min = s.dir === 'top' ? 0 : 0.32; }
function restBody() { const b = $('#restBtn'); if (!UI.way) return; UI.wayOff = !UI.wayOff; for (const id of UI.way) UI.wayOff ? C.S.hidden.delete(id) : C.S.hidden.add(id); UI.wayOff ? C.S.way = null : waySet(); wayExtras(!UI.wayOff); C.applyLayers(); if (b) b.textContent = UI.wayOff ? 'Hide the rest of the body' : 'Show the rest of the body'; }
/** Where a case is looked at from: its side (dir) or an exact direction (eye, written for the right side of the body). */
function eyeDir(s) { return s.eye ? new C.THREE.Vector3(UI.side === 'L' && !/spine|head|whole/.test(s.r) ? -s.eye[0] : s.eye[0], s.eye[1], s.eye[2]) : sideDir(s, UI.side); }
// frame the injury itself rather than the whole region, a little closer than the region view
function focusScn(s, dir, zoom = 1) {
  const R = C.REGIONS[s.view || s.r]; const c = s.r !== 'whole' && s.view !== 'whole' && R ? FX.injuryCenter() : null;
  if (!c || !isFinite(c.x)) { C.focus(s.view || s.r, UI.side, dir, zoom); return; }
  const d = Math.max(30, R.d * (/pelvis|tlspine|chest|thigh|leg|arm|forearm/.test(s.view || s.r) ? 0.6 : 0.72)) * zoom;
  C.focusAt(c, d, dir);
}
function allViews(s) {
  const v = viewsFor(s, UI.side);
  const ins = insetList(s).map((x, i) => ({n:'Close-up: ' + tabN(x).toLowerCase(), inset:i, layers:s.layers || 'deep', dir:s.dir || 'front', cap:x.k === 'photo' ? `Real X-rays, scans or photos of this condition from published case reports (${OIPIC[s.id].length}).` : KINDS[x.k](1, {...x.o, tx:new Set()}).cap}));
  return [v[0], ...ins, ...v.slice(1)];
}
function applyView(s, v, btn) {
  if (!v) return;
  if (v.inset != null) { UI.inset.on = true; UI.inset.i = v.inset; }
  if (C.S.zone) { C.S.zone = null; C.S.iso = null; $('#zoneSel').value = ''; }
  setPreset(v.layers === 'xray' ? 'bone' : v.layers);
  const xr = !!v.xray || v.layers === 'xray';
  if (xr !== C.S.xray) { C.setXray(xr); $('#bX').setAttribute('aria-pressed', xr); }
  if (v.cut) { C.setClip(true, v.cut[0], v.cut[1]); $('#bCut').setAttribute('aria-pressed', true); }
  else if (C.S.clip.on && !s.cut) { C.setClip(false); $('#bCut').setAttribute('aria-pressed', false); }
  if (v.ligs) { C.S.layer.lig.on = true; C.S.layer.lig.op = 1; }
  C.applyLayers(); renderLayers();
  focusScn(s, v.dir, v.zoom || 1);
  $('#viewcap').hidden = false; $('#viewcap').innerHTML = `<b>${esc(v.n)}.</b> ${esc(v.cap)}`;
  $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', b === btn));
  if (FX.state.t < 0.02) setT(1); else renderInset();
  if (window.innerWidth < 960) $('#stage').scrollIntoView({behavior:'smooth', block:'start'});
}
function sec(h, v) { if (!v) return ''; const items = Array.isArray(v) ? v : [v]; return `<h4>${esc(h)}</h4>` + (items.length > 1 ? '<ul>' + items.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : `<p>${esc(items[0])}</p>`); }
function renderDetail(s) {
  const tgd = $('#txguide'); if (tgd?.closest('#pD')) $('.stagecol').append(tgd);   // the guide card lives in the case, which is about to be redrawn
  $('#pD').innerHTML = `<h2>${esc(s.t)}</h2><p class="sum"><span class="tag ${s.a}">${ACU[s.a] || ''}</span><span class="tag">${esc(REGION_NAMES[s.r] || '')}</span><span class="tag">${esc(TYPE_NAMES[s.k] || '')}</span> ${esc(s.sum)}</p>
   ${(() => { const p = s.cbpt || MSKPT[s.id]; return p ? `<details class="ptbox" open><summary>🧑 The patient: <b>${esc(p[0])}</b></summary><p><b>What happened:</b> ${esc(p[1])}</p><p><b>History:</b> ${esc(p[2])}</p><p><b>In this patient:</b> ${esc(p[3])}</p></details>` : ''; })()}
   ${txFor(s).length ? `<button class="btn sm jumptx" id="jumptx" style="margin:0 0 8px;padding:.3em .75em;font-size:.85em" title="Skip the reading and go straight to the treatments">🎯 Jump to treat</button>` : ''}
   ${txFor(s).length ? `<div id="mtx"><h4>🎯 Treatments for this patient</h4><p class="note" style="margin-top:0">Tap one to see it done on the model, step by step.</p><div class="mtxl">${txFor(s).map(k => `<button class="btn" data-mtx="${k}" aria-pressed="false">${esc(txFit(k, s)?.[0] || TXN[k] || k)}</button>`).join('')}</div><div id="mtxg"></div></div>` : ''}
   <div class="bar2"><button class="btn" id="sideBtn">Show ${UI.side === 'L' ? 'right' : 'left'} side</button>${s.r ? `<button class="btn" id="refocus">Recenter view</button>` : ''}${WAY[s.view && WAY[s.view] ? s.view : s.r] ? `<button class="btn" id="restBtn">Show the rest of the body</button>` : ''}</div>
   <h4>Suggested views</h4><p class="note" style="margin-top:0">Tap a view to move the camera and change the layers. Each one explains what to look for.</p>
   <ul class="res views">${allViews(s).map((v, i) => `<li><button data-view="${i}"><span class="t">${esc(v.n)}</span><span class="s">${esc(v.cap)}</span></button></li>`).join('')}</ul>
   ${(() => { const d = describe(s); return d.length ? `<h4>What the 3D model shows</h4><ul>${d.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''; })()}
   ${sec('Mechanism', s.mech)}${sec('Inside the tissue', s.how)}${sec('Presentation', s.pres)}${sec('Examination', s.more ? [...[].concat(s.exam || []), ...s.more] : s.exam)}${sec('Imaging and tests', s.img)}${sec('Classification', s.cls)}${sec('Management', s.mgmt)}${sec('Treatment in order', s.plan)}${sec('Recovery', s.rec)}${sec('Complications', s.comp)}
   ${s.pearl ? `<div class="pearl"><b>Clinical pearl.</b> ${esc(s.pearl)}</div>` : ''}
   ${s.related ? `<h4>Related</h4><div class="grid2">${s.related.map(id => SCENARIOS.find(x => x.id === id)).filter(Boolean).map(x => `<button class="btn" data-rel="${esc(x.id)}">${esc(x.t)}</button>`).join('')}</div>` : ''}
   <p class="note" style="margin-top:14px">Deformation is illustrative. Drawn ligaments and nerve paths are approximate.</p>`;
  const VW = allViews(s);
  $$('[data-view]').forEach(b => b.onclick = () => applyView(s, VW[+b.dataset.view], b));
  const sb = $('#sideBtn'); if (sb) sb.onclick = () => { const ns = UI.side === 'L' ? 'R' : 'L'; openScenario({...s, side:ns}, {stay:true}); };
  UI.wayOff = false; const rb = $('#restBtn'); if (rb) rb.onclick = restBody;
  const rf = $('#refocus'); if (rf) rf.onclick = () => focusScn(s, eyeDir(s), s.zoom || 1);
  if (tgd && $('#mtxg')) $('#mtxg').append(tgd);
  $$('[data-mtx]').forEach(b => b.onclick = () => $(`#txbar [data-tx="${b.dataset.mtx}"]`)?.click());
  const jb = $('#jumptx'); if (jb) jb.onclick = () => { const bar = $('#txbar'), box = $('#mtx'), pt = $('#pD .ptbox'); if (!bar || !box) return; if (pt) pt.open = true; (pt || box).scrollIntoView({block:'start', behavior:'smooth'});
    if (!bar.querySelector('[data-tx][aria-pressed=true]')) bar.querySelector('[data-tx]')?.click();   // show the first treatment straight away
    box.animate?.([{boxShadow:'0 0 0 3px #ffd27f'}, {boxShadow:'0 0 0 0 transparent'}], {duration:1400}); };
  $$('[data-rel]').forEach(b => b.onclick = () => openScenario(SCENARIOS.find(x => x.id === b.dataset.rel)));
  $('#pD').scrollTop = 0;
}
const TXN = {inject:'Injection', arthroscopy:'Arthroscopy', brace:'Brace', traction:'Traction', harness:'Pavlik harness', tkr:'Knee replacement', factor:'Clotting factor', reduce:'Reduce', plate:'ORIF plate', nail:'IM nail', screws:'Screw fixation', kwire:'K-wires', exfix:'External fixator', cast:'Cast', splint:'Splint', boot:'Walking boot', sling:'Sling', arthro:'Hip replacement', rods:'Spinal fusion', kypho:'Kyphoplasty', fasciotomy:'Fasciotomy', repair:'Surgical repair', rest:'Rest, ice, elevation', drain:'Drain / washout', abx:'Antibiotics', meds:'Medicine', meds2:'Second medicine'};
const txFit = (k, s) => s?.txn?.[k] || window.MSKTXN?.[s?.id]?.[k];   // the case's own words (txn), then txfit.js
const txName = (k, s = UI.scn) => txFit(k, s)?.[0] || TXG[k]?.n || TXN[k] || k, txWhy = (k, s = UI.scn) => txFit(k, s)?.[1] || TXG[k]?.why || '';   // a case can name its own treatments (txn)
/** The steps, care and risks of a treatment for this patient: the case's own, a shared set of txfit.js, or the general ones. */
function guideOf(k, s = UI.scn) {
  const g = TXG[k], f = txFit(k, s), M = window.MSKTXG || {}, n = f?.[0] || ''; if (!g) return null; const own = f?.[2] || M[s?.id + ':' + k]; if (own) return {...g, ...own}; if (!f) return g;
  const set = k === 'rest' ? /exerc|training|strength|stretch|raises|therapy|rehab|program|keep moving|stay active/i.test(n) ? 'ex' : /\bice\b|compression/i.test(n) && !/shaping/i.test(n) ? '' : null
    : k === 'splint' && /night|resting hand/i.test(n) ? 'night' : k === 'traction' ? {'shoulder-anterior':'pull', 'shoulder-posterior':'pull', 'jumped-facets':'tongs', 'aars-child':'halter'}[s.id] || ''
    : k === 'reduce' && /tongs|facets/i.test(n) ? 'tongs' : k === 'brace' ? /collar|halo/i.test(n) ? 'collar' : /foot orthosis/i.test(n) ? 'afo' : /counterforce/i.test(n) ? 'strap' : /spine/.test(s.r) || /scoliosis/i.test(n) ? 'trunk' : /arch support|vitamin|head padded/i.test(n) ? null : '' : '';
  return set === null ? {n, steps:[], recovery:'', care:[], risks:[]} : set ? {...g, ...M[set]} : g;
}
window.__txGuide = (id, k) => guideOf(k, SCENARIOS.find(c => c.id === id));   // the lessons read it (institution/drive.js)
// what kind of treatment it is, for the explanations that are written once for all patients who get it
const SORTS = ['reduce', 'plate', 'nail', 'screws', 'kwire', 'exfix', 'traction', 'fasciotomy', 'abx', 'arthroscopy'];
window.__txKind = (id, k) => SORTS.includes(k) && `${id}:${k}` !== 'turf-toe:traction' ? TXG[k].n : '';
// the drawn picture of a treatment follows its kind, not single words of its name
const DRAWN = {plate:['fixation', 'plate'], nail:['fixation', 'nail'], screws:['fixation', 'screw'], kwire:['fixation', 'wire'], rods:['fixation', 'fusion'], exfix:['fixation', 'frame'], arthro:['fixation', 'replace'], tkr:['fixation', 'replace'], cast:['splint'], splint:['splint'], sling:['splint'], boot:['splint'], brace:['splint'], harness:['splint'], abx:['abx'], repair:['surgery'], fasciotomy:['surgery'], traction:['reduce']};
const HOLDS = {replace:'worn or broken surfaces are replaced by metal and plastic', fusion:'the bones are held still until they have grown together', frame:'pins in the bone, joined by a frame outside the skin'};
const redraw = (l, s) => { for (const x of l) { const k = x.tx && /^(tx_|tests$)/.test(x.anim) ? x.sy?.tx : null, [a, kind] = ['rickets:brace', 'turf-toe:traction'].includes(`${s.id}:${k}`) ? [] : DRAWN[k] || []; if (!a) continue;
  x.anim = 'tx_' + a; const p = x.p ||= {}; if (kind) { p.kind = kind; if (kind === 'frame') p.what = 'Pins in the bone, joined by a frame outside the skin'; p.title = `${x.t}: ${HOLDS[kind] || 'the pieces are held in place with metal'}`; } else if (a === 'splint') { p.soft = s.k === 'fracture' || s.k === 'dislocation' ? 0 : 1; p.title = undefined; } else if (a !== 'reduce') p.title = x.t; } };
// treatments named in the management text get a visual too, so every scenario has some
const TXK = [['reduce', /\breduc(e|tion)\b|relocat/], ['splint', /splint/], ['cast', /\bcast(ing)?\b/], ['boot', /\bboot\b|walker/], ['sling', /\bsling\b/],
  ['plate', /\bplates?\b|orif/], ['nail', /\bnail|intramedullary|telescoping rod/], ['screws', /\bscrews?\b/], ['kwire', /k-wire|pinning/], ['exfix', /external fix|ex-fix/],
  ['rods', /fusion|instrumentation|spinal rod/], ['kypho', /kyphoplasty|vertebroplasty/], ['fasciotomy', /fasciotomy/], ['repair', /\brepair|reconstruct|reattach|tenodesis|tendon transfer/],
  ['inject', /inject/], ['arthroscopy', /arthroscop/], ['brace', /\bbrac(e|ing)\b|orthos[ie]s|insoles?/], ['traction', /traction/], ['harness', /harness/],
  ['drain', /drain|washout|debride|aspirat|incision and/], ['abx', /antibiotic/], ['factor', /factor (viii|ix|replacement)|clotting factor/], ['rest', /\brest\b|\bice\b|rice|physio\b|physiotherapy|physical therapy|rehab|activity (change|modification)|stretch/]];
// the text names the treatment only to say that this patient must not or need not have it
const TXNO = {aod: ['traction'], pttd: ['inject'], 'tp-fracture': ['brace'], intertroch: ['screws'], scoliosis: ['screws']};
export function txFor(s) {
  const out = [...(s.tx || [])]; const txt = [].concat(s.mgmt || []).join(' ').toLowerCase(); const bony = (s.fx || []).some(e => e.fr || e.dis || e.wedge);
  for (const [k, re] of TXK) {
    if (out.includes(k) || !re.test(txt)) continue;
    if (TXNO[s.id]?.includes(k)) continue;
    if (['plate', 'nail', 'screws', 'kwire', 'exfix', 'reduce'].includes(k) && !bony) continue;
    if (k === 'rods' && !/spine/.test(s.r)) continue;
    if (k === 'screws' && s.scan && out.includes('rods')) continue;   // the fusion already names its screws
    if (k === 'plate' && /spine/.test(s.r) && out.includes('rods')) continue;   // so does it name its plate
    if (k === 'nail' && /spine|hand|foot|wrist/.test(s.r)) continue;
    if (k === 'kypho' && !(s.fx || []).some(e => e.wedge)) continue;
    out.push(k);
  }
  if (/hip|knee|shoulder/.test(s.r) && /(joint|knee|hip|shoulder|total) replacement|arthroplasty/.test(txt) && !out.includes('arthro') && !out.includes('tkr')) out.push(s.r === 'knee' ? 'tkr' : 'arthro');
  return out.slice(0, 8);
}
UI.txFor = txFor;
// move the camera so that all of what the treatment added is in the picture
function viewTx(k, s) {
  const v = FX.txView(k); if (!v || !isFinite(v.c.x)) return; const cam = C.get().camera, t = Math.tan(cam.fov * Math.PI / 360), a = Math.min(1.5, cam.aspect || 1);
  const d = Math.min(260, Math.max(/hand|foot|wrist/.test(s.r) ? v.near ? 9 : 15 : v.near ? 18 : 26, 1.16 * Math.max(v.h / 2 / t, v.w / 2 / t / a) + v.w / 2)); C.focusAt(v.c, d / (a < 0.8 ? 1.25 / Math.max(a, 0.45) * 0.75 : 1), v.dir || txDir(k, s));
}
// over solid skin the thigh would hide a hand seen from the body's side: look from the front and a little from there
function txDir(k, s) { const d = sideDir(s, UI.side), m = UI.side === 'L' ? 'right' : 'left'; return OUTER.has(k) && ARMR.test(s.r) && d === m ? new C.THREE.Vector3(UI.side === 'L' ? -0.5 : 0.5, 0.06, 1) : d; }
function renderTx(s) {
  const tx = txFor(s);
  $('#txbar').innerHTML = tx.length ? `<span class="lbl" style="align-self:center;font-size:14px;color:var(--mute)">Treatment:</span>` + tx.map(k => `<button class="btn" data-tx="${k}" aria-pressed="false">${esc(txFit(k, s)?.[0] || TXN[k] || k)}</button>`).join('') : '';
  FX.setLabels(Object.fromEntries(tx.map(k => [k, txFit(k, s)?.[0] || TXN[k] || k])));
  $$('[data-tx]').forEach(b => b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); FX.toggleTx(b.dataset.tx, on); if (FX.state.t < 0.99) setT(1);
    if (on && !C.S.xray) { const own = FX.lookFor(b.dataset.tx); setPreset(own ? own : b.dataset.tx === 'exfix' && !/pelvis/.test(s.r) ? 'frame' : INNER.has(b.dataset.tx) ? 'implant' : OUTER.has(b.dataset.tx) ? 'skinFull' : b.dataset.tx === 'reduce' && /fracture|dislocation/.test(s.k) ? 'bone' : 'deep'); viewTx(b.dataset.tx, s); }
    TG.k = on ? b.dataset.tx : [...FX.state.tx].pop() || null; TG.p = on ? 0 : 1; renderGuide(); renderKey(); stageText(); renderInset(); });
  TG.k = null; renderGuide();
}
// ---------- treatment guide card: steps light up as the treatment animation plays ----------
function renderGuide() {
  $$('[data-mtx]').forEach(b => { const on = FX.state.tx.has(b.dataset.mtx); b.setAttribute('aria-pressed', on); b.classList.toggle('tkok', on); });
  const el = $('#txguide'); const k = TG.k; const g = k && guideOf(k);
  if (!g || !FX.state.tx.has(k)) { el.hidden = true; return; }
  el.hidden = false; const n = g.steps.length; const cur = TG.p >= 1 ? n : Math.min(n - 1, Math.floor(TG.p * n));
  el.classList.toggle('idle', TG.p >= 1);
  const act = [...FX.state.tx].filter(x => TXG[x]);
  el.innerHTML = `${act.length > 1 ? `<div class="tg-tabs">${act.map(x => `<button data-tg="${x}" aria-pressed="${x === k}">${esc(txName(x))}</button>`).join('')}</div>` : ''}
    <div class="tg-h"><b>${esc(txName(k))}</b><button class="btn" id="tgPlay">${TG.p < 1 ? 'Playing…' : 'Replay steps'}</button></div>
    <p class="why">${esc(txWhy(k))}</p>${(() => { const im = txPic(k, UI.scn); return im ? `<figure class="tg-fig"><img src="${esc(im.src)}" alt="${esc(im.d)}" loading="lazy"><figcaption><b>Real example.</b> ${esc(im.d)} <span class="credit">Image: ${esc(im.a)}, <a href="${esc(im.u)}" target="_blank" rel="noopener">${esc(im.l)}, Wikimedia Commons</a></span></figcaption></figure>` : ''; })()}
    ${n ? `<ol>${g.steps.map((st, i) => `<li class="${i < cur ? 'done' : i === cur ? 'now' : ''}">${esc(st)}</li>`).join('')}</ol>` : ''}
    ${g.recovery ? `<details><summary>Recovery</summary><p>${esc(g.recovery)}</p></details>` : ''}
    ${g.care.length ? `<details><summary>Bedside care</summary><ul>${g.care.map(c => `<li>${esc(c)}</li>`).join('')}</ul></details>` : ''}
    ${g.risks.length ? `<details><summary>Complications to watch for</summary><ul>${g.risks.map(c => `<li>${esc(c)}</li>`).join('')}</ul></details>` : ''}`;
  el.querySelectorAll('[data-tg]').forEach(b => b.onclick = () => { TG.k = b.dataset.tg; TG.p = 1; renderGuide(); });
  $('#tgPlay').onclick = () => { if (TG.p < 1) return; TG.p = 0; FX.replayTx(k); renderGuide(); };
}
C.on('txanim', e => { if (e.k !== TG.k) return; const was = TG.p; TG.p = e.p; const n = guideOf(e.k)?.steps.length || 1;
  if (Math.floor(was * n) !== Math.floor(e.p * n) || e.p >= 1) { renderGuide(); renderInset(); } });
// ---------- colour key: what each colour on screen means ----------
let keySig = '';
function renderKey() {
  const el = $('#ckey'); if (!UI.scn) { el.hidden = true; return; }
  const items = C.S.xray ? [['#dfe8ee', 'Bone (X-ray)', 'solid'], ['#c9ced6', 'Metal shows bright white on X-ray', 'metal']] : FX.legend();
  const sig = JSON.stringify(items); if (sig === keySig && !el.hidden) return; keySig = sig; el.hidden = false;
  el.innerHTML = '<b>Color key:</b>' + items.map(([c, n, k]) => `<span><i class="${k}" style="background:${c};color:${c}"></i>${esc(n)}</span>`).join('');
}
C.on('xray', () => renderKey());
// ---------- injury phase chips under the timeline ----------
const PH = [['Before', 0], ['Cause', 0.3], ['Damage', 0.7], ['Result', 1]];
function renderPhases() {
  const el = $('#phases'); if (!UI.scn) { el.hidden = true; return; } el.hidden = false; const t = FX.state.t;
  const cur = t < 0.02 ? 0 : t < 0.45 ? 1 : t < 0.98 ? 2 : 3;
  if (!el.children.length) { el.innerHTML = PH.map(([n], i) => `<button data-ph="${i}">${n}</button>`).join(''); el.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { stopPlay(); setT(PH[+b.dataset.ph][1]); }); }
  [...el.children].forEach((b, i) => b.setAttribute('aria-current', i === cur));
}
C.on('mon', vals => { $('#mon').innerHTML = vals.map(v => `<span class="m ${v.warn ? 'w' : ''}">${esc(v.l)} <b>${esc(v.v)}</b> ${esc(v.u)}</span>`).join(''); });
// ---------- close-up inset ("visual within a visual") ----------
UI.inset = {list:[], i:0, on:true, real:null};
function renderInset() {
  const el = $('#inset'); const s = UI.scn; const I = UI.inset;
  if (!s || !I.on || !I.list.length) { el.hidden = true; $('#bIn').setAttribute('aria-pressed', !!(s && I.on)); return; }
  el.hidden = false; $('#bIn').setAttribute('aria-pressed', true);
  const cur = I.list[I.i] || I.list[0];
  if (cur.k === 'photo') { const P = OIPIC[s.id] || []; const j = Math.min(I.pi || 0, P.length - 1); const im = P[j];
    el.querySelector('.ins-tabs').innerHTML = I.list.map((x, i) => `<button data-ins="${i}" aria-pressed="${i === I.i}">${esc(tabN(x))}</button>`).join('') + `<button class="x" data-ins="x" aria-label="Hide close-up">×</button>`;
    el.querySelector('.ins-mode').innerHTML = P.length > 1 ? `<button data-pg="-1" aria-label="Previous image">‹</button><span class="pg">${j + 1} of ${P.length}</span><button data-pg="1" aria-label="Next image">›</button><button data-big="1">${el.classList.contains('big') ? 'Smaller' : 'Enlarge'}</button>` : `<button data-big="1">${el.classList.contains('big') ? 'Smaller' : 'Enlarge'}</button>`;
    el.querySelector('.ins-svg').innerHTML = `<div class="oi" role="img" aria-label="${esc(im.d)}"><div class="oit" style="--r:${(im.w / im.h).toFixed(4)};aspect-ratio:${im.w}/${im.h};background-image:url('${esc(im.src)}')"></div></div>`;
    el.querySelector('.ins-cap').innerHTML = `${im.what ? `<b>${esc(im.what)}.</b> ` : ''}${esc(im.d)} <span class="credit">Source: ${esc(im.a)}. <i>${esc(im.j)}</i>. <a href="${esc(im.u)}" target="_blank" rel="noopener">${esc(im.l)}</a>.</span>`;
    el.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { I.pi = (j + +b.dataset.pg + P.length) % P.length; renderInset(); });
    el.querySelectorAll('[data-big]').forEach(b => b.onclick = () => { el.classList.toggle('big'); renderInset(); });
    el.querySelector('.ins-svg .oi').onclick = () => { el.classList.toggle('big'); renderInset(); };
    el.querySelectorAll('[data-ins]').forEach(b => b.onclick = () => { if (b.dataset.ins === 'x') { I.on = false; renderInset(); return; } I.i = +b.dataset.ins; renderInset(); });
    return; }
  el.classList.remove('big');
  const r = KINDS[cur.k](FX.state.t, {...cur.o, tx:FX.state.tx, txp:TG.p});
  const ik = imgKey(cur); // only a picture of this exact condition and body part, never a generic 'healthy' stand-in
  const im = imgFits(IMG[ik], UI.scn) ? IMG[ik] : null;
  const healthy = false; const real = I.real ?? (!healthy && !FX.state.tx.size);
  el.querySelector('.ins-tabs').innerHTML = I.list.map((x, i) => `<button data-ins="${i}" aria-pressed="${i === I.i}">${esc(tabN(x))}</button>`).join('') + `<button class="x" data-ins="x" aria-label="Hide close-up">×</button>`;
  el.querySelector('.ins-mode').innerHTML = im ? `<button data-real="0" aria-pressed="${!real}">Animated diagram</button><button data-real="1" aria-pressed="${real}">${healthy ? 'Real image (healthy)' : 'Real image'}</button>` : '';
  if (im && real) {
    el.querySelector('.ins-svg').innerHTML = `<img src="${esc(im.src)}" alt="${esc(im.d)}" loading="lazy">`;
    el.querySelector('.ins-cap').innerHTML = `${healthy ? 'Healthy tissue, for comparison. ' : ''}${esc(im.d)} <span class="credit">Image: ${esc(im.a)}, <a href="${esc(im.u)}" target="_blank" rel="noopener">${esc(im.l)}, Wikimedia Commons</a></span>`;
  } else { el.querySelector('.ins-svg').innerHTML = r.svg; const ky = insetKey(cur.k, {...cur.o, tx:FX.state.tx});
    el.querySelector('.ins-cap').innerHTML = esc(r.cap) + (ky.length ? `<span class="ins-key">${ky.map(([c, n]) => `<span><i style="background:${c}"></i>${esc(n)}</span>`).join('')}</span>` : ''); }
  el.querySelectorAll('[data-real]').forEach(b => b.onclick = () => { I.real = b.dataset.real === '1'; renderInset(); });
  el.querySelectorAll('[data-ins]').forEach(b => b.onclick = () => { if (b.dataset.ins === 'x') { I.on = false; renderInset(); return; } I.i = +b.dataset.ins; renderInset(); });
}
UI.renderInset = renderInset;
function placeInset() { const el = $('#inset'); const narrow = window.innerWidth < 960;
  if (narrow && el.parentElement.id === 'stage') $('#story').after(el); else if (!narrow && el.parentElement.id !== 'stage') $('#stage').appendChild(el);
  el.classList.toggle('over', !narrow); }
window.addEventListener('resize', placeInset);
$('#bIn').onclick = () => { UI.inset.on = !UI.inset.on; renderInset(); };
function stageText() {
  const t = FX.state.t, s = UI.scn; if (!s) return;
  const st0 = story(s, t, FX.state.tx); $('#story').hidden = false; renderPhases(); renderKey();
  $('#story').innerHTML = `<b>${esc(st0.h)}.</b> ${esc(st0.p)}`;
  renderInset();
  const st = s.stages || ['Uninjured', 'Injury developing', 'Full injury'];
  let txt = t < 0.02 ? st[0] : t < 0.98 ? st[1] : st[2];
  if (FX.state.tx.size) txt += '. Treatment shown: ' + [...FX.state.tx].map(k => txName(k)).join(', ');
  $('#tlab').textContent = txt;
}
function setT(t) { FX.setT(t); $('#tt').value = Math.round(t * 1000); stageText(); }
$('#tt').oninput = e => { stopPlay(); setT(e.target.value / 1000); };
let raf = 0;
function play() {
  if (!UI.scn) { tab('pS'); $('#q').focus(); return; }
  stopPlay(); const t0 = performance.now(), from = FX.state.t >= 0.99 ? 0 : FX.state.t; UI.playing = true; $('#play').textContent = 'Pause';
  const step = now => { const t = Math.min(1, from + (now - t0) / 2600); setT(t * t * (3 - 2 * t) * 0 + t); if (t < 1 && UI.playing) raf = requestAnimationFrame(step); else stopPlay(); };
  raf = requestAnimationFrame(step);
}
function stopPlay() { UI.playing = false; cancelAnimationFrame(raf); $('#play').textContent = FX.state.t >= 0.99 ? 'Replay injury' : 'Play injury'; }
$('#play').onclick = () => UI.playing ? stopPlay() : play();

// ---------- view bar ----------
$$('[data-v]').forEach(b => b.onclick = () => C.view(b.dataset.v));
$('#bX').onclick = () => { C.setXray(!C.S.xray); $('#bX').setAttribute('aria-pressed', C.S.xray); };
$('#bWhole').onclick = () => { if (UI.way && !UI.wayOff) restBody(); if (C.S.zone) setZone(''); C.focus('whole'); };
// ---------- body-part filter and muscle colours ----------
function zoneOptions() {
  return '<option value="">Whole body</option>' + C.ZONES.map(z => `<optgroup label="${esc(z.n)}">${z.subs.length > 1 ? `<option value="${z.k}">All of ${esc(z.n.toLowerCase())}</option>` : ''}${z.subs.map(s => `<option value="${z.k}${z.subs.length > 1 ? ':' + s[0] : ''}">${esc(s[1])}</option>`).join('')}</optgroup>`).join('');
}
function setZone(key) {
  if (key && C.S.xray) { C.setXray(false); $('#bX').setAttribute('aria-pressed', false); }
  C.showZone(key); $('#zoneSel').value = key || '';
  if (key) $('#chip').innerHTML = `Showing only: <b>${esc(C.zoneLabel(key))}</b>`;
  $$('[data-zone]').forEach(b => b.setAttribute('aria-pressed', b.dataset.zone === (key || '')));
}
UI.setZone = setZone;
$('#zoneSel').innerHTML = zoneOptions();
$('#zoneSel').onchange = e => setZone(e.target.value);
function renderLegend() {
  const el = $('#legend'); const m = C.S.mcol;
  if (m !== 'group') { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  el.innerHTML = C.MGROUPS.map((g, i) => `<button data-mg="${i}" title="Show only this group"><i style="background:#${g[1].toString(16).padStart(6, '0')}"></i>${esc(g[0])}</button>`).join('') + '<button data-mg="-1"><b>Show all</b></button>';
  $$('[data-mg]').forEach(b => b.onclick = () => {
    const i = +b.dataset.mg;
    if (i < 0) { C.showAll(); setZone(''); return; }
    C.isolate(C.S.parts.filter(p => p.c === 'bone' || (p.c === 'muscle' && C.groupOf(p) === i)).map(p => p.id));
    $('#chip').innerHTML = `Showing: <b>${esc(C.MGROUPS[i][0])}</b> muscles`;
  });
}
function setMcol(m) { C.setMuscleColors(m); $('#mcolSel').value = m; try { localStorage.setItem('msk.mcol', m); } catch (e) {} renderLegend(); $$('[data-mc]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mc === m)); }
UI.setMcol = setMcol;
$('#mcolSel').onchange = e => setMcol(e.target.value);
$('#bCut').onclick = () => { const on = !C.S.clip.on; C.setClip(on); $('#bCut').setAttribute('aria-pressed', on); renderLayers(); if (on && UI.scn) C.view(C.S.clip.axis === 'x' ? 'left' : C.S.clip.axis === 'z' ? 'front' : 'top'); };
$('#bFull').onclick = () => {
  const st = $('#stage'); const on = !st.classList.contains('full'); st.classList.toggle('full', on); $('#bFull').textContent = on ? 'Exit full screen' : 'Full screen';
  if (on) { st.appendChild($('#viewbar')); $('#viewbar').style.cssText = 'position:absolute;left:8px;right:8px;bottom:8px;z-index:5'; }
  else { $('.stagecol').insertBefore($('#viewbar'), $('.timeline')); $('#viewbar').style.cssText = ''; }
  C.resizeNow();
};

// ---------- pick card ----------
C.on('pick', obj => {
  const el = $('#pick');
  if (!obj) { el.style.display = 'none'; return; }
  const p = obj.userData.part; const name = p ? p.name : obj.userData.label;
  const inf = p ? infoFor(p) : (obj.userData.info && INFO[obj.userData.info]) || null;
  const cat = p && p.c === 'bone' && /incisor|canine|molar/.test(p.base) ? 'Tooth' : p ? ({bone:'Bone', muscle:'Muscle', connective:'Tendon, ligament or fascia', cartilage:'Cartilage or disc', skin:'Skin', organ:'Organ'})[p.c] : obj.userData.hw ? 'Treatment hardware' : obj.userData.layer === 'nerve' ? 'Nerve (drawn, approximate path)' : obj.userData.layer === 'artery' ? 'Artery (drawn, approximate path)' : obj.userData.layer === 'vein' ? 'Vein (drawn, approximate path)' : obj.userData.layer === 'lig' ? 'Ligament or capsule (drawn, approximate)' : obj.userData.layer === 'muscle' ? 'Muscle (drawn, approximate shape)' : obj.userData.layer === 'bone' ? 'Bone (drawn, approximate shape)' : obj.userData.layer === 'cartilage' ? 'Cartilage (drawn, approximate shape)' : obj.userData.layer === 'bursa' ? 'Bursa or fat pad (drawn, approximate shape)' : obj.userData.layer === 'organ' ? 'Organ (drawn, approximate shape)' : obj.userData.layer === 'connective' ? 'Tendon (drawn, approximate path)' : 'Injury marker';
  el.innerHTML = `<button class="x" aria-label="Close">×</button><h3>${esc(name)}</h3><div class="k">${esc(cat)}</div>` +
    (inf ? Object.entries(inf).map(([k, v]) => `<p><span class="k">${esc(k)}:</span> ${esc(v)}</p>`).join('') : '') +
    (p ? `<div class="row"><button data-a="hide">Hide</button><button data-a="iso">Isolate</button><button data-a="all">Show all</button><button data-a="find">Find scenarios</button></div>` : '');
  el.style.display = 'block';
  el.querySelector('.x').onclick = () => C.pick(null);
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    const a = b.dataset.a;
    if (a === 'hide') C.hidePart(p.id);
    if (a === 'iso') C.isolate([p.id]);
    if (a === 'all') C.showAll();
    if (a === 'find') { $('#q').value = p.base.replace(/ bone$/, '').replace(/^(set of|.* part of|.* head of) /, ''); runSearch(); tab('pS'); }
  });
});

// ---------- anatomy pane ----------
UI.renderLayers = () => renderLayers();
function renderLayers() {
  const L = C.LAYERS.filter(l => l.id !== 'organ');
  $('#pA').innerHTML = `<div class="sec" style="margin-top:0">Layers</div>` + L.map(l => `<div class="lay"><input type="checkbox" id="ly-${l.id}" ${C.S.layer[l.id].on ? 'checked' : ''}><label for="ly-${l.id}">${esc(l.name)}</label><input type="range" min="0" max="100" value="${Math.round(C.S.layer[l.id].op * 100)}" data-op="${l.id}" aria-label="${esc(l.name)} opacity"></div>`).join('') +
   `<div class="bar2" style="margin-top:6px"><button class="btn" data-pre="muscle">Muscles</button><button class="btn" data-pre="deep">See-through muscles</button><button class="btn" data-pre="bone">Skeleton</button><button class="btn" data-pre="skin">With skin</button><button class="btn" id="showAll">Show hidden parts</button></div>
   <div class="sec">Skin tone</div><div class="swatches">${C.SKIN_TONES.map(([n, h]) => `<button class="sw" data-skin="${h}" aria-label="${esc(n)} skin" title="${esc(n)}" aria-pressed="${C.S.skin === h}" style="background:#${h.toString(16).padStart(6, '0')}"></button>`).join('')}</div>
   <div class="sec">Cutaway</div><div class="bar2"><button class="btn" data-ax="x" aria-pressed="${C.S.clip.on && C.S.clip.axis === 'x'}">Sagittal</button><button class="btn" data-ax="z" aria-pressed="${C.S.clip.on && C.S.clip.axis === 'z'}">Coronal</button><button class="btn" data-ax="y" aria-pressed="${C.S.clip.on && C.S.clip.axis === 'y'}">Axial</button><button class="btn" data-ax="off">Off</button></div>
   <div class="lay" style="grid-template-columns:auto minmax(0,1fr)"><span>Cut position</span><input type="range" id="cutpos" min="-100" max="100" value="${Math.round(C.S.clip.pos * 100)}" aria-label="Cut position"></div>
   <div class="sec">Show only one body part</div><p class="note" style="margin-top:0">Hides everything else so you can study one part at a time.</p><div class="bar2"><button class="btn" data-zone="" aria-pressed="${!C.S.zone}">Whole body</button></div>
   ${C.ZONES.map(z => `<div class="zone"><h5>${esc(z.n)}</h5><div class="grid2">${z.subs.length > 1 ? `<button class="btn" data-zone="${z.k}" aria-pressed="${C.S.zone === z.k}">All</button>` : ''}${z.subs.map(s => { const k = z.k + (z.subs.length > 1 ? ':' + s[0] : ''); return `<button class="btn" data-zone="${k}" aria-pressed="${C.S.zone === k}">${esc(s[1])}</button>`; }).join('')}</div></div>`).join('')}
   <div class="sec">Muscle colors</div><div class="bar2"><button class="btn" data-mc="natural" aria-pressed="${C.S.mcol === 'natural'}">Natural</button><button class="btn" data-mc="distinct" aria-pressed="${C.S.mcol === 'distinct'}">Every muscle different</button><button class="btn" data-mc="group" aria-pressed="${C.S.mcol === 'group'}">By group</button></div>
   <div class="lay" style="grid-template-columns:auto minmax(0,1fr)"><span>Muscle outlines</span><input type="range" id="rimR" min="0" max="100" value="${Math.round(C.RIM.value * 100)}" aria-label="Muscle outline strength"></div>
   <div class="sec">Go to a region</div><div class="grid2">${Object.entries(C.REGIONS).map(([k, r]) => `<button class="btn" data-reg="${k}">${esc(r.n)}</button>`).join('')}</div>
   <div class="sec">Show joint ligaments</div><div class="grid2"><button class="btn" data-lg="knee">Knee</button><button class="btn" data-lg="ankle">Ankle</button><button class="btn" data-lg="shoulder">Shoulder</button><button class="btn" data-lg="elbow">Elbow</button><button class="btn" data-lg="hand">Wrist and thumb</button></div>
   <div class="sec">Find a structure</div><input id="fq" type="search" placeholder="e.g. supraspinatus, talus, L4" style="width:100%;font-size:16px;padding:9px 11px;border-radius:10px;border:1px solid var(--line);background:var(--bg);min-height:44px"><ul class="res" id="fres" style="margin-top:8px"></ul>
   <p class="note">Tap any structure in the viewer to name it. ${C.S.parts.length} real parts: ${C.S.parts.filter(p => p.c === 'bone').length} bones, ${C.S.parts.filter(p => p.c === 'muscle').length} muscles and muscle parts, plus discs, cartilage, tendons and fascia.</p>`;
  $$('#pA input[type=checkbox]').forEach(cb => cb.onchange = () => { if (cb.id === 'ly-bursa') C.S.quiet = false; C.S.layer[cb.id.slice(3)].on = cb.checked; C.applyLayers(); });
  $$('[data-op]').forEach(r => r.oninput = () => { C.S.layer[r.dataset.op].op = r.value / 100; if (r.value > 0) { C.S.layer[r.dataset.op].on = true; $('#ly-' + r.dataset.op).checked = true; } C.applyLayers(); });
  $$('[data-pre]').forEach(b => b.onclick = () => setPreset(b.dataset.pre));
  $('#showAll').onclick = () => C.showAll();
  $$('[data-ax]').forEach(b => b.onclick = () => { const ax = b.dataset.ax; if (ax === 'off') C.setClip(false); else { C.setClip(true, ax); C.view(ax === 'x' ? 'left' : ax === 'z' ? 'front' : 'top'); } $('#bCut').setAttribute('aria-pressed', C.S.clip.on); renderLayers(); });
  $('#cutpos').oninput = e => { if (!C.S.clip.on) { C.setClip(true); $('#bCut').setAttribute('aria-pressed', true); } C.setClip(true, undefined, e.target.value / 100); };
  $$('[data-zone]').forEach(b => b.onclick = () => { setZone(b.dataset.zone); if (window.innerWidth < 960) $('#stage').scrollIntoView({behavior:'smooth', block:'start'}); });
  $$('[data-skin]').forEach(b => b.onclick = () => { const h = +b.dataset.skin; C.setSkinTone(h); try { localStorage.setItem('msk.skin', h); } catch (e) {} if (!C.S.layer.skin.on) setPreset('skin'); else renderLayers(); });
  $$('[data-mc]').forEach(b => b.onclick = () => setMcol(b.dataset.mc));
  $('#rimR').oninput = e => { C.RIM.value = e.target.value / 100; C.redraw(); };
  $$('[data-reg]').forEach(b => b.onclick = () => C.focus(b.dataset.reg, UI.side));
  const LG = {knee:['ACL','PCL','MCL','LCL','PT','QT'], ankle:['ATFL','CFL','PTFL','DELT','SYND','PF'], shoulder:['AC','CC'], elbow:['UCLE','RCL'], hand:['SL','UCLT']};
  $$('[data-lg]').forEach(b => b.onclick = () => { FX.showRegionLigs(LG[b.dataset.lg], UI.side); C.S.layer.lig.on = true; C.focus(b.dataset.lg === 'hand' ? 'wrist' : b.dataset.lg, UI.side); setPreset('deep'); });
  const fq = $('#fq');
  fq.oninput = () => {
    const q = fq.value.toLowerCase().trim(); if (q.length < 2) { $('#fres').innerHTML = ''; return; }
    const lv = q.match(/^([ctl])(\d{1,2})$/); const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
    let qq = q; if (lv) qq = (+lv[2] === 1 && lv[1] === 'c') ? 'atlas' : (+lv[2] === 2 && lv[1] === 'c') ? 'axis' : `${ORD[+lv[2]]} ${({c:'cervical', t:'thoracic', l:'lumbar'})[lv[1]]} vertebra`;
    const hits = SMARTFIND.rank(qq, C.S.parts, p => p.name).slice(0, 30);
    $('#fres').innerHTML = hits.map(p => `<li><button data-pid="${p.id}"><span class="t">${esc(p.name)}</span><span class="s">${esc(p.c)}</span></button></li>`).join('') || '<li class="note">No structure with that name.</li>';
    $$('[data-pid]').forEach(b => b.onclick = () => { const p = C.S.byId[b.dataset.pid]; C.S.layer[p.c].on = true; C.S.hidden.delete(p.id); C.applyLayers(); C.flyTo(p.center, Math.max(30, p.geo.boundingSphere.radius * 5), new C.THREE.Vector3(0, 0.1, 1)); C.pick(p.mesh); });
  };
}

// ---------- boot ----------
(async () => {
  try {
    await Promise.all([C.load(f => { $('#loadBar').style.width = (f * 100).toFixed(0) + '%'; }), C.loadZones()]);
    try { C.S.mcol = localStorage.getItem('msk.mcol') || 'natural'; } catch (e) {}
    placeInset();
    C.build($('#cv')); try { const sk = +localStorage.getItem('msk.skin'); if (sk) C.setSkinTone(sk); } catch (e) {} $('#mcolSel').value = C.S.mcol; renderLegend();
    $('#load').style.display = 'none';
    renderLayers(); runSearch(); initBuilder(openScenario);
    let t0 = 'pS'; try { t0 = localStorage.getItem('msk.tab') || 'pS'; } catch (e) {}
    const h = location.hash.slice(1); const s = h && SCENARIOS.find(x => x.id === h);
    if (s) openScenario(s, {play:false}); else tab(t0 === 'pD' ? 'pS' : t0);
  } catch (e) {
    $('#loadTxt').textContent = 'Could not load the 3D body: ' + e.message; console.error(e);
  }
})();
// they are run in this order, but fetched side by side
for (const u of ['./explore.js?v=1223', './drag.js?v=1223', './resize.js?v=1223', './exam.js?v=1223', './quiz.js?v=1223', './bodymap.js?v=1223', './regions.js?v=1223']) { const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = new URL(u, import.meta.url).href; document.head.append(l); }
import('./explore.js?v=1223').then(() => import('./drag.js?v=1223')).then(() => import('./resize.js?v=1223')).then(() => import('./exam.js?v=1223')).then(() => import('./quiz.js?v=1223')).then(() => import('./bodymap.js?v=1223')).then(() => import('./regions.js?v=1223'));

// ---------------- 🎬 Step by step (shared walkgen.js + casewalk.js): every step animates and moves the 3D view ----------------
{
  const byIdS = id => SCENARIOS.find(x => x.id === id);
  const txOn = k => { for (const b of document.querySelectorAll('[data-tx]')) { const want = b.dataset.tx === k, on = b.getAttribute('aria-pressed') === 'true'; if (want !== on) b.click(); } };
  const xray = on => { if (!!C.S.xray !== on) { C.setXray(on); $('#bX').setAttribute('aria-pressed', on); } };
  // the cut step (../cutstep.js): the whole limb or trunk, skin on, sliced through the injury along the plane that shows this region best
  const CUTAX = {head:'z', cspine:'x', chest:'y', tlspine:'x', pelvis:'z', shoulder:'z', arm:'y', elbow:'x', forearm:'y', wrist:'y', hand:'y', hip:'z', thigh:'y', knee:'z', leg:'y', ankle:'x', foot:'x'};
  const CUTR = {head:9, cspine:7, chest:14, tlspine:9, pelvis:15, shoulder:9, arm:6, elbow:6, forearm:5, wrist:4, hand:5, hip:10, thigh:9, knee:7, leg:7, ankle:6, foot:7};
  const CUTSAY = {x:'lengthwise from front to back, seen from the side', y:'straight across, seen from above', z:'from side to side, seen from the front'};
  let hid0 = null;
  const cutReg = s => CUTAX[s.r] ? s.r : CUTAX[s.view] ? s.view : null;
  const cutHere = s => {
    const r = cutReg(s); if (!r) return; const T3 = C.THREE, ax = CUTAX[r]; txOn(null); xray(false); stopPlay(); UI.inset.on = false; if (C.S.zone) { C.S.zone = null; C.S.iso = null; }
    setT(1); let c = FX.injuryCenter(); if (!c || !isFinite(c.x)) { c = C.REGIONS[r].t().clone(); if (UI.side === 'L' && Math.abs(c.x) > 2) c.x = -c.x; }
    { const L = C.REGIONS[r].t(), far = {knee:0.3, hip:1, shoulder:1.2, elbow:1, ankle:1.2, pelvis:4, head:6, foot:9}[r]; if (UI.side === 'L' && Math.abs(L.x) > 2) L.x = -L.x; if (r === 'knee') L.z += 1.8; if (far) c[ax] = L[ax] + Math.max(-far, Math.min(far, c[ax] - L[ax])); }   // the plane keeps to the bones of the joint, also when the finding lies in front of or behind them
    if (/spine/.test(r) && Math.abs(c.x) < 2.5) c.x = Math.sign(c.x) * Math.min(Math.abs(c.x), 0.4);   // near the midline, so the canal is open from end to end
    setPreset('skinFull'); C.S.cover = false; FX.shutCuts(true); if (!hid0) { hid0 = [...C.S.hidden]; } C.S.hidden.clear();   // a bone the case hides to show the joint belongs on the cut
    C.setWindow(null); const bb = C.bodyBox(), m = bb.getCenter(new T3.Vector3()), h = bb.getSize(new T3.Vector3()); C.setClip(true, ax, (c[ax] - m[ax]) / (h[ax] / 2)); $('#bCut').setAttribute('aria-pressed', true); C.applyLayers(); renderLayers(); renderInset();
    const s0 = c.x < 0 ? -1 : 1; C.focusAt(c, Math.max(24, C.REGIONS[r].d * ({chest:0.55, leg:0.36, thigh:0.44, arm:0.42, forearm:0.42}[r] || (/spine|pelvis|head/.test(r) ? 0.62 : 0.5))), ax === 'y' ? new T3.Vector3(s0 * 0.2, 1, 0.55) : ax === 'z' ? new T3.Vector3(s0 * 0.22, 0.12, 1) : new T3.Vector3(1, 0.1, 0.28));
    $('#viewcap').hidden = false; $('#viewcap').innerHTML = `<b>Cut through at the problem.</b> The body is cut ${CUTSAY[ax]}.`;
    window.CutStep.show({id:s.id, ax, at:c[ax], p:c, R:CUTR[r], side:0});
  };
  const uncut = () => { if (!window.CutStep?.off()) return false; FX.shutCuts(false); if (hid0) { hid0.forEach(x => C.S.hidden.add(x)); hid0 = null; } const s = UI.scn; if (s?.cut) C.setClip(true, s.cut[0], s.cut[1]); else { C.setClip(false); $('#bCut').setAttribute('aria-pressed', false); } return true; };
  const cutLeave = () => { if (uncut() && UI.scn) applyView(UI.scn, allViews(UI.scn)[0]); };
  const setup = () => {
    if (!window.WalkGen) return setTimeout(setup, 300);
    // labels on the injured parts of the model while Step by step plays (drawn by ../walkact.js)
    window.__WALKACT = {labels:kind => {
      if (kind === 'cut') return window.CutStep?.labels() || [];
      const ST = FX.state, out = [], seen = new Set(), tx = ST.tx.size > 0, heal = kind === 'after';
      const add = (name, say, col, at) => { const k = name + '|' + say; if (seen.has(k) || out.length >= 6 || !at) return; seen.add(k); out.push({name, say, col, at:() => FX.posed(at())}); };
      const T3 = window.__X3D.THREE, nm = p => { const n = p.name || ''; return n.charAt(0).toUpperCase() + n.slice(1); }, mid = p => { const c = p.box.getCenter(new T3.Vector3()); return () => c; };
      for (const e of ST.effects) {
        if (e.kind === 'rigid' && e.e.fr) add(nm(e.p), heal ? () => stage < 0 ? 'The break has healed' : HEAL[stage][0] + ': ' + HEAL[stage][2] : tx ? 'Broken bone, held in line by the treatment' : 'Broken: the pieces shift out of line', '#ff5a4a', () => FX.injuryCenter() || mid(e.p)());
        else if (e.kind === 'rigid') add(nm(e.p), ST.scn?.k === 'dislocation' ? (heal ? 'Back in the joint' : tx ? 'Put back in the joint' : 'Out of joint (dislocated)') : ST.scn?.k === 'joint' ? 'Out of line because the joint surface is worn or damaged' : ST.scn?.k === 'nerve' ? 'Held in this position by the weak or numb muscles' : (heal ? 'Back in its normal position' : 'Shifted out of its normal position'), '#ffb04a', () => FX.injuryCenter() || mid(e.p)());
        else if (e.kind === 'wedge') add(nm(e.p), e.burst ? 'Burst fracture: the bone is crushed and spreads out' : 'Crushed at the front into a wedge shape', '#ff5a4a', mid(e.p));
      }
      for (const L of ST.ligs) if (L.g && L.mesh) add(L.spec?.n || 'Ligament', tx && ST.tx.has('repair') ? 'Repaired ligament' : L.g >= 3 ? 'Ligament torn through' : L.g === 2 ? 'Ligament partly torn' : 'Ligament stretched (sprain)', '#de8a74', () => { const g = L.mesh.geometry, at = FX.injuryCenter(); if (at && L.pts?.length > 3 && /spine/.test(ST.scn?.r)) return L.pts.reduce((m, x) => x.base.distanceTo(at) < m.distanceTo(at) ? x.base : m, L.pts[0].base).clone(); g.computeBoundingBox(); return L.mesh.localToWorld(g.boundingBox.getCenter(new T3.Vector3())); });
      for (const k of ST.marks) add(k.m.userData.label || 'Finding', '', '#' + (k.m.material.color || k.m.userData.mat?.color || new T3.Color('#ff8a4a')).getHexString(), () => k.m.getWorldPosition(new T3.Vector3()));
      for (const e of ST.effects) {
        if (e.kind === 'tear') add(nm(e.p), 'Torn muscle or tendon', '#d8434a', mid(e.p));
        else if (e.kind === 'color') add(nm(e.p), e.say || (e.p.c === 'bone' ? 'Diseased bone' : e.p.c === 'cartilage' ? 'Damaged cartilage' : 'Inflamed or affected tissue'), '#' + e.col.getHexString(), mid(e.p));
        else if (e.kind === 'swell') add(nm(e.p), 'Swollen tissue', '#c98a7a', mid(e.p));
      }
      return out; }};
    // treatment sentences in the patient text belong after the treatment steps, not under "What you find"
    const CARE = /^(Needs|Cast and|Emergency (reduc|fascio)|Splint|Surgery|Surgical|Usually (improves|managed)|Thumb spica|Steroid inj|Activity change|Repair|Fasciotomy|Removable|Reduction (under|with|in)|Gentle red|Traction|Cefazolin|Reduce|Vascular (surgery|repair)|Hinged|Functional rehab|Boot|External fix|Walking boot|Calf and plantar|Washout|Non-weight|Binder|Fixation|Analgesia|Fluids started|Supportive|Needle fasc|Wide shoes|Cushion|Ponseti|Pelvic belt|Physical therapy|Hard to heal|Total contact|Rest from|Drainage|Dexamethasone|Incision|Slower return)\b/;
    const cut = t => { const a = [], b = []; for (const x of String(t || '').split(/(?<=[.!?])\s+(?=[A-Z"0-9])/)) (CARE.test(x) ? b : a).push(x); return a.length ? [a.join(' '), b.join(' ')] : [t, '']; };
    const BSC = {}; const own = (ids, sc) => ids.split(' ').forEach(i => { BSC[i] = sc; });
    own('gout gout-knee', {s:['gout-joint']}); own('kienbock', {s:[], tx:0});   // no scene fits: the compartment cutaway was shown
    own('osteoporosis', {s:['bone-remodel']}); own('avn-hip', {s:['avn-head']}); own('ra-hand', {s:['ra-joint']}); own('ra-c1c2', {s:['ra-joint'], r:[[0, 3]], tx:0}); own('salter-harris', {s:['growth-plate']}); own('osteomyelitis', {s:['osteomyel']}); own('diabetic-foot', {s:['osteomyel'], r:[[1, 3]], tx:0});
    own('osteosarcoma', {s:['bone-tumor'], r:[[0, 1]], tx:0}); own('pathological-fracture spinal-mets myeloma', {s:['bone-tumor'], r:[[2, 3]], tx:0}); own('hip-oa knee-oa cmc-oa gh-oa hallux-rigidus', {s:['oa-joint']}); own('septic-knee pji-knee fight-bite', {s:['septic-joint']});
    own('achilles-tendinopathy patellar-tendinopathy lateral-epicondylitis medial-epicondylitis pttd', {s:['tendon-heal'], r:[[0, 1]], tx:0}); own('achilles quad-tendon patellar-tendon biceps-long-head distal-biceps triceps-rupture rotator-cuff-tear', {s:['tendon-heal'], r:[[0, 2]], tx:0});
    // healing: the break lies in line, held by its implant when it has one, and grows together slowly. The label on the bone says where it stands.
    const HEAL = [['Day 1', 0, 'blood fills the gap and clots'], ['Week 2', 0.33, 'soft callus of cartilage bridges the gap'], ['Week 6', 0.62, 'hard callus of new bone, now seen on an X-ray'], ['Month 3', 0.82, 'the bridge is solid and carries weight'], ['Month 6', 1, 'the bone takes back its old shape']];
    let healing = 0, stage = -1;
    const stopHeal = () => { healing++; stage = -1; FX.setHeal(null); };
    const heal = (s, last) => {
      const me = ++healing, main = txFor(s).find(k => ['plate', 'nail', 'screws', 'kwire', 'arthro', 'rods'].includes(k)); txOn(main || null); FX.finishTx(); FX.setHeal(last ? 1 : 0); stage = last ? 4 : 0;
      if (last) { setPreset('skinFull'); C.focus(s.view || s.r, UI.side, eyeDir(s), 1.35); return; }
      setPreset(main ? 'implant' : 'bone'); const at = FX.injuryCenter(); if (at) C.focusAt(at, Math.max(17, (C.REGIONS[s.view || s.r]?.d || 50) * 0.42), main && FX.txView(main)?.dir || eyeDir(s));
      let t0; const D = 3400, step = () => { t0 ??= performance.now(); if (me !== healing || UI.scn !== s) return; const x = Math.min(4, (performance.now() - t0) / D), i = Math.min(3, Math.floor(x)), f = Math.min(1, (x - i) / 0.7), e = f * f * (3 - 2 * f); stage = x >= 4 ? 4 : e > 0.5 ? i + 1 : i; FX.setHeal(HEAL[i][1] + (HEAL[i + 1][1] - HEAL[i][1]) * e); if (x < 4) requestAnimationFrame(step); };
      setTimeout(() => requestAnimationFrame(step), 1200);
    };
    window.WalkGen.setup({sim:'musculoskeletal', host:'#pD > h2', current:() => UI.scn?.id, get:id => byIdS(id), pics:s => (OIPIC[s.id] || []).map(x => ({src:x.src, what:x.what, cap:x.d, credit:[x.a, x.j, x.l].filter(Boolean).join(', '), page:x.u, w:x.w, h:x.h})),
      norm:s => { const pt = MSKPT[s.id], [seen, care] = pt ? cut(pt[3]) : ['', ''], comp = [].concat(s.comp || []);
        return {title:s.t, story:pt ? `${pt[0]}. ${pt[1]} ${pt[2]}` : s.sum, mech:[s.mech, s.how || s.sum].filter(Boolean).join(' '),
          signs:s.pres || [], find:[...(seen ? [seen] : []), ...(s.pres || []), ...(s.exam || []), ...(s.more || [])], dx:[s.img, s.cls].filter(Boolean),
          tx:txFor(s).slice(0, 5).map(k => ({n:txName(k, s), why:txWhy(k, s), k})), sc:BSC[s.id] || s.sc, bedside:/^clinical\b/i.test(s.img || ''), plan:s.plan, pearl:s.pearl, comp:s.comp, watch:care || s.rec ? [care, s.rec, comp.length ? 'Watch for: ' + comp.slice(0, 4).join('; ') + '.' : ''].filter(Boolean).join(' ') : undefined, side:UI.side, heal:true,
          mechKind:s.sc || BSC[s.id] ? null : s.k === 'fracture' ? 'fracture' : s.k === 'dislocation' ? 'dislocate' : /ligament|tendon|muscle|tear|sprain/.test(s.k) ? 'tear' : null,
          where:({knee:['knee'], tlspine:['spine'], leg:['leg'], hand:['forearm'], hip:['hip'], cspine:['neck'], shoulder:['shoulder'], elbow:['elbow'], thigh:['thigh'], foot:['leg'], wrist:['forearm'], ankle:['leg'], pelvis:['pelvis'], chest:['lungs'], head:['brain'], forearm:['forearm'], arm:['arm']})[s.r],
          stages:s.k === 'fracture' ? ['Day 1', 'Week 2', 'Week 6', 'Month 3', 'Month 6'] : ['Day 1', 'Week 1', 'Week 3', 'Week 6', 'Month 3']}; },
      tune:(steps, c, raw) => { redraw(steps, raw); window.MSK7?.tune(steps, c, raw); window.SpineScan?.tune(steps, raw); const l = steps[steps.length - 1]; if (l?.sy?.k === 'after') l.sy.last = 1;
        if (window.CutStep && cutReg(raw)) window.CutStep.add(steps, raw.id, {d:`The 3D body is cut through at the injury, ${CUTSAY[CUTAX[cutReg(raw)]]}. You see what lies around it: skin, the fat under it, each muscle in cross-section, and bone with its hard shell and the marrow inside. Turn it to look at the cut from other angles.`, key:['fat', 'muscle', 'bone', ...(/chest|spine|pelvis|head|hip|shoulder/.test(cutReg(raw)) ? ['void'] : [])]}); },   // last: the healed limb from the outside
      unfollow:cutLeave, close:cutLeave,
      sync:(sy, s) => {
        if (UI.scn?.id !== s.id) return; const V = allViews(s); if (sy.k !== 'after') stopHeal();
        if (sy.k === 'cut') { cutHere(s); return; } if (uncut() && sy.k === 'tx') applyView(s, V[0]);
        if (sy.k === 'wide') { txOn(null); xray(false); stopPlay(); applyView(s, V[0]); setT(0); }
        else if (sy.k === 'cause') { txOn(null); xray(false); applyView(s, V[0]); setT(0); play(); }
        else if (sy.k === 'organ') { txOn(null); applyView(s, V[1] || V[0]); }
        else if (sy.k === 'find') { txOn(null); applyView(s, V[(sy.i || 0) + 2] || V[0]); }
        else if (sy.k === 'test') { txOn(null); applyView(s, V.find(v => v.xray || v.layers === 'xray') || V[0]); xray(true); }
        else if (sy.k === 'tx') { xray(false); if (sy.tx) txOn(sy.tx); }
        else if (sy.k === 'after') { xray(false); setT(1); applyView(s, V[0]); if (FX.canHeal()) heal(s, sy.last); }
      }});
  };
  setup();
}
