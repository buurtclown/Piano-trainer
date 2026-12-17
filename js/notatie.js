/* Notenschrift tekenen in SVG: balk, sleutel, noot en hulplijnen.
   Elke functie geeft een stukje SVG-tekst terug; de aanroeper zet het in een <svg>. */

import { CL } from './noten.js';

const L = 10;            // afstand tussen twee lijnen van de balk
export const BASE = 85;  // y-positie van de onderste lijn in de trainer

/* y-positie van een stap op een balk waarvan de onderste lijn op `base` ligt. */
const yy = (s, bot, base = BASE) => base - (s - bot) * L / 2;

function head(x, y, dur, col) {
  const fill = dur >= 2 ? 'var(--bg)' : col;
  return `<ellipse cx="${x}" cy="${y}" rx="6.2" ry="4.4" transform="rotate(-20 ${x} ${y})" fill="${fill}" stroke="${col}" stroke-width="${dur >= 2 ? 1.8 : 1}"/>`;
}

function ledgers(x, step, bot, col, base) {
  let o = '';
  const top = bot + 8;
  const lijn = s => `<line x1="${x - 11}" x2="${x + 11}" y1="${yy(s, bot, base)}" y2="${yy(s, bot, base)}" stroke="${col}" stroke-width="1.3"/>`;
  for (let s = bot - 2; s >= step; s -= 2) o += lijn(s);
  for (let s = top + 2; s <= step; s += 2) o += lijn(s);
  return o;
}

/* De vijf lijnen van de balk, van x1 tot x2. */
export function lines(x1, x2, base) {
  let o = '';
  for (let i = 0; i < 5; i++) {
    const y = base - i * L;
    o += `<line x1="${x1}" x2="${x2}" y1="${y}" y2="${y}" stroke="var(--ink)" stroke-width="1"/>`;
  }
  return o;
}

/* Sleutel: c = 'g' (viool) of 'f' (bas). */
export function clef(c, x, base) {
  return c === 'g'
    ? `<text class="mus" x="${x}" y="${base - 10}" font-size="40" fill="var(--ink)">${CL.g.glyph}</text>`
    : `<text class="mus" x="${x}" y="${base - 5}" font-size="40" fill="var(--ink)">${CL.f.glyph}</text>`;
}

/* Voorteken vóór een noot: a = 1 (kruis ♯) of -1 (mol ♭). x = midden van het teken. */
export function voorteken(x, step, a, c, base, col = 'var(--ink)') {
  const y = yy(step, CL[c].bot, base);
  const groot = o => `<g transform="translate(${x} ${y}) scale(1.15) translate(${-x} ${-y})">${o}</g>`;  // iets groter: leesbaar op afstand
  if (a === 1) {
    return groot(`<g stroke="${col}" stroke-linecap="butt">`
      + `<line x1="${x - 2}" x2="${x - 2}" y1="${y - 10}" y2="${y + 12}" stroke-width="1.2"/>`
      + `<line x1="${x + 2}" x2="${x + 2}" y1="${y - 12}" y2="${y + 10}" stroke-width="1.2"/>`
      + `<line x1="${x - 5}" x2="${x + 5}" y1="${y - 2}" y2="${y - 5.5}" stroke-width="2.6"/>`
      + `<line x1="${x - 5}" x2="${x + 5}" y1="${y + 5.5}" y2="${y + 2}" stroke-width="2.6"/></g>`);
  }
  if (a === -1) {
    return groot(`<line x1="${x - 3}" x2="${x - 3}" y1="${y - 17}" y2="${y + 5}" stroke="${col}" stroke-width="1.3"/>`
      + `<path d="M${x - 3} ${y + 5} C${x + 4} ${y + 1} ${x + 8} ${y - 5} ${x + 2} ${y - 6} C${x} ${y - 6.3} ${x - 2} ${y - 5} ${x - 3} ${y - 3} L${x - 3} ${y - 0.5} C${x - 1} ${y - 3.5} ${x + 3.5} ${y - 4} ${x + 1.5} ${y + 0.5} Z" fill="${col}"/>`);
  }
  return '';
}

/* Eén noot. dur = lengte in tellen (1 kwart, 2 half, 4 heel). */
export function note(x, step, dur, c, base, col = 'var(--ink)') {
  const bot = CL[c].bot, y = yy(step, bot, base);
  let o = ledgers(x, step, bot, col, base);
  o += head(x, y, dur, col);
  if (dur < 4) {
    const up = step < bot + 4;
    o += up
      ? `<line x1="${x + 5.6}" x2="${x + 5.6}" y1="${y - 1}" y2="${y - 34}" stroke="${col}" stroke-width="1.3"/>`
      : `<line x1="${x - 5.6}" x2="${x - 5.6}" y1="${y + 1}" y2="${y + 34}" stroke="${col}" stroke-width="1.3"/>`;
  }
  return o;
}
