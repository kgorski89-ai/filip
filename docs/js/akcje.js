// Zapisywanie: co się dzieje po dotknięciu kafelka, „Zapisz” w oknie, „Zmień”, „Cofnij” i „Usuń”.
import { KAFELKI, SZCZEPIENIA, WAGA } from './config.js';
import { dane, dodaj, dzis, usun, wpis, zmien } from './dane.js';
import { Blad, dzienZ, notatkaZ, tekst } from './formularze.js';
import { wstaw } from './html.js';
import { czesciObjawu, jestDniem, kg, liczbaZTekstu, nowyWpis, numerDawki, pytanieOPodwojna, trescObjawu, wpisyRodzaju, zaWczesnie }
  from './logika.js';
import { dolaczZdjecia, noweOknoZdjec, oznaczZdjecia, wybraneZdjecia } from './akcje-zdjec.js';
import { brakMiejsca, otworz, pokazDymek, zamknij, zapytaj } from './okno.js';
import { zdjeciaWpisu } from './pamiec-zdjec.js';
import { oknoDnia, oknoGroomera, oknoObjawu, oknoSzczepienia, oknoWagi, oknoWpisu, szczegolyObjawu } from './widoki/okna.js';

// ───────── Zapis z dymkiem ─────────

/** „poCofnieciu” może oddać własne zdanie do dymka. Zwraca ID nowych wpisów. */
export function zapisz(zakladka, wpisy, opis, poCofnieciu) {
  const { id, gotowe } = dodaj(zakladka, ...wpisy);
  gotowe.catch(brakMiejsca);
  zamknij();
  const dzien = wpisy[0].data === dzis() ? 'Zapisano dziś' : 'Zapisano';
  pokazDymek(`${dzien}: ${opis}`, ['Zmień', () => poprawiaj(zakladka, ...id)], ['Cofnij', () => {
    id.forEach(i => usun(zakladka, i));
    pokazDymek(poCofnieciu?.() ?? 'Cofnięto.');
  }]);
  return id;
}

function poprawiaj(zakladka, ...id) {
  const wpisy = id.map(i => wpis(zakladka, i)).filter(Boolean);
  noweOknoZdjec(false);
  if (wpisy.length > 1) otworz(oknoDnia(dzis(), wpisy));
  else if (wpisy.length) otworz(oknoWpisu(dane(), dzis(), zakladka, wpisy[0], zdjeciaWpisu(wpisy[0])));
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
  const teraz = Date.now(), powtorka = [co, null].includes(ostatnieDotkniecie.co) && teraz - ostatnieDotkniecie.kiedy < 1000;
  ostatnieDotkniecie = { co, kiedy: teraz };
  return powtorka;
}
/** Przez sekundę żaden kafelek niczego nie zapisze. Potrzebne, gdy kafelki przesuwają się pod palec. */
export function ominDrugieDotkniecie() { ostatnieDotkniecie = { co: null, kiedy: Date.now() }; }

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
export function wybierzObjaw(nazwa) { noweOknoZdjec(true); otworz(oknoObjawu(dzis(), nazwa)); }
/** Inny objaw na liście w poprawianym wpisie. Po powrocie do poprzedniego wracają jego szczegóły. */
export function zmienObjaw(form, nazwa) {
  const jest = czesciObjawu(wpis('rejestr', form.dataset.id)?.co);
  wstaw(form.querySelector('[data-objaw]'), szczegolyObjawu(nazwa === jest.nazwa ? jest : { nazwa }));
}

// ───────── Formularze ─────────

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

/** Data wpisana w arkuszu słowami zostaje, dopóki ktoś nie wybierze dnia. */
function poprawionyDzien(f, w) {
  const bezDnia = w.data && !jestDniem(w.data) && !f.get('data') && f.get('kiedy') === 'inny';
  return bezDnia ? w.data : dzienZ(f, SZCZEPIENIA.includes(w.rodzaj) ? NUMER_POTRZEBNY : undefined);
}
/** Podwójna spacja ze starego wpisu nie jest zmianą. */
export function poprawionyTekst(f, w, pole) {
  const nowy = tekst(f.get(pole));
  return nowy === tekst(w[pole]) ? w[pole] ?? '' : nowy;
}
/** Wymienia same numery, żeby nie zgubić dopisków takich jak „0,6 ml”. */
function poprawionyNumer(f, w) {
  const byl = numerDawki(w.co), seria = numerZ(f, 'seria', 'Seria'), dawka = numerZ(f, 'dawka', 'Dawka');
  return byl.seria === seria && byl.dawka === dawka ? w.co : w.co.replace(/seria \d+, dawka \d+/i, `seria ${seria}, dawka ${dawka}`);
}

function objawZ(f, nazwa, zeZdjeciem) {
  const objaw = { nazwa, szczegoly: f.getAll('szczegol'), opis: tekst(f.get('opis')) };
  if (nazwa === 'Inne' && !objaw.opis && !zeZdjeciem) throw new Blad('Napisz krótko, co się dzieje, albo dodaj zdjęcie.');
  return objaw;
}
/** Te same szczegóły w innej kolejności, na przykład wpisane w arkuszu, nie są zmianą. */
function poprawionyObjaw(f, w, zeZdjeciem) {
  const porownaj = o => JSON.stringify([o.nazwa, [...o.szczegoly].sort(), tekst(o.opis)]);
  const jest = objawZ(f, f.get('objaw'), zeZdjeciem || w.co === 'Inne');
  return porownaj(jest) === porownaj(czesciObjawu(w.co)) ? w.co : trescObjawu(jest);
}

export const FORMULARZE_WPISOW = {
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
    const zdjecia = wybraneZdjecia(), data = dzienZ(f), co = trescObjawu(objawZ(f, nazwa, zdjecia.length > 0));
    const w = { data, kategoria: 'Objaw', rodzaj: '', co, szczegoly: notatkaZ(f, 'szczegoly'), sprawdz: f.get('sprawdz') ? 'tak' : '' };
    const [id] = zapisz('rejestr', [w], co);
    dolaczZdjecia(id, zdjecia, f.has('wrazliwe'));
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
    const w = wpis(zakladka, id), zdjecia = wybraneZdjecia(), nowe = { data: poprawionyDzien(f, w) }, objaw = w.kategoria === 'Objaw';
    if (zakladka === 'waga') Object.assign(nowe, { kg: wagaZ(f), uwagi: notatkaZ(f, 'uwagi') });
    else {
      nowe.co = objaw ? poprawionyObjaw(f, w, zdjecia.length + zdjeciaWpisu(w).length > 0)
        : f.has('seria') ? poprawionyNumer(f, w) : poprawionyTekst(f, w, 'co');
      if (!nowe.co) throw new Blad('Pole „Co” nie może być puste.');
      nowe.szczegoly = notatkaZ(f, 'szczegoly');
      if (f.has('placowka')) nowe.placowka = poprawionyTekst(f, w, 'placowka');
      // W arkuszu może tu być coś więcej niż „tak”, więc zaznaczonego pola nie nadpisujemy.
      if (!SZCZEPIENIA.includes(w.rodzaj)) nowe.sprawdz = f.get('sprawdz') ? w.sprawdz || 'tak' : '';
    }
    popraw(zakladka, [w], nowe, objaw ? { zdjecia, wrazliwe: f.has('wrazliwe') } : null);
  },
  dzien(f, { id }) {
    popraw('rejestr', id.split(' ').map(i => wpis('rejestr', i)).filter(Boolean),
      { data: dzienZ(f), sprawdz: f.get('sprawdz') ? 'tak' : '' });
  },
};

/** Zmienia wpis i zwraca funkcję, która oddaje poprzednie wartości. */
export function zmienZCofnieciem(zakladka, w, nowe) {
  const stare = Object.fromEntries(Object.keys(nowe).map(p => [p, w[p] ?? '']));
  zmien(zakladka, w.id, nowe).catch(brakMiejsca);
  return () => zmien(zakladka, w.id, stare);
}

/** „objaw” to zdjęcia dodane w oknie i to, czy zdjęcia wpisu mają być rozmazane. */
export function popraw(zakladka, wpisy, nowe, objaw) {
  const cofnij = wpisy.map(w => zmienZCofnieciem(zakladka, w, nowe));
  if (objaw) {
    cofnij.push(oznaczZdjecia(wpisy[0].id, objaw.wrazliwe));
    if (objaw.zdjecia.length) cofnij.push(dolaczZdjecia(wpisy[0].id, objaw.zdjecia, objaw.wrazliwe));
  }
  zamknij();
  pokazDymek(objaw?.zdjecia.length ? 'Zapisano ze zdjęciem.' : 'Zmieniono.', ['Cofnij', () => {
    cofnij.forEach(f => f()); pokazDymek('Cofnięto.');
  }]);
}

export function usunWpis(zakladka, id) {
  const w = wpis(zakladka, id), przywroc = usun(zakladka, id);
  zamknij();
  const opis = zakladka === 'waga' ? `waga ${kg(w.kg)}` : w.co ?? w.nazwa;
  pokazDymek(`Usunięto: ${opis}`, ['Cofnij', () => { przywroc(); pokazDymek('Przywrócono.'); }]);
}
export const otworzWpis = poprawiaj;
