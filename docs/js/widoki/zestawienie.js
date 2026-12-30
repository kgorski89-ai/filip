// Strona A4 z wynikiem ankiety LOAD dla lekarza, narysowana jako obraz. Kolory i czcionka pochodzą z motyw.css.
import { LOAD } from '../config.js';
import { punktyLoad } from '../ankieta.js';
import { dataKrotka } from '../logika.js';
import { A4 } from '../pdf.js';
import { opisStopnia } from './ankieta.js';
import { skrajne, wykres } from './wykres.js';

/** Obraz jest 3 razy gęstszy niż punkty strony (216 na cal), więc nadaje się też do druku. */
const SKALA = 3, BOK = 42, PRAWY = A4.szer - BOK, NAJWIECEJ = 9;
const zmienna = nazwa => getComputedStyle(document.documentElement).getPropertyValue(nazwa).trim();

function pioro(c) {
  const czcionka = zmienna('--czcionka');
  const styl = (rozmiar, { gruby = false, cichy = false } = {}) => {
    c.font = `${gruby ? 700 : 400} ${rozmiar}px ${czcionka}`;
    c.fillStyle = zmienna(cichy ? '--cichy' : '--tekst');
  };
  const wiersze = (t, szer) => {
    const w = [''];
    for (const s of t.split(' ')) {
      const razem = w.at(-1) ? `${w.at(-1)} ${s}` : s;
      if (w.at(-1) && c.measureText(razem).width > szer) w.push(s); else w[w.length - 1] = razem;
    }
    return w;
  };
  /** Pisze z zawijaniem i zwraca wysokość tekstu. */
  const pisz = (t, x, y, rozmiar, { szer = PRAWY - x, ...opcje } = {}) => {
    styl(rozmiar, opcje);
    const w = wiersze(t, szer), odstep = rozmiar * 1.3;
    w.forEach((napis, i) => c.fillText(napis, x, y + rozmiar + i * odstep));
    return w.length * odstep;
  };
  const kreska = y => { c.strokeStyle = zmienna('--linia'); c.lineWidth = 0.7; c.beginPath(); c.moveTo(BOK, y); c.lineTo(PRAWY, y);
    c.stroke(); };
  return { pisz, kreska };
}

/** Ten sam wykres co na ekranie. Obraz nie widzi app.css, więc wygląd linii trzeba do niego dopisać. */
async function obrazWykresu(przebieg) {
  const punkty = przebieg.map(a => ({ data: a.data, liczba: a.punkty, tekst: String(a.punkty) }));
  const styl = `text{font:13px ${zmienna('--czcionka')};fill:${zmienna('--cichy')}}.siatka{stroke:${zmienna('--linia')}}`
    + `.linia{fill:none;stroke:${zmienna('--akcent')};stroke-width:2}circle{fill:${zmienna('--akcent')}}`;
  const svg = wykres(punkty, skrajne(punkty)).__html
    .replace(/<svg [^>]*viewBox="0 0 (\d+) (\d+)"[^>]*>/, (_, szer, wys) => `<svg xmlns="http://www.w3.org/2000/svg"
      width="${szer * SKALA}" height="${wys * SKALA}" viewBox="0 0 ${szer} ${wys}"><style>${styl}</style>`);
  const obraz = new Image();
  obraz.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await obraz.decode();
  return obraz;
}

function rysujOdpowiedzi({ pisz, kreska }, z, gora) {
  let y = gora, czesc = null;
  if (!z.odpowiedzi) return y + pisz('Odpowiedzi na pytania z tej ankiety nie są zapisane w aplikacji.', BOK, y, 10, { cichy: true });
  y += pisz('Odpowiedzi', BOK, y, 13, { gruby: true });
  y += pisz('Punkty: 0 – najlepiej, 4 – najgorzej.', BOK, y, 9, { cichy: true }) + 4;
  for (const o of z.odpowiedzi) {
    if (o.czesc && o.czesc !== czesc) y += pisz(czesc = o.czesc, BOK, y + 3, 10, { gruby: true, cichy: true }) + 6;
    kreska(y);
    const wys = Math.max(pisz(`${o.nr}.`, BOK, y + 5, 11, { cichy: true }), pisz(o.tresc, BOK + 22, y + 5, 11, { szer: 325 }),
      pisz(o.odpowiedz, BOK + 360, y + 5, 11, { szer: 125, gruby: true }));
    pisz(String(o.punkty), PRAWY - 8, y + 5, 11, { gruby: true });
    y += wys + 8;
  }
  return y;
}

/** Zwraca płótno z całą stroną. z – dane z funkcji zestawienie() w ankieta.js. */
export async function stronaZestawienia(z) {
  const plotno = Object.assign(document.createElement('canvas'), { width: A4.szer * SKALA, height: A4.wys * SKALA });
  const c = plotno.getContext('2d'), p = pioro(c);
  c.fillStyle = zmienna('--pole'); c.fillRect(0, 0, plotno.width, plotno.height);
  c.scale(SKALA, SKALA);
  let y = BOK;
  y += p.pisz(`Filip – ${LOAD.rodzaj}`, BOK, y, 20, { gruby: true });
  y += p.pisz(['Ocena sprawności ruchowej psa z chorobą zwyrodnieniową stawów', dataKrotka(z.data), z.kto && `wypełnił(a) ${z.kto}`]
    .filter(Boolean).join(' · '), BOK, y, 10, { cichy: true }) + 10;
  y += p.pisz(`${z.punkty} z ${LOAD.maks} punktów, ${opisStopnia(z.stopien)}`, BOK, y, 16, { gruby: true });
  y += p.pisz('Im więcej punktów, tym gorsza sprawność. Wynik nie zastępuje badania.', BOK, y, 10, { cichy: true }) + 12;

  // Po lewej wykres, po prawej lista. Na liście mieszczą się najnowsze ankiety, na wykresie są wszystkie.
  const lista = z.przebieg.slice(-NAJWIECEJ).reverse(), zWykresem = z.przebieg.length > 1, x = zWykresem ? BOK + 325 : BOK;
  if (zWykresem) c.drawImage(await obrazWykresu(z.przebieg), BOK - 8, y, 310, 310 * 168 / 340);
  let dol = y + p.pisz('Przebieg', x, y, 11, { gruby: true }) + 2;
  lista.forEach(a => { dol += p.pisz(`${dataKrotka(a.data)}: ${punktyLoad(a.punkty)}, ${a.stopien.nazwa}`, x, dol, 9.5) + 2; });
  y = Math.max(dol, zWykresem ? y + 154 : 0) + 14;

  y = rysujOdpowiedzi(p, z, y);
  p.pisz(LOAD.autorzy, BOK, Math.max(y + 10, A4.wys - BOK - 24), 8, { cichy: true });
  return plotno;
}
