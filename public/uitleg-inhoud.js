// Inhoud van de interactieve uitlegfilms, één per planeet.
// Soorten scènes:
//  tekst:  de blob vertelt iets; `groot` verschijnt groot in beeld
//  bouw:   woorden worden stap voor stap opgebouwd. Elke regel is een lijst [tekst, soort]:
//          o = onderwerp, h = hele werkwoord, s = stam, p = erbij (t, te, de ...), w = valt weg, n = gewoon, a = pijl
//  schip:  't kofschip met de letters; `licht` = letter die oplicht
//  wissel: een zin draait om (jij fietst → fiets jij?)
//  vraag:  het kind moet het goede antwoord kiezen voordat de film verdergaat
//  klaar:  samenvatting
window.UITLEG = [
  // 1. Aarde
  [
    { type: 'tekst', titel: 'De ik-vorm', zeg: 'Welkom op Aarde! Hier leer je hoe je een werkwoord schrijft als het over jezelf gaat. Dus bij ik.', groot: '🌍 ik …' },
    { type: 'tekst', zeg: 'Een werkwoord is een doe-woord. Fietsen, lopen en maken zijn werkwoorden. Zo staan ze in het woordenboek. Dat heet het hele werkwoord.', groot: 'fietsen · lopen · maken' },
    { type: 'bouw', zeg: 'Bij ik schrijf je de stam. De stam vind je zo: haal -en van het hele werkwoord af. Fietsen wordt fiets. Ik fiets!',
      regels: [[['fietsen', 'h']], [['fiets', 's'], ['en', 'w']], [['ik', 'o'], ['fiets', 's']]] },
    { type: 'vraag', vraag: 'Wat is de stam van lopen?', opties: ['loop', 'lop', 'loopt'], juist: 'loop',
      hint: 'Haal -en eraf: lop. Klinkt dat goed? Nee, je hoort een lange o. Dus: loop.' },
    { type: 'bouw', zeg: 'Soms moet je de spelling aanpassen, zodat het goed klinkt. Maken wordt maak. Zwemmen wordt zwem. Leven wordt leef, met een f. En reizen wordt reis, met een s.',
      regels: [[['maken', 'h'], ['→', 'a'], ['ik maak', 's']], [['zwemmen', 'h'], ['→', 'a'], ['ik zwem', 's']], [['leven', 'h'], ['→', 'a'], ['ik leef', 's']], [['reizen', 'h'], ['→', 'a'], ['ik reis', 's']]] },
    { type: 'bouw', zeg: 'Let goed op bij worden. Haal -en eraf: word. Bij ik komt er nooit een t achter. Ik word, zonder t!',
      regels: [[['worden', 'h']], [['word', 's'], ['en', 'w']], [['ik', 'o'], ['word', 's'], ['t', 'w']]] },
    { type: 'vraag', vraag: 'Ik ___ later astronaut. (worden)', opties: ['word', 'wordt', 'wort'], juist: 'word',
      hint: 'Bij ik schrijf je alleen de stam. Er komt geen t achter: ik word.' },
    { type: 'vraag', vraag: 'Ik ___ elke dag in het zwembad. (zwemmen)', opties: ['zwemt', 'zwem', 'zwemm'], juist: 'zwem',
      hint: 'Haal -en eraf: zwemm. Twee m’en aan het eind schrijf je niet. Dus: ik zwem.' },
    { type: 'klaar', zeg: 'Super! Onthoud: bij ik schrijf je de stam. Ik fiets, ik maak, ik word. Nu ga je oefenen!', punten: ['ik + stam', 'fietsen → ik fiets', 'worden → ik word (geen t!)'] }
  ],
  // 2. Maan
  [
    { type: 'tekst', titel: 'Hij, zij, het', zeg: 'Welkom op de Maan! Nu gaat het niet over jezelf, maar over iemand anders. Over hij, zij, het, of een naam, zoals opa of de juf.', groot: '🌙 hij · zij · opa' },
    { type: 'bouw', zeg: 'Gaat het over één ander? Dan schrijf je de stam, en daar komt een t achter. Fiets plus t is fietst. Hij fietst!',
      regels: [[['fietsen', 'h']], [['fiets', 's'], ['+ t', 'p']], [['hij', 'o'], ['fiets', 's'], ['t', 'p']]] },
    { type: 'vraag', vraag: 'Opa ___ elke dag. (wandelen)', opties: ['wandelt', 'wandel', 'wandeld'], juist: 'wandelt',
      hint: 'Opa is één ander, net als hij. Dus stam plus t: wandel + t = wandelt.' },
    { type: 'bouw', zeg: 'Eindigt de stam op een d? Dan komt er tóch een t achter. Word plus t is wordt. Dat schrijf je met d t!',
      regels: [[['worden', 'h']], [['word', 's'], ['+ t', 'p']], [['hij', 'o'], ['word', 's'], ['t', 'p']]] },
    { type: 'bouw', zeg: 'Eindigt de stam al op een t? Dan schrijf je maar één t. Zitten, stam zit. Zij zit. Niet twee t’s!',
      regels: [[['zitten', 'h']], [['zit', 's']], [['zij', 'o'], ['zit', 's']]] },
    { type: 'vraag', vraag: 'De juf ___ een sleutel. (vinden)', opties: ['vindt', 'vind', 'vint'], juist: 'vindt',
      hint: 'De juf is één ander: stam plus t. De stam is vind, dus: vind + t = vindt.' },
    { type: 'vraag', vraag: 'Mijn broer ___ op de bank. (zitten)', opties: ['zitt', 'zit', 'zid'], juist: 'zit',
      hint: 'De stam zit eindigt al op een t. Dan schrijf je maar één t: hij zit.' },
    { type: 'klaar', zeg: 'Goed zo! Bij hij, zij, het of een naam: stam plus t. Hij fietst, zij wordt, opa zit.', punten: ['hij/zij/het + stam + t', 'word + t = wordt', 'zit: maar één t'] }
  ],
  // 3. Mars
  [
    { type: 'tekst', titel: 'Jij en je', zeg: 'Welkom op Mars! Hier draait alles om jij en je. Soms komt er een t achter het werkwoord, en soms niet.', groot: '🔴 jij · je' },
    { type: 'bouw', zeg: 'Staat jij vóór het werkwoord? Dan doe je hetzelfde als bij hij: stam plus t. Jij fietst.',
      regels: [[['jij', 'o'], ['fiets', 's'], ['t', 'p']]] },
    { type: 'wissel', zeg: 'Maar kijk wat er gebeurt als je de zin omdraait! Nu staat jij áchter het werkwoord. Dan valt de t weg. Fiets jij?',
      voor: [['Jij', 'o'], ['fiets', 's'], ['t', 'p'], ['naar school.', 'n']], na: [['Fiets', 's'], ['jij', 'o'], ['naar school?', 'n']] },
    { type: 'vraag', vraag: '___ jij morgen mee? (gaan)', opties: ['Ga', 'Gaat'], juist: 'Ga',
      hint: 'Jij staat achter het werkwoord. Dan komt er geen t: ga jij?' },
    { type: 'vraag', vraag: 'Morgen ___ je naar Mars. (vliegen)', opties: ['vliegt', 'vlieg'], juist: 'vlieg',
      hint: 'Je staat hier achter het werkwoord: vlieg je. Dus zonder t.' },
    { type: 'tekst', zeg: 'Let op bij jouw! Jouw broer, jouw zus: dat is niet jij, maar iemand anders. Dan komt er wél een t: Komt jouw zus ook?', groot: 'Komt jouw zus ook?' },
    { type: 'vraag', vraag: '___ jouw zus ook mee? (komen)', opties: ['Komt', 'Kom'], juist: 'Komt',
      hint: 'Jouw zus is iemand anders, net als zij. Dus stam plus t: komt.' },
    { type: 'klaar', zeg: 'Knap! Jij vóór het werkwoord: met t. Jij erachter: zonder t. En bij jouw: wél een t.', punten: ['jij fietst (met t)', 'fiets jij? (geen t)', 'komt jouw zus? (wel t)'] }
  ],
  // 4. Venus
  [
    { type: 'tekst', titel: 'Eén of meer?', zeg: 'Welkom op Venus! Hier leer je kijken: gaat de zin over één, of over meer?', groot: '🟡 één of meer?' },
    { type: 'bouw', zeg: 'Gaat het over meer dan één? Zoals wij, jullie, of de kinderen? Dan schrijf je het hele werkwoord. Wij spelen. De kinderen spelen.',
      regels: [[['wij', 'o'], ['spelen', 'h']], [['jullie', 'o'], ['spelen', 'h']], [['de kinderen', 'o'], ['spelen', 'h']]] },
    { type: 'vraag', vraag: 'De astronauten ___ naar de maan. (vliegen)', opties: ['vliegen', 'vliegt'], juist: 'vliegen',
      hint: 'De astronauten zijn er meer dan één. Dus het hele werkwoord: vliegen.' },
    { type: 'bouw', zeg: 'Pas op! Het team, de klas en iedereen zijn heel veel mensen. Maar het woord zelf is enkelvoud. Dus stam plus t. De klas speelt.',
      regels: [[['de klas', 'o'], ['speel', 's'], ['t', 'p']], [['iedereen', 'o'], ['speel', 's'], ['t', 'p']]] },
    { type: 'vraag', vraag: 'Iedereen ___ mee. (doen)', opties: ['doen', 'doet'], juist: 'doet',
      hint: 'Iedereen is één woord, enkelvoud. Je zegt: iedereen doet mee.' },
    { type: 'vraag', vraag: 'Het team ___ de wedstrijd. (winnen)', opties: ['wint', 'winnen'], juist: 'wint',
      hint: 'Het team is één team. Dus stam plus t: wint.' },
    { type: 'klaar', zeg: 'Top! Meer dan één: het hele werkwoord. Eén, ook bij de klas of het team: stam plus t.', punten: ['wij spelen', 'de kinderen lopen', 'de klas speelt (enkelvoud!)'] }
  ],
  // 5. Jupiter
  [
    { type: 'tekst', titel: "'t Kofschip", zeg: 'Welkom op Jupiter! Nu reizen we terug in de tijd. We leren de verleden tijd: wat al gebeurd is.', groot: '🟠 gisteren …' },
    { type: 'schip', zeg: 'Onthoud dit woord: ’t kofschip. In ’t kofschip zitten de letters t, k, f, s, ch en p.' },
    { type: 'bouw', zeg: 'Neem werken. De stam is werk. Werk eindigt op een k. De k zit in ’t kofschip! Dan komt er te achter. Ik werkte.',
      regels: [[['werken', 'h']], [['werk', 's'], ['k ⛵', 'n']], [['ik', 'o'], ['werk', 's'], ['te', 'p']]] },
    { type: 'bouw', zeg: 'Neem spelen. De stam is speel. Die eindigt op een l. De l zit niet in ’t kofschip. Dan komt er de achter. Ik speelde.',
      regels: [[['spelen', 'h']], [['speel', 's'], ['l ✗', 'n']], [['ik', 'o'], ['speel', 's'], ['de', 'p']]] },
    { type: 'vraag', vraag: 'Gisteren ___ ik voetbal. (spelen)', opties: ['speelde', 'speelte'], juist: 'speelde',
      hint: 'Speel eindigt op een l. De l zit niet in ’t kofschip, dus: de. Speelde.' },
    { type: 'bouw', zeg: 'Gaat het over meer dan één? Dan komt er nog een n achter. Wij werkten. Zij speelden.',
      regels: [[['wij', 'o'], ['werk', 's'], ['ten', 'p']], [['zij', 'o'], ['speel', 's'], ['den', 'p']]] },
    { type: 'vraag', vraag: 'Gisteren ___ wij naar huis. (fietsen)', opties: ['fietsten', 'fietsden', 'fietste'], juist: 'fietsten',
      hint: 'Fiets eindigt op een s: die zit in ’t kofschip, dus ten. En wij is meervoud: fietsten.' },
    { type: 'klaar', zeg: 'Geweldig! Zit de laatste letter van de stam in ’t kofschip? Dan te. Zo niet? Dan de.', punten: ["kofschip-letter → -te(n)", 'andere letter → -de(n)', 'werkte · speelde'] }
  ],
  // 6. Saturnus
  [
    { type: 'tekst', titel: 'Lastige gevallen', zeg: 'Welkom op Saturnus! Hier oefen je de lastige woorden van de verleden tijd. Daar maken veel kinderen fouten mee.', groot: '🪐 praatte? antwoordde?' },
    { type: 'bouw', zeg: 'Praten. De stam is praat, met een t aan het eind. Die t zit in ’t kofschip, dus er komt te achter. Praat plus te is praatte. Twee t’s!',
      regels: [[['praten', 'h']], [['praat', 's'], ['+ te', 'p']], [['ik', 'o'], ['praat', 's'], ['te', 'p']]] },
    { type: 'bouw', zeg: 'Antwoorden. De stam is antwoord, met een d. De d zit niet in ’t kofschip: dus de. Antwoord plus de is antwoordde. Twee d’s!',
      regels: [[['antwoorden', 'h']], [['antwoord', 's'], ['+ de', 'p']], [['hij', 'o'], ['antwoord', 's'], ['de', 'p']]] },
    { type: 'vraag', vraag: 'Hij ___ lang op de bus. (wachten)', opties: ['wachtte', 'wachte', 'wachtde'], juist: 'wachtte',
      hint: 'De stam is wacht, met een t. Daar komt te achter: wacht + te = wachtte.' },
    { type: 'schip', zeg: 'Let op bij de z en de v! Kijk dan naar het hele werkwoord. Verhuizen heeft een z. Leven heeft een v. De z en de v zitten niet in ’t kofschip. Dus: verhuisde en leefde.', licht: 'geen' },
    { type: 'vraag', vraag: 'Vorig jaar ___ wij naar Utrecht. (verhuizen)', opties: ['verhuisden', 'verhuisten'], juist: 'verhuisden',
      hint: 'Kijk naar het hele werkwoord: verhuizen, met een z. De z zit niet in ’t kofschip, dus den.' },
    { type: 'klaar', zeg: 'Super! Stam op t: te erachter, dus tt. Stam op d: de erachter, dus dd. En bij z en v kijk je naar het hele werkwoord.', punten: ['praat + te = praatte', 'antwoord + de = antwoordde', 'verhuizen → verhuisde'] }
  ],
  // 7. Uranus
  [
    { type: 'tekst', titel: 'Voltooid deelwoord', zeg: 'Welkom op Uranus! Hier leer je het voltooid deelwoord. Dat staat vaak achteraan in de zin, bij heb, heeft, is of ben.', groot: '🔵 ik heb … gewerkt' },
    { type: 'bouw', zeg: 'Je maakt het zo: ge, plus de stam, plus een t of een d. Werk eindigt op een k, die zit in ’t kofschip. Dus een t: gewerkt.',
      regels: [[['ge', 'p'], ['werk', 's'], ['t', 'p']], [['ik heb', 'o'], ['gewerkt', 's']]] },
    { type: 'bouw', zeg: 'Speel eindigt op een l. Die zit niet in ’t kofschip. Dus een d: gespeeld.',
      regels: [[['ge', 'p'], ['speel', 's'], ['d', 'p']], [['hij heeft', 'o'], ['gespeeld', 's']]] },
    { type: 'tekst', zeg: 'Twijfel je tussen t en d? Maak het woord langer! De gespeelde wedstrijd. Hoor je een d? Dan schrijf je een d.', groot: 'de gespeel<b>d</b>e wedstrijd' },
    { type: 'vraag', vraag: 'Ik heb het hek ___. (verven)', opties: ['geverfd', 'geverft'], juist: 'geverfd',
      hint: 'Verven heeft een v. De v zit niet in ’t kofschip, dus een d. Langer maken: het geverfde hek.' },
    { type: 'bouw', zeg: 'Begint het werkwoord met be, ver, ont of her? Dan komt er geen ge voor! Beloven wordt beloofd. Verhuizen wordt verhuisd.',
      regels: [[['beloven', 'h'], ['→', 'a'], ['ge', 'w'], ['beloofd', 's']], [['verhuizen', 'h'], ['→', 'a'], ['ge', 'w'], ['verhuisd', 's']]] },
    { type: 'vraag', vraag: 'Wij zijn naar Groningen ___. (verhuizen)', opties: ['verhuisd', 'geverhuisd', 'verhuist'], juist: 'verhuisd',
      hint: 'Verhuizen begint met ver: geen ge ervoor. De z zit niet in ’t kofschip, dus een d: verhuisd.' },
    { type: 'klaar', zeg: 'Goed gedaan! Ge plus stam plus t of d. En bij be, ver, ont en her: geen ge.', punten: ['ge + stam + t/d', 'gewerkt · gespeeld', 'beloofd · verhuisd (geen ge-)'] }
  ],
  // 8. Neptunus
  [
    { type: 'tekst', titel: 'Sterke werkwoorden', zeg: 'Welkom op Neptunus! Hier wonen de sterke werkwoorden. Die doen niet mee met ’t kofschip. Ze veranderen van klank!', groot: '💪 lopen → liep' },
    { type: 'bouw', zeg: 'Lopen. Gisteren liep ik. Ik ben gelopen. Hoor je dat de klank verandert? Lopen, liep, gelopen.',
      regels: [[['lopen', 'h']], [['ik', 'o'], ['liep', 's']], [['ik ben', 'o'], ['gelopen', 's']]] },
    { type: 'tekst', zeg: 'Je zegt dus niet: ik loopte. Dat klinkt raar, toch? Bij sterke werkwoorden plak je geen te of de achter de stam.', groot: '<s>loopte</s> → liep' },
    { type: 'bouw', zeg: 'Nog een paar: vinden, vond, gevonden. Zwemmen, zwom, gezwommen. Zeg ze hardop, dan onthoud je ze beter!',
      regels: [[['vinden', 'h'], ['→', 'a'], ['vond', 's'], ['→', 'a'], ['gevonden', 's']], [['zwemmen', 'h'], ['→', 'a'], ['zwom', 's'], ['→', 'a'], ['gezwommen', 's']]] },
    { type: 'vraag', vraag: 'Gisteren ___ ik een euro. (vinden)', opties: ['vond', 'vindde', 'vondt'], juist: 'vond',
      hint: 'Vinden is een sterk werkwoord: vinden, vond, gevonden. Ik vond, zonder t.' },
    { type: 'vraag', vraag: 'Ik ben naar huis ___. (lopen)', opties: ['gelopen', 'geloopt', 'liep'], juist: 'gelopen',
      hint: 'Lopen, liep, gelopen. Na ik ben komt het voltooid deelwoord: gelopen.' },
    { type: 'klaar', zeg: 'Knap! Sterke werkwoorden moet je leren. Zeg ze hardop: lopen, liep, gelopen.', punten: ['lopen – liep – gelopen', 'vinden – vond – gevonden', 'zwemmen – zwom – gezwommen'] }
  ],
  // 9. Pluto
  [
    { type: 'tekst', titel: 'De eindbaas', zeg: 'Welkom op Pluto, de eindbaas! Sommige woorden klinken precies hetzelfde. Hij betaalt, met een t. En hij heeft betaald, met een d. Hoe weet je welke je moet kiezen?', groot: '🟣 betaalt of betaald?' },
    { type: 'bouw', zeg: 'Gebruik de lopen-truc! Vervang het werkwoord door lopen. Hij betaalt wordt: hij loopt. Je hoort loopt. Dat is een persoonsvorm: stam plus t.',
      regels: [[['hij', 'o'], ['betaalt', 's']], [['hij', 'o'], ['loopt', 'p']], [['persoonsvorm', 'n'], ['→', 'a'], ['stam + t', 'p']]] },
    { type: 'bouw', zeg: 'Hij heeft betaald wordt: hij heeft gelopen. Je hoort gelopen. Dat is een voltooid deelwoord. Dan gebruik je ’t kofschip. De l zit er niet in, dus een d.',
      regels: [[['hij heeft', 'o'], ['betaald', 's']], [['hij heeft', 'o'], ['gelopen', 'p']], [['voltooid deelwoord', 'n'], ['→', 'a'], ["'t kofschip", 'p']]] },
    { type: 'vraag', vraag: 'Opa ___ bij de kassa. (betalen)', opties: ['betaalt', 'betaald'], juist: 'betaalt',
      hint: 'Opa loopt: dat is de persoonsvorm. Dus stam plus t: betaalt.' },
    { type: 'vraag', vraag: 'Opa heeft al ___. (betalen)', opties: ['betaald', 'betaalt'], juist: 'betaald',
      hint: 'Opa heeft gelopen: voltooid deelwoord. De l zit niet in ’t kofschip, dus een d: betaald.' },
    { type: 'vraag', vraag: 'Mijn zus ___ boos. (worden)', opties: ['wordt', 'word', 'geworden'], juist: 'wordt',
      hint: 'Mijn zus loopt: persoonsvorm. Zus is één ander: stam plus t. Word + t = wordt.' },
    { type: 'klaar', zeg: 'Fantastisch! Hoor je loopt? Persoonsvorm. Hoor je gelopen? Voltooid deelwoord. Nu ga jij de eindbaas verslaan!', punten: ['loopt → persoonsvorm', 'gelopen → voltooid deelwoord', 'betaalt ↔ betaald'] }
  ]
];
