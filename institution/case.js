// Plays one case from cases.js: the simulator runs in a frame, and this page pauses it for questions.
// It drives the simulator only through show.js, so the simulators need no school code of their own.
// Opened as ?guide=<simulator>:<case> it plays any case of any simulator as a guided lesson: drive.js reads the case, guide.js writes the lesson.
(async () => {
  const $ = s => document.querySelector(s);
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) { if (k === 'on') for (const [e, f] of Object.entries(v)) n.addEventListener(e, f); else if (v !== undefined && v !== false) n.setAttribute(k, v === true ? '' : v); }
    n.append(...kids.filter(k => k !== null && k !== undefined)); return n;
  };
  const ASKED = new URLSearchParams(location.search), frame = $('#frame'), card = $('#card'), report = $('#report');
  const stands = Object.keys(window.SCHOOL_CASES).find(k => window.SCHOOL_CASES[k].stands && window.SCHOOL_CASES[k].stands === ASKED.get('guide')), LESSON = stands || ASKED.get('case') || '';   // a case can have a lesson written by hand in place of the one made from the simulator
  const own = Object.hasOwn(window.SCHOOL_CASES, LESSON) ? window.SCHOOL_CASES[LESSON] : null, book = !own && window.CASE_LESSONS, page0 = book && Object.hasOwn(book, ASKED.get('guide') || '') ? book[ASKED.get('guide')] : null;
  const SKILL = own?.skill ? own : page0 ? { ...page0, skill: true, written: true, on: ASKED.get('guide'), name: 'Guided lesson' } : null;   // a skill lesson: written pages on one case of a simulator (skills.js), or a case with pages of its own (lessons/<simulator>/<case>.json)
  const GUIDE = /^([a-z-]+):([\w.-]+)$/.exec(SKILL ? SKILL.on : ASKED.get('guide') || '');
  if (GUIDE) await Promise.all(['scenes.js?v=1241', 'know.js?v=1241', 'live.js?v=1090', 'eye.js?v=1112', 'drive.js?v=1170', 'guide.js?v=1191', ...(SKILL ? ['hands.js?v=1191', 'bench.js?v=17'] : [])].map(src => new Promise((onload, onerror) => document.head.append(Object.assign(document.createElement('script'), {src, onload, onerror}))))).catch(() => {});
  const guided = GUIDE && window.GuideCase && window.GUIDE_SCENES && Object.hasOwn(window.GuideDrive?.HOW || {}, GUIDE[1]);
  let G = null, D = null;   // the simulator behind a guided lesson, and the pages of a skill lesson
  if (guided) {
    document.body.classList.add('guided'); $('#where').textContent = SKILL?.category || window.GuideCase.NAMES[GUIDE[1]]; if (!window.ANATOMY_STEP) $('header .sample').textContent = 'Practice: nothing is saved';
    card.replaceChildren(el('p', {class: 'count'}, SKILL ? SKILL.name : 'Guided lesson'), el('h1', {}, 'Getting your lesson ready'), el('p', {}, 'The 3D model is loading. The first time can take up to half a minute.'));
    frame.src = window.GuideDrive.src(GUIDE[1], GUIDE[2]);
    const folk = window.GUIDE_KNOW?.pat?.[GUIDE[1]]; let who = null;   // who the patient is (tools/institution/patients); the lesson also works without it
    try { [G, D, who] = await Promise.all([window.GuideDrive.make(frame, GUIDE[1], GUIDE[2]), SKILL && fetch(SKILL.written ? `lessons/${SKILL.on.replace(':', '/')}.json?v=${SKILL.v}` : `skills/${LESSON}.json?v=${SKILL.v}`).then(r => { if (!r.ok) throw Error('no lesson'); return r.json(); }).catch(e => { if (SKILL.written) return null; throw e; }), folk && fetch(`patients/${GUIDE[1]}.json?v=${folk}`).then(r => r.ok ? r.json() : null).catch(() => null)]); const f = i => { const [name, why, q, o] = who._[i]; return {name, why, q, o}; }; if (who?.[GUIDE[2]]) { G.pt = who[GUIDE[2]]; G.finds = (G.pt?.[5] || []).map(([i, said]) => ({...f(i), said})); if (G.pt?.[6] != null) G.sum = f(G.pt[6]); const sex = / (woman|girl|man|boy)\b/.exec(G.pt?.[0] || ''); if (sex) G.sex(/woman|girl/.test(sex[1])); } } catch (e) {
      console.error(e); $('#wait').textContent = ''; card.replaceChildren(el('h1', {}, 'This lesson did not open'), el('p', {}, 'The 3D model did not load. Check your internet, then try again.'), el('button', {class: 'go', on: {click: () => location.reload()}}, 'Try again')); return;
    }
  }
  const C = D ? window.GuideCase.skill(G, { ...D, ...SKILL }) : G ? window.GuideCase.build(G) : window.SCHOOL_CASES[Object.hasOwn(window.SCHOOL_CASES, ASKED.get('case') || '') ? ASKED.get('case') : 'tamponade'];
  // the pathway: the healthy organ first, then the cases in the order they are written
  const ID = G ? null : Object.keys(window.SCHOOL_CASES).find(k => window.SCHOOL_CASES[k] === C);
  const path = Object.entries(window.SCHOOL_CASES).filter(([, c]) => !c.skill && c.category === C.category).sort((a, b) => !!b[1].first - !!a[1].first), nextUp = !G && path[path.findIndex(([k]) => k === ID) + 1];
  if (nextUp) C.again = [[`Next in the ${C.category.toLowerCase()} pathway: ${nextUp[1].name}`, 'case.html?case=' + nextUp[0]], ...C.again];
  const asks = C.steps.filter(s => ['ask', 'match', 'order', 'do'].includes(s.kind));
  let at = 0, draw = null, log = [];

  if (G) { draw = o => G.show(o.g, o.m, at); $('#wait').hidden = true; } else frame.addEventListener('load', () => {
    const w = frame.contentWindow, d = frame.contentDocument, t0 = Date.now(), poll = setInterval(() => {
      if (window.SchoolShow.ready(frame)) {
        clearInterval(poll); draw = window.SchoolShow.make(frame, C.home); draw.slow?.(slow); w.dispatchEvent(new w.Event('resize')); $('#wait').hidden = true; if (now) paint(now);
      } else if (Date.now() - t0 > 60000) { clearInterval(poll); $('#wait').textContent = 'The 3D model did not load. You can still answer the questions, or reload the page to try again.'; }
    }, 200);
  });

  // what is on screen: one picture, buttons to choose between several, or a few that play one after the other
  // a guided case has its own switch: it follows the simulator, which opens a racing heart in slow motion by itself
  const slower = () => { const b = el('button', {class: 'view slow gslow', title: 'Slow motion: the heart and its strip run slower than in real life', on: {click: () => { G.slow.set(!G.slow.on()); look(); }}}, 'Slow motion'), look = () => b.setAttribute('aria-pressed', String(G.slow.on())); look(); const t = setInterval(() => b.isConnected ? look() : clearInterval(t), 700); return b; };
  let now = null, reel = [], slow = C.slow !== false;   // slow motion starts on: a racing heart is hard to follow
  const slowBtn = el('button', {class: 'view slow', 'aria-pressed': String(slow), on: {click: () => { slow = !slow; slowBtn.setAttribute('aria-pressed', slow); draw?.slow?.(slow); Object.values(guests).forEach(g => g.draw?.slow?.(slow)); }}}, 'Slow motion');
  // Another body system: a picture that names a different simulator ({sim: 'lungs', home: 'normal', ...}) opens it in its own frame,
  // the first time it is asked for. It covers the 3D model only, so the patient's own monitor stays in view below it.
  const KIND = G ? '' : C.sim.split('/').at(-2), guests = {};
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
  let capT = 0, close = null;
  // The close-ups and the insertion cutaways of a guided lesson have a frame of their own (stage.html), over the simulator.
  function closeup(o) {
    if (!close) {
      const f = el('iframe', {class: 'guest full', title: 'Animated close-up', src: 'stage.html?v=28'}); $('#screen').append(f);
      close = {f, up: new Promise(ok => f.addEventListener('load', () => { const poll = setInterval(() => { if (f.contentWindow?.GStage) { clearInterval(poll); f.classList.add('ready'); ok(f.contentWindow.GStage); } }, 80); }))};
      f.addEventListener('load', () => { for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) f.contentWindow.addEventListener(e, active, {passive: true}); });
    }
    close.f.classList.add('on'); close.up.then(S => { if (now !== o) return; const shown = S.show(o.s, o.step, !!o.tx, window.GUIDE_SCENES.cells.find(c => c.ref === o.s)?.f);
      if (S.words) Promise.resolve(shown).then(() => { if (now === o) words(o, () => ({ rows: S.words()?.rows })); }, () => {});   // only when the new close-up is open: until then the frame still holds the values of the picture before
    });
  }
  // What a drawn picture says (its title and its values) stands under it as real text, so that the drawing can be as large as the frame. The simulator knows the words once it has drawn the picture.
  function words(o, get, three = '', n = 0) {
    clearTimeout(capT); capT = setTimeout(() => {
      if (now !== o) return; const w = get(), rows = (w?.rows || []).map(r => Array.isArray(r) ? r[0] : r?.t ?? r).filter(Boolean); if (!w?.title && !rows.length) { if (n < 12) words(o, get, three, n + 1); return; }
      const said = el('div', {class: 'said'}, w.title ? el('b', {}, w.title) : null, rows.length ? el('ul', {}, ...rows.map(r => el('li', {}, String(r)))) : null);
      $('#cap').replaceChildren(...(three ? [el('div', {}, three)] : []), said); $('#cap').className = three ? 'words two' : 'words'; $('#cap').hidden = false;
      live(o, get, rows);
    }, 220);
  }
  // The values belong to a moving picture, so they are read again while it is on the screen.
  function live(o, get, was) {
    clearTimeout(capT); capT = setTimeout(() => {
      if (now !== o) return; const rows = (get()?.rows || []).map(r => Array.isArray(r) ? r[0] : r?.t ?? r).filter(Boolean).map(String), ul = $('#cap').querySelector('.said ul');
      if (rows.length && rows.join() !== was.join()) { if (!ul) return words(o, get); ul.replaceChildren(...rows.map(r => el('li', {}, r))); }
      else if (!rows.length && was.length && ul) { ul.remove(); if (!$('#cap').textContent.trim()) $('#cap').hidden = true; }   // the picture now on the screen has no values: none of an earlier picture may stay
      live(o, get, rows);
    }, 450);
  }
  // A picture of a guided lesson can come from another simulator (a line shown on the whole body) or from another case: it opens there, without a case unless one is named.
  const rooms = {}, small = matchMedia('(max-width:860px)').matches;
  function room(o) {
    const key = o.sim + ':' + (o.home || ''), r = rooms[key] ||= (() => {
      const f = el('iframe', {class: 'guest full', title: '3D model of the body', src: o.home ? window.GuideDrive.src(o.sim, o.home) : `../${o.sim}/`}); $('#screen').append(f);
      return {f, up: window.GuideDrive.make(f, o.sim, o.home).then(D => { f.classList.add('ready'); for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) f.contentWindow.addEventListener(e, active, {passive: true}); return D; })};
    })();
    r.f.classList.add('on'); if (!r.f.classList.contains('ready')) { $('#wait').textContent = 'Opening the 3D body.'; $('#wait').hidden = false; }
    r.up.then(D => { if (now !== o) return; $('#wait').hidden = true; return o.x ? D.live(o) : D.show(o.g, o.m, at); }).catch(e => { console.error(e); if (now === o) $('#wait').textContent = 'This 3D view did not open. Choose another picture above, or go on.'; });
  }
  function paint(o) {
    if (G) {
      const far = o.sim && (o.sim !== GUIDE[1] || !o.x && o.home && o.home !== GUIDE[2]) ? o.sim + ':' + (o.home || '') : '';   // another case of the same simulator needs a frame of its own as well
      for (const [k, r] of Object.entries(rooms)) if (k !== far) { r.f.classList.remove('on'); if (small) { r.f.remove(); delete rooms[k]; } }   // a phone has room for one more simulator, not for two
      clearTimeout(capT); $('#cap').hidden = true; $('#cap').className = ''; $('#wait').hidden = true; if (o.s) return closeup(o);
      frame.contentDocument?.documentElement.classList.toggle('g-ask', C.steps[at]?.kind !== 'step');   // under a question the model keeps its captions to itself
      close?.f.classList.remove('on'); if (far) return room(o); if (o.x) return G.live(o); draw(o); const t = o.m === 'pic' ? '' : G.say(); if (t) { $('#cap').textContent = t; $('#cap').hidden = false; } if (o.m !== '3d') words(o, G.words, t); return;
    }
    const g = o.sim && o.sim !== KIND ? guest(o) : null;
    for (const x of Object.values(guests)) x.f.classList.toggle('on', x === g);
    if (g) { g.want = o; g.draw?.(o); } else if (frame.contentWindow.__sim) draw(o);
    clearTimeout(capT); $('#cap').hidden = true; if (o.cut && !g) capT = setTimeout(() => { const d = frame.contentDocument, t = d.querySelector('#cutt')?.textContent, x = d.querySelector('#cutx')?.textContent.split('Physiology:')[0]; if (t) { $('#cap').replaceChildren(el('b', {}, t), x ? ' ' + x : ''); $('#cap').hidden = false; } }, 900);   // the report page closes the simulator
  }
  // a new picture fades in, so the model is never seen jumping from one view to the next
  let fading = 0;
  // from one 3D view of the patient to the next: the last picture stays and melts into the new one, without a dark moment between them
  const plain = o => o && o.m === '3d' && !o.s && !o.x && !o.sim;
  async function swap(o) {
    const c = await G.snap(); if (now !== o) return; $('#screen .still')?.remove(); if (c) { c.className = 'still'; $('#screen').append(c); }
    paint(o); await G.drawn(); if (c) { c.classList.add('melt'); setTimeout(() => c.remove(), 480); }
  }
  const put = o => { const same = now === o, was = now; now = o; if (!draw) return; if (same) return paint(o); if (G?.snap && plain(o) && plain(was) && !$('#screen').classList.contains('fade')) return swap(o); $('#screen .still')?.remove(); clearTimeout(fading); $('#screen').classList.add('fade');
    fading = setTimeout(() => { if (!now) return; paint(now); setTimeout(() => $('#screen').classList.remove('fade'), 260); }, 240); };
  let pick = null;   // opens a picture of this page by its molecule
  // "What you see in the picture" explains the picture that is on the screen: it changes with the buttons above the picture, and it leads to the next one of this page
  function seen() {
    const box = card.querySelector('.note.mol'), L = C.steps[at]?.mol, i = now?.x === 'mol' && L ? L.findIndex(m => m[0] === now.n) : -1; if (!box || +box.dataset.n !== at) return;
    box.hidden = i < 0; if (i >= 0) box.replaceChildren(el('h2', {}, 'What you see in the picture'), rich(L[i][2], 'p'), ...(L[i + 1] ? [el('button', {class: 'link', on: {click: () => pick?.(L[i + 1][0])}}, `Next picture: ${L[i + 1][1]}`)] : []));
  }
  function show(s) {
    if (!s) return;
    reel.forEach(clearTimeout); reel = [];
    // a procedure is shown one step at a time, slowly, with the simulator's own words for each step; the buttons go back to any step
    if (s.proc) { const steps = Array.from({length: s.n}, (_, i) => [`Step ${i + 1}`, {cut: s.proc, step: i}]); s = {play: [...steps.map(x => [x[1], 6000]), [s.then[0][1], 0]], then: [...steps, ...s.then]}; }
    const list = Array.isArray(s) ? s : s.then || [], views = $('#views');
    const btns = list.map(([name, o]) => el('button', {class: 'view', 'aria-pressed': 'false', on: {click: () => { reel.forEach(clearTimeout); put(o); mark(o); }}}, name));
    const mark = o => { btns.forEach((b, i) => b.setAttribute('aria-pressed', list[i][1] === o)); seen(); };
    pick = ref => btns[list.findIndex(([, o]) => o.x === 'mol' && o.n === ref)]?.click();
    views.replaceChildren(...btns, ...(G ? [el('button', {class: `view slow redo${list.length > 3 ? ' tight' : ''}`, 'aria-label': 'Play again', title: 'Play again', on: {click: () => { if (now?.s) { close?.up.then(S => { S.close(); paint(now); }); } else if (now?.x || now?.sim) paint(now); else G.replay(); }}}, 'Play again'), ...(G.slow ? [slower()] : [])] : C.slow === false ? [] : [slowBtn]));
    if (!s.play) { const o = list.length ? list[0][1] : s; put(o); return mark(o); }
    let t = 0; for (const [o, ms] of s.play) { if (t) reel.push(setTimeout(() => { put(o); mark(o); }, t)); else { put(o); mark(o); } t += ms * 1.5; }
  }

  // time on this step; it stops while the page is hidden or after 2 minutes without a touch or a key
  let spent = 0, last = Date.now();
  const IDLE = 120000;
  setInterval(() => { if (!document.hidden && Date.now() - last < IDLE) spent++; }, 1000);
  const active = () => { last = Date.now(); };
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) { addEventListener(e, active, {passive: true}); if (G) frame.contentWindow.addEventListener(e, active, {passive: true}); else frame.addEventListener('load', () => frame.contentWindow.addEventListener(e, active, {passive: true})); }
  const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  // Back and Next stand at the lower edge of the panel, always in sight (case.css). Next also says what comes; under a question it does not, since the next page may hold the answer.
  const ahead = () => { const n = C.steps[at + 1]; return !n ? 'What you got right, and what to look at again' : n.kind === 'do' ? 'Hands on' : n.kind === 'step' ? rich((n.nums || n.errs) && n.tag && !n.html ? n.tag + ': the numbers and the mistakes' : n.title).textContent : n.kind === 'lesson' ? n.title : n.q ? 'A question for you' : n.title || ''; };
  const NEXT = (cls, tell) => el('button', {class: cls + ' next', on: {click: next}}, el('b', {}, C.steps[at + 1] ? 'Next' : 'See my report'), tell ? el('small', {}, ahead()) : null);
  const BACK = () => at ? el('button', {class: 'quiet back', on: {click: () => go(at - 1)}}, 'Back') : null;
  const see = n => n.scrollIntoView({block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
  addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !['ArrowRight', 'ArrowLeft'].includes(e.key) || /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName) || document.body.classList.contains('done')) return; const b = card.querySelector(e.key === 'ArrowRight' ? '.ends .next' : '.ends .back'); if (b) { e.preventDefault(); b.click(); } });
  // a table whose longest words do not fit side by side (on a phone) is shown row by row, each value with its column name
  const fit = () => { if (!document.body.classList.contains('guided')) return; for (const t of card.querySelectorAll('.cmp')) { t.classList.remove('stack'); if (t.getBoundingClientRect().right > card.getBoundingClientRect().right - parseFloat(getComputedStyle(card).paddingRight) + 1) t.classList.add('stack'); } };
  addEventListener('resize', fit); document.fonts?.ready.then(fit);
  function page(...kids) { kids = kids.filter(Boolean); const S = C.steps[at], who = /^.{0,70}\b(?:[Aa]n?|[Aa]nother) \d+-(?:year|month|week|day)-old\b|^(An?|Another|Two|Three|Four|Five) .{0,70}\b(man|woman|men|women|patients?|boy|girl|child|baby|infant|newborn|person|people|adult|teenager)\b/.test(S?.q || '') ? '' : S?.who ?? C.who; if (who && at < C.steps.length && !C.steps[at].pt) kids.splice(kids[0].className === 'count' ? 1 : 0, 0, el('p', {class: 'pline'}, el('b', {}, 'Your patient: '), who)); card.replaceChildren(...kids); fit(); card.focus({preventScroll: true}); $('#side').scrollTop = 0; }
  const go = to => { log[at] = Object.assign(log[at] || {}, {time: (log[at]?.time || 0) + spent}); spent = 0; at = to; render(); }, next = () => go(at + 1);
  // a guided lesson is long, so this browser remembers where it was left; nothing of it is sent anywhere
  const KEEP = G && `lesson:${SKILL?.written ? SKILL.on + '@' + SKILL.v : SKILL ? 'skill:' + LESSON : GUIDE[1] + ':' + GUIDE[2]}:${ASKED.get('work') || ''}:${C.steps.length}`;
  const keep = done => { const T = window.ANATOMY_STEP; if (T?.at) { T.at(done ? C.steps.length : Math.max(far, at), C.steps.length); if (done && T.preview) T.done(); } if (KEEP) try { if (done) localStorage.removeItem(KEEP); else localStorage.setItem(KEEP, JSON.stringify({at, far, log})); } catch { /* private window */ } };
  const paras = t => (t || []).map(x => el('p', {}, x));

  let bench = 0;   // the clock of a hands-on page
  function render() {
    clearInterval(bench); document.body.classList.toggle('bench', C.steps[at]?.kind === 'do');
    const s = C.steps[at], bar = $('#bar');
    bar.setAttribute('aria-valuemax', C.steps.length); bar.setAttribute('aria-valuenow', at); bar.firstElementChild.style.width = 100 * at / C.steps.length + '%';
    stagebar();
    if (!s) { keep(true); return finish(); }
    show(s.show);
    ({lesson, read, look, ask, step, match, order, do: hands})[s.kind](s); keep();
  }
  // the stages across the top: where you are, and a way back to any stage you have already reached
  const stages = C.steps.map((s, i) => s.stage ? [s.stage, i] : null).filter(Boolean).concat([['Report', C.steps.length]]);
  let far = 0;
  function stagebar() {
    far = Math.max(far, at); const cur = stages.findLast(([, i]) => i <= at);
    $('#stages').replaceChildren(...stages.map(([name, i], k) => { const open = (i <= far || G && !window.ANATOMY_STEP) && at < C.steps.length && i < C.steps.length;   // in practice every chapter is open; in a class module they come in order
      return el('li', {}, el('button', {'aria-current': stages[k] === cur ? 'step' : undefined, class: i < (stages[k + 1]?.[1] ?? 1e9) && (stages[k + 1]?.[1] ?? 1e9) <= far ? 'past' : '', disabled: !open || stages[k] === cur,
        on: {click: () => go(i)}}, el('span', {'aria-hidden': 'true'}, String(k + 1)), name)); }));
    $('#stages').querySelector('[aria-current]')?.scrollIntoView({block: 'nearest', inline: 'center'});
  }
  // Contents: every chapter with its pages, so that a page can be found again. In a class module only the pages already reached can be opened.
  if (G) {
    const nav = $('#stages').parentElement, box = el('dialog', {id: 'toc', 'aria-label': 'Contents'}), hint = {ask: 'Question', match: 'Exercise', order: 'Exercise', do: 'Hands on'}; nav.classList.add('guide'); if (stages.length > 9) nav.classList.add('many');
    const open = () => {
      const free = i => i <= far || !window.ANATOMY_STEP, to = i => { box.close(); if (i !== at) go(i); };
      box.replaceChildren(el('div', {class: 'tochead'}, el('h2', {}, 'Contents'), el('button', {class: 'quiet', on: {click: () => box.close()}}, 'Close')), el('div', {class: 'tocs'}, ...stages.filter(([, i]) => i < C.steps.length).map(([name, i], k) => el('section', {}, el('h3', {}, el('span', {'aria-hidden': 'true'}, String(k + 1)), name),
        el('ol', {}, ...C.steps.slice(i, stages[k + 1][1]).map((s, j) => el('li', {}, el('button', {class: log[i + j] ? 'seen' : '', 'aria-current': i + j === at ? 'page' : undefined, disabled: !free(i + j), on: {click: () => to(i + j)}}, hint[s.kind] ? el('i', {}, hint[s.kind] + ': ') : null, rich(s.kind === 'ask' ? s.topic || 'What would you do?' : s.title || s.topic || s.q || '', 'span'))))))))); 
      box.showModal(); box.querySelector('[aria-current]')?.scrollIntoView({block: 'center'}); };
    box.addEventListener('click', e => { if (e.target === box) box.close(); }); document.body.append(box); nav.prepend(el('button', {id: 'tocb', on: {click: open}}, 'Contents'));
  }
  const lessons = C.steps.filter(s => s.kind === 'lesson');
  function lesson(s) {
    const n = lessons.indexOf(s);
    log[at] = log[at] || {};
    page(el('p', {class: 'count'}, `Lesson ${n + 1} of ${lessons.length}`), el('h1', {}, s.title), ...paras(s.text),
      s.table ? el('table', {class: 'cmp'}, el('thead', {}, el('tr', {}, ...s.table.head.map(h => el('th', {scope: 'col'}, h)))), el('tbody', {}, ...s.table.rows.map(r => el('tr', {}, ...r.map((c, i) => el(i ? 'td' : 'th', i ? {} : {scope: 'row'}, c)))))) : null,
      s.clues ? el('section', {class: 'clues'}, el('h2', {}, 'At the bedside'), el('ul', {}, ...s.clues.map(c => el('li', {}, c)))) : null,
      el('div', {class: 'ends'}, BACK(), NEXT('go', true),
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
  // The buttons under a question. Next is there from the start: pressed too early it goes on without the answer, and the report says so. Once the question is solved it lights up.
  function under(...more) {
    const go1 = NEXT('quiet');
    return {row: el('div', {class: 'ends'}, G ? BACK() : null, go1, ...more), ready() { go1.className = 'go next'; go1.focus({preventScroll: true}); }};
  }
  // Every answer gets its reason. A wrong one says why it is not the best here, without naming the right one, and the others stay open.
  function ask(s) {
    const n = asks.indexOf(s) + 1, rec = log[at] = Object.assign(log[at] || {}, {picks: log[at]?.picks || []}), said = el('div', {class: 'said', role: 'status'}), foot = under(); let moved = false; rec.solved ??= rec.picks.at(-1) === s.answer;
    const btns = s.options.map(([text], i) => el('button', {class: 'opt', on: {click: () => pick(i)}}, el('b', {}, 'ABCD'[i]), el('span', {}, text)));
    function pick(i) {
      const [, full, does] = s.options[i], right = i === s.answer, why = right ? full.replace(/^Yes[.,] (?=\S)/, '').replace(/^[a-z]/, c => c.toUpperCase()) : full, pic = right ? s.after || does : does;
      if (!rec.solved) rec.picks.push(i); btns[i].classList.add(right ? 'right' : 'wrong'); btns.forEach((b, k) => { b.disabled = right || s.act || k === i || b.disabled; });
      if (pic) { show(pic); moved = true; } else if (moved) { show(s.show); moved = false; }
      said.replaceChildren(...[el('h2', {class: right ? 'ok' : 'no'}, right ? 'Yes' : 'Not the best answer'), /<a /.test(why) ? rich(why, 'p') : el('p', {}, why), right ? null : s.act ? el('button', {class: 'go', on: {click: again}}, 'Undo it and choose again') : el('p', {class: 'small'}, 'Choose another answer.')].filter(Boolean));
      if (right) { rec.solved = true; keep(); foot.ready(); } else { keep(); if (s.act) said.lastElementChild.focus({preventScroll: true}); } see(said);
    }
    function again() {
      show(s.show); moved = false; btns.forEach((b, i) => { b.disabled = b.classList.contains('wrong'); }); said.replaceChildren(); btns.find(b => !b.disabled).focus();
    }
    page(el('p', {class: 'count'}, `Question ${n} of ${asks.length}`), el('h1', {}, s.q), el('div', {class: 'opts'}, ...btns), said, foot.row);
  }

  // ---------- the steps of a guided lesson ----------
  // the simulators' own words, with their bold and line breaks but none of their buttons or styles
  const PHOTO = /^\.\.\/[\w-]+\/img\/[\w.-]+$/;   // only the simulators' own photos
  function rich(html, tag = 'div', props = {}) {
    const d = new DOMParser().parseFromString(String(html ?? ''), 'text/html'); d.querySelectorAll('script,style,button,select,input,iframe,svg,canvas,img').forEach(x => { if (!(x.parentNode.tagName === 'FIGURE' && PHOTO.test(x.getAttribute('src') || ''))) x.remove(); });
    for (const x of d.body.querySelectorAll('*')) for (const a of [...x.attributes]) if (!(x.tagName === 'A' && a.name === 'href' && /^https:/.test(a.value) || x.tagName === 'I' && a.name === 'data-at' || x.tagName === 'IMG' && /^(src|alt)$/.test(a.name))) x.removeAttribute(a.name);
    for (const f of d.body.querySelectorAll('figure')) f.className = 'photo';   // a real photo with its credit (photo: line of a lesson)
    for (const a of d.body.querySelectorAll('a')) { a.target = '_blank'; a.rel = 'noopener'; }   // a source opens beside the lesson, not in its place
    return el(tag, props, ...d.body.childNodes);
  }
  const note = (name, html, cls = '') => html ? el('section', {class: 'note ' + cls}, el('h2', {}, name), rich(html)) : null;
  const fold = (name, ...kids) => el('details', {class: 'fold'}, el('summary', {}, name), ...kids);
  const list = items => el('ul', {}, ...items.map(x => rich(x, 'li')));
  // the first measurements: the value, whether it is high or low, and what is normal at this age (guide.js, gauge)
  const vitals = v => el('dl', {class: 'facts vit'}, ...v.map(x => el('div', {class: x.cls}, el('dt', {}, x.name), el('dd', {}, x.value), el('dd', {class: 'mark1'}, x.flag ? el('b', {}, x.flag + (x.flag === 'Normal' && x.normal ? ': ' : '. ')) : null, x.normal ? (x.flag === 'Normal' ? '' : 'Normal: ') + x.normal : ''))));
  const cite = codes => String(codes || '').split(' ').map(c => window.GUIDE_KNOW?.src?.[c]).filter(Boolean).flatMap(([t, h], i) => [i ? ', ' : 'Source: ', el('a', {href: h, target: '_blank', rel: 'noopener'}, t)]);
  function step(s) {
    const lone = C.steps.filter(x => x.kind === 'step'), n = lone.indexOf(s), h = s.how, facts = s.facts || [];
    if (s.pt) return page(el('p', {class: 'count'}, `Step ${n + 1} of ${lone.length}`), rich(s.title, 'h1'), el('p', {class: 'who'}, s.pt.who), ...s.pt.parts.map(([name, t]) => el('section', {class: 'part'}, el('h2', {}, name), rich(t, 'p'))),
      s.vit?.length ? el('section', {class: 'part'}, el('h2', {}, 'First measurements'), vitals(s.vit)) : null, note('What these numbers tell you', s.pt.say), note('', s.tip, 'tip'), note('', s.warn, 'warn'), el('div', {class: 'ends'}, BACK(), NEXT('go', true)));
    // the boxes of a page. A lesson says with <i data-at> where one was written; the others follow under the text
    const box = {
      table: s.table?.rows?.length ? el('table', {class: 'cmp'}, el('thead', {}, el('tr', {}, ...s.table.head.map(x => el('th', {scope: 'col'}, x)))), el('tbody', {}, ...s.table.rows.map(r => el('tr', {}, ...r.map((c, i) => rich(c, i ? 'td' : 'th', i ? {'data-h': String(s.table.head[i] || '').replace(/<[^>]+>/g, '')} : {scope: 'row'})))))) : null,
      sums: s.sums?.length ? el('section', {class: 'part'}, el('h2', {}, 'Work it out for this patient'), el('ol', {class: 'sums'}, ...s.sums.map(([what, sum, so]) => el('li', {}, rich(what, 'p'), rich(sum, 'b'), so ? rich(so, 'p') : null)))) : null,
      nums: s.nums?.length ? el('section', {class: 'part'}, el('h2', {}, 'Numbers to know'), el('div', {class: 'nums'}, ...s.nums.map(x => Array.isArray(x) ? el('div', {}, rich(x[0], 'b'), rich(x[1], 'p'), rich(`<b>Why it matters:</b> ${x[2]}`, 'p'), el('p', {class: 'small'}, ...cite(x[3]))) : rich(x, 'div')))) : null,
      errs: s.errs?.length ? el('section', {class: 'part'}, el('h2', {}, 'Common mistakes'), el('div', {class: 'errs'}, ...s.errs.map(x => Array.isArray(x) ? el('div', {}, rich(x[0], 'b'), rich(`<b>Why it matters:</b> ${x[1]}`, 'p'), rich(`<b>Do this instead:</b> ${x[2]}`, 'p', {class: 'do'})) : rich(x, 'div')))) : null,
      mol: s.mol?.length ? el('section', {class: 'note mol', 'data-n': at, hidden: true}) : null, why: note(s.whyName || 'Why', s.why), watch: note('Watch for', s.watch), tip: note('', s.tip, 'tip'), warn: note('', s.warn, 'warn'),
      steps: h?.steps?.length ? (l => C.skill ? el('section', {class: 'part'}, el('h2', {}, h.stepsName || 'Step by step'), l) : fold(h.stepsName || 'How it is done, step by step', l))(el('ol', {class: 'how'}, ...h.steps.map(x => el('li', {}, rich(x, 'span'))))) : null }, text = [];
    if (s.html) { let words = null; for (const x of [...rich(s.html).childNodes]) { const k = x.dataset?.at; if (k) { if (box[k]) text.push(box[k]); box[k] = words = null; } else { if (!words) text.push(words = el('div', {class: 'words'})); words.append(x); } } }
    // the picture comes first, so what it shows comes first too: under the title, or under a short first line ("3 min after arrival"). A written lesson puts it under its own text
    const lead = []; if (box.mol && !C.skill) { const w = text[0]?.className === 'words' ? text[0] : null, f = w?.firstElementChild; if (f && w.childNodes.length > 1 && f.tagName === 'P' && f.textContent.length < 90) lead.push(el('div', {class: 'words'}, f)); lead.push(box.mol); box.mol = null; }
    page(el('p', {class: 'count'}, `Step ${n + 1} of ${lone.length}`, s.tag ? ` · ${s.tag}` : ''), rich(s.title.replace(/(\dF)-(?=PCC)/g, '$1\u2011'), 'h1'), ...lead,
      facts.length ? el('dl', {class: 'facts'}, ...facts.map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {class: String(v).length > 12 ? 'long' : ''}, String(v))))) : null,
      s.vit?.length ? vitals(s.vit) : null, ...text, s.li?.length ? list(s.li) : null, box.mol, box.table,
      s.finds?.length ? el('div', {class: 'finds'}, ...s.finds.map(([name, said, why]) => el('section', {}, rich(name, 'h2'), said ? el('p', {class: 'seen'}, el('b', {}, 'In this patient: '), /[.!?]$/.test(said) ? said : said + '.') : null, rich(why, 'p')))) : null,
      s.you?.length ? el('section', {class: 'note tip'}, el('h2', {}, 'For this patient'), ...s.you.map(x => rich(x, 'p'))) : null,
      box.sums, box.nums, box.errs, box.why, h ? note('Why it works', h.why) : null, box.watch, box.tip, box.warn, box.steps,
      h?.num?.length ? fold('Numbers to know', list(h.num)) : null, h?.err?.length ? fold('Easy mistakes', list(h.err)) : null,
      s.tools?.length ? el('p', {class: 'small'}, el('b', {}, 'In the surgeon\'s hands: '), s.tools.join(', ')) : null,
      s.detail ? fold(s.detail.name, s.detail.list ? list(s.detail.list) : rich(s.detail.html)) : null,
      s.src?.length ? el('p', {class: 'small'}, 'Source: ', ...s.src.flatMap(([t, h2], i) => [i ? '; ' : '', el('a', {href: h2, target: '_blank', rel: 'noopener'}, t)])) : null,
      el('div', {class: 'ends'}, BACK(), NEXT('go', true))); seen();
  }
  // Two more kinds of question. Both are answered with single taps, one after the other, and count as right when every tap was right the first time.
  function taps(s, head, intro, items, want, tell) {
    const n = asks.indexOf(s) + 1, rec = log[at] = Object.assign(log[at] || {}, {picks: log[at]?.picks || []}), said = el('div', {class: 'said', role: 'status'}), ask1 = el('p', {class: 'now'}), foot = under(); let k = 0, bad = 0, first = null; rec.solved ??= rec.picks.length > 0; const redo = rec.solved;
    const btns = items.map(t => el('button', {class: 'opt', on: {click: () => tap(t)}}, el('b', {}, '·'), rich(t, 'span')));
    const ask2 = () => { ask1.replaceChildren(...intro(k)); };
    function tap(t) {
      const b = btns[items.indexOf(t)];
      if (t !== want[k]) { bad++; first ||= [want[k], t]; btns.forEach(x => x.classList.remove('wrong')); b.classList.add('wrong'); said.replaceChildren(el('h2', {class: 'no'}, 'Not the best choice'), rich(tell(k, t, false), 'p')); if (!redo && !rec.picks.length) { rec.picks.push(1); rec.first = first; } if (!redo) rec.tries = (rec.tries || 1) + 1; keep(); see(said); return; }
      btns.forEach(x => x.classList.remove('wrong')); b.classList.add('right'); b.disabled = true; b.firstChild.textContent = String(k + 1); said.replaceChildren(el('h2', {class: 'ok'}, 'Right'), rich(tell(k, t, true), 'p')); if (!redo && !rec.picks.length && k + 1 === want.length) rec.picks.push(0); if (s.shows?.[k]) show([['Close-up', s.shows[k]]]); k++;
      if (k < want.length) { ask2(); said.append(el('p', {class: 'now'}, ...intro(k))); see(said); return; }
      rec.tries ||= 1; rec.solved = true; ask1.replaceChildren(bad ? `All matched, with ${bad} wrong ${bad === 1 ? 'tap' : 'taps'} on the way.` : 'All right the first time.');
      const all = want.map((t, i) => tell(i, t, true)); if (all.some(x => !x.endsWith('</b>'))) said.append(fold('All the reasons again', el('ul', {}, ...all.map(x => rich(x, 'li')))));
      keep(); foot.ready();
    }
    ask2(); page(el('p', {class: 'count'}, `Question ${n} of ${asks.length}`), el('h1', {}, head), ask1, el('div', {class: 'opts'}, ...btns), said, foot.row);
  }
  const stop = t => /[.?!]$/.test(t) ? t : t + '.';
  const mixed = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b.length > 2 && b.every((x, i) => x === a[i]) ? b.reverse() : b; };
  function match(s) {
    taps(s, s.q, k => ['Tap the one that belongs to ', el('b', {}, s.pairs[k][0]), ` (${k + 1} of ${s.pairs.length})`], mixed(s.pairs.map(p => p[1])), s.pairs.map(p => p[1]),
      (k, t, ok) => { const p = s.pairs.find(p => p[1] === t); return ok ? `<b>${stop(s.pairs[k][0])}</b>${p[2] ? ' ' + p[2] : ''}` : p[3]?.[k + 1] || p[3]?.[0] || `This does not fit <b>${s.pairs[k][0]}</b>. It goes with one of the others.`; });
  }
  function order(s) {
    taps(s, s.q, k => [k ? 'What comes next?' : 'What comes first?', ` (${k + 1} of ${s.items.length})`], mixed(s.items), s.items, (k, t, ok) => ok ? `<b>${k + 1}. ${stop(t)}</b>${s.yes?.[k] ? ' ' + s.yes[k] : ''}` : `<b>${t}</b> does not come here yet. ${s.no?.[s.items.indexOf(t)] || 'Something else has to happen before it.'}`);
  }

  // Hands on: the device of the simulator itself, on a patient that answers. hands.js says what to do and how to tell that it is done.
  // The current task holds what belongs to it: its hint, buttons and answers. A finished task keeps its explanation.
  function hands(s) {
    const X = window.HANDS[s.ex], n = asks.indexOf(s) + 1, rec = log[at] = Object.assign(log[at] || {}, {picks: log[at]?.picks || []}), here = at, w = frame.contentWindow, redo = rec.picks.length > 0; let k = 0, hints = 0, slips = 0, told = '', ready = false, chose = -1;
    reel.forEach(clearTimeout); reel = []; now = null; clearTimeout(fading); clearTimeout(capT); $('#cap').hidden = true; close?.f.classList.remove('on'); $('#views').replaceChildren(); $('#screen').classList.remove('fade');
    document.body.classList.toggle('dials', /g-dials/.test(X.cls || ''));
    const live = el('dl', {class: 'facts live'}), said = el('div', {class: 'said', role: 'status'}, el('p', {}, 'Getting the patient ready.')), hint = el('p', {class: 'hint', hidden: true}), list = el('ol', {class: 'tasks'}, ...X.tasks.map(t => el('li', {}, el('span', {}, t.t)))), phone = matchMedia('(max-width:860px)');
    const own = X.acts ? el('div', {class: 'acts'}, ...X.acts.map(([t, f]) => el('button', {class: 'view', on: {click: () => { if (ready) f(w, w.document); }}}, t))) : null, picks = el('div', {class: 'opts', hidden: true});
    // a task with answers (pick: [[answer, reason, right?], …]) waits for the right one; a button of acts with task numbers is there only for them
    const show1 = () => { [...list.children].forEach((li, i) => { li.className = i < k ? 'ok' : i === k ? 'now' : ''; if (i >= k) li.querySelector('.got')?.remove(); }); list.children[k]?.append(hint, ...(own ? [own] : []), picks); hint.hidden = true; G.light(null); own && [...own.children].forEach((b, i) => { const l = X.acts[i][2]; b.hidden = l !== undefined && ![].concat(l).includes(k); }); if (own) own.hidden = [...own.children].every(b => b.hidden);
      const P = X.tasks[k]?.pick, task = k; picks.hidden = !P; picks.replaceChildren(...(P || []).map(([t, why, right], i) => { const b = el('button', {class: 'opt', on: {click: () => { if (!ready || k !== task) return; if (right) { chose = task; return; } slips++; b.classList.add('wrong'); b.disabled = true; said.replaceChildren(el('h2', {class: 'no'}, 'Not the best answer'), rich(why, 'p')); see(said); }}}, el('b', {}, 'ABCD'[i]), rich(typeof t === 'function' ? t(w) : t, 'span')); return b; })); };
    const ask1 = () => { if (!ready || k >= X.tasks.length || !X.tasks[k].hint) return; hints++; const h = X.tasks[k].hint; hint.textContent = typeof h === 'function' ? h(w) : h; hint.hidden = false; G.light(X.tasks[k].at); };
    const reset = async () => { ready = false; k = 0; chose = -1; told = ''; show1(); said.replaceChildren(el('p', {}, 'Getting the patient ready.')); G.light(null); try { await G.hands(X); } catch (e) { console.error(e); if (at === here) said.replaceChildren(el('p', {}, 'The device did not open. You can go on to the next page.')); return; } if (at !== here) return; ready = true; said.replaceChildren(); };
    const done = last => { ready = false; if (!redo && !rec.picks.length) { rec.picks.push(hints + slips ? 1 : 0); rec.tries = 1 + hints + slips; rec.hints = hints; rec.slips = slips; } G.light(null); hint.hidden = true;
      said.replaceChildren(el('h2', {class: 'ok'}, 'Done'), last ? rich(last, 'p') : '', rich(typeof X.done === 'function' ? X.done(w) : X.done, 'p')); rec.solved = true; help.hidden = true; keep(); foot.ready(); };
    const draw = () => { const v = X.live?.(w) || []; if (live.childElementCount !== v.length) live.replaceChildren(...v.map(() => el('div', {}, el('dt', {}), el('dd', {})))); v.forEach(([a, b, bad], i) => { const [t, x] = live.children[i].children; if (t.textContent !== a) t.textContent = a; if (x.textContent !== String(b)) x.textContent = b; x.className = bad ? 'bad' : ''; live.children[i].classList.toggle('off', v.length > 4 && !(X.key?.(k) || [0, 1, 2, 3]).includes(i)); }); live.classList.toggle('many', v.length > 4); };   // off: not shown on a phone, where only four numbers fit beside each other
    const help = el('div', {class: 'ends'}, el('button', {class: 'quiet', on: {click: ask1}}, 'Show me where'), el('button', {class: 'quiet', on: {click: reset}}, 'Start over')), foot = under();
    page(el('p', {class: 'count'}, `Hands on · question ${n} of ${asks.length}`), el('h1', {}, s.title), s.html ? rich(s.html, 'div', {class: 'words'}) : null, live, list, said, help, foot.row);
    show1(); reset();
    bench = setInterval(() => { if (at !== here || !frame.contentWindow) return clearInterval(bench); if (!ready) return;
      try {
        draw();
        for (const [test, text, back] of X.slips || []) if (told !== text && test(w, k)) { told = text; slips++; said.replaceChildren(rich(text, 'p', {class: 'no'}), ...(back ? [el('button', {class: 'go', on: {click: reset}}, 'Start over')] : [])); said.scrollIntoView({block: 'nearest'}); if (back) ready = false; return; }
        const was = k; while (k < X.tasks.length && (X.tasks[k].pick ? chose === k : X.tasks[k].ok(w))) { const li = list.children[k], T = X.tasks[k++], word = typeof T.say === 'function' ? T.say(w) : T.say; li.querySelector('.got')?.remove(); if (word) li.append(rich(word, 'p', {class: 'got'})); T.then?.(w); }
        if (k !== was) { show1(); said.replaceChildren(); if (k < X.tasks.length) { if (phone.matches) $('#side').scrollTop = 0; else see(list.children[k]); } else { done(); draw(); see(said); } }
      } catch (e) { console.warn(e); }
    }, 250);
  }

  function finish() {
    clearInterval(bench); document.body.classList.remove('bench'); reel.forEach(clearTimeout); $('#frame').src = 'about:blank'; close?.f.remove();
    const rows = C.steps.map((s, i) => ({s, r: log[i] || {}})), qs = rows.filter(x => x.r.picks?.length || x.r.picks && x.s.kind !== 'do'), open = x => x.r.solved === false;   // a question that was seen counts, also without an answer; an exercise only when it was tried
    const best = s => s.kind === 'ask' ? s.answer : 0, first = qs.filter(x => x.r.picks[0] === best(x.s)).length, total = rows.reduce((a, x) => a + (x.r.time || 0), 0);
    const T = window.ANATOMY_STEP, sent = el('p', {class: 'small', role: 'status'}, !T ? G ? 'This was practice: nothing is saved or sent. As a step of a class module, your instructor sees your first answers.' : 'This sample does not save or send anything. In a real class, only your instructor would see your results.' : T.preview ? 'Preview: nothing was saved.' : 'Saving your results…');
    const line = (x, i) => { const ok = x.r.picks[0] === best(x.s);
      if (open(x)) return el('li', {class: 'no'}, el('h3', {}, `${i + 1}. ${x.s.q || x.s.title}`), el('p', {class: 'mark'}, x.r.picks.length ? 'Tried, but not solved' : 'Not answered', ` · ${clock(x.r.time || 0)}`),
        x.s.kind === 'ask' && x.r.picks.length ? el('p', {}, el('b', {}, 'You chose: '), x.s.options[x.r.picks[0]][0] + '. ' + x.s.options[x.r.picks[0]][1]) : null, el('p', {}, 'Play this lesson again to find the best answer.'));
      if (x.s.kind === 'do') return el('li', {class: ok ? 'ok' : 'no'}, el('h3', {}, `${i + 1}. ${x.s.title}`), el('p', {class: 'mark'}, ok ? 'Done without help' : [x.r.hints ? `${x.r.hints} ${x.r.hints === 1 ? 'hint' : 'hints'}` : '', x.r.slips ? `${x.r.slips} ${x.r.slips === 1 ? 'mistake' : 'mistakes'} on the way` : ''].filter(Boolean).join(', '), ` · ${clock(x.r.time || 0)}`), el('ol', {class: 'how'}, ...window.HANDS[x.s.ex].tasks.map(t => el('li', {}, t.t))));
      if (x.s.kind !== 'ask') return el('li', {class: ok ? 'ok' : 'no'}, el('h3', {}, `${i + 1}. ${x.s.q}`), el('p', {class: 'mark'}, ok ? 'Right the first time' : `${(x.r.tries || 2) - 1} wrong ${x.r.tries === 2 ? 'tap' : 'taps'} on the way`, ` · ${clock(x.r.time || 0)}`),
        x.s.kind === 'match' ? el('dl', {class: 'pairs'}, ...x.s.pairs.map(([a, b]) => el('div', {}, el('dt', {}, a), rich(b, 'dd')))) : el('ol', {class: 'how'}, ...x.s.items.map(t => el('li', {}, rich(t, 'span')))));
      return el('li', {class: ok ? 'ok' : 'no'}, el('h3', {}, `${i + 1}. ${x.s.q}`),
        el('p', {class: 'mark'}, ok ? 'Right the first time' : `Right on try ${x.r.picks.length}`, ` · ${clock(x.r.time || 0)}`),
        ok ? null : el('p', {}, el('b', {}, 'You first chose: '), x.s.options[x.r.picks[0]][0] + '. ' + x.s.options[x.r.picks[0]][1]),
        el('p', {}, el('b', {}, 'Best answer: '), x.s.options[x.s.answer][0] + '. ' + x.s.options[x.s.answer][1])); };
    const topics = el('table', {}, el('thead', {}, el('tr', {}, ...['Skill', 'First answer', 'Tries', 'Time'].map(t => el('th', {scope: 'col'}, t)))),
      el('tbody', {}, ...qs.map(x => el('tr', {}, el('th', {scope: 'row'}, x.s.topic), el('td', {}, !x.r.picks.length ? 'Not answered' : x.r.picks[0] === best(x.s) ? 'Right' : 'Missed'), el('td', {}, String(x.r.tries || x.r.picks.length)), el('td', {}, clock(x.r.time || 0))))));
    const checked = ({s, r}) => { const miss = s.items.filter(x => x.key && !r.seen?.includes(x.n)).map(x => x.n);
      return el('p', {}, el('b', {}, s.done + ': '), (r.seen?.join(', ') || 'nothing') + '.', miss.length ? ` Worth adding: ${miss.join(', ')}.` : ''); };
    report.replaceChildren(el('div', {class: 'in'},
      el('p', {class: 'count'}, G ? `${C.category} · ${C.module}` : `${C.category} pathway · ${C.module}`), el('h1', {}, C.diagnosis),
      el('p', {class: 'score'}, el('b', {}, `${first} of ${qs.length}`), ` right the first time, in ${clock(total)}`),
      el('div', {class: 'two'},
        el('section', {}, el('h2', {}, 'Your answers'), el('ol', {}, ...qs.map(line))),
        el('section', {class: 'teach'}, el('h2', {}, T ? 'What your instructor sees' : 'What your instructor would see'), topics,
          el('p', {}, el('b', {}, 'Time on the lessons: '), clock(rows.filter(x => ['lesson', 'step'].includes(x.s.kind)).reduce((a, x) => a + (x.r.time || 0), 0))),
          ...rows.filter(x => x.s.kind === 'look').map(checked),
          sent)),
      el('section', {class: 'again'}, el('h2', {}, 'Go over it again in 3D'), el('ul', {}, ...C.again.map(([n, h]) => el('li', {}, el('a', {href: h}, n))))),
      el('div', {class: 'ends'}, T ? el('a', {class: 'go', href: T.back}, 'Back to modules') : null, el('button', {class: T ? 'go quiet' : 'go', on: {click: () => location.reload()}}, 'Play it again'))));
    // opened as a step of a class module (welcome/track.js): the first answers and times go to the instructor, once
    if (T && !T.preview) T.done({score: first, total: qs.length, detail: G ? answers(qs, rows) : {q: qs.filter(x => x.r.picks.length).map(x => [asks.indexOf(x.s), x.r.picks[0], x.r.picks.length, x.r.time || 0]), lessons: rows.filter(x => x.s.kind === 'lesson').reduce((a, x) => a + (x.r.time || 0), 0)}})
      .then(ok => { sent.textContent = ok ? 'Saved. Your instructor sees the first time you finish this case; playing it again is practice.' : 'Your results could not be saved. Check your internet and play the case again.'; });
    $('#sim').hidden = $('#side').hidden = true; report.hidden = false; document.body.classList.add('done'); report.focus({preventScroll: true}); scrollTo(0, 0);
  }

  // What the instructor gets from a guided lesson: each question in words, because these questions are not kept in a file. The server takes 6,000 characters.
  function answers(qs, rows) {
    const time = rows.filter(x => x.s.kind === 'step').reduce((a, x) => a + (x.r.time || 0), 0), txt = (t, n) => { const d = rich(t).textContent.trim(); return d.length > n ? d.slice(0, n - 1).trimEnd() + '…' : d; };
    for (let n = 150; ; n -= 25) {
      const g = qs.map(({s, r}) => { const ok = r.picks[0] === (s.kind === 'ask' ? s.answer : 0); if (!r.picks.length) return [s.topic, 0, txt(s.q, n > 50 ? 140 : 70), 'Not answered', s.kind === 'ask' ? txt(s.options[s.answer][0], n) : '', 0, r.time || 0]; if (s.kind === 'do') return [s.topic, ok ? 1 : 0, txt('Hands on: ' + s.title, 140), ok ? '' : `With ${r.hints || 0} hints and ${r.slips || 0} mistakes`, 'Done without help', r.tries || 1, r.time || 0]; return [s.topic, ok ? 1 : 0, txt(s.q, n > 50 ? 140 : 70), ok ? '' : s.kind === 'ask' ? txt(s.options[r.picks[0]][0], n) : r.first ? txt(r.first[1], n) : '', s.kind === 'ask' ? txt(s.options[s.answer][0], n) : s.kind === 'order' ? '' : r.first ? txt(s.pairs.find(p => p[1] === r.first[0])[0] + ': ' + r.first[0], n) : '', r.tries || r.picks.length, r.time || 0]; });
      const out = {g, lessons: time}; if (JSON.stringify(out).length < 5600 || n <= 25) return out;
    }
  }

  if (window.__TEST) { window.__go = go; window.__C = C; window.__live = o => { now = o; paint(o); }; }   // for tests: jump to a step
  $('#where').textContent = `${C.category}: ${C.name}`;
  if (!G) frame.src = C.sim;
  else try { const old = JSON.parse(localStorage.getItem(KEEP) || 'null'); if (old && old.at > 1 && old.at < C.steps.length) {
    const start = from => { if (from) { log = old.log.map(x => x || {}); far = old.far; at = old.at; } render(); };
    if (C.steps[0].show) show(C.steps[0].show); page(el('p', {class: 'count'}, SKILL && !SKILL.written ? 'Skill lesson' : 'Guided lesson'), el('h1', {}, 'Go on where you left off?'), el('p', {}, `You were at step ${old.at + 1} of ${C.steps.length}. This is remembered on this device only.`), el('div', {class: 'ends'}, el('button', {class: 'go', on: {click: () => start(1)}}, 'Continue'), el('button', {class: 'quiet', on: {click: () => start(0)}}, 'Start from the beginning'))); return;
  } } catch { /* private window */ }
  render();
})();
