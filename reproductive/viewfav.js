/* viewfav.js: tidy view buttons with favourites, shared by every simulator.
   Each view row keeps only its pinned views (2 or 3 by default) plus whatever view is switched on right now.
   "▾ More views" opens a menu with every view; tap a view to go there, tap ☆ to pin it to the bar (★ = pinned).
   Pins are saved per simulator and per row on this device. The original buttons stay where they are and keep
   their own click code: this file only hides or shows them, so nothing about how a view works changes.
   Copy this file into each sim folder and load it after the page scripts:
   <script src="viewfav.js?v=1" data-sim="lungs" defer></script>                                             */
(() => {
  if (window.__viewfav) return; window.__viewfav = 1;
  const me = document.currentScript;
  const sim = (me && me.dataset.sim) || (location.pathname.split('/').filter(Boolean).slice(-2).find(p => !/\./.test(p)) || 'sim');
  const B = 'button';
  /* rows per simulator: sel = the row, pick = which buttons in it are views, pin = always shown (not part of the menu),
     def = default pins (start of the button text, case ignored), groups = optional sections in the menu */
  const CFG = {
    'brain-sim': [{sel: '#views', name: 'Views', pin: '#sugBtn,#vMore', def: ['↺ Whole brain', 'Front', 'Slice'], top: true,
      groups: [['Camera angles', /^(Whole brain|Front|Left|Right|Top|Base|Back|Medial)/i], ['Show inside', /^(See-through|Slice|Arteries|Angiogram|Nerves|.*Symptoms)/i], ['Screen', /./]]}],
    'heart': [{heart: true}],
    'lungs': [
      {sel: '#lens', name: 'Focus', ml: 'More focus views', def: ['🔍 Show the problem', '🫁 Whole lung', '🎛 Ventilator'], top: true},
      {sel: '#views', name: 'View', def: ['Front', 'Right side', 'Airway tree']},
      {sel: '#cuts', name: 'Slice', ml: 'More slices', def: ['Off', 'Coronal', 'Axial']}],
    'nervous-system': [
      {sel: '#views', name: 'View', def: ['Whole body', 'Spine and cord', 'Brachial plexus']},
      {sel: '#maps', name: 'Map', ml: 'More maps', def: ['Plain', 'Dermatomes', 'Myotomes']}],
    'vascular': [{sel: '#views', name: 'View', def: ['Whole body', 'Brain', 'Abdomen']}],
    'endocrine': [
      {sel: '#views', name: 'View', def: ['Whole body', 'Thyroid', 'Adrenals']},
      {sel: '#slices', name: 'Slice', ml: 'More slices', def: ['Sella', 'Neck']}],
    'digestive': [{sel: '#views', name: 'View', def: ['Front', 'Stomach', 'Liver']}],
    'reproductive': [{sel: '#views', name: 'View', def: ['Front', 'Side', 'Pelvis']}],
    'renal': [{sel: '#views', name: 'View', def: ['Front', 'Kidneys', 'Pelvis']}],
    'musculoskeletal': [{sel: '#viewbar', name: 'View', pick: 'button[data-v]', def: ['Front', 'Back', 'Left side']}],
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

  function views(r) {
    const el = document.querySelector(r.sel); if (!el) return [];
    const pin = r.pin ? new Set(el.querySelectorAll(r.pin)) : new Set();
    return [...el.querySelectorAll(r.pick || B)].filter(b => !pin.has(b) && !b.classList.contains('vfmore') && b.closest(r.sel) === el && !b.closest('#vfpop'));
  }
  function pins(r, list) {
    const saved = load(r); if (saved) return new Set(saved);
    const s = new Set(); for (const d of r.def || []) { const c = clean(d).toLowerCase(); const b = list.find(x => clean(x.textContent).toLowerCase().startsWith(c)); if (b) s.add(keyOf(b)); }
    if (!s.size) list.slice(0, 3).forEach(b => s.add(keyOf(b)));
    return s;
  }

  /* ---------------------------------------------------------------- in-row mode */
  function apply(r) {
    const el = document.querySelector(r.sel); if (!el) return;
    if (sim === 'brain-sim') { el.classList.remove('vless'); const vm = el.querySelector('#vMore'); if (vm && !vm.classList.contains('vfh')) vm.classList.add('vfh'); }
    const list = views(r); if (list.length < 4) { list.forEach(b => b.classList.remove('vfh')); if (r.more) r.more.classList.add('vfh'); return; }
    const p = pins(r, list); let hid = 0;
    for (const b of list) { const show = p.has(keyOf(b)) || isOn(b); if (b.classList.contains('vfh') === show) b.classList.toggle('vfh', !show); if (!show && !gone(b)) hid++; }
    if (!r.more) {
      const m = document.createElement(B); m.type = 'button'; m.className = (list[0].className.replace(/\b(on|vfh|xm)\b/g, '') + ' vfmore').trim();
      m.setAttribute('aria-haspopup', 'true'); m.title = 'Every view. Tap ☆ to pin a view to this bar.';
      m.addEventListener('click', e => { e.stopPropagation(); popOpen(r, m); }); r.more = m;
    }
    const last = list[list.length - 1]; const want = r.pick ? last.nextSibling : null;
    if (r.pick ? r.more.previousSibling !== last : r.more.parentNode !== el || r.more !== el.lastElementChild) {
      if (r.pick) last.parentNode.insertBefore(r.more, want); else el.appendChild(r.more);
    }
    const txt = '▾ ' + (r.ml || 'More views') + (hid ? ' (' + hid + ')' : '');
    if (r.more.textContent !== txt) r.more.textContent = txt;
    r.more.classList.toggle('vfh', false);
    if (popR === r) popRender();
  }
  function watch(r) {
    const el = document.querySelector(r.sel); if (!el || r.obs) return !!r.obs;
    let q = 0; const go = () => { q = 0; apply(r); };
    r.obs = new MutationObserver(ms => { if (!q && ms.some(m => m.target !== el || m.type === 'childList')) q = requestAnimationFrame(go); });
    r.obs.observe(el, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-pressed', 'style', 'hidden']});
    apply(r); return true;
  }

  /* ---------------------------------------------------------------- the menu */
  let pop = null, popR = null, popBtn = null;
  function popEl() {
    if (pop) return pop;
    pop = document.createElement('div'); pop.id = 'vfpop'; pop.setAttribute('role', 'menu'); document.body.appendChild(pop);
    pop.addEventListener('click', e => {
      const s = e.target.closest('.vfs'), g = e.target.closest('.vfgo'), x = e.target.closest('.vfx'), rs = e.target.closest('.vfrs');
      if (x) return popClose();
      if (rs) { save(popR, null); apply(popR); return popRender(); }
      const list = views(popR), b = (s || g) && list.find(v => keyOf(v) === (s || g).dataset.k); if (!b) return;
      if (s) { const p = pins(popR, list), k = keyOf(b); p.has(k) ? p.delete(k) : p.add(k); save(popR, [...p]); apply(popR); popRender(); }
      else { popClose(); b.click(); }
    });
    document.addEventListener('pointerdown', e => { if (pop.classList.contains('on') && !e.target.closest('#vfpop') && e.target !== popBtn) popClose(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') popClose(); });
    addEventListener('resize', () => { if (pop.classList.contains('on')) place(); });
    return pop;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
  function popRender() {
    const r = popR, list = views(r).filter(b => !gone(b)), p = pins(r, list);
    const groups = r.groups ? r.groups.map(([n, re]) => [n, re, []]) : [[r.name === 'Views' ? 'Views' : r.name, /./, []]];
    for (const b of list) { const t = label(b); (groups.find(g => g[1].test(t)) || groups[groups.length - 1])[2].push(b); }
    const n = list.filter(b => p.has(keyOf(b))).length;
    const html = `<div class="vfhd">${esc(r.name === 'View' ? 'Views' : r.name)} <small>tap ☆ to pin to the bar</small><button class="vfx" aria-label="Close">✕</button></div>` +
      groups.filter(g => g[2].length).map(g => (groups.length > 1 ? `<div class="vfg">${esc(g[0])}</div>` : '') + g[2].map(b => {
        const k = esc(keyOf(b)), pn = p.has(keyOf(b));
        return `<div class="vfi"><button type="button" class="vfgo${isOn(b) ? ' on' : ''}" data-k="${k}">${esc(label(b))}</button><button type="button" class="vfs${pn ? ' on' : ''}" data-k="${k}" aria-pressed="${pn}" title="${pn ? 'Unpin from the bar' : 'Pin to the bar'}" aria-label="${pn ? 'Unpin' : 'Pin'} ${esc(label(b))}">${pn ? '★' : '☆'}</button></div>`;
      }).join('')).join('') +
      `<div class="vfft">${n} pinned${n > 3 ? ' (2 or 3 keeps the bar tidy)' : ''}<button type="button" class="vfrs">Reset pins</button></div>`;
    /* only rebuild when something changed: rebuilding mid-tap swallows the tap on phones */
    if (html !== pop._html) { pop._html = html; pop.innerHTML = html; }
  }
  function place() {
    if (innerWidth <= 620) { pop.style.left = pop.style.top = ''; return; }
    const rc = popBtn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, rc.right - w)) + 'px';
    pop.style.top = (rc.top - h - 6 > 8 ? rc.top - h - 6 : Math.max(8, Math.min(innerHeight - h - 8, rc.bottom + 6))) + 'px';
  }
  function popOpen(r, btn) {
    popEl(); if (pop.classList.contains('on') && popR === r) return popClose();
    popR = r; popBtn = btn; popRender(); pop.classList.add('on'); btn.setAttribute('aria-expanded', 'true'); place();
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

  /* rows are often built after the 3D model loads, so keep trying for a while */
  let tries = 0;
  const t = setInterval(() => {
    let done = true;
    for (const r of rows) { if (r.ok) continue; r.ok = r.heart ? heart(r) : (watch(r) && views(r).length >= 2); if (!r.ok) done = false; }
    if (done || ++tries > 240) clearInterval(t);
  }, 500);
  window.VIEWFAV = {rows, apply: () => rows.forEach(r => r.ok && !r.heart && apply(r))};
})();
