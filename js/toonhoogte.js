/* Toonhoogte herkennen in een stukje geluid, met de YIN-methode
   (de Cheveigné & Kawahara, 2002). Werkt voor losse noten, niet voor akkoorden.

   Het idee: een toon herhaalt zich elke "periode". We zoeken de kleinste verschuiving
   waarbij het geluid bijna gelijk is aan zichzelf; daaruit volgt de frequentie. */

const DREMPEL = 0.15;  // hoe streng: lager = strenger (minder valse noten, soms geen antwoord)

/* buf = Float32Array met geluid; sr = samples per seconde; lo/hi = zoekbereik in Hz.
   Geeft { freq, zeker } terug (zeker 0..1), of null als er geen duidelijke toon is. */
export function zoekToon(buf, sr, lo = 55, hi = 1400) {
  const tauMin = Math.floor(sr / hi), tauMax = Math.min(Math.ceil(sr / lo), Math.floor(buf.length / 2));
  const W = buf.length - tauMax;
  const d = new Float32Array(tauMax + 1);

  // 1. verschil tussen het geluid en een verschoven kopie
  for (let tau = 1; tau <= tauMax; tau++) {
    let som = 0;
    for (let i = 0; i < W; i++) { const x = buf[i] - buf[i + tau]; som += x * x; }
    d[tau] = som;
  }
  // 2. "genormaliseerd": zo is een waarde dicht bij 0 een goede kandidaat
  d[0] = 1;
  let lopend = 0;
  for (let tau = 1; tau <= tauMax; tau++) {
    lopend += d[tau];
    d[tau] = lopend ? d[tau] * tau / lopend : 1;
  }
  // 3. eerste dal onder de drempel (voorkomt dat we een octaaf te laag uitkomen)
  let tau = -1;
  for (let t = Math.max(2, tauMin); t < tauMax; t++) {
    if (d[t] < DREMPEL) {
      while (t + 1 < tauMax && d[t + 1] < d[t]) t++;
      tau = t;
      break;
    }
  }
  if (tau < 0) return null;
  // 4. tussen twee samples in schatten, voor meer precisie
  const a = d[tau - 1], b = d[tau], c = d[tau + 1];
  const deler = a + c - 2 * b;
  const beter = deler ? tau + (a - c) / (2 * deler) : tau;
  return { freq: sr / beter, zeker: 1 - b };
}

/* Frequentie → MIDI-nummer (60 = midden-C, 69 = A4 = 440 Hz) en afwijking in cent. */
export function naarMidi(freq) {
  const m = 69 + 12 * Math.log2(freq / 440), r = Math.round(m);
  return { midi: r, cent: Math.round((m - r) * 100) };
}

const NAAM = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
/* MIDI-nummer → naam met octaaf, bijv. 60 → "C4", 70 → "A♯4". */
export const midiNaam = m => NAAM[m % 12] + (Math.floor(m / 12) - 1);
