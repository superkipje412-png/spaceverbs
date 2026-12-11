// Genereert de vragen voor de Sterrenmissies op Blobtopia: 16 missies × 100 vragen → data/missies.json
// Net als op de werkbladen staat achter elk werkwoord de tijd: (krijgen, vt), (bijten, tt), (verwerven, vd).
// Draai opnieuw met: npm run missies
const fs = require('fs');
const path = require('path');
const G = require('./maak-vragen');
const { Z, S, ZWAK, STERK, heeft, ond, IK, JIJ, HIJ, MV, GROEP, cap, zin, GAT, hulp, nuBijw, toenBijw,
  uitlegStam, uitlegStamT, uitlegOvt, uitlegVd, varianten, rng, schud, kies } = G;

const AFK = { tt: 'tegenwoordige tijd', vt: 'verleden tijd', vd: 'voltooid deelwoord' };

// ---------- extra werkwoorden ----------
// Sterke werkwoorden van de werkbladen en andere lastige sterke werkwoorden
const EXTRA_STERK = [
  S('krijgen', 'krijg', 'krijgt', 'kreeg', 'kregen', 'gekregen', 'h', 'een cadeau'),
  S('vangen', 'vang', 'vangt', 'ving', 'vingen', 'gevangen', 'h', 'de bal'),
  S('spreken', 'spreek', 'spreekt', 'sprak', 'spraken', 'gesproken', 'h', 'met de directeur'),
  S('buigen', 'buig', 'buigt', 'boog', 'bogen', 'gebogen', 'h', 'voor het publiek'),
  S('verkopen', 'verkoop', 'verkoopt', 'verkocht', 'verkochten', 'verkocht', 'h', 'het oude speelgoed', 'vv'),
  S('genezen', 'genees', 'geneest', 'genas', 'genazen', 'genezen', 'z', 'van de griep', 'lastig'),
  S('bevriezen', 'bevries', 'bevriest', 'bevroor', 'bevroren', 'bevroren', 'z', 'bijna van de kou', 'vv lastig'),
  S('verwerven', 'verwerf', 'verwerft', 'verwierf', 'verwierven', 'verworven', 'h', 'een plek in het team', 'vv lastig'),
  S('overtreffen', 'overtref', 'overtreft', 'overtrof', 'overtroffen', 'overtroffen', 'h', 'het record', 'vv lastig'),
  S('treffen', 'tref', 'treft', 'trof', 'troffen', 'getroffen', 'h', 'de roos', 'lastig'),
  S('bieden', 'bied', 'biedt', 'bood', 'boden', 'geboden', 'h', 'hulp', 'd lastig'),
  S('glijden', 'glijd', 'glijdt', 'gleed', 'gleden', 'gegleden', 'z', 'van de glijbaan', 'd lastig'),
  S('stelen', 'steel', 'steelt', 'stal', 'stalen', 'gestolen', 'h', 'een koekje', 'lastig'),
  S('fluiten', 'fluit', 'fluit', 'floot', 'floten', 'gefloten', 'h', 'een vrolijk deuntje', 't lastig'),
  S('wijzen', 'wijs', 'wijst', 'wees', 'wezen', 'gewezen', 'h', 'naar de kaart', 'lastig'),
  S('dragen', 'draag', 'draagt', 'droeg', 'droegen', 'gedragen', 'h', 'de zware tas'),
  S('sluiten', 'sluit', 'sluit', 'sloot', 'sloten', 'gesloten', 'h', 'de deur', 't lastig'),
  S('ruiken', 'ruik', 'ruikt', 'rook', 'roken', 'geroken', 'h', 'aan de bloemen', 'lastig'),
  S('schenken', 'schenk', 'schenkt', 'schonk', 'schonken', 'geschonken', 'h', 'thee in de beker')
];

// Engelse werkwoorden. `klank` = de laatste klank van de stam, voor 't kofschip
const E = (inf, stam, ott3, ovt, ovtmv, vd, aux, c, klank, ookVd) => ({ ...Z(inf, stam, ott3, ovt, ovtmv, vd, aux, c, 'engels'), klank, ookVd });
const ENGELS = [
  E('gamen', 'game', 'gamet', 'gamede', 'gameden', 'gegamed', 'h', 'met de buren', 'm'),
  E('skaten', 'skate', 'skatet', 'skatete', 'skateten', 'geskatet', 'h', 'in het park', 't'),
  E('racen', 'race', 'racet', 'racete', 'raceten', 'geracet', 'h', 'door de bocht', 's'),
  E('mailen', 'mail', 'mailt', 'mailde', 'mailden', 'gemaild', 'h', 'de juf', 'l'),
  E('chatten', 'chat', 'chat', 'chatte', 'chatten', 'gechat', 'h', 'met oma', 't'),
  E('downloaden', 'download', 'downloadt', 'downloadde', 'downloadden', 'gedownload', 'h', 'een spelletje', 'd'),
  E('surfen', 'surf', 'surft', 'surfte', 'surften', 'gesurft', 'h', 'op de golven', 'f'),
  E('crashen', 'crash', 'crasht', 'crashte', 'crashten', 'gecrasht', 'z', 'met de raket', 'sj'),
  E('checken', 'check', 'checkt', 'checkte', 'checkten', 'gecheckt', 'h', 'de post', 'k'),
  E('updaten', 'update', 'updatet', 'updatete', 'updateten', 'geüpdatet', 'h', 'de app', 't', ['geupdatet'])
];
const KOFKLANK = ['t', 'k', 'f', 's', 'ch', 'p', 'x', 'sj'];

// Bijzondere werkwoorden: per persoon een eigen vorm. '2i' = jij/je áchter het werkwoord.
// cs = aanvullingen in de zin; vdC = aanvullingen waarbij ook het voltooid deelwoord kan.
const B = (inf, tt, ovt, ovtmv, vd, aux, cs, vdC = [], ook = {}) =>
  ({ inf, tt, ovt, ovtmv, vd, aux, cs, vdC, ook, bijz: true, sterk: true, tags: ['bijz'], stam: tt[1], ott3: tt[3] });
const BIJZ = [
  B('zijn', { 1: 'ben', 2: 'bent', '2i': 'ben', 3: 'is', mv: 'zijn' }, 'was', 'waren', 'geweest', 'z',
    ['erg blij', 'heel moe', 'in de tuin', 'op het ruimtestation'], ['erg blij', 'heel moe', 'in de tuin', 'op het ruimtestation']),
  B('hebben', { 1: 'heb', 2: 'hebt', '2i': 'heb', 3: 'heeft', mv: 'hebben' }, 'had', 'hadden', 'gehad', 'h',
    ['veel honger', 'een nieuwe fiets', 'goed nieuws', 'een hond'], ['veel honger', 'een nieuwe fiets', 'goed nieuws', 'een hond']),
  B('kunnen', { 1: 'kan', 2: 'kunt', '2i': 'kun', 3: 'kan', mv: 'kunnen' }, 'kon', 'konden', 'gekund', 'h',
    ['heel hard rennen', 'goed zwemmen', 'mooi tekenen'], [], { 2: ['kan'], '2i': ['kan'] }),
  B('mogen', { 1: 'mag', 2: 'mag', '2i': 'mag', 3: 'mag', mv: 'mogen' }, 'mocht', 'mochten', null, 'h',
    ['een ijsje kiezen', 'buiten spelen', 'lang opblijven']),
  B('willen', { 1: 'wil', 2: 'wilt', '2i': 'wil', 3: 'wil', mv: 'willen' }, 'wilde', 'wilden', 'gewild', 'h',
    ['astronaut worden', 'naar Mars vliegen', 'een hond'], ['een hond'], { 2: ['wil'], ovt: ['wou'], ovtmv: ['wouden'] }),
  B('zullen', { 1: 'zal', 2: 'zult', '2i': 'zul', 3: 'zal', mv: 'zullen' }, 'zou', 'zouden', null, 'h',
    ['je helpen', 'de afwas doen', 'op tijd komen'], [], { 2: ['zal'], '2i': ['zal'] })
];

// Voltooid deelwoord als bijvoeglijk naamwoord (het geverfde hek, de gestolen fiets)
const BN = [
  ['Het ___ hek glimt in de zon.', 'verven', 'geverfd', 'geverfde'], ['De ___ taart ruikt heerlijk.', 'bakken', 'gebakken', 'gebakken'],
  ['Mijn ___ fiets is weer terug.', 'stelen', 'gestolen', 'gestolen'], ['Het ___ brood is helemaal zwart.', 'verbranden', 'verbrand', 'verbrande'],
  ['De ___ vaas ligt op de grond.', 'breken', 'gebroken', 'gebroken'], ['Het ___ ei is nog warm.', 'koken', 'gekookt', 'gekookte'],
  ['De ___ jas hangt nog op school.', 'vergeten', 'vergeten', 'vergeten'], ['Het ___ werkblad ligt op tafel.', 'printen', 'geprint', 'geprinte'],
  ['De ___ kat is weer veilig thuis.', 'redden', 'gered', 'geredde'], ['Het ___ glas staat klaar.', 'vullen', 'gevuld', 'gevulde'],
  ['De ___ sleutel is gevonden.', 'verliezen', 'verloren', 'verloren'], ['De ___ brief ligt in de brievenbus.', 'schrijven', 'geschreven', 'geschreven'],
  ['De ___ boodschappen staan in de keuken.', 'betalen', 'betaald', 'betaalde'], ['De ___ taart komt morgen.', 'beloven', 'beloofd', 'beloofde'],
  ['De ___ stickers zitten scheef.', 'plakken', 'geplakt', 'geplakte'], ['De ___ ster hangt aan het raam.', 'knippen', 'geknipt', 'geknipte'],
  ['Het ___ huis is heel mooi.', 'tekenen', 'getekend', 'getekende'], ['De ___ vijver is spiegelglad.', 'bevriezen', 'bevroren', 'bevroren'],
  ['Het ___ potje telt mee.', 'winnen', 'gewonnen', 'gewonnen'], ['De ___ sokken zijn weer droog.', 'wassen', 'gewassen', 'gewassen'],
  ['Het ___ doelpunt was prachtig.', 'scoren', 'gescoord', 'gescoorde'], ['De ___ hut staat in het bos.', 'bouwen', 'gebouwd', 'gebouwde'],
  ['De ___ schoenen glimmen.', 'poetsen', 'gepoetst', 'gepoetste'], ['De ___ boeken moeten terug naar de bieb.', 'lenen', 'geleend', 'geleende'],
  ['Het ___ lied was prachtig.', 'zingen', 'gezongen', 'gezongen'], ['De ___ chocolade plakt aan mijn handen.', 'smelten', 'gesmolten', 'gesmolten'],
  ['De ___ grap was heel grappig.', 'vertellen', 'verteld', 'vertelde'], ['De ___ planeet heet Blobtopia.', 'ontdekken', 'ontdekt', 'ontdekte'],
  ['Het ___ pakketje is eindelijk binnen.', 'verwachten', 'verwacht', 'verwachte'], ['De ___ vis ligt op het bord.', 'vangen', 'gevangen', 'gevangen'],
  ['De ___ fouten zijn nu goed.', 'verbeteren', 'verbeterd', 'verbeterde'], ['Het ___ verhaal was spannend.', 'lezen', 'gelezen', 'gelezen'],
  ['De ___ ramen zijn weer schoon.', 'poetsen', 'gepoetst', 'gepoetste'], ['Het ___ cadeau ligt onder de boom.', 'kopen', 'gekocht', 'gekochte']
].map(([zinTekst, ww, vd, antwoord]) => ({ zinTekst, ww, vd, antwoord }));

// ---------- verzamelingen werkwoorden ----------
const vind = namen => namen.map(n => [...ZWAK, ...STERK, ...EXTRA_STERK].find(v => v.inf === n));
const BASIS_ZWAK = ZWAK.filter(v => !heeft(v, 'lastig') && !heeft(v, 'vv'));
const LASTIG_ZWAK = ZWAK.filter(v => heeft(v, 'lastig') || heeft(v, 'vv'));
const BASIS_STERK = [...STERK.filter(v => !heeft(v, 'd') && !['vergeten', 'verliezen', 'verdwijnen'].includes(v.inf)), ...vind(['krijgen', 'vangen', 'spreken', 'buigen', 'verkopen'])];
const LASTIG_STERK = [...EXTRA_STERK.filter(v => heeft(v, 'lastig')), ...STERK.filter(v => heeft(v, 'd') || ['vergeten', 'verliezen', 'verdwijnen'].includes(v.inf))];
const HOMOFOON = vind(['betalen', 'beloven', 'verhuizen', 'vertellen', 'herhalen', 'verbeteren', 'ontdekken', 'verwachten', 'verven', 'leven',
  'reizen', 'antwoorden', 'landen', 'schudden', 'redden', 'trainen', 'scoren', 'worden', 'vinden', 'rijden', 'snijden', 'bieden', 'glijden']);
const ALLES = [...BASIS_ZWAK, ...LASTIG_ZWAK, ...BASIS_STERK, ...LASTIG_STERK];

// ---------- de 16 missies ----------
// niveau 1: gewone zinnen · 2: + jij/je en vraagzinnen · 3: + bijzinnen (werkwoord achteraan) · 4: expert
const T3 = ['tt', 'vt', 'vd'];
const SPECS = [
  { ww: [BIJZ], tijden: ['tt', 'vt'], niveau: 1 },
  { ww: [BASIS_STERK], tijden: T3, niveau: 1 },
  { ww: [BASIS_ZWAK], tijden: T3, niveau: 1 },
  { ww: [BASIS_ZWAK, BASIS_STERK], tijden: T3, niveau: 1 },
  { ww: [BIJZ], tijden: T3, niveau: 2 },
  { ww: [LASTIG_STERK], tijden: T3, niveau: 2 },
  { ww: [LASTIG_ZWAK], tijden: T3, niveau: 2 },
  { ww: [BIJZ, LASTIG_ZWAK, BASIS_STERK, LASTIG_STERK], tijden: T3, niveau: 2 },
  { ww: [BIJZ, BASIS_STERK, BASIS_ZWAK], tijden: T3, niveau: 3, veelBijzin: true },
  { ww: [HOMOFOON], tijden: T3, niveau: 3 },
  { ww: [BASIS_STERK, LASTIG_STERK], tijden: T3, niveau: 3 },
  { ww: [BIJZ, ...[ALLES]], tijden: T3, niveau: 3 },
  { ww: [BASIS_ZWAK, LASTIG_ZWAK], tijden: T3, niveau: 4, bn: 34 },
  { ww: [LASTIG_STERK, LASTIG_ZWAK], tijden: T3, niveau: 4, bn: 20 },
  { ww: [ENGELS], tijden: T3, niveau: 4 },
  { ww: [BIJZ, ALLES, ENGELS], tijden: T3, niveau: 4, bn: 15 }
];

const ONDERWERPEN = {
  1: [...IK, ...HIJ, ...MV],
  2: [...IK, ...JIJ, ...HIJ, ...MV, ...GROEP]
};
const ondVoor = n => (n === 1 ? ONDERWERPEN[1] : ONDERWERPEN[2]);
const PATRONEN = { 1: ['gewoon', 'inversie'], 2: ['gewoon', 'inversie', 'vraag'], 3: ['gewoon', 'inversie', 'vraag', 'bijzin'], 4: ['gewoon', 'inversie', 'vraag', 'bijzin'] };
const BIJZIN_NU = ['Ik weet dat', 'Juf zegt dat', 'Het is leuk dat', 'Ik zie dat'];
const BIJZIN_TOEN = ['Ik weet dat', 'Juf zegt dat', 'Opa vertelt dat', 'Het was leuk dat'];
const FRONT = { tt: ['Vandaag', 'Nu', 'Morgen'], vt: ['Gisteren', 'Vroeger', 'Vorige week'], vd: ['Gisteren', 'Vorige week'] };

// ---------- vormen en uitleg ----------
const inversie = patroon => patroon === 'inversie' || patroon === 'vraag';
function vorm(v, tijd, o, inv) {
  if (tijd === 'vd') return { antw: v.vd, ook: v.ookVd || [] };
  if (tijd === 'vt') {
    const k = o.p === 'mv' ? 'ovtmv' : 'ovt';
    return { antw: v[k], ook: (v.ook && v.ook[k]) || [] };
  }
  if (v.bijz) {
    const k = o.p === 2 ? (inv ? '2i' : 2) : o.p;
    return { antw: v.tt[k], ook: v.ook[k] || [] };
  }
  if (o.p === 1) return { antw: v.stam, ook: [] };
  if (o.p === 2) return { antw: inv ? v.stam : v.ott3, ook: [] };
  if (o.p === 3) return { antw: v.ott3, ook: [] };
  return { antw: v.inf, ook: [] };
}
function soortNaam(v) { return v.bijz ? 'bijzonder ww' : heeft(v, 'engels') ? 'Engels ww' : v.sterk ? 'sterk ww' : 'zwak ww'; }
function uitleg(v, tijd, o, inv, antw, patroon) {
  let u = `<b>${tijd}</b> = ${AFK[tijd]}. `;
  if (patroon === 'bijzin') u += `In een bijzin staat het werkwoord achteraan. Het onderwerp is <b>${o.m}</b>. `;
  if (v.bijz) {
    u += `<b>${v.inf}</b> is een bijzonder werkwoord. `;
    if (tijd === 'tt') u += `Rij: ik ${v.tt[1]}, jij ${v.tt[2]} (${v.tt['2i']} jij?), hij ${v.tt[3]}, wij ${v.tt.mv}. Hier: <b>${antw}</b>.`;
    else if (tijd === 'vt') u += `Verleden tijd: ${v.ovt} (één), ${v.ovtmv} (meer). Hier: <b>${antw}</b>.`;
    else u += `Voltooid deelwoord: <b>${v.vd}</b>.`;
    return u;
  }
  if (tijd === 'tt') {
    if (o.p === 1) return u + uitlegStam(v);
    if (o.p === 2) return u + (inv ? `<b>${o.m}</b> staat achter het werkwoord → <b>geen t</b>: ${v.stam} ${o.m}.` : uitlegStamT(v, `<b>${o.m}</b> staat vóór het werkwoord`));
    if (o.p === 3) return u + uitlegStamT(v, `<b>${o.m}</b> is ${o.groep ? 'één groep, dus enkelvoud' : 'één ander'}`);
    return u + `<b>${o.m}</b> is meervoud → het hele werkwoord: <b>${v.inf}</b>.`;
  }
  const mv = o.p === 'mv';
  if (heeft(v, 'engels')) {
    const inKof = KOFKLANK.includes(v.klank);
    const uitgang = tijd === 'vt' ? (inKof ? 'te' : 'de') + (mv ? 'n' : '') : (inKof ? 't' : 'd');
    return u + `Engels werkwoord. Stam: <b>${v.stam}</b>. Je hoort aan het eind een <b>${v.klank}</b>: die zit ${inKof ? '' : 'niet '}in 't kofschip → <b>-${uitgang}</b>. ${tijd === 'vd' ? 'Met ge- ervoor: ' : ''}<b>${antw}</b>.`;
  }
  if (v.sterk) {
    const rij = `${v.inf} – ${v.ovt} – ${v.vd}`;
    return u + `<b>${v.inf}</b> is een sterk werkwoord: de klinker verandert. Onthoud: ${rij}. Hier: <b>${antw}</b>.`;
  }
  return u + (tijd === 'vt' ? uitlegOvt(v, mv) : uitlegVd(v));
}

// ---------- zinnen maken ----------
function zinnen(v, tijd, niveau, spec) {
  const uit = [];
  const onderwerpen = ondVoor(niveau);
  let patronen = PATRONEN[niveau];
  if (spec.veelBijzin) patronen = [...patronen, 'bijzin', 'bijzin'];
  if (tijd === 'vd' && v.bijz && !v.vdC.length) return uit;
  if (tijd === 'vd' && !v.vd) return uit;
  const aanvullingen = v.bijz ? (tijd === 'vd' ? v.vdC : v.cs) : [v.c];
  for (const o of onderwerpen) for (const patroon of new Set(patronen)) for (const c of aanvullingen) {
    const inv = inversie(patroon);
    const { antw, ook } = vorm(v, tijd, o, inv);
    // bijwoorden van tijd: bij bijzondere werkwoorden alleen vooraan (zodat de zin natuurlijk blijft)
    const bijw = v.bijz ? [''] : (tijd === 'tt' ? nuBijw(v) : toenBijw(v)).slice(0, 3);
    for (const b of bijw) {
      let z, hoofdletter = false;
      if (tijd === 'vd') {
        const h = hulp(v, o, inv);
        if (patroon === 'gewoon') z = zin(o.s, h, b, c, GAT + '.');
        else if (patroon === 'inversie') z = zin(b ? cap(b) : FRONT.vd[uit.length % 2], h, o.m, c, GAT + '.');
        else if (patroon === 'vraag') z = zin(cap(h), o.m, b, c, GAT + '?');
        else z = zin((uit.length % 2 ? BIJZIN_TOEN[1] : BIJZIN_TOEN[0]), o.m, b, c, hulp(v, o, false), GAT + '.');
      } else {
        if (patroon === 'gewoon') z = zin(o.s, GAT, b, c + '.');
        else if (patroon === 'inversie') z = zin(b ? cap(b) : FRONT[tijd][uit.length % FRONT[tijd].length], GAT, o.m, c + '.');
        else if (patroon === 'vraag') { z = zin(GAT, o.m, b, c + '?'); hoofdletter = true; }
        else {
          const intro = (tijd === 'tt' ? BIJZIN_NU : BIJZIN_TOEN)[uit.length % 4];
          z = zin(intro, o.m, b, c, GAT + '.');
        }
      }
      // in een bijzin met 'je' als onderwerp is 'je' na 'dat' prima; 'Je' bovenaan alleen als onderwerp
      uit.push({ zin: z, antwoord: antw, ook, v, tijd, hoofdletter, patroon,
        uitleg: uitleg(v, tijd, o, inv && patroon !== 'bijzin', antw, patroon),
        regel: `${tijd} · ${soortNaam(v)}${patroon === 'bijzin' ? ' · bijzin' : ''}` });
    }
  }
  return uit;
}

function bnVragen() {
  return BN.map(b => {
    const opEn = b.antwoord.endsWith('en');
    return {
      zin: b.zinTekst, antwoord: b.antwoord, ook: [], v: { inf: b.ww, vd: b.vd }, tijd: 'vd', bn: true, patroon: 'bn',
      regel: 'vd als bijvoeglijk naamwoord',
      uitleg: `<b>vd</b> = voltooid deelwoord. Het vd van ${b.ww} is <b>${b.vd}</b>. Het staat hier vóór een zelfstandig naamwoord. ` +
        (opEn ? `Het eindigt op -en, dus het blijft zo: <b>${b.antwoord}</b>.` : `Dan komt er een <b>e</b> achter: <b>${b.antwoord}</b>.`)
    };
  });
}
function bnOpties(k, r) {
  const a = k.antwoord, vd = k.v.vd;
  const fout = new Set();
  if (a !== vd) fout.add(vd);
  if (a.endsWith('de')) fout.add(a.slice(0, -2) + 'te');
  if (a.endsWith('te')) fout.add(a.slice(0, -2) + 'de');
  if (a.endsWith('en')) { fout.add(a.slice(0, -2) + 'de'); fout.add(a.slice(0, -2) + 'ene'); }
  if (a.startsWith('ge')) fout.add(a.slice(2));
  fout.delete(a);
  return schud([a, ...schud([...fout], r).slice(0, 3)], r);
}

function bouwMissies() {
  const alle = [];
  SPECS.forEach((spec, m) => {
    const r = rng(5000 + m * 131);
    const werkwoorden = [...new Set(spec.ww.flat())];
    let kandidaten = [];
    for (const v of werkwoorden) for (const tijd of spec.tijden) kandidaten.push(...zinnen(v, tijd, spec.niveau, spec));
    let gekozen;
    if (spec.bn) {
      const bn = schud(bnVragen(), r).slice(0, spec.bn);
      gekozen = schud([...kies(kandidaten, 100 - bn.length, r, k => k.tijd), ...bn], r);
    } else gekozen = kies(kandidaten, 100, r, k => k.tijd);
    const mkElke = spec.niveau <= 2 ? 5 : 10; // meerkeuze: 20% in ronde 1-2, 10% daarna
    gekozen.forEach((k, i) => {
      const vraag = {
        id: `m${m + 1}-${String(i + 1).padStart(3, '0')}`, planeet: 10 + m, missie: m, type: 'open',
        zin: k.zin, ww: k.v.inf, tijd: k.tijd, antwoord: k.antwoord, regel: k.regel, uitleg: k.uitleg, sterk: !!k.v.sterk
      };
      if (k.ook && k.ook.length) vraag.ook = k.ook;
      if (k.hoofdletter) vraag.hoofdletter = true;
      if (i % mkElke === 2 && !vraag.ook) {
        vraag.type = 'mk';
        if (k.bn) vraag.opties = bnOpties(k, r);
        else {
          const { swaps, vormen } = varianten(k.antwoord, k.v.bijz ? { ...k.v, ovt: k.v.ovt, vd: k.v.vd || '' } : k.v);
          const extra = k.v.bijz ? Object.values(k.v.tt).filter(x => x !== k.antwoord) : [];
          const fout = [];
          for (const x of schud([...extra, ...swaps], r)) if (fout.length < 2 && !fout.includes(x) && x !== k.antwoord) fout.push(x);
          for (const x of schud(vormen, r)) if (fout.length < 3 && !fout.includes(x) && x !== k.antwoord) fout.push(x);
          vraag.opties = schud([k.antwoord, ...fout], r);
        }
      }
      alle.push(vraag);
    });
  });
  return alle;
}

if (require.main === module) {
  const vragen = bouwMissies();
  fs.writeFileSync(path.join(__dirname, '..', 'data', 'missies.json'), JSON.stringify(vragen, null, 1));
  const tel = {};
  for (const v of vragen) tel[v.missie] = (tel[v.missie] || 0) + 1;
  console.log(`✔ ${vragen.length} missievragen geschreven naar data/missies.json`, tel);
}

module.exports = { bouwMissies };
