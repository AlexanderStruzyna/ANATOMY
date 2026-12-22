// patientvar.js: "👥 Change the patient". On selected cases the same diagnosis can be replayed in a different patient
// (pregnant, a child, very old, on a blood thinner, kidney failure...) and the box shows what that changes and why:
// tests, treatment, doses, what to avoid, targets, what else to think of.
// Data: <sim>/pvardata.js (window.PVAR_DATA = {caseId: {n, v: [{i: emoji, l: label, s: story, c: [[kind, text]], w: why}]}}),
// built by tools/pvar/build.js from tools/pvar/src/*.txt. Load after ddx.js:
//   <script src="pvardata.js?v=1" defer></script><script src="../patientvar.js?v=1" data-sim="heart" defer></script>
// It hooks window.CrossSim.open(caseId), like ddx.js, and sits just under the 🤔 differential box. Case buttons whose text is
// a case with variants get a small 👥 badge, so the cases can be found in the list.
(() => {
  if (window.PatientVar) return;
  const me = document.currentScript || [...document.scripts].find(s => /patientvar\.js/.test(s.src)) || {dataset: {}};
  const HERE = (me.dataset && me.dataset.sim) || (location.pathname.match(/\/([^/]+)\/(index\.html)?$/) || [])[1] || '';
  const PANEL = {'brain-sim': '#p-clin', musculoskeletal: '#pD'};
  const KIND = {test: ['🧪', 'Tests'], tx: ['💊', 'Treatment'], dose: ['⚖️', 'Doses'], avoid: ['⛔', 'Avoid'], target: ['🎯', 'Targets'], watch: ['👀', 'Watch for'], ddx: ['🤔', 'Also think of']};
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const SS = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } };
  const css = `.pvb{margin:0 0 10px;border:1px solid #3f5f7a;border-radius:10px;background:#101a24;font:13.5px/1.4 system-ui,-apple-system,sans-serif;color:#e4edf5}
.pvb .ph{padding:7px 10px 2px;font-weight:600;color:#8fd0ff;font-size:13.5px}.pvb .ph small{color:#9fb3c4;font-weight:400}
.pvb .pc{display:flex;flex-wrap:wrap;gap:5px;padding:5px 8px 8px}
.pvb .pc button{flex:0 1 auto;max-width:100%;text-align:left;background:#182634;border:1px solid #35506a;color:#e4edf5;border-radius:14px;font-size:13px;padding:4px 10px;cursor:pointer;overflow-wrap:anywhere;white-space:normal}
.pvb .pc button.on{background:#1f4d73;border-color:#6fb7ef;color:#fff;font-weight:600}
.pvb .pd{padding:0 10px 9px}
.pvb .ps{margin:0 0 6px;padding:6px 8px;border-radius:8px;background:#1a2a3a;border-left:3px solid #6fb7ef;color:#eaf3fb}
.pvb .pn{margin:0 0 4px;color:#9fb3c4;font-size:12.5px}
.pvb ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px}
.pvb li{border:1px solid #273c50;border-radius:8px;padding:5px 8px;background:#132130;overflow-wrap:anywhere}
.pvb li b{color:#bfe3ff;font-weight:600;margin-right:4px}.pvb li.avoid{border-color:#7a3b3b;background:#241616}.pvb li.avoid b{color:#ffb3a7}
.pvb .pw{margin-top:6px;padding:6px 8px;border-radius:8px;background:#151c26;border:1px solid #33506e;color:#d6e4f2}.pvb .pw b{color:#8cc4ff}
.pvb .pm{margin-top:7px;font-size:12.5px;color:#9fb3c4}.pvb .pm a{color:#8fd0ff;margin-right:8px;white-space:normal}
.pvbadge::after{content:' 👥';font-size:.9em}`;
  let box = null, mo = null, cur = null;
  const data = () => window.PVAR_DATA || {};
  function place() {
    if (!box) return;
    const panel = document.querySelector(PANEL[HERE] || '#p-cases'); if (!panel) return;
    if (window.__cxHome) { const home = window.__cxHome(panel); if (box.parentElement !== home) home.appendChild(box); }   // one row under the case name (ddx.js)
    else { const after = panel.querySelector(':scope > .ddxb') || panel.querySelector(':scope > .xsim') || panel.querySelector(':scope > .sdock');
      if (box.parentElement !== panel || (after ? box.previousElementSibling !== after : panel.firstElementChild !== box)) { if (after) after.after(box); else panel.prepend(box); } }
    if (!mo) { mo = new MutationObserver(() => { clearTimeout(place._t); place._t = setTimeout(place, 90); }); mo.observe(panel, {childList: true, subtree: true}); }
  }
  const caseUrl = id => HERE === 'musculoskeletal' ? `index.html#${encodeURIComponent(id)}` : `index.html?case=${encodeURIComponent(id)}`;
  function render(id) {
    const c = id != null && data()[String(id)];
    if (!c) { if (box) box.remove(); box = null; return; }
    if (!document.getElementById('pvcss')) { const st = document.createElement('style'); st.id = 'pvcss'; st.textContent = css; document.head.appendChild(st); }
    if (!box) { box = document.createElement('div'); box.className = 'pvb'; box.setAttribute('aria-label', 'Change the patient'); }
    const sel = +SS('pvar:' + HERE + ':' + id) || 0, v = sel > 0 && c.v[sel - 1];
    const others = Object.entries(data()).filter(([k]) => k !== String(id));
    box.innerHTML = `<div class="ph">👥 <span class="lg">Change the patient</span><span class="sh" hidden>Change patient</span> <small>same diagnosis, different person</small></div>` +
      `<div class="pc" role="group" aria-label="Choose the patient"><button type="button" data-k="0" class="${sel ? '' : 'on'}" aria-pressed="${!sel}">🧾 As written</button>` +
      c.v.map((x, i) => `<button type="button" data-k="${i + 1}" class="${sel === i + 1 ? 'on' : ''}" aria-pressed="${sel === i + 1}">${esc(x.i)} ${esc(x.l)}</button>`).join('') + '</div>' +
      '<div class="pd">' + (v ? `<div class="ps">${esc(v.s)}</div><div class="pn">What changes for this patient:</div><ul>` +
        v.c.map(([k, t]) => `<li class="${k}"><b>${KIND[k] ? KIND[k][0] + ' ' + KIND[k][1] + ':' : ''}</b>${esc(t)}</li>`).join('') + '</ul>' +
        (v.w ? `<div class="pw"><b>💡 Why:</b> ${esc(v.w)}</div>` : '')
        : `<div class="pn">The case below is the patient as written. Tap another patient to see how the same diagnosis is handled differently.</div>`) +
      (others.length ? `<div class="pm">Other cases you can change: ${others.map(([k, o]) => `<a href="${esc(caseUrl(k))}">${esc(o.n)}</a>`).join('')}</div>` : '') + '</div>';
    box.querySelectorAll('.pc button').forEach(b => { b.onclick = () => { const k = +b.dataset.k; SS('pvar:' + HERE + ':' + id, k ? String(k) : null); render(id); }; });
    place();
  }
  // 👥 badge on case buttons that have variants (matched by their visible name)
  function badge() {
    const names = new Set(Object.values(data()).map(c => c.n.trim().toLowerCase())); if (!names.size) return;
    document.querySelectorAll('button:not(.pvbadge), a:not(.pvbadge), li:not(.pvbadge)').forEach(el => {
      if (el.closest('.pvb, .xsim, .ddxb') || el.children.length > 2) return;
      const t = (el.textContent || '').trim().toLowerCase();
      if (t.length > 4 && names.has(t)) el.classList.add('pvbadge');
    });
  }
  let bt = null;
  const kick = () => { if (bt) return; bt = setTimeout(() => { bt = null; try { badge(); } catch (e) {} }, 700); };   // at most one scan per 0.7 s
  function start() {
    if (!document.getElementById('pvcss')) { const st = document.createElement('style'); st.id = 'pvcss'; st.textContent = css; document.head.appendChild(st); }
    kick(); new MutationObserver(kick).observe(document.body, {childList: true, subtree: true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  function hook() {
    const X = window.CrossSim; if (!X || X.__pvar) return !!X;
    const orig = X.open; X.open = function (id) { const r = orig.apply(this, arguments); cur = id; setTimeout(() => { try { render(id); } catch (e) { console.warn('[patientvar]', e); } }, 0); return r; };
    X.__pvar = 1; return true;
  }
  if (!hook()) { let n = 0; const t = setInterval(() => { if (hook() || ++n > 100) clearInterval(t); }, 100); }
  window.PatientVar = {open: id => { cur = id; render(id); }, current: () => cur, data};
})();
