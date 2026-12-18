// Minimal service worker so tablets/phones treat ArcFlow CAD as an installable standalone app.
// Passes network traffic through directly to preserve live WASM/worker/CDN loading.
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('./index.html'))
    )
  }
})
