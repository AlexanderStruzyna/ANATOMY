// Treat tab: pick a case and a level, then manage the patient while the body responds. Easy shows the next step and the
// patient does not worsen. Medium: no suggestions (Hint costs a little) and the patient slowly worsens until you act.
// Extreme: faster decline, surprise complications, harmful choices cost more. A search box finds any treatment.
import * as C from './core.js?v=978';
import {TX, TX_CATS, DEV} from './tx.js?v=1036';
import {CASES, caseById} from './cases.js?v=1036';
const {S} = C;
const $ = s => document.querySelector(s);
const h = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e[k] = v; else if (v != null) e.setAttribute(k, v); } if (html) e.innerHTML = html; return e; };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
const NORMAL = {hr:80, sbp:122, dbp:74, spo2:97, rr:16, t:37};
const LV = {easy:{n:'Easy', decay:0, harm:10, hintCost:0}, medium:{n:'Medium', decay:0.35, harm:16, hintCost:5}, extreme:{n:'Extreme', decay:0.7, harm:24, hintCost:8}};
const EVENTS = [
  {after:['rbc', 'mtp'], msg:'Ionized calcium 0.8 after several units of blood; the BP is sagging.', fix:['calcium'], vit:{sbp:84}},
  {after:['abx', 'ctx', 'carba'], msg:'New hives, wheeze and BP 78/40 after the antibiotic: anaphylaxis.', fix:['epi'], vit:{sbp:78, dbp:40, spo2:90}},
  {after:['fluids'], msg:'BP falling again: MAP 58 and urine output dropping.', fix:['fluids', 'norepi', 'rbc'], vit:{sbp:80, dbp:44}},
  {after:['evl', 'egdtx', 'egd'], msg:'Rebleeding: fresh hematemesis and HR 130.', fix:['rbc', 'egdtx', 'evl', 'embolize', 'tips'], vit:{hr:130, sbp:82}},
  {after:['ngt'], msg:'Vomiting around the NG tube: it is coiled in the mouth. Check the position.', fix:['xrtube', 'ngt'], vit:{spo2:92}},
  {after:['lactulose'], msg:'Sodium 126 and potassium 2.9 after many loose stools.', fix:['lyte'], vit:{hr:104}},
];
let G = null, timer = 0, host = null;
export function initTreat(UI) {
  host = $('#p-treat');
  document.addEventListener('treatcase', e => render(e.detail));
  document.addEventListener('treatgo', e => { render(e.detail); start(e.detail, host.querySelector('#tlvl [aria-pressed=true]')?.dataset.l || 'medium'); host.scrollTop = 0; });   // Jump to treat: start straight away
  render(null);
  function render(preset) {
    stop();
    host.innerHTML = `<details class="tkset" open><summary></summary><h2>Treat</h2><p class="small">Pick a patient and a level. Choose treatments in a sensible order while the patient and the 3D model respond. Easy shows the next step; Medium and Extreme have a Hint.</p>
      <select id="tcase" aria-label="Case">${CASES.filter(c => c.tx).map(c => `<option value="${c.id}">${esc(c.g)}: ${esc(c.n)}</option>`).join('')}</select>
      <div class="seg" id="tlvl">${Object.entries(LV).map(([k, v]) => `<button class="btn" data-l="${k}" aria-pressed="${k === 'medium'}">${v.n}</button>`).join('')}</div>
      <button class="btn go" id="tstart" style="width:100%">Start</button></details><div id="tgame"></div>`;
    if (preset) $('#tcase').value = preset; else if (UI.caseId && caseById(UI.caseId)?.tx) $('#tcase').value = UI.caseId;
    for (const b of host.querySelectorAll('#tlvl .btn')) b.onclick = () => host.querySelectorAll('#tlvl .btn').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#tstart').onclick = () => start($('#tcase').value, host.querySelector('#tlvl [aria-pressed=true]').dataset.l);
  }
  function start(id, lvl) {
    const c = caseById(id); UI.loadCase(id, {quiet:true});
    G = {c, lvl, L:LV[lvl], t:0, stab:lvl === 'easy' ? 60 : 50, done:new Set(), log:[], over:false, used:new Set(), harm:0, hints:0, ev:null, evDone:false, good:{...c.v, ...(c.g2 || NORMAL)}, q:''};
    const offer = new Set(c.tx.steps.flat()); for (const k of Object.keys(c.tx.harm || {})) if (TX[k]) offer.add(k);
    const pool = Object.keys(TX).filter(k => !offer.has(k)); for (let i = 0; i < 10 && pool.length; i++) offer.add(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    G.offer = offer; G.mk = new Map(); G.res = null; TK.setup(G.L.n);
    renderGame(); timer = setInterval(tick, 1000); tick(); TK.top(host);
  }
  function stop() { clearInterval(timer); timer = 0; }
  function progress() { return G.done.size / G.c.tx.steps.length; }
  function applyVitals() {
    const p = progress(), bad = clamp((50 - G.stab) / 50, 0, 1), v = {};
    for (const k of Object.keys(NORMAL)) v[k] = mix(G.c.v[k] ?? NORMAL[k], G.good[k] ?? NORMAL[k], p);
    if (G.ev) Object.assign(v, G.ev.vit);
    v.sbp -= bad * 30; v.dbp -= bad * 18; v.hr += bad * 25; v.spo2 -= bad * 6;
    if (G.stab <= 0) { v.sbp = 0; v.dbp = 0; v.hr = 0; }
    UI.setVitals(v, G.stab <= 0);
  }
  function tick() {
    if (!G || G.over) return;
    G.t++;
    G.stab = clamp(G.stab - G.L.decay * (1 - progress() * 0.8) - (G.ev ? G.L.decay * 1.5 : 0), 0, 100);
    if (G.lvl === 'extreme' && !G.evDone && !G.ev && G.t > 12 && Math.random() < 0.05) {
      const ok = EVENTS.filter(e => e.after.some(a => G.used.has(a)));
      if (ok.length) { G.ev = ok[Math.floor(Math.random() * ok.length)]; G.evDone = true; G.log.push({c:'bad', t:'⚠ ' + G.ev.msg}); renderGame(); }
    }
    if (G.stab <= 0) end(false);
    applyVitals(); renderStatus();
  }
  function choose(k) {
    if (!G || G.over) return; const c = G.c, tx = TX[k];
    G.used.add(k); const nm = window.TXFIT?.[c.id]?.[k]?.[0] || tx.n, say = (kind, why, tag) => { G.res = {k:kind, n:nm, w:why, tag}; if (!(kind === 'mid' && G.mk.get(k))) G.mk.set(k, kind); };
    if (G.ev && G.ev.fix.includes(k)) { G.log.push({c:'ok', t:`✓ ${tx.n}: complication treated.`}); say('ok', 'That fixed the complication.', 'Complication treated'); G.ev = null; G.stab = clamp(G.stab + 10, 0, 100); renderGame(); return; }
    const harm = c.tx.harm?.[k];
    if (harm) { G.harm++; G.stab = clamp(G.stab - G.L.harm, 0, 100); G.log.push({c:'bad', t:`✕ ${nm}: ${harm}`}); say('bad', harm); flash('bad'); if (G.stab <= 0) end(false); renderGame(); return; }
    const idx = c.tx.steps.findIndex((s, i) => !G.done.has(i) && s.includes(k));
    if (idx >= 0) {
      G.done.add(idx); G.stab = clamp(G.stab + 50 / c.tx.steps.length + 4, 0, 100);
      { const f = window.TXFIT?.[c.id]?.[k]; G.log.push({c:'ok', t:`✓ ${f ? f[0] : tx.n}: ${f ? f[1] : tx.why}`}); say('ok', f ? f[1] : tx.why); } flash('ok'); UI.txVisual(k, progress());
      if (G.done.size === c.tx.steps.length) end(true);
    } else if (c.tx.steps.some(s => s.includes(k))) { G.log.push({c:'mid', t:`• ${tx.n}: already done.`}); say('mid', 'This step is already done, so it adds nothing more now.', 'Already done'); }
    else { const pen = G.lvl === 'easy' ? 0 : 3; G.stab = clamp(G.stab - pen, 0, 100); G.log.push({c:'no', t:`✕ ${tx.n}: not what this patient needs now.${pen ? '' : ' (No penalty on Easy.)'}`}); say('no', 'It does not treat what is wrong with this patient now.' + (pen ? ` Stability −${pen}.` : ' No penalty on Easy.')); }
    applyVitals(); renderGame();
  }
  function flash(kind) { const st = $('#stage'); st.style.boxShadow = `inset 0 0 0 3px ${kind === 'ok' ? '#4fcf86' : '#ef5a46'}`; setTimeout(() => { st.style.boxShadow = ''; }, 500); }
  function nextStep() { return G.c.tx.steps.findIndex((s, i) => !G.done.has(i)); }
  function renderStatus() {
    const el = $('#tstat'); if (!el || !G) return;
    const col = G.stab > 60 ? '#4fcf86' : G.stab > 30 ? '#f2a33a' : '#ef5a46', v = UI.vitNow();
    el.innerHTML = `<div class="qmeta"><span>${esc(G.L.n)} · ${Math.floor(G.t / 60)}:${String(G.t % 60).padStart(2, '0')}</span><span>Steps ${G.done.size}/${G.c.tx.steps.length}</span></div>
      <div class="chbar"><i style="width:${G.stab}%;background:${col}"></i></div>
      <div class="small tkv1">HR ${Math.round(v.hr)} · BP ${Math.round(v.sbp)}/${Math.round(v.dbp)} · SpO₂ ${Math.round(v.spo2)}% · T ${v.t.toFixed(1)}</div>`;
  }
  function txButton(k) {
    const c = G.c, done = c.tx.steps.some((s, i) => G.done.has(i) && s.includes(k));
    const b = h('button', {class:'btn sm' + (done ? ' done' : '') + TK.mark(G.mk.get(k)) + (G.hl === k ? ' hint' : ''), title:TX[k].cat}, esc(TX[k].n)); b.onclick = () => choose(k); return b;
  }
  function renderButtons() {
    const tb = $('#tbtns'); if (!tb || !G) return; tb.innerHTML = '';
    if (G.over) { tb.innerHTML = debrief(); return; }
    const q = G.q.trim().toLowerCase();
    if (q) {   // search every treatment, not only the offered ones
      const hits = SMARTFIND.rank(q, Object.keys(TX), k => TX[k].cat + ' ' + k + ' ' + (TX[k].why || ''), k => TX[k].n);
      tb.appendChild(h('div', {class:'small', style:'margin-top:6px'}, hits.length ? `${hits.length} match${hits.length > 1 ? 'es' : ''} from all ${Object.keys(TX).length} treatments` : 'No treatment matches. Try a drug or procedure name.'));
      const row = h('div', {class:'tx'}); hits.forEach(k => row.appendChild(txButton(k))); tb.appendChild(row); return;
    }
    for (const cat of TX_CATS) {
      const ks = [...G.offer].filter(k => TX[k]?.cat === cat); if (!ks.length) continue;
      const d = h('details', {class:'grp', open:''}, `<summary>${esc(cat)} <span class="small">(${ks.length})</span></summary>`);
      const row = h('div', {class:'tx'}); ks.forEach(k => row.appendChild(txButton(k))); d.appendChild(row); tb.appendChild(d);
    }
  }
  function renderGame() {
    const g = $('#tgame'); if (!g || !G) return; const c = G.c, ns = nextStep();
    const focused = document.activeElement?.id === 'tq';
    g.innerHTML = `<h3>${esc(c.n)}</h3><p class="tkstory">${esc(c.story)}</p><div id="tstat"></div>${G.ev ? `<div class="note bad">⚠ ${esc(G.ev.msg)}</div>` : ''}
      ${G.res ? TK.res(G.res.k, esc(G.res.n), esc(G.res.w), '', G.res.tag != null ? {tag:G.res.tag} : {}) : ''}
      ${G.lvl === 'easy' && ns >= 0 && !G.over ? `<div class="tid"><b>Next:</b> ${c.tx.steps[ns].map(k => esc(window.TXFIT?.[c.id]?.[k]?.[0] || TX[k].n)).join(' or ')}. ${esc(window.TXFIT?.[c.id]?.[c.tx.steps[ns][0]]?.[1] || TX[c.tx.steps[ns][0]].why)}</div>` : ''}
      <h3>Treatments</h3><div class="bar" style="margin:0 0 6px">${G.lvl !== 'easy' && !G.over ? '<button class="btn sm" id="thint">💡 Hint</button>' : ''}<button class="btn sm" id="tquit">${G.over ? 'New game' : 'Give up'}</button></div>
      ${G.over ? '' : `<input type="search" id="tq" placeholder="Search all treatments (e.g. octreotide, ERCP, albumin)" aria-label="Search treatments" value="${esc(G.q)}">`}<div id="tbtns"></div>
      ${TK.log(G.log.slice().reverse().map(l => [l.c, esc(l.t)]))}`;
    renderStatus(); renderButtons();
    const tq = $('#tq'); if (tq) { tq.oninput = () => { G.q = tq.value; renderButtons(); }; if (focused) { tq.focus(); tq.setSelectionRange(tq.value.length, tq.value.length); } }
    const hb = $('#thint'); if (hb) hb.onclick = () => { const i = nextStep(); if (i < 0) return; G.hints++; G.stab = clamp(G.stab - G.L.hintCost, 0, 100); G.hl = c.tx.steps[i][0]; G.q = ''; G.log.push({c:'mid', t:`Next: ${TX[G.hl].n}. ${TX[G.hl].why}`}); G.res = {k:'info', n:'💡 Next: ' + TX[G.hl].n, w:TX[G.hl].why}; renderGame(); };
    $('#tquit').onclick = () => { if (G.over) { G = null; render(c.id); } else end(false, true); };
  }
  function end(win, quit) {
    G.over = true; G.win = win; stop();
    G.log.push({c:win ? 'ok' : 'bad', t:win ? `Stabilized in ${Math.floor(G.t / 60)}:${String(G.t % 60).padStart(2, '0')} with ${G.harm} harmful choice(s).` : quit ? 'Stopped.' : 'The patient deteriorated: stability reached zero.'}); if (!win || quit) G.res = {k:quit ? 'info' : 'bad', n:quit ? 'Stopped' : 'The patient deteriorated', w:quit ? 'The plan for this patient is below.' : 'Stability reached zero. The plan is below.', tag:''};
    applyVitals(); renderGame();
  }
  function debrief() {
    const c = G.c, score = Math.max(0, Math.round(G.stab - G.harm * 5 - G.hints * 3));
    return `<div class="note ${G.win ? 'ok' : 'bad'}"><b>${G.win ? 'Well done' : 'Debrief'}</b>${G.win ? ` · score ${score}` : ''}</div>
      <h3>The plan</h3><ol class="steps">${c.tx.steps.map((s, i) => `<li>${G.done.has(i) ? '✓' : '○'} <b>${s.map(k => esc(TX[k].n)).join(' or ')}</b>: ${esc(TX[s[0]].why)}</li>`).join('')}</ol>
      ${Object.keys(c.tx.harm || {}).length ? `<h3>Avoid</h3><ul>${Object.entries(c.tx.harm).map(([k, w]) => `<li><b>${esc(TX[k]?.n || k)}</b>: ${esc(w)}</li>`).join('')}</ul>` : ''}
      <div class="tid"><b>Pearl:</b> ${esc(c.pearl)}</div>`;
  }
}
