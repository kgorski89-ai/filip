// Wspólne części formularzy: odczyt pól, sprawdzanie i komunikaty o błędach.
import { dzis } from './dane.js';
import { dodajDni, jestDniem } from './logika.js';
import { bladOkna } from './okno.js';

/** Pomyłka w formularzu. Jej treść widać w oknie, a okno zostaje otwarte. */
export class Blad extends Error {}
export const tekst = v => String(v ?? '').trim().replace(/\s+/g, ' ');
export const notatkaZ = (f, pole) => String(f.get(pole) ?? '').replace(/\r\n?/g, '\n').trim();

export function dzienZ(f, brak = 'Wybierz dzień.') {
  const kiedy = f.get('kiedy') ?? 'inny', data = kiedy === 'dzis' ? dzis() : kiedy === 'wczoraj' ? dodajDni(dzis(), -1) : f.get('data');
  if (!jestDniem(data)) throw new Blad(brak);
  if (data > dzis()) throw new Blad('Ten dzień jest w przyszłości.');
  return data;
}

/** „formularze” to funkcje o nazwach z atrybutu data-form. */
export async function wyslijFormularz(form, formularze) {
  try { await formularze[form.dataset.form]?.(new FormData(form), form.dataset); }
  catch (e) { if (!(e instanceof Blad)) throw e; bladOkna(e.message); }
}
