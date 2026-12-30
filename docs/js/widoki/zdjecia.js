// Zdjęcia: miniatury przy wpisie i wybór zdjęć w oknie objawu. Duże zdjęcie jest w okna.js.
import { html, ik } from '../html.js';
import { dataKrotka } from '../logika.js';

const obraz = z => (z.mini ? html`<img src="${z.mini}" alt="" loading="lazy" decoding="async">` : ik('zdjecie'));

/** Zdjęcia zapisane przy wpisie. Bez miniatury (jeszcze się nie pobrała) jest ikona. „zaslon” rozmazuje treść wrażliwą. */
export const miniatury = (w, zdjecia, zaslon) => zdjecia.length > 0 && html`<div class="miniatury">${zdjecia.map((z, i) => html`<button
  type="button" ${{ __html: zaslon && z.wrazliwe ? 'class="rozmyte"' : '' }} data-a="zdjecie" data-id="${z.id}" data-wpis="${w.id}"
  aria-label="Zdjęcie ${i + 1}${zaslon && z.wrazliwe && ' (treść wrażliwa)'}: ${w.co}">${obraz(z)}</button>`)}</div>`;

/** Część okna objawu. Wybrane zdjęcia rysują się w [data-zdjecia], więc reszta formularza zostaje nietknięta. */
export const polaZdjec = (w, zdjecia = []) => html`<div class="pole" role="group" aria-label="Zdjęcia">Zdjęcia${w && miniatury(w, zdjecia)}
  <div data-zdjecia></div>
  <div class="akcje"><button type="button" class="guzik cichy" data-a="wybierz-zdjecia" data-id="aparat">Zrób zdjęcie</button>
    <button type="button" class="guzik cichy" data-a="wybierz-zdjecia" data-id="galeria">Wybierz z galerii</button></div></div>`;

function dopisekDnia({ zDniem, reczny, zdjecia }) {
  if (!zDniem || reczny || !zdjecia.length) return '';
  const z = zdjecia.find(x => x.dzien);
  return z ? `Dzień wpisu jest ze zdjęcia: ${dataKrotka(z.dzien)}.` : 'To zdjęcie nie ma daty. Wybierz niżej dzień.';
}

export const noweZdjecia = s => html`${s.zdjecia.length > 0 && html`<div class="miniatury">${s.zdjecia.map((z, i) => html`<div><button
    type="button" data-a="zdjecie" data-id="${z.id}" aria-label="Pokaż wybrane zdjęcie ${i + 1}">${obraz({ mini: z.adres })}</button><button
    type="button" class="odrzuc" data-a="odrzuc-zdjecie" data-id="${z.id}"
    aria-label="Nie dodawaj zdjęcia ${i + 1}">${ik('krzyzyk')}</button></div>`)}</div>`}
  <p class="podpis" role="status">${s.czyta ? 'Czytam zdjęcie…' : dopisekDnia(s)}</p>`;
