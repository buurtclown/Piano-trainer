/* Klavier tekenen in SVG, met één of meer toetsen gekleurd. */

/* svg = het <svg>-element; col = kleur.
   hi = wat oplicht (of null): een stap (witte toets), of { s, a } met a = 1 (kruis) / -1 (mol) / 0,
   of een lijst daarvan. */
export function tekenKlavier(svg, hi, col) {
  const W = 20, lo = 14, hiS = 42;
  const wit = [], zwart = [];  // stappen van oplichtende witte toetsen / zwarte toetsen (rechts van die stap)
  (hi == null ? [] : [].concat(hi)).forEach(h => {
    const v = typeof h === 'number' ? { s: h, a: 0 } : h;
    if (v.a === 1) zwart.push(v.s);
    else if (v.a === -1) zwart.push(v.s - 1);
    else wit.push(v.s);
  });
  let w = '', b = '';
  for (let s = lo; s <= hiS; s++) {
    const x = (s - lo) * W;
    const on = wit.includes(s);
    w += `<rect x="${x + .5}" y="0.5" width="${W - 1}" height="88" rx="2" fill="${on ? col : 'var(--key)'}" stroke="#888" stroke-width=".8"/>`;
    if (s % 7 === 0) w += `<text x="${x + W / 2}" y="82" font-size="9" text-anchor="middle" fill="${on ? '#fff' : '#777'}">${s === 28 ? 'mid' : 'C'}</text>`;
    if ([0, 1, 3, 4, 5].includes(s % 7) && s < hiS) b += `<rect x="${x + W * .68}" y="0.5" width="${W * .64}" height="54" rx="1.5" fill="${zwart.includes(s) ? col : 'var(--bkey)'}"/>`;
  }
  svg.innerHTML = w + b;
}
