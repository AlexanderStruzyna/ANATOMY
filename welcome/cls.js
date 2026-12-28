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
  const CATS = Object.values(SIMS).map(s => s[0]);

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
    const [sim, id] = s.ref.split(':');
    return sim === 'musculoskeletal' ? `/${sim}/?${w}#${encodeURIComponent(id)}` : `/${sim}/?case=${encodeURIComponent(id)}&${w}`;
  };
  const kind = s => s.kind === 'case' ? 'Case with questions' : s.kind === 'sim' ? 'Simulator' : s.kind === 'simcase' ? 'Case' : `${s.n} questions`;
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
    t.replaceChildren(...[['learn', 'Assigned modules', 'classes'], ['build', 'Build modules', 'builder' + q], ['results', 'Results', 'results' + q]].map(([k, text, h]) => el('a', { href: h, 'aria-current': k === on ? 'page' : null }, text)));
  };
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

  return { $, el, SIMS, CATS, call, href, kind, note, time, today, day, when, pct, opened, tabs, fail, twice, shuffle, quizSet, script };
})();
