/* De oefenronde: instellingen, vraag tonen, antwoord controleren, tijd meten, resultaat.
   Wat er precies gevraagd wordt (een noot, een interval, ...) regelt de "soort" van het level. */

import { tekenKlavier } from './klavier.js';
import { lines, clef, note } from './notatie.js';
import * as noot from './noot.js';
import * as interval from './interval.js';
import * as frase from './frase.js';
import * as voorteken from './voorteken.js';
import { lees, bewaar } from './opslag.js';
import { onthoud, isZwak } from './geheugen.js';
import { startMicrofoon, stopMicrofoon, microfoonAan } from './microfoon.js';
import { midiNaam } from './toonhoogte.js';
import { oefenbalk } from './oefenbalk.js';
import { LEVELS, EIS, level, speelbaar, standaardLevel, stand, uitlegLevel, hoogsteVrij, verwerkRonde, alleVrijgeven } from './levels.js';

const $ = id => document.getElementById(id);
const fmt = x => x.toFixed(1).replace('.', ',') + ' s';

/* Instellingen: level, aantal noten, naamgeving. Het level wordt niet bewaard:
   bij openen staat altijd je hoogste vrije level klaar. */
const st = { level: 1, n: '30', names: 'abc', mode: 'tik' };  // mode: 'tik' of 'mic' (piano spelen)

const SOORTEN = { noot, interval, frase, voorteken };
let soort = noot;    // soort van de lopende ronde

/* Stand van de lopende ronde. */
let q = [];          // de rij vragen van deze ronde
let qStart = 0;      // aantal vragen bij de start (voor het maximum aan herhalingen)
let i = 0;           // welke vraag nu aan de beurt is
let j = 0;           // welk antwoord binnen de vraag (bij een frase: noot 0..3)
let uitslag = [];    // goed/fout per antwoord binnen de huidige vraag
let t0 = 0;          // moment waarop de huidige vraag verscheen (of het vorige antwoord gegeven werd)
let res = [];        // antwoorden tot nu toe
let locked = false;  // true tussen antwoord en volgende vraag
let lieverTik = false;  // bij piano spelen: toch de antwoordknoppen tonen
let micStuk = false;   // microfoon lukte niet: dan komen de knoppen vanzelf terug
let micBezig = false;  // microfoon wordt aangezet (wachten op toestemming)
let lastLine = '';   // regel voor "Kopieer voor oefenlog"
let rondeNr = 0;     // telt op bij elke nieuwe ronde (of bij weggaan), zodat een oude wachttijd niets meer doet

/* Hoeveel antwoorden een vraag heeft, en het deel dat bij antwoord j hoort. */
const delen = it => soort.delen ? soort.delen(it) : 1;
const deel = (it, j) => soort.item ? soort.item(it, j) : it;

/* ---- instellingen ---- */
function drawSeg() {
  document.querySelectorAll('.seg[data-k]').forEach(g =>
    g.querySelectorAll('button').forEach(b =>
      b.setAttribute('aria-pressed', st[g.dataset.k] === b.dataset.v)));
}

function setLabel() {
  return `L${st.level} · ${level(st.level).naam}`;
}

/* ---- levelkeuze: de acht levels als toonladder van C tot C ----
   dichte noot = vrijgespeeld, open noot = nog te doen, grijs = op slot, rood = gekozen. */
function drawLevels() {
  const X = 620, BALK = 80, x = i => 122 + i * 64;
  let svg = lines(6, 614, BALK) + clef('g', 18, BALK), knoppen = '';
  LEVELS.forEach((l, i) => {
    const s = stand(l.nr), gekozen = st.level === l.nr;
    const kleur = gekozen ? 'var(--acc)' : s === 'slot' ? 'var(--slot)' : 'var(--ink)';
    svg += note(x(i), 28 + i, s === 'af' ? 1 : 2, 'g', BALK, kleur)
      + (gekozen ? `<circle cx="${x(i)}" cy="127" r="13" fill="var(--acc)"/>` : '')
      + `<text x="${x(i)}" y="132.5" text-anchor="middle" font-size="15" font-weight="${gekozen ? 800 : 600}" fill="${gekozen ? '#fff' : s === 'slot' ? 'var(--soft)' : 'var(--ink)'}">${l.nr}</text>`;
    const woord = { slot: 'op slot', open: 'mee bezig', af: 'vrijgespeeld' }[s];
    knoppen += `<button data-nr="${l.nr}" aria-pressed="${gekozen}" aria-label="Level ${l.nr}, ${l.naam}, ${woord}" style="left:${(x(i) - 32) / X * 100}%;width:${64 / X * 100}%"></button>`;
  });
  $('levels').innerHTML = `<svg viewBox="0 14 ${X} 130" aria-hidden="true">${svg}</svg>${knoppen}`;
  const s = stand(st.level);
  $('lnaam').textContent = level(st.level).naam;
  $('luitleg').textContent = uitlegLevel(st.level);
  $('leis').textContent = s === 'open' ? `Goed is: minstens ${EIS.pct}% en gemiddeld hooguit ${String(EIS.tijd).replace('.', ',')} s` : '';
  $('start').disabled = !speelbaar(st.level);
  $('allesvrij').hidden = hoogsteVrij() >= LEVELS.length;
  tekenSamenvatting();
}

/* De instellingen in één regel, bijv. "20 noten · piano spelen · C D E". */
function tekenSamenvatting() {
  const piano = st.mode === 'mic' && !!SOORTEN[level(st.level).soort].midi;
  $('samenvatting').textContent = [`${st.n} ${SOORTEN[level(st.level).soort].eenheid === 'interval' ? 'intervallen' : 'noten'}`,
    piano ? 'piano spelen' : 'tikken', st.names === 'do' ? 'do re mi' : 'C D E'].join(' · ');
}

/* ---- ronde ---- */
function tekenBalk(it, col) {
  $('staff').innerHTML = soort.teken(it, col, { j, uitslag, names: st.names });
}

function show() {
  const it = q[i];
  locked = false;
  j = 0;
  uitslag = [];
  $('cnt').textContent = `${i + 1} / ${q.length}`;
  $('prog').style.width = (i / q.length * 100) + '%';
  tekenBalk(it);
  $('fb').textContent = '';
  $('fb').className = 'fb';
  document.querySelectorAll('#ans button').forEach(b => b.className = '');
  $('kb').classList.remove('toon');
  tekenKlavier($('kb'), null);
  t0 = performance.now();
}

/* k = gekozen knop (-1 = geen knop, bijv. een zwarte toets gespeeld bij level 1–5).
   fout = tekst als de microfoon een verkeerde toets hoorde (dan is het altijd fout, ook bij de juiste letter). */
function answer(k, fout = '') {
  if (locked || !$('run').offsetParent) return;
  const it = q[i], n = delen(it), d = deel(it, j);
  const nu = performance.now(), dt = (nu - t0) / 1000, goedK = soort.juist(d), ok = !fout && k === goedK;
  res.push({ v: d, ok, dt });
  onthoud(soort.vak, soort.groep(d), ok, dt);  // slim herhalen
  uitslag[j] = ok;
  j++;
  const klaar = j >= n;  // alle antwoorden van deze vraag gegeven?
  if (klaar) locked = true;
  else t0 = nu;          // volgende noot van de frase: tijd loopt vanaf nu

  document.querySelectorAll('#ans button').forEach(b => b.className = '');
  const btn = $('ans').children[k], right = $('ans').children[goedK];
  if (ok) {
    btn.className = 'ok';
    $('fb').textContent = 'Goed';
    $('fb').className = 'fb ok';
    tekenKlavier($('kb'), soort.klavier(d), 'var(--ok)');
  } else {
    if (btn && k !== goedK) btn.className = 'no';
    right.className = 'ok';
    $('fb').textContent = fout || soort.uitleg(d, st.names);
    $('fb').className = 'fb no';
    tekenKlavier($('kb'), soort.klavier(d), 'var(--ok)');  // de juiste toets
  }
  $('kb').classList.toggle('toon', !ok);  // het kleine klavier helpt alleen na een fout
  // bij één antwoord per vraag kleurt de noot groen of rood; bij een frase kleurt elke noot apart
  tekenBalk(it, n === 1 ? (ok ? 'var(--ok)' : 'var(--acc)') : undefined);
  if (!klaar) return;

  const allesGoed = uitslag.every(Boolean);
  // foute vraag komt een paar beurten later nog eens terug (max. ongeveer 10 extra antwoorden per ronde)
  if (!allesGoed && q.length < qStart + Math.ceil(10 / n)) q.splice(Math.min(i + 4, q.length), 0, { ...it });
  const wacht = n === 1 ? (ok ? 550 : 1600) : (allesGoed ? 900 : 1800);
  const deze = rondeNr;
  setTimeout(() => { if (deze !== rondeNr) return; i++; i >= q.length ? finish(true) : show(); }, wacht);
}

/* ---- piano spelen (microfoon) ---- */
const micKan = () => st.mode === 'mic' && !!soort.midi;  // level 6 (intervallen) blijft tikken

/* Speel je op de piano, dan zijn de antwoordknoppen weg, tenzij je liever tikt of de microfoon niet werkt. */
function toonKnoppen() {
  const piano = micKan() && !micStuk;
  $('ans').hidden = piano && !lieverTik;
  $('tikken').hidden = !piano;
  $('tikken').textContent = lieverTik ? 'Knoppen verbergen' : 'Liever tikken';
}

/* De microfoon hoorde een nieuwe aanslag. */
function gehoord(noot) {
  $('lhoor').textContent = 'Ik hoor: ' + midiNaam(noot.midi);
  if (locked || $('run').hidden || !micKan()) return;
  const d = deel(q[i], j), moet = soort.midi(d), m = noot.midi;
  if (m === moet) return answer(soort.juist(d));
  let tekst = `Je speelde ${midiNaam(m)}, het was ${soort.toonNaam(d)}`;
  if ((m - moet) % 12 === 0) {
    const oct = Math.abs(m - moet) / 12;
    tekst = `Juiste noot, maar ${oct === 1 ? 'een octaaf' : oct + ' octaven'} te ${m < moet ? 'laag' : 'hoog'}`;
  }
  answer(soort.knopVoorMidi(m), tekst);
}

async function micStart() {
  $('luister').hidden = st.mode !== 'mic';
  if (st.mode !== 'mic') return stopMicrofoon();
  if (!soort.midi) { $('lhoor').textContent = 'Bij intervallen tik je het antwoord'; return; }
  if (microfoonAan()) { $('lhoor').textContent = 'Luistert… speel de noot'; return; }
  $('lhoor').textContent = 'Microfoon aanzetten…';
  micBezig = true;
  const fout = await startMicrofoon(gehoord, ({ live }) => $('lamp').classList.toggle('aan', !!live));
  micBezig = false;
  micStuk = !!fout;
  toonKnoppen();
  $('lhoor').textContent = fout ? fout + ' Tikken werkt gewoon.' : 'Luistert… speel de noot';
}

function begin() {
  if (!speelbaar(st.level)) st.level = standaardLevel();
  const lvl = level(st.level);
  soort = SOORTEN[lvl.soort];
  rondeNr++;
  q = soort.maakRonde(lvl, +st.n); qStart = q.length; i = 0; res = [];
  $('ans').className = 'ans' + (soort.ansKlas ? ' ' + soort.ansKlas : '');
  $('ans').innerHTML = soort.knoppen(st.names);
  $('hint').textContent = soort.hint;
  $('hint').hidden = !soort.hint;
  $('setup').hidden = true; $('done').hidden = true; $('run').hidden = false;
  micStuk = false;
  toonKnoppen();
  show();
  micStart();  // direct na de tik op Start: de iPad staat de microfoon alleen zo toe
}

function reset() {
  stopMicrofoon();
  lieverTik = false;
  drawLevels();
  $('run').hidden = true; $('done').hidden = true; $('setup').hidden = false;
}

/* Melding over het vrijspelen, bovenaan het resultaatscherm. */
function levelMelding(volledig, pct, avg) {
  let kop = '', blij = false;
  $('next').hidden = true;
  if (!volledig) {
    kop = 'Gestopt, dus deze ronde telt niet mee voor vrijspelen.';
  } else {
    const r = verwerkRonde(st.level, pct, avg);
    if (r.alles) {
      blij = true;
      kop = 'Alle levels uitgespeeld! Je leest noten, intervallen, frasen en kruisen en mollen vlot van blad.';
    } else if (r.nieuwVrij) {
      blij = true;
      kop = `Level ${r.nieuwVrij} vrijgespeeld: ${level(r.nieuwVrij).naam}`;
      if (speelbaar(r.nieuwVrij)) { $('next').hidden = false; $('next').textContent = `Start level ${r.nieuwVrij}`; }
    } else if (r.telt) {
      kop = uitlegLevel(st.level);
    } else {
      kop = r.gehaald ? 'Vlot en goed. Dit level zit erin.' : 'Blijf dit level gerust nog even oefenen.';
    }
  }
  $('again').className = $('next').hidden ? 'go' : 'sec';  // maar één opvallende knop tegelijk
  $('lvlmsg').className = 'lvlmsg' + (blij ? ' blij' : '');
  $('lvlmsg').textContent = kop;
  // de twee eisen, elk met een vinkje als ze gehaald zijn (zelfde afronding als de vrijspeelregel)
  const maat = (ok, tekst, eis) => `<li class="${ok ? 'ok' : ''}"><b>${tekst}</b><span>${ok ? '✓ ' : ''}nodig: ${eis}</span></li>`;
  $('maten').innerHTML = maat(pct >= EIS.pct, `${pct}% goed`, `${EIS.pct}%`)
    + maat(+avg.toFixed(1) <= EIS.tijd, `${fmt(avg)} per ${soort.eenheid}`, `hooguit ${String(EIS.tijd).replace('.', ',')} s`);
}

/* Wat je kunt oefenen: fout of traag in deze ronde, of al langer zwak (slim herhalen).
   Noten staan op een balk; intervallen blijven woorden. */
function toonOefenen(stats, avg) {
  const items = stats
    .map(s => ({ ...s, lang: isZwak(soort.vak, s.k) }))
    .filter(s => s.miss || s.t > avg * 1.4 || s.lang)
    .sort((a, b) => b.miss - a.miss || b.t - a.t).slice(0, 6)
    .map(s => ({ v: s.v, fout: s.miss > 0, reden: s.miss ? `${s.miss}× fout` : s.t > avg * 1.4 ? 'trager' : 'herhalen' }));
  $('oefen').innerHTML = !items.length ? '' : soort.midi
    ? oefenbalk(items, st.names)
    : `<ul>${items.map(it => `<li class="${it.fout ? 'fout' : ''}"><b>${soort.label(it.v)}</b> ${it.reden}</li>`).join('')}</ul>`;
  $('oefentekst').textContent = items.length
    ? 'Wat je vaak fout hebt of traag leest, komt in de volgende rondes vanzelf vaker terug.'
    : 'Geen zwakke plekken in deze ronde.';
}

/* ---- resultaat ----
   volledig = de ronde is uitgespeeld (niet gestopt); alleen dan telt hij voor vrijspelen. */
function finish(volledig) {
  $('run').hidden = true; $('done').hidden = false; $('setup').hidden = true;
  const first = new Map();
  res.forEach(r => { const k = soort.groep(r.v); if (!first.has(k)) first.set(k, []); first.get(k).push(r); });
  const good = res.filter(r => r.ok).length, pct = Math.round(good / res.length * 100);
  // gemiddelde tijd over alle vragen, ook de foute
  const avg = res.reduce((a, r) => a + r.dt, 0) / res.length;
  levelMelding(volledig, pct, avg);
  const stats = [...first.entries()].map(([k, a]) => ({
    k, v: a[0].v,
    miss: a.filter(r => !r.ok).length,
    t: a.reduce((x, r) => x + r.dt, 0) / a.length,
  }));
  $('dtitle').textContent = `${good} van ${res.length} goed`;
  toonOefenen(stats, avg);
  const ds = new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
  lastLine = `${ds} · trainer ${setLabel()} · ${good}/${res.length} (${pct}%) · gem. ${fmt(avg)}`;
  let h = lees('pt.hist', []);
  h.unshift({ d: ds, set: setLabel(), g: `${good}/${res.length}`, a: fmt(avg) });
  h = h.slice(0, 8);
  bewaar('pt.hist', h);
  const esc = v => String(v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  $('hist').innerHTML = h.map(r => `<tr><td>${esc(r.d)}</td><td>${esc(r.set)}</td><td class="n">${esc(r.g)}</td><td class="n">${esc(r.a)}</td></tr>`).join('');
  $('copied').textContent = '';
}

function kopieer() {
  const done = () => $('copied').textContent = 'Gekopieerd: ' + lastLine;
  try {
    navigator.clipboard.writeText(lastLine).then(done, () => $('copied').textContent = 'Kopiëren lukte niet. Neem over: ' + lastLine);
  } catch (e) {
    $('copied').textContent = 'Neem over: ' + lastLine;
  }
}

/* Weggaan naar het welkomstscherm: een lopende ronde stopt zonder mee te tellen, de microfoon gaat uit. */
export function verlaatTrainer() {
  rondeNr++;
  $('mictest').hidden = true;
  reset();
}

/* Korte stand voor op de kaart van het welkomstscherm. */
export const trainerStand = () => ({ level: `Level ${st.level} · ${level(st.level).naam}`, status: uitlegLevel(st.level) });

/* Een level klaarzetten vanuit de oefenlessen. */
export function kiesLevel(nr) {
  st.level = nr;
  reset();
}

/* ---- opstarten: knoppen en toetsen koppelen ---- */
export function startTrainer() {
  const bewaard = lees('pt.set', {}) || {};
  if (bewaard.n) st.n = bewaard.n;
  if (bewaard.names) st.names = bewaard.names;
  if (bewaard.mode) st.mode = bewaard.mode;
  st.level = standaardLevel();
  drawSeg();
  drawLevels();
  $('levels').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    st.level = +b.dataset.nr;  // een level op slot mag je bekijken, maar niet spelen
    drawLevels();
    $('levels').querySelector(`[data-nr="${st.level}"]`).focus();
  });
  $('allesvrij').onclick = () => {
    if (!confirm('Alle levels vrijgeven? Je kunt dan zelf kiezen waar je begint.')) return;
    alleVrijgeven();
    drawLevels();
  };
  document.querySelectorAll('.seg').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !g.dataset.k) return;
    st[g.dataset.k] = b.dataset.v;
    drawSeg();
    tekenSamenvatting();
    bewaar('pt.set', { n: st.n, names: st.names, mode: st.mode });
  }));

  $('ans').addEventListener('click', e => { const b = e.target.closest('button'); if (b) answer(+b.dataset.k); });
  document.addEventListener('keydown', e => {
    const k = soort.toets(e.key);
    if (k >= 0 && !e.metaKey && !e.ctrlKey) answer(k);
  });
  setInterval(() => {
    if (!locked && !$('run').hidden) $('clk').textContent = fmt((performance.now() - t0) / 1000);
    // microfoon onderweg weggevallen (bijv. iPad vergrendeld): knoppen terug
    if (!$('run').hidden && micKan() && !micBezig && !micStuk && !microfoonAan()) {
      micStuk = true;
      toonKnoppen();
      $('lhoor').textContent = 'De microfoon is gestopt. Tikken werkt gewoon.';
    }
  }, 100);

  $('start').onclick = $('again').onclick = begin;
  $('next').onclick = () => { st.level++; begin(); };
  $('kies').onclick = reset;
  $('stop').onclick = () => { res.length ? finish(false) : reset(); };
  $('tikken').onclick = () => { lieverTik = !lieverTik; toonKnoppen(); };
  $('copy').onclick = kopieer;
}
