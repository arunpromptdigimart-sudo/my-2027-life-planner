/* Optional helper: lets the planner open with no internet after the first visit.
   Keep it in the same folder as the planner. It stores only the planner page, never your data. */
const CACHE = 'my-2027-life-planner';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => {
  if (e.data === 'keep' && e.source) e.waitUntil(caches.open(CACHE).then(c => c.add(new Request(key(e.source.url), {cache: 'reload'}))).catch(() => {}));
});
const key = url => { const u = new URL(url); return u.origin + u.pathname; };
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), k = key(e.request.url);
    const saved = await c.match(k), stop = new AbortController(), t = saved && setTimeout(() => stop.abort(), 5000); /* a weak signal must not keep you waiting */
    try {
      const r = await fetch(k, {cache: 'no-cache', credentials: 'same-origin', signal: stop.signal}); /* always asks for the newest version */
      if (r.status >= 500 && saved) return saved;
      if (r.redirected) return Response.redirect(r.url);
      if (r.ok) await c.put(k, r.clone());
      return r;
    } catch (err) {
      return saved || Response.error();
    } finally { clearTimeout(t); }
  })());
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({type: 'window'}).then(w => w[0] ? w[0].focus() : self.clients.openWindow('./'))); });
