// Logika apteczki: który lek Filip teraz dostaje, co jest w domu, czego nie podawać i co było wcześniej.
// Nie zna ekranu, pamięci telefonu ani internetu. Zakładka „Leki i suplementy” opisuje lek, a o tym, czy jest teraz podawany, decyduje
// plan dnia. Dzięki temu po zmianie planu nie trzeba poprawiać apteczki.
import { APTECZKA } from './config.js';
import { dataKrotka, dodajDni, jestDniem, odmien, uloz, uprosc } from './logika.js';
import { obowiazuje, okres, sezonowa } from './plan.js';

const NIE = 'nie', RODZAJE_PLANU = /^(lek|suplement)/;
const leki = dane => dane.leki ?? [];
const pozycjePlanu = dane => (dane.plan ?? []).filter(x => RODZAJE_PLANU.test(uprosc(x.rodzaj ?? '')));

// ───────── Nazwy ─────────

/** Nazwa bez dawki i dopisków: „Lek A 40 mg” i „Lek A (tabletka)” to ten sam lek. */
export const rdzen = nazwa => uprosc(nazwa ?? '').trim().split(/\s*[(,;:]|\s+\d/)[0].trim();

/**
 * Karta leku o podanej nazwie. Najpierw ta sama nazwa, potem karta ogólniejsza („Cartrophen” dla „Cartrophen Vet”), a na końcu
 * dokładniejsza („Zioła w kroplach” dla „Zioła”), ale tylko wtedy, gdy jest jedna. Lepiej nie dopasować niż pomylić leki.
 */
export function kartaLeku(karty, nazwa) {
  const szukana = rdzen(nazwa);
  if (!szukana) return null;
  const taka = karty.find(w => uprosc(w.nazwa ?? '').trim() === uprosc(nazwa).trim()) ?? karty.find(w => rdzen(w.nazwa) === szukana);
  if (taka) return taka;
  const ogolne = karty.filter(w => rdzen(w.nazwa) && szukana.startsWith(`${rdzen(w.nazwa)} `));
  if (ogolne.length) return ogolne.reduce((a, b) => (rdzen(b.nazwa).length > rdzen(a.nazwa).length ? b : a));
  const dokladne = karty.filter(w => rdzen(w.nazwa).startsWith(`${szukana} `));
  return dokladne.length === 1 ? dokladne[0] : null;
}

// ───────── Status i zapas ─────────

const statusO = id => APTECZKA.statusy.find(s => s.id === id);
/** Status z arkusza. Tekst spoza listy, na przykład „seria do ustalenia”, trafia do „Do potwierdzenia” razem ze swoją treścią. */
export function statusZArkusza(w) {
  const s = APTECZKA.statusy.find(x => uprosc(w.status ?? '').trim().startsWith(x.poczatek));
  return s ?? { ...statusO('niepewne'), obcy: w.status ?? '' };
}
export const wDomu = w => ['tak', 't', 'true', 'prawda', 'x', 'jest'].includes(uprosc(w.wDomu ?? '').trim());

/** „12” to „12 sztuk”, a „pół butelki” zostaje bez zmian. */
export const ileSztuk = w => { const t = String(w.sztuk ?? '').trim();
  return /^\d+$/.test(t) ? odmien(Number(t), 'sztuka', 'sztuki', 'sztuk') : t; };

/** Termin ważności: „po” jest po terminie, „wk” kończy się wkrótce. Data wpisana słowami jest pokazana, ale nieoceniona. */
export function waznosc(w, dzis) {
  if (!w.waznosc) return null;
  const d = dataKrotka(w.waznosc);
  if (!jestDniem(w.waznosc)) return { stan: '', tekst: `ważne do: ${d}` };
  if (w.waznosc < dzis) return { stan: 'po', tekst: `po terminie ważności: ${d}` };
  return w.waznosc <= dodajDni(dzis, APTECZKA.przed) ? { stan: 'wk', tekst: `kończy się termin ważności: ${d}` }
    : { stan: '', tekst: `ważne do ${d}` };
}

/** Ta sama ilość o kilku porach jest podana raz: „1 kapsułka (12.00, 20.00)”. */
function dawki(pozycje) {
  const wg = new Map();
  pozycje.forEach(x => wg.set(x.ilosc ?? '', [...(wg.get(x.ilosc ?? '') ?? []), x.pora].filter(Boolean)));
  const poKolei = pory => [...new Set(pory)].sort((a, b) => a.localeCompare(b, 'pl', { numeric: true })).join(', ');
  return [...wg].map(([ile, pory]) => [ile, pory.length && `(${poKolei(pory)})`].filter(Boolean).join(' ')).filter(Boolean).join(', ');
}

/**
 * Lek razem z tym, co wynika z planu. „Nie podawać” z arkusza zawsze wygrywa. Lek z dzisiejszego planu jest podawany, a „aktualne”
 * w arkuszu nic już nie znaczy, gdy w planie ten lek się skończył albo czeka na sezon.
 */
function ocen(w, pozycje, dzis) {
  const zapisany = statusZArkusza(w), teraz = pozycje.filter(x => obowiazuje(x, dzis, dzis));
  const nieaktualny = !w.status || zapisany.id === 'teraz';
  const zPlanu = zapisany.id === NIE ? null : teraz.length ? 'teraz' : pozycje.length && nieaktualny
    ? pozycje.some(sezonowa) ? 'sezon' : 'dawniej' : null;
  return { w, status: zPlanu ? statusO(zPlanu) : zapisany, wPlanie: teraz.length > 0, dawka: dawki(teraz),
    domu: wDomu(w), zapas: wDomu(w) ? { ile: ileSztuk(w), waznosc: waznosc(w, dzis) } : null };
}

function wszystkie(dane, dzis) {
  const karty = leki(dane), wg = new Map(karty.map(w => [w, []])), bezKarty = new Map();
  for (const x of pozycjePlanu(dane)) {
    const w = kartaLeku(karty, x.nazwa);
    if (w) wg.get(w).push(x);
    else if (x.nazwa && obowiazuje(x, dzis, dzis)) bezKarty.set(rdzen(x.nazwa), [...(bezKarty.get(rdzen(x.nazwa)) ?? []), x]);
  }
  return { lista: karty.map(w => ocen(w, wg.get(w), dzis)).sort((a, b) => (a.w.nazwa ?? '').localeCompare(b.w.nazwa ?? '', 'pl')),
    bezKarty: [...bezKarty.values()].map(p => ({ nazwa: p[0].nazwa, rodzaj: p[0].rodzaj, dawka: dawki(p) })) };
}

// ───────── Ekran ─────────

/** Podział na ekran: najpierw to, co ważne od razu, a „reszta” dopiero po „Pokaż wszystko”. Każdy lek jest w jednym miejscu. */
export function apteczka(dane, dzis) {
  const { lista, bezKarty } = wszystkie(dane, dzis), jest = id => x => x.status.id === id;
  const teraz = lista.filter(jest('teraz')), nie = lista.filter(jest(NIE));
  const inne = lista.filter(x => !teraz.includes(x) && !nie.includes(x)), reszta = inne.filter(x => !x.domu);
  return { teraz, bezKarty, nie, wDomu: inne.filter(x => x.domu), ileReszty: reszta.length,
    reszta: APTECZKA.statusy.map(s => ({ napis: s.napis, lista: reszta.filter(jest(s.id)) })).filter(g => g.lista.length) };
}

const tresc = ({ w, status }) => uprosc([w.nazwa, w.poCo, w.dawka, w.kiedy, w.status, status.napis, w.uwagi, w.rodzaj, w.ostrzezenia]
  .filter(Boolean).join(' '));
export function szukajLekow(dane, dzis, szukaj) {
  const slowa = uprosc(szukaj).split(/\s+/).filter(Boolean);
  return wszystkie(dane, dzis).lista.filter(x => slowa.every(s => tresc(x).includes(s)));
}

/** Wszystko o jednym leku, także podania z Rejestru i okresy z planu, od najnowszych. Objaw z nazwą leku nie jest podaniem. */
export function lek(dane, id, dzis) {
  const karty = leki(dane), w = karty.find(x => x.id === id);
  if (!w) return null;
  const pozycje = pozycjePlanu(dane).filter(x => kartaLeku(karty, x.nazwa) === w);
  const podania = uloz((dane.rejestr ?? []).filter(x => x.kategoria !== 'Objaw' && (kartaLeku(karty, x.co)
    ?? (x.rodzaj && karty.find(k => rdzen(k.nazwa) === rdzen(x.rodzaj)))) === w));
  const okresy = new Map();
  pozycje.filter(x => x.od || x.do).forEach(x => okresy.set(okres(x), [...(okresy.get(okres(x)) ?? []), x]));
  const poczatek = ([, p]) => (jestDniem(p[0].od) ? p[0].od : '');
  return { ...ocen(w, pozycje, dzis), podania,
    okresy: [...okresy].sort((a, b) => poczatek(b).localeCompare(poczatek(a))).map(([kiedy, p]) => ({ kiedy, dawka: dawki(p) })) };
}
