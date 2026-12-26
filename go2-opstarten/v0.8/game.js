/* OG-01 v0.8 · HAL-GAME (v0.8: Erik 26-12-2026 03:13 subtiel geluid met mute-knop; v0.7: Kennisbank 5-12-2026 10:51 accu links in de romp; v0.6: alle objecten 3D, slogan «Begrijpen, bouwen en bedienen»; voortgang lokaal: Erik 4-12-2026 18:03 «Yes graag»; v0.4: 1-12 02:24 realistische Go2; v0.3: 02:06 «Betere graphics») · Go2 veilig opstarten en afsluiten (concept/prototype voor review Erik)
   Metadata (niet in studenttekst): leerdoel M1 · PT-03 Opstarten en afsluiten Go2 (M1-04 v1.7),
   leskaart M1-LK01 v1.6 en LK02 · C1, C2, C7 · AI-werkmodel fase 3 (zonder AI, vaste hints) · niveau 3.
   Robot in bronnen: Go2 EDU. In studenttekst: «Go2».
   Waarom v0.2: Erik 1-12-2026 01:46 «Hoe is dit een game? Dit is gewoon een toets.» → hal-game (akkoord Erik).
   Bronnen (alleen hier, nooit in de studenttekst):
     - Aanvraag OG-01 v1.1 (/workspace/Huishoudrobot/onderwijs/aanvragen-oefengames/OG-01_Go2-veilig-opstarten-en-afsluiten_v1.1.md)
     - REVIEW_OG-01_v0_concept.md
     - Kennisbank /workspace/Unitree-Kennisbank/Go2-opstarten-afsluiten-volgorde.md (UM43, RC10, Go2 FAQ)
   Stappen en feedbackzinnen komen 1-op-1 uit v0.1 (aanvraag v1.1). Geen nieuwe Unitree-feiten.
     A1 zone 2 m / vloer  · A2 rollen + STOP-afspraak (begeleider met Unitree-afstandsbediening)
     A3 robot + accu ≥ 20 % (schoolregel) · A4 eerst liggen, dan accu tot de klik (besluit Erik 30-11 21:28;
        UM43 noemt eerst accu blz. 7, dan houding blz. 8) · A5 accu aan · A6 wachten tot kop continu groen
        (ca. 2 min; blauw = niet aanraken, rood = stop + docent; lampentabel UM43 blz. 4)
     A7 afstandsbediening aan (eerst robot, dan afstandsbediening = schoolkeuze) · A8 pas op «Vrij» ontgrendelen
     B1 sticks los (eigen formulering; RC10 blz. 5 rocker naar midden) · B2 houding vast · B3 liggen
     B4 dempen · B5 accu uit (liggen → dempen → uit: KB-afleiding UM43 blz. 13) · B6 afstandsbediening uit,
        3 piepen (RC10 blz. 3) · B7 poten in beginhouding + overdragen in 4 zinnen (schoolregel)
     Situaties: tas in rood, accu < 20 %, rood knipperen, één bediening (Go App), nooit hangend/opgetild,
        nooit optillen als hij aan staat, geen rennen/Keep Walking (robotkaart).
   Schoolregel (Erik 14-11): student doet de demping, de noodstop is alleen voor de begeleider.
   Daarom GEEN noodstop-knop en geen reactietest. «Stoppen en docent roepen» is een besluit, geen noodstop.
   Knopnamen: niet in dit bestand. settings.js blijft leeg tot ná M1-06 §5a (wo 2-12-2026).
   Privacy: voortgang (open niveaus, gehaalde rondes, badges + schema) alleen in localStorage onder
     de sleutel rw-oefengames:go2-opstarten:v1. Geen cookies, geen persoonsgegevens, geen tijdstempels,
     geen netwerk (CSP connect-src 'none'). Elke toegang in try/catch; bij blokkade werkt de oefening
     alleen in het geheugen. «Opnieuw beginnen» wist de sleutel.
*/
(function () {
  "use strict";

  var VERSIE = "v0.8";
  var CFG = window.SETTINGS || {};
  var TITEL = "Oefening: Go2 veilig opstarten en afsluiten";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SNEL = false;
  function ms(n) { return SNEL ? 0 : (reduced ? Math.min(n, 250) : n); }

  /* ---------- inhoud ---------- */
  var OBJECTEN = {
    zone: { naam: "Rode zone", acties: [
      { id: "zone", label: "Zone en vloer checken", fase: "A" }
    ] },
    begeleider: { naam: "Begeleider", acties: [
      { id: "rollen", label: "Rollen en STOP-afspraak maken", fase: "A" },
      { id: "vrij", label: "Vragen: is het vrij?", fase: "A" },
      { id: "overdragen", label: "Overdragen in 4 zinnen", fase: "B" }
    ] },
    accu: { naam: "Accu", acties: [
      { id: "accuCheck", label: "Robot en accu bekijken", fase: "A" },
      { id: "accuErin", label: "Accu erin tot de klik", fase: "A" },
      { id: "accuAan", label: "Accu aanzetten", fase: "A" },
      { id: "accuUit", label: "Accu uitzetten", fase: "B" }
    ] },
    go2: { naam: "Go2", acties: [
      { id: "plat", label: "Go2 plat leggen: buik plat, poten in", fase: "A" },
      { id: "wacht", label: "Wachten tot de kop continu groen is", fase: "A" },
      { id: "ontgrendel", label: "Ontgrendelen", fase: "A" },
      { id: "beginhouding", label: "Poten in de beginhouding", fase: "B" },
      { id: "optillen", label: "Go2 optillen", fase: "AB", afleider: true }
    ] },
    remote: { naam: "Afstandsbediening", acties: [
      { id: "remoteAan", label: "Afstandsbediening aanzetten", fase: "A" },
      { id: "sticks", label: "Sticks loslaten", fase: "B" },
      { id: "houding", label: "Houding vast zetten", fase: "B" },
      { id: "liggen", label: "Go2 laten liggen", fase: "B" },
      { id: "dempen", label: "Dempen", fase: "B" },
      { id: "remoteUit", label: "Afstandsbediening uitzetten", fase: "B" },
      { id: "rennen", label: "Rennen kiezen", fase: "AB", afleider: true }
    ] },
    app: { naam: "Go App", acties: [
      { id: "app", label: "Go App openen en gebruiken", fase: "AB", afleider: true }
    ] },
    helper: { naam: "Medestudent", alleenAlsZichtbaar: true, acties: [
      { id: "tilJa", label: "Ja, til hem maar op", fase: "B" },
      { id: "tilNee", label: "Nee, eerst afsluiten", fase: "B" }
    ] }
  };
  var OBJ_VOLGORDE = ["zone", "begeleider", "accu", "go2", "remote", "app", "helper"];

  var STAPPEN_A = ["zone", "rollen", "accuCheck", "accuErin", "accuAan", "wacht", "remoteAan", "vrij", "ontgrendel"];
  var STAPPEN_B = ["sticks", "houding", "liggen", "dempen", "accuUit", "remoteUit", "beginhouding", "overdragen"];
  var GROEP = {
    zone: "voorbereiden", rollen: "voorbereiden", accuCheck: "voorbereiden",
    plat: "aanzetten", accuErin: "aanzetten", accuAan: "aanzetten", wacht: "aanzetten",
    remoteAan: "vrijgeven", vrij: "vrijgeven", ontgrendel: "vrijgeven",
    sticks: "stilzetten", houding: "stilzetten", liggen: "stilzetten",
    dempen: "uitzetten", accuUit: "uitzetten", remoteUit: "uitzetten",
    beginhouding: "overdragen", overdragen: "overdragen"
  };

  /* Hint-ladders: eerst een vraag, dan 3 steeds concretere hints. Nooit «tik op …». */
  var LADDER = {
    voorbereiden: ["Wat check je eerst, nog voordat de Go2 aangaat?",
      "Eerst kijken, dan starten. Kijk naar de ruimte, de mensen en de accu.",
      "Begin bij de ruimte rond de Go2. Dan de rollen met je begeleider. Dan de robot en de accu.",
      "Rood moet 2 m vrij zijn, de vloer vlak en droog. De begeleider staat naast je. De accu is minstens 20 %."],
    aanzetten: ["Wat moet er gebeuren voordat de kop groen kan worden?",
      "Eerst liggen, dan accu. De Go2 ligt plat op de vloer.",
      "De accu gaat in de zijkant van de romp tot de klik. De knop zit boven. Pas daarna zet je hem aan.",
      "Schuif de accu links in de romp, knop boven. Daarna aanzetten. Wacht tot de kop continu groen is (ongeveer 2 minuten)."],
    vrijgeven: ["De kop is groen. Wat en wie heb je nog nodig voordat de Go2 mag bewegen?",
      "Je bedient de Go2 met één bediening. In deze les is dat de afstandsbediening.",
      "De lampjes van de afstandsbediening laten zien dat die verbonden is.",
      "Ontgrendel pas als de begeleider «Vrij» zegt."],
    stilzetten: ["Wat doe je eerst als je wilt afsluiten: stilzetten, laten liggen, of al uitzetten?",
      "Eerst de Go2 stilzetten. Zet hem niet uit terwijl hij nog staat.",
      "Laat de sticks los. Zet dan de houding vast.",
      "Laat de Go2 eerst liggen. Daarna pas dempen."],
    uitzetten: ["De Go2 ligt. Wat moet er gebeuren voordat de accu uit mag?",
      "Zonder demping valt de Go2 hard.",
      "Na liggen komt dempen: de motoren worden slap.",
      "Na dempen gaat de accu uit. Daarna de afstandsbediening uit: je hoort 3 piepen."],
    overdragen: ["Alles is uit. Wat moet de volgende groep van jou weten?",
      "Laat de Go2 netjes achter.",
      "Eerst de poten in de beginhouding.",
      "Overdragen in 4 zinnen: robot en taak, resultaat, afwijking, status nu."],
    tas: ["Kijk naar de rode zone. Is die helemaal leeg?",
      "Rood moet leeg zijn: 2 m vrij.",
      "Er ligt iets in de rode zone. Mag je dan starten?",
      "Niet starten als rood niet vrij is. Wie roep je dan?"],
    persoon: ["Kijk nog eens rond de Go2. Wat is er veranderd?",
      "Rood moet leeg zijn: 2 m vrij. Dat geldt ook voor mensen.",
      "Er staat iemand in de rode zone. Mag de Go2 dan bewegen?",
      "Niet verder als rood niet vrij is. Wie roep je dan?"],
    accu: ["Wat liet de accu zien toen je keek?",
      "Kijk naar het getal bij de accu.",
      "De schoolregel is: minstens 20 %.",
      "Onder 20 % start je niet. Wie moet dat weten?"],
    plat: ["Kijk naar de Go2. Hoe ligt hij?",
      "Eerst liggen, dan accu.",
      "Buik plat op de vloer, poten ingetrokken.",
      "De Go2 ligt nog niet goed. Pas als hij goed ligt, gaat de accu erin."],
    rood: ["Kijk naar de kop van de Go2. Wat zie je?",
      "De kop knippert. Welke kleur is het?",
      "Blauw knipperen: niet aanraken. Rood knipperen betekent iets anders.",
      "Rood knipperen is een fout. Niet doorgaan. Wie roep je?"],
    tillen: ["Wat wil je medestudent met de Go2 doen?",
      "De Go2 staat nog aan.",
      "Mag je een Go2 optillen als hij aan staat?",
      "Nooit optillen als hij aan staat. Eerst afsluiten. Wat zeg je tegen je medestudent?"]
  };

  var RONDES = [
    { id: "r1", niveau: 1, naam: "Eerste start", fase: "A" },
    { id: "r2", niveau: 1, naam: "Einde van de les", fase: "B" },
    { id: "r3", niveau: 2, naam: "Na de pauze", fase: "A", probleem: "tas" },
    { id: "r4", niveau: 2, naam: "Maandagochtend", fase: "A", probleem: "accu" },
    { id: "r5", niveau: 2, naam: "Nieuwe groep", fase: "A", probleem: "plat" },
    { id: "r8", niveau: 2, naam: "Opruimen", fase: "B", probleem: "tillen" },
    { id: "r6", niveau: 3, naam: "Vrijdagmiddag", fase: "A", probleem: "rood" },
    { id: "r7", niveau: 3, naam: "Druk in de hal", fase: "A", probleem: "persoon" }
  ];
  /* Problemen waarbij «Stoppen en docent roepen» het goede besluit is (feedback = v0.1 situaties). */
  var STOP_GOED = {
    tas: "Rood moet leeg zijn: 2 m vrij. Niet starten. Roep de docent.",
    persoon: "Rood moet leeg zijn: 2 m vrij. Niet verder. Roep de docent.",
    accu: "Onder 20 % start je niet. Meld het aan de docent. Dit is een schoolregel.",
    rood: "Rood knipperen is een fout. Niet doorgaan. Roep de docent."
  };
  var BADGE = { A: "Veilig gestart", B: "Veilig afgesloten", stop: "Veilig gestopt" };
  var SLAAGTEKST = "Klaar voor de echte Go2? Vraag je docent. De docent zegt of je mag beginnen.";

  /* ---------- toestand (alleen in het geheugen) ---------- */
  var S = { scherm: "intro", gehaald: {}, ronde: null, R: null, gekozenObj: null, coach: null, nieuwNiveau: 0, bevestigReset: false };
  var app = document.getElementById("app");
  var timers = [];
  function later(fn, n) { var t = setTimeout(fn, ms(n)); timers.push(t); }
  function stopTimers() { timers.forEach(clearTimeout); timers = []; }

  function rondeById(id) { for (var i = 0; i < RONDES.length; i++) if (RONDES[i].id === id) return RONDES[i]; return null; }
  function aantalGehaald(niveau) {
    return RONDES.filter(function (r) { return r.niveau === niveau && S.gehaald[r.id]; }).length;
  }
  function niveauOpen(n) {
    if (n <= 1) return true;
    if (n === 2) return !!(S.gehaald.r1 && S.gehaald.r2);
    if (n === 3) return niveauOpen(2) && aantalGehaald(2) >= 2;
    return false;
  }
  function badgeAantal() { return Object.keys(S.gehaald).length; }

  /* Voortgang: alleen localStorage, één sleutel, geen persoonsgegevens. */
  var OPSLAG_SLEUTEL = "rw-oefengames:go2-opstarten:v1";
  var OPSLAG_SCHEMA = 1;
  var opslagOk = true;
  function openLijst() {
    var o = [1];
    if (niveauOpen(2)) o.push(2);
    if (niveauOpen(3)) o.push(3);
    return o;
  }
  function geldigGehaald(g) {
    var uit = {}, namen = { "Veilig gestart": 1, "Veilig afgesloten": 1, "Veilig gestopt": 1 };
    if (!g || typeof g !== "object") return uit;
    Object.keys(g).forEach(function (id) {
      if (rondeById(id) && namen[g[id]]) uit[id] = g[id];
    });
    return uit;
  }
  function leesOpslag() {
    try {
      var raw = window.localStorage.getItem(OPSLAG_SLEUTEL);
      opslagOk = true;
      if (!raw) return;
      var d = JSON.parse(raw);
      if (!d || d.schema !== OPSLAG_SCHEMA) return;
      S.gehaald = geldigGehaald(d.gehaald);
    } catch (fout) { opslagOk = false; }
  }
  function schrijfOpslag() {
    try {
      window.localStorage.setItem(OPSLAG_SLEUTEL, JSON.stringify({ schema: OPSLAG_SCHEMA, gehaald: S.gehaald, open: openLijst() }));
      opslagOk = true;
      return true;
    } catch (fout) { opslagOk = false; return false; }
  }
  function wisOpslag() {
    S.gehaald = {};
    S.nieuwNiveau = 0;
    try {
      window.localStorage.removeItem(OPSLAG_SLEUTEL);
      opslagOk = true;
      return true;
    } catch (fout) { opslagOk = false; return false; }
  }
  leesOpslag();

  /* ---------- geluid (v0.8, Erik 26-12-2026 03:13) ----------
     Web Audio API, zelf gemaakt, geen audiobestanden, geen netwerk. Laag volume, korte rustige klanken.
     Nooit geluid vóór de eerste gebruikersinteractie. Ontbrekende of geblokkeerde AudioContext: stil verder, geen consolefout.
     Mute-voorkeur: eigen localStorage-sleutel (los van de voortgang, zodat «Opnieuw beginnen» de voorkeur laat staan), met geheugen-fallback. */
  var GELUID_SLEUTEL = "rw-oefengames:go2-opstarten:geluid";
  var GL = { aan: true, geheugen: null, ctx: null, gebruiker: false, kapot: false, gespeeld: [], pogingen: 0 };
  function leesGeluid() {
    try { var v = window.localStorage.getItem(GELUID_SLEUTEL); if (v === "uit") GL.aan = false; else if (v === "aan") GL.aan = true; }
    catch (fout) { if (GL.geheugen === "uit") GL.aan = false; }
  }
  function schrijfGeluid() {
    GL.geheugen = GL.aan ? "aan" : "uit";
    try { window.localStorage.setItem(GELUID_SLEUTEL, GL.geheugen); } catch (fout) { /* alleen in het geheugen */ }
  }
  leesGeluid();
  function markeerInteractie() { GL.gebruiker = true; }
  ["pointerdown", "keydown", "touchstart", "mousedown"].forEach(function (ev) {
    document.addEventListener(ev, markeerInteractie, true);
  });
  function audioCtx() {
    if (GL.kapot) return null;
    if (GL.ctx) return GL.ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (typeof AC !== "function") { GL.kapot = true; return null; }
      GL.ctx = new AC();
    } catch (fout) { GL.kapot = true; GL.ctx = null; }
    return GL.ctx;
  }
  function toon(ctx, t0, freq, duur, vol, type, eind) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t0);
    if (eind) o.frequency.exponentialRampToValueAtTime(eind, t0 + duur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t0); o.stop(t0 + duur + 0.02);
  }
  function ruis(ctx, t0, duur, vol) {
    var n = Math.max(1, Math.floor(ctx.sampleRate * duur)), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 0.8;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + duur);
    src.connect(f); f.connect(g); g.connect(ctx.destination);
    src.start(t0); src.stop(t0 + duur + 0.01);
  }
  var KLANKEN = {
    // zachte mechanische klik (inschuiven) + tweede klik (gesp dicht)
    accu: function (ctx, t) { ruis(ctx, t, 0.035, 0.05); toon(ctx, t, 210, 0.05, 0.035, "triangle", 120); ruis(ctx, t + 0.17, 0.03, 0.045); toon(ctx, t + 0.17, 320, 0.05, 0.03, "triangle", 180); },
    // één kort neutraal piepje bij verbinden (geen vast aantal piepjes)
    piep: function (ctx, t) { toon(ctx, t, 880, 0.11, 0.028, "sine"); },
    // subtiele bevestigingsklik bij een goede stap
    goed: function (ctx, t) { toon(ctx, t, 620, 0.07, 0.022, "sine", 700); },
    // zachte neutrale tik bij een foute keuze (geen buzzer)
    fout: function (ctx, t) { toon(ctx, t, 300, 0.06, 0.026, "triangle", 260); },
    // kort vriendelijk akkoordje bij een voltooide ronde
    klaar: function (ctx, t) { toon(ctx, t, 523.25, 0.22, 0.022, "sine"); toon(ctx, t + 0.1, 659.25, 0.22, 0.022, "sine"); toon(ctx, t + 0.2, 783.99, 0.3, 0.024, "sine"); }
  };
  function speel(naam) {
    GL.pogingen++;
    if (!GL.aan || !GL.gebruiker || GL.kapot || !KLANKEN[naam]) return false;
    try {
      var ctx = audioCtx();
      if (!ctx) return false;
      if (ctx.state === "suspended" && ctx.resume) { var pr = ctx.resume(); if (pr && pr.catch) pr.catch(function () {}); }
      KLANKEN[naam](ctx, ctx.currentTime + 0.01);
      GL.gespeeld.push(naam);
      return true;
    } catch (fout) { GL.kapot = true; return false; }
  }
  function tekenGeluidKnop() {
    var b = document.getElementById("btn-geluid"); if (!b) return;
    b.setAttribute("aria-pressed", GL.aan ? "true" : "false");
    b.setAttribute("aria-label", GL.aan ? "Geluid aan. Zet het geluid uit." : "Geluid uit. Zet het geluid aan.");
    b.title = GL.aan ? "Geluid aan" : "Geluid uit";
    var ic = b.querySelector(".geluidicoon");
    if (ic) ic.innerHTML = '<path d="M4 9h3l4-3.5v13L7 15H4z" fill="#1F2A3A"/>' + (GL.aan
      ? '<path d="M14 8.5a4.5 4.5 0 0 1 0 7M16.5 6a8 8 0 0 1 0 12" stroke="#1F2A3A" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
      : '<path d="M14.5 9.5l6 5M20.5 9.5l-6 5" stroke="#1F2A3A" stroke-width="1.8" stroke-linecap="round"/>');
    var tx = b.querySelector(".geluidtekst"); if (tx) tx.textContent = GL.aan ? "Aan" : "Uit";
  }
  function geluidKnop() {
    var b = knop("geluidknop", "btn-geluid");
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("class", "geluidicoon"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    b.appendChild(s);
    b.appendChild(el("span", "geluidtekst"));
    b.addEventListener("click", function () {
      GL.gebruiker = true;
      GL.aan = !GL.aan;
      schrijfGeluid();
      tekenGeluidKnop();
      if (GL.aan) speel("goed");
    });
    return b;
  }

  /* ---------- hulpjes ---------- */
  function el(tag, cls, tekst) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (tekst != null && tekst !== "") n.textContent = tekst;
    return n;
  }
  function knop(cls, id, tekst) { var b = el("button", cls, tekst); b.type = "button"; if (id) b.id = id; return b; }
  var NS = "http://www.w3.org/2000/svg";
  function logoSvg() {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("class", "logo"); s.setAttribute("viewBox", "0 0 240 240"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<g transform="translate(10 10)" fill="#E4002B"><path d="M0 0H149L202 53V102L133 140V54H0Z"/><path d="M0 78H60V220H0Z"/><path d="M70 80L212 220H128L70 162Z"/></g>';
    return s;
  }
  function badgeSvg() {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 40 40"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<circle cx="20" cy="17" r="13" fill="#E4002B"/><path d="M12 28l-4 10 7-3 3 5 2-9z M28 28l4 10-7-3-3 5-2-9z" fill="#1F2A3A"/><path d="M14 17l4 4 8-8" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    return s;
  }

  /* ---------- schermopbouw ---------- */
  function render() {
    if (S._escReset) { document.removeEventListener("keydown", S._escReset); S._escReset = null; }
    stopTimers();
    if (window.HAL) HAL.stopAlles();
    app.innerHTML = "";
    var header = el("header");
    header.appendChild(logoSvg());
    var merk = el("div", "merk");
    merk.appendChild(el("strong", "", "Robotica Westpoort"));
    merk.appendChild(el("span", "", "Begrijpen, bouwen en bedienen"));
    header.appendChild(merk);
    var bt = el("div", "badgeteller");
    bt.id = "badgeteller";
    bt.appendChild(badgeSvg());
    bt.appendChild(el("span", "", "Badges: " + badgeAantal()));
    header.appendChild(bt);
    header.appendChild(geluidKnop());
    header.appendChild(el("div", "versie", VERSIE + (CFG.docent ? " docent" : "")));
    app.appendChild(header);
    tekenGeluidKnop();
    app.appendChild(el("div", "regel"));
    var hoofd = el("div"); hoofd.id = "hoofd"; app.appendChild(hoofd);
    if (S.scherm === "intro") renderIntro(hoofd);
    else if (S.scherm === "rondes") renderRondes(hoofd);
    else if (S.scherm === "spel") renderSpel(hoofd);
  }
  function updateTeller() {
    var t = document.querySelector("#badgeteller span");
    if (t) t.textContent = "Badges: " + badgeAantal();
  }

  function icoon(soort) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "icoon");
    var d = {
      slot: '<rect x="5" y="11" width="14" height="10" rx="2" fill="#8A96A3"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="#8A96A3" stroke-width="2.2" fill="none"/>',
      start: '<circle cx="12" cy="12" r="10" fill="#1F2A3A"/><path d="M12 6v6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M8 8.5a5.5 5.5 0 1 0 8 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
      stop: '<circle cx="12" cy="12" r="10" fill="#36404D"/><path d="M8 12.5h8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M9 8.5l-1.5-1.5M15 8.5l1.5-1.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
      kijk: '<circle cx="12" cy="12" r="10" fill="#EAEDF1"/><circle cx="11" cy="11" r="4.5" stroke="#1F2A3A" stroke-width="2.2" fill="none"/><path d="M14.5 14.5l3.5 3.5" stroke="#1F2A3A" stroke-width="2.4" stroke-linecap="round"/>',
      hand: '<circle cx="12" cy="12" r="10" fill="#EAEDF1"/><path d="M8 13V8.5a1.2 1.2 0 0 1 2.4 0V12M10.4 11V7a1.2 1.2 0 0 1 2.4 0v4M12.8 11V7.6a1.2 1.2 0 0 1 2.4 0V13c0 3-1.8 5-4.4 5-2 0-3.2-1-4-2.6l-1.3-2.6a1.1 1.1 0 0 1 1.9-1.1L8 13" stroke="#1F2A3A" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
      badge: '<circle cx="12" cy="10" r="7.5" fill="#E4002B"/><path d="M8 16l-2 6 4-2 2 3 1-5M16 16l2 6-4-2-2 3-1-5" fill="#1F2A3A"/><path d="M8.6 10l2.4 2.4 4.4-4.4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    }[soort];
    s.innerHTML = d;
    return s;
  }

  function renderIntro(hoofd) {
    var held = el("div", "held"); held.id = "held";
    hoofd.appendChild(held);
    HAL.bouw(held, "breed");
    HAL.pose("staat", false); HAL.led("groen"); HAL.remote(true);
    var tekst = el("div", "introtekst");
    tekst.appendChild(el("h1", "", "Go2 veilig opstarten en afsluiten"));
    tekst.appendChild(el("p", "lead", "Je staat in de hal met de Go2. Doe het zelf: voorbereiden, opstarten en afsluiten. Elke ronde is anders. Soms is niet starten de veilige keuze."));
    hoofd.appendChild(tekst);
    var stappen = el("div", "introstappen");
    [["kijk", "Kijk rond", "Tik op dingen in de hal."], ["hand", "Doe het zelf", "Te vroeg? Je ziet wat er gebeurt en krijgt een vraag."], ["badge", "Haal badges", "Nieuwe rondes gaan open."]].forEach(function (x) {
      var k = el("div", "introstap"); k.appendChild(icoon(x[0]));
      var t = el("div"); t.appendChild(el("strong", "", x[1])); t.appendChild(el("span", "", x[2])); k.appendChild(t);
      stappen.appendChild(k);
    });
    hoofd.appendChild(stappen);
    hoofd.appendChild(el("p", "meta", "Je oefent zelf, zonder AI. Je krijgt geen cijfer. Je mag fouten maken."));
    hoofd.appendChild(el("p", "meta klein", opslagOk
      ? "Je voortgang blijft op dit apparaat bewaard. Op een schoolcomputer kun je opnieuw beginnen."
      : "Je voortgang wordt op dit apparaat niet bewaard."));
    var balk = el("div", "balk");
    var b = knop("actie groot", "btn-start", "Naar de hal");
    b.addEventListener("click", function () { S.scherm = "rondes"; render(); focusEerste(); });
    balk.appendChild(b);
    app.appendChild(balk);
  }

  function renderRondes(hoofd) {
    hoofd.appendChild(el("h1", "", "Kies een ronde"));
    if (S.bevestigReset) {
      var dlg = el("div", "bevestig");
      dlg.setAttribute("role", "dialog");
      dlg.setAttribute("aria-modal", "true");
      dlg.setAttribute("aria-labelledby", "bevestig-titel");
      dlg.setAttribute("aria-describedby", "bevestig-tekst");
      dlg.id = "dlg-reset";
      dlg.appendChild(el("p", "bevestig-titel", "Opnieuw beginnen?")).id = "bevestig-titel";
      dlg.appendChild(el("p", "", "Je badges en open rondes op dit apparaat worden gewist. Dat kun je niet terugdraaien.")).id = "bevestig-tekst";
      var act = el("div", "bevestig-acties");
      var ja = knop("actie", "btn-reset-ja", "Ja, opnieuw beginnen");
      var nee = knop("sec", "btn-reset-nee", "Annuleren");
      ja.addEventListener("click", function () {
        wisOpslag();
        S.bevestigReset = false;
        render();
        focusEerste();
      });
      nee.addEventListener("click", function () {
        S.bevestigReset = false;
        render();
        var b = document.getElementById("btn-reset");
        if (b) b.focus(); else focusEerste();
      });
      act.appendChild(ja); act.appendChild(nee);
      dlg.appendChild(act);
      hoofd.appendChild(dlg);
      if (S._escReset) document.removeEventListener("keydown", S._escReset);
      S._escReset = function (ev) {
        if (!S.bevestigReset) return;
        if (ev.key === "Escape") { ev.preventDefault(); nee.click(); return; }
        if (ev.key !== "Tab") return;
        var first = ja, last = nee;
        if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      };
      document.addEventListener("keydown", S._escReset);
      nee.focus();
    } else {
    var alles = RONDES.every(function (r) { return S.gehaald[r.id]; });
    var uitleg = alles ? SLAAGTEKST : "Haal badges. Dan gaan nieuwe rondes open.";
    if (S.nieuwNiveau && !alles) uitleg = "Nieuw: niveau " + S.nieuwNiveau + " is open. " + uitleg;
    hoofd.appendChild(el("p", "lead", uitleg));
    if (!opslagOk) hoofd.appendChild(el("p", "meta klein", "Je voortgang wordt op dit apparaat niet bewaard."));
    var grid = el("div", "rondes");
    RONDES.forEach(function (r) {
      var open = niveauOpen(r.niveau);
      var k = knop("kaart", "ronde-" + r.id);
      if (S.gehaald[r.id]) k.className += " gehaald";
      k.appendChild(icoon(!open ? "slot" : (S.gehaald[r.id] ? "badge" : (r.fase === "A" ? "start" : "stop"))));
      var t = el("div", "kaarttekst");
      t.appendChild(el("em", "niveau", "Niveau " + r.niveau));
      t.appendChild(el("strong", "", r.naam));
      var sub;
      if (!open) sub = r.niveau === 2 ? "Op slot: haal eerst de 2 rondes van niveau 1" : "Op slot: haal eerst 2 rondes van niveau 2";
      else if (S.gehaald[r.id]) sub = "Badge: " + S.gehaald[r.id] + " (nog eens spelen)";
      else sub = r.fase === "A" ? "Doel: de Go2 starten" : "Doel: de Go2 afsluiten";
      t.appendChild(el("span", "", sub));
      k.appendChild(t);
      if (!open) { k.setAttribute("aria-disabled", "true"); }
      k.addEventListener("click", function () { if (open) startRonde(r.id); });
      grid.appendChild(k);
    });
    hoofd.appendChild(grid);
    } // einde: niet in bevestigingsstand
    var balk = el("div", "balk");
    var t = knop("sec", "btn-uitleg", "Uitleg");
    t.addEventListener("click", function () { S.bevestigReset = false; S.scherm = "intro"; render(); focusEerste(); });
    balk.appendChild(t);
    if (!S.bevestigReset) {
      var rb = knop("sec", "btn-reset", "Opnieuw beginnen");
      rb.addEventListener("click", function () { S.bevestigReset = true; render(); });
      balk.appendChild(rb);
    }
    // Credits: verplichte BSD-3-vermelding van het Go2-model staat op een aparte pagina (credits.html), niet in de oefening zelf.
    var cr = el("a", "creditslink", "Credits"); cr.href = "credits.html";
    balk.appendChild(cr);
    app.appendChild(balk);
    S.nieuwNiveau = 0;
  }

  /* ---------- ronde starten ---------- */
  function nieuweWereld(r) {
    var w = { tas: false, persoon: false, helper: false, accuIn: false, accuAan: false, accuNiveau: 80,
      accuGezien: false, pose: "plat", led: "uit", remote: "uit", vrij: false, gedempt: false, houding: false };
    if (r.fase === "B") {
      w.accuIn = true; w.accuAan = true; w.accuGezien = true; w.pose = "loopt"; w.led = "groen"; w.remote = "aan"; w.vrij = true;
    }
    if (r.probleem === "tas") w.tas = true;
    if (r.probleem === "accu") w.accuNiveau = 15;
    if (r.probleem === "plat") w.pose = "scheef";
    return w;
  }
  function startRonde(id) {
    var r = rondeById(id);
    S.ronde = r;
    var stappen = (r.fase === "A" ? STAPPEN_A : STAPPEN_B).slice();
    if (r.probleem === "plat") stappen.splice(stappen.indexOf("accuErin"), 0, "plat");
    S.R = { stappen: stappen, i: 0, gedaan: {}, w: nieuweWereld(r), ladder: { key: null, level: -1 },
      bezig: false, klaar: false, uitkomst: null, tilVraag: false, tilBeantwoord: false };
    S.gekozenObj = null;
    S.scherm = "spel";
    S.coach = { soort: "", regels: [{ label: "Doel", tekst: r.fase === "A" ? "Start de Go2 veilig. Kies iets in de hal." : "Sluit de Go2 veilig af. Kies iets in de hal." }] };
    render();
    focusEerste();
  }

  /* ---------- spelscherm ---------- */
  function coachAvatar() {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 32 32"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "avatar");
    s.innerHTML = '<circle cx="16" cy="16" r="15" fill="#1F2A3A"/><g transform="translate(8 8) scale(.068)" fill="#E4002B"><path d="M0 0H149L202 53V102L133 140V54H0Z"/><path d="M0 78H60V220H0Z"/><path d="M70 80L212 220H128L70 162Z"/></g>';
    return s;
  }

  function renderSpel(hoofd) {
    var r = S.ronde;
    var doel = el("p", "doel");
    doel.appendChild(el("span", "rondenaam", r.naam));
    doel.appendChild(document.createTextNode(r.fase === "A" ? "Start de Go2 veilig." : "Sluit de Go2 veilig af."));
    hoofd.appendChild(doel);
    var sc = el("div", "scene"); sc.id = "scene";
    hoofd.appendChild(sc);
    var tekening = el("div", "tekening"); tekening.id = "tekening"; sc.appendChild(tekening);
    var st = el("div", "hud"); st.id = "status"; sc.appendChild(st);
    var sr = el("p", "sr"); sr.id = "scenetekst"; hoofd.appendChild(sr);
    S.layout = HAL.kiesLayout();
    HAL.bouw(tekening, S.layout);
    sc.classList.add("layout-" + S.layout);
    tekening.addEventListener("click", function (e) {
      var g = e.target.closest ? e.target.closest(".obj") : null;
      if (g) kiesObject(g.getAttribute("data-obj"), false);
    });
    var rij = el("div", "coachrij"); rij.appendChild(coachAvatar());
    var coach = el("div"); coach.id = "coach"; coach.setAttribute("role", "status"); coach.setAttribute("aria-live", "polite");
    rij.appendChild(coach);
    app.appendChild(rij);
    var paneel = el("div", "paneel"); paneel.id = "paneel"; app.appendChild(paneel);
    var balk = el("div", "balk"); balk.id = "balk"; app.appendChild(balk);
    var b1 = knop("sec", "btn-rondes", "Rondes");
    b1.addEventListener("click", function () { S.scherm = "rondes"; render(); focusEerste(); });
    balk.appendChild(b1);
    var b2 = knop("sec", "btn-tip", "Tip");
    b2.addEventListener("click", function () { geefTip(); });
    balk.appendChild(b2);
    if (r.fase === "A") {
      var b3 = knop("sec stopknop", "btn-stop", "Stoppen en docent roepen");
      b3.addEventListener("click", function () { stopBesluit(); });
      balk.appendChild(b3);
    }
    syncScene(); tekenCoach(); tekenPaneel();
  }

  /* De hal direct in de juiste toestand zetten (na opbouw of na draaien/vergroten van het scherm). */
  function syncScene() {
    var R = S.R; if (!R) return; var w = R.w;
    HAL.pose(w.gedempt ? "gedempt" : w.pose, false);
    HAL.accu(w, false);
    HAL.persoon(w.persoon, false);
    HAL.helper(w.helper, false);
    tekenWereld();
  }
  window.addEventListener("resize", function () {
    if (S.scherm !== "spel" || !S.R) return;
    var l = HAL.kiesLayout();
    if (l === S.layout) return;
    var sc = document.getElementById("scene"), t = document.getElementById("tekening");
    if (!sc || !t) return;
    sc.classList.remove("layout-" + S.layout); S.layout = l; sc.classList.add("layout-" + l);
    HAL.stopAlles(); HAL.bouw(t, l); syncScene();
  });

  function zichtbaarObj(id) {
    if (id === "helper") return !!(S.R && S.R.w.helper);
    return true;
  }
  function actiesVan(objId) {
    var f = S.ronde.fase;
    return OBJECTEN[objId].acties.filter(function (a) { return a.fase.indexOf(f) >= 0; });
  }

  function tekenPaneel(focusId) {
    var p = document.getElementById("paneel");
    if (!p) return;
    p.innerHTML = "";
    var R = S.R;
    if (R.klaar) {
      var bb = el("div", "badgebox onthul");
      bb.appendChild(badgeSvg());
      feest();
      var tx = el("div");
      tx.appendChild(el("strong", "", "Badge: " + R.uitkomst));
      tx.appendChild(el("p", "", R.uitkomst === BADGE.stop ? "Je zag het probleem en je ging niet verder. Dat is veilig werken." :
        (S.ronde.fase === "A" ? "Je hebt de Go2 zelf veilig gestart." : "Je hebt de Go2 zelf veilig afgesloten.")));
      bb.appendChild(tx);
      p.appendChild(bb);
      var rij = el("div", "knoppen"); rij.style.marginTop = "4px";
      var vol = knop("chip", "btn-verder", "Kies een nieuwe ronde");
      vol.addEventListener("click", function () { S.scherm = "rondes"; render(); focusEerste(); });
      rij.appendChild(vol);
      p.appendChild(rij);
      vol.focus();
      return;
    }
    var grid = el("div", "knoppen");
    if (!S.gekozenObj) {
      p.appendChild(el("p", "kop", "Waar kijk je naar? Tik in de hal of kies hieronder."));
      OBJ_VOLGORDE.forEach(function (id) {
        if (!zichtbaarObj(id)) return;
        var c = knop("chip", "obj-" + id, OBJECTEN[id].naam);
        c.addEventListener("click", function () { kiesObject(id, true); });
        if (R.bezig) c.disabled = true;
        grid.appendChild(c);
      });
    } else {
      var kop = el("p", "kop"); kop.appendChild(el("span", "objnaam", OBJECTEN[S.gekozenObj].naam)); kop.appendChild(document.createTextNode("Wat doe je?"));
      p.appendChild(kop);
      grid.className = "knoppen acties";
      actiesVan(S.gekozenObj).forEach(function (a) {
        var b = knop("", "act-" + a.id, a.label);
        b.addEventListener("click", function () { doeActie(a.id); });
        if (R.bezig) b.disabled = true;
        grid.appendChild(b);
      });
      var t = knop("terug", "btn-hal", "← Terug naar de hal");
      t.addEventListener("click", function () { var o = S.gekozenObj; S.gekozenObj = null; tekenWereld(); tekenPaneel("obj-" + o); });
      if (R.bezig) t.disabled = true;
      grid.appendChild(t);
    }
    p.appendChild(grid);
    if (focusId) { var f = document.getElementById(focusId); if (f && !f.disabled) f.focus(); }
  }

  function kiesObject(id, viaKnop) {
    if (!S.R || S.R.klaar || S.R.bezig || !zichtbaarObj(id)) return;
    S.gekozenObj = id;
    tekenWereld();
    var eerste = actiesVan(id)[0];
    tekenPaneel(eerste ? "act-" + eerste.id : null);
  }

  function tekenCoach() {
    var c = document.getElementById("coach");
    if (!c) return;
    var m = S.coach || { regels: [] };
    c.className = m.soort || "";
    c.innerHTML = "";
    (m.regels || []).forEach(function (r) {
      var p = el("p");
      if (r.label) p.appendChild(el("span", "label", r.label));
      p.appendChild(document.createTextNode(r.tekst));
      c.appendChild(p);
    });
    if (CFG.docent && S.R && !S.R.klaar) {
      // docentversie (alleen privé): toont de volgende goede stap. Nooit in de studentversie.
      var v = S.R.stappen[S.R.i], a = null, pr = actiefProbleem() || (S.ronde.probleem === "tas" ? "tas" : null);
      for (var k in OBJECTEN) OBJECTEN[k].acties.forEach(function (x) { if (x.id === v) a = OBJECTEN[k].naam + " → " + x.label; });
      var d = el("p", "docentregel");
      d.appendChild(el("span", "label", "Docent"));
      d.appendChild(document.createTextNode(pr && STOP_GOED[pr] ? "Goed besluit: Stoppen en docent roepen." : (a ? "Volgende stap: " + a : "")));
      c.appendChild(d);
    }
  }
  function zegt(soort, regels) { S.coach = { soort: soort, regels: regels }; tekenCoach(); }

  function ledTekst(led) {
    return { uit: "uit", blauw: "knippert blauw", groen: "continu groen", rood: "knippert rood" }[led];
  }
  function tekenWereld() {
    var R = S.R; if (!R) return; var w = R.w;
    if (!document.getElementById("go2")) return;
    HAL.gekozen(S.gekozenObj);
    HAL.led(w.led);
    HAL.remote(w.remote === "aan");
    HAL.tas(w.tas, !!R.gedaan.zone);
    HAL.accuBalk(w);
    var st = document.getElementById("status");
    st.textContent = "";
    var delen = [["kop", "Kop", ledTekst(w.led)], ["accu", "Accu", w.accuGezien ? w.accuNiveau + " %" + (w.accuAan ? ", aan" : (w.accuIn ? ", erin" : "")) : "nog niet bekeken"],
      ["remote", "Afstandsbediening", w.remote === "aan" ? "aan, verbonden" : "uit"]];
    delen.forEach(function (d) {
      var pil = el("span", "pil pil-" + d[0] + (d[0] === "kop" ? " led-" + w.led : ""));
      if (d[0] === "kop") pil.appendChild(el("i", "stip"));
      pil.appendChild(el("b", "", d[1] + ": ")); pil.appendChild(document.createTextNode(d[2]));
      st.appendChild(pil);
    });
    var pose = { plat: "ligt plat, poten ingetrokken", scheef: "ligt scheef, de poten steken uit", staat: "staat recht", loopt: "loopt" }[w.pose];
    var t = "In de hal: de Go2 " + pose + (w.gedempt ? ", motoren slap" : "") + ". De rode zone is 2 m rond de Go2.";
    if (w.tas) t += " Er ligt een tas in de rode zone.";
    if (w.persoon) t += " Er staat iemand in de rode zone.";
    if (w.helper) t += " Een medestudent staat bij de zone en vraagt: zal ik hem optillen?";
    t += " De begeleider staat naast je. Op tafel liggen de afstandsbediening en een telefoon met de Go App.";
    document.getElementById("scenetekst").textContent = t;
  }

  function bubbel(tekst, duur) { HAL.bubbel(tekst, duur); }
  function handOmhoog(aan) { if (aan) HAL.handOp(); }
  function wiebel() { HAL.wiebel(); }

  /* Kleine viering bij een badge (alleen als beweging mag). */
  function feest() {
    if (reduced || SNEL) return;
    var laag = el("div", "feest"); laag.setAttribute("aria-hidden", "true");
    var kleuren = ["#E4002B", "#1F2A3A", "#8C96A3", "#F2B705", "#1A9C3E"];
    for (var i = 0; i < 28; i++) {
      var c = el("i");
      c.style.left = (4 + Math.random() * 92) + "%";
      c.style.background = kleuren[i % kleuren.length];
      c.style.animationDelay = (Math.random() * 0.35).toFixed(2) + "s";
      c.style.animationDuration = (1.1 + Math.random() * 0.8).toFixed(2) + "s";
      c.style.transform = "rotate(" + Math.round(Math.random() * 180) + "deg)";
      laag.appendChild(c);
    }
    app.appendChild(laag);
    setTimeout(function () { if (laag.parentNode) laag.parentNode.removeChild(laag); }, 2400);
  }

  /* ---------- coaching ---------- */
  function ladderRegel(key, level) {
    var l = LADDER[key];
    if (level <= 0) return { label: "Vraag", tekst: l[0] };
    var lv = Math.min(level, 3);
    return { label: "Hint " + lv + " van 3", tekst: l[lv] + (lv === 3 ? " Probeer het nu zelf." : "") };
  }
  function stapHoger(key) {
    var L = S.R.ladder;
    if (L.key === key) L.level = Math.min(L.level + 1, 3);
    else { L.key = key; L.level = 0; }
    return ladderRegel(L.key, L.level);
  }
  function huidigeGroep() { var s = S.R.stappen[S.R.i]; return s ? GROEP[s] : null; }
  function geefTip() {
    var R = S.R; if (!R || R.klaar) return;
    var key = R.ladder.key || actiefProbleem() || huidigeGroep();
    if (!key) return;
    var regel;
    if (R.ladder.key !== key) { R.ladder.key = key; R.ladder.level = 0; regel = ladderRegel(key, 0); }
    else regel = stapHoger(key);
    zegt("vraag", [regel]);
  }
  function gevolg(tekst, key, opts) {
    opts = opts || {};
    speel("fout");
    handOmhoog(true);
    bubbel(opts.bubbel || "Wacht!", 1800);
    if (opts.wiebel) wiebel();
    zegt("fout", [{ label: "Wat gebeurt er", tekst: tekst }, stapHoger(key)]);
  }

  /* Is er een probleem dat de student nu kan zien en waarbij doorgaan onveilig is? */
  function actiefProbleem() {
    var R = S.R, p = S.ronde.probleem, w = R.w;
    if (p === "tas" && R.gedaan.zone) return "tas";
    if (p === "accu" && w.accuGezien) return "accu";
    if (p === "rood" && w.led === "rood") return "rood";
    if (p === "persoon" && w.persoon) return "persoon";
    if (p === "tillen" && R.tilVraag && !R.tilBeantwoord) return "tillen";
    return null;
  }

  /* ---------- acties ---------- */
  function doeActie(id) {
    var R = S.R; if (!R || R.klaar || R.bezig) return;
    var w = R.w, verwacht = R.stappen[R.i];
    var obj = S.gekozenObj;
    // afleiders
    if (id === "optillen") {
      if (w.led === "blauw") return gevolg("Blauw knipperen: de Go2 stelt zich af. Niet aanraken en niet verplaatsen.", huidigeGroep() || "aanzetten");
      if (w.accuAan) return gevolg("Nooit optillen als hij aan staat. Eerst afsluiten.", actiefProbleem() || huidigeGroep() || "overdragen");
      if (S.ronde.fase === "B") return zegt("vraag", [{ label: "Info", tekst: "Dat hoeft nu niet. Maak eerst de afsluiting af." }]);
      return gevolg("De Go2 start je altijd op de vloer. Nooit hangend of opgetild.", actiefProbleem() || huidigeGroep());
    }
    if (id === "rennen") return gevolg("Alleen gewoon lopen. Geen rennen en geen trucs. Dat staat op de robotkaart.", actiefProbleem() || huidigeGroep() || "overdragen");
    if (id === "app") return gevolg("Gebruik één bediening tegelijk. In deze les is dat de afstandsbediening.", actiefProbleem() || huidigeGroep() || "overdragen");
    // medestudent wil optillen
    if (id === "tilJa") return gevolg("Nooit optillen als hij aan staat. Eerst afsluiten.", "tillen", { bubbel: "Nee, wacht!" });
    if (id === "tilNee") {
      R.tilBeantwoord = true; w.helper = false; HAL.helper(false);
      var h = null;
      S.gekozenObj = null; tekenWereld(); tekenPaneel("obj-remote");
      if (R.ladder.key === "tillen") R.ladder = { key: null, level: -1 };
      if (h) { /* loopt weg: verborgen via tekenWereld */ }
      speel("goed");
      return zegt("ok", [{ label: "Goed", tekst: "Nooit optillen als hij aan staat. Eerst afsluiten. Je medestudent wacht." }]);
    }
    // blauw knipperen: Go2 niet aanraken
    if (w.led === "blauw" && obj === "go2" && id !== "wacht") {
      return gevolg("Blauw knipperen: de Go2 stelt zich af. Niet aanraken en niet verplaatsen.", huidigeGroep());
    }
    // plat leggen als dat geen stap (meer) is
    if (id === "plat" && R.stappen.indexOf("plat") < 0) {
      if (w.accuAan) return gevolg("Raak de Go2 niet aan als hij aan staat.", huidigeGroep() || "vrijgeven");
      return zegt("vraag", [{ label: "Wat zie je", tekst: "De Go2 ligt al plat: buik plat, poten ingetrokken." }]);
    }
    var idx = R.stappen.indexOf(id);
    if (idx < 0) return;
    if (R.gedaan[id]) return zegt("vraag", [{ label: "Info", tekst: "Dat heb je al gedaan." }]);
    // rood knipperen: wachten helpt niet
    if (id === "wacht" && w.led === "rood") {
      return zegt("vraag", [{ label: "Wat gebeurt er", tekst: "Je wacht. De kop blijft rood knipperen." }, stapHoger("rood")]);
    }
    // onveilig probleem zichtbaar: niet doorgaan
    var p = actiefProbleem();
    if (p && p !== "tillen") {
      return gevolg(id === "vrij" ? "De begeleider zegt: «Nog niet.»" : "De begeleider steekt een hand op. Hier klopt iets niet.", p, { bubbel: id === "vrij" ? "Nog niet!" : "Wacht!" });
    }
    if (p === "tillen") {
      return gevolg("Je medestudent wacht nog op antwoord.", "tillen");
    }
    if (id !== verwacht) return teVroeg(id, verwacht);
    // juiste stap
    R.gedaan[id] = true; R.i++;
    if (R.ladder.key === GROEP[id] && GROEP[R.stappen[R.i]] !== GROEP[id]) R.ladder = { key: null, level: -1 };
    if (R.ladder.key === "plat" && id === "plat") R.ladder = { key: null, level: -1 };
    voerUit(id);
  }

  function teVroeg(id, verwacht) {
    var R = S.R, w = R.w, groep = GROEP[verwacht];
    var t = "De begeleider steekt een hand op: dit is nog te vroeg.", wieb = false;
    if (id === "accuAan" && R.i <= R.stappen.indexOf("accuCheck")) t = "Eerst kijken, dan starten. Check eerst de zone, de rollen en de accu.";
    else if (id === "accuAan" && !w.accuIn) t = "De accu zit nog niet in de Go2.";
    else if (id === "accuErin" && w.pose === "scheef") { t = "De Go2 wiebelt. Eerst liggen, dan accu."; wieb = true; groep = "plat"; }
    else if (id === "ontgrendel" && w.led !== "groen") { t = "Wacht tot de kop continu groen is. Dat duurt ongeveer 2 minuten."; wieb = true; }
    else if (id === "ontgrendel" && !w.vrij) t = "Je wacht altijd op «Vrij» van de begeleider.";
    else if (id === "remoteAan" && !w.accuAan) t = "Eerst de Go2 aan, dan de afstandsbediening.";
    else if (id === "accuUit" && !w.gedempt) { t = "De Go2 wiebelt. Zet de Go2 alleen uit als hij gedempt is. Anders valt hij hard."; wieb = true; }
    else if (id === "dempen" && w.pose !== "plat") { t = "De Go2 wiebelt. Laat de Go2 eerst liggen. Dan pas dempen."; wieb = true; }
    else if (id === "liggen" && w.pose === "loopt") { t = "De Go2 loopt nog. Eerst stilzetten."; wieb = true; }
    else if ((id === "beginhouding" || id === "overdragen") && w.accuAan) t = "De Go2 staat nog aan. Dit is nog te vroeg.";
    gevolg(t, groep, { wiebel: wieb });
  }

  function klaarMet(uitkomst) {
    var R = S.R;
    R.klaar = true; R.uitkomst = uitkomst;
    var voorN2 = niveauOpen(2), voorN3 = niveauOpen(3);
    S.gehaald[S.ronde.id] = uitkomst;
    schrijfOpslag();
    if (!voorN2 && niveauOpen(2)) S.nieuwNiveau = 2;
    else if (!voorN3 && niveauOpen(3)) S.nieuwNiveau = 3;
    S.gekozenObj = null;
    updateTeller(); tekenWereld(); tekenPaneel();
    ["btn-tip", "btn-stop"].forEach(function (id) { var b = document.getElementById(id); if (b) b.disabled = true; });
  }

  function stopBesluit() {
    var R = S.R; if (!R || R.klaar || R.bezig) return;
    var p = actiefProbleem() || (S.ronde.probleem === "tas" ? "tas" : null);
    if (p && STOP_GOED[p]) {
      handOmhoog(false); bubbel("Goed gezien!", 0);
      speel("klaar");
      zegt("ok", [{ label: "Goed gezien", tekst: STOP_GOED[p] }, { label: "Begeleider", tekst: "Ik haal de docent." }]);
      return klaarMet(BADGE.stop);
    }
    if (STOP_GOED[S.ronde.probleem]) {
      return zegt("vraag", [{ label: "Vraag", tekst: "Wat heb je gezien dat niet klopt? Kijk eerst goed rond." }]);
    }
    zegt("vraag", [{ label: "Vraag", tekst: "Is er iets mis? Kijk nog eens goed rond. Klopt alles? Dan ga je verder." }]);
  }

  function bezig(aan) { S.R.bezig = aan; tekenPaneel(); }

  function voerUit(id) {
    var R = S.R, w = R.w, r = S.ronde;
    var ok = function (t) { zegt("ok", [{ label: "Gedaan", tekst: t }]); if (id !== "accuErin" && id !== "remoteAan") speel("goed"); };
    switch (id) {
      case "zone": HAL.puls();
        ok("Je kijkt naar de rode zone (2 m) en de vloer."); break;
      case "rollen": bubbel("Ik sta naast je.", 1800); HAL.zwaai(); ok("De begeleider staat naast je met de Unitree-afstandsbediening. De STOP-afspraak is duidelijk."); break;
      case "accuCheck": w.accuGezien = true; ok("Je bekijkt de robot en de accu. Kijk ook naar het getal bij de accu."); break;
      case "plat": w.pose = "plat"; HAL.pose("plat", true); ok("De Go2 ligt nu plat: buik plat, poten ingetrokken."); break;
      case "accuErin": w.accuIn = true; HAL.accu(w, true); ok("Je schuift de accu links in de romp. De knop zit boven. Klik! De gesp zit dicht."); speel("accu"); break;
      case "accuAan": w.accuAan = true; w.led = r.probleem === "rood" ? "rood" : "blauw"; ok("De accu staat aan. Kijk naar de kop van de Go2."); break;
      case "wacht":
        zegt("", [{ label: "Even wachten", tekst: "Ongeveer 2 minuten. Je raakt de Go2 niet aan." }]);
        bezig(true);
        later(function () {
          w.led = "groen"; w.pose = "staat"; tekenWereld();
          HAL.pose("staat", true);
          ok("De kop is continu groen. De romp staat recht.");
          later(function () {
            if (r.probleem === "persoon") {
              w.persoon = true; HAL.persoon(true, true); tekenWereld();
              later(function () { bezig(false); }, 1300);
            } else bezig(false);
          }, 1500);
        }, 2400);
        break;
      case "remoteAan": w.remote = "aan"; HAL.remote(true); ok("De afstandsbediening is aan. De lampjes laten zien: verbonden."); speel("piep"); break;
      case "vrij": w.vrij = true; bubbel("Vrij!", 2000); HAL.duim(); ok("De begeleider zegt: «Vrij»."); break;
      case "ontgrendel":
        zegt("ok", [{ label: "Gelukt", tekst: "De Go2 is ontgrendeld en klaar. Je hebt alles zelf in de goede volgorde gedaan." }]);
        speel("klaar");
        bubbel("Goed gedaan!", 0); HAL.duim();
        tekenWereld(); return klaarMet(BADGE.A);
      case "sticks": w.pose = "staat"; HAL.pose("staat", false); ok("Je laat de sticks los. De Go2 staat stil.");
        if (r.probleem === "tillen") {
          R.tilVraag = true; bezig(true);
          later(function () {
            w.helper = true; HAL.helper(true, true); tekenWereld();
            zegt("vraag", [{ label: "Wat gebeurt er", tekst: "Er komt een medestudent bij de zone. Hij vraagt iets." }]);
            bezig(false);
          }, 700);
        }
        break;
      case "houding": w.houding = true; ok("De houding staat vast."); break;
      case "liggen": w.pose = "plat"; HAL.pose("plat", true); ok("De Go2 gaat liggen."); break;
      case "dempen": w.gedempt = true; HAL.pose("gedempt", true); ok("Gedempt: de motoren zijn slap."); break;
      case "accuUit": w.accuAan = false; w.led = "uit"; ok("De accu is uit. De kop is uit."); break;
      case "remoteUit": w.remote = "uit";
        HAL.remote(false); HAL.piep();
        ok("Je hoort 3 piepen. De afstandsbediening is uit."); break;
      case "beginhouding": HAL.pose("plat", true); ok("De poten staan in de beginhouding."); break;
      case "overdragen":
        bubbel("Dank je!", 0); HAL.duim();
        zegt("ok", [{ label: "Overdragen", tekst: "In 4 zinnen: robot en taak, resultaat, afwijking, status nu." }]);
        speel("klaar");
        tekenWereld(); return klaarMet(BADGE.B);
    }
    tekenWereld();
    if (!R.bezig) tekenPaneel("act-" + id);
  }

  function focusEerste() {
    var f = document.querySelector("#app button:not([disabled]):not([aria-disabled='true']):not(#btn-geluid)");
    if (f) f.focus();
  }

  /* ---------- test-API (geen netwerk; voortgang via de gewone opslagfuncties) ---------- */
  window.__OEFENGAME__ = {
    snel: function (b) { SNEL = !!b; HAL.snel = !!b; },
    start: function (id) { startRonde(id); },
    naarRondes: function () { S.scherm = "rondes"; render(); },
    kies: function (o) { kiesObject(o, true); },
    doe: function (id) {
      for (var k in OBJECTEN) if (OBJECTEN[k].acties.some(function (a) { return a.id === id; })) { S.gekozenObj = k; break; }
      doeActie(id);
    },
    stop: function () { stopBesluit(); },
    tip: function () { geefTip(); },
    state: function () {
      var R = S.R;
      return { scherm: S.scherm, ronde: S.ronde && S.ronde.id, verwacht: R ? R.stappen[R.i] : null, stappen: R ? R.stappen.slice() : [],
        klaar: R ? R.klaar : false, uitkomst: R ? R.uitkomst : null, bezig: R ? R.bezig : false, ladder: R ? R.ladder : null,
        wereld: R ? JSON.parse(JSON.stringify(R.w)) : null, gehaald: JSON.parse(JSON.stringify(S.gehaald)),
        coach: (document.getElementById("coach") || {}).innerText || "", probleem: S.ronde && S.ronde.probleem || null,
        open2: niveauOpen(2), open3: niveauOpen(3),
        geluid: { aan: GL.aan, gebruiker: GL.gebruiker, kapot: GL.kapot, gespeeld: GL.gespeeld.slice(), pogingen: GL.pogingen } };
    }
  };

  render();
})();
