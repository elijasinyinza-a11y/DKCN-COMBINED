/*
 * DKCN service worker: offline reading.
 * - Reading pages (/read/...) and the home page are kept as you visit them,
 *   so daily keys, chapters and articles you have opened work without a connection.
 * - Pages are always fetched fresh when online; the saved copy is only used offline.
 * - Studio, account, auth and API requests are never cached.
 * Bump VERSION to clear old caches after a change to this file.
 */
const VERSION = "v2";
const PAGES = `dkcn-pages-${VERSION}`;
const STATIC = `dkcn-static-${VERSION}`;
const IMAGES = `dkcn-images-${VERSION}`;
const OFFLINE_URL = "/offline";
const MAX_PAGES = 80;
const MAX_IMAGES = 120;

const PRECACHE = [OFFLINE_URL, "/icon-192.png", "/icon-512.png"];
const NEVER = [/^\/studio/, /^\/account/, /^\/auth/, /^\/api/, /^\/partner\/login/];
const KEEP_PAGES = [/^\/$/, /^\/read(\/|$)/];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("dkcn-") && !k.endsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

async function savePage(url) {
  const res = await fetch(url, { credentials: "same-origin" });
  if (res.ok && res.type === "basic") {
    const cache = await caches.open(PAGES);
    await cache.put(url, res);
    await trim(PAGES, MAX_PAGES);
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Next.js image optimiser (same origin): show a saved copy at once, refresh in the background.
  if (url.origin === self.location.origin && url.pathname === "/_next/image") {
    event.respondWith(
      caches.open(IMAGES).then(async (cache) => {
        const hit = await cache.match(req);
        const fresh = fetch(req)
          .then((res) => {
            if (res.ok) cache.put(req, res.clone()).then(() => trim(IMAGES, MAX_IMAGES));
            return res;
          })
          .catch(() => hit);
        return hit || fresh;
      }),
    );
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (NEVER.some((r) => r.test(url.pathname))) return;

  // Build files never change once published: use the saved copy if there is one.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.open(STATIC).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      }),
    );
    return;
  }

  // Page visits: network first, saved copy when offline.
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          if (res.ok && KEEP_PAGES.some((r) => r.test(url.pathname))) {
            const cache = await caches.open(PAGES);
            cache.put(url.pathname, res.clone()).then(() => trim(PAGES, MAX_PAGES));
          }
          return res;
        } catch {
          const cache = await caches.open(PAGES);
          return (await cache.match(url.pathname)) || (await caches.match(OFFLINE_URL)) || Response.error();
        }
      })(),
    );
  }
});

// The site can ask for pages to be saved ahead of time, e.g. a member's saved keys.
self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "save-for-offline" && Array.isArray(data.urls)) {
    const urls = data.urls.filter((u) => typeof u === "string" && u.startsWith("/read/")).slice(0, 50);
    event.waitUntil(Promise.all(urls.map((u) => savePage(u).catch(() => {}))));
  }
});
