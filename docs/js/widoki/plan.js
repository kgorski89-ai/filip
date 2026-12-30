// Plan dnia: co pies dostaje danego dnia, leki sezonowe i historia. Jest częścią ekranu Karta.
import { html, ik, pies } from '../html.js';
import { PLAN } from '../config.js';
import { dataKrotka } from '../logika.js';
import { historiaPlanu, lekiSezonowe, okres, pierwszyDzien, planNaDzien, zmianaSezonu } from '../plan.js';

const pozycja = (w, dopiski) => html`<li><button data-a="pozycja" data-id="${w.id}"><span><b>${w.nazwa || 'bez nazwy'}</b>
  <small>${dopiski.filter(Boolean).join(' · ')}</small></span><em>${w.ilosc}</em>${ik('olowek')}</button></li>`;

const grupa = (g, dzien) => html`<h2 class="grupa">${g.pora || 'Bez podanej pory'}</h2><ul class="wpisy">${g.pozycje.map(w =>
  pozycja(w, [w.rodzaj, w.do === dzien && 'ostatni dzień', w.czeka && 'czeka na wysłanie']))}</ul>`;

function sezonowy(lek, dzis) {
  const { trwa, czeka, ostatnie } = lek, wzor = (trwa.length ? trwa : czeka.length ? czeka : ostatnie)[0];
  if (!wzor || !zmianaSezonu(lek, dzis).length) return '';
  const kiedy = trwa.length ? okres(trwa[0]) : ostatnie.length ? `ostatnio ${okres(ostatnie[0])}` : 'teraz nie dostaje';
  const opis = [wzor.ilosc, kiedy].filter(Boolean).join(' · ');
  return html`<li class="wiersz"><button class="opis" data-a="pozycja" data-id="${wzor.id}"><strong>${lek.nazwa}</strong>
    <small>${opis}</small></button><button class="zapisz" data-a="sezon" data-nazwa="${lek.nazwa}"
    data-trwa="${trwa.length ? 'tak' : ''}">${trwa.length ? 'Kończę' : 'Zaczynam'}</button></li>`;
}

const historia = lista => html`<details class="zwijane"><summary>Historia planu<b>${lista.length}</b>${ik('wdol')}</summary>
  <ul class="wpisy">${lista.map(w => pozycja(w, [okres(w), w.pora]))}</ul></details>`;

/** Bez zakładki „Plan dzienny” nie ma dokąd zapisywać, więc zamiast planu jest informacja, co zrobić. */
const brakZakladki = skrypt => html`<div class="pusto">${pies('pies-pusty')}<p>${!skrypt ? 'Plan pojawi się po połączeniu z arkuszem.'
  : Number(skrypt) < Number(PLAN.skrypt)
    ? 'Plan dnia wymaga nowszego skryptu w arkuszu. Kroki są w README, w części „Aktualizacja skryptu”.'
  : 'W arkuszu wybierz: Filip → 1. Przygotuj arkusz. Powstanie zakładka „Plan dzienny”.'}</p></div>`;

export const widokPlanu = (dane, skrypt) => (dane.plan ? html`<label class="pole">Plan na dzień<input type="date" name="dzien"
  data-filtr></label><div data-lista></div>` : brakZakladki(skrypt));

export function listaPlanu(dane, dzien, dzis) {
  if (!dane.plan) return '';
  const plan = planNaDzien(dane, dzien, dzis);
  if (dzien !== dzis) return html`<button class="guzik cichy szeroki" data-a="plan-dzis">Wróć do dzisiejszego</button>
    ${plan.length ? plan.map(g => grupa(g, dzien)) : html`<p class="cicho">Nie ma planu na ten dzień.${pierwszyDzien(dane)
      && ` Najstarszy zapis: ${dataKrotka(pierwszyDzien(dane))}.`}</p>`}`;
  const leki = lekiSezonowe(dane, dzis).map(l => sezonowy(l, dzis)).filter(Boolean), dawne = historiaPlanu(dane, dzis);
  return html`${leki.length > 0 && html`<h2 class="grupa">Leki sezonowe</h2><ul class="wiersze" data-czesc="sezonowe">${leki}</ul>`}
    ${plan.length ? plan.map(g => grupa(g, dzien)) : html`<div class="pusto">${pies('pies-pusty')}<p>Plan jest pusty. Dodaj karmę,
      suplementy i leki, które Filip dostaje codziennie.</p></div>`}
    <button class="guzik szeroki odstep" data-a="dodaj-pozycje">Dodaj do planu</button>${dawne.length > 0 && historia(dawne)}`;
}
