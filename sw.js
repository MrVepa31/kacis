// Kaçış - service worker: oyunu çevrimdışı çalıştırır.
// Oyunu güncellediğinde SURUM'u artır, eski önbellek silinir.
const SURUM = 'koyun-v6';
const DOSYALAR = ['./', 'index.html', 'manifest.json', 'favicon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'icon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(adlar => Promise.all(adlar.filter(a => a !== SURUM).map(a => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});
// Önce önbellek, yoksa ağ. Sayfa isteklerinde ağ yoksa index.html döner.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const kopya = res.clone();
      caches.open(SURUM).then(c => c.put(e.request, kopya)).catch(() => {});
      return res;
    }).catch(() => e.request.mode === 'navigate' ? caches.match('index.html') : undefined))
  );
});
