/* Klavier tekenen in SVG, met één toets eventueel gekleurd. */

/* svg = het <svg>-element; hi = stap (of lijst van stappen) die oplicht, of null; col = kleur. */
export function tekenKlavier(svg, hi, col) {
  const W = 20, lo = 14, hiS = 42;
  const aan = hi == null ? [] : [].concat(hi);
  let w = '', b = '';
  for (let s = lo; s <= hiS; s++) {
    const x = (s - lo) * W;
    const on = aan.includes(s);
    w += `<rect x="${x + .5}" y="0.5" width="${W - 1}" height="88" rx="2" fill="${on ? col : 'var(--key)'}" stroke="#888" stroke-width=".8"/>`;
    if (s % 7 === 0) w += `<text x="${x + W / 2}" y="82" font-size="9" text-anchor="middle" fill="${on ? '#fff' : '#777'}">${s === 28 ? 'mid' : 'C'}</text>`;
    if ([0, 1, 3, 4, 5].includes(s % 7) && s < hiS) b += `<rect x="${x + W * .68}" y="0.5" width="${W * .64}" height="54" rx="1.5" fill="var(--bkey)"/>`;
  }
  svg.innerHTML = w + b;
}
