// Okna planu dnia. Zwracają samą treść, zapisem zajmuje się akcje-planu.js.
import { html } from '../html.js';
import { PLAN } from '../config.js';
import { jestDniem } from '../logika.js';
import { innePory, okres, pory } from '../plan.js';
import { dol, gora, notatka, podpowiedzi, pigulka, polaDnia, pole, przelacznik } from './okna.js';

const poraPozycji = (dane, pora) => html`${pole('pora', 'Pora', pora)}${podpowiedzi('pora', pory(dane).filter(p => p !== pora))}`;
const rodzajPozycji = (wybrany = '') => html`<div class="pole" role="radiogroup" aria-label="Rodzaj">Rodzaj<div class="pigulki">
  ${[...new Set([...PLAN.rodzaje, wybrany].filter(Boolean))].map(r => pigulka('radio', 'rodzaj', r, r, r === wybrany))}</div></div>`;
const przycisk = (akcja, id, napis) => html`<button type="button" class="tekstowy" data-a="${akcja}" data-id="${id}">${napis}</button>`;

function takze(dane, w, dzis) {
  const inne = innePory(dane, w, dzis);
  return inne.length > 0 && przelacznik('takze', false, 'Tak samo o innych porach', inne.map(x => x.pora || 'bez pory').join(', '));
}

export const oknoNowejPozycji = (dane, dzis) => html`<form novalidate data-form="pozycja-nowa">${gora('Dodaj do planu')}
  ${pole('nazwa', 'Nazwa')}${pole('ilosc', 'Ilość')}${rodzajPozycji()}${poraPozycji(dane)}${polaDnia(dzis, dzis, 'Od kiedy')}
  ${notatka('uwagi')}${dol()}</form>`;

/** Zmiana od dnia zostawia stary wiersz w historii. Pomyłkę poprawia się osobno, w tym samym wierszu. */
export const oknoZmiany = (dane, dzis, w) => html`<form novalidate data-form="pozycja-zmiana" data-id="${w.id}">${gora(w.nazwa || 'Zmień')}
  <p class="cicho">${[okres(w), w.uwagi].filter(Boolean).join(' · ')}</p>
  ${pole('ilosc', 'Ilość', w.ilosc)}${pole('nazwa', 'Nazwa', w.nazwa)}${poraPozycji(dane, w.pora)}${takze(dane, w, dzis)}
  ${polaDnia(dzis, dzis, 'Od kiedy zmiana')}${notatka('uwagi')}${dol()}
  <div class="akcje rowno">${przycisk('koniec-pozycji', w.id, 'Już nie dostaje')}
    ${przycisk('popraw-pozycje', w.id, 'Popraw pomyłkę')}</div>
  </form>`;

export const oknoKonca = (dane, dzis, w) => html`<form novalidate data-form="pozycja-koniec" data-id="${w.id}">${gora('Już nie dostaje')}
  <p class="cicho">${[w.nazwa, w.ilosc, w.pora].filter(Boolean).join(', ')}. Zostanie w historii planu.</p>
  ${takze(dane, w, dzis)}${polaDnia(dzis, dzis, 'Kiedy ostatni raz')}${dol()}</form>`;

const dzienPozycji = (nazwa, opis, d) => html`<label class="pole">${opis}<input type="date" name="${nazwa}"
  value="${jestDniem(d) ? d : ''}"></label>`;
const slowem = (opis, d) => d && !jestDniem(d) && html`<p class="podpowiedz">${opis} w arkuszu: ${d}</p>`;

export const oknoPoprawki = (dane, w) => html`<form novalidate data-form="pozycja-poprawka" data-id="${w.id}">${gora('Popraw pozycję')}
  ${pole('nazwa', 'Nazwa', w.nazwa)}${pole('ilosc', 'Ilość', w.ilosc)}${rodzajPozycji(w.rodzaj)}${poraPozycji(dane, w.pora)}
  <div class="dwa">${dzienPozycji('od', 'Pierwszy dzień', w.od)}${dzienPozycji('do', 'Ostatni dzień', w.do)}</div>
  ${slowem('Pierwszy dzień', w.od)}${slowem('Ostatni dzień', w.do)}${notatka('uwagi', w.uwagi)}${dol()}
  <button type="button" class="tekstowy grozny" data-a="usun" data-zakladka="plan" data-id="${w.id}">Usuń z planu
    i historii</button></form>`;
