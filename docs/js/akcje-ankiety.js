// Ankieta LOAD: rozpoczęcie, odpowiedzi w trakcie, zapis do Rejestru i zestawienie PDF dla lekarza.
import { LOAD } from './config.js';
import { pytaniePrzedAnkieta, pytania, wpisAnkiety, zestawienie } from './ankieta.js';
import { zapisz } from './akcje.js';
import { S, dane, dzis } from './dane.js';
import { otworz, pokazDymek, zapytaj } from './okno.js';
import { pdfZObrazu } from './pdf.js';
import { oknoZestawienia } from './widoki/ankieta.js';
import { stronaZestawienia } from './widoki/zestawienie.js';

// ───────── Wypełnianie ─────────

/** Odpowiedzi z dzisiaj: numer pytania → punkty. Zostają po wyjściu z ekranu, znikają następnego dnia i po zamknięciu aplikacji. */
let szkic = { dzien: '', odpowiedzi: {} };
export function odpowiedziZDzis() {
  if (szkic.dzien !== dzis()) szkic = { dzien: dzis(), odpowiedzi: {} };
  return { ...szkic.odpowiedzi };
}
export function zapamietajOdpowiedz(pole, wartosc) {
  odpowiedziZDzis();
  szkic.odpowiedzi[pole.slice(1)] = Number(wartosc);
}

/** Czy można przejść do pytań. Pyta, gdy poprzednią ankietę wypełnił ktoś inny albo dzisiejsza już jest. */
export async function wolnoWypelnic() {
  const pytanie = pytaniePrzedAnkieta(dane(), S.set.osoba, dzis());
  return !pytanie || zapytaj(LOAD.rodzaj, pytanie, 'Wypełnij', 'Nie teraz');
}

/** Zwraca numery pytań bez odpowiedzi. Pusta lista znaczy, że ankieta jest zapisana. */
export function zapiszAnkiete(f) {
  const lista = pytania(dane()) ?? [], brak = lista.filter(p => f.get(`p${p.nr}`) === null).map(p => p.nr);
  if (brak.length || !lista.length) {
    pokazDymek(`Brakuje odpowiedzi na ${brak.length === 1 ? 'pytanie' : 'pytania'}: ${brak.join(', ')}.`);
    return brak;
  }
  const odpowiedzi = lista.map(p => Number(f.get(`p${p.nr}`))), wpis = wpisAnkiety(dane(), dzis(), odpowiedzi), zapisane = szkic;
  szkic = { dzien: '', odpowiedzi: {} };
  zapisz('rejestr', [wpis], wpis.co, () => {
    szkic = zapisane;
    return 'Cofnięto. Odpowiedzi są nadal w ankiecie.';
  });
  return brak;
}

// ───────── Zestawienie dla lekarza ─────────

let gotowy = null; // { plik, podglad }: PDF i adres obrazka do pokazania

export async function przygotujZestawienie() {
  try {
    const z = zestawienie(dane()), plotno = await stronaZestawienia(z);
    const jpeg = await new Promise(ok => plotno.toBlob(ok, 'image/jpeg', 0.9));
    const kawalki = pdfZObrazu(new Uint8Array(await jpeg.arrayBuffer()), plotno.width, plotno.height);
    if (gotowy) URL.revokeObjectURL(gotowy.podglad);
    gotowy = { plik: new File(kawalki, `filip-load-${z.data}.pdf`, { type: 'application/pdf' }), podglad: URL.createObjectURL(jpeg) };
    otworz(oknoZestawienia(gotowy.podglad, Boolean(navigator.canShare?.({ files: [gotowy.plik] }))));
  } catch { pokazDymek('Nie udało się przygotować zestawienia. Spróbuj jeszcze raz.'); }
}

export async function wyslijZestawienie() {
  try { await navigator.share({ files: [gotowy.plik], title: `Filip – ${LOAD.rodzaj}` }); }
  // AbortError: ktoś zamknął menu udostępniania, więc nie ma o czym mówić.
  catch (e) { if (e.name !== 'AbortError') pokazDymek('Telefon nie otworzył udostępniania. Zapisz PDF i dołącz go do wiadomości.'); }
}
export const plikZestawienia = () => gotowy.plik;
