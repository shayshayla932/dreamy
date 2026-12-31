const CACHE = "puff-v209";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./assets/icon-trash.svg",
  "./assets/icon-pencil.svg",
  "./assets/icon-plus.svg",
  "./assets/nav-crystal.svg",
  "./assets/nav-calendar.svg",
  "./assets/nav-folder.svg",
  "./assets/nav-diary.svg",
  "./assets/nav-story.svg",
  "./assets/nav-home.svg",
  "./v2.css",
  "./app.js",
  "./puff-theme.css",
  "./puff-redesign.js",
  "./puff-cloud.js",
  "./puff-crayon.css",
  "./puff-me.css",
  "./puff-crayon.js",
  "./puff-me.js",
  "./puff-widget.js",
  "./assets/puff/puff.css",
  "./assets/puff/puff.js",
  "./assets/crayon/field.webp",
  "./assets/crayon/grain.webp",
  "./assets/crayon/puff_pink.webp",
  "./assets/crayon/sc_blush.webp",
  "./assets/crayon/sc_butter.webp",
  "./assets/crayon/sc_dawn.webp",
  "./assets/crayon/sc_dusk.webp",
  "./assets/crayon/sc_garden.webp",
  "./assets/crayon/sc_meadow.webp",
  "./assets/crayon/sc_morning.webp",
  "./assets/crayon/sc_night.webp",
  "./assets/crayon/sc_window.webp",
  "./assets/puff/puff-default.png",
  "./manifest.webmanifest",
  "./coach/manifestation-coach.md",
  "./assets/icon.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  // Crayon art only changes together with CACHE, so serve it from the cache instead of downloading it on every visit.
  if (new URL(req.url).pathname.includes("/assets/crayon/")) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }))
    );
    return;
  }
  event.respondWith(
    fetch(req, { cache: "no-store" })
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req))
  );
});
