/* De inhoud van de weekoefeningen. Hier pas je teksten en oefeningen aan.

   Per week:
   - thema, doel, theorie (alinea's) en voorbeelden (getekende noten bij de theorie)
   - trainer: levels = welke level(s), let = waar je op let
   - tempo = metronoom, oef = oefeningen (t titel, sub uitleg, rh/lh melodie, maat 3 of 4)
   - sessies = twee regels voor het schema: [trainer, van blad]
   Hoe je een melodie schrijft, staat bovenaan blad.js. */

export const WEKEN = [
  {
    thema: 'Ankernoten in de vioolsleutel',
    doel: 'Je herkent vijf vaste noten in de vioolsleutel meteen en leest van daaruit verder.',
    theorie: [
      'Lees niet elke noot los. Onthoud een paar vaste punten, de <b>ankernoten</b>, en tel van daaruit verder. De krul van de vioolsleutel draait om de lijn van de <b>G</b>: dat is je belangrijkste anker.',
      'Van een lijn naar de ruimte ernaast is een <b>stap</b>: de volgende witte toets. Van lijn naar lijn, of van ruimte naar ruimte, is een <b>sprong</b>: je slaat één witte toets over.',
    ],
    voorbeelden: [{ c: 'g', n: 'c4w g4w c5w f5w g5w', lab: ['midden-C', 'G', 'C', 'F', 'G'] }],
    trainer: { levels: [1], let: 'Noem de noot in je hoofd voordat je antwoordt. Goed lezen gaat deze week voor snel lezen.' },
    tempo: 60,
    oef: [
      { t: 'Stappen', sub: 'Duim (1) op midden-C. Alle vijf vingers blijven op hun toets.', rh: 'c4=1 d4 e4 f4 | g4h e4h | f4 e4 d4 e4 | c4w' },
      { t: 'Sprongen', sub: 'Zelfde positie. Van lijn naar lijn sla je één toets over.', rh: 'c4=1 e4 g4 e4 | c4h d4h | e4 g4 f4 d4 | c4w' },
      { t: 'Duim op G', sub: 'Begin op het anker G, de tweede lijn van onderen.', rh: 'g4=1 a4 b4 c5 | d5h b4h | c5 a4 b4 a4 | g4w' },
      { t: 'Duim op de hoge C', sub: 'Begin op het anker C, de derde ruimte van onderen.', rh: 'c5=1 d5 e5 d5 | c5 e5 g5h | f5 e5 d5 e5 | c5w' },
    ],
    sessies: [['Level 1, twee rondes', 'Oefening 1 en 2'], ['Level 1, twee rondes', 'Oefening 3 en 4, daarna 1 opnieuw']],
  },
  {
    thema: 'Ankernoten in de bassleutel',
    doel: 'Je linkerhand krijgt ook vijf vaste punten om van uit te gaan.',
    theorie: [
      'De twee puntjes van de bassleutel staan rond de lijn van de <b>F</b>. Dat is hier je belangrijkste anker.',
      '<b>Midden-C</b> staat in de bassleutel op een hulplijn <b>boven</b> de balk. Het is dezelfde toets als de midden-C <b>onder</b> de vioolbalk. De twee balken sluiten dus op elkaar aan.',
    ],
    voorbeelden: [{ c: 'f', n: 'f2w g2w c3w f3w c4w', lab: ['F', 'G', 'C', 'F', 'midden-C'] }],
    trainer: { levels: [2], let: 'Lees je per ongeluk alsof het een vioolsleutel is? Kijk dan eerst naar de sleutel en pas daarna naar de noot.' },
    tempo: 60,
    oef: [
      { t: 'Stappen', sub: 'Pink (5) op C: de tweede ruimte van onderen.', lh: 'c3=5 d3 e3 f3 | g3h f3h | e3 d3 c3 d3 | c3w' },
      { t: 'Sprongen', sub: 'Zelfde positie, pink op C.', lh: 'c3=5 e3 g3 e3 | f3h d3h | e3 c3 d3 g3 | c3w' },
      { t: 'Pink op de lage G', sub: 'Begin op het anker G, de onderste lijn.', lh: 'g2=5 a2 b2 c3 | d3h b2h | c3 b2 a2 b2 | g2w' },
      { t: 'Pink op F', sub: 'Je duim komt precies op midden-C uit.', lh: 'f3=5 a3 c4 a3 | g3h a3h | c4 a3 g3 a3 | f3w' },
    ],
    sessies: [['Level 2, twee rondes', 'Oefening 1 en 2'], ['Level 2, twee rondes', 'Oefening 3 en 4, daarna 1 opnieuw']],
  },
  {
    thema: 'Beide sleutels door elkaar',
    doel: 'Je schakelt tussen viool- en bassleutel zonder in de war te raken.',
    theorie: [
      'Pianomuziek staat op twee balken tegelijk: boven de vioolsleutel, meestal voor je rechterhand, en onder de bassleutel, meestal voor je linkerhand.',
      'Dezelfde plek op de balk is in elke sleutel een andere noot. Zo is de onderste lijn een E in de vioolsleutel en een G in de bassleutel.',
      'Een blokje in plaats van noten betekent: deze hand wacht. <b>Hangt</b> het blokje aan een lijn, dan wacht je de hele maat. <b>Ligt</b> het op een lijn, dan wacht je twee tellen.',
    ],
    voorbeelden: [
      { c: 'g', n: 'e4w rw rh', lab: ['E (viool)', 'hele maat', '2 tellen'] },
      { c: 'f', n: 'g2w', lab: ['G (bas)'] },
    ],
    trainer: { levels: [3], let: 'Kijk bij elke vraag eerst welke sleutel er staat.' },
    tempo: 60,
    oef: [
      { t: 'Om de beurt, stappen', sub: 'Rechts duim op midden-C, links pink op de C daaronder. De handen wisselen per maat.', rh: 'c4=1 d4 e4 d4 | rw | g4 f4 e4 d4 | rw', lh: 'rw | c3=5 d3 e3 d3 | rw | g3 e3 c3h' },
      { t: 'Om de beurt, sprongen', sub: 'Nu begint links. Zelfde posities.', rh: 'rw | g4=5 e4 c4 e4 | rw | d4 e4 c4h', lh: 'c3=5 e3 g3 e3 | rw | f3 d3 g3h | rw' },
      { t: 'Wisselen na twee tellen', sub: 'Kijk alvast naar de andere balk terwijl je nog speelt. De laatste noot speel je samen.', rh: 'c4=1 e4 rh | g4 e4 rh | f4 d4 rh | c4w', lh: 'rh c3=5 e3 | rh g3 e3 | rh g3 d3 | c3w' },
      { t: 'Beide handen vanaf G', sub: 'Rechts duim op G, links pink op de lage G.', rh: 'g4=1 a4 b4 d5 | rw | c5 b4 a4h | rw', lh: 'rw | g2=5 b2 d3 b2 | rw | a2 b2 g2h' },
    ],
    sessies: [['Level 3, twee rondes', 'Oefening 1 en 2'], ['Level 3, twee rondes', 'Oefening 3 en 4']],
  },
  {
    thema: 'Alle noten in de balk',
    doel: 'Je leest ook de noten tussen de ankers, vanuit verschillende handposities.',
    theorie: [
      'Zoek bij een onbekende noot het <b>dichtstbijzijnde anker</b> en tel van daar. Je bent nooit meer dan een paar stappen weg.',
      'Voor de ruimtes is er een geheugensteun, van onder naar boven. In de vioolsleutel staat er <b>F A C E</b>, in de bassleutel <b>A C E G</b>.',
    ],
    voorbeelden: [
      { c: 'g', n: 'f4w a4w c5w e5w', lab: ['F', 'A', 'C', 'E'] },
      { c: 'f', n: 'a2w c3w e3w g3w', lab: ['A', 'C', 'E', 'G'] },
    ],
    trainer: { levels: [4], let: 'Gebruik de ankers: bedenk bij twijfel eerst welk anker het dichtstbij ligt.' },
    tempo: 60,
    oef: [
      { t: 'Rechts, duim op F', sub: 'De onderste ruimte. Je pink komt op C.', rh: 'f4=1 g4 a4 g4 | c5h a4h | g4 a4 c5 g4 | f4w' },
      { t: 'Rechts, duim op D', sub: 'Net onder de balk. Klinkt wat donkerder.', rh: 'd4=1 e4 f4 a4 | g4h e4h | f4 a4 g4 e4 | d4w' },
      { t: 'Links, pink op A', sub: 'De onderste ruimte van de bassleutel.', lh: 'a2=5 b2 c3 d3 | e3h c3h | d3 c3 b2 c3 | a2w' },
      { t: 'Links, pink op D', sub: 'De middelste lijn van de bassleutel.', lh: 'd3=5 f3 a3 f3 | g3h e3h | f3 d3 e3 a3 | d3w' },
    ],
    sessies: [['Level 4, twee rondes', 'Oefening 1 en 2'], ['Level 4, twee rondes', 'Oefening 3 en 4']],
  },
  {
    thema: 'Handen samen',
    doel: 'Je leest twee balken tegelijk terwijl één hand rustig blijft liggen.',
    theorie: [
      'Lees <b>van onder naar boven</b>: eerst de basnoot, dan de melodie. Noten die recht boven elkaar staan, speel je tegelijk.',
      'Een open noot klinkt langer. Die hand ligt stil, dus je ogen hebben tijd voor de andere hand.',
    ],
    voorbeelden: [{ c: 'g', n: 'g4 g4h g4w', lab: ['1 tel', '2 tellen', '4 tellen'] }],
    trainer: { levels: [4], let: 'Blijf op level 4. Probeer nu iets sneller te lezen, zolang het meeste goed blijft gaan.' },
    tempo: 54,
    oef: [
      { t: 'Mary Had a Little Lamb', sub: 'Traditioneel kinderliedje. Rechts middelvinger op E, links pink op C. Eerst handen apart.', rh: 'e4=3 d4 c4 d4 | e4 e4 e4h | d4 d4 e4 d4 | c4w', lh: 'c3w=5 | c3w | g3w | c3w' },
      { t: 'Rustige bas', sub: 'Rechts duim op midden-C, links pink op C.', rh: 'c4=1 d4 e4 f4 | g4h e4h | f4 e4 d4 g4 | c4w', lh: 'c3w=5 | c3w | g3w | c3w' },
      { t: 'Melodie in de linkerhand', sub: 'Nu ligt rechts stil en beweegt links.', rh: 'g4w=5 | e4w | f4w | e4w', lh: 'c3=5 e3 g3 e3 | c3 d3 e3 g3 | d3 e3 f3 g3 | c3w' },
      { t: 'Twee basnoten per maat', sub: 'Links wisselt nu halverwege de maat.', rh: 'e4=3 g4 e4 c4 | d4 f4 d4h | e4 g4 f4 d4 | c4w', lh: 'c3h=5 e3h | g3w | c3h g3h | c3w' },
    ],
    sessies: [['Level 4, twee rondes', 'Oefening 1 en 2, eerst handen apart'], ['Level 4, twee rondes', 'Oefening 3 en 4, eerst handen apart']],
  },
  {
    thema: 'Secundes en tertsen',
    doel: 'Je leest de afstand tussen twee noten, in plaats van elke noot apart.',
    theorie: [
      'De afstand tussen twee noten heet een <b>interval</b>. Je telt beide noten mee. Van C naar D is dus een <b>secunde</b> (2) en van C naar E een <b>terts</b> (3).',
      'Een secunde gaat van lijn naar ruimte: de buurvinger. Een terts gaat van lijn naar lijn of van ruimte naar ruimte: één vinger overslaan.',
    ],
    voorbeelden: [{ c: 'g', n: 'g4 a4 f4 g4 e4 g4 f4 a4', lab: ['secunde', 'secunde', 'terts', 'terts'], paren: true }],
    trainer: { levels: [6], let: 'Je krijgt alle intervallen door elkaar. Let deze week vooral op de 2 en de 3; die moet je in één oogopslag zien.' },
    tempo: 60,
    oef: [
      { t: 'Alleen secundes', sub: 'Rechts duim op G. Lees alleen de eerste noot, daarna de richting.', rh: 'g4=1 a4 b4 a4 | b4 c5 d5h | c5 b4 a4 b4 | a4h g4h' },
      { t: 'Alleen tertsen', sub: 'Rechts duim op D. Steeds één vinger overslaan.', rh: 'd4=1 f4 a4 f4 | d4 f4 d4h | f4 a4 f4 d4 | f4h d4h' },
      { t: 'Door elkaar, links', sub: 'Pink op A. Zeg bij elke noot "stap" of "sprong".', lh: 'a2=5 c3 b2 d3 | c3 e3 d3h | e3 c3 d3 b2 | a2w' },
      { t: 'Handen samen', sub: 'Rechts middelvinger op E, links pink op C.', rh: 'e4=3 g4 f4 e4 | d4 f4 e4h | e4 g4 f4 d4 | c4w', lh: 'c3w=5 | g3w | c3h g3h | c3w' },
    ],
    sessies: [['Level 6, één of twee rondes', 'Oefening 1 en 2'], ['Level 6, één of twee rondes', 'Oefening 3 en 4']],
  },
  {
    thema: 'Kwart, kwint en octaaf',
    doel: 'Je herkent de grotere sprongen aan hun vorm en vindt ze blind met je hand.',
    theorie: [
      'Een <b>kwart</b> (4) gaat van lijn naar ruimte, net als een secunde, maar met een duidelijk gat. Een <b>kwint</b> (5) gaat van lijn naar lijn met precies één lijn ertussen: van je duim naar je pink.',
      'Een <b>octaaf</b> (8) is dezelfde noot, een stuk hoger of lager. De ene ligt op een lijn, de andere in een ruimte.',
    ],
    voorbeelden: [{ c: 'g', n: 'e4 a4 e4 b4 e4 e5', lab: ['kwart', 'kwint', 'octaaf'], paren: true }],
    trainer: { levels: [6], let: 'Kijk eerst: oneven of even? Lijn naar lijn is 3, 5 of 7. Lijn naar ruimte is 2, 4, 6 of 8.' },
    tempo: 60,
    oef: [
      { t: 'Kwarten en een kwint, rechts', sub: 'Duim op midden-C. Na elke sprong volgen stappen terug.', rh: 'c4=1 f4 e4 d4 | g4h c4h | d4 g4 f4 e4 | c4w' },
      { t: 'Kwinten, links', sub: 'Pink op C. De eerste sprong is van pink naar duim.', lh: 'c3=5 g3 f3 e3 | d3 g3 e3h | f3 c3 d3 g3 | c3w' },
      { t: 'Octaven, rechts', sub: 'Steeds duim en pink. Kijk naar de noten, niet naar je hand. Houd je pols los.', rh: 'c4=1 c5=5 c4h | d4=1 d5=5 d4h | e4=1 e5=5 d4=1 d5=5 | c4w=1' },
      { t: 'Kwintbas, handen samen', sub: 'Links springt heen en weer tussen pink en duim.', rh: 'g4=5 e4 c4 e4 | f4h d4h | g4 f4 e4 d4 | c4w', lh: 'c3h=5 g3h | d3h g3h | c3h g3h | c3w' },
    ],
    sessies: [['Level 6, twee rondes', 'Oefening 1 en 2'], ['Level 6, twee rondes', 'Oefening 3 en 4']],
  },
  {
    thema: 'Vooruit kijken',
    doel: 'Je ogen lopen voor op je handen, zodat je kunt doorspelen.',
    theorie: [
      'Goede lezers kijken niet naar de noot die ze spelen, maar naar wat erna komt. Begin klein: kijk tijdens een <b>lange noot</b> alvast naar de volgende maat.',
      'Muziek bestaat uit <b>zinnen</b>, net als taal. Hieronder is elke regel een zin van vier maten. De tweede regel lijkt vaak op de eerste. Zoek voor je begint op wat hetzelfde is; dat hoef je dan niet opnieuw te lezen.',
    ],
    voorbeelden: [],
    trainer: { levels: [7], let: 'Bekijk eerst de hele frase en antwoord daarna pas. De eerste noot mag wat langer duren, de drie erna gaan dan vlotter.' },
    tempo: 60,
    oef: [
      { t: 'Vraag en antwoord, rechts', sub: 'Duim op midden-C. Regel 2 begint hetzelfde als regel 1.', rh: 'c4=1 e4 d4 f4 | e4 g4 e4h | f4 e4 d4 f4 | e4h d4h | c4 e4 d4 f4 | e4 g4 e4h | f4 d4 e4 d4 | c4w' },
      { t: 'Vraag en antwoord, links', sub: 'Pink op A. Waar gaat regel 2 anders?', lh: 'a2=5 c3 b2 c3 | d3 c3 b2h | c3 e3 d3 c3 | b2w | a2 c3 b2 c3 | d3 e3 c3h | d3 c3 b2 e3 | a2w' },
      { t: 'Acht maten samen', sub: 'Rechts middelvinger op E, links pink op C. Kijk tijdens de lange noten vooruit.', rh: 'e4=3 f4 g4h | f4 e4 d4h | e4 f4 g4 e4 | d4w | e4 f4 g4h | f4 e4 d4h | e4 g4 f4 d4 | c4w', lh: 'c3w=5 | g3w | c3w | g3w | c3w | g3w | c3h g3h | c3w' },
    ],
    sessies: [['Level 7, twee rondes', 'Oefening 1 en 2'], ['Level 7, twee rondes', 'Oefening 3, eerst handen apart']],
  },
  {
    thema: 'Achtste noten',
    doel: 'Je leest en speelt twee noten per tel zonder te versnellen.',
    theorie: [
      'Een <b>achtste noot</b> duurt een halve tel. Twee achtsten passen in één tel en zijn meestal verbonden met een balkje. Eén losse achtste heeft een vlaggetje.',
      'Tel hardop: <b>1 en 2 en 3 en 4 en</b>. De eerste achtste valt op het cijfer, de tweede op "en". Klap het ritme eerst, zonder noten.',
    ],
    voorbeelden: [{ c: 'g', n: 'g4 g4e g4e g4e', lab: ['1 tel', '1', 'en', 'losse achtste'] }],
    trainer: { levels: [7], let: 'Lees de frasen zo gelijkmatig mogelijk: liever rustig in één tempo dan snel met haperingen.' },
    tempo: 50,
    oef: [
      { t: 'Stappen in achtsten', sub: 'Rechts duim op midden-C. Klap eerst het ritme.', rh: 'c4=1 d4e e4e f4 e4 | g4 f4e e4e d4h | e4 f4e g4e f4 d4 | c4w' },
      { t: 'Meer achtsten', sub: 'Rechts duim op G.', rh: 'g4e=1 a4e b4 a4e b4e c5 | d5 c5e b4e a4h | b4e c5e d5 c5e b4e a4 | g4w' },
      { t: 'Links', sub: 'Pink op A. Houd de achtsten even lang.', lh: 'a2=5 b2e c3e d3 e3 | c3e d3e e3 c3h | d3 c3e b2e c3 e3 | a2w' },
      { t: 'Handen samen', sub: 'Rechts middelvinger op E, links pink op C. De bas is je vaste tel.', rh: 'e4=3 e4e f4e g4 e4 | f4e e4e d4 g4h | e4 d4e e4e f4 d4 | c4w', lh: 'c3w=5 | g3w | c3h g3h | c3w' },
    ],
    sessies: [['Level 7, twee rondes', 'Oefening 1 en 2, eerst klappen'], ['Level 7, twee rondes', 'Oefening 3 en 4']],
  },
  {
    thema: 'Herhaling: langere stukjes',
    doel: 'Je past alles tot nu toe toe in stukjes van acht maten.',
    theorie: [
      'Deze week komt er niets nieuws bij. Kijk voor je begint naar vier dingen: de sleutel, je eerste noot, de langste sprong en de plekken met achtsten.',
      'Gaat er iets mis, speel dan <b>door op de tel</b> en pik bij de volgende maat weer in. Teruggaan en verbeteren doe je pas daarna.',
    ],
    voorbeelden: [],
    trainer: { levels: [4, 7], let: 'Merk je dat level 4 nu vlotter gaat dan in week 4? Zo niet, kies dan vaker level 4 dan level 7.' },
    tempo: 54,
    oef: [
      { t: 'Acht maten rechts', sub: 'Duim op F, met achtsten.', rh: 'f4=1 g4e a4e c5 a4 | g4h f4h | a4 c5 a4e g4e f4 | g4w | f4 g4e a4e c5 a4 | g4 a4 f4h | a4e g4e f4 g4 a4 | f4w' },
      { t: 'Acht maten links', sub: 'Pink op D. Let op de sprongen in regel 2.', lh: 'd3=5 e3 f3 a3 | g3 f3 e3h | f3 g3 a3 f3 | e3w | d3 e3 f3 a3 | g3 f3 e3h | f3 a3 g3 e3 | d3w' },
      { t: 'Acht maten samen', sub: 'Rechts duim op A, links pink op A. Speel het rustig en zacht.', rh: 'a4=1 b4 c5 e5 | d5 c5 b4h | c5 d5e c5e b4 a4 | b4w | a4 b4 c5 e5 | d5 c5 b4h | c5 d5 c5 b4 | a4w', lh: 'a2w=5 | e3w | a2w | e3w | a2w | e3w | a2h e3h | a2w' },
    ],
    sessies: [['Level 4, daarna level 7', 'Oefening 1 en 2'], ['Level 7, daarna level 4', 'Oefening 3, daarna je lastigste oefening uit week 1 t/m 9']],
  },
  {
    thema: 'Hulplijnen',
    doel: 'Je leest noten boven en onder de balk zonder ze stuk voor stuk af te tellen.',
    theorie: [
      'Past een noot niet op de balk, dan krijgt hij een <b>hulplijntje</b>. De regels blijven hetzelfde: van lijn naar ruimte is een stap.',
      'Onthoud per sleutel de C als anker. In de vioolsleutel is de <b>hoge C</b> de tweede hulplijn boven de balk. In de bassleutel is de <b>lage C</b> de tweede hulplijn onder de balk. Ze zijn elkaars spiegelbeeld.',
    ],
    voorbeelden: [
      { c: 'g', n: 'a3w c4w a5w c6w', lab: ['A', 'midden-C', 'A', 'hoge C'] },
      { c: 'f', n: 'c2w e2w c4w e4w', lab: ['lage C', 'E', 'midden-C', 'E'] },
    ],
    trainer: { levels: [5], let: 'Tel hulplijnen vanaf het dichtstbijzijnde anker, niet vanaf de balk.' },
    tempo: 56,
    oef: [
      { t: 'Onder de vioolbalk', sub: 'Rechts duim op de A onder midden-C.', rh: 'a3=1 b3 c4 d4 | e4h c4h | d4 c4 b3 c4 | a3w' },
      { t: 'Dezelfde noten in de bassleutel', sub: 'Links pink op dezelfde A. Precies dezelfde toetsen als oefening 1, maar anders genoteerd.', lh: 'a3=5 b3 c4 d4 | e4h c4h | d4 c4 b3 c4 | a3w' },
      { t: 'Boven de vioolbalk', sub: 'Rechts duim op de hoge F. Dit is oefening 1 uit week 4, een octaaf hoger.', rh: 'f5=1 g5 a5 g5 | c6h a5h | g5 a5 c6 g5 | f5w' },
      { t: 'Onder de bassleutel', sub: 'Links pink op de lage C.', lh: 'c2=5 d2 e2 f2 | g2h e2h | f2 e2 d2 e2 | c2w' },
    ],
    sessies: [['Level 5, twee rondes', 'Oefening 1 en 2'], ['Level 5, twee rondes', 'Oefening 3 en 4']],
  },
  {
    thema: 'Rusten, punten en driekwartsmaat',
    doel: 'Je telt stiltes en gepuncteerde noten goed mee, ook in drieën.',
    theorie: [
      'Een <b>rust</b> is een stilte die je meetelt. Laat de toets op tijd los en kijk in die stilte alvast vooruit.',
      'Een <b>punt</b> achter een noot maakt hem anderhalf keer zo lang. Een kwart met punt duurt 1½ tel en wordt vaak gevolgd door één losse achtste. Tel: <b>1 en 2</b>, en de achtste valt op de <b>"en"</b> na 2.',
      'Staat er <b>3/4</b> vooraan, dan heeft elke maat drie tellen: <b>1</b> 2 3, <b>1</b> 2 3. De eerste tel krijgt een klein accent.',
    ],
    voorbeelden: [
      { c: 'g', n: 'g4 r re rh', lab: ['1 tel', '1 tel rust', '½ tel rust', '2 tellen rust'] },
      { c: 'g', n: 'g4. g4e g4h.', lab: ['1½ tel', '½ tel', '3 tellen'] },
    ],
    trainer: { levels: [5], let: 'Nog een week hulplijnen. Je zwakke noten komen vanzelf vaker terug.' },
    tempo: 56,
    oef: [
      { t: 'Rusten', sub: 'Rechts duim op midden-C. Tel hardop door in de stiltes.', rh: 'c4=1 e4 g4 r | f4 d4 r f4 | e4 r d4 r | c4h rh' },
      { t: 'Kwart met punt', sub: 'Rechts middelvinger op E. Klap het ritme eerst.', rh: 'e4.=3 f4e g4 e4 | d4. e4e f4h | e4. d4e c4 d4 | c4w' },
      { t: 'Driekwartsmaat', sub: 'Rechts duim op D.', maat: 3, rh: 'd4=1 f4 a4 | g4h e4 | f4. e4e d4 | e4h r | d4 f4 a4 | g4h e4 | f4 g4 e4 | d4h.' },
      { t: 'Walsje, handen samen', sub: 'Rechts middelvinger op E, links pink op C.', maat: 3, rh: 'e4h=3 g4 | f4h d4 | e4 d4 c4 | d4h. | e4h g4 | f4h d4 | e4 f4 d4 | c4h.', lh: 'c3h.=5 | g3h. | c3h. | g3h. | c3h. | g3h. | c3h g3 | c3h.' },
    ],
    sessies: [['Level 5, twee rondes', 'Oefening 1 en 2, eerst klappen'], ['Level 5, twee rondes', 'Oefening 3 en 4']],
  },
].map((w, i) => ({ nr: i + 1, ...w }));

/* Nog te bouwen; staan alvast in de keuzelijst. */
export const STRAKS = ['Kruisen en mollen', 'Voortekening: G en F', 'Mineur: Am en Em', 'Akkoorden lezen', 'Gebroken akkoorden',
  'Melodie met gebroken akkoorden', 'Voortekening: D en Bes', 'Alles samen']
  .map((thema, i) => ({ nr: WEKEN.length + 1 + i, thema }));
