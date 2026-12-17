/* Muziekkennis: notennamen, sleutels en welke noten bij welk niveau horen.

   Een noot is een "stap"-getal: elke witte toets is één stap.
   Stap 0 = C0, stap 7 = C1, ... stap 28 = midden-C (C4). */

export const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
export const DO = ['do', 're', 'mi', 'fa', 'sol', 'la', 'si'];

/* Per sleutel: bot = de stap op de onderste lijn van de balk. */
export const CL = {
  g: { bot: 30, glyph: '\u{1D11E}', name: 'Viool' },
  f: { bot: 18, glyph: '\u{1D122}', name: 'Bas' },
};

/* Notenvoorraad per sleutel en niveau (1 ankernoten, 2 in de balk, 3 hulplijnen). */
export const POOL = {
  g: { 1: [28, 32, 35, 38, 39], 2: [28, 30, 31, 32, 33, 34, 35, 36, 37, 38], 3: [] },
  f: { 1: [17, 18, 21, 24, 28], 2: [18, 19, 20, 21, 22, 23, 24, 25, 26, 28], 3: [] },
};
for (let s = 26; s <= 42; s++) POOL.g[3].push(s);
for (let s = 14; s <= 30; s++) POOL.f[3].push(s);

/* Halve tonen boven C van elke witte toets (C D E F G A B). */
export const WIT = [0, 2, 4, 5, 7, 9, 11];

/* Stap (+ eventueel kruis 1 / mol -1) → MIDI-nummer van de pianotoets. Stap 28 (C4) = 60. */
export const stapMidi = (s, a = 0) => 12 * (Math.floor(s / 7) + 1) + WIT[s % 7] + a;

/* Naam met octaaf, bijv. 28 → "C4". */
export const nm = s => NAMES[s % 7] + Math.floor(s / 7);
