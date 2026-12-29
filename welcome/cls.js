// Shared by the class pages: names of the simulators, where a step opens, dates and times in plain words.
window.CLS = (() => {
  const $ = (s, at = document) => at.querySelector(s);
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) { if (k === 'on') for (const [e, f] of Object.entries(v)) n.addEventListener(e, f); else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v === true ? '' : v); }
    n.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false)); return n;
  };
  // folder of each simulator: [category, what its 3D shows]
  const SIMS = { heart: ['Heart', 'the heart and its vessels'], lungs: ['Lungs', 'the lungs and airway'], renal: ['Kidneys', 'the kidneys and bladder'], 'brain-sim': ['Brain', 'the brain'],
    'nervous-system': ['Nerves and spine', 'the nerves and spine'], vascular: ['Blood vessels', 'the blood vessels'], blood: ['Blood and labs', 'blood and lab tests'], endocrine: ['Hormones', 'the hormone glands'],
    digestive: ['Digestive', 'the digestive system'], reproductive: ['Reproductive', 'the reproductive system'], musculoskeletal: ['Bones and joints', 'the bones and joints'],
    senses: ['Eyes, ears and skin', 'the eyes, ears and skin'], surgery: ['Surgery', 'operations step by step'], whole: ['Whole patient', 'the whole patient'] };
  // what modules are sorted by: the body systems, and two that go across them (lessons in institution/, not simulators of their own)
  const AREAS = { ...SIMS, skills: ['Skills and devices'], ekg: ['EKG'] };
  const CATS = Object.values(AREAS).map(s => s[0]);

  const call = async (method, path, body) => {
    try {
      const r = await fetch('/api/' + path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body && JSON.stringify(body) });
      if (r.status === 401) { location.replace('/welcome/?next=' + encodeURIComponent(location.pathname + location.search)); return new Promise(() => {}); }
      const d = await r.json(); return r.ok ? d : { error: d.error || 'Something went wrong.' };
    } catch { return { error: 'No connection. Check your internet and try again.' }; }
  };

  /** Where a step opens. The simulators and cases get "work=module.step" so the time on them is counted (track.js). */
  const href = (m, s, preview) => {
    const w = `work=${m.id}.${s.id}` + (preview ? '&preview=1' : '');
    if (s.kind === 'case') return `/institution/case.html?case=${encodeURIComponent(s.ref)}&${w}`;
    if (s.kind === 'quiz') return `/welcome/quiz?${w}`;
    if (s.kind === 'sim') return `/${s.ref}/?${w}`;
    return `/institution/case.html?guide=${encodeURIComponent(s.ref).replace('%3A', ':')}&${w}`;   // one case of a simulator, played as a guided lesson
  };
  const kind = s => s.kind === 'case' ? /^skill-/.test(s.ref) ? 'Skill lesson' : /^ekg-/.test(s.ref) ? 'EKG lesson' : 'Case with questions' : s.kind === 'sim' ? 'Simulator' : s.kind === 'simcase' ? 'Guided lesson' : `${s.n} questions`;
  const note = s => kind(s) + (s.mins ? `, ${s.mins} min` : '');

  const time = sec => sec < 60 ? (sec ? 'Under 1 min' : 'None yet') : sec < 3600 ? Math.round(sec / 60) + ' min' : `${Math.floor(sec / 3600)} h ${Math.round(sec % 3600 / 60)} min`;
  const pad = n => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const local = ymd => { const [y, m, d] = ymd.split('-').map(Number); return new Date(y, m - 1, d); };   // a calendar day, the same in every time zone
  const day = (ymd, weekday) => local(ymd).toLocaleDateString('en-US', { weekday: weekday ? 'long' : undefined, month: 'long', day: 'numeric', year: local(ymd).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
  const when = iso => { if (!iso) return 'Never'; const d = new Date(iso), t = new Date(), days = Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
    return days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: d.getFullYear() === t.getFullYear() ? undefined : 'numeric' }); };
  const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
  const opened = m => !m.opensOn || m.opensOn <= today();

  /** For instructors and admins: the line of tabs under the header. */
  const tabs = (on, org) => {
    const q = org && org !== 'none' ? '?org=' + encodeURIComponent(org) : org === 'none' ? '?org=none' : '';
    const t = $('#tabs'); t.hidden = false;
    t.replaceChildren(...[['learn', 'Assigned modules', 'classes' + q], ['students', 'Classes and students', 'students' + q], ['build', 'Build modules', 'builder' + q], ['results', 'Results', 'results' + q]].map(([k, text, h]) => el('a', { href: h, 'aria-current': k === on ? 'page' : null }, text)));
  };
  // ---------- who a module is assigned to: {all, classes: [ids], people: [ids]}; B is the answer of /api/modules ----------
  const called = p => p.name || p.email;
  const words = list => list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list.at(-1);
  const whom = (to, B) => {
    if (to.all) return 'everyone';
    const c = B.classes.filter(x => to.classes.includes(x.id)).map(x => x.name), p = B.people.filter(x => to.people.includes(x.id));
    return words([...c, ...(p.length > 2 ? [p.length + ' students'] : p.map(called))]) || 'nobody yet';
  };
  const assignees = (to, B) => { const ids = new Set([...to.people, ...B.classes.filter(c => to.classes.includes(c.id)).flatMap(c => c.people)]); return B.people.filter(p => to.all || ids.has(p.id)); };
  /** A list of people to tick, with a search box. */
  const checklist = (people, on, changed = () => {}) => {
    const now = new Set(on), box = el('ul', { class: 'ticks' }), find = el('input', { type: 'search', autocomplete: 'off', placeholder: 'Find a name, email or ID', 'aria-label': 'Find a student' });
    const hits = () => { const q = find.value.trim().toLowerCase(); return people.filter(p => [p.name, p.email, p.studentId].some(t => t.toLowerCase().includes(q))); };
    const all = el('button', { type: 'button', class: 'quiet small', on: { click: () => { const h = hits(), off = h.every(p => now.has(p.id)); for (const p of h) off ? now.delete(p.id) : now.add(p.id); draw(); changed(); } } });
    const draw = () => {
      const h = hits(); all.hidden = !h.length; all.textContent = h.every(p => now.has(p.id)) ? 'Clear these' : `Choose ${h.length === people.length ? 'all' : 'these'} ${h.length}`;
      box.replaceChildren(...(h.length ? h.map(p => { const i = el('input', { type: 'checkbox', on: { change: () => { i.checked ? now.add(p.id) : now.delete(p.id); all.textContent = hits().every(x => now.has(x.id)) ? 'Clear these' : all.textContent.replace('Clear these', 'Choose these'); changed(); } } }); i.checked = now.has(p.id);
        return el('li', {}, el('label', {}, i, el('span', {}, called(p), el('small', {}, [p.name && p.email, p.studentId && 'ID ' + p.studentId].filter(Boolean).join(', '))))); }) : [el('li', { class: 'muted' }, people.length ? 'Nobody matches.' : 'No students in this organization yet.')]));
    };
    find.addEventListener('input', draw); draw();
    return { node: el('div', { class: 'tickbox' }, people.length > 6 ? el('div', { class: 'row' }, find, all) : people.length ? el('div', { class: 'row' }, all) : null, box), get: () => people.filter(p => now.has(p.id)).map(p => p.id) };
  };
  let boxes = 0;
  /** Choosing who gets a module. get() gives {all, classes, people}. */
  const assignBox = (B, to, changed = () => {}) => {
    const n = 'to' + ++boxes, start = to.all ? 'all' : to.classes.length || to.people.length ? 'some' : 'none';
    const radio = (v, t) => { const i = el('input', { type: 'radio', name: n, value: v, checked: v === start, on: { change: () => { some.hidden = v !== 'some'; changed(); } } }); return el('label', { class: 'pickone' }, i, t); };
    const cls = B.classes.map(c => { const i = el('input', { type: 'checkbox', checked: to.classes.includes(c.id), on: { change: changed } }); return [c.id, i, el('label', { class: 'pickone' }, i, el('span', {}, c.name, el('small', {}, c.people.length === 1 ? '1 student' : c.people.length + ' students')))]; });
    const one = checklist(B.people, to.people, changed);
    const some = el('div', { class: 'some' }, cls.length ? el('div', { class: 'picks' }, ...cls.map(c => c[2])) : el('p', { class: 'muted' }, 'There are no classes yet. Make them under Classes and students, or choose single students.'),
      el('details', { open: to.people.length > 0 || !cls.length }, el('summary', {}, 'Single students'), one.node));
    some.hidden = start !== 'some';
    const node = el('fieldset', { class: 'assign' }, el('legend', {}, 'Assign to'), el('div', { class: 'picks' }, radio('all', 'Everyone in the organization'), radio('some', 'Chosen classes or students'), radio('none', 'Nobody yet')), some);
    return { node, get: () => { const v = node.querySelector(`input[name=${n}]:checked`).value; return { all: v === 'all', classes: v === 'some' ? cls.filter(c => c[1].checked).map(c => c[0]) : [], people: v === 'some' ? one.get() : [] }; } };
  };
  /** A button that opens the choice under a module in a list, and saves it. */
  const assignButton = (m, B, saved) => {
    let open = null;
    const b = el('button', { type: 'button', class: 'quiet small', 'aria-expanded': 'false', 'aria-label': `Assign ${m.name}`, on: { click: () => {
      if (open) { open.remove(); open = null; b.setAttribute('aria-expanded', 'false'); return; }
      const box = assignBox(B, m.to), err = el('p', { class: 'err', role: 'alert', hidden: true });
      const save = el('button', { type: 'button', class: 'go', on: { click: async () => {
        save.disabled = true; const to = box.get(), r = await call('POST', 'assign', { id: m.id, to });
        if (r.error) { err.textContent = r.error; err.hidden = false; save.disabled = false; return; }
        m.to = to; saved();
      } } }, 'Save');
      open = el('div', { class: 'under' }, box.node, err, el('div', { class: 'row' }, save, el('button', { type: 'button', class: 'quiet', on: { click: () => b.click() } }, 'Cancel')));
      b.closest('li').append(open); b.setAttribute('aria-expanded', 'true');
    } } }, 'Assign');
    return b;
  };
  /** Admins choose the organization they look at. */
  const orgPick = (B, page) => { if (B.orgs.length < 2) return; const s = el('select', { id: 'org', on: { change: () => { location.href = page + '?org=' + encodeURIComponent(s.value); } } }, ...B.orgs.map(o => el('option', { value: o.id, selected: o.id === B.org }, o.name))); $('#picks').append(el('label', { for: 'org' }, 'Organization'), s); $('#picks').hidden = false; };
  const mail = p => el('a', { class: 'mail', href: 'mailto:' + p.email, 'aria-label': 'Email ' + p.email }, p.email);
  const person = p => p.name || p.studentId ? el('div', { class: 'person' }, p.name && el('b', {}, p.name), p.studentId && el('small', { class: 'muted' }, 'ID ' + p.studentId), mail(p)) : mail(p);
  const table = (heads, rows) => el('div', { class: 'scroll' }, el('table', { class: 'tbl' }, el('thead', {}, el('tr', {}, ...heads.map(h => el('th', { scope: 'col' }, h)))),
    el('tbody', {}, ...rows.map(r => el('tr', {}, ...r.map((c, i) => el('td', { 'data-h': heads[i], class: c?.low ? 'low' : null }, c?.low ?? c)))))));
  const fail = t => { const e = $('#err'); e.textContent = t || ''; e.hidden = !t; };
  const twice = (text, warn, fn) => { const b = el('button', { type: 'button', class: 'quiet small danger', on: { click: () => {
    if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = warn; setTimeout(() => { b.classList.remove('sure'); b.textContent = text; }, 6000); return; }
    b.disabled = true; fn(b);
  } } }, text); return b; };
  // the same shuffle for the same word, so everyone in a module gets the same quiz questions
  const seeded = word => { let h = 2166136261; for (const c of word) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const shuffle = (list, rnd = Math.random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /** Which questions of a simulator's bank a quiz step asks (positions in the bank). First and last quiz of a module share them. */
  const quizSet = (m, s, bankSize) => shuffle([...Array(bankSize).keys()], seeded(m.id + ':' + s.ref + ':' + (s.set === 'practice' ? s.id : 'pair'))).slice(0, s.n);
  const script = src => new Promise((ok, no) => { document.head.append(el('script', { src, on: { load: ok, error: no } })); });

  return { $, el, SIMS, AREAS, CATS, call, href, kind, note, time, today, day, when, pct, opened, tabs, fail, twice, called, whom, assignees, checklist, assignBox, assignButton, orgPick, mail, person, table, shuffle, quizSet, script };
})();
