// Phones held upright: keep the 3D model on the top part of the screen while a step player or a form uses the rest.
// The same helper lives inside casewalk.js for the simulators that load it; this file is for the ones with their own step player.
//   CWSPLIT.pin(ownerEl, {mode:'walk'})  3D on top, owner is expected to fill the rest (add class or use html.cwsplit)
//   CWSPLIT.unpin('walk')
(() => {
  if (window.CWSPLIT) return;
  const SPLIT = (() => {
    let host = null, ph = null, old = '', owner = null, tm = 0, mode = '', btn = null;
    const phone = () => innerWidth <= 600 && innerHeight > innerWidth && !document.documentElement.classList.contains('winside');
    const find = () => {
      if (window.CW_SPLIT_HOST) { const h = document.querySelector(window.CW_SPLIT_HOST); if (h) return h; }
      let best = null, ba = 0;
      for (const c of document.querySelectorAll('canvas')) {
        if (c.closest('#cwpan,aside,[role=dialog]')) continue; const r = c.getBoundingClientRect(), a = r.width * r.height;
        if (r.width < innerWidth * .6 || r.height < 150 || getComputedStyle(c).visibility === 'hidden') continue;
        if (a > ba) { ba = a; best = c; }
      }
      return best && best.parentElement;
    };
    const fit = () => { try { dispatchEvent(new Event('resize')); } catch (e) {} };
    function pin(own, o) {
      o = o || {}; if (!phone()) return false;
      if (host) { owner = own || owner; mode = o.mode || mode; return true; }
      const h = find(); if (!h) return false;
      host = h; owner = own || null; mode = o.mode || 'pin'; old = h.getAttribute('style') || '';
      const r = h.getBoundingClientRect(); ph = document.createElement('div'); ph.className = 'cwsph'; ph.style.cssText = 'height:' + Math.round(r.height) + 'px;flex:none';
      h.parentNode.insertBefore(ph, h);
      const hh = o.h || (mode === 'walk' ? 46 : 38);
      h.style.cssText = old + ';position:fixed!important;left:0!important;top:0!important;right:0!important;width:100vw!important;max-width:none!important;height:' + hh + 'vh!important;height:' + hh + 'dvh!important;min-height:0!important;margin:0!important;z-index:9990!important;border-radius:0!important;background:#05090d;box-shadow:0 4px 14px rgba(0,0,0,.6)';
      const R = document.documentElement; R.classList.add('cwpin'); R.classList.toggle('cwsplit', mode === 'walk'); R.style.setProperty('--cwtop', hh + 'dvh'); R.style.scrollPaddingTop = hh + 'vh';
      if (mode !== 'walk') {
        btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cwunpin'; btn.textContent = '✕ Unpin 3D'; btn.title = 'Put the 3D model back in its place on the page';
        btn.onclick = e => { e.stopPropagation(); SPLIT.off = 1; unpin(); }; h.appendChild(btn);
      }
      clearInterval(tm); tm = setInterval(() => { if (!host) return; if (!phone() || (owner && (!owner.isConnected || !owner.getClientRects().length))) unpin(); }, 500);
      fit(); setTimeout(fit, 120); return true;
    }
    function unpin(onlyMode) {
      if (!host || (onlyMode && mode !== onlyMode)) return; clearInterval(tm);
      if (old) host.setAttribute('style', old); else host.removeAttribute('style'); btn && btn.remove(); btn = null; ph && ph.remove(); ph = null; host = null; owner = null;
      const R = document.documentElement; R.classList.remove('cwpin', 'cwsplit', 'cwpt'); R.style.scrollPaddingTop = ''; fit(); setTimeout(fit, 120);
    }
    return {phone, pin, unpin, get on() { return !!host; }, get mode() { return host ? mode : ''; }, off: 0};
  })();
  window.CWSPLIT = SPLIT;
  const st = document.createElement('style'); st.textContent = '.cwunpin{position:absolute;left:6px;top:70px;z-index:60;background:rgba(10,15,21,.86);color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:5px 9px;font:13px system-ui,sans-serif}html.cwsplit body{overflow:hidden}html.cwsplit .cwdock{position:fixed!important;left:0!important;right:0!important;top:var(--cwtop)!important;bottom:0!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important;border-radius:0!important;z-index:9995!important;overflow-y:auto}';
  document.head.appendChild(st);
})();
