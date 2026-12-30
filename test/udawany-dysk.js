// Udawany Dysk Google: pliki w pamięci, jednorazowe adresy i zgoda drive.file. Do tego dwa małe zdjęcia z prawdziwym zapisem EXIF.
const DYSK = 'https://www.googleapis.com/';
const odpowiedz = (kod, dane, naglowki = {}, bajty = []) => ({ getResponseCode: () => kod, getHeaders: () => naglowki,
  getContent: () => bajty.map(x => (x > 127 ? x - 256 : x)), getContentText: () => (dane === undefined ? '' : JSON.stringify(dane)) });
const blad = (kod, message) => odpowiedz(kod, { error: { message } });

/**
 * „telefon” mówi, co spotyka telefon przy wysyłce wprost: „ok”, „niema” (plik dotarł, ale przeglądarka nie widzi odpowiedzi) albo
 * „blokada” (nic nie dotarło).
 */
export function udawanyDysk() {
  const d = { pliki: new Map(), sesje: new Map(), zgoda: true, telefon: 'ok', ucina: false, zapytania: [] };
  let nr = 0;
  const zapisz = (adres, bajty, typ) => {
    const s = d.sesje.get(adres);
    if (!s) return null;
    d.sesje.delete(adres);
    d.pliki.set(s.id, { ...s, size: String(bajty.length), typWysylki: typ,
      bajty: Array.from(bajty, x => x & 255) });
    return d.pliki.get(s.id);
  };
  const nowaSesja = (dane, h) => {
    if (d.pliki.has(dane.id)) return blad(409, 'A file already exists with the provided ID.');
    const adres = `${DYSK}upload/drive/v3/files?uploadType=resumable&upload_id=s${++nr}`;
    d.sesje.set(adres, { ...dane, dlugosc: h['X-Upload-Content-Length'], origin: h.Origin });
    return odpowiedz(200, undefined, { Location: adres });
  };
  d.zeSkryptu = (url, { method, headers = {}, payload }) => {
    d.zapytania.push(`${method} ${url.replace(DYSK, '')}`);
    if (headers.Authorization !== 'Bearer przepustka') return blad(401, 'Login Required.');
    if (!d.zgoda) return blad(403, 'Request had insufficient authentication scopes.');
    if (url.includes('/generateIds')) return odpowiedz(200,
      { ids: Array.from({ length: Number(/count=(\d+)/.exec(url)[1]) }, () => `plik-na-dysku-${++nr}`) });
    if (method === 'post' && url.includes('/upload/')) return nowaSesja(JSON.parse(payload), headers);
    if (method === 'post') { const id = `folder-${++nr}`; d.pliki.set(id, { ...JSON.parse(payload), id }); return odpowiedz(200, { id }); }
    const p = d.pliki.get(/files\/([\w-]+)/.exec(url)[1]);
    if (!p) return blad(404, 'File not found.');
    if (url.endsWith('alt=media')) return odpowiedz(200, undefined, {}, p.bajty);
    return odpowiedz(200, { size: p.size, appProperties: p.appProperties, trashed: Boolean(p.wKoszu) });
  };
  d.zTelefonu = async (url, { body }) => {
    if (d.telefon === 'blokada') throw new TypeError('Failed to fetch');
    const bajty = new Uint8Array(await body.arrayBuffer()), p = zapisz(url, d.ucina ? bajty.slice(1) : bajty, body.type);
    if (d.telefon === 'niema') throw new TypeError('Failed to fetch');
    return new Response('{}', { status: p ? 200 : 404 });
  };
  /** Pliki z wybranego folderu: oryginały albo mniejsze wersje. */
  const wFolderze = nazwa => [...d.pliki.values()].filter(p => p.size && d.pliki.get(p.parents[0]).name === nazwa);
  d.oryginaly = () => wFolderze('Filip – zdjęcia');
  d.mniejsze = () => wFolderze('Mniejsze (dla aplikacji)');
  return d;
}

export const zBase64 = t => Uint8Array.from(atob(t), z => z.charCodeAt(0));
/** Zrobione 9.03.2027 i poprawione dzień później. Pierwsze ma zapisane miejsce, a bajty odwrotnie niż drugie. */
export const Z_MIEJSCEM = zBase64([
  '/9j/4AAQSkZJRgABAQAAAQABAAD/4QC8RXhpZgAASUkqAAgAAAAEAA8BAgAFAAAAPgAAADIBAgAUAAAARAAAAGmHBAABAAAAWAAAACWIBAABAAAAfgAAAAAAAABUZXN0AA',
  'AyMDI3OjAzOjEwIDA4OjAwOjAwAAEAA5ACABQAAABqAAAAAAAAADIwMjc6MDM6MDkgMjE6MTU6MDAAAgABAAIAAgAAAE4AAAACAAUAAwAAAJwAAAAAAAAANAAAAAEAAAAN',
  'AAAAAQAAAAAAAAABAAAA/9sAQwAbEhQXFBEbFxYXHhwbIChCKyglJShROj0wQmBVZWRfVV1baniZgWpxkHNbXYW1hpCeo6utq2eAvMm6pseZqKuk/9sAQwEcHh4oIyhOKy',
  'tOpG5dbqSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSk/8AAEQgACAAQAwEiAAIRAQMRAf/EABUAAQEAAAAAAAAAAAAAAAAAAAAE',
  '/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/EABQBAQAAAAAAAAAAAAAAAAAAAAP/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCYAJX/2Q=='].join(''));
export const BEZ_MIEJSCA = zBase64([
  '/9j/4AAQSkZJRgABAQAAAQABAAD/4QB6RXhpZgAATU0AKgAAAAgAAwEPAAIAAAAFAAAAMgEyAAIAAAAUAAAAOIdpAAQAAAABAAAATAAAAABUZXN0AAAyMDI3OjAzOjEwID',
  'A4OjAwOjAwAAABkAMAAgAAABQAAABeAAAAADIwMjc6MDM6MDkgMjE6MTU6MDAA/9sAQwAbEhQXFBEbFxYXHhwbIChCKyglJShROj0wQmBVZWRfVV1baniZgWpxkHNbXYW1',
  'hpCeo6utq2eAvMm6pseZqKuk/9sAQwEcHh4oIyhOKytOpG5dbqSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSk/8AAEQgACAAQAw',
  'EiAAIRAQMRAf/EABUAAQEAAAAAAAAAAAAAAAAAAAAE/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/EABQBAQAAAAAAAAAAAAAAAAAAAAP/xAAUEQEAAAAAAAAAAAAAAAAAAAAA',
  '/9oADAMBAAIRAxEAPwCYAJX/2Q=='].join(''));
/** Plik bez danych aparatu, którego nie da się też pokazać. */
export const PUSTY = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
export const obraz = (width, height) => new Promise(ok => {
  const c = Object.assign(document.createElement('canvas'), { width, height });
  c.getContext('2d').fillRect(0, 0, width, height);
  c.toBlob(ok, 'image/jpeg');
});
