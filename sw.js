const CACHE = 'toty-planner-pwa-v22-mod06-more-menu';
const APP_SHELL = [
  './', './index.html', './style.css', './app.js', './manifest.webmanifest',
  './icon.svg', './icon-192.png', './icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE && key.startsWith('toty-planner-pwa-')).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  const isAppAsset = ['index.html','style.css','app.js','sw.js','manifest.webmanifest'].some(name => url.pathname.endsWith('/'+name)) || url.pathname.endsWith('/');
  if (request.mode === 'navigate' || isAppAsset) {
    event.respondWith(fetch(request, {cache:'no-cache'}).then(response => {
      if (response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
      return response;
    }).catch(() => caches.match(request).then(cached => cached || caches.match('./index.html'))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
    return response;
  })));
});

self.addEventListener('message', event => { if (event.data && event.data.type === 'TOTY_SKIP_WAITING') self.skipWaiting(); });
