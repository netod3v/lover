const cacheName = 'nosso-cantinho-v23';
const shell = [
  './', './index.html', './style.css', './app.js', './radio.js', './memorias.js', './manifest.webmanifest',
  './appearance.js', './favicon.svg', './media/icon-192.png', './media/icon-512.png',
];
const media = [
  './media/ariana-retrato.jpg', './media/ariana-show.jpg',
  './media/nosso-olhar.jpg', './media/lado-a-lado.jpg', './media/ceu-azul.jpg',
  './media/fim-de-tarde.jpg', './media/beijo-no-rosto.jpg', './media/risadas.jpg',
  './media/ceu-dourado.jpg',
  './media/um-instantinho.jpg', './media/sorrisos-juntos.jpg',
  './media/um-instantinho.mp4', './media/sorrisos-juntos.mp4',
  './media/pertinho.jpg', './media/noite-a-dois.jpg', './media/um-sorriso-seu.jpg',
  './media/um-gesto-de-carinho.jpg', './media/selfie-a-dois.jpg', './media/do-nosso-jeito.jpg',
  './media/foto-no-espelho.jpg', './media/rindo-a-toa.jpg', './media/quando-anoitece.jpg',
  './media/antes-da-noite.jpg', './media/mais-uma-selfie.jpg', './media/alegria-a-dois.jpg',
  './media/pedacinhos-do-dia.jpg', './media/mais-um-momento.jpg', './media/um-dia-qualquer.jpg',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(async cache => {
    await cache.addAll(shell);
    await Promise.allSettled(media.map(url => cache.add(url)));
    await self.skipWaiting();
  }));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('nosso-cantinho-') && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function cachedRange(request, range, cache) {
  const cached = await cache.match(request.url);
  const parts = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!cached || !parts || (!parts[1] && !parts[2])) return fetch(request);
  const body = await cached.blob();
  const start = parts[1] ? Number(parts[1]) : Math.max(0, body.size - Number(parts[2]));
  const end = parts[1] && parts[2] ? Math.min(Number(parts[2]), body.size - 1) : body.size - 1;
  if (start > end || start >= body.size) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${body.size}` } });
  }
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': body.type,
      'Content-Range': `bytes ${start}-${end}/${body.size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const range = request.headers.get('Range');
    if (range) return cachedRange(request, range, cache);
    try {
      const response = await fetch(request);
      if (response.ok && response.status === 200) await cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch (error) {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') return cache.match('./index.html');
      throw error;
    }
  })());
});
