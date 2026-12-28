// progress.js: one progress page for every simulator (progress.html).
// Reads what each simulator's 📝 Exam (examx.js) saves on this device:
//   examx:<sim>  {s: {questionId: [times seen, times wrong, wrong last time]}, m: {questionId: topic}, h: [{d, n, c}]}
//   examx:srs    spaced-review deck of missed questions, stored whole: {"<sim>|<id>": {s, n, t, q, o, w, y, i, b, d, m}}
//                o = options with the correct one first, w = why each wrong option is wrong, y = rationale, i = image path,
//                b = box 0-4, d = when it is due (ms), m = times missed
// Shows totals, each simulator, the weakest topics across all of them (with a link that opens that simulator's exam on
// that topic), and runs the spaced review right here. A right answer moves a question up a box (due again in 1, 3, 7,
// 16 days); a wrong one sends it back to box 0. Answers here also count in the simulator's own exam stats.
(() => {
  const SIMS = {'brain-sim': ['🧠', 'Brain'], heart: ['🫀', 'Heart'], lungs: ['🫁', 'Lungs and ventilator'], renal: ['🫘', 'Kidney and urinary'], blood: ['🧪', 'Blood and labs'],
    'nervous-system': ['⚡', 'Nervous system'], vascular: ['🩸', 'Vascular'], digestive: ['🍽️', 'Digestive'], endocrine: ['🦋', 'Endocrine'], musculoskeletal: ['🦴', 'Musculoskeletal'], reproductive: ['🤰', 'Reproductive'], surgery: ['🔪', 'Surgery'], senses: ['👁️', 'Skin, eyes and ENT'], whole: ['🧍', 'Whole patient']};
  const GAP = [0, 1, 3, 7, 16], DAY = 864e5, SRK = 'examx:srs', L = 'ABCD';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const col = p => p >= 80 ? '#38a169' : p >= 65 ? '#d69e2e' : '#d0505a';
  const app = document.getElementById('app');

  function data() {
    const sims = {};
    for (const k of Object.keys(SIMS)) { const st = get('examx:' + k); if (st && st.s) sims[k] = {s: st.s || {}, m: st.m || {}, h: st.h || []}; }
    return {sims, srs: get(SRK) || {}};
  }

  function render() {
    const {sims, srs} = data(), now = Date.now();
    let ans = 0, right = 0, exams = 0, untopic = 0; const topics = [], days = new Set();
    const simRows = [];
    for (const [k, d] of Object.entries(sims)) {
      const ids = Object.keys(d.s); if (!ids.length && !d.h.length) continue;
      const ok = ids.filter(id => !d.s[id][2]).length; ans += ids.length; right += ok; exams += d.h.length;
      for (const h of d.h) days.add(new Date(h.d).toDateString());
      const by = {};
      for (const id of ids) { const t = d.m[id]; if (!t) { untopic++; continue; } (by[t] = by[t] || [0, 0])[0]++; if (!d.s[id][2]) by[t][1]++; }
      for (const [t, [n, c]] of Object.entries(by)) topics.push({k, t, n, c, p: Math.round(100 * c / n)});
      const last = d.h[d.h.length - 1];
      simRows.push({k, n: ids.length, p: ids.length ? Math.round(100 * ok / ids.length) : null, last, ex: d.h.length});
    }
    const cards = Object.entries(srs), due = cards.filter(([, e]) => e.d <= now);
    const box = [0, 0, 0, 0, 0]; for (const [, e] of cards) box[Math.min(4, e.b)]++;
    const nextDue = cards.filter(([, e]) => e.d > now).sort((a, b) => a[1].d - b[1].d)[0];
    // streak: consecutive days up to today (or yesterday) with an exam or a review
    for (const t of get('examx:revdays') || []) days.add(t);
    let streak = 0; for (let i = 0; i < 400; i++) { const t = new Date(now - i * DAY).toDateString(); if (days.has(t)) streak++; else if (i > 0) break; }

    if (!ans && !cards.length) {
      app.innerHTML = `<div class="empty"><b>Nothing here yet.</b><br>Open any simulator and tap <b>📝 Exam review</b> (top of its Cases or Clinical tab, or in the Simulators menu). Your scores, weak topics and missed questions for every simulator collect here.</div>
        ${simList([])}`;
      return;
    }
    const weak = topics.filter(x => x.n >= 3).sort((a, b) => a.p - b.p || b.n - a.n);
    const weakTop = weak.filter(x => x.p < 70);
    app.innerHTML = `
<div class="stats">
  <div class="stat"><b>${ans}</b><span>questions answered</span></div>
  <div class="stat"><b style="color:${col(Math.round(100 * right / Math.max(1, ans)))}">${ans ? Math.round(100 * right / ans) : 0}%</b><span>right the last time you saw them</span></div>
  <div class="stat"><b>${due.length}</b><span>missed questions due for review</span></div>
  <div class="stat"><b>${streak}</b><span>day${streak === 1 ? '' : 's'} in a row studying</span></div>
</div>
<h2>🔁 Spaced review</h2>
<p class="muted">Questions you got wrong in any simulator come back here: tomorrow, then in 3, 7 and 16 days while you keep getting them right. A miss starts the question over.</p>
<div class="boxes"><span>New misses: <b>${box[0]}</b></span><span>1 day: <b>${box[1]}</b></span><span>3 days: <b>${box[2]}</b></span><span>7 days: <b>${box[3]}</b></span><span>16 days: <b>${box[4]}</b></span></div>
<button class="big" id="rev"${due.length ? '' : ' disabled'}>${due.length ? `Review ${Math.min(due.length, 20)} due now${due.length > 20 ? ` (of ${due.length})` : ''}` : cards.length ? 'Nothing due right now' : 'No missed questions yet'}</button>
${!due.length && cards.length ? `<p class="muted">Next one is due ${nextDue ? new Date(nextDue[1].d).toLocaleDateString(undefined, {weekday: 'long', month: 'short', day: 'numeric'}) : 'soon'}. <button class="go" id="ahead">Review ${Math.min(cards.length, 20)} early anyway</button></p>` : ''}
<div id="quiz" aria-live="polite"></div>
<h2>🎯 Weakest topics</h2>
${weakTop.length ? '' : `<p class="muted">${weak.length ? 'No topic is under 70% right now. Your lowest are below.' : 'Answer at least 3 questions in a topic to see it here.'}</p>`}
${(weakTop.length ? weakTop : weak).slice(0, 12).map(topicRow).join('')}
${weak.length > 12 ? `<details class="more"><summary>All ${weak.length} topics</summary>${weak.slice(12).map(topicRow).join('')}</details>` : ''}
${untopic ? `<p class="muted">${untopic} older answers are not sorted into topics yet. Opening each simulator once sorts them (it happens on its own after a few seconds).</p>` : ''}
${simList(simRows)}`;
    const rv = document.getElementById('rev'); if (rv) rv.onclick = () => startReview(shuf(due.map(x => x[0])).slice(0, 20));
    const ah = document.getElementById('ahead'); if (ah) ah.onclick = () => startReview(cards.sort((a, b) => a[1].d - b[1].d).slice(0, 20).map(x => x[0]));
  }
  function simUrl(k, extra) { return `${k}/index.html?exam=1${extra || ''}`; }
  function topicRow(x) {
    const [ic, nm] = SIMS[x.k] || ['', x.k];
    return `<div class="row"><span class="nm">${esc(x.t)}<small>${ic} ${esc(nm)} · ${x.c} of ${x.n} right</small></span><span class="bar"><i style="width:${x.p}%;background:${col(x.p)}"></i></span><span class="pct">${x.p}%</span><a class="go" href="${/^EKG: /.test(x.t) ? x.k + '/index.html?ekg=name' : simUrl(x.k, '&extopic=' + encodeURIComponent(x.t))}">Practice</a></div>`;
  }
  function simList(rows) {
    const have = new Set(rows.map(r => r.k));
    const all = rows.concat(Object.keys(SIMS).filter(k => !have.has(k)).map(k => ({k, n: 0, p: null, ex: 0})));
    return `<h2>📚 By simulator</h2>` + all.map(r => { const [ic, nm] = SIMS[r.k];
      return `<div class="row"><span class="nm">${ic} ${esc(nm)}<small>${r.n ? `${r.n} answered · ${r.ex} exam${r.ex === 1 ? '' : 's'}${r.last ? ` · last ${r.last.c}/${r.last.n} on ${new Date(r.last.d).toLocaleDateString()}` : ''}` : 'Not started'}</small></span>${r.p == null ? '' : `<span class="bar"><i style="width:${r.p}%;background:${col(r.p)}"></i></span><span class="pct">${r.p}%</span>`}<a class="go" href="${simUrl(r.k, r.n ? '&exdeck=missed' : '')}">${r.n ? 'Missed' : 'Start'}</a></div>`; }).join('');
  }

  // ---------- spaced review, right here ----------
  let R = null;
  function startReview(keys) {
    if (!keys.length) return;
    R = {keys, i: 0, ok: 0, a: null, cur: null};
    const q = document.getElementById('quiz'); q.classList.add('on'); q.scrollIntoView({behavior: 'smooth', block: 'start'});
    ask();
  }
  function ask() {
    const box = document.getElementById('quiz'), srs = get(SRK) || {};
    while (R.i < R.keys.length && !srs[R.keys[R.i]]) R.i++;
    if (R.i >= R.keys.length) return done();
    const e = srs[R.keys[R.i]], [ic, nm] = SIMS[e.s] || ['', e.n || e.s];
    const all = e.o.map((o, j) => [o, j === 0, (e.w || {})[j] || '']), opts = shuf(all.slice(1)); opts.splice((R.next = R.next || DEAL())(all.length), 0, all[0]);
    R.cur = {e, opts}; R.a = null;
    box.innerHTML = `<div class="muted">Review ${R.i + 1} of ${R.keys.length} · ${R.ok} right so far</div>
<div class="qt">${ic} ${esc(nm)} · ${esc(e.t)}</div><div class="qq">${esc(e.q)}</div>${e.i ? `<div class="qi"><img src="${esc(e.i)}" alt="Question image" loading="lazy"></div>` : ''}
${opts.map((o, j) => `<button class="op" data-j="${j}"><b>${L[j]}</b><span>${esc(o[0])}</span></button>`).join('')}
<div id="fbx"></div><div class="nav"><button class="go" id="stop">Stop</button></div>`;
    box.querySelectorAll('.op').forEach(b => b.onclick = () => answer(+b.dataset.j));
    document.getElementById('stop').onclick = () => { R = null; box.classList.remove('on'); render(); };
  }
  function answer(j) {
    if (!R || R.a != null) return;
    const {e, opts} = R.cur, ok = opts[j][1], c = opts.findIndex(o => o[1]); R.a = j; if (ok) R.ok++;
    // move the card, and count the answer in that simulator's own exam stats
    const srs = get(SRK) || {}, k = R.keys[R.i], x = srs[k];
    if (x) { if (ok) { if (x.b >= GAP.length - 1) delete srs[k]; else { x.b++; x.d = Date.now() + GAP[x.b] * DAY; } } else { x.b = 0; x.d = Date.now() + 10 * 60e3; x.m = (x.m || 0) + 1; } put(SRK, srs); }
    const sk = 'examx:' + e.s, st = get(sk) || {s: {}, h: []}, id = k.slice(k.indexOf('|') + 1), s = (st.s || {})[id] || [0, 0, 0];
    st.s = st.s || {}; st.s[id] = [s[0] + 1, s[1] + (ok ? 0 : 1), ok ? 0 : 1]; (st.m = st.m || {})[id] = e.t; put(sk, st);
    const rd = new Set(get('examx:revdays') || []); rd.add(new Date().toDateString()); put('examx:revdays', [...rd].slice(-60));
    const box = document.getElementById('quiz');
    box.querySelectorAll('.op').forEach((b, i) => { b.disabled = true; if (i === c) b.classList.add('ok'); else if (i === j) b.classList.add('bad'); });
    const nextTxt = !x ? '' : ok ? (x.b === undefined || !srs[k] ? 'Learned: it leaves the review deck.' : `Next review in ${GAP[srs[k].b]} day${GAP[srs[k].b] === 1 ? '' : 's'}.`) : 'It will come back later today.';
    box.querySelector('#fbx').innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}"><p><b>${ok ? '✓ Correct.' : `✗ The answer is ${L[c]}: ${esc(opts[c][0])}.`}</b> <span class="muted">${nextTxt}</span></p>
${!ok && opts[j][2] ? `<p><b>Why ${L[j]} is wrong:</b> ${esc(opts[j][2])}</p>` : ''}<p><b>Rationale:</b> ${esc(e.y || '')}</p></div>`;
    const nav = box.querySelector('.nav'); const nx = document.createElement('button'); nx.className = 'go'; nx.textContent = R.i + 1 < R.keys.length ? 'Next ▶' : 'Finish'; nx.style.marginLeft = 'auto';
    nx.onclick = () => { R.i++; ask(); }; nav.appendChild(nx); nx.focus({preventScroll: true});
  }
  function done() {
    const box = document.getElementById('quiz'), n = R.keys.length, c = R.ok; R = null;
    box.innerHTML = `<div class="qq" style="text-align:center;font-size:22px;color:#ffd27a">${c} / ${n}</div><p style="text-align:center">${c === n ? 'All right: they move on to longer gaps.' : 'The missed ones come back later today.'}</p><div class="nav" style="justify-content:center"><button class="go" id="back">Back to my progress</button></div>`;
    document.getElementById('back').onclick = () => { box.classList.remove('on'); render(); };
  }
  addEventListener('keydown', e => {
    if (!R || /input|textarea|select/i.test(e.target.tagName)) return;
    const k = e.key.toUpperCase(), i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : L.indexOf(k);
    if (i >= 0 && k.length === 1 && R.a == null) { e.preventDefault(); answer(i); }
    else if (e.key === 'Enter' && R.a != null) { e.preventDefault(); R.i++; ask(); }
  });
  addEventListener('storage', () => { if (!R) render(); });
  render();
})();
