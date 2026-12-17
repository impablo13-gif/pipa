import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it } from 'vitest';

const scope = 'https://pipa.example/juego/';
const sample = new Map([
  ['index.html', ['<script src="./assets/pipa.js"></script><link href="./assets/pipa.css">', 'text/html']],
  ['assets/pipa.js', ['console.log("Pipa")', 'text/javascript']],
  ['assets/pipa.css', ['body { color: green }', 'text/css']],
  ['voice/index.json', ['{"clip":"Hola","missing":"Hola otra vez"}', 'application/json']],
  ['voice/clip.mp3', ['clip', 'audio/mpeg']],
  ['voice/missing.mp3', ['<!doctype html>', 'text/html']],
]);
for (const name of ['manifest.webmanifest', 'logo-pipa.png', 'icon-192.png', 'icon-512.png', 'carmen-avatar.png']) {
  sample.set(name, ['asset', 'application/octet-stream']);
}

it('recarga Pipa, sus recursos y las grabaciones disponibles sin servidor', async () => {
  const handlers = {};
  const files = new Map();
  let online = true;
  async function fetchAsset(url) {
    if (!online) throw new Error('offline');
    const [body, type] = sample.get(url.slice(scope.length)) ?? ['missing', 'text/plain'];
    return new Response(body, {
      status: sample.has(url.slice(scope.length)) ? 200 : 404,
      headers: { 'Content-Type': type },
    });
  }
  const cache = {
    put: async (url, response) => files.set(url, response),
    match: async (request, options) => {
      const url = typeof request === 'string' ? request : request.url;
      return files.get(options?.ignoreSearch ? url.split('?')[0] : url)?.clone();
    },
    addAll: async (urls) => {
      for (const url of urls) {
        const response = await fetchAsset(url);
        if (!response.ok) throw new Error('missing asset');
        await cache.put(url, response);
      }
    },
  };
  runInNewContext(readFileSync('public/sw.js', 'utf8'), {
    URL, Response, fetch: fetchAsset, caches: { open: async () => cache },
    self: {
      registration: { scope },
      addEventListener: (name, handler) => { handlers[name] = handler; },
      skipWaiting: async () => {},
    },
  });
  await new Promise((resolve) => handlers.install({ waitUntil: resolve }));
  online = false;
  function request(path, mode = 'same-origin') {
    return new Promise((resolve) => handlers.fetch({
      request: { url: scope + path, method: 'GET', mode },
      respondWith: resolve,
    }));
  }
  expect(await (await request('', 'navigate')).text()).toContain('assets/pipa.js');
  expect(await (await request('#/a/rimas', 'navigate')).text()).toContain('assets/pipa.js');
  expect(await (await request('index.html?from=home#/a/rimas', 'navigate')).text()).toContain('assets/pipa.js');
  expect(await (await request('assets/pipa.css?screen=small')).text()).toContain('color: green');
  expect((await request('carmen-avatar.png')).ok).toBe(true);
  expect(await (await request('voice/index.json')).json()).toEqual({ clip: 'Hola' });
  expect(await (await request('voice/clip.mp3')).text()).toBe('clip');
  expect((await request('voice/missing.mp3')).type).toBe('error');
});
