/* Bladmuziek tekenen uit korte tekst, voor de weekoefeningen.

   Zo schrijf je een melodie:  'c4=1 d4e e4e f4 r | g4h. r'
   - noot + octaaf: c4 = midden-C, c3 = een octaaf lager
   - lengte erachter: niets = kwart (1 tel), e = achtste, h = half, w = heel; een punt maakt hem 1½× zo lang
   - r = rust (met dezelfde lengtes), =1 is de vingerzetting, | is een maatstreep */

import { CL } from './noten.js';
import { BASE, lines, clef, note, achtsten, rust } from './notatie.js';

const DUUR = { e: 0.5, '': 1, h: 2, w: 4 };

/* Tekst → lijst van { s: stap (null = rust), d: lengte in tellen, v: vinger }. */
export function leesNoot(t) {
  const m = /^(?:([a-g])(\d)|r)([hwe]?)(\.?)(?:=([1-5]))?$/.exec(t);
  if (!m) throw new Error('Onbekende noot: ' + t);
  return { s: m[1] ? 'cdefgab'.indexOf(m[1]) + 7 * m[2] : null, d: DUUR[m[3]] * (m[4] ? 1.5 : 1), v: m[5] };
}
export const leesMaten = tekst => tekst.split('|').map(m => m.trim().split(/\s+/).map(leesNoot));

const tekst = (x, y, t, extra = '') => `<text x="${x}" y="${y}" font-size="13" text-anchor="middle" ${extra}>${t}</text>`;
const streep = (x, y1, y2, w = 1) => `<line x1="${x}" x2="${x}" y1="${y1}" y2="${y2}" stroke="var(--ink)" stroke-width="${w}"/>`;

/* Eén oefening: { maat: 3 of 4, rh en/of lh: tekst }. Elke regel heeft vier maten en wordt een eigen <svg>. */
export function tekenOefening(ex, label) {
  const tel = ex.maat || 4, hand = [];
  if (ex.rh) hand.push({ c: 'g', rechts: true, maten: leesMaten(ex.rh) });
  if (ex.lh) hand.push({ c: 'f', rechts: false, maten: leesMaten(ex.lh) });
  const aantal = hand[0].maten.length, snel = hand.some(h => h.maten.flat().some(n => n.d % 1));
  const PER = 4, X0 = 70, BW = (snel ? 38 : 32) * 4 / tel, MW = tel * BW + 14, W = X0 + PER * MW + 8;
  let uit = '';
  for (let r = 0; r < aantal; r += PER) {
    const tot = Math.min(aantal, r + PER), eind = X0 + (tot - r) * MW;
    let o = '', hoog = BASE - 66, laag = 0;
    hand.forEach((h, k) => {
      const base = BASE + k * 115, bot = CL[h.c].bot;
      laag = Math.max(laag, base + 14);
      o += lines(6, eind, base) + clef(h.c, 10, base);
      if (r === 0) o += [tel, 4].map((t, i) => `<text x="52" y="${base - 21 + i * 20}" font-size="20" font-weight="800" text-anchor="middle" fill="var(--ink)">${t}</text>`).join('');
      for (let m = r; m < tot; m++) {
        const x0 = X0 + (m - r) * MW, ns = h.maten[m];
        let b = 0;
        ns.forEach((n, i) => {
          const x = x0 + 14 + b * BW, vorige = ns[i - 1], volgende = ns[i + 1];
          // twee achtsten binnen dezelfde tel krijgen samen een balkje
          const paar = (p, q, start) => p && q && p.d === 0.5 && q.d === 0.5 && p.s !== null && q.s !== null && start % 1 === 0;
          if (n.s === null) o += rust(n.d === 4 ? x0 + MW / 2 : x, n.d, base);
          else {
            if (paar(n, volgende, b)) o += achtsten(x, n.s, x + BW / 2, volgende.s, h.c, base);
            else if (!paar(vorige, n, b - 0.5)) o += note(x, n.s, n.d, h.c, base);
            const y = base - (n.s - bot) * 5, op = n.s < bot + 4 && n.d < 4, neer = n.s >= bot + 4 && n.d < 4;
            const top = y - (op ? 38 : 6), dal = y + (neer ? 38 : 6);
            hoog = Math.min(hoog, top - 2); laag = Math.max(laag, dal + 4);
            if (n.v) {  // vingerzetting: rechts boven de noot, links eronder
              const vy = h.rechts ? Math.min(base - 46, top - 5) : Math.max(base + 18, dal + 13);
              o += tekst(x, vy, n.v, 'fill="var(--acc)" font-weight="800"');
              hoog = Math.min(hoog, vy - 12); laag = Math.max(laag, vy + 5);
            }
          }
          b += n.d;
        });
      }
    });
    const y1 = BASE - 40, y2 = BASE + (hand.length - 1) * 115;
    for (let m = r + 1; m < tot; m++) o += streep(X0 + (m - r) * MW, y1, y2);
    if (hand.length > 1) o += streep(6, y1, y2);
    o += tot === aantal ? streep(eind - 5, y1, y2) + streep(eind - 1, y1, y2, 3) : streep(eind, y1, y2);
    uit += `<svg class="w" viewBox="0 ${hoog} ${W} ${laag - hoog}" role="img" aria-label="${label}${aantal > PER ? `, regel ${r / PER + 1}` : ''}">${o}</svg>`;
  }
  return uit;
}

/* Voorbeeld bij de theorie: { c: 'g'/'f', n: noten, lab: namen eronder, paren: true = één naam per twee noten }. */
export function tekenVoorbeeld(v) {
  const ns = v.n.split(' ').map(leesNoot), bot = CL[v.c].bot;
  const x = i => 92 + (v.paren ? Math.floor(i / 2) * 112 + (i % 2) * 40 : i * 76);
  const W = x(ns.length - 1) + 44;
  let o = lines(6, W - 6, BASE) + clef(v.c, 10, BASE), hoog = BASE - 66, laag = BASE + 12, vast = false;  // vast = deze noot hangt al aan het vorige balkje
  ns.forEach((n, i) => {
    if (n.s === null) { o += rust(x(i), n.d, BASE); return; }
    const a = ns[i + 1], balkje = p => p && p.s !== null && p.d === 0.5;
    if (balkje(n) && balkje(a) && !vast) { o += achtsten(x(i), n.s, x(i + 1), a.s, v.c, BASE, 'var(--acc)'); vast = true; }
    else { if (!vast) o += note(x(i), n.s, n.d, v.c, BASE, 'var(--acc)'); vast = false; }
    const y = BASE - (n.s - bot) * 5;
    hoog = Math.min(hoog, y - (n.s < bot + 4 && n.d < 4 ? 36 : 8));
    laag = Math.max(laag, y + (n.s >= bot + 4 && n.d < 4 ? 36 : 8));
  });
  v.lab.forEach((t, i) => { o += tekst(v.paren ? x(i * 2) + 20 : x(i), laag + 16, t, 'fill="var(--ink)"'); });
  return `<svg class="vb" style="max-width:${Math.round(W * 1.1)}px" viewBox="0 ${hoog} ${W} ${laag - hoog + 24}" role="img" aria-label="${v.lab.join(', ')}">${o}</svg>`;
}
