// Próba do etapu 6: co telefon wie o wybranym zdjęciu i czy oryginał dociera na Dysk. Wyniki widać w Ustawieniach i w raporcie.
import { ZDJECIA } from './config.js';
import { dzis } from './dane.js';
import { naDysk } from './polaczenie.js';
import { otworz, pokazDymek } from './okno.js';
import { dzienZdjecia, zmniejsz } from './zdjecia.js';
import { oknoZdjecia } from './widoki/proba-zdjec.js';

/** „trwa” to napis na czas pracy. Zdjęcia są tylko w pamięci i znikają po zamknięciu aplikacji. */
export const proba = { zdjecia: [], trwa: '', blad: '' };
const oglos = trwa => { proba.trwa = trwa; dispatchEvent(new Event('stan-polaczenia')); };

/**
 * Plik czytamy od razu w całości, bo telefon potrafi później odmówić dostępu do zdjęcia z galerii. Bez podglądu (na przykład w formacie
 * HEIC) data i wysyłka nadal mają sens.
 */
async function zbadaj(sposob, plik) {
  const z = { sposob, nazwa: plik.name, typ: plik.type, rozmiar: plik.size, zapisany: plik.lastModified }, start = performance.now();
  try {
    const bajty = new Uint8Array(await plik.arrayBuffer());
    Object.assign(z, dzienZdjecia(bajty, plik.name, dzis()), { odczytane: bajty.length, plik: new Blob([bajty], { type: plik.type }) });
  } catch (e) { return { ...z, blad: `nie da się odczytać pliku (${e.name})` }; }
  try { Object.assign(z, await zmniejsz(z.plik)); } catch (e) { z.blad = `nie da się pokazać zdjęcia (${e.name})`; }
  return { ...z, czas: performance.now() - start };
}

/** Atrybuty pola wyboru. „capture” otwiera od razu tylny aparat. */
const DROGI = {
  aparat: { accept: 'image/*', capture: 'environment' },
  galeria: { accept: 'image/*', multiple: '' },
  pliki: { accept: `image/*,${ZDJECIA.typZPlikow}`, multiple: '' },
};
let pole; // dopóki aparat jest otwarty, musi istnieć

/** Pole wyboru jest poza ekranem. Po powrocie z aparatu ekran rysuje się od nowa i razem z polem zginęłoby zdjęcie. */
export function wybierzZdjecia(sposob) {
  const nowe = pole = Object.assign(document.createElement('input'), { type: 'file' });
  Object.entries(DROGI[sposob]).forEach(([n, w]) => nowe.setAttribute(n, w));
  nowe.addEventListener('change', () => zbadajWybrane(sposob, [...nowe.files]));
  nowe.click();
}

async function zbadajWybrane(sposob, pliki) {
  oglos('Czytam zdjęcie…');
  for (const p of pliki) proba.zdjecia.push(await zbadaj(sposob, p));
  oglos('');
}

export function pokazMale(nr) {
  const z = proba.zdjecia[nr];
  z.adres ??= URL.createObjectURL(z.mala);
  otworz(oknoZdjecia(z));
}

/** Wysyła po kolei te oryginały, których jeszcze nie ma na Dysku. */
export async function wyslijZdjecia() {
  if (proba.trwa) return;
  proba.blad = '';
  try {
    for (const z of proba.zdjecia.filter(x => x.plik && !x.dysk)) {
      oglos('Wysyłam oryginał na Dysk…');
      z.dysk = await naDysk(z.plik, z.nazwa);
    }
    pokazDymek('Oryginał jest na Dysku. Skopiuj teraz raport.');
  } catch (e) { proba.blad = e.message; pokazDymek(e.message); }
  oglos('');
}
