// ddx.js: "🤔 What else could it be?" Every case gets a differential: the diagnoses to rule out, how to tell each one
// apart, and what clinches the working diagnosis. Exam-style reasoning depends on ruling things out.
// Data: <sim>/ddxdata.js (window.DDX_DATA = {E: {key: {t, dx: [[name, clue, cantMiss?]], k, p}}, C: {caseId: key}}),
// built by tools/ddx/build.js from tools/ddx/src/*.txt. Load after crosslink.js:
//   <script src="ddxdata.js?v=206" defer></script><script src="../ddx.js?v=206" data-sim="heart" defer></script>
// It hooks window.CrossSim.open(caseId), which every simulator already calls when a case loads, and puts the box in the
// same clinical tab, just under the 🔗 links. It starts folded (one line) so the case story stays in view; once opened it
// stays open (localStorage ddx:fold). 🙈 Quiz me hides the clues until each one is tapped.
(() => {
  if (window.DDXBox) return;
  const me = document.currentScript || [...document.scripts].find(s => /\bddx\.js/.test(s.src)) || {dataset: {}};
  const HERE = (me.dataset && me.dataset.sim) || (location.pathname.match(/\/([^/]+)\/(index\.html)?$/) || [])[1] || '';
  const PANEL = {'brain-sim': '#p-clin', musculoskeletal: '#pD'};
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const css = `.ddxb{margin:0 0 10px;border:1px solid #6a5a2e;border-radius:10px;background:#1b1810;font:13.5px/1.4 system-ui,-apple-system,sans-serif;color:#eee8da}
.ddxb .dh{display:flex;align-items:center;gap:6px;padding:7px 8px 7px 10px;cursor:pointer;user-select:none}
.ddxb .dh b{flex:1;font-size:13.5px;color:#f3c969;overflow-wrap:anywhere}.ddxb .dh b small{color:#b9ad92;font-weight:400}
.ddxb .dh button{flex:none;background:#2a2416;border:1px solid #6a5a2e;color:#eee8da;border-radius:12px;font-size:12.5px;padding:3px 8px;cursor:pointer}
.ddxb .dh .fx{background:none;border:0;font-size:14px;color:#b9ad92;padding:2px 5px}
.ddxb .db{padding:0 10px 8px}.ddxb.fold .db{display:none}
.ddxb .dq{margin:0 0 6px;color:#cfc4ab;font-size:13px}
.ddxb ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:5px}
.ddxb li{border:1px solid #3d3522;border-radius:8px;padding:6px 8px;background:#221e14}
.ddxb li>b{display:block;color:#fff3d6;font-size:13.5px;overflow-wrap:anywhere}.ddxb li>b i{font-style:normal;font-size:11.5px;color:#ffb3a7;border:1px solid #8a3d33;border-radius:8px;padding:0 5px;margin-left:6px;white-space:nowrap}
.ddxb li>span{display:block;color:#dcd3bf;margin-top:2px;overflow-wrap:anywhere}
.ddxb.quiz li{cursor:pointer}.ddxb.quiz li:not(.show)>span{color:transparent;background:#2f2919;border-radius:5px;user-select:none}
.ddxb.quiz li:not(.show)>span::before{content:'Tap: how would you tell it apart?';color:#9d927a;font-style:italic;position:absolute}
.ddxb.quiz li>span{position:relative}
.ddxb .dk{margin-top:7px;padding:6px 8px;border-radius:8px;background:#14231a;border:1px solid #2f6a45;color:#d8f0df}.ddxb .dk b{color:#7fe0a0}
.ddxb .dp{margin-top:6px;padding:6px 8px;border-radius:8px;background:#151c26;border:1px solid #33506e;color:#d6e4f2}.ddxb .dp b{color:#8cc4ff}`;
  let box = null, panel = null, mo = null;
  function place() {
    if (!box) return;
    panel = document.querySelector(PANEL[HERE] || '#p-cases'); if (!panel) return;
    const xs = panel.querySelector(':scope > .xsim'), dock = panel.querySelector(':scope > .sdock'), after = xs || dock;
    if (box.parentElement !== panel || (after ? box.previousElementSibling !== after : panel.firstElementChild !== box)) {
      if (after) after.after(box); else panel.prepend(box);
    }
    if (!mo) { mo = new MutationObserver(() => { clearTimeout(place._t); place._t = setTimeout(place, 80); }); mo.observe(panel, {childList: true}); }
  }
  function render(id) {
    const D = window.DDX_DATA, key = D && id != null && D.C[String(id)], e = key && D.E[key];
    if (!e) { if (box) box.remove(); box = null; return; }
    if (!document.getElementById('ddxcss')) { const st = document.createElement('style'); st.id = 'ddxcss'; st.textContent = css; document.head.appendChild(st); }
    if (!box) { box = document.createElement('div'); box.className = 'ddxb'; box.setAttribute('aria-label', 'What else could it be?'); }
    const quiz = LS('ddx:quiz') === '1', fold = LS('ddx:fold') !== '0';   // starts folded: read the case first, then open it
    box.classList.toggle('quiz', quiz); box.classList.toggle('fold', fold);
    box.innerHTML = `<div class="dh" role="button" tabindex="0" aria-expanded="${!fold}"><b>🤔 What else could it be? <small>(${e.dx.length} to rule out)</small></b>` +
      `<button type="button" class="dqz" title="Hide the clues and test yourself">${quiz ? '👁 Show all' : '🙈 Quiz me'}</button><button type="button" class="fx" aria-label="${fold ? 'Open' : 'Fold'}">${fold ? '▸' : '▾'}</button></div>` +
      `<div class="db"><div class="dq">Working diagnosis: <b>${esc(e.t)}</b>. Before you settle on it, rule these out:</div><ol>` +
      e.dx.map(([n, c, x]) => `<li><b>${esc(n)}${x ? '<i>can\'t miss</i>' : ''}</b><span>${esc(c)}</span></li>`).join('') + '</ol>' +
      (e.k ? `<div class="dk"><b>✅ What clinches it:</b> ${esc(e.k)}</div>` : '') + (e.p ? `<div class="dp"><b>💡 Exam pearl:</b> ${esc(e.p)}</div>` : '') + '</div>';
    const head = box.querySelector('.dh');
    const toggleFold = () => { LS('ddx:fold', box.classList.contains('fold') ? '0' : '1'); render(id); };
    head.onclick = ev => { if (ev.target.closest('.dqz')) return; toggleFold(); };
    head.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggleFold(); } };
    box.querySelector('.dqz').onclick = ev => { ev.stopPropagation(); LS('ddx:quiz', quiz ? '0' : '1'); if (box.classList.contains('fold')) LS('ddx:fold', '0'); render(id); };
    box.querySelectorAll('li').forEach(li => { li.onclick = () => { if (box.classList.contains('quiz')) li.classList.toggle('show'); }; });
    place();
  }
  let cur = null;
  function hook() {
    const X = window.CrossSim; if (!X || X.__ddx) return !!X;
    const orig = X.open; X.open = function (id, name) { const r = orig.apply(this, arguments); cur = id; setTimeout(() => { try { render(id); } catch (e) { console.warn('[ddx]', e); } }, 0); return r; };
    X.__ddx = 1; return true;
  }
  if (!hook()) { let n = 0; const t = setInterval(() => { if (hook() || ++n > 100) clearInterval(t); }, 100); }
  window.DDXBox = {open: id => { cur = id; render(id); }, current: () => cur, data: () => window.DDX_DATA};
})();
