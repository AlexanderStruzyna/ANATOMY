/* viewfav.js: one compact views row with favourites, shared by every simulator (same idea as the brain sim).
   Each simulator gets ONE short row: its pinned buttons (2 or 3 by default) plus "▾ More". The More menu lists every
   view, slice, map and display tool from the sim's rows, in sections; tap one to use it, tap ☆ to pin it to the row.
   Rows other than the main one are folded away; their pinned (or switched-on) buttons show in the main row as small
   stand-ins that click the real button. The real buttons keep their own click code, so nothing about how they work changes.
   Pins are kept in memory and saved per simulator and per row on this device where the browser allows it.
   Copy this file into each sim folder and load it after the page scripts:
   <script src="viewfav.js?v=800" data-sim="lungs" defer></script>                                             */
(() => {
  if (window.__viewfav) return; window.__viewfav = 1;
  const me = document.currentScript;
  const sim = (me && me.dataset.sim) || (location.pathname.split('/').filter(Boolean).slice(-2).find(p => !/\./.test(p)) || 'sim');
  const B = 'button';
  /* bars per simulator. sel = the main row (its buttons are folded in place), pick = which buttons count, pin = always
     shown and not in the menu, def = default pins (start of the button text, case ignored), groups = menu sections,
     extra = other rows folded into this one bar: act shows a switched-on button even when it is not pinned (except
     plain "off" states), keepRow leaves the row itself (for its sliders or lists) and only folds its buttons */
  /* slide:true = where the row floats over the 3D picture it shrinks to one "☰ Views" button, and the menu slides out from
     the nearest side of the picture (Alex, 2026-12-28: the buttons got in the way of the view). Pinned views come first in it.
     slidePin = always-shown buttons that join the menu there, keep = buttons that stay visible while switched on.
     Where the row sits outside the picture (brain on a phone) it stays a normal row. */
  const OFF = /^(off|plain|none|normal)\b/i;
  const CFG = {
    'brain-sim': [{sel: '#views', name: 'Views', pin: '#bestBtn,#vMore', slide: true, tab: 'Views', slidePin: '#bestBtn', keep: '#fullv', def: ['↺ Whole brain', 'Front', 'Slice'],
      groups: [['Camera angles', /^(Best view|Whole brain|Front|Left|Right|Top|Base|Back|Medial)/i], ['Show inside', /^(See-through|Slice|Arteries|Angiogram|Nerves|.*Symptoms)/i], ['Screen', /./]]}],
    'heart': [{heart: true}],
    'lungs': [
      {sel: '#lens', name: 'Focus', ml: 'More focus views', slide: true, tab: 'Focus views', def: ['🔍 Show the problem', '🫁 Whole lung', '🎛 Ventilator']},
      {sel: '#views', name: 'View', def: ['Front', 'Airway tree'], extra: [
        {sel: '#cuts', name: 'Slice', act: true, def: []},
        {sel: '#tools', name: 'Display', def: ['See-through']}]}],
    'nervous-system': [{sel: '#views', name: 'View', def: ['Whole body', 'Spine and cord'], extra: [
      {sel: '#maps', name: 'Map', act: true, def: ['Dermatomes']},
      {sel: '#tools', name: 'Display', def: []}]}],
    'vascular': [{sel: '#views', name: 'View', def: ['Whole body', 'Brain'], extra: [
      {sel: '#tools', name: 'Display', def: ['Blood flow']}]}],
    'endocrine': [{sel: '#views', name: 'View', def: ['Whole body', 'Thyroid', 'Adrenals'], extra: [
      {sel: '#slices', name: 'Slice', act: true, def: []},
      {sel: '#tools', name: 'Display', def: []}]}],
    'digestive': [{sel: '#views', name: 'View', def: ['Front', 'Stomach', 'Liver'], extra: [
      {sel: '#tools', name: 'Display', def: [], keepRow: true}]}],
    'reproductive': [{sel: '#views', name: 'View', def: ['Front', 'Side', 'Pelvis'], extra: [
      {sel: '#tools', name: 'Display', def: []}]}],
    'renal': [{sel: '#views', name: 'View', def: ['Front', 'Kidneys', 'Pelvis'], extra: [
      {sel: '#tools', name: 'Display', def: []}]}],
    'musculoskeletal': [{sel: '#viewbar', name: 'View', def: ['Front', 'Whole body', 'X-ray'],
      groups: [['Camera angles', /^(Front|Back|Right side|Left side|Top|Whole body|Close-up)/i], ['Show inside', /^(X-ray|Cutaway)/i], ['Screen', /./]]}],
  };
  const rows = CFG[sim]; if (!rows) return;
  const css = document.createElement('style');
  css.textContent = `
.vfh{display:none!important}
.vfmore{white-space:nowrap}
#vfpop{position:fixed;z-index:9999;display:none;width:min(320px,calc(100vw - 16px));max-height:min(70vh,520px);overflow:auto;
 background:#141d27;color:#e8f0f6;border:1px solid #3c5568;border-radius:12px;box-shadow:0 10px 30px #000a;padding:8px 8px 10px;
 font:14px/1.3 "Source Sans 3",system-ui,sans-serif;overscroll-behavior:contain}
#vfpop.on{display:block}
#vfpop .vfhd{display:flex;align-items:center;gap:6px;font-weight:700;font-size:14px;padding:2px 4px 6px}
#vfpop .vfhd small{font-weight:400;color:#9db3c4;font-size:12px}
#vfpop .vfx{margin-left:auto;background:none;border:0;color:#c9d8e4;font-size:18px;cursor:pointer;padding:0 6px;line-height:1}
#vfpop .vfg{font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:#8fb3c8;padding:8px 4px 3px}
#vfpop .vfi{display:flex;align-items:stretch;gap:4px;margin:3px 0}
#vfpop .vfgo{flex:1;text-align:left;background:#1e2b38;color:#eef5fa;border:1px solid #33495b;border-radius:8px;padding:8px 10px;font:inherit;cursor:pointer;min-height:38px}
#vfpop .vfgo:hover{background:#26394a}#vfpop .vfgo.on{background:#1f8fa8;border-color:#1f8fa8;color:#fff}
#vfpop .vfs{width:42px;flex:none;background:#1e2b38;border:1px solid #33495b;border-radius:8px;color:#9db3c4;font-size:19px;cursor:pointer;line-height:1}
#vfpop .vfs.on{color:#f2c14e;border-color:#8a6d2a;background:#2a2617}
#vfpop .vfft{display:flex;gap:8px;align-items:center;margin-top:8px;padding:0 2px;font-size:12px;color:#9db3c4}
#vfpop .vfft button{margin-left:auto;background:none;border:1px solid #3c5568;color:#c9d8e4;border-radius:8px;padding:5px 9px;font:inherit;cursor:pointer}
@media(max-width:620px){#vfpop{left:0!important;right:0!important;bottom:0!important;top:auto!important;width:auto;max-height:62vh;border-radius:14px 14px 0 0}}
.vfstar{display:inline-block;margin-left:6px;padding:0 3px;color:#9db3c4;font-size:15px;line-height:1;cursor:pointer}.vfstar.on{color:#f2c14e}
.vfpinr{display:contents}`;
  css.textContent += `
#vfpop.sl{display:block;width:min(270px,calc(100vw - 72px));border-radius:0 12px 12px 0;border-left:0;visibility:hidden;transform:translateX(-100%);clip-path:inset(0 0 0 100%);transition:transform .22s ease,clip-path .22s ease,visibility 0s .22s}
#vfpop.sl .vfhd{white-space:nowrap}
#vfpop.sl.rt{border-radius:12px 0 0 12px;border-left:1px solid #3c5568;border-right:0;transform:translateX(100%);clip-path:inset(0 100% 0 0)}
#vfpop.sl.on{visibility:visible;transform:none;clip-path:inset(-40px -40px -40px 0);transition:transform .22s ease,clip-path .22s ease}#vfpop.sl.rt.on{clip-path:inset(-40px 0 -40px -40px)}
@media (prefers-reduced-motion:reduce){#vfpop.sl{transition:none!important}}`;
  document.head.appendChild(css);

  const clean = s => (s || '').replace(/[←-⇿⌀-➿⬀-⯿\u{1f000}-\u{1faff}️★☆▾▴]/gu, '').replace(/\s+/g, ' ').trim();
  const keyOf = b => b.id ? '#' + b.id : (() => { for (const a of b.attributes) if (/^data-/.test(a.name) && !/^data-vf/.test(a.name)) return a.name + '=' + a.value; return 't:' + clean(b.textContent).toLowerCase(); })();
  const label = b => clean(b.dataset.vfl || b.textContent) || b.title || b.getAttribute('aria-label') || '?';
  const isOn = b => b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true';
  const gone = b => b.style.display === 'none' || b.hidden;
  const store = r => 'vf:' + sim + ':' + r.sel;
  /* pins live in memory first, so a ☆ always works even where the browser blocks storage (embedded or private views);
     they are also written to localStorage so they survive a reload wherever that is allowed */
  const mem = {};
  const load = r => { const k = store(r); if (k in mem) return mem[k]; try { const v = JSON.parse(localStorage.getItem(k)); if (Array.isArray(v)) return (mem[k] = v); } catch (e) {} return null; };
  const save = (r, v) => { const k = store(r); if (v) mem[k] = v; else delete mem[k]; try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch (e) {} };

  /* the buttons a row manages (never our own More button or stand-ins) */
  function views(r) {
    const el = document.querySelector(r.sel); if (!el) return [];
    const pin = r.pin ? new Set(el.querySelectorAll(r.pin)) : new Set();
    if (r.sl && r.slidePin) el.querySelectorAll(r.slidePin).forEach(b => pin.delete(b));
    return [...el.querySelectorAll(r.pick || B)].filter(b => !pin.has(b) && !b.classList.contains('vfmore') && !b.classList.contains('vfpx') && !b.closest('#vfpop'));
  }
  function pins(r, list) {
    const saved = load(r); if (saved) return new Set(saved);
    const s = new Set(); for (const d of r.def || []) { const c = clean(d).toLowerCase(); const b = list.find(x => clean(x.textContent).toLowerCase().startsWith(c)); if (b) s.add(keyOf(b)); }
    if (!s.size && !r.def) list.slice(0, 3).forEach(b => s.add(keyOf(b)));
    return s;
  }
  const parts = bar => [bar, ...(bar.extra || [])];
  const shown = (r, b, p) => p.has(keyOf(b)) || ((r.act || !r.extraOf) && isOn(b) && !(r.extraOf && OFF.test(label(b))));

  /* ---------------------------------------------------------------- one bar */
  function apply(bar) {
    const el = document.querySelector(bar.sel); if (!el) return;
    if (sim === 'brain-sim') { el.classList.remove('vless'); const vm = el.querySelector('#vMore'); if (vm && !vm.classList.contains('vfh')) vm.classList.add('vfh'); }
    const sl = !!bar.slide && getComputedStyle(el).position === 'absolute';
    if (bar.sl !== sl) { if (popR === bar) popClose(); if (!sl && bar.slidePin) el.querySelectorAll(bar.slidePin).forEach(b => b.classList.remove('vfh')); bar.sl = sl; }
    const list = views(bar); if (!list.length) return;
    let hid = 0;
    /* main row: fold in place */
    const p = pins(bar, list);
    for (const b of list) { const s = sl ? !!bar.keep && b.matches(bar.keep) && isOn(b) : shown(bar, b, p); if (b.classList.contains('vfh') === s) b.classList.toggle('vfh', !s); if (!s && !gone(b)) hid++; }
    /* other rows: fold the row (or its buttons) and put stand-ins for pinned / switched-on buttons in the main row */
    const want = [];
    for (const x of bar.extra || []) {
      const xe = document.querySelector(x.sel); if (!xe) continue;
      const xl = views(x), xp = pins(x, xl);
      if (x.keepRow) { for (const b of xl) if (!b.classList.contains('vfh')) b.classList.add('vfh'); }
      else if (!xe.classList.contains('vfh')) xe.classList.add('vfh');
      for (const b of xl) { if (gone(b)) continue; if (shown(x, b, xp)) want.push([x, b]); else hid++; }
    }
    if (!bar.more) {
      const m = document.createElement(B); m.type = 'button'; m.className = (list[0].className.replace(/\b(on|vfh|xm|vfpx)\b/g, '') + ' vfmore').replace(/\s+/g, ' ').trim();
      m.setAttribute('aria-haspopup', 'true'); m.title = 'Everything for this view. Tap ☆ to pin a button to this row.';
      m.addEventListener('click', e => { e.stopPropagation(); popOpen(bar, m); }); bar.more = m;
      bar.base = list[0].className.replace(/\b(on|vfh|xm|vfmore|vfpx|sm)\b/g, '').replace(/\s+/g, ' ').trim();
    }
    if (bar.more.parentNode !== el || bar.more !== el.lastElementChild) el.appendChild(bar.more);
    /* stand-ins: kept in order just before More */
    const have = [...el.querySelectorAll(':scope > .vfpx')];
    const sig = want.map(([x, b]) => x.sel + keyOf(b)).join('|');
    if (have.map(c => c.dataset.vfk).join('|') !== sig) {
      have.forEach(c => c.remove());
      for (const [x, b] of want) {
        const c = document.createElement(B); c.type = 'button'; c.className = (bar.base + ' vfpx').trim(); c.dataset.vfk = x.sel + keyOf(b);
        c.title = (b.title || label(b)) + ' (' + x.name.toLowerCase() + ')';
        c.addEventListener('click', e => { e.stopPropagation(); const r = views(x).find(v => x.sel + keyOf(v) === c.dataset.vfk); if (r) r.click(); });
        el.insertBefore(c, bar.more);
      }
    }
    for (const c of el.querySelectorAll(':scope > .vfpx')) {
      const hit = want.find(([x, b]) => x.sel + keyOf(b) === c.dataset.vfk); if (!hit) continue; const b = hit[1];
      const t = b.textContent.replace(/[★☆]/g, '').replace(/\s+/g, ' ').trim(); if (c.textContent !== t) c.textContent = t;
      const on = isOn(b); if (c.classList.contains('on') !== on) c.classList.toggle('on', on);
      if (c.getAttribute('aria-pressed') !== String(on)) c.setAttribute('aria-pressed', String(on));
    }
    const cur = sl && list.find(b => isOn(b) && !gone(b) && !(bar.keep && b.matches(bar.keep)));
    const txt = sl ? '☰ ' + bar.tab + (cur ? ': ' + label(cur) : '') : '▾ ' + (bar.ml || 'More views') + (hid ? ' (' + hid + ')' : '');
    if (bar.more.textContent !== txt) bar.more.textContent = txt;
    if (popR === bar) popRender();
  }
  function watch(bar) {
    const el = document.querySelector(bar.sel); if (!el) return false;
    if (!bar.obs) {
      let q = 0; const go = () => { q = 0; apply(bar); };
      bar.obs = new MutationObserver(ms => { if (!q && ms.some(m => m.type !== 'attributes' || !(m.target === el || m.target.classList.contains('vfpx') || m.target.classList.contains('vfmore')))) q = requestAnimationFrame(go); });
      bar.seen = new Set();
    }
    for (const r of parts(bar)) { const e = document.querySelector(r.sel); if (e && !bar.seen.has(e)) { bar.seen.add(e);
      bar.obs.observe(e, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'aria-pressed', 'style', 'hidden']}); } }
    apply(bar); return views(bar).length >= 2 && parts(bar).every(r => document.querySelector(r.sel));
  }
  rows.forEach(bar => (bar.extra || []).forEach(x => { x.extraOf = bar; }));

  /* ---------------------------------------------------------------- the menu */
  let pop = null, popR = null, popBtn = null;
  const findIn = (bar, k) => { const i = k.indexOf('|'), r = parts(bar)[+k.slice(0, i)]; return r && [r, views(r).find(v => keyOf(v) === k.slice(i + 1))]; };
  function popEl() {
    if (pop) return pop;
    pop = document.createElement('div'); pop.id = 'vfpop'; pop.setAttribute('role', 'menu'); document.body.appendChild(pop);
    pop.addEventListener('click', e => {
      const s = e.target.closest('.vfs'), g = e.target.closest('.vfgo'), x = e.target.closest('.vfx'), rs = e.target.closest('.vfrs');
      if (x) return popClose();
      if (rs) { parts(popR).forEach(r => save(r, null)); apply(popR); return popRender(); }
      const hit = (s || g) && findIn(popR, (s || g).dataset.k); if (!hit || !hit[1]) return;
      const [r, b] = hit;
      if (s) { const p = pins(r, views(r)), k = keyOf(b); p.has(k) ? p.delete(k) : p.add(k); save(r, [...p]); apply(popR); popRender(); }
      else { popClose(); b.click(); }
    });
    document.addEventListener('pointerdown', e => { if (pop.classList.contains('on') && !e.target.closest('#vfpop') && e.target !== popBtn) popClose(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') popClose(); });
    addEventListener('resize', () => { if (pop.classList.contains('on')) place(); });
    return pop;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
  function popRender() {
    const bar = popR; let n = 0; const sections = [];
    parts(bar).forEach((r, ri) => {
      const list = views(r).filter(b => !gone(b)), p = pins(r, list);
      const groups = r.groups ? r.groups.map(([nm, re]) => [nm, re, []]) : [[r.name === 'View' ? 'Views' : r.name, /./, []]];
      for (const b of list) { const t = label(b); (groups.find(g => g[1].test(t)) || groups[groups.length - 1])[2].push(b); }
      for (const g of groups) if (g[2].length) sections.push([g[0], g[2].map(b => { const pn = p.has(keyOf(b)); if (pn) n++; return [ri + '|' + keyOf(b), b, pn]; })]);
    });
    if (bar.sl) { const top = []; for (const g of sections) { top.push(...g[1].filter(i => i[2])); g[1] = g[1].filter(i => !i[2]); }
      for (let i = sections.length; i--;) if (!sections[i][1].length) sections.splice(i, 1);
      if (top.length) sections.unshift(['Pinned', top]); }
    const row = bar.sl ? 'to the top' : 'to the row', offr = bar.sl ? 'from the top' : 'from the row';
    const many = sections.length > 1;
    const html = `<div class="vfhd">${esc(bar.sl ? bar.tab : bar.extra ? 'Views and display' : (bar.name === 'View' ? 'Views' : bar.name))} <small>${bar.sl ? '☆ pins to the top' : 'tap ☆ to pin to the row'}</small><button class="vfx" aria-label="Close">✕</button></div>` +
      sections.map(([nm, items]) => (many ? `<div class="vfg">${esc(nm)}</div>` : '') + items.map(([k, b, pn]) =>
        `<div class="vfi"><button type="button" class="vfgo${isOn(b) ? ' on' : ''}" data-k="${esc(k)}">${esc(label(b))}</button><button type="button" class="vfs${pn ? ' on' : ''}" data-k="${esc(k)}" aria-pressed="${pn}" title="${pn ? 'Unpin ' + offr : 'Pin ' + row}" aria-label="${pn ? 'Unpin' : 'Pin'} ${esc(label(b))}">${pn ? '★' : '☆'}</button></div>`
      ).join('')).join('') +
      `<div class="vfft">${n} pinned${n > 4 && !bar.sl ? ' (2 to 4 keeps the row tidy)' : ''}<button type="button" class="vfrs">Reset pins</button></div>`;
    /* only rebuild when something changed: rebuilding mid-tap swallows the tap on phones */
    if (html !== pop._html) { pop._html = html; pop.innerHTML = html; }
  }
  function place() {
    const st = pop.style, set = (k, v) => st.setProperty(k, v, 'important');
    ['left', 'right', 'top', 'bottom', 'max-height'].forEach(k => st.removeProperty(k));
    if (popR && popR.sl) {
      const el = document.querySelector(popR.sel), S = (el.offsetParent || el.parentElement).getBoundingClientRect(), b = popBtn.getBoundingClientRect();
      const rt = b.left + b.width / 2 > S.left + S.width / 2, down = b.top + b.height / 2 < S.top + S.height / 2; pop.classList.toggle('rt', rt);
      set(rt ? 'right' : 'left', Math.max(0, rt ? document.documentElement.clientWidth - S.right : S.left) + 'px'); set(rt ? 'left' : 'right', 'auto');
      const room = down ? innerHeight - b.bottom - 14 : b.top - Math.max(8, S.top) - 6;
      if (down) { set('top', b.bottom + 6 + 'px'); set('bottom', 'auto'); } else { set('bottom', innerHeight - b.top + 6 + 'px'); set('top', 'auto'); }
      set('max-height', Math.max(180, Math.min(520, room)) + 'px'); return;
    }
    if (innerWidth <= 620) { pop.style.left = pop.style.top = ''; return; }
    const rc = popBtn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, rc.right - w)) + 'px';
    pop.style.top = (rc.top - h - 6 > 8 ? rc.top - h - 6 : Math.max(8, Math.min(innerHeight - h - 8, rc.bottom + 6))) + 'px';
  }
  function popOpen(bar, btn) {
    popEl(); if (pop.classList.contains('on') && popR === bar) return popClose();
    /* when the picture fills the screen, only things inside it can be seen */
    const host = document.fullscreenElement || document.webkitFullscreenElement || document.body; if (pop.parentNode !== host) host.appendChild(pop);
    popR = bar; popBtn = btn; pop._html = ''; popRender(); pop.classList.toggle('sl', !!bar.sl); pop.scrollTop = 0; place(); void pop.offsetWidth; pop.classList.add('on'); btn.setAttribute('aria-expanded', 'true'); place();
  }
  function popClose() { if (!pop) return; pop.classList.remove('on'); if (popBtn) popBtn.setAttribute('aria-expanded', 'false'); popR = null; }

  /* ---------------------------------------------------------------- heart: views already live in the 📷 menu.
     Add a ☆ to each view there; pinned views appear as buttons beside the 📷 menu (none by default). */
  function heart(r) {
    const menu = document.querySelector('#pmview'), pv = document.querySelector('#pmviewp'); if (!menu || !pv) return false;
    r.sel = '#pmviewp'; r.def = [];
    const box = document.createElement('span'); box.className = 'vfpinr'; menu.after(box);
    const list = () => [...pv.querySelectorAll('#views button,#cuts button')];
    const sync = () => {
      const p = new Set(load(r) || []);
      for (const b of list()) {
        let s = b.querySelector('.vfstar');
        if (!s) { if (!b.dataset.vfl) b.dataset.vfl = clean(b.textContent); s = document.createElement('span'); s.className = 'vfstar'; s.textContent = '☆'; s.title = 'Pin to the bar'; s.setAttribute('role', 'button');
          s.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); const q = new Set(load(r) || []), k = keyOf(b); q.has(k) ? q.delete(k) : q.add(k); save(r, [...q]); sync(); }); b.appendChild(s); }
        const on = p.has(keyOf(b)); if (s.classList.contains('on') !== on) { s.classList.toggle('on', on); s.textContent = on ? '★' : '☆'; s.title = on ? 'Unpin from the bar' : 'Pin to the bar'; }
      }
      const want = list().filter(b => p.has(keyOf(b)));
      const have = [...box.children].map(x => x.dataset.k).join('|');
      if (have !== want.map(keyOf).join('|')) {
        box.innerHTML = '';
        for (const b of want) { const c = document.createElement(B); c.type = 'button'; c.className = 'btn'; c.dataset.k = keyOf(b); c.textContent = label(b); c.addEventListener('click', () => b.click()); box.appendChild(c); }
      }
      for (const c of box.children) { const b = want.find(x => keyOf(x) === c.dataset.k); if (b) c.setAttribute('aria-pressed', isOn(b) ? 'true' : 'false'); }
    };
    let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; sync(); }); })
      .observe(pv, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-pressed']});
    const hint = document.createElement('div'); hint.className = 'pmh'; hint.style.cssText = 'font-weight:400;opacity:.8;text-transform:none;letter-spacing:0';
    hint.textContent = 'Tap ☆ to pin a view beside this menu'; pv.insertBefore(hint, pv.firstChild);
    sync(); return true;
  }

  /* rows are often built after the 3D model loads, so keep trying for a while (and keep watching late rows) */
  let tries = 0;
  const t = setInterval(() => {
    let done = true;
    for (const r of rows) { if (r.ok) continue; r.ok = r.heart ? heart(r) : watch(r); if (!r.ok) done = false; }
    if (done || ++tries > 240) clearInterval(t);
  }, 500);
  /* a row can move in or out of the picture when the window changes size or the picture fills the screen */
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => rows.forEach(r => r.slide && r.obs && apply(r)), 250); });
  window.VIEWFAV = {rows, apply: () => rows.forEach(r => r.obs && apply(r))};
})();
