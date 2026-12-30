// Logika planu dnia: co pies dostaje danego dnia, co dostawał wcześniej, leki sezonowe i pytanie, czy plan jest aktualny.
// Nie zna ekranu, pamięci telefonu ani internetu. „Do” to ostatni dzień, w którym pies coś dostał.
import { PLAN, SEZONOWY } from './config.js';
import { dataKrotka, dodajDni, dodajMiesiace, jestDniem, wpisyRodzaju } from './logika.js';

const plan = dane => dane.plan ?? [];
const taSamaNazwa = (a, b) => (a.nazwa ?? '').trim().toLowerCase() === (b.nazwa ?? '').trim().toLowerCase();
export const sezonowa = w => (w.rodzaj ?? '').toLowerCase() === SEZONOWY;
const przedSezonem = w => sezonowa(w) && !w.od && !w.do;

/** Pozycja bez znanego początku liczy się dopiero od dziś, bo nie wiadomo, od kiedy pies ją dostaje. */
export function obowiazuje(w, dzien, dzis) {
  if (przedSezonem(w) || (w.do && !(jestDniem(w.do) && w.do >= dzien))) return false;
  return jestDniem(w.od) ? w.od <= dzien : dzien >= dzis;
}

// ───────── Plan na dzień ─────────

/** Najpierw godziny po kolei („12.00” i „12:00” znaczą to samo), potem pory opisane słowami. */
function miejscePory(pora) {
  const g = /^(\d{1,2})(?:[.:](\d\d))?$/.exec(pora);
  return g ? +g[1] * 60 + +(g[2] ?? 0) : 1440;
}
const miejsceRodzaju = w => (PLAN.rodzaje.indexOf(w.rodzaj) + 1) || PLAN.rodzaje.length + 1;
const porownajPory = (a, b) => miejscePory(a) - miejscePory(b) || a.localeCompare(b, 'pl');
const poKolei = (a, b) => porownajPory(a.pora ?? '', b.pora ?? '') || miejsceRodzaju(a) - miejsceRodzaju(b)
  || (a.nazwa ?? '').localeCompare(b.nazwa ?? '', 'pl');

export function planNaDzien(dane, dzien, dzis) {
  const pory = new Map();
  for (const w of plan(dane).filter(x => obowiazuje(x, dzien, dzis)).sort(poKolei)) {
    pory.set(w.pora ?? '', [...(pory.get(w.pora ?? '') ?? []), w]);
  }
  return [...pory].map(([pora, pozycje]) => ({ pora, pozycje }));
}

export const pory = dane => [...new Set(plan(dane).map(w => w.pora).filter(Boolean))].sort(porownajPory);
export const pierwszyDzien = dane => plan(dane).map(w => w.od).filter(jestDniem).sort()[0] ?? null;

/** Wszystko, czego nie ma w dzisiejszym planie, od najnowszego. */
export function historiaPlanu(dane, dzis) {
  const dzien = w => (jestDniem(w.do) ? w.do : jestDniem(w.od) ? w.od : '');
  return plan(dane).filter(w => !obowiazuje(w, dzis, dzis) && !przedSezonem(w)).reverse().sort((a, b) => dzien(b).localeCompare(dzien(a)));
}

export function okres(w) {
  if (!w.do) return w.od ? `od ${dataKrotka(w.od)}` : 'początek nieznany';
  return w.od === w.do ? dataKrotka(w.od) : `${dataKrotka(w.od) || '?'} – ${dataKrotka(w.do)}`;
}

// ───────── Zmiany ─────────

/** Ta sama nazwa o innych porach, na przykład karma podawana trzy razy dziennie. */
export const innePory = (dane, w, dzis) => plan(dane).filter(x => x.id !== w.id && taSamaNazwa(x, w) && x.do !== dzis
  && obowiazuje(x, dzis, dzis)).sort(poKolei);

/**
 * Zmiana od podanego dnia. Stary wiersz kończy się dzień wcześniej i powstaje nowy, więc historia zostaje.
 * Zmiana z dnia, w którym pozycja się zaczęła, tylko ją poprawia. Wcześniejszy dzień jest pomyłką, wtedy wynikiem jest null.
 */
export function zmianaPozycji(w, nowe, od) {
  if (jestDniem(w.od) && od < w.od) return null;
  const { uwagi, ...pola } = nowe;
  if (od === w.od) return { w, popraw: uwagi ? nowe : pola };
  const { pora = '', rodzaj = '', nazwa, ilosc = '' } = { ...w, ...pola };
  return { w, popraw: { do: dodajDni(od, -1) }, dodaj: { od, do: w.do ?? '', pora, rodzaj, nazwa, ilosc, uwagi: uwagi ?? '' } };
}

// ───────── Leki sezonowe ─────────

/** Każdy lek sezonowy raz, także wtedy, gdy pies dostaje go o kilku porach. */
export function lekiSezonowe(dane, dzis) {
  const grupy = [];
  for (const w of plan(dane).filter(sezonowa)) {
    const g = grupy.find(x => taSamaNazwa(x[0], w));
    if (g) g.push(w); else grupy.push([w]);
  }
  return grupy.map(wiersze => {
    const koniec = w => (jestDniem(w.do) ? w.do : ''), zakonczone = wiersze.filter(w => w.do);
    const ostatniDzien = zakonczone.map(koniec).sort().at(-1);
    // Po jednym wierszu na porę, żeby nowy sezon nie powtórzył kilku starych.
    const ostatnie = [...new Map(zakonczone.filter(w => koniec(w) === ostatniDzien).map(w => [w.pora ?? '', w])).values()];
    return { nazwa: wiersze[0].nazwa, trwa: wiersze.filter(w => obowiazuje(w, dzis, dzis) && w.do !== dzis),
      czeka: wiersze.filter(przedSezonem), ostatnie };
  });
}

/** Co zapisać po „Zaczynam” albo „Kończę”. Zakończony dziś sezon trwa dalej, zamiast zaczynać się drugi raz tego samego dnia. */
export function zmianaSezonu({ trwa, czeka, ostatnie }, dzis) {
  if (trwa.length) return trwa.map(w => ({ w, popraw: { do: dzis } }));
  if (czeka.length) return czeka.map(w => ({ w, popraw: { od: dzis } }));
  if (ostatnie[0]?.do === dzis) return ostatnie.map(w => ({ w, popraw: { do: '' } }));
  return ostatnie.map(({ pora = '', rodzaj, nazwa, ilosc = '' }) => ({ dodaj: { od: dzis, pora, rodzaj, nazwa, ilosc } }));
}

// ───────── Czy plan jest aktualny ─────────

/** Co 3 miesiące od ostatniej zmiany planu albo odpowiedzi „Bez zmian”. Leki sezonowe się nie liczą, bo nie mówią nic o reszcie planu. */
export function pytanieOPlan(dane, dzis) {
  const stale = plan(dane).filter(w => !sezonowa(w));
  if (!stale.some(w => obowiazuje(w, dzis, dzis))) return null;
  const dni = [...stale.flatMap(w => [w.od, w.do]), wpisyRodzaju(dane, PLAN.przeglad)[0]?.data];
  const ostatnio = dni.filter(d => jestDniem(d) && d <= dzis).sort().at(-1) ?? null;
  return !ostatnio || dodajMiesiace(ostatnio, PLAN.coIle) <= dzis ? { ostatnio } : null;
}
export const planBezZmian = data => ({ data, kategoria: 'Dieta', rodzaj: PLAN.przeglad, co: 'Plan dnia bez zmian' });
