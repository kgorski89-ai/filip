// Sama logika, bez ekranu i arkusza.
import * as L from '/js/logika.js';
import { wyniki } from '/test/pomoc.js';

export default function testy() {
  const { ok } = wyniki('logika');
  const wpis = (data, rodzaj, co = rodzaj,
    skad = 'Aplikacja: Ala') => ({ id: `${data}${rodzaj}${co}`, data, rodzaj, co, kategoria: 'X', skad });
  const dane = (rejestr = [], terminy = [],
    waga = []) => ({ rejestr, waga, terminy: terminy.map(t => ({ prog: 30, recznie: null, miesiace: null, odlozony: null, ...t })),
    karta: [], kontakty: [] });

  ok('miesiące jak EDATE', [L.dodajMiesiace('2027-01-31', 1), L.dodajMiesiace('2026-12-15', 2), L.dodajMiesiace('2028-02-29', 12)],
    ['2027-02-28', '2027-02-15', '2029-02-28']);
  ok('zmiana czasu nie gubi dnia', [L.dodajDni('2027-03-28', 1), L.roznicaDni('2027-03-27', '2027-03-29')], ['2027-03-29', 2]);
  ok('niepoprawne dni', [L.jestDniem('2027-02-30'), L.jestDniem('marzec 2024'), L.jestDniem(undefined), L.jestDniem('2027-02-28')],
    [false, false, false, true]);
  ok('kiedy', ['2027-03-10', '2027-03-11', '2027-03-15', '2027-03-08', '2027-02-10', '2026-12-10',
    '2025-01-01'].map(d => L.kiedy(d, '2027-03-10')),
    ['dziś', 'jutro', 'za 5 dni', '2 dni po terminie', '1 miesiąc po terminie', '3 miesiące po terminie', '2 lata po terminie']);
  ok('waga po polsku', [L.kg(20), L.kg(19.25), L.liczbaZTekstu(' 20,5 '), L.liczbaZTekstu('abc'), L.liczbaZTekstu('')],
    ['20,0 kg', '19,25 kg', 20.5, null, null]);

  const stan = (d, dzis = '2027-03-10') => L.terminy(d, dzis).map(t => [t.nast, t.status]);
  ok('termin z odstępu', stan(dane([wpis('2027-02-20', 'Pazury')], [{ co: 'Pazury', miesiace: 2 }])), [['2027-04-20', 'ok']]);
  ok('próg ostrzeżenia', stan(dane([wpis('2026-05-01', 'S')], [{ co: 'S', miesiace: 12, prog: 60 }])), [['2027-05-01', 'wkrotce']]);
  ok('ręczna data wygrywa, gdy jest późniejsza od wpisu',
    stan(dane([wpis('2026-03-20', 'S')], [{ co: 'S', miesiace: 12, recznie: '2027-03-15' }])), [['2027-03-15', 'wkrotce']]);
  ok('stara ręczna data nie liczy się', stan(dane([wpis('2027-03-01', 'S')], [{ co: 'S', miesiace: 12, recznie: '2026-12-01' }])),
    [['2028-03-01', 'ok']]);
  const T = 'Odrobaczanie', B = 'Badanie kału', para = (wpisy, recznie = null) =>
    stan(dane(wpisy, [{ co: T, miesiace: 6, recznie }, { co: B, miesiace: 6 }]), '2026-12-30');
  ok('na zmianę: po badaniu kału tabletka za 3 miesiące', para([wpis('2025-09-09', T), wpis('2026-12-04', B)]),
    [['2027-03-04', 'ok'], ['2027-06-04', 'ok']]);
  ok('na zmianę: po tabletce badanie za 3 miesiące', para([wpis('2026-12-04', B), wpis('2026-12-20', T)]),
    [['2027-06-20', 'ok'], ['2027-03-20', 'ok']]);
  ok('na zmianę: spóźniona tabletka przesuwa rytm', para([wpis('2026-08-04', B)]), [['2026-11-04', 'po'], ['2027-02-04', 'ok']]);
  ok('na zmianę: obie jednego dnia, następne jest badanie', para([wpis('2026-12-04', B), wpis('2026-12-04', T)]),
    [['2027-06-04', 'ok'], ['2027-03-04', 'ok']]);
  ok('na zmianę: nie było żadnej', para([]), [[null, 'brak'], [null, 'brak']]);
  ok('na zmianę: ręczna data ważna do następnej kontroli', [para([wpis('2026-12-04', B)], '2027-02-01')[0][0],
    para([wpis('2026-12-04', B)], '2026-11-01')[0][0]], ['2027-02-01', '2027-03-04']);
  ok('bez wpisu i odstępu', stan(dane([], [{ co: 'Echo' }])), [[null, 'brak']]);
  ok('waga ma termin z zakładki Waga', stan(dane([], [{ co: 'Waga', miesiace: 1 }], [{ id: '1', data: '2027-01-05', kg: 20 }])),
    [['2027-02-05', 'po']]);

  const C = (data, s, n) => wpis(data, 'Cartrophen', `Cartrophen Vet 0,6 ml, seria ${s}, dawka ${n}`);
  const seria = [C('2027-02-03', 5, 1), C('2027-02-10', 5, 2), C('2027-02-17', 5, 3)];
  ok('Cartrophen: kolejna dawka', L.nastepnaDawka(dane(seria), '2027-02-24'), { seria: 5, dawka: 4 });
  ok('Cartrophen: 21 dni to jeszcze ta seria, 22 już nie',
    [L.nastepnaDawka(dane(seria), '2027-03-10'), L.nastepnaDawka(dane(seria), '2027-03-11')],
    [{ seria: 5, dawka: 4 }, { seria: 6, dawka: 1 }]);
  ok('Cartrophen: po czwartej nowa seria', L.nastepnaDawka(dane([...seria, C('2027-02-24', 5, 4)]), '2027-03-03'), { seria: 6, dawka: 1 });
  ok('Cartrophen: pierwszy wpis w ogóle', L.nastepnaDawka(dane(), '2027-03-03'), { seria: 1, dawka: 1 });
  const wSerii = L.terminy(dane(seria, [{ co: 'Cartrophen', miesiace: 6 }]), '2027-02-20')[0];
  ok('Cartrophen: w trakcie serii dzień następnej dawki', [wSerii.nast, wSerii.dawka, wSerii.kiedy], ['2027-02-24', 4, 'za 4 dni']);
  ok('Cartrophen: po serii termin z arkusza', stan(dane([...seria, C('2027-02-24', 5, 4)], [{ co: 'Cartrophen', miesiace: 6 }])),
    [['2027-08-24', 'ok']]);
  ok('Cartrophen: 3 dni pyta, 4 dni nie', ['2027-02-20', '2027-02-21'].map(d => Boolean(L.zaWczesnie(dane(seria), 'Cartrophen', d))),
    [true, false]);

  const k = dane([wpis('2027-03-01', 'Kleszcze i pchły', 'A')], [{ co: 'Kleszcze i pchły', miesiace: 1 }]);
  ok('połowa odstępu', ['2027-03-04', '2027-03-16', '2027-03-17'].map(d => Boolean(L.zaWczesnie(k, 'Kleszcze i pchły', d))),
    [true, true, false]);
  ok('pytanie mówi kto i kiedy', L.pytanieOPodwojna(L.zaWczesnie(k, 'Kleszcze i pchły', '2027-03-04'), '2027-03-04', '2027-03-04'),
    'Ostatnio 3 dni temu, dodał(a) Ala. Zapisać mimo to?');
  ok('bez odstępu pyta tylko tego samego dnia',
    ['2027-03-01', '2027-03-02'].map(d => Boolean(L.zaWczesnie(dane([wpis('2027-03-01', 'Gruczoły')]), 'Gruczoły', d))), [true, false]);
  ok('waga nigdy nie pyta', L.zaWczesnie(dane([], [{ co: 'Waga', miesiace: 1 }], [{ data: '2027-03-01', kg: 20 }]), 'Waga', '2027-03-01'),
    null);
  ok('preparaty bez powtórzeń, od najnowszego',
    L.preparaty(dane([wpis('2027-01-01', 'K', 'A'), wpis('2027-02-01', 'K', 'B'), wpis('2027-03-01', 'K', 'A')]), 'K'), ['A', 'B']);

  const rejestr = dane([{ ...wpis('2027-01-02', 'Badanie kału', 'Parazytologia', 'Dokument'), kategoria: 'Kał', placowka: 'Dr Test' },
    { ...wpis('marzec 2024', '', 'Stary wpis'), kategoria: 'Wizyta' }, { ...wpis('2027-02-01', '', 'Biegunka'), kategoria: 'Objaw' }], [],
    [{ id: 'w', data: '2027-01-05', kg: 20, uwagi: 'Dr Test' }]);
  const znajdz = filtr => L.szukajWpisow(L.wszystkieWpisy(rejestr), filtr).map(w => w.co ?? w.kg);
  ok('przegląd: od najnowszego, bez dokładnego dnia na końcu', znajdz({}), ['Biegunka', 20, 'Parazytologia', 'Stary wpis']);
  ok('przegląd: szukanie bez polskich znaków i wielkości liter', [znajdz({ szukaj: ' KAL  test ' }), znajdz({ szukaj: 'stycznia' }),
    znajdz({ szukaj: '2.01.2027' })], [['Parazytologia'], [], ['Parazytologia']]);
  ok('przegląd: kategoria razem ze słowem', [znajdz({ kategoria: 'Waga' }), znajdz({ kategoria: 'Waga', szukaj: 'kał' })], [[20], []]);
  ok('przegląd: kategorie', L.kategorieWpisow(rejestr), ['Kał', 'Objaw', 'Waga', 'Wizyta']);
  const objaw = co => ({ ...wpis('2027-02-01', '', co), kategoria: 'Objaw' });
  const okale = dane([{ ...wpis('2027-01-02', 'Badanie kału', 'Parazytologia'), kategoria: 'Kał' }, objaw('Kał'), objaw('Kał: śluz, krew'),
    objaw('Zmienny kolor kału'), objaw('Skaleczenie łapy'), objaw('Wymioty'), { ...wpis('2027-01-01', '', 'Rozmowa o kale'), kategoria: 'Wizyta' }]);
  const zKategorii = kategoria => L.szukajWpisow(L.wszystkieWpisy(okale), { kategoria }).map(w => w.co);
  ok('przegląd: „Kał” to badania i objawy o kale', zKategorii('Kał'), ['Zmienny kolor kału', 'Kał: śluz, krew', 'Kał', 'Parazytologia']);
  ok('przegląd: objaw o kale zostaje też w objawach', zKategorii('Objaw').length, 5);
  ok('przegląd: „Kał” na liście, gdy jest tylko objaw', L.kategorieWpisow(dane([objaw('Kał')])), ['Kał', 'Objaw']);

  const TRESCI = ['Kał', 'Kał: śluz, krew', 'Kał: biegunka, czarny, smolisty, krew', 'Kał: luźny, z trawą, krew', 'Inne', 'Zmienny kolor kału',
    'Kał <b>dziwny</b>', 'Kałuża', 'Wymioty: krew'];
  ok('objaw: rozkład na części i z powrotem', TRESCI.map(t => L.trescObjawu(L.czesciObjawu(t))), TRESCI);
  ok('objaw: przecinek w nazwie szczegółu i własne słowa z arkusza', ['Kał: biegunka, czarny, smolisty,krew', 'Kał: luźny, z trawą']
    .map(t => L.czesciObjawu(t).szczegoly), [['biegunka', 'czarny, smolisty', 'krew'], ['luźny', 'z trawą']]);
  ok('objaw: opis tylko przy „Inne”', ['Inne', 'Zmienny kolor kału', 'Kał', undefined].map(t => Object.values(L.czesciObjawu(t))),
    [['Inne', [], ''], ['Inne', [], 'Zmienny kolor kału'], ['Kał', [], ''], ['Inne', [], '']]);

  const serwer = dane([wpis('2026-03-20', 'S')], [{ co: 'S', miesiace: 12, recznie: '2027-03-15' }]), kopia = JSON.stringify(serwer);
  const dodane = { op: 'dodaj', zakladka: 'rejestr', id: 'n', osoba: 'Ala', pola: { data: '2027-03-10', rodzaj: 'S', co: 'S' } };
  ok('nowy wpis zdejmuje ręczną datę', stan(L.naloz(serwer, [dodane])), [['2028-03-10', 'ok']]);
  ok('usunięcie ją oddaje', stan(L.naloz(serwer, [dodane, { op: 'usun', zakladka: 'rejestr', id: 'n' }])), [['2027-03-15', 'wkrotce']]);
  ok('zaległy wpis jej nie rusza', L.naloz(serwer, [{ ...dodane, pola: { ...dodane.pola, data: '2026-01-01' } }]).terminy[0].recznie,
    '2027-03-15');
  ok('nakładanie nie zmienia danych z arkusza', JSON.stringify(serwer), kopia);
}
