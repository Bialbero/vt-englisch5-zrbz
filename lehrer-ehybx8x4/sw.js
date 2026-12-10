// Offline-Unterstützung: App aus dem Zwischenspeicher, Update-Datei immer frisch aus dem Netz
// Klasse 5 und 6 liegen auf derselben Internet-Adresse: jede Klasse nutzt und löscht nur ihren eigenen Zwischenspeicher
const PREFIX = "vt-lehrer-2026-";
const CACHE = PREFIX + "1796910392";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
const mine = k => k.startsWith(PREFIX) || (false && /^vokabeltrainer-\d+$/.test(k));   // alte Namen gehörten zu Klasse 6

self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && mine(k)).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.endsWith("vokabel-update.json")) return;          // nie aus dem Cache
  // erst Netz (neueste App-Version), bei fehlender Verbindung Zwischenspeicher
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.open(CACHE).then(c => c.match(e.request).then(r => r || c.match("index.html")))));
});
