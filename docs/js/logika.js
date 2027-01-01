// Czysta logika: daty, terminy, serie Cartrophenu, ochrona przed podwójną dawką i nakładanie kolejki na dane z arkusza.
// Nie zna ekranu, pamięci telefonu ani internetu. Terminy liczy tak samo jak formuły w zakładce Terminy.
import { CARTROPHEN, KAFELKI, KATEGORIE, NA_ZMIANE, OBJAWY, SERIA, kafelekRodzaju } from './config.js';

// ───────── Daty (tekst RRRR-MM-DD) ─────────

const DZIEN = 864e5, ms = d => Date.parse(`${d}T00:00:00Z`), tekst = x => new Date(x).toISOString().slice(0, 10);
export const jestDniem = d => /^\d{4}-\d\d-\d\d$/.test(d ?? '') && !Number.isNaN(ms(d)) && tekst(ms(d)) === d;
export const dodajDni = (d, n) => tekst(ms(d) + n * DZIEN);
export const roznicaDni = (od, doDnia) => Math.round((ms(doDnia) - ms(od)) / DZIEN);

/** Jak EDATE w arkuszu: 31 stycznia plus miesiąc to ostatni dzień lutego. */
export function dodajMiesiace(d, n) {
  const [r, m, dz] = d.split('-').map(Number), ostatni = new Date(Date.UTC(r, m + n, 0)).getUTCDate();
  return tekst(Date.UTC(r, m - 1 + n, Math.min(dz, ostatni)));
}

function pelneMiesiace(od, doDnia) {
  let n = 0;
  while (dodajMiesiace(od, n + 1) <= doDnia) n++;
  return n;
}

export const odmien = (n, jeden, kilka, wiele) => {
  const j = n % 10, s = n % 100;
  return `${n} ${n === 1 ? jeden : j > 1 && j < 5 && (s < 12 || s > 14) ? kilka : wiele}`;
};
const dni = n => odmien(n, 'dzień', 'dni', 'dni');
const MIESIACE = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października',
  'listopada', 'grudnia'];
const DNI_TYGODNIA = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
export const dataKrotka = d => (jestDniem(d) ? `${+d.slice(8)}.${d.slice(5, 7)}.${d.slice(0, 4)}` : String(d ?? ''));
export const dzienMiesiaca = d => `${+d.slice(8)} ${MIESIACE[+d.slice(5, 7) - 1]}`;
export const zDniemTygodnia = d => `${DNI_TYGODNIA[new Date(ms(d)).getUTCDay()]}, ${dzienMiesiaca(d)}`;
export const ileTemu = n => (n === 0 ? 'dziś' : n === 1 ? 'wczoraj' : `${dni(n)} temu`);

/** „za 5 dni”, „dziś”, „11 miesięcy po terminie”. */
export function kiedy(termin, dzis) {
  const n = roznicaDni(dzis, termin);
  if (n === 0) return 'dziś';
  if (n === 1) return 'jutro';
  if (n > 1) return `za ${dni(n)}`;
  const m = pelneMiesiace(termin, dzis);
  if (m >= 24) return `${odmien(Math.floor(m / 12), 'rok', 'lata', 'lat')} po terminie`;
  return `${m ? odmien(m, 'miesiąc', 'miesiące', 'miesięcy') : dni(-n)} po terminie`;
}

// ───────── Wpisy ─────────

const odNajnowszych = (a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0);
/** Od najnowszego. Przy tej samej dacie pierwszy jest wpis dodany później. */
export const uloz = wpisy => [...wpisy].reverse().sort(odNajnowszych);
export const wpisyRodzaju = (dane, rodzaj) => uloz((rodzaj === 'Waga' ? dane.waga
  : dane.rejestr.filter(w => w.rodzaj === rodzaj)).filter(w => jestDniem(w.data)));
export const objawy = dane => uloz(dane.rejestr.filter(w => w.kategoria === 'Objaw'));
export const osobaWpisu = w => /^Aplikacja: (.+)$/.exec(w.skad ?? '')?.[1] ?? null;

/** Cały Rejestr razem z wagą, od najnowszego. Wpisy bez dokładnego dnia są na końcu. */
export function wszystkieWpisy(dane) {
  const w = uloz([...dane.rejestr.map(x => ({ ...x, zakladka: 'rejestr' })), ...dane.waga.map(x => ({ ...x, zakladka: 'waga',
    kategoria: 'Waga' }))]);
  return [...w.filter(x => jestDniem(x.data)), ...w.filter(x => !jestDniem(x.data))];
}

/** Bez wielkich liter i polskich znaków, żeby „kal” znalazło „Kał”. */
export const uprosc = t => String(t).toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const trescWpisu = w => uprosc([w.kategoria, w.rodzaj, w.co, w.szczegoly, w.uwagi, w.placowka, w.skad, w.data, dataKrotka(w.data)]
  .filter(Boolean).join(' '));
/** Objaw o kale (też wpisany słowami, na przykład „Zmienny kolor kału”) należy również do kategorii „Kał”, razem z badaniami. */
const kategorieWpisu = w => [w.kategoria, w.kategoria === 'Objaw' && /\bkal(u|em|e)?\b/.test(uprosc(w.co)) && 'Kał'].filter(Boolean);
export const kategorieWpisow = dane => [...new Set(wszystkieWpisy(dane).flatMap(kategorieWpisu))].sort((a, b) => a.localeCompare(b, 'pl'));

/** Wpisy z danej kategorii, w których są wszystkie szukane słowa. Puste pole niczego nie odrzuca. */
export function szukajWpisow(wpisy, { szukaj = '', kategoria = '' }) {
  const slowa = uprosc(szukaj).split(/\s+/).filter(Boolean);
  return wpisy.filter(w => {
    const tresc = slowa.length ? trescWpisu(w) : '';
    return (!kategoria || kategorieWpisu(w).includes(kategoria)) && slowa.every(s => tresc.includes(s));
  });
}

/** Ostatnio używane preparaty, bez powtórzeń. */
export const preparaty = (dane, rodzaj, ile = 4) => [...new Set(wpisyRodzaju(dane, rodzaj).map(w => w.co).filter(Boolean))].slice(0, ile);

export const kg = n => `${new Intl.NumberFormat('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(n)} kg`;
export const liczbaZTekstu = t => { const n = Number(String(t).trim().replace(',', '.')); return String(t).trim() && Number.isFinite(n) ? n
  : null; };

// ───────── Objawy ─────────

/** Treść pola „Co”. „Inne” to jedyny objaw, który zamiast szczegółów do zaznaczenia ma opis. */
export const trescObjawu = ({ nazwa, szczegoly, opis }) => (nazwa === 'Inne' ? opis || nazwa
  : szczegoly.length ? `${nazwa}: ${szczegoly.join(', ')}` : nazwa);

/** Odwrotność: „Kał: luźny, krew” na części do okna. Szczegóły dopisane w arkuszu własnymi słowami też są na liście. */
export function czesciObjawu(co = '') {
  const o = OBJAWY.find(x => x.szczegoly.length && (co === x.nazwa || co.startsWith(`${x.nazwa}: `))), szczegoly = [];
  if (!o) return { nazwa: 'Inne', szczegoly, opis: co === 'Inne' ? '' : co };
  // Bez zwykłego podziału po przecinku, bo „czarny, smolisty” to jeden szczegół.
  for (let reszta = co.slice(o.nazwa.length + 2).trim(); reszta;) {
    const s = o.szczegoly.find(x => reszta === x || reszta.startsWith(`${x},`)) ?? reszta.split(',')[0];
    if (s.trim()) szczegoly.push(s.trim());
    reszta = reszta.slice(s.length + 1).trim();
  }
  return { nazwa: o.nazwa, szczegoly, opis: '' };
}

// ───────── Cartrophen ─────────

export const opisCartrophenu = ({ seria, dawka }) => `Cartrophen Vet, seria ${seria}, dawka ${dawka}`;
export function numerDawki(co) {
  const m = /seria (\d+), dawka (\d+)/i.exec(co ?? '');
  return m ? { seria: +m[1], dawka: +m[2] } : null;
}

/** Numer serii i dawki dla wpisu z danego dnia. */
export function nastepnaDawka(dane, data) {
  const ostatni = wpisyRodzaju(dane, CARTROPHEN).find(w => w.data <= data && numerDawki(w.co));
  if (!ostatni) return { seria: 1, dawka: 1 };
  const { seria, dawka } = numerDawki(ostatni.co);
  return dawka < SERIA.dawek && roznicaDni(ostatni.data, data) <= SERIA.przerwa ? { seria, dawka: dawka + 1 }
    : { seria: seria + 1, dawka: 1 };
}

/** W trakcie serii: kiedy i która dawka jest następna. Poza serią null, wtedy liczy się termin z arkusza. */
function trwajacaSeria(dane, dzis) {
  const ostatni = wpisyRodzaju(dane, CARTROPHEN)[0], nr = ostatni && numerDawki(ostatni.co);
  if (!nr || nr.dawka >= SERIA.dawek || roznicaDni(ostatni.data, dzis) > SERIA.przerwa) return null;
  return { nast: dodajDni(ostatni.data, SERIA.co), dawka: nr.dawka + 1 };
}

// ───────── Terminy ─────────

/** Ostatni wpis i termin z odstępu. Dla rzeczy robionych na zmianę liczy się ta, która była później. Tak samo liczy arkusz. */
function zOdstepu(dane, t, ostatnio) {
  const para = NA_ZMIANE[t.co], drugie = para && wpisyRodzaju(dane, para.drugie)[0]?.data;
  const liczySieDrugie = drugie && (drugie > (ostatnio ?? '') || (para.remis && drugie === ostatnio));
  const od = liczySieDrugie ? drugie : ostatnio;
  const nast = od && t.miesiace ? dodajMiesiace(od, liczySieDrugie ? Math.trunc(t.miesiace / 2) : t.miesiace) : null;
  return { od, nast };
}

export function terminy(dane, dzis) {
  return dane.terminy.map(t => {
    const ostatnio = wpisyRodzaju(dane, t.co)[0]?.data ?? null, seria = t.co === CARTROPHEN ? trwajacaSeria(dane, dzis) : null;
    const odstep = zOdstepu(dane, t, ostatnio);
    const nast = seria?.nast ?? (t.recznie && t.recznie > (odstep.od ?? '') ? t.recznie : odstep.nast);
    const zostalo = nast ? roznicaDni(dzis, nast) : null;
    const status = !nast ? 'brak' : zostalo < 0 ? 'po' : zostalo <= t.prog ? 'wkrotce' : 'ok';
    return { co: t.co, ostatnio, nast, dni: zostalo, status, dawka: seria?.dawka ?? null, kiedy: nast ? kiedy(nast, dzis) : 'brak daty' };
  });
}

const WAGA_STANU = { po: 3, wkrotce: 2, ok: 1, brak: 0 };

function stanKafelka(k, dane, wszystkie, dzis) {
  const wpisy = k.id === 'objaw' ? objawy(dane).filter(w => jestDniem(w.data)) : uloz(k.rodzaje.flatMap(r => wpisyRodzaju(dane, r)));
  const termin = wszystkie.filter(t => k.rodzaje.includes(t.co)).sort((a, b) => WAGA_STANU[b.status] - WAGA_STANU[a.status]
    || a.dni - b.dni)[0];
  return { ...k, ostatnio: wpisy[0]?.data ?? null, dzisiaj: wpisy[0]?.data === dzis, status: termin?.status ?? 'brak',
    kiedy: termin?.kiedy, dawka: termin?.dawka };
}

/** Wszystko, co pokazuje ekran główny. */
export function ekranGlowny(dane, dzis) {
  const wszystkie = terminy(dane, dzis), przyszle = wszystkie.filter(t => t.dni !== null && t.dni >= 0).sort((a, b) => a.dni - b.dni);
  const najblizej = przyszle[0] ?? null, maKafelek = t => kafelekRodzaju(t.co)?.rodzaje.length === 1;
  const kolejnosc = { po: 0, wkrotce: 1, brak: 2 };
  return {
    najblizej,
    kafelki: KAFELKI.map(k => stanKafelka(k, dane, wszystkie, dzis)),
    // „Brak daty” dotyczy tylko rzeczy, których nigdy nie zapisano. Zrobione i bez odstępu są po prostu gotowe.
    pozostale: wszystkie.filter(t => t !== najblizej && !maKafelek(t) && t.status in kolejnosc && !(t.status === 'brak' && t.ostatnio))
      .sort((a, b) => kolejnosc[a.status] - kolejnosc[b.status]),
    wPorzadku: przyszle.filter(t => t.status === 'ok' && t !== najblizej),
  };
}

// ───────── Nowy wpis ─────────

/** Gotowy wpis dla rodzaju: preparat jak ostatnio, a w Cartrophenie kolejny numer dawki. */
export function nowyWpis(dane, rodzaj, data) {
  const k = kafelekRodzaju(rodzaj), ostatni = wpisyRodzaju(dane, rodzaj)[0];
  const co = rodzaj === CARTROPHEN ? opisCartrophenu(nastepnaDawka(dane, data)) : k?.preparat ? ostatni?.co || rodzaj : k?.co ?? rodzaj;
  return { data, kategoria: k?.kategoria ?? ostatni?.kategoria ?? KATEGORIE[rodzaj] ?? 'Wizyta', rodzaj, co };
}

/** Najbliższy wpis tego rodzaju, jeśli nowy byłby za wcześnie. Granicą jest połowa odstępu z zakładki Terminy. */
export function zaWczesnie(dane, rodzaj, data) {
  if (rodzaj === 'Waga') return null;
  const blisko = wpisyRodzaju(dane, rodzaj).map(w => ({ wpis: w, dni: roznicaDni(w.data, data) })).sort((a,
    b) => Math.abs(a.dni) - Math.abs(b.dni))[0];
  if (!blisko) return null;
  const m = dane.terminy.find(t => t.co === rodzaj)?.miesiace;
  const granica = rodzaj === CARTROPHEN ? SERIA.zaWczesnie : m ? roznicaDni(data, dodajMiesiace(data, m)) / 2 : 1;
  return Math.abs(blisko.dni) < granica ? blisko : null;
}

export function pytanieOPodwojna({ wpis, dni: n }, data, dzis) {
  const kto = osobaWpisu(wpis), autor = kto ? `dodał(a) ${kto}` : `źródło: ${wpis.skad || 'arkusz'}`;
  const od = roznicaDni(wpis.data, dzis);
  if (n < 0) return `Jest już wpis z ${dataKrotka(wpis.data)}, ${autor}. Zapisać mimo to?`;
  return `Ostatnio ${data === dzis || od < 31 ? ileTemu(od) : dataKrotka(wpis.data)}, ${autor}. Zapisać mimo to?`;
}

// ───────── Kolejka nałożona na dane z arkusza ─────────

/** Nowy wpis jest nowszy od poprzednich, więc ręczna data przestaje obowiązywać. Tak samo robi skrypt w arkuszu. */
function zdejmijRecznyTermin(d, rodzaj, wpis) {
  const t = d.terminy.find(x => x.co === rodzaj);
  if (!t?.recznie || wpisyRodzaju(d, rodzaj).some(w => w.id !== wpis.id && w.data >= wpis.data)) return;
  t.odlozony = { id: wpis.id, data: t.recznie };
  t.recznie = null;
}

function oddajRecznyTermin(d, id) {
  const t = d.terminy.find(x => x.odlozony?.id === id);
  if (!t) return;
  t.recznie ??= t.odlozony.data;
  t.odlozony = null;
}

/** Dane z arkusza razem ze zmianami, które jeszcze czekają na wysłanie. Niczego nie zmienia w podanych obiektach. */
export function naloz(serwer, kolejka) {
  const d = { ...serwer, rejestr: serwer.rejestr.map(w => ({ ...w })), waga: serwer.waga.map(w => ({ ...w })),
    terminy: serwer.terminy.map(t => ({ ...t })), plan: serwer.plan?.map(w => ({ ...w })) ?? null,
    alerty: serwer.alerty?.map(w => ({ ...w })) ?? null, leki: serwer.leki?.map(w => ({ ...w })) ?? null };
  for (const z of kolejka) {
    const lista = d[z.zakladka];
    if (!lista) continue; // w arkuszu nie ma jeszcze tej zakładki, na przykład „Plan dzienny”
    const i = lista.findIndex(w => w.id === z.id);
    if (z.op === 'dodaj' || z.op === 'przywroc') {
      if (i >= 0) continue;
      const wpis = { skad: `Aplikacja: ${z.osoba}`, ...z.pola, id: z.id, czeka: true };
      lista.push(wpis);
      if (['rejestr', 'waga'].includes(z.zakladka)) zdejmijRecznyTermin(d, z.zakladka === 'waga' ? 'Waga' : wpis.rodzaj, wpis);
    } else if (i >= 0 && z.op === 'zmien') Object.assign(lista[i], { [z.pole]: z.jest, czeka: true });
    else if (i >= 0 && z.op === 'usun') { lista.splice(i, 1); oddajRecznyTermin(d, z.id); }
  }
  return d;
}
