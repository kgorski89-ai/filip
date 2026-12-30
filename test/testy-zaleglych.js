// Zaległe alerty (ustalenia 150–153): co przychodzi, gdy alert nie doszedł, a droga do telefonu znowu działa. Także to, kto dostaje maila
// o wyłączonych alertach (ustalenie 156).
import { doskutku, wyniki } from '/test/pomoc.js';
import { ADRES, skryptZPorami, udawanySw } from '/test/testy-alertu.js';

const PORY = [['karmienie', '18.00', 'Ala'], ['karmienie', '7.00', 'Ala'], ['spacer', '12.00', 'Ala'], ['spacer', '12.30', 'Olek']];
const D = '2027-03-10T', chwila = (h, dzien = D) => Date.parse(`${dzien}${h}+01:00`);

/** Skrypt z zegarem, który naprawdę rusza co 5 minut. „chod” zwraca listę wysłanych w tym czasie alertów jako końcówki adresów. */
async function dzienAlertow(...pory) {
  const s = await skryptZPorami(...(pory.length ? pory : PORY)), { g } = s;
  const chod = (od, doKiedy, dzien) => { const przed = g.alerty.length;
    for (let t = chwila(od, dzien); t <= chwila(doKiedy, dzien); t += 300000) g.oGodzinie(t);
    return g.alerty.slice(przed).map(a => a.url.replace(ADRES, '')); };
  const wlacz = (h, kto = s.ala, nr = '', dzien = D) => g.oGodzinie(chwila(h, dzien), () => g.zapytaj(kto, 'alert',
    { adres: nr === null ? null : `${ADRES}${nr}` }));
  const tresc = (h, kto = s.ala, dzien = D) => g.oGodzinie(chwila(h, dzien), () => g.zapytaj(kto, 'tresc')).pory
    .map(p => `${p.co} ${p.godzina}`);
  return { ...s, chod, wlacz, tresc };
}

async function testyUtratyAdresu(ok) {
  const { g, olek, chod, tresc, wlacz } = await dzienAlertow();
  wlacz('06:00'); g.kodAlertu = 410;
  ok('adres przepadł przed porą: nic nie wychodzi', chod('06:55', '15:00'), []);
  ok('mail mówi, że zaległe przyjdą', g.maile.at(-1).body.includes('zaległe alerty z dzisiaj przyjdą'), true);
  g.kodAlertu = 201; wlacz('15:02', undefined, 'B');
  ok('po włączeniu jeden alert, choć zaległe są dwa', chod('15:05', '17:55'), ['B']);
  ok('oba są w treści, od najstarszego', tresc('17:55'), ['karmienie 7.00', 'spacer 12.00']);
  ok('następna pora już bez zaległych', [chod('18:00', '18:30'), tresc('18:30')], [['B'], ['karmienie 18.00']]);

  wlacz('18:32', olek, 'O');
  ok('pierwsze włączenie nie przynosi alertów z całego dnia', chod('18:35', '19:00'), []);
  g.karty.get('Alerty').dane.push(['spacer', '7.15', 'Ala', '', '', 'Opiekun']);
  ok('pora dopisana po fakcie też nie', chod('19:05', '19:35'), []);

  const jutro = '2027-03-11T', pojutrze = '2027-03-12T';
  chod('07:00', '12:00', jutro); wlacz('12:10', olek, null, jutro); chod('12:15', '15:00', jutro); wlacz('15:02', olek, 'O', jutro);
  ok('wyłączone ręcznie: zaległych nie ma', chod('15:05', '17:55', jutro), []);
  g.kodAlertu = 410; chod('18:00', '23:55', jutro); chod('00:00', '08:00', pojutrze); g.kodAlertu = 201;
  wlacz('08:02', undefined, 'C', pojutrze);
  ok('po północy wczorajsze przepadają', [chod('08:05', '08:30', pojutrze), tresc('08:30', undefined, pojutrze)],
    [['C'], ['karmienie 7.00', 'spacer 7.15']]);
}

async function testyInnychPrzerw(ok) {
  let s = await dzienAlertow(); s.wlacz('06:00'); s.g.kodAlertu = 503; s.chod('06:55', '11:00'); s.g.kodAlertu = 201;
  ok('awaria Google: alert wychodzi po niej', [s.chod('11:05', '11:55'), s.tresc('11:55')], [[''], ['karmienie 7.00']]);

  s = await dzienAlertow(); s.wlacz('06:00'); s.chod('06:30', '06:55');
  ok('zegar skryptu stał: po ruszeniu zaległe naraz', [s.chod('13:00', '13:30'), s.tresc('13:30')],
    [[''], ['karmienie 7.00', 'spacer 12.00']]);

  s = await dzienAlertow([...PORY[1]], [...PORY[2]], ['spacer', '23.50', 'Ala']); s.wlacz('06:00'); s.chod('06:55', '13:00');
  ok('telefon bez internetu: Google czeka z alertem do północy', s.g.alerty.map(a => a.headers.TTL), ['61200', '43200']);
  ok('i po powrocie są wszystkie pory', s.tresc('16:00'), ['karmienie 7.00', 'spacer 12.00']);
  s.chod('13:05', '23:55'); ok('późnym wieczorem czeka godzinę', s.g.alerty.at(-1).headers.TTL, '3600');
  ok('także po północy', [s.tresc('00:30', undefined, '2027-03-11T'), s.tresc('00:55', undefined, '2027-03-11T')], [['spacer 23.50'], []]);

  s = await dzienAlertow(); s.wlacz('06:00'); s.chod('06:55', '09:00'); s.wlacz('10:00', undefined, 'B');
  ok('Google przyjął alert, a telefon stracił adres przed odebraniem', [s.chod('10:05', '10:30'), s.tresc('10:30')],
    [['B'], ['karmienie 7.00']]);
  s.wlacz('10:32', undefined, 'C'); ok('odebrany nie wraca', s.chod('10:35', '11:00'), []);
}

async function testyZmianWCzasiePrzerwy(ok) {
  let s = await dzienAlertow(); s.wlacz('06:00'); s.g.kodAlertu = 410; s.chod('06:55', '13:00'); s.g.kodAlertu = 201;
  s.g.karty.get('Alerty').dane.splice(5, 1); // karmienie o 7.00
  s.wlacz('13:02'); ok('usunięta pora nie wraca', [s.chod('13:05', '13:30'), s.tresc('13:30')], [[''], ['spacer 12.00']]);

  s = await dzienAlertow(); s.wlacz('06:00'); s.wlacz('06:00', s.olek, 'O'); s.g.kodAlertu = 410; s.chod('07:00', '07:00');
  s.g.kodAlertu = 201; s.wlacz('07:02', s.olek, 'O');
  s.g.karty.get('Alerty').dane.push(['nieobecność', '', 'Ala', '2027-03-10', '', 'Ala']);
  ok('w czasie nieobecności zaległe przejmuje druga osoba', [s.chod('07:05', '07:30'), s.tresc('07:30', s.olek)],
    [['O'], ['karmienie 7.00']]);
  s.g.karty.get('Alerty').dane.pop(); s.wlacz('08:00'); ok('i nie przychodzą drugi raz', s.chod('08:05', '08:30'), []);
}

/** Ostrzeżenie idzie do osoby, której telefon nie dostaje alertów, a bez zapisanego adresu do właściciela arkusza. */
async function testyAdresataMaila(ok) {
  const { g, ala, olek, chod, wlacz } = await dzienAlertow(), polacz = (...o) => { g.odpowiedzi.push(...o); g.polaczTelefon(); };
  const utrata = dzien => { g.kodAlertu = 201; wlacz('10:00', ala, 'A', dzien); wlacz('10:00', g.klucz('Olek'), 'O', dzien);
    g.kodAlertu = 410; const przed = g.maile.length; chod('10:05', '11:00', dzien);
    return Object.fromEntries(g.maile.slice(przed).map(m => [/\((.+)\)$/.exec(m.subject)[1], m.to])); };
  ok('połączeni bez adresu: maile dostaje właściciel', utrata('2027-03-10T'), { Ala: 'ja@example.com', Olek: 'ja@example.com' });
  polacz('olek', 'olek@example.com');
  ok('ponowne połączenie z adresem: ten sam klucz, a mail idzie do tej osoby', [g.klucz('Olek') === olek, utrata('2027-03-11T')],
    [true, { Ala: 'ja@example.com', Olek: 'olek@example.com' }]);
  polacz('Olek', ''); ok('puste pole nie zmienia adresu', utrata('2027-03-12T').Olek, 'olek@example.com');
  polacz('Olek', 'nowy@example.com'); ok('nowy adres zastępuje stary', utrata('2027-03-13T').Olek, 'nowy@example.com');
  ok('telefony nie dostają adresów e-mail', [ala, olek].map(k => JSON.stringify(g.zapytaj(k, 'synchronizuj')).includes('nowy@')),
    [false, false]);
  g.odpowiedzi.push('olek'); g.odlaczOsobe(); polacz('Olek', '');
  ok('odłączenie kasuje adres', utrata('2027-03-14T').Olek, 'ja@example.com');
}

/** Po powrocie internetu Google oddaje wszystkie czekające alerty naraz, a skrypt przy każdym podaje tę samą listę. */
async function testyJednegoPowiadomienia(ok) {
  const Dane = await import('/js/dane.js'), P = await import('/js/polaczenie.js');
  const { g, ala } = await skryptZPorami(...PORY), { alert, pokazane } = await udawanySw();
  await P.polacz({ url: `${location.origin}/exec`, klucz: ala }, { osoba: 'Ala', nazwa: 'x', url: '', wersja: '1.0' });
  await doskutku(() => !P.stan.trwa && Dane.dane().alerty?.length === 4, 'odczyt');
  const czeka = (...pory) => g.wl.set('alerty', JSON.stringify({ Ala: { adres: ADRES, czekaja: pory.map(([co, godzina]) =>
    ({ co, godzina, kiedy: Date.now(), koniec: Date.now() + 60000 })) } }));
  czeka(['karmienie', '7.00'], ['spacer', '12.00'], ['karmienie', '18.00'], ['spacer', '18.00']);
  const przed = g.zapytan; await Promise.all([alert(), alert(), alert()]);
  ok('trzy alerty naraz: jedno pytanie i jedno powiadomienie', [g.zapytan - przed, pokazane.length], [1, 1]);
  ok('w tytule ostatnia pora, a pod nim wcześniejsze', [pokazane[0][0], pokazane[0][1].body],
    ['Filip: karmienie o 18.00, spacer o 18.00', 'Wcześniej: karmienie o 7.00, spacer o 12.00']);
  await alert(); ok('spóźniony zastępuje je po cichu', [pokazane[1][1].tag === pokazane[0][1].tag, pokazane[0][1].renotify,
    pokazane[1][1].renotify], [true, true, false]);
  czeka(['spacer', '19.00']); await alert();
  ok('nowa pora znowu daje znać', [pokazane[2][0], pokazane[2][1].body, pokazane[2][1].renotify], ['Filip: spacer o 19.00', '', true]);
  await P.rozlacz();
}

export default async function testy() {
  const { ok } = wyniki('zaległe');
  await testyUtratyAdresu(ok); await testyInnychPrzerw(ok); await testyZmianWCzasiePrzerwy(ok); await testyAdresataMaila(ok);
  await testyJednegoPowiadomienia(ok);
}
