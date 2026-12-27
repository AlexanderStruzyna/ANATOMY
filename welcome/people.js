(() => {
  const $ = s => document.querySelector(s); let D = { people: [] };
  const call = async (method, body) => {
    try {
      const r = await fetch('/api/people', { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body && JSON.stringify(body) });
      if (r.status === 401) location.replace('/welcome/?next=/welcome/people');
      const d = await r.json(); return r.ok ? d : { error: d.error || 'Something went wrong.' };
    } catch { return { error: 'No connection. Check your internet and try again.' }; }
  };
  const err = t => { const e = $('.err'); e.textContent = t || ''; e.hidden = !t; };
  const day = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const button = (text, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.onclick = () => fn(b); return b; };
  function draw() {
    const q = $('#find').value.trim().toLowerCase(), rows = D.people.filter(p => p.email.includes(q));
    $('#count').textContent = D.people.length === 1 ? '1 person' : D.people.length + ' people';
    $('#list').replaceChildren(...rows.map(p => {
      const li = document.createElement('li'), who = document.createElement('div'), b = document.createElement('b'), s = document.createElement('small'), row = document.createElement('div');
      b.textContent = p.email; row.className = 'row';
      s.textContent = (p.role === 'admin' ? 'Admin. ' : '') + (p.lastSignIn ? 'Last signed in ' + day(p.lastSignIn) : 'Has not signed in yet');
      who.append(b, s); li.append(who, row);
      if (p.id === D.me) { s.textContent += '. This is you'; return li; }
      row.append(
        button(p.role === 'admin' ? 'Remove as admin' : 'Make admin', 'quiet', async x => { x.disabled = true; const r = await call('PATCH', { id: p.id, role: p.role === 'admin' ? 'member' : 'admin' }); err(r.error); load(); }),
        button('Remove', 'quiet danger', async x => {
          if (!x.classList.contains('sure')) { x.classList.add('sure'); x.textContent = 'Tap again: erases their progress'; setTimeout(() => { x.classList.remove('sure'); x.textContent = 'Remove'; }, 6000); return; }
          x.disabled = true; const r = await call('DELETE', { id: p.id }); err(r.error); load();
        }));
      return li;
    }));
  }
  async function load() { const d = await call('GET'); if (d.error) return err(d.error); D = d; draw(); }
  $('#site').textContent = location.host;
  $('#find').oninput = draw;
  $('#add').onsubmit = async e => {
    e.preventDefault(); const b = $('#add button'); b.disabled = true;
    // "Name <a@b.edu>; c@d.edu" as copied from a mail program works too
    const emails = $('#emails').value.split(/[\s,;]+/).map(x => x.replace(/^[<("']+|[>)"'.]+$/g, '')).filter(x => x.includes('@'));
    const r = emails.length ? await call('POST', { emails }) : { error: 'No email address found.' };
    b.disabled = false; const p = $('#said'); p.hidden = false; p.className = r.error || r.bad.length ? 'err' : 'ok';
    p.textContent = r.error || [`Added ${r.added}.`, r.already ? `${r.already} already on the list.` : '', r.bad.length ? 'Not valid: ' + r.bad.join(', ') : ''].filter(Boolean).join(' ');
    if (!r.error) { $('#emails').value = r.bad.join('\n'); load(); }
  };
  load();
})();
