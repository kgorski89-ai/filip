// Ekran główny: najbliższy termin na smyczy, kafelki szybkiego zapisu i pozostałe terminy.
import { html, ik, pies } from '../html.js';
import { dataKrotka, dzienMiesiaca, ekranGlowny, zDniemTygodnia } from '../logika.js';
import { LOAD, SERIA } from '../config.js';
import { pytanieOPlan } from '../plan.js';
import { NIKOGO_NIE_MA } from './alerty.js';

const klasy = { po: 'po', wkrotce: 'wk', ok: '', brak: '' };
/** Ankieta ma pytania, więc jej przycisk niczego od razu nie zapisuje. */
const napisPrzycisku = t => (t.co === LOAD.rodzaj ? 'Wypełnij' : 'Zapisz');
const przyciskZapisu = t => html`<button class="zapisz" data-a="zapisz" data-rodzaj="${t.co}"
  aria-label="${napisPrzycisku(t)}: ${t.co}">${napisPrzycisku(t)}</button>`;
const nazwaTerminu = t => (t.dawka ? `${t.co}, dawka ${t.dawka} z ${SERIA.dawek}` : t.co);

const najblizszy = t => html`<article class="najblizej ${klasy[t.status]}" data-czesc="najblizej">
  <div class="opis"><small>Najbliżej: ${dzienMiesiaca(t.nast)},
    ${t.kiedy}</small><strong>${nazwaTerminu(t)}</strong></div>${przyciskZapisu(t)}</article>`;

function dopisek(k) {
  if (k.status === 'po') return k.dawka ? `dawka ${k.dawka} ${k.kiedy}` : 'po terminie';
  if (k.dawka) return `dawka ${k.dawka} ${k.kiedy}`;
  return k.status === 'wkrotce' ? k.kiedy : '';
}

const kafelek = k => html`<button class="kafelek ${k.dzisiaj ? 'jest' : klasy[k.status]}" data-a="kafelek"
  data-id="${k.id}">${ik(k.dzisiaj ? 'lapka' : k.ikona)}
  <strong>${k.nazwa}</strong><small>${k.dzisiaj ? 'zapisane dziś' : k.ostatnio ? dataKrotka(k.ostatnio) : 'brak wpisu'}</small>
  ${!k.dzisiaj && dopisek(k) && html`<em>${dopisek(k)}</em>`}</button>`;

const wiersz = t => html`<li class="wiersz ${klasy[t.status]}"><div class="opis"><strong>${t.co}</strong><small
  class="stan">${t.kiedy}</small></div>
  ${przyciskZapisu(t)}</li>`;

const wPorzadku = lista => html`<details class="zwijane"><summary>W porządku<b>${lista.length}</b>${ik('wdol')}</summary>
  <ul>${lista.map(t => html`<li><span>${t.co}</span><time>${dataKrotka(t.nast)}</time></li>`)}</ul></details>`;

const pytanie = ({ ostatnio }) => html`<section class="pytanie" data-czesc="pytanie"><strong>Czy plan dnia jest aktualny?</strong>
  <small>${ostatnio ? `Bez zmian od ${dataKrotka(ostatnio)}` : 'Karma, suplementy i leki'}</small><div class="akcje">
  <button class="guzik" data-a="plan-bez-zmian">Bez zmian</button>
  <button class="guzik cichy" data-a="plan-zmien">Zmień</button></div></section>`;

export function widokDzis(dane, dzis, pasek) {
  const e = ekranGlowny(dane, dzis), oPlan = pytanieOPlan(dane, dzis);
  return html`<header class="gora ze-smycza"><div><h1>Filip</h1><p>${zDniemTygodnia(dzis)}</p></div>${pies('piesek', Boolean(e.najblizej))}
      <a class="okragly" href="#/ustawienia" aria-label="Ustawienia">${ik('zebatka')}</a></header>
    ${e.najblizej && najblizszy(e.najblizej)}${pasek}${oPlan && pytanie(oPlan)}
    <h2 class="grupa">Zapisz</h2><div class="kafelki">${e.kafelki.map(kafelek)}</div>
    ${e.pozostale.length > 0 && html`<h2 class="grupa">Pozostałe</h2><ul class="wiersze"
      data-czesc="pozostale">${e.pozostale.map(wiersz)}</ul>`}
    ${e.wPorzadku.length > 0 && wPorzadku(e.wPorzadku)}`;
}

/** Pasek pod kartą: tylko wtedy, gdy trzeba o czymś wiedzieć. */
export function pasekStanu({ polaczony, stan, czeka, konflikty, nikogo, zdjecia }) {
  const wpisow = czeka === 1 ? '1 zmiana czeka' : `Zmiany czekające na wysłanie: ${czeka}`;
  return html`${konflikty > 0 && html`<button class="pasek-stanu uwaga"
    data-a="konflikt">Ta sama rzecz jest inna w telefonie i w arkuszu. Dotknij, żeby wybrać.</button>`}
    ${!polaczony ? html`<a class="pasek-stanu uwaga"
      href="#/ustawienia">Telefon nie jest połączony z arkuszem. Wpisy zostają tylko tutaj.</a>`
    : stan.klucz ? html`<a class="pasek-stanu uwaga" href="#/ustawienia">${stan.blad}</a>`
    : stan.blad && (czeka > 0 || navigator.onLine)
      && html`<p class="pasek-stanu">${stan.blad} ${czeka > 0 && `${wpisow}. Wyślą się same.`}</p>`}
    ${polaczony && !stan.blad && zdjecia.czeka > 0 && zdjecia.blad && html`<p class="pasek-stanu">Zdjęcia czekające na wysłanie: ${
      zdjecia.czeka}. ${zdjecia.blad}</p>`}
    ${nikogo && html`<button class="pasek-stanu uwaga" data-a="alerty">${NIKOGO_NIE_MA}</button>`}`;
}
