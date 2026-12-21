/* Service worker: menyimpan semua berkas agar aplikasi bisa dibuka tanpa internet. Naikkan VERSI setiap kali berkas diperbarui. */
const VERSI = 'tryout-skd-v1';
const BERKAS = ['./', './index.html', './app.js', './gate.js', './gen.js', './bank.js', './config.js', './codes.js', './install.js',
  './fonts.css', './manrope.woff2', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './maskable-512.png', './apple-touch-icon.png', './favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(BERKAS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // jaringan dulu agar pembaruan cepat sampai; jika offline, pakai salinan tersimpan
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSI).then(ca => ca.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
