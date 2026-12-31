/* Cho app chạy offline: lưu sẵn các file của app trong máy. Trang chính lấy bản mới từ mạng trước, mất mạng thì dùng bản đã lưu */
const CACHE = 'cham-thi-v3-202612311535';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './phieu-tra-loi.pdf'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const page = e.request.mode === 'navigate' || /\/$|index\.html$/.test(new URL(e.request.url).pathname);
  const save = r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; };
  if (page) {
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(save).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(save)));
});
