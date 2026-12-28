// Plays one case from cases.js: the simulator runs in a frame, and this page pauses it for questions.
// It drives the simulator only through window.__sim, so the simulators need no school code of their own.
(() => {
  const $ = s => document.querySelector(s);
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) { if (k === 'on') for (const [e, f] of Object.entries(v)) n.addEventListener(e, f); else if (v !== undefined && v !== false) n.setAttribute(k, v === true ? '' : v); }
    n.append(...kids.filter(k => k !== null && k !== undefined)); return n;
  };
  const C = Object.hasOwn(window.SCHOOL_CASES, new URLSearchParams(location.search).get('case') || '') ? window.SCHOOL_CASES[new URLSearchParams(location.search).get('case')] : window.SCHOOL_CASES.tamponade;
  const frame = $('#frame'), card = $('#card'), report = $('#report');
  const asks = C.steps.filter(s => s.kind === 'ask');
  let at = 0, sim = null, log = [];

  // only the 3D view, its labels and the monitor stay: the side menu and the case name would give the answer away
  const HIDE = 'html,body{height:100%;margin:0;overflow:hidden!important}header,aside,#pgrip,#chip,#bctrav,#stagebtns,#bbig,#pnlTab,#qtx,#views,#cuts,#cutrow,#tools,#explain,.mon .ctl,#simnav,#homebtn,.sdock{display:none!important}'
    + '.wrap{display:block!important;height:100%!important;padding:0!important;margin:0!important;max-width:none!important}.stagecol{display:flex!important;flex-direction:column;height:100%!important;gap:0!important}#stage{flex:1 1 0!important;height:auto!important;min-height:0!important;border:0!important;border-radius:0!important}.stagecol .mon{flex:none;height:clamp(96px,30%,210px)!important;border-width:1px 0 0!important;border-radius:0!important}';

  frame.addEventListener('load', () => {
    const w = frame.contentWindow, d = frame.contentDocument;
    d.head.append(Object.assign(d.createElement('style'), {textContent: HIDE}));
    const t0 = Date.now(), poll = setInterval(() => {
      if (w.__sim?.cur && !d.querySelector('#load')?.offsetParent) {
        clearInterval(poll); sim = w.__sim; w.dispatchEvent(new w.Event('resize')); $('#wait').hidden = true; apply(state);
      } else if (Date.now() - t0 > 60000) { clearInterval(poll); $('#wait').textContent = 'The 3D heart did not load. You can still answer the questions, or reload the page to try again.'; }
    }, 200);
  });

  // what the patient is doing now; kept so that a slow 3D load still catches up
  let state = {tx: -1};
  function apply(s) {
    state = s; if (!sim) return;
    sim.applyTx(s.tx ?? -1);
    if (s.vit) { sim.eng.set({hr: s.hr}); sim.eng.setVitals(s.vit); }
  }

  // time on this step; it stops while the page is hidden or after 2 minutes without a touch or a key
  let spent = 0, last = Date.now();
  const IDLE = 120000;
  setInterval(() => { if (!document.hidden && Date.now() - last < IDLE) spent++; }, 1000);
  const active = () => { last = Date.now(); };
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) { addEventListener(e, active, {passive: true}); frame.addEventListener('load', () => frame.contentWindow.addEventListener(e, active, {passive: true})); }
  const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  function show(...kids) { card.replaceChildren(...kids); card.focus({preventScroll: true}); $('#side').scrollTop = 0; }
  const next = () => { log[at] = Object.assign(log[at] || {}, {time: spent}); spent = 0; at++; render(); };
  const paras = t => (t || []).map(x => el('p', {}, x));

  function render() {
    const s = C.steps[at], bar = $('#bar');
    bar.setAttribute('aria-valuemax', C.steps.length); bar.setAttribute('aria-valuenow', at); bar.firstElementChild.style.width = 100 * at / C.steps.length + '%';
    if (!s) return finish();
    if (s.before) apply(s.before);
    ({read, look, ask})[s.kind](s);
  }
  function read(s) {
    show(el('h1', {}, s.title), ...paras(s.text), el('dl', {class: 'facts'}, ...s.facts.map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v)))),
      el('button', {class: 'go', on: {click: next}}, s.go));
  }
  function look(s) {
    const seen = new Set(), go = el('button', {class: 'go', disabled: true, on: {click: next}}, s.go);
    show(el('h1', {}, s.title), ...paras(s.text), el('div', {class: 'items'}, ...s.items.map(([name, found, pic], i) => {
      const box = el('div', {class: 'found', hidden: true}, el('p', {}, found),
        pic ? el('figure', {}, el('img', {src: pic.src, alt: pic.alt}), el('figcaption', {}, el('a', {href: pic.href, target: '_blank', rel: 'noopener'}, pic.by))) : null);
      const b = el('button', {class: 'item', 'aria-expanded': 'false', on: {click: () => {
        box.hidden = !box.hidden; b.setAttribute('aria-expanded', !box.hidden); seen.add(i); log[at] = {seen: [...seen].map(n => s.items[n][0])};
        go.disabled = seen.size < s.need || (s.must !== undefined && !seen.has(s.must));
      }}}, name);
      return el('div', {}, b, box);
    })), go);
  }
  function ask(s) {
    const n = asks.indexOf(s) + 1, rec = log[at] = {picks: []}, said = el('div', {class: 'said', role: 'status'});
    const btns = s.options.map(([text], i) => el('button', {class: 'opt', on: {click: () => pick(i)}}, el('b', {}, 'ABCD'[i]), el('span', {}, text)));
    function pick(i) {
      const [, why, does] = s.options[i], right = i === s.answer;
      rec.picks.push(i); btns.forEach(b => { b.disabled = true; }); btns[i].classList.add(right ? 'right' : 'wrong');
      if (does) apply(does); else if (right && s.after) apply(s.after);
      said.replaceChildren(el('h2', {class: right ? 'ok' : 'no'}, right ? 'Yes' : 'Not this one'), el('p', {}, why),
        el('button', {class: 'go', on: {click: right ? next : again}}, right ? (n === asks.length ? 'See my report' : 'Continue') : s.act ? 'Undo it and choose again' : 'Choose again'));
      said.lastElementChild.focus({preventScroll: true}); said.scrollIntoView({block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
    }
    function again() {
      if (s.act) apply({tx: -1});
      btns.forEach((b, i) => { b.disabled = rec.picks.includes(i); }); said.replaceChildren(); btns.find(b => !b.disabled).focus();
    }
    show(el('p', {class: 'count'}, `Question ${n} of ${asks.length}`), el('h1', {}, s.q), el('div', {class: 'opts'}, ...btns), said);
  }

  function finish() {
    const rows = C.steps.map((s, i) => ({s, r: log[i] || {}})), qs = rows.filter(x => x.s.kind === 'ask');
    const first = qs.filter(x => x.r.picks[0] === x.s.answer).length, total = rows.reduce((a, x) => a + (x.r.time || 0), 0);
    const line = (x, i) => { const ok = x.r.picks[0] === x.s.answer;
      return el('li', {class: ok ? 'ok' : 'no'}, el('h3', {}, `${i + 1}. ${x.s.q}`),
        el('p', {class: 'mark'}, ok ? 'Right the first time' : `Right on try ${x.r.picks.length}`, ` · ${clock(x.r.time || 0)}`),
        ok ? null : el('p', {}, el('b', {}, 'You first chose: '), x.s.options[x.r.picks[0]][0] + '. ' + x.s.options[x.r.picks[0]][1]),
        el('p', {}, el('b', {}, 'Best answer: '), x.s.options[x.s.answer][0] + '. ' + x.s.options[x.s.answer][1])); };
    const topics = el('table', {}, el('thead', {}, el('tr', {}, ...['Skill', 'First answer', 'Tries', 'Time'].map(t => el('th', {scope: 'col'}, t)))),
      el('tbody', {}, ...qs.map(x => el('tr', {}, el('th', {scope: 'row'}, x.s.topic), el('td', {}, x.r.picks[0] === x.s.answer ? 'Right' : 'Missed'), el('td', {}, String(x.r.picks.length)), el('td', {}, clock(x.r.time || 0))))));
    report.replaceChildren(el('div', {class: 'in'},
      el('p', {class: 'count'}, `${C.category}, ${C.module} module`), el('h1', {}, C.diagnosis),
      el('p', {class: 'score'}, el('b', {}, `${first} of ${qs.length}`), ` right the first time, in ${clock(total)}`),
      el('div', {class: 'two'},
        el('section', {}, el('h2', {}, 'Your answers'), el('ol', {}, ...qs.map(line))),
        el('section', {class: 'teach'}, el('h2', {}, 'What your instructor would see'), topics,
          el('p', {}, el('b', {}, 'Tests ordered: '), rows.filter(x => x.s.must !== undefined).flatMap(x => x.r.seen || []).join(', ')),
          el('p', {class: 'small'}, 'This sample does not save or send anything. In a real class, only your instructor would see your results.'))),
      el('div', {class: 'ends'}, el('button', {class: 'go', on: {click: () => location.reload()}}, 'Play it again'),
        el('a', {class: 'quiet', href: C.sim}, 'Open the same case without questions'))));
    $('#sim').hidden = $('#side').hidden = true; report.hidden = false; document.body.classList.add('done'); report.focus({preventScroll: true}); scrollTo(0, 0);
  }

  $('#where').textContent = `${C.category}: ${C.name}`;
  frame.src = C.sim;
  render();
})();
