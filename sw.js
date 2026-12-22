// Offline support for «لعبة الرحلة»: the page and its code are fetched fresh when online (so updates arrive at
// once) and kept for offline play; models, textures, sounds and fonts are served from the cache first.
const CACHE = "rihla-v1";
const SHELL = ["./", "index.html", "css/game.css", "manifest.webmanifest", "vendor/three.js", "vendor/addons.js", "assets/brand/logo.png", "assets/brand/icon-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url), heavy = /\.(glb|png|jpe?g|webp|json|woff2?|ttf)$/i.test(u.pathname) || u.hostname.includes("fonts.");
  if (u.origin !== location.origin && !u.hostname.includes("fonts.")) return;
  if (heavy) e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === "opaque") { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); } return res; })));
  else e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); } return res; }).catch(() => caches.match(r).then(hit => hit || caches.match("index.html"))));
});
