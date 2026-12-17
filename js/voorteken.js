/* Soort "voorteken": één noot met (vaak) een kruis ♯ of mol ♭ ervoor (level 8).
   Je antwoordt door de juiste toets te tikken op een klavier van één octaaf.
   C♯ en D♭ zijn dezelfde toets, dus allebei goed. */

import { NAMES, DO, CL, WIT, stapMidi } from './noten.js';
import { BASE, lines, clef, note, voorteken } from './notatie.js';
import { gewicht, kiesGewogen } from './geheugen.js';

const kies = a => a[Math.floor(Math.random() * a.length)];

const TEKEN = { 1: '♯', '-1': '♭', 0: '' };

export const vak = 'voorteken';   // naam in het geheugen voor slim herhalen
export const eenheid = 'noot';
export const hint = 'Kruis ♯ = de toets direct rechts (hoger). Mol ♭ = de toets direct links (lager).';
export const ansKlas = 'piano';

/* Geen E♯, B♯, F♭ en C♭: die vallen op een witte toets en zijn zeldzaam. */
const toegestaan = (s, a) => !(a === 1 && [2, 6].includes(s % 7)) && !(a === -1 && [0, 3].includes(s % 7));

/* Een rij van n vragen. Een vraag = { c: sleutel, s: stap, a: 1 / -1 / 0 }.
   Eerst kiezen we kruis/mol/geen (elk even vaak), dan de noot; zwakke noten tot 3× zo vaak. */
export function maakRonde(lvl, n) {
  const out = [];
  let prev = null;
  while (out.length < n) {
    const a = kies([1, -1, 0]), opties = [];
    for (const c in lvl.noten) lvl.noten[c].forEach(s => { if (toegestaan(s, a)) opties.push({ c, s, a }); });
    const v = kiesGewogen(opties, o => gewicht(vak, groep(o)));
    if (groep(v) === prev) continue;  // niet twee keer dezelfde vraag achter elkaar
    prev = groep(v);
    out.push(v);
  }
  return out;
}

/* Naam van een noot met teken, bijv. "F♯" of "fa♯". */
const naam = (v, names) => (names === 'do' ? DO : NAMES)[v.s % 7] + TEKEN[v.a];

/* Plaats van de 12 toetsen (op volgorde C, C♯, D, ... B) in een rooster van 42 kolommen:
   witte toets = 6 kolommen breed, zwarte toets = 4 kolommen, over de naad tussen twee witte. */
const ZWART_NA = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 };  // zwarte toets → witte toets links ervan

export function knoppen(names) {
  const N = names === 'do' ? DO : NAMES, M = names === 'do' ? NAMES : DO;
  let o = '';
  for (let k = 0; k < 12; k++) {
    if (k in ZWART_NA) {
      const w = ZWART_NA[k];
      o += `<button data-k="${k}" style="grid-column:${6 * w + 5} / span 4;grid-row:1" data-zwart>`
        + `${N[w]}♯<small>${N[w + 1]}♭</small></button>`;
    } else {
      const w = WIT.indexOf(k);
      o += `<button data-k="${k}" style="grid-column:${6 * w + 1} / span 6;grid-row:1 / span 2">`
        + `${N[w]}<small>${M[w]}</small></button>`;
    }
  }
  return o;
}

/* Toetsenbord: letter = witte toets, Shift + letter = de zwarte toets rechts ervan (kruis). */
export function toets(key) {
  const w = 'cdefgab'.indexOf(key.toLowerCase());
  if (w < 0 || key.length !== 1) return -1;
  return key === key.toUpperCase() ? (WIT[w] + 1) % 12 : WIT[w];
}

export const teken = (v, col) => lines(12, 208, BASE) + clef(v.c, 16, BASE)
  + voorteken(111, v.s, v.a, v.c, BASE, col) + note(130, v.s, 4, v.c, BASE, col);
export const klavier = v => [{ s: v.s, a: v.a }];
export const juist = v => (WIT[v.s % 7] + v.a + 12) % 12;

/* Microfoon: verwachte pianotoets, en de knop bij een gespeelde toets. */
export const midi = v => stapMidi(v.s, v.a);
export const knopVoorMidi = m => m % 12;
export const toonNaam = v => naam(v, 'abc') + Math.floor(v.s / 7);  // bijv. "B♭4"

export function uitleg(v, names) {
  const n = naam(v, names), letter = naam({ s: v.s, a: 0 }, names);
  if (v.a === 1) return `Dat was een ${n}: de zwarte toets rechts van ${letter}`;
  if (v.a === -1) return `Dat was een ${n}: de zwarte toets links van ${letter}`;
  return `Dat was een ${n}: geen teken, dus de witte toets`;
}

/* Voor het resultaatscherm. */
export const groep = v => v.c + v.s + '/' + v.a;
export const label = v => `${naam(v, 'abc')}${Math.floor(v.s / 7)} (${CL[v.c].name.toLowerCase()})`;
export const zwak = v => `${naam(v, 'abc')}${Math.floor(v.s / 7)} in de ${CL[v.c].name.toLowerCase()}sleutel`;
