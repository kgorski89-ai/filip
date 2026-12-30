// Logika planu dnia, bez ekranu i arkusza. Numery scenariuszy są ze SPEC.md.
import * as P from '/js/plan.js';
import { naloz } from '/js/logika.js';
import { wyniki } from '/test/pomoc.js';

export default function testy() {
  const { ok } = wyniki('plan');
  let nr = 0;
  const poz = (od, koniec, pora, nazwa, ilosc = '',
    rodzaj = 'suplement') => ({ id: `p${++nr}`, od, do: koniec, pora, nazwa, ilosc, rodzaj });
  const dane = (plan, rejestr = []) => ({ rejestr, waga: [], terminy: [], plan });
  const DZIS = '2027-03-10', na = (plan, dzien, dzis = DZIS) => P.planNaDzien(dane(plan), dzien, dzis)
    .map(g => [g.pora, ...g.pozycje.map(w => `${w.nazwa} ${w.ilosc}`.trim())]);

  // Scenariusz 8: zmiana karmy 1 marca
  const stara = poz('2026-12-30', '', '12.00', 'Karma A', '30 g', 'karma sucha');
  const zmiana = P.zmianaPozycji(stara, { nazwa: 'Karma B', uwagi: 'nowa' }, '2027-03-01');
  ok('8: stary wiersz kończy się dzień wcześniej, nowy bierze resztę bez zmian', [zmiana.popraw, zmiana.dodaj],
    [{ do: '2027-02-28' }, { od: '2027-03-01', do: '', pora: '12.00', rodzaj: 'karma sucha', nazwa: 'Karma B', ilosc: '30 g',
      uwagi: 'nowa' }]);
  const poZmianie = [{ ...stara, ...zmiana.popraw }, { id: 'n', ...zmiana.dodaj }];
  ok('8: 28 lutego stara, 1 marca nowa', ['2027-02-28', '2027-03-01'].map(d => na(poZmianie, d)),
    [[['12.00', 'Karma A 30 g']], [['12.00', 'Karma B 30 g']]]);
  ok('8: stara jest w historii', P.historiaPlanu(dane(poZmianie), DZIS).map(w => [w.nazwa, P.okres(w)]),
    [['Karma A', '30.12.2026 – 28.02.2027']]);
  ok('zmiana w dniu początku tylko poprawia', P.zmianaPozycji(stara, { ilosc: '40 g', uwagi: '' }, '2026-12-30').popraw, { ilosc: '40 g' });
  ok('zmiana przed początkiem jest pomyłką', P.zmianaPozycji(stara, { ilosc: '40 g' }, '2026-12-29'), null);

  // Kolejność i niepełne daty
  const mieszany = [poz('2027-01-01', '', 'spacery', 'Smaczek', '', 'smaczki'), poz('2027-01-01', '', '20:00', 'Omega'),
    poz('2027-01-01', '', '8.00', 'Omega'), poz('2027-01-01', '', '12.00', 'Żurawina'),
    poz('2027-01-01', '', '12.00', 'Karma', '', 'karma mokra'), poz('', '', '12.00', 'Bez początku'), poz('nieznane', 'lato 2026',
      '12.00', 'Dawne'), poz('2027-04-01', '', '12.00', 'Przyszłe')];
  ok('pory po kolei, w porze najpierw karma', na(mieszany, DZIS), [['8.00', 'Omega'], ['12.00', 'Karma', 'Bez początku', 'Żurawina'],
    ['20:00', 'Omega'], ['spacery', 'Smaczek']]);
  ok('nieznany początek nie zmyśla przeszłości', na(mieszany, '2027-03-09')[1], ['12.00', 'Karma', 'Żurawina']);
  ok('historia pokazuje też daty słowami i przyszłe', P.historiaPlanu(dane(mieszany), DZIS).map(w => [w.nazwa, P.okres(w)]),
    [['Przyszłe', 'od 1.04.2027'], ['Dawne', 'nieznane – lato 2026']]);
  ok('brak planu na dawny dzień', [na(mieszany, '2025-01-01'), P.pierwszyDzien(dane(mieszany))], [[], '2027-01-01']);
  ok('ta sama nazwa o innych porach', P.innePory(dane(mieszany), mieszany[1], DZIS).map(w => w.pora), ['8.00']);
  ok('bez zakładki w arkuszu', [P.planNaDzien({ plan: null }, DZIS, DZIS), P.lekiSezonowe({ plan: null }, DZIS)], [[], []]);

  // Scenariusz 13: lek sezonowy
  let lek = [poz('', '', '20.00', 'Lek na świąd', 'pół tabletki', 'lek sezonowy')];
  const dotknij = dzis => {
    P.zmianaSezonu(P.lekiSezonowe(dane(lek), dzis)[0], dzis).forEach(({ w, popraw, dodaj }) => {
      if (popraw) lek = lek.map(x => (x.id === w.id ? { ...x, ...popraw } : x));
      if (dodaj) lek = [...lek, { id: `s${lek.length}`, do: '', ...dodaj }];
    });
    return lek.map(w => [w.od, w.do]);
  };
  ok('13: przed sezonem nie ma go w planie ani w historii', [na(lek, DZIS), P.historiaPlanu(dane(lek), DZIS)], [[], []]);
  ok('13: „Zaczynam” 5 czerwca', dotknij('2027-06-05'), [['2027-06-05', '']]);
  ok('13: „Kończę” 12 października', dotknij('2027-10-12'), [['2027-06-05', '2027-10-12']]);
  ok('13: jest 1 sierpnia, nie ma 1 listopada', ['2027-08-01', '2027-11-01'].map(d => na(lek, d, '2027-12-01').length), [1, 0]);
  ok('13: rok później drugi wiersz', dotknij('2028-06-01'), [['2027-06-05', '2027-10-12'], ['2028-06-01', '']]);
  ok('13: nowy sezon ma tę samą dawkę', na(lek, '2028-06-01', '2028-06-01'), [['20.00', 'Lek na świąd pół tabletki']]);
  dotknij('2028-09-01');
  ok('13: „Zaczynam” w dniu zakończenia wznawia ten sam sezon', dotknij('2028-09-01'), [['2027-06-05', '2027-10-12'], ['2028-06-01', '']]);
  lek = [poz('2027-06-01', '2027-07-31', '20.00', 'Lek', '1', 'lek sezonowy'),
    poz('2027-08-01', '2027-09-30', '20.00', 'Lek', '½', 'lek sezonowy'), poz('2027-06-01', '2027-09-30', '8.00', 'Lek', '1',
      'lek sezonowy')];
  dotknij('2028-06-01');
  ok('nowy sezon bierze ostatnią dawkę z każdej pory', na(lek, '2028-06-01', '2028-06-01'), [['8.00', 'Lek 1'], ['20.00', 'Lek ½']]);

  // Czy plan jest aktualny
  const pyta = (plan, dzis, rejestr) => P.pytanieOPlan(dane(plan, rejestr), dzis)?.ostatnio ?? null;
  const potwierdzenie = { id: 'r', ...P.planBezZmian('2027-03-30') };
  ok('pytanie po 3 miesiącach', ['2027-03-29', '2027-03-30'].map(d => pyta([stara], d)), [null, '2026-12-30']);
  ok('„Bez zmian” odkłada je o 3 miesiące', ['2027-06-29', '2027-06-30'].map(d => pyta([stara], d, [potwierdzenie])), [null, '2027-03-30']);
  ok('zmiana planu też', pyta(poZmianie, '2027-05-01'), null);
  ok('lek sezonowy nie potwierdza reszty planu', pyta([stara, poz('2027-03-20', '', '20.00', 'Lek', '1', 'lek sezonowy')], '2027-04-01'),
    '2026-12-30');
  ok('pusty plan nie pyta', [P.pytanieOPlan(dane([]), DZIS), P.pytanieOPlan(dane(null), DZIS)], [null, null]);

  // Kolejka
  const serwer = { rejestr: [], waga: [], terminy: [{ co: 'suplement', recznie: '2027-05-01' }], plan: [stara] };
  const nowa = { op: 'dodaj', zakladka: 'plan', id: 'k', osoba: 'Ala', pola: { od: DZIS, rodzaj: 'suplement', nazwa: 'X' } };
  const po = naloz(serwer, [nowa, { op: 'zmien', zakladka: 'plan', id: stara.id, pole: 'do', jest: '2027-03-09' }]);
  ok('kolejka zmienia plan, a nie terminy', [po.plan.map(w => [w.nazwa, w.do ?? '']), po.terminy[0].recznie, stara.do],
    [[['Karma A', '2027-03-09'], ['X', '']], '2027-05-01', '']);
  ok('kolejka bez zakładki planu', naloz({ ...serwer, plan: undefined }, [nowa]).plan, null);
}
