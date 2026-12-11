// Lấy bản mới từ mạng trước (để cập nhật app ngay khi sửa); mất mạng thì dùng bản đã lưu trong máy.
// Chỉ xử lý file của web này và thư viện Firebase (www.gstatic.com); kết nối dữ liệu Firestore đi thẳng, không qua đây.
const C = 'dambri-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), same = u.origin === location.origin;
  if (e.request.method !== 'GET' || !(same || u.host === 'www.gstatic.com')) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (same ? caches.match('./index.html') : Response.error())))
  );
});
