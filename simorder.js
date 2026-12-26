/* Home page: order the simulators, star favourites and reorder them. Saved on this device (localStorage, with an
   in-memory copy if storage is blocked) under simOrder and simFavs; nav.js reads the same keys so the Simulators
   menu inside every simulator shows the same order. Favourites always come first. Default: brain, heart, lungs,
   kidneys, then the rest. Tap-only controls (↑ ↓ buttons, no dragging) so it works on phones and in the app. */
(function () {
  var DEF = ['brain-sim', 'heart', 'lungs', 'renal', 'blood', 'nervous-system', 'vascular', 'digestive', 'endocrine', 'musculoskeletal', 'reproductive', 'surgery', 'senses', 'whole'];
  var ICON = {'brain-sim': '🧠', heart: '🫀', lungs: '🫁', renal: '🫘', 'nervous-system': '⚡', vascular: '🩸', digestive: '🍽️', endocrine: '🦋', musculoskeletal: '🦴', reproductive: '🤰', blood: '🧪', surgery: '🔪', senses: '👁️', whole: '🧍'};
  var mem = {};
  function rd(k) { try { var v = localStorage.getItem(k); if (v) return JSON.parse(v); } catch (e) {} return mem[k] || null; }
  function wr(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var main = document.querySelector('main'); if (!main) return;
  var cards = [].slice.call(main.querySelectorAll('a.card'));
  if (!cards.length) return;
  var byId = {};
  cards.forEach(function (a) { var id = (a.getAttribute('href') || '').replace(/\/.*$/, ''); a.dataset.sim = id; byId[id] = a; });
  var ids = Object.keys(byId);
  function order() {
    var o = (rd('simOrder') || []).filter(function (id) { return byId[id]; });
    DEF.concat(ids).forEach(function (id) { if (byId[id] && o.indexOf(id) < 0) {
      // a simulator missing from a saved order goes back to its default spot
      var di = DEF.indexOf(id), at = o.length;
      if (di >= 0) for (var i = 0; i < o.length; i++) { if (DEF.indexOf(o[i]) > di) { at = i; break; } }
      o.splice(at, 0, id);
    } });
    return o;
  }
  function favs() { return (rd('simFavs') || []).filter(function (id) { return byId[id]; }); }
  function shown() { var f = favs(), o = order(); return o.filter(function (id) { return f.indexOf(id) >= 0; }).concat(o.filter(function (id) { return f.indexOf(id) < 0; })); }

  var st = document.createElement('style');
  st.textContent = '#sobar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:16px 0 0}' +
    '#sobar button{background:#12202b;border:1px solid #3a5a70;color:#e6eef3;border-radius:999px;padding:9px 14px;font:600 14px system-ui,-apple-system,sans-serif;cursor:pointer;min-height:40px}' +
    '#sobar button:hover{background:#18303f}#sobar .sohint{color:#9fb3c2;font-size:13px;flex:1 1 180px}#sobar .sodone{background:#14394a;border-color:#2bc4e0}' +
    '.sorow{position:relative}.sorow a.card{padding-right:60px}' +
    '.sostar{position:absolute;top:8px;right:8px;width:44px;height:44px;border-radius:50%;border:1px solid transparent;background:transparent;color:#7f97a8;font-size:22px;line-height:1;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent}' +
    '.sostar:hover{background:#18303f}.sostar[aria-pressed="true"]{color:#ffd24a}' +
    '.sohead{margin:22px 0 -6px;color:#9fb3c2;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.05em}' +
    '.sorow.fav a.card{border-color:#6b5a1e}' +
    '.soic{display:none;font-size:22px;margin-right:6px}' +
    'main.soedit .sorow a.card{pointer-events:none;padding:12px 150px 12px 14px;margin-top:8px}main.soedit .sorow a.card span{display:none}main.soedit .soic{display:inline}' +
    'main.soedit .sorow a.card b{font-size:16px}' +
    '.somv{display:none;position:absolute;top:50%;transform:translateY(-50%);right:56px;gap:6px}main.soedit .somv{display:flex}main.soedit .sostar{top:50%;transform:translateY(-50%)}' +
    '.somv button{width:42px;height:42px;border-radius:10px;border:1px solid #3a5a70;background:#12202b;color:#e6eef3;font-size:18px;cursor:pointer;padding:0}' +
    '.somv button:disabled{opacity:.3;cursor:default}.somv button:not(:disabled):hover{background:#18303f}' +
    '.sorow.soflash a.card{outline:2px solid #2bc4e0}';
  document.head.appendChild(st);

  var bar = document.createElement('div'); bar.id = 'sobar';
  bar.innerHTML = '<button type="button" class="soorg" aria-pressed="false">↕ Organize</button><span class="sohint">Tap ☆ to favorite a simulator. Favorites go to the top.</span>';
  cards[0].parentNode.insertBefore(bar, cards[0]);
  var orgBtn = bar.querySelector('.soorg'), hint = bar.querySelector('.sohint');
  var reset = document.createElement('button'); reset.type = 'button'; reset.textContent = '↺ Reset order'; reset.style.display = 'none';
  bar.appendChild(reset);

  var rows = {};
  ids.forEach(function (id) {
    var a = byId[id], row = document.createElement('div'); row.className = 'sorow'; row.dataset.sim = id;
    a.parentNode.insertBefore(row, a); row.appendChild(a);
    var ic = document.createElement('i'); ic.className = 'soic'; ic.style.fontStyle = 'normal'; ic.textContent = ICON[id] || '•';
    a.insertBefore(ic, a.firstChild);
    var name = (a.querySelector('b') || a).textContent.replace(/\s*→\s*$/, '');
    var s = document.createElement('button'); s.type = 'button'; s.className = 'sostar';
    s.onclick = function (e) { e.preventDefault(); e.stopPropagation(); toggleFav(id); };
    var mv = document.createElement('div'); mv.className = 'somv';
    mv.innerHTML = '<button type="button" class="soup" aria-label="Move ' + name + ' up">↑</button><button type="button" class="sodn" aria-label="Move ' + name + ' down">↓</button>';
    mv.querySelector('.soup').onclick = function (e) { e.preventDefault(); move(id, -1); };
    mv.querySelector('.sodn').onclick = function (e) { e.preventDefault(); move(id, 1); };
    row.appendChild(mv); row.appendChild(s);
    rows[id] = {row: row, star: s, name: name};
  });
  var hFav = document.createElement('div'); hFav.className = 'sohead'; hFav.textContent = '★ Favorites';
  var hAll = document.createElement('div'); hAll.className = 'sohead'; hAll.textContent = 'All simulators';

  function render() {
    var f = favs(), list = shown(), anchor = bar;
    function place(el) { anchor.parentNode.insertBefore(el, anchor.nextSibling); anchor = el; }
    if (f.length) place(hFav); else if (hFav.parentNode) hFav.remove();
    list.forEach(function (id, i) {
      if (f.length && i === f.length) place(hAll);
      var r = rows[id], on = f.indexOf(id) >= 0; place(r.row);
      r.row.classList.toggle('fav', on);
      r.star.textContent = on ? '★' : '☆'; r.star.setAttribute('aria-pressed', on);
      r.star.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + r.name + (on ? ' from favorites' : ' to favorites'));
      r.star.title = on ? 'Remove from favorites' : 'Add to favorites';
      // ↑ ↓ move within its own group (favourites, or the rest)
      var grp = on ? list.slice(0, f.length) : list.slice(f.length), gi = grp.indexOf(id);
      r.row.querySelector('.soup').disabled = gi === 0; r.row.querySelector('.sodn').disabled = gi === grp.length - 1;
    });
    if (!f.length && hAll.parentNode) hAll.remove();
  }
  function toggleFav(id) {
    var f = favs(), i = f.indexOf(id);
    if (i >= 0) f.splice(i, 1); else f.push(id);
    wr('simFavs', f); render(); flash(id);
  }
  function move(id, d) {
    var list = shown(), f = favs(), on = f.indexOf(id) >= 0;
    var grp = on ? list.slice(0, f.length) : list.slice(f.length), gi = grp.indexOf(id), j = gi + d;
    if (j < 0 || j >= grp.length) return;
    var other = grp[j], o = order(), a = o.indexOf(id), b = o.indexOf(other);
    o[a] = other; o[b] = id; wr('simOrder', o); render(); flash(id);
    var r = rows[id].row.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) rows[id].row.scrollIntoView({block: 'center', behavior: 'smooth'});
  }
  function flash(id) { var r = rows[id].row; r.classList.add('soflash'); clearTimeout(r._t); r._t = setTimeout(function () { r.classList.remove('soflash'); }, 600); }
  function edit(on) {
    main.classList.toggle('soedit', on); orgBtn.setAttribute('aria-pressed', on);
    orgBtn.textContent = on ? '✓ Done' : '↕ Organize'; orgBtn.classList.toggle('sodone', on);
    hint.textContent = on ? 'Use ↑ ↓ to move. ☆ adds a favorite. Saved on this device.' : 'Tap ☆ to favorite a simulator. Favorites go to the top.';
    reset.style.display = on ? '' : 'none';
  }
  orgBtn.onclick = function () { edit(!main.classList.contains('soedit')); };
  reset.onclick = function () { wr('simOrder', DEF.slice()); wr('simFavs', []); render(); };
  render();
  if (/organi[sz]e/.test(location.hash)) { edit(true); setTimeout(function () { bar.scrollIntoView({block: 'start'}); }, 50); }
  window.__simOrder = {order: order, favs: favs, shown: shown};
})();
