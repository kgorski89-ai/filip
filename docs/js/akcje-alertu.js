// Alerty o karmieniu i spacerach: zgoda na powiadomienia, adres tego telefonu, zapis por i nieobecności.
// Alert wysyła skrypt w arkuszu, a pokazuje sw.js.
import { ALERTY } from './config.js';
import { doOdnowienia, nieobecnosci, obecni, osobyZeSkryptu, zlozGodzine } from './alerty.js';
import { popraw, zmienZCofnieciem } from './akcje.js';
import { S, dane, dodaj, dzis, usun, wpis } from './dane.js';
import { Blad } from './formularze.js';
import { dataKrotka, dodajDni, jestDniem } from './logika.js';
import { ustawAlert, wyslijProbny } from './polaczenie.js';
import { brakMiejsca, czekaNaDotkniecie, otworz, pokazDymek, zamknij } from './okno.js';
import { oknoNieobecnosci, oknoPory } from './widoki/alerty.js';

// ───────── Ten telefon ─────────

const zLimitem = praca => Promise.race([praca, new Promise((_, zle) => setTimeout(() =>
  zle(new Error('Telefon nie odpowiada. Zamknij aplikację, otwórz ją i spróbuj jeszcze raz.')), ALERTY.limit))]);

/** Adres z poprzedniego włączenia mógł powstać z innym kluczem, dlatego za każdym razem bierzemy nowy. */
async function nowyAdres() {
  const { pushManager } = await zLimitem(navigator.serviceWorker.ready);
  await (await pushManager.getSubscription())?.unsubscribe();
  const s = await zLimitem(pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: S.set.alert.klucz }));
  return s.endpoint;
}

export async function wlaczAlert() {
  if (!globalThis.PushManager || !globalThis.Notification) { pokazDymek('Ta przeglądarka nie obsługuje powiadomień.'); return; }
  if (await Notification.requestPermission() !== 'granted') { pokazDymek('Bez zgody na powiadomienia alerty nie przyjdą.'); return; }
  try {
    await ustawAlert(await nowyAdres());
    pokazDymek('Alerty są włączone na tym telefonie.');
  } catch (e) {
    pokazDymek(e instanceof DOMException ? `Nie udało się włączyć powiadomień (${e.name}).` : e.message);
  }
}

let odnawiam = false, odmowa = false;
/**
 * Zgodę zabiera otwarcie innej aplikacji spod tego adresu, a Chrome oddaje ją dopiero po pełnym uruchomieniu Filipa. Po zwykłym powrocie
 * do niego prosimy o nią sami. Po odmowie nie pytamy drugi raz, zostaje przycisk „Włącz alerty”.
 */
async function zgodaWrocila() {
  if (Notification.permission === 'default' && !odmowa && document.visibilityState === 'visible') {
    odmowa = true;
    odmowa = await zLimitem(Notification.requestPermission()) !== 'granted';
  }
  return Notification.permission === 'granted';
}

/** Po każdej wymianie z arkuszem zakłada nowy adres, gdy poprzedni przepadł (ustalenia 146 i 147). */
export async function odnowAlert() {
  if (odnawiam || !S.set.alertTu || !globalThis.Notification) return;
  odnawiam = true;
  try {
    const { pushManager } = await zLimitem(navigator.serviceWorker.ready), zapis = await pushManager.getSubscription();
    if (!doOdnowienia(S.set, zapis?.endpoint) || !await zgodaWrocila()) return;
    await ustawAlert(await nowyAdres());
    if (!czekaNaDotkniecie()) pokazDymek('Alerty na tym telefonie przestały działać. Są znowu włączone.');
  } catch { /* następna próba po następnej wymianie */ } finally { odnawiam = false; }
}

/** Zapomina adres w telefonie. Gdyby skrypt o tym nie wiedział, Google odrzuci następny alert. */
export async function zapomnijAdres() {
  try { await (await (await zLimitem(navigator.serviceWorker.ready)).pushManager.getSubscription())?.unsubscribe();
    } catch { /* adres zniknął razem ze zgodą na powiadomienia */ }
}

export async function wylaczAlert() {
  try {
    await ustawAlert(null);
    await zapomnijAdres();
    pokazDymek('Alerty są wyłączone na tym telefonie.');
  } catch (e) { pokazDymek(e.message); }
}

export async function probnyAlert() {
  pokazDymek('Wysyłam próbny alert…');
  try {
    const { kod } = await wyslijProbny();
    pokazDymek(kod >= 200 && kod < 300 ? 'Wysłano. Alert przyjdzie za chwilę.' : `Nie udało się wysłać (${kod}).`);
  } catch (e) { pokazDymek(e.message); }
}

// ───────── Pory i nieobecności ─────────

const osoby = () => osobyZeSkryptu(S.set);
const cofnij = (...funkcje) => ['Cofnij', () => { funkcje.forEach(f => f()); pokazDymek('Cofnięto.'); }];

function dodajWiersz(pola, opis) {
  const { id: [id], gotowe } = dodaj('alerty', pola);
  gotowe.catch(brakMiejsca);
  zamknij();
  pokazDymek(opis, cofnij(() => usun('alerty', id)));
}

export const dodajPore = () => otworz(oknoPory(osoby()));
export const otworzPore = id => { const w = wpis('alerty', id); if (w) otworz(oknoPory(osoby(), w)); };

const mojaNieobecnosc = () => nieobecnosci(dane(), S.set.osoba, dzis());
export const otworzNieobecnosc = () => otworz(oknoNieobecnosci(dzis(), obecni(dane(), osoby(), dzis()).filter(o => o !== S.set.osoba),
  mojaNieobecnosc()[0]));

/** Wczoraj było ostatnim dniem nieobecności. Zaznaczona dopiero dziś znika w całości. */
export function jestem() {
  const wycofania = mojaNieobecnosc().map(w => (w.od === dzis() ? usun('alerty', w.id)
    : zmienZCofnieciem('alerty', w, { do: dodajDni(dzis(), -1) })));
  if (wycofania.length) pokazDymek('Alerty znowu przychodzą do Ciebie.', cofnij(...wycofania));
}

export const FORMULARZE_ALERTOW = {
  pora(f, { id }) {
    const nowa = { co: f.get('co'), godzina: zlozGodzine(f.get('godzina'), f.get('minuty')), osoba: f.get('osoba') };
    const w = id && wpis('alerty', id);
    if (!nowa.godzina) throw new Blad('Wybierz godzinę.');
    if (!nowa.co) throw new Blad('Zaznacz karmienie albo spacer.');
    if (!nowa.osoba) throw new Blad('Zaznacz, kto dostaje alert.');
    if (id && !w) throw new Blad('Tej pory już nie ma, ktoś ją usunął.');
    if (w) popraw('alerty', [w], nowa); else dodajWiersz(nowa, `Dodano: ${nowa.co} o ${nowa.godzina}, ${nowa.osoba}`);
  },
  nieobecnosc(f) {
    const koniec = f.get('do') || '', [w] = mojaNieobecnosc();
    if (koniec && (!jestDniem(koniec) || koniec < dzis())) throw new Blad('Ten dzień już minął.');
    if (w) { popraw('alerty', [w], { do: koniec }); return; }
    dodajWiersz({ co: ALERTY.nieobecnosc, osoba: S.set.osoba, od: dzis(), do: koniec },
      koniec ? `Nieobecność do ${dataKrotka(koniec)}.` : 'Nieobecność zaznaczona.');
  },
};
