// Okno wysuwane od dołu i dymek z „Cofnij”. Wspólne dla wszystkich ekranów.
import { html, wstaw } from './html.js';
import { oknoPytania } from './widoki/okna.js';

const okno = document.querySelector('#okno'), dymek = document.querySelector('#dymek');
let odpowiedz = null, zegar, przyciski = [];

export function otworz(tresc) {
  okno.textContent = '';
  wstaw(okno, html`${tresc}<!--${{ __html: String(Date.now()) }}-->`);
  if (!okno.open) okno.showModal();
  okno.scrollTop = 0;
}
export const zamknij = () => { if (okno.open) okno.close(); };

/** Pytanie „tak” albo „nie”. Zamknięcie okna to „nie”. */
export function zapytaj(...tresc) {
  return new Promise(ok => {
    odpowiedz = ok;
    otworz(oknoPytania(...tresc));
  });
}
export function odpowiedzNaPytanie(tak) {
  const ok = odpowiedz;
  odpowiedz = null;
  ok?.(tak);
}
// Zdarzenie „close” przychodzi z opóźnieniem. Gdy okno zdążyło otworzyć się z nową treścią, nie dotyczy już jej.
okno.addEventListener('close', () => { if (!okno.open) odpowiedzNaPytanie(false); });
okno.addEventListener('click', e => { if (e.target === okno || e.target.closest('[data-zamknij]')) zamknij(); });

export function bladOkna(tekst) {
  const b = okno.querySelector('[data-blad]');
  if (b) { b.textContent = tekst; b.scrollIntoView({ block: 'nearest' }); }
}

/** Dymek na dole. Każdy przycisk to [napis, funkcja]. Z przyciskami znika po 10 sekundach. */
export function pokazDymek(tekst, ...akcje) {
  clearTimeout(zegar);
  przyciski = akcje;
  wstaw(dymek, html`<span>${tekst}</span>${akcje.map(([napis], i) => html`<button data-nr="${i}">${napis}</button>`)}`);
  dymek.classList.add('widac');
  zegar = setTimeout(schowajDymek, akcje.length ? 10000 : 4000);
}
export function schowajDymek() { clearTimeout(zegar); dymek.classList.remove('widac'); przyciski = []; }
dymek.addEventListener('click', e => {
  const akcja = przyciski[e.target.closest('button')?.dataset.nr]?.[1];
  if (akcja) { schowajDymek(); akcja(); }
});
