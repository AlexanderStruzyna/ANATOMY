/* Home page: order the simulators, star favourites and reorder them. Saved on this device (localStorage, with an
   in-memory copy if storage is blocked) under simOrder and simFavs; nav.js reads the same keys so the Simulators
   menu inside every simulator shows the same order. Favourites always come first. Default: brain, heart, lungs,
   kidneys, then the rest. Tap-only controls (Earlier and Later buttons, no dragging) so it works on phones and in the app. */
(function () {
  var DEF = ['brain-sim', 'heart', 'lungs', 'renal', 'blood', 'nervous-system', 'vascular', 'digestive', 'endocrine', 'musculoskeletal', 'reproductive', 'surgery', 'senses', 'whole'];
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

  // styles are in index.html
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1L3.2 9.6l6.1-.8z"/></svg>';
  var grid = cards[0].parentNode, bar = document.getElementById('sobar'), acts = document.createElement('div');
  acts.innerHTML = '<button type="button" class="btn soreset" style="display:none">Reset order</button><button type="button" class="btn soorg" aria-pressed="false">Change the order</button>';
  bar.appendChild(acts);
  var orgBtn = acts.querySelector('.soorg'), reset = acts.querySelector('.soreset');

  var rows = {};
  ids.forEach(function (id) {
    var a = byId[id], row = document.createElement('div'); row.className = 'sorow'; row.dataset.sim = id;
    grid.insertBefore(row, a); row.appendChild(a);
    var name = a.querySelector('b').textContent;
    var s = document.createElement('button'); s.type = 'button'; s.className = 'sostar'; s.innerHTML = STAR;
    s.onclick = function () { toggleFav(id); };
    var mv = document.createElement('div'); mv.className = 'somv';
    mv.innerHTML = '<button type="button" class="soup" aria-label="Move ' + name + ' earlier">Earlier</button><button type="button" class="sodn" aria-label="Move ' + name + ' later">Later</button>';
    mv.querySelector('.soup').onclick = function () { move(id, -1); };
    mv.querySelector('.sodn').onclick = function () { move(id, 1); };
    row.appendChild(s); row.appendChild(mv);
    rows[id] = {row: row, star: s, name: name};
  });

  function render() {
    var f = favs(), list = shown(), had = document.activeElement;
    list.forEach(function (id) {
      var r = rows[id], on = f.indexOf(id) >= 0; grid.appendChild(r.row);
      r.star.setAttribute('aria-pressed', on);
      r.star.title = (on ? 'Remove from' : 'Add to') + ' favorites (favorites come first)';
      r.star.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + r.name + (on ? ' from favorites' : ' to favorites'));
      // Earlier and Later move within its own group (favorites, or the rest)
      var grp = on ? list.slice(0, f.length) : list.slice(f.length), gi = grp.indexOf(id);
      r.row.querySelector('.soup').disabled = gi === 0; r.row.querySelector('.sodn').disabled = gi === grp.length - 1;
    });
    if (had && had !== document.activeElement && grid.contains(had)) had.focus({preventScroll: true});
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
    orgBtn.textContent = on ? 'Done' : 'Change the order';
    reset.style.display = on ? '' : 'none';
  }
  orgBtn.onclick = function () { edit(!main.classList.contains('soedit')); };
  reset.onclick = function () { wr('simOrder', DEF.slice()); wr('simFavs', []); render(); };
  render();
  if (/organi[sz]e/.test(location.hash)) { edit(true); setTimeout(function () { bar.scrollIntoView({block: 'start'}); }, 50); }
  window.__simOrder = {order: order, favs: favs, shown: shown};
})();
