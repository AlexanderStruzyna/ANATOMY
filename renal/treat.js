// Treat tab: pick a patient and a level, then manage them while the physiology runs. Every treatment is searchable.
// Easy: the next right step glows and the patient does not deteriorate. Medium: no glow (💡 Hint costs a little) and
// the patient slowly worsens. Extreme: faster time, faster decline, surprise complications, bigger penalties.
import * as C from './core.js?v=995';
import {TX, TX_CATS} from './tx.js?v=1185';
import {CASES, GROUPS, caseById} from './cases.js?v=1185';
import {P, step, EKG} from './phys.js?v=1185';
import {setNephState} from './nephron.js?v=995';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const LV = {easy:{n:'Easy', decay:0, harm:10, hint:0, rate:4}, medium:{n:'Medium', decay:0.35, harm:16, hint:5, rate:6}, extreme:{n:'Extreme', decay:0.7, harm:24, hint:8, rate:9}};
// Extreme-mode complications: when one of `after` has been given; fixed by any of `fix`
const EVENTS = [
  {after:['insdex', 'insulinInf'], msg:'Glucose 48 an hour after insulin: sweaty and confused.', fix:['d5w', 'lr', 'ns'], fx:P => { P.glu = 48; }, why:'Insulin with too little dextrose, especially in kidney failure (insulin is cleared by the kidney): give dextrose.'},
  {after:['lr', 'ns', 'bolusSmall'], need:c => (c.p?.vol ?? 0) >= 0 || c.id === 'atn', msg:'SpO₂ 86% and crackles to the mid-zones after the fluid.', fix:['furo', 'crrt', 'hd'], fx:P => { P.tbw += 2; }, why:'Fluid overload: diurese if the kidneys respond, otherwise ultrafiltrate.'},
  {after:['foley'], need:c => c.p?.obstrSite === 'bladder', msg:'Urine output now 350 mL/h after the catheter: post-obstructive diuresis.', fix:['lr', 'ns', 'bmp'], fx:P => { P.frac = 0.08; }, why:'Replace about half to three-quarters of the urine output and check electrolytes every 6-12 h.'},
  {after:['hts'], msg:'Na up 11 mEq/L in 6 hours: too fast.', fix:['desmo', 'd5w'], fx:P => { P.nae += 11 * P.tbw; }, why:'Over-correction risks osmotic demyelination: re-lower with desmopressin and D5W.'},
  {after:['crrt'], msg:'The CRRT filter clotted: TMP alarm, circuit lost.', fix:['crrt'], fx:P => { P.dial = null; }, why:'Check anticoagulation (citrate), filtration fraction under 20-25%, access position, and use pre-dilution.'},
  {after:['abx'], need:c => c.p?.sepsis, msg:'MAP 58 despite 30 mL/kg fluid.', fix:['norepi'], fx:P => { P.sepsis += 0.5; }, why:'Septic shock: start a vasopressor (norepinephrine) to MAP 65.'},
];
let G = null, timer = 0, host;
export function initTreat(UI) {
  host = $('#p-chal');
  document.addEventListener('treatcase', e => render(e.detail));
  document.addEventListener('treatgo', e => { render(e.detail); start(e.detail, host.querySelector('#tlvl [aria-pressed=true]')?.dataset.l || 'medium'); host.scrollTop = 0; });   // 🎯 Jump to treat: start straight away
  render(null);
  function render(preset) {
    stop();
    const cs = CASES.filter(c => c.tx);
    host.innerHTML = `<details class="tkset" open><summary></summary><h2>🎯 Treat</h2><p class="small">Pick a patient and a level, then choose treatments in a sensible order while the labs, EKG, urine and kidney respond. Easy lights up the next step; Medium and Extreme have a 💡 Hint.</p>
      <input type="search" id="tcs" placeholder="Search patients" aria-label="Search patients">
      <select id="tcase" aria-label="Patient">${GROUPS.map(g => `<optgroup label="${esc(g)}">${cs.filter(c => c.g === g).map(c => `<option value="${c.id}">${esc(c.n)}</option>`).join('')}</optgroup>`).join('')}</select>
      <div class="seg" id="tlvl">${Object.entries(LV).map(([k, v]) => `<button class="btn" data-l="${k}" aria-pressed="${k === 'medium'}">${v.n}</button>`).join('')}</div>
      <button class="btn go" id="tstart">Start</button></details><div id="tgame"></div>`;
    if (preset) $('#tcase').value = preset; else if (UI.caseId && caseById(UI.caseId)?.tx) $('#tcase').value = UI.caseId;
    $('#tcs').oninput = e => { const q = e.target.value.toLowerCase(); const hit = q.trim() ? SMARTFIND.rank(q, cs, c => c.sum + ' ' + c.g, c => c.n)[0] : null; if (hit) $('#tcase').value = hit.id; for (const o of $('#tcase').options) o.hidden = q && !SMARTFIND.test(q, caseById(o.value).n + ' ' + caseById(o.value).sum); };
    host.querySelectorAll('#tlvl .btn').forEach(b => b.onclick = () => host.querySelectorAll('#tlvl .btn').forEach(x => x.setAttribute('aria-pressed', x === b)));
    $('#tstart').onclick = () => start($('#tcase').value, host.querySelector('#tlvl [aria-pressed=true]').dataset.l);
    if (preset) start(preset, 'medium');
  }
  function start(id, lvl) {
    const c = caseById(id); UI.loadCase(id, {quiet:true}); UI.rate = LV[lvl].rate; UI.running = true;
    G = {c, lvl, L:LV[lvl], stab:lvl === 'easy' ? 60 : 50, done:new Array(c.tx.steps.length).fill(false), used:new Map(), log:[], harm:0, hints:0, over:false, ev:null, evDone:false, t0:P.t, q:'', cat:'', res:null}; TK.setup(G.L.n);
    renderGame(); timer = setInterval(tick, 1000); TK.top(host);
  }
  function stop() { clearInterval(timer); timer = 0; }
  const nextIdx = () => G.done.findIndex(d => !d);
  function renderGame() {
    const g = $('#tgame'); const c = G.c;
    g.innerHTML = `<h3>${esc(c.n)}</h3><p class="tkstory">${esc(c.story)}</p>
      <div class="chbar" title="Stability"><i id="tstab"></i></div><div class="small" id="tstat"></div><div class="small tkv1" id="tvit"></div><div id="tres"></div>
      <h3>Treatments</h3><div class="txsearch"><input type="search" id="tq" placeholder="Search treatments and tests (e.g. calcium, dialysis, catheter)" aria-label="Search treatments">${G.lvl !== 'easy' ? '<button class="btn sm" id="thint">💡 Hint</button>' : ''}</div>
      <div class="chips" id="tcat"><button class="btn" data-c="" aria-pressed="true">All</button>${TX_CATS.map(k => `<button class="btn" data-c="${esc(k)}" aria-pressed="false">${esc(k)}</button>`).join('')}</div>
      <div id="tend"></div><div class="txl" id="tlist"></div><div id="tlog"></div>`;
    $('#tq').oninput = e => { G.q = e.target.value.toLowerCase(); list(); };
    $('#tcat').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; G.cat = b.dataset.c; $('#tcat').querySelectorAll('.btn').forEach(x => x.setAttribute('aria-pressed', x === b)); list(); };
    $('#thint')?.addEventListener('click', hint);
    list(); tick(true);
  }
  function list(target) {
    const el = target || $('#tlist'); if (!el) return;
    const ni = nextIdx(), nextSet = ni >= 0 ? new Set(G.c.tx.steps[ni]) : new Set();
    const items = Object.entries(TX).filter(([k, t]) => (!G.cat || t.cat === G.cat) && (!G.q || SMARTFIND.test(G.q, t.n + ' ' + t.why + ' ' + t.cat)));
    el.innerHTML = items.map(([k, t]) => {
      const u = G.used.get(k); const cls = u ? TK.mark(u === 'harm' ? 'bad' : u) : (G.lvl === 'easy' || G.showHint) && nextSet.has(k) ? 'hint' : '';
      return `<button class="btn ${cls}" data-t="${k}">${esc(t.n)}<small>${esc(t.cat)}</small></button>`;
    }).join('') || '<p class="small">No treatment matches.</p>';
    el.onclick = e => { const b = e.target.closest('[data-t]'); if (b) give(b.dataset.t); };
  }
  function give(k) {
    if (!G || G.over) return; const t = TX[k], c = G.c, say = (kind, why, tag, more) => { G.res = TK.res(kind, esc(window.TXFIT?.[c.id]?.[k]?.[0] || t.n), esc(why), more, tag ? {tag} : {}); };
    t.fx?.(P, c); if (t.dev) { C.setDevices([...new Set([...(C.S.devs || []), t.dev])]); }
    const si = c.tx.steps.findIndex((s, i) => !G.done[i] && s.includes(k));
    let res;
    if (c.tx.harm?.[k]) { G.stab -= G.L.harm; G.harm++; res = ['bad', `✕ ${t.n}: ${c.tx.harm[k]}`]; G.used.set(k, 'harm'); say('bad', c.tx.harm[k]); }
    else if (si >= 0) {
      const ni = nextIdx(); G.done[si] = true; G.stab = Math.min(100, G.stab + 14); G.used.set(k, 'ok');
      res = ['ok', `✓ ${t.n}${si > ni && G.lvl !== 'easy' ? ' (good, though something more urgent was still waiting)' : ''}. ${window.TXFIT?.[c.id]?.[k]?.[1] || t.why}`];
      say('ok', (si > ni && G.lvl !== 'easy' ? 'Good, though something more urgent was still waiting. ' : '') + (window.TXFIT?.[c.id]?.[k]?.[1] || t.why));
      if (si > ni && G.lvl !== 'easy') G.stab -= 4;
    }
    else if (G.ev && G.ev.fix.includes(k)) { res = ['ok', `✓ ${t.n} fixed it. ${G.ev.why}`]; G.used.set(k, 'ok'); say('ok', G.ev.why, 'Complication treated'); G.ev = null; G.stab = Math.min(100, G.stab + 8); }
    else if (G.used.get(k) === 'ok') { res = ['mid', `${t.n} again: already done.`]; say('mid', 'This is already done, so it adds nothing more now.', 'Already done'); }
    else { res = ['no', `✕ ${t.n}: not what this patient needs right now. ${t.why}`]; G.stab -= 3; G.used.set(k, 'no'); say('no', 'This patient does not need it right now. Stability −3.', null, `<p>What it is for: ${esc(t.why)}</p>`); }
    G.log.unshift(res); G.showHint = false;
    // pictures follow the treatment
    if (G.done.every(Boolean)) { setNephState({...(c.neph || {}), gfr:1, atn:false, gn:false, ain:false, myo:false, rbc:false}); }
    if (G.lvl === 'extreme' && !G.evDone) { const ev = EVENTS.find(e => e.after.includes(k) && (!e.need || e.need(c))); if (ev && Math.random() < 0.7) { G.evDone = true; G.ev = ev; ev.fx(P); G.log.unshift(['bad', '⚠ ' + ev.msg]); } }
    refresh();
  }
  function hint() { if (!G || G.over) return; G.hints++; G.stab -= G.L.hint; G.showHint = true; const ni = nextIdx(); if (ni >= 0) { const nx = G.c.tx.steps[ni]; G.log.unshift(['mid', '💡 Next: ' + nx.map(k => TX[k].n).join(' or ')]); G.res = TK.res('info', '💡 Next: ' + esc(nx.map(k => TX[k].n).join(' or ')), esc(TX[nx[0]].why)); } refresh(); }
  function refresh() {
    list(); const r = $('#tres'), l = $('#tlog'); if (r) r.innerHTML = G.res || ''; if (l) l.innerHTML = TK.log(G.log.map(([c, m]) => [c, esc(m)]));
    tick(true);
  }
  function tick(noDecay) {
    if (!G || G.over) return;
    if (!noDecay) {
      let d = G.L.decay; if (G.ev) d += 0.8;
      const st = EKG.state(); if (st === 'sine' || st === 'wide') d += 2.5; if (P.map < 55) d += 1.5; if (P.ph < 7.0) d += 1; if (P.na < 115 || P.na > 165) d += 0.6; if (P.spo2 < 85) d += 1.2; if (P.glu < 55) d += 1.5;
      G.stab = clamp(G.stab - d, 0, 100);
    }
    const s = $('#tstab'); if (s) { s.style.width = G.stab + '%'; s.style.background = G.stab > 60 ? 'var(--ok)' : G.stab > 30 ? 'var(--warn)' : 'var(--bad)'; }
    const n = G.done.filter(Boolean).length;
    const txt = `Steps ${n}/${G.done.length} · stability ${Math.round(G.stab)} · ${Math.floor((P.t - G.t0) / 60)}h ${Math.round((P.t - G.t0) % 60)}m simulated`;
    if ($('#tstat')) $('#tstat').textContent = txt;
    const tv = $('#tvit'); if (tv) tv.textContent = `HR ${Math.round(P.hr ?? 0)} · BP ${Math.round(P.sbp ?? 0)}/${Math.round(P.dbp ?? 0)} · SpO₂ ${Math.round(P.spo2)}% · K ${(+P.k).toFixed(1)}`;
    if (G.stab <= 0 || (P.k >= 9.5 && P.membrane <= 0)) end(false);
    else if (G.done.every(Boolean) && !G.ev) end(true);
  }
  function end(win) {
    G.over = true; stop(); const c = G.c;
    if (!win) P.arrest = true;
    const score = Math.max(0, Math.round(G.stab - G.harm * 5 - G.hints * 2));
    const steps = c.tx.steps.map((s, i) => `<li class="${G.done[i] ? 'ok' : 'bad'}">${G.done[i] ? '✓' : '✗'} ${s.map(k => esc(TX[k].n)).join(' or ')}<br><span class="small">${esc(TX[s[0]].why)}</span></li>`).join('');
    const harms = Object.entries(c.tx.harm || {}).map(([k, w]) => `<li class="${G.used.get(k) === 'harm' ? 'bad' : ''}"><b>${esc(TX[k]?.n || k)}</b>: ${esc(w)}</li>`).join('');
    const html = `<div class="note ${win ? 'ok' : 'bad'}" style="margin-top:8px"><b>${win ? 'Patient stabilized' : P.k >= 9.5 ? 'Cardiac arrest from hyperkalemia' : 'The patient deteriorated'}</b>${win ? ` · score ${score}` : ''}</div>
      <h3>The plan</h3><ul class="chlog">${steps}</ul>${harms ? `<h3>Avoid</h3><ul class="chlog">${harms}</ul>` : ''}<div class="tid"><b>Pearl:</b> ${esc(c.pearl)}</div>
      <button class="btn go" id="tagain">Play again</button>`;
    $('#tend').innerHTML = html; $('#tagain').onclick = () => start(c.id, G.lvl);
    G.res = null; $('#tres').innerHTML = ''; $('#tend').scrollIntoView({behavior:'smooth', block:'nearest'});
  }
}
