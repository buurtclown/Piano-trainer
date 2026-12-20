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
  if (a === 'n') {  // herstellingsteken ♮
    return groot(`<g stroke="${col}">`
      + `<line x1="${x - 3}" x2="${x - 3}" y1="${y - 12}" y2="${y + 5}" stroke-width="1.2"/>`
      + `<line x1="${x + 3}" x2="${x + 3}" y1="${y - 5}" y2="${y + 12}" stroke-width="1.2"/>`
      + `<line x1="${x - 3}" x2="${x + 3}" y1="${y - 2.5}" y2="${y - 5}" stroke-width="2.4"/>`
      + `<line x1="${x - 3}" x2="${x + 3}" y1="${y + 5}" y2="${y + 2.5}" stroke-width="2.4"/></g>`);
  }
  return '';
}

/* Voortekening (toonsoort): aantal kruisen (+) of mollen (−). */
export const TOONSOORT = { C: 0, G: 1, D: 2, F: -1, Bb: -2 };
const KRUIS_PLEK = [38, 35, 39, 36, 33, 37, 34], MOL_PLEK = [34, 37, 33, 36, 32, 35, 31];  // in de vioolsleutel
/* Welke noten (0 = C … 6 = B) standaard een kruis of mol krijgen in deze toonsoort. */
export function toonAlt(toon) {
  const n = TOONSOORT[toon || 'C'], alt = [0, 0, 0, 0, 0, 0, 0];
  (n > 0 ? KRUIS_PLEK : MOL_PLEK).slice(0, Math.abs(n)).forEach(s => { alt[s % 7] = Math.sign(n); });
  return alt;
}
/* Tekent de voortekening vanaf x; geeft { svg, breed } terug. */
export function voortekening(x, toon, c, base) {
  const n = TOONSOORT[toon || 'C'], d = c === 'g' ? 0 : -14;
  const svg = (n > 0 ? KRUIS_PLEK : MOL_PLEK).slice(0, Math.abs(n))
    .map((s, i) => voorteken(x + 4 + i * 10, s + d, Math.sign(n), c, base)).join('');
  return { svg, breed: n ? Math.abs(n) * 10 + 8 : 0 };
}

/* Eén noot. dur = lengte in tellen (0.5 achtste, 1 kwart, 1.5 kwart met punt, 2 half, 3 half met punt, 4 heel).
   steel = false: zonder steel en vlag (voor twee achtsten aan één balkje). */
export function note(x, step, dur, c, base, col = 'var(--ink)', steel = true) {
  const bot = CL[c].bot, y = yy(step, bot, base);
  let o = ledgers(x, step, bot, col, base);
  o += head(x, y, dur, col);
  if (dur === 1.5 || dur === 3) {  // punt: altijd in een ruimte
    o += `<circle cx="${x + 11.5}" cy="${(step - bot) % 2 === 0 ? y - 5 : y}" r="2" fill="${col}"/>`;
  }
  if (dur < 4 && steel) {
    const up = step < bot + 4;
    o += up
      ? `<line x1="${x + 5.6}" x2="${x + 5.6}" y1="${y - 1}" y2="${y - 34}" stroke="${col}" stroke-width="1.3"/>`
      : `<line x1="${x - 5.6}" x2="${x - 5.6}" y1="${y + 1}" y2="${y + 34}" stroke="${col}" stroke-width="1.3"/>`;
    if (dur === 0.5) {  // vlaggetje
      const vx = up ? x + 5.6 : x - 5.6, vy = up ? y - 34 : y + 34, r = up ? 1 : -1;
      o += `<path d="M${vx} ${vy} C${vx + 1} ${vy + 8 * r} ${vx + 10} ${vy + 11 * r} ${vx + 6} ${vy + 22 * r} C${vx + 7} ${vy + 14 * r} ${vx + 3} ${vy + 11 * r} ${vx} ${vy + 9 * r} Z" fill="${col}"/>`;
    }
  }
  return o;
}

/* Twee achtste noten aan één balkje. */
export function achtsten(x1, s1, x2, s2, c, base, col = 'var(--ink)') {
  const bot = CL[c].bot, up = s1 + s2 < 2 * (bot + 4), r = up ? -1 : 1;
  const y1 = yy(s1, bot, base), y2 = yy(s2, bot, base);
  let e1 = y1 + 33 * r, e2 = y2 + 33 * r;              // uiteinden van de stelen
  const ver = up ? Math.min(e1, e2) : Math.max(e1, e2);  // het balkje loopt hooguit licht schuin
  if (Math.abs(e1 - e2) > 6) { if (e1 === ver) e2 = ver - 6 * r; else e1 = ver - 6 * r; }
  const a = x1 - 5.6 * r, b = x2 - 5.6 * r;
  return note(x1, s1, 0.5, c, base, col, false) + note(x2, s2, 0.5, c, base, col, false)
    + `<line x1="${a}" x2="${a}" y1="${y1 + r}" y2="${e1}" stroke="${col}" stroke-width="1.3"/>`
    + `<line x1="${b}" x2="${b}" y1="${y2 + r}" y2="${e2}" stroke="${col}" stroke-width="1.3"/>`
    + `<path d="M${a - .6} ${e1} L${b + .6} ${e2} L${b + .6} ${e2 - 5 * r} L${a - .6} ${e1 - 5 * r} Z" fill="${col}"/>`;
}

/* Rust. dur: 0.5, 1, 2 of 4 tellen. */
export function rust(x, dur, base, col = 'var(--ink)') {
  if (dur === 4) return `<rect x="${x - 7}" y="${base - 30}" width="14" height="5" fill="${col}"/>`;  // hangt aan de vierde lijn
  if (dur === 2) return `<rect x="${x - 7}" y="${base - 25}" width="14" height="5" fill="${col}"/>`;  // ligt op de middelste lijn
  if (dur === 1) return `<path d="M${x - 3} ${base - 35} L${x + 4} ${base - 26} C${x} ${base - 22} ${x} ${base - 20} ${x + 5} ${base - 13} C${x - 1} ${base - 16} ${x - 4} ${base - 12} ${x + 1} ${base - 6} C${x - 9} ${base - 10} ${x - 6} ${base - 18} ${x} ${base - 16} L${x - 5} ${base - 23} C${x - 1} ${base - 27} ${x} ${base - 30} ${x - 3} ${base - 35} Z" fill="${col}"/>`;
  return `<circle cx="${x - 3}" cy="${base - 25}" r="2.6" fill="${col}"/><path d="M${x - 4} ${base - 23} Q${x + 2} ${base - 21} ${x + 5} ${base - 27} L${x} ${base - 9}" fill="none" stroke="${col}" stroke-width="1.5"/>`;
}

/* Akkoord: meerdere noten op één steel (geen secundes). */
export function akkoord(x, stappen, dur, c, base, col = 'var(--ink)') {
  const bot = CL[c].bot, ss = [...stappen].sort((a, b) => a - b), lo = ss[0], hi = ss[ss.length - 1];
  let o = ss.map(s => note(x, s, dur, c, base, col, false)).join('');
  if (dur < 4) {
    o += lo + hi < 2 * (bot + 4)
      ? `<line x1="${x + 5.6}" x2="${x + 5.6}" y1="${yy(lo, bot, base) - 1}" y2="${yy(hi, bot, base) - 34}" stroke="${col}" stroke-width="1.3"/>`
      : `<line x1="${x - 5.6}" x2="${x - 5.6}" y1="${yy(hi, bot, base) + 1}" y2="${yy(lo, bot, base) + 34}" stroke="${col}" stroke-width="1.3"/>`;
  }
  return o;
}
