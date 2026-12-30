// Ankieta LOAD: pytania z zakładki arkusza, punkty, stopień i zestawienie dla lekarza.
// Nie zna ekranu, pamięci telefonu ani internetu. Treści pytań nie ma w kodzie, bo nie wolno ich publikować.
// Wynik to zwykły wpis w Rejestrze: suma jest w „Co”, a 13 odpowiedzi w „Szczegóły i wynik”.
import { LOAD } from './config.js';
import { dataKrotka, nowyWpis, odmien, osobaWpisu, wpisyRodzaju } from './logika.js';
import { tekst } from './wyniki.js';

// ───────── Pytania ─────────

/** { pytania: [{ nr, czesc, tresc, odpowiedzi }], uwagi: zdania spod tabeli }. Niepełne wiersze są pominięte. */
function zakladka(dane) {
  const [naglowek = [], ...wiersze] = dane.ankieta ?? [], nazwy = naglowek.map(tekst);
  const z = (w, nazwa) => tekst(w[nazwy.indexOf(nazwa)]);
  const pytania = wiersze.map(w => ({ nr: Number(z(w, 'Nr')), czesc: z(w, 'Część'), tresc: z(w, 'Pytanie'),
    odpowiedzi: LOAD.kolumny.map(k => z(w, k)) })).filter(p => p.nr && p.tresc && p.odpowiedzi.every(Boolean));
  return { pytania: pytania.sort((a, b) => a.nr - b.nr),
    uwagi: wiersze.filter(w => tekst(w[0]) && w.every((c, j) => !j || !tekst(c))).map(w => tekst(w[0])) };
}

/** Komplet pytań po kolei albo null. Bez któregoś wynik nie dałby się porównać z poprzednimi. */
export function pytania(dane) {
  const p = zakladka(dane).pytania;
  return p.length === LOAD.pytan && p.every((x, i) => x.nr === i + 1) ? p : null;
}
export const uwagiAnkiety = dane => zakladka(dane).uwagi;

// ───────── Wyniki ─────────

export const punktyLoad = n => odmien(n, 'punkt', 'punkty', 'punktów');
export const stopien = n => LOAD.stopnie.find(s => n >= s.od && n <= s.do) ?? null;
const suma = lista => lista.reduce((a, b) => a + b, 0);

const ZAPIS = 'Odpowiedzi 1–13: ', ODCZYT = /Odpowiedzi 1[–-]13: ([0-4](?:, ?[0-4]){12})(?![\d,])/;
/** Gotowy wpis do Rejestru. */
export const wpisAnkiety = (dane, data, odpowiedzi) => ({ ...nowyWpis(dane, LOAD.rodzaj, data),
  co: `${LOAD.rodzaj}: ${punktyLoad(suma(odpowiedzi))}`, szczegoly: `${ZAPIS}${odpowiedzi.join(', ')}` });

function punktyWpisu(w) {
  const n = /(\d+)\s*(?:punkt|pkt)/i.exec(w.co ?? '')?.[1];
  return n !== undefined && Number(n) <= LOAD.maks ? Number(n) : null;
}
/** Odpowiedzi, które nie dają sumy z wpisu, ktoś poprawił ręcznie tylko w jednym miejscu. Nie wiadomo, co jest dobre. */
function odpowiedziWpisu(w, punkty) {
  const o = ODCZYT.exec(w.szczegoly ?? '')?.[1].split(',').map(Number);
  return o && suma(o) === punkty ? o : null;
}

/** Wszystkie ankiety od najnowszej, także te sprzed aplikacji. */
export const ankiety = dane => wpisyRodzaju(dane, LOAD.rodzaj).map(w => {
  const punkty = punktyWpisu(w);
  return { ...w, punkty, stopien: punkty === null ? null : stopien(punkty), odpowiedzi: odpowiedziWpisu(w, punkty) };
});
export const zPunktami = dane => ankiety(dane).filter(a => a.punkty !== null);

/** Pytanie przed rozpoczęciem albo null. Wyniki da się porównać tylko wtedy, gdy wypełnia zawsze ta sama osoba. */
export function pytaniePrzedAnkieta(dane, osoba, dzis) {
  const poprzednia = ankiety(dane).find(osobaWpisu), zDzis = ankiety(dane).find(a => a.data === dzis);
  const kto = poprzednia && osobaWpisu(poprzednia), zdania = [];
  if (zDzis) zdania.push(`Dzisiejsza ankieta już jest${zDzis.punkty === null ? '' : `: ${punktyLoad(zDzis.punkty)}`}.`);
  if (kto && kto !== osoba) {
    zdania.push(`Poprzednią ankietę (${dataKrotka(poprzednia.data)}) wypełnił(a) ${kto}.`,
      'Wyniki da się porównać tylko wtedy, gdy wypełnia zawsze ta sama osoba.');
  }
  return zdania.length ? `${zdania.join(' ')} Wypełnić mimo to?` : null;
}

/** Treść zestawienia dla lekarza: ostatnia ankieta, przebieg i odpowiedzi. Bez pytań z arkusza zostają same punkty. */
export function zestawienie(dane) {
  const wszystkie = zPunktami(dane), [ostatnia] = wszystkie, lista = pytania(dane);
  if (!ostatnia) return null;
  return { ...ostatnia, kto: osobaWpisu(ostatnia), przebieg: [...wszystkie].reverse(),
    odpowiedzi: ostatnia.odpowiedzi?.map((n, i) => ({ nr: i + 1, punkty: n, czesc: lista?.[i].czesc ?? '',
      tresc: lista?.[i].tresc ?? `Pytanie ${i + 1}`, odpowiedz: lista?.[i].odpowiedzi[n] ?? '' })) ?? null };
}
