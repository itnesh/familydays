// Netzwerk zuerst, Cache als Reserve für offline. Die Daten speichert Firestore selbst.
const C = 'familydays-v11';
const SHELL = ['./', 'index.html', 'style.css?v=11', 'app.js?v=11', 'cloud.js', 'config.js', 'manifest.json', 'icons/icon-192.png', ...['app', 'auth', 'firestore', 'ai', 'app-check'].map(x => `vendor/firebase-${x}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(SHELL.map(x => new Request(x, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('familydays-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), same = u.origin === location.origin;
  // Login-Seiten von Firebase (/__/) nie anfassen
  if (e.request.method !== 'GET' || u.pathname.startsWith('/__/') || (!same && !['fonts.gstatic.com', 'fonts.googleapis.com'].includes(u.hostname))) return;
  // Eigene Dateien immer beim Server nachfragen, sonst bleibt nach einem Update der alte Stand aus dem Browser-Cache
  e.respondWith((same ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
