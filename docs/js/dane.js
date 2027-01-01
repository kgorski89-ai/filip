// Dane w IndexedDB telefonu. Każda zmiana trafia najpierw tutaj, a do arkusza idzie w tle.
//  serwer    – ostatni pełny odczyt arkusza; plan, alerty, leki, wyniki i ankieta są puste (null), dopóki skrypt ich nie oddaje
//  kolejka   – zmiany z telefonu, które czekają na wysłanie; zostają po zamknięciu aplikacji
//  konflikty – zmiany, których skrypt nie przyjął, bo ktoś zmienił tę samą komórkę w arkuszu
//  ustawienia – adres skryptu, klucz dostępu i imię osoby
// Ekran pokazuje dane z arkusza z nałożoną kolejką, więc wysyłka niczego na nim nie zmienia.
import { naloz } from './logika.js';

const NAZWA = 'filip-dane';
const PUSTE = { rejestr: [], waga: [], terminy: [], karta: [], kontakty: [], plan: null, alerty: null, leki: null,
  wyniki: null, ankieta: null };
let dbp, pamiec = null, ostatniNr = 0;

function db() {
  dbp ??= new Promise((ok, zle) => {
    const r = indexedDB.open(NAZWA, 1);
    r.onupgradeneeded = () => ['stan', 'kolejka'].forEach(m => r.result.createObjectStore(m));
    r.onsuccess = () => ok(r.result);
    r.onerror = () => zle(r.error);
  });
  return dbp;
}

async function tx(tryb, fn) {
  const t = (await db()).transaction(['stan', 'kolejka'], tryb);
  const zapytania = fn(t.objectStore('stan'), t.objectStore('kolejka'));
  return new Promise((ok, zle) => {
    t.oncomplete = () => ok(Array.isArray(zapytania) ? zapytania.map(z => z.result) : undefined);
    t.onerror = t.onabort = () => zle(t.error);
  });
}

export const S = { serwer: PUSTE, kolejka: [], konflikty: [], set: {} };

export async function wczytaj() {
  const [serwer, konflikty, set, kolejka] = await tx('readonly',
    (s, k) => [s.get('serwer'), s.get('konflikty'), s.get('ustawienia'), k.getAll()]);
  Object.assign(S, { serwer: serwer ?? PUSTE, konflikty: konflikty ?? [], set: set ?? {}, kolejka });
  pamiec = null;
}

const dzienWarszawa = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' });
export const dzis = () => globalThis.__dzis ?? dzienWarszawa.format(new Date());

/** Dane do pokazania: arkusz razem z tym, co czeka na wysłanie. */
export const dane = () => (pamiec ??= naloz(S.serwer, S.kolejka));
export const wpis = (zakladka, id) => dane()[zakladka]?.find(w => w.id === id) ?? null;
export const noweId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function odswiez() {
  pamiec = null;
  dispatchEvent(new Event('zmiana-danych'));
}

// ───────── Zmiany z telefonu ─────────

/** nr – kolejność zmian. prob – ile razy próbowano wysłać. wer – rośnie, gdy zmiana urosła w trakcie wysyłania. */
function nowaZmiana(z) {
  ostatniNr = Math.max(Date.now() * 1000, ostatniNr + 1, (S.kolejka.at(-1)?.nr ?? 0) + 1);
  return { nr: ostatniNr, prob: 0, wer: 0, osoba: S.set.osoba ?? 'ja', ...z };
}

function utrwalKolejke(zapisane, usuniete = []) {
  const gotowe = tx('readwrite', (_, k) => { usuniete.forEach(z => k.delete(z.nr)); zapisane.forEach(z => k.put(z, z.nr)); });
  odswiez();
  return gotowe;
}

export function dodaj(zakladka, ...wpisy) {
  const nowe = wpisy.map(pola => nowaZmiana({ op: 'dodaj', zakladka, id: noweId(), pola }));
  // Kilka wpisów powstaje w tej samej chwili, więc numery nadajemy po kolei.
  nowe.forEach((z, i) => { z.nr += i; ostatniNr = z.nr; });
  S.kolejka.push(...nowe);
  return { id: nowe.map(z => z.id), gotowe: utrwalKolejke(nowe) };
}

const niewyslane = (id, op) => S.kolejka.find(z => z.id === id && z.op === op && !z.prob);

export function zmien(zakladka, id, zmiany) {
  const stary = wpis(zakladka, id), swiezy = niewyslane(id, 'dodaj'), zapis = [];
  for (const [pole, jest] of Object.entries(zmiany)) {
    const bylo = stary?.[pole] ?? '';
    if (!stary || bylo === jest) continue;
    const czeka = S.kolejka.find(z => z.op === 'zmien' && z.id === id && z.pole === pole);
    if (swiezy) { swiezy.pola = { ...swiezy.pola, [pole]: jest }; zapis.push(swiezy); continue; }
    if (czeka) { Object.assign(czeka, { bylo: [...czeka.bylo, czeka.jest], jest, wer: czeka.wer + 1 }); zapis.push(czeka); continue; }
    const z = nowaZmiana({ op: 'zmien', zakladka, id, pole, bylo: [bylo], jest });
    S.kolejka.push(z); zapis.push(z);
  }
  return utrwalKolejke(zapis);
}

/** Usuwa wpis i zwraca funkcję, która go przywraca. */
export function usun(zakladka, id) {
  const w = wpis(zakladka, id);
  if (!w) return () => {};
  const { czeka, id: _, ...pola } = w;
  if (niewyslane(id, 'dodaj')) {
    const zbedne = S.kolejka.filter(z => z.id === id);
    S.kolejka = S.kolejka.filter(z => z.id !== id);
    utrwalKolejke([], zbedne);
  } else {
    const z = nowaZmiana({ op: 'usun', zakladka, id });
    S.kolejka.push(z);
    utrwalKolejke([z]);
  }
  return () => przywroc(zakladka, { id, ...pola });
}

export function przywroc(zakladka, ...wpisy) {
  const nowe = [], zbedne = [];
  for (const { id, czeka, ...pola } of wpisy) {
    const usuniecie = niewyslane(id, 'usun');
    if (usuniecie) { zbedne.push(usuniecie); S.kolejka = S.kolejka.filter(z => z !== usuniecie); continue; }
    const z = nowaZmiana({ op: 'przywroc', zakladka, id, pola });
    S.kolejka.push(z); nowe.push(z);
  }
  return utrwalKolejke(nowe, zbedne);
}

// ───────── Odpowiedzi z arkusza ─────────

/** Paczka do wysłania. Od tej chwili zmiany mogły już dotrzeć do arkusza, nawet jeśli odpowiedź zginie. */
export async function paczka(ile) {
  const p = S.kolejka.slice(0, ile);
  p.forEach(z => { z.prob++; });
  await tx('readwrite', (_, k) => { p.forEach(z => k.put(z, z.nr)); });
  return p.map(z => ({ ...z }));
}

/** Nowy odczyt arkusza i wyniki wysłanej paczki. Zwraca, czy na ekranie coś się zmieniło. */
export async function przyjmij(serwer, wyniki, wyslane) {
  const przed = JSON.stringify([dane(), S.konflikty]), zdjete = [];
  for (const w of wyniki) {
    const z = wyslane.find(x => x.nr === w.nr), teraz = S.kolejka.find(x => x.nr === w.nr);
    if (!z || !teraz) continue;
    if (w.stan !== 'ok') {
      const opis = wpis(z.zakladka, z.id) ?? S.serwer[z.zakladka]?.find(x => x.id === z.id);
      S.konflikty.push({ nr: z.nr, stan: w.stan, blad: w.blad, zakladka: z.zakladka, id: z.id, pole: z.pole, moje: teraz.jest,
        wArkuszu: w.wArkuszu, opis: opis?.co ?? opis?.nazwa ?? '', data: opis?.data ?? '' });
    } else if (teraz.wer !== z.wer) continue; // zmieniło się w trakcie wysyłania, pójdzie jeszcze raz
    zdjete.push(teraz);
  }
  S.kolejka = S.kolejka.filter(z => !zdjete.includes(z));
  S.serwer = { ...PUSTE, ...serwer };
  pamiec = null;
  await tx('readwrite', (s, k) => {
    s.put(S.serwer, 'serwer'); s.put(S.konflikty, 'konflikty'); zdjete.forEach(z => k.delete(z.nr));
  });
  return JSON.stringify([dane(), S.konflikty]) !== przed;
}

/** Rozstrzyga konflikt: „moje” wpisuje wartość z telefonu, w innym razie zostaje ta z arkusza. */
export async function rozstrzygnij(nr, moje) {
  const k = S.konflikty.find(x => x.nr === nr);
  if (!k) return;
  S.konflikty = S.konflikty.filter(x => x !== k);
  await tx('readwrite', s => { s.put(S.konflikty, 'konflikty'); });
  if (moje) await zmien(k.zakladka, k.id, { [k.pole]: k.moje }); else odswiez();
}

export function zapiszUstawienia(zmiany) {
  Object.assign(S.set, zmiany);
  return tx('readwrite', s => { s.put(S.set, 'ustawienia'); });
}
