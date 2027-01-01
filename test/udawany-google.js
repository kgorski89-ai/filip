// Udawany Google: prawdziwy plik google/Kod.gs działa w przeglądarce na arkuszu trzymanym w pamięci.
// Formuły nie liczą się naprawdę. Są po to, żeby sprawdzić, czy skrypt ich nie kasuje i czy je naprawia.
import { hmac256, sha256 } from '/test/skroty.js';
import { udawanyDysk } from '/test/udawany-dysk.js';
const bajty = b => Array.from(b, x => (x > 127 ? x - 256 : x)); // Google oddaje bajty od -128 do 127
const formula = v => typeof v === 'string' && /^(=|R1C1=|#ADR)/.test(v);
/** Zwykła wartość albo { v, widac, u }: liczba z formatem („6,00”) lub napis z linkiem. */
const zFormatem = v => v !== null && typeof v === 'object' && !(v instanceof Date);
const wartosc = v => (zFormatem(v) ? v.v : v);
const godzinaWarszawy = new Intl.DateTimeFormat('pl-PL', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit' });
const dzienWarszawy = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' });

class Zakres {
  constructor(a, w, k, ile, szer) {
    Object.assign(this, { a, w, k, ile, szer });
    if (!(ile > 0 && szer > 0 && w > 0 && k > 0)) throw new Error('Pusty zakres');
    if (w + ile - 1 > a.maks || k + szer - 1 > a.maksKol) throw new Error(`Zakres poza arkuszem ${a.nazwa}: ${w},${k},${ile},${szer}`);
  }
  surowe() { return Array.from({ length: this.ile },
    (_, i) => Array.from({ length: this.szer }, (_, j) => this.a.dane[this.w + i - 1]?.[this.k + j - 1] ?? '')); }
  wpisz(i, j, v) { (this.a.dane[this.w + i - 1] ??= [])[this.k + j - 1] = v; }
  setValues(d) {
    if (d.length !== this.ile || d.some(x => x.length !== this.szer)) throw new Error('Zły rozmiar danych');
    d.forEach((x, i) => x.forEach((v, j) => {
      if (typeof v === 'string' && v.startsWith('=')) this.a.wstrzykniete = v;
      this.wpisz(i, j, v);
    }));
    return this;
  }
  setValue(v) { return this.setValues([[v]]); }
  // Apostrof na początku komórki jest niewidoczny: znaczy „to jest tekst”.
  getValues() { return this.surowe().map(x => x.map(wartosc).map(v => (formula(v) ? '' : typeof v === 'string' && v.startsWith("'")
    ? v.slice(1) : v))); }
  getDisplayValues() { const s = this.surowe(); return this.getValues().map((x, i) => x.map((v, j) => s[i][j]?.widac
    ?? (v instanceof Date ? dzienWarszawy.format(v) : String(v)))); }
  // Prawdziwy Google dla liczb i dat oddaje null.
  getRichTextValues() { return this.surowe().map(x => x.map(v => (typeof wartosc(v) === 'string' ? { getLinkUrl: () => v.u ?? null }
    : null))); }
  getFormulas() { return this.surowe().map(x => x.map(v => (formula(v) ? v : ''))); }
  getFormulaR1C1() { return this.getFormulas()[0][0]; }
  setFormulaR1C1(f) { this.wpisz(0, 0, f); return this; }
  clearContent() { for (let i = 0; i < this.ile; i++) for (let j = 0; j < this.szer; j++) this.wpisz(i, j, ''); return this; }
  copyTo(cel) { if (cel.ile !== this.ile || cel.szer !== this.szer) throw new Error('copyTo: inny rozmiar');
    this.surowe().forEach((x, i) => x.forEach((v, j) => cel.wpisz(i, j, v))); }
  getNumberFormat() { return ''; }
  setNumberFormat() { return this; }
  setFontWeight() { return this; }
  setWrapStrategy(s) { if (!['CLIP', 'WRAP'].includes(s)) throw new Error('Zły sposób zawijania'); return this; }
  getRow() { return this.w; } getColumn() { return this.k; } getLastColumn() { return this.k + this.szer - 1; }
  createFilter() {
    if (this.a.filtr) throw new Error('Filtr już jest');
    const kryteria = {}, z = this;
    return (this.a.filtr = { kryteria, getRange: () => z, getColumnFilterCriteria: k => kryteria[k] ?? null,
      setColumnFilterCriteria: (k, c) => { kryteria[k] = c; }, remove: () => { this.a.filtr = null; } });
  }
}

class Karta {
  constructor(nazwa, dane = [], maks = 40) { Object.assign(this,
    { nazwa, dane, maks, maksKol: Math.max(10, ...dane.map(w => w.length)), ukryte: [], filtr: null }); }
  getName() { return this.nazwa; }
  getRange(w, k, ile = 1, szer = 1) { return new Zakres(this, w, k, ile, szer); }
  getLastRow() { return this.dane.reduce((n, w, i) => (w?.some(v => v !== '' && v !== undefined) ? i + 1 : n), 0); }
  getLastColumn() { // Array.from, bo wiersz pominięty przy zapisie jest w tablicy dziurą
    return Math.max(0, ...Array.from(this.dane, w => (w ?? []).reduce((n, v, i) => (v !== '' && v !== undefined ? i + 1 : n), 0)));
  }
  getMaxRows() { return this.maks; } getMaxColumns() { return this.maksKol; }
  insertColumnsAfter(_, ile) { this.maksKol += ile; }
  insertRowsAfter(_, ile) { this.maks += ile; }
  insertRowsBefore(nr, ile) { this.dane = Array.from({ length: this.maks }, (_, i) => this.dane[i] ?? []);
    this.dane.splice(nr - 1, 0, ...Array.from({ length: ile }, () => [])); this.maks += ile; }
  deleteRow(nr) {
    if (nr > this.maks) throw new Error('Nie ma takiego wiersza');
    this.dane.splice(nr - 1, 1); this.maks--;
    if (this.dane[nr - 1]) this.dane[nr - 1] = this.dane[nr - 1].map(v => (typeof v === 'string' && v.includes('R[-1]') ? '#ADR!' : v));
  }
  hideColumns(k) { this.ukryte.push(k); }
  showColumns(k) { this.ukryte = this.ukryte.filter(x => x !== k); }
  setFrozenRows() {}
  getFilter() { return this.filtr; }
}

export async function udawanyGoogle(tresc) {
  const { default: uruchom } = await import('/test/kod-gs.js');
  const wl = new Map(), karty = new Map(Object.entries(tresc).map(([n, d]) => [n, new Karta(n, d)]));
  const g = { siec: true, zapytan: 0, maile: [], okna: [], odpowiedzi: [], kopie: [], zgubOdpowiedz: false, opoznienie: 0,
    przerob: null, zegary: [], alerty: [], sprawdzenia: [], kodAlertu: 201, dysk: udawanyDysk() };
  let nr = 0, blokada = false;
  const skoroszyt = {
    getId: () => 'A1', getName: () => 'Arkusz próbny', getUrl: () => 'https://docs.google.com/spreadsheets/d/A1',
      getSpreadsheetTimeZone: () => 'Europe/Warsaw',
    getSheetByName: n => karty.get(n) ?? null, getNumSheets: () => karty.size, copy: n => { g.kopie.push(n); },
      insertSheet: n => { const k = new Karta(n); k.maksKol = 26; karty.set(n, k); return k; },
  };
  const ui = {
    createMenu: () => ui, addItem: () => ui, addSeparator: () => ui, addToUi() {}, ButtonSet: {}, Button: { OK: 'OK' },
      alert: (a, b) => { g.okna.push(`${a}: ${b}`); },
    prompt: () => { const o = g.odpowiedzi.shift();
      return { getSelectedButton: () => (o === undefined ? 'ANULUJ' : 'OK'), getResponseText: () => o }; },
  };
  const f = uruchom({
    PropertiesService: { getScriptProperties: () =>
      ({ getProperty: k => wl.get(k) ?? null, setProperty: (k, v) => wl.set(k, String(v)) }) },
    SpreadsheetApp: { getUi: () => ui, getActiveSpreadsheet: () => skoroszyt, openById: () => skoroszyt, flush() {},
      WrapStrategy: { CLIP: 'CLIP', WRAP: 'WRAP' } },
    LockService: { getScriptLock: () => ({ waitLock() { if (blokada) throw new Error('Blokada'); blokada = true; },
      releaseLock() { blokada = false; } }) },
    Utilities: {
      getUuid: () => `${String(++nr).padStart(8, '0')}-1111-2222-3333-444455556666`, formatDate: (dt, _, wzor) => (wzor === 'HH.mm'
        ? godzinaWarszawy.format(dt).replace(':', '.') : dzienWarszawy.format(dt)),
        DigestAlgorithm: { SHA_256: 'sha256' }, computeDigest: (_, t) => bajty(sha256(t)),
      computeHmacSha256Signature: (t, klucz) => bajty(hmac256(t, klucz)),
      base64Encode: b => btoa(String.fromCharCode(...b.map(x => x & 255))),
      base64EncodeWebSafe: t => btoa(typeof t === 'string' ? t : String.fromCharCode(...t.map(x => {
        if (!Number.isInteger(x) || x < -128 || x > 127) throw new Error('To nie jest bajt');
        return x & 255; }))).replace(/\+/g, '-').replace(/\//g, '_'),
      parseDate: t => { for (const h of ['+01:00', '+02:00']) { const x = new Date(`${t}T00:00:00${h}`);
        if (dzienWarszawy.format(x) === t && dzienWarszawy.format(new Date(x - 1)) !== t) return x; } throw new Error('Zła data'); },
    },
    MailApp: { sendEmail: m => { if (g.brakPoczty) throw new Error('Limit maili'); g.maile.push(m); } },
      Session: { getEffectiveUser: () => ({ getEmail: () => 'ja@example.com' }) },
      ScriptApp: { getService: () => ({ getUrl: () => `${location.origin}/exec` }), getOAuthToken: () => 'przepustka',
        getProjectTriggers: () => g.zegary, newTrigger: n => ({ timeBased: () => ({ everyMinutes: ile => ({ create: () => {
          if (![1, 5, 10, 15, 30].includes(ile)) throw new Error('Zły odstęp zegara');
          g.zegary.push({ getHandlerFunction: () => n }); } }) }) }) },
    UrlFetchApp: { fetch: (url, opcje) => {
      if (url.startsWith('https://www.googleapis.com/')) return g.dysk.zeSkryptu(url, opcje);
      const obcy = !opcje.headers.Authorization.endsWith(`k=${JSON.parse(wl.get('kluczAlertow')).publiczny}`);
      (obcy ? g.sprawdzenia : g.alerty).push({ url, ...opcje }); if (!g.kodAlertu) throw new Error(`Address unavailable: ${url}`);
      // Alert podpisany obcym kluczem Google odrzuca. Kod mówi wtedy, czy adres jeszcze działa (sprawdzone 30.12.2026).
      return { getResponseCode: () => (obcy && ![404, 410].includes(g.kodAlertu) ? 403 : g.kodAlertu) }; } },
    HtmlService: { createHtmlOutput: t => t },
      ContentService: { createTextOutput: t => ({ setMimeType: () => t }), MimeType: { JSON: 'json' } },
  });

  const prawdziwy = globalThis.__prawdziwyFetch ??= fetch.bind(globalThis);
  globalThis.fetch = async (u, o) => {
    if (String(u).startsWith('https://www.googleapis.com/')) return g.dysk.zTelefonu(String(u), o);
    if (!String(u).endsWith('/exec')) return prawdziwy(u, o);
    g.zapytan++;
    if (g.opoznienie) await new Promise(r => setTimeout(r, g.opoznienie));
    if (!g.siec) throw new TypeError('Failed to fetch');
    let odp = f.doPost({ postData: { contents: o.body } });
    if (g.przerob) odp = JSON.stringify(g.przerob(JSON.parse(odp))); // na przykład odpowiedź starszego skryptu
    if (g.zgubOdpowiedz) { g.zgubOdpowiedz = false; throw new TypeError('Failed to fetch'); }
    return new Response(odp, { status: 200 });
  };
  /** Uruchamia zegar skryptu (albo inną pracę) tak, jakby była podana chwila, na przykład „2027-03-10T16:02+01:00”. */
  const oGodzinie = (chwila, praca = f.wyslijAlerty) => {
    const Prawdziwa = Date, t = new Prawdziwa(chwila).getTime();
    // Daty z komórek powstały wcześniej, a skrypt ma je nadal rozpoznać.
    globalThis.Date = class extends Prawdziwa { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return t; }
      static [Symbol.hasInstance](x) { return x instanceof Prawdziwa; } };
    try { return praca(); } finally { globalThis.Date = Prawdziwa; }
  };
  /** Wiersze zakładki jako teksty, bez nagłówka: tylko te, w których coś jest poza formułami. */
  const wiersze = (n, od = 5) => { const k = karty.get(n), w = k.getLastRow(); return w < od ? []
    : k.getRange(od, 1, w - od + 1, k.getLastColumn()).getDisplayValues().filter(x => x.some(Boolean)); };
  const zapytaj = (klucz, akcja, tresc = {}) =>
    JSON.parse(f.doPost({ postData: { contents: JSON.stringify({ klucz, akcja, ...tresc }) } }));
  const klucz = imie => Object.entries(JSON.parse(wl.get('osoby') ?? '{}')).find(([, o]) => o === imie)?.[0];
  return Object.assign(g, f, { karty, wl, wiersze, zapytaj, klucz, oGodzinie });
}
