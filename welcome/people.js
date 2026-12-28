(() => {
  const $ = s => document.querySelector(s); let D = { people: [], orgs: [] }, editing = null;
  const call = async (method, body, path = 'people') => {
    try {
      const r = await fetch('/api/' + path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body && JSON.stringify(body) });
      if (r.status === 401) location.replace('/welcome/?next=/welcome/people');
      const d = await r.json(); return r.ok ? d : { error: d.error || 'Something went wrong.' };
    } catch { return { error: 'No connection. Check your internet and try again.' }; }
  };
  const err = (at, t) => { const e = $(at); e.textContent = t || ''; e.hidden = !t; };
  const show = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const day = t => show(new Date(t));
  const last = o => { const [y, m, d] = o.endsOn.split('-').map(Number); return new Date(y, m - 1, d); };   // a calendar day, the same in every time zone
  const over = o => o.endsOn && new Date().setHours(0, 0, 0, 0) > last(o);
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const button = (text, cls, fn, name) => { const b = el('button', text, cls); b.type = 'button'; if (name) b.setAttribute('aria-label', name); b.onclick = () => fn(b); return b; };
  const twice = (text, warn, name, fn) => button(text, 'quiet danger', async x => {
    if (!x.classList.contains('sure')) { x.classList.add('sure'); x.textContent = warn; setTimeout(() => { x.classList.remove('sure'); x.textContent = text; }, 6000); return; }
    x.disabled = true; fn();
  }, name);
  const options = (sel, first, keep = sel.value) => { sel.replaceChildren(...[...first, ...D.orgs.map(o => [o.id, o.name])].map(([v, t]) => new Option(t, v))); sel.value = keep; if (sel.selectedIndex < 0) sel.selectedIndex = 0; };

  function edit(o) {
    editing = o; err('#orgerr'); $('#org').hidden = false; $('#orgt').textContent = o ? 'Edit ' + o.name : 'New organization';
    $('#oname').value = o ? o.name : ''; $('#oseats').value = o && o.seats || ''; $('#oends').value = o && o.endsOn || ''; $('#oname').focus();
  }
  function drawOrgs() {
    $('#none').hidden = D.orgs.length > 0;
    $('#orglist').replaceChildren(...D.orgs.map(o => {
      const n = D.people.filter(p => p.orgId === o.id).length, li = el('li'), who = el('div'), row = el('div', '', 'row');
      who.append(el('b', o.name), el('small', [o.seats ? `${n} of ${o.seats} seats used` : n === 1 ? '1 person' : n + ' people', over(o) ? 'Access ended ' + show(last(o)) : o.endsOn ? 'Access until ' + show(last(o)) : 'No end date'].join('. ')));
      row.append(button('Edit', 'quiet', () => edit(o), 'Edit ' + o.name),
        button('Show people', 'quiet', () => { $('#only').value = o.id; $('#find').value = ''; draw(); $('#count').scrollIntoView(); }, 'Show people in ' + o.name));
      if (!n) row.append(twice('Remove', 'Tap again to remove', '', async () => { err('#orgerr', (await call('DELETE', { id: o.id }, 'orgs')).error); load(); }));
      li.append(who, row); return li;
    }));
    options($('#to'), [['', 'No organization']]);
    options($('#only'), [['*', 'Everyone'], ['', 'No organization']]);
  }
  function draw() {
    const q = $('#find').value.trim().toLowerCase(), only = $('#only').value;
    const rows = D.people.filter(p => [p.email, p.name, p.studentId].some(t => t.toLowerCase().includes(q)) && (only === '*' || (p.orgId || '') === only));
    $('#count').textContent = rows.length === 1 ? '1 person' : rows.length + ' people';
    $('#list').replaceChildren(...rows.map(p => {
      const li = el('li'), who = el('div'), row = el('div', '', 'row');
      const s = el('small', (p.role === 'admin' ? 'Admin. ' : '') + (p.instructor ? 'Instructor. ' : '') + (p.lastSignIn ? 'Last signed in ' + day(p.lastSignIn) : 'Has not signed in yet'));
      who.append(el('b', p.name || p.email), ...(p.name || p.studentId ? [el('small', [p.name && p.email, p.studentId && 'ID ' + p.studentId].filter(Boolean).join(' · '))] : []), s); li.append(who, row);
      if (D.orgs.length) {
        const o = el('select'); o.setAttribute('aria-label', 'Organization of ' + p.email); options(o, [['', 'No organization']], p.orgId || '');
        o.onchange = async () => { o.disabled = true; err('#perr', (await call('PATCH', { id: p.id, orgId: o.value || null })).error); load(); };
        row.append(o);
      }
      // an instructor builds modules and sees results for their own organization; admins can for every organization
      if (p.role !== 'admin' && (p.orgId || p.instructor)) row.append(button(p.instructor ? 'Remove as instructor' : 'Make instructor', 'quiet', async x => { x.disabled = true; err('#perr', (await call('PATCH', { id: p.id, instructor: !p.instructor })).error); load(); }, (p.instructor ? 'Remove as instructor: ' : 'Make instructor: ') + p.email));
      if (p.id === D.me) { s.textContent += '. This is you'; return li; }
      row.append(
        button(p.role === 'admin' ? 'Remove as admin' : 'Make admin', 'quiet', async x => { x.disabled = true; err('#perr', (await call('PATCH', { id: p.id, role: p.role === 'admin' ? 'member' : 'admin' })).error); load(); }),
        twice('Remove', 'Tap again: erases their progress', '', async () => { err('#perr', (await call('DELETE', { id: p.id })).error); load(); }));
      return li;
    }));
  }
  async function load() { const d = await call('GET'); if (d.error) return err('#perr', d.error); D = d; drawOrgs(); draw(); }
  $('#site').textContent = location.host;
  $('#find').oninput = $('#only').onchange = draw;
  $('#new').onclick = () => edit(null);
  $('#cancel').onclick = () => { $('#org').hidden = true; err('#orgerr'); $('#new').focus(); };
  $('#org').onsubmit = async e => {
    e.preventDefault(); const b = $('#org .go'); b.disabled = true;
    const r = await call(editing ? 'PATCH' : 'POST', { id: editing ? editing.id : undefined, name: $('#oname').value, seats: $('#oseats').value ? Number($('#oseats').value) : null, endsOn: $('#oends').value || null }, 'orgs');
    b.disabled = false; err('#orgerr', r.error); if (r.error) return;
    $('#org').hidden = true; await load(); if (!editing) $('#to').value = r.id;   // its people are usually added next
  };
  $('#add').onsubmit = async e => {
    e.preventDefault(); const b = $('#add button'); b.disabled = true;
    // "Name <a@b.edu>; c@d.edu" as copied from a mail program works too
    const emails = $('#emails').value.split(/[\s,;]+/).map(x => x.replace(/^[<("']+|[>)"'.]+$/g, '')).filter(x => x.includes('@'));
    const r = emails.length ? await call('POST', { emails, orgId: $('#to').value || null }) : { error: 'No email address found.' };
    b.disabled = false; const p = $('#said'); p.hidden = false; p.className = r.error || r.bad.length || r.elsewhere.length ? 'err' : 'ok';
    p.textContent = r.error || [`Added ${r.added}.`, r.joined ? `${r.joined} already on the list, now in this organization.` : '', r.already ? `${r.already} already on the list.` : '',
      r.elsewhere.length ? 'Left in another organization: ' + r.elsewhere.join(', ') + '.' : '', r.bad.length ? 'Not valid: ' + r.bad.join(', ') : ''].filter(Boolean).join(' ');
    if (!r.error) { $('#emails').value = r.bad.join('\n'); load(); }
  };
  load();
})();
