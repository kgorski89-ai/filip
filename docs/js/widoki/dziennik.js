// Dziennik: objawy, wyniki badań oraz cały Rejestr z wagą. Wpis otwiera okno z poprawianiem i usuwaniem. Wyniki rysuje wyniki.js.
import { html, ik, pies } from '../html.js';
import { dzienMiesiaca, jestDniem, kategorieWpisow, kg, objawy, odmien, osobaWpisu, szukajWpisow, wszystkieWpisy } from '../logika.js';
import { listaWynikow, widokWynikow } from './wyniki.js';
import { miniatury } from './zdjecia.js';

const MIESIACE = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad',
  'Grudzień'];
const miesiac = w => (jestDniem(w.data) ? `${MIESIACE[+w.data.slice(5, 7) - 1]} ${w.data.slice(0, 4)}` : 'Bez dokładnej daty');

const wpis = (w, zdjecia) => {
  const dopiski = [w.szczegoly || w.uwagi, w.placowka, w.sprawdz && (osobaWpisu(w) ? 'data przybliżona' : 'do sprawdzenia'),
    osobaWpisu(w) ?? w.skad, w.czeka ? 'czeka na wysłanie' : zdjecia.some(z => z.czeka) && 'zdjęcie czeka na wysłanie'];
  return html`<li><button data-a="wpis" data-zakladka="${w.zakladka ?? 'rejestr'}" data-id="${w.id}">
    <time>${jestDniem(w.data) ? dzienMiesiaca(w.data) : w.data}</time>
    <span><b>${w.zakladka === 'waga' ? `Waga ${kg(w.kg)}`
      : w.co}</b><small>${dopiski.filter(Boolean).join(' · ')}</small></span>${ik('olowek')}</button>${miniatury(w, zdjecia, true)}</li>`;
};

function grupy(lista, zdjeciaWpisu) {
  const wg = new Map();
  lista.forEach(w => { const m = miesiac(w); if (wg.has(m)) wg.get(m).push(w); else wg.set(m, [w]); });
  return [...wg].map(([nazwa, wpisy]) => html`<h2 class="grupa">${nazwa}</h2>
    <ul class="wpisy">${wpisy.map(w => wpis(w, zdjeciaWpisu(w)))}</ul>`);
}

const PUSTO = {
  objawy: 'Nie ma jeszcze żadnego objawu. Zapisz, gdy Filip zwymiotuje, kuleje albo więcej się liże.',
  wszystko: 'Tu pojawi się wszystko, co jest w Rejestrze i w zakładce Waga. Stąd można to poprawić albo usunąć.',
};

const filtry = dane => html`<div class="dwa filtry"><label class="pole">Szukaj<input type="search" name="szukaj" data-filtr
    autocomplete="off" enterkeyhint="search"></label>
  <label class="pole">Kategoria<select name="kategoria" data-filtr><option value="">Wszystkie</option>
    ${kategorieWpisow(dane).map(k => html`<option>${k}</option>`)}</select></label></div>`;

/** Lista jest osobno (listaDziennika), żeby pisanie w polu „Szukaj” nie rysowało tego pola od nowa. */
export function widokDziennika(dane, czesc, badanie, skrypt) {
  const zakladka = (id, nazwa) => html`<button data-a="czesc" data-id="${id}" aria-pressed="${String(id === czesc)}">${nazwa}</button>`;
  return html`<header class="gora"><div><h1>Dziennik</h1></div>${pies('na-gorze', 'siedzi')}</header>
    <div class="przelacz">${zakladka('objawy', 'Objawy')}${zakladka('wyniki', 'Wyniki')}${zakladka('wszystko', 'Wszystko')}</div>
    ${czesc === 'objawy' ? html`<button class="guzik szeroki" data-a="kafelek" data-id="objaw">Dodaj objaw</button>`
    : czesc === 'wyniki' ? widokWynikow(dane, badanie, skrypt) : filtry(dane)}
    <div data-lista></div>`;
}

export function listaDziennika(dane, czesc, filtr, zdjeciaWpisu) {
  if (czesc === 'wyniki') return listaWynikow(dane, filtr.wyniki, filtr.badanie);
  const wszystko = czesc === 'objawy' ? objawy(dane) : wszystkieWpisy(dane);
  const szuka = czesc !== 'objawy' && (filtr.szukaj || filtr.kategoria);
  const lista = szuka ? szukajWpisow(wszystko, filtr) : wszystko;
  if (!wszystko.length) return html`<div class="pusto">${pies('pies-pusty')}<p>${PUSTO[czesc]}</p></div>`;
  return html`${szuka && html`<p class="cicho" role="status">${lista.length ? odmien(lista.length, 'wpis', 'wpisy', 'wpisów')
    : 'Nic nie pasuje. Zmień słowo albo kategorię.'}</p>`}${grupy(lista, zdjeciaWpisu)}`;
}
