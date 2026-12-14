// Deliberately minimal: this app is almost entirely live data behind a
// login, so an aggressive offline cache would just as easily serve stale
// customer/payment data as speed anything up. This service worker exists
// only to satisfy Android/Chrome's "installable" requirement (a registered
// SW with a fetch handler) and to make repeat loads of the app shell a
// little snappier — it never touches API calls.
const CACHE = 'civil-erp-shell-v1'
const SHELL_PATHS = ['/', '/manifest.webmanifest']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL_PATHS)).catch(() => undefined),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  // Only ever handle same-origin GET navigation/shell requests — every API
  // call (/api/v1/...), upload, or cross-origin request goes straight to
  // the network untouched.
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/')) return

  // Network-first: always try to get the freshest app shell/JS/CSS; only
  // fall back to the cache when actually offline, so a deploy is never
  // masked by a stale cached bundle.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone()
          caches.open(CACHE).then((cache) => cache.put(request, copy))
        }
        return response
      })
      .catch(() => caches.match(request).then((cached) => cached ?? caches.match('/'))),
  )
})
