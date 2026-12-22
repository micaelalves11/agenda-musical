// Guarda a "casca" do site para abrir rápido e permitir instalar como app.
// Os dados sempre vêm na hora do Apps Script (não ficam guardados aqui).
var CACHE = 'agenda-musical-v3';
var ARQUIVOS = ['./', './index.html', './config.js', './manifest.json', './icone-192.png', './icone-512.png', './favicon-32.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (nomes) {
    return Promise.all(nomes.filter(function (n) { return n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return; // Apps Script: direto na internet
  if (/\.(mp3|m4a|mp4)$/i.test(url.pathname) || e.request.headers.has('range')) return; // áudio/vídeo: direto, sem guardar (permite avançar e voltar)
  // Primeiro tenta a internet (versão mais nova); sem internet, usa a cópia guardada
  e.respondWith(fetch(e.request).then(function (r) {
    var copia = r.clone();
    caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
    return r;
  }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match('./index.html'); }); }));
});
