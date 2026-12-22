// Case header tidy-up and an easy way out of a case.
// 1. The case guide card ("Suggested view: ...") sits just below the case title, the Simulators button and the legend,
//    so a long case name is never hidden behind it and its ✕ no longer covers the title. It follows the title as it
//    grows or shrinks (long names wrap onto two or three lines). A card the user has dragged stays where they put it.
// 2. Phones: the case name gets the full width of the picture (the colour key wraps underneath instead of squeezing it).
// 3. "✕ Exit case" beside the Simulators button closes the guide, puts the brain back to healthy, clears the picked
//    case and goes back to the Scenario list. On phones, once the 3D picture is scrolled out of view, a floating bar
//    offers "⬆ Back to brain" and "✕ Exit case" so you never have to scroll all the way back up through the case panel.
(() => {
  const $ = s => document.querySelector(s);
  const st = document.createElement('style');
  st.textContent = `
.hud h1{overflow-wrap:anywhere}
#caseX{pointer-events:auto;margin:6px 0 0 0;background:#3a1620;border:1px solid #e0607a;color:#ffe3ea;border-radius:16px;padding:5px 11px;font-size:13px;cursor:pointer;display:none;vertical-align:top}
#caseX.on{display:inline-block}
#caseX:hover{background:#56202f}
#caseFl{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9000;display:none;gap:8px;background:rgba(12,18,24,.94);border:1px solid #2bc4e0;border-radius:22px;padding:5px;box-shadow:0 4px 16px rgba(0,0,0,.55)}
#caseFl.on{display:flex;flex-direction:column;gap:5px;border-radius:20px;max-width:calc(100vw - 16px)}
#caseFl .r{display:flex;gap:8px;justify-content:center;align-items:center}
#caseFl .pl{background:#12303a;color:#e8f6fa;min-width:44px}
#caseFl .tm{color:#d7e6ee;font-size:14px;font-weight:600;white-space:nowrap;padding:0 2px}
#caseFl .tr{background:#1d3a2a;color:#e4f7ea}
#caseFl button{border:0;border-radius:18px;padding:8px 13px;font-size:14px;cursor:pointer;white-space:nowrap}
#caseFl .up{background:#0f3a46;color:#e8f6fa}
#caseFl .x{background:#3a1620;color:#ffe3ea}
@media(max-width:600px){
 #caseFl.on{flex-direction:row;flex-wrap:nowrap;gap:4px;align-items:center;bottom:calc(6px + env(safe-area-inset-bottom,0px))}#caseFl .r{display:contents}#caseFl .w{display:none}
 #caseFl button{padding:7px 9px;font-size:13.5px}#caseFl .pl{min-width:38px}#caseFl .tm{font-size:13px}
 .hud h1{max-width:100%!important;flex:1 1 100%}
 .hud>div:first-child{flex:1 1 100%;min-width:0}
 .legend{max-width:100%!important}
}`;
  document.head.appendChild(st);

  const inCase = () => { const t = $('#ttl'); return !!t && t.textContent.trim() !== '' && t.textContent.trim() !== 'Healthy brain'; };

  const exitCase = () => {
    try { if (typeof tourClose === 'function') tourClose(); } catch (e) {}
    try { if (typeof reset === 'function') reset(); } catch (e) {}
    document.querySelectorAll('[data-p].on').forEach(x => x.classList.remove('on'));
    const tab = $('.tabs button[data-t="scen"]'); if (tab) tab.click();
    try { if (typeof wholeBrain === 'function') wholeBrain(true); } catch (e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.querySelectorAll('*').forEach(el => { if (el.scrollTop && el.closest('.panel')) el.scrollTop = 0; });
    sync();
  };
  window.exitCase = exitCase;

  // Exit button at the end of the title block
  const bx = document.createElement('button'); bx.id = 'caseX'; bx.type = 'button'; bx.textContent = '✕ Exit case';
  bx.title = 'Leave this case and go back to the healthy brain and the case list';
  bx.onclick = e => { e.stopPropagation(); exitCase(); };
  const placeX = () => {
    // the Simulators button sits top right like every other simulator, so Exit case stays with the title block
    const h = $('.hud>div:first-child'); if (h && bx.parentNode !== h) h.appendChild(bx);
  };

  // Floating bar for phones once the picture is off screen
  const fl = document.createElement('div'); fl.id = 'caseFl';
  fl.innerHTML = '<div class="r"><button class="pl" type="button" aria-label="Play">▶</button><span class="tm"></span><button class="tr" type="button">💊 Treat</button></div><div class="r"><button class="up" type="button" aria-label="Back to brain">⬆ <span class="w">Back to </span>brain</button><button class="x" type="button" aria-label="Exit case">✕ Exit<span class="w"> case</span></button></div>';
  // mini controls: play or pause, the case clock, and a jump to the treatment buttons
  fl.querySelector('.pl').onclick = () => { const b = $('#play'); if (b) b.click(); setTimeout(mini, 30); };
  fl.querySelector('.tr').onclick = () => { const v = $('#ivs') || $('.tline'); if (v) v.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  const mini = () => {
    const b = $('#play'), l = $('#tlabel'), pb = fl.querySelector('.pl'), tm = fl.querySelector('.tm');
    if (b && pb.textContent !== b.textContent) { pb.textContent = b.textContent; pb.setAttribute('aria-label', b.getAttribute('aria-label') || 'Play'); }
    const t = l ? l.textContent.trim() : ''; if (tm.textContent !== t) tm.textContent = t;
  };
  fl.querySelector('.up').onclick = () => { const s = $('.stage'); window.scrollTo({ top: s ? Math.max(0, s.getBoundingClientRect().top + scrollY - 4) : 0, behavior: 'smooth' }); };
  fl.querySelector('.x').onclick = exitCase;

  // Keep the guide card below the title block
  const placeTour = () => {
    const t = document.getElementById('tour'), hud = $('.hud');
    if (!t || !hud || t.classList.contains('tm') || t.dataset.moved) return;
    const par = t.offsetParent; if (!par || getComputedStyle(t).display === 'none') return;
    const pr = par.getBoundingClientRect(); let bot = 0;
    // the title block on the left (title, subtitle, Simulators and Exit buttons) plus a legend that wrapped under it
    const left = hud.firstElementChild; if (left) bot = Math.max(bot, left.getBoundingClientRect().bottom);
    const lg = document.getElementById('legend');
    if (lg && lg.offsetHeight) { const r = lg.getBoundingClientRect(); if (r.left < pr.left + 14 + t.offsetWidth) bot = Math.max(bot, r.bottom); }
    const top = Math.max(60, Math.round(bot - pr.top + 10));
    if (parseInt(t.style.top) !== top) t.style.setProperty('top', top + 'px');
  };

  const sync = () => {
    placeX();
    const c = inCase(); bx.classList.toggle('on', c);
    const s = $('.stage'), phone = innerWidth <= 760;
    const off = s ? s.getBoundingClientRect().bottom < 60 : false;
    fl.classList.toggle('on', c && phone && off); if (c && phone && off) mini();
    placeTour();
  };

  const init = () => {
    if (!document.body || !$('.hud')) return setTimeout(init, 200);
    document.body.appendChild(fl); placeX();
    const t = $('#ttl'); if (t) new MutationObserver(() => requestAnimationFrame(sync)).observe(t, { childList: true, characterData: true, subtree: true });
    addEventListener('scroll', sync, { passive: true, capture: true }); addEventListener('resize', sync);
    setInterval(sync, 700); sync();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
