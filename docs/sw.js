// Pozwala otworzyć aplikację bez internetu. Najpierw sieć, potem kopia, więc nowa wersja pojawia się sama.
// Pod tym samym adresem działają też inne aplikacje, dlatego ruszamy tylko własną pamięć („filip-…”).
// Gdy inna aplikacja skasuje naszą, „sprawdz” (wysyłane przy każdym otwarciu) pobiera pliki od nowa.
const PAMIEC = 'filip-pliki';
const PLIKI = ['./', 'index.html', 'css/motyw.css', 'css/app.css', 'manifest.webmanifest', 'icons/filip-192.png',
  ...['idzie', 'siedzi', 'cieszy', 'biegnie', 'lezy'].map(n => `grafiki/${n}.webp`),
  ...['app', 'akcje', 'akcje-alertu', 'akcje-ankiety', 'akcje-apteczki', 'akcje-planu', 'akcje-zdjec', 'alerty', 'ankieta', 'apteczka',
    'config', 'dane', 'formularze', 'html', 'kopia', 'logika', 'okno', 'pamiec-zdjec', 'pdf', 'plan', 'polaczenie', 'wysylka-zdjec',
    'wyniki', 'zdjecia'].map(n => `js/${n}.js`),
  ...['alerty', 'ankieta', 'apteczka', 'dzis', 'dziennik', 'karta', 'okna', 'okna-apteczki', 'okna-planu', 'plan', 'ustawienia', 'wykres',
    'wyniki', 'zdjecia', 'zestawienie'].map(n => `js/widoki/${n}.js`)];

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

// ───────── Alerty o karmieniu i spacerach ─────────
// Alert przychodzi bez treści. O pory pytamy skrypt, bo lista w telefonie bywa stara, a gdy skrypt nie zdąży, bierzemy je z listy.
// „limit” to ms czekania na skrypt: uśpiony telefon daje na pokazanie alertu tylko kilka sekund. „okno” to minuty od pory.

const ALERT = { limit: 6000, okno: 35 };

/** Ustawienia i ostatni odczyt arkusza. Bazy nie zakładamy, bo pusta zepsułaby aplikację. */
const zPamieci = () => new Promise(ok => {
  const r = indexedDB.open('filip-dane', 1);
  r.onupgradeneeded = () => r.transaction.abort();
  r.onerror = () => ok({});
  r.onsuccess = () => {
    const t = r.result.transaction('stan'), set = t.objectStore('stan').get('ustawienia'), serwer = t.objectStore('stan').get('serwer');
    t.oncomplete = () => { r.result.close(); ok({ set: set.result, lista: serwer.result?.alerty }); };
    t.onerror = t.onabort = () => ok({});
  };
});

async function zeSkryptu({ url, klucz }) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ klucz, akcja: 'tresc' }), signal: AbortSignal.timeout(ALERT.limit) });
  return (await r.json()).pory ?? [];
}

/** Ostatnia miniona pora tej osoby. Gdy takiej nie ma, czyjakolwiek, bo w czasie nieobecności alerty dostaje druga osoba. */
function zListy({ set, lista }) {
  const teraz = new Date(), minelo = ({ godzina }) => { const [, g, m] = /^(\d{1,2})[.:](\d\d)$/.exec(godzina ?? '') ?? [];
    return g ? (teraz.getHours() * 60 + teraz.getMinutes() - g * 60 - m + 1440) % 1440 : Infinity; };
  const blisko = (lista ?? []).filter(w => minelo(w) < ALERT.okno), moje = blisko.filter(w => w.osoba === set?.osoba);
  const wybrane = moje.length ? moje : blisko, ostatnia = Math.min(...wybrane.map(minelo));
  return wybrane.filter(w => minelo(w) === ostatnia);
}

const napis = pory => pory.map(p => `${p.co} o ${p.godzina}`).join(', ');
let trwa = null, ostatni = { tag: '', kiedy: 0 };

/**
 * Chrome wymaga, żeby po każdym alercie coś było widać. Ten sam napis zastępuje poprzedni i znowu daje znać, ale nie w ciągu minuty:
 * po powrocie internetu przychodzą wszystkie zaległe alerty naraz i każdy ma tę samą treść. Android ucina długi tytuł, dlatego jest
 * w nim tylko ostatnia pora, a wcześniejsze są pod nim.
 */
async function pokazAlert() {
  const pamiec = await zPamieci();
  let pory = [];
  try { pory = await zeSkryptu(pamiec.set); } catch { /* brak odpowiedzi albo telefon nie jest połączony */ }
  if (!pory.length) pory = zListy(pamiec);
  const zOstatniej = p => p.godzina === pory.at(-1).godzina, wczesniej = pory.filter(p => !zOstatniej(p));
  const tytul = `Filip: ${napis(pory.filter(zOstatniej)) || 'karmienie albo spacer'}`;
  const body = !pory.length ? 'Godziny są w aplikacji: Karta → Alerty.' : wczesniej.length ? `Wcześniej: ${napis(wczesniej)}` : '';
  const tag = pory.length ? tytul + body : tytul, renotify = tag !== ostatni.tag || Date.now() - ostatni.kiedy > 60000;
  ostatni = { tag, kiedy: Date.now() };
  return self.registration.showNotification(tytul, { body, tag, renotify, icon: 'icons/filip-192.png', lang: 'pl' });
}
/** Alerty, które przychodzą naraz, pytają skrypt raz i pokazują jedno powiadomienie. */
self.addEventListener('push', e => e.waitUntil(trwa ??= pokazAlert().finally(() => { trwa = null; })));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(o => (o[0] ? o[0].focus() : self.clients.openWindow('./'))));
});
