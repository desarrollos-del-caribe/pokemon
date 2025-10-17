// src/service-worker.js
const CACHE_NAME = 'miapp-cache-v1';
const urlsToCache = ['/', '/index.html'];
console.log('[SW] Service Worker cargado');

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(resp => resp || fetch(event.request))
  );
});