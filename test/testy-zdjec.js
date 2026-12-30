// Zdjęcia bez ekranu: dzień ze zdjęcia, mniejsza wersja, linki, skrypt na udawanym Dysku i zgody. Ekran sprawdza testy-etapu-6.js.
import { DZIS, wyniki, zmyslonyArkusz } from '/test/pomoc.js';
import { udawanyGoogle } from '/test/udawany-google.js';
import { BEZ_MIEJSCA, PUSTY, Z_MIEJSCEM, obraz } from '/test/udawany-dysk.js';

const koder = new TextEncoder();
const zlacz = (...czesci) => new Uint8Array(czesci.flatMap(c => [...c]));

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
  const link = n => `https://drive.google.com/file/d/${n}/view`, dwa = `${link('abcdefghij1')} ${link('abcdefghij2')}`;
  ok('linki z arkusza', Z.linkiZdjec(`${dwa}, https://example.com/a.jpg notatka`).map(l => l.numer), ['abcdefghij1', 'abcdefghij2', null]);
  ok('inne adresy i puste', [Z.linkiZdjec('javascript:alert(1) http://a.pl'), Z.linkiZdjec(undefined)], [[], []]);
  ok('odjęcie jednego linku', [Z.bezZdjecia(dwa, 'abcdefghij1'), Z.bezZdjecia(link('abcdefghij1'), 'abcdefghij1')],
    [link('abcdefghij2'), '']);
  const oznaczone = Z.oznaczLinki(`${dwa}, rana na łapie`, true), z = '#wrazliwe';
  ok('znak przy każdym linku, reszta komórki bez zmian', oznaczone, `${link('abcdefghij1')}${z} ${link('abcdefghij2')}${z}, rana na łapie`);
  ok('drugi raz nic nie dopisuje, a zdjęcie znaku oddaje to, co było', [Z.oznaczLinki(oznaczone, true), Z.oznaczLinki(oznaczone, false),
    Z.oznaczLinki(undefined, true)], [oznaczone, `${dwa}, rana na łapie`, '']);
  ok('znak nie zmienia adresu ani numeru', Z.linkiZdjec(oznaczone).map(l => [l.adres, l.numer, l.wrazliwe]),
    [[link('abcdefghij1'), 'abcdefghij1', true], [link('abcdefghij2'), 'abcdefghij2', true]]);
  ok('odjęcie linku zostawia znak przy drugim', Z.bezZdjecia(oznaczone, 'abcdefghij1'), link('abcdefghij2') + z);
  const duze = await Z.zmniejsz(await obraz(3000, 1500)), male = await Z.zmniejsz(await obraz(300, 400));
  ok('dłuższy bok ma 2000 pikseli, a małe zdjęcie nie rośnie', [duze.pelne, duze.male, male.male],
    [[3000, 1500], [2000, 1000], [300, 400]]);
  const { width, height } = await createImageBitmap(duze.mala);
  ok('mniejsza wersja jest obrazem', [duze.mala.type, width, height], ['image/jpeg', 2000, 1000]);
}

async function testySkryptu(ok) {
  const g = await udawanyGoogle(zmyslonyArkusz()), { dysk } = g, linki = () => g.wiersze('Rejestr').map(w => w[11]).filter(Boolean);
  g.przygotuj(); g.doGet(); g.odpowiedzi.push('Ala', ''); g.polaczTelefon();
  const ala = g.klucz('Ala'), opis = { nazwa: 'a.jpg', typ: 'image/jpeg', rozmiar: 3, rozmiarMalej: 2 };
  const pytaj = (krok, tresc) => g.zapytaj(ala, 'zdjecie', { krok, ...tresc }), foldery = () => [...dysk.pliki.values()]
    .filter(p => p.mimeType === 'application/vnd.google-apps.folder');
  const wyslij = (adres, ...bajty) => dysk.zTelefonu(adres, { body: new Blob([new Uint8Array(bajty)], { type: 'image/jpeg' }) });
  ok('tylko zdjęcia i tylko do 100 MB', [{ ...opis, typ: 'text/html' }, { ...opis, rozmiar: 2e8 }, { ...opis, rozmiarMalej: 0 }, {}]
    .map(o => pytaj('miejsce', o).kod), Array(4).fill('ZDJECIE'));
  ok('zły numer i nieznany krok', [pytaj('gotowe', { id: '../x' }).kod, pytaj('mala', {}).kod, pytaj('usun', opis).kod,
    g.zapytaj('x', 'zdjecie', opis).kod], ['ZDJECIE', 'ZDJECIE', 'AKCJA', 'KLUCZ']);
  dysk.zgoda = false; const bezZgody = pytaj('miejsce', opis);
  ok('bez zgody mówi, co zrobić', [bezZgody.kod, bezZgody.blad.includes('appsscript.json'), foldery().length], ['DYSK', true, 0]);
  dysk.zgoda = true;
  const a = pytaj('miejsce', opis).zdjecie, b = pytaj('miejsce', opis).zdjecie, sesja = dysk.sesje.get(a.adres);
  ok('jeden folder na oryginały, a w nim jeden na mniejsze', [foldery().map(f => f.name), foldery()[1].parents, sesja.parents],
    [['Filip – zdjęcia', 'Mniejsze (dla aplikacji)'], [foldery()[0].id], [foldery()[0].id]]);
  ok('adresy dla tej aplikacji i tych plików', [sesja.name, sesja.mimeType, sesja.dlugosc, sesja.origin,
    dysk.sesje.get(a.adresMalej).dlugosc, new Set([a.id, a.idMalej, b.id, b.idMalej]).size],
  ['a.jpg', 'image/jpeg', '3', 'https://kgorski89-ai.github.io', '2', 4]);
  ok('klucz do Dysku nie wychodzi ze skryptu', JSON.stringify(a).includes('przepustka'), false);

  const wpis = g.zapytaj(ala, 'synchronizuj').dane.rejestr.at(-1).id, tenSam = { ...opis, id: a.id, idMalej: a.idMalej, wpis };
  const stan = tresc => pytaj('gotowe', tresc).zdjecie.stan;
  await wyslij(a.adres, 1, 2, 200); ok('sam oryginał to jeszcze nie wszystko', [stan(tenSam), linki()], ['brakuje', []]);
  const c = pytaj('miejsce', tenSam).zdjecie; ok('powtórka: te same numery, wysłanego pliku już nie chce', [c.id, c.adres], [a.id, null]);
  await wyslij(c.adresMalej, 7, 250);
  ok('ucięty plik nie dostaje linku', [stan({ ...tenSam, rozmiar: 4 }), linki()], ['uciete', []]);
  ok('nie ma takiego wpisu', stan({ ...tenSam, wpis: 'nic' }), 'bezWpisu');
  const link = id => `https://drive.google.com/file/d/${id}/view`;
  ok('link w arkuszu raz, także po powtórce', [stan(tenSam), stan(tenSam), linki()], ['ok', 'ok', [link(a.id)]]);
  const drugie = { ...opis, id: b.id, idMalej: b.idMalej, wpis }; await wyslij(b.adres, 1, 2, 3); await wyslij(b.adresMalej, 1, 2);
  ok('drugie zdjęcie dopisuje się obok', [stan(drugie), linki()], ['ok', [`${link(a.id)} ${link(b.id)}`]]);
  ok('mniejsza wersja wraca pod numerem oryginału', pytaj('mala', { id: a.id }).zdjecie.tresc, btoa('\x07\xfa'));
  ok('link wklejony ręcznie nie ma mniejszej wersji', pytaj('mala', { id: 'obcy-plik-123' }).zdjecie.tresc, null);

  const zmiana = (op, tresc) => g.zapytaj(ala, 'synchronizuj', { zmiany: [{ nr: 1, op, zakladka: 'rejestr', id: wpis, ...tresc }] });
  zmiana('usun'); ok('usunięty wpis: linku nie ma, oryginał zostaje', [linki(), dysk.oryginaly().length], [[], 2]);
  zmiana('przywroc', { pola: {} }); ok('przywrócony wraca ze zdjęciami', linki(), [`${link(a.id)} ${link(b.id)}`]);
  foldery()[0].wKoszu = true; pytaj('miejsce', opis); ok('folder w koszu: powstaje nowy', foldery().length, 3);

  const k = g.karty.get('Rejestr'); k.dane.forEach(w => w?.splice(11, 1));
  const bez = zmiana('dodaj', { id: 'bezkolumny', pola: { data: DZIS, kategoria: 'Objaw', co: 'Kał' } });
  ok('arkusz bez kolumny „Zdjęcie” działa', [bez.wyniki[0].stan, bez.dane.rejestr.length], ['ok', 11]);
  ok('a przy zdjęciu mówi, co zrobić', [pytaj('gotowe', drugie).kod, zmiana('zmien', { pole: 'zdjecie', bylo: [''], jest: 'x' })
    .wyniki[0].stan], ['PRZYGOTUJ', 'blad']);
  g.przygotuj(); ok('„Przygotuj arkusz” dokłada kolumnę', [k.dane[3][11], stan(drugie)], ['Zdjęcie', 'ok']);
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

export default async function testy() {
  const { ok } = wyniki('zdjęcia'), Z = await import('/js/zdjecia.js');
  await testyDnia(ok, Z); await testyZmniejszania(ok, Z); await testySkryptu(ok); await testyZgod(ok);
}
