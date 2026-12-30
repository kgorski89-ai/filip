// Zdjęcia: dzień zrobienia z danych aparatu (EXIF) albo z nazwy pliku i mniejsza wersja do pokazania w telefonie.
import { ZDJECIA } from './config.js';
import { jestDniem } from './logika.js';

const EXIF = [0x45, 0x78, 0x69, 0x66, 0, 0]; // „Exif” i dwa zera
const ZNACZNIK = { aparat: 0x8769, miejsce: 0x8825, zrobione: 0x9003 };

/** Gdzie zaczynają się dane aparatu. Szukamy w całym pliku, bo w zdjęciach HEIC nie leżą na początku. */
function poczatekExif(b) {
  for (let i = b.indexOf(EXIF[0]); i >= 0; i = b.indexOf(EXIF[0], i + 1)) {
    const kolejnosc = b[i + 6] === 0x49 ? 'II*\0' : 'MM\0*';
    if (EXIF.every((x, j) => b[i + j] === x) && [...kolejnosc].every((z, j) => b[i + 6 + j] === z.charCodeAt(0))) return i + 6;
  }
  return -1;
}

/** Dzień zrobienia zdjęcia („2026-12-30” albo null) i to, czy w pliku jest miejsce. Uszkodzone dane działają jak ich brak. */
export function zExif(bajty) {
  const start = poczatekExif(bajty), wynik = { dzien: null, miejsce: false };
  if (start < 0) return wynik;
  const w = new DataView(bajty.buffer, bajty.byteOffset + start), male = bajty[start] === 0x49;
  const pola = od => new Map(Array.from({ length: w.getUint16(od, male) }, (_, i) => od + 2 + i * 12)
    .map(p => [w.getUint16(p, male), { ile: w.getUint32(p + 4, male), gdzie: w.getUint32(p + 8, male) }]));
  try {
    const glowne = pola(w.getUint32(4, male)), aparat = glowne.get(ZNACZNIK.aparat), miejsce = glowne.get(ZNACZNIK.miejsce);
    const zrobione = aparat && pola(aparat.gdzie).get(ZNACZNIK.zrobione);
    if (zrobione) {
      const dzien = Array.from({ length: 10 }, (_, i) => String.fromCharCode(w.getUint8(zrobione.gdzie + i))).join('').replace(/:/g, '-');
      if (jestDniem(dzien)) wynik.dzien = dzien;
    }
    wynik.miejsce = Boolean(miejsce && pola(miejsce.gdzie).size);
  } catch (e) { if (!(e instanceof RangeError)) throw e; }
  return wynik;
}

/** „IMG_20261230_101500.jpg”, „IMG-20261230-WA0001.jpg”, „Screenshot_2026-12-30-…”. Sam numer z galerii nie jest datą. */
export function dzienZNazwy(nazwa) {
  const [, r, m, d] = /(?<!\d)(20\d\d)-?(\d\d)-?(\d\d)(?!\d)/.exec(nazwa) ?? [], dzien = `${r}-${m}-${d}`;
  return jestDniem(dzien) ? dzien : null;
}

/** Najpierw data z pliku, potem z nazwy. Dzień z przyszłości to źle ustawiony aparat, więc go nie bierzemy. */
export function dzienZdjecia(bajty, nazwa, dzis) {
  const { dzien, miejsce } = zExif(bajty), zNazwy = dzienZNazwy(nazwa), dobry = d => d && d <= dzis;
  return { miejsce, ...(dobry(dzien) ? { dzien, skad: 'z pliku' } : dobry(zNazwy) ? { dzien: zNazwy, skad: 'z nazwy' }
    : { dzien: null, skad: null }) };
}

const LINK = /https:\/\/[^\s,;]+/g, bezZnaku = l => (l.endsWith(ZDJECIA.wrazliwe) ? l.slice(0, -ZDJECIA.wrazliwe.length) : l);
/** Linki z komórki „Zdjęcie”. Numer pliku na Dysku jest null, gdy ktoś wkleił inny adres. „adres” jest bez znaku „wrażliwe”. */
export const linkiZdjec = tekst => (String(tekst ?? '').match(LINK) ?? []).map(link => ({ link, adres: bezZnaku(link),
  wrazliwe: bezZnaku(link) !== link, numer: /(?:\/d\/|[?&]id=)([\w-]{10,})/.exec(link)?.[1] ?? null }));
export const bezZdjecia = (tekst, numer) => linkiZdjec(tekst).filter(l => l.numer !== numer).map(l => l.link).join(' ');
/** Dopisuje znak do wszystkich linków albo go zdejmuje. Resztę komórki zostawia bez zmian. */
export const oznaczLinki = (tekst, tak) => String(tekst ?? '').replace(LINK, l => bezZnaku(l) + (tak ? ZDJECIA.wrazliwe : ''));

/** Mniejsza wersja do oglądania. Przerysowanie usuwa z niej też dane ukryte w pliku, na przykład miejsce. */
export async function zmniejsz(plik, bok = ZDJECIA.bok) {
  const obraz = await createImageBitmap(plik), pelne = [obraz.width, obraz.height];
  try {
    const skala = Math.min(1, bok / Math.max(...pelne)), [width, height] = pelne.map(x => Math.max(1, Math.round(x * skala)));
    const plotno = Object.assign(document.createElement('canvas'), { width, height }), p = plotno.getContext('2d');
    p.imageSmoothingQuality = 'high';
    p.drawImage(obraz, 0, 0, width, height);
    return { pelne, male: [width, height], mala: await new Promise(ok => plotno.toBlob(ok, 'image/jpeg', ZDJECIA.jakosc)) };
  } finally { obraz.close(); }
}
