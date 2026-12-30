// Logika alertów o karmieniu i spacerach: pory, nieobecności i to, kto dostaje alert. Nie zna ekranu, pamięci telefonu ani internetu.
// Kto dostaje alert, liczy też skrypt, bo to on wysyła (odbiorcy_ w Kod.gs). Obu miejsc pilnują testy.
import { ALERTY } from './config.js';
import { jestDniem } from './logika.js';

/** „7.00” i „07:00” to minuty od północy, a wszystko inne to null. */
export function minuty(godzina) {
  const g = /^(\d{1,2})[.:](\d\d)$/.exec(godzina ?? '');
  return g && +g[1] < 24 && +g[2] < 60 ? +g[1] * 60 + +g[2] : null;
}
/** W arkuszu i na ekranie jest „7.00”, a pole z zegarem w telefonie zna tylko „07:00”. */
export const zPolaGodziny = t => (minuty(t) === null ? '' : t.replace(/^0(?=\d)/, '').replace(':', '.'));
export const doPolaGodziny = g => (minuty(g) === null ? '' : g.replace('.', ':').padStart(5, '0'));

const wiersze = dane => dane.alerty ?? [];
/** Pory po kolei. Wiersz z niepoprawną godziną jest pierwszy, bo trzeba go poprawić. */
export const pory = dane => wiersze(dane).filter(w => w.co !== ALERTY.nieobecnosc)
  .sort((a, b) => (minuty(a.godzina) ?? -1) - (minuty(b.godzina) ?? -1) || String(a.co).localeCompare(String(b.co), 'pl'));

/** Trwające nieobecności tej osoby. „Do” to ostatni dzień, a puste „Do” znaczy: aż dotknie „Jestem”. */
export const nieobecnosci = (dane, osoba, dzis) => wiersze(dane).filter(w => w.co === ALERTY.nieobecnosc && w.osoba === osoba
  && !(jestDniem(w.od) && w.od > dzis) && !(jestDniem(w.do) && w.do < dzis));
export const obecni = (dane, osoby, dzis) => osoby.filter(o => !nieobecnosci(dane, o, dzis).length);

/** Przypisana osoba, a w czasie jej nieobecności ci, którzy są. Gdy nie ma nikogo, alerty idą zwykłym trybem. */
export function odbiorcy(dane, pora, osoby, dzis) {
  if (!pora.osoba) return [];
  const sa = obecni(dane, osoby, dzis);
  return !sa.length || sa.includes(pora.osoba) ? [pora.osoba] : sa;
}
export const nikogoNieMa = (dane, osoby, dzis) => osoby.length > 0 && pory(dane).length > 0 && !obecni(dane, osoby, dzis).length;

/** Zgodę na powiadomienia można cofnąć w telefonie, wtedy alert nie przychodzi, choć skrypt nadal go wysyła. */
export const stanTelefonu = ({ alert, alertTu }, zgoda) => (!alert?.adres ? 'wylaczone' : alert.adres !== alertTu ? 'gdzie-indziej'
  : zgoda === 'granted' ? 'tu' : 'blokada');
export const osobyZeSkryptu = set => (set.alert?.osoby ?? []).map(o => o.imie);
