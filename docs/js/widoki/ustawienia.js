// Ustawienia: połączenie z arkuszem, alerty na tym telefonie, kopia danych, raport i numer wersji.
import { html, ik, pies } from '../html.js';
import { stanTelefonu } from '../alerty.js';
import { ALERTY, JAK_ZAKTUALIZOWAC, WERSJA } from '../config.js';

const kiedyOdczyt = t => (t ? new Date(t).toLocaleString('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
  : 'jeszcze nie');

const polaczenie = ({ set, stan, czeka, zdjecia }) => html`<dl class="dane">
    <div><dt>Arkusz</dt><dd>${/^https:\/\/docs\.google\.com\//.test(set.arkuszUrl ?? '')
      ? html`<a href="${set.arkuszUrl}" target="_blank" rel="noopener">${set.arkusz}</a>` : set.arkusz}</dd></div>
    <div><dt>Osoba</dt><dd>${set.osoba}</dd></div>
    <div><dt>Ostatni odczyt</dt><dd>${kiedyOdczyt(set.kiedy)}</dd></div>
    <div><dt>Czeka na wysłanie</dt><dd>${czeka || 'nic'}</dd></div>
    ${zdjecia.czeka > 0 && html`<div><dt>Zdjęcia do wysłania</dt><dd>${zdjecia.czeka}</dd></div>`}</dl>
  ${(stan.blad || (zdjecia.czeka > 0 && zdjecia.blad)) && html`<p class="blad">${stan.blad || zdjecia.blad}</p>`}
  <div class="akcje"><button class="guzik" data-a="synchronizuj" ${{ __html: stan.trwa ? 'disabled' : '' }}>${stan.trwa ? 'Odczytuję…'
    : 'Odczytaj teraz'}</button>
    <button class="guzik cichy" data-a="rozlacz">Odłącz telefon</button></div>`;

const brakPolaczenia = html`<p class="cicho">Otwórz na tym telefonie link z maila „Filip: połącz telefon”. Możesz też skopiować ten link i
  wkleić go tutaj.</p>
  <form data-form="polacz"><label class="pole">Link z maila<input name="link" autocomplete="off" inputmode="url" required></label>
  <p class="blad" data-blad></p><button class="guzik szeroki">Połącz</button></form>`;

const STANY = { wylaczone: 'wyłączone', 'gdzie-indziej': 'włączone na innym urządzeniu', tu: 'włączone na tym telefonie',
  blokada: 'telefon blokuje powiadomienia' };
const przyjety = kod => kod >= 200 && kod < 300;

const alerty = ({ set, zgoda }) => {
  if (Number(set.skrypt) < Number(ALERTY.skrypt)) return html`<p class="cicho">Alerty wymagają nowszego skryptu w arkuszu. ${
    JAK_ZAKTUALIZOWAC}</p>`;
  if (!set.alert) return html`<p class="cicho">W arkuszu wybierz menu: Filip → 1. Przygotuj arkusz. Potem dotknij „Odczytaj teraz”.</p>`;
  const { ostatni } = set.alert, stan = stanTelefonu(set, zgoda);
  return html`<p class="cicho">Przypominają o karmieniu i spacerach, także przy zamkniętej aplikacji.</p>
    <dl class="dane"><div><dt>Stan</dt><dd data-stan-alertu>${STANY[stan]}</dd></div>
    ${ostatni && html`<div><dt>Ostatnia wysyłka</dt><dd>${kiedyOdczyt(ostatni.kiedy)}${przyjety(ostatni.kod) ? ''
      : ` – nieudana (${ostatni.kod})`}</dd></div>`}</dl>
    <div class="akcje">${stan === 'tu' ? html`<button class="guzik cichy" data-a="probny-alert">Wyślij próbny alert</button>
      <button class="guzik cichy" data-a="wylacz-alert">Wyłącz alerty</button>`
      : html`<button class="guzik" data-a="wlacz-alert">Włącz alerty</button>`}
      <button class="guzik cichy" data-a="alerty">Godziny i osoby</button></div>`;
};

export const widokUstawien = s => html`<header class="gora"><a class="okragly" href="#/"
  aria-label="Wróć">${ik('wstecz')}</a><div><h1>Ustawienia</h1></div>${pies('na-gorze')}</header>
  <h2 class="grupa">Arkusz Google</h2>${s.set.url ? polaczenie(s) : brakPolaczenia}
  ${s.set.url && html`<h2 class="grupa">Alerty</h2>${alerty(s)}`}
  <h2 class="grupa">Kopia danych</h2>
  <p class="cicho">Wszystko jest w arkuszu i w telefonie. Plik z kopią przyda się, gdyby z arkusza zniknęły wpisy.</p>
  <div class="akcje"><button class="guzik cichy" data-a="kopia">Zapisz kopię</button>
    <label class="guzik cichy">Odtwórz z kopii<input type="file" accept=".json,application/json" data-plik hidden></label></div>
  <h2 class="grupa">Pomoc</h2>
  <div class="akcje"><button class="guzik cichy" data-a="raport">Skopiuj raport</button></div>
  <p class="cicho">Wersja aplikacji ${WERSJA}${s.set.skrypt && `, skrypt ${s.set.skrypt}`}</p>`;
