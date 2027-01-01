// UI for the reproductive simulator: tabs, info cards (movable, resizable), cases, cycle and pregnancy controls,
// exam points, review and questions, and the bedside monitor with a fetal heart (CTG) strip.
import {names, spot} from '../names.js?v=2';
import * as C from './core.js?v=1112';
window.__simC = C;   // shared bodyctl.js (travel bar, skin double-tap, vitals size) reads the camera through this
import {INFO, keyFor} from './info.js?v=1191';
import {CASES, GROUPS, caseById} from './cases.js?v=1191';
import {EXAMS, REVIEW} from './exam.js?v=1112';
import {QB} from './qbank.js?v=1112';
import {IMG, IMGP} from './images.js?v=1112';
import {initTreat} from './treat.js?v=1191';
import {initLearn} from './learn.js?v=1112';
import * as PGX from './pregui.js?v=1191';
import './travel.js?v=1112';
import * as LAB from './labour.js?v=1112';
import * as TLM from './timeline.js?v=1191';
const {S, THREE} = C;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
const NORMAL = {hr:78, sbp:118, dbp:72, spo2:98, rr:16, t:37.0};
export const UI = {caseId:null, vit:{...NORMAL}, vitNow:null, fhr:null};
window.__sim = {C, UI};
const stage = $('#stage');
const err = m => { const e = $('#err'); e.style.display = 'block'; e.textContent = m; };
addEventListener('error', e => { if (!/ResizeObserver/.test(e.message)) err('Error: ' + e.message); });      // (a resize that takes two frames is not a fault)
addEventListener('unhandledrejection', e => err('Error: ' + (e.reason?.message || e.reason)));

C.init(stage);
C.load(p => { $('#lbar').style.width = Math.round(p * 100) + '%'; }).then(() => { $('#load').style.display = 'none'; start(); }).catch(e => err('Could not load the model: ' + e.message));

// ---------------- tabs ----------------
function tab(k) { for (const b of $$('.tab')) b.setAttribute('aria-selected', b.dataset.p === k); for (const p of $$('.pane')) p.classList.toggle('on', p.id === 'p-' + k); }
for (const b of $$('.tab')) b.onclick = () => tab(b.dataset.p);
UI.tab = tab;
$('#bbig').onclick = () => { const on = document.body.classList.toggle('full'); $('#bbig').setAttribute('aria-pressed', on); document.body.classList.remove('drawer'); };
$('#bmenu').onclick = () => document.body.classList.toggle('drawer');
$('.dx').onclick = () => document.body.classList.remove('drawer');
$('#look .x').onclick = () => $('#look').classList.remove('on');
function look(html) { $('#look .lt').innerHTML = html; $('#look').classList.toggle('on', !!html); }

// ---------------- popups: drag, resize, minimise ----------------
export function popup(id, title) {
  const p = $('#' + id); if (title) p.querySelector('.et').textContent = title;
  if (!p.dataset.moved && !p.classList.contains('on') && innerWidth > 640) {
    const r = stage.getBoundingClientRect(), w = Math.max(270, Math.min(360, r.width * 0.45));
    p.style.width = w + 'px'; p.style.left = Math.max(8, r.right - w - 10) + 'px'; p.style.right = 'auto'; p.style.top = Math.max(8, r.top + 10) + 'px';
    p.style.maxHeight = Math.max(260, Math.min(r.height - 20, innerHeight - r.top - 20)) + 'px';
  }
  p.classList.add('on'); p.classList.remove('min'); return p.querySelector('.eb');
}
UI.popup = popup;
for (const p of $$('.pop')) {
  p.querySelector('.ex').onclick = () => p.classList.remove('on');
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

// ---------------- info cards: tap anything ----------------
function fig(im) { return im ? `<figure><img src="${esc(im.src)}" alt="${esc(im.cap)}" loading="lazy"><figcaption>${esc(im.cap)}<br><span class="cr">${esc(im.credit)}${im.page ? ` · <a href="${esc(im.page)}" target="_blank" rel="noopener">source</a>` : ''}</span></figcaption></figure>` : ''; }
function bestView(obj, point) {
  // when the card sits over the right of a wide view, keep the structure in the free part on the left
  const st = $('#stage').getBoundingClientRect(), pc = $('#popI').getBoundingClientRect();
  S.viewShift = $('#popI').classList.contains('on') && st.width > 560 && pc.left > st.left + st.width * 0.4 && pc.left < st.right ? Math.min(0.3, (st.right - pc.left) / st.width / 2) : 0;
  setTimeout(() => { S.viewShift = 0; }, 50);
  // fly so the structure fills the view, looking from outside the body toward it
  const b = new THREE.Box3().setFromObject(obj); if (b.isEmpty()) return;
  const c = b.getCenter(new THREE.Vector3()); const out = c.clone().sub(new THREE.Vector3(0, c.y, 6)); out.y = 0.25 * Math.max(1, out.length());
  if (out.length() < 1) out.set(0, 0.3, 1);
  if (c.y < 77 && Math.abs(c.x) < 6) out.set(0.25, -0.7, 0.7);   // perineum: from below and in front
  const sz = b.getSize(new THREE.Vector3()).length();
  C.frameBox(b.min.toArray(), b.max.toArray(), out.normalize().toArray(), sz < 4 ? 3.2 : 1.6);
}
function card(p, point, obj, quiet) {
  if (obj && !(p && p.c === 'skin')) C.glow(obj);
  const k = keyFor(p), I = INFO[k] || {};
  const ovl = p.ov; const title = ovl ? (ovl.n || 'Finding') : p.n || I.t;
  const eb = popup('popI', title.replace(/^./, c => c.toUpperCase()));
  const im = IMGP[k];
  if (ovl) { const c = UI.caseId && caseById(UI.caseId); eb.innerHTML = `<p>${esc(ovl.n)}${c ? ` (${esc(c.n)})` : ''}.</p>${c ? `<div class="tb"><b>Why:</b> ${esc(c.patho)}</div>` : ''}`; }
  else eb.innerHTML = `${I.t && I.t !== p.n ? `<h3>${esc(I.t)}</h3>` : ''}<p>${esc(I.d || 'Part of the body model.')}</p>
    ${I.sup ? `<div class="tb"><b>Blood, nerves and lymph:</b> ${esc(I.sup)}</div>` : ''}
    ${(I.tid || []).map(t => `<div class="tid"><b>Tidbit:</b> ${esc(t)}</div>`).join('')}
    ${I.clin && I.clin !== '—' ? `<div class="tb"><b>Clinical:</b> ${esc(I.clin)}</div>` : ''}${fig(im)}
    <div class="bar" style="margin-top:6px"><button class="btn sm" id="cbv">🎯 Best view</button><button class="btn sm" id="ciso">◎ On its own</button><button class="btn sm" id="chide">Hide this</button></div>`;
  const tgt = obj && (obj.userData.line ? (S.lineK[obj.userData.line]?.mesh || obj) : obj);
  if (!tgt) for (const id of ['#cbv', '#ciso', '#chide']) eb.querySelector(id)?.remove();   // nothing to frame: no dead buttons
  const bv = eb.querySelector('#cbv'); if (bv && tgt) bv.onclick = () => bestView(tgt, point);
  const ib = eb.querySelector('#ciso'); if (ib && tgt) ib.onclick = () => { UI.focusObjs = [tgt]; UI.focusCtx = null; C.setIsoMode('hide'); C.setFocus([tgt]); bestView(tgt, point); syncTools(); };
  if (tgt) UI.lastObj = tgt;
  const hb = eb.querySelector('#chide'); if (hb && tgt) hb.onclick = () => { tgt.visible = false; $('#popI').classList.remove('on'); };
  // outside a case, a tapped structure is isolated: it keeps its colour with a glowing rim and everything else turns to faint glass
  if (tgt && !UI.caseId && !UI.isoOff && !quiet && !ovl) { UI.focusObjs = [tgt]; UI.focusCtx = null; C.setIsoMode(S.focus?.mode || 'ghost'); C.setFocus([tgt]); syncTools(); }
  if (tgt) { C.highlight(tgt); if (!quiet) bestView(tgt, point); }
  $('#chip').textContent = title;
}
C.on('pick', hit => { if (!hit) { $('#chip').textContent = ''; if (S.focus && !UI.caseId) { C.setFocus(null); UI.focusObjs = null; syncTools(); } return; } card(hit.p, hit.point, hit.obj); });
UI.showPart = id => { const p = S.byId[id] || S.lineK[id]; if (!p) return; if (p.layer && !S.layer[p.layer]) { C.setLayer(p.layer, true); syncTools(); } const o = p.mesh; card(p, null, o.isMesh ? o : o.children?.[0] || o); };

// ---------------- labels for highlighted parts ----------------
let labs = [];
function setLabels(ids) {
  $('#labels').innerHTML = ''; labs = [];
  for (const id of ids || []) {
    let o = S.byId[id]?.mesh || S.lineK[id]?.mesh; let name = S.byId[id]?.n || S.lineK[id]?.n;
    if (!o && C.pregGroup()) { const pg = C.pregGroup(); o = {gravid:pg.wall, placenta:pg.plac, fetus:pg.fet, ucord:pg.cord, clot:pg.clot, cervix_lab:pg.ring}[id]; name = o?.userData.p.n; }
    if (!o) continue; const el = document.createElement('div'); el.className = 'lbl les'; el.textContent = name; $('#labels').appendChild(el); labs.push({o, el});
  }
  for (const ov of S.ov) { const n = ov.userData.ov?.n2 || ov.userData.ov?.n; if (!n || typeof n !== 'string' || ov.userData.ov.t === 'xf') continue; const el = document.createElement('div'); el.className = 'lbl dev'; el.textContent = n.length > 42 ? n.slice(0, 40) + '…' : n; $('#labels').appendChild(el); labs.push({o:ov, el}); }
}
UI.setLabels = setLabels;
// the names on the face of the body cut through (cutview.js); null: the names of the case come back
UI.cutLabels = L => {
  if (!L) { setLabels((UI.caseId && caseById(UI.caseId)?.hl) || []); return; } $('#labels').innerHTML = ''; labs = [];
  L.forEach((q, i) => { const el = document.createElement('div'); el.className = 'lbl cutn'; el.textContent = q.t; el.style.borderColor = q.c; $('#labels').appendChild(el); labs.push({o:C.get().root, el, at:q.p, pri:i ? 0.2 + i * 0.05 : 0}); });
};
const tmpB = new THREE.Box3(), tmpV = new THREE.Vector3(), NM = names($('#labels')), BODY = [-28, 0, -4, 28, 172, 22];
// nothing picked, no case: the view is named like the plate of an atlas. [part, name, near which place [x, y, z] (null: any)]; the first ones stay when there is not room for all
const PLATE = {
  F:{
    front:[['uterus', 'Uterus'], ['ovary_R', 'Ovary'], ['tube_L', 'Fallopian tube'], ['bladder_f', 'Urinary bladder'], ['FMA15571', 'Ureter', [null, 91, null]], ['FMA18807', 'External iliac artery', [null, 84.5, null]], ['FMA18885', 'External iliac vein', [null, 85, null]], ['round_R', 'Round ligament'], ['ipl_L', 'Suspensory ligament of the ovary'], ['FMA21965', 'Inguinal ligament'], ['urachus', 'Median umbilical ligament', [null, 90, null]], ['f_urethra', 'Urethra'], ['clitoris', 'Clitoris'], ['iea_L', 'Inferior epigastric artery', [null, 88, null]], ['FMA18809', 'Internal iliac artery']],
    pelvis:[['uterus', 'Uterus'], ['ovary_R', 'Ovary'], ['ovary_L', 'Ovary (left)'], ['tube_L', 'Fallopian tube'], ['bladder_f', 'Urinary bladder'], ['broad_L', 'Broad ligament'], ['round_R', 'Round ligament'], ['FMA15571', 'Ureter', [null, 89, null]], ['ipl_R', 'Suspensory ligament of the ovary'], ['usl_L', 'Uterosacral ligament'], ['FMA18806', 'External iliac artery', [null, 86, null]], ['FMA18886', 'External iliac vein', [null, 86, null]], ['FMA16202', 'Sacrum']],
    side:[['uterus', 'Uterus'], ['endometrium', 'Endometrium'], ['cervix', 'Cervix'], ['vagina', 'Vagina'], ['bladder_f', 'Urinary bladder'], ['f_urethra', 'Urethra'], ['FMA16202', 'Sacrum'], ['FMA16587', 'Pubic bone', [0, 78, null]], ['clitoris', 'Clitoris'], ['perineal_body', 'Perineal body'], ['FMA21930', 'External anal sphincter'], ['ovary_L', 'Ovary'], ['tube_L', 'Fallopian tube'], ['FMA15572', 'Ureter', [null, 90, null]]],
    above:[['uterus', 'Uterus'], ['ovary_R', 'Ovary'], ['tube_L', 'Fallopian tube'], ['bladder_f', 'Urinary bladder'], ['broad_R', 'Broad ligament'], ['round_L', 'Round ligament'], ['usl_R', 'Uterosacral ligament'], ['FMA16202', 'Sacrum'], ['FMA18887', 'Internal iliac vein'], ['FMA18810', 'Internal iliac artery']],
    perineum:[['clitoris', 'Clitoris'], ['lmaj_R', 'Labium majus'], ['lmin_L', 'Labium minus'], ['f_urethra', 'Urethral opening', [0, 60, null]], ['vagina', 'Vaginal opening', [0, 60, null]], ['perineal_body', 'Perineal body'], ['FMA21930', 'Anal sphincter'], ['bulb_L', 'Bulb of vestibule'], ['barth_R', 'Bartholin gland'], ['FMA45856', 'Puborectalis'], ['FMA45859', 'Iliococcygeus'], ['FMA16586', 'Ischial bone', [null, 60, null]]],
    back:[['FMA16202', 'Sacrum'], ['stl_R', 'Sacrotuberous ligament'], ['ssl_L', 'Sacrospinous ligament'], ['FMA16587', 'Hip bone'], ['FMA46443', 'Coccygeus'], ['FMA21930', 'Anal sphincter'], ['sga_L', 'Superior gluteal artery'], ['iga_R', 'Inferior gluteal artery'], ['FMA15572', 'Ureter', [null, 91, null]]],
    breast:[['nipple_L', 'Nipple and areola'], ['lobes_L', 'Glandular lobes and milk ducts'], ['coop_L3', 'Suspensory (Cooper) ligaments'], ['itp_L', 'Branches of the internal thoracic artery'], ['lta_L', 'Lateral thoracic artery'], ['FMA7487', 'Sternum'], ['FMA13323', 'Clavicle']],
  },
  M:{
    front:[['FMA15900', 'Urinary bladder'], ['FMA9600', 'Prostate'], ['FMA19235', 'Vas deferens'], ['FMA7211', 'Testis'], ['FMA18257', 'Epididymis'], ['cord_L', 'Spermatic cord'], ['FMA19618', 'Corpora cavernosa'], ['FMA18247', 'Glans penis'], ['FMA15571', 'Ureter', [null, 91, null]], ['FMA18807', 'External iliac artery', [null, 84.5, null]], ['FMA18885', 'External iliac vein', [null, 85, null]], ['FMA21965', 'Inguinal ligament'], ['FMA19387', 'Seminal vesicle']],
    side:[['FMA15900', 'Urinary bladder'], ['FMA9600', 'Prostate'], ['FMA19667', 'Urethra'], ['FMA19388', 'Seminal vesicle'], ['FMA19618', 'Corpus cavernosum'], ['FMA19617nsn', 'Corpus spongiosum'], ['FMA18247', 'Glans penis'], ['FMA7212', 'Testis'], ['FMA18257', 'Epididymis'], ['FMA16202', 'Sacrum'], ['FMA16587', 'Pubic bone', [0, 78, null]], ['FMA19236', 'Vas deferens'], ['FMA21930', 'External anal sphincter'], ['eus_m', 'External urethral sphincter']],
    perineum:[['scrotum', 'Scrotum'], ['FMA19617nsn', 'Bulb of the penis', [0, null, 2]], ['FMA19618', 'Crus of the penis', [-3, null, null]], ['perineal_body', 'Perineal body'], ['FMA21930', 'Anal sphincter'], ['FMA45856', 'Puborectalis'], ['FMA45859', 'Iliococcygeus'], ['cowper_R', 'Bulbourethral gland']],
    back:[['FMA16202', 'Sacrum'], ['stl_R', 'Sacrotuberous ligament'], ['ssl_L', 'Sacrospinous ligament'], ['FMA16587', 'Hip bone'], ['FMA46443', 'Coccygeus'], ['FMA21930', 'Anal sphincter'], ['FMA19387', 'Seminal vesicle'], ['sga_L', 'Superior gluteal artery'], ['iga_R', 'Inferior gluteal artery']],
    scrotum:[['FMA7212', 'Testis'], ['FMA18257', 'Epididymis'], ['cord_L', 'Spermatic cord'], ['FMA19236', 'Vas deferens', [null, 76, null]], ['FMA19618', 'Corpora cavernosa'], ['FMA19617nsn', 'Corpus spongiosum'], ['FMA18247', 'Glans penis'], ['FMA19667', 'Urethra']],
  },
}; PLATE.M.pelvis = PLATE.M.above = PLATE.M.front;
UI.names = localStorage.getItem('rep:names') !== '0'; let plate = '';
const partOf = id => S.byId[id] || S.lineK[id];
function buildPlate(k) {
  for (const l of labs) if (l.plate) l.el.remove(); labs = labs.filter(l => !l.plate); const V = C.VIEWS[S.viewK || 'front'], dir = V ? V.p.map((v, i) => v - V.t[i]) : [0, 0, 1];
  if (k) PLATE[k[0]]?.[k.slice(1)]?.forEach(([id, n, at], i) => { const o = partOf(id)?.mesh; if (!o) return; const p = spot(o, dir, at); if (!p) return; const el = document.createElement('div'); el.className = 'lbl'; el.textContent = n; el.style.display = 'none'; $('#labels').append(el); labs.push({o, el, plate:1, at:new THREE.Vector3(...p), pri:1 + i * 0.01}); });
}
C.on('frame', () => {                                    // names left and right of the body, each with a line to its part (../names.js)
  drawMonitor();                                         // (first: setting a font after the names were written makes the browser work out all styles again)
  // the plate goes as soon as something else has names of its own
  const k = !UI.names || UI.caseId || S.focus || S.preg || S.ov.length || (UI.skin || 0) > 1 || labs.some(l => !l.plate) ? '' : S.sex + (S.viewK || 'front'), kk = k && k + S.parts.length + S.lines.length; if (kk !== plate) { plate = kk; buildPlate(k); }
  NM.begin();
  for (const l of labs) {
    let vis = true, x = l.o, top = l.o; while (x) { if (!x.visible) { vis = false; break; } top = x; x = x.parent; } if (!vis || !top.isScene) continue;      // removed findings lose their name
    if (l.at) { const a = C.project(l.at); if (a) NM.add(l.el, a[0], a[1], {pri:l.pri}); continue; }
    // falling droplets are named at the spot they come from, never at the moving drops
    const stm = l.o.userData?.stream; if (stm) { tmpV.copy(stm.from); l.o.localToWorld(tmpV); } else { tmpB.setFromObject(l.o); if (tmpB.isEmpty()) continue; tmpB.getCenter(tmpV); }
    const a = C.project(tmpV); if (a) NM.add(l.el, a[0], a[1], {pri:/les|dev/.test(l.el.className) ? 0.1 : 1});
  }
  NM.end({box:BODY, proj:(x, y, z) => C.project([x, y, z])});
});

// ---------------- views and tools ----------------
function buildBars() {
  const vb = $('#views');
  for (const [k, v] of Object.entries(C.VIEWS)) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = v.n; b.onclick = () => { if (k === 'breast' && S.sex === 'M') return; if (k === 'scrotum' && S.sex === 'F') setSex('M'); if (k === 'belly' && !S.preg) setPreg({week:32, plac:'fundal'}); C.view(k); syncTools(); }; vb.appendChild(b); }
  $('#tools').innerHTML = `<span class="lab">Show</span><span class="seg2"><button class="btn" id="tF">♀ Female</button><button class="btn" id="tM">♂ Male</button></span><span class="seg2" id="pregSw"><button class="btn" id="tNP">Not pregnant</button><button class="btn" id="tP">🤰 Pregnant</button></span><button class="btn" id="tIso">◎ Focus: off</button><button class="btn" id="tCut">✂ Cut: none</button><button class="btn" id="tSkin">Skin: off</button><button class="btn" id="tNames">🏷 Names</button><button class="btn" id="tReset">↺ Reset</button>`;
  $('#tF').onclick = () => setSex('F'); $('#tM').onclick = () => setSex('M');
  $('#tP').onclick = () => { if (S.sex !== 'F') setSex('F'); if (!S.preg || S.preg.pp) { clearCase(); setPreg({week:UI.lastWeek || 32, plac:'fundal'}); C.view('belly'); } syncTools(); };
  $('#tNP').onclick = () => { if (S.preg) { UI.lastWeek = S.preg.week; clearCase(); setPreg(null); C.view('pelvis'); } syncTools(); };
  $('#tIso').onclick = () => {
    // cycle: faint surroundings -> surroundings hidden -> off
    if (!S.focus) { const o = UI.focusObjs || (UI.lastObj ? [UI.lastObj] : null); if (!o) { look('Tap a structure or load a case first, then Focus shows it on its own with a glowing outline.'); return; } UI.isoOff = false; C.setIsoMode('ghost'); C.setFocus(o, null, UI.focusObjs ? UI.focusCtx : null); }
    else if (S.focus.mode === 'ghost') C.setIsoMode('hide');
    else { C.setFocus(null); UI.isoOff = true; }
    syncTools();
  };
  $('#tCut').onclick = () => { C.setCut((S.cut + 1) % 3); syncTools(); };
  $('#tSkin').onclick = () => { UI.skin = ((UI.skin || 0) + 1) % 3; C.setSkin(UI.skin); syncTools(); };
  $('#tNames').onclick = () => { UI.names = !UI.names; localStorage.setItem('rep:names', UI.names ? '1' : '0'); syncTools(); };
  $('#tReset').onclick = () => resetAll();
}
function syncTools() {
  $('#tF').setAttribute('aria-pressed', S.sex === 'F'); $('#tM').setAttribute('aria-pressed', S.sex === 'M');
  $('#tNames').setAttribute('aria-pressed', !!UI.names);
  $('#tCut').textContent = '✂ Cut: ' + ['none', 'midline (side)', 'front half', 'at the problem'][S.cut]; $('#tCut').setAttribute('aria-pressed', S.cut > 0);
  $('#tSkin').textContent = 'Skin: ' + ['off', 'see-through', 'solid'][UI.skin || 0];
  const pr = !!S.preg && !S.preg.pp; $('#tP').setAttribute('aria-pressed', pr); $('#tNP').setAttribute('aria-pressed', !pr); $('#pregSw').style.display = S.sex === 'F' ? '' : 'none';
  $('#tIso').textContent = '◎ Focus: ' + (!S.focus ? 'off' : S.focus.mode === 'ghost' ? 'faint surroundings' : 'on its own'); $('#tIso').setAttribute('aria-pressed', !!S.focus);
  for (const b of $$('#p-exp .sexsw .btn')) b.setAttribute('aria-pressed', b.dataset.s === S.sex);
  for (const i of $$('#p-exp input[data-l]')) i.checked = !!S.layer[i.dataset.l];
}
UI.setSexExt = s => setSex(s);
function setSex(s) { if (S.sex === s) return; clearCase(); C.setCut(0); C.setSex(s); C.view(s === 'M' ? 'pelvis' : 'pelvis'); buildExplore(); syncTools(); }
function setPreg(P) { C.setPreg(P); renderCycle(); }
function resetAll() { clearCase(); C.setPreg(null); C.setCut(0); C.setCycle(0); UI.skin = 0; C.setSkin(0); for (const [k, , d] of C.LAYERS) S.layer[k] = d; C.applyLayers(); C.view('pelvis'); buildExplore(); renderCycle(); syncTools(); }

// ---------------- Explore ----------------
function groupOf(p) {
  const k = keyFor(p) || '';
  if (p.kind) return {a:'Arteries', v:'Veins', n:'Nerves', lig:'Ligaments', duct:'Ducts', node:'Lymph nodes'}[p.kind] || 'Other';
  return {repro:S.sex === 'F' ? 'Female organs' : 'Male organs', ext:'External genitalia', floor:'Pelvic floor and perineum', urinary:'Urinary tract', vessels:'Large vessels', skel:'Bones', bowel:'Bowel and abdomen', wall:'Abdominal wall', breast:'Breast', chest:'Chest muscles', skin:'Skin'}[p.layer] || 'Other';
}
function buildExplore() {
  const host = $('#p-exp');
  host.innerHTML = `<h2>Explore</h2><p class="small">Tap anything on the model for its card (drag the card by its title, resize from the corner). The tapped part is isolated with a glowing outline and the rest turns faint; tap empty space to bring everything back, or use ◎ Focus to switch between faint, hidden and off. Skin starts off; turn it on with the Skin button.</p>
    <div class="sexsw"><button class="btn" data-s="F">♀ Female</button><button class="btn" data-s="M">♂ Male</button></div>
    <h3>Layers</h3><div>${C.LAYERS.filter(([k]) => !(S.sex === 'M' && k === 'breast')).map(([k, n]) => `<label class="chk"><input type="checkbox" data-l="${k}" ${S.layer[k] ? 'checked' : ''}> ${n}</label>`).join('')}</div>
    ${S.sex === 'M' ? '<label class="chk"><input type="checkbox" id="zones"> Color the prostate zones (blue peripheral, amber transition, green central)</label>' : ''}
    <h3>Find a structure</h3><input type="search" id="sq" placeholder="Search: ovary, uterine artery, prostate…" aria-label="Search structures"><div class="slist" id="slist"></div>`;
  for (const b of host.querySelectorAll('.sexsw .btn')) b.onclick = () => setSex(b.dataset.s);
  for (const i of host.querySelectorAll('input[data-l]')) i.onchange = () => { if (i.dataset.l === 'skin') { UI.skin = i.checked ? 1 : 0; C.setSkin(UI.skin); } else C.setLayer(i.dataset.l, i.checked); syncTools(); };
  const z = $('#zones'); if (z) { z.checked = S.zones; z.onchange = () => { C.setZones(z.checked); if (z.checked) UI.showPart('FMA9600'); }; }
  const all = [...S.parts.filter(p => p.layer && (p.sex === 'B' || p.sex === S.sex) && p.c !== 'skin'), ...S.lines.filter(l => l.sex === 'B' || l.sex === S.sex)];
  const seen = new Set(), items = [];
  for (const p of all) { const nm = (p.n || '').replace(/^(Left|Right) /, ''); const key = groupOf(p) + '|' + nm; if (seen.has(key) && p.c === 'bone') continue; seen.add(key); items.push(p); }
  const render = q => {
    q = (q || '').toLowerCase().trim(); const by = {};
    const SF = q && window.SMARTFIND ? SMARTFIND.rank(q, items, p => { const I = INFO[keyFor(p)]; return groupOf(p) + ' ' + (I?.t || '') + ' ' + (I?.d || ''); }, p => p.n) : null;
    for (const p of SF || items) { const I = INFO[keyFor(p)]; const hay = (p.n + ' ' + (I?.t || '') + ' ' + (q.length > 3 ? (I?.d || '') : '')).toLowerCase(); if (q && !SF && !hay.includes(q)) continue; (by[groupOf(p)] ||= []).push(p); }
    const order = ['Female organs', 'Male organs', 'External genitalia', 'Breast', 'Ligaments', 'Arteries', 'Veins', 'Nerves', 'Ducts', 'Lymph nodes', 'Pelvic floor and perineum', 'Urinary tract', 'Large vessels', 'Bowel and abdomen', 'Abdominal wall', 'Chest muscles', 'Bones'];
    $('#slist').innerHTML = order.filter(g => by[g]).map(g => `<details class="grp" ${q || g.startsWith('Fem') || g.startsWith('Male') ? 'open' : ''}><summary>${g} (${by[g].length})</summary>${by[g].map(p => `<button class="btn" data-id="${esc(p.id || p.k)}">${esc(p.n)}</button>`).join('')}</details>`).join('') || '<p class="small">Nothing found.</p>';
    for (const b of $$('#slist .btn')) b.onclick = () => { const id = b.dataset.id; const p = S.byId[id] || S.lineK[id]; if (p.layer && !S.layer[p.layer]) { C.setLayer(p.layer, true); syncTools(); } UI.showPart(id); };
  };
  $('#sq').oninput = e => render(e.target.value); render('');
}

// ---------------- Cycle and pregnancy ----------------
function hormones(day) {   // relative levels (0-1) for the chart: FSH, LH, estradiol, progesterone
  const g = (x, m, s) => Math.exp(-(((x - m) / s) ** 2));
  return {fsh:0.35 + 0.25 * g(day, 3, 4) + 0.3 * g(day, 13.5, 0.9), lh:0.2 + 0.8 * g(day, 13.8, 0.8), e2:0.15 + 0.75 * g(day, 12.8, 2.4) + 0.35 * g(day, 21, 3.2), p4:0.05 + 0.85 * g(day, 21, 3.6)};
}
const PHASE = d => d <= 5 ? 'Menstrual phase: progesterone has fallen, the functional endometrium sheds. FSH rises to recruit follicles.' : d < 13 ? 'Follicular (proliferative) phase: the dominant follicle grows and makes estradiol; the endometrium thickens; cervical mucus becomes thin and stretchy.' : d <= 15 ? 'Ovulation: estradiol switches to positive feedback, the LH surge ruptures the follicle ~24–36 h after it starts. Fertile window: the 5 days before and the day of ovulation.' : d <= 26 ? 'Luteal (secretory) phase, a fairly fixed ~14 days (cycle-length differences come from the follicular phase): the corpus luteum makes progesterone; the endometrium becomes secretory; basal temperature rises ~0.5–0.9 °F (0.3–0.5 °C). If pregnant, hCG keeps the corpus luteum alive.' : 'Late luteal: the corpus luteum regresses (corpus albicans), progesterone falls, spiral arteries constrict, and menses follows.';
const WEEK = w => w < 12 ? 'First trimester: organogenesis (embryonic weeks 3–8 after conception, i.e. gestational weeks 5–10, are the most sensitive to teratogens). hCG rises ~50–100% every 48 h early (a rise under ~35% in 48 h is worrying) and peaks at 8–10 weeks. Fetal heart visible from ~6 weeks on transvaginal ultrasound.' : w < 20 ? 'Second trimester: the uterus rises out of the pelvis (12 weeks). Quickening at 16–20 weeks. Anatomy scan at 18–22 weeks. BP lowest now.' : w < 28 ? 'Fundus at the umbilicus at 20 weeks. Viability ~22–24 weeks. Glucose screening at 24–28 weeks. After 20 weeks, lying flat compresses the IVC: tilt left.' : w < 37 ? 'Third trimester: anti-D at 28 weeks if Rh-negative; Tdap at 27–36 weeks; GBS swab at 36–37+6 weeks; cardiac output and plasma volume near their peak; watch BP for pre-eclampsia.' : 'Term: early 37–38+6, full 39–40+6, late 41–41+6 weeks. In a first pregnancy the head often engages before labor (lightening), the cervix ripens. Induction is offered at 41 weeks; at 39 weeks for some.';
function renderCycle() {
  const host = $('#p-cyc'); const P = S.preg;
  if (S.sex === 'M') {
    host.innerHTML = `<h2>Male hormones</h2><canvas class="hormone" id="hcv"></canvas><div class="facts">GnRH pulses from the hypothalamus drive LH (Leydig cells: testosterone) and FSH (Sertoli cells: sperm production, inhibin B). Testosterone and inhibin feed back to switch them off. Spermatogenesis takes ~74 days; sperm then mature in the epididymis for ~2 weeks.</div><button class="btn" id="tgF">Switch to the female model for the cycle and pregnancy</button>`;
    $('#tgF').onclick = () => { setSex('F'); renderCycle(); };
    requestAnimationFrame(() => drawMale($('#hcv'))); { const cv = $('#hcv'); let lw = 0; if (cv && window.ResizeObserver) new ResizeObserver(() => { if (cv.isConnected && cv.clientWidth && cv.clientWidth !== lw) { lw = cv.clientWidth; drawMale(cv); } }).observe(cv); } return;
  }
  const day = S.cycleDay || 14, w = P?.week ?? 20;
  host.innerHTML = `<h2>Cycle &amp; pregnancy</h2>
    <h3>Menstrual cycle</h3><div class="rowr"><span>Day <b id="dayv">${S.cycleDay || '–'}</b></span><input type="range" id="day" min="1" max="28" value="${day}" aria-label="Cycle day"></div>
    <canvas class="hormone" id="hcv"></canvas><div class="facts" id="phase">${S.cycleDay ? PHASE(S.cycleDay) : 'Move the slider to watch the follicle, corpus luteum and endometrium change on the left ovary and uterus (use the Side view to see the lining).'}</div>
    <div class="bar"><button class="btn sm" id="cplay">▶ Play the cycle</button><button class="btn sm" id="coff">Stop showing</button></div>
    <h3>Pregnancy</h3><label class="chk"><input type="checkbox" id="pon" ${P && !P.pp ? 'checked' : ''}> Pregnant</label>
    <div class="rowr"><span>Week <b id="wkv">${w}</b></span><input type="range" id="wk" min="6" max="40" value="${w}" aria-label="Weeks of pregnancy"></div>
    <div class="small" id="wkfacts"></div><div class="facts" id="wkt">${WEEK(w)}</div>
    <div class="rowr"><span>Placenta</span><select id="plac">${['fundal', 'anterior', 'posterior', 'lowlying', 'previa'].map(k => `<option value="${k}" ${P?.plac === k ? 'selected' : ''}>${{fundal:'Fundal (normal)', anterior:'Anterior', posterior:'Posterior', lowlying:'Low-lying (< 2 cm from the os)', previa:'Previa (covering the os)'}[k]}</option>`).join('')}</select></div>
    <div class="rowr"><span>Presentation</span><select id="pres">${['cephalic', 'breech', 'transverse'].map(k => `<option ${P?.pres === k ? 'selected' : ''}>${k}</option>`).join('')}</select></div>
    <div id="pgx"></div>
    <h3>Labor</h3><button class="btn go" id="lplay" style="margin:2px 0 6px">▶ Watch a birth, step by step (cardinal movements)</button><label class="chk"><input type="checkbox" id="lab" ${P?.labor ? 'checked' : ''}> In labor (term)</label>
    <div class="rowr"><span>Dilation <b id="dilv">${P?.dil ?? 0}</b> cm</span><input type="range" id="dil" min="0" max="10" value="${P?.dil ?? 0}"></div>
    <div class="rowr"><span>Effacement <b id="effv">${P?.eff ?? 0}</b>%</span><input type="range" id="eff" min="0" max="100" step="10" value="${P?.eff ?? 0}"></div>
    <div class="rowr"><span>Station <b id="stv">${P?.station ?? -3}</b></span><input type="range" id="st" min="-3" max="3" value="${P?.station ?? -3}"></div>
    <div class="facts">Station is the leading bony part of the head relative to the ischial spines (0). Active labor from 6 cm. The cervix ring on the model opens with dilation and thins with effacement.</div>
    <h3>After birth</h3><div class="bar"><button class="btn sm" id="ppf">Postpartum uterus (firm)</button><button class="btn sm" id="ppb">Boggy uterus (atony)</button></div>
    <div class="facts">After delivery the uterus is at the umbilicus and should be firm; it shrinks by about 1 cm a day and is back in the pelvis by ~2 weeks (involution). Lochia: rubra (days 1–4), serosa, then alba.</div>`;
  const upd = () => {
    const on = $('#pon').checked || $('#lab').checked; const wk = $('#lab').checked ? Math.max(37, +$('#wk').value) : +$('#wk').value;
    $('#wkv').textContent = wk; $('#wkt').textContent = WEEK(wk);
    $('#wkfacts').textContent = `Fundal height ≈ ${C.fundalHeight(wk).toFixed(0)} cm above the symphysis · fetal size (crown-rump) ≈ ${C.crl(wk).toFixed(1)} cm`;
    $('#dilv').textContent = $('#dil').value; $('#effv').textContent = $('#eff').value; $('#stv').textContent = $('#st').value;
    if (!on) { C.setPreg(null); return; }
    C.setPreg({week:wk, plac:$('#plac').value, pres:$('#pres').value, labor:$('#lab').checked ? 1 : 0, dil:+$('#dil').value, eff:+$('#eff').value, station:+$('#st').value});
  };
  for (const id of ['pon', 'wk', 'plac', 'pres', 'lab', 'dil', 'eff', 'st']) $('#' + id).oninput = () => { if (id === 'wk' && !$('#pon').checked && !$('#lab').checked) $('#pon').checked = true; if (id === 'lab' && $('#lab').checked) $('#wk').value = Math.max(38, +$('#wk').value); upd(); if (['pon', 'lab'].includes(id) && (S.preg)) C.view(S.preg.labor ? 'side' : 'belly'); };
  if (P && !P.pp) { $('#wkfacts').textContent = `Fundal height ≈ ${C.fundalHeight(w).toFixed(0)} cm above the symphysis · fetal size (crown-rump) ≈ ${C.crl(w).toFixed(1)} cm`; }
  const setDay = d => { C.setCycle(d); $('#dayv').textContent = d; $('#phase').textContent = PHASE(d); drawCycle($('#hcv'), d); };
  $('#day').oninput = e => { if (S.preg) { C.setPreg(null); $('#pon').checked = false; } setDay(+e.target.value); };
  let timer = 0; $('#cplay').onclick = () => { if (timer) { clearInterval(timer); timer = 0; $('#cplay').textContent = '▶ Play the cycle'; return; } C.setPreg(null); $('#pon').checked = false; $('#lab').checked = false; C.view('pelvis'); $('#cplay').textContent = '⏸ Pause'; timer = setInterval(() => { if (!document.contains($('#day'))) { clearInterval(timer); return; } const d = (+$('#day').value % 28) + 1; $('#day').value = d; setDay(d); }, 700); };
  $('#coff').onclick = () => { C.setCycle(0); $('#dayv').textContent = '–'; drawCycle($('#hcv'), 0); };
  $('#ppf').onclick = () => { C.setPreg({pp:1, week:40, ppH:19}); C.view('belly'); }; $('#ppb').onclick = () => { C.setPreg({pp:1, week:40, ppH:21, boggy:1}); C.view('belly'); };
  PGX.render($('#pgx'), UI);
  $('#lplay').onclick = () => LAB.play(UI);
  requestAnimationFrame(() => drawCycle($('#hcv'), S.cycleDay));
  // the tab may be hidden when this runs (canvas 0 wide): draw again once it has a size
  { const cv = $('#hcv'); let lw = 0; if (cv && window.ResizeObserver) new ResizeObserver(() => { if (cv.isConnected && cv.clientWidth && cv.clientWidth !== lw) { lw = cv.clientWidth; drawCycle(cv, S.cycleDay); } }).observe(cv); }
}
function drawCycle(cv, day) {
  if (!cv) return; const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio); cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#0b1014'; g.fillRect(0, 0, W, H);
  const L = 26, R = W - 8, T = 18, B = H - 22, X = d => L + (d - 1) / 27 * (R - L), Y = v => B - v * (B - T);
  g.fillStyle = 'rgba(200,60,80,.18)'; g.fillRect(X(1), T, X(5.5) - X(1), B - T); g.fillStyle = 'rgba(255,220,120,.12)'; g.fillRect(X(13), T, X(15) - X(13), B - T);
  const S2 = [['fsh', '#7fb6ff', 'FSH'], ['lh', '#ffd166', 'LH'], ['e2', '#ff7aa8', 'Estradiol'], ['p4', '#7fe0a8', 'Progesterone']];
  for (const [k, col] of S2) { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); for (let d = 1; d <= 28; d += 0.25) { const y = Y(hormones(d)[k]); d === 1 ? g.moveTo(X(d), y) : g.lineTo(X(d), y); } g.stroke(); }
  g.font = '11px system-ui'; let lx = L; for (const [, col, n] of S2) { g.fillStyle = col; g.fillText(n, lx, 12); lx += g.measureText(n).width + 12; }
  g.fillStyle = '#94a3b2'; for (const d of [1, 7, 14, 21, 28]) g.fillText(d, X(d) - 4, H - 6);
  if (day) { g.strokeStyle = '#fff'; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(X(day), T); g.lineTo(X(day), B); g.stroke(); g.setLineDash([]); }
}
function drawMale(cv) {
  if (!cv) return; const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio); cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#0b1014'; g.fillRect(0, 0, W, H); g.font = '13px system-ui'; g.textAlign = 'center';
  const xl = W * 0.27, xr = W * 0.73, room = Math.min(W * 0.44, 190);
  // each box is as wide as its words; long ones take two lines
  const box = (x, y, t, c) => { let L = [t]; if (g.measureText(t).width > room - 14) L = t.split(': ').map((q, i, a) => i < a.length - 1 ? q + ':' : q); const w = Math.max(...L.map(q => g.measureText(q).width)) + 14, h = 10 + 16 * L.length; g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - h / 2, w, h, 5) : g.rect(x - w / 2, y - h / 2, w, h); g.fill(); g.fillStyle = '#071014'; L.forEach((q, i) => g.fillText(q, x, y + 5 + (i - (L.length - 1) / 2) * 16)); };
  g.strokeStyle = '#cfd8e1'; g.beginPath(); g.moveTo(W / 2, 20); g.lineTo(W / 2, 64); g.lineTo(xl, 114); g.moveTo(W / 2, 64); g.lineTo(xr, 114); g.stroke();
  box(W / 2, 20, 'Hypothalamus: GnRH', '#9fd8e8'); box(W / 2, 62, 'Pituitary: LH, FSH', '#ffd166'); box(xl, 114, 'Leydig: testosterone', '#ff9a7a'); box(xr, 114, 'Sertoli: sperm, inhibin', '#7fe0a8');
  g.fillStyle = '#ef8a7a'; g.fillText('− feedback', W * 0.14, 74); g.fillText('− feedback', W * 0.86, 74); g.fillStyle = '#94a3b2'; g.font = '12px system-ui';
  const n1 = 'testosterone → hypothalamus and pituitary', n2 = 'inhibin B → FSH'; if (g.measureText(n1 + ' · ' + n2).width < W - 12) g.fillText(n1 + ' · ' + n2, W / 2, 156); else { g.fillText(n1, W / 2, 148); g.fillText(n2, W / 2, 163); }
}

// ---------------- Cases ----------------
function clearCase() { UI.tlStop?.(); UI.caseId = null; C.setFocus(null); UI.focusObjs = null; UI.focusCtx = null; C.clearOverlays(); UI.vit = {...NORMAL}; UI.vitNow = null; UI.fhr = null; look(''); setLabels([]); document.body.classList.remove('case'); }

window.__simCases = () => CASES.map(c => [c.id, (c.n || c.title || c.t || c.name || c.id)]);   // case list for ../crosslink.js (tools/crosslink)
window.__simBuild = {ready: () => !!document.querySelector('#cq'), get: id => caseById(id), cur: () => UI.caseId, list: () => CASES.map(c => c.id), load(id) { loadCase(id); }};   // ../casebuild.js
export function loadCase(id, opt = {}) {
  window.__cbLeave && window.__cbLeave();
  setTimeout(() => window.CrossSim && window.CrossSim.open(id), 0);
  const c = caseById(id); if (!c) return; clearCase(); UI.caseId = id;
  if (c.sex !== 'B' && S.sex !== c.sex) { C.setSex(c.sex); buildExplore(); }
  if (c.sex === 'B' && c.preg && S.sex !== 'F') { C.setSex('F'); buildExplore(); }
  C.setCycle(0);
  C.setPreg(c.preg ? {...c.preg} : null);
  for (const l of ['ligs', 'vessels', 'repro', 'ext']) S.layer[l] = true;
  if (c.hl?.some(h => /^ln_/.test(h))) S.layer.nodes = true;
  if (c.hl?.some(h => /^(pud|gfn|iin)/.test(h))) S.layer.nerves = true;
  C.applyLayers();
  for (const o of c.ov || []) C.addOverlay(o);
  if (S.cut) C.setCut(S.cut);
  UI.vit = {...NORMAL, ...c.v}; UI.fhr = c.fhr || (c.preg && c.preg.week >= 24 && !c.preg.pp ? 'normal' : null);
  setLabels(c.hl || []); caseView(c); document.body.classList.add('case');
  look(`<b>${esc(c.n)}:</b> ${esc(c.sum)} Tap the highlighted parts for details.`);
  renderCase(c); syncTools();
  if (!opt.quiet) renderCycle();
}
UI.loadCase = loadCase;
// organs kept solid around a case's problem so it is seen in place
const CTX = {
  F:['uterus', 'endometrium', 'cervix', 'vagina', 'tube_L', 'tube_R', 'ovary_L', 'ovary_R', 'bladder_f', 'f_urethra', 'rectum_f'],
  ext:['lmaj_L', 'lmaj_R', 'lmin_L', 'lmin_R', 'clitoris', 'prepuce_cl', 'bulb_L', 'bulb_R', 'barth_L', 'barth_R', 'perineal_body', 'f_urethra', 'vagina', 'mons'],
  M:['FMA7211', 'FMA7212', 'FMA18256', 'FMA18257', 'cord_L', 'cord_R', 'FMA9600', 'FMA19387', 'FMA19388', 'FMA19235', 'FMA19236', 'FMA19667', 'FMA18247', 'FMA19618', 'FMA19617nsn', 'FMA15900', 'FMA14544'],
  breast:['lobes_L', 'lobes_R', 'nipple_L', 'nipple_R', 'FMA13375', 'FMA13376'],
};
function ctxFor(c) {
  if (c.view === 'breast') return CTX.breast;
  const sex = c.sex === 'B' ? S.sex : c.sex;
  if (sex === 'M') return CTX.M;
  return c.view === 'perineum' ? CTX.ext.concat(CTX.F) : CTX.F;
}
// best view for a case: the preset's direction, framed on the highlighted parts and the overlays (bleeding, clots, masses)
function caseView(c, stay) {   // stay: only the outlines are laid anew (the parts of a stage have another size), the camera stays
  const pg = C.pregGroup(), pv = !!(c.preg && pg && pg.g.visible);
  const pgMap = pv ? {gravid:pg.wall, placenta:pg.plac, fetus:pg.fet, ucord:pg.cord, clot:pg.clot.visible ? pg.clot : null, cervix_lab:pg.ring} : {};
  const hlObj = h => h in pgMap ? pgMap[h] : (S.byId[h] || S.lineK?.[h])?.mesh;
  const found = (c.hl || []).map(hlObj).filter(o => o && o.visible);
  const ovF = (S.ov || []).filter(o => !o.userData?.stream);   // falling droplets would stretch the frame; frame their source organ instead
  if (!stay) C.frameObjs(found.concat(ovF, pv ? C.pregObjs() : []), c.view || 'pelvis', c.view === 'belly' ? 26 : 14);
  // the whole pregnant uterus is context, never outlined (it is cut open in side views); findings inside it are
  const objs = found.filter(o => !pv || o !== pg.wall).concat(ovF, pgMap.clot ? [pgMap.clot] : []);
  if (pv && found.includes(pg.wall) && objs.length === ovF.length) objs.push(pg.plac);
  // isolate the problem: the involved organs and the findings stay solid with a glowing outline, the rest goes faint
  const ids = (c.ctx || []).concat(ctxFor(c));
  UI.focusCtx = ids.map(h => (S.byId[h] || S.lineK?.[h])?.mesh).filter(Boolean);
  if (pv) UI.focusCtx.push(...[pg.wall, pg.plac, pg.fet, pg.cord].filter(Boolean));   // keep the pregnant uterus, placenta and baby solid so the scene reads as a pregnancy
  UI.focusObjs = objs;
  if (!UI.isoOff && objs.length) { C.setFocus(objs, null, UI.focusCtx); syncTools(); }
}
UI.caseView = caseView;
TLM.initTimeline(UI);
function renderCase(c) {
  const im = c.cbuilt ? null : IMG[c.id];
  $('#caseBody').innerHTML = `<h2>${esc(c.n)}</h2><button class="btn sm go tlstart" id="tlgo" title="Watch this case unfold step by step, animated on the model">🎬 Step by step</button>${c.tx ? `<button class="btn sm jumptx" id="jumptx" style="margin:0 0 8px;padding:.3em .75em;font-size:.85em" title="Skip the reading and go straight to treating this patient">🎯 Jump to treat</button>` : ''}<p class="small">${esc(c.g)}</p><p>${esc(c.story)}</p>
    <div class="kv"><div><b>${c.v.hr}</b><span>HR</span></div><div><b>${c.v.sbp}/${c.v.dbp}</b><span>BP</span></div><div><b>${c.v.spo2}%</b><span>SpO₂</span></div><div><b>${c.v.rr}</b><span>RR</span></div><div><b>${(c.v.t * 1.8 + 32).toFixed(1)}</b><span>Temp °F</span></div>${UI.fhr ? `<div><b>${{normal:'140', late:'150', variable:'135', brady:'70', minimal:'135', tachy:'175', sinus:'150', tachysys:'145', none:'Absent'}[UI.fhr]}</b><span>Fetal HR</span></div>` : ''}</div>
    <div class="bar"><button class="btn go" id="ctreat">🎯 Treat this patient</button><button class="btn" id="cshow">👁 Show the problem</button></div>
    <div id="tlbox"></div>
    ${fig(im)}
    <h3>What you find</h3><ul>${c.find.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>Diagnosis</h3><ul>${c.dx.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>Pathophysiology</h3><p>${esc(c.patho)}</p>
    <h3>Management</h3><ul>${c.mgmt.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="tid"><b>Pearl:</b> ${esc(c.pearl)}</div>`;
  TLM.render(c);
  $('#tlgo').onclick = () => { UI.tlStart?.(); document.body.classList.remove('drawer'); const sg = $('#stage'), r = sg.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) sg.scrollIntoView({block:'start', behavior:'smooth'}); };
  $('#ctreat').onclick = () => { tab('chal'); document.dispatchEvent(new CustomEvent('treatcase', {detail:c.id})); };
  { const jb = $('#jumptx'); if (jb) jb.onclick = () => { tab('chal'); document.dispatchEvent(new CustomEvent('treatgo', {detail:c.id})); }; }
  $('#cshow').onclick = () => { caseView(c); const id = (c.hl || [])[0]; if (id) setTimeout(() => UI.showPart(id), 950); };
}
function buildCases() {
  const host = $('#p-cases');
  host.innerHTML = `<h2>Cases</h2><p class="small">${CASES.length} patients. Pick one to see it on the model, the monitor and the story; then treat it.</p>
    <input type="search" id="cq" placeholder="Search cases" aria-label="Search cases"><div id="clist"></div><div id="caseBody"></div>`;
  const render = q => {
    q = (q || '').toLowerCase().trim(); const SF = q && window.SMARTFIND ? SMARTFIND.rank(q, CASES, c => c.g + ' ' + c.sum + ' ' + c.story, c => c.n) : null;
    $('#clist').innerHTML = (SF ? [...new Set(SF.map(c => c.g))] : GROUPS).map(g => { const cs = (SF || CASES).filter(c => c.g === g && (!q || SF || (c.n + c.sum + c.story).toLowerCase().includes(q))); if (!cs.length) return '';
      return `<details class="grp" ${q ? 'open' : ''}><summary>${g} (${cs.length})</summary><div class="list">${cs.map(c => `<button class="btn" data-c="${c.id}" aria-pressed="${UI.caseId === c.id}">${esc(c.n)}<small>${esc(c.sum)}</small></button>`).join('')}</div></details>`; }).join('');
    for (const b of $$('#clist .btn')) b.onclick = () => { loadCase(b.dataset.c); for (const x of $$('#clist .btn')) x.setAttribute('aria-pressed', x === b); $('#caseBody').scrollIntoView({behavior:'smooth', block:'start'}); };
  };
  $('#cq').oninput = e => render(e.target.value); render('');
}

// ---------------- Exam ----------------
let marker = null;
function buildExam() {
  const host = $('#p-exam'); const gs = [...new Set(EXAMS.map(e => e.g))];
  host.innerHTML = `<h2>Physical exam</h2><p class="small">Standard examinations at their real sites. Tap one: the model moves there and a marker shows where you examine.</p>` +
    gs.map(g => `<details class="grp" open><summary>${g}</summary><div class="list">${EXAMS.filter(e => e.g === g).map(e => `<button class="btn" data-e="${e.id}">${esc(e.n)}</button>`).join('')}</div></details>`).join('') + '<div id="exBody"></div>';
  for (const b of host.querySelectorAll('[data-e]')) b.onclick = () => showExam(b.dataset.e);
}
function showExam(id) {
  const e = EXAMS.find(x => x.id === id); clearCase();
  if (S.sex !== e.sex) { C.setSex(e.sex); buildExplore(); }
  C.setPreg(e.preg || null); C.view(e.view);
  marker ||= Object.assign(document.createElement('div'), {className:'marker'}); stage.appendChild(marker); marker.dataset.at = JSON.stringify(e.at);
  $('#exBody').innerHTML = `<h3>${esc(e.n)}</h3><div class="tb"><b>How:</b> ${esc(e.how)}</div><div class="tid"><b>Normal:</b> ${esc(e.normal)}</div><div class="tb"><b>Abnormal:</b> ${esc(e.abnormal)}</div>`;
  const eb = popup('popI', e.n); eb.innerHTML = $('#exBody').innerHTML; syncTools();
}
C.on('frame', () => { if (!marker || !marker.isConnected) return; const s = C.project(JSON.parse(marker.dataset.at)); if (s) { marker.style.left = s[0] + 'px'; marker.style.top = s[1] + 'px'; marker.style.display = 'block'; } else marker.style.display = 'none'; });

// ---------------- Review and Questions ----------------
let Q = null;
function buildReview() {
  const host = $('#p-rev'); const topics = [...new Set(QB.map(q => q.t))];
  host.innerHTML = `<h2>Review and questions</h2>${REVIEW.map(([t, h]) => `<details class="grp"><summary>${esc(t)}</summary><div style="padding:2px 4px 8px">${h}</div></details>`).join('')}
    <h2 style="margin-top:16px">Questions</h2><p class="small">${QB.length} questions plus case questions, scored by topic. Every choice gets a reason: why it is not the best answer, or why it is right. The first pick counts, and you can choose again.</p>
    <select id="qt" aria-label="Topic"><option value="">All topics</option>${topics.map(t => `<option>${esc(t)}</option>`).join('')}<option value="cases">From the cases</option></select>
    <button class="btn go" id="qgo">Start</button><div id="qbox"></div>`;
  $('#qgo').onclick = () => startQuiz($('#qt').value);
}
function caseQs() {   // questions generated from the cases: pearl and management
  const out = [];
  for (const c of CASES) {
    const others = CASES.filter(x => x.id !== c.id && x.g === c.g); if (others.length < 3) continue;
    const pick = others.sort(() => Math.random() - 0.5).slice(0, 3);
    out.push({t:'Cases', q:`Which condition fits: "${c.sum}"`, a:[c.n, ...pick.map(x => x.n)], ww:pick.map(x => `That would look different: ${x.sum}`), why:c.pearl});
    const steps = c.tx.steps; if (steps.length > 2) { const harm = Object.entries(c.tx.harm || {})[0]; if (harm) { const wrongs = steps.slice(0, 3).map(s => s[0]); out.push({t:'Cases', q:`${c.n}: which choice is harmful here?`, a:[TXN(harm[0]), ...wrongs.map(TXN)], ww:wrongs.map(k => `This one helps here. ${TXW(k)}`), why:harm[1]}); } }
  }
  return out;
}
let TXN = k => k, TXW = () => '';
import('./tx.js?v=1191').then(m => { TXN = k => m.TX[k]?.n || k; TXW = k => m.TX[k]?.why || ''; });
function startQuiz(topic, only) {
  let pool = only || (topic === 'cases' ? caseQs() : QB.filter(q => !topic || q.t === topic).concat(topic ? [] : caseQs().slice(0, 20)));
  pool = pool.slice().sort(() => Math.random() - 0.5);
  // spread the correct answer evenly over A-D
  const next = DEAL();
  pool = pool.map(q => { const pos = next(q.a.length); const at = q.a.map((_, i) => i).slice(1).sort(() => Math.random() - 0.5); at.splice(pos, 0, 0); return {...q, opts:at.map(i => q.a[i]), y:at.map(i => q.ww?.[i - 1]), right:pos, picks:[]}; });
  Q = {pool, i:0}; showQ();
}
function showQ() {
  const box = $('#qbox'); if (!Q) return;
  const done = Q.pool.filter(q => q.picks.length), firstOk = q => q.picks[0] === q.right;
  if (Q.i >= Q.pool.length) {
    const by = {}, missed = done.filter(q => !firstOk(q)); for (const q of done) { const t = (by[q.t] ||= [0, 0]); t[1]++; if (firstOk(q)) t[0]++; }
    box.innerHTML = `<div class="note ok"><b>Score ${done.length - missed.length}/${done.length}</b></div><table class="hd"><tr><th>Topic</th><th>Right</th><th>%</th></tr>${Object.entries(by).map(([t, [r, n]]) => `<tr><td>${esc(t)}</td><td>${r}/${n}</td><td>${Math.round(r / n * 100)}%</td></tr>`).join('')}</table>${missed.length ? `<button class="btn go" id="qretry" style="margin-top:8px">Retry the ${missed.length} missed</button><h3>Look again at what you missed</h3><div id="qmiss"></div>` : ''}`;
    if (missed.length) { QREVIEW($('#qmiss'), missed.map(q => ({topic:q.t, q:q.q, opts:q.opts, right:q.right, why:q.why, reason:i => q.y[i], picks:q.picks}))); $('#qretry').onclick = () => startQuiz(null, missed); }
    return;
  }
  // a reason after every pick, Next always there (deal.js QPICK)
  const q = Q.pool[Q.i];
  box.innerHTML = `<div class="qmeta"><span>${esc(q.t)}</span><span>${Q.i + 1} / ${Q.pool.length}</span></div><p><b>${esc(q.q)}</b></p>` + q.opts.map((o, i) => `<button class="btn qopt" data-i="${i}">${'ABCD'[i]}. ${esc(o)}</button>`).join('') + `<div id="qwhy"></div><div class="seg" style="margin-top:8px">${Q.i ? '<button class="btn" id="qback">Back</button>' : ''}<button class="btn" id="qnext">${Q.i + 1 < Q.pool.length ? 'Next' : 'See results'}</button><button class="btn" id="qend">End</button></div>`;
  QPICK({opts:box.querySelectorAll('.qopt'), texts:q.opts, right:q.right, why:q.why, reason:i => q.y[i], box:$('#qwhy'), next:$('#qnext'), lit:'go', cls:['right', 'wrong'], done:q.picks});
  $('#qnext').onclick = () => { Q.i++; showQ(); }; if (Q.i) $('#qback').onclick = () => { Q.i--; showQ(); }; $('#qend').onclick = () => { Q.i = Q.pool.length; showQ(); };
}

// ---------------- About ----------------
function buildAbout() {
  $('#p-about').innerHTML = `<h2>About</h2><p>A teaching model of the female and male reproductive systems for critical care and general medicine study. Not for clinical decisions: always follow local protocols.</p>
    <h3>Model</h3><p>Skeleton, pelvic floor, male genital organs, urinary tract, bowel and large vessels: BodyParts3D (© The Database Center for Life Science, CC BY-SA 2.1 Japan). The female tract, vulva, breasts, scrotum, spermatic cord, perineal muscles, the fetus and the pregnant uterus, and the small vessels, nerves and ligaments are drawn for this simulator from textbook anatomy, fitted to that pelvis. The skeleton is the dataset's male pelvis in both modes, so pelvic shape differences (wider female inlet and subpubic arch) are described in the cards rather than shown.</p>
    <h3>Sources for clinical content</h3><p>ACOG practice bulletins (PPH, hypertension in pregnancy, ectopic pregnancy, FHR monitoring), CDC STI Treatment Guidelines 2021, AHA 2023 maternal cardiac arrest statement, AUA and EAU urology guidelines, WOMAN trial, WHO guidance on female genital mutilation, Endocrine Society and WPATH SOC 8 guidance on gender-affirming care, CDC contraception guidance (US MEC/SPR), consensus statements on differences of sex development. Real images are from open-access articles (NLM Open-i/PubMed Central) and Wikimedia Commons, each credited under its picture with its license.</p>`;
}

// ---------------- monitor: vitals and CTG ----------------
const mon = $('#mon'); const tr = {ecg:[], pl:[], fhr:[], toco:[]}; let lastT = performance.now(), phase = 0, fph = 0, ctgX = 0;
function fhrAt(t, pat) {   // fetal heart rate at time t (s) for a pattern; contractions every ~150 s (shortened for display)
  const per = pat === 'tachysys' ? 70 : 150, cp = (t % per) / per, toco = Math.exp(-(((cp - 0.5) / 0.12) ** 2));
  let base = 140, varAmp = 6, v = 0;
  if (pat === 'tachy') base = 175; if (pat === 'minimal') varAmp = 1.5; if (pat === 'brady') { base = 72; varAmp = 2; }
  const noise = Math.sin(t * 1.7) * 0.6 + Math.sin(t * 3.1 + 1) * 0.4 + Math.sin(t * 0.7) * 0.5;
  if (pat === 'late' || pat === 'tachysys') v = -28 * Math.exp(-(((cp - 0.66) / 0.12) ** 2));
  if (pat === 'variable') v = -55 * Math.exp(-(((cp - 0.52) / 0.035) ** 2)) * (Math.floor(t / per) % 3 === 2 ? 0.4 : 1);
  if (pat === 'normal' && Math.floor(t / per) % 2 === 0) v = 18 * Math.exp(-(((cp - 0.2) / 0.05) ** 2));
  if (pat === 'sinus') return {f:150 + 8 * Math.sin(t * 2 * Math.PI / 4), toco};
  return {f:base + varAmp * noise + v, toco};
}
function drawMonitor() {
  const W = mon.clientWidth, H = mon.clientHeight, dpr = Math.min(2, devicePixelRatio); if (!W) return;
  if (mon.width !== Math.round(W * dpr) || mon.height !== Math.round(H * dpr)) { mon.width = Math.round(W * dpr); mon.height = Math.round(H * dpr); for (const k in tr) tr[k] = []; }
  const g = mon.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
  const v = UI.vitNow || UI.vit, arrest = v.hr === 0;
  phase += dt * (v.hr || 0) / 60; const nw = Math.min(W > 560 ? 240 : 150, W * 0.38), tw = W - nw - 6;
  const EKG = p => arrest ? (Math.random() - 0.5) * 0.12 : p < 0.02 ? -0.1 : p < 0.04 ? 1 : p < 0.06 ? -0.25 : p > 0.25 && p < 0.35 ? 0.22 * Math.sin((p - 0.25) / 0.1 * Math.PI) : p > 0.84 && p < 0.92 ? 0.1 * Math.sin((p - 0.84) / 0.08 * Math.PI) : 0;
  const PL = p => arrest ? 0 : Math.exp(-(((p - 0.2) / 0.1) ** 2)) + 0.25 * Math.exp(-(((p - 0.45) / 0.08) ** 2));
  const ctg = !!UI.fhr && UI.fhr !== 'none' && S.preg && !S.preg.pp;
  const n = Math.max(1, Math.round(dt * 90));
  for (let i = n - 1; i >= 0; i--) { const p = ((phase - i * (v.hr || 60) / 60 / 90) % 1 + 1) % 1; tr.ecg.push(EKG(p)); tr.pl.push(PL(p)); }
  if (ctg) { fph += dt * 8; const s = fhrAt(fph, UI.fhr); tr.fhr.push(s.f); tr.toco.push(s.toco); }
  const maxN = Math.floor(tw); for (const k in tr) if (tr[k].length > maxN) tr[k].splice(0, tr[k].length - maxN);
  g.fillStyle = '#05080a'; g.fillRect(0, 0, W, H);
  const line = (arr, y0, h, col, lo, hi) => { g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); arr.forEach((a, i) => { const y = y0 + h - (a - lo) / (hi - lo) * h; i ? g.lineTo(i, y) : g.moveTo(i, y); }); g.stroke(); };
  if (ctg) {
    const h1 = H * 0.62; g.fillStyle = 'rgba(80,200,120,.07)'; g.fillRect(0, 6 + h1 - (160 - 60) / 140 * h1, tw, (160 - 110) / 140 * h1);
    g.strokeStyle = '#1b2a22'; g.lineWidth = 1; for (const f of [80, 110, 160, 190]) { const y = 6 + h1 - (f - 60) / 140 * h1; g.beginPath(); g.moveTo(0, y); g.lineTo(tw, y); g.stroke(); }
    line(tr.fhr, 6, h1, '#ffd166', 60, 200); line(tr.toco, h1 + 14, H - h1 - 20, '#7fd3e6', 0, 1.1);
    g.fillStyle = '#94a3b2'; g.font = '11px system-ui'; g.fillText('Fetal HR (110–160 shaded)', 4, 16); g.fillText('Contractions (toco)', 4, h1 + 24);
  } else { line(tr.ecg, 8, H * 0.45, '#4fe08a', -0.4, 1.1); line(tr.pl, H * 0.55, H * 0.4, '#7fd3e6', 0, 1.3); }
  const x0 = tw + 6; g.fillStyle = '#0a1116'; g.fillRect(x0, 0, nw, H);
  const rh = H / 4, big = (t, val, col, i, sz = 20) => { const y = i * rh, fs = Math.min(H > 170 ? sz * 1.4 : sz, rh - 15); g.fillStyle = '#94a3b2'; g.font = '11px system-ui'; g.fillText(t, x0 + 6, y + 12); g.fillStyle = col; g.font = `700 ${fs}px system-ui`; g.fillText(val, x0 + 6, y + 13 + fs * .82); };   // four even rows: name, then its number
  const lastF = tr.fhr.length ? Math.round(tr.fhr[tr.fhr.length - 1]) : null;
  big('HR', arrest ? '0' : Math.round(v.hr), '#4fe08a', 0, 26); big('BP', arrest ? '--/--' : `${Math.round(v.sbp)}/${Math.round(v.dbp)}`, '#ff8a7a', 1);
  big('SpO₂', arrest ? '--' : Math.round(v.spo2) + '%', '#7fd3e6', 2);
  if (ctg) big('FHR', lastF, '#ffd166', 3); else big('RR · T', `${Math.round(v.rr)} · ${(v.t * 1.8 + 32).toFixed(1)}°F`, '#cfd8e1', 3, 18);
  const al = $('#alarm'); const msg = arrest ? 'NO PULSE' : v.sbp < 90 ? 'LOW BP' : v.sbp >= 160 ? 'BP ≥ 160 (severe range)' : v.spo2 < 92 ? 'LOW SpO₂' : ctg && (lastF < 110 || lastF > 160) ? 'FETAL HR ' + lastF : v.rr <= 10 ? 'LOW RESP RATE' : '';
  const ac = msg ? 'on ' + (arrest || v.sbp < 90 || lastF < 100 ? 'hi' : 'med') : ''; if (al.textContent !== (msg || '')) al.textContent = msg || ''; if (al.className !== ac) al.className = ac;
}

// ---------------- start ----------------
function start() {
  buildBars(); buildExplore(); renderCycle(); buildCases(); buildExam(); buildReview(); buildAbout();
  initTreat(UI); syncTools(); C.view('pelvis');
  UI.look = look; UI.clearCase = clearCase; UI.setPreg = setPreg; UI.setSex = setSex;
  initLearn({host:$('#p-learn'), UI, C, IMG, CASES, loadCase, setSex, fig});
  C.on('sex', () => renderCycle());
  const q = new URLSearchParams(location.search);
  if (q.get('sex')) C.setSex(q.get('sex'));
  if (q.get('case')) { loadCase(q.get('case')); tab('cases'); }
  if (q.get('week')) setPreg({week:+q.get('week'), plac:q.get('plac') || 'fundal'});
  if (q.get('view')) C.view(q.get('view'));
  if (q.get('tab')) tab(q.get('tab'));
  if (q.get('cut')) C.setCut(+q.get('cut'));
  window.__ready = 1;
}
