/* Microfoon: luisteren naar de piano en elke nieuwe aanslag omzetten in een noot.

   Twee delen:
   - Luisteraar: krijgt telkens een stukje geluid en beslist "nieuwe noot!" (los te testen).
     Alleen een hoorbare aanslag telt. Een zachte noot terwijl een harde nog naklinkt wordt
     bewust genegeerd: dat klinkt als een akkoord en zou een valse noot kunnen geven.
   - startMicrofoon / stopMicrofoon: de echte microfoon van de iPad of computer.
   Het geluid blijft op je apparaat: er wordt niets opgenomen of verstuurd. */

import { zoekToon, naarMidi } from './toonhoogte.js';

const ZEKER = 0.8;      // hoe zeker de toonhoogte moet zijn (0..1)
const SPRONG = 1.8;     // een aanslag = het geluid wordt ineens zoveel keer harder
const RUST = 0.12;      // minstens zoveel seconden tussen twee aanslagen
const STEMMEN = 3;      // zoveel metingen achter elkaar moeten dezelfde noot geven
const GEDULD = 0.5;     // na zoveel seconden zonder duidelijke noot geven we het op

export class Luisteraar {
  constructor() {
    this.ruis = 0.01;          // geschat achtergrondgeluid
    this.hist = [];            // geluidssterkte van de laatste metingen
    this.aanslag = -1;         // moment van de laatste aanslag (s)
    this.wacht = false;        // true = aanslag gehoord, we wachten op een duidelijke toon
    this.stemmen = [];
  }

  /* buf = geluid, sr = samples per seconde, t = tijd in seconden.
     Geeft { rms, live, noot } terug: live = wat er nu klinkt (of null), noot = nieuwe aanslag (of null). */
  frame(buf, sr, t) {
    let som = 0;
    for (let i = 0; i < buf.length; i++) som += buf[i] * buf[i];
    const rms = Math.sqrt(som / buf.length);

    // achtergrondgeluid volgen: snel omlaag, heel langzaam omhoog
    this.ruis = rms < this.ruis ? rms : this.ruis + (rms - this.ruis) * 0.002;
    const drempel = Math.max(0.003, this.ruis * 3);

    // nieuwe aanslag?
    const minVoor = this.hist.length ? Math.min(...this.hist) : rms;
    if (rms > drempel && rms > SPRONG * minVoor && t - this.aanslag > RUST) {
      this.aanslag = t;
      this.wacht = true;
      this.stemmen = [];
    }
    this.hist.push(rms);
    if (this.hist.length > 6) this.hist.shift();

    // toonhoogte
    let live = null;
    if (rms > drempel) {
      const p = zoekToon(buf, sr);
      if (p && p.zeker >= ZEKER) live = { ...naarMidi(p.freq), freq: p.freq };
    }

    // na een aanslag: wachten tot een paar metingen achter elkaar dezelfde noot geven
    let noot = null;
    if (this.wacht) {
      if (live) this.stemmen.push(live);
      const laatste = this.stemmen.slice(-STEMMEN);
      if (laatste.length === STEMMEN && laatste.every(s => s.midi === laatste[0].midi)) {
        noot = { ...laatste[STEMMEN - 1], t: this.aanslag };
        this.wacht = false;
      } else if (t - this.aanslag > GEDULD) {
        this.wacht = false;  // geen duidelijke noot gehoord (bijv. een klap of een akkoord)
      }
    }
    return { rms, live, noot };
  }
}

/* ---- de echte microfoon ---- */
let stroom = null, ctx = null, lus = 0;

/* Start luisteren. bijNoot(noot) bij elke nieuwe aanslag; bijFrame({ rms, live }) bij elke meting.
   Geeft een foutmelding (tekst) terug als het niet lukt, anders null. */
export async function startMicrofoon(bijNoot, bijFrame = () => {}) {
  stopMicrofoon();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return 'De microfoon werkt alleen via een beveiligde verbinding (https) of op deze computer zelf (localhost). Op de iPad kan het pas als de trainer online staat.';
  }
  // geluidsverwerking meteen bij de tik aanmaken: de iPad staat dat alleen direct na een tik toe
  const mijn = ctx = new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume().catch(() => {});
  let s;
  try {
    s = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
  } catch (e) {
    if (ctx !== mijn) return null;  // intussen al gestopt

    stopMicrofoon();
    return e && e.name === 'NotAllowedError'
      ? 'Je hebt de microfoon niet toegestaan. Geef toestemming in de instellingen van je browser en probeer opnieuw.'
      : 'Er is geen microfoon gevonden, of hij is in gebruik door een ander programma.';
  }
  if (ctx !== mijn) { s.getTracks().forEach(tr => tr.stop()); return null; }  // intussen al gestopt
  stroom = s;
  s.getTracks().forEach(tr => { tr.onended = () => { if (stroom === s) stopMicrofoon(); }; });
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const bron = ctx.createMediaStreamSource(stroom);
  const an = ctx.createAnalyser();
  an.fftSize = 2048;
  bron.connect(an);
  const buf = new Float32Array(an.fftSize), oor = new Luisteraar();
  const stap = () => {
    an.getFloatTimeDomainData(buf);
    const r = oor.frame(buf, ctx.sampleRate, ctx.currentTime);
    bijFrame(r);
    if (r.noot) bijNoot(r.noot);
    lus = requestAnimationFrame(stap);
  };
  lus = requestAnimationFrame(stap);
  return null;
}

export function stopMicrofoon() {
  cancelAnimationFrame(lus);
  if (stroom) stroom.getTracks().forEach(tr => tr.stop());
  if (ctx) ctx.close().catch(() => {});
  stroom = null; ctx = null;
}

export const microfoonAan = () => !!stroom;
