// A quiz step of a module: 10, 20 or 30 questions from one simulator's question bank, the same ones for everyone.
// The first and the last quiz of a module ask the same questions, so the last one can show what was learned.
// Scored here in the browser; the first finished score is what the instructor sees.
(async () => {
  const { $, el, call, SIMS, pct, shuffle, quizSet, script, fail } = window.CLS;
  window.QPCSS = false;   // no inline styles here: class.css has them
  const T = window.ANATOMY_STEP, card = $('#card');
  const home = T ? T.back : '/welcome/classes';
  const stop = t => { fail(t); card.hidden = false; card.replaceChildren(el('a', { class: 'go', href: home }, 'Back to modules')); };
  if (!T) return stop('This quiz was opened without its module. Open it from your modules.');
  const [mid, sid] = T.id.split('.');
  if (T.preview) { $('#prev').hidden = false; $('#back').href = home; }
  const D = await call('GET', 'classes' + (T.preview ? '?module=' + mid : ''));
  if (D.error) return stop(D.error);
  const m = D.modules.find(x => x.id === mid), s = m && m.steps.find(x => x.id === sid && x.kind === 'quiz');
  if (!s) return stop('This quiz is not in your modules any more.');
  try { await script(`/${s.ref}/qx.js`); } catch { return stop('The questions did not load. Check your internet and reload.'); }
  const bank = window.EXAMX_Q, ids = quizSet(m, s, bank.length), first = s.set === 'first';
  const was = D.work.find(w => w.moduleId === mid && w.stepId === sid && w.finishedAt);
  document.title = s.name + ' · Anatomy+';

  const KEY = 'quiz:' + T.id;
  let ans = [];   // [place in the bank, option chosen first (0 = the right one, -1 = left open), seconds]
  try { const saved = JSON.parse(sessionStorage.getItem(KEY)); if (Array.isArray(saved) && saved.every((a, i) => a[0] === ids[i])) ans = saved; } catch { /* start fresh */ }
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(ans)); } catch { /* private window */ } };
  const page = (...kids) => { card.hidden = false; card.replaceChildren(...kids.flat().filter(Boolean)); card.focus({ preventScroll: true }); scrollTo(0, 0); };
  const head = () => el('p', { class: 'count' }, `${m.category} · ${m.name}`);

  function intro() {
    const about = `${s.n} questions on ${SIMS[s.ref][1]}. There is no time limit, and you can stop and come back in this tab.`;
    if (was && !T.preview) return page(head(), el('h1', {}, s.name),
      el('p', { class: 'score' }, 'You finished this quiz: ', el('b', {}, pct(was.score, was.total) + '%')),
      el('p', {}, first ? 'You will see these questions again in the last quiz of the module.' : 'This first score is the one your instructor sees. You can take it again for practice.'),
      el('div', { class: 'row' }, el('a', { class: 'go', href: home }, 'Back to modules'), !first && el('button', { class: 'quiet', type: 'button', on: { click: () => { ans = []; keep(); ask(); } } }, 'Take it again for practice')));
    page(head(), el('h1', {}, s.name), el('p', {}, about),
      el('p', {}, 'Every choice gets a reason: why it is not the best answer, or why it is right. You can choose again until you find it. Your first choice counts.' + (first ? ' This quiz shows where you start: the last quiz of the module asks the same questions again.' : '')),
      el('p', { class: 'muted' }, T.preview ? 'Preview: nothing is saved.' : 'Your instructor sees your score and your first answers.'),
      el('div', { class: 'row' }, el('button', { class: 'go', type: 'button', on: { click: ask } }, ans.length ? `Continue at question ${ans.length + 1}` : 'Start the quiz'), el('a', { class: 'quiet', href: home }, 'Back to modules')));
  }

  // Every pick gets its reason: a wrong one says why it is not the best answer, without giving the right one away, and the
  // others stay open; the right one says why it is right (/deal.js QPICK). The first pick is the one that is saved.
  function ask() {
    const n = ans.length; if (n >= ids.length) return finish();
    const [topic, text, options, why, wrongs, img] = bank[ids[n]], order = shuffle([0, 1, 2, 3]), t0 = Date.now();
    const said = el('div'), meter = el('i'); meter.style.width = pct(n, ids.length) + '%';
    const save = o => { ans.push([ids[n], o, Math.min(900, Math.round((Date.now() - t0) / 1000))]); keep(); };
    let sure = false;
    const next = el('button', { class: 'quiet', type: 'button', id: 'qnext', on: { click: () => {
      if (ans.length === n && !sure) { sure = true; said.replaceChildren(el('p', { class: 'muted' }, 'Choose an answer first. To leave this question open, tap Next again.')); return; }
      if (ans.length === n) save(-1); ask();
    } } }, n + 1 === ids.length ? 'Finish' : 'Next question');
    const btns = order.map((o, i) => el('button', { class: 'opt', type: 'button' }, el('b', {}, 'ABCD'[i]), el('span', {}, options[o])));
    page(el('div', { class: 'meter', role: 'progressbar', 'aria-label': 'Questions answered', 'aria-valuemin': '0', 'aria-valuemax': String(ids.length), 'aria-valuenow': String(n) }, meter),
      el('p', { class: 'count' }, `Question ${n + 1} of ${ids.length} · ${topic}`), el('h2', {}, text),
      img && el('img', { class: 'qimg', src: `/${s.ref}/${img}`, alt: 'Picture for this question' }),
      el('div', { class: 'opts' }, ...btns), said, el('div', { class: 'row' }, next));
    QPICK({ opts: btns, texts: order.map(o => options[o]), right: order.indexOf(0), why, reason: i => wrongs[order[i] - 1], box: said, next, cls: ['right', 'wrong'], first: (ok, i) => save(order[i]), each: ok => { if (ok) next.className = 'go'; } });
  }

  async function finish() {
    const right = ans.filter(a => a[1] === 0).length, topics = new Map();
    for (const [i, o] of ans) { const t = topics.get(bank[i][0]) || [0, 0]; t[1]++; if (!o) t[0]++; topics.set(bank[i][0], t); }
    const saved = el('p', { class: 'muted', role: 'status' }, T.preview ? 'Preview: nothing was saved.' : was ? 'Practice round: your first score stays the one your instructor sees.' : 'Saving your score…');
    const missed = ans.filter(a => a[1] !== 0), list = el('div');
    QREVIEW(list, missed.map(([i, o]) => { const at = shuffle([0, 1, 2, 3]), b = bank[i]; return { topic: b[0], q: b[1], opts: at.map(k => b[2][k]), right: at.indexOf(0), why: b[3], reason: k => b[4][at[k] - 1], picks: o < 0 ? [] : [at.indexOf(o)] }; }));
    page(head(), el('h1', {}, s.name), el('p', { class: 'score' }, el('b', {}, pct(right, ans.length) + '%'), ` ${right} of ${ans.length} right`), saved,
      el('h2', {}, 'Right answers by topic'), el('ul', { class: 'split' }, ...[...topics].sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([t, [r, k]]) => el('li', {}, el('span', {}, t), el('b', { class: 'num' + (r / k < 0.6 ? ' low' : '') }, `${r} of ${k}`)))),
      first && el('p', {}, 'The module comes next. You will see these questions again in its last quiz.'),
      missed.length ? [el('h2', {}, 'Look again at what you missed'), list] : el('p', {}, 'Every answer was right at the first try.'),
      el('div', { class: 'row' }, el('a', { class: 'go', href: home }, 'Back to modules')));
    try { sessionStorage.removeItem(KEY); } catch { /* private window */ }
    if (T.preview) T.done();
    if (T.preview || was) return;
    const ok = await T.done({ score: right, total: ans.length, detail: { a: ans } });
    saved.textContent = ok ? 'Saved. Your instructor sees this score.' : 'Your score could not be saved. Check your internet, then reload this page and finish again.';
    saved.className = ok ? 'ok' : 'err';
    if (!ok) keepBack();
  }
  const keepBack = () => { try { sessionStorage.setItem(KEY, JSON.stringify(ans)); } catch { /* private window */ } };
  intro();
})();
