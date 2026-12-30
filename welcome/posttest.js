// The post test of a module: 10 to 30 questions on its lessons, in four kinds (one answer, select all that apply, put in order,
// matching), some with a live EKG strip or a picture. The server picks the questions and grades them (accounts/src/posttest.js):
// this page never has the answers. Nothing is explained until the test is handed in; then the certificate page shows the result.
(async () => {
  const { $, el, call, pct, fail } = window.CLS, card = $('#card'), home = '/welcome/classes';
  const mid = new URLSearchParams(location.search).get('module') || '';
  const page = (...kids) => { card.hidden = false; card.replaceChildren(...kids.flat().filter(Boolean)); card.focus({ preventScroll: true }); scrollTo(0, 0); };
  const stop = t => { fail(t); card.hidden = false; card.replaceChildren(el('a', { class: 'go', href: home }, 'Back to modules')); };
  const S = await call('GET', 'posttest?module=' + encodeURIComponent(mid));
  if (S.error) return stop(S.error);
  const M = S.module, P = S.post, done = S.tries.filter(t => t.finishedAt), open = S.tries.find(t => !t.finishedAt), passed = done.find(t => t.passed), best = [...done].sort((a, b) => b.score / b.total - a.score / a.total)[0];
  const left = P.tries ? P.tries - done.length : Infinity, head = () => el('p', { class: 'count' }, `${M.category} · ${M.name}`);
  document.title = `Post test: ${M.name} · Anatomy+`;
  const KIND = { one: 'One answer', multi: 'Select all that apply', order: 'Put in order', match: 'Matching' };

  function intro() {
    if (!P.on) return page(head(), el('h1', {}, 'Post test'), el('p', {}, 'This module has no post test.'), el('a', { class: 'go', href: home }, 'Back to modules'));
    if (!S.ready) return page(head(), el('h1', {}, 'Post test'), el('p', {}, 'The post test opens when every step of the module is finished.'), el('a', { class: 'go', href: home }, 'Back to modules'));
    const cert = t => el('a', { class: 'quiet', href: 'certificate?id=' + t.id }, t.passed ? 'See my certificate' : 'See my report');
    if (passed && !S.staff) return page(head(), el('h1', {}, 'Post test passed'), el('p', { class: 'score' }, el('b', {}, pct(passed.score, passed.total) + '%'), ` ${passed.score} of ${passed.total} right`),
      el('div', { class: 'row' }, el('a', { class: 'go', href: 'certificate?id=' + passed.id }, 'See my certificate'), el('a', { class: 'quiet', href: home }, 'Back to modules')));
    if (left <= 0 && !open && !S.staff) return page(head(), el('h1', {}, 'Post test'), el('p', {}, `You have used all ${P.tries} tries. Your best result is ${pct(best.score, best.total)}%, and the pass mark is ${P.pass}%. Ask your instructor if you need another try.`),
      el('div', { class: 'row' }, cert(best), el('a', { class: 'quiet', href: home }, 'Back to modules')));
    page(head(), el('h1', {}, 'Post test'),
      el('p', {}, `About ${P.n} questions on the lessons of this module. You pass with ${P.pass}% or more.`),
      el('ul', { class: 'plain' },
        el('li', {}, 'There are four kinds of question: one answer, select all that apply, put in order, and matching. Each question says which kind it is.'),
        el('li', {}, 'A question counts as right only when every part of it is right.'),
        el('li', {}, 'You can go back and change answers until you hand the test in. There is no time limit, and your answers are kept on this device if you close the page.'),
        el('li', {}, 'The reasons come after you hand it in, not during the test.'),
        el('li', {}, S.staff ? 'You are an instructor: you can take it as often as you like, and your tries are not in the class results.' : P.tries ? `You have ${left} of ${P.tries} ${P.tries === 1 ? 'try' : 'tries'} left. Your best result counts, and your instructor sees every try.` : 'You can take it again if you do not pass. Your best result counts, and your instructor sees every try.')),
      best && el('p', { class: 'muted' }, `Your best result so far: ${pct(best.score, best.total)}%.`),
      el('div', { class: 'row' }, el('button', { class: 'go', type: 'button', id: 'start', on: { click: start } }, open ? 'Continue the post test' : 'Start the post test'), best && cert(best), el('a', { class: 'quiet', href: home }, 'Back to modules')));
  }

  let T = null, ans = [], flag = new Set(), at = 0, stopPic = () => {};
  const key = () => 'ptest:' + T.id, keep = () => { try { localStorage.setItem(key(), JSON.stringify({ ans, flag: [...flag], at })); } catch { /* private window */ } };
  const empty = q => q.k === 'one' ? null : q.k === 'multi' ? [] : q.k === 'order' ? null : q.l.map(() => null);
  const answered = (q, a) => q.k === 'one' ? a !== null : q.k === 'multi' ? a.length > 0 : q.k === 'order' ? a !== null : a.every(x => x !== null);

  async function start() {
    $('#start').disabled = true; fail('');
    T = await call('POST', 'posttest/start', { module: mid });
    if (T.error) { $('#start').disabled = false; return fail(T.error); }
    ans = T.questions.map(empty);
    try { const s = JSON.parse(localStorage.getItem(key())); if (Array.isArray(s?.ans) && s.ans.length === ans.length) { ans = s.ans; flag = new Set(s.flag || []); at = Math.min(s.at || 0, ans.length - 1); } } catch { /* start fresh */ }
    show();
  }

  // ---------- the four kinds ----------
  const kinds = {
    one(q, i, redraw) { return el('div', { class: 'opts', role: 'radiogroup', 'aria-label': 'Answers' }, ...q.o.map((t, k) => el('button', { class: 'opt' + (ans[i] === k ? ' picked' : ''), type: 'button', role: 'radio', 'aria-checked': String(ans[i] === k), on: { click: () => { ans[i] = k; keep(); redraw(); } } }, el('b', {}, 'ABCDEFGH'[k]), el('span', {}, t)))); },
    multi(q, i, redraw) { return el('div', { class: 'opts', role: 'group', 'aria-label': 'Answers, select all that apply' }, ...q.o.map((t, k) => { const on = ans[i].includes(k);
      return el('button', { class: 'opt check' + (on ? ' picked' : ''), type: 'button', role: 'checkbox', 'aria-checked': String(on), on: { click: () => { ans[i] = on ? ans[i].filter(x => x !== k) : [...ans[i], k].sort((a, b) => a - b); keep(); redraw(); } } }, el('i', { class: 'box', 'aria-hidden': 'true' }), el('span', {}, t)); })); },
    // put in order: every line can be moved with its arrows, dragged by its handle, or sent to a place by number
    order(q, i, redraw) {
      const seq = ans[i] || q.o.map((_, k) => k), set = s => { ans[i] = s; keep(); redraw(); };
      const move = (from, to) => { if (to < 0 || to >= seq.length || to === from) return; const s = [...seq], [x] = s.splice(from, 1); s.splice(to, 0, x); set(s); };
      const list = el('ol', { class: 'sortq' }, ...seq.map((k, p) => {
        const grip = el('span', { class: 'grip', 'aria-hidden': 'true' }), li = el('li', { 'data-p': String(p) }, grip, el('b', { class: 'pos' }, String(p + 1)), el('span', { class: 'txt' }, q.o[k]),
          el('span', { class: 'arrows' }, el('button', { type: 'button', class: 'quiet small', disabled: p === 0, 'aria-label': `Move up: ${q.o[k]}`, on: { click: () => move(p, p - 1) } }, '↑'), el('button', { type: 'button', class: 'quiet small', disabled: p === seq.length - 1, 'aria-label': `Move down: ${q.o[k]}`, on: { click: () => move(p, p + 1) } }, '↓')));
        grip.addEventListener('pointerdown', e => { e.preventDefault(); grip.setPointerCapture(e.pointerId); li.classList.add('drag'); let to = p;
          const rows = [...list.children], mids = rows.map(r => { const b = r.getBoundingClientRect(); return b.top + b.height / 2; });
          const onMove = m => { to = mids.findIndex(y => m.clientY < y); if (to < 0) to = rows.length; if (to > p) to--; rows.forEach((r, n) => r.classList.toggle('into', n === to && n !== p)); };
          const end = () => { grip.removeEventListener('pointermove', onMove); li.classList.remove('drag'); rows.forEach(r => r.classList.remove('into')); if (to !== p) move(p, to); };
          grip.addEventListener('pointermove', onMove); grip.addEventListener('pointerup', end, { once: true }); grip.addEventListener('pointercancel', end, { once: true }); });
        return li; }));
      return el('div', {}, el('p', { class: 'muted small' }, ans[i] ? 'First at the top. Use the arrows, or drag a line by its handle.' : 'First at the top. Use the arrows, or drag a line by its handle. The order below is mixed: move at least one line, or confirm it as it is.'), list,
        !ans[i] && el('button', { type: 'button', class: 'quiet small', on: { click: () => set([...seq]) } }, 'This order is right as it is'));
    },
    // matching: each line on the left opens the list of choices; a choice that is in use somewhere else moves over
    match(q, i, redraw) {
      let openAt = q.l.findIndex((_, k) => ans[i][k] === null);
      const box = el('div', { class: 'match' }), draw = () => box.replaceChildren(...q.l.map((left, k) => { const mine = ans[i][k], isOpen = k === openAt;
        return el('div', { class: 'pair' + (mine !== null ? ' set' : '') }, el('b', {}, left),
          mine !== null && !isOpen ? el('div', { class: 'chosen' }, el('span', {}, q.o[mine]), el('button', { type: 'button', class: 'quiet small', 'aria-label': `Change the match for ${left}`, on: { click: () => { openAt = k; draw(); } } }, 'Change'))
          : !isOpen ? el('button', { type: 'button', class: 'quiet small', on: { click: () => { openAt = k; draw(); } } }, 'Choose its match')
          : el('div', { class: 'opts' }, ...q.o.map((t, r) => { const used = ans[i].indexOf(r);
            return el('button', { type: 'button', class: 'opt' + (mine === r ? ' picked' : ''), on: { click: () => { if (used >= 0 && used !== k) ans[i][used] = null; ans[i][k] = r; keep(); openAt = q.l.findIndex((_, n) => ans[i][n] === null); draw(); nav(); } } }, el('span', {}, t, used >= 0 && used !== k ? el('small', {}, ` In use for: ${q.l[used]}`) : null)); }))); }));
      draw(); return box;
    },
  };

  let nav = () => {};
  function show() {
    stopPic(); stopPic = () => {};
    const q = T.questions[at], n = T.questions.length, body = el('div'), dots = el('div', { class: 'qnav', role: 'navigation', 'aria-label': 'Questions' }), meter = el('i');
    const redraw = () => { body.replaceChildren(kinds[q.k](q, at, redraw)); nav(); };
    nav = () => { const d = T.questions.filter((x, i) => answered(x, ans[i])).length; meter.style.width = pct(d, n) + '%';
      dots.replaceChildren(...T.questions.map((x, i) => el('button', { type: 'button', class: (answered(x, ans[i]) ? 'did' : '') + (flag.has(i) ? ' flag' : ''), 'aria-current': i === at ? 'true' : null, 'aria-label': `Question ${i + 1}, ${answered(x, ans[i]) ? 'answered' : 'not answered'}${flag.has(i) ? ', marked' : ''}`, on: { click: () => { at = i; keep(); show(); } } }, String(i + 1)))); };
    const pic = q.pic && (q.pic.img ? el('img', { class: 'qimg', src: q.pic.img, alt: 'Picture for this question' }) : el('div', { class: 'qpic' }));
    const mark = el('button', { type: 'button', class: 'quiet small', 'aria-pressed': String(flag.has(at)), on: { click: () => { flag.has(at) ? flag.delete(at) : flag.add(at); keep(); mark.setAttribute('aria-pressed', String(flag.has(at))); mark.textContent = flag.has(at) ? 'Marked to come back to' : 'Mark to come back to'; nav(); } } }, flag.has(at) ? 'Marked to come back to' : 'Mark to come back to');
    page(el('div', { class: 'meter', role: 'progressbar', 'aria-label': 'Questions answered', 'aria-valuemin': '0', 'aria-valuemax': String(n) }, meter),
      el('p', { class: 'count' }, `Question ${at + 1} of ${n} · ${q.t}`), q.from && el('p', { class: 'from' }, 'From the lesson: ', el('b', {}, q.from)),
      el('h2', {}, q.q), el('p', { class: 'kind' }, KIND[q.k]), pic, body,
      el('div', { class: 'row spread' }, el('button', { type: 'button', class: 'quiet', disabled: at === 0, on: { click: () => { at--; keep(); show(); } } }, 'Back'), mark,
        at + 1 < n ? el('button', { type: 'button', class: 'go', id: 'qnext', on: { click: () => { at++; keep(); show(); } } }, 'Next') : el('button', { type: 'button', class: 'go', id: 'qnext', on: { click: check } }, 'Check and hand in')),
      dots, el('div', { class: 'row' }, el('button', { type: 'button', class: 'quiet small', on: { click: check } }, 'Check and hand in')));
    redraw();
    if (q.pic && !q.pic.img) stopPic = window.STRIP.draw(pic, q.pic);
  }

  function check() {
    stopPic(); stopPic = () => {};
    const open = T.questions.map((q, i) => i).filter(i => !answered(T.questions[i], ans[i])), marked = [...flag].sort((a, b) => a - b), jump = i => el('button', { type: 'button', class: 'quiet small', on: { click: () => { at = i; show(); } } }, 'Question ' + (i + 1));
    const err = el('p', { class: 'err', role: 'alert', hidden: true }), go = el('button', { type: 'button', class: 'go', id: 'handin', on: { click: async () => {
      go.disabled = true; err.hidden = true;
      const r = await call('POST', 'posttest/finish', { id: T.id, answers: T.questions.map((q, i) => answered(q, ans[i]) ? ans[i] : null) });
      if (r.error) { err.textContent = r.error; err.hidden = false; go.disabled = false; return; }
      try { localStorage.removeItem(key()); } catch { /* private window */ }
      location.href = 'certificate?id=' + r.id + '&new=1';
    } } }, 'Hand in the post test');
    page(head(), el('h1', {}, 'Check before you hand in'),
      el('p', {}, open.length ? `${open.length} of ${T.questions.length} questions have no answer yet. A question without an answer counts as wrong.` : `All ${T.questions.length} questions are answered.`),
      open.length ? el('div', { class: 'row' }, ...open.map(jump)) : null,
      marked.length ? [el('p', {}, 'You marked these to come back to:'), el('div', { class: 'row' }, ...marked.map(jump))] : null,
      el('p', { class: 'muted' }, 'Once it is handed in, the answers cannot be changed.'), err,
      el('div', { class: 'row' }, go, el('button', { type: 'button', class: 'quiet', on: { click: show } }, 'Back to the questions')));
  }
  intro();
})();
