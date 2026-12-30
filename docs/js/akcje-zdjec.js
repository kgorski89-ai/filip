// Zdjęcia przy objawie: wybór w oknie, dzień wpisu ze zdjęcia, zapis w telefonie i oglądanie. Wysyłką zajmuje się wysylka-zdjec.js.
import { ZDJECIA } from './config.js';
import { dzis, noweId, wpis, zmien } from './dane.js';
import { Blad } from './formularze.js';
import { wstaw } from './html.js';
import { bladOkna, brakMiejsca, pokazDymek, pokazObraz } from './okno.js';
import { Z, malaWersja, schowaj, zdjeciaWpisu, zmienZdjecie } from './pamiec-zdjec.js';
import { synchronizujZaChwile } from './polaczenie.js';
import { dzienZdjecia, oznaczLinki, zmniejsz } from './zdjecia.js';
import { oknoZdjecia, wyborDnia } from './widoki/okna.js';
import { noweZdjecia } from './widoki/zdjecia.js';
import { zdjeciaOdRazu } from './wysylka-zdjec.js';

const okno = document.querySelector('#okno');
const pusty = zDniem => ({ zDniem, reczny: false, zKalendarza: false, czyta: 0, zdjecia: [] });
/** Zdjęcia wybrane w otwartym oknie. „zDniem”: to nowy wpis, więc dzień bierzemy ze zdjęcia, chyba że ktoś wybrał go ręcznie. */
let wybor = pusty(false);

/** Wywołaj przy otwieraniu okna. Zdjęcie, które doczyta się po zamknięciu poprzedniego okna, nie trafi do nowego. */
export function noweOknoZdjec(zDniem) {
  wybor.zdjecia.forEach(z => URL.revokeObjectURL(z.adres));
  wybor = pusty(zDniem);
}

function odswiez() {
  const miejsce = okno.querySelector('[data-zdjecia]');
  if (!miejsce) return;
  wstaw(miejsce, noweZdjecia(wybor));
  okno.querySelector('[data-wrazliwe]').hidden = !okno.querySelector('[data-a=zdjecie]'); // bez zdjęcia nie ma czego oznaczać
}

/** Dzień z pierwszego zdjęcia, które go ma. Gdy nie ma go żadne, pole zostaje puste i trzeba wybrać dzień. */
function ustawDzien() {
  const form = okno.querySelector('form');
  if (!wybor.zDniem || wybor.reczny || !form) return;
  const dzien = wybor.zdjecia.length ? wybor.zdjecia.find(z => z.dzien)?.dzien ?? '' : dzis(), kiedy = wyborDnia(dzis(), dzien);
  form.querySelector(`[name=kiedy][value=${kiedy}]`).checked = true;
  form.elements.data.value = dzien;
  form.querySelector('[data-inny]').hidden = kiedy !== 'inny';
}

/** Samo „Inny dzień” tylko odsłania kalendarz z podpowiedzianą datą. Ręczny wybór to „Dziś”, „Wczoraj” albo dzień z kalendarza. */
export function dzienRecznie(pole, wartosc) {
  wybor.zKalendarza ||= pole === 'data';
  wybor.reczny = wybor.zKalendarza || wartosc !== 'inny';
  odswiez();
}

// ───────── Wybór ─────────

/** Atrybuty pola wyboru. „capture” otwiera od razu tylny aparat. */
const DROGI = { aparat: { accept: 'image/*', capture: 'environment' }, galeria: { accept: 'image/*', multiple: '' } };
let pole; // dopóki aparat jest otwarty, musi istnieć

/** Pole wyboru jest poza ekranem. Po powrocie z aparatu ekran rysuje się od nowa i razem z polem zginęłoby zdjęcie. */
export function wybierzZdjecia(sposob) {
  const nowe = pole = Object.assign(document.createElement('input'), { type: 'file' }), dla = wybor;
  Object.entries(DROGI[sposob]).forEach(([n, w]) => nowe.setAttribute(n, w));
  nowe.addEventListener('change', () => dodajWybrane(dla, [...nowe.files]));
  nowe.click();
}

/** Plik czytamy od razu w całości, bo telefon potrafi później odmówić dostępu do zdjęcia z galerii. */
async function odczytaj(plik) {
  const typ = plik.type || 'image/jpeg';
  if (!typ.startsWith('image/') || plik.size > ZDJECIA.maks) throw new Blad(`„${plik.name}” to nie zdjęcie albo plik jest za duży.`);
  let bajty;
  try { bajty = new Uint8Array(await plik.arrayBuffer()); } catch { throw new Blad(`Telefon nie dał odczytać pliku „${plik.name}”.`); }
  const oryginal = new Blob([bajty], { type: typ });
  try {
    const { mala } = await zmniejsz(oryginal), { mala: mini } = await zmniejsz(mala, ZDJECIA.bokMini);
    return { id: noweId(), nazwa: plik.name, typ, oryginal, mala, mini, dzien: dzienZdjecia(bajty, plik.name, dzis()).dzien,
      adres: URL.createObjectURL(mini) };
  } catch { throw new Blad(`Telefon nie umie otworzyć pliku „${plik.name}”. Wybierz zdjęcie w formacie JPG.`); }
}

async function dodajWybrane(dla, pliki) {
  dla.czyta++;
  if (dla === wybor) { bladOkna(''); odswiez(); }
  const bledy = [];
  for (const p of pliki) try { dla.zdjecia.push(await odczytaj(p)); } catch (e) {
    if (!(e instanceof Blad)) throw e;
    bledy.push(e.message);
  }
  dla.czyta--;
  if (dla !== wybor) return;
  ustawDzien(); odswiez(); bladOkna(bledy.join(' '));
}

export function odrzucZdjecie(id) {
  URL.revokeObjectURL(wybor.zdjecia.find(z => z.id === id)?.adres);
  wybor.zdjecia = wybor.zdjecia.filter(z => z.id !== id);
  ustawDzien(); odswiez();
}

// ───────── Zapis i oglądanie ─────────

/** Zdjęcia do zapisania razem z wpisem. */
export function wybraneZdjecia() {
  if (wybor.czyta) throw new Blad('Jeszcze czytam zdjęcie. Dotknij „Zapisz” za chwilę.');
  return wybor.zdjecia;
}

/** Zapisuje zdjęcia w telefonie. Zwraca funkcję, która je cofa, także wtedy, gdy zdążyły już trafić na Dysk. */
export function dolaczZdjecia(idWpisu, zdjecia, wrazliwe) {
  const nowe = zdjecia.map(({ adres, dzien, ...z }) => ({ ...z, wrazliwe, wpis: idWpisu, kiedy: Date.now() }));
  noweOknoZdjec(false);
  const zapisane = nowe.length ? schowaj(...nowe).then(() => { zdjeciaOdRazu(); synchronizujZaChwile(); return true; }, () => {
    pokazDymek('Telefon nie zapisał zdjęcia. Sprawdź, czy ma wolne miejsce, i dodaj je do wpisu jeszcze raz.');
  }) : Promise.resolve();
  return async () => {
    if (!await zapisane) return;
    for (const z of nowe) await zmienZdjecie(z.id, { cofniete: true });
    synchronizujZaChwile();
  };
}

/** Oznacza zdjęcia, które są już we wpisie, także te w drodze na Dysk. Zwraca funkcję, która to cofa. */
export function oznaczZdjecia(idWpisu, wrazliwe) {
  const zdjecia = zdjeciaWpisu(wpis('rejestr', idWpisu));
  if (!zdjecia.length || zdjecia[0].wrazliwe === wrazliwe) return () => {};
  const ustaw = tak => {
    const { zdjecie } = wpis('rejestr', idWpisu) ?? {}, czekaja = Z.czeka.filter(z => z.wpis === idWpisu && !z.cofniete);
    Promise.all([zdjecie && zmien('rejestr', idWpisu, { zdjecie: oznaczLinki(zdjecie, tak) }),
      ...czekaja.map(z => zmienZdjecie(z.id, { wrazliwe: tak }))]).catch(brakMiejsca);
  };
  ustaw(wrazliwe);
  return () => ustaw(!wrazliwe);
}

/** Zdjęcie z wpisu albo dopiero wybrane w oknie. */
export async function pokazZdjecie(id, idWpisu) {
  const w = wpis('rejestr', idWpisu), nowe = wybor.zdjecia.find(z => z.id === id);
  const z = nowe ?? (w && zdjeciaWpisu(w).find(x => x.id === id));
  if (!z) return;
  const mala = nowe?.mala ?? await malaWersja(id), adres = mala && URL.createObjectURL(mala);
  pokazObraz(oknoZdjecia({ w, adres, link: z.link, czeka: z.czeka }), () => { if (adres) URL.revokeObjectURL(adres); });
}
