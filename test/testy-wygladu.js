// Wygląd „Morska”: pozy psa, pusty ekran, ikony, kolor tła w trzech miejscach i czytelność kolorów.
// Tego, jak to wygląda, testy nie ocenią. Ikony na pulpicie telefonu też nie sprawdzą.
import { cz, q, qa, wyniki } from '/test/pomoc.js';

const PUSTE = { rejestr: [], waga: [], terminy: [], karta: [], kontakty: [], plan: [], alerty: null, leki: [], wyniki: null,
  ankieta: null };
const POLACZENIE = { set: {}, stan: {}, czeka: 0, zdjecia: { czeka: 0 } };
const plik = async adres => (await fetch(adres)).text();
const wymiary = async src => { const o = new Image(); o.src = src; await o.decode(); return [o.naturalWidth, o.naturalHeight]; };

/** Początek SHA-256 każdej ikony. Nowy obraz musi mieć nową nazwę pliku, inaczej telefon zostanie przy starym (ustalenie 139). */
const IKONY = ['icons/filip-192.png 47d5102d', 'icons/filip-512.png 9fd2349d', 'icons/filip-maska-512.png 79f54f8b'];
const skrot = async p => { const s = await crypto.subtle.digest('SHA-256', await (await fetch(`/${p}`)).arrayBuffer());
  return `${p} ${[...new Uint8Array(s, 0, 4)].map(b => b.toString(16).padStart(2, '0')).join('')}`; };

/** Kontrast tekstu do tła według WCAG. Do zwykłego tekstu potrzeba co najmniej 4,5. */
function kontrast(a, b) {
  const jasnosc = k => [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [ciemny, jasny] = [jasnosc(a), jasnosc(b)].sort((x, y) => x - y);
  return (jasny + 0.05) / (ciemny + 0.05);
}
const PARY = [['tekst', 'tlo'], ['tekst', 'pole2'], ['cichy', 'tlo'], ['cichy', 'pole'], ['cichy', 'pole2'], ['akcent', 'tlo'],
  ['akcent', 'pole'], ['na-akcencie', 'akcent'], ['po', 'pole'], ['po', 'po-tlo'], ['wkrotce', 'pole'], ['wkrotce', 'wkrotce-tlo'],
  ['ok', 'pole'], ['ok', 'ok-tlo'], ['na-dymku', 'dymek'], ['link-dymka', 'dymek']];

export default async function testy() {
  const { ok } = wyniki('wygląd');
  const { ik, wstaw } = await import('/js/html.js'), ekran = q('#ekran');
  const { widokDzis } = await import('/js/widoki/dzis.js'), { widokPsa } = await import('/js/widoki/karta.js');
  const { listaDziennika, widokDziennika } = await import('/js/widoki/dziennik.js');
  const { listaApteczki, widokApteczki } = await import('/js/widoki/apteczka.js');
  const { widokAnkiety } = await import('/js/widoki/ankieta.js'), { widokUstawien } = await import('/js/widoki/ustawienia.js');

  // ── Pies na górze ekranów
  const EKRANY = { idzie: widokDzis(PUSTE, '2027-03-10', ''), siedzi: widokDziennika(PUSTE, 'objawy', 'krew', ''),
    cieszy: widokPsa('karta', { dane: PUSTE, set: {}, dzis: '2027-03-10' }), biegnie: widokAnkiety(PUSTE, {}),
    lezy: widokUstawien(POLACZENIE) };
  for (const [poza, widok] of Object.entries(EKRANY)) {
    wstaw(ekran, widok);
    const o = q('.gora .na-gorze');
    ok(`${poza}: jeden pies w nagłówku`, qa('#ekran .pies').map(p => p.dataset.poza), [poza]);
    ok(`${poza}: grafika się wczytuje i ma wpisane wymiary`, await wymiary(o.src), [+o.getAttribute('width'), +o.getAttribute('height')]);
  }

  wstaw(ekran, widokApteczki(PUSTE, '1.2')); ok('apteczka: jeden pies w nagłówku', qa('#ekran .pies').map(p => p.dataset.poza), ['lezy']);
  wstaw(q('[data-lista]'), listaApteczki(PUSTE, '2027-03-10', { szukaj: '' }));
  ok('pusta apteczka: pies tylko na środku', qa('#ekran .pies').filter(p => p.offsetHeight).length, 1);

  // ── Pusty ekran: jeden pies, na środku, a nagłówek zostaje niski
  wstaw(ekran, widokDziennika(PUSTE, 'objawy', 'krew', ''));
  const zPsem = q('.gora').offsetHeight;
  wstaw(q('[data-lista]'), listaDziennika(PUSTE, 'objawy', {}, () => [])); await cz(20);
  ok('pusty ekran: widać tylko leżącego', qa('#ekran .pies').filter(p => p.offsetHeight).map(p => p.dataset.poza), ['lezy']);
  ok('pusty ekran: niższy nagłówek', q('.gora').offsetHeight < zPsem - 30, true);
  wstaw(ekran, '');

  // ── Ikony i kolory
  const strona = await plik('/index.html'), motyw = await plik('/css/motyw.css');
  const manifest = JSON.parse(await plik('/manifest.webmanifest'));
  const kolor = n => new RegExp(`--${n}: (#[0-9a-f]{6})`).exec(motyw)[1];
  ok('głowa psa w menu jest ta sama co w html.js', strona.includes(/<path.*(?=<\/svg>)/.exec(ik('glowa').__html)[0]), true);
  ok('ikony mają rozmiary z manifestu', await Promise.all(manifest.icons.map(async i => (await wymiary(`/${i.src}`)).join('x'))),
    manifest.icons.map(i => i.sizes));
  ok('nowy obraz ikony ma nową nazwę pliku', await Promise.all(manifest.icons.map(i => skrot(i.src))), IKONY);
  const uzyte = [strona, await plik('/sw.js')].flatMap(t => t.match(/icons\/[\w-]+\.png/g));
  ok('strona i alert mają ikonę z manifestu', uzyte.filter(p => !manifest.icons.some(i => i.src === p)), []);
  ok('kolor tła w trzech miejscach', [/theme-color" content="(.*?)"/.exec(strona)[1], manifest.theme_color, manifest.background_color],
    Array(3).fill(kolor('tlo')));
  ok('tekst jest czytelny', PARY.filter(([a, b]) => kontrast(kolor(a), kolor(b)) < 4.5), []);
}
