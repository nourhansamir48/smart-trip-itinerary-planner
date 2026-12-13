import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

function getFiles(directory, prefix = '') {
  return readdirSync(directory, {
    withFileTypes: true,
  }).flatMap((entry) => {
    const name = `${prefix}${entry.name}`

    return entry.isDirectory() ? getFiles(join(directory, entry.name), `${name}/`) : [`/${name}`]
  })
}

function offlinePlugin() {
  return {
    name: 'offline-support',
    apply: 'build',

    closeBundle() {
      const files = getFiles('dist').filter((file) => file !== '/offline-worker.js')

      const worker = `
const CACHE_NAME = 'smart-trip-${Date.now()}';
const FILES = ${JSON.stringify(files)};

// Install and precache all application files
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(FILES);
      await self.skipWaiting();
    })()
  );
});

// Activate and remove outdated application caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith('smart-trip-') &&
              key !== CACHE_NAME
          )
          .map((key) => caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
});

// Offline fallback
function offlineResponse() {
  return new Response(
    'Resource unavailable offline.',
    {
      status: 503,
      statusText: 'Service Unavailable',
      headers: {
        'Content-Type': 'text/plain; charset=utf-8'
      }
    }
  );
}

// Fetch handler
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Ignore non-GET and external requests
  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  // Keep API requests under MSW control
  if (
    url.pathname === '/api' ||
    url.pathname.startsWith('/api/')
  ) {
    return;
  }

  event.stopImmediatePropagation();

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      // Navigation: network first, cached page as fallback
      if (request.mode === 'navigate') {
        try {
          const response = await fetch(request);

          if (response.ok) {
            await cache.put(
              '/index.html',
              response.clone()
            );
          }

          return response;
        } catch (error) {
          const cachedPage = await cache.match('/index.html');

          return cachedPage || offlineResponse();
        }
      }

      // Static assets: cache first
      const cached = await cache.match(
        url.pathname,
        { ignoreSearch: true }
      );

      if (cached) {
        return cached;
      }

      // Network fallback for uncached resources
      try {
        const response = await fetch(request);

        if (response.ok) {
          await cache.put(
            url.pathname,
            response.clone()
          );
        }

        return response;
      } catch (error) {
        return offlineResponse();
      }
    })().catch(() => offlineResponse())
  );
});

// Preserve Mock Service Worker
importScripts('/mockServiceWorker.js');
`

      writeFileSync('dist/offline-worker.js', worker)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), offlinePlugin()],
})
