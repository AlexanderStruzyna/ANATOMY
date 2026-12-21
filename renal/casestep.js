// ⏭ What happens next: step through a case over time. Each step has a time (Hour 0, Day 2...), what is happening,
// what it causes next, the labs and vitals at that point (pushed onto the monitor and lab strip while the live clock is
// paused), and where to look (a nephron stop, a structure, a cell close-up, a device demo or a drug in action).
// Timelines live in tl1.js / tl2.js / tl3.js keyed by case id; a case without one gets a timeline built from its own
// story, findings, tests and management.
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
export const TL = {};
export const addTL = o => Object.assign(TL, o);
const RANGE = {na:[135, 145, 'Na'], k:[3.5, 5.0, 'K'], cl:[98, 107, 'Cl'], hco3:[22, 28, 'HCO₃'], bun:[7, 20, 'BUN'], cr:[0.6, 1.2, 'Creat'], glu:[70, 140, 'Gluc'], ca:[8.5, 10.5, 'Ca'], phos:[2.5, 4.5, 'Phos'], mg:[1.7, 2.4, 'Mg'],
  alb:[3.5, 5, 'Alb'], hgb:[12, 17.5, 'Hgb'], lac:[0, 2, 'Lactate'], ph:[7.35, 7.45, 'pH'], pco2:[35, 45, 'PaCO₂'], ck:[0, 300, 'CK'], wbc:[4, 11, 'WBC'], osm:[275, 295, 'Osm'], uo:[30, 900, 'Urine mL/h'],
  hr:[60, 100, 'HR'], sbp:[100, 140, 'SBP'], dbp:[60, 90, 'DBP'], rr:[12, 20, 'RR'], spo2:[94, 100, 'SpO₂'], temp:[36, 37.9, 'Temp'], cvp:[2, 10, 'CVP']};
let D = null, cur = null, i = 0, steps = [];
export function initSteps(deps) { D = deps; }
// build a timeline from the case's own text when it has none of its own
function auto(c) {
  const s = [{at:'Presentation', t:c.n, x:c.story, go:'case'}];
  (c.find || []).forEach((f, j) => s.push({at:j ? 'What is happening' : 'Findings', t:f.split(/[:(]/)[0].slice(0, 70), x:f, go:j === 0 ? 'case' : null}));
  if (c.dx?.length) s.push({at:'Tests', t:'What confirms it', x:c.dx.join(' • ')});
  if (c.mgmt?.length) s.push({at:'Management', t:'What to do', x:c.mgmt.join(' • ')});
  if (c.pearl) s.push({at:'Pearl', t:'Take-home point', x:c.pearl});
  return s;
}
const norm = a => Array.isArray(a) ? {at:a[0], t:a[1], x:a[2], y:a[3], go:a[4], lab:a[5]} : a;
// Every step shows something on the model (2026-12-21): a step written without "where to look" gets one from its own
// words (a nephron stop, a structure, a cell close-up or a device), and a step is never left on the same view as the
// one before, so pressing Next always moves the model.
const STOP_KW = [['md', /macula densa|tubuloglomerular/i], ['aff', /afferent|renin|juxtaglomerular|\bjg\b/i],
  ['glom', /glomerul|filtrat|\bgfr\b|podocyt|crescent|proteinuria|albuminuria|nephrotic|nephritic|hematuria|basement membrane|mesang/i], ['bc', /bowman/i],
  ['pct', /proximal|fanconi|sglt|glycosuria|glucose in the urine|bicarbonate wast|acetazolamide|myoglobin|tubular necrosis|\batn\b|muddy|casts? (block|clog)|tubular (cell|injur)|brush border/i],
  ['hairpin', /loop of henle|countercurrent|medullary (gradient|interstiti)|thin limb/i], ['md', /thick ascending|furosemide|bumetanide|torsemide|loop diuretic|nkcc|bartter/i],
  ['dct', /thiazide|chlorthalidone|distal convoluted|gitelman|\bncc\b/i], ['ccd', /aldosterone|enac|amiloride|spironolactone|eplerenone|principal cell|potassium secretion|hyperkal|hypokal|liddle|mineralocorticoid/i],
  ['imcd', /\badh\b|vasopressin|aquaporin|concentrat|dilute|siadh|diabetes insipidus|desmopressin|tolvaptan|free water|osmolal/i], ['omcd', /acid secretion|intercalated|distal rta|ammonium|type 1 rta/i], ['bell', /papill/i],
  ['art', /arteriol|perfusion|blood flow to the kidney|renal blood flow|vasoconstrict/i]];
const KEY_KW = [['b_wall', /bladder|cystitis|retention|detrusor|post-void|irrigation/i], ['ureter', /ureter|stone|colic|calcul|obstruct/i], ['k_cal', /calyx|calyc|renal pelvis|hydroneph|pyelo/i],
  ['b_tz', /prostat|\bbph\b/i], ['renalA', /renal artery|renovascular|fibromuscular/i], ['renalV', /renal vein/i], ['adrenal', /adrenal/i], ['urethra', /urethra/i], ['aorta', /aorta|aneurysm/i],
  ['k_cortex', /cortex|cortical|scar|kidney size|small kidney|cyst/i], ['k_im', /medulla|pyramid/i]];
const CELL_KW = [['tal', /thick ascending|nkcc|loop diuretic|furosemide/i], ['pc', /principal cell|enac|aldosterone|potassium secretion/i], ['aic', /intercalated|acid secretion|rta/i], ['jga', /renin|juxtaglomerular/i], ['glom', /podocyt|filtration barrier/i], ['pct', /proximal|sglt|brush border/i]];
function infer(s, c, prev, i) {
  const t = [s.t, s.x, s.y].join(' '), tried = [];
  for (const [id, re] of STOP_KW) if (re.test(t)) tried.push('stop:' + id);
  for (const [k, re] of KEY_KW) if (re.test(t)) tried.push('k:' + k);
  if (/dialys|crrt|hemodialysis|ultrafiltr/i.test(t)) tried.push('demo:hd');
  for (const [k, re] of CELL_KW) if (re.test(t)) tried.push('cell:' + k);
  // nothing in the words: walk between the case view, the kidney and the nephron so the model still moves
  const cycle = ['case', 'lv:kidney', c.focus ? 'stop:' + c.focus : 'lv:nephron', 'lv:body'];
  for (let j = 0; j < cycle.length; j++) tried.push(cycle[(i + j) % cycle.length]);
  return tried.find(g => g !== prev) || 'case';
}
const POPS = {cell:'popC', demo:'popX', drug:'popD'};

export function openSteps(c, start = 0) {
  if (!D || !c) return;
  cur = c; steps = (TL[c.id] || auto(c)).map(norm); i = Math.max(0, Math.min(steps.length - 1, start));
  // the view each step moves to, worked out once so Back and Next always show the same thing
  let pg = null; steps.forEach((st, j) => { st.goEff = st.go && st.go !== pg ? st.go : infer(st, c, pg, j); pg = st.goEff; });
  D.UI.paused = true; render();
}
export function closeSteps() { for (const id of Object.values(POPS)) document.getElementById(id)?.classList.remove('on'); cur = null; if (D) D.UI.paused = false; document.getElementById('popS')?.classList.remove('on'); }
function chips(lab) {
  if (!lab) return '';
  return `<div class="tllabs">${Object.entries(lab).map(([k, v]) => { const r = RANGE[k]; const cls = r ? (v > r[1] ? 'hi' : v < r[0] ? 'lo' : '') : ''; return `<span class="${cls}">${esc(r ? r[2] : k)} ${esc(v)}${cls === 'hi' ? ' ↑' : cls === 'lo' ? ' ↓' : ''}</span>`; }).join('')}</div>`;
}
const GO_LABEL = {stop:'🚀 Travel there in the nephron', cell:'🔎 Cell close-up', demo:'▶ How the device works', drug:'💊 Watch the drug work', k:'🎯 Show it', lv:'👁 Open this view', case:'👁 Show the problem', dev:'📍 Show the device'};
function render() {
  const s = steps[i], c = cur, host = D.popup('popS', '⏭ ' + c.n);
  // push this moment's labs and vitals onto the monitor and lab strip
  if (s.lab) { for (const [k, v] of Object.entries(s.lab)) if (k in D.P || k in RANGE) D.P[k] = v; try { D.derive?.(); } catch (e) {} }
  const g = s.goEff || s.go, kind = g ? String(g).split(':')[0] : null;
  host.innerHTML = `<div class="dxdots">${steps.map((_, j) => `<button class="dxd${j === i ? ' on' : ''}${j < i ? ' done' : ''}" data-i="${j}" aria-label="Step ${j + 1}"></button>`).join('')}</div>
    <div class="tlat">${esc(s.at || `Step ${i + 1}`)}</div><h3 style="margin:2px 0 4px">${esc(s.t)}</h3><p>${esc(s.x)}</p>
    ${s.y ? `<div class="tlcause"><b>This causes →</b> ${esc(s.y)}</div>` : ''}${chips(s.lab)}
    ${kind ? `<div class="bar" style="margin:4px 0"><button class="btn sm" data-go>${GO_LABEL[kind] || 'Show'}</button></div>` : ''}
    <div class="tlbar tlnav"><button class="btn sm" data-n="prev" ${i ? '' : 'disabled'}>◀ Back</button><span class="small">${i + 1} / ${steps.length}</span>
      ${i < steps.length - 1 ? '<button class="btn sm go" data-n="next">Next: what happens ▶</button>' : '<button class="btn sm go" data-n="treat">🎯 Now treat this patient</button><button class="btn sm" data-n="live">⏱ Back to live time</button>'}</div>`;
  host.querySelector('[data-n=prev]')?.addEventListener('click', () => { i--; render(); });
  host.querySelector('[data-n=next]')?.addEventListener('click', () => { i++; render(); });
  host.querySelector('[data-n=treat]')?.addEventListener('click', () => { closeSteps(); D.treat(c); });
  host.querySelector('[data-n=live]')?.addEventListener('click', () => closeSteps());
  host.querySelector('[data-go]')?.addEventListener('click', () => go(g, true));
  host.querySelector('.dxdots').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { i = +b.dataset.i; render(); } };
  host.scrollTop = 0;
  // close the animated close-ups the last step opened, then move the model and play this step's one
  for (const [k, id] of Object.entries(POPS)) if (k !== kind) document.getElementById(id)?.classList.remove('on');
  if (g) go(g);
}
function go(g, user) {
  if (!g) return; const [k, v] = String(g).split(':');
  try {
    if (k === 'case') D.showCase(cur);
    else if (k === 'stop') D.goStop(v);
    else if (k === 'k') D.focusKey(v);
    else if (k === 'lv') D.setLevel(v);
    else if (k === 'cell') D.openCell(v);
    else if (k === 'demo') D.showDemo(v);
    else if (k === 'drug') D.drug(v);
    else if (k === 'dev') D.showDev(v);
  } catch (e) { console.warn('timeline step', g, e); }
  if (POPS[k]) requestAnimationFrame(() => clear(POPS[k]));
}
// keep a close-up the timeline opened from covering the timeline box (and its Next button)
function clear(id) {
  const a = document.getElementById('popS'), b = document.getElementById(id); if (!a || !b || !b.classList.contains('on')) return;
  b.style.zIndex = Math.max(+b.style.zIndex || 0, 1) ; a.style.zIndex = (+b.style.zIndex || 44) + 1;
  const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  if (ra.right <= rb.left || rb.right <= ra.left || ra.bottom <= rb.top || rb.bottom <= ra.top) return;
  if (innerWidth <= 640) { Object.assign(b.style, {top:'8px', bottom:'auto', maxHeight:Math.max(160, ra.top - 16) + 'px'}); return; }
  const w = rb.width, room = innerWidth - ra.right - 16;
  if (room >= Math.min(w, 300)) Object.assign(b.style, {left:ra.right + 8 + 'px', right:'auto', width:Math.min(w, room) + 'px', top:ra.top + 'px'});
  else Object.assign(b.style, {top:Math.min(innerHeight - 200, ra.bottom + 8) + 'px'});
}
