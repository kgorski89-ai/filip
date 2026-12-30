// Dziennik: objawy oraz wszystko, co zapisano w aplikacji. Każdy wpis otwiera okno z poprawianiem i usuwaniem.
import { html, ik, pies } from '../html.js';
import { dzienMiesiaca, jestDniem, kg, objawy, osobaWpisu, zAplikacji } from '../logika.js';

const MIESIACE = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad',
  'Grudzień'];
const miesiac = w => (jestDniem(w.data) ? `${MIESIACE[+w.data.slice(5, 7) - 1]} ${w.data.slice(0, 4)}` : 'Bez dokładnej daty');

const wpis = w => {
  const dopiski = [w.szczegoly || w.uwagi, w.sprawdz && 'data przybliżona', osobaWpisu(w) ?? w.skad, w.czeka && 'czeka na wysłanie'];
  return html`<li><button data-a="wpis" data-zakladka="${w.zakladka ?? 'rejestr'}" data-id="${w.id}">
    <time>${jestDniem(w.data) ? dzienMiesiaca(w.data) : w.data}</time>
    <span><b>${w.zakladka === 'waga' ? `Waga ${kg(w.kg)}`
      : w.co}</b><small>${dopiski.filter(Boolean).join(' · ')}</small></span>${ik('olowek')}</button></li>`;
};

function grupy(lista) {
  const wg = new Map();
  lista.forEach(w => wg.set(miesiac(w), [...(wg.get(miesiac(w)) ?? []), w]));
  return [...wg].map(([nazwa, wpisy]) => html`<h2 class="grupa">${nazwa}</h2><ul class="wpisy">${wpisy.map(wpis)}</ul>`);
}

const PUSTO = {
  objawy: 'Nie ma jeszcze żadnego objawu. Zapisz, gdy Filip zwymiotuje, kuleje albo więcej się liże.',
  aplikacja: 'Tu pojawi się wszystko, co zapiszesz w aplikacji. Stąd można to poprawić albo usunąć.',
};

export function widokDziennika(dane, czesc) {
  const lista = czesc === 'objawy' ? objawy(dane) : zAplikacji(dane);
  const zakladka = (id, nazwa) => html`<button data-a="czesc" data-id="${id}" aria-pressed="${String(id === czesc)}">${nazwa}</button>`;
  return html`<header class="gora"><div><h1>Dziennik</h1></div></header>
    <div class="przelacz">${zakladka('objawy', 'Objawy')}${zakladka('aplikacja', 'Z aplikacji')}</div>
    ${czesc === 'objawy' && html`<button class="guzik szeroki" data-a="kafelek" data-id="objaw">Dodaj objaw</button>`}
    ${lista.length ? grupy(lista) : html`<div class="pusto">${pies('pies-pusty')}<p>${PUSTO[czesc]}</p></div>`}`;
}
