// cutstep.js: the "Cut through at the problem" step of 🎬 Step by step in the bones, digestive and hormone simulators
// (the nerves simulator has its own in nervous-system/stage3d.js). The simulator moves its own slice tool to the problem in its
// sync(); this file names what the knife went through, on the model and in the step picture, and copies the live 3D cut into the step box.
//   CutStep.add(steps, id, text)                 puts the step after the cause step
//   CutStep.show({id, ax, at, p, R, marks})      sync: the plane is ax ('x'|'y'|'z') = at, names are read within R cm of p, marks = [[name, point, mesh, reach, 1 = finding]]
//   CutStep.off()                                 any other step, or the player closed
//   CutStep.labels()                              rows for window.__WALKACT.labels
(function () {
  if (window.CutStep) return;
  var cur = null, pic = null, n = 0, hooked = null;
  var X = function () { return window.__X3D; };
  var SKIP = /^(skin|csf|nucleus|perit|connective|wall|tooth|duct|pduct|eye|cart|cartilage)$/, RANK = {bone: 1, muscle: 1};
  var KEY = {womb: ['#c47a7e', 'womb muscle with its darker lining'], prost: ['#d8b0a0', 'prostate gland'], testis: ['#d8b89a', 'testis'], erect: ['#7a2a3a', 'erectile tissue, full of blood spaces'], artery: ['#b3202a', 'artery'], veinb: ['#4a4f9a', 'vein'], brain: ['#d9a0a4', 'brain'], lung: ['#d99a96', 'lung'], kidney: ['#8f3f33', 'kidney: pale brown cortex outside, darker pyramids, yellow fat in the middle'], fat: ['#ecd9a4', 'fat under the skin'], muscle: ['#9c3a33', 'muscle'], bone: ['#e9dfc8', 'bone, with red or yellow marrow inside'], organ: ['#8c4a3c', 'solid organ'], gut: ['#d59a8c', 'bowel wall, dark inside'], vein: ['#b3202a', 'blood in a vessel'], gland: ['#d8a24a', 'gland'], void: ['#5b616d', 'organs that this model does not draw (brain, lungs, belly)']};
  function key(ks) { return '<b>Colors on the cut:</b> ' + ks.map(function (k) { return '<i style="display:inline-block;width:.8em;height:.8em;border-radius:3px;margin:0 .3em 0 .5em;background:' + KEY[k][0] + '"></i>' + KEY[k][1]; }).join(', ') + '.'; }
  // where the plane crosses a part: the outline as line pieces, then the middle of the widest stretch inside it
  function crossing(m, i, at, box) {
    var g = m.geometry, P = g.attributes.position, I = g.index, a = (i + 1) % 3, b = (i + 2) % 3, N = I ? I.count : P.count, S = [], v = [0, 0, 0], q = P.array, st = P.itemSize;
    if (!q || P.isInterleavedBufferAttribute) return null; if (cur.mw && !still(m)) { var e4 = m.matrixWorld.elements, o3 = q; q = new Float32Array(P.count * 3); st = 3; for (var z = 0; z < P.count; z++) { var X0 = o3[z * P.itemSize], Y0 = o3[z * P.itemSize + 1], Z0 = o3[z * P.itemSize + 2]; for (var r3 = 0; r3 < 3; r3++) q[z * 3 + r3] = e4[r3] * X0 + e4[4 + r3] * Y0 + e4[8 + r3] * Z0 + e4[12 + r3]; } }
    for (var t = 0; t < N; t += 3) {
      for (var k = 0; k < 3; k++) v[k] = (I ? I.array[t + k] : t + k) * st;
      var c = [];
      for (k = 0; k < 3; k++) { var o = v[k], e = v[(k + 1) % 3], d0 = q[o + i] - at, d1 = q[e + i] - at; if ((d0 < 0) !== (d1 < 0)) { var f = d0 / (d0 - d1); c.push(q[o + a] + (q[e + a] - q[o + a]) * f, q[o + b] + (q[e + b] - q[o + b]) * f); } }
      if (c.length === 4) S.push(c);
    }
    if (S.length < 3) return null;
    var lo = 1e9, hi = -1e9, best = null; S.forEach(function (s) { lo = Math.min(lo, s[1], s[3]); hi = Math.max(hi, s[1], s[3]); });
    for (k = 1; k < 8; k++) { var y = lo + (hi - lo) * k / 8, xs = []; S.forEach(function (s) { if ((s[1] < y) !== (s[3] < y)) xs.push(s[0] + (s[2] - s[0]) * (y - s[1]) / (s[3] - s[1])); }); xs.sort(function (p, r) { return p - r; });
      for (var j = 0; j + 1 < xs.length; j += 2) { var w = xs[j + 1] - xs[j], x = (xs[j] + xs[j + 1]) / 2, far = Math.hypot(x - box.p[a], y - box.p[b]); if (far > box.R) continue; var sc = Math.min(w, (hi - lo) * 1.2) - far * .12; if (!best || sc > best.sc) best = {sc: sc, w: Math.min(w, hi - lo), x: x, y: y, far: far}; } }
    if (!best) return null; var r = [0, 0, 0]; r[i] = at; r[a] = best.x; r[b] = best.y; return {p: r, w: best.w, far: best.far};
  }
  function still(m) { var e = m.matrixWorld.elements; return Math.abs(e[0] - 1) + Math.abs(e[5] - 1) + Math.abs(e[10] - 1) + Math.abs(e[1]) + Math.abs(e[2]) + Math.abs(e[6]) + Math.abs(e[12]) + Math.abs(e[13]) + Math.abs(e[14]) < 1e-4; }   // mw: the parts of this model are moved and stretched by a case (reproductive)
  function names() {
    if (!cur) return []; if (cur.labs) return cur.labs; var x = X(), i = {x: 0, y: 1, z: 2}[cur.ax], L = [], out = [], seen = {}, kinds = {}, inside = [];
    // a mark can bring its mesh: the name then sits on the cut face of that part, and nothing else is named inside it
    (cur.marks || []).forEach(function (k) { if (!k[1]) return; var p = k[1].toArray ? k[1].toArray() : k[1], c = k[2] && k[2].isMesh && k[2].geometry.attributes.position ? crossing(k[2], i, cur.at, {p: p, R: k[3] || 6}) : null; if (c && k[4]) inside.push([c.p, c.w * .5]); out.push({t: k[0], p: c ? c.p : p, c: '#ff7a6a'}); });
    (typeof cur.parts === 'function' ? cur.parts() : x.S.parts || []).concat(window.CutMuscle ? window.CutMuscle.parts() : []).forEach(function (p) {
      var m = p.mesh; if (!m || !m.isMesh || !m.visible || !m.parent || SKIP.test(p.c) || p.line) return; var g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); var b = g.boundingBox; if (cur.mw && !still(m)) { m.updateWorldMatrix(true, false); b = b.clone().applyMatrix4(m.matrixWorld); } var lo = b.min.toArray(), hi = b.max.toArray();
      if (lo[i] > cur.at - .1 || hi[i] < cur.at + .1) return; for (var k = 0; k < 3; k++) if (k !== i && (lo[k] > cur.p[k] + cur.R || hi[k] < cur.p[k] - cur.R)) return;
      var c = crossing(m, i, cur.at, cur); if (c && c.w > .25 && !(cur.hid && cur.hid(c.p)) && !inside.some(function (o) { return Math.hypot(o[0][0] - c.p[0], o[0][1] - c.p[1], o[0][2] - c.p[2]) < o[1]; })) L.push({p: p, c: c, s: c.far - Math.min(4, c.w) * 1.6}); });
    L.sort(function (a, b) { return a.s - b.s; });
    L.forEach(function (q) { var t = name(q.p), k = q.p.c; if (out.length >= 7 || seen[t] || (kinds[k] || 0) >= (RANK[k] ? 3 : 4) || out.some(function (o) { return o.t.toLowerCase() === t.toLowerCase(); })) return; seen[t] = 1; kinds[k] = (kinds[k] || 0) + 1; out.push({t: t, p: q.c.p, c: k === 'bone' ? '#e9dfc8' : k === 'muscle' ? '#ff9d8f' : '#8fd0ff'}); });
    return cur.labs = out;
  }
  function name(p) { var t = String(p.n || p.name || '').replace(/_/g, ' ').replace(/^(set|body) of (the )?/i, '').replace(/^(.*?)\b(right|left) (.*)$/i, function (_, a, s, b) { return cur && cur.side === 0 ? a + b : s + ' ' + a + b; }).replace(/\s*\([^)]*\)/g, '').trim(); t = t.toLowerCase().replace(/\b(achilles|douglas|vater|bartholin|skene|cowper|buck)\b/g, function (w) { return w[0].toUpperCase() + w.slice(1); }); return t[0] ? t[0].toUpperCase() + t.slice(1) : t; }
  // the live view goes into the step box: copied right after the simulator has drawn it
  function hook(r) {
    if (hooked === r) return; hooked = r; var draw = r.render;
    r.render = function (s, c) { var f = r.info.render.frame; draw.apply(r, arguments); if (cur && !cur.nopic && r.info.render.frame !== f && c === X().camera && !r.getRenderTarget() && (n++ % 3 === 0 || !cur.ok)) snap(r); };
  }
  function area() {   // the free part of the 3D view, in CSS pixels of the canvas
    var e = X().renderer.domElement, W = e.clientWidth || 1, H = e.clientHeight || 1, w = W, h = w * .6; if (h > H) { h = H; w = h / .6; } return {x: (W - w) / 2, y: (H - h) / 2, w: w, h: h, W: W, H: H}; }
  function snap(r) { var e = r.domElement, f = area(), k = e.width / f.W; if (!pic) { pic = document.createElement('canvas'); pic.width = 1000; pic.height = 600; } try { pic.getContext('2d').drawImage(e, f.x * k, f.y * k, f.w * k, f.h * k, 0, 0, 1000, 600); cur.ok = true; } catch (er) {} }
  function anim(G, p) {
    var c = G.ctx, on = cur && cur.id === p.id; G.bg('#0c141b', '#0c141b'); if (on && cur.ok) c.drawImage(pic, 0, 0, 1000, 600);
    if (!G.lab) return; G.title(on ? p.title : 'Switch on 3D follows to see the cut on the body'); if (!on || !cur.ok || G.lt < 1.4) return;
    var f = area(), v = new (X().THREE.Vector3)(), L = [];
    names().forEach(function (o) { v.fromArray(o.p).project(X().camera); var x = ((v.x + 1) / 2 * f.W - f.x) / f.w * 1000, y = ((1 - v.y) / 2 * f.H - f.y) / f.h * 600; if (v.z < 1 && x > 40 && x < 960 && y > 70 && y < 580) L.push({x: x, y: y, t: o.t}); });
    L = L.slice(0, 6); L.sort(function (a, b) { return a.x - b.x; }); var h = Math.ceil(L.length / 2);
    [L.slice(0, h), L.slice(h)].forEach(function (S, s) { S.sort(function (a, b) { return a.y - b.y; }).forEach(function (o, i) { G.label(o.x, o.y, o.t, s ? 850 : 150, 130 + (i + .5) * 400 / S.length, {}); }); });
  }
  // for a player with a canvas of its own (vessels, reproductive): the live cut fills W x H; say(x, y, text, labelX, labelY) draws one name
  function paint(c, W, H, id, lt, say) {
    var L = []; c.save(); c.scale(W / 1000, H / 600);
    anim({ctx: c, lab: !!say, lt: lt, bg: function (a) { c.fillStyle = a; c.fillRect(0, 0, 1000, 600); }, title: function () {}, label: function (x, y, t, lx, ly) { L.push([x * W / 1000, y * H / 600, t, lx * W / 1000, ly * H / 600]); }}, {id: id, title: ''});
    c.restore(); L.forEach(function (o) { say.apply(null, o); }); return !!(cur && cur.ok);
  }
  function add(steps, id, o) {
    if (window.WalkGen) window.WalkGen.anims.cut3d = anim; if (window.CaseWalk) window.CaseWalk.anims.cut3d = anim; var at = steps.findIndex(function (s) { return s.sy && s.sy.k === 'cause'; }); if (at < 0) return;
    steps.splice(at + 1, 0, {t: 'Cut through at the problem', lv: 'Gross anatomy', anim: 'cut3d', p: {id: id, title: o.title || 'The body cut open at the problem'}, d: o.d + ' ' + key(o.key), three: 'A real cut through the body', sy: {k: 'cut'}});
  }
  // the body map, the level list and the clock would lie under the names: they step aside during this step
  function clear(on) { if (on && !document.getElementById('cutonc')) { var s = document.createElement('style'); s.id = 'cutonc'; s.textContent = 'body.cuton :is(#bmap,#rail,#clock,#trav){visibility:hidden!important}'; document.head.appendChild(s); } document.body.classList.toggle('cuton', !!on); }
  window.CutStep = {add: add, key: key, paint: paint, anim: anim, names: names, state: function () { return cur; }, picture: function () { return cur && cur.ok ? pic : null; }, on: function () { return !!cur; },
    show: function (o) { if (o.p.toArray) o.p = o.p.toArray(); cur = o; n = 0; clear(1); if (!o.nopic) hook(X().renderer);      // nopic: a player without a picture of its own (reproductive)
      if (X().redraw) X().redraw(); },
    renew: function () { if (cur) { cur.labs = null; if (cur.onnames) cur.onnames(); if (window.WalkAct && window.WalkAct.relabel) window.WalkAct.relabel('cut'); if (X().redraw) X().redraw(); } },   // parts came later (cutmuscle.js): name them too
    off: function () { var was = !!cur; cur = null; clear(0); return was; },
    labels: function () { return names().map(function (o) { var v = new (X().THREE.Vector3)().fromArray(o.p); return {name: o.t, say: '', col: o.c, at: function () { return v; }}; }); }};
})();
