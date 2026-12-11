// SpaceVerbs — de app in de browser (leerling + leerkracht)
const app = document.getElementById('app');
const modalEl = document.getElementById('modal');
const { planeetSVG, blobSVG, alienSVG, sterrenbeeldSVG, herhalingsSterSVG, munt, raketSVG, huisSVG, petSVG, blobtopiaSVG, voorwerpSVG } = window.Art;
const BT = window.BLOBTOPIA;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const logo = () => '<span class="s">Space</span><span class="v">Verbs</span>';

async function api(methode, url, body) {
  const r = await fetch(url, {
    method: methode, credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && !url.includes('login')) { IK = { rol: null }; ga('/'); }
  if (!r.ok) throw new Error(data.fout || 'Er ging iets mis.');
  return data;
}

let IK = { rol: null };
const ga = pad => { if (location.hash !== '#' + pad) location.hash = pad; else route(); };
window.addEventListener('hashchange', route);

function modal(html, { sluitKnop = 'Oké!' } = {}) {
  return new Promise(resolve => {
    modalEl.innerHTML = `<div class="paneel" role="dialog" aria-modal="true">${html}
      <div class="knoppen" style="justify-content:center">
        ${sluitKnop ? `<button class="knop groen" data-ant="ok">${sluitKnop}</button>` : ''}
      </div></div>`;
    modalEl.hidden = false;
    const knoppen = modalEl.querySelectorAll('[data-ant]');
    knoppen.forEach(k => k.addEventListener('click', () => { modalEl.hidden = true; resolve(k.dataset.ant); }));
    (modalEl.querySelector('[data-ant="ok"]') || knoppen[0])?.focus();
  });
}
function vraagModal(html, ja = 'Ja', nee = 'Nee') {
  return new Promise(resolve => {
    modalEl.innerHTML = `<div class="paneel" role="dialog" aria-modal="true">${html}
      <div class="knoppen" style="justify-content:center"><button class="knop grijs" data-a="0">${nee}</button><button class="knop groen" data-a="1">${ja}</button></div></div>`;
    modalEl.hidden = false;
    modalEl.querySelectorAll('[data-a]').forEach(k => k.addEventListener('click', () => { modalEl.hidden = true; resolve(k.dataset.a === '1'); }));
    modalEl.querySelector('[data-a="1"]').focus();
  });
}

function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('div');
  c.className = 'confetti';
  const kleuren = ['#facc15', '#22c55e', '#a855f7', '#38bdf8', '#f43f5e', '#fb923c'];
  for (let i = 0; i < 90; i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + 'vw';
    s.style.background = kleuren[i % kleuren.length];
    s.style.animationDelay = Math.random() * .8 + 's';
    s.style.animationDuration = 2 + Math.random() * 1.5 + 's';
    c.appendChild(s);
  }
  document.body.appendChild(c);
  setTimeout(() => c.remove(), 4000);
}

async function toonNieuwDier(dier) {
  if (!dier) return;
  confetti();
  await modal(`<h2>Nieuw aliendier! 🎉</h2>
    <p>Jullie klas heeft samen zo goed geoefend, dat er een nieuw dier in de dierentuin woont:</p>
    <div class="zweef">${alienSVG({ ...dier, open: true }, 150)}</div><h3>${esc(dier.naam)}</h3>`, { sluitKnop: 'Hoera!' });
}

// ================= router =================
let stopFilm = () => {};
async function route() {
  stopFilm(); stopFilm = () => {}; // een uitlegfilm stopt met praten als je weggaat
  stopLive(); // de live dierentuin stopt met verversen
  const pad = location.hash.slice(1) || '/';
  const delen = pad.split('/').filter(Boolean);
  document.body.classList.toggle('lk', IK.rol === 'leerkracht');
  window.scrollTo(0, 0);
  try {
    if (!IK.rol) return schermLogin();
    if (IK.rol === 'leerling') {
      if (delen[0] === 'planeet') return schermPlaneet(Number(delen[1]));
      if (delen[0] === 'kaart') return schermKaart(true);
      if (delen[0] === 'doel') return schermDoel();
      if (delen[0] === 'missie') return schermMissie(Number(delen[1]));
      if (delen[0] === 'oefenen-missie') return schermOefenen(Number(delen[1]), false, false, true);
      if (delen[0] === 'missie-toets') return schermToets(Number(delen[1]), false, true);
      if (delen[0] === 'huisdier') return schermHuisdier();
      if (delen[0] === 'huis') return schermHuis();
      if (delen[0] === 'oefenen') return schermOefenen(Number(delen[1]));
      if (delen[0] === 'toets') return schermToets(Number(delen[1]));
      if (delen[0] === 'ster') return schermSter(Number(delen[1]));
      if (delen[0] === 'uitleg') return schermUitleg(Number(delen[1]));
      if (delen[0] === 'dagstart') return delen[1] === 'start' ? schermOefenen(0, false, true) : schermDagstart();
      if (delen[0] === 'oefenen-ster') return schermOefenen(Number(delen[1]), true);
      if (delen[0] === 'ster-toets') return schermToets(Number(delen[1]), true);
      if (delen[0] === 'winkel') return schermWinkel();
      if (delen[0] === 'dierentuin') return schermDierentuin();
      if (delen[0] === 'blob') return schermBlob();
      return schermKaart();
    }
    if (delen[0] === 'groep') return lkGroep(Number(delen[1]));
    if (delen[0] === 'kaartjes') return lkKaartjes(Number(delen[1]));
    if (delen[0] === 'leerling') return lkLeerling(Number(delen[1]));
    if (delen[0] === 'leerdoelen') return lkLeerdoelen();
    if (delen[0] === 'collegas') return lkCollegas();
    if (delen[0] === 'bord') return lkBord(Number(delen[1]));
    if (delen[0] === 'stem') return lkStem(Number(delen[1] ?? -1));
    return lkGroepen();
  } catch (e) {
    app.innerHTML = `<div class="wrap"><div class="fout-melding">${esc(e.message)}</div><a class="knop" href="#/">Terug</a></div>`;
  }
}

async function loguit() {
  await api('POST', '/api/loguit', {});
  IK = { rol: null };
  ga('/');
}

// ================= inloggen =================
function schermLogin() {
  let tab = 'leerling', lkModus = 'login', eerste = false;
  const p = [{ naam: 'Aarde', kleur: '#3b82f6', kleur2: '#22c55e' }, { naam: 'Mars', kleur: '#ef4444', kleur2: '#f97316' }, { naam: 'Saturnus', kleur: '#eab308', kleur2: '#a16207' }];
  const teken = (fout = '') => {
    app.innerHTML = `<div class="login"><div class="login-kaart">
      <div class="zweef">${blobSVG({ kleur: '#a855f7', ogen: 3, accessoires: ['helm', 'antenne'] }, 130)}</div>
      <h1 class="titel">${logo()}</h1>
      <p class="zacht">Oefen werkwoordspelling tussen de sterren!</p>
      <div class="paneel">
        <div class="tabs" role="tablist">
          <button role="tab" class="${tab === 'leerling' ? 'aan' : ''}" data-tab="leerling">🧑‍🚀 Leerling</button>
          <button role="tab" class="${tab === 'leerkracht' ? 'aan' : ''}" data-tab="leerkracht">🍎 Leerkracht</button>
        </div>
        ${fout ? `<div class="fout-melding">${esc(fout)}</div>` : ''}
        ${tab === 'leerling' ? `
          <form id="f">
            <label class="veld"><span>Je gebruikersnaam</span><input name="gebruikersnaam" autocomplete="username" autocapitalize="off" required></label>
            <label class="veld"><span>Je geheime wachtwoord</span><input name="wachtwoord" type="password" autocomplete="current-password" autocapitalize="off" required></label>
            <button class="knop groen groot" style="width:100%;margin-top:8px">🚀 Opstijgen!</button>
          </form>` : `
          <form id="f">
            ${lkModus === 'nieuw' ? (eerste
              ? '<p class="zacht" style="margin:12px 0 0">Je bent de eerste leerkracht. Jij wordt de <b>beheerder</b> en kunt daarna collega\'s uitnodigen.</p>'
              : '<p class="zacht" style="margin:12px 0 0">Een account maken kan alleen met een <b>uitnodigingscode</b> van de beheerder van SpaceVerbs op jouw school.</p><label class="veld"><span>Uitnodigingscode</span><input name="code" required placeholder="SV-ABC123" autocapitalize="characters" autocomplete="off"></label>')
              + '<label class="veld"><span>Je naam</span><input name="naam" required placeholder="Juf Anna"></label>' : ''}
            <label class="veld"><span>E-mailadres</span><input name="email" type="email" autocomplete="email" required></label>
            <label class="veld"><span>Wachtwoord</span><input name="wachtwoord" type="password" autocomplete="${lkModus === 'nieuw' ? 'new-password' : 'current-password'}" minlength="${lkModus === 'nieuw' ? 8 : 1}" required></label>
            <button class="knop groot" style="width:100%;margin-top:8px">${lkModus === 'nieuw' ? 'Account maken' : 'Inloggen'}</button>
            <p style="text-align:center;margin-bottom:0"><a href="#" id="wissel">${lkModus === 'nieuw' ? 'Ik heb al een account' : 'Nieuw hier? Account maken met een uitnodigingscode'}</a></p>
          </form>`}
      </div>
      <div class="login-planeten">${p.map(x => planeetSVG(x, 56)).join('')}</div>
    </div></div>`;
    app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; teken(); });
    const w = app.querySelector('#wissel');
    if (w) w.onclick = async e => {
      e.preventDefault();
      lkModus = lkModus === 'nieuw' ? 'login' : 'nieuw';
      if (lkModus === 'nieuw') eerste = (await api('GET', '/api/leerkracht/eerste')).eerste;
      teken();
    };
    app.querySelector('#f').onsubmit = async e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target));
      try {
        if (tab === 'leerling') await api('POST', '/api/leerling/login', data);
        else await api('POST', lkModus === 'nieuw' ? '/api/leerkracht/registreer' : '/api/leerkracht/login', data);
        IK = await api('GET', '/api/ik');
        ga('/');
      } catch (err) { teken(err.message); }
    };
    app.querySelector('input')?.focus();
  };
  teken();
}

// ================= leerling =================
function kopLeerling(st) {
  return `<header class="kop wrap">
    <a href="#/" class="logo">${logo()}</a>
    <nav>
      <span class="munten" title="Jouw munten">${munt()} <span id="muntTeller">${st.leerling.munten}</span></span>
      <a class="knop klein geel" href="#/winkel">⭐ Winkel</a>
      <a class="knop klein blauw" href="#/dierentuin">👾 Dierentuin</a>
      <a class="ik" href="#/blob" title="Pas je blob aan">${blobSVG(st.leerling.blob, 46)}<b>${esc(st.leerling.naam.split(' ')[0])}</b></a>
      <button class="knop klein grijs" id="uit">Uitloggen</button>
    </nav>
  </header>`;
}
function koppelKop() { const u = app.querySelector('#uit'); if (u) u.onclick = loguit; }

// Waar moet de leerling eerst heen vandaag? (dagstart-herhaling of uitlegfilm)
const eersteStapPad = st => st.eerste_stap === 'dagstart' ? '/dagstart' : st.eerste_stap === 'uitleg' ? '/uitleg/' + st.leerling.planeet : null;
function eersteStapBanner(st) {
  if (!st.eerste_stap) return '';
  const p = st.planeten[st.leerling.planeet];
  return `<a class="paneel stap-banner" href="#${eersteStapPad(st)}">
    <span class="stap-ico">${st.eerste_stap === 'dagstart' ? '🌅' : '🎬'}</span>
    <span><b>${st.eerste_stap === 'dagstart' ? 'Begin met je dagstart-herhaling!' : `Bekijk eerst de uitlegfilm van ${esc(p.naam)}!`}</b><br>
    <small class="zacht">${st.eerste_stap === 'dagstart' ? `Eerst herhaal je wat je al kunt. Daarna kijk je de uitlegfilm en ga je verder op ${esc(p.naam)}.` : 'Daarna mag je verder oefenen.'}</small></span>
    <span class="knop geel">Start →</span></a>`;
}

async function schermKaart(alsKaart = false) {
  const st = await api('GET', '/api/status');
  if (!st.leerling.blob) return ga('/blob');
  // Alle planeten gehaald? Dan woon je op Blobtopia en kom je daar direct terecht.
  if (st.blobtopia && !alsKaart) return st.blobtopia.thuis.kleur ? schermBlobtopia(st) : schermAankomst(st);
  // Bij het begin van de dag één keer automatisch naar de eerste stap sturen
  const sleutel = 'sv-stap-' + st.leerling.id + '-' + st.eerste_stap + '-' + new Date().toDateString();
  let alGestuurd = false;
  try { alGestuurd = sessionStorage.getItem(sleutel) === '1'; sessionStorage.setItem(sleutel, '1'); } catch { /* geen opslag */ }
  if (st.eerste_stap && !alGestuurd) return ga(eersteStapPad(st));
  const huidig = st.planeten.find(p => p.status === 'huidig');
  const ster = st.sterren.find(s => s.status === 'huidig');
  const planeetStop = (p, i) => `
    <div class="stop ${i % 2 ? 'rechts' : ''} ${p.status}">
      <button class="bol" ${p.status === 'slot' ? 'disabled' : ''} data-p="${i}" aria-label="Planeet ${p.naam}">
        ${planeetSVG(p, 130, p.status === 'slot')}
        ${p.status === 'slot' ? '<span class="slotje">🔒</span>' : ''}
        ${p.status === 'klaar' ? '<span class="vinkje">✓</span>' : ''}
        ${p.status === 'huidig' ? `<span class="blobje zweef">${blobSVG(st.leerling.blob, 58)}</span>` : ''}
      </button>
      <div class="info">
        ${p.status === 'klaar' ? '<span class="label groen">Gehaald!</span>' : p.status === 'huidig' ? `<span class="label geel">${p.toets_open ? 'Toets klaar!' : 'Hier ben je'}</span>` : ''}
        <h3>${i + 1}. ${p.naam}</h3>
        <p>${esc(p.titel)}</p>
        ${p.status === 'huidig' ? `<div class="balk mini-balk"><div style="width:${p.gedaan}%"></div></div><small class="zacht">${p.gedaan} van ${p.totaal} vragen goed</small>` : ''}
      </div>
    </div>`;
  const sterStop = s => `
    <div class="stop midden ${s.status}">
      <button class="bol ster-bol" ${s.status === 'slot' ? 'disabled' : ''} data-ster="${s.nr}" aria-label="Herhalingsster na ${s.na}">
        ${herhalingsSterSVG(84, s.status)}
        ${s.status === 'huidig' ? `<span class="blobje zweef">${blobSVG(st.leerling.blob, 46)}</span>` : ''}
      </button>
      <div class="info">
        ${s.status === 'klaar' ? '<span class="label groen">Gehaald!</span>' : s.status === 'huidig' ? '<span class="label geel">Hier ben je</span>' : ''}
        <h3>Herhalingsster</h3><p>Alles herhalen vóór ${s.voor}</p>
      </div>
    </div>`;
  app.innerHTML = kopLeerling(st) + `<div class="wrap">
    <div class="kaart-intro">
      <div>
        <h1>Hoi ${esc(st.leerling.naam.split(' ')[0])}! 👋</h1>
        <p class="zacht" style="margin:0">${huidig
          ? `Je bent op <b style="color:var(--geel)">${huidig.naam}</b>: ${esc(huidig.titel)}. Klik op de planeet om verder te gaan!`
          : ster ? `Je bent bij de <b style="color:var(--geel)">herhalingsster</b>. Haal de ster, dan vlieg je door naar ${ster.voor}!`
          : 'Wauw! Je hebt alle planeten gehaald. Je bent een echte werkwoord-astronaut! 🏆'}</p>
      </div>
      <a class="paneel dt-widget" href="#/dierentuin">
        ${alienSVG({ soort: 'octo', kleur: '#fb923c', open: true }, 54)}
        <div style="min-width:180px"><b>Klassendierentuin</b><br><small class="zacht">${st.dierentuin.ontgrendeld} van ${st.dierentuin.totaal} dieren · ${st.dierentuin.les_actief ? '🟢 oefenles bezig!' : `nog ${st.dierentuin.min_tot_volgende} min`}</small>
        <div class="balk mini-balk"><div style="width:${Math.round(st.dierentuin.naar_volgende * 100)}%"></div></div></div>
      </a>
    </div>
    ${eersteStapBanner(st)}
    ${st.blobtopia ? `<a class="paneel stap-banner" href="#/" id="naarHuis"><span class="stap-ico"></span><span><b>Terug naar ${BT.NAAM}</b><br><small class="zacht">Je eigen planeet wacht op je!</small></span><span class="knop geel">Vlieg →</span></a>` : ''}
    <div class="reis">
      <svg class="pad" aria-hidden="true"><path stroke="#6366f1" stroke-width="3" stroke-dasharray="8 10" fill="none" opacity=".7"/></svg>
      ${st.planeten.map((p, i) => planeetStop(p, i) + (st.sterren[i] ? sterStop(st.sterren[i]) : '')).join('')}
    </div>
  </div>`;
  koppelKop();
  const naarHuis = app.querySelector('#naarHuis');
  if (naarHuis) naarHuis.onclick = e => { e.preventDefault(); vliegNaarHuis(st); };
  app.querySelectorAll('.bol[data-p]').forEach(b => b.onclick = () => ga('/planeet/' + b.dataset.p));
  app.querySelectorAll('.bol[data-ster]').forEach(b => b.onclick = () => ga('/ster/' + b.dataset.ster));
  tekenPad();
}

// Het stippelpad loopt door het midden van alle planeten en sterren, ook als de schermbreedte verandert.
function tekenPad() {
  const reis = app.querySelector('.reis');
  if (!reis) return;
  const r = reis.getBoundingClientRect();
  const punten = [...reis.querySelectorAll('.bol')].map(b => {
    const k = b.getBoundingClientRect();
    return [k.left - r.left + k.width / 2, k.top - r.top + k.height / 2];
  });
  const d = punten.map(([x, y], i) => {
    if (!i) return `M ${x} ${y}`;
    const [px, py] = punten[i - 1], my = (py + y) / 2;
    return `C ${px} ${my}, ${x} ${my}, ${x} ${y}`;
  }).join(' ');
  const svg = reis.querySelector('svg.pad');
  svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
  svg.querySelector('path').setAttribute('d', d);
}
window.addEventListener('resize', tekenPad);

async function schermDagstart() {
  const st = await api('GET', '/api/status');
  if (st.eerste_stap !== 'dagstart') return ga(eersteStapPad(st) || '/');
  const gehaald = st.planeten.filter(p => p.status === 'klaar');
  app.innerHTML = kopLeerling(st) + `<div class="wrap">
    <div class="paneel" style="margin-top:16px;text-align:center">
      <div class="zweef">${blobSVG(st.leerling.blob, 150)}</div>
      <h1>🌅 Goedendag, ${esc(st.leerling.naam.split(' ')[0])}!</h1>
      <p style="font-size:1.2rem;max-width:640px;margin:0 auto 12px">Voordat je verdergaat, laat je eerst zien wat je nog weet. Je krijgt <b>10 vragen</b> van de planeten die je al gehaald hebt. Na elke vraag zie je meteen of het goed was.</p>
      <div class="voorbeelden" style="justify-content:center">${gehaald.map(p => `<span>${p.naam}: ${esc(p.titel)}</span>`).join('')}</div>
      <p class="zacht">Daarna kijk je de uitlegfilm van ${esc(st.planeten[st.leerling.planeet].naam)} en dan ga je verder met oefenen.</p>
      <div class="knoppen" style="justify-content:center"><a class="knop groen groot" href="#/dagstart/start">🚀 Start de herhaling</a></div>
    </div>
  </div>`;
  koppelKop();
}

async function schermUitleg(p) {
  const st = await api('GET', '/api/status');
  const planeet = st.planeten[p];
  if (!planeet || planeet.status === 'slot') return ga('/');
  if (planeet.status === 'huidig' && st.eerste_stap === 'dagstart') return ga('/dagstart');
  app.innerHTML = kopLeerling(st) + `<div class="wrap">
    <a href="#/planeet/${p}" class="knop klein grijs">← Terug</a>
    <div id="film" style="margin-top:14px"></div>
    <p class="zacht" style="text-align:center"><small>Tip: zet je geluid aan. Lees mee in het tekstwolkje. Met ⏸ zet je de film op pauze.</small></p>
  </div>`;
  koppelKop();
  const ingesproken = new Set((await api('GET', '/api/stem').catch(() => ({ sleutels: [] }))).sleutels);
  stopFilm = window.speelUitleg(app.querySelector('#film'), {
    scenes: window.UITLEG[p], planeet: p, blob: st.leerling.blob, blobSVG, titel: `Uitlegfilm ${planeet.naam}: ${planeet.titel}`,
    stem: { heeft: k => ingesproken.has(k), url: k => '/api/stem/' + k },
    onKlaar: async () => {
      const r = await api('POST', '/api/uitleg/klaar', { planeet: p });
      if (r.verdiend) confetti();
      await modal(`<h2>Uitlegfilm klaar! 🎬</h2>${r.verdiend ? `<p>Je verdiende <span class="prijs">${r.verdiend} ${munt()}</span></p>` : ''}<p>Nu weet je hoe het werkt. Tijd om te oefenen!</p>`, { sluitKnop: '🚀 Oefenen' });
      ga(planeet.status === 'huidig' || planeet.status === 'klaar' ? '/oefenen/' + p : '/planeet/' + p);
    }
  });
}

async function schermSter(k) {
  const st = await api('GET', '/api/status');
  const s = st.sterren[k];
  if (!s || s.status === 'slot') return ga('/');
  const doelen = st.planeten.slice(0, k + 1);
  app.innerHTML = kopLeerling(st) + `<div class="wrap">
    <a href="#/" class="knop klein grijs">← Terug naar de kaart</a>
    <div class="paneel" style="margin-top:16px">
      <div class="planeet-kop">
        <div class="zweef">${herhalingsSterSVG(170, s.status)}</div>
        <div>
          <span class="label">Herhalingsster</span>
          <h1 style="font-size:2.2rem">Tussen ${s.na} en ${s.voor}</h1>
          <p style="font-size:1.15rem;margin:0">Voordat je naar <b>${s.voor}</b> vliegt, laat je zien dat je alles nog weet!
          Je krijgt <b>${st.herhaling.aantal} vragen</b> van alle planeten door elkaar. Heb je er minstens <b>${st.herhaling.nodig}</b> goed? Dan gaat ${s.voor} open.</p>
          ${s.status === 'klaar' ? '<p class="zacht">Deze herhalingsster heb je al gehaald! ✓ Je mag hier altijd nog oefenen.</p>' : ''}
        </div>
      </div>
      <h2 style="margin-top:22px">Dit herhaal je</h2>
      <div class="voorbeelden">${doelen.map((p, i) => `<span>${i + 1}. ${p.naam}: ${esc(p.titel)}</span>`).join('')}</div>
      <p class="zacht">Twijfel je over een regel? Klik op de kaart op een planeet om de uitleg nog eens te lezen.</p>
      <div class="knoppen">
        <a class="knop groen groot" href="#/oefenen-ster/${k}">💪 Oefenen (10 gemengde vragen)</a>
        ${s.status === 'huidig' ? `<a class="knop geel groot" href="#/ster-toets/${k}">⭐ Haal de herhalingsster!</a>` : ''}
      </div>
    </div>
  </div>`;
  koppelKop();
}

// ================= Blobtopia =================
const planeetKleur = t => BT.PLANEETKLEUREN.find(k => k.id === t.kleur) || BT.PLANEETKLEUREN[0];
const voorwerp = id => BT.VOORWERPEN.find(v => v.id === id);
const missieBol = (m, grootte, slot) => planeetSVG({ naam: m.naam === 'Regenboogring' || m.naam === 'Snoepster' ? 'Saturnus' : '', kleur: m.kleur, kleur2: m.kleur2 }, grootte, slot);

// ---------- raketvlucht (animatie over het hele scherm) ----------
// van/naar: svg-tekeningen van de planeten. Geeft een belofte die klaar is als de raket geland is.
function raketVlucht({ van, naar, blob, huisdier, tekst }) {
  return new Promise(resolve => {
    const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = document.createElement('div');
    el.className = 'vlucht';
    el.innerHTML = `<div class="vlucht-sterren l1"></div><div class="vlucht-sterren l2"></div><div class="vlucht-sterren l3"></div>
      <div class="vlucht-van">${van}</div><div class="vlucht-naar">${naar}</div>
      <div class="vlucht-raket">${window.Art.raketBlobSVG(blob, huisdier, 300)}</div>
      <div class="vlucht-tekst">${tekst}</div>
      <button class="knop klein grijs vlucht-skip">Overslaan ⏭</button>`;
    document.body.appendChild(el);
    let klaar = false;
    const einde = () => { if (klaar) return; klaar = true; el.classList.add('weg'); setTimeout(() => { el.remove(); resolve(); }, 500); };
    el.querySelector('.vlucht-skip').onclick = einde;
    setTimeout(einde, rustig ? 1500 : 7000);
  });
}
const kleineBlobtopia = t => planeetSVG({ naam: 'Aarde', kleur: (t && planeetKleur(t).kleur) || '#5eead4', kleur2: (t && planeetKleur(t).kleur2) || '#0f766e' }, 260);
async function vliegNaarMissie(st, n) {
  const m = st.blobtopia.missies[n];
  await raketVlucht({ van: kleineBlobtopia(st.blobtopia.thuis), naar: missieBol(m, 260), blob: st.leerling.blob, huisdier: st.blobtopia.thuis.huisdier,
    tekst: `Op weg naar <b>${esc(m.naam)}</b>…${st.blobtopia.thuis.huisdier ? ` <small>${esc(st.blobtopia.thuis.huisdier.naam)} vliegt mee!</small>` : ''}` });
  ga('/missie/' + n);
}

// Tussen Blobtopia en de oude sterrenkaart vlieg je ook met de raket
async function vliegNaarKaart(st) {
  await raketVlucht({ van: kleineBlobtopia(st.blobtopia.thuis), naar: planeetSVG(st.planeten[st.planeten.length - 1], 260), blob: st.leerling.blob,
    huisdier: st.blobtopia.thuis.huisdier, tekst: 'Op weg naar de <b>oude sterrenkaart</b>…' });
  ga('/kaart');
}
async function vliegNaarHuis(st) {
  await raketVlucht({ van: planeetSVG(st.planeten[st.planeten.length - 1], 260), naar: kleineBlobtopia(st.blobtopia.thuis), blob: st.leerling.blob,
    huisdier: st.blobtopia.thuis.huisdier, tekst: `Terug naar huis: <b>${BT.NAAM}</b>…` });
  ga('/');
}

// De planeet over de hele breedte, met een blob die je laat lopen door op de planeet te tikken
// In 3D: de sterrenhemel (svg) blijft op de achtergrond, de planeet zelf is een 3D-bol (planeet3d.js).
function blobtopiaWereld(st, { kleur } = {}) {
  const t = st.blobtopia.thuis;
  return `<div class="bt-hemel">${blobtopiaSVG({ kleur: kleur || planeetKleur(t), sterrenbeelden: st.blobtopia.sterrenbeelden, alleenHemel: true })}</div><div class="bt-3d"></div>`;
}
let stopWereld = () => {};
async function startWereld(root, st, { kleur, loopbaar = true } = {}) {
  stopWereld();
  const t = st.blobtopia.thuis;
  pasWereldAan(root);
  try {
    const m = await import('/planeet3d.js');
    const w = await m.start(root.querySelector('.bt-3d'), {
      Art: window.Art, kleur: kleur || planeetKleur(t), voorwerpen: t.voorwerpen, huis: t.huis, huisdier: t.huisdier, blob: st.leerling.blob,
      plek: t.plek, loopbaar, knoppen: root, opPlek: plek => api('POST', '/api/thuis/plek', { plek }).catch(() => {})
    });
    stopWereld = w.stop;
    root.classList.add('is-3d');
    return w;
  } catch (e) { // geen 3D mogelijk (oude computer): dan de platte planeet
    console.warn('3D lukt niet, platte planeet:', e.message);
    root.querySelector('.bt-ruimte').innerHTML = blobtopiaPlat(st, { kleur });
    if (loopbaar) maakBlobLoopbaar(root, t.hoek || 0); else pasWereldAan(root);
    return { zetKleur: k => { root.querySelector('.bt-ruimte').innerHTML = blobtopiaPlat(st, { kleur: k }); pasWereldAan(root); }, stop() {} };
  }
}
function blobtopiaPlat(st, { uitgelicht, kleur } = {}) {
  const t = st.blobtopia.thuis;
  return blobtopiaSVG({ kleur: kleur || planeetKleur(t), voorwerpen: t.voorwerpen, huis: t.huis, huisdier: t.huisdier, blob: st.leerling.blob,
    uitgelicht, sterrenbeelden: st.blobtopia.sterrenbeelden, hoek: t.hoek || 0 });
}
// Op een smal scherm (telefoon) zoomen we in op de planeet zelf, zodat alles rondom zichtbaar blijft
function pasWereldAan(root) {
  const svg = root?.querySelector('svg.blobtopia');
  if (!svg) return;
  // Op een breed scherm laten we de hele hoogte zien (planeet + blob erbovenop) en vullen we de zijkanten met ruimte
  const pas = () => {
    const r = svg.getBoundingClientRect();
    const verhouding = r.width / Math.max(1, r.height);
    if (verhouding < 1.25) {
      svg.setAttribute('viewBox', '330 0 940 940');
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      return;
    }
    const H = 1010, W = Math.max(1600 * H / 900, H * verhouding); // iets uitgezoomd
    svg.setAttribute('viewBox', `${800 - W / 2} ${-60} ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  };
  pas();
  window.addEventListener('resize', pas);
}
function maakBlobLoopbaar(root, startHoek = 0) {
  pasWereldAan(root);
  const svg = root.querySelector('svg.blobtopia');
  const blob = svg?.querySelector('.bt-blob'), dier = svg?.querySelector('.bt-dier');
  if (!blob) return;
  const { CX, CY, R } = window.Art.BT_PLANEET, schaal = R / 158;
  let hoek = startHoek, doel = startHoek, dierHoek = startHoek + 22, bezig = false, opslaan, slepen = false;
  const zet = (el, h) => el.setAttribute('transform', `translate(${CX} ${CY}) rotate(${h}) translate(0 ${-R + 4}) scale(${schaal})`);
  const stap = () => {
    let verschil = ((doel - hoek + 540) % 360) - 180; // kortste weg om de planeet
    const snel = slepen ? 9 : 2.4; // tijdens het slepen volgt de blob de muis vlot
    if (Math.abs(verschil) <= snel) { hoek = doel; } else hoek += Math.sign(verschil) * snel;
    // het huisdier loopt erachteraan, aan de kant waar de blob vandaan komt
    const kant = Math.sign(verschil) || 1, dierDoel = hoek - kant * 22;
    const dv = ((dierDoel - dierHoek + 540) % 360) - 180;
    dierHoek += dv * 0.08;
    zet(blob, hoek); if (dier) zet(dier, dierHoek);
    if (hoek !== doel || Math.abs(dv) > 0.5) requestAnimationFrame(stap);
    else { bezig = false; blob.classList.remove('loopt'); dier?.classList.remove('loopt'); }
  };
  const loopNaar = h => {
    doel = ((h % 360) + 360) % 360; hoek = ((hoek % 360) + 360) % 360;
    blob.classList.add('loopt'); dier?.classList.add('loopt');
    if (!bezig) { bezig = true; requestAnimationFrame(stap); }
    clearTimeout(opslaan);
    opslaan = setTimeout(() => api('POST', '/api/thuis/plek', { hoek: doel }).catch(() => {}), 800);
  };
  const hoekVan = e => {
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    return { h: Math.atan2(q.x - CX, -(q.y - CY)) * 180 / Math.PI, afstand: Math.hypot(q.x - CX, q.y - CY) };
  };
  // klikken = erheen lopen; ingedrukt houden en slepen = de blob in één beweging meeslepen
  svg.addEventListener('pointerdown', e => {
    const { h, afstand } = hoekVan(e);
    if (afstand > R + 140) return; // alleen op of vlak boven de planeet
    slepen = true; root.classList.add('sleept');
    try { svg.setPointerCapture(e.pointerId); } catch { /* oude browser */ }
    loopNaar(h);
  });
  svg.addEventListener('pointermove', e => {
    if (!slepen) return;
    loopNaar(hoekVan(e).h);
  });
  const los = () => { slepen = false; root.classList.remove('sleept'); };
  svg.addEventListener('pointerup', los);
  svg.addEventListener('pointercancel', los);
  root.querySelectorAll('[data-loop]').forEach(k => k.onclick = () => loopNaar(doel + Number(k.dataset.loop)));
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { loopNaar(doel - 20); e.preventDefault(); }
    if (e.key === 'ArrowRight') { loopNaar(doel + 20); e.preventDefault(); }
  });
}

async function schermAankomst(st) {
  let kleur = BT.PLANEETKLEUREN[0];
  {
    app.innerHTML = kopLeerling(st) + `<section class="bt-wereld aankomst-wereld">
      <div class="bt-ruimte">${blobtopiaWereld(st, { kleur })}</div>
      <div class="bt-titel-zweef"><span class="label geel">Alle 9 planeten veroverd!</span><h1>Welkom op ${BT.NAAM}!</h1>
        <p>Je raket is geland op een lege planeet. Hier ga jij wonen! Vanaf hier vlieg je op <b>Sterrenmissies</b>. Voor elke missie die je haalt, komt er iets nieuws op je planeet.</p></div>
      <div class="bt-paneel aankomst-paneel">
        <h2>Welke kleur krijgt jouw planeet?</h2>
        <p class="zacht" style="margin-top:-6px">Kies goed: dit kan maar één keer!</p>
        <div class="kleurtjes groot">${BT.PLANEETKLEUREN.map(k => `<button style="background:radial-gradient(circle at 35% 30%, ${k.kleur}, ${k.kleur2})" class="${k === kleur ? 'aan' : ''}" data-k="${k.id}" aria-label="${k.naam}" title="${k.naam}"></button>`).join('')}</div>
        <button class="knop groen groot" id="landen" style="width:100%;margin-top:14px">Hier ga ik wonen! (${kleur.naam})</button>
      </div>
    </section>`;
    koppelKop();
    const wereld = await startWereld(app.querySelector('.bt-wereld'), st, { kleur, loopbaar: false });
    app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      kleur = BT.PLANEETKLEUREN.find(k => k.id === b.dataset.k);
      app.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('aan', x === b));
      app.querySelector('#landen').textContent = `Hier ga ik wonen! (${kleur.naam})`;
      wereld.zetKleur(kleur);
    });
    app.querySelector('#landen').onclick = async () => {
      await api('POST', '/api/thuis/aankomst', { kleur: kleur.id });
      confetti();
      await modal(`<h2>Welkom thuis!</h2><p>${BT.NAAM} is nu van jou. Kies voor welk voorwerp je als eerste gaat sparen!</p>`, { sluitKnop: '✨ Kiezen' });
      ga('/doel');
    };
  }
  confetti();
}

// Het doel-icoontje: een zelfgetekend voorwerp in een gloeiende bel
const doelBel = (id, grootte = 64, t) => `<span class="doel-bel" style="--b:${grootte}px">${voorwerpSVG(id, grootte * .8, { huis: t?.huis, huisdier: t?.huisdier })}</span>`;
const legeBel = (grootte = 64) => `<span class="doel-bel leeg" style="--b:${grootte}px"><svg viewBox="0 0 40 40" width="${grootte * .55}" height="${grootte * .55}"><path d="M20 4 l4.7 10.2 11.2 1.2 -8.4 7.6 2.4 11 -9.9 -5.7 -9.9 5.7 2.4 -11 -8.4 -7.6 11.2 -1.2z" fill="none" stroke="#fde68a" stroke-width="2.5" stroke-dasharray="4 3" stroke-linejoin="round"/></svg></span>`;

async function schermBlobtopia(st) {
  const bt = st.blobtopia, t = bt.thuis;
  const m = bt.missies[bt.missie];
  const doel = t.doel && voorwerp(t.doel);
  const hebHuisdierNodig = t.voorwerpen.includes('huisdier') && !t.huisdier;
  app.innerHTML = kopLeerling(st) + `<section class="bt-wereld" tabindex="0" aria-label="Je planeet. Sleep om de planeet te draaien. Klik op de planeet of gebruik de pijltjestoetsen om je blob te laten lopen.">
    <div class="bt-ruimte">${blobtopiaWereld(st)}</div>
    <div class="bt-titel-zweef"><h1>${BT.NAAM}</h1><p>Welkom thuis, ${esc(st.leerling.naam.split(' ')[0])}! ${t.voorwerpen.length} van de ${BT.VOORWERPEN.length} dingen staan al op je planeet.</p></div>
    <div class="bt-paneel">
      ${bt.klaar ? `<h2>Alle Sterrenmissies gehaald! 🏆</h2><p>Je bent een echte werkwoord-legende. Je kunt elke missie nog oefenen.</p>` : `
        <span class="label">Volgende Sterrenmissie · ${bt.missie + 1} van ${bt.missies.length}</span>
        <div class="rij" style="margin:8px 0">${missieBol(m, 72)}<div><h2 style="margin:0">${esc(m.naam)}</h2><p class="zacht" style="margin:2px 0 0">${esc(m.titel)}</p></div></div>
        <div class="balk"><div style="width:${m.gedaan / m.totaal * 100}%"></div></div>
        <small class="zacht">${m.gedaan} van ${m.totaal} vragen goed</small>
        <a class="bt-doel ${doel ? '' : 'leeg'}" href="#/doel">
          ${doel ? `${doelBel(doel.id, 64, t)}<div><small class="zacht">Je spaart voor</small><br><b>${esc(doel.naam)}</b></div><span class="zacht">wijzig</span>`
            : `${legeBel(64)}<div><b>Waar ga je voor sparen?</b><br><small class="zacht">Kies eerst een doel, dan kun je vertrekken.</small></div>`}
        </a>
        ${doel ? `<button class="knop geel groot" id="vlieg" style="width:100%">🚀 Vlieg naar ${esc(m.naam)}</button>` : '<a class="knop geel groot" href="#/doel" style="width:100%">✨ Kies je doel</a>'}`}
    </div>
    <div class="bt-onder">
      <div class="bt-loop"><button class="film-knop" data-loop="-25" aria-label="Loop naar links">◀</button><span>Sleep de planeet om te draaien · klik om te lopen</span><button class="film-knop" data-loop="25" aria-label="Loop naar rechts">▶</button></div>
      <div class="bt-knoppen">
        ${hebHuisdierNodig ? '<a class="knop klein geel" href="#/huisdier">🐾 Kies je huisdier!</a>' : ''}
        ${t.voorwerpen.includes('huis') ? '<a class="knop klein" href="#/huis">🏠 Huis aanpassen</a>' : ''}
        ${t.huisdier ? `<a class="knop klein" href="#/huisdier">🐾 ${esc(t.huisdier.naam)} aanpassen</a>` : ''}
        <a class="knop klein" href="#/blob">👕 Blob aankleden</a>
        <button class="knop klein grijs" id="naarKaart">🗺️ Oude sterrenkaart</button>
      </div>
    </div>
  </section>
  <div class="wrap">
    <div class="paneel" style="margin-top:18px">
      <h2>🚀 Jouw Sterrenmissies</h2>
      <div class="bt-route">${bt.missies.map((x, i) => `${i % 4 === 0 ? `<span class="bt-ronde">Ronde ${i / 4 + 1}</span>` : ''}
        <a class="bt-stop ${x.status}" ${x.status === 'slot' ? '' : `href="#/missie/${i}"`} title="${esc(x.naam)}: ${esc(x.titel)}">
          ${missieBol(x, 64, x.status === 'slot')}${x.status === 'klaar' ? '<span class="vinkje">✓</span>' : x.status === 'slot' ? '<span class="slotje">🔒</span>' : ''}
          <small>${i + 1}. ${esc(x.naam)}</small></a>`).join('')}</div>
    </div>
  </div>`;
  koppelKop();
  startWereld(app.querySelector('.bt-wereld'), st);
  app.querySelector('#naarKaart').onclick = () => vliegNaarKaart(st);
  const vlieg = app.querySelector('#vlieg');
  if (vlieg) vlieg.onclick = () => vliegNaarMissie(st, bt.missie);
}

// Kiezen waarvoor je spaart: de voorwerpen zweven als bellen door de ruimte
async function schermDoel() {
  const st = await api('GET', '/api/status');
  if (!st.blobtopia) return ga('/');
  const t = st.blobtopia.thuis;
  const keuzes = BT.VOORWERPEN.filter(v => !t.voorwerpen.includes(v.id));
  let gekozen = keuzes.find(v => v.id === t.doel) || null;
  app.innerHTML = kopLeerling(st) + `<section class="doel-ruimte">
    <div class="doel-kop"><a href="#/" class="knop klein grijs">← Terug naar ${BT.NAAM}</a>
      <h1>Waar ga je voor sparen?</h1><p>Tik op een voorwerp dat door de ruimte zweeft. Haal je de volgende Sterrenmissie, dan landt het op jouw planeet!</p></div>
    <div class="doel-wolk">${keuzes.map((v, i) => `<button class="zweef-bel ${t.doel === v.id ? 'aan' : ''}" data-v="${v.id}" style="--d:${(i * 0.37) % 2.6}s;--y:${[0, 26, -18, 14, -30, 8][i % 6]}px;--x:${[0, -14, 10, -6, 16, -10][i % 6]}px">
      ${doelBel(v.id, 104, t)}<span class="zweef-naam">${esc(v.naam)}</span></button>`).join('') || `<div class="paneel" style="text-align:center"><h2>Je hebt alles al! 🏆</h2><p>Alle voorwerpen staan op je planeet. Wat een prachtige planeet!</p></div>`}</div>
    <div class="doel-info paneel" ${gekozen ? '' : 'hidden'}>
      <span class="doel-info-ico"></span>
      <div><h2></h2><p class="zacht"></p></div>
      <button class="knop geel groot" id="kies">✨ Hier ga ik voor sparen!</button>
    </div>
    ${t.voorwerpen.length ? `<div class="doel-al"><span class="zacht">Al op je planeet:</span> ${t.voorwerpen.map(id => voorwerpSVG(id, 34, t)).join('')}</div>` : ''}
  </section>`;
  koppelKop();
  const info = app.querySelector('.doel-info');
  const toon = v => {
    gekozen = v;
    app.querySelectorAll('.zweef-bel').forEach(b => b.classList.toggle('aan', b.dataset.v === v.id));
    info.hidden = false;
    info.querySelector('.doel-info-ico').innerHTML = doelBel(v.id, 90, t);
    info.querySelector('h2').textContent = v.naam;
    info.querySelector('p').textContent = v.uitleg;
  };
  if (gekozen) toon(gekozen);
  app.querySelectorAll('.zweef-bel').forEach(b => b.onclick = () => toon(voorwerp(b.dataset.v)));
  app.querySelector('#kies').onclick = async () => {
    if (!gekozen) return;
    await api('POST', '/api/thuis/doel', { voorwerp: gekozen.id });
    const nu = await api('GET', '/api/status');
    if (!await vraagModal(`<div>${doelBel(gekozen.id, 110, t)}</div><h2>Je spaart nu voor: ${esc(gekozen.naam)}!</h2><p>Haal de volgende Sterrenmissie, dan landt het op je planeet.</p>`, '🚀 Vlieg naar de missie', 'Eerst naar huis')) return ga('/');
    vliegNaarMissie(nu, nu.blobtopia.missie);
  };
}

async function schermMissie(n) {
  const st = await api('GET', '/api/status');
  const bt = st.blobtopia;
  const m = bt?.missies[n];
  if (!m || m.status === 'slot') return ga('/');
  const t = bt.thuis, doel = t.doel && voorwerp(t.doel);
  const huidig = m.status === 'huidig';
  app.innerHTML = kopLeerling(st) + `<div class="wrap">
    <a href="#/" class="knop klein grijs">← Terug naar ${BT.NAAM}</a>
    <div class="paneel" style="margin-top:16px">
      <div class="planeet-kop">
        <div class="zweef">${missieBol(m, 170)}</div>
        <div>
          <span class="label">Sterrenmissie ${n + 1} · Ronde ${Math.floor(n / 4) + 1}</span>
          <h1 style="font-size:2.2rem">${esc(m.naam)}: ${esc(m.titel)}</h1>
          <p style="font-size:1.15rem;margin:0 0 10px"><b>🎯 Doel:</b> ${esc(m.doel)}</p>
          <div class="balk"><div style="width:${m.gedaan / m.totaal * 100}%"></div></div>
          <p class="zacht" style="margin:6px 0 0">${m.gedaan} van ${m.totaal} vragen goed${m.status === 'klaar' ? ' · Deze missie heb je gehaald! ✓' : ''}</p>
        </div>
      </div>
      <div class="twee-kol" style="margin-top:18px">
        <div>
          <h2>Zo werkt het</h2>
          <ul class="uitleg-lijst">${m.uitleg.map(u => `<li>${u}</li>`).join('')}</ul>
        </div>
        <div>
          <div class="afkortingen"><h3>Achter elk werkwoord staat de tijd</h3>
            ${Object.entries(BT.AFKORTINGEN).map(([k, v]) => `<div><b>${k}</b> = ${v}</div>`).join('')}
            <small class="zacht">Voorbeeld: Gisteren ___ ik naar huis. (lopen, vt) → <b>liep</b></small></div>
          ${huidig ? `<div class="bt-doel ${doel ? '' : 'leeg'}" style="margin-top:12px">${doel ? `${doelBel(doel.id, 64, t)}<div><small class="zacht">Beloning van deze missie</small><br><b>${esc(doel.naam)}</b></div>` : `${legeBel(64)}<div><b>Kies eerst waarvoor je spaart!</b></div><a href="#/doel" class="knop klein geel">Kiezen</a>`}</div>` : ''}
          ${t.huisdier ? `<div class="rij" style="margin-top:12px">${blobSVG(st.leerling.blob, 54)}${petSVG(t.huisdier, 50)}<span>Jij en <b>${esc(t.huisdier.naam)}</b> vliegen samen naar ${esc(m.naam)}!</span></div>` : ''}
        </div>
      </div>
      <div class="knoppen">
        <a class="knop groen groot" href="#/oefenen-missie/${n}">${m.gedaan >= m.totaal ? '🔁 Herhalen' : '🚀 Oefenen (10 vragen)'}</a>
        ${huidig && m.gedaan >= m.totaal ? (doel ? `<a class="knop geel groot" href="#/missie-toets/${n}">🏁 Doe de missietoets!</a>` : '<a class="knop geel groot" href="#/doel">🎯 Kies eerst je doel</a>') : ''}
      </div>
      ${huidig && m.gedaan < m.totaal ? `<p class="zacht">Maak alle ${m.totaal} vragen goed. Dan mag je de missietoets doen. Alle 10 goed? Dan krijg je ${doel ? `<b>${esc(doel.naam)}</b>` : 'je beloning'} voor je planeet!</p>` : ''}
    </div>
  </div>`;
  koppelKop();
}

async function schermHuisdier() {
  const st = await api('GET', '/api/status');
  const t = st.blobtopia?.thuis;
  if (!t || !t.voorwerpen.includes('huisdier')) return ga('/');
  const al = !!t.huisdier; // al gekozen: dan kun je alleen nog de kleuren en het patroon aanpassen
  const keuze = { soort: BT.HUISDIEREN[0].soort, kleur: BT.DIERKLEUREN[0], kleur2: BT.DIERKLEUREN[11], patroon: 'stippen', naam: '', ...(t.huisdier || {}) };
  const kleurRij = (sleutel, titel) => `<p class="zacht" style="font-weight:600;margin:14px 0 8px">${titel}</p>
    <div class="kleurtjes">${BT.DIERKLEUREN.map(k => `<button style="background:${k}" class="${keuze[sleutel] === k ? 'aan' : ''}" data-${sleutel}="${k}" aria-label="${titel}"></button>`).join('')}</div>`;
  const teken = () => {
    app.innerHTML = kopLeerling(st) + `<div class="wrap">
      ${al ? `<a href="#/" class="knop klein grijs">← Terug naar ${BT.NAAM}</a>` : ''}
      <div class="paneel" style="margin-top:16px">
      <h1>${al ? `🐾 ${esc(keuze.naam)} aanpassen` : '🐾 Kies je huisdier'}</h1>
      <p class="zacht">${al ? 'Geef je huisdier nieuwe kleuren of een ander patroon.' : `Je huisdier woont op ${BT.NAAM} en vliegt met je mee op alle Sterrenmissies. Het soort dier en de naam kies je één keer. De kleuren kun je later nog aanpassen.`}</p>
      <div class="blob-maker">
        <div style="text-align:center"><div class="zweef huisdier-groot">${petSVG(keuze, 220)}</div><h2>${esc(keuze.naam || '???')}</h2></div>
        <div>
          ${al ? '' : `<p class="zacht" style="font-weight:600;margin:0 0 8px">Welk dier?</p>
          <div class="dier-keuzes">${BT.HUISDIEREN.map(h => `<button class="${keuze.soort === h.soort ? 'aan' : ''}" data-s="${h.soort}">${petSVG({ ...keuze, soort: h.soort }, 60)}<small>${h.naam}</small></button>`).join('')}</div>`}
          ${kleurRij('kleur', 'Hoofdkleur')}
          ${kleurRij('kleur2', 'Tweede kleur')}
          <p class="zacht" style="font-weight:600;margin:14px 0 8px">Patroon</p>
          <div class="keuzes">${BT.DIERPATRONEN.map(p => `<button class="${keuze.patroon === p.id ? 'aan' : ''}" data-patroon="${p.id}">${p.naam}</button>`).join('')}</div>
          ${al ? '' : `<label class="veld"><span>Naam van je huisdier</span><input id="naam" maxlength="16" value="${esc(keuze.naam)}" placeholder="Bijvoorbeeld: Pluis"></label>`}
          <div class="knoppen"><button class="knop groen groot" id="kies">${al ? '✓ Opslaan' : '🐾 Dit is mijn huisdier!'}</button></div>
        </div>
      </div></div></div>`;
    koppelKop();
    app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { keuze.soort = b.dataset.s; teken(); });
    for (const k of ['kleur', 'kleur2', 'patroon']) app.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => { keuze[k] = b.dataset[k]; teken(); });
    const naam = app.querySelector('#naam');
    if (naam) naam.oninput = () => { keuze.naam = naam.value; app.querySelector('.blob-maker h2').textContent = naam.value || '???'; };
    app.querySelector('#kies').onclick = async () => {
      if (!al) {
        if (!keuze.naam.trim()) { naam.focus(); return modal('<p>Geef je huisdier eerst een naam!</p>'); }
        if (!await vraagModal(`<h2>${esc(keuze.naam)} kiezen?</h2><p>Het soort dier en de naam kun je daarna niet meer veranderen. De kleuren wel.</p>`, 'Ja!', 'Nog even kijken')) return;
      }
      try { await api('POST', '/api/thuis/huisdier', keuze); } catch (e) { return modal(`<p>${esc(e.message)}</p>`); }
      if (!al) confetti();
      ga('/');
    };
  };
  teken();
}

async function schermHuis() {
  const st = await api('GET', '/api/status');
  const t = st.blobtopia?.thuis;
  if (!t || !t.voorwerpen.includes('huis')) return ga('/');
  const h = { ...BT.STANDAARD_HUIS, ...(t.huis || {}) };
  const rij = (titel, sleutel, opties) => `<p class="zacht" style="font-weight:600;margin:14px 0 8px">${titel}</p>
    <div class="${typeof opties[0] === 'string' ? 'kleurtjes' : 'keuzes'}">${opties.map(o => typeof o === 'string'
      ? `<button style="background:${o}" class="${h[sleutel] === o ? 'aan' : ''}" data-${sleutel}="${o}" aria-label="${titel}"></button>`
      : `<button class="${h[sleutel] === o.id ? 'aan' : ''}" data-${sleutel}="${o.id}">${o.naam}</button>`).join('')}</div>`;
  const teken = () => {
    app.innerHTML = kopLeerling(st) + `<div class="wrap"><div class="paneel" style="margin-top:16px">
      <h1>🏠 Bouw je eigen huis</h1>
      <p class="zacht">Kies de muren, het dak, de deur en de ramen. Je kunt je huis later altijd weer aanpassen.</p>
      <div class="blob-maker">
        <div style="text-align:center" class="huis-voorbeeld">${huisSVG(h, 240)}</div>
        <div>
          ${rij('Muren', 'muur', BT.HUIS.muur)}
          ${rij('Dak', 'dak', BT.HUIS.dak)}
          ${rij('Kleur van het dak', 'dakkleur', BT.HUIS.dakkleur)}
          ${rij('Deur', 'deur', BT.HUIS.deur)}
          ${rij('Ramen', 'ramen', BT.HUIS.ramen)}
          <label class="rij" style="margin-top:14px"><input type="checkbox" id="schoorsteen" ${h.schoorsteen ? 'checked' : ''}> Schoorsteen</label>
          <div class="knoppen"><button class="knop groen groot" id="bewaar">🏠 Klaar!</button></div>
        </div>
      </div></div></div>`;
    koppelKop();
    for (const k of ['muur', 'dak', 'dakkleur', 'deur', 'ramen']) app.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => { h[k] = b.dataset[k]; teken(); });
    app.querySelector('#schoorsteen').onchange = e => { h.schoorsteen = e.target.checked; teken(); };
    app.querySelector('#bewaar').onclick = async () => { await api('POST', '/api/thuis/huis', h); confetti(); ga('/'); };
  };
  teken();
}

async function schermPlaneet(i) {
  const st = await api('GET', '/api/status');
  const p = st.planeten[i];
  if (!p || p.status === 'slot') return ga('/');
  app.innerHTML = kopLeerling(st) + `<div class="wrap">
    <a href="#/" class="knop klein grijs">← Terug naar de kaart</a>
    <div class="paneel" style="margin-top:16px">
      <div class="planeet-kop">
        <div class="zweef">${planeetSVG(p, 170)}</div>
        <div>
          <span class="label">Planeet ${i + 1}</span>
          <h1 style="font-size:2.2rem">${p.naam}: ${esc(p.titel)}</h1>
          <p style="font-size:1.15rem;margin:0 0 10px"><b>🎯 Leerdoel:</b> ${esc(p.doel)}</p>
          <div class="balk"><div style="width:${p.gedaan / p.totaal * 100}%"></div></div>
          <p class="zacht" style="margin:6px 0 0">${p.gedaan} van ${p.totaal} vragen goed${p.status === 'klaar' ? ' · Deze planeet heb je gehaald! ✓' : ''}</p>
        </div>
      </div>
      <h2 style="margin-top:22px">Zo werkt het</h2>
      <ul class="uitleg-lijst">${p.uitleg.map(u => `<li>${u}</li>`).join('')}</ul>
      <p class="zacht" style="margin-bottom:6px">Voorbeelden:</p>
      <div class="voorbeelden">${p.voorbeelden.map(v => `<span>${esc(v)}</span>`).join('')}</div>
      <div class="knoppen">
        ${p.status === 'huidig' && st.eerste_stap === 'dagstart' ? '<a class="knop geel groot" href="#/dagstart">🌅 Eerst: dagstart-herhaling</a>'
          : p.status === 'huidig' && st.eerste_stap === 'uitleg' ? `<a class="knop geel groot" href="#/uitleg/${i}">🎬 Eerst: bekijk de uitlegfilm</a>`
          : `<a class="knop groen groot" href="#/oefenen/${i}">${p.gedaan >= p.totaal ? '🔁 Herhalen' : '🚀 Oefenen (10 vragen)'}</a>
             ${p.toets_open ? `<a class="knop geel groot" href="#/toets/${i}">🏁 Doe de toets!</a>` : ''}
             <a class="knop blauw" href="#/uitleg/${i}">🎬 Uitlegfilm</a>`}
      </div>
      ${p.status === 'huidig' && !p.toets_open ? `<p class="zacht">Maak alle ${p.totaal} vragen goed. Dan mag je de toets doen. Haal je 10 van de 10? Dan vlieg je door naar de volgende planeet!</p>` : ''}
      ${p.toets_open ? '<p class="zacht">Je hebt alle vragen goed gedaan! In de toets krijg je 10 vragen. Heb je ze <b>allemaal</b> goed? Dan vlieg je naar de volgende planeet.</p>' : ''}
    </div>
  </div>`;
  koppelKop();
}

function zinHTML(v, invoer) {
  const [voor, na] = v.zin.split('___');
  const gat = invoer
    ? `<input id="antw" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Vul het werkwoord in">`
    : '<span class="gat">?</span>';
  return `${esc(voor)}${gat}${esc(na)} <span class="ww">(${esc(wwHint(v))})</span>`;
}
// Bij missievragen staat de tijd erbij, zoals op de werkbladen: (krijgen, vt). Begint de zin met het gat, dan met hoofdletter.
const wwHint = v => (v.tijd ? `${v.hoofdletter ? cap(v.ww) : v.ww}, ${v.tijd}` : v.ww);

// ster = oefenen voor een herhalingsster; dagstart = de dagelijkse herhaling (telt als toets, met uitleg na elke vraag)
// missie = een Sterrenmissie op Blobtopia
async function schermOefenen(i, ster = false, dagstart = false, missie = false) {
  const st = await api('GET', '/api/status');
  if (dagstart) i = st.leerling.planeet;
  let ronde;
  try {
    ronde = dagstart ? await api('POST', '/api/dagstart/start', {})
      : await api('GET', missie ? '/api/oefenen?missie=' + i : ster ? '/api/oefenen?ster=' + i : '/api/oefenen?planeet=' + i);
  } catch (e) { await modal(`<p>${esc(e.message)}</p>`); return ga(missie ? '/' : st.eerste_stap === 'uitleg' ? '/uitleg/' + st.leerling.planeet : '/'); }
  const terug = dagstart ? '#/' : missie ? '#/missie/' + i : ster ? '#/ster/' + i : '#/planeet/' + i;
  const p = missie ? st.blobtopia.missies[i] : st.planeten[i];
  const huisdier = missie && st.blobtopia.thuis.huisdier;
  let nr = 0, goedAantal = 0, verdiendTotaal = 0, gedaan = p.gedaan, munten = st.leerling.munten, reeks = st.leerling.reeks, dagstartUitslag = null;
  const uitslagen = [];

  const teken = () => {
    const v = ronde.vragen[nr];
    const procent = Math.min(100, gedaan / p.totaal * 100);
    app.innerHTML = `
      <div class="oefen-kop wrap">
        <a href="${terug}" class="knop klein grijs" aria-label="Stoppen">✕</a>
        ${dagstart ? `<div style="text-align:center"><b>🌅 Dagstart-herhaling</b><small class="zacht" style="display:block">Wat weet je nog van de planeten die je al gehaald hebt?</small></div>`
          : ster ? `<div style="text-align:center"><b>⭐ Herhalingsster: oefenen</b><small class="zacht" style="display:block">Vragen van alle planeten door elkaar</small></div>` : `<div class="voortgang">
          <div class="balk"><div style="width:${procent}%"></div></div>
          <span class="raketje" style="left:${procent}%">${raketSVG(34)}</span>
          <small>${missie ? '🚀 ' : ''}${p.naam}: ${gedaan} / ${p.totaal} goed${huisdier ? ` · 🐾 ${esc(huisdier.naam)} vliegt mee` : ''}</small>
        </div>`}
        <span class="munten">${munt()} <span id="mt">${munten}</span></span>
      </div>
      <div class="wrap">
        <div class="paneel vraag-kaart">
          <div class="soort">Vraag ${nr + 1} van ${ronde.vragen.length} · ${v.type === 'mk' ? 'Kies het goede antwoord' : 'Typ het werkwoord in de zin'}
            ${reeks >= 3 && !dagstart ? `<span class="reeks"> · 🔥 ${reeks} op rij</span>` : ''}</div>
          <div class="puntjes">${ronde.vragen.map((_, k) => `<i class="${k < nr ? (uitslagen[k] ? 'goed' : 'fout') : k === nr ? 'nu' : ''}"></i>`).join('')}</div>
          <p class="zin">${zinHTML(v, v.type === 'open')}</p>
          ${v.type === 'mk'
            ? `<div class="opties">${v.opties.map(o => `<button class="optie" data-o="${esc(o)}">${esc(v.hoofdletter ? cap(o) : o)}</button>`).join('')}</div>`
            : `<button class="knop groen groot" id="check">Controleer ✓</button>`}
          <div id="fb"></div>
        </div>
      </div>`;
    const start = performance.now();
    let bezig = false;
    const verstuur = async antwoord => {
      if (bezig) return;
      if (!antwoord.trim()) { app.querySelector('#antw')?.focus(); return; }
      bezig = true;
      const sec = (performance.now() - start) / 1000;
      let r;
      try {
        r = dagstart ? await api('POST', '/api/toets/antwoord', { toets_id: ronde.toets_id, id: v.id, antwoord, sec })
          : await api('POST', '/api/antwoord', { id: v.id, antwoord, sec });
      }
      catch (e) { bezig = false; return modal(`<p>${esc(e.message)}</p>`); }
      uitslagen[nr] = r.goed;
      if (r.goed) goedAantal++;
      verdiendTotaal += r.verdiend + r.bonus;
      munten = r.munten; reeks = r.reeks;
      app.querySelector('#mt').textContent = munten;
      if (dagstart && r.klaar) dagstartUitslag = r;
      if (!ster && !dagstart) {
        gedaan = r.gedaan;
        app.querySelector('.balk > div').style.width = Math.min(100, gedaan / p.totaal * 100) + '%';
        app.querySelector('.raketje').style.left = Math.min(100, gedaan / p.totaal * 100) + '%';
        app.querySelector('.voortgang small').textContent = `${missie ? '🚀 ' : ''}${p.naam}: ${gedaan} / ${p.totaal} goed${huisdier ? ` · 🐾 ${huisdier.naam} vliegt mee` : ''}`;
      }
      const inp = app.querySelector('#antw');
      if (inp) { inp.disabled = true; inp.classList.add(r.goed ? 'goed' : 'fout'); }
      app.querySelectorAll('.optie').forEach(b => {
        b.disabled = true;
        if (b.dataset.o === r.antwoord) b.classList.add('goed');
        else if (b.dataset.o === antwoord) b.classList.add('fout');
      });
      app.querySelector('#check')?.remove();
      const juist = v.hoofdletter ? cap(r.antwoord) : r.antwoord;
      const prijs = ['Super!', 'Goed zo!', 'Top!', 'Knap gedaan!', 'Raak!', 'Yes!', 'Geweldig!'];
      app.querySelector('#fb').innerHTML = `<div class="feedback ${r.goed ? 'goed' : 'fout'}">
        ${r.goed
          ? `<h3>✅ ${prijs[Math.floor(Math.random() * prijs.length)]} <span class="verdiend">+${r.verdiend + r.bonus} ${munt(20)}</span>${r.bonus ? ` <small>(🔥 bonus voor ${r.reeks} op rij!)</small>` : ''}</h3>`
          : `<h3>💫 Bijna!</h3><div>Het goede antwoord is: <span class="juist">${esc(juist)}</span></div>`}
        <div class="uitleg">${r.uitleg}</div>
        <span class="regel">Regel: ${esc(r.regel)}</span>
        <div style="margin-top:14px;text-align:right"><button class="knop" id="volgende">${nr + 1 < ronde.vragen.length ? 'Volgende →' : 'Klaar! →'}</button></div>
      </div>`;
      const volg = app.querySelector('#volgende');
      volg.focus();
      volg.onclick = async () => {
        await toonNieuwDier(r.nieuwDier);
        nr++;
        if (nr < ronde.vragen.length) teken(); else klaar();
      };
    };
    const inp = app.querySelector('#antw');
    if (inp) {
      inp.focus();
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') verstuur(inp.value); });
      app.querySelector('#check').onclick = () => verstuur(inp.value);
    }
    app.querySelectorAll('.optie').forEach(b => b.onclick = () => verstuur(b.dataset.o));
  };

  const klaar = () => {
    if (dagstart) {
      confetti();
      app.innerHTML = `<div class="wrap"><div class="paneel resultaat">
        <div class="zweef">${blobSVG(st.leerling.blob, 140)}</div>
        <h1>Dagstart klaar! 🌅</h1>
        <p class="groot-getal">${goedAantal} / ${ronde.vragen.length}</p>
        <p>Je verdiende <span class="prijs">${verdiendTotaal + (dagstartUitslag?.dagstart_bonus || 0)} ${munt()}</span></p>
        <p style="font-size:1.15rem">Nu kijk je de <b>uitlegfilm</b> van ${esc(p.naam)}. Daarna mag je verder oefenen!</p>
        <div class="knoppen" style="justify-content:center"><a class="knop geel groot" href="#/uitleg/${i}">🎬 Naar de uitlegfilm</a></div>
      </div></div>`;
      return;
    }
    const toetsOpen = !ster && gedaan >= p.totaal && p.status === 'huidig';
    const sterOpen = ster && st.sterren[i].status === 'huidig';
    if (goedAantal >= 8) confetti();
    app.innerHTML = `<div class="wrap"><div class="paneel resultaat">
      <div class="zweef">${blobSVG(st.leerling.blob, 140)}</div>
      <h1>${goedAantal === ronde.vragen.length ? 'Alles goed! 🌟' : goedAantal >= 7 ? 'Goed gedaan! 🚀' : 'Lekker geoefend! 💪'}</h1>
      <p class="groot-getal">${goedAantal} / ${ronde.vragen.length}</p>
      <p>Je verdiende <span class="prijs">${verdiendTotaal} ${munt()}</span></p>
      ${ster ? '' : `<div class="balk" style="margin:16px 0 6px"><div style="width:${Math.min(100, gedaan / p.totaal * 100)}%"></div></div>
      <p class="zacht">${p.naam}: ${gedaan} van ${p.totaal} vragen goed</p>`}
      ${toetsOpen ? '<p style="font-size:1.2rem">🏁 <b>Je hebt alle vragen goed gedaan! Je mag nu de toets doen.</b></p>' : ''}
      <div class="knoppen" style="justify-content:center">
        <a class="knop grijs" href="#/">${missie ? 'Naar Blobtopia' : '🗺️ Naar de kaart'}</a>
        ${toetsOpen ? `<a class="knop geel groot" href="#/${missie ? 'missie-toets' : 'toets'}/${i}">🏁 Naar de ${missie ? 'missietoets' : 'toets'}</a>` : ''}
        ${sterOpen ? `<a class="knop geel groot" href="#/ster-toets/${i}">⭐ Haal de herhalingsster</a>` : ''}
        <button class="knop groen groot" id="nog">🔁 Nog een ronde</button>
      </div>
    </div></div>`;
    app.querySelector('#nog').onclick = () => route();
  };

  teken();
}

async function schermToets(i, ster = false, missie = false) {
  const st = await api('GET', '/api/status');
  const p = missie ? st.blobtopia.missies[i] : st.planeten[i];
  const terug = missie ? '#/missie/' + i : ster ? '#/ster/' + i : '#/planeet/' + i;
  let toets;
  try {
    toets = missie ? await api('POST', '/api/missie/toets/start', { missie: i })
      : await api('POST', ster ? '/api/ster/start' : '/api/toets/start', ster ? { ster: i } : { planeet: i });
  }
  catch (e) { await modal(`<p>${esc(e.message)}</p>`); return ga(terug.slice(1)); }
  let nr = 0;

  const teken = () => {
    const v = toets.vragen[nr];
    app.innerHTML = `
      <div class="oefen-kop wrap">
        <a href="${terug}" class="knop klein grijs" aria-label="Stoppen">✕</a>
        <div style="text-align:center"><b>${ster ? '⭐ Herhalingsster' : missie ? '🏁 Missietoets ' + p.naam : '🏁 Toets ' + p.naam}</b><div class="puntjes">${toets.vragen.map((_, k) => `<i class="${k < nr ? 'klaar' : k === nr ? 'nu' : ''}"></i>`).join('')}</div></div>
        <span></span>
      </div>
      <div class="wrap"><div class="paneel vraag-kaart">
        <div class="soort">Toetsvraag ${nr + 1} van ${toets.vragen.length} · Denk goed na, je hoort het antwoord aan het eind!</div>
        <p class="zin">${zinHTML(v, v.type === 'open')}</p>
        ${v.type === 'mk'
          ? `<div class="opties">${v.opties.map(o => `<button class="optie" data-o="${esc(o)}">${esc(v.hoofdletter ? cap(o) : o)}</button>`).join('')}</div>`
          : '<button class="knop groen groot" id="check">Volgende →</button>'}
      </div></div>`;
    const start = performance.now();
    let bezig = false;
    const verstuur = async antwoord => {
      if (bezig || !antwoord.trim()) return app.querySelector('#antw')?.focus();
      bezig = true;
      app.querySelectorAll('.optie').forEach(b => { b.disabled = true; if (b.dataset.o === antwoord) b.classList.add('gekozen'); });
      let r;
      try { r = await api('POST', '/api/toets/antwoord', { toets_id: toets.toets_id, id: v.id, antwoord, sec: (performance.now() - start) / 1000 }); }
      catch (e) { bezig = false; return modal(`<p>${esc(e.message)}</p>`); }
      await toonNieuwDier(r.nieuwDier);
      if (!r.klaar) { nr++; return teken(); }
      uitslag(r);
    };
    const inp = app.querySelector('#antw');
    if (inp) {
      inp.focus();
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') verstuur(inp.value); });
      app.querySelector('#check').onclick = () => verstuur(inp.value);
    }
    app.querySelectorAll('.optie').forEach(b => b.onclick = () => verstuur(b.dataset.o));
  };

  const uitslag = r => {
    const volgende = st.planeten[i + 1];
    if (r.gehaald) confetti();
    const blob = { ...st.leerling.blob, accessoires: [...new Set([...(st.leerling.blob?.accessoires || []), ...(r.accessoire ? [r.accessoire.id] : [])])] };
    let kop;
    if (r.missie && r.gehaald) {
      const v = r.voorwerp;
      kop = `<div class="zweef bt-beloning">${v ? doelBel(v.id, 150, st.blobtopia.thuis) : '🏆'}</div>
        <h1>Missie voltooid! 🎉</h1><p class="groot-getal">${r.score} / ${r.totaal}</p>
        <p style="font-size:1.2rem">Je verdiende <span class="prijs">${r.verdiend} ${munt()}</span>${v ? ` en <b style="color:var(--geel)">${esc(v.naam)}</b> voor je planeet!` : ''}</p>
        <p>${v?.id === 'huisdier' ? 'Kies nu je huisdier en geef het een naam!' : v?.id === 'huis' ? 'Bouw nu je eigen huis!' : `Ga naar ${BT.NAAM} om het te bekijken en kies waarvoor je nu gaat sparen.`}</p>`;
    } else if (r.missie) {
      kop = `<div>${planeetSVG({ naam: '', kleur: p.kleur, kleur2: p.kleur2 }, 120)}</div><h1>Nog niet helemaal… 💫</h1><p class="groot-getal">${r.score} / ${r.totaal}</p>
        <p>Je moet alle ${r.totaal} vragen goed hebben. Kijk hieronder wat er misging en probeer het nog eens!</p>`;
    } else if (r.gehaald && ster) {
      kop = `<div class="zweef">${herhalingsSterSVG(150, 'klaar')}</div>
        <h1>Herhalingsster gehaald! ⭐</h1><p class="groot-getal">${r.score} / ${r.totaal}</p>
        <p style="font-size:1.2rem">Je verdiende <span class="prijs">${r.verdiend} ${munt()}</span></p>
        <p>Je weet alles nog! Je raket vliegt door naar <b>${volgende.naam}</b>! 🚀</p>`;
    } else if (r.gehaald) {
      kop = `<div class="zweef">${blobSVG(blob, 150)}</div>
        <h1>Toets gehaald! 🎉</h1><p class="groot-getal">${r.score} / ${r.totaal}</p>
        <p style="font-size:1.2rem">Je verdiende <span class="prijs">${r.verdiend} ${munt()}</span>
        ${r.accessoire ? `en je blob krijgt iets nieuws: <b style="color:var(--geel)">${esc(r.accessoire.naam)}</b>!` : ''}</p>
        <p>${r.herhalingsster ? `Op weg naar <b>${volgende.naam}</b> wacht eerst nog de <b>herhalingsster</b> ⭐. Haal je die, dan vlieg je door!` : volgende ? `Je raket vliegt door naar <b>${volgende.naam}</b>! 🚀` : `Je hebt het hele zonnestelsel veroverd! 🏆 Je raket vliegt nu naar een nieuwe planeet, waar jij gaat wonen: <b>${BT.NAAM}</b>!`}</p>`;
    } else {
      kop = `<div>${ster ? herhalingsSterSVG(120, 'huidig') : planeetSVG(p, 120)}</div><h1>Nog niet helemaal… 💫</h1><p class="groot-getal">${r.score} / ${r.totaal}</p>
        <p>Je moet ${r.nodig === r.totaal ? `alle ${r.totaal} vragen` : `minstens ${r.nodig} van de ${r.totaal} vragen`} goed hebben. Kijk hieronder wat er misging en probeer het nog eens!</p>`;
    }
    app.innerHTML = `<div class="wrap"><div class="paneel resultaat">
      ${kop}
      <div class="nakijk">${r.nakijken.map(n => `<div class="${n.goed ? '' : 'fout'}">
        ${n.goed ? '✅' : '❌'} ${esc(n.zin.replace('___', n.goed ? (n.hoofdletter ? cap(n.juist) : n.juist) : '…'))} <span class="ww">(${esc(wwHint(n))})</span>
        ${n.goed ? '' : `<br>Jij schreef: <s>${esc(n.antwoord) || '(niets)'}</s> · Goed is: <b style="color:var(--geel)">${esc(n.juist)}</b><div class="uitleg zacht" style="margin-top:4px">${n.uitleg}</div>`}
      </div>`).join('')}</div>
      <div class="knoppen" style="justify-content:center">
        ${r.missie ? (r.gehaald
          ? `<button class="knop geel groot" data-terug="${r.voorwerp?.id === 'huisdier' ? '/huisdier' : r.voorwerp?.id === 'huis' ? '/huis' : '/'}">🚀 Vlieg terug naar ${BT.NAAM}</button>`
          : `<a class="knop grijs" href="#/">Naar ${BT.NAAM}</a><a class="knop" href="#/oefenen-missie/${i}">💪 Eerst nog oefenen</a><button class="knop geel" id="opnieuw">🏁 Toets opnieuw</button>`)
        : r.gehaald && !ster && !volgende ? `<button class="knop geel groot" id="naarBlobtopia">🚀 Vlieg naar ${BT.NAAM}</button>` : `<a class="knop grijs" href="#/">🗺️ Naar de kaart</a>
        ${r.gehaald
          ? (r.herhalingsster ? `<a class="knop geel" href="#/ster/${i}">⭐ Naar de herhalingsster</a>` : '') + (r.accessoire ? '<a class="knop" href="#/blob">👕 Blob aankleden</a>' : '')
          : `<a class="knop" href="#/${ster ? 'oefenen-ster' : 'oefenen'}/${i}">💪 Eerst nog oefenen</a><button class="knop geel" id="opnieuw">${ster ? '⭐ Opnieuw proberen' : '🏁 Toets opnieuw'}</button>`}`}
      </div>
    </div></div>`;
    const o = app.querySelector('#opnieuw');
    if (o) o.onclick = () => route();
    // na Pluto: met de raket naar Blobtopia
    const naarBT = app.querySelector('#naarBlobtopia');
    if (naarBT) naarBT.onclick = async () => {
      await raketVlucht({ van: planeetSVG(p, 260), naar: kleineBlobtopia(null), blob: blob, tekst: `Op weg naar een nieuwe planeet: <b>${BT.NAAM}</b>…` });
      ga('/');
    };
    // na een gehaalde missie: terugvliegen naar huis
    const terugBT = app.querySelector('[data-terug]');
    if (terugBT) terugBT.onclick = async () => {
      await raketVlucht({ van: missieBol(p, 260), naar: kleineBlobtopia(st.blobtopia.thuis), blob: st.leerling.blob, huisdier: st.blobtopia.thuis.huisdier,
        tekst: `Terug naar huis met ${r.voorwerp ? `<b>${esc(r.voorwerp.naam)}</b>` : 'je beloning'}!` });
      ga(terugBT.dataset.terug);
    };
  };

  teken();
}

async function schermBlob() {
  const st = await api('GET', '/api/status');
  const nieuw = !st.leerling.blob;
  const b = { kleur: '#22c55e', ogen: 2, accessoires: [], naam: '', ...(st.leerling.blob || {}) };
  const kleuren = ['#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#f97316', '#facc15', '#06b6d4', '#ef4444'];
  const teken = () => {
    app.innerHTML = (nieuw ? `<header class="kop wrap"><span class="logo">${logo()}</span></header>` : kopLeerling(st)) + `<div class="wrap">
      ${nieuw ? '' : '<a href="#/" class="knop klein grijs">← Terug naar de kaart</a>'}
      <div class="paneel" style="margin-top:16px">
        <h1>${nieuw ? `Welkom, ${esc(st.leerling.naam.split(' ')[0])}! Maak je eigen blob 👾` : 'Mijn blob'}</h1>
        <p class="zacht">${nieuw ? 'Je blob reist met je mee door het zonnestelsel. Bij elke planeet die je haalt, krijgt je blob iets nieuws!' : 'Bij elke planeet die je haalt, krijgt je blob iets nieuws.'}</p>
        <div class="blob-maker">
          <div style="text-align:center"><div class="zweef">${blobSVG(b, 240)}</div><h2>${esc(b.naam || 'Blobbie')}</h2></div>
          <div>
            <label class="veld"><span>Naam van je blob</span><input id="naam" maxlength="20" value="${esc(b.naam)}" placeholder="Blobbie"></label>
            <p style="margin:14px 0 8px;font-weight:600" class="zacht">Kleur</p>
            <div class="kleurtjes">${kleuren.map(k => `<button style="background:${k}" class="${b.kleur === k ? 'aan' : ''}" data-k="${k}" aria-label="Kleur"></button>`).join('')}</div>
            <p style="margin:14px 0 8px;font-weight:600" class="zacht">Ogen</p>
            <div class="keuzes">${[1, 2, 3].map(o => `<button class="${b.ogen === o ? 'aan' : ''}" data-ogen="${o}">${'👁️'.repeat(o)}</button>`).join('')}</div>
            <p style="margin:14px 0 8px;font-weight:600" class="zacht">Spullen: kies zoveel je wilt! (haal planeten om meer te krijgen)</p>
            <div class="keuzes">${st.accessoires.filter(a => a.id !== 'geen').map(a => `<button class="${b.accessoires.includes(a.id) ? 'aan' : ''}" data-acc="${a.id}" ${a.open ? '' : 'disabled'} aria-pressed="${b.accessoires.includes(a.id)}" title="${a.open ? '' : 'Haal planeet ' + (a.planeet + 1) + ' om dit te krijgen'}">${a.open ? (b.accessoires.includes(a.id) ? '✓ ' : '') : '🔒 '}${esc(a.naam)}</button>`).join('')}
              ${st.accessoires.some(a => a.open && a.id !== 'geen') ? `<button data-uit="1">Alles uit</button>` : ''}</div>
            <div class="knoppen"><button class="knop groen groot" id="opslaan">${nieuw ? '🚀 Klaar, op naar de Aarde!' : 'Opslaan'}</button></div>
          </div>
        </div>
      </div></div>`;
    if (!nieuw) koppelKop();
    const naamIn = app.querySelector('#naam');
    naamIn.oninput = () => { b.naam = naamIn.value; app.querySelector('.blob-maker h2').textContent = b.naam || 'Blobbie'; };
    app.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { b.kleur = x.dataset.k; teken(); });
    app.querySelectorAll('[data-ogen]').forEach(x => x.onclick = () => { b.ogen = Number(x.dataset.ogen); teken(); });
    app.querySelectorAll('[data-acc]').forEach(x => x.onclick = () => {
      const id = x.dataset.acc;
      b.accessoires = b.accessoires.includes(id) ? b.accessoires.filter(a => a !== id) : [...b.accessoires, id];
      teken();
    });
    const uit = app.querySelector('[data-uit]');
    if (uit) uit.onclick = () => { b.accessoires = []; teken(); };
    app.querySelector('#opslaan').onclick = async () => { await api('POST', '/api/blob', b); ga('/'); };
  };
  teken();
}

async function schermWinkel() {
  const st = await api('GET', '/api/status');
  const w = await api('GET', '/api/winkel');
  st.leerling.munten = w.munten;
  const totaal = w.kaarten.reduce((s, k) => s + k.sterren.length, 0);
  const heb = w.kaarten.reduce((s, k) => s + k.gekocht.length, 0);
  app.innerHTML = kopLeerling(st) + `<div class="wrap">
    <a href="#/" class="knop klein grijs">← Terug naar de kaart</a>
    <div class="rij tussen" style="margin:16px 0">
      <div><h1>⭐ De Sterrenwinkel</h1>
      <p class="zacht" style="margin:0">Spaar munten en koop sterren voor je sterrenkaart. Is een sterrenbeeld vol? Dan gaat het stralen en mag je aan de volgende kaart beginnen!</p></div>
      <div class="paneel" style="padding:12px 18px"><b>${heb}</b> van ${totaal} sterren verzameld</div>
    </div>
    <div class="kaarten">${w.kaarten.map(k => `
      <div class="paneel spaarkaart ${k.open ? '' : 'dicht'}">
        ${k.vol ? '<span class="label groen vol-label">Compleet! ✨</span>' : ''}
        <h2>${k.open ? '' : '🔒 '}${esc(k.naam)}</h2>
        ${sterrenbeeldSVG(k, 260)}
        <p style="margin:8px 0 0">${k.gekocht.length} / ${k.sterren.length} sterren
        ${!k.vol ? ` · <span class="prijs">${k.prijs} ${munt(18)}</span> per ster` : ''}</p>
        ${!k.open ? '<p class="zacht" style="margin:4px 0 0"><small>Maak eerst de kaart hiervoor vol.</small></p>' : !k.vol ? `<p class="zacht" style="margin:4px 0 8px"><small>Klik op een lege ster om hem te kopen, of:</small></p>
          <button class="knop klein ${w.munten >= (k.sterren.length - k.gekocht.length) * k.prijs ? 'geel' : 'grijs'}" data-alles="${k.id}">✨ Koop alle ${k.sterren.length - k.gekocht.length} sterren · ${(k.sterren.length - k.gekocht.length) * k.prijs} ${munt(16)}</button>` : ''}
      </div>`).join('')}</div>
  </div>`;
  koppelKop();
  app.querySelectorAll('[data-alles]').forEach(b => b.onclick = async () => {
    const kaart = w.kaarten.find(k => k.id === b.dataset.alles);
    const aantal = kaart.sterren.length - kaart.gekocht.length, kosten = aantal * kaart.prijs;
    if (w.munten < kosten) return modal(`<h2>Nog even sparen! 🪙</h2><p>Het hele sterrenbeeld kost nog <b>${kosten}</b> munten. Jij hebt er ${w.munten}. Je kunt ook één ster tegelijk kopen!</p>`);
    if (!await vraagModal(`<h2>Heel ${esc(kaart.naam)} kopen?</h2><p>Je koopt in één keer alle <b>${aantal}</b> sterren die nog leeg zijn, voor <span class="prijs">${kosten} ${munt()}</span>.</p>`, 'Ja, alles kopen!', 'Nee')) return;
    try {
      const r = await api('POST', '/api/winkel/koop-alles', { beeld: kaart.id });
      confetti();
      await modal(`<h2>${esc(r.naam)} is compleet! ✨</h2><p>Je kocht ${r.aantal} sterren in één keer. De volgende spaarkaart is nu open!</p>`);
      route();
    } catch (e) { modal(`<p>${esc(e.message)}</p>`); }
  });
  app.querySelectorAll('.ster.koop').forEach(s => {
    const kaart = w.kaarten.find(k => k.id === s.dataset.beeld);
    if (!kaart.open) return;
    const koop = async () => {
      if (w.munten < kaart.prijs) return modal(`<h2>Nog even sparen! 🪙</h2><p>Deze ster kost <b>${kaart.prijs}</b> munten. Jij hebt er ${w.munten}. Oefen nog wat om meer munten te verdienen!</p>`);
      if (!await vraagModal(`<h2>Ster kopen?</h2><p>Wil je deze ster in <b>${esc(kaart.naam)}</b> kopen voor <span class="prijs">${kaart.prijs} ${munt()}</span>?</p>`, 'Ja, kopen!', 'Nee')) return;
      try {
        const r = await api('POST', '/api/winkel/koop', { beeld: kaart.id, nr: Number(s.dataset.nr) });
        if (r.vol) { confetti(); await modal(`<h2>${esc(r.naam)} is compleet! ✨</h2><p>Wat een prachtig sterrenbeeld. De volgende spaarkaart is nu open!</p>`); }
        route();
      } catch (e) { modal(`<p>${esc(e.message)}</p>`); }
    };
    s.addEventListener('click', koop);
    s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); koop(); } });
  });
}

// ---------- live dierentuin (leerling, digibord en groepsoverzicht) ----------
// De pagina vraagt elke paar seconden de stand op en werkt alleen bij wat veranderd is,
// zodat de balk soepel doorloopt en blobs van kinderen die aan het oefenen zijn erbij komen.
let stopLive = () => {};
const DT_TEKST = {
  les: d => d.les_actief ? '🟢 <b>De oefenles is bezig!</b> Elke minuut die jullie nu oefenen, helpt de klas aan een nieuw dier.'
    : '⏸️ Er is nu geen oefenles. Oefenen kan altijd, maar de dierentuin groeit alleen tijdens de oefenles in de klas.',
  aantal: d => `${d.ontgrendeld} van ${d.totaal} dieren`,
  'aantal-kort': d => `${d.ontgrendeld} / ${d.totaal}`,
  nog: d => d.ontgrendeld >= d.totaal ? 'De dierentuin is vol! 🎉' : `Nog ${d.min_tot_volgende} ${d.min_tot_volgende === 1 ? 'minuut' : 'minuten'} samen oefenen tot het volgende dier`,
  'nog-kort': d => d.ontgrendeld >= d.totaal ? 'de dierentuin is vol!' : `nog ${d.min_tot_volgende} min tot het volgende dier`,
  samen: d => `${Math.round(d.sec / 60)} min`
};
const dierHTML = (x, nieuw) => `<div class="dier ${x.open ? 'open' : ''} ${nieuw ? 'nieuw' : ''}">${x.open ? `<div class="zweef" style="animation-delay:${(x.id % 5) * .4}s">${alienSVG(x, 110)}</div>` : alienSVG(x, 110)}
  <div class="naam">${x.open ? esc(x.naam) : '???'}</div></div>`;
const teamBlob = (k, extra = '') => `<div class="team-blob ${k.actief ? 'actief' : ''} ${extra}" data-id="${k.id}">${blobSVG(k.blob, 64)}<span>${esc(k.naam)}</span></div>`;

function dierentuinHTML(d, { bord = false, mijnMin = null } = {}) {
  const actief = d.klas.filter(k => k.actief);
  return `<div class="paneel ${bord ? 'bord-kop' : ''}">
      <h1>👾 De Aliendierentuin van ${esc(d.groep)}</h1>
      ${bord ? '' : `<p class="zacht">Iedereen in de klas helpt mee! Elke ${d.per_dier_min} minuten dat jullie samen oefenen tijdens de <b>oefenles in de klas</b>, komt er een nieuw aliendier bij.</p>`}
      <div class="les-status ${d.les_actief ? 'aan' : ''}" data-dt="les">${DT_TEKST.les(d)}</div>
      <div class="rij tussen"><b data-dt="aantal">${DT_TEKST.aantal(d)}</b><span class="zacht" data-dt="nog">${DT_TEKST.nog(d)}</span></div>
      <div class="balk grote-balk" style="margin-top:8px"><div data-dt="balk" style="width:${Math.round(d.naar_volgende * 100)}%"></div></div>
      ${mijnMin === null ? '' : `<p class="zacht" style="margin-bottom:0">Jij hebt al <b style="color:var(--geel)">${mijnMin} minuten</b> geoefend. Super!</p>`}
    </div>
    <div class="paneel" style="margin-top:18px">
      <h2>🚀 Nu aan het oefenen <span class="pill-donker" data-dt="n-actief">${actief.length}</span></h2>
      <div class="team-actief" data-dt="actief">${actief.map(k => teamBlob(k)).join('')}</div>
      <p class="zacht" data-dt="niemand" ${actief.length ? 'hidden' : ''}>Nog niemand. Zodra iemand een vraag beantwoordt, verschijnt zijn of haar blob hier!</p>
      <details class="team-alle" ${bord ? '' : 'open'}><summary>Het hele team (${d.klas.length})</summary>
        <div class="klasblobs" data-dt="team">${d.klas.map(k => teamBlob(k)).join('')}</div></details>
    </div>
    <div class="dieren" data-dt="dieren" style="margin-top:18px">${d.dieren.map(x => dierHTML(x)).join('')}</div>`;
}

function dierFeest(dier) {
  confetti();
  const el = document.createElement('div');
  el.className = 'dier-feest';
  el.innerHTML = `<div class="paneel"><h2>Nieuw aliendier! 🎉</h2><div class="zweef">${alienSVG({ ...dier, open: true }, 170)}</div><h3>${esc(dier.naam)}</h3></div>`;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('weg'), 5500);
  setTimeout(() => el.remove(), 6200);
}

// Werkt de elementen met data-dt bij met de nieuwe stand d (vorige = de stand van de vorige keer)
function dierentuinBijwerken(root, d, vorige) {
  const $ = k => root.querySelector(`[data-dt="${k}"]`);
  for (const k of Object.keys(DT_TEKST)) if ($(k)) $(k).innerHTML = DT_TEKST[k](d);
  $('les')?.classList.toggle('aan', d.les_actief);
  if ($('balk')) $('balk').style.width = Math.round(d.naar_volgende * 100) + '%';
  // blobs die nu aan het oefenen zijn: nieuwe komen erbij met een sprongetje, wie stopt verdwijnt
  const actief = d.klas.filter(k => k.actief);
  const vak = $('actief');
  if (vak) {
    const nu = new Set(actief.map(k => String(k.id)));
    vak.querySelectorAll('.team-blob').forEach(b => { if (!nu.has(b.dataset.id) && !b.classList.contains('gaat')) { b.classList.add('gaat'); setTimeout(() => b.remove(), 600); } });
    for (const k of actief) if (!vak.querySelector(`[data-id="${k.id}"]:not(.gaat)`)) vak.insertAdjacentHTML('beforeend', teamBlob(k, 'verschijn'));
    if ($('niemand')) $('niemand').hidden = actief.length > 0;
    if ($('n-actief')) $('n-actief').textContent = actief.length;
  }
  if ($('team')) $('team').innerHTML = d.klas.map(k => teamBlob(k)).join('');
  // een nieuw dier: opnieuw tekenen en feestje
  if (vorige && d.ontgrendeld > vorige.ontgrendeld) {
    if ($('dieren')) $('dieren').innerHTML = d.dieren.map((x, i) => dierHTML(x, i >= vorige.ontgrendeld && i < d.ontgrendeld)).join('');
    dierFeest(d.dieren[d.ontgrendeld - 1]);
  }
}

function startLive(root, url, eerste) {
  stopLive();
  let vorige = eerste, bezig = false;
  const t = setInterval(async () => {
    if (bezig || document.hidden) return;
    bezig = true;
    try {
      const d = await api('GET', url);
      if (!document.body.contains(root)) return stopLive();
      dierentuinBijwerken(root, d, vorige);
      vorige = d;
    } catch { /* volgende keer opnieuw */ } finally { bezig = false; }
  }, 4000);
  stopLive = () => { clearInterval(t); stopLive = () => {}; };
}

async function schermDierentuin() {
  const st = await api('GET', '/api/status');
  const d = await api('GET', '/api/dierentuin');
  app.innerHTML = kopLeerling(st) + `<div class="wrap">
    <a href="#/" class="knop klein grijs">← Terug naar de kaart</a>
    <div id="dt" style="margin-top:16px">${dierentuinHTML(d, { mijnMin: d.mijn_min })}</div>
  </div>`;
  koppelKop();
  startLive(app.querySelector('#dt'), '/api/dierentuin', d);
}

// Dierentuin op het digibord (voor de leerkracht), groot en live
async function lkBord(id) {
  document.body.classList.remove('lk');
  const d = await api('GET', `/api/lk/groepen/${id}/dierentuin`);
  app.innerHTML = `<div class="wrap bord">
    <div class="rij tussen bord-balk">
      <a href="#/groep/${id}" class="knop klein grijs">← Terug</a>
      <span class="logo">${logo()}</span>
      <button class="knop klein blauw" id="volScherm">⛶ Volledig scherm</button>
    </div>
    <div id="dt">${dierentuinHTML(d, { bord: true })}</div>
  </div>`;
  app.querySelector('#volScherm').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  startLive(app.querySelector('#dt'), `/api/lk/groepen/${id}/dierentuin`, d);
}

// ================= leerkracht =================
function kopLk(actief) {
  return `<header class="lk-kop"><div class="wrap">
    <a href="#/" class="logo">${logo()} <small style="font-size:.9rem;font-weight:500;color:#c7d2fe">voor leerkrachten</small></a>
    <nav>
      <a href="#/" class="${actief === 'groepen' ? 'aan' : ''}">👥 Groepen</a>
      <a href="#/leerdoelen" class="${actief === 'leerdoelen' ? 'aan' : ''}">🪐 Leerdoelen & vragen</a>
      <a href="#/stem" class="${actief === 'stem' ? 'aan' : ''}">🎙️ Stem inspreken</a>
      ${IK.leerkracht?.beheerder ? `<a href="#/collegas" class="${actief === 'collegas' ? 'aan' : ''}">🔐 Collega's</a>` : ''}
      <a href="#" id="uit">Uitloggen</a>
    </nav></div></header>`;
}
function koppelLk() { const u = app.querySelector('#uit'); if (u) u.onclick = e => { e.preventDefault(); loguit(); }; }
const PLANEETNAMEN = ['Aarde', 'Maan', 'Mars', 'Venus', 'Jupiter', 'Saturnus', 'Uranus', 'Neptunus', 'Pluto'];
const planeetLabel = (p, h = null, missie = 0) => h !== null && h !== undefined ? `<span class="pill geel">⭐ Herhaling na ${PLANEETNAMEN[h]}</span>`
  : p >= PLANEETNAMEN.length ? (missie >= BT.MISSIES.length ? `<span class="pill groen">${BT.NAAM} · alle missies 🏆</span>`
    : `<span class="pill groen">${BT.NAAM} · missie ${missie + 1}</span>`)
  : `<span class="pill">${p + 1}. ${PLANEETNAMEN[p]}</span>`;
// Hoe ver een leerling is, als getal om op te sorteren (herhalingsster telt als halverwege, Blobtopia-missies daarna)
const voortgangGetal = l => l.planeet >= PLANEETNAMEN.length ? 100 + l.missie + (l.gedaan || 0) / 1000
  : l.planeet - (l.herhaling !== null && l.herhaling !== undefined ? 0.5 : 0) + (l.gedaan || 0) / 1000;
const SORTEER = {
  naam: (a, b) => a.naam.localeCompare(b.naam, 'nl'),
  planeet: (a, b) => voortgangGetal(a) - voortgangGetal(b),
  goed: (a, b) => (a.percentage_goed ?? -1) - (b.percentage_goed ?? -1),
  tijd: (a, b) => a.oefen_min - b.oefen_min,
  actief: (a, b) => String(a.laatst_actief || '').localeCompare(String(b.laatst_actief || ''))
};
function sorteerLeerlingen(lijst) {
  let s = { op: 'naam', omhoog: true };
  try { s = JSON.parse(localStorage.getItem('sv-sorteer')) || s; } catch { /* geen opslag */ }
  const f = SORTEER[s.op] || SORTEER.naam;
  return { lijst: [...lijst].sort((a, b) => (s.omhoog ? 1 : -1) * (f(a, b) || SORTEER.naam(a, b))), s };
}
const sorteerKop = (s, op, tekst) => `<th><button class="sorteer ${s.op === op ? 'aan' : ''}" data-sorteer="${op}" title="Sorteer op ${tekst.toLowerCase()}">${tekst} ${s.op === op ? (s.omhoog ? '▲' : '▼') : '↕'}</button></th>`;
// De link die leerlingen gebruiken. Draait SpaceVerbs op deze computer (localhost), dan is dat het netwerkadres.
let leerlingLinkCache = null;
async function leerlingLink() {
  if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(location.hostname)) return location.origin;
  if (!leerlingLinkCache) leerlingLinkCache = (await api('GET', '/api/lk/netwerk')).links;
  return leerlingLinkCache[0] || location.origin;
}
const tijdstip = iso => new Date(iso).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
function wanneer(iso) {
  if (!iso) return '<span class="zacht">nog nooit</span>';
  const d = new Date(iso.includes('T') ? iso : iso.replace(' ', 'T') + 'Z');
  const min = Math.round((Date.now() - d) / 60000);
  if (min < 2) return 'net nog';
  if (min < 60) return `${min} min geleden`;
  if (min < 60 * 24) return `${Math.round(min / 60)} uur geleden`;
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
}
function staven(rijen) {
  const max = Math.max(1, ...rijen.map(r => r.n));
  return rijen.length ? rijen.map(r => `<div class="staaf"><span>${esc(r.label)}</span><div class="b"><div style="width:${r.n / max * 100}%"></div></div><b>${r.n}</b></div>`).join('')
    : '<p class="zacht">Nog geen fouten gemaakt.</p>';
}

async function lkGroepen() {
  const [d, link] = await Promise.all([api('GET', '/api/lk/groepen'), leerlingLink()]);
  app.innerHTML = kopLk('groepen') + `<div class="wrap">
    <h1 style="margin-top:12px">Hallo ${esc(d.leerkracht.naam)} 👋</h1>
    <div class="kaart link-kaart">
      <span class="zacht">📱 Link voor leerlingen</span>
      <div class="grote-link">${esc(link.replace(/^https?:\/\//, ''))}</div>
      ${link.startsWith('http://') && !link.includes('localhost') && /\d+\.\d+\.\d+\.\d+/.test(link)
        ? '<small class="zacht">Dit adres werkt alleen voor apparaten op <b>hetzelfde wifi-netwerk</b> als deze computer, en alleen zolang SpaceVerbs hier draait.</small>' : ''}
    </div>
    <p class="zacht">Kies een groep om de voortgang van je leerlingen te bekijken, of maak een nieuwe groep aan.</p>
    <div class="groepen-raster">
      ${d.groepen.map(g => `<a class="kaart groep-kaart" href="#/groep/${g.id}">
        <h2>${esc(g.naam)}</h2>
        <p class="zacht" style="margin:0 0 10px">${g.leerlingen} leerling${g.leerlingen === 1 ? '' : 'en'}</p>
        <div class="rij">${alienSVG({ soort: 'octo', kleur: '#a855f7' }, 40)}<span>${g.dierentuin.ontgrendeld} / ${g.dierentuin.totaal} aliendieren</span></div>
        ${g.dierentuin.les_actief ? `<span class="pill groen" style="margin-top:8px">🟢 Oefenles tot ${tijdstip(g.dierentuin.les_tot)}</span>` : ''}
      </a>`).join('')}
      <form class="kaart" id="nieuw">
        <h2>➕ Nieuwe groep</h2>
        <label class="veld"><span>Naam van de groep</span><input name="naam" placeholder="Groep 6b" required></label>
        <button class="knop">Groep maken</button>
      </form>
    </div>
  </div>`;
  koppelLk();
  app.querySelector('#nieuw').onsubmit = async e => {
    e.preventDefault();
    const r = await api('POST', '/api/lk/groepen', Object.fromEntries(new FormData(e.target)));
    ga('/groep/' + r.id);
  };
}

async function lkGroep(id, melding = '') {
  const d = await api('GET', '/api/lk/groepen/' + id);
  const g = d.groep;
  const sortering = sorteerLeerlingen(d.leerlingen);
  app.innerHTML = kopLk('groepen') + `<div class="wrap">
    <div class="rij tussen" style="margin:12px 0">
      <div><a href="#/" class="zacht">← Alle groepen</a><h1>${esc(g.naam)}</h1></div>
      <div class="rij niet-printen">
        <a class="knop klein blauw" href="#/bord/${g.id}">📺 Dierentuin op het digibord</a>
        <a class="knop klein" href="#/kaartjes/${g.id}">🖨️ Inlogkaartjes</a>
      </div>
    </div>
    ${melding}
    <div class="kaart les ${d.dierentuin.les_actief ? 'aan' : ''}">
      <div class="rij tussen">
        <div>
          <h2 style="margin-bottom:4px">${d.dierentuin.les_actief ? `🟢 Oefenles bezig tot ${tijdstip(d.dierentuin.les_tot)}` : '⏸️ Geen oefenles bezig'}</h2>
          <p class="zacht" style="margin:0">${d.dierentuin.les_actief
            ? 'Alle oefentijd telt nu mee voor de aliendierentuin van de klas.'
            : 'Leerlingen kunnen altijd oefenen (ook thuis), maar de aliendierentuin groeit alleen tijdens een oefenles die jij aanzet.'}</p>
        </div>
        <div class="rij niet-printen">
          ${d.dierentuin.les_actief
            ? '<button class="knop klein grijs" data-les="15">+ 15 min</button><button class="knop rood" data-les="0">Oefenles stoppen</button>'
            : '<span class="zacht">Start oefenles:</span>' + [30, 45, 60, 90].map(m => `<button class="knop groen klein" data-les="${m}">${m} min</button>`).join('')}
        </div>
      </div>
    </div>
    <div class="drie" style="margin-bottom:18px">
      <div class="stat"><span class="zacht">Leerlingen</span><b>${d.leerlingen.length}</b></div>
      <div class="stat"><span class="zacht">Aliendierentuin <small>(live)</small></span><b data-dt="aantal-kort">${d.dierentuin.ontgrendeld} / ${d.dierentuin.totaal}</b>
        <div class="balk"><div data-dt="balk" style="width:${d.dierentuin.naar_volgende * 100}%"></div></div><small class="zacht" data-dt="nog-kort">nog ${d.dierentuin.min_tot_volgende} min tot het volgende dier</small></div>
      <div class="stat"><span class="zacht">Samen geoefend in oefenlessen</span><b data-dt="samen">${Math.round(d.dierentuin.sec / 60)} min</b></div>
    </div>

    <div class="kaart">
      <div class="rij tussen"><h2>Leerlingen</h2>
        ${d.leerlingen.length ? '<button class="knop klein rood" id="wegKeuze" disabled>🗑️ Verwijder geselecteerde</button>' : ''}</div>
      ${d.leerlingen.length ? `<div class="tabel-wrap"><table>
        <thead><tr><th class="niet-printen"><input type="checkbox" id="allesKiezen" aria-label="Alle leerlingen selecteren"></th>${sorteerKop(sortering.s, 'naam', 'Naam')}<th>Inloggen</th>${sorteerKop(sortering.s, 'planeet', 'Planeet')}<th>Voortgang</th>${sorteerKop(sortering.s, 'goed', '% goed')}<th>Meeste fouten</th>${sorteerKop(sortering.s, 'tijd', 'Tijd')}${sorteerKop(sortering.s, 'actief', 'Actief')}<th></th></tr></thead>
        <tbody>${sortering.lijst.map(l => `<tr>
          <td class="niet-printen"><input type="checkbox" class="kies" value="${l.id}" data-naam="${esc(l.naam)}" aria-label="${esc(l.naam)} selecteren"></td>
          <td><a href="#/leerling/${l.id}" style="display:flex;align-items:center;gap:6px;color:inherit;font-weight:600">${blobSVG(l.blob, 32)} ${esc(l.naam)}</a></td>
          <td><span class="code">${esc(l.gebruikersnaam)}</span> <span class="code">${esc(l.wachtwoord)}</span></td>
          <td>${planeetLabel(l.planeet, l.herhaling, l.missie)}</td>
          <td style="min-width:120px">${l.gedaan === null || l.herhaling !== null || l.missie >= BT.MISSIES.length ? '–' : `<div class="balk"><div style="width:${l.gedaan}%"></div></div><small class="zacht">${l.gedaan}/100${l.planeet >= PLANEETNAMEN.length ? ' 🚀' : ''}</small>`}</td>
          <td>${l.percentage_goed === null ? '–' : `<span class="pill ${l.percentage_goed >= 80 ? 'groen' : l.percentage_goed >= 60 ? 'geel' : 'rood'}">${l.percentage_goed}%</span>`}</td>
          <td><small>${esc(l.meeste_fouten || '–')}</small></td>
          <td>${l.oefen_min} min</td>
          <td><small>${wanneer(l.laatst_actief)}</small></td>
          <td><div class="acties">
            <a class="knop klein" href="#/leerling/${l.id}">Bekijk</a>
            <button class="knop klein grijs" data-ww="${l.id}" title="Nieuw wachtwoord">🔑</button>
            <button class="knop klein rood" data-weg="${l.id}" data-naam="${esc(l.naam)}" title="Leerling verwijderen">🗑️ Verwijderen</button>
          </div></td>
        </tr>`).join('')}</tbody></table></div>` : '<p class="leeg">Nog geen leerlingen. Voeg ze hieronder toe!</p>'}
    </div>

    <div class="twee">
      <form class="kaart" id="toevoegen">
        <h2>➕ Leerlingen toevoegen</h2>
        <p class="zacht" style="margin-top:0">Eén naam per regel. SpaceVerbs maakt automatisch een gebruikersnaam en een makkelijk wachtwoord.</p>
        <label class="veld"><textarea name="namen" rows="6" placeholder="Emma de Vries&#10;Noah Bakker&#10;Sara"></textarea></label>
        <button class="knop">Toevoegen</button>
      </form>
      <form class="kaart" id="instellingen">
        <h2>⚙️ Instellingen</h2>
        <label class="veld"><span>Naam van de groep</span><input name="naam" value="${esc(g.naam)}"></label>
        <label class="veld"><span>Minuten oefenen per nieuw aliendier (hele klas samen)</span><input name="minuten_per_dier" type="number" min="1" max="600" value="${g.minuten_per_dier}"></label>
        <div class="rij tussen"><button class="knop">Opslaan</button><button type="button" class="knop klein rood" id="groepWeg">Groep verwijderen</button></div>
      </form>
    </div>

    <div class="twee">
      <div class="kaart"><h2>🔍 Welke fouten maakt de groep?</h2>${staven(d.fouten)}</div>
      <div class="kaart"><h2>🧩 Moeilijkste vragen</h2>
        ${d.moeilijk.length ? `<div class="tabel-wrap"><table><thead><tr><th>Zin</th><th>Goed</th><th>Fout</th></tr></thead><tbody>
        ${d.moeilijk.map(m => `<tr><td>${esc(m.zin)} <small class="zacht">(${esc(wwHint(m))}) · ${esc(m.plek)}</small></td><td><b>${esc(m.antwoord)}</b></td><td><span class="pill rood">${m.fout}×</span></td></tr>`).join('')}
        </tbody></table></div>` : '<p class="zacht">Nog geen gegevens.</p>'}</div>
    </div>
  </div>`;
  koppelLk();
  startLive(app, `/api/lk/groepen/${id}/dierentuin`, null); // dierentuin-balk live bijwerken
  app.querySelectorAll('[data-les]').forEach(b => b.onclick = async () => {
    let min = Number(b.dataset.les);
    if (min && d.dierentuin.les_actief) min += Math.max(0, Math.round((new Date(d.dierentuin.les_tot) - Date.now()) / 60000)); // verlengen
    await api('POST', `/api/lk/groepen/${id}/les`, { minuten: min });
    lkGroep(id);
  });
  app.querySelectorAll('[data-sorteer]').forEach(b => b.onclick = () => {
    const op = b.dataset.sorteer;
    const nieuw = { op, omhoog: sortering.s.op === op ? !sortering.s.omhoog : true };
    try { localStorage.setItem('sv-sorteer', JSON.stringify(nieuw)); } catch { /* geen opslag */ }
    lkGroep(id);
  });
  app.querySelector('#toevoegen').onsubmit = async e => {
    e.preventDefault();
    try {
      const r = await api('POST', `/api/lk/groepen/${id}/leerlingen`, { namen: new FormData(e.target).get('namen') });
      lkGroep(id, `<div class="melding">✅ ${r.nieuw.length} leerling${r.nieuw.length === 1 ? '' : 'en'} toegevoegd. <a href="#/kaartjes/${id}">Print de inlogkaartjes</a>.</div>`);
    } catch (err) { lkGroep(id, `<div class="fout-melding">${esc(err.message)}</div>`); }
  };
  app.querySelector('#instellingen').onsubmit = async e => {
    e.preventDefault();
    await api('PATCH', '/api/lk/groepen/' + id, Object.fromEntries(new FormData(e.target)));
    lkGroep(id, '<div class="melding">✅ Instellingen opgeslagen.</div>');
  };
  app.querySelector('#groepWeg').onclick = async () => {
    if (!await vraagModal(`<h2>Groep verwijderen?</h2><p>Alle leerlingen in <b>${esc(g.naam)}</b> en hun voortgang worden ook verwijderd. Dit kan niet ongedaan worden gemaakt.</p>`, 'Verwijderen', 'Annuleren')) return;
    await api('DELETE', '/api/lk/groepen/' + id);
    ga('/');
  };
  app.querySelectorAll('[data-ww]').forEach(b => b.onclick = async () => {
    if (!await vraagModal('<h2>Nieuw wachtwoord?</h2><p>De leerling krijgt een nieuw wachtwoord en moet daarmee opnieuw inloggen.</p>', 'Ja, nieuw wachtwoord', 'Annuleren')) return;
    const r = await api('POST', `/api/lk/leerlingen/${b.dataset.ww}/nieuw-wachtwoord`, {});
    lkGroep(id, `<div class="melding">🔑 Nieuw wachtwoord: <span class="code">${esc(r.wachtwoord)}</span></div>`);
  });
  app.querySelectorAll('[data-weg]').forEach(b => b.onclick = async () => {
    if (!await vraagModal(`<h2>${esc(b.dataset.naam)} verwijderen?</h2><p>De leerling en alle voortgang worden verwijderd. De minuten in de dierentuin blijven bewaard.</p>`, 'Verwijderen', 'Annuleren')) return;
    await api('DELETE', '/api/lk/leerlingen/' + b.dataset.weg);
    lkGroep(id, `<div class="melding">🗑️ ${esc(b.dataset.naam)} is verwijderd.</div>`);
  });
  // meerdere leerlingen tegelijk verwijderen
  const keuzes = [...app.querySelectorAll('.kies')];
  const wegKeuze = app.querySelector('#wegKeuze');
  const telKeuze = () => {
    const n = keuzes.filter(k => k.checked).length;
    if (wegKeuze) { wegKeuze.disabled = !n; wegKeuze.textContent = n ? `🗑️ Verwijder ${n} geselecteerde` : '🗑️ Verwijder geselecteerde'; }
  };
  keuzes.forEach(k => k.onchange = telKeuze);
  const alles = app.querySelector('#allesKiezen');
  if (alles) alles.onchange = () => { keuzes.forEach(k => { k.checked = alles.checked; }); telKeuze(); };
  if (wegKeuze) wegKeuze.onclick = async () => {
    const gekozen = keuzes.filter(k => k.checked);
    const namen = gekozen.map(k => esc(k.dataset.naam));
    if (!await vraagModal(`<h2>${gekozen.length} leerling${gekozen.length === 1 ? '' : 'en'} verwijderen?</h2>
      <p>${namen.slice(0, 8).join(', ')}${namen.length > 8 ? ` en nog ${namen.length - 8}` : ''}</p>
      <p>Deze leerlingen en al hun voortgang worden verwijderd. Dit kan niet ongedaan worden gemaakt. De minuten in de dierentuin blijven bewaard.</p>`, 'Verwijderen', 'Annuleren')) return;
    const r = await api('POST', '/api/lk/leerlingen/verwijderen', { ids: gekozen.map(k => Number(k.value)) });
    lkGroep(id, `<div class="melding">🗑️ ${r.aantal} leerling${r.aantal === 1 ? '' : 'en'} verwijderd.</div>`);
  };
}

async function lkKaartjes(id) {
  const [d, link] = await Promise.all([api('GET', '/api/lk/groepen/' + id), leerlingLink()]);
  app.innerHTML = kopLk('groepen') + `<div class="wrap">
    <div class="rij tussen niet-printen" style="margin:12px 0">
      <div><a href="#/groep/${id}" class="zacht">← ${esc(d.groep.naam)}</a><h1>Inlogkaartjes</h1></div>
      <button class="knop" onclick="window.print()">🖨️ Printen</button>
    </div>
    <p class="zacht niet-printen">Knip de kaartjes uit en geef elke leerling zijn of haar eigen kaartje. Inloggen kan op: <b>${esc(link)}</b></p>
    <div class="kaartjes">${d.leerlingen.map(l => `<div class="kaartje">
      <div class="k-kop">${blobSVG(l.blob || { kleur: '#a855f7', ogen: 2 }, 56)}<div><div class="k-logo">${logo()}</div><b class="k-naam">${esc(l.naam)}</b></div></div>
      <div class="k-site"><span>Ga naar de website:</span><b>${esc(link)}</b></div>
      <dl><dt>Gebruikersnaam:</dt><dd>${esc(l.gebruikersnaam)}</dd><dt>Wachtwoord:</dt><dd>${esc(l.wachtwoord)}</dd></dl>
    </div>`).join('') || '<p class="leeg">Nog geen leerlingen in deze groep.</p>'}</div>
  </div>`;
  koppelLk();
}

async function lkLeerling(id, melding = '') {
  const [d, gr] = await Promise.all([api('GET', '/api/lk/leerlingen/' + id), api('GET', '/api/lk/groepen')]);
  const l = d.leerling;
  app.innerHTML = kopLk('groepen') + `<div class="wrap">
    <div class="rij" style="margin:12px 0">
      ${blobSVG(l.blob, 80)}
      <div><a href="#/groep/${l.groep_id}" class="zacht">← Terug naar de groep</a><h1 style="margin:0">${esc(l.naam)}</h1>
      <span class="zacht">Inloggen met <span class="code">${esc(l.gebruikersnaam)}</span> / <span class="code">${esc(l.wachtwoord)}</span></span></div>
    </div>
    ${melding}
    <div class="drie" style="margin-bottom:18px">
      <div class="stat"><span class="zacht">Nu op</span><b>${l.herhaling !== null ? `⭐ Herhalingsster na ${PLANEETNAMEN[l.herhaling]}` : l.planeet >= PLANEETNAMEN.length ? (l.missie >= BT.MISSIES.length ? `${BT.NAAM}: alle missies 🏆` : `${BT.NAAM} · missie ${l.missie + 1}`) : `${l.planeet + 1}. ${PLANEETNAMEN[l.planeet]}`}</b></div>
      <div class="stat"><span class="zacht">Geoefend</span><b>${l.oefen_min} min</b><small class="zacht">laatst actief: ${wanneer(l.laatst_actief)}</small></div>
      <div class="stat"><span class="zacht">Munten / sterren</span><b>${l.munten} 🪙 · ${l.sterren} ⭐</b></div>
    </div>
    <div class="twee">
      <div class="kaart"><h2>🪐 Voortgang per leerdoel</h2>
        ${d.perPlaneet.map((p, i) => `<div style="margin:10px 0">
          <div class="rij tussen"><span><b>${i + 1}. ${p.naam}</b> <small class="zacht">${esc(p.titel)}</small></span>
          <small>${p.uitleg ? `<span class="pill" title="Uitlegfilm bekeken">🎬 ${p.uitleg}×</span> ` : ''}${i < l.planeet ? '<span class="pill groen">gehaald</span>' : i === l.planeet ? '<span class="pill geel">bezig</span>' : ''} ${p.percentage_goed !== null ? `${p.percentage_goed}% goed` : ''}</small></div>
          <div class="balk"><div style="width:${p.gedaan / p.totaal * 100}%"></div></div>
        </div>`).join('')}
      </div>
      <div>
        <div class="kaart"><h2>🔍 Soorten fouten</h2>${staven(d.fouten)}</div>
        <div class="kaart"><h2>🏁 Toetsen</h2>
          ${d.toetsen.length ? `<table><thead><tr><th>Planeet</th><th>Score</th><th>Datum</th></tr></thead><tbody>
          ${d.toetsen.map(t => `<tr><td>${t.naam}</td><td><span class="pill ${t.gehaald ? 'groen' : 'rood'}">${t.score}/${t.totaal} ${t.gehaald ? '✓' : ''}</span></td><td><small>${wanneer(t.klaar)}</small></td></tr>`).join('')}
          </tbody></table>` : '<p class="zacht">Nog geen toetsen gemaakt.</p>'}</div>
      </div>
    </div>
    ${d.blobtopia ? `<div class="kaart"><h2>${BT.NAAM}</h2>
      <p style="margin-top:0">${d.blobtopia.voorwerpen.length ? `Op de planeet: ${d.blobtopia.voorwerpen.map(v => `<span class="pill pill-icoon" title="${esc(v.naam)}">${voorwerpSVG(v.id, 20)} ${esc(v.naam)}</span>`).join(' ')}` : 'Nog niets op de planeet.'}
      ${d.blobtopia.thuis.doel ? ` · spaart voor: <b>${esc(BT.VOORWERPEN.find(v => v.id === d.blobtopia.thuis.doel)?.naam || '')}</b>` : ''}
      ${d.blobtopia.thuis.huisdier ? ` · huisdier: <b>${esc(d.blobtopia.thuis.huisdier.naam)}</b>` : ''}</p>
      <div class="drie">${d.blobtopia.missies.map((m, i) => `<div><div class="rij tussen"><span><b>${i + 1}. ${esc(m.naam)}</b> <small class="zacht">${esc(m.titel)}</small></span>
        <small>${m.status === 'klaar' ? '<span class="pill groen">gehaald</span>' : m.status === 'huidig' ? '<span class="pill geel">bezig</span>' : ''}</small></div>
        <div class="balk"><div style="width:${m.gedaan / m.totaal * 100}%"></div></div></div>`).join('')}</div>
    </div>` : ''}
    <div class="kaart"><h2>✏️ Laatste fouten</h2>
      ${d.recent.length ? `<div class="tabel-wrap"><table><thead><tr><th>Zin</th><th>Antwoord</th><th>Goed is</th><th>Soort fout</th><th>Wanneer</th></tr></thead><tbody>
      ${d.recent.map(r => `<tr><td>${esc(r.zin)} <small class="zacht">(${esc(r.vtijd ? `${r.ww}, ${r.vtijd}` : r.ww)}) · ${esc(r.plek)}${r.modus === 'toets' ? ' · toets' : ''}</small></td>
        <td><span class="pill rood">${esc(r.antwoord) || '(leeg)'}</span></td><td><b>${esc(r.juist)}</b></td><td><small>${esc(r.label)}</small></td><td><small>${wanneer(r.tijd)}</small></td></tr>`).join('')}
      </tbody></table></div>` : '<p class="zacht">Nog geen fouten gemaakt.</p>'}
    </div>
    <form class="kaart" id="beheer">
      <h2>⚙️ Beheer</h2>
      <div class="drie">
        <label class="veld"><span>Naam</span><input name="naam" value="${esc(l.naam)}"></label>
        <label class="veld"><span>Planeet (zelf aanpassen)</span><select name="stap">
          ${PLANEETNAMEN.map((n, i) => `<option value="p${i}" ${i === l.planeet && l.herhaling === null ? 'selected' : ''}>${i + 1}. ${n}</option>`
            + (i < PLANEETNAMEN.length - 1 ? `<option value="s${i}" ${l.herhaling === i ? 'selected' : ''}>⭐ Herhalingsster na ${n}</option>` : '')).join('')}
          ${BT.MISSIES.map((m, n) => `<option value="m${n}" ${l.planeet >= PLANEETNAMEN.length && l.missie === n ? 'selected' : ''}>${BT.NAAM}: missie ${n + 1} (${m.naam})</option>`).join('')}
          <option value="m${BT.MISSIES.length}" ${l.planeet >= PLANEETNAMEN.length && l.missie >= BT.MISSIES.length ? 'selected' : ''}>${BT.NAAM}: alle missies gehaald</option></select></label>
        <label class="veld"><span>Groep</span><select name="groep_id">${gr.groepen.map(g => `<option value="${g.id}" ${g.id === l.groep_id ? 'selected' : ''}>${esc(g.naam)}</option>`).join('')}</select></label>
      </div>
      <div class="rij tussen"><button class="knop">Opslaan</button><button type="button" class="knop klein rood" id="weg">Leerling verwijderen</button></div>
    </form>
  </div>`;
  koppelLk();
  app.querySelector('#beheer').onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    await api('PATCH', '/api/lk/leerlingen/' + id, { naam: f.naam, stap: f.stap, groep_id: Number(f.groep_id) });
    lkLeerling(id, '<div class="melding">✅ Opgeslagen.</div>');
  };
  app.querySelector('#weg').onclick = async () => {
    if (!await vraagModal(`<h2>${esc(l.naam)} verwijderen?</h2><p>De leerling en alle voortgang worden verwijderd.</p>`, 'Verwijderen', 'Annuleren')) return;
    await api('DELETE', '/api/lk/leerlingen/' + id);
    ga('/groep/' + l.groep_id);
  };
}

// Alle zinnen die de blob in de films zegt, met de sleutel waaronder de opname wordt bewaard
const ALGEMENE_ZINNEN = [
  { sleutel: 'beurt', tekst: 'Jouw beurt! Kies het goede antwoord.', wanneer: 'Bij elke vraag in een film' },
  { sleutel: 'goed', tekst: 'Goed zo!', wanneer: 'Als het antwoord goed is (daarna volgt de uitleg van die vraag)' },
  { sleutel: 'fout', tekst: 'Bijna!', wanneer: 'Als het antwoord fout is (daarna volgt de uitleg van die vraag)' },
  { sleutel: 'opnieuw', tekst: 'Probeer het nog eens.', wanneer: 'Na de uitleg bij een fout antwoord' }
];
function filmZinnen(p) {
  return window.UITLEG[p].map((s, i) => s.type === 'vraag'
    ? { sleutel: `p${p}-${i}-hint`, tekst: s.hint, wanneer: `Uitleg bij de vraag "${s.vraag}"` }
    : { sleutel: `p${p}-${i}`, tekst: s.zeg, wanneer: null });
}

let opnameStream = null, opnameRecorder = null;
async function lkStem(film = -1) {
  stopFilm(); stopFilm = () => {};
  const d = await api('GET', '/api/lk/opnames');
  const heb = new Set(d.opnames.map(o => o.sleutel));
  const tabs = [{ naam: 'Algemeen', zinnen: ALGEMENE_ZINNEN }, ...PLANEETNAMEN.map((n, p) => ({ naam: n, zinnen: filmZinnen(p) }))];
  const totaal = tabs.reduce((s, t) => s + t.zinnen.length, 0);
  const klaar = tabs.reduce((s, t) => s + t.zinnen.filter(z => heb.has(z.sleutel)).length, 0);
  const tab = tabs[film + 1] || tabs[0];
  const kanOpnemen = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  app.innerHTML = kopLk('stem') + `<div class="wrap">
    <h1 style="margin-top:12px">🎙️ Jouw stem in de uitlegfilms</h1>
    <p class="zacht">Spreek de zinnen in die de blob in de uitlegfilms zegt. Je leerlingen horen dan jouw stem. Zinnen die je (nog) niet inspreekt, staan alleen als tekst in het wolkje.</p>
    <div class="kaart">
      <div class="rij tussen"><b>${klaar} van ${totaal} zinnen ingesproken</b><span class="zacht">Tip: spreek rustig en enthousiast, in een stille ruimte.</span></div>
      <div class="balk" style="margin-top:8px"><div style="width:${klaar / totaal * 100}%"></div></div>
    </div>
    ${kanOpnemen ? '' : `<div class="fout-melding">Opnemen werkt hier niet. Open SpaceVerbs op de computer waar het draait via <b>http://localhost:3000</b> (of online via https), en gebruik Chrome, Edge of Safari.</div>`}
    <div class="stem-tabs">${tabs.map((t, k) => {
      const n = t.zinnen.filter(z => heb.has(z.sleutel)).length;
      return `<a href="#/stem/${k - 1}" class="${t === tab ? 'aan' : ''}">${t.naam} <small>${n}/${t.zinnen.length}</small></a>`;
    }).join('')}</div>
    <div class="kaart">
      <div class="rij tussen" style="margin-bottom:6px"><h2 style="margin:0">${tab === tabs[0] ? 'Algemene zinnen (in alle films)' : `Uitlegfilm ${tab.naam}`}</h2>
        ${film >= 0 ? '<button class="knop klein blauw" id="bekijk">▶ Film bekijken met jouw stem</button>' : ''}</div>
      <div id="voorbeeld"></div>
      <div class="zinnen">${tab.zinnen.map((z, k) => `<div class="zin-rij ${heb.has(z.sleutel) ? 'heb' : ''}" data-sleutel="${z.sleutel}">
        <span class="zin-nr">${k + 1}</span>
        <div class="zin-tekst">${z.wanneer ? `<small class="zacht">${esc(z.wanneer)}</small><br>` : ''}${esc(z.tekst)}</div>
        <div class="acties">
          <span class="pill ${heb.has(z.sleutel) ? 'groen' : ''}">${heb.has(z.sleutel) ? '✓ ingesproken' : 'nog niet'}</span>
          <button class="knop klein rood opneem" ${kanOpnemen ? '' : 'disabled'}>⏺ ${heb.has(z.sleutel) ? 'Opnieuw' : 'Opnemen'}</button>
          ${heb.has(z.sleutel) ? '<button class="knop klein grijs luister">▶</button><button class="knop klein grijs wis" title="Verwijderen">🗑️</button>' : ''}
        </div></div>`).join('')}</div>
    </div>
  </div>`;
  koppelLk();
  let speler = null;
  const stopSpeler = () => { if (speler) { speler.pause(); speler = null; } };
  app.querySelectorAll('.zin-rij').forEach(rij => {
    const sleutel = rij.dataset.sleutel;
    const knop = rij.querySelector('.opneem');
    knop.onclick = async () => {
      stopSpeler();
      if (opnameRecorder && opnameRecorder.state === 'recording') {
        if (opnameRecorder.sleutel === sleutel) opnameRecorder.stop();
        return;
      }
      try {
        opnameStream = opnameStream || await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      } catch {
        return modal('<h2>Geen microfoon</h2><p>SpaceVerbs mag je microfoon niet gebruiken. Klik in de adresbalk op het slotje of het microfoon-icoon en kies <b>Toestaan</b>.</p>');
      }
      const stukjes = [];
      opnameRecorder = new MediaRecorder(opnameStream);
      opnameRecorder.sleutel = sleutel;
      opnameRecorder.ondataavailable = e => e.data.size && stukjes.push(e.data);
      opnameRecorder.onstop = async () => {
        const blob = new Blob(stukjes, { type: opnameRecorder.mimeType || 'audio/webm' });
        const data = await new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1]); f.readAsDataURL(blob); });
        try {
          await api('PUT', '/api/lk/opnames/' + sleutel, { mime: blob.type.split(';')[0] || 'audio/webm', data });
          await lkStem(film);
          const r = app.querySelector(`[data-sleutel="${sleutel}"]`);
          r?.classList.add('net'); r?.querySelector('.luister')?.click(); // meteen terugluisteren
        } catch (e) { modal(`<p>${esc(e.message)}</p>`); lkStem(film); }
      };
      opnameRecorder.start();
      knop.textContent = '⏹ Stop';
      knop.classList.add('bezig');
      rij.classList.add('opnemen');
      setTimeout(() => { if (opnameRecorder?.state === 'recording' && opnameRecorder.sleutel === sleutel) opnameRecorder.stop(); }, 60000);
    };
    const luister = rij.querySelector('.luister');
    if (luister) luister.onclick = () => { stopSpeler(); speler = new Audio('/api/lk/opnames/' + sleutel + '?t=' + Date.now()); speler.play(); };
    const wis = rij.querySelector('.wis');
    if (wis) wis.onclick = async () => {
      if (!await vraagModal('<h2>Opname verwijderen?</h2><p>Deze zin staat dan weer alleen als tekst in de film.</p>', 'Verwijderen', 'Annuleren')) return;
      await api('DELETE', '/api/lk/opnames/' + sleutel);
      lkStem(film);
    };
  });
  const bekijk = app.querySelector('#bekijk');
  if (bekijk) bekijk.onclick = () => {
    stopFilm();
    const vak = app.querySelector('#voorbeeld');
    vak.className = 'voorbeeld-film';
    stopFilm = window.speelUitleg(vak, {
      scenes: window.UITLEG[film], planeet: film, blob: { kleur: '#a855f7', ogen: 2, accessoires: ['antenne'] }, blobSVG,
      titel: `Voorbeeld: uitlegfilm ${PLANEETNAMEN[film]}`, stem: { heeft: k => heb.has(k), url: k => '/api/lk/opnames/' + k },
      onKlaar: () => { vak.innerHTML = ''; vak.className = ''; }
    });
    vak.scrollIntoView({ behavior: 'smooth' });
  };
}

async function lkCollegas(melding = '') {
  const d = await api('GET', '/api/lk/collegas');
  app.innerHTML = kopLk('collegas') + `<div class="wrap">
    <h1 style="margin-top:12px">Collega's</h1>
    <p class="zacht">Alleen jij als beheerder kunt collega's toegang geven. Een nieuwe leerkracht kan alleen een account maken met een uitnodigingscode. Zo kunnen leerlingen geen leerkracht-account aanmaken.</p>
    ${melding}
    <div class="twee">
      <form class="kaart" id="uitnodigen">
        <h2>✉️ Collega uitnodigen</h2>
        <p class="zacht" style="margin-top:0">Maak een code en geef die aan je collega. De code werkt één keer en is 14 dagen geldig.</p>
        <label class="veld"><span>Voor wie? (alleen voor jezelf, om het te onthouden)</span><input name="naam" placeholder="Meester Tim, groep 7"></label>
        <button class="knop">Code maken</button>
      </form>
      <div class="kaart">
        <h2>🎟️ Open uitnodigingen</h2>
        ${d.uitnodigingen.length ? `<table><thead><tr><th>Code</th><th>Voor</th><th>Geldig tot</th><th></th></tr></thead><tbody>
          ${d.uitnodigingen.map(u => `<tr><td><span class="code">${esc(u.code)}</span></td><td>${esc(u.naam) || '–'}</td>
            <td><small>${new Date(u.verloopt).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })}</small></td>
            <td><button class="knop klein rood" data-intrekken="${esc(u.code)}">Intrekken</button></td></tr>`).join('')}
        </tbody></table>` : '<p class="zacht">Geen open uitnodigingen.</p>'}
      </div>
    </div>
    <div class="kaart">
      <h2>👩‍🏫 Leerkrachten</h2>
      <div class="tabel-wrap"><table><thead><tr><th>Naam</th><th>E-mail</th><th>Groepen</th><th>Rol</th><th></th></tr></thead><tbody>
      ${d.collegas.map(c => `<tr><td><b>${esc(c.naam)}</b>${c.ik ? ' <small class="zacht">(jij)</small>' : ''}</td><td>${esc(c.email)}</td><td>${c.groepen}</td>
        <td>${c.beheerder ? '<span class="pill geel">Beheerder</span>' : '<span class="pill">Leerkracht</span>'}</td>
        <td>${c.ik ? '' : `<div class="acties">
          <button class="knop klein grijs" data-rol="${c.id}" data-beheerder="${c.beheerder ? 0 : 1}">${c.beheerder ? 'Geen beheerder meer' : 'Maak beheerder'}</button>
          <button class="knop klein rood" data-weg="${c.id}" data-naam="${esc(c.naam)}" data-groepen="${c.groepen}">Verwijderen</button></div>`}</td></tr>`).join('')}
      </tbody></table></div>
    </div>
    <form class="kaart" id="samenvoegen">
      <h2>📦 Gegevens van een collega toevoegen</h2>
      <p class="zacht" style="margin-top:0">Gebruikte je collega SpaceVerbs op een eigen computer? Dan kun je de groepen en leerlingen daarvan hier toevoegen, met alle voortgang, munten, sterren en Blobtopia. <b>Jouw eigen gegevens blijven gewoon staan.</b> Er wordt eerst automatisch een reservekopie gemaakt.</p>
      <ol class="zacht" style="margin:0 0 12px;padding-left:20px">
        <li>Je collega sluit SpaceVerbs af en zoekt in de map van SpaceVerbs de map <b>data</b>.</li>
        <li>Daaruit stuurt je collega je het bestand <b>spaceverbs.db</b> (staat er ook <b>spaceverbs.db-wal</b> naast, stuur die dan ook mee). De hele map <b>data</b> als zip-bestand mag ook.</li>
        <li>Kies hieronder het bestand of de bestanden.</li>
      </ol>
      <label class="veld"><span>Bestand(en) van je collega</span><input type="file" name="bestand" multiple accept=".db,.zip,.db-wal" required></label>
      <div class="keuze-rij" style="display:grid;gap:8px;margin:6px 0 14px">
        <label class="rij" style="gap:8px;align-items:flex-start"><input type="radio" name="eigen" value="0" checked style="margin-top:4px"><span><b>Als account van mijn collega</b><br><small class="zacht">Je collega logt in met het eigen e-mailadres en wachtwoord en ziet de eigen groepen.</small></span></label>
        <label class="rij" style="gap:8px;align-items:flex-start"><input type="radio" name="eigen" value="1" style="margin-top:4px"><span><b>Onder mijn eigen account</b><br><small class="zacht">De groepen komen bij jouw groepen te staan.</small></span></label>
      </div>
      <button class="knop" id="samenKnop">Toevoegen</button>
      <div id="samenUit"></div>
    </form>
  </div>`;
  koppelLk();
  app.querySelector('#samenvoegen').onsubmit = async e => {
    e.preventDefault();
    const f = e.target, uit = f.querySelector('#samenUit'), knop = f.querySelector('#samenKnop');
    const bestanden = [...f.bestand.files];
    const zip = bestanden.find(b => /\.zip$/i.test(b.name)), dbB = bestanden.find(b => /\.db$/i.test(b.name)), wal = bestanden.find(b => /\.db-wal$/i.test(b.name));
    if (!zip && !dbB) { uit.innerHTML = '<div class="fout-melding">Kies het bestand <b>spaceverbs.db</b> of een zip-bestand.</div>'; return; }
    const eigen = f.querySelector('[name=eigen]:checked').value;
    let body, delen = '';
    if (zip) body = zip;
    else { body = new Blob(wal ? [dbB, wal] : [dbB]); delen = `db:${dbB.size}` + (wal ? `,wal:${wal.size}` : ''); }
    knop.disabled = true; uit.innerHTML = '<p class="zacht">⏳ Bezig met toevoegen… Dit kan even duren.</p>';
    try {
      const r = await fetch(`/api/lk/samenvoegen?eigen=${eigen}` + (delen ? `&delen=${encodeURIComponent(delen)}` : ''), { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/octet-stream' }, body });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.fout || 'Er ging iets mis.');
      const nieuweLk = d.leerkrachten.filter(k => k.nieuw), bestLk = d.leerkrachten.filter(k => !k.nieuw);
      lkCollegas(`<div class="melding">✅ <b>Klaar!</b> ${d.leerlingen} leerling${d.leerlingen === 1 ? '' : 'en'} toegevoegd in ${d.groepen.length} groep${d.groepen.length === 1 ? '' : 'en'}: ${d.groepen.map(g => `<b>${esc(g.naam)}</b> (${g.leerlingen})`).join(', ')}.
        ${d.eigen ? ' De groepen staan bij jouw groepen.' : ''}
        ${nieuweLk.length ? `<br>Nieuw leerkracht-account: ${nieuweLk.map(k => `<b>${esc(k.naam)}</b> (${esc(k.email)})`).join(', ')}. Je collega logt in met het eigen wachtwoord.` : ''}
        ${bestLk.length ? `<br>Groepen toegevoegd aan het bestaande account van ${bestLk.map(k => `<b>${esc(k.naam)}</b>`).join(', ')}.` : ''}
        ${d.reservekopie ? `<br><small>Reservekopie van jouw gegevens van vóór het toevoegen: <b>data/${esc(d.reservekopie)}</b></small>` : ''}
        ${d.hernoemd.length ? `<br><br>⚠️ Deze leerlingen hebben een <b>nieuwe inlognaam</b> gekregen, omdat hun oude inlognaam al bestond. Print voor hen nieuwe inlogkaartjes:
          <div class="tabel-wrap"><table><thead><tr><th>Leerling</th><th>Oude inlognaam</th><th>Nieuwe inlognaam</th><th>Wachtwoord</th></tr></thead><tbody>
          ${d.hernoemd.map(h => `<tr><td>${esc(h.naam)}</td><td>${esc(h.oud)}</td><td><span class="code">${esc(h.nieuw)}</span></td><td><span class="code">${esc(h.wachtwoord)}</span></td></tr>`).join('')}</tbody></table></div>` : ''}</div>`);
    } catch (err) {
      knop.disabled = false; uit.innerHTML = `<div class="fout-melding">${esc(err.message)}</div>`;
    }
  };
  app.querySelector('#uitnodigen').onsubmit = async e => {
    e.preventDefault();
    const r = await api('POST', '/api/lk/uitnodigingen', Object.fromEntries(new FormData(e.target)));
    lkCollegas(`<div class="melding">✅ Nieuwe uitnodigingscode: <span class="code" style="font-size:1.2rem">${esc(r.code)}</span>. Je collega vult deze in bij <b>Leerkracht → Account maken</b> op ${esc(location.origin)}.</div>`);
  };
  app.querySelectorAll('[data-intrekken]').forEach(b => b.onclick = async () => {
    await api('DELETE', '/api/lk/uitnodigingen/' + encodeURIComponent(b.dataset.intrekken));
    lkCollegas('<div class="melding">Uitnodiging ingetrokken.</div>');
  });
  app.querySelectorAll('[data-rol]').forEach(b => b.onclick = async () => {
    await api('PATCH', '/api/lk/collegas/' + b.dataset.rol, { beheerder: b.dataset.beheerder === '1' });
    lkCollegas();
  });
  app.querySelectorAll('[data-weg]').forEach(b => b.onclick = async () => {
    if (!await vraagModal(`<h2>${esc(b.dataset.naam)} verwijderen?</h2><p>Het account wordt verwijderd${Number(b.dataset.groepen) ? `, samen met ${b.dataset.groepen} groep(en) en alle leerlingen daarin` : ''}. Dit kan niet ongedaan worden gemaakt.</p>`, 'Verwijderen', 'Annuleren')) return;
    await api('DELETE', '/api/lk/collegas/' + b.dataset.weg);
    lkCollegas(`<div class="melding">🗑️ ${esc(b.dataset.naam)} is verwijderd.</div>`);
  });
}

async function lkLeerdoelen() {
  const d = await api('GET', '/api/lk/leerdoelen');
  app.innerHTML = kopLk('leerdoelen') + `<div class="wrap">
    <h1 style="margin-top:12px">Leerdoelen per planeet</h1>
    <p class="zacht">Leerlingen beginnen op de Aarde. Per planeet maken ze 100 vragen goed (ongeveer 70% zelf invullen, 30% meerkeuze). Daarna doen ze een toets van 10 vragen: alles goed = planeet gehaald. Tussen twee planeten ligt een <b>herhalingsster</b>: 10 gemengde vragen van alle planeten tot dan toe, waarvan er minstens 9 goed moeten zijn. Pas dan gaat de volgende planeet open.</p>
    ${d.planeten.map((p, i) => `<div class="kaart">
      <div class="planeet-kop" style="grid-template-columns:auto 1fr">
        ${planeetSVG(p, 90)}
        <div><span class="pill">Planeet ${i + 1}: ${p.naam}</span><h2 style="margin:6px 0 4px">${esc(p.titel)}</h2><p style="margin:0"><b>Leerdoel:</b> ${esc(p.doel)}</p></div>
      </div>
      <ul class="uitleg-lijst">${p.uitleg.map(u => `<li>${u}</li>`).join('')}</ul>
      <details class="vragen"><summary>Bekijk alle ${p.vragen.length} vragen</summary>
        <div class="tabel-wrap"><table><thead><tr><th>#</th><th>Zin</th><th>Antwoord</th><th>Soort</th><th>Regel</th></tr></thead><tbody>
        ${p.vragen.map((v, k) => `<tr><td>${k + 1}</td><td>${esc(v.zin)} <small class="zacht">(${esc(v.ww)})</small></td><td><b>${esc(v.antwoord)}</b></td>
          <td>${v.type === 'mk' ? `<span class="pill geel" title="${esc(v.opties.join(' / '))}">meerkeuze</span>` : '<span class="pill">invullen</span>'}</td><td><small>${esc(v.regel)}</small></td></tr>`).join('')}
        </tbody></table></div>
      </details>
    </div>`).join('')}
    <h1 style="margin-top:28px">${BT.NAAM}: de Sterrenmissies</h1>
    <p class="zacht">Na Pluto gaan leerlingen wonen op hun eigen planeet ${BT.NAAM}. Vanaf daar vliegen ze op 16 Sterrenmissies in 4 rondes, die steeds moeilijker worden. Werkwoorden komen gemengd voor, met de tijd erbij zoals op de werkbladen: <b>tt</b> = tegenwoordige tijd, <b>vt</b> = verleden tijd, <b>vd</b> = voltooid deelwoord. Per missie: 100 vragen goed, dan een toets van 10 vragen (alles goed). Elke gehaalde missie levert een voorwerp op voor hun planeet. Er is geen uitlegfilm en geen dagstart meer.</p>
    ${d.missies.map((m, i) => `<div class="kaart">
      <div class="planeet-kop" style="grid-template-columns:auto 1fr">
        ${planeetSVG({ naam: '', kleur: m.kleur, kleur2: m.kleur2 }, 80)}
        <div><span class="pill">Ronde ${Math.floor(i / 4) + 1} · missie ${i + 1}: ${esc(m.naam)}</span><h2 style="margin:6px 0 4px">${esc(m.titel)}</h2><p style="margin:0"><b>Leerdoel:</b> ${esc(m.doel)}</p></div>
      </div>
      <details class="vragen"><summary>Bekijk alle ${m.vragen.length} vragen</summary>
        <div class="tabel-wrap"><table><thead><tr><th>#</th><th>Zin</th><th>Antwoord</th><th>Soort</th><th>Regel</th></tr></thead><tbody>
        ${m.vragen.map((v, k) => `<tr><td>${k + 1}</td><td>${esc(v.zin)} <small class="zacht">(${esc(wwHint(v))})</small></td><td><b>${esc([v.antwoord, ...(v.ook || [])].join(' / '))}</b></td>
          <td>${v.type === 'mk' ? `<span class="pill geel" title="${esc(v.opties.join(' / '))}">meerkeuze</span>` : '<span class="pill">invullen</span>'}</td><td><small>${esc(v.regel)}</small></td></tr>`).join('')}
        </tbody></table></div>
      </details>
    </div>`).join('')}
  </div>`;
  koppelLk();
}

// ================= start =================
(async () => {
  try { IK = await api('GET', '/api/ik'); } catch { IK = { rol: null }; }
  route();
})();
