// Shared "case tab" for the ANATOMY simulators.
// Include with <script src="../casetab.js?v=1" data-sim="heart" defer></script>.
// When a case is picked, the side menu jumps to a tab of its own, right after Cases, named after the case
// ("📋 Placenta previa"). That tab shows only the open case (story, findings, steps, differential, "change the
// patient", links to other simulators); the Cases tab shows the list, the search box and the
// study buttons (Start here, Anatomy and physiology...), which stay out of the case tab to keep it on the patient. Both tabs use the
// sim's own Cases pane, so nothing in the sim's case code has to change: this script only marks each child of the
// pane as part of the list or part of the case, and a class on the pane hides one set or the other.
// Brain and bones already open their Clinical tab on a pick; there the tab is just renamed after the open case.
(() => {
  const me = document.currentScript, SIM = (me && me.dataset.sim) || '';
  const EXTRA = '.ddxb,.xsim,.pvb,.opchip,.blrow';            // case-only boxes other shared scripts add to the pane
  // list: the picker parts of the Cases pane; kase: the open-case parts ('*' = everything that is not list or dock);
  // title: the heading that names the open case (none = no case open)
  const CFG = {
    heart: {list: '.csf,#csel', kase: '#cbody', title: '#cbody>h2'},
    lungs: {list: '.cpick,.csf', kase: '*', title: ':scope>h2'},
    vascular: {list: 'h2,p.small,.csf,#caseList', kase: '#caseBody', title: '#caseBody>h2'},
    digestive: {list: '#allcases,.csf,#caselist', kase: '#casebox', title: '#casebox>h2'},
    renal: {list: 'h2,p.small,input,.csf,#clist', kase: '#ccard', title: '#ccard>h2'},
    reproductive: {list: 'h2,p.small,input,.csf,#clist', kase: '#caseBody', title: '#caseBody>h2'},
    endocrine: {list: 'h2,p.small,input,.csf,#cases-list', kase: '#cbody', title: '#cbody>h2'},
    'nervous-system': {list: 'h2,p.small,input,.csf,#caselist', kase: '#casebox', title: '#casebox>h2'},
    blood: {split: true},                                       // case lines come first, then an <hr>, then the list
  };
  const short = t => { t = (t || '').replace(/\s+/g, ' ').trim(); return t.length > 26 ? t.slice(0, 24).replace(/[\s,(-]+\S*$/, '') + '…' : t; };
  const label = (t, on) => (on ? '📋 ' : '') + short(t);

  const css = document.createElement('style');
  css.textContent = '#p-cases.ct-case>[data-ct=list],#p-cases.ct-case>[data-ct=dock],#p-cases.ct-list>[data-ct=case]{display:none!important}' +
    '.tabs>.tab.ctab,.tabs>button.ctab{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.tabs>.ctab{font-weight:700}';
  document.head.appendChild(css);

  // ---------------------------------------------------------------- brain and bones: rename the Clinical tab
  if (SIM === 'brain-sim' || SIM === 'musculoskeletal') {
    const BR = SIM === 'brain-sim';
    let last = null;
    const tick = () => {
      const tab = document.querySelector(BR ? '.tabs button[data-t=clin]' : '.tab[data-p=pD]'); if (!tab) return;
      let t = BR ? (document.getElementById('ttl')?.textContent || '') : (document.querySelector('#pD>h2')?.textContent || '');
      if (BR && /^\s*(Healthy brain|Scenario)?\s*$/i.test(t)) t = '';
      if (t === last && tab.dataset.ct) return; last = t; tab.dataset.ct = '1';
      tab.classList.toggle('ctab', !!t); tab.textContent = t ? label(t, 1) : 'Clinical'; tab.title = t ? 'This case: ' + t : '';
    };
    setInterval(tick, 700); addEventListener('load', tick);
    return;
  }

  const C = CFG[SIM]; if (!C) return;
  let pane, ctab, casesTab, mode = 'list', curTitle = null, lastPick = 0, touched = false, internal = false, fromUrl = false;
  try { const u = new URLSearchParams(location.search); fromUrl = !!(u.get('case') || u.get('c')); } catch (e) {}

  function classify() {
    const kids = [...pane.children];
    if (C.split) {                                              // blood
      const hr = kids.findIndex(k => k.tagName === 'HR');
      kids.forEach((k, i) => { const v = k.classList.contains('sdock') ? 'dock' : hr < 0 ? 'list' : i < hr ? 'case' : 'list'; if (k.dataset.ct !== v) k.dataset.ct = v; });
      if (hr >= 0) kids.forEach(k => { if (k.matches(EXTRA)) k.dataset.ct = 'case'; });
      return;
    }
    for (const k of kids) {
      let v = '';
      if (k.classList.contains('sdock')) v = 'dock';
      else if (k.matches(C.list)) v = 'list';
      else if (C.kase === '*' || k.matches(C.kase) || k.matches(EXTRA)) v = 'case';
      if (v) { if (k.dataset.ct !== v) k.dataset.ct = v; } else if (k.dataset.ct) delete k.dataset.ct;
    }
  }
  function titleNow() {
    if (C.split) { const k = [...pane.children]; const hr = k.findIndex(x => x.tagName === 'HR'); if (hr < 0) return ''; const h = k.slice(0, hr).find(x => x.tagName === 'H2'); return h ? h.textContent.trim() : ''; }
    const h = pane.querySelector(C.title); return h && h.offsetParent !== undefined ? (h.textContent || '').trim() : '';
  }
  const paneShown = () => pane.classList.contains('on') || (pane.offsetParent !== null && getComputedStyle(pane).display !== 'none');
  function setMode(m) { mode = m; pane.classList.toggle('ct-case', m === 'case'); pane.classList.toggle('ct-list', m === 'list'); }
  function toTop() {
    pane.scrollTop = 0; const a = pane.closest('aside'); if (a) a.scrollTop = 0;
    // phones: the side menu sits under the 3D view and the page itself scrolls; bring the tabs and the case name into view
    const bar = casesTab.parentElement, r = bar.getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * 0.6) bar.scrollIntoView({block: 'start'});
  }
  function showCase() {
    if (!curTitle) return;
    internal = true; try { casesTab.click(); } finally { internal = false; }
    setMode('case');
    casesTab.parentElement.querySelectorAll('.tab,[role=tab]').forEach(t => t.setAttribute('aria-selected', t === ctab ? 'true' : 'false'));
    toTop();
    // boxes that other scripts add a moment later (differential, other simulators) push the page: settle again
    clearTimeout(showCase.t1); clearTimeout(showCase.t2);
    const again = () => { if (mode === 'case' && ctab.getAttribute('aria-selected') === 'true') toTop(); };
    showCase.t1 = setTimeout(again, 350); showCase.t2 = setTimeout(again, 1200);
  }
  function showList() { internal = true; try { casesTab.click(); } finally { internal = false; } setMode('list'); }

  function update() {
    classify();
    const t = titleNow();
    if (t === curTitle) return;
    const had = curTitle; curTitle = t;
    if (t) { ctab.textContent = label(t, SIM !== 'endocrine'); ctab.title = 'This case: ' + t; ctab.style.display = ''; }
    else { ctab.style.display = 'none'; if (mode === 'case') { const onCase = ctab.getAttribute('aria-selected') === 'true'; setMode('list'); if (onCase) showList(); } return; }
    // jump to the case tab when the person picked it (or it came in from a link), never when a case changes
    // in the background while they are working in another tab
    const picked = Date.now() - lastPick < 4000;
    const linked = fromUrl && had === null;
    const fromList = touched && paneShown() && mode === 'list';
    if (picked || linked || fromList) showCase();
    else if (mode === 'case' && paneShown()) toTop();
  }

  function init() {
    pane = document.getElementById('p-cases');
    casesTab = document.querySelector('.tabs .tab[data-p=cases]');
    if (!pane || !casesTab) return void setTimeout(init, 300);
    ctab = document.createElement('button');
    ctab.type = 'button'; ctab.className = 'tab ctab'; ctab.setAttribute('role', 'tab'); ctab.dataset.p = 'case';
    ctab.setAttribute('aria-selected', 'false'); ctab.style.display = 'none';
    ctab.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); showCase(); });
    // some sims re-bind every .tab's onclick later (to show the pane named in data-p): keep theirs off this tab
    Object.defineProperty(ctab, 'onclick', {get: () => null, set: () => {}, configurable: true});
    casesTab.after(ctab);
    casesTab.addEventListener('click', () => { if (!internal) setMode('list'); });
    // any other tab: the case tab is no longer the selected one (some sims only update the tabs they knew at start)
    casesTab.parentElement.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.tab,[role=tab]'); if (t && t !== ctab && !internal) ctab.setAttribute('aria-selected', 'false'); }, true);
    setMode('list');
    addEventListener('pointerdown', () => { touched = true; }, true);
    addEventListener('keydown', () => { touched = true; }, true);
    const mark = e => {
      const k = e.target.closest && e.target.closest('#p-cases>*');
      if (k && (k.dataset.ct === 'list' || mode === 'list')) lastPick = Date.now();
      // a sim's own "↑ All cases" button: go back to the list
      const b = e.target.closest && e.target.closest('button');
      if (e.type === 'click' && b && mode === 'case' && /All cases/i.test(b.textContent || '')) setTimeout(showList, 0);
    };
    pane.addEventListener('click', mark, true); pane.addEventListener('change', mark, true);
    pane.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') mark(e); }, true);
    let q = 0;
    new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; update(); }); }).observe(pane, {childList: true, subtree: true, characterData: true});
    update();
    // a link can open a case before this script starts: still jump to it once
    // (and again after the sim has finished starting up, in case its start-up picks the Explore tab)
    if (fromUrl) for (const ms of [50, 800, 2500]) setTimeout(() => { if (curTitle && !touched && ctab.getAttribute('aria-selected') !== 'true') showCase(); }, ms);
    window.CaseTab = {show: showCase, list: showList, get title() { return curTitle; }};
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
