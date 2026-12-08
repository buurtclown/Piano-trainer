/* Het weekblad: de ankernoten en de zes van-blad-oefeningen. */

import { lines, clef, note } from './notatie.js';

const $ = id => document.getElementById(id);

/* Oefeningen. n / rh / lh = rij van [stap, lengte in tellen]; f = vingerzetting eerste noot. */
const EX = [
  { t: 'Oefening 1 · rechterhand, stappen', sub: 'Duim (1) op midden-C.', c: 'g', f: 1, n: [[28, 1], [29, 1], [30, 1], [31, 1], [32, 2], [30, 2], [31, 1], [30, 1], [29, 1], [30, 1], [28, 4]] },
  { t: 'Oefening 2 · rechterhand, sprongen', sub: 'Zelfde positie. Lijn → lijn is een sprong.', c: 'g', f: 1, n: [[28, 1], [30, 1], [32, 1], [30, 1], [28, 2], [29, 2], [30, 1], [32, 1], [31, 1], [29, 1], [28, 4]] },
  { t: 'Oefening 3 · linkerhand, stappen', sub: 'Pink (5) op C3: de tweede ruimte van onderen in de bassleutel.', c: 'f', f: 5, n: [[21, 1], [22, 1], [23, 1], [24, 1], [25, 2], [24, 2], [23, 1], [22, 1], [21, 1], [22, 1], [21, 4]] },
  { t: 'Oefening 4 · linkerhand, sprongen', sub: 'Zelfde positie, pink op C3.', c: 'f', f: 5, n: [[21, 1], [23, 1], [25, 1], [23, 1], [24, 2], [22, 2], [23, 1], [21, 1], [22, 1], [25, 1], [21, 4]] },
  { t: 'Oefening 5 · rechterhand, nieuwe positie', sub: 'Duim (1) op G, de tweede lijn. Ankernoot!', c: 'g', f: 1, n: [[32, 1], [33, 1], [34, 1], [35, 1], [36, 2], [34, 2], [35, 1], [33, 1], [34, 1], [33, 1], [32, 4]] },
  { t: 'Oefening 6 · handen samen', sub: 'Rechts duim op C, links pink op C3, de G links met je duim. Eerst handen apart.', gs: 1,
    rh: [[30, 1], [29, 1], [28, 1], [29, 1], [30, 1], [30, 1], [30, 2], [29, 1], [29, 1], [30, 1], [29, 1], [28, 4]],
    lh: [[21, 4], [21, 4], [25, 4], [21, 4]], f: 3 },
];

/* Tekent één oefening als SVG (gs = twee balken, handen samen). */
function piece(ex) {
  const BW = 34, X0 = 74, beats = ex.gs ? 16 : ex.n.reduce((a, x) => a + x[1], 0), W = X0 + beats * BW + 8;
  const staves = ex.gs ? [['g', ex.rh, 85], ['f', ex.lh, 195]] : [[ex.c, ex.n, 85]], H = ex.gs ? 240 : 125;
  let o = '';
  staves.forEach(([c, ns, base]) => {
    o += lines(6, W - 4, base) + clef(c, 10, base);
    o += `<text x="52" y="${base - 21}" font-size="19" font-weight="800" text-anchor="middle" fill="var(--ink)">4</text><text x="52" y="${base - 1}" font-size="19" font-weight="800" text-anchor="middle" fill="var(--ink)">4</text>`;
    let b = 0;
    ns.forEach(([s, d], k) => {
      const x = X0 + b * BW + 12;
      o += note(x, s, d, c, base);
      const fg = ex.gs ? (c === 'g' ? 3 : 5) : ex.f;
      if (k === 0) {
        const up = c === 'g';
        o += `<text x="${x}" y="${up ? base - 48 : base + 26}" font-size="12" text-anchor="middle" fill="var(--acc)" font-weight="800">${fg}</text>`;
      }
      b += d;
    });
    for (let m = 4; m < beats; m += 4) {
      const x = X0 + m * BW - 4;
      o += `<line x1="${x}" x2="${x}" y1="${base - 40}" y2="${base}" stroke="var(--ink)"/>`;
    }
    o += `<line x1="${W - 9}" x2="${W - 9}" y1="${base - 40}" y2="${base}" stroke="var(--ink)"/><line x1="${W - 5}" x2="${W - 5}" y1="${base - 40}" y2="${base}" stroke="var(--ink)" stroke-width="3"/>`;
  });
  if (ex.gs) o += `<line x1="6" x2="6" y1="45" y2="195" stroke="var(--ink)"/>`;
  return `<svg class="w" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ex.t}">${o}</svg>`;
}

/* Het plaatje met de ankernoten in beide sleutels. */
function anchors() {
  const g = [[28, 'midden-C'], [32, 'G'], [35, 'C'], [38, 'F'], [39, 'G']];
  const f = [[17, 'F'], [18, 'G'], [21, 'C'], [24, 'F'], [28, 'midden-C']];
  const W = 620;
  let o = '';
  [['g', g, 85, 10], ['f', f, 85, 320]].forEach(([c, ns, base, x0]) => {
    o += lines(x0, x0 + 290, base) + clef(c, x0 + 4, base);
    ns.forEach(([s, lab], k) => {
      const x = x0 + 80 + k * 46;
      o += note(x, s, 4, c, base, 'var(--acc)');
      o += `<text x="${x}" y="125" font-size="12" text-anchor="middle" fill="var(--ink)">${lab}</text>`;
    });
  });
  const sv = $('anchors');
  sv.setAttribute('viewBox', `0 0 ${W} 135`);
  sv.innerHTML = o;
}

export function tekenWeekblad() {
  $('exs').innerHTML = EX.map(ex =>
    `<div class="card ex"><b>${ex.t}</b><p class="muted" style="font-size:14px">${ex.sub}</p><div class="scroll">${piece(ex)}</div></div>`).join('');
  anchors();
}
