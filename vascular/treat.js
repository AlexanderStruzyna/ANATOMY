// Treat tab: pick a case and a level, then manage the patient while the circulation responds.
// Easy: the next step is suggested and the patient does not get worse. Medium: no suggestions (Hint costs a little),
// the patient slowly worsens until you act. Extreme: faster decline, surprise complications, and harmful choices cost more.
import * as C from './core.js?v=1032';
import {TX, TX_CATS} from './tx.js?v=1185';
import {CASES, caseById} from './cases.js?v=1185';
import {DEV} from './devices.js?v=1185';
const fitN = (c, k) => window.VTXFIT?.[c.id]?.[k]?.[0] || TX[k].n, fitW = (c, k) => window.VTXFIT?.[c.id]?.[k]?.[1] || TX[k].why || '';   // txfit.js: this patient's own words
const {S} = C;
const $ = s => document.querySelector(s);
const h = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e[k] = v; else if (v != null) e.setAttribute(k, v); } if (html) e.innerHTML = html; return e; };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
const norm = x => String(x || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ');
const ALIAS = {pressor:'norepinephrine vasopressin epinephrine phenylephrine dopamine vasopressor', anticoag:'heparin argatroban bivalirudin enoxaparin warfarin apixaban rivaroxaban anticoagul',
  lytic:'alteplase tenecteplase tpa thromboly lysis', tpa:'alteplase thromboly lysis', blood:'transfus prbc plasma platelet cryo blood', fluid:'bolus crystalloid saline fluid',
  bp:'labetalol nicardipine clevidipine esmolol nitroprusside vasodil', surgery:'surg repair bypass embolect fasciotomy open', endo:'evar tevar stent endovasc angioplast',
  pain:'morphine fentanyl analges opioid', abx:'antibiot vancomycin cef piperacillin', reverse:'protamine reversal vitamin pcc idarucizumab andexanet'};
const NORMAL = {hr:80, sbp:120, dbp:72, spo2:97, rr:16, t:37, cvp:8, lac:1.2, uop:50};
const LV = {easy:{n:'Easy', decay:0, harm:10, hintCost:0}, medium:{n:'Medium', decay:0.35, harm:16, hintCost:5}, extreme:{n:'Extreme', decay:0.7, harm:24, hintCost:8}};
// surprise complications in Extreme: when = after which treatment, fix = treatments that solve it
const EVENTS = [
  {after:['embolect', 'bypass', 'cdt', 'fasciotomy'], msg:'Reperfusion: potassium 6.9 and peaked T waves after the limb was opened up.', fix:['calcium'], vit:{hr:46, sbp:92}},
  {after:['heparin', 'tpa', 'cdt', 'argatroban'], msg:'The access site is oozing and a groin hematoma is growing.', fix:['pressure', 'reverse'], vit:{hr:118, sbp:92}},
  {after:['blood'], msg:'Ionized calcium 0.8 after several units of blood; the BP is sagging.', fix:['calcium'], vit:{sbp:84}},
  {after:['abc', 'fluids', 'blood'], msg:'BP falling again: MAP 58.', fix:['fluids', 'blood', 'norepi'], vit:{sbp:80, dbp:44}, need:c => c.v.sbp < 100},
  {after:['tpa'], msg:'New headache and a drop in GCS after lysis.', fix:['ctHead'], vit:{sbp:190}},
  {after:['vasodil', 'esmolol'], msg:'Overshoot: BP 82/48 and the patient is dizzy.', fix:['fluidsmall', 'legs'], vit:{sbp:82, dbp:48}},
];
let G = null, timer = 0, host = null;

export function initTreat(UI) {
  host = $('#p-chal');
  document.addEventListener('treatcase', e => { render(e.detail); });
  document.addEventListener('treatgo', e => { render(e.detail); start(e.detail, host.querySelector('#tlvl [aria-pressed=true]')?.dataset.l || 'medium'); host.scrollTop = 0; });   // 🎯 Jump to treat: start straight away
  render(null);
  function render(preset) {
    stop();
    host.innerHTML = `<details class="tkset" open><summary></summary><h2>🎯 Treat</h2><p class="small">Pick a patient and a level. Choose treatments in a sensible order while the monitor and the body respond. Easy shows the next step; Medium and Extreme have a 💡 Hint button.</p>
      <select id="tcase" aria-label="Case">${CASES.filter(c => c.tx).map(c => `<option value="${c.id}">${esc(c.g)}: ${esc(c.n)}</option>`).join('')}</select>
      <div class="seg" id="tlvl">${Object.entries(LV).map(([k, v]) => `<button class="btn" data-l="${k}" aria-pressed="${k === 'medium'}">${v.n}</button>`).join('')}</div>
      <button class="btn go" id="tstart">Start</button></details><div id="tgame"></div>`;
    if (preset) $('#tcase').value = preset; else if (UI.caseId && caseById(UI.caseId)?.tx) $('#tcase').value = UI.caseId;
    for (const b of host.querySelectorAll('#tlvl .btn')) b.onclick = () => host.querySelectorAll('#tlvl .btn').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#tstart').onclick = () => start($('#tcase').value, host.querySelector('#tlvl [aria-pressed=true]').dataset.l);
  }
  function start(id, lvl) {
    const c = caseById(id); UI.loadCase(id, {quiet:true});
    G = {c, lvl, L:LV[lvl], t:0, stab:lvl === 'easy' ? 60 : 50, done:new Set(), log:[], over:false, used:new Set(), harm:0, hints:0, ev:null, evDone:false,
      good:{...c.v, ...(c.g2 || NORMAL)}};
    // which buttons to offer: every acceptable step, the harmful ones, and a few distractors
    const offer = new Set(c.tx.steps.flat()); for (const k of Object.keys(c.tx.harm || {})) if (TX[k]) offer.add(k);
    const pool = Object.keys(TX).filter(k => !offer.has(k)); for (let i = 0; i < 8 && pool.length; i++) offer.add(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    G.offer = offer; G.mk = new Map(); G.res = null; TK.setup(G.L.n);
    renderGame(); timer = setInterval(tick, 1000); tick(); TK.top(host);
  }
  function stop() { clearInterval(timer); timer = 0; }
  function progress() { return G.done.size / G.c.tx.steps.length; }
  function applyVitals() {
    const p = progress(), bad = clamp((50 - G.stab) / 50, 0, 1), v = {};
    for (const k of Object.keys(NORMAL)) v[k] = mix(G.c.v[k] ?? NORMAL[k], G.good[k], p);
    if (G.ev) Object.assign(v, G.ev.vit);
    // a falling stability score drags the patient down
    v.sbp -= bad * 30; v.dbp -= bad * 18; v.hr += bad * 25; v.spo2 -= bad * 6; v.lac += bad * 3; v.uop = Math.max(0, v.uop - bad * 25);
    if (G.stab <= 0) { v.sbp = 0; v.dbp = 0; S.arrest = true; }
    UI.vitNow = v;
  }
  function tick() {
    if (!G || G.over) return;
    G.t++;
    const untreated = G.L.decay * (1 - progress() * 0.8);
    G.stab = clamp(G.stab - untreated - (G.ev ? G.L.decay * 1.5 : 0), 0, 100);
    if (G.lvl === 'extreme' && !G.evDone && !G.ev && G.t > 12 && Math.random() < 0.05) {
      const ok = EVENTS.filter(e => e.after.some(a => G.used.has(a)) && (!e.need || e.need(G.c)));
      if (ok.length) { G.ev = ok[Math.floor(Math.random() * ok.length)]; G.evDone = true; G.log.push({c:'bad', t:'⚠ ' + G.ev.msg}); }
    }
    if (G.stab <= 0) end(false);
    applyVitals(); renderStatus();
  }
  function choose(k) {
    if (!G || G.over) return; const c = G.c, tx = TX[k];
    G.used.add(k); const nm = fitN(c, k), say = (kind, why, tag) => { G.res = {k:kind, n:nm, w:why, tag}; if (!(kind === 'mid' && G.mk.get(k))) G.mk.set(k, kind); };
    if (G.ev && G.ev.fix.includes(k)) { G.log.push({c:'ok', t:`✓ ${tx.n}: complication treated.`}); say('ok', 'That fixed the complication.', 'Complication treated'); G.ev = null; G.stab = clamp(G.stab + 10, 0, 100); renderGame(); return; }
    let harm = c.tx.harm?.[k];
    if (k === 'vasodil' && c.tx.harm?.vasodil_first && !G.done.has(c.tx.steps.findIndex(s => s.includes('esmolol')))) harm = c.tx.harm.vasodil_first;
    if (harm) { G.harm++; G.stab = clamp(G.stab - G.L.harm, 0, 100); G.log.push({c:'bad', t:`✕ ${nm}: ${harm}`}); say('bad', harm); flash('bad'); if (G.stab <= 0) end(false); renderGame(); return; }
    const idx = c.tx.steps.findIndex((s, i) => !G.done.has(i) && s.includes(k));
    if (idx >= 0) {
      G.done.add(idx); G.stab = clamp(G.stab + 50 / c.tx.steps.length + 4, 0, 100);
      G.log.push({c:'ok', t:`✓ ${nm}: ${fitW(c, k)}`}); say('ok', fitW(c, k)); flash('ok'); visual(k);
      if (G.done.size === c.tx.steps.length) end(true);
    } else if (c.tx.steps.some(s => s.includes(k))) { G.log.push({c:'mid', t:`• ${tx.n}: already done.`}); say('mid', 'This step is already done, so it adds nothing more now.', 'Already done'); }
    else { const pen = G.lvl === 'easy' ? 0 : 3; G.stab = clamp(G.stab - pen, 0, 100); G.log.push({c:'no', t:`✕ ${tx.n}: not what this patient needs now.${pen ? '' : ' (No penalty on Easy.)'}`}); say('no', 'It does not treat what is wrong with this patient now.' + (pen ? ` Stability −${pen}.` : ' No penalty on Easy.')); }
    applyVitals(); renderGame();
  }
  const clear = id => S.dev[id]?.traverse(o => { if (o.name === 'embolus') o.visible = false; });      // the clot is gone, the graft stays
  function visual(k) {
    const tx = TX[k], c = G.c;
    if (tx.dev) C.addDevice(tx.dev, DEV[tx.dev]);
    if (tx.cures) {
      const keepAneur = ['evar', 'tevar', 'coil'].includes(k);
      S.les = S.les.filter(l => !(tx.cures.includes(l.t) && !(keepAneur && l.t === 'aneur')));
      if (k === 'embolect' || k === 'mt' || k === 'cdt') S.les = S.les.filter(l => !(l.t === 'occl' || (l.t === 'clot' && k === 'cdt')));
      C.setLesions(S.les);
    }
    if (k === 'tpa') { for (let i = 0; i < 6; i++) C.LOBEF[i] = Math.max(C.LOBEF[i], 0.85); C.removeDevice('emboli'); S.les = S.les.filter(l => l.t !== 'occl' && l.t !== 'clot'); C.setLesions(S.les); }
    if (k === 'embolect' || k === 'cdt') { C.removeDevice('emboli'); clear('bypass'); }
    if (k === 'dpc') C.addDevice('dpc', {items:[{route:[['sfa_R', 0.05, 0.2]], entry:['sfa_R', 0.03, [0, -0.5, 1.6]], r:0.08, tip:1, mat:'devR'}]});
    if (k === 'reposition' && c.devx?.iabp) C.addDevice('iabp', DEV.iabp);
    if (k === 'pci') { C.CORF[1] = 0.9; C.recompute(); }
    if (k === 'airpos' || k === 'aspirate') C.removeDevice('air');
    if (k === 'band') C.removeDevice('varices');
    // the circulation recovers with progress
    const p = progress();
    if (S.global) { if (S.global.perf != null) S.global.perf = mix(c.glob?.perf ?? 1, 1, p); for (const key of ['vasodil', 'constrict', 'veinFlat', 'veinFull']) if (S.global[key] != null) S.global[key] = (c.glob[key]) * (1 - p); }
    for (const key of ['mottle', 'pale', 'flush']) S.shock[key] = (c.shock?.[key] || 0) * (1 - p);
    C.recompute();
  }
  function flash(kind) { const st = $('#stage'); st.style.boxShadow = `inset 0 0 0 3px ${kind === 'ok' ? '#4fcf86' : '#ef5a46'}`; setTimeout(() => { st.style.boxShadow = ''; }, 500); }
  function nextStep() { return G.c.tx.steps.findIndex((s, i) => !G.done.has(i)); }
  function renderStatus() {
    const el = $('#tstat'); if (!el || !G) return;
    const col = G.stab > 60 ? '#4fcf86' : G.stab > 30 ? '#f2a33a' : '#ef5a46', v = UI.vitNow || G.c.v;
    el.innerHTML = `<div class="qmeta"><span>${esc(G.L.n)} · ${Math.floor(G.t / 60)}:${String(G.t % 60).padStart(2, '0')}</span><span>Steps ${G.done.size}/${G.c.tx.steps.length}</span></div>
      <div class="chbar"><i style="width:${G.stab}%;background:${col}"></i></div>
      <div class="small tkv1">HR ${Math.round(v.hr)} · BP ${Math.round(v.sbp)}/${Math.round(v.dbp)} · SpO₂ ${Math.round(v.spo2)}% · lactate ${v.lac.toFixed(1)}</div>`;
  }
  function renderGame() {
    const g = $('#tgame'); if (!g || !G) return; const c = G.c;
    const ns = nextStep();
    g.innerHTML = `<h3>${esc(c.n)}</h3><p class="tkstory">${esc(c.story)}</p><div id="tstat"></div>${G.ev ? `<div class="note bad">⚠ ${esc(G.ev.msg)}</div>` : ''}
      ${G.res ? TK.res(G.res.k, esc(G.res.n), esc(G.res.w), '', G.res.tag != null ? {tag:G.res.tag} : {}) : ''}
      ${G.lvl === 'easy' && ns >= 0 && !G.over ? `<div class="tid"><b>Next:</b> ${c.tx.steps[ns].map(k => esc(fitN(c, k))).join(' or ')}. ${esc(fitW(c, c.tx.steps[ns][0]))}</div>` : ''}
      <h3>Treatments</h3><div class="bar" style="margin:0 0 6px">${G.lvl !== 'easy' && !G.over ? '<button class="btn sm" id="thint">💡 Hint</button>' : ''}<button class="btn sm" id="tquit">${G.over ? 'New game' : 'Give up'}</button></div>
      ${G.over ? '' : `<div class="tqbar"><input type="search" id="tq" placeholder="🔎 Search all treatments (e.g. heparin, pressor, fasciotomy)" aria-label="Search treatments" autocomplete="off" value="${esc(G.q || '')}"><span class="small" id="tqn"></span></div>`}<div id="tbtns"></div>
      ${TK.log(G.log.slice().reverse().map(l => [l.c, esc(l.t)]))}`;
    renderStatus();
    const tb = $('#tbtns');
    if (!G.over) { buildBtns(); const q = $('#tq'); q.oninput = () => { G.q = q.value; buildBtns(); }; if (G.qFocus) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } q.onfocus = () => { G.qFocus = true; }; q.onblur = () => { G.qFocus = false; }; }
    if (G.over) tb.innerHTML = debrief();
    const hb = $('#thint'); if (hb) hb.onclick = () => { const i = nextStep(); if (i < 0) return; G.hints++; G.stab = clamp(G.stab - G.L.hintCost, 0, 100); G.hl = c.tx.steps[i][0]; G.log.push({c:'mid', t:`💡 Next: ${TX[G.hl].n}. ${TX[G.hl].why}`}); G.res = {k:'info', n:'💡 Next: ' + TX[G.hl].n, w:TX[G.hl].why}; renderGame(); };
    $('#tquit').onclick = () => { if (G.over) { G = null; render(c.id); } else end(false, true); };
  }
  // the treatment buttons: the offered set, or with a search, every treatment whose name, class or reason matches
  function buildBtns() {
    const tb = $('#tbtns'), c = G.c; tb.innerHTML = '';
    const words = norm(G.q).split(' ').filter(Boolean).map(w => [w, ...(ALIAS[w] || '').split(' ').filter(Boolean)]);
    const match = k => { const t = norm(`${TX[k].n} ${TX[k].cat} ${TX[k].why || ''} ${k}`); return words.every(alts => alts.some(a => t.includes(a))); };
    const keys = words.length ? (window.SMARTFIND ? SMARTFIND.rank(G.q, Object.keys(TX), k => `${TX[k].cat} ${TX[k].why || ''} ${k}`, k => TX[k].n) : Object.keys(TX).filter(match)).sort((a, b) => G.offer.has(b) - G.offer.has(a)) : [...G.offer];
    let n = 0;
    for (const cat of TX_CATS) {
      const ks = keys.filter(k => TX[k]?.cat === cat); if (!ks.length) continue;
      tb.appendChild(h('div', {class:'small', style:'margin-top:6px'}, esc(cat)));
      const row = h('div', {class:'tx'});
      for (const k of ks) {
        const done = c.tx.steps.some((s, i) => G.done.has(i) && s.includes(k));
        const b = h('button', {class:'btn sm' + (done ? ' done' : '') + TK.mark(G.mk.get(k)) + (G.hl === k ? ' hint' : ''), title:TX[k].cat}, esc(TX[k].n)); b.onclick = () => { G.q = ''; choose(k); }; row.appendChild(b); n++;
      }
      tb.appendChild(row);
    }
    const qn = $('#tqn'); if (qn) qn.textContent = words.length ? `${n} found` : '';
    if (words.length && !n) tb.innerHTML = `<p class="small">No treatment matches "${esc(G.q)}". Try a drug class (pressor, anticoag, lytic) or a shorter word.</p>`;
  }
  function end(win, quit) {
    G.over = true; G.win = win; stop();
    G.log.push({c:win ? 'ok' : 'bad', t:win ? `Stabilized in ${Math.floor(G.t / 60)}:${String(G.t % 60).padStart(2, '0')} with ${G.harm} harmful choice(s).` : quit ? 'Stopped.' : 'The patient deteriorated: stability reached zero.'}); if (!win || quit) G.res = {k:quit ? 'info' : 'bad', n:quit ? 'Stopped' : 'The patient deteriorated', w:quit ? 'The plan for this patient is below.' : 'Stability reached zero. The plan is below.', tag:''};
    if (!win && !quit) { S.arrest = true; } else S.arrest = false;
    applyVitals(); renderGame();
  }
  function debrief() {
    const c = G.c; const score = Math.max(0, Math.round(G.stab - G.harm * 5 - G.hints * 3));
    return `<div class="note ${G.win ? 'ok' : 'bad'}"><b>${G.win ? 'Well done' : 'Debrief'}</b>${G.win ? ` · score ${score}` : ''}</div>
      <h3>The plan</h3><ol class="steps">${c.tx.steps.map((s, i) => `<li>${G.done.has(i) ? '✓' : '○'} <b>${s.map(k => esc(fitN(c, k))).join(' or ')}</b>: ${esc(fitW(c, s[0]))}</li>`).join('')}</ol>
      ${Object.keys(c.tx.harm || {}).length ? `<h3>Avoid</h3><ul>${Object.entries(c.tx.harm).map(([k, w]) => `<li><b>${esc(TX[k]?.n || k.replace(/_.*/, ''))}</b>: ${esc(w)}</li>`).join('')}</ul>` : ''}
      <div class="tid"><b>Pearl:</b> ${esc(c.pearl)}</div>`;
  }
}
