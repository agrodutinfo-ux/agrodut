const C = "agrodut-v1";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.add("/"))); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return; // API কখনো ক্যাশ হয় না
  const save = (res) => { if (res.ok) { const copy = res.clone(); caches.open(C).then((c) => c.put(r.mode === "navigate" ? "/" : r, copy)); } return res; };
  if (r.mode === "navigate") e.respondWith(fetch(r).then(save).catch(() => caches.match("/")));
  else if (u.pathname.startsWith("/assets/") || u.pathname.startsWith("/images/")) e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then(save)));
});
