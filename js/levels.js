/* Levels, de vrijspeelregel en het bijhouden van je voortgang. */

import { POOL } from './noten.js';
import { lees, bewaar } from './opslag.js';

/* Elk level: nummer, naam, soort vraag (noot of interval) en welke noten (per sleutel) erin voorkomen.
   binnenkort = nog niet gebouwd. */
export const LEVELS = [
  { nr: 1, naam: 'Ankernoten viool', soort: 'noot', noten: { g: POOL.g[1] } },
  { nr: 2, naam: 'Ankernoten bas', soort: 'noot', noten: { f: POOL.f[1] } },
  { nr: 3, naam: 'Ankernoten beide', soort: 'noot', noten: { g: POOL.g[1], f: POOL.f[1] } },
  { nr: 4, naam: 'In de balk', soort: 'noot', noten: { g: POOL.g[2], f: POOL.f[2] } },
  { nr: 5, naam: 'Hulplijnen', soort: 'noot', noten: { g: POOL.g[3], f: POOL.f[3] } },
  { nr: 6, naam: 'Intervallen herkennen', soort: 'interval', noten: { g: POOL.g[2], f: POOL.f[2] } },
  { nr: 7, naam: 'Korte frasen (4 noten)', soort: 'frase', noten: { g: POOL.g[2], f: POOL.f[2] } },
  { nr: 8, naam: 'Kruisen en mollen', soort: 'voorteken', noten: { g: POOL.g[2], f: POOL.f[2] } },
];

/* De eis om het volgende level vrij te spelen. */
export const EIS = { pct: 90, tijd: 3.5, rondes: 2 };

const SLEUTEL = 'pt.levels';

/* Voortgang: vrij = hoogste vrije level; reeks = geslaagde rondes achter elkaar op dat level;
   klaar = ook het laatste level is gehaald. */
function voortgang() {
  const v = lees(SLEUTEL, null);
  return {
    vrij: v && v.vrij >= 1 ? Math.min(v.vrij, LEVELS.length) : 1,
    reeks: v && v.reeks >= 0 ? v.reeks : 0,
    klaar: !!(v && v.klaar),
  };
}

export const level = nr => LEVELS[nr - 1];
export const hoogsteVrij = () => voortgang().vrij;
export const isVrij = nr => nr <= voortgang().vrij;
export const speelbaar = nr => isVrij(nr) && !level(nr).binnenkort;

/* Het level dat bij openen klaarstaat: het hoogste vrije level dat al gebouwd is. */
export function standaardLevel() {
  for (let nr = voortgang().vrij; nr >= 1; nr--) if (!level(nr).binnenkort) return nr;
  return 1;
}

/* Hoe een level ervoor staat: 'slot' (nog dicht), 'open' (hier ben je nu) of 'af' (al voorbij). */
export function stand(nr) {
  const v = voortgang();
  if (nr > v.vrij) return 'slot';
  return nr < v.vrij || v.klaar ? 'af' : 'open';
}

/* Eén zin onder de naam van het gekozen level. */
export function uitlegLevel(nr) {
  const v = voortgang(), s = stand(nr), laatste = nr === LEVELS.length;
  if (s === 'slot') return `Nog op slot. Speel eerst level ${v.vrij} uit.`;
  if (s === 'af') return laatste ? 'Uitgespeeld. Alle levels zijn gehaald.' : 'Vrijgespeeld. Hier kun je altijd blijven oefenen.';
  const nog = EIS.rondes - v.reeks;
  return `Nog ${nog} goede ${nog === 1 ? 'ronde' : 'rondes achter elkaar'} ${laatste ? 'en je hebt alles uitgespeeld' : `tot level ${nr + 1}`}`;
}

/* Voldoet een ronde aan de eis? pct en tijd zoals ze op het scherm staan (afgerond). */
export function gehaald(pct, tijd) {
  return pct >= EIS.pct && +tijd.toFixed(1) <= EIS.tijd;  // zelfde afronding als op het scherm
}

/* Verwerk een uitgespeelde ronde. Geeft terug:
   { gehaald, telt (true als het om je hoogste level ging), reeks, nieuwVrij (nummer of null),
     alles (true als je net het laatste level hebt gehaald) } */
export function verwerkRonde(nr, pct, tijd) {
  const v = voortgang();
  const ok = gehaald(pct, tijd);
  const telt = nr === v.vrij && !v.klaar;
  if (!telt) return { gehaald: ok, telt, reeks: 0, nieuwVrij: null, alles: false };
  v.reeks = ok ? v.reeks + 1 : 0;
  let nieuwVrij = null, alles = false;
  if (v.reeks >= EIS.rondes) {
    v.reeks = 0;
    if (nr < LEVELS.length) nieuwVrij = v.vrij = nr + 1;
    else alles = v.klaar = true;
  }
  bewaar(SLEUTEL, v);
  return { gehaald: ok, telt, reeks: v.reeks, nieuwVrij, alles };
}

/* Alle levels vrijgeven (zelf vooruit springen). */
export function alleVrijgeven() {
  bewaar(SLEUTEL, { vrij: LEVELS.length, reeks: 0, klaar: voortgang().klaar });
}
