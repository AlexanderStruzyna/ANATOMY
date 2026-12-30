// For instructors: how a class is doing on one module, a report for each step, a spreadsheet, and email buttons.
(async () => {
  const { $, el, call, kind, time, when, pct, tabs, fail, person, table } = window.CLS;
  const P = new URLSearchParams(location.search);
  const R = await call('GET', 'results?' + new URLSearchParams({ org: P.get('org') || '', module: P.get('module') || '' }));
  if (R.error) return fail(R.error);
  tabs('results', R.admin ? R.org : null);
  const cls = (R.classes || []).find(c => c.id === P.get('class'));
  const link = o => 'results?' + new URLSearchParams({ ...(R.admin ? { org: R.org } : {}), ...(cls ? { class: cls.id } : {}), ...o });
  const body = $('#body'), M = R.module;

  // choosing the class (admins) and the module
  const picks = $('#picks'), choose = (id, label, list, now, go) => { const s = el('select', { id, on: { change: () => { location.href = go(s.value); } } }, ...list.map(([v, t]) => el('option', { value: v, selected: v === now }, t))); picks.append(el('label', { for: id }, label), s); picks.hidden = false; };
  if (R.orgs.length > 1) choose('org', 'Organization', R.orgs.map(o => [o.id, o.name]), R.org, v => 'results?org=' + encodeURIComponent(v));
  if (R.modules.length > 1) choose('mod', 'Module', R.modules.map(m => [m.id, `${m.category}: ${m.name}`]), M.id, v => link({ module: v }));
  if (M && R.classes.length) choose('cls', 'Class', [['', 'Everyone it is assigned to'], ...R.classes.map(c => [c.id, c.name])], cls ? cls.id : '', v => link({ module: M.id, class: v }));
  if (!M) { body.append(el('div', { class: 'card' }, el('h2', {}, 'No modules yet'), el('p', {}, 'Results appear here once a module is assigned and students start on it.'), el('div', { class: 'row' }, el('a', { class: 'go', href: 'builder' + (R.admin ? '?org=' + encodeURIComponent(R.org) : '') }, 'Build a module')))); return; }

  // the questions behind the answers: the cases, and each simulator's question bank
  const banks = {};
  try {
    if (M.steps.some(s => s.kind === 'case')) { await window.CLS.script('/institution/cases.js'); await window.CLS.script('/institution/skills.js'); }
    for (const s of M.steps) if (s.kind === 'quiz' && !banks[s.ref]) { await window.CLS.script(`/${s.ref}/qx.js`); banks[s.ref] = window.EXAMX_Q; }
  } catch { fail('Some question texts did not load. Reload the page to see them.'); }
  const told = s => s.kind === 'simcase' || !!window.SCHOOL_CASES?.[s.ref]?.skill;   // guided lessons and skill lessons send their questions in words
  const asks = s => (window.SCHOOL_CASES?.[s.ref]?.steps || []).filter(x => x.kind === 'ask');
  /** One person's first answers on a step: [{key, topic, right, pick}] */
  const answers = (s, w) => {
    if (!w?.detail) return [];
    // [topic, right the first time, question, what was chosen first, best answer, tries, seconds]
    if (told(s)) return (w.detail.g || []).map(x => ({ key: x[2], topic: x[0], right: x[1] === 1, pick: x[1] === 1 ? x[4] || 'All in the right order' : x[3] || 'Another answer', best: x[4] || 'All in the right order' }));
    if (s.kind === 'case') { const a = asks(s); return (w.detail.q || []).filter(x => a[x[0]]).map(x => ({ key: x[0], topic: a[x[0]].topic, right: x[1] === a[x[0]].answer, pick: x[1] })); }
    if (s.kind === 'quiz') { const b = banks[s.ref] || []; return (w.detail.a || []).filter(x => b[x[0]]).map(x => ({ key: x[0], topic: b[x[0]][0], right: x[1] === 0, pick: x[1] })); }
    return [];
  };
  const question = (s, key, x) => told(s) ? { text: key, options: [...new Set([x[3], ...Object.keys(x[2])])], best: 0 } : s.kind === 'case' ? { text: asks(s)[key].q, options: asks(s)[key].options.map(o => o[0]), best: asks(s)[key].answer } : { text: banks[s.ref][key][1], options: banks[s.ref][key][2], best: 0 };

  const people = R.people.filter(p => !cls || cls.people.includes(p.id)), steps = M.steps, n = people.length;
  const fin = (p, s) => !!p.work[s.id]?.finishedAt, count = p => steps.filter(s => fin(p, s)).length, all = p => steps.length > 0 && count(p) === steps.length;
  const spent = p => steps.reduce((a, s) => a + (p.work[s.id]?.seconds || 0), 0);
  const quizOf = set => set === 'first' ? steps.find(s => s.set === 'first') : [...steps].reverse().find(s => s.set === 'last');
  const q1 = quizOf('first'), q2 = quizOf('last');
  const score = (p, s) => { const w = s && p.work[s.id]; return w?.finishedAt && w.total ? pct(w.score, w.total) : null; };
  const mean = list => Math.round(list.reduce((a, b) => a + b, 0) / list.length);
  const median = list => { const a = [...list].sort((x, y) => x - y); return a.length ? a.length % 2 ? a[(a.length - 1) / 2] : Math.round((a[a.length / 2 - 1] + a[a.length / 2]) / 2) : 0; };
  // topics: the last quiz replaces the first quiz for a person who has finished both
  const topicsOf = (p, only) => { const t = new Map();
    for (const s of only || steps) { if (!only && s.set === 'first' && q2 && fin(p, q2)) continue; for (const a of answers(s, p.work[s.id])) { const k = !only && (s.kind === 'case' || s.kind === 'simcase') ? `${s.name}: ${a.topic.toLowerCase()}` : a.topic, x = t.get(k) || [0, 0]; x[1]++; if (a.right) x[0]++; t.set(k, x); } }
    return t; };
  const add = (into, t) => { for (const [k, [r, a]] of t) { const x = into.get(k) || [0, 0]; x[0] += r; x[1] += a; into.set(k, x); } return into; };
  const lowest = t => [...t].map(([k, [r, a]]) => [k, pct(r, a)]).sort((a, b) => a[1] - b[1]);
  const bars = list => el('div', { class: 'bars' }, ...list.map(([name, v]) => { const i = el('i', { class: v < 60 ? 'low' : null }); i.style.width = v + '%'; return el('div', { class: 'barrow' }, el('div', {}, el('span', {}, name), el('b', {}, v + '%')), el('div', { class: 'track', 'aria-hidden': 'true' }, i)); }));
  const none = t => el('p', { class: 'muted' }, t);

  // the post test: the best finished try of each person counts, and its number opens the certificate with every answer
  const hasTest = !!M.post?.on, bestTry = p => [...(p.tests || [])].sort((a, b) => b.passed - a.passed || b.score / b.total - a.score / a.total)[0];
  const testCell = p => { const t = bestTry(p); if (!t) return 'Not taken'; const v = pct(t.score, t.total);
    return el('a', { href: 'certificate?id=' + t.id, class: t.passed ? null : 'lowlink' }, `${v}%, ${t.passed ? 'passed' : 'not passed'}`, el('small', { class: 'muted' }, ` ${p.tests.length === 1 ? '1 try' : p.tests.length + ' tries'}`)); };

  const step = steps.find(s => s.id === P.get('step'));
  if (step) return report(step);

  // ---------- the whole module ----------
  $('#h1').textContent = M.name;
  const done = people.filter(all), both = people.filter(p => score(p, q1) !== null && score(p, q2) !== null);
  let lead = n ? `${done.length} of ${n} ${n === 1 ? 'has' : 'have'} finished the module.` : cls ? 'This module is not assigned to anyone in this class.' : 'This module is not assigned to anyone yet.';
  if (both.length) { const a = mean(both.map(p => score(p, q1))), b = mean(both.map(p => score(p, q2))); const whom = both.length === 1 ? 'the 1 person who took both quizzes' : `the ${both.length} who took both quizzes`;
    lead += b > a ? ` Scores rose from ${a}% to ${b}% for ${whom}.` : b < a ? ` Scores fell from ${a}% to ${b}% for ${whom}.` : ` Scores stayed at ${a}% for ${whom}.`; }
  if (hasTest && n) { const took = people.filter(p => bestTry(p)), ok = took.filter(p => bestTry(p).passed); lead += took.length ? ` ${ok.length} of ${took.length} who took the post test passed it (pass mark ${M.post.pass}%).` : ' Nobody has taken the post test yet.'; }
  const todo = people.filter(p => !all(p));
  const remind = 'mailto:?' + [['bcc', todo.map(p => p.email).join(',')], ['subject', `Reminder: ${M.name}`], ['body', `This is a reminder to finish the module "${M.name}"${M.dueOn ? `, due ${window.CLS.day(M.dueOn, true)}` : ''}.\n\nOpen it here: ${location.origin}/welcome/classes\n`]].map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  $('#acts').append(el('button', { class: 'quiet', type: 'button', on: { click: sheet } }, 'Download spreadsheet'));
  const classTopics = lowest(people.reduce((t, p) => add(t, topicsOf(p)), new Map()));
  body.append(
    el('p', { class: 'lead' }, lead),
    todo.length ? el('div', { class: 'row' }, el('a', { class: 'go', href: remind }, `Email a reminder to ${todo.length === 1 ? '1 person' : todo.length + ' people'}`), el('span', { class: 'muted' }, 'Opens your own email, addressed to everyone who has not finished.')) : '',
    el('div', { class: 'two' },
      el('section', { class: 'card' }, el('h2', {}, 'What to teach again'), classTopics.length ? [bars(classTopics.slice(0, 6)), none('First answers that were right, lowest first.')] : none('Topics appear once someone answers questions in a case or quiz.')),
      el('section', { class: 'card' }, el('h2', {}, 'Time on each step'), steps.length ? el('ol', { class: 'list' }, ...steps.map(s => { const ws = people.map(p => p.work[s.id]).filter(Boolean);
        return el('li', {}, el('a', { href: link({ module: M.id, step: s.id }) }, el('b', {}, s.name), el('small', {}, ws.length ? `${ws.filter(w => w.finishedAt).length} of ${n} finished, middle time ${time(median(ws.map(w => w.seconds))).toLowerCase()}` : 'Not started'))); })) : none('This module has no steps yet.'))),
    el('section', { class: 'card' }, el('h2', {}, 'Students'), n ? table(['Student', 'Finished', 'Time spent', ...(hasTest ? ['Post test'] : []), 'First quiz', 'Last quiz', 'Hardest topic', 'Last active'], people.map(p => {
      const c = count(p), a = score(p, q1), b = score(p, q2), hard = lowest(topicsOf(p)).find(x => x[1] < 100), last = Object.values(p.work).map(w => w.updatedAt).sort().at(-1);
      return [person(p), c ? `${c} of ${steps.length}` : 'Not started', time(spent(p)), ...(hasTest ? [testCell(p)] : []), a === null ? 'Not taken' : a < 60 ? { low: a + '%' } : a + '%', b === null ? 'Not taken' : b < 60 ? { low: b + '%' } : b + '%', hard ? hard[0] : 'None yet', last ? when(last) : p.lastSignIn ? 'Signed in ' + when(p.lastSignIn).toLowerCase() : 'Never signed in'];
    })) : none('Use Assign on the Assigned modules page to choose who gets it.')));

  function sheet() {
    const cell = v => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
    const head = ['Name', 'ID', 'Email', 'Steps finished', 'Minutes in all', 'First quiz %', 'Last quiz %', 'Post test %', 'Post test passed', 'Post test tries', 'Certificate number', ...steps.flatMap(s => [`${s.name}: finished`, `${s.name}: minutes`, `${s.name}: score %`, `${s.name}: times opened`])];
    const rows = people.map(p => [p.name, p.studentId, p.email, count(p), Math.round(spent(p) / 60), score(p, q1) ?? '', score(p, q2) ?? '', ...(t => t ? [pct(t.score, t.total), t.passed ? 'yes' : 'no', p.tests.length, t.id] : ['', '', 0, ''])(bestTry(p)), ...steps.flatMap(s => { const w = p.work[s.id]; return w ? [w.finishedAt ? w.finishedAt.slice(0, 10) : 'no', Math.round(w.seconds / 60), w.finishedAt && w.total ? pct(w.score, w.total) : '', w.tries] : ['no', 0, '', 0]; })]);
    const a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + [head, ...rows].map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' })), download: M.name.replace(/[^\w ]+/g, '').trim().replace(/ +/g, '-') + (cls ? '-' + cls.name.replace(/[^\w ]+/g, '').trim().replace(/ +/g, '-') : '') + '-results.csv' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  // ---------- one step ----------
  function report(s) {
    document.title = s.name + ' · Results · Anatomy+';
    $('#h1').textContent = s.name; picks.hidden = true;
    const ws = people.map(p => [p, p.work[s.id]]).filter(x => x[1]), f = ws.filter(x => x[1].finishedAt), mid = median(ws.map(x => x[1].seconds));
    const each = new Map();   // question -> [right first, asked, {option: times chosen first}]
    for (const [, w] of ws) for (const a of answers(s, w)) { const x = each.get(a.key) || [0, 0, {}]; x[1]++; if (a.right) x[0]++; x[2][a.pick] = (x[2][a.pick] || 0) + 1; if (a.best) x[3] = a.best; each.set(a.key, x); }
    const worst = [...each].sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])[0], Q = worst && question(s, worst[0], worst[1]), opt = i => told(s) ? Q.options[i] : i, asked = s.kind !== 'sim';
    const firstPick = w => { const a = worst && answers(s, w).find(x => x.key === worst[0]); return a ? told(s) ? a.pick : Q.options[a.pick] ?? 'Left open' : 'No answer yet'; };
    const stepTopics = lowest(people.reduce((t, p) => add(t, topicsOf(p, [s])), new Map()));
    body.append(
      el('div', { class: 'row' }, el('a', { class: 'quiet', href: link({ module: M.id }) }, `All results for ${M.name}`)),
      el('p', { class: 'lead' }, `${f.length} of ${n} finished this step.` + (ws.length ? ` The middle time was ${time(mid).toLowerCase()}` + (s.mins ? `, and you planned ${s.mins} min.` : '.') : '')),
      el('p', { class: 'muted' }, `${kind(s)}. Time counts only while the step is open and in use: it pauses after 2 idle minutes.`),
      worst ? el('div', { class: 'two' },
        el('section', { class: 'card' }, el('h2', {}, 'Most missed question'), el('p', {}, el('b', {}, Q.text)), el('p', {}, `${worst[1][0]} of ${worst[1][1]} got it right the first time.`),
          el('h3', {}, 'What they chose first'), el('ul', { class: 'split' }, ...Q.options.map((o, i) => el('li', { class: i === Q.best ? 'best' : null }, el('span', {}, o + (i === Q.best ? ' (best answer)' : '')), el('b', { class: 'num' }, String(worst[1][2][opt(i)] || 0)))))),
        el('section', { class: 'card' }, el('h2', {}, 'Topics in this step'), stepTopics.length ? [bars(stepTopics.slice(0, 8)), none('First answers that were right, lowest first.')] : none('No answers yet.'))) : null,
      el('section', { class: 'card' }, el('h2', {}, 'Students'), n ? table(['Student', 'Finished', 'Time spent', 'Times opened', ...(asked ? ['Questions right', 'First answer to the most missed'] : [])], people.map(p => {
        const w = p.work[s.id];
        return [person(p), w?.finishedAt ? when(w.finishedAt) : w ? 'Started' : 'Not started', time(w?.seconds || 0), String(w?.tries || 0), ...(asked ? [w?.finishedAt && w.total ? `${w.score} of ${w.total}` : 'None yet', w ? firstPick(w) : 'No answer yet'] : [])];
      })) : none(cls ? 'This module is not assigned to anyone in this class.' : 'This module is not assigned to anyone yet.')));
  }
})();
