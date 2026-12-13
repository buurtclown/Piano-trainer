/* Soort "interval": twee noten na elkaar op de balk, jij kiest het interval (level 6).
   Alleen het aantal stappen telt (2 t/m 8), nog niet groot of klein. */

import { BASE, lines, clef, note } from './notatie.js';

const kies = a => a[Math.floor(Math.random() * a.length)];

/* Index = afstand in stappen (1 = secunde ... 7 = octaaf). */
const NAAM = ['', 'secunde', 'terts', 'kwart', 'kwint', 'sext', 'septiem', 'octaaf'];

export const eenheid = 'interval';
export const hint = 'Geheugensteun: lijn → lijn of ruimte → ruimte is oneven (3, 5, 7). Lijn → ruimte is even (2, 4, 6, 8).';

/* Een rij van n vragen. Een vraag = { c: sleutel, s1, s2: stappen, d: afstand }.
   Beide noten liggen binnen het bereik van de notenvoorraad van het level. */
export function maakRonde(lvl, n) {
  const pools = lvl.noten, sleutels = Object.keys(pools), out = [];
  let prev = null;
  while (out.length < n) {
    const c = kies(sleutels), p = pools[c];
    const lo = Math.min(...p), hi = Math.max(...p);
    const d = 1 + Math.floor(Math.random() * 7);   // 1..7 stappen = secunde..octaaf
    const op = Math.random() < .5;
    const starts = [];
    for (let s = lo; s <= hi; s++) { const s2 = op ? s + d : s - d; if (s2 >= lo && s2 <= hi) starts.push(s); }
    if (!starts.length) continue;
    const s1 = kies(starts), s2 = op ? s1 + d : s1 - d;
    const k = c + s1 + '-' + s2;
    if (k === prev) continue;  // niet twee keer dezelfde vraag achter elkaar
    prev = k;
    out.push({ c, s1, s2, d });
  }
  return out;
}

/* Zeven knoppen: 2 t/m 8, met de naam eronder. */
export function knoppen() {
  return NAAM.slice(1).map((nm, k) => `<button data-k="${k}">${k + 2}<small>${nm}</small></button>`).join('');
}

/* Cijfers 2 t/m 8 op het toetsenbord → knopnummer (of -1). */
export const toets = key => { const k = '2345678'.indexOf(key); return key.length === 1 ? k : -1; };

export const teken = (v, col) =>
  lines(12, 208, BASE) + clef(v.c, 16, BASE) + note(100, v.s1, 4, v.c, BASE, col) + note(160, v.s2, 4, v.c, BASE, col);
export const klavier = v => [v.s1, v.s2];
export const juist = v => v.d - 1;

const richting = v => v.s2 > v.s1 ? 'omhoog' : 'omlaag';
export const uitleg = v => `Dat was een ${NAAM[v.d]} (${v.d + 1}) ${richting(v)}`;

/* Voor het resultaatscherm: intervallen tellen per soort en richting, niet per noot. */
export const groep = v => v.d + richting(v);
export const label = v => `${NAAM[v.d]} ${richting(v)}`;
export const zwak = label;
