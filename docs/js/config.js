// Stałe aplikacji. Klucza dostępu i adresu skryptu tu NIE ma: są tylko w pamięci telefonu.
export const WERSJA = '0.11.0';

export const CARTROPHEN = 'Cartrophen';
/** Seria: 4 dawki co 7 dni. Przerwa do 21 dni to nadal ta sama seria, a wpis przed 4. dniem wymaga potwierdzenia. */
export const SERIA = { dawek: 4, co: 7, przerwa: 21, zaWczesnie: 4 };

/**
 * Kontrola pasożytów na zmianę: po badaniu kału tabletka, po tabletce badanie, za każdym razem po połowie odstępu.
 * „remis”: gdy obie rzeczy zrobiono jednego dnia, liczy się tabletka, więc następne jest badanie.
 */
export const NA_ZMIANE = { Odrobaczanie: { drugie: 'Badanie kału' }, 'Badanie kału': { drugie: 'Odrobaczanie', remis: true } };

export const SZCZEPIENIA = ['Szczepienie: wścieklizna', 'Szczepienie: DHPP', 'Szczepienie: leptospiroza'];

/**
 * Kafelki szybkiego zapisu. „rodzaje” to nazwy z kolumny „Rodzaj (do terminów)”, po nich arkusz liczy terminy.
 * „preparat”: zapisuje się ten sam co ostatnio. „okno”: kafelek otwiera okno zamiast od razu zapisywać.
 */
export const KAFELKI = [
  { id: 'kleszcze', nazwa: 'Kleszcze', ikona: 'kleszcz', rodzaje: ['Kleszcze i pchły'], kategoria: 'Kleszcze i pchły', preparat: true },
  { id: 'odrobaczanie', nazwa: 'Odrobaczanie', ikona: 'tabletka', rodzaje: ['Odrobaczanie'], kategoria: 'Odrobaczanie', preparat: true },
  { id: 'pazury', nazwa: 'Pazury', ikona: 'pazury', rodzaje: ['Pazury'], kategoria: 'Pielęgnacja', co: 'Obcięcie pazurów' },
  { id: 'cartrophen', nazwa: 'Cartrophen', ikona: 'strzykawka', rodzaje: [CARTROPHEN], kategoria: 'Stawy: leki' },
  { id: 'groomer', nazwa: 'Groomer', ikona: 'nozyczki', rodzaje: ['Groomer'], kategoria: 'Pielęgnacja', co: 'Kąpiel u groomera',
    okno: 'groomer' },
  { id: 'gruczoly', nazwa: 'Gruczoły', ikona: 'kropla', rodzaje: ['Gruczoły'], kategoria: 'Pielęgnacja', co: 'Czyszczenie gruczołów' },
  { id: 'waga', nazwa: 'Waga', ikona: 'waga', rodzaje: ['Waga'], okno: 'waga' },
  { id: 'objaw', nazwa: 'Objaw', ikona: 'objaw', rodzaje: [], kategoria: 'Objaw', okno: 'objaw' },
  { id: 'szczepienie', nazwa: 'Szczepienie', ikona: 'tarcza', rodzaje: SZCZEPIENIA, kategoria: 'Szczepienie', okno: 'szczepienie' },
];
export const kafelekRodzaju = rodzaj => KAFELKI.find(k => k.rodzaje.includes(rodzaj));

/** Kategorie rodzajów, które nie mają kafelka. Używane, gdy w Rejestrze nie ma jeszcze takiego wpisu. */
export const KATEGORIE = {
  'Badanie krwi': 'Krew', 'Badanie moczu': 'Mocz', 'Badanie kału': 'Kał', 'Iniekcje dostawowe': 'Zabieg', 'RTG i USG stawów': 'RTG i USG',
  'Ankieta LOAD': 'Stawy: ocena', 'Sanacja zębów': 'Stomatolog', 'Echo serca': 'Wizyta', Dermatolog: 'Wizyta', Fizjoterapia: 'Fizjoterapia',
};

const SMOLISTY = 'czarny, smolisty';
export const OBJAWY = [
  { nazwa: 'Kał', szczegoly: ['biegunka', 'luźny', 'śluz', 'krew', SMOLISTY, 'twardy', 'inny kolor'] },
  { nazwa: 'Wymioty', szczegoly: ['jedzenie', 'żółć lub piana', 'trawa', 'krew', 'kilka razy'] },
  { nazwa: 'Kulawizna', szczegoly: ['prawy przód', 'lewy przód', 'prawy tył', 'lewy tył', 'sztywność po wstaniu'] },
  { nazwa: 'Lizanie i drapanie', szczegoly: ['łapy', 'uszy', 'brzuch i pachy', 'pod ogonem', 'całe ciało'] },
  { nazwa: 'Apetyt', szczegoly: ['nie je', 'je mniej', 'je więcej', 'pije więcej'] },
  { nazwa: 'Inne', szczegoly: [] },
];
export const OSTRZEZENIA = { [SMOLISTY]: 'Czarny, smolisty kał: do lekarza tego samego dnia.' };

/**
 * Plan dnia. Lek sezonowy ma osobny wiersz na każdy sezon, a jego wiersz bez „Od” czeka na początek sezonu.
 * „przeglad” to rodzaj wpisu w Rejestrze po odpowiedzi „Bez zmian”, a „coIle” to odstęp pytania w miesiącach.
 */
export const SEZONOWY = 'lek sezonowy';
export const PLAN = { rodzaje: ['karma mokra', 'karma sucha', 'suplement', 'lek', SEZONOWY, 'smaczki'], przeglad: 'Plan dzienny', coIle: 3,
  skrypt: '0.2' };

/** Wyniki badań. Normy w zakładce Krew pochodzą z jednego laboratorium, więc wyników z innego aplikacja nie ocenia. */
export const WYNIKI = { skrypt: '0.3', laboratorium: 'Vetlab', rodzaje: [{ id: 'krew', nazwa: 'Krew' }, { id: 'mocz', nazwa: 'Mocz' },
  { id: 'kal', nazwa: 'Kał' }, { id: 'waga', nazwa: 'Waga' }, { id: 'load', nazwa: 'LOAD' }] };

/**
 * Ankieta LOAD. Treści pytań tu NIE ma i nie może być: należą do University of Liverpool, a telefon pobiera je z arkusza.
 * „stopnie” i punktacja są z druku. Odpowiedzi idą od 0 punktów (pierwsza) do 4 (ostatnia).
 */
export const LOAD = { rodzaj: 'Ankieta LOAD', skrypt: '0.4', pytan: 13, maks: 52,
  kolumny: ['0 punktów', '1 punkt', '2 punkty', '3 punkty', '4 punkty'],
  stopnie: [{ nazwa: 'łagodny', od: 0, do: 10 }, { nazwa: 'umiarkowany', od: 11, do: 20 }, { nazwa: 'ciężki', od: 21, do: 30 },
    { nazwa: 'skrajny', od: 31, do: 52 }],
  autorzy: 'LOAD (Liverpool Osteoarthritis in Dogs): autorem i właścicielem jest University of Liverpool, wyłącznym dystrybutorem ' +
    'Elanco Animal Health. Tłumaczenie pytań jest nieoficjalne.' };

/**
 * Alerty o karmieniu i spacerach. Nieobecność to wiersz tej samej zakładki, tylko bez godziny. Tak samo nazywa ją Kod.gs.
 * „limit” to czas w ms, po którym nie czekamy na odpowiedź telefonu.
 */
export const ALERTY = { skrypt: '0.6', limit: 20000, czynnosci: ['karmienie', 'spacer'], nieobecnosc: 'nieobecność' };

/**
 * Zdjęcia. „bok” i „bokMini” to dłuższy bok wersji do oglądania i miniatury w pikselach, „limit” to najdłuższa wysyłka w ms, „maks” to
 * największy plik w bajtach. „bezWpisu” to dni, przez które zdjęcie niewysłane przed usunięciem wpisu czeka na jego przywrócenie.
 * „wrazliwe” to znak na końcu linku w arkuszu. Dysk go pomija, a oba telefony widzą, że zdjęcie w Dzienniku trzeba rozmazać.
 */
export const ZDJECIA = { skrypt: '0.8', bok: 2000, bokMini: 360, jakosc: 0.85, limit: 300000, maks: 1e8, bezWpisu: 30,
  wrazliwe: '#wrazliwe' };

/**
 * Apteczka. Kolejność statusów jest taka jak na ekranie. Do arkusza trafia „nazwa”, a po „poczatek” (bez polskich znaków) telefon poznaje
 * też status wpisany tam ręcznie. „przed” to dni, od których widać, że kończy się termin ważności.
 */
export const APTECZKA = { skrypt: '1.2', przed: 30, rodzaje: ['lek', 'suplement', 'pielęgnacja'], statusy: [
  { id: 'teraz', nazwa: 'aktualne', poczatek: 'aktual', napis: 'Teraz przyjmuje' },
  { id: 'doraznie', nazwa: 'doraźnie', poczatek: 'dora', napis: 'Doraźnie' },
  { id: 'sezon', nazwa: 'sezonowo', poczatek: 'sezon', napis: 'Sezonowo albo seriami' },
  { id: 'dawniej', nazwa: 'zakończone', poczatek: 'zako', napis: 'Dawniej' },
  { id: 'nieuzyte', nazwa: 'nieużyte', poczatek: 'nieuzy', napis: 'Polecone albo kupione, nieużyte' },
  { id: 'niepewne', nazwa: 'do potwierdzenia', poczatek: 'do potw', napis: 'Do potwierdzenia' },
  { id: 'nie', nazwa: 'NIE PODAWAĆ', poczatek: 'nie podaw', napis: 'Nie podawać' }] };

/** Dopisek, gdy telefon jest nowszy niż skrypt w arkuszu. */
export const JAK_ZAKTUALIZOWAC = 'Kroki są w README, w części „Aktualizacja skryptu”.';

/** Granice, które wyłapują pomyłkę przy wpisywaniu wagi (kg). */
export const WAGA = { od: 5, do: 60, krok: 0.1 };
