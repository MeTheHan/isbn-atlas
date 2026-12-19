const CACHE_VERSION = 'isbn-atlas-v2';
const RUNTIME_CACHE = 'isbn-atlas-runtime-v2';

self.addEventListener('install', (event) => {
  const scopeUrl = new URL(self.registration.scope);
  const coreAssets = [
    scopeUrl.href,
    new URL('index.html', scopeUrl).href,
    new URL('manifest.webmanifest', scopeUrl).href,
    new URL('favicon.svg', scopeUrl).href,
    new URL('icons/apple-touch-icon.png', scopeUrl).href,
    new URL('icons/icon-192.png', scopeUrl).href,
  ];

  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(coreAssets))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_VERSION && k !== RUNTIME_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Network-first for HTML navigations (SPA shell)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() =>
          caches.match(request).then(
            (cached) => cached || caches.match(new URL('index.html', self.registration.scope).href)
          )
        )
    );
    return;
  }

  // Network-first for Google Books & Open Library APIs (caches successful lookups for offline viewing)
  if (
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('openlibrary.org')
  ) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Cache-first for same-origin static assets (JS, CSS, icons)
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        });
      })
    );
  }
});
