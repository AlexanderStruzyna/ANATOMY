// Plays one case from cases.js: the simulator runs in a frame, and this page pauses it for questions.
// It drives the simulator only through show.js, so the simulators need no school code of their own.
(() => {
  const $ = s => document.querySelector(s);
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) { if (k === 'on') for (const [e, f] of Object.entries(v)) n.addEventListener(e, f); else if (v !== undefined && v !== false) n.setAttribute(k, v === true ? '' : v); }
    n.append(...kids.filter(k => k !== null && k !== undefined)); return n;
  };
  const C = Object.hasOwn(window.SCHOOL_CASES, new URLSearchParams(location.search).get('case') || '') ? window.SCHOOL_CASES[new URLSearchParams(location.search).get('case')] : window.SCHOOL_CASES.tamponade;
  const frame = $('#frame'), card = $('#card'), report = $('#report');
  // the pathway: the healthy organ first, then the cases in the order they are written
  const ID = Object.keys(window.SCHOOL_CASES).find(k => window.SCHOOL_CASES[k] === C);
  const path = Object.entries(window.SCHOOL_CASES).filter(([, c]) => c.category === C.category).sort((a, b) => !!b[1].first - !!a[1].first), nextUp = path[path.findIndex(([k]) => k === ID) + 1];
  if (nextUp) C.again = [[`Next in the ${C.category.toLowerCase()} pathway: ${nextUp[1].name}`, 'case.html?case=' + nextUp[0]], ...C.again];
  const asks = C.steps.filter(s => s.kind === 'ask');
  let at = 0, draw = null, log = [];

  frame.addEventListener('load', () => {
    const w = frame.contentWindow, d = frame.contentDocument, t0 = Date.now(), poll = setInterval(() => {
      if (window.SchoolShow.ready(frame)) {
        clearInterval(poll); draw = window.SchoolShow.make(frame, C.home); draw.slow?.(slow); w.dispatchEvent(new w.Event('resize')); $('#wait').hidden = true; if (now) paint(now);
      } else if (Date.now() - t0 > 60000) { clearInterval(poll); $('#wait').textContent = 'The 3D model did not load. You can still answer the questions, or reload the page to try again.'; }
    }, 200);
  });

  // what is on screen: one picture, buttons to choose between several, or a few that play one after the other
  let now = null, reel = [], slow = C.slow !== false;   // slow motion starts on: a racing heart is hard to follow
  const slowBtn = el('button', {class: 'view slow', 'aria-pressed': String(slow), on: {click: () => { slow = !slow; slowBtn.setAttribute('aria-pressed', slow); draw?.slow?.(slow); Object.values(guests).forEach(g => g.draw?.slow?.(slow)); }}}, 'Slow motion');
  // Another body system: a picture that names a different simulator ({sim: 'lungs', home: 'normal', ...}) opens it in its own frame,
  // the first time it is asked for. It covers the 3D model only, so the patient's own monitor stays in view below it.
  const KIND = C.sim.split('/').at(-2), guests = {};
  function guest(o) {
    let g = guests[o.sim]; if (g) return g;
    const f = el('iframe', {class: 'guest', title: '3D model of another body system', src: `../${o.sim}/?case=${encodeURIComponent(o.home)}`});
    g = guests[o.sim] = {f, draw: null, want: null}; $('#screen').append(f);
    f.addEventListener('load', () => { const t0 = Date.now(), poll = setInterval(() => {
      if (window.SchoolShow.ready(f)) { clearInterval(poll); f.contentDocument.body.classList.add('guest'); g.draw = window.SchoolShow.make(f, o.home); g.draw.slow?.(slow); f.classList.add('ready'); if (g.want) g.draw(g.want); }
      else if (Date.now() - t0 > 60000) clearInterval(poll);
    }, 200); });
    return g;
  }
  let capT = 0;
  function paint(o) {
    const g = o.sim && o.sim !== KIND ? guest(o) : null;
    for (const x of Object.values(guests)) x.f.classList.toggle('on', x === g);
    if (g) { g.want = o; g.draw?.(o); } else if (frame.contentWindow.__sim) draw(o);
    clearTimeout(capT); $('#cap').hidden = true; if (o.cut && !g) capT = setTimeout(() => { const d = frame.contentDocument, t = d.querySelector('#cutt')?.textContent, x = d.querySelector('#cutx')?.textContent.split('Physiology:')[0]; if (t) { $('#cap').replaceChildren(el('b', {}, t), x ? ' ' + x : ''); $('#cap').hidden = false; } }, 900);   // the report page closes the simulator
  }
  // a new picture fades in, so the model is never seen jumping from one view to the next
  let fading = 0;
  const put = o => { const same = now === o; now = o; if (!draw) return; if (same) return paint(o); clearTimeout(fading); $('#screen').classList.add('fade');
    fading = setTimeout(() => { paint(now); setTimeout(() => $('#screen').classList.remove('fade'), 260); }, 240); };
  function show(s) {
    if (!s) return;
    reel.forEach(clearTimeout); reel = [];
    // a procedure is shown one step at a time, slowly, with the simulator's own words for each step; the buttons go back to any step
    if (s.proc) { const steps = Array.from({length: s.n}, (_, i) => [`Step ${i + 1}`, {cut: s.proc, step: i}]); s = {play: [...steps.map(x => [x[1], 6000]), [s.then[0][1], 0]], then: [...steps, ...s.then]}; }
    const list = Array.isArray(s) ? s : s.then || [], views = $('#views');
    const btns = list.map(([name, o]) => el('button', {class: 'view', 'aria-pressed': 'false', on: {click: () => { reel.forEach(clearTimeout); put(o); mark(o); }}}, name));
    const mark = o => btns.forEach((b, i) => b.setAttribute('aria-pressed', list[i][1] === o));
    views.replaceChildren(...btns, ...(C.slow === false ? [] : [slowBtn]));
    if (!s.play) { const o = list.length ? list[0][1] : s; put(o); return mark(o); }
    let t = 0; for (const [o, ms] of s.play) { if (t) reel.push(setTimeout(() => { put(o); mark(o); }, t)); else { put(o); mark(o); } t += ms * 1.5; }
  }

  // time on this step; it stops while the page is hidden or after 2 minutes without a touch or a key
  let spent = 0, last = Date.now();
  const IDLE = 120000;
  setInterval(() => { if (!document.hidden && Date.now() - last < IDLE) spent++; }, 1000);
  const active = () => { last = Date.now(); };
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) { addEventListener(e, active, {passive: true}); frame.addEventListener('load', () => frame.contentWindow.addEventListener(e, active, {passive: true})); }
  const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  function page(...kids) { card.replaceChildren(...kids.filter(Boolean)); card.focus({preventScroll: true}); $('#side').scrollTop = 0; }
  const next = () => { log[at] = Object.assign(log[at] || {}, {time: (log[at]?.time || 0) + spent}); spent = 0; at++; render(); };
  const paras = t => (t || []).map(x => el('p', {}, x));

  function render() {
    const s = C.steps[at], bar = $('#bar');
    bar.setAttribute('aria-valuemax', C.steps.length); bar.setAttribute('aria-valuenow', at); bar.firstElementChild.style.width = 100 * at / C.steps.length + '%';
    stagebar();
    if (!s) return finish();
    show(s.show);
    ({lesson, read, look, ask})[s.kind](s);
  }
  // the stages across the top: where you are, and a way back to any stage you have already reached
  const stages = C.steps.map((s, i) => s.stage ? [s.stage, i] : null).filter(Boolean).concat([['Report', C.steps.length]]);
  let far = 0;
  function stagebar() {
    far = Math.max(far, at); const cur = stages.findLast(([, i]) => i <= at);
    $('#stages').replaceChildren(...stages.map(([name, i], k) => { const open = i <= far && at < C.steps.length && i < C.steps.length;
      return el('li', {}, el('button', {'aria-current': stages[k] === cur ? 'step' : undefined, class: i < (stages[k + 1]?.[1] ?? 1e9) && (stages[k + 1]?.[1] ?? 1e9) <= far ? 'past' : '', disabled: !open || stages[k] === cur,
        on: {click: () => { log[at] = Object.assign(log[at] || {}, {time: (log[at]?.time || 0) + spent}); spent = 0; at = i; render(); }}}, el('span', {'aria-hidden': 'true'}, String(k + 1)), name)); }));
    $('#stages').querySelector('[aria-current]')?.scrollIntoView({block: 'nearest', inline: 'center'});
  }
  const lessons = C.steps.filter(s => s.kind === 'lesson');
  function lesson(s) {
    const n = lessons.indexOf(s);
    log[at] = log[at] || {};
    page(el('p', {class: 'count'}, `Lesson ${n + 1} of ${lessons.length}`), el('h1', {}, s.title), ...paras(s.text),
      s.table ? el('table', {class: 'cmp'}, el('thead', {}, el('tr', {}, ...s.table.head.map(h => el('th', {scope: 'col'}, h)))), el('tbody', {}, ...s.table.rows.map(r => el('tr', {}, ...r.map((c, i) => el(i ? 'td' : 'th', i ? {} : {scope: 'row'}, c)))))) : null,
      s.clues ? el('section', {class: 'clues'}, el('h2', {}, 'At the bedside'), el('ul', {}, ...s.clues.map(c => el('li', {}, c)))) : null,
      el('div', {class: 'ends'}, el('button', {class: 'go', on: {click: next}}, 'Next'),
        n ? el('button', {class: 'quiet', on: {click: () => { log[at].time = (log[at].time || 0) + spent; spent = 0; at--; render(); }}}, 'Back') : null,
        C.steps.some(x => x.kind === 'read') ? el('button', {class: 'link', on: {click: () => { log[at].time = (log[at].time || 0) + spent; spent = 0; at = C.steps.findIndex(x => x.kind === 'read'); render(); }}}, 'Skip to the patient') : null));
  }
  function read(s) {
    page(el('h1', {}, s.title), ...paras(s.text), el('dl', {class: 'facts'}, ...s.facts.map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v)))),
      el('button', {class: 'go', on: {click: next}}, s.go));
  }
  function look(s) {
    const rec = log[at] = Object.assign(log[at] || {}, {seen: log[at]?.seen || []}), groups = [...new Set(s.items.map(x => x.in))];
    const row = x => {
      const box = el('div', {class: 'found', hidden: true}, el('p', {}, x.t),
        x.pic ? el('figure', {}, el('img', {src: x.pic.src, alt: x.pic.alt}), el('figcaption', {}, el('a', {href: x.pic.href, target: '_blank', rel: 'noopener'}, x.pic.by))) : null);
      const b = el('button', {class: 'item', 'aria-expanded': 'false', on: {click: () => {
        box.hidden = !box.hidden; b.setAttribute('aria-expanded', !box.hidden); if (!rec.seen.includes(x.n)) rec.seen.push(x.n); b.classList.add('seen'); card.querySelector('.foot .count').textContent = `${rec.seen.length} of ${s.items.length} checked`;
        if (!box.hidden) show(x.show || s.show || C.steps.find(k => k.kind === 'read').show);
      }}}, x.n);
      return el('div', {}, b, box);
    };
    page(el('h1', {}, s.title), ...paras(s.text), ...groups.map(g => el('section', {class: 'items'}, el('h2', {}, g), ...s.items.filter(x => x.in === g).map(row))), el('div', {class: 'foot'}, el('button', {class: 'go', on: {click: next}}, s.go), el('span', {class: 'count', role: 'status'}, '')));
  }
  function ask(s) {
    const n = asks.indexOf(s) + 1, rec = log[at] = Object.assign(log[at] || {}, {picks: log[at]?.picks || []}), redo = rec.picks.length > 0, said = el('div', {class: 'said', role: 'status'});
    const btns = s.options.map(([text], i) => el('button', {class: 'opt', on: {click: () => pick(i)}}, el('b', {}, 'ABCD'[i]), el('span', {}, text)));
    function pick(i) {
      const [, why, does] = s.options[i], right = i === s.answer;
      if (!redo) rec.picks.push(i); btns.forEach(b => { b.disabled = true; }); btns[i].classList.add(right ? 'right' : 'wrong');
      show(right ? s.after || does : does);
      said.replaceChildren(el('h2', {class: right ? 'ok' : 'no'}, right ? 'Yes' : 'Not this one'), el('p', {}, why),
        el('button', {class: 'go', on: {click: right ? next : again}}, right ? (n === asks.length ? 'See my report' : 'Continue') : s.act ? 'Undo it and choose again' : 'Choose again'));
      said.lastElementChild.focus({preventScroll: true}); said.scrollIntoView({block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
    }
    function again() {
      show(s.show); btns.forEach((b, i) => { b.disabled = b.classList.contains('wrong'); }); said.replaceChildren(); btns.find(b => !b.disabled).focus();
    }
    page(el('p', {class: 'count'}, `Question ${n} of ${asks.length}`), el('h1', {}, s.q), el('div', {class: 'opts'}, ...btns), said);
  }

  function finish() {
    reel.forEach(clearTimeout); $('#frame').src = 'about:blank';
    const rows = C.steps.map((s, i) => ({s, r: log[i] || {}})), qs = rows.filter(x => x.r.picks?.length);   // a question can be skipped with the lessons
    const first = qs.filter(x => x.r.picks[0] === x.s.answer).length, total = rows.reduce((a, x) => a + (x.r.time || 0), 0);
    const T = window.ANATOMY_STEP, sent = el('p', {class: 'small', role: 'status'}, !T ? 'This sample does not save or send anything. In a real class, only your instructor would see your results.' : T.preview ? 'Preview: nothing was saved.' : 'Saving your results…');
    const line = (x, i) => { const ok = x.r.picks[0] === x.s.answer;
      return el('li', {class: ok ? 'ok' : 'no'}, el('h3', {}, `${i + 1}. ${x.s.q}`),
        el('p', {class: 'mark'}, ok ? 'Right the first time' : `Right on try ${x.r.picks.length}`, ` · ${clock(x.r.time || 0)}`),
        ok ? null : el('p', {}, el('b', {}, 'You first chose: '), x.s.options[x.r.picks[0]][0] + '. ' + x.s.options[x.r.picks[0]][1]),
        el('p', {}, el('b', {}, 'Best answer: '), x.s.options[x.s.answer][0] + '. ' + x.s.options[x.s.answer][1])); };
    const topics = el('table', {}, el('thead', {}, el('tr', {}, ...['Skill', 'First answer', 'Tries', 'Time'].map(t => el('th', {scope: 'col'}, t)))),
      el('tbody', {}, ...qs.map(x => el('tr', {}, el('th', {scope: 'row'}, x.s.topic), el('td', {}, x.r.picks[0] === x.s.answer ? 'Right' : 'Missed'), el('td', {}, String(x.r.picks.length)), el('td', {}, clock(x.r.time || 0))))));
    const checked = ({s, r}) => { const miss = s.items.filter(x => x.key && !r.seen?.includes(x.n)).map(x => x.n);
      return el('p', {}, el('b', {}, s.done + ': '), (r.seen?.join(', ') || 'nothing') + '.', miss.length ? ` Worth adding: ${miss.join(', ')}.` : ''); };
    report.replaceChildren(el('div', {class: 'in'},
      el('p', {class: 'count'}, `${C.category} pathway · ${C.module}`), el('h1', {}, C.diagnosis),
      el('p', {class: 'score'}, el('b', {}, `${first} of ${qs.length}`), ` right the first time, in ${clock(total)}`),
      el('div', {class: 'two'},
        el('section', {}, el('h2', {}, 'Your answers'), el('ol', {}, ...qs.map(line))),
        el('section', {class: 'teach'}, el('h2', {}, T ? 'What your instructor sees' : 'What your instructor would see'), topics,
          el('p', {}, el('b', {}, 'Time on the lessons: '), clock(rows.filter(x => x.s.kind === 'lesson').reduce((a, x) => a + (x.r.time || 0), 0))),
          ...rows.filter(x => x.s.kind === 'look').map(checked),
          sent)),
      el('section', {class: 'again'}, el('h2', {}, 'Go over it again in 3D'), el('ul', {}, ...C.again.map(([n, h]) => el('li', {}, el('a', {href: h}, n))))),
      el('div', {class: 'ends'}, T ? el('a', {class: 'go', href: T.back}, 'Back to modules') : null, el('button', {class: T ? 'go quiet' : 'go', on: {click: () => location.reload()}}, 'Play it again'))));
    // opened as a step of a class module (welcome/track.js): the first answers and times go to the instructor, once
    if (T && !T.preview) T.done({score: first, total: qs.length, detail: {q: qs.map(x => [asks.indexOf(x.s), x.r.picks[0], x.r.picks.length, x.r.time || 0]), lessons: rows.filter(x => x.s.kind === 'lesson').reduce((a, x) => a + (x.r.time || 0), 0)}})
      .then(ok => { sent.textContent = ok ? 'Saved. Your instructor sees the first time you finish this case; playing it again is practice.' : 'Your results could not be saved. Check your internet and play the case again.'; });
    $('#sim').hidden = $('#side').hidden = true; report.hidden = false; document.body.classList.add('done'); report.focus({preventScroll: true}); scrollTo(0, 0);
  }

  $('#where').textContent = `${C.category}: ${C.name}`;
  frame.src = C.sim;
  render();
})();
