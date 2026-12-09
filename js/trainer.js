/* De oefenronde: instellingen, noot tonen, antwoord controleren, tijd meten, resultaat. */

import { NAMES, DO, CL, nm } from './noten.js';
import { BASE, lines, clef, note } from './notatie.js';
import { tekenKlavier } from './klavier.js';
import { lees, bewaar } from './opslag.js';
import { LEVELS, EIS, level, speelbaar, standaardLevel, status, hoogsteVrij, verwerkRonde, alleVrijgeven } from './levels.js';

const $ = id => document.getElementById(id);
const fmt = x => x.toFixed(1).replace('.', ',') + ' s';

/* Instellingen: level, aantal noten, naamgeving. Het level wordt niet bewaard:
   bij openen staat altijd je hoogste vrije level klaar. */
const st = { level: 1, n: '30', names: 'abc' };

/* Stand van de lopende ronde. */
let q = [];          // de rij noten van deze ronde
let i = 0;           // welke noot nu aan de beurt is
let t0 = 0;          // moment waarop de huidige noot verscheen
let res = [];        // antwoorden tot nu toe
let locked = false;  // true tussen antwoord en volgende noot
let lastLine = '';   // regel voor "Kopieer voor oefenlog"

/* ---- instellingen ---- */
function drawSeg() {
  document.querySelectorAll('.seg').forEach(g =>
    g.querySelectorAll('button').forEach(b =>
      b.setAttribute('aria-pressed', st[g.dataset.k] === b.dataset.v)));
}

function setLabel() {
  return `L${st.level} · ${level(st.level).naam}`;
}

/* ---- levelknoppen ---- */
function drawLevels() {
  $('levels').innerHTML = LEVELS.map(l =>
    `<button data-nr="${l.nr}" aria-pressed="${st.level === l.nr}"${speelbaar(l.nr) ? '' : ' disabled'}><b>${l.nr} · ${l.naam}</b><small>${status(l.nr)}</small></button>`).join('');
  $('allesvrij').hidden = hoogsteVrij() >= LEVELS.length;
}

/* ---- ronde ---- */
function build() {
  const n = +st.n, out = [];
  const pools = level(st.level).noten, sleutels = Object.keys(pools);
  let prev = null;
  while (out.length < n) {
    const c = sleutels[Math.floor(Math.random() * sleutels.length)];
    const p = pools[c];
    const s = p[Math.floor(Math.random() * p.length)];
    const k = c + s;
    if (k === prev && p.length > 1) continue;  // niet twee keer dezelfde noot achter elkaar
    prev = k;
    out.push({ c, s });
  }
  return out;
}

function ansButtons() {
  $('ans').innerHTML = NAMES.map((n, k) =>
    `<button data-k="${k}">${st.names === 'do' ? DO[k] : n}<small>${st.names === 'do' ? n : DO[k]}</small></button>`).join('');
}

function tekenBalk(it, col) {
  $('staff').innerHTML = lines(12, 208, BASE) + clef(it.c, 16, BASE) + note(130, it.s, 4, it.c, BASE, col);
}

function show() {
  const it = q[i];
  locked = false;
  $('cnt').textContent = `${i + 1} / ${q.length}`;
  $('prog').style.width = (i / q.length * 100) + '%';
  tekenBalk(it);
  $('fb').textContent = '';
  $('fb').className = 'fb';
  document.querySelectorAll('#ans button').forEach(b => b.className = '');
  tekenKlavier($('kb'), null);
  t0 = performance.now();
}

function answer(k) {
  if (locked || !$('run').offsetParent) return;
  locked = true;
  const it = q[i], dt = (performance.now() - t0) / 1000, ok = k === it.s % 7;
  res.push({ s: it.s, c: it.c, ok, dt });
  const btn = $('ans').children[k], right = $('ans').children[it.s % 7];
  const label = x => st.names === 'do' ? DO[x] : NAMES[x];
  if (ok) {
    btn.className = 'ok';
    $('fb').textContent = 'Goed';
    $('fb').className = 'fb ok';
    tekenKlavier($('kb'), it.s, 'var(--ok)');
    tekenBalk(it, 'var(--ok)');
  } else {
    btn.className = 'no';
    right.className = 'ok';
    $('fb').textContent = `Dat was een ${label(it.s % 7)}`;
    $('fb').className = 'fb no';
    tekenKlavier($('kb'), it.s, 'var(--acc)');
    // foute noot komt een paar noten later nog eens terug (max. 10 extra per ronde)
    if (q.length < +st.n + 10) q.splice(Math.min(i + 4, q.length), 0, { c: it.c, s: it.s });
  }
  setTimeout(() => { i++; i >= q.length ? finish(true) : show(); }, ok ? 550 : 1600);
}

function begin() {
  if (!speelbaar(st.level)) st.level = standaardLevel();
  q = build(); i = 0; res = [];
  ansButtons();
  $('setup').hidden = true; $('done').hidden = true; $('run').hidden = false;
  show();
}

function reset() {
  drawLevels();
  $('run').hidden = true; $('done').hidden = true; $('setup').hidden = false;
}

/* Melding over het vrijspelen, bovenaan het resultaatscherm. */
function levelMelding(volledig, pct, avg) {
  const box = $('lvlmsg'), volgende = st.level + 1;
  const tijdEis = String(EIS.tijd).replace('.', ',');
  const eis = `Score ${pct}% (eis ≥${EIS.pct}%) · tijd ${fmt(avg)} (eis ≤${tijdEis} s)`;
  let kop = '', blij = false;
  $('next').hidden = true;
  if (!volledig) {
    kop = 'Ronde gestopt: telt niet mee voor vrijspelen';
  } else {
    const r = verwerkRonde(st.level, pct, avg);
    if (r.nieuwVrij) {
      blij = true;
      kop = `Level ${r.nieuwVrij} vrijgespeeld: ${level(r.nieuwVrij).naam}`;
      if (level(r.nieuwVrij).binnenkort) kop += ' (komt binnenkort)';
      else { $('next').hidden = false; $('next').textContent = `Start level ${r.nieuwVrij}`; }
    } else if (r.telt) {
      const nog = EIS.rondes - r.reeks;
      kop = r.gehaald
        ? `Gehaald! Nog ${nog} ronde zo voor level ${volgende}`
        : `Nog ${nog} rondes achter elkaar met ≥${EIS.pct}% en ≤${tijdEis} s voor level ${volgende}`;
    } else {
      kop = r.gehaald ? 'Eis gehaald' : 'Eis nog niet gehaald';
    }
  }
  box.className = 'lvlmsg' + (blij ? ' blij' : '');
  box.innerHTML = `<b>${kop}</b><div class="eis">${eis}</div>`;
}

/* ---- resultaat ----
   volledig = de ronde is uitgespeeld (niet gestopt); alleen dan telt hij voor vrijspelen. */
function finish(volledig) {
  $('run').hidden = true; $('done').hidden = false; $('setup').hidden = true;
  const first = new Map();
  res.forEach(r => { const k = r.c + r.s; if (!first.has(k)) first.set(k, []); first.get(k).push(r); });
  const good = res.filter(r => r.ok).length, pct = Math.round(good / res.length * 100);
  // gemiddelde tijd over alle noten, ook de foute
  const avg = res.reduce((a, r) => a + r.dt, 0) / res.length;
  levelMelding(volledig, pct, avg);
  const stats = [...first.entries()].map(([k, a]) => ({
    k, s: a[0].s, c: a[0].c,
    miss: a.filter(r => !r.ok).length,
    t: a.reduce((x, r) => x + r.dt, 0) / a.length,
  }));
  const slow = [...stats].sort((a, b) => b.t - a.t)[0];
  $('dtitle').textContent = pct >= 90 ? 'Sterk gedaan' : pct >= 70 ? 'Goed bezig' : 'Dit niveau kost nog moeite, en dat is prima';
  $('rp').textContent = `${good}/${res.length}`;
  $('rt').textContent = fmt(avg);
  $('rs').textContent = slow ? `${nm(slow.s)} (${CL[slow.c].name.toLowerCase()})` : '–';
  const weak = stats.filter(s => s.miss || s.t > avg * 1.4).sort((a, b) => b.miss - a.miss || b.t - a.t).slice(0, 5);
  $('weak').textContent = weak.length
    ? weak.map(s => `${nm(s.s)} in de ${CL[s.c].name.toLowerCase()}sleutel${s.miss ? ` (${s.miss}× fout)` : ''}`).join(' · ')
    : 'Geen uitschieters. Probeer volgende keer een level hoger.';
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

/* ---- opstarten: knoppen en toetsen koppelen ---- */
export function startTrainer() {
  const bewaard = lees('pt.set', {}) || {};
  if (bewaard.n) st.n = bewaard.n;
  if (bewaard.names) st.names = bewaard.names;
  st.level = standaardLevel();
  drawSeg();
  drawLevels();
  $('levels').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    st.level = +b.dataset.nr;
    drawLevels();
  });
  $('allesvrij').onclick = () => {
    if (!confirm('Alle levels vrijgeven? Je kunt dan zelf kiezen waar je begint.')) return;
    alleVrijgeven();
    drawLevels();
  };
  document.querySelectorAll('.seg').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    st[g.dataset.k] = b.dataset.v;
    drawSeg();
    bewaar('pt.set', { n: st.n, names: st.names });
  }));

  $('ans').addEventListener('click', e => { const b = e.target.closest('button'); if (b) answer(+b.dataset.k); });
  document.addEventListener('keydown', e => {
    const k = 'cdefgab'.indexOf(e.key.toLowerCase());
    if (k >= 0 && !e.metaKey && !e.ctrlKey) answer(k);
  });
  setInterval(() => {
    if (!locked && !$('run').hidden) $('clk').textContent = fmt((performance.now() - t0) / 1000);
  }, 100);

  $('start').onclick = $('again').onclick = begin;
  $('next').onclick = () => { st.level++; begin(); };
  $('kies').onclick = reset;
  $('stop').onclick = () => { res.length ? finish(false) : reset(); };
  $('copy').onclick = kopieer;
}
