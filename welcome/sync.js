// Saves study progress to the signed-in person's account (web version with accounts only; see accounts/README.md).
// The simulators keep reading and writing this browser's storage as they always did. accounts/src/index.js puts this
// script first on every page, so newer progress from another device is in place before the simulator reads it.
// Each saved item has a number (rev) that goes up on every save. This browser remembers the number and the text it last
// had in common with the account, so it can tell which side changed; if both did, the two are combined.
(() => {
  const SAVED = /^(examx:[\w-]{1,40}(:opt)?|qzStats|qzPos|qzN|simOrder|simFavs|mix\.practice|vf:.{1,120})$/;
  const parse = t => { try { return JSON.parse(t); } catch { return null; } };
  const isMap = o => !!o && typeof o === 'object' && !Array.isArray(o);

  /** Combines two copies of one item that changed on two devices. a = this browser's, b = the account's. */
  function combine(key, a, b) {
    const x = parse(a), y = parse(b);
    if (!isMap(x) || !isMap(y)) return a;
    if (key === 'examx:srs') {   // review deck: keep every card, the more recently answered copy of each
      const out = { ...y };
      for (const k in x) { const p = x[k], q = y[k]; out[k] = !q || (p.m || 0) > (q.m || 0) || ((p.m || 0) === (q.m || 0) && (p.d || 0) >= (q.d || 0)) ? p : q; }
      return JSON.stringify(out);
    }
    if (/^examx:[\w-]+$/.test(key)) {   // exam record: per question the copy answered more often, all exams
      const s = { ...y.s }; for (const k in x.s) if (!s[k] || x.s[k][0] >= s[k][0]) s[k] = x.s[k];
      const h = new Map(); for (const e of [...(y.h || []), ...(x.h || [])]) h.set(e.d + ':' + e.n + ':' + e.c, e);
      return JSON.stringify({ ...y, ...x, s, m: { ...y.m, ...x.m }, h: [...h.values()].sort((p, q) => p.d - q.d).slice(-40) });
    }
    if (key === 'qzStats') {   // [right, asked] per topic: keep the larger
      const out = { ...y }; for (const k in x) if (!out[k] || x[k][1] >= out[k][1]) out[k] = x[k];
      return JSON.stringify(out);
    }
    return a;
  }
  if (typeof document === 'undefined') { globalThis.ANATOMY_COMBINE = combine; return; }

  const me = document.currentScript, uid = me.dataset.u, LS = localStorage;
  window.ANATOMY_ACCOUNT = true;   // the simulators say "saved to your account" instead of "on this device"
  if (window.top !== window) return;
  const put = (k, v) => { try { LS.setItem(k, v); return true; } catch { return false; } };
  const keys = () => { const o = []; for (let i = 0; i < LS.length; i++) if (SAVED.test(LS.key(i))) o.push(LS.key(i)); return o; };
  const hash = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return t.length + '.' + h; };

  // someone else's browser data never mixes into this account
  try { if (LS.getItem('acct:user') && LS.getItem('acct:user') !== uid) LS.clear(); } catch { return; }
  put('acct:user', uid);
  let state = parse(LS.getItem('acct:state')) || { rev: 0, items: {} };   // items: key -> [rev, hash of the common copy]
  const keep = () => put('acct:state', JSON.stringify(state));
  const changed = (k, v) => !state.items[k] || state.items[k][1] !== hash(v);

  // 1. before the page starts: fetch what other devices saved. Waits only when there is something newer.
  function take(items) {
    for (const { key, value, rev } of items) {
      const mine = LS.getItem(key), known = state.items[key];
      if (rev > state.rev) state.rev = rev;
      if (known && known[0] >= rev) continue;
      if (mine === null || mine === value || !changed(key, mine)) { if (put(key, value)) state.items[key] = [rev, hash(value)]; }
      else if (put(key, combine(key, mine, value))) state.items[key] = [rev, hash(value)];   // still differs, so it is sent back below
    }
    keep();
  }
  if (+me.dataset.rev > state.rev) {
    try {
      const x = new XMLHttpRequest(); x.open('GET', '/api/progress?since=' + state.rev, false); x.send();
      const d = x.status === 200 && parse(x.responseText); if (d && d.user === uid) take(d.items);
    } catch { /* offline: this browser's copy is used, and it is combined next time */ }
  }

  // 2. while the page is open: send what changed
  let running = null, stop = false;
  const send = () => running || (running = sendAll().finally(() => { running = null; }));
  /** True when everything on this page is safely in the account. */
  async function sendAll() {
    if (stop) return false;
    let ok = true;
    try {
      for (const k of keys()) {
        let v = LS.getItem(k); if (v === null || !changed(k, v)) continue;
        let base = state.items[k] ? state.items[k][0] : 0, clash = false;
        for (let i = 0; i < 4; i++) {
          const text = v, r = await fetch('/api/progress', { method: 'PUT', keepalive: text.length < 15000, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key: k, value: text, base }) });
          if (r.status === 401) { stop = true; return false; }
          const d = await r.json();
          if (r.status === 409) { clash = true; base = d.rev; v = combine(k, text, d.value); if (v === d.value) break; if (i === 3) ok = false; continue; }
          if (!r.ok) { ok = false; break; }
          // after a clash the open simulator does not know the combined copy yet, so it is only picked up on the next page
          if (!clash) { state.items[k] = [d.rev, hash(text)]; if (d.rev === state.rev + 1) state.rev = d.rev; keep(); }
          break;
        }
      }
    } catch { ok = false; }
    return ok;
  }
  setInterval(send, 10000);
  addEventListener('load', () => setTimeout(send, 1500));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') send(); });
  addEventListener('pagehide', send);
  setTimeout(() => fetch('/api/me').then(r => { if (r.status === 401) location.reload(); }).catch(() => {}), 4000);   // keeps the sign-in alive; signed out elsewhere: back to the welcome page
  window.ANATOMY_SYNC = send;

  // 3. on the front page: Classes beside the title, on the right. Only EVBOhealth admins also get the way to their admin page, and only here: the class pages have no link to it.
  if (location.pathname === '/' || location.pathname === '/index.html') document.addEventListener('DOMContentLoaded', () => {
    const h1 = document.querySelector('main h1'); if (!h1) return;
    const css = document.createElement('style'), row = document.createElement('div'), nav = document.createElement('nav');
    css.textContent = '#titlerow{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 12px;margin:0 0 8px}#titlerow h1{margin:0}#titlerow nav{display:flex;flex-wrap:wrap;gap:8px}'
      + '#titlerow a{display:inline-flex;align-items:center;min-height:40px;box-sizing:border-box;padding:0 16px;border-radius:10px;border:1px solid #e8e8e8;background:#000;color:#fff;text-decoration:none;font-weight:600;font-size:15px}'
      + '#titlerow a:hover,#titlerow a:focus-visible,#titlerow a:active{border-color:#5cc8de}@media(max-width:760px){#titlerow{margin-top:26px}}';   // narrow: below the Simulators button in the corner
    document.head.append(css); row.id = 'titlerow'; nav.setAttribute('aria-label', 'Classes');
    for (const [t, h] of [['Classes', '/welcome/classes'], ...(me.dataset.role === 'admin' ? [['EVBOhealth admin', '/welcome/admin']] : [])]) {
      const a = document.createElement('a'); a.href = h; a.textContent = t; nav.append(a);
    }
    h1.replaceWith(row); row.append(h1, nav);
  });
})();
