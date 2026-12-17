/* Soort "noot": één noot op de balk, jij kiest de naam (level 1–5).

   Elke soort (noot, interval, ...) levert dezelfde set functies aan de trainer:
   maakRonde, knoppen, toets, teken, klavier, juist, uitleg, groep, label, zwak. */

import { NAMES, DO, CL, nm, WIT, stapMidi } from './noten.js';
import { BASE, lines, clef, note } from './notatie.js';
import { gewicht, kiesGewogen } from './geheugen.js';

export const vak = 'noot';   // naam in het geheugen voor slim herhalen
export const eenheid = 'noot';
export const hint = '';

/* Een rij van n vragen. Een vraag = { c: sleutel, s: stap }.
   Zwakke noten (slim herhalen) worden tot 3× zo vaak gekozen. */
export function maakRonde(lvl, n) {
  const opties = [];
  for (const c in lvl.noten) lvl.noten[c].forEach(s => opties.push({ c, s }));
  const out = [];
  let prev = null;
  while (out.length < n) {
    const v = kiesGewogen(opties, o => gewicht(vak, groep(o)));
    if (groep(v) === prev && opties.length > 1) continue;  // niet twee keer dezelfde noot achter elkaar
    prev = groep(v);
    out.push({ ...v });
  }
  return out;
}

/* De zeven antwoordknoppen. */
export function knoppen(names) {
  return NAMES.map((n, k) =>
    `<button data-k="${k}">${names === 'do' ? DO[k] : n}<small>${names === 'do' ? n : DO[k]}</small></button>`).join('');
}

/* Toets op het toetsenbord → knopnummer (of -1). */
export const toets = key => 'cdefgab'.indexOf(key.toLowerCase());

export const teken = (v, col) => lines(12, 208, BASE) + clef(v.c, 16, BASE) + note(130, v.s, 4, v.c, BASE, col);
export const klavier = v => [v.s];
export const juist = v => v.s % 7;

/* Microfoon: welke pianotoets verwachten we, en welke knop hoort bij een gespeelde toets (-1 = zwarte toets). */
export const midi = v => stapMidi(v.s);
export const knopVoorMidi = m => WIT.indexOf(m % 12);
export const toonNaam = v => nm(v.s);  // bijv. "G4"
export const uitleg = (v, names) => `Dat was een ${names === 'do' ? DO[v.s % 7] : NAMES[v.s % 7]}`;

/* Voor het resultaatscherm: groep (wat telt als "dezelfde"), korte en lange naam. */
export const groep = v => v.c + v.s;
export const label = v => `${nm(v.s)} (${CL[v.c].name.toLowerCase()})`;
export const zwak = v => `${nm(v.s)} in de ${CL[v.c].name.toLowerCase()}sleutel`;
