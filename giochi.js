// ===============================
// 1. MOTORE MINI-GIOCO: WORDLE
// ===============================
function avviaWordle(contenitore, item, onVittoria) {
  const parolaSegreta = normalizza(item.parola);
  const lunghezza = parolaSegreta.length;
  const maxTentativi = item.tentativi || 6;
  let tentativoCorrente = 0;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 12px;">
      ${item.istruzioni || `Indovina la parola di ${lunghezza} lettere in ${maxTentativi} tentativi.`}
    </p>
    <div id="wordle-griglia" class="wordle-griglia"></div>
    <form id="wordle-form" class="wordle-form">
      <input type="text" id="wordle-input" maxlength="${lunghezza}" placeholder="Parola di ${lunghezza} lettere..." autocomplete="off" required>
      <button type="submit" class="btn-principale">Invia</button>
    </form>
    <p id="wordle-msg" class="errore nascosto"></p>
    <button id="wordle-riprova" class="btn-secondario nascosto">🔄 Riprova da capo</button>
  `;

  const griglia = contenitore.querySelector("#wordle-griglia");
  const form = contenitore.querySelector("#wordle-form");
  const input = contenitore.querySelector("#wordle-input");
  const msg = contenitore.querySelector("#wordle-msg");
  const btnRiprova = contenitore.querySelector("#wordle-riprova");

  for (let r = 0; r < maxTentativi; r++) {
    const riga = document.createElement("div");
    riga.className = "wordle-riga";
    riga.style.gridTemplateColumns = `repeat(${lunghezza}, 1fr)`;
    for (let c = 0; c < lunghezza; c++) {
      const cella = document.createElement("div");
      cella.className = "wordle-cella";
      riga.appendChild(cella);
    }
    griglia.appendChild(riga);
  }

  setTimeout(() => input.focus(), 100);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const tentativo = normalizza(input.value);

    if (tentativo.length !== lunghezza) {
      msg.textContent = `Devi scrivere esattamente ${lunghezza} lettere!`;
      msg.classList.remove("nascosto");
      return;
    }

    msg.classList.add("nascosto");

    const stati = Array(lunghezza).fill("grigio");
    const conteggio = {};
    for (const lettera of parolaSegreta) {
      conteggio[lettera] = (conteggio[lettera] || 0) + 1;
    }

    for (let i = 0; i < lunghezza; i++) {
      if (tentativo[i] === parolaSegreta[i]) {
        stati[i] = "verde";
        conteggio[tentativo[i]]--;
      }
    }

    for (let i = 0; i < lunghezza; i++) {
      if (stati[i] !== "verde" && conteggio[tentativo[i]] > 0) {
        stati[i] = "giallo";
        conteggio[tentativo[i]]--;
      }
    }

    const celle = griglia.children[tentativoCorrente].children;
    for (let i = 0; i < lunghezza; i++) {
      celle[i].textContent = tentativo[i].toUpperCase();
      celle[i].classList.add(stati[i]);
    }

    tentativoCorrente++;
    input.value = "";

    if (tentativo === parolaSegreta) {
      form.classList.add("nascosto");
      setTimeout(() => onVittoria(), 700);
    } else if (tentativoCorrente >= maxTentativi) {
      form.classList.add("nascosto");
      msg.textContent = "Tentativi finiti! Nessun problema, puoi riprovare.";
      msg.classList.remove("nascosto");
      btnRiprova.classList.remove("nascosto");
    }
  });

  btnRiprova.addEventListener("click", () => {
    avviaWordle(contenitore, item, onVittoria);
  });
}

// ===============================
// 2. MOTORE MINI-GIOCO: INDOVINA IL COLORE (270 colori)
// ===============================
function avviaGiocoColore(contenitore, item, onVittoria) {
  function hexToRgb(hex) {
    const pulito = hex.replace("#", "").trim();
    return [
      parseInt(pulito.substring(0, 2), 16),
      parseInt(pulito.substring(2, 4), 16),
      parseInt(pulito.substring(4, 6), 16)
    ];
  }

  function hslToRgb(h, s, l) {
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60)       { r = c; g = x; b = 0; }
    else if (h < 120) { r = x; g = c; b = 0; }
    else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; }
    else if (h < 300) { r = x; g = 0; b = c; }
    else              { r = c; g = 0; b = x; }
    return [
      Math.round((r + m) * 255),
      Math.round((g + m) * 255),
      Math.round((b + m) * 255)
    ];
  }

  function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  function distanzaRgb(c1, c2) {
    return Math.hypot(c1[0] - c2[0], c1[1] - c2[1], c1[2] - c2[2]);
  }

  const colonne = 18;
  const righe = 15;
  const palette = [];

  for (let r = 0; r < righe; r++) {
    const luminosita = 16 + (r / (righe - 1)) * 74;
    const saturazione = r >= 12 ? 75 : 85;
    for (let c = 0; c < colonne; c++) {
      const tonalita = (c / colonne) * 360;
      const rgb = hslToRgb(tonalita, saturazione, luminosita);
      palette.push({ rgb, hex: rgbToHex(rgb[0], rgb[1], rgb[2]), r, c });
    }
  }

  const targetRgb = hexToRgb(item.coloreSegreto || "#89cff0");
  let indiceSegreto = 0;
  let distMin = Infinity;
  palette.forEach((col, i) => {
    const d = distanzaRgb(col.rgb, targetRgb);
    if (d < distMin) {
      distMin = d;
      indiceSegreto = i;
    }
  });
  palette[indiceSegreto].rgb = targetRgb;
  palette[indiceSegreto].hex = rgbToHex(targetRgb[0], targetRgb[1], targetRgb[2]);

  const tolleranza = item.tolleranza || 0;
  let indiceSelezionato = null;
  let tentativi = 0;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 10px;">
      ${item.istruzioni || "Trova il mio colore preferito tra questi 270!"}
    </p>
    <div id="colore-griglia" class="colore-griglia"></div>

    <div class="colore-controlli">
      <div id="colore-anteprima" class="colore-anteprima">?</div>
      <button id="colore-conferma" class="btn-principale" disabled>Seleziona un colore</button>
    </div>

    <div id="colore-feedback" class="colore-feedback nascosto"></div>
    <div id="colore-storico" class="colore-storico"></div>
    <button id="colore-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Evidenzia il colore giusto (solo test)
    </button>
  `;

  const grigliaEl = contenitore.querySelector("#colore-griglia");
  const anteprimaEl = contenitore.querySelector("#colore-anteprima");
  const confermaBtn = contenitore.querySelector("#colore-conferma");
  const feedbackEl = contenitore.querySelector("#colore-feedback");
  const storicoEl = contenitore.querySelector("#colore-storico");
  const debugBtn = contenitore.querySelector("#colore-debug-btn");

  palette.forEach((col, i) => {
    const cella = document.createElement("button");
    cella.type = "button";
    cella.className = "colore-cella";
    cella.style.backgroundColor = col.hex;
    cella.dataset.index = i;

    cella.addEventListener("click", () => {
      const prec = grigliaEl.querySelector(".selezionata");
      if (prec) prec.classList.remove("selezionata");
      cella.classList.add("selezionata");

      indiceSelezionato = i;
      anteprimaEl.style.backgroundColor = col.hex;
      anteprimaEl.textContent = "";
      confermaBtn.disabled = false;
      confermaBtn.textContent = "È questo!";
    });

    grigliaEl.appendChild(cella);
  });

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      grigliaEl.children[indiceSegreto].classList.toggle("colore-debug-target");
    });
  }

  confermaBtn.addEventListener("click", () => {
    if (indiceSelezionato === null) return;
    tentativi++;

    const scelto = palette[indiceSelezionato];
    const target = palette[indiceSegreto];
    const cellaEl = grigliaEl.children[indiceSelezionato];

    const distRighe = Math.abs(scelto.r - target.r);
    const distColonne = Math.min(
      Math.abs(scelto.c - target.c),
      colonne - Math.abs(scelto.c - target.c)
    );

    if (indiceSelezionato === indiceSegreto || (tolleranza > 0 && distRighe <= tolleranza && distColonne <= tolleranza)) {
      cellaEl.classList.add("colore-vinto");
      confermaBtn.disabled = true;
      confermaBtn.textContent = "TROVATO! 🎉";
      feedbackEl.innerHTML = `🎯 <strong>100% — PRESO!</strong> L'hai trovato in ${tentativi} ${tentativi === 1 ? "tentativo" : "tentativi"}!`;
      feedbackEl.classList.remove("nascosto");
      setTimeout(() => onVittoria(), 900);
      return;
    }

    cellaEl.classList.add("provata");
    const dist = distanzaRgb(scelto.rgb, target.rgb);
    const percentuale = Math.max(1, Math.min(99, Math.round((1 - dist / 442) * 100)));

    let stato = "❄️ Gelido!";
    if (percentuale >= 94) stato = "🌋 BOLLENTE! Ci sei quasi!";
    else if (percentuale >= 85) stato = "🔥 Fuoco!";
    else if (percentuale >= 72) stato = "🌤️ Fuochino...";
    else if (percentuale >= 55) stato = "💧 Acqua";

    let dritta = "";
    if (scelto.r < target.r - 1) dritta = " (prova più chiaro ↓)";
    else if (scelto.r > target.r + 1) dritta = " (prova più scuro ↑)";

    feedbackEl.innerHTML = `<strong>${percentuale}%</strong> — ${stato}${dritta}`;
    feedbackEl.classList.remove("nascosto");

    const chip = document.createElement("span");
    chip.className = "colore-chip";
    chip.innerHTML = `<span class="colore-pallino" style="background:${scelto.hex}"></span>${percentuale}%`;
    storicoEl.prepend(chip);
  });
}

// ===============================
// 3. MOTORE MINI-GIOCO: COLORA IL DISEGNO A INDIZI (SVG)
// ===============================
function avviaGiocoDisegno(contenitore, item, onVittoria) {
  const palette = item.palette || [
    { id: "rosso", nome: "Rosso", hex: "#ef4444" },
    { id: "blu", nome: "Blu", hex: "#3b82f6" },
    { id: "verde", nome: "Verde", hex: "#22c55e" },
    { id: "giallo", nome: "Giallo", hex: "#eab308" },
    { id: "arancione", nome: "Arancione", hex: "#f97316" }
  ];

  const nomiZone = {
    cappello: "Cappello",
    nastro: "Nastro del cappello",
    naso: "Naso",
    sciarpa: "Sciarpa",
    bottoni: "Bottoni",
    guanti: "Guanti"
  };

  let coloreAttivo = palette[0];
  const coloriScelti = {};

  const listaIndiziHtml = (item.indizi || [])
    .map((indizio) => `<li>${indizio}</li>`)
    .join("");

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 10px;">
      ${item.istruzioni || "Scegli un colore e clicca sulle parti del pupazzo seguendo gli indizi!"}
    </p>

    <div class="disegno-indizi">
      <ul>${listaIndiziHtml}</ul>
    </div>

    <div class="disegno-palette" id="disegno-palette"></div>

    <div class="disegno-area">
      <svg viewBox="0 0 220 225" class="disegno-svg" id="disegno-svg" aria-label="Pupazzo di neve da colorare">
        <circle cx="110" cy="166" r="46" fill="#f1f5f9" stroke="#334155" stroke-width="2.5" />
        <line x1="68" y1="145" x2="36" y2="122" stroke="#78350f" stroke-width="5" stroke-linecap="round" />
        <line x1="152" y1="145" x2="184" y2="122" stroke="#78350f" stroke-width="5" stroke-linecap="round" />

        <g class="disegno-zona" data-zona="guanti" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.2">
          <ellipse cx="30" cy="118" rx="12" ry="10" />
          <circle cx="39" cy="111" r="4.5" />
          <ellipse cx="190" cy="118" rx="12" ry="10" />
          <circle cx="181" cy="111" r="4.5" />
        </g>

        <circle cx="110" cy="96" r="30" fill="#f8fafc" stroke="#334155" stroke-width="2.5" />
        <circle cx="99" cy="87" r="3.2" fill="#0f172a" />
        <circle cx="121" cy="87" r="3.2" fill="#0f172a" />
        <path d="M 99 107 Q 110 116 121 107" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round" />

        <g class="disegno-zona" data-zona="bottoni" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.2">
          <circle cx="110" cy="148" r="6.5" />
          <circle cx="110" cy="167" r="6.5" />
          <circle cx="110" cy="186" r="6.5" />
        </g>

        <g class="disegno-zona" data-zona="sciarpa" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.2">
          <rect x="81" y="118" width="58" height="14" rx="7" />
          <path d="M 119 129 L 135 129 L 140 162 L 124 164 Z" stroke-linejoin="round" />
        </g>

        <g class="disegno-zona" data-zona="naso" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.2">
          <polygon points="108,92 108,104 140,98" stroke-linejoin="round" />
        </g>

        <g class="disegno-zona" data-zona="cappello" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.2">
          <rect x="85" y="16" width="50" height="48" rx="4" />
          <rect x="70" y="61" width="80" height="10" rx="5" />
        </g>

        <g class="disegno-zona" data-zona="nastro" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.2">
          <rect x="85" y="49" width="50" height="12" rx="2" />
        </g>
      </svg>
      <p id="disegno-stato" class="disegno-stato">Tocca una parte del pupazzo per colorarla</p>
    </div>

    <div class="disegno-azioni">
      <button type="button" id="disegno-reset" class="btn-secondario" style="margin-top: 0;">🔄 Pulisci</button>
      <button type="button" id="disegno-controlla" class="btn-principale">Controlla disegno</button>
    </div>

    <p id="disegno-feedback" class="errore nascosto"></p>
    <button type="button" id="disegno-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Colora soluzione (solo test)
    </button>
  `;

  const paletteEl = contenitore.querySelector("#disegno-palette");
  const svgEl = contenitore.querySelector("#disegno-svg");
  const statoEl = contenitore.querySelector("#disegno-stato");
  const feedbackEl = contenitore.querySelector("#disegno-feedback");
  const btnControlla = contenitore.querySelector("#disegno-controlla");
  const btnReset = contenitore.querySelector("#disegno-reset");
  const debugBtn = contenitore.querySelector("#disegno-debug-btn");
  const zoneEl = svgEl.querySelectorAll(".disegno-zona");

  palette.forEach((col, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "disegno-colore-btn" + (index === 0 ? " attivo" : "");
    btn.innerHTML = `<span class="disegno-goccia" style="background:${col.hex}"></span>${col.nome}`;
    btn.addEventListener("click", () => {
      paletteEl.querySelectorAll(".disegno-colore-btn").forEach((b) => b.classList.remove("attivo"));
      btn.classList.add("attivo");
      coloreAttivo = col;
    });
    paletteEl.appendChild(btn);
  });

  zoneEl.forEach((zonaEl) => {
    const nomeZona = zonaEl.dataset.zona;
    zonaEl.addEventListener("click", () => {
      zonaEl.setAttribute("fill", coloreAttivo.hex);
      coloriScelti[nomeZona] = coloreAttivo.id;
      statoEl.textContent = `Hai colorato: ${nomiZone[nomeZona]} (${coloreAttivo.nome})`;
      feedbackEl.classList.add("nascosto");
    });
  });

  btnReset.addEventListener("click", () => {
    zoneEl.forEach((zonaEl) => zonaEl.setAttribute("fill", "#cbd5e1"));
    Object.keys(coloriScelti).forEach((k) => delete coloriScelti[k]);
    statoEl.textContent = "Disegno pulito! Ricomincia pure.";
    feedbackEl.classList.add("nascosto");
  });

  btnControlla.addEventListener("click", () => {
    const soluzione = item.soluzione;
    const chiavi = Object.keys(soluzione);

    const mancanti = chiavi.filter((k) => !coloriScelti[k]);
    if (mancanti.length > 0) {
      const etichette = mancanti.map((k) => nomiZone[k]).join(", ");
      feedbackEl.textContent = `Manca ancora da colorare: ${etichette}.`;
      feedbackEl.classList.remove("nascosto");
      return;
    }

    let giuste = 0;
    chiavi.forEach((k) => {
      if (coloriScelti[k] === soluzione[k]) giuste++;
    });

    if (giuste === chiavi.length) {
      btnControlla.disabled = true;
      btnControlla.textContent = "PERFETTO! 🎉";
      feedbackEl.style.color = "#86efac";
      feedbackEl.textContent = "Tutte e 6 le zone sono esatte!";
      feedbackEl.classList.remove("nascosto");
      setTimeout(() => onVittoria(), 800);
    } else {
      feedbackEl.style.color = "#fca5a5";
      feedbackEl.textContent = `Quasi! Hai indovinato ${giuste} zone su ${chiavi.length}. Rileggi bene gli indizi!`;
      feedbackEl.classList.remove("nascosto");
    }
  });

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      zoneEl.forEach((zonaEl) => {
        const z = zonaEl.dataset.zona;
        const colId = item.soluzione[z];
        const colObj = palette.find((p) => p.id === colId);
        if (colObj) {
          zonaEl.setAttribute("fill", colObj.hex);
          coloriScelti[z] = colObj.id;
        }
      });
      statoEl.textContent = "Soluzione applicata (modalità test)";
    });
  }
}
// ===============================
// 4. MOTORE MINI-GIOCO: REBUS DI EMOJI (multiplo)
// ===============================
function avviaRebusEmoji(contenitore, item, onVittoria) {
  const elenco = item.rebus || [];
  const risolti = new Set();

  const istruzioniHtml = item.istruzioni
    ? `<p class="testo-indovinello" style="margin-bottom: 12px;">${item.istruzioni}</p>`
    : "";

  contenitore.innerHTML = `
    ${istruzioniHtml}
    <div id="rebus-lista" class="rebus-lista"></div>
  `;

  const listaEl = contenitore.querySelector("#rebus-lista");

  elenco.forEach((voce, idx) => {
    let errori = 0;
    const card = document.createElement("div");
    card.className = "rebus-card";

    const etichettaHtml = voce.etichetta
      ? `<span class="rebus-etichetta">${voce.etichetta}</span>`
      : "";

    card.innerHTML = `
      ${etichettaHtml}
      <div class="rebus-emoji">${voce.emoji}</div>
      <form class="rebus-form">
        <input type="text" placeholder="Scrivi il nome..." autocomplete="off" required>
        <button type="submit" class="btn-principale">OK</button>
      </form>
      <p class="errore nascosto"></p>
      <button type="button" class="btn-secondario nascosto" style="font-size: 0.8rem;">💡 Mostra indizio</button>
      <p class="indizio nascosto"></p>
      <p class="rebus-ok nascosto"></p>
    `;

    const form = card.querySelector(".rebus-form");
    const input = card.querySelector("input");
    const errEl = card.querySelector(".errore");
    const btnIndizio = card.querySelector(".btn-secondario");
    const txtIndizio = card.querySelector(".indizio");
    const okEl = card.querySelector(".rebus-ok");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (risolti.has(idx)) return;

      const tentativo = normalizza(input.value);
      const valide = voce.risposte.map(normalizza);

      if (valide.includes(tentativo)) {
        risolti.add(idx);
        card.classList.add("risolto");
        form.classList.add("nascosto");
        errEl.classList.add("nascosto");
        btnIndizio.classList.add("nascosto");
        txtIndizio.classList.add("nascosto");
        okEl.textContent = `✅ Esatto: ${voce.nomeMostrato || voce.risposte[0]}!`;
        okEl.classList.remove("nascosto");

        if (risolti.size === elenco.length) {
          setTimeout(() => onVittoria(), 700);
        }
      } else {
        errori++;
        errEl.textContent = "Non è lui/lei, riprova!";
        errEl.classList.remove("nascosto");
        if (errori >= 2 && voce.indizio && txtIndizio.classList.contains("nascosto")) {
          btnIndizio.classList.remove("nascosto");
        }
      }
    });

    btnIndizio.addEventListener("click", () => {
      txtIndizio.textContent = voce.indizio;
      txtIndizio.classList.remove("nascosto");
      btnIndizio.classList.add("nascosto");
    });

    listaEl.appendChild(card);
  });
}
// ===============================
// 5. MOTORE MINI-GIOCO: IL BOTTONE CHE SCAPPA
// ===============================
function avviaBottoneScappa(contenitore, item, onVittoria) {
  const maxFughe = item.fughe || 8;
  const frasi = item.frasi || [
    "Troppo lento! 😜",
    "Mancato!",
    "Ahah, quasi!",
    "Eh no, sono di qua!",
    "Dai che ci sei quasi...",
    "Scusa, oggi sono timido 🏃‍♂️",
    "Ancora uno sforzo!",
    "Va bene, va bene... mi arrendo! Cliccami 😅"
  ];

  let fughe = 0;
  let arreso = false;
  let ultimoX = null;
  let ultimoY = null;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 10px;">
      ${item.istruzioni || "Oggi niente indovinello! Ti basta cliccare il bottone qui sotto per aprire subito la sorpresa."}
    </p>
    <div id="scappa-arena" class="scappa-arena">
      <button type="button" id="btn-scappa" class="btn-scappa">🎁 Apri la sorpresa</button>
    </div>
    <p id="scappa-frase" class="scappa-frase">Dai, è facilissimo...</p>
  `;

  const arena = contenitore.querySelector("#scappa-arena");
  const btn = contenitore.querySelector("#btn-scappa");
  const fraseEl = contenitore.querySelector("#scappa-frase");

  // Posiziona il bottone al centro all'avvio
  function centraBottone() {
    const x = Math.max(8, (arena.clientWidth - btn.offsetWidth) / 2);
    const y = Math.max(8, (arena.clientHeight - btn.offsetHeight) / 2);
    btn.style.left = `${x}px`;
    btn.style.top = `${y}px`;
    ultimoX = x;
    ultimoY = y;
  }

  requestAnimationFrame(centraBottone);

  function faiScappare() {
    if (arreso) return;

    fughe++;
    const testoFrase = frasi[Math.min(fughe - 1, frasi.length - 1)];
    fraseEl.textContent = testoFrase;

    // Se ha raggiunto il limite, si arrende e torna cliccabile
    if (fughe >= maxFughe) {
      arreso = true;
      btn.classList.add("arreso");
      btn.textContent = "🏳️ Ok, mi arrendo! Cliccami";
      centraBottone();
      return;
    }

    // Calcola una nuova posizione dentro il riquadro, lontana da quella precedente
    const margine = 10;
    const maxX = Math.max(margine, arena.clientWidth - btn.offsetWidth - margine);
    const maxY = Math.max(margine, arena.clientHeight - btn.offsetHeight - margine);

    let nuovoX = margine;
    let nuovoY = margine;

    for (let tent = 0; tent < 12; tent++) {
      nuovoX = margine + Math.random() * (maxX - margine);
      nuovoY = margine + Math.random() * (maxY - margine);
      const dist = Math.hypot(nuovoX - (ultimoX ?? 0), nuovoY - (ultimoY ?? 0));
      if (dist > 75) break;
    }

    ultimoX = nuovoX;
    ultimoY = nuovoY;
    btn.style.left = `${nuovoX}px`;
    btn.style.top = `${nuovoY}px`;
  }

  // Su PC scappa appena ci passi sopra col mouse
  btn.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && !arreso) {
      faiScappare();
    }
  });

  // Su telefono (o se riescono a cliccarlo al volo su PC) scappa al tocco finché non si arrende
  btn.addEventListener("click", () => {
    if (!arreso) {
      faiScappare();
      return;
    }
    btn.disabled = true;
    btn.textContent = "PRESO! 🎉";
    fraseEl.textContent = "Finalmente ce l'hai fatta!";
    setTimeout(() => onVittoria(), 550);
  });
}
// ===============================
// 6. MOTORE MINI-GIOCO: ANAGRAMMA A TESSERE
// ===============================
function avviaAnagramma(contenitore, item, onVittoria) {
  const fraseOriginale = (item.frase || "").trim();
  const parole = fraseOriginale.split(/\s+/);
  const lettereTarget = normalizza(parole.join("")).toUpperCase().split("");
  const totLettere = lettereTarget.length;

  // Crea e mescola le tessere (Fisher-Yates) assicurandosi che non siano già in ordine
  const tessere = lettereTarget.map((char, idx) => ({ id: idx, char }));
  for (let i = tessere.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tessere[i], tessere[j]] = [tessere[j], tessere[i]];
  }
  if (tessere.map((t) => t.char).join("") === lettereTarget.join("") && tessere.length > 1) {
    [tessere[0], tessere[1]] = [tessere[1], tessere[0]];
  }

  const statoSlot = Array(totLettere).fill(null); // Contiene l'oggetto tessera inserito o null
  const ordineInserimento = [];
  let errori = 0;
  let risolto = false;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 12px;">
      ${item.istruzioni || "Clicca le lettere nell'ordine giusto per comporre la frase segreta!"}
    </p>

    <div id="anagramma-frase" class="anagramma-frase"></div>
    <div id="anagramma-tessere" class="anagramma-tessere"></div>

    <div class="anagramma-azioni">
      <button type="button" id="anagramma-indietro" class="btn-secondario" style="margin-top: 0;">⌫ Indietro</button>
      <button type="button" id="anagramma-reset" class="btn-secondario" style="margin-top: 0;">🔄 Ricomincia</button>
    </div>

    <p id="anagramma-feedback" class="errore nascosto"></p>
    <button type="button" id="anagramma-btn-indizio" class="btn-secondario nascosto" style="font-size: 0.85rem;">
      💡 Mostra un indizio
    </button>
    <p id="anagramma-indizio" class="indizio nascosto"></p>
    <button type="button" id="anagramma-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Componi frase (solo test)
    </button>
  `;

  const fraseEl = contenitore.querySelector("#anagramma-frase");
  const tessereEl = contenitore.querySelector("#anagramma-tessere");
  const btnIndietro = contenitore.querySelector("#anagramma-indietro");
  const btnReset = contenitore.querySelector("#anagramma-reset");
  const feedbackEl = contenitore.querySelector("#anagramma-feedback");
  const btnIndizio = contenitore.querySelector("#anagramma-btn-indizio");
  const txtIndizio = contenitore.querySelector("#anagramma-indizio");
  const debugBtn = contenitore.querySelector("#anagramma-debug-btn");

  const slotElements = [];
  const tesseraButtons = new Map();

  // Disegna gli spazi divisi parola per parola
  let indiceGlobale = 0;
  parole.forEach((parola) => {
    const gruppo = document.createElement("div");
    gruppo.className = "anagramma-parola";

    for (let i = 0; i < parola.length; i++) {
      const idx = indiceGlobale++;
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = "anagramma-slot";
      slot.addEventListener("click", () => rimuoviDaSlot(idx));
      gruppo.appendChild(slot);
      slotElements.push(slot);
    }

    fraseEl.appendChild(gruppo);
  });

  // Disegna le tessere cliccabili mescolate
  tessere.forEach((t) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "anagramma-tessera";
    btn.textContent = t.char;
    btn.addEventListener("click", () => inserisciTessera(t));
    tessereEl.appendChild(btn);
    tesseraButtons.set(t.id, btn);
  });

  function aggiornaGrafica() {
    slotElements.forEach((slot, idx) => {
      const contenuto = statoSlot[idx];
      if (contenuto) {
        slot.textContent = contenuto.char;
        slot.classList.add("pieno");
      } else {
        slot.textContent = "";
        slot.classList.remove("pieno");
      }
    });

    tessere.forEach((t) => {
      const usata = statoSlot.some((s) => s && s.id === t.id);
      const btn = tesseraButtons.get(t.id);
      btn.disabled = usata || risolto;
      btn.classList.toggle("usata", usata);
    });
  }

  function inserisciTessera(tessera) {
    if (risolto) return;
    const primoLibero = statoSlot.indexOf(null);
    if (primoLibero === -1) return;

    statoSlot[primoLibero] = tessera;
    ordineInserimento.push(primoLibero);
    feedbackEl.classList.add("nascosto");
    aggiornaGrafica();

    if (!statoSlot.includes(null)) {
      verificaFrase();
    }
  }

  function rimuoviDaSlot(idx) {
    if (risolto || !statoSlot[idx]) return;
    statoSlot[idx] = null;
    const pos = ordineInserimento.lastIndexOf(idx);
    if (pos !== -1) ordineInserimento.splice(pos, 1);
    feedbackEl.classList.add("nascosto");
    aggiornaGrafica();
  }

  function verificaFrase() {
    const composta = statoSlot.map((s) => s.char).join("");
    const attesa = lettereTarget.join("");

    if (composta === attesa) {
      risolto = true;
      slotElements.forEach((slot) => slot.classList.add("corretto"));
      btnIndietro.disabled = true;
      btnReset.disabled = true;
      feedbackEl.style.color = "#86efac";
      feedbackEl.textContent = "✨ Frase trovata!";
      feedbackEl.classList.remove("nascosto");
      aggiornaGrafica();
      setTimeout(() => onVittoria(), 900);
    } else {
      errori++;
      let giuste = 0;
      for (let i = 0; i < totLettere; i++) {
        if (statoSlot[i].char === lettereTarget[i]) giuste++;
      }

      fraseEl.classList.add("vibra");
      setTimeout(() => fraseEl.classList.remove("vibra"), 350);

      feedbackEl.style.color = "#fca5a5";
      feedbackEl.textContent = `Non è ancora nell'ordine giusto (${giuste} lettere su ${totLettere} al posto giusto). Tocca una lettera sopra per toglierla!`;
      feedbackEl.classList.remove("nascosto");

      if (errori >= 2 && item.indizio && txtIndizio.classList.contains("nascosto")) {
        btnIndizio.classList.remove("nascosto");
      }
    }
  }

  btnIndietro.addEventListener("click", () => {
    if (risolto || ordineInserimento.length === 0) return;
    const ultimoSlot = ordineInserimento.pop();
    statoSlot[ultimoSlot] = null;
    feedbackEl.classList.add("nascosto");
    aggiornaGrafica();
  });

  btnReset.addEventListener("click", () => {
    if (risolto) return;
    statoSlot.fill(null);
    ordineInserimento.length = 0;
    feedbackEl.classList.add("nascosto");
    aggiornaGrafica();
  });

  btnIndizio.addEventListener("click", () => {
    txtIndizio.textContent = item.indizio;
    txtIndizio.classList.remove("nascosto");
    btnIndizio.classList.add("nascosto");
  });

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      if (risolto) return;
      statoSlot.fill(null);
      ordineInserimento.length = 0;
      const usati = new Set();
      for (let i = 0; i < totLettere; i++) {
        const t = tessere.find((x) => x.char === lettereTarget[i] && !usati.has(x.id));
        if (t) {
          usati.add(t.id);
          statoSlot[i] = t;
          ordineInserimento.push(i);
        }
      }
      aggiornaGrafica();
      verificaFrase();
    });
  }
}
// ===============================
// 7. MOTORE MINI-GIOCO: PUZZLE SCORREVOLE (multi-livello)
// ===============================
function avviaPuzzle(contenitore, item, onVittoria) {
  const livelli = item.livelli || [
    { titolo: "Livello 1", lato: 3, mosseMescola: 20, immagine: "assets/puzzle1.jpg" },
    { titolo: "Livello 2", lato: 3, mosseMescola: 40, immagine: "assets/puzzle2.jpg" },
    { titolo: "Livello 3", lato: 3, mosseMescola: 65, immagine: "assets/puzzle3.jpg" }
  ];

  let indiceLivello = 0;

  // Genera una griglia garantita risolvibile facendo mosse valide a ritroso
  function generaGrigliaMescolata(lato, passi) {
    const totale = lato * lato;
    const vuota = totale - 1;
    const griglia = Array.from({ length: totale }, (_, i) => i);
    let posVuota = vuota;
    let ultimaPos = -1;

    for (let i = 0; i < passi; i++) {
      const r = Math.floor(posVuota / lato);
      const c = posVuota % lato;
      const vicini = [];
      if (r > 0) vicini.push(posVuota - lato);
      if (r < lato - 1) vicini.push(posVuota + lato);
      if (c > 0) vicini.push(posVuota - 1);
      if (c < lato - 1) vicini.push(posVuota + 1);

      const candidati = vicini.filter((v) => v !== ultimaPos);
      const scelta = candidati[Math.floor(Math.random() * candidati.length)];

      [griglia[posVuota], griglia[scelta]] = [griglia[scelta], griglia[posVuota]];
      ultimaPos = posVuota;
      posVuota = scelta;
    }

    // Evita che per puro caso torni già risolto
    const giaRisolto = griglia.every((val, idx) => val === idx);
    if (giaRisolto) {
      [griglia[totale - 1], griglia[totale - 2]] = [griglia[totale - 2], griglia[totale - 1]];
      [griglia[totale - 2], griglia[totale - 2 - lato]] = [griglia[totale - 2 - lato], griglia[totale - 2]];
    }

    return griglia;
  }

  function caricaLivello(idx) {
    const livello = livelli[idx];
    const lato = livello.lato || 3;
    const totale = lato * lato;
    const vuota = totale - 1;
    const passi = livello.mosseMescola || (lato === 4 ? 70 : 35);

    let griglia = generaGrigliaMescolata(lato, passi);
    let mosse = 0;
    let mostraNumeri = false;
    let livelloCompletato = false;
    let immaginePronta = false;

    const img = new Image();

    contenitore.innerHTML = `
      <p class="testo-indovinello" style="margin-bottom: 8px;">
        ${item.istruzioni || "Ricompone la foto facendo scorrere i tasselli!"}
      </p>

      <div class="puzzle-header">
        <span class="puzzle-livello-badge">Livello ${idx + 1} / ${livelli.length}${livello.titolo ? ` — ${livello.titolo}` : ""}</span>
        <span id="puzzle-mosse" class="puzzle-mosse">Mosse: 0</span>
      </div>

      <div class="puzzle-wrapper">
        <div id="puzzle-board" class="puzzle-board" style="grid-template-columns: repeat(${lato}, 1fr);"></div>
        <div id="puzzle-anteprima" class="puzzle-anteprima nascosto">
          <img id="puzzle-anteprima-img" src="${livello.immagine}" alt="Anteprima foto">
          <span class="puzzle-anteprima-label">Tocca per chiudere</span>
        </div>
      </div>

      <div class="puzzle-controlli">
        <button type="button" id="puzzle-btn-anteprima" class="btn-secondario" style="margin-top: 0;">👁️ Anteprima</button>
        <button type="button" id="puzzle-btn-numeri" class="btn-secondario" style="margin-top: 0;">🔢 Numeri</button>
        <button type="button" id="puzzle-btn-mescola" class="btn-secondario" style="margin-top: 0;">🔄 Mescola</button>
      </div>

      <p id="puzzle-feedback" class="puzzle-feedback nascosto"></p>
      <button type="button" id="puzzle-prossimo" class="btn-principale nascosto" style="margin-top: 10px;">
        Vai al livello ${idx + 2} →
      </button>
      <button type="button" id="puzzle-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
        🛠️ Risolvi livello (solo test)
      </button>
    `;

    const boardEl = contenitore.querySelector("#puzzle-board");
    const mosseEl = contenitore.querySelector("#puzzle-mosse");
    const anteprimaBox = contenitore.querySelector("#puzzle-anteprima");
    const btnAnteprima = contenitore.querySelector("#puzzle-btn-anteprima");
    const btnNumeri = contenitore.querySelector("#puzzle-btn-numeri");
    const btnMescola = contenitore.querySelector("#puzzle-btn-mescola");
    const feedbackEl = contenitore.querySelector("#puzzle-feedback");
    const btnProssimo = contenitore.querySelector("#puzzle-prossimo");
    const debugBtn = contenitore.querySelector("#puzzle-debug-btn");

    function disegnaGriglia() {
      boardEl.innerHTML = "";
      boardEl.classList.toggle("completato", livelloCompletato);

      let latoImg = 0, offsetX = 0, offsetY = 0, pezzoImg = 0;
      if (immaginePronta) {
        latoImg = Math.min(img.naturalWidth, img.naturalHeight);
        offsetX = (img.naturalWidth - latoImg) / 2;
        offsetY = (img.naturalHeight - latoImg) / 2;
        pezzoImg = latoImg / lato;
      }

      griglia.forEach((val, pos) => {
        const cella = document.createElement("button");
        cella.type = "button";
        cella.className = "puzzle-tassello";

        if (val === vuota && !livelloCompletato) {
          cella.classList.add("vuoto");
          cella.disabled = true;
          boardEl.appendChild(cella);
          return;
        }

        if (immaginePronta) {
          const canvas = document.createElement("canvas");
          canvas.width = 200;
          canvas.height = 200;
          const ctx = canvas.getContext("2d");
          const origR = Math.floor(val / lato);
          const origC = val % lato;
          ctx.drawImage(
            img,
            offsetX + origC * pezzoImg,
            offsetY + origR * pezzoImg,
            pezzoImg,
            pezzoImg,
            0,
            0,
            200,
            200
          );
          cella.appendChild(canvas);

          if (mostraNumeri && !livelloCompletato) {
            const num = document.createElement("span");
            num.className = "puzzle-numero-badge";
            num.textContent = val + 1;
            cella.appendChild(num);
          }
        } else {
          // Fallback pulito se la foto non è ancora stata messa nella cartella assets
          cella.classList.add("fallback");
          cella.textContent = val + 1;
        }

        if (!livelloCompletato) {
          cella.addEventListener("click", () => muoviTassello(pos));
        }

        boardEl.appendChild(cella);
      });
    }

    function muoviTassello(pos) {
      if (livelloCompletato) return;
      const posVuota = griglia.indexOf(vuota);
      const r1 = Math.floor(pos / lato), c1 = pos % lato;
      const r2 = Math.floor(posVuota / lato), c2 = posVuota % lato;

      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1) {
        [griglia[pos], griglia[posVuota]] = [griglia[posVuota], griglia[pos]];
        mosse++;
        mosseEl.textContent = `Mosse: ${mosse}`;

        if (griglia.every((val, i) => val === i)) {
          completaLivello();
        } else {
          disegnaGriglia();
        }
      }
    }

    function completaLivello() {
      livelloCompletato = true;
      disegnaGriglia();
      btnAnteprima.disabled = true;
      btnNumeri.disabled = true;
      btnMescola.disabled = true;

      if (idx < livelli.length - 1) {
        feedbackEl.textContent = `✅ Livello ${idx + 1} completato in ${mosse} mosse!`;
        feedbackEl.classList.remove("nascosto");
        btnProssimo.classList.remove("nascosto");
      } else {
        feedbackEl.textContent = `🎉 Tutti e ${livelli.length} i livelli completati!`;
        feedbackEl.classList.remove("nascosto");
        setTimeout(() => onVittoria(), 1000);
      }
    }

    btnAnteprima.addEventListener("click", () => {
      if (!immaginePronta) {
        feedbackEl.textContent = `Foto non trovata (${livello.immagine}): mettila nella cartella assets!`;
        feedbackEl.classList.remove("nascosto");
        return;
      }
      anteprimaBox.classList.toggle("nascosto");
    });

    anteprimaBox.addEventListener("click", () => {
      anteprimaBox.classList.add("nascosto");
    });

    btnNumeri.addEventListener("click", () => {
      mostraNumeri = !mostraNumeri;
      btnNumeri.textContent = mostraNumeri ? "🔢 Nascondi" : "🔢 Numeri";
      disegnaGriglia();
    });

    btnMescola.addEventListener("click", () => {
      if (livelloCompletato) return;
      griglia = generaGrigliaMescolata(lato, passi);
      mosse = 0;
      mosseEl.textContent = "Mosse: 0";
      disegnaGriglia();
    });

    btnProssimo.addEventListener("click", () => {
      indiceLivello++;
      caricaLivello(indiceLivello);
    });

    if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
      debugBtn.classList.remove("nascosto");
      debugBtn.addEventListener("click", () => {
        if (livelloCompletato) return;
        griglia = Array.from({ length: totale }, (_, i) => i);
        completaLivello();
      });
    }

    img.onload = () => {
      immaginePronta = true;
      disegnaGriglia();
    };
    img.onerror = () => {
      immaginePronta = false;
      disegnaGriglia();
    };
    img.src = livello.immagine;
    if (img.complete && img.naturalWidth > 0) {
      immaginePronta = true;
      disegnaGriglia();
    }
  }

  caricaLivello(indiceLivello);
}
// ===============================
// 8. MOTORE MINI-GIOCO: FERMA IL CRONOMETRO (ALLA CIECA)
// ===============================
function avviaCronometro(contenitore, item, onVittoria) {
  const minTempo = item.minTempo ?? 4.98;
  const maxTempo = item.maxTempo ?? 5.02;
  const nascondiDopo = item.nascondiDopo ?? 2.0;
  const obiettivo = (minTempo + maxTempo) / 2;

  let stato = "pronto"; // "pronto" | "in_corso" | "attesa" | "vinto"
  let inizioMs = 0;
  let rafId = null;
  let tentativi = 0;
  let migliorScarto = Infinity;
  let migliorTempo = null;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 12px;">
      ${item.istruzioni || `Ferma il cronometro tra <strong>${minTempo.toFixed(2)}s</strong> e <strong>${maxTempo.toFixed(2)}s</strong>! Dopo ${nascondiDopo} secondi il tempo sparirà.`}
    </p>

    <div class="crono-box">
      <div id="crono-display" class="crono-display">0.00<span class="crono-unita">s</span></div>
      <div id="crono-stato" class="crono-stato">Obiettivo: ${minTempo.toFixed(2)}s – ${maxTempo.toFixed(2)}s</div>
    </div>

    <button type="button" id="crono-btn" class="btn-principale crono-btn">▶️ Avvia cronometro</button>

    <div id="crono-feedback" class="crono-feedback nascosto"></div>
    <p id="crono-record" class="crono-record nascosto"></p>

    <button type="button" id="crono-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Simula 5.00s (solo test)
    </button>
  `;

  const displayEl = contenitore.querySelector("#crono-display");
  const statoEl = contenitore.querySelector("#crono-stato");
  const btn = contenitore.querySelector("#crono-btn");
  const feedbackEl = contenitore.querySelector("#crono-feedback");
  const recordEl = contenitore.querySelector("#crono-record");
  const debugBtn = contenitore.querySelector("#crono-debug-btn");

  function aggiornaLoop() {
    // Se il modale è stato chiuso mentre il timer girava, ferma il ciclo
    if (stato !== "in_corso" || !document.body.contains(displayEl)) {
      cancelAnimationFrame(rafId);
      return;
    }

    const trascorsi = (performance.now() - inizioMs) / 1000;

    if (trascorsi >= nascondiDopo) {
      if (!displayEl.classList.contains("cieco")) {
        displayEl.classList.add("cieco");
        displayEl.innerHTML = `?.??<span class="crono-unita">s</span>`;
        statoEl.textContent = "🙈 Alla cieca! Conta nella tua testa...";
      }
    } else {
      displayEl.innerHTML = `${trascorsi.toFixed(2)}<span class="crono-unita">s</span>`;
    }

    rafId = requestAnimationFrame(aggiornaLoop);
  }

  function avvia() {
    stato = "in_corso";
    inizioMs = performance.now();
    displayEl.classList.remove("cieco", "vinto", "perso");
    displayEl.innerHTML = `0.00<span class="crono-unita">s</span>`;
    statoEl.textContent = `Sparisce tra ${nascondiDopo} secondi...`;
    feedbackEl.classList.add("nascosto");

    btn.textContent = "⏹️ STOP!";
    btn.classList.add("stop");

    rafId = requestAnimationFrame(aggiornaLoop);
  }

  function ferma(tempoForzato = null) {
    cancelAnimationFrame(rafId);
    const grezzo = tempoForzato !== null ? tempoForzato : (performance.now() - inizioMs) / 1000;
    const tempo = Math.round(grezzo * 100) / 100;
    tentativi++;

    displayEl.classList.remove("cieco");
    displayEl.innerHTML = `${tempo.toFixed(2)}<span class="crono-unita">s</span>`;
    btn.classList.remove("stop");

    const scarto = Math.abs(tempo - obiettivo);
    if (scarto < migliorScarto) {
      migliorScarto = scarto;
      migliorTempo = tempo;
    }

    if (tempo >= minTempo && tempo <= maxTempo) {
      stato = "vinto";
      displayEl.classList.add("vinto");
      statoEl.textContent = "🎯 PRECISIONE CHIRURGICA!";
      btn.disabled = true;
      btn.textContent = "PRESO! 🎉";
      feedbackEl.className = "crono-feedback vinto";
      feedbackEl.innerHTML = `Incredibile! Fermato esattamente a <strong>${tempo.toFixed(2)}s</strong> (${tentativi} ${tentativi === 1 ? "tentativo" : "tentativi"}).`;
      feedbackEl.classList.remove("nascosto");
      setTimeout(() => onVittoria(), 1000);
      return;
    }

    // Tentativo fallito: mostra di quanto ha sbagliato e blocca il tasto per 400ms per evitare doppi tap
    stato = "attesa";
    displayEl.classList.add("perso");
    const diff = tempo - obiettivo;
    let messaggio = "";

    if (tempo < minTempo) {
      const mancanti = (minTempo - tempo).toFixed(2);
      messaggio = `⏩ Troppo presto! Ti mancavano almeno <strong>${mancanti}s</strong> (scarto da 5.00: ${diff.toFixed(2)}s).`;
    } else {
      const eccesso = (tempo - maxTempo).toFixed(2);
      messaggio = `🐢 Troppo tardi! Hai sforato di <strong>${eccesso}s</strong> (scarto da 5.00: +${diff.toFixed(2)}s).`;
    }

    statoEl.textContent = scarto <= 0.15 ? "😱 Ci sei andata vicinissima!" : "Riprova, ci prenderai la mano!";
    feedbackEl.className = "crono-feedback perso";
    feedbackEl.innerHTML = messaggio;
    feedbackEl.classList.remove("nascosto");

    recordEl.textContent = `Miglior tentativo finora: ${migliorTempo.toFixed(2)}s (tentativi: ${tentativi})`;
    recordEl.classList.remove("nascosto");

    btn.disabled = true;
    btn.textContent = "🔄 Riprova";
    setTimeout(() => {
      if (stato === "attesa") {
        stato = "pronto";
        btn.disabled = false;
      }
    }, 400);
  }

  // pointerdown elimina il ritardo del click per la massima precisione
  btn.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    if (stato === "pronto") {
      avvia();
    } else if (stato === "in_corso") {
      ferma();
    }
  });

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      if (stato === "vinto") return;
      ferma(5.0);
    });
  }
}
// ===============================
// 9. MOTORE MINI-GIOCO: TASTIERA IMPAZZITA
// ===============================
function avviaTastieraPazza(contenitore, item, onVittoria) {
  const parolaTarget = normalizza(item.parola || "ciao").toUpperCase();
  const maxLunghezza = Math.max(parolaTarget.length + 6, 12);

  // Crea una permutazione casuale di A-Z garantendo che nessun tasto scriva se stesso
  const lettere = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const mescolate = [...lettere];
  for (let i = mescolate.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mescolate[i], mescolate[j]] = [mescolate[j], mescolate[i]];
  }
  for (let i = 0; i < lettere.length; i++) {
    if (mescolate[i] === lettere[i]) {
      const prossimo = (i + 1) % lettere.length;
      [mescolate[i], mescolate[prossimo]] = [mescolate[prossimo], mescolate[i]];
    }
  }

  const mappa = {};
  const mappaInversa = {};
  lettere.forEach((l, i) => {
    mappa[l] = mescolate[i];
    mappaInversa[mescolate[i]] = l;
  });

  const righeQwerty = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M"]
  ];

  let testo = "";
  let risolto = false;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 10px;">
      ${item.istruzioni || `Facilissimo! Oggi ti basta scrivere <strong>"${parolaTarget}"</strong> qui sotto...`}
    </p>

    <div id="tastiera-display-box" class="tastiera-display-box">
      <span id="tastiera-display" class="tastiera-display"></span><span class="tastiera-cursore">|</span>
    </div>

    <p id="tastiera-stato" class="tastiera-stato">Inizia a scrivere...</p>

    <div id="tastiera-griglia" class="tastiera-griglia"></div>

    <div class="tastiera-azioni">
      <button type="button" id="tastiera-pulisci" class="btn-secondario" style="margin-top: 0;">🔄 Pulisci</button>
      <button type="button" id="tastiera-invia" class="btn-principale">Invia</button>
    </div>

    <p id="tastiera-feedback" class="errore nascosto"></p>
    <button type="button" id="tastiera-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Rivela i tasti giusti (solo test)
    </button>
  `;

  const displayBox = contenitore.querySelector("#tastiera-display-box");
  const displayEl = contenitore.querySelector("#tastiera-display");
  const statoEl = contenitore.querySelector("#tastiera-stato");
  const grigliaEl = contenitore.querySelector("#tastiera-griglia");
  const btnPulisci = contenitore.querySelector("#tastiera-pulisci");
  const btnInvia = contenitore.querySelector("#tastiera-invia");
  const feedbackEl = contenitore.querySelector("#tastiera-feedback");
  const debugBtn = contenitore.querySelector("#tastiera-debug-btn");

  const bottoniTasti = {};

  // Costruisce la tastiera QWERTY sullo schermo
  righeQwerty.forEach((riga, idxRiga) => {
    const rigaEl = document.createElement("div");
    rigaEl.className = "tastiera-riga" + (idxRiga === 1 ? " riga-media" : "");

    riga.forEach((tasto) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tastiera-tasto";
      btn.textContent = tasto;
      btn.addEventListener("click", () => premiLettera(tasto));
      rigaEl.appendChild(btn);
      bottoniTasti[tasto] = btn;
    });

    // Aggiunge il tasto Cancella in fondo alla terza riga
    if (idxRiga === 2) {
      const btnCanc = document.createElement("button");
      btnCanc.type = "button";
      btnCanc.className = "tastiera-tasto tastiera-canc";
      btnCanc.textContent = "⌫";
      btnCanc.addEventListener("click", cancellaUno);
      rigaEl.appendChild(btnCanc);
    }

    grigliaEl.appendChild(rigaEl);
  });

  function aggiornaDisplay() {
    displayEl.textContent = testo;
  }

  function premiLettera(tasto) {
    if (risolto) return;

    const btn = bottoniTasti[tasto];
    if (btn) {
      btn.classList.add("premuto");
      setTimeout(() => btn.classList.remove("premuto"), 140);
    }

    if (testo.length >= maxLunghezza) {
      feedbackEl.style.color = "#fca5a5";
      feedbackEl.textContent = "Troppo lungo! Cancella qualche lettera con ⌫ o Pulisci.";
      feedbackEl.classList.remove("nascosto");
      return;
    }

    const uscita = mappa[tasto];
    testo += uscita;
    aggiornaDisplay();
    statoEl.textContent = `Hai premuto "${tasto}" → è uscito "${uscita}"`;
    feedbackEl.classList.add("nascosto");

    if (testo === parolaTarget) {
      completaGioco();
    }
  }

  function cancellaUno() {
    if (risolto || testo.length === 0) return;
    testo = testo.slice(0, -1);
    aggiornaDisplay();
    feedbackEl.classList.add("nascosto");
    if (testo === parolaTarget) {
      completaGioco();
    }
  }

  function controlla() {
    if (risolto) return;
    if (testo === parolaTarget) {
      completaGioco();
      return;
    }

    displayBox.classList.add("vibra");
    setTimeout(() => displayBox.classList.remove("vibra"), 350);
    feedbackEl.style.color = "#fca5a5";
    feedbackEl.textContent = testo.length === 0
      ? `Scrivi "${parolaTarget}" prima di inviare!`
      : `Hai scritto "${testo}"... non sembra proprio "${parolaTarget}" 😅`;
    feedbackEl.classList.remove("nascosto");
  }

  function completaGioco() {
    risolto = true;
    displayBox.classList.add("vinto");
    btnInvia.disabled = true;
    btnPulisci.disabled = true;
    btnInvia.textContent = "DOMATA! 🎉";
    statoEl.textContent = "Ce l'hai fatta nonostante la tastiera rotta!";
    feedbackEl.style.color = "#86efac";
    feedbackEl.textContent = `✅ "${parolaTarget}" scritto alla perfezione!`;
    feedbackEl.classList.remove("nascosto");
    document.removeEventListener("keydown", gestisciTastieraFisica);
    setTimeout(() => onVittoria(), 850);
  }

  btnPulisci.addEventListener("click", () => {
    if (risolto) return;
    testo = "";
    aggiornaDisplay();
    statoEl.textContent = "Pulito! Riprova a scrivere.";
    feedbackEl.classList.add("nascosto");
  });

  btnInvia.addEventListener("click", controlla);

  // Permette di usare anche la tastiera fisica del PC
  function gestisciTastieraFisica(e) {
    if (risolto || !document.body.contains(displayEl)) {
      document.removeEventListener("keydown", gestisciTastieraFisica);
      return;
    }
    if (contenitore.offsetParent === null) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const k = e.key.toUpperCase();
    if (/^[A-Z]$/.test(k)) {
      e.preventDefault();
      premiLettera(k);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      cancellaUno();
    } else if (e.key === "Enter") {
      e.preventDefault();
      controlla();
    }
  }

  document.addEventListener("keydown", gestisciTastieraFisica);

  // Aiuto rapido in modalità test
  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      const sequenza = parolaTarget.split("").map((ch) => mappaInversa[ch]);
      sequenza.forEach((tasto) => {
        if (bottoniTasti[tasto]) bottoniTasti[tasto].classList.add("debug-hint");
      });
      statoEl.textContent = `🛠️ Premi in ordine: ${sequenza.join(" → ")}`;
    });
  }
}
// ===============================
// 10. MOTORE MINI-GIOCO: MINI-SUDOKU (4x4 o 6x6)
// ===============================
function avviaMiniSudoku(contenitore, item, onVittoria) {
  const iniziale = item.griglia || [
    [2, 0, 1, 0],
    [0, 3, 0, 4],
    [4, 0, 3, 0],
    [0, 2, 0, 1]
  ];

  const lato = iniziale.length; // 4 per 4x4, 6 per 6x6
  const boxRighe = 2;
  const boxColonne = lato === 6 ? 3 : 2;

  // Copia modificabile della griglia
  const griglia = iniziale.map((riga) => [...riga]);
  let selezionata = null; // { r, c }
  let risolto = false;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 12px;">
      ${item.istruzioni || `Completa la griglia inserendo i numeri da 1 a ${lato} senza ripeterli in nessuna riga, colonna o riquadro!`}
    </p>

    <div id="sudoku-board" class="sudoku-board" style="grid-template-columns: repeat(${lato}, 1fr);"></div>

    <div id="sudoku-tastierino" class="sudoku-tastierino"></div>

    <div class="sudoku-azioni">
      <button type="button" id="sudoku-reset" class="btn-secondario" style="margin-top: 0;">🔄 Ricomincia</button>
    </div>

    <p id="sudoku-feedback" class="errore nascosto"></p>
    <button type="button" id="sudoku-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Risolvi Sudoku (solo test)
    </button>
  `;

  const boardEl = contenitore.querySelector("#sudoku-board");
  const tastierinoEl = contenitore.querySelector("#sudoku-tastierino");
  const btnReset = contenitore.querySelector("#sudoku-reset");
  const feedbackEl = contenitore.querySelector("#sudoku-feedback");
  const debugBtn = contenitore.querySelector("#sudoku-debug-btn");

  const celleEl = [];

  // Costruisce la griglia
  for (let r = 0; r < lato; r++) {
    celleEl[r] = [];
    for (let c = 0; c < lato; c++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sudoku-cella";

      if (iniziale[r][c] !== 0) {
        btn.classList.add("fissa");
      } else {
        btn.addEventListener("click", () => {
          if (risolto) return;
          selezionata = { r, c };
          aggiornaGrafica();
        });
      }

      // Bordi più spessi per separare i riquadri
      if ((c + 1) % boxColonne === 0 && c < lato - 1) {
        btn.classList.add("bordo-dx");
      }
      if ((r + 1) % boxRighe === 0 && r < lato - 1) {
        btn.classList.add("bordo-giu");
      }

      boardEl.appendChild(btn);
      celleEl[r][c] = btn;
    }
  }

  // Costruisce il tastierino numerico (1..lato + Cancella)
  for (let n = 1; n <= lato; n++) {
    const btnNum = document.createElement("button");
    btnNum.type = "button";
    btnNum.className = "sudoku-num-btn";
    btnNum.textContent = n;
    btnNum.addEventListener("click", () => impostaNumero(n));
    tastierinoEl.appendChild(btnNum);
  }

  const btnCanc = document.createElement("button");
  btnCanc.type = "button";
  btnCanc.className = "sudoku-num-btn sudoku-canc";
  btnCanc.textContent = "⌫";
  btnCanc.addEventListener("click", () => impostaNumero(0));
  tastierinoEl.appendChild(btnCanc);

  function haConflitto(r, c) {
    const val = griglia[r][c];
    if (val === 0) return false;

    for (let i = 0; i < lato; i++) {
      if (i !== c && griglia[r][i] === val) return true;
      if (i !== r && griglia[i][c] === val) return true;
    }

    const startR = Math.floor(r / boxRighe) * boxRighe;
    const startC = Math.floor(c / boxColonne) * boxColonne;
    for (let rr = startR; rr < startR + boxRighe; rr++) {
      for (let cc = startC; cc < startC + boxColonne; cc++) {
        if ((rr !== r || cc !== c) && griglia[rr][cc] === val) return true;
      }
    }
    return false;
  }

  function aggiornaGrafica() {
    let conflittiPresenti = false;

    for (let r = 0; r < lato; r++) {
      for (let c = 0; c < lato; c++) {
        const cella = celleEl[r][c];
        const val = griglia[r][c];
        cella.textContent = val === 0 ? "" : val;

        const isSel = selezionata && selezionata.r === r && selezionata.c === c;
        cella.classList.toggle("selezionata", Boolean(isSel) && !risolto);

        const conflitto = haConflitto(r, c);
        if (conflitto) conflittiPresenti = true;
        cella.classList.toggle("errore-cella", conflitto && !risolto);
        cella.classList.toggle("vinta", risolto);
      }
    }

    if (!risolto) {
      if (conflittiPresenti) {
        feedbackEl.style.color = "#fca5a5";
        feedbackEl.textContent = "Occhio! C'è un numero ripetuto (evidenziato in rosso).";
        feedbackEl.classList.remove("nascosto");
      } else {
        feedbackEl.classList.add("nascosto");
      }
    }
  }

  function verificaVittoria() {
    for (let r = 0; r < lato; r++) {
      for (let c = 0; c < lato; c++) {
        if (griglia[r][c] === 0 || haConflitto(r, c)) return false;
      }
    }
    return true;
  }

  function impostaNumero(num) {
    if (risolto) return;
    if (!selezionata) {
      feedbackEl.style.color = "#fde68a";
      feedbackEl.textContent = "Prima tocca una casella vuota nella griglia!";
      feedbackEl.classList.remove("nascosto");
      return;
    }

    const { r, c } = selezionata;
    if (iniziale[r][c] !== 0) return;

    griglia[r][c] = num;

    if (verificaVittoria()) {
      risolto = true;
      selezionata = null;
      btnReset.disabled = true;
      aggiornaGrafica();
      feedbackEl.style.color = "#86efac";
      feedbackEl.textContent = "🎯 Mini-Sudoku completato!";
      feedbackEl.classList.remove("nascosto");
      document.removeEventListener("keydown", gestisciTastiera);
      setTimeout(() => onVittoria(), 850);
    } else {
      aggiornaGrafica();
    }
  }

  btnReset.addEventListener("click", () => {
    if (risolto) return;
    for (let r = 0; r < lato; r++) {
      for (let c = 0; c < lato; c++) {
        griglia[r][c] = iniziale[r][c];
      }
    }
    selezionata = null;
    aggiornaGrafica();
  });

  // Permette di usare i numeri della tastiera da PC
  function gestisciTastiera(e) {
    if (risolto || !document.body.contains(boardEl)) {
      document.removeEventListener("keydown", gestisciTastiera);
      return;
    }
    if (contenitore.offsetParent === null) return;

    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= lato) {
      e.preventDefault();
      impostaNumero(n);
    } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
      e.preventDefault();
      impostaNumero(0);
    }
  }

  document.addEventListener("keydown", gestisciTastiera);

  // Aiuto rapido in modalità test
  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST && item.soluzione) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      if (risolto) return;
      for (let r = 0; r < lato; r++) {
        for (let c = 0; c < lato; c++) {
          griglia[r][c] = item.soluzione[r][c];
        }
      }
      risolto = true;
      selezionata = null;
      btnReset.disabled = true;
      aggiornaGrafica();
      feedbackEl.style.color = "#86efac";
      feedbackEl.textContent = "🎯 Mini-Sudoku completato! (modalità test)";
      feedbackEl.classList.remove("nascosto");
      document.removeEventListener("keydown", gestisciTastiera);
      setTimeout(() => onVittoria(), 700);
    });
  }

  // Seleziona automaticamente la prima casella vuota all'apertura
  for (let r = 0; r < lato && !selezionata; r++) {
    for (let c = 0; c < lato && !selezionata; c++) {
      if (iniziale[r][c] === 0) selezionata = { r, c };
    }
  }

  aggiornaGrafica();
}
// ===============================
// 11. MOTORE MINI-GIOCO: TROVA L'INTRUSO NELLA FOLLA (3 round)
// ===============================
function avviaTrovaIntruso(contenitore, item, onVittoria) {
  const rounds = item.rounds || [
    { colonne: 5, righe: 5, folla: "🎄", intruso: "🌲", secondi: 15 },
    { colonne: 6, righe: 6, folla: "🎅", intruso: "🤶", secondi: 15 },
    { colonne: 7, righe: 7, folla: "😊", intruso: "😉", secondi: 15 }
  ];

  let indiceRound = 0;
  let timerId = null;

  function fermaTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  // Schermata iniziale così il timer non parte mentre legge le istruzioni
  function mostraIntro() {
    fermaTimer();
    contenitore.innerHTML = `
      <p class="testo-indovinello" style="margin-bottom: 14px;">
        ${item.istruzioni || `Supera ${rounds.length} round trovando l'unica emoji diversa prima che scada il tempo!`}
      </p>
      <div class="intruso-intro-box">
        <div class="intruso-intro-icone">🔍 👀 ⏱️</div>
        <p class="intruso-intro-desc">
          Ogni round diventa più fitto e hai solo <strong>${rounds[0].secondi || 15} secondi</strong> per trovarlo.
        </p>
        <button type="button" id="intruso-inizia" class="btn-principale">▶️ Inizia Round 1</button>
      </div>
    `;

    contenitore.querySelector("#intruso-inizia").addEventListener("click", () => {
      avviaRound(0);
    });
  }

  function avviaRound(idx) {
    fermaTimer();
    const round = rounds[idx];
    const colonne = round.colonne || 5;
    const righe = round.righe || 5;
    const totale = colonne * righe;
    const durataSec = round.secondi || 15;
    const posIntruso = Math.floor(Math.random() * totale);

    let inCorso = true;
    const inizioMs = performance.now();

    const fontSize =
      colonne >= 12
        ? "clamp(0.85rem, 3.8vw, 1.1rem)"
        : colonne >= 10
        ? "clamp(0.95rem, 4.2vw, 1.2rem)"
        : colonne >= 8
        ? "clamp(1.05rem, 4.6vw, 1.3rem)"
        : "clamp(1.25rem, 5.4vw, 1.55rem)";

    const classeDensa = colonne >= 9 ? "densa" : "";

    contenitore.innerHTML = `
      <div class="intruso-header">
        <span class="intruso-badge">Round ${idx + 1} / ${rounds.length}</span>
        <span id="intruso-timer-txt" class="intruso-timer-txt">⏱️ ${durataSec.toFixed(1)}s</span>
      </div>

      <div class="intruso-barra-bg">
        <div id="intruso-barra-fill" class="intruso-barra-fill"></div>
      </div>

<div id="intruso-griglia" class="intruso-griglia ${classeDensa}" style="grid-template-columns: repeat(${colonne}, 1fr);"></div>
      <p id="intruso-feedback" class="intruso-feedback nascosto"></p>

      <button type="button" id="intruso-prossimo" class="btn-principale nascosto" style="margin-top: 10px;">
        ▶️ Vai al Round ${idx + 2}
      </button>
      <button type="button" id="intruso-riprova" class="btn-principale nascosto" style="margin-top: 10px;">
        🔄 Riprova Round ${idx + 1}
      </button>
      <button type="button" id="intruso-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
        🛠️ Evidenzia intruso (solo test)
      </button>
    `;

    const timerTxt = contenitore.querySelector("#intruso-timer-txt");
    const barraFill = contenitore.querySelector("#intruso-barra-fill");
    const grigliaEl = contenitore.querySelector("#intruso-griglia");
    const feedbackEl = contenitore.querySelector("#intruso-feedback");
    const btnProssimo = contenitore.querySelector("#intruso-prossimo");
    const btnRiprova = contenitore.querySelector("#intruso-riprova");
    const debugBtn = contenitore.querySelector("#intruso-debug-btn");

    const celle = [];

    for (let i = 0; i < totale; i++) {
      const cella = document.createElement("button");
      cella.type = "button";
      cella.className = "intruso-cella";
      cella.style.fontSize = fontSize;
      cella.textContent = i === posIntruso ? round.intruso : round.folla;

      cella.addEventListener("click", () => {
        if (!inCorso) return;

        if (i === posIntruso) {
          // Trovato!
          inCorso = false;
          fermaTimer();
          const impiegati = ((performance.now() - inizioMs) / 1000).toFixed(1);
          cella.classList.add("trovata");
          grigliaEl.classList.add("finito");

          if (idx < rounds.length - 1) {
            feedbackEl.className = "intruso-feedback vinto";
            feedbackEl.textContent = `✅ Occhio di falco! Trovato in ${impiegati}s!`;
            feedbackEl.classList.remove("nascosto");
            btnProssimo.classList.remove("nascosto");
          } else {
            feedbackEl.className = "intruso-feedback vinto";
            feedbackEl.textContent = `🎉 Tutti e ${rounds.length} i round superati! (Ultimo in ${impiegati}s)`;
            feedbackEl.classList.remove("nascosto");
            setTimeout(() => onVittoria(), 900);
          }
        } else {
          // Emoji sbagliata: lampeggio rosso rapido
          cella.classList.remove("sbagliata", "vibra");
          void cella.offsetWidth;
          cella.classList.add("sbagliata", "vibra");
          setTimeout(() => cella.classList.remove("sbagliata", "vibra"), 350);
        }
      });

      grigliaEl.appendChild(cella);
      celle.push(cella);
    }

    // Countdown fluido ogni 50ms
    timerId = setInterval(() => {
      if (!inCorso || !document.body.contains(grigliaEl)) {
        fermaTimer();
        return;
      }

      const trascorsi = (performance.now() - inizioMs) / 1000;
      const rimasti = Math.max(0, durataSec - trascorsi);
      const perc = (rimasti / durataSec) * 100;

      timerTxt.textContent = `⏱️ ${rimasti.toFixed(1)}s`;
      barraFill.style.width = `${perc}%`;

      if (rimasti <= 5) {
        timerTxt.classList.add("urgente");
        barraFill.classList.add("urgente");
      }

      if (rimasti <= 0) {
        inCorso = false;
        fermaTimer();
        celle[posIntruso].classList.add("rivelata");
        grigliaEl.classList.add("finito");
        feedbackEl.className = "intruso-feedback perso";
        feedbackEl.textContent = "⏰ Tempo scaduto! Eccolo evidenziato lì. Riprova!";
        feedbackEl.classList.remove("nascosto");
        btnRiprova.classList.remove("nascosto");
      }
    }, 50);

    btnProssimo.addEventListener("click", () => {
      indiceRound = idx + 1;
      avviaRound(indiceRound);
    });

    btnRiprova.addEventListener("click", () => {
      avviaRound(idx);
    });

    if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
      debugBtn.classList.remove("nascosto");
      debugBtn.addEventListener("click", () => {
        celle[posIntruso].classList.toggle("intruso-debug");
      });
    }
  }

  mostraIntro();
}
// ===============================
// 12. MOTORE MINI-GIOCO: LA PASSWORD IMPOSSIBILE
// ===============================
function avviaPasswordImpossibile(contenitore, item, onVittoria) {
  const nomeInverso = (item.nomeInverso || "amla").toLowerCase();
  const sommaTarget = item.sommaCifre ?? 12;
  const meseTarget = (item.mese || "dicembre").toLowerCase();
  const numeroFinale = String(item.numeroFinale ?? "25");

  const animaliEmoji = [
    "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵",
    "🙈", "🙉", "🙊", "🐒", "🐔", "🐧", "🐦", "🐤", "🐣", "🐥", "🦆", "🦅", "🦉", "🦇", "🐺",
    "🐗", "🐴", "🦄", "🐝", "🪱", "🐛", "🦋", "🐌", "🐞", "🐜", "🪰", "🪲", "🪳", "🦟", "🦗",
    "🕷", "🦂", "🐢", "🐍", "🦎", "🦖", "🦕", "🐙", "🦑", "🦐", "🦞", "🦀", "🐡", "🐠", "🐟",
    "🐬", "🐳", "🐋", "🦈", "🦭", "🐊", "🐅", "🐆", "🦓", "🦍", "🦧", "🦣", "🐘", "🦛", "🦏",
    "🐪", "🐫", "🦒", "🦘", "🦬", "🐃", "🐂", "🐄", "🐎", "🐖", "🐏", "🐑", "🦙", "🐐", "🦌",
    "🐕", "🐩", "🦮", "🐈", "🐓", "🦃", "🦚", "🦜", "🦢", "🦩", "🕊", "🐇", "🦝", "🦨", "🦡",
    "🦫", "🦦", "🦥", "🐁", "🐀", "🐿", "🦔", "🐉", "🐲", "🐾"
  ];

  // Barra mista (animali + oggetti) utile soprattutto su PC
  const emojiRapide = ["🎄", "🍕", "🦊", "⭐", "🐧", "🎸", "🐱", "❄️", "🐶", "🎁"];

  function calcolaSommaCifre(pw) {
    const cifre = pw.match(/\d/g);
    if (!cifre) return 0;
    return cifre.reduce((tot, c) => tot + parseInt(c, 10), 0);
  }

  function contieneAnimale(pw) {
    const pulita = pw.replace(/\uFE0F/g, "");
    return animaliEmoji.some((e) => pulita.includes(e));
  }

  const regole = [
    {
      num: 1,
      testo: () => "La password deve essere lunga almeno <strong>6 caratteri</strong>.",
      valida: (pw) => Array.from(pw).length >= 6
    },
    {
      num: 2,
      testo: () => "Deve contenere almeno <strong>una lettera maiuscola</strong> e <strong>un carattere speciale</strong> (es. ! ? @ # *).",
      valida: (pw) => /[A-ZÀ-Ü]/.test(pw) && /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?€£~§°]/.test(pw)
    },
    {
      num: 3,
      testo: (pw) => `Tutte le cifre nella password devono sommare esattamente <strong>${sommaTarget}</strong> <span class="pw-extra">(somma attuale: ${calcolaSommaCifre(pw)})</span>.`,
      valida: (pw) => calcolaSommaCifre(pw) === sommaTarget
    },
    {
      num: 4,
      testo: () => "Deve contenere il <strong>mese di Natale</strong> (in italiano).",
      valida: (pw) => pw.toLowerCase().includes(meseTarget)
    },
    {
      num: 5,
      testo: () => "Deve contenere il <strong>tuo nome scritto al contrario</strong>.",
      valida: (pw) => pw.toLowerCase().includes(nomeInverso)
    },
    {
      num: 6,
      testo: () => "Deve contenere l'<strong>emoji di un animale</strong>.",
      valida: (pw) => contieneAnimale(pw)
    },
    {
      num: 7,
      testo: () => `Colpo di scena: deve contenere il numero del <strong>giorno di Natale (${numeroFinale})</strong>!`,
      valida: (pw) => pw.includes(numeroFinale)
    }
  ];

  let regoleSbloccate = 1;
  let risolto = false;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 10px;">
      ${item.istruzioni || "Crea una password che rispetti tutte le regole... man mano che compaiono!"}
    </p>

    <div class="pw-input-wrap">
      <textarea id="pw-input" class="pw-input" rows="2" placeholder="Scrivi qui la tua password..." autocomplete="off" spellcheck="false"></textarea>
      <div class="pw-meta">
        <span id="pw-contatore">0 caratteri</span>
        <span id="pw-progresso">Regole superate: 0 / ${regole.length}</span>
      </div>
    </div>

    <div id="pw-emoji-bar" class="pw-emoji-bar nascosto">
      <span class="pw-emoji-label">Emoji rapide:</span>
      <div id="pw-emoji-lista" class="pw-emoji-lista"></div>
    </div>

    <button type="button" id="pw-conferma" class="btn-principale pw-conferma nascosto">
      🔓 Password perfetta! Clicca per sbloccare
    </button>

    <div id="pw-regole" class="pw-regole"></div>

    <button type="button" id="pw-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Compila password valida (solo test)
    </button>
  `;

  const inputEl = contenitore.querySelector("#pw-input");
  const contatoreEl = contenitore.querySelector("#pw-contatore");
  const progressoEl = contenitore.querySelector("#pw-progresso");
  const emojiBarEl = contenitore.querySelector("#pw-emoji-bar");
  const emojiListaEl = contenitore.querySelector("#pw-emoji-lista");
  const btnConferma = contenitore.querySelector("#pw-conferma");
  const regoleEl = contenitore.querySelector("#pw-regole");
  const debugBtn = contenitore.querySelector("#pw-debug-btn");

  // Popola i bottoni emoji rapidi
  emojiRapide.forEach((em) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pw-emoji-btn";
    btn.textContent = em;
    btn.addEventListener("click", () => {
      if (risolto) return;
      inputEl.value += em;
      inputEl.focus();
      aggiornaStato();
    });
    emojiListaEl.appendChild(btn);
  });

  function aggiornaStato() {
    if (risolto) return;

    // Rimuove eventuali a-capo se preme Invio
    const pw = inputEl.value.replace(/[\r\n]/g, "");
    if (pw !== inputEl.value) inputEl.value = pw;

    // Sblocca progressivamente le regole successive finché quelle attuali sono valide
    while (regoleSbloccate < regole.length) {
      const tutteAttualiOk = regole
        .slice(0, regoleSbloccate)
        .every((r) => r.valida(pw));
      if (tutteAttualiOk) {
        regoleSbloccate++;
      } else {
        break;
      }
    }

    // Mostra la barra emoji quando si arriva alla regola 6
    if (regoleSbloccate >= 6) {
      emojiBarEl.classList.remove("nascosto");
    }

    const attive = regole.slice(0, regoleSbloccate).map((r) => ({
      ...r,
      ok: r.valida(pw)
    }));

    const superate = attive.filter((r) => r.ok).length;
    const lunghezza = Array.from(pw).length;
    contatoreEl.textContent = `${lunghezza} ${lunghezza === 1 ? "carattere" : "caratteri"}`;
    progressoEl.textContent = `Regole superate: ${superate} / ${regole.length}`;

    // Ordina le regole: prima quelle rotte (dalla più nuova), poi quelle verdi
    const ordinate = [
      ...attive.filter((r) => !r.ok).sort((a, b) => b.num - a.num),
      ...attive.filter((r) => r.ok).sort((a, b) => b.num - a.num)
    ];

    regoleEl.innerHTML = ordinate
      .map(
        (r) => `
          <div class="pw-regola ${r.ok ? "ok" : "ko"}">
            <div class="pw-regola-head">
              <span>${r.ok ? "✅" : "❌"} Regola ${r.num}</span>
            </div>
            <p class="pw-regola-testo">${r.testo(pw)}</p>
          </div>
        `
      )
      .join("");

    const tutteComplete = superate === regole.length;
    btnConferma.classList.toggle("nascosto", !tutteComplete);
    inputEl.classList.toggle("valida", tutteComplete);
  }

  inputEl.addEventListener("input", aggiornaStato);

  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (!btnConferma.classList.contains("nascosto")) {
        btnConferma.click();
      }
    }
  });

  btnConferma.addEventListener("click", () => {
    if (risolto) return;
    risolto = true;
    inputEl.disabled = true;
    btnConferma.disabled = true;
    btnConferma.textContent = "PASSWORD ACCETTATA! 🎉";
    setTimeout(() => onVittoria(), 700);
  });

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      if (risolto) return;
      const resto = Math.max(0, sommaTarget - calcolaSommaCifre(numeroFinale));
      const meseCap = meseTarget.charAt(0).toUpperCase() + meseTarget.slice(1);
      inputEl.value = `${meseCap}!${numeroFinale}${resto > 0 ? resto : ""}${nomeInverso}🐱`;
      aggiornaStato();
    });
  }

  aggiornaStato();
  setTimeout(() => inputEl.focus(), 100);
}
// ===============================
// 13. MOTORE MINI-GIOCO: COLLEGA LE LUCINE (PIPE ROTATE 4x4)
// ===============================
function avviaLucine(contenitore, item, onVittoria) {
  // Porte a rotazione 0: [Nord, Est, Sud, Ovest]
  const PORTE_BASE = {
    I: [1, 0, 1, 0],
    L: [1, 1, 0, 0],
    T: [1, 1, 0, 1]
  };

  // Schema 4x4 garantito risolvibile dalla spina (3,0 Sud) alla stella (0,3 Nord)
  const schema = item.schema || [
    [ { tipo: "L", sol: 1 }, { tipo: "L", sol: 2 }, { tipo: "T", sol: 2 }, { tipo: "I", sol: 0 } ],
    [ { tipo: "I", sol: 0 }, { tipo: "L", sol: 0 }, { tipo: "I", sol: 1 }, { tipo: "L", sol: 3 } ],
    [ { tipo: "L", sol: 0 }, { tipo: "I", sol: 1 }, { tipo: "L", sol: 2 }, { tipo: "I", sol: 0 } ],
    [ { tipo: "L", sol: 1 }, { tipo: "I", sol: 1 }, { tipo: "L", sol: 3 }, { tipo: "L", sol: 0 } ]
  ];

  const righe = schema.length;
  const colonne = schema[0].length;
  const coloriLampadine = ["#ef4444", "#38bdf8", "#4ade80", "#facc15", "#f472b6"];

  let mosse = 0;
  let risolto = false;

  // Stato delle tessere (angolo cresce sempre di +90 così la rotazione è sempre fluida in senso orario)
  const griglia = [];
  for (let r = 0; r < righe; r++) {
    griglia[r] = [];
    for (let c = 0; c < colonne; c++) {
      const cella = schema[r][c];
      griglia[r][c] = {
        tipo: cella.tipo,
        sol: cella.sol,
        angolo: 0,
        colore1: coloriLampadine[(r * colonne + c) % coloriLampadine.length],
        colore2: coloriLampadine[(r * colonne + c + 2) % coloriLampadine.length]
      };
    }
  }

  function getPorte(tipo, rot) {
    const base = PORTE_BASE[tipo];
    const r = ((rot % 4) + 4) % 4;
    return [
      base[(0 - r + 4) % 4],
      base[(1 - r + 4) % 4],
      base[(2 - r + 4) % 4],
      base[(3 - r + 4) % 4]
    ];
  }

  function mescolaGriglia() {
    for (let r = 0; r < righe; r++) {
      for (let c = 0; c < colonne; c++) {
        const cella = griglia[r][c];
        let rotIniziale;
        if (cella.tipo === "I") {
          // Ruota sempre almeno una volta rispetto alla soluzione
          rotIniziale = (cella.sol + 1) % 2;
          if (Math.random() < 0.25) rotIniziale = cella.sol;
        } else {
          rotIniziale = (cella.sol + 1 + Math.floor(Math.random() * 3)) % 4;
        }
        cella.angolo = rotIniziale * 90;
      }
    }
    // Garantisce che la prima tessera sopra la spina non parta già collegata
    griglia[righe - 1][0].angolo = ((griglia[righe - 1][0].sol + 2) % 4) * 90;
    mosse = 0;
  }

  function creaSvgTessera(cella) {
    let filo = "";
    let lampadine = "";

    if (cella.tipo === "I") {
      filo = `<line x1="50" y1="0" x2="50" y2="100" class="lucine-filo" />`;
      lampadine = `
        <circle cx="50" cy="28" r="7" class="lucine-bulb" style="--bulb-col: ${cella.colore1}" />
        <circle cx="50" cy="72" r="7" class="lucine-bulb" style="--bulb-col: ${cella.colore2}" />
      `;
    } else if (cella.tipo === "L") {
      filo = `<path d="M 50 0 Q 50 50 100 50" class="lucine-filo" />`;
      lampadine = `
        <circle cx="54" cy="26" r="6.5" class="lucine-bulb" style="--bulb-col: ${cella.colore1}" />
        <circle cx="74" cy="46" r="6.5" class="lucine-bulb" style="--bulb-col: ${cella.colore2}" />
      `;
    } else {
      // Forma a T (Nord, Est, Ovest)
      filo = `
        <line x1="0" y1="50" x2="100" y2="50" class="lucine-filo" />
        <line x1="50" y1="0" x2="50" y2="50" class="lucine-filo" />
      `;
      lampadine = `
        <circle cx="26" cy="50" r="6.5" class="lucine-bulb" style="--bulb-col: ${cella.colore1}" />
        <circle cx="74" cy="50" r="6.5" class="lucine-bulb" style="--bulb-col: ${cella.colore2}" />
        <circle cx="50" cy="24" r="6.5" class="lucine-bulb" style="--bulb-col: ${cella.colore1}" />
      `;
    }

    return `
      <svg viewBox="0 0 100 100" class="lucine-svg">
        ${filo}
        ${lampadine}
      </svg>
    `;
  }

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 10px;">
      ${item.istruzioni || "Tocca le tessere per ruotarle di 90° e porta la corrente dalla spina 🔌 fino alla stella ⭐ in cima!"}
    </p>

    <div class="lucine-header">
      <span id="lucine-stato" class="lucine-stato">Tessere accese: 0</span>
      <span id="lucine-mosse" class="lucine-mosse">Rotazioni: 0</span>
    </div>

    <div class="lucine-container">
      <!-- Barra superiore con la Stella allineata sopra l'ultima colonna -->
      <div class="lucine-barra-extra" style="grid-template-columns: repeat(${colonne}, 1fr);">
        <div></div><div></div><div></div>
        <div id="lucine-stella" class="lucine-nodo stella">
          <span class="lucine-icona">⭐</span>
          <span class="lucine-gambo"></span>
        </div>
      </div>

      <!-- Griglia 4x4 cliccabile -->
      <div id="lucine-griglia" class="lucine-griglia" style="grid-template-columns: repeat(${colonne}, 1fr);"></div>

      <!-- Barra inferiore con la Spina allineata sotto la prima colonna -->
      <div class="lucine-barra-extra" style="grid-template-columns: repeat(${colonne}, 1fr);">
        <div class="lucine-nodo spina acceso">
          <span class="lucine-gambo"></span>
          <span class="lucine-icona">🔌</span>
        </div>
        <div></div><div></div><div></div>
      </div>
    </div>

    <div class="lucine-azioni">
      <button type="button" id="lucine-mescola" class="btn-secondario" style="margin-top: 0;">🔄 Mescola di nuovo</button>
    </div>

    <p id="lucine-feedback" class="lucine-feedback nascosto"></p>
    <button type="button" id="lucine-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Completa circuito (solo test)
    </button>
  `;

  const grigliaEl = contenitore.querySelector("#lucine-griglia");
  const stellaEl = contenitore.querySelector("#lucine-stella");
  const statoEl = contenitore.querySelector("#lucine-stato");
  const mosseEl = contenitore.querySelector("#lucine-mosse");
  const btnMescola = contenitore.querySelector("#lucine-mescola");
  const feedbackEl = contenitore.querySelector("#lucine-feedback");
  const debugBtn = contenitore.querySelector("#lucine-debug-btn");

  const celleDom = [];

  for (let r = 0; r < righe; r++) {
    celleDom[r] = [];
    for (let c = 0; c < colonne; c++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lucine-cella";
      btn.innerHTML = creaSvgTessera(griglia[r][c]);

      btn.addEventListener("click", () => {
        if (risolto) return;
        griglia[r][c].angolo += 90;
        mosse++;
        aggiornaCircuito();
      });

      grigliaEl.appendChild(btn);
      celleDom[r][c] = btn;
    }
  }

  function aggiornaCircuito() {
    // Applica gli angoli di rotazione a ogni SVG
    for (let r = 0; r < righe; r++) {
      for (let c = 0; c < colonne; c++) {
        const svg = celleDom[r][c].querySelector(".lucine-svg");
        svg.style.transform = `rotate(${griglia[r][c].angolo}deg)`;
      }
    }

    // Calcola quali tessere ricevono corrente partendo dalla spina (3, 0 lato Sud)
    const accese = Array.from({ length: righe }, () => Array(colonne).fill(false));
    const coda = [];

    const startR = righe - 1;
    const startC = 0;
    const porteStart = getPorte(griglia[startR][startC].tipo, griglia[startR][startC].angolo / 90);

    if (porteStart[2] === 1) {
      accese[startR][startC] = true;
      coda.push([startR, startC]);
    }

    const direzioni = [
      { dr: -1, dc: 0, uscita: 0, ingresso: 2 }, // Nord -> Sud
      { dr: 0, dc: 1, uscita: 1, ingresso: 3 },  // Est -> Ovest
      { dr: 1, dc: 0, uscita: 2, ingresso: 0 },  // Sud -> Nord
      { dr: 0, dc: -1, uscita: 3, ingresso: 1 }  // Ovest -> Est
    ];

    let conteggioAccese = 0;

    while (coda.length > 0) {
      const [r, c] = coda.shift();
      conteggioAccese++;
      const porteAttuali = getPorte(griglia[r][c].tipo, griglia[r][c].angolo / 90);

      for (const dir of direzioni) {
        if (porteAttuali[dir.uscita] !== 1) continue;
        const nr = r + dir.dr;
        const nc = c + dir.dc;
        if (nr < 0 || nr >= righe || nc < 0 || nc >= colonne) continue;
        if (accese[nr][nc]) continue;

        const porteVicino = getPorte(griglia[nr][nc].tipo, griglia[nr][nc].angolo / 90);
        if (porteVicino[dir.ingresso] === 1) {
          accese[nr][nc] = true;
          coda.push([nr, nc]);
        }
      }
    }

    // Aggiorna lo stile acceso/spento
    for (let r = 0; r < righe; r++) {
      for (let c = 0; c < colonne; c++) {
        celleDom[r][c].classList.toggle("accesa", accese[r][c]);
      }
    }

    // Controlla se la corrente arriva alla Stella (0, colonne-1 lato Nord)
    const endR = 0;
    const endC = colonne - 1;
    const porteEnd = getPorte(griglia[endR][endC].tipo, griglia[endR][endC].angolo / 90);
    const stellaAccesa = accese[endR][endC] && porteEnd[0] === 1;

    stellaEl.classList.toggle("acceso", stellaAccesa);
    statoEl.textContent = `Tessere accese: ${conteggioAccese}`;
    mosseEl.textContent = `Rotazioni: ${mosse}`;

    if (stellaAccesa && !risolto) {
      risolto = true;
      grigliaEl.classList.add("vinta");
      btnMescola.disabled = true;
      feedbackEl.textContent = `✨ Circuito acceso in ${mosse} rotazioni!`;
      feedbackEl.classList.remove("nascosto");
      setTimeout(() => onVittoria(), 950);
    }
  }

  btnMescola.addEventListener("click", () => {
    if (risolto) return;
    mescolaGriglia();
    aggiornaCircuito();
  });

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      if (risolto) return;
      for (let r = 0; r < righe; r++) {
        for (let c = 0; c < colonne; c++) {
          const cella = griglia[r][c];
          const rotAttuale = (cella.angolo / 90) % 4;
          const delta = (cella.sol - rotAttuale + 4) % 4;
          cella.angolo += delta * 90;
        }
      }
      aggiornaCircuito();
    });
  }

  mescolaGriglia();
  aggiornaCircuito();
}
// ===============================
// 14. MOTORE MINI-GIOCO: PIANOFORTE A 5 TASTI (WEB AUDIO API)
// ===============================
function avviaPiano(contenitore, item, onVittoria) {
  const TASTI = [
    { id: "do",  etichetta: "DO",  tastoPc: "1", freq: 261.63, colore: "#ef4444" },
    { id: "re",  etichetta: "RE",  tastoPc: "2", freq: 293.66, colore: "#f97316" },
    { id: "mi",  etichetta: "MI",  tastoPc: "3", freq: 329.63, colore: "#eab308" },
    { id: "fa",  etichetta: "FA",  tastoPc: "4", freq: 349.23, colore: "#22c55e" },
    { id: "sol", etichetta: "SOL", tastoPc: "5", freq: 392.00, colore: "#38bdf8" }
  ];

  const mappaTasti = {};
  TASTI.forEach((t) => { mappaTasti[t.id] = t; });

  const rounds = item.rounds || [
    { titolo: "Riscaldamento", note: ["do", "re", "mi", "sol", "mi"], passoMs: 480 },
    { titolo: "Jingle Bells", note: ["mi", "sol", "do", "re", "mi"], passoMs: 450 },
    { titolo: "Inno alla Gioia", note: ["mi", "fa", "sol", "sol", "fa", "mi"], passoMs: 450 }
  ];

  let audioCtx = null;
  let indiceRound = 0;
  let passoUtente = 0;
  let staSuonando = false;
  let haAscoltato = false;
  let roundCompletato = false;
  let risolto = false;
  let timerAttivi = [];

  function pulisciTimer() {
    timerAttivi.forEach((id) => clearTimeout(id));
    timerAttivi = [];
  }

  function programma(fn, ms) {
    const id = setTimeout(() => {
      if (!document.body.contains(contenitore)) return;
      fn();
    }, ms);
    timerAttivi.push(id);
    return id;
  }

  function ottieniAudioCtx() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioCtx = new AudioCtx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  // Sintetizza una nota calda simile a un piano elettrico / carillon
  function suonaFrequenza(freq, durata = 0.42, volume = 0.28) {
    const ctx = ottieniAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const gainArmonica = ctx.createGain();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, now);

    gainArmonica.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durata);

    osc1.connect(gain);
    osc2.connect(gainArmonica);
    gainArmonica.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durata + 0.02);
    osc2.stop(now + durata + 0.02);
  }

  function suonaErrore() {
    const ctx = ottieniAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.linearRampToValueAtTime(110, now + 0.22);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.26);
  }

  function suonaFanfara() {
    const accordo = [261.63, 329.63, 392.0, 523.25];
    accordo.forEach((f, i) => {
      programma(() => suonaFrequenza(f, 0.5, 0.22), i * 110);
    });
  }

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 10px;">
      ${item.istruzioni || "Alza il volume 🔊! Ascolta la breve melodia e ripetila toccando i tasti del pianoforte."}
    </p>

    <div class="piano-header">
      <span id="piano-badge" class="piano-badge"></span>
      <div id="piano-pallini" class="piano-pallini"></div>
    </div>

    <div id="piano-tastiera" class="piano-tastiera"></div>

    <p id="piano-stato" class="piano-stato">Premi "Ascolta la melodia" per iniziare!</p>

    <div class="piano-azioni">
      <button type="button" id="piano-ascolta" class="btn-principale">🔊 Ascolta la melodia</button>
    </div>

    <button type="button" id="piano-prossimo" class="btn-principale piano-prossimo nascosto" style="margin-top: 10px;">
      ▶️ Vai al Round successivo
    </button>

    <button type="button" id="piano-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Completa round (solo test)
    </button>
  `;

  const badgeEl = contenitore.querySelector("#piano-badge");
  const palliniEl = contenitore.querySelector("#piano-pallini");
  const tastieraEl = contenitore.querySelector("#piano-tastiera");
  const statoEl = contenitore.querySelector("#piano-stato");
  const btnAscolta = contenitore.querySelector("#piano-ascolta");
  const btnProssimo = contenitore.querySelector("#piano-prossimo");
  const debugBtn = contenitore.querySelector("#piano-debug-btn");

  const bottoniTasti = {};

  // Disegna i 5 tasti del pianoforte
  TASTI.forEach((t) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "piano-tasto";
    btn.style.setProperty("--nota-col", t.colore);
    btn.innerHTML = `
      <span class="piano-tasto-barra"></span>
      <span class="piano-tasto-nome">${t.etichetta}</span>
      <span class="piano-tasto-num">${t.tastoPc}</span>
    `;
    btn.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      premiNotaUtente(t.id);
    });
    tastieraEl.appendChild(btn);
    bottoniTasti[t.id] = btn;
  });

  function illuminaTasto(idNota, classe = "attivo", durataMs = 300) {
    const btn = bottoniTasti[idNota];
    if (!btn) return;
    btn.classList.remove("attivo", "sbagliato");
    void btn.offsetWidth;
    btn.classList.add(classe);
    programma(() => btn.classList.remove(classe), durataMs);
  }

  function aggiornaPallini() {
    const note = rounds[indiceRound].note;
    palliniEl.innerHTML = note
      .map((_, i) => {
        const cls = i < passoUtente ? "fatto" : i === passoUtente && haAscoltato && !staSuonando ? "corrente" : "";
        return `<span class="piano-pallino ${cls}"></span>`;
      })
      .join("");
  }

  function preparaRound(idx) {
    pulisciTimer();
    indiceRound = idx;
    passoUtente = 0;
    staSuonando = false;
    haAscoltato = false;
    roundCompletato = false;

    const r = rounds[idx];
    badgeEl.textContent = `Round ${idx + 1} / ${rounds.length}${r.titolo ? ` — ${r.titolo}` : ""}`;
    statoEl.className = "piano-stato";
    statoEl.textContent = "Premi \"Ascolta la melodia\" per sentire le note!";
    btnAscolta.disabled = false;
    btnAscolta.textContent = "🔊 Ascolta la melodia";
    btnAscolta.classList.remove("nascosto");
    btnProssimo.classList.add("nascosto");
    tastieraEl.classList.remove("bloccata");
    aggiornaPallini();
  }

  function riproduciMelodia() {
    if (staSuonando || roundCompletato || risolto) return;
    pulisciTimer();
    ottieniAudioCtx();

    const r = rounds[indiceRound];
    const passoMs = r.passoMs || 460;

    staSuonando = true;
    haAscoltato = true;
    passoUtente = 0;
    aggiornaPallini();

    btnAscolta.disabled = true;
    btnAscolta.textContent = "🎵 Ascolta bene...";
    tastieraEl.classList.add("bloccata");
    statoEl.className = "piano-stato";
    statoEl.textContent = `Riproduco ${r.note.length} note...`;

    r.note.forEach((idNota, i) => {
      programma(() => {
        const t = mappaTasti[idNota];
        if (!t) return;
        suonaFrequenza(t.freq, 0.38, 0.28);
        illuminaTasto(idNota, "attivo", Math.max(240, passoMs - 110));
      }, 220 + i * passoMs);
    });

    programma(() => {
      staSuonando = false;
      btnAscolta.disabled = false;
      btnAscolta.textContent = "🔁 Riascolta melodia";
      tastieraEl.classList.remove("bloccata");
      statoEl.textContent = "Tocca a te! Ripeti la sequenza.";
      aggiornaPallini();
    }, 220 + r.note.length * passoMs + 140);
  }

  function completaRoundCorrente() {
    roundCompletato = true;
    btnAscolta.disabled = true;
    tastieraEl.classList.add("bloccata");

    if (indiceRound < rounds.length - 1) {
      statoEl.className = "piano-stato ok";
      statoEl.textContent = `✅ Bravissima! Round ${indiceRound + 1} superato!`;
      btnAscolta.classList.add("nascosto");
      btnProssimo.textContent = `▶️ Vai al Round ${indiceRound + 2}`;
      btnProssimo.classList.remove("nascosto");
      programma(suonaFanfara, 220);
    } else {
      risolto = true;
      statoEl.className = "piano-stato ok";
      statoEl.textContent = "🎹 Melodie perfette! Hai un orecchio assoluto!";
      btnAscolta.classList.add("nascosto");
      document.removeEventListener("keydown", gestisciTastiera);
      programma(suonaFanfara, 200);
      programma(() => onVittoria(), 1050);
    }
  }

  function premiNotaUtente(idNota) {
    if (staSuonando || roundCompletato || risolto) return;

    const t = mappaTasti[idNota];
    if (!t) return;

    // Prima che abbia ascoltato, lascia provare i tasti liberamente per testare il volume
    if (!haAscoltato) {
      suonaFrequenza(t.freq, 0.35, 0.25);
      illuminaTasto(idNota, "attivo", 240);
      statoEl.textContent = "Ottimo, il suono va! Ora premi \"Ascolta la melodia\".";
      return;
    }

    const attesa = rounds[indiceRound].note[passoUtente];

    if (idNota === attesa) {
      suonaFrequenza(t.freq, 0.38, 0.28);
      illuminaTasto(idNota, "attivo", 260);
      passoUtente++;
      aggiornaPallini();

      if (passoUtente >= rounds[indiceRound].note.length) {
        completaRoundCorrente();
      } else {
        statoEl.className = "piano-stato";
        statoEl.textContent = `Esatto! (${passoUtente} / ${rounds[indiceRound].note.length})`;
      }
    } else {
      suonaErrore();
      illuminaTasto(idNota, "sbagliato", 360);
      tastieraEl.classList.add("vibra");
      programma(() => tastieraEl.classList.remove("vibra"), 350);

      passoUtente = 0;
      aggiornaPallini();
      statoEl.className = "piano-stato err";
      statoEl.textContent = "Ops, nota sbagliata! Riprova dall'inizio o premi Riascolta.";
    }
  }

  btnAscolta.addEventListener("click", riproduciMelodia);

  btnProssimo.addEventListener("click", () => {
    preparaRound(indiceRound + 1);
  });

  // Supporto tasti 1-5 da tastiera PC
  function gestisciTastiera(e) {
    if (risolto || !document.body.contains(tastieraEl)) {
      document.removeEventListener("keydown", gestisciTastiera);
      return;
    }
    if (contenitore.offsetParent === null) return;
    const trovato = TASTI.find((t) => t.tastoPc === e.key);
    if (trovato) {
      e.preventDefault();
      premiNotaUtente(trovato.id);
    }
  }

  document.addEventListener("keydown", gestisciTastiera);

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      if (risolto || roundCompletato) return;
      pulisciTimer();
      staSuonando = false;
      haAscoltato = true;
      passoUtente = rounds[indiceRound].note.length;
      aggiornaPallini();
      completaRoundCorrente();
    });
  }

  preparaRound(0);
}
// ===============================
// 15. MOTORE MINI-GIOCO: TORCIA NEL BUIO
// ===============================
function avviaTorcia(contenitore, item, onVittoria) {
  const codiceMostrato = (item.codiceSegreto || "POLARE").toUpperCase();
  const risposteValide = (item.risposte || [codiceMostrato]).map(normalizza);
  const raggio = item.raggioTorcia || 56;
  const fintiIndizi = item.fintiIndizi || [
    ["Non è qui 😜", "Cerca altrove!"],
    ["Codice: 1234", "(ovviamente no)"],
    ["Fuochino...", "o forse acqua ❄️"],
    ["Guarda dall'altra", "parte! →"],
    ["Sbagliato!", "Continua a cercare"]
  ];

  const W = 360;
  const H = 260;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let luceAccesa = false;
  let luciTutteAccese = false;
  let haEsplorato = false;
  let luceX = W / 2;
  let luceY = H / 2;
  let errori = 0;
  let risolto = false;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 10px;">
      ${item.istruzioni || "C'è buio pesto! Muovi il dito (o il mouse) nel riquadro nero per accendere la torcia, trova il codice nascosto sulla lavagna e scrivilo sotto."}
    </p>

    <div class="torcia-frame">
      <canvas id="torcia-canvas" class="torcia-canvas"></canvas>
    </div>

    <form id="torcia-form" class="torcia-form">
      <input type="text" id="torcia-input" placeholder="Scrivi il codice trovato..." autocomplete="off" required>
      <button type="submit" class="btn-principale">Sblocca</button>
    </form>

    <p id="torcia-feedback" class="errore nascosto"></p>
    <button type="button" id="torcia-btn-indizio" class="btn-secondario nascosto" style="font-size: 0.85rem;">
      💡 Mostra un indizio
    </button>
    <p id="torcia-indizio" class="indizio nascosto"></p>

    <button type="button" id="torcia-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      💡 Accendi la luce (solo test)
    </button>
  `;

  const canvas = contenitore.querySelector("#torcia-canvas");
  const ctx = canvas.getContext("2d");
  const form = contenitore.querySelector("#torcia-form");
  const input = contenitore.querySelector("#torcia-input");
  const feedbackEl = contenitore.querySelector("#torcia-feedback");
  const btnIndizio = contenitore.querySelector("#torcia-btn-indizio");
  const txtIndizio = contenitore.querySelector("#torcia-indizio");
  const debugBtn = contenitore.querySelector("#torcia-debug-btn");

  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  // Canvas nascosto su cui disegniamo una sola volta la lavagna con scarabocchi e codice
  const lavagna = document.createElement("canvas");
  lavagna.width = W * dpr;
  lavagna.height = H * dpr;
  const lctx = lavagna.getContext("2d");
  lctx.scale(dpr, dpr);

  function preparaLavagna() {
    // Sfondo lavagna verde-ardesia scuro
    const bg = lctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.75);
    bg.addColorStop(0, "#1e2e2a");
    bg.addColorStop(1, "#0f1918");
    lctx.fillStyle = bg;
    lctx.fillRect(0, 0, W, H);

    // Leggera polvere di gesso sullo sfondo
    lctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    for (let i = 0; i < 160; i++) {
      const px = Math.random() * W;
      const py = Math.random() * H;
      const pr = Math.random() * 1.6 + 0.4;
      lctx.fillRect(px, py, pr, pr);
    }

    // Cornice in gesso
    lctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    lctx.lineWidth = 2;
    lctx.setLineDash([7, 5]);
    lctx.strokeRect(8, 8, W - 16, H - 16);
    lctx.setLineDash([]);

    // Scarabocchi decorativi in gesso (stelle, spirali, linee ondulate)
    function disegnaStellina(cx, cy, r, colore) {
      lctx.save();
      lctx.strokeStyle = colore;
      lctx.lineWidth = 1.6;
      lctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const dist = i % 2 === 0 ? r : r * 0.35;
        const x = cx + Math.cos(ang) * dist;
        const y = cy + Math.sin(ang) * dist;
        if (i === 0) lctx.moveTo(x, y);
        else lctx.lineTo(x, y);
      }
      lctx.closePath();
      lctx.stroke();
      lctx.restore();
    }

    disegnaStellina(132, 92, 9, "rgba(253, 224, 71, 0.45)");
    disegnaStellina(232, 168, 10, "rgba(147, 197, 253, 0.45)");
    disegnaStellina(34, 132, 8, "rgba(248, 250, 252, 0.35)");
    disegnaStellina(326, 130, 8, "rgba(253, 224, 71, 0.4)");

    // Scarabocchio al centro (messaggio ironico centrale)
    lctx.save();
    lctx.translate(W / 2, H / 2);
    lctx.rotate(-0.04);
    lctx.fillStyle = "rgba(226, 232, 240, 0.55)";
    lctx.font = "italic 14px 'Segoe UI', sans-serif";
    lctx.textAlign = "center";
    lctx.fillText("〜 Esplora gli angoli... 〜", 0, 4);
    lctx.restore();

    // 6 posizioni ben distanziate: il codice vero finisce a caso in uno dei 4 angoli
    const posizioni = [
      { x: 76,  y: 52,  angolo: -0.07 }, // 0: in alto a sinistra
      { x: 182, y: 46,  angolo: 0.04 },  // 1: in alto al centro
      { x: 284, y: 54,  angolo: 0.07 },  // 2: in alto a destra
      { x: 78,  y: 206, angolo: 0.06 },  // 3: in basso a sinistra
      { x: 180, y: 212, angolo: -0.04 }, // 4: in basso al centro
      { x: 284, y: 204, angolo: -0.07 }  // 5: in basso a destra
    ];

    const angoli = [0, 2, 3, 5];
    const slotSegreto = angoli[Math.floor(Math.random() * angoli.length)];

    // Mescola i finti indizi
    const fintiMescolati = [...fintiIndizi].sort(() => Math.random() - 0.5);
    let idxFinto = 0;

    posizioni.forEach((pos, idx) => {
      lctx.save();
      lctx.translate(pos.x, pos.y);
      lctx.rotate(pos.angolo);
      lctx.textAlign = "center";

      if (idx === slotSegreto) {
        // Riquadro in gesso del codice vero
        lctx.strokeStyle = "#fde047";
        lctx.lineWidth = 2;
        lctx.setLineDash([5, 3]);
        lctx.strokeRect(-58, -24, 116, 48);
        lctx.setLineDash([]);

        lctx.fillStyle = "#fde68a";
        lctx.font = "bold 11px 'Segoe UI', sans-serif";
        lctx.fillText("🔑 CODICE SEGRETO", 0, -7);

        lctx.fillStyle = "#86efac";
        lctx.font = "bold 19px 'Courier New', monospace";
        lctx.fillText(codiceMostrato, 0, 15, 108);
      } else {
        const righe = fintiMescolati[idxFinto % fintiMescolati.length];
        idxFinto++;
        lctx.fillStyle = "rgba(226, 232, 240, 0.72)";
        lctx.font = "600 12.5px 'Segoe UI', sans-serif";
        lctx.fillText(righe[0], 0, -4, 110);
        if (righe[1]) {
          lctx.fillStyle = "rgba(148, 163, 184, 0.75)";
          lctx.font = "italic 11.5px 'Segoe UI', sans-serif";
          lctx.fillText(righe[1], 0, 12, 110);
        }
      }

      lctx.restore();
    });
  }

  function disegna() {
    ctx.clearRect(0, 0, W, H);

    if (luciTutteAccese) {
      ctx.drawImage(lavagna, 0, 0, W, H);
      return;
    }

    // Buio totale
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, W, H);

    if (!haEsplorato) {
      ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
      ctx.font = "600 13px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("🔦 Muovi il dito o il mouse qui", W / 2, H / 2 - 6);
      ctx.fillText("per accendere la torcia", W / 2, H / 2 + 14);
    }

    if (!luceAccesa) return;

    // Disegna solo la porzione illuminata dal fascio circolare
    ctx.save();
    ctx.beginPath();
    ctx.arc(luceX, luceY, raggio, 0, Math.PI * 2);
    ctx.clip();

    ctx.drawImage(lavagna, 0, 0, W, H);

    // Sfumatura realistica attorno ai bordi del fascio di luce
    const grad = ctx.createRadialGradient(luceX, luceY, raggio * 0.25, luceX, luceY, raggio);
    grad.addColorStop(0, "rgba(255, 250, 220, 0.08)");
    grad.addColorStop(0.62, "rgba(2, 6, 23, 0.12)");
    grad.addColorStop(0.88, "rgba(2, 6, 23, 0.78)");
    grad.addColorStop(1, "rgba(2, 6, 23, 1)");
    ctx.fillStyle = grad;
    ctx.fillRect(luceX - raggio, luceY - raggio, raggio * 2, raggio * 2);

    ctx.restore();
  }

  function aggiornaPosizione(e) {
    if (luciTutteAccese) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    const offsetDito = e.pointerType === "touch" ? 26 : 0;

    luceX = (e.clientX - rect.left) * scaleX;
    luceY = (e.clientY - rect.top) * scaleY - offsetDito;
    luceAccesa = true;
    haEsplorato = true;
    disegna();
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" && canvas.setPointerCapture) {
      canvas.setPointerCapture(e.pointerId);
    }
    aggiornaPosizione(e);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" || e.buttons > 0 || e.pointerType === "touch") {
      aggiornaPosizione(e);
    }
  });

  canvas.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "mouse" && !luciTutteAccese) {
      luceAccesa = false;
      disegna();
    }
  });

  canvas.addEventListener("pointercancel", () => {
    if (!luciTutteAccese) {
      luceAccesa = false;
      disegna();
    }
  });

  canvas.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse" && !luciTutteAccese) {
      luceAccesa = false;
      disegna();
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (risolto) return;

    const tentativo = normalizza(input.value);
    if (risposteValide.includes(tentativo)) {
      risolto = true;
      luciTutteAccese = true;
      disegna();
      input.disabled = true;
      form.querySelector("button").disabled = true;
      feedbackEl.style.color = "#86efac";
      feedbackEl.textContent = "💡 Luce accesa! Codice trovato!";
      feedbackEl.classList.remove("nascosto");
      btnIndizio.classList.add("nascosto");
      setTimeout(() => onVittoria(), 950);
    } else {
      errori++;
      feedbackEl.style.color = "#fca5a5";
      feedbackEl.textContent = "Non è questo! Continua a cercare con la torcia negli angoli.";
      feedbackEl.classList.remove("nascosto");
      if (errori >= 2 && item.indizio && txtIndizio.classList.contains("nascosto")) {
        btnIndizio.classList.remove("nascosto");
      }
    }
  });

  btnIndizio.addEventListener("click", () => {
    txtIndizio.textContent = item.indizio;
    txtIndizio.classList.remove("nascosto");
    btnIndizio.classList.add("nascosto");
  });

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      luciTutteAccese = !luciTutteAccese;
      debugBtn.textContent = luciTutteAccese
        ? "🌑 Spegni la luce (solo test)"
        : "💡 Accendi la luce (solo test)";
      disegna();
    });
  }

  preparaLavagna();
  disegna();
}
// ===============================
// 16. MOTORE MINI-GIOCO: SCIOGLI IL PUPAZZO (IMPICCATO AL CONTRARIO)
// ===============================
function avviaSciogliPupazzo(contenitore, item, onVittoria) {
  const fraseOriginale = (item.frase || "mi piace fare urbex").trim();
  const maxErrori = 7;

  // Normalizza una singola lettera (toglie eventuali accenti e porta in maiuscolo)
  function pulisciLettera(ch) {
    return ch
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase();
  }

  const parole = fraseOriginale.split(/\s+/);
  const lettereUnicheTarget = new Set();
  for (const ch of fraseOriginale) {
    const pulita = pulisciLettera(ch);
    if (/^[A-Z]$/.test(pulita)) lettereUnicheTarget.add(pulita);
  }

  const righeQwerty = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M"]
  ];

  const statiMessaggi = [
    "Il pupazzo è al sicuro al freddo ❄️",
    "Ops! È uscito il sole e ha perso il cappello ☀️",
    "Fa caldo! Sciarpa e bottoni sono scivolati via...",
    "Ahi, gli sono cadute le braccia! 🪵",
    "Naso perso... comincia a sudare freddo! 😰",
    "Oh no, si è sciolta la testa!",
    "Ultimo tentativo! Sta per sparire del tutto!",
    "🫠 Troppo tardi, si è sciolto completamente!"
  ];

  let errori = 0;
  let stato = "attivo"; // "attivo" | "perso" | "vinto"
  const lettereIndovinate = new Set();
  const lettereProvate = new Set();
  let indizioDisponibile = false;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 10px;">
      ${item.istruzioni || "Indovina la frase lettera per lettera prima che il pupazzo di neve si sciolga completamente!"}
    </p>

    <div class="sciogli-header">
      <span id="sciogli-badge" class="sciogli-badge">Errori: 0 / ${maxErrori}</span>
      <span id="sciogli-stato-breve" class="sciogli-stato-breve">❄️ 100% intero</span>
    </div>

    <div id="sciogli-scena" class="sciogli-scena">
      <svg viewBox="0 0 220 170" class="sciogli-svg" aria-label="Pupazzo di neve">
        <defs>
          <linearGradient id="cieloInverno" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0f172a" />
            <stop offset="100%" stop-color="#1e293b" />
          </linearGradient>
        </defs>

        <!-- Sfondo cielo e terreno innevato -->
        <rect x="0" y="0" width="220" height="170" rx="12" fill="url(#cieloInverno)" />
        <ellipse cx="110" cy="162" rx="125" ry="22" fill="#cbd5e1" opacity="0.22" />

        <!-- Sole (compare al primo errore) -->
        <g id="pup-sole" class="pup-parte pup-nascosta">
          <circle cx="184" cy="30" r="15" fill="#facc15" />
          <g stroke="#fde047" stroke-width="2.2" stroke-linecap="round">
            <line x1="184" y1="7" x2="184" y2="11" />
            <line x1="184" y1="49" x2="184" y2="53" />
            <line x1="161" y1="30" x2="165" y2="30" />
            <line x1="203" y1="30" x2="207" y2="30" />
            <line x1="168" y1="14" x2="171" y2="17" />
            <line x1="197" y1="43" x2="200" y2="46" />
            <line x1="200" y1="14" x2="197" y2="17" />
            <line x1="171" y1="43" x2="168" y2="46" />
          </g>
        </g>

        <!-- Pozzanghera d'acqua che cresce a ogni errore -->
        <ellipse id="pup-pozza" cx="110" cy="148" rx="0" ry="0" fill="#38bdf8" opacity="0.65" />

        <!-- Base (si scioglie al 7° errore) -->
        <g id="pup-base" class="pup-parte">
          <circle cx="110" cy="126" r="27" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
        </g>

        <!-- Corpo centrale (si scioglie al 6° errore) -->
        <g id="pup-corpo" class="pup-parte">
          <circle cx="110" cy="88" r="20" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
        </g>

        <!-- Braccia di legno (cadono al 3° errore) -->
        <g id="pup-braccia" class="pup-parte" stroke="#92400e" stroke-width="3.2" stroke-linecap="round">
          <line x1="91" y1="84" x2="64" y2="70" />
          <line x1="72" y1="74" x2="66" y2="63" />
          <line x1="129" y1="84" x2="156" y2="70" />
          <line x1="148" y1="74" x2="154" y2="63" />
        </g>

        <!-- Sciarpa e bottoni (cadono al 2° errore) -->
        <g id="pup-accessori" class="pup-parte">
          <rect x="93" y="68" width="34" height="7" rx="3.5" fill="#ef4444" />
          <rect x="115" y="72" width="7" height="17" rx="3" fill="#dc2626" />
          <circle cx="110" cy="86" r="2.7" fill="#1e293b" />
          <circle cx="110" cy="96" r="2.7" fill="#1e293b" />
          <circle cx="110" cy="118" r="2.7" fill="#1e293b" />
        </g>

        <!-- Testa (si scioglie al 5° errore) -->
        <g id="pup-testa" class="pup-parte">
          <circle cx="110" cy="56" r="15" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
          <circle cx="104.5" cy="52" r="2" fill="#0f172a" />
          <circle cx="115.5" cy="52" r="2" fill="#0f172a" />
          <path id="pup-bocca-felice" d="M 104 61 Q 110 66 116 61" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" />
          <path id="pup-bocca-triste" class="pup-nascosta" d="M 104 64 Q 110 59 116 64" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" />
          <!-- Goccia di sudore -->
          <path id="pup-sudore" class="pup-parte pup-nascosta" d="M 127 46 Q 130 51 127 54 Q 124 51 127 46 Z" fill="#38bdf8" />
        </g>

        <!-- Naso a carota (cade al 4° errore) -->
        <g id="pup-naso" class="pup-parte">
          <polygon points="110,54 110,59 124,57" fill="#f97316" />
        </g>

        <!-- Cappello (vola via al 1° errore) -->
        <g id="pup-cappello" class="pup-parte">
          <rect x="92" y="40" width="36" height="4.5" rx="2" fill="#0f172a" />
          <rect x="98" y="23" width="24" height="18" rx="2" fill="#0f172a" />
          <rect x="98" y="36" width="24" height="4" fill="#ef4444" />
        </g>

        <!-- Resti galleggianti nella pozzanghera al 7° errore -->
        <g id="pup-resti" class="pup-parte pup-nascosta">
          <polygon points="94,147 94,151 107,149" fill="#f97316" />
          <rect x="116" y="143" width="22" height="3.5" rx="1.5" fill="#0f172a" />
          <rect x="120" y="133" width="14" height="10" rx="1.5" fill="#0f172a" />
          <rect x="120" y="140" width="14" height="2.5" fill="#ef4444" />
        </g>
      </svg>
    </div>

    <p id="sciogli-messaggio" class="sciogli-messaggio">${statiMessaggi[0]}</p>

    <div id="sciogli-frase" class="sciogli-frase"></div>

    <div id="sciogli-tastiera" class="sciogli-tastiera"></div>

    <button type="button" id="sciogli-riprova" class="btn-principale nascosto" style="margin-top: 10px;">
      🔄 Ricostruisci il pupazzo e riprova
    </button>

    <button type="button" id="sciogli-btn-indizio" class="btn-secondario nascosto" style="font-size: 0.85rem;">
      💡 Mostra un indizio
    </button>
    <p id="sciogli-indizio" class="indizio nascosto"></p>

    <button type="button" id="sciogli-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Rivela frase (solo test)
    </button>
  `;

  const badgeEl = contenitore.querySelector("#sciogli-badge");
  const statoBreveEl = contenitore.querySelector("#sciogli-stato-breve");
  const scenaEl = contenitore.querySelector("#sciogli-scena");
  const msgEl = contenitore.querySelector("#sciogli-messaggio");
  const fraseEl = contenitore.querySelector("#sciogli-frase");
  const tastieraEl = contenitore.querySelector("#sciogli-tastiera");
  const btnRiprova = contenitore.querySelector("#sciogli-riprova");
  const btnIndizio = contenitore.querySelector("#sciogli-btn-indizio");
  const txtIndizio = contenitore.querySelector("#sciogli-indizio");
  const debugBtn = contenitore.querySelector("#sciogli-debug-btn");

  const svgParti = {
    sole: contenitore.querySelector("#pup-sole"),
    pozza: contenitore.querySelector("#pup-pozza"),
    cappello: contenitore.querySelector("#pup-cappello"),
    accessori: contenitore.querySelector("#pup-accessori"),
    braccia: contenitore.querySelector("#pup-braccia"),
    naso: contenitore.querySelector("#pup-naso"),
    testa: contenitore.querySelector("#pup-testa"),
    boccaFelice: contenitore.querySelector("#pup-bocca-felice"),
    boccaTriste: contenitore.querySelector("#pup-bocca-triste"),
    sudore: contenitore.querySelector("#pup-sudore"),
    corpo: contenitore.querySelector("#pup-corpo"),
    base: contenitore.querySelector("#pup-base"),
    resti: contenitore.querySelector("#pup-resti")
  };

  const bottoniTasti = {};

  // Costruisce la tastiera A-Z (layout QWERTY)
  righeQwerty.forEach((riga, idxRiga) => {
    const rigaEl = document.createElement("div");
    rigaEl.className = "sciogli-riga" + (idxRiga === 1 ? " riga-media" : "");

    riga.forEach((lettera) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sciogli-tasto";
      btn.textContent = lettera;
      btn.addEventListener("click", () => provaLettera(lettera));
      rigaEl.appendChild(btn);
      bottoniTasti[lettera] = btn;
    });

    tastieraEl.appendChild(rigaEl);
  });

  function disegnaFrase() {
    fraseEl.innerHTML = "";
    parole.forEach((parola) => {
      const gruppo = document.createElement("div");
      gruppo.className = "sciogli-parola";

      for (const ch of parola) {
        const pulita = pulisciLettera(ch);
        const span = document.createElement("span");

        if (/^[A-Z]$/.test(pulita)) {
          const scoperta = lettereIndovinate.has(pulita);
          span.className = "sciogli-slot" + (scoperta ? " scoperta" : "") + (stato === "vinto" ? " vinta" : "");
          span.textContent = scoperta ? pulita : "";
        } else {
          span.className = "sciogli-segno";
          span.textContent = ch;
        }

        gruppo.appendChild(span);
      }

      fraseEl.appendChild(gruppo);
    });
  }

  function aggiornaPupazzo() {
    const perc = Math.max(0, Math.round(((maxErrori - errori) / maxErrori) * 100));
    badgeEl.textContent = `Errori: ${errori} / ${maxErrori}`;
    badgeEl.classList.toggle("pericolo", errori >= 5);
    statoBreveEl.textContent = errori === maxErrori ? "🫠 Sciolto!" : `❄️ ${perc}% intero`;

    // Mostra o scioglie i singoli pezzi del pupazzo
    svgParti.sole.classList.toggle("pup-nascosta", errori < 1);
    svgParti.cappello.classList.toggle("pup-nascosta", errori >= 1);
    svgParti.accessori.classList.toggle("pup-nascosta", errori >= 2);
    svgParti.braccia.classList.toggle("pup-nascosta", errori >= 3);
    svgParti.naso.classList.toggle("pup-nascosta", errori >= 4);
    svgParti.sudore.classList.toggle("pup-nascosta", errori < 3 || errori >= 5);
    svgParti.boccaFelice.classList.toggle("pup-nascosta", errori >= 3);
    svgParti.boccaTriste.classList.toggle("pup-nascosta", errori < 3);
    svgParti.testa.classList.toggle("pup-nascosta", errori >= 5);
    svgParti.corpo.classList.toggle("pup-nascosta", errori >= 6);
    svgParti.base.classList.toggle("pup-nascosta", errori >= 7);
    svgParti.resti.classList.toggle("pup-nascosta", errori < 7);

    // Allarga la pozzanghera progressivamente
    const raggiX = [0, 18, 28, 38, 50, 64, 76, 86];
    const raggiY = [0, 5, 7, 9, 11, 13, 15, 17];
    svgParti.pozza.setAttribute("rx", raggiX[errori] ?? 86);
    svgParti.pozza.setAttribute("ry", raggiY[errori] ?? 17);

    if (stato !== "vinto") {
      msgEl.className = "sciogli-messaggio" + (errori >= maxErrori ? " perso" : "");
      msgEl.textContent = statiMessaggi[Math.min(errori, statiMessaggi.length - 1)];
    }
  }

  function completaVittoria() {
    stato = "vinto";
    Object.values(bottoniTasti).forEach((b) => { b.disabled = true; });
    btnRiprova.classList.add("nascosto");
    btnIndizio.classList.add("nascosto");
    msgEl.className = "sciogli-messaggio vinto";
    msgEl.textContent = "🎉 Pupazzo salvo! Hai indovinato la frase!";
    disegnaFrase();
    document.removeEventListener("keydown", gestisciTastiera);
    setTimeout(() => onVittoria(), 950);
  }

  function provaLettera(lettera) {
    if (stato !== "attivo" || lettereProvate.has(lettera)) return;
    lettereProvate.add(lettera);

    const btn = bottoniTasti[lettera];
    if (btn) btn.disabled = true;

    if (lettereUnicheTarget.has(lettera)) {
      lettereIndovinate.add(lettera);
      if (btn) btn.classList.add("giusta");
      disegnaFrase();

      // Controlla se tutte le lettere della frase sono state scoperte
      const tutteTrovate = Array.from(lettereUnicheTarget).every((l) => lettereIndovinate.has(l));
      if (tutteTrovate) {
        completaVittoria();
      }
    } else {
      errori++;
      if (btn) btn.classList.add("sbagliata");

      scenaEl.classList.remove("vibra");
      void scenaEl.offsetWidth;
      scenaEl.classList.add("vibra");

      aggiornaPupazzo();

      if (errori >= 4 && item.indizio && !indizioDisponibile && txtIndizio.classList.contains("nascosto")) {
        indizioDisponibile = true;
        btnIndizio.classList.remove("nascosto");
      }

      if (errori >= maxErrori) {
        stato = "perso";
        Object.values(bottoniTasti).forEach((b) => { b.disabled = true; });
        btnRiprova.classList.remove("nascosto");
      }
    }
  }

  function ricomincia() {
    errori = 0;
    stato = "attivo";
    lettereIndovinate.clear();
    lettereProvate.clear();

    Object.values(bottoniTasti).forEach((b) => {
      b.disabled = false;
      b.classList.remove("giusta", "sbagliata");
    });

    btnRiprova.classList.add("nascosto");
    aggiornaPupazzo();
    disegnaFrase();
  }

  btnRiprova.addEventListener("click", ricomincia);

  btnIndizio.addEventListener("click", () => {
    txtIndizio.textContent = item.indizio;
    txtIndizio.classList.remove("nascosto");
    btnIndizio.classList.add("nascosto");
  });

  // Supporto tastiera fisica del PC
  function gestisciTastiera(e) {
    if (stato === "vinto" || !document.body.contains(tastieraEl)) {
      document.removeEventListener("keydown", gestisciTastiera);
      return;
    }
    if (stato !== "attivo" || contenitore.offsetParent === null) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const k = pulisciLettera(e.key);
    if (/^[A-Z]$/.test(k)) {
      e.preventDefault();
      provaLettera(k);
    }
  }

  document.addEventListener("keydown", gestisciTastiera);

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      if (stato === "vinto") return;
      lettereUnicheTarget.forEach((l) => {
        lettereIndovinate.add(l);
        if (bottoniTasti[l]) bottoniTasti[l].classList.add("giusta");
      });
      completaVittoria();
    });
  }

  aggiornaPupazzo();
  disegnaFrase();
}
// ===============================
// 18. MOTORE MINI-GIOCO: CODICE MORSE CON LEGENDA
// ===============================
function avviaMorse(contenitore, item, onVittoria) {
  const ALFABETO_MORSE = {
    A: ".-",   B: "-...", C: "-.-.", D: "-..",  E: ".",
    F: "..-.", G: "--.",  H: "....", I: "..",   J: ".---",
    K: "-.-",  L: ".-..", M: "--",   N: "-.",   O: "---",
    P: ".--.", Q: "--.-", R: ".-.",  S: "...",  T: "-",
    U: "..-",  V: "...-", W: ".--",  X: "-..-", Y: "-.--",
    Z: "--.."
  };

  function formattaSimboli(codice) {
    return codice.replace(/\./g, "·").replace(/-/g, "−");
  }

  const parolaTarget = normalizza(item.parola || "soluzione").toUpperCase();
  const risposteValide = (item.risposte || [parolaTarget]).map(normalizza);
  const lettere = parolaTarget.split("").filter((ch) => ALFABETO_MORSE[ch]);

  let errori = 0;
  let risolto = false;
  let staSuonando = false;
  let audioCtx = null;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 10px;">
      ${item.istruzioni || "Decifra la parola segreta dal codice Morse usando la legenda qui sotto!"}
    </p>

    <div class="morse-messaggio-box">
      <div class="morse-messaggio-header">
        <span class="morse-label">📡 Messaggio intercettato (${lettere.length} lettere)</span>
        <button type="button" id="morse-audio-btn" class="morse-audio-btn">🔊 Ascolta</button>
      </div>
      <div id="morse-sequenza" class="morse-sequenza"></div>
    </div>

    <form id="morse-form" class="morse-form">
      <input type="text" id="morse-input" placeholder="Scrivi la parola tradotta..." autocomplete="off" required>
      <button type="submit" class="btn-principale">Verifica</button>
    </form>

    <p id="morse-feedback" class="errore nascosto"></p>
    <button type="button" id="morse-btn-indizio" class="btn-secondario nascosto" style="font-size: 0.85rem;">
      💡 Mostra un indizio
    </button>
    <p id="morse-indizio" class="indizio nascosto"></p>

    <details class="morse-legenda-box" open>
      <summary class="morse-legenda-titolo">📖 Legenda Codice Morse (A–Z)</summary>
      <div id="morse-legenda-griglia" class="morse-legenda-griglia"></div>
    </details>

    <button type="button" id="morse-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Compila risposta (solo test)
    </button>
  `;

  const sequenzaEl = contenitore.querySelector("#morse-sequenza");
  const audioBtn = contenitore.querySelector("#morse-audio-btn");
  const form = contenitore.querySelector("#morse-form");
  const input = contenitore.querySelector("#morse-input");
  const feedbackEl = contenitore.querySelector("#morse-feedback");
  const btnIndizio = contenitore.querySelector("#morse-btn-indizio");
  const txtIndizio = contenitore.querySelector("#morse-indizio");
  const legendaEl = contenitore.querySelector("#morse-legenda-griglia");
  const debugBtn = contenitore.querySelector("#morse-debug-btn");

  const chipLettere = [];

  // Disegna i riquadri Morse lettera per lettera
  lettere.forEach((ch, idx) => {
    const chip = document.createElement("div");
    chip.className = "morse-chip";
    chip.innerHTML = `
      <span class="morse-chip-num">${idx + 1}</span>
      <span class="morse-chip-codice">${formattaSimboli(ALFABETO_MORSE[ch])}</span>
    `;
    sequenzaEl.appendChild(chip);
    chipLettere.push(chip);
  });

  // Popola la legenda completa A-Z
  Object.entries(ALFABETO_MORSE).forEach(([lettr, cod]) => {
    const voce = document.createElement("div");
    voce.className = "morse-legenda-voce";
    voce.innerHTML = `
      <span class="morse-leg-char">${lettr}</span>
      <span class="morse-leg-cod">${formattaSimboli(cod)}</span>
    `;
    legendaEl.appendChild(voce);
  });

  // Riproduzione audio opzionale dei bip Morse
  function riproduciMorse() {
    if (staSuonando) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume();

    staSuonando = true;
    audioBtn.disabled = true;
    audioBtn.textContent = "🔊 In corso...";

    const unita = 0.085; // durata di un punto in secondi
    let t = audioCtx.currentTime + 0.06;

    lettere.forEach((ch, idx) => {
      const cod = ALFABETO_MORSE[ch];
      const inizioLetteraMs = Math.max(0, (t - audioCtx.currentTime) * 1000);

      setTimeout(() => {
        if (!document.body.contains(sequenzaEl)) return;
        chipLettere.forEach((c) => c.classList.remove("attiva"));
        chipLettere[idx].classList.add("attiva");
      }, inizioLetteraMs);

      for (const s of cod) {
        const dur = s === "-" ? unita * 3 : unita;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.01);
        gain.gain.setValueAtTime(0.2, t + dur - 0.01);
        gain.gain.linearRampToValueAtTime(0.001, t + dur);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.01);

        t += dur + unita;
      }

      t += unita * 2.5; // pausa tra una lettera e l'altra
    });

    const fineMs = Math.max(0, (t - audioCtx.currentTime) * 1000);
    setTimeout(() => {
      staSuonando = false;
      if (!document.body.contains(sequenzaEl)) return;
      chipLettere.forEach((c) => c.classList.remove("attiva"));
      audioBtn.disabled = false;
      audioBtn.textContent = "🔊 Ascolta";
    }, fineMs);
  }

  audioBtn.addEventListener("click", riproduciMorse);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (risolto) return;

    const tentativo = normalizza(input.value);
    if (risposteValide.includes(tentativo)) {
      risolto = true;
      input.disabled = true;
      form.querySelector("button").disabled = true;
      chipLettere.forEach((c) => c.classList.add("vinta"));
      feedbackEl.style.color = "#86efac";
      feedbackEl.textContent = `✅ Esatto! La parola era proprio "${parolaTarget}"!`;
      feedbackEl.classList.remove("nascosto");
      btnIndizio.classList.add("nascosto");
      setTimeout(() => onVittoria(), 850);
    } else {
      errori++;
      feedbackEl.style.color = "#fca5a5";
      feedbackEl.textContent = "Non è ancora giusta! Ricontrolla bene punti e linee nella legenda.";
      feedbackEl.classList.remove("nascosto");
      if (errori >= 2 && item.indizio && txtIndizio.classList.contains("nascosto")) {
        btnIndizio.classList.remove("nascosto");
      }
    }
  });

  btnIndizio.addEventListener("click", () => {
    txtIndizio.textContent = item.indizio;
    txtIndizio.classList.remove("nascosto");
    btnIndizio.classList.add("nascosto");
  });

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      if (risolto) return;
      input.value = parolaTarget;
      form.requestSubmit();
    });
  }
}
// ===============================
// 19. MOTORE MINI-GIOCO: FINTO ERRORE 404
// ===============================
function avviaErrore404(contenitore, item, onVittoria) {
  const frasiTroll = item.frasi || [
    "Niente da fare... sorpresa ancora non trovata.",
    "Hai provato a spegnere e riaccendere il calendario? 🔌",
    "I criceti del server sono in pausa caffè. Riprova pure...",
    "Strano, eppure il codice sembrava a posto... sicuro che sia davvero un 404?",
    "Indizio gratuito: prova a toccare quel numero gigante là sopra 👀"
  ];

  let tentativiRiprova = 0;
  let staCaricando = false;
  let risolto = false;

  contenitore.innerHTML = `
    <div id="err404-card" class="err404-card">
      <div class="err404-barra-top">
        <span class="err404-dot rosso"></span>
        <span class="err404-dot giallo"></span>
        <span class="err404-dot verde"></span>
        <span class="err404-url">calendario://giorno-${item.giorno || 19}/sorpresa</span>
      </div>

      <div class="err404-body">
        <button type="button" id="err404-codice" class="err404-codice" aria-label="Codice 404">404</button>
        <h3 id="err404-titolo" class="err404-titolo">Sorpresa non trovata</h3>
        <p id="err404-desc" class="err404-desc">
          Impossibile caricare la casella di oggi. Il regalo potrebbe essersi perso nella neve.
        </p>
        <code id="err404-tech" class="err404-tech">ERR_REGALO_SPARITO_NEL_NULLA</code>

        <div class="err404-azioni">
          <button type="button" id="err404-riprova" class="btn-principale">🔄 Riprova</button>
        </div>

        <p id="err404-log" class="err404-log nascosto"></p>
      </div>
    </div>

    <button type="button" id="err404-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Clicca 404 (solo test)
    </button>
  `;

  const cardEl = contenitore.querySelector("#err404-card");
  const codiceBtn = contenitore.querySelector("#err404-codice");
  const titoloEl = contenitore.querySelector("#err404-titolo");
  const descEl = contenitore.querySelector("#err404-desc");
  const techEl = contenitore.querySelector("#err404-tech");
  const btnRiprova = contenitore.querySelector("#err404-riprova");
  const logEl = contenitore.querySelector("#err404-log");
  const debugBtn = contenitore.querySelector("#err404-debug-btn");

  btnRiprova.addEventListener("click", () => {
    if (risolto || staCaricando) return;
    staCaricando = true;
    btnRiprova.disabled = true;
    btnRiprova.textContent = "⏳ Ricaricamento...";

    setTimeout(() => {
      if (risolto) return;
      staCaricando = false;
      btnRiprova.disabled = false;
      btnRiprova.textContent = "🔄 Riprova";

      const frase = frasiTroll[Math.min(tentativiRiprova, frasiTroll.length - 1)];
      tentativiRiprova++;

      cardEl.classList.remove("vibra");
      void cardEl.offsetWidth;
      cardEl.classList.add("vibra");

      logEl.textContent = `⚠️ Tentativo #${tentativiRiprova}: ${frase}`;
      logEl.classList.remove("nascosto");

      // Dopo 4 tentativi fa oscillare leggermente il 404 come aiuto visivo
      if (tentativiRiprova >= 4) {
        codiceBtn.classList.add("indizio-attivo");
      }
    }, 550);
  });

  function sbloccaErrore() {
    if (risolto) return;
    risolto = true;
    cardEl.classList.add("risolto");
    codiceBtn.classList.remove("indizio-attivo");
    codiceBtn.textContent = "200 OK";
    titoloEl.textContent = "Scherzetto riuscito! 😄";
    descEl.textContent = "Non c'era nessun errore: hai trovato il pulsante segreto!";
    techEl.textContent = "STATUS_OK: SORPRESA_TROVATA";
    btnRiprova.disabled = true;
    btnRiprova.classList.add("nascosto");
    logEl.classList.add("nascosto");

    setTimeout(() => onVittoria(), 950);
  }

  codiceBtn.addEventListener("click", sbloccaErrore);

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", sbloccaErrore);
  }
}
// ===============================
// 20. MOTORE MINI-GIOCO: NON TOCCARE I BORDI (MANO FERMA)
// ===============================
function avviaManoFerma(contenitore, item, onVittoria) {
  const W = 360;
  const H = 260;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Larghezza del corridoio sicuro (più è bassa, più è difficile)
  const larghezzaStrada = item.larghezza || 34;
  const mezzoCorridoio = larghezzaStrada / 2;
  const raggioNodi = 18;

  // Percorso a serpentina garantito senza sovrapposizioni
  const punti = item.punti || [
    { x: 42,  y: 215 }, // Partenza
    { x: 42,  y: 50 },
    { x: 120, y: 50 },
    { x: 120, y: 210 },
    { x: 200, y: 210 },
    { x: 200, y: 50 },
    { x: 315, y: 50 },
    { x: 315, y: 130 },
    { x: 260, y: 130 },
    { x: 260, y: 215 },
    { x: 318, y: 215 }  // Arrivo
  ];

  const start = punti[0];
  const fine = punti[punti.length - 1];

  let stato = "pronto"; // "pronto" | "in_corso" | "perso" | "vinto"
  let tentativi = 0;
  let scia = [];
  let ultimoPunto = null;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 10px;">
      ${item.istruzioni || "Tieni premuto su <strong>START</strong> e trascina fino alla stella ⭐ senza mai toccare i bordi rossi né staccare il dito!"}
    </p>

    <div class="mano-header">
      <span id="mano-badge" class="mano-badge">Tentativi: 0</span>
      <span id="mano-stato" class="mano-stato">🟢 Premi su START</span>
    </div>

    <div id="mano-frame" class="mano-frame">
      <canvas id="mano-canvas" class="mano-canvas"></canvas>
    </div>

    <p id="mano-feedback" class="mano-feedback nascosto"></p>

    <button type="button" id="mano-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Completa percorso (solo test)
    </button>
  `;

  const badgeEl = contenitore.querySelector("#mano-badge");
  const statoEl = contenitore.querySelector("#mano-stato");
  const frameEl = contenitore.querySelector("#mano-frame");
  const canvas = contenitore.querySelector("#mano-canvas");
  const ctx = canvas.getContext("2d");
  const feedbackEl = contenitore.querySelector("#mano-feedback");
  const debugBtn = contenitore.querySelector("#mano-debug-btn");

  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  // Calcola la distanza minima di un punto (px, py) dal segmento (a -> b)
  function distDaSegmento(px, py, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - a.x, py - a.y);
    let t = ((px - a.x) * dx + (py - a.y) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy));
  }

  // Verifica se (x, y) è dentro il corridoio sicuro o dentro i cerchi di partenza/arrivo
  function dentroPercorso(x, y) {
    if (Math.hypot(x - start.x, y - start.y) <= raggioNodi + 3) return true;
    if (Math.hypot(x - fine.x, y - fine.y) <= raggioNodi + 3) return true;

    for (let i = 0; i < punti.length - 1; i++) {
      if (distDaSegmento(x, y, punti[i], punti[i + 1]) <= mezzoCorridoio - 1) {
        return true;
      }
    }
    return false;
  }

  function tracciaPolilinea() {
    ctx.beginPath();
    ctx.moveTo(punti[0].x, punti[0].y);
    for (let i = 1; i < punti.length; i++) {
      ctx.lineTo(punti[i].x, punti[i].y);
    }
  }

  function disegna() {
    ctx.clearRect(0, 0, W, H);

    // Sfondo scuro (zona vietata)
    ctx.fillStyle = "#090f1d";
    ctx.fillRect(0, 0, W, H);

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Bordo esterno rosso di pericolo
    tracciaPolilinea();
    ctx.strokeStyle = stato === "vinto" ? "#22c55e" : stato === "perso" ? "#ef4444" : "#b91c1c";
    ctx.lineWidth = larghezzaStrada + 7;
    ctx.stroke();

    // Corridoio sicuro interno
    tracciaPolilinea();
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = larghezzaStrada;
    ctx.stroke();

    // Linea guida tratteggiata al centro
    ctx.save();
    tracciaPolilinea();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.restore();

    // Scia luminosa disegnata dall'utente
    if (scia.length > 1) {
      ctx.beginPath();
      ctx.moveTo(scia[0].x, scia[0].y);
      for (let i = 1; i < scia.length; i++) {
        ctx.lineTo(scia[i].x, scia[i].y);
      }
      ctx.strokeStyle = stato === "vinto" ? "#4ade80" : stato === "perso" ? "#f87171" : "#38bdf8";
      ctx.lineWidth = 6;
      ctx.stroke();
    }

    // Nodo START (verde)
    ctx.beginPath();
    ctx.arc(start.x, start.y, raggioNodi, 0, Math.PI * 2);
    ctx.fillStyle = stato === "in_corso" ? "#15803d" : "#22c55e";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#bbf7d0";
    ctx.stroke();

    ctx.fillStyle = "#052e16";
    ctx.font = "900 9px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("START", start.x, start.y);

    // Nodo ARRIVO (oro / stella)
    ctx.beginPath();
    ctx.arc(fine.x, fine.y, raggioNodi, 0, Math.PI * 2);
    ctx.fillStyle = stato === "vinto" ? "#22c55e" : "#eab308";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#fef08a";
    ctx.stroke();

    ctx.font = "16px 'Segoe UI Emoji', sans-serif";
    ctx.fillText("⭐", fine.x, fine.y + 1);

    // Pallino cursore attuale
    if (stato === "in_corso" && ultimoPunto) {
      ctx.beginPath();
      ctx.arc(ultimoPunto.x, ultimoPunto.y, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#fde047";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
    }
  }

  function coordDaEvento(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * W) / rect.width,
      y: ((e.clientY - rect.top) * H) / rect.height
    };
  }

  function registraErrore(messaggio) {
    stato = "perso";
    tentativi++;
    badgeEl.textContent = `Tentativi: ${tentativi}`;
    statoEl.textContent = "💥 Fuori pista!";
    feedbackEl.className = "mano-feedback perso";
    feedbackEl.textContent = messaggio;
    feedbackEl.classList.remove("nascosto");

    frameEl.classList.remove("vibra", "errore-flash");
    void frameEl.offsetWidth;
    frameEl.classList.add("vibra", "errore-flash");
    disegna();

    setTimeout(() => {
      if (stato === "perso") {
        frameEl.classList.remove("errore-flash");
        stato = "pronto";
        scia = [];
        ultimoPunto = null;
        statoEl.textContent = "🟢 Riprova da START";
        disegna();
      }
    }, 550);
  }

  function registraVittoriaPercorso() {
    stato = "vinto";
    tentativi++;
    badgeEl.textContent = `Tentativi: ${tentativi}`;
    statoEl.textContent = "🏆 Arrivata!";
    frameEl.classList.add("vinto");
    feedbackEl.className = "mano-feedback vinto";
    feedbackEl.textContent = `✨ Mano fermissima! Percorso completato in ${tentativi} ${tentativi === 1 ? "tentativo" : "tentativi"}!`;
    feedbackEl.classList.remove("nascosto");
    disegna();
    setTimeout(() => onVittoria(), 900);
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (stato === "vinto") return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    const pos = coordDaEvento(e);
    if (Math.hypot(pos.x - start.x, pos.y - start.y) <= raggioNodi + 8) {
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      }
      stato = "in_corso";
      scia = [pos];
      ultimoPunto = pos;
      statoEl.textContent = "✋ Mano ferma...";
      feedbackEl.classList.add("nascosto");
      disegna();
    } else {
      feedbackEl.className = "mano-feedback info";
      feedbackEl.textContent = "Devi partire tenendo premuto sul cerchio verde START!";
      feedbackEl.classList.remove("nascosto");
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (stato !== "in_corso") return;

    const pos = coordDaEvento(e);
    // Controlla anche i punti intermedi se il movimento è molto veloce (anti-salto)
    const passi = Math.max(1, Math.ceil(Math.hypot(pos.x - ultimoPunto.x, pos.y - ultimoPunto.y) / 4));
    for (let i = 1; i <= passi; i++) {
      const px = ultimoPunto.x + ((pos.x - ultimoPunto.x) * i) / passi;
      const py = ultimoPunto.y + ((pos.y - ultimoPunto.y) * i) / passi;

      if (!dentroPercorso(px, py)) {
        scia.push({ x: px, y: py });
        registraErrore("💥 Ops! Hai toccato il bordo! Riparti da START.");
        return;
      }

      if (Math.hypot(px - fine.x, py - fine.y) <= raggioNodi) {
        scia.push({ x: px, y: py });
        registraVittoriaPercorso();
        return;
      }
    }

    scia.push(pos);
    ultimoPunto = pos;
    disegna();
  });

  function gestisciRilascio() {
    if (stato === "in_corso") {
      registraErrore("☝️ Hai staccato prima dell'arrivo! Tieni premuto fino alla stella ⭐.");
    }
  }

  canvas.addEventListener("pointerup", gestisciRilascio);
  canvas.addEventListener("pointercancel", gestisciRilascio);

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      if (stato === "vinto") return;
      scia = [...punti];
      registraVittoriaPercorso();
    });
  }

  disegna();
}
// ===============================
// 21. MOTORE MINI-GIOCO: NON PREMERE IL BOTTONE ROSSO
// ===============================
function avviaNonPremere(contenitore, item, onVittoria) {
  const durataBase = item.secondi || 15;
const pausaFinta = item.pausaFinta ?? 10; // Secondi in cui il timer finge di bloccarsi a 0:02
  const frasiCedimento = [
    "Ti avevo detto di NON premerlo! 😂 Si riparte da capo.",
    "Niente, non riesci proprio a resistere a un bottone rosso...",
    "Ahi ahi, mani in tasca! Timer resettato.",
    "Lo so che è soddisfacente cliccarlo, ma così non vinci mai! 🔴",
    "Dai, stavolta giuro che ce la fai: mani lontane dallo schermo!"
  ];

  let inizioMs = performance.now();
  let timerId = null;
  let cedimenti = 0;
  let risolto = false;
  let fintoSaltaMostrato = false;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 10px;">
      ${item.istruzioni || `Per vincere <strong>non devi toccare NULLA</strong> per ${durataBase} secondi.`}
    </p>

    <div class="nprem-header">
      <span id="nprem-timer" class="nprem-timer">0:${String(durataBase).padStart(2, "0")}</span>
      <span id="nprem-tentativi" class="nprem-tentativi">Cedimenti: 0</span>
    </div>

    <div id="nprem-arena" class="nprem-arena">
      <button type="button" id="nprem-btn-rosso" class="nprem-btn-rosso">
        <span>NON<br>PREMERE</span>
      </button>
    </div>

    <p id="nprem-frase" class="nprem-frase">Facile no? Non toccare assolutamente nulla...</p>

    <button type="button" id="nprem-salta" class="btn-secondario nprem-salta nascosto">
      ⏩ Salta attesa (sblocca subito)
    </button>

    <button type="button" id="nprem-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Salta timer (solo test)
    </button>
  `;

  const timerEl = contenitore.querySelector("#nprem-timer");
  const tentativiEl = contenitore.querySelector("#nprem-tentativi");
  const arenaEl = contenitore.querySelector("#nprem-arena");
  const btnRosso = contenitore.querySelector("#nprem-btn-rosso");
  const fraseEl = contenitore.querySelector("#nprem-frase");
  const btnSalta = contenitore.querySelector("#nprem-salta");
  const debugBtn = contenitore.querySelector("#nprem-debug-btn");

  function fermaTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function resettaPerTrappola(messaggio) {
    if (risolto) return;
    cedimenti++;
    inizioMs = performance.now();
    fintoSaltaMostrato = false;

    tentativiEl.textContent = `Cedimenti: ${cedimenti}`;
    timerEl.textContent = `0:${String(durataBase).padStart(2, "0")}`;
    timerEl.classList.remove("bloccato", "vinto");
    btnSalta.classList.add("nascosto");

    arenaEl.classList.remove("vibra");
    void arenaEl.offsetWidth;
    arenaEl.classList.add("vibra");

    fraseEl.className = "nprem-frase errore-txt";
    fraseEl.textContent = messaggio;
  }

  function completaSfida() {
    if (risolto) return;
    risolto = true;
    fermaTimer();

    timerEl.textContent = "0:00";
    timerEl.classList.remove("bloccato");
    timerEl.classList.add("vinto");
    btnRosso.disabled = true;
    btnRosso.classList.add("disattivato");
    btnRosso.innerHTML = "<span>BRAVA!<br>🏆</span>";
    btnSalta.classList.add("nascosto");

    fraseEl.className = "nprem-frase vinto-txt";
    fraseEl.textContent = cedimenti === 0
      ? "🤯 Autocontrollo di ferro! Neanche un cedimento!"
      : `🎉 Ce l'hai fatta! (Dopo solo ${cedimenti} ${cedimenti === 1 ? "cedimento" : "cedimenti"} 😄)`;

    setTimeout(() => onVittoria(), 950);
  }

  function aggiorna() {
    if (risolto || !document.body.contains(timerEl)) {
      fermaTimer();
      return;
    }

    const trascorsi = (performance.now() - inizioMs) / 1000;
    const inizioBlocco = durataBase - 2; // A 0:02 si blocca per finta
    const fineBlocco = inizioBlocco + pausaFinta;
    const fineReale = durataBase + pausaFinta;

    if (trascorsi >= fineReale) {
      completaSfida();
      return;
    }

    // Calcola il tempo visualizzato (con blocco finto a 0:02)
    let rimastiMostrati;
    let isBloccato = false;

    if (trascorsi < inizioBlocco) {
      rimastiMostrati = Math.ceil(durataBase - trascorsi);
    } else if (trascorsi < fineBlocco) {
      rimastiMostrati = 2;
      isBloccato = true;
    } else {
      rimastiMostrati = Math.max(1, Math.ceil(fineReale - trascorsi));
    }

    timerEl.textContent = `0:${String(rimastiMostrati).padStart(2, "0")}`;
    timerEl.classList.toggle("bloccato", isBloccato);

    // Mostra il finto bottone "Salta attesa" tra 8s e 13s
    if (trascorsi >= 8 && !fintoSaltaMostrato) {
      fintoSaltaMostrato = true;
      btnSalta.classList.remove("nascosto");
    }

    // Aggiorna le provocazioni solo dopo 1.8s dall'eventuale ultimo reset
    if (trascorsi >= 1.8) {
      fraseEl.className = "nprem-frase";
      if (isBloccato) {
        const secBloccato = trascorsi - inizioBlocco;
        if (secBloccato < 3.5) {
          fraseEl.textContent = "⚠️ Ops, il timer si è bloccato a 0:02! Premi il bottone rosso per sbloccarlo.";
        } else if (secBloccato < 7) {
          fraseEl.textContent = "Mmm... è davvero fermo. Secondo me si è rotto il sito 🤔";
        } else {
          fraseEl.textContent = "Dai, è bloccato da un'eternità... un colpetto al bottone rosso e riparte!";
        }
      } else if (trascorsi >= fineBlocco) {
        fraseEl.textContent = "Ahah scherzavo, stava andando! Quasi fatta... 🤐";
      } else if (trascorsi >= 9.5) {
        fraseEl.textContent = "Perché aspettare? C'è pure il tasto 'Salta attesa' qui sotto 👇";
      } else if (trascorsi >= 6) {
        fraseEl.textContent = "Sicura? Premilo una volta sola... magari ti dà subito la sorpresa.";
      } else if (trascorsi >= 3) {
        fraseEl.textContent = "È proprio bello e lucido quel bottone rosso, vero? 🔴";
      } else {
        fraseEl.textContent = "Facile no? Non toccare assolutamente nulla...";
      }
    }
  }

  btnRosso.addEventListener("click", () => {
    const msg = frasiCedimento[cedimenti % frasiCedimento.length];
    resettaPerTrappola(msg);
  });

  btnSalta.addEventListener("click", () => {
    resettaPerTrappola("Trappola! 😂 Anche 'Salta attesa' contava come toccare! Si riparte.");
  });

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", completaSfida);
  }

  timerId = setInterval(aggiorna, 100);
}
// ===============================
// 22. MOTORE MINI-GIOCO: LUCCHETTO A COMBINAZIONE (4 ROTELLE)
// ===============================
function avviaLucchetto(contenitore, item, onVittoria) {
  const codiceTarget = String(item.codice || "4275")
    .replace(/\D/g, "")
    .padEnd(4, "0")
    .slice(0, 4);

  const indizi = item.indizi || [
    "1ª cifra: quanti giorni dura febbraio negli anni bisestili... meno 25.",
    "2ª cifra: il numero di cifre nel giorno di Natale (25).",
    "3ª cifra: i giorni della settimana.",
    "4ª cifra: le dita di una mano."
  ];

  const cifre = [0, 0, 0, 0];
  let tentativi = 0;
  let risolto = false;

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 12px;">
      ${item.istruzioni || "Risolvi i 4 mini-indizi qui sotto e imposta la combinazione esatta per aprire il lucchetto!"}
    </p>

    <div id="lucchetto-wrap" class="lucchetto-wrap">
      <div class="lucchetto-arco"></div>
      <div class="lucchetto-corpo">
        <div id="lucchetto-rotelle" class="lucchetto-rotelle"></div>
      </div>
    </div>

    <button type="button" id="lucchetto-apri" class="btn-principale" style="margin-bottom: 10px;">
      🔓 Apri lucchetto
    </button>

    <p id="lucchetto-feedback" class="errore nascosto"></p>

    <div class="lucchetto-indizi-box">
      <div class="lucchetto-indizi-titolo">🔎 I 4 indizi della combinazione</div>
      <ul class="lucchetto-indizi-lista">
        ${indizi
          .map(
            (testo, idx) => `
              <li>
                <span class="lucchetto-num-badge">${idx + 1}ª</span>
                <span>${testo}</span>
              </li>
            `
          )
          .join("")}
      </ul>
    </div>

    <button type="button" id="lucchetto-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Imposta codice giusto (solo test)
    </button>
  `;

  const wrapEl = contenitore.querySelector("#lucchetto-wrap");
  const rotelleEl = contenitore.querySelector("#lucchetto-rotelle");
  const btnApri = contenitore.querySelector("#lucchetto-apri");
  const feedbackEl = contenitore.querySelector("#lucchetto-feedback");
  const debugBtn = contenitore.querySelector("#lucchetto-debug-btn");

  const valoriEl = [];

  for (let i = 0; i < 4; i++) {
    const col = document.createElement("div");
    col.className = "lucchetto-rotella";

    const btnSu = document.createElement("button");
    btnSu.type = "button";
    btnSu.className = "lucchetto-freccia";
    btnSu.textContent = "▲";
    btnSu.setAttribute("aria-label", `Aumenta cifra ${i + 1}`);

    const display = document.createElement("div");
    display.className = "lucchetto-cifra";
    display.textContent = "0";

    const btnGiu = document.createElement("button");
    btnGiu.type = "button";
    btnGiu.className = "lucchetto-freccia";
    btnGiu.textContent = "▼";
    btnGiu.setAttribute("aria-label", `Diminuisci cifra ${i + 1}`);

    function cambiaCifra(delta) {
      if (risolto) return;
      cifre[i] = (cifre[i] + delta + 10) % 10;
      display.textContent = cifre[i];
      display.classList.remove("scatto");
      void display.offsetWidth;
      display.classList.add("scatto");
      feedbackEl.classList.add("nascosto");
    }

    btnSu.addEventListener("click", () => cambiaCifra(1));
    btnGiu.addEventListener("click", () => cambiaCifra(-1));

    // Supporto rotellina del mouse su PC
    col.addEventListener("wheel", (e) => {
      if (risolto) return;
      e.preventDefault();
      cambiaCifra(e.deltaY < 0 ? 1 : -1);
    }, { passive: false });

    col.appendChild(btnSu);
    col.appendChild(display);
    col.appendChild(btnGiu);
    rotelleEl.appendChild(col);
    valoriEl.push(display);
  }

  function verificaCodice() {
    if (risolto) return;
    tentativi++;
    const inserito = cifre.join("");

    if (inserito === codiceTarget) {
      risolto = true;
      wrapEl.classList.add("aperto");
      btnApri.disabled = true;
      btnApri.textContent = "APERTO! 🎉";
      feedbackEl.style.color = "#86efac";
      feedbackEl.textContent = `✅ Combinazione ${codiceTarget} esatta! Lucchetto sbloccato!`;
      feedbackEl.classList.remove("nascosto");
      setTimeout(() => onVittoria(), 950);
    } else {
      let giuste = 0;
      for (let i = 0; i < 4; i++) {
        if (inserito[i] === codiceTarget[i]) giuste++;
      }

      wrapEl.classList.remove("vibra");
      void wrapEl.offsetWidth;
      wrapEl.classList.add("vibra");

      feedbackEl.style.color = "#fca5a5";
      feedbackEl.textContent =
        giuste === 0
          ? "🔒 Nessuna cifra giusta al posto giusto. Rileggi bene gli indizi!"
          : `🔒 Non si apre! Però hai già ${giuste} ${giuste === 1 ? "cifra giusta" : "cifre giuste"} al posto giusto.`;
      feedbackEl.classList.remove("nascosto");
    }
  }

  btnApri.addEventListener("click", verificaCodice);

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      if (risolto) return;
      for (let i = 0; i < 4; i++) {
        cifre[i] = parseInt(codiceTarget[i], 10);
        valoriEl[i].textContent = cifre[i];
      }
      verificaCodice();
    });
  }
}
// ===============================
// 23. MOTORE MINI-GIOCO: LIGHTS OUT (ACCENDI TUTTE LE LUCI 3x3)
// ===============================
function avviaLightsOut(contenitore, item, onVittoria) {
  const N = 3;
  const sogliaSuggerimento = item.sogliaSuggerimento ?? 10;
  const colori = [
    "#ef4444", "#facc15", "#38bdf8",
    "#4ade80", "#f472b6", "#fb923c",
    "#a78bfa", "#fde047", "#2dd4bf"
  ];

  let stato = [];
  let statoIniziale = [];
  let mosseInizialiSet = new Set();
  let mosseMancanti = new Set();
  let mosse = 0;
  let suggerimentoSbloccato = false;
  let risolto = false;

  function toggleSet(set, idx) {
    if (set.has(idx)) set.delete(idx);
    else set.add(idx);
  }

  function invertiSuMatrice(mat, r, c) {
    const pos = [
      [r, c],
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1]
    ];
    pos.forEach(([nr, nc]) => {
      if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
        mat[nr][nc] = !mat[nr][nc];
      }
    });
  }

  function generaSchema() {
    // Parte da tutte accese e applica 4 mosse distinte: così è sempre risolvibile
    const mat = Array.from({ length: N }, () => Array(N).fill(true));
    const indici = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5);
    const numMosse = item.mosseIniziali || 4;
    mosseInizialiSet = new Set();

    for (let i = 0; i < numMosse; i++) {
      const idx = indici[i];
      invertiSuMatrice(mat, Math.floor(idx / N), idx % N);
      toggleSet(mosseInizialiSet, idx);
    }

    // Sicurezza: evita il caso rarissimo in cui torni già tutta accesa
    if (mat.every((riga) => riga.every(Boolean))) {
      invertiSuMatrice(mat, 1, 1);
      toggleSet(mosseInizialiSet, 4);
    }

    statoIniziale = mat.map((riga) => [...riga]);
    stato = mat.map((riga) => [...riga]);
    mosseMancanti = new Set(mosseInizialiSet);
    mosse = 0;
  }

  contenitore.innerHTML = `
    <p class="testo-indovinello" style="margin-bottom: 10px;">
      ${item.istruzioni || "Accendi tutte e 9 le lampadine contemporaneamente! Toccare una lampadina inverte anche quelle adiacenti (sopra, sotto, sinistra, destra)."}
    </p>

    <div class="lights-header">
      <span id="lights-accese" class="lights-badge">Accese: 0 / 9</span>
      <span id="lights-mosse" class="lights-mosse">Mosse: 0</span>
    </div>

    <div id="lights-griglia" class="lights-griglia"></div>

    <div class="lights-azioni">
      <button type="button" id="lights-reset" class="btn-secondario" style="margin-top: 0;">🔄 Ricomincia</button>
      <button type="button" id="lights-hint" class="btn-secondario lights-hint nascosto" style="margin-top: 0;">💡 Suggerisci 1 mossa</button>
    </div>

    <p id="lights-feedback" class="lights-feedback nascosto"></p>

    <button type="button" id="lights-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
      🛠️ Accendi tutte (solo test)
    </button>
  `;

  const acceseEl = contenitore.querySelector("#lights-accese");
  const mosseEl = contenitore.querySelector("#lights-mosse");
  const grigliaEl = contenitore.querySelector("#lights-griglia");
  const btnReset = contenitore.querySelector("#lights-reset");
  const btnHint = contenitore.querySelector("#lights-hint");
  const feedbackEl = contenitore.querySelector("#lights-feedback");
  const debugBtn = contenitore.querySelector("#lights-debug-btn");

  const celleDom = [];

  function pulisciSuggerimenti() {
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        celleDom[r][c].classList.remove("suggerita");
      }
    }
  }

  for (let r = 0; r < N; r++) {
    celleDom[r] = [];
    for (let c = 0; c < N; c++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lights-cella";
      btn.style.setProperty("--lamp-col", colori[r * N + c]);
      btn.innerHTML = `<span class="lights-icona">💡</span>`;

      btn.addEventListener("click", () => {
        if (risolto) return;
        pulisciSuggerimenti();
        invertiSuMatrice(stato, r, c);
        toggleSet(mosseMancanti, r * N + c);
        mosse++;
        aggiornaUI();
      });

      grigliaEl.appendChild(btn);
      celleDom[r][c] = btn;
    }
  }

  function aggiornaUI() {
    let conteggio = 0;
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const accesa = stato[r][c];
        if (accesa) conteggio++;
        celleDom[r][c].classList.toggle("accesa", accesa);
      }
    }

    acceseEl.textContent = `Accese: ${conteggio} / ${N * N}`;
    mosseEl.textContent = `Mosse: ${mosse}`;

    if (mosse >= sogliaSuggerimento && !risolto) {
      suggerimentoSbloccato = true;
    }
    if (suggerimentoSbloccato && !risolto) {
      btnHint.classList.remove("nascosto");
    }

    if (conteggio === N * N && !risolto) {
      risolto = true;
      pulisciSuggerimenti();
      grigliaEl.classList.add("vinta");
      btnReset.disabled = true;
      btnHint.disabled = true;
      btnHint.classList.add("nascosto");
      feedbackEl.textContent = `✨ Tutte le luci accese in ${mosse} ${mosse === 1 ? "mossa" : "mosse"}!`;
      feedbackEl.classList.remove("nascosto");
      setTimeout(() => onVittoria(), 900);
    }
  }

  btnReset.addEventListener("click", () => {
    if (risolto) return;
    pulisciSuggerimenti();
    stato = statoIniziale.map((riga) => [...riga]);
    mosseMancanti = new Set(mosseInizialiSet);
    mosse = 0;
    aggiornaUI();
  });

  btnHint.addEventListener("click", () => {
    if (risolto || mosseMancanti.size === 0) return;
    pulisciSuggerimenti();
    const idx = mosseMancanti.values().next().value;
    const r = Math.floor(idx / N);
    const c = idx % N;
    celleDom[r][c].classList.add("suggerita");
  });

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      if (risolto) return;
      stato = Array.from({ length: N }, () => Array(N).fill(true));
      mosseMancanti.clear();
      aggiornaUI();
    });
  }

  generaSchema();
  aggiornaUI();
}
// ===============================
// 24. MOTORE MINI-GIOCO FINALE: BATTAGLIA 2.5D PIPPI & MINU
// ===============================
function avviaBattagliaGatti(contenitore, item, onVittoria) {
  const squadraBase = [
    {
      id: "pippi",
      nome: "Pippi",
      tipo: "Ombra Morbida",
      emoji: "🐈‍⬛",
      img: item.imgPippi || "pippi.jpg",
      maxHp: 105,
      colore: "#a78bfa",
      mosse: [
        { nome: "Zampata Ninja", tipo: "attacco", min: 23, max: 30, desc: "Colpo rapido", emoji: "🐾" },
        { nome: "Zoomies 3:00", tipo: "multi", colpi: 3, min: 9, max: 12, desc: "Colpisce 3 volte", emoji: "⚡" },
        { nome: "Sguardo Giudicante", tipo: "debuff", min: 14, max: 18, desc: "Indebolisce il nemico", emoji: "👀" },
        { nome: "Fusa Curative", tipo: "cura", min: 32, max: 40, desc: "Recupera HP", emoji: "💚" }
      ]
    },
    {
      id: "minu",
      nome: "Minù",
      tipo: "Energia Solare",
      emoji: "🐈",
      img: item.imgMinu || "minu.jpg",
      maxHp: 110,
      colore: "#fb923c",
      mosse: [
        { nome: "Palla di Pelo", tipo: "attacco", min: 24, max: 32, desc: "Danno alto", emoji: "🔥" },
        { nome: "Impasto Pancia", tipo: "scudo", min: 17, max: 23, desc: "Attacca + Difesa", emoji: "🛡️" },
        { nome: "Miagolio Tattico", tipo: "debuff", min: 15, max: 20, desc: "Indebolisce il nemico", emoji: "🎵" },
        { nome: "Pisolino al Sole", tipo: "cura", min: 34, max: 42, desc: "Recupera HP", emoji: "☀️" }
      ]
    }
  ];

  const nemiciBase = [
    {
      nome: "Nuvolone Grigio",
      tipo: "Malinconia",
      emoji: "🌧️",
      img: item.imgNuvolone || "nuvolone.jpg",
      maxHp: 110,
      colore: "#94a3b8",
      mosse: [
        { nome: "Sospirone Profondo", min: 16, max: 23 },
        { nome: "Pioggerella Uggiosa", min: 18, max: 25 },
        { nome: "Voglia di Niente", min: 15, max: 22 }
      ]
    },
    {
      nome: "Ansietta",
      tipo: "Overthinking",
      emoji: "🌀",
      img: item.imgAnsietta || "ansietta.jpg",
      maxHp: 138,
      colore: "#c084fc",
      mosse: [
        { nome: "Pensiero delle 2:00", min: 20, max: 28 },
        { nome: "Scenario Catastrofico", min: 23, max: 31 },
        { nome: "Cuore a Mille", min: 19, max: 27 }
      ]
    },
    {
      nome: "Il Lunedì Mattina",
      tipo: "Boss • Sfinimento",
      emoji: "⏰",
      img: item.imgLunedi || "lunedi.jpg",
      maxHp: 175,
      colore: "#f87171",
      mosse: [
        { nome: "Sveglia alle 6:30", min: 24, max: 33 },
        { nome: "Batteria al 2%", min: 26, max: 36 },
        { nome: "Pioggia Fredda", min: 22, max: 31 }
      ]
    }
  ];

  let squadra = [];
  let gattoIdx = 0;
  let nemicoIdx = 0;
  let nemico = null;
  let combo = 0;
  let turnoBloccato = false;
  let partitaFinita = false;
  let audioAttivo = true;
  let audioCtx = null;

  function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function creaStatoIniziale() {
    squadra = squadraBase.map((g) => ({
      ...g,
      hp: g.maxHp,
      scudo: false
    }));
    gattoIdx = 0;
    nemicoIdx = 0;
    combo = 0;
    caricaNemico(0);
  }

  function caricaNemico(idx) {
    const base = nemiciBase[idx];
    nemico = {
      ...base,
      hp: base.maxHp,
      indebolito: 0
    };
  }

  // Sintetizzatore 8-bit leggero via Web Audio API
  function sfx(tipo) {
    if (!audioAttivo) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;

    function nota(freq, start, dur, wave = "square", vol = 0.08) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(vol, now + start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.01);
    }

    if (tipo === "colpo") {
      nota(280, 0, 0.07, "square", 0.09);
      nota(160, 0.06, 0.1, "sawtooth", 0.08);
    } else if (tipo === "cura") {
      nota(523, 0, 0.08, "triangle", 0.11);
      nota(659, 0.08, 0.08, "triangle", 0.11);
      nota(784, 0.16, 0.16, "triangle", 0.11);
    } else if (tipo === "combo") {
      [392, 523, 659, 784, 1046].forEach((f, i) => nota(f, i * 0.06, 0.14, "square", 0.09));
    } else if (tipo === "ko") {
      nota(320, 0, 0.09, "sawtooth", 0.09);
      nota(220, 0.09, 0.11, "sawtooth", 0.09);
      nota(130, 0.2, 0.2, "sawtooth", 0.09);
    } else if (tipo === "vittoria") {
      const melodia = [
        [523, 0, 0.11], [659, 0.11, 0.11], [784, 0.22, 0.11],
        [1046, 0.34, 0.28], [784, 0.64, 0.11], [1046, 0.76, 0.38]
      ];
      melodia.forEach(([f, s, d]) => nota(f, s, d, "triangle", 0.12));
    }
  }

  contenitore.innerHTML = `
    <div id="pk-intro" class="pk-intro">
      <div class="pk-intro-badge">🎄 SFIDA FINALE • 24 DICEMBRE</div>

      <div class="pk-intro-cats">
        <div class="pk-intro-avatar pippi">
          <img src="${item.imgPippi || "pippi.jpg"}" alt="Pippi" onerror="this.style.display='none'">
          <span>Pippi</span>
        </div>
        <div class="pk-intro-vs">⚡</div>
        <div class="pk-intro-avatar minu">
          <img src="${item.imgMinu || "minu.jpg"}" alt="Minù" onerror="this.style.display='none'">
          <span>Minù</span>
        </div>
      </div>

      <h3 class="pk-intro-title">Le Brutte Giornate attaccano!</h3>
      <p class="pk-intro-text">
        Malinconia, Ansietta e Il Lunedì Mattina si sono alleati per rubare il regalo della Vigilia.<br><br>
        <strong>Preparati a combattere il male al fianco di Pippi e Minù!</strong>
      </p>

      <button type="button" id="pk-start-btn" class="pk-start-btn">
        ⚔️ SCENDI IN CAMPO
      </button>
    </div>

    <div id="pk-battle-ui" class="nascosto">
      <div class="pk-topbar">
        <span id="pk-round" class="pk-badge">Scontro 1 / 3</span>
        <div class="pk-topbar-dx">
          <span id="pk-combo-label" class="pk-combo-pill">✨ Combo: 0%</span>
          <button type="button" id="pk-audio-btn" class="pk-icon-btn" title="Attiva/Disattiva suoni">🔊</button>
        </div>
      </div>

      <div id="pk-viewport" class="pk-viewport">
        <div id="pk-camera" class="pk-camera">
          <div class="pk-sky"></div>
          <div class="pk-floor-3d"></div>
          <div class="pk-neve-layer"></div>

          <!-- HUD Nemico -->
          <div class="pk-hud pk-hud-enemy">
            <div class="pk-hud-top">
              <strong id="pk-enemy-name"></strong>
              <span id="pk-enemy-type" class="pk-type-tag"></span>
            </div>
            <div class="pk-hp-track">
              <div id="pk-enemy-hp-bar" class="pk-hp-fill"></div>
            </div>
            <div id="pk-enemy-hp-txt" class="pk-hp-txt"></div>
          </div>

          <!-- Pedana + Sprite Nemico -->
          <div id="pk-enemy-stage" class="pk-unit pk-enemy-unit">
            <div class="pk-pedana pk-pedana-enemy"></div>
            <div id="pk-enemy-card" class="pk-standee pk-standee-enemy">
              <img id="pk-enemy-img" alt="Avversario">
              <span id="pk-enemy-emoji" class="pk-fallback-emoji nascosto"></span>
            </div>
            <div id="pk-enemy-dmg" class="pk-float-dmg"></div>
          </div>

          <!-- Pedana + Sprite Gatto -->
          <div id="pk-player-stage" class="pk-unit pk-player-unit">
            <div class="pk-pedana pk-pedana-player"></div>
            <div id="pk-player-card" class="pk-standee pk-standee-player">
              <img id="pk-player-img" alt="Gatto alleato">
              <span id="pk-player-emoji" class="pk-fallback-emoji nascosto"></span>
            </div>
            <div id="pk-player-dmg" class="pk-float-dmg"></div>
          </div>

          <!-- HUD Giocatore -->
          <div class="pk-hud pk-hud-player">
            <div class="pk-hud-top">
              <strong id="pk-player-name"></strong>
              <span id="pk-player-type" class="pk-type-tag"></span>
            </div>
            <div class="pk-hp-track">
              <div id="pk-player-hp-bar" class="pk-hp-fill"></div>
            </div>
            <div id="pk-player-hp-txt" class="pk-hp-txt"></div>
          </div>

          <canvas id="pk-fx-canvas" class="pk-fx-canvas"></canvas>
        </div>
      </div>

      <div id="pk-log" class="pk-log"></div>

      <button type="button" id="pk-combo-btn" class="pk-combo-btn nascosto">
        ✨ MOSSA SUPREMA: COCCOLE ALL'UNISONO (Pippi + Minù) ✨
      </button>

      <div id="pk-mosse" class="pk-mosse-grid"></div>

      <div class="pk-footer-actions">
        <button type="button" id="pk-switch-btn" class="btn-secondario pk-switch-btn" style="margin-top: 0;">
          🔄 Cambia gatto
        </button>
        <button type="button" id="pk-retry-btn" class="btn-principale nascosto" style="margin-top: 0;">
          🔄 Riprova battaglia
        </button>
      </div>

      <button type="button" id="pk-debug-btn" class="btn-secondario nascosto" style="font-size: 0.78rem;">
        🛠️ Vinci battaglia (solo test)
      </button>
    </div>
  `;

  const introEl = contenitore.querySelector("#pk-intro");
  const battleUiEl = contenitore.querySelector("#pk-battle-ui");
  const startBtn = contenitore.querySelector("#pk-start-btn");

  const roundEl = contenitore.querySelector("#pk-round");
  const comboLabelEl = contenitore.querySelector("#pk-combo-label");
  const audioBtn = contenitore.querySelector("#pk-audio-btn");
  const cameraEl = contenitore.querySelector("#pk-camera");

  const enemyNameEl = contenitore.querySelector("#pk-enemy-name");
  const enemyTypeEl = contenitore.querySelector("#pk-enemy-type");
  const enemyHpBar = contenitore.querySelector("#pk-enemy-hp-bar");
  const enemyHpTxt = contenitore.querySelector("#pk-enemy-hp-txt");
  const enemyCard = contenitore.querySelector("#pk-enemy-card");
  const enemyImg = contenitore.querySelector("#pk-enemy-img");
  const enemyEmoji = contenitore.querySelector("#pk-enemy-emoji");
  const enemyDmgEl = contenitore.querySelector("#pk-enemy-dmg");

  const playerNameEl = contenitore.querySelector("#pk-player-name");
  const playerTypeEl = contenitore.querySelector("#pk-player-type");
  const playerHpBar = contenitore.querySelector("#pk-player-hp-bar");
  const playerHpTxt = contenitore.querySelector("#pk-player-hp-txt");
  const playerCard = contenitore.querySelector("#pk-player-card");
  const playerImg = contenitore.querySelector("#pk-player-img");
  const playerEmoji = contenitore.querySelector("#pk-player-emoji");
  const playerDmgEl = contenitore.querySelector("#pk-player-dmg");

  const logEl = contenitore.querySelector("#pk-log");
  const comboBtn = contenitore.querySelector("#pk-combo-btn");
  const mosseEl = contenitore.querySelector("#pk-mosse");
  const switchBtn = contenitore.querySelector("#pk-switch-btn");
  const retryBtn = contenitore.querySelector("#pk-retry-btn");
  const fxCanvas = contenitore.querySelector("#pk-fx-canvas");
  const debugBtn = contenitore.querySelector("#pk-debug-btn");

  function impostaSprite(imgEl, emojiEl, src, emoji) {
    imgEl.onerror = () => {
      imgEl.classList.add("nascosto");
      emojiEl.textContent = emoji;
      emojiEl.classList.remove("nascosto");
    };
    imgEl.onload = () => {
      imgEl.classList.remove("nascosto");
      emojiEl.classList.add("nascosto");
    };
    imgEl.src = src;
  }

  function coloreBarra(perc) {
    if (perc > 50) return "#22c55e";
    if (perc > 25) return "#facc15";
    return "#ef4444";
  }

  function mostraNumeroFluttuante(el, testo, classe) {
    el.textContent = testo;
    el.className = `pk-float-dmg ${classe} attiva`;
    void el.offsetWidth;
    setTimeout(() => el.classList.remove("attiva"), 850);
  }

  function impostaCamera(classe, durata = 520) {
    cameraEl.classList.remove("cam-player", "cam-enemy", "cam-combo", "cam-shake");
    if (!classe) return;
    void cameraEl.offsetWidth;
    cameraEl.classList.add(...classe.split(" "));
    if (durata > 0) {
      setTimeout(() => {
        cameraEl.classList.remove(...classe.split(" "));
      }, durata);
    }
  }

  function animaStandee(card, classe, durata = 420) {
    card.classList.remove("lunge-r", "lunge-l", "hit", "heal");
    void card.offsetWidth;
    card.classList.add(classe);
    setTimeout(() => card.classList.remove(classe), durata);
  }

  function scriviLog(testo) {
    logEl.innerHTML = testo;
  }

  function aggiornaUI() {
    const g = squadra[gattoIdx];
    const altro = squadra[1 - gattoIdx];

    roundEl.textContent = `Scontro ${nemicoIdx + 1} / ${nemiciBase.length}`;

    const comboPronta = combo >= 100;
    comboLabelEl.textContent = comboPronta ? "✨ Combo: PRONTA!" : `✨ Combo: ${Math.min(100, combo)}%`;
    comboLabelEl.classList.toggle("pronta", comboPronta);

    // Nemico HUD
    enemyNameEl.textContent = nemico.nome;
    enemyTypeEl.textContent = nemico.tipo;
    const ePerc = Math.max(0, Math.round((nemico.hp / nemico.maxHp) * 100));
    enemyHpBar.style.width = `${ePerc}%`;
    enemyHpBar.style.background = coloreBarra(ePerc);
    enemyHpTxt.textContent = `HP ${Math.max(0, nemico.hp)} / ${nemico.maxHp}` + (nemico.indebolito > 0 ? " • ⬇️ ATK" : "");
    enemyCard.style.setProperty("--unit-glow", nemico.colore);

    // Gatto HUD
    playerNameEl.textContent = g.nome;
    playerTypeEl.textContent = g.tipo;
    const pPerc = Math.max(0, Math.round((g.hp / g.maxHp) * 100));
    playerHpBar.style.width = `${pPerc}%`;
    playerHpBar.style.background = coloreBarra(pPerc);
    playerHpTxt.textContent = `HP ${Math.max(0, g.hp)} / ${g.maxHp}` + (g.scudo ? " • 🛡️ DIF" : "");
    playerCard.style.setProperty("--unit-glow", g.colore);

    // Pulsante combo
    if (comboPronta && !turnoBloccato && !partitaFinita) {
      comboBtn.classList.remove("nascosto");
    } else {
      comboBtn.classList.add("nascosto");
    }

    // Pulsanti mosse
    mosseEl.innerHTML = "";
    g.mosse.forEach((mossa) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pk-mossa-btn pk-mossa-${mossa.tipo}`;
      btn.disabled = turnoBloccato || partitaFinita || g.hp <= 0;
      btn.innerHTML = `
        <span class="pk-mossa-titolo">${mossa.emoji} ${mossa.nome}</span>
        <span class="pk-mossa-desc">${mossa.desc}</span>
      `;
      btn.addEventListener("click", () => eseguiMossaGiocatore(mossa));
      mosseEl.appendChild(btn);
    });

    // Pulsante cambio gatto
    if (altro.hp > 0) {
      switchBtn.textContent = `🔄 Chiama ${altro.nome} (${altro.hp} HP)`;
      switchBtn.disabled = turnoBloccato || partitaFinita;
    } else {
      switchBtn.textContent = `💤 ${altro.nome} sta riposando`;
      switchBtn.disabled = true;
    }
  }

  function aggiornaSpriteCorrenti() {
    const g = squadra[gattoIdx];
    impostaSprite(playerImg, playerEmoji, g.img, g.emoji);
    impostaSprite(enemyImg, enemyEmoji, nemico.img, nemico.emoji);
  }

  function lanciaCoriandoli() {
    const rect = cameraEl.getBoundingClientRect();
    fxCanvas.width = rect.width || 360;
    fxCanvas.height = rect.height || 240;
    const ctx = fxCanvas.getContext("2d");
    const colori = ["#fde047", "#4ade80", "#38bdf8", "#f472b6", "#fb923c", "#ffffff"];
    const particelle = Array.from({ length: 75 }, () => ({
      x: fxCanvas.width / 2 + (Math.random() - 0.5) * 90,
      y: fxCanvas.height / 2,
      vx: (Math.random() - 0.5) * 7,
      vy: -Math.random() * 6 - 1.5,
      size: Math.random() * 5 + 3,
      col: colori[Math.floor(Math.random() * colori.length)],
      life: 1
    }));

    function frame() {
      if (!document.body.contains(fxCanvas)) return;
      ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      let vivi = 0;
      particelle.forEach((p) => {
        if (p.life <= 0) return;
        vivi++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.life -= 0.015;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.col;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.65);
      });
      ctx.globalAlpha = 1;
      if (vivi > 0) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function gestisciNemicoSconfitto() {
    sfx("ko");
    enemyCard.classList.add("sconfitto");
    scriviLog(`💥 <strong>${nemico.nome}</strong> è stato spazzato via!`);
    aggiornaUI();

    setTimeout(() => {
      if (nemicoIdx < nemiciBase.length - 1) {
        nemicoIdx++;
        caricaNemico(nemicoIdx);
        enemyCard.classList.remove("sconfitto");

        // Ricarica di squadra tra uno scontro e l'altro
        squadra.forEach((g) => {
          if (g.hp <= 0) g.hp = 30;
          else g.hp = Math.min(g.maxHp, g.hp + 15);
          g.scudo = false;
        });

        aggiornaSpriteCorrenti();
        sfx("cura");
        scriviLog(`✨ Pippi e Minù recuperano un po' di energie! Arriva <strong>${nemico.nome}</strong>!`);
        turnoBloccato = false;
        aggiornaUI();
      } else {
        partitaFinita = true;
        sfx("vittoria");
        lanciaCoriandoli();
        scriviLog(`🏆 <strong>VITTORIA EPICA!</strong> Pippi & Minù hanno sconfitto tutte le brutte giornate!`);
        aggiornaUI();
        setTimeout(() => onVittoria(), 1800);
      }
    }, 1150);
  }

  function eseguiTurnoNemico() {
    if (partitaFinita || !document.body.contains(logEl)) return;
    const g = squadra[gattoIdx];
    const mossa = nemico.mosse[rand(0, nemico.mosse.length - 1)];

    let danno = rand(mossa.min, mossa.max);
    const isCrit = Math.random() < 0.2;
    if (isCrit) danno = Math.round(danno * 1.35);

    if (nemico.indebolito > 0) {
      danno = Math.max(8, Math.round(danno * 0.65));
      nemico.indebolito--;
    }
    if (g.scudo) {
      danno = Math.max(6, Math.round(danno * 0.55));
      g.scudo = false;
    }

    impostaCamera("cam-enemy cam-shake", 550);
    animaStandee(enemyCard, "lunge-l", 420);
    setTimeout(() => animaStandee(playerCard, "hit", 420), 120);
    sfx("colpo");

    g.hp = Math.max(0, g.hp - danno);
    combo = Math.min(100, combo + 12);
    mostraNumeroFluttuante(playerDmgEl, isCrit ? `-${danno}!` : `-${danno}`, isCrit ? "crit" : "dmg");
    scriviLog(
      `⚠️ <strong>${nemico.nome}</strong> usa <em>${mossa.nome}</em>${isCrit ? " (COLPO CRITICO!)" : ""}! ${g.nome} subisce ${danno} danni.`
    );
    aggiornaUI();

    setTimeout(() => {
      if (g.hp <= 0) {
        const altroIdx = 1 - gattoIdx;
        if (squadra[altroIdx].hp > 0) {
          gattoIdx = altroIdx;
          aggiornaSpriteCorrenti();
          scriviLog(`🐾 ${g.nome} si prende una pausa! Entra subito <strong>${squadra[gattoIdx].nome}</strong>!`);
          turnoBloccato = false;
          aggiornaUI();
        } else {
          partitaFinita = true;
          sfx("ko");
          scriviLog(`😿 Entrambe le gattine hanno bisogno di una pausa! Premi <strong>Riprova</strong> per la rivincita.`);
          switchBtn.classList.add("nascosto");
          retryBtn.classList.remove("nascosto");
          aggiornaUI();
        }
      } else {
        turnoBloccato = false;
        aggiornaUI();
      }
    }, 850);
  }

  function eseguiMossaGiocatore(mossa) {
    if (turnoBloccato || partitaFinita) return;
    turnoBloccato = true;
    const g = squadra[gattoIdx];

    if (mossa.tipo === "cura") {
      const cura = rand(mossa.min, mossa.max);
      g.hp = Math.min(g.maxHp, g.hp + cura);
      combo = Math.min(100, combo + 10);
      impostaCamera("cam-player", 480);
      animaStandee(playerCard, "heal", 480);
      sfx("cura");
      mostraNumeroFluttuante(playerDmgEl, `+${cura}`, "heal");
      scriviLog(`💚 <strong>${g.nome}</strong> usa <em>${mossa.nome}</em> e recupera ${cura} HP!`);
      aggiornaUI();
      setTimeout(eseguiTurnoNemico, 950);
      return;
    }

    let dannoTot = 0;
    let extraMsg = "";

    if (mossa.tipo === "multi") {
      const nColpi = rand(2, mossa.colpi);
      for (let i = 0; i < nColpi; i++) dannoTot += rand(mossa.min, mossa.max);
      extraMsg = ` (${nColpi} colpi rapidissimi!)`;
    } else {
      dannoTot = rand(mossa.min, mossa.max);
    }

    if (mossa.tipo === "debuff") {
      nemico.indebolito = 2;
      extraMsg = " Attacco nemico ridotto!";
    } else if (mossa.tipo === "scudo") {
      g.scudo = true;
      extraMsg = ` Difesa di ${g.nome} aumentata!`;
    }

    impostaCamera("cam-player cam-shake", 540);
    animaStandee(playerCard, "lunge-r", 420);
    setTimeout(() => animaStandee(enemyCard, "hit", 420), 120);
    sfx("colpo");

    nemico.hp = Math.max(0, nemico.hp - dannoTot);
    combo = Math.min(100, combo + 22);
    mostraNumeroFluttuante(enemyDmgEl, `-${dannoTot}`, "dmg");
    scriviLog(`${mossa.emoji} <strong>${g.nome}</strong> usa <em>${mossa.nome}</em>! ${dannoTot} danni!${extraMsg}`);
    aggiornaUI();

    if (nemico.hp <= 0) {
      setTimeout(gestisciNemicoSconfitto, 650);
    } else {
      setTimeout(eseguiTurnoNemico, 950);
    }
  }

  comboBtn.addEventListener("click", () => {
    if (turnoBloccato || partitaFinita) return;
    turnoBloccato = true;
    combo = 0;

    const dannoCombo = rand(48, 60);
    impostaCamera("cam-combo cam-shake", 750);
    animaStandee(playerCard, "lunge-r", 500);
    setTimeout(() => animaStandee(enemyCard, "hit", 500), 150);
    sfx("combo");

    nemico.hp = Math.max(0, nemico.hp - dannoCombo);
    mostraNumeroFluttuante(enemyDmgEl, `-${dannoCombo} ✨`, "crit");
    scriviLog(`✨ <strong>PIPPI & MINÙ</strong> scatenano <em>Coccole all'Unisono</em>! Colpo supremo da ${dannoCombo} danni!`);
    aggiornaUI();

    if (nemico.hp <= 0) {
      setTimeout(gestisciNemicoSconfitto, 850);
    } else {
      setTimeout(eseguiTurnoNemico, 1100);
    }
  });

  switchBtn.addEventListener("click", () => {
    if (turnoBloccato || partitaFinita) return;
    const altroIdx = 1 - gattoIdx;
    if (squadra[altroIdx].hp <= 0) return;

    gattoIdx = altroIdx;
    aggiornaSpriteCorrenti();
    impostaCamera("cam-player", 380);
    sfx("cura");
    scriviLog(`🔄 Vai <strong>${squadra[gattoIdx].nome}</strong>, tocca a te!`);
    aggiornaUI();
  });

  retryBtn.addEventListener("click", () => {
    partitaFinita = false;
    turnoBloccato = false;
    retryBtn.classList.add("nascosto");
    switchBtn.classList.remove("nascosto");
    enemyCard.classList.remove("sconfitto");
    creaStatoIniziale();
    aggiornaSpriteCorrenti();
    scriviLog(`🐾 Rivincita! <strong>Pippi</strong> e <strong>Minù</strong> tornano in campo contro <strong>${nemico.nome}</strong>!`);
    aggiornaUI();
  });

  audioBtn.addEventListener("click", () => {
    audioAttivo = !audioAttivo;
    audioBtn.textContent = audioAttivo ? "🔊" : "🔇";
  });

  startBtn.addEventListener("click", () => {
    sfx("combo");
    introEl.classList.add("pk-intro-out");
    setTimeout(() => {
      introEl.classList.add("nascosto");
      battleUiEl.classList.remove("nascosto");
      impostaCamera("cam-combo", 550);
    }, 380);
  });

  if (typeof MODALITA_TEST !== "undefined" && MODALITA_TEST) {
    debugBtn.classList.remove("nascosto");
    debugBtn.addEventListener("click", () => {
      if (partitaFinita) return;
      nemicoIdx = nemiciBase.length - 1;
      nemico.hp = 0;
      gestisciNemicoSconfitto();
    });
  }

  // Avvio battaglia
  creaStatoIniziale();
  aggiornaSpriteCorrenti();
  scriviLog(`⚔️ Un selvatico <strong>${nemico.nome}</strong> blocca il regalo della Vigilia! Vai <strong>${squadra[0].nome}</strong>!`);
  aggiornaUI();
}
// ===============================
// 25. GRAN FINALE 3D: MATRIOSKA DEL REGALONE
// ===============================
function avviaMatrioskaFinale(opzioni = {}) {
  const titoloFinale = opzioni.titolo || "🎄 IL REGALONE FINALE 🎄";
  const testoFinale =
    opzioni.testo ||
    "Hai completato tutti e 24 i giorni del calendario! Ecco il tuo regalo finale... ❤️";
  const immagineFinale = opzioni.immagine || null;

  const vecchio = document.getElementById("matr-overlay");
  if (vecchio) vecchio.remove();

  let audioCtx = null;
  function suona(tipo, pitch = 1) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;

    function nota(freq, start, dur, wave = "triangle", vol = 0.09) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq * pitch, now + start);
      gain.gain.setValueAtTime(vol, now + start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.01);
    }

    if (tipo === "tap") {
      nota(320, 0, 0.07, "triangle", 0.08);
      nota(480, 0.03, 0.05, "sine", 0.06);
    } else if (tipo === "apri") {
      [440, 554, 659, 880].forEach((f, i) => nota(f, i * 0.055, 0.14, "triangle", 0.1));
    } else if (tipo === "finale") {
      const fanfara = [
        [523, 0, 0.11], [659, 0.11, 0.11], [784, 0.22, 0.11],
        [1046, 0.34, 0.28], [784, 0.64, 0.11], [1046, 0.76, 0.5]
      ];
      fanfara.forEach(([f, s, d]) => nota(f, s, d, "triangle", 0.12));
    }
  }

  const livelli = [
    {
      classe: "lv-1",
      badge: "Scatola 1 di 4",
      titolo: "Un semplice pacco di cartone...",
      istruzione: "Tocca il pacco <strong>5 volte</strong> per strappare il sigillo!",
      coloreFx: "#fde68a",
      tipo: "tap"
    },
    {
      classe: "lv-2",
      badge: "Scatola 2 di 4",
      titolo: "Dentro c'è un pacco di velluto!",
      istruzione: "<strong>Tieni premuto</strong> sul pacco per caricare la magia e sciogliere il fiocco.",
      coloreFx: "#f87171",
      tipo: "hold"
    },
    {
      classe: "lv-3",
      badge: "Scatola 3 di 4",
      titolo: "Uno scrigno di cristallo?!",
      istruzione: "<strong>Scuoti il telefono</strong> (o trascina velocemente destra-sinistra sul cubo)!",
      coloreFx: "#38bdf8",
      tipo: "shake"
    },
    {
      classe: "lv-4",
      badge: "Scatola 4 di 4 • ULTIMA!",
      titolo: "Lo Scrigno Reale d'Oro!",
      istruzione: "<strong>Scorri il sigillo dorato</strong> qui sotto per sollevare il coperchio!",
      coloreFx: "#fde047",
      tipo: "slide"
    }
  ];

  const overlay = document.createElement("div");
  overlay.id = "matr-overlay";
  overlay.className = "matr-overlay";
  overlay.innerHTML = `
    <canvas id="matr-fx" class="matr-fx"></canvas>
    <div id="matr-flash" class="matr-flash"></div>

    <div id="matr-card" class="matr-card">
      <button type="button" id="matr-close" class="matr-close" aria-label="Chiudi">✕</button>

      <div id="matr-stage-wrap">
        <span id="matr-badge" class="matr-badge"></span>
        <h3 id="matr-title" class="matr-title"></h3>
        <p id="matr-desc" class="matr-desc"></p>

        <div id="matr-scene" class="matr-scene">
          <div id="matr-beam" class="matr-beam"></div>
          <div id="matr-shadow" class="matr-shadow"></div>

          <div id="matr-cube-wrap" class="matr-cube-wrap">
            <div id="matr-cube" class="matr-cube lv-1">
              <div class="matr-face matr-front"><div class="matr-rib-v"></div><div class="matr-rib-h"></div></div>
              <div class="matr-face matr-back"><div class="matr-rib-v"></div><div class="matr-rib-h"></div></div>
              <div class="matr-face matr-right"><div class="matr-rib-v"></div><div class="matr-rib-h"></div></div>
              <div class="matr-face matr-left"><div class="matr-rib-v"></div><div class="matr-rib-h"></div></div>
              <div class="matr-face matr-bottom"></div>
              <div class="matr-inner-core"></div>
              <div id="matr-lid" class="matr-lid-hinge">
                <div class="matr-face matr-top">
                  <div class="matr-rib-v"></div>
                  <div class="matr-rib-h"></div>
                  <div class="matr-bow">🎀</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="matr-progress-track">
          <div id="matr-progress-fill" class="matr-progress-fill"></div>
        </div>
        <p id="matr-status" class="matr-status"></p>

        <div id="matr-slider-wrap" class="matr-slider-wrap nascosto">
          <input type="range" id="matr-slider" class="matr-slider" min="0" max="100" value="0">
          <div class="matr-slider-hint">Trascina a destra per aprire lo scrigno ➔</div>
        </div>
      </div>

      <div id="matr-reveal" class="matr-reveal nascosto">
        <div class="matr-sunburst"></div>
        <div class="matr-reveal-content">
          <div class="matr-reveal-crown">👑✨🎄</div>
          <h2 class="matr-reveal-title">${titoloFinale}</h2>
          <p class="matr-reveal-text">${testoFinale}</p>
          ${immagineFinale ? `<img src="${immagineFinale}" alt="Regalo finale" class="matr-reveal-img">` : ""}
          <button type="button" id="matr-done-btn" class="btn-principale" style="margin-top: 16px;">
            Chiudi e ammira il calendario 🎄
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const fxCanvas = overlay.querySelector("#matr-fx");
  const ctx = fxCanvas.getContext("2d");
  const flashEl = overlay.querySelector("#matr-flash");
  const closeBtn = overlay.querySelector("#matr-close");
  const stageWrap = overlay.querySelector("#matr-stage-wrap");
  const badgeEl = overlay.querySelector("#matr-badge");
  const titleEl = overlay.querySelector("#matr-title");
  const descEl = overlay.querySelector("#matr-desc");
  const sceneEl = overlay.querySelector("#matr-scene");
  const beamEl = overlay.querySelector("#matr-beam");
  const cubeWrap = overlay.querySelector("#matr-cube-wrap");
  const cubeEl = overlay.querySelector("#matr-cube");
  const fillEl = overlay.querySelector("#matr-progress-fill");
  const statusEl = overlay.querySelector("#matr-status");
  const sliderWrap = overlay.querySelector("#matr-slider-wrap");
  const sliderEl = overlay.querySelector("#matr-slider");
  const revealEl = overlay.querySelector("#matr-reveal");
  const doneBtn = overlay.querySelector("#matr-done-btn");

  // Motore particelle continuo (scintille, esplosioni, fuochi d'artificio)
  let particelle = [];
  let fxRafId = null;
  let fireworksTimer = null;

  function ridimensionaFx() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  ridimensionaFx();
  window.addEventListener("resize", ridimensionaFx);

  function spawnaParticelle(x, y, quantita, colori, forza = 8) {
    for (let i = 0; i < quantita; i++) {
      const ang = Math.random() * Math.PI * 2;
      const vel = Math.random() * forza + 1.5;
      particelle.push({
        x,
        y,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel - Math.random() * 2.5,
        size: Math.random() * 5 + 2.5,
        col: colori[Math.floor(Math.random() * colori.length)],
        life: 1,
        decay: Math.random() * 0.016 + 0.012
      });
    }
  }

  function centroCubo() {
    const r = sceneEl.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function loopFx() {
    if (!document.body.contains(fxCanvas)) return;
    ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

    for (let i = particelle.length - 1; i >= 0; i--) {
      const p = particelle[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.vx *= 0.985;
      p.life -= p.decay;

      if (p.life <= 0) {
        particelle.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.col;
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.col;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    fxRafId = requestAnimationFrame(loopFx);
  }
  loopFx();

  let stepIdx = 0;
  let transizione = false;
  let cleanupCorrente = null;

  function pulisciListener() {
    if (cleanupCorrente) {
      cleanupCorrente();
      cleanupCorrente = null;
    }
  }

  function chiudiOverlay() {
    pulisciListener();
    cancelAnimationFrame(fxRafId);
    if (fireworksTimer) clearInterval(fireworksTimer);
    window.removeEventListener("resize", ridimensionaFx);
    overlay.remove();
    if (typeof opzioni.onChiudi === "function") opzioni.onChiudi();
  }

  closeBtn.addEventListener("click", chiudiOverlay);
  doneBtn.addEventListener("click", chiudiOverlay);

  function attivaFlash() {
    flashEl.classList.remove("attivo");
    void flashEl.offsetWidth;
    flashEl.classList.add("attivo");
  }

  function completaLivello() {
    if (transizione) return;
    transizione = true;
    pulisciListener();

    const lv = livelli[stepIdx];
    const c = centroCubo();

    fillEl.style.width = "100%";
    cubeEl.style.setProperty("--lid-open", "128deg");
    beamEl.classList.add("acceso");
    cubeWrap.classList.remove("levita");

    if (stepIdx < livelli.length - 1) {
      suona("apri", 1 + stepIdx * 0.12);
      spawnaParticelle(c.x, c.y - 20, 55, [lv.coloreFx, "#ffffff", "#fde047"], 10);
      statusEl.textContent = "✨ Si apre! Ma... c'è un'altra scatola dentro!";

      setTimeout(() => {
        cubeWrap.classList.add("esce-via");
      }, 480);

      setTimeout(() => {
        stepIdx++;
        transizione = false;
        caricaLivello();
      }, 1050);
    } else {
      suona("finale");
      attivaFlash();
      spawnaParticelle(c.x, c.y, 130, ["#fde047", "#ffffff", "#fb923c", "#f472b6", "#38bdf8"], 14);
      statusEl.textContent = "🎉 ECCOLO!!";

      // Fuochi d'artificio continui sullo sfondo
      let salve = 0;
      fireworksTimer = setInterval(() => {
        if (!document.body.contains(fxCanvas) || salve >= 6) {
          clearInterval(fireworksTimer);
          return;
        }
        salve++;
        const fx = window.innerWidth * (0.2 + Math.random() * 0.6);
        const fy = window.innerHeight * (0.15 + Math.random() * 0.4);
        spawnaParticelle(fx, fy, 45, ["#fde047", "#4ade80", "#38bdf8", "#f472b6", "#ffffff"], 9);
      }, 550);

      setTimeout(() => {
        stageWrap.classList.add("nascosto");
        revealEl.classList.remove("nascosto");
      }, 750);
    }
  }

  function caricaLivello() {
    pulisciListener();
    const lv = livelli[stepIdx];

    badgeEl.textContent = lv.badge;
    titleEl.textContent = lv.titolo;
    descEl.innerHTML = lv.istruzione;

    beamEl.classList.remove("acceso");
    beamEl.style.setProperty("--beam-col", lv.coloreFx);
    cubeEl.className = `matr-cube ${lv.classe}`;
    cubeEl.style.setProperty("--lid-open", "0deg");
    cubeEl.style.setProperty("--tilt-y", "-32deg");
    cubeEl.style.setProperty("--tilt-x", "-18deg");

    cubeWrap.className = "matr-cube-wrap entra-da-dentro";
    fillEl.style.width = "0%";
    sliderWrap.classList.add("nascosto");
    sliderEl.value = "0";

    // MECCANICA 1: 5 TAP CON SQUASH 3D
    if (lv.tipo === "tap") {
      let taps = 0;
      const target = 5;
      statusEl.textContent = `Tocchi: 0 / ${target}`;

      const onTap = (e) => {
        if (transizione) return;
        taps++;
        suona("tap", 1 + taps * 0.12);
        spawnaParticelle(e.clientX, e.clientY, 16, [lv.coloreFx, "#ffffff"], 6);

        cubeWrap.classList.remove("colpo-3d");
        void cubeWrap.offsetWidth;
        cubeWrap.classList.add("colpo-3d");

        // Il coperchio si socchiude un pochino a ogni tocco
        cubeEl.style.setProperty("--lid-open", `${taps * 6}deg`);
        fillEl.style.width = `${(taps / target) * 100}%`;
        statusEl.textContent = `Tocchi: ${taps} / ${target}`;

        if (taps >= target) completaLivello();
      };

      sceneEl.addEventListener("click", onTap);
      cleanupCorrente = () => sceneEl.removeEventListener("click", onTap);
    }

    // MECCANICA 2: TIENI PREMUTO CON LEVITAZIONE E ROTAZIONE
    else if (lv.tipo === "hold") {
      let perc = 0;
      let premuto = false;
      let angolo = -32;
      let rafId = null;
      statusEl.textContent = "Tieni premuto sul pacco...";

      const tick = () => {
        if (transizione) return;
        if (premuto) {
          perc = Math.min(100, perc + 1.35);
          angolo += 2.2 + perc * 0.08;
          cubeWrap.classList.add("levita");
          cubeEl.style.setProperty("--tilt-y", `${angolo}deg`);
          cubeEl.style.setProperty("--lid-open", `${perc * 0.25}deg`);
          if (Math.random() < 0.35) {
            const c = centroCubo();
            spawnaParticelle(c.x + (Math.random() - 0.5) * 90, c.y + 35, 2, ["#fde047", "#f87171"], 4);
          }
        } else {
          perc = Math.max(0, perc - 2);
          cubeWrap.classList.remove("levita");
          cubeEl.style.setProperty("--lid-open", `${perc * 0.25}deg`);
        }

        fillEl.style.width = `${perc}%`;
        statusEl.textContent = premuto ? `Carica magica: ${Math.round(perc)}%` : "Tieni premuto senza lasciare!";

        if (perc >= 100) {
          completaLivello();
          return;
        }
        rafId = requestAnimationFrame(tick);
      };

      const startHold = (e) => {
        e.preventDefault();
        premuto = true;
        suona("tap", 1.2);
      };
      const endHold = () => { premuto = false; };

      sceneEl.addEventListener("pointerdown", startHold);
      window.addEventListener("pointerup", endHold);
      window.addEventListener("pointercancel", endHold);
      rafId = requestAnimationFrame(tick);

      cleanupCorrente = () => {
        cancelAnimationFrame(rafId);
        sceneEl.removeEventListener("pointerdown", startHold);
        window.removeEventListener("pointerup", endHold);
        window.removeEventListener("pointercancel", endHold);
      };
    }

    // MECCANICA 3: SCUOTI IL CUBO DI CRISTALLO
    else if (lv.tipo === "shake") {
      let energia = 0;
      let trascinando = false;
      let lastX = 0;
      let dir = 1;
      statusEl.textContent = "Scuotilo energicamente: 0%";

      const daiScossa = (val) => {
        if (transizione) return;
        energia = Math.min(100, energia + val);
        dir *= -1;
        const c = centroCubo();
        spawnaParticelle(c.x, c.y, 10, ["#38bdf8", "#e0f2fe", "#ffffff"], 7);

        cubeEl.style.setProperty("--tilt-y", `${-32 + dir * 24}deg`);
        cubeEl.style.setProperty("--lid-open", `${energia * 0.28}deg`);
        fillEl.style.width = `${energia}%`;
        statusEl.textContent = `Scossone: ${Math.round(energia)}%`;

        if (energia >= 100) completaLivello();
      };

      const onMotion = (e) => {
        const acc = e.accelerationIncludingGravity || e.acceleration;
        if (!acc) return;
        const forza = Math.abs(acc.x || 0) + Math.abs(acc.y || 0) + Math.abs(acc.z || 0);
        if (forza > 22) {
          suona("tap", 1.4);
          daiScossa(12);
        }
      };

      const onDown = (e) => { trascinando = true; lastX = e.clientX; };
      const onMove = (e) => {
        if (!trascinando) return;
        if (Math.abs(e.clientX - lastX) > 18) {
          lastX = e.clientX;
          suona("tap", 1.3 + energia * 0.005);
          daiScossa(9);
        }
      };
      const onUp = () => { trascinando = false; };

      window.addEventListener("devicemotion", onMotion);
      sceneEl.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);

      cleanupCorrente = () => {
        window.removeEventListener("devicemotion", onMotion);
        sceneEl.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };
    }

    // MECCANICA 4: SCORRI PER ALZARE IL COPERCHIO IN TEMPO REALE
    else if (lv.tipo === "slide") {
      sliderWrap.classList.remove("nascosto");
      sliderEl.disabled = false;
      statusEl.textContent = "Sigillo d'oro: 0%";

      const onInput = () => {
        const val = parseInt(sliderEl.value, 10);
        fillEl.style.width = `${val}%`;
        statusEl.textContent = `Apertura scrigno: ${val}%`;

        // Il coperchio 3D si apre in diretta seguendo il dito!
        cubeEl.style.setProperty("--lid-open", `${val * 1.1}deg`);
        cubeEl.style.setProperty("--tilt-y", `${-32 + val * 0.28}deg`);

        if (val > 25) beamEl.classList.add("acceso");
        else beamEl.classList.remove("acceso");

        if (val >= 98) {
          sliderEl.disabled = true;
          completaLivello();
        }
      };

      sliderEl.addEventListener("input", onInput);
      cleanupCorrente = () => sliderEl.removeEventListener("input", onInput);
    }
  }

  caricaLivello();
}