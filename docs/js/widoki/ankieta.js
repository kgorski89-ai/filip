// Ankieta LOAD: ekran z pytaniami, a w Wynikach suma, stopień, wykres i lista ankiet. Pytania przychodzą z arkusza.
import { html, ik, pies } from '../html.js';
import { JAK_ZAKTUALIZOWAC, LOAD } from '../config.js';
import { ankiety, punktyLoad, pytania, uwagiAnkiety, zPunktami } from '../ankieta.js';
import { dataKrotka, osobaWpisu } from '../logika.js';
import { dol, gora, pigulka } from './okna.js';
import { skrajne, wykres } from './wykres.js';

// ───────── Wyniki ankiet, część ekranu Dziennik ─────────

function czegoBrakuje(dane, skrypt) {
  if (!skrypt && !dane.ankieta) return 'Ankietę wypełnisz po połączeniu telefonu z arkuszem.';
  if (Number(skrypt) < Number(LOAD.skrypt)) return `Wypełnianie ankiety wymaga nowszego skryptu w arkuszu. ${JAK_ZAKTUALIZOWAC}`;
  if (!dane.ankieta) return `W arkuszu nie ma zakładki „${LOAD.rodzaj}”. Wybierz w nim menu: Filip → 1. Przygotuj arkusz.`;
  return `W zakładce „${LOAD.rodzaj}” ma być ${LOAD.pytan} pytań, każde z pięcioma odpowiedziami. README opisuje, jak je wkleić.`;
}

/** Górna część: przycisk albo wyjaśnienie, czego brakuje. Dawne wyniki widać zawsze, bo są w Rejestrze. */
export const goraAnkiet = (dane, skrypt) => (pytania(dane)
  ? html`<button class="guzik szeroki nad-lista" data-a="ankieta">Wypełnij ankietę</button>`
  : html`<p class="pasek-stanu">${czegoBrakuje(dane, skrypt)}</p>`);

export const opisStopnia = s => `stopień ${s.nazwa} (${s.od}–${s.do})`;
const ankieta = a => html`<li><button data-a="wpis" data-zakladka="rejestr" data-id="${a.id}"><time>${dataKrotka(a.data)}</time>
  <span><b>${a.punkty === null ? a.co : punktyLoad(a.punkty)}</b><small>${[osobaWpisu(a) ?? a.skad, a.czeka
    && 'czeka na wysłanie'].filter(Boolean).join(' · ')}</small></span><em>${a.stopien?.nazwa}</em>${ik('olowek')}</button></li>`;

export function listaAnkiet(dane) {
  const wszystkie = ankiety(dane), [ostatnia] = zPunktami(dane);
  const punkty = zPunktami(dane).map(a => ({ data: a.data, liczba: a.punkty, tekst: String(a.punkty) })).reverse();
  if (!wszystkie.length) return html`<div class="pusto">${pies('pies-pusty')}<p>Nie ma jeszcze żadnej ankiety.</p></div>`;
  return html`${ostatnia && html`<div class="ramka" data-czesc="load">
      <p class="ostatni"><strong>${ostatnia.punkty} z ${LOAD.maks} punktów</strong><small>${dataKrotka(ostatnia.data)} ·
        ${opisStopnia(ostatnia.stopien)}</small></p>
      ${punkty.length > 1 && wykres(punkty, skrajne(punkty))}
      <p class="podpis">Im więcej punktów, tym gorsza sprawność. Wynik nie zastępuje badania u lekarza.</p></div>
    <button class="guzik cichy szeroki nad-lista" data-a="zestawienie">Zestawienie dla lekarza</button>`}
    <ul class="wpisy odstep">${wszystkie.map(ankieta)}</ul>`;
}

// ───────── Ekran z pytaniami ─────────

const pytanie = (p, wybrana) => html`<fieldset class="pytanie-ankiety" data-pytanie="${p.nr}">
  <legend><small>Pytanie ${p.nr} z ${LOAD.pytan}</small>${p.tresc}</legend>
  <div class="pigulki">${p.odpowiedzi.map((o, i) => pigulka('radio', `p${p.nr}`, i, o, wybrana === i))}</div></fieldset>`;

/** wybrane – odpowiedzi zaznaczone przy wejściu na ekran. Punktów ani wyników poprzednich ankiet tu nie widać, tak każe druk. */
export function widokAnkiety(dane, wybrane) {
  const lista = pytania(dane), nowaCzesc = i => lista[i].czesc && lista[i].czesc !== lista[i - 1]?.czesc;
  return html`<header class="gora"><a class="okragly" href="#/dziennik" aria-label="Wróć">${ik('wstecz')}</a>
      <div><h1>${LOAD.rodzaj}</h1></div>${pies('na-gorze', 'biegnie')}</header>
    ${lista ? html`<form novalidate data-form="ankieta">${uwagiAnkiety(dane).map(u => html`<p class="cicho">${u}</p>`)}
      ${lista.map((p, i) => html`${nowaCzesc(i) && html`<h2 class="grupa">${p.czesc}</h2>`}${pytanie(p, wybrane[p.nr])}`)}${dol()}</form>
      <p class="cicho"><small>${LOAD.autorzy}</small></p>`
    : html`<p class="cicho">Nie ma jeszcze pytań. Wróć do Dziennika, tam jest opisane, czego brakuje.</p>`}`;
}

// ───────── Zestawienie dla lekarza ─────────

export const oknoZestawienia = (podglad, moznaWyslac) => html`${gora('Zestawienie dla lekarza')}
  <img class="strona" src="${podglad}" alt="Podgląd strony PDF z wynikiem ankiety">
  <div class="akcje pionowo">${moznaWyslac && html`<button type="button" class="guzik szeroki" data-a="wyslij-pdf">Wyślij PDF</button>`}
    <button type="button" class="guzik szeroki ${moznaWyslac && 'cichy'}" data-a="zapisz-pdf">Zapisz PDF w telefonie</button></div>`;
