const CACHE = 'agroventas-v1';

const CORE = [
  'index.html',
  'Vista%20general.html',
  'Pedido.html',
  'Pedido-mobile.html',
  'Despacho.html',
  'Auditoria.html',
  'tour.js',
  'manifest.webmanifest',
  'assets/shell-noise.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'uploads/draw-4b48c66a-9c7f-4117-b2c6-8cc29e21d224.png',
  'uploads/pasted-1779331637202-0.png',
  'uploads/pasted-1779331817219-0.png',
  'uploads/pasted-1779419208401-0.png',
  'uploads/pasted-1779423328958-0.png',
  'uploads/pasted-1779423934362-0.png',
  'uploads/pasted-1779423955628-0.png',
  'uploads/pasted-1779428780872-0.png',
  'uploads/pasted-1779430162246-0.png',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() => caches.match('index.html'));
    })
  );
});
