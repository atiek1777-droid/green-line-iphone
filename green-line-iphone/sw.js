/* مغسلة الخط الأخضر — يعمل بدون إنترنت بعد أول فتح */
const V = 'gl-v2';
const CORE = [
  './', 'index.html', 'css/app.css?v=2', 'js/app.js?v=2', 'js/config.js?v=2', 'manifest.webmanifest',
  'fonts/gl-regular.woff', 'fonts/gl-bold.woff',
  'assets/logo.jpg', 'assets/apple-touch-icon.png', 'assets/icon-192-any.png', 'assets/icon-512-any.png',
  'assets/img/poster.jpg', 'assets/img/facade.jpg', 'assets/img/sign.jpg', 'assets/img/hall.jpg',
  'assets/img/foam-suv.jpg', 'assets/img/foam-fj.jpg'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  // الفيديو يحتاج Range على Safari: لا نعترضه
  if (r.headers.has('range') || u.pathname.endsWith('.mp4')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put('index.html', cp)); return res; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
    return res;
  })));
});
