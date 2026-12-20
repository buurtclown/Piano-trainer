/* Oefenlessen (de weekoefeningen): week kiezen, de week tekenen en bijhouden welke weken af zijn.
   De teksten en oefeningen zelf staan in weken.js. */

import { WEKEN, STRAKS } from './weken.js';
import { tekenOefening, tekenVoorbeeld } from './blad.js';
import { level, speelbaar, standaardLevel } from './levels.js';
import { kiesLevel } from './trainer.js';
import { lees, bewaar } from './opslag.js';

const $ = id => document.getElementById(id);
const SLEUTEL = 'pt.weken';  // lijst met nummers van afgeronde weken
let nu = 1;                  // de week die in beeld is
let melding = '';            // eenmalige zin na het afronden

function afgerond() {
  const a = lees(SLEUTEL, []);
  return Array.isArray(a) ? a : [];
}
const isAf = nr => afgerond().includes(nr);

/* De eerste week die nog niet af is (of de laatste als alles af is). */
const huidige = () => (WEKEN.find(w => !isAf(w.nr)) || WEKEN[WEKEN.length - 1]).nr;

function tekenKeuze() {
  $('weekkeuze').innerHTML = WEKEN.map(w => `<option value="${w.nr}">Week ${w.nr} · ${w.thema}${isAf(w.nr) ? ' ✓' : ''}</option>`).join('')
    + (STRAKS.length ? `<optgroup label="Komt binnenkort">${STRAKS.map(w => `<option disabled>Week ${w.nr} · ${w.thema}</option>`).join('')}</optgroup>` : '');
  $('weekkeuze').value = nu;
  $('weekstand').textContent = `${afgerond().length} van ${WEKEN.length + STRAKS.length} weken afgerond`;
}

/* Knop die een level klaarzet; op slot = je hoogste vrije level. */
function levelKnop(nr) {
  if (speelbaar(nr)) return `<button class="sec" data-level="${nr}">Naar level ${nr} · ${level(nr).naam}</button>`;
  const h = standaardLevel();
  return `<p class="muted">Level ${nr} zit nog op slot. Speel eerst level ${h} uit, of kies in de trainer bij Aanpassen voor "Alle levels vrijgeven".</p>`
    + `<button class="sec" data-level="${h}">Naar level ${h} · ${level(h).naam}</button>`;
}

function slot(w) {
  const volgende = w.nr < WEKEN.length;
  if (!isAf(w.nr)) return `<p>Lukken de oefeningen rustig en zonder te stoppen? Dan is deze week klaar. Een week mag gerust langer duren.</p>
    <button class="go" data-af>Week succesvol afgerond</button>`;
  return `<p class="weekaf">✓ Week ${w.nr} is afgerond</p>
    ${volgende ? '' : STRAKS.length ? `<p>Dit is voorlopig de laatste week. Week ${w.nr + 1} t/m ${WEKEN.length + STRAKS.length} komen binnenkort.</p>`
    : '<p>Dit was de laatste week. Gefeliciteerd! Kies nu een makkelijke versie van een van je doelstukken en lees die zoals in week 20.</p>'}
    <p class="knoppen">${volgende ? `<button class="go" data-week="${w.nr + 1}">Naar week ${w.nr + 1}</button>` : ''}<button class="sec" data-terug>Vinkje weghalen</button></p>`;
}

function teken() {
  const w = WEKEN[nu - 1];
  tekenKeuze();
  $('weekmelding').textContent = melding;
  $('weekmelding').hidden = !melding;
  melding = '';
  $('weekinhoud').innerHTML = `
<h2 id="weektitel" tabindex="-1">Week ${w.nr}: ${w.thema}</h2>
<p class="doel">${w.doel}</p>

<h3>Schema</h3>
<p>Twee sessies van 15 tot 20 minuten. Lees voor de eerste sessie de theorie.</p>
<table class="schema"><thead><tr><th>Sessie</th><th>Trainer (5 min)</th><th>Van blad (10 min)</th></tr></thead><tbody>
${w.sessies.map(([a, b], i) => `<tr><td>${i + 1}</td><td>${a}</td><td>${b}</td></tr>`).join('')}
</tbody></table>

<h3>Theorie</h3>
${w.theorie.map(t => `<p>${t}</p>`).join('')}
${w.voorbeelden.map(tekenVoorbeeld).join('')}

<h3>Trainer</h3>
<p>${w.trainer.let}</p>
<div class="knoppen trainerknop">${w.trainer.levels.every(speelbaar) ? w.trainer.levels.map(levelKnop).join('') : levelKnop(w.trainer.levels.find(n => !speelbaar(n)))}</div>

<h3>Van blad spelen</h3>
<p>Zet de metronoom op <b>${w.tempo}</b>. Te snel? Dan mag hij gerust lager.</p>
<details class="inst zo"><summary><span>Zo speel je een oefening van blad</span><u>Bekijken</u></summary>
<ol class="plan">
<li>Kijk 10 seconden: welke sleutel, waar staat je duim of pink, wat is de hoogste en laagste noot?</li>
<li>Tel één maat voor met de metronoom.</li>
<li>Speel één keer door <b>zonder te stoppen</b>, ook bij fouten. Doorgaan is de vaardigheid.</li>
<li>Pas daarna mag een tweede keer, netter.</li>
</ol>
<p class="muted">De rode cijfers zijn vingers: 1 is je duim, 5 je pink, in beide handen.</p></details>
${w.oef.map((ex, i) => {
    const naam = `Oefening ${i + 1} · ${ex.t}`;
    return `<div class="card ex"><b>${naam}</b><p class="muted">${ex.sub}</p><div class="scroll">${tekenOefening(ex, naam)}</div></div>`;
  }).join('')}

<div class="weekslot">${slot(w)}</div>`;
}

/* Naar een andere week, bovenaan beginnen. */
function naar(nr) {
  if (location.hash === `#week-${nr}`) toonWeek();
  else location.hash = `#week-${nr}`;  // app.js roept daarna toonWeek aan
}

/* Korte stand voor op de kaart van het welkomstscherm. */
export function weekStand() {
  const w = WEKEN.find(x => x.nr === huidige());
  return { week: `Week ${w.nr} · ${w.thema}`, af: `${afgerond().length} van ${WEKEN.length + STRAKS.length} weken afgerond` };
}

/* Toon de week uit het adres (#week-5), of anders de week waar je gebleven bent. */
export function toonWeek() {
  const m = /^#week-(\d+)$/.exec(location.hash), nr = m ? +m[1] : 0;
  nu = nr >= 1 && nr <= WEKEN.length ? nr : huidige();
  teken();
  scrollTo(0, 0);
}

export function startWeekblad() {
  $('weekkeuze').onchange = e => naar(+e.target.value);
  $('weekinhoud').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.level) {
      kiesLevel(+b.dataset.level);
      location.hash = '#trainer';
    } else if (b.dataset.week) {
      naar(+b.dataset.week);
    } else if ('terug' in b.dataset) {
      bewaar(SLEUTEL, afgerond().filter(n => n !== nu));
      teken();
      $('weekinhoud').querySelector('[data-af]').focus();
    } else if ('af' in b.dataset) {
      bewaar(SLEUTEL, [...afgerond(), nu].sort((a, c) => a - c));
      if (nu < WEKEN.length) {
        melding = `✓ Week ${nu} afgerond. Goed gedaan! Hier is week ${nu + 1}.`;
        naar(nu + 1);
        // even wachten tot de nieuwe week er staat, dan de titel laten voorlezen
        setTimeout(() => $('weektitel').focus({ preventScroll: true }), 50);
      } else teken();
    }
  });
}
