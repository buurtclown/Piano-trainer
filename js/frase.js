/* Soort "frase": één maat met vier kwartnoten, jij benoemt ze van links naar rechts (level 7).
   Eén vraag (frase) heeft vier antwoorden; elk antwoord telt als één noot. */

import { NAMES, DO } from './noten.js';
import { BASE, lines, clef, note } from './notatie.js';
import * as noot from './noot.js';

const kies = a => a[Math.floor(Math.random() * a.length)];
const X = [92, 122, 152, 182];  // x-positie van de vier noten

export const eenheid = 'noot';
export const hint = '';
export const delen = () => 4;

/* De noot die bij antwoord j hoort, in de vorm die noot.js begrijpt. */
export const item = (v, j) => ({ c: v.c, s: v.s[j] });

/* Melodie-achtige frase: vooral stappen en tertsen, soms een kwart of kwint, binnen [lo, hi]. */
const SPRONG = [1, 1, 1, 1, 1, 2, 2, 2, 3, 4];  // kans: secunde 50%, terts 30%, kwart 10%, kwint 10%
function maakFrase(c, lo, hi) {
  for (;;) {
    const s = [lo + Math.floor(Math.random() * (hi - lo + 1))];
    let op = Math.random() < .5;
    for (let k = 1; k < 4; k++) {
      const d = kies(SPRONG);
      if (Math.random() < .35) op = !op;            // af en toe van richting wisselen
      let n = op ? s[k - 1] + d : s[k - 1] - d;
      if (n < lo || n > hi) { op = !op; n = op ? s[k - 1] + d : s[k - 1] - d; }
      s.push(n);
    }
    if (s.every(n => n >= lo && n <= hi)) return { c, s };
  }
}

/* Een ronde van n noten = n/4 frasen (naar boven afgerond). */
export function maakRonde(lvl, n) {
  const pools = lvl.noten, sleutels = Object.keys(pools), out = [];
  while (out.length < Math.ceil(n / 4)) {
    const c = kies(sleutels), p = pools[c];
    out.push(maakFrase(c, Math.min(...p), Math.max(...p)));
  }
  return out;
}

/* Teken de maat. stand = { j: noot die aan de beurt is, uitslag: [true/false per beantwoorde noot], names }. */
export function teken(v, col, stand = { j: 0, uitslag: [], names: 'abc' }) {
  let o = lines(12, 208, BASE) + clef(v.c, 16, BASE);
  o += `<text x="56" y="${BASE - 21}" font-size="19" font-weight="800" text-anchor="middle" fill="var(--ink)">4</text>`
     + `<text x="56" y="${BASE - 1}" font-size="19" font-weight="800" text-anchor="middle" fill="var(--ink)">4</text>`;
  v.s.forEach((s, k) => {
    const u = stand.uitslag[k];
    const kleur = u === true ? 'var(--ok)' : u === false ? 'var(--acc)' : 'var(--ink)';
    o += note(X[k], s, 1, v.c, BASE, kleur);
    if (u === false) {  // juiste naam onder een foute noot
      const naam = stand.names === 'do' ? DO[s % 7] : NAMES[s % 7];
      o += `<text x="${X[k]}" y="124" font-size="12" font-weight="800" text-anchor="middle" fill="var(--acc)">${naam}</text>`;
    }
  });
  if (stand.j < 4) {  // pijltje boven de noot die aan de beurt is
    const x = X[stand.j];
    o += `<path d="M${x - 6} 8 L${x + 6} 8 L${x} 17 Z" fill="var(--acc)"/>`;
  }
  o += `<line x1="208" x2="208" y1="${BASE - 40}" y2="${BASE}" stroke="var(--ink)"/>`;
  return o;
}

/* Alles per noot werkt zoals bij level 1–5 (de trainer geeft hier het item van antwoord j door). */
export const { vak, midi, knopVoorMidi, toonNaam, knoppen, toets, klavier, juist, uitleg, groep, label, zwak } = noot;
