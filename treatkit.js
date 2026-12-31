/* treatkit.js: one tidy way to treat a patient in every simulator (Alex, 2026-12-30: "the treat button should jump to story and
   treatments and then vitals should be organized somewhere easily hidden", "big box in middle on txts saying if important or not
   should be more organized", "should be able to half 3d half treatment menu", "if treatment is done and not right red it out").
   Loaded as ../treatkit.js data-sim="<folder>" by every simulator.
   1. TK.res(kind, name, why, more, extra): the result of the last treatment, one short card that stays in the menu.
        ok = right, bad = harmful, no = not needed, mid = neutral (already given, not yet, hint), info
      TK.log(list): every choice so far, folded to one line. TK.mark(kind): the class of a treatment button after it was given.
      TK.setup(text) / TK.unset(): the patient and level pickers fold away once treating has started (<details class="tkset">).
   2. The bar under the menu's tabs: ◧ Half and half, ❤ Vitals.
   3. Vitals: one row right under the 3D view in every simulator, "❤ Vitals ▾", that folds and opens the monitor in place.
      The brain keeps its vitals in the case tab; the bar's button folds them there.
   4. The Treat tab opens the patient who is open in the case tab, story first, the same as 🎯 Jump to treat. */
(function () {
  'use strict';
  if (window.TK) return;
  const me = document.currentScript, SIM = (me && me.dataset.sim) || '', root = document.documentElement;
  const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
  const mem = {}, get = k => { if (k in mem) return mem[k]; try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) {} };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const ping = () => setTimeout(() => dispatchEvent(new Event('resize')), 30);

  const css = document.createElement('style'); css.id = 'tkcss';
  css.textContent = `
.tkok{border-color:#38b272!important;background:#0f2e20!important;color:#d3f7e2!important}
.tkbad{border-color:#e4574e!important;background:#421414!important;color:#ffc4be!important}
.tkok::before,.tkbad::before{display:inline-block;margin-right:.4em;font-weight:800;text-decoration:none!important}
.tkok::before{content:'✓';color:#6fe3a0}.tkbad::before{content:'✕';color:#ff7d73}
.tkbad{text-decoration:line-through;text-decoration-color:#e4574e;text-decoration-thickness:1.5px}
.tkmid{border-color:#7b93a3!important;background:#1a2832!important}
.tkr{position:sticky;top:0;z-index:4;margin:8px 0;padding:8px 34px 8px 11px;border:1px solid #3a5063;border-left:5px solid #7b93a3;border-radius:10px;background:#121f28;color:#e6eef4;font-size:14px;line-height:1.42;box-shadow:0 6px 14px rgba(0,0,0,.35);max-height:min(46vh,340px);overflow:auto;overscroll-behavior:contain}
.tkr.ok{border-color:#2c7d55;border-left-color:#4fcf86;background:#10261c}.tkr.bad,.tkr.no{border-color:#8f3a35;border-left-color:#ef5a46;background:#2b1413}
.tkr .h{display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 8px}.tkr .h b{font-size:14.5px}.tkr .tag{font-size:12.5px;font-weight:700;color:#a9bccb}.tkr.ok .tag{color:#6fe3a0}.tkr.bad .tag,.tkr.no .tag{color:#ff8d84}
.tkr p{margin:3px 0 0!important}.tkr .nums{color:#bfe6f3;font-size:13px}.tkr details{margin-top:4px}.tkr summary{cursor:pointer;color:#8fd0ff;font-size:13px;width:max-content;max-width:100%}
.tkr .x{all:unset;position:absolute;right:4px;top:4px;width:28px;height:28px;display:grid;place-items:center;cursor:pointer;color:#a9bccb;font-size:14px;border-radius:8px}.tkr .x:hover,.tkr .x:focus-visible{background:rgba(255,255,255,.1);color:#fff}
.tkr button.go{margin-top:6px}
details.tkset{margin:0 0 6px;border:1px solid var(--line,#24303c);border-radius:10px;padding:0 10px}details.tkset[open]{padding-bottom:10px}
details.tkset>summary{cursor:pointer;padding:7px 0;color:#a9bccb;font-size:13px}details.tkset:not(.run)>summary{display:none}details.tkset:not(.run){border:0;padding:0}
details.tklog{margin:12px 0 4px;border-top:1px solid var(--line,#24303c);padding-top:6px}details.tklog>summary{cursor:pointer;color:#a9bccb;font-size:13.5px;padding:3px 0}
.tkstory{margin:4px 0 8px!important;font-size:14.5px!important;line-height:1.48!important;color:#dfe8ef!important}
.tkv1{display:none}body.bcv-hide .tkv1{display:block}
.tkbar{display:flex;gap:6px;flex:none;margin:8px 12px 0}aside.panel>.tkbar{margin:8px 10px 0}
.tkbar button,.tkrow button{all:unset;box-sizing:border-box;cursor:pointer;font:600 13px/1.2 system-ui,-apple-system,sans-serif;color:#dfe8ef;background:#14232b;border:1px solid #2a4a58;border-radius:9px;padding:7px 10px;text-align:center}
.tkbar button{flex:1 1 0;min-width:0}.tkbar button:hover,.tkrow button:hover{border-color:#2bc4e0}.tkbar button:focus-visible,.tkrow button:focus-visible{outline:2px solid #2bc4e0}
.tkbar button[aria-pressed=true]{background:#14394a;border-color:#2bc4e0;color:#fff}
html.tktreat aside>:is(.sdock,.studyrow){display:none!important}
html.wdwalk.wdmenu .tkbar{display:none}
.tkrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;flex:none}.tkrow button{font-weight:500;padding:5px 10px}.tkrow .v{font-weight:700}.tkrow .sp{flex:1}
.tkrow #alarm{position:static!important;max-width:none;order:5;margin:0 0 0 auto!important}
html:not(.tkhalf) .tkrow .c{display:none}
body.bcv-hide .tkvit{display:none!important}
html.tkhalf:not(.wdon) .tkgrid{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}
html.tkhalf:not(.tkctl) .stagecol>.tkc{display:none!important}
body.bare .tkrow,body.bare .tkbar{display:none!important}
@media(max-width:960px){html.tkhalf:not(.wdon) .tkgrid,html.tkhalf .tkgrid{grid-template-columns:minmax(0,1fr)!important}
 html.tkhalf .tkcol{display:contents!important}html.tkhalf .tkstage{position:sticky!important;top:0!important;height:44vh!important;height:44dvh!important;min-height:0!important;flex:none!important;z-index:30}
 html.tkhalf .tkr{top:calc(44vh + 6px);top:calc(44dvh + 6px)}
 .tkbar button,.tkrow button{min-height:36px}}
@media(max-width:600px){.tkr{font-size:14px}}`;
  document.head.appendChild(css);

  // ---------------------------------------------------------------- 1. results
  const TAG = {ok: 'Right for this patient', bad: 'Harmful here', no: 'Not needed', mid: '', info: ''}, ICO = {ok: '✓ ', bad: '✕ ', no: '✕ ', mid: '', info: ''};
  let openMore = false;
  // two short sentences stay in view, the rest folds
  const cut = t => { t = String(t || '').trim(); if (t.length <= 190) return [t, '']; const m = t.slice(0, 230).match(/^[\s\S]{40,}?[.;!?](?=\s)(?:[\s\S]{0,90}?[.;!?](?=\s))?/); if (!m || /<[^>]*$/.test(m[0]) || (m[0].match(/<b>/g) || []).length !== (m[0].match(/<\/b>/g) || []).length) return [t, '']; return [m[0], t.slice(m[0].length).trim()]; };
  const res = (k, name, why, more, o = {}) => {
    const [a, b] = o.whole ? [why, ''] : cut(why), rest = [b && `<p>${b}</p>`, more].filter(Boolean).join('');
    return `<div class="tkr ${k}" role="status"><div class="h"><b>${ICO[k] || ''}${name}</b>${(o.tag ?? TAG[k]) ? `<span class="tag">${o.tag ?? TAG[k]}</span>` : ''}</div>${a ? `<p>${a}</p>` : ''}${o.nums ? `<p class="nums">${o.nums}</p>` : ''}${o.html || ''}${rest ? `<details${openMore ? ' open' : ''}><summary>More</summary>${rest}</details>` : ''}<button type="button" class="x" aria-label="Close this result">✕</button></div>`;
  };
  document.addEventListener('click', e => {
    const x = e.target.closest && e.target.closest('.tkr>.x'); if (x) { x.parentElement.remove(); return; }
    const s = e.target.closest && e.target.closest('.tkr summary'); if (s) openMore = !s.parentElement.open;
    const l = e.target.closest && e.target.closest('details.tklog>summary'); if (l) logOpen = !l.parentElement.open;
  });
  let logOpen = false;
  // list: [[kind, text], ...] newest first (kinds as in res, or the older ok / mid / bad)
  const log = (list, more) => { if (!list.length) return ''; const n = k => list.filter(x => k.includes(x[0])).length, r = n(['ok']), w = n(['bad', 'no']);
    return `<details class="tklog"${logOpen ? ' open' : ''}><summary>Your choices so far: ${[r ? r + ' right ✓' : '', w ? w + ' wrong ✕' : ''].filter(Boolean).join(', ') || list.length}</summary><ul class="chlog">${list.map(([k, t]) => `<li class="${k === 'no' ? 'bad' : k}">${t}</li>`).join('')}</ul>${more || ''}</details>`; };
  const mark = k => k === 'ok' ? ' tkok' : k === 'bad' || k === 'no' ? ' tkbad' : k === 'mid' ? ' tkmid' : '';
  // the pickers fold once a patient is being treated
  const setup = t => { for (const d of qa('details.tkset')) { d.classList.add('run'); d.open = false; const s = d.querySelector('summary'); if (s) s.textContent = '⚙ Change patient or level' + (t ? ' (' + t + ')' : ''); } sync(); };
  const unset = () => { for (const d of qa('details.tkset')) { d.classList.remove('run'); d.open = true; } sync(); };
  // the story has to be the first thing in the menu
  const top = pane => { if (!pane) return; const go = () => { for (let e = pane; e && e !== document.body; e = e.parentElement) { if (e.scrollTop) e.scrollTop = 0; if (e.tagName === 'ASIDE') break; }
      const a = pane.closest('aside'), st = q('#stage,.stage'); if (a && st && a.getBoundingClientRect().left < st.getBoundingClientRect().right - 60) { const y = pane.getBoundingClientRect().top - (root.classList.contains('tkhalf') ? st.getBoundingClientRect().height + 8 : 8); if (Math.abs(y) > 4) scrollBy(0, y); } };
    go(); const t0 = Date.now(); for (const ms of [120, 500, 1100]) setTimeout(() => { if (hands < t0) go(); }, ms); };
  let hands = 0; for (const ev of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(ev, () => { hands = Date.now(); }, {capture: true, passive: true});

  // ---------------------------------------------------------------- 3. vitals under the 3D view
  const VIT = {heart: '.stagecol>.mon', lungs: '#monrow', renal: '#monbox,#labs,.stagecol>.blrow', vascular: '#monbox', digestive: '#monbox', endocrine: '#monbox', reproductive: '#monbox', musculoskeletal: '#mon'}[SIM];
  const vKey = 'bc:' + SIM + ':vit';
  const vHid = () => document.body.classList.contains('bcv-hide');
  function vSet(z) { document.body.classList.toggle('bcv-hide', z === 'hide'); document.body.classList.toggle('bcv-big', z === 'big'); put(vKey, z); sync(); ping(); }
  let row = null, bar = null, ready = false;
  function vitals() {
    const col = q('.stagecol'), st = q('#stage'); if (!col || !st || st.parentElement !== col) return;
    if (!row) {
      row = document.createElement('div'); row.className = 'tkrow';
      row.innerHTML = (VIT ? '<button type="button" class="v"></button><button type="button" class="b"></button>' : '') + '<span class="sp"></span><button type="button" class="c"></button>';
      if (VIT) { row.querySelector('.v').onclick = () => vSet(vHid() ? 'norm' : 'hide'); row.querySelector('.b').onclick = () => { if (SIM === 'heart') { q('#mbig')?.click(); sync(); ping(); } else vSet(document.body.classList.contains('bcv-big') ? 'norm' : 'big'); }; }
      row.querySelector('.c').onclick = () => { root.classList.toggle('tkctl'); sync(); ping(); };
      const s2 = document.createElement('style');
      s2.textContent = `.stagecol>*{order:3}.stagecol>#stage{order:0}.stagecol>.tkrow{order:1}.stagecol>.tkvit{order:2}` + (VIT ? '' : '.stagecol>.tkrow{display:none}html.tkhalf .stagecol>.tkrow{display:flex}.stagecol>*:not(.tkrow){order:0}.stagecol>#stage~*:not(.tkrow){order:3}') +
        (VIT ? `body.bcv-big .tkvit.mon,body.bcv-big .tkvit .mon{--mh:min(36vh,300px);height:var(--mh)!important}body.bcv-big .tkvit b{font-size:clamp(18px,2.4vw,28px)!important}body.bcv-big .tkvit span{font-size:12px}` : '') +
        (SIM === 'heart' ? '.mon #mhide,.mon #mbig,.mon .mlab{display:none!important}' : '') + (SIM === 'renal' ? '#monbox .monx{display:none!important}' : '');
      document.head.appendChild(s2);
      if (SIM === 'heart' && document.body.classList.contains('mon-hide')) q('#mhide')?.click();
      if (VIT) { const z = get(vKey); if (z === 'hide' || z === 'big' && SIM !== 'heart') { document.body.classList.toggle('bcv-hide', z === 'hide'); document.body.classList.toggle('bcv-big', z === 'big'); } }
      st.after(row); ping();
    }
    if (VIT) for (const e of qa(VIT)) if (!e.classList.contains('tkvit')) e.classList.add('tkvit');
    if (SIM === 'musculoskeletal') { const on = mskMon(); if (row.dataset.on !== (on ? '1' : '0')) { row.dataset.on = on ? '1' : '0'; for (const c of ['.v', '.b']) row.querySelector(c).style.display = on ? '' : 'none'; row.style.display = on || root.classList.contains('tkhalf') ? '' : 'none'; ping(); } }
    if (SIM === 'renal') for (const b of qa('#tools .btn')) if (/❤ Vitals/.test(b.textContent)) { if (document.body.classList.contains('novit')) b.click(); b.remove(); }
    for (const e of col.children) if (e !== row && e.id !== 'stage' && !e.classList.contains('tkvit') && !/^(play|nar|narg)$/.test(e.id) && !/STYLE|SCRIPT/.test(e.tagName) && !e.classList.contains('tkc')) e.classList.add('tkc');
  }

  // ---------------------------------------------------------------- 2. the bar in the menu
  function grid() {
    if (q('.tkgrid')) return;
    for (const a of qa('aside')) { const p = a.parentElement; if (!p || getComputedStyle(p).display !== 'grid') continue; p.classList.add('tkgrid');
      const c = [...p.children].find(e => e !== a && !/STYLE|SCRIPT/.test(e.tagName) && getComputedStyle(e).position !== 'fixed'), s = c && c.querySelector('#stage,.stage'); if (c) c.classList.add('tkcol'); if (s) s.classList.add('tkstage'); return; }
  }
  function half(on) { root.classList.toggle('tkhalf', on); put('tk:half', on ? '1' : '0'); if (!on) root.classList.remove('tkctl'); if (row && SIM === 'musculoskeletal') row.dataset.on = 'x'; tick(); ping(); setTimeout(ping, 250); if (innerWidth <= 960) setTimeout(() => top(q('aside .pane.on')), 60); }
  const brainV = () => q('#clin .bcv-hid');
  // simulators that keep their monitor on the picture or in the case tab: [button that folds it, is it there, is it folded]
  const OWN = {'brain-sim': [brainV, () => !!brainV(), vHid], whole: [() => q('#mOff'), () => !!(q('#mon') && !q('#mon').hidden), () => q('#mon').classList.contains('off')],
    surgery: [() => q('#bVit'), () => !!q('#vit'), () => q('#bVit').getAttribute('aria-pressed') !== 'true']}[SIM];
  const mskMon = () => { const m = q('#mon'); return !!(m && m.textContent.trim() && !m.hidden && m.style.display !== 'none'); };
  const vThere = () => OWN ? OWN[1]() : SIM === 'musculoskeletal' ? mskMon() : !!VIT;
  function menuBar() {
    const tabs = q('aside .tabs'); if (!tabs) return;
    if (!bar) {
      bar = document.createElement('div'); bar.className = 'tkbar';
      bar.innerHTML = '<button type="button" class="hf" title="3D view on one half of the screen, this menu on the other half">◧ Half and half</button><button type="button" class="vt"></button>';
      bar.querySelector('.hf').onclick = () => half(!root.classList.contains('tkhalf'));
      bar.querySelector('.vt').onclick = () => { if (OWN) { const b = OWN[0](); if (b) b.click(); } else vSet(vHid() ? 'norm' : 'hide'); setTimeout(sync, 50); };
    }
    const d = q('aside .tddock,aside .sdock,aside .studyrow'), after = d && d.parentElement === tabs.parentElement ? d : tabs;
    if (after.nextElementSibling !== bar) after.after(bar);
  }
  const txt = (b, t) => { if (b && b.textContent !== t) b.textContent = t; };
  function sync() {
    const hid = vHid(), run = q('details.tkset.run'), tr = !!(run && run.getClientRects().length);
    root.classList.toggle('tktreat', tr);
    if (bar) { const h = bar.querySelector('.hf'), v = bar.querySelector('.vt'), on = root.classList.contains('tkhalf'); h.setAttribute('aria-pressed', on);
      const sv = vThere(); v.style.display = sv ? '' : 'none'; txt(v, (sv && OWN ? OWN[2]() : hid) ? '❤ Show vitals' : '❤ Hide vitals'); }
    if (row) { txt(row.querySelector('.v'), hid ? '❤ Vitals ▸' : '❤ Vitals ▾'); const b = row.querySelector('.b'), big = document.body.classList.contains(SIM === 'heart' ? 'mon-big' : 'bcv-big'); if (b) { txt(b, big ? '⤡ Smaller' : '⤢ Bigger'); b.style.visibility = hid ? 'hidden' : ''; } row.querySelector('.v')?.setAttribute('aria-expanded', !hid);
      txt(row.querySelector('.c'), root.classList.contains('tkctl') ? '☰ Hide view buttons' : '☰ View buttons'); }
  }

  // ---------------------------------------------------------------- 4. the Treat tab opens the patient on screen
  const jump = () => q('#p-cases .jumptx,#cTx,#cTreat,#goOm');
  const nameNow = () => { const j = jump(), p = j && j.closest('.pane'); const h = p && [...p.querySelectorAll('h2')].filter(x => x.compareDocumentPosition(j) & 4).pop(); return h ? h.textContent.trim() : ''; };
  let on = '';
  document.addEventListener('click', e => {
    if (!e.target.closest) return; const j = jump();
    if (j && j.contains(e.target)) { on = nameNow(); return; }
    const t = e.target.closest('.tab[data-p=chal],.tab[data-p=treat]');
    if (t && e.isTrusted && j && SIM !== 'surgery' && SIM !== 'blood') { const n = nameNow(); if (n && n !== on) setTimeout(() => j.isConnected && j.click(), 0); }
  });
  document.addEventListener('pointerdown', e => { if (root.classList.contains('tkhalf') && innerWidth > 960 && e.target.closest && e.target.closest('#pgrip,#asplit,.agrip')) half(false); }, true);

  function tick() { for (const f of [grid, menuBar, vitals, sync]) try { f(); } catch (e) { console.warn(e); } }
  window.TK = {res, log, mark, setup, unset, top, half, esc, sync, get vitalsHidden() { return vHid(); }};
  const start = () => { if (get('tk:half') === '1') root.classList.add('tkhalf'); tick(); setInterval(() => { if (!document.hidden) tick(); }, 600); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  addEventListener('click', () => setTimeout(sync, 40));
})();
