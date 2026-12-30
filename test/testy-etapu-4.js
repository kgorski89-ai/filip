// Etap 4 na ekranie: ankieta LOAD od przycisku do arkusza i zestawienie PDF. Numery scenariuszy są ze SPEC.md.
import { DZIS, cz, doskutku, dymek, idz, klik, q, qa, tekst, wyniki, wyslij, zmyslonePytania, zmyslonyArkusz } from '/test/pomoc.js';
import { udawanyGoogle } from '/test/udawany-google.js';

const odpowiedz = async (nr, punkty) => { q(`[name=p${nr}][value="${punkty}"]`).click(); await cz(2); };
const zapisz = async () => { q('#ekran [data-form=ankieta]').requestSubmit(); await cz(40); };
const zaznaczone = () => qa('#ekran [data-pytanie] :checked').length;
const zapiszNaDzis = () => q('[data-rodzaj="Ankieta LOAD"]');
const wykresPunkty = () => qa('.wykres circle title').map(t => t.textContent);

export default async function testy() {
  const { ok } = wyniki('etap 4');
  const D = await import('/js/dane.js'), P = await import('/js/polaczenie.js');
  const tresc = zmyslonyArkusz(), d = t => new Date(`${t}T00:00:00+02:00`);
  tresc.Terminy.push(['Ankieta LOAD', '=B16', 6, '', '=E16', '=F16', '=IF($E16="";"brak daty";"")', 'uwagi']);
  const dawna = (data, n) => [d(data), 'Stawy: ocena', 'Ankieta LOAD', `Ankieta LOAD: ${n} punktów`, '', '', '', '', 'Stary rejestr', ''];
  tresc.Rejestr.push(dawna('2025-04-14', 38), dawna('2025-08-20', 33));
  const g = await udawanyGoogle(tresc), K = n => g.karty.get(n);
  const spokoj = () => doskutku(() => !P.stan.trwa && !D.S.kolejka.length, 'koniec wysyłania');
  const odczyt = async () => { await P.odRazu(); await spokoj(); await cz(20); };
  const wArkuszu = () => g.wiersze('Rejestr').filter(x => x[2] === 'Ankieta LOAD');
  const termin = () => D.dane().terminy.find(t => t.co === 'Ankieta LOAD');
  globalThis.__dzis = DZIS;

  // ── Starszy skrypt i pusta zakładka: dawne wyniki widać, a zamiast przycisku jest wyjaśnienie
  g.przygotuj(); g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon();
  g.przerob = o => { if (o.dane) delete o.dane.ankieta; return { ...o, wersja: '0.3' }; };
  await idz(`#/polacz/${/polacz\/([\w-]+)/.exec(g.maile[0].htmlBody)[1]}`);
  await doskutku(() => q('#okno').open, 'pytanie o połączenie'); await wyslij(); await spokoj(); await idz('#/');
  ok('na ekranie Dziś jest „Wypełnij”', [tekst(zapiszNaDzis()), wArkuszu().length], ['Wypełnij', 2]);
  await klik(zapiszNaDzis());
  ok('stary skrypt: niczego nie zapisuje, mówi, co zrobić', [location.hash, tekst('.pasek-stanu').includes('nowszego skryptu'),
    q('[data-a=ankieta]'), D.dane().rejestr.length], ['#/dziennik', true, null, 12]);
  ok('dawne ankiety na wykresie', [wykresPunkty(), tekst('[data-czesc=load] .ostatni')], [['14.04.2025: 38', '20.08.2025: 33'],
    '33 z 52 punktów20.08.2025 · stopień skrajny (31–52)']);
  g.przerob = null; await odczyt();
  ok('pusta zakładka: mówi o 13 pytaniach', tekst('.pasek-stanu').includes('ma być 13 pytań'), true);
  const zakladka = K('Ankieta LOAD'); g.karty.delete('Ankieta LOAD'); await odczyt();
  ok('brak zakładki: mówi, co wybrać w menu', tekst('.pasek-stanu').includes('1. Przygotuj arkusz'), true);
  g.karty.set('Ankieta LOAD', zakladka); zakladka.dane.push(...zmyslonePytania()); await odczyt();

  // ── Scenariusz 18: 12 odpowiedzi
  await klik('[data-a=ankieta]');
  ok('pytania z arkusza', [location.hash, qa('[data-pytanie]').length, qa('#ekran .grupa').map(tekst), tekst('#ekran form .cicho'),
    tekst('[data-pytanie="2"] legend')], ['#/ankieta', 13, ['Część A', 'Część B'], 'Zmyślona uwaga.', 'Pytanie 2 z 13Zmyślone pytanie 2?']);
  ok('62: w trakcie nie widać punktów ani dawnych wyników', /punkt|33|38|\d+ z 52/.test(tekst('#ekran form')), false);
  for (let nr = 1; nr <= 13; nr++) if (nr !== 7) await odpowiedz(nr, nr % 3);
  await zapisz();
  ok('18: mówi, której brakuje', [tekst('#dymek span'), qa('.brakuje').map(f => f.dataset.pytanie), D.dane().rejestr.length],
    ['Brakuje odpowiedzi na pytanie: 7.', ['7'], 12]);
  g.karty.get('Rejestr').dane.push([d('2026-05-01'), 'Wizyta', '', 'Dopisane w trakcie', '', '', '', '', 'Opiekun', '']);
  await odczyt(); ok('odczyt w tle nie kasuje odpowiedzi', [zaznaczone(), qa('.brakuje').length], [12, 1]);
  await idz('#/karta'); await idz('#/ankieta'); ok('wyjście z ekranu też nie', zaznaczone(), 12);

  // ── Scenariusz 17: zapis, wynik, wykres, termin, Cofnij
  await odpowiedz(7, 4); await zapisz();
  ok('17: suma, stopień i nowy punkt na wykresie', [location.hash, tekst('[data-czesc=load] .ostatni'), wykresPunkty().at(-1)],
    ['#/dziennik', '16 z 52 punktów10.03.2027 · stopień umiarkowany (11–20)', '10.03.2027: 16']);
  await spokoj();
  ok('17: jeden wiersz w arkuszu', [wArkuszu().length, wArkuszu().at(-1).slice(0, 5), wArkuszu().at(-1)[8]], [3, [DZIS, 'Stawy: ocena',
    'Ankieta LOAD', 'Ankieta LOAD: 16 punktów', 'Odpowiedzi 1–13: 1, 2, 0, 1, 2, 0, 4, 2, 0, 1, 2, 0, 1'], 'Aplikacja: Ala']);
  const L = await import('/js/logika.js'), nast = () => L.terminy(D.dane(), DZIS).find(t => t.co === 'Ankieta LOAD').nast;
  ok('17: termin za 6 miesięcy', [nast(), termin().miesiace], ['2027-09-10', 6]);
  await klik(dymek('Cofnij')); await spokoj();
  ok('17: „Cofnij” przywraca poprzedni termin', [nast(), wArkuszu().length, g.wiersze('Kosz', 2).length], ['2026-02-20', 2, 1]);
  await klik('[data-a=ankieta]'); ok('po „Cofnij” odpowiedzi są nadal w ankiecie', zaznaczone(), 13);
  await odpowiedz(7, 3); await zapisz(); await spokoj();
  ok('poprawiona odpowiedź', wArkuszu().at(-1)[3], 'Ankieta LOAD: 15 punktów');

  // ── Druga ankieta tego samego dnia i inna osoba
  await klik('[data-a=ankieta]');
  ok('dzisiejsza już jest', tekst('#okno p').startsWith('Dzisiejsza ankieta już jest: 15 punktów.'), true);
  await klik('#okno .cichy'); ok('„Nie teraz” zostaje na miejscu', location.hash, '#/dziennik');
  D.S.set.osoba = 'Olek'; globalThis.__dzis = '2027-04-10'; await idz('#/'); await idz('#/dziennik'); await klik('[data-a=ankieta]');
  ok('60: poprzednią wypełnił ktoś inny', tekst('#okno p').startsWith('Poprzednią ankietę (10.03.2027) wypełnił(a) Ala.'), true);
  await wyslij(); ok('można mimo to, a ankieta jest pusta', [location.hash, zaznaczone()], ['#/ankieta', 0]);
  await idz('#/dziennik'); globalThis.__dzis = DZIS; D.S.set.osoba = 'Ala';

  // ── Poprawianie z listy ankiet
  await klik('#ekran .wpisy button');
  ok('wpis z listy bez podpowiadania dawnych wyników', [q('#okno [name=co]').value, qa('#okno [data-wstaw]').length],
    ['Ankieta LOAD: 15 punktów', 0]);
  await klik('#okno [data-zamknij]');

  // ── Zestawienie dla lekarza
  let wyslane = null;
  const udaj = (nazwa, value) => Object.defineProperty(navigator, nazwa, { value, configurable: true });
  udaj('canShare', x => x.files[0].type === 'application/pdf'); udaj('share', async x => { wyslane = x; });
  const otworzZestawienie = async () => { await klik('[data-a=zestawienie]'); await doskutku(() => q('#okno').open, 'zestawienie'); };
  await otworzZestawienie(); await q('#okno .strona').decode(); await klik('[data-a=wyslij-pdf]');
  const plik = wyslane.files[0], poczatek = await plik.slice(0, 5).text();
  ok('64: PDF trafia do menu udostępniania', [plik.name, poczatek, plik.size > 50000, q('#okno .strona').naturalWidth],
    ['filip-load-2027-03-10.pdf', '%PDF-', true, 1785]);
  udaj('share', async () => { throw new DOMException('x', 'AbortError'); });
  q('#dymek').classList.remove('widac'); await klik('[data-a=wyslij-pdf]');
  ok('zamknięcie menu udostępniania to nie błąd', q('#dymek').classList.contains('widac'), false);
  await klik('#okno [data-zamknij]'); udaj('canShare', () => false);
  await otworzZestawienie();
  ok('bez udostępniania zostaje zapis pliku', [q('[data-a=wyslij-pdf]'), Boolean(q('[data-a=zapisz-pdf]'))], [null, true]);
  await klik('#okno [data-zamknij]');
  delete navigator.canShare; delete navigator.share; // wracają prawdziwe, z przeglądarki

  // ── Bez internetu i kopia
  g.siec = false; await P.odRazu(); await D.wczytaj(); await idz('#/'); await idz('#/ankieta');
  ok('bez internetu pytania są w telefonie', qa('[data-pytanie]').length, 13);
  const Kopia = await import('/js/kopia.js');
  ok('kopia zawiera pytania, a raport tylko ich liczbę', [JSON.parse(Kopia.trescKopii()).dane.ankieta.length,
    Kopia.raport(P.stan).includes('ankieta 15'), Kopia.raport(P.stan).includes('Zmyślone')], [15, true, false]);
  g.siec = true; await odczyt(); await P.rozlacz(); await cz(20); await idz('#/');
}
