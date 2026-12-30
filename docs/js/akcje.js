// Zapisywanie: co się dzieje po dotknięciu kafelka, „Zapisz” w oknie, „Zmień”, „Cofnij” i „Usuń”.
import { KAFELKI, SZCZEPIENIA, WAGA } from './config.js';
import { dane, dodaj, dzis, usun, wpis, zmien } from './dane.js';
import { dodajDni, jestDniem, kg, liczbaZTekstu, nowyWpis, opisCartrophenu, pytanieOPodwojna, wpisyRodzaju, zaWczesnie } from './logika.js';
import { bladOkna, otworz, pokazDymek, zamknij, zapytaj } from './okno.js';
import { oknoDnia, oknoGroomera, oknoObjawu, oknoSzczepienia, oknoWagi, oknoWpisu } from './widoki/okna.js';

const brakMiejsca = () => pokazDymek('Telefon nie zapisał zmiany. Sprawdź, czy ma wolne miejsce.');

// ───────── Zapis z dymkiem ─────────

function zapisz(zakladka, wpisy, opis) {
  const { id, gotowe } = dodaj(zakladka, ...wpisy);
  gotowe.catch(brakMiejsca);
  zamknij();
  const dzien = wpisy[0].data === dzis() ? 'Zapisano dziś' : 'Zapisano';
  pokazDymek(`${dzien}: ${opis}`, ['Zmień', () => poprawiaj(zakladka, ...id)], ['Cofnij', () => {
    id.forEach(i => usun(zakladka, i));
    pokazDymek('Cofnięto.');
  }]);
}

function poprawiaj(zakladka, ...id) {
  const wpisy = id.map(i => wpis(zakladka, i)).filter(Boolean);
  if (wpisy.length > 1) otworz(oknoDnia(dzis(), wpisy)); else if (wpisy.length) otworz(oknoWpisu(dane(), dzis(), zakladka, wpisy[0]));
}

/** Pyta przed zapisem, gdy któryś z rodzajów był niedawno. */
async function wolnoZapisac(rodzaje, data) {
  const powtorki = rodzaje.map(r => [r, zaWczesnie(dane(), r, data)]).filter(([, p]) => p);
  if (!powtorki.length) return true;
  const tresc = powtorki.map(([r, p]) => `${powtorki.length > 1 ? `${r}. ` : ''}${pytanieOPodwojna(p, data, dzis())}`).join(' ');
  return zapytaj(powtorki.length > 1 ? 'Zapisać jeszcze raz?' : powtorki[0][0], tresc, 'Zapisz mimo to');
}

let ostatnieDotkniecie = { co: null, kiedy: 0 };
/** Drugie dotknięcie w ciągu sekundy to pomyłka, a nie druga dawka. */
function podwojneDotkniecie(co) {
  const teraz = Date.now(), powtorka = ostatnieDotkniecie.co === co && teraz - ostatnieDotkniecie.kiedy < 1000;
  ostatnieDotkniecie = { co, kiedy: teraz };
  return powtorka;
}

async function zapiszRodzaj(rodzaj) {
  const data = dzis();
  if (!await wolnoZapisac([rodzaj], data)) return;
  const nowy = nowyWpis(dane(), rodzaj, data);
  zapisz('rejestr', [nowy], nowy.co.startsWith(rodzaj) || !KAFELKI.some(k => k.preparat && k.rodzaje.includes(rodzaj)) ? nowy.co
    : `${rodzaj}, ${nowy.co}`);
}

const OKNA = {
  groomer: () => oknoGroomera(dzis()),
  waga: () => oknoWagi(dzis(), wpisyRodzaju(dane(), 'Waga')[0]),
  objaw: () => oknoObjawu(dzis()),
  szczepienie: rodzaj => oknoSzczepienia(dzis(), rodzaj),
};

export function dotknijKafelka(id) {
  const k = KAFELKI.find(x => x.id === id);
  if (k.okno) otworz(OKNA[k.okno]()); else dotknijRodzaju(k.rodzaje[0]);
}

export function dotknijRodzaju(rodzaj) {
  const k = KAFELKI.find(x => x.rodzaje.includes(rodzaj));
  if (k?.okno) otworz(OKNA[k.okno](rodzaj)); else if (!podwojneDotkniecie(rodzaj)) zapiszRodzaj(rodzaj);
}
export const wybierzObjaw = nazwa => otworz(oknoObjawu(dzis(), nazwa));

// ───────── Formularze ─────────

class Blad extends Error {}
const tekst = v => String(v ?? '').trim().replace(/\s+/g, ' ');

function dzienZ(f, brak = 'Wybierz dzień.') {
  const kiedy = f.get('kiedy') ?? 'inny', data = kiedy === 'dzis' ? dzis() : kiedy === 'wczoraj' ? dodajDni(dzis(), -1) : f.get('data');
  if (!jestDniem(data)) throw new Blad(brak);
  if (data > dzis()) throw new Blad('Ten dzień jest w przyszłości.');
  return data;
}

function wagaZ(f) {
  const n = liczbaZTekstu(f.get('kg'));
  if (n === null || n < WAGA.od || n > WAGA.do) throw new Blad(`Wpisz wagę od ${WAGA.od} do ${WAGA.do} kg, na przykład 20,5.`);
  return Math.round(n * 100) / 100;
}

const numerZ = (f, pole, nazwa) => {
  const n = liczbaZTekstu(f.get(pole));
  if (!Number.isInteger(n) || n < 1) throw new Blad(`${nazwa} to liczba od 1 w górę.`);
  return n;
};
const NUMER_POTRZEBNY = 'Podaj dokładny dzień szczepienia. Jest w książeczce zdrowia.';

const FORMULARZE = {
  async groomer(f) {
    const rodzaje = f.getAll('co'), data = dzienZ(f), sprawdz = f.get('sprawdz') ? 'tak' : '';
    if (!rodzaje.length) throw new Blad('Zaznacz, co było zrobione.');
    if (!await wolnoZapisac(rodzaje, data)) return;
    const wpisy = rodzaje.map(r => ({ ...nowyWpis(dane(), r, data), placowka: 'Groomer', sprawdz }));
    zapisz('rejestr', wpisy, wpisy.map(w => w.co).join(', '));
  },
  waga(f) {
    const w = { data: dzienZ(f), kg: wagaZ(f) };
    zapisz('waga', [w], `waga ${kg(w.kg)}`);
  },
  objaw(f, { nazwa }) {
    const szczegoly = f.getAll('szczegol'), opis = tekst(f.get('opis')), notatka = String(f.get('szczegoly')).trim(), data = dzienZ(f);
    if (nazwa === 'Inne' && !opis) throw new Blad('Napisz krótko, co się dzieje.');
    const co = nazwa === 'Inne' ? opis : szczegoly.length ? `${nazwa}: ${szczegoly.join(', ')}` : nazwa;
    zapisz('rejestr', [{ data, kategoria: 'Objaw', rodzaj: '', co, szczegoly: notatka, sprawdz: f.get('sprawdz') ? 'tak' : '' }], co);
  },
  async szczepienie(f) {
    const rodzaje = f.getAll('rodzaj'), nazwa = tekst(f.get('nazwa')), seria = tekst(f.get('seria'));
    if (!rodzaje.length) throw new Blad('Zaznacz, które to szczepienie.');
    const data = dzienZ(f, NUMER_POTRZEBNY);
    if (!await wolnoZapisac(rodzaje, data)) return;
    const wpisy = rodzaje.map(r => ({ data, kategoria: 'Szczepienie', rodzaj: r, co: nazwa || r, szczegoly: seria && `Seria ${seria}.` }));
    zapisz('rejestr', wpisy, rodzaje.map(r => r.toLowerCase().replace('szczepienie: ', '')).join(', '));
  },
  wpis(f, { zakladka, id }) {
    const w = wpis(zakladka, id), nowe = { data: dzienZ(f, SZCZEPIENIA.includes(w.rodzaj) ? NUMER_POTRZEBNY : undefined) };
    if (zakladka === 'waga') Object.assign(nowe, { kg: wagaZ(f), uwagi: String(f.get('uwagi')).trim() });
    else {
      nowe.co = f.has('seria') ? opisCartrophenu({ seria: numerZ(f, 'seria', 'Seria'), dawka: numerZ(f, 'dawka', 'Dawka') })
        : tekst(f.get('co'));
      if (!nowe.co) throw new Blad('Pole „Co” nie może być puste.');
      nowe.szczegoly = String(f.get('szczegoly')).trim();
      if (!SZCZEPIENIA.includes(w.rodzaj)) nowe.sprawdz = f.get('sprawdz') ? 'tak' : '';
    }
    popraw(zakladka, [w], nowe);
  },
  dzien(f, { id }) {
    popraw('rejestr', id.split(' ').map(i => wpis('rejestr', i)).filter(Boolean),
      { data: dzienZ(f), sprawdz: f.get('sprawdz') ? 'tak' : '' });
  },
};

/** Numer dawki Cartrophenu poprawiamy tylko wtedy, gdy naprawdę się zmienił, żeby nie zgubić dopisków takich jak „0,6 ml”. */
function popraw(zakladka, wpisy, nowe) {
  const numery = co => /seria \d+, dawka \d+/i.exec(co ?? '')?.[0].toLowerCase();
  const przed = wpisy.map(w => {
    const zmiany = { ...nowe };
    if (numery(w.co) && numery(w.co) === numery(zmiany.co)) delete zmiany.co;
    const stare = Object.fromEntries(Object.keys(zmiany).map(p => [p, w[p] ?? '']));
    zmien(zakladka, w.id, zmiany).catch(brakMiejsca);
    return [w.id, stare];
  });
  zamknij();
  pokazDymek('Zmieniono.', ['Cofnij', () => { przed.forEach(([id, stare]) => zmien(zakladka, id, stare)); pokazDymek('Cofnięto.'); }]);
}

/** Zwraca false, gdy formularz nie jest jednym z tutejszych. */
export async function wyslijFormularz(form) {
  const f = FORMULARZE[form.dataset.form];
  if (!f) return false;
  try { await f(new FormData(form), form.dataset); } catch (e) { if (!(e instanceof Blad)) throw e; bladOkna(e.message); }
  return true;
}

export function usunWpis(zakladka, id) {
  const w = wpis(zakladka, id), przywroc = usun(zakladka, id);
  zamknij();
  pokazDymek(`Usunięto: ${zakladka === 'waga' ? `waga ${kg(w.kg)}` : w.co}`, ['Cofnij', () => { przywroc(); pokazDymek('Przywrócono.'); }]);
}
export const otworzWpis = poprawiaj;
