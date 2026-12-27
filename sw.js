// Menyimpan aplikasi supaya bisa dibuka tanpa internet. Pembaruan diambil di latar belakang.
const CACHE = 'latihanku-21';
const FILES = ['./', 'index.html', 'style.css', 'logic.js', 'views.js', 'meals.js', 'recipes.js', 'cardio.js', 'foods.js', 'body.js', 'sleep.js', 'history.js', 'badges.js', 'notes.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('latihanku-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.url.includes('catatan.enc.json')) return; // selalu ambil yang terbaru; salinannya disimpan notes.js
  const net = fetch(e.request);
  e.waitUntil(net.then(async r => { if (r.ok) { const copy = r.clone(); await (await caches.open(CACHE)).put(e.request, copy); } }).catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || net.then(r => r.clone())));
});
