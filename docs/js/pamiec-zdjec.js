// Zdjęcia w telefonie. Mają osobną bazę, żeby duże pliki nie spowalniały wpisów.
//  czeka – zdjęcia dodane w tym telefonie. Oryginał zostaje tu, dopóki skrypt nie potwierdzi, że cały plik jest na Dysku.
//  male  – wersje do oglądania bez internetu, pod numerem oryginału na Dysku, także tych zdjęć, które dodała druga osoba.
import { linkiZdjec } from './zdjecia.js';

const NAZWA = 'filip-zdjecia', MAGAZYNY = ['czeka', 'male'];
let dbp;

/** W „mini” są adresy miniatur pod numerem zdjęcia. Duże wersje czytamy dopiero przy oglądaniu. */
export const Z = { czeka: [], mini: new Map() };

function db() {
  dbp ??= new Promise((ok, zle) => {
    const r = indexedDB.open(NAZWA, 1);
    r.onupgradeneeded = () => MAGAZYNY.forEach(m => r.result.createObjectStore(m));
    r.onsuccess = () => ok(r.result);
    r.onerror = () => zle(r.error);
  });
  return dbp;
}

async function tx(tryb, fn) {
  const t = (await db()).transaction(MAGAZYNY, tryb), zapytania = fn(...MAGAZYNY.map(m => t.objectStore(m)));
  return new Promise((ok, zle) => {
    t.oncomplete = () => ok(Array.isArray(zapytania) ? zapytania.map(z => z.result) : undefined);
    t.onerror = t.onabort = () => zle(t.error);
  });
}

const oglos = () => dispatchEvent(new Event('zdjecia'));
const pokaz = (id, mini) => { if (!Z.mini.has(id)) Z.mini.set(id, URL.createObjectURL(mini)); };

export async function wczytajZdjecia() {
  const [czeka, numery, male] = await tx('readonly', (c, m) => [c.getAll(), m.getAllKeys(), m.getAll()]);
  Z.czeka = czeka;
  czeka.forEach(z => pokaz(z.id, z.mini));
  numery.forEach((n, i) => pokaz(n, male[i].mini));
}

/** Najpierw baza, potem ekran: zdjęcie, którego telefon nie zapisał, nie może wyglądać na dodane. */
export async function schowaj(...zdjecia) {
  await tx('readwrite', c => { zdjecia.forEach(z => c.put(z, z.id)); });
  zdjecia.forEach(z => pokaz(z.id, z.mini));
  Z.czeka = [...Z.czeka.filter(x => !zdjecia.some(z => z.id === x.id)), ...zdjecia];
  oglos();
}

/** Zmienia zdjęcie, które czeka. Usuniętego w międzyczasie nie wskrzesza i oddaje wtedy null. */
export async function zmienZdjecie(id, zmiany) {
  const z = Z.czeka.find(x => x.id === id);
  if (!z) return null;
  Object.assign(z, zmiany);
  await tx('readwrite', c => { c.put(z, id); });
  oglos();
  return z;
}

export async function usunZdjecie(id) {
  await tx('readwrite', c => { c.delete(id); });
  Z.czeka = Z.czeka.filter(z => z.id !== id);
  oglos();
}

/** Oryginał jest już na Dysku, więc w telefonie zostaje tylko wersja do oglądania. */
export async function przenies({ id, numer, mala, mini }) {
  await tx('readwrite', (c, m) => { m.put({ mala, mini }, numer); c.delete(id); });
  Z.mini.set(numer, Z.mini.get(id)); // ten sam adres, żeby miniatura nie mignęła
  Z.czeka = Z.czeka.filter(z => z.id !== id);
  oglos();
}

export async function schowajMala(numer, mala, mini) {
  await tx('readwrite', (_, m) => { m.put({ mala, mini }, numer); });
  pokaz(numer, mini);
  oglos();
}

/** Wersja do oglądania albo null, gdy telefon jej jeszcze nie ma. */
export async function malaWersja(numer) {
  const czeka = Z.czeka.find(z => z.id === numer);
  return czeka?.mala ?? (await tx('readonly', (_, m) => [m.get(numer)]))[0]?.mala ?? null;
}

/**
 * Zdjęcia wpisu do pokazania: z linków w arkuszu, a po nich te, które dopiero idą na Dysk. „wrazliwe” jest wspólne dla całego wpisu,
 * więc zdjęcie dodane do takiego wpisu jest od razu rozmazane także na telefonie, który jeszcze nie zna jego znaku.
 */
export function zdjeciaWpisu(w) {
  const moje = Z.czeka.filter(z => z.wpis === w.id);
  const linki = linkiZdjec(w.zdjecie).map(l => [l, moje.find(z => l.numer && z.numer === l.numer)]);
  const nowe = moje.filter(z => !z.cofniete && !linki.some(([, x]) => x === z));
  const widoczne = linki.filter(([, z]) => !z?.cofniete), wrazliwe = widoczne.some(([l]) => l.wrazliwe)
    || moje.some(z => z.wrazliwe && !z.cofniete);
  return [...widoczne.map(([l, z]) => ({ id: z?.id ?? l.numer, link: l.adres })), ...nowe.map(z => ({ id: z.id, czeka: !z.wyslane }))]
    .map(z => ({ ...z, wrazliwe, mini: Z.mini.get(z.id) }));
}
