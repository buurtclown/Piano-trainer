/* Startpunt: zet de onderdelen aan en regelt de tabbladen (Trainer / Weekoefeningen). */

import { startTrainer } from './trainer.js';
import { startWeekblad, toonWeek } from './weekblad.js';
import { startMicTest } from './mictest.js';

const $ = id => document.getElementById(id);

function route() {
  const w = location.hash.startsWith('#week');
  $('v-week').hidden = !w;
  $('v-trainer').hidden = w;
  $('t-week').toggleAttribute('aria-current', w);
  $('t-trainer').toggleAttribute('aria-current', !w);
  if (w) $('t-week').setAttribute('aria-current', 'page');
  else $('t-trainer').setAttribute('aria-current', 'page');
  if (w) toonWeek();
}

startTrainer();
startMicTest();
startWeekblad();
addEventListener('hashchange', route);
route();
