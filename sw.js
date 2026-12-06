/* Bond Rewards service worker: the app opens fast and works on a weak signal.
   Pages always try the network first, so a new upload shows up straight away. */
const CACHE = "bond-rewards-v8";
const STATIC = ["icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "team-192.png", "team-512.png", "team-maskable-512.png", "team-touch-icon.png", "landing.mp4", "manifest.webmanifest"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(STATIC)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;          // never touch the Google Sheet calls
  if (e.request.mode === "navigate" || u.pathname.endsWith(".html") || u.pathname.endsWith("/")) {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(u.pathname, c)); return r; })
      .catch(() => caches.match(u.pathname).then(r => r || caches.match(u.pathname + "index.html"))));
    return;
  }
  if (e.request.headers.get("range")) return;                                      // let video seeking go straight to the network
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
