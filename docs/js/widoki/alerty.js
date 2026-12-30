// Alerty o karmieniu i spacerach: kto dostaje, lista por i okna do zmiany. Część ekranu Karta.
import { html, ik, pies } from '../html.js';
import { ALERTY, JAK_ZAKTUALIZOWAC } from '../config.js';
import { listaMinut, minuty, nieobecnosci, nikogoNieMa, obecni, odbiorcy, osobyZeSkryptu, pory, rozlozGodzine,
  stanTelefonu } from '../alerty.js';
import { dataKrotka, jestDniem } from '../logika.js';
import { dol, gora, pigulka } from './okna.js';

const wielka = t => t.charAt(0).toUpperCase() + t.slice(1);
const czeka = w => w.czeka && 'czeka na wysłanie';
const opis = (...czesci) => czesci.filter(Boolean).join(' · ');
export const NIKOGO_NIE_MA = 'Nieobecność zaznaczyły wszystkie osoby, więc alerty przychodzą jak zwykle.';

// ───────── Kto dostaje ─────────

function wierszOsoby(o, { dane, set, dzis }) {
  const nie = nieobecnosci(dane, o.imie, dzis)[0], zaInnych = obecni(dane, osobyZeSkryptu(set), dzis).length < set.alert.osoby.length;
  const stan = nie ? `nieobecność ${jestDniem(nie.do) ? `do ${dataKrotka(nie.do)}` : 'bez daty końca'}`
    : zaInnych ? 'dostaje wszystkie alerty' : 'dostaje swoje alerty';
  const tresc = html`<strong>${o.imie}</strong><small class="${o.wlaczone ? '' : 'zle'}">${
    o.wlaczone ? opis(stan, nie && czeka(nie)) : opis(nie && stan, 'alerty nie są włączone na telefonie')}</small>`;
  const ja = o.imie === set.osoba;
  return html`<li class="wiersz" data-osoba="${o.imie}">${ja && nie ? html`<button class="opis" data-a="nieobecnosc">${tresc}</button>`
    : html`<div class="opis">${tresc}</div>`}
    ${ja && html`<button class="zapisz" data-a="${nie ? 'jestem' : 'nieobecnosc'}">${nie ? 'Jestem' : 'Nie ma mnie'}</button>`}</li>`;
}

// ───────── Lista por ─────────

function wierszPory(w, { dane, set, dzis }) {
  const kto = odbiorcy(dane, w, osobyZeSkryptu(set), dzis), zle = minuty(w.godzina) === null ? 'popraw godzinę'
    : !w.osoba ? 'wybierz osobę' : '';
  const teraz = w.osoba && !kto.includes(w.osoba) && `teraz dostaje ${kto.join(' i ')}`;
  return html`<li><button data-a="pora" data-id="${w.id}"><time>${w.godzina || '?'}</time><span><b>${wielka(w.co)}</b>
    <small class="${zle && 'zle'}">${zle || opis(w.osoba, teraz, czeka(w))}</small></span>${ik('olowek')}</button></li>`;
}

const brak = skrypt => html`<div class="pusto">${pies('pies-pusty')}<p>${!skrypt ? 'Alerty pojawią się po połączeniu z arkuszem.'
  : Number(skrypt) < Number(ALERTY.skrypt) ? `Alerty wymagają nowszego skryptu w arkuszu. ${JAK_ZAKTUALIZOWAC}`
  : 'W arkuszu wybierz: Filip → 1. Przygotuj arkusz. Powstanie zakładka „Alerty”.'}</p></div>`;

/** „s” to { dane, set, zgoda, dzis }. */
export function widokAlertow(s) {
  const { dane, set, dzis } = s, lista = pory(dane);
  if (!dane.alerty || !set.alert?.osoby) return brak(set.skrypt);
  return html`${stanTelefonu(set, s.zgoda) !== 'tu' && html`<a class="pasek-stanu uwaga" href="#/ustawienia">Na tym telefonie alerty nie
      są włączone. Dotknij, żeby przejść do Ustawień.</a>`}
    ${nikogoNieMa(dane, osobyZeSkryptu(set), dzis) && html`<p class="pasek-stanu uwaga" data-czesc="nikogo">${NIKOGO_NIE_MA}</p>`}
    <h2 class="grupa">Kto dostaje alerty</h2><ul class="wiersze" data-czesc="osoby">${set.alert.osoby.map(o => wierszOsoby(o, s))}</ul>
    <h2 class="grupa">Codziennie</h2>${lista.length ? html`<ul class="wpisy pory" data-czesc="pory">${
      lista.map(w => wierszPory(w, s))}</ul>` : html`<p class="cicho">Lista jest pusta. Dodaj godziny karmienia i spacerów.</p>`}
    <button class="guzik szeroki odstep" data-a="dodaj-pore">Dodaj porę</button>
    <p class="cicho">Alert przychodzi także przy zamkniętej aplikacji. Może się spóźnić o kilka minut.</p>`;
}

// ───────── Okna ─────────

const wybor = (nazwa, napis, lista, wybrany) => html`<div class="pole" role="radiogroup" aria-label="${napis}">${napis}<div class="pigulki">
  ${[...new Set([...lista, wybrany].filter(Boolean))].map(x => pigulka('radio', nazwa, x, wielka(x), x === wybrany))}</div></div>`;

const lista = (nazwa, napis, wartosci, wybrana) => html`<label class="pole">${napis}<select name="${nazwa}">${wartosci.map(x =>
  html`<option value="${x}" ${x === wybrana && 'selected'}>${x || '–'}</option>`)}</select></label>`;
/** Dwie listy zamiast type="time", bo zegar Androida potrafi uciąć przycisk „Ustaw” (ustalenie 110). */
function poleGodziny(godzina) {
  const { g, m } = rozlozGodzine(godzina), godziny = Array.from({ length: 24 }, (_, i) => String(i));
  return html`<div class="dwa">${lista('godzina', 'Godzina', g ? godziny : ['', ...godziny], g)}
    ${lista('minuty', 'Minuty', listaMinut(m), m)}</div>`;
}

export const oknoPory = (osoby, w = {}) => html`<form novalidate data-form="pora" data-id="${w.id}">
  ${gora(w.id ? 'Zmień porę' : 'Nowa pora')}
  ${poleGodziny(w.godzina)}
  ${wybor('co', 'Co', ALERTY.czynnosci, w.co)}${wybor('osoba', 'Kto dostaje alert', osoby, w.osoba)}
  <p class="podpowiedz">Tak samo każdego dnia, także w weekend.</p>${dol()}
  ${w.id && html`<button type="button" class="tekstowy grozny" data-a="usun" data-zakladka="alerty" data-id="${w.id}">Usuń porę</button>`}
  </form>`;

/** „inni” to osoby, które są na miejscu, a „w” to trwająca nieobecność, gdy zmienia się tylko jej koniec. */
export const oknoNieobecnosci = (dzis, inni, w) => html`<form novalidate data-form="nieobecnosc">${gora('Nieobecność')}
  <p>${inni.length ? `Od teraz wszystkie alerty dostaje ${inni.join(' i ')}.`
    : 'Nikogo innego teraz nie ma, więc alerty będą przychodzić jak zwykle.'}</p>
  <label class="pole">Ostatni dzień nieobecności<input type="date" name="do" min="${dzis}" value="${jestDniem(w?.do) ? w.do : ''}"></label>
  <p class="podpowiedz">Następnego dnia alerty wrócą same. Bez daty wrócą, gdy dotkniesz „Jestem”.</p>${dol()}</form>`;
