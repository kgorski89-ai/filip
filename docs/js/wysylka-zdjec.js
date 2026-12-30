// Zdjęcia w tle: oryginał i mniejsza wersja idą na Dysk, a z Dysku przychodzą mniejsze wersje zdjęć dodanych na drugim telefonie.
// Rusza po każdej udanej wymianie wpisów, więc duży plik nie zatrzymuje wpisów, a wpis jest w arkuszu przed swoim zdjęciem.
import { JAK_ZAKTUALIZOWAC, ZDJECIA } from './config.js';
import { S, dane, wpis, zmien } from './dane.js';
import { naAdres, synchronizujZaChwile, zapytajSkrypt } from './polaczenie.js';
import { Z, przenies, schowajMala, usunZdjecie, wczytajZdjecia, zmienZdjecie } from './pamiec-zdjec.js';
import { bezZdjecia, linkiZdjec, oznaczLinki, zmniejsz } from './zdjecia.js';

export const wysylka = { trwa: false, blad: null };
/** Przez „COFNIJ” ms zdjęcie zostaje na liście czekających, choć jest już na Dysku, bo dymek z „Cofnij” znika po 10 sekundach. */
const MINUTA = 60000, COFNIJ = 15000, bezMalej = new Set();
let prob = 0, nieWczesniej = 0;

const zapytaj = async (krok, tresc) => (await zapytajSkrypt('zdjecie', { krok, ...tresc }, ZDJECIA.limit)).zdjecie;
const wArkuszu = id => S.serwer.rejestr.find(w => w.id === id);
const jest = id => dane().rejestr.some(w => w.id === id);

/** Zdjęcia, których oryginału nie ma jeszcze na Dysku. Zdjęcie usuniętego wpisu nie czeka: wróci razem z wpisem po „Cofnij”. */
export const doWyslania = () => Z.czeka.filter(z => !z.wyslane && !z.cofniete && jest(z.wpis));

/** Po powrocie internetu albo na życzenie nie czekamy na kolejną próbę. */
export function zdjeciaOdRazu() { prob = 0; nieWczesniej = 0; }

/**
 * Numery plików na Dysku zapisujemy przed wysyłką. Dzięki temu powtórka, także po zamknięciu aplikacji, trafia w te same pliki.
 * Oryginał kasuje dopiero odpowiedź „ok”, czyli gdy na Dysku jest cały plik, a w arkuszu link.
 */
async function wyslijJedno(z) {
  const opis = { nazwa: z.nazwa, typ: z.typ, rozmiar: z.oryginal.size, rozmiarMalej: z.mala.size };
  const m = await zapytaj('miejsce', { ...opis, id: z.numer, idMalej: z.numerMalej });
  if (!await zmienZdjecie(z.id, { numer: m.id, numerMalej: m.idMalej })) return;
  if (m.adresMalej) await naAdres(m.adresMalej, z.mala);
  if (m.adres) await naAdres(m.adres, z.oryginal);
  if (z.cofniete) return;
  const { stan } = await zapytaj('gotowe', { ...opis, id: m.id, idMalej: m.idMalej, wpis: z.wpis });
  if (stan === 'ok') await zmienZdjecie(z.id, { wyslane: Date.now(), oryginal: null });
  else if (stan === 'uciete') await zmienZdjecie(z.id, { numer: null, numerMalej: null });
  if (['brakuje', 'uciete'].includes(stan)) throw new Error('Zdjęcie nie dotarło w całości. Wyśle się jeszcze raz.');
}

async function wyslijCzekajace() {
  const lista = doWyslania().filter(z => wArkuszu(z.wpis));
  if (!lista.length || Date.now() < nieWczesniej) return;
  let blad = null;
  for (const z of lista) try { await wyslijJedno(z); } catch (e) { blad = e.message; }
  wysylka.blad = blad;
  // Duży plik ponawiamy rzadziej niż wpisy: po 1, 2, 4… minutach, najwyżej co godzinę.
  if (blad) nieWczesniej = Date.now() + Math.min(60, 2 ** prob++) * MINUTA; else prob = 0;
  if (lista.some(z => z.wyslane)) synchronizujZaChwile(); // w odpowiedzi przyjdą linki
}

/** Mniejsze wersje zdjęć z drugiego telefonu, po jednej. Link wklejony ręcznie jej nie ma i o taki w tym uruchomieniu już nie pytamy. */
async function pobierzBrakujace() {
  const numery = S.serwer.rejestr.flatMap(w => linkiZdjec(w.zdjecie)).map(l => l.numer);
  for (const n of numery.filter(x => x && !Z.mini.has(x) && !bezMalej.has(x) && !Z.czeka.some(z => z.numer === x))) {
    const { tresc } = await zapytaj('mala', { id: n });
    if (!tresc) { bezMalej.add(n); continue; }
    const mala = new Blob([Uint8Array.from(atob(tresc), x => x.charCodeAt(0))], { type: 'image/jpeg' });
    await schowajMala(n, mala, (await zmniejsz(mala, ZDJECIA.bokMini)).mala);
  }
}

/** Link dopisuje skrypt, a znak „wrażliwe” telefon, który dodał zdjęcie, gdy tylko zobaczy link. */
async function dopiszZnak(z) {
  const { zdjecie } = wpis('rejestr', z.wpis) ?? {}, link = linkiZdjec(zdjecie).find(l => l.numer === z.numer);
  if (!link) return;
  if (!link.wrazliwe) await zmien('rejestr', z.wpis, { zdjecie: oznaczLinki(zdjecie, true) });
  await zmienZdjecie(z.id, { wrazliwe: false }); // od teraz liczy się znak w arkuszu, bo mogła go zdjąć druga osoba
}

/** Porządki po wymianie wpisów zaczętej w chwili „od”: jej odpowiedź zna już wszystko, co skrypt potwierdził wcześniej. */
async function uporzadkuj(od) {
  for (const z of [...Z.czeka]) {
    const w = wArkuszu(z.wpis), zLinkiem = z.numer && linkiZdjec(w?.zdjecie).some(l => l.numer === z.numer);
    if (z.cofniete) {
      if (z.wyslane >= od) continue; // link jest już w arkuszu, ale tej odpowiedzi jeszcze w nim nie było
      if (zLinkiem) await zmien('rejestr', z.wpis, { zdjecie: bezZdjecia(w.zdjecie, z.numer) });
      await usunZdjecie(z.id);
      continue;
    }
    if (z.wrazliwe && z.numer) await dopiszZnak(z);
    if (z.wyslane && z.wyslane < od && z.kiedy < Date.now() - COFNIJ) await przenies(z);
    else if (!z.wyslane && !jest(z.wpis) && z.kiedy < Date.now() - ZDJECIA.bezWpisu * 24 * 60 * MINUTA) await usunZdjecie(z.id);
  }
}

/** Blokada przeglądarki pilnuje, żeby dwa otwarte okna aplikacji nie wysłały tego samego zdjęcia dwa razy. */
export async function wymienZdjecia(od) {
  if (wysylka.trwa) return;
  if (Number(S.set.skrypt) < Number(ZDJECIA.skrypt)) {
    wysylka.blad = doWyslania().length ? `Zdjęcia wymagają nowszego skryptu w arkuszu. ${JAK_ZAKTUALIZOWAC}` : null;
    return;
  }
  wysylka.trwa = true;
  try {
    await navigator.locks.request('filip-zdjecia', { ifAvailable: true }, async wolne => {
      if (!wolne) return;
      await wczytajZdjecia();
      await uporzadkuj(od);
      await wyslijCzekajace();
      await pobierzBrakujace();
    });
  } catch (e) { wysylka.blad ??= doWyslania().length ? e.message : null; }
  wysylka.trwa = false;
  dispatchEvent(new Event('zdjecia'));
}
