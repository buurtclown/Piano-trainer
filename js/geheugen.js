/* Slim herhalen: per noot (of interval) onthouden hoe vaak je hem fout hebt en hoe snel je bent.
   Zwakke noten krijgen een hoger "gewicht" en komen tot 3× zo vaak voor.

   Opslag (pt.geheugen): { vak: { groep: { f: foutkans 0..1, t: gem. tijd in s, n: aantal } } }
   vak = 'noot' (level 1–5 en 7), 'interval' (6) of 'voorteken' (8).
   f en t zijn "lopende gemiddelden": vooral je laatste ±10 antwoorden tellen. */

import { lees, bewaar } from './opslag.js';

const SLEUTEL = 'pt.geheugen';
const A = 0.2;         // hoe zwaar het nieuwste antwoord meetelt (0,2 ≈ laatste 10 antwoorden)
const MAX_T = 10;      // langer nadenken dan 10 s telt als 10 s (bijv. even weg geweest)
const ZWAK = 1.5;      // vanaf dit gewicht noemen we een noot "komt vaker terug"

let data = lees(SLEUTEL, {}) || {};

/* Verwerk één antwoord. */
export function onthoud(vak, groep, ok, dt) {
  const v = data[vak] || (data[vak] = {});
  const t = Math.min(dt, MAX_T), e = v[groep];
  if (!e) v[groep] = { f: ok ? 0 : A, t, n: 1 };
  else {
    e.f = (1 - A) * e.f + A * (ok ? 0 : 1);
    e.t = (1 - A) * e.t + A * t;
    e.n++;
  }
  bewaar(SLEUTEL, data);
}

/* Gewicht 1 (normaal) tot 3 (3× zo vaak).
   Foutkans 20% → +1, 40% → +2. Gemiddeld 4 s → +1, 5,5 s → +2. */
export function gewicht(vak, groep) {
  const e = data[vak] && data[vak][groep];
  if (!e) return 1;
  const extra = e.f * 5 + Math.max(0, (e.t - 2.5) / 1.5);
  return 1 + Math.min(2, extra);
}

export const isZwak = (vak, groep) => gewicht(vak, groep) >= ZWAK;

/* Kies één element uit een lijst, met kans naar verhouding van gewicht(element). */
export function kiesGewogen(lijst, gw) {
  const w = lijst.map(gw), som = w.reduce((a, b) => a + b, 0);
  let r = Math.random() * som;
  for (let i = 0; i < lijst.length; i++) { r -= w[i]; if (r < 0) return lijst[i]; }
  return lijst[lijst.length - 1];
}

/* Alles vergeten (voor tests of als je opnieuw wilt beginnen). */
export function wis() {
  data = {};
  bewaar(SLEUTEL, data);
}
