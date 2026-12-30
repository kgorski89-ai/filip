// Ankieta LOAD bez ekranu: pytania z zakładki, punkty, stopnie, pytanie przed rozpoczęciem, zestawienie i plik PDF.
import { wyniki, zmyslonePytania } from '/test/pomoc.js';
import { ankiety, pytania, pytaniePrzedAnkieta, stopien, uwagiAnkiety, wpisAnkiety, zestawienie } from '/js/ankieta.js';
import { LOAD } from '/js/config.js';
import { pdfZObrazu } from '/js/pdf.js';

const NAGLOWEK = ['Nr', 'Część', 'Pytanie', ...LOAD.kolumny];
const zAnkieta = (wiersze, rejestr = []) => ({ ankieta: wiersze && [NAGLOWEK, ...wiersze], rejestr, waga: [], terminy: [] });
const load = (data, co, szczegoly, skad = 'Stary rejestr') => ({ id: data, data, rodzaj: LOAD.rodzaj, co, szczegoly, skad });

export default async function testy() {
  const { ok } = wyniki('ankieta'), wiersze = zmyslonePytania();

  // ── Pytania z arkusza
  const p = pytania(zAnkieta([...wiersze].reverse()));
  ok('13 pytań po kolei, także po przesortowaniu wierszy', [p.length, p[0].tresc, p[12].odpowiedzi[4], p[4].czesc, p[5].czesc],
    [13, 'Zmyślone pytanie 1?', 'cztery (13)', 'Część A', 'Część B']);
  ok('uwaga spod tabeli', uwagiAnkiety(zAnkieta(wiersze)), ['Zmyślona uwaga.']);
  const bezOdpowiedzi = wiersze.map((w, i) => (i === 6 ? w.slice(0, 7) : w));
  const dwaRazy = wiersze.map((w, i) => (i === 6 ? ['6', ...w.slice(1)] : w));
  ok('niepełna zakładka nie daje ankiety', [null, [], wiersze.slice(1), bezOdpowiedzi, dwaRazy].map(w => pytania(zAnkieta(w))),
    [null, null, null, null, null]);

  // ── Punkty i stopnie według druku
  ok('granice stopni', [0, 10, 11, 20, 21, 30, 31, 52].map(n => stopien(n).nazwa),
    ['łagodny', 'łagodny', 'umiarkowany', 'umiarkowany', 'ciężki', 'ciężki', 'skrajny', 'skrajny']);
  const stara = load('2025-08-20', 'Ankieta LOAD: 33 punkty');
  const nowy = wpisAnkiety(zAnkieta(wiersze, [{ ...stara, kategoria: 'Stawy: ocena' }]), '2027-03-10',
    [4, 0, 1, 2, 3, 0, 0, 0, 0, 0, 0, 0, 2]);
  ok('wpis do Rejestru', nowy, { data: '2027-03-10', kategoria: 'Stawy: ocena', rodzaj: 'Ankieta LOAD', co: 'Ankieta LOAD: 12 punktów',
    szczegoly: 'Odpowiedzi 1–13: 4, 0, 1, 2, 3, 0, 0, 0, 0, 0, 0, 0, 2' });
  ok('odmiana i skrajne sumy', [0, 1, 4].map(n => wpisAnkiety(zAnkieta(wiersze), 'd', [...Array(12).fill(n), n && 1]).co),
    ['Ankieta LOAD: 0 punktów', 'Ankieta LOAD: 13 punktów', 'Ankieta LOAD: 49 punktów']);

  const zapis = 'Odpowiedzi 1–13: 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1';
  const lista = ankiety(zAnkieta(wiersze, [stara, load('2027-01-01', 'Ankieta LOAD: 13 punktów', `${zapis}. Po spacerze.`),
    load('2027-02-01', 'Ankieta LOAD: 20 punktów', zapis), load('2027-03-01', 'Ankieta LOAD'), load('marzec', 'Ankieta LOAD: 5 punktów'),
    load('2026-01-01', 'Ankieta LOAD: 99 punktów')]));
  ok('odczyt wpisów: dawny, z dopiskiem, poprawiony ręcznie, bez punktów, spoza skali',
    lista.map(a => [a.data, a.punkty, a.stopien?.nazwa ?? null, a.odpowiedzi?.length ?? 0]), [['2027-03-01', null, null, 0],
      ['2027-02-01', 20, 'umiarkowany', 0], ['2027-01-01', 13, 'umiarkowany', 13], ['2026-01-01', null, null, 0],
      ['2025-08-20', 33, 'skrajny', 0]]);

  // ── Pytanie przed rozpoczęciem (ustalenie 60)
  const pyta = (rejestr, osoba = 'Ala') => pytaniePrzedAnkieta(zAnkieta(wiersze, rejestr), osoba, '2027-03-10');
  const app = (data, kto) => load(data, 'Ankieta LOAD: 13 punktów', zapis, `Aplikacja: ${kto}`);
  ok('nie pyta: brak ankiet, tylko dawne, ta sama osoba', [pyta([]), pyta([stara]), pyta([app('2026-09-01', 'Ala'), stara])],
    [null, null, null]);
  ok('pyta, gdy poprzednią wypełnił ktoś inny',
    pyta([app('2026-09-01', 'Olek')]).startsWith('Poprzednią ankietę (1.09.2026) wypełnił(a) Olek.'), true);
  ok('pyta, gdy dzisiejsza już jest', pyta([app('2027-03-10', 'Ala')]), 'Dzisiejsza ankieta już jest: 13 punktów. Wypełnić mimo to?');

  // ── Zestawienie
  ok('zestawienie bez ankiet', zestawienie(zAnkieta(wiersze)), null);
  const z = zestawienie(zAnkieta(wiersze, [stara, app('2027-03-10', 'Ala')]));
  ok('zestawienie: suma, stopień, przebieg, odpowiedzi', [z.punkty, z.stopien.nazwa, z.kto, z.przebieg.map(a => a.punkty), z.odpowiedzi[2]],
    [13, 'umiarkowany', 'Ala', [33, 13], { nr: 3, punkty: 1, czesc: 'Część A', tresc: 'Zmyślone pytanie 3?', odpowiedz: 'jeden (3)' }]);
  ok('zestawienie bez pytań i bez zapisanych odpowiedzi', [zestawienie(zAnkieta(null, [app('2027-03-10', 'Ala')])).odpowiedzi[0].tresc,
    zestawienie(zAnkieta(wiersze, [stara])).odpowiedzi], ['Pytanie 1', null]);

  // ── PDF: miejsca obiektów w spisie muszą się zgadzać co do bajtu
  const kawalki = pdfZObrazu(new Uint8Array([255, 216, 0, 200, 255, 217]), 30, 40);
  const bajty = new Uint8Array(await new Blob(kawalki).arrayBuffer());
  const pdf = new TextDecoder('latin1').decode(bajty), spis = Number(/startxref\n(\d+)/.exec(pdf)[1]);
  const miejsca = [...pdf.slice(spis).matchAll(/(\d{10}) 00000 n /g)].map(m => Number(m[1]));
  ok('PDF: spis wskazuje na obiekty', [pdf.slice(0, 5), pdf.slice(spis, spis + 4), miejsca.map(m => pdf.slice(m, m + 7))],
    ['%PDF-', 'xref', [1, 2, 3, 4, 5].map(n => `${n} 0 obj`)]);
  ok('PDF: długość obrazu', /\/Width 30 \/Height 40 .*\/Length 6 >>\nstream\n.{6}\nendstream/s.test(pdf), true);
}
