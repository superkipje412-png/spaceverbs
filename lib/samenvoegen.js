// Gegevens van een collega (een ander spaceverbs.db-bestand) toevoegen aan deze database,
// zonder dat er iets van de eigen gegevens verloren gaat.
// - Het bestand mag een losse spaceverbs.db zijn (eventueel met spaceverbs.db-wal erbij) of een zip met die bestanden.
// - Alles krijgt nieuwe nummers (id's), zodat niets botst met de eigen gegevens.
// - Bestaat een inlognaam van een leerling al, dan krijgt de leerling van de collega een nieuwe inlognaam.
// - Alles gebeurt in één keer: lukt iets niet, dan verandert er niets.
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

class SamenvoegFout extends Error { constructor(status, bericht) { super(bericht); this.status = status; } }

// ---------- zip uitpakken (alleen wat we nodig hebben: de .db en .db-wal) ----------
function uitZip(buf) {
  let eind = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eind = i; break; }
  if (eind < 0) throw new SamenvoegFout(400, 'Dit zip-bestand kan niet worden gelezen.');
  const aantal = buf.readUInt16LE(eind + 10);
  let p = buf.readUInt32LE(eind + 16);
  const bestanden = [];
  for (let n = 0; n < aantal; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const methode = buf.readUInt16LE(p + 10), groot = buf.readUInt32LE(p + 20);
    const nl = buf.readUInt16LE(p + 28), el = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lokaal = buf.readUInt32LE(p + 42);
    const naam = buf.slice(p + 46, p + 46 + nl).toString('utf8');
    p += 46 + nl + el + cl;
    const basis = naam.split('/').pop();
    if (naam.includes('__MACOSX') || basis.startsWith('._')) continue; // rommel van een Mac
    if (!/\.db(-wal)?$/i.test(basis)) continue;
    const lnl = buf.readUInt16LE(lokaal + 26), lel = buf.readUInt16LE(lokaal + 28);
    const start = lokaal + 30 + lnl + lel, data = buf.slice(start, start + groot);
    const inhoud = methode === 0 ? data : methode === 8 ? zlib.inflateRawSync(data) : null;
    if (inhoud) bestanden.push({ naam: basis, map: path.dirname(naam), inhoud });
  }
  const dbs = bestanden.filter(b => /\.db$/i.test(b.naam));
  if (!dbs.length) throw new SamenvoegFout(400, 'In dit zip-bestand staat geen spaceverbs.db.');
  if (dbs.length > 1) {
    const mappen = [...new Set(dbs.map(b => b.map))];
    if (mappen.length > 1) throw new SamenvoegFout(400, 'In dit zip-bestand staan meerdere databases. Stuur er één tegelijk.');
  }
  const hoofd = dbs.find(b => b.naam.toLowerCase() === 'spaceverbs.db') || dbs[0];
  const wal = bestanden.find(b => b.naam === hoofd.naam + '-wal' && b.map === hoofd.map);
  return { db: hoofd.inhoud, wal: wal?.inhoud };
}

// De binnengekomen bytes omzetten naar een tijdelijk databasebestand
function maakBronBestand(buf, delen) {
  let db, wal;
  if (buf.slice(0, 4).toString('binary') === 'PK\u0003\u0004') ({ db, wal } = uitZip(buf));
  else if (delen) { // losse bestanden achter elkaar: "db:123,wal:45"
    let p = 0;
    for (const deel of String(delen).split(',')) {
      const [soort, lengte] = deel.split(':'); const n = Number(lengte);
      if (!Number.isInteger(n) || n < 0 || p + n > buf.length) throw new SamenvoegFout(400, 'De bestanden kwamen niet goed binnen.');
      if (soort === 'db') db = buf.slice(p, p + n); else if (soort === 'wal') wal = buf.slice(p, p + n);
      p += n;
    }
  } else db = buf;
  if (!db || db.slice(0, 16).toString('binary') !== 'SQLite format 3\u0000') throw new SamenvoegFout(400, 'Dit is geen SpaceVerbs-bestand. Kies het bestand spaceverbs.db (uit de map data) of een zip daarvan.');
  const map = fs.mkdtempSync(path.join(os.tmpdir(), 'sv-samen-'));
  fs.writeFileSync(path.join(map, 'bron.db'), db);
  if (wal) fs.writeFileSync(path.join(map, 'bron.db-wal'), wal);
  return map;
}

// ---------- samenvoegen ----------
// opties.eigen = true: de groepen komen onder het account van de leerkracht die toevoegt (geen extra leerkracht-accounts)
async function samenvoegen(db, buf, { delen, lkId, eigen = false, reservekopieMap } = {}) {
  const map = maakBronBestand(buf, delen);
  const { DatabaseSync } = require('node:sqlite');
  let bron;
  try {
    bron = new DatabaseSync(path.join(map, 'bron.db'));
    const tabellen = new Set(bron.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(t => t.name));
    for (const t of ['leerkrachten', 'groepen', 'leerlingen']) if (!tabellen.has(t)) throw new SamenvoegFout(400, 'Dit is geen SpaceVerbs-bestand.');
    const lees = t => tabellen.has(t) ? bron.prepare(`SELECT * FROM "${t}"`).all().map(r => ({ ...r })) : [];

    // alleen kolommen die in allebei de databases bestaan (de collega kan een oudere versie hebben)
    const doelKolommen = {};
    for (const t of ['leerkrachten', 'groepen', 'leerlingen', 'voortgang', 'pogingen', 'toetsen', 'sterren', 'uitleg_log', 'opnames'])
      doelKolommen[t] = new Set((await db.all(`PRAGMA table_info(${t})`)).map(k => k.name));
    const opdrachten = [];
    const voegToe = (t, rij) => {
      const k = Object.keys(rij).filter(x => doelKolommen[t].has(x) && rij[x] !== undefined);
      opdrachten.push([`INSERT INTO ${t} (${k.join(', ')}) VALUES (${k.map(() => '?').join(', ')})`, ...k.map(x => rij[x])]);
    };
    const volgende = async t => Number((await db.get(`SELECT COALESCE(MAX(id), 0) AS m FROM ${t}`)).m) + 1;

    const lks = lees('leerkrachten'), groepen = lees('groepen'), leerlingen = lees('leerlingen');
    if (!leerlingen.length && !groepen.length) throw new SamenvoegFout(400, 'In dit bestand staan nog geen groepen of leerlingen.');

    // Al eerder toegevoegd? Dan zouden alle leerlingen dubbel komen.
    for (const l of leerlingen) {
      if (await db.get('SELECT 1 AS x FROM leerlingen WHERE gebruikersnaam = ? AND wachtwoord = ? AND naam = ?', l.gebruikersnaam, l.wachtwoord, l.naam))
        throw new SamenvoegFout(409, `Deze gegevens lijken al te zijn toegevoegd: leerling ${l.naam} (${l.gebruikersnaam}) staat er al in. Er is niets veranderd.`);
    }

    // leerkrachten
    const lkMap = new Map(), verslagLk = [];
    let lkId2 = await volgende('leerkrachten');
    for (const k of lks) {
      if (eigen) { lkMap.set(k.id, lkId); continue; }
      const bestaand = await db.get('SELECT id, naam FROM leerkrachten WHERE lower(email) = lower(?)', k.email);
      if (bestaand) { lkMap.set(k.id, bestaand.id); verslagLk.push({ naam: bestaand.naam, email: k.email, nieuw: false }); continue; }
      const id = lkId2++;
      lkMap.set(k.id, id);
      voegToe('leerkrachten', { ...k, id, beheerder: 0 });
      verslagLk.push({ naam: k.naam, email: k.email, nieuw: true });
    }
    // groepen
    const groepMap = new Map(), verslagGroepen = [];
    let gId = await volgende('groepen');
    for (const g of groepen) {
      const leerkracht = lkMap.get(g.leerkracht_id);
      if (!leerkracht) continue;
      const id = gId++;
      groepMap.set(g.id, id);
      voegToe('groepen', { ...g, id, leerkracht_id: leerkracht, les_tot: null });
      verslagGroepen.push({ naam: g.naam, leerlingen: leerlingen.filter(l => l.groep_id === g.id).length });
    }
    // leerlingen (inlognaam al bezet? dan een nieuwe)
    const llMap = new Map(), hernoemd = [], bezet = new Set();
    let lId = await volgende('leerlingen');
    const vrij = async naam => !bezet.has(naam) && !(await db.get('SELECT 1 AS x FROM leerlingen WHERE gebruikersnaam = ?', naam));
    for (const l of leerlingen) {
      const groep = groepMap.get(l.groep_id);
      if (!groep) continue;
      let gebruikersnaam = l.gebruikersnaam;
      if (!await vrij(gebruikersnaam)) {
        const basis = gebruikersnaam.replace(/\d+$/, '') || 'leerling';
        for (let i = 0; i < 2000; i++) {
          const kandidaat = basis + (10 + crypto.randomInt(i < 50 ? 90 : 900));
          if (await vrij(kandidaat)) { gebruikersnaam = kandidaat; break; }
        }
        if (gebruikersnaam === l.gebruikersnaam) throw new SamenvoegFout(500, 'Kon geen nieuwe inlognaam maken voor ' + l.naam);
        hernoemd.push({ naam: l.naam, oud: l.gebruikersnaam, nieuw: gebruikersnaam, wachtwoord: l.wachtwoord });
      }
      bezet.add(gebruikersnaam);
      const id = lId++;
      llMap.set(l.id, id);
      voegToe('leerlingen', { ...l, id, groep_id: groep, gebruikersnaam });
    }
    // alles wat bij een leerling hoort
    const tellers = {};
    const perLeerling = async (t, metId) => {
      let id = metId ? await volgende(t) : 0;
      tellers[t] = 0;
      for (const r of lees(t)) {
        const ll = llMap.get(r.leerling_id);
        if (!ll) continue;
        const rij = { ...r, leerling_id: ll };
        if (metId) rij.id = id++;
        voegToe(t, rij); tellers[t]++;
      }
    };
    await perLeerling('voortgang', false);
    await perLeerling('pogingen', true);
    await perLeerling('toetsen', true);
    await perLeerling('sterren', false);
    await perLeerling('uitleg_log', true);
    // ingesproken uitleg van de collega (alleen als het een eigen account houdt; bestaande opnames blijven staan)
    if (!eigen) for (const o of lees('opnames')) {
      const k = lkMap.get(o.leerkracht_id);
      if (!k) continue;
      const kol = Object.keys(o).filter(x => doelKolommen.opnames.has(x));
      opdrachten.push([`INSERT OR IGNORE INTO opnames (${kol.join(', ')}) VALUES (${kol.map(() => '?').join(', ')})`, ...kol.map(x => x === 'leerkracht_id' ? k : o[x])]);
    }

    // eerst een reservekopie van de eigen gegevens (alleen bij een lokale database)
    let reservekopie = null;
    if (db.soort === 'lokaal' && reservekopieMap) {
      const stempel = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
      reservekopie = path.join(reservekopieMap, `reservekopie-${stempel}.db`);
      await db.exec(`VACUUM INTO '${reservekopie.replace(/'/g, "''")}'`);
    }
    // en dan alles in één keer (lukt iets niet, dan verandert er niets)
    await db.batch(opdrachten);
    return {
      leerkrachten: verslagLk, groepen: verslagGroepen, leerlingen: llMap.size, hernoemd,
      pogingen: tellers.pogingen, toetsen: tellers.toetsen, sterren: tellers.sterren,
      reservekopie: reservekopie && path.basename(reservekopie), eigen
    };
  } finally {
    try { bron?.close(); } catch { /* al dicht */ }
    fs.rmSync(map, { recursive: true, force: true });
  }
}

module.exports = { samenvoegen, SamenvoegFout };
