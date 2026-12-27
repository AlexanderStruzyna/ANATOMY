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
    heart: {list: '.csf,#csel,#clist', kase: '#cbody', title: '#cbody>h2'},
    lungs: {list: '.cpick,.csf', kase: '*', title: ':scope>h2'},
    vascular: {list: 'h2,p.small,.csf,#caseList', kase: '#caseBody', title: '#caseBody>h2'},
    digestive: {list: '#allcases,.csf,#caselist', kase: '#casebox', title: '#casebox>h2'},
    renal: {list: 'h2,p.small,input,.csf,#clist', kase: '#ccard', title: '#ccard>h2'},
    reproductive: {list: 'h2,p.small,input,.csf,#clist', kase: '#caseBody', title: '#caseBody>h2'},
    endocrine: {list: 'h2,p.small,input,.csf,#cases-list', kase: '#cbody', title: '#cbody>h2'},
    'nervous-system': {list: 'h2,p.small,input,.csf,#caselist', kase: '#casebox', title: '#casebox>h2'},
    surgery: {list: 'h2,p.small,.csf,#caselist', kase: '#casebox', title: '#casebox>h2'},
    senses: {list: 'h2,p.small,.csf,#caselist', kase: '#casebox', title: '#casebox>h2'},
    whole: {list: 'h2,p.small,.csf,#caselist', kase: '#casebox', title: '#casebox>h2'},
    blood: {split: true},                                       // case lines come first, then an <hr>, then the list
  };
  const short = t => { t = (t || '').replace(/\s+/g, ' ').trim(); return t.length > 60 ? t.slice(0, 58).replace(/[\s,(-]+\S*$/, '') + '…' : t; };
  const label = (t, on) => (on ? '📋 ' : '') + short(t);

  const css = document.createElement('style');
  css.textContent = '#p-cases.ct-case>[data-ct=list],#p-cases.ct-case>[data-ct=dock],#p-cases.ct-list>[data-ct=case]{display:none!important}' +
    '.tabs>.tab.ctab,.tabs>button.ctab{min-width:0!important;max-width:min(100%,250px)!important;white-space:normal!important;overflow-wrap:anywhere;line-height:1.2;text-align:center}' +   // the whole case name, on two lines when it is long
    '.tabs>.ctab{font-weight:700}' +
    // when the tabs do not fit on one line: even rows, and the open case on its own full line under them, next to what it opens
    '.tabs.ctwrap>.tab:not(.ctab){padding-left:5px!important;padding-right:5px!important}.tabs>.ctbrk{flex:0 0 100%;height:0;padding:0;margin:0}' +
    '.tabs.ctwrap>.tab.ctab{flex:1 0 100%!important;order:9;max-width:none!important;border-top:1px solid var(--line,#24303c)}';
  document.head.appendChild(css);

  // ---------------------------------------------------------------- a picked case opens at the TOP of the side menu
  // (Alex, 2026-12-21: "it starts halfway down the page where it should start in the side menu at the top, by the Step
  // by step button"). The pane and the side menu scroll to their top; where the side menu sits under the 3D view and the
  // page itself scrolls (phones, narrow windows), the page moves so the tabs are the first thing on screen. Boxes that
  // other scripts add a moment later push things around, so it settles a few more times, and stops as soon as the person
  // scrolls or taps.
  let hands = 0, pinT = [];
  for (const ev of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(ev, () => { hands = Date.now(); }, {capture: true, passive: true});
  const stacked = (aside) => { const st = document.querySelector('#stage,.stage'); if (!st || !aside) return innerWidth <= 960;
    const a = aside.getBoundingClientRect(), b = st.getBoundingClientRect(); return a.top >= b.bottom - 4 && getComputedStyle(aside).position !== 'fixed'; };
  function topNow(pane, bar) {
    const aside = (bar && bar.closest('aside')) || (pane && pane.closest('aside'));
    for (let e = pane; e && e !== document.body; e = e.parentElement) { if (e.scrollTop) e.scrollTop = 0; if (e === aside) break; }
    if (!bar || !stacked(aside)) return;
    // nav.js pads the tab row on phones so the floating 🏠 Simulators button never covers a tab; only a small breathing gap here
    const gap = 6, r = bar.getBoundingClientRect();
    // a short case on a phone: the page ends before the tabs can reach the top, so give the menu the room
    const room = document.documentElement.scrollHeight - innerHeight - scrollY;
    if (aside && r.top - gap > room + 3) aside.style.minHeight = Math.ceil(aside.getBoundingClientRect().height + (r.top - gap - room)) + 'px';
    if (Math.abs(r.top - gap) > 3) window.scrollBy(0, r.top - gap);
  }
  function settle(pane, bar, still) {
    pinT.forEach(clearTimeout); pinT = [];
    const t0 = Date.now() + 60; topNow(pane, bar);
    for (const ms of [90, 250, 500, 900, 1400]) pinT.push(setTimeout(() => { if (hands < t0 && (!still || still())) topNow(pane, bar); }, ms));
  }

  // ---------------------------------------------------------------- brain and bones: rename the Clinical tab
  if (SIM === 'brain-sim' || SIM === 'musculoskeletal') {
    const BR = SIM === 'brain-sim';
    let last = null;
    const tick = () => {
      const tab = document.querySelector(BR ? '.tabs button[data-t=clin]' : '.tab[data-p=pD]'); if (!tab) return;
      let t = BR ? (document.getElementById('ttl')?.textContent || '') : (document.querySelector('#pD>h2')?.textContent || '');
      if (BR && /^\s*(Healthy brain|Scenario)?\s*$/i.test(t)) t = '';
      if (t === last && tab.dataset.ct) { go(tab, t, false); return; } const first = last === null, was = last; last = t; tab.dataset.ct = '1';
      tab.classList.toggle('ctab', !!t); tab.textContent = t ? label(t, 1) : 'Clinical'; tab.title = t ? 'This case: ' + t : '';
      // a newly picked case: the sim has already switched to this tab; show it from its top
      const sel = tab.classList.contains('on') || tab.getAttribute('aria-selected') === 'true';
      want = t && t !== was ? t : ''; go(tab, t, first && fromUrl0);
    };
    // the title can change a moment before the sim switches to the tab, so keep trying for a few seconds
    let want = '';
    const go = (tab, t, url) => {
      if (!want || want !== t) return; if (!url && Date.now() - hands > 12000) { want = ''; return; }
      const sel = tab.classList.contains('on') || tab.getAttribute('aria-selected') === 'true'; if (!sel) return;
      want = ''; settle(document.querySelector(BR ? '#p-clin' : '#pD'), tab.parentElement, () => last === t);
    };
    let fromUrl0 = false; try { const u = new URLSearchParams(location.search); fromUrl0 = !!(u.get('case') || u.get('c')) || /^#./.test(location.hash); } catch (e) {}
    setInterval(tick, 700); addEventListener('load', tick);
    // a slow phone can take seconds to build a case: look again straight after every tap, not only on the timer
    addEventListener('click', () => { for (const ms of [60, 300, 900, 2000]) setTimeout(tick, ms); }, true);
    return;
  }

  const C = CFG[SIM]; if (!C) return;
  let pane, ctab, casesTab, mode = 'list', curTitle = null, lastPick = 0, touched = false, internal = false, fromUrl = false;
  try { const u = new URLSearchParams(location.search); fromUrl = !!(u.get('case') || u.get('c')); } catch (e) {}

  function classify() {
    const kids = [...pane.children];
    if (C.split) {                                              // blood
      const hr = kids.findIndex(k => k.tagName === 'HR');
      kids.forEach((k, i) => { const v = k.classList.contains('sdock') ? 'dock' : k.classList.contains('cbx') ? 'list' : hr < 0 ? 'list' : i < hr ? 'case' : 'list'; if (k.dataset.ct !== v) k.dataset.ct = v; });
      if (hr >= 0) kids.forEach(k => { if (k.matches(EXTRA)) k.dataset.ct = 'case'; });
      return;
    }
    for (const k of kids) {
      let v = '';
      if (k.classList.contains('sdock')) v = 'dock';
      else if (k.matches(C.list) || k.classList.contains('cbx')) v = 'list';   // .cbx = the 🧱 Build a case section (../casebuild.js)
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
  function toTop() { settle(pane, casesTab.parentElement, () => mode === 'case' && ctab.getAttribute('aria-selected') === 'true'); }
  function showCase() {
    if (!curTitle) return;
    internal = true; try { casesTab.click(); } finally { internal = false; }
    setMode('case');
    casesTab.parentElement.querySelectorAll('.tab,[role=tab]').forEach(t => t.setAttribute('aria-selected', t === ctab ? 'true' : 'false'));
    hands = 0; toTop();
  }
  function showList() { internal = true; try { casesTab.click(); } finally { internal = false; } setMode('list'); }

  function update() {
    classify();
    const t = titleNow();
    if (t === curTitle) return;
    const had = curTitle; curTitle = t;
    if (t) { ctab.textContent = label(t, true); ctab.title = 'This case: ' + t; ctab.style.display = ''; }
    fitTabs();
    if (!t) { ctab.style.display = 'none'; fitTabs(); if (mode === 'case') { const onCase = ctab.getAttribute('aria-selected') === 'true'; setMode('list'); if (onCase) showList(); } return; }
    // jump to the case tab when the person picked it (or it came in from a link), never when a case changes
    // in the background while they are working in another tab
    const picked = Date.now() - lastPick < 4000;
    const linked = fromUrl && had === null;
    const fromList = touched && paneShown() && mode === 'list';
    if (picked || linked || fromList) showCase();
    else if (mode === 'case' && paneShown() && Date.now() - hands < 12000) toTop();
  }

  // one line when everything fits; otherwise even lines (3 + 3, 4 + 3 ...) instead of one tab left alone on a line
  let fitW = '';
  function fitTabs(force) {
    const bar = casesTab.parentElement, w = bar.clientWidth, T = [...bar.children].filter(e => e !== ctab && e.matches('.tab,[role=tab]') && e.offsetWidth), k = w + '|' + T.length + '|' + ctab.textContent + ctab.style.display;
    if (!w || (k === fitW && !force)) return; fitW = k;
    const lines = L => new Set(L.map(e => Math.round(e.offsetTop / 12))).size, clean = () => bar.querySelectorAll('.ctbrk').forEach(e => e.remove());
    clean(); bar.classList.remove('ctwrap'); const tops = (ctab.offsetWidth ? [...T, ctab] : T).map(e => e.offsetTop + e.offsetHeight / 2);
    if (T.length < 4 || Math.max(...tops) - Math.min(...tops) < 12) return;
    bar.classList.add('ctwrap');
    for (let n = 1; n <= 4; n++) {   // as few lines as possible
      clean(); const per = Math.ceil(T.length / n);
      for (let i = per; i < T.length; i += per) { const b = document.createElement('i'); b.className = 'ctbrk'; b.setAttribute('aria-hidden', 'true'); T[i].before(b); }
      if (lines(T) <= n) break;
    }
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
    if (window.ResizeObserver) new ResizeObserver(() => fitTabs()).observe(casesTab.parentElement); setTimeout(() => fitTabs(true), 1500);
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
