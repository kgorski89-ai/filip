// Droga alertu: skrypt podpisuje i wysyła o właściwej porze, telefon włącza, sw.js pokazuje. Kto dostaje alert, sprawdza testy-etapu-5.js.
// Dostarczenia przez Google nie da się tu sprawdzić. Potwierdziła je próba na obu telefonach (ustalenie 76).
import { cz, doskutku, idz, klik, q, tekst, wyniki, wyslij, zmyslonyArkusz } from '/test/pomoc.js';
import { udawanyGoogle } from '/test/udawany-google.js';
import { hmac256, sha256 } from '/test/skroty.js';

export const ADRES = 'https://fcm.googleapis.com/fcm/send/abc:DEF_1-2';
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

/** Dwie połączone osoby i lista por wpisana w arkuszu. */
export async function skryptZPorami(...pory) {
  const g = await udawanyGoogle(zmyslonyArkusz());
  g.przygotuj(); g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon(); g.odpowiedzi.push('Olek', ''); g.polaczTelefon();
  g.karty.get('Alerty').dane.push(...pory.map(([co, godzina, osoba]) => [co, godzina, osoba, '', '', 'Opiekun']));
  const o = (...godziny) => { const przed = g.alerty.length; godziny.forEach(h => g.oGodzinie(h)); return g.alerty.length - przed; };
  return { g, o, ala: g.klucz('Ala'), olek: g.klucz('Olek'), zapisane: () => JSON.parse(g.wl.get('alerty') ?? '{}') };
}

async function testySkryptu(ok) {
  const { g, o, ala, olek, zapisane } = await skryptZPorami(['karmienie', '16.00', 'Ala'], ['spacer', '23:55', 'Olek']);
  const klucz = g.wl.get('kluczAlertow'), { publiczny, tajny } = JSON.parse(klucz);
  g.przygotuj();
  ok('zegar i klucz powstają raz', [g.zegary.map(z => z.getHandlerFunction()), g.wl.get('kluczAlertow') === klucz],
    [['wyslijAlerty'], true]);
  ok('bez włączenia', g.zapytaj(ala, 'synchronizuj').alert, { klucz: publiczny, adres: null, ostatni: null,
    osoby: [{ imie: 'Ala', wlaczone: false }, { imie: 'Olek', wlaczone: false }] });
  ok('nikt nie włączył: nic nie wychodzi', [o('2027-03-10T16:02+01:00'), g.zapytaj(ala, 'proba').kod], [0, 'ALERT']);
  ok('włączenie', g.zapytaj(ala, 'alert', { adres: ADRES }).alert.adres, ADRES);
  ok('tajny klucz nie wychodzi ze skryptu', JSON.stringify(g.zapytaj(ala, 'synchronizuj')).includes(tajny), false);
  const uOlka = g.zapytaj(olek, 'synchronizuj').alert;
  ok('druga osoba wie, że alerty są włączone, ale nie widzi adresu', [uOlka.adres, uOlka.osoby[0], JSON.stringify(uOlka).includes(ADRES)],
    [null, { imie: 'Ala', wlaczone: true }, false]);
  ok('zły adres', ['http://a.pl/x', 'https://a.pl', 'jutro'].map(adres => g.zapytaj(ala, 'alert', { adres }).kod),
    ['ALERT', 'ALERT', 'ALERT']);

  ok('przed porą nic', o('2027-03-10T09:00+01:00', '2027-03-10T15:59+01:00'), 0);
  ok('raz dziennie, choć zegar sprawdza co 5 minut', o('2027-03-10T16:02+01:00', '2027-03-10T16:07+01:00', '2027-03-10T16:12+01:00'), 1);
  ok('następnego dnia znowu, także w czasie letnim', o('2027-03-11T16:00+01:00', '2027-07-10T16:04+02:00'), 2);
  const a = g.alerty[0], p = await sprawdzPodpis(a.headers.Authorization), t = Date.parse('2027-03-10T16:02+01:00') / 1000;
  ok('wysyłka bez treści', [a.url, a.method, a.payload, a.headers.TTL, a.headers.Urgency], [ADRES, 'post', '', '28680', 'high']);
  ok('podpis ES256', [p.dobry, p.dlugosc, p.k === publiczny, p.naglowek], [true, 64, true, { typ: 'JWT', alg: 'ES256' }]);
  ok('adresat i ważność poniżej doby', [p.tresc.aud, p.tresc.exp - t], ['https://fcm.googleapis.com', 12 * 3600]);
  const podpisy = await Promise.all(g.alerty.map(x => sprawdzPodpis(x.headers.Authorization)));
  ok('każdy podpis dobry', podpisy.every(x => x.dobry), true);

  g.kodAlertu = 0; o('2027-07-11T16:00+02:00');
  ok('brak odpowiedzi: zapisany powód bez adresu telefonu', zapisane().Ala.ostatni.kod, 'Address unavailable: …');
  g.kodAlertu = 503; ok('nieudana wysyłka jest ponawiana', o('2027-07-11T16:05+02:00', '2027-07-11T16:10+02:00'), 2);
  g.kodAlertu = 201; ok('aż się uda', o('2027-07-11T16:15+02:00', '2027-07-11T16:20+02:00'), 1);
  ok('telefon widzi wynik', g.zapytaj(ala, 'synchronizuj').alert.ostatni, { kiedy: Date.parse('2027-07-11T16:15+02:00'), kod: 201 });
  g.kodAlertu = 410; ok('nieważny adres wypada', [o('2027-07-12T16:00+02:00', '2027-07-12T16:05+02:00'), zapisane().Ala.adres,
    zapisane().Ala.ostatni.kod], [1, null, 410]);
  g.kodAlertu = 201; g.zapytaj(olek, 'alert', { adres: `${ADRES}2` });
  ok('pora przed północą: raz, także gdy zegar sprawdzi po północy', [o('2027-07-13T00:01+02:00', '2027-07-13T00:06+02:00'),
    o('2027-07-13T23:55+02:00', '2027-07-14T00:00+02:00'), g.alerty.at(-1).url], [1, 1, `${ADRES}2`]);
  ok('pamięta tylko ostatnie wysyłki', Object.keys(JSON.parse(g.wl.get('wyslane'))).length, 2);
  g.karty.get('Alerty').dane[5][1] = '23.58';
  ok('zmieniona godzina działa jeszcze tego samego dnia', o('2027-07-14T00:03+02:00'), 1);
  ok('wyłączenie', [g.zapytaj(olek, 'alert', { adres: null }).alert.adres, Object.keys(zapisane())], [null, ['Ala']]);
  g.zapytaj(ala, 'alert', { adres: ADRES }); g.odpowiedzi.push('ala'); g.odlaczOsobe();
  ok('odłączona osoba nie dostaje alertu', [zapisane(), o('2027-07-14T16:00+02:00')], [{}, 0]);
}

/** Co pół godziny skrypt po cichu sprawdza adres, a po jego utracie wysyła jednego maila (ustalenia 148 i 149). */
async function testyBezpiecznika(ok) {
  const { g, o, ala, olek, zapisane } = await skryptZPorami(['spacer', '19.00', 'Ala'], ['karmienie', '20.00', 'Olek']);
  const maile = () => g.maile.slice(2), ile = (...godziny) => { const przed = g.sprawdzenia.length; o(...godziny);
    return g.sprawdzenia.length - przed; };
  const { publiczny, tajny } = JSON.parse(g.wl.get('kluczAlertow')), d = '2027-03-10T';
  ok('nikt nie włączył alertów: nie ma czego sprawdzać', ile(`${d}10:00+01:00`), 0);
  g.zapytaj(ala, 'alert', { adres: ADRES });
  ok('co pół godziny, choć zegar rusza co 5 minut', ile(...['00', '05', '10', '15', '20', '25', '30', '35']
    .map(m => `${d}10:${m}+01:00`)), 2);
  const s = g.sprawdzenia[0], p = await sprawdzPodpis(s.headers.Authorization), obcy = JSON.parse(g.wl.get('kluczProbny'));
  ok('innym kluczem, więc Google niczego nie dostarczy', [s.url, p.dobry, p.k === obcy.publiczny, p.k === publiczny, obcy.tajny === tajny],
    [ADRES, true, true, false, false]);
  ok('działający adres: bez maila i bez zmian', [maile(), zapisane().Ala.adres, zapisane().Ala.ostatni], [[], ADRES, undefined]);
  g.kodAlertu = 0; o(`${d}11:05+01:00`); g.kodAlertu = 503; o(`${d}11:40+01:00`);
  ok('awaria Google to nie utrata adresu', [maile(), zapisane().Ala.adres], [[], ADRES]);

  g.kodAlertu = 410; o(`${d}12:15+01:00`);
  ok('utrata adresu: jeden mail do właściciela', [maile().length, maile()[0]?.to, maile()[0]?.subject], [1, 'ja@example.com',
    'Filip: alerty są wyłączone (Ala)']);
  ok('mówi, co zrobić, i nie zdradza adresu ani klucza', ['Włącz alerty', '/filip/#/ustawienia', 'Nie dotarło', ADRES, ala]
    .map(x => maile()[0].body.includes(x)), [true, true, false, false, false]);
  ok('telefon wie, że ma odnowić adres', [zapisane().Ala.adres, g.zapytaj(ala, 'synchronizuj').alert.ostatni.kod], [null, 410]);
  ok('następnych maili nie ma', [ile(`${d}12:20+01:00`, `${d}13:00+01:00`, `${d}19:05+01:00`), maile().length], [0, 1]);

  g.kodAlertu = 201; g.oGodzinie(`${d}18:00+01:00`, () => g.zapytaj(ala, 'alert', { adres: ADRES })); o(`${d}18:00+01:00`);
  g.kodAlertu = 410; g.brakPoczty = true; o(`${d}19:01+01:00`);
  ok('poczta nie działa: skrypt się nie przerywa', [maile().length, zapisane().Ala.mail], [1, ['spacer o 19.00']]);
  g.brakPoczty = false; o(`${d}19:06+01:00`, `${d}19:11+01:00`);
  ok('mail idzie później, raz, z porą, która nie dotarła', [maile().length, maile()[1].body.includes('Nie dotarło: spacer o 19.00.')],
    [2, true]);

  g.kodAlertu = 201; g.zapytaj(olek, 'alert', { adres: `${ADRES}2` }); g.kodAlertu = 410; g.zapytaj(olek, 'proba');
  g.zapytaj(olek, 'alert', { adres: `${ADRES}3` }); g.kodAlertu = 201; o(`${d}19:16+01:00`);
  ok('telefon zdążył odnowić adres: maila nie ma', maile().length, 2);
  g.kodAlertu = 404; o(`${d}19:50+01:00`); ok('druga osoba: mail z jej imieniem', maile()[2]?.subject, 'Filip: alerty są wyłączone (Olek)');
  g.zapytaj(olek, 'alert', { adres: null }); o(`${d}20:30+01:00`); ok('ręczne wyłączenie bez maila', maile().length, 3);
}

/** Alert idzie bez treści, a telefon pyta skrypt, o czym przypomnieć. */
async function testyTresci(ok) {
  const { g, o, ala, olek } = await skryptZPorami(['spacer', '7.00', 'Ala'], ['karmienie', '7.30', 'Ala'], ['karmienie', '12.00', 'Ala'],
    ['spacer', '12.03', 'Ala'], ['jutro', 'rano', 'Ala']);
  const tresc = (chwila, kto = ala) => g.oGodzinie(chwila, () => g.zapytaj(kto, 'tresc')).pory.map(p => `${p.co} ${p.godzina}`);
  g.wl.set('alerty', JSON.stringify({ Ala: { adres: ADRES, dzien: '2027-03-10', ostatni: { kiedy: 1, kod: 201 } } })); // zapis z wersji 0.5
  ok('przed pierwszym alertem', [tresc('2027-03-10T06:00+01:00'), tresc('2027-03-10T06:00+01:00', olek)], [[], []]);
  o('2027-03-10T07:01+01:00');
  ok('pora i czynność', tresc('2027-03-10T07:01+01:00'), ['spacer 7.00']);
  o('2027-03-10T07:32+01:00');
  ok('następny alert nie powtarza poprzedniego', tresc('2027-03-10T07:32+01:00'), ['karmienie 7.30']);
  ok('dwie pory w jednym alercie', [o('2027-03-10T12:04+01:00'), tresc('2027-03-10T12:04+01:00')],
    [1, ['karmienie 12.00', 'spacer 12.03']]);
  o('2027-03-11T07:01+01:00', '2027-03-11T07:31+01:00');
  ok('telefon bez internetu: po powrocie oba alerty mają obie pory', [tresc('2027-03-11T07:45+01:00'), tresc('2027-03-11T07:45+01:00')],
    [['spacer 7.00', 'karmienie 7.30'], ['spacer 7.00', 'karmienie 7.30']]);
  o('2027-03-12T07:01+01:00', '2027-03-12T12:00+01:00');
  ok('niedostarczony alert wraca w następnym', tresc('2027-03-12T12:01+01:00'), ['spacer 7.00', 'karmienie 7.30', 'karmienie 12.00']);
  ok('ale nie następnego dnia', tresc('2027-03-13T00:01+01:00'), []);
  g.kodAlertu = 503; o('2027-03-13T07:00+01:00'); ok('nieudana wysyłka nie zostawia treści', tresc('2027-03-13T07:01+01:00'), []);
  g.kodAlertu = 201; g.oGodzinie('2027-03-13T17:05+01:00', () => g.zapytaj(ala, 'proba'));
  ok('próbny alert', [tresc('2027-03-13T17:05+01:00'), g.alerty.at(-1).url], [['próbny alert 17.05'], ADRES]);
  g.karty.delete('Alerty');
  ok('bez zakładki „Alerty” nic się nie psuje', [o('2027-03-14T07:00+01:00'), g.zapytaj(ala, 'synchronizuj').dane.alerty], [0, null]);
}

/** Przeglądarka z testów nie ma sw.js ani zgody, więc udajemy zgodę i usługę powiadomień. */
function udawanePowiadomienia() {
  const p = { zgoda: 'granted', zapisany: null, klucze: [], nr: 0, pytan: 0, odpowiedz: null };
  const zapis = () => ({ endpoint: `${ADRES}-${++p.nr}`, unsubscribe: async () => { p.zapisany = null; return true; } });
  const pushManager = { getSubscription: async () => p.zapisany,
    subscribe: async o => { if (p.blad) throw p.blad; p.klucze.push(o.applicationServerKey); return (p.zapisany = zapis()); } };
  const Prawdziwe = globalThis.Notification;
  globalThis.Notification = { get permission() { return p.zgoda; },
    requestPermission: async () => { p.pytan++; return (p.zgoda = p.odpowiedz ?? p.zgoda); } };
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
  g.przerob = o => { delete o.alert?.osoby; if (o.dane) delete o.dane.alerty; return { ...o, wersja: '0.5' }; };
  await idz(`#/polacz/${/polacz\/([\w-]+)/.exec(g.maile[0].htmlBody)[1]}`);
  await doskutku(() => q('#okno').open, 'pytanie o połączenie'); await wyslij(); await odczyt(); await idz('#/ustawienia');
  ok('stary skrypt: mówi, że trzeba nowszego', [tekst('#ekran').includes('Alerty wymagają nowszego skryptu'), guzik('wlacz')],
    [true, null]);
  const klucz = g.wl.get('kluczAlertow'); g.wl.delete('kluczAlertow'); g.przerob = null; await odczyt();
  ok('bez przygotowania: mówi, co wybrać w menu', [tekst('#ekran').includes('1. Przygotuj arkusz'), guzik('wlacz')], [true, null]);
  g.wl.set('kluczAlertow', klucz); await odczyt(); ok('można włączyć', [stan(), Boolean(guzik('wlacz'))], ['wyłączone', true]);

  p.zgoda = 'denied'; await klik(guzik('wlacz'));
  ok('bez zgody', [tekst('#dymek span'), wskrypcie()], ['Bez zgody na powiadomienia alerty nie przyjdą.', '']);
  p.zgoda = 'granted'; p.blad = new DOMException('x', 'AbortError'); await klik(guzik('wlacz'));
  ok('telefon odmówił', [tekst('#dymek span'), wskrypcie()], ['Nie udało się włączyć powiadomień (AbortError).', '']);
  p.blad = null; await klik(guzik('wlacz'), 60);
  ok('włączony, z kluczem ze skryptu', [stan(), wskrypcie().includes(`${ADRES}-1`), p.klucze], ['włączone na tym telefonie', true,
    [JSON.parse(klucz).publiczny]]);
  g.karty.get('Alerty').dane.push(['karmienie', '16.00', 'Ala', '', '', 'Opiekun']);
  g.oGodzinie('2027-03-10T16:02+01:00'); await odczyt();
  ok('widać ostatnią wysyłkę', /Ostatnia wysyłka10 marca.* 16:02(?! –)/.test(tekst('#ekran')), true);
  g.kodAlertu = 403; g.oGodzinie('2027-03-11T16:02+01:00'); await odczyt();
  ok('i nieudaną', tekst('#ekran').includes('nieudana (403)'), true);
  ok('raport bez adresu telefonu', [Kopia.raport(P.stan).includes('Alerty: tu, zgoda granted, wysyłka 403'),
    Kopia.raport(P.stan).includes('fcm')], [true, false]);
  await klik('[data-a=probny-alert]', 60);
  ok('próbny alert: nieudany', [tekst('#dymek span'), g.alerty.length], ['Nie udało się wysłać (403).', 3]);
  g.kodAlertu = 201; await klik('[data-a=probny-alert]', 60);
  ok('i udany', [tekst('#dymek span'), tekst('#ekran').includes('nieudana')], ['Wysłano. Alert przyjdzie za chwilę.', false]);
  p.zgoda = 'denied'; await idz('#/'); await idz('#/ustawienia');
  ok('zgoda cofnięta w telefonie', stan(), 'telefon blokuje powiadomienia');
  p.zgoda = 'granted'; g.zapytaj(g.klucz('Ala'), 'alert', { adres: `${ADRES}-inny` }); await odczyt();
  ok('włączony na innym', [stan(), Boolean(guzik('wlacz'))], ['włączone na innym urządzeniu', true]);
  await klik(guzik('wlacz'), 60); await klik(guzik('wylacz'), 60);
  ok('wyłączony, a telefon zapomina adres', [stan(), wskrypcie(), p.zapisany], ['wyłączone', '{}', null]);
  g.siec = false; await klik(guzik('wlacz'), 60);
  ok('bez internetu', [tekst('#dymek span'), stan()], ['Arkusz nie odpowiada.', 'wyłączone']);
  g.siec = true; await klik(guzik('wlacz'), 60); await klik('[data-a=rozlacz]'); await wyslij(60);
  ok('odłączony telefon nie ma adresu', [p.zapisany, guzik('wlacz'), D.S.set.alert, D.S.set.alertTu], [null, null, null, null]);
  p.koniec(); await idz('#/');
}

/** Adres potrafi zniknąć bez wiedzy aplikacji (ustalenie 146). Telefon ma go wtedy odnowić, ale tylko swój. */
async function testyOdnowienia(ok) {
  const D = await import('/js/dane.js'), P = await import('/js/polaczenie.js'), A = await import('/js/akcje-alertu.js');
  const O = await import('/js/okno.js');
  const { g, ala, zapisane } = await skryptZPorami(['karmienie', '16.00', 'Ala']), p = udawanePowiadomienia();
  const odczyt = async () => { await P.odRazu(); await doskutku(() => !P.stan.trwa, 'koniec wysyłania'); await cz(80); };
  const adres = () => zapisane().Ala?.adres ?? null, wszedzie = nr => [adres(), p.zapisany?.endpoint, D.S.set.alertTu]
    .every(a => a === `${ADRES}-${nr}`);
  await P.polacz({ url: `${location.origin}/exec`, klucz: ala }, { osoba: 'Ala', nazwa: 'x', url: '', wersja: '0.8' });
  await A.wlaczAlert(); await odczyt();
  ok('działający adres zostaje', wszedzie(1), true);

  g.kodAlertu = 410; p.zapisany = null; g.oGodzinie('2027-03-10T16:02+01:00');
  ok('Google odrzuca adres, więc skrypt go usuwa', adres(), null);
  p.zgoda = 'denied'; await odczyt(); ok('bez zgody telefon nic nie robi', [adres(), p.nr], [null, 1]);
  p.zgoda = 'granted'; g.kodAlertu = 201; O.schowajDymek(); await odczyt();
  ok('po odczycie jest nowy adres i wiadomość', [wszedzie(2), tekst('#dymek span')],
    [true, 'Alerty na tym telefonie przestały działać. Są znowu włączone.']);
  ok('i alert wychodzi', [g.oGodzinie('2027-03-11T16:02+01:00'), g.alerty.at(-1).url][1], `${ADRES}-2`);

  p.zapisany = null; O.pokazDymek('Zapisano', ['Cofnij', () => {}]); await odczyt();
  ok('adres skasowany w telefonie: nowy, zanim przepadnie alert', wszedzie(3), true);
  ok('wiadomość nie zasłania „Cofnij”', tekst('#dymek'), 'ZapisanoCofnij'); O.schowajDymek();
  p.blad = new DOMException('x', 'AbortError'); p.zapisany = null; await odczyt(); p.blad = null; await odczyt();
  ok('po nieudanej próbie jest następna', wszedzie(4), true);

  g.zapytaj(ala, 'alert', { adres: `${ADRES}-inny` }); p.zapisany = null; await odczyt();
  ok('włączonych na innym telefonie nie przejmuje', [adres(), p.nr], [`${ADRES}-inny`, 4]);
  g.zapytaj(ala, 'alert', { adres: null }); await odczyt(); ok('wyłączonych na innym telefonie nie włącza', [adres(), p.nr], [null, 4]);
  await A.wlaczAlert(); await A.wylaczAlert(); await odczyt(); ok('wyłączonych ręcznie też nie', [adres(), p.nr], [null, 5]);
  p.pytan = 0; p.zgoda = 'default'; await odczyt(); ok('i nie pyta o zgodę', p.pytan, 0);

  // Po otwarciu innej aplikacji zgoda znika, choć Filip nadal działa w tle. Najpierw telefon ją oddaje, potem ktoś odmawia.
  p.zgoda = 'granted'; await A.wlaczAlert(); Object.assign(p, { pytan: 0, zgoda: 'default', zapisany: null, odpowiedz: 'granted' });
  await odczyt(); ok('po powrocie do Filipa sam odzyskuje zgodę', [p.pytan, wszedzie(7)], [1, true]);
  Object.assign(p, { zgoda: 'default', zapisany: null, odpowiedz: 'default' }); await odczyt(); await odczyt();
  ok('po odmowie nie pyta w kółko', [p.pytan, p.nr], [2, 7]);
  await P.rozlacz(); p.koniec();
}

/** Uruchamia prawdziwy sw.js na udawanym telefonie. */
export async function udawanySw() {
  const reakcje = {}, t = { pokazane: [], otwarte: [], okna: [] };
  const self = { addEventListener: (n, f) => { reakcje[n] = f; },
    registration: { showNotification: async (...x) => { t.pokazane.push(x); } },
    clients: { matchAll: async () => t.okna, openWindow: async u => { t.otwarte.push(u); } } };
  new Function('self', 'location', await (await fetch('/sw.js')).text())(self, location);
  t.zdarzenie = async (n, e = {}) => { let koniec; reakcje[n]({ ...e, waitUntil: x => { koniec = x; } }); await koniec; };
  t.alert = async () => { await t.zdarzenie('push', { data: null }); return t.pokazane.at(-1); };
  return t;
}

async function testyPokazania(ok) {
  const D = await import('/js/dane.js'), P = await import('/js/polaczenie.js');
  const { g, ala } = await skryptZPorami(['karmienie', '16.00', 'Ala']), t = await udawanySw();
  const { alert, otwarte, pokazane, zdarzenie } = t;

  await D.przyjmij({ ...D.S.serwer, alerty: null }, [], []); // pora 16.00 z poprzednich testów psułaby wynik między 16.00 a 16.35
  ok('niepołączony telefon też coś pokazuje', [(await alert())[0], pokazane[0][1].body],
    ['Filip: karmienie albo spacer', 'Godziny są w aplikacji: Karta → Alerty.']);
  await P.polacz({ url: `${location.origin}/exec`, klucz: ala }, { osoba: 'Ala', nazwa: 'x', url: '', wersja: '0.6' });
  await doskutku(() => !P.stan.trwa && D.dane().alerty?.length === 1, 'odczyt');
  g.zapytaj(ala, 'alert', { adres: ADRES }); g.zapytaj(ala, 'proba');
  ok('treść ze skryptu', /^Filip: próbny alert o \d\d\.\d\d$/.test((await alert())[0]), true);
  ok('ten sam napis zastępuje poprzedni i znowu daje znać', [pokazane.at(-1)[1].tag === pokazane.at(-1)[0], pokazane.at(-1)[1].renotify],
    [true, true]);

  // Skrypt milczy: telefon szuka pory na własnej liście.
  const temu = min => { const x = new Date(Date.now() - min * 60000); return `${x.getHours()}.${String(x.getMinutes()).padStart(2, '0')}`; };
  const zLista = async lista => { await D.przyjmij({ ...D.S.serwer, alerty: lista }, [], []); return (await alert())[0]; };
  const w = (co, godzina, osoba) => ({ id: `${co}${godzina}`, co, godzina, osoba }), [t20, t4, t50] = [temu(20), temu(4), temu(50)];
  g.siec = false;
  ok('bez skryptu: ostatnia pora z listy', await zLista([w('karmienie', t20, 'Ala'), w('spacer', t4, 'Ala'), w('spacer', t50, 'Ala')]),
    `Filip: spacer o ${t4}`);
  ok('najpierw własna', await zLista([w('karmienie', t20, 'Ala'), w('spacer', t4, 'Olek')]), `Filip: karmienie o ${t20}`);
  ok('cudza, gdy własnej nie ma', await zLista([{ id: 'n', co: 'nieobecność', osoba: 'Olek' }, w('spacer', t4, 'Olek')]),
    `Filip: spacer o ${t4}`);
  ok('pusta lista i brak zakładki', [await zLista([]), await zLista(null)], Array(2).fill('Filip: karmienie albo spacer'));
  g.siec = true;

  let zamkniete = 0; const notification = { close: () => { zamkniete++; } };
  await zdarzenie('notificationclick', { notification });
  t.okna = [{ focus: async () => { otwarte.push('focus'); } }]; await zdarzenie('notificationclick', { notification });
  ok('dotknięcie otwiera aplikację', [zamkniete, otwarte], [2, ['./', 'focus']]);
  await P.rozlacz();
}

export default async function testy() {
  const { ok } = wyniki('alert');
  await testySkrotow(ok); await testySkryptu(ok); await testyBezpiecznika(ok); await testyTresci(ok);
  await testyEkranu(ok); await testyPokazania(ok);
  await testyOdnowienia(ok);
}
