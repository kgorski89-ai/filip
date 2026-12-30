// Zapisywanie planu dnia: nowa pozycja, zmiana od dnia, koniec, poprawka pomyłki, sezon leku i odpowiedź „Bez zmian”.
import { ominDrugieDotkniecie, popraw, poprawionyTekst, zapisz, zmienZCofnieciem } from './akcje.js';
import { dane, dodaj, dzis, usun, wpis } from './dane.js';
import { Blad, dzienZ, notatkaZ, tekst } from './formularze.js';
import { dataKrotka, jestDniem } from './logika.js';
import { brakMiejsca, otworz, pokazDymek, zamknij } from './okno.js';
import { innePory, lekiSezonowe, obowiazuje, planBezZmian, sezonowa, zmianaPozycji, zmianaSezonu } from './plan.js';
import { oknoKonca, oknoNowejPozycji, oknoPoprawki, oknoZmiany } from './widoki/okna-planu.js';

/** Zapisuje kilka zmian planu naraz i zwraca ID ostatnich pozycji. „Cofnij” wycofuje wszystkie. */
function zapiszZmiany(zmiany) {
  const cofnij = [], id = zmiany.map(({ w, popraw: pola, dodaj: nowa }) => {
    if (pola) cofnij.push(zmienZCofnieciem('plan', w, pola));
    if (!nowa) return w.id;
    const { id: [noweId], gotowe } = dodaj('plan', nowa);
    gotowe.catch(brakMiejsca);
    cofnij.push(() => usun('plan', noweId));
    return noweId;
  });
  zamknij();
  return { id, cofnij: ['Cofnij', () => { cofnij.forEach(f => f()); pokazDymek('Cofnięto.'); }] };
}

// ───────── Okna ─────────

export const dodajPozycje = () => otworz(oknoNowejPozycji(dane(), dzis()));
const zPozycja = okno => id => { const w = wpis('plan', id); if (w) otworz(okno(w)); };
export const poprawPozycje = zPozycja(w => oknoPoprawki(dane(), w));
export const zakonczPozycje = zPozycja(w => oknoKonca(dane(), dzis(), w));
/** To, co pies dostaje, zmienia się od dnia. Zakończone pozycje można już tylko poprawić. */
export const otworzPozycje = zPozycja(w => (obowiazuje(w, dzis(), dzis()) && w.do !== dzis() ? oknoZmiany(dane(), dzis(), w)
  : oknoPoprawki(dane(), w)));

// ───────── Lek sezonowy i pytanie o plan ─────────

let ostatniSezon = 0;
/** „trwa” to stan, który było widać na przycisku. Gdy druga osoba była szybsza, dotknięcie nie robi czegoś odwrotnego. */
export function dotknijSezonu(nazwa, trwa) {
  const lek = lekiSezonowe(dane(), dzis()).find(l => l.nazwa === nazwa), teraz = Date.now();
  if (!lek || Boolean(lek.trwa.length) !== trwa || teraz - ostatniSezon < 1000) return;
  ostatniSezon = teraz;
  const { id, cofnij } = zapiszZmiany(zmianaSezonu(lek, dzis()));
  // Inny dzień da się wybrać od razu, gdy lek jest podawany raz dziennie. W innym razie trzeba dotknąć każdej pozycji.
  const zmien = id.length === 1 ? [['Zmień', () => poprawPozycje(id[0])]] : [];
  pokazDymek(`${nazwa}: ${trwa ? 'ostatni raz dziś' : 'od dziś'}`, ...zmien, cofnij);
}

export function potwierdzPlan() {
  zapisz('rejestr', [planBezZmian(dzis())], 'plan dnia bez zmian');
  ominDrugieDotkniecie(); // pytanie znika i w jego miejsce wjeżdżają kafelki
}

// ───────── Formularze ─────────

function nazwaZ(f) {
  const nazwa = tekst(f.get('nazwa'));
  if (!nazwa) throw new Blad('Wpisz nazwę.');
  return nazwa;
}
const zaWczesny = w => new Blad(`${w.nazwa}, ${w.pora || 'bez pory'}: w planie dopiero od ${dataKrotka(w.od)}. `
  + 'Wybierz ten dzień albo późniejszy.');
const wybrane = (f, w) => [w, ...(f.get('takze') ? innePory(dane(), w, dzis()) : [])];

/** Pierwszy dzień może być pusty tylko tam, gdzie i tak nie był znany, albo przy leku, który czeka na sezon. */
function dniPoprawki(f, w, rodzaj) {
  const dzien = pole => f.get(pole) || (w[pole] && !jestDniem(w[pole]) ? w[pole] : ''), od = dzien('od'), koniec = dzien('do');
  const sezon = sezonowa({ rodzaj });
  if (!od && !(sezon && !koniec) && (sezon || w.od)) throw new Blad('Wybierz pierwszy dzień.');
  if (od !== w.od && od > dzis() && jestDniem(od)) throw new Blad('Pierwszy dzień jest w przyszłości.');
  if (jestDniem(od) && jestDniem(koniec) && koniec < od) throw new Blad('Ostatni dzień jest wcześniej niż pierwszy.');
  return { od, do: koniec };
}

export const FORMULARZE_PLANU = {
  'pozycja-nowa'(f) {
    const nazwa = nazwaZ(f), rodzaj = f.get('rodzaj');
    if (!rodzaj) throw new Blad('Zaznacz rodzaj.');
    const nowa = { od: dzienZ(f), pora: tekst(f.get('pora')), rodzaj, nazwa, ilosc: tekst(f.get('ilosc')), uwagi: notatkaZ(f, 'uwagi') };
    pokazDymek(`Dodano do planu: ${nazwa}`, zapiszZmiany([{ dodaj: nowa }]).cofnij);
  },
  'pozycja-zmiana'(f, { id }) {
    const w = wpis('plan', id), od = dzienZ(f), pola = { nazwa: nazwaZ(f), ilosc: tekst(f.get('ilosc')), pora: tekst(f.get('pora')) };
    const nowe = Object.fromEntries(Object.entries(pola).filter(([p, v]) => v !== tekst(w[p])));
    if (!Object.keys(nowe).length) throw new Blad('Zmień ilość, nazwę albo porę.');
    const uwagi = notatkaZ(f, 'uwagi'), { pora, ...wspolne } = nowe;
    const zmiany = (Object.keys(wspolne).length ? wybrane(f, w) : [w]).map(x => {
      const zmiana = zmianaPozycji(x, { ...(x === w ? nowe : wspolne), uwagi }, od);
      if (!zmiana) throw zaWczesny(x);
      return zmiana;
    });
    pokazDymek(`Zmieniono od ${dataKrotka(od)}: ${pola.nazwa}`, zapiszZmiany(zmiany).cofnij);
  },
  'pozycja-koniec'(f, { id }) {
    const w = wpis('plan', id), ostatni = dzienZ(f), wszystkie = wybrane(f, w);
    const zly = wszystkie.find(x => jestDniem(x.od) && ostatni < x.od);
    if (zly) throw zaWczesny(zly);
    const { cofnij } = zapiszZmiany(wszystkie.map(x => ({ w: x, popraw: { do: ostatni } })));
    pokazDymek(`${w.nazwa}: ostatni raz ${dataKrotka(ostatni)}`, cofnij);
  },
  'pozycja-poprawka'(f, { id }) {
    const w = wpis('plan', id), rodzaj = f.get('rodzaj') ?? w.rodzaj ?? '';
    nazwaZ(f);
    popraw('plan', [w], { ...dniPoprawki(f, w, rodzaj), rodzaj, uwagi: notatkaZ(f, 'uwagi'),
      ...Object.fromEntries(['nazwa', 'ilosc', 'pora'].map(p => [p, poprawionyTekst(f, w, p)])) });
  },
};
