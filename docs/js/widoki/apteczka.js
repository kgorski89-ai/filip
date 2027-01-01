// Apteczka: co Filip teraz dostaje, co jest w domu i czego nie podawać. Reszta jest pod „Pokaż wszystko”.
import { html, ik, pies } from '../html.js';
import { APTECZKA, JAK_ZAKTUALIZOWAC } from '../config.js';
import { apteczka, szukajLekow } from '../apteczka.js';
import { odmien } from '../logika.js';

/** Zapas w jednej linii, na przykład „12 sztuk, ważne do 30.06.2027”. */
export const opisZapasu = ({ ile, waznosc }) => [ile, waznosc?.tekst].filter(Boolean).join(', ');

/** Pod nazwą: teraz podawana dawka, powód zakazu albo to, na co lek jest. „zeStatusem” jest przy szukaniu, bo tam nie ma nagłówków. */
function wiersz(x, zeStatusem) {
  const { w, status, zapas } = x, nie = status.id === 'nie';
  const opis = [zeStatusem && status.napis, nie ? w.uwagi : x.dawka || w.poCo, w.czeka && 'czeka na wysłanie'].filter(Boolean).join(' · ');
  const klasy = ['wiersz', zapas?.waznosc?.stan, zeStatusem && nie && 'zakaz'].filter(Boolean).join(' ');
  return html`<li class="${klasy}"><button class="opis" data-a="lek"
    data-id="${w.id}"><strong>${w.nazwa || 'bez nazwy'}</strong>${opis && html`<small>${opis}</small>`}
    ${zapas && opisZapasu(zapas) && html`<small class="stan">${opisZapasu(zapas)}</small>`}
    </button><button class="w-domu" data-a="w-domu" data-id="${w.id}" aria-pressed="${String(x.domu)}"
    aria-label="Mam w domu: ${w.nazwa}">${ik(x.domu ? 'pudelko-jest' : 'pudelko')}W domu</button></li>`;
}

/** Pozycja planu, której nie ma jeszcze w apteczce. */
const zPlanu = x => html`<li class="wiersz"><div class="opis"><strong>${x.nazwa}</strong><small>${[x.dawka, 'jest tylko w planie dnia']
  .filter(Boolean).join(' · ')}</small></div><button class="zapisz" data-a="dodaj-lek" data-nazwa="${x.nazwa}"
  data-rodzaj="${x.rodzaj}">Dodaj</button></li>`;

const grupa = (napis, wiersze, klasa = '') => wiersze.length > 0 && html`<h2 class="grupa">${napis}</h2>
  <ul class="wiersze ${klasa}">${wiersze}</ul>`;

const brakZakladki = skrypt => html`<div class="pusto">${pies('pies-pusty')}<p>${!skrypt ? 'Apteczka pojawi się po połączeniu z arkuszem.'
  : Number(skrypt) < Number(APTECZKA.skrypt) ? `Apteczka wymaga nowszego skryptu w arkuszu. ${JAK_ZAKTUALIZOWAC}`
  : 'W arkuszu wybierz: Filip → 1. Przygotuj arkusz. Zakładka „Leki i suplementy” dostanie brakujące kolumny.'}</p></div>`;

/** Lista jest osobno (listaApteczki), żeby pisanie w polu „Szukaj” nie rysowało tego pola od nowa. */
export const widokApteczki = (dane, skrypt) => html`<header class="gora"><div><h1>Apteczka</h1></div>${pies('na-gorze', 'lezy')}</header>
  ${dane.leki ? html`<label class="pole filtry">Szukaj<input type="search" name="szukaj" data-filtr autocomplete="off"
    enterkeyhint="search"></label><div data-lista></div>` : brakZakladki(skrypt)}`;

const DODAJ = html`<button class="guzik szeroki odstep" data-a="dodaj-lek">Dodaj lek albo suplement</button>`;

export function listaApteczki(dane, dzis, { szukaj, wszystko }) {
  if (!dane.leki) return '';
  if (szukaj.trim()) {
    const znalezione = szukajLekow(dane, dzis, szukaj);
    return html`<p class="cicho" role="status">${znalezione.length ? odmien(znalezione.length, 'pozycja', 'pozycje', 'pozycji')
      : 'Nic nie pasuje. Zmień słowo albo dodaj nowy lek.'}</p>${znalezione.length > 0 && html`<ul class="wiersze">${znalezione.map(x =>
      wiersz(x, true))}</ul>`}${DODAJ}`;
  }
  const a = apteczka(dane, dzis), rysuj = lista => lista.map(x => wiersz(x));
  if (!dane.leki.length && !a.bezKarty.length) return html`<div class="pusto">${pies('pies-pusty')}<p>Apteczka jest pusta. Dodaj leki
    i suplementy tutaj albo w arkuszu, w zakładce „Leki i suplementy”.</p></div>${DODAJ}`;
  return html`${grupa('Teraz przyjmuje', [...rysuj(a.teraz), ...a.bezKarty.map(zPlanu)])}
    ${grupa('Poza tym w domu', rysuj(a.wDomu))}${grupa('Nie podawać', rysuj(a.nie), 'zakaz')}
    ${a.ileReszty > 0 && html`<button class="guzik cichy szeroki odstep" data-a="cala-apteczka"
      aria-expanded="${String(Boolean(wszystko))}">${wszystko ? 'Pokaż mniej' : `Pokaż wszystko (jeszcze ${a.ileReszty})`}</button>`}
    ${wszystko && a.reszta.map(g => grupa(g.napis, rysuj(g.lista)))}${DODAJ}`;
}
