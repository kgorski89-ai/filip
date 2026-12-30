// Porządkowanie zakładek z wynikami, ocena według norm i przebieg w czasie. Sama logika, bez ekranu. Wartości są zmyślone.
import { wyniki } from '/test/pomoc.js';
import { ocena, parametr, przebieg, przebiegWagi, tabelaWynikow, wynikiBadania } from '/js/wyniki.js';

const pdf = { t: 'otwórz', u: 'https://drive.google.com/a' };
const KREW = [['Parametr', 'Jednostka', 'Norma od', 'Norma do', 'Ostatni wynik', '2026-08-15', '2026-02-01', '', 'marzec'],
  ['Laboratorium', '', '', '', '', 'Vetlab 2', 'Inne 1'], ['Dokument', '', '', '', '', { t: 'x', u: 'javascript:alert(1)' }, pdf],
  ['Morfologia'], ['WBC', 'G/l', '6,00', '12,00', '13,00', '13,00', '5,00'], ['PLT', 'G/l', '150', '500', '', '', '120'],
  ['Nerki'], ['Amylaza', 'U/l', '10,0', '1 650,0', '', '1 700,5', '<5'], ['Bez normy', '', '', '', '', '7', '8'],
  ['Pierwsza uwaga.'], ['Druga uwaga.']];
const MOCZ = [['Data', 'Nr badania', 'pH', 'Osad', 'Uwagi', 'Dokument'], ['2026-06-01', 'M2', '7,0', '', 'Próbka z rana', pdf],
  ['2026-01-01', 'M1', '6,5', 'brak'], ['luty', 'M0', '5,0'], ['Zdanie pod tabelą.']];

export default async function testy() {
  const { ok } = wyniki('wyniki'), dane = { wyniki: { krew: KREW, mocz: MOCZ, kal: null }, waga: [] };
  const krew = tabelaWynikow(dane, 'krew'), mocz = tabelaWynikow(dane, 'mocz');

  ok('krew: badania od najstarszego', krew.badania.map(b => [b.data, b.opis, b.inneNormy, b.dokument]),
    [['2026-02-01', 'Inne 1', true, pdf.u], ['2026-08-15', 'Vetlab 2', false, null]]);
  ok('krew: grupy i uwagi', [krew.grupy.map(g => [g.nazwa, g.parametry.map(p => p.nazwa)]), krew.uwagi],
    [[['Morfologia', ['WBC', 'PLT']], ['Nerki', ['Amylaza', 'Bez normy']]], ['Pierwsza uwaga.', 'Druga uwaga.']]);
  ok('mocz: badania w wierszach', [mocz.badania.map(b => [b.data, b.opis, b.uwagi, b.dokument]), mocz.uwagi],
    [[['2026-01-01', 'M1', '', null], ['2026-06-01', 'M2', 'Próbka z rana', pdf.u]], ['Zdanie pod tabelą.']]);
  ok('mocz: parametry bez kolumn opisowych', mocz.grupy[0].parametry.map(p => [p.nazwa, p.wyniki]),
    [['pH', ['6,5', '7,0']], ['Osad', ['brak', '']]]);
  ok('brak zakładki i starszy skrypt', [tabelaWynikow(dane, 'kal'), tabelaWynikow({ wyniki: null }, 'krew'), tabelaWynikow({}, 'krew')],
    [null, null, null]);

  const vet = { inneNormy: false }, o = (wynik, od, doIlu, b = vet) => ocena({ od, do: doIlu }, wynik, b);
  ok('ocena: granice należą do normy', ['5,99', '6,00', '12,00', '12,01'].map(w => o(w, '6,00', '12,00')),
    ['poniżej normy', 'w normie', 'w normie', 'powyżej normy']);
  ok('ocena: norma tylko z jednej strony', [o('5', '', '4'), o('3', '', '4'), o('3', '4', '')],
    ['powyżej normy', 'w normie', 'poniżej normy']);
  ok('bez oceny: brak normy, „<0,15”, inne laboratorium, opis', [o('5', '', ''), o('<0,15', '1', '2'),
    o('5', '6', '7', { inneNormy: true }), o('5-10', '1', '2'), o('+/-', '', '')], ['', '', '', '', '']);
  ok('ocena: dodatni i ujemny', [o('dodatni', '', ''), o('słabo dodatni', '', ''), o('ujemny', '', '')], ['dodatni', 'dodatni', '']);

  ok('ostatnie badanie: tylko to, co zbadano', wynikiBadania(krew, 1).map(g => g.pozycje.map(p => [p.nazwa, p.tekst, p.ocena,
    p.poprzednio])), [[['WBC', '13,00', 'powyżej normy', '5,00']], [['Amylaza', '1 700,5', 'powyżej normy', '<5'],
      ['Bez normy', '7', '', '8']]]);
  ok('starsze badanie z innego laboratorium jest bez ocen', wynikiBadania(krew, 0).flatMap(g => g.pozycje.map(p => [p.nazwa, p.ocena])),
    [['WBC', ''], ['PLT', ''], ['Amylaza', ''], ['Bez normy', '']]);
  ok('przebieg: liczby osobno od tekstu', przebieg(parametr(krew, 'Amylaza'), krew).map(w => [w.data, w.tekst, w.liczba]),
    [['2026-02-01', '<5', null], ['2026-08-15', '1 700,5', 1700.5]]);
  ok('przebieg pomija badania bez parametru', przebieg(parametr(krew, 'PLT'), krew).map(w => w.data), ['2026-02-01']);
  ok('nieznany parametr', parametr(krew, 'Nie ma'), null);

  const waga = [['2026-01-10', 20.5], ['marzec', 30], ['2026-03-10', 19.8], ['2026-02-10', 20.5]].map(([data, kg], i) =>
    ({ id: `w${i}`, data, kg }));
  ok('waga: zmiany od poprzedniego pomiaru', przebiegWagi({ waga, rejestr: [] }).map(w => [w.data, w.zmiana]),
    [['2026-03-10', -0.7], ['2026-02-10', 0], ['2026-01-10', null]]);
}
