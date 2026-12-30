// Szablony, które same zabezpieczają tekst wstawiany do strony, oraz rysunki.
const zam = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const fmt = v => (v == null || v === false || v === true ? '' : Array.isArray(v) ? v.map(fmt).join('')
  : v.__html !== undefined ? v.__html : String(v).replace(/[&<>"']/g, z => zam[z]));
export const html = (cz, ...w) => ({ __html: cz.reduce((o, s, i) => o + s + (i < w.length ? fmt(w[i]) : ''), '') });
/** Ten sam ekran nie jest rysowany drugi raz, dzięki czemu odczyt co minutę nie zwija otwartych list. */
const narysowane = new WeakMap();
export const wstaw = (el, h) => { const t = fmt(h); if (narysowane.get(el) !== t) { el.innerHTML = t; narysowane.set(el, t); } };

const rys = {
  dzis: '<path d="M4 6.5h16M4 12h11M4 17.5h6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  dziennik: '<path d="M6 4h12v16H6zM9.5 8.5h5M9.5 12h5M9.5 15.5h3"/>',
  karta: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><circle cx="9" cy="11" r="2"/><path d="M6 15.5c.6-1.5 5.4-1.5 6 0M15 10h2.500M15 13.500h2.5"/>',
  glowa: '<path d="M7 9 5.2 3.200l4.9 2.300c1.2-.3 2.6-.3 3.8 0l4.9-2.300L17 9c2 2.7 1.3 5.2-1.2 6.6-.4 3.4-1.7 5.2-3.8 5.200s-3.4-1.8-3.8-5.200C5.7 14.2 5 11.7 7 9z"/><path d="M9.4 11.700h.1M14.5 11.700h.1M10.9 16h2.200L12 17.300z"/>',
  zebatka: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  wstecz: '<path d="M15 5l-7 7 7 7"/>',
  olowek: '<path d="M5 19l1-4L16.500 4.500l3 3L9 18zM14.500 6.500l3 3"/>',
  krzyzyk: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  dalej: '<path d="M9 5l7 7-7 7"/>',
  telefon: '<path d="M6.5 4h3l1.5 4-2 1.500a11 11 0 0 0 5.5 5.500l1.5-2 4 1.500v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 6a2 2 0 0 1 2-2z"/>',
  wdol: '<path d="m6 9.5 6 6 6-6"/>',
  lapka: '<ellipse cx="4.9" cy="11.3" rx="1.9" ry="2.4"/><ellipse cx="9.3" cy="6.3" rx="2" ry="2.7"/><ellipse cx="14.7" cy="6.3" rx="2" ry="2.7"/><ellipse cx="19.1" cy="11.3" rx="1.9" ry="2.4"/><path d="M12 12c-2.9 0-5.2 2.7-5.2 5 0 1.7 1.2 2.7 2.6 2.7 1 0 1.7-.5 2.6-.5s1.6.5 2.6.5c1.4 0 2.6-1 2.6-2.7 0-2.3-2.3-5-5.2-5z"/>',
  kleszcz: '<ellipse cx="12" cy="14.5" rx="4.3" ry="5.5"/><path d="M10 9.500C10 6.5 14 6.5 14 9.500M7.9 12.5 4.5 10M7.6 15.500H3.800M8.7 18.5 6 21M16.1 12.5 19.5 10M16.4 15.500h3.800M15.3 18.5 18 21"/>',
  tabletka: '<g transform="rotate(-45 12 12)"><rect x="3" y="8" width="18" height="8" rx="4"/><path d="M12 8v8"/></g>',
  pazury: '<path d="M7.5 4.500c1.5 5 .5 10-3 15M13.5 4.500c1.5 5 .5 10-3 15M19.5 4.500c1.5 5 .5 10-3 15"/>',
  strzykawka: '<g transform="rotate(45 12 12)"><rect x="8.8" y="6.5" width="6.4" height="10" rx="1.2"/><path d="M12 16.500V22M12 6.500V2.500M9.5 2.500h5M8.8 10h2.700M8.8 13h2.7"/></g>',
  kropla: '<path d="M12 3.500c3.7 4.6 5.8 7.5 5.8 10.700a5.8 5.8 0 0 1-11.6 0C6.2 11 8.3 8.1 12 3.500z"/>',
  nozyczki: '<circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="18" r="2.5"/><path d="M8.4 15.9 16 4M15.6 15.9 8 4"/>',
  waga: '<rect x="4" y="4.5" width="16" height="15.5" rx="3"/><path d="M8 10.500a5.6 5.6 0 0 1 8 0zM12 10.500l1.3-2.3"/>',
  objaw: '<path d="M3 12.500h4.200l2.6-6.5 4.2 12 2.6-5.500H21"/>',
  zdjecie: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="8.8" cy="10" r="1.6"/><path d="m4 17 5-4 3.500 3 3-2.500 5 4"/>',
  tarcza: '<path d="M12 3.5 19 6v5.500c0 4.3-2.8 7.4-7 9-4.2-1.6-7-4.7-7-9V6z"/><path d="m9 12 2.2 2.200L15.2 10"/>',
};
export const ik = (n, klasa = '') => html`<svg class="ik ${klasa}" viewBox="0 0 24 24" aria-hidden="true">${{ __html: rys[n] }}</svg>`;

// Pies z wilczastą sierścią, stoi przodem w lewo. Na ekranie głównym ma obrożę i smycz, która przechodzi w ramkę karty.
const PIES = 'M14 45c0-3 2-5 5-6l13-5c1-4 3-7 6-9l1-15c5 3 9 8 11 14 6 5 10 11 16 14 14 5 32 2 47 3 6 0 11 2 14 5 7-3 11-11 11-25 9 11 9 28' +
  '-4 38 0 8-2 13-4 17l5 12-3 24h-11c0-3 2-5 4-6l1-15-11-13c-1 6-5 11-8 14l-2 20h-11c0-3 2-5 4-6l1-15c1-6 1-11 0-16-11 3-23 3-33' +
  ' 0l-1 17 2 20h-11c0-3 2-5 4-6l-3-15-3-14-5 15-1 20h-11c0-3 2-5 4-6l1-15 3-21c-3-5-4-10-3-16-4 0-8-1-11-3l-8-1c-3-1-4-2-4-5z';
export const pies = (klasa, smycz) => html`<svg class="${klasa}" viewBox="0 0 164 120" aria-hidden="true"><path class="siersc" d="${PIES}"/>
  ${smycz && { __html: '<path class="obroza" d="M44 57 55 43"/><path class="smycz" d="M46 57C40 74 34 90 26 102 20 111 12 113.3 0 113.3"/>' }}</svg>`;
