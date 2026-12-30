// Wyniki badań: jedno badanie na raz, a po dotknięciu parametru cały przebieg z wykresem. Jest częścią ekranu Dziennik.
// Wyniki ankiety LOAD rysuje ankieta.js.
import { html, ik, pies } from '../html.js';
import { JAK_ZAKTUALIZOWAC, WYNIKI } from '../config.js';
import { dataKrotka, kg, liczbaZTekstu } from '../logika.js';
import { ZLE, parametr, przebieg, przebiegWagi, tabelaWynikow, wynikiBadania } from '../wyniki.js';
import { goraAnkiet, listaAnkiet } from './ankieta.js';
import { gora } from './okna.js';
import { skrajne, wykres } from './wykres.js';

const zle = w => ZLE.includes(w.ocena);
const zJednostka = p => [p.tekst, p.jednostka].filter(Boolean).join(' ');
const norma = ({ od, do: doIlu }) => (od && doIlu ? `norma ${od}–${doIlu}` : doIlu ? `norma do ${doIlu}` : od ? `norma od ${od}` : '');
/** Dłuższy opis, na przykład osadu w moczu, nie mieści się obok nazwy, więc stoi pod nią. */
const DLUGI = 22, dlugi = t => t.length > DLUGI;

// ───────── Ekran ─────────

const pusto = tresc => html`<div class="pusto">${pies('pies-pusty')}<p>${tresc}</p></div>`;
function brak(dane, rodzaj, skrypt) {
  const nazwa = WYNIKI.rodzaje.find(r => r.id === rodzaj).nazwa;
  if (rodzaj === 'waga') return przebiegWagi(dane).length ? ''
    : pusto('Nie ma jeszcze żadnego pomiaru. Zapisz wagę kafelkiem na ekranie Dziś.');
  if (!skrypt && !dane.wyniki) return pusto('Wyniki pojawią się po połączeniu z arkuszem. Potem działają też bez internetu.');
  if (!dane.wyniki) return pusto(Number(skrypt) < Number(WYNIKI.skrypt)
    ? `Wyniki wymagają nowszego skryptu w arkuszu. ${JAK_ZAKTUALIZOWAC}` : 'Pobieram wyniki z arkusza…');
  const t = tabelaWynikow(dane, rodzaj);
  if (!t) return pusto(`W arkuszu nie ma zakładki „${nazwa}” albo zmieniły się nazwy jej kolumn.`);
  return t.badania.length ? '' : pusto(`W zakładce „${nazwa}” nie ma jeszcze badania z datą.`);
}

const wyborBadania = badania => html`<label class="pole">Badanie<select name="badanie" data-filtr>${badania.map((b, i) => html`<option
  value="${i === badania.length - 1 ? '' : i}">${dataKrotka(b.data)}${i === badania.length - 1 && ' (ostatnie)'}</option>`)
  .reverse()}</select></label>`;

/** Górna część. Lista jest osobno (listaWynikow), tak jak w innych częściach Dziennika. */
export function widokWynikow(dane, rodzaj, skrypt) {
  const pigulka = ({ id, nazwa }) => html`<button class="pigulka" data-a="wyniki" data-id="${id}"
    aria-pressed="${String(id === rodzaj)}"><span>${nazwa}</span></button>`;
  const uwaga = rodzaj === 'load' ? goraAnkiet(dane, skrypt) : brak(dane, rodzaj, skrypt);
  return html`<div class="pigulki">${WYNIKI.rodzaje.map(pigulka)}</div>
    ${uwaga || (rodzaj !== 'waga' && wyborBadania(tabelaWynikow(dane, rodzaj).badania))}`;
}

const oBadaniu = (b, coToOpis) => html`${(b.opis || b.uwagi || b.dokument) && html`<div class="wiersze"><div class="wiersz">
  <div class="opis"><small>${coToOpis}</small><strong>${b.opis || 'nie podano'}</strong>${b.uwagi && html`<small>${b.uwagi}</small>`}</div>
  ${b.dokument && html`<a class="guzik cichy" href="${b.dokument}" target="_blank" rel="noopener">Dokument</a>`}</div></div>`}
  ${b.inneNormy && html`<p class="cicho">To badanie zrobiło inne laboratorium, które ma własne normy, więc wyniki nie są ocenione.</p>`}`;

function pozycja(p) {
  const dopiski = [norma(p), p.poprzednio && !dlugi(p.poprzednio) && `poprzednio ${p.poprzednio}`].filter(Boolean);
  return html`<li><button data-a="parametr" data-nazwa="${p.nazwa}"><span><b>${p.nazwa}</b>${dlugi(p.tekst) && p.tekst}
    ${dopiski.map(d => html`<small>${d}</small>`)}</span>${!dlugi(p.tekst) && html`<em class="${zle(p) ? 'zle' : ''}">${zJednostka(p)}
    ${zle(p) && p.ocena !== p.tekst && html`<small>${p.ocena}</small>`}</em>`}${ik('dalej')}</button></li>`;
}

function grupa({ nazwa, pozycje }) {
  const ile = pozycje.filter(zle).length;
  return html`<details class="zwijane"><summary>${nazwa || 'Pozostałe'}<b class="${ile ? 'zle' : ''}">${ile ? `poza normą: ${ile}`
    : pozycje.length}</b>${ik('wdol')}</summary><ul class="wpisy">${pozycje.map(pozycja)}</ul></details>`;
}

export function listaWynikow(dane, rodzaj, wybrane) {
  if (rodzaj === 'waga') return listaWagi(przebiegWagi(dane));
  if (rodzaj === 'load') return listaAnkiet(dane);
  const t = tabelaWynikow(dane, rodzaj);
  if (!t?.badania.length) return '';
  const nr = wybrane !== '' && t.badania[wybrane] ? Number(wybrane) : t.badania.length - 1, grupy = wynikiBadania(t, nr);
  const poza = grupy.flatMap(g => g.pozycje).filter(zle), jedna = grupy.length === 1;
  return html`${oBadaniu(t.badania[nr], rodzaj === 'krew' ? 'Laboratorium' : 'Nr badania')}
    ${!jedna && poza.length > 0 && html`<h2 class="grupa">Poza normą</h2><ul class="wpisy" data-czesc="poza">${poza.map(pozycja)}</ul>`}
    ${jedna ? html`<ul class="wpisy odstep">${grupy[0].pozycje.map(pozycja)}</ul>` : grupy.map(grupa)}
    ${t.uwagi.map(u => html`<p class="cicho">${u}</p>`)}`;
}

// ───────── Waga ─────────

const zmiana = n => (n === null ? '' : n === 0 ? 'bez zmian' : `${n > 0 ? '+' : '−'}${kg(Math.abs(n))}`);
const pomiar = w => html`<li><button data-a="wpis" data-zakladka="waga" data-id="${w.id}"><time>${dataKrotka(w.data)}</time>
  <span><b>${kg(w.kg)}</b><small>${[w.uwagi || w.skad, w.czeka && 'czeka na wysłanie'].filter(Boolean).join(' · ')}</small></span>
  <em>${zmiana(w.zmiana)}</em>${ik('olowek')}</button></li>`;

function listaWagi(pomiary) {
  const punkty = pomiary.map(w => ({ data: w.data, liczba: w.kg, tekst: kg(w.kg) })).reverse();
  return html`${punkty.length > 1 && html`<div class="ramka">${wykres(punkty, skrajne(punkty))}</div>`}
    ${pomiary.length > 0 && html`<ul class="wpisy odstep">${pomiary.map(pomiar)}</ul>`}`;
}

// ───────── Okno z przebiegiem ─────────

const wynikWOknie = (w, p) => html`<li class="${zle(w) ? 'zle' : ''}"><time>${dataKrotka(w.data)}</time><b>${w.tekst}</b>
  <small>${w.ocena === w.tekst ? '' : w.inneNormy && norma(p) ? 'inne normy' : w.ocena}</small></li>`;

export function oknoWyniku(dane, rodzaj, nazwa) {
  const t = tabelaWynikow(dane, rodzaj), p = parametr(t, nazwa), wyniki = przebieg(p, t), ostatni = wyniki.at(-1);
  const punkty = wyniki.filter(w => w.liczba !== null);
  const granice = [p.do, p.od].filter(Boolean).map(g => ({ liczba: liczbaZTekstu(g), tekst: g })).filter(g => g.liczba !== null);
  const opis = [dataKrotka(ostatni.data), ostatni.ocena !== ostatni.tekst && ostatni.ocena, norma(p)].filter(Boolean).join(' · ');
  return html`${gora(nazwa)}${!dlugi(ostatni.tekst) && html`<p class="ostatni"><strong
      class="${zle(ostatni) ? 'zle' : ''}">${zJednostka({ ...p, ...ostatni })}</strong><small>${opis}</small></p>`}
    ${punkty.length > 1 && wykres(punkty, granice.length ? granice : skrajne(punkty), granice.length > 1)}
    <ul class="przebieg">${[...wyniki].reverse().map(w => wynikWOknie(w, p))}</ul>
    ${norma(p) && wyniki.some(w => w.inneNormy)
      && html`<p class="podpowiedz">Inne normy: tego wyniku aplikacja nie ocenia, bo norma w arkuszu jest z innego laboratorium.</p>`}`;
}
