// Speler voor de interactieve uitlegfilms. De blob van het kind vertelt (met de voorleesstem van het apparaat),
// de woorden worden in beeld opgebouwd en bij vragen wacht de film tot het kind het goede antwoord kiest.
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PER_WOORD = 430; // leestijd per woord als er geen stem is (ms)

  // ---------- voorleesstem ----------
  let stemAan = true;
  try { stemAan = localStorage.getItem('sv-stem') !== 'uit'; } catch { /* geen opslag */ }
  const kanPraten = 'speechSynthesis' in window;
  function nlStem() {
    const stemmen = kanPraten ? speechSynthesis.getVoices() : [];
    return stemmen.find(v => /^nl[-_]NL/i.test(v.lang)) || stemmen.find(v => /^nl/i.test(v.lang)) || null;
  }
  // Spreekt de tekst uit en roept klaar() aan als hij uitgesproken is (of na de leestijd, als er geen stem is)
  function spreek(tekst, klaar) {
    const schoon = tekst.replace(/<[^>]+>/g, '').replace(/’/g, "'");
    const leestijd = Math.max(1800, schoon.split(/\s+/).length * PER_WOORD);
    let gedaan = false;
    const einde = () => { if (!gedaan) { gedaan = true; clearTimeout(reserve); klaar(); } };
    const stem = stemAan && kanPraten ? nlStem() : null;
    let reserve;
    if (stem) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(schoon);
      u.voice = stem; u.lang = stem.lang; u.rate = 0.92; u.pitch = 1.1;
      u.onend = einde; u.onerror = einde;
      speechSynthesis.speak(u);
      reserve = setTimeout(einde, leestijd * 2.5 + 3000); // sommige browsers vergeten 'onend'
    } else {
      reserve = setTimeout(einde, leestijd);
    }
    return () => { gedaan = true; clearTimeout(reserve); if (kanPraten) speechSynthesis.cancel(); };
  }
  if (kanPraten) speechSynthesis.getVoices(); // stemmen alvast laden

  // ---------- beelden per scène ----------
  const token = ([t, soort], i) => `<span class="tk tk-${soort}" style="animation-delay:${i * 0.18}s">${esc(t)}</span>`;
  const regel = r => `<div class="bouw-regel">${r.map(token).join('')}</div>`;

  function schipSVG(licht) {
    const letters = ['t', 'k', 'f', 's', 'ch', 'p'];
    return `<svg viewBox="0 0 320 210" class="schip" aria-label="'t kofschip met de letters t, k, f, s, ch en p">
      <path d="M20 150 Q160 200 300 150 L270 185 Q160 210 50 185z" fill="#92400e"/>
      <path d="M20 150 L300 150" stroke="#78350f" stroke-width="6"/>
      <path d="M160 20 V150" stroke="#78350f" stroke-width="6"/>
      ${letters.map((l, i) => {
        const x = 40 + i * 42, aan = licht === l;
        return `<g class="zeil ${aan ? 'aan' : ''}" style="animation-delay:${0.3 + i * 0.25}s">
          <rect x="${x}" y="${i % 2 ? 56 : 34}" width="36" height="64" rx="6" fill="${aan ? '#facc15' : '#f8fafc'}" stroke="#cbd5e1" stroke-width="2"/>
          <text x="${x + 18}" y="${(i % 2 ? 56 : 34) + 42}" text-anchor="middle" font-size="${l.length > 1 ? 22 : 28}" font-weight="700" fill="#1e1b4b">${l}</text></g>`;
      }).join('')}
      <text x="160" y="178" text-anchor="middle" font-size="22" font-weight="700" fill="#fef3c7">'t kofschip</text>
    </svg>`;
  }

  // ---------- de speler ----------
  window.speelUitleg = function (el, { scenes, blob, titel, blobSVG, onKlaar }) {
    let i = 0, verst = 0, auto = true, sceneKlaar = false;
    let stopStem = () => {}, timers = [];
    const wacht = (ms, f) => timers.push(setTimeout(f, ms));
    const opruimen = () => { stopStem(); timers.forEach(clearTimeout); timers = []; };

    el.innerHTML = `<div class="film">
      <div class="film-kop"><b>🎬 ${esc(titel)}</b><span class="film-teller"></span></div>
      <div class="film-scherm">
        <div class="film-blob">${blobSVG(blob, 120)}</div>
        <div class="film-ballon" aria-live="polite"></div>
        <div class="film-beeld"></div>
      </div>
      <div class="film-balk">
        <button class="film-knop" data-k="terug" aria-label="Vorige">⏮</button>
        <button class="film-knop" data-k="pauze" aria-label="Pauze">⏸</button>
        <button class="film-knop" data-k="verder" aria-label="Volgende">⏭</button>
        <div class="film-lijn">${scenes.map((s, k) => `<button class="film-punt ${s.type === 'vraag' ? 'vraag' : ''}" data-s="${k}" aria-label="Deel ${k + 1}">${s.type === 'vraag' ? '?' : ''}</button>`).join('')}</div>
        <button class="film-knop" data-k="stem" aria-label="Geluid aan of uit">${stemAan ? '🔊' : '🔇'}</button>
      </div>
    </div>`;
    const $ = s => el.querySelector(s);
    const ballon = $('.film-ballon'), beeld = $('.film-beeld'), blobEl = $('.film-blob');

    function praat(tekst, klaar) {
      ballon.innerHTML = tekst;
      ballon.classList.remove('nieuw'); void ballon.offsetWidth; ballon.classList.add('nieuw');
      blobEl.classList.add('praat');
      stopStem();
      stopStem = spreek(tekst, () => { blobEl.classList.remove('praat'); klaar && klaar(); });
    }
    function balk() {
      $('.film-teller').textContent = `${i + 1} / ${scenes.length}`;
      el.querySelectorAll('.film-punt').forEach((p, k) => {
        p.classList.toggle('nu', k === i);
        p.classList.toggle('gezien', k < i || k <= verst - 1);
        p.disabled = k > verst;
      });
      $('[data-k=terug]').disabled = i === 0;
      $('[data-k=verder]').disabled = !(sceneKlaar || i < verst) || i === scenes.length - 1;
      $('[data-k=pauze]').textContent = auto ? '⏸' : '▶';
      $('[data-k=pauze]').setAttribute('aria-label', auto ? 'Pauze' : 'Afspelen');
    }
    function klaarMet() {
      sceneKlaar = true;
      verst = Math.max(verst, i + 1);
      balk();
      const s = scenes[i];
      if (auto && s.type !== 'vraag' && s.type !== 'klaar') wacht(1300, () => ga(i + 1));
    }
    function ga(n) {
      if (n < 0 || n >= scenes.length) return;
      opruimen();
      i = n; sceneKlaar = false;
      verst = Math.max(verst, i);
      speel(scenes[i]);
      balk();
    }

    function speel(s) {
      beeld.className = 'film-beeld soort-' + s.type;
      if (s.type === 'tekst') {
        beeld.innerHTML = `${s.titel ? `<div class="film-titel">${esc(s.titel)}</div>` : ''}${s.groot ? `<div class="film-groot">${s.groot}</div>` : ''}`;
        praat(esc(s.zeg), klaarMet);
      } else if (s.type === 'bouw') {
        beeld.innerHTML = '';
        let animKlaar = false, stemKlaar = false;
        const check = () => animKlaar && stemKlaar && klaarMet();
        s.regels.forEach((r, k) => wacht(400 + k * 1500, () => {
          beeld.insertAdjacentHTML('beforeend', regel(r));
          wacht(900, () => beeld.lastElementChild?.querySelectorAll('.tk-w').forEach(w => w.classList.add('weg')));
        }));
        wacht(400 + s.regels.length * 1500 + 600, () => { animKlaar = true; check(); });
        praat(esc(s.zeg), () => { stemKlaar = true; check(); });
      } else if (s.type === 'wissel') {
        beeld.innerHTML = regel(s.voor);
        let animKlaar = false, stemKlaar = false;
        const check = () => animKlaar && stemKlaar && klaarMet();
        wacht(2600, () => {
          beeld.querySelectorAll('.tk-p').forEach(p => p.classList.add('vlieg'));
          wacht(900, () => {
            beeld.insertAdjacentHTML('beforeend', `<div class="wissel-pijl">↓</div>${regel(s.na)}`);
            wacht(800, () => { animKlaar = true; check(); });
          });
        });
        praat(esc(s.zeg), () => { stemKlaar = true; check(); });
      } else if (s.type === 'schip') {
        beeld.innerHTML = schipSVG(s.licht);
        praat(esc(s.zeg), klaarMet);
      } else if (s.type === 'vraag') {
        const [voor, na] = s.vraag.split('___');
        beeld.innerHTML = `<div class="film-vraag">${esc(voor)}<span class="gat">?</span>${esc(na ?? '')}</div>
          <div class="film-opties">${s.opties.map(o => `<button class="optie" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
        praat('Jouw beurt! Kies het goede antwoord.');
        beeld.querySelectorAll('.optie').forEach(b => b.onclick = () => {
          if (sceneKlaar) return;
          if (b.dataset.o === s.juist) {
            b.classList.add('goed');
            beeld.querySelector('.gat').textContent = s.juist;
            beeld.querySelector('.gat').classList.add('ingevuld');
            beeld.querySelectorAll('.optie').forEach(x => { x.disabled = true; });
            const lof = ['Goed zo!', 'Super!', 'Helemaal goed!', 'Knap!'][Math.floor(Math.random() * 4)];
            praat(`✅ ${lof} ${esc(s.hint)}`, () => { sceneKlaar = true; verst = Math.max(verst, i + 1); balk(); if (auto) wacht(900, () => ga(i + 1)); });
          } else {
            b.classList.add('fout'); b.disabled = true;
            praat(`💫 Bijna! ${esc(s.hint)} Probeer het nog eens.`);
          }
        });
      } else if (s.type === 'klaar') {
        beeld.innerHTML = `<div class="film-titel">Dit onthoud je</div>
          <ul class="film-punten">${s.punten.map((p, k) => `<li style="animation-delay:${0.3 + k * 0.5}s">${esc(p)}</li>`).join('')}</ul>
          <button class="knop groen groot film-af" disabled>🚀 Klaar! Op naar het oefenen</button>`;
        const af = beeld.querySelector('.film-af');
        praat(esc(s.zeg), () => { af.disabled = false; klaarMet(); });
        wacht(4000, () => { af.disabled = false; }); // nooit langer wachten dan nodig
        af.onclick = () => { opruimen(); onKlaar(); };
      }
    }

    el.querySelector('.film-balk').addEventListener('click', e => {
      const k = e.target.closest('[data-k]')?.dataset.k;
      const p = e.target.closest('[data-s]');
      if (p && !p.disabled) return ga(Number(p.dataset.s));
      if (k === 'terug') ga(i - 1);
      if (k === 'verder') ga(i + 1);
      if (k === 'pauze') {
        auto = !auto;
        if (auto) ga(i); // opnieuw afspelen vanaf het begin van deze scène
        else { opruimen(); blobEl.classList.remove('praat'); balk(); }
      }
      if (k === 'stem') {
        stemAan = !stemAan;
        try { localStorage.setItem('sv-stem', stemAan ? 'aan' : 'uit'); } catch { /* geen opslag */ }
        e.target.textContent = stemAan ? '🔊' : '🔇';
        if (!stemAan && kanPraten) speechSynthesis.cancel();
      }
    });

    ga(0);
    // geeft een functie terug om de film te stoppen als het kind weggaat
    return opruimen;
  };
})();
