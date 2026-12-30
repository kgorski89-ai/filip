// Cała aplikacja: ekrany, zapis w telefonie i prawdziwy Kod.gs na udawanym arkuszu. Numery scenariuszy są ze SPEC.md.
import { DZIS, cz, doskutku, dymek, idz, kafelek, klik, q, qa, tekst, wybierz, wyniki, wyslij, zmienObjaw, zmyslonyArkusz }
  from '/test/pomoc.js';
import { udawanyGoogle } from '/test/udawany-google.js';

export default async function testy() {
  if (location.hostname !== 'localhost') throw new Error('Tylko na localhost');
  const { ok } = wyniki('aplikacja');
  await new Promise(r => { const o = indexedDB.deleteDatabase('filip-dane'); o.onsuccess = o.onerror = o.onblocked = r; });
  globalThis.__dzis = DZIS;
  const g = await udawanyGoogle(zmyslonyArkusz());
  const D = await import('/js/dane.js'), P = await import('/js/polaczenie.js');
  await import('/js/app.js');
  const rejestr = () => D.dane().rejestr, zRodzajem = r => rejestr().filter(x => x.rodzaj === r);
  const wArkuszu = r => g.wiersze('Rejestr').filter(x => x[2] === r);
  const spokoj = () => doskutku(() => !P.stan.trwa && !D.S.kolejka.length, 'koniec wysyłania');
  const odczyt = async () => { await P.odRazu(); await spokoj(); await cz(20); };
  const dzien = async d => { globalThis.__dzis = d; await idz('#/dziennik'); await idz('#/'); };

  // ── Przed połączeniem: kafelki działają, wpis czeka
  await cz(50);
  ok('bez połączenia widać kafelki', qa('.kafelek').length, 9);
  ok('bez połączenia uprzedza', tekst('.pasek-stanu').includes('nie jest połączony'), true);

  // ── Połączenie z linku z maila
  g.przygotuj(); g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon();
  await idz(`#/polacz/${/polacz\/([\w-]+)/.exec(g.maile[0].htmlBody)[1]}`);
  await doskutku(() => q('#okno').open, 'pytanie o połączenie');
  ok('klucz znika z adresu', location.hash.includes('polacz'), false);
  await wyslij(); await spokoj(); await cz(30);
  ok('dane przyszły', [D.S.set.osoba, rejestr().length, location.hash], ['Ala', 10, '#/']);

  // ── Ekran główny
  ok('najbliższy termin', tekst('.najblizej').replace(/ ?Zapisz$/, ''), 'Najbliżej: 15 marca, za 5 dniSzczepienie: leptospiroza');
  ok('kafelki po terminie', qa('.kafelek.po').map(k => k.dataset.id), ['kleszcze', 'odrobaczanie', 'pazury', 'cartrophen']);
  ok('Cartrophen w trakcie serii', tekst('[data-id=cartrophen] em'), 'dawka 4 7 dni po terminie');
  ok('pozostałe', qa('.wiersz strong').map(x => x.textContent), ['Abonament', 'Szczepienie: wścieklizna', 'Echo serca']);
  ok('w porządku', qa('.zwijane li span').map(x => x.textContent), ['Badanie krwi']);

  // ── Scenariusz 1: kleszcze jednym dotknięciem
  await klik(kafelek('kleszcze')); await klik(kafelek('kleszcze'));
  ok('1: jeden wpis, dziś, ten sam preparat', zRodzajem('Kleszcze i pchły').slice(1).map(x => [x.data, x.co, x.kategoria]),
    [[DZIS, 'Preparat A 80 mg', 'Kleszcze i pchły']]);
  ok('1: znika z „po terminie”, jest łapka', [kafelek('kleszcze').className, tekst('#dymek span')],
    ['kafelek jest', 'Zapisano dziś: Kleszcze i pchły, Preparat A 80 mg']);
  await spokoj();
  ok('1: w arkuszu', wArkuszu('Kleszcze i pchły').at(-1).slice(0, 9),
    [DZIS, 'Kleszcze i pchły', 'Kleszcze i pchły', 'Preparat A 80 mg', '', '', '', '', 'Aplikacja: Ala']);

  // ── Scenariusz 12: Cofnij
  await klik(dymek('Cofnij')); await spokoj();
  ok('12: wpis zniknął, termin wrócił', [zRodzajem('Kleszcze i pchły').length, kafelek('kleszcze').className,
    wArkuszu('Kleszcze i pchły').length, g.wiersze('Kosz', 2).length], [1, 'kafelek po', 1, 1]);

  // ── Scenariusz 3: wczoraj
  await cz(1000); await klik(kafelek('kleszcze')); await klik(dymek('Zmień'));
  await wybierz('kiedy', 'wczoraj'); await wyslij(); await spokoj();
  ok('3: data wczorajsza', [zRodzajem('Kleszcze i pchły').at(-1).data, wArkuszu('Kleszcze i pchły').at(-1)[0]],
    ['2027-03-09', '2027-03-09']);
  await klik(dymek('Cofnij')); await spokoj();
  ok('3: cofnięcie zmiany', wArkuszu('Kleszcze i pchły').at(-1)[0], DZIS);

  // ── Scenariusz 2: druga osoba 3 dni później
  await cz(1000); await dzien('2027-03-13');
  await klik(kafelek('kleszcze'));
  ok('2: pyta', tekst('#okno p'), 'Ostatnio 3 dni temu, dodał(a) Ala. Zapisać mimo to?');
  await klik('#okno .cichy'); ok('2: „Nie zapisuj”', zRodzajem('Kleszcze i pchły').length, 2);
  await cz(1000); await klik(kafelek('kleszcze')); await wyslij(); await spokoj();
  ok('2: „Zapisz mimo to”', zRodzajem('Kleszcze i pchły').length, 3);
  await klik(dymek('Cofnij')); await dzien(DZIS);

  // ── Scenariusz 4: Cartrophen
  await klik(kafelek('cartrophen'));
  ok('4: czwarta dawka', zRodzajem('Cartrophen').at(-1).co, 'Cartrophen Vet, seria 4, dawka 4');
  ok('4: po serii termin za pół roku', kafelek('cartrophen').className, 'kafelek jest');
  await cz(1000); await dzien('2027-08-15'); await klik(kafelek('cartrophen'));
  ok('4: po 5 miesiącach nowa seria', zRodzajem('Cartrophen').at(-1).co, 'Cartrophen Vet, seria 5, dawka 1');
  await klik(dymek('Zmień')); q('#okno [name=dawka]').value = '2'; await wyslij();
  ok('4: numer można poprawić', zRodzajem('Cartrophen').at(-1).co, 'Cartrophen Vet, seria 5, dawka 2');
  D.usun('rejestr', zRodzajem('Cartrophen').at(-1).id); await dzien(DZIS);

  // ── Scenariusz 5: groomer
  await klik(kafelek('groomer')); await wybierz('co', 'Pazury'); await wyslij(); await spokoj();
  ok('5: dwa wiersze', g.wiersze('Rejestr').slice(-2).map(x => [x[0], x[2], x[3], x[5]]),
    [[DZIS, 'Groomer', 'Kąpiel u groomera', 'Groomer'], [DZIS, 'Pazury', 'Obcięcie pazurów', 'Groomer']]);
  ok('5: oba terminy przeliczone', [kafelek('groomer').className, kafelek('pazury').className], ['kafelek jest', 'kafelek jest']);
  await klik(dymek('Zmień')); await wybierz('kiedy', 'wczoraj'); await wyslij(); await spokoj();
  ok('5: zmiana dnia obu', g.wiersze('Rejestr').slice(-2).map(x => x[0]), ['2027-03-09', '2027-03-09']);

  // ── Scenariusz 6: objaw, a tydzień później gruczoły
  await klik(kafelek('objaw')); await klik('#okno [data-id="Lizanie i drapanie"]'); await wybierz('szczegol', 'pod ogonem');
  q('#okno [name=szczegoly]').value = 'od rana'; await wyslij();
  await dzien('2027-03-17'); await klik(kafelek('gruczoly')); await spokoj();
  await idz('#/dziennik'); ok('6: objaw w dzienniku', tekst('.wpisy li b'), 'Lizanie i drapanie: pod ogonem');
  await klik('[data-a=czesc][data-id=wszystko]');
  ok('6: widać oba', qa('.wpisy b').slice(0, 2).map(x => x.textContent), ['Czyszczenie gruczołów', 'Lizanie i drapanie: pod ogonem']);
  await dzien(DZIS);
  await klik(kafelek('objaw')); await klik('#okno [data-id="Kał"]'); await wybierz('szczegol', 'czarny, smolisty');
  ok('ostrzeżenie o smolistym kale', [q('[data-ostrzezenie]').hidden, tekst('[data-ostrzezenie]')],
    [false, 'Czarny, smolisty kał: do lekarza tego samego dnia.']);
  await klik('#okno [data-zamknij]');

  // ── Scenariusz 7 i ręczny termin
  await klik('.najblizej .zapisz');
  ok('7: zaznaczone właściwe szczepienie', qa('#okno :checked').map(x => x.value), ['Szczepienie: leptospiroza']);
  await wyslij(); ok('7: bez dnia nie zapisze',
    [q('#okno').open, tekst('#okno [data-blad]').startsWith('Podaj dokładny dzień'), zRodzajem('Szczepienie: leptospiroza').length],
    [true, true, 1]);
  q('#okno [name=data]').value = '2027-03-11'; await wyslij();
  ok('7: dzień z przyszłości', tekst('#okno [data-blad]'), 'Ten dzień jest w przyszłości.');
  q('#okno [name=data]').value = '2027-03-08'; q('#okno [name=seria]').value = 'X9'; await wyslij(); await spokoj();
  const reczny = () => g.wiersze('Terminy', 7)[0][3], nastLepto = () => D.dane().terminy[1];
  ok('ręczna data skasowana w arkuszu i telefonie', [reczny(), nastLepto().recznie, wArkuszu('Szczepienie: leptospiroza').at(-1)[4]],
    ['', null, 'Seria X9.']);
  await klik(dymek('Cofnij')); await spokoj();
  ok('„Cofnij” oddaje ręczną datę', [reczny(), nastLepto().recznie, tekst('.najblizej strong')],
    ['2027-03-15', '2027-03-15', 'Szczepienie: leptospiroza']);

  // ── Scenariusz 9: bez internetu, zamknięcie aplikacji, zgubiona odpowiedź
  g.siec = false;
  await klik(kafelek('odrobaczanie'));
  await klik(kafelek('waga')); await klik('#okno [data-krok="1"]');
  ok('waga: ostatnia wartość do poprawienia', q('#okno [name=kg]').value, '20,1'); await wyslij();
  await klik('[data-rodzaj="Echo serca"]'); await doskutku(() => P.stan.blad, 'nieudana wysyłka'); await cz(30);
  await D.wczytaj();
  ok('9: trzy zmiany przetrwały', [D.S.kolejka.length, D.dane().waga.at(-1).kg], [3, 20.1]);
  ok('9: pasek mówi, że czekają', tekst('.pasek-stanu').includes('czekające na wysłanie: 3'), true);
  g.siec = true; g.zgubOdpowiedz = true; await P.odRazu(); await odczyt();
  ok('9: każdy raz w arkuszu', [wArkuszu('Odrobaczanie').length, wArkuszu('Echo serca').length,
    g.wiersze('Waga').filter(x => x[0] === DZIS).length], [2, 1, 1]);
  ok('9: telefon i arkusz takie same', D.dane().rejestr.length, g.wiersze('Rejestr').length);
  await idz('#/dziennik'); await idz('#/');
  ok('zrobione bez odstępu nie wraca do „Pozostałe”', qa('.wiersz strong').some(x => x.textContent === 'Echo serca'), false);

  // ── Scenariusz 10: wiersz dopisany w arkuszu
  const k = g.karty.get('Rejestr'); k.dane[k.getLastRow()] = [new Date('2027-03-10T00:00:00+01:00'), 'Wizyta', '', 'Dopisane ręcznie', '',
    '', '', '', 'Opiekun', ''];
  await odczyt(); const reka = rejestr().find(x => x.co === 'Dopisane ręcznie');
  ok('10: jest w telefonie i ma ID', [Boolean(reka?.id), g.wiersze('Rejestr').at(-1)[10] === reka?.id], [true, true]);

  // ── Scenariusz 11: ta sama komórka zmieniona w dwóch miejscach
  const nrWiersza = k.dane.findIndex(x => x?.[10] === reka.id), wArk = () => k.dane[nrWiersza][3];
  k.dane[nrWiersza][3] = 'Z arkusza'; D.zmien('rejestr', reka.id, { co: 'Z telefonu' }); await spokoj(); await cz(20);
  await klik('[data-a=konflikt]');
  ok('11: widać obie wartości', qa('#okno b').map(x => x.textContent), ['Z telefonu', 'Z arkusza']);
  await klik('[data-moje]'); await spokoj();
  ok('11: wybrana z telefonu', [wArk(), D.S.konflikty.length, q('[data-a=konflikt]')], ['Z telefonu', 0, null]);
  k.dane[nrWiersza][3] = 'Znowu arkusz'; D.zmien('rejestr', reka.id, { co: 'Telefon 2' }); await spokoj(); await cz(20);
  await klik('[data-a=konflikt]'); await klik('#okno [data-a=rozstrzygnij]:not([data-moje])');
  ok('11: wybrana z arkusza', D.wpis('rejestr', reka.id).co, 'Znowu arkusz');

  // ── Zmiana w trakcie wysyłania i dwie zmiany pod rząd
  g.opoznienie = 150; D.zmien('rejestr', reka.id, { co: 'Pierwsza' }); await cz(330); D.zmien('rejestr', reka.id, { co: 'Druga' });
  await spokoj(); g.opoznienie = 0; await spokoj();
  ok('zmiana w trakcie wysyłania nie ginie', [wArk(), D.S.konflikty.length], ['Druga', 0]);

  // ── Dziennik: poprawianie, usuwanie, znaki specjalne
  await idz('#/dziennik'); await klik('[data-a=czesc][data-id=objawy]'); await klik('.wpisy button');
  await zmienObjaw('Inne'); q('#okno [name=opis]').value = 'Kał <b>dziwny</b>'; await klik('#okno [name=sprawdz]'); await wyslij();
  await spokoj();
  ok('poprawiony objaw', [tekst('.wpisy b'), q('.wpisy b b'), g.wiersze('Rejestr').find(x => x[3] === 'Kał <b>dziwny</b>')[9]],
    ['Kał <b>dziwny</b>', null, 'tak']);
  const ile = rejestr().length; await klik('.wpisy button'); await klik('#okno [data-a=usun]'); await spokoj();
  ok('usunięty', rejestr().length, ile - 1);
  await klik(dymek('Cofnij')); await spokoj(); ok('przywrócony', [rejestr().length, g.wiersze('Rejestr').length], [ile, ile]);

  // ── Karta i kontakty
  await idz('#/karta');
  ok('karta: ważne na górze, bez terminów', qa('#ekran h2').map(x => x.textContent), ['Ważne przy każdej wizycie', 'Dane']);
  await klik('[data-a=czesc][data-id=kontakty]');
  ok('kontakty: telefony i mail', qa('.kontakt a').map(x => x.getAttribute('href')),
    ['tel:111222333', 'tel:444555666', 'mailto:test@example.com']);

  // ── Kopia danych
  const Kopia = await import('/js/kopia.js'), plik = Kopia.trescKopii(); ok('kopia: niczego nie brakuje', Kopia.brakujace(plik).razem, 0);
  const kopiaBezKlucza = !plik.includes(D.S.set.klucz) && !Kopia.raport(P.stan).includes(D.S.set.klucz);
  ok('kopia i raport bez klucza', kopiaBezKlucza, true);
  k.deleteRow(k.dane.findIndex(x => x?.[10] === reka.id) + 1); await odczyt(); const brak = Kopia.brakujace(plik);
  ok('kopia: wykrywa brak', [brak.razem, brak.rejestr[0]?.co], [1, 'Druga']);
  await D.przywroc('rejestr', ...brak.rejestr); await spokoj();
  ok('kopia: dopisuje do arkusza', g.wiersze('Rejestr').at(-1).filter(Boolean).slice(0, 4), [DZIS, 'Wizyta', 'Druga', 'Opiekun']);
  let blad = ''; try { Kopia.brakujace('{"a":1}'); } catch (e) { blad = e.message; } ok('kopia: obcy plik',
    blad.startsWith('To nie jest kopia'), true);

  // ── Odebrany dostęp
  g.wl.set('osoby', '{}'); await P.odRazu(); await idz('#/');
  ok('odebrany klucz', [P.stan.klucz, tekst('.pasek-stanu').startsWith('Ten klucz dostępu nie działa')], [true, true]);
  await klik(kafelek('gruczoly')); ok('wpis i tak zostaje w telefonie', D.S.kolejka.length, 1);

  // ── Pliki aplikacji
  const lista = await (await fetch('/test/pliki.json')).json(), sw = await (await fetch('/sw.js')).text();
  const PLIKI = new Function(`${/const PLIKI = [^]*?;\n/.exec(sw)[0]} return PLIKI;`)();
  ok('sw.js zna wszystkie pliki', lista.filter(p => /\.(js|css|webp)$/.test(p) && p !== 'sw.js' && !PLIKI.includes(p)), []);
  ok('sw.js nie ma nieistniejących', PLIKI.filter(p => p !== './' && !lista.includes(p)), []);
  const app = await (await fetch('/css/app.css')).text(); ok('kolory tylko w motyw.css', app.match(/#[0-9a-f]{3,8}\b|rgba?\(/gi), null);
  await P.rozlacz(); await cz(20);
}
