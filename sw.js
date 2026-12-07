/* Objectif emploi Balma : lecture sans réseau.
   Les fichiers de l'appli passent par le réseau d'abord (toujours à jour), avec une copie de secours.
   Les données Supabase ne passent jamais par ici : leur copie locale est gérée par js/store.js. */
const CACHE = 'emploi-balma-2026-12-07';
const SHELL = ['./', './index.html', './css/base.css', './css/extra.css?v=30', './js/icons.js?v=6', './js/supabase-2.45.4.js', './js/store.js?v=4', './js/app.js?v=28', './manifest.webmanifest', './favicon.svg', './img/bandeau.webp', './img/menu.webp', './fonts/Lato-Regular.ttf', './fonts/Lato-Bold.ttf', './fonts/Lato-Italic.ttf', './fonts/PlayfairDisplay-Regular.ttf', './pwa/icon-192.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => fetch(u, { cache: 'no-cache' }).then(r => r.ok && c.put(u, r)).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html').then(x => x || caches.match('./')) : undefined)).then(m => m || Response.error())));
});
