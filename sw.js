/* Katalog Animasi WIbuyyyy — service worker PWA.
   Hanya cache tampilan dasar; data kode/katalog selalu live dari Supabase. */
var CACHE = "katalog-animasi-wibuyyyy-v1";
var CORE = ["index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(CORE); })
      .then(function () { return self.skipWaiting(); })
      .catch(function () {})
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  /* Jangan cache API Supabase / WA — selalu live. */
  if (url.hostname.indexOf("supabase.co") >= 0 || url.hostname === "wa.me") return;
  if (e.request.method !== "GET") return;
  /* Network-first buat halaman: selalu ambil versi terbaru,
     cache hanya cadangan saat offline. */
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request).then(function (hit) {
        return hit || caches.match("index.html");
      });
    })
  );
});
