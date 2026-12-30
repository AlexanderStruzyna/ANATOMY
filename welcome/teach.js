// For instructors and admins, on the Classes page: what is assigned to whom, and how a class (or everyone) is doing.
window.TEACH = async () => {
  const { $, el, call, CATS, day, time, when, pct, today, tabs, fail, whom, assignees, assignButton, orgPick, person, table, twice } = window.CLS;
  const P = new URLSearchParams(location.search), B = await call('GET', 'modules?work=1&org=' + encodeURIComponent(P.get('org') || ''));
  if (B.error) return fail(B.error);
  tabs('learn', B.admin ? B.org : null); orgPick(B, 'classes');
  const q = o => { const s = new URLSearchParams({ ...(B.admin ? { org: B.org } : {}), ...o }).toString(); return s ? '?' + s : ''; };
  $('#foot').hidden = true; $('#teach').hidden = $('#build').hidden = false;
  $('#ready').href = 'builder' + q({}) + '#suggest'; $('#own').href = 'builder' + q({ new: 1 });
  $('#roster').href = 'students' + q({});

  const work = new Map(); for (const w of B.work) { const k = w.userId + ' ' + w.moduleId; (work.get(k) || work.set(k, []).get(k)).push(w); }
  const of = (p, m) => work.get(p.id + ' ' + m.id) || [];
  const steps = m => new Set(m.steps.map(s => s.id)), doneIn = (p, m) => { const ids = steps(m); return of(p, m).filter(w => w.done && ids.has(w.stepId)).length; };
  const finished = (p, m) => m.steps.length > 0 && doneIn(p, m) === m.steps.length;
  // points from cases and quizzes; a first quiz does not count, because it comes before the teaching
  const points = list => { let a = 0, b = 0; for (const [p, m] of list) { const first = new Set(m.steps.filter(s => s.set === 'first').map(s => s.id)); for (const w of of(p, m)) if (w.done && w.total && !first.has(w.stepId)) { a += w.score; b += w.total; } } return b ? pct(a, b) : null; };
  const bar = (v, label) => { const i = el('i'); i.style.width = v + '%'; return el('div', { class: 'barrow' }, el('div', {}, el('span', {}, label), el('b', {}, v + '%')), el('div', { class: 'track', 'aria-hidden': 'true' }, i)); };

  let now = B.classes.some(c => c.id === P.get('class')) ? P.get('class') : '';
  function draw() {
    const cls = B.classes.find(c => c.id === now), here = p => !cls || cls.people.includes(p.id), people = B.people.filter(here);
    history.replaceState(null, '', 'classes' + q(cls ? { class: now } : {}));
    $('#groups').hidden = !B.classes.length;
    $('#groups').replaceChildren(...[{ id: '', name: 'Everyone' }, ...B.classes].map(c => el('button', { type: 'button', 'aria-pressed': String(c.id === now), on: { click: () => { now = c.id; draw(); } } }, c.name)));

    const at = m => CATS.indexOf(m.category), sorted = [...B.modules].sort((a, b) => at(a) - at(b));
    const mine = m => assignees(m.to, B).filter(here), idle = m => !m.to.all && !m.to.classes.length && !m.to.people.length;
    const on = sorted.filter(m => !idle(m) && (!cls || m.to.all || m.to.classes.includes(now) || mine(m).length)), off = sorted.filter(idle);
    const jobs = people.map(p => [p, on.filter(m => m.steps.length && assignees(m.to, B).some(x => x.id === p.id))]);
    const all = jobs.filter(([p, ms]) => ms.length && ms.every(m => finished(p, m))).length, any = jobs.filter(([, ms]) => ms.length).length;

    $('#lead').textContent = !B.people.length ? 'No students in this organization yet.' : !people.length ? `Nobody is in ${cls.name} yet.`
      : !any ? `Nothing is assigned to ${cls ? cls.name : 'anyone'} yet.` : `${all} of ${any} ${any === 1 ? 'student has' : 'students have'} finished everything assigned to them.`;
    $('#classacts').hidden = !cls;
    if (cls) $('#classacts').replaceChildren(el('a', { class: 'quiet', href: 'students' + q({ class: now }) }, people.length ? 'Change who is in this class' : 'Add students to this class'),
      ...(people.length ? [el('a', { class: 'quiet', href: 'mailto:?bcc=' + encodeURIComponent(people.map(p => p.email).join(',')) }, 'Email this class')] : []));

    const row = m => { const who = mine(m), f = who.filter(p => finished(p, m)).length, s = points(who.map(p => [p, m])), late = m.dueOn && m.dueOn < today();
      return el('li', {}, el('div', {}, el('b', {}, m.name), el('small', {}, [m.category, m.steps.length === 1 ? '1 step' : m.steps.length + ' steps', m.opensOn && m.opensOn > today() && 'opens ' + day(m.opensOn), m.dueOn && (late ? 'was due ' : 'due ') + day(m.dueOn)].filter(Boolean).join(', ')),
        el('small', { class: 'to' }, 'Assigned to ' + whom(m.to, B))),
      idle(m) ? null : el('div', { class: 'far' }, who.length ? [bar(pct(f, who.length), `${f} of ${who.length} finished`), el('small', {}, s === null ? 'No scores yet' : `Average score ${s}%`), m.post?.on ? el('small', {}, `Post test passed by ${who.filter(p => (B.tests || []).some(t => t.userId === p.id && t.moduleId === m.id && t.passed)).length} of ${who.length}`) : null] : el('small', {}, 'No students yet')),
      el('div', { class: 'row' }, assignButton(m, B, draw), idle(m) ? null : el('a', { class: 'quiet small', href: 'results' + q({ module: m.id, ...(cls ? { class: now } : {}) }) }, 'Results'), el('a', { class: 'quiet small', href: 'builder' + q({ id: m.id }) }, 'Edit'), el('a', { class: 'quiet small', href: 'classes?preview=' + m.id }, 'Preview as a student'),
        twice('Remove', 'Tap again to remove', async b => { const r = await call('DELETE', 'modules', { id: m.id }); if (r.error) { fail(r.error); b.disabled = false; return; } fail(''); B.modules = B.modules.filter(x => x !== m); B.removed.push({ id: m.id, name: m.name, category: m.category, steps: m.steps.length, removedAt: new Date().toISOString(), was: m }); draw(); }))); };
    $('#on').replaceChildren(...on.map(row)); $('#onnone').hidden = on.length > 0;
    $('#onnone').textContent = B.modules.length ? `Nothing is assigned to ${cls ? cls.name : 'anyone'} yet. Use Assign on a module, or add one below.` : 'No modules yet. Start with a ready-made one below, or build your own.';
    $('#offbox').hidden = !off.length; $('#off').replaceChildren(...off.map(row));

    // removed modules: out of everyone's list, results kept until they are erased for good
    $('#gonebox').hidden = !B.removed.length;
    $('#gone').replaceChildren(...B.removed.map(g => el('li', {}, el('div', {}, el('b', {}, g.name), el('small', {}, [g.category, g.steps === 1 ? '1 step' : g.steps + ' steps', 'removed ' + when(g.removedAt).toLowerCase()].join(', '))),
      el('div', { class: 'row' }, el('button', { type: 'button', class: 'quiet small', 'aria-label': `Bring back ${g.name}`, on: { click: async e => { e.target.disabled = true; const r = await call('POST', 'restore', { id: g.id }); if (r.error) { fail(r.error); e.target.disabled = false; return; } if (!g.was) return location.reload(); B.removed = B.removed.filter(x => x !== g); B.modules.push(g.was); draw(); } } }, 'Bring back'),
        twice('Erase for good', 'Tap again: erases its results', async b => { const r = await call('DELETE', 'modules', { id: g.id, forever: true }); if (r.error) { fail(r.error); b.disabled = false; return; } B.removed = B.removed.filter(x => x !== g); draw(); })))));

    $('#whobox').hidden = !people.length; $('#whoh').textContent = cls ? `Students in ${cls.name}` : 'All students';
    $('#who').replaceChildren(table(['Student', 'Modules finished', 'Average score', 'Time spent', 'Last active'], jobs.map(([p, ms]) => {
      const s = points(ms.map(m => [p, m])), w = ms.flatMap(m => of(p, m)), last = w.map(x => x.updatedAt).sort().at(-1);
      return [person(p), ms.length ? `${ms.filter(m => finished(p, m)).length} of ${ms.length}` : 'None assigned', s === null ? 'None yet' : s < 60 ? { low: s + '%' } : s + '%', time(w.reduce((a, x) => a + x.seconds, 0)), last ? when(last) : p.lastSignIn ? 'Signed in ' + when(p.lastSignIn).toLowerCase() : 'Never signed in'];
    })));
  }
  draw();
};
