// Wspólne narzędzia testów: klikanie, okna, porównywanie wyników i zmyślony arkusz do prób.
export const cz = ms => new Promise(r => setTimeout(r, ms));
export const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
export const tekst = s => (typeof s === 'string' ? q(s) : s)?.textContent.replace(/\s+/g, ' ').trim() ?? null;
export async function klik(s, ms = 30) {
  const e = typeof s === 'string' ? q(s) : s;
  if (!e) throw new Error(`Brak ${s}`);
  e.click(); await cz(ms);
}
export const kafelek = id => q(`.kafelek[data-id="${id}"]`);
export const dymek = napis => { const b = qa('#dymek button').find(x => x.textContent === napis);
  if (!b) throw new Error(`Brak w dymku: ${napis}`); return b; };
export const wyslij = async (ms = 40) => { q('#okno form').requestSubmit(); await cz(ms); };
export const wybierz = async (nazwa, wartosc) => klik(`#okno [name="${nazwa}"][value="${wartosc}"]`);
export const zmienObjaw = async nazwa => { const p = q('#okno [name=objaw]'); p.value = nazwa;
  p.dispatchEvent(new Event('change', { bubbles: true })); await cz(20); };
export const idz = async h => { location.hash = h; await cz(40); };
export async function doskutku(warunek, opis, ms = 20000) {
  for (const koniec = Date.now() + ms; !warunek();) { if (Date.now() > koniec) throw new Error(`Nie doczekano się: ${opis}`); await cz(15);
    }
}
export const wszystkie = [];
export function wyniki(dzial) {
  const w = wszystkie;
  const ok = (n, jest, ma) => {
    const z = JSON.stringify(jest) === JSON.stringify(ma);
    w.push(`${z ? 'OK  ' : 'BŁĄD'} ${dzial}: ${n}${z ? '' : ` – jest ${JSON.stringify(jest)}, miało być ${JSON.stringify(ma)}`}`);
  };
  return { w, ok };
}

const d = t => new Date(`${t}T00:00:00+0${/-(0[4-9]|10)-/.test(t) ? 2 : 1}:00`); // północ w Warszawie, wystarczy do prób
/** Wyniki są zmyślone. Badania krwi celowo nie stoją po kolei, a pierwsze zrobiło inne laboratorium. */
function zmysloneWyniki() {
  const n = (v, widac) => ({ v, widac }), pdf = nr => ({ v: 'otwórz', u: `https://drive.google.com/file/d/${nr}/view` });
  const krew = (nazwa, jedn, od, doIlu, ...wyniki) => [nazwa, jedn, od, doIlu, '=OSTATNI', '=OCENA', '=SPARKLINE', ...wyniki];
  return {
    Krew: [['Wyniki krwi'], ['Opis nad tabelą.'], [],
      ['Parametr', 'Jednostka', 'Norma od', 'Norma do', 'Ostatni wynik', 'Ocena ostatniego', 'Przebieg', d('2026-02-01'), d('2026-12-01'),
        d('2026-08-15')],
      ['Laboratorium', '', '', '', '', '', '', 'Inne, zlec. 1', 'Vetlab C3', 'Vetlab B2'],
      ['Dokument', '', '', '', '', '', '', pdf('k1'), pdf('k3'), 'brak skanu'], ['Morfologia'],
      krew('Leukocyty (WBC)', 'G/l', n(6, '6,00'), n(12, '12,00'), n(5, '5,00'), n(5.5, '5,50'), n(13, '13,00')),
      krew('Płytki (PLT)', 'G/l', n(150, '150'), n(500, '500'), n(120, '120'), n(150, '150'), ''), ['Nerki'],
      krew('Kreatynina', 'mg/dl', n(0.4, '0,400'), n(1.5, '1,500'), n(1, '1,000'), n(1.2, '1,200'), n(1.1, '1,100')),
      krew('Bilirubina', 'mg/dl', n(0.001, '0,001'), n(0.269, '0,269'), '<0,15', n(0.2, '0,200'), n(0.1, '0,100')),
      krew('Żelazo (tylko inne)', 'µg/dl', '', '', n(200, '200'), '', ''), [], ['Uwaga pod tabelą krwi.']],
    Mocz: [['Wyniki moczu'], [], [], ['Data', 'Nr badania', 'Ciężar właściwy', 'Białko (g/l)', 'Wałeczki i inne', 'Dokument'],
      [d('2026-06-01'), 'M1', n(1.04, '1,040'), '0,3 (+)', 'brak', pdf('m1')],
      [d('2026-12-01'), 'M2', n(1.045, '1,045'), '+/-', 'pojedyncze wałeczki i krople', pdf('m2')], [], [], ['Uwaga pod tabelą moczu.']],
    'Kał': [['Wyniki kału'], [], [], ['Data', 'Nr badania', 'Pasożyty', 'Giardia', 'Uwagi', 'Dokument'],
      [d('2026-05-01'), '', 'ujemny', 'dodatni', '', ''], [d('2026-11-01'), '777', 'ujemny', 'ujemny', 'Wydany 3.11.', pdf('s2')]],
  };
}

/** Wiersze do zakładki „Ankieta LOAD”. Pytania są zmyślone, bo prawdziwych nie wolno publikować. Ostatni wiersz to uwaga pod tabelą. */
export const zmyslonePytania = () => [...Array.from({ length: 13 }, (_, i) => [String(i + 1), i < 5 ? 'Część A' : 'Część B',
  `Zmyślone pytanie ${i + 1}?`, ...['zero', 'jeden', 'dwa', 'trzy', 'cztery'].map(o => `${o} (${i + 1})`)]), ['Zmyślona uwaga.']];

/** Zmyślony arkusz o takim samym układzie jak prawdziwy. „Dziś” w testach to 10.03.2027. */
export const DZIS = '2027-03-10';
export function zmyslonyArkusz() {
  const wpis = (data, kat, rodzaj, co, szcz = '', skad = 'Stary rejestr') => [d(data), kat, rodzaj, co, szcz, '', '', '', skad, ''];
  const termin = (nr, co, mies, recznie = '', prog = '$B$3') => [co, `=B${nr}`, mies, recznie && d(recznie), `=E${nr}`, `=F${nr}`,
    `=IF($E${nr}="";"brak daty";IF($F${nr}<0;"po terminie";IF($F${nr}<=${prog};"wkrótce";"w porządku")))`, 'uwagi'];
  return {
    ...zmysloneWyniki(),
    Rejestr: [['Rejestr zdarzeń'], ['Opis'], [],
      ['Data', 'Kategoria', 'Rodzaj (do terminów)', 'Co', 'Szczegóły i wynik', 'Placówka, osoba', 'Dokument', 'Koszt (zł)', 'Skąd wpis',
      'Do sprawdzenia'],
      wpis('2026-03-20', 'Szczepienie', 'Szczepienie: leptospiroza', 'Szczepionka L'),
        wpis('2026-04-20', 'Szczepienie', 'Szczepienie: wścieklizna', 'Szczepionka R', 'Seria A1.'),
      wpis('2026-08-10', 'Odrobaczanie', 'Odrobaczanie', 'Tabletka B'),
        wpis('2026-09-01', 'Kleszcze i pchły', 'Kleszcze i pchły', 'Preparat A 80 mg'),
      wpis('2026-11-02', 'Pielęgnacja', 'Pazury', 'Obcięcie pazurów'), wpis('2026-12-01', 'Krew', 'Badanie krwi', 'Morfologia'),
      wpis('2027-02-10', 'Stawy: leki', 'Cartrophen', 'Cartrophen Vet 0,6 ml, seria 4, dawka 1'),
        wpis('2027-02-17', 'Stawy: leki', 'Cartrophen', 'Cartrophen Vet, seria 4, dawka 2'),
      wpis('2027-02-24', 'Stawy: leki', 'Cartrophen', 'Cartrophen Vet, seria 4, dawka 3'),
        wpis('2027-03-01', 'Objaw', '', 'Zmienny kolor kału')],
    Waga: [['Waga'], ['Opis'], [], ['Data', 'Waga (kg)', 'Zmiana (kg)', 'Skąd', 'Uwagi'], [d('2026-10-01'), 21, '', 'Karta wizyty', ''],
      [d('2027-01-05'), 20.5, 'R1C1=RC2-R[-1]C2', 'Opiekun', ''], [d('2027-02-20'), 20, 'R1C1=RC2-R[-1]C2', 'Opiekun', ''],
        ...Array.from({ length: 8 }, () => ['', '', 'R1C1=RC2-R[-1]C2', '', ''])],
    Terminy: [['Co i kiedy zrobić'], ['Opis'], ['Ostrzegaj na tyle dni wcześniej:', 30], [],
      ['Co', 'Ostatnio', 'Co ile miesięcy', 'Termin wpisany ręcznie', 'Następny termin', 'Dni do terminu', 'Status', 'Podstawa i uwagi'],
      termin(6, 'Szczepienie: wścieklizna', 12, '', 'MAX($B$3;60)'), termin(7, 'Szczepienie: leptospiroza', 12, '2027-03-15'),
        termin(8, 'Kleszcze i pchły', 1), termin(9, 'Odrobaczanie', 6),
      termin(10, 'Badanie krwi', 6), termin(11, 'Cartrophen', 6), termin(12, 'Echo serca', ''), termin(13, 'Pazury', 2),
        termin(14, 'Waga', 1), termin(15, 'Abonament', '', '2026-04-14')],
    Instrukcja: [['Jak prowadzić bazę'], [], ['Kategorie', 'Rodzaje (do terminów)'], ['Szczepienie', 'Szczepienie: wścieklizna'],
      ['Krew', 'Pazury'], ['Objaw', '']],
    'Karta Filipa': [['Filip: karta zdrowia'], ['Opis karty.'], [], ['Dane'], ['Imię', 'Filip'], ['Ważne przy każdej wizycie'],
      ['Nie podawać', 'Lek X'], ['Terminy'], ['W ciągu 30 dni', 'nic']],
    Kontakty: [['Lekarze'], [], ['Placówka', 'Osoby', 'Zakres', 'Adres', 'Telefon', 'E-mail, panel'],
      ['Przychodnia Testowa', 'lek. wet. Test', 'Ogólnie', 'ul. Próbna 1', '111 222 333, 444 555 666', 'test@example.com, panel.example']],
  };
}
