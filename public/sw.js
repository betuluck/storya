const C = "storya-stories-v2";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("message", (e) => {
  if (e.data?.type === "CACHE_STARTED_STORY")
    e.waitUntil(caches.open(C).then((c) => c.add(e.data.url)));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request).then(
      (x) =>
        x ||
        fetch(e.request)
          .then((r) => {
            if (u.pathname.startsWith("/oku/") || u.pathname.includes("/rest/v1/"))
              caches.open(C).then((c) => c.put(e.request, r.clone()));
            return r;
          })
          .catch(() => caches.match("/")),
    ),
  );
});
