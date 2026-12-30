// Logika alertów o karmieniu i spacerach: pory, nieobecności i to, kto dostaje alert. Nie zna ekranu, pamięci telefonu ani internetu.
// Kto dostaje alert, liczy też skrypt, bo to on wysyła (odbiorcy_ w Kod.gs). Obu miejsc pilnują testy.
import { ALERTY } from './config.js';
import { jestDniem } from './logika.js';

/** „7.00” i „07:00” to minuty od północy, a wszystko inne to null. */
export function minuty(godzina) {
  const g = /^(\d{1,2})[.:](\d\d)$/.exec(godzina ?? '');
  return g && +g[1] < 24 && +g[2] < 60 ? +g[1] * 60 + +g[2] : null;
}
const dwieCyfry = n => String(n).padStart(2, '0');
/** Okno ma osobne listy godzin i minut, a w arkuszu jest „7.00”. Bez wybranej godziny wychodzi pusty tekst. */
export const zlozGodzine = (g, m) => (minuty(`${g}.${m}`) === null ? '' : `${g}.${m}`);
export const rozlozGodzine = godzina => { const n = minuty(godzina);
  return n === null ? { g: '', m: '00' } : { g: String(Math.floor(n / 60)), m: dwieCyfry(n % 60) }; };
/** Minuty co 5, bo tak często skrypt sprawdza godzinę. Inna wartość wpisana w arkuszu też jest na liście, żeby zapis jej nie zmienił. */
export const listaMinut = m => [...new Set([...Array.from({ length: 12 }, (_, i) => dwieCyfry(i * 5)), m])].sort();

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
/**
 * Alerty działały na tym telefonie, a adres przepadł: skasował go Chrome albo skrypt po odmowie Google (404 lub 410, jak w Kod.gs).
 * „wTelefonie” to adres, który telefon ma teraz. Alertów wyłączonych ręcznie i włączonych na innym telefonie nie ruszamy.
 */
export const doOdnowienia = ({ alert, alertTu }, wTelefonie) => Boolean(alert && alertTu) && (alert.adres
  ? alert.adres === alertTu && wTelefonie !== alertTu : [404, 410].includes(alert.ostatni?.kod));
export const osobyZeSkryptu = set => (set.alert?.osoby ?? []).map(o => o.imie);
