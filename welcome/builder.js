// For instructors: the modules of a class, and the builder that puts cases, simulators and quizzes in order.
(async () => {
  const { $, el, call, SIMS, CATS, note, day, tabs, fail, twice, whom, assignBox, assignButton, orgPick } = window.CLS;
  const P = new URLSearchParams(location.search);
  const B = await call('GET', 'modules?org=' + encodeURIComponent(P.get('org') || ''));
  if (B.error) return fail(B.error);
  tabs('build', B.admin ? B.org : null);
  const q = o => { const s = new URLSearchParams({ ...(B.admin ? { org: B.org } : {}), ...o }).toString(); return s ? '?' + s : ''; };
  if (!P.get('id') && !P.get('new')) orgPick(B, 'builder');
  const editing = P.get('id') ? B.modules.find(m => m.id === P.get('id')) : null;
  if (P.get('id') && !editing) fail('That module is not there any more.');
  const [fromSim, fromN] = (P.get('from') || '').split('.'), from = !editing && Object.hasOwn(window.SUGGESTED, fromSim) && window.SUGGESTED[fromSim][fromN];
  let redraw = () => {};   // the ready-made list says who has a module, so it follows a change above it
  if (!editing && !P.get('new')) { list(); return suggest(); }
  if (from) try { await names(); } catch { fail('The suggested module did not load. Reload the page.'); }
  return edit(editing, from && window.SCHOOL_CASES && window.CASEINDEX ? ready(fromSim, from) : null);

  // ---------- ready-made modules (suggest.js) ----------
  function names() { return Promise.all([window.CLS.script('/institution/cases.js'), window.CLS.script('/caseindex.js')]); }
  /** A line of suggest.js as a module that can be saved. */
  function ready(sim, [name, goal, list]) {
    const steps = list.split(' ').map(r => r === 'sim' ? { kind: 'sim', ref: sim, name: `Explore ${SIMS[sim][1]} in 3D`, mins: 10 }
      : /^q\d0$/.test(r) ? { kind: 'quiz', ref: sim, name: `Practice quiz: ${SIMS[sim][0]}`, set: 'practice', n: +r.slice(1), mins: +r.slice(1) }
        : r[0] === '@' ? { kind: 'case', ref: r.slice(1), name: window.SCHOOL_CASES[r.slice(1)].name, mins: 20 }
          : { kind: 'simcase', ref: sim + ':' + r, name: (window.CASEINDEX[sim].find(c => c[0] === r) || [r, r])[1].slice(0, 200), mins: 15 });
    return { name, category: SIMS[sim][0], goal, steps };
  }
  async function suggest() {
    try { await names(); } catch { return fail('The suggested modules did not load. Reload the page.'); }
    $('#suggest').hidden = false;
    let now = Object.keys(SIMS)[0], busy = false;
    const pick = $('#sugto'), to = () => ({ all: pick.value === 'all', classes: pick.value.startsWith('c:') ? [pick.value.slice(2)] : [], people: [] });
    pick.append(...[['all', 'Everyone in the organization'], ...B.classes.map(c => ['c:' + c.id, c.name]), ['', 'Nobody yet, only add it']].map(([v, t]) => el('option', { value: v }, t)));
    if (B.classes.length === 1) pick.value = 'c:' + B.classes[0].id;
    pick.addEventListener('change', () => { if (!busy) draw(); });
    const had = m => B.modules.find(x => x.name === m.name && x.category === m.category);
    // already in the organization and, when a class is chosen, already for that class
    const has = m => { const x = had(m), t = to(); return !!x && (x.to.all || (!t.all && t.classes.every(c => x.to.classes.includes(c)))); };
    $('#systems').append(...Object.entries(SIMS).map(([sim, [c]]) => el('button', { type: 'button', on: { click: () => { if (busy) return; now = sim; $('#added').hidden = true; draw(); } } }, c)));
    const said = t => { $('#added').textContent = t; $('#added').hidden = false; };
    async function add(list) {
      if (busy) return; busy = true; fail(''); draw();
      let n = 0; const goes = to(), end = goes.all || goes.classes.length ? ` assigned to ${whom(goes, B)}.` : ' added. Nobody sees ' + (list.length === 1 ? 'it' : 'them') + ' until you assign ' + (list.length === 1 ? 'it.' : 'them.');
      for (const m of list) {
        said(list.length > 1 ? `Adding ${n + 1} of ${list.length}` : 'Adding');
        const old = had(m);
        if (old) {   // it is here for someone else: give it to these too
          const more = { all: goes.all, classes: [...new Set([...old.to.classes, ...goes.classes])], people: old.to.people }, r = await call('POST', 'assign', { id: old.id, to: more });
          if (r.error) { fail(r.error); $('#err').scrollIntoView({ block: 'center' }); break; }
          old.to = more; n++; continue;
        }
        const r = await call('POST', 'modules', { org: B.org, ...m, opensOn: null, dueOn: null, to: goes });
        if (r.error) { fail(r.error); $('#err').scrollIntoView({ block: 'center' }); break; }
        B.modules.push({ ...m, id: r.id, steps: r.steps, opensOn: null, dueOn: null, to: goes }); n++;
      }
      busy = false; list0(); draw();
      if (n) said((n === 1 ? `${list[0].name} is` : `${n} modules are`) + end); else $('#added').hidden = true;
    }
    function draw() {
      const verb = pick.value ? 'Assign' : 'Add', all = window.SUGGESTED[now].map(l => ready(now, l)), left = all.filter(m => !has(m));
      [...$('#systems').children].forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(SIMS)[i] === now)));
      $('#sysname').textContent = `${SIMS[now][0]}: ${all.length} modules`;
      $('#addall').hidden = !left.length; $('#addall').disabled = busy; $('#addall').textContent = `${verb} ` + (left.length === all.length ? `all ${all.length}` : left.length === 1 ? 'the last one' : `the other ${left.length}`);
      $('#addall').onclick = () => add(left);
      $('#ready').replaceChildren(...all.map((m, i) => el('li', {},
        el('div', {}, el('b', {}, m.name), el('p', {}, m.goal),
          el('details', {}, el('summary', {}, `${m.steps.length} steps, about ${m.steps.reduce((t, s) => t + s.mins, 0)} min`), el('ol', {}, ...m.steps.map(s => el('li', {}, s.name, el('small', {}, ' ' + note(s))))))),
        has(m) ? el('span', { class: 'muted' }, 'Added, for ' + whom(had(m).to, B))
          : el('div', { class: 'row' }, had(m) ? el('span', { class: 'muted' }, 'Added, for ' + whom(had(m).to, B)) : null, el('button', { type: 'button', class: 'quiet small', disabled: busy, 'aria-label': `${verb} ${m.name}`, on: { click: () => add([m]) } }, verb),
            had(m) ? null : el('a', { class: 'quiet small', href: 'builder' + q({ new: 1, from: now + '.' + i }), 'aria-label': `Change ${m.name} first` }, 'Change first')))));
    }
    draw(); redraw = draw;
  }

  // ---------- all modules of the class ----------
  function list() {
    $('#all').hidden = false;
    $('#acts').append(el('a', { class: 'quiet', href: '#suggest' }, 'Ready-made modules'), el('a', { class: 'go', href: 'builder' + q({ new: 1 }) }, 'New module'));
    list0();
  }
  function list0() {
    $('#empty').hidden = B.modules.length > 0;
    const at = m => CATS.indexOf(m.category);
    $('#list').replaceChildren(...[...B.modules].sort((a, b) => at(a) - at(b)).map(m => el('li', {},
      el('div', {}, el('b', {}, m.name), el('small', {}, [m.category, m.steps.length === 1 ? '1 step' : m.steps.length + ' steps', m.opensOn && 'opens ' + day(m.opensOn), m.dueOn && 'due ' + day(m.dueOn)].filter(Boolean).join(', ')), el('small', { class: 'to' }, 'Assigned to ' + whom(m.to, B))),
      el('div', { class: 'row' }, assignButton(m, B, () => { list0(); redraw(); }), el('a', { class: 'quiet small', href: 'builder' + q({ id: m.id }) }, 'Edit'), el('a', { class: 'quiet small', href: 'results' + q({ module: m.id }) }, 'Results'),
        el('a', { class: 'quiet small', href: 'classes?preview=' + m.id }, 'Preview as a student'),
        twice('Remove', 'Tap again: erases its results', async b => { const r = await call('DELETE', 'modules', { id: m.id }); if (r.error) { fail(r.error); b.disabled = false; } else location.reload(); })))));
  }

  // ---------- one module ----------
  async function edit(m, start) {
    $('#h1').textContent = m ? 'Edit module' : 'New module'; document.title = (m ? 'Edit module' : 'New module') + ' · Anatomy+';
    $('#form').hidden = $('#adder').hidden = false; $('#cancel').href = 'builder' + q({});
    $('#category').append(...CATS.map(c => el('option', { value: c }, c)));
    let id = m ? m.id : null, steps = (m || start || { steps: [] }).steps.map(s => ({ ...s })), dirty = !!start;
    if (start) { $('#name').value = start.name; $('#category').value = start.category; $('#goal').value = start.goal; }
    if (m) { $('#name').value = m.name; $('#category').value = m.category; $('#goal').value = m.goal; $('#opens').value = m.opensOn || ''; $('#due').value = m.dueOn || ''; }
    const touch = () => { dirty = true; $('#said').hidden = true; };
    for (const f of ['#name', '#category', '#goal', '#opens', '#due']) $(f).addEventListener('input', touch);
    const box = assignBox(B, m ? m.to : { all: !B.classes.length, classes: [], people: [] }, touch); $('#assign').append(box.node);
    addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

    const QUIZ = { first: 'First quiz', last: 'Last quiz', practice: 'Practice quiz' };
    const quizName = s => s.set === 'practice' ? `Practice quiz: ${SIMS[s.ref][0]}` : QUIZ[s.set];
    const sq = (text, label, fn, off) => el('button', { type: 'button', class: 'sq', 'aria-label': label, disabled: off, on: { click: fn } }, text);
    function drawSteps() {
      $('#nosteps').hidden = steps.length > 0; $('#steps').hidden = !steps.length;
      $('#steps').replaceChildren(...steps.map((s, i) => {
        const mins = el('input', { type: 'number', min: '1', max: '600', inputmode: 'numeric', value: s.mins || null, 'aria-label': `Planned minutes for ${s.name}`, on: { input: () => { const v = parseInt(mins.value, 10); if (v >= 1 && v <= 600) s.mins = v; else delete s.mins; touch(); } } });
        const pick = (label, list, now, set) => { const x = el('select', { 'aria-label': `${label} for ${s.name}`, on: { change: () => { set(x.value); s.name = quizName(s); touch(); drawSteps(); } } }, ...list.map(([v, t]) => el('option', { value: v, selected: String(v) === String(now) }, t))); return x; };
        const move = d => { steps.splice(i + d, 0, steps.splice(i, 1)[0]); touch(); drawSteps(); $('#steps').children[i + d].querySelector(d < 0 ? '.sq' : '.sq:nth-of-type(2)').focus(); };
        return el('li', {}, el('span', { class: 'n', 'aria-hidden': 'true' }, String(i + 1)), el('div', { class: 'what' }, el('b', {}, s.name), el('small', {}, s.kind === 'quiz' ? `Quiz on ${SIMS[s.ref][1]}` : note({ ...s, mins: 0 }))),
          s.kind === 'quiz' ? pick('Kind of quiz', Object.entries(QUIZ), s.set, v => { s.set = v; }) : null,
          s.kind === 'quiz' ? pick('Number of questions', [[10, '10 questions'], [20, '20 questions'], [30, '30 questions']], s.n, v => { s.n = +v; }) : null,
          el('label', {}, mins, 'min'),
          el('div', { class: 'row' }, sq('↑', `Move ${s.name} up`, () => move(-1), i === 0), sq('↓', `Move ${s.name} down`, () => move(1), i === steps.length - 1), sq('✕', `Take ${s.name} out`, () => { steps.splice(i, 1); touch(); drawSteps(); drawFound(); })));
      }));
    }
    drawSteps();

    async function save() {
      fail(''); $('#save').disabled = true;
      const body = { id, org: B.org, name: $('#name').value, category: $('#category').value, goal: $('#goal').value, opensOn: $('#opens').value || null, dueOn: $('#due').value || null, steps, to: box.get() };
      const r = await call(id ? 'PATCH' : 'POST', 'modules', body);
      $('#save').disabled = false;
      if (r.error) { fail(r.error); $('#err').scrollIntoView({ block: 'center' }); return false; }
      id = r.id; steps = r.steps; dirty = false; history.replaceState(null, '', 'builder' + q({ id })); $('#h1').textContent = 'Edit module'; drawSteps();
      $('#said').className = 'ok'; const who = whom(body.to, B); $('#said').textContent = who === 'nobody yet' ? 'Saved. Nobody sees it until you assign it.' : `Saved. Assigned to ${who}` + ($('#opens').value && $('#opens').value > window.CLS.today() ? ', opens ' + day($('#opens').value) + '.' : '.'); $('#said').hidden = false;
      return true;
    }
    $('#form').addEventListener('submit', e => { e.preventDefault(); save(); });
    $('#preview').addEventListener('click', async () => { if (!$('#form').reportValidity()) return; if ((dirty || !id) && !await save()) return; location.href = 'classes?preview=' + id; });

    // ---------- what can be added ----------
    const KINDS = [['', 'Everything'], ['case', 'Cases with questions'], ['sim', 'Simulators'], ['quiz', 'Quizzes'], ['simcase', 'Guided lessons']];
    let kindNow = '', cat = [], many = 12;
    if (!start) try { await names(); } catch { fail('The list of cases did not load. Reload the page.'); }
    for (const [ref, c] of Object.entries(window.SCHOOL_CASES || {})) cat.push({ kind: 'case', ref, name: c.name, category: c.category, about: c.first ? 'Lesson on the healthy organ, with questions' : `Case with questions. Students are not told the diagnosis: ${c.diagnosis}` });
    for (const [ref, [c, what]] of Object.entries(SIMS)) cat.push({ kind: 'sim', ref, name: `Explore ${what} in 3D`, category: c, about: 'Simulator, free exploring' });
    for (const [ref, [c, what]] of Object.entries(SIMS)) cat.push({ kind: 'quiz', ref, name: `Quiz on ${what}`, category: c, about: 'First, last or practice quiz with 10, 20 or 30 questions' });
    for (const [sim, cases] of Object.entries(window.CASEINDEX || {})) if (SIMS[sim]) for (const [cid, name] of cases) cat.push({ kind: 'simcase', ref: sim + ':' + cid, name, category: SIMS[sim][0], about: 'Step by step lesson on this case, with 3D at every step and questions' });
    for (const c of cat) c.words = (c.name + ' ' + c.category + ' ' + c.about).toLowerCase();
    $('#incat').append(el('option', { value: '' }, 'Any category'), ...CATS.map(c => el('option', { value: c }, c)));
    $('#incat').value = (m || start || { category: '' }).category;
    $('#category').addEventListener('change', () => { if (!steps.length) { $('#incat').value = $('#category').value; drawFound(); } });
    $('#kinds').append(...KINDS.map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(k === kindNow), on: { click: e => { kindNow = k; many = 12; for (const b of $('#kinds').children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); drawFound(); } } }, t)));
    function addStep(c) {
      const s = { kind: c.kind, ref: c.ref, name: c.name.slice(0, 200) };
      if (c.kind === 'quiz') { s.set = !steps.some(x => x.set === 'first') ? 'first' : !steps.some(x => x.set === 'last') ? 'last' : 'practice'; s.n = 20; s.name = quizName(s); }
      steps.push(s); touch(); drawSteps(); drawFound();
    }
    function drawFound() {
      const words = $('#find').value.toLowerCase().split(/\s+/).filter(Boolean), inCat = $('#incat').value;
      const hits = cat.filter(c => (!kindNow || c.kind === kindNow) && (!inCat || c.category === inCat) && words.every(w => c.words.includes(w))), show = hits.slice(0, many);
      $('#shown').textContent = !hits.length ? 'Nothing matches. Try fewer words or another category.' : hits.length > show.length ? `Showing ${show.length} of ${hits.length}. Type a word to narrow it down.` : hits.length === 1 ? '1 match' : hits.length + ' matches';
      $('#found').replaceChildren(...show.map(c => { const n = c.kind === 'quiz' ? 0 : steps.filter(s => s.kind === c.kind && s.ref === c.ref).length;
        return el('li', {}, el('div', {}, el('b', {}, c.name), el('small', {}, `${c.category}. ${c.about}` + (n ? '. Already in this module' : ''))),
          el('button', { type: 'button', class: 'quiet small', 'aria-label': `Add ${c.name}`, on: { click: () => addStep(c) } }, 'Add')); }));
      $('#more').hidden = hits.length <= show.length;
    }
    for (const [at, ev] of [['#find', 'input'], ['#incat', 'change']]) $(at).addEventListener(ev, () => { many = 12; drawFound(); });
    $('#more').addEventListener('click', () => { many += 24; drawFound(); });
    drawFound();
  }
})();
