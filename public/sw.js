// ============================================================
// ZenithRx Patient Care PWA — Service Worker v2.0
// Provides full offline capability for the Patient Portal.
// Cache-first strategy for app shell, network-first for API.
// ============================================================

const CACHE_VERSION = 'v4-security';
const PATIENT_CACHE  = `zenithrx-patient-${CACHE_VERSION}`;
const API_CACHE      = `zenithrx-patient-api-${CACHE_VERSION}`;

// Patient app shell assets to pre-cache on install
const PRECACHE_ASSETS = [
  '/patient.html',
  '/icon.png',
  '/patient-manifest.json',
];

// ─── INSTALL: pre-cache the app shell ──────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PATIENT_CACHE).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS);
    })
  );
  // Force this SW to become the active SW immediately
  self.skipWaiting();
});

// ─── ACTIVATE: purge old caches from previous versions ─────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== PATIENT_CACHE && key !== API_CACHE) {
            return caches.delete(key);
          }
        })
      )
    )
  );
  self.clients.claim();
});

// ─── FETCH: tiered caching strategy ────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // Identity and private data must never be replayed from an offline cache.
  if (url.pathname.startsWith('/api/') || request.headers.has('Authorization') || url.origin !== self.location.origin) {
    event.respondWith(fetch(request, { cache: 'no-store' }).catch(() => new Response(JSON.stringify({error:'Connection required'}), {status:503, headers:{'Content-Type':'application/json'}})));
    return;
  }

  // Skip non-GET requests (POST, etc.)
  if (request.method !== 'GET') return;

  // Navigation requests (HTML pages): only the patient entry points use patient.html.
  // Never return the patient shell for arbitrary PMS routes or unknown origins.
  if (request.mode === 'navigate') {
    const isPatientEntry = url.pathname === '/' || url.pathname === '/patient.html' || url.pathname === '/patient';
    event.respondWith(
      isPatientEntry
        ? caches.match('/patient.html').then((cached) => cached || fetch(request))
        : fetch(request)
    );
    return;
  }

  // All other static assets: cache-first
  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((networkResponse) => {
          if (networkResponse.ok) {
            const cloned = networkResponse.clone();
            caches.open(PATIENT_CACHE).then((cache) => cache.put(request, cloned));
          }
          return networkResponse;
        })
    )
  );
});

// ─── PUSH NOTIFICATIONS (Dose reminders, order updates) ────────────────────
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: 'ZenithRx', body: event.data ? event.data.text() : 'You have a new notification.' };
  }

  const options = {
    body: data.body || 'You have a new notification from ZenithRx Patient Care.',
    icon: '/icon.png',
    badge: '/icon.png',
    vibrate: [200, 100, 200],
    tag: data.tag || 'zenithrx-notification',
    renotify: true,
    data: { url: data.url || '/patient.html' },
    actions: [
      { action: 'open', title: 'View Details' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'ZenithRx Patient Care', options)
  );
});

// ─── NOTIFICATION CLICK ─────────────────────────────────────────────────────
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'dismiss') return;

  const targetUrl = event.notification.data?.url || '/patient.html';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes('/patient') && 'focus' in client) {
          return client.focus();
        }
      }
      return clients.openWindow(targetUrl);
    })
  );
});
