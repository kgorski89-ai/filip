// Próba do etapu 6: data ze zdjęcia, mniejsza wersja i droga oryginału na Dysk. Numery scenariuszy są ze SPEC.md.
// Prawdziwego wybieraka zdjęć w Androidzie, zgody na Dysk i wysyłki do Google nie da się tu sprawdzić. Od tego jest próba na telefonie.
import { DZIS, cz, doskutku, idz, klik, q, qa, tekst, wyniki, wyslij, zmyslonyArkusz } from '/test/pomoc.js';
import { udawanyGoogle } from '/test/udawany-google.js';
import { BEZ_MIEJSCA, Z_MIEJSCEM } from '/test/udawany-dysk.js';

const PUSTY = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), koder = new TextEncoder();
const zlacz = (...czesci) => new Uint8Array(czesci.flatMap(c => [...c]));
const plik = (bajty, nazwa, type = 'image/jpeg') => new File([bajty], nazwa, { type, lastModified: Date.parse(`${DZIS}T10:00:00Z`) });
const obraz = (width, height) => new Promise(ok => {
  const c = Object.assign(document.createElement('canvas'), { width, height });
  c.getContext('2d').fillRect(0, 0, width, height);
  c.toBlob(ok, 'image/jpeg');
});

async function testyDnia(ok, Z) {
  ok('data z aparatu, w obu kolejnościach bajtów', [Z.zExif(Z_MIEJSCEM), Z.zExif(BEZ_MIEJSCA)],
    [{ dzien: '2027-03-09', miejsce: true }, { dzien: '2027-03-09', miejsce: false }]);
  const daleko = zlacz(koder.encode('ftypheic Exif'), new Uint8Array(5000), Z_MIEJSCEM.slice(20));
  ok('dane aparatu w głębi pliku, jak w HEIC', Z.zExif(daleko).dzien, '2027-03-09');
  ok('plik bez danych i ucięty', [Z.zExif(PUSTY), Z.zExif(new Uint8Array()), Z.zExif(Z_MIEJSCEM.slice(0, 60)).dzien,
    Z.zExif(Z_MIEJSCEM.slice(0, 130)).dzien], [{ dzien: null, miejsce: false }, { dzien: null, miejsce: false }, null, null]);
  ok('data z nazwy', ['IMG_20261230_101500.jpg', '20261230_101500.jpg', 'PXL_20261230_101500123.jpg', 'IMG-20261230-WA0001.jpg',
    'Screenshot_2026-12-30-10-15-00.png'].map(Z.dzienZNazwy), Array(5).fill('2026-12-30'));
  ok('to nie jest data', ['1000207002.jpg', '20261399.jpg', 'IMG_0042.HEIC', 'zdjęcie.jpg', '120261230.jpg'].map(Z.dzienZNazwy),
    Array(5).fill(null));
  ok('najpierw z pliku, potem z nazwy (scenariusz 22)', [Z.dzienZdjecia(Z_MIEJSCEM, 'IMG_20270101_1.jpg', DZIS),
    Z.dzienZdjecia(PUSTY, 'IMG_20270101_1.jpg', DZIS)], [{ miejsce: true, dzien: '2027-03-09', skad: 'z pliku' },
    { miejsce: false, dzien: '2027-01-01', skad: 'z nazwy' }]);
  ok('bez daty niczego nie zgaduje (scenariusz 24)', Z.dzienZdjecia(PUSTY, '1000207002.jpg', DZIS).dzien, null);
  ok('dzień z przyszłości się nie liczy', Z.dzienZdjecia(Z_MIEJSCEM, 'IMG_20270308_1.jpg', '2027-03-08'),
    { miejsce: true, dzien: '2027-03-08', skad: 'z nazwy' });
}

async function testyZmniejszania(ok, Z) {
  const duze = await Z.zmniejsz(await obraz(3000, 1500)), male = await Z.zmniejsz(await obraz(300, 400));
  ok('dłuższy bok ma 2000 pikseli, a małe zdjęcie nie rośnie', [duze.pelne, duze.male, male.male],
    [[3000, 1500], [2000, 1000], [300, 400]]);
  const { width, height } = await createImageBitmap(duze.mala);
  ok('mniejsza wersja jest obrazem', [duze.mala.type, width, height], ['image/jpeg', 2000, 1000]);
}

async function testySkryptu(ok) {
  const g = await udawanyGoogle(zmyslonyArkusz()), { dysk } = g;
  g.przygotuj(); g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon();
  const ala = g.klucz('Ala'), opis = { nazwa: 'a.jpg', typ: 'image/jpeg', rozmiar: 3 };
  const pytaj = (krok, tresc) => g.zapytaj(ala, 'zdjecie', { krok, ...tresc }), foldery = () => [...dysk.pliki.values()]
    .filter(p => p.mimeType === 'application/vnd.google-apps.folder');
  ok('tylko zdjęcia i tylko do 50 MB', [{ ...opis, typ: 'text/html' }, { ...opis, rozmiar: 6e7 }, { ...opis, rozmiar: 0 }, {}]
    .map(o => pytaj('miejsce', o).kod), Array(4).fill('ZDJECIE'));
  ok('zły numer i nieznany krok', [pytaj('sprawdz', { id: '../x' }).kod, pytaj('usun', opis).kod, g.zapytaj('x', 'zdjecie', opis).kod],
    ['ZDJECIE', 'AKCJA', 'KLUCZ']);
  dysk.zgoda = false; const bezZgody = pytaj('miejsce', opis);
  ok('bez zgody mówi, co zrobić', [bezZgody.kod, bezZgody.blad.includes('appsscript.json'), foldery().length], ['DYSK', true, 0]);
  dysk.zgoda = true; const a = pytaj('miejsce', opis), b = pytaj('miejsce', opis);
  const sesja = dysk.sesje.get(a.zdjecie.adres);
  ok('jeden folder na wszystkie zdjęcia', [foldery().map(f => f.name), sesja.parents[0] === foldery()[0].id, a.zdjecie.id !== b.zdjecie.id],
    [['Filip – zdjęcia'], true, true]);
  ok('adres dla tej aplikacji i tego pliku', [sesja.name, sesja.mimeType, sesja.dlugosc, sesja.origin, a.zdjecie.origin],
    ['a.jpg', 'image/jpeg', '3', 'https://kgorski89-ai.github.io', true]);
  ok('klucz do Dysku nie wychodzi ze skryptu', JSON.stringify(a).includes('przepustka'), false);
  dysk.origin = false; ok('Apps Script nie zna nagłówka Origin', pytaj('miejsce', opis).zdjecie.origin, false); dysk.origin = true;
  foldery()[0].wKoszu = true; pytaj('miejsce', opis); ok('folder w koszu: powstaje nowy', foldery().length, 2);
  ok('jeszcze nie dotarło', pytaj('sprawdz', { id: a.zdjecie.id }).zdjecie, null);
}

/** Bez wpisanego uprawnienia Apps Script odmówiłby także alertom i mailom, bo lista w appsscript.json zastępuje automatyczną. */
async function testyZgod(ok) {
  const kod = await (await fetch('/google/Kod.gs')).text(), { oauthScopes, webapp } = await (await fetch('/google/appsscript.json')).json();
  const potrzebne = { SpreadsheetApp: 'spreadsheets', MailApp: 'script.send_mail', Session: 'userinfo.email',
    'ScriptApp.newTrigger': 'script.scriptapp', UrlFetchApp: 'script.external_request', getOAuthToken: 'drive.file' };
  ok('appsscript.json ma dokładnie te zgody, których używa skrypt', oauthScopes.map(s => s.split('/auth/')[1]).sort(),
    Object.entries(potrzebne).filter(([u]) => kod.includes(u)).map(([, z]) => z).sort());
  ok('i to samo wdrożenie co dotąd', webapp, { executeAs: 'USER_DEPLOYING', access: 'ANYONE_ANONYMOUS' });
  const usluga = /\b(DriveApp|GmailApp|CalendarApp|DocumentApp|ContactsApp|FormApp|showSidebar|showModalDialog|showModelessDialog)\b/;
  ok('żadna usługa nie wymaga innej zgody', usluga.exec(kod.replace(/^\/\/.*$/gm, ''))?.[0] ?? null, null);
  const strona = await (await fetch('/index.html')).text();
  ok('zabezpieczenie strony wpuszcza Dysk', /connect-src [^;]*https:\/\/www\.googleapis\.com[ ;]/.test(strona), true);
}

async function testyEkranu(ok) {
  const D = await import('/js/dane.js'), P = await import('/js/polaczenie.js'), Kopia = await import('/js/kopia.js');
  const { proba } = await import('/js/akcje-zdjec.js'), g = await udawanyGoogle(zmyslonyArkusz()), { dysk } = g;
  const odczyt = async () => { await P.odRazu(); await doskutku(() => !P.stan.trwa, 'odczyt'); await cz(20); };
  /** Udaje wybierak Androida: aplikacja otwiera pole, a my wkładamy do niego pliki. */
  const otworzPole = async sposob => {
    const prawdziwe = HTMLInputElement.prototype.click;
    let pole;
    HTMLInputElement.prototype.click = function klikniecie() { pole = this; };
    try { await klik(`[data-a=zdjecie][data-id=${sposob}]`); } finally { HTMLInputElement.prototype.click = prawdziwe; }
    return pole;
  };
  const wybierz = async (sposob, ...pliki) => {
    const dt = new DataTransfer(), pole = await otworzPole(sposob), ile = proba.zdjecia.length;
    await odczyt(); // powrót z aparatu odczytuje arkusz i rysuje ekran od nowa
    pliki.forEach(p => dt.items.add(p)); pole.files = dt.files; pole.dispatchEvent(new Event('change', { bubbles: true }));
    await doskutku(() => proba.zdjecia.length === ile + pliki.length && !proba.trwa, 'zdjęcie'); await cz(20);
  };
  const wyslijNaDysk = async () => { await klik('[data-a=wyslij-zdjecia]'); await doskutku(() => !proba.trwa, 'wysyłka'); await cz(20); };
  const wynik = nr => tekst(qa('[data-wynik]').at(nr)), wpisow = () => g.wiersze('Rejestr').length;
  g.przygotuj(); g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon();
  g.przerob = o => ({ ...o, wersja: '0.6' });
  await idz(`#/polacz/${/polacz\/([\w-]+)/.exec(g.maile[0].htmlBody)[1]}`);
  await doskutku(() => q('#okno').open, 'pytanie o połączenie'); await wyslij(); await odczyt(); await idz('#/ustawienia');
  const przed = wpisow();
  const drogi = []; for (const n of ['aparat', 'galeria', 'pliki']) drogi.push(await otworzPole(n));
  ok('trzy drogi do zdjęcia', drogi.map(p => [p.type, p.accept, p.getAttribute('capture'), p.multiple]),
    [['file', 'image/*', 'environment', false], ['file', 'image/*', null, true], ['file', 'image/*,application/x-filip', null, true]]);
  ok('pole jest poza ekranem, więc rysowanie ekranu go nie zgubi', drogi.map(p => p.isConnected), [false, false, false]);

  await wybierz('galeria', plik(Z_MIEJSCEM, '1000207002.jpg'), plik(PUSTY, 'IMG_20270301_1.heic', 'image/heic'));
  ok('co telefon wie o zdjęciu', [wynik(0).includes('16×8'), wynik(0).includes('Dzień9.03.2027 (z pliku)'),
    wynik(0).includes('Miejsce w plikujest'), wynik(0).includes('Mniejsza wersja16×8')], [true, true, true, true]);
  ok('zdjęcie bez podglądu ma dzień i zrozumiały błąd', [wynik(1).includes('1.03.2027 (z nazwy)'), wynik(1).includes('nie da się pokazać')],
    [true, true]);
  ok('stary skrypt: mówi, że trzeba nowszego', [tekst('#ekran').includes('Wysyłka na Dysk wymaga nowszego skryptu'),
    q('[data-a=wyslij-zdjecia]')], [true, null]);
  await klik('[data-a=male-zdjecie]'); ok('mniejszą wersję można obejrzeć', q('#okno img').src.startsWith('blob:'), true);
  q('#okno').close(); g.przerob = null; await odczyt();

  await wyslijNaDysk();
  ok('oryginały na Dysku co do bajtu, bez zmniejszania', dysk.zdjecia().map(z => [z.name, z.typWysylki, z.bajty]),
    [['1000207002.jpg', 'image/jpeg', [...Z_MIEJSCEM]], ['IMG_20270301_1.heic', 'image/heic', [...PUSTY]]]);
  ok('widać drogę i link', [/Na Dyskuwprost w [\d,]+ s \(kod 200\)/.test(wynik(0)), qa('#ekran a[href^="https://drive.google.com/"]').length,
    q('[data-a=wyslij-zdjecia]')], [true, 2, null]);

  dysk.telefon = 'niema'; await wybierz('aparat', plik(BEZ_MIEJSCA, 'b.jpg')); await wyslijNaDysk();
  ok('plik dotarł bez odpowiedzi: skrypt to potwierdza', [/wprost .*TypeError/.test(wynik(-1)), dysk.zdjecia().length], [true, 3]);
  dysk.telefon = 'blokada'; await wybierz('pliki', plik(BEZ_MIEJSCA, 'c.jpg')); await wyslijNaDysk();
  ok('Dysk nie wpuszcza telefonu: plik idzie przez skrypt', [/przez skrypt/.test(wynik(-1)), dysk.zdjecia().at(-1).bajty],
    [true, [...BEZ_MIEJSCA]]);
  dysk.telefon = 'ok'; dysk.ucina = true; await wybierz('pliki', plik(BEZ_MIEJSCA, 'd.jpg')); await wyslijNaDysk();
  ok('ucięty plik to błąd', [tekst('#dymek span'), proba.zdjecia.at(-1).dysk], ['Na Dysk nie dotarł cały plik.', undefined]);
  dysk.ucina = false; g.siec = false; await wyslijNaDysk(); ok('bez internetu', tekst('#ekran').includes('Arkusz nie odpowiada.'), true);
  g.siec = true; await wyslijNaDysk();
  ok('ponowna wysyłka się udaje i kasuje błąd', [Boolean(proba.zdjecia.at(-1).dysk), proba.blad], [true, '']);

  const raport = Kopia.raport(P.stan, proba).split('\n').filter(w => w.startsWith('Zdjęcie ('));
  ok('raport ma każde zdjęcie, bez adresu na Dysku', [raport.length, /galeria\): Plik: 1000207002\.jpg, image\/jpeg.*wprost/.test(raport[0]),
    raport.join().includes('drive.google')], [5, true, false]);
  ok('próba niczego nie zapisuje w arkuszu', [wpisow(), D.S.kolejka.length], [przed, 0]);
  await P.rozlacz(); await idz('#/');
}

export default async function testy() {
  const { ok } = wyniki('zdjęcia'), Z = await import('/js/zdjecia.js');
  await testyDnia(ok, Z); await testyZmniejszania(ok, Z); await testySkryptu(ok); await testyZgod(ok); await testyEkranu(ok);
}
