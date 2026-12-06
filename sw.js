// Network first, cache as fallback, so the directory still opens with no signal
// and a new version shows up as soon as there is one.
const CACHE = "gs-elder-v1";
const SHELL = ["./", "index.html", "mark.png", "apple-touch-icon.png", "icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const key = u.pathname.endsWith("data.enc.json") ? new Request(u.origin + u.pathname) : e.request;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); }
    return r;
  }).catch(() => caches.match(key, { ignoreSearch: true })));
});
