// SpaceVerbs — werkwoordspelling oefenen tussen de sterren.
// Start met: npm start   (Node.js 22 of nieuwer, geen extra pakketten nodig)
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

const db = require('./lib/db');
const { PLANETEN } = require('./lib/planeten');
const { norm, categorie, CATEGORIEEN } = require('./lib/fouten');
const SPEL = require('./lib/spel');
const BT = require('./lib/blobtopia');
const { samenvoegen, SamenvoegFout } = require('./lib/samenvoegen');
const { ALLE } = require('./scripts/maak-vragen');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');

// ---------- vragen laden ----------
const vragenBestand = path.join(__dirname, 'data', 'vragen.json');
if (!fs.existsSync(vragenBestand)) {
  fs.writeFileSync(vragenBestand, JSON.stringify(require('./scripts/maak-vragen').bouw(), null, 1));
}
const VRAGEN = JSON.parse(fs.readFileSync(vragenBestand, 'utf8'));
// Vragen voor de Sterrenmissies op Blobtopia (planeet = 10 + missienummer)
const missieBestand = path.join(__dirname, 'data', 'missies.json');
if (!fs.existsSync(missieBestand)) {
  fs.writeFileSync(missieBestand, JSON.stringify(require('./scripts/maak-missies').bouwMissies(), null, 1));
}
const MISSIEVRAGEN = JSON.parse(fs.readFileSync(missieBestand, 'utf8'));
const VRAAG = new Map([...VRAGEN, ...MISSIEVRAGEN].map(v => [v.id, v]));
const PER_PLANEET = PLANETEN.map((_, p) => VRAGEN.filter(v => v.planeet === p));
const PER_MISSIE = BT.MISSIES.map((_, m) => MISSIEVRAGEN.filter(v => v.missie === m));
const MISSIE_BASIS = 10; // planeetnummer van missie 0 in de tabellen voortgang/pogingen/toetsen
// Een antwoord is goed als het gelijk is aan het antwoord of aan een van de andere goede vormen (jij kunt / jij kan)
// Waar een vraag vandaan komt, voor de leerkracht (planeet of missie)
const plekNaam = v => (v.missie !== undefined ? `🚀 ${BT.MISSIES[v.missie].naam}` : PLANETEN[v.planeet].naam);
const isGoed = (v, antwoord) => [v.antwoord, ...(v.ook || [])].some(a => norm(a) === norm(antwoord));
const VORMEN = new Map(ALLE.map(w => [w.inf, { stam: w.stam, ott3: w.ott3, inf: w.inf, ovt: w.ovt, ovtmv: w.ovtmv, vd: w.vd }]));
const AANTAL = p => PER_PLANEET[p].length;

// ---------- hulpjes ----------
function hash(wachtwoord) {
  const zout = crypto.randomBytes(16).toString('hex');
  return zout + ':' + crypto.scryptSync(wachtwoord, zout, 32).toString('hex');
}
function klopt(wachtwoord, opgeslagen) {
  const [zout, h] = opgeslagen.split(':');
  const test = crypto.scryptSync(wachtwoord, zout, 32);
  return crypto.timingSafeEqual(test, Buffer.from(h, 'hex'));
}
const schud = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nu = () => new Date().toISOString();
// De datum van vandaag in Nederland (JJJJ-MM-DD), voor de dagstart
const vandaag = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date());

class Fout extends Error { constructor(status, bericht) { super(bericht); this.status = status; } }

function cookies(req) {
  const uit = {};
  for (const deel of (req.headers.cookie || '').split(';')) {
    const [k, ...v] = deel.trim().split('=');
    if (k) uit[k] = decodeURIComponent(v.join('='));
  }
  return uit;
}
async function sessie(req) {
  const token = cookies(req).sv;
  if (!token) return null;
  return await db.get('SELECT * FROM sessies WHERE token = ?', token) || null;
}
async function nieuweSessie(res, soort, id) {
  const token = crypto.randomBytes(32).toString('hex');
  await db.run('INSERT INTO sessies (token, soort, gebruiker_id) VALUES (?, ?, ?)', token, soort, id);
  // Online (achter https) krijgt het inlogkoekje ook de Secure-vlag
  const veilig = res.req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `sv=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${60 * 60 * 24 * 180}${veilig}`);
}

// Eenvoudige rem op inlogpogingen per IP
const pogingenPerIp = new Map();
function remInlog(req) {
  // Online komt iedereen binnen via de proxy van de host; het echte adres staat dan in x-forwarded-for
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',')[0].trim();
  const t = Date.now();
  const lijst = (pogingenPerIp.get(ip) || []).filter(x => t - x < 60_000);
  lijst.push(t);
  pogingenPerIp.set(ip, lijst);
  if (lijst.length > 30) throw new Fout(429, 'Te veel pogingen. Wacht even een minuutje.');
}

const WOORDEN = ['raket', 'komeet', 'ster', 'maan', 'planeet', 'alien', 'robot', 'zon', 'meteoor', 'galaxy', 'ufo', 'nova'];
const maakWachtwoord = () => WOORDEN[crypto.randomInt(WOORDEN.length)] + (10 + crypto.randomInt(90));
async function maakGebruikersnaam(naam) {
  const delen = naam.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, '').split(' ').filter(Boolean);
  const basis = (delen[0] || 'leerling').slice(0, 10) + (delen.length > 1 ? delen[delen.length - 1][0] : '');
  for (let i = 0; i < 1000; i++) {
    const kandidaat = basis + (10 + crypto.randomInt(i < 50 ? 90 : 900));
    if (!await db.get('SELECT 1 FROM leerlingen WHERE gebruikersnaam = ?', kandidaat)) return kandidaat;
  }
  throw new Fout(500, 'Kon geen gebruikersnaam maken');
}

// ---------- spelregels ----------
async function gedaanPerPlaneet(leerlingId) {
  const rijen = await db.all('SELECT planeet, COUNT(*) AS n FROM voortgang WHERE leerling_id = ? AND goed > 0 GROUP BY planeet', leerlingId);
  const uit = PLANETEN.map(() => 0);
  for (const r of rijen) uit[r.planeet] = r.n;
  return uit;
}
const lesActief = groep => !!groep.les_tot && groep.les_tot > nu();
function dierentuin(groep) {
  const per = groep.minuten_per_dier * 60;
  const aantal = Math.min(SPEL.DIEREN.length, Math.floor(groep.dierentuin_sec / per));
  return {
    per_dier_min: groep.minuten_per_dier, sec: groep.dierentuin_sec, ontgrendeld: aantal, totaal: SPEL.DIEREN.length,
    naar_volgende: aantal >= SPEL.DIEREN.length ? 1 : (groep.dierentuin_sec % per) / per,
    min_tot_volgende: aantal >= SPEL.DIEREN.length ? 0 : Math.ceil((per - (groep.dierentuin_sec % per)) / 60),
    les_actief: lesActief(groep), les_tot: lesActief(groep) ? groep.les_tot : null
  };
}
function blobVan(l) {
  let b;
  try { b = JSON.parse(l.blob); } catch { return null; }
  if (!b) return null;
  // oude blobs hadden één accessoire, nu kan een blob alles tegelijk dragen
  if (!Array.isArray(b.accessoires)) b.accessoires = b.accessoire && b.accessoire !== 'geen' ? [b.accessoire] : [];
  delete b.accessoire;
  return b;
}
// Hoogste planeet waarop de leerling mag oefenen (tijdens een herhalingsster blijft de volgende planeet dicht).
const hoogstePlaneet = l => (l.herhaling ?? l.planeet);
// Wat moet een leerling vandaag eerst doen voordat hij of zij verder mag op de huidige planeet?
// 1. dagstart: herhaling van de gehaalde planeten (alleen als er al iets gehaald is)
// 2. uitleg: de interactieve uitlegfilm van de huidige planeet
function eersteStap(l) {
  if (l.herhaling !== null || l.planeet >= PLANETEN.length) return null;
  const dag = vandaag();
  if (l.planeet > 0 && l.dagstart_dag !== dag) return 'dagstart';
  if (!(l.uitleg_dag === dag && l.uitleg_planeet === l.planeet)) return 'uitleg';
  return null;
}
function eerstStapKlaar(l, p) {
  const stap = p === l.planeet ? eersteStap(l) : null;
  if (stap === 'dagstart') throw new Fout(403, 'Doe eerst je dagstart-herhaling!');
  if (stap === 'uitleg') throw new Fout(403, 'Bekijk eerst de uitlegfilm van deze planeet!');
}
// Gemengde vragen uit alle planeten t/m planeet k, eerlijk verdeeld.
function gemengd(k, n) {
  const stapels = PER_PLANEET.slice(0, k + 1).map(schud);
  const uit = [];
  for (let i = 0; uit.length < n; i++) {
    const stapel = stapels[i % stapels.length];
    if (stapel.length) uit.push(stapel.pop());
  }
  return schud(uit);
}
function vraagVoorLeerling(v) {
  const { id, type, zin, ww, opties, hoofdletter, planeet, tijd } = v;
  return { id, type, zin, ww, opties, hoofdletter, planeet, tijd };
}

// ---------- Blobtopia ----------
const opBlobtopia = l => l.planeet >= PLANETEN.length;
function thuisVan(l) {
  let t = {};
  try { t = JSON.parse(l.thuis) || {}; } catch { /* nog niets */ }
  return { kleur: null, doel: null, voorwerpen: [], huis: null, huisdier: null, ...t };
}
const bewaarThuis = (l, t) => db.run('UPDATE leerlingen SET thuis = ? WHERE id = ?', JSON.stringify(t), l.id);
async function gedaanMissie(leerlingId, m) {
  return (await db.get('SELECT COUNT(*) AS n FROM voortgang WHERE leerling_id = ? AND planeet = ? AND goed > 0', leerlingId, MISSIE_BASIS + m)).n;
}
function magMissie(l, m) {
  m = Number(m);
  if (!opBlobtopia(l) || !Number.isInteger(m) || m < 0 || m >= BT.MISSIES.length || m > l.missie) throw new Fout(403, 'Deze missie is nog op slot.');
  return m;
}
async function blobtopiaStatus(l) {
  const t = thuisVan(l);
  const rijen = await db.all('SELECT planeet, COUNT(*) AS n FROM voortgang WHERE leerling_id = ? AND planeet >= ? AND goed > 0 GROUP BY planeet', l.id, MISSIE_BASIS);
  // gekochte sterren uit de winkel: die staan aan de hemel achter Blobtopia
  const gekocht = await db.all('SELECT beeld, nr FROM sterren WHERE leerling_id = ?', l.id);
  return {
    naam: BT.NAAM, thuis: t, missie: l.missie, klaar: l.missie >= BT.MISSIES.length,
    sterrenbeelden: SPEL.STERRENBEELDEN.map(b => {
      const nrs = gekocht.filter(g => g.beeld === b.id).map(g => g.nr);
      return { id: b.id, naam: b.naam, sterren: b.sterren, lijnen: b.lijnen, gekocht: nrs, vol: nrs.length === b.sterren.length };
    }).filter(b => b.gekocht.length),
    missies: BT.MISSIES.map((m, i) => {
      const gedaan = rijen.find(r => r.planeet === MISSIE_BASIS + i)?.n || 0;
      return { ...m, nr: i, gedaan, totaal: PER_MISSIE[i].length,
        status: i < l.missie ? 'klaar' : i === l.missie ? 'huidig' : 'slot',
        toets_open: i === l.missie && gedaan >= PER_MISSIE[i].length && !!t.doel };
    })
  };
}
async function leerlingStatus(l) {
  const gedaan = await gedaanPerPlaneet(l.id);
  const groep = await db.get('SELECT * FROM groepen WHERE id = ?', l.groep_id);
  return {
    eerste_stap: eersteStap(l),
    leerling: { id: l.id, naam: l.naam, munten: l.munten, planeet: l.planeet, herhaling: l.herhaling, reeks: l.reeks, blob: blobVan(l), oefen_min: Math.round(l.oefen_sec / 60) },
    groep: { naam: groep.naam },
    planeten: PLANETEN.map((p, i) => ({
      ...p, gedaan: gedaan[i], totaal: AANTAL(i),
      status: i < l.planeet ? 'klaar' : i === l.planeet && l.herhaling === null ? 'huidig' : 'slot',
      toets_open: i === l.planeet && l.herhaling === null && gedaan[i] >= AANTAL(i)
    })),
    // herhalingssterren: ster k ligt tussen planeet k en planeet k + 1
    sterren: PLANETEN.slice(0, -1).map((_, k) => ({
      nr: k, na: PLANETEN[k].naam, voor: PLANETEN[k + 1].naam,
      status: l.herhaling === k ? 'huidig' : k < l.planeet - 1 || (k === l.planeet - 1 && l.herhaling === null) ? 'klaar' : 'slot'
    })),
    herhaling: { aantal: SPEL.HERHALING_AANTAL, nodig: SPEL.HERHALING_NODIG },
    dierentuin: dierentuin(groep),
    accessoires: SPEL.ACCESSOIRES.map(a => ({ ...a, open: a.planeet < l.planeet })),
    blobtopia: opBlobtopia(l) ? await blobtopiaStatus(l) : null
  };
}

// Tijd en dierentuin bijwerken, geeft een nieuw dier terug als dat net ontgrendeld is.
async function telTijd(l, sec) {
  sec = Math.max(0, Math.min(SPEL.MAX_SEC_PER_VRAAG, Math.ceil(Number(sec) || 0)));
  const groep = await db.get('SELECT * FROM groepen WHERE id = ?', l.groep_id);
  const voor = dierentuin(groep).ontgrendeld;
  await db.run('UPDATE leerlingen SET oefen_sec = oefen_sec + ?, laatst_actief = ? WHERE id = ?', sec, nu(), l.id);
  // De dierentuin groeit alleen tijdens een oefenles die de leerkracht heeft aangezet (dus niet thuis).
  if (!lesActief(groep)) return null;
  await db.run('UPDATE groepen SET dierentuin_sec = dierentuin_sec + ? WHERE id = ?', sec, groep.id);
  const na = dierentuin({ ...groep, dierentuin_sec: groep.dierentuin_sec + sec }).ontgrendeld;
  return na > voor ? SPEL.DIEREN[na - 1] : null;
}

// Adressen van deze computer op het netwerk (wifi/kabel), zodat leerlingen in hetzelfde netwerk kunnen meedoen
function netwerkLinks() {
  const uit = [];
  for (const [naam, lijst] of Object.entries(os.networkInterfaces())) {
    for (const a of lijst || []) {
      if (a.family !== 'IPv4' && a.family !== 4) continue;
      if (a.internal || a.address.startsWith('169.254.')) continue;
      // virtuele netwerkkaarten (VirtualBox, Docker, WSL) achteraan
      const virtueel = /vbox|virtual|docker|vethernet|wsl|vmware|utun|bridge/i.test(naam);
      uit.push({ link: `http://${a.address}:${PORT}`, virtueel });
    }
  }
  return uit.sort((a, b) => a.virtueel - b.virtueel).map(a => a.link);
}

// ---------- verwijderen ----------
// De online database (Turso) ruimt gekoppelde rijen niet vanzelf op, dus dat doen we hier zelf, in één keer.
const leerlingSql = [
  'DELETE FROM voortgang WHERE leerling_id IN ($)', 'DELETE FROM pogingen WHERE leerling_id IN ($)',
  'DELETE FROM toetsen WHERE leerling_id IN ($)', 'DELETE FROM sterren WHERE leerling_id IN ($)', 'DELETE FROM uitleg_log WHERE leerling_id IN ($)',
  "DELETE FROM sessies WHERE soort = 'leerling' AND gebruiker_id IN ($)", 'DELETE FROM leerlingen WHERE id IN ($)'
];
const verwijderLeerling = id => db.batch(leerlingSql.map(q => [q.replace('$', '?'), id]));
const groepSql = sub => leerlingSql.map(q => q.replace('$', sub));
const verwijderGroep = id => db.batch([
  ...groepSql('SELECT id FROM leerlingen WHERE groep_id = ?').map(q => [q, id]),
  ['DELETE FROM groepen WHERE id = ?', id]
]);
const verwijderLeerkracht = id => db.batch([
  ...groepSql('SELECT l.id FROM leerlingen l JOIN groepen g ON g.id = l.groep_id WHERE g.leerkracht_id = ?').map(q => [q, id]),
  ['DELETE FROM groepen WHERE leerkracht_id = ?', id],
  ['DELETE FROM uitnodigingen WHERE gemaakt_door = ?', id],
  ['DELETE FROM opnames WHERE leerkracht_id = ?', id],
  ["DELETE FROM sessies WHERE soort = 'leerkracht' AND gebruiker_id = ?", id],
  ['DELETE FROM leerkrachten WHERE id = ?', id]
]);

// ---------- routes ----------
const routes = [];
const route = (methode, patroon, rol, fn) => {
  const sleutels = [];
  const re = new RegExp('^' + patroon.replace(/:(\w+)/g, (_, k) => { sleutels.push(k); return '([^/]+)'; }) + '$');
  routes.push({ methode, re, sleutels, rol, fn });
  return routes[routes.length - 1];
};

// --- inloggen ---
route('POST', '/api/leerkracht/registreer', null, async ({ body, res }) => {
  const naam = String(body.naam || '').trim(), email = norm(body.email), ww = String(body.wachtwoord || '');
  if (!naam || !/^\S+@\S+\.\S+$/.test(email)) throw new Fout(400, 'Vul je naam en een geldig e-mailadres in.');
  if (ww.length < 8) throw new Fout(400, 'Kies een wachtwoord van minimaal 8 tekens.');
  if (await db.get('SELECT 1 FROM leerkrachten WHERE email = ?', email)) throw new Fout(400, 'Dit e-mailadres heeft al een account.');
  // De allereerste leerkracht wordt beheerder. Daarna kan alleen iemand met een uitnodigingscode een account maken.
  const eerste = !await db.get('SELECT 1 FROM leerkrachten');
  let uitnodiging = null;
  if (!eerste) {
    const code = String(body.code || '').trim().toUpperCase();
    uitnodiging = await db.get('SELECT * FROM uitnodigingen WHERE code = ? AND gebruikt_door IS NULL AND verloopt > ?', code, nu());
    if (!uitnodiging) throw new Fout(400, 'Deze uitnodigingscode klopt niet of is verlopen. Vraag de beheerder van SpaceVerbs om een nieuwe code.');
  }
  const { lastInsertRowid } = await db.run('INSERT INTO leerkrachten (naam, email, wachtwoord, beheerder) VALUES (?, ?, ?, ?)', naam, email, hash(ww), eerste ? 1 : 0);
  if (uitnodiging) await db.run('UPDATE uitnodigingen SET gebruikt_door = ? WHERE code = ?', Number(lastInsertRowid), uitnodiging.code);
  await nieuweSessie(res, 'leerkracht', Number(lastInsertRowid));
  return { ok: true };
});
route('GET', '/api/leerkracht/eerste', null, async () => ({ eerste: !await db.get('SELECT 1 FROM leerkrachten') }));
route('POST', '/api/leerkracht/login', null, async ({ body, res, req }) => {
  remInlog(req);
  const lk = await db.get('SELECT * FROM leerkrachten WHERE email = ?', norm(body.email));
  if (!lk || !klopt(String(body.wachtwoord || ''), lk.wachtwoord)) throw new Fout(401, 'E-mailadres of wachtwoord klopt niet.');
  await nieuweSessie(res, 'leerkracht', lk.id);
  return { ok: true };
});
route('POST', '/api/leerling/login', null, async ({ body, res, req }) => {
  remInlog(req);
  const l = await db.get('SELECT * FROM leerlingen WHERE gebruikersnaam = ?', norm(body.gebruikersnaam));
  if (!l || norm(body.wachtwoord) !== norm(l.wachtwoord)) throw new Fout(401, 'Deze naam of dit wachtwoord klopt niet. Probeer het nog eens!');
  await nieuweSessie(res, 'leerling', l.id);
  return { ok: true };
});
route('POST', '/api/loguit', null, async ({ req, res }) => {
  const s = await sessie(req);
  if (s) await db.run('DELETE FROM sessies WHERE token = ?', s.token);
  res.setHeader('Set-Cookie', 'sv=; HttpOnly; Path=/; Max-Age=0');
  return { ok: true };
});
route('GET', '/api/ik', null, async ({ req }) => {
  const s = await sessie(req);
  if (!s) return { rol: null };
  if (s.soort === 'leerkracht') {
    const lk = await db.get('SELECT id, naam, email, beheerder FROM leerkrachten WHERE id = ?', s.gebruiker_id);
    return lk ? { rol: 'leerkracht', leerkracht: lk } : { rol: null };
  }
  const l = await db.get('SELECT id, naam FROM leerlingen WHERE id = ?', s.gebruiker_id);
  return l ? { rol: 'leerling', leerling: l } : { rol: null };
});

// --- leerling ---
route('GET', '/api/status', 'leerling', async ({ l }) => await leerlingStatus(l));

route('POST', '/api/blob', 'leerling', async ({ l, body }) => {
  const kleuren = ['#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#f97316', '#facc15', '#06b6d4', '#ef4444'];
  const kleur = kleuren.includes(body.kleur) ? body.kleur : kleuren[0];
  const ogen = [1, 2, 3].includes(Number(body.ogen)) ? Number(body.ogen) : 2;
  const gekozen = Array.isArray(body.accessoires) ? body.accessoires : [];
  const accessoires = SPEL.ACCESSOIRES.filter(a => a.id !== 'geen' && a.planeet < l.planeet && gekozen.includes(a.id)).map(a => a.id);
  const naam = String(body.naam || '').trim().slice(0, 20) || 'Blobbie';
  await db.run('UPDATE leerlingen SET blob = ? WHERE id = ?', JSON.stringify({ kleur, ogen, accessoires, naam }), l.id);
  return { ok: true };
});

function magPlaneet(l, p) {
  p = Number(p);
  if (!Number.isInteger(p) || p < 0 || p >= PLANETEN.length || p > hoogstePlaneet(l)) throw new Fout(403, 'Deze planeet is nog op slot.');
  return p;
}

route('GET', '/api/oefenen', 'leerling', async ({ l, query }) => {
  if (query.ster !== undefined) {
    // oefenen voor een herhalingsster: gemengde vragen uit alle planeten tot nu toe
    const k = magPlaneet(l, query.ster);
    if (k >= PLANETEN.length - 1 || (k === hoogstePlaneet(l) && l.herhaling === null)) throw new Fout(403, 'Deze herhalingsster is nog op slot.');
    return { ster: k, vragen: gemengd(k, 10).map(vraagVoorLeerling) };
  }
  if (query.missie !== undefined) {
    const m = magMissie(l, query.missie);
    const goed = new Set((await db.all('SELECT vraag_id FROM voortgang WHERE leerling_id = ? AND planeet = ? AND goed > 0', l.id, MISSIE_BASIS + m)).map(r => r.vraag_id));
    const open = schud(PER_MISSIE[m].filter(v => !goed.has(v.id)));
    const herhaal = schud(PER_MISSIE[m].filter(v => goed.has(v.id)));
    return { missie: m, vragen: [...open, ...herhaal].slice(0, 10).map(vraagVoorLeerling) };
  }
  const p = magPlaneet(l, query.planeet);
  eerstStapKlaar(l, p);
  const goed = new Set((await db.all('SELECT vraag_id FROM voortgang WHERE leerling_id = ? AND planeet = ? AND goed > 0', l.id, p)).map(r => r.vraag_id));
  const open = schud(PER_PLANEET[p].filter(v => !goed.has(v.id)));
  const herhaal = schud(PER_PLANEET[p].filter(v => goed.has(v.id)));
  const ronde = [...open, ...herhaal].slice(0, 10);
  return { planeet: p, vragen: ronde.map(vraagVoorLeerling), herhaling: open.length === 0 };
});

route('POST', '/api/antwoord', 'leerling', async ({ l, body }) => {
  const v = VRAAG.get(String(body.id));
  if (!v) throw new Fout(404, 'Vraag niet gevonden');
  const missie = v.missie !== undefined;
  if (missie) magMissie(l, v.missie);
  else { magPlaneet(l, v.planeet); eerstStapKlaar(l, v.planeet); }
  const antwoord = String(body.antwoord || '').slice(0, 60);
  const goed = isGoed(v, antwoord);
  const cat = goed ? null : categorie(antwoord, v, VORMEN.get(v.ww));
  const nieuwDier = await telTijd(l, body.sec);

  const vg = await db.get('SELECT * FROM voortgang WHERE leerling_id = ? AND vraag_id = ?', l.id, v.id);
  const eersteKeerGoed = goed && (!vg || vg.goed === 0);
  await db.run(`INSERT INTO voortgang (leerling_id, vraag_id, planeet, goed, fout) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(leerling_id, vraag_id) DO UPDATE SET goed = goed + excluded.goed, fout = fout + excluded.fout`, l.id, v.id, v.planeet, goed ? 1 : 0, goed ? 0 : 1);
  await db.run('INSERT INTO pogingen (leerling_id, vraag_id, planeet, antwoord, goed, categorie, modus) VALUES (?, ?, ?, ?, ?, ?, ?)', l.id, v.id, v.planeet, antwoord, goed ? 1 : 0, cat, 'oefenen');

  let verdiend = 0, bonus = 0;
  const reeks = goed ? l.reeks + 1 : 0;
  if (goed) {
    verdiend = eersteKeerGoed ? SPEL.MUNTEN[v.type] : SPEL.MUNTEN.herhaling;
    if (reeks % 5 === 0) bonus = SPEL.MUNTEN.reeks;
  }
  await db.run('UPDATE leerlingen SET munten = munten + ?, reeks = ? WHERE id = ?', verdiend + bonus, reeks, l.id);
  const gedaan = missie ? await gedaanMissie(l.id, v.missie) : (await gedaanPerPlaneet(l.id))[v.planeet];
  return {
    goed, antwoord: v.antwoord, uitleg: v.uitleg, regel: v.regel, verdiend, bonus, reeks,
    munten: l.munten + verdiend + bonus, gedaan, totaal: missie ? PER_MISSIE[v.missie].length : AANTAL(v.planeet), nieuwDier
  };
});

route('POST', '/api/toets/start', 'leerling', async ({ l, body }) => {
  const p = magPlaneet(l, body.planeet);
  if (p !== l.planeet || l.herhaling !== null) throw new Fout(400, 'Deze toets kun je nu niet doen.');
  eerstStapKlaar(l, p);
  if ((await gedaanPerPlaneet(l.id))[p] < AANTAL(p)) throw new Fout(400, 'Maak eerst alle vragen van deze planeet goed.');
  const vragen = schud(PER_PLANEET[p]).slice(0, SPEL.TOETS_AANTAL);
  const { lastInsertRowid } = await db.run('INSERT INTO toetsen (leerling_id, planeet, vragen) VALUES (?, ?, ?)', l.id, p, JSON.stringify(vragen.map(v => v.id)));
  return { toets_id: Number(lastInsertRowid), vragen: vragen.map(vraagVoorLeerling) };
});

route('POST', '/api/missie/toets/start', 'leerling', async ({ l, body }) => {
  const m = magMissie(l, body.missie);
  if (m !== l.missie) throw new Fout(400, 'Deze missie heb je al gehaald!');
  if (!thuisVan(l).doel) throw new Fout(400, 'Kies eerst voor welk voorwerp je spaart.');
  if (await gedaanMissie(l.id, m) < PER_MISSIE[m].length) throw new Fout(400, 'Maak eerst alle vragen van deze missie goed.');
  const vragen = schud(PER_MISSIE[m]).slice(0, SPEL.TOETS_AANTAL);
  const { lastInsertRowid } = await db.run("INSERT INTO toetsen (leerling_id, planeet, vragen, soort) VALUES (?, ?, ?, 'missie')", l.id, MISSIE_BASIS + m, JSON.stringify(vragen.map(v => v.id)));
  return { toets_id: Number(lastInsertRowid), vragen: vragen.map(vraagVoorLeerling) };
});

// Aankomst op Blobtopia: eenmalig de kleur van de eigen planeet kiezen
route('POST', '/api/thuis/aankomst', 'leerling', async ({ l, body }) => {
  if (!opBlobtopia(l)) throw new Fout(403, 'Haal eerst alle planeten!');
  const t = thuisVan(l);
  if (t.kleur) throw new Fout(400, 'Je planeet heeft al een kleur.');
  const kleur = BT.PLANEETKLEUREN.find(k => k.id === body.kleur);
  if (!kleur) throw new Fout(400, 'Kies een kleur.');
  t.kleur = kleur.id;
  await bewaarThuis(l, t);
  return { ok: true };
});
// Kiezen voor welk voorwerp je spaart (kan zolang de missie nog niet gehaald is)
route('POST', '/api/thuis/doel', 'leerling', async ({ l, body }) => {
  if (!opBlobtopia(l)) throw new Fout(403, 'Haal eerst alle planeten!');
  const t = thuisVan(l);
  const v = BT.VOORWERPEN.find(x => x.id === body.voorwerp);
  if (!v || t.voorwerpen.includes(v.id)) throw new Fout(400, 'Dit voorwerp kun je niet kiezen.');
  t.doel = v.id;
  await bewaarThuis(l, t);
  return { ok: true };
});
// Het huisdier: soort en naam kies je één keer; de kleuren en het patroon mag je later nog aanpassen
route('POST', '/api/thuis/huisdier', 'leerling', async ({ l, body }) => {
  const t = thuisVan(l);
  if (!t.voorwerpen.includes('huisdier')) throw new Fout(400, 'Verdien eerst een huisdier met een missie!');
  const kleur = BT.DIERKLEUREN.includes(body.kleur) ? body.kleur : BT.DIERKLEUREN[0];
  const kleur2 = BT.DIERKLEUREN.includes(body.kleur2) ? body.kleur2 : BT.DIERKLEUREN[11];
  const patroon = BT.DIERPATRONEN.some(p => p.id === body.patroon) ? body.patroon : 'geen';
  if (t.huisdier) {
    t.huisdier = { ...t.huisdier, kleur, kleur2, patroon };
    await bewaarThuis(l, t);
    return { ok: true };
  }
  const soort = BT.HUISDIEREN.find(h => h.soort === body.soort);
  const naam = String(body.naam || '').trim().slice(0, 16);
  if (!soort || !naam) throw new Fout(400, 'Kies een huisdier en geef het een naam.');
  t.huisdier = { soort: soort.soort, kleur, kleur2, patroon, naam };
  await bewaarThuis(l, t);
  return { ok: true };
});
// Waar de blob op de planeet staat (hoek in graden, 0 = bovenop)
route('POST', '/api/thuis/plek', 'leerling', async ({ l, body }) => {
  const t = thuisVan(l);
  if (Array.isArray(body.plek)) { // 3D: een richting op de bol [x, y, z]
    const v = body.plek.slice(0, 3).map(Number), lengte = Math.hypot(...v);
    if (v.length !== 3 || !v.every(Number.isFinite) || lengte < 0.1) throw new Fout(400, 'Ongeldige plek');
    t.plek = v.map(x => Math.round(x / lengte * 1000) / 1000);
  } else {
    const hoek = Math.round(Number(body.hoek));
    if (!Number.isFinite(hoek)) throw new Fout(400, 'Ongeldige plek');
    t.hoek = ((hoek % 360) + 360) % 360;
  }
  await bewaarThuis(l, t);
  return { ok: true };
});
// Het huis samenstellen (mag je altijd weer aanpassen)
route('POST', '/api/thuis/huis', 'leerling', async ({ l, body }) => {
  const t = thuisVan(l);
  if (!t.voorwerpen.includes('huis')) throw new Fout(400, 'Verdien eerst een huis met een missie!');
  const H = BT.HUIS, uit = { ...BT.STANDAARD_HUIS };
  if (H.muur.includes(body.muur)) uit.muur = body.muur;
  if (H.dak.some(d => d.id === body.dak)) uit.dak = body.dak;
  if (H.dakkleur.includes(body.dakkleur)) uit.dakkleur = body.dakkleur;
  if (H.deur.includes(body.deur)) uit.deur = body.deur;
  if (H.ramen.some(r => r.id === body.ramen)) uit.ramen = body.ramen;
  uit.schoorsteen = !!body.schoorsteen;
  t.huis = uit;
  await bewaarThuis(l, t);
  return { ok: true };
});

route('POST', '/api/ster/start', 'leerling', async ({ l, body }) => {
  const k = Number(body.ster);
  if (l.herhaling === null || k !== l.herhaling) throw new Fout(400, 'Deze herhalingsster kun je nu niet doen.');
  const vragen = gemengd(k, SPEL.HERHALING_AANTAL);
  const { lastInsertRowid } = await db.run("INSERT INTO toetsen (leerling_id, planeet, vragen, soort) VALUES (?, ?, ?, 'ster')", l.id, k, JSON.stringify(vragen.map(v => v.id)));
  return { toets_id: Number(lastInsertRowid), vragen: vragen.map(vraagVoorLeerling), nodig: SPEL.HERHALING_NODIG };
});

route('POST', '/api/dagstart/start', 'leerling', async ({ l }) => {
  if (eersteStap(l) !== 'dagstart') throw new Fout(400, 'Je hebt je dagstart-herhaling vandaag al gedaan!');
  // ga verder met een dagstart die vandaag al begonnen is (bijvoorbeeld na het verversen van de pagina)
  const bezig = await db.get("SELECT * FROM toetsen WHERE leerling_id = ? AND soort = 'dagstart' AND klaar IS NULL AND gestart >= ? ORDER BY id DESC",
    l.id, vandaag());
  const t = bezig || { vragen: JSON.stringify(gemengd(l.planeet - 1, SPEL.DAGSTART_AANTAL).map(v => v.id)), antwoorden: '[]' };
  if (!bezig) {
    t.id = (await db.run("INSERT INTO toetsen (leerling_id, planeet, vragen, soort) VALUES (?, ?, ?, 'dagstart')", l.id, l.planeet - 1, t.vragen)).lastInsertRowid;
  }
  const gedaan = JSON.parse(t.antwoorden).map(a => a.id);
  return { toets_id: t.id, vragen: JSON.parse(t.vragen).filter(id => !gedaan.includes(id)).map(id => vraagVoorLeerling(VRAAG.get(id))) };
});

route('POST', '/api/uitleg/klaar', 'leerling', async ({ l, body }) => {
  const p = magPlaneet(l, body.planeet);
  await db.run('INSERT INTO uitleg_log (leerling_id, planeet) VALUES (?, ?)', l.id, p);
  let verdiend = 0;
  if (p === l.planeet && eersteStap(l) === 'uitleg') {
    verdiend = SPEL.MUNTEN.uitleg;
    await db.run('UPDATE leerlingen SET uitleg_dag = ?, uitleg_planeet = ?, munten = munten + ? WHERE id = ?', vandaag(), p, verdiend, l.id);
  }
  return { ok: true, verdiend };
});

route('POST', '/api/toets/antwoord', 'leerling', async ({ l, body }) => {
  const t = await db.get('SELECT * FROM toetsen WHERE id = ? AND leerling_id = ?', Number(body.toets_id), l.id);
  if (!t || t.klaar) throw new Fout(400, 'Deze toets is al klaar.');
  const ids = JSON.parse(t.vragen);
  const antwoorden = JSON.parse(t.antwoorden);
  const id = String(body.id);
  if (!ids.includes(id) || antwoorden.some(a => a.id === id)) throw new Fout(400, 'Deze vraag hoort niet bij de toets.');
  const v = VRAAG.get(id);
  const antwoord = String(body.antwoord || '').slice(0, 60);
  const goed = isGoed(v, antwoord);
  antwoorden.push({ id, antwoord, goed });
  const nieuwDier = await telTijd(l, body.sec);
  const dagstart = t.soort === 'dagstart';
  await db.run('INSERT INTO pogingen (leerling_id, vraag_id, planeet, antwoord, goed, categorie, modus) VALUES (?, ?, ?, ?, ?, ?, ?)', l.id, v.id, v.planeet, antwoord, goed ? 1 : 0, goed ? null : categorie(antwoord, v, VORMEN.get(v.ww)), dagstart ? 'dagstart' : 'toets');

  // Bij de dagstart krijgt de leerling meteen uitleg na elke vraag, net als bij oefenen
  let feedback = {};
  if (dagstart) {
    const verdiend = goed ? SPEL.MUNTEN.herhaling : 0;
    if (verdiend) await db.run('UPDATE leerlingen SET munten = munten + ? WHERE id = ?', verdiend, l.id);
    feedback = { goed, antwoord: v.antwoord, uitleg: v.uitleg, regel: v.regel, verdiend, bonus: 0, reeks: l.reeks, munten: l.munten + verdiend };
  }
  if (antwoorden.length < ids.length) {
    await db.run('UPDATE toetsen SET antwoorden = ? WHERE id = ?', JSON.stringify(antwoorden), t.id);
    return { klaar: false, nieuwDier, ...feedback };
  }
  const score = antwoorden.filter(a => a.goed).length;
  if (dagstart) {
    // De dagstart telt als gedaan als alle vragen beantwoord zijn
    await db.run('UPDATE toetsen SET antwoorden = ?, score = ?, gehaald = 1, klaar = ? WHERE id = ?', JSON.stringify(antwoorden), score, nu(), t.id);
    await db.run('UPDATE leerlingen SET dagstart_dag = ?, munten = munten + ? WHERE id = ?', vandaag(), SPEL.MUNTEN.dagstart, l.id);
    return { klaar: true, score, totaal: ids.length, nieuwDier, ...feedback, munten: feedback.munten + SPEL.MUNTEN.dagstart, dagstart_bonus: SPEL.MUNTEN.dagstart };
  }
  if (t.soort === 'missie') {
    // Sterrenmissie: alle 10 goed → missie gehaald en het voorwerp komt op je planeet
    const m = t.planeet - MISSIE_BASIS;
    const gehaald = score === ids.length;
    await db.run('UPDATE toetsen SET antwoorden = ?, score = ?, gehaald = ?, klaar = ? WHERE id = ?', JSON.stringify(antwoorden), score, gehaald ? 1 : 0, nu(), t.id);
    let voorwerp = null, verdiend = 0;
    const th = thuisVan(l);
    if (gehaald && m === l.missie && th.doel) {
      voorwerp = BT.VOORWERPEN.find(x => x.id === th.doel);
      th.voorwerpen.push(th.doel);
      th.doel = null;
      if (voorwerp.id === 'huis' && !th.huis) th.huis = { ...BT.STANDAARD_HUIS };
      verdiend = SPEL.MUNTEN.toets;
      await db.run('UPDATE leerlingen SET missie = missie + 1, thuis = ?, munten = munten + ? WHERE id = ?', JSON.stringify(th), verdiend, l.id);
    }
    return {
      klaar: true, score, totaal: ids.length, nodig: ids.length, gehaald, verdiend, nieuwDier, missie: true, voorwerp,
      nakijken: antwoorden.map(a => { const v = VRAAG.get(a.id); return { zin: v.zin, ww: v.ww, tijd: v.tijd, antwoord: a.antwoord, goed: a.goed, juist: v.antwoord, uitleg: v.uitleg, hoofdletter: !!v.hoofdletter }; })
    };
  }
  const ster = t.soort === 'ster';
  const nodig = ster ? SPEL.HERHALING_NODIG : ids.length;
  const gehaald = score >= nodig;
  await db.run('UPDATE toetsen SET antwoorden = ?, score = ?, gehaald = ?, klaar = ? WHERE id = ?', JSON.stringify(antwoorden), score, gehaald ? 1 : 0, nu(), t.id);
  let verdiend = 0, accessoire = null, herhalingsster = false;
  if (gehaald && ster && l.herhaling === t.planeet) {
    verdiend = SPEL.MUNTEN.herhalingsster;
    // de herhalingsster telt ook als dagstart-herhaling voor vandaag
    await db.run('UPDATE leerlingen SET herhaling = NULL, dagstart_dag = ?, munten = munten + ? WHERE id = ?', vandaag(), verdiend, l.id);
  } else if (gehaald && !ster && t.planeet === l.planeet && l.herhaling === null) {
    verdiend = SPEL.MUNTEN.toets;
    // na elke planeet (behalve de laatste) volgt eerst een herhalingsster
    herhalingsster = t.planeet < PLANETEN.length - 1;
    accessoire = SPEL.ACCESSOIRES.find(a => a.planeet === t.planeet) || null;
    const blob = blobVan(l);
    if (blob && accessoire && !blob.accessoires.includes(accessoire.id)) blob.accessoires.push(accessoire.id); // meteen aantrekken
    await db.run('UPDATE leerlingen SET planeet = planeet + 1, herhaling = ?, munten = munten + ?, blob = ? WHERE id = ?', herhalingsster ? t.planeet : null, verdiend, blob ? JSON.stringify(blob) : l.blob, l.id);
  }
  return {
    klaar: true, score, totaal: ids.length, nodig, gehaald, verdiend, nieuwDier, ster, herhalingsster, accessoire,
    nakijken: antwoorden.map(a => { const v = VRAAG.get(a.id); return { zin: v.zin, ww: v.ww, antwoord: a.antwoord, goed: a.goed, juist: v.antwoord, uitleg: v.uitleg, hoofdletter: !!v.hoofdletter }; })
  };
});

async function winkelKaarten(l) {
  const gekocht = await db.all('SELECT beeld, nr FROM sterren WHERE leerling_id = ?', l.id);
  let vorigeVol = true;
  const kaarten = SPEL.STERRENBEELDEN.map(b => {
    const mijn = gekocht.filter(g => g.beeld === b.id).map(g => g.nr);
    const kaart = { ...b, gekocht: mijn, vol: mijn.length === b.sterren.length, open: vorigeVol };
    vorigeVol = kaart.vol;
    return kaart;
  });
  return kaarten;
}
route('GET', '/api/winkel', 'leerling', async ({ l }) => ({ munten: l.munten, kaarten: await winkelKaarten(l) }));
route('POST', '/api/winkel/koop', 'leerling', async ({ l, body }) => {
  const kaart = (await winkelKaarten(l)).find(k => k.id === body.beeld);
  const nr = Number(body.nr);
  if (!kaart || !kaart.open) throw new Fout(400, 'Deze spaarkaart is nog op slot.');
  if (!Number.isInteger(nr) || nr < 0 || nr >= kaart.sterren.length || kaart.gekocht.includes(nr)) throw new Fout(400, 'Deze ster kun je niet kopen.');
  if (l.munten < kaart.prijs) throw new Fout(400, `Je hebt ${kaart.prijs} munten nodig. Nog even sparen!`);
  await db.run('UPDATE leerlingen SET munten = munten - ? WHERE id = ?', kaart.prijs, l.id);
  await db.run('INSERT INTO sterren (leerling_id, beeld, nr) VALUES (?, ?, ?)', l.id, kaart.id, nr);
  return { ok: true, munten: l.munten - kaart.prijs, vol: kaart.gekocht.length + 1 === kaart.sterren.length, naam: kaart.naam };
});

route('POST', '/api/winkel/koop-alles', 'leerling', async ({ l, body }) => {
  const kaart = (await winkelKaarten(l)).find(k => k.id === body.beeld);
  if (!kaart || !kaart.open) throw new Fout(400, 'Deze spaarkaart is nog op slot.');
  const nog = kaart.sterren.map((_, nr) => nr).filter(nr => !kaart.gekocht.includes(nr));
  if (!nog.length) throw new Fout(400, 'Dit sterrenbeeld is al vol!');
  const kosten = nog.length * kaart.prijs;
  if (l.munten < kosten) throw new Fout(400, `Je hebt ${kosten} munten nodig. Nog even sparen!`);
  await db.batch([
    ['UPDATE leerlingen SET munten = munten - ? WHERE id = ?', kosten, l.id],
    ...nog.map(nr => ['INSERT INTO sterren (leerling_id, beeld, nr) VALUES (?, ?, ?)', l.id, kaart.id, nr])
  ]);
  return { ok: true, munten: l.munten - kosten, vol: true, naam: kaart.naam, aantal: nog.length, kosten };
});

// Alles voor de live dierentuin: balk, dieren en wie er nu aan het oefenen is.
// "Nu aan het oefenen" = de afgelopen 2 minuten nog een vraag beantwoord.
const ACTIEF_MS = 2 * 60_000;
async function dierentuinLive(groep) {
  const dt = dierentuin(groep);
  const klas = await db.all('SELECT id, naam, blob, laatst_actief FROM leerlingen WHERE groep_id = ? ORDER BY naam', groep.id);
  const grens = new Date(Date.now() - ACTIEF_MS).toISOString();
  return {
    groep: groep.naam, ...dt,
    dieren: SPEL.DIEREN.map((d, i) => (i < dt.ontgrendeld ? { ...d, open: true } : { id: d.id, soort: d.soort, open: false })),
    klas: klas.map(k => ({ id: k.id, naam: k.naam.split(' ')[0], blob: blobVan(k), actief: !!k.laatst_actief && k.laatst_actief > grens }))
  };
}
route('GET', '/api/dierentuin', 'leerling', async ({ l }) => {
  const groep = await db.get('SELECT * FROM groepen WHERE id = ?', l.groep_id);
  return { ...(await dierentuinLive(groep)), mijn_min: Math.round(l.oefen_sec / 60) };
});

// --- leerkracht ---
async function mijnGroep(lk, id) {
  const g = await db.get('SELECT * FROM groepen WHERE id = ? AND leerkracht_id = ?', Number(id), lk.id);
  if (!g) throw new Fout(404, 'Groep niet gevonden');
  return g;
}
async function mijnLeerling(lk, id) {
  const l = await db.get('SELECT l.* FROM leerlingen l JOIN groepen g ON g.id = l.groep_id WHERE l.id = ? AND g.leerkracht_id = ?', Number(id), lk.id);
  if (!l) throw new Fout(404, 'Leerling niet gevonden');
  return l;
}

route('GET', '/api/lk/groepen', 'leerkracht', async ({ lk }) => ({
  leerkracht: { naam: lk.naam, email: lk.email, beheerder: !!lk.beheerder },
  groepen: (await db.all(`SELECT g.id, g.naam, g.minuten_per_dier, g.dierentuin_sec, g.les_tot, COUNT(l.id) AS leerlingen
    FROM groepen g LEFT JOIN leerlingen l ON l.groep_id = g.id WHERE g.leerkracht_id = ? GROUP BY g.id ORDER BY g.naam`, lk.id))
    .map(g => ({ ...g, dierentuin: dierentuin(g) }))
}));
route('POST', '/api/lk/groepen', 'leerkracht', async ({ lk, body }) => {
  const naam = String(body.naam || '').trim().slice(0, 40);
  if (!naam) throw new Fout(400, 'Geef de groep een naam.');
  const { lastInsertRowid } = await db.run('INSERT INTO groepen (leerkracht_id, naam) VALUES (?, ?)', lk.id, naam);
  return { id: Number(lastInsertRowid) };
});
route('PATCH', '/api/lk/groepen/:id', 'leerkracht', async ({ lk, body, params }) => {
  const g = await mijnGroep(lk, params.id);
  const naam = body.naam !== undefined ? String(body.naam).trim().slice(0, 40) || g.naam : g.naam;
  const min = body.minuten_per_dier !== undefined ? Math.max(1, Math.min(600, Math.round(Number(body.minuten_per_dier)) || 30)) : g.minuten_per_dier;
  await db.run('UPDATE groepen SET naam = ?, minuten_per_dier = ? WHERE id = ?', naam, min, g.id);
  return { ok: true };
});
route('GET', '/api/lk/groepen/:id/dierentuin', 'leerkracht', async ({ lk, params }) => dierentuinLive(await mijnGroep(lk, params.id)));

route('POST', '/api/lk/groepen/:id/les', 'leerkracht', async ({ lk, body, params }) => {
  const g = await mijnGroep(lk, params.id);
  const min = Math.round(Number(body.minuten) || 0);
  if (min < 0 || min > 240) throw new Fout(400, 'Kies een lesduur tussen 1 en 240 minuten.');
  const tot = min ? new Date(Date.now() + min * 60_000).toISOString() : null; // 0 = les stoppen
  await db.run('UPDATE groepen SET les_tot = ? WHERE id = ?', tot, g.id);
  return { les_tot: tot };
});
route('DELETE', '/api/lk/groepen/:id', 'leerkracht', async ({ lk, params }) => {
  const g = await mijnGroep(lk, params.id);
  await verwijderGroep(g.id);
  return { ok: true };
});

route('GET', '/api/lk/groepen/:id', 'leerkracht', async ({ lk, params }) => {
  const g = await mijnGroep(lk, params.id);
  // Per vraagsoort één query voor de hele groep (sneller bij een online database)
  const [rijen, gedaanRijen, pogingRijen, foutRijen] = await Promise.all([
    db.all('SELECT * FROM leerlingen WHERE groep_id = ? ORDER BY naam', g.id),
    db.all(`SELECT v.leerling_id, v.planeet, COUNT(*) AS n FROM voortgang v JOIN leerlingen l ON l.id = v.leerling_id
      WHERE l.groep_id = ? AND v.goed > 0 GROUP BY v.leerling_id, v.planeet`, g.id),
    db.all(`SELECT p.leerling_id, COUNT(*) AS n, SUM(p.goed) AS g FROM pogingen p JOIN leerlingen l ON l.id = p.leerling_id
      WHERE l.groep_id = ? GROUP BY p.leerling_id`, g.id),
    db.all(`SELECT p.leerling_id, p.categorie, COUNT(*) AS n FROM pogingen p JOIN leerlingen l ON l.id = p.leerling_id
      WHERE l.groep_id = ? AND p.goed = 0 GROUP BY p.leerling_id, p.categorie ORDER BY n DESC`, g.id)
  ]);
  const leerlingen = rijen.map(l => {
    const gedaan = PLANETEN.map((_, i) => gedaanRijen.find(r => r.leerling_id === l.id && r.planeet === i)?.n || 0);
    const p = pogingRijen.find(r => r.leerling_id === l.id) || { n: 0, g: 0 };
    const top = foutRijen.find(r => r.leerling_id === l.id);
    return {
      id: l.id, naam: l.naam, gebruikersnaam: l.gebruikersnaam, wachtwoord: l.wachtwoord, planeet: l.planeet, herhaling: l.herhaling,
      gedaan: l.planeet < PLANETEN.length ? gedaan[l.planeet] : (gedaanRijen.find(r => r.leerling_id === l.id && r.planeet === MISSIE_BASIS + l.missie)?.n || 0),
      munten: l.munten, missie: l.missie,
      voorwerpen: thuisVan(l).voorwerpen.length,
      oefen_min: Math.round(l.oefen_sec / 60), laatst_actief: l.laatst_actief, pogingen: p.n,
      percentage_goed: p.n ? Math.round((p.g / p.n) * 100) : null,
      meeste_fouten: top ? CATEGORIEEN[top.categorie] : null, blob: blobVan(l)
    };
  });
  const fouten = (await db.all(`SELECT categorie, COUNT(*) AS n FROM pogingen p JOIN leerlingen l ON l.id = p.leerling_id
    WHERE l.groep_id = ? AND p.goed = 0 GROUP BY categorie ORDER BY n DESC`, g.id))
    .map(r => ({ ...r, label: CATEGORIEEN[r.categorie] || r.categorie }));
  const moeilijk = (await db.all(`SELECT vraag_id, SUM(goed = 0) AS fout, COUNT(*) AS totaal FROM pogingen p JOIN leerlingen l ON l.id = p.leerling_id
    WHERE l.groep_id = ? GROUP BY vraag_id HAVING fout > 0 ORDER BY fout DESC, totaal ASC LIMIT 10`, g.id))
    .map(r => { const v = VRAAG.get(r.vraag_id); return { ...r, zin: v.zin, ww: v.ww, tijd: v.tijd, antwoord: v.antwoord, planeet: v.planeet, plek: plekNaam(v) }; });
  return { groep: { id: g.id, naam: g.naam, minuten_per_dier: g.minuten_per_dier }, dierentuin: dierentuin(g), leerlingen, fouten, moeilijk };
});

route('POST', '/api/lk/groepen/:id/leerlingen', 'leerkracht', async ({ lk, body, params }) => {
  const g = await mijnGroep(lk, params.id);
  const namen = (Array.isArray(body.namen) ? body.namen : String(body.namen || '').split('\n'))
    .map(n => String(n).trim().slice(0, 40)).filter(Boolean).slice(0, 60);
  if (!namen.length) throw new Fout(400, 'Vul minstens één naam in.');
  const nieuw = [];
  for (const naam of namen) {
    const gebruikersnaam = await maakGebruikersnaam(naam), wachtwoord = maakWachtwoord();
    await db.run('INSERT INTO leerlingen (groep_id, naam, gebruikersnaam, wachtwoord) VALUES (?, ?, ?, ?)', g.id, naam, gebruikersnaam, wachtwoord);
    nieuw.push({ naam, gebruikersnaam, wachtwoord });
  }
  return { nieuw };
});

route('GET', '/api/lk/leerlingen/:id', 'leerkracht', async ({ lk, params }) => {
  const l = await mijnLeerling(lk, params.id);
  const gedaan = await gedaanPerPlaneet(l.id);
  const perPlaneetRijen = await db.all(`SELECT planeet, COUNT(*) AS n, SUM(goed) AS g FROM pogingen
    WHERE leerling_id = ? AND modus = 'oefenen' GROUP BY planeet`, l.id);
  const uitlegRijen = await db.all('SELECT planeet, COUNT(*) AS n FROM uitleg_log WHERE leerling_id = ? GROUP BY planeet', l.id);
  const perPlaneet = PLANETEN.map((p, i) => {
    const r = perPlaneetRijen.find(x => x.planeet === i) || { n: 0, g: 0 };
    return { uitleg: uitlegRijen.find(x => x.planeet === i)?.n || 0, naam: p.naam, titel: p.titel, gedaan: gedaan[i], totaal: AANTAL(i), pogingen: r.n, percentage_goed: r.n ? Math.round((r.g / r.n) * 100) : null };
  });
  const fouten = (await db.all('SELECT categorie, COUNT(*) AS n FROM pogingen WHERE leerling_id = ? AND goed = 0 GROUP BY categorie ORDER BY n DESC', l.id))
    .map(r => ({ ...r, label: CATEGORIEEN[r.categorie] || r.categorie }));
  const recent = (await db.all('SELECT * FROM pogingen WHERE leerling_id = ? AND goed = 0 ORDER BY id DESC LIMIT 40', l.id))
    .map(r => { const v = VRAAG.get(r.vraag_id); return { zin: v.zin, ww: v.ww, vtijd: v.tijd, antwoord: r.antwoord, juist: v.antwoord, label: CATEGORIEEN[r.categorie], modus: r.modus, tijd: r.tijd, planeet: v.planeet, plek: plekNaam(v) }; });
  const toetsen = (await db.all('SELECT planeet, soort, score, gehaald, klaar, vragen FROM toetsen WHERE leerling_id = ? AND klaar IS NOT NULL ORDER BY id DESC', l.id))
    .map(t => ({ planeet: t.planeet, soort: t.soort, score: t.score, gehaald: t.gehaald, klaar: t.klaar, totaal: JSON.parse(t.vragen).length,
      naam: t.soort === 'missie' ? `🚀 Missietoets ${BT.MISSIES[t.planeet - MISSIE_BASIS].naam}`
        : t.soort === 'ster' ? `⭐ Herhalingsster na ${PLANETEN[t.planeet].naam}`
        : t.soort === 'dagstart' ? `🌅 Dagstart-herhaling (t/m ${PLANETEN[t.planeet].naam})` : PLANETEN[t.planeet].naam }));
  const sterren = (await db.get('SELECT COUNT(*) AS n FROM sterren WHERE leerling_id = ?', l.id)).n;
  const bt = opBlobtopia(l) ? await blobtopiaStatus(l) : null;
  return {
    leerling: { id: l.id, naam: l.naam, gebruikersnaam: l.gebruikersnaam, wachtwoord: l.wachtwoord, planeet: l.planeet, herhaling: l.herhaling, munten: l.munten,
      oefen_min: Math.round(l.oefen_sec / 60), laatst_actief: l.laatst_actief, blob: blobVan(l), groep_id: l.groep_id, sterren, missie: l.missie },
    blobtopia: bt && { thuis: bt.thuis, missies: bt.missies.map(m => ({ naam: m.naam, titel: m.titel, gedaan: m.gedaan, totaal: m.totaal, status: m.status })),
      voorwerpen: bt.thuis.voorwerpen.map(id => BT.VOORWERPEN.find(x => x.id === id)) },
    perPlaneet, fouten, recent, toetsen
  };
});
route('PATCH', '/api/lk/leerlingen/:id', 'leerkracht', async ({ lk, body, params }) => {
  const l = await mijnLeerling(lk, params.id);
  const naam = body.naam !== undefined ? String(body.naam).trim().slice(0, 40) || l.naam : l.naam;
  // stap: 'p3' = op planeet 3, 's2' = bij de herhalingsster na planeet 2
  let planeet = l.planeet, herhaling = l.herhaling, missie = l.missie;
  if (body.stap !== undefined) {
    const m = /^([psm])(\d+)$/.exec(String(body.stap));
    const n = m ? Number(m[2]) : -1;
    if (m && m[1] === 'p' && n >= 0 && n <= PLANETEN.length) { planeet = n; herhaling = null; }
    else if (m && m[1] === 's' && n >= 0 && n < PLANETEN.length - 1) { planeet = n + 1; herhaling = n; }
    else if (m && m[1] === 'm' && n >= 0 && n <= BT.MISSIES.length) { planeet = PLANETEN.length; herhaling = null; missie = n; }
    else throw new Fout(400, 'Ongeldige planeet');
  }
  let groep = l.groep_id;
  if (body.groep_id !== undefined) groep = (await mijnGroep(lk, body.groep_id)).id;
  await db.run('UPDATE leerlingen SET naam = ?, planeet = ?, herhaling = ?, missie = ?, groep_id = ? WHERE id = ?', naam, planeet, herhaling, missie, groep, l.id);
  return { ok: true };
});
route('POST', '/api/lk/leerlingen/:id/nieuw-wachtwoord', 'leerkracht', async ({ lk, params }) => {
  const l = await mijnLeerling(lk, params.id);
  const wachtwoord = maakWachtwoord();
  await db.run('UPDATE leerlingen SET wachtwoord = ? WHERE id = ?', wachtwoord, l.id);
  await db.run("DELETE FROM sessies WHERE soort = 'leerling' AND gebruiker_id = ?", l.id);
  return { wachtwoord };
});
route('POST', '/api/lk/leerlingen/verwijderen', 'leerkracht', async ({ lk, body }) => {
  const ids = (Array.isArray(body.ids) ? body.ids : []).map(Number).filter(Number.isInteger).slice(0, 200);
  if (!ids.length) throw new Fout(400, 'Kies eerst welke leerlingen je wilt verwijderen.');
  const leerlingen = [];
  for (const id of ids) leerlingen.push(await mijnLeerling(lk, id)); // controleert of het jouw leerlingen zijn
  for (const l of leerlingen) await verwijderLeerling(l.id);
  return { ok: true, aantal: leerlingen.length };
});
route('DELETE', '/api/lk/leerlingen/:id', 'leerkracht', async ({ lk, params }) => {
  const l = await mijnLeerling(lk, params.id);
  await verwijderLeerling(l.id);
  return { ok: true };
});

// --- collega's (alleen beheerder) ---
function alleenBeheerder(lk) { if (!lk.beheerder) throw new Fout(403, 'Alleen de beheerder kan dit doen.'); }
const CODETEKENS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const maakCode = () => 'SV-' + Array.from({ length: 6 }, () => CODETEKENS[crypto.randomInt(CODETEKENS.length)]).join('');

route('GET', '/api/lk/collegas', 'leerkracht', async ({ lk }) => {
  alleenBeheerder(lk);
  return {
    collegas: (await db.all(`SELECT k.id, k.naam, k.email, k.beheerder, k.gemaakt, COUNT(g.id) AS groepen
      FROM leerkrachten k LEFT JOIN groepen g ON g.leerkracht_id = k.id GROUP BY k.id ORDER BY k.naam`))
      .map(k => ({ ...k, beheerder: !!k.beheerder, ik: k.id === lk.id })),
    uitnodigingen: await db.all('SELECT code, naam, verloopt FROM uitnodigingen WHERE gebruikt_door IS NULL AND verloopt > ? ORDER BY gemaakt DESC', nu())
  };
});
route('POST', '/api/lk/uitnodigingen', 'leerkracht', async ({ lk, body }) => {
  alleenBeheerder(lk);
  const code = maakCode();
  const verloopt = new Date(Date.now() + 14 * 24 * 3600_000).toISOString();
  await db.run('INSERT INTO uitnodigingen (code, gemaakt_door, naam, verloopt) VALUES (?, ?, ?, ?)', code, lk.id, String(body.naam || '').trim().slice(0, 60), verloopt);
  return { code, verloopt };
});
route('DELETE', '/api/lk/uitnodigingen/:code', 'leerkracht', async ({ lk, params }) => {
  alleenBeheerder(lk);
  await db.run('DELETE FROM uitnodigingen WHERE code = ?', params.code);
  return { ok: true };
});
route('PATCH', '/api/lk/collegas/:id', 'leerkracht', async ({ lk, body, params }) => {
  alleenBeheerder(lk);
  const id = Number(params.id);
  if (id === lk.id) throw new Fout(400, 'Je kunt je eigen beheerdersrol niet weghalen.');
  await db.run('UPDATE leerkrachten SET beheerder = ? WHERE id = ?', body.beheerder ? 1 : 0, id);
  return { ok: true };
});
route('DELETE', '/api/lk/collegas/:id', 'leerkracht', async ({ lk, params }) => {
  alleenBeheerder(lk);
  const id = Number(params.id);
  if (id === lk.id) throw new Fout(400, 'Je kunt je eigen account niet verwijderen.');
  await verwijderLeerkracht(id); // groepen en leerlingen gaan mee
  return { ok: true };
});

// --- stem van de leerkracht voor de uitlegfilms ---
const geldigeSleutel = s => /^(p[0-8]-\d{1,2}(-hint)?|beurt|goed|fout|opnieuw)$/.test(s);
route('GET', '/api/lk/opnames', 'leerkracht', async ({ lk }) => ({
  opnames: (await db.all('SELECT sleutel, gemaakt FROM opnames WHERE leerkracht_id = ?', lk.id))
}));
route('PUT', '/api/lk/opnames/:sleutel', 'leerkracht', async ({ lk, params, body }) => {
  if (!geldigeSleutel(params.sleutel)) throw new Fout(400, 'Onbekende zin');
  const mime = String(body.mime || '');
  const data = String(body.data || '');
  if (!/^audio\/[\w.+-]+(;.*)?$/.test(mime) || !/^[A-Za-z0-9+/=]+$/.test(data)) throw new Fout(400, 'Dit is geen geluidsopname.');
  if (data.length > 3_000_000) throw new Fout(413, 'De opname is te lang. Houd het korter dan een minuut.');
  await db.run(`INSERT INTO opnames (leerkracht_id, sleutel, mime, data) VALUES (?, ?, ?, ?)
    ON CONFLICT(leerkracht_id, sleutel) DO UPDATE SET mime = excluded.mime, data = excluded.data, gemaakt = CURRENT_TIMESTAMP`,
  lk.id, params.sleutel, mime.slice(0, 80), data);
  return { ok: true };
});
route('DELETE', '/api/lk/opnames/:sleutel', 'leerkracht', async ({ lk, params }) => {
  await db.run('DELETE FROM opnames WHERE leerkracht_id = ? AND sleutel = ?', lk.id, params.sleutel);
  return { ok: true };
});
route('GET', '/api/lk/opnames/:sleutel', 'leerkracht', async ({ lk, params }) => {
  const o = await db.get('SELECT mime, data FROM opnames WHERE leerkracht_id = ? AND sleutel = ?', lk.id, params.sleutel);
  if (!o) throw new Fout(404, 'Nog niet opgenomen');
  return { bytes: Buffer.from(o.data, 'base64'), type: o.mime };
});
// Leerlingen horen de stem van hun eigen leerkracht. Heeft die een zin niet ingesproken, dan die van de beheerder.
async function stemVan(l) {
  const eigen = (await db.get('SELECT leerkracht_id AS id FROM groepen WHERE id = ?', l.groep_id))?.id;
  const beheerders = (await db.all('SELECT id FROM leerkrachten WHERE beheerder = 1 ORDER BY id')).map(r => r.id);
  return [eigen, ...beheerders.filter(id => id !== eigen)].filter(Boolean);
}
route('GET', '/api/stem', 'leerling', async ({ l }) => {
  const volgorde = await stemVan(l);
  const rijen = volgorde.length ? await db.all(`SELECT DISTINCT sleutel FROM opnames WHERE leerkracht_id IN (${volgorde.map(() => '?').join(',')})`, ...volgorde) : [];
  return { sleutels: rijen.map(r => r.sleutel) };
});
route('GET', '/api/stem/:sleutel', 'leerling', async ({ l, params }) => {
  for (const id of await stemVan(l)) {
    const o = await db.get('SELECT mime, data FROM opnames WHERE leerkracht_id = ? AND sleutel = ?', id, params.sleutel);
    if (o) return { bytes: Buffer.from(o.data, 'base64'), type: o.mime };
  }
  throw new Fout(404, 'Niet ingesproken');
});

route('GET', '/api/lk/netwerk', 'leerkracht', async () => ({ links: netwerkLinks() }));

route('GET', '/api/lk/leerdoelen', 'leerkracht', async () => ({
  planeten: PLANETEN.map((p, i) => ({ ...p, vragen: PER_PLANEET[i] })),
  missies: BT.MISSIES.map((m, i) => ({ ...m, vragen: PER_MISSIE[i] }))
}));

// --- gegevens van een collega toevoegen (alleen beheerder) ---
// De bytes van het bestand komen pas binnen nadat is gecontroleerd dat je beheerder bent.
function leesBytes(req, max = 400e6) {
  return new Promise((resolve, reject) => {
    const stukken = []; let n = 0;
    req.on('data', d => { n += d.length; if (n > max) { reject(new Fout(413, 'Dit bestand is te groot.')); req.destroy(); } else stukken.push(d); });
    req.on('end', () => resolve(Buffer.concat(stukken)));
    req.on('error', reject);
  });
}
let samenvoegenBezig = false;
route('POST', '/api/lk/samenvoegen', 'leerkracht', async ({ lk, req, query }) => {
  alleenBeheerder(lk);
  if (samenvoegenBezig) throw new Fout(409, 'Er wordt al een bestand toegevoegd. Wacht even.');
  samenvoegenBezig = true;
  try {
    const buf = await leesBytes(req);
    const dataMap = path.dirname(process.env.DB_PATH || path.join(process.env.DATA_DIR || path.join(__dirname, 'data'), 'spaceverbs.db'));
    return await samenvoegen(db, buf, { delen: query.delen, lkId: lk.id, eigen: query.eigen === '1', reservekopieMap: dataMap });
  } catch (e) {
    if (e instanceof SamenvoegFout) throw new Fout(e.status, e.message);
    throw e;
  } finally { samenvoegenBezig = false; }
}).ruw = true;

// ---------- server ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };

function statisch(req, res, pad) {
  if (pad === '/blobtopia.js') { // dezelfde gegevens als de server, voor de browser
    const { MISSIES, VOORWERPEN, HUISDIEREN, DIERKLEUREN, DIERPATRONEN, PLANEETKLEUREN, HUIS, STANDAARD_HUIS, NAAM, AFKORTINGEN } = BT;
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end('window.BLOBTOPIA = ' + JSON.stringify({ NAAM, AFKORTINGEN, MISSIES, VOORWERPEN, HUISDIEREN, DIERKLEUREN, DIERPATRONEN, PLANEETKLEUREN, HUIS, STANDAARD_HUIS }) + ';');
  }
  let bestand = path.normalize(path.join(PUBLIC, pad === '/' ? 'index.html' : pad));
  if (!bestand.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  if (!fs.existsSync(bestand) || fs.statSync(bestand).isDirectory()) bestand = path.join(PUBLIC, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(bestand)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(bestand).pipe(res);
}

function leesBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', d => { data += d; if (data.length > 4e6) { reject(new Fout(413, 'Te groot')); req.destroy(); } });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new Fout(400, 'Ongeldige gegevens')); } });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (!url.pathname.startsWith('/api/')) return statisch(req, res, decodeURIComponent(url.pathname));
  const stuur = (status, data) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(data)); };
  try {
    let gevonden;
    for (const r of routes) {
      if (r.methode !== req.method) continue;
      const m = url.pathname.match(r.re);
      if (m) { gevonden = { r, params: Object.fromEntries(r.sleutels.map((k, i) => [k, decodeURIComponent(m[i + 1])])) }; break; }
    }
    if (!gevonden) throw new Fout(404, 'Niet gevonden');
    if (req.method !== 'GET' && !gevonden.r.ruw && !String(req.headers['content-type']).startsWith('application/json')) throw new Fout(415, 'Verwacht JSON');
    const ctx = { req, res, params: gevonden.params, query: Object.fromEntries(url.searchParams), body: req.method === 'GET' || gevonden.r.ruw ? {} : await leesBody(req) };
    if (gevonden.r.rol) {
      const s = await sessie(req);
      if (!s || s.soort !== gevonden.r.rol) throw new Fout(401, 'Log eerst in.');
      if (s.soort === 'leerling') ctx.l = await db.get('SELECT * FROM leerlingen WHERE id = ?', s.gebruiker_id);
      else ctx.lk = await db.get('SELECT * FROM leerkrachten WHERE id = ?', s.gebruiker_id);
      if (!ctx.l && !ctx.lk) throw new Fout(401, 'Log eerst in.');
    }
    const uit = await gevonden.r.fn(ctx);
    if (uit && uit.bytes) { // geluid e.d. als echte bytes terugsturen
      res.writeHead(200, { 'Content-Type': uit.type, 'Cache-Control': 'private, max-age=300' });
      return res.end(uit.bytes);
    }
    stuur(200, uit);
  } catch (e) {
    if (!e.status) console.error(e);
    stuur(e.status || 500, { fout: e.status ? e.message : 'Er ging iets mis op de server.' });
  }
});

db.klaar.then(() => {
  server.listen(PORT, () => {
    console.log(`🚀 SpaceVerbs draait op http://localhost:${PORT} (database: ${db.soort})`);
    const links = netwerkLinks();
    if (db.soort === 'lokaal' && links.length) {
      console.log('');
      console.log('👉 Link voor leerlingen op hetzelfde wifi-netwerk:');
      for (const l of links) console.log('     ' + l);
      console.log('');
      console.log('   Laat dit venster open zolang de leerlingen oefenen.');
    }
  });
  if (db.soort === 'lokaal' && process.env.RENDER) {
    console.warn('⚠️  Let op: geen TURSO_DATABASE_URL ingesteld. Op Render Free gaan alle gegevens verloren bij een herstart!');
  }
}).catch(e => { console.error('Database kon niet starten:', e.message); process.exit(1); });
