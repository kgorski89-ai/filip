// Okna wysuwane od dołu. Zwracają samą treść, zapisem zajmuje się akcje.js.
import { html, ik } from '../html.js';
import { CARTROPHEN, LOAD, OBJAWY, OSTRZEZENIA, SZCZEPIENIA } from '../config.js';
import { czesciObjawu, dataKrotka, dodajDni, jestDniem, numerDawki, osobaWpisu, preparaty } from '../logika.js';
import { polaZdjec } from './zdjecia.js';

export const gora = (tytul, id = 'tytul-okna') => html`<div class="okno-gora"><h2 id="${id}">${tytul}</h2>
  <button type="button" class="okragly" data-zamknij aria-label="Zamknij">${ik('krzyzyk')}</button></div>`;
export const dol = (tekst = 'Zapisz') => html`<p class="blad" data-blad role="alert"></p><button class="guzik szeroki">${tekst}</button>`;
const zaznacz = tak => ({ __html: tak ? 'checked' : '' });
export const pigulka = (typ, nazwa, wartosc, opis, tak) => html`<label class="pigulka"><input type="${typ}" name="${nazwa}"
  value="${wartosc}" ${zaznacz(tak)}><span>${opis}</span></label>`;

export const wyborDnia = (dzis, data) => (data === dzis ? 'dzis' : data === dodajDni(dzis, -1) ? 'wczoraj' : 'inny');
/** Dziś, wczoraj albo dzień z kalendarza. */
export function polaDnia(dzis, data = dzis, napis = 'Kiedy') {
  const wybor = wyborDnia(dzis, data);
  return html`<div class="pole" role="radiogroup" aria-label="${napis}">${napis}<div
    class="pigulki">${pigulka('radio', 'kiedy', 'dzis', 'Dziś', wybor === 'dzis')}
      ${pigulka('radio', 'kiedy', 'wczoraj', 'Wczoraj', wybor === 'wczoraj')}${pigulka('radio', 'kiedy', 'inny', 'Inny dzień',
        wybor === 'inny')}</div></div>
    <label class="pole" data-inny ${{ __html: wybor === 'inny' ? ''
      : 'hidden' }}>Dzień<input type="date" name="data" max="${dzis}" value="${jestDniem(data) ? data : ''}"></label>`;
}
export const przelacznik = (nazwa, tak, opis, dopisek) => html`<label class="przelacznik"><span>${opis}${dopisek
  && html`<small>${dopisek}</small>`}</span><input type="checkbox" name="${nazwa}" ${zaznacz(tak)}></label>`;
const przyblizona = tak => przelacznik('sprawdz', tak, 'Data przybliżona', 'W arkuszu trafi do sprawdzenia');
export const pole = (nazwa, opis, wartosc = '') => html`<label class="pole">${opis}<input name="${nazwa}" autocomplete="off"
  value="${wartosc}"></label>`;
export const podpowiedzi = (nazwa, lista) => lista.length > 0 && html`<div class="pigulki podpowiedzi">${lista.map(p => html`<button
  type="button" class="pigulka" data-wstaw="${p}" data-pole="${nazwa}"><span>${p}</span></button>`)}</div>`;
export const notatka = (nazwa, tresc = '', opis = 'Notatka') => html`<label class="pole">${opis}<textarea name="${nazwa}"
  rows="2">${tresc}</textarea></label>`;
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
  return html`<form novalidate data-form="objaw" data-nazwa="${nazwa}">${gora(nazwa)}${szczegolyObjawu({ nazwa })}
    ${polaZdjec()}${trescWrazliwa([])}${notatka('szczegoly')}${polaDnia(dzis)}${przyblizona()}${dol()}</form>`;
}
export const ostrzezenieObjawu = wybrane => wybrane.map(s => OSTRZEZENIA[s]).filter(Boolean).join(' ');

/** Szczegóły albo opis, takie same przy dodawaniu i poprawianiu. Szczegół spoza listy, dopisany w arkuszu, też da się odznaczyć. */
export function szczegolyObjawu({ nazwa, szczegoly: wybrane = [], opis = '' }) {
  const { szczegoly } = OBJAWY.find(o => o.nazwa === nazwa), uwaga = ostrzezenieObjawu(wybrane);
  if (!szczegoly.length) return pole('opis', 'Co się dzieje', opis);
  return html`<div class="pole" role="group" aria-label="Szczegóły">Szczegóły<div class="pigulki">${[...new Set([...szczegoly, ...wybrane])]
    .map(s => pigulka('checkbox', 'szczegol', s, s, wybrane.includes(s)))}</div></div>
    <p class="ostrzezenie" data-ostrzezenie role="alert" ${{ __html: uwaga ? '' : 'hidden' }}>${uwaga}</p>`;
}
/** Po zmianie objawu na liście rysuje się od nowa tylko [data-objaw]. */
const polaObjawu = objaw => html`<label class="pole">Objaw<select name="objaw">${OBJAWY.map(o => html`<option
  ${{ __html: o.nazwa === objaw.nazwa ? 'selected' : '' }}>${o.nazwa}</option>`)}</select></label>
  <div data-objaw>${szczegolyObjawu(objaw)}</div>`;

/** Jeden przełącznik na wszystkie zdjęcia wpisu. Widać go dopiero wtedy, gdy jest jakieś zdjęcie. */
const trescWrazliwa = zdjecia => html`<div data-wrazliwe ${{ __html: zdjecia.length ? '' : 'hidden' }}>${przelacznik('wrazliwe',
  zdjecia.some(z => z.wrazliwe), 'Treść wrażliwa', 'Rozmazuje zdjęcia w Dzienniku')}</div>`;

/** Dzień szczepienia jest zawsze pusty: ma pochodzić z książeczki, a nie z domysłu. */
export const oknoSzczepienia = (dzis, wybrane) => html`<form novalidate data-form="szczepienie">${gora('Szczepienie')}
  <div class="pole">Które<div class="pigulki">${SZCZEPIENIA.map(s => pigulka('checkbox', 'rodzaj', s, s.replace('Szczepienie: ', ''),
    s === wybrane))}</div></div>
  <label class="pole">Dokładny dzień<input type="date" name="data" max="${dzis}"></label>
  <label class="pole">Nazwa szczepionki<input name="nazwa" autocomplete="off"></label>
  <label class="pole">Numer serii<input name="seria" autocomplete="off" autocapitalize="characters"></label>${dol()}</form>`;

function polaTresci(dane, w) {
  if (w.kategoria === 'Objaw') return polaObjawu(czesciObjawu(w.co));
  const nr = w.rodzaj === CARTROPHEN && numerDawki(w.co);
  if (nr) return html`<div class="dwa"><label class="pole">Seria<input name="seria" inputmode="numeric" value="${nr.seria}"></label>
    <label class="pole">Dawka<input name="dawka" inputmode="numeric" value="${nr.dawka}"></label></div>`;
  const inne = w.rodzaj && w.rodzaj !== LOAD.rodzaj ? preparaty(dane, w.rodzaj).filter(p => p !== w.co) : [];
  return html`${pole('co', 'Co', w.co)}${podpowiedzi('co', inne)}`;
}

/** Czego dotyczy wpis. Bez powtórzeń, bo kategoria i rodzaj mają często tę samą nazwę. */
const opisWpisu = w => [...new Set([w.kategoria, w.rodzaj, osobaWpisu(w) ? `dodał(a) ${osobaWpisu(w)}` : w.skad].filter(Boolean))]
  .join(' · ');

/** Poprawianie wpisu. Przy szczepieniu dzień musi być dokładny, więc nie ma „Dziś” ani daty przybliżonej. */
export function oknoWpisu(dane, dzis, zakladka, w, zdjecia) {
  const waga = zakladka === 'waga', szczepienie = SZCZEPIENIA.includes(w.rodzaj);
  return html`<form novalidate data-form="wpis" data-zakladka="${zakladka}" data-id="${w.id}">${gora('Zmień wpis')}
    <p class="cicho">${opisWpisu(w)}</p>
    ${szczepienie ? html`<label class="pole">Dokładny dzień<input type="date" name="data" max="${dzis}" value="${w.data}"></label>`
      : polaDnia(dzis, w.data)}
    ${waga ? polaWagi(w.kg) : polaTresci(dane, w)}${w.kategoria === 'Objaw' && [polaZdjec(w, zdjecia), trescWrazliwa(zdjecia)]}
    ${!waga && w.kategoria !== 'Objaw' && pole('placowka', 'Placówka, osoba', w.placowka)}
    ${notatka(waga ? 'uwagi' : 'szczegoly', waga ? w.uwagi : w.szczegoly)}
    ${!waga && !szczepienie && (osobaWpisu(w) ? przyblizona(w.sprawdz) : przelacznik('sprawdz', w.sprawdz, 'Do sprawdzenia'))}${dol()}
    <button type="button" class="tekstowy grozny" data-a="usun" data-zakladka="${zakladka}" data-id="${w.id}">Usuń wpis</button></form>`;
}

/** Kilka wpisów z jednej wizyty: zmienia się tylko dzień. */
export const oknoDnia = (dzis, wpisy) => html`<form novalidate data-form="dzien"
  data-id="${wpisy.map(w => w.id).join(' ')}">${gora('Zmień dzień')}
  <p class="cicho">${wpisy.map(w => w.co).join(', ')}</p>${polaDnia(dzis, wpisy[0].data)}${przyblizona(wpisy[0].sprawdz)}${dol()}</form>`;

/** Duże zdjęcie, na przykład do pokazania lekarzowi. „link” prowadzi do oryginału na Dysku. */
export const oknoZdjecia = ({ w, adres, link, czeka }) => html`${gora(w ? w.co : 'Wybrane zdjęcie', 'tytul-podgladu')}
  ${w && html`<p class="podpis">${dataKrotka(w.data)}</p>`}
  ${adres ? html`<img class="zdjecie" src="${adres}" alt="${w ? `Zdjęcie: ${w.co}` : 'Wybrane zdjęcie'}">`
    : html`<p>Tego zdjęcia nie ma jeszcze w telefonie. Pobierze się samo, gdy będzie internet.</p>`}
  ${link && html`<div class="akcje"><a class="guzik cichy szeroki" href="${link}" target="_blank"
    rel="noopener">Oryginał na Dysku</a></div>`}
  ${czeka && html`<p class="podpis">Oryginał czeka na wysłanie na Dysk. Wyśle się sam, gdy aplikacja jest otwarta.</p>`}`;

export const oknoPytania = (tytul, tresc, tak, nie = 'Nie zapisuj') => html`<form novalidate
  data-form="pytanie">${gora(tytul)}<p>${tresc}</p>
  <div class="akcje pionowo"><button class="guzik szeroki">${tak}</button>
    <button type="button" class="guzik cichy szeroki" data-zamknij>${nie}</button></div></form>`;

const POLA = { data: 'dzień', co: 'co', szczegoly: 'notatka', sprawdz: 'do sprawdzenia', kg: 'waga', uwagi: 'notatka',
  placowka: 'placówka', zdjecie: 'zdjęcie', nazwa: 'nazwa', ilosc: 'ilość',
  od: 'pierwszy dzień', do: 'ostatni dzień', godzina: 'godzina', osoba: 'osoba', rodzaj: 'rodzaj', poCo: 'po co', dawka: 'dawka',
  kiedy: 'kiedy dostawał', status: 'status', ostrzezenia: 'ostrzeżenia', wDomu: 'w domu', waznosc: 'ważne do', sztuk: 'ile sztuk' };
export function oknoKonfliktu(k) {
  const pokaz = v => (v === '' || v == null ? 'puste' : ['data', 'od', 'do', 'waznosc'].includes(k.pole) ? dataKrotka(v) : String(v)),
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
