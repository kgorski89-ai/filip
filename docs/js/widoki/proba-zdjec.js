// Próba do etapu 6 w Ustawieniach: trzy drogi do zdjęcia, co telefon o nim wie i wysyłka oryginału na Dysk.
import { html } from '../html.js';
import { JAK_ZAKTUALIZOWAC, ZDJECIA } from '../config.js';
import { dataKrotka } from '../logika.js';
import { gora } from './okna.js';

const liczba = (n, miejsc = 1) => n.toLocaleString('pl-PL', { maximumFractionDigits: miejsc });
const rozmiar = b => (b >= 1e6 ? `${liczba(b / 1e6)} MB` : `${liczba(b / 1e3, 0)} KB`), sekundy = ms => `${liczba(ms / 1000)} s`;

/** Opis jednego zdjęcia jako pary [nazwa, wartość]. Te same zdania są na ekranie i w raporcie. */
export const opisZdjecia = z => [
  ['Plik', `${z.nazwa}, ${z.typ || 'nieznany typ'}, ${rozmiar(z.rozmiar)}${z.pelne ? `, ${z.pelne.join('×')}` : ''}`],
  z.odczytane !== undefined && z.odczytane !== z.rozmiar && ['Uwaga', `odczytano ${rozmiar(z.odczytane)}`],
  z.odczytane !== undefined && ['Dzień', z.dzien ? `${dataKrotka(z.dzien)} (${z.skad})` : 'nie ma go ani w pliku, ani w nazwie'],
  z.odczytane !== undefined && ['Miejsce w pliku', z.miejsce ? 'jest' : 'nie ma'],
  z.mala && ['Mniejsza wersja', `${z.male.join('×')}, ${rozmiar(z.mala.size)}, gotowa w ${sekundy(z.czas)}`],
  z.dysk && ['Na Dysku', `${z.dysk.droga} w ${sekundy(z.dysk.czas)} (kod ${z.dysk.kod}${z.dysk.origin ? '' : ', bez Origin'})`],
  z.blad && ['Błąd', z.blad],
].filter(Boolean);

/** Linijki do raportu, bez adresów na Dysku. */
export const raportZdjec = proba => [...proba.zdjecia.map(z => `Zdjęcie (${z.sposob}): ${
  opisZdjecia(z).map(([n, w]) => `${n}: ${w}`).join('; ')}; zapisany ${new Date(z.zapisany).toLocaleString('pl-PL')}`),
  ...(proba.blad ? [`Wysyłka zdjęcia: ${proba.blad}`] : [])];

const wynik = (z, nr) => html`<h3 class="grupa">Zdjęcie ${nr + 1}: ${z.sposob}</h3>
  <dl class="dane" data-wynik>${opisZdjecia(z).map(([n, w]) => html`<div><dt>${n}</dt><dd>${w}</dd></div>`)}</dl>
  <div class="akcje">${z.mala && html`<button class="guzik cichy" data-a="male-zdjecie" data-nr="${nr}">Pokaż mniejszą wersję</button>`}
    ${z.dysk?.link && html`<a class="guzik cichy" href="${z.dysk.link}" target="_blank" rel="noopener">Oryginał na Dysku</a>`}</div>`;

export const probaZdjec = ({ set, proba }) => html`<p class="cicho">Sprawdza, co telefon wie o zdjęciu i czy oryginał trafi na Dysk.
    Do dziennika nic się nie zapisze. Kroki są w README, w części „Próba zdjęć”.</p>
  <div class="akcje">${[['aparat', 'Zrób zdjęcie'], ['galeria', 'Wybierz z galerii'], ['pliki', 'Wybierz z plików']].map(([id, napis]) =>
    html`<button class="guzik cichy" data-a="zdjecie" data-id="${id}">${napis}</button>`)}</div>
  ${proba.trwa && html`<p class="cicho" role="status">${proba.trwa}</p>`}${proba.zdjecia.map(wynik)}
  ${proba.blad && html`<p class="blad">${proba.blad}</p>`}
  ${!proba.trwa && proba.zdjecia.some(z => z.plik && !z.dysk) && (Number(set.skrypt) < Number(ZDJECIA.skrypt)
    ? html`<p class="cicho">Wysyłka na Dysk wymaga nowszego skryptu w arkuszu. ${JAK_ZAKTUALIZOWAC}</p>`
    : html`<div class="akcje"><button class="guzik" data-a="wyslij-zdjecia">Wyślij na Dysk</button></div>`)}`;

export const oknoZdjecia = z => html`${gora('Mniejsza wersja')}<p class="cicho">Powiększ dwoma palcami i oceń, czy szczegóły są wyraźne.</p>
  <img class="zdjecie" src="${z.adres}" alt="Wybrane zdjęcie">`;
