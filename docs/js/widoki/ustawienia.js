// Ustawienia: połączenie z arkuszem, kopia danych, raport i numer wersji.
import { html, ik } from '../html.js';
import { WERSJA } from '../config.js';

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

export const widokUstawien = s => html`<header class="gora"><a class="okragly" href="#/"
  aria-label="Wróć">${ik('wstecz')}</a><div><h1>Ustawienia</h1></div></header>
  <h2 class="grupa">Arkusz Google</h2>${s.set.url ? polaczenie(s) : brakPolaczenia}
  <h2 class="grupa">Kopia danych</h2>
  <p class="cicho">Wszystko jest w arkuszu i w telefonie. Plik z kopią przyda się, gdyby z arkusza zniknęły wpisy.</p>
  <div class="akcje"><button class="guzik cichy" data-a="kopia">Zapisz kopię</button>
    <label class="guzik cichy">Odtwórz z kopii<input type="file" accept=".json,application/json" data-plik hidden></label></div>
  <h2 class="grupa">Pomoc</h2>
  <div class="akcje"><button class="guzik cichy" data-a="raport">Skopiuj raport</button></div>
  <p class="cicho">Wersja aplikacji ${WERSJA}${s.set.skrypt && `, skrypt ${s.set.skrypt}`}</p>`;
