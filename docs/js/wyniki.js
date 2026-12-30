// Wyniki badań: porządkuje surowe zakładki Krew, Mocz i Kał, porównuje z normami z arkusza i układa wartości w czasie.
// Nie zna ekranu, pamięci telefonu ani internetu. Krew ma badania w kolumnach, mocz i kał w wierszach, a wynik jest taki sam:
//  badania – od najstarszego: { data, opis, dokument, uwagi, inneNormy }
//  grupy   – { nazwa, parametry: [{ nazwa, jednostka, od, do, wyniki }] }, gdzie wyniki idą w kolejności badań
//  uwagi   – zdania dopisane pod tabelą
import { WYNIKI } from './config.js';
import { jestDniem, liczbaZTekstu, wpisyRodzaju } from './logika.js';

/** Komórka z linkiem przychodzi jako { t: napis, u: adres }, każda inna jako tekst. */
export const tekst = c => String((typeof c === 'object' ? c?.t : c) ?? '').trim();
const link = c => (/^https:\/\//.test(c?.u ?? '') ? c.u : null);
/** Odstęp w „1 650,0” nie może zrobić z liczby tekstu, bo wynik zostałby bez oceny. */
const liczba = t => liczbaZTekstu(t.replace(/\s/g, ''));
const poDacie = (a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0);
const tylkoPierwsza = (w, pierwsza) => tekst(w[pierwsza]) && w.every((c, j) => j === pierwsza || !tekst(c));

/** Krew: każda kolumna z datą w nagłówku to jedno badanie. Wiersz z samą nazwą zaczyna grupę albo jest uwagą pod tabelą. */
function zKolumn([naglowek, ...wiersze]) {
  const kol = Object.fromEntries(naglowek.map((c, j) => [tekst(c), j])), nazwaW = w => tekst(w[kol.Parametr]);
  const wiersz = nazwa => wiersze.find(w => nazwaW(w) === nazwa) ?? [];
  const lab = wiersz('Laboratorium'), dok = wiersz('Dokument'), grupy = [{ nazwa: '', parametry: [] }];
  const badania = naglowek.map((c, j) => ({ j, data: tekst(c) })).filter(b => jestDniem(b.data)).sort(poDacie).map(b => {
    const opis = tekst(lab[b.j]);
    return { ...b, opis, dokument: link(dok[b.j]), uwagi: '', inneNormy: Boolean(opis) && !opis.startsWith(WYNIKI.laboratorium) };
  });
  for (const w of wiersze) {
    if (!nazwaW(w) || w === lab || w === dok) continue;
    if (tylkoPierwsza(w, kol.Parametr)) { grupy.push({ nazwa: nazwaW(w), parametry: [] }); continue; }
    grupy.at(-1).parametry.push({ nazwa: nazwaW(w), jednostka: tekst(w[kol.Jednostka]), od: tekst(w[kol['Norma od']]),
      do: tekst(w[kol['Norma do']]), wyniki: badania.map(b => tekst(w[b.j])) });
  }
  return { badania, grupy: grupy.filter(g => g.parametry.length), uwagi: grupy.filter(g => g.nazwa && !g.parametry.length)
    .map(g => g.nazwa) };
}

/** Mocz i kał: każdy wiersz z datą to jedno badanie, a kolumny to parametry. */
const OPISOWE = ['Data', 'Nr badania', 'Uwagi', 'Dokument'];
function zWierszy([naglowek, ...wiersze]) {
  const nazwy = naglowek.map(tekst), kol = Object.fromEntries(nazwy.map((n, j) => [n, j]));
  const badania = wiersze.map(w => ({ w, data: tekst(w[kol.Data]), opis: tekst(w[kol['Nr badania']]), dokument: link(w[kol.Dokument]),
    uwagi: tekst(w[kol.Uwagi]), inneNormy: false })).filter(b => jestDniem(b.data)).sort(poDacie);
  const parametry = nazwy.filter(n => n && !OPISOWE.includes(n)).map(nazwa => ({ nazwa, jednostka: '', od: '', do: '',
    wyniki: badania.map(b => tekst(b.w[kol[nazwa]])) }));
  return { badania, grupy: [{ nazwa: '', parametry }], uwagi: wiersze.filter(w => tylkoPierwsza(w, kol.Data)
    && !jestDniem(tekst(w[kol.Data]))).map(w => tekst(w[kol.Data])) };
}

/** Uporządkowana zakładka albo null, gdy arkusz jej nie oddał. */
export function tabelaWynikow(dane, rodzaj) {
  const surowa = dane.wyniki?.[rodzaj];
  return surowa?.length ? (rodzaj === 'krew' ? zKolumn : zWierszy)(surowa) : null;
}

// ───────── Ocena ─────────

export const ZLE = ['poniżej normy', 'powyżej normy', 'dodatni'];
/** Ocena według norm z arkusza. Bez normy, bez liczby („<0,15”) i przy innym laboratorium oceny nie ma. */
export function ocena({ od, do: doIlu }, wynik, badanie) {
  if (/dodatni/i.test(wynik)) return 'dodatni';
  const n = liczba(wynik), min = liczba(od), max = liczba(doIlu);
  if (n === null || badanie.inneNormy || (min === null && max === null)) return '';
  return min !== null && n < min ? 'poniżej normy' : max !== null && n > max ? 'powyżej normy' : 'w normie';
}

const zapis = (p, tabela, i) => ({ data: tabela.badania[i].data, opis: tabela.badania[i].opis, inneNormy: tabela.badania[i].inneNormy,
  tekst: p.wyniki[i], liczba: liczba(p.wyniki[i]), ocena: ocena(p, p.wyniki[i], tabela.badania[i]) });

/** Wszystkie wyniki jednego parametru, od najstarszego. Badania bez tego parametru są pominięte. */
export const przebieg = (p, tabela) => p.wyniki.map((w, i) => (w ? zapis(p, tabela, i) : null)).filter(Boolean);
export const parametr = (tabela, nazwa) => tabela.grupy.flatMap(g => g.parametry).find(p => p.nazwa === nazwa) ?? null;

/** Jedno badanie: tylko to, co wtedy zbadano. „poprzednio” to wcześniejszy wynik tego samego parametru. */
export function wynikiBadania(tabela, i) {
  return tabela.grupy.map(g => ({ nazwa: g.nazwa, pozycje: g.parametry.filter(p => p.wyniki[i]).map(p => ({ ...p,
    ...zapis(p, tabela, i), poprzednio: p.wyniki.slice(0, i).findLast(Boolean) ?? '' })) })).filter(g => g.pozycje.length);
}

/** Pomiary wagi od najnowszego, każdy ze zmianą od poprzedniego. */
export function przebiegWagi(dane) {
  const w = wpisyRodzaju(dane, 'Waga').filter(x => typeof x.kg === 'number');
  return w.map((x, i) => ({ ...x, zmiana: w[i + 1] ? Math.round((x.kg - w[i + 1].kg) * 100) / 100 : null }));
}
