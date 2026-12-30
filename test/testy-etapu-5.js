// Etap 5 na ekranie: pory, osoby i nieobecności, od dotknięcia do alertu na właściwym telefonie. Numery scenariuszy są ze SPEC.md.
import { DZIS, cz, doskutku, dymek, idz, klik, q, qa, tekst, wybierz, wyniki, wyslij, zmyslonyArkusz } from '/test/pomoc.js';
import { udawanyGoogle } from '/test/udawany-google.js';

const ADRES = 'https://fcm.googleapis.com/fcm/send/';
const osoba = imie => tekst(`[data-osoba="${imie}"] .opis small`);
const listaPor = () => qa('[data-czesc=pory] li').map(tekst);
const pora = godzina => qa('[data-czesc=pory] button').find(b => tekst(b.querySelector('time')) === godzina);
const wpisz = (nazwa, wartosc) => { q(`#okno [name="${nazwa}"]`).value = wartosc; };
const blad = () => tekst('#okno [data-blad]');

function testyGodzin(ok, A) {
  ok('godziny', ['7.00', '07:00', '23.59', '24.00', '7.5', 'rano', '', undefined].map(A.minuty), [420, 420, 1439, ...Array(5).fill(null)]);
  ok('godzina z dwóch list', [A.zlozGodzine('7', '05'), A.zlozGodzine('0', '00'), A.zlozGodzine('', '00'), A.zlozGodzine(null, null)],
    ['7.05', '0.00', '', '']);
  ok('godzina na dwie listy', ['7.05', '07:00', '16.30', 'rano', undefined].map(x => Object.values(A.rozlozGodzine(x)).join(' ')),
    ['7 05', '7 00', '16 30', ' 00', ' 00']);
  ok('minuty co 5 i ta z arkusza', [A.listaMinut('00').length, A.listaMinut('00').at(-1), A.listaMinut('03').slice(0, 3)],
    [12, '55', ['00', '03', '05']]);
}

/** Kto dostaje alert, liczą dwa miejsca: telefon i skrypt. Tu widać, czy zgadzają się w każdym układzie. */
async function testyZgodnosci(ok, A) {
  const g = await udawanyGoogle(zmyslonyArkusz()), osoby = ['Ala', 'Olek', 'Iga'];
  g.przygotuj(); g.doGet();
  osoby.forEach(o => { g.odpowiedzi.push(o, ''); g.polaczTelefon(); g.zapytaj(g.klucz(o), 'alert', { adres: ADRES + o }); });
  const dni = [null, ['', ''], ['2027-03-10', ''], ['2027-03-01', '2027-03-10'], ['2027-03-01', '2027-03-09'], ['2027-03-11', ''],
    ['2027-03-01', 'marzec']];
  const roznice = [], K = g.karty.get('Alerty');
  let nr = 0, sprawdzone = 0;
  for (const a of dni) for (const b of dni) for (const c of [null, ['', '']]) for (const kto of ['Ala', 'Olek', 'Obca', '']) {
    const dnia = t => (/^\d{4}/.test(t) ? new Date(`${t}T00:00:00+01:00`) : t), nieobecni = [a, b, c].map((d, i) => d && [osoby[i], ...d])
      .filter(Boolean);
    K.dane.length = 4;
    K.dane.push(['karmienie', '16.00', kto, '', '', 'x', `p${nr++}`], ...nieobecni.map(([o, od, koniec]) =>
      ['nieobecność', '', o, dnia(od), dnia(koniec), 'x', `n${nr++}`]));
    const przed = g.alerty.length; g.oGodzinie('2027-03-10T16:01+01:00');
    const skrypt = g.alerty.slice(przed).map(x => x.url.replace(ADRES, ''));
    const dane = { alerty: [{ co: 'karmienie', godzina: '16.00', osoba: kto }, ...nieobecni.map(([o, od, koniec]) =>
      ({ co: 'nieobecność', osoba: o, od, do: koniec }))] };
    const telefon = A.odbiorcy(dane, dane.alerty[0], osoby, DZIS).filter(o => osoby.includes(o));
    sprawdzone++;
    if (JSON.stringify(skrypt) !== JSON.stringify(telefon)) roznice.push([a, b, c, kto, skrypt, telefon]);
  }
  ok('skrypt i telefon wybierają te same osoby', [sprawdzone, roznice.slice(0, 3)], [392, []]);
}

export default async function testy() {
  const { ok } = wyniki('etap 5');
  const D = await import('/js/dane.js'), P = await import('/js/polaczenie.js'), A = await import('/js/alerty.js');
  const Kopia = await import('/js/kopia.js');
  testyGodzin(ok, A);
  await testyZgodnosci(ok, A);

  const g = await udawanyGoogle(zmyslonyArkusz()), K = n => g.karty.get(n), d = t => new Date(`${t}T00:00:00+01:00`);
  const spokoj = () => doskutku(() => !P.stan.trwa && !D.S.kolejka.length, 'koniec wysyłania');
  const odczyt = async () => { await P.odRazu(); await spokoj(); await cz(20); };
  const arkusz = () => g.wiersze('Alerty').map(x => x.slice(0, 6));
  // Zegar ruszył też 5 minut wcześniej. Bez tego skrypt uznałby, że stał od poprzedniej próby, i wysłałby zaległe.
  const doKogo = chwila => { g.wl.set('zegar', JSON.stringify({ kiedy: Date.parse(chwila) - 300000 }));
    const przed = g.alerty.length; g.oGodzinie(chwila);
    return g.alerty.slice(przed).map(x => x.url.replace(ADRES, '')); };
  const dzien = async dz => { globalThis.__dzis = dz; await idz('#/'); await idz('#/karta'); };
  globalThis.__dzis = DZIS;

  // ── Starszy skrypt i brak zakładki
  g.przygotuj(); g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon(); g.odpowiedzi.push('Olek', ''); g.polaczTelefon();
  g.przerob = o => { if (o.dane) delete o.dane.alerty; delete o.alert?.osoby; return { ...o, wersja: '0.5' }; };
  await idz(`#/polacz/${/polacz\/([\w-]+)/.exec(g.maile[0].htmlBody)[1]}`);
  await doskutku(() => q('#okno').open, 'pytanie o połączenie'); await wyslij(); await spokoj();
  await idz('#/karta'); await klik('[data-a=czesc][data-id=alerty]');
  ok('stary skrypt: mówi, że trzeba nowszego', [tekst('#ekran .pusto').includes('nowszego skryptu'), q('[data-a=dodaj-pore]')],
    [true, null]);
  g.przerob = null; g.karty.delete('Alerty'); await odczyt();
  ok('brak zakładki: mówi, co wybrać w menu', tekst('#ekran .pusto').includes('1. Przygotuj arkusz'), true);

  // ── 68: na start godziny karmienia z Planu dnia
  const plan = (od, koniec, pora, rodzaj) => [od && d(od), koniec && d(koniec), pora, rodzaj, 'Nazwa', '', '', 'Opiekun'];
  K('Plan dzienny').dane.push(plan('2026-01-01', '', '20.00', 'karma mokra'), plan('2026-01-01', '', '12.00', 'karma mokra'),
    plan('', '', '12.00', 'karma sucha'), plan('2026-01-01', '', '16.00', 'karma sucha'), plan('2026-01-01', '', '9.00', 'suplement'),
    plan('2026-01-01', '2026-02-01', '8.00', 'karma sucha'), plan('2026-01-01', '', 'spacery', 'smaczki'));
  g.przygotuj(); g.przygotuj(); await odczyt();
  ok('68: trzy karmienia z planu, osobę wybiera się w telefonie', [arkusz(), listaPor()],
    [['12.00', '16.00', '20.00'].map(h => ['karmienie', h, '', '', '', 'Plan dzienny']),
      ['12.00', '16.00', '20.00'].map(h => `${h}Karmienie wybierz osobę`)]);
  ok('zakładka ma opis, nagłówek i ukryte ID', [K('Alerty').dane[3], K('Alerty').ukryte], [['Co', 'Godzina', 'Osoba', 'Od', 'Do',
    'Skąd wpis', 'ID'], [7]]);
  g.zapytaj(g.klucz('Ala'), 'alert', { adres: `${ADRES}Ala` });
  ok('bez osoby alert nie wychodzi', doKogo('2027-03-09T16:01+01:00'), []);
  await odczyt(); ok('widać, kto nie włączył alertów', [osoba('Ala'), osoba('Olek')], ['dostaje swoje alerty',
    'alerty nie są włączone na telefonie']);
  g.zapytaj(g.klucz('Olek'), 'alert', { adres: `${ADRES}Olek` }); await odczyt();

  // ── Pory: wybór osoby, dodanie, poprawka, usunięcie, Cofnij
  for (const [h, o] of [['12.00', 'Ala'], ['16.00', 'Olek'], ['20.00', 'Ala']]) {
    await klik(pora(h)); await wybierz('osoba', o); await wyslij();
  }
  await klik('[data-a=dodaj-pore]'); ok('bez zegara Androida, który ucina przycisk', qa('#okno input[type=time]').length, 0);
  await wyslij(); const bledy = [blad()];
  wpisz('godzina', '7'); await wyslij(); bledy.push(blad());
  await wybierz('co', 'spacer'); await wyslij(); bledy.push(blad());
  ok('brakujące pola', bledy, ['Wybierz godzinę.', 'Zaznacz karmienie albo spacer.', 'Zaznacz, kto dostaje alert.']);
  await wybierz('osoba', 'Olek'); await wyslij();
  ok('nowa pora', [tekst('#dymek span'), tekst(pora('7.00'))], ['Dodano: spacer o 7.00, Olek',
    '7.00Spacer Olek · czeka na wysłanie']);
  await spokoj(); await cz(20);
  ok('w arkuszu', arkusz().at(-1), ['spacer', '7.00', 'Olek', '', '', 'Aplikacja: Ala']);
  ok('pory są po kolei', listaPor(), ['7.00Spacer Olek', '12.00Karmienie Ala', '16.00Karmienie Olek', '20.00Karmienie Ala']);
  await klik(pora('7.00')); ok('okno zna obecne wartości', [q('#okno [name=godzina]').value, q('#okno [name=minuty]').value,
    qa('#okno input:checked').map(x => x.value)], ['7', '00', ['spacer', 'Olek']]);
  wpisz('godzina', '6'); wpisz('minuty', '30'); await wyslij(); ok('zmiana godziny', Boolean(pora('6.30')), true);
  await klik(dymek('Cofnij')); ok('i jej cofnięcie', [Boolean(pora('6.30')), Boolean(pora('7.00'))], [false, true]);
  await klik(pora('7.00')); await klik('#okno [data-a=usun]');
  ok('usunięcie', [tekst('#dymek span'), listaPor().length], ['Usunięto: spacer', 3]);
  await klik(dymek('Cofnij')); await odczyt(); ok('przywrócenie', [listaPor().length, arkusz().length], [4, 4]);
  K('Alerty').dane.push(['spacer', 'wieczorem', 'Ala', '', '', 'Opiekun']); await odczyt();
  ok('godzina wpisana słowami: do poprawienia, a reszta działa', [listaPor()[0], doKogo('2027-03-09T12:01+01:00')],
    ['wieczoremSpacer popraw godzinę', ['Ala']]);
  await klik(pora('wieczorem')); await klik('#okno [data-a=usun]'); await spokoj();

  // ── Scenariusz 19: tylko przypisana osoba
  ok('19: o 16.00 tylko Olek', [doKogo('2027-03-10T16:02+01:00'), doKogo('2027-03-10T20:02+01:00')], [['Olek'], ['Ala']]);

  // ── Scenariusz 20: nieobecność do piątku (12.03.2027 to piątek)
  await klik('[data-osoba=Ala] [data-a=nieobecnosc]');
  ok('okno mówi, kto dostanie alerty', tekst('#okno form > p').includes('wszystkie alerty dostaje Olek'), true);
  wpisz('do', '2027-03-09'); await wyslij(); ok('miniony dzień', blad(), 'Ten dzień już minął.');
  wpisz('do', '2027-03-12'); await wyslij(); await spokoj(); await cz(20);
  ok('20: widać u obu osób', [tekst('#dymek span'), osoba('Ala'), osoba('Olek'), tekst(pora('12.00')),
    q('[data-osoba=Olek] .zapisz')],
    ['Nieobecność do 12.03.2027.', 'nieobecność do 12.03.2027', 'dostaje wszystkie alerty',
      '12.00Karmienie Ala · teraz dostaje Olek', null]);
  ok('20: do piątku włącznie wszystko dostaje Olek', ['11', '12'].flatMap(x => ['07:01', '12:01', '16:01', '20:01'].flatMap(h =>
    doKogo(`2027-03-${x}T${h}+01:00`))), Array(8).fill('Olek'));
  ok('20: od soboty każdy swoje', ['07:01', '12:01', '16:01', '20:01'].flatMap(h => doKogo(`2027-03-13T${h}+01:00`)),
    ['Olek', 'Ala', 'Olek', 'Ala']);
  await dzien('2027-03-13'); ok('20: w telefonie też', [osoba('Ala'), osoba('Olek'), tekst(pora('12.00'))],
    ['dostaje swoje alerty', 'dostaje swoje alerty', '12.00Karmienie Ala']);

  // ── 69: bez daty, aż do „Jestem”; koniec można dopisać później
  await klik('[data-osoba=Ala] [data-a=nieobecnosc]'); await wyslij(); await spokoj(); await cz(20);
  ok('69: bez daty', [osoba('Ala'), doKogo('2027-06-01T12:01+02:00')], ['nieobecność bez daty końca', ['Olek']]);
  await klik('[data-osoba=Ala] button.opis'); wpisz('do', '2027-03-20'); await wyslij();
  const nieobecnosci = () => D.dane().alerty.filter(w => w.co === 'nieobecność').length;
  ok('koniec dopisany później', [osoba('Ala').startsWith('nieobecność do 20.03.2027'), nieobecnosci()], [true, 2]);
  await klik('[data-a=jestem]');
  ok('„Jestem” tego samego dnia usuwa wpis', [osoba('Ala'), nieobecnosci()], ['dostaje swoje alerty', 1]);
  await klik(dymek('Cofnij')); await spokoj(); await dzien('2027-03-15'); await klik('[data-a=jestem]'); await spokoj();
  ok('„Jestem” po kilku dniach kończy nieobecność wczoraj', [arkusz().at(-1).slice(2, 5), osoba('Ala'), doKogo('2027-03-15T12:01+01:00')],
    [['Ala', '2027-03-13', '2027-03-14'], 'dostaje swoje alerty', ['Ala']]);

  // ── Scenariusz 21: nie ma nikogo
  await klik('[data-osoba=Ala] [data-a=nieobecnosc]'); await wyslij(); await spokoj();
  K('Alerty').dane.push(['nieobecność', '', 'Olek', d('2027-03-15'), '', 'Aplikacja: Olek']); await odczyt();
  ok('21: aplikacja o tym mówi', [tekst('[data-czesc=nikogo]').startsWith('Nieobecność zaznaczyły wszystkie osoby'), tekst(pora('12.00'))],
    [true, '12.00Karmienie Ala']);
  await idz('#/'); ok('21: także na ekranie Dziś', tekst('.pasek-stanu.uwaga').includes('przychodzą jak zwykle'), true);
  ok('21: alerty idą do przypisanych', [doKogo('2027-03-16T12:01+01:00'), doKogo('2027-03-16T16:01+01:00')], [['Ala'], ['Olek']]);
  await klik('.pasek-stanu[data-a=alerty]'); ok('pasek prowadzi do alertów', Boolean(q('[data-czesc=osoby]')), true);

  // ── Bez internetu, kopia danych, odłączona osoba
  g.siec = false; await klik('[data-a=jestem]'); await cz(300);
  ok('bez internetu: widać od razu, a skrypt jeszcze nie wie', [osoba('Ala'), doKogo('2027-03-17T12:01+01:00')],
    ['dostaje wszystkie alerty', ['Ala']]);
  g.siec = true; await odczyt();
  ok('po powrocie sieci dociera', arkusz().filter(x => x[0] === 'nieobecność' && x[2] === 'Ala' && !x[4]).length, 0);
  const kopia = Kopia.trescKopii(), usuniety = D.dane().alerty.find(w => w.godzina === '7.00');
  g.zapytaj(g.klucz('Olek'), 'synchronizuj', { zmiany: [{ nr: 1, op: 'usun', zakladka: 'alerty', id: usuniety.id }] }); await odczyt();
  const brak = Kopia.brakujace(kopia); ok('kopia zna pory', [brak.razem, brak.alerty.map(w => w.godzina)], [1, ['7.00']]);
  const zle = g.zapytaj(g.klucz('Olek'), 'synchronizuj', { zmiany: [{ nr: 1, op: 'dodaj', zakladka: 'alerty', id: 'z1',
    pola: { co: 'spacer', godzina: '25.00', osoba: 'Ala' } }] }).wyniki[0];
  ok('skrypt odrzuca złą godzinę', [zle.stan, zle.blad], ['blad', 'Niepoprawna godzina.']);
  g.odpowiedzi.push('Olek'); g.odlaczOsobe();
  ok('pory odłączonej osoby przejmuje ta, która została', doKogo('2027-03-18T16:01+01:00'), ['Ala']);
  await klik('[data-a=czesc][data-id=karta]'); await P.rozlacz(); globalThis.__dzis = DZIS; await idz('#/');
}
