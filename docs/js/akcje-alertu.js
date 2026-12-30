// Alert próbny: zgoda na powiadomienia i adres tego telefonu. Wysyła go skrypt w arkuszu, a pokazuje sw.js.
import { S } from './dane.js';
import { ALERT } from './config.js';
import { ustawAlert } from './polaczenie.js';
import { pokazDymek } from './okno.js';

const zLimitem = praca => Promise.race([praca, new Promise((_, zle) => setTimeout(() =>
  zle(new Error('Telefon nie odpowiada. Zamknij aplikację, otwórz ją i spróbuj jeszcze raz.')), ALERT.limit))]);

/** Adres z poprzedniego włączenia mógł powstać z innym kluczem, dlatego za każdym razem bierzemy nowy. */
async function nowyAdres() {
  const { pushManager } = await zLimitem(navigator.serviceWorker.ready);
  await (await pushManager.getSubscription())?.unsubscribe();
  const s = await zLimitem(pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: S.set.alert.klucz }));
  return s.endpoint;
}

export async function wlaczAlert() {
  if (!globalThis.PushManager || !globalThis.Notification) { pokazDymek('Ta przeglądarka nie obsługuje powiadomień.'); return; }
  if (await Notification.requestPermission() !== 'granted') { pokazDymek('Bez zgody na powiadomienia alert nie przyjdzie.'); return; }
  try {
    await ustawAlert(await nowyAdres());
    pokazDymek('Alert próbny jest włączony.');
  } catch (e) {
    pokazDymek(e instanceof DOMException ? `Nie udało się włączyć powiadomień (${e.name}).` : e.message);
  }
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
    pokazDymek('Alert próbny jest wyłączony.');
  } catch (e) { pokazDymek(e.message); }
}
