// Shared switcher for the ANATOMY simulators: a small "Simulators" button that opens a menu to jump between them.
// Include with <script src="../nav.js" defer></script> (or a copy beside the page). Works on GitHub Pages with relative
// links; anywhere else it links to the hosted site.
(() => {
  if (document.getElementById('simnav')) return;
  const SIMS = [['brain-sim', '🧠', 'Brain', 'Stroke, bleeds, trauma, infection'], ['heart', '🫀', 'Heart', 'ICU cardiac cases and monitor'], ['lungs', '🫁', 'Lungs', 'Ventilator and ICU lung cases'], ['musculoskeletal', '🦴', 'Skeletal', 'Muscles, bones and injuries'], ['nervous-system', '⚡', 'Nerves', 'Dermatomes, roots, cord injury']];
  const SITE = 'https://alexanderstruzyna.github.io/ANATOMY/';
  SIMS.push(['vascular', '🩸', 'Vessels', 'Arteries, veins, pulses, lines']);
  SIMS.push(['digestive', '🍽️', 'Digestive', 'GI tract, liver, pancreas']);
  SIMS.push(['endocrine', '🦋', 'Endocrine', 'Glands, hormones, axes']);
  SIMS.push(['renal', '🫘', 'Kidneys', 'AKI, electrolytes, dialysis']);
  SIMS.push(['reproductive', '🤰', 'Reproductive', 'Pregnancy, OB, gyn, urology']);
  SIMS.push(['blood', '🧪', 'Blood and labs', 'Panels, films, acid-base, clotting']);
  SIMS.push(['surgery', '🔪', 'Surgery', 'Operations step by step in 3D']);
  SIMS.push(['senses', '👁️', 'Skin, eyes and ENT', 'Skin, eyes, ears, nose and throat']);
  SIMS.push(['whole', '🧍', 'Whole patient', 'Whole patient: many problems in one body']);
  // order chosen on the home page (simorder.js): favourites first, then the saved order; default brain, heart, lungs, kidneys, then the rest
  const ORD = ['brain-sim', 'heart', 'lungs', 'renal', 'blood', 'nervous-system', 'vascular', 'digestive', 'endocrine', 'musculoskeletal', 'reproductive', 'surgery', 'senses', 'whole'];
  const soRd = k => { try { return JSON.parse(localStorage.getItem(k) || 'null') || []; } catch (e) { return []; } };
  const soO = soRd('simOrder'), FAV = soRd('simFavs');
  const soKey = d => (FAV.includes(d) ? 0 : 1000) + (soO.length ? (soO.includes(d) ? soO.indexOf(d) : 100 + ORD.indexOf(d)) : ORD.indexOf(d));
  SIMS.sort((a, b) => soKey(a[0]) - soKey(b[0]));
  // the iPhone/iPad/Mac app serves the bundled files from app://local/, so it counts as the full site too (links stay inside the app)
  const onPages = /(github\.io|pages\.dev|workers\.dev)$/.test(location.hostname) || /(^|\.)evbohealth\.com$/.test(location.hostname) || !/^https?:$/.test(location.protocol) || /^(localhost|127\.)/.test(location.hostname);
  const here = SIMS.find(s => location.pathname.includes('/' + s[0] + '/'))?.[0];
  const base = onPages ? (here ? '../' : './') : SITE;
  const css = `#simnav{position:absolute;top:8px;right:10px;z-index:9999;font:14px system-ui,-apple-system,sans-serif}
#simnav>button{background:rgba(12,18,24,.92);color:#e6eef4;border:1px solid #3a5566;border-radius:20px;padding:6px 12px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4)}
#simnav.inl{position:relative;top:auto;right:auto;z-index:60;pointer-events:auto}header>#simnav.inl{position:absolute}
#simnav.left{display:inline-block;margin-top:8px}#simnav.left .m{right:auto;left:0}#simnav.inl>button{padding:5px 11px;font-size:13.5px}
#simnav .m{display:none;position:absolute;right:0;top:40px;width:250px;max-height:calc(100vh - 60px);max-height:calc(100dvh - 60px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;background:rgba(12,18,24,.97);border:1px solid #3a5566;border-radius:12px;padding:6px;box-shadow:0 10px 30px rgba(0,0,0,.5)}
#simnav.on .m{display:block}#simnav a{display:flex;gap:10px;align-items:center;padding:9px 10px;border-radius:9px;color:#e6eef4;text-decoration:none}
#simnav a:hover,#simnav a:focus{background:#1c2c38}#simnav a.cur{background:#14394a;outline:1px solid #2bc4e0}#simnav a i{font-style:normal;font-size:22px}
#simnav a small{display:block;color:#9fb3c2;font-size:12px}#simnav a em.fv{font-style:normal;color:#ffd24a}#simnav .home{border-top:1px solid #253542;margin-top:4px}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const nav = document.createElement('nav'); nav.id = 'simnav'; nav.setAttribute('aria-label', 'Simulators');
  const cur = SIMS.find(s => s[0] === here);
  nav.innerHTML = `<button aria-expanded="false" aria-haspopup="true">${cur ? cur[1] + ' ' : ''}Simulators ▾</button><div class="m">` +
    SIMS.map(([d, ic, t, sub]) => `<a href="${base}${d}/" data-d="${d}" class="${d === here ? 'cur' : ''}"${d === here ? ' aria-current="page"' : ''}><i>${ic}</i><span><b>${t}${FAV.includes(d) ? ' <em class="fv" aria-label="favorite">★</em>' : ''}</b><small>${sub}</small></span></a>`).join('') +
    `<a class="opm" href="#parts" style="display:none"><i>🔬</i><span><b>Anatomy and physiology</b><small>Every part, layer and cell, plus how it all works</small></span></a>` +
    `<a class="exm" href="#exam" style="display:none"><i>📝</i><span><b>Exam review</b><small>Every question for this simulator, by topic</small></span></a>` +
    `<a class="pgm" href="${onPages ? (here ? '../' : './') : SITE}progress.html"><i>📈</i><span><b>My progress</b><small>Weak topics and spaced review across every simulator</small></span></a>` +
    (here ? `<a class="trm" href="#travel"><i>↕</i><span><b class="trmt">Hide travel bar</b><small>The up and down body slider on the side of the 3D view</small></span></a>` : '') +
    `<a class="home" href="${onPages ? (here ? '../' : './') : SITE}"><i>🏠</i><span><b>All simulators</b></span></a>` +
    `<a class="orgm" href="${onPages ? (here ? '../' : './') : SITE}#organize"><i>☆</i><span><b>Favorites and order</b><small>Star and reorder simulators on the home page</small></span></a></div>`;
  const btn = nav.querySelector('button');
  // ↕ travel bar (shared bodyctl rail, MSK and digestive body maps, kidney rail, reproductive travel bar): hide or show it in every simulator, remembered
  const trMem = {}; const trGet = () => { try { const v = localStorage.getItem('simTravelHidden'); if (v != null) return v === '1'; } catch (e) {} return !!trMem.h; };
  const trSet = h => { trMem.h = h; try { localStorage.setItem('simTravelHidden', h ? '1' : '0'); } catch (e) {} trApply(); };
  const trApply = () => { const h = trGet(); document.documentElement.classList.toggle('notrav', h); const t = nav.querySelector('.trmt'); if (t) t.textContent = h ? 'Show travel bar' : 'Hide travel bar'; };
  const trCss = document.createElement('style'); trCss.textContent = 'html.notrav #bctrav,html.notrav #bmap,html.notrav #rail,html.notrav #trav{display:none!important}'; document.head.appendChild(trCss);
  window.__simTravel = {hidden: trGet, set: trSet}; trApply();
  const trm = nav.querySelector('.trm'); if (trm) trm.onclick = e => { e.preventDefault(); trSet(!trGet()); };
  const opm = nav.querySelector('.opm');
  const opShow = () => { if (window.OrganParts) opm.style.display = ''; }; opShow(); setTimeout(opShow, 1500); setTimeout(opShow, 5000);
  const exm = nav.querySelector('.exm');
  const exShow = () => { if (window.ExamX) exm.style.display = ''; }; exShow(); setTimeout(exShow, 1500); setTimeout(exShow, 5000);
  exm.onclick = e => { e.preventDefault(); nav.classList.remove('on'); btn.setAttribute('aria-expanded', false); window.ExamX?.open(); };
  opm.onclick = e => { e.preventDefault(); nav.classList.remove('on'); btn.setAttribute('aria-expanded', false); window.OrganParts?.list(); };
  // re-read the saved order each time the menu opens (the home page can change it without a reload)
  const soApply = () => { const o = soRd('simOrder'), f = soRd('simFavs'); soO.splice(0, soO.length, ...o); FAV.splice(0, FAV.length, ...f);
    const m = nav.querySelector('.m'), as = [...m.querySelectorAll('a[data-d]')].sort((a, b) => soKey(a.dataset.d) - soKey(b.dataset.d));
    const first = m.querySelector('a:not([data-d])'); as.forEach(a => { m.insertBefore(a, first); const b = a.querySelector('b'), fv = b.querySelector('.fv');
      if (FAV.includes(a.dataset.d) && !fv) b.insertAdjacentHTML('beforeend', ' <em class="fv" aria-label="favorite">★</em>'); else if (!FAV.includes(a.dataset.d) && fv) fv.remove(); }); };
  btn.onclick = e => { e.stopPropagation(); const o = nav.classList.toggle('on'); btn.setAttribute('aria-expanded', o); if (o) soApply(); };
  document.addEventListener('click', e => { if (!nav.contains(e.target)) { nav.classList.remove('on'); btn.setAttribute('aria-expanded', false); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') nav.classList.remove('on'); });
  // sit in the page's own header (or beside the title) so it never covers search boxes, legends or buttons;
  // a page can choose the spot with a data-simnav element. Without any of these it floats top right as before.
  const host = document.querySelector('[data-simnav]') || document.querySelector('body > header, .wrap > header') || document.querySelector('.hud h1')?.parentElement;
  if (host && host.tagName === 'HEADER') {
    // pinned in the header's top right corner, with the header's text kept clear of it
    nav.classList.add('inl'); host.appendChild(nav);
    const cs = getComputedStyle(host); if (cs.position === 'static') host.style.position = 'relative';
    // the gap on the right matches the header's left padding (some pages kept an old 150 px reserve on the right, which squeezed the title on phones)
    // only the lines beside the button make room for it, so the description below the title can use the full width on phones
    const kids = () => [...host.children].flatMap(k => k === nav ? [] : (k.tagName === 'DIV' && k.querySelector('h1') ? [...k.children] : [k]));
    const fit = () => { const pr = parseFloat(cs.paddingLeft) || 0; nav.style.right = pr + 'px'; nav.style.top = (parseFloat(cs.paddingTop) || 0) + 'px';
      host.style.paddingRight = pr + 'px'; const ks = kids(); ks.forEach(k => { k.style.maxWidth = ''; k.style.paddingRight = ''; });
      const nr = nav.getBoundingClientRect();
      for (let pass = 0; pass < 3; pass++) for (const k of ks) { if (k.style.maxWidth) continue; const r = k.getBoundingClientRect(); if (r.top < nr.bottom + 2 && r.bottom > nr.top - 2 && r.right > nr.left - 12) { k.style.maxWidth = Math.max(80, Math.floor(nr.left - 12 - r.left)) + 'px'; k.style.paddingRight = '0'; } }
      if (!ks.length) host.style.paddingRight = (pr + nav.offsetWidth + 12) + 'px'; };
    fit(); addEventListener('resize', () => { host.style.paddingRight = ''; fit(); });
  }
  else if (host) { nav.classList.add('inl', 'left'); host.appendChild(nav); }
  else (document.body || document.documentElement).appendChild(nav);
  // Always reachable: whenever the menu button above is scrolled away, hidden with its panel, covered or off screen,
  // a small floating "Simulators" button appears in the top corner and opens the same menu.
  const fl = document.createElement('button'); fl.id = 'simnavfl'; fl.type = 'button'; fl.title = 'Simulators and home';
  fl.setAttribute('aria-label', 'Simulators and home'); fl.innerHTML = '🏠 <span>Simulators</span>';
  const fst = document.createElement('style');
  fst.textContent = `#simnavfl{position:fixed;top:calc(8px + env(safe-area-inset-top,0px));right:calc(8px + env(safe-area-inset-right,0px));z-index:10000;display:none;
background:rgba(12,18,24,.94);color:#e6eef4;border:1px solid #2bc4e0;border-radius:20px;padding:6px 11px;font:13.5px system-ui,-apple-system,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5)}
#simnavfl.on{display:block}@media(max-width:600px){#simnavfl span{display:none}#simnavfl{padding:7px 10px;font-size:16px}
body:has(#simnavfl.on.tr) aside .tabs{padding-right:52px!important}}
#simnav.float{position:fixed!important;z-index:10001;width:0;height:0}
#simnav.cov{visibility:hidden!important;pointer-events:none!important}#simnav.float>button{display:none}#simnav.float .m{top:0;left:0;right:auto}`;
  document.head.appendChild(fst); document.body.appendChild(fl);
  const home = { parent: nav.parentNode, next: nav.nextSibling };
  const shown = () => {
    if (nav.classList.contains('float')) return false;
    const r = btn.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 2 || r.top > innerHeight - 2 || r.right < 2 || r.left > innerWidth - 2) return false;
    const el = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
    return !!el && (btn.contains(el) || el === btn);
  };
  // Is a card, panel or popup lying over the spot where the button sits?
  const ok = el => el && el !== nav && !nav.contains(el) && !el.contains(nav) && el !== fl && !fl.contains(el) && el.tagName !== 'CANVAS' && el.tagName !== 'VIDEO';
  // Looking at every element of the page for this took 11 to 44 ms twice a second, a hitch in every movement (2026-12-29). Now nine points
  // of the button are asked what lies there: a box of 80 by 30 always covers one of them. Boxes that let a touch through (messages) do
  // not answer to that, so they are looked up in small portions, 250 elements each time.
  let thin = [], found = [], every = null, at = 0;
  const seek = () => {
    if (!every || at >= every.length) { if (every) thin = found; found = []; every = document.body.getElementsByTagName('*'); at = 0; }
    for (const to = Math.min(every.length, at + 250); at < to; at++) { const el = every[at]; if (!el || !ok(el) || el.closest('#labels,aside *')) continue; const cs = getComputedStyle(el); if (cs.pointerEvents === 'none' && /fixed|absolute|sticky/.test(cs.position)) found.push(el); }
  };
  const covered = r => {
    if (!r || r.width < 2) return false;
    const pad = 4, L = r.left - pad, R = r.right + pad, T = r.top - pad, B = r.bottom + pad, W = innerWidth, H = innerHeight, S = new Set(thin);
    const over = el => {
      if (!ok(el) || el.contains(btn)) return false;
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' && cs.position !== 'absolute' && cs.position !== 'sticky') return false;
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.1) return false;
      const q = el.getBoundingClientRect();
      if (q.width < 80 || q.height < 30 || q.right <= L || q.left >= R || q.bottom <= T || q.top >= B) return false;
      // something you can read: a filled box, a picture or a border (not an invisible layout layer)
      const bg = cs.backgroundColor.match(/[\d.]+/g), alpha = !bg ? 0 : bg.length > 3 ? +bg[3] : 1;
      return !(alpha < 0.3 && cs.backgroundImage === 'none' && !(parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none'));
    };
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = L + 1 + (R - L - 2) * i / 2, y = T + 1 + (B - T - 2) * j / 2; for (const el of document.elementsFromPoint(Math.max(0, Math.min(W - 1, x)), Math.max(0, Math.min(H - 1, y)))) S.add(el); }
    for (const el of S) if (el.isConnected && over(el)) return true;
    return false;
  };
  // Always on screen (Alex, 2026-12-30: "simulator main menu button disappears sometimes"): when a pop-up or panel lies over the button in
  // the header, or it is scrolled away, the floating one shows instead, in the first corner where it hides no button, search box or title.
  const spots = () => { const w = fl.offsetWidth || 120, h = fl.offsetHeight || 34, W = document.documentElement.clientWidth, H = innerHeight, r = W - 8 - w, m = (W - w) / 2, b = H - h - 8;
    return [[r, 8], [8, 8], [m, 8], [8, b], [r, b], [m, b], [8, H * .3], [r, H * .3], [8, H * .55], [r, H * .55]].map(([x, y]) => [Math.max(4, Math.round(x)), Math.max(4, Math.round(y)), w, h]); };
  const cost = ([x, y, w, h]) => { let c = 0; const seen = new Set();
    for (const dx of [2, w / 2, w - 2]) for (const dy of [2, h / 2, h - 2]) { const el = document.elementsFromPoint(x + dx, y + dy).find(e => e !== fl && !fl.contains(e) && !nav.contains(e)); if (!el || seen.has(el)) continue; seen.add(el);
      if (el.closest('button,a,input,select,textarea,summary,[role=button],[role=tab]')) c += 10; else if (el.tagName === 'CANVAS' || el === document.body || el === document.documentElement) continue; else c += [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()) ? 3 : .5; }
    // names and numbers drawn over the 3D view let taps through, so elementsFromPoint does not see them
    for (const e of document.querySelectorAll('#vit,#hud>*,#chip,#look,#clock,#ttl,#mon,#legend,#labels>*,.lbl')) { const q = e.getBoundingClientRect(); if (q.width && q.left < x + w && q.right > x && q.top < y + h && q.bottom > y) { c += 3; if (c > 40) break; } }
    return c; };
  let at0 = 0;
  const put = () => { const L = spots(), now = cost(L[at0] || L[0]); if (now >= 3 || at0) { let best = 0, bc = 1e9; L.forEach((p, i) => { const c = cost(p) + i * .1; if (c < bc) { bc = c; best = i; } }); if (at0 !== best && bc < now - .4) at0 = best; }
    const [x, y] = L[at0]; fl.style.left = x + 'px'; fl.style.top = y + 'px'; fl.style.right = 'auto'; fl.classList.toggle('tr', at0 === 0); };
  const check = () => {
    if (nav.classList.contains('float')) { fl.classList.add('on'); return; }
    if (nav.classList.contains('on')) { nav.classList.remove('cov'); fl.classList.remove('on'); return; }
    const seen = shown(), hid = seen && covered(btn.getBoundingClientRect());
    nav.classList.toggle('cov', hid);
    if (seen && !hid) { fl.classList.remove('on'); at0 = 0; return; }
    fl.classList.add('on'); put();
  };
  fl.onclick = e => {
    e.stopPropagation();
    if (nav.classList.contains('float') && nav.classList.contains('on')) { close(); return; }
    const r = fl.getBoundingClientRect(), down = r.top < innerHeight / 2, lf = Math.max(8, Math.min(innerWidth - 262, r.right - 250));
    home.css = nav.style.cssText; nav.classList.add('float', 'on'); nav.style.left = lf + 'px'; nav.style.right = 'auto'; nav.style.top = (down ? r.bottom + 6 : 8) + 'px'; document.body.appendChild(nav); btn.setAttribute('aria-expanded', true); soApply(); check();
  };
  const close = () => {
    nav.classList.remove('on'); btn.setAttribute('aria-expanded', false);
    if (nav.classList.contains('float')) { nav.classList.remove('float'); nav.style.cssText = home.css || ''; home.parent.insertBefore(nav, home.next && home.next.parentNode === home.parent ? home.next : null); }
    check();
  };
  // the open menu always fits the screen and scrolls to its last entry (phones: it opens above every panel and sheet,
  // since the header copy can sit under the side panel, the case sheet or the pop-ups)
  const m = nav.querySelector('.m');
  const fitM = () => { if (!nav.classList.contains('on')) return; m.style.maxHeight = ''; const vh = window.visualViewport ? visualViewport.height : innerHeight;
    m.style.maxHeight = Math.max(160, vh - Math.max(0, m.getBoundingClientRect().top) - 10) + 'px'; };
  btn.onclick = e => {
    e.stopPropagation();
    if (nav.classList.contains('on')) { close(); return; }
    if (innerWidth <= 760 || covered(btn.getBoundingClientRect())) { fl.onclick(e); fitM(); return; }
    nav.classList.add('on'); btn.setAttribute('aria-expanded', true); fitM();
  };
  const flc = fl.onclick; fl.onclick = e => { flc(e); fitM(); };
  addEventListener('resize', fitM); if (window.visualViewport) visualViewport.addEventListener('resize', fitM);
  document.addEventListener('click', e => { if (!nav.contains(e.target) && e.target !== fl && !fl.contains(e.target)) close(); }, true);
  addEventListener('scroll', check, true); addEventListener('resize', check); setInterval(() => { if (document.hidden) return; seek(); check(); }, 500); setTimeout(check, 300);
})();

// Side panel resizer for every simulator: a visible grip on the left edge of the side panel. Drag it (mouse or finger)
// to make the panel wider or narrower; double-click or double-tap resets it. Pages with their own #asplit keep theirs,
// which this makes visible too. Only on layouts where the panel sits beside the 3D view (wide screens).
(() => {
  if (window.__panelGrip) return; window.__panelGrip = 1;
  const st = document.createElement('style');
  st.textContent = `#pgrip{position:fixed;z-index:9990;width:14px;cursor:col-resize;touch-action:none;display:none;align-items:center;justify-content:center}
#pgrip i,#asplit::after,body:not(.drawer) .agrip::after{content:"";display:block;width:4px;height:46px;border-radius:3px;background:repeating-linear-gradient(0deg,#5b8fa3 0 3px,transparent 3px 6px);opacity:.75}
#pgrip:hover i,#pgrip.on i,#asplit:hover::after,body:not(.drawer) .agrip:hover::after{opacity:1;background:repeating-linear-gradient(0deg,#2bc4e0 0 3px,transparent 3px 6px)}
#pgrip.on{background:rgba(43,196,224,.12)}#asplit{display:flex;align-items:center;justify-content:center}body.float #asplit{display:none}`;
  document.head.appendChild(st);
  const own = document.getElementById('asplit');
  if (own) { own.addEventListener('pointercancel', () => own.dispatchEvent(new PointerEvent('pointerup'))); return; }
  const key = 'panelW:' + location.pathname;
  const find = () => { for (const a of document.querySelectorAll('aside')) { const p = a.parentElement; if (p && getComputedStyle(p).display === 'grid' && p.lastElementChild === a) return a; } return null; };
  let aside = null, grid = null;
  const g = document.createElement('div'); g.id = 'pgrip'; g.title = 'Drag to resize the panel (double-click to reset)'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<i></i>';
  const cols = () => getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
  // the width goes in a stylesheet rule (not an inline style) so the page's own full-view, hide-panel and phone layouts still win
  const rule = document.createElement('style'); document.head.appendChild(rule); let W = 0;
  const apply = w => { W = Math.round(w); rule.textContent = `@media (min-width:961px){.__pw{grid-template-columns:minmax(0,1fr) ${W}px}}`; grid.classList.add('__pw'); dispatchEvent(new Event('resize')); };
  const recheck = () => { if (!grid || !W) return; grid.classList.remove('__pw'); const two = cols() === 2; if (two) grid.classList.add('__pw'); };
  const place = () => {
    aside = aside && aside.isConnected ? aside : find(); if (!aside) { g.style.display = 'none'; return; } grid = aside.parentElement;
    const r = aside.getBoundingClientRect(), vis = !aside.querySelector('.agrip') && r.width > 120 && r.height > 120 && getComputedStyle(aside).display !== 'none' && cols() === 2 && innerWidth > 760;
    if (!vis) { g.style.display = 'none'; return; }
    const top = Math.max(r.top, 0), bot = Math.min(r.bottom, innerHeight);
    Object.assign(g.style, {display:'flex', left:(r.left - 7) + 'px', top:top + 'px', height:Math.max(40, bot - top) + 'px'});
  };
  const init = () => { if (!document.body) return setTimeout(init, 100); document.body.appendChild(g);
    aside = find(); if (aside) { grid = aside.parentElement; const s = +localStorage.getItem(key); if (s > 200 && cols() === 2 && innerWidth > 760) apply(Math.min(s, innerWidth * 0.65)); }
    place(); };
  let d = null;
  g.addEventListener('pointerdown', e => { if (!aside) return; d = {x:e.clientX, w:aside.getBoundingClientRect().width}; g.classList.add('on'); try { g.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
  g.addEventListener('pointermove', e => { if (!d) return; const w = Math.max(260, Math.min(innerWidth * 0.65, d.w - (e.clientX - d.x))); apply(w); place(); });
  const end = () => { if (!d) return; d = null; g.classList.remove('on'); localStorage.setItem(key, Math.round(aside.getBoundingClientRect().width)); place(); };
  g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end); g.addEventListener('lostpointercapture', end);
  g.addEventListener('dblclick', () => { if (!grid) return; W = 0; grid.classList.remove('__pw'); rule.textContent = ''; localStorage.removeItem(key); dispatchEvent(new Event('resize')); setTimeout(place, 50); });
  addEventListener('resize', e => { if (e.isTrusted) recheck(); requestAnimationFrame(place); }); addEventListener('scroll', place, true); setInterval(place, 700);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

// on computers the main grid (3D view + side panel) fits the window height exactly: some pages assumed a shorter title bar,
// which pushed the view buttons or the bottom of the panel just below the window edge
(() => {
  if (window.__fitWrap) return; window.__fitWrap = 1;
  const rule = document.createElement('style'); rule.id = 'fitwrap';
  const find = () => { for (const a of document.querySelectorAll('aside')) { const p = a.parentElement; if (p && getComputedStyle(p).display === 'grid' && p.lastElementChild === a) return p; } return null; };
  let last = '', was = '';
  const fit = () => {
    const g = find(); if (!g || innerWidth <= 960) { if (last) { rule.textContent = ''; last = ''; } return; }
    if (!rule.isConnected) document.head.appendChild(rule); const b = g.getBoundingClientRect(), k = [b.top + scrollY, b.height, innerHeight, innerWidth, g.className].join(); if (k === was) return; const keep = () => { const q = g.getBoundingClientRect(); was = [q.top + scrollY, q.height, innerHeight, innerWidth, g.className].join(); };
    g.classList.remove('__fitw'); const r = g.getBoundingClientRect(), top = r.top + scrollY, H = innerHeight;
    // only grids meant to fill the window (their height is close to it) and that spill past the bottom
    if (r.height < H * 0.6 || r.height > H + 40 || top + r.height <= H + 1 || top > H * 0.4) { keep(); return; }
    const h = Math.max(480, Math.floor(H - top - 8)); const css = `@media (min-width:961px){.__fitw{height:${h}px!important;min-height:0!important}}`;
    if (css !== last) { rule.textContent = css; last = css; }
    g.classList.add('__fitw'); keep(); if (Math.abs(r.height - h) > 2) dispatchEvent(new Event('resize'));
  };
  let t = 0; const later = () => { clearTimeout(t); t = setTimeout(fit, 120); };
  addEventListener('resize', e => { if (e.isTrusted) later(); });
  const go = () => { fit(); setTimeout(fit, 800); setTimeout(fit, 2500); setInterval(() => { if (!document.hidden) fit(); }, 3000); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

// text always fits its box: long button labels, headings and list items wrap inside narrow or resized panels instead of spilling out or being cut off
(function () {
  if (document.getElementById('fitcss')) return;
  var st = document.createElement('style'); st.id = 'fitcss';
  st.textContent = 'aside .btn,aside button:not(.tab):not([role=tab]){white-space:normal;overflow-wrap:break-word;max-width:100%}' +
    'aside li,aside p,aside h2,aside h3,aside h4,aside td,aside th,aside label,aside summary{overflow-wrap:break-word}' +
    'body.drawer aside{overflow-x:hidden!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch}body.drawer aside>.tabs{position:sticky;top:0;z-index:4;background:var(--panel,#0e151b)}' +   // full view on a phone: the menu drawer scrolls
    'details.grp summary{flex-wrap:wrap}details.grp summary>*{min-width:0}' +
    'aside .tabs{flex-wrap:wrap;overflow-x:visible;row-gap:0}aside .tabs>button,aside .tabs>.tab{flex:1 0 auto;white-space:nowrap}' +  // tabs wrap to a second row rather than hiding off the edge

    '#expanel .hd b{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;line-height:1.2}';
  (document.head || document.documentElement).appendChild(st);
})();

// offline cache (sw.js at the site root): repeat visits load from the phone instead of the network
(function () {
  if (!('serviceWorker' in navigator) || !/github\.io$|\.workers\.dev$|\.pages\.dev$|\.evbohealth\.com$|^localhost$|^127\./.test(location.hostname)) return;
  var root = location.pathname.replace(/\/(brain-sim|musculoskeletal|heart|lungs|nervous-system|vascular|reproductive|digestive|renal|endocrine|blood|surgery|senses|whole)(\/.*)?$/, '/').replace(/[^\/]*$/, '');
  function go() {
    navigator.serviceWorker.register(root + 'sw.js', {scope: root}).then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
      // first visit: the files this page already loaded were not seen by the cache yet, so hand it their addresses
      var urls = [location.href].concat(performance.getEntriesByType('resource').map(function (e) { return e.name; }));
      if (reg.active) reg.active.postMessage({cache: urls.filter(function (u) { return u.indexOf(location.origin) === 0; })});
    }).catch(function () {});
  }
  if (document.readyState === 'complete') setTimeout(go, 1500); else addEventListener('load', function () { setTimeout(go, 1500); });
})();

// slow-load note: says whether the network or the computer's graphics is the bottleneck (shown only when something is slow)
(function () {
  var tries = 0;
  function check() {
    try {
      var big = performance.getEntriesByType('resource').filter(function (e) { return /\.(mpk|bin)(\?|$)|bin\.js/.test(e.name) && e.responseEnd > 0; })
        .sort(function (a, b) { return (b.encodedBodySize || b.transferSize || 0) - (a.encodedBodySize || a.transferSize || 0); })[0];
      if (!big && ++tries < 30) return setTimeout(check, 2000);
      var rend = 'unknown';
      try { var c = document.createElement('canvas'), gl = c.getContext('webgl'); if (gl) { var ri = gl.getExtension('WEBGL_debug_renderer_info'); rend = ri ? gl.getParameter(ri.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); var lc = gl.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); } else rend = 'none'; } catch (e) {}
      var soft = rend === 'none' || /swiftshader|llvmpipe|software|basic render|microsoft basic/i.test(rend);
      var secs = big ? (big.responseEnd - big.startTime) / 1000 : 0, mb = big ? (big.encodedBodySize || big.transferSize || 0) / 1e6 : 0;
      var fromCache = big && big.transferSize === 0;
      var slowNet = !fromCache && secs > 8, msg = [];
      var light = window.__lite && window.__lite.on, none = rend === 'none';
      if (none) msg.push('This browser cannot show 3D at all (WebGL is off), so this simulator cannot open here. ' +
        'Try Microsoft Edge or Chrome, and in Settings &rarr; System turn on <i>Use graphics acceleration when available</i>, then restart the browser. On a work computer IT may have to allow it.');
      else if (soft) msg.push('This browser is drawing 3D <b>without the graphics card</b>. ' + (light ? 'Light mode is on: the picture moves more slowly and is a little softer while it moves, and is sharp when still.' : 'The 3D view will be slow.') + ' For smoother 3D, ' +
        'Chrome or Edge: Settings &rarr; System &rarr; turn on <i>Use graphics acceleration when available</i>, then restart the browser. On a work computer this may be locked by IT.');
      if (slowNet) msg.push('The 3D model (' + mb.toFixed(1) + ' MB) took <b>' + Math.round(secs) + ' s</b> to download (' + (mb / secs).toFixed(2) + ' MB/s), so the <b>network</b> is slow here (work networks often filter downloads). ' +
        'After the first visit it opens from this device&rsquo;s copy.');
      if (!msg.length) return;
      // a small banner that never covers the controls: tap it to read why, × to dismiss (remembered for this browser)
      if (localStorage.getItem('anat.slownote') === (soft ? 'gpu' : 'net')) return;
      var d = document.createElement('div'), open = false;
      d.setAttribute('role', 'status');
      d.style.cssText = 'position:fixed;left:8px;' + (innerWidth <= 600 ? 'bottom:calc(env(safe-area-inset-bottom,0px) + 8px);' : 'top:calc(env(safe-area-inset-top,0px) + 6px);') + 'max-width:min(420px,calc(100vw - 170px));z-index:99999;background:rgba(29,38,51,.96);color:#e8eef5;border:1px solid #f2a33a;border-radius:999px;padding:4px 30px 4px 10px;font:12.5px/1.35 system-ui,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.45);cursor:pointer';
      var head = document.createElement('div'); head.innerHTML = '<b style="color:#f2a33a">&#9888; ' + (none ? 'No 3D' : 'Slow ' + (soft ? '3D' : 'download')) + '</b> <u style="opacity:.8">why?</u>';
      var body = document.createElement('div'); body.style.cssText = 'display:none;margin-top:6px;max-height:50vh;overflow:auto';
      body.innerHTML = msg.join('<br><br>') + '<div style="opacity:.6;font-size:11px;margin-top:6px">Graphics: ' + String(rend).replace(/[<>&]/g, '') + '</div>';
      d.appendChild(head); d.appendChild(body);
      setTimeout(function () { if (open || !d.isConnected) return; head.innerHTML = '<b style="color:#f2a33a">&#9888;</b>'; d.title = 'Slow ' + (soft ? '3D' : 'download') + ': tap to read why'; d.style.padding = '3px 22px 3px 7px'; d.style.top = 'auto'; d.style.bottom = 'calc(env(safe-area-inset-bottom,0px) + 6px)'; d.style.left = '6px'; d.style.opacity = '.8'; d.style.zIndex = '70'; head.onclick = null; d.addEventListener('click', function () { if (open) head.innerHTML = '<b style="color:#f2a33a">&#9888; ' + (none ? 'No 3D' : 'Slow ' + (soft ? '3D' : 'download')) + '</b>'; }); }, 6000);
      d.onclick = function (ev) { if (ev.target === x) return; open = !open; body.style.display = open ? 'block' : 'none'; d.style.borderRadius = open ? '10px' : '999px'; d.style.padding = open ? '8px 30px 10px 12px' : '4px 30px 4px 10px'; d.style.maxWidth = open ? 'min(420px,calc(100vw - 16px))' : 'min(420px,calc(100vw - 170px))'; d.style.opacity = '1'; };
      var x = document.createElement('button'); x.textContent = '×'; x.setAttribute('aria-label', 'Dismiss');
      x.style.cssText = 'position:absolute;top:0;right:4px;background:none;border:0;color:#e8eef5;font-size:19px;line-height:26px;cursor:pointer;padding:0 4px';
      x.onclick = function () { try { localStorage.setItem('anat.slownote', soft ? 'gpu' : 'net'); } catch (e) {} d.remove(); }; d.appendChild(x); document.body.appendChild(d); if (none) d.onclick({target: d});
      setTimeout(function () { if (!open && d.parentNode) { d.style.transition = 'opacity .6s'; d.style.opacity = '.55'; } }, 8000);
    } catch (e) {}
  }
  if (document.readyState === 'complete') setTimeout(check, 2500); else addEventListener('load', function () { setTimeout(check, 2500); });
})();

// Study dock: the study tools ("🧭 Start here", "🔬 Anatomy and physiology", "📝 Exam review", and the buttons other
// shared scripts add: 3D molecules, What's happening, Insertion cutaways, ECMO types, More 3D anatomy) sit in ONE row right
// under the side menu's tabs in every simulator, on every tab (2026-12-21, same place everywhere; the heart's own
// .studyrow already sat there). The row is open on the Cases list, where a session starts, and folds to one line
// ("📚 Study tools (8) ▾") on every other tab and while a case is open, so the case name stays at the top of the menu.
// Tapping the line opens or folds it, and that choice is remembered per simulator.
// The floating #opbtn / #exbtn stay in the page (hidden) so every other way of opening the panels still works.
(function () {
  if (window.__sdock) return; window.__sdock = 1;
  var SIMS = ['brain-sim', 'heart', 'lungs', 'musculoskeletal', 'nervous-system', 'vascular', 'digestive', 'renal', 'reproductive', 'endocrine', 'blood', 'surgery', 'senses', 'whole'];
  var here = SIMS.find(function (s) { return location.pathname.indexOf('/' + s + '/') >= 0; });
  if (!here) return;
  var st = document.createElement('style');
  st.textContent = '#opbtn,#exbtn{display:none!important}' +
    '.sdock{display:flex;gap:6px;margin:8px 0 8px;padding:0 0 8px;border-bottom:1px solid rgba(120,150,170,.25)}' +
    '.sdock button{flex:1 1 0;min-width:0;min-height:36px;border-radius:9px;background:#10202a;color:#e6eef4;border:1px solid #2bc4e0;' +
    'font:600 13.5px system-ui,-apple-system,sans-serif;cursor:pointer;white-space:nowrap;padding:6px 8px}' +
    '.sdock{flex-wrap:wrap}.sdock button{flex:1 1 auto;min-width:max-content}' +
    '.sdock button.ex{border-color:#f0b54a}.sdock button:hover{background:#163244}.sdock button.ex:hover{background:#3a2c12}' +
    // the row is a direct child of the side menu, between the tabs and the open tab's content
    'aside>.sdock{flex:0 0 auto;margin:8px 12px 0;padding-bottom:8px}aside.panel>.sdock{margin:10px 10px 2px}' +
    // fold line
    '.sdock>.tdtg,.studyrow>.tdtg{flex:1 1 100%!important;width:100%;background:transparent!important;border:1px dashed #3a5063!important;color:#a9bccb!important;border-radius:9px;padding:6px 10px;cursor:pointer;font:600 13px/1.2 system-ui,-apple-system,sans-serif;text-align:left;min-height:34px;margin:0}' +
    '.sdock>.tdtg:hover,.studyrow>.tdtg:hover{border-color:#2bc4e0!important;color:#e6eef4!important}' +
    '.tddock:not(.tdf)>.tdtg{flex:0 0 auto!important;width:auto;border-style:solid!important;font-weight:400;font-size:12px;padding:3px 8px;min-height:0}' +
    '.tddock.tdf>*:not(.tdtg){display:none!important}.tddock.tdf{padding-bottom:6px}' +
    // the same button order in every simulator, whatever order the scripts that add them load in
    '.tddock>.tdtg{order:0}.tddock>.gd{order:1}.tddock>.op,.studyrow>button:not([class]){order:2}.tddock>.ex{order:3}.tddock>.cv{order:4}.tddock>.m3{order:5}.tddock>.cutdock{order:6}.tddock>.ecbtn{order:7}.tddock>.x3btn{order:8}';
  document.head.appendChild(st);
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function vis(e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }
  function make() {
    var d = document.createElement('div'); d.className = 'sdock';
    d.innerHTML = '<button type="button" class="op" title="Every organ broken into parts, layers and cells, plus how it all works (physiology), with real images">🔬 Anatomy and physiology</button>' +
      '<button type="button" class="ex" title="Exam review: every question for this simulator, by topic, with rationales">📝 Exam review</button>';
    d.querySelector('.op').onclick = function () { var b = document.getElementById('opbtn'); if (b) b.click(); else if (window.OrganParts) window.OrganParts.list(); };
    d.querySelector('.ex').onclick = function () { var b = document.getElementById('exbtn'); if (b) b.click(); else if (window.ExamX) window.ExamX.open(); };
    return d;
  }
  var dock = null, own = false;
  function place() {
    var tabs = document.querySelector('aside .tabs'); if (!tabs) return;
    if (!dock) { dock = document.querySelector('aside > .studyrow'); own = !!dock; if (!dock) dock = make(); }
    if (!own) {
      dock.querySelector('.op').style.display = window.OrganParts || document.getElementById('opbtn') ? '' : 'none';
      dock.querySelector('.ex').style.display = window.ExamX || document.getElementById('exbtn') ? '' : 'none';
      if (tabs.nextElementSibling !== dock) tabs.after(dock);
    }
    fold();
  }
  // open on the Cases list (and during the Start here tour, which points at these buttons); one line everywhere else
  function onList() {
    if (document.querySelector('aside .ctab[aria-selected=true], aside .tabs .ctab.on')) return false;
    return !!document.querySelector('aside .tab[data-p=cases][aria-selected=true], aside .tab[data-p=pS][aria-selected=true], aside .tabs button[data-t=scen].on');
  }
  var KEY = 'studydock:' + here;
  function fold() {
    if (!dock) return;
    var tg = dock.querySelector(':scope > .tdtg');
    if (!tg) { tg = document.createElement('button'); tg.type = 'button'; tg.className = 'tdtg'; dock.classList.add('tddock'); dock.insertBefore(tg, dock.firstChild);
      tg.onclick = function (e) { e.stopPropagation(); put(KEY, dock.classList.contains('tdf') ? '0' : '1'); mem = dock.classList.contains('tdf') ? '0' : '1'; fold(); }; }
    else if (dock.firstElementChild !== tg) dock.insertBefore(tg, dock.firstChild);
    var pref = get(KEY) || mem, n = 0, kids = dock.children;
    for (var i = 0; i < kids.length; i++) if (kids[i] !== tg && kids[i].style.display !== 'none') n++;
    var f = !vis(document.getElementById('gdcard')) && n > 1 && (pref == null ? !onList() : pref === '1');
    if (dock.classList.contains('tdf') !== f) dock.classList.toggle('tdf', f);
    var t = f ? '📚 Study tools (' + n + ') ▾' : '▴ Fold';
    if (tg.textContent !== t) { tg.textContent = t; tg.title = f ? 'Start here, Anatomy and physiology, Exam review, 3D molecules, cutaways and What\'s happening' : 'Fold the study tools to one line'; }
    tg.setAttribute('aria-expanded', f ? 'false' : 'true');
  }
  var mem = null;
  function start() {
    place(); setInterval(place, 400);
    addEventListener('click', function () { setTimeout(fold, 30); }, true);
  }
  window.StudyDock = {fold: fold, get el() { return dock; }};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

// Phone readability (2026-12-18): Alex found text too small on the phone and disliked sideways-scrolling button rows.
//  1. Text size: every bit of page text (not 3D-canvas drawings) is kept at or above a minimum size, 13 px on phones,
//     and the "Aa Text size" choice in the Simulators menu (Normal / Large / Extra large) scales it up further. Remembered.
//  2. Button rows never scroll sideways: any row of buttons that would hide some off the edge wraps onto more lines.
//  3. Small tap targets (Bigger/Hide, Hide vitals, travel-bar ✕) grow to a finger-friendly size on phones.
(function () {
  if (window.__readable) return;
  var KEY = 'simTextSize', STEPS = [{id: 'n', t: 'Normal', k: 1}, {id: 'l', t: 'Large', k: 1.15}, {id: 'x', t: 'Extra large', k: 1.3}];
  // (kept, not asked again for every changed word: innerWidth makes the browser lay out the page, 2026-12-29)
  var mem = 'n', kept = null, narrow = null; function get() { if (kept === null) { try { kept = localStorage.getItem(KEY) || mem; } catch (e) { kept = mem; } } return kept; }
  addEventListener('resize', function () { narrow = null; }, true); addEventListener('storage', function () { kept = null; }); addEventListener('pageshow', function () { kept = narrow = null; });
  function step() { var g = get(); return STEPS.filter(function (s) { return s.id === g; })[0] || STEPS[0]; }
  function phone() { if (narrow === null) narrow = Math.min(innerWidth, screen.width || innerWidth) <= 600; return narrow; }
  function minPx() { var k = step().k; return Math.round((phone() ? 13 : 11.5) * (k > 1 ? k : 1) * 2) / 2; }
  var css = document.createElement('style'); css.id = 'readcss';
  // known sideways rows in each sim (heart #tools/#views/#cuts, lungs #lens, kidney #lvbar/#travel, endocrine/vascular/nerves #views ...)
  var ROWS = '#views,#cuts,#tools,#travel,#lvbar,#lens,#cutrow,#monrow,#qtx';
  css.textContent =
    ROWS.split(',').map(function (s) { return 'body ' + s; }).join(',') + ',.__rw{flex-wrap:wrap!important;overflow-x:visible!important;row-gap:6px}' +
    // phones: Safari must not resize text on its own when the phone turns, and it zooms the whole page in when a box with
    // text under 16px is tapped, so everything looks bigger afterwards
    'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}' +
    '@media (hover:none) and (pointer:coarse){input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]),select,textarea{font-size:max(16px,1em)!important}}' +
    '@media (max-width:600px){' +
      '.bcv-ctl button,#monbox>button,.monx,.monq{min-height:32px!important;font-size:13px!important;padding:4px 10px!important}' +
      '#bctrav .bt-kill,#bctrav .bt-fold{min-width:30px!important;min-height:30px!important;font-size:15px!important}' +
      '#travel select,#travel .btn{font-size:14px}#travel input[type=range]{flex:1 1 100%!important;min-width:0!important;order:9}' +
    '}';
  (document.head || document.documentElement).appendChild(css);
  // ---- 1. minimum text size ----
  var SKIP = /^(SCRIPT|STYLE|CANVAS|svg|SVG|PATH|TEXT|TSPAN|NOSCRIPT|TEMPLATE|OPTION|IFRAME|VIDEO|IMG|BR)$/i;
  function ownText(e) { for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true; return false; }
  // original sizes live in a WeakMap, never in attributes: other shared code keys buttons by their data- attributes (viewfav.js)
  var BASE = new WeakMap(), SET = new WeakSet();
  function fix(e) {
    if (SKIP.test(e.tagName) || e.closest('svg')) return;
    var base = BASE.get(e); if (base == null) return;
    var k = step().k, want = Math.max(base * k, minPx());
    if (Math.abs(want - base) < 0.25) { if (SET.has(e)) { e.style.removeProperty('font-size'); SET.delete(e); } return; }
    var v = want.toFixed(1) + 'px'; if (e.style.getPropertyValue('font-size') === v) return;
    e.style.setProperty('font-size', v, 'important'); SET.add(e);
  }
  // Measure original sizes first, with any text we already enlarged put back for a moment. Otherwise text inside enlarged
  // text (a bold word in a list) inherits the big size and gets enlarged a second time.
  function measure(list) {
    var need = list.filter(function (e) { return !BASE.has(e) && !SKIP.test(e.tagName) && ownText(e) && !e.closest('svg'); }); if (!need.length) return;
    var lift = new Map();
    function up(e) { if (SET.has(e) && !lift.has(e)) lift.set(e, e.style.getPropertyValue('font-size')); }
    list.forEach(up); for (var a = list[0].parentElement; a; a = a.parentElement) up(a);
    lift.forEach(function (v, e) { e.style.removeProperty('font-size'); });
    need.forEach(function (e) { var fs = parseFloat(getComputedStyle(e).fontSize); if (fs) BASE.set(e, fs); });
    lift.forEach(function (v, e) { if (v) e.style.setProperty('font-size', v, 'important'); });
  }
  function walk(root) {
    if (root.nodeType !== 1) { var p = root.parentElement; if (p) { measure([p]); fix(p); } return; }
    if (root.id === 'readcss' || SKIP.test(root.tagName)) return;
    var els = [root].concat([].slice.call(root.getElementsByTagName('*'))); measure(els); els.forEach(fix);
  }
  // ---- 2. rows of buttons that would scroll sideways wrap instead ----
  var CTL = /^(BUTTON|SELECT|INPUT|A|LABEL)$/;
  function rows(root) {
    var list = root.querySelectorAll ? root.querySelectorAll('div,nav,span,section,header,footer,form,p') : [];
    for (var i = 0; i < list.length; i++) {
      var e = list[i]; if (e.classList.contains('__rw') || e.children.length < 2 || e.scrollWidth <= e.clientWidth + 4) continue;
      var cs = getComputedStyle(e); if (!/(auto|scroll)/.test(cs.overflowX) || !/flex/.test(cs.display) || cs.flexWrap !== 'nowrap' || cs.flexDirection.indexOf('row') !== 0) continue;
      var c = 0; for (var j = 0; j < e.children.length; j++) { var ch = e.children[j]; if (CTL.test(ch.tagName) || /\b(btn|chip|lab)\b/.test(ch.className)) c++; }
      if (c / e.children.length >= 0.6) e.classList.add('__rw');
    }
  }
  var pend = [], tm = 0, rowTm = 0;
  function flush() { tm = 0; var p = pend; pend = []; for (var i = 0; i < p.length; i++) if (p[i].isConnected) walk(p[i]); }
  function rowSoon() { if (!rowTm) rowTm = setTimeout(function () { rowTm = 0; rows(document.body); }, 700); }
  function all() { walk(document.body); rows(document.body); }
  function start() {
    all();
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) { var a = ms[i].addedNodes; for (var j = 0; j < a.length; j++) if (a[j].id !== 'readcss') pend.push(a[j]); if (ms[i].type === 'characterData' && ms[i].target.parentElement) pend.push(ms[i].target.parentElement); }
      if (pend.length) flush(); rowSoon();   // fix in the same microtask, before the browser paints, so rebuilt text never flashes small
    }).observe(document.body, {childList: true, subtree: true});
    var rz = 0; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(all, 300); });
    // late layout (3D loaded, panels shown): look for sideways rows a few more times
    [1500, 4000, 9000, 20000].forEach(function (t) { setTimeout(function () { rows(document.body); }, t); });
  }
  function set(id) { mem = kept = id; try { localStorage.setItem(KEY, id); } catch (e) {} all(); label(); }
  function label() { var b = document.querySelector('#simnav .tsm b'); if (b) b.textContent = 'Aa Text size: ' + step().t; }
  // menu entry in the Simulators menu: tap to cycle Normal → Large → Extra large
  function addMenu() {
    var m = document.querySelector('#simnav .m'); if (!m || m.querySelector('.tsm')) return !!m;
    var a = document.createElement('a'); a.className = 'tsm'; a.href = '#textsize';
    a.innerHTML = '<i>🔠</i><span><b></b><small>Tap to cycle Normal, Large, Extra large</small></span>';
    a.onclick = function (ev) { ev.preventDefault(); var i = STEPS.map(function (s) { return s.id; }).indexOf(step().id); set(STEPS[(i + 1) % STEPS.length].id); };
    var home = m.querySelector('.home'); m.insertBefore(a, home); label(); return true;
  }
  // ---- 4. 3D name labels never pile on top of each other: when two overlap, the less important one hides until there is room ----
  var lx = document.createElement('style'); lx.textContent = '#labels>.__lbx{visibility:hidden!important}'; (document.head || document.documentElement).appendChild(lx);
  // buttons, color keys and message cards that float over the 3D view: a name label under one of them is hidden instead of
  // showing half its words (2026-12-22). The list is refreshed every second, the boxes are measured each time.
  var over = [], overAt = 0;
  function overlays(box) {
    if (Date.now() - overAt > 1000) {
      overAt = Date.now(); over = []; var st = box.parentElement;
      if (st) for (var i = 0; i < st.children.length; i++) (function dig(e, d) {
        if (e === box || e.id === 'labels' || /^(CANVAS|SVG|STYLE|SCRIPT)$/i.test(e.tagName) || !e.getClientRects().length) return;
        var cs = getComputedStyle(e), w = e.offsetWidth, h = e.offsetHeight; if (cs.visibility === 'hidden' || +cs.opacity < .3) return;
        var solid = /^(BUTTON|SELECT|INPUT)$/.test(e.tagName) || (!/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) && !/rgba\([^)]*, 0?\.[0-3]\d*\)/.test(cs.backgroundColor));
        if (solid && w > 14 && h > 12 && !(w > st.clientWidth * .92 && h > st.clientHeight * .8)) { over.push(e); return; }
        if (d < 4) for (var j = 0; j < e.children.length; j++) dig(e.children[j], d + 1);
      })(st.children[i], 0);
    }
    return over.filter(function (e) { return e.isConnected && e.getClientRects().length; }).map(function (e) { return e.getBoundingClientRect(); });
  }
  setInterval(function () {
    var box = document.getElementById('labels'); if (!box || document.hidden) return;
    var ls = [], kids = box.children;
    for (var i = 0; i < kids.length; i++) { var e = kids[i]; if (e.__nm || e.style.display === 'none' || e.offsetParent === null) { if (e.classList.contains('__lbx')) e.classList.remove('__lbx'); continue; } ls.push(e); }   // (__nm: set by ../names.js, which keeps its names apart itself)
    // pinned, selected, lesion and device labels first, then page order
    var imp = function (e) { return /\b(pin|sel|on|les|dev|hot|cur|deftag|call|warn)\b/.test(e.className) ? 0 : 1; };
    ls.sort(function (a, b) { return imp(a) - imp(b); });
    if (!ls.length) return; var kept = overlays(box), vw = box.getBoundingClientRect();
    // a label that runs off the edge of the 3D view is slid back inside (by its margin: the 3D code sets only the transform)
    // instead of being hidden, so the name of the part a case is about stays readable on a phone (2026-12-26).
    function slide(e, vw) {
      if (e.dataset.nvm === undefined) e.dataset.nvm = parseFloat(getComputedStyle(e).marginLeft) || 0;
      if (e.dataset.nvt === undefined) e.dataset.nvt = parseFloat(getComputedStyle(e).marginTop) || 0;
      var bx = +e.dataset.nvm, by = +e.dataset.nvt;
      e.style.marginLeft = bx + 'px'; e.style.marginTop = by + 'px';
      var r = e.getBoundingClientRect(), dx = 0, dy = 0;
      if (r.width < vw.width - 8) { if (r.left < vw.left + 4) dx = vw.left + 4 - r.left; else if (r.right > vw.right - 4) dx = vw.right - 4 - r.right; }
      if (r.height < vw.height - 8) { if (r.top < vw.top + 2) dy = vw.top + 2 - r.top; else if (r.bottom > vw.bottom - 2) dy = vw.bottom - 2 - r.bottom; }
      if (!dx && !dy) return r;
      e.style.marginLeft = (bx + dx) + 'px'; e.style.marginTop = (by + dy) + 'px';
      return e.getBoundingClientRect();
    }
    ls.forEach(function (e) {
      var r = e.getBoundingClientRect(), hit = false;
      if (r.right > vw.left && r.left < vw.right && r.bottom > vw.top && r.top < vw.bottom && (r.left < vw.left - 3 || r.right > vw.right + 3 || r.top < vw.top - 3 || r.bottom > vw.bottom + 3)) r = slide(e, vw);
      for (var k = 0; k < kept.length && !hit; k++) { var q = kept[k]; hit = r.left < q.right - 2 && r.right > q.left + 2 && r.top < q.bottom - 1 && r.bottom > q.top + 1; }
      if (r.right > vw.left && r.left < vw.right && r.bottom > vw.top && r.top < vw.bottom && (r.left < vw.left - 3 || r.right > vw.right + 3 || r.top < vw.top - 3 || r.bottom > vw.bottom + 3)) hit = true;   // still half outside the view
      e.classList.toggle('__lbx', hit); if (!hit) kept.push(r);
    });
  }, 250);
  // the note, color key and clock over the 3D view sit below the button rows instead of under them (rows wrap on small screens).
  // This is the only code that places them: a second routine moving the kidney key made it jump up and down (2026-12-28).
  var kx = document.createElement('style'); kx.textContent = '#key.__k2{display:grid;grid-template-columns:auto auto;column-gap:12px}'; (document.head || document.documentElement).appendChild(kx);
  setInterval(function () {
    var st = document.getElementById('stage') || (document.getElementById('chip') || {}).parentElement; if (!st || document.hidden) return;
    var S = st.getBoundingClientRect(); if (S.width < 50 || S.bottom < 0 || S.top > innerHeight) return;
    var bs = [].filter.call(st.querySelectorAll('button,select,#focusbar'), function (b) { return b.offsetParent && !b.closest('#labels,#chip,#key,#clock,#pick,.lvslide,[role=dialog]') && b.getBoundingClientRect().top < S.top + S.height * .5; }).map(function (b) { return b.getBoundingClientRect(); });
    ['clock', 'chip', 'key'].forEach(function (id) {
      var e = document.getElementById(id); if (!e || e.dataset.moved || !st.contains(e) || !e.getClientRects().length || getComputedStyle(e).position !== 'absolute') return;
      e.style.removeProperty('top'); if (id === 'key') e.classList.remove('__k2'); var r = e.getBoundingClientRect(), t = r.top, h = r.height, go = true;
      if (r.width < 4 || r.top > S.top + S.height * .5) { return; }
      var clear = function () { t = r.top; h = r.height; go = true; for (var n = 0; go && n < 8; n++) { go = false; bs.forEach(function (q) { if (r.left < q.right - 1 && r.right > q.left + 1 && t < q.bottom - 1 && t + h > q.top + 1) { t = q.bottom + 5; go = true; } }); } };
      clear();
      // a color key too tall for the room left under the buttons uses two columns; it always stays clear of the buttons
      var max = S.top + S.height * .7; if (id === 'key') { max = Infinity; if (t + h > S.bottom - 6) { e.classList.add('__k2'); r = e.getBoundingClientRect(); clear(); } }
      if (t !== r.top && t + h < max) { var v = Math.round(e.offsetTop + t - r.top) + 'px'; e.style.setProperty('top', v, 'important'); bs.push({left: r.left, right: r.right, top: t, bottom: t + h}); } else bs.push(r);
    });
  }, 400);
  window.__readable = {set: set, get: get, refresh: all};
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
  var n = 0, iv = setInterval(function () { if (addMenu() || ++n > 20) clearInterval(iv); }, 500);
})();

// Panel fit (2026-12-21): Alex found labels cut off ("With treatment"), drop-down arrows sitting outside their boxes and
// content that scrolled sideways when a panel was made narrower. Every drop-down now draws its own arrow inside its box,
// and a fit pass (on resize and every few seconds) makes anything inside a side panel or pop-up box fit its width:
// cut-off button labels wrap, sideways-scrolling rows wrap, tables squeeze their columns, images shrink.
(function () {
  if (window.__panelFit) return; window.__panelFit = 1;
  var ARROW = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%239fc3d4' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")";
  var BOX = 'aside,[role=dialog],.pop,#tlbar,#oppanel,#cvpan,#expanel,#m3pan,#scpan,#cwpan,#ddxbox,#pvbox,.hbox,.drag,.card';
  var st = document.createElement('style'); st.id = 'panelfit';
  st.textContent =
    // drop-downs: one arrow, always inside the box, text never runs under it
    'select:not([multiple]):not([size]){-webkit-appearance:none!important;-moz-appearance:none!important;appearance:none!important;background-image:' + ARROW + '!important;background-repeat:no-repeat!important;background-position:right 10px center!important;background-size:12px 8px!important;padding-right:30px!important;text-overflow:ellipsis;max-width:100%;min-width:0}' +
    'select::-ms-expand{display:none}' +
    // treatment / untreated switches: both choices always fit, wrapping onto two lines if the box is narrow
    '.seg:has(>[data-br]),.tlfork,.tbbr .seg{display:flex!important;flex-wrap:wrap;max-width:100%;min-width:0}' +
    '[data-br]{flex:1 1 auto!important;min-width:0!important;max-width:100%;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;height:auto!important;line-height:1.2}' +
    // images, video and tables shrink to the panel instead of pushing it sideways
    BOX.split(',').map(function (s) { return s + ' img'; }).join(',') + '{max-width:100%;object-fit:contain}' +
    BOX.split(',').map(function (s) { return s + ' video'; }).join(',') + '{max-width:100%;height:auto}' +
    '.__tw table{width:100%!important;max-width:100%;table-layout:auto}.__tw td,.__tw th{white-space:normal!important;overflow-wrap:anywhere;word-break:normal;min-width:0!important}' +
    '.__bw{white-space:normal!important;overflow-wrap:anywhere;text-overflow:clip!important;height:auto!important;min-width:0!important;max-width:100%}' +
    'aside pre,[role=dialog] pre{white-space:pre-wrap;overflow-wrap:anywhere}';
  (document.head || document.documentElement).appendChild(st);
  function vis(e) { return e.offsetParent !== null || getComputedStyle(e).position === 'fixed'; }
  // a closed drop-down shows the whole name of what is chosen: it widens as far as its row allows, then its words shrink a little
  var mx = document.createElement('canvas').getContext('2d');
  function fitSelects() {
    var ss = document.querySelectorAll('select:not([multiple]):not([size])');
    for (var i = 0; i < ss.length; i++) {
      var s = ss[i], o = s.options[s.selectedIndex]; if (!o || !s.clientWidth) continue;
      var key = o.text + '|' + s.clientWidth + '|' + (s.parentElement && s.parentElement.clientWidth); if (s.__fk === key) continue;
      s.style.removeProperty('min-width'); s.style.removeProperty('font-size'); s.style.removeProperty('white-space'); s.style.removeProperty('height');
      var cs = getComputedStyle(s), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth) + 2, fs = parseFloat(cs.fontSize);
      mx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; var need = Math.ceil(mx.measureText(o.text).width + pad);
      if (need > s.offsetWidth) {
        var p = s.parentElement, ps = getComputedStyle(p), room = p.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight), wraps = !/flex/.test(ps.display) || ps.flexWrap !== 'nowrap' || p.children.length === 1;
        if (wraps && !s.closest('#stage,.stage')) s.style.setProperty('min-width', Math.min(need, room) + 'px', 'important');
        var w = s.offsetWidth; if (need > w) { var k = (w - pad) / (need - pad); s.style.setProperty('font-size', Math.max(fs * .88, 11, fs * k) + 'px', 'important'); if (k < .88) { s.title = o.text; s.style.setProperty('white-space', 'normal', 'important'); s.style.setProperty('height', 'auto', 'important'); } }   // still too long: it takes two lines
      }
      s.__fk = o.text + '|' + s.clientWidth + '|' + (s.parentElement && s.parentElement.clientWidth);
    }
  }
  function fit(quick) {      // quick: the look every few seconds, which leaves out a box in which nothing has been added and nothing has changed its size
    fitSelects(); var boxes = document.querySelectorAll(BOX), i, j;
    // a toolbar rule makes button rows wrap; a box that stacks its content top to bottom (bones Explore box) must not
    // wrap, or its content jumps into a second column outside the box
    var cols = document.querySelectorAll('#views,#cuts,#tools,#travel,#lvbar,#lens,#cutrow,#monrow,#qtx');
    for (i = 0; i < cols.length; i++) { var cc = getComputedStyle(cols[i]); if (/flex/.test(cc.display) && /^column/.test(cc.flexDirection) && cc.flexWrap !== 'nowrap') cols[i].style.setProperty('flex-wrap', 'nowrap', 'important'); }
    for (i = 0; i < boxes.length; i++) {
      var B = boxes[i]; if (!vis(B)) continue;
      var sig = B.clientWidth + '|' + B.scrollWidth + '|' + B.scrollHeight + '|' + B.getElementsByTagName('*').length; if (quick === true && B.__fsig === sig) continue; B.__fsig = sig;
      // buttons whose label is wider than the button: let the label wrap
      var bs = B.querySelectorAll('button,.btn,summary');
      for (j = 0; j < bs.length; j++) {
        var b = bs[j]; if (b.classList.contains('__bw') || !b.clientWidth) continue;
        if (b.scrollWidth > b.clientWidth + 2 && (b.textContent || '').trim().length > 3) b.classList.add('__bw');
      }
      // titles cut short with "..." show in full, on two lines if needed
      var ts = B.querySelectorAll('b,strong,h2,h3,h4,.title,.ttl');
      for (j = 0; j < ts.length; j++) {
        var x = ts[j]; if (x.classList.contains('__bw') || !x.clientWidth || x.children.length > 2) continue;
        if (x.scrollWidth > x.clientWidth + 2 && getComputedStyle(x).textOverflow === 'ellipsis') x.classList.add('__bw');
      }
      // rows that scroll sideways: flex rows wrap, tables squeeze (a table that still cannot fit keeps its own scroll)
      var all = B.querySelectorAll('div,nav,section,ul,p,span,figure');
      for (j = 0; j < all.length; j++) {
        var e = all[j]; if (e.scrollWidth <= e.clientWidth + 3 || !e.clientWidth) continue;
        var cs = getComputedStyle(e); if (!/auto|scroll/.test(cs.overflowX)) continue;
        if (e.querySelector('canvas') && !e.querySelector('button')) continue;   // drawn monitors and strips keep their own scroll
        if (e.querySelector('table')) e.classList.add('__tw');
        else if (/flex/.test(cs.display)) e.classList.add('__rw');
      }
    }
  }
  var t = 0; function later() { clearTimeout(t); t = setTimeout(fit, 150); }
  addEventListener('resize', later); addEventListener('click', function () { setTimeout(later, 60); }, true); addEventListener('change', later, true);
  if (window.ResizeObserver) { var ro = new ResizeObserver(later); var watch = function () { var bx = document.querySelectorAll(BOX); for (var k = 0; k < bx.length; k++) if (!bx[k].__fitro) { bx[k].__fitro = 1; ro.observe(bx[k]); } }; setInterval(watch, 2000); setTimeout(watch, 500); }
  var go = function () { fit(); setTimeout(fit, 1500); setInterval(function () { if (!document.hidden) fit(true); }, 2500); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

// Move any box (2026-12-21): Alex wants every box to be draggable anywhere, on a phone as well as a computer. Many boxes
// already move by their title bar; some only on a computer, some only inside the 3D area, and some not at all. This one
// pass covers every floating box: press on its title bar (the top strip, not a button) and drag. A box that already moves
// itself keeps its own handling. The box is lifted out of whatever it sits in so it can go anywhere on the screen, and it
// is kept from leaving the screen entirely so it can always be found and dragged back.
(function () {
  if (window.__moveAny) return; window.__moveAny = 1;
  // never start a drag on these; buttons and links in a title bar do start one (a tap still presses them, a drag moves the box),
  // because many title bars on a phone are all buttons with no free space to hold
  var NOGO = 'input,textarea,option,canvas,video,audio,[contenteditable],[role=slider],.rsz,.grip,.x3rz,.__rz', SOFT = 'button,a,label,summary,select,[role=button],[role=tab]';
  var moved = new Set(), cur = null, hov = 0;
  function bg(cs) { return (cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) || (cs.backgroundImage && cs.backgroundImage !== 'none') || (cs.boxShadow && cs.boxShadow !== 'none') || parseFloat(cs.borderTopWidth) > 0; }
  function boxOf(t) {
    for (var e = t, n = 0; e && e !== document.body && e.nodeType === 1 && n < 30; e = e.parentElement, n++) {
      if (e.tagName === 'ASIDE' || e.id === 'pgrip') return null;
      var cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'absolute') continue;
      var r = e.getBoundingClientRect();
      if (r.width < 120 || r.height < 46 || !bg(cs) || cs.pointerEvents === 'none') continue;
      if (r.width > innerWidth * .9 && r.height > innerHeight * .85) return null;              // full-screen layers and the 3D view
      if (r.width > innerWidth * .85 && r.height < innerHeight * .3 && cs.position === 'fixed' && (r.top < 4 || r.bottom > innerHeight - 4)) return null; // docked bars
      if (e.closest('aside,#bctrav,header')) return null;
      return e;
    }
    return null;
  }
  function inHead(B, e) {
    var r = B.getBoundingClientRect(), y = e.clientY - r.top, f = B.firstElementChild, fh = 0;
    if (f) { var fr = f.getBoundingClientRect(); if (fr.top - r.top < 12 && fr.height <= 70) fh = fr.bottom - r.top; }
    return y >= 0 && y <= Math.max(34, fh);
  }
  function others(e, B) {   // a box with its own drag code has already taken this press
    if (e.defaultPrevented) return true;
    if (e.pointerType === 'touch') return false;   // a finger press is always captured by what it touched; move() below notices a box that moves itself
    for (var x = e.target; x && x.nodeType === 1; x = x.parentElement) { try { if (x.hasPointerCapture && x.hasPointerCapture(e.pointerId)) return true; } catch (er) {} if (x === B) break; }
    return false;
  }
  function freeAncestors(B) { for (var p = B.parentElement; p && p !== document.body; p = p.parentElement) { var cs = getComputedStyle(p); if (cs.transform !== 'none' || cs.filter !== 'none' || cs.perspective !== 'none' || /paint|layout|strict|content/.test(cs.contain)) return false; } return true; }
  function S(B, k, v) { B.style.setProperty(k, v, 'important'); }
  function place(B, L, T) {
    var w = B.offsetWidth, h = B.offsetHeight;
    L = Math.max(70 - w, Math.min(innerWidth - 70, L)); T = Math.max(0, Math.min(innerHeight - 34, T));
    if (B.__mvFixed) { S(B, 'left', L + 'px'); S(B, 'top', T + 'px'); }
    else { var pr = B.offsetParent ? B.offsetParent.getBoundingClientRect() : {left: 0, top: 0}; S(B, 'left', (L - pr.left) + 'px'); S(B, 'top', (T - pr.top) + 'px'); }
  }
  function lift(B) {   // pin the box where it is, as a free-floating box with a fixed size
    var r = B.getBoundingClientRect(), cs = getComputedStyle(B);
    B.__mvFixed = cs.position === 'fixed' || freeAncestors(B);
    if (cs.position !== 'fixed' && B.__mvFixed) S(B, 'position', 'fixed');
    S(B, 'right', 'auto'); S(B, 'bottom', 'auto'); S(B, 'margin', '0'); S(B, 'transform', 'none');
    S(B, 'width', r.width + 'px'); if (/auto|scroll|hidden/.test(cs.overflowY) || B.scrollHeight > B.clientHeight + 2) S(B, 'height', r.height + 'px');
    S(B, 'max-width', 'none'); S(B, 'max-height', 'none'); S(B, 'transition', 'none'); S(B, 'animation', 'none');
    place(B, r.left, r.top);
    var z = parseInt(cs.zIndex, 10); if (!(z >= 60)) S(B, 'z-index', '60');
  }
  addEventListener('pointerdown', function (e) {
    if (e.button > 0 || cur) return;
    var t = e.target; if (!t || t.nodeType !== 1 || t.closest(NOGO)) return;
    var soft = !!t.closest(SOFT); if (soft && e.pointerType !== 'touch' && t.closest('select')) return;   // a mouse press opens a drop-down at once
    var B = boxOf(t); if (!B || !inHead(B, e) || others(e, B)) return;
    var r = B.getBoundingClientRect();
    cur = {B: B, id: e.pointerId, x: e.clientX, y: e.clientY, l: r.left, t: r.top, go: false, need: soft ? 10 : 6};
  });
  function move(e) {
    if (!cur || e.pointerId !== cur.id) return;
    var dx = e.clientX - cur.x, dy = e.clientY - cur.y;
    if (!cur.go) {
      if (Math.abs(dx) + Math.abs(dy) < cur.need) return;
      var r = cur.B.getBoundingClientRect(); if (Math.abs(r.left - cur.l) > 2 || Math.abs(r.top - cur.t) > 2) { cur = null; return; }  // someone else is moving it
      cur.go = true; lift(cur.B); moved.add(cur.B); document.documentElement.classList.add('__mving');
    }
    place(cur.B, cur.l + dx, cur.t + dy); if (e.cancelable) e.preventDefault();
  }
  function end() { if (cur && cur.go) { cur.B.dataset.moved = '1'; setTimeout(function () { document.documentElement.classList.remove('__mving'); }, 0); } cur = null; }
  addEventListener('pointermove', move, {passive: false}); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  // a finger drag on the title bar moves the box instead of scrolling the page or turning the 3D view
  addEventListener('touchmove', function (e) { if (cur && e.cancelable) e.preventDefault(); }, {passive: false});
  // no accidental click (closing or toggling) at the end of a drag
  addEventListener('click', function (e) { if (document.documentElement.classList.contains('__mving')) { e.stopPropagation(); e.preventDefault(); } }, true);
  // the title bar shows a hand on a computer
  addEventListener('mousemove', function (e) {
    if (cur || e.buttons) return; var now = Date.now(); if (now - hov < 90) return; hov = now;
    var t = e.target, B = t && t.nodeType === 1 && !t.closest(NOGO) && !t.closest(SOFT) ? boxOf(t) : null;
    document.documentElement.classList.toggle('__mvhov', !!(B && inHead(B, e)));
  }, {passive: true});
  var st = document.createElement('style'); st.textContent = 'html.__mvhov,html.__mvhov *{cursor:grab!important}html.__mving,html.__mving *{cursor:grabbing!important;user-select:none!important}';
  (document.head || document.documentElement).appendChild(st);
  // after the window changes size, a moved box is brought back into view
  addEventListener('resize', function () { moved.forEach(function (B) { if (!B.isConnected) { moved.delete(B); return; } var r = B.getBoundingClientRect(); if (r.width) place(B, r.left, r.top); }); });
  // a box that opens taller than the space below it slides up, and one taller than the screen scrolls inside itself
  function keepIn() {
    if (cur) return;
    var L = document.querySelectorAll('body>div,body>section,body>aside~div,body>div>div,' + 'aside~*,[role=dialog],.pop,.float,.hbox,#cvpan,#cwpan,#m3pan,#scpan,#ddxbox,#pvbox,#oppanel,#expanel');
    for (var i = 0; i < L.length; i++) {
      var B = L[i]; if (B.dataset.moved || B.closest('aside,header')) continue;
      var cs = getComputedStyle(B); if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue;
      var r = B.getBoundingClientRect(); if (r.width < 120 || r.height < 46 || !bg(cs)) continue;
      if (r.width > innerWidth * .9 && r.height > innerHeight * .85) continue;
      if (r.bottom > innerHeight + 2 && r.top > 4 && r.top < innerHeight * .7 && +cs.opacity > .2 && cs.pointerEvents !== 'none') { var T = Math.max(4, innerHeight - r.height - 4); B.style.setProperty('top', T + 'px', 'important'); B.style.setProperty('bottom', 'auto', 'important'); B.__kept = 1; }
      if (r.height > innerHeight - 8 && r.top < innerHeight * .7) { B.style.setProperty('max-height', (innerHeight - 8) + 'px', 'important'); if (!/auto|scroll/.test(cs.overflowY)) B.style.setProperty('overflow-y', 'auto', 'important'); }
    }
  }
  setInterval(function () { if (!document.hidden) keepIn(); }, 1200); addEventListener('resize', function () { setTimeout(keepIn, 200); });
  window.__moveAny = {boxOf: boxOf, moved: moved, state: function () { return cur && {go: cur.go, id: cur.id}; }};
})();

// Bigger (2026-12-21): the picture windows (step by step, what's happening, 3D molecules, insertion cutaways) get one button
// that fills the screen with the picture and puts it back. On a wide screen the words sit beside the picture.
(function () {
  if (window.__winBig) return; window.__winBig = 1;
  var W = {cwpan: '.hd', cvpan: '.hd', m3pan: '.hd', scpan: '.hd', popCut: '.cph'}, ids = Object.keys(W);
  var st = document.createElement('style');
  st.textContent = ids.map(function (i) { return '#' + i + '.winbig'; }).join(',') + '{position:fixed!important;left:8px!important;top:8px!important;right:8px!important;bottom:8px!important;width:auto!important;height:auto!important;max-width:none!important;max-height:none!important;z-index:10020!important;resize:none!important}' +
    '.winbig .grip{display:none!important}.wbig{flex:none}#popCut .wbig{width:auto!important;padding:0 8px;font-size:13px!important;white-space:nowrap}' +
    '@media(max-width:600px){#cwpan .cww,#cvpan .cvw{max-height:none!important}#cwpan.winbig .cww,#cvpan.winbig .cvw{flex:none!important}#m3pan.winbig .vw{flex:1 1 60%!important;aspect-ratio:auto!important;max-height:none!important}#m3pan.winbig .nar{flex:0 1 34%!important}}' +
    '@media(min-width:601px) and (min-aspect-ratio:1/1){#cwpan.winbig.on,#cvpan.winbig.on,#m3pan.winbig.on{display:grid!important;grid-template-columns:minmax(0,1fr) clamp(250px,26vw,400px);grid-template-rows:auto minmax(0,1fr) auto}' +
    '.winbig>.hd{grid-column:1/3}.winbig>.cww,.winbig>.cvw,.winbig>.vw{grid-column:1;grid-row:2;height:auto!important;max-height:none!important;aspect-ratio:auto!important;min-height:0!important}' +
    '.winbig>.ctl{grid-column:1;grid-row:3}.winbig>.nar{grid-column:2;grid-row:2/4;max-height:none!important;border-top:0!important;border-left:1px solid #1e2d38;font-size:15.5px}}' +
    '#popCut.winbig .cutwrap{aspect-ratio:auto;height:62vh;max-height:none}@media(min-width:601px) and (min-aspect-ratio:1/1){#popCut.winbig .cutwrap{float:left;width:68%;height:calc(100vh - 84px);margin-right:14px}}' +
    '@media(min-width:601px) and (max-aspect-ratio:1/1){#cwpan.winbig .cww{max-height:72%!important}}';
  (document.head || document.documentElement).appendChild(st);
  function set(p, on) {
    if (on === p.classList.contains('winbig')) return;
    if (on) { p.__small = p.getAttribute('style'); p.removeAttribute('style'); if (p.id === 'popCut') p.style.display = ''; p.dataset.moved = p.dataset.moved || 'big'; p.classList.remove('fold', 'min'); }
    else { if (p.__small != null) p.setAttribute('style', p.__small); if (p.dataset.moved === 'big') delete p.dataset.moved; }
    p.classList.toggle('winbig', on); lab(p); dispatchEvent(new Event('resize'));
  }
  function lab(p) { var b = p.querySelector('.wbig'), on = p.classList.contains('winbig'); if (!b) return; b.textContent = on ? '⤡ Smaller' : '⤢ Bigger'; b.title = on ? 'Back to the small window' : 'Fill the screen with this picture'; b.setAttribute('aria-pressed', String(on)); }
  function add() {
    ids.forEach(function (i) {
      var p = document.getElementById(i), h = p && p.querySelector(W[i]); if (!h) return;
      if (p.classList.contains('winbig') && !p.getClientRects().length) set(p, false);   // closed while big: opens small next time
      if (h.querySelector('.wbig')) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'wbig'; b.addEventListener('click', function (e) { e.stopPropagation(); set(p, !p.classList.contains('winbig')); });
      var kids = h.querySelectorAll('button'); h.insertBefore(b, kids.length && kids[0].parentNode === h ? kids[0] : null); lab(p);
    });
  }
  setInterval(function () { if (!document.hidden) add(); }, 400);
  // a full-screen window does not move or resize (its own drag code would also save the big size)
  addEventListener('pointerdown', function (e) { var t = e.target; if (t.closest && t.closest('.winbig') && t.closest('.hd,.cph,.grip') && !t.closest('button,select')) e.stopImmediatePropagation(); }, true);
  addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; var p = document.querySelector('.winbig'); if (p) { set(p, false); e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  window.__winBig = {set: set};
})();

// Case buttons look and sit the same in every simulator (2026-12-21): "🎬 Step by step" is the filled main button
// straight under the case name, "🎯 Jump to treat" the outlined one beside it.
(function () {
  if (window.__casebtn) return; window.__casebtn = 1;
  var st = document.createElement('style'); st.id = 'casebtncss';
  st.textContent = 'aside .cwbtn,aside .stepgo,aside .tlstart{display:inline-block;width:auto;margin:0 6px 8px 0!important;padding:.4em .85em!important;font-size:.9em!important;font-weight:700!important;' +
    'background:#2bc4e0!important;color:#04141b!important;border:1px solid #2bc4e0!important;border-radius:9px;cursor:pointer;min-height:32px}' +
    'aside .cwbtn:hover,aside .stepgo:hover,aside .tlstart:hover{background:#5fd6ec!important}' +
    'aside .jumptx{display:inline-block;margin:0 6px 8px 0!important;padding:.4em .85em!important;font-size:.9em!important;min-height:32px;border-radius:9px}';
  (document.head || document.documentElement).appendChild(st);
})();

// ---------------------------------------------------------------- Placeholder fit
// A search box hint that is wider than its box was cut mid-word ("Search treatments (e.g."). When it does not fit, the
// examples are dropped so the hint reads whole: "Search treatments". The full hint comes back when the box is wide enough.
(function () {
  const full = new WeakMap(), cx = document.createElement('canvas').getContext('2d');
  const wide = (el, t, cs) => { cx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; return cx.measureText(t).width + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 22 > el.clientWidth; };
  function fit() {
    for (const el of document.querySelectorAll('input[placeholder]')) {
      if (!el.clientWidth || /checkbox|radio|range/.test(el.type)) continue;
      if (!full.has(el)) full.set(el, el.placeholder); const now = el.clientWidth + '|' + el.placeholder; if (el.__pk === now) continue;
      const cs = getComputedStyle(el), f = full.get(el); let t = f;
      for (const cut of [/\s*\(e\.g\..*$/i, /\s*[:(].*$/, /\s*(e\.g\.|such as|like)\s.*$/i, /,.*$/]) { if (!wide(el, t, cs)) break; const s = f.replace(cut, '').replace(/[\s….,;:]+$/, ''); if (s.length >= 6 && s.length < t.length) t = s; }
      if (el.placeholder !== t) el.placeholder = t; el.__pk = el.clientWidth + '|' + el.placeholder;
    }
  }
  addEventListener('load', () => setTimeout(fit, 600)); addEventListener('resize', fit); setInterval(fit, 2500);
})();
