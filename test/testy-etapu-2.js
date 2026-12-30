// Etap 2 na ekranie: plan dnia, leki sezonowe, pytanie o plan i przegląd Rejestru. Numery scenariuszy są ze SPEC.md.
import { cz, doskutku, dymek, idz, kafelek, klik, q, qa, tekst, wybierz, wyniki, wyslij, zmyslonyArkusz } from '/test/pomoc.js';
import { udawanyGoogle } from '/test/udawany-google.js';

const wpisz = (nazwa, wartosc) => { q(`#okno [name="${nazwa}"]`).value = wartosc; };
const wybierzDzien = async (nazwa, d) => { await wybierz('kiedy', 'inny'); wpisz(nazwa, d); };
const pole = async (nazwa, wartosc) => {
  const p = q(`#ekran [name="${nazwa}"]`);
  p.value = wartosc; p.dispatchEvent(new Event('input', { bubbles: true })); await cz(20);
  return p;
};
const grupy = () => qa('#ekran .grupa').filter(h => h.nextElementSibling.matches('.wpisy'))
  .map(h => [h.textContent, ...[...h.nextElementSibling.querySelectorAll('button')]
    .map(b => `${tekst(b.querySelector('b'))} ${tekst(b.querySelector('em'))}`)]);
const pozycja = nazwa => qa('#ekran .wpisy button').find(b => tekst(b.querySelector('b')) === nazwa);

export default async function testy() {
  const { ok } = wyniki('etap 2');
  const D = await import('/js/dane.js'), P = await import('/js/polaczenie.js'), A = await import('/js/akcje-planu.js');
  const g = await udawanyGoogle(zmyslonyArkusz());
  const spokoj = () => doskutku(() => !P.stan.trwa && !D.S.kolejka.length, 'koniec wysyłania');
  const odczyt = async () => { await P.odRazu(); await spokoj(); await cz(20); };
  const dzien = async d => { globalThis.__dzis = d; await idz('#/'); await idz('#/karta'); };
  const arkusz = () => g.wiersze('Plan dzienny').map(x => x.slice(0, 6));

  // ── Stary skrypt i brak zakładki
  g.przygotuj(); g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon();
  const zakladka = g.karty.get('Plan dzienny'); g.karty.delete('Plan dzienny');
  await idz(`#/polacz/${/polacz\/([\w-]+)/.exec(g.maile[0].htmlBody)[1]}`);
  await doskutku(() => q('#okno').open, 'pytanie o połączenie'); await wyslij(); await spokoj();
  await dzien('2027-02-20'); await klik('[data-a=czesc][data-id=plan]');
  ok('brak zakładki: mówi, co wybrać w menu', tekst('.pusto').includes('1. Przygotuj arkusz'), true);
  D.S.set.skrypt = '0.1'; await dzien('2027-02-20');
  ok('stary skrypt: mówi, że trzeba nowszego', tekst('.pusto').includes('nowszego skryptu'), true);

  // ── Plan wklejony do arkusza
  const od = new Date('2027-01-01T00:00:00+01:00');
  g.karty.set('Plan dzienny', zakladka);
  zakladka.dane.push([od, '', '16.00', 'karma sucha', 'Karma A', '30 g', '', 'Opiekun'],
    [od, '', '12.00', 'suplement', 'Omega', '1 tabletka', 'stara uwaga', 'Opiekun'],
    [od, '', '12.00', 'karma sucha', 'Karma A', '30 g', '', 'Opiekun'], [od, '', 'spacery', 'smaczki', 'Smaczek', '', '', 'Opiekun'],
    ['', '', '20.00', 'lek sezonowy', 'Lek na świąd', 'pół tabletki', '', 'Opiekun']);
  await odczyt();
  ok('plan na dziś', grupy(), [['12.00', 'Karma A 30 g', 'Omega 1 tabletka'], ['16.00', 'Karma A 30 g'], ['spacery', 'Smaczek ']]);
  ok('lek czeka na sezon', tekst('[data-czesc=sezonowe]'), 'Lek na świąd pół tabletki · teraz nie dostajeZaczynam');

  // ── Scenariusz 8: zmiana karmy 1 marca, o obu porach naraz
  await dzien('2027-03-01'); await klik(pozycja('Karma A'));
  await wyslij(); ok('8: bez zmiany nie zapisuje', tekst('#okno [data-blad]'), 'Zmień ilość, nazwę albo porę.');
  wpisz('nazwa', 'Karma B'); await klik('#okno [name=takze]'); await wyslij(); await spokoj();
  ok('8: w arkuszu stare zamknięte, nowe dodane', arkusz().filter(x => x[4].startsWith('Karma')), [
    ['2027-01-01', '2027-02-28', '16.00', 'karma sucha', 'Karma A', '30 g'], ['2027-01-01', '2027-02-28', '12.00', 'karma sucha',
      'Karma A', '30 g'],
    ['2027-03-01', '', '12.00', 'karma sucha', 'Karma B', '30 g'], ['2027-03-01', '', '16.00', 'karma sucha', 'Karma B', '30 g']]);
  ok('8: 1 marca nowa', grupy()[1], ['16.00', 'Karma B 30 g']);
  const poleDnia = await pole('dzien', '2027-02-28');
  ok('8: 28 lutego stara', [grupy()[1], q('#ekran [name=dzien]') === poleDnia], [['16.00', 'Karma A 30 g'], true]);
  await pole('dzien', '2026-05-01');
  ok('dzień sprzed planu', tekst('#ekran .cicho'), 'Nie ma planu na ten dzień. Najstarszy zapis: 1.01.2027.');
  await klik('[data-a=plan-dzis]'); ok('powrót do dziś', [q('#ekran [name=dzien]').value, grupy().length], ['2027-03-01', 3]);
  await klik(dymek('Cofnij')); await spokoj();
  ok('8: „Cofnij” wycofuje całość', arkusz().filter(x => x[4].startsWith('Karma')).map(x => [x[1], x[4]]), [['', 'Karma A'], ['',
    'Karma A']]);

  // ── Dawka, koniec, dodanie, poprawka i usunięcie
  await klik(pozycja('Omega')); wpisz('ilosc', '2 tabletki'); await wybierzDzien('data', '2026-12-31'); await wyslij();
  ok('zmiana sprzed początku', tekst('#okno [data-blad]').startsWith('Omega, 12.00: w planie dopiero od 1.01.2027'), true);
  await wybierz('kiedy', 'wczoraj'); await wyslij(); await spokoj();
  ok('nowa dawka od wczoraj', arkusz().filter(x => x[4] === 'Omega').map(x => [x[0], x[1], x[5]]),
    [['2027-01-01', '2027-02-27', '1 tabletka'], ['2027-02-28', '', '2 tabletki']]);
  ok('stara uwaga zostaje przy starym wierszu', D.dane().plan.filter(w => w.nazwa === 'Omega').map(w => w.uwagi ?? ''), ['stara uwaga',
    '']);
  await klik(pozycja('Smaczek')); await klik('#okno [data-a=koniec-pozycji]'); await wybierz('kiedy', 'wczoraj'); await wyslij();
  await spokoj();
  ok('koniec: znika z planu, jest w historii', [grupy().some(x => x[0] === 'spacery'), tekst('.zwijane summary b')], [false, '2']);

  await klik('[data-a=dodaj-pozycje]'); await wyslij(); ok('dodanie bez nazwy', tekst('#okno [data-blad]'), 'Wpisz nazwę.');
  wpisz('nazwa', 'Probiotyk'); await wyslij(); ok('dodanie bez rodzaju', tekst('#okno [data-blad]'), 'Zaznacz rodzaj.');
  await wybierz('rodzaj', 'suplement'); wpisz('ilosc', '1 kapsułka'); await klik('#okno [data-wstaw="16.00"]'); await wyslij();
  await spokoj();
  ok('dodana pozycja', arkusz().at(-1), ['2027-03-01', '', '16.00', 'suplement', 'Probiotyk', '1 kapsułka']);
  await klik(pozycja('Probiotyk')); await klik('#okno [data-a=popraw-pozycje]'); wpisz('ilosc', '2 kapsułki'); wpisz('do', '2027-02-01');
  await wyslij(); ok('poprawka: zły ostatni dzień', tekst('#okno [data-blad]'), 'Ostatni dzień jest wcześniej niż pierwszy.');
  wpisz('do', ''); await wyslij(); await spokoj();
  ok('poprawka nie tworzy historii', arkusz().filter(x => x[4] === 'Probiotyk').map(x => x[5]), ['2 kapsułki']);
  await klik(pozycja('Probiotyk')); await klik('#okno [data-a=popraw-pozycje]'); await klik('#okno [data-a=usun]'); await spokoj();
  ok('usunięta pozycja', [arkusz().some(x => x[4] === 'Probiotyk'), tekst('#dymek span')], [false, 'Usunięto: Probiotyk']);
  await klik(dymek('Cofnij')); await spokoj(); ok('przywrócona pozycja', arkusz().at(-1)[4], 'Probiotyk');

  // ── Scenariusz 13: lek sezonowy, podwójne dotknięcie i druga osoba
  const sezon = () => q('[data-a=sezon]'), leki = () => arkusz().filter(x => x[4] === 'Lek na świąd').map(x => [x[0], x[1]]);
  await dzien('2027-06-05'); await klik(sezon()); await klik(sezon()); await spokoj();
  ok('13: „Zaczynam” raz, mimo dwóch dotknięć', [leki(), tekst(sezon())], [[['2027-06-05', '']], 'Kończę']);
  await cz(1000); A.dotknijSezonu('Lek na świąd', false); await cz(20);
  ok('13: druga osoba już zaczęła, więc nic się nie zmienia', leki(), [['2027-06-05', '']]);
  await dzien('2027-10-12'); await klik(sezon()); await spokoj(); ok('13: „Kończę”', leki(), [['2027-06-05', '2027-10-12']]);
  await dzien('2027-11-05'); ok('13: kiedy ostatnio', tekst('[data-czesc=sezonowe] small'),
    'pół tabletki · ostatnio 5.06.2027 – 12.10.2027');
  const wPlanie = async d => { await pole('dzien', d); return Boolean(pozycja('Lek na świąd')); };
  ok('13: jest 1 sierpnia, nie ma 1 listopada', [await wPlanie('2027-08-01'), await wPlanie('2027-11-01')], [true, false]);
  await dzien('2028-06-02'); await cz(1000); await klik(sezon()); await klik(dymek('Zmień')); wpisz('od', '2028-06-01'); await wyslij();
  await spokoj();
  ok('13: rok później drugi wiersz, dzień można zmienić', leki(), [['2027-06-05', '2027-10-12'], ['2028-06-01', '']]);

  // ── Pytanie, czy plan jest aktualny
  const pytanie = () => tekst('[data-czesc=pytanie] small');
  const kleszcze = () => D.dane().rejestr.filter(w => w.rodzaj === 'Kleszcze i pchły').length;
  globalThis.__dzis = '2027-05-31'; await idz('#/'); ok('przed upływem 3 miesięcy nie pyta', pytanie(), null);
  await idz('#/dziennik'); globalThis.__dzis = '2027-06-01'; await idz('#/');
  ok('po 3 miesiącach pyta', pytanie(), 'Bez zmian od 1.03.2027');
  const ile = kleszcze(); await klik('[data-a=plan-bez-zmian]'); await klik(kafelek('kleszcze')); await spokoj();
  ok('„Bez zmian” to wpis w Rejestrze, a pytanie znika', [g.wiersze('Rejestr').at(-1).slice(0, 4), pytanie()],
    [['2027-06-01', 'Dieta', 'Plan dzienny', 'Plan dnia bez zmian'], null]);
  ok('drugie dotknięcie nie zapisuje kafelka, który się przesunął', kleszcze(), ile);
  await klik(dymek('Cofnij')); await spokoj(); ok('„Cofnij” oddaje pytanie', pytanie(), 'Bez zmian od 1.03.2027');
  await klik('[data-a=plan-zmien]'); ok('„Zmień” otwiera plan', [location.hash, Boolean(q('[data-a=dodaj-pozycje]'))], ['#/karta', true]);
  await przegladRejestru(ok, D, g, spokoj);
  await kopiaPlanu(ok, D, g, odczyt, spokoj);
  await P.rozlacz(); await cz(20);
}

async function przegladRejestru(ok, D, g, spokoj) {
  const k = g.karty.get('Rejestr'), wiersz = k.dane.findIndex(x => x?.[3] === 'Morfologia');
  Object.assign(k.dane[wiersz], { 3: 'Morfologia  i biochemia', 4: 'Leukocyty\nponiżej normy', 5: 'Dr Test', 9: 'sprawdzić numer' });
  await (await import('/js/polaczenie.js')).odRazu(); await spokoj();
  await idz('#/dziennik'); await klik('[data-a=czesc][data-id=wszystko]');
  ok('cały Rejestr i waga', qa('.wpisy li').length, D.dane().rejestr.length + D.dane().waga.length);
  const szukaj = q('[name=szukaj]'); szukaj.focus(); await pole('szukaj', 'leukocyty dr');
  ok('szukanie nie rysuje pola od nowa', [qa('.wpisy b').map(tekst), q('[name=szukaj]') === szukaj, tekst('[role=status]')],
    [['Morfologia i biochemia'], true, '1 wpis']);
  await klik('.wpisy button'); wpisz('szczegoly', 'Leukocyty w normie'); await wyslij(); await spokoj();
  ok('poprawka starego wpisu zmienia tylko jedno pole', k.dane[wiersz].slice(3, 10),
    ['Morfologia  i biochemia', 'Leukocyty w normie', 'Dr Test', '', '', 'Stary rejestr', 'sprawdzić numer']);
  ok('po poprawce szukanie zostaje', [q('[name=szukaj]').value, qa('.wpisy li').length], ['leukocyty dr', 1]);
  await klik('.wpisy button'); wpisz('placowka', 'Inna'); await klik('#okno [name=sprawdz]'); await wyslij(); await spokoj();
  ok('placówka i „Do sprawdzenia”', [k.dane[wiersz][5], k.dane[wiersz][9]], ['Inna', '']);
  await pole('szukaj', ''); await pole('kategoria', 'Waga'); ok('kategoria', qa('.wpisy b').every(b => tekst(b).startsWith('Waga ')), true);
  await pole('szukaj', 'nie ma'); ok('nic nie pasuje', tekst('[role=status]'), 'Nic nie pasuje. Zmień słowo albo kategorię.');
  await pole('szukaj', '0,6 ml'); await pole('kategoria', ''); await klik('.wpisy button'); wpisz('dawka', '2'); await wyslij();
  await spokoj();
  ok('poprawiony numer dawki zostawia dopisek „0,6 ml”',
    g.wiersze('Rejestr').some(x => x[3] === 'Cartrophen Vet 0,6 ml, seria 4, dawka 2'), true);
  await idz('#/'); await idz('#/dziennik'); ok('po powrocie szukanie jest puste', q('[name=szukaj]').value, '');
}

async function kopiaPlanu(ok, D, g, odczyt, spokoj) {
  const Kopia = await import('/js/kopia.js'), plik = Kopia.trescKopii(), k = g.karty.get('Plan dzienny');
  const ile = D.dane().plan.length, nr = k.dane.findIndex(x => x?.[4] === 'Probiotyk');
  k.deleteRow(nr + 1); await odczyt();
  const brak = Kopia.brakujace(plik); ok('kopia wykrywa brak w planie', [brak.razem, brak.plan[0]?.nazwa], [1, 'Probiotyk']);
  await D.przywroc('plan', ...brak.plan); await spokoj();
  ok('kopia dopisuje plan do arkusza', [D.dane().plan.length, g.wiersze('Plan dzienny').at(-1).slice(0, 6)],
    [ile, ['2027-03-01', '', '16.00', 'suplement', 'Probiotyk', '2 kapsułki']]);
  g.karty.delete('Plan dzienny'); await odczyt(); ok('bez zakładki kopia planu nie przeszkadza', Kopia.brakujace(plik).razem, 0);
}
