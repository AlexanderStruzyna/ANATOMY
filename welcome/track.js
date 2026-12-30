// Counts the time a person spends on one step of a class module and tells the account when the step is finished.
// accounts/src/index.js adds this script to a simulator or case page only when its address has "work=<module>.<step>";
// the quiz page loads it itself. Time counts only while the page is in front and in use: it pauses after 2 idle minutes.
// With "preview=1" (an instructor trying the module) nothing is sent.
(() => {
  if (window.top !== window) return;
  const q = new URLSearchParams(location.search), id = q.get('work') || '';
  if (!/^[a-z0-9]{1,16}\.[a-z0-9]{1,16}$/.test(id)) return;
  const preview = q.get('preview') === '1', IDLE = 120000;
  const back = preview ? '/welcome/classes?preview=' + id.split('.')[0] : '/welcome/classes';
  let unsent = 0, used = Date.now(), off = preview, finished = false;

  const act = () => { used = Date.now(); };
  const hook = w => { for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll']) w.addEventListener(e, act, { passive: true, capture: true }); };
  hook(window);
  const hooked = new WeakSet();   // a simulator inside a frame (the case page) counts as use of this page
  const frames = () => { for (const f of document.querySelectorAll('iframe')) { try { const d = f.contentDocument; if (d && !hooked.has(d)) { hooked.add(d); hook(f.contentWindow); } } catch { /* another site's frame */ } } };

  async function send(extra = {}) {
    if (off) return false;
    const seconds = Math.min(unsent, 300); unsent -= seconds;
    try {
      const r = await fetch('/api/step', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ work: id, seconds, ...extra }) });
      if (r.status === 401 || r.status === 403 || r.status === 404) off = true;   // signed out, or the step is not this person's to record
      else if (!r.ok) unsent += seconds;
      return r.ok;
    } catch { unsent += seconds; return false; }
  }
  setInterval(() => {
    frames();
    if (document.visibilityState === 'visible' && Date.now() - used < IDLE) unsent++;
    if (unsent >= 20) send();
  }, 1000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && unsent) send(); });
  addEventListener('pagehide', () => { if (unsent) send(); });
  send({ start: true });

  /** Marks the step finished. result: {score, total, detail} for a case or quiz, nothing for a simulator. True when saved (or in a preview). */
  // how far this browser has come in the step, for the colored circles on the modules page; a preview keeps its own, and none of it is sent
  const KEY = (preview ? 'pstep:' : 'step:') + id;
  const mark = (p, fin) => { try { const was = JSON.parse(localStorage.getItem(KEY) || '{}'); localStorage.setItem(KEY, JSON.stringify({ p: Math.max(was.p || 0, p), done: !!(was.done || fin) })); } catch { /* private window */ } };
  /** Tells how far the person has come: part i of n. */
  const at = (i, n) => { if (n > 0) mark(Math.max(0, Math.min(100, Math.round(i * 100 / n))), false); };
  const done = async (result = {}) => { finished = true; mark(100, true); if (preview) return true; let ok = await send({ done: true, ...result }); if (!ok && !off) ok = await send({ done: true, ...result }); return ok; };
  window.ANATOMY_STEP = { id, preview, back, done, at };

  // what the person sees
  const path = location.pathname;
  if (path.startsWith('/welcome/')) return;   // the quiz page has its own words
  document.addEventListener('DOMContentLoaded', () => {
    if (path.startsWith('/institution/')) {   // the case page has a header with room for this
      const s = document.querySelector('header .sample'), a = document.querySelector('header .all');
      if (s) s.textContent = preview ? 'Preview: nothing is saved' : 'Class step: results go to your instructor';
      if (a) { a.textContent = 'Back to modules'; a.href = back; }
      return;
    }
    // a simulator: a small bar that can be folded away
    const box = document.createElement('div'), btn = (text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = fn; b.style.cssText = 'font:600 14px/1 Inter,system-ui,sans-serif;min-height:36px;padding:0 12px;border-radius:9px;border:1px solid #54616b;background:#14181c;color:#f3f6f8;cursor:pointer'; return b; };
    box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Class step');
    box.style.cssText = 'position:fixed;z-index:2147483000;left:8px;right:8px;bottom:max(10px,env(safe-area-inset-bottom));margin:0 auto;width:fit-content;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;padding:8px 10px;border-radius:14px;background:#0a0b0d;border:1px solid #3a444d;box-shadow:0 6px 24px rgba(0,0,0,.5);color:#f3f6f8;font:500 14px/1.3 Inter,system-ui,sans-serif';
    const say = document.createElement('span'); say.textContent = preview ? 'Preview: nothing is saved' : 'Class step';
    const fin = btn(preview ? 'Back to the preview' : 'Mark as done', async () => {
      if (preview) mark(100, true);
      if (preview || finished) { location.href = back; return; }
      fin.disabled = true; const ok = await done(); fin.disabled = false;
      if (ok) { say.textContent = 'Done. Saved for your instructor.'; fin.textContent = 'Back to modules'; fin.style.background = '#54cfe6'; fin.style.color = '#07171c'; fin.style.borderColor = '#54cfe6'; leave.hidden = true; }
      else { finished = false; say.textContent = 'Could not save. Check your internet and try again.'; }
    });
    const leave = btn('Back to modules', () => { location.href = back; }); leave.hidden = preview;
    const fold = btn('Hide', () => { const small = fold.textContent === 'Hide'; say.hidden = fin.hidden = small; leave.hidden = small || preview || finished; fold.textContent = small ? 'Class step' : 'Hide'; });
    box.append(say, fin, leave, fold); document.body.append(box);
    if (innerWidth < 600) fold.click();   // on a phone it starts folded, so it covers nothing
  });
})();
