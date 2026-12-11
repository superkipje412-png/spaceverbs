// Blobtopia in 3D: een echte bol die je kunt ronddraaien, met alle verdiende voorwerpen rondom op het oppervlak.
// - Slepen op de planeet of in de ruimte: de planeet draaien
// - Klikken op de planeet: de blob loopt erheen (het huisdier loopt mee)
// - De blob vastpakken en slepen: de blob in één beweging verplaatsen
// Gebruikt three.js (staat in /lib, werkt dus ook zonder internet).
import * as THREE from '/lib/three.module.min.js';

const R = 1; // straal van de planeet

// Vaste plekken voor de voorwerpen, verspreid over de hele bol (richting vanaf het middelpunt).
// De eerste voorwerpen die een kind meestal verdient, staan aan de voorkant.
const PLEKKEN = {
  huis: [-0.32, 0.55, 0.77], tuin: [0.38, 0.62, 0.68], vijver: [0.05, 0.02, 1], school: [-0.85, 0.2, 0.5],
  boom: [0.85, 0.1, 0.5], reuzenrad: [0.25, -0.62, 0.74], sterrenwacht: [-0.45, -0.55, 0.7], kasteel: [0.05, 0.98, 0.1],
  toren: [-0.98, -0.1, -0.15], moestuin: [0.98, -0.25, -0.05], hut: [-0.6, 0.55, -0.6], vlag: [0.6, 0.6, -0.55],
  snoepwinkel: [0.1, -0.95, -0.25], vulkaan: [0.1, 0.25, -0.98], regenboog: [-0.55, -0.6, -0.6], ufo: [0.6, -0.45, -0.66]
};
// grootte (hoogte) van de plaatjes op de planeet
const HOOGTE = { kasteel: 0.42, reuzenrad: 0.44, huis: 0.46, toren: 0.42, school: 0.38, boom: 0.38, sterrenwacht: 0.36, vulkaan: 0.36, hut: 0.32, vlag: 0.36, snoepwinkel: 0.36, tuin: 0.28, moestuin: 0.26, ufo: 0.34 };

// ---------- hulpjes ----------
function rng(zaad) { let s = zaad >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const metXmlns = svg => /xmlns=/.test(svg.slice(0, 200)) ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');

// Een svg-tekening omzetten naar een canvas (voor een textuur)
function svgNaarCanvas(svg, breedte, extra) {
  return new Promise((ok, fout) => {
    const img = new Image();
    const url = URL.createObjectURL(new Blob([metXmlns(svg)], { type: 'image/svg+xml' }));
    img.onload = () => {
      const verh = (img.naturalHeight || img.height) / (img.naturalWidth || img.width) || 1;
      const c = document.createElement('canvas');
      c.width = breedte; c.height = Math.round(breedte * verh) + (extra?.boven || 0);
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, extra?.boven || 0, c.width, c.height - (extra?.boven || 0));
      URL.revokeObjectURL(url);
      extra?.teken?.(ctx, c);
      ok(c);
    };
    img.onerror = () => { URL.revokeObjectURL(url); fout(new Error('svg kon niet laden')); };
    img.src = url;
  });
}
function textuur(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// De kaart van de planeet (equirectangulair, naadloos links/rechts): continenten, kraters en spikkels
function planeetKaart(k1, k2) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d'), r = rng(7);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, k1); g.addColorStop(0.5, k1); g.addColorStop(1, k1);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);
  const rondom = (x, teken) => { for (const dx of [-1024, 0, 1024]) teken(x + dx); };
  // continenten: groepjes overlappende cirkels in de tweede kleur
  ctx.fillStyle = k2;
  for (let i = 0; i < 11; i++) {
    const cx = r() * 1024, cy = 90 + r() * 330, n = 7 + Math.floor(r() * 7);
    ctx.globalAlpha = 0.32 + r() * 0.12;
    const delen = Array.from({ length: n }, () => [cx + (r() - 0.5) * 150, cy + (r() - 0.5) * 80, 18 + r() * 42]);
    rondom(0, dx => { ctx.beginPath(); for (const [x, y, s] of delen) { ctx.moveTo(x + dx + s, y); ctx.arc(x + dx, y, s, 0, Math.PI * 2); } ctx.fill(); });
  }
  // kraters
  for (let i = 0; i < 26; i++) {
    const x = r() * 1024, y = 60 + r() * 390, s = 6 + r() * 20;
    rondom(x, xx => {
      ctx.globalAlpha = 0.16; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(xx, y, s, s * 0.9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.18; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(xx + 1, y + 1, s, s * 0.9, 0, 0.2, 2.2); ctx.stroke();
    });
  }
  // spikkels
  for (let i = 0; i < 500; i++) { ctx.globalAlpha = 0.08 + r() * 0.1; ctx.fillStyle = r() < 0.5 ? '#fff' : '#000'; ctx.fillRect(r() * 1024, r() * 512, 2, 2); }
  ctx.globalAlpha = 1;
  return textuur(c);
}

// Plaatjes die plat op het oppervlak liggen (de vijver, een schaduw, aarde onder de moestuin)
function maakPlak(richting, hoekStraal, materiaal, hoogte = 1.004) {
  const n = richting.clone().normalize();
  const t1 = new THREE.Vector3(0, 1, 0).cross(n); if (t1.lengthSq() < 1e-4) t1.set(1, 0, 0); t1.normalize();
  const t2 = n.clone().cross(t1).normalize();
  const N = 18, pos = [], uv = [], idx = [], tan = Math.tan(hoekStraal);
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const u = i / N * 2 - 1, v = j / N * 2 - 1;
    const d = n.clone().addScaledVector(t1, u * tan).addScaledVector(t2, v * tan).normalize().multiplyScalar(R * hoogte);
    pos.push(d.x, d.y, d.z); uv.push(i / N, j / N);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  return new THREE.Mesh(geo, materiaal);
}
function rondjeTextuur(teken) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  teken(c.getContext('2d')); return textuur(c);
}
const schaduwTex = () => rondjeTextuur(ctx => {
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(0.55, 'rgba(0,0,0,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
});
// een vijver van bovenaf gezien
const vijverTex = () => rondjeTextuur(ctx => {
  const rand = (r, k) => { ctx.beginPath(); for (let a = 0; a <= 64; a++) { const h = a / 64 * Math.PI * 2, w = r * (1 + 0.06 * Math.sin(h * 3) + 0.04 * Math.cos(h * 5)); ctx[a ? 'lineTo' : 'moveTo'](128 + Math.cos(h) * w, 128 + Math.sin(h) * w); } ctx.fillStyle = k; ctx.fill(); };
  rand(122, 'rgba(120,113,108,.95)'); rand(112, '#a3a3a3'); rand(104, '#0369a1');
  const g = ctx.createRadialGradient(100, 96, 10, 128, 128, 104); g.addColorStop(0, '#7dd3fc'); g.addColorStop(0.7, '#0ea5e9'); g.addColorStop(1, '#0369a1');
  rand(98, g);
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
  for (const [x, y, r] of [[96, 100, 14], [150, 150, 20], [150, 150, 30]]) { ctx.beginPath(); ctx.arc(x, y, r, 0.3, 2.4); ctx.stroke(); }
  for (const [x, y] of [[70, 150], [170, 90], [110, 175]]) { // waterlelieblaadjes
    ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 15, 0.4, Math.PI * 2 - 0.1); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#f9a8d4'; ctx.beginPath(); ctx.arc(170, 90, 6, 0, Math.PI * 2); ctx.fill();
});
// aarde voor de moestuin en gras voor de bloementuin
const veldTex = (k1, k2) => rondjeTextuur(ctx => {
  const g = ctx.createRadialGradient(128, 128, 60, 128, 128, 128); g.addColorStop(0, k1); g.addColorStop(0.8, k1); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(128, 128, 128, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = k2; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let y = 70; y <= 190; y += 30) { ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(196, y); ctx.stroke(); }
});

// glans rond de planeet (atmosfeer)
function gloed(kleur, grootte, sterkte, kant) {
  return new THREE.Mesh(new THREE.SphereGeometry(R * grootte, 64, 48), new THREE.ShaderMaterial({
    uniforms: { kleur: { value: new THREE.Color(kleur) }, sterkte: { value: sterkte } },
    vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position,1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }`,
    fragmentShader: kant === THREE.BackSide
      ? `uniform vec3 kleur; uniform float sterkte; varying vec3 vN; varying vec3 vP; void main(){ float d = dot(vN, normalize(-vP)); float i = pow(clamp(-d * 2.2, 0.0, 1.0), 1.6) * sterkte; gl_FragColor = vec4(kleur, i); }`
      : `uniform vec3 kleur; uniform float sterkte; varying vec3 vN; varying vec3 vP; void main(){ float i = pow(1.0 - max(0.0, dot(vN, normalize(-vP))), 3.0) * sterkte; gl_FragColor = vec4(kleur, i); }`,
    side: kant, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }));
}

// ---------- de wereld ----------
export async function start(houder, opties) {
  const { kleur, voorwerpen = [], huis, huisdier, blob, plek, uitgelicht, loopbaar = true, knoppen, opPlek, Art } = opties;
  const test = document.createElement('canvas');
  if (!(test.getContext('webgl2') || test.getContext('webgl'))) throw new Error('Geen WebGL');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'bt-canvas';
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute('aria-label', 'Jouw planeet Blobtopia in 3D. Sleep om de planeet te draaien.');
  houder.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const CAM_RICHTING = new THREE.Vector3(0, 0.22, 1).normalize();
  scene.add(new THREE.AmbientLight(0xc7d2fe, 0.28));
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1e1b4b, 0.45));
  const zon = new THREE.DirectionalLight(0xfffbeb, 2.8); zon.position.set(-4, 2.8, 2.6); scene.add(zon);
  const randlicht = new THREE.DirectionalLight(0x93c5fd, 1.2); randlicht.position.set(3, -1, -3); scene.add(randlicht);

  // alles wat meedraait met de planeet
  const wereld = new THREE.Group(); scene.add(wereld);
  let kaart = planeetKaart(kleur.kleur, kleur.kleur2);
  const bolMat = new THREE.MeshStandardMaterial({ map: kaart, roughness: 0.82, metalness: 0.02 });
  const bol = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), bolMat);
  wereld.add(bol);
  const atmosfeer = gloed(kleur.kleur, 1.14, 0.75, THREE.BackSide); scene.add(atmosfeer);
  const rand = gloed(kleur.kleur, 1.0, 0.6, THREE.FrontSide); rand.scale.setScalar(1.002); wereld.add(rand);

  // ---------- voorwerpen ----------
  const borden = []; // plaatjes die rechtop op de planeet staan: { mesh, plek (lokaal), hoogte, zweef }
  const schaduwMat = new THREE.MeshBasicMaterial({ map: schaduwTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const plakMat = map => new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4 });
  const bordGeo = (breed, hoog) => { const g = new THREE.PlaneGeometry(breed, hoog); g.translate(0, hoog / 2 - hoog * 0.035, 0); return g; };
  async function maakBord(svg, hoogte, plekV, { zweef = 0, extra, schaduw = 0.09, beweegt = false } = {}) {
    const c = await svgNaarCanvas(svg, 320, extra);
    const mat = new THREE.MeshBasicMaterial({ map: textuur(c), transparent: true, depthWrite: false, alphaTest: 0.02 });
    const mesh = new THREE.Mesh(bordGeo(hoogte * c.width / c.height, hoogte), mat);
    mesh.renderOrder = 2;
    scene.add(mesh);
    const b = { mesh, plek: plekV.clone().normalize(), hoogte, zweef, schaal: 1 };
    if (schaduw) { // een schaduw die meeloopt, maken we één keer bovenop de bol en draaien we daarna mee
      b.schaduw = maakPlak(beweegt ? new THREE.Vector3(0, 1, 0) : b.plek, schaduw, schaduwMat, 1.003); wereld.add(b.schaduw);
      b.beweegt = beweegt;
    }
    borden.push(b);
    return b;
  }
  const heb = new Set(voorwerpen);
  const taken = [];
  for (const id of Object.keys(PLEKKEN)) {
    if (!heb.has(id)) continue;
    const v = new THREE.Vector3(...PLEKKEN[id]).normalize();
    if (id === 'vijver') { // plat in het oppervlak, met een eendje erin
      wereld.add(maakPlak(v, 0.2, plakMat(vijverTex()), 1.004));
      taken.push(maakBord(`<svg viewBox="-20 -24 40 26" width="40" height="26"><ellipse cx="0" cy="-6" rx="11" ry="6" fill="#facc15"/><circle cx="7" cy="-14" r="5.5" fill="#facc15"/><path d="M12 -14 l6 1.5 -6 1.5z" fill="#f97316"/><circle cx="8.5" cy="-15.5" r="1.2" fill="#1e1b4b"/><path d="M-8 -8 q4 -6 9 -2" stroke="#eab308" stroke-width="2" fill="none"/></svg>`, 0.09,
        v.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.06), { schaduw: 0 }));
      continue;
    }
    if (id === 'regenboog') { taken.push(maakRegenboog(v)); continue; }
    if (id === 'maan') continue; // de maan draait om de planeet heen, zie hieronder
    if (id === 'moestuin') wereld.add(maakPlak(v, 0.15, plakMat(veldTex('#78350f', '#451a03')), 1.003));
    if (id === 'tuin') wereld.add(maakPlak(v, 0.16, plakMat(veldTex('#4ade80', 'rgba(22,163,74,.0)')), 1.003));
    taken.push(maakBord(Art.voorwerpSVG(id, 220, { huis, huisdier }), HOOGTE[id] || 0.32, v,
      id === 'ufo' ? { zweef: 0.35, schaduw: 0.07 } : { schaduw: id === 'vlag' ? 0.05 : 0.1 }));
  }
  function maakRegenboog(v) {
    const n = v.clone().normalize(), groep = new THREE.Group();
    ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'].forEach((k, i) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.3 - i * 0.022, 0.012, 10, 48, Math.PI), new THREE.MeshStandardMaterial({ color: k, roughness: 0.5, emissive: k, emissiveIntensity: 0.25 }));
      groep.add(m);
    });
    for (const x of [-0.27, 0.27]) for (const [dx, dy, s] of [[0, 0.02, 0.05], [0.04, 0.01, 0.04], [-0.04, 0.01, 0.038]]) {
      const w = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 12), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }));
      w.position.set(x + dx, dy, 0); groep.add(w);
    }
    // staan op het oppervlak: y-as = richting naar buiten
    const t1 = new THREE.Vector3(0, 1, 0).cross(n); if (t1.lengthSq() < 1e-4) t1.set(1, 0, 0); t1.normalize();
    const t2 = n.clone().cross(t1).normalize();
    groep.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(t1, n, t2.negate()));
    groep.position.copy(n).multiplyScalar(R * 0.975);
    wereld.add(groep);
  }
  // de maan
  let maanBaan = null;
  if (heb.has('maan')) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const ctx = c.getContext('2d'), r = rng(3);
    ctx.fillStyle = '#e5e7eb'; ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(100,116,139,${0.15 + r() * 0.25})`; ctx.beginPath(); ctx.arc(r() * 256, 10 + r() * 108, 3 + r() * 10, 0, 7); ctx.fill(); }
    // een vrolijk gezichtje aan de voorkant
    ctx.fillStyle = '#1e1b4b'; ctx.beginPath(); ctx.arc(120, 56, 4, 0, 7); ctx.arc(136, 56, 4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(128, 66, 8, 0.3, Math.PI - 0.3); ctx.stroke();
    const maan = new THREE.Mesh(new THREE.SphereGeometry(0.17, 48, 32), new THREE.MeshStandardMaterial({ map: textuur(c), roughness: 0.95 }));
    maan.rotation.y = -Math.PI / 2;
    maanBaan = new THREE.Group(); maanBaan.rotation.z = 0.35; maanBaan.rotation.x = 0.25;
    const arm = new THREE.Group(); arm.add(maan); maan.position.set(1.85, 0, 0);
    maanBaan.add(arm); maanBaan.userData.arm = arm; maanBaan.userData.maan = maan;
    scene.add(maanBaan);
  }

  // ---------- de blob en het huisdier ----------
  const startPlek = Array.isArray(plek) && plek.length === 3 && plek.every(Number.isFinite) ? new THREE.Vector3(...plek).normalize() : new THREE.Vector3(0.22, 0.42, 0.88).normalize();
  const blobBord = await maakBord(Art.blobSVG(blob, 200), 0.3, startPlek, { schaduw: 0.075, beweegt: true });
  let dierBord = null;
  if (huisdier) {
    const naam = String(huisdier.naam || '');
    dierBord = await maakBord(Art.petSVG(huisdier, 200), 0.2 + 0.07, startPlek.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.25), {
      schaduw: 0.05, beweegt: true, extra: { boven: 70, teken: (ctx, c) => {
        ctx.font = '700 44px Fredoka, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
        ctx.lineWidth = 10; ctx.strokeStyle = '#0b1026'; ctx.strokeText(naam, c.width / 2, 50); ctx.fillStyle = '#fff'; ctx.fillText(naam, c.width / 2, 50);
      } }
    });
  }
  await Promise.all(taken);

  // de planeet zo draaien dat de blob mooi aan de voorkant staat
  wereld.quaternion.setFromUnitVectors(startPlek, new THREE.Vector3(0.05, 0.55, 0.83).normalize());
  if (uitgelicht && PLEKKEN[uitgelicht]) wereld.quaternion.setFromUnitVectors(new THREE.Vector3(...PLEKKEN[uitgelicht]).normalize(), new THREE.Vector3(0, 0.45, 0.89).normalize());

  // ---------- camera passend maken ----------
  function pasAan() {
    const w = houder.clientWidth || 1, h = houder.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const halfHoog = 1.62, halfBreed = 1.55; // ruimte voor de planeet + de voorwerpen erop
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const afstand = Math.max(halfHoog / tanV, halfBreed / (tanV * camera.aspect));
    camera.position.copy(CAM_RICHTING).multiplyScalar(afstand);
    camera.lookAt(0, 0.04, 0);
    camera.updateProjectionMatrix();
  }
  pasAan();
  const ro = new ResizeObserver(pasAan); ro.observe(houder);

  // ---------- bewegen ----------
  const ray = new THREE.Raycaster(), muis = new THREE.Vector2();
  const raakPlaneet = e => {
    const r = renderer.domElement.getBoundingClientRect();
    muis.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(muis, camera);
    const hit = ray.intersectObject(bol, false)[0];
    return hit ? wereld.worldToLocal(hit.point.clone()).normalize() : null;
  };
  const raaktBlob = e => {
    const r = renderer.domElement.getBoundingClientRect();
    muis.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(muis, camera);
    return ray.intersectObject(blobBord.mesh, false).length > 0;
  };
  let doel = blobBord.plek.clone(), snelheid = 1.1, volgen = false, opslaan;
  const loopNaar = (v, snel = 1.1) => {
    doel.copy(v).normalize(); snelheid = snel; volgen = true;
    clearTimeout(opslaan);
    opslaan = setTimeout(() => opPlek?.(doel.toArray().map(x => Math.round(x * 1000) / 1000)), 900);
  };
  let modus = null, start0 = null, vorige = null, draaiSnelheid = new THREE.Vector2(0, 0);
  const draai = (dx, dy) => {
    const as = new THREE.Vector3(dy, dx, 0); const hoek = as.length() * 0.0065;
    if (hoek < 1e-6) return;
    as.normalize().applyQuaternion(camera.quaternion);
    wereld.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(as, hoek));
  };
  const cv = renderer.domElement;
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', e => {
    start0 = vorige = { x: e.clientX, y: e.clientY, t: performance.now() };
    modus = loopbaar && raaktBlob(e) ? 'blob' : 'misschien';
    draaiSnelheid.set(0, 0);
    try { cv.setPointerCapture(e.pointerId); } catch { /* oud */ }
    if (modus === 'blob') houder.classList.add('sleept');
  });
  cv.addEventListener('pointermove', e => {
    if (!modus) { if (loopbaar) cv.style.cursor = raaktBlob(e) ? 'grab' : 'pointer'; return; }
    if (modus === 'blob') { const p = raakPlaneet(e); if (p) loopNaar(p, 7); return; }
    if (modus === 'misschien' && Math.hypot(e.clientX - start0.x, e.clientY - start0.y) > 6) modus = 'draaien';
    if (modus === 'draaien') {
      const dx = e.clientX - vorige.x, dy = e.clientY - vorige.y;
      draai(dx, dy); draaiSnelheid.set(dx, dy); volgen = false;
    }
    vorige = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  const los = e => {
    if (modus === 'misschien' && loopbaar) { const p = raakPlaneet(e); if (p) loopNaar(p); }
    if (modus === 'draaien' && performance.now() - vorige.t > 80) draaiSnelheid.set(0, 0);
    modus = null; houder.classList.remove('sleept');
  };
  cv.addEventListener('pointerup', los);
  cv.addEventListener('pointercancel', () => { modus = null; houder.classList.remove('sleept'); });

  // pijlknoppen en pijltjestoetsen: de blob loopt naar links/rechts/boven/onder (zoals je het op het scherm ziet)
  const stapOpScherm = (as, hoek) => {
    const wereldAs = as.clone().applyQuaternion(camera.quaternion);
    const lokaleAs = wereldAs.applyQuaternion(wereld.quaternion.clone().invert());
    loopNaar(doel.clone().applyAxisAngle(lokaleAs, hoek));
  };
  if (knoppen && loopbaar) {
    knoppen.querySelectorAll('[data-loop]').forEach(k => k.onclick = () => stapOpScherm(new THREE.Vector3(0, 1, 0), Number(k.dataset.loop) > 0 ? 0.45 : -0.45));
    knoppen.addEventListener('keydown', e => {
      const t = { ArrowLeft: [0, 1, 0, -0.4], ArrowRight: [0, 1, 0, 0.4], ArrowUp: [1, 0, 0, -0.4], ArrowDown: [1, 0, 0, 0.4] }[e.key];
      if (!t) return;
      e.preventDefault(); stapOpScherm(new THREE.Vector3(t[0], t[1], t[2]), t[3]);
    });
  }

  // ---------- elk beeldje ----------
  const klok = new THREE.Clock();
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), naarCam = new THREE.Vector3();
  const qCam = new THREE.Quaternion(), qZ = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0);
  let tijd = 0, gestopt = false;
  const draaiNaar = (van, naar, max) => { // van een punt op de bol een stukje naar een ander punt lopen
    const hoek = van.angleTo(naar);
    if (hoek <= max || hoek < 1e-5) { van.copy(naar); return 0; }
    const as = tmp2.copy(van).cross(naar);
    if (as.lengthSq() < 1e-10) as.set(0, 1, 0).cross(van);
    van.applyAxisAngle(as.normalize(), max).normalize();
    return hoek - max;
  };
  function zetBord(b, extraHoogte = 0) {
    const n = tmp.copy(b.plek).applyQuaternion(wereld.quaternion); // naar buiten, in de wereld
    const p = n.clone().multiplyScalar(R * (1 + b.zweef) + extraHoogte);
    // een klein stukje naar de camera toe, zodat de onderkant niet in de bol verdwijnt
    naarCam.copy(camera.position).sub(p).normalize();
    b.mesh.position.copy(p).addScaledVector(naarCam, 0.05);
    // rechtop: richting 'naar buiten' zoals je die op het scherm ziet
    const a = p.clone().project(camera), bb = p.clone().addScaledVector(n, 0.1).project(camera);
    const vx = (bb.x - a.x) * camera.aspect, vy = bb.y - a.y;
    const zij = Math.sqrt(Math.max(0, 1 - Math.pow(n.dot(naarCam), 2))); // 0 = recht naar je toe, 1 = aan de rand
    const w = THREE.MathUtils.smoothstep(zij, 0.12, 0.5);
    let hoek = Math.atan2(-vx, vy);
    // middenvoor: gewoon rechtop
    hoek = hoek * w;
    qCam.copy(camera.quaternion);
    b.mesh.quaternion.copy(qCam).multiply(qZ.setFromAxisAngle(Z, hoek));
    b.mesh.scale.setScalar(b.schaal);
  }
  function teken() {
    if (gestopt) return;
    if (!houder.isConnected) { stop(); return; }
    requestAnimationFrame(teken);
    const dt = Math.min(0.05, klok.getDelta()); tijd += dt;
    // uitrollen na het draaien
    if (!modus && draaiSnelheid.lengthSq() > 0.01) { draai(draaiSnelheid.x, draaiSnelheid.y); draaiSnelheid.multiplyScalar(0.92); }
    // blob lopen
    const rest = draaiNaar(blobBord.plek, doel, snelheid * dt);
    const loopt = rest > 0 || blobBord.plek.angleTo(doel) > 1e-4;
    // huisdier loopt erachteraan
    if (dierBord) {
      const afstand = dierBord.plek.angleTo(blobBord.plek);
      if (afstand > 0.2) draaiNaar(dierBord.plek, blobBord.plek, (afstand - 0.2) * Math.min(1, dt * 5));
    }
    // de planeet draait mee als de blob naar de achterkant loopt
    if (volgen && modus !== 'draaien') {
      const w = tmp.copy(blobBord.plek).applyQuaternion(wereld.quaternion);
      const voor = new THREE.Vector3(0.05, 0.5, 0.86).normalize();
      if (w.dot(voor) < 0.55) {
        const as = w.clone().cross(voor).normalize();
        wereld.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(as, Math.min(0.05, (0.55 - w.dot(voor)) * dt * 6)));
      } else if (!loopt) volgen = false;
    }
    for (const b of borden) {
      let h = 0;
      if (b === blobBord && loopt) h = Math.abs(Math.sin(tijd * 13)) * 0.035;
      if (b === dierBord && dierBord.plek.angleTo(blobBord.plek) > 0.21) h = Math.abs(Math.sin(tijd * 15 + 1)) * 0.03;
      if (b.zweef) h = Math.sin(tijd * 2) * 0.03;
      zetBord(b, h);
      if (b.beweegt) b.schaduw.quaternion.setFromUnitVectors(Y, b.plek); // schaduw loopt mee
    }
    if (maanBaan) maanBaan.userData.arm.rotation.y = tijd * 0.25;
    renderer.render(scene, camera);
  }
  function stop() {
    if (gestopt) return;
    gestopt = true; ro.disconnect();
    scene.traverse(o => { o.geometry?.dispose?.(); const m = o.material; if (m) { m.map?.dispose?.(); m.dispose?.(); } });
    renderer.dispose();
  }
  teken();

  return {
    zetKleur(k) {
      const oud = kaart; kaart = planeetKaart(k.kleur, k.kleur2); bolMat.map = kaart; bolMat.needsUpdate = true; oud.dispose();
      atmosfeer.material.uniforms.kleur.value.set(k.kleur); rand.material.uniforms.kleur.value.set(k.kleur);
    },
    stop
  };
}
