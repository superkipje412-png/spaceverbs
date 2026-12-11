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

// ---------- de voorwerpen van Blobtopia, zelf getekend ----------
// Elk voorwerp staat met de onderkant op (0, 0) en is ongeveer 80 breed en tot 90 hoog (y negatief = omhoog).
function voorwerpTekening(id, opties = {}) {
  const g = nid();
  const schaduw = '';
  switch (id) {
    case 'huis': return `<g transform="translate(-42 -96) scale(.56)">${huisSVG(opties.huis, 152)}</g>`;
    case 'huisdier': return `<g transform="translate(-34 -68)">${petSVG(opties.huisdier || { soort: 'kat', kleur: '#f97316', kleur2: '#fde68a', patroon: 'stippen' }, 68)}</g>`;
    case 'tuin': return `${schaduw}<path d="M-40 0 q40 -16 80 0z" fill="#16a34a"/>
      ${[[-24, -40, '#f472b6'], [0, -52, '#facc15'], [22, -38, '#a855f7'], [-8, -30, '#f97316']].map(([x, y, k]) => `<path d="M${x} -4 Q${x + 3} ${y / 2} ${x} ${y}" stroke="#15803d" stroke-width="3" fill="none"/>
        <ellipse cx="${x - 6}" cy="${y / 2}" rx="6" ry="3" fill="#22c55e" transform="rotate(-30 ${x - 6} ${y / 2})"/>
        ${[0, 72, 144, 216, 288].map(r => `<ellipse cx="${x}" cy="${y - 7}" rx="5" ry="8" fill="${k}" transform="rotate(${r} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="4.5" fill="#fef08a"/>`).join('')}`;
    case 'school': return `<rect x="-38" y="-56" width="76" height="56" rx="3" fill="#fde68a"/><rect x="-38" y="-56" width="76" height="56" rx="3" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2"/>
      <path d="M-44 -54 L0 -76 L44 -54z" fill="#dc2626"/><rect x="-10" y="-96" width="20" height="24" fill="#fef3c7"/><path d="M-14 -94 L0 -108 L14 -94z" fill="#dc2626"/>
      <path d="M-5 -78 q5 -14 10 0z" fill="#facc15"/><circle cx="0" cy="-60" r="7" fill="#fff" stroke="#1e293b" stroke-width="1.5"/><path d="M0 -64 v4 h3" stroke="#1e293b" stroke-width="1.5" fill="none"/>
      ${[-28, 14].map(x => `<rect x="${x}" y="-40" width="14" height="14" rx="2" fill="#bae6fd" stroke="#fff" stroke-width="2"/>`).join('')}
      <rect x="-8" y="-26" width="16" height="26" rx="2" fill="#2563eb"/><rect x="-42" y="-4" width="84" height="4" fill="#a8a29e"/>`;
    case 'boom': return `<rect x="-6" y="-40" width="12" height="40" rx="3" fill="#92400e"/><path d="M-6 -20 q-10 -6 -14 -14 M6 -26 q8 -4 12 -12" stroke="#92400e" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="0" cy="-66" r="28" fill="#16a34a"/><circle cx="-20" cy="-52" r="18" fill="#22c55e"/><circle cx="20" cy="-54" r="18" fill="#15803d"/><circle cx="-6" cy="-80" r="14" fill="#4ade80" opacity=".8"/>
      <circle cx="-12" cy="-62" r="4" fill="#ef4444"/><circle cx="14" cy="-70" r="4" fill="#ef4444"/><circle cx="6" cy="-50" r="4" fill="#ef4444"/>`;
    case 'vijver': return `<ellipse cx="0" cy="-8" rx="42" ry="13" fill="#64748b"/><ellipse cx="0" cy="-9" rx="37" ry="10" fill="#38bdf8"/><ellipse cx="-12" cy="-11" rx="12" ry="2.5" fill="#fff" opacity=".55"/>
      <path d="M30 -10 v-26 M34 -10 v-20 M38 -10 v-24" stroke="#15803d" stroke-width="2.5"/><ellipse cx="30" cy="-36" rx="2.5" ry="6" fill="#78350f"/><ellipse cx="38" cy="-34" rx="2.5" ry="6" fill="#78350f"/>
      <ellipse cx="2" cy="-13" rx="11" ry="7" fill="#facc15"/><circle cx="-7" cy="-21" r="6" fill="#facc15"/><path d="M-13 -21 l-6 1 l6 2z" fill="#f97316"/><circle cx="-8" cy="-23" r="1.3" fill="#1e1b4b"/>`;
    case 'reuzenrad': return `<path d="M-30 0 L0 -50 L30 0" stroke="#64748b" stroke-width="5" fill="none"/><circle cx="0" cy="-50" r="38" fill="none" stroke="#e2e8f0" stroke-width="4"/>
      ${Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2, x = Math.cos(a) * 38, y = -50 + Math.sin(a) * 38;
        return `<path d="M0 -50 L${x} ${y}" stroke="#e2e8f0" stroke-width="2"/><rect x="${x - 6}" y="${y}" width="12" height="10" rx="3" fill="${['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#f97316', '#14b8a6'][i]}"/>`; }).join('')}
      <circle cx="0" cy="-50" r="5" fill="#facc15"/>`;
    case 'sterrenwacht': return `<rect x="-30" y="-38" width="60" height="38" rx="3" fill="#e2e8f0"/><rect x="-30" y="-38" width="60" height="38" rx="3" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="2"/>
      <path d="M-34 -38 a34 30 0 0 1 68 0z" fill="#6366f1"/><path d="M-4 -66 h8 v28 h-8z" fill="#312e81"/>
      <g transform="rotate(-35 0 -50)"><rect x="-6" y="-82" width="12" height="34" rx="4" fill="#94a3b8"/><rect x="-7" y="-84" width="14" height="6" rx="2" fill="#475569"/></g>
      <rect x="-8" y="-20" width="16" height="20" rx="8" fill="#334155"/><circle cx="-18" cy="-24" r="4" fill="#bae6fd"/><circle cx="18" cy="-24" r="4" fill="#bae6fd"/>`;
    case 'kasteel': return `<rect x="-32" y="-46" width="64" height="46" fill="#cbd5e1"/>${[-32, -18, -4, 10, 24].map(x => `<rect x="${x}" y="-52" width="8" height="8" fill="#cbd5e1"/>`).join('')}
      ${[-40, 28].map(x => `<rect x="${x}" y="-70" width="20" height="70" fill="#e2e8f0"/><rect x="${x}" y="-70" width="20" height="70" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="2"/>
        <path d="M${x - 4} -70 L${x + 10} -94 L${x + 24} -70z" fill="#7c3aed"/><path d="M${x + 10} -94 v-10" stroke="#475569" stroke-width="2"/><path d="M${x + 10} -104 l12 3 l-12 4z" fill="#ef4444"/>
        <rect x="${x + 6}" y="-56" width="8" height="12" rx="4" fill="#334155"/>`).join('')}
      <path d="M-11 0 V-20 a11 11 0 0 1 22 0 V0z" fill="#78350f"/><path d="M-11 -12 h22 M-4 -30 v30 M4 -30 v30" stroke="#451a03" stroke-width="1.5" opacity=".6"/>`;
    case 'toren': return `<path d="M-20 0 L-12 -76 L12 -76 L20 0z" fill="#fff"/>${[-12, -36, -60].map(y => `<path d="M${-20 + (-y / 76) * 8 - 0.5} ${y} L${20 - (-y / 76) * 8 + 0.5} ${y} L${20 - ((-y + 12) / 76) * 8} ${y - 12} L${-20 + ((-y + 12) / 76) * 8} ${y - 12}z" fill="#ef4444"/>`).join('')}
      <rect x="-16" y="-80" width="32" height="6" rx="2" fill="#334155"/><rect x="-11" y="-98" width="22" height="18" rx="3" fill="#fef08a"/><path d="M-11 -98 h22 M0 -98 v18" stroke="#334155" stroke-width="2"/>
      <path d="M-15 -98 L0 -112 L15 -98z" fill="#334155"/><path d="M11 -90 L42 -98 L42 -82z" fill="#fef9c3" opacity=".45"/>`;
    case 'moestuin': return `<path d="M-42 0 q42 -22 84 0z" fill="#78350f"/><path d="M-32 -6 q32 -12 64 0" stroke="#451a03" stroke-width="2" fill="none" opacity=".5"/>
      ${[-26, -8, 10].map(x => `<path d="M${x - 5} -8 L${x} 6 L${x + 5} -8z" fill="#f97316" transform="translate(0 -6)"/><path d="M${x} -14 q-6 -12 -2 -18 M${x} -14 q0 -14 4 -18 M${x} -14 q6 -10 8 -14" stroke="#16a34a" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}
      <circle cx="28" cy="-14" r="10" fill="#4ade80"/><circle cx="24" cy="-18" r="6" fill="#22c55e"/><circle cx="32" cy="-12" r="5" fill="#86efac"/>`;
    case 'hut': return `<rect x="-28" y="-34" width="56" height="34" fill="#b45309"/>${[-26, -18, -10].map(y => `<path d="M-28 ${y} h56" stroke="#78350f" stroke-width="2"/>`).join('')}
      <path d="M-38 -30 L0 -66 L38 -30z" fill="#facc15"/>${[-24, -10, 4, 18].map(x => `<path d="M0 -66 L${x} -30" stroke="#ca8a04" stroke-width="1.5"/>`).join('')}
      <path d="M-9 0 V-20 a9 9 0 0 1 18 0 V0z" fill="#451a03"/><rect x="12" y="-24" width="10" height="10" rx="2" fill="#fde68a" stroke="#78350f" stroke-width="2"/>`;
    case 'vlag': return `<rect x="-3" y="-96" width="5" height="96" rx="2" fill="#94a3b8"/><circle cx="-0.5" cy="-98" r="5" fill="#facc15"/>
      <path class="vlag-wapper" d="M2 -92 q14 -6 26 0 q14 6 28 0 v30 q-14 6 -28 0 q-12 -6 -26 0z" fill="#ef4444"/>
      <path d="M26 -84 l2.6 5.4 6 .8 -4.3 4.1 1 5.9 -5.3 -2.8 -5.3 2.8 1 -5.9 -4.3 -4.1 6 -.8z" fill="#fef08a"/><rect x="-10" y="-4" width="20" height="4" rx="2" fill="#64748b"/>`;
    case 'snoepwinkel': return `<rect x="-34" y="-46" width="68" height="46" rx="3" fill="#fce7f3"/>
      <path d="M-40 -46 h80 l-4 14 h-72z" fill="#fff"/>${[-36, -20, -4, 12, 28].map(x => `<path d="M${x} -46 h8 l-1 14 h-8z" fill="#ec4899"/>`).join('')}
      <path d="M-36 -32 ${[-36, -28, -20, -12, -4, 4, 12, 20, 28, 36].map(x => `q4 6 8 0`).join(' ')}" fill="none" stroke="#ec4899" stroke-width="2"/>
      <rect x="-26" y="-26" width="24" height="18" rx="2" fill="#bae6fd" stroke="#fff" stroke-width="2"/><circle cx="-20" cy="-14" r="3" fill="#f97316"/><circle cx="-12" cy="-16" r="3" fill="#22c55e"/><circle cx="-16" cy="-20" r="2.5" fill="#a855f7"/>
      <rect x="8" y="-24" width="14" height="24" rx="2" fill="#be185d"/><path d="M0 -46 v-18" stroke="#fff" stroke-width="3"/>
      <circle cx="0" cy="-74" r="12" fill="#fff"/><path d="M0 -74 m-9 0 a9 9 0 1 0 9 -9 a6 6 0 1 1 -6 6 a3 3 0 1 0 3 -3" stroke="#ec4899" stroke-width="3" fill="none"/>`;
    case 'vulkaan': return `<path d="M-44 0 L-14 -62 L14 -62 L44 0z" fill="#78716c"/><path d="M14 -62 L44 0 L10 0z" fill="#57534e"/>
      <path d="M-14 -62 q14 -8 28 0 l-4 12 q-6 -6 -8 4 q-4 -8 -8 2 q-4 -10 -8 -6z" fill="#f97316"/><path d="M-6 -58 q-4 20 -10 30 q10 -10 12 -26z M6 -56 q6 18 4 30 q4 -14 0 -30z" fill="#fb923c"/>
      <circle class="rook" cx="-4" cy="-76" r="8" fill="#cbd5e1" opacity=".7"/><circle class="rook r2" cx="8" cy="-88" r="7" fill="#cbd5e1" opacity=".55"/><circle cx="-2" cy="-68" r="3" fill="#fde047"/>`;
    case 'maan': return `<circle cx="0" cy="-40" r="34" fill="#e5e7eb"/><circle cx="12" cy="-28" r="34" fill="#000" opacity=".08"/><circle cx="-10" cy="-50" r="8" fill="#cbd5e1"/><circle cx="12" cy="-32" r="6" fill="#cbd5e1"/><circle cx="-4" cy="-22" r="4" fill="#cbd5e1"/>
      <circle cx="-14" cy="-50" r="2" fill="#1e1b4b"/><circle cx="2" cy="-50" r="2" fill="#1e1b4b"/><path d="M-10 -40 q4 4 8 0" stroke="#1e1b4b" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    case 'regenboog': return `${['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'].map((k, i) => `<path d="M${-42 + i * 6} -10 a${42 - i * 6} ${42 - i * 6} 0 0 1 ${84 - i * 12} 0" stroke="${k}" stroke-width="6" fill="none"/>`).join('')}
      <g fill="#fff"><circle cx="-38" cy="-10" r="10"/><circle cx="-28" cy="-6" r="8"/><circle cx="-46" cy="-4" r="7"/><circle cx="38" cy="-10" r="10"/><circle cx="28" cy="-6" r="8"/><circle cx="46" cy="-4" r="7"/></g>`;
    case 'ufo': return `<ellipse cx="0" cy="-40" rx="16" ry="14" fill="#67e8f9" opacity=".9"/><ellipse cx="-5" cy="-46" rx="5" ry="3" fill="#fff" opacity=".7"/>
      <ellipse cx="0" cy="-30" rx="42" ry="11" fill="#94a3b8"/><ellipse cx="0" cy="-33" rx="42" ry="7" fill="#cbd5e1"/>
      ${[-28, -14, 0, 14, 28].map((x, i) => `<circle cx="${x}" cy="-27" r="3" fill="${['#facc15', '#ef4444', '#22c55e', '#38bdf8', '#f472b6'][i]}"/>`).join('')}
      <path d="M-14 -20 L-26 0 H26 L14 -20z" fill="#fef9c3" opacity=".3"/>`;
    default: return `<circle cx="0" cy="-30" r="24" fill="#facc15"/>`;
  }
}
// Een voorwerp als los icoontje (in een eigen svg)
function voorwerpSVG(id, grootte = 80, opties = {}) {
  return `<svg viewBox="-55 -118 110 122" width="${grootte}" height="${grootte * 122 / 110}" aria-hidden="true" overflow="visible">${voorwerpTekening(id, opties)}</svg>`;
}

// Een grote raket met de blob (en het huisdier) achter de raampjes. Wijst naar rechts.
function raketBlobSVG(blob, huisdier, grootte = 260) {
  const binnen = svg => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
  return `<svg viewBox="0 0 260 130" width="${grootte}" height="${grootte / 2}" aria-hidden="true" overflow="visible">
    <g class="raket-vlam"><path d="M40 50 Q-10 65 40 80 Q18 65 40 50z" fill="#f97316"/><path d="M40 56 Q8 65 40 74 Q26 65 40 56z" fill="#fde047"/></g>
    <path d="M60 36 L28 14 L50 50z M60 94 L28 116 L50 80z" fill="#ef4444"/><path d="M60 36 L28 14 L36 30z M60 94 L28 116 L36 100z" fill="#b91c1c"/>
    <path d="M40 46 C40 30 120 22 196 30 C236 36 254 56 256 65 C254 74 236 94 196 100 C120 108 40 100 40 84z" fill="#f1f5f9"/>
    <path d="M40 74 C80 98 160 104 196 100 C236 94 254 74 256 65 C200 84 120 86 40 74z" fill="#cbd5e1"/>
    <path d="M206 32 C236 38 254 56 256 65 C254 74 236 92 206 98 C218 80 218 50 206 32z" fill="#ef4444"/>
    <circle cx="150" cy="62" r="27" fill="#0f172a"/><circle cx="150" cy="62" r="23" fill="#38bdf8"/>
    <g transform="translate(129 41)"><svg width="42" height="42" viewBox="0 0 100 100" overflow="visible">${binnen(blobSVG(blob, 100))}</svg></g>
    <circle cx="150" cy="62" r="23" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><path d="M134 50 q8 -10 20 -10" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>
    ${huisdier ? `<circle cx="94" cy="62" r="17" fill="#0f172a"/><circle cx="94" cy="62" r="14" fill="#7dd3fc"/><g transform="translate(81 49)"><svg width="26" height="26" viewBox="0 0 100 100" overflow="visible">${binnen(petSVG(huisdier, 100))}</svg></g>`
      : `<circle cx="94" cy="62" r="10" fill="#0f172a"/><circle cx="94" cy="62" r="7" fill="#7dd3fc"/>`}
    <path d="M60 36 C100 30 130 30 150 32" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>
  </svg>`;
}

// De eigen planeet in de ruimte, over de hele breedte (viewBox 1600 x 900).
// Alles wat het kind verdiend heeft, staat rondom op de planeet; gekochte sterrenbeelden staan aan de hemel.
const BT_HOEK = { tuin: 42, vlag: 64, kasteel: 86, sterrenwacht: 108, vijver: 130, snoepwinkel: 152, reuzenrad: 174, moestuin: 196,
  hut: 218, vulkaan: 240, toren: 262, school: 284, boom: 306, huis: -34 };
const BT = { CX: 800, CY: 470, R: 250 };
// plekken aan de hemel voor de sterrenbeelden: links en rechts van de planeet, en boven/onder in de hoeken
// (eerst de plekken waar geen titel of paneel overheen ligt)
const BT_HEMEL = [[40, 250], [220, 300], [40, 440], [220, 480], [60, 620], [380, 700], [560, 8], [880, 8], [1000, 730], [1210, 700],
  [360, 440], [1390, 640], [700, 760], [40, 60], [220, 90], [1240, 40], [1420, 60], [1240, 230], [1420, 260], [1240, 420], [1420, 450], [1100, 760], [480, 220], [1110, 120]];
function blobtopiaSVG({ kleur, voorwerpen = [], huis, huisdier, blob, uitgelicht, sterrenbeelden = [], hoek = 0, alleenHemel = false }) {
  const k1 = kleur?.kleur || '#a855f7', k2 = kleur?.kleur2 || '#581c87';
  const g = nid();
  const { CX, CY, R } = BT;
  const s = R / 158; // schaal van de voorwerpen
  const heb = new Set(voorwerpen);
  const opPlaneet = (h, inhoud, id, extraKlasse = '') => `<g class="bt-plek ${extraKlasse}" data-id="${id}" transform="translate(${CX} ${CY}) rotate(${h}) translate(0 ${-R + 4}) scale(${s})">
    <g class="bt-ding ${uitgelicht === id ? 'nieuw' : ''}"><ellipse cx="0" cy="1" rx="26" ry="5" fill="#000" opacity=".22"/>${inhoud}</g></g>`;
  const sterren = Array.from({ length: 320 }, (_, i) => {
    const x = (i * 197 + 31) % 3200 - 800, y = (i * 83 + 17) % 1100 - 100;
    return `<circle class="${i % 4 === 0 ? 'bt-twinkel' : ''}" style="animation-delay:${(i % 7) * .6}s" cx="${x}" cy="${y}" r="${i % 6 === 0 ? 2 : 1.1}" fill="#fff" opacity="${0.3 + (i % 5) / 9}"/>`;
  }).join('');
  // gekochte sterrenbeelden aan de hemel (alleen de gekochte sterren; lijnen tussen twee gekochte sterren)
  const hemel = sterrenbeelden.filter(b => b.gekocht.length).slice(0, BT_HEMEL.length).map((b, i) => {
    const [x, y] = BT_HEMEL[i], m = 1.5;
    const heb2 = new Set(b.gekocht);
    const lijnen = b.lijnen.filter(([p, q]) => heb2.has(p) && heb2.has(q)).map(([p, q]) =>
      `<line x1="${b.sterren[p][0] * m}" y1="${b.sterren[p][1] * m}" x2="${b.sterren[q][0] * m}" y2="${b.sterren[q][1] * m}" stroke="#fde68a" stroke-width="${b.vol ? 1.6 : 1}" opacity="${b.vol ? .8 : .45}"/>`).join('');
    const pts = b.gekocht.map(n => { const [sx, sy] = b.sterren[n];
      return `<path class="bt-twinkel" style="animation-delay:${(n % 5) * .5}s" transform="translate(${sx * m} ${sy * m})" d="M0 -6 l1.8 4.2 4.4 .5 -3.3 3 1 4.4 -3.9 -2.3 -3.9 2.3 1 -4.4 -3.3 -3 4.4 -.5z" fill="#fde047"/>`; }).join('');
    return `<g class="bt-sterrenbeeld" transform="translate(${x} ${y})">${lijnen}${pts}${b.vol ? `<text x="75" y="158" text-anchor="middle" font-size="14" fill="#fde68a" opacity=".55">${b.naam}</text>` : ''}</g>`;
  }).join('');
  const oppervlak = Object.entries(BT_HOEK).filter(([id]) => heb.has(id))
    .map(([id, h]) => opPlaneet(h, voorwerpTekening(id, { huis }), id)).join('');
  const binnen = svg => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
  // de blob (verplaatsbaar) en het huisdier dat erachteraan loopt
  const blobje = opPlaneet(hoek, `<g class="bt-hup"><g transform="translate(-38 -76)"><svg width="76" height="76" viewBox="0 0 100 100" overflow="visible">${binnen(blobSVG(blob, 100))}</svg></g></g>`, 'blob', 'bt-blob');
  const dier = huisdier ? opPlaneet(hoek + 22, `<g class="bt-hup"><g transform="translate(-24 -48)">${petSVG(huisdier, 48)}</g></g>
    <text x="0" y="-54" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" stroke="#0b1026" stroke-width="3" paint-order="stroke">${String(huisdier.naam).replace(/[<>&"]/g, '')}</text>`, 'huisdier', 'bt-dier') : '';
  const regenboog = heb.has('regenboog') ? `<g class="${uitgelicht === 'regenboog' ? 'bt-ding nieuw' : ''}" fill="none" stroke-linecap="round" opacity=".85">
    ${['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'].map((c, i) => { const r = R + 150 - i * 11; const a1 = -78 * Math.PI / 180, a2 = -12 * Math.PI / 180;
      return `<path d="M${CX + r * Math.cos(a1)} ${CY + r * Math.sin(a1)} A${r} ${r} 0 0 1 ${CX + r * Math.cos(a2)} ${CY + r * Math.sin(a2)}" stroke="${c}" stroke-width="10"/>`; }).join('')}</g>` : '';
  const maan = heb.has('maan') ? `<g class="bt-baan" style="transform-origin:${CX}px ${CY}px"><g transform="translate(${CX + R + 150} ${CY + 40}) scale(1.1)">${voorwerpTekening('maan')}</g></g>` : '';
  const ufo = heb.has('ufo') ? `<g transform="translate(${CX - 330} ${CY - 260}) scale(1.3)"><g class="bt-zweef ${uitgelicht === 'ufo' ? 'bt-ding nieuw' : ''}">${voorwerpTekening('ufo')}</g></g>` : '';
  return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" class="blobtopia" role="img" aria-label="Jouw planeet Blobtopia">
    <defs>
      <radialGradient id="${g}r" gradientUnits="userSpaceOnUse" cx="${CX}" cy="${CY}" r="1150"><stop offset="0" stop-color="#1e1b4b"/><stop offset="1" stop-color="#03040f"/></radialGradient>
      <radialGradient id="${g}p" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".18" stop-color="${k1}"/><stop offset=".75" stop-color="${k2}"/><stop offset="1" stop-color="#0b1026"/></radialGradient>
      <radialGradient id="${g}g" cx="50%" cy="50%" r="50%"><stop offset=".8" stop-color="${k1}" stop-opacity=".45"/><stop offset="1" stop-color="${k1}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${g}n" gradientUnits="userSpaceOnUse" cx="1248" cy="180" r="880"><stop offset="0" stop-color="${k1}" stop-opacity=".2"/><stop offset="1" stop-color="${k1}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${g}n2" gradientUnits="userSpaceOnUse" cx="240" cy="765" r="800"><stop offset="0" stop-color="#ec4899" stop-opacity=".14"/><stop offset="1" stop-color="#ec4899" stop-opacity="0"/></radialGradient>
      <clipPath id="${g}c"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath>
    </defs>
    <rect x="-1400" y="-400" width="4400" height="1700" fill="url(#${g}r)"/><rect x="-1400" y="-400" width="4400" height="1700" fill="url(#${g}n)"/><rect x="-1400" y="-400" width="4400" height="1700" fill="url(#${g}n2)"/>${sterren}
    ${hemel}
    <circle cx="1460" cy="800" r="34" fill="#f472b6" opacity=".45"/><circle cx="1450" cy="790" r="9" fill="#fff" opacity=".22"/><circle cx="1500" cy="90" r="14" fill="#38bdf8" opacity=".4"/>
    ${alleenHemel ? '</svg>' : ''}${regenboog}
    <g class="bt-planeet">
      <circle cx="${CX}" cy="${CY}" r="${R + 50}" fill="url(#${g}g)"/>
      <circle class="bt-bol" cx="${CX}" cy="${CY}" r="${R}" fill="url(#${g}p)"/>
      <g clip-path="url(#${g}c)" pointer-events="none">
        <path d="M${CX - 180} ${CY - 60} q60 -75 135 -30 q45 45 -15 75 q-60 15 -45 75 q-60 30 -90 -30 q-15 -60 15 -90z" fill="${k2}" opacity=".28"/>
        <path d="M${CX + 60} ${CY + 45} q90 -45 150 15 q15 75 -60 105 q-90 0 -90 -120z" fill="${k2}" opacity=".26"/>
        <circle cx="${CX + 90}" cy="${CY - 105}" r="24" fill="#000" opacity=".12"/><circle cx="${CX - 60}" cy="${CY + 135}" r="33" fill="#000" opacity=".12"/><circle cx="${CX + 165}" cy="${CY + 120}" r="14" fill="#000" opacity=".12"/>
        <circle cx="${CX + 120}" cy="${CY + 120}" r="${R}" fill="#000" opacity=".16"/>
      </g>
      <circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" pointer-events="none"/>
      ${oppervlak}${dier}${blobje}
    </g>
    ${maan}${ufo}
  </svg>`.replace(/<\/svg>[\s\S]*$/, alleenHemel ? '</svg>' : '$&');
}

window.Art = { planeetSVG, blobSVG, alienSVG, sterrenbeeldSVG, herhalingsSterSVG, munt, raketSVG, huisSVG, petSVG, blobtopiaSVG, voorwerpSVG, raketBlobSVG, BT_PLANEET: BT };
})();
