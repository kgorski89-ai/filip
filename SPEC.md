# Aplikacja „Filip” – specyfikacja

Stan: zaakceptowana przez Karola 30.12.2026. Etap 1 działa na telefonie (potwierdzone 30.12.2026). Etap 2 (0.2.0) działa na telefonie (potwierdzone 30.12.2026). Etap 3 (0.3.0) działa na telefonie (potwierdzone 30.12.2026). Etap 4 (0.4.0) działa na telefonie (potwierdzone 30.12.2026). Ustalenia do etapu 5 (66–76) zaakceptowane 30.12.2026. Próba z ustalenia 76 (0.5.0) działa na obu telefonach (potwierdzone 30.12.2026). Cały etap 5 (0.6.0, z poprawką wyboru godziny 0.6.1) jest na telefonie Karola, a na drugim telefonie zostanie sprawdzony po zakończeniu budowy (ustalenie 113). Etap 6 (zdjęcia przy objawach) jest ostatni. Próba z ustalenia 114 (0.7.0) udała się na telefonie Karola 30.12.2026. Cały etap 6 (0.8.0, z poprawkami 0.8.1 z ustaleń 131 i 132) działa na telefonie Karola (potwierdzone 30.12.2026). Wygląd „Morska” z grafikami Filipa (0.9.0, ustalenia 133–138) jest opublikowany 30.12.2026 i czeka na sprawdzenie na telefonie. Poprawka 0.9.1 zmienia nazwy plików z ikoną (ustalenie 139). Nowa ikona pojawiła się na telefonie Karola po ponownej instalacji (potwierdzone 30.12.2026). Wersja 0.10.0 dodaje treść wrażliwą i pełne poprawianie objawu (ustalenia 140–145) i działa na telefonie Karola (potwierdzone 30.12.2026). Poprawka 0.10.1 (ustalenia 146 i 147) włącza alerty z powrotem, gdy telefon straci adres powiadomień, jest opublikowana 30.12.2026. Na telefonie okazało się, że nie działa po samym powrocie do Filipa, dlatego wersja 0.10.2 ze skryptem 0.9 dodaje odzyskiwanie zgody i mail z ostrzeżeniem (ustalenia 147–149). Jest opublikowana 30.12.2026, skrypt 0.9 jest wklejony, mail z ostrzeżeniem przychodzi, a po powrocie do Filipa alerty włączają się same (potwierdzone przez Karola 30.12.2026). Wersja 0.10.3 ze skryptem 1.0 wysyła zaległe alerty do końca dnia (ustalenia 150–155). Jest opublikowana 30.12.2026, skrypt 1.0 jest wklejony (potwierdzone przez Karola 30.12.2026). Zaległy alert czeka na sprawdzenie na telefonie. Skrypt 1.1 (ustalenie 156) wysyła maila o wyłączonych alertach do właściwej osoby i czeka na wklejenie. Wersja 0.11.0 ze skryptem 1.2 dodaje Apteczkę (ustalenia 157–168). Jest opublikowana 1.01.2027. Skrypt 1.2 i lista leków czekają na wklejenie, a Apteczka na sprawdzenie na telefonie. Zasady budowy: `../ZASADY_APLIKACJI.md`.
Prawdziwe dane, przykłady i adres arkusza są w `prywatne/` i nie trafiają do repozytorium.

## Cel

Zapisać na telefonie jednym lub dwoma dotknięciami to, co zrobiono dla psa, i mieć pod ręką jego dane, wspólne z Arkuszem Google.

Główny problem: drobne rzeczy (kleszcze, odrobaczanie, pazury, groomer, Cartrophen) nie zostawiają dziś śladu.

## Robimy

1. **Dziś.** Co się zbliża i co jest po terminie, według zakładki Terminy. Przy każdej pozycji przycisk zapisu.
2. **Dodaj.** Kafelki szybkiego zapisu (tabela niżej), na tym samym ekranie co „Dziś” (ustalenie 29).
3. **Dziennik objawów.** Kał, wymioty, kulawizna, lizanie i drapanie, apetyt, inne. Do każdego wpisu można dodać notatkę.
4. **Karta psa i kontakty.** Przeciwwskazania, choroby, chip, szczepienia, telefony. Działa bez internetu.
5. **Synchronizacja w obie strony** z istniejącym Arkuszem Google.
6. **Dwie osoby.** Druga osoba ma tę samą aplikację i te same możliwości. Przy każdym wpisie widać, kto go dodał.
7. **Żywienie, suplementy i leki sezonowe z historią.** Aktualny plan dnia i to, co pies dostawał wcześniej.
8. **Historia i wyniki badań** do oglądania.
9. **Ankieta LOAD** wypełniana w aplikacji (etap 4, ustalenia 57–65).
10. **Alerty o karmieniu i spacerach** (etap 5, ustalenia 66–76, 100–109 i 146–155).
11. **Zdjęcia przy objawach** (etap 6, ustalenia 92–99, 111–130 i 140–143).
12. **Apteczka.** Leki i suplementy: obecne, dawne, polecone, te w domu i te, których nie podawać (ustalenia 157–168).

## Nie robimy

- Dodawania wyników i skanów z telefonu. Dokumenty trafiają do bazy z maila albo ze skanera, przez komputer. Zdjęcia objawów to osobna sprawa (etap 6).
- Umawiania wizyt. Przychodnia pierwszego kontaktu przyjmuje bez zapisów.
- Paszportu i podróży zagranicznych.
- Powiadomień z aplikacji o terminach. Przypomina Kalendarz Google. Alerty o karmieniu i spacerach to osobna sprawa (etap 5).
- AI w aplikacji.

## Może kiedyś (wymaga zgody Karola)

- Koszty, w tym z maili z zamówieniami. Sprawdzone 30.12.2026: maile z ZooArtu zawierają produkt, liczbę sztuk i cenę w stałym układzie, więc skrypt odczyta je bez AI.
- Link w przypomnieniu z kalendarza, który otwiera od razu właściwy kafelek.
- Skróty po przytrzymaniu ikony aplikacji.
- Przy objawie „liże się”: data ostatniego czyszczenia gruczołów.
- Przy wyniku krwi: jakie leki pies dostawał w dniu badania.
- Karta dla lekarza (PDF) i instrukcja dla opiekuna.
- Ubezpieczenie, dane na wypadek zaginięcia, temperatura i tętno w spoczynku.

## Kafelki

| Kafelek | Dotknięcia | Co się zapisuje |
|---|---|---|
| Kleszcze | 1 | dziś, ten sam preparat co ostatnio |
| Odrobaczanie | 1 | dziś, ten sam preparat co ostatnio |
| Pazury | 1 | dziś |
| Cartrophen | 1 | dziś, numer serii i dawki liczy aplikacja |
| Gruczoły | 1 | dziś |
| Groomer | 2 | okno z zaznaczoną kąpielą, można dodać pazury i gruczoły, potem „Zapisz” |
| Waga | 2 | ostatnia wartość do poprawienia, potem „Zapisz” |
| Objaw | 2–3 | rodzaj, szczegół, „Zapisz” |
| Szczepienie | formularz | które, dokładny dzień (wymagany), nazwa, seria |

## Ustalenia

### Zapis

1. Na kafelku widać datę ostatniego wpisu.
2. Po zapisie dymek przez 10 sekund pokazuje, co zapisano, oraz „Cofnij” i „Zmień”. „Zmień” pozwala wybrać wczoraj, inny dzień i inny preparat.
3. **Ochrona przed podwójną dawką.** Gdy od ostatniego wpisu minęła mniej niż połowa odstępu z zakładki Terminy, aplikacja pyta: „Ostatnio 3 dni temu, dodał(a) … Zapisać mimo to?”. Dla Cartrophenu granicą są 4 dni.
4. **Cartrophen.** Seria ma 4 dawki co 7 dni. Wpis do 21 dni po poprzednim to kolejna dawka tej samej serii, a po czwartej dawce albo dłuższej przerwie zaczyna się nowa. Numer można poprawić. W trakcie serii ekran Dziś pokazuje dzień następnej dawki.
5. **Groomer** zapisuje osobny wiersz dla każdej zaznaczonej rzeczy, żeby każdy termin liczył się sam. Odstęp dla groomera: 4 miesiące (około 3 razy w roku).
6. **Gruczoły** nie mają odstępu. Czyszczenie wypada zwykle raz w roku, gdy pies więcej się liże.
7. **Szczepienie** zawsze wymaga konkretnego dnia. Aplikacja nie wstawia go sama.
8. Data przybliżona jest możliwa wszędzie poza szczepieniami. Taki wpis dostaje „tak” w kolumnie „Do sprawdzenia”.
9. Objaw „czarny, smolisty kał” pokazuje zdanie z arkusza: do lekarza tego samego dnia.

### Żywienie i suplementy

10. Nowa zakładka „Plan dzienny”: Od, Do, Pora, Rodzaj, Nazwa, Ilość, Uwagi, Skąd wpis. Puste „Do” oznacza, że pies dostaje to teraz. Ilość jest tekstem, bo bywa zakresem („6–8 kropli”). Pora może być też „spacery”.
11. Zmiana dawki lub karmy zamyka stary wiersz datą i dodaje nowy. Nic nie jest nadpisywane, więc historia powstaje sama.
12. Aplikacja pokazuje plan na dowolny dzień („co dostawał w marcu”).
13. Co 3 miesiące ekran Dziś pyta, czy plan jest aktualny. Odpowiedzi: „Bez zmian” albo „Zmień”.
14. **Lek sezonowy** ma w planie przyciski „Zaczynam” i „Kończę”. Jedno dotknięcie wpisuje dzisiejszą datę w „Od” albo „Do”, a każdy sezon to osobny wiersz. Początek i koniec zależą od objawów, więc aplikacja sama ich nie ustala.

### Arkusz

15. Główną bazą jest istniejący Arkusz Google. Aplikacja dopisuje do zakładek Rejestr, Waga i Plan dzienny. Pozostałe tylko czyta, z jednym wyjątkiem opisanym w ustaleniu 30.
16. Aplikacja nigdy nie zapisuje do kolumn z formułami (Terminy: Ostatnio, Następny termin, Dni, Status; Waga: Zmiana; cała Karta).
17. Kto dodał wpis, zapisuje się w istniejącej kolumnie „Skąd wpis” (Rejestr) i „Skąd” (Waga), na przykład „Aplikacja: Karol”. Każda osoba ma własny klucz dostępu.
18. W zakładkach, do których aplikacja pisze, dochodzi ukryta kolumna ID. Skrypt nadaje brakujące ID przy każdym odczycie, a nie w `onEdit`, bo wierszy dopisanych przez konektor Claude'a `onEdit` nie zauważa.
19. Telefon pobiera całość danych po otwarciu, po powrocie do aplikacji i co minutę, gdy jest otwarta. Danych jest mało, więc nie trzeba śledzić zmian po kawałku.
20. Telefon wysyła zmienione pole razem z poprzednią wartością. Skrypt zapisuje je tylko wtedy, gdy w komórce nadal jest poprzednia wartość. W innym razie aplikacja pokazuje obie i pyta. To chroni też przed skutkami posortowania części kolumn.
21. **Usunięcie** przenosi wiersz do zakładki „Kosz”. Sam znacznik nie wystarczy, bo formuły w Terminach liczyłyby usunięty wpis. Zakresy formuł muszą zostać bez zmian.
22. Skrypt dodaje rodzaje „Groomer” i „Gruczoły” do listy w Instrukcji i do Terminów. Przed pierwszą zmianą robi kopię arkusza.
23. Synchronizacja z „Moje zapasy” nie nadaje się do skopiowania w całości, bo tam telefon czyta z arkusza tylko kolumnę „Link”. Do wzięcia są kolejka, klucz i wysyłka.

### Pozostałe

24. Folder: `Cloude/Filip`. Nazwy baz, kluczy i pamięci zaczynają się od `filip-`.
25. Dokumenty zdrowia zostają tam, gdzie są: na Dysku Google i w dotychczasowym folderze na komputerze.

### Wygląd

Kolory, psa i ikony zmieniły ustalenia 133–138. Układ ekranów z ustaleń 26–29 zostaje.

26. Podstawą jest „Zakupy cykliczne” (`../Moje zapasy/docs/css/app.css`): te same karty, dolne menu i kolory stanów. Aplikacja jest zawsze jasna, także gdy telefon ma tryb ciemny (wybór Karola z 30.12.2026). Zmienne kolorów przechodzą do `motyw.css`.
27. Całość jest bardziej zwierzaczkowa, ale nadal minimalistyczna. Psie akcenty tylko w kilku miejscach: ikona aplikacji, łapka przy zapisanym wpisie, pies na smyczy w nagłówku ekranu głównego, sylwetka psa na karcie i na pustych ekranach.
28. Ikony są rysowane cienką linią, w jednym stylu, bez emoji i bez animowanych ozdób. Psie akcenty nie zabierają miejsca przyciskom ani danym.
29. **Ekran główny: układ „B ze smyczą”, kolor morski** (wybór Karola z 30.12.2026, makieta w `prywatne/propozycje/ekran-glowny-2.html`). Od góry: nagłówek z małym psem, karta z najbliższym terminem w ramce ze smyczy, 9 kafelków, pozostałe terminy, zwinięta lista „W porządku”. „Dziś” i „Dodaj” to jeden ekran, więc w dolnym menu są: Dziś, Dziennik, Karta. Ustawienia są w nagłówku. Od wersji 0.11.0 jest tam też Apteczka (ustalenie 157).

### Z budowy etapu 1 (30.12.2026)

30. **Ręczny termin** (zgoda Karola z 30.12.2026). Gdy nowy wpis jest nowszy od poprzedniego wpisu tego rodzaju, skrypt kasuje datę z kolumny „Termin wpisany ręcznie”, żeby arkusz sam policzył następną. Usunięcie wpisu, także przez „Cofnij”, przywraca tę datę, o ile nikt nie wpisał w tym czasie innej. Bez tego szczepienie zrobione przed ręczną datą pokazywałoby się potem jako „po terminie”.
31. Pytanie o podwójną dawkę dotyczy każdego rodzaju z odstępem oprócz wagi. Drugi wpis tego samego rodzaju w tym samym dniu zawsze wymaga potwierdzenia.
32. Część „Z aplikacji” w Dzienniku zastąpił w etapie 2 przegląd całego Rejestru (ustalenie 46).
33. Kopia danych to plik JSON. Odtwarzanie dopisuje tylko brakujące wpisy i niczego nie nadpisuje.
34. Usunięcie wiersza ze środka zakładki: skrypt wstawia pusty wiersz przed ostatnim i dopiero potem usuwa wskazany, dzięki czemu zakresy formuł mają nadal tę samą długość. W Wadze odtwarza też formułę „Zmiana” w następnym wierszu.
35. Filtr w Rejestrze musi obejmować ukrytą kolumnę ID. Inaczej sortowanie rozdzieliłoby wpisy od ich ID.
36. Sprawdzone w arkuszu 30.12.2026 (sam odczyt): kolumna „Rodzaj” nie ma listy wyboru, więc nowe rodzaje się zapiszą, a wszystkie daty w Rejestrze są pełne. Data wpisana słowami nie bierze udziału w liczeniu terminów.
37. **Odrobaczanie i badanie kału na zmianę** (wybór Karola z 30.12.2026). Po badaniu kału tabletka wypada za 3 miesiące, po tabletce badanie za 3 miesiące. Liczy się to, co było później, więc opóźnienie samo przesuwa rytm. Gdy obie rzeczy zrobiono jednego dnia, następne jest badanie. Oba rodzaje mają w Terminach odstęp 6 miesięcy, a po tej drugiej rzeczy liczy się jego połowa. Aplikacja nie ocenia wyniku badania. ESCCAP dopuszcza badanie kału zamiast tabletki, jeśli jest tak samo częste.
38. Regułę z ustalenia 37 liczą dwa miejsca: `zOdstepu` w `logika.js` i formuły „Następny termin” w Terminach. Formuła dla odrobaczania (przy badaniu kału nazwy są zamienione, a porównanie to `>=`): `=LET(badanie;MAXIFS(Rejestr!$A$5:$A$1008;Rejestr!$C$5:$C$1008;"Badanie kału");ostatnio;MAX(N($B10);badanie);IF(N($D10)>ostatnio;$D10;IF(OR($C10="";ostatnio=0);"";IF(badanie>N($B10);EDATE(badanie;$C10/2);EDATE($B10;$C10)))))`

### Z budowy etapu 2 (30.12.2026)

39. **Plan dnia** jest w Karcie, między „Zdrowie” i „Kontakty”, bo dolne menu ma zostać takie, jak w ustaleniu 29.
40. **„Do” to ostatni dzień**, w którym pies coś dostał. Zmiana od 1 marca zamyka stary wiersz dniem 28 lutego.
41. Zmiana z tego samego dnia, w którym pozycja się zaczęła, poprawia ten sam wiersz. Pomyłkę zawsze można poprawić osobno, bez śladu w historii.
42. Lek sezonowy przed pierwszym sezonem to wiersz z pustym „Od”. „Zaczynam” wpisuje do niego datę, a rok później powstaje nowy wiersz z ostatnią dawką.
43. Pozycja bez daty w „Od” liczy się dopiero od dziś, bo nie wiadomo, od kiedy pies ją dostaje. Data wpisana słowami jest widoczna tylko w historii.
44. **Pytanie o plan** liczy 3 miesiące od ostatniej zmiany planu albo od „Bez zmian”. Ta odpowiedź to wiersz w Rejestrze: kategoria „Dieta”, rodzaj „Plan dzienny”. Dzięki temu widzą ją obie osoby. Leki sezonowe nie odkładają pytania. W Terminach nie ma takiej pozycji.
45. Bez zakładki „Plan dzienny” albo ze starszym skryptem reszta aplikacji działa, a w miejscu planu jest informacja, co zrobić.
46. **Przegląd Rejestru:** Dziennik → Wszystko, razem z wagą, z polem „Szukaj” i wyborem kategorii. Poprawić można dzień, treść, placówkę, notatkę i „Do sprawdzenia”. Kategorii, rodzaju, dokumentu i kosztu aplikacja nie zmienia.
47. Zapisują się tylko pola, które naprawdę się zmieniły. Dłuższy tekst w „Do sprawdzenia” zostaje, dopóki ktoś nie odznaczy pola.

### Z budowy etapu 3 (30.12.2026)

48. **Wyniki** są w Dzienniku, między „Objawy” i „Wszystko”, bo dolne menu ma zostać takie, jak w ustaleniu 29. Rodzaje: Krew, Mocz, Kał, Waga.
49. Widać jedno badanie naraz, najpierw ostatnie, i tylko to, co wtedy zbadano. Dzięki temu dawny wynik nie udaje obecnego. Dotknięcie parametru pokazuje cały przebieg.
50. **Ocena** to porównanie z „Norma od” i „Norma do” z zakładki Krew. Normy są z laboratorium Vetlab, więc badania z innego laboratorium aplikacja nie ocenia. Tak samo koloruje arkusz.
51. Mocz nie ma w arkuszu norm, więc aplikacja go nie ocenia. Żółtych pól z zakładki Mocz też nie przenosi. W kale wyróżnia słowo „dodatni”.
52. Wynik z tekstem zamiast liczby (na przykład „<0,15” albo „5-10”) jest na liście, ale nie na wykresie i bez oceny.
53. Na wykresie odstępy między punktami są takie jak między dniami badań, a nie równe jak w miniaturach w arkuszu.
54. Zakładki Krew, Mocz i Kał aplikacja tylko czyta. Skrypt 0.3 oddaje je w całości razem z linkami do dokumentów, a porządkuje je telefon. Nowy parametr, kolumna albo grupa w arkuszu nie wymagają zmian w aplikacji.
55. Badanie bez dokładnej daty nie pokazuje się w Wynikach.
56. Bez skryptu 0.3 reszta aplikacji działa, także waga z wykresem, a przy krwi, moczu i kale jest informacja, co zrobić.

### Do etapu 4: ankieta LOAD (odpowiedzi Karola z 30.12.2026)

57. **Pytania są w prywatnej zakładce arkusza**, a telefon pobiera je po połączeniu kluczem. W kodzie, testach i tym pliku nie może być ich treści, także po polsku: ankieta należy do University of Liverpool, a warunki Elanco zabraniają publikowania pytań. Warunki są pisane dla gabinetów i takiego prywatnego użycia wprost nie opisują. Karol o tym wie i wybrał tę drogę.
58. **Tłumaczenie.** Warunki każą użyć wersji Elanco w danym języku, jeśli istnieje. Polskiej nie znaleziono (szukane 30.12.2026), a druki Karola są po angielsku, więc tłumaczy Claude. Tłumaczenie jest nieoficjalne. Gdyby Elanco albo ortopeda miał polski druk, wystarczy podmienić treść w arkuszu.
59. **Punkty według druku:** 13 pytań, każde od 0 do 4, razem od 0 do 52. Im więcej, tym gorsza sprawność. Stopnie: łagodny 0–10, umiarkowany 11–20, ciężki 21–30, skrajny 31–52. Druk zaznacza, że wynik nie zastępuje badania u lekarza.
60. **Wypełnia zawsze Karol**, żeby wyniki dało się porównać. Druga osoba widzi wyniki. Gdy poprzednią ankietę z aplikacji wypełnił ktoś inny, aplikacja pyta przed rozpoczęciem.
61. **Termin** zostaje co 6 miesięcy. Ankietę można też wypełnić w dowolnym dniu, na przykład przed iniekcjami i po nich. Każda liczy się do terminu.
62. W trakcie nie widać punktów ani poprzednich odpowiedzi, bo tak każe instrukcja druku. Zapisać można dopiero po odpowiedzi na wszystkie 13 pytań.
63. **Po zapisaniu** widać sumę, stopień i wykres w czasie z wynikami z 2024 roku. Porównania pojedynczych odpowiedzi Karol nie wybrał.
64. **Zestawienie dla lekarza** powstaje dopiero po dotknięciu przycisku: suma, stopień, przebieg i odpowiedzi z ostatniej ankiety, z podaniem autorów LOAD.
65. **Zapis** to jeden wiersz w Rejestrze, taki jak dotąd („Ankieta LOAD: N punktów”), a 13 odpowiedzi trafia do kolumny „Szczegóły i wynik”. Dzięki temu termin, „Cofnij” i Kosz działają bez zmian. Zakładki Stawy aplikacja nadal nie zmienia.

### Do etapu 5: alerty o karmieniu i spacerach (odpowiedzi Karola z 30.12.2026)

66. Alert przychodzi **zawsze o ustawionej porze**. Karmienia i spacerów się nie odznacza, więc nic o nich nie trafia do Rejestru, także długość spaceru.
67. **Każda pora ma przypisaną jedną osobę** i tylko ona dostaje alert. Przypisanie jest stałe, takie samo codziennie, także w weekend. Zmiana działa od razu na wszystkie dni.
68. **Lista por jest w aplikacji:** godzina, karmienie albo spacer, osoba. Na start są w niej trzy karmienia z Planu dnia, a spacery Karol doda w telefonie. Później lista i Plan dnia są niezależne.
69. **Nieobecność** (wyjazd, choroba) każdy zaznacza u siebie. Można podać ostatni dzień, wtedy alerty wracają same następnego dnia. Bez daty trwa, aż ta osoba dotknie „Jestem”.
70. W czasie nieobecności jednej osoby druga dostaje wszystkie alerty.
71. Gdy nieobecność zaznaczą obie osoby, alerty idą zwykłym trybem do przypisanych, a aplikacja o tym mówi. Inaczej nikt by nie wiedział, że przypomnienia ucichły (propozycja Claude'a).
72. **Alert wysyła skrypt w arkuszu.** Zamknięta aplikacja nie przypomni o czasie sama: Chrome zakończył prace nad taką funkcją bez wydania jej. Skrypt może sprawdzać godzinę co kilka minut, więc alert może się spóźnić o kilka minut. Bezpłatne konto Google ma na to 90 minut pracy skryptu dziennie.
73. Lista por i nieobecności muszą być w arkuszu, bo stamtąd czyta je skrypt. Potrzebują nowej zakładki i miejsca w kopii danych.
74. Alert dochodzi tylko wtedy, gdy telefon ma internet i zgodę na powiadomienia. W Ustawieniach będzie widać, czy są włączone na tym telefonie, i przycisk próbnego alertu.
75. Treść alertu to tylko pora i czynność, bez danych o zdrowiu.
76. **Najpierw próba, potem reszta.** Obie osoby mają telefony z Androidem. Próba to jeden alert o stałej godzinie przy zamkniętej aplikacji, najpierw u Karola, potem u drugiej osoby. Gdy zawiedzie, wracamy do rozmowy o Kalendarzu Google.

### Z budowy etapu 4 (30.12.2026)

77. Karol przeczytał tłumaczenie i przyjął je bez poprawek. Plik do wklejenia: `prywatne/ankieta-load-do-wklejenia.txt`.
78. **Zakładka „Ankieta LOAD”:** Nr, Część, Pytanie i pięć kolumn od „0 punktów” do „4 punkty”. Zdanie pod tabelą pokazuje się nad pytaniami. Aplikacja wymaga kompletu 13 pytań z numerami, bo inaczej wyniku nie dałoby się porównać z poprzednimi.
79. **Zestawienie dla lekarza to PDF z wykresem** (wybór Karola). Składa go telefon jako jedną stronę A4 z obrazem, a „Wyślij PDF” otwiera menu udostępniania Androida. Drukowania nie ma, bo nie wiadomo, czy działa w zainstalowanej aplikacji. Gdy telefon nie pozwala wysłać pliku, zostaje „Zapisz PDF w telefonie”.
80. Wyniki ankiet są w Dzienniku → Wyniki → LOAD, także te sprzed aplikacji. Na ekranie Dziś przycisk przy ankiecie nazywa się „Wypełnij” i niczego sam nie zapisuje.
81. Odpowiedzi zostają po wyjściu z ekranu ankiety i po „Cofnij”, ale tylko tego samego dnia i do zamknięcia aplikacji.
82. Pytanie o podwójną dawkę ankiety nie dotyczy, bo można ją wypełnić w dowolnym dniu. Aplikacja pyta tylko wtedy, gdy dzisiejsza ankieta już jest albo gdy poprzednią wypełnił ktoś inny.
83. Liczy się suma z pola „Co”. Gdy ktoś poprawi ręcznie tylko sumę albo tylko odpowiedzi, zestawienie pomija odpowiedzi.

### Z budowy próby do etapu 5 (30.12.2026)

84. **Droga alertu: Web Push bez konta w Firebase.** Skrypt podpisuje zapytanie własnym kluczem, a usługa Google dostarcza powiadomienie do Chrome'a. Karol niczego nie zakłada. Klucz powstaje w skrypcie przy „Przygotuj arkusz” i zostaje w jego właściwościach. Telefon dostaje tylko część publiczną.
85. Sprawdzone na komputerze 30.12.2026 w prawdziwej usłudze, w tymczasowym profilu Chrome'a: dobry podpis jest przyjęty (kod 201), zły odrzucony (403), a `sw.js` pokazuje powiadomienie. Zapytanie bez nagłówka `Content-Length` usługa odrzuca (411). Nie wiadomo, czy Apps Script dodaje go przy pustej treści. Pokaże to próba.
86. **Alert idzie bez treści**, bo treść trzeba by szyfrować. Tekst zna telefon. W pełnym etapie telefon weźmie porę i czynność z listy, którą i tak pobiera z arkusza.
87. **Limity bezpłatnego konta Google** (sprawdzone 30.12.2026): 90 minut pracy zegara i 20 000 zapytań dziennie. Zegar co 5 minut to 288 uruchomień. Odstęp może wynosić tylko 1, 5, 10, 15 albo 30 minut. Limitu usługi powiadomień Google nie podaje, dla kilku alertów dziennie nie ma znaczenia.
88. **Próba** (skończyła się w wersji 0.6.0): alert przychodzi codziennie o 16.00, dopóki ktoś go nie wyłączy. Skrypt wysyła go między 16.00 a 16.30, a nieudaną wysyłkę ponawia co 5 minut. Gdy telefon nie ma internetu, usługa trzyma alert przez godzinę.
89. Każda osoba ma alert na jednym telefonie, ostatnio włączonym. Odłączenie osoby albo telefonu kończy alert.
90. W Ustawieniach i w raporcie widać ostatnią wysyłkę i jej kod. Dzięki temu wiadomo, czy zawiódł skrypt, usługa Google czy telefon.
91. Zegar zakłada menu „Przygotuj arkusz”, bo tylko tam Google może poprosić o nową zgodę. Dlatego przy aktualizacji skryptu to polecenie jest teraz przed wdrożeniem nowej wersji.

### Do etapu 6: zdjęcia przy objawach (odpowiedzi Karola z 30.12.2026)

92. **Samo zdjęcie wystarcza:** Objaw → Kał → zdjęcie → „Zapisz”. Szczegóły i notatka są nieobowiązkowe. Tak samo przy każdym innym objawie.
93. **Na początek tylko objawy.** Przy pozostałych wpisach zdjęć nie ma.
94. **Dzień wpisu pochodzi ze zdjęcia**, bo zdjęcie z galerii bywa starsze. Aplikacja szuka daty w danych, które aparat zapisuje w pliku (EXIF), a potem w nazwie pliku (na przykład „IMG_20261230_…”). Dzień zawsze można zmienić, a wybrany wcześniej ręcznie zostaje. Gdy daty nie da się odczytać, aplikacja prosi o wybranie dnia i nie wpisuje sama dzisiejszego (propozycja Claude'a).
95. **Oryginał trafia na Dysk Google bez zmniejszania**, do prywatnego folderu, który zakłada skrypt.
96. **W aplikacji jest mniejsza wersja**, w jakości, która pozwala pokazać zdjęcie lekarzowi, także po powiększeniu i bez internetu. Obok jest link do oryginału na Dysku.
97. Link do oryginału zapisuje się w Rejestrze, w nowej kolumnie „Zdjęcie”. Kopia danych zawiera linki, a nie same zdjęcia.
98. Mniejszą wersję widzą w aplikacji obie osoby. Link do oryginału otworzy się drugiej osobie tylko wtedy, gdy Karol udostępni jej ten folder na Dysku.
99. Wpis wysyła się od razu, a zdjęcie osobno, więc duży plik nie zatrzymuje innych wpisów. Oryginał zostaje w telefonie, dopóki skrypt nie potwierdzi, że jest na Dysku.

### Z budowy reszty etapu 5 (30.12.2026)

100. **Miejsce:** Karta → Alerty, między „Plan dnia” i „Kontakty”, bo dolne menu ma zostać takie, jak w ustaleniu 29. W Ustawieniach są: stan na tym telefonie, ostatnia wysyłka, próbny alert i wyłączenie.
101. **Zakładka „Alerty”:** Co, Godzina, Osoba, Od, Do, Skąd wpis. Pora ma godzinę, a nieobecność dni. Jedna zakładka wystarcza na obie rzeczy.
102. **Na start** skrypt wpisuje godziny karmienia z Planu dziennego, ale bez osoby, bo jej nie zgaduje. Pora bez osoby nikogo nie powiadamia, a na liście ma czerwony napis „wybierz osobę”.
103. Alert wychodzi do 30 minut od swojej pory, raz. Nieudaną wysyłkę skrypt ponawia co 5 minut, od wersji 1.0 do końca dnia (ustalenie 150). Pora dodana albo przesunięta tuż po swojej godzinie może przyjść od razu.
104. **Treść** telefon pobiera ze skryptu w chwili alertu, bo lista w telefonie bywa stara, gdy ktoś dawno nie otwierał aplikacji. Gdy skrypt nie odpowie w 6 sekund, telefon bierze ostatnią minioną porę ze swojej listy. To uzupełnia ustalenie 86.
105. Kilka por z tego samego sprawdzenia przychodzi w jednym alercie. Gdy telefon był bez internetu, po powrocie pokazuje wszystkie nieodebrane pory z tego dnia (do wersji 0.9 skryptu: z ostatniej godziny).
106. Pory osoby odłączonej w arkuszu przejmuje ta, która została. Osoba bez włączonych alertów ma na liście czerwony napis, a jej alerty nie przechodzą na drugą osobę.
107. „Jestem” kończy nieobecność wczorajszym dniem, więc wiersz zostaje w arkuszu. Nieobecność zaznaczona tego samego dnia trafia do Kosza. Nieobecność zawsze zaczyna się dziś.
108. Kto dostaje alert, liczą dwa miejsca: `odbiorcy` w `alerty.js` i `odbiorcy_` w `Kod.gs`. Test porównuje je w 392 układach.
109. Skrypt otwiera teraz arkusz przy każdym sprawdzeniu godziny. Przy 288 sprawdzeniach dziennie i szacowanych 2 sekundach na jedno to ok. 10 minut z 90 dostępnych.
110. **Godzinę wybiera się z dwóch list:** godzina i minuty co 5. Zegar rysowany przez Androida ucinał u Karola przycisk „Ustaw”, a aplikacja nie ma wpływu na jego wygląd. Inne minuty, wpisane w arkuszu, zostają na liście.

### Z budowy próby do etapu 6 (30.12.2026)

111. **Kilka zdjęć** można dodać do jednego wpisu. Zdjęcie można też dodać do objawu zapisanego wcześniej, a dzień wpisu się wtedy nie zmienia (wybór Karola z 30.12.2026).
112. **Po usunięciu wpisu oryginał zostaje na Dysku**, dopóki ktoś nie usunie go tam ręcznie (wybór Karola z 30.12.2026 zamiast propozycji z koszem).
113. **Drugi telefon** dołączy dopiero, gdy aplikacja będzie skończona (Karol, 30.12.2026). Dlatego brak potwierdzenia etapu 5 na drugim telefonie nie zatrzymuje etapu 6. Po instalacji trzeba na nim sprawdzić alerty i nieobecność.
114. **Próba** jest w Ustawieniach → Próba zdjęć i niczego nie zapisuje w arkuszu. Pokazuje, co telefon wie o zdjęciu z aparatu, galerii i plików, robi mniejszą wersję i wysyła oryginał na Dysk. Wynik jest w raporcie. Po próbie ta część zniknie z Ustawień.
115. **Nazwa pliku z galerii.** Według zgłoszeń programistów (szukane 30.12.2026) nowy wybierak w Androidzie podmienia nazwę na numer, na przykład „1000207002.jpg”. Omija go zmyślony typ pliku na liście dozwolonych: Chrome otwiera wtedy przeglądarkę plików. Próba ma obie drogi. O dacie w pliku nic pewnego nie znaleziono.
116. **Zgoda tylko na własne pliki** (`drive.file`) wymaga wpisania uprawnień w `appsscript.json`. Ta lista zastępuje automatyczną, więc musi mieć też uprawnienia do arkusza, maili i zegara. Pilnuje tego test. Skrypt pyta Dysk przez `UrlFetchApp`, bo `DriveApp` wymaga zgody na cały Dysk.
117. **Droga oryginału.** Skrypt prosi Dysk o jednorazowy adres, a telefon wysyła pod niego plik, więc klucz do Dysku nie wychodzi ze skryptu. Potem skrypt potwierdza, że dotarł cały plik. Gdy telefon nie może wysłać wprost, plik idzie przez skrypt (do 50 MB). Numer pliku jest znany przed wysyłką, więc powtórka nie zrobi drugiego.

### Wynik próby i budowa reszty etapu 6 (30.12.2026)

118. **Wynik próby** (telefon Karola, Android, Chrome 159): aparat otwiera się z aplikacji. Zdjęcie przychodzi w pełnym rozmiarze i z datą w pliku trzema drogami. Galeria podmienia nazwę na numer. Oryginały (3,4–5 MB) dotarły na Dysk wprost w 6–8 sekund, a zgoda na własne pliki wystarcza. Mniejsza wersja ma 230–600 KB i powstaje w mniej niż sekundę.
119. **Dwa przyciski:** „Zrób zdjęcie” i „Wybierz z galerii”. Droga przez pliki odpadła, bo dawała to samo zdjęcie co galeria. Droga oryginału przez skrypt (ustalenie 117) też odpadła, bo wysyłka wprost działa.
120. **Mniejsza wersja zostaje przy 2000 pikselach.** Karol nie ocenił jeszcze jej wyraźności. Rozmiar to jedna liczba: `ZDJECIA.bok` w `config.js`. Zmiana działa na nowe zdjęcia.
121. **Mniejsza wersja też leży na Dysku**, w podfolderze „Mniejsze (dla aplikacji)”, bo inaczej drugi telefon by jej nie zobaczył. Oryginał pamięta numer swojej mniejszej wersji, więc w arkuszu jest tylko jeden link. Telefon pobiera brakujące sam, po wymianie wpisów.
122. **Kolumna „Zdjęcie”** jest na końcu Rejestru, za ukrytym ID, żeby wiersze w Koszu nadal pasowały. Kilka linków w komórce rozdziela spacja. Bez tej kolumny reszta aplikacji działa, a zdjęcia czekają w telefonie.
123. **Dzień z kilku zdjęć:** liczy się pierwsze, które ma datę. Gdy nie ma jej żadne, pole dnia jest puste. Pod zdjęciami jest zdanie, skąd wziął się dzień.
124. **„Inne” ze zdjęciem** nie wymaga opisu i zapisuje się jako „Inne” (z ustalenia 92).
125. **Zdjęcia mają w telefonie osobną bazę** `filip-zdjecia`. Oryginał znika z niej dopiero wtedy, gdy na Dysku są oba pliki w całości, a w arkuszu link.
126. **Wysyłka trwa tylko przy otwartej aplikacji**, zaraz po wymianie wpisów. Przerwana zaczyna się od nowa przy następnym otwarciu, w tych samych plikach. Nieudaną telefon ponawia po 1, 2, 4… minutach, najwyżej co godzinę.
127. **„Cofnij” po dodaniu zdjęcia do starszego wpisu** zdejmuje link także wtedy, gdy zdjęcie zdążyło już dotrzeć. Plik zostaje na Dysku, tak jak w ustaleniu 112.
128. **Wpis usunięty przed wysłaniem zdjęcia:** zdjęcie nie idzie na Dysk i czeka w telefonie 30 dni na przywrócenie wpisu. Potem znika.
129. **Plik, którego Chrome nie umie pokazać** (na przykład HEIC), nie da się dodać. Aplikacja prosi o zdjęcie w formacie JPG.
130. Usuwania pojedynczego zdjęcia z zapisanego wpisu w aplikacji nie ma, bo nie było o nim mowy. Można skasować link w arkuszu.

### Po sprawdzeniu etapu 6 na telefonie (30.12.2026)

131. **Samo dotknięcie „Inny dzień” nie jest ręcznym wyborem dnia.** Kalendarz podpowiada wtedy dzisiejszą datę i w 0.8.0 zostawała ona zamiast dnia ze zdjęcia wybranego później. Ręczny wybór to „Dziś”, „Wczoraj” albo dzień zmieniony w kalendarzu (uściśla ustalenie 94).
132. **Dziennik → Wszystko → „Kał”** pokazuje badania kału i objawy o kale (zgłoszenie Karola). Poznaje je po słowie „kał” w polu „Co”, także po „Zmienny kolor kału”. W arkuszu mają nadal kategorię „Objaw”, więc są też pod „Objaw”.

### Nowy wygląd (wybór Karola z 30.12.2026)

133. **Wygląd „1. Morska”** z grafikami Filipa (makieta w `prywatne/propozycje/wyglad-nowe-grafiki.html`). Zastępuje szarą sylwetkę i smycz przechodzącą w ramkę karty z ustaleń 27 i 29. Ramka najbliższego terminu zostaje, a smycz jest już na grafice.
134. **Kolory** pochodzą z grafik: tło i przyciski z tła logo, spokojne przyciski z jasnej sierści, zieleń z szelek. Kolory „po terminie” i „wkrótce” się nie zmieniają, bo mają znaczenie, a nie zdobią. Kontrast tekstu do tła to co najmniej 5.
135. **Każdy ekran ma własną pozę psa:** Dziś – idzie na smyczy, Dziennik – siedzi, Karta – siedzi i się cieszy, Ankieta LOAD – biegnie, Ustawienia i Apteczka – leży. Poza jest ta sama we wszystkich częściach ekranu. Okna zapisu są bez psa, żeby nic nie zasłaniał.
136. **Pusty ekran** ma jednego psa, leżącego na środku. Nagłówek jest wtedy bez psa i zostaje niski.
137. **Ikona aplikacji** to portret Filipa na morskim tle, ten sam obrazek pokazuje alert. „Karta” w dolnym menu ma głowę psa z opadającymi uszami, narysowaną cienką linią jak inne ikony (ustalenie 28).
138. Pięć grafik waży razem ok. 240 kB. Telefon zapisuje je razem z aplikacją, więc są też bez internetu.
139. **Nowy obraz ikony musi mieć nową nazwę pliku.** Od Chrome 144 telefon uznaje ikonę za niezmienioną, dopóki jej adres w `manifest.webmanifest` jest ten sam. W 0.9.0 nazwy zostały stare, więc na pulpicie i na ekranie startowym było nadal poprzednie logo (zgłoszenie Karola). Ekran startowy rysuje Android z ikony, nazwy i koloru tła, a nie aplikacja. **Sama nowa nazwa może nie wystarczyć:** według kodu Chrome dla Androida (wersje 154–160, sprawdzone 30.12.2026) ikona różniąca się od zainstalowanej o 11% lub więcej jest pomijana bez żadnego pytania, a mniejsza zmiana wchodzi sama. Pewnym sposobem jest odinstalowanie aplikacji i zainstalowanie jej od nowa, co na telefonie Karola zadziałało (potwierdzone 30.12.2026).

### Treść wrażliwa i poprawianie objawu (prośba Karola z 30.12.2026)

140. **Zdjęcie oznaczone jako „Treść wrażliwa” jest w Dzienniku mocno rozmazane.** Wyraźne jest po dotknięciu i we wpisie. Oznaczyć można przy dodawaniu i później, także zdjęcia wgrane przed tą zmianą.
141. **Jeden przełącznik na wszystkie zdjęcia wpisu** (wybór Claude'a). Widać go dopiero wtedy, gdy jest jakieś zdjęcie, a na początku jest wyłączony.
142. **Oznaczenie to dopisek `#wrazliwe` na końcu linku** w kolumnie „Zdjęcie”. Dzięki temu widzą je oba telefony, a skrypt w arkuszu zostaje bez zmian. Dysk ten dopisek pomija.
143. **Link dopisuje skrypt, a znak telefon, który dodał zdjęcie,** przy następnej wymianie, zwykle po kilku sekundach. Gdy w tym czasie ktoś zamknie aplikację, na drugim telefonie zdjęcie pozostanie wyraźne do jej otwarcia. Nie dotyczy to wpisu, w którym jest już oznaczone zdjęcie.
144. **W zapisanym objawie są te same opcje co przy dodawaniu:** objaw, szczegóły i ostrzeżenie. Wcześniej było tylko pole tekstowe „Co”. Szczegół dopisany w arkuszu własnymi słowami jest na liście jako zaznaczony.
145. **Objaw zapisany samymi słowami**, na przykład „Zmienny kolor kału”, otwiera się jako „Inne” z opisem. Po wybraniu z listy „Kał” pojawiają się szczegóły, a opis zostaje nimi zastąpiony.

### Alerty, które same się wyłączały (zgłoszenie Karola z 30.12.2026)

146. **Zgoda na powiadomienia jest wspólna dla całego adresu `kgorski89-ai.github.io`**, a są pod nim też inne aplikacje Karola. Według kodu Chromium (sprawdzone 30.12.2026) przy każdym otwarciu zainstalowanej aplikacji Chrome przyjmuje jej zgodę dla całego adresu. Gdy otwarta aplikacja zgody nie ma, Chrome kasuje adres alertów Filipa, a następna wysyłka kończy się kodem 410. Taki kod był w raporcie Karola, a próba na telefonie to potwierdziła: po otwarciu Zakupów alerty zniknęły, a po włączeniu powiadomień Zakupów już nie znikały. Pomaga więc włączenie powiadomień tamtych aplikacji w ustawieniach telefonu, choć same nic nie wysyłają.
147. **Telefon sam odnawia adres** po odczycie arkusza, czyli przy każdym otwarciu aplikacji, i mówi o tym w dymku. Robi to tylko wtedy, gdy alerty były włączone na tym telefonie. Chrome oddaje Filipowi zgodę dopiero przy pełnym uruchomieniu, a nie po powrocie z tła. Dlatego Filip prosi o nią wtedy sam, a po odmowie nie pyta drugi raz. Na telefonie Karola działa (potwierdzone 30.12.2026). Alertów wyłączonych ręcznie i włączonych na innym telefonie nie rusza. Dopóki nikt nie otworzy Filipa, alerty nie przychodzą, bo zamknięta aplikacja o stracie nie wie.
148. **Bezpiecznik** (prośba Karola z 30.12.2026): skrypt co pół godziny sprawdza po cichu, czy telefon może dostać alert. Wysyła zapytanie podpisane innym kluczem, które Google zawsze odrzuca, więc na telefonie nic się nie pokazuje. Sprawdzone w prawdziwej usłudze 30.12.2026: działający adres daje 403, a skasowany po kilkunastu sekundach 410. Inne kody i brak odpowiedzi skrypt pomija, żeby awaria Google nie wysyłała fałszywych maili.
149. **Mail o wyłączonych alertach** szedł do właściciela arkusza, także wtedy, gdy chodziło o drugą osobę. Zmienia to ustalenie 156. Jest jeden na każdą utratę adresu, a nie co pół godziny (wybór Claude'a). Gdy przez to nie dotarł alert, mail podaje jego porę. Nie ma go po ręcznym wyłączeniu alertów ani wtedy, gdy telefon zdążył odnowić adres.

### Zaległe alerty (prośba Karola z 30.12.2026)

150. **Alert, który nie doszedł, przychodzi po przywróceniu alertów, najpóźniej tego samego dnia.** O północy zaległe przepadają. Wyjątek to późny wieczór: alert wysłany po 23.00 Google trzyma przez godzinę, a skrypt ponawia go przez 30 minut, więc może przyjść tuż po północy.
151. **Obejmuje cztery przyczyny:** telefon bez internetu (Google trzyma alert do północy), utratę adresu, nieudaną wysyłkę i przerwę w pracy zegara Google. Po utracie adresu wracają też alerty, które Google przyjął, a telefon ich nie odebrał.
152. **Zaległych nie ma ten, kto wyłączył alerty sam albo włącza je pierwszy raz** (wybór Claude'a). Inaczej po włączeniu wieczorem przyszłyby pory z całego dnia. Z tego samego powodu pora dopisana po południu na 7.00 nie przychodzi od razu.
153. **Liczy się stan z chwili wysłania** (wybór Claude'a). Pora usunięta albo przesunięta nie przychodzi jako zaległa. Zaległą porę osoby, która zaznaczyła nieobecność, dostaje druga osoba, jeśli nikt jej jeszcze nie dostał.
154. **Wszystkie zaległe są w jednym powiadomieniu.** W tytule jest ostatnia pora, a pod nim „Wcześniej: …”, bo Android ucina długi tytuł. Po powrocie internetu Google oddaje czekające alerty naraz, więc telefon scala je w jeden i daje znać raz.
155. **Wersja skryptu po 0.9 to 1.0, a nie 0.10.** Telefon porównuje ją jak liczbę, więc 0.10 uznałby za starszą od 0.2. Znalazły to testy.

### Kto dostaje maila o wyłączonych alertach (prośba Karola z 30.12.2026)

156. **Mail idzie do osoby, której telefon nie dostaje alertów.** Adres zapamiętuje „Połącz telefon” w arkuszu i jest on tylko we właściwościach skryptu, a telefony go nie dostają. Gdy adresu nie ma, bo pole było puste albo telefon połączono przed skryptem 1.1, mail idzie do właściciela arkusza. Puste pole przy ponownym łączeniu nie zmienia zapisanego adresu, a „Odłącz osobę” go kasuje (wybór Claude'a). Karol nie dostaje kopii, ale w Karta → Alerty widzi, że druga osoba nie ma włączonych alertów.

### Apteczka (prośba Karola z 1.01.2027)

157. **Apteczka jest czwartą pozycją dolnego menu**, między Dziennikiem a Kartą. Karol poprosił o osobną zakładkę, więc nie trafiła do Karty jak plan i alerty.
158. **Od razu widać trzy listy:** „Teraz przyjmuje”, „Poza tym w domu” i „Nie podawać” z powodem. Reszta jest pod „Pokaż wszystko”, w grupach: doraźnie, sezonowo albo seriami, dawniej, polecone albo kupione i nieużyte, do potwierdzenia. Każdy lek jest na jednej liście. „Szukaj” przegląda wszystkie.
159. **O tym, czy lek jest teraz podawany, decyduje Plan dnia.** Lek z dzisiejszego planu jest „teraz”, a „aktualne” w arkuszu przestaje się liczyć, gdy w planie lek się skończył. Lek, który nie jest w planie, na przykład na kleszcze, ma status z arkusza. Dzięki temu po zmianie planu nie trzeba poprawiać apteczki (wybór Claude'a).
160. **„Nie podawać” zawsze wygrywa**, także gdy lek jest w planie. Aplikacja mówi wtedy, że nadal tam jest, i prowadzi do planu. Sama niczego w planie nie zmienia.
161. **„W domu” i „Nie podawać” to jedno dotknięcie z „Cofnij”.** „W domu” jest na liście i na karcie leku, a „Nie podawać” tylko na karcie, żeby nie oznaczyć leku przypadkiem przy przewijaniu. Po „Nie podawać” można od razu dopisać powód. Odwołanie zakazu daje status „do potwierdzenia”, bo poprzedni jest już nadpisany (wybór Claude'a).
162. **Liczba sztuk jest tekstem**, bo bywa „pół butelki”. Odznaczenie „W domu” kasuje też liczbę sztuk i ważność, bo dotyczyły zużytego opakowania.
163. **Ważność:** po terminie na czerwono, a od 30 dni przed końcem na żółto. Data wpisana w arkuszu słowami, na przykład „koniec 2027”, jest pokazana bez oceny i zostaje przy poprawianiu.
164. **Dane są w zakładce „Leki i suplementy”**, która istniała przed aplikacją. „Przygotuj arkusz” dokłada na jej końcu kolumny: ID (ukryta), Rodzaj, Ostrzeżenia, W domu, Ważne do, Ile sztuk, Skąd wpis. Lek dopisany w arkuszu sam pojawia się w telefonie. Status wpisany ręcznie telefon poznaje po początku słowa, a nieznany pokazuje w „Do potwierdzenia” i go nie zmienia.
165. **Karta leku zbiera też historię:** okresy z Planu dnia i podania z Rejestru, bez objawów. Lek poznaje po nazwie bez dawki i dopisków. Gdy pasuje kilka podobnych nazw, nie wybiera żadnej, bo lepiej nie pokazać podania niż przypisać je innemu lekowi.
166. **Lek z planu, którego nie ma w apteczce,** też jest w „Teraz przyjmuje”, z przyciskiem „Dodaj”.
167. **Lista leków Filipa nie jest w repozytorium.** Jest zebrana 1.01.2027 z kart wizyt, maili, zamówień i arkusza i leży w `prywatne/leki-do-wklejenia.txt`. W testach nazwy są zmyślone.
168. Apteczka porządkuje zapisane informacje i nie podpowiada leczenia. Zakładka bez kolumny ID nie zatrzymuje reszty danych, tylko Apteczka mówi wtedy, co zrobić.

## Scenariusze testowe

1. Dotykam „Kleszcze”. Zapisuje się dzisiejsza data i ostatni preparat, a pozycja znika z „po terminie”.
2. Druga osoba dotyka „Kleszcze” 3 dni później. Aplikacja pyta, zanim zapisze.
3. Tabletkę podano wczoraj. Dotykam „Kleszcze”, potem „Zmień” i „Wczoraj”.
4. Cartrophen: czwarta dawka kończy serię. Wpis po 5 miesiącach ma numer następnej serii i dawkę 1.
5. Groomer z kąpielą i pazurami: w Rejestrze są dwa wiersze i oba terminy się przeliczają.
6. Nietypowy: pies liże się bardziej niż zwykle. Zapisuję objaw, a tydzień później „Gruczoły”. W historii widać oba wpisy.
7. Szczepienie bez dnia nie daje się zapisać.
8. Zmiana karmy 1 marca: plan na 28 lutego pokazuje starą, na 1 marca nową.
9. Bez internetu dodaję trzy wpisy i zamykam aplikację. Po powrocie sieci są w arkuszu, każdy raz.
10. Wiersz dopisany w arkuszu, także przez Claude'a, pojawia się w telefonie i dostaje ID.
11. Tę samą komórkę zmieniono w telefonie i w arkuszu. Aplikacja pokazuje obie wartości.
12. Pomyłka: „Cofnij” usuwa wpis, a termin wraca do poprzedniego.
13. Lek sezonowy: „Zaczynam” 5 czerwca, „Kończę” 12 października. Plan na 1 sierpnia go pokazuje, na 1 listopada nie. Rok później powstaje drugi wiersz.
14. Badanie kału 4 grudnia: odrobaczanie wypada 4 marca, a badanie 4 czerwca. Po tabletce podanej 20 marca badanie przesuwa się na 20 czerwca.
15. Przychodzi wynik krwi i jest dopisany w arkuszu. W telefonie sam staje się ostatnim badaniem, a wyniki poza normą są na górze. Dotykam leukocytów i widzę wykres z normą oraz wszystkie wcześniejsze wartości.
16. Nietypowy: wybieram starsze badanie z innego laboratorium. Widzę wartości bez oceny i zdanie, dlaczego.
17. LOAD: odpowiadam na 13 pytań i zapisuję. Widzę sumę, stopień i nowy punkt na wykresie, a termin przesuwa się o 6 miesięcy. „Cofnij” przywraca poprzedni termin.
18. Pomyłka: próbuję zapisać ankietę z 12 odpowiedziami. Aplikacja pokazuje, której brakuje.
19. Alert o 16.00 przychodzi tylko do przypisanej osoby, przy zamkniętej aplikacji.
20. Druga osoba zaznacza chorobę do piątku. Do piątku włącznie wszystkie alerty dostaje Karol, a od soboty każdy znowu swoje.
21. Nietypowy: obie osoby zaznaczyły nieobecność. Alerty idą do przypisanych, a aplikacja o tym informuje.
22. Wczoraj zrobiłem zdjęcie kału, dziś wybieram je z galerii: Objaw → Kał → zdjęcie. Dzień sam ustawia się na wczoraj, a ja zapisuję bez szczegółów i notatki. W Dzienniku widać miniaturę, a link otwiera oryginał na Dysku.
23. Bez internetu robię zdjęcie i zamykam aplikację. Po powrocie sieci w Rejestrze jest jeden wpis, a na Dysku jeden plik w pełnym rozmiarze.
24. Nietypowy: zdjęcie nie ma daty ani w pliku, ani w nazwie. Aplikacja prosi o wybranie dnia, zanim zapisze.
25. Dodaję zdjęcie wymiotów i zaznaczam „Treść wrażliwa”. W Dzienniku jest rozmazane, a po dotknięciu wyraźne. To samo robię ze zdjęciem wgranym wcześniej.
26. Zapisałem samo zdjęcie kału. Następnego dnia wchodzę do wpisu i zaznaczam „inny kolor”.
27. Otwieram inną swoją aplikację bez zgody na powiadomienia i odkładam telefon. W ciągu ok. pół godziny przychodzi jeden mail, że alerty są wyłączone. Dotykam „Włącz alerty” i następny alert przychodzi.
28. Telefon jest w trybie samolotowym od 11.00 do 15.00, a pora była o 12.00. Po włączeniu internetu alert przychodzi.
29. Alerty wyłączyły się przed porą o 12.00, a Filipa otwieram o 15.00. W ciągu ok. 5 minut przychodzi zaległy alert. Następnego dnia rano już by nie przyszedł.
30. Alerty wyłączyły się na telefonie drugiej osoby. Mail przychodzi do niej, a nie do Karola.
31. Otwieram Apteczkę. Bez przewijania przez całą historię widzę, co Filip dostaje, co jest w domu i czego nie podawać. Po „Pokaż wszystko” są też leki dawne i polecone.
32. Kupiłem lek. Dotykam „W domu”, potem „Ile i ważność” i wpisuję 12 sztuk oraz datę. Gdy się skończy, dotykam „W domu” jeszcze raz i znika też liczba sztuk z ważnością.
33. Lekarz pyta, kiedy Filip dostawał ten lek i jak go znosił. Dotykam leku i widzę dawki, uwagi i podania z Rejestru.
34. Po leku pies jest agresywny. Otwieram kartę leku, dotykam „Nie podawać” i dopisuję powód. Lek przechodzi na czerwoną listę.
35. Nowy lek dodaję w telefonie, a drugi dopisuję w arkuszu. Oba są w Apteczce na obu telefonach.

## Etapy

1. **Szybkie wpisy.** Dziś, Dodaj, dziennik objawów, karta i kontakty, synchronizacja, dwie osoby, praca bez internetu, kopia danych.
2. **Żywienie, suplementy i leki sezonowe** z historią, przegląd Rejestru z poprawianiem wpisów.
3. **Wyniki badań:** krew, mocz, kał i waga z przebiegiem w czasie.
4. **Ankieta LOAD** wypełniana w aplikacji.
5. **Alerty o karmieniu i spacerach.** Najpierw próba na telefonie.
6. **Zdjęcia przy objawach.** Ostatni etap. Najpierw próba na telefonie Karola (ustalenia 114 i 118).

Po etapach doszła **Apteczka** (ustalenia 157–168).

Pytania do etapów 4 i 5 są zadane, a odpowiedzi zapisane w ustaleniach 57–76 i zaakceptowane przez Karola 30.12.2026. Etap 4 i próba z etapu 5 są potwierdzone na telefonie. Reszta etapu 5 czeka na drugi telefon (ustalenie 113).

Propozycje ekranu głównego do etapu 1 są już pokazane, wybór opisuje ustalenie 29.
