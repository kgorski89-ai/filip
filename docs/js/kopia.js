// Kopia danych w pliku. Głównym miejscem jest arkusz, a plik pozwala dopisać to, co by z niego zniknęło.
import { S, dane, dzis } from './dane.js';
import { ALERTY, WERSJA } from './config.js';
import { minuty } from './alerty.js';
import { jestDniem } from './logika.js';
import { Z } from './pamiec-zdjec.js';
import { doWyslania, wysylka } from './wysylka-zdjec.js';

const ZAKLADKI = ['rejestr', 'waga', 'plan', 'alerty', 'leki'];
export const nazwaPliku = () => `filip-kopia-${dzis()}.json`;

export function trescKopii() {
  const { rejestr, waga, plan, alerty, leki, terminy, karta, kontakty, wyniki, ankieta } = dane();
  return JSON.stringify({ aplikacja: 'filip', wersja: WERSJA, zrobiona: Date.now(),
    dane: { rejestr, waga, plan, alerty, leki, terminy, karta, kontakty, wyniki, ankieta } }, null, 1);
}

const TRESC = {
  rejestr: w => jestDniem(w.data) && typeof w.co === 'string',
  waga: w => jestDniem(w.data) && typeof w.kg === 'number',
  plan: w => typeof w.nazwa === 'string' && [w.od, w.do].every(d => !d || jestDniem(d)),
  alerty: w => (w.co === ALERTY.nieobecnosc ? Boolean(w.osoba) && [w.od, w.do].every(d => !d || jestDniem(d))
    : typeof w.co === 'string' && minuty(w.godzina) !== null),
  leki: w => typeof w.nazwa === 'string' && w.nazwa.trim() !== '',
};
const poprawny = (z, w) => w && typeof w.id === 'string' && w.id && TRESC[z](w);

/** Wpisy z pliku, których nie ma w telefonie. Niczego nie zapisuje. */
export function brakujace(tresc) {
  let plik;
  try { plik = JSON.parse(tresc); } catch { plik = null; }
  if (plik?.aplikacja !== 'filip' || !plik.dane) {
    throw new Error('To nie jest kopia z aplikacji Filip. Wybierz plik, którego nazwa zaczyna się od „filip-kopia”.');
  }
  const wynik = { zrobiona: plik.zrobiona, razem: 0 };
  for (const z of ZAKLADKI) {
    // Bez zakładki, na przykład „Plan dzienny”, skrypt nie ma dokąd dopisać wierszy z kopii.
    const teraz = dane()[z], znane = new Set(teraz?.map(w => w.id));
    wynik[z] = ((teraz && plik.dane[z]) ?? []).filter(w => poprawny(z, w) && !znane.has(w.id)).map(({ czeka, ...w }) => w);
    wynik.razem += wynik[z].length;
  }
  return wynik;
}

/** Dane do zgłoszenia błędu. Bez klucza, adresów i treści wpisów. */
export function raport(stan) {
  const { rejestr, waga, terminy, plan, alerty, leki, wyniki, ankieta } = S.serwer, { alert, alertTu } = S.set;
  return [`Filip ${WERSJA}, skrypt ${S.set.skrypt ?? 'brak'}`, `Połączenie: ${S.set.url ? 'tak' : 'nie'}, błąd: ${stan.blad ?? 'brak'}`,
    `Ostatni odczyt: ${S.set.kiedy ? new Date(S.set.kiedy).toLocaleString('pl-PL') : 'nigdy'}`,
    `Rejestr ${rejestr.length}, waga ${waga.length}, terminy ${terminy.length}, plan ${plan?.length ?? 'brak'}, alerty ${
      alerty?.length ?? 'brak'}, apteczka ${leki?.length ?? 'brak'}`,
    `Wyniki: ${wyniki ? Object.entries(wyniki).map(([n, t]) => `${n} ${t?.length ?? 'brak'}`).join(', ') : 'brak'}, ankieta ${
      ankieta?.length ?? 'brak'}`,
    `Alerty: ${alert?.adres ? alert.adres === alertTu ? 'tu' : 'inne urządzenie' : 'nie'}, zgoda ${globalThis.Notification?.permission}, `
      + `wysyłka ${alert?.ostatni ? `${alert.ostatni.kod}, ${new Date(alert.ostatni.kiedy).toLocaleString('pl-PL')}` : 'nie było'}`,
    `Kolejka ${S.kolejka.length} (${S.kolejka.map(z => `${z.op}/${z.prob}`).join(', ') || 'pusta'}), konflikty ${S.konflikty.length}`,
    `Zdjęcia: czeka ${doWyslania().length}, w telefonie ${Z.mini.size}, błąd: ${wysylka.blad ?? 'brak'}`,
    `Internet: ${navigator.onLine ? 'tak' : 'nie'}, ekran ${innerWidth}×${innerHeight}`, navigator.userAgent].join('\n');
}
