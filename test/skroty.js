// SHA-256 i HMAC bez czekania, bo skrypt Google liczy je od razu, a przeglądarka tylko asynchronicznie.
const pierwsze = [];
for (let n = 2; pierwsze.length < 64; n++) if (pierwsze.every(p => n % p)) pierwsze.push(n);
const ulamek = x => Math.floor((x - Math.floor(x)) * 2 ** 32);
const K = pierwsze.map(p => ulamek(Math.cbrt(p))), H = pierwsze.slice(0, 8).map(p => ulamek(Math.sqrt(p)));
const naBajty = t => (typeof t === 'string' ? new TextEncoder().encode(t) : Uint8Array.from(t));
const obrot = (x, ile) => (x >>> ile) | (x << (32 - ile));

export function sha256(tresc) {
  const t = naBajty(tresc), b = new Uint8Array(Math.ceil((t.length + 9) / 64) * 64), widok = new DataView(b.buffer), h = [...H];
  b.set(t); b[t.length] = 128;
  widok.setUint32(b.length - 4, t.length * 8);
  for (let od = 0; od < b.length; od += 64) {
    const w = Array.from({ length: 16 }, (_, i) => widok.getUint32(od + i * 4));
    for (let i = 16; i < 64; i++) {
      const s0 = obrot(w[i - 15], 7) ^ obrot(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = obrot(w[i - 2], 17) ^ obrot(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, bb, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = hh + (obrot(e, 6) ^ obrot(e, 11) ^ obrot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i];
      const t2 = (obrot(a, 2) ^ obrot(a, 13) ^ obrot(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c));
      [a, bb, c, d, e, f, g, hh] = [(t1 + t2) >>> 0, a, bb, c, (d + t1) >>> 0, e, f, g];
    }
    [a, bb, c, d, e, f, g, hh].forEach((x, i) => { h[i] = (h[i] + x) >>> 0; });
  }
  return Uint8Array.from(h.flatMap(x => [x >>> 24, (x >>> 16) & 255, (x >>> 8) & 255, x & 255]));
}

export function hmac256(tresc, klucz) {
  const k = new Uint8Array(64), surowy = naBajty(klucz);
  k.set(surowy.length > 64 ? sha256(surowy) : surowy);
  return sha256([...k.map(x => x ^ 0x5c), ...sha256([...k.map(x => x ^ 0x36), ...naBajty(tresc)])]);
}
