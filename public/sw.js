// Offline: en la instalación precarga index.html y todos sus recursos hasheados (js/css/iconos),
// así funciona sin conexión ya desde la primera visita. Después: red primero, caché de respaldo.
const V = 'pipa-v3';
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    const html = await (await fetch('./index.html', { cache: 'reload' })).text();
    const found = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => m[1]);
    const idx = await fetch('./voice/index.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    const clips = Object.keys(idx).map((k) => `./voice/${k}.mp3`);
    await c.addAll([...new Set(['./', './index.html', './icon-192.png', './icon-512.png', './voice/index.json', ...found, ...clips])].filter((u) => u !== './voice/index.json' || clips.length));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r)
      .then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || caches.match('./index.html')))
  );
});
