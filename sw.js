// Service worker de Plan Cristina: guarda la app para usarla sin conexión.
// Al cambiar cualquier archivo de la app, sube el número de versión para que los móviles se actualicen.
// Si cambian css o iconos, sube también el ?v= aquí y en index.html: así la primera visita ya los trae nuevos.
const CACHE = 'plan-cristina-v11b';
const ASSETS = [
  './',
  './index.html',
  './entreno/',
  './manifest.webmanifest',
  './css/app.css?v=11',
  './vendor/lucide-1.88.0-iconos.js?v=11',
  './fonts/quicksand-variable.ttf',
  './fonts/yesteryear-regular.ttf',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  // Página: primero la red (para recibir cambios), y si no hay conexión, la copia guardada.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
    );
    return;
  }

  // Resto de archivos: primero la copia guardada.
  event.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
