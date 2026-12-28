// The learner's page: modules by category, each with its steps in order and what is finished.
(async () => {
  const { $, el, call, href, note, time, today, day, pct, opened, tabs, fail } = window.CLS;
  const preview = new URLSearchParams(location.search).get('preview');
  const D = await call('GET', 'classes' + (preview ? '?module=' + encodeURIComponent(preview) : ''));
  if (D.error) return fail(D.error);
  if (D.preview) { $('#prev').hidden = false; $('#back').href = 'builder?id=' + encodeURIComponent(preview); $('#foot').hidden = true; }
  else if (D.me.staff) { tabs('learn'); $('#build').hidden = !D.modules.some(m => m.steps.length); }

  const work = new Map(D.work.map(w => [w.moduleId + '.' + w.stepId, w]));
  const got = (m, s) => work.get(m.id + '.' + s.id), done = (m, s) => !!got(m, s)?.finishedAt;
  const left = m => m.steps.filter(s => !done(m, s));
  const mods = D.modules.filter(m => m.steps.length);
  if (!mods.length) {
    $('#none').hidden = false;
    if (D.me.staff) { $('#nonep').textContent = 'This class has no modules yet. Build the first one: choose cases, simulators and quizzes, and put them in order.'; $('#nonego').textContent = 'Build a module'; $('#nonego').href = 'builder'; }
    return;
  }

  // what a module says on its line
  const status = m => {
    const n = m.steps.length, d = n - left(m).length;
    if (!opened(m)) return 'Opens ' + day(m.opensOn);
    if (d === n) { const q = [...m.steps].reverse().find(s => s.kind === 'quiz' && got(m, s)?.total); return 'Finished' + (q ? `, ${pct(got(m, q).score, got(m, q).total)}%` : ''); }
    return `${d} of ${n} done` + (m.dueOn ? `, due ${day(m.dueOn)}` : '');
  };
  const stepNote = (m, s) => { const w = got(m, s); return !w?.finishedAt ? note(s) : w.total ? `${pct(w.score, w.total)}%` : 'Done, ' + time(w.seconds).toLowerCase(); };

  // next up: the first unfinished step of the open module that is due soonest
  const open = mods.filter(m => opened(m) && left(m).length).sort((a, b) => (a.dueOn || '9') < (b.dueOn || '9') ? -1 : (a.dueOn || '9') > (b.dueOn || '9') ? 1 : 0);
  const nextM = open[0], nextS = nextM && left(nextM)[0];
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
      const ms = mods.filter(m => m.category === c), n = ms.reduce((a, m) => a + m.steps.length, 0), d = n - ms.reduce((a, m) => a + left(m).length, 0);
      return el('button', { type: 'button', 'aria-pressed': String(c === cat), on: { click: () => { cat = c; openId = ms[0].id; draw(); } } }, c, el('span', {}, d === n ? 'Done' : d ? `${d} of ${n}` : ''));
    }));
    $('#cat').textContent = cat;
    $('#mods').replaceChildren(...mods.filter(m => m.category === cat).map(m => {
      const isOpen = m.id === openId, can = opened(m) || D.preview;
      return el('div', { class: 'mod' },
        el('button', { type: 'button', 'aria-expanded': String(isOpen), on: { click: () => { openId = isOpen ? '' : m.id; draw(); } } }, el('b', {}, m.name), el('span', {}, status(m), el('i', { class: 'chev', 'aria-hidden': 'true' }))),
        isOpen && m.goal && el('p', { class: 'goal' }, m.goal),
        isOpen && el('ol', { class: 'steps' }, ...m.steps.map(s => {
          const d = done(m, s), inner = [el('span', { class: 'tick' + (d ? ' done' : ''), role: 'img', 'aria-label': d ? 'Finished' : 'Not finished' }), el('span', {}, el('b', {}, s.name), el('small', {}, stepNote(m, s)))];
          return el('li', {}, can ? el('a', { class: 'step' + (s === nextS ? ' now' : ''), href: href(m, s, D.preview) }, ...inner) : el('div', { class: 'step' }, ...inner));
        })));
    }));
  }
  $('#cols').hidden = false; draw();
})();
