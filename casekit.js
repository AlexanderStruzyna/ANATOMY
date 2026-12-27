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
    const WH = D.what, first = D.def || Object.keys(WH)[0];
    // every ready-made case of the simulator can be the starting point: stack more problems on it and set the patient's conditions
    const nameOf = c => c ? String(c[D.nameKey || 'n'] || c.title || c.t || c.name || c.label || c.id || '') : '';
    let readyList = null; const ready = () => { if (readyList && readyList.length) return readyList; const sb = window.__simBuild; let ids = []; try { ids = (sb && sb.list && sb.list()) || []; } catch (e) {} readyList = ids.map(id => ({v: id, n: nameOf(sb.get(id)) || id})).filter(o => o.n); return readyList; };
    if (!D.noReady) WH.ready = {n: 'Start from a ready-made case', g: 'Ready-made cases', d: 'Any case from this simulator\u2019s list. Stack more problems on top of it below.', keep: 1,
      f: () => { const L = ready(); return L.length ? [{k: 'case', n: 'Which ready-made case', type: 'find', def: L[0].v, hint: 'Search the simulator\u2019s own cases.', opts: L}] : []; },
      base: x => x.spec.case || (ready()[0] || {}).v, title: x => (ready().find(o => o.v === x.spec.case) || {}).n || 'Ready-made case',
      mech: 'This is the simulator\u2019s own case, unchanged: its story, findings, 3D model and Step by step are the ones written for it. Anything you stack on it is added on top.'};
    const keys = Object.keys(WH);
    const Wf = (W, spec) => (typeof W.f === 'function' ? W.f(spec) : W.f) || [];
    function fields(spec) {
      const f = [{k: 'what', n: D.ask || 'What is going on', type: 'find', def: first, hint: D.hint || 'Pick a problem, or describe the patient above.', opts: keys.filter(v => !WH[v].alsoOnly).map(v => ({v, n: WH[v].n, g: WH[v].g, al: WH[v].al, d: WH[v].d}))}];
      const W = WH[spec.what] || WH[first];
      if (W.side) f.push(typeof W.side === 'object' ? {...SIDE, ...W.side} : SIDE);
      let out = f.concat(Wf(W, spec));
      // stacking: more problems of this simulator on the same patient, each with its own settings (keys carry the problem's key in front)
      const main = WH[spec.what] ? spec.what : first, others = keys.filter(v => v !== main && !WH[v].solo && !W.solo && !(WH[v].alsoOnly && WH[v].alsoOnly !== main) && !(W.stk && WH[v].stk && W.stk !== WH[v].stk));   // solo: never stacked; stk: only with the same group (a pregnancy problem never stacks with a scrotal one)
      if (others.length) { out.push({k: 'also', n: 'Also going on (stack more problems)', type: 'multi', stack: 1, max: 3, def: [], hint: 'Each one adds its own findings, reports and cutaway.', opts: others.map(v => ({v, n: WH[v].n, al: WH[v].al, d: WH[v].d}))});
        for (const a of alsoOf(spec)) { const W2 = WH[a], s2 = sub(spec, a); const f2 = (W2.side ? [typeof W2.side === 'object' ? {...SIDE, ...W2.side} : SIDE] : []).concat(Wf(W2, s2)); for (const q of f2) out.push({...q, k: a + '_' + q.k, n: W2.n.replace(/\s*\(.*\)$/, '') + ': ' + q.n, sub: 1}); } }
      return out;
    }
    const alsoOf = spec => (Array.isArray(spec.also) ? spec.also : []).filter(a => WH[a] && a !== (WH[spec.what] ? spec.what : first)).slice(0, 3);
    function sub(spec, a) { const s2 = {what: a}; for (const k in spec) if (k.startsWith(a + '_')) s2[k.slice(a.length + 1)] = spec[k]; const W2 = WH[a]; for (const k of W2.inherit || []) if (spec[k] !== undefined) s2[k] = spec[k]; for (let i = 0; i < 3; i++) for (const q of Wf(W2, s2)) if (!(q.k in s2)) s2[q.k] = typeof q.def === 'function' ? q.def(s2) : q.def !== undefined ? q.def : q.type === 'multi' ? [] : q.type === 'range' ? q.min : q.opts && q.opts[0] ? q.opts[0].v : undefined; if (W2.side && !s2.side) s2.side = spec.side || (typeof W2.side === 'object' && W2.side.def) || 'L'; return s2; }
    // two patches into one: objects merge, lists join, and for a single value the main problem wins
    // two patches into one: objects merge, lists join; a vital sign or lab takes the worse of the two; for any other single value the main problem wins
    const UP = /^(hr|hr0|rr|t|temp|shunt|drive|vq|pain|lact|lactate|k|cr|creat|bun|wbc|trop|glu|glucose|peep|fio2|paco2|pco2|cvp|pcwp|pap|icp)$/i, DOWN = /^(sbp|dbp|map|map0|c|preload|spo2|sat|sao2|o2|ph|pao2|po2|hb|hgb|plt|ef|co|ci|gcs|uo|urine|hco3|bicarb|na|ca|cpp)$/i, num = v => typeof v === 'number' ? v : typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim()) ? +v : null;
    function merge(a, b, key) { if (a == null) return b; if (b == null) return a;
      if (Array.isArray(a) && Array.isArray(b)) { const out = a.slice(); for (const v of b) if (!out.some(q => JSON.stringify(q) === JSON.stringify(v))) out.push(v); return out; }
      if (typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) { const out = {...a}; for (const k in b) out[k] = k in a ? merge(a[k], b[k], k) : b[k]; return out; }
      if (key) { const x = num(a), y = num(b); if (x != null && y != null) { const pickB = UP.test(key) ? y > x : DOWN.test(key) ? y < x : false; return pickB ? b : a; }
        if (/^(bp|abp)$/i.test(key) && typeof a === 'string' && typeof b === 'string') { const sa = parseFloat(a), sb2 = parseFloat(b); if (sa > 0 && sb2 > 0) return sb2 < sa ? b : a; } }
      return a; }
    // the findings list keeps one line of vital signs with the worst of each
    function oneVitLine(list) { const HRx = /\b(HR|[Hh]eart rate) (\d+)/, BPx = /\b(BP|[Bb]lood pressure) (\d+)\/(\d+)/, isV = t => HRx.test(t) && BPx.test(t), v = list.filter(isV); if (v.length < 2) return list; let m = v[0];
      const W = [[HRx, 1, (a, b) => b > a], [BPx, 2, (a, b) => b < a], [/\b(breathing) (\d+)/, 1, (a, b) => b > a], [/\b(oxygen) (\d+)(?=%)/, 1, (a, b) => b < a], [/\b([Tt]emperature) (\d+(?:\.\d+)?)/, 1, (a, b) => b > a]];
      for (const [rx, n, worse] of W) { let best = null; for (const t of v) { const g = t.match(rx); if (g && (!best || worse(+best[2], +g[2]))) best = g; } if (best && rx.test(m)) m = m.replace(rx, g0 => g0.replace(/\d[\d./]*$/, best.slice(2, 2 + n).join('/'))); }
      return list.filter(t => !isV(t) || t === v[0]).map(t => t === v[0] ? m : t); }
    // one set of vital signs in the story: the stacked stories lose theirs and the main one takes the worst of each
    function oneVitals(main, rest) { const all = [main, ...rest].join(' '), grab = (rx, f) => { const v = [...all.matchAll(rx)].map(m => m.slice(1).map(Number)); return v.length > 1 ? v.reduce(f) : null; };
      const hr = grab(/\bHR (\d+)/g, (p, q) => q[0] > p[0] ? q : p), bp = grab(/\bBP (\d+)\/(\d+)/g, (p, q) => q[0] < p[0] ? q : p), rr = grab(/\bbreathing (\d+) a minute/g, (p, q) => q[0] > p[0] ? q : p), o2 = grab(/\boxygen (\d+)%/g, (p, q) => q[0] < p[0] ? q : p);
      const strip = t => t.split(/(?<=[.!?])\s+/).filter(z => !/\bHR \d+/.test(z) && !/\bBP \d+\/\d+/.test(z)).join(' ');
      let m = main; if (hr) m = m.replace(/\bHR \d+/, 'HR ' + hr[0]); if (bp) m = m.replace(/\bBP \d+\/\d+/, 'BP ' + bp[0] + '/' + bp[1]); if (rr) m = m.replace(/\bbreathing \d+ a minute/, 'breathing ' + rr[0] + ' a minute'); if (o2) m = m.replace(/\boxygen \d+%/, 'oxygen ' + o2[0] + '%');
      return [m, rest.map(/\bHR \d+/.test(main) ? strip : t => t)]; }
    const low = t => t && !/^([A-Z][A-Z0-9]|(Miller|Guillain|Bell|Horner|Brown|Lambert|Erb|Klumpke|Parkinson|Charcot|Wernicke|Lyme|Cushing|Graves|Addison|Hashimoto|Conn|Sheehan|Crohn|Mallory|Boerhaave|Budd|Meckel|Hirschsprung|Zenker|Barrett|Ogilvie|Wilson|Wolff|Brugada|Dressler|Ebstein|Eisenmenger|Marfan|Kawasaki|Takayasu|Buerger|Raynaud|May|Leriche|Baker|Colles|Smith|Achilles|Jones|Lisfranc|Monteggia|Galeazzi|Pott|Maisonneuve|Segond|Bankart|Hill|Jefferson|Chance|Legg|Goodpasture|Alport|Fanconi|Bartter|Gitelman|Ludwig|Fournier|Stevens|Bartholin|Asherman|Peyronie|Doppler)\b)/.test(t) ?   /* initials and people's names keep their capital */ t.charAt(0).toLowerCase() + t.slice(1) : t;
    function ctx(spec, pt, H) {
      const W = WH[spec.what] || WH[first], fl = fields(spec), s = spec.side || 'L', F = pt.sex === 'F';
      const x = {spec, pt, H, G: H.g, I: window.CASEIMG, W, s, sn: s === 'R' ? 'right' : 'left', Sn: s === 'R' ? 'Right' : 'Left',
        he: F ? 'she' : 'he', his: F ? 'her' : 'his', He: F ? 'She' : 'He', His: F ? 'Her' : 'His', him: F ? 'her' : 'him', who: H.who(pt, H.seed),
        o: k => { const d = fl.find(q => q.k === k); return (d && d.opts && d.opts.find(q => String(q.v) === String(spec[k]))) || {}; }, on: (...ks) => ks.some(k => pt.cond.includes(k)), n: k => +spec[k] || 0};
      x.c = W.calc ? W.calc(x) || {} : {};
      return x;
    }
    const extra = (spec, pt, H) => alsoOf(spec).map(a => { const x2 = ctx(sub(spec, a), pt, H); x2.also = a; return x2; });
    const call = (f, x, d) => { if (typeof f !== 'function') return f == null ? d : f; const r = f(x); return r == null ? d : r; };
    const K = {title: D.title, intro: D.intro, examples: D.examples, fields, _D: D,
      fit(spec, pt, got) { const W = WH[spec.what] || WH[first]; for (const a of alsoOf(spec)) if (WH[a].fit) WH[a].fit(sub(spec, a), pt, got || {}); if (W.fit) W.fit(spec, pt, got); if (D.fit) D.fit(spec, pt, got); },
      name(spec, pt, H) { const x = ctx(spec, pt, H); return call(x.W.title, x, x.W.n); },
      make(spec, pt, H) {
        const x = ctx(spec, pt, H), W = x.W, base = call(W.base, x), sb = window.__simBuild, bo = sb && sb.get && sb.get(base), xs = extra(spec, pt, H);
        const sum = {n: call(W.title, x, W.n), story: W.keep ? 'The ready-made case as it was written.' : H.cap(x.who) + '. ' + call(W.story, x, ''), lines: call(W.lines, x, []), mech: call(W.mech, x, ''), find: call(W.find, x, []).filter(Boolean), plan: call(W.plan, x, []).filter(Boolean), pearl: call(W.pearl, x, ''),
          baseName: bo ? (bo[D.nameKey || 'n'] || bo.title || bo.t || bo.name || bo.label || base) : base};
        x.base = bo; x.sum = sum;
        const also = [];
        let patch = {...(D.native && !W.keep ? D.native(x, sum) : {}), ...call(W.patch, x, {})};
        for (const x2 of xs) { const W2 = x2.W, t2 = call(W2.title, x2, W2.n), b2 = call(W2.base, x2); x2.base = sb && sb.get && sb.get(b2);
          const s2 = {n: t2, story: call(W2.story, x2, ''), lines: call(W2.lines, x2, []), mech: call(W2.mech, x2, ''), find: call(W2.find, x2, []).filter(Boolean), plan: call(W2.plan, x2, []).filter(Boolean), pearl: call(W2.pearl, x2, '')}; x2.sum = s2;
          sum.n += ' + ' + low(t2); if (s2.story) also.push(s2.story); sum.lines = sum.lines.concat(s2.lines.map(([a, b]) => [W2.n + ': ' + a, b]));
          if (s2.mech) sum.mech += ' ' + (W2.alsoOnly ? H.cap(t2) : W2.n) + ': ' + s2.mech; sum.find = sum.find.concat(s2.find.filter(f => !sum.find.includes(f))); sum.plan = sum.plan.concat(s2.plan.filter(f => !sum.plan.includes(f)));
          patch = merge(patch, call(W2.patch, x2, {})); }
        if (also.length) { const [m, r] = oneVitals(sum.story, also); sum.story = m + r.filter(Boolean).map(t => ' At the same time: ' + t).join(''); }
        if (xs.length) sum.find = oneVitLine(sum.find);
        if (xs.length) { if (D.native && !W.keep) patch = {...patch, ...D.native(x, sum)}; if (D.stack) patch = D.stack(patch, x, xs) || patch; sum.pearl = (sum.pearl ? sum.pearl + ' ' : '') + 'Stacked problems: treat the one that will kill first, and check that the treatment of one does not harm the other.'; }
        return {base, sum, patch, after: W.after ? sbb => W.after(x, sbb) : null};
      },
      reports(spec, pt, H) { const x = ctx(spec, pt, H), out = (call(x.W.reports, x, []) || []).filter(Boolean);
        for (const x2 of extra(spec, pt, H)) { for (const r of (call(x2.W.reports, x2, []) || []).filter(Boolean)) { const same = out.find(q => q.n === r.n); out.push(same ? {...r, k: x2.also + '_' + r.k, n: r.n + ' (' + low(x2.W.n.replace(/\s*\(.*\)$/, '')) + ')'} : {...r, k: x2.also + '_' + r.k}); }
          const c2 = call(x2.W.cut, x2, null) || (D.cut ? D.cut(x2) : null); if (c2) out.push({...c2, k: x2.also + '_cut', n: 'Cutaway: ' + low(x2.W.n.replace(/\s*\(.*\)$/, '')), isCut: 1, title: c2.n}); }
        return out; },
      cut(spec, pt, H) { const x = ctx(spec, pt, H); return call(x.W.cut, x, null) || (D.cut && !x.W.keep ? D.cut(x) : null); },
      notes(spec, pt, H) { const x = ctx(spec, pt, H); return [...call(x.W.notes, x, []), ...extra(spec, pt, H).flatMap(x2 => call(x2.W.notes, x2, [])), ...(D.notes ? D.notes(x) : [])]; }};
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
    const I = window.CASEIMG, h = o.h || 360, RS = window.RealScan, real = !!(RS && RS.ready); let A = {};
    try { const cv = document.createElement('canvas'); cv.width = 640; cv.height = h; const k = cv.getContext('2d'); if (h !== 360) k.scale(1, h / 360); A = fn(k) || {}; } catch (e) { console.error(e); }
    const tags = c => { if (o.a) I.txt(c, o.a, 10, 26, {w: 700}); if (o.b) I.txt(c, o.b, 630, 26, {align: 'right', color: '#ffe08a'}); if (o.rl) { I.txt(c, 'R', 10, h - 8, {color: '#9fd6ff'}); I.txt(c, 'L', 630, h - 8, {align: 'right', color: '#9fd6ff'}); } };
    // the marks were placed on the picture as it was then (a real slice, or the drawing while the slices load), so the picture keeps that kind
    const pinned = f => { if (RS) RS.pin = real; try { f(); } finally { if (RS) RS.pin = null; } };
    const draw = kind === 'film' ? (ctx, W, Hh) => pinned(() => I.film(ctx, W, Hh, seed, fn, {h, over: tags, ...(o.film || {})})) : (ctx, W, Hh) => { I.plain(ctx, W, Hh, o.bg || '#141a20', c => { fn(c); tags(c); }); };
    const M = (k, n, d) => { let p = Array.isArray(k) ? k : A[k]; if (p && Array.isArray(p[0])) p = p[0]; if (!p) return null; if (kind !== 'film' || !real) return {x: p[0] / 640, y: p[1] / 360, n, d};
      // on a scan the number stands beside the finding with an arrow, so it does not hide it
      const dx = p[0] - 320, dy = p[1] - 180, l = Math.hypot(dx, dy), a = l < 26 ? -.7 : Math.atan2(dy, dx), x = Math.max(24, Math.min(616, p[0] + Math.cos(a) * 58)), y = Math.max(44, Math.min(336, p[1] + Math.sin(a) * 50)); return {x: x / 640, y: y / 360, to: [p[0] / 640, p[1] / 360], n, d}; };
    return {draw, A, ratio: h / 640, M};
  }
  const rep = (k, n, p, tech, find, imp, next, marks) => ({k, n, tech, find: (find || []).filter(Boolean), imp: (imp || []).filter(Boolean), next: next && next.filter(Boolean), ...(p ? {draw: p.draw, ratio: p.ratio} : {}), marks: (marks || []).filter(Boolean)});
  window.CaseKit = {define, pick, range, labs, pic, rep, SIDE};
})();
