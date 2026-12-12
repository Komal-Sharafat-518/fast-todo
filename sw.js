// Serve saved files instantly, then refresh the saved copy in the background.
const CACHE = 'todo-v1';
const FILES = ['./', 'index.html', 'active.html', 'done.html', 'stats.html', 'settings.html', 'style.css', 'app.js'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const fresh = caches.open(CACHE).then(async cache => {
    const res = await fetch(e.request);
    if (res.ok && !res.redirected) await cache.put(e.request, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(e.request).then(hit => hit || fresh));
});
