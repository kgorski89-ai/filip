// Start aplikacji, przechodzenie między ekranami i reakcje na dotknięcia.
import { html, wstaw } from './html.js';
import { S, dane, dzis, przywroc, rozstrzygnij, wczytaj } from './dane.js';
import { danePolaczenia, odRazu, pilnuj, polacz, rozlacz, sprawdz, stan, synchronizuj, synchronizujZaChwile } from './polaczenie.js';
import { FORMULARZE_WPISOW, dotknijKafelka, dotknijRodzaju, otworzWpis, usunWpis, wybierzObjaw, zmienObjaw } from './akcje.js';
import { FORMULARZE_PLANU, dodajPozycje, dotknijSezonu, otworzPozycje, poprawPozycje, potwierdzPlan, zakonczPozycje }
  from './akcje-planu.js';
import { odpowiedziZDzis, plikZestawienia, przygotujZestawienie, wolnoWypelnic, wyslijZestawienie, zapamietajOdpowiedz, zapiszAnkiete }
  from './akcje-ankiety.js';
import { FORMULARZE_ALERTOW, dodajPore, jestem, odnowAlert, otworzNieobecnosc, otworzPore, probnyAlert, wlaczAlert, wylaczAlert,
  zapomnijAdres } from './akcje-alertu.js';
import { FORMULARZE_APTECZKI, dodajLek, otworzLek, oznaczWDomu, oznaczZakaz, zmienLek, zmienZapas } from './akcje-apteczki.js';
import { dzienRecznie, odrzucZdjecie, pokazZdjecie, wybierzZdjecia } from './akcje-zdjec.js';
import { wczytajZdjecia, zdjeciaWpisu } from './pamiec-zdjec.js';
import { doWyslania, wymienZdjecia, wysylka, zdjeciaOdRazu } from './wysylka-zdjec.js';
import { nikogoNieMa, osobyZeSkryptu } from './alerty.js';
import { pytania } from './ankieta.js';
import { wyslijFormularz } from './formularze.js';
import { brakujace, nazwaPliku, raport, trescKopii } from './kopia.js';
import { bladOkna, odpowiedzNaPytanie, otworz, pokazDymek, zamknij, zapytaj } from './okno.js';
import { LOAD, WAGA } from './config.js';
import { liczbaZTekstu } from './logika.js';
import { pasekStanu, widokDzis } from './widoki/dzis.js';
import { listaDziennika, widokDziennika } from './widoki/dziennik.js';
import { widokAnkiety } from './widoki/ankieta.js';
import { listaApteczki, widokApteczki } from './widoki/apteczka.js';
import { widokPsa } from './widoki/karta.js';
import { listaPlanu } from './widoki/plan.js';
import { widokUstawien } from './widoki/ustawienia.js';
import { oknoWyniku } from './widoki/wyniki.js';
import { oknoKonfliktu, ostrzezenieObjawu } from './widoki/okna.js';

const ekran = document.querySelector('#ekran'), okno = document.querySelector('#okno'), menu = document.querySelector('#menu');

// ───────── Ekrany ─────────

const czesc = { dziennik: 'objawy', karta: 'karta', wyniki: 'krew' };
const stanPolaczenia = () => ({ set: S.set, stan, czeka: S.kolejka.length, konflikty: S.konflikty.length, polaczony: Boolean(S.set.url),
  zdjecia: { czeka: doWyslania().length, blad: wysylka.blad },
  nikogo: nikogoNieMa(dane(), osobyZeSkryptu(S.set), dzis()), zgoda: globalThis.Notification?.permission });
const EKRANY = {
  '': () => widokDzis(dane(), dzis(), pasekStanu(stanPolaczenia())),
  dziennik: () => widokDziennika(dane(), czesc.dziennik, czesc.wyniki, S.set.skrypt),
  apteczka: () => widokApteczki(dane(), S.set.skrypt),
  karta: () => widokPsa(czesc.karta, { dane: dane(), set: S.set, zgoda: globalThis.Notification?.permission, dzis: dzis() }),
  ustawienia: () => widokUstawien(stanPolaczenia()),
  ankieta: () => widokAnkiety(dane(), naWejsciu),
};
/** Odpowiedzi z chwili wejścia do ankiety. Ekran się nie zmienia, więc odczyt co minutę nie rysuje go od nowa. */
let naWejsciu = {};
const strona = () => location.hash.split('/')[1] ?? '';

/** Pola nad listą. Lista jest rysowana osobno, więc pisanie i wybieranie dnia nie rysuje pola od nowa. */
const PUSTY_FILTR = { szukaj: '', kategoria: '', dzien: '', badanie: '', wszystko: false };
let filtr = { ...PUSTY_FILTR };
const LISTY = {
  dziennik: () => listaDziennika(dane(), czesc.dziennik, { ...filtr, wyniki: czesc.wyniki }, zdjeciaWpisu),
  apteczka: () => listaApteczki(dane(), dzis(), filtr),
  karta: () => listaPlanu(dane(), filtr.dzien || dzis(), dzis()),
};
function rysujListe() {
  const lista = ekran.querySelector('[data-lista]');
  if (!lista) return;
  ekran.querySelectorAll('[data-filtr]').forEach(p => {
    const jest = filtr[p.name] || (p.name === 'dzien' ? dzis() : '');
    if (p !== document.activeElement && p.value !== jest) p.value = jest;
  });
  wstaw(lista, LISTY[strona()]());
}

function rysuj() {
  const s = strona();
  if (s === 'polacz') return;
  wstaw(ekran, (EKRANY[s] ?? EKRANY[''])());
  rysujListe();
  menu.querySelectorAll('a').forEach(a => { if (a.dataset.m === s) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current'); });
}

function przejdz() {
  filtr = { ...PUSTY_FILTR };
  zamknij();
  if (strona() === 'ankieta') naWejsciu = odpowiedziZDzis();
  if (strona() === 'polacz') { polaczZLinku(location.hash.split('/')[2]); return; }
  rysuj();
  scrollTo(0, 0);
}

// ───────── Połączenie i kopia ─────────

async function polaczZLinku(kod) {
  // Klucz znika z paska adresu i z historii przeglądarki, zanim cokolwiek się wydarzy.
  history.replaceState(null, '', '#/ustawienia');
  wstaw(ekran, html`<p class="cicho" role="status">Łączę z arkuszem…</p>`);
  let blad = null;
  try {
    const p = danePolaczenia(kod), arkusz = await sprawdz(p);
    if (await zapytaj('Połączyć telefon?', `Arkusz: ${arkusz.nazwa}. Wpisy będą podpisane: ${arkusz.osoba}.`, 'Połącz', 'Nie łącz')) {
      history.replaceState(null, '', '#/');
      polacz(p, arkusz);
      pokazDymek('Połączono. Pobieram dane…');
    }
  } catch (e) { blad = e.name === 'Error' ? e.message : 'Ten link jest niepełny. Skopiuj go jeszcze raz z maila.'; }
  rysuj();
  if (blad) pokazDymek(blad);
}

const zapiszPlik = (plik, nazwa) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(plik);
  a.download = nazwa;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};

async function odtworz(plik) {
  try {
    const k = brakujace(await plik.text()), z = k.zrobiona ? ` z ${new Date(k.zrobiona).toLocaleDateString('pl-PL')}` : '';
    if (!k.razem) { pokazDymek(`Niczego nie brakuje. Wszystkie wpisy z kopii${z} już są.`); return; }
    if (!await zapytaj('Odtworzyć wpisy?',
      `W kopii${z} są wpisy, których teraz nie ma: ${k.razem}. Zostaną dopisane, nic nie zostanie zmienione.`, 'Dopisz',
      'Zostaw jak jest')) return;
    await przywroc('rejestr', ...k.rejestr);
    await przywroc('waga', ...k.waga);
    await przywroc('plan', ...k.plan);
    await przywroc('alerty', ...k.alerty);
    await przywroc('leki', ...k.leki);
    pokazDymek(`Dopisano wpisy: ${k.razem}.`);
  } catch (e) { pokazDymek(e.message); }
}

// ───────── Ankieta LOAD ─────────

/** Zastępuje ekran ankiety w historii, żeby „Wstecz” nie wracało do pustych pytań. */
function pokazWynikAnkiety() {
  Object.assign(czesc, { dziennik: 'wyniki', wyniki: 'load' });
  history[strona() === 'ankieta' ? 'replaceState' : 'pushState'](null, '', '#/dziennik');
  przejdz();
}
async function wypelnijAnkiete() {
  if (!pytania(dane())) pokazWynikAnkiety(); // tam jest napisane, czego brakuje
  else if (await wolnoWypelnic()) location.hash = '#/ankieta';
}
function koniecAnkiety(f) {
  const brak = zapiszAnkiete(f), pole = nr => ekran.querySelector(`[data-pytanie="${nr}"]`);
  ekran.querySelectorAll('[data-pytanie]').forEach(p => p.classList.toggle('brakuje', brak.includes(Number(p.dataset.pytanie))));
  if (brak.length) pole(brak[0]).scrollIntoView({ block: 'center' }); else pokazWynikAnkiety();
}

// ───────── Dotknięcia ─────────

function pokazKarte(ktora) {
  czesc.karta = ktora;
  if (strona() === 'karta') rysuj(); else location.hash = '#/karta';
}

const AKCJE = {
  kafelek: d => dotknijKafelka(d.id),
  zapisz: d => (d.rodzaj === LOAD.rodzaj ? wypelnijAnkiete() : dotknijRodzaju(d.rodzaj)),
  ankieta: wypelnijAnkiete,
  zestawienie: przygotujZestawienie,
  'wyslij-pdf': wyslijZestawienie,
  'zapisz-pdf': () => zapiszPlik(plikZestawienia(), plikZestawienia().name),
  'rodzaj-objawu': d => wybierzObjaw(d.id),
  wpis: d => otworzWpis(d.zakladka, d.id),
  usun: d => usunWpis(d.zakladka, d.id),
  czesc: d => { czesc[strona()] = d.id; filtr = { ...PUSTY_FILTR }; rysuj(); },
  wyniki: d => { czesc.wyniki = d.id; filtr = { ...PUSTY_FILTR }; rysuj(); },
  parametr: d => otworz(oknoWyniku(dane(), czesc.wyniki, d.nazwa)),
  pozycja: d => otworzPozycje(d.id),
  'popraw-pozycje': d => poprawPozycje(d.id),
  'koniec-pozycji': d => zakonczPozycje(d.id),
  'dodaj-pozycje': dodajPozycje,
  sezon: d => dotknijSezonu(d.nazwa, d.trwa === 'tak'),
  'plan-dzis': () => { filtr.dzien = ''; rysujListe(); },
  'plan-bez-zmian': potwierdzPlan,
  'plan-zmien': () => pokazKarte('plan'),
  lek: d => otworzLek(d.id),
  'dodaj-lek': d => dodajLek(d.nazwa, d.rodzaj),
  'zmien-lek': d => zmienLek(d.id),
  'w-domu': d => oznaczWDomu(d.id),
  zapas: d => zmienZapas(d.id),
  zakaz: d => oznaczZakaz(d.id, () => pokazKarte('plan')),
  'cala-apteczka': () => { filtr.wszystko = !filtr.wszystko; rysujListe(); },
  alerty: () => pokazKarte('alerty'),
  pora: d => otworzPore(d.id),
  'dodaj-pore': dodajPore,
  nieobecnosc: otworzNieobecnosc,
  jestem,
  konflikt: () => { if (S.konflikty.length) otworz(oknoKonfliktu(S.konflikty[0])); },
  rozstrzygnij: d => { zamknij(); rozstrzygnij(Number(d.nr), Boolean(d.moje)); },
  synchronizuj: () => { zdjeciaOdRazu(); odRazu(); },
  kopia: () => zapiszPlik(new Blob([trescKopii()], { type: 'application/json' }), nazwaPliku()),
  'wlacz-alert': wlaczAlert,
  'wylacz-alert': wylaczAlert,
  'probny-alert': probnyAlert,
  zdjecie: d => pokazZdjecie(d.id, d.wpis),
  'wybierz-zdjecia': d => wybierzZdjecia(d.id),
  'odrzuc-zdjecie': d => odrzucZdjecie(d.id),
  raport: async () => {
    try { await navigator.clipboard.writeText(raport(stan)); pokazDymek('Raport jest w schowku. Wklej go w rozmowie z Claude’em.');
      } catch { pokazDymek('Telefon nie pozwolił skopiować raportu.'); }
  },
  rozlacz: async () => {
    const ile = S.kolejka.length + doWyslania().length;
    const czeka = ile ? ` Zmiany, które czekają na wysłanie (${ile}), poczekają na ponowne połączenie.` : '';
    if (!await zapytaj('Odłączyć telefon?', `Dane zostaną w telefonie i w arkuszu, ale przestaną się wymieniać.${czeka}`, 'Odłącz',
      'Zostaw połączony')) return;
    if (S.set.alertTu) await zapomnijAdres();
    await rozlacz(); zamknij(); rysuj();
  },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (el) AKCJE[el.dataset.a]?.(el.dataset);
});

document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  if (f.dataset.form === 'pytanie') { odpowiedzNaPytanie(true); zamknij(); return; }
  if (f.dataset.form === 'polacz') {
    const kod = /#\/polacz\/([\w-]+)/.exec(f.elements.link.value)?.[1];
    if (kod) polaczZLinku(kod); else f.querySelector('[data-blad]').textContent =
      'To nie jest link z maila. Skopiuj cały adres przycisku „Połącz telefon”.';
    return;
  }
  await wyslijFormularz(f, { ...FORMULARZE_WPISOW, ...FORMULARZE_PLANU, ...FORMULARZE_ALERTOW, ...FORMULARZE_APTECZKI,
    ankieta: koniecAnkiety });
});

okno.addEventListener('click', e => {
  const wstawka = e.target.closest('[data-wstaw]'), krok = e.target.closest('[data-krok]');
  if (wstawka) okno.querySelector(`[name=${wstawka.dataset.pole}]`).value = wstawka.dataset.wstaw;
  if (krok) {
    const pole = okno.querySelector('[name=kg]'), n = (liczbaZTekstu(pole.value) ?? 0) + Number(krok.dataset.krok) * WAGA.krok;
    pole.value = String(Math.max(0, Math.round(n * 100) / 100)).replace('.', ',');
  }
});
document.addEventListener('input', e => {
  if (e.target.matches('[data-filtr]')) { filtr[e.target.name] = e.target.value; rysujListe(); }
});
document.addEventListener('change', e => {
  const { name, value, form } = e.target;
  if (e.target.matches('[data-plik]')) { if (e.target.files[0]) odtworz(e.target.files[0]); e.target.value = ''; return; }
  if (form?.closest('#okno')) bladOkna('');
  if (form?.dataset.form === 'ankieta') {
    zapamietajOdpowiedz(name, value);
    e.target.closest('[data-pytanie]').classList.remove('brakuje');
  }
  if (['kiedy', 'data'].includes(name)) dzienRecznie(name, value);
  if (name === 'kiedy') form.querySelector('[data-inny]').hidden = value !== 'inny';
  if (name === 'objaw') zmienObjaw(form, value);
  if (name === 'szczegol') {
    const o = form.querySelector('[data-ostrzezenie]');
    o.textContent = ostrzezenieObjawu(new FormData(form).getAll('szczegol'));
    o.hidden = !o.textContent;
  }
});

// ───────── Start ─────────

addEventListener('hashchange', przejdz);
addEventListener('zmiana-danych', () => { rysuj(); synchronizujZaChwile(); });
addEventListener('dane-z-arkusza', rysuj);
addEventListener('stan-polaczenia', rysuj);
addEventListener('zdjecia', rysuj);
addEventListener('po-wymianie', e => { wymienZdjecia(e.detail); odnowAlert(); });
addEventListener('online', () => { zdjeciaOdRazu(); odRazu(); });
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible') return;
  if (!stan.trwa) await wczytaj(); // drugie okno tej samej aplikacji mogło coś zapisać
  rysuj();
  odRazu();
});

await wczytaj();
await wczytajZdjecia().catch(() => {}); // wpisy mają działać także bez zdjęć
przejdz();
synchronizuj();
pilnuj();
navigator.storage?.persist?.();
if ('serviceWorker' in navigator && !globalThis.__testy) {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r =>
    r.active?.postMessage('sprawdz')).catch(() => {});
}
