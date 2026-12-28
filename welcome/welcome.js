// Sign-in on the welcome page: email, then the 6-digit code.
(() => {
  const $ = s => document.querySelector(s), ask = $('#ask'), enter = $('#enter');
  let email = '', home = '/';
  const post = async (path, body) => {
    try {
      const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({}));
      if (d.home) home = d.home;
      return r.ok ? null : d.error || 'Something went wrong. Please try again.';
    } catch { return 'No connection. Check your internet and try again.'; }
  };
  const tell = (form, text) => { const e = form.querySelector('.err'); e.textContent = text || ''; e.hidden = !text; };
  const busy = (form, on) => form.querySelectorAll('button').forEach(b => { b.disabled = on; });
  const next = () => {
    try { const u = new URL(new URLSearchParams(location.search).get('next') || home, location.origin); if (u.origin === location.origin && !/^\/welcome(\/(index(\.html)?)?)?$/.test(u.pathname)) return u.href; } catch { /* home */ }
    return home;
  };
  const show = step => { ask.hidden = step !== 'ask'; enter.hidden = step !== 'enter'; tell(ask); tell(enter); };

  ask.addEventListener('submit', async e => {
    e.preventDefault(); tell(ask); busy(ask, true);
    email = $('#email').value.trim();
    const bad = await post('/api/code', { email });
    busy(ask, false);
    if (bad) return tell(ask, bad);
    $('#to').textContent = email; $('#code').value = ''; show('enter'); $('#code').focus();
  });
  enter.addEventListener('submit', async e => {
    e.preventDefault(); tell(enter); busy(enter, true);
    const bad = await post('/api/signin', { email, code: $('#code').value });
    if (!bad) return location.replace(next());
    busy(enter, false); tell(enter, bad); $('#code').select();
  });
  $('#code').addEventListener('input', e => { if (e.target.value.replace(/\D/g, '').length === 6 && !enter.querySelector('button').disabled) enter.requestSubmit(); });
  $('#again').addEventListener('click', async () => {
    busy(enter, true); const bad = await post('/api/code', { email }); busy(enter, false);
    tell(enter, bad || 'A new code is on its way. The old one no longer works.'); $('#code').value = ''; $('#code').focus();
  });
  $('#other').addEventListener('click', () => { show('ask'); $('#email').focus(); });
})();
