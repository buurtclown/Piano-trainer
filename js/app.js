/* Startpunt: zet de onderdelen aan en wisselt tussen de drie schermen:
   welkom (#start of leeg), Vrij trainen (#trainer) en Oefenlessen (#week, #week-5). */

import { startTrainer, verlaatTrainer, trainerStand } from './trainer.js';
import { startWeekblad, toonWeek, weekStand } from './weekblad.js';
import { startMicTest } from './mictest.js';

const $ = id => document.getElementById(id);
let vorige = '';

function route() {
  const h = location.hash;
  const scherm = h.startsWith('#week') ? 'week' : h === '#trainer' ? 'trainer' : 'start';
  if (vorige === 'trainer' && scherm !== 'trainer') verlaatTrainer();

  $('v-start').hidden = scherm !== 'start';
  $('v-trainer').hidden = scherm !== 'trainer';
  $('v-week').hidden = scherm !== 'week';
  $('kop').hidden = scherm === 'start';
  $('kopscherm').textContent = scherm === 'week' ? 'Oefenlessen' : 'Vrij trainen';

  if (scherm === 'start') {
    const w = weekStand();
    $('stand-week').textContent = w.week;
    $('stand-af').textContent = w.af;
    const t = trainerStand();
    $('stand-trainer').textContent = t.level;
    $('stand-tr2').textContent = t.status;
  }
  if (scherm === 'week') toonWeek();
  if (scherm !== vorige) scrollTo(0, 0);
  vorige = scherm;
}

startTrainer();
startMicTest();
startWeekblad();
addEventListener('hashchange', route);
route();
