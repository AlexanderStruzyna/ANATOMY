/* partwire.js: hands the brain's structure explorer (XE, selectX) to the shared ../partfocus.js, so opening a part in the
   🔬 Anatomy and physiology panel selects the same structure in 3D (lime glow, best view), and hands brain cases to
   ../crosslink.js ("This patient in other simulators"; ?case=<id> opens a brain case from another simulator).
   Runs as an x-brainwait script, so it sees the page's XE, selectX, PRE and start. */
(function () {
  window.__brainParts = {
    items: function () { return typeof XE === 'undefined' ? [] : XE.map(function (e, i) { return [e.name, i]; }); },
    select: function (i) { selectX(i); }
  };
  // cases: PRE groups hold [id, name, scenario]; find which one a scenario object came from
  function allCases() { var out = []; if (typeof PRE === 'undefined') return out; for (var g in PRE) for (var x of PRE[g] || []) if (x && x[0] && x[2]) out.push(x); return out; }
  window.__simCases = function () { return allCases().map(function (x) { return [x[0], x[1]]; }); };
  if (typeof start === 'function' && !start.__cs) {
    var orig = start;
    window.start = function (o) {
      var r = orig.apply(this, arguments);
      try { var hit = o && allCases().find(function (x) { return x[1] === o.title; }); if (window.CrossSim) window.CrossSim.open(hit ? hit[0] : null); } catch (e) {}
      return r;
    };
    window.start.__cs = 1;
  }
  // Open the case only when every add-on file has run: bvitals.js gives a case its patient and its id (SC.pid), and without
  // that id there is no "🎬 Step by step" button and no vitals. The add-ons wait in the page as text/x-brainwait until their turn.
  var id = new URLSearchParams(location.search).get('case'), tries = 0;
  (function go() {
    var ready = window.BVITALS && window.CaseWalk && !document.querySelector('script[type="text/x-brainwait"]');
    if (!ready && ++tries < 240) { setTimeout(go, 250); return; }
    if (typeof SC === 'undefined') return;
    try {
      // a case picked by hand while the page was still loading is opened again, now with its patient
      if (SC) { var on = document.querySelector('.chip[data-p].on'); if (!SC.pid && on) on.click(); return; }
      var hit = id && allCases().find(function (x) { return x[0] === id; }); if (!hit) return;
      document.querySelectorAll('.chip[data-p]').forEach(function (c) { c.classList.toggle('on', c.dataset.p === id); });
      window.start(Object.assign({title: hit[1]}, JSON.parse(JSON.stringify(hit[2]))));
    } catch (e) { console.warn('[partwire] case', e); }
  })();
})();
