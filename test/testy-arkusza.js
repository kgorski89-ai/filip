// Skrypt google/Kod.gs na udawanym arkuszu, bez ekranu aplikacji.
import { wyniki, zmyslonePytania, zmyslonyArkusz } from '/test/pomoc.js';
import { udawanyGoogle } from '/test/udawany-google.js';

export default async function testy() {
  const { ok } = wyniki('arkusz');
  const tresc = zmyslonyArkusz();
  const g = await udawanyGoogle(tresc), K = n => g.karty.get(n);
  K('Rejestr').getRange(4, 1, 20, 10).createFilter().setColumnFilterCriteria(2, 'kryterium');

  g.przygotuj();
  ok('kopia przed zmianami', g.kopie.length, 1);
  ok('ukryta kolumna ID', [K('Rejestr').dane[3][10], K('Rejestr').ukryte, K('Waga').dane[3][5], K('Waga').ukryte], ['ID', [11], 'ID', [6]]);
  ok('pusta zakładka „Plan dzienny”', [K('Plan dzienny').dane[3], K('Plan dzienny').ukryte, K('Plan dzienny').getLastRow()],
    [['Od', 'Do', 'Pora', 'Rodzaj', 'Nazwa', 'Ilość', 'Uwagi', 'Skąd wpis', 'ID'], [9], 4]);
  ok('pusta zakładka na pytania ankiety', [K('Ankieta LOAD').dane[3], K('Ankieta LOAD').getLastRow()],
    [['Nr', 'Część', 'Pytanie', '0 punktów', '1 punkt', '2 punkty', '3 punkty', '4 punkty'], 4]);
  ok('kolumna „Zdjęcie” na końcu, widoczna', [K('Rejestr').dane[3][11], K('Waga').dane[3].length], ['Zdjęcie', 6]);
  ok('filtr obejmuje ID i zdjęcie, i zachowuje kryteria', [K('Rejestr').filtr.getRange().getLastColumn(), K('Rejestr').filtr.kryteria],
    [12, { 2: 'kryterium' }]);
  ok('nowe rodzaje', K('Instrukcja').dane.slice(3).map(x => x[1]), ['Szczepienie: wścieklizna', 'Pazury', 'Groomer', 'Gruczoły']);
  ok('nowe terminy mają formuły', K('Terminy').dane.slice(15, 17).map(x => [x[0], x[2], x[3], Boolean(x[4]), Boolean(x[6])]),
    [['Groomer', 4, '', true, true], ['Gruczoły', '', '', true, true]]);
  const przed = JSON.stringify([...g.karty.values()].map(k => k.dane));
  g.przygotuj();
  ok('drugie przygotowanie niczego nie zmienia', [JSON.stringify([...g.karty.values()].map(k => k.dane)) === przed, g.kopie.length],
    [true, 1]);

  g.polaczTelefon(); ok('bez wdrożenia nie ma linku', [g.maile.length, g.okna.at(-1).startsWith('Najpierw wdrożenie')], [0, true]);
  g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon(); g.odpowiedzi.push('Olek', 'olek@example.com'); g.polaczTelefon();
  ok('linki idą do właściwych osób', g.maile.map(m => m.to), ['ja@example.com', 'olek@example.com']);
  const ala = g.klucz('Ala'), olek = g.klucz('Olek');
  g.odpowiedzi.push('ala', ''); g.polaczTelefon();
  ok('drugie urządzenie dostaje ten sam klucz', Object.keys(JSON.parse(g.wl.get('osoby'))).length, 2);
  ok('zły klucz', [g.zapytaj('zly', 'stan').kod, g.zapytaj('', 'stan').kod, g.zapytaj('constructor', 'stan').kod],
    ['KLUCZ', 'KLUCZ', 'KLUCZ']);
  ok('stan', [g.zapytaj(ala, 'stan').osoba, g.zapytaj(olek, 'stan').osoba], ['Ala', 'Olek']);

  const s = (...zmiany) => g.zapytaj(ala, 'synchronizuj', { zmiany: zmiany.map((z, i) => ({ nr: i + 1, zakladka: 'rejestr', ...z })) });
  let r = s();
  ok('odczyt', [r.dane.rejestr.length, r.dane.waga.length, r.dane.terminy.length, r.dane.karta.length, r.dane.kontakty.length],
    [10, 3, 12, 8, 1]);
  ok('każdy wiersz ma ID', [r.dane.rejestr, r.dane.waga].map(l => new Set(l.map(x => x.id).filter(Boolean)).size), [10, 3]);
  ok('progi z arkusza', r.dane.terminy.slice(0, 2).map(t => [t.prog, t.recznie]), [[60, null], [30, '2027-03-15']]);
  ok('data bez przesunięcia', r.dane.rejestr[0].data, '2026-03-20');

  const nowy = { op: 'dodaj', id: 'n1', pola: { data: '2027-07-10', kategoria: 'Pielęgnacja', rodzaj: 'Pazury', co: '=1+1',
    skad: 'Podszywam się' } };
  r = s(nowy); s(nowy);
  const wiersz = g.wiersze('Rejestr').filter(x => x[10] === 'n1');
  ok('wpis raz, podpisany osobą z klucza', [wiersz.length, wiersz[0][0], wiersz[0][8]], [1, '2027-07-10', 'Aplikacja: Ala']);
  ok('tekst nie staje się formułą', [K('Rejestr').wstrzykniete, wiersz[0][3]], [undefined, '=1+1']);
  ok('zły wpis nie zatrzymuje dobrego', s({ ...nowy, id: 'n2', pola: { data: 'jutro', co: 'x' } },
    { ...nowy, id: 'n3' }).wyniki.map(x => x.stan), ['blad', 'ok']);
  ok('zły wpis nie zostawia śladu', g.wiersze('Rejestr').filter(x => x[10] === 'n2').length, 0);

  // Zmiana pola: tylko gdy w komórce jest to, co widział telefon
  const zmien = (bylo, jest) => s({ op: 'zmien', id: 'n3', pole: 'co', bylo, jest }).wyniki[0];
  ok('zmiana', [zmien(['=1+1'], 'B').stan, zmien(['=1+1'], 'B').stan, zmien(['=1+1', 'B'], 'C').stan], ['ok', 'ok', 'ok']);
  ok('konflikt oddaje wartość z arkusza', zmien(['=1+1'], 'D'), { nr: 1, stan: 'konflikt', wArkuszu: 'C' });
  ok('nie ma wpisu', s({ op: 'zmien', id: 'nic', pole: 'co', bylo: ['a'], jest: 'b' }).wyniki[0].stan, 'brak');

  // Usuwanie ze środka: Kosz, długość zakładki i formuła w Wadze
  const waga = s().dane.waga, maks = K('Waga').maks;
  r = s({ op: 'usun', zakladka: 'waga', id: waga[1].id });
  ok('waga ze środka', [r.dane.waga.map(x => x.kg), K('Waga').maks, K('Waga').dane[5][2]], [[21, 20], maks, 'R1C1=RC2-R[-1]C2']);
  ok('jest w Koszu', [g.wiersze('Kosz', 2).length, g.wiersze('Kosz', 2)[0].slice(1, 6)],
    [1, ['Ala', 'waga', waga[1].id, '2027-01-05', '20.5']]);
  r = s({ op: 'przywroc', zakladka: 'waga', id: waga[1].id, pola: {} });
  ok('przywrócenie z Kosza', [r.dane.waga.map(x => x.kg).sort(), g.wiersze('Kosz', 2).length, r.dane.waga.at(-1).skad],
    [[20, 20.5, 21], 0, 'Opiekun']);
  s({ op: 'dodaj', zakladka: 'waga', id: 'w1', pola: { data: '2027-03-09', kg: 20.2 } }, { op: 'usun', zakladka: 'waga', id: 'w1' },
    { op: 'dodaj', zakladka: 'waga', id: 'w1', pola: { data: '2027-03-09', kg: 20.2 } });
  ok('powtórzone „dodaj” nie wskrzesza usuniętego', s().dane.waga.length, 3);
  ok('formuły Wagi całe', K('Waga').dane.slice(5, 14).every(x => x[2] === 'R1C1=RC2-R[-1]C2'), true);
  ok('zła waga', s({ op: 'dodaj', zakladka: 'waga', id: 'w2', pola: { data: '2027-03-09', kg: '20' } }).wyniki[0].stan, 'blad');

  // Data wpisana słowami nie przeszkadza w kasowaniu ręcznego terminu
  const lepto = 'Szczepienie: leptospiroza', reczny = () => g.wiersze('Terminy', 7)[0][3];
  K('Rejestr').dane[K('Rejestr').getLastRow()] = ['marzec 2024', 'Szczepienie', lepto, 'Stary wpis', '', '', '', '', 'Opiekun', '',
    'stary1'];
  s({ op: 'dodaj', id: 'l1', pola: { data: '2027-03-09', kategoria: 'Szczepienie', rodzaj: lepto, co: 'L4' } });
  ok('nowszy wpis kasuje ręczny termin', reczny(), '');
  s({ op: 'usun', id: 'l1' }); ok('usunięcie oddaje ręczny termin', reczny(), '2027-03-15');
  s({ op: 'usun', id: 'stary1' });

  // Skopiowany wiersz i pełna zakładka
  K('Rejestr').dane.push([...K('Rejestr').dane[4]]);
  r = s(); ok('skopiowany wiersz dostaje własne ID', new Set(r.dane.rejestr.map(x => x.id)).size, r.dane.rejestr.length);
  K('Rejestr').maks = K('Rejestr').getLastRow() + 1;
  s({ ...nowy, id: 'n4' }, { ...nowy, id: 'n5' });
  ok('pełna zakładka rośnie', g.wiersze('Rejestr').filter(x => ['n4', 'n5'].includes(x[10])).length, 2);
  ok('nietypowe ID odrzucone', s({ ...nowy, id: '=A1' }).wyniki[0].stan, 'blad');

  // Plan dzienny: wklejone wiersze, zapis, zmiana, Kosz
  ok('pusty plan', s().dane.plan, []);
  K('Plan dzienny').dane[4] = [new Date('2027-01-01T00:00:00+01:00'), '', '12.00', 'karma sucha', 'Karma A', '30 g', '', 'Opiekun'];
  K('Plan dzienny').dane[5] = ['', '', '20.00', 'lek sezonowy', 'Lek', 'pół tabletki', '', 'Opiekun'];
  r = s(); const [karma, lek] = r.dane.plan;
  ok('plan z arkusza', [karma.od, karma.do, karma.pora, karma.ilosc, lek.od, Boolean(karma.id && lek.id)],
    ['2027-01-01', undefined, '12.00', '30 g', undefined, true]);
  const plan = (op, id, reszta) => ({ op, zakladka: 'plan', id, ...reszta });
  const nowaKarma = plan('dodaj', 'k2', { pola: { od: '2027-03-01', do: '', pora: '12.00', rodzaj: 'karma sucha', nazwa: 'Karma B' } });
  const koniec = plan('zmien', karma.id, { pole: 'do', bylo: [''], jest: '2027-02-28' });
  s(koniec, nowaKarma); r = s(koniec, nowaKarma);
  ok('zmiana karmy raz, także po powtórnej wysyłce', r.dane.plan.map(w => [w.nazwa, w.od, w.do, w.skad]), [
    ['Karma A', '2027-01-01', '2027-02-28', 'Opiekun'], ['Lek', undefined, undefined, 'Opiekun'],
    ['Karma B', '2027-03-01', undefined, 'Aplikacja: Ala']]);
  ok('zły dzień i brak nazwy odrzucone', s(plan('zmien', 'k2', { pole: 'do', bylo: [''], jest: 'jutro' }),
    plan('dodaj', 'k3', { pola: { od: '2027-03-01' } })).wyniki.map(x => x.stan), ['blad', 'blad']);
  r = s(plan('usun', karma.id));
  ok('usunięta pozycja jest w Koszu', [r.dane.plan.length, g.wiersze('Kosz', 2).at(-1).slice(1, 6)],
    [2, ['Ala', 'plan', karma.id, '2027-01-01', 'Karma A']]);
  r = s(plan('przywroc', karma.id, { pola: {} }));
  ok('i wraca z Kosza', [r.dane.plan.at(-1).nazwa, r.dane.plan.at(-1).do, r.dane.plan.at(-1).skad], ['Karma A', '2027-02-28', 'Opiekun']);
  const zakladkaPlanu = K('Plan dzienny'); g.karty.delete('Plan dzienny');
  ok('bez zakładki planu reszta danych przychodzi', [s().dane.plan, s().dane.waga.length], [null, 3]);
  g.karty.set('Plan dzienny', zakladkaPlanu); g.przygotuj();
  ok('ponowne przygotowanie nie czyści planu', s().dane.plan.length, 3);

  // Wyniki badań: surowe tabele od nagłówka, liczby jak w arkuszu, linki do dokumentów
  const { krew, mocz, kal } = s().dane.wyniki;
  ok('krew: nagłówek z datami', [krew[0][0], krew[0].slice(7), krew.length], ['Parametr', ['2026-02-01', '2026-12-01', '2026-08-15'], 11]);
  ok('krew: liczby tak, jak widać, linki osobno', [krew[4].slice(2, 10), krew[2].slice(7)], [
    ['6,00', '12,00', '', '', '', '5,00', '5,50', '13,00'], [{ t: 'otwórz', u: 'https://drive.google.com/file/d/k1/view' },
      { t: 'otwórz', u: 'https://drive.google.com/file/d/k3/view' }, 'brak skanu']]);
  ok('mocz i kał', [mocz.length, mocz[1].slice(0, 4), kal[1][0]], [4, ['2026-06-01', 'M1', '1,040', '0,3 (+)'], '2026-05-01']);
  const zakladkaKrwi = K('Krew'); g.karty.delete('Krew'); K('Mocz').dane[3][0] = 'Dzień';
  r = s(); ok('brak zakładki albo zmieniona nazwa kolumny nie zatrzymuje reszty',
    [r.dane.wyniki.krew, r.dane.wyniki.mocz, r.dane.wyniki.kal.length, r.dane.waga.length], [null, null, 3, 3]);
  g.karty.set('Krew', zakladkaKrwi); K('Mocz').dane[3][0] = 'Data';

  // Pytania ankiety: pusta zakładka, wklejone wiersze, brak zakładki
  ok('ankieta bez pytań', s().dane.ankieta.length, 1);
  K('Ankieta LOAD').dane.push(...zmyslonePytania());
  r = s(); ok('pytania przychodzą razem z uwagą', [r.dane.ankieta.length, r.dane.ankieta[13].slice(0, 4), r.dane.ankieta[14][0]],
    [15, ['13', 'Część B', 'Zmyślone pytanie 13?', 'zero (13)'], 'Zmyślona uwaga.']);
  g.przygotuj(); ok('ponowne przygotowanie nie czyści pytań', s().dane.ankieta.length, 15);
  g.karty.delete('Ankieta LOAD'); r = s();
  ok('bez zakładki z pytaniami reszta przychodzi', [r.dane.ankieta, r.dane.waga.length], [null, 3]);

  // Usuwanie kolumny ID nie gubi danych: skrypt każe przygotować arkusz, a telefon zostawia zmiany w kolejce
  K('Rejestr').dane[3][10] = '';
  ok('bez kolumny ID', s(nowy).kod, 'PRZYGOTUJ');
  g.przygotuj(); ok('ponowne przygotowanie naprawia', s().ok, true);
  g.odpowiedzi.push('Olek'); g.odlaczOsobe();
  ok('odłączona osoba', [g.zapytaj(olek, 'stan').kod, g.zapytaj(ala, 'stan').ok], ['KLUCZ', true]);
}
