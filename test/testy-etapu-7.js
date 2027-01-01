// Apteczka na ekranie i w arkuszu. Leki są zmyślone. Numery scenariuszy są ze SPEC.md.
import { cz, doskutku, dymek, idz, klik, q, qa, tekst, wybierz, wyniki, wyslij, zmyslonyArkusz } from '/test/pomoc.js';
import { udawanyGoogle } from '/test/udawany-google.js';

const ZAKLADKA = 'Leki i suplementy', DZIS = '2027-03-10';
const wpisz = (nazwa, wartosc) => { q(`#okno [name="${nazwa}"]`).value = wartosc; };
const sekcje = () => qa('#ekran .grupa').map(h => [tekst(h), ...[...h.nextElementSibling.querySelectorAll('strong')].map(tekst)]);
const wiersz = nazwa => qa('#ekran .wiersz').find(w => tekst(w.querySelector('strong')) === nazwa);
const karta = nazwa => klik(wiersz(nazwa).querySelector('.opis'));
const szukaj = async t => { const p = q('#ekran [name=szukaj]'); p.value = t;
  p.dispatchEvent(new Event('input', { bubbles: true })); await cz(20); };

/** Zakładka taka jak w prawdziwym arkuszu przed aplikacją: sześć kolumn i ani jednego ID. */
const arkuszZLekami = () => ({ ...zmyslonyArkusz(), [ZAKLADKA]: [['Leki'], ['Opis'], [],
  ['Lek, suplement', 'Po co', 'Dawka z dokumentów', 'Kiedy', 'Status', 'Uwagi, tolerancja'],
  ['Omega (Firma)', 'Stawy', '1 kapsułka dziennie', 'od 2026', 'aktualne', ''],
  ['Zapasin 5 mg', 'Ból', 'pół tabletki', '', 'doraźnie', 'dobrze'],
  ['Zakazin', 'Stawy', '', 'w 2025', 'NIE PODAWAĆ', 'niepokój'],
  ['Starin', 'Skóra', '', 'w 2024', 'seria do ustalenia', '']] });

export default async function testy() {
  const { ok } = wyniki('etap 7');
  const D = await import('/js/dane.js'), P = await import('/js/polaczenie.js'), Kopia = await import('/js/kopia.js');
  globalThis.__dzis = DZIS;
  const g = await udawanyGoogle(arkuszZLekami());
  const spokoj = () => doskutku(() => !P.stan.trwa && !D.S.kolejka.length, 'koniec wysyłania');
  const odczyt = async () => { await P.odRazu(); await spokoj(); await cz(20); };
  const naglowki = () => g.karty.get(ZAKLADKA).dane[3];
  const wArkuszu = (nazwa, ...kolumny) => {
    const w = g.karty.get(ZAKLADKA).getRange(5, 1, 20, 13).getDisplayValues().find(x => x[0] === nazwa);
    return w && kolumny.map(k => w[naglowki().indexOf(k)]); };

  // ── Arkusz sprzed „Przygotuj arkusz” i stary skrypt
  g.przygotuj();
  ok('nowe kolumny są na końcu', naglowki(), ['Lek, suplement', 'Po co', 'Dawka z dokumentów', 'Kiedy', 'Status', 'Uwagi, tolerancja', 'ID',
    'Rodzaj', 'Ostrzeżenia', 'W domu', 'Ważne do', 'Ile sztuk', 'Skąd wpis']);
  ok('ukryta jest tylko kolumna ID', g.karty.get(ZAKLADKA).ukryte, [7]);
  g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon();
  naglowki()[6] = '';
  await idz(`#/polacz/${/polacz\/([\w-]+)/.exec(g.maile[0].htmlBody)[1]}`);
  await doskutku(() => q('#okno').open, 'pytanie o połączenie'); await wyslij(); await spokoj(); await idz('#/apteczka');
  ok('bez ID: apteczka mówi, co zrobić, a reszta danych jest', [tekst('.pusto').includes('1. Przygotuj arkusz'),
    D.dane().rejestr.length > 0],
    [true, true]);
  D.S.set.skrypt = '1.1'; await idz('#/'); await idz('#/apteczka');
  ok('stary skrypt: mówi, że trzeba nowszego', tekst('.pusto').includes('nowszego skryptu'), true);
  naglowki()[6] = 'ID'; await odczyt();

  // ── Scenariusz 31: co widać od razu
  ok('31: bez dodatkowego kliknięcia', sekcje(), [['Teraz przyjmuje', 'Omega (Firma)'], ['Nie podawać', 'Zakazin']]);
  ok('31: powód zakazu jest na liście', tekst(wiersz('Zakazin').querySelector('small')), 'niepokój');
  await klik('[data-a=cala-apteczka]');
  ok('31: po „Pokaż wszystko”', sekcje().slice(2), [['Doraźnie', 'Zapasin 5 mg'], ['Do potwierdzenia', 'Starin']]);

  // ── Scenariusz 32: „W domu” jednym dotknięciem, potem sztuki i ważność
  await klik(wiersz('Zapasin 5 mg').querySelector('.w-domu'));
  ok('32: od razu w sekcji „Poza tym w domu”', sekcje()[1], ['Poza tym w domu', 'Zapasin 5 mg']);
  await klik(wiersz('Zapasin 5 mg').querySelector('.w-domu'));
  ok('32: drugie dotknięcie w tej samej sekundzie nic nie psuje', wiersz('Zapasin 5 mg').querySelector('.w-domu').ariaPressed, 'true');
  await klik(dymek('Ile i ważność')); wpisz('sztuk', '12'); wpisz('waznosc', '2027-03-20'); await wyslij(); await spokoj();
  ok('32: w arkuszu', wArkuszu('Zapasin 5 mg', 'W domu', 'Ile sztuk', 'Ważne do'), ['tak', '12', '2027-03-20']);
  ok('32: na liście widać, że termin się kończy', [tekst(wiersz('Zapasin 5 mg').querySelector('.stan')), wiersz('Zapasin 5 mg').className],
    ['12 sztuk, kończy się termin ważności: 20.03.2027', 'wiersz wk']);
  await cz(1000); await klik(wiersz('Zapasin 5 mg').querySelector('.w-domu')); await spokoj();
  ok('32: nie ma w domu, więc nie ma też sztuk i ważności', wArkuszu('Zapasin 5 mg', 'W domu', 'Ile sztuk', 'Ważne do'), ['', '', '']);
  await klik(dymek('Cofnij')); await spokoj();
  ok('32: „Cofnij” oddaje wszystko', wArkuszu('Zapasin 5 mg', 'W domu', 'Ile sztuk', 'Ważne do'), ['tak', '12', '2027-03-20']);

  // ── Ważność wpisana w arkuszu słowami
  const kol = naglowki().indexOf('Ważne do'), nrWiersza = g.karty.get(ZAKLADKA).dane.findIndex(w => w?.[0] === 'Zapasin 5 mg');
  g.karty.get(ZAKLADKA).dane[nrWiersza][kol] = 'koniec 2027'; await odczyt(); await karta('Zapasin 5 mg');
  await klik('#okno [data-a=zapas]');
  ok('ważność słowami widać w oknie', tekst('#okno').includes('koniec 2027'), true);
  wpisz('sztuk', '10'); await wyslij(); await spokoj();
  ok('ważność słowami zostaje', wArkuszu('Zapasin 5 mg', 'Ile sztuk', 'Ważne do'), ['10', 'koniec 2027']);
  await cz(1000); await klik(wiersz('Zapasin 5 mg').querySelector('.w-domu')); await spokoj(); await klik(dymek('Cofnij')); await spokoj();
  ok('ważność słowami wraca po „Cofnij”', [wArkuszu('Zapasin 5 mg', 'Ważne do'), D.S.konflikty.length], [['koniec 2027'], 0]);

  // ── Scenariusz 34: „Nie podawać” jednym dotknięciem
  await karta('Omega (Firma)'); await klik('#okno [data-a=zakaz]');
  ok('34: okno się zamyka, lek jest w „Nie podawać”', [q('#okno').open, sekcje().find(s => s[0] === 'Nie podawać')],
    [false, ['Nie podawać', 'Omega (Firma)', 'Zakazin']]);
  await klik(dymek('Dopisz powód')); wpisz('uwagi', 'wysypka'); await wyslij(); await spokoj();
  ok('34: w arkuszu', wArkuszu('Omega (Firma)', 'Status', 'Uwagi, tolerancja'), ['NIE PODAWAĆ', 'wysypka']);
  await karta('Omega (Firma)'); ok('34: karta zaczyna się od zakazu', tekst('#okno .ostrzezenie'), 'Nie podawać. wysypka');
  await cz(1000); await klik('#okno [data-a=zakaz]'); await spokoj();
  ok('34: można to odwołać', wArkuszu('Omega (Firma)', 'Status'), ['do potwierdzenia']);

  // ── Lek z planu: status bierze się z planu, a zakaz przypomina o planie
  g.karty.get('Plan dzienny').dane[4] = [new Date('2027-01-01T00:00:00+01:00'), '', '8.00', 'suplement', 'Omega', '1 kapsułka', '',
    'Opiekun'];
  g.karty.get('Plan dzienny').dane[5] = [new Date('2027-01-01T00:00:00+01:00'), '', '8.00', 'lek', 'Nowin', '1 tabletka', '', 'Opiekun'];
  await odczyt();
  ok('z planu: obecny lek i lek bez karty', sekcje()[0], ['Teraz przyjmuje', 'Omega (Firma)', 'Nowin']);
  await karta('Omega (Firma)'); ok('karta pokazuje dawkę z planu', tekst('#okno .dane').includes('Teraz dostaje1 kapsułka (8.00)'), true);
  await klik('#okno [data-a=zmien-lek]'); ok('lek z planu: bez wyboru statusu', q('#okno [name=status]'), null);
  await klik('#okno [data-zamknij]');
  await cz(1000); await karta('Omega (Firma)'); await klik('#okno [data-a=zakaz]');
  await klik(dymek('Otwórz plan'));
  ok('zakaz prowadzi do planu', [location.hash, q('#ekran [name=dzien]') !== null], ['#/karta', true]);
  await idz('#/apteczka'); await klik('[data-a=dodaj-lek][data-nazwa=Nowin]');
  ok('dodawanie z planu ma już nazwę i rodzaj', [q('#okno [name=nazwa]').value, q('#okno [name=rodzaj]:checked').value], ['Nowin', 'lek']);
  await wyslij(); await spokoj();
  ok('nowy lek jest w arkuszu', wArkuszu('Nowin', 'Rodzaj', 'Status', 'W domu', 'Skąd wpis'), ['lek', 'aktualne', 'tak', 'Aplikacja: Ala']);

  // ── Scenariusz 35: nowy lek z aplikacji i z arkusza
  await klik('.guzik[data-a=dodaj-lek]'); await wyslij(); ok('35: bez nazwy nie zapisuje', tekst('#okno [data-blad]'), 'Wpisz nazwę.');
  wpisz('nazwa', 'zakazin'); await wyslij(); ok('35: bez dubli', tekst('#okno [data-blad]'), 'Lek o tej nazwie już jest w apteczce.');
  wpisz('nazwa', 'Probin'); await wybierz('rodzaj', 'suplement'); wpisz('status', 'nieużyte'); wpisz('ostrzezenia', 'Tylko\nz jedzeniem');
  ok('35: sztuki i ważność dopiero po „Mam w domu”', q('#okno .gdy-w-domu').offsetHeight, 0);
  await klik('#okno [name=wDomu]'); ok('35: pola się pokazują', q('#okno .gdy-w-domu').offsetHeight > 0, true);
  wpisz('sztuk', 'pół butelki'); await wyslij(); await spokoj();
  ok('35: dodany w telefonie', wArkuszu('Probin', 'Rodzaj', 'Status', 'Ostrzeżenia', 'W domu', 'Ile sztuk'),
    ['suplement', 'nieużyte', 'Tylko\nz jedzeniem', 'tak', 'pół butelki']);
  const k = g.karty.get(ZAKLADKA); k.dane[k.getLastRow()] = ['Arkuszin', 'Skóra', '', '', 'zakończone', ''];
  await odczyt(); await szukaj('arkuszin');
  ok('35: dopisany w arkuszu ma ID i jest w telefonie', [qa('#ekran .wiersz strong').map(tekst), wArkuszu('Arkuszin', 'ID')[0].length > 5],
    [['Arkuszin'], true]);
  await szukaj('zakazin'); ok('zakaz jest czerwony także przy szukaniu', wiersz('Zakazin').matches('.zakaz'), true);

  // ── Zmiana, status spoza listy, usuwanie, kopia
  await szukaj('starin'); await karta('Starin'); await klik('#okno [data-a=zmien-lek]');
  ok('status spoza listy jest do wyboru', q('#okno [name=status]').value, 'seria do ustalenia');
  wpisz('poCo', 'Skóra i uszy'); await wyslij(); await spokoj();
  ok('zmiana jednego pola nie rusza reszty', wArkuszu('Starin', 'Po co', 'Kiedy', 'Status'), ['Skóra i uszy', 'w 2024',
    'seria do ustalenia']);
  const plik = Kopia.trescKopii(), ile = D.dane().leki.length;
  await karta('Starin'); await klik('#okno [data-a=zmien-lek]'); await klik('#okno [data-a=usun]'); await spokoj();
  ok('usunięty jest w Koszu', [wArkuszu('Starin', 'Status') ?? null, g.wiersze('Kosz', 2).at(-1)[2]], [null, 'leki']);
  ok('kopia wykrywa brak w apteczce', Kopia.brakujace(plik).leki.map(w => w.nazwa), ['Starin']);
  await klik(dymek('Cofnij')); await spokoj();
  ok('przywrócony z dawnym statusem', [wArkuszu('Starin', 'Status'), D.dane().leki.length], [['seria do ustalenia'], ile]);

  // ── Ta sama komórka zmieniona w arkuszu i w telefonie
  const nr = k.dane.findIndex(w => w?.[0] === 'Probin'); k.dane[nr][naglowki().indexOf('Ile sztuk')] = '3';
  await szukaj('probin'); await karta('Probin'); await klik('#okno [data-a=zapas]'); wpisz('sztuk', '2'); await wyslij();
  await doskutku(() => D.S.konflikty.length, 'konflikt'); await idz('#/'); await klik('[data-a=konflikt]');
  ok('konflikt nazywa pole po polsku', tekst('#okno').includes('Probin , ile sztuk:'), true);
  await klik('#okno [data-moje="1"]'); await spokoj(); ok('wygrywa telefon', wArkuszu('Probin', 'Ile sztuk'), ['2']);
  await P.rozlacz(); await idz('#/');
}
