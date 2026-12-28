// The Organization page: the person's institution, name and ID, and signing out. The same page for everyone. The EVBOhealth admin page (admin.html) uses the sign-out part.
(() => {
  const $ = s => document.querySelector(s);
  const call = (path, method, body) => fetch(path, { method, headers: method === 'GET' ? {} : { 'content-type': 'application/json' }, body: method === 'GET' ? undefined : JSON.stringify(body || {}) });
  const fail = (at, t) => { const e = $(at + ' .err'); e.textContent = t; e.hidden = false; };
  // a shared computer must not keep the last person's answers or saved pages
  const wipe = async () => {
    try { localStorage.clear(); sessionStorage.clear(); } catch { /* storage blocked */ }
    try { for (const k of await caches.keys()) await caches.delete(k); } catch { /* no offline copy */ }
    location.replace('/welcome/');
  };
  call('/api/me', 'GET').then(async r => {
    if (r.status === 401) return location.replace('/welcome/');
    const d = await r.json(); $('#who').textContent = d.email;
    if (!$('#me')) return;
    $('#del').hidden = d.role === 'admin';   // an admin can only be removed by another admin
    const o = d.org, day = o?.endsOn && new Date(...o.endsOn.split('-').map((x, i) => x - (i === 1))).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    $('#oname').textContent = o ? o.name : 'No organization yet';
    $('#about').textContent = o ? `You are ${d.staff ? 'an instructor' : 'a student'} here${d.classes.length ? ', in ' + d.classes.join(' and ') : ''}.` + (day ? ` Your access lasts through ${day}.` : '') : 'Your email is not linked to an institution. Every simulator is open for you to use on your own.';
    $('#name').value = d.name; $('#sid').value = d.studentId; $('#idbox').hidden = !o;
    $('#seen').textContent = o ? 'Your instructors see your name and ID, what you finish in your modules, your quiz scores and first answers, and the time on each step. Practice outside the modules stays private.' : 'Your study progress stays private.';
  }).catch(() => fail('#leave', 'No connection. Check your internet and reload.'));
  if ($('#me')) $('#me').onsubmit = async e => {
    e.preventDefault(); const b = $('#me .go'), p = $('#said'); b.disabled = true; p.hidden = true;
    let error = 'No connection. Check your internet and try again.';
    try { const r = await call('/api/me', 'PATCH', { name: $('#name').value, studentId: $('#sid').value }), d = await r.json(); error = r.ok ? '' : d.error; if (r.ok) { $('#name').value = d.name; $('#sid').value = d.studentId; } } catch { /* told below */ }
    b.disabled = false; p.className = error ? 'err' : 'ok'; p.textContent = error || 'Saved.'; p.hidden = false;
  };
  const out = everywhere => async e => {
    e.target.disabled = true;
    try {
      const me = await call('/api/me', 'GET');
      if (me.status === 401) return location.replace('/welcome/');
      // progress not sent yet is sent before this browser's copy is cleared
      if (await window.ANATOMY_SYNC() && (await call('/api/signout', 'POST', { everywhere })).ok) return wipe();
    } catch { /* told below */ }
    e.target.disabled = false; fail('#leave', 'Could not sign out. Check your internet and try again.');
  };
  $('#out').onclick = out(false); $('#all').onclick = out(true);
  if ($('#rm')) $('#rm').onclick = async e => {
    const b = e.target;
    if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Tap again to delete everything'; setTimeout(() => { b.classList.remove('sure'); b.textContent = 'Delete my information'; }, 6000); return; }
    b.disabled = true;
    try { const r = await call('/api/me', 'DELETE'); if (r.ok) return wipe(); fail('#del', (await r.json()).error); } catch { fail('#del', 'No connection. Nothing was deleted.'); }
    b.disabled = false;
  };
})();
