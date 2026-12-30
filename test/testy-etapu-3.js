// Etap 3 na ekranie: wyniki krwi, moczu i kału oraz waga z przebiegiem w czasie. Numery scenariuszy są ze SPEC.md.
import { DZIS, cz, doskutku, idz, klik, q, qa, tekst, wyniki, wyslij, zmyslonyArkusz } from '/test/pomoc.js';
import { udawanyGoogle } from '/test/udawany-google.js';

const wybierzBadanie = async wartosc => {
  const p = q('#ekran [name=badanie]');
  p.value = wartosc; p.dispatchEvent(new Event('input', { bubbles: true })); await cz(20);
};
const rodzaj = id => klik(`[data-a=wyniki][data-id=${id}]`);
const pozycje = s => qa(`${s} button[data-a=parametr]`).map(b => [tekst(b.querySelector('b')), tekst(b.querySelector('em'))]);
const parametr = nazwa => qa('[data-a=parametr]').find(b => b.dataset.nazwa === nazwa);
const badanie = () => tekst(q('#ekran [name=badanie]').selectedOptions[0]);
const wOknie = () => qa('#okno .przebieg li').map(li => [...li.children].map(tekst));

export default async function testy() {
  const { ok } = wyniki('etap 3');
  const D = await import('/js/dane.js'), P = await import('/js/polaczenie.js');
  const g = await udawanyGoogle(zmyslonyArkusz());
  const spokoj = () => doskutku(() => !P.stan.trwa && !D.S.kolejka.length, 'koniec wysyłania');
  const odczyt = async () => { await P.odRazu(); await spokoj(); await cz(20); };
  globalThis.__dzis = DZIS;

  // ── Starszy skrypt nie oddaje wyników, a waga i tak działa
  g.przygotuj(); g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon();
  g.przerob = o => { if (o.dane) delete o.dane.wyniki; return { ...o, wersja: '0.2' }; };
  await idz(`#/polacz/${/polacz\/([\w-]+)/.exec(g.maile[0].htmlBody)[1]}`);
  await doskutku(() => q('#okno').open, 'pytanie o połączenie'); await wyslij(); await spokoj();
  await idz('#/dziennik'); await klik('[data-a=czesc][data-id=wyniki]');
  ok('stary skrypt: mówi, że trzeba nowszego', tekst('.pusto').includes('nowszego skryptu'), true);
  await rodzaj('waga');
  ok('waga działa ze starym skryptem', [qa('.wpisy li').length, qa('.wykres circle').length, q('.pusto')], [3, 3, null]);
  ok('waga: zmiany od poprzedniego pomiaru', qa('.wpisy em').map(tekst), ['−0,5 kg', '−0,5 kg', '']);
  g.przerob = null; await odczyt();

  // ── Scenariusz 15: ostatnie badanie krwi
  await rodzaj('krew');
  ok('15: ostatnie badanie', [badanie(), tekst('.opis'), q('.wiersz a').getAttribute('href')],
    ['1.12.2026 (ostatnie)', 'LaboratoriumVetlab C3', 'https://drive.google.com/file/d/k3/view']);
  ok('15: poza normą na górze', pozycje('[data-czesc=poza]'), [['Leukocyty (WBC)', '5,50 G/l poniżej normy']]);
  ok('15: norma i poprzedni wynik', qa('[data-czesc=poza] span small').map(tekst),
    ['norma 6,00–12,00', 'poprzednio 13,00']);
  ok('15: grupy z arkusza', qa('.zwijane summary').map(tekst), ['Morfologiapoza normą: 1', 'Nerki2']);
  ok('uwaga spod tabeli', qa('#ekran .cicho').map(tekst), ['Uwaga pod tabelą krwi.']);

  await klik(parametr('Leukocyty (WBC)'));
  ok('15: przebieg od najnowszego', wOknie(), [['1.12.2026', '5,50', 'poniżej normy'], ['15.08.2026', '13,00', 'powyżej normy'],
    ['1.02.2026', '5,00', 'inne normy']]);
  ok('15: wykres z normą', [qa('.wykres circle').length, qa('.wykres circle.zle').length, Boolean(q('.wykres .norma')),
    qa('.wykres text').map(tekst)], [3, 2, true, ['12,00', '6,00', '1.02.2026', '1.12.2026']]);
  const x = qa('.wykres circle').map(c => Number(c.getAttribute('cx'))), udzial = (x[1] - x[0]) / (x[2] - x[0]);
  ok('15: odstępy na wykresie jak w kalendarzu', Math.round(udzial * 100), Math.round((195 / 303) * 100));
  await klik('#okno [data-zamknij]');
  await klik(parametr('Bilirubina'));
  ok('„<0,15” jest na liście, a nie na wykresie', [wOknie().at(-1), qa('.wykres circle').length],
    [['1.02.2026', '<0,15', 'inne normy'], 2]);
  await klik('#okno [data-zamknij]');

  // ── Scenariusz 16: starsze badanie z innego laboratorium
  await wybierzBadanie('0');
  ok('16: starsze badanie bez ocen', [badanie(), q('[data-czesc=poza]'), qa('.zwijane summary').map(tekst)],
    ['1.02.2026', null, ['Morfologia2', 'Nerki3']]);
  ok('16: mówi dlaczego', tekst('#ekran .cicho').startsWith('To badanie zrobiło inne laboratorium'), true);
  await klik(parametr('Żelazo (tylko inne)')); ok('jeden wynik: bez wykresu', [wOknie().length, q('.wykres')], [1, null]);
  await klik('#okno [data-zamknij]');
  await wybierzBadanie('1'); ok('bez skanu nie ma przycisku', q('.wiersz a'), null);
  const otwarta = q('.zwijane'); otwarta.open = true; await odczyt();
  ok('odczyt w tle nie zwija grupy i nie zmienia badania', [q('.zwijane') === otwarta && otwarta.open, q('[name=badanie]').value],
    [true, '1']);

  // ── Mocz i kał
  await rodzaj('mocz');
  ok('mocz: wyniki', [pozycje('.wpisy'), q('[name=badanie]').value], [[['Ciężar właściwy', '1,045'], ['Białko (g/l)', '+/-'],
    ['Wałeczki i inne', null]], '']);
  ok('mocz: dłuższy opis pod nazwą', tekst(parametr('Wałeczki i inne')).includes('pojedyncze wałeczki i krople'), true);
  await klik(parametr('Wałeczki i inne')); ok('mocz: opisy bez wykresu i bez powtarzania na górze', [wOknie(), q('.ostatni'), q('.wykres')],
    [[['1.12.2026', 'pojedyncze wałeczki i krople', ''], ['1.06.2026', 'brak', '']], null, null]);
  await klik('#okno [data-zamknij]'); await klik(parametr('Ciężar właściwy'));
  ok('mocz: wykres bez normy', [qa('.wykres circle').length, q('.wykres .norma'),
    qa('.wykres text').slice(0, 2).map(tekst)], [2, null, ['1,045', '1,040']]);
  await klik('#okno [data-zamknij]'); await rodzaj('kal');
  ok('kał: uwaga przy badaniu', tekst('.opis'), 'Nr badania777Wydany 3.11.');
  await wybierzBadanie('0'); ok('kał: dodatni wyróżniony, a pusta karta badania znika',
    [qa('.wpisy em.zle').map(tekst), q('#ekran .opis')], [['dodatni'], null]);

  // ── Nowe badanie dopisane w arkuszu, brak zakładki, praca bez internetu, kopia
  g.karty.get('Kał').dane.push([new Date('2027-03-01T00:00:00+01:00'), '888', 'dodatni', 'ujemny', '', '']);
  await wybierzBadanie(''); await odczyt();
  ok('nowe badanie z arkusza pojawia się samo', [badanie(), qa('#ekran option').length], ['1.03.2027 (ostatnie)', 3]);
  const Kopia = await import('/js/kopia.js');
  ok('kopia zawiera wyniki, a raport tylko ich liczbę', [JSON.parse(Kopia.trescKopii()).dane.wyniki.kal.length,
    Kopia.raport(P.stan).includes('Wyniki: krew 11, mocz 4, kal 4')], [4, true]);
  g.siec = false; await P.odRazu(); await D.wczytaj(); await idz('#/'); await idz('#/dziennik');
  ok('bez internetu wyniki są w telefonie', badanie(), '1.03.2027 (ostatnie)');
  g.siec = true; const krew = g.karty.get('Krew'); g.karty.delete('Krew'); await odczyt(); await rodzaj('krew');
  ok('brak zakładki', tekst('.pusto').startsWith('W arkuszu nie ma zakładki „Krew”'), true);
  g.karty.set('Krew', krew); await odczyt(); ok('i znowu jest', qa('.zwijane').length, 2);
  await P.rozlacz(); await cz(20);
}
