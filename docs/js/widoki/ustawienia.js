// Ustawienia: połączenie z arkuszem, alert próbny, kopia danych, raport i numer wersji.
import { html, ik } from '../html.js';
import { ALERT, JAK_ZAKTUALIZOWAC, WERSJA } from '../config.js';

const kiedyOdczyt = t => (t ? new Date(t).toLocaleString('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
  : 'jeszcze nie');

const polaczenie = ({ set, stan, czeka }) => html`<dl class="dane">
    <div><dt>Arkusz</dt><dd>${/^https:\/\/docs\.google\.com\//.test(set.arkuszUrl ?? '')
      ? html`<a href="${set.arkuszUrl}" target="_blank" rel="noopener">${set.arkusz}</a>` : set.arkusz}</dd></div>
    <div><dt>Osoba</dt><dd>${set.osoba}</dd></div>
    <div><dt>Ostatni odczyt</dt><dd>${kiedyOdczyt(set.kiedy)}</dd></div>
    <div><dt>Czeka na wysłanie</dt><dd>${czeka || 'nic'}</dd></div></dl>
  ${stan.blad && html`<p class="blad">${stan.blad}</p>`}
  <div class="akcje"><button class="guzik" data-a="synchronizuj" ${{ __html: stan.trwa ? 'disabled' : '' }}>${stan.trwa ? 'Odczytuję…'
    : 'Odczytaj teraz'}</button>
    <button class="guzik cichy" data-a="rozlacz">Odłącz telefon</button></div>`;

const brakPolaczenia = html`<p class="cicho">Otwórz na tym telefonie link z maila „Filip: połącz telefon”. Możesz też skopiować ten link i
  wkleić go tutaj.</p>
  <form data-form="polacz"><label class="pole">Link z maila<input name="link" autocomplete="off" inputmode="url" required></label>
  <p class="blad" data-blad></p><button class="guzik szeroki">Połącz</button></form>`;

/** Zgodę na powiadomienia można cofnąć w telefonie, wtedy alert nie przychodzi, choć skrypt nadal go wysyła. */
const stanAlertu = ({ alert, alertTu }, zgoda) => (!alert.adres ? 'wyłączony' : alert.adres !== alertTu ? 'włączony na innym urządzeniu'
  : zgoda === 'granted' ? 'włączony na tym telefonie' : 'telefon blokuje powiadomienia');
const przyjety = kod => kod >= 200 && kod < 300;

const alertProbny = ({ set, zgoda }) => {
  if (Number(set.skrypt) < Number(ALERT.skrypt)) return html`<p class="cicho">Alert wymaga nowszego skryptu w arkuszu. ${
    JAK_ZAKTUALIZOWAC}</p>`;
  if (!set.alert) return html`<p class="cicho">W arkuszu wybierz menu: Filip → 1. Przygotuj arkusz. Potem dotknij „Odczytaj teraz”.</p>`;
  const { godzina, ostatni } = set.alert, stan = stanAlertu(set, zgoda), tu = stan.endsWith('na tym telefonie');
  return html`<p class="cicho">Przychodzi codziennie o ${godzina}, także gdy aplikacja jest zamknięta. Może się spóźnić o kilka minut.</p>
    <dl class="dane"><div><dt>Stan</dt><dd data-stan-alertu>${stan}</dd></div>
    ${ostatni && html`<div><dt>Ostatnia wysyłka</dt><dd>${kiedyOdczyt(ostatni.kiedy)}${przyjety(ostatni.kod) ? ''
      : ` – nieudana (${ostatni.kod})`}</dd></div>`}</dl>
    <div class="akcje">${tu ? html`<button class="guzik cichy" data-a="wylacz-alert">Wyłącz alert</button>`
      : html`<button class="guzik" data-a="wlacz-alert">Włącz alert próbny</button>`}</div>`;
};

export const widokUstawien = s => html`<header class="gora"><a class="okragly" href="#/"
  aria-label="Wróć">${ik('wstecz')}</a><div><h1>Ustawienia</h1></div></header>
  <h2 class="grupa">Arkusz Google</h2>${s.set.url ? polaczenie(s) : brakPolaczenia}
  ${s.set.url && html`<h2 class="grupa">Alert próbny</h2>${alertProbny(s)}`}
  <h2 class="grupa">Kopia danych</h2>
  <p class="cicho">Wszystko jest w arkuszu i w telefonie. Plik z kopią przyda się, gdyby z arkusza zniknęły wpisy.</p>
  <div class="akcje"><button class="guzik cichy" data-a="kopia">Zapisz kopię</button>
    <label class="guzik cichy">Odtwórz z kopii<input type="file" accept=".json,application/json" data-plik hidden></label></div>
  <h2 class="grupa">Pomoc</h2>
  <div class="akcje"><button class="guzik cichy" data-a="raport">Skopiuj raport</button></div>
  <p class="cicho">Wersja aplikacji ${WERSJA}${s.set.skrypt && `, skrypt ${s.set.skrypt}`}</p>`;
