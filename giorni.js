// I 24 giorni del calendario.
// Per aggiungere o modificare un giorno, cambia semplicemente testo, risposte e indizio.
const GIORNI = [
  {
    giorno: 1,
    tipo: "wordle",
    titolo: "Parola segreta",
    istruzioni: "Indovina la parola di 5 lettere! Hai 7 tentativi: verde = lettera al posto giusto, giallo = lettera presente ma nel posto sbagliato.",
    parola: "gatto",
    tentativi: 7,
    sorpresaTesto: "Bravissimo! La parola era proprio GATTO. Prima casella sbloccata!",
    sorpresaImmagine: null
  },
  {
    giorno: 2,
    tipo: "puzzle",
    titolo: "Ricompone la foto",
    istruzioni: "Risolvi tutti e 3 i livelli facendo scorrere i tasselli!",
    livelli: [
      {
        titolo: "Facile",
        lato: 3,
        mosseMescola: 20,
        immagine: "assets/puzzle1.jpeg"
      },
      {
        titolo: "Medio",
        lato: 3,
        mosseMescola: 45,
        immagine: "assets/puzzle2.jpeg"
      },
      {
        titolo: "Difficile",
        lato: 3, // Metti 4 se vuoi l'ultimo livello 4x4!
        mosseMescola: 75,
        immagine: "assets/puzzle3.jpeg"
      }
    ],
    sorpresaTesto: "Bravissima! Tutti e 3 i puzzle completati, seconda casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 3,
    tipo: "disegno",
    titolo: "Vesti il pupazzo di neve",
    istruzioni: "Colora tutte e 6 le parti del pupazzo seguendo gli indizi di logica!",
    indizi: [
      "Vanno usati <strong>tutti e 5 i colori</strong>: solo uno si ripete, ed è quello condiviso da <strong>sciarpa</strong> e <strong>bottoni</strong>.",
      "Il <strong>naso</strong> è del classico colore di una carota (ed è l'unico elemento di quel colore).",
      "Né il <strong>cappello</strong> né i <strong>guanti</strong> sono gialli o rossi.",
      "La <strong>sciarpa</strong> non è gialla.",
      "Il <strong>cappello</strong> non è verde."
    ],
    soluzione: {
      cappello: "blu",
      nastro: "giallo",
      naso: "arancione",
      sciarpa: "rosso",
      bottoni: "rosso",
      guanti: "verde"
    },
    sorpresaTesto: "Perfetto, il pupazzo è pronto per l'inverno! Terza casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 4,
    tipo: "colore",
    titolo: "Sfida dei 270 colori",
    istruzioni: "Tra questi 270 colori c'è il mio preferito esatto. Tocca un quadratino e premi 'È questo!' per provare!",
    coloreSegreto: "#54ebe8bc", // <-- PASSA IL MOUSE QUI IN VS CODE PER SCEGLIERE IL TUO AZZURRINO ESATTO!
    tolleranza: 0,            // 0 = deve beccare il quadratino esatto (metti 1 se vuoi accettare anche i vicini)
    sorpresaTesto: "Incredibile, l'hai beccato al millimetro! È proprio il mio azzurrino preferito.",
    sorpresaImmagine: null
  },
  {
    giorno: 5,
    tipo: "rebus",
    titolo: "Indovina il personaggio",
    istruzioni: "",
    rebus: [
      {
        emoji: "🦁 🍷 📚 🧠 💰",
        nomeMostrato: "Tyrion Lannister",
        risposte: ["tyrion", "tyrion lannister", "il folletto", "folletto"],
        indizio: "È un personaggio di Game of Thrones: beve, sa cose e paga sempre i suoi debiti."
      },
      {
        emoji: "💍 🐟 🕳️ 👀 🗣️",
        nomeMostrato: "Gollum / Sméagol",
        risposte: ["gollum", "smeagol", "il mio tesssoro"],
        indizio: "Viene da Il Signore degli Anelli: adora il pesce crudo e ha un'ossessione molto 'preziosa'."
      },
      {
        emoji: "🌹 🦊 🪐 🐑 👑",
        nomeMostrato: "Il Piccolo Principe",
        risposte: ["il piccolo principe", "piccolo principe", "le petit prince"],
        indizio: "Viene dall'asteroide B-612 e dice che l'essenziale è invisibile agli occhi."
      }
    ],
    sorpresaTesto: "Tripletta completata! Quinta casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 6,
    tipo: "scappa",
    titolo: "Giorno di riposo",
    istruzioni: "Oggi niente indovinello, clicca qui sotto per la sorpresa!",
    fughe: 8,
    frasi: [
      "Troppo lenta! 😜",
      "Mancato!",
      "Ahah, quasi!",
      "Eh no, sono di qua!",
      "Pensavi fosse davvero gratis?",
      "Scusa, oggi non sto fermo 🏃‍♂️",
      "Ancora uno sforzo!",
      "Va bene, va bene... mi arrendo! Cliccami 😅"
    ],
    sorpresaTesto: "Ok dai, te la sei meritata! Sesta casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 7,
    tipo: "anagramma",
    titolo: "Frase mescolata",
    istruzioni: "Riordina tutte le lettere per scoprire il messaggio nascosto!",
    frase: "alma sei bellissima",
    indizio: "La prima parola è il tuo nome... e le altre due sono un complimento meritato!",
    sorpresaTesto: "Eh già, è proprio la verità! Settima casella sbloccata.",
    sorpresaImmagine: null
  },
{
    giorno: 8,
    tipo: "cronometro",
    titolo: "Sesto senso",
    istruzioni: "Avvia il cronometro e fermalo esattamente tra 4.98 e 5.02 secondi! Attenzione: dopo 2 secondi il display sparirà.",
    minTempo: 4.98,
    maxTempo: 5.02,
    nascondiDopo: 2.0,
    sorpresaTesto: "Che riflessi! Hai un orologio svizzero in testa. Ottava casella sbloccata!",
    sorpresaImmagine: null
  },
  {
    giorno: 9,
    tipo: "tastiera",
    titolo: "Un semplice saluto",
    istruzioni: "Oggi sfida facilissima: ti basta scrivere la parola \"ciao\" qui sotto!",
    parola: "ciao",
    sorpresaTesto: "Ahah, scusa per la tastiera rotta! Nona casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 10,
    tipo: "sudoku",
    titolo: "Mini-Sudoku",
    istruzioni: "Inserisci i numeri da 1 a 4 in ogni riga, colonna e riquadro 2×2 senza mai ripeterli!",
    griglia: [
      [2, 0, 1, 0],
      [0, 3, 0, 4],
      [4, 0, 3, 0],
      [0, 2, 0, 1]
    ],
    soluzione: [
      [2, 4, 1, 3],
      [1, 3, 2, 4],
      [4, 1, 3, 2],
      [3, 2, 4, 1]
    ],
    sorpresaTesto: "Risolto in un lampo! Decima casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 11,
    tipo: "intruso",
    titolo: "Trova l'intruso",
    istruzioni: "In mezzo alla folla c'è sempre una sola emoji diversa. Trovala in tutti e 3 i round!",
    rounds: [
      { colonne: 8, righe: 8, folla: "😊", intruso: "😉", secondi: 15 },
      { colonne: 10, righe: 10, folla: "🎅", intruso: "🤶", secondi: 15 },
      { colonne: 12, righe: 12, folla: "🎄", intruso: "🌲", secondi: 15 }
    ],
    sorpresaTesto: "Che vista! Non ti sfugge niente. Undicesima casella sbloccata!",
    sorpresaImmagine: null
  },
  {
    giorno: 12,
    tipo: "password",
    titolo: "La Password Impossibile",
    istruzioni: "Scegli una password sicura... rispettando tutte le regole man mano che compaiono!",
    sommaCifre: 12,
    mese: "dicembre",
    nomeInverso: "amla",
    numeroFinale: "25",
    sorpresaTesto: "Password approvata dalla NASA! Sei a metà calendario: dodicesima casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 13,
    tipo: "lucine",
    titolo: "Accendi le lucine",
    istruzioni: "Tocca le tessere per ruotarle di 90° e collega la spina 🔌 in basso alla stella ⭐ in cima!",
    sorpresaTesto: "Finalmente si fa luce! Tredicesima casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 14,
    tipo: "piano",
    titolo: "Orecchio musicale",
    istruzioni: "Alza il volume 🔊! Ascolta ciascuna melodia e ripetila toccando i 5 tasti del pianoforte.",
    rounds: [
      {
        titolo: "Riscaldamento",
        note: ["do", "re", "mi", "sol", "mi"],
        passoMs: 480
      },
      {
        titolo: "Jingle Bells",
        note: ["mi", "sol", "do", "re", "mi"],
        passoMs: 440
      },
      {
        titolo: "Inno alla Gioia",
        note: ["mi", "fa", "sol", "sol", "fa", "mi"],
        passoMs: 440
      }
    ],
    sorpresaTesto: "Che talento! Concertista promossa a pieni voti. Quattordicesima casella sbloccata!",
    sorpresaImmagine: null
  },
  {
    giorno: 15,
    tipo: "torcia",
    titolo: "Caccia al buio",
    istruzioni: "Muovi il dito (o il mouse) nel riquadro nero per accendere la torcia, trova il codice segreto sulla lavagna e scrivilo qui sotto!",
    codiceSegreto: "POLARE",
    risposte: ["polare"],
    raggioTorcia: 54,
    indizio: "Il codice è incorniciato in giallo con una chiavetta 🔑 in uno dei 4 angoli della lavagna.",
    sorpresaTesto: "Luce fatta! Quindicesima casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 16,
    tipo: "sciogli",
    titolo: "Salva il pupazzo",
    istruzioni: "Indovina la frase lettera per lettera: a ogni errore il pupazzo di neve si scioglie un po' di più!",
    frase: "mi piace fare urbex",
    indizio: "vale sia per me che per te (l'ultima parola contiene una lettera rara in italiano!).",
    sorpresaTesto: "Pupazzo salvato in extremis! Sedicesima casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 17,
    titolo: "Sottosopra 🙃",
    indovinello: "¿ouos ıɥɔ ˙oʇuǝɯıʇuǝs un ouos ɐɹʇsǝp ɐp ıƃƃǝl ıɯ ǝs 'ɐuɹǝʇǝ ɐʇʇıɔ ɐun ouos ɐɹʇsıuıs ɐp ıƃƃǝl ıɯ ǝs",
    risposte: ["roma", "amor", "amore"],
    indizio: "Blocca la rotazione dello schermo, gira il telefono al contrario... e rileggi la parola al contrario!",
    sorpresaTesto: "Ottima acrobazia con il telefono! Diciassettesima casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 18,
    tipo: "morse",
    titolo: "Messaggio in Morse",
    istruzioni: "Traduci dal codice Morse all'italiano usando la legenda qui sotto!",
    parola: "soluzione",
    risposte: ["soluzione"],
    indizio: "È letteralmente quello che stai cercando per risolvere questo indovinello 😉 (inizia per S e finisce per E).",
    sorpresaTesto: "Hai trovato letteralmente la... soluzione! Diciottesima casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 19,
    tipo: "errore404",
    titolo: "⚠️ Errore di sistema",
    sorpresaTesto: "Ci sei cascata anche solo per un secondo? 😄 Diciannovesima casella sbloccata!",
    sorpresaImmagine: null
  },
  {
    giorno: 20,
    tipo: "manoferma",
    titolo: "Mano ferma",
    istruzioni: "Tieni premuto su START e arriva fino alla stella ⭐ senza toccare i bordi rossi né staccare il dito!",
    larghezza: 34,
    sorpresaTesto: "Nervi d'acciaio e mano da chirurgo! Ventesima casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 21,
    tipo: "nonpremere",
    titolo: "Prova di resistenza",
    istruzioni: "Per vincere non devi toccare NULLA per 15 secondi!",
    secondi: 15,
    sorpresaTesto: "Autocontrollo leggendario! Ventunesima casella sbloccata.",
    sorpresaImmagine: null
  },
  {
    giorno: 22,
    tipo: "lucchetto",
    titolo: "Il lucchetto segreto",
    istruzioni: "Risolvi i 4 mini-indizi e imposta la combinazione esatta per sbloccare il lucchetto!",
    codice: "4268",
    indizi: [
      "Quante lettere ha il tuo nome?",
      "Un mattone pesa 1 kg più mezzo mattone. Quanti kg pesa un mattone?",
      "Su un dado classico, qual è il numero sulla faccia opposta all'1?",
      "Se mi sdrai su un fianco divento l'infinito. Che cifra sono?"
    ],
    sorpresaTesto: "Click! Combinazione perfetta. Ventiduesima casella sbloccata!",
    sorpresaImmagine: null
  },
  {
    giorno: 23,
    tipo: "lightsout",
    titolo: "Accendi tutte le luci",
    istruzioni: "Accendi tutte e 9 le lampadine contemporaneamente! Toccarne una inverte anche quelle adiacenti (sopra, sotto, sinistra, destra).",
    mosseIniziali: 4,
    sorpresaTesto: "Albero illuminato a giorno! Ventitreesima casella sbloccata: domani è la Vigilia!",
    sorpresaImmagine: null
  },
  {
    giorno: 24,
    tipo: "battaglia",
    titolo: "Boss Finale: Pippi & Minù ⚔️",
    imgPippi: "pippi.jpeg",
    imgMinu: "minu.jpeg",
    imgNuvolone: "nuvolone.jpeg",
    imgAnsietta: "ansietta.jpeg",
    imgLunedi: "lunedi.jpeg",
    sorpresaTesto: "Pippi e Minù hanno sconfitto tutte le brutte giornate! Buon Natale! 🎄✨",
    sorpresaImmagine: null
  }
];

// Quello che appare quando si arriva a 24/24
const REGALO_FINALE = {
  titolo: "🎁 Regalo Finale Sbloccato!",
  messaggio: "Complimenti, hai completato il calendario e ora puoi riscattare il regalo finale.\nManda uno screen di questa schermata a Pippo per ricevere il regalo! 🎄✨",
  immagine: null
};