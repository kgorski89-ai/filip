// Karta psa: zdrowie, plan dnia, alerty i kontakty. Działa też bez internetu. Plan rysuje plan.js, a alerty alerty.js.
import { html, ik, pies } from '../html.js';
import { widokAlertow } from './alerty.js';
import { widokPlanu } from './plan.js';

/** Zakładka „Karta Filipa” to wiersze: sam nagłówek części albo „nazwa, treść, dopisek”. */
function czesci(karta) {
  const wynik = [];
  for (const [nazwa, tresc = '', dopisek = ''] of karta) {
    if (!tresc && !dopisek) wynik.push({ nazwa, wiersze: [] });
    else wynik.at(-1)?.wiersze.push({ nazwa, tresc, dopisek });
  }
  // Terminy są na ekranie głównym i liczą się tam na bieżąco.
  return wynik.filter(c => c.wiersze.length && c.nazwa !== 'Terminy');
}

const PIERWSZA = 'Ważne przy każdej wizycie';
const czescKarty = c => html`<section class="${c.nazwa === PIERWSZA ? 'wazne' : ''}"><h2 class="grupa">${c.nazwa}</h2><dl class="dane">
  ${c.wiersze.map(w => html`<div><dt>${w.nazwa}</dt><dd>${w.tresc}${w.dopisek
    && html`<small>${w.dopisek}</small>`}</dd></div>`)}</dl></section>`;

function widokKarty(karta) {
  const c = czesci(karta), wazne = c.filter(x => x.nazwa === PIERWSZA);
  return [...wazne, ...c.filter(x => x.nazwa !== PIERWSZA)].map(czescKarty);
}

const numery = t => String(t).split(',').map(n => n.trim()).filter(Boolean);
const adresy = t => String(t).split(',').map(n => n.trim()).filter(n => n.includes('@'));
const kontakt = k => html`<li class="kontakt"><strong>${k.nazwa}</strong>${k.zakres && html`<p>${k.zakres}</p>`}
  ${k.osoby && html`<small>${k.osoby}</small>`}${k.adres && html`<small>${k.adres}</small>`}
  <div class="akcje">${numery(k.telefon).map(n => html`<a class="guzik" href="tel:${n.replace(/\s/g, '')}">${ik('telefon')}${n}</a>`)}
    ${adresy(k.mail).map(m => html`<a class="guzik cichy" href="mailto:${m}">${m}</a>`)}</div></li>`;

const brakKarty = html`<div class="pusto"><p>Karta pojawi się po połączeniu z arkuszem. Potem działa też bez internetu.</p></div>`;
const CZESCI = {
  karta: ({ dane }) => (dane.karta.length ? widokKarty(dane.karta) : brakKarty),
  plan: ({ dane, set }) => widokPlanu(dane, set.skrypt),
  alerty: widokAlertow,
  kontakty: ({ dane }) => (dane.kontakty.length ? html`<ul class="kontakty">${dane.kontakty.map(kontakt)}</ul>` : brakKarty),
};

/** „s” to { dane, set, zgoda, dzis }. */
export function widokPsa(czesc, s) {
  const zakladka = (id, nazwa) => html`<button data-a="czesc" data-id="${id}" aria-pressed="${String(id === czesc)}">${nazwa}</button>`;
  return html`<header class="gora"><div><h1>Karta Filipa</h1></div>${pies('na-gorze', 'cieszy')}</header>
    <div class="przelacz">${zakladka('karta', 'Zdrowie')}${zakladka('plan', 'Plan dnia')}${zakladka('alerty', 'Alerty')}
      ${zakladka('kontakty', 'Kontakty')}</div>
    ${CZESCI[czesc](s)}`;
}
