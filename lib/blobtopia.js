// Blobtopia: de thuisplaneet voor leerlingen die alle 9 planeten gehaald hebben.
// Vanaf hier vliegen ze op Sterrenmissies (gemengde werkwoorden, steeds moeilijker).
// Elke gehaalde missie levert een voorwerp op voor hun eigen planeet.

const NAAM = 'Blobtopia';

// Afkortingen zoals op de werkbladen
const AFKORTINGEN = { tt: 'tegenwoordige tijd', vt: 'verleden tijd', vd: 'voltooid deelwoord' };

// 16 missies in 4 rondes. Elke ronde volgt dezelfde opbouw, maar moeilijker.
const M = (naam, kleur, kleur2, titel, doel, uitleg) => ({ naam, kleur, kleur2, titel, doel, uitleg });
const MISSIES = [
  // Ronde 1: basis
  M('Kristalkomeet', '#67e8f9', '#0e7490', 'Bijzondere werkwoorden (tt en vt)',
    'Ik schrijf de bijzondere werkwoorden zijn, hebben, kunnen, mogen, willen en zullen goed in de tt en vt.',
    ['Bijzondere werkwoorden volgen geen vaste regel. Je moet ze uit je hoofd leren.', 'zijn: ik <b>ben</b>, jij <b>bent</b>, hij <b>is</b>, wij <b>zijn</b> · vt: <b>was</b>, <b>waren</b>', 'hebben: ik <b>heb</b>, jij <b>hebt</b>, hij <b>heeft</b> · vt: <b>had</b>, <b>hadden</b>', 'kunnen, mogen, willen, zullen: ik <b>kan</b>, <b>mag</b>, <b>wil</b>, <b>zal</b> · vt: <b>kon</b>, <b>mocht</b>, <b>wilde</b>, <b>zou</b>']),
  M('Lavamaan', '#fb923c', '#b91c1c', 'Sterke werkwoorden (tt, vt en vd)',
    'Ik schrijf sterke werkwoorden goed in de tegenwoordige tijd, de verleden tijd en als voltooid deelwoord.',
    ['tt: dezelfde regels als altijd: ik + stam, hij + stam + t.', 'vt: de klinker verandert: lopen → <b>liep</b>, krijgen → <b>kreeg</b>.', 'vd: meestal ge- … -en: <b>gelopen</b>, <b>gekregen</b>.']),
  M('IJsplaneet Frost', '#e0f2fe', '#60a5fa', 'Zwakke werkwoorden (tt, vt en vd)',
    'Ik schrijf zwakke werkwoorden goed in de tegenwoordige tijd, de verleden tijd en als voltooid deelwoord.',
    ["tt: ik + stam, hij + stam + t.", "vt: 't kofschip → -te(n), anders -de(n).", "vd: ge- + stam + t of d ('t kofschip)."]),
  M('Nevelwolk', '#c4b5fd', '#6d28d9', 'Zwak en sterk door elkaar',
    'Ik zie of een werkwoord zwak of sterk is en schrijf het goed in de tt, vt en vd.',
    ["Zwak: de klinker blijft hetzelfde → 't kofschip (werkte, gewerkt).", 'Sterk: de klinker verandert (liep, gelopen).', 'Twijfel? Zeg het hardop: werkte of wurk? Liep of loopte?']),
  // Ronde 2: met jij/je, vraagzinnen en lastigere woorden
  M('Snoepster', '#f9a8d4', '#db2777', 'Bijzondere werkwoorden, ook met jij en vd',
    'Ik schrijf bijzondere werkwoorden goed, ook in vraagzinnen, bij jij/je en als voltooid deelwoord.',
    ['Jij achter het werkwoord? Geen t: <b>ben</b> jij, <b>heb</b> jij, <b>kun</b> jij.', 'vd: zijn → <b>geweest</b>, hebben → <b>gehad</b>, kunnen → <b>gekund</b>, willen → <b>gewild</b>.']),
  M('Zandduinplaneet', '#fde68a', '#d97706', 'Lastige sterke werkwoorden',
    'Ik schrijf ook lastige sterke werkwoorden goed, zoals verwerven, bevriezen en overtreffen.',
    ['Let op werkwoorden met be-, ver- of over-: geen ge- in het vd: <b>verworven</b>, <b>bevroren</b>, <b>overtroffen</b>.', 'Stam op d? Hij + t = dt: hij <b>biedt</b>, hij <b>glijdt</b>.']),
  M('Regenboogring', '#a7f3d0', '#059669', 'Lastige zwakke werkwoorden',
    'Ik schrijf lastige zwakke werkwoorden goed: tt/dd in de vt, z/s en v/f, en be-/ver- zonder ge-.',
    ['Stam op t of d: <b>praatte</b>, <b>antwoordde</b> (dubbele letter!).', 'Kijk naar het hele werkwoord bij z en v: verhui<b>z</b>en → verhuisde.', 'be-, ver-, ont-, her-: geen ge-: <b>beloofd</b>, <b>verhuisd</b>.']),
  M('Paddenstoelplaneet', '#fca5a5', '#dc2626', 'Alles door elkaar (1)',
    'Ik schrijf bijzondere, zwakke en sterke werkwoorden goed in de tt, vt en vd, ook in vraagzinnen.',
    ['Eerst: welke tijd staat erbij? tt, vt of vd?', 'Dan: is het werkwoord bijzonder, zwak of sterk?', 'Dan pas schrijven!']),
  // Ronde 3: met bijzinnen (werkwoord achteraan) en woorden die hetzelfde klinken
  M('Robotstation', '#cbd5e1', '#475569', 'Werkwoord achteraan in de zin',
    'Ik schrijf het werkwoord goed, ook als het achteraan in een bijzin staat (Ik weet dat hij fietst).',
    ['In een bijzin (na dat, omdat, als) staat het werkwoord achteraan.', 'De regels blijven hetzelfde: Ik weet dat <b>hij</b> fiets<b>t</b>. Ik weet dat <b>jij</b> fiets<b>t</b>.']),
  M('Waterwereld Aqua', '#38bdf8', '#1d4ed8', 'Klinkt hetzelfde: t of d?',
    'Ik kies goed tussen vormen die hetzelfde klinken, zoals betaalt (tt) en betaald (vd).',
    ['tt bij hij/zij: stam + t → hij <b>betaalt</b>.', "vd: 't kofschip → hij heeft <b>betaald</b>.", 'Stam op d: hij <b>wordt</b>, hij <b>antwoordt</b>.']),
  M('Spiegelplaneet', '#e9d5ff', '#7e22ce', 'Sterke werkwoorden in lange zinnen',
    'Ik schrijf sterke werkwoorden goed in lange zinnen, vraagzinnen en bijzinnen.',
    ['Zoek eerst het onderwerp: wie doet het?', 'Ken je de rij? krijgen – kreeg – gekregen.']),
  M('Donderwolk', '#94a3b8', '#1e293b', 'Alles door elkaar (2)',
    'Ik schrijf alle soorten werkwoorden goed in de tt, vt en vd, ook in bijzinnen.',
    ['Werkwoord achteraan? Zoek het onderwerp in de bijzin.', 'Denk aan dt, tt en dd!']),
  // Ronde 4: expert
  M('Bloemenplaneet', '#bbf7d0', '#16a34a', 'Het vd als bijvoeglijk naamwoord',
    'Ik schrijf een voltooid deelwoord goed als het vóór een zelfstandig naamwoord staat (het geverfde hek).',
    ['Staat het vd vóór een zelfstandig naamwoord? Zwak: er komt een <b>e</b> achter: het geverf<b>de</b> hek.', 'Eindigt het vd op -en? Dan blijft het zo: de gestol<b>en</b> fiets.']),
  M('Draakkomeet', '#fdba74', '#9a3412', 'Sterk en zwak, expert',
    'Ik schrijf zwakke en sterke werkwoorden foutloos in alle tijden en zinnen.',
    ['Let op alle valkuilen tegelijk: dt, tt, dd, z/s, v/f en ge-.']),
  M('Het Zwarte Gat', '#4c1d95', '#020617', 'Engelse werkwoorden',
    'Ik schrijf Engelse werkwoorden goed in de tt, vt en vd (gamen, skaten, downloaden).',
    ['De stam is het werkwoord zonder -en: <b>game</b>, <b>skate</b>.', "Voor 't kofschip luister je naar de klank: gamen → m → <b>gamede</b>; skaten → t → <b>skatete</b>.", 'vd: ge- + stam + t/d: <b>gegamed</b>, <b>geskatet</b>.']),
  M('Supernova', '#fef08a', '#f97316', 'De eindmissie',
    'Ik schrijf alle werkwoorden foutloos: bijzonder, zwak, sterk, Engels, in alle tijden en zinnen.',
    ['Alles wat je geleerd hebt komt terug. Neem de tijd per zin!'])
];

// 18 voorwerpen voor de eigen planeet. plek: x (0-800) en rij (0 = horizon, 1 = voorgrond) of lucht.
const V = (id, naam, emoji, plek, uitleg) => ({ id, naam, emoji, plek, uitleg });
const VOORWERPEN = [
  V('huis', 'Huis', '🏠', { x: 250, rij: 1 }, 'Stel je eigen huis samen: muren, dak, deur en ramen.'),
  V('huisdier', 'Huisdier', '🐾', { x: 470, rij: 1 }, 'Kies een ruimtehuisdier en geef het een naam. Het vliegt mee op je missies!'),
  V('tuin', 'Bloementuin', '🌷', { x: 560, rij: 1 }, 'Een kleurrijke tuin vol bloemen.'),
  V('school', 'School', '🏫', { x: 120, rij: 0 }, 'Je eigen ruimteschool.'),
  V('boom', 'Bomen', '🌳', { x: 330, rij: 0 }, 'Groene bomen voor schaduw.'),
  V('vijver', 'Vijver', '🦆', { x: 650, rij: 1 }, 'Een vijver met eendjes.'),
  V('reuzenrad', 'Reuzenrad', '🎡', { x: 720, rij: 0 }, 'Een reuzenrad met uitzicht op de sterren.'),
  V('sterrenwacht', 'Sterrenwacht', '🔭', { x: 610, rij: 0 }, 'Kijk naar andere planeten.'),
  V('kasteel', 'Kasteel', '🏰', { x: 470, rij: 0 }, 'Een echt kasteel.'),
  V('toren', 'Uitkijktoren', '🗼', { x: 190, rij: 0 }, 'Een hoge toren.'),
  V('moestuin', 'Moestuin', '🥕', { x: 90, rij: 1 }, 'Groente kweken op je planeet.'),
  V('hut', 'Hut', '🛖', { x: 400, rij: 0 }, 'Een gezellige hut.'),
  V('vlag', 'Eigen vlag', '🚩', { x: 545, rij: 0 }, 'Laat zien dat dit jouw planeet is!'),
  V('snoepwinkel', 'Snoepwinkel', '🍭', { x: 740, rij: 1 }, 'Een winkel vol snoep.'),
  V('vulkaan', 'Vulkaan', '🌋', { x: 40, rij: 0 }, 'Een (lieve) vulkaan.'),
  V('maan', 'Eigen maan', '🌙', { x: 690, lucht: 70 }, 'Een maan die om jouw planeet draait.'),
  V('regenboog', 'Regenboog', '🌈', { x: 130, lucht: 90 }, 'Een regenboog in de lucht.'),
  V('ufo', 'Ufo', '🛸', { x: 420, lucht: 60 }, 'Een ufo die op bezoek komt.')
];

const HUISDIEREN = [
  { soort: 'kat', naam: 'Ruimtekat' }, { soort: 'beer', naam: 'Sterrenbeer' }, { soort: 'haas', naam: 'Maanhaas' },
  { soort: 'uil', naam: 'Nachtuil' }, { soort: 'kikker', naam: 'Kraterkikker' }, { soort: 'octo', naam: 'Mini-octopus' },
  { soort: 'pluis', naam: 'Pluisbol' }, { soort: 'olifant', naam: 'Mini-olifant' }
];
const DIERKLEUREN = ['#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7', '#ec4899', '#ef4444', '#14b8a6', '#e2e8f0', '#78716c', '#1e293b', '#fde68a'];
const DIERPATRONEN = [{ id: 'geen', naam: 'Effen' }, { id: 'stippen', naam: 'Stippen' }, { id: 'strepen', naam: 'Strepen' }, { id: 'sterren', naam: 'Sterretjes' }];
const PLANEETKLEUREN = [
  { id: 'paars', naam: 'Paars', kleur: '#a855f7', kleur2: '#581c87' }, { id: 'blauw', naam: 'Blauw', kleur: '#38bdf8', kleur2: '#1e3a8a' },
  { id: 'groen', naam: 'Groen', kleur: '#4ade80', kleur2: '#166534' }, { id: 'roze', naam: 'Roze', kleur: '#f9a8d4', kleur2: '#9d174d' },
  { id: 'oranje', naam: 'Oranje', kleur: '#fdba74', kleur2: '#c2410c' }, { id: 'turkoois', naam: 'Turkoois', kleur: '#5eead4', kleur2: '#0f766e' },
  { id: 'rood', naam: 'Rood', kleur: '#f87171', kleur2: '#7f1d1d' }, { id: 'goud', naam: 'Goud', kleur: '#fde047', kleur2: '#a16207' }
];
// Onderdelen om het huis samen te stellen
const HUIS = {
  muur: ['#fef3c7', '#fecaca', '#bfdbfe', '#bbf7d0', '#e9d5ff', '#e5e7eb', '#fde68a', '#fdba74'],
  dak: [{ id: 'punt', naam: 'Puntdak' }, { id: 'plat', naam: 'Plat dak' }, { id: 'koepel', naam: 'Koepel' }, { id: 'toren', naam: 'Torentje' }],
  dakkleur: ['#dc2626', '#7c3aed', '#2563eb', '#16a34a', '#92400e', '#334155', '#ea580c', '#db2777'],
  deur: ['#92400e', '#dc2626', '#2563eb', '#16a34a', '#facc15', '#7c3aed'],
  ramen: [{ id: 'vierkant', naam: 'Vierkant' }, { id: 'rond', naam: 'Rond' }, { id: 'boog', naam: 'Boog' }]
};
const STANDAARD_HUIS = { muur: '#fef3c7', dak: 'punt', dakkleur: '#dc2626', deur: '#92400e', ramen: 'vierkant', schoorsteen: true };

module.exports = { NAAM, AFKORTINGEN, MISSIES, VOORWERPEN, HUISDIEREN, DIERKLEUREN, DIERPATRONEN, PLANEETKLEUREN, HUIS, STANDAARD_HUIS };
