/* OG-01 v0.2 · HAL-GAME · Go2 veilig opstarten en afsluiten (concept/prototype voor review Erik)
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
   Privacy: niets opgeslagen (badges alleen in het geheugen), geen cookies, geen netwerk (CSP connect-src 'none').
*/
(function () {
  "use strict";

  var VERSIE = "v0.2";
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
      "De accu gaat van opzij erin tot de klik. Pas daarna zet je hem aan.",
      "Na aanzetten wacht je tot de kop continu groen is (ongeveer 2 minuten). Blauw knipperen: niet aanraken."],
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
  var S = { scherm: "intro", gehaald: {}, ronde: null, R: null, gekozenObj: null, coach: null, nieuwNiveau: 0 };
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
    s.innerHTML = '<circle cx="20" cy="17" r="13" fill="#E4002B"/><path d="M12 28l-4 10 7-3 3 5 2-9z M28 28l4 10-7-3-3 5-2-9z" fill="#B00021"/><path d="M14 17l4 4 8-8" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    return s;
  }

  /* ---------- schermopbouw ---------- */
  function render() {
    stopTimers();
    app.innerHTML = "";
    var header = el("header");
    header.appendChild(logoSvg());
    var merk = el("div", "merk");
    merk.appendChild(el("strong", "", "Robotica Westpoort"));
    merk.appendChild(el("span", "", "Begrijpen. Bedienen. Verbeteren."));
    header.appendChild(merk);
    var bt = el("div", "badgeteller");
    bt.id = "badgeteller";
    bt.appendChild(badgeSvg());
    bt.appendChild(el("span", "", "Badges: " + badgeAantal()));
    header.appendChild(bt);
    header.appendChild(el("div", "versie", VERSIE));
    app.appendChild(header);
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

  function renderIntro(hoofd) {
    hoofd.appendChild(el("h1", "", "Go2 veilig opstarten en afsluiten"));
    hoofd.appendChild(el("p", "lead", "Je staat in de hal met de Go2. Tik op de dingen in de hal en doe het zelf: voorbereiden, opstarten en afsluiten."));
    hoofd.appendChild(el("p", "lead", "Elke ronde is anders. Kijk goed rond. Soms is niet starten de veilige keuze."));
    hoofd.appendChild(el("div", "box", "Gaat er iets te vroeg? Dan zie je wat er gebeurt. Je krijgt eerst een vraag. Wil je meer hulp? Kies «Tip»."));
    hoofd.appendChild(el("p", "meta", "Je oefent zelf, zonder AI. Je krijgt geen cijfer. Je mag fouten maken."));
    hoofd.appendChild(el("p", "meta", "Je badges blijven alleen zolang deze pagina open is."));
    var balk = el("div", "balk");
    var b = knop("actie", "btn-start", "Naar de hal");
    b.addEventListener("click", function () { S.scherm = "rondes"; render(); focusEerste(); });
    balk.appendChild(b);
    app.appendChild(balk);
  }

  function renderRondes(hoofd) {
    hoofd.appendChild(el("h1", "", "Kies een ronde"));
    var alles = RONDES.every(function (r) { return S.gehaald[r.id]; });
    var uitleg = alles ? SLAAGTEKST : "Haal badges. Dan gaan nieuwe rondes open.";
    if (S.nieuwNiveau && !alles) uitleg = "Nieuw: niveau " + S.nieuwNiveau + " is open. " + uitleg;
    hoofd.appendChild(el("p", "lead", uitleg));
    var grid = el("div", "rondes");
    RONDES.forEach(function (r) {
      var open = niveauOpen(r.niveau);
      var k = knop("kaart", "ronde-" + r.id);
      if (S.gehaald[r.id]) k.className += " gehaald";
      k.appendChild(el("strong", "", "Niveau " + r.niveau + " · " + r.naam));
      var sub;
      if (!open) sub = r.niveau === 2 ? "Op slot: haal eerst de 2 rondes van niveau 1" : "Op slot: haal eerst 2 rondes van niveau 2";
      else if (S.gehaald[r.id]) sub = "Badge: " + S.gehaald[r.id] + " (nog eens spelen)";
      else sub = r.fase === "A" ? "Doel: de Go2 starten" : "Doel: de Go2 afsluiten";
      k.appendChild(el("span", "", sub));
      if (!open) { k.setAttribute("aria-disabled", "true"); }
      k.addEventListener("click", function () { if (open) startRonde(r.id); });
      grid.appendChild(k);
    });
    hoofd.appendChild(grid);
    var balk = el("div", "balk");
    var t = knop("sec", "btn-uitleg", "Uitleg");
    t.addEventListener("click", function () { S.scherm = "intro"; render(); focusEerste(); });
    balk.appendChild(t);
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
  var SCENE =
    '<svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' +
    '<rect x="0" y="0" width="400" height="96" fill="#E6EAEF"/><rect x="0" y="96" width="400" height="114" fill="#D3D9E0"/>' +
    '<rect x="0" y="90" width="400" height="6" fill="#E4002B"/>' +
    '<g fill="#C9D3DE"><rect x="150" y="14" width="56" height="38" rx="2"/><rect x="214" y="14" width="56" height="38" rx="2"/></g>' +
    '<g transform="translate(12 12) scale(.11)" fill="#E4002B"><path d="M0 0H149L202 53V102L133 140V54H0Z"/><path d="M0 78H60V220H0Z"/><path d="M70 80L212 220H128L70 162Z"/></g>' +
    /* zone */
    '<g class="obj" data-obj="zone"><ellipse class="ring" cx="172" cy="166" rx="128" ry="41"/>' +
    '<ellipse id="zonevlak" cx="172" cy="166" rx="122" ry="36" fill="rgba(228,0,43,.08)" stroke="#E4002B" stroke-width="2" stroke-dasharray="6 4"/>' +
    '<text class="klein" x="58" y="203">rood: 2 m vrij</text></g>' +
    /* tas */
    '<g id="tas" display="none"><rect id="tasvorm" x="86" y="170" width="22" height="16" rx="3" fill="#7A5230"/><path d="M91 170 q6 -9 12 0" stroke="#7A5230" fill="none" stroke-width="2.5"/></g>' +
    /* go2 */
    '<g class="obj" data-obj="go2" id="go2"><rect class="ring" x="116" y="118" width="124" height="58" rx="8"/><g class="romp">' +
    '<g class="poten-plat" stroke="#202833" stroke-width="4" stroke-linecap="round"><path d="M142 168h-12M154 168h-12M196 168h12M208 168h12"/></g>' +
    '<g class="poten-staat" stroke="#202833" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M144 146l-6 11 7 11M156 146l-4 11 5 11M196 146l4 11-5 11M208 146l6 11-7 11"/></g>' +
    '<g class="poten-scheef" stroke="#202833" stroke-width="4" stroke-linecap="round" fill="none"><path d="M140 160l-16 8M150 162l-12 9M200 152l16-6M210 148l18 0"/></g>' +
    '<g class="lijf"><rect x="132" y="146" width="84" height="20" rx="8" fill="#36404D"/>' +
    '<rect x="158" y="152" width="30" height="8" rx="2" fill="#202833"/><rect id="accuinslot" x="158" y="152" width="30" height="8" rx="2" fill="#E4002B" opacity="0"/>' +
    '<rect x="212" y="141" width="21" height="17" rx="5" fill="#202833"/><circle id="led" class="uit" cx="227" cy="148" r="3.6"/></g>' +
    '</g><text class="objlabel" x="174" y="190" text-anchor="middle">Go2</text></g>' +
    /* accu */
    '<g class="obj" data-obj="accu"><rect class="ring" x="244" y="156" width="48" height="44" rx="6"/>' +
    '<g id="accu"><rect x="250" y="172" width="34" height="14" rx="3" fill="#202833"/><rect x="284" y="176" width="3" height="6" fill="#202833"/>' +
    '<rect id="accuniveau" x="253" y="175" width="0" height="8" fill="#8A96A3"/></g>' +
    '<text id="accutekst" class="klein" x="268" y="167" text-anchor="middle"></text>' +
    '<text id="accunaam" class="objlabel" x="268" y="198" text-anchor="middle">Accu</text></g>' +
    /* persoon + helper */
    '<g id="persoon" display="none"><circle cx="20" cy="128" r="7" fill="#9C6B43"/><rect x="12" y="136" width="16" height="28" rx="5" fill="#5B6C7D"/><rect x="13" y="163" width="6" height="22" fill="#202833"/><rect x="21" y="163" width="6" height="22" fill="#202833"/></g>' +
    '<g class="obj" data-obj="helper" id="helper" display="none"><rect class="ring" x="4" y="100" width="34" height="96" rx="6"/>' +
    '<circle cx="20" cy="124" r="7" fill="#D7A27A"/><rect x="12" y="132" width="16" height="28" rx="5" fill="#2F6F8F"/><rect x="13" y="159" width="6" height="24" fill="#202833"/><rect x="21" y="159" width="6" height="24" fill="#202833"/>' +
    '<g id="helperbubbel"><rect x="2" y="96" width="124" height="18" rx="5" fill="#fff" stroke="#36404D"/><text class="bubbeltekst" x="64" y="109" text-anchor="middle">Zal ik hem optillen?</text></g>' +
    '<text class="objlabel" x="2" y="196">Medestudent</text></g>' +
    /* begeleider */
    '<g class="obj" data-obj="begeleider" id="beg"><rect class="ring" x="296" y="102" width="44" height="96" rx="6"/>' +
    '<circle cx="318" cy="116" r="8" fill="#B9825A"/><rect x="308" y="125" width="20" height="34" rx="5" fill="#F2B705"/><rect x="308" y="140" width="20" height="4" fill="#fff"/>' +
    '<rect x="310" y="158" width="7" height="24" fill="#202833"/><rect x="319" y="158" width="7" height="24" fill="#202833"/>' +
    '<line x1="309" y1="129" x2="302" y2="150" stroke="#F2B705" stroke-width="5" stroke-linecap="round"/><rect x="296" y="148" width="10" height="7" rx="2" fill="#36404D"/>' +
    '<line id="arm" x1="327" y1="129" x2="334" y2="152" stroke="#F2B705" stroke-width="5" stroke-linecap="round"/>' +
    '<text class="objlabel" x="318" y="104" text-anchor="middle">Begeleider</text></g>' +
    '<g id="bubbel" display="none"><rect x="252" y="74" width="104" height="18" rx="6" fill="#fff" stroke="#36404D" stroke-width="1.5"/><text id="bubbeltekst" class="bubbeltekst" x="304" y="87" text-anchor="middle"></text></g>' +
    /* tafel met afstandsbediening en Go App */
    '<rect x="342" y="158" width="56" height="4" fill="#8A96A3"/><rect x="346" y="162" width="3" height="22" fill="#8A96A3"/><rect x="391" y="162" width="3" height="22" fill="#8A96A3"/>' +
    '<g class="obj" data-obj="remote"><rect class="ring" x="341" y="136" width="36" height="58" rx="5"/><rect x="345" y="145" width="28" height="13" rx="4" fill="#202833"/>' +
    '<circle cx="351" cy="151" r="2.6" fill="#536575"/><circle cx="367" cy="151" r="2.6" fill="#536575"/><circle id="rled" cx="359" cy="148" r="1.8" fill="#8A96A3"/>' +
    '<text class="objlabel" x="358" y="181" text-anchor="middle" font-size="8">Afstands-</text><text class="objlabel" x="358" y="190" text-anchor="middle">bediening</text>' +
    '<text id="piep" class="klein" x="359" y="140" text-anchor="middle" display="none">piep piep piep</text></g>' +
    '<g class="obj" data-obj="app"><rect class="ring" x="377" y="128" width="22" height="34" rx="4"/><rect x="381" y="141" width="12" height="17" rx="2" fill="#536575"/><rect x="383" y="144" width="8" height="10" fill="#C9D3DE"/>' +
    '<text class="objlabel" x="398" y="136" text-anchor="end">Go App</text></g>' +
    '</svg>';

  function renderSpel(hoofd) {
    var r = S.ronde;
    var doel = el("p", "doel", "Ronde: " + r.naam + " · " + (r.fase === "A" ? "Start de Go2 veilig." : "Sluit de Go2 veilig af."));
    hoofd.appendChild(doel);
    var st = el("p", "status"); st.id = "status"; hoofd.appendChild(st);
    var sc = el("div", "scene"); sc.id = "scene";
    sc.innerHTML = SCENE;
    hoofd.appendChild(sc);
    var sr = el("p", "sr"); sr.id = "scenetekst"; hoofd.appendChild(sr);
    sc.addEventListener("click", function (e) {
      var g = e.target.closest ? e.target.closest(".obj") : null;
      if (g) kiesObject(g.getAttribute("data-obj"), false);
    });
    var coach = el("div"); coach.id = "coach"; coach.setAttribute("role", "status"); coach.setAttribute("aria-live", "polite");
    app.appendChild(coach);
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
    tekenWereld(); tekenCoach(); tekenPaneel();
  }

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
      var bb = el("div", "badgebox");
      bb.appendChild(badgeSvg());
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
      p.appendChild(el("p", "kop", "Waar kijk je naar?"));
      OBJ_VOLGORDE.forEach(function (id) {
        if (!zichtbaarObj(id)) return;
        var c = knop("chip", "obj-" + id, OBJECTEN[id].naam);
        c.addEventListener("click", function () { kiesObject(id, true); });
        if (R.bezig) c.disabled = true;
        grid.appendChild(c);
      });
    } else {
      p.appendChild(el("p", "kop", "Wat doe je? " + OBJECTEN[S.gekozenObj].naam));
      actiesVan(S.gekozenObj).forEach(function (a) {
        var b = knop("", "act-" + a.id, a.label);
        b.addEventListener("click", function () { doeActie(a.id); });
        if (R.bezig) b.disabled = true;
        grid.appendChild(b);
      });
      var t = knop("terug", "btn-hal", "Terug naar de hal");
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
  }
  function zegt(soort, regels) { S.coach = { soort: soort, regels: regels }; tekenCoach(); }

  function ledTekst(led) {
    return { uit: "uit", blauw: "knippert blauw", groen: "continu groen", rood: "knippert rood" }[led];
  }
  function tekenWereld() {
    var R = S.R; if (!R) return; var w = R.w;
    var q = function (id) { return document.getElementById(id); };
    var go2 = q("go2"); if (!go2) return;
    go2.setAttribute("class", "obj " + w.pose + (S.gekozenObj === "go2" ? " gekozen" : ""));
    var objs = document.querySelectorAll("#scene .obj");
    for (var i = 0; i < objs.length; i++) {
      var o = objs[i].getAttribute("data-obj");
      var base = "obj" + (o === "go2" ? " " + w.pose : "");
      objs[i].setAttribute("class", base + (S.gekozenObj === o ? " gekozen" : ""));
    }
    q("led").setAttribute("class", w.led);
    q("tas").setAttribute("display", w.tas ? "inline" : "none");
    q("persoon").setAttribute("display", w.persoon ? "inline" : "none");
    q("helper").setAttribute("display", w.helper ? "inline" : "none");
    q("rled").setAttribute("fill", w.remote === "aan" ? "#1A9C3E" : "#8A96A3");
    var accu = q("accu");
    if (w.accuIn) { accu.style.transform = "translate(-92px,-20px)"; accu.style.opacity = "0"; q("accuinslot").setAttribute("opacity", "1"); q("accunaam").textContent = "Accu: erin"; }
    else { accu.style.transform = ""; accu.style.opacity = "1"; q("accuinslot").setAttribute("opacity", "0"); q("accunaam").textContent = "Accu"; }
    q("accuniveau").setAttribute("width", w.accuGezien && !w.accuIn ? String(Math.round(28 * w.accuNiveau / 100)) : "0");
    q("accuniveau").setAttribute("fill", w.accuNiveau < 20 ? "#E4002B" : "#1A9C3E");
    q("accutekst").textContent = w.accuGezien && !w.accuIn ? w.accuNiveau + " %" : "";
    // statusregel: kleur nooit het enige signaal
    var st = q("status");
    st.textContent = "";
    var delen = [["Kop", ledTekst(w.led)], ["Accu", w.accuGezien ? w.accuNiveau + " %" + (w.accuAan ? ", aan" : (w.accuIn ? ", erin" : "")) : "nog niet bekeken"],
      ["Afstandsbediening", w.remote === "aan" ? "aan, verbonden" : "uit"]];
    delen.forEach(function (d, i) {
      if (i) st.appendChild(document.createTextNode(" · "));
      st.appendChild(el("b", "", d[0] + ": ")); st.appendChild(document.createTextNode(d[1]));
    });
    var pose = { plat: "ligt plat, poten ingetrokken", scheef: "ligt scheef, de poten steken uit", staat: "staat recht", loopt: "loopt" }[w.pose];
    var t = "In de hal: de Go2 " + pose + (w.gedempt ? ", motoren slap" : "") + ". De rode zone is 2 m rond de Go2.";
    if (w.tas) t += " Er ligt een tas in de rode zone.";
    if (w.persoon) t += " Er staat iemand in de rode zone.";
    if (w.helper) t += " Een medestudent staat bij de zone en vraagt: zal ik hem optillen?";
    t += " De begeleider staat naast je. Op tafel liggen de afstandsbediening en een telefoon met de Go App.";
    q("scenetekst").textContent = t;
  }

  function bubbel(tekst, duur) {
    var b = document.getElementById("bubbel"), t = document.getElementById("bubbeltekst");
    if (!b) return;
    if (!tekst) { b.setAttribute("display", "none"); return; }
    t.textContent = tekst; b.setAttribute("display", "inline");
    if (duur) later(function () { b.setAttribute("display", "none"); }, duur);
  }
  function handOmhoog(aan) {
    var a = document.getElementById("arm");
    if (!a) return;
    if (aan) { a.setAttribute("x2", "338"); a.setAttribute("y2", "104"); later(function () { handOmhoog(false); }, 1800); }
    else { a.setAttribute("x2", "334"); a.setAttribute("y2", "152"); }
  }
  function wiebel() {
    var g = document.getElementById("go2"); if (!g) return;
    g.classList.remove("wiebel"); void g.getBoundingClientRect(); g.classList.add("wiebel");
    later(function () { g.classList.remove("wiebel"); }, 1100);
  }
  function puls(id) {
    var z = document.getElementById(id); if (!z) return;
    z.classList.remove("puls"); void z.getBoundingClientRect(); z.classList.add("puls");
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
      R.tilBeantwoord = true; w.helper = false;
      var h = document.getElementById("helper");
      S.gekozenObj = null; tekenWereld(); tekenPaneel("obj-remote");
      if (R.ladder.key === "tillen") R.ladder = { key: null, level: -1 };
      if (h) { /* loopt weg: verborgen via tekenWereld */ }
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
    var ok = function (t) { zegt("ok", [{ label: "Gedaan", tekst: t }]); };
    switch (id) {
      case "zone": puls("zonevlak");
        if (w.tas) document.getElementById("tasvorm").setAttribute("class", "opgemerkt");
        ok("Je kijkt naar de rode zone (2 m) en de vloer."); break;
      case "rollen": bubbel("Ik sta naast je.", 1800); ok("De begeleider staat naast je met de Unitree-afstandsbediening. De STOP-afspraak is duidelijk."); break;
      case "accuCheck": w.accuGezien = true; ok("Je bekijkt de robot en de accu. Kijk ook naar het getal bij de accu."); break;
      case "plat": w.pose = "plat"; ok("De Go2 ligt nu plat: buik plat, poten ingetrokken."); break;
      case "accuErin": w.accuIn = true; ok("Klik! De accu zit erin."); break;
      case "accuAan": w.accuAan = true; w.led = r.probleem === "rood" ? "rood" : "blauw"; ok("De accu staat aan. Kijk naar de kop van de Go2."); break;
      case "wacht":
        zegt("", [{ label: "Even wachten", tekst: "Ongeveer 2 minuten. Je raakt de Go2 niet aan." }]);
        bezig(true);
        later(function () {
          w.led = "groen"; w.pose = "staat"; tekenWereld();
          ok("De kop is continu groen. De romp staat recht.");
          if (r.probleem === "persoon") {
            later(function () {
              w.persoon = true; tekenWereld();
              var ps = document.getElementById("persoon");
              if (ps) { ps.style.transform = "translate(-40px,0)"; void ps.getBoundingClientRect(); ps.style.transform = "translate(72px,0)"; }
              bezig(false);
            }, 900);
          } else bezig(false);
        }, 2400);
        break;
      case "remoteAan": w.remote = "aan"; ok("De afstandsbediening is aan. De lampjes laten zien: verbonden."); break;
      case "vrij": w.vrij = true; bubbel("Vrij!", 2000); ok("De begeleider zegt: «Vrij»."); break;
      case "ontgrendel":
        zegt("ok", [{ label: "Gelukt", tekst: "De Go2 is ontgrendeld en klaar. Je hebt alles zelf in de goede volgorde gedaan." }]);
        tekenWereld(); return klaarMet(BADGE.A);
      case "sticks": w.pose = "staat"; ok("Je laat de sticks los. De Go2 staat stil.");
        if (r.probleem === "tillen") {
          R.tilVraag = true; bezig(true);
          later(function () {
            w.helper = true; tekenWereld();
            var h = document.getElementById("helper");
            if (h) { h.style.transform = "translate(-40px,0)"; void h.getBoundingClientRect(); h.style.transform = "translate(0,0)"; }
            zegt("vraag", [{ label: "Wat gebeurt er", tekst: "Er komt een medestudent bij de zone. Hij vraagt iets." }]);
            bezig(false);
          }, 700);
        }
        break;
      case "houding": w.houding = true; ok("De houding staat vast."); break;
      case "liggen": w.pose = "plat"; ok("De Go2 gaat liggen."); break;
      case "dempen": w.gedempt = true; ok("Gedempt: de motoren zijn slap."); break;
      case "accuUit": w.accuAan = false; w.led = "uit"; ok("De accu is uit. De kop is uit."); break;
      case "remoteUit": w.remote = "uit";
        var pp = document.getElementById("piep"); if (pp) { pp.setAttribute("display", "inline"); later(function () { pp.setAttribute("display", "none"); }, 1800); }
        ok("Je hoort 3 piepen. De afstandsbediening is uit."); break;
      case "beginhouding": ok("De poten staan in de beginhouding."); break;
      case "overdragen":
        bubbel("Dank je!", 0);
        zegt("ok", [{ label: "Overdragen", tekst: "In 4 zinnen: robot en taak, resultaat, afwijking, status nu." }]);
        tekenWereld(); return klaarMet(BADGE.B);
    }
    tekenWereld();
    if (!R.bezig) tekenPaneel("act-" + id);
  }

  function focusEerste() {
    var f = document.querySelector("#app button:not([disabled]):not([aria-disabled='true'])");
    if (f) f.focus();
  }

  /* ---------- test-API (geen opslag, geen netwerk) ---------- */
  window.__OEFENGAME__ = {
    snel: function (b) { SNEL = !!b; },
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
        open2: niveauOpen(2), open3: niveauOpen(3) };
    }
  };

  render();
})();
