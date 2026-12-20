/* Bladmuziek tekenen uit korte tekst, voor de weekoefeningen.

   Zo schrijf je een melodie:  'c4=1 d4e e4e f4 r | g4h. r'
   - noot + octaaf: c4 = midden-C, c3 = een octaaf lager
   - lengte erachter: niets = kwart (1 tel), e = achtste, h = half, w = heel; een punt maakt hem 1½× zo lang
   - r = rust (met dezelfde lengtes), =1 is de vingerzetting, | is een maatstreep
   - kruis of mol: f#4, bb4. Schrijf altijd wat je speelt; kruisen en mollen die al in de voortekening
     staan, of eerder in de maat, worden vanzelf weggelaten. Een F zonder kruis in G-groot krijgt vanzelf ♮.
   - akkoord: noten met + aan elkaar, lengte aan het eind: c3+e3+g3w */

import { CL } from './noten.js';
import { BASE, lines, clef, note, achtsten, rust, akkoord, voorteken, voortekening, toonAlt } from './notatie.js';

const DUUR = { e: 0.5, '': 1, h: 2, w: 4 };

/* Tekst → { s: laagste stap (null = rust), ss: alle stappen, a: kruis(1)/mol(−1) per stap, d: lengte in tellen, v: vinger }. */
export function leesNoot(t) {
  const m = /^((?:[a-g][#b]?\d\+)*[a-g][#b]?\d|r)([hwe]?)(\.?)(?:=([1-5]))?$/.exec(t);
  if (!m) throw new Error('Onbekende noot: ' + t);
  const ns = m[1] === 'r' ? [] : m[1].split('+').map(p => ({ s: 'cdefgab'.indexOf(p[0]) + 7 * p.slice(-1), a: p[1] === '#' ? 1 : p[1] === 'b' && p.length === 3 ? -1 : 0 }))
    .sort((x, y) => x.s - y.s);
  return { s: ns.length ? ns[0].s : null, ss: ns.map(n => n.s), a: ns.map(n => n.a), d: DUUR[m[2]] * (m[3] ? 1.5 : 1), v: m[4] };
}

/* Tekent noot of akkoord, met de kruisen/mollen/herstellingstekens die nodig zijn. stand = wat er in deze maat al geldt. */
function tekenNoot(x, n, c, base, stand, ka, col) {
  let o = '';
  n.ss.forEach((s, i) => {
    const nu = s in stand ? stand[s] : ka[s % 7];
    if (n.a[i] !== nu) o += voorteken(x - 16, s, n.a[i] || 'n', c, base, col);
    stand[s] = n.a[i];
  });
  return o;
}
export const leesMaten = tekst => tekst.split('|').map(m => m.trim().split(/\s+/).map(leesNoot));

const tekst = (x, y, t, extra = '') => `<text x="${x}" y="${y}" font-size="13" text-anchor="middle" ${extra}>${t}</text>`;
const streep = (x, y1, y2, w = 1) => `<line x1="${x}" x2="${x}" y1="${y1}" y2="${y2}" stroke="var(--ink)" stroke-width="${w}"/>`;

/* Eén oefening: { maat: 3 of 4, rh en/of lh: tekst }. Elke regel heeft vier maten en wordt een eigen <svg>. */
export function tekenOefening(ex, label) {
  const tel = ex.maat || 4, hand = [];
  if (ex.rh) hand.push({ c: 'g', rechts: true, maten: leesMaten(ex.rh) });
  if (ex.lh) hand.push({ c: 'f', rechts: false, maten: leesMaten(ex.lh) });
  const ka = toonAlt(ex.voor), kw = voortekening(0, ex.voor, 'g', BASE).breed;
  const aantal = hand[0].maten.length, alle = hand.flatMap(h => h.maten.flat());
  const snel = alle.some(n => n.d % 1), los = alle.some(n => n.a.some((a, i) => a !== ka[n.ss[i] % 7]));
  const PER = 4, X0 = 70 + kw, BW = ((snel ? 38 : 32) + (los ? 6 : 0)) * 4 / tel, MW = tel * BW + 14, W = X0 + PER * MW + 8;
  let uit = '';
  for (let r = 0; r < aantal; r += PER) {
    const tot = Math.min(aantal, r + PER), eind = X0 + (tot - r) * MW;
    let o = '', hoog = BASE - 66, laag = 0;
    hand.forEach((h, k) => {
      const base = BASE + k * 115, bot = CL[h.c].bot;
      laag = Math.max(laag, base + 14);
      o += lines(6, eind, base) + clef(h.c, 10, base) + voortekening(38, ex.voor, h.c, base).svg;
      if (r === 0) o += [tel, 4].map((t, i) => `<text x="${52 + kw}" y="${base - 21 + i * 20}" font-size="20" font-weight="800" text-anchor="middle" fill="var(--ink)">${t}</text>`).join('');
      for (let m = r; m < tot; m++) {
        const x0 = X0 + (m - r) * MW, ns = h.maten[m], stand = {};
        let b = 0;
        ns.forEach((n, i) => {
          const x = x0 + 14 + b * BW, vorige = ns[i - 1], volgende = ns[i + 1];
          // twee achtsten binnen dezelfde tel krijgen samen een balkje
          const paar = (p, q, start) => p && q && p.d === 0.5 && q.d === 0.5 && p.ss.length === 1 && q.ss.length === 1 && start % 1 === 0;
          if (n.s === null) o += rust(n.d === 4 ? x0 + MW / 2 : x, n.d, base);
          else {
            o += tekenNoot(x, n, h.c, base, stand, ka);
            if (paar(n, volgende, b)) o += achtsten(x, n.s, x + BW / 2, volgende.s, h.c, base);
            else if (n.ss.length > 1) o += akkoord(x, n.ss, n.d, h.c, base);
            else if (!paar(vorige, n, b - 0.5)) o += note(x, n.s, n.d, h.c, base);
            const lo = n.s, hi = n.ss[n.ss.length - 1], op = lo + hi < 2 * (bot + 4) && n.d < 4, neer = lo + hi >= 2 * (bot + 4) && n.d < 4;
            const y = base - (lo - bot) * 5, top = base - (hi - bot) * 5 - (op ? 38 : 8), dal = y + (neer ? 38 : 8);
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

/* Voorbeeld bij de theorie: { c: 'g'/'f', n: noten, lab: namen eronder, paren: true = één naam per twee noten,
   ruim: true = meer ruimte voor lange namen, voor: toonsoort zoals 'G' }. */
export function tekenVoorbeeld(v) {
  const ns = v.n.split(' ').map(leesNoot), bot = CL[v.c].bot, ka = toonAlt(v.voor), vt = voortekening(38, v.voor, v.c, BASE), stand = {};
  const x = i => 92 + vt.breed + (v.paren ? Math.floor(i / 2) * 112 + (i % 2) * 40 : i * (v.ruim ? 104 : 76));
  const W = x(ns.length - 1) + 44;
  let o = lines(6, W - 6, BASE) + clef(v.c, 10, BASE) + vt.svg, hoog = BASE - 66, laag = BASE + 12, vast = false;  // vast = deze noot hangt al aan het vorige balkje
  ns.forEach((n, i) => {
    if (n.s === null) { o += rust(x(i), n.d, BASE); return; }
    const a = ns[i + 1], balkje = p => p && p.s !== null && p.ss.length === 1 && p.d === 0.5;
    o += tekenNoot(x(i), n, v.c, BASE, stand, ka, 'var(--acc)');
    if (balkje(n) && balkje(a) && !vast) { o += achtsten(x(i), n.s, x(i + 1), a.s, v.c, BASE, 'var(--acc)'); vast = true; }
    else if (n.ss.length > 1) o += akkoord(x(i), n.ss, n.d, v.c, BASE, 'var(--acc)');
    else { if (!vast) o += note(x(i), n.s, n.d, v.c, BASE, 'var(--acc)'); vast = false; }
    const lo = n.s, hi = n.ss[n.ss.length - 1], op = lo + hi < 2 * (bot + 4) && n.d < 4;
    hoog = Math.min(hoog, BASE - (hi - bot) * 5 - (op ? 36 : 8));
    laag = Math.max(laag, BASE - (lo - bot) * 5 + (!op && n.d < 4 ? 36 : 8));
  });
  v.lab.forEach((t, i) => { o += tekst(v.paren ? x(i * 2) + 20 : x(i), laag + 16, t, 'fill="var(--ink)"'); });
  return `<svg class="vb" style="max-width:${Math.round(W * 1.1)}px" viewBox="0 ${hoog} ${W} ${laag - hoog + 24}" role="img" aria-label="${v.lab.join(', ')}">${o}</svg>`;
}
