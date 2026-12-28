/*
 * Offline copy of the site. Pages come from the network first so a new release is picked up at
 * once; built files have a hash in their name, so a cached one is always the right one.
 */
const CACHE = "daily-tens-v2";
const SHELL = ["/", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      await cache.addAll(SHELL);
      // Store the hashed script and style the page asks for, so the first visit is enough.
      const html = await (await cache.match("/")).text();
      const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
      await cache.addAll(assets);
      await self.skipWaiting();
    }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  const store = async (key, response) => {
    if (response.ok) await (await caches.open(CACHE)).put(key, response.clone());
    return response;
  };

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => store("/", res))
        .catch(() => caches.match("/", { ignoreVary: true })),
    );
  } else if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(request, { ignoreVary: true }).then((hit) => hit ?? fetch(request).then((res) => store(request, res))),
    );
  } else {
    event.respondWith(
      fetch(request).then((res) => store(request, res)).catch(async () =>
        (await caches.match(request, { ignoreVary: true })) ?? Response.error()
      ),
    );
  }
});
