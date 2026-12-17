const SHARE_CACHE_NAME = 'caliber-share-target-v1';
const SHARE_CACHE_KEY = '/app/__pending_shared_scoreboard__';
const MAX_SHARE_BYTES = 6 * 1024 * 1024;
const MAX_PENDING_AGE_MS = 15 * 60 * 1000;

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(SHARE_CACHE_NAME);
        const existing = await cache.match(SHARE_CACHE_KEY);
        if (existing) {
          const ts = Number(existing.headers.get('X-Share-Timestamp') || 0);
          if (!Number.isFinite(ts) || Date.now() - ts > MAX_PENDING_AGE_MS) {
            await cache.delete(SHARE_CACHE_KEY);
          }
        }
      } catch {
        /* ignore cache errors */
      }
      await self.clients.claim();
    })()
  );
});

async function handleShareTargetPost(request) {
  try {
    const formData = await request.formData();
    let file = formData.get('scoreboard');
    if (!file || typeof file === 'string') {
      for (const value of formData.values()) {
        if (value && typeof value !== 'string' && typeof value.arrayBuffer === 'function') {
          file = value;
          break;
        }
      }
    }

    const cache = await caches.open(SHARE_CACHE_NAME);
    await cache.delete(SHARE_CACHE_KEY);

    if (
      !file ||
      typeof file === 'string' ||
      typeof file.size !== 'number' ||
      file.size <= 0 ||
      file.size > MAX_SHARE_BYTES
    ) {
      return Response.redirect('/app/tools/bgmi-log?shared=invalid', 303);
    }

    const safeName = encodeURIComponent(file.name || 'scoreboard.png');
    const cachedRes = new Response(file, {
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
        'X-Share-Filename': safeName,
        'X-Share-Timestamp': String(Date.now()),
      },
    });
    await cache.put(SHARE_CACHE_KEY, cachedRes);
    return Response.redirect('/app/tools/bgmi-log?shared=1', 303);
  } catch {
    return Response.redirect('/app/tools/bgmi-log?shared=invalid', 303);
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'POST') return;
  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }
  if (
    (url.pathname === '/app/tools/bgmi-log' || url.pathname === '/tools/bgmi-log') &&
    url.searchParams.get('shared') === '1'
  ) {
    event.respondWith(handleShareTargetPost(req));
  }
});
