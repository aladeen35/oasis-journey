// Offline support: the files needed to start are stored at install time; everything else the player has opened
// (tales, models, textures, sounds, book pages) is kept as it is used. The page itself is always asked for fresh
// when there is a connection, so an update reaches the player the next time the game is opened.
const VERSION = "__VERSION__", CORE = "__CORE__";
const CODE = "rihla-code-" + VERSION, STORE = "rihla-store-2";
self.addEventListener("install", e => { e.waitUntil(caches.open(CODE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CODE && k !== STORE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const keep = (name, req, res) => { if (res.ok) { const c = res.clone(); caches.open(name).then(k => k.put(req, c)); } return res; };
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.origin !== location.origin || r.headers.has("range")) return;
  // hashed code and styles never change under the same name; models, textures, sounds and fonts rarely do
  if (/\/(code|look)\//.test(u.pathname)) e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => keep(CODE, r, res))));
  else if (/\.(glb|png|jpe?g|webp|avif|woff2|mp3|m4a|ogg|opus|bin|ktx2)$/i.test(u.pathname)) e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => keep(STORE, r, res))));
  else e.respondWith(fetch(r).then(res => keep(STORE, r, res)).catch(() => caches.match(r, { ignoreSearch: r.mode === "navigate" }).then(hit => hit || caches.match("index.html"))));
});
