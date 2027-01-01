// Okna apteczki: karta leku i formularze. Zwracają samą treść, zapisem zajmuje się akcje-apteczki.js.
import { html, ik } from '../html.js';
import { APTECZKA } from '../config.js';
import { dataKrotka, jestDniem } from '../logika.js';
import { dol, gora, notatka, pigulka, pole, przelacznik } from './okna.js';
import { opisZapasu } from './apteczka.js';

const przycisk = (akcja, id, napis) => html`<button type="button" class="guzik cichy szeroki" data-a="${akcja}"
  data-id="${id}">${napis}</button>`;
/** Dwa zaznaczenia na górze karty, każde na jedno dotknięcie. */
const zaznaczenie = (akcja, id, napis, tak, klasa) => html`<button type="button" class="zaznaczenie ${klasa}" data-a="${akcja}"
  data-id="${id}" aria-pressed="${String(tak)}">${ik(tak ? 'pudelko-jest' : 'pudelko')}${napis}</button>`;
const opis = (nazwa, tresc, klasa = '') => tresc && html`<div class="${klasa}"><dt>${nazwa}</dt><dd>${tresc}</dd></div>`;

// ───────── Karta leku ─────────

const WIDAC = 5;
/** Kilka ostatnich podań od razu, a starsze po dotknięciu. */
function przebieg(tytul, lista) {
  const wiersze = l => html`<ul class="przebieg">${l.map(([kiedy, co]) => html`<li><time>${kiedy}</time><b>${co}</b></li>`)}</ul>`;
  return lista.length > 0 && html`<h3 class="grupa">${tytul}</h3>${wiersze(lista.slice(0, WIDAC))}${lista.length > WIDAC
    && html`<details class="zwijane wczesniej"><summary>Wcześniej<b>${lista.length - WIDAC}</b>${ik('wdol')}</summary>
      ${wiersze(lista.slice(WIDAC))}</details>`}`;
}

export function oknoLeku(x) {
  const { w, status, zapas } = x, nie = status.id === 'nie', stan = zapas?.waznosc?.stan;
  return html`${gora(w.nazwa || 'bez nazwy')}<p class="cicho">${[w.rodzaj, w.poCo].filter(Boolean).join(' · ')}</p>
    <div class="dwa">${zaznaczenie('w-domu', w.id, 'W domu', x.domu, 'jest')}
      ${zaznaczenie('zakaz', w.id, 'Nie podawać', nie, 'zakazany')}</div>
    ${zapas && html`<div class="akcje">${przycisk('zapas', w.id, 'Liczba sztuk i ważność')}</div>`}
    ${nie && html`<p class="ostrzezenie"><strong>Nie podawać.</strong> ${w.uwagi}</p>`}
    ${nie && x.wPlanie && html`<div class="akcje">${przycisk('plan-zmien', '', 'Nadal jest w planie dnia. Otwórz plan')}</div>`}
    <dl class="dane">${opis('W domu', zapas && opisZapasu(zapas), stan)}${!nie && opis('Status', status.obcy || status.napis)}
      ${opis('Teraz dostaje', x.dawka)}${opis('Zalecane dawkowanie', w.dawka)}${opis('Kiedy dostawał', w.kiedy)}
      ${!nie && opis('Jak reagował, uwagi', w.uwagi)}${opis('Ostrzeżenia', w.ostrzezenia, 'uwaga')}
      ${opis('Skąd te informacje', w.skad)}</dl>
    ${przebieg('W planie dnia', x.okresy.map(o => [o.kiedy, o.dawka || 'bez podanej ilości']))}
    ${przebieg('Podania z Rejestru', x.podania.map(r => [dataKrotka(r.data), r.co]))}
    <div class="akcje">${przycisk('zmien-lek', w.id, 'Zmień')}</div>`;
}

// ───────── Formularze ─────────

const polaZapasu = w => html`<div class="dwa">${pole('sztuk', 'Ile sztuk', w.sztuk)}<label class="pole">Ważne do<input type="date"
    name="waznosc" value="${jestDniem(w.waznosc) ? w.waznosc : ''}"></label></div>
  ${w.waznosc && !jestDniem(w.waznosc) && html`<p class="podpowiedz">Ważne do, w arkuszu: ${w.waznosc}</p>`}
  <p class="podpowiedz">Gdy na opakowaniu jest tylko miesiąc, wybierz jego ostatni dzień.</p>`;

export const oknoZapasu = w => html`<form novalidate data-form="lek-zapas" data-id="${w.id}">${gora(w.nazwa)}${polaZapasu(w)}
  ${dol()}</form>`;

export const oknoPowodu = w => html`<form novalidate data-form="lek-powod" data-id="${w.id}">${gora(`Nie podawać: ${w.nazwa}`)}
  ${notatka('uwagi', w.uwagi, 'Co się działo po tym leku')}${dol()}</form>`;

/** Status leku z dzisiejszego planu zmienia się w planie. Zapisane w arkuszu słowo zostaje, dopóki ktoś nie wybierze innego. */
function polaStatusu({ w, status, wPlanie }) {
  if (wPlanie && status.id === 'teraz') return html`<p class="podpowiedz">Status: teraz przyjmuje, bo jest w planie dnia.</p>`;
  const obcy = status.obcy && html`<option value="${status.obcy}" selected>${status.obcy}</option>`;
  return html`<label class="pole">Status<select name="status">${obcy}${APTECZKA.statusy.map(s => html`<option
    value="${s.nazwa}" ${{ __html: !obcy && s.id === status.id ? 'selected' : '' }}>${s.napis}</option>`)}</select></label>`;
}
const rodzajLeku = (wybrany = '') => html`<div class="pole" role="radiogroup" aria-label="Rodzaj">Rodzaj<div class="pigulki">
  ${[...new Set([...APTECZKA.rodzaje, wybrany].filter(Boolean))].map(r => pigulka('radio', 'rodzaj', r, r, r === wybrany))}</div></div>`;

/** Ten sam formularz dodaje nowy lek (bez „id”) i zmienia zapisany. */
export const oknoEdycji = x => html`<form novalidate data-form="lek" data-id="${x.w.id ?? ''}">${gora(x.w.id ? 'Zmień lek' : 'Dodaj lek')}
  ${pole('nazwa', 'Nazwa', x.w.nazwa)}${rodzajLeku(x.w.rodzaj)}${pole('poCo', 'Na co', x.w.poCo)}${polaStatusu(x)}
  ${notatka('dawka', x.w.dawka, 'Zalecane dawkowanie')}${pole('kiedy', 'Kiedy dostawał', x.w.kiedy)}
  ${notatka('uwagi', x.w.uwagi, 'Jak reagował, uwagi')}${notatka('ostrzezenia', x.w.ostrzezenia, 'Ostrzeżenia')}
  ${przelacznik('wDomu', x.domu, 'Mam w domu')}<div class="gdy-w-domu">${polaZapasu(x.w)}</div>${dol()}
  ${x.w.id && html`<button type="button" class="tekstowy grozny" data-a="usun" data-zakladka="leki"
    data-id="${x.w.id}">Usuń z apteczki</button>`}</form>`;
