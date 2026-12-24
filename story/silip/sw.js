// Saves the storybook on the phone so it opens with no internet.
const C = "silip-1", F = ["./", "book.bin", "icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("silip-") && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.open(C).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
