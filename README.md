# Filip

Prywatna aplikacja na telefon: jednym dotknięciem zapisuje, co zrobiono dla psa, i pokazuje, kiedy wypada następny termin. Dane są wspólne z Arkuszem Google.

Wersja 0.11.0 (wszystkie etapy i Apteczka). Ustalenia i zakres są w pliku `SPEC.md`.

- Aplikacja: <https://kgorski89-ai.github.io/filip/> (zadziała po kroku 1)
- Koszt: 0 zł

## Uruchomienie

Zrobisz to raz, na komputerze. Potrwa około 15 minut.

### Krok 1. Aplikacja na GitHubie

1. Zaloguj się na <https://github.com> i otwórz <https://github.com/new>.
2. W polu **Repository name** wpisz `filip`.
3. Zostaw **Public**, bo darmowe konto inaczej nie pokaże strony. Dane z arkusza i klucze do repozytorium nie trafiają.
4. Niczego więcej nie zaznaczaj i kliknij **Create repository**.
5. Napisz Claude'owi, że repozytorium jest gotowe. Claude wyśle do niego pliki.
6. W repozytorium wejdź w **Settings → Pages**. W części **Branch** wybierz `main`, obok folder `/docs`, i kliknij **Save**.
7. Po około 2 minutach otwórz adres aplikacji. Powinien pojawić się ekran z kafelkami.

### Krok 2. Skrypt w arkuszu

1. Otwórz arkusz Filipa i wybierz **Rozszerzenia → Apps Script**. Otworzy się edytor.
2. **Najpierw nazwa.** Kliknij „Projekt bez nazwy” u góry, wpisz `Filip` i zatwierdź. Google zapamiętuje pierwszą nazwę, dlatego zrób to przed udzieleniem zgody.
3. Usuń wszystko, co jest w edytorze.
4. Otwórz w Notatniku plik `google/Kod.gs`. Naciśnij Ctrl+A, potem Ctrl+C.
5. Wróć do edytora, naciśnij Ctrl+V, a potem Ctrl+S. Wklej też listę uprawnień: kroki 1–4 z części „Lista uprawnień” na końcu tej instrukcji.
6. Wróć do karty z arkuszem i odśwież ją (F5). Po kilku sekundach w menu u góry pojawi się **Filip**.
7. Wybierz **Filip → 1. Przygotuj arkusz**. Google poprosi o zgodę:
   - wybierz swoje konto,
   - przy ostrzeżeniu, że aplikacja jest niezweryfikowana, kliknij **Zaawansowane**, a potem **Otwórz: Filip**. To Twój własny skrypt, działa tylko na Twoim koncie,
   - zaznacz wszystkie uprawnienia: arkusze (zapis wpisów), wysyłanie e-maili (link do telefonu), adres e-mail (dokąd go wysłać), łączenie się z usługą zewnętrzną i działanie pod Twoją nieobecność (alerty) oraz pliki na Dysku używane z tą aplikacją (zdjęcia).
8. Jeśli po zgodzie nic się nie stało, wybierz **1. Przygotuj arkusz** jeszcze raz. Zobaczysz komunikat „Gotowe”.

Co się zmieni w arkuszu: na Dysku powstanie jego kopia, dojdą zakładki **Kosz**, **Plan dzienny**, **Ankieta LOAD** i **Alerty**, ukryta kolumna **ID** w Rejestrze, Wadze i zakładce **Leki i suplementy**, kolumna **Zdjęcie** w Rejestrze, kolumny Apteczki w **Lekach i suplementach** oraz pozycje **Groomer** i **Gruczoły** w Terminach i Instrukcji.

### Krok 3. Połączenie z telefonem

1. W edytorze Apps Script kliknij **Wdróż → Nowe wdrożenie**.
2. Kliknij koło zębate i wybierz **Aplikacja internetowa**.
3. Ustaw **Wykonaj jako: Ja** oraz **Kto ma dostęp: Każdy**. To bezpieczne: „Każdy” może tylko zapukać do skryptu, a bez tajnego klucza skrypt niczego nie pokaże ani nie zapisze.
4. Kliknij **Wdróż**. Potem otwórz adres, który kończy się na `/exec`. Zobaczysz zdanie „Adres jest zapisany”.
5. W arkuszu wybierz **Filip → 2. Połącz telefon**. Wpisz swoje imię, a pole z adresem e-mail zostaw puste.
6. Otwórz maila „Filip: połącz telefon” **na telefonie** i dotknij **Połącz telefon**, a w aplikacji **Połącz**.

### Krok 4. Ikona na ekranie telefonu

W Chrome na telefonie otwórz aplikację, potem **⋮ → Dodaj do ekranu głównego → Zainstaluj**.

### Druga osoba

W arkuszu wybierz **Filip → 2. Połącz telefon**, wpisz imię tej osoby i jej adres e-mail. Dostanie własny link i własny klucz, a przy wpisach będzie jej imię. Na ten sam adres przyjdzie mail, gdyby jej alerty się wyłączyły. Nie przesyłaj jej swojego maila, bo wpisy byłyby podpisane Twoim imieniem.

Na iPhonie najpierw otwórz aplikację w Safari i wybierz **Udostępnij → Do ekranu początkowego**. Potem skopiuj link z maila i wklej go w aplikacji w **Ustawienia → Link z maila**.

Dostęp odbierasz w arkuszu: **Filip → Odłącz osobę**.

## Jak używać

- **Kafelek** zapisuje dzisiejszą datę. Kleszcze i odrobaczanie biorą ten sam preparat co ostatnio, Cartrophen kolejny numer dawki.
- **Cofnij** i **Zmień** są na dole przez 10 sekund po zapisie. „Zmień” pozwala wybrać wczoraj, inny dzień albo inny preparat.
- **Gdy wpis jest za wcześnie**, aplikacja pyta, zanim zapisze. To ochrona przed podwójną dawką.
- **Szczepienie** zawsze wymaga dokładnego dnia.
- **Dziennik → Objawy** pokazuje zapisane objawy, **Wyniki** badania krwi, moczu i kału oraz wagę, a **Wszystko** cały Rejestr. We „Wszystko” możesz szukać słowa albo wybrać kategorię. Dotknij wpisu, żeby go poprawić albo usunąć. Przy objawie są tam te same szczegóły co przy dodawaniu, a objaw możesz też zmienić na inny.
- **Karta → Plan dnia** pokazuje, co Filip dostaje i o której. Wybierz inny dzień, żeby zobaczyć, co dostawał wtedy.
- **Bez internetu** wszystko działa. Wpisy czekają w telefonie i wysyłają się same, gdy wróci zasięg.

Usunięte wpisy trafiają w arkuszu do zakładki **Kosz**.

### Wyniki badań

- **Dziennik → Wyniki** pokazuje ostatnie badanie. Starsze wybierzesz w polu „Badanie”, a **Dokument** otwiera skan z Dysku (potrzebny internet).
- **Krew:** na górze są wyniki poza normą, niżej grupy takie jak w arkuszu. Dotknij grupy, żeby ją rozwinąć.
- **Dotknij parametru**, żeby zobaczyć wykres i wszystkie wcześniejsze wartości. Zielone pole to norma, czerwony punkt to wynik poza normą.
- **Ocena „poniżej” i „powyżej normy”** porównuje liczbę z normą z arkusza. Nie zastępuje lekarza. Badanie krwi z innego laboratorium nie jest oceniane, bo ma inne normy. Mocz nie ma w arkuszu norm, więc aplikacja go nie ocenia.
- **Waga:** wykres i pomiary. Dotknij pomiaru, żeby go poprawić.
- **Nowe wyniki** dopisujesz jak dotąd w arkuszu, najprościej przez Claude'a. W telefonie pojawią się same.

### Ankieta LOAD

- **Dziennik → Wyniki → LOAD → Wypełnij ankietę.** Gdy zbliża się termin, przycisk **Wypełnij** jest też na ekranie Dziś. Ankietę możesz wypełnić w dowolnym dniu, a termin liczy się od ostatniej.
- **Zapisać można po odpowiedzi na wszystkie 13 pytań.** Gdy którejś brakuje, aplikacja ją pokaże.
- **Pomyłka w odpowiedzi:** zaraz po zapisie dotknij **Cofnij** i wejdź do ankiety jeszcze raz. Odpowiedzi tam czekają. Później najprościej usunąć wpis i wypełnić ankietę od nowa.
- **Po zapisaniu** widać sumę, stopień i wykres razem z wynikami z 2024 roku. Im więcej punktów, tym gorsza sprawność.
- **Zestawienie dla lekarza** przygotowuje stronę PDF. **Wyślij PDF** otwiera listę aplikacji, na przykład Gmail albo WhatsApp.

### Alerty o karmieniu i spacerach

Alert przychodzi codziennie o ustawionej godzinie, także gdy aplikacja jest zamknięta. Może się spóźnić o kilka minut.

- **Karta → Alerty** pokazuje listę godzin i osób. Dotknij pory, żeby zmienić godzinę, czynność albo osobę. **Dodaj porę** dopisuje nową. Zmiana działa od razu na wszystkie dni.
- **Nie ma mnie** zaznaczasz przed wyjazdem albo w chorobie. Wszystkie alerty dostaje wtedy druga osoba. Możesz podać ostatni dzień, a następnego alerty wrócą same. Bez daty wrócą, gdy dotkniesz **Jestem**.
- **Gdy nieobecność zaznaczą wszyscy**, alerty przychodzą jak zwykle, a aplikacja o tym mówi.
- **Ustawienia → Włącz alerty** włącza je na tym telefonie. Każda osoba ma alerty na jednym telefonie, tym ostatnio włączonym.
- **Wyślij próbny alert** sprawdza, czy ten telefon je dostaje. Powinien przyjść w ciągu minuty.
- **Włącz też powiadomienia innych swoich aplikacji spod tego samego adresu** (Zakupy, Moje seriale, skaner książek): ustawienia telefonu → Aplikacje → nazwa aplikacji → Powiadomienia. One same nic nie wysyłają, ale bez tej zgody ich otwarcie wyłącza alerty Filipa. Gdy tak się stanie, Filip spróbuje włączyć je sam przy następnym otwarciu i powie o tym na dole ekranu.
- **Mail „Filip: alerty są wyłączone”** przychodzi, gdy telefon przestał przyjmować alerty. Skrypt sprawdza to co pół godziny, także przy zamkniętej aplikacji. Otwórz wtedy Filipa → Ustawienia i dotknij **Włącz alerty**. Za każdym razem przychodzi jeden mail. Dostaje go osoba, której telefon nie przyjmuje alertów, na adres podany przy **Połącz telefon**. Gdy adresu nie podano, mail przychodzi do Ciebie.
- **Zaległe alerty przychodzą tego samego dnia.** Gdy telefon nie miał internetu albo alerty się wyłączyły, pory z dzisiaj przyjdą razem w jednym powiadomieniu: od razu po powrocie internetu albo do ok. 5 minut po ponownym włączeniu alertów. O północy przepadają. Gdy wyłączysz alerty przyciskiem, zaległych nie będzie.
- **Plan dnia i alerty są niezależne.** Gdy zmienisz godzinę karmienia w Planie dnia, zmień ją też w Alertach.

Gdy alert nie przyszedł, sprawdź po kolei:

1. **Karta → Alerty:** czy ta pora ma osobę i czy pod jej imieniem nie ma napisu „alerty nie są włączone”.
2. **Ustawienia → Ostatnia wysyłka:**
   - **jest właściwa godzina, bez słowa „nieudana”** – skrypt wysłał alert, a zatrzymał go telefon. Sprawdź, czy telefon miał internet i czy powiadomienia aplikacji Filip są włączone,
   - **„nieudana”** – alert nie wyszedł ze skryptu albo usługa Google go nie przyjęła. W nawiasie jest powód. **410** znaczy, że telefon stracił adres powiadomień: otwórz Filipa → Ustawienia i, jeśli jest tam ten przycisk, dotknij **Włącz alerty**,
   - **jest starsza godzina** – skrypt nie zadziałał. Wyślij Claude'owi raport.

### Zdjęcia przy objawach

- **Objaw → Zrób zdjęcie** albo **Wybierz z galerii**. Samo zdjęcie wystarczy, żeby zapisać objaw. Możesz dodać kilka.
- **Dzień wpisu ustawia się ze zdjęcia**, na przykład na wczoraj. Dzień, który wybierzesz ręcznie, zostaje. Gdy zdjęcie nie ma daty, aplikacja poprosi o wybranie dnia.
- **Do starszego objawu** też dodasz zdjęcie: **Dziennik → Objawy**, dotknij wpisu, dodaj zdjęcie i zapisz. Dzień wpisu się nie zmieni.
- **Dotknij miniatury w Dzienniku**, żeby zobaczyć duże zdjęcie. Powiększysz je dwoma palcami, także bez internetu.
- **Treść wrażliwa** rozmazuje zdjęcia w Dzienniku. Przełącznik pojawia się pod zdjęciem, gdy je wybierzesz, i działa na wszystkie zdjęcia tego wpisu. Wyraźne zobaczysz po dotknięciu miniatury albo po wejściu do wpisu.
- **Zdjęcia wgrane wcześniej** też tak oznaczysz: dotknij wpisu w Dzienniku, zaznacz **Treść wrażliwa** i zapisz.
- **Oryginał na Dysku** otwiera zdjęcie w pełnej jakości. Są w nim także dane z aparatu, na przykład miejsce, jeśli aparat je zapisuje. W wersji w aplikacji ich nie ma.
- **Zdjęcie wysyła się, gdy aplikacja jest otwarta.** Do tego czasu przy wpisie jest napis „zdjęcie czeka na wysłanie”, a oryginał jest w telefonie. Nie usuwaj wtedy aplikacji ani danych przeglądarki.
- **Usunięcie wpisu nie usuwa zdjęcia z Dysku.** Zbędne usuń ręcznie w folderze **Filip – zdjęcia**. Samego folderu i podfolderu **Mniejsze (dla aplikacji)** nie usuwaj.

Druga osoba widzi w aplikacji te same zdjęcia. Oryginał otworzy dopiero, gdy na Dysku udostępnisz jej folder **Filip – zdjęcia**.

### Plan dnia

- **Zmiana dawki lub karmy:** dotknij pozycji, wpisz nową ilość albo nazwę, wybierz dzień i zapisz. Poprzednia zostaje w historii. „Tak samo o innych porach” robi tę samą zmianę przy każdej porze.
- **Już nie dostaje** kończy pozycję wybranego dnia. Zostaje w historii.
- **Popraw pomyłkę** zmienia ten sam wiersz i nie zostawia śladu w historii. Tam też jest usuwanie.
- **Lek sezonowy** ma przyciski **Zaczynam** i **Kończę**. Zapisują dzisiejszy dzień, a „Zmień” na dole pozwala wybrać inny.
- **Co 3 miesiące** ekran Dziś pyta, czy plan jest aktualny. „Bez zmian” dopisuje wiersz do Rejestru i odkłada pytanie o 3 miesiące.

### Apteczka

- **Od razu widać** leki i suplementy, które Filip teraz dostaje, pozostałe leki w domu i te, których nie podawać. **Pokaż wszystko** dodaje doraźne, sezonowe, dawne i polecone.
- **W domu** przy leku zaznaczasz jednym dotknięciem. Na dole pojawi się **Ile i ważność**: wpisz liczbę sztuk i datę. Później zmienisz je na karcie leku. Gdy odznaczysz „W domu”, liczba sztuk i ważność znikną.
- **Termin ważności** robi się żółty na 30 dni przed końcem, a po terminie czerwony.
- **Dotknij leku**, żeby zobaczyć jego kartę: dawkowanie, kiedy go dostawał, jak reagował, ostrzeżenia oraz podania z Rejestru i z Planu dnia.
- **Nie podawać** jest na górze karty leku. Jedno dotknięcie przenosi lek na czerwoną listę, a **Dopisz powód** pozwala zapisać, co się działo. Planu dnia to nie zmienia: jeśli lek w nim jest, aplikacja o tym powie.
- **Nowy lek** dodasz przyciskiem **Dodaj lek albo suplement** albo w arkuszu, w pierwszym wolnym wierszu zakładki **Leki i suplementy**. Wystarczy nazwa. W telefonie pojawi się sam.
- **Statusy w arkuszu:** aktualne, doraźnie, sezonowo, zakończone, nieużyte, do potwierdzenia, NIE PODAWAĆ. Lek z Planu dnia aplikacja sama pokazuje jako obecny.
- Apteczka zbiera zapisane informacje i nie zastępuje lekarza.

## Co dzieje się w arkuszu

- Aplikacja dopisuje wpisy do Rejestru, Wagi, Planu dziennego, Alertów oraz Leków i suplementów. Kto dodał, widać w kolumnie „Skąd wpis”.
- W kolumnie **Zdjęcie** w Rejestrze są linki do oryginałów. Dopisek `#wrazliwe` na końcu linku oznacza treść wrażliwą i nie przeszkadza w otwarciu zdjęcia. Gdy skasujesz link, zdjęcie zniknie z wpisu, a plik zostanie na Dysku.
- Zakładki **Krew**, **Mocz**, **Kał** i **Ankieta LOAD** aplikacja tylko czyta.
- Dane możesz dalej zmieniać w arkuszu. Telefon pobiera je po otwarciu i co minutę.
- Gdy tę samą komórkę zmienisz w obu miejscach, aplikacja pokaże obie wartości i zapyta, która zostaje.
- Nowy wpis kasuje datę z kolumny **Termin wpisany ręcznie**, a następny termin liczy już arkusz. „Cofnij” tę datę przywraca.
- **Odrobaczanie i badanie kału** wypadają na zmianę co 3 miesiące. Liczy się to, co było ostatnio. Wyniku badania aplikacja nie ocenia.
- Nie zmieniaj nazw zakładek i kolumn i nie usuwaj kolumn ID i Zdjęcie. Jeśli któraś zniknie, wybierz ponownie **Filip → 1. Przygotuj arkusz**.

## Kopia danych

**Ustawienia → Zapisz kopię** zapisuje plik `filip-kopia-…json`. Są w nim dane z arkusza i linki do zdjęć, bez samych zdjęć i bez klucza dostępu. **Odtwórz z kopii** dopisuje tylko brakujące wpisy i niczego nie nadpisuje.

## Aktualizacja skryptu

Tylko gdy Claude o to poprosi:

1. Wklej nowy `google/Kod.gs` do edytora (zamiast całej starej treści) i naciśnij Ctrl+S.
2. Odśwież kartę z arkuszem (F5) i wybierz **Filip → 1. Przygotuj arkusz**. Doda tylko to, czego brakuje. Gdy Google poprosi o zgodę, a potem nic się nie stanie, wybierz to polecenie jeszcze raz. Na końcu ma być komunikat „Gotowe”.
3. W edytorze kliknij **Wdróż → Zarządzaj wdrożeniami → ołówek → Wersja: Nowa wersja → Wdróż**.

Nie wybieraj „Nowe wdrożenie”, bo zmieni się adres i telefony stracą połączenie.

**Przy przejściu z 1.1 na 1.2** zrób kroki 1–3. Google nie powinien prosić o nowe zgody. Potem wklej zebraną listę leków:

1. Otwórz w Notatniku plik `prywatne/leki-do-wklejenia.txt`. Naciśnij Ctrl+A, potem Ctrl+C.
2. W zakładce **Leki i suplementy** kliknij komórkę **A5** (pierwszą pod nagłówkiem) i naciśnij Ctrl+V. Nowa lista zastąpi obecne 19 wierszy. Ich treść jest w nowej, a poprzednią w razie potrzeby znajdziesz w **Plik → Historia wersji**. Sprawdź kolumnę **Rodzaj**: ma w niej być „lek”, „suplement” albo „pielęgnacja”. Jeśli jest tam coś innego, naciśnij Ctrl+Z i napisz do Claude'a.

**Przy przejściu z 1.0 na 1.1** wystarczą kroki 1 i 3. Google nie powinien prosić o nowe zgody. Potem wybierz **Filip → 2. Połącz telefon** i wpisz imię oraz adres e-mail osoby, która ma dostawać własne maile o wyłączonych alertach. Jeśli jej telefon jest już połączony, nowego linku nie musi otwierać.

**Przy przejściu z 0.9 na 1.0** wystarczą kroki 1 i 3. Google nie powinien prosić o nowe zgody.

**Przy przejściu z 0.8 na 0.9** wystarczą kroki 1 i 3. Google nie powinien prosić o nowe zgody.

**Przy przejściu z 0.7 na 0.8** wystarczą kroki 1–3. W Rejestrze pojawi się na końcu kolumna **Zdjęcie**. Google nie powinien prosić o nowe zgody.

**Lista uprawnień (tylko przy instalacji i przy przejściu ze skryptu starszego niż 0.7):** między krokiem 1 a 2 wklej jeszcze jeden plik.

1. W edytorze Apps Script kliknij po lewej koło zębate (**Ustawienia projektu**) i zaznacz pole, w którego opisie jest `appsscript.json`.
2. Wróć po lewej do **Edytora** (ikona `< >`). Na liście plików jest teraz `appsscript.json`. Kliknij go.
3. Otwórz w Notatniku plik `google/appsscript.json`. Naciśnij Ctrl+A, potem Ctrl+C.
4. W edytorze kliknij treść pliku `appsscript.json`, naciśnij Ctrl+A, Ctrl+V, a potem Ctrl+S.
5. Przejdź do kroku 2 powyżej („Przygotuj arkusz”). Google poprosi o nową zgodę, na pliki na Dysku używane z tą aplikacją. Zaznacz wszystkie pola.

To bezpieczne: skrypt widzi na Dysku tylko te pliki, które sam założy. Innych Twoich plików nie może otworzyć.

**Tylko przy przejściu na skrypt 0.6:** po kroku 3 ustaw alerty.

1. Otwórz aplikację na obu telefonach. Dopiero wtedy każdy telefon pobierze nową wersję.
2. Na jednym telefonie wejdź w **Karta → Alerty**. Są tam godziny karmienia z Planu dnia. Dotknij każdej i zaznacz, kto dostaje alert. Bez osoby alert nie przyjdzie.
3. Dodaj spacery przyciskiem **Dodaj porę**.
4. Alerty włączone w czasie próby działają dalej. Próbny o 16.00 już nie przychodzi.

**Tylko przy przejściu ze skryptu starszego niż 0.5:** w kroku 2 Google poprosi o dwie nowe zgody. Zaznacz wszystkie.

- **Łączenie się z usługą zewnętrzną:** skrypt przekazuje alert usłudze powiadomień Google, która dostarcza go na telefon.
- **Działanie pod Twoją nieobecność:** zegar sprawdza godzinę co 5 minut, także gdy arkusz jest zamknięty.

To bezpieczne, bo to nadal Twój własny skrypt. W alercie nie ma żadnych danych psa.

**Tylko przy przejściu na skrypt 0.2:** wklej obecny plan do pustej zakładki **Plan dzienny**.

1. Otwórz w Notatniku plik `prywatne/plan-dzienny-do-wklejenia.txt`. Naciśnij Ctrl+A, potem Ctrl+C.
2. W zakładce **Plan dzienny** kliknij komórkę **A5** (pierwszą pod nagłówkiem) i naciśnij Ctrl+V.

**Tylko przy przejściu na skrypt 0.4:** wklej pytania ankiety do pustej zakładki **Ankieta LOAD**.

1. Otwórz w Notatniku plik `prywatne/ankieta-load-do-wklejenia.txt`. Naciśnij Ctrl+A, potem Ctrl+C.
2. W zakładce **Ankieta LOAD** kliknij komórkę **A5** (pierwszą pod nagłówkiem) i naciśnij Ctrl+V.

Treść pytań możesz potem poprawiać w tej zakładce. Nie wklejaj jej nigdzie publicznie, bo należy do University of Liverpool.

## Gdy coś nie działa

- **„Ten klucz dostępu nie działa”** – w arkuszu wybierz **Filip → 2. Połącz telefon** i otwórz nowy link na telefonie. Wpisy, które czekały, wyślą się po połączeniu.
- **Inny problem** – **Ustawienia → Skopiuj raport** i wyślij go Claude'owi. Nie ma w nim danych psa ani klucza.
