// Este archivo es necesario para que el navegador detecte la PWA como instalable.
// Actualmente no cachea archivos para funcionar siempre con los datos más frescos de Firebase.
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});