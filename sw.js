// Offline cache for the ANATOMY simulators: a simulator opened once opens again almost instantly, even with a weak
// signal. Pages (HTML) always try the network first, so updates show straight away. Files with a ?v= stamp (models, scripts)
// come from the cache and are checked again at most every 6 hours, quietly, after the page has loaded: a new page asks for
// new stamps anyway. Scripts without a stamp ask the network first (a quick "not changed" answer), so they always match the
// page. When a file is cached, older copies of the same path with another ?v= are dropped.
// 2026-12-27: saved pictures renewed once (a belly scan was replaced under the same name).
// Runs on github.io and on the private Cloudflare address; Cloudflare's own sign-in paths (/cdn-cgi/) are never touched,
// nor are the sign-in, account and saved-progress paths of the version with accounts (/api/, /welcome/), nor the pages for institutions (/institution/).
const CACHE = 'anatomy-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  const c = await caches.open(CACHE);   // pictures keep their names when a better one replaces them: drop the saved copies once per new version of this file
  for (const r of await c.keys()) if (/\/img\/.*\.(jpe?g|png|webp)$/.test(new URL(r.url).pathname)) await c.delete(r);
  await self.clients.claim();
})()));
async function put(req, res) {
  const c = await caches.open(CACHE), u = new URL(req.url);
  for (const k of await c.keys(req, {ignoreSearch: true})) { const ku = new URL(k.url); if (ku.pathname === u.pathname && ku.search !== u.search) c.delete(k); }
  await c.put(req, res);
}
self.addEventListener('message', e => {
  const urls = (e.data && e.data.cache) || [];
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const u of urls) {
      if (new URL(u).origin !== location.origin || /\/sw\.js/.test(u) || await c.match(u)) continue;
      try { const res = await fetch(u, {cache: 'force-cache'}); if (res.ok && res.type === 'basic') await put(new Request(u), res); } catch (err) { /* skip */ }
    }
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin || req.headers.has('range') || u.pathname.endsWith('/sw.js') || /^\/(cdn-cgi|api|welcome|institution|school)\//.test(u.pathname)) return;
  const page = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (page) {
    e.respondWith(fetch(req).then(res => { if (res.ok && res.type === 'basic' && !res.redirected) e.waitUntil(put(req, res.clone()).catch(() => {})); return res; })
      .catch(async () => (await caches.match(req, {ignoreSearch: true})) || Response.error()));
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(req);
    const load = async r => { const res = await fetch(r); if (res.ok && res.type === 'basic') e.waitUntil(put(req, res.clone()).catch(() => {})); return res; };
    if (!hit) return load(req);
    const stamped = u.searchParams.has('v');
    if (!stamped && /\.(js|json)$/.test(u.pathname) && !/\.min\.js$|OrbitControls/.test(u.pathname)) {
      const net = load(req); e.waitUntil(net.catch(() => {}));
      return Promise.race([net.catch(() => hit), new Promise(r => setTimeout(r, 3000, hit))]);   // weak signal: use the copy
    }
    if (Date.now() - Date.parse(hit.headers.get('date') || 0) > 6 * 36e5 || !hit.headers.get('date')) e.waitUntil(later(() => load(req)));
    return hit;
  })());
});
// quiet checks: start 4 s after the last request, two at a time
let queue = [], timer = 0;
function later(job) {
  return new Promise(done => { queue.push(() => job().catch(() => {}).then(done)); clearTimeout(timer); timer = setTimeout(() => { const run = () => { const j = queue.shift(); if (j) j().then(run); }; run(); run(); }, 4000); });
}
