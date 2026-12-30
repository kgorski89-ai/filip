// Kopia danych w pliku. Głównym miejscem jest arkusz, a plik pozwala dopisać to, co by z niego zniknęło.
import { S, dane, dzis } from './dane.js';
import { WERSJA } from './config.js';
import { jestDniem } from './logika.js';

const ZAKLADKI = ['rejestr', 'waga'];
export const nazwaPliku = () => `filip-kopia-${dzis()}.json`;

export function trescKopii() {
  const { rejestr, waga, terminy, karta, kontakty } = dane();
  return JSON.stringify({ aplikacja: 'filip', wersja: WERSJA, zrobiona: Date.now(), dane: { rejestr, waga, terminy, karta, kontakty } },
    null, 1);
}

const poprawny = (z, w) => w && typeof w.id === 'string' && w.id && jestDniem(w.data)
  && (z === 'waga' ? typeof w.kg === 'number' : typeof w.co === 'string');

/** Wpisy z pliku, których nie ma w telefonie. Niczego nie zapisuje. */
export function brakujace(tresc) {
  let plik;
  try { plik = JSON.parse(tresc); } catch { plik = null; }
  if (plik?.aplikacja !== 'filip' || !plik.dane) {
    throw new Error('To nie jest kopia z aplikacji Filip. Wybierz plik, którego nazwa zaczyna się od „filip-kopia”.');
  }
  const wynik = { zrobiona: plik.zrobiona, razem: 0 };
  for (const z of ZAKLADKI) {
    const znane = new Set(dane()[z].map(w => w.id));
    wynik[z] = (plik.dane[z] ?? []).filter(w => poprawny(z, w) && !znane.has(w.id)).map(({ czeka, ...w }) => w);
    wynik.razem += wynik[z].length;
  }
  return wynik;
}

/** Dane do zgłoszenia błędu. Bez klucza, adresów i treści wpisów. */
export function raport(stan) {
  const { rejestr, waga, terminy } = S.serwer;
  return [`Filip ${WERSJA}, skrypt ${S.set.skrypt ?? 'brak'}`, `Połączenie: ${S.set.url ? 'tak' : 'nie'}, błąd: ${stan.blad ?? 'brak'}`,
    `Ostatni odczyt: ${S.set.kiedy ? new Date(S.set.kiedy).toLocaleString('pl-PL') : 'nigdy'}`,
    `Rejestr ${rejestr.length}, waga ${waga.length}, terminy ${terminy.length}`,
    `Kolejka ${S.kolejka.length} (${S.kolejka.map(z => `${z.op}/${z.prob}`).join(', ') || 'pusta'}), konflikty ${S.konflikty.length}`,
    `Internet: ${navigator.onLine ? 'tak' : 'nie'}, ekran ${innerWidth}×${innerHeight}`, navigator.userAgent].join('\n');
}
