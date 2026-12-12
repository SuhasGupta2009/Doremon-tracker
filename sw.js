// Service Worker for Doraemon's 4D Pocket Tracker PWA
const CACHE_NAME = 'doraemon-4d-pocket-v2';


// All app & gadget files to cache for offline use
const PRECACHE_ASSETS = [
  './doraemon_4d_pocket.html',
  './manifest.json',
  './icon.svg',
  './take_copter.html',
  './anywhere_door.html',
  './memory_bread.html',
  './small_light.html',
  './big_light.html',
  './time_cloth.html',
  './translation_konjac.html',
  './air_cannon.html',
  './pass_loop.html',
  './dress_up_camera.html',
  './what_if_booth.html',
  './time_machine.html'
];

// Optional assets (cached if uploaded to GitHub, skipped safely if absent)
const OPTIONAL_ASSETS = [
  './index.html',
  './icon.png',
  './doraemon_theme.mp3'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Cache each file safely so one missing optional file never blocks installation
      await Promise.allSettled(
        [...PRECACHE_ASSETS, ...OPTIONAL_ASSETS].map((url) =>
          cache.add(url).catch(() => null)
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Network-first strategy: gets fresh GitHub updates when online, falls back to cache offline
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);

  // Only cache same-origin files (HTML, gadgets, icon, MP3)
  if (reqUrl.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return networkRes;
      })
      .catch(() => caches.match(event.request))
  );
});