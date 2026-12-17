/* Scherm "Microfoon testen": laat zien wat de trainer hoort, zodat je kunt nagaan
   of de herkenning op jouw piano en in jouw kamer betrouwbaar is. */

import { startMicrofoon, stopMicrofoon } from './microfoon.js';
import { midiNaam } from './toonhoogte.js';

const $ = id => document.getElementById(id);
let gehoord = [];

function toon(open) {
  $('mictest').hidden = !open;
  $('setup').hidden = open;
}

async function start() {
  toon(true);
  gehoord = [];
  $('mlijst').textContent = '–';
  $('mlive').textContent = '…';
  $('mcent').textContent = '';
  $('mstatus').textContent = 'Microfoon aanzetten…';
  $('mstatus').className = 'muted';
  const fout = await startMicrofoon(noot => {
    gehoord.push(midiNaam(noot.midi));
    $('mlijst').textContent = gehoord.slice(-12).join(' · ');
  }, ({ rms, live }) => {
    $('mmeter').style.width = Math.min(100, Math.sqrt(rms) * 220) + '%';
    if (live) {
      $('mlive').textContent = midiNaam(live.midi);
      $('mcent').textContent = `${Math.round(live.freq)} Hz`;
    }
  });
  if (fout) {
    $('mstatus').textContent = fout;
    $('mstatus').className = 'fout';
  } else {
    $('mstatus').textContent = 'Ik luister. Speel losse noten, laag en hoog, en kijk of ik ze goed hoor.';
  }
}

function klaar() {
  stopMicrofoon();
  toon(false);
}

export function startMicTest() {
  $('mictestknop').onclick = start;
  $('mklaar').onclick = klaar;
  $('mwis').onclick = () => { gehoord = []; $('mlijst').textContent = '–'; };
}
