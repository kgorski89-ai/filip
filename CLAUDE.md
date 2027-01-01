# Filip – mapa kodu i zasady

Prywatna PWA na telefon: zapis tego, co zrobiono dla psa, i terminy, wspólne z istniejącym Arkuszem Google. Czysty JavaScript (moduły ES), bez frameworka, kroku budowania i AI.

Ustalenia i zakres: `SPEC.md`. Instrukcja dla Karola: `README.md`. Prawdziwe dane i adres arkusza: `prywatne/` (poza Gitem).

## Zasady (skrót z `../ZASADY_APLIKACJI.md`)

1. **Karol nie jest programistą.** Pisz po polsku i prosto, z półpauzą (–). Czynności po jego stronie opisuj krok po kroku. Nie ma Node.js, nie proponuj instalacji.
2. **Arkusz to prawdziwe dane.** Wolno go czytać. Testy tylko na udawanym arkuszu albo na kopii.
3. **Nie usuwaj plików Karola.** Zbędne przenoś do podfolderu i mów o tym.
4. **Rób tylko to, o co prosi.** Własne pomysły zaproponuj na końcu.
5. **Podział plików.** Logika nie zna ekranu ani sieci, widoki nie zmieniają danych, kolory są tylko w `motyw.css`.
6. **Rozmiar.** Plik do ok. 300 linii, funkcja do ok. 40, linia do 140 znaków. Wyjątki: `Kod.gs` (Karol wkleja jeden plik) i rysunki w `html.js` oraz `index.html`.
7. **Nowa funkcja i naprawiony błąd dostają test.** Napisz wprost, czego nie dało się sprawdzić bez telefonu lub konta.
8. **Po dwóch nieudanych poprawkach tego samego błędu przestań** i zaproponuj nową sesję.
9. **Publikuj tylko, gdy w poleceniu jest „opublikuj”.** W innym razie zapytaj raz, na końcu.
10. **Jeden czat to jeden etap** albo jedna paczka zmian. Następnego etapu nie zaczynaj w tym samym czacie, także gdy Karol potwierdzi, że poprzedni działa na telefonie. Podaj mu wtedy gotowe polecenie do nowego czatu. Bez tego potwierdzenia nie zaczynaj go wcale. Etapy 4 i 5 zaczynaj od pytań z `SPEC.md`, nie od kodu.

## Gdzie co jest

| Plik | Co w nim jest |
|---|---|
| `docs/js/config.js` | wersja, kafelki, kategorie, objawy, zasady Cartrophenu |
| `docs/js/logika.js` | terminy, numer dawki, objaw jako tekst i części (`czesciObjawu`), pytanie o podwójną dawkę, szukanie wpisów, `naloz` (kolejka na danych z arkusza) |
| `docs/js/plan.js` | plan na dzień, historia, leki sezonowe, pytanie o aktualność planu |
| `docs/js/apteczka.js` | leki i suplementy: dopasowanie nazw, status z planu i z arkusza, ważność, podział na listy, historia leku |
| `docs/js/wyniki.js` | wyniki krwi, moczu i kału: porządkowanie tabel, ocena według norm, przebieg, zmiany wagi |
| `docs/js/ankieta.js` | ankieta LOAD: pytania z arkusza, punkty, stopień, treść zestawienia |
| `docs/js/pdf.js` | plik PDF z jednego obrazu, bez biblioteki |
| `docs/js/dane.js` | IndexedDB, kolejka zmian, `dodaj`, `zmien`, `usun`, `przywroc`, konflikty |
| `docs/js/polaczenie.js` | klucz, wysyłka i odczyt, ponawianie |
| `docs/js/akcje.js` | co robi dotknięcie kafelka, zapis i poprawianie wpisów |
| `docs/js/akcje-planu.js` | zapis planu, „Zaczynam” i „Kończę”, „Bez zmian” |
| `docs/js/akcje-apteczki.js` | „W domu”, „Nie podawać”, liczba sztuk i ważność, dodawanie i zmiana leku |
| `docs/js/akcje-ankiety.js` | odpowiedzi w trakcie, zapis ankiety, wysłanie PDF |
| `docs/js/alerty.js` | alerty: pory, nieobecności, kto dostaje, stan telefonu |
| `docs/js/akcje-alertu.js` | alerty: zgoda na powiadomienia, adres telefonu, zapis por i nieobecności |
| `docs/js/zdjecia.js` | dzień zdjęcia z EXIF albo z nazwy, mniejsza wersja, linki z komórki „Zdjęcie” i ich znak „wrażliwe” |
| `docs/js/pamiec-zdjec.js` | baza zdjęć w telefonie, miniatury, zdjęcia wpisu do pokazania |
| `docs/js/wysylka-zdjec.js` | wysyłka oryginałów na Dysk, pobieranie mniejszych wersji, porządki |
| `docs/js/akcje-zdjec.js` | wybór zdjęć w oknie objawu, dzień ze zdjęcia, oznaczanie treści wrażliwej, duże zdjęcie |
| `docs/js/formularze.js` | odczyt pól i błędy w oknie, wspólne dla plików z akcjami |
| `docs/js/app.js` | nawigacja, przyciski (`data-a`), pola nad listą (`data-filtr`), start |
| `docs/js/okno.js` | okno od dołu, duże zdjęcie nad nim, pytania, dymek z „Cofnij” |
| `docs/js/kopia.js` | kopia danych i raport |
| `docs/js/html.js` | bezpieczne wstawianie tekstu, ikony, pies (`pies` i wymiary grafik) |
| `docs/js/widoki/` | po jednym pliku na ekran, `okna.js`, `okna-planu.js` i `okna-apteczki.js` (też karta leku) mają formularze, `plan.js` i `alerty.js` są częścią Karty, `wyniki.js` częścią Dziennika, `wykres.js` rysuje przebieg, `ankieta.js` pytania i wyniki LOAD, `zestawienie.js` stronę A4 dla lekarza, `zdjecia.js` miniatury i wybór zdjęć |
| `docs/css/motyw.css`, `app.css` | zmienne wyglądu; układ |
| `docs/grafiki/` | pięć póz Filipa. Która jest na którym ekranie, mówi ustalenie 135 |
| `docs/sw.js` | praca bez internetu, lista plików `PLIKI`, pokazanie alertu i jego treść |
| `google/Kod.gs` | menu w arkuszu, klucze osób, zapis, Kosz, ręczny termin, wysyłanie alertów o porach i ich podpis, mail o wyłączonych alertach, zdjęcia na Dysku |
| `google/appsscript.json` | lista uprawnień skryptu, Karol wkleja ją osobno |
| `test/` | testy, udawany Google i Dysk, `skroty.js` (SHA-256 dla udawanego Google), `serwer.py` |

## Jak płyną dane

Telefon trzyma ostatni odczyt arkusza i kolejkę zmian. Ekrany czytają zawsze `dane()`, czyli odczyt z nałożoną kolejką. Skrypt przyjmuje zmiany po ID, więc powtórna wysyłka niczego nie dubluje, a w odpowiedzi oddaje całe dane. „Zmień” niesie poprzednią wartość: gdy w komórce jest inna, powstaje konflikt i aplikacja pyta.

## Testy

`python test/serwer.py`, potem <http://localhost:8767/test/>. Strona wypisuje liczbę zaliczonych i same błędy (ok. minuty). Aplikacja: <http://localhost:8767>. Testy czyszczą dane podglądu.

Gdy testy stoją na „Testy…”, bazę trzyma inne okno. Uruchom je na innym porcie: `python test/serwer.py 8771`.

`prywatne/podglad/` (`dane.js`, `wyniki.js`, `ankieta.js`, `leki.js`) ma przepisany wycinek arkusza do oceny wyglądu.

## Publikacja

1. Podbij `WERSJA` w `docs/js/config.js`, uruchom testy, zapisz w Gicie, `git push` na `main`. GitHub Pages publikuje `docs/`.
2. Gdy zmienia się `google/Kod.gs`, podbij w nim `WERSJA`. Karol wkleja plik sam, wybiera w arkuszu „Przygotuj arkusz” (tam Google pyta o nowe zgody), a potem: Wdróż → Zarządzaj wdrożeniami → ołówek → Nowa wersja. Nigdy „Nowe wdrożenie”.

## Pułapki

- **„Do” w planie to ostatni dzień**, a nie pierwszy bez pozycji. Lek sezonowy bez „Od” czeka na sezon i nie jest w planie.
- **`dane().plan`, `dane().alerty` i `dane().leki` mogą być `null`:** stary skrypt albo brak zakładki. Reszta aplikacji ma wtedy działać.
- **Status leku z dzisiejszego planu bierze się z planu**, a nie z arkusza (`ocen` w `apteczka.js`, ustalenie 159). „NIE PODAWAĆ” zawsze wygrywa.
- **Leki łączy się z planem i Rejestrem po nazwie** (`kartaLeku`). Przy kilku podobnych nazwach ma nie pasować żadna.
- **Wyniki przychodzą jako surowe tabele** (`dane().wyniki`, komórka z linkiem to `{ t, u }`), a porządkuje je telefon. Dzięki temu zmiana wyglądu nie wymaga nowego skryptu. `null` oznacza stary skrypt albo brak zakładki.
- **Normy krwi są z jednego laboratorium** (`WYNIKI.laboratorium` w `config.js`). Badania z innego nie oceniaj.
- **Treść pytań LOAD nie może trafić do repozytorium**, także po polsku i w testach (ustalenie 57). Jest w arkuszu i w `prywatne/`.
- **Ekran ankiety rysuje się z odpowiedzi z chwili wejścia** (`naWejsciu` w `app.js`), żeby odczyt co minutę nie kasował zaznaczeń.
- **Lista pod polami (`data-lista`) rysuje się osobno**, żeby pisanie w „Szukaj” nie zamykało klawiatury.
- **Ręczny termin liczą dwa miejsca:** `naloz` w `logika.js` i `zdejmijRecznyTermin_` w `Kod.gs`. Zmieniaj oba, pilnują tego testy.
- **Odrobaczanie i badanie kału na zmianę** też liczą dwa miejsca: `zOdstepu` w `logika.js` i formuły w Terminach (treść w `SPEC.md`, ustalenie 38).
- **Nowy plik w `docs/`** dopisz do `PLIKI` w `sw.js`. Sprawdza to test.
- **Bez stylów w HTML** (`style="…"`): blokuje je zabezpieczenie strony w `index.html`. Tam też dopisz każdy nowy adres w internecie.
- **Nowy obraz ikony to nowa nazwa pliku** w `docs/icons/`, inaczej telefon zostanie przy starym logo (ustalenie 139). Pilnuje tego test.
- **Wspólny adres z innymi aplikacjami Karola.** Nazwy baz i pamięci zaczynają się od `filip-`, a `sw.js` usuwa tylko własne.
- **Alert idzie bez treści**, tylko z podpisem ES256 liczonym w `Kod.gs`. O pory `sw.js` pyta skrypt (`tresc`), a zapasem jest lista w telefonie (ustalenie 104). Prawdziwej wysyłki testy nie sprawdzają (ustalenie 85).
- **Zgoda na powiadomienia jest wspólna z innymi aplikacjami Karola** spod tego adresu. Otwarcie takiej bez zgody kasuje adres alertów (kod 410), a `odnowAlert` w `akcje-alertu.js` zakłada nowy (ustalenia 146 i 147).
- **Ciche sprawdzanie adresu** (`sprawdzAdresy_`) musi mieć inny klucz niż alerty. Z właściwym co pół godziny pokazywałoby się powiadomienie (ustalenie 148).
- **Kto dostaje alert** liczą dwa miejsca: `odbiorcy` w `alerty.js` i `odbiorcy_` w `Kod.gs`. Zmieniaj oba, pilnują tego testy.
- **Zaległy alert** wychodzi do końca dnia tylko wtedy, gdy pora jest w `zalegle` albo zegar Google'a stał (`poryTeraz_`, ustalenia 150–153). W testach zegar musi ruszać co 5 minut, bo skok o kilka godzin to właśnie taka przerwa.
- **Wersję skryptu telefon porównuje jak liczbę**, więc po 1.9 jest 2.0, a nie 1.10 (ustalenie 155).
- **Zegar uruchamia zapisany `Kod.gs`**, a telefony wersję wdrożoną. Po samym wklejeniu działają więc przez chwilę dwie różne.
- **Zdjęcie jest w dwóch miejscach** (`filip-zdjecia` i link w arkuszu), dopóki następna wymiana nie potwierdzi linku. Pokazuje je `zdjeciaWpisu`, a porządkuje `uporzadkuj` w `wysylka-zdjec.js` (ustalenia 125–128).
- **„Wrażliwe” to `#wrazliwe` na końcu linku** w arkuszu (ustalenie 142). Linki czytaj tylko przez `linkiZdjec`, a porządki niech zapisują tylko prawdziwą zmianę, bo każde `zmien` uruchamia następną wymianę.
- **Pole wyboru zdjęcia jest poza ekranem** (`akcje-zdjec.js`). Po powrocie z aparatu ekran rysuje się od nowa i zgubiłby je.
- **Lista w `appsscript.json` zastępuje automatyczne uprawnienia.** Nowa usługa Google w `Kod.gs` wymaga wpisu, inaczej przestaną działać też alerty i maile. Pilnuje tego test.
- **Formuły w arkuszu:** nie zapisuj do kolumn z formułami. Wiersz ze środka usuwa `usunWiersz_`, które pilnuje długości zakresów.
- **Podgląd w aplikacji Claude nie włącza `sw.js`.** Pracę bez internetu sprawdzaj w zwykłym Chrome.
