// Wykres jednej wartości w czasie: linia z punktami i pasem normy. Odstępy między punktami są takie jak między dniami badań.
import { html } from '../html.js';
import { dataKrotka, roznicaDni } from '../logika.js';
import { ZLE } from '../wyniki.js';

const SZER = 340, WYS = 168, LEWO = 50, PRAWO = 12, GORA = 18, DOL = 28;
const px = n => Math.round(n * 10) / 10;

/** punkty – od najstarszego: { data, liczba, tekst, ocena }. poziomy – linie z opisem: { liczba, tekst }. pas – czy to granice normy. */
export function wykres(punkty, poziomy, pas) {
  const liczby = [...punkty, ...poziomy].map(p => p.liczba), min = Math.min(...liczby), max = Math.max(...liczby);
  const zapas = (max - min || Math.abs(max) || 1) * 0.08, dni = roznicaDni(punkty[0].data, punkty.at(-1).data) || 1;
  const x = p => px(LEWO + 8 + (roznicaDni(punkty[0].data, p.data) / dni) * (SZER - LEWO - PRAWO - 16));
  const y = n => px(GORA + ((max + zapas - n) / (max - min + 2 * zapas)) * (WYS - GORA - DOL));
  const gora = Math.max(...poziomy.map(p => p.liczba)), dol = Math.min(...poziomy.map(p => p.liczba));
  // Górny opis stoi nad linią, a dolny pod nią, więc nie nachodzą na siebie nawet przy wąskiej normie.
  const poziom = p => html`<path class="siatka" d="M${LEWO} ${y(p.liczba)}H${SZER - PRAWO}"/><text x="${LEWO - 6}"
    y="${y(p.liczba) + (p.liczba === gora ? -1 : 11)}" text-anchor="end">${p.tekst}</text>`;
  const punkt = p => html`<circle class="${ZLE.includes(p.ocena) ? 'zle' : ''}" cx="${x(p)}" cy="${y(p.liczba)}"
    r="${punkty.length > 12 ? 3.5 : 4.5}"><title>${dataKrotka(p.data)}: ${p.tekst}</title></circle>`;
  const opis = `Przebieg od ${dataKrotka(punkty[0].data)} do ${dataKrotka(punkty.at(-1).data)}: z ${punkty[0].tekst} na ${
    punkty.at(-1).tekst}`;
  return html`<svg class="wykres" viewBox="0 0 ${SZER} ${WYS}" role="img" aria-label="${opis}">
    ${pas && poziomy.length > 1 && html`<rect class="norma" x="${LEWO}" y="${y(gora)}" width="${SZER - PRAWO - LEWO}"
      height="${px(y(dol) - y(gora))}"/>`}${poziomy.map(poziom)}
    <path class="linia" d="M${punkty.map(p => `${x(p)} ${y(p.liczba)}`).join('L')}"/>${punkty.map(punkt)}
    <text x="${LEWO}" y="${WYS - 6}">${dataKrotka(punkty[0].data)}</text>
    <text x="${SZER - PRAWO}" y="${WYS - 6}" text-anchor="end">${dataKrotka(punkty.at(-1).data)}</text></svg>`;
}

/** Bez normy opisujemy najwyższą i najniższą wartość. */
export function skrajne(punkty) {
  const s = [...punkty].sort((a, b) => a.liczba - b.liczba);
  return s[0].liczba === s.at(-1).liczba ? [s[0]] : [s.at(-1), s[0]];
}
