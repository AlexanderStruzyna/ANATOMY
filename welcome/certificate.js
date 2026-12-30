// The certificate of a passed post test, or the report of one that was not passed, with the answers below it.
// Opens for the person who took the test and for the instructors of their organization: certificate?id=<number on the certificate>.
// It prints on one page (the answers follow on the next pages, and can be left out).
(async () => {
  const { $, el, call, pct, time, fail } = window.CLS, P = new URLSearchParams(location.search);
  const C = await call('GET', 'certificate?id=' + encodeURIComponent(P.get('id') || ''));
  if (C.error) { fail(C.error); $('#acts').hidden = false; $('#acts').append(el('a', { class: 'go', href: 'classes' }, 'Back to modules')); return; }
  const p = pct(C.score, C.total), who = C.person.name || C.person.email, day = new Date(C.finishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const code = C.id.replace(/^(..)(.{5})(.{5})$/, '$1-$2-$3');
  document.title = `${C.passed ? 'Certificate' : 'Post test report'}: ${C.module.name} · Anatomy+`;

  const fact = (k, v) => v ? el('div', {}, el('dt', {}, k), el('dd', {}, v)) : null;
  $('#cert').className = 'cert' + (C.passed ? ' passed' : '');
  $('#cert').replaceChildren(
    el('p', { class: 'brandline' }, el('img', { src: 'icon.png', alt: '', width: '40', height: '40' }), 'Anatomy+'),
    el('h1', {}, C.passed ? 'Certificate of completion' : 'Post test report'),
    el('p', { class: 'lede' }, C.passed ? 'This certifies that' : 'Result of'),
    el('p', { class: 'name' }, who), C.person.studentId && el('p', { class: 'sid' }, 'ID ' + C.person.studentId),
    el('p', { class: 'lede' }, C.passed ? 'finished every step of the module and passed its post test' : 'finished every step of the module and took its post test'),
    el('p', { class: 'modname' }, C.module.name), el('p', { class: 'sid' }, C.module.category),
    el('div', { class: 'result' }, el('span', { class: 'seal', role: 'img', 'aria-label': C.passed ? 'Passed' : 'Not passed' }), el('div', {}, el('b', {}, p + '%'), el('span', {}, `${C.score} of ${C.total} questions right. Pass mark ${C.pass}%. ${C.passed ? 'Passed.' : 'Not passed yet.'}`))),
    el('dl', { class: 'facts' }, fact('Date', day), fact('Institution', C.organization), fact('Try', `${C.n} of ${C.tries.length} taken`), fact('Time on the module', C.seconds ? time(C.seconds) : ''), fact(C.passed ? 'Certificate number' : 'Report number', code)),
    el('p', { class: 'fine' }, 'The post test was chosen and graded on the Anatomy+ server. An instructor of this institution can check this number under Results. Anatomy+ is a study aid by Evidence Based Outcomes LLC; this is not a license or a clinical qualification.'));
  $('#cert').hidden = false;

  $('#acts').replaceChildren(...[el('button', { type: 'button', class: 'go', on: { click: () => print() } }, C.passed ? 'Print or save the certificate' : 'Print or save the report'),
    C.own && el('a', { class: 'quiet', href: 'classes' }, 'Back to modules'), !C.own && el('a', { class: 'quiet', href: 'results?module=' + encodeURIComponent(C.module.id) }, 'Back to results'),
    C.canRetry && el('a', { class: 'quiet', href: 'posttest?module=' + encodeURIComponent(C.module.id) }, 'Try the post test again'),
    ...C.tries.filter(t => t.id !== C.id).map(t => el('a', { class: 'quiet small', href: 'certificate?id=' + t.id }, `Try ${t.n}: ${pct(t.score, t.total)}%`))].filter(Boolean));
  $('#acts').hidden = false;

  // ---------- the answers ----------
  const KIND = { one: 'One answer', multi: 'Select all that apply', order: 'Put in order', match: 'Matching' }, AZ = 'ABCDEFGH', stops = [];
  const line = (cls, head, why) => el('div', { class: 'qp ' + cls }, el('p', { class: 'qph' }, head), why ? el('p', {}, why) : null);
  const detail = r => {
    const open = r.a !== undefined;
    if (r.k === 'one') return [r.ans === null ? line('bad', 'Left without an answer') : r.right ? null : line('bad', `Your answer, ${AZ[r.ans]}, is not the best one: ${r.o[r.ans]}`, r.why?.[r.ans]),
      open ? line('ok', `${r.right ? 'Your answer is right' : 'The right answer'}, ${AZ[r.a]}: ${r.o[r.a]}`, r.why?.[r.a]) : null];
    if (r.k === 'multi') { const mine = r.ans || [];
      return [el('ul', { class: 'marks' }, ...r.o.map((t, i) => { const on = mine.includes(i), good = open ? !!r.a[i] === on : on ? !(i in (r.why || {})) : null;
        return el('li', { class: good === null ? '' : good ? 'ok' : 'bad' }, el('b', {}, on ? 'Selected' : 'Not selected'), el('span', {}, t, (open || (on && r.why?.[i])) && r.why?.[i] ? el('small', {}, (open ? (r.a[i] ? 'True. ' : 'Not true. ') : 'Not true. ') + r.why[i]) : null)); })),
        !open && r.missed ? el('p', { class: 'muted' }, `${r.missed} more ${r.missed === 1 ? 'statement belongs' : 'statements belong'} to the answer.`) : null]; }
    if (r.k === 'order') { const mine = r.ans || [];
      return [r.ans === null ? line('bad', 'Left without an answer') : !r.right ? el('p', { class: 'muted' }, `${r.hits} of ${r.o.length} lines were in the right place.`) : null,
        r.ans !== null && el('ol', { class: 'marks' }, ...mine.map((k, i) => el('li', { class: open ? (r.a[i] === k ? 'ok' : 'bad') : '' }, el('span', {}, r.o[k])))),
        open && !r.right ? el('div', {}, el('p', { class: 'qph' }, 'The right order'), el('ol', { class: 'marks' }, ...r.a.map(k => el('li', { class: 'ok' }, el('span', {}, r.o[k], r.why?.[k] ? el('small', {}, r.why[k]) : null))))) : null]; }
    const mine = r.ans || [];
    return [r.ans === null ? line('bad', 'Left without an answer') : !r.right ? el('p', { class: 'muted' }, `${r.hits} of ${r.l.length} pairs were right.`) : null,
      el('ul', { class: 'marks' }, ...r.l.map((left, i) => el('li', { class: open ? (mine[i] === r.a[i] ? 'ok' : 'bad') : '' }, el('b', {}, left), el('span', {}, mine[i] != null ? r.o[mine[i]] : 'No match chosen',
        open && mine[i] !== r.a[i] ? el('small', {}, `It goes with: ${r.o[r.a[i]]} ${r.why?.[i] || ''}`) : open && r.why?.[i] ? el('small', {}, r.why[i]) : null))))];
  };
  const wrong = C.review.filter(r => !r.right).length;
  const list = el('ol', { class: 'review' }, ...C.review.map((r, i) => { const pic = r.pic && (r.pic.img ? el('img', { class: 'qimg', src: r.pic.img, alt: 'Picture for this question', loading: 'lazy' }) : el('div', { class: 'qpic' }));
    const d = el('details', { class: r.right ? 'ok' : 'bad' }, el('summary', {}, el('span', { class: 'state' }, r.right ? 'Right' : 'Not right'), el('span', {}, `${i + 1}. ${r.q}`)),
      el('p', { class: 'count' }, [KIND[r.k], r.t, r.from && 'from the lesson ' + r.from].filter(Boolean).join(' · ')), pic, ...detail(r).flat().filter(Boolean));
    if (r.pic && !r.pic.img) { let stop = null; d.addEventListener('toggle', () => { if (d.open && !stop) stop = window.STRIP.draw(pic, r.pic); else if (!d.open && stop) { stop(); stop = null; } }); }
    return el('li', {}, d); }));
  const all = el('button', { type: 'button', class: 'quiet small noprint', on: { click: () => { const open = all.textContent.startsWith('Open'); for (const d of list.querySelectorAll('details')) d.open = open && (d.classList.contains('bad') || !wrong); all.textContent = open ? 'Close all' : wrong ? 'Open what was missed' : 'Open all'; } } }, wrong ? 'Open what was missed' : 'Open all');
  const noprint = el('label', { class: 'pickone noprint' }, el('input', { type: 'checkbox', on: { change: e => $('#answers').classList.toggle('noprint', e.target.checked) } }), 'Leave the answers out when printing');
  $('#answers').replaceChildren(el('h2', {}, C.own ? 'Your answers' : `The answers of ${who}`),
    el('p', {}, !wrong ? 'Every question was right.' : C.open ? `${wrong} of ${C.total} questions were not right. Each one shows the right answer and the reason.` : `${wrong} of ${C.total} questions were not right. Each one shows why your answer is not the best one. The right answers stay hidden while you can still take the test again.`),
    el('div', { class: 'row' }, all, noprint), list);
  $('#answers').hidden = false;
  if (P.get('new')) history.replaceState(null, '', 'certificate?id=' + C.id);
})();
