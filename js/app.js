/* Startpunt: zet de onderdelen aan en regelt de tabbladen (Trainer / Week 1–2). */

import { startTrainer } from './trainer.js';
import { tekenWeekblad } from './weekblad.js';
import { startMicTest } from './mictest.js';

const $ = id => document.getElementById(id);

function route() {
  const w = location.hash === '#week-1';
  $('v-week').hidden = !w;
  $('v-trainer').hidden = w;
  $('t-week').toggleAttribute('aria-current', w);
  $('t-trainer').toggleAttribute('aria-current', !w);
  if (w) $('t-week').setAttribute('aria-current', 'page');
  else $('t-trainer').setAttribute('aria-current', 'page');
}

startTrainer();
startMicTest();
tekenWeekblad();
addEventListener('hashchange', route);
route();
