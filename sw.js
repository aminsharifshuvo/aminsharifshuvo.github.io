/* Amin Sharif Shuvo — PWA service worker */
const CACHE = "shuvo-pwa-v2";
const CORE = [
  "/", "/index.html", "/quran.html", "/hadith.html", "/video.html",
  "/blog.html", "/conference.html", "/tools.html", "/ai.html",
  "/explore.html", "/islamic.html", "/services.html", "/pets.html", "/chat.html",
  "/style.css", "/portal.css", "/features.css", "/chatbot.css",
  "/script.js", "/portal.js", "/features.js", "/pwa.js", "/chatbot.js",
  "/manifest.json", "/favicon.svg",
  "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png", "/apple-touch-icon.png"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // live APIs/chat/analytics stay network-only
  if (/\.(pdf)$/i.test(url.pathname)) return; // large downloads: network only
  if (req.mode === "navigate") {
    // Network first for fresh pages, cached page (then home) when offline.
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("/index.html")))
    );
    return;
  }
  // Static assets: cache first, refresh in background.
  e.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
