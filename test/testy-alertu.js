// Próba z etapu 5: alert o stałej godzinie. Skrypt podpisuje i wysyła, telefon włącza, sw.js pokazuje.
// Dostarczenia przez Google nie da się tu sprawdzić. Od tego jest próba na telefonie (ustalenie 76).
import { cz, doskutku, idz, klik, q, tekst, wyniki, wyslij, zmyslonyArkusz } from '/test/pomoc.js';
import { udawanyGoogle } from '/test/udawany-google.js';
import { hmac256, sha256 } from '/test/skroty.js';

const ADRES = 'https://fcm.googleapis.com/fcm/send/abc:DEF_1-2';
const zB64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0));
const zawartosc = t => JSON.parse(new TextDecoder().decode(zB64(t)));

/** Podpis ze skryptu sprawdza kryptografia wbudowana w przeglądarkę. */
async function sprawdzPodpis(naglowek) {
  const [, jwt, k] = /^vapid t=([\w.-]+), k=([\w-]+)$/.exec(naglowek), [n, t, podpis] = jwt.split('.');
  const klucz = await crypto.subtle.importKey('raw', zB64(k), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const dobry = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, klucz, zB64(podpis), new TextEncoder().encode(`${n}.${t}`));
  return { dobry, dlugosc: zB64(podpis).length, naglowek: zawartosc(n), tresc: zawartosc(t), k };
}

async function testySkrotow(ok) {
  const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join(''), koder = new TextEncoder();
  for (const t of ['', 'abc', 'ż'.repeat(100)]) {
    const klucz = await crypto.subtle.importKey('raw', koder.encode(`k${t}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    ok(`skróty jak w przeglądarce (${t.length})`, [hex(sha256(t)), hex(hmac256(t, `k${t}`))],
      [hex(await crypto.subtle.digest('SHA-256', koder.encode(t))), hex(await crypto.subtle.sign('HMAC', klucz, koder.encode(t)))]);
  }
}

async function testySkryptu(ok) {
  const g = await udawanyGoogle(zmyslonyArkusz()), zapisane = () => JSON.parse(g.wl.get('alerty') ?? '{}');
  g.przygotuj(); g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon(); g.odpowiedzi.push('Olek', ''); g.polaczTelefon();
  const ala = g.klucz('Ala'), olek = g.klucz('Olek'), klucz = g.wl.get('kluczAlertow');
  g.przygotuj();
  ok('zegar i klucz powstają raz', [g.zegary.map(z => z.getHandlerFunction()), g.wl.get('kluczAlertow') === klucz],
    [['wyslijAlerty'], true]);
  const { publiczny, tajny } = JSON.parse(klucz);
  ok('bez włączenia', g.zapytaj(ala, 'synchronizuj').alert, { klucz: publiczny, godzina: '16.00', adres: null, ostatni: null });
  g.oGodzinie('2027-03-10T16:02+01:00'); ok('nikt nie włączył: nic nie wychodzi', g.alerty.length, 0);

  ok('włączenie', g.zapytaj(ala, 'alert', { adres: ADRES }).alert.adres, ADRES);
  ok('tajny klucz nie wychodzi ze skryptu', JSON.stringify(g.zapytaj(ala, 'synchronizuj')).includes(tajny), false);
  ok('druga osoba nie widzi cudzego adresu', g.zapytaj(olek, 'synchronizuj').alert.adres, null);
  ok('zły adres', ['http://a.pl/x', 'https://a.pl', 'jutro'].map(adres => g.zapytaj(ala, 'alert', { adres }).kod),
    ['ALERT', 'ALERT', 'ALERT']);

  const o = (...godziny) => { const przed = g.alerty.length; godziny.forEach(h => g.oGodzinie(h)); return g.alerty.length - przed; };
  ok('przed 16.00 i po 16.30 nic', o('2027-03-10T15:59+01:00', '2027-03-10T16:30+01:00', '2027-03-10T09:00+01:00'), 0);
  ok('raz dziennie, choć zegar sprawdza co 5 minut', o('2027-03-10T16:02+01:00', '2027-03-10T16:07+01:00', '2027-03-10T16:12+01:00'), 1);
  ok('następnego dnia znowu, także w czasie letnim', o('2027-03-11T16:00+01:00', '2027-07-10T16:04+02:00'), 2);
  const a = g.alerty[0], p = await sprawdzPodpis(a.headers.Authorization), t = Date.parse('2027-03-10T16:02+01:00') / 1000;
  ok('wysyłka bez treści', [a.url, a.method, a.payload, a.headers.TTL, a.headers.Urgency], [ADRES, 'post', '', '3600', 'high']);
  ok('podpis ES256', [p.dobry, p.dlugosc, p.k === publiczny, p.naglowek], [true, 64, true, { typ: 'JWT', alg: 'ES256' }]);
  ok('adresat i ważność poniżej doby', [p.tresc.aud, p.tresc.exp - t], ['https://fcm.googleapis.com', 12 * 3600]);
  const podpisy = await Promise.all(g.alerty.map(x => sprawdzPodpis(x.headers.Authorization)));
  ok('każdy podpis dobry', podpisy.every(x => x.dobry), true);

  g.kodAlertu = 0; o('2027-07-11T16:00+02:00');
  ok('brak odpowiedzi: zapisany powód bez adresu telefonu', zapisane().Ala.ostatni.kod, 'Address unavailable: …');
  g.kodAlertu = 503; ok('nieudana wysyłka jest ponawiana', o('2027-07-11T16:05+02:00', '2027-07-11T16:10+02:00'), 2);
  g.kodAlertu = 201; ok('aż się uda', o('2027-07-11T16:15+02:00', '2027-07-11T16:20+02:00'), 1);
  ok('telefon widzi wynik', g.zapytaj(ala, 'synchronizuj').alert.ostatni, { kiedy: Date.parse('2027-07-11T16:15+02:00'), kod: 201 });
  g.zapytaj(olek, 'alert', { adres: `${ADRES}2` });
  g.kodAlertu = 410; ok('dwie osoby, dwa alerty', o('2027-07-12T16:00+02:00'), 2);
  ok('nieważny adres wypada', [zapisane().Ala.adres, zapisane().Ala.ostatni.kod, o('2027-07-12T16:05+02:00')], [null, 410, 0]);
  g.kodAlertu = 201; g.zapytaj(ala, 'alert', { adres: ADRES }); g.zapytaj(olek, 'alert', { adres: ADRES });
  ok('wyłączenie', [g.zapytaj(ala, 'alert', { adres: null }).alert.adres, Object.keys(zapisane())], [null, ['Olek']]);
  g.odpowiedzi.push('olek'); g.odlaczOsobe(); ok('odłączona osoba nie dostaje alertu', [zapisane(), o('2027-07-13T16:00+02:00')], [{}, 0]);
}

/** Przeglądarka z testów nie ma sw.js ani zgody, więc udajemy zgodę i usługę powiadomień. */
function udawanePowiadomienia() {
  const p = { zgoda: 'granted', zapisany: null, klucze: [], nr: 0 };
  const zapis = () => ({ endpoint: `${ADRES}-${++p.nr}`, unsubscribe: async () => { p.zapisany = null; return true; } });
  const pushManager = { getSubscription: async () => p.zapisany,
    subscribe: async o => { if (p.blad) throw p.blad; p.klucze.push(o.applicationServerKey); return (p.zapisany = zapis()); } };
  const Prawdziwe = globalThis.Notification;
  globalThis.Notification = { get permission() { return p.zgoda; }, requestPermission: async () => p.zgoda };
  Object.defineProperty(navigator, 'serviceWorker', { value: { ready: Promise.resolve({ pushManager }) }, configurable: true });
  return Object.assign(p, { koniec: () => { globalThis.Notification = Prawdziwe; delete navigator.serviceWorker; } });
}

async function testyEkranu(ok) {
  const D = await import('/js/dane.js'), P = await import('/js/polaczenie.js'), Kopia = await import('/js/kopia.js');
  const g = await udawanyGoogle(zmyslonyArkusz()), p = udawanePowiadomienia();
  const odczyt = async () => { await P.odRazu(); await doskutku(() => !P.stan.trwa && !D.S.kolejka.length, 'koniec wysyłania');
    await cz(20); };
  const stan = () => tekst('[data-stan-alertu]'), guzik = n => q(`#ekran [data-a=${n}-alert]`), wskrypcie = () => g.wl.get('alerty') ?? '';
  g.przygotuj(); g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon();
  g.przerob = o => { delete o.alert; return { ...o, wersja: '0.4' }; };
  await idz(`#/polacz/${/polacz\/([\w-]+)/.exec(g.maile[0].htmlBody)[1]}`);
  await doskutku(() => q('#okno').open, 'pytanie o połączenie'); await wyslij(); await odczyt(); await idz('#/ustawienia');
  ok('stary skrypt: mówi, że trzeba nowszego', [tekst('#ekran').includes('Alert wymaga nowszego skryptu'), guzik('wlacz')], [true, null]);
  const klucz = g.wl.get('kluczAlertow'); g.wl.delete('kluczAlertow'); g.przerob = null; await odczyt();
  ok('bez przygotowania: mówi, co wybrać w menu', [tekst('#ekran').includes('1. Przygotuj arkusz'), guzik('wlacz')], [true, null]);
  g.wl.set('kluczAlertow', klucz); await odczyt(); ok('można włączyć', [stan(), Boolean(guzik('wlacz'))], ['wyłączony', true]);

  p.zgoda = 'denied'; await klik(guzik('wlacz'));
  ok('bez zgody', [tekst('#dymek span'), wskrypcie()], ['Bez zgody na powiadomienia alert nie przyjdzie.', '']);
  p.zgoda = 'granted'; p.blad = new DOMException('x', 'AbortError'); await klik(guzik('wlacz'));
  ok('telefon odmówił', [tekst('#dymek span'), wskrypcie()], ['Nie udało się włączyć powiadomień (AbortError).', '']);
  p.blad = null; await klik(guzik('wlacz'), 60);
  ok('włączony, z kluczem ze skryptu', [stan(), wskrypcie().includes(`${ADRES}-1`), p.klucze], ['włączony na tym telefonie', true,
    [JSON.parse(klucz).publiczny]]);
  g.oGodzinie('2027-03-10T16:02+01:00'); await odczyt();
  ok('widać ostatnią wysyłkę', /Ostatnia wysyłka10 marca.* 16:02(?! –)/.test(tekst('#ekran')), true);
  g.kodAlertu = 403; g.oGodzinie('2027-03-11T16:02+01:00'); await odczyt();
  ok('i nieudaną', tekst('#ekran').includes('nieudana (403)'), true);
  ok('raport bez adresu telefonu', [Kopia.raport(P.stan).includes('Alert: tu, zgoda granted, wysyłka 403'),
    Kopia.raport(P.stan).includes('fcm')], [true, false]);
  p.zgoda = 'denied'; await idz('#/'); await idz('#/ustawienia');
  ok('zgoda cofnięta w telefonie', stan(), 'telefon blokuje powiadomienia');
  p.zgoda = 'granted'; g.zapytaj(g.klucz('Ala'), 'alert', { adres: `${ADRES}-inny` }); await odczyt();
  ok('włączony na innym', [stan(), Boolean(guzik('wlacz'))], ['włączony na innym urządzeniu', true]);
  await klik(guzik('wlacz'), 60); await klik(guzik('wylacz'), 60);
  ok('wyłączony, a telefon zapomina adres', [stan(), wskrypcie(), p.zapisany], ['wyłączony', '{}', null]);
  g.siec = false; await klik(guzik('wlacz'), 60); ok('bez internetu', [tekst('#dymek span'), stan()], ['Arkusz nie odpowiada.', 'wyłączony']);
  g.siec = true; await klik(guzik('wlacz'), 60); await klik('[data-a=rozlacz]'); await wyslij(60);
  ok('odłączony telefon nie ma adresu', [p.zapisany, guzik('wlacz'), D.S.set.alert, D.S.set.alertTu], [null, null, null, null]);
  p.koniec(); await idz('#/');
}

/** Uruchamia prawdziwy sw.js na udawanym telefonie. */
async function testyPokazania(ok) {
  const reakcje = {}, pokazane = [], otwarte = [];
  let okna = [];
  const self = { addEventListener: (n, f) => { reakcje[n] = f; }, registration: { showNotification: async (...x) => { pokazane.push(x); } },
    clients: { matchAll: async () => okna, openWindow: async u => { otwarte.push(u); } } };
  new Function('self', 'location', await (await fetch('/sw.js')).text())(self, location);
  const zdarzenie = async (n, e = {}) => { let koniec; reakcje[n]({ ...e, waitUntil: x => { koniec = x; } }); await koniec; };
  await zdarzenie('push', { data: null });
  ok('alert bez treści coś pokazuje', [pokazane[0][0], /^Próbny alert, dotarł o \d\d\.\d\d\.$/.test(pokazane[0][1].body)], ['Filip', true]);
  let zamkniete = 0; const notification = { close: () => { zamkniete++; } };
  await zdarzenie('notificationclick', { notification });
  okna = [{ focus: async () => { otwarte.push('focus'); } }]; await zdarzenie('notificationclick', { notification });
  ok('dotknięcie otwiera aplikację', [zamkniete, otwarte], [2, ['./', 'focus']]);
}

export default async function testy() {
  const { ok } = wyniki('alert');
  await testySkrotow(ok); await testySkryptu(ok); await testyEkranu(ok); await testyPokazania(ok);
}
