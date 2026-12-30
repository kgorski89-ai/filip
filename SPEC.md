# Aplikacja „Filip” – specyfikacja

Stan: zaakceptowana przez Karola 30.12.2026. Etap 1 działa na telefonie (potwierdzone 30.12.2026). Etap 2 (0.2.0) działa na telefonie (potwierdzone 30.12.2026). Etap 3 (0.3.0) opublikowany 30.12.2026, czeka na nowy skrypt i sprawdzenie na telefonie. Zasady budowy: `../ZASADY_APLIKACJI.md`.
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
9. **Ankieta LOAD** wypełniana w aplikacji (etap 4, szczegóły do omówienia).
10. **Alerty o karmieniu i spacerach** (etap 5, szczegóły do omówienia).

## Nie robimy

- Dodawania wyników i skanów z telefonu. Dokumenty trafiają do bazy z maila albo ze skanera, przez komputer.
- Umawiania wizyt. Przychodnia pierwszego kontaktu przyjmuje bez zapisów.
- Paszportu i podróży zagranicznych.
- Powiadomień z aplikacji o terminach. Przypomina Kalendarz Google. Alerty o karmieniu i spacerach to osobna sprawa (etap 5).
- AI w aplikacji.

## Może kiedyś (wymaga zgody Karola)

- Koszty, w tym z maili z zamówieniami. Sprawdzone 30.12.2026: maile z ZooArtu zawierają produkt, liczbę sztuk i cenę w stałym układzie, więc skrypt odczyta je bez AI.
- Link w przypomnieniu z kalendarza, który otwiera od razu właściwy kafelek.
- Skróty po przytrzymaniu ikony aplikacji.
- Przy objawie „liże się”: data ostatniego czyszczenia gruczołów.
- Zdjęcie przy objawie.
- Przy wyniku krwi: jakie leki pies dostawał w dniu badania.
- Karta dla lekarza (PDF) i instrukcja dla opiekuna.
- Ubezpieczenie, dane na wypadek zaginięcia, zapas leków doraźnych, temperatura i tętno w spoczynku.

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

26. Podstawą jest „Zakupy cykliczne” (`../Moje zapasy/docs/css/app.css`): te same karty, dolne menu i kolory stanów. Aplikacja jest zawsze jasna, także gdy telefon ma tryb ciemny (wybór Karola z 30.12.2026). Zmienne kolorów przechodzą do `motyw.css`.
27. Całość jest bardziej zwierzaczkowa, ale nadal minimalistyczna. Psie akcenty tylko w kilku miejscach: ikona aplikacji, łapka przy zapisanym wpisie, pies na smyczy w nagłówku ekranu głównego, sylwetka psa na karcie i na pustych ekranach.
28. Ikony są rysowane cienką linią, w jednym stylu, bez emoji i bez animowanych ozdób. Psie akcenty nie zabierają miejsca przyciskom ani danym.
29. **Ekran główny: układ „B ze smyczą”, kolor morski** (wybór Karola z 30.12.2026, makieta w `prywatne/propozycje/ekran-glowny-2.html`). Od góry: nagłówek z małym psem, karta z najbliższym terminem w ramce ze smyczy, 9 kafelków, pozostałe terminy, zwinięta lista „W porządku”. „Dziś” i „Dodaj” to jeden ekran, więc w dolnym menu są: Dziś, Dziennik, Karta. Ustawienia są w nagłówku.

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

## Etapy

1. **Szybkie wpisy.** Dziś, Dodaj, dziennik objawów, karta i kontakty, synchronizacja, dwie osoby, praca bez internetu, kopia danych.
2. **Żywienie, suplementy i leki sezonowe** z historią, przegląd Rejestru z poprawianiem wpisów.
3. **Wyniki badań:** krew, mocz, kał i waga z przebiegiem w czasie.
4. **Ankieta LOAD** wypełniana w aplikacji. **Najpierw zapytaj.**
5. **Alerty o karmieniu i spacerach.** **Najpierw zapytaj.**

Etapy 4 i 5 Karol dopisał 30.12.2026 tylko ogólnie. Także wtedy, gdy zleci od razu budowę, najpierw zadaj mu pytania, zapisz odpowiedzi w ustaleniach i poczekaj na zgodę. Kod powstaje dopiero potem.

### O co zapytać przed etapem 4 (LOAD)

- Kto wypełnia ankietę, jak często i czy obie osoby osobno?
- Co ma być widać po wypełnieniu: sama suma, porównanie z poprzednią, przebieg w czasie?
- Czy zapisywać każdą odpowiedź, czy tylko sumę? Dziś suma jest w Rejestrze i w zakładce Stawy, a do Stawów aplikacja nie pisze.
- Czy wynik ma być gotowy do pokazania lekarzowi?
- Do sprawdzenia przez Claude'a: treść i punktacja z druku, który ma Karol, oraz czy wolno umieścić pytania w publicznym repozytorium.

### O co zapytać przed etapem 5 (karmienie i spacery)

- O czym alert ma przypominać: że już pora, czy że ktoś jeszcze nie nakarmił albo nie wyszedł?
- Kto ma go dostawać, o jakich godzinach i czy w weekendy tak samo?
- Czy odznaczać karmienie i spacer, żeby druga osoba widziała, że to zrobione? Czy zapisywać długość spaceru?
- Czy godziny karmienia brać z Planu dnia? Spacery nie mają tam godzin.
- Czy wystarczą powtarzane wydarzenia w Kalendarzu Google, czy alert ma przychodzić z aplikacji?
- Do sprawdzenia przez Claude'a: czy zamknięta aplikacja może przypomnieć o czasie bez płatnej usługi. Najpierw mała próba na telefonie Karola.

Propozycje ekranu głównego do etapu 1 są już pokazane, wybór opisuje ustalenie 29.
