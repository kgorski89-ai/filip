// Okna wysuwane od dołu. Zwracają samą treść, zapisem zajmuje się akcje.js.
import { html, ik } from '../html.js';
import { CARTROPHEN, OBJAWY, OSTRZEZENIA, SZCZEPIENIA } from '../config.js';
import { dataKrotka, dodajDni, jestDniem, numerDawki, preparaty } from '../logika.js';

const gora = tytul => html`<div class="okno-gora"><h2 id="tytul-okna">${tytul}</h2>
  <button type="button" class="okragly" data-zamknij aria-label="Zamknij">${ik('krzyzyk')}</button></div>`;
const dol = (tekst = 'Zapisz') => html`<p class="blad" data-blad role="alert"></p><button class="guzik szeroki">${tekst}</button>`;
const zaznacz = tak => ({ __html: tak ? 'checked' : '' });
const pigulka = (typ, nazwa, wartosc, opis, tak) => html`<label class="pigulka"><input type="${typ}" name="${nazwa}"
  value="${wartosc}" ${zaznacz(tak)}><span>${opis}</span></label>`;

/** Dziś, wczoraj albo dzień z kalendarza. */
function polaDnia(dzis, data = dzis) {
  const wczoraj = dodajDni(dzis, -1), wybor = data === dzis ? 'dzis' : data === wczoraj ? 'wczoraj' : 'inny';
  return html`<div class="pole" role="radiogroup" aria-label="Kiedy">Kiedy<div
    class="pigulki">${pigulka('radio', 'kiedy', 'dzis', 'Dziś', wybor === 'dzis')}
      ${pigulka('radio', 'kiedy', 'wczoraj', 'Wczoraj', wybor === 'wczoraj')}${pigulka('radio', 'kiedy', 'inny', 'Inny dzień',
        wybor === 'inny')}</div></div>
    <label class="pole" data-inny ${{ __html: wybor === 'inny' ? ''
      : 'hidden' }}>Dzień<input type="date" name="data" max="${dzis}" value="${jestDniem(data) ? data : ''}"></label>`;
}
const przyblizona = tak => html`<label class="przelacznik"><span>Data przybliżona<small>W arkuszu trafi do sprawdzenia</small></span>
  <input type="checkbox" name="sprawdz" ${zaznacz(tak)}></label>`;
const notatka = (nazwa, tresc = '') => html`<label class="pole">Notatka<textarea name="${nazwa}" rows="2">${tresc}</textarea></label>`;
const polaWagi = kg => html`<div class="pole">Waga (kg)<div class="licz"><button type="button" data-krok="-1" aria-label="Mniej">−</button>
  <input name="kg" inputmode="decimal" autocomplete="off" aria-label="Waga w kilogramach"
    value="${kg == null ? '' : String(kg).replace('.', ',')}">
  <button type="button" data-krok="1" aria-label="Więcej">+</button></div></div>`;

export const oknoGroomera = dzis => html`<form novalidate data-form="groomer">${gora('Groomer')}
  <div class="pole">Co było zrobione<div class="pigulki">${pigulka('checkbox', 'co', 'Groomer', 'Kąpiel', true)}
    ${pigulka('checkbox', 'co', 'Pazury', 'Pazury')}${pigulka('checkbox', 'co', 'Gruczoły', 'Gruczoły')}</div></div>
  ${polaDnia(dzis)}${przyblizona()}${dol()}</form>`;

export const oknoWagi = (dzis, ostatnia) => html`<form novalidate data-form="waga">${gora('Waga')}${polaWagi(ostatnia?.kg)}
  ${ostatnia && html`<p class="podpowiedz">Ostatnio ${dataKrotka(ostatnia.data)}</p>`}${polaDnia(dzis)}${dol()}</form>`;

export function oknoObjawu(dzis, nazwa) {
  if (!nazwa) return html`${gora('Jaki objaw?')}<div
    class="wybor-objawu">${OBJAWY.map(o => html`<button type="button" data-a="rodzaj-objawu"
    data-id="${o.nazwa}">${o.nazwa}</button>`)}</div>`;
  const { szczegoly } = OBJAWY.find(o => o.nazwa === nazwa);
  return html`<form novalidate data-form="objaw" data-nazwa="${nazwa}">${gora(nazwa)}
    ${szczegoly.length ? html`<div class="pole">Szczegóły<div
      class="pigulki">${szczegoly.map(s => pigulka('checkbox', 'szczegol', s, s))}</div></div>`
    : html`<label class="pole">Co się dzieje<input name="opis" autocomplete="off"></label>`}
    <p class="ostrzezenie" data-ostrzezenie role="alert" hidden></p>
    ${notatka('szczegoly')}${polaDnia(dzis)}${przyblizona()}${dol()}</form>`;
}
export const ostrzezenieObjawu = wybrane => wybrane.map(s => OSTRZEZENIA[s]).filter(Boolean).join(' ');

/** Dzień szczepienia jest zawsze pusty: ma pochodzić z książeczki, a nie z domysłu. */
export const oknoSzczepienia = (dzis, wybrane) => html`<form novalidate data-form="szczepienie">${gora('Szczepienie')}
  <div class="pole">Które<div class="pigulki">${SZCZEPIENIA.map(s => pigulka('checkbox', 'rodzaj', s, s.replace('Szczepienie: ', ''),
    s === wybrane))}</div></div>
  <label class="pole">Dokładny dzień<input type="date" name="data" max="${dzis}"></label>
  <label class="pole">Nazwa szczepionki<input name="nazwa" autocomplete="off"></label>
  <label class="pole">Numer serii<input name="seria" autocomplete="off" autocapitalize="characters"></label>${dol()}</form>`;

function polaTresci(dane, w) {
  const nr = w.rodzaj === CARTROPHEN && numerDawki(w.co);
  if (nr) return html`<div class="dwa"><label class="pole">Seria<input name="seria" inputmode="numeric" value="${nr.seria}"></label>
    <label class="pole">Dawka<input name="dawka" inputmode="numeric" value="${nr.dawka}"></label></div>`;
  const inne = w.rodzaj ? preparaty(dane, w.rodzaj).filter(p => p !== w.co) : [];
  return html`<label class="pole">Co<input name="co" autocomplete="off" value="${w.co}"></label>
    ${inne.length > 0 && html`<div class="pigulki podpowiedzi">${inne.map(p => html`<button type="button" class="pigulka"
      data-wstaw="${p}"><span>${p}</span></button>`)}</div>`}`;
}

/** Poprawianie wpisu. Przy szczepieniu dzień musi być dokładny, więc nie ma „Dziś” ani daty przybliżonej. */
export function oknoWpisu(dane, dzis, zakladka, w) {
  const waga = zakladka === 'waga', szczepienie = SZCZEPIENIA.includes(w.rodzaj);
  return html`<form novalidate data-form="wpis" data-zakladka="${zakladka}" data-id="${w.id}">${gora('Zmień wpis')}
    ${szczepienie ? html`<label class="pole">Dokładny dzień<input type="date" name="data" max="${dzis}" value="${w.data}"></label>`
      : polaDnia(dzis, w.data)}
    ${waga ? polaWagi(w.kg) : polaTresci(dane, w)}
    ${notatka(waga ? 'uwagi' : 'szczegoly', waga ? w.uwagi : w.szczegoly)}
    ${!waga && !szczepienie && przyblizona(w.sprawdz)}${dol()}
    <button type="button" class="tekstowy grozny" data-a="usun" data-zakladka="${zakladka}" data-id="${w.id}">Usuń wpis</button></form>`;
}

/** Kilka wpisów z jednej wizyty: zmienia się tylko dzień. */
export const oknoDnia = (dzis, wpisy) => html`<form novalidate data-form="dzien"
  data-id="${wpisy.map(w => w.id).join(' ')}">${gora('Zmień dzień')}
  <p class="cicho">${wpisy.map(w => w.co).join(', ')}</p>${polaDnia(dzis, wpisy[0].data)}${przyblizona(wpisy[0].sprawdz)}${dol()}</form>`;

export const oknoPytania = (tytul, tresc, tak, nie = 'Nie zapisuj') => html`<form novalidate
  data-form="pytanie">${gora(tytul)}<p>${tresc}</p>
  <div class="akcje pionowo"><button class="guzik szeroki">${tak}</button>
    <button type="button" class="guzik cichy szeroki" data-zamknij>${nie}</button></div></form>`;

const POLA = { data: 'dzień', co: 'co', szczegoly: 'notatka', sprawdz: 'data przybliżona', kg: 'waga', uwagi: 'notatka' };
export function oknoKonfliktu(k) {
  const pokaz = v => (v === '' || v == null ? 'puste' : k.pole === 'data' ? dataKrotka(v) : String(v)),
    naglowek = `${k.opis} ${k.data && dataKrotka(k.data)}`;
  if (k.stan !== 'konflikt') return html`${gora('Nie udało się zapisać zmiany')}<p>${naglowek}</p>
    <p>${k.stan === 'brak' ? 'Tego wpisu nie ma już w arkuszu.' : k.blad}</p>
    <button type="button" class="guzik szeroki" data-a="rozstrzygnij" data-nr="${k.nr}">Rozumiem</button>`;
  return html`${gora('Która wartość jest dobra?')}<p>${naglowek}, ${POLA[k.pole] ?? k.pole}:</p>
    <div class="akcje pionowo"><button type="button" class="guzik cichy szeroki" data-a="rozstrzygnij" data-nr="${k.nr}" data-moje="1">
      <span>Z telefonu: <b>${pokaz(k.moje)}</b></span></button>
    <button type="button" class="guzik cichy szeroki" data-a="rozstrzygnij" data-nr="${k.nr}">
      <span>Z arkusza: <b>${pokaz(k.wArkuszu)}</b></span></button></div>`;
}
