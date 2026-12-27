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
    if (d.role === 'admin') { $('#ppl').hidden = false; $('#del').hidden = true; }
  }).catch(() => fail('.panel', 'No connection. Check your internet and reload.'));
  const out = everywhere => async e => {
    e.target.disabled = true;
    try {
      const me = await call('/api/me', 'GET');
      if (me.status === 401) return location.replace('/welcome/');
      // progress not sent yet is sent before this browser's copy is cleared
      if (await window.ANATOMY_SYNC() && (await call('/api/signout', 'POST', { everywhere })).ok) return wipe();
    } catch { /* told below */ }
    e.target.disabled = false; fail('.panel', 'Could not sign out. Check your internet and try again.');
  };
  $('#out').onclick = out(false); $('#all').onclick = out(true);
  $('#rm').onclick = async e => {
    const b = e.target;
    if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Tap again to delete everything'; setTimeout(() => { b.classList.remove('sure'); b.textContent = 'Delete my account'; }, 6000); return; }
    b.disabled = true;
    try { const r = await call('/api/me', 'DELETE'); if (r.ok) return wipe(); fail('#del', (await r.json()).error); } catch { fail('#del', 'No connection. Nothing was deleted.'); }
    b.disabled = false;
  };
})();
