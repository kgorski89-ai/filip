// Pozwala otworzyć aplikację bez internetu. Najpierw sieć, potem kopia, więc nowa wersja pojawia się sama.
// Pod tym samym adresem działają też inne aplikacje, dlatego ruszamy tylko własną pamięć („filip-…”).
// Gdy inna aplikacja skasuje naszą, „sprawdz” (wysyłane przy każdym otwarciu) pobiera pliki od nowa.
const PAMIEC = 'filip-pliki';
const PLIKI = ['./', 'index.html', 'css/motyw.css', 'css/app.css', 'manifest.webmanifest', 'icons/ikona-192.png',
  ...['app', 'akcje', 'akcje-ankiety', 'akcje-planu', 'ankieta', 'config', 'dane', 'formularze', 'html', 'kopia', 'logika', 'okno', 'pdf',
    'plan', 'polaczenie', 'wyniki'].map(n => `js/${n}.js`),
  ...['ankieta', 'dzis', 'dziennik', 'karta', 'okna', 'okna-planu', 'plan', 'ustawienia', 'wykres', 'wyniki',
    'zestawienie'].map(n => `js/widoki/${n}.js`)];

self.addEventListener('install', e => e.waitUntil(caches.open(PAMIEC).then(c => c.addAll(PLIKI)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('filip-') && n !== PAMIEC).map(n => caches.delete(n))))
    .then(() => self.clients.claim())));

self.addEventListener('message', e => {
  if (e.data !== 'sprawdz') return;
  e.waitUntil(caches.open(PAMIEC).then(async c => {
    for (const p of PLIKI) if (!await c.match(p)) await c.add(p).catch(() => {});
  }));
});

async function zSieci(req) {
  const c = await caches.open(PAMIEC);
  const zapas = () => c.match(req, { ignoreSearch: true });
  const siec = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; });
  siec.catch(() => {});
  const limit = new Promise(ok => setTimeout(async () => ok(await zapas()), 2500));
  try { return (await Promise.race([siec, limit])) ?? await siec; }
  catch { return (await zapas()) ?? Response.error(); }
}

self.addEventListener('fetch', e => {
  const { request: req } = e, u = new URL(req.url);
  if (req.method === 'GET' && u.origin === location.origin && u.href.startsWith(self.registration.scope)) e.respondWith(zSieci(req));
});
