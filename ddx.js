// ddx.js: "🤔 What else could it be?" Every case gets a differential: the diagnoses to rule out, how to tell each one
// apart, and what clinches the working diagnosis. Exam-style reasoning depends on ruling things out.
// Data: <sim>/ddxdata.js (window.DDX_DATA = {E: {key: {t, dx: [[name, clue, cantMiss?]], k, p}}, C: {caseId: key}}),
// built by tools/ddx/build.js from tools/ddx/src/*.txt. Load after crosslink.js:
//   <script src="ddxdata.js?v=214" defer></script><script src="../ddx.js?v=214" data-sim="heart" defer></script>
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
  // One home for the three case extras (other simulators, What else could it be, Change the patient): a single row of
  // small buttons under the case name and its Step by step / Jump to treat buttons, so the story starts near the top.
  // A folded box is a chip in that row; an opened one takes the full width under it. Used by crosslink.js and patientvar.js too.
  const CXCSS = `.cxwrap{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 10px;align-items:flex-start}.cxwrap:empty{display:none}
.cxwrap>.xsim{order:1}.cxwrap>.ddxb{order:2}.cxwrap>.pvb{order:3}.cxwrap>*{margin:0!important;flex:1 1 100%;min-width:0}
.cxwrap>.ddxb.fold,.cxwrap>.pvb:not(.tdo),.cxwrap>.xsim:not(.tdo){flex:0 1 auto;border-radius:16px}
.cxwrap>.ddxb.fold .dh{padding:5px 10px;gap:4px}.cxwrap>.ddxb.fold .dh small,.cxwrap>.ddxb.fold .dqz,.cxwrap>.ddxb.fold .fx{display:none}
.cxwrap>.pvb:not(.tdo)>.ph{padding:5px 10px!important}.cxwrap>.pvb:not(.tdo)>.ph small{display:none}
.cxwrap>.xsim:not(.tdo){padding:5px 10px!important}.cxwrap>.xsim:not(.tdo) .xh b small,.cxwrap>.xsim:not(.tdo) .xh button{display:none}.cxwrap>.xsim:not(.tdo) .xh b{margin:0}
.cxwrap>.pvb:not(.tdo)>*:not(.ph),.cxwrap>.xsim:not(.tdo)>*:not(.xh){display:none!important}.cxwrap>.pvb>.ph,.cxwrap>.xsim>.xh{cursor:pointer}
.cxwrap>.ddxb.fold .lg,.cxwrap>.pvb:not(.tdo) .lg,.cxwrap>.xsim:not(.tdo) .lg{display:none}.cxwrap>.ddxb.fold .sh,.cxwrap>.pvb:not(.tdo) .sh,.cxwrap>.xsim:not(.tdo) .sh{display:inline!important}
.cxwrap>.ddxb.fold .dh b::after{content:' ▸';color:#c9b98a}`;
  window.__cxHome = window.__cxHome || function (panel) {
    if (!document.getElementById('cxcss')) { const st = document.createElement('style'); st.id = 'cxcss'; st.textContent = CXCSS; document.head.appendChild(st); }
    let w = panel.querySelector('.cxwrap'); if (!w) { w = document.createElement('div'); w.className = 'cxwrap'; }
    const skip = '.cxwrap,.xsim,.ddxb,.pvb,.sdock,.studyrow,details,[hidden]';
    const h = [...panel.querySelectorAll('#clin>.sum,h2:not(.bcv-h),.ctitle')].find(x => !x.closest(skip) && x.getClientRects().length);
    if (!h) { if (w.parentElement !== panel || panel.firstElementChild !== w) panel.prepend(w); return w; }
    let a = h, n; const BTN = '.cwbtn,.jumptx,#jumptx,#stepgo,#tlgo,.tlstart,.opfold,.sub,.tags,.meta,button,.btn';
    while ((n = a.nextElementSibling) && n !== w && n.matches(BTN) && !n.matches('.xsim,.ddxb,.pvb,.sdock,.studyrow')) a = n;
    if (a.nextElementSibling !== w) a.after(w);
    return w;
  };
  let box = null, panel = null, mo = null;
  function place() {
    if (!box) return;
    panel = document.querySelector(PANEL[HERE] || '#p-cases'); if (!panel) return;
    const home = window.__cxHome(panel); if (box.parentElement !== home) home.appendChild(box);
    if (!mo) { mo = new MutationObserver(() => { clearTimeout(place._t); place._t = setTimeout(place, 80); }); mo.observe(panel, {childList: true, subtree: true}); }
  }
  function render(id) {
    const D = window.DDX_DATA, key = D && id != null && D.C[String(id)], e = key && D.E[key];
    if (!e) { if (box) box.remove(); box = null; return; }
    if (!document.getElementById('ddxcss')) { const st = document.createElement('style'); st.id = 'ddxcss'; st.textContent = css; document.head.appendChild(st); }
    if (!box) { box = document.createElement('div'); box.className = 'ddxb'; box.setAttribute('aria-label', 'What else could it be?'); }
    const quiz = LS('ddx:quiz') === '1', fold = LS('ddx:fold') !== '0';   // starts folded: read the case first, then open it
    box.classList.toggle('quiz', quiz); box.classList.toggle('fold', fold);
    box.innerHTML = `<div class="dh" role="button" tabindex="0" aria-expanded="${!fold}"><b>🤔 <span class="lg">What else could it be?</span><span class="sh" hidden>What else?</span> <small>(${e.dx.length} to rule out)</small></b>` +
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
