const KESH = 'restoran-v1';
const FB = 'https://www.gstatic.com/firebasejs/13.5.1/';
const SAHIFA = ['restoran.html', 'manifest.json', 'belgi-192.png', 'belgi-512.png'];
const KUTUBXONA = ['app', 'auth', 'firestore'].map(n => FB + 'firebase-' + n + '-compat.js');

self.addEventListener('install', e => {
  e.waitUntil(caches.open(KESH).then(k => Promise.all([
    k.add('restoran.html'),
    ...SAHIFA.slice(1).map(u => k.add(u).catch(() => {})),
    ...KUTUBXONA.map(u => fetch(u, { mode: 'no-cors' }).then(j => k.put(u, j)))
  ])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// avval internetdan oladi, bo'lmasa saqlangan nusxadan
self.addEventListener('fetch', e => {
  const url = e.request.url;
  const bizniki = url.startsWith(self.registration.scope) || url.startsWith(FB);
  if (e.request.method !== 'GET' || !bizniki) return;
const tarmoq = fetch(e.request, { cache: 'no-cache' }).then(async javob => {
  
    if (javob.ok || javob.type === 'opaque') {
      const k = await caches.open(KESH);
      await k.put(e.request, javob.clone());
    }
    return javob;
  });
  const nusxa = () => caches.match(e.request, { ignoreSearch: true });

  e.respondWith(new Promise((hal, rad) => {
    // internet juda sust bo'lsa, 4 soniyadan keyin nusxa ochiladi
    const soat = setTimeout(() => nusxa().then(n => n && hal(n)), 4000);
    tarmoq.then(j => { clearTimeout(soat); hal(j); })
      .catch(x => { clearTimeout(soat); nusxa().then(n => n ? hal(n) : rad(x)); });
  }));
});
