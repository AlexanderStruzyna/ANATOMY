// Offline cache for the ANATOMY simulators: a simulator opened once opens again almost instantly, even with a weak
// signal. Pages (HTML) always try the network first, so updates show straight away; every other file (models, scripts,
// images) comes from the cache and is refreshed in the background. Files carry ?v= stamps, so a new page asks for new
// files. When a file is cached, older copies of the same path with another ?v= are dropped.
const CACHE = 'anatomy-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
async function put(req, res) {
  const c = await caches.open(CACHE), u = new URL(req.url);
  for (const k of await c.keys()) { const ku = new URL(k.url); if (ku.pathname === u.pathname && ku.search !== u.search) c.delete(k); }
  await c.put(req, res);
}
self.addEventListener('message', e => {
  const urls = (e.data && e.data.cache) || [];
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const u of urls) {
      if (new URL(u).origin !== location.origin || /\/sw\.js/.test(u) || await c.match(u)) continue;
      try { const res = await fetch(u); if (res.ok && res.type === 'basic') await put(new Request(u), res); } catch (err) { /* skip */ }
    }
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin || req.headers.has('range') || u.pathname.endsWith('/sw.js')) return;
  const page = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (page) {
    e.respondWith(fetch(req).then(res => { if (res.ok) put(req, res.clone()); return res; })
      .catch(async () => (await caches.match(req, {ignoreSearch: true})) || Response.error()));
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(req);
    const net = fetch(req).then(res => { if (res.ok && res.type === 'basic') e.waitUntil(put(req, res.clone())); return res; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })());
});
