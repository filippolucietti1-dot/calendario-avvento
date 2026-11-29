const MODALITA_TEST = false;

const CHIAVE_SALVATAGGIO = "calendario_avvento_risolti_v1";
let giorniRisolti = JSON.parse(localStorage.getItem(CHIAVE_SALVATAGGIO)) || [];
let giornoCorrente = null;
let tentativiSbagliati = 0;

const griglia = document.getElementById("griglia-calendario");
const contatore = document.getElementById("contatore");
const barraRiempimento = document.getElementById("barra-riempimento");
const btnRegalo = document.getElementById("btn-regalo");
const modale = document.getElementById("modale");
const chiudiModaleBtn = document.getElementById("chiudi-modale");
const formRisposta = document.getElementById("form-risposta");
const inputRisposta = document.getElementById("input-risposta");
const msgErrore = document.getElementById("messaggio-errore");
const btnIndizio = document.getElementById("btn-indizio");
const testoIndizio = document.getElementById("testo-indizio");
const sezioneIndovinello = document.getElementById("sezione-indovinello");
const sezioneGioco = document.getElementById("sezione-gioco");
const sezioneSorpresa = document.getElementById("sezione-sorpresa");

function eSbloccatoPerData(numeroGiorno) {
  if (MODALITA_TEST) return true;
  const oggi = new Date();
  if (oggi.getFullYear() > 2026) return true;
  return oggi.getMonth() === 11 && oggi.getDate() >= numeroGiorno;
}

function normalizza(testo) {
  return testo
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function disegnaCalendario() {
  griglia.innerHTML = "";

  // Trova il primo giorno apribile ma non ancora risolto (quello da evidenziare)
  const prossimoGiorno = GIORNI.find(
    (g) => eSbloccatoPerData(g.giorno) && !giorniRisolti.includes(g.giorno)
  );

  GIORNI.forEach((item) => {
    const risolto = giorniRisolti.includes(item.giorno);
    const apribile = eSbloccatoPerData(item.giorno);

    const casella = document.createElement("div");
    casella.className = "casella";
    if (risolto) casella.classList.add("risolta");
    else if (!apribile) casella.classList.add("bloccata");
    else if (prossimoGiorno && item.giorno === prossimoGiorno.giorno) {
      casella.classList.add("oggi-attiva");
    }

    casella.innerHTML = `
      <div class="casella-interno">
        <span style="font-size: 1.6rem;">⭐</span>
        <span>Giorno ${item.giorno}</span>
      </div>
      <div class="sportello">${item.giorno}</div>
    `;

    casella.addEventListener("click", (e) => {
      if (!apribile && !risolto) {
        suonaUI("bloccato");
        casella.classList.add("vibra");
        setTimeout(() => casella.classList.remove("vibra"), 350);
        mostraToast(`Troppo presto! Potrai aprire questa casella il ${item.giorno} dicembre.`);
        return;
      }
      suonaUI("apri");
      creaScintille(e.clientX, e.clientY);
      apriModaleGiorno(item);
    });

    griglia.appendChild(casella);
  });

  aggiornaProgresso();
}

function aggiornaProgresso() {
  const tot = GIORNI.length;
  const fatti = giorniRisolti.length;
  contatore.textContent = `${fatti} / ${tot}`;
  barraRiempimento.style.width = `${(fatti / tot) * 100}%`;

  if (fatti >= tot) {
    btnRegalo.disabled = false;
    btnRegalo.classList.remove("bloccato");
    btnRegalo.classList.add("sbloccato");
    btnRegalo.textContent = "🎁 SBLOCCATO! Clicca per aprire il Regalo Finale";
  } else {
    btnRegalo.disabled = true;
    btnRegalo.classList.add("bloccato");
    btnRegalo.classList.remove("sbloccato");
    btnRegalo.textContent = `🎁 Regalo Finale (Mancano ${tot - fatti} giorni)`;
  }
}

function registraVittoria(item) {
  if (!giorniRisolti.includes(item.giorno)) {
    giorniRisolti.push(item.giorno);
    localStorage.setItem(CHIAVE_SALVATAGGIO, JSON.stringify(giorniRisolti));
  }
  if (typeof confetti === "function") {
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
  }
  suonaUI("vittoria");
  mostraSorpresa(item);
  disegnaCalendario();
}

function apriModaleGiorno(item) {
  giornoCorrente = item;
  tentativiSbagliati = 0;

  document.getElementById("modale-giorno-badge").textContent = `Giorno ${item.giorno}`;
  document.getElementById("modale-titolo").textContent = item.titolo;
  msgErrore.classList.add("nascosto");
  btnIndizio.classList.add("nascosto");
  testoIndizio.classList.add("nascosto");
  inputRisposta.value = "";

  sezioneIndovinello.classList.add("nascosto");
  sezioneGioco.classList.add("nascosto");
  sezioneSorpresa.classList.add("nascosto");
  sezioneGioco.innerHTML = "";

  const giaRisolto = giorniRisolti.includes(item.giorno);
  if (giaRisolto) {
    mostraSorpresa(item);
  } else if (item.tipo === "wordle") {
    sezioneGioco.classList.remove("nascosto");
    avviaWordle(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "colore") {
    sezioneGioco.classList.remove("nascosto");
    avviaGiocoColore(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "disegno") {
    sezioneGioco.classList.remove("nascosto");
    avviaGiocoDisegno(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "rebus") {
    sezioneGioco.classList.remove("nascosto");
    avviaRebusEmoji(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "scappa") {
    sezioneGioco.classList.remove("nascosto");
    avviaBottoneScappa(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "anagramma") {
    sezioneGioco.classList.remove("nascosto");
    avviaAnagramma(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "puzzle") {
    sezioneGioco.classList.remove("nascosto");
    avviaPuzzle(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "cronometro") {
    sezioneGioco.classList.remove("nascosto");
    avviaCronometro(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "tastiera") {
    sezioneGioco.classList.remove("nascosto");
    avviaTastieraPazza(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "sudoku") {
    sezioneGioco.classList.remove("nascosto");
    avviaMiniSudoku(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "intruso") {
    sezioneGioco.classList.remove("nascosto");
    avviaTrovaIntruso(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "password") {
    sezioneGioco.classList.remove("nascosto");
    avviaPasswordImpossibile(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "lucine") {
    sezioneGioco.classList.remove("nascosto");
    avviaLucine(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "piano") {
    sezioneGioco.classList.remove("nascosto");
    avviaPiano(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "torcia") {
    sezioneGioco.classList.remove("nascosto");
    avviaTorcia(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "sciogli") {
    sezioneGioco.classList.remove("nascosto");
    avviaSciogliPupazzo(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "morse") {
    sezioneGioco.classList.remove("nascosto");
    avviaMorse(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "errore404") {
    sezioneGioco.classList.remove("nascosto");
    avviaErrore404(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "manoferma") {
    sezioneGioco.classList.remove("nascosto");
    avviaManoFerma(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "nonpremere") {
    sezioneGioco.classList.remove("nascosto");
    avviaNonPremere(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "lucchetto") {
    sezioneGioco.classList.remove("nascosto");
    avviaLucchetto(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "lightsout") {
    sezioneGioco.classList.remove("nascosto");
    avviaLightsOut(sezioneGioco, item, () => registraVittoria(item));
  } else if (item.tipo === "battaglia") {
    sezioneGioco.classList.remove("nascosto");
    avviaBattagliaGatti(sezioneGioco, item, () => registraVittoria(item));
  } else {
    sezioneIndovinello.classList.remove("nascosto");
    document.getElementById("modale-indovinello").textContent = item.indovinello;
    setTimeout(() => inputRisposta.focus(), 100);
  }

  modale.classList.remove("nascosto");
}

function mostraSorpresa(item) {
  sezioneIndovinello.classList.add("nascosto");
  sezioneGioco.classList.add("nascosto");
  sezioneSorpresa.classList.remove("nascosto");
  document.getElementById("sorpresa-testo").textContent = item.sorpresaTesto;

  const img = document.getElementById("sorpresa-immagine");
  if (item.sorpresaImmagine) {
    img.src = item.sorpresaImmagine;
    img.classList.remove("nascosto");
  } else {
    img.classList.add("nascosto");
  }
}

formRisposta.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!giornoCorrente) return;

  const rispostaUtente = normalizza(inputRisposta.value);
  const risposteValide = giornoCorrente.risposte.map(normalizza);

  if (risposteValide.includes(rispostaUtente)) {
    registraVittoria(giornoCorrente);
  } else {
    tentativiSbagliati++;
    msgErrore.textContent = "Non è questa, riprova!";
    msgErrore.classList.remove("nascosto");
    if (tentativiSbagliati >= 2 && giornoCorrente.indizio) {
      btnIndizio.classList.remove("nascosto");
    }
  }
});

btnIndizio.addEventListener("click", () => {
  testoIndizio.textContent = giornoCorrente.indizio;
  testoIndizio.classList.remove("nascosto");
  btnIndizio.classList.add("nascosto");
});

btnRegalo.addEventListener("click", () => {
  if (giorniRisolti.length < GIORNI.length) return;
  avviaMatrioskaFinale({
    titolo: REGALO_FINALE.titolo,
    testo: REGALO_FINALE.messaggio,
    immagine: REGALO_FINALE.immagine || null
  });
});

chiudiModaleBtn.addEventListener("click", () => modale.classList.add("nascosto"));
modale.addEventListener("click", (e) => {
  if (e.target === modale) modale.classList.add("nascosto");
});

let toastTimer;
function mostraToast(testo) {
  const toast = document.getElementById("toast");
  toast.textContent = testo;
  toast.classList.remove("nascosto");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("nascosto"), 2800);
}

if (MODALITA_TEST) {
  document.getElementById("barra-test").classList.remove("nascosto");
  document.getElementById("btn-test-sblocca").addEventListener("click", () => {
    giorniRisolti = GIORNI.map((g) => g.giorno);
    localStorage.setItem(CHIAVE_SALVATAGGIO, JSON.stringify(giorniRisolti));
    disegnaCalendario();
  });
  document.getElementById("btn-test-reset").addEventListener("click", () => {
    giorniRisolti = [];
    localStorage.removeItem(CHIAVE_SALVATAGGIO);
    disegnaCalendario();
  });
}

(function avviaNeve() {
  const canvas = document.getElementById("neve");
  const ctx = canvas.getContext("2d");
  let w, h, fiocchi;

  function ridimensiona() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    fiocchi = Array.from({ length: 65 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.5 + 1,
      v: Math.random() * 0.8 + 0.4
    }));
  }

  function anima() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    ctx.beginPath();
    fiocchi.forEach((f) => {
      ctx.moveTo(f.x, f.y);
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      f.y += f.v;
      f.x += Math.sin(f.y * 0.01) * 0.3;
      if (f.y > h) { f.y = -5; f.x = Math.random() * w; }
    });
    ctx.fill();
    requestAnimationFrame(anima);
  }

  window.addEventListener("resize", ridimensiona);
  ridimensiona();
  anima();
})();

disegnaCalendario();

function creaScintille(x, y, quantita = 10) {
  const simboli = ["✦", "✧", "★", "✨"];
  const colori = ["#fde047", "#ffffff", "#fb923c", "#38bdf8"];

  for (let i = 0; i < quantita; i++) {
    const el = document.createElement("span");
    el.className = "scintilla-click";
    el.textContent = simboli[Math.floor(Math.random() * simboli.length)];
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = colori[Math.floor(Math.random() * colori.length)];

    const angolo = Math.random() * Math.PI * 2;
    const distanza = 28 + Math.random() * 44;
    el.style.setProperty("--dx", `${Math.cos(angolo) * distanza}px`);
    el.style.setProperty("--dy", `${Math.sin(angolo) * distanza}px`);

    document.body.appendChild(el);
    setTimeout(() => el.remove(), 680);
  }
}

(function aggiungiLucineNatale() {
  if (document.querySelector(".lucine-top")) return;
  const barra = document.createElement("div");
  barra.className = "lucine-top";
  const colori = ["#ef4444", "#fde047", "#4ade80", "#38bdf8", "#f472b6", "#fb923c"];
  const num = window.innerWidth < 500 ? 11 : 18;

  for (let i = 0; i < num; i++) {
    const bulb = document.createElement("span");
    bulb.className = "lucina-bulb";
    bulb.style.setProperty("--bulb-col", colori[i % colori.length]);
    bulb.style.setProperty("--bulb-delay", `${(i % 4) * 0.35}s`);
    barra.appendChild(bulb);
  }

  document.body.prepend(barra);
})();
// ===============================
// MICRO-SUONI UI (Web Audio API)
// ===============================
let uiAudioAttivo = true;
let uiAudioCtx = null;

function suonaUI(tipo) {
  if (!uiAudioAttivo) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!uiAudioCtx) uiAudioCtx = new AudioCtx();
  if (uiAudioCtx.state === "suspended") uiAudioCtx.resume();

  const now = uiAudioCtx.currentTime;
  function nota(freq, start, dur, wave = "sine", vol = 0.07) {
    const osc = uiAudioCtx.createOscillator();
    const gain = uiAudioCtx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + start);
    gain.gain.setValueAtTime(vol, now + start);
    gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
    osc.connect(gain);
    gain.connect(uiAudioCtx.destination);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.01);
  }

  if (tipo === "apri") {
    // Campanellino dolce
    nota(880, 0, 0.14, "sine", 0.06);
    nota(1318, 0.06, 0.22, "triangle", 0.05);
  } else if (tipo === "bloccato") {
    // Piccolo tonk sordo
    nota(170, 0, 0.09, "triangle", 0.08);
    nota(125, 0.06, 0.11, "triangle", 0.07);
  } else if (tipo === "vittoria") {
    // Jingle festoso
    nota(523, 0, 0.1, "triangle", 0.08);
    nota(659, 0.09, 0.1, "triangle", 0.08);
    nota(784, 0.18, 0.1, "triangle", 0.08);
    nota(1046, 0.28, 0.28, "triangle", 0.09);
  } else if (tipo === "slitta") {
    [659, 784, 987, 1318].forEach((f, i) => nota(f, i * 0.08, 0.18, "sine", 0.07));
  }
}

// ===============================
// BARRA COUNTDOWN LIVE + TASTO AUDIO
// ===============================
(function avviaCountdownEAudio() {
  if (document.querySelector(".extra-topbar")) return;

  const bar = document.createElement("div");
  bar.className = "extra-topbar";
  bar.innerHTML = `
    <span id="countdown-pill" class="countdown-pill">⏳ Calcolo...</span>
    <button type="button" id="ui-audio-btn" class="audio-toggle-btn" title="Attiva/Disattiva suoni">🔊</button>
  `;

  const lucine = document.querySelector(".lucine-top");
  if (lucine) lucine.insertAdjacentElement("afterend", bar);
  else document.body.prepend(bar);

  const pill = document.getElementById("countdown-pill");
  const audioBtn = document.getElementById("ui-audio-btn");

  audioBtn.addEventListener("click", () => {
    uiAudioAttivo = !uiAudioAttivo;
    audioBtn.textContent = uiAudioAttivo ? "🔊" : "🔇";
    if (uiAudioAttivo) suonaUI("apri");
  });

  function aggiornaCountdown() {
    const adesso = new Date();
    const anno = adesso.getFullYear();
    const mese = adesso.getMonth(); // 11 = Dicembre
    const giorno = adesso.getDate();

    if (mese === 11 && giorno === 24) {
      pill.textContent = "🎄 È la Vigilia! Tutte le caselle sono sbloccate!";
      return;
    }
    if (mese === 11 && giorno > 24) {
      pill.textContent = "🎄 Buon Natale! ✨";
      return;
    }

    let target;
    let prefisso;
    if (mese < 11) {
      target = new Date(anno, 11, 1, 0, 0, 0);
      prefisso = "⏳ Il calendario inizia tra";
    } else {
      target = new Date(anno, 11, giorno + 1, 0, 0, 0);
      prefisso = "⏳ Prossima casella tra";
    }

    const diff = Math.max(0, target - adesso);
    const gg = Math.floor(diff / 86400000);
    const ore = Math.floor((diff % 86400000) / 3600000);
    const min = Math.floor((diff % 3600000) / 60000);
    const sec = Math.floor((diff % 60000) / 1000);

    const p = (n) => String(n).padStart(2, "0");
    if (gg > 0) {
      pill.textContent = `${prefisso} ${gg}g ${p(ore)}h ${p(min)}m ${p(sec)}s`;
    } else {
      pill.textContent = `${prefisso} ${p(ore)}h ${p(min)}m ${p(sec)}s`;
    }
  }

  aggiornaCountdown();
  setInterval(aggiornaCountdown, 1000);
})();

// ===============================
// STELLE CADENTI SULLO SFONDO
// ===============================
(function avviaStelleCadenti() {
  function lanciaStella() {
    const stella = document.createElement("div");
    stella.className = "stella-cadente";
    stella.style.top = `${5 + Math.random() * 35}%`;
    stella.style.left = `${Math.random() * 60}%`;
    document.body.appendChild(stella);
    setTimeout(() => stella.remove(), 1200);
  }

  setInterval(() => {
    if (!document.hidden) lanciaStella();
  }, 8500);
})();

// ===============================
// EASTER EGG: 5 CLIC SUL TITOLO -> SLITTA DI BABBO NATALE
// ===============================
(function avviaEasterEggSlitta() {
  const titolo = document.querySelector("h1") || document.querySelector("header");
  if (!titolo) return;

  let clic = 0;
  let resetTimer = null;

  titolo.style.cursor = "pointer";
  titolo.addEventListener("click", () => {
    clic++;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => { clic = 0; }, 2200);

    if (clic >= 5) {
      clic = 0;
      suonaUI("slitta");
      mostraToast("🎅 Ho Ho Ho! Hai scoperto l'Easter Egg segreto del calendario! ✨");

      const slitta = document.createElement("div");
      slitta.className = "slitta-easter";
      slitta.textContent = "✨🛷🎅🦌🦌";
      document.body.appendChild(slitta);

      // Scia di scintille mentre passa
      const scia = setInterval(() => {
        const r = slitta.getBoundingClientRect();
        if (r.left > -40 && r.left < window.innerWidth) {
          creaScintille(r.left + 15, r.top + 20, 3);
        }
      }, 180);

      setTimeout(() => {
        clearInterval(scia);
        slitta.remove();
      }, 4300);
    }
  });
})();
