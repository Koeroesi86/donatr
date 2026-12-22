export {};

const cacheName = 'help-koro-si-v2';

// the worker scope has no global declaration of its own, so the page's `self` is narrowed
// oxlint-disable-next-line typescript/consistent-type-assertions
const sw = self as unknown as ServiceWorkerGlobalScope & typeof globalThis;

const staticFiles = [
  '/static/leaflet.css',
  '/static/images/layers.png',
  '/static/images/layers-2x.png',
  '/static/images/marker-icon.png',
  '/static/images/marker-icon-2x.png',
  '/static/images/marker-shadow.png',
];

sw.addEventListener('install', (e) => {
  e.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(staticFiles)));
  sw.skipWaiting();
});

const removeOutdatedCaches = async () => {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name !== cacheName).map((name) => caches.delete(name)));
};

sw.addEventListener('activate', (e) => {
  e.waitUntil(removeOutdatedCaches().then(() => sw.clients.claim()));
});

const shouldCache = ({ method, url }: Request): boolean => {
  const { protocol, pathname } = new URL(url);

  // access codes and tokens must not be stored on the device
  return method === 'GET'
    && ['http:', 'https:'].includes(protocol)
    && !/^\/api\/(access|resolve-access)/.test(pathname);
};

// the cache is only an offline fallback, the browser's HTTP cache revalidates unchanged files
const networkFirst = async (request: Request): Promise<Response> => {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone()).catch(console.error);
    }
    return response;
  } catch (err) {
    const cacheMatch = await cache.match(request);
    if (cacheMatch) {return cacheMatch;}
    throw err;
  }
};

sw.addEventListener('fetch', (e) => {
  if (!shouldCache(e.request)) {return;}

  e.respondWith(networkFirst(e.request));
});
