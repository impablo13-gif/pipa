/* La compilación sustituye el identificador de esta caché por el del paquete. */
const SCOPE = self.registration.scope;
const CACHE_PREFIX = 'pipa-offline:' + SCOPE + ':';
const CACHE = CACHE_PREFIX + '__VERSION__';
const url = (path) => new URL(path, SCOPE).href;
const PAGE = url('index.html');
const BASE = ['manifest.webmanifest', 'logo-pipa.png', 'icon-192.png', 'icon-512.png', 'carmen-avatar.png'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const page = await fetch(PAGE, { cache: 'reload' });
    if (!page.ok) throw new Error('No se pudo preparar Pipa sin conexión');
    const html = await page.clone().text();
    const assets = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((match) => match[1]);
    await cache.put(PAGE, page);
    await cache.addAll([...new Set([...BASE, ...assets].map(url))]);

    const voiceUrl = url('voice/index.json');
    const voiceResponse = await fetch(voiceUrl, { cache: 'reload' });
    if (voiceResponse.ok && /json/i.test(voiceResponse.headers.get('Content-Type') || '')) {
      const index = await voiceResponse.clone().json();
      const clips = Object.entries(index).filter(([key]) => /^[\w-]+$/.test(key));
      const available = {};
      for (let offset = 0; offset < clips.length; offset += 16) {
        await Promise.allSettled(clips.slice(offset, offset + 16).map(async ([key, phrase]) => {
          const clipUrl = url('voice/' + key + '.mp3');
          const clip = await fetch(clipUrl, { cache: 'reload' });
          if (!clip.ok || !/^audio\//i.test(clip.headers.get('Content-Type') || '')) return;
          await cache.put(clipUrl, clip);
          available[key] = phrase;
        }));
      }
      await cache.put(voiceUrl, new Response(JSON.stringify(available), {
        headers: { 'Content-Type': 'application/json' },
      }));
    }

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name !== CACHE && (name.startsWith(CACHE_PREFIX) || /^pipa-(build-|v\d)/.test(name))).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate' && [SCOPE, PAGE].includes(request.url.split(/[?#]/, 1)[0])) {
      const page = await cache.match(PAGE);
      return page || fetch(request);
    }
    const asset = await cache.match(request, { ignoreSearch: true });
    if (asset) return asset;
    try {
      return await fetch(request);
    } catch {
      return Response.error();
    }
  })());
});
