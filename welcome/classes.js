// The student's page: modules by category, each with its steps in order and what is finished.
(async () => {
  const { $, el, call, href, note, time, today, day, pct, opened, fail } = window.CLS;
  const preview = new URLSearchParams(location.search).get('preview');
  const D = await call('GET', 'classes' + (preview ? '?module=' + encodeURIComponent(preview) : ''));
  if (D.error) return fail(D.error);
  if (D.preview) { $('#prev').hidden = false; $('#back').href = 'builder?id=' + encodeURIComponent(preview); $('#foot').hidden = true; }
  else if (D.me.staff) return window.TEACH();   // teach.js

  const work = new Map(D.work.map(w => [w.moduleId + '.' + w.stepId, w]));
  const got = (m, s) => work.get(m.id + '.' + s.id), done = (m, s) => !!got(m, s)?.finishedAt;
  const left = m => m.steps.filter(s => !done(m, s));
  // the post test of a module: opens when every step is finished; the best finished try is the one that counts
  const tries = m => (D.tests || []).filter(t => t.moduleId === m.id), finishedTries = m => tries(m).filter(t => t.finishedAt);
  const best = m => finishedTries(m).sort((a, b) => b.passed - a.passed || b.score / b.total - a.score / a.total)[0];
  const hasTest = m => m.post?.on, complete = m => m.steps.length > 0 && !left(m).length;
  const testHref = m => 'posttest?module=' + encodeURIComponent(m.id), cert = t => 'certificate?id=' + encodeURIComponent(t.id);
  /** The circle in front of a module's name: it fills in green as the steps are finished, and gets its tick when all are. */
  const ring = m => { const n = m.steps.length, d = n - left(m).length, r = el('span', { class: 'ring' + (d === n ? ' full' : ''), role: 'img', 'aria-label': d === n ? 'All steps finished' : `${d} of ${n} steps finished` }); r.style.setProperty('--p', pct(d, n) + '%'); return r; };
  /** The line under the steps: the post test button, or what is still to do before it opens, or the result. */
  const testLine = (m, can) => {
    if (!hasTest(m)) return null;
    const b = best(m), open = tries(m).find(t => !t.finishedAt), used = finishedTries(m).length, more = !m.post.tries || used < m.post.tries;
    const about = `${m.post.n} questions on these lessons, pass mark ${m.post.pass}%`;
    if (D.preview) return el('div', { class: 'ptest' }, el('div', {}, el('b', {}, 'Post test'), el('small', {}, about + '. Students get it when every step is finished.')), el('a', { class: 'quiet', href: testHref(m) }, 'Try the post test'));
    if (!complete(m)) return el('div', { class: 'ptest locked' }, el('div', {}, el('b', {}, 'Post test'), el('small', {}, `${about}. It opens when every step above is finished.`)));
    if (b?.passed) return el('div', { class: 'ptest passed' }, el('div', {}, el('b', {}, `Post test passed: ${pct(b.score, b.total)}%`), el('small', {}, `${b.score} of ${b.total} right, pass mark ${b.pass}%`)), el('a', { class: 'go', href: cert(b) }, 'See my certificate'));
    if (b) return el('div', { class: 'ptest' }, el('div', {}, el('b', {}, `Post test: ${pct(b.score, b.total)}%, not passed yet`), el('small', {}, `Pass mark ${b.pass}%. ` + (more ? (m.post.tries ? `${m.post.tries - used} of ${m.post.tries} tries left.` : 'You can try again.') : 'No tries left. Ask your instructor if you need another.'))),
      el('div', { class: 'row' }, more && can && el('a', { class: 'go', href: testHref(m) }, open ? 'Continue the post test' : 'Try again'), el('a', { class: 'quiet', href: cert(b) }, 'See my report')));
    return el('div', { class: 'ptest ready' }, el('div', {}, el('b', {}, 'Post test'), el('small', {}, about + '.')), can && el('a', { class: 'go', href: testHref(m) }, open ? 'Continue the post test' : 'Post test'));
  };
  const mods = D.modules.filter(m => m.steps.length);
  if (!mods.length) {
    $('#none').hidden = false;
    return;
  }

  // what a module says on its line
  const status = m => {
    const n = m.steps.length, d = n - left(m).length;
    if (!opened(m)) return 'Opens ' + day(m.opensOn);
    if (d === n) { const b = hasTest(m) && best(m), q = [...m.steps].reverse().find(s => s.kind === 'quiz' && got(m, s)?.total); return b ? (b.passed ? `Post test passed, ${pct(b.score, b.total)}%` : `Post test ${pct(b.score, b.total)}%, not passed yet`) : hasTest(m) ? 'Steps finished, post test open' : 'Finished' + (q ? `, ${pct(got(m, q).score, got(m, q).total)}%` : ''); }
    return `${d} of ${n} done` + (m.dueOn ? `, due ${day(m.dueOn)}` : '');
  };
  const stepNote = (m, s) => { const w = got(m, s); return !w?.finishedAt ? note(s) : w.total ? `${pct(w.score, w.total)}%` : 'Done, ' + time(w.seconds).toLowerCase(); };

  // next up: the first unfinished step of the open module that is due soonest
  const open = mods.filter(m => opened(m) && left(m).length).sort((a, b) => (a.dueOn || '9') < (b.dueOn || '9') ? -1 : (a.dueOn || '9') > (b.dueOn || '9') ? 1 : 0);
  const nextM = open[0], nextS = nextM && left(nextM)[0];
  const due = mods.filter(m => opened(m) && complete(m) && hasTest(m) && !best(m)?.passed && (!m.post.tries || finishedTries(m).length < m.post.tries));
  if (!nextS && due[0] && !D.preview) {
    $('#next h2').textContent = 'Next: post test of ' + due[0].name;
    $('#next p').textContent = `${due[0].category}. Every step is finished. ${due[0].post.n} questions, pass mark ${due[0].post.pass}%.`;
    $('#next a').href = testHref(due[0]); $('#next a').textContent = tries(due[0]).length ? 'Continue' : 'Start';
    $('#next').hidden = false;
  }
  if (nextS) {
    const late = nextM.dueOn && nextM.dueOn < today();
    $('#next h2').textContent = 'Next: ' + nextS.name;
    $('#next p').textContent = `${nextM.category}, step ${nextM.steps.indexOf(nextS) + 1} of ${nextM.steps.length} in ${nextM.name}.` + (nextM.dueOn ? (late ? ' It was due ' : ' Due ') + day(nextM.dueOn, true) + '.' : '');
    $('#next a').href = href(nextM, nextS, D.preview); $('#next a').textContent = got(nextM, nextS) ? 'Continue' : 'Start';
    $('#next').hidden = false;
  }

  const cats = [...new Set(mods.map(m => m.category))].sort((a, b) => window.CLS.CATS.indexOf(a) - window.CLS.CATS.indexOf(b));
  let cat = nextM ? nextM.category : cats[0], openId = (nextM || mods.find(m => m.category === cat)).id;
  function draw() {
    $('#cats').hidden = cats.length < 2;
    $('#cats').replaceChildren(...cats.map(c => {
      const ms = mods.filter(m => m.category === c), n = ms.reduce((a, m) => a + m.steps.length, 0), d = n - ms.reduce((a, m) => a + left(m).length, 0);   // steps only: a post test shows on its module
      return el('button', { type: 'button', 'aria-pressed': String(c === cat), on: { click: () => { cat = c; openId = ms[0].id; draw(); } } }, c, el('span', {}, d === n ? 'Done' : d ? `${d} of ${n}` : ''));
    }));
    $('#cat').textContent = cat;
    $('#mods').replaceChildren(...mods.filter(m => m.category === cat).map(m => {
      const isOpen = m.id === openId, can = opened(m) || D.preview;
      return el('div', { class: 'mod' },
        el('button', { type: 'button', 'aria-expanded': String(isOpen), on: { click: () => { openId = isOpen ? '' : m.id; draw(); } } }, ring(m), el('b', {}, m.name), el('span', {}, status(m), el('i', { class: 'chev', 'aria-hidden': 'true' }))),
        isOpen && m.goal && el('p', { class: 'goal' }, m.goal),
        isOpen && el('ol', { class: 'steps' }, ...m.steps.map(s => {
          const d = done(m, s), inner = [el('span', { class: 'tick' + (d ? ' done' : ''), role: 'img', 'aria-label': d ? 'Finished' : 'Not finished' }), el('span', {}, el('b', {}, s.name), el('small', {}, stepNote(m, s)))];
          return el('li', {}, can ? el('a', { class: 'step' + (s === nextS ? ' now' : ''), href: href(m, s, D.preview) }, ...inner) : el('div', { class: 'step' }, ...inner));
        })),
        isOpen && testLine(m, can));
    }));
  }
  $('#cols').hidden = false; draw();
})();
