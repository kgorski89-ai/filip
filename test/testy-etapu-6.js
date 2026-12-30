// Cały etap 6 na ekranie: zdjęcia przy objawach, wysyłka na udawany Dysk i drugi telefon. Numery scenariuszy są ze SPEC.md.
// Prawdziwego aparatu, galerii, zgody na Dysk i wysyłki do Google nie da się tu sprawdzić. Od tego jest telefon Karola.
import { DZIS, cz, doskutku, dymek, idz, kafelek, klik, q, qa, tekst, wybierz, wyniki, wyslij, zmyslonyArkusz } from '/test/pomoc.js';
import { udawanyGoogle } from '/test/udawany-google.js';
import { BEZ_MIEJSCA, PUSTY, Z_MIEJSCEM, obraz } from '/test/udawany-dysk.js';
import { testyPoprawiania, testyWrazliwych } from '/test/testy-objawow.js';

let BEZ_DATY; // prawdziwy obraz, ale bez danych aparatu
const plik = (bajty, nazwa, type = 'image/jpeg') => new File([bajty], nazwa, { type, lastModified: Date.parse(`${DZIS}T10:00:00Z`) });
const wiersz = co => qa('.wpisy li').find(x => tekst(x).includes(co));
const otworz = async co => { await idz('#/dziennik'); await klik(wiersz(co).querySelector('[data-a=wpis]')); };

/** Czyści zdjęcia w telefonie, jak w nowo połączonym. Bazy nie da się usunąć, bo trzyma ją otwarta aplikacja. */
const wyczyscTelefon = Z => new Promise((gotowe, zle) => {
  const r = indexedDB.open('filip-zdjecia', 1);
  r.onerror = () => zle(r.error);
  r.onsuccess = () => {
    const t = r.result.transaction(['czeka', 'male'], 'readwrite');
    ['czeka', 'male'].forEach(m => t.objectStore(m).clear());
    t.oncomplete = () => { r.result.close(); Z.czeka = []; Z.mini.clear(); gotowe(); };
  };
});

async function przygotujEkran() {
  const D = await import('/js/dane.js'), P = await import('/js/polaczenie.js'), M = await import('/js/pamiec-zdjec.js');
  const W = await import('/js/wysylka-zdjec.js'), g = await udawanyGoogle(zmyslonyArkusz()), { dysk } = g;
  await wyczyscTelefon(M.Z);
  g.przygotuj(); g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon();
  const spokoj = async () => { await cz(30); await doskutku(() => !P.stan.trwa && !W.wysylka.trwa, 'spokój'); await cz(30); };
  const odczyt = async () => { await P.odRazu(); await spokoj(); };
  /** Wysyłka, link w odczycie i jeszcze jedna wymiana, która sprząta. */
  const wyslane = async () => { await odczyt(); await cz(300); await spokoj(); await odczyt(); };
  /** Udaje wybierak Androida: aplikacja otwiera pole, a my wkładamy do niego pliki. */
  const otworzPole = async sposob => {
    const prawdziwe = HTMLInputElement.prototype.click;
    let pole;
    HTMLInputElement.prototype.click = function klikniecie() { pole = this; };
    try { await klik(`#okno [data-a=wybierz-zdjecia][data-id=${sposob}]`); } finally { HTMLInputElement.prototype.click = prawdziwe; }
    return pole;
  };
  const wloz = (pole, ...pliki) => {
    const dt = new DataTransfer(); pliki.forEach(p => dt.items.add(p));
    pole.files = dt.files; pole.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const wybierzZdjecia = async (sposob, ...pliki) => {
    const pole = await otworzPole(sposob);
    await odczyt(); // powrót z aparatu odczytuje arkusz i rysuje ekran od nowa
    wloz(pole, ...pliki);
    await doskutku(() => !tekst('[data-zdjecia]').includes('Czytam'), 'zdjęcie'); await cz(20);
  };
  const objaw = async nazwa => { await idz('#/'); await klik(kafelek('objaw')); await klik(`#okno [data-id="${nazwa}"]`); };
  const dzien = () => [q('#okno [name=kiedy]:checked').value, q('#okno [name=data]').value, q('#okno [data-inny]').hidden];
  const ostatni = () => g.wiersze('Rejestr').at(-1);
  await idz(`#/polacz/${/polacz\/([\w-]+)/.exec(g.maile[0].htmlBody)[1]}`);
  await doskutku(() => q('#okno').open, 'pytanie o połączenie'); await wyslij(); await odczyt();
  return { plik, wiersz, otworz, D, P, M, W, g, dysk, spokoj, odczyt, wyslane, otworzPole, wloz, wybierzZdjecia, objaw, dzien, ostatni };
}

async function testyDodawania(ok, e) {
  const { D, M, dysk, dzien, objaw, odczyt, ostatni, otworzPole, wybierzZdjecia, wloz, wyslane } = e;
  // ── Scenariusz 22: wczorajsze zdjęcie z galerii, bez szczegółów i notatki
  await objaw('Kał');
  const drogi = []; for (const n of ['aparat', 'galeria']) drogi.push(await otworzPole(n));
  ok('aparat i galeria', drogi.map(p => [p.type, p.accept, p.getAttribute('capture'), p.multiple, p.isConnected]),
    [['file', 'image/*', 'environment', false, false], ['file', 'image/*', null, true, false]]);
  ok('bez zdjęcia jest dziś', dzien(), ['dzis', DZIS, true]);
  await wybierzZdjecia('galeria', plik(Z_MIEJSCEM, '1000207002.jpg'));
  ok('22: dzień ze zdjęcia', [dzien(), tekst('[data-zdjecia] p')],
    [['wczoraj', '2027-03-09', true], 'Dzień wpisu jest ze zdjęcia: 9.03.2027.']);
  await wyslij(); await wyslane(); await idz('#/dziennik'); await klik('[data-a=czesc][data-id=objawy]');
  const [oryginal] = dysk.oryginaly(), link = `https://drive.google.com/file/d/${oryginal.id}/view`;
  ok('22: samo zdjęcie wystarcza, link w arkuszu', [ostatni().slice(0, 5), ostatni()[11]], [['2027-03-09', 'Objaw', '', 'Kał', ''], link]);
  ok('22: oryginał co do bajtu, bez zmniejszania', [dysk.oryginaly().length, oryginal.name, oryginal.typWysylki, oryginal.bajty],
    [1, '1000207002.jpg', 'image/jpeg', [...Z_MIEJSCEM]]);
  const [mala] = dysk.mniejsze(), kodMalej = String.fromCharCode(...mala.bajty);
  ok('mniejsza wersja osobno i bez danych o miejscu', [dysk.mniejsze().length, kodMalej.includes('Exif')], [1, false]);
  ok('22: miniatura w Dzienniku', qa('.wpisy li')[0].querySelector('.miniatury img').src.startsWith('blob:'), true);
  await klik('.miniatury button'); await doskutku(() => q('#podglad').open, 'duże zdjęcie');
  ok('22: duże zdjęcie i link do oryginału', [q('#podglad img').src.startsWith('blob:'), q('#podglad a').href, tekst('#podglad h2')],
    [true, link, 'Kał']);
  await klik('#podglad [data-zamknij]'); ok('zamknięcie', q('#podglad').open, false);

  // ── Scenariusz 24: zdjęcie bez daty
  await objaw('Wymioty'); await wybierzZdjecia('aparat', plik(BEZ_DATY, '1000207003.jpg'));
  ok('24: nie wpisuje dzisiejszego dnia', [dzien(), tekst('[data-zdjecia] p')],
    [['inny', '', false], 'To zdjęcie nie ma daty. Wybierz niżej dzień.']);
  const przed = D.dane().rejestr.length; await wyslij();
  ok('24: prosi o wybranie dnia', [tekst('#okno [data-blad]'), D.dane().rejestr.length], ['Wybierz dzień.', przed]);
  await wybierzZdjecia('galeria', plik(BEZ_MIEJSCA, 'b.jpg'));
  ok('drugie zdjęcie ma dzień', [dzien()[0], qa('#okno .miniatury img').length], ['wczoraj', 2]);
  await klik('#okno .miniatury [data-a=zdjecie]'); await doskutku(() => q('#podglad').open, 'podgląd');
  ok('wybrane zdjęcie można obejrzeć bez zamykania okna', [q('#okno').open, tekst('#podglad h2')], [true, 'Wybrane zdjęcie']);
  await klik('#podglad [data-zamknij]'); await klik('#okno [data-a=odrzuc-zdjecie]'); await klik('#okno [data-a=odrzuc-zdjecie]');
  ok('bez zdjęć wraca dziś', [dzien()[0], qa('#okno .miniatury img').length], ['dzis', 0]);
  await wybierz('kiedy', 'inny'); q('#okno [name=data]').value = '2027-03-05';
  q('#okno [name=data]').dispatchEvent(new Event('change', { bubbles: true }));
  await wybierzZdjecia('galeria', plik(BEZ_MIEJSCA, 'b.jpg'));
  ok('dzień wybrany ręcznie zostaje', [dzien(), tekst('[data-zdjecia] p')], [['inny', '2027-03-05', false], '']);
  await wybierzZdjecia('galeria', plik(PUSTY, 'x.heic', 'image/heic'), plik(PUSTY, 'x.txt', 'text/plain'));
  ok('plik, którego nie da się otworzyć', [tekst('#okno [data-blad]'), qa('#okno .miniatury img').length],
    ['Telefon nie umie otworzyć pliku „x.heic”. Wybierz zdjęcie w formacie JPG. „x.txt” to nie zdjęcie albo plik jest za duży.', 1]);
  const pozne = await otworzPole('galeria'); q('#okno').close(); await cz(20); await objaw('Inne'); wloz(pozne, plik(BEZ_MIEJSCA, 'p.jpg'));
  await cz(200); ok('zdjęcie z zamkniętego okna nie trafia do następnego', qa('#okno .miniatury img').length, 0);
  await wyslij(); ok('„Inne” bez opisu i bez zdjęcia', tekst('#okno [data-blad]'), 'Napisz krótko, co się dzieje, albo dodaj zdjęcie.');
  await wybierzZdjecia('galeria', plik(Z_MIEJSCEM, 'c.jpg'), plik(BEZ_MIEJSCA, 'd.jpg')); await wyslij(); await wyslane();
  ok('„Inne” z dwoma zdjęciami', [ostatni()[3], ostatni()[11].split(' ').length, dysk.oryginaly().length, M.Z.czeka.map(z => z.oryginal)],
    ['Inne', 2, 3, [null, null, null]]);
  await odczyt();

  // Na końcu, bo poprzedni test musi zdążyć przed upływem czasu na „Cofnij”
  await objaw('Kał');
  await wybierz('kiedy', 'inny'); await wybierzZdjecia('galeria', plik(BEZ_MIEJSCA, 'b.jpg'));
  ok('samo „Inny dzień”, bez wybrania daty, nie zatrzymuje dnia ze zdjęcia', [dzien(), tekst('[data-zdjecia] p')],
    [['wczoraj', '2027-03-09', true], 'Dzień wpisu jest ze zdjęcia: 9.03.2027.']);
  await wybierz('kiedy', 'dzis'); await wybierzZdjecia('galeria', plik(BEZ_MIEJSCA, 'b2.jpg'));
  ok('„Dziś” wybrane ręcznie zostaje', [dzien()[0], tekst('[data-zdjecia] p')], ['dzis', '']);
  q('#okno').close();
}

async function testyBezInternetu(ok, e) {
  const { D, M, P, W, g, dysk, objaw, odczyt, ostatni, spokoj, wybierzZdjecia, wyslane } = e;
  const poCofnieciu = async () => { for (const z of M.Z.czeka) await M.zmienZdjecie(z.id, { kiedy: Date.now() - 60000 }); await odczyt(); };
  await poCofnieciu(); ok('po wysłaniu zostaje tylko wersja do oglądania', [M.Z.czeka.length, M.Z.mini.size >= 3], [0, true]);

  // ── Scenariusz 23: bez internetu, zamknięcie aplikacji, zgubione odpowiedzi
  const wpisow = g.wiersze('Rejestr').length, plikow = dysk.oryginaly().length;
  await objaw('Kał'); await wybierz('szczegol', 'śluz'); await wybierzZdjecia('aparat', plik(BEZ_MIEJSCA, 'e.jpg')); g.siec = false;
  await wyslij(); await doskutku(() => P.stan.blad, 'nieudana wysyłka');
  M.Z.czeka = []; await D.wczytaj(); await M.wczytajZdjecia(); await idz('#/dziennik'); await idz('#/ustawienia');
  ok('23: zdjęcie przetrwało zamknięcie', [W.doWyslania().length, M.Z.czeka[0].oryginal.size,
    tekst('#ekran').includes('Zdjęcia do wysłania1')], [1, BEZ_MIEJSCA.length, true]);
  await idz('#/dziennik'); const li = wiersz('Kał: śluz');
  ok('23: miniatura jest od razu', [tekst(li).includes('czeka na wysłanie'), li.querySelectorAll('.miniatury img').length], [true, 1]);
  g.siec = true; dysk.telefon = 'blokada'; await odczyt();
  ok('23: wpis jest w arkuszu, choć zdjęcie nie przeszło', [g.wiersze('Rejestr').length, ostatni()[3], ostatni()[11] ?? '',
    dysk.oryginaly().length], [wpisow + 1, 'Kał: śluz', '', plikow]);
  await idz('#/'); ok('ekran główny mówi, że zdjęcie czeka', tekst('.pasek-stanu').includes('Zdjęcia czekające na wysłanie: 1.'), true);
  const { numer } = M.Z.czeka[0], pytan = dysk.zapytania.length; await odczyt();
  ok('następna próba nie od razu', dysk.zapytania.length, pytan);
  dysk.telefon = 'niema'; W.zdjeciaOdRazu(); await wyslane();
  ok('23: jeden wpis i jeden plik, choć telefon nie widział odpowiedzi', [g.wiersze('Rejestr').length, dysk.oryginaly().length,
    ostatni()[11], dysk.oryginaly().at(-1).bajty], [wpisow + 1, plikow + 1, `https://drive.google.com/file/d/${numer}/view`,
    [...BEZ_MIEJSCA]]);
  ok('pasek znika', q('.pasek-stanu'), null); dysk.telefon = 'ok'; await poCofnieciu();

  // Ucięty plik: nowy numer i jeszcze raz
  await objaw('Kał'); await wybierzZdjecia('aparat', plik(BEZ_MIEJSCA, 'f.jpg')); dysk.ucina = true; await wyslij(); await odczyt();
  ok('ucięty plik nie kasuje oryginału z telefonu', [W.doWyslania().length, M.Z.czeka[0].oryginal.size, M.Z.czeka[0].numer,
    ostatni()[11] ?? ''], [1, BEZ_MIEJSCA.length, null, '']);
  dysk.ucina = false; W.zdjeciaOdRazu(); await wyslane();
  ok('i wysyła się drugi raz', [W.doWyslania().length, /\/d\/plik-na-dysku-\d+\/view$/.test(ostatni()[11])], [0, true]);
  await poCofnieciu(); await spokoj();
}

async function testyStarychWpisow(ok, e) {
  const { D, M, W, g, dysk, objaw, odczyt, ostatni, wybierzZdjecia, wyslane } = e;
  const wArkuszu = co => g.wiersze('Rejestr').find(w => w[3] === co);
  const ileLinkow = co => (wArkuszu(co)[11] ?? '').split(' ').filter(Boolean).length;
  // ── Zdjęcie dodane do starszego objawu: dzień wpisu się nie zmienia
  await otworz('Zmienny kolor kału'); await wybierzZdjecia('galeria', plik(Z_MIEJSCEM, 'g.jpg'));
  ok('bez dopisku o dniu', [q('#okno [name=data]').value, tekst('[data-zdjecia] p')], ['2027-03-01', '']);
  await wyslij(); await wyslane();
  ok('zdjęcie przy starszym objawie', [wArkuszu('Zmienny kolor kału')[0], ileLinkow('Zmienny kolor kału')], ['2027-03-01', 1]);
  await klik(dymek('Cofnij')); await wyslane();
  ok('„Cofnij” zdejmuje link także po wysłaniu, a plik zostaje', [ileLinkow('Zmienny kolor kału'), M.Z.czeka.some(z => z.cofniete),
    dysk.oryginaly().at(-1).name], [0, false, 'g.jpg']);
  await otworz('Zmienny kolor kału'); ok('w oknie nie ma cofniętego zdjęcia', qa('#okno .miniatury').length, 0); q('#okno').close();
  await klik('[data-a=czesc][data-id=wszystko]'); await otworz('Morfologia');
  ok('zdjęcia są tylko przy objawach', q('#okno [data-a=wybierz-zdjecia]'), null); q('#okno').close();
  await klik('[data-a=czesc][data-id=objawy]');

  // ── Usunięcie i „Cofnij”
  const zdjec = () => qa('#ekran .miniatury img').length, przed = zdjec(), plikow = dysk.oryginaly().length;
  await otworz('Inne');
  ok('w oknie widać zapisane zdjęcia', qa('#okno .miniatury img').length, 2);
  await klik('#okno [data-a=usun]'); await odczyt();
  ok('usunięty wpis znika ze zdjęciami, a pliki zostają', [zdjec(), wArkuszu('Inne'), dysk.oryginaly().length],
    [przed - 2, undefined, plikow]);
  await klik(dymek('Cofnij')); await odczyt(); ok('„Cofnij” przywraca wpis ze zdjęciami', [zdjec(), ileLinkow('Inne')], [przed, 2]);

  // ── Wpis usunięty, zanim zdjęcie poszło
  await objaw('Apetyt'); await wybierzZdjecia('galeria', plik(BEZ_MIEJSCA, 'h.jpg'));
  g.siec = false; await wyslij(); await klik(dymek('Cofnij')); g.siec = true; await odczyt(); await idz('#/ustawienia');
  ok('zdjęcie cofniętego wpisu nie idzie na Dysk i nie czeka', [dysk.oryginaly().length, W.doWyslania().length, M.Z.czeka.length,
    tekst('#ekran').includes('Zdjęcia do wysłania')], [plikow, 0, 1, false]);
  await M.zmienZdjecie(M.Z.czeka[0].id, { kiedy: Date.now() - 31 * 864e5 }); await odczyt();
  ok('po 30 dniach znika z telefonu', M.Z.czeka.length, 0);
  ok('kopia danych ma linki', (await import('/js/kopia.js')).trescKopii().includes(wArkuszu('Inne')[11]), true);
  ok('nic nie zostało do rozstrzygnięcia', [D.S.konflikty, ostatni()[3]], [[], 'Inne']);
}

async function testyDrugiegoTelefonu(ok, e) {
  const { M, P, W, g, dysk, objaw, odczyt, ostatni, wybierzZdjecia, wyslane } = e;
  const linkow = g.wiersze('Rejestr').flatMap(w => (w[11] ?? '').split(' ').filter(Boolean)).length;
  const k = g.karty.get('Rejestr'), nr = k.dane.findIndex(w => w?.[3] === 'Zmienny kolor kału');
  k.dane[nr][11] = 'https://drive.google.com/file/d/wklejony-recznie/view'; await wyczyscTelefon(M.Z); await odczyt();
  ok('drugi telefon sam pobiera mniejsze wersje', [M.Z.mini.size, M.Z.czeka.length], [linkow, 0]);
  const wersja = await M.malaWersja(dysk.oryginaly()[0].id);
  await idz('#/dziennik');
  ok('drugi telefon też rozmazuje', [wiersz('Wymioty: trawa'), wiersz('Inne')].map(w => Boolean(w.querySelector('.rozmyte img'))),
    [true, false]);
  ok('te same bajty co na Dysku', [...new Uint8Array(await wersja.arrayBuffer())], dysk.mniejsze()[0].bajty);
  const pytan = () => dysk.zapytania.filter(z => z.includes('wklejony')).length, bylo = pytan(); await odczyt();
  ok('o wklejony ręcznie nie pyta w kółko', [bylo, pytan()], [1, 1]);
  g.siec = false; await idz('#/dziennik'); await klik('[data-id=wklejony-recznie]'); await doskutku(() => q('#podglad').open, 'podgląd');
  ok('bez mniejszej wersji jest wyjaśnienie i link', [q('#podglad img'), q('#podglad a').href.includes('wklejony')], [null, true]);
  await klik('#podglad [data-zamknij]');
  await klik('#ekran .miniatury button:has(img)'); await doskutku(() => q('#podglad').open, 'podgląd');
  ok('duże zdjęcie także bez internetu', q('#podglad img').src.startsWith('blob:'), true);
  await klik('#podglad [data-zamknij]'); g.siec = true;

  // ── Starszy skrypt i arkusz bez kolumny
  g.przerob = o => ({ ...o, wersja: '0.7' }); await odczyt(); const plikow = dysk.oryginaly().length;
  await objaw('Kał'); await wybierzZdjecia('aparat', plik(BEZ_MIEJSCA, 'i.jpg')); await wyslij(); await odczyt(); await idz('#/');
  ok('stary skrypt: zdjęcie czeka, a ekran mówi dlaczego', [dysk.oryginaly().length, W.doWyslania().length,
    tekst('.pasek-stanu').includes('nowszego skryptu')], [plikow, 1, true]);
  g.przerob = null; k.dane.forEach(w => w?.splice(11, 1)); await odczyt();
  ok('brak kolumny: mówi, co wybrać w menu', tekst('.pasek-stanu').includes('Przygotuj arkusz'), true);
  g.przygotuj(); W.zdjeciaOdRazu(); await wyslane();
  ok('po przygotowaniu dochodzi', [Boolean(ostatni()[11]), q('.pasek-stanu')], [true, null]);
  const raport = (await import('/js/kopia.js')).raport(P.stan);
  ok('raport bez adresów na Dysku', [/Zdjęcia: czeka 0, w telefonie \d+, błąd: brak/.test(raport), raport.includes('drive.google')],
    [true, false]);
  await wyczyscTelefon(M.Z); await P.rozlacz(); await idz('#/');
}

export default async function testy() {
  const { ok } = wyniki('etap 6');
  BEZ_DATY = new Uint8Array(await (await obraz(40, 30)).arrayBuffer());
  const e = await przygotujEkran();
  await testyDodawania(ok, e); await testyBezInternetu(ok, e); await testyStarychWpisow(ok, e); await testyWrazliwych(ok, e);
  await testyPoprawiania(ok, e); await testyDrugiegoTelefonu(ok, e);
}
