// Pointeuse : garde une copie de l'application pour qu'elle s'ouvre même sans Internet.
// Réseau d'abord (toujours la dernière version), copie locale si pas de connexion.
const CACHE = 'pointeuse-v1';
const FICHIERS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Firebase, polices et autres services : on ne touche pas
  if (url.origin !== location.origin && !/gstatic\.com\/firebasejs|fonts\.(googleapis|gstatic)\.com/.test(url.href)) return;
  e.respondWith(
    fetch(req).then(rep => {
      if (rep && rep.status === 200) { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(req, copie)); }
      return rep;
    }).catch(() => caches.match(req, { ignoreSearch: url.origin === location.origin }).then(r => r || caches.match('./index.html')))
  );
});
