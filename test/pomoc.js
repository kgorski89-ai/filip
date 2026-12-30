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
export const idz = async h => { location.hash = h; await cz(40); };
export async function doskutku(warunek, opis, ms = 5000) {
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
/** Zmyślony arkusz o takim samym układzie jak prawdziwy. „Dziś” w testach to 10.03.2027. */
export const DZIS = '2027-03-10';
export function zmyslonyArkusz() {
  const wpis = (data, kat, rodzaj, co, szcz = '', skad = 'Stary rejestr') => [d(data), kat, rodzaj, co, szcz, '', '', '', skad, ''];
  const termin = (nr, co, mies, recznie = '', prog = '$B$3') => [co, `=B${nr}`, mies, recznie && d(recznie), `=E${nr}`, `=F${nr}`,
    `=IF($E${nr}="";"brak daty";IF($F${nr}<0;"po terminie";IF($F${nr}<=${prog};"wkrótce";"w porządku")))`, 'uwagi'];
  return {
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
