// Najprostszy plik PDF: jedna strona A4 wypełniona obrazem JPEG. Dzięki temu nie potrzeba biblioteki ani czcionek w pliku.
export const A4 = { szer: 595, wys: 842 };

/** jpeg – bajty obrazu, szer i wys – jego rozmiar w pikselach. Zwraca kawałki pliku dla new Blob albo new File. */
export function pdfZObrazu(jpeg, szer, wys) {
  const kawalki = [], miejsca = [], bajty = t => new TextEncoder().encode(t);
  let dlugosc = 0;
  // Spis na końcu pliku podaje miejsca obiektów w bajtach, dlatego liczymy bajty, a nie znaki.
  const dopisz = (...co) => co.forEach(x => { const b = typeof x === 'string' ? bajty(x) : x; kawalki.push(b); dlugosc += b.length; });
  const obiekt = (opis, tresc) => {
    miejsca.push(dlugosc);
    dopisz(`${miejsca.length} 0 obj\n`, tresc ? `<< ${opis} /Length ${tresc.length} >>\nstream\n` : `<< ${opis} >>\n`);
    if (tresc) dopisz(tresc, '\nendstream\n');
    dopisz('endobj\n');
  };
  dopisz('%PDF-1.4\n');
  obiekt('/Type /Catalog /Pages 2 0 R');
  obiekt('/Type /Pages /Kids [3 0 R] /Count 1');
  obiekt(`/Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.szer} ${A4.wys}] /Contents 4 0 R /Resources << /XObject << /Obraz 5 0 R >> >>`);
  obiekt('', bajty(`q ${A4.szer} 0 0 ${A4.wys} 0 0 cm /Obraz Do Q`));
  obiekt(`/Type /XObject /Subtype /Image /Width ${szer} /Height ${wys} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`,
    jpeg);
  const spis = dlugosc, ile = miejsca.length + 1;
  dopisz(`xref\n0 ${ile}\n0000000000 65535 f \n`, ...miejsca.map(m => `${String(m).padStart(10, '0')} 00000 n \n`),
    `trailer\n<< /Size ${ile} /Root 1 0 R >>\nstartxref\n${spis}\n%%EOF\n`);
  return kawalki;
}
