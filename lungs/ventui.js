// Ventilator console: a pop-up that looks and works like a bedside ventilator. Screen (waveforms or loops), mode keys,
// and rotary dials you turn by dragging (up/right = more), the mouse wheel, or the small − / + keys.
// Off the ventilator it shows the oxygen device in use with its own dials.
import {Sx, MODES, KNOBS, DEVICES, onVent, pbw} from './phys.js?v=931';
import {drawVent, VSCR} from './monitor.js?v=1032';

const h = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v); } if (html) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let pop = null, deps = null, dials = [], lastKey = '';

export function initVentConsole(p, d) {
  pop = p; deps = d;
  const css = h('style', {}, `
#popV{width:min(560px,calc(100vw - 16px));max-height:min(88vh,760px);left:auto;right:12px;top:70px;background:#1b2126;border-color:#56636d}
#popV .eb{padding:8px 10px 14px}
.vc-scr{position:relative;background:#03080b;border:6px solid #0d1114;border-radius:10px;box-shadow:inset 0 0 0 1px #2c3a44;height:clamp(150px,30vh,230px)}
.vc-scr.big{height:clamp(230px,58vh,620px)}
.vc-scr canvas{position:absolute;inset:0;width:100%;height:100%}
.vc-row{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 4px}
.vc-key{background:linear-gradient(#3a454e,#262e35);border:1px solid #59666f;border-radius:7px;color:#e6eef3;font-size:.82em;font-weight:600;padding:6px 9px;min-height:34px;cursor:pointer;box-shadow:0 2px 0 #11161a}
.vc-key[aria-pressed=true]{background:linear-gradient(#2bc4e0,#1a93a8);color:#04161c;border-color:#7fe3f4}
.vc-key.go{background:linear-gradient(#2f8f62,#1f6b48)}.vc-key.warn{background:linear-gradient(#a5532a,#7a3a1b)}
.vc-dials{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;margin-top:6px}
.vc-dial{background:#12171b;border:1px solid #2d363d;border-radius:10px;padding:5px 4px 6px;text-align:center;user-select:none}
.vc-dial svg{width:74px;height:74px;display:block;margin:0 auto;touch-action:none;cursor:grab}
.vc-dial .l{font-size:.7em;color:#9fc6d2;text-transform:uppercase;letter-spacing:.02em;line-height:1.15;min-height:2.3em;display:flex;align-items:center;justify-content:center}
.vc-dial .v{font-size:1.15em;font-weight:700;color:#eafcff;font-variant-numeric:tabular-nums;line-height:1.1}.vc-dial .v small{font-size:.6em;color:#8fa6b2;font-weight:500;margin-left:2px}
.vc-dial .s{font-size:.68em;color:#f0b35a;min-height:1em}
.vc-dial .pm{display:flex;gap:4px;justify-content:center;margin-top:2px}.vc-dial .pm button{background:#222b31;border:1px solid #3b4851;color:#dff;border-radius:6px;width:34px;height:28px;font-size:16px;cursor:pointer}
.vc-dial.chg{border-color:#f0b35a}
.vc-note{font-size:.78em;color:#8fa6b2;margin-top:6px;line-height:1.4}
@media (max-width:640px){#popV{left:6px;right:6px;width:auto;top:auto;bottom:6px;max-height:78vh}.vc-dials{grid-template-columns:repeat(3,minmax(0,1fr))}.vc-dial svg{width:62px;height:62px}}`);
  document.head.append(css);
  setInterval(() => { if (pop.el.classList.contains('on')) refresh(); }, 400);
  (function loop() { requestAnimationFrame(loop); if (pop.el.classList.contains('on') && !pop.el.classList.contains('min')) { const cv = pop.el.querySelector('canvas'); if (cv && !VSCR.frozen) drawVent(cv); } })();
}

export function openVentConsole() { lastKey = ''; refresh(); pop.open(onVent() ? '🎛 Ventilator' : '🎛 Oxygen and breathing support'); }

function key() { return onVent() ? 'v' + Sx.vent.mode : 'd' + Sx.dev; }
function refresh() {
  const k = key() + (VSCR.only || '');
  if (k !== lastKey) { lastKey = k; build(); }
  for (const d of dials) d.sync();
  const al = pop.el.querySelector('.vc-alarm'); if (al) { const a = Sx.alarms[0]; al.textContent = a ? '⚠ ' + (VSCR.plain ? plainAlarm(a.m) : a.m) : ''; al.style.display = a ? 'block' : 'none'; }
}

// the alarms in the words of a lesson
const PLAIN = [[/disconnect/, 'Low pressure: a hose has come off'], [/^High pressure limit/, 'High pressure: each breath is cut short'], [/^Leak/, 'Leak: less air comes back than goes in'], [/^Apnea/, 'No breaths of his own: the backup has taken over'], [/^EtCO2 lost/, 'No carbon dioxide comes back'], [/^Low exhaled/, 'Low volume: too little air comes back'], [/^Low minute/, 'Too little air in a minute'], [/^High minute/, 'Too much air in a minute'], [/^High respiratory rate/, 'High rate'], [/auto-PEEP/, 'Air is still flowing out when the next breath starts'], [/^SpO2 (\d+)%/, 'Low oxygen: $1% on the finger'], [/^Double/, 'Two breaths on top of each other']];
const plainAlarm = m => { for (const [re, t] of PLAIN) { const x = re.exec(m); if (x) return t.replace('$1', x[1] ?? ''); } return m; };

function build() {
  // VSCR.only: a lesson shows the screen with a few controls, named here (a dial by its short name, modes, insp, exp, o2, bag, abg)
  const b = pop.body, only = VSCR.only, has = k => !only || only.includes(k); b.innerHTML = ''; dials = [];
  const scr = h('div', {class:'vc-scr' + (only ? ' big' : '')}); scr.append(h('canvas')); b.append(scr);
  b.append(h('div', {class:'vc-alarm', style:'display:none;margin-top:6px;background:#5a1212;border:1px solid #e05a4a;border-radius:7px;padding:4px 8px;font-weight:700;font-size:.85em'}));
  const sk = h('div', {class:'vc-row'});
  sk.append(key2(VSCR.loops ? 'Waveforms' : 'Loops', () => { VSCR.loops = !VSCR.loops; lastKey = ''; refresh(); document.getElementById('vloops')?.setAttribute('aria-pressed', VSCR.loops); }),
    key2(VSCR.frozen ? 'Unfreeze' : 'Freeze', () => { VSCR.frozen = !VSCR.frozen; lastKey = ''; refresh(); }));
  if (onVent()) {
    const v = Sx.vent, w = pbw(Sx.pat.sex, Sx.pat.ht);
    const mr = h('div', {class:'vc-row'});
    for (const [m, M] of Object.entries(MODES)) { const k = key2(m, () => { v.mode = m; if (m === 'APRV') v.Phigh = Math.max(v.Phigh, v.PEEP + 15); deps.changed('mode'); refresh(); }); k.setAttribute('aria-pressed', v.mode === m); k.title = M.n; mr.append(k); }
    if (only && has('modes')) b.append(mr); else if (!only) b.append(mr, h('div', {class:'vc-note'}, `<b>${esc(MODES[v.mode].n)}.</b> ${esc(MODES[v.mode].d)}`));
    const g = h('div', {class:'vc-dials'});
    for (const kk of MODES[v.mode].k.filter(has)) { const K = KNOBS[kk]; g.append(dial(K.l, K.u, K.min, K.max, K.st, () => v[kk], x => v[kk] = x, kk === 'VT' ? () => (v.VT / w).toFixed(1) + (only ? ' mL per kg' : ' mL/kg PBW') : kk === 'FiO2' && v.FiO2 > 60 && !only ? () => 'wean when SpO2 allows' : null)); }
    b.append(g);
    const ar = h('div', {class:'vc-row'});
    ar.append(key2('⏸ Insp hold', () => deps.applyAction('inspHold')), key2('⏸ Exp hold', () => deps.applyAction('expHold')), key2('O2 100%', () => deps.applyAction('fio2max')),
      key2('Manual breath / bag', () => deps.applyAction('bvm')), key2('Draw ABG', deps.showABG, 'go'), key2('🧭 How to adjust', () => deps.openGuide(), 'go'), key2('💉 Drips', () => deps.openMeds()), key2('🧍 Patient', () => deps.openBehave(), 'go'));
    if (only) { [...ar.children].forEach((x, i) => { if (!only.includes(['insp', 'exp', 'o2', 'bag', 'abg'][i])) x.remove(); }); if (g.children.length) g.append(...ar.children); else if (ar.children.length) b.append(ar); return; }
    b.append(sk, ar, h('div', {class:'vc-note'}, `Drag a dial up or right to turn it up (or use the wheel, or − / +). PBW ${Math.round(w)} kg: 6 mL/kg = ${Math.round(w * 6)} mL. Plateau ≤ 30, driving pressure < 15. ${Sx.pat.sex === 'F' ? 'Female' : 'Male'}, ${Math.round(Sx.pat.ht)} cm: change height and sex in the Ventilator tab.`));
  } else if (!only) {
    const dr = h('div', {class:'vc-row'});
    for (const [k, D] of Object.entries(DEVICES)) { if (k === 'vent') continue; const b2 = key2(D.n, () => { if (Sx.intubated) return; Sx.dev = k; Sx.bagging = k === 'bvm'; deps.changed('device'); refresh(); }); b2.setAttribute('aria-pressed', Sx.dev === k); dr.append(b2); }
    b.append(dr);
    const D = DEVICES[Sx.dev];
    if (D.set) { const g = h('div', {class:'vc-dials'}); for (const [k, [mn, mx, st, u]] of Object.entries(D.set)) g.append(dial(k === 'L' ? 'Flow' : k === 'F' ? 'FiO2' : k, u, mn, mx, st, () => Sx.devSet[k], x => Sx.devSet[k] = x, k === 'IPAP' ? () => 'support ' + (Sx.devSet.IPAP - Sx.devSet.EPAP) + ' cmH2O' : null)); b.append(g); }
    const ar = h('div', {class:'vc-row'}); ar.append(key2('Intubate (RSI)…', () => { deps.applyAction('intubate'); lastKey = ''; refresh(); }, 'warn'), key2('Draw ABG', deps.showABG, 'go'), key2('🧭 How to adjust', () => deps.openGuide()));
    b.append(Sx.dev === 'niv' ? sk : '', ar, h('div', {class:'vc-note'}, 'The ventilator screen is on standby until the patient is intubated. BiPAP shows its mask waveforms.'));
  }
}
function key2(t, fn, cls = '') { const b = h('button', {class:'vc-key ' + cls}, esc(t)); b.onclick = fn; return b; }

function dial(label, unit, min, max, st, get, set, sub) {
  const el = h('div', {class:'vc-dial'});
  const fmt = x => st < 1 ? (+x).toFixed(st < 0.1 ? 2 : 1) : Math.round(x);
  const R = 30, A0 = -135, A1 = 135;
  const pt = (a, r) => { const t = (a - 90) * Math.PI / 180; return [40 + r * Math.cos(t), 40 + r * Math.sin(t)]; };
  const arc = (a, b, r) => { const [x0, y0] = pt(a, r), [x1, y1] = pt(b, r); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  let ticks = ''; for (let i = 0; i <= 10; i++) { const a = A0 + (A1 - A0) * i / 10, [x0, y0] = pt(a, 35), [x1, y1] = pt(a, i % 5 ? 33 : 31); ticks += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"/>`; }
  let knurl = ''; for (let i = 0; i < 24; i++) { const a = i * 15, [x0, y0] = pt(a, 22), [x1, y1] = pt(a, 25); knurl += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"/>`; }
  const gid = 'g' + Math.random().toString(36).slice(2, 8);
  el.innerHTML = `<div class="l">${esc(label)}</div>
<svg viewBox="0 0 80 80" role="slider" tabindex="0" aria-label="${esc(label)}" aria-valuemin="${min}" aria-valuemax="${max}">
<defs><radialGradient id="${gid}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#6d7a84"/><stop offset=".55" stop-color="#3b454d"/><stop offset="1" stop-color="#1c2227"/></radialGradient></defs>
<path d="${arc(A0, A1, R + 4)}" stroke="#2a343b" stroke-width="4" fill="none" stroke-linecap="round"/>
<path class="trk" stroke="#2bc4e0" stroke-width="4" fill="none" stroke-linecap="round"/>
<g stroke="#6f8894" stroke-width="1.2">${ticks}</g>
<circle cx="40" cy="40" r="26" fill="#0d1114"/><circle cx="40" cy="41.5" r="25" fill="#000" opacity=".35"/>
<g class="knob"><circle cx="40" cy="40" r="25" fill="url(#${gid})" stroke="#11161a"/><g stroke="#232a30" stroke-width="1.4">${knurl}</g>
<circle cx="40" cy="40" r="17" fill="#2e373e"/><line x1="40" y1="40" x2="40" y2="19" stroke="#f3f7fa" stroke-width="3" stroke-linecap="round"/></g></svg>
<div class="v"></div><div class="s"></div><div class="pm"><button aria-label="Lower ${esc(label)}">−</button><button aria-label="Raise ${esc(label)}">+</button></div>`;
  const svg = el.querySelector('svg'), knob = el.querySelector('.knob'), trk = el.querySelector('.trk'), vEl = el.querySelector('.v'), sEl = el.querySelector('.s');
  let shown = null;
  const sync = () => { const v = +get(); if (v === shown) return; shown = v; const f = clamp((v - min) / (max - min), 0, 1), a = A0 + (A1 - A0) * f;
    knob.setAttribute('transform', `rotate(${a.toFixed(1)} 40 40)`); trk.setAttribute('d', f > 0.003 ? arc(A0, a, R + 4) : ''); vEl.innerHTML = fmt(v) + `<small>${esc(unit)}</small>`; sEl.textContent = sub ? sub() : ''; svg.setAttribute('aria-valuenow', v); };
  const put = x => { const v = clamp(Math.round(clamp(x, min, max) / st) * st, min, max); const r = Math.round(v * 100) / 100; if (r === +get()) return; set(r); sync(); el.classList.add('chg'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('chg'), 700); deps.changed(label); };
  let drag = null;
  svg.addEventListener('pointerdown', e => { e.preventDefault(); svg.setPointerCapture(e.pointerId); drag = {x:e.clientX, y:e.clientY, v:+get()}; svg.style.cursor = 'grabbing'; });
  svg.addEventListener('pointermove', e => { if (!drag) return; const n = Math.round(((e.clientX - drag.x) - (e.clientY - drag.y)) / 7); put(drag.v + n * st); });
  const end = () => { drag = null; svg.style.cursor = ''; };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  svg.addEventListener('wheel', e => { e.preventDefault(); put(+get() + (e.deltaY < 0 ? st : -st)); }, {passive:false});
  svg.addEventListener('keydown', e => { if (['ArrowUp', 'ArrowRight'].includes(e.key)) { put(+get() + st); e.preventDefault(); } if (['ArrowDown', 'ArrowLeft'].includes(e.key)) { put(+get() - st); e.preventDefault(); } });
  const [dn, up] = el.querySelectorAll('.pm button'); let rep = null;
  for (const [btn, s] of [[dn, -1], [up, 1]]) { btn.onpointerdown = e => { e.preventDefault(); put(+get() + s * st); rep = setInterval(() => put(+get() + s * st), 170); }; btn.onpointerup = btn.onpointerleave = () => clearInterval(rep); }
  dials.push({sync}); sync();
  return el;
}
