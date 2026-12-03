// Page wiring for the digestive simulator: views, tools, info cards (movable, resizable), Explore, Cases, Treat, Exam
// (review and questions) and Images tabs, the bedside monitor, and how each case and treatment changes the 3D model.
import * as C from './core.js?v=1';
import {INFO} from './parts.js?v=1';
import {CASES, GROUPS, caseById} from './cases.js?v=1';
import {TX, DEV} from './tx.js?v=1';
import {IMG} from './images.js?v=1';
import {initTreat} from './treat.js?v=1';
import {initQuiz} from './quiz.js?v=1';
const {S, THREE} = C;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const NORMAL = {hr:76, sbp:122, dbp:74, spo2:98, rr:15, t:36.9};
export const UI = {caseId:null, vit:{...NORMAL}, labelsOn:true, arrest:false};
const stage = $('#stage');

// ---------------- views ----------------
const L = () => S.lm;
const VIEWS = {
  abd:{n:'Front', f:() => C.frameBox([-13, 80, 2], [13, 120, 20], [0, 0.05, 1], 1.0)},
  mouth:{n:'Mouth', f:() => C.frameBox(L().mand_lo.map((x, i) => x - [1, 1, 2][i]), L().max_hi.map((x, i) => x + [1, 0, 0][i]), [0.75, 0.1, 0.65], 1.15)},
  eso:{n:'Oesophagus', f:() => C.frameBox([-4, 114, 4], [5, 144, 14], [0.85, 0.05, 0.5], 1.0), hide:['heart']},
  gej:{n:'GE junction', f:() => C.framePoint(L().gej, 4.5, [0.3, -0.1, 1]), hide:['liv', 'heart', 'lung']},
  sto:{n:'Stomach', f:() => C.frameBox([-4, 105, 7], [12, 120, 20], [0.1, 0.15, 1], 1.0), hide:['liv']},
  duo:{n:'Duodenum', f:() => C.framePoint(L().d2, 6.5, [-0.1, 0.1, 1]), hide:['liv', 'col', 'sto', 'gb']},
  sb:{n:'Small bowel', f:() => C.frameBox([-10, 82, 9], [11, 106, 19], [0, 0, 1], 1.0), hide:['col', 'perit_omen']},
  col:{n:'Colon', f:() => C.frameBox([-12, 82, 5], [12, 110, 20], [0, 0, 1], 1.0), hide:['jej', 'ile']},
  app:{n:'Appendix', f:() => C.framePoint(L().app, 4.5, [-0.4, 0, 1]), hide:['ile']},
  rec:{n:'Rectum', f:() => C.frameBox([-4, 74, 1], [4, 90, 10], [0.9, -0.1, 0.4], 1.0)},
  liv:{n:'Liver', f:() => C.frameBox([-12.5, 103, 4], [8.5, 121, 20], [-0.15, 0.2, 1], 0.95)},
  livu:{n:'Liver from below', f:() => C.frameBox([-12, 103, 4], [8, 114, 20], [-0.1, -0.75, 0.65], 0.95), hide:['col', 'sto', 'duo']},
  gb:{n:'Gallbladder and ducts', f:() => C.framePoint(L().hilum, 5.5, [-0.25, -0.2, 1]), hide:['liv', 'col', 'sto']},
  panc:{n:'Pancreas', f:() => C.framePoint(L().pb.map((x, i) => i === 0 ? x - 1.5 : x), 8, [0, 0.25, 1]), hide:['sto', 'col', 'liv', 'jej']},
  portal:{n:'Portal system', f:() => C.frameBox([-9, 98, 6], [9, 120, 18], [0, 0.1, 1], 0.95), hide:['sto', 'col', 'liv', 'jej', 'ile', 'duo', 'pan']},
  sma:{n:'Gut arteries', f:() => C.frameBox([-10, 86, 6], [10, 112, 18], [0, 0.1, 1], 0.95), hide:['sto', 'col', 'jej', 'ile', 'pan', 'duo', 'liv']},
  spl:{n:'Spleen', f:() => C.framePoint(L().spl, 6, [1, 0.1, 0.5])},
  back:{n:'Back', f:() => C.frameBox([-13, 80, 0], [13, 122, 20], [0, 0.05, -1], 1.0)},
  chest:{n:'Chest', f:() => C.frameBox([-10, 108, 0], [10, 146, 20], [0, 0, 1], 1.0)},
  groin:{n:'Groin', f:() => C.framePoint([-6.5, 85, 14], 7, [-0.3, -0.1, 1])},
};
const VIEWBAR = ['abd', 'mouth', 'eso', 'sto', 'duo', 'sb', 'col', 'rec', 'liv', 'livu', 'gb', 'panc', 'portal', 'sma', 'back'];
let curView = 'abd';
export function goView(k, keepHidden) {
  const v = VIEWS[k] || VIEWS.abd; curView = k;
  if (!keepHidden) setHidden(v.hide || []);
  v.f(); $$('#views .btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === k));
  const hb = $('#hidChip'); if (hb) hb.style.display = S.hidden.size ? '' : 'none';
}
function setHidden(list) { S.hidden = new Set(list.filter(k => k !== 'perit_omen')); C.applyLayers(); const hb = $('#hidChip'); if (hb) hb.style.display = S.hidden.size ? '' : 'none'; }

// ---------------- tools ----------------
const skinNames = ['Skin: on', 'Skin: see-through', 'Skin: off'];
function tb(label, pressed, fn, title, id) { const b = document.createElement('button'); b.className = 'btn'; if (pressed != null) b.setAttribute('aria-pressed', !!pressed); if (title) b.title = title; if (id) b.id = id; b.innerHTML = label; b.onclick = () => fn(b); return b; }
function buildTools() {
  const v = $('#views'); for (const k of VIEWBAR) { const b = tb(VIEWS[k].n, k === 'abd', () => goView(k)); b.dataset.v = k; v.appendChild(b); }
  const t = $('#tools');
  t.appendChild(tb(skinNames[S.see], null, b => { C.setSee((S.see + 1) % 3); b.textContent = skinNames[S.see]; }, 'Skin starts off; tap to show it solid or see-through', 'skinBtn'));
  t.appendChild(tb('See inside', false, b => { C.setGlass(!S.glass); b.setAttribute('aria-pressed', S.glass); }, 'Make the gut, liver and pancreas see-through to look into the lumen'));
  t.appendChild(tb('Liver segments', false, b => { C.setSegments(!S.segMode); b.setAttribute('aria-pressed', S.segMode); if (S.segMode) { goView('liv'); look('<b>Couinaud segments:</b> I caudate, II and III left lateral, IV medial (quadrate), V and VIII right anterior, VI and VII right posterior. Each has its own portal triad; hepatic veins run between them. Segment borders here are approximate.'); } }, 'Colour the eight Couinaud segments'));
  t.appendChild(tb('Labels', true, b => { UI.labelsOn = !UI.labelsOn; b.setAttribute('aria-pressed', UI.labelsOn); }));
  t.appendChild(tb('Peristalsis', true, b => { S.peri = S.peri ? 0 : (UI.case?.peri ?? 1); b.setAttribute('aria-pressed', !!S.peri); }, 'Show the waves of muscle contraction'));
  t.appendChild(tb('🍽 Follow a meal', false, b => meal(b), 'Watch a bite of food travel from mouth to anus, with what happens at each stop'));
  const cut = document.createElement('span'); cut.className = 'cutbox';
  cut.innerHTML = `<select id="cutK" aria-label="Slice"><option value="">No slice</option><option value="cor">Coronal slice</option><option value="ax">Axial slice</option><option value="sag">Sagittal slice</option></select><input type="range" id="cutP" min="0" max="1" step="0.005" value="0.5" aria-label="Slice position" style="display:none">`;
  t.appendChild(cut);
  const R = {cor:[2, 22], ax:[76, 125], sag:[-13, 13]};
  const upd = () => { const k = $('#cutK').value; $('#cutP').style.display = k ? '' : 'none'; if (!k) return C.setCut(null); const r = R[k]; C.setCut(k, r[0] + (r[1] - r[0]) * (+$('#cutP').value)); };
  $('#cutK').onchange = () => { $('#cutP').value = $('#cutK').value === 'cor' ? 0.55 : 0.5; upd(); }; $('#cutP').oninput = upd;
  const hc = tb('Show hidden organs', null, () => setHidden([]), 'Some views hide the organs in front; tap to bring them back', 'hidChip'); hc.style.display = 'none'; t.appendChild(hc);
}

// ---------------- follow a meal ----------------
const STATIONS = [[0, '<b>Mouth:</b> chewing breaks food up; salivary amylase starts on starch and lingual lipase on fat. The tongue shapes a bolus (voluntary phase).'],
  [0.03, '<b>Pharynx:</b> the swallow reflex (IX, X) lifts the soft palate and larynx, the epiglottis tips over the airway and the upper sphincter opens for half a second.'],
  [0.07, '<b>Oesophagus:</b> a peristaltic wave carries the bolus down in 6 to 10 seconds; the lower sphincter relaxes ahead of it.'],
  [0.17, '<b>Stomach:</b> the fundus relaxes to receive it; acid and pepsin start protein digestion and the antrum grinds food into chyme. Emptying takes 2 to 4 hours (fat slows it).'],
  [0.3, '<b>Duodenum:</b> secretin brings bicarbonate; CCK empties the gallbladder and releases pancreatic enzymes through the ampulla. Iron and calcium are absorbed here.'],
  [0.4, '<b>Jejunum:</b> most sugars, amino acids, fats and water-soluble vitamins are absorbed across villi and microvilli.'],
  [0.6, '<b>Ileum:</b> mops up the rest; the terminal ileum takes back bile salts and absorbs vitamin B12. The ileocaecal valve slows the flow into the colon.'],
  [0.78, '<b>Colon:</b> absorbs water and salt; bacteria ferment fibre. Transit takes 1 to 3 days with a few mass movements a day (the gastrocolic reflex after meals).'],
  [0.97, '<b>Rectum and anus:</b> stretch signals the urge; the internal sphincter relaxes reflexly and the external sphincter and puborectalis are under voluntary control.']];
function meal(b) {
  if (S.bolusOn) { C.stopBolus(); b.setAttribute('aria-pressed', false); return; }
  b.setAttribute('aria-pressed', true); goView('abd'); let last = -1;
  C.startBolus((s, p) => {
    let i = 0; while (i + 1 < STATIONS.length && s >= STATIONS[i + 1][0]) i++;
    if (i !== last) { last = i; look(STATIONS[i][1]); const tgt = p.toArray(); C.flyTo(tgt, [tgt[0] + 6, tgt[1] + 3, tgt[2] + 30], 1200); }
    if (s >= 1) b.setAttribute('aria-pressed', false);
  });
}
function look(html) { $('#look .lt').innerHTML = html; $('#look').classList.add('on'); }
$('#look .x').onclick = () => $('#look').classList.remove('on');

// ---------------- labels ----------------
const lab = $('#labels'); const labEls = [];
function updLabels() {
  if (!S.labels.length) return;
  if (!labEls.length) for (const [t] of S.labels) { const d = document.createElement('div'); d.className = 'lbl'; d.textContent = t; lab.appendChild(d); labEls.push(d); }
  S.labels.forEach(([t, p, layer], i) => {
    const d = labEls[i], vis = UI.labelsOn && S.layer[layer] && !S.cut, q = vis ? C.project(p) : null;
    if (!q) { d.style.display = 'none'; return; } d.style.display = ''; d.style.transform = `translate(${q[0]}px,${q[1]}px) translate(-50%,-130%)`;
  });
}

// ---------------- popups (drag, resize, minimise) ----------------
export function popup(id, title) {
  const p = $('#' + id); if (title) p.querySelector('.et').textContent = title;
  if (!p.dataset.moved && !p.classList.contains('on') && innerWidth > 640) {
    const r = stage.getBoundingClientRect(), w = Math.max(270, Math.min(350, r.width * 0.45));
    p.style.width = w + 'px'; p.style.left = Math.max(8, r.right - w - 10) + 'px'; p.style.right = 'auto'; p.style.top = Math.max(8, r.top + 46) + 'px';
    p.style.maxHeight = Math.max(260, Math.min(r.height - 56, innerHeight - r.top - 60)) + 'px';
  }
  p.classList.add('on'); p.classList.remove('min'); return p.querySelector('.eb');
}
UI.popup = popup;
for (const p of $$('.pop')) {
  p.querySelector('.ex').onclick = () => { p.classList.remove('on'); if (p.id === 'popI') { C.highlight([], []); } };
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

// ---------------- info cards ----------------
function figure(k) { const im = IMG[k]; return im ? `<figure><img src="${esc(im.src)}" alt="${esc(im.cap)}" loading="lazy"><figcaption>${esc(im.cap)} · <a href="${esc(im.page)}" target="_blank" rel="noopener">${esc(im.credit)}</a></figcaption></figure>` : ''; }
const REGION_ORG = r => /esophagus/i.test(r) ? 'eso' : /Duodenum/.test(r) ? 'duo' : /Jejunum/.test(r) ? 'jej' : /ileum/i.test(r) ? 'ile' : /Segment/.test(r) ? 'liv' : /pancreas|Uncinate/i.test(r) ? 'pan' : /Rectum|Anal/.test(r) ? 'rec' : /Appendix/.test(r) ? 'app' : /colon|Caecum|flexure/i.test(r) ? 'col' : /Gallbladder/.test(r) ? 'gb' : 'sto';
function bestView(key) {
  if (S.rc?.[key]) { const r = S.rc[key], size = Math.max(3, Math.hypot(r.hi[0] - r.lo[0], r.hi[1] - r.lo[1], r.hi[2] - r.lo[2]) * 0.55); const dir = (r.c[2] < 10 ? [0, 0.1, -1] : [r.c[0] * 0.04, 0.12, 1]); C.framePoint(r.c, Math.min(size, 11), dir); return true; }
  const ms = C.drawnByKey(key); const part = S.parts.find(p => p.n === key);
  const obj = ms[0] || part?.mesh; if (!obj) return false;
  const g = new THREE.Group(); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const m of (ms.length ? ms : [obj])) { const b = C.boxOf(m); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], b.lo[k]); hi[k] = Math.max(hi[k], b.hi[k]); } }
  const c = lo.map((x, i) => (x + hi[i]) / 2), size = Math.max(2.5, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) * 0.6);
  C.framePoint(c, Math.min(size, 14), [c[0] * 0.04, 0.12, c[2] < 9 ? -1 : 1]); return true;
}
export function infoCard(key, opt = {}) {
  const inf = INFO[key] || INFO[key?.replace(/ \(.*\)$/, '')];
  const eb = popup('popI', key);
  const rows = inf ? [['d', ''], ['f', 'What it does'], ['b', 'Blood supply and nerves'], ['c', 'Clinical']].filter(([k]) => inf[k]).map(([k, t]) => t ? `<p><b>${t}:</b> ${esc(inf[k])}</p>` : `<p>${esc(inf[k])}</p>`).join('') : '<p class="small">Part of the model.</p>';
  eb.innerHTML = `${inf?.g ? `<div class="small">${esc(inf.g)}</div>` : ''}${rows}${inf?.t ? `<div class="tb"><b>Tidbit:</b> ${esc(inf.t)}</div>` : ''}${inf?.img ? figure(inf.img) : ''}
    <div class="bar" style="margin-top:8px"><button class="btn sm" id="iBest">🎯 Best view</button><button class="btn sm" id="iSolo">Show it alone</button><button class="btn sm" id="iAll">Show everything</button></div>`;
  const regions = S.rc?.[key] ? [key] : [], keys = regions.length ? [] : [key];
  C.highlight(regions, keys);
  $('#iBest').onclick = () => bestView(key);
  $('#iSolo').onclick = () => {
    const own = regions.length ? REGION_ORG(key) : S.parts.find(p => p.n === key)?.org;
    const all = ['eso', 'sto', 'duo', 'jej', 'ile', 'col', 'rec', 'app', 'liv', 'gb', 'pan', 'spl', 'ivc'];
    setHidden(all.filter(k => k !== own)); bestView(key);
  };
  $('#iAll').onclick = () => setHidden([]);
  if (opt.fly !== false) bestView(key);
}
C.on('pick', hit => {
  if (!hit) return;
  if (hit.dev) { const d = DEV[hit.dev]; const eb = popup('popI', d?.n || 'Device'); eb.innerHTML = `<p>${esc(devText[hit.dev] || '')}</p>`; return; }
  infoCard(hit.key, {fly:true});
});
const devText = {ngt:'Nasogastric tube through the nose, pharynx and oesophagus into the stomach: decompression, drainage or feeding. Confirm position on X-ray before first use.', ngtlung:'This feeding tube has gone down the trachea into the right lower lobe bronchus instead of the oesophagus. Remove it and re-place.', mtube:'Minnesota tube: the gastric balloon is pulled up against the GE junction to compress the feeding veins; an oesophageal balloon can compress the varices directly. Airway protected first; a bridge to TIPS for up to 24 h.', tips:'TIPS: a covered stent from a hepatic vein through the liver into the portal vein lowers portal pressure. Risk: encephalopathy, heart failure.', ercpstent:'Plastic stent placed at ERCP from the bile duct through the papilla into the duodenum.', chcy:'Percutaneous cholecystostomy drain through the liver into the gallbladder.', para:'Paracentesis catheter in the left lower quadrant, lateral to the rectus sheath (avoiding the inferior epigastric artery).', rtube:'Rectal tube decompressing the sigmoid and descending colon.', pdrain:'Image-guided percutaneous drain in a pancreatic collection.', ldrain:'Image-guided percutaneous drain in a liver abscess.', scope:'Endoscope passed through the mouth, oesophagus and stomach into the duodenum.'};

// ---------------- monitor ----------------
let vitNow = {...NORMAL};
UI.vitNow = () => vitNow;
UI.setVitals = (v, arrest) => { vitNow = {...vitNow, ...v}; UI.arrest = !!arrest; drawMon(); };
function drawMon() {
  const v = vitNow, map = Math.round(v.dbp + (v.sbp - v.dbp) / 3), A = UI.arrest;
  const cell = (l, val, bad, col) => `<div class="${bad ? 'bad' : ''}"><span>${l}</span><b style="color:${bad ? '#ff7a6a' : col}">${val}</b></div>`;
  $('#mon').innerHTML = cell('HR', A ? '---' : Math.round(v.hr), v.hr > 120 || v.hr < 50, '#3ef07a') + cell('BP', A ? '--/--' : `${Math.round(v.sbp)}/${Math.round(v.dbp)}`, v.sbp < 90 || v.sbp > 180, '#ff6a5a') + cell('MAP', A ? '--' : map, map < 65, '#ff8a7a') +
    cell('SpO₂', Math.round(v.spo2) + '%', v.spo2 < 92, '#4fd8ff') + cell('RR', Math.round(v.rr), v.rr > 24 || v.rr < 8, '#f2d35a') + cell('Temp', v.t.toFixed(1), v.t >= 38 || v.t < 35.5, '#e6eef4');
  const lb = UI.case?.lab || {}; $('#labs').innerHTML = Object.entries(lb).map(([k, x]) => `<span class="lab"><b>${esc(k)}</b> ${esc(x)}</span>`).join('');
  const al = $('#alarm'); const msg = A ? 'NO PULSE' : map < 60 ? 'MAP LOW ' + map : v.spo2 < 88 ? 'SpO₂ LOW' : v.hr > 125 ? 'TACHYCARDIA' : '';
  al.className = msg ? 'on ' + (A || map < 60 || v.spo2 < 88 ? 'hi' : 'med') : ''; al.textContent = msg;
}

// ---------------- cases ----------------
export function loadCase(id, opts = {}) {
  const c = id ? caseById(id) : null; UI.caseId = c?.id || null; UI.case = c;
  C.clearLesions(); C.clearDevices(); C.resetOrgans(); C.setFx(c?.fx || []); S.jet = null; C.stopBolus();
  for (const [k, vals] of Object.entries(c?.org || {})) C.setOrgan(k, vals);
  for (const l of c?.les || []) C.addLesion(l);
  for (const d of c?.dev || []) C.addDevice(d, DEV[d]);
  S.sbp = !!c?.sbp; C.setAscites(c?.asc || 0); C.GU.uJaund.value = c?.jaund || 0;
  S.peri = c?.peri ?? 1; $$('#tools .btn').forEach(b => { if (b.textContent === 'Peristalsis') b.setAttribute('aria-pressed', !!S.peri); });
  UI.setVitals({...NORMAL, ...(c?.v || {})}, false);
  document.body.classList.toggle('case', !!c);
  $('#chip').textContent = c ? c.n : '';
  if (c) { goView(c.view || 'abd'); C.highlight(c.hl || [], c.keys || []); if (!opts.quiet) look(`<b>${esc(c.n)}:</b> ${esc(c.sum)} <span class="small">Tap any structure for details.</span>`); }
  else { C.highlight([], []); goView('abd'); $('#look').classList.remove('on'); }
  renderCase(); renderCaseList();
}
UI.loadCase = loadCase;
UI.txVisual = (k, p) => {
  const c = UI.case; if (!c) return; const tx = TX[k];
  const scopeFor = ['egd', 'egdtx', 'evl', 'ercp', 'ercpstent', 'egdremove'];
  if (scopeFor.includes(k)) { C.addDevice('scope', DEV.scope); setTimeout(() => C.removeDevice('scope'), 4000); }
  if (tx.dev) C.addDevice(tx.dev, DEV[tx.dev]);
  const keep = l => { S.lesions = S.lesions.filter(x => x !== l); };
  const relist = f => { const ls = S.lesions.filter(f); C.clearLesions(); ls.forEach(l => C.addLesion(l)); };
  if (['evl', 'egdtx', 'embolize', 'blakemore', 'tips', 'egd'].includes(k) && S.jet) S.jet.on = false;
  if (k === 'evl') relist(l => l.t !== 'varices');
  if (k === 'blakemore') C.addDevice('mtube', DEV.mtube);
  if (k === 'tips') { C.addDevice('tips', DEV.tips); C.setAscites((S.ascites || 0) * 0.5); }
  if (k === 'ltp') { C.addDevice('para', DEV.para); C.setAscites(Math.min(S.ascites || 0, 0.15)); }
  if (k === 'ercp') { relist(l => l.t !== 'cbdstone'); C.addDevice('ercpstent', DEV.ercpstent); }
  if (k === 'ercpstent') C.addDevice('ercpstent', DEV.ercpstent);
  if (k === 'chcy') C.addDevice('chcy', DEV.chcy);
  if (k === 'perc') C.addDevice(c.id === 'abscess' ? 'ldrain' : 'pdrain', c.id === 'abscess' ? DEV.ldrain : DEV.pdrain);
  if (k === 'lapchole') { relist(l => !(l.t === 'stones' && /gb/.test(l.at))); S.hidden.add('gb'); C.applyLayers(); }
  if (k === 'appy') { relist(l => l.key !== 'Inflamed appendix'); S.hidden.add('app'); C.applyLayers(); }
  if (['repair', 'detorsion', 'hernia', 'egdremove', 'lap'].includes(k)) relist(l => !['perf', 'tear', 'twist', 'hernia', 'mass'].includes(l.t) || (l.t === 'mass' && !/bolus|Button|gallstone/i.test(l.key)));
  if (k === 'lap' && c.id === 'gsileus') relist(l => l.key !== 'Gallstone in the ileum');
  if (['heparin', 'revasc'].includes(k)) relist(l => l.t !== 'clot' && l.t !== 'tvein');
  if (k === 'ngt' || k === 'rtube' || k === 'detorsion' || k === 'neostig' || k === 'colodecomp') S.fx.forEach(f => { if (f.type === 1) f.amt *= 0.6; });
  if (k === 'lactulose' || k === 'albumin' || k === 'terli') C.GU.uJaund.value *= 0.9;
  // inflammation, ischaemia, bleeding and dilation settle as the plan progresses
  C.setFx((c.fx || []).map(f => ({...f, amt:f.amt * (1 - 0.75 * p)})));
  for (const [ok, vals] of Object.entries(c.org || {})) { const v2 = {}; for (const [n, x] of Object.entries(vals)) v2[n] = n === 'uSc' ? 1 + (x - 1) * (1 - 0.3 * p) : ['uA', 'uB'].includes(n) ? x * (1 - 0.6 * p) : x; C.setOrgan(ok, v2); }
};
function renderCaseList() {
  const el = $('#caselist'); if (!el) return;
  el.innerHTML = GROUPS.map(g => { const cs = CASES.filter(c => c.g === g); return `<details class="grp"${cs.some(c => c.id === UI.caseId) ? ' open' : ''}><summary>${esc(g)} <span class="small">(${cs.length})</span></summary><div class="list">${cs.map(c => `<button class="btn" data-c="${c.id}" aria-pressed="${c.id === UI.caseId}">${esc(c.n)}<small>${esc(c.sum)}</small></button>`).join('')}</div></details>`; }).join('');
  el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { loadCase(b.dataset.c); $('#casebox').scrollIntoView({block:'start', behavior:'smooth'}); });
}
function renderCase() {
  const el = $('#casebox'), c = UI.case; if (!el) return;
  if (!c) { el.innerHTML = ''; return; }
  const ul = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  el.innerHTML = `<h2>${esc(c.n)}</h2><p>${esc(c.story)}</p>
    <div class="bar"><button class="btn sm" id="cView">🎯 Show the problem</button>${c.tx ? '<button class="btn sm go" id="cTreat">💊 Treat this patient</button>' : ''}<button class="btn sm" id="cNorm">Normal anatomy</button></div>
    <h3>Findings</h3>${ul(c.find)}<h3>Tests</h3>${ul(c.dx)}<h3>Management</h3>${ul(c.mgmt)}<div class="tid"><b>Pearl:</b> ${esc(c.pearl)}</div>
    ${c.img && IMG[c.img] ? `<figure class="cimg"><img src="${esc(IMG[c.img].src)}" alt="${esc(IMG[c.img].cap)}" loading="lazy"><figcaption>${esc(IMG[c.img].cap)} · <a href="${esc(IMG[c.img].page)}" target="_blank" rel="noopener">${esc(IMG[c.img].credit)}</a></figcaption></figure>` : ''}`;
  $('#cView').onclick = () => { goView(c.view || 'abd'); C.highlight(c.hl || [], c.keys || []); };
  $('#cNorm').onclick = () => loadCase(null);
  const t = $('#cTreat'); if (t) t.onclick = () => { selTab('treat'); document.dispatchEvent(new CustomEvent('treatcase', {detail:c.id})); };
}

// ---------------- explore ----------------
function renderExplore() {
  const el = $('#p-exp');
  const groups = {}; for (const [k, v] of Object.entries(INFO)) if (v.g !== 'Disease') (groups[v.g] ||= []).push(k);
  el.innerHTML = `<h2>Explore the digestive system</h2><p class="small">Tap anything on the model for an info card (drag it by its title bar, resize it from the corner). The card flies to the best view. Skin starts off; use the tools under the view for slices, see-through organs and liver segments.</p>
    <input type="search" id="xq" placeholder="🔍 Find a structure (e.g. ampulla, caudate, Treitz)" aria-label="Find a structure"><div id="xres" class="list"></div>
    <h3>Layers</h3><div id="layers"></div>
    <h3>All structures</h3>${Object.entries(groups).map(([g, ks]) => `<details class="grp"><summary>${esc(g)} <span class="small">(${ks.length})</span></summary><div class="list">${ks.map(k => `<button class="btn sm" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div></details>`).join('')}
    <h3>Colour key</h3><div class="legend"><span><i style="background:#b0201a"></i>Arteries</span><span><i style="background:#7d4a96"></i>Portal veins</span><span><i style="background:#3c4f9c"></i>Systemic veins</span><span><i style="background:#6fa23a"></i>Bile ducts</span><span><i style="background:#f2d27a"></i>Pancreatic and salivary ducts</span><span><i style="background:#ff9a60"></i>Sphincters</span></div>
    <p class="credit">3D organs: BodyParts3D (Database Center for Life Science, CC BY-SA 2.1 JP). Mouth glands, pharynx, bile ducts, portal and hepatic veins, gut artery branches, sphincters, omentum and ligaments are drawn to fit the real organs and are approximate. Teaching model, not for clinical decisions.</p>`;
  const lay = $('#layers');
  for (const l of C.LAYERS) { const d = document.createElement('label'); d.className = 'chk'; d.innerHTML = `<input type="checkbox" ${S.layer[l.id] ? 'checked' : ''}> ${esc(l.name)}`; d.querySelector('input').onchange = e => C.setLayer(l.id, e.target.checked); lay.appendChild(d); }
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => infoCard(b.dataset.k));
  const all = [...new Set([...Object.keys(INFO), ...S.regions])];
  $('#xq').oninput = e => { const q = e.target.value.trim().toLowerCase(); const r = $('#xres'); if (!q) { r.innerHTML = ''; return; }
    const hits = all.filter(k => (k + ' ' + (INFO[k]?.d || '') + ' ' + (INFO[k]?.g || '')).toLowerCase().includes(q)).slice(0, 14);
    r.innerHTML = hits.length ? hits.map(k => `<button class="btn sm" data-k="${esc(k)}">${esc(k)}${INFO[k]?.g ? `<small>${esc(INFO[k].g)}</small>` : ''}</button>`).join('') : '<p class="small">No match.</p>';
    r.querySelectorAll('[data-k]').forEach(b => b.onclick = () => infoCard(b.dataset.k)); };
}

// ---------------- exam: review and questions ----------------
function renderExam() {
  const el = $('#p-exam');
  el.innerHTML = `<h2>Exam</h2><div class="seg" id="exSeg"><button class="btn" data-m="rev" aria-pressed="true">Review</button><button class="btn" data-m="q" aria-pressed="false">Questions</button></div><div id="exRev"></div><div id="exQ" style="display:none"></div>`;
  $('#exRev').innerHTML = `<p class="small">Quick review of every condition in the simulator: the key findings, tests, management and a pearl. Tap "Open case" to see it on the model.</p>` +
    GROUPS.map(g => `<details class="grp"><summary>${esc(g)}</summary>${CASES.filter(c => c.g === g).map(c => `<div class="rev"><h4>${esc(c.n)}</h4><p class="small">${esc(c.sum)}</p><p><b>Look for:</b> ${esc(c.find.slice(0, 3).join('; '))}</p><p><b>Tests:</b> ${esc(c.dx.join('; '))}</p><p><b>Treat:</b> ${esc(c.mgmt.join('; '))}</p><div class="tid"><b>Pearl:</b> ${esc(c.pearl)}</div><button class="btn sm" data-c="${c.id}">Open case</button></div>`).join('')}</details>`).join('');
  $('#exRev').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { loadCase(b.dataset.c); selTab('cases'); });
  $$('#exSeg .btn').forEach(b => b.onclick = () => { $$('#exSeg .btn').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#exRev').style.display = b.dataset.m === 'rev' ? '' : 'none'; $('#exQ').style.display = b.dataset.m === 'q' ? '' : 'none'; });
  initQuiz($('#exQ'));
}
function renderImages() {
  const el = $('#p-img');
  el.innerHTML = `<h2>Real images</h2><p class="small">CT, MRI, ultrasound, X-ray, endoscopy and histology from open-access case reports (CC BY). Tap a picture to open its case or structure.</p>` +
    Object.entries(IMG).map(([k, im]) => { const c = CASES.find(x => x.img === k); const s = Object.entries(INFO).find(([, v]) => v.img === k)?.[0];
      return `<figure class="cimg"><img src="${esc(im.src)}" alt="${esc(im.cap)}" loading="lazy" data-c="${c?.id || ''}" data-k="${esc(s || '')}" style="cursor:pointer"><figcaption>${esc(im.cap)} · <a href="${esc(im.page)}" target="_blank" rel="noopener">${esc(im.credit)}</a>${c ? ` · case: ${esc(c.n)}` : ''}</figcaption></figure>`; }).join('');
  el.querySelectorAll('img').forEach(i => i.onclick = () => { if (i.dataset.c) { loadCase(i.dataset.c); selTab('cases'); } else if (i.dataset.k) infoCard(i.dataset.k); });
}

// ---------------- tabs, full view, boot ----------------
function selTab(id) { $$('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.p === id)); $$('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + id)); if (document.body.classList.contains('full')) document.body.classList.add('drawer'); }
$$('.tab').forEach(t => t.onclick = () => selTab(t.dataset.p));
$('#bbig').onclick = () => { const f = document.body.classList.toggle('full'); $('#bbig').setAttribute('aria-pressed', f); document.body.classList.remove('drawer'); setTimeout(() => goView(curView, true), 80); };
$('#bmenu').onclick = () => document.body.classList.add('drawer');
$('.dx').onclick = () => document.body.classList.remove('drawer');
function showErr(m) { const el = $('#err'); el.style.display = 'block'; el.textContent = 'Something went wrong while loading: ' + m; }
addEventListener('error', e => showErr(e.message)); addEventListener('unhandledrejection', e => showErr(e.reason?.message || e.reason));
async function boot() {
  C.init(stage);
  await C.load(p => { $('#lbar').style.width = Math.round(p * 100) + '%'; });
  $('#load').style.display = 'none';
  buildTools(); renderExplore(); renderCaseList(); renderExam(); renderImages(); initTreat(UI);
  C.on('frame', updLabels);
  const q = new URLSearchParams(location.search);
  if (q.get('case')) loadCase(q.get('case')); else { goView(q.get('view') || 'abd'); UI.setVitals(NORMAL); }
  if (q.get('tab')) selTab(q.get('tab'));
  if (q.get('info')) infoCard(q.get('info'));
  if (q.get('see')) { C.setSee(+q.get('see')); }
  window.__sim = {C, UI, loadCase, goView, infoCard};
}
boot().catch(e => showErr(e.message || e));
