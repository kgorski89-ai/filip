// Treść wrażliwa i poprawianie objawu. Uruchamia je testy-etapu-6.js, bo potrzebują tego samego telefonu i Dysku.
import { cz, doskutku, dymek, idz, klik, q, qa, tekst, wybierz, wyslij, zmienObjaw } from '/test/pomoc.js';
import { BEZ_MIEJSCA } from '/test/udawany-dysk.js';

/** Scenariusz 25: treść wrażliwa przy nowym zdjęciu, w drodze na Dysk i przy zdjęciach, które już są we wpisie. */
export async function testyWrazliwych(ok, e) {
  const { plik, wiersz, otworz, D, M, g, objaw, odczyt, ostatni, wybierzZdjecia, wyslane } = e, znak = '#wrazliwe';
  const rozmyte = co => [...wiersz(co).querySelectorAll('.miniatury button')].map(b => b.classList.contains('rozmyte'));
  const rozmycie = co => getComputedStyle(wiersz(co).querySelector('.miniatury img')).filter;
  const przelacznik = () => [q('#okno [data-wrazliwe]').hidden, q('#okno [name=wrazliwe]').checked];
  const wArkuszu = co => g.wiersze('Rejestr').find(w => w[3] === co)[11];
  await objaw('Wymioty'); ok('bez zdjęcia nie ma czego oznaczać', przelacznik(), [true, false]);
  await wybierz('szczegol', 'trawa'); await wybierzZdjecia('galeria', plik(BEZ_MIEJSCA, 'w.jpg'));
  ok('po wybraniu zdjęcia jest przełącznik', przelacznik(), [false, false]);
  await klik('#okno [name=wrazliwe]'); g.siec = false; await wyslij(); await idz('#/dziennik');
  ok('25: rozmazane od razu, jeszcze przed wysłaniem', [rozmyte('Wymioty: trawa'), rozmycie('Wymioty: trawa')], [[true], 'blur(11px)']);
  g.siec = true; await wyslane();
  ok('25: znak w arkuszu, za linkiem', /^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view#wrazliwe$/.test(ostatni()[11]), true);
  await klik(wiersz('Wymioty: trawa').querySelector('.miniatury button')); await doskutku(() => q('#podglad').open, 'podgląd');
  ok('25: dotknięte jest wyraźne, a link do oryginału bez znaku', [getComputedStyle(q('#podglad img')).filter,
    q('#podglad a').href + znak === ostatni()[11]], ['none', true]);
  await klik('#podglad [data-zamknij]'); await otworz('Wymioty: trawa');
  ok('25: w poprawianym wpisie też', [getComputedStyle(q('#okno .miniatury img')).filter, przelacznik()], ['none', [false, true]]);
  q('#okno').close();

  // Zdjęcia wgrane wcześniej, dwa naraz
  const dwa = wArkuszu('Inne'), oba = dwa.split(' ').map(l => l + znak).join(' ');
  await otworz('Inne'); ok('zdjęcie sprzed zmiany nie jest oznaczone', przelacznik(), [false, false]);
  await klik('#okno [name=wrazliwe]'); await wyslij(); await odczyt();
  ok('oznaczenie zdjęć, które już są', [rozmyte('Inne'), wArkuszu('Inne')], [[true, true], oba]);
  await klik(dymek('Cofnij')); await odczyt();
  ok('„Cofnij” oddaje poprzedni stan', [rozmyte('Inne'), wArkuszu('Inne')], [[false, false], dwa]);
  await otworz('Inne'); await klik('#okno [name=wrazliwe]'); await wybierzZdjecia('galeria', plik(BEZ_MIEJSCA, 'x.jpg')); await wyslij();
  await wyslane();
  ok('nowe zdjęcie razem z oznaczeniem starych', [rozmyte('Inne'), wArkuszu('Inne').split(' ').map(l => l.endsWith(znak))],
    [[true, true, true], [true, true, true]]);
  const zapytan = g.zapytan; await cz(400); ok('potem telefon już niczego nie dopisuje', [g.zapytan, D.S.kolejka.length], [zapytan, 0]);
  await otworz('Inne'); await klik('#okno [name=wrazliwe]'); await wyslij(); await wyslane(); await wyslane();
  ok('zdjęcie oznaczenia zostaje', [rozmyte('Inne'), wArkuszu('Inne').includes(znak)], [[false, false, false], false]);

  // Oznaczone, gdy zdjęcie jest jeszcze w telefonie
  g.siec = false; await objaw('Kulawizna'); await wybierzZdjecia('galeria', plik(BEZ_MIEJSCA, 'k.jpg')); await wyslij();
  await otworz('Kulawizna'); await klik('#okno [name=wrazliwe]'); await wyslij();
  ok('czekające zdjęcie też da się oznaczyć', [rozmyte('Kulawizna'), M.Z.czeka.at(-1).wrazliwe], [[true], true]);
  g.siec = true; await wyslane(); ok('i znak trafia do arkusza', ostatni()[11].endsWith(znak), true);
}

/** Scenariusz 26: w zapisanym objawie są te same opcje co przy dodawaniu. */
export async function testyPoprawiania(ok, e) {
  const { plik, otworz, D, g, objaw, odczyt, ostatni, wybierzZdjecia, wyslane } = e;
  const opcje = () => qa('#okno [name=szczegol]').map(x => x.value);
  const zaznaczone = () => qa('#okno [name=szczegol]:checked').map(x => x.value);
  await objaw('Kał'); const przyDodawaniu = opcje(); await wybierzZdjecia('galeria', plik(BEZ_MIEJSCA, 'n.jpg')); await wyslij();
  await klik(dymek('Zmień'));
  ok('26: te same opcje co przy dodawaniu', [q('#okno [name=objaw]').value, opcje(), zaznaczone()], ['Kał', przyDodawaniu, []]);
  await wybierz('szczegol', 'inny kolor'); await wybierz('szczegol', 'czarny, smolisty');
  ok('26: ostrzeżenie działa także tutaj', q('[data-ostrzezenie]').hidden, false);
  await wyslij(); await wyslane();
  ok('26: szczegóły w arkuszu', [ostatni()[3], Boolean(ostatni()[11])], ['Kał: czarny, smolisty, inny kolor', true]);
  await otworz('Kał: czarny, smolisty, inny kolor');
  ok('26: zapisane szczegóły są zaznaczone, a ostrzeżenie widać od razu', [zaznaczone(), q('[data-ostrzezenie]').hidden],
    [['czarny, smolisty', 'inny kolor'], false]);
  await zmienObjaw('Wymioty'); ok('inny objaw ma swoje opcje', [opcje()[0], zaznaczone()], ['jedzenie', []]);
  await zmienObjaw('Kał'); ok('powrót oddaje zaznaczone', zaznaczone(), ['czarny, smolisty', 'inny kolor']);
  await wybierz('szczegol', 'czarny, smolisty'); await wyslij(); await odczyt(); ok('odznaczony znika', ostatni()[3], 'Kał: inny kolor');

  // Wpisany w arkuszu: inna kolejność i własne słowa
  const k = g.karty.get('Rejestr'), nr = k.dane.findIndex(w => w?.[3] === 'Kał: inny kolor');
  k.dane[nr][3] = 'Kał: po trawie, luźny'; await odczyt(); await otworz('Kał: po trawie, luźny');
  ok('własne słowa z arkusza też są na liście', zaznaczone(), ['luźny', 'po trawie']);
  q('#okno [name=szczegoly]').value = 'rano'; await wyslij(); await odczyt();
  ok('sama notatka nie rusza treści', k.dane[nr].slice(3, 5), ['Kał: po trawie, luźny', 'rano']);

  // Objaw zapisany samymi słowami
  await otworz('Zmienny kolor kału');
  ok('objaw opisany słowami', [q('#okno [name=objaw]').value, q('#okno [name=opis]').value], ['Inne', 'Zmienny kolor kału']);
  q('#okno [name=opis]').value = ' '; await wyslij();
  ok('pusty opis bez zdjęcia nie przechodzi', tekst('#okno [data-blad]'), 'Napisz krótko, co się dzieje, albo dodaj zdjęcie.');
  await zmienObjaw('Kał'); await wybierz('szczegol', 'inny kolor'); await wyslij(); await odczyt();
  ok('da się go zamienić na opcje', D.dane().rejestr.filter(w => w.co === 'Kał: inny kolor').length, 1);
  await klik(dymek('Cofnij')); await odczyt();
  ok('i cofnąć', D.dane().rejestr.some(w => w.co === 'Zmienny kolor kału'), true);
  ok('po poprawkach nic nie zostało do rozstrzygnięcia', D.S.konflikty, []);
}
