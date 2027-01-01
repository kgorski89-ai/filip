// Logika apteczki, bez ekranu i arkusza. Nazwy leków i objawy są zmyślone. Numery scenariuszy są ze SPEC.md.
import * as A from '/js/apteczka.js';
import { naloz } from '/js/logika.js';
import { wyniki } from '/test/pomoc.js';

export default function testy() {
  const { ok } = wyniki('apteczka');
  const DZIS = '2027-03-10';
  let nr = 0;
  const lek = (nazwa, status, reszta = {}) => ({ id: `l${++nr}`, nazwa, status, ...reszta });
  const poz = (od, koniec, pora, nazwa, ilosc = '', rodzaj = 'suplement') => ({ id: `p${++nr}`, od, do: koniec, pora, nazwa, ilosc,
    rodzaj });
  const dane = (leki, plan = [], rejestr = []) => ({ rejestr, waga: [], terminy: [], plan, leki });
  const nazwy = lista => lista.map(x => x.w.nazwa);

  // ── Nazwy: dawka i dopiski nie mają znaczenia, ale podobny lek to nie ten sam lek
  ok('nazwa bez dawki i dopisków', ['Abcin 40 mg', 'ABCIN (tabletka)', 'Żółcin, seria 2', 'Omega-3 (Firma)', ''].map(A.rdzen),
    ['abcin', 'abcin', 'zolcin', 'omega-3', '']);
  const karty = [lek('Abcin 20–40 kg (tabletka)'), lek('Abcin spot-on (krople)'), lek('Ziołowin w kroplach'), lek('Maść na łapy'),
    lek('Maść do uszu'), lek('Serin')];
  ok('dopasowanie nazw', ['Abcin 20 mg', 'Abcin spot-on', 'ziołowin', 'Maść', 'Serin Vet, seria 1, dawka 2', 'Serinol', '']
    .map(n => A.kartaLeku(karty, n)?.nazwa ?? null), ['Abcin 20–40 kg (tabletka)', 'Abcin spot-on (krople)', 'Ziołowin w kroplach', null,
    'Serin', null, null]);
  const dwie = [lek('Cynarin 5 mg/ml (dla kotów)'), lek('Cynarin 15 mg/ml (dla psów)')];
  ok('pełna nazwa jest ważniejsza niż początek', A.kartaLeku(dwie, 'Cynarin 15 mg/ml (dla psów)'), dwie[1]);

  // ── Statusy i „W domu” wpisane w arkuszu ręcznie
  ok('status z arkusza', ['aktualne', 'Doraźnie', 'nieużyta', 'ZAKOŃCZONE w 2025', 'nie podawać', 'do potwierdzenia',
    'seria do ustalenia', '']
    .map(status => A.statusZArkusza({ status }).id), ['teraz', 'doraznie', 'nieuzyte', 'dawniej', 'nie', 'niepewne', 'niepewne',
    'niepewne']);
  ok('status spoza listy zachowuje treść', A.statusZArkusza({ status: 'seria do ustalenia' }).obcy, 'seria do ustalenia');
  ok('w domu', ['tak', 'TAK', 'x', 'prawda', '', 'nie', undefined].map(w => A.wDomu({ wDomu: w })), [true, true, true, true, false, false,
    false]);
  ok('ile sztuk', ['1', '3', '12', 'pół butelki', ''].map(sztuk => A.ileSztuk({ sztuk })), ['1 sztuka', '3 sztuki', '12 sztuk',
    'pół butelki', '']);
  ok('32: termin ważności', ['2027-03-09', '2027-03-10', '2027-04-09', '2027-04-10', 'koniec 2027', ''].map(w => {
    const x = A.waznosc({ waznosc: w }, DZIS); return x && `${x.stan}|${x.tekst}`; }),
  ['po|po terminie ważności: 9.03.2027', 'wk|kończy się termin ważności: 10.03.2027', 'wk|kończy się termin ważności: 9.04.2027',
    '|ważne do 10.04.2027', '|ważne do: koniec 2027', null]);

  // ── Scenariusz 31: co widać od razu, a co po „Pokaż wszystko”
  const plan = [poz('2027-01-01', '', '20.00', 'Omega', '1 kapsułka'), poz('2027-01-01', '', '8.00', 'Omega', '1 kapsułka'),
    poz('2027-01-01', '2027-03-09', '8.00', 'Dawnin', '5 ml'), poz('', '', '20.00', 'Świądin', 'pół tabletki', 'lek sezonowy'),
    poz('2027-02-01', '', '8.00', 'Zakazin', '1 tabletka', 'lek'), poz('2027-02-01', '', '8.00', 'Nowin 5 mg', '1 tabletka', 'lek'),
    poz('2027-01-01', '', '8.00', 'Karma A', '30 g', 'karma sucha')];
  const leki = [lek('Omega (Firma)', 'do potwierdzenia', { wDomu: 'tak' }), lek('Dawnin', 'aktualne'), lek('Świądin 16 mg', 'aktualne'),
    lek('Zakazin', 'NIE PODAWAĆ', { uwagi: 'drapanie', wDomu: 'tak' }), lek('Krople co miesiąc', 'aktualne'),
    lek('Zapasin', 'doraźnie', { wDomu: 'tak', sztuk: '4', waznosc: '2027-03-01' }), lek('Starin', 'zakończone'), lek('Poradin',
    'nieużyte')];
  const a = A.apteczka(dane(leki, plan), DZIS);
  ok('31: teraz przyjmuje, z planu i z arkusza', nazwy(a.teraz), ['Krople co miesiąc', 'Omega (Firma)']);
  ok('31: dawka z planu, pory po kolei', a.teraz[1].dawka, '1 kapsułka (8.00, 20.00)');
  ok('31: lek z planu bez karty też widać', a.bezKarty, [{ nazwa: 'Nowin 5 mg', rodzaj: 'lek', dawka: '1 tabletka (8.00)' }]);
  ok('31: w domu bez tych, które już są wyżej', [nazwy(a.wDomu), a.wDomu[0].zapas.waznosc.stan, a.wDomu[0].zapas.ile], [['Zapasin'], 'po',
    '4 sztuki']);
  ok('31: zakaz wygrywa z planem, ale o planie wiadomo', [nazwy(a.nie), a.nie[0].wPlanie, a.nie[0].domu], [['Zakazin'], true, true]);
  ok('31: reszta w grupach', [a.ileReszty, a.reszta.map(g => [g.napis, ...nazwy(g.lista)])], [4, [['Sezonowo albo seriami',
    'Świądin 16 mg'],
    ['Dawniej', 'Dawnin', 'Starin'], ['Polecone albo kupione, nieużyte', 'Poradin']]]);
  ok('status wpisany ręcznie wygrywa z dawnym sezonem', A.apteczka(dane([lek('Świądin', 'zakończone')], plan), DZIS).reszta[0].napis,
    'Dawniej');
  ok('stary skrypt bez apteczki', A.apteczka(dane(null, plan), DZIS).teraz, []);

  // ── Szukanie i historia
  ok('szukanie bez polskich znaków, także w uwagach i grupach', ['swiad', 'drapanie', 'dawniej', 'omega firma', 'brak takiego']
    .map(s => nazwy(A.szukajLekow(dane(leki, plan), DZIS, s))), [['Świądin 16 mg'], ['Zakazin'], ['Dawnin', 'Starin'], ['Omega (Firma)'],
    []]);
  const wpis = (data, kategoria, co, rodzaj = '') => ({ id: `r${++nr}`, data, kategoria, co, rodzaj });
  const rejestr = [wpis('2026-05-01', 'Kleszcze i pchły', 'Abcin 20 mg'), wpis('2027-01-02', 'Kleszcze i pchły', 'Abcin 40 mg'),
    wpis('2027-01-03', 'Objaw', 'Abcin: wymioty po tabletce'), wpis('2026-06-01', 'Kleszcze i pchły', 'Abcin spot-on'),
    wpis('2026-07-01', 'Zabieg', 'Mieszanka X', 'Zastrzyki do stawów')];
  const h = A.lek(dane([...karty, lek('Zastrzyki do stawów (mieszanka)')], [], rejestr), karty[0].id, DZIS);
  ok('33: podania od najnowszego, bez objawów i podobnych leków', h.podania.map(r => r.data), ['2027-01-02', '2026-05-01']);
  ok('33: podanie rozpoznane po rodzaju', A.lek(dane([lek('Zastrzyki do stawów (mieszanka)')], [], rejestr), `l${nr}`,
    DZIS).podania.length, 1);
  const okresy = [poz('2026-01-01', '2026-02-01', '8.00', 'Omega', '1 kapsułka'), ...plan];
  ok('33: okresy z planu', A.lek(dane(leki, okresy), leki[0].id, DZIS).okresy, [{ kiedy: 'od 1.01.2027',
    dawka: '1 kapsułka (8.00, 20.00)' },
    { kiedy: '1.01.2026 – 1.02.2026', dawka: '1 kapsułka (8.00)' }]);
  ok('nieznany lek', A.lek(dane(leki), 'brak', DZIS), null);

  // ── Kolejka zmian działa także na apteczce
  const serwer = { ...dane([{ id: 'x', nazwa: 'Omega' }]), plan: null }, z = { op: 'zmien', zakladka: 'leki', id: 'x', pole: 'wDomu',
    jest: 'tak' };
  ok('zmiana czeka w kolejce, a odczyt zostaje bez zmian', [naloz(serwer, [z]).leki[0].wDomu, serwer.leki[0].wDomu ?? null], ['tak', null]);
  ok('bez zakładki zostaje null', naloz({ ...serwer, leki: null }, []).leki, null);
}
