---
permalink: /sw.js
---
// Public site only: replaces the simulators' offline cache (root sw.js) on browsers that visited before the simulators
// were taken off this address. Clears the saved copies, then removes itself.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('anatomy')) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({type: 'window'})) c.navigate(c.url).catch(() => {});
})()));
