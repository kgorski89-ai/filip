// Zapisywanie apteczki: „W domu”, „Nie podawać”, liczba sztuk i ważność, nowy lek i poprawianie.
import { APTECZKA } from './config.js';
import { popraw, poprawionyTekst, zmienZCofnieciem } from './akcje.js';
import { lek, statusZArkusza, wDomu } from './apteczka.js';
import { dane, dodaj, dzis, usun, wpis } from './dane.js';
import { Blad, notatkaZ, tekst } from './formularze.js';
import { uprosc } from './logika.js';
import { brakMiejsca, otworz, pokazDymek, zamknij } from './okno.js';
import { oknoEdycji, oknoLeku, oknoPowodu, oknoZapasu } from './widoki/okna-apteczki.js';

const nazwaStatusu = id => APTECZKA.statusy.find(s => s.id === id).nazwa;
const ZAKAZ = nazwaStatusu('nie'), BEZ_ZAPASU = { wDomu: '', sztuk: '', waznosc: '' };

/** Do dymka wystarczy nazwa bez dopisku w nawiasie. */
const krotko = w => w.nazwa.split(' (')[0];

// ───────── Okna ─────────

const zLekiem = okno => id => { const x = lek(dane(), id, dzis()); if (x) otworz(okno(x)); };
export const otworzLek = zLekiem(oknoLeku);
export const zmienLek = zLekiem(oknoEdycji);
export const zmienZapas = zLekiem(x => oknoZapasu(x.w));
/** Nazwa i rodzaj są podane, gdy lek jest już w planie dnia, ale nie ma go jeszcze w apteczce. */
export function dodajLek(nazwa = '', rodzaj = '') {
  const w = { nazwa, rodzaj: APTECZKA.rodzaje.find(r => rodzaj.startsWith(r)) };
  otworz(oknoEdycji({ w, status: statusZArkusza({ status: nazwaStatusu('teraz') }), wPlanie: Boolean(nazwa), domu: Boolean(nazwa) }));
}

// ───────── Jedno dotknięcie ─────────

let ostatnie = { co: '', kiedy: 0 };
/** Drugie dotknięcie w ciągu sekundy to pomyłka, a nie zmiana zdania. */
function podwojne(co) {
  const teraz = Date.now(), powtorka = ostatnie.co === co && teraz - ostatnie.kiedy < 1000;
  ostatnie = { co, kiedy: teraz };
  return powtorka;
}

/** Zapisuje, zamyka okno (dymek jest pod nim) i pokazuje „Cofnij”. */
function zapiszOdRazu(w, nowe, opis, ...akcje) {
  const cofnij = zmienZCofnieciem('leki', w, nowe);
  zamknij();
  pokazDymek(opis, ...akcje, ['Cofnij', () => { cofnij(); pokazDymek('Cofnięto.'); }]);
}

/** Lek, którego nie ma już w domu, traci też liczbę sztuk i ważność, bo dotyczyły zużytego opakowania. */
export function oznaczWDomu(id) {
  const w = wpis('leki', id);
  if (!w || podwojne(`dom ${id}`)) return;
  if (wDomu(w)) zapiszOdRazu(w, BEZ_ZAPASU, `Nie ma już w domu: ${krotko(w)}`);
  else zapiszOdRazu(w, { wDomu: 'tak' }, `W domu: ${krotko(w)}`, ['Ile i ważność', () => zmienZapas(id)]);
}

export function oznaczZakaz(id, otworzPlan) {
  const x = lek(dane(), id, dzis());
  if (!x || podwojne(`zakaz ${id}`)) return;
  const { w } = x;
  if (x.status.id === 'nie') {
    zapiszOdRazu(w, { status: nazwaStatusu('niepewne') }, `Można podawać: ${krotko(w)}`, ['Zmień', () => zmienLek(id)]);
  } else if (x.wPlanie) {
    zapiszOdRazu(w, { status: ZAKAZ }, `Nie podawać: ${krotko(w)}. Nadal jest w planie dnia.`, ['Otwórz plan', otworzPlan]);
  } else zapiszOdRazu(w, { status: ZAKAZ }, `Nie podawać: ${krotko(w)}`, ['Dopisz powód', () => otworz(oknoPowodu(w))]);
}

// ───────── Formularze ─────────

/** Ważność wpisana w arkuszu słowami zostaje, dopóki ktoś nie wybierze dnia. */
const zapasZ = (f, w) => ({ wDomu: wDomu(w) ? w.wDomu : 'tak', sztuk: poprawionyTekst(f, w, 'sztuk'),
  waznosc: f.get('waznosc') || (w.waznosc && !/^\d{4}-\d\d-\d\d$/.test(w.waznosc) ? w.waznosc : '') });

function statusZ(f, w) {
  const wybrany = f.get('status');
  if (wybrany === null) return w.status || nazwaStatusu('teraz');
  // „nieużyta” wpisana w arkuszu znaczy to samo co „nieużyte” z listy, więc zostaje.
  return w.status && statusZArkusza({ status: wybrany }).id === statusZArkusza(w).id && !statusZArkusza(w).obcy ? w.status : wybrany;
}

function lekZ(f, w) {
  const nazwa = poprawionyTekst(f, w, 'nazwa');
  if (!nazwa) throw new Blad('Wpisz nazwę.');
  const takaSama = dane().leki.some(x => x.id !== w.id && uprosc(tekst(x.nazwa)) === uprosc(nazwa));
  if (takaSama) throw new Blad('Lek o tej nazwie już jest w apteczce.');
  return { nazwa, rodzaj: f.get('rodzaj') ?? w.rodzaj ?? '', poCo: poprawionyTekst(f, w, 'poCo'), status: statusZ(f, w),
    kiedy: poprawionyTekst(f, w, 'kiedy'), dawka: notatkaZ(f, 'dawka'), uwagi: notatkaZ(f, 'uwagi'),
    ostrzezenia: notatkaZ(f, 'ostrzezenia'), ...(f.has('wDomu') ? zapasZ(f, w) : BEZ_ZAPASU) };
}

export const FORMULARZE_APTECZKI = {
  lek(f, { id }) {
    const w = wpis('leki', id);
    if (w) { popraw('leki', [w], lekZ(f, w)); return; }
    const nowy = lekZ(f, {}), { id: [noweId], gotowe } = dodaj('leki', nowy);
    gotowe.catch(brakMiejsca);
    zamknij();
    pokazDymek(`Dodano do apteczki: ${nowy.nazwa}`, ['Cofnij', () => { usun('leki', noweId); pokazDymek('Cofnięto.'); }]);
  },
  'lek-zapas'(f, { id }) { const w = wpis('leki', id); popraw('leki', [w], zapasZ(f, w)); },
  'lek-powod'(f, { id }) { popraw('leki', [wpis('leki', id)], { uwagi: notatkaZ(f, 'uwagi') }); },
};
