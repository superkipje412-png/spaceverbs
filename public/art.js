// Alle tekeningen van SpaceVerbs als SVG, zodat er geen plaatjes nodig zijn.
(() => {
let uid = 0;
const nid = () => 'g' + (++uid);

function planeetSVG(p, grootte = 120, opSlot = false) {
  const g = nid(), r = 40;
  const k1 = opSlot ? '#475569' : p.kleur, k2 = opSlot ? '#1e293b' : p.kleur2;
  let extra = '';
  switch (p.naam) {
    case 'Aarde':
      extra = `<path d="M25 35 q8 -10 18 -4 q6 6 -2 12 q-8 2 -6 10 q-6 4 -12 -4 q-4 -8 2 -14z" fill="${opSlot ? '#334155' : '#22c55e'}"/>
               <path d="M58 52 q10 -6 16 2 q2 10 -8 14 q-10 0 -8 -16z" fill="${opSlot ? '#334155' : '#16a34a'}"/>
               <path d="M48 22 q6 -4 12 0 q-2 4 -12 0z" fill="#fff" opacity=".7"/>`;
      break;
    case 'Maan': case 'Mars': case 'Pluto':
      extra = `<circle cx="35" cy="38" r="7" fill="#000" opacity=".15"/><circle cx="60" cy="58" r="10" fill="#000" opacity=".13"/>
               <circle cx="62" cy="30" r="4" fill="#000" opacity=".15"/><circle cx="38" cy="64" r="4" fill="#000" opacity=".12"/>`;
      if (p.naam === 'Pluto') extra += `<path d="M50 64 l-10 -10 a6 6 0 0 1 10 -7 a6 6 0 0 1 10 7z" fill="#fff" opacity=".55"/>`;
      break;
    case 'Jupiter': case 'Neptunus': case 'Venus':
      extra = `<path d="M12 38 Q50 30 88 38" stroke="${k2}" stroke-width="6" fill="none" opacity=".7"/>
               <path d="M11 54 Q50 62 89 54" stroke="#fff" stroke-width="4" fill="none" opacity=".35"/>
               <path d="M16 68 Q50 74 84 68" stroke="${k2}" stroke-width="5" fill="none" opacity=".6"/>`;
      if (p.naam === 'Jupiter') extra += `<ellipse cx="62" cy="58" rx="8" ry="5" fill="#b91c1c" opacity=".7"/>`;
      break;
  }
  const ring = (p.naam === 'Saturnus' || p.naam === 'Uranus')
    ? `<ellipse cx="50" cy="50" rx="56" ry="13" fill="none" stroke="${opSlot ? '#64748b' : '#fde68a'}" stroke-width="5" opacity=".85" transform="rotate(${p.naam === 'Uranus' ? 70 : -15} 50 50)"/>` : '';
  const ringAchter = ring ? ring.replace('opacity=".85"', 'opacity=".5"') : '';
  return `<svg viewBox="-12 -12 124 124" width="${grootte}" height="${grootte}" aria-hidden="true">
    <defs><radialGradient id="${g}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${k1}"/><stop offset="1" stop-color="${k2}"/></radialGradient>
    <clipPath id="${g}c"><circle cx="50" cy="50" r="${r}"/></clipPath></defs>
    ${ringAchter}
    <circle cx="50" cy="50" r="${r}" fill="url(#${g})"/>
    <g clip-path="url(#${g}c)">${extra}<circle cx="70" cy="70" r="${r}" fill="#000" opacity=".18"/></g>
    <circle cx="36" cy="32" r="8" fill="#fff" opacity=".25"/>
    ${ring ? `<path d="${p.naam === 'Saturnus' ? 'M-4 62 Q50 82 104 38' : 'M46 -4 Q56 50 54 104'}" stroke="${opSlot ? '#64748b' : '#fde68a'}" stroke-width="5" fill="none" opacity=".9"/>` : ''}
  </svg>`;
}

function blobSVG(blob, grootte = 120) {
  const b = blob || { kleur: '#22c55e', ogen: 2, accessoires: [] };
  const draagt = new Set(Array.isArray(b.accessoires) ? b.accessoires : b.accessoire ? [b.accessoire] : []);
  const k = b.kleur;
  const ogen = { 1: [[50, 46, 11]], 2: [[39, 46, 8], [61, 46, 8]], 3: [[34, 48, 7], [50, 40, 7], [66, 48, 7]] }[b.ogen] || [[39, 46, 8], [61, 46, 8]];
  const oog = ([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * .25}" cy="${y + r * .15}" r="${r * .5}" fill="#1e1b4b"/><circle cx="${x + r * .45}" cy="${y - r * .2}" r="${r * .18}" fill="#fff"/>`;
  const acc = {
    antenne: `<path d="M40 22 Q36 8 30 6 M60 22 Q64 8 70 6" stroke="${k}" stroke-width="3" fill="none"/><circle cx="30" cy="6" r="4" fill="#facc15"/><circle cx="70" cy="6" r="4" fill="#facc15"/>`,
    helm: `<circle cx="50" cy="52" r="42" fill="#bae6fd" opacity=".25" stroke="#e0f2fe" stroke-width="3"/><path d="M24 28 Q30 18 40 16" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>`,
    // de zonnebril heeft net zoveel glazen als de blob ogen heeft
    bril: (() => {
      const glazen = ogen.map(([x, y, r]) => ({ x: x - r - 3, y: y - r + 1, b: 2 * r + 6, h: 2 * r - 1 }));
      const bruggen = glazen.slice(1).map((g, i) => {
        const v = glazen[i];
        return `<path d="M${v.x + v.b} ${v.y + v.h / 2} L${g.x} ${g.y + g.h / 2}" stroke="#0f172a" stroke-width="3"/>`;
      }).join('');
      const zijkant = `<path d="M${glazen[0].x} ${glazen[0].y + 3} l-8 -3 M${glazen.at(-1).x + glazen.at(-1).b} ${glazen.at(-1).y + 3} l8 -3" stroke="#0f172a" stroke-width="3"/>`;
      return zijkant + bruggen + glazen.map(g => `<rect x="${g.x}" y="${g.y}" width="${g.b}" height="${g.h}" rx="5" fill="#0f172a"/><path d="M${g.x + 3} ${g.y + 3} l5 0" stroke="#fff" stroke-width="2" opacity=".6"/>`).join('');
    })(),
    koptelefoon: `<path d="M18 50 Q18 14 50 14 Q82 14 82 50" stroke="#334155" stroke-width="5" fill="none"/><rect x="11" y="44" width="12" height="20" rx="5" fill="#ef4444"/><rect x="77" y="44" width="12" height="20" rx="5" fill="#ef4444"/>`,
    cape: `<path d="M24 60 Q10 90 20 98 L80 98 Q90 90 76 60z" fill="#dc2626" opacity=".95"/>`,
    ring: `<ellipse cx="50" cy="76" rx="44" ry="9" fill="none" stroke="#fde68a" stroke-width="4"/>`,
    jetpack: `<rect x="6" y="50" width="12" height="28" rx="4" fill="#94a3b8"/><path d="M8 78 l4 14 l4 -14z" fill="#f97316"/><rect x="82" y="50" width="12" height="28" rx="4" fill="#94a3b8"/><path d="M84 78 l4 14 l4 -14z" fill="#f97316"/>`,
    ster: `<path d="M88 30 L88 84" stroke="#a16207" stroke-width="3"/><path d="M88 16 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1z" fill="#facc15"/>`,
    kroon: `<path d="M32 22 L36 6 L44 16 L50 2 L56 16 L64 6 L68 22z" fill="#facc15" stroke="#ca8a04" stroke-width="2"/><circle cx="50" cy="14" r="2.5" fill="#ef4444"/>`
  };
  // volgorde van tekenen: achter de blob, dan ervoor (de helm als laatste, als een bel over alles heen)
  const laag = ids => ids.filter(id => draagt.has(id)).map(id => acc[id]).join('');
  const achter = laag(['cape', 'jetpack']);
  const voor = laag(['ring', 'bril', 'koptelefoon', 'antenne', 'kroon', 'ster', 'helm']);
  return `<svg viewBox="0 0 100 100" width="${grootte}" height="${grootte}" class="blob" aria-hidden="true">
    ${achter}
    <path d="M50 18 C72 18 86 34 86 56 C86 78 74 90 50 90 C26 90 14 78 14 56 C14 34 28 18 50 18z" fill="${k}"/>
    <path d="M50 18 C72 18 86 34 86 56 C86 78 74 90 50 90" fill="#000" opacity=".12"/>
    <ellipse cx="34" cy="32" rx="8" ry="5" fill="#fff" opacity=".35" transform="rotate(-30 34 32)"/>
    <ellipse cx="30" cy="60" rx="6" ry="4" fill="#f472b6" opacity=".5"/><ellipse cx="70" cy="60" rx="6" ry="4" fill="#f472b6" opacity=".5"/>
    ${ogen.map(oog).join('')}
    <path d="M40 64 Q50 74 60 64" stroke="#1e1b4b" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    ${voor}
  </svg>`;
}

function alienSVG(d, grootte = 110) {
  const open = d.open !== false;
  const k = open ? d.kleur : '#1e293b';
  const lijn = open ? '#1e1b4b' : '#0f172a';
  const oog = (x, y, r = 6) => open ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 1}" cy="${y + 1}" r="${r / 2}" fill="#1e1b4b"/>` : '';
  const mond = open ? `<path d="M44 66 Q50 71 56 66" stroke="${lijn}" stroke-width="2.5" fill="none" stroke-linecap="round"/>` : '';
  const lijf = (rx = 26, ry = 22, cy = 60) => `<ellipse cx="50" cy="${cy}" rx="${rx}" ry="${ry}" fill="${k}"/>`;
  let s = '';
  switch (d.soort) {
    case 'slak': s = `<path d="M14 80 Q50 70 86 80 Q86 88 14 88z" fill="${k}"/><circle cx="58" cy="60" r="20" fill="${open ? '#fde68a' : k}" stroke="${open ? '#d97706' : k}" stroke-width="3"/><path d="M58 60 m-8 0 a8 8 0 1 0 8 -8" stroke="${open ? '#d97706' : k}" stroke-width="3" fill="none"/><path d="M24 78 L20 52 M30 76 L32 50" stroke="${k}" stroke-width="3"/>${oog(20, 50, 5)}${oog(32, 48, 5)}`; break;
    case 'vlieg': s = `<ellipse cx="30" cy="44" rx="18" ry="12" fill="${open ? '#e0f2fe' : k}" opacity=".85"/><ellipse cx="70" cy="44" rx="18" ry="12" fill="${open ? '#e0f2fe' : k}" opacity=".85"/>${lijf(18, 22)}<path d="M36 62 h28 M36 70 h28" stroke="${open ? '#1e1b4b' : k}" stroke-width="4" opacity=".4"/>${oog(43, 52)}${oog(57, 52)}`; break;
    case 'krab': s = `<path d="M22 56 Q8 40 18 30 Q24 38 28 34 M78 56 Q92 40 82 30 Q76 38 72 34" stroke="${k}" stroke-width="7" fill="none" stroke-linecap="round"/>${lijf(30, 18, 64)}<path d="M26 74 l-8 10 M34 78 l-4 10 M74 74 l8 10 M66 78 l4 10" stroke="${k}" stroke-width="4"/><path d="M42 50 v-12 M58 50 v-12" stroke="${k}" stroke-width="3"/>${oog(42, 38, 5)}${oog(58, 38, 5)}`; break;
    case 'kat': s = `${lijf(26, 26)}<path d="M28 44 L26 22 L44 36z M72 44 L74 22 L56 36z" fill="${k}"/>${oog(40, 54, 7)}${oog(60, 54, 7)}<path d="M30 66 h-14 M30 70 h-12 M70 66 h14 M70 70 h12" stroke="${open ? '#fff' : k}" stroke-width="1.5"/>`; break;
    case 'kikker': s = `${lijf(30, 22, 64)}<circle cx="36" cy="42" r="11" fill="${k}"/><circle cx="64" cy="42" r="11" fill="${k}"/>${oog(36, 42, 7)}${oog(64, 42, 7)}<path d="M36 70 Q50 80 64 70" stroke="${lijn}" stroke-width="3" fill="none"/>`; break;
    case 'vis': s = `<path d="M74 60 L94 44 L94 76z" fill="${k}"/>${lijf(32, 20)}<path d="M44 42 Q54 30 62 42" fill="${k}"/>${oog(34, 56, 7)}<path d="M50 52 q6 8 0 16 M58 52 q6 8 0 16" stroke="#fff" stroke-width="2" fill="none" opacity="${open ? .5 : 0}"/>`; break;
    case 'worm': s = `<circle cx="22" cy="72" r="12" fill="${k}"/><circle cx="38" cy="66" r="13" fill="${k}"/><circle cx="54" cy="70" r="13" fill="${k}"/><circle cx="68" cy="58" r="15" fill="${k}"/>${oog(64, 54, 5)}${oog(75, 54, 5)}<path d="M62 30 Q66 40 68 44 M76 30 Q74 40 72 44" stroke="${k}" stroke-width="3"/><circle cx="62" cy="30" r="3" fill="${k}"/><circle cx="76" cy="30" r="3" fill="${k}"/>`; break;
    case 'octo': s = `<circle cx="50" cy="44" r="26" fill="${k}"/>${[22, 34, 46, 58, 70].map((x, i) => `<path d="M${x + 4} 62 Q${x - 6 + i * 2} 78 ${x + 2} 92" stroke="${k}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}${oog(40, 42, 7)}${oog(60, 42, 7)}`; break;
    case 'spin': s = `${[0, 1, 2, 3].map(i => `<path d="M40 ${54 + i * 6} Q${18 - i * 2} ${40 + i * 10} ${12 + i * 2} ${70 + i * 6} M60 ${54 + i * 6} Q${82 + i * 2} ${40 + i * 10} ${88 - i * 2} ${70 + i * 6}" stroke="${k}" stroke-width="3.5" fill="none"/>`).join('')}${lijf(20, 20)}${oog(43, 56, 5)}${oog(57, 56, 5)}${oog(50, 46, 4)}`; break;
    case 'pluis': s = `${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return `<circle cx="${50 + Math.cos(a) * 26}" cy="${58 + Math.sin(a) * 24}" r="9" fill="${k}"/>`; }).join('')}<circle cx="50" cy="58" r="26" fill="${k}"/>${oog(42, 56, 7)}${oog(58, 56, 7)}`; break;
    case 'beer': s = `<circle cx="30" cy="36" r="10" fill="${k}"/><circle cx="70" cy="36" r="10" fill="${k}"/>${lijf(28, 28)}<ellipse cx="50" cy="66" rx="12" ry="9" fill="#fff" opacity="${open ? .35 : 0}"/>${oog(40, 52, 5)}${oog(60, 52, 5)}<circle cx="50" cy="62" r="3" fill="${lijn}"/>`; break;
    case 'kwal': s = `<path d="M22 54 Q22 24 50 24 Q78 24 78 54z" fill="${k}" opacity=".9"/>${[28, 38, 50, 62, 72].map(x => `<path d="M${x} 54 q-5 10 0 20 q5 10 0 18" stroke="${k}" stroke-width="3" fill="none"/>`).join('')}${oog(42, 42, 5)}${oog(58, 42, 5)}`; break;
    case 'kever': s = `<circle cx="50" cy="34" r="12" fill="${open ? '#1e1b4b' : k}"/>${lijf(26, 26, 62)}<path d="M50 36 V88" stroke="${lijn}" stroke-width="2" opacity=".5"/>${open ? '<circle cx="38" cy="58" r="5" fill="#1e1b4b" opacity=".5"/><circle cx="62" cy="58" r="5" fill="#1e1b4b" opacity=".5"/><circle cx="40" cy="74" r="4" fill="#1e1b4b" opacity=".5"/><circle cx="60" cy="74" r="4" fill="#1e1b4b" opacity=".5"/>' : ''}${oog(45, 32, 4)}${oog(55, 32, 4)}`; break;
    case 'uil': s = `${lijf(26, 30)}<path d="M28 36 L32 22 L42 32z M72 36 L68 22 L58 32z" fill="${k}"/>${oog(40, 48, 10)}${oog(60, 48, 10)}<path d="M46 60 l4 6 l4 -6z" fill="${open ? '#f97316' : k}"/>`; break;
    case 'haas': s = `<ellipse cx="38" cy="22" rx="7" ry="20" fill="${k}"/><ellipse cx="62" cy="22" rx="7" ry="20" fill="${k}"/>${lijf(26, 26)}${oog(41, 54, 6)}${oog(59, 54, 6)}<path d="M47 64 h6" stroke="${lijn}" stroke-width="3"/>`; break;
    case 'olifant': s = `<circle cx="24" cy="50" r="16" fill="${k}"/><circle cx="76" cy="50" r="16" fill="${k}"/>${lijf(26, 26, 56)}<path d="M50 64 Q50 86 62 88" stroke="${k}" stroke-width="10" fill="none" stroke-linecap="round"/>${oog(41, 50, 5)}${oog(59, 50, 5)}`; break;
    default: s = `${lijf()}${oog(42, 56)}${oog(58, 56)}`;
  }
  const extraMond = ['vlieg', 'kat', 'pluis', 'kwal', 'haas', 'octo', 'spin'].includes(d.soort) ? mond : '';
  const vraag = open ? '' : `<text x="50" y="62" text-anchor="middle" font-size="30" font-weight="700" fill="#64748b" font-family="inherit">?</text>`;
  return `<svg viewBox="0 0 100 100" width="${grootte}" height="${grootte}" aria-hidden="true">${s}${extraMond}${vraag}</svg>`;
}

function sterrenbeeldSVG(kaart, grootte = 260) {
  const gekocht = new Set(kaart.gekocht);
  const lijnen = kaart.lijnen.map(([a, b]) => {
    const [x1, y1] = kaart.sterren[a], [x2, y2] = kaart.sterren[b];
    const aan = gekocht.has(a) && gekocht.has(b);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${aan ? '#fde68a' : '#475569'}" stroke-width="${aan ? 1.6 : 0.8}" stroke-dasharray="${aan ? '' : '2 2'}" ${kaart.vol ? 'class="lijn-aan"' : ''}/>`;
  }).join('');
  const sterren = kaart.sterren.map(([x, y], i) => {
    const heb = gekocht.has(i);
    return `<g class="ster ${heb ? 'heb' : 'koop'}" data-beeld="${kaart.id}" data-nr="${i}" tabindex="${heb || !kaart.open ? -1 : 0}" role="button" aria-label="${heb ? 'Ster gekocht' : 'Koop ster voor ' + kaart.prijs + ' munten'}">
      <circle cx="${x}" cy="${y}" r="8" fill="transparent"/>
      ${heb ? `<circle cx="${x}" cy="${y}" r="6" fill="#facc15" opacity=".25"/><path d="M${x} ${y - 5} l1.5 3.4 3.6 .4 -2.7 2.4 .8 3.6 -3.2 -1.9 -3.2 1.9 .8 -3.6 -2.7 -2.4 3.6 -.4z" fill="#fde047"/>`
        : `<circle cx="${x}" cy="${y}" r="3.2" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="1.5 1"/>`}
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 100 100" width="${grootte}" height="${grootte}" class="sterrenbeeld">${lijnen}${sterren}</svg>`;
}

function herhalingsSterSVG(grootte = 84, status = 'huidig') {
  const g = nid();
  const dicht = status === 'slot';
  const k1 = dicht ? '#64748b' : '#fde047', k2 = dicht ? '#334155' : '#f59e0b';
  return `<svg viewBox="0 0 100 100" width="${grootte}" height="${grootte}" aria-hidden="true">
    <defs><radialGradient id="${g}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="${k1}"/><stop offset="1" stop-color="${k2}"/></radialGradient></defs>
    ${dicht ? '' : '<circle cx="50" cy="52" r="44" fill="#facc15" opacity=".15"/>'}
    <path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36z" fill="url(#${g})" stroke="${dicht ? '#1e293b' : '#b45309'}" stroke-width="3" stroke-linejoin="round"/>
    ${dicht ? '<text x="50" y="62" text-anchor="middle" font-size="22">🔒</text>'
      : status === 'klaar' ? '<path d="M37 52 l9 9 l17 -19" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<circle cx="42" cy="50" r="4" fill="#422006"/><circle cx="58" cy="50" r="4" fill="#422006"/><path d="M43 60 Q50 66 57 60" stroke="#422006" stroke-width="3" fill="none" stroke-linecap="round"/>'}
  </svg>`;
}

function munt(grootte = 22) {
  return `<svg viewBox="0 0 24 24" width="${grootte}" height="${grootte}" aria-hidden="true" class="munt-ico"><circle cx="12" cy="12" r="10" fill="#facc15" stroke="#ca8a04" stroke-width="2"/><path d="M12 6.5l1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 14.7l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#fef9c3"/></svg>`;
}

function raketSVG(grootte = 48) {
  return `<svg viewBox="0 0 64 64" width="${grootte}" height="${grootte}" aria-hidden="true" class="raket"><path d="M32 4 C44 14 46 30 42 44 H22 C18 30 20 14 32 4z" fill="#f1f5f9"/><circle cx="32" cy="24" r="6" fill="#38bdf8" stroke="#0f172a" stroke-width="2"/><path d="M22 36 L12 50 L22 46z M42 36 L52 50 L42 46z" fill="#ef4444"/><path d="M26 44 h12 l-6 14z" fill="#f97316" class="vlam"/></svg>`;
}

// ---------- Blobtopia ----------
// Een samengesteld huis. viewBox 0 0 140 150, de onderkant (stoep) ligt op y = 150.
function huisSVG(h, grootte = 140) {
  const H = { muur: '#fef3c7', dak: 'punt', dakkleur: '#dc2626', deur: '#92400e', ramen: 'vierkant', schoorsteen: true, ...(h || {}) };
  const g = nid();
  const raam = (x, y) => {
    const glas = `url(#${g}glas)`;
    if (H.ramen === 'rond') return `<circle cx="${x + 11}" cy="${y + 11}" r="12.5" fill="#fff"/><circle cx="${x + 11}" cy="${y + 11}" r="10" fill="${glas}"/>
      <path d="M${x + 11} ${y + 1} v20 M${x + 1} ${y + 11} h20" stroke="#fff" stroke-width="2.2"/><path d="M${x + 4} ${y + 7} q3 -4 8 -5" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`;
    if (H.ramen === 'boog') return `<path d="M${x - 2} ${y + 25} V${y + 9} a13 13 0 0 1 26 0 V${y + 25}z" fill="#fff"/><path d="M${x + 1} ${y + 23} V${y + 10} a10 10 0 0 1 20 0 V${y + 23}z" fill="${glas}"/>
      <path d="M${x + 11} ${y} v23" stroke="#fff" stroke-width="2.2"/><rect x="${x - 4}" y="${y + 23}" width="30" height="4" rx="2" fill="#a8a29e"/>`;
    return `<rect x="${x - 2}" y="${y - 2}" width="26" height="26" rx="3" fill="#fff"/><rect x="${x + 1}" y="${y + 1}" width="20" height="20" rx="1.5" fill="${glas}"/>
      <path d="M${x + 11} ${y + 1} v20 M${x + 1} ${y + 11} h20" stroke="#fff" stroke-width="2.2"/><rect x="${x - 4}" y="${y + 23}" width="30" height="4" rx="2" fill="#a8a29e"/>
      <path d="M${x + 1} ${y + 1} h8 l-8 9z" fill="#fff" opacity=".35"/>`;
  };
  const pannen = (x1, x2, y1, y2) => Array.from({ length: 4 }, (_, i) => {
    const t = (i + 1) / 5, y = y1 + (y2 - y1) * t;
    return `<path d="M${70 - (70 - x1) * t} ${y} L${70 + (x2 - 70) * t} ${y}" stroke="#000" stroke-opacity=".18" stroke-width="1.5"/>`;
  }).join('');
  const dak = {
    punt: `<path d="M6 66 L70 12 L134 66 Q70 72 6 66z" fill="${H.dakkleur}"/>${pannen(6, 134, 12, 66)}
      <path d="M6 66 L70 12 L134 66" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="3" stroke-linejoin="round"/>
      <path d="M70 12 L134 66 Q102 70 70 70z" fill="#000" opacity=".12"/><circle cx="70" cy="40" r="7" fill="#fff" stroke="#000" stroke-opacity=".2"/><circle cx="70" cy="40" r="4.5" fill="#bae6fd"/>`,
    plat: `<rect x="12" y="54" width="116" height="12" rx="3" fill="${H.dakkleur}"/><rect x="12" y="54" width="116" height="4" rx="2" fill="#fff" opacity=".3"/>
      <path d="M16 54 v-12 M124 54 v-12 M16 44 h108" stroke="${H.dakkleur}" stroke-width="3"/>${[30, 48, 66, 84, 102].map(x => `<path d="M${x} 54 v-10" stroke="${H.dakkleur}" stroke-width="2"/>`).join('')}
      <circle cx="34" cy="38" r="7" fill="#22c55e"/><circle cx="104" cy="38" r="8" fill="#16a34a"/><text x="34" y="42" font-size="9" text-anchor="middle">🌼</text>`,
    koepel: `<path d="M18 68 a52 50 0 0 1 104 0z" fill="${H.dakkleur}"/>
      ${[38, 54, 70, 86, 102].map(x => `<path d="M70 18 Q${70 + (x - 70) * 1.2} 40 ${x} 68" stroke="#fff" stroke-opacity=".22" stroke-width="2" fill="none"/>`).join('')}
      <path d="M18 68 a52 50 0 0 1 104 0" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="3"/><path d="M70 18 v-10" stroke="#78716c" stroke-width="3"/><circle cx="70" cy="7" r="5" fill="#facc15"/>`,
    toren: `<path d="M8 66 L62 28 L116 66 Q62 72 8 66z" fill="${H.dakkleur}"/>${pannen(8, 116, 28, 66)}
      <rect x="92" y="22" width="34" height="58" rx="2" fill="url(#${g}muur)"/><rect x="101" y="38" width="16" height="18" rx="8" fill="url(#${g}glas)" stroke="#fff" stroke-width="2.5"/>
      <path d="M86 24 L109 -2 L132 24z" fill="${H.dakkleur}"/><path d="M109 -2 L132 24 L109 24z" fill="#000" opacity=".15"/>
      <path d="M109 -2 v-14" stroke="#57534e" stroke-width="2"/><path d="M109 -16 l14 4 l-14 4z" fill="#facc15"/>`
  }[H.dak] || '';
  const schoorsteen = H.schoorsteen && H.dak !== 'toren' ? `<g><rect x="94" y="${H.dak === 'plat' ? 24 : 20}" width="16" height="${H.dak === 'plat' ? 30 : 34}" fill="#b45309"/>
      <path d="M94 30 h16 M94 38 h16 M102 22 v8 M98 30 v8 M106 38 v8" stroke="#7c2d12" stroke-width="1.3" opacity=".6"/>
      <rect x="91" y="${H.dak === 'plat' ? 20 : 16}" width="22" height="6" rx="2" fill="#78350f"/>
      <circle class="rook" cx="104" cy="8" r="6" fill="#f1f5f9" opacity=".75"/><circle class="rook r2" cx="112" cy="-2" r="5" fill="#f1f5f9" opacity=".55"/></g>` : '';
  return `<svg viewBox="-6 -20 152 172" width="${grootte}" height="${grootte * 172 / 152}" aria-hidden="true" overflow="visible">
    <defs>
      <linearGradient id="${g}muur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${H.muur}"/><stop offset="1" stop-color="${H.muur}" stop-opacity=".82"/></linearGradient>
      <linearGradient id="${g}glas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fef9c3"/><stop offset="1" stop-color="#fbbf24"/></linearGradient>
    </defs>
    ${schoorsteen}
    <rect x="18" y="62" width="104" height="80" rx="2" fill="url(#${g}muur)"/>
    <rect x="18" y="62" width="104" height="80" rx="2" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2"/>
    <rect x="96" y="62" width="26" height="80" fill="#000" opacity=".06"/>
    <rect x="14" y="134" width="112" height="10" rx="3" fill="#a8a29e"/><path d="M30 134 v10 M50 134 v10 M70 134 v10 M90 134 v10 M110 134 v10" stroke="#78716c" stroke-width="1" opacity=".6"/>
    ${dak}
    ${raam(28, 80)}${raam(90, 80)}
    <path d="M56 142 V112 a14 14 0 0 1 28 0 V142z" fill="#fff" opacity=".9"/>
    <path d="M59 142 V113 a11 11 0 0 1 22 0 V142z" fill="${H.deur}"/>
    <path d="M59 124 h22" stroke="#000" stroke-opacity=".15" stroke-width="2"/><circle cx="64" cy="114" r="3" fill="#bae6fd" opacity=".9"/><circle cx="76" cy="130" r="2.5" fill="#facc15"/>
    <rect x="52" y="142" width="36" height="6" rx="2" fill="#d6d3d1"/>
    <g><rect x="22" y="128" width="14" height="10" rx="2" fill="#c2410c"/><circle cx="25" cy="124" r="5" fill="#22c55e"/><circle cx="33" cy="123" r="5" fill="#16a34a"/><circle cx="29" cy="119" r="3.5" fill="#f472b6"/></g>
    <g><rect x="104" y="128" width="14" height="10" rx="2" fill="#c2410c"/><circle cx="107" cy="124" r="5" fill="#16a34a"/><circle cx="115" cy="123" r="5" fill="#22c55e"/><circle cx="111" cy="119" r="3.5" fill="#facc15"/></g>
  </svg>`;
}

// Een schattig ruimtehuisdier met een hoofdkleur, een tweede kleur en een patroon. viewBox 0 0 100 100.
function petSVG({ soort = 'kat', kleur = '#f97316', kleur2 = '#fde68a', patroon = 'geen' } = {}, grootte = 100) {
  const g = nid();
  const oog = (x, y, r = 7) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.12}" fill="#1e1b4b"/><circle cx="${x + r * .35}" cy="${y - r * .4}" r="${r * .38}" fill="#fff"/><circle cx="${x - r * .3}" cy="${y + r * .35}" r="${r * .18}" fill="#fff"/>`;
  const wangen = (y, a = 26, b = 74) => `<ellipse cx="${a}" cy="${y}" rx="6" ry="3.5" fill="#f472b6" opacity=".55"/><ellipse cx="${b}" cy="${y}" rx="6" ry="3.5" fill="#f472b6" opacity=".55"/>`;
  const mond = (y) => `<path d="M44 ${y} q3 3.5 6 0 q3 3.5 6 0" stroke="#1e1b4b" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  // per soort: achter (oren/staart), lijf (vorm die het patroon krijgt), voor (buik, gezicht)
  const vormen = {
    kat: { achter: `<path d="M20 40 L22 10 L42 28z M80 40 L78 10 L58 28z" fill="${kleur}"/><path d="M25 32 L26 17 L36 27z M75 32 L74 17 L64 27z" fill="${kleur2}"/><path d="M82 80 q18 -4 12 -26" stroke="${kleur}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
      lijf: 'M50 24 C76 24 86 40 86 58 C86 82 70 94 50 94 C30 94 14 82 14 58 C14 40 24 24 50 24z',
      voor: `<ellipse cx="50" cy="78" rx="20" ry="14" fill="${kleur2}"/>${oog(37, 52)}${oog(63, 52)}<path d="M47 61 l3 3 l3 -3z" fill="#f472b6"/>${mond(64)}${wangen(64)}<path d="M18 60 h12 M18 66 h12 M82 60 h-12 M82 66 h-12" stroke="#1e1b4b" stroke-width="1.3" opacity=".5"/>` },
    beer: { achter: `<circle cx="24" cy="28" r="13" fill="${kleur}"/><circle cx="76" cy="28" r="13" fill="${kleur}"/><circle cx="24" cy="28" r="7" fill="${kleur2}"/><circle cx="76" cy="28" r="7" fill="${kleur2}"/>`,
      lijf: 'M50 22 C78 22 88 42 88 60 C88 84 70 95 50 95 C30 95 12 84 12 60 C12 42 22 22 50 22z',
      voor: `<ellipse cx="50" cy="66" rx="16" ry="12" fill="${kleur2}"/>${oog(35, 50, 6)}${oog(65, 50, 6)}<ellipse cx="50" cy="61" rx="5" ry="3.5" fill="#1e1b4b"/>${mond(67)}${wangen(62, 22, 78)}` },
    haas: { achter: `<ellipse cx="36" cy="16" rx="9" ry="24" fill="${kleur}" transform="rotate(-10 36 16)"/><ellipse cx="64" cy="16" rx="9" ry="24" fill="${kleur}" transform="rotate(10 64 16)"/>
        <ellipse cx="36" cy="18" rx="4.5" ry="17" fill="${kleur2}" transform="rotate(-10 36 18)"/><ellipse cx="64" cy="18" rx="4.5" ry="17" fill="${kleur2}" transform="rotate(10 64 18)"/><circle cx="84" cy="82" r="9" fill="${kleur2}"/>`,
      lijf: 'M50 32 C74 32 84 48 84 64 C84 84 70 95 50 95 C30 95 16 84 16 64 C16 48 26 32 50 32z',
      voor: `${oog(38, 58, 6)}${oog(62, 58, 6)}<ellipse cx="50" cy="67" rx="3.5" ry="2.5" fill="#f472b6"/>${mond(70)}<path d="M47 73 h6 v5 h-6z" fill="#fff"/>${wangen(70, 26, 74)}` },
    uil: { achter: `<path d="M22 28 L28 10 L40 24z M78 28 L72 10 L60 24z" fill="${kleur}"/><path d="M14 56 q-8 18 6 30 q4 -16 -6 -30z M86 56 q8 18 -6 30 q-4 -16 6 -30z" fill="${kleur2}"/>`,
      lijf: 'M50 18 C76 18 84 38 84 58 C84 84 68 95 50 95 C32 95 16 84 16 58 C16 38 24 18 50 18z',
      voor: `<circle cx="36" cy="48" r="13" fill="${kleur2}"/><circle cx="64" cy="48" r="13" fill="${kleur2}"/>${oog(36, 48, 8)}${oog(64, 48, 8)}<path d="M45 58 l5 8 l5 -8z" fill="#f97316"/>
        <path d="M36 74 q4 4 8 0 M50 80 q4 4 8 0 M56 72 q4 4 8 0" stroke="${kleur2}" stroke-width="2.5" fill="none"/><path d="M40 95 v4 M46 95 v4 M54 95 v4 M60 95 v4" stroke="#f97316" stroke-width="3"/>` },
    kikker: { achter: `<circle cx="30" cy="34" r="15" fill="${kleur}"/><circle cx="70" cy="34" r="15" fill="${kleur}"/>`,
      lijf: 'M50 34 C82 34 92 54 92 68 C92 86 72 95 50 95 C28 95 8 86 8 68 C8 54 18 34 50 34z',
      voor: `<circle cx="30" cy="34" r="10" fill="#fff"/><circle cx="70" cy="34" r="10" fill="#fff"/>${oog(30, 35, 6)}${oog(70, 35, 6)}<ellipse cx="50" cy="80" rx="24" ry="12" fill="${kleur2}"/>
        <path d="M30 62 q20 14 40 0" stroke="#1e1b4b" stroke-width="2.5" fill="none" stroke-linecap="round"/>${wangen(60, 20, 80)}` },
    octo: { achter: `${[18, 32, 46, 60, 74].map((x, i) => `<path d="M${x + 4} 66 q${i % 2 ? 8 : -8} 14 ${i % 2 ? -2 : 2} 26 q-2 4 4 2" stroke="${kleur}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}`,
      lijf: 'M50 12 C78 12 88 34 88 52 C88 66 76 74 50 74 C24 74 12 66 12 52 C12 34 22 12 50 12z',
      voor: `${oog(38, 48, 7)}${oog(62, 48, 7)}${mond(58)}${wangen(58, 24, 76)}<circle cx="34" cy="26" r="4" fill="${kleur2}"/><circle cx="62" cy="22" r="5" fill="${kleur2}"/><circle cx="74" cy="34" r="3" fill="${kleur2}"/>` },
    pluis: { achter: `${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return `<circle cx="${50 + Math.cos(a) * 34}" cy="${58 + Math.sin(a) * 32}" r="11" fill="${kleur}"/>`; }).join('')}<path d="M48 18 q-6 -10 4 -12 q-2 6 6 4 q-4 6 -10 8z" fill="${kleur2}"/>`,
      lijf: 'M50 24 C74 24 84 40 84 58 C84 78 70 90 50 90 C30 90 16 78 16 58 C16 40 26 24 50 24z',
      voor: `${oog(38, 54, 8)}${oog(62, 54, 8)}${mond(66)}${wangen(66, 24, 76)}<ellipse cx="38" cy="94" rx="7" ry="4" fill="${kleur2}"/><ellipse cx="62" cy="94" rx="7" ry="4" fill="${kleur2}"/>` },
    olifant: { achter: `<ellipse cx="18" cy="50" rx="17" ry="20" fill="${kleur}"/><ellipse cx="82" cy="50" rx="17" ry="20" fill="${kleur}"/><ellipse cx="20" cy="50" rx="10" ry="13" fill="${kleur2}"/><ellipse cx="80" cy="50" rx="10" ry="13" fill="${kleur2}"/>`,
      lijf: 'M50 24 C74 24 80 42 80 58 C80 80 68 94 50 94 C32 94 20 80 20 58 C20 42 26 24 50 24z',
      voor: `${oog(39, 50, 6)}${oog(61, 50, 6)}<path d="M50 58 Q50 80 62 82" stroke="${kleur}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M50 60 Q51 76 60 79" stroke="#000" stroke-opacity=".12" stroke-width="3" fill="none"/>${wangen(62, 30, 70)}
        <path d="M38 64 q-4 6 0 10 M62 64 q2 2 2 4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>` }
  };
  const v = vormen[soort] || vormen.kat;
  const patronen = {
    stippen: [[30, 40, 6], [62, 34, 5], [74, 62, 7], [24, 70, 5], [52, 86, 5], [40, 30, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${kleur2}" opacity=".85"/>`).join(''),
    strepen: [20, 34, 66, 80].map(x => `<path d="M${x} 10 q${x < 50 ? 6 : -6} 45 0 90" stroke="${kleur2}" stroke-width="5" fill="none" opacity=".75"/>`).join(''),
    sterren: [[28, 38], [70, 34], [78, 68], [24, 72]].map(([x, y]) => `<path d="M${x} ${y - 6} l1.8 4 4.4 .5 -3.3 3 1 4.3 -3.9 -2.3 -3.9 2.3 1 -4.3 -3.3 -3 4.4 -.5z" fill="${kleur2}"/>`).join('')
  };
  return `<svg viewBox="0 0 100 100" width="${grootte}" height="${grootte}" aria-hidden="true" overflow="visible">
    <defs><clipPath id="${g}"><path d="${v.lijf}"/></clipPath>
      <radialGradient id="${g}l" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></radialGradient></defs>
    ${v.achter}
    <path d="${v.lijf}" fill="${kleur}"/>
    <g clip-path="url(#${g})">${patronen[patroon] || ''}<path d="${v.lijf}" fill="url(#${g}l)"/></g>
    ${v.voor}
  </svg>`;
}

// De eigen planeet, rond en zwevend in de ruimte. Alles wat het kind verdiend heeft, staat rondom op de planeet.
// Elk voorwerp heeft een vaste hoek (0 = bovenop, met de klok mee). viewBox 0 0 640 640.
const BT_HOEK = { tuin: 42, vlag: 64, kasteel: 86, sterrenwacht: 108, vijver: 130, snoepwinkel: 152, reuzenrad: 174, moestuin: 196,
  hut: 218, vulkaan: 240, toren: 262, school: 284, boom: 306, huis: -34 };
function blobtopiaSVG({ kleur, voorwerpen = [], huis, huisdier, blob, uitgelicht }) {
  const k1 = kleur?.kleur || '#a855f7', k2 = kleur?.kleur2 || '#581c87';
  const g = nid();
  const CX = 320, CY = 330, R = 158;
  const heb = new Set(voorwerpen);
  const opPlaneet = (hoek, inhoud, id) => `<g transform="translate(${CX} ${CY}) rotate(${hoek}) translate(0 ${-R + 3})"><g class="bt-ding ${uitgelicht === id ? 'nieuw' : ''}">
    <ellipse cx="0" cy="1" rx="22" ry="5" fill="#000" opacity=".22"/>${inhoud}</g></g>`;
  const emoji = (e, grootte = 50) => `<text x="0" y="-3" text-anchor="middle" font-size="${grootte}">${e}</text>`;
  const tekening = {
    huis: () => `<g transform="translate(-43 -97) scale(.565)">${huisSVG(huis, 152)}</g>`,
    vijver: () => `<ellipse cx="0" cy="-4" rx="30" ry="9" fill="#38bdf8" stroke="#0ea5e9" stroke-width="2"/><ellipse cx="-8" cy="-6" rx="10" ry="2.5" fill="#fff" opacity=".5"/><text x="8" y="-6" font-size="18" text-anchor="middle">🦆</text>`,
    tuin: () => `<text x="-15" y="-2" font-size="22" text-anchor="middle">🌷</text><text x="2" y="-6" font-size="26" text-anchor="middle">🌻</text><text x="18" y="-2" font-size="22" text-anchor="middle">🌼</text>`,
    moestuin: () => `<rect x="-24" y="-8" width="48" height="9" rx="3" fill="#78350f"/><text x="-10" y="-6" font-size="20" text-anchor="middle">🥕</text><text x="10" y="-6" font-size="20" text-anchor="middle">🥬</text>`
  };
  const sterren = Array.from({ length: 70 }, (_, i) => {
    const x = (i * 97 + 31) % 640, y = (i * 61 + 17) % 640;
    return `<circle class="${i % 4 === 0 ? 'bt-twinkel' : ''}" style="animation-delay:${(i % 7) * .6}s" cx="${x}" cy="${y}" r="${i % 5 === 0 ? 1.8 : 1}" fill="#fff" opacity="${0.35 + (i % 5) / 9}"/>`;
  }).join('');
  const oppervlak = Object.entries(BT_HOEK).filter(([id]) => heb.has(id))
    .map(([id, hoek]) => opPlaneet(hoek, tekening[id] ? tekening[id]() : emoji(window.BLOBTOPIA ? window.BLOBTOPIA.VOORWERPEN.find(v => v.id === id).emoji : '⭐'), id)).join('');
  // de blob staat bovenop, het huisdier ernaast
  const blobje = opPlaneet(0, `<g transform="translate(-36 -70)"><svg width="72" height="72" viewBox="0 0 100 100" overflow="visible">${blobSVG(blob, 100).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`, 'blob');
  const dier = huisdier ? opPlaneet(22, `<g transform="translate(-22 -44)">${petSVG(huisdier, 44)}</g>
    <text x="0" y="-50" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" stroke="#0b1026" stroke-width="3" paint-order="stroke">${String(huisdier.naam).replace(/[<>&"]/g, '')}</text>`, 'huisdier') : '';
  // in de ruimte: een eigen maan die rond de planeet draait, een ufo en een regenboog om de planeet
  const regenboog = heb.has('regenboog') ? `<g class="${uitgelicht === 'regenboog' ? 'bt-ding nieuw' : ''}" fill="none" stroke-linecap="round" opacity=".85">
    ${['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'].map((c, i) => { const r = R + 92 - i * 7; const a1 = -78 * Math.PI / 180, a2 = -12 * Math.PI / 180;
      return `<path d="M${CX + r * Math.cos(a1)} ${CY + r * Math.sin(a1)} A${r} ${r} 0 0 1 ${CX + r * Math.cos(a2)} ${CY + r * Math.sin(a2)}" stroke="${c}" stroke-width="7"/>`; }).join('')}</g>` : '';
  const maan = heb.has('maan') ? `<g class="bt-baan" style="transform-origin:${CX}px ${CY}px"><g transform="translate(${CX + R + 92} ${CY})">
    <circle r="22" fill="#e5e7eb"/><circle r="22" fill="url(#${g}m)"/><circle cx="-7" cy="-5" r="5" fill="#cbd5e1"/><circle cx="8" cy="7" r="4" fill="#cbd5e1"/></g></g>` : '';
  const ufo = heb.has('ufo') ? `<g class="bt-zweef ${uitgelicht === 'ufo' ? 'bt-ding nieuw' : ''}" transform="translate(${CX - 215} ${CY - 200})"><text font-size="54" text-anchor="middle">🛸</text></g>` : '';
  return `<svg viewBox="0 0 640 640" class="blobtopia" role="img" aria-label="Jouw planeet Blobtopia">
    <defs>
      <radialGradient id="${g}r" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#1e1b4b"/><stop offset="1" stop-color="#05061a"/></radialGradient>
      <radialGradient id="${g}p" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".18" stop-color="${k1}"/><stop offset=".75" stop-color="${k2}"/><stop offset="1" stop-color="#0b1026"/></radialGradient>
      <radialGradient id="${g}g" cx="50%" cy="50%" r="50%"><stop offset=".78" stop-color="${k1}" stop-opacity=".45"/><stop offset="1" stop-color="${k1}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${g}m" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#64748b" stop-opacity=".6"/></radialGradient>
      <radialGradient id="${g}n" cx="70%" cy="25%" r="60%"><stop offset="0" stop-color="${k1}" stop-opacity=".22"/><stop offset="1" stop-color="${k1}" stop-opacity="0"/></radialGradient>
      <clipPath id="${g}c"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath>
    </defs>
    <rect width="640" height="640" fill="url(#${g}r)"/><rect width="640" height="640" fill="url(#${g}n)"/>${sterren}
    <circle cx="560" cy="560" r="26" fill="#f472b6" opacity=".5"/><circle cx="552" cy="552" r="7" fill="#fff" opacity=".25"/><circle cx="600" cy="60" r="10" fill="#38bdf8" opacity=".4"/>
    ${regenboog}
    <g class="bt-planeet">
      <circle cx="${CX}" cy="${CY}" r="${R + 34}" fill="url(#${g}g)"/>
      <circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#${g}p)"/>
      <g clip-path="url(#${g}c)">
        <path d="M${CX - 120} ${CY - 40} q40 -50 90 -20 q30 30 -10 50 q-40 10 -30 50 q-40 20 -60 -20 q-10 -40 10 -60z" fill="${k2}" opacity=".28"/>
        <path d="M${CX + 40} ${CY + 30} q60 -30 100 10 q10 50 -40 70 q-60 0 -60 -80z" fill="${k2}" opacity=".3"/>
        <circle cx="${CX + 60}" cy="${CY - 70}" r="16" fill="#000" opacity=".12"/><circle cx="${CX + 64}" cy="${CY - 73}" r="12" fill="#fff" opacity=".08"/>
        <circle cx="${CX - 40}" cy="${CY + 90}" r="22" fill="#000" opacity=".12"/><circle cx="${CX + 110}" cy="${CY + 80}" r="9" fill="#000" opacity=".12"/>
        <circle cx="${CX + 80}" cy="${CY + 80}" r="${R}" fill="#000" opacity=".16"/>
      </g>
      <circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
      ${oppervlak}${dier}${blobje}
    </g>
    ${maan}${ufo}
  </svg>`;
}

window.Art = { planeetSVG, blobSVG, alienSVG, sterrenbeeldSVG, herhalingsSterSVG, munt, raketSVG, huisSVG, petSVG, blobtopiaSVG };
})();
