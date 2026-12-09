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
export function openSteps(c, start = 0) {
  if (!D || !c) return;
  cur = c; steps = (TL[c.id] || auto(c)).map(norm); i = Math.max(0, Math.min(steps.length - 1, start));
  D.UI.paused = true; render();
}
export function closeSteps() { cur = null; if (D) D.UI.paused = false; document.getElementById('popS')?.classList.remove('on'); }
function chips(lab) {
  if (!lab) return '';
  return `<div class="tllabs">${Object.entries(lab).map(([k, v]) => { const r = RANGE[k]; const cls = r ? (v > r[1] ? 'hi' : v < r[0] ? 'lo' : '') : ''; return `<span class="${cls}">${esc(r ? r[2] : k)} ${esc(v)}${cls === 'hi' ? ' ↑' : cls === 'lo' ? ' ↓' : ''}</span>`; }).join('')}</div>`;
}
const GO_LABEL = {stop:'🚀 Travel there in the nephron', cell:'🔎 Cell close-up', demo:'▶ How the device works', drug:'💊 Watch the drug work', k:'🎯 Show it', lv:'👁 Open this view', case:'👁 Show the problem', dev:'📍 Show the device'};
function render() {
  const s = steps[i], c = cur, host = D.popup('popS', '⏭ ' + c.n);
  // push this moment's labs and vitals onto the monitor and lab strip
  if (s.lab) { for (const [k, v] of Object.entries(s.lab)) if (k in D.P || k in RANGE) D.P[k] = v; try { D.derive?.(); } catch (e) {} }
  const kind = s.go ? String(s.go).split(':')[0] : null;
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
  host.querySelector('[data-go]')?.addEventListener('click', () => go(s.go, true));
  host.querySelector('.dxdots').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { i = +b.dataset.i; render(); } };
  host.scrollTop = 0;
  if (s.go && !/^(demo|drug|cell):/.test(s.go)) go(s.go);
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
}
