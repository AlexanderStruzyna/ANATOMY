// casekit.js: a small engine that turns a table of buildable conditions into a kit for casebuild.js. Used by every
// simulator except vascular (which has its own, wound-drawing kit) and the brain (its own mixed-injury builder).
// A build RIDES ON one of the simulator's own cases (`base`): the case's fields are changed in place (`patch`), so that
// the 3D model, the monitor, Step by step, treatments and the differential all keep working, and are put back when the
// case is left. What the choices change is shown in the box under the case name (🧱 This build, reports, 🔪 Cutaway).
//
// CaseKit.define({title, intro, examples, native(x, sum) -> patch for the simulator's own name / story fields,
//   what: {key: {n, g (group), al, d, side: 1, base: 'id' | x => 'id', f: [fields] | spec => [fields], fit(spec, pt),
//     calc(x) -> numbers worked out once and kept in x.c, title(x), story(x), find(x), plan(x), pearl(x), lines(x),
//     patch(x) -> more field changes, reports(x), cut(x), notes(x), after(x, simBuild)}}})
// x = {spec, pt, H, G, I (CASEIMG pictures), W (the condition), s ('L' | 'R'), c, o(k) -> the option picked in field k,
//      sn ('left' | 'right'), Sn, he, his, He, His, who}
(() => {
  if (window.CaseKit) return;
  const SIDE = {k: 'side', n: 'Side', type: 'pick', def: 'L', opts: [{v: 'L', n: 'Left', al: ['left', 'lt', 'l'], not: 'right'}, {v: 'R', n: 'Right', al: ['right', 'rt', 'r'], not: 'left'}]};
  function define(D) {
    const WH = D.what, keys = Object.keys(WH), first = D.def || keys[0];
    const Wf = (W, spec) => (typeof W.f === 'function' ? W.f(spec) : W.f) || [];
    function fields(spec) {
      const f = [{k: 'what', n: D.ask || 'What is going on', type: 'find', def: first, hint: D.hint || 'Pick a problem, or describe the patient above.', opts: keys.map(v => ({v, n: WH[v].n, g: WH[v].g, al: WH[v].al, d: WH[v].d}))}];
      const W = WH[spec.what] || WH[first];
      if (W.side) f.push(typeof W.side === 'object' ? {...SIDE, ...W.side} : SIDE);
      return f.concat(Wf(W, spec));
    }
    function ctx(spec, pt, H) {
      const W = WH[spec.what] || WH[first], fl = fields(spec), s = spec.side || 'L', F = pt.sex === 'F';
      const x = {spec, pt, H, G: H.g, I: window.CASEIMG, W, s, sn: s === 'R' ? 'right' : 'left', Sn: s === 'R' ? 'Right' : 'Left',
        he: F ? 'she' : 'he', his: F ? 'her' : 'his', He: F ? 'She' : 'He', His: F ? 'Her' : 'His', him: F ? 'her' : 'him', who: H.who(pt, H.seed),
        o: k => { const d = fl.find(q => q.k === k); return (d && d.opts && d.opts.find(q => String(q.v) === String(spec[k]))) || {}; }, on: (...ks) => ks.some(k => pt.cond.includes(k)), n: k => +spec[k] || 0};
      x.c = W.calc ? W.calc(x) || {} : {};
      return x;
    }
    const call = (f, x, d) => { if (typeof f !== 'function') return f == null ? d : f; const r = f(x); return r == null ? d : r; };
    const K = {title: D.title, intro: D.intro, examples: D.examples, fields, _D: D,
      fit(spec, pt, got) { const W = WH[spec.what] || WH[first]; if (W.fit) W.fit(spec, pt, got); if (D.fit) D.fit(spec, pt, got); },
      name(spec, pt, H) { const x = ctx(spec, pt, H); return call(x.W.title, x, x.W.n); },
      make(spec, pt, H) {
        const x = ctx(spec, pt, H), W = x.W, base = call(W.base, x), sb = window.__simBuild, bo = sb && sb.get && sb.get(base);
        const sum = {n: call(W.title, x, W.n), story: H.cap(x.who) + '. ' + call(W.story, x, ''), lines: call(W.lines, x, []), mech: call(W.mech, x, ''), find: call(W.find, x, []).filter(Boolean), plan: call(W.plan, x, []).filter(Boolean), pearl: call(W.pearl, x, ''),
          baseName: bo ? (bo[D.nameKey || 'n'] || bo.title || bo.t || bo.name || bo.label || base) : base};
        x.base = bo; x.sum = sum;
        return {base, sum, patch: {...(D.native ? D.native(x, sum) : {}), ...call(W.patch, x, {})}, after: W.after ? sbb => W.after(x, sbb) : null};
      },
      reports(spec, pt, H) { const x = ctx(spec, pt, H); return (call(x.W.reports, x, []) || []).filter(Boolean); },
      cut(spec, pt, H) { const x = ctx(spec, pt, H); return call(x.W.cut, x, null) || (D.cut ? D.cut(x) : null); },
      notes(spec, pt, H) { const x = ctx(spec, pt, H); return [...call(x.W.notes, x, []), ...(D.notes ? D.notes(x) : [])]; }};
    window.CASEBUILD_KIT = K; return K;
  }
  // small helpers for kits
  const pick = (k, n, def, opts, more) => ({k, n, type: 'pick', def, opts: opts.map(o => Array.isArray(o) ? {v: o[0], n: o[1], al: o[2] ? o[2].split('|') : [], d: o[3], not: o[4]} : o), ...(more || {})});
  const range = (k, n, min, max, step, def, unit, more) => ({k, n, type: 'range', min, max, step, def, fmt: v => (step < 1 ? (+v).toFixed(1) : v) + (unit || ''), ...(more || {})});
  // a lab table as report lines: [['Sodium', 128, 'mEq/L', 135, 145], ...] -> "Sodium 128 mEq/L (low; normal 135 to 145)"
  const labs = rows => rows.filter(Boolean).map(([n, v, u, lo, hi, note]) => `${n} ${v}${u ? ' ' + u : ''}` + (lo == null ? '' : v < lo ? ` (low; normal ${lo} to ${hi})` : v > hi ? ` (high; normal ${lo} to ${hi})` : ' (normal)') + (note ? '. ' + note : ''));
  // a computed picture: pic('film' | 'plain', seed, c => anchors, {h: taller film, a: tag top left, b: tag top right, bg})
  // -> {draw(ctx, W, H), A (the anchor points the drawing returned, for numbered marks), ratio, M(key | [x, y], name, text)}
  function pic(kind, seed, fn, o = {}) {
    const I = window.CASEIMG, h = o.h || 360; let A = {};
    try { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; A = fn(cv.getContext('2d')) || {}; } catch (e) { console.error(e); }
    const tags = c => { if (o.a) I.txt(c, o.a, 10, 26, {w: 700}); if (o.b) I.txt(c, o.b, 630, 26, {align: 'right', color: '#ffe08a'}); if (o.rl) { I.txt(c, 'R', 10, h - 8, {color: '#9fd6ff'}); I.txt(c, 'L', 630, h - 8, {align: 'right', color: '#9fd6ff'}); } };
    const draw = kind === 'film' ? (ctx, W, Hh) => I.film(ctx, W, Hh, seed, fn, {h, over: tags, ...(o.film || {})}) : (ctx, W, Hh) => { I.plain(ctx, W, Hh, o.bg || '#141a20', c => { fn(c); tags(c); }); };
    const M = (k, n, d) => { let p = Array.isArray(k) ? k : A[k]; if (p && Array.isArray(p[0])) p = p[0]; return p ? {x: p[0] / 640, y: p[1] / 360, n, d} : null; };
    return {draw, A, ratio: h / 640, M};
  }
  const rep = (k, n, p, tech, find, imp, next, marks) => ({k, n, tech, find: (find || []).filter(Boolean), imp: (imp || []).filter(Boolean), next: next && next.filter(Boolean), ...(p ? {draw: p.draw, ratio: p.ratio} : {}), marks: (marks || []).filter(Boolean)});
  window.CaseKit = {define, pick, range, labs, pic, rep, SIDE};
})();
