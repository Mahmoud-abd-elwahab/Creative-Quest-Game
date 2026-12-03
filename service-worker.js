// Retire only the v0.4 worker and its own cache, not other apps on this origin.
// The new shell at /play/ does not require or register a service worker.
const OLD_CACHE = 'creative-quest-adventure-v04';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await caches.delete(OLD_CACHE);
    await self.clients.claim();
    await self.registration.unregister();
  })());
});
