/* Resultaatscherm: de noten om te oefenen, getekend op een notenbalk (één balk per sleutel). */

import { NAMES, DO, CL } from './noten.js';
import { BASE, lines, clef, note, voorteken } from './notatie.js';

const TEKEN = { 1: '♯', '-1': '♭' };

/* items = [{ v: { c, s, a? }, reden: "2× fout" of "trager", fout: true/false }]; names = 'abc' of 'do'. */
export function oefenbalk(items, names) {
  const N = names === 'do' ? DO : NAMES, B = 430;
  return ['g', 'f'].map(c => {
    const rij = items.filter(it => it.v.c === c).sort((a, b) => a.v.s - b.v.s);
    if (!rij.length) return '';
    const namen = rij.map(it => N[it.v.s % 7] + (TEKEN[it.v.a] || '') + Math.floor(it.v.s / 7));
    let o = lines(6, B - 6, BASE) + clef(c, 14, BASE);
    rij.forEach((it, i) => {
      const x = 92 + i * 62, kleur = it.fout ? 'var(--acc)' : 'var(--ink)';
      o += voorteken(x - 18, it.v.s, it.v.a || 0, c, BASE, kleur) + note(x, it.v.s, 4, c, BASE, kleur)
        + `<text x="${x}" y="132" text-anchor="middle" font-size="16" font-weight="800" fill="${kleur}">${namen[i]}</text>`
        + `<text x="${x}" y="149" text-anchor="middle" font-size="12" fill="var(--soft)">${it.reden}</text>`;
    });
    const tekst = `${CL[c].name}sleutel: ` + rij.map((it, i) => `${namen[i]}, ${it.reden}`).join('; ');
    return `<svg viewBox="0 12 ${B} 144" role="img" aria-label="${tekst}">${o}</svg>`;
  }).join('');
}
