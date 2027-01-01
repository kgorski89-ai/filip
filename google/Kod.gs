/**
 * FILIP – część w Arkuszu Google (wersja 1.2)
 *
 * Wklej ten plik w: Arkusz → Rozszerzenia → Apps Script (plik Kod.gs). Instrukcja krok po kroku: README.md.
 *
 * Co robi: przyjmuje wpisy z telefonu, dopisuje je do zakładek „Rejestr”, „Waga”, „Plan dzienny”, „Alerty” i „Leki i suplementy”
 * i oddaje telefonowi aktualne dane.
 * Zakładki z wynikami badań („Krew”, „Mocz”, „Kał”) i z pytaniami ankiety („Ankieta LOAD”) tylko czyta.
 * Usunięty wpis przenosi do zakładki „Kosz”. Kolumn z formułami nie zmienia. Ręczną datę w zakładce „Terminy” kasuje tylko wtedy,
 * gdy przyszedł nowszy wpis tego rodzaju, i oddaje ją po cofnięciu wpisu.
 * O porach z zakładki „Alerty” wysyła przypomnienie na telefon przypisanej osoby, a gdy jej nie ma, na telefon drugiej.
 * Alert, który nie doszedł, wysyła jeszcze raz, gdy tylko się da, ale najpóźniej tego samego dnia.
 * Co pół godziny sprawdza, czy telefon może dostać alert, a gdy nie może, wysyła o tym maila osobie, której to dotyczy.
 * Zdjęcia objawów zapisuje w swoim folderze na Dysku, a link w kolumnie „Zdjęcie”. Dostęp ma tylko do plików, które sam tam
 * założył (plik appsscript.json).
 * Klucze dostępu są we właściwościach skryptu, a nie w tym pliku.
 */
const WERSJA = '1.2'; // telefon porównuje ją jak liczbę, więc po 0.9 nie może być 0.10
const ADRES_APLIKACJI = 'https://kgorski89-ai.github.io/filip/';

/**
 * „wymagane” to pole, bez którego wpis nie ma sensu. „nowe” to kolumny, które dokłada „Przygotuj arkusz”. Bez nich reszta działa.
 * „zawijaj”: w tych kolumnach widać cały tekst, tak jak w pozostałych kolumnach zakładki.
 */
const ZAKLADKI = {
  rejestr: { arkusz: 'Rejestr', formuly: [], skad: 'skad', wymagane: 'data', nowe: ['zdjecie'],
    pola: { data: 'Data', kategoria: 'Kategoria', rodzaj: 'Rodzaj (do terminów)', co: 'Co',
    szczegoly: 'Szczegóły i wynik', placowka: 'Placówka, osoba', skad: 'Skąd wpis', sprawdz: 'Do sprawdzenia', zdjecie: 'Zdjęcie' } },
  waga: { arkusz: 'Waga', formuly: ['Zmiana (kg)'], skad: 'skad', wymagane: 'data',
    pola: { data: 'Data', kg: 'Waga (kg)', skad: 'Skąd', uwagi: 'Uwagi' } },
  plan: { arkusz: 'Plan dzienny', formuly: [], skad: 'skad', wymagane: 'nazwa',
    pola: { od: 'Od', do: 'Do', pora: 'Pora', rodzaj: 'Rodzaj', nazwa: 'Nazwa', ilosc: 'Ilość', uwagi: 'Uwagi', skad: 'Skąd wpis' } },
  alerty: { arkusz: 'Alerty', formuly: [], skad: 'skad', wymagane: 'co',
    pola: { co: 'Co', godzina: 'Godzina', osoba: 'Osoba', od: 'Od', do: 'Do', skad: 'Skąd wpis' } },
  leki: { arkusz: 'Leki i suplementy', formuly: [], skad: 'skad', wymagane: 'nazwa', zawijaj: true,
    nowe: ['rodzaj', 'ostrzezenia', 'wDomu', 'waznosc', 'sztuk', 'skad'],
    pola: { nazwa: 'Lek, suplement', poCo: 'Po co', dawka: 'Dawka z dokumentów', kiedy: 'Kiedy', status: 'Status',
      uwagi: 'Uwagi, tolerancja', rodzaj: 'Rodzaj', ostrzezenia: 'Ostrzeżenia', wDomu: 'W domu', waznosc: 'Ważne do', sztuk: 'Ile sztuk',
      skad: 'Skąd wpis' } },
};
/** Wyniki badań. Porządkuje je dopiero telefon, więc nowy parametr albo inny wygląd nie wymagają nowego skryptu. */
const WYNIKI = {
  krew: { arkusz: 'Krew', kolumny: ['Parametr', 'Norma od', 'Norma do'] },
  mocz: { arkusz: 'Mocz', kolumny: ['Data', 'Dokument'] },
  kal: { arkusz: 'Kał', kolumny: ['Data', 'Dokument'] },
};
/** Pytania ankiety są tylko w arkuszu, bo ich treści nie wolno publikować razem z aplikacją. */
const ANKIETA = { arkusz: 'Ankieta LOAD', kolumny: ['Nr', 'Część', 'Pytanie', '0 punktów', '1 punkt', '2 punkty', '3 punkty', '4 punkty'] };
const DATY = ['data', 'od', 'do', 'waznosc'];
const KOSZ = { arkusz: 'Kosz', kolumny: ['Usunięto', 'Kto', 'Zakładka', 'ID', 'Data', 'Co', 'Dalej: komórki usuniętego wiersza'], od: 7 };
/**
 * Alert wychodzi w ciągu „okno” minut od swojej pory, a zaległy do końca dnia (ustalenie 150). „coIle” to minuty między sprawdzeniami
 * godziny. Google czeka na telefon bez internetu do północy, a późnym wieczorem przynajmniej „waznosc” sekund.
 * „adres” to minuty między sprawdzeniami, czy telefon ma jeszcze adres.
 * Nieobecność to wiersz tej samej zakładki, tylko bez godziny.
 */
const ALERT = { okno: 30, coIle: 5, waznosc: 3600, adres: 30, nieobecnosc: 'nieobecność' };
/** Folder z oryginałami i podfolder z wersjami do oglądania w telefonie. „maks” to rozmiar w bajtach, powyżej którego to nie zdjęcie. */
const ZDJECIA = { folder: 'Filip – zdjęcia', mniejsze: 'Mniejsze (dla aplikacji)', maks: 100 * 1024 * 1024 };
/** Rodzaje, których nie było w arkuszu przed aplikacją. */
const NOWE_RODZAJE = [
  { co: 'Groomer', miesiace: 4, uwagi: 'Około 3 razy w roku. Wpis dodaje aplikacja.' },
  { co: 'Gruczoły', miesiace: '', uwagi: 'Bez stałego odstępu, zwykle raz w roku, gdy pies więcej się liże.' },
];

const wlasciwosci_ = () => PropertiesService.getScriptProperties();
const zapisane_ = nazwa => JSON.parse(wlasciwosci_().getProperty(nazwa) || '{}');
const zapamietaj_ = (nazwa, co) => wlasciwosci_().setProperty(nazwa, JSON.stringify(co));
/** Zwykłe obiekt[klucz] znalazłoby też wbudowane nazwy, na przykład „constructor”, i przepuściło je jako klucz dostępu. */
const z_ = (obiekt, klucz) =>
  (typeof klucz === 'string' && Object.prototype.hasOwnProperty.call(obiekt, klucz) ? obiekt[klucz] : undefined);
function blad_(kod, tekst) { const e = new Error(tekst); e.kod = kod; return e; }

// ───────── Menu w Arkuszu ─────────

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Filip')
    .addItem('1. Przygotuj arkusz', 'przygotuj')
    .addItem('2. Połącz telefon', 'polaczTelefon')
    .addSeparator()
    .addItem('Odłącz osobę', 'odlaczOsobe')
    .addToUi();
}

/** Można uruchomić ponownie: dopisuje tylko to, czego brakuje. Kopię arkusza robi raz, przed pierwszą zmianą. */
function przygotuj() {
  const ui = SpreadsheetApp.getUi(), s = SpreadsheetApp.getActiveSpreadsheet(), w = wlasciwosci_();
  let kopia = w.getProperty('kopia');
  if (!kopia) {
    kopia = s.getName() + ' – kopia przed aplikacją ' + Utilities.formatDate(new Date(), s.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
    s.copy(kopia);
    w.setProperty('kopia', kopia);
  }
  w.setProperty('arkusz', s.getId());
  const kolumny = opis => Object.keys(opis.pola).map(p => opis.pola[p]);
  nowaZakladka_(s, ZAKLADKI.plan.arkusz, kolumny(ZAKLADKI.plan), ['Od', 'Do'],
    'Co pies dostaje i co dostawał. „Do” to ostatni dzień, a puste „Do” znaczy, że dostaje to teraz. Każda zmiana to nowy wiersz.');
  nowaZakladka_(s, ANKIETA.arkusz, ANKIETA.kolumny, [],
    'Pytania dla aplikacji, od wiersza 5. Treść należy do University of Liverpool i jest tylko do prywatnego użytku.');
  const noweAlerty = nowaZakladka_(s, ZAKLADKI.alerty.arkusz, kolumny(ZAKLADKI.alerty), ['Od', 'Do'],
    'Kiedy i komu przypomnieć o karmieniu i spacerach. Nieobecność ma dni zamiast godziny. Najprościej zmieniać to w telefonie.');
  nowaZakladka_(s, ZAKLADKI.leki.arkusz, kolumny(ZAKLADKI.leki), ['Ważne do'],
    'Apteczka: co pies dostaje, dostawał i co ma w domu. Lek z Planu dziennego aplikacja sama pokazuje jako obecny.');
  Object.keys(ZAKLADKI).forEach(t => noweKolumny_(s, ZAKLADKI[t]));
  kosz_(s);
  if (noweAlerty) karmieniaZPlanu_(s);
  dopiszRodzaje_(s);
  dopiszTerminy_(s);
  klucz_('kluczAlertow');
  zegarAlertow_();
  ui.alert('Gotowe', 'Arkusz jest przygotowany. Kopia sprzed zmian to plik „' + kopia + '” na Twoim Dysku. Dalej prowadzi README.',
    ui.ButtonSet.OK);
}

/** Pusta zakładka z opisem i nagłówkiem w 4. wierszu. „daty” to nazwy kolumn z datą. Istniejącej nie zmienia i oddaje wtedy false. */
function nowaZakladka_(s, nazwa, kolumny, daty, opis) {
  const naglowek = 4;
  if (s.getSheetByName(nazwa)) return false;
  const a = s.insertSheet(nazwa, s.getNumSheets()), ile = a.getMaxRows() - naglowek;
  a.getRange(1, 1).setValue(nazwa).setFontWeight('bold');
  a.getRange(2, 1).setValue(opis);
  a.getRange(naglowek, 1, 1, kolumny.length).setValues([kolumny]).setFontWeight('bold');
  a.setFrozenRows(naglowek);
  a.getRange(naglowek + 1, 1, ile, kolumny.length).setNumberFormat('@'); // inaczej „12.00” mogłoby stać się liczbą
  daty.forEach(n => a.getRange(naglowek + 1, kolumny.indexOf(n) + 1, ile, 1).setNumberFormat('yyyy-mm-dd'));
  return true;
}

/** Na start lista alertów ma godziny karmienia z planu. Osoby skrypt nie zgaduje, wybiera się ją w telefonie. */
function karmieniaZPlanu_(s) {
  const k = { s: s, strefa: s.getSpreadsheetTimeZone(), tabele: {} }, dzis = Utilities.formatDate(new Date(), k.strefa, 'yyyy-MM-dd');
  tabela_(k, 'plan').wpisy.filter(w => /^karma/i.test(w.rodzaj) && minuty_(w.pora) !== null && !(w.od > dzis) && (!w.do || w.do >= dzis))
    .map(w => w.pora).filter((g, i, lista) => lista.indexOf(g) === i).sort((a, b) => minuty_(a) - minuty_(b))
    .forEach(g => dodaj_(k, { op: 'przywroc', zakladka: 'alerty', id: noweId_(),
      pola: { co: 'karmienie', godzina: g, skad: ZAKLADKI.plan.arkusz } }));
}

/** Dokłada na końcu ukryte ID i kolumny z „nowe”. Nic się nie przesuwa, więc stare wiersze w Koszu nadal pasują. */
function noweKolumny_(s, opis) {
  const a = arkusz_(s, opis.arkusz), n = naglowek_(a, [opis.pola[Object.keys(opis.pola)[0]]]);
  ['ID'].concat((opis.nowe || []).map(p => opis.pola[p])).filter(x => n.kol[x] === undefined).forEach(nazwa => {
    const k = Math.max.apply(null, Object.keys(n.kol).map(x => n.kol[x])) + 2;
    if (k > a.getMaxColumns()) a.insertColumnsAfter(a.getMaxColumns(), k - a.getMaxColumns());
    a.getRange(n.wiersz, k).setValue(nazwa).setFontWeight('bold');
    if (nazwa === 'ID') a.hideColumns(k);
    else {
      a.showColumns(k); // mogła powstać z ukrytej kolumny obok
      a.getRange(n.wiersz + 1, k, a.getMaxRows() - n.wiersz, 1)
        .setWrapStrategy(opis.zawijaj ? SpreadsheetApp.WrapStrategy.WRAP : SpreadsheetApp.WrapStrategy.CLIP);
    }
    n.kol[nazwa] = k - 1;
  });
  // Filtr musi obejmować te kolumny, inaczej sortowanie rozdzieliłoby wpisy od ich ID i zdjęć.
  const f = a.getFilter(), ostatnia = ostatniaKolumna_(opis, n.kol);
  if (!f || f.getRange().getLastColumn() > ostatnia) return;
  const z = f.getRange(), kryteria = [];
  for (let k = z.getColumn(); k <= z.getLastColumn(); k++) kryteria.push([k, f.getColumnFilterCriteria(k)]);
  f.remove();
  const nowy = a.getRange(z.getRow(), z.getColumn(), a.getMaxRows() - z.getRow() + 1, ostatnia + 2 - z.getColumn()).createFilter();
  kryteria.forEach(x => { if (x[1]) nowy.setColumnFilterCriteria(x[0], x[1]); });
}

/** Ostatnia kolumna, o którą dba skrypt, liczona od zera. */
const ostatniaKolumna_ = (opis, kol) => Math.max.apply(null, Object.keys(opis.pola).map(p => kol[opis.pola[p]] || 0).concat(kol.ID));

function dopiszRodzaje_(s) {
  const a = arkusz_(s, 'Instrukcja'), nazwa = 'Rodzaje (do terminów)', n = naglowek_(a, [nazwa]), k = n.kol[nazwa] + 1;
  const lista = a.getRange(n.wiersz + 1, k, a.getMaxRows() - n.wiersz, 1).getValues().map(x => String(x[0]).trim());
  NOWE_RODZAJE.filter(r => lista.indexOf(r.co) < 0).forEach(r => {
    const i = lista.indexOf('');
    a.getRange(n.wiersz + 1 + i, k).setValue(r.co);
    lista[i] = r.co;
  });
}

function dopiszTerminy_(s) {
  const t = terminy_(s);
  NOWE_RODZAJE.filter(r => !t.wiersze.some(w => w.co === r.co)).forEach(r => {
    const ostatni = Math.max.apply(null, t.wiersze.map(w => w.nr)), nr = ostatni + 1, ile = t.arkusz.getLastColumn();
    // Cały wiersz z góry, razem z formułami. Potem wymieniamy tylko komórki do wpisywania.
    t.arkusz.getRange(ostatni, 1, 1, ile).copyTo(t.arkusz.getRange(nr, 1, 1, ile));
    t.arkusz.getRange(nr, t.kol.Co + 1).setValue(r.co);
    t.arkusz.getRange(nr, t.kol['Co ile miesięcy'] + 1).setValue(r.miesiace);
    t.arkusz.getRange(nr, t.kol['Termin wpisany ręcznie'] + 1).clearContent();
    t.arkusz.getRange(nr, t.kol['Podstawa i uwagi'] + 1).setValue(r.uwagi);
    t.wiersze.push({ co: r.co, nr: nr });
  });
}

// ───────── Osoby i klucze ─────────

function pytanie_(ui, tytul, tekst) {
  const o = ui.prompt(tytul, tekst, ui.ButtonSet.OK_CANCEL);
  return o.getSelectedButton() === ui.Button.OK ? o.getResponseText().trim() : null;
}

function polaczTelefon() {
  const ui = SpreadsheetApp.getUi(), adres = wlasciwosci_().getProperty('adres'), moj = Session.getEffectiveUser().getEmail();
  if (!adres) {
    ui.alert('Najpierw wdrożenie', 'W edytorze Apps Script wybierz: Wdróż → Nowe wdrożenie → Aplikacja internetowa, ' +
      'a potem otwórz adres, który się pokaże. Dalej prowadzi README.', ui.ButtonSet.OK);
    return;
  }
  const imie = pytanie_(ui, 'Czyj to telefon?', 'Wpisz imię. Będzie widoczne przy wpisach tej osoby.');
  if (!imie) return;
  const mail = pytanie_(ui, 'Dokąd wysłać link?',
    'Wpisz adres e-mail tej osoby. Przyjdzie na niego link, a później ostrzeżenie, gdyby jej alerty się wyłączyły. ' +
    'Gdy zostawisz puste pole, link przyjdzie na ' + moj + '.');
  if (mail === null) return;
  if (mail && !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(mail)) {
    ui.alert('Sprawdź adres', '„' + mail + '” nie wygląda na adres e-mail. Wybierz to polecenie jeszcze raz.', ui.ButtonSet.OK);
    return;
  }
  const klucz = kluczOsoby_(imie);
  mailZLinkiem_(mail || moj, imie, adres, klucz);
  if (mail) zapamietajMail_(zapisane_('osoby')[klucz], mail);
  ui.alert('Wysłane', 'Link dla osoby „' + imie + '” jest w skrzynce ' + (mail || moj) + '. Trzeba go otworzyć na telefonie.',
    ui.ButtonSet.OK);
}

/** Ta sama osoba dostaje na każdym urządzeniu ten sam klucz. */
function kluczOsoby_(imie) {
  const osoby = zapisane_('osoby');
  let klucz = Object.keys(osoby).filter(k => osoby[k].toLowerCase() === imie.toLowerCase())[0];
  if (!klucz) {
    klucz = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    osoby[klucz] = imie;
    zapamietaj_('osoby', osoby);
  }
  return klucz;
}

/** Dokąd wysłać ostrzeżenie o alertach (ustalenie 156). Puste pole przy łączeniu telefonu nie zmienia zapisanego adresu. */
function zapamietajMail_(osoba, mail) {
  const maile = zapisane_('maile');
  maile[osoba] = mail;
  zapamietaj_('maile', maile);
}

function odlaczOsobe() {
  const ui = SpreadsheetApp.getUi(), osoby = zapisane_('osoby'), imiona = imiona_();
  const imie = pytanie_(ui, 'Kogo odłączyć?',
    'Połączone osoby: ' + (imiona.join(', ') || 'nikt') + '. Wpisz imię. Wpisy tej osoby zostaną w arkuszu.');
  if (!imie) return;
  const klucze = Object.keys(osoby).filter(k => osoby[k].toLowerCase() === imie.toLowerCase());
  klucze.forEach(k => { delete osoby[k]; });
  zapamietaj_('osoby', osoby);
  ['alerty', 'maile'].forEach(nazwa => {
    const zapis = zapisane_(nazwa);
    Object.keys(zapis).filter(o => o.toLowerCase() === imie.toLowerCase()).forEach(o => { delete zapis[o]; });
    zapamietaj_(nazwa, zapis);
  });
  ui.alert(klucze.length ? 'Odłączono' : 'Nie ma takiej osoby', klucze.length ? 'Telefony osoby „' + imie + '” nie mają już dostępu.'
    : 'Sprawdź imię i spróbuj jeszcze raz.', ui.ButtonSet.OK);
}

function mailZLinkiem_(mail, imie, adres, klucz) {
  const link = ADRES_APLIKACJI + '#/polacz/' + Utilities.base64EncodeWebSafe(JSON.stringify({ u: adres, k: klucz })).replace(/=+$/, '');
  MailApp.sendEmail({
    to: mail, name: 'Filip', subject: 'Filip: połącz telefon (' + imie + ')',
    htmlBody: '<p>Otwórz ten link na telefonie, a aplikacja Filip połączy się z arkuszem:</p><p><a href="' + link
      + '">Połącz telefon</a></p>' +
      '<p>Nie przesyłaj tej wiadomości dalej, bo daje dostęp do danych w arkuszu.</p>',
  });
}

// ───────── Połączenie z telefonem ─────────

/** Otwarcie adresu wdrożenia zapisuje ten adres, żeby menu mogło wysyłać linki. Niczego więcej nie pokazuje. */
function doGet() {
  wlasciwosci_().setProperty('adres', ScriptApp.getService().getUrl());
  const tekst = 'Adres jest zapisany. Wróć do arkusza i wybierz menu: Filip → 2. Połącz telefon.';
  return HtmlService.createHtmlOutput('<meta name="viewport" content="width=device-width"><p style="font:18px sans-serif;padding:24px">'
    + tekst + '</p>');
}

function doPost(e) {
  let wynik;
  try {
    const d = JSON.parse(e.postData.contents), osoba = z_(zapisane_('osoby'), d.klucz);
    if (!osoba) throw blad_('KLUCZ', 'Ten klucz dostępu nie działa. Połącz telefon ponownie.');
    const akcje = { stan: stan_, synchronizuj: synchronizuj_, alert: ustawAlert_, proba: probnyAlert_, tresc: trescAlertu_,
      zdjecie: zdjecie_ };
    if (!z_(akcje, d.akcja)) throw blad_('AKCJA', 'Skrypt nie zna tego polecenia. Wklej nowszą wersję Kod.gs.');
    wynik = Object.assign({ ok: true, wersja: WERSJA, osoba: osoba }, akcje[d.akcja](d, osoba));
  } catch (x) {
    wynik = { ok: false, kod: x.kod || 'BLAD', blad: x.kod ? x.message : 'Błąd skryptu: ' + x.message };
  }
  return ContentService.createTextOutput(JSON.stringify(wynik)).setMimeType(ContentService.MimeType.JSON);
}

function skoroszyt_() {
  const id = wlasciwosci_().getProperty('arkusz');
  if (!id) throw blad_('PRZYGOTUJ', 'W arkuszu wybierz menu: Filip → 1. Przygotuj arkusz.');
  return SpreadsheetApp.openById(id);
}

function stan_() {
  const s = skoroszyt_();
  return { nazwa: s.getName(), url: s.getUrl() };
}

/** Dwa polecenia naraz mogłyby zapisać to samo miejsce, więc drugie czeka, aż skończy się pierwsze. */
function podBlokada_(praca) {
  const blokada = LockService.getScriptLock();
  blokada.waitLock(30000);
  try { return praca(); } finally { blokada.releaseLock(); }
}

/** Zapisuje zmiany po kolei i oddaje całe dane. Zmiana, która się nie udała, nie zatrzymuje następnych. */
function synchronizuj_(d, osoba) {
  return podBlokada_(() => {
    const k = { s: skoroszyt_(), osoba: osoba, tabele: {} };
    k.strefa = k.s.getSpreadsheetTimeZone();
    const akcje = { dodaj: dodaj_, zmien: zmien_, usun: usun_, przywroc: przywroc_ };
    const wyniki = (d.zmiany || []).map(z => {
      try {
        if (!z_(akcje, z.op) || !z_(ZAKLADKI, z.zakladka) || !/^[\w-]{1,40}$/.test(z.id)) throw new Error('Nieznana zmiana.');
        return Object.assign({ nr: z.nr, stan: 'ok' }, akcje[z.op](k, z));
      } catch (x) {
        if (x.kod) throw x; // źle przygotowany arkusz: telefon ma zachować zmiany w kolejce
        return { nr: z.nr, stan: 'blad', blad: x.message };
      }
    });
    if (wyniki.length) { SpreadsheetApp.flush(); k.tabele = {}; }
    return { wyniki: wyniki, dane: dane_(k), alert: stanAlertu_(osoba) };
  });
}

// ───────── Odczyt zakładek ─────────

function arkusz_(s, nazwa) {
  const a = s.getSheetByName(nazwa);
  if (!a) throw blad_('ARKUSZ', 'W arkuszu nie ma zakładki „' + nazwa + '”.');
  return a;
}

/** Wiersz nagłówka poznajemy po nazwach kolumn, więc kolumny i wiersze nad tabelą można przestawiać. */
function naglowek_(a, nazwy) {
  const dane = a.getRange(1, 1, Math.min(60, a.getLastRow()), a.getLastColumn()).getValues();
  const i = dane.findIndex(w => nazwy.every(n => w.some(x => String(x).trim() === n)));
  if (i < 0) throw blad_('ARKUSZ', 'W zakładce „' + a.getName() + '” nie ma kolumny „' + nazwy.join('”, „') + '”.');
  const kol = {};
  dane[i].forEach((x, j) => { const n = String(x).trim(); if (n && kol[n] === undefined) kol[n] = j; });
  return { wiersz: i + 1, kol: kol };
}

/** Data wpisana słowami, na przykład „marzec 2024”, nie bierze udziału w liczeniu terminów. Tak samo jest w telefonie. */
const jestDniem_ = d => /^\d{4}-\d\d-\d\d$/.test(d);

function wartosc_(k, pole, v) {
  if (v instanceof Date) return Utilities.formatDate(v, k.strefa, 'yyyy-MM-dd');
  if (pole === 'kg') { const n = typeof v === 'number' ? v : Number(String(v).replace(',', '.')); return v === '' || isNaN(n) ? '' : n; }
  return String(v).trim();
}

/** Wpisy z zakładki. Brakujące ID nadaje od razu, bo wierszy dopisanych poza aplikacją nic innego nie zauważa. */
function tabela_(k, typ) {
  if (k.tabele[typ]) return k.tabele[typ];
  const opis = ZAKLADKI[typ], a = arkusz_(k.s, opis.arkusz), stare = Object.keys(opis.pola).filter(p => (opis.nowe || []).indexOf(p) < 0);
  const n = naglowek_(a, stare.map(p => opis.pola[p])), pola = Object.keys(opis.pola).filter(p => n.kol[opis.pola[p]] !== undefined);
  if (n.kol.ID === undefined) throw blad_('PRZYGOTUJ', 'W arkuszu wybierz menu: Filip → 1. Przygotuj arkusz.');
  const pierwszy = n.wiersz + 1, ile = a.getLastRow() - n.wiersz,
    t = { opis: opis, arkusz: a, kol: n.kol, pola: pola, pierwszy: pierwszy, ostatni: n.wiersz, wpisy: [] };
  const dane = ile > 0 ? a.getRange(pierwszy, 1, ile, a.getLastColumn()).getValues() : [], znane = {}, brak = [];
  dane.forEach((w, i) => {
    const wpis = { nr: pierwszy + i, id: String(w[n.kol.ID] || '') };
    pola.forEach(p => { wpis[p] = wartosc_(k, p, w[n.kol[opis.pola[p]]]); });
    if (!pola.some(p => wpis[p] !== '')) return;
    // Skopiowany wiersz ma to samo ID co wzór, więc dostaje własne.
    if (!wpis.id || znane[wpis.id]) { wpis.id = noweId_(); brak.push(wpis); }
    znane[wpis.id] = true;
    t.ostatni = wpis.nr;
    t.wpisy.push(wpis);
  });
  if (brak.length) {
    const wg = {};
    t.wpisy.forEach(w => { wg[w.nr] = w.id; });
    const id = [];
    for (let nr = pierwszy; nr <= t.ostatni; nr++) id.push([wg[nr] || '']);
    a.getRange(pierwszy, n.kol.ID + 1, id.length, 1).setValues(id);
  }
  return (k.tabele[typ] = t);
}

const noweId_ = () => 'a' + Utilities.getUuid().replace(/-/g, '').slice(0, 15);

function terminy_(s) {
  const a = arkusz_(s, 'Terminy'), n = naglowek_(a, ['Co', 'Status', 'Termin wpisany ręcznie']), ile = a.getLastRow() - n.wiersz;
  const wspolny = a.getRange(1, 1, n.wiersz, 2).getValues().filter(w => /^Ostrzegaj/.test(w[0]))[0];
  const prog = wspolny && Number(wspolny[1]) || 30, z = ile > 0 ? a.getRange(n.wiersz + 1, 1, ile, a.getLastColumn()) : null;
  const formuly = z ? z.getFormulas() : [];
  const wiersze = (z ? z.getValues() : []).map((w, i) => {
    // Wcześniejsze ostrzeżenie, na przykład 60 dni przy wściekliźnie, jest zapisane w formule kolumny Status.
    const wlasny = /MAX\([^;,]+[;,]\s*(\d+)\)/.exec(formuly[i][n.kol.Status] || '');
    return { nr: n.wiersz + 1 + i, co: String(w[n.kol.Co]).trim(), miesiace: Number(w[n.kol['Co ile miesięcy']]) || null,
      recznie: w[n.kol['Termin wpisany ręcznie']] instanceof Date ? w[n.kol['Termin wpisany ręcznie']] : null,
      prog: wlasny ? Math.max(prog, Number(wlasny[1])) : prog };
  }).filter(w => w.co);
  return { arkusz: a, kol: n.kol, wiersze: wiersze };
}

/**
 * Tabela z wynikami albo z pytaniami, od nagłówka w dół, bez pustych wierszy. Liczby są takie, jak je widać w arkuszu, a komórka z linkiem
 * to { t: napis, u: adres }. Brak zakładki albo zmieniony nagłówek daje null i nie zatrzymuje reszty danych.
 */
function wyniki_(k, opis) {
  const a = k.s.getSheetByName(opis.arkusz);
  if (!a) return null;
  let wiersz;
  try { wiersz = naglowek_(a, opis.kolumny).wiersz; } catch (x) { return null; }
  const z = a.getRange(wiersz, 1, a.getLastRow() - wiersz + 1, a.getLastColumn());
  const wartosci = z.getValues(), teksty = z.getDisplayValues(), linki = z.getRichTextValues();
  return teksty.map((w, i) => w.map((t, j) => {
    const v = wartosci[i][j], u = linki[i][j] ? linki[i][j].getLinkUrl() : null; // liczby i daty nie mają zapisu z linkiem
    return v instanceof Date ? wartosc_(k, 'data', v) : u ? { t: t, u: u } : t.trim();
  })).filter(w => w.some(Boolean));
}

function dane_(k) {
  const odlozone = zapisane_('odlozone'), wg = {};
  Object.keys(odlozone).forEach(id => { wg[odlozone[id].co] = { id: id, data: odlozone[id].data }; });
  const bezPustych = w => { const x = {}; Object.keys(w).forEach(p => { if (p !== 'nr' && (w[p] !== '' || p === 'data')) x[p] = w[p]; });
    return x; };
  const kontakty = arkusz_(k.s, 'Kontakty'), n = naglowek_(kontakty, ['Placówka', 'Telefon']);
  const komorki = a => a.getRange(1, 1, a.getLastRow(), a.getLastColumn()).getDisplayValues();
  const pola = { nazwa: 'Placówka', osoby: 'Osoby', zakres: 'Zakres', adres: 'Adres', telefon: 'Telefon', mail: 'E-mail, panel' };
  return {
    rejestr: tabela_(k, 'rejestr').wpisy.map(bezPustych),
    waga: tabela_(k, 'waga').wpisy.map(bezPustych),
    // Brak zakładki nie może zatrzymać reszty danych. Telefon sam powie, że trzeba ją dodać z menu.
    plan: k.s.getSheetByName(ZAKLADKI.plan.arkusz) ? tabela_(k, 'plan').wpisy.map(bezPustych) : null,
    alerty: k.s.getSheetByName(ZAKLADKI.alerty.arkusz) ? tabela_(k, 'alerty').wpisy.map(bezPustych) : null,
    leki: leki_(k, bezPustych),
    wyniki: { krew: wyniki_(k, WYNIKI.krew), mocz: wyniki_(k, WYNIKI.mocz), kal: wyniki_(k, WYNIKI.kal) },
    ankieta: wyniki_(k, ANKIETA),
    terminy: terminy_(k.s).wiersze.map(t => ({
      co: t.co, miesiace: t.miesiace, recznie: t.recznie ? wartosc_(k, 'data', t.recznie) : null, prog: t.prog, odlozony: wg[t.co] || null,
    })),
    karta: komorki(arkusz_(k.s, 'Karta Filipa')).map(w => w.slice(0, 3)).filter(w => w[0]),
    kontakty: komorki(kontakty).slice(n.wiersz).filter(w => w[n.kol['Placówka']])
      .map(w => { const x = {}; Object.keys(pola).forEach(p => { x[p] = n.kol[pola[p]] === undefined ? '' : w[n.kol[pola[p]]]; });
        return x; }),
  };
}

/** Ta zakładka jest starsza niż aplikacja. Dopóki nie przejdzie przez „Przygotuj arkusz”, nie może zatrzymać reszty danych. */
function leki_(k, bezPustych) {
  if (!k.s.getSheetByName(ZAKLADKI.leki.arkusz)) return null;
  try { return tabela_(k, 'leki').wpisy.map(bezPustych); } catch (x) { if (!x.kod) throw x; return null; }
}

// ───────── Zapis wpisów ─────────

/** Apostrof chroni przed odczytaniem tekstu jako formuły, a poza komórkami tekstowymi także jako liczby lub daty. */
function bezpieczny_(v, zakres) {
  const ryzyko = /^[=+\-@']/.test(v) || (zakres.getNumberFormat() !== '@' && /^[\d.,:\/\s%-]+$|^(prawda|fałsz|true|false)$/i.test(v));
  return ryzyko ? "'" + v : v;
}

/** Wartość gotowa do zapisu albo błąd, gdy jest niepoprawna. */
function doKomorki_(k, pole, v) {
  if (v === '' || v === null || v === undefined) return '';
  if (pole === 'kg') { if (typeof v !== 'number' || !(v > 0 && v < 200)) throw new Error('Niepoprawna waga.'); return v; }
  if (pole === 'godzina' && minuty_(v) === null) throw new Error('Niepoprawna godzina.');
  // Ważność bywa wpisana słowami, na przykład „koniec 2027”, i po „Cofnij” musi wrócić taka sama.
  if (DATY.indexOf(pole) < 0 || (pole === 'waznosc' && !jestDniem_(v))) return String(v).slice(0, 5000);
  if (!/^\d{4}-\d\d-\d\d$/.test(v)) throw new Error('Niepoprawna data.');
  return Utilities.parseDate(v, k.strefa, 'yyyy-MM-dd');
}

function wpiszPole_(k, t, nr, pole, v) {
  const z = t.arkusz.getRange(nr, t.kol[t.opis.pola[pole]] + 1);
  const gotowe = doKomorki_(k, pole, v);
  z.setValue(typeof gotowe === 'string' ? bezpieczny_(gotowe, z) : gotowe);
  if (DATY.indexOf(pole) >= 0) z.setNumberFormat('yyyy-mm-dd');
}

/** Pierwszy wolny wiersz. Gdy zostaje już tylko jeden, wstawia przed nim następny, żeby zakresy formuł urosły razem z zakładką. */
function wolnyWiersz_(t) {
  const nr = t.ostatni + 1, maks = t.arkusz.getMaxRows();
  if (nr === maks) t.arkusz.insertRowsBefore(maks, 1);
  else if (nr > maks) t.arkusz.insertRowsAfter(maks, 1);
  return nr;
}

function dodaj_(k, z) {
  const t = tabela_(k, z.zakladka);
  // Powtórna wysyłka: wpis już jest albo zdążył trafić do Kosza.
  if (t.wpisy.some(w => w.id === z.id) || wKoszu_(k, z.id)) return {};
  const wpis = Object.assign({}, z.pola, { id: z.id });
  if (z.op === 'dodaj' || !wpis[t.opis.skad]) wpis[t.opis.skad] = 'Aplikacja: ' + k.osoba;
  if (!wpis[t.opis.wymagane]) throw new Error('Brak pola „' + t.opis.pola[t.opis.wymagane] + '”.');
  const pola = t.pola.filter(p => wpis[p] !== undefined && wpis[p] !== '');
  pola.forEach(p => doKomorki_(k, p, wpis[p])); // najpierw sprawdzamy wszystko, żeby nie zapisać połowy wiersza
  const nr = wolnyWiersz_(t);
  pola.forEach(p => wpiszPole_(k, t, nr, p, wpis[p]));
  t.arkusz.getRange(nr, t.kol.ID + 1).setValue(z.id);
  dopisane_(k, z.zakladka, Object.assign(wpis, { nr: nr }));
  return {};
}

function dopisane_(k, typ, wpis) {
  const t = tabela_(k, typ);
  t.wpisy.push(wpis);
  t.ostatni = wpis.nr;
  zdejmijRecznyTermin_(k, typ, wpis);
}

/** Zapisuje pole tylko wtedy, gdy w komórce jest nadal to, co widział telefon. Inaczej oddaje obecną wartość. */
function zmien_(k, z) {
  const t = tabela_(k, z.zakladka), w = t.wpisy.filter(x => x.id === z.id)[0];
  if (t.pola.indexOf(z.pole) < 0) throw new Error('Nieznane pole.');
  if (!w) return { stan: 'brak' };
  const teraz = String(w[z.pole] === undefined ? '' : w[z.pole]);
  if (teraz === String(z.jest)) return {};
  if (!z.bylo.some(b => String(b) === teraz)) return { stan: 'konflikt', wArkuszu: w[z.pole] };
  wpiszPole_(k, t, w.nr, z.pole, z.jest);
  w[z.pole] = z.jest;
  return {};
}

// ───────── Kosz ─────────

function kosz_(s) {
  let a = s.getSheetByName(KOSZ.arkusz);
  if (a) return a;
  a = s.insertSheet(KOSZ.arkusz, s.getNumSheets());
  a.getRange(1, 1, 1, KOSZ.kolumny.length).setValues([KOSZ.kolumny]).setFontWeight('bold');
  a.setFrozenRows(1);
  return a;
}

function wKoszu_(k, id) {
  const a = kosz_(k.s), ile = a.getLastRow() - 1;
  if (ile < 1) return null;
  const i = a.getRange(2, 4, ile, 1).getValues().map(w => String(w[0])).lastIndexOf(id);
  return i < 0 ? null : { arkusz: a, nr: i + 2 };
}

/** Kopiuje komórki wiersza razem z linkami, ale bez kolumn z formułami. */
function kopiujWiersz_(t, doKosza, nr, kosz, nrKosza) {
  const omin = t.opis.formuly.map(n => t.kol[n]), ostatnia = ostatniaKolumna_(t.opis, t.kol);
  for (let od = 0; od <= ostatnia; od++) {
    if (omin.indexOf(od) >= 0) continue;
    let ile = 1;
    while (od + ile <= ostatnia && omin.indexOf(od + ile) < 0) ile++;
    const wZakladce = t.arkusz.getRange(nr, od + 1, 1, ile), wKoszu = kosz.getRange(nrKosza, KOSZ.od + od, 1, ile);
    if (doKosza) wZakladce.copyTo(wKoszu); else wKoszu.copyTo(wZakladce);
    od += ile;
  }
}

function usun_(k, z) {
  const t = tabela_(k, z.zakladka), w = t.wpisy.filter(x => x.id === z.id)[0];
  if (!w) return {}; // już usunięty
  const kosz = kosz_(k.s), nr = kosz.getLastRow() + 1, szer = KOSZ.od + ostatniaKolumna_(t.opis, t.kol);
  if (szer > kosz.getMaxColumns()) kosz.insertColumnsAfter(kosz.getMaxColumns(), szer - kosz.getMaxColumns());
  if (nr > kosz.getMaxRows()) kosz.insertRowsAfter(kosz.getMaxRows(), 50);
  kopiujWiersz_(t, true, w.nr, kosz, nr);
  kosz.getRange(nr, 1, 1, 5).setValues([[new Date(), k.osoba, z.zakladka, z.id, w.data || w.od || '']]);
  kosz.getRange(nr, 6).setValue(bezpieczny_(String(w.co || w.kg || w.nazwa || ''), kosz.getRange(nr, 6)));
  usunWiersz_(t, w.nr);
  delete k.tabele[z.zakladka];
  oddajRecznyTermin_(k, z.id);
  return {};
}

function usunWiersz_(t, nr) {
  const a = t.arkusz;
  if (nr === t.ostatni) { // ostatni wystarczy wyczyścić, formuły w wierszu zostają
    t.pola.forEach(p => a.getRange(nr, t.kol[t.opis.pola[p]] + 1).clearContent());
    Object.keys(t.kol).filter(n => t.opis.formuly.indexOf(n) < 0).forEach(n => a.getRange(nr, t.kol[n] + 1).clearContent());
    return;
  }
  // Formuła „Zmiana” z następnego wiersza odwołuje się do usuwanego, więc po usunięciu trzeba ją odtworzyć.
  const wzory = t.opis.formuly.map(n => a.getRange(nr + 1, t.kol[n] + 1).getFormulaR1C1());
  a.insertRowsBefore(a.getMaxRows(), 1); // dzięki temu zakresy formuł, na przykład A5:A1008, mają nadal tę samą długość
  a.deleteRow(nr);
  t.opis.formuly.forEach((n, i) => {
    const c = a.getRange(nr, t.kol[n] + 1);
    if (nr === t.pierwszy) c.clearContent(); else if (wzory[i]) c.setFormulaR1C1(wzory[i]);
  });
}

function przywroc_(k, z) {
  const t = tabela_(k, z.zakladka), w = wKoszu_(k, z.id);
  if (t.wpisy.some(x => x.id === z.id)) return {};
  if (!w) return dodaj_(k, z); // z kopii danych: wpisu nie ma ani w zakładce, ani w Koszu
  const nr = wolnyWiersz_(t);
  kopiujWiersz_(t, false, nr, w.arkusz, w.nr);
  w.arkusz.deleteRow(w.nr);
  delete k.tabele[z.zakladka];
  const wpis = tabela_(k, z.zakladka).wpisy.filter(x => x.id === z.id)[0];
  if (wpis) zdejmijRecznyTermin_(k, z.zakladka, wpis);
  return {};
}

// ───────── Termin wpisany ręcznie ─────────

/** Nowszy wpis kończy ważność ręcznej daty. Zapamiętujemy ją, żeby „Cofnij” mogło ją oddać. Tak samo liczy telefon (logika.js). */
function zdejmijRecznyTermin_(k, typ, wpis) {
  const rodzaj = typ === 'waga' ? 'Waga' : wpis.rodzaj;
  if (!rodzaj) return;
  const inne = tabela_(k, typ).wpisy.filter(w => w.id !== wpis.id && (typ === 'waga' || w.rodzaj === rodzaj));
  if (!jestDniem_(wpis.data) || inne.some(w => jestDniem_(w.data) && w.data >= wpis.data)) return;
  const t = terminy_(k.s), wiersz = t.wiersze.filter(w => w.co === rodzaj)[0];
  if (!wiersz || !wiersz.recznie) return;
  const odlozone = zapisane_('odlozone');
  Object.keys(odlozone).forEach(id => { if (odlozone[id].co === rodzaj) delete odlozone[id]; });
  odlozone[wpis.id] = { co: rodzaj, data: wartosc_(k, 'data', wiersz.recznie) };
  zapamietaj_('odlozone', odlozone);
  t.arkusz.getRange(wiersz.nr, t.kol['Termin wpisany ręcznie'] + 1).clearContent();
}

function oddajRecznyTermin_(k, id) {
  const odlozone = zapisane_('odlozone'), o = z_(odlozone, id);
  if (!o) return;
  delete odlozone[id];
  zapamietaj_('odlozone', odlozone);
  const t = terminy_(k.s), wiersz = t.wiersze.filter(w => w.co === o.co)[0];
  if (!wiersz) return;
  const komorka = t.arkusz.getRange(wiersz.nr, t.kol['Termin wpisany ręcznie'] + 1);
  if (komorka.getValues()[0][0] === '') komorka.setValue(doKomorki_(k, 'data', o.data));
}

// ───────── Alerty o karmieniu i spacerach ─────────
// Web Push: Google dostarcza powiadomienie do Chrome'a w telefonie, także gdy aplikacja jest zamknięta. Nie trzeba do tego konta
// w Firebase, wystarczy podpis kluczem skryptu. Alert idzie bez treści, bo treść trzeba by szyfrować. Telefon pyta o nią sam (sw.js).

/** Zegar sprawdza godzinę także wtedy, gdy arkusz jest zamknięty. Zakłada go menu, bo tam Google może zapytać o zgodę. */
function zegarAlertow_() {
  if (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'wyslijAlerty')) return;
  ScriptApp.newTrigger('wyslijAlerty').timeBased().everyMinutes(ALERT.coIle).create();
}

function imiona_() { const osoby = zapisane_('osoby'); return Object.keys(osoby).map(k => osoby[k]); }

/** Stan dla telefonu tej osoby. Bez klucza (null) telefon każe wybrać „Przygotuj arkusz”. */
function stanAlertu_(osoba) {
  const klucz = zapisane_('kluczAlertow').publiczny, alerty = zapisane_('alerty'), a = z_(alerty, osoba) || {};
  return klucz ? { klucz: klucz, adres: a.adres || null, ostatni: a.ostatni || null,
    osoby: imiona_().map(o => ({ imie: o, wlaczone: Boolean((z_(alerty, o) || {}).adres) })) } : null;
}

/** „adres” to adres telefonu w usłudze powiadomień. Osoba ma alerty na jednym telefonie, ostatnio włączonym. Pusty adres je wyłącza. */
function ustawAlert_(d, osoba) {
  if (d.adres && !/^https:\/\/[\w.-]+\/[\w.~:%=\/-]{1,1000}$/.test(d.adres)) throw blad_('ALERT', 'Telefon podał niepoprawny adres.');
  return podBlokada_(() => {
    const alerty = zapisane_('alerty');
    if (d.adres) { oddajNieodebrane_(z_(alerty, osoba) || {}); alerty[osoba] = { adres: d.adres }; } else delete alerty[osoba];
    zapamietaj_('alerty', alerty);
    return { alert: stanAlertu_(osoba) };
  });
}

/** Alerty, które Google przyjął, a telefon stracił adres, zanim je odebrał. Na nowy adres muszą wyjść jeszcze raz. */
function oddajNieodebrane_(a) {
  const klucze = swieze_(a.czekaja).map(p => p.klucz).filter(Boolean); // próbny alert klucza nie ma
  if (!klucze.length) return;
  const wyslane = zapisane_('wyslane'), zalegle = zapisane_('zalegle');
  klucze.forEach(x => { delete wyslane[x]; zalegle[x] = 1; });
  zapamietaj_('wyslane', wyslane);
  zapamietaj_('zalegle', zalegle);
}

function probnyAlert_(d, osoba) {
  return podBlokada_(() => {
    if (!(z_(zapisane_('alerty'), osoba) || {}).adres) throw blad_('ALERT', 'Alerty nie są włączone. Włącz je i spróbuj jeszcze raz.');
    const godzina = Utilities.formatDate(new Date(), skoroszyt_().getSpreadsheetTimeZone(), 'HH.mm');
    wyslijOsobie_(osoba, [{ co: 'próbny alert', godzina: godzina }]);
    return { alert: stanAlertu_(osoba) };
  });
}

/**
 * Pory, o których właśnie przyszedł alert. Gdy po powrocie internetu przychodzi kilka alertów naraz, pierwszy dostaje wszystkie pory,
 * a następne to samo. Blokada czeka, aż skończy się wysyłka, bo telefon bywa szybszy od zapisu.
 */
function trescAlertu_(d, osoba) {
  return podBlokada_(() => {
    const alerty = zapisane_('alerty'), a = z_(alerty, osoba);
    if (!a) return { pory: [] };
    if (swieze_(a.czekaja).length) {
      a.pokazane = swieze_(a.czekaja);
      a.czekaja = [];
      zapamietaj_('alerty', alerty);
    }
    return { pory: swieze_(a.pokazane) };
  });
}

/** Starszych alertów Google już nie dostarczy, więc nie mogą pojawić się przy następnym. */
const swieze_ = pory => (pory || []).filter(p => p.koniec > Date.now());

/** Ile sekund Google ma czekać na telefon bez internetu. */
function waznoscAlertu_() {
  const minut = minuty_(Utilities.formatDate(new Date(), skoroszyt_().getSpreadsheetTimeZone(), 'HH.mm'));
  return Math.max(ALERT.waznosc, (1440 - minut) * 60);
}

/** „12.00” i „12:00” to minuty od północy, a wszystko inne to null. */
function minuty_(godzina) {
  const g = /^(\d{1,2})[.:](\d\d)$/.exec(godzina || '');
  return g && Number(g[1]) < 24 && Number(g[2]) < 60 ? Number(g[1]) * 60 + Number(g[2]) : null;
}

/** Osoby, przy których w tym polu coś jest: „adres” telefonu albo „mail”, który trzeba wysłać. */
const osobyZ_ = pole => { const a = zapisane_('alerty'); return Object.keys(a).filter(o => a[o][pole]); };

/** Uruchamia ją zegar co „coIle” minut. Chwilę ostatniego udanego sprawdzenia zapisuje, bo zegar Google'a może stanąć na dłużej. */
function wyslijAlerty() {
  podBlokada_(() => {
    if (Object.keys(zapisane_('alerty')).length) { wyslijPory_(); sprawdzAdresy_(); wyslijMaile_(); }
    zapamietaj_('zegar', { kiedy: Date.now() });
  });
}

/**
 * Nieudaną wysyłkę ponawia przy następnych sprawdzeniach do końca dnia. Pora osoby, której telefon stracił adres, też czeka do końca
 * dnia („zalegle”). Kto alertów nie włączył albo wyłączył je sam, zaległych nie ma, więc po włączeniu nie dostanie całego dnia naraz.
 */
function wyslijPory_() {
  const k = { s: skoroszyt_(), tabele: {} };
  if (!k.s.getSheetByName(ZAKLADKI.alerty.arkusz)) return; // nowy skrypt, a „Przygotuj arkusz” jeszcze nie wybrane
  k.strefa = k.s.getSpreadsheetTimeZone();
  const wyslane = zapisane_('wyslane'), wpisy = tabela_(k, 'alerty').wpisy, pory = poryTeraz_(k, wpisy).filter(p => !wyslane[p.klucz]);
  if (!pory.length) return;
  osobyZ_('adres').forEach(o => {
    const moje = pory.filter(p => odbiorcy_(p, wpisy).indexOf(o) >= 0);
    if (moje.length && wyslijOsobie_(o, moje)) moje.forEach(p => { wyslane[p.klucz] = Date.now(); });
  });
  Object.keys(wyslane).filter(p => wyslane[p] < Date.now() - 2 * 864e5).forEach(p => { delete wyslane[p]; });
  zapamietaj_('wyslane', wyslane);
  const alerty = zapisane_('alerty'), zalegle = {};
  pory.filter(p => !wyslane[p.klucz] && odbiorcy_(p, wpisy).some(o => z_(alerty, o))).forEach(p => { zalegle[p.klucz] = 1; });
  zapamietaj_('zalegle', zalegle);
}

/**
 * Sprawdza po cichu, czy telefon ma jeszcze adres. Zapytanie jest podpisane innym kluczem, więc Google zawsze je odrzuca i na telefonie
 * nic się nie pokazuje: 403 znaczy, że adres działa, a 404 albo 410, że przepadł (ustalenie 148).
 */
function sprawdzAdresy_() {
  // Minuta zapasu, bo zegar Google'a nie rusza co do sekundy.
  const alerty = zapisane_('alerty'), dawno = Date.now() - (ALERT.adres - 1) * 60000;
  const kolej = Object.keys(alerty).filter(o => alerty[o].adres && !(alerty[o].sprawdzony > dawno));
  if (!kolej.length) return;
  kolej.forEach(o => {
    const a = alerty[o], kod = wyslijAlert_(a.adres, klucz_('kluczProbny'));
    a.sprawdzony = Date.now();
    if (!przepadl_(kod)) return;
    a.ostatni = { kiedy: a.sprawdzony, kod: kod }; // po tym kodzie telefon wie, że ma odnowić adres
    zgubAdres_(a, []);
  });
  zapamietaj_('alerty', alerty);
}

/** Telefon cofnął zgodę, usunął aplikację albo otworzył inną spod tego samego adresu (ustalenie 146). */
const przepadl_ = kod => kod === 404 || kod === 410;
/** „mail” to pory, które nie dotarły. Nowy adres z telefonu kasuje cały ten zapis, więc mail idzie tylko wtedy, gdy jest potrzebny. */
function zgubAdres_(a, pory) { a.adres = null; a.mail = pory.map(p => p.co + ' o ' + p.godzina); }

/**
 * Jeden mail na jedną utratę adresu, do osoby, której telefon nie dostaje alertów. Gdy skrypt nie zna jej maila, do właściciela arkusza.
 * Niewysłany czeka na następne sprawdzenie.
 */
function wyslijMaile_() {
  osobyZ_('mail').forEach(o => {
    const alerty = zapisane_('alerty'), pory = alerty[o].mail, dokad = z_(zapisane_('maile'), o);
    try {
      MailApp.sendEmail({ to: dokad || Session.getEffectiveUser().getEmail(), name: 'Filip',
        subject: 'Filip: alerty są wyłączone (' + o + ')',
        body: 'Alerty o karmieniu i spacerach nie docierają na telefon. Osoba: ' + o + '.\n\n'
          + (pory.length ? 'Nie dotarło: ' + pory.join(', ') + '.\n\n' : '')
          + 'Co zrobić: otwórz na tym telefonie aplikację Filip → Ustawienia i dotknij „Włącz alerty”. Gdy tego przycisku nie ma, '
          + 'alerty już działają.\n' + ADRES_APLIKACJI + '#/ustawienia\n\n'
          + 'Gdy zrobisz to jeszcze dziś, zaległe alerty z dzisiaj przyjdą w ciągu kilku minut.\n\n'
          + 'Zwykle wyłącza je otwarcie innej aplikacji spod tego samego adresu. Żeby się to nie powtarzało, włącz jej '
          + 'powiadomienia: ustawienia telefonu → Aplikacje → nazwa aplikacji → Powiadomienia.' });
    } catch (x) { return; }
    delete alerty[o].mail;
    zapamietaj_('alerty', alerty);
  });
}

/**
 * Pory, które minęły przed chwilą, i zaległe z tego dnia, od najstarszej. Zaległa jest ta, która nie wyszła, i ta, która minęła, gdy zegar
 * Google'a stał. Innych nie, bo pora dopisana po południu na 7.00 przyszłaby od razu. Pora tuż przed północą należy jeszcze do
 * poprzedniego dnia.
 */
function poryTeraz_(k, wpisy) {
  const teraz = Date.now(), czas = (kiedy, wzor) => Utilities.formatDate(new Date(kiedy), k.strefa, wzor);
  const minut = minuty_(czas(teraz, 'HH.mm')), zalegle = zapisane_('zalegle');
  const przerwa = (teraz - (zapisane_('zegar').kiedy || teraz)) / 60000;
  return wpisy.filter(w => w.co !== ALERT.nieobecnosc && minuty_(w.godzina) !== null).map(w => {
    const minelo = (minut - minuty_(w.godzina) + 1440) % 1440, dzien = czas(teraz - minelo * 60000, 'yyyy-MM-dd');
    return { co: w.co, godzina: w.godzina, osoba: w.osoba, minelo: minelo, dzien: dzien, klucz: [dzien, w.godzina, w.id].join(' ') };
  }).filter(p => p.minelo < ALERT.okno || (p.minelo <= minut && (p.minelo < przerwa || z_(zalegle, p.klucz))))
    .sort((a, b) => b.minelo - a.minelo);
}

/**
 * Kto dostaje alert: przypisana osoba, a w czasie jej nieobecności ci, którzy są. Gdy nie ma nikogo, alert idzie do przypisanej,
 * bo inaczej nikt by nie wiedział, że przypomnienia ucichły. Tak samo liczy telefon (alerty.js).
 */
function odbiorcy_(pora, wpisy) {
  const trwa = w => w.co === ALERT.nieobecnosc && !(jestDniem_(w.od) && w.od > pora.dzien) && !(jestDniem_(w.do) && w.do < pora.dzien);
  const obecni = imiona_().filter(o => !wpisy.some(w => w.osoba === o && trwa(w)));
  if (!pora.osoba) return [];
  return !obecni.length || obecni.indexOf(pora.osoba) >= 0 ? [pora.osoba] : obecni;
}

/** Wysyła jeden alert i zostawia dla telefonu listę por, bo sam alert idzie bez treści. */
function wyslijOsobie_(osoba, pory) {
  const alerty = zapisane_('alerty'), a = alerty[osoba];
  const sekundy = waznoscAlertu_(), koniec = Date.now() + sekundy * 1000;
  const kod = wyslijAlert_(a.adres, zapisane_('kluczAlertow'), sekundy), dobrze = kod >= 200 && kod < 300;
  a.ostatni = { kiedy: Date.now(), kod: kod };
  if (dobrze) {
    a.czekaja = swieze_(a.czekaja).concat(pory.map(p => ({ co: p.co, godzina: p.godzina, klucz: p.klucz, kiedy: Date.now(),
      koniec: koniec }))); // „kiedy” czyta jeszcze skrypt 0.9, dopóki nowy nie jest wdrożony
    a.sprawdzony = Date.now();
  }
  if (przepadl_(kod)) zgubAdres_(a, pory);
  zapamietaj_('alerty', alerty);
  return dobrze;
}

/** Zwraca kod odpowiedzi (201 to przyjęty alert) albo opis błędu, bez adresu telefonu. Pokazuje go aplikacja. */
function wyslijAlert_(adres, klucz, sekundy) {
  const kod = x => bezDopelnienia_(Utilities.base64EncodeWebSafe(JSON.stringify(x)));
  const tresc = kod({ typ: 'JWT', alg: 'ES256' }) + '.' +
    kod({ aud: /^https:\/\/[^\/]+/.exec(adres)[0], exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: ADRES_APLIKACJI });
  try {
    return UrlFetchApp.fetch(adres, { method: 'post', contentType: 'application/octet-stream', payload: '', muteHttpExceptions: true,
      headers: { TTL: String(sekundy || ALERT.waznosc), Urgency: 'high', // „high” budzi uśpiony telefon
      Authorization: 'vapid t=' + tresc + '.' + podpis_(tresc, klucz.tajny) + ', k=' + klucz.publiczny } }).getResponseCode();
  } catch (x) { return String(x.message).replace(/https?:\S+/g, '…').slice(0, 200); }
}

// ───────── Zdjęcia na Dysku ─────────
// Telefon wysyła pliki wprost na Dysk, pod jednorazowe adresy, o które prosi skrypt. Klucz do Dysku nie wychodzi ze skryptu.
// DriveApp wymagałoby zgody na cały Dysk. Zgoda z appsscript.json (drive.file) obejmuje tylko pliki założone przez ten skrypt.

/** Zapytanie do Dysku. Null znaczy, że pliku nie ma (404) albo że taki numer już jest zajęty (409). */
function dysk_(metoda, sciezka, dane, naglowki) {
  const opcje = { method: metoda, muteHttpExceptions: true,
    headers: Object.assign({ Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, naglowki) };
  if (dane) { opcje.contentType = 'application/json; charset=UTF-8'; opcje.payload = JSON.stringify(dane); }
  const r = UrlFetchApp.fetch('https://www.googleapis.com/' + sciezka, opcje), kod = r.getResponseCode();
  if (kod >= 200 && kod < 300) return r;
  if (kod === 404 || kod === 409) return null;
  let powod = '';
  try { powod = JSON.parse(r.getContentText()).error.message; } catch (x) { /* odpowiedź bez opisu */ }
  throw blad_('DYSK', 'Dysk Google odmówił (' + kod + '). ' + (kod === 401 || kod === 403
    ? 'Sprawdź w README krok z plikiem appsscript.json. ' : '') + String(powod).slice(0, 200));
}
const zDysku_ = r => (r ? JSON.parse(r.getContentText()) : null);
const plik_ = (id, pola) => zDysku_(dysk_('get', 'drive/v3/files/' + id + '?fields=' + pola));

/** Numer folderu jest we właściwościach skryptu. Gdy ktoś wyrzuci folder, następne zdjęcie zakłada nowy. */
function folder_(wlasciwosc, nazwa, rodzic) {
  const w = wlasciwosci_(), id = w.getProperty(wlasciwosc), jest = id && plik_(id, 'trashed');
  if (jest && !jest.trashed) return id;
  const dane = { name: nazwa, mimeType: 'application/vnd.google-apps.folder' };
  if (rodzic) dane.parents = [rodzic];
  const nowy = zDysku_(dysk_('post', 'drive/v3/files?fields=id', dane)).id;
  w.setProperty(wlasciwosc, nowy);
  return nowy;
}

/** „miejsce” daje numery i adresy do wysłania, „gotowe” dopisuje link do wpisu, a „mala” oddaje wersję do oglądania. */
function zdjecie_(d) {
  const kroki = { miejsce: miejsceNaZdjecie_, gotowe: gotoweZdjecie_, mala: malaWersja_ }, numer = /^[\w-]{10,100}$/;
  if (!z_(kroki, d.krok)) throw blad_('AKCJA', 'Skrypt nie zna tego polecenia. Wklej nowszą wersję Kod.gs.');
  if ([d.id, d.idMalej].some(x => x && !numer.test(x)) || (d.krok !== 'miejsce' && !d.id)) {
    throw blad_('ZDJECIE', 'Niepoprawny numer zdjęcia.');
  }
  return { zdjecie: kroki[d.krok](d) };
}

/**
 * Numery plików znamy przed wysyłką, a telefon podaje te same przy powtórce, więc nie powstanie drugi plik. Oryginał pamięta numer
 * swojej mniejszej wersji, żeby w arkuszu wystarczył jeden link.
 */
function miejsceNaZdjecie_(d) {
  const dobry = n => n > 0 && n <= ZDJECIA.maks;
  if (!/^image\/[\w.+-]{1,40}$/.test(d.typ) || !dobry(d.rozmiar) || !dobry(d.rozmiarMalej)) {
    throw blad_('ZDJECIE', 'To nie jest zdjęcie albo plik jest za duży.');
  }
  const numery = d.id && d.idMalej ? [d.id, d.idMalej] : zDysku_(dysk_('get', 'drive/v3/files/generateIds?count=2&space=drive')).ids;
  const nazwa = String(d.nazwa || 'zdjęcie').slice(0, 200), foldery = podBlokada_(() => {
    const glowny = folder_('folderZdjec', ZDJECIA.folder);
    return [glowny, folder_('folderMniejszych', ZDJECIA.mniejsze, glowny)];
  });
  return { id: numery[0], idMalej: numery[1],
    adres: adresWysylki_({ id: numery[0], name: nazwa, mimeType: d.typ, parents: [foldery[0]], appProperties: { mala: numery[1] } },
      d.rozmiar),
    adresMalej: adresWysylki_({ id: numery[1], name: nazwa, mimeType: 'image/jpeg', parents: [foldery[1]] }, d.rozmiarMalej) };
}

/** Jednorazowy adres na jeden plik albo null, gdy plik już tam jest. Dysk wpuszcza przeglądarkę, bo zna adres aplikacji (Origin). */
function adresWysylki_(dane, rozmiar) {
  const r = dysk_('post', 'upload/drive/v3/files?uploadType=resumable', dane, { 'X-Upload-Content-Type': dane.mimeType,
    'X-Upload-Content-Length': String(rozmiar), Origin: /^https:\/\/[^\/]+/.exec(ADRES_APLIKACJI)[0] });
  if (!r) return null;
  const n = r.getHeaders();
  return n[Object.keys(n).filter(k => k.toLowerCase() === 'location')[0]];
}

/** Link trafia do wpisu dopiero wtedy, gdy na Dysku są oba pliki w całości. Powtórka go nie dubluje. */
function gotoweZdjecie_(d) {
  const oryginal = plik_(d.id, 'size'), mala = d.idMalej && plik_(d.idMalej, 'size');
  if (!oryginal || !mala) return { stan: 'brakuje' };
  if (Number(oryginal.size) !== d.rozmiar || Number(mala.size) !== d.rozmiarMalej) return { stan: 'uciete' };
  return podBlokada_(() => {
    const k = { s: skoroszyt_(), tabele: {} };
    k.strefa = k.s.getSpreadsheetTimeZone();
    const t = tabela_(k, 'rejestr'), w = t.wpisy.filter(x => x.id === d.wpis)[0];
    if (t.pola.indexOf('zdjecie') < 0) throw blad_('PRZYGOTUJ', 'W arkuszu wybierz menu: Filip → 1. Przygotuj arkusz.');
    if (!w) return { stan: 'bezWpisu' };
    if (w.zdjecie.indexOf('/d/' + d.id) < 0) {
      w.zdjecie = (w.zdjecie + ' https://drive.google.com/file/d/' + d.id + '/view').trim();
      wpiszPole_(k, t, w.nr, 'zdjecie', w.zdjecie);
      SpreadsheetApp.flush(); // zanim skończy się blokada, żeby zdjęcie z drugiego telefonu nie nadpisało linku
    }
    return { stan: 'ok', zdjecie: w.zdjecie };
  });
}

/** Wersja do oglądania dla telefonu, który tego zdjęcia nie robił. Link wklejony ręcznie jej nie ma. */
function malaWersja_(d) {
  const oryginal = plik_(d.id, 'appProperties'), id = oryginal && oryginal.appProperties && oryginal.appProperties.mala;
  const r = id && dysk_('get', 'drive/v3/files/' + id + '?alt=media');
  return { tresc: r ? Utilities.base64Encode(r.getContent()) : null };
}

// ───────── Podpis ES256 (krzywa P-256) ─────────
// Apps Script nie ma takiego podpisu, a usługa powiadomień go wymaga. Testy sprawdzają wynik podpisem wbudowanym w przeglądarkę.
// BigInt('…') zamiast 1n, bo nie wiadomo, czy edytor przyjmie ten zapis. Liczby powstają dopiero przy podpisie, nie przy odczycie danych.

const krzywa_ = () => ({ p: BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'),
  n: BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'),
  x: BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'),
  y: BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5') });

const bezDopelnienia_ = t => t.replace(/=+$/, '');
const zBajtow_ = b => BigInt('0x' + b.map(x => ('0' + (x & 255).toString(16)).slice(-2)).join(''));
/** Google trzyma bajty jako liczby od -128 do 127. */
const naBajty_ = n => n.toString(16).padStart(64, '0').match(/../g).map(h => { const x = parseInt(h, 16); return x > 127 ? x - 256 : x; });

/** Klucz powstaje raz, w skrypcie, i nigdzie z niego nie wychodzi. Telefon dostaje tylko część publiczną klucza alertów. */
function klucz_(nazwa) {
  if (!zapisane_(nazwa).tajny) {
    const tajny = losowa_('klucz alertów', ''), g = pomnozPunkt_(tajny);
    zapamietaj_(nazwa, { tajny: tajny.toString(16),
      publiczny: bezDopelnienia_(Utilities.base64EncodeWebSafe([4].concat(naBajty_(g.x), naBajty_(g.y)))) });
  }
  return zapisane_(nazwa);
}

/** Liczba od 1 do n-1. Losowość daje getUuid, a dodatek tajnego klucza chroni podpis, nawet gdyby była słaba. */
function losowa_(tajne, tresc) {
  const n = krzywa_().n, los = [1, 2, 3].map(() => Utilities.getUuid()).join('');
  return zBajtow_(Utilities.computeHmacSha256Signature(los + tresc, tajne)) % (n - BigInt(1)) + BigInt(1);
}

function podpis_(tresc, tajny) {
  const n = krzywa_().n, skrot = zBajtow_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, tresc));
  const k = losowa_(tajny, tresc), r = pomnozPunkt_(k).x % n;
  const s = odwrotnosc_(k, n) * (skrot + r * BigInt('0x' + tajny)) % n;
  return bezDopelnienia_(Utilities.base64EncodeWebSafe(naBajty_(r).concat(naBajty_(s))));
}

function reszta_(a, m) { const r = a % m; return r < 0 ? r + m : r; }

function odwrotnosc_(a, m) {
  let r = m, r1 = reszta_(a, m), t = BigInt(0), t1 = BigInt(1);
  while (r1 > 0) {
    const q = r / r1;
    [r, r1] = [r1, r - q * r1];
    [t, t1] = [t1, t - q * t1];
  }
  return reszta_(t, m);
}

/** Suma dwóch punktów krzywej. Brak punktu (null) działa jak zero. */
function dodajPunkty_(a, b, p) {
  if (!a || !b) return a || b;
  if (a.x === b.x && a.y !== b.y) return null;
  const trzy = BigInt(3), nachylenie = a.x === b.x ? (trzy * a.x * a.x - trzy) * odwrotnosc_(a.y + a.y, p)
    : (b.y - a.y) * odwrotnosc_(b.x - a.x, p);
  const x = reszta_(nachylenie * nachylenie - a.x - b.x, p);
  return { x: x, y: reszta_(nachylenie * (a.x - x) - a.y, p) };
}

function pomnozPunkt_(ile) {
  const k = krzywa_();
  let suma = null, punkt = { x: k.x, y: k.y };
  for (const bit of ile.toString(2).split('').reverse()) {
    if (bit === '1') suma = dodajPunkty_(suma, punkt, k.p);
    punkt = dodajPunkty_(punkt, punkt, k.p);
  }
  return suma;
}
