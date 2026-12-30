// Wysyłka w tle. Dotknięcie zapisuje się od razu w telefonie, a tu czekające zmiany idą do arkusza jedną paczką.
// W odpowiedzi przychodzą zawsze całe dane, bo jest ich mało. Powtórna wysyłka tej samej zmiany nic nie psuje.
import { ZDJECIA } from './config.js';
import { S, paczka, przyjmij, zapiszUstawienia } from './dane.js';

const PACZKA = 25, CO_ILE = 60000, LIMIT = 60000;
export const stan = { trwa: false, blad: null, klucz: false };
const oglos = () => dispatchEvent(new Event('stan-polaczenia'));

const lokalnie = ['localhost', '127.0.0.1'].includes(location.hostname);
export const poprawnyAdres = u => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u)
  || (lokalnie && u.startsWith(location.origin));

async function wyslij(akcja, tresc, { url, klucz }, limit = LIMIT) {
  let r;
  try {
    // text/plain, bo skrypty Google nie odpowiadają na zapytania wstępne CORS.
    // keepalive pozwala dokończyć wysyłanie po zamknięciu aplikacji (działa do 64 KB).
    const body = JSON.stringify({ klucz, akcja, ...tresc });
    r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, keepalive: body.length < 20000,
      signal: AbortSignal.timeout(limit) });
    if (!r.ok) throw new Error();
  } catch { throw new Error(navigator.onLine ? 'Arkusz nie odpowiada.' : 'Brak internetu.'); }
  try { r = await r.json(); } catch { throw new Error('Skrypt zwrócił nieoczekiwaną odpowiedź. Sprawdź, czy wdrożenie ma dostęp „Każdy”.');
    }
  if (!r.ok) throw Object.assign(new Error(r.blad ?? 'Skrypt zgłosił błąd.'), { kod: r.kod });
  return r;
}

export function danePolaczenia(kod) {
  const { u, k } = JSON.parse(atob(kod.replace(/-/g, '+').replace(/_/g, '/')));
  if (!u || !k || !poprawnyAdres(u)) throw new Error('Ten link nie prowadzi do skryptu Google.');
  return { url: u, klucz: k };
}

export const sprawdz = polaczenie => wyslij('stan', {}, polaczenie);

export async function polacz({ url, klucz }, arkusz) {
  await zapiszUstawienia({ url, klucz, osoba: arkusz.osoba, arkusz: arkusz.nazwa, arkuszUrl: arkusz.url, skrypt: arkusz.wersja });
  Object.assign(stan, { blad: null, klucz: false });
  return synchronizuj();
}

export async function rozlacz() {
  await zapiszUstawienia({ url: null, klucz: null, arkusz: null, arkuszUrl: null, skrypt: null, kiedy: null, alert: null,
    alertTu: null });
  Object.assign(stan, { blad: null, klucz: false });
  oglos();
}

/** Podaje skryptowi adres tego telefonu w usłudze powiadomień. Pusty adres wyłącza alerty. */
export async function ustawAlert(adres) {
  const { alert } = await wyslij('alert', { adres }, S.set);
  await zapiszUstawienia({ alert, alertTu: adres });
  oglos();
}

/** Wysyła alert na ten telefon od razu, bez czekania na porę. Zwraca chwilę i kod wysyłki. */
export async function wyslijProbny() {
  const { alert } = await wyslij('proba', {}, S.set);
  await zapiszUstawienia({ alert });
  oglos();
  return alert.ostatni;
}

// ───────── Zdjęcia ─────────

const DYSK = 'https://www.googleapis.com/upload/drive/';

export function zapytajSkrypt(akcja, tresc, limit) {
  if (!S.set.url) throw new Error('Telefon nie jest połączony z arkuszem.');
  return wyslij(akcja, tresc, S.set, limit);
}

/** Wysyła plik wprost na Dysk. Przeglądarka nie zawsze pokazuje wynik, więc to skrypt sprawdza, czy plik dotarł cały. */
export async function naAdres(adres, plik) {
  if (!adres.startsWith(DYSK)) throw new Error('Skrypt podał obcy adres.');
  try { await fetch(adres, { method: 'PUT', body: plik, signal: AbortSignal.timeout(ZDJECIA.limit) }); } catch { /* sprawdzi to skrypt */ }
}

// ───────── Wysyłka wpisów ─────────

let zegar, prob = 0, jeszczeRaz = false;

export function synchronizujZaChwile(ms = 250) {
  clearTimeout(zegar);
  zegar = setTimeout(synchronizuj, ms);
}

export async function synchronizuj() {
  if (!S.set.url || stan.klucz) return;
  if (stan.trwa) { jeszczeRaz = true; return; }
  clearTimeout(zegar);
  stan.trwa = true; oglos();
  const polaczenie = S.set.url;
  let od;
  try {
    do {
      jeszczeRaz = false;
      const p = await paczka(PACZKA);
      od = Date.now();
      const r = await wyslij('synchronizuj', { zmiany: p }, S.set);
      if (S.set.url !== polaczenie) return;
      const nowe = await przyjmij(r.dane, r.wyniki, p);
      await zapiszUstawienia({ kiedy: Date.now(), skrypt: r.wersja, osoba: r.osoba, alert: r.alert ?? null });
      if (nowe) dispatchEvent(new Event('dane-z-arkusza'));
    } while (S.kolejka.length || jeszczeRaz);
    prob = 0; stan.blad = null;
    dispatchEvent(new CustomEvent('po-wymianie', { detail: od }));
  } catch (e) {
    stan.blad = e.message;
    stan.klucz = e.kod === 'KLUCZ';
    // Ponawiamy coraz rzadziej: 5 s, 10 s, 20 s… najwyżej co 5 minut.
    if (!stan.klucz) synchronizujZaChwile(Math.min(3e5, 5000 * 2 ** prob++));
  } finally { stan.trwa = false; oglos(); }
}

/** Po powrocie internetu albo otwarciu aplikacji nie czekamy na kolejną próbę. */
export function odRazu() { prob = 0; return synchronizuj(); }

/** Otwarta aplikacja co minutę sprawdza, czy ktoś coś dopisał. */
export function pilnuj() {
  setInterval(() => { if (document.visibilityState === 'visible' && !stan.blad) synchronizuj(); }, CO_ILE);
}
