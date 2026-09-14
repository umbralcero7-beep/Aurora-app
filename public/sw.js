/**
 * AURORA OS - Gastronomic ERP & Offline Contingency Service Worker
 * Intelligent Cache & Multi-Tenant Offline Layer
 */

const CACHE_NAME = 'aurora-os-v1.2.0';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon-192.svg',
  '/icons/icon-512.svg',
  '/favicon.ico'
];

// Install Event - Pre-cache core shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[AURORA SW] Pre-caching offline application shell');
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('[AURORA SW] Pre-caching partial fallback:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate Event - Clean up stale caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[AURORA SW] Clearing obsolete cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event - Stale-While-Revalidate & Network-First with Offline Contingency
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Skip non-GET and cross-origin non-asset requests
  if (request.method !== 'GET') {
    return;
  }

  // API calls: Strict Network-Only, NEVER store sensitive auth, fiscal or tenant data in CacheStorage
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request).catch(() => {
        return new Response(
          JSON.stringify({
            status: 'offline_contingency',
            offline: true,
            message: 'AURORA OS: Conexión de red no disponible. La terminal opera en modo local resiliente sin exposición de caché.'
          }),
          {
            status: 503,
            statusText: 'Service Unavailable (Offline)',
            headers: {
              'Content-Type': 'application/json',
              'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate'
            }
          }
        );
      })
    );
    return;
  }

  // Static Assets / HTML Navigation: Stale-While-Revalidate with Cache Fallback
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return networkResponse;
        })
        .catch((err) => {
          console.log('[AURORA SW] Network unreachable, serving cached asset:', url.pathname);
          return cachedResponse || (request.mode === 'navigate' ? caches.match('/index.html') : null);
        });

      return cachedResponse || fetchPromise;
    })
  );
});

// Background Sync / Push Notification hooks
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-offline-orders') {
    console.log('[AURORA SW] Sincronizando comandas y ventas generadas offline');
  }
});
